/* Messages: the world channel ("w"), private talks ("d:…"), groups ("g:…") and the talk between two players of a match ("m:<match>"),
   with friends, notices, pictures and the profile each learner dresses up.
   A learner is the same identity as in the matches (duel.js); the client keeps it in the learner's saved data, so it follows the account.
   Tables: database/chat-d1.sql, then chat-d1-2.sql, in Cloudflare D1 (not Supabase).
   Doorbell: after a change the learners concerned get an empty ping through Supabase Realtime and then ask this server. No message text goes there. */
import {who,cleanName} from "./duel.js";
import {GAMES} from "../_lib/duel-core.js";
import {cleanLook,wearsWins,tidy,letter,fold,unsafe} from "../_lib/chat-look.js";
const json=(body,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
const SHOW=40,KEEP={w:500,p:3000},HERE=200000,HIDE=3,CROWD=100,PICS=30,DAY=86400000,FULL=400e6;
// The publishable key is public: it is also in billing-config.js.
const BELL="https://ylljdozgrfjtukfobzml.supabase.co/realtime/v1/api/broadcast",BELL_KEY="sb_publishable_XAz145FugoePGVqMqiZx8w_uxVsdeh8";
const int=(x,max)=>Number.isInteger(x)?Math.max(0,Math.min(max,x)):0,marks=l=>l.map(()=>"?").join(),ID=2**52,isUid=u=>/^[0-9a-f]{24}$/.test(u);
const hex=async s=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s))).slice(0,16),b=>b.toString(16).padStart(2,"0")).join("");
const no=(error,status=400)=>{throw Object.assign(Error(error),{status});};
const pub=({uid,name,look,bio,lv,xp,st,wd,t},wins)=>({u:uid,name,look:JSON.parse(look),bio,lv,xp,st,wd,t,...(wins==null?{}:{win:wins})});
const FIELDS="uid,name,look,bio,lv,xp,st,wd,t";
async function wins(db,uid){const ids=[uid,...Object.keys(GAMES).map(g=>uid+":"+g)];return (await db.prepare("SELECT SUM(w) AS n FROM player WHERE id IN("+marks(ids)+")").bind(...ids).first()).n||0;}
async function dress(db,uid,x,now){
 const n=wearsWins(x.look)?await wins(db,uid):0,name=tidy(cleanName(x.name),20),own=/admin|quản trị|hezi/i.test(name)?"Học viên":name,look=cleanLook(x.look,n),up=x.look?.up;
 if(typeof up==="string"&&await db.prepare("SELECT 1 AS y FROM pic WHERE id=? AND uid=? AND k='a' AND hide=0").bind(up,uid).first())look.up=up;
 const p={uid,name:own,look:JSON.stringify(look),bio:unsafe(String(x.bio||""))?"":tidy(x.bio,80),lv:int(x.lv,7)||1,xp:int(x.xp,1e7),st:int(x.st,3650),wd:int(x.wd,20000),t:now};
 await db.prepare("INSERT INTO profile(uid,name,look,bio,lv,xp,st,wd,t,k,ring) VALUES(?1,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11) ON CONFLICT(uid) DO UPDATE SET name=?2,look=?3,bio=?4,lv=?5,xp=?6,st=?7,wd=?8,t=?9,k=?10,ring=?11").bind(p.uid,p.name,p.look,p.bio,p.lv,p.xp,p.st,p.wd,now,fold(own),await hex("hz-ring:"+x.id)).run();
 return pub(p);
}
async function people(db,ids,newer=0){
 ids=[...new Set(ids)].filter(isUid);const out=[];
 for(let i=0;i<ids.length;i+=90){const l=ids.slice(i,i+90);out.push(...(await db.prepare("SELECT "+FIELDS+" FROM profile WHERE uid IN("+marks(l)+") AND t>?").bind(...l,newer).all()).results.map(p=>pub(p)));}
 return out;
}
/* Rings the doorbell of learners, or of everyone who has the world channel open. */
async function ring(db,to){
 let topics=to==="w"?["hz-world"]:[];
 if(to!=="w"){to=[...new Set(to)];for(let i=0;i<to.length;i+=90){const l=to.slice(i,i+90);topics.push(...(await db.prepare("SELECT ring FROM profile WHERE ring<>'' AND uid IN("+marks(l)+")").bind(...l).all()).results.map(x=>x.ring));}}
 if(topics.length)await fetch(BELL,{method:"POST",headers:{apikey:BELL_KEY,"Content-Type":"application/json"},body:JSON.stringify({messages:topics.map(topic=>({topic,event:"r",payload:{}}))}),signal:AbortSignal.timeout(4000)}).catch(()=>{});
}
/* Who may read a room: returns its kind, the other people in it and the learner's own row. */
async function enter(db,uid,r){
 if(r==="w")return {k:"w",others:"w"};
 if(/^m:[0-9a-f-]{36}$/.test(r)){const m=await db.prepare("SELECT p1,p2 FROM duel WHERE id=? AND (p1=? OR p2=?)").bind(r.slice(2),uid,uid).first();return m&&m.p2&&m.p2!=="bot"?{k:"m",others:[m.p1===uid?m.p2:m.p1]}:no("gone",404);}
 const all=(await db.prepare("SELECT uid,role,since FROM member WHERE r=?").bind(String(r)).all()).results,me=all.find(x=>x.uid===uid);
 return me?{k:r[0],me,all:all.map(x=>x.uid),others:all.map(x=>x.uid).filter(u=>u!==uid)}:no("gone",404);
}
const blocked=(db,a,b)=>db.prepare("SELECT 1 AS y FROM block WHERE (a=?1 AND b=?2) OR (a=?2 AND b=?1)").bind(a,b).first();
const friends=async(db,uid,ids)=>{ids=[...new Set(ids)].filter(isUid).slice(0,90);return ids.length?(await db.prepare("SELECT CASE WHEN a=?1 THEN b ELSE a END AS u FROM friend WHERE s=1 AND ((a=?1 AND b IN("+ids.map((_,i)=>"?"+(i+2)).join()+")) OR (b=?1 AND a IN("+ids.map((_,i)=>"?"+(i+2)).join()+")))").bind(uid,...ids).all()).results.map(x=>x.u):[];};
const post=(db,r,uid,k,x,now,re=null)=>db.prepare("INSERT INTO chat(uid,x,t,r,k,re) VALUES(?,?,?,?,?,?) RETURNING id").bind(uid,x,now,r,k,re).first();
const event=async(db,r,uid,x,now)=>{await post(db,r,uid,2,x,now);await db.prepare("UPDATE room SET t=? WHERE id=?").bind(now,r).run();};
const note=(db,to,k,u,r,now)=>db.prepare("INSERT INTO note(uid,k,u,r,t) VALUES(?,?,?,?,?)").bind(to,k,u,r,now);
/* four quick actions in a row are fine, then one every four seconds */
async function pace(db,uid,now){if(!(await db.prepare("UPDATE profile SET mc=max(0,mc-(?1-mt)/4000.0)+1,mt=?1 WHERE uid=?2 AND max(0,mc-(?1-mt)/4000.0)<4").bind(now,uid).run()).meta.changes)no("slow",429);}
async function open(db,a,b,now){
 const r="d:"+(await hex([a,b].sort().join())).slice(0,24),n=(await db.prepare("INSERT OR IGNORE INTO room(id,k,s,t) VALUES(?,'d',?,?)").bind(r,crypto.randomUUID(),now).run()).meta.changes;
 if(n)await db.batch([a,b].map(u=>db.prepare("INSERT OR IGNORE INTO member(r,uid,t) VALUES(?,?,?)").bind(r,u,now)));
 return r;
}
const M="SELECT id AS i,uid AS u,CASE WHEN hide>0 THEN '' ELSE x END AS x,t,k,re,rx,hide AS h FROM chat WHERE r=? AND ";
const show=l=>l.map(({h,k,re,rx,...m})=>({...m,...(h&&{h:1}),...(k&&{k}),...(re&&{re}),...(rx!=="{}"&&!h&&{rx:JSON.parse(rx)})}));
/* the messages answered in l that l itself does not hold */
async function quotes(db,r,l){const ids=[...new Set(l.map(m=>m.re).filter(i=>i&&!l.some(m=>m.i===i)))].slice(0,40);return ids.length?show((await db.prepare(M+"id IN("+marks(ids)+")").bind(r,...ids).all()).results):[];}
/* Everything the client needs in one answer: rooms, friends, notices, and the news of the rooms on screen (q: [[room, newest message known]]). since: the time of the last answer. */
async function sync({db,uid,x,now,bell}){
 const since=Math.max(0,int(x.since,ID)-3000),beat=now-60000,q=(Array.isArray(x.q)?x.q:[]).slice(0,2),out={now,me:uid,q:{}},ids=[uid];
 await db.prepare("UPDATE profile SET t=?1,ring=?4 WHERE uid=?2 AND (t<?3 OR ring='')").bind(now,uid,beat,await hex("hz-ring:"+x.id)).run();
 // a room on screen counts as read
 const entry=new Map();for(const [r] of q){let room=null;try{room=await enter(db,uid,r);}catch{}entry.set(r,room);
  if(room?.me&&(await db.prepare("UPDATE member SET seen=(SELECT max(id) FROM chat WHERE r=?1) WHERE r=?1 AND uid=?2 AND seen<(SELECT max(id) FROM chat WHERE r=?1)").bind(r,uid).run()).meta.changes&&room.k==="d")bell(room.others);}
 const [rooms,fr,notes,block,mine]=(await db.batch([
  db.prepare("SELECT room.id AS r,room.k,room.n,room.pic,room.s,room.t,m.role AS o,m.mute,m.pin,m.since,c.id AS i,c.uid AS u,CASE WHEN c.hide>0 THEN '' ELSE substr(c.x,1,90) END AS x,c.t AS ct,c.k AS ck,c.hide AS ch,"
   +"(SELECT COUNT(*) FROM (SELECT 1 FROM chat WHERE r=room.id AND id>max(m.seen,m.since) AND uid<>?1 AND hide=0 AND k<>2 LIMIT 99)) AS un,"
   +"(SELECT COUNT(*) FROM member WHERE r=room.id) AS c,(SELECT group_concat(uid) FROM (SELECT uid FROM member WHERE r=room.id LIMIT 4)) AS f"
   +" FROM member m JOIN room ON room.id=m.r LEFT JOIN chat c ON c.id=(SELECT max(id) FROM chat WHERE r=room.id AND id>m.since) WHERE m.uid=?1 ORDER BY room.t DESC LIMIT 100").bind(uid),
  db.prepare("SELECT CASE WHEN a=?1 THEN b ELSE a END AS u,s,a=?1 AS mine FROM friend WHERE a=?1 OR b=?1 ORDER BY t DESC LIMIT 500").bind(uid),
  db.prepare("SELECT id AS i,k,u,r,t FROM note WHERE uid=? ORDER BY id DESC LIMIT 30").bind(uid),
  db.prepare("SELECT b FROM block WHERE a=?").bind(uid),
  db.prepare("SELECT nt,ring FROM profile WHERE uid=?").bind(uid)
 ])).map(x=>x.results);
 Object.assign(out,{rooms:rooms.map(({f,...x})=>({...x,f:f.split(",")})),fr:fr.map(x=>[x.u,x.s,x.mine]),notes,block:block.map(x=>x.b),nt:mine[0]?.nt||0,ring:mine[0]?.ring||""});
 ids.push(...fr.map(x=>x.u),...notes.map(x=>x.u),...rooms.flatMap(x=>[x.u,...x.f.split(",")]));
 for(const [r,after] of q){
  const room=entry.get(r);if(!room){out.q[r]=null;continue;}
  const from=Math.max(int(after,ID),room.me?.since||0),news=(await db.prepare(M+"id>? ORDER BY id DESC LIMIT "+SHOW).bind(r,from).all()).results.reverse();
  // since is 0 for a room the client has just opened: it has no older messages that could have changed
  const changed=after&&since?(await db.prepare(M+"ch>? AND id<=? LIMIT 60").bind(r,since,from).all()).results:[],m=show([...changed,...news]);
  out.q[r]={m,old:await quotes(db,r,m),more:news.length===SHOW};
  if(room.me)out.q[r].mem=(await db.prepare("SELECT uid AS u,role AS o,seen AS s FROM member WHERE r=? ORDER BY t").bind(r).all()).results;
  if(room.k==="w"){out.here=(await db.prepare("SELECT uid FROM profile WHERE t>? ORDER BY t DESC LIMIT 40").bind(now-HERE).all()).results.map(x=>x.uid);}
  ids.push(...m.map(x=>x.u),...out.q[r].old.map(x=>x.u),...(out.q[r].mem||[]).map(x=>x.u),...(out.here||[]));
  if(!after)out.p=await people(db,[...m.map(x=>x.u),...out.q[r].old.map(x=>x.u),...(out.q[r].mem||[]).map(x=>x.u),...(out.here||[])]);
 }
 // only learners who were active since the last answer can have changed; the client asks "who" for anyone it does not know
 out.p=[...(out.p||[]),...await people(db,ids,since)];
 return out;
}
const ACTS={
 async sync(c){
  const {db,uid,x}=c;
  if(x.nt)await db.prepare("UPDATE profile SET nt=max(nt,?) WHERE uid=?").bind(int(x.nt,ID),uid).run();
  return sync(c);
 },
 async old({db,uid,x}){
  const room=await enter(db,uid,x.r),l=show((await db.prepare(M+"id<? AND id>? ORDER BY id DESC LIMIT "+SHOW).bind(x.r,int(x.i,ID),room.me?.since||0).all()).results.reverse()),old=await quotes(db,x.r,l);
  return {m:l,old,more:l.length===SHOW,p:await people(db,[...l,...old].map(m=>m.u))};
 },
 async who({db,x}){return {p:await people(db,(Array.isArray(x.u)?x.u:[]).slice(0,60),-1)};},
 async card({db,x}){const p=(await people(db,[String(x.u)],-1))[0];return p?{...p,win:await wins(db,p.u)}:no("gone",404);},
 async me({db,uid,x,now}){if(!String(x.name||"").trim())no("name");return {...await dress(db,uid,x,now),win:await wins(db,uid)};},
 async say(c){
  const {db,uid,x,now}=c,r=String(x.r||"w");if(!String(x.name||"").trim())no("name");
  const room=await enter(db,uid,r),open=room.k==="w"||room.k==="m",k=x.pic&&!open?1:0,text=k?String(x.pic):open?tidy(x.x,200):letter(x.x,2000),bad=open&&unsafe(text);
  if(!text)no("invalid");if(bad)no(bad);
  if(room.k==="d"&&!(await friends(db,uid,room.others)).length)no("stranger",403);
  if(room.k==="m"&&await blocked(db,uid,room.others[0]))no("stranger",403);
  if(k&&!await db.prepare("SELECT 1 AS y FROM pic WHERE id=? AND uid=? AND k='m'").bind(text,uid).first())no("invalid");
  await dress(db,uid,x,now);await pace(db,uid,now);
  const re=int(x.re,ID),ok=re&&await db.prepare("SELECT 1 AS y FROM chat WHERE id=? AND r=?").bind(re,r).first(),{id}=await post(db,r,uid,k,text,now,ok?re:null);
  if(room.me)await db.batch([db.prepare("UPDATE room SET t=? WHERE id=?").bind(now,r),db.prepare("UPDATE member SET seen=? WHERE r=? AND uid=?").bind(id,r,uid)]);
  if(Math.random()<.03){
   const old="(SELECT id FROM chat WHERE r=?1 ORDER BY id DESC LIMIT 1 OFFSET "+(room.k==="w"?KEEP.w:KEEP.p)+")";
   await db.batch([db.prepare("DELETE FROM report WHERE mid IN(SELECT id FROM chat WHERE r=?1 AND id<"+old+")").bind(r),db.prepare("DELETE FROM chat WHERE r=?1 AND id<"+old).bind(r),db.prepare("DELETE FROM chat WHERE r>='m:' AND r<'m;' AND t<?").bind(now-DAY)]);
  }
  c.bell(room.others);return sync(c);
 },
 async del(c){const {db,uid,x,now}=c,m=await c.message();await db.prepare("UPDATE chat SET hide=1,ch=? WHERE id=? AND uid=? AND k<>2").bind(now,m.id,uid).run();if(m.k===1&&m.uid===uid)await db.prepare("DELETE FROM pic WHERE id=? AND uid=?").bind(m.x,uid).run();c.bell(m.room.others);return {ok:1};},
 async react(c){
  const {db,uid,x,now}=c,m=await c.message(),e=int(x.e,5),path='$."'+uid+'"';if(m.k===2)no("invalid");
  await db.prepare(e?"UPDATE chat SET rx=json_set(rx,?1,?4),ch=?2 WHERE id=?3":"UPDATE chat SET rx=json_remove(rx,?1),ch=?2 WHERE id=?3").bind(...[path,now,m.id,...(e?[e]:[])]).run();c.bell(m.room.others);return {ok:1};
 },
 async report({db,uid,now,message}){
  const m=await message();
  await db.prepare("INSERT OR IGNORE INTO report(mid,uid) SELECT id,?2 FROM chat WHERE id=?1 AND uid<>?2").bind(m.id,uid).run();
  await db.prepare("UPDATE chat SET hide=1,ch=?2 WHERE id=?1 AND hide=0 AND (SELECT COUNT(*) FROM report WHERE mid=?1)>="+HIDE).bind(m.id,now).run();return {ok:1};
 },
 /* three learners against a profile picture take it down */
 async flag({db,uid,x}){
  const u=String(x.u);if(!isUid(u)||u===uid)no("invalid");
  await db.prepare("INSERT OR IGNORE INTO flag(u,uid) VALUES(?,?)").bind(u,uid).run();
  if((await db.prepare("SELECT COUNT(*) AS n FROM flag WHERE u=?").bind(u).first()).n>=HIDE)await db.batch([db.prepare("UPDATE pic SET hide=1 WHERE uid=? AND k='a'").bind(u),db.prepare("UPDATE profile SET look=json_remove(look,'$.up'),bio='' WHERE uid=?").bind(u),db.prepare("DELETE FROM flag WHERE u=?").bind(u)]);
  return {ok:1};
 },
 async find({db,uid,x}){
  const t=fold(x.x).slice(0,20),like=s=>s.replace(/[\\%_]/g,"\\$&");if(t.length<2)return {p:[]};
  return {p:(await db.prepare("SELECT "+FIELDS+" FROM profile WHERE uid<>?1 AND (k LIKE ?2 ESCAPE '\\' OR uid LIKE ?3) AND NOT EXISTS(SELECT 1 FROM block WHERE a=profile.uid AND b=?1) ORDER BY t DESC LIMIT 20").bind(uid,"%"+like(t)+"%",/^[0-9a-f]{8}$/.test(t)?t+"%":"-").all()).results.map(p=>pub(p))};
 },
 async add(c){
  const {db,uid,now,u}=c;await c.known();if(await blocked(db,uid,u))no("blocked",403);
  const back=await db.prepare("SELECT s FROM friend WHERE a=? AND b=?").bind(u,uid).first();if(back)return ACTS.yes(c);
  if((await db.prepare("SELECT COUNT(*) AS n FROM friend WHERE a=? AND s=0").bind(uid).first()).n>=50)no("many",429);
  await pace(db,uid,now);await db.prepare("INSERT OR IGNORE INTO friend(a,b,s,t) VALUES(?,?,0,?)").bind(uid,u,now).run();c.bell([u]);return sync(c);
 },
 async yes(c){
  const {db,uid,now,u}=c;
  if((await db.prepare("UPDATE friend SET s=1,t=? WHERE a=? AND b=? AND s=0").bind(now,u,uid).run()).meta.changes){
   const r=await open(db,uid,u,now);await event(db,r,uid,"friend",now);await note(db,u,"yes",uid,r,now).run();c.bell([u]);
  }
  return sync(c);
 },
 /* decline, take back a request, or end a friendship */
 async no(c){const {db,uid,u}=c;await db.prepare("DELETE FROM friend WHERE (a=?1 AND b=?2) OR (a=?2 AND b=?1)").bind(uid,u).run();c.bell([u]);return sync(c);},
 async block(c){
  const {db,uid,u,x}=c;if(x.on)await db.batch([db.prepare("INSERT OR IGNORE INTO block(a,b) VALUES(?,?)").bind(uid,u),db.prepare("DELETE FROM friend WHERE (a=?1 AND b=?2) OR (a=?2 AND b=?1)").bind(uid,u)]);
  else await db.prepare("DELETE FROM block WHERE a=? AND b=?").bind(uid,u).run();
  c.bell([u]);return sync(c);
 },
 async dm(c){const {db,uid,u,now}=c;if(!(await friends(db,uid,[u])).length)no("stranger",403);return {r:await open(db,uid,u,now)};},
 async group(c){
  const {db,uid,x,now}=c,n=tidy(x.n,40),l=await friends(db,uid,Array.isArray(x.u)?x.u:[]);if(!n||l.length<1)no("invalid");await c.named();
  if((await db.prepare("SELECT COUNT(*) AS n FROM member WHERE uid=? AND role=1").bind(uid).first()).n>=30)no("many",429);
  await pace(db,uid,now);const r="g:"+crypto.randomUUID();
  await db.batch([db.prepare("INSERT INTO room(id,k,n,s,t) VALUES(?,'g',?,?,?)").bind(r,n,crypto.randomUUID(),now),db.prepare("INSERT INTO member(r,uid,role,t) VALUES(?,?,1,?)").bind(r,uid,now),...l.map((u,i)=>db.prepare("INSERT INTO member(r,uid,t) VALUES(?,?,?)").bind(r,u,now+1+i)),...l.map(u=>note(db,u,"group",uid,r,now))]);
  await event(db,r,uid,"new",now);c.bell(l);return {...await sync(c),r};
 },
 async gadd(c){
  const {db,uid,x,now}=c,room=await c.group(),l=(await friends(db,uid,Array.isArray(x.u)?x.u:[])).filter(u=>!room.all.includes(u));if(room.all.length+l.length>CROWD)no("many",429);
  const last=(await db.prepare("SELECT max(id) AS i FROM chat WHERE r=?").bind(x.r).first()).i||0;
  for(const [i,u] of l.entries())await db.batch([db.prepare("INSERT OR IGNORE INTO member(r,uid,since,seen,t) VALUES(?,?,?,?,?)").bind(x.r,u,last,last,now+i),note(db,u,"group",uid,x.r,now)]);
  for(const u of l)await event(db,x.r,uid,"add "+u,now);c.bell([...room.others,...l]);return sync(c);
 },
 async gkick(c){
  const {db,uid,x,u,now}=c,room=await c.group();if(!room.me.role)no("gone",403);
  if(u!==uid&&(await db.prepare("DELETE FROM member WHERE r=? AND uid=?").bind(x.r,u).run()).meta.changes)await event(db,x.r,uid,"kick "+u,now);
  c.bell(room.others);return sync(c);
 },
 async leave(c){
  const {db,uid,x,now}=c,room=await c.group();await event(db,x.r,uid,"left",now);
  await db.prepare("DELETE FROM member WHERE r=? AND uid=?").bind(x.r,uid).run();
  if(!room.others.length)await db.batch([db.prepare("DELETE FROM room WHERE id=?").bind(x.r),db.prepare("DELETE FROM chat WHERE r=?").bind(x.r)]);
  else if(room.me.role)await db.prepare("UPDATE member SET role=1 WHERE r=?1 AND uid=(SELECT uid FROM member WHERE r=?1 ORDER BY t LIMIT 1)").bind(x.r).run();
  c.bell(room.others);return sync(c);
 },
 async gset(c){
  const {db,uid,x,now}=c,room=await c.group(),n=tidy(x.n,40);
  if(n){await db.prepare("UPDATE room SET n=? WHERE id=?").bind(n,x.r).run();await event(db,x.r,uid,"name "+n,now);}
  if(x.pic&&await db.prepare("SELECT 1 AS y FROM pic WHERE id=? AND uid=? AND k='g'").bind(String(x.pic),uid).first()){await db.prepare("UPDATE room SET pic=? WHERE id=?").bind(x.pic,x.r).run();await event(db,x.r,uid,"pic",now);}
  c.bell(room.others);return sync(c);
 },
 /* the learner's own settings for a room; wipe empties it for them only */
 async set(c){
  const {db,uid,x}=c;  await enter(db,uid,x.r);
  await db.prepare("UPDATE member SET mute=coalesce(?,mute),pin=coalesce(?,pin),since=CASE WHEN ? THEN coalesce((SELECT max(id) FROM chat WHERE r=member.r),0) ELSE since END WHERE r=? AND uid=?").bind(x.mute==null?null:+!!x.mute,x.pin==null?null:+!!x.pin,+!!x.wipe,x.r,uid).run();return sync(c);
 },
 async pic(c){
  const {db,uid,x,now}=c,k=["a","m","g"].includes(x.k)?x.k:"m",d=String(x.d||"");await c.named();
  // JPEG or WebP only: the browser has redrawn the picture, so no place or camera data is in it
  if(d.length>420000||!/^[A-Za-z0-9+/]+={0,2}$/.test(d)||!(d.startsWith("/9j/")||d.startsWith("UklGR")&&atob(d.slice(0,16)).slice(8,12)==="WEBP"))no("picture");
  if((await db.prepare("SELECT COUNT(*) AS n FROM pic WHERE uid=? AND t>?").bind(uid,now-DAY).first()).n>=PICS)no("pictures",429);
  const id=await hex(crypto.randomUUID()),w=await db.prepare("INSERT INTO pic(id,uid,k,d,t) VALUES(?,?,?,?,?)").bind(id,uid,k,d,now).run();
  if(k==="a")await db.prepare("DELETE FROM pic WHERE uid=? AND k='a' AND hide=0 AND t<?").bind(uid,now-DAY).run();
  // the free database holds 500 MB: near that, the oldest chat photos go first
  if(w.meta.size_after>FULL)await db.prepare("DELETE FROM pic WHERE id IN(SELECT id FROM pic WHERE k='m' ORDER BY t LIMIT 60)").run();
  return {i:id};
 }
};
export async function onRequestPost({request,env,waitUntil}){
 if(!env.DB)return json({error:"off"},503);
 if(request.headers.get("Origin")!==new URL(request.url).origin)return json({error:"origin"},403);
 let x;try{const s=await request.text();if(s.length>430000)throw 0;x=JSON.parse(s);if(s.length>12000&&x.a!=="pic")throw 0;}catch{return json({error:"invalid"},400);}
 const db=env.DB,uid=await who(x?.id),act=Object.hasOwn(ACTS,x?.a)&&ACTS[x.a];if(!uid||!act)return json({error:"invalid"},400);
 const c={db,uid,x,now:Date.now(),u:String(x.u),bell(to){const p=ring(db,to).catch(()=>{});waitUntil?.(p);},
  async named(){if(!await db.prepare("SELECT 1 AS y FROM profile WHERE uid=?").bind(uid).first())no("name");},
  async known(){await c.named();if(!isUid(c.u)||c.u===uid||!await db.prepare("SELECT 1 AS y FROM profile WHERE uid=?").bind(c.u).first())no("gone",404);},
  async group(){const room=await enter(db,uid,String(x.r));return room.k==="g"?room:no("gone",404);},
  async message(){const m=await db.prepare("SELECT id,uid,r,k,x FROM chat WHERE id=?").bind(int(x.i,ID)).first();if(!m)no("gone",404);return {...m,room:await enter(db,uid,m.r)};}};
 try{return json(await act(c));}
 catch(e){return e.status?json({error:e.message},e.status):json({error:/limit/i.test(String(e?.message))?"quota":"busy"},503);}
}
