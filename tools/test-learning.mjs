// Run with node tools/test-learning.mjs [dist]
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {runInNewContext} from "node:vm";
const root=new URL(process.argv[2]==="dist"?"../dist/":"../",import.meta.url);
const read=file=>readFileSync(new URL(file,root),"utf8");
const parts={};
const window={HSK_GIAO_AN:{fill(data){Object.assign(parts,data);}}};
const run=file=>runInNewContext(read(file),{window},{filename:file});
for(const [,file] of read("index.html").matchAll(/<script src="((?:hsk-vocab-[\w-]+|hsk-giao-an-\d+-v1|vocabulary-data|lesson-data)\.js)/g))run(file);
const key=x=>x.level+":"+x.n;
const indexed=new Map([...window.HSK_VOCAB_IMPORTED,...window.HSK_VOCAB_CORRECTIONS].map(x=>[key(x),x]));
const syllabus=[...indexed.values()].filter(x=>!window.HSK_COURSE_ONLY[x.level]?.includes(x.n));
// Multiset from pp. 77–351 of https://download.chinesetest.cn/newhsk-site/Syllabus/H_DG_1110.pdf
// Primary level, written form and pronunciation. Retain repeated senses and all tone marks.
const py=p=>p.normalize("NFC").toLowerCase().replace(/[\s’'·-]/g,"");
const rows=syllabus.map(x=>x.level+"|"+x.h.replace(/[\s\d（）()]/g,"")+"|"+py(x.p)).sort();
assert.equal(rows.length,11000);
assert.equal(createHash("sha256").update(rows.join("\n")).digest("hex"),"3a1c158783bc9c87345b9626468d53609e574454208a9b6641f558337fdd0320");
const levels=[1,2,3,4,5,6,79];
assert.deepEqual(levels.map(l=>syllabus.filter(x=>x.level===l).length),[300,200,500,1000,1600,1800,5600]);
let sentences=0,questions=0,words=0;
for(const l of levels){
 run("hsk-giao-an-"+l+"-bai-v1.js");
 for(const band of l===79?["79-1","79-2","79-3","79-4"]:[l]){
  const {entries}=JSON.parse(read("flash-examples-v717-"+band+".json"));
  for(const [n,e] of Object.entries(entries)){
   const k=l+":"+n,w=indexed.get(k);
   assert.equal(e.w,w?.h,k);
   assert.ok(e.cn&&e.py&&e.vi&&w.h.replace(/\d+$/,"").split("…").every(s=>e.cn.includes(s)),k);
   if(e.reading)assert.equal(py(e.reading),py(w.p),k);
   sentences++;
  }
 }
}
assert.equal(sentences,10309);
assert.equal(Object.keys(parts).length,170);
for(const [id,d] of Object.entries(parts)){
 const groups=window.HSK_GIAO_AN_DATA[id].w;
 for(const [h,p,v] of groups.flat()){assert.ok(h&&p&&v&&!/[\u4e00-\u9fff]/.test(p),id);words++;}
 for(const [title,lines] of d.t){
  assert.ok(title&&lines.length,id);
  for(const [,cn,p,vi] of lines)assert.ok(cn&&vi&&(p||Number(id.split("-")[0])>4),id);
 }
 for(const [prompt,opts,i,why] of [...d.r,...d.e]){
  assert.ok(prompt&&opts.length>1&&new Set(opts).size===opts.length&&Number.isInteger(i)&&opts[i]&&why,id);
  questions++;
 }
}
assert.ok(window.HSK_GIAO_AN_DATA["5-27"].w.flat().some(([h,p,v])=>h==="将军"&&p==="jiāngjūn"&&v==="chiếu tướng"));
run("hsk-grammar-library-v23.js");
const grammar=window.HSK_GRAMMAR_V23.flatMap(g=>g.examples);
for(const [cn,vi] of grammar)assert.ok(cn&&vi&&!/[{}]/.test(cn+vi));
console.log({syllabus:rows.length,sentences,words,questions,grammar:grammar.length});
