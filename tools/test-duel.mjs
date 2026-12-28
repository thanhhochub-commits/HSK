import assert from "node:assert";
import {start,answer,advance,elo,questions,ROUNDS,TIME,REVEAL,LATE} from "../functions/_lib/duel-core.js";
for(const level of [1,2,3,4,5,6,7])for(let i=0;i<40;i++)for(const q of questions(level)){assert.equal(new Set(q.opts).size,4);assert.equal(q.opts[q.a],q.w[{hv:2,vh:0,hp:1}[q.t]]);}
let d=start(1,0,false),t=d.s;
assert(!answer(d,0,0,0,d.s-1000),"no answer before the round opens");
while(!d.end){t=d.s+1000;answer(d,0,d.r,d.qs[d.r].a,t);assert(!answer(d,0,d.r,0,t),"one answer per round");answer(d,1,d.r,(d.qs[d.r].a+1)%4,t);advance(d,t);}
assert.deepEqual([d.end.win,d.end.why],[0,"pull"]);
d=start(1,0,false);while(!d.end){t=d.s+1000;for(const p of [0,1])answer(d,p,d.r,d.qs[d.r].a,t);advance(d,t);}
assert.deepEqual([d.end.win,d.end.why,d.r],[-1,"score",ROUNDS-1]);
d=start(1,0,false);while(!d.end){answer(d,0,d.r,(d.qs[d.r].a+1)%4,d.s+1);advance(d,d.s+TIME+LATE+1);}
assert.deepEqual([d.end.win,d.end.why,d.r],[0,"away",2]);
d=start(1,0,true);const s=d.s;answer(d,0,0,0,s+1);advance(d,s+8000);assert.equal(d.r,1);assert.equal(d.s,s+8000+REVEAL);
assert.equal(elo(1000,1000,1),16);assert.equal(elo(1200,1000,0)+elo(1000,1200,1),0);
console.log("duel ok");
/* the other games, through the real function on an in-memory database */
import {DatabaseSync} from "node:sqlite";
import {onRequestPost} from "../functions/api/duel.js";
const sql=new DatabaseSync(":memory:");
sql.exec("CREATE TABLE duel(id TEXT PRIMARY KEY,code TEXT,kind TEXT,state TEXT,level INT,p1 TEXT,p2 TEXT,n1 TEXT,n2 TEXT,d TEXT,v INT,t INT);CREATE TABLE player(id TEXT PRIMARY KEY,name TEXT,rating INT,w INT DEFAULT 0,l INT DEFAULT 0,dr INT DEFAULT 0,t INT);CREATE TABLE profile(uid TEXT PRIMARY KEY,look TEXT)");
const DB={prepare(q){const st=sql.prepare(q);let a=[];const x={bind(...b){a=b;return x;},async first(){return st.get(...a)??null;},async all(){return {results:st.all(...a)};},async run(){return {meta:{changes:Number(st.run(...a).changes)}};}};return x;},async batch(l){for(const x of l)await x.run();}};
const real=Date.now;let shift=0;Date.now=()=>real()+shift;
const ids=[1,2,3].map(n=>"00000000-0000-4000-8000-00000000000"+n),call=async(i,a,x={})=>(await onRequestPost({env:{DB},request:new Request("https://x.y/api/duel",{method:"POST",headers:{Origin:"https://x.y"},body:JSON.stringify({a,id:ids[i],name:"N"+i,level:1+i,...x})})})).json();
for(const g of ["kite","cau","den","lat","tone"]){
 let w=await call(0,"quick",{g});assert.equal(w.state,"wait");
 assert.equal((await call(2,"quick",{g:g==="cau"?"den":"cau"})).state,"wait","another game never pairs");await call(2,"quick",{});
 assert.equal((await call(1,"quick",{g})).state,"wait","different levels never pair");
 const v=await call(1,"quick",{g,level:1});assert.equal(v.state,"play");assert.equal(v.level,1);assert.equal(v.g,g);
 const h=await call(0,"poll",{m:v.m});assert.equal(h.seed,v.seed);assert.equal(h.start,v.start);
 assert.deepEqual((await call(0,"poll",{m:v.m,sc:50})).sc,[0,0],"no points before the start");
 shift+=25000;await call(0,"poll",{m:v.m,sc:50,p:3});assert.deepEqual((await call(1,"poll",{m:v.m,sc:1e9})).sc,[50,1000],"points held to the pace");
 shift+=70500;await call(0,"poll",{m:v.m,sc:60,fin:1});const e=await call(1,"poll",{m:v.m,fin:1});assert.equal(e.state,"done");assert.equal(e.end.win,1);assert.deepEqual(e.end.rate,[[1000,-16],[1000,16]]);
 const r=await call(1,"rank",{g});assert.equal(r.rows.length,2);assert.equal(r.me.pos,1);
 await call(2,"leave",{m:"x"});sql.exec("DELETE FROM duel");
}
assert.equal((await call(0,"rank")).rows.length,0,"Song Hạc keeps its own ranking");
{const w=await call(0,"room",{g:"ca"}),v=await call(1,"join",{code:w.code});assert(v.hold);assert.equal(v.g,"ca");await call(0,"poll",{m:v.m});shift+=30000;await call(0,"poll",{m:v.m,sc:240,p:11});const e=await call(0,"poll",{m:v.m,sc:260,p:12});assert.deepEqual([e.state,e.end.win,e.end.why,e.end.rate],["done",0,"goal",undefined]);}
{const w=await call(0,"quick"),v=await call(1,"quick",{level:1});assert.equal(v.rounds,ROUNDS);assert.equal(v.g,undefined);const e=await call(0,"leave",{m:v.m});assert.equal(e.end.win,1);assert.equal((await call(1,"rank")).rows.length,2);}
{const v=await call(0,"bot");assert.equal(v.state,"play");assert(v.names[1]);}
console.log("race ok");
