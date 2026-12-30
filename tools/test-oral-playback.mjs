import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const read=name=>fs.readFileSync(new URL("../"+name,import.meta.url),"utf8");
const context={window:{},location:{hash:""},localStorage:{getItem:()=>null},URLSearchParams};
for(const file of ["hskk-source-catalog-v1.js","hskk-room-v1.js"])vm.runInNewContext(read(file),context);
const {HSKKRoom,HSKKSourceCatalog}=context.window;
const api=read("functions/api/hskk-audio/[code].js");
for(const paper of HSKKSourceCatalog){
 context.location.hash="#exam?library=1&kind=hskk&level="+paper.level+"&paper="+paper.code;
 const html=HSKKRoom.render();
 assert.match(html,/class="panel exam-native-audio exam-player"/,paper.code);
 assert.match(html,/<audio controls[^>]+data-hskk-audio/,paper.code);
 assert.ok(paper.ready&&api.includes('"'+paper.code+'"')&&html.includes('/api/hskk-audio/'+paper.code),paper.code);
 context.location.hash+="&mode=full";
 assert.match(HSKKRoom.render(),/data-hskk-start/);
 const {q,e}=context.window.HSKKCues[paper.code];
 if(paper.minutes){
  const answers=JSON.parse(read("dist/oral-audio/"+paper.code+".json"));
  assert.equal(q.length,Object.keys(answers).length);
  assert.ok(e.at(-1)<paper.minutes*60);
  for(let i=0;i<q.length;i++) assert.ok(answers[i+1].prompt&&e[i]>q[i]);
 }
}
console.log("PASS",HSKKSourceCatalog.length,"oral papers with full test and individual playback");

const grading=read("functions/api/hsk-ai-free.js").replace(/^import .*$/gm,"").replace(/^export /gm,"");
const model={a:{},b:{},c:{},d:{},e:{},practice:(await import("../functions/_lib/hskk-practice.js")).references};
vm.runInNewContext(grading+"\nthis.byType=rubrics;",model);
let total=0;
for(const [code,{items}] of Object.entries(model.practice)){
 for(const [number,ref] of Object.entries(items)){
  const meta={code,n:+number};
  assert.equal(model.speechReference(code,meta.n).prompt,ref.prompt);
  if(ref.type==="repeat"){
   const exact=await model.gradeSpeech({},meta,ref.prompt);
   assert.equal(exact.score,100);
   const wrong=await model.gradeSpeech({},meta,"完全不同");
   assert.ok(wrong.score<100);
  }else assert.ok(model.byType[ref.type]);
  total++;
 }
}
assert.equal(total,82);
console.log("PASS",total,"oral reference texts, tasks and repetition scores");
