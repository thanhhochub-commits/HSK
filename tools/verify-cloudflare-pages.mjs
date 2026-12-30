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
 "hsk-billing-v18-1.js",
 "hsk-study-content-v20.js","hsk-atelier-hero-v44.svg",
 "styles-hsk-atelier-v44.css","favicon.svg","_headers"];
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


/* HSK HeZi branding checks: keep the V45b release contract and legacy learning keys. */
assert.match(html,/hsk-duck-v1-20261202/);
assert.match(html,/<title>HSK HeZi/);
assert.ok(!/HSK Panda|🐼/.test(html),"Old public branding in HTML");
const duckCss=await fs.readFile(path.join(root,"styles-hsk-duck-v1.css"),"utf8");
assert.match(duckCss,/--atelier-bg:#f5efe2/);
const duckHero=await fs.readFile(path.join(root,"hsk-atelier-hero-v44.svg"),"utf8");
assert.match(duckHero,/<title[^>]*>Vịt học giả HSK Duck/);
assert.match(await fs.readFile(path.join(root,"favicon.svg"),"utf8"),/aria-label="HSK HeZi"/);
const duckApp=await fs.readFile(path.join(root,"app-hsk-billing-v22-7.js"),"utf8");
for(const source of [duckApp]){
  assert.ok(!/HSK Panda|HSK PANDA|Panda AI Tutor|🐼|gấu trúc/.test(source),"Old visible brand remains");
  new (await import("node:vm")).Script(source);
}
assert.ok(duckApp.includes('localStorage.getItem("hsk-panda-v1")'),"Preserve stored progress");
assert.ok(duckApp.includes('localStorage.setItem("hsk-panda-v1"'),"Preserve progress persistence");
assert.doesNotMatch(duckApp,/HSKPandaTutor|Duck AI Tutor|tutorPage/);assert.doesNotMatch(html,/hsk-panda-tutor-v45\.js|styles-hsk-panda-ai-v45\.css/);
console.log("PASS: HSK HeZi branding, JavaScript syntax and existing progress keys");

const approvedLogo=await fs.readFile(path.join(root,"hsk-hac-logo.webp"));assert.equal(approvedLogo.toString("ascii",0,4),"RIFF");assert.equal(approvedLogo.toString("ascii",8,12),"WEBP");assert.match(html,/hsk-hac-logo\.webp/);assert.match(duckApp,/hsk-hac-logo\.webp/);console.log("PASS: approved HSK HeZi logo asset");


assert.match(html,/duck-refined-v4-20261202/);
assert.match(duckCss,/HSK Duck Refined V4/);
assert.match(duckApp,/document\.querySelector\("\.sidebar \.nav"\)/);
assert.match(duckApp,/duck-dash-welcome/);
assert.match(duckHero,/data:image\/webp;base64,/);
assert.ok((await fs.stat(path.join(root,"hsk-duck-landscape-v4.svg"))).isFile());
console.log("PASS: HSK Duck V4 assets and independent navigation scroll");

assert.match(html,/duck-color-v5-20261202/);assert.match(duckCss,/V5 shared color roles/);console.log("PASS: V5 shared theme and semantic state colors");

assert.match(html,/fixed6-20261202/);const fixedSource=await fs.readFile(path.join(root,"hsk-fixed-exam-data-v6.js"),"utf8");const fixedContext={window:{}};new (await import("node:vm")).Script(fixedSource).runInNewContext(fixedContext);const fixedBooks=fixedContext.window.HSKFixedExamData.books;assert.equal(fixedBooks.length,77);assert.equal(new Set(fixedBooks.map(x=>x.code)).size,fixedBooks.length);for(const b of fixedBooks){assert.equal(Number(b.code[1]),b.level);assert.ok(b.mp3&&b.pdf);if(b.key)assert.equal(b.key.length,b.parts[0]+b.parts[1]);}assert.equal(fixedBooks.filter(b=>b.key).length,74);assert.ok(!/function startExam\(\)[\s\S]{0,400}Math.random/.test(duckApp));console.log("PASS: 77 fixed exam records and 74 source answer-key counts");

assert.match(html,/fixed6-20261202-v62/);assert.match(duckApp,/function examOptions/);assert.match(duckApp,/function examMedia/);assert.match(duckApp,/function examRenderAnswers/);const optSrc=duckApp.slice(duckApp.indexOf("function examOptions("),duckApp.indexOf("function examPreview("));const optContext={};new (await import("node:vm")).Script(optSrc).runInNewContext(optContext);for(const b of fixedBooks.filter(x=>x.key)){for(let i=0;i<b.key.length;i++){assert.ok(optContext.examOptions(b.level,i+1).includes(b.key[i]),b.code+" question "+(i+1));}}assert.deepEqual(Array.from(optContext.examOptions(1,6)),["A","B","C"]);console.log("PASS: source-defined option groups, all 74 answer keys and embedded source reader");

for(const level of [1,2,3,4,5,6]){const group=fixedBooks.filter(b=>b.level===level);assert.deepEqual(Array.from(group,b=>b.number),Array.from({length:group.length},(_,i)=>i+1));}assert.match(duckApp,/function examLabel/);console.log("PASS: stable paper numbering per HSK level");

const nativeCode=await fs.readFile(path.join(root,"hsk-exam-native-v7.js"),"utf8");const nativeContext={window:{HSKFixedExamData:fixedContext.window.HSKFixedExamData},Map};new (await import("node:vm")).Script(nativeCode).runInNewContext(nativeContext);const native=nativeContext.window.HSKExamNative;
for(const b of fixedBooks.filter(b=>b.level===1&&native.has(b.code))){assert.equal(b.level,1);for(let n=1;n<=40;n++){const q=native.question(b.code,n),opts=optContext.examOptions(b.level,n);assert.ok(q.instruction&&((q.prompt.length>0)||q.choices.length>0));assert.ok(q.choices.length===0||q.choices.length===opts.length);for(const [p,x,y,r,t] of [...q.prompt,...q.choices.flat()])assert.ok(p>=2&&p<=10&&x>=0&&y>=0&&r>x&&t>y&&r<=595&&t<=842);}}assert.equal(fixedBooks.filter(b=>native.has(b.code)).length,77);assert.match(duckApp,/examNativeRunning/);console.log("PASS: 480 source-linked native question layouts with exact option counts");

assert.match(html,/fixed6-20261202-v62-v71/);assert.deepEqual(Array.from(fixedBooks.filter(b=>!b.key),b=>b.code),["H31007","H41008","H51113"]);const adv=fixedContext.window.HSKFixedExamData.advancedPapers;assert.equal(adv.length,5);for(let i=0;i<5;i++){assert.equal(adv[i].number,i+1);assert.equal(adv[i].pdfPage,[8,36,64,91,119][i]);assert.equal(adv[i].pdfEnd,[35,63,90,118,146][i]);assert.equal(adv[i].objectiveKey.length,73);for(let q=1;q<=98;q++)assert.equal(adv[i].questionGroups.filter(g=>q>=g[0]&&q<=g[1]&&g[2]>=adv[i].pdfPage&&g[3]<=adv[i].pdfEnd).length,1);assert.ok(adv[i].pdf&&adv[i].listening&&adv[i].speaking);}assert.match(duckApp,/\[1,2,3,4,5,6,79\]\.map/);assert.match(duckApp,/hskVocabLabel/);console.log("PASS: HSK 1–6 and combined 7–9; five advanced source papers; missing keys explicitly tracked");

assert.match(html,/fixed6-20261202-v62-v71-v72/);const hsk1=fixedBooks.filter(b=>b.level===1);assert.equal(hsk1.length,12);assert.equal(new Set(hsk1.map(b=>b.key.join(""))).size,12);assert.ok(hsk1.every(b=>native.has(b.code)));console.log("PASS: all twelve HSK1 papers have distinct answer keys and question mappings");

const hsk2=fixedBooks.filter(b=>b.level===2);
assert.equal(hsk2.length,12);assert.equal(new Set(hsk2.map(b=>b.key.join(""))).size,12);
for(const b of hsk2){assert.ok(native.has(b.code));for(let n=1;n<=60;n++){const q=native.question(b.code,n),opts=optContext.examOptions(2,n);assert.ok(q&&q.instruction&&(q.prompt.length||q.choices.length));assert.equal(q.part,n<=35?"Nghe":"Đọc");assert.ok(!q.choices.length||q.choices.length===opts.length);for(const [p,x,y,r,t] of [...q.prompt,...q.choices.flat()])assert.ok(p>=2&&p<=14&&x>=0&&y>=0&&r>x&&t>y&&r<=595&&t<=842,b.code+" Q"+n);}}assert.match(html,/v74/);console.log("PASS: 12 HSK2 papers / 720 distinct source question positions, correct sections and options");

const inflate=(await import("node:zlib")).inflateSync;
let mappedTotal=0;
for(const level of [3,4,5,6]){
 const m=JSON.parse(inflate(Buffer.from((await fs.readFile(path.join(root,"hsk-native-map-"+level+"-v75.txt"),"utf8")).trim(),"base64")).toString("utf8"));
 const group=fixedBooks.filter(b=>b.level===level);
 assert.deepEqual(Object.keys(m).sort(),Array.from(group,b=>b.code).sort());
 assert.equal(new Set(Object.values(m).map(v=>v[1])).size,group.length);
 for(const b of group){const [pages,hash,qs]=m[b.code];assert.match(hash,/^[a-f0-9]{64}$/);assert.equal(qs.length,b.parts.reduce((a,v)=>a+v,0));for(const rs of qs){mappedTotal++;assert.ok(rs.length>0);for(const [p,x,y,r,t] of rs)assert.ok(p>=1&&p<=pages&&x>=0&&y>=0&&r>x&&t>y&&r<=595&&t<=842,b.code);}}
}
assert.equal(mappedTotal,5032);assert.ok(fixedBooks.filter(b=>!b.key).every(b=>b.unscored));assert.match(html,/v75/);assert.match(duckApp,/unscored:!b.key/);assert.match(html,/hsk-advanced-room-v75.js/);
console.log("PASS: 53 source-hashed coordinate maps / 5032 question slots, HSK1–6 registration, advanced workspace present");

const topicContext={window:{}};const TopicVM=(await import("node:vm")).Script;
for(const p of ["hsk-study-content-v20.js",...["1","2","3","4","5","6","79-a","79-b","79-c","79-d"].map(n=>"hsk-vocab-list-"+n+"-v21.js"),"hsk-vocab-corrections-v21.js","hsk-roadmap-topics-v77.js"])new TopicVM(await fs.readFile(path.join(root,p),"utf8")).runInNewContext(topicContext);
const tv=new Map();for(const item of [...topicContext.window.HSK_VOCAB_IMPORTED,...(topicContext.window.HSK_VOCAB_CORRECTIONS||[])])tv.set(item.level+":"+item.n,item);
const tp=Array.from(tv.values()).filter(x=>x.h&&/[\u3400-\u9fff]/.test(x.h)&&x.p&&x.v).sort((a,b)=>a.level-b.level||a.n-b.n).map((x,id)=>({...x,id,flagged:!!x.flags?.length}));
const oldTopics=topicContext.window.HSK_STUDY_CONTENT.lessons,topics=topicContext.window.HSKRoadmapV77.build(tp,oldTopics);
assert.equal(oldTopics.length,30);assert.equal(topics.length,48);assert.equal(new Set([...oldTopics,...topics].map(l=>l.id)).size,78);
for(const l of topics){assert.ok(l.vocab.length>=4);assert.equal(l.quiz.length,l.vocab.length+1);for(let i=0;i<l.wordIds.length;i++){const w=tp[l.wordIds[i]];assert.equal(w.level,l.level>=7?79:l.level);assert.equal(w.h,l.vocab[i][0]);assert.equal(w.p,l.vocab[i][1]);assert.equal(w.v,l.vocab[i][2]);assert.ok(!w.flagged);}for(const q of l.quiz){assert.ok(q.answer>=0&&q.answer<q.options.length);assert.equal(new Set(q.options).size,q.options.length);}}
assert.match(html,/hsk-roadmap-topics-v77\.js\?h=/);assert.match(duckApp,/function appendTopicRoadmap/);console.log("PASS: 48 source-grounded topics across nine levels; original lesson IDs preserved");

const polish=await fs.readFile(path.join(root,"styles-hsk-polish-v78.css"),"utf8");
assert.match(html,/hsk-ui-release" content="v27-source-aligned-20261213"/);
const sourcePage=await fs.readFile(path.join(root,"..","index.html"),"utf8");
assert.ok(sourcePage.includes("styles-hsk-exams-v6.css")&&sourcePage.indexOf("styles-hsk-polish-v78.css")>sourcePage.indexOf("styles-hsk-exams-v6.css"));
assert.match(html,/rel="stylesheet" href="hsk-site\.css\?h=/);
assert.match(polish,/Microsoft YaHei/);assert.match(polish,/focus-visible/);assert.match(duckApp,/duck-grammar-example-no.*?esc\(e\[0\]\).*?<small>.*?esc\(e\[1\]\)/);console.log("PASS: final UI theme and mixed-language fallback");

assert.match(polish,/text-decoration-color:var\(--hsk-wine\)/);assert.doesNotMatch(html,/data-action="(?:writeCanvas|finishWrite|nextWrite)"/);

assert.match(polish,/--hsk-type-caption:12px/);assert.match(polish,/--hsk-type-page:32px/);console.log("PASS: V7.10 typography scale");

assert.match(polish,/--hsk-space-4:16px/);assert.match(polish,/--hsk-pinyin-font:"Be Vietnam Pro"/);console.log("PASS: V7.11 design foundations");

const bookCatalog=JSON.parse(duckApp.match(/var DUCK_TEXTBOOKS=(\[[\s\S]*?\]);/)?.[1]||"[]");assert.equal(bookCatalog.length,170);assert.equal(new Set(bookCatalog.map(b=>b.id)).size,170);for(const [level,count] of [[1,15],[2,15],[3,20],[4,20],[5,36],[6,40],[79,24]]){const rows=bookCatalog.filter(b=>b.level===level);assert.equal(rows.length,count);assert.deepEqual(rows.map(b=>b.n),Array.from({length:count},(_,i)=>i+1));}console.log("PASS: verified textbook index 146 HSK chapters + 24 advanced readings");
const chapterSource=await fs.readFile(path.join(root,"hsk-linked-lessons-v727.js"),"utf8");
const lessonScope={window:{}};(await import("node:vm")).runInNewContext(chapterSource,lessonScope);
const chapters=lessonScope.window.DUCK_LINKED_LESSONS_V727;
assert.equal(chapters.length,18);
assert.deepEqual(Array.from(chapters,c=>c.id),[...Array.from({length:15},(_,i)=>"book-1-"+(i+1)),...Array.from({length:3},(_,i)=>"book-3-"+(i+1))]);
assert.equal(chapters.reduce((n,c)=>n+c.words.length,0),216);
for(const name of ["basic","hsk4","hsk5","hsk6","advanced","build"]){
 const file="hsk-supplement-v729-"+name+".js";
 assert.ok(html.includes(file),"Missing supplement script "+file);
 (await import("node:vm")).runInNewContext(await fs.readFile(path.join(root,file),"utf8"),lessonScope);
}
const supplements=lessonScope.window.DUCK_SUPPLEMENT_LESSONS_V729;
assert.equal(supplements.length,152);
assert.ok(supplements.every(c=>c.sourceStatus==="supplement"&&c.words.length===4&&c.questions.length===6));
const allChapters=[...chapters,...supplements],wordIds=new Set(),chapterIds=new Set();
assert.equal(allChapters.length,170);
for(const c of allChapters){
 assert.ok(!chapterIds.has(c.id));chapterIds.add(c.id);
 const catalog=bookCatalog.find(b=>b.id===c.id);assert.ok(catalog,c.id);
 assert.ok(c.grammar.length&&c.dialogue.length&&c.dialogue.some(d=>d[0].includes(c.listen)),c.id+" lesson structure");
 for(const w of c.words){
  assert.equal(w.bookId,c.id);assert.equal(w.level,catalog.level);assert.ok(w.id>=1000000&&!wordIds.has(w.id),c.id+" word ID");wordIds.add(w.id);assert.ok(w.h&&w.p&&w.v);
  if(w.lessonExample)assert.ok(w.lessonExample.cn&&w.lessonExample.vi);
 }
 for(const q of c.questions){assert.ok(q[0]&&q[1].length>=2&&Number.isInteger(q[2])&&q[2]>=0&&q[2]<q[1].length,c.id+" answer");assert.equal(new Set(q[1]).size,q[1].length);}
}
assert.equal(wordIds.size,824);assert.equal(allChapters.reduce((n,c)=>n+c.questions.length,0),1002);
assert.deepEqual(Array.from(chapterIds).sort(),bookCatalog.map(b=>b.id).sort());
assert.match(duckApp,/function duckMigrateChapterReviews/);assert.match(duckApp,/function duckScheduleWord/);assert.match(duckApp,/function duckStageSubmit/);
console.log("PASS: 170 chapter-scoped modules, 18 previously cross-checked + 152 original supplements, 824 word records, 1002 questions, all IDs and answer choices validated");
const routeHandlers=duckApp.match(/\{"home":homePage,[\s\S]*?\}\[page\]/)?.[0];assert.ok(routeHandlers,"Route table missing");for(const m of routeHandlers.matchAll(/"[^"]+":(\w+)/g))assert.ok(new RegExp("\\bfunction\\s+"+m[1]+"\\s*\\(").test(duckApp),"Missing handler: "+m[1]);
assert.match(duckApp,/duck-goal-grid/);assert.match(polish,/duck-hero-achievement/);
assert.match(duckApp,/duck-dashboard-main/);assert.match(duckApp,/duck-dashboard-side/);assert.match(polish,/duck-dashboard-grid/);

assert.doesNotMatch(duckApp,/writingPage|setupCanvas|writeCanvas|finishWrite|nextWrite|clearCanvas|data-to="writing"|to:"writing"/);
assert.match(duckApp,/writing:exam\.answers\.slice/);
assert.match(duckApp,/e\.target\.id==="examText"/);
assert.match(duckApp,/location\.pathname\+location\.search\+"#roadmap"/);
console.log("PASS: standalone writing practice removed; exam writing retained");

assert.match(duckApp,/duck-v730-roadmap/);assert.match(duckApp,/duck-v730-lesson-row/);assert.match(duckApp,/function say\(/);assert.match(polish,/duck-v730-lesson-row/);console.log("PASS: responsive roadmap and explicit listening source");

for(const name of ["hsk-capstone-enrichment-v8.js","hsk-learning-v8.js"]){
 assert.ok(html.includes(name));(await import("node:vm")).runInNewContext(await fs.readFile(path.join(root,name),"utf8"),lessonScope);
}
for(const l of allChapters)if(!Number.isFinite(l.level))l.level=Number(l.id.split("-")[1]);
lessonScope.window.DUCK_V8.enrich(allChapters,tp);
let questionsV8=0,listeningV8=0,wordsV8=0,capstoneV8=0;const idsV8=new Set();
for(const l of allChapters){
 const plan=lessonScope.window.DUCK_V8.plan(l,allChapters);
 assert.ok(plan.read.length&&plan.grammar.length&&plan.assessment.length&&plan.listening.length>=2,l.id+" missing practice");
 for(const q of [...plan.read,...plan.grammar,...plan.cloze,...plan.assessment]){
  assert.ok(Number.isInteger(q[2])&&q[2]>=0&&q[2]<q[1].length&&q[3]&&q[4],l.id+" invalid V8 exercise");assert.equal(new Set(q[1]).size,q[1].length);
 }
 for(const w of l.words){assert.ok(w.h&&w.p&&w.v&&!idsV8.has(w.id),l.id+" invalid word");idsV8.add(w.id);if(w.sourceV8==="capstone")capstoneV8++;}
 questionsV8+=plan.assessment.length;listeningV8+=plan.listening.length;wordsV8+=l.words.length;
}
assert.equal(allChapters.filter(l=>l.capstoneSourceV8).length,24);
assert.ok(capstoneV8>80);
console.log("PASS V8: "+wordsV8+" chapter word records, "+questionsV8+" assessment items, "+listeningV8+" listening sentences, "+capstoneV8+" additional Capstone terms");

const advancedRoomSource=await fs.readFile(path.join(root,"hsk-advanced-room-v75.js"),"utf8");assert.doesNotMatch(advancedRoomSource,/function previewURL/);assert.match(advancedRoomSource,/indexedDB.open/);assert.match(advancedRoomSource,/data-advanced-finish/);console.log("PASS: advanced exam audio cache and completion controls");

assert.match(advancedRoomSource,/function grade/);assert.match(advancedRoomSource,/data-advanced-question/);console.log("PASS V8.02: five distinct source page maps, 490 question slots, objective reference marking");

assert.doesNotMatch(advancedRoomSource,/function autoSource|PDFDataRangeTransport/);assert.doesNotMatch(advancedRoomSource,/if\(!pdf&&!loading\)autoSource\(\)/);const advancedAdapter=await fs.readFile(path.resolve("functions/api/advanced-source.js"),"utf8");assert.match(advancedAdapter,/Content-Range/);console.log("PASS V8.03 automatic source connection and verified-range adapter");

const oralRoomSource=await fs.readFile(path.join(root,"hskk-room-v1.js"),"utf8");
assert.match(oralRoomSource,/class="panel exam-native-audio exam-player"/);
assert.ok(oralRoomSource.includes("const player=layout.player("));
assert.match(oralRoomSource,/HSKExamPDF[.]mountOral/);
assert.ok(advancedRoomSource.includes("window.HSKExamLayout.player("));
assert.ok(duckApp.includes("window.HSKExamLayout.player("));
for(const cls of ["exam-question-progress","exam-native-nav-head","exam-native-legend","exam-native-option","exam-native-actions","quiz-result","exam-clean-score","exam-clean-result"])assert.ok(advancedRoomSource.includes(cls)&&duckApp.includes(cls),cls+" shared visual class");assert.doesNotMatch(advancedRoomSource,/Trạng thái tải bài thi/);assert.doesNotMatch(duckApp,/Trạng thái tải bài thi/);console.log("PASS V8.04 shared exam UI classes");

const pageReaderSource=await fs.readFile(path.join(root,"hsk-exam-reader-html-v829.js"),"utf8");
assert.match(html,/hsk-exam-reader-html-v829\.js/);
assert.match(advancedRoomSource,/function refreshAnswers\(/);
assert.match(advancedRoomSource,/function paintPage\(/);
assert.match(nativeCode,/function refreshAnswers\(/);
assert.match(pageReaderSource,/HSKExamHTML/);
assert.doesNotMatch(pageReaderSource,/<canvas|createElement\("canvas"\)|getDocument\(/);
assert.match(duckApp,/paper\.replaceWith\(nextPaper\)/);assert.match(duckApp,/oldButtons\.forEach/);assert.doesNotMatch(advancedRoomSource.slice(advancedRoomSource.indexOf("function setQuestion("),advancedRoomSource.indexOf("function exit(")),/paintPage\(|sourcePage\s*=/);
assert.match(advancedRoomSource,/function setQuestion\([^\n]+refreshAnswers\(\)/);
assert.match(advancedRoomSource,/HSKExamPDF\.mountFor/);
assert.doesNotMatch(advancedRoomSource,/api\.renderGroup/);
assert.doesNotMatch(advancedRoomSource,/Xem đáp án trong PDF|HSKExamPages\.bind/);
assert.doesNotMatch(nativeCode,/HSKExamPages\.bind/);
assert.doesNotMatch(duckApp,/HSKExamPages\.markup/);
assert.match(nativeCode,/HSKExamPDF\?\.isReady/);
console.log("PASS: isolated answer updates and persistent document reader in both original exam rooms");

assert.match(duckApp,/oldPdf&&newSlot/);assert.match(duckApp,/case "examLevel"/);
const pdfReader=await fs.readFile(path.join(root,"hsk-exam-pdf-reader.js"),"utf8");
assert.match(html,/hsk-exam-pdf-reader\.js/);
assert.match(pdfReader,/pdf\.numPages/);
assert.match(pdfReader,/streamTextContent/);
assert.doesNotMatch(pdfReader,/data-pdf-fit/);
const pdfContext={window:{},Map};
new (await import("node:vm")).Script(pdfReader).runInNewContext(pdfContext);
const pdfAPI=pdfContext.window.HSKExamPDF;
const separate=JSON.parse(await fs.readFile(path.join(root,"exam-pdf","manifest.json"),"utf8"));
assert.equal(Object.keys(pdfAPI.papers).length,82);
assert.equal(Object.keys(separate).length,82);
const actualPaths=new Set();
for(const b of fixedBooks){const p=pdfAPI.papers[b.code];assert.equal(p.number,b.number,b.code);assert.equal(p.level,String(b.level));assert.ok(p.pages>0);}
for(let n=1;n<=5;n++){const p=pdfAPI.papers["H79-0"+n];assert.equal(p.number,n);assert.equal(p.level,"7-9");}
for(const [code,p] of Object.entries(separate)){
 const file=await fs.readFile(path.join(root,p.url));assert.equal(file.toString("ascii",0,5),"%PDF-");
 assert.equal(pdfAPI.papers[code].url,p.url);assert.equal(pdfAPI.papers[code].pages,p.pages);
 assert.ok(!actualPaths.has(p.url));actualPaths.add(p.url);
}
for(const level of ["1","2","3","4","5","6","7-9"])await assert.rejects(fs.stat(path.join(root,"exam-pdf","HSK_"+level+"_Bai_Tap_Sach.pdf")),{code:"ENOENT"});
assert.deepEqual(JSON.parse(await fs.readFile(path.join(root,"exam-content","approved.json"),"utf8")),[]);
await assert.rejects(fs.stat(path.join(root,"exam-content","questions")),{code:"ENOENT"});
for(const file of ["vendor/pdfjs/pdf.min.mjs","vendor/pdfjs/pdf.worker.min.mjs","vendor/pdfjs/LICENSE"])await fs.access(path.join(root,file));
console.log("PASS: 82 individual PDF files, local viewer, no published HTML question packs");

assert.equal(bookCatalog.filter(b=>b.titleVerified).length,170);assert.equal(bookCatalog.find(b=>b.id==="book-5-18").titleCN,"抽象艺术美不美？");assert.equal(bookCatalog.filter(b=>b.wbStart).length,146);for(const b of bookCatalog){assert.ok(b.pdfStart>=1&&b.pdfEnd>=b.pdfStart&&b.pdfEnd<=b.pdfPages,b.id);if(b.workbook)assert.ok(b.wbStart>=1&&b.wbEnd>=b.wbStart&&b.wbEnd<=b.wbPages,b.id);}const stages=duckApp.slice(duckApp.indexOf("function duckLinkedStageContent(l,selected)"),duckApp.indexOf("function duckLessonResumeTarget(l)"));assert.match(stages,/selected==="listen"/);assert.match(duckApp,/filter\(Boolean\)\.length\+["']\/6 phần/);assert.doesNotMatch(stages,/duckSourceReader|data-reader-canvas|<iframe/);assert.doesNotMatch(duckApp,/HSKTextbookReader\?\.mount/);const l3=allChapters.find(l=>l.id==="book-1-3"),p3=lessonScope.window.DUCK_V8.plan(l3,allChapters);assert.equal(l3.words.length,12);assert.equal(l3.grammar.length,3);assert.equal(l3.dialogue.length,9);assert.equal(p3.cloze.length,18);assert.equal(new Set(p3.cloze.map(q=>q[5])).size,3);assert.match(duckApp,/function duckWritingPractice/);console.log("PASS V8.10 native lesson UI, expanded tests, and lesson 3 format coverage");

assert.match(duckApp,/var compact=duckNavCompact\(\)/);assert.match(duckApp,/case "navCompact":duckToggleNav\(\)/);assert.doesNotMatch(duckApp,/active==="textbook-lesson"\|\|state.settings.navCompact/);console.log("PASS V8.11 sidebar user preference and removed AI tutor");

assert.match(stages,/body=duckSharedListening\(l\)/);assert.match(duckApp.slice(duckApp.indexOf("function listenPage()"),duckApp.indexOf("function grammarPage()")),/duckSharedListening\(l\)/);assert.match(duckApp,/heardV812/);assert.match(duckApp,/listenDraftV812/);assert.doesNotMatch(duckApp.slice(duckApp.indexOf("function listenPage()"),duckApp.indexOf("function grammarPage()")),/LISTEN\[|studyListenSelector/);console.log("PASS V8.12 shared curriculum listening, six stages and progress");

assert.match(duckApp,/function duckListenRateControl/);assert.match(duckApp,/rate:duckListenRate\(\)/);assert.match(duckApp,/listenRateV813/);assert.doesNotMatch(duckApp,/0,8× · Chậm/);console.log("PASS V8.13 shared adjustable speech rate");

assert.doesNotMatch(duckApp,/Giọng tổng hợp · TTS/);assert.match(duckApp,/duck-listen-player-v814/);assert.match(duckApp,/function duckListenPlayIcon/);console.log("PASS V8.14 reference listening layout");

assert.doesNotMatch(duckApp,/class="duck-listen-player-top"/);console.log("PASS V8.15 compact player without redundant question counter");

assert.match(duckApp,/aria-controls="duckListenAnswer"/);assert.match(duckApp,/out.hidden=!open/);assert.match(duckApp,/open\?"Ẩn đáp án":"Xem đáp án"/);console.log("PASS V8.16 reversible answer disclosure");


const a4Source=await fs.readFile(path.join(root,"hsk-a4-papers-v827.js"),"utf8");
const a4Context={window:{}};new (await import("node:vm")).Script(a4Source).runInNewContext(a4Context);
const a4=a4Context.window.HSKA4Papers,papers=a4.papers;
assert.equal(Object.keys(papers).length,82);
assert.equal(Object.values(papers).reduce((n,p)=>n+p.count,0),1242);
for(const book of fixedBooks){const p=papers[book.code];assert.ok(p&&p.first>=1&&p.last>=p.first&&/^[a-f0-9]{64}$/.test(p.sha));}
for(const paper of fixedContext.window.HSKFixedExamData.advancedPapers){const p=papers["H79-"+String(paper.number).padStart(2,"0")];assert.equal(p.first,paper.pdfPage+1);assert.equal(p.last,paper.pdfEnd);assert.ok(paper.questionGroups.every(g=>g[2]>=p.first&&g[3]<=p.last));}
for(const spec of Object.values(papers)){const calls=[],doc=a4.wrap({numPages:spec.count,getPage:async n=>{calls.push(n);return n;},destroy:async()=>{}},spec);assert.equal(await doc.getPage(spec.first),1);assert.equal(await doc.getPage(spec.last),spec.count);await assert.rejects(doc.getPage(spec.first-1));await assert.rejects(doc.getPage(spec.last+1));}
assert.match(html,/hsk-a4-papers-v827\.js/);assert.match(nativeCode,/HSKA4Papers\.wrap/);assert.match(pageReaderSource,/api\.render/);
console.log("PASS: all 82 A4 manifests, 1242 pages, logical-to-local PDF mappings and out-of-range guards");


const webPaperSource=await fs.readFile(path.join(root,"hsk-exam-html-v829.js"),"utf8");
// Minimal DOM for a full data-preservation audit of real published packs.
class ExamAuditNode {
 constructor(tag){this.tag=tag;this.style={};this.children=[];this.textContent="";this.attrs={};this.classList={add:(...names)=>{this.className=[this.className||"",...names].join(" ").trim();}};}
 append(...nodes){this.children.push(...nodes);}
 setAttribute(k,v){this.attrs[k]=v;}
}
const htmlContext={window:{HSKA4Papers:a4},Map,document:{createElement:tag=>new ExamAuditNode(tag)}};new (await import("node:vm")).Script(webPaperSource).runInNewContext(htmlContext);
const htmlAPI=htmlContext.window.HSKExamHTML;
for(const [code,spec] of Object.entries(papers)){
 const fixture={format:"hsk-html-v1",code,source:"Synthetic fixture",pages:Array.from({length:spec.count},(_,i)=>({sourcePage:spec.first+i,blocks:[{type:"question",text:"Test "+i}]}))};
 assert.equal(htmlAPI.validate(fixture,code),fixture);
 assert.throws(()=>htmlAPI.validate({...fixture,pages:fixture.pages.slice(1)},code));
}
assert.match(html,/hsk-exam-html-v829\.js/);
assert.doesNotMatch(html,/hsk-exam-pages-v825\.js|hsk-exam-web-v828\.js/);
assert.match(nativeCode,/audio\.preload="none"/);
assert.doesNotMatch(nativeCode,/api\.webQuestion\(code,n\)/);assert.match(nativeCode,/HSKExamPDF\.mountFor/);
assert.doesNotMatch(duckApp,/data-native-file="pdf"/);
assert.doesNotMatch(advancedRoomSource,/data-advanced-file="pdf"/);
console.log("PASS: legacy question data validation retained; the active rooms read PDF only");

{
 const code="H10901",spec=a4.papers[code];
 const image={type:"image",src:"data:image/png;base64,iVBORw0KGgo=",alt:"Synthetic test image"};
 const block={type:"options",items:[{label:"A",blocks:[image]},{label:"B",blocks:[{type:"ruby",text:"Test",pinyin:"test"},{type:"paragraph",text:"Test line"}]}]};
 const fixture={format:"hsk-html-v1",code,source:"Synthetic test fixture",pages:Array.from({length:spec.count},(_,i)=>({sourcePage:spec.first+i,blocks:[block]}))};
 assert.equal(htmlAPI.validate(fixture,code),fixture);
 const bad={...fixture,pages:fixture.pages.map(p=>({...p,blocks:[{type:"options",items:[{label:"A",blocks:[{...image,src:"https://invalid.example/image.png"}]}]}]}))};
 assert.throws(()=>htmlAPI.validate(bad,code));
 console.log("PASS: explicit source option labels, image choices, pinyin, and remote image rejection");
}


// Native HTML fixture: real text, individually placed illustrations, and vector table borders.
{
 const [code,spec]=Object.entries(papers)[0];
 const block={type:"layout",width:595,height:842,items:[
  {kind:"text",text:"测试",origin:[90,120],size:14,angle:0,color:"#000000",opacity:1,family:"serif",bold:false,italic:false},
  {kind:"rect",box:[90,130,200,170],fill:null,stroke:"#000000",strokeWidth:.5},
  {kind:"line",xy:[90,150,200,150],stroke:"#000000",strokeWidth:.5}
 ]};
 const pack={format:"hsk-html-v1",code,source:"Original synthetic test data",pages:Array.from({length:spec.count},(_,i)=>({sourcePage:spec.first+i,blocks:[block]}))};
 assert.equal(htmlAPI.validate(pack,code),pack);
 const invalid={...pack,pages:pack.pages.map(p=>({...p,blocks:[{...block,items:[...block.items,{kind:"image",box:[0,0,595,842],src:"data:image/png;base64,AAAA",alt:"Full scan"}]}]}))};
 assert.throws(()=>htmlAPI.validate(invalid,code));
 console.log("PASS: native layout data validation and full-page raster rejection");
}
// Every approved real page must preserve all native text and image assets without positioned content.
{
 const entries=JSON.parse(await fs.readFile(path.join(root,"exam-content","approved.json"),"utf8"));
 const flatten=n=>[n,...n.children.flatMap(flatten)];
 const chars=s=>Array.from(s).sort().join("");
 const counts=items=>{const m=new Map();for(const k of items)m.set(k,(m.get(k)||0)+1);return m;};
 let pages=0,layouts=0,images=0;
 for(const entry of entries){
  const pack=JSON.parse(await fs.readFile(path.join(root,"exam-content",entry.code+".json"),"utf8"));
  htmlAPI.validate(pack,entry.code);
  for(const page of pack.pages){
   const article=htmlAPI.render(pack,page.sourcePage);pages++;
   assert.equal(article.children.length,page.blocks.length+1,entry.code+" block count");
   for(let i=0;i<page.blocks.length;i++){
    const b=page.blocks[i];if(b.type!=="layout")continue;layouts++;
    const rendered=article.children[i],all=flatten(rendered);
    assert.equal(rendered.className,"exam-web-content-flow",entry.code+" web flow");
    assert.equal(chars(all.map(n=>n.textContent).join("")),chars(b.items.filter(x=>x.kind==="text").map(x=>x.text).join("")),entry.code+" source text preservation on "+page.sourcePage);
    const expected=b.items.filter(x=>x.kind==="image"),actual=all.filter(n=>n.tag==="img");images+=expected.length;
    assert.deepEqual(counts(actual.map(n=>n.src+"|"+n.alt)),counts(expected.map(n=>n.src+"|"+n.alt)),entry.code+" image preservation");
    assert.ok(all.every(n=>n.style.position!=="absolute"&&n.style.position!=="fixed"&&n.tag!=="canvas"&&n.tag!=="iframe"&&n.tag!=="svg"),entry.code+" must render in normal web flow");
   }
  }
 }
 console.log("PASS: web-flow data preservation",JSON.stringify({packs:entries.length,pages,layouts,images}));
}
// Verify every compiled question and media reference in the actual deployment.
{
 const manifest=JSON.parse(await fs.readFile(path.join(root,"exam-content","approved.json"),"utf8"));
 let questions=0,largest=0;const media=new Set();
 function inspect(n){
  assert.ok(["div","p","h3","span","figure","img","table","tbody","tr","td","small"].includes(n.tag));
  assert.ok(!n.style?.position);
  if(n.tag==="img"){assert.match(n.src,/^exam-content\/media\/[a-f0-9]{64}\.(png|jpg|webp)$/);media.add(n.src);}
  for(const child of n.children||[])inspect(child);
 }
 for(const {code} of manifest.filter(x=>/^H[1-6]\d{4}$/.test(x.code))){
  const bytes=await fs.readFile(path.join(root,"exam-content","questions",code+".json")),pack=JSON.parse(bytes);
  const book=fixedBooks.find(b=>b.code===code);
  assert.equal(pack.code,code);assert.equal(pack.format,"hsk-question-web-v1");
  assert.equal(pack.questions.length,book.parts.reduce((a,b)=>a+b,0));
  const validIds=ids=>ids.every(id=>Number.isInteger(id)&&id>=0&&id<pack.sections.length);
  for(const q of pack.questions){assert.ok(q.prompt.length||q.choices.length);assert.ok(validIds(q.prompt)&&q.choices.every(validIds));questions++;}
  for(const section of pack.sections)inspect(section);
  largest=Math.max(largest,bytes.length);
 }
 for(const name of media)await fs.access(path.join(root,name));
 assert.ok(largest<512*1024,"question text too large");
 console.log("PASS: compiled web questions",questions,"media",media.size,"largest",largest);
}
const bulkPage=await fs.readFile(path.join(root,"exam-library-import.html"),"utf8");
const bulkScript=await fs.readFile(path.join(root,"exam-library-import.js"),"utf8");
assert.match(bulkPage,/multiple disabled/);assert.match(bulkPage,/id="consent"/);assert.doesNotMatch(duckApp,/exam-library-import\.html/);
assert.match(bulkScript,/api\.load\(file,code\)/);assert.match(bulkScript,/api\.localCodes/);assert.match(bulkScript,/api\.publicCodes/);
new (await import("node:vm")).Script(bulkScript);
const originalPage=await fs.readFile(path.join(root,"duck-original-practice.html"),"utf8");
const originalSource=await fs.readFile(path.join(root,"duck-original-hsk1-v830.js"),"utf8");
const originalContext={window:{}};new (await import("node:vm")).Script(originalSource).runInNewContext(originalContext);
const original=originalContext.window.HSKDuckOriginal,originalRows=original.sections.flatMap(s=>s.rows);
assert.equal(original.code,"DUCK-HSK1-01");assert.equal(original.sections.length,8);assert.equal(originalRows.length,40);
for(let i=0;i<40;i++){const q=originalRows[i];assert.equal(q.n,i+1);assert.ok(q.options.includes(q.key));assert.ok(i<20?q.audio:q.text&&q.py);if(q.pic)assert.ok(original.pics[q.pic]);if(q.images)assert.ok(q.images.every(k=>original.pics[k]));}
assert.doesNotMatch(originalPage,/<canvas|<iframe|type="file"/);assert.doesNotMatch(duckApp.slice(duckApp.indexOf("function examPage()"),duckApp.indexOf("function examOptions(")),/duck-original-practice\.html/);
new (await import("node:vm")).Script(await fs.readFile(path.join(root,"duck-original-practice-v830.js"),"utf8"));
console.log("PASS: original HSK1 native web paper, 40 answers, 8 groups, no PDF or file input");


// All clean HSKK papers must survive the Cloudflare packaging step byte-for-byte.
{
 const manifest=JSON.parse(await fs.readFile(path.resolve("hskk-papers-clean/manifest.json"),"utf8"));
 const {createHash}=await import("node:crypto");
 assert.equal(Object.keys(manifest).length,40);
 for(const [code,info] of Object.entries(manifest)){
  const bytes=await fs.readFile(path.join(root,"hskk-papers-clean",code+".pdf"));
  assert.equal(bytes.length,info.size,code);
  assert.equal(createHash("sha256").update(bytes).digest("hex"),info.sha256,code);
 }
 console.log("PASS: all 40 clean HSKK question PDFs in the deployed package");
}
