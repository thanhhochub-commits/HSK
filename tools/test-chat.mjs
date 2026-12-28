// The chat room and profiles (functions/api/chat.js) on an in-memory database: node tools/test-chat.mjs
import assert from "node:assert/strict";import fs from "node:fs";
import {DatabaseSync} from "node:sqlite";
import {onRequestPost} from "../functions/api/chat.js";
import {onRequestPost as duel} from "../functions/api/duel.js";
import {onRequestGet as pic} from "../functions/api/pic.js";
import {PARTS,WINS,tidy,letter,fold,unsafe} from "../functions/_lib/chat-look.js";
const root=new URL("..",import.meta.url),sql=new DatabaseSync(":memory:");
sql.exec("CREATE TABLE duel(id TEXT PRIMARY KEY,p1 TEXT,p2 TEXT);CREATE TABLE player(id TEXT PRIMARY KEY,name TEXT,rating INT,w INT DEFAULT 0,l INT DEFAULT 0,dr INT DEFAULT 0,t INT);"+["chat-d1.sql","chat-d1-2.sql","chat-d1-3.sql"].map(f=>fs.readFileSync(new URL("database/"+f,root),"utf8")).join(";"));
const DB={prepare(q){const st=sql.prepare(q);let a=[];const x={bind(...b){a=b;return x;},async first(){return st.get(...a)??null;},async all(){return {results:st.all(...a)};},async run(){if(st.columns().length)return x.all();return {results:[],meta:{changes:Number(st.run(...a).changes)}};}};return x;},async batch(l){const out=[];for(const x of l)out.push(await x.run());return out;}};
const rung=[];globalThis.fetch=async(_,o)=>{rung.push(...JSON.parse(o.body).messages.map(m=>m.topic));return new Response();};
const real=Date.now;let shift=0;Date.now=()=>real()+shift;
const ids=[1,2,3,4,5].map(n=>"00000000-0000-4000-8000-00000000000"+n),call=async(i,a,x={},f=onRequestPost)=>(await f({env:{DB},request:new Request("https://x.y/api/chat",{method:"POST",headers:{Origin:"https://x.y"},body:JSON.stringify({a,id:ids[i],name:"N"+i,...x})})})).json();
const W={q:[["w",0]]},world=v=>v.q.w;
let r=await call(0,"say",{...W,x:" 你好  cả nhà ",look:{av:3,fr:10,bb:99,co:-1,up:"x"},bio:"học mỗi ngày",xp:120,st:3,wd:40,lv:2}),p0=r.p.find(p=>p.u===r.me);
assert.equal(world(r).m[0].x,"你好 cả nhà");assert.deepEqual(p0.look,{av:3,fr:0,bb:0,bg:0,co:0,ti:0},"frame 10 needs wins, unknown choices and pictures fall back");
const U=[r.me];assert(!JSON.stringify(r).includes(ids[0]),"the secret id never leaves");assert(rung.includes("hz-world"));
sql.prepare("INSERT INTO player VALUES(?,?,1040,3,0,0,1)").run(U[0]+":ca","N0");
assert.equal((await call(0,"me",{look:{fr:10}})).look.fr,10,"three wins open frame 10");
for(const i of [1,2,3,4])U[i]=(await call(i,"me")).u;
assert.equal((await call(1,"card",{u:U[0]})).win,3);assert.equal((await call(1,"rank",{g:"ca"},duel)).rows[0].look.fr,10,"the look shows in the ranking");
r=await call(1,"sync",W);assert.equal(world(r).m.length,1);const last=world(r).m[0].i,seen=()=>({q:[["w",last]],since:Date.now()+1000});assert.deepEqual(world(await call(1,"sync",seen())).m,[]);
assert.equal((await call(1,"say",{x:"xem https://a.b"})).error,"link");assert.equal((await call(1,"say",{x:"gọi 0901 234 567"})).error,"phone");assert.equal((await call(1,"say",{x:"hi",name:" "})).error,"name");assert.equal((await call(1,"say",{x:"  "})).error,"invalid");
let slow=0;for(let i=0;i<7;i++)slow+=(await call(1,"say",{x:"tin "+i})).error==="slow";assert(slow>=2&&slow<=3,"flood is held: "+slow);const rest=()=>{shift+=30000;};rest();
await call(2,"del",{i:last});assert.equal(world(await call(2,"sync",W)).m[0].h,undefined,"nobody deletes for another");
await call(0,"report",{i:last});for(const i of [1,1,2])await call(i,"report",{i:last});assert.equal(world(await call(3,"sync",W)).m[0].h,undefined,"two people are not enough");
rest();const t0=Date.now();await call(3,"report",{i:last});r=world(await call(4,"sync",{q:[["w",last+9]],since:t0})).m.find(m=>m.i===last);assert.equal(r.h,1);assert.equal(r.x,"","a hidden message is sent without its words");

// friends and private talks
assert.equal((await call(0,"dm",{u:U[1]})).error,"stranger");
await call(0,"add",{u:U[1]});r=await call(1,"sync");assert.deepEqual(r.fr,[[U[0],0,0]]);assert(rung.length>1);
r=await call(1,"yes",{u:U[0]});assert.deepEqual(r.fr,[[U[0],1,0]]);assert.equal(r.rooms.length,1);const d=r.rooms[0].r;assert.equal((await call(0,"dm",{u:U[1]})).r,d);
r=await call(0,"sync");assert.equal(r.notes[0].k,"yes");assert.equal(r.nt,0);assert.equal((await call(0,"sync",{nt:r.notes[0].i})).nt,r.notes[0].i);
rest();const D=i=>({r:d,q:[[d,i||0]]});r=await call(0,"say",{...D(),x:"Bí mật https://a.b\n0901234567"});const secret=r.q[d].m.at(-1);assert.equal(secret.x,"Bí mật https://a.b\n0901234567","private words are not changed");
assert.equal((await call(1,"sync")).rooms[0].un,1);r=await call(1,"sync",D());assert.equal(r.q[d].m.length,2);
r=await call(1,"sync",D(secret.i));assert.equal(r.rooms[0].un,0);assert.equal((await call(0,"sync",D())).q[d].mem.find(m=>m.u===U[1]).s,secret.i,"the sender sees it was read");
for(const a of ["say","old","react","del","report","set","leave"]){r=await call(2,a,{r:d,i:a==="old"?999:secret.i,x:"a",e:1});assert(r.error,"a stranger cannot "+a);}
assert.equal((await call(2,"sync",D())).q[d],null);assert(!JSON.stringify(await call(2,"sync",D())).includes("Bí mật"));
rest();const t1=Date.now();await call(1,"react",{i:secret.i,e:2});r=(await call(0,"sync",{...D(secret.i),since:t1})).q[d].m;assert.deepEqual(r[0].rx,{[U[1]]:2});await call(1,"react",{i:secret.i,e:0});assert.equal((await call(0,"sync",D())).q[d].m[1].rx,undefined);
r=await call(1,"say",{...D(secret.i),x:"trả lời",re:secret.i});assert.equal(r.q[d].m.at(-1).re,secret.i);assert.equal(r.q[d].old[0].x,secret.x);
await call(1,"set",{r:d,wipe:1});assert.equal((await call(1,"sync",D())).q[d].m.length,0);assert.equal((await call(0,"sync",D())).q[d].m.length,3,"emptying is for oneself only");

// groups
rest();assert.equal((await call(0,"group",{n:"Lớp",u:[U[2]]})).error,"invalid","only friends");
await call(2,"add",{u:U[0]});await call(0,"add",{u:U[2]});assert.equal((await call(0,"sync")).fr.filter(f=>f[1]).length,2,"asking someone who asked is a yes");
rest();r=await call(0,"group",{n:"Lớp HSK 3",u:[U[1],U[2],U[3]]});const g=r.r;assert.equal(r.rooms.find(x=>x.r===g).c,3);assert.equal((await call(1,"sync")).notes[0].k,"group");
await call(0,"say",{r:g,x:"chào nhóm"});assert.equal((await call(1,"gkick",{r:g,u:U[2]})).error,"gone","only the owner removes people");
await call(2,"add",{u:U[3]});await call(3,"yes",{u:U[2]});await call(2,"gadd",{r:g,u:[U[3]]});r=(await call(3,"sync",{q:[[g,0]]})).q[g];assert.equal(r.mem.length,4);assert(!r.m.some(m=>m.x==="chào nhóm"),"newcomers do not read what was said before");
await call(0,"gkick",{r:g,u:U[3]});assert.equal((await call(3,"sync",{q:[[g,0]]})).q[g],null);
await call(0,"leave",{r:g});assert.equal((await call(1,"sync",{q:[[g,0]]})).q[g].mem.find(m=>m.o).u,U[1],"the group gets a new owner");await call(1,"leave",{r:g});await call(2,"leave",{r:g});assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM room WHERE id=?").get(g).n,0);

// pictures
const jpg=Buffer.concat([Buffer.from([255,216,255,224]),Buffer.alloc(90,7)]).toString("base64");
assert.equal((await call(0,"pic",{k:"a",d:Buffer.from("<svg onload=1>").toString("base64")})).error,"picture");
const up=(await call(0,"pic",{k:"a",d:jpg})).i;assert.equal((await call(0,"me",{look:{up}})).look.up,up);assert.equal((await call(1,"me",{look:{up}})).look.up,undefined,"not someone else's picture");
const get=i=>pic({env:{DB},request:new Request("https://x.y/api/pic?i="+i),waitUntil(){}});let a=await get(up);assert.equal(a.headers.get("Content-Type"),"image/jpeg");assert.equal(Buffer.from(await a.arrayBuffer()).toString("base64"),jpg);
for(const i of [1,2,3])await call(i,"flag",{u:U[0]});assert.equal((await get(up)).status,404);assert.equal((await call(1,"card",{u:U[0]})).look.up,undefined);
rest();const ph=(await call(1,"pic",{k:"m",d:jpg})).i;r=await call(1,"say",{r:d,pic:ph,q:[[d,0]]});assert.deepEqual([r.q[d].m.at(-1).k,r.q[d].m.at(-1).x],[1,ph]);assert.equal((await call(0,"say",{r:d,pic:ph})).error,"invalid");

// pins, stickers, the photos of a room, looking for words, jumping to an old message
rest();const first=(await call(0,"say",{...D(),x:"Bí mật mới"})).q[d].m.at(-1).i;shift+=5;const pins=v=>v.q[d].pins.map(x=>x.i);r=await call(1,"pin",{...D(),i:first,on:1});assert.deepEqual(pins(r),[first]);assert.equal(r.q[d].m.at(-1).x,"pin "+first);assert.deepEqual(pins(await call(0,"sync",D())),[first],"both see the pin");
const lots=[];for(let i=0;i<4;i++){rest();lots.push((await call(0,"say",{...D(),x:"tin số "+i})).q[d].m.at(-1).i);shift+=5;await call(0,"pin",{...D(),i:lots[i],on:1});}
assert.deepEqual(pins(await call(0,"sync",D())),lots.slice(1).reverse(),"the newest three stay");await call(1,"pin",{...D(),i:lots[3]});await call(0,"del",{i:lots[2]});assert.deepEqual(pins(await call(0,"sync",D())),[lots[1]]);
rest();r=(await call(0,"say",{...D(),sk:4})).q[d].m.at(-1);assert.deepEqual([r.k,r.x],[3,"4"]);assert.equal(world(await call(0,"say",{...W,r:"w",sk:99})).m.at(-1).x,"13");
assert.deepEqual((await call(0,"pics",{r:d})).m.map(x=>x.x),[ph]);assert.deepEqual((await call(0,"seek",{r:d,x:"MAT MOI"})).m.map(x=>x.i),[first]);
r=await call(0,"old",{r:d,i:lots[3],to:first});assert(r.m.some(x=>x.i===first)&&r.m.at(-1).i<lots[3]);
for(const [a,x] of [["pin",{i:first,on:1}],["pics",{}],["seek",{x:"bí"}]])assert((await call(2,a,{r:d,...x})).error,"a stranger cannot "+a);

// blocking, searching, the talk of a match
rest();await call(1,"block",{u:U[0],on:1});assert.equal((await call(0,"say",{r:d,x:"a"})).error,"stranger");assert.equal((await call(0,"add",{u:U[1]})).error,"blocked");assert(!(await call(0,"find",{x:"N1"})).p.length);await call(1,"block",{u:U[0]});
await call(4,"me",{name:"Đỗ Ánh"});assert.equal((await call(0,"find",{x:"do anh"})).p[0].u,U[4]);assert.equal((await call(0,"find",{x:U[4].slice(0,8).toUpperCase()})).p[0].u,U[4]);assert.equal((await call(0,"find",{x:"%%"})).p.length,0);
const m=crypto.randomUUID();sql.prepare("INSERT INTO duel VALUES(?,?,?)").run(m,U[0],U[4]);rest();await call(0,"say",{r:"m:"+m,x:"cố lên"});assert.equal((await call(4,"sync",{q:[["m:"+m,0]]})).q["m:"+m].m[0].x,"cố lên");assert.equal((await call(2,"sync",{q:[["m:"+m,0]]})).q["m:"+m],null);
assert.equal((await call(0,"toString")).error,"invalid");
assert.equal(tidy("đm, con chó dễ thương vcl",99),"**, con chó dễ thương ***");assert.equal(tidy("địt",9),"***");assert.equal(unsafe("Tôi 25 tuổi, HSK 4.5 điểm"),"");assert.equal(letter(" a\n\n\n\nb\u200b ",9),"a\n\nb");assert.equal(fold("  Đỗ  ÁNH"),"do anh");
{ // the client offers exactly what the server accepts
 const c=fs.readFileSync(new URL("hsk-chat-v1.js",root),"utf8"),LOOKS=new Function("return "+c.match(/LOOKS=(\{[\s\S]*?\n\});/)[1])();
 for(const [k,n] of Object.entries(PARTS)){assert.equal(LOOKS[k].length,n,k);LOOKS[k].forEach((x,i)=>assert.equal(x[1]==="win"?x[2]:undefined,WINS[k]?.[i],k+i));}
}
console.log("chat ok");
