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
console.log("PASS: "+books.length+" exams have a start for every listening question");
