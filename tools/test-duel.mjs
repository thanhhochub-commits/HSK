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
