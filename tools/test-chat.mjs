// The chat room and profiles (functions/api/chat.js) on an in-memory database: node tools/test-chat.mjs
import assert from "node:assert/strict";import fs from "node:fs";
import {DatabaseSync} from "node:sqlite";
import {onRequestPost} from "../functions/api/chat.js";
import {onRequestPost as duel} from "../functions/api/duel.js";
import {PARTS,WINS,tidy,unsafe} from "../functions/_lib/chat-look.js";
const root=new URL("..",import.meta.url),sql=new DatabaseSync(":memory:");
sql.exec("CREATE TABLE player(id TEXT PRIMARY KEY,name TEXT,rating INT,w INT DEFAULT 0,l INT DEFAULT 0,dr INT DEFAULT 0,t INT);"+fs.readFileSync(new URL("database/chat-d1.sql",root),"utf8"));
const DB={prepare(q){const st=sql.prepare(q);let a=[];const x={bind(...b){a=b;return x;},async first(){return st.get(...a)??null;},async all(){return {results:st.all(...a)};},async run(){return {meta:{changes:Number(st.run(...a).changes)}};}};return x;},async batch(l){for(const x of l)await x.run();}};
const real=Date.now;let shift=0;Date.now=()=>real()+shift;
const ids=[1,2,3,4,5].map(n=>"00000000-0000-4000-8000-00000000000"+n),call=async(i,a,x={},f=onRequestPost)=>(await f({env:{DB},request:new Request("https://x.y/api/chat",{method:"POST",headers:{Origin:"https://x.y"},body:JSON.stringify({a,id:ids[i],name:"N"+i,...x})})})).json();
let r=await call(0,"say",{x:" 你好  cả nhà ",look:{av:3,fr:10,bb:99,co:-1},bio:"học mỗi ngày",xp:120,st:3,wd:40,lv:2});
assert.equal(r.m[0].x,"你好 cả nhà");assert.equal(r.p[0].look.av,3);assert.deepEqual([r.p[0].look.fr,r.p[0].look.bb,r.p[0].look.co],[0,0,0],"frame 10 needs wins, unknown choices fall back");
const me=r.me;assert(!JSON.stringify(r).includes(ids[0]),"the secret id never leaves");
sql.prepare("INSERT INTO player VALUES(?,?,1040,3,0,0,1)").run(me+":ca","N0");
assert.equal((await call(0,"me",{look:{fr:10}})).look.fr,10,"three wins open frame 10");
assert.equal((await call(1,"card",{u:me})).win,3);assert.equal((await call(1,"rank",{g:"ca"},duel)).rows[0].look.fr,10,"the look shows in the ranking");
r=await call(1,"poll");assert.equal(r.m.length,1);assert.equal(r.p.length,1);const last=r.m[0].i;assert.deepEqual((await call(1,"poll",{after:last})).m,[]);
assert.equal((await call(1,"say",{x:"xem https://a.b"})).error,"link");assert.equal((await call(1,"say",{x:"gọi 0901 234 567"})).error,"phone");assert.equal((await call(1,"say",{x:"hi",name:" "})).error,"name");assert.equal((await call(1,"say",{x:"  "})).error,"invalid");
let slow=0;for(let i=0;i<7;i++)slow+=(await call(1,"say",{x:"tin "+i})).error==="slow";assert(slow>=2&&slow<=3,"flood is held: "+slow);shift+=20000;assert(!(await call(1,"say",{x:"tiếp"})).error);
await call(2,"del",{i:last});assert.equal((await call(2,"poll")).m[0].i,last,"nobody deletes for another");
await call(0,"report",{i:last});for(const i of [1,1,2])await call(i,"report",{i:last});assert.equal((await call(3,"poll")).m[0].i,last,"two people are not enough");
await call(3,"report",{i:last});assert.notEqual((await call(3,"poll")).m[0].i,last);assert.deepEqual((await call(3,"poll",{after:last+3})).gone,[last]);
assert.equal(tidy("đm, con chó dễ thương vcl",99),"**, con chó dễ thương ***");assert.equal(tidy("địt",9),"***");assert.equal(unsafe("Tôi 25 tuổi, HSK 4.5 điểm"),"");
{ // the client offers exactly what the server accepts
 const c=fs.readFileSync(new URL("hsk-chat-v1.js",root),"utf8"),LOOKS=new Function("return "+c.match(/LOOKS=(\{[\s\S]*?\n\});/)[1])();
 for(const [k,n] of Object.entries(PARTS)){assert.equal(LOOKS[k].length,n,k);LOOKS[k].forEach((x,i)=>assert.equal(x[1]==="win"?x[2]:undefined,WINS[k]?.[i],k+i));}
}
console.log("chat ok");
