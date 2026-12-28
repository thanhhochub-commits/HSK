/* 1v1 matches. "Song Hạc Tranh Tài" (no game name): the server owns questions, clock, score and rating.
   The other games (x.g): both pages play the same shuffled words from one seed and report their points; the server owns clock, result and rating.
   A game's name is kept behind a colon: kind "quick:cau", player "<id>:cau". */
import {start,answer,advance,elo,ROUNDS,TIME,PULL,GAMES,race,report,finishRace} from "../_lib/duel-core.js";
const json=(body,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
const LEVELS=[1,2,3,4,5,6,7],WAIT=9000;
export async function who(token){
 if(!/^[0-9a-f-]{36}$/.test(token||""))return null;
 const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("hsk-duel:"+token));
 return Array.from(new Uint8Array(h).slice(0,12),b=>b.toString(16).padStart(2,"0")).join("");
}
export const cleanName=x=>String(x||"").normalize("NFC").replace(/[^\p{L}\p{M}\p{N} ._-]/gu,"").replace(/\s+/g," ").trim().slice(0,20)||"Học viên";
const load=(db,id)=>db.prepare("SELECT * FROM duel WHERE id=?").bind(id).first();
async function insert(db,x){
 await db.prepare("INSERT INTO duel(id,code,kind,state,level,p1,p2,n1,n2,d,v,t) VALUES(?,?,?,?,?,?,?,?,?,?,0,?)").bind(x.id,x.code,x.kind,x.state,x.level,x.p1,x.p2,x.n1,x.n2,x.d,x.t).run();return x;
}
function view(m,me,now){
 const d=JSON.parse(m.d),[kind,g]=m.kind.split(":"),base={m:m.id,state:m.state,kind,g,code:m.code,level:m.level,now,me,names:[m.n1,m.n2],ids:[m.p1,m.p2]};
 if(d.g)return {...base,hold:!!d.hold,seed:d.seed,start:d.s,time:d.time,goal:d.goal,sc:d.sc,p:d.p,end:d.end};
 if(m.state==="wait"||!d.qs)return base;
 const r=d.r,q=d.qs[r],mine=d.A[me][r],prev=d.end?r:r-1,shown=x=>{const y=d.qs[x];return {r:x,t:y.t,w:y.w,opts:y.opts,a:y.a,c:[d.A[0][x]?.c,d.A[1][x]?.c],pts:[d.A[0][x]?.pts||0,d.A[1][x]?.pts||0]};};
 return {...base,hold:!!d.hold,r,rounds:ROUNDS,time:TIME,pull:PULL,start:d.s,sc:d.sc,run:d.run,
  q:!d.end&&now>=d.s-1500?{t:q.t,ask:q.t==="vh"?q.w[2]:q.w[0],opts:q.opts}:null,
  mine:mine&&!d.end?{c:mine.c,a:q.a,pts:mine.pts,w:q.w}:null,oppDone:!!d.A[1-me][r],
  last:prev>=0&&d.A[0][prev]?shown(prev):null,end:d.end?{...d.end,all:d.qs.slice(0,r+1).map((_,i)=>shown(i)).filter(x=>x.c[me]!==undefined)}:null};
}
async function settle(db,m,d,now){
 const [kind,g]=m.kind.split(":"),key=id=>g?id+":"+g:id;if(kind!=="quick")return;
 const rows=(await db.prepare("SELECT id,rating FROM player WHERE id IN(?,?)").bind(key(m.p1),key(m.p2)).all()).results,old=id=>rows.find(x=>x.id===key(id))?.rating??1000;
 const a=old(m.p1),b=old(m.p2),score=d.end.win<0?.5:d.end.win===0?1:0,delta=elo(a,b,score);
 d.end.rate=[[a,delta],[b,-delta]];
 const up=(id,name,rating,s)=>db.prepare("INSERT INTO player(id,name,rating,w,l,dr,t) VALUES(?1,?2,?3,?4,?5,?6,?7) ON CONFLICT(id) DO UPDATE SET name=?2,rating=?3,w=w+?4,l=l+?5,dr=dr+?6,t=?7").bind(id,name,Math.max(100,rating),+(s===1),+(s===0),+(s===.5),now);
 await db.batch([up(key(m.p1),m.n1,a+delta,score),up(key(m.p2),m.n2,b-delta,1-score),db.prepare("UPDATE duel SET d=? WHERE id=?").bind(JSON.stringify(d),m.id)]);
}
/* Two players write to one row: change it only if nobody else did since we read it. */
async function change(db,id,uid,now,fn){
 for(let i=0;i<6;i++){
  const m=await load(db,id),me=m?m.p1===uid?0:m.p2===uid?1:-1:-1;
  if(me<0)return null;
  if(m.state!=="play")return [m,me];
  const d=JSON.parse(m.d);
  // The host may be in a chat app sending the code: the clock starts when their page answers.
  const woke=d.hold&&me===0;if(woke){d.hold=false;d.s=now+4000;}
  const hit=fn(d,me)||woke;
  if(!hit)return [m,me];
  const state=d.end?"done":"play",text=JSON.stringify(d);
  const w=await db.prepare("UPDATE duel SET d=?,state=?,v=v+1,t=? WHERE id=? AND v=?").bind(text,state,now,id,m.v).run();
  if(w.meta.changes){m.d=text;m.state=state;if(d.end){await settle(db,m,d,now);m.d=JSON.stringify(d);}return [m,me];}
 }
 throw Error("busy");
}
async function rank(db,uid,g){
 const like=g?"%:"+g:"%",no=g?"-":"%:%";uid=g?uid+":"+g:uid;
 const rows=(await db.prepare("SELECT player.id,player.name,rating,w,l,dr,look FROM player LEFT JOIN profile ON uid=substr(player.id,1,24) WHERE player.id LIKE ? AND player.id NOT LIKE ? ORDER BY rating DESC,w DESC LIMIT 50").bind(like,no).all()).results;
 let me=uid?await db.prepare("SELECT id,name,rating,w,l,dr FROM player WHERE id=?").bind(uid).first():null;
 if(me){const n=await db.prepare("SELECT COUNT(*) AS n FROM player WHERE rating>? AND id LIKE ? AND id NOT LIKE ?").bind(me.rating,like,no).first();me={name:me.name,rating:me.rating,w:me.w,l:me.l,dr:me.dr,pos:n.n+1};}
 return {me,rows:rows.map(({id,look,...x})=>({...x,u:id.slice(0,24),look:look&&JSON.parse(look),me:id===uid}))};
}
export async function onRequestPost({request,env}){
 if(!env.DB)return json({error:"off"},503);
 if(request.headers.get("Origin")!==new URL(request.url).origin)return json({error:"origin"},403);
 let x;try{const s=await request.text();if(s.length>2000)throw 0;x=JSON.parse(s);}catch{return json({error:"invalid"},400);}
 const db=env.DB,now=Date.now(),uid=await who(x.id),name=cleanName(x.name),level=LEVELS.includes(x.level)?x.level:1,g=GAMES[x.g]?x.g:"",tail=g&&":"+g;
 if(!uid)return json({error:"invalid"},400);
 try{
  const fresh=(kind,state,extra={})=>insert(db,{id:crypto.randomUUID(),code:null,kind,state,level,p1:uid,p2:null,n1:name,n2:null,d:"{}",t:now,...extra});
  const pair=async m=>{const [kind,of]=m.kind.split(":"),lv=kind==="quick"?Math.min(m.level,level):m.level,d=of?race(of,now):start(lv,now,false);if(kind==="room"){d.hold=true;d.s=now+900000;}const w=await db.prepare("UPDATE duel SET p2=?,n2=?,level=?,state='play',d=?,v=v+1,t=? WHERE id=? AND state='wait'").bind(uid,name,lv,JSON.stringify(d),now,m.id).run();return w.meta.changes?load(db,m.id):null;};
  if(x.a==="rank")return json(await rank(db,uid,g));
  if(x.a==="quick"){
   if(Math.random()<.05)await db.prepare("DELETE FROM duel WHERE t<?").bind(now-86400000).run();
   await db.prepare("UPDATE duel SET state='gone' WHERE state='wait' AND kind=? AND p1=?").bind("quick"+tail,uid).run();
   const open=(await db.prepare("SELECT * FROM duel WHERE state='wait' AND kind=? AND t>? AND p1<>? ORDER BY t LIMIT 5").bind("quick"+tail,now-WAIT,uid).all()).results;
   open.sort((a,b)=>Math.abs(a.level-level)-Math.abs(b.level-level));
   for(const m of open){const got=await pair(m);if(got)return json(view(got,1,now));}
   return json(view(await fresh("quick"+tail,"wait"),0,now));
  }
  if(x.a==="room"){const code=String(10000+crypto.getRandomValues(new Uint32Array(1))[0]%90000);return json(view(await fresh("room"+tail,"wait",{code}),0,now));}
  if(x.a==="join"){
   const m=/^\d{5}$/.test(x.code||"")?await db.prepare("SELECT * FROM duel WHERE code=? AND t>? ORDER BY t DESC LIMIT 1").bind(x.code,now-900000).first():null;
   if(!m)return json({error:"no_room"},404);
   if(m.p1===uid)return json(view(m,0,now));if(m.p2===uid)return json(view(m,1,now));
   const got=m.state==="wait"?await pair(m):null;return got?json(view(got,1,now)):json({error:"full"},409);
  }
  if(x.a==="bot"&&!g)return json(view(await fresh("bot","play",{p2:"bot",n2:"Hạc Máy",d:JSON.stringify(start(level,now,true))}),0,now));
  if(x.a==="leave"){
   await db.prepare("UPDATE duel SET state='gone' WHERE id=? AND p1=? AND state='wait'").bind(String(x.m),uid).run();
   const got=await change(db,String(x.m),uid,now,(d,me)=>{d.end={win:1-me,why:"left"};return true;});return json(got?view(...got,now):{state:"gone"});
  }
  if(x.a==="poll"||x.a==="answer"){
   const got=await change(db,String(x.m),uid,now,(d,me)=>{if(d.g){const hit=report(d,me,x,now);return finishRace(d,now)||hit;}const moved=advance(d,now),hit=x.a==="answer"&&Number.isInteger(x.c)&&x.c>=0&&x.c<4&&answer(d,me,x.r,x.c,now);if(hit)advance(d,now);return moved||hit;});
   if(!got)return json({error:"gone"},404);
   if(got[0].state==="wait"&&got[1]===0)await db.prepare("UPDATE duel SET t=? WHERE id=? AND state='wait'").bind(now,got[0].id).run();
   return json(view(...got,now));
  }
  return json({error:"invalid"},400);
 }catch(e){return json({error:/limit/i.test(String(e?.message))?"quota":"busy"},503);}
}
