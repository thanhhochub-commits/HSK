// Run: node tools/test-exam-cues.mjs. Every exam recording needs one ascending start per listening question.
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import vm from "node:vm";
const load=async file=>import("data:text/javascript,"+encodeURIComponent(await fs.readFile(new URL("../"+file,import.meta.url),"utf8")));
const {cues}=await load("functions/_lib/hsk-exam-cues.js");
const context={window:{}};
new vm.Script(await fs.readFile(new URL("../hsk-fixed-exam-data-v6.js",import.meta.url),"utf8")).runInNewContext(context);
const books=context.window.HSKFixedExamData.books;
assert.equal(books.length,Object.keys(cues).length);
for(const {code,parts} of books){
 const cue=cues[code];
 assert.equal(cue?.q.length,parts[0],code);
 assert.ok(cue.q.every((at,i)=>at>(cue.q[i-1]??0)&&at<cue.s),code);
 if(cue.h){assert.equal(cue.n.length,parts[0],code);assert.ok(cue.q[0]>cue.h[1],code);}
}
const room=await fs.readFile(new URL("../hsk-advanced-room-v75.js",import.meta.url),"utf8");
const advanced=vm.runInNewContext("("+room.match(/const cues=(\{.*?\]\}\})/s)[1]+")");
assert.equal(Object.keys(advanced).length,5);
for(const [paper,{listening,speaking}] of Object.entries(advanced)){
 assert.equal(listening.length,40,paper);assert.equal(speaking.length,7,paper);
 for(const list of [listening,speaking])assert.ok(list.every((at,i)=>at>=(list[i-1]??0)),paper);
}
const hskk={window:{}};
new vm.Script(await fs.readFile(new URL("../hskk-source-catalog-v1.js",import.meta.url),"utf8")).runInNewContext(hskk);
const spoken=hskk.window.HSKKSourceCatalog.filter(p=>p.ready);
assert.equal(spoken.length,Object.keys(hskk.window.HSKKCues).length);
for(const {code,level} of spoken){
 const {q,e}=hskk.window.HSKKCues[code];
 assert.equal(q.length,{basic:27,intermediate:14,advanced:6}[level],code);assert.equal(e.length,q.length,code);
 assert.ok(q.every((at,i)=>at>(e[i-1]??60)&&e[i]>at+3),code);
}
console.log("PASS: "+spoken.length+" HSKK papers have a start and a prompt end for every question");
console.log("PASS: "+books.length+" exams have a start for every listening question");
