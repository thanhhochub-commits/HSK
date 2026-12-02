/**
 * Verify the Cloudflare Pages artifact without deploying anything.
 * No network access and no third-party packages required.
 */
import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..","dist");
const required=["index.html","billing-config.js","app-hsk-billing-v22-7.js",
 "hsk-billing-v18-1.js","hsk-panda-tutor-v45.js",
 "hsk-study-content-v20.js","hsk-atelier-hero-v44.svg",
 "styles-hsk-atelier-v44.css","styles-hsk-panda-ai-v45.css","favicon.svg","_headers"];
for(const file of required)assert.ok((await fs.stat(path.join(root,file))).isFile(),"Missing release asset: "+file);
for(const blocked of [".github","supabase","tools",".env",".env.local","DESIGN-ATELIER.md","PAYMENT_GO_LIVE.md","README.md"]){
  await assert.rejects(fs.stat(path.join(root,blocked)),{code:"ENOENT"},"Development/server content leaked: "+blocked);
}
const html=await fs.readFile(path.join(root,"index.html"),"utf8");
assert.match(html,/hsk-panda-ai-v45b-20261201/,"The site must preserve V45b UI");
assert.ok(!html.includes("styles-hsk-learning-os-v46"),"V46 UI must remain rolled back");
assert.ok(!html.includes('<base href="/HSK/">'),"Cloudflare uses the root /, not /HSK/");
const config=await fs.readFile(path.join(root,"billing-config.js"),"utf8");
assert.match(config,/paymentsEnabled:\s*false/,"Do not enable real payments during migration");
assert.match(config,/experimentalOpenAll:\s*true/,"Do not change existing free trial permissions");
assert.ok(!/^\s*(?:serviceRoleKey|service_role|PAYOS_CHECKSUM_KEY)\s*[:=]/m.test(config),"Private key must not be in public config");
const asset=/\b(?:src|href)\s*=\s*["']([^"']+)["']/g;
let verified=0;
for(const match of html.matchAll(asset)){
 const ref=match[1];
 if(/^(?:https?:|data:|#|\/\/)/.test(ref))continue;
 const loc=ref.split(/[?#]/,1)[0];
 await fs.access(path.join(root,loc));verified++;
}
assert.ok(verified>=20,"Not enough asset links verified: "+verified);
const headers=await fs.readFile(path.join(root,"_headers"),"utf8");
assert.match(headers,/X-Content-Type-Options:\s*nosniff/);
console.log("PASS: HSK Panda V45b Cloudflare static release");
console.log("PASS: "+verified+" local HTML asset references resolve");
console.log("PASS: V46 redesign absent; billing remains disabled; server source excluded");
console.log("NOTE: Supabase CORS and Auth redirect URLs must be updated once real *.pages.dev hostname is known");


/* HSK Duck branding checks: keep the V45b release contract and legacy learning keys. */
assert.match(html,/hsk-duck-v1-20261202/);
assert.match(html,/<title>HSK Duck/);
assert.ok(!/HSK Panda|🐼/.test(html),"Old public branding in HTML");
const duckCss=await fs.readFile(path.join(root,"styles-hsk-duck-v1.css"),"utf8");
assert.match(duckCss,/--atelier-bg:#faf7f0/);
const duckHero=await fs.readFile(path.join(root,"hsk-atelier-hero-v44.svg"),"utf8");
assert.match(duckHero,/<title[^>]*>Vịt học giả HSK Duck/);
assert.match(await fs.readFile(path.join(root,"favicon.svg"),"utf8"),/aria-label="HSK Duck"/);
const duckApp=await fs.readFile(path.join(root,"app-hsk-billing-v22-7.js"),"utf8");
const duckTutor=await fs.readFile(path.join(root,"hsk-panda-tutor-v45.js"),"utf8");
for(const source of [duckApp,duckTutor]){
  assert.ok(!/HSK Panda|HSK PANDA|Panda AI Tutor|🐼|gấu trúc/.test(source),"Old visible brand remains");
  new (await import("node:vm")).Script(source);
}
assert.ok(duckApp.includes('localStorage.getItem("hsk-panda-v1")'),"Preserve stored progress");
assert.ok(duckApp.includes('localStorage.setItem("hsk-panda-v1"'),"Preserve progress persistence");
assert.ok(duckApp.includes("window.HSKPandaTutor")&&duckTutor.includes("window.HSKPandaTutor"),"Preserve tutor integration");
console.log("PASS: HSK Duck branding, JavaScript syntax and existing progress keys");

const approvedLogo=await fs.readFile(path.join(root,"hsk-duck-logo.webp"));assert.equal(approvedLogo.toString("ascii",0,4),"RIFF");assert.equal(approvedLogo.toString("ascii",8,12),"WEBP");assert.match(html,/hsk-duck-logo\.webp/);assert.match(duckApp,/hsk-duck-logo\.webp/);console.log("PASS: approved HSK Duck logo asset");


assert.match(html,/duck-refined-v4-20261202/);
assert.match(duckCss,/HSK Duck Refined V4/);
assert.match(duckApp,/document\.querySelector\("\.sidebar \.nav"\)/);
assert.match(duckApp,/duck4-20261202/);assert.match(duckTutor,/duck4-20261202/);
assert.match(duckHero,/data:image\/webp;base64,/);
assert.ok((await fs.stat(path.join(root,"hsk-duck-landscape-v4.svg"))).isFile());
console.log("PASS: HSK Duck V4 assets and independent navigation scroll");

assert.match(html,/duck-color-v5-20261202/);assert.match(duckCss,/V5 shared color roles/);console.log("PASS: V5 shared theme and semantic state colors");

assert.match(html,/fixed6-20261202/);const fixedSource=await fs.readFile(path.join(root,"hsk-fixed-exam-data-v6.js"),"utf8");const fixedContext={window:{}};new (await import("node:vm")).Script(fixedSource).runInNewContext(fixedContext);const fixedBooks=fixedContext.window.HSKFixedExamData.books;assert.equal(fixedBooks.length,77);assert.equal(new Set(fixedBooks.map(x=>x.code)).size,fixedBooks.length);for(const b of fixedBooks){assert.equal(Number(b.code[1]),b.level);assert.ok(b.mp3&&b.pdf);if(b.key)assert.equal(b.key.length,b.parts[0]+b.parts[1]);}assert.equal(fixedBooks.filter(b=>b.key).length,74);assert.ok(!/function startExam\(\)[\s\S]{0,400}Math.random/.test(duckApp));console.log("PASS: 77 fixed exam records and 74 source answer-key counts");

assert.match(html,/fixed6-20261202-v62/);assert.match(duckApp,/function examOptions/);assert.match(duckApp,/function examMedia/);assert.match(duckApp,/function examRenderAnswers/);const optSrc=duckApp.slice(duckApp.indexOf("function examOptions("),duckApp.indexOf("function examPreview("));const optContext={};new (await import("node:vm")).Script(optSrc).runInNewContext(optContext);for(const b of fixedBooks.filter(x=>x.key)){for(let i=0;i<b.key.length;i++){assert.ok(optContext.examOptions(b.level,i+1).includes(b.key[i]),b.code+" question "+(i+1));}}assert.deepEqual(Array.from(optContext.examOptions(1,6)),["A","B","C"]);console.log("PASS: source-defined option groups, all 74 answer keys and embedded source reader");

for(const level of [1,2,3,4,5,6]){const group=fixedBooks.filter(b=>b.level===level);assert.deepEqual(Array.from(group,b=>b.number),Array.from({length:group.length},(_,i)=>i+1));}assert.match(duckApp,/function examLabel/);console.log("PASS: stable paper numbering per HSK level");

const nativeCode=await fs.readFile(path.join(root,"hsk-exam-native-v7.js"),"utf8");const nativeContext={window:{HSKFixedExamData:fixedContext.window.HSKFixedExamData},Map};new (await import("node:vm")).Script(nativeCode).runInNewContext(nativeContext);const native=nativeContext.window.HSKExamNative;
for(const b of fixedBooks.filter(b=>b.level===1&&native.has(b.code))){assert.equal(b.level,1);for(let n=1;n<=40;n++){const q=native.question(b.code,n),opts=optContext.examOptions(b.level,n);assert.ok(q.instruction&&((q.prompt.length>0)||q.choices.length>0));assert.ok(q.choices.length===0||q.choices.length===opts.length);for(const [p,x,y,r,t] of [...q.prompt,...q.choices.flat()])assert.ok(p>=2&&p<=10&&x>=0&&y>=0&&r>x&&t>y&&r<=595&&t<=842);}}assert.equal(fixedBooks.filter(b=>native.has(b.code)).length,77);assert.match(duckApp,/examNativeRunning/);console.log("PASS: 480 source-linked native question layouts with exact option counts");

assert.match(html,/fixed6-20261202-v62-v71/);assert.deepEqual(Array.from(fixedBooks.filter(b=>!b.key),b=>b.code),["H31007","H41008","H51113"]);const adv=fixedContext.window.HSKFixedExamData.advancedPapers;assert.equal(adv.length,5);for(let i=0;i<5;i++){assert.equal(adv[i].number,i+1);assert.equal(adv[i].pdfPage,8+i*28);assert.ok(adv[i].pdf&&adv[i].listening&&adv[i].speaking);}assert.match(duckApp,/\[1,2,3,4,5,6,7,8,9\]\.map/);console.log("PASS: nine distinct HSK targets; five advanced source papers; missing keys explicitly tracked");

assert.match(html,/fixed6-20261202-v62-v71-v72/);const hsk1=fixedBooks.filter(b=>b.level===1);assert.equal(hsk1.length,12);assert.equal(new Set(hsk1.map(b=>b.key.join(""))).size,12);assert.ok(hsk1.every(b=>native.has(b.code)));console.log("PASS: all twelve HSK1 papers have distinct answer keys and question mappings");

const adaptiveSource=await fs.readFile(path.join(root,"hsk-exam-adaptive-v73.js"),"utf8"),adCtx={window:{}};new (await import("node:vm")).Script(adaptiveSource).runInNewContext(adCtx);
const adaptive=adCtx.window.HSKExamAdaptive;
const testBook={code:"H29999",level:2,parts:[2,2,0],key:["√","×","A","B"]};
const page=(number,text,lines)=>({number,text,lines,width:595,height:842});
const line=(text,y,x=95)=>({text,y,x,h:12});
const fixture=[page(1,"H29999",[]),page(2,"questions",[line("1．",350),line("2．",450),line("3． A",560),line("4． B",650)]),page(3,"H29999 卷答案\n1．√ 2．× 3．A 4．B",[])];
assert.equal(Object.keys(adaptive.indexPages(testBook,fixture)).length,4);adaptive.checkKey(testBook,fixture);
assert.throws(()=>adaptive.indexPages(testBook,[page(1,"H29998",[]),...fixture.slice(1)]),/mã đề/);
assert.throws(()=>adaptive.indexPages(testBook,[fixture[0],page(2,"questions",[line("1．",350),line("4．",450)]),fixture[2]]),/vị trí/);
assert.throws(()=>adaptive.checkKey({...testBook,key:["×","×","A","B"]},fixture),/không khớp/);
assert.match(html,/v73/);assert.equal(fixedBooks.filter(b=>native.has(b.code)).length,77);console.log("PASS: adaptive registration; synthetic numbering and fail-closed checks (not real-paper visual validation)");

assert.ok(fixedBooks.filter(b=>!b.key).every(b=>b.unscored&&b.parts.length===3));assert.match(duckApp,/unscored:!b.key/);console.log('PASS: missing keys remain unscored');
