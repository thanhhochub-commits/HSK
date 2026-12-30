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
 assert.ok(html.includes("Luyện nghe"),paper.code);
 if(api.includes('"'+paper.code+'"'))assert.ok(html.includes('/api/hskk-audio/'+paper.code),paper.code);
 else{
  assert.ok(!html.includes('/api/hskk-audio/'),paper.code);
  assert.equal((html.match(/data-preview-line=/g)||[]).length,paper.level==="advanced"?6:14);
 }
}
console.log("PASS",HSKKSourceCatalog.length,"oral papers checked against available audio");
