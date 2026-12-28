/* The chat room everyone shares, and the profile each learner dresses up (picture, frames, title).
   A learner is the same browser identity as in the matches (duel.js), so the look also shows in rankings and matches.
   Tables: database/chat-d1.sql, in Cloudflare D1 (not Supabase). */
import {who,cleanName} from "./duel.js";
import {GAMES} from "../_lib/duel-core.js";
import {cleanLook,wearsWins,tidy,unsafe} from "../_lib/chat-look.js";
const json=(body,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
const SHOW=50,KEEP=500,HERE=120000,HIDE=3,int=(x,max)=>Number.isInteger(x)?Math.max(0,Math.min(max,x)):0,marks=l=>l.map(()=>"?").join();
const pub=({uid,name,look,bio,lv,xp,st,wd},wins)=>({u:uid,name,look:JSON.parse(look),bio,lv,xp,st,wd,...(wins==null?{}:{win:wins})});
const FIELDS="uid,name,look,bio,lv,xp,st,wd";
async function wins(db,uid){const ids=[uid,...Object.keys(GAMES).map(g=>uid+":"+g)];return (await db.prepare("SELECT SUM(w) AS n FROM player WHERE id IN("+marks(ids)+")").bind(...ids).first()).n||0;}
async function dress(db,uid,x,now){
 const n=wearsWins(x.look)?await wins(db,uid):0,name=tidy(cleanName(x.name),20),own=/admin|quản trị|hezi/i.test(name)?"Học viên":name,p={uid,name:own,look:JSON.stringify(cleanLook(x.look,n)),bio:unsafe(String(x.bio||""))?"":tidy(x.bio,80),lv:int(x.lv,7)||1,xp:int(x.xp,1e7),st:int(x.st,3650),wd:int(x.wd,20000)};
 await db.prepare("INSERT INTO profile(uid,name,look,bio,lv,xp,st,wd,t) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9) ON CONFLICT(uid) DO UPDATE SET name=?2,look=?3,bio=?4,lv=?5,xp=?6,st=?7,wd=?8,t=?9").bind(p.uid,p.name,p.look,p.bio,p.lv,p.xp,p.st,p.wd,now).run();
 return pub(p);
}
async function people(db,ids){ids=[...new Set(ids)].slice(0,60);return ids.length?(await db.prepare("SELECT "+FIELDS+" FROM profile WHERE uid IN("+marks(ids)+")").bind(...ids).all()).results.map(p=>pub(p)):[];}
async function read(db,uid,after,now){
 const seen=await db.prepare("UPDATE profile SET t=?1 WHERE uid=?2 AND t<?1-60000").bind(now,uid).run(),full=!after||seen.meta.changes>0;
 const m=(await db.prepare("SELECT id AS i,uid AS u,x,t FROM chat WHERE hide=0 AND id>? ORDER BY id DESC LIMIT "+SHOW).bind(after).all()).results.reverse();
 const gone=after?(await db.prepare("SELECT id FROM chat WHERE hide>0 AND id>?").bind(after-SHOW*2).all()).results.map(x=>x.id):[];
 const here=full?(await db.prepare("SELECT uid FROM profile WHERE t>? ORDER BY t DESC LIMIT 40").bind(now-HERE).all()).results.map(x=>x.uid):undefined;
 return {now,me:uid,m,gone,here,p:await people(db,[...m.map(x=>x.u),...(here||[])])};
}
export async function onRequestPost({request,env}){
 if(!env.DB)return json({error:"off"},503);
 if(request.headers.get("Origin")!==new URL(request.url).origin)return json({error:"origin"},403);
 let x;try{const s=await request.text();if(s.length>4000)throw 0;x=JSON.parse(s);}catch{return json({error:"invalid"},400);}
 const db=env.DB,now=Date.now(),uid=await who(x?.id),after=int(x?.after,2**52);
 if(!uid)return json({error:"invalid"},400);
 try{
  if(x.a==="poll")return json(await read(db,uid,after,now));
  if(x.a==="who"){const ids=Array.isArray(x.u)?x.u.filter(u=>/^[0-9a-f]{24}$/.test(u)):[];return json({p:await people(db,ids)});}
  if(x.a==="card"){const p=(await people(db,[String(x.u)]))[0];return p?json({...p,win:await wins(db,p.u)}):json({error:"gone"},404);}
  if(x.a==="me"||x.a==="say"){
   if(!String(x.name||"").trim())return json({error:"name"},400);
   if(x.a==="me")return json({...await dress(db,uid,x,now),win:await wins(db,uid)});
   const text=tidy(x.x,200),bad=unsafe(text);if(!text)return json({error:"invalid"},400);if(bad)return json({error:bad},400);
   await dress(db,uid,x,now);
   // four in a row are fine, then one every four seconds
   const ok=await db.prepare("UPDATE profile SET mc=max(0,mc-(?1-mt)/4000.0)+1,mt=?1 WHERE uid=?2 AND max(0,mc-(?1-mt)/4000.0)<4").bind(now,uid).run();
   if(!ok.meta.changes)return json({error:"slow"},429);
   await db.prepare("INSERT INTO chat(uid,x,t) VALUES(?,?,?)").bind(uid,text,now).run();
   if(Math.random()<.03)await db.batch([db.prepare("DELETE FROM report WHERE mid<(SELECT max(id) FROM chat)-"+KEEP),db.prepare("DELETE FROM chat WHERE id<(SELECT max(id) FROM chat)-"+KEEP)]);
   return json(await read(db,uid,after,now));
  }
  if(x.a==="del"){await db.prepare("UPDATE chat SET hide=1 WHERE id=? AND uid=?").bind(int(x.i,2**52),uid).run();return json({ok:1});}
  if(x.a==="report"){
   const i=int(x.i,2**52);
   await db.prepare("INSERT OR IGNORE INTO report(mid,uid) SELECT id,?2 FROM chat WHERE id=?1 AND uid<>?2").bind(i,uid).run();
   await db.prepare("UPDATE chat SET hide=1 WHERE id=?1 AND (SELECT COUNT(*) FROM report WHERE mid=?1)>="+HIDE).bind(i).run();
   return json({ok:1});
  }
  return json({error:"invalid"},400);
 }catch(e){return json({error:/limit/i.test(String(e?.message))?"quota":"busy"},503);}
}
