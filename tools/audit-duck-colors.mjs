import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile,mkdir} from "node:fs/promises";
import {existsSync} from "node:fs";
import path from "node:path";
import {chromium} from "playwright-core";
const root=path.resolve("dist");
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".svg":"image/svg+xml",".webp":"image/webp",".png":"image/png"};
const server=createServer(async(req,res)=>{try{const url=new URL(req.url,"http://127.0.0.1");const file=path.resolve(root,"."+ (url.pathname==="/"?"/index.html":url.pathname));if(!file.startsWith(root+path.sep))throw Error("invalid path");const data=await readFile(file);res.writeHead(200,{"Content-Type":mime[path.extname(file)]||"application/octet-stream"});res.end(data);}catch{res.writeHead(404);res.end();}});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
const base="http://127.0.0.1:"+server.address().port;
const executablePath=[process.env.CHROME_PATH,"/usr/bin/google-chrome","/usr/bin/google-chrome-stable","/usr/bin/chromium"].find(p=>p&&existsSync(p));
assert.ok(executablePath,"Chrome must be available on the runner");
import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
const axePath=require.resolve("axe-core/axe.min.js");
const routes=["home","roadmap","textbook-lesson?id=book-1-1","course-lesson","vocab","discover","word-set?pack=1-1","flashcards","listening","grammar","grammar-quiz","exam","exam-result","games","leaderboard","progress","pro","checkout","account","payment-status","settings"];
let browser;
let failures=[];let unresolved=[];
try{
 browser=await chromium.launch({executablePath,headless:true,args:["--no-sandbox"]});
 await mkdir("audit-screenshots",{recursive:true});
 // Both entry points must show the same question, answer and persisted draft.
 {
  const p=await browser.newPage({viewport:{width:1366,height:768}});
  await p.route("**/*",r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.goto(base+"/#textbook-lesson?id=book-1-1&step=listen&audio=s0");
  await p.locator(".duck-listen-shared").waitFor();
  for(const width of [1366,1024,390]){
   await p.setViewportSize({width,height:768});
   const v=await p.locator(".duck-listen-player-v814").evaluate(e=>{const b=e.querySelector(".duck-listen-play"),c=e.querySelector(".duck-listen-player-copy"),s=e.querySelector(".duck-listen-speed"),br=b.getBoundingClientRect(),cr=c.getBoundingClientRect(),sr=s.getBoundingClientRect();return {radius:getComputedStyle(b).borderTopLeftRadius,width:br.width,height:br.height,left:br.left,copy:cr.left,speed:sr.left,align:getComputedStyle(c).textAlign,overflow:e.scrollWidth>e.clientWidth};});
   assert.equal(v.radius,"50%");assert.equal(v.width,v.height);assert.ok(v.left<v.copy&&v.copy<v.speed);assert.equal(v.align,"left");assert.equal(v.overflow,false);
   assert.equal(await p.locator(".duck-listen-source").count(),0);assert.equal(await p.locator(".duck-listen-player-top").count(),0);
  }
  await p.setViewportSize({width:1366,height:768});
  assert.equal(await p.locator("#duckListenRate option").count(),11);
  assert.equal(await p.locator("#duckListenRate").inputValue(),"1");
  await p.locator("#duckListenRate").selectOption("1.2");
  // Simulated speech service verifies real utterance rates without relying on installed voices.
  await p.evaluate(()=>{window.__rates=[];Object.defineProperty(window,"SpeechSynthesisUtterance",{configurable:true,value:class {constructor(text){this.text=text;}}});Object.defineProperty(window,"speechSynthesis",{configurable:true,value:{getVoices:()=>[{name:"Test Mandarin",lang:"zh-CN"}],cancel(){},speak(u){window.__rates.push(u.rate);u.onstart?.();}}});});
  await p.locator('[data-action="duckV8Listen"]').click();
  assert.equal(await p.evaluate(()=>window.__rates.at(-1)),1.2);
  await p.locator("#duckListenRate").selectOption("0.7");
  assert.equal(await p.evaluate(()=>window.__rates.at(-1)),0.7);
  await p.locator('[data-action="duckV8Listen"]').click();
  assert.equal(await p.locator('[data-action="duckV8Listen"]').getAttribute("aria-pressed"),"false");

  await p.locator('[data-action="duckV812Reveal"]').click();
  const answer=await p.locator("#duckListenAnswer b").textContent();
  const reveal=p.locator('[data-action="duckV812Reveal"]');
  assert.equal(await reveal.getAttribute("aria-expanded"),"true");
  await reveal.click();assert.equal(await reveal.getAttribute("aria-expanded"),"false");assert.equal(await p.locator("#duckListenAnswer").isVisible(),false);assert.equal(await p.locator("#duckListenAnswer").textContent(),"");
  await reveal.click();assert.equal(await p.locator("#duckListenAnswer b").textContent(),answer);
  await reveal.click();assert.equal(await p.locator("#duckListenAnswer").isVisible(),false);
  await p.locator("#duckLinkedInput").fill(answer);
  await p.locator('[data-action="duckV8Dictation"]').click();
  assert.match(await p.locator("#duckLinkedFeedback").textContent(),/Chính xác/);
  const score=await p.locator(".duck-listen-shared .study-pill").textContent();
  await p.evaluate(()=>location.hash="listening?id=book-1-1&audio=s0");
  await p.locator('main[data-view="listening"]').waitFor();
  assert.equal(await p.locator("#duckListenRate").inputValue(),"0.7");
  assert.equal(await p.locator("#duckLinkedInput").inputValue(),answer);
  assert.equal(await p.locator(".duck-listen-shared .study-pill").textContent(),score);
  await p.locator('[data-action="duckV812Reveal"]').click();
  assert.equal(await p.locator("#duckListenAnswer b").textContent(),answer);
  await p.locator('[data-action="duckV812Reveal"]').click();assert.equal(await p.locator("#duckListenAnswer").isVisible(),false);
  assert.equal(await p.locator(".duck-listen-chapter-list [data-action=duckListenBook]").count(),36);
  await p.locator('[data-action=duckListenLevel][data-id="79"]').click();
  await p.locator('.duck-listen-chapter-list [data-book="book-79-1"]').waitFor();
  assert.equal(await p.locator(".duck-listen-chapter-list [data-action=duckListenBook]").count(),336);
  await p.close();console.log("PASS V8.12 shared listening UI and cross-route saved state");
 }

 // Dedicated sidebar regression: route changes, mobile drawer and desktop/tablet toggle.
 for(const width of [1366,1024,768,390]){
  const p=await browser.newPage({viewport:{width,height:844},reducedMotion:"reduce"});
  await p.route("**/*",r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.goto(base+"/#textbook-lesson?id=book-1-4&step=grammar");
  await p.locator(".duck-v730-workspace").waitFor();
  if(width>680){
   const toggle=p.locator(".duck-nav-collapse"),side=p.locator(".sidebar");
   assert.ok(await toggle.isVisible(),"toggle "+width);
   if(await toggle.getAttribute("aria-expanded")==="false")await toggle.click();
   assert.equal(await toggle.getAttribute("aria-expanded"),"true");
   assert.ok(await side.locator('.nav-item[data-to="home"] span').isVisible());
   assert.ok((await side.boundingBox()).width>=230);
   await toggle.click();assert.equal(await toggle.getAttribute("aria-expanded"),"false");
   assert.ok((await side.boundingBox()).width<100);
   await toggle.click();
   for(const route of ["home","roadmap","textbook-lesson?id=book-1-4&step=grammar","listening","exam?library=1","settings"]){
    await p.evaluate(r=>location.hash=r,route);
    await p.locator('main[data-view="'+route.split("?")[0]+'"]').waitFor();
    assert.equal(await toggle.getAttribute("aria-expanded"),"true",route);
    assert.ok(await side.locator('.nav-item[data-to="home"] span').isVisible(),route);
   }
   await p.reload();await p.locator('.duck-nav-collapse[aria-expanded="true"]').waitFor();
  }else{
   await p.locator(".topbar .mobile-menu").click();
   await p.locator(".sidebar.open").waitFor();
   assert.ok(await p.locator('.sidebar .nav-item[data-to="home"] span').isVisible());
   await p.locator(".duck-nav-collapse").click();assert.equal(await p.locator(".sidebar.open").count(),0);
  }
  assert.equal(await p.locator('[data-to="tutor"]').count(),0);
  await p.evaluate(()=>location.hash="tutor");await p.locator('main[data-view="home"]').waitFor();assert.equal(await p.locator('[data-to="tutor"]').count(),0);
  await p.close();console.log("PASS V8.11 sidebar and removed tutor",width);
 }

 // Exercise the actual page reader and advanced room on deterministic synthetic PDF pages.
 for(const width of [1366,390]){
  const p=await browser.newPage({viewport:{width,height:768}});
  await p.route(base+"/__advanced_render_test",r=>r.fulfill({contentType:"text/html",body:'<!doctype html><html><head><link rel="stylesheet" href="/styles-hsk-exams-v6.css"></head><body><div class="app-shell"><div class="container" id="testRoot"></div></div></body></html>'}));
  await p.goto(base+"/__advanced_render_test");
  await p.addScriptTag({path:path.join(root,"hsk-fixed-exam-data-v6.js")});
  await p.addScriptTag({path:path.join(root,"hsk-exam-pages-v825.js")});
  const source=await readFile(path.join(root,"hsk-advanced-room-v75.js"),"utf8");
  await p.addScriptTag({content:source.replace("window.HSKAdvancedRoom={","window.HSKAdvancedRoom={testPDF:v=>{pdf=v;},paint,setQuestion,")});
  await p.evaluate(()=>{const r=window.HSKAdvancedRoom;const paper=window.HSKFixedExamData.advancedPapers[0];r.start(paper,7,"mock");document.querySelector("#testRoot").innerHTML=r.render();window.__pageCalls=[];window.__fakePDF={numPages:212,getPage:async n=>{window.__pageCalls.push(n);if(n===10)throw Error("Synthetic page error");return {getViewport:()=>({width:400,height:1000}),render:({canvasContext:c})=>{c.fillStyle="#fff";c.fillRect(0,0,400,1000);c.fillStyle="#111";c.fillRect(20,20,220,30);c.fillRect(20,80,180,20);return {promise:Promise.resolve(),cancel(){}};}};}};r.testPDF(window.__fakePDF);return r.paint();});
  const canvas=p.locator("#advancedCanvas");
  await p.waitForFunction(()=>document.querySelector("#advancedCanvas")?.dataset.sourcePage==="8");
  assert.ok(await canvas.isVisible());
  assert.equal(await canvas.getAttribute("data-rendered"),"1");
  assert.equal(await p.locator('[data-advanced-choice="T"]').isEnabled(),true);
  await p.locator('[data-reader-zoom="25"]').click();
  await p.evaluate(()=>{const c=document.querySelector("#advancedCanvas");window.__canvas=c;document.querySelector(".exam-reader-scroll").scrollTop=80;});
  const pos=await p.locator(".exam-reader-scroll").evaluate(e=>e.scrollTop);
  await p.evaluate(()=>window.HSKAdvancedRoom.mount());
  await p.locator('[data-advanced-question="54"]').click();
  assert.match(await p.locator("#advancedQuestionTitle").textContent(),/Câu 54/);
  assert.equal(await canvas.getAttribute("data-source-page"),"8");
  assert.ok(await p.evaluate(()=>window.__canvas===document.querySelector("#advancedCanvas")));
  assert.equal(await p.locator(".exam-reader-scroll").evaluate(e=>e.scrollTop),pos);
  assert.equal(await p.locator("[data-reader-percent]").textContent(),"125%");
  await p.locator('[data-reader-step="1"]').click();
  await p.waitForFunction(()=>document.querySelector("#advancedCanvas")?.dataset.sourcePage==="9");
  assert.match(await p.locator("#advancedQuestionTitle").textContent(),/Câu 54/);
  await p.locator('[data-reader-step="1"]').click();
  await p.locator("[data-reader-retry]").waitFor({state:"visible"});
  assert.equal(await canvas.getAttribute("data-source-page"),"9");
  assert.match(await p.locator("[data-reader-status]").textContent(),/Chưa tải được/);
  assert.equal(await p.locator("[data-reader-shown]").textContent(),"Đang xem 2");
  await p.locator('[data-reader-step="-1"]').click();
  await p.waitForFunction(()=>document.querySelector("[data-reader-status]")?.hidden);
  assert.equal(await canvas.getAttribute("data-source-page"),"9");
  assert.equal(await p.locator("[data-reader-percent]").textContent(),"125%");
  console.log("PASS V8.25 independent page/question navigation, zoom, scroll and failed-page recovery",width);
  await p.close();
 }

 for(const [width,height] of [[1366,768],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:"reduce"});
  const errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.route("**/*",route=>route.request().url().startsWith(base)?route.continue():route.abort());
  // Inject synthetic PDF state into the actual native exam app, not a stand-alone question handler.
  const nativeTestSource=await readFile(path.join(root,"hsk-exam-native-v7.js"),"utf8");
  await page.route("**/hsk-exam-native-v7.js?*",route=>route.fulfill({contentType:"application/javascript",body:nativeTestSource.replace("window.HSKExamNative={","window.HSKExamNative={testState:current,")}));

  await page.goto(base,{waitUntil:"domcontentloaded"});await page.locator(".app-shell .container").waitFor();
  await page.addScriptTag({path:axePath});
  async function inspect(name){
   await page.locator(".app-shell .container").waitFor();
   const info=await page.evaluate(()=>({title:document.querySelector(".container h1")?.textContent,scroll:document.documentElement.scrollWidth,width:innerWidth}));
   assert.equal(await page.locator('main a[href*="drive.google.com"], main a[href*="docs.google.com"], main iframe[src*="drive.google.com"], main .exam-source[href]').count(),0,name+" external learning document link");
   assert.ok(info.title,name+" missing title");if(info.scroll>width+2)failures.push({name,width,type:"overflow",scroll:info.scroll});
   if(!await page.evaluate(()=>typeof window.axe!=="undefined"))await page.addScriptTag({path:axePath});
   const result=await page.evaluate(async()=>{const r=await axe.run(document.querySelector(".app-shell"),{runOnly:{type:"rule",values:["color-contrast"]}});return {violations:r.violations.flatMap(v=>v.nodes.map(n=>({target:n.target.join(" "),summary:n.failureSummary,html:n.html.slice(0,180)}))),incomplete:r.incomplete.flatMap(v=>v.nodes.map(n=>({target:n.target.join(" "),summary:n.failureSummary,html:n.html.slice(0,180)})))};});
   for(const v of result.violations)failures.push({name,width,...v}); for(const v of result.incomplete)unresolved.push({name,width,...v});
   if(width===1366||["home","vocab","flashcards","grammar-quiz","pro","checkout"].includes(name))await page.screenshot({path:"audit-screenshots/color-"+width+"-"+name.replace(/[^a-z0-9-]/gi,"-")+".png",fullPage:false});
   console.log("ROUTE",width,name,JSON.stringify({title:info.title,violations:result.violations.length,incomplete:result.incomplete.length,scroll:info.scroll}));
  }
  for(const route of routes){await page.evaluate(r=>{location.hash=r;},route);await page.waitForFunction(r=>location.hash==="#"+r,route);await page.waitForTimeout(80);await inspect(route);}
  await page.evaluate(()=>location.hash="credits");await page.locator("main h1").waitFor();assert.match(await page.locator("main").textContent(),/CC BY-SA 4\.0/);assert.match(await page.locator("main").textContent(),/CC-CEDICT/);await inspect("credits");
  console.log("PASS: internal learning navigation and central attribution");
  // Discovery interaction: folder, saved library, deep-linked pack, retry queue, undo and practice.
  const priorData=await page.evaluate(()=>localStorage.getItem("hsk-panda-v1"));
  await page.evaluate(()=>location.hash="discover");
  await page.locator('[data-action="duckFolder"][data-id="1"]').waitFor();
  assert.equal(await page.locator('[data-action="duckFolder"]').count(),7);
  await page.locator('[data-action="duckFolder"][data-id="1"]').click();
  const firstChapter=page.locator('[data-catalog-pack="book-1-1"]');
  await firstChapter.waitFor();assert.equal(await firstChapter.getAttribute("data-word-count"),"6");
  assert.equal(await page.locator('[data-catalog-pack^="book-1-"]').count(),15);
  const audit=await page.evaluate(()=>window.HSKDuckVocabularyAudit);
  assert.equal(audit.missing,0);assert.equal(audit.overlap,0);
  assert.equal(audit.prepRecords,audit.extraWords+audit.matched+audit.duplicate);
  assert.equal(audit.unique,audit.chapterUnique+audit.extraWords);
  console.log("UNIFIED_VOCABULARY_AUDIT",JSON.stringify(audit));
  const extra=page.locator('[data-catalog-pack^="extra-1-"]').first();
  await extra.waitFor();const extraKey=await extra.getAttribute("data-catalog-pack"),extraCount=Number(await extra.getAttribute("data-word-count"));
  await extra.locator('[data-action="duckOpen"]').click();await page.waitForURL("**/#textbook-lesson?id="+extraKey+"&step=flash");
  await page.locator(".duck-v730-workspace").waitFor();
  assert.equal(await page.locator(".duck-v730-step").count(),6);
  assert.equal(await page.locator("[data-chapter-word-id]").count(),extraCount);
  for(const step of ["read","grammar","listen","practice","test"]){
    await page.locator('.duck-v730-step[data-value="'+step+'"]').click();
    if(step==="listen"){await page.locator(".duck-listen-shared").waitFor();assert.ok(await page.locator(".duck-listen-question-grid button").count()>=2);}
    else{await page.locator(".duck-v8-question").first().waitFor();assert.ok(await page.locator(".duck-v8-question").count()>0);}
  }
  await page.locator('.duck-v730-step[data-value="flash"]').click();
  await page.locator('[data-action="duckStart"][data-pack="'+extraKey+'"]').click();
  await page.waitForURL("**/#flashcards?pack="+extraKey);
  await page.reload();await page.locator(".duck-session-bar").waitFor();
  assert.equal(await page.locator("[data-flash-total]").getAttribute("data-flash-total"),String(extraCount));
  await page.evaluate(()=>location.hash="discover");await page.locator('[data-action="duckFolder"][data-id="1"]').waitFor();await page.locator('[data-action="duckFolder"][data-id="1"]').click();await page.locator('[data-catalog-pack="'+extraKey+'"]').waitFor();
  await page.locator('[data-action="duckSave"][data-pack="'+extraKey+'"]').click();
  await page.locator('[data-catalog-pack="book-1-1"]').waitFor();
  console.log("PASS: thematic lesson has six working stages and persistent chapter Flashcard");
  if(width===1366){
    const isolatedContext=await browser.newContext();const isolated=await isolatedContext.newPage();await isolated.goto(base+"/#home");await isolated.waitForFunction(()=>typeof window.HSKDuckAuditFullLessons==="function");
    const full=await isolated.evaluate(()=>window.HSKDuckAuditFullLessons());
    assert.equal(full.count,audit.extraPacks);assert.deepEqual(full.empty,[]);
    console.log("FULL_THEMATIC_LESSON_AUDIT",JSON.stringify(full));await isolatedContext.close();
  }
  assert.deepEqual(await firstChapter.locator(".duck-pack-preview span").allTextContents(),["你","好","您","你们"]);
  await firstChapter.locator('[data-action="duckOpen"]').click();
  await page.waitForURL("**/#textbook-lesson?id=book-1-1&step=flash");
  assert.equal(await page.locator("[data-chapter-word-id]").count(),6);
  await page.evaluate(()=>location.hash="discover");
  await page.locator('[data-catalog-pack="book-1-1"]').locator('[data-action="duckStart"]').click();
  await page.waitForURL("**/#flashcards?pack=book-1-1");
  assert.equal(await page.locator("[data-flash-total]").getAttribute("data-flash-total"),"6");
  await page.evaluate(()=>location.hash="discover");
  await page.locator('[data-catalog-pack="book-1-1"]').waitFor();
  await page.locator('[data-action="duckSave"][data-pack="book-1-1"]').click(); // remove auto-saved chapter before independent legacy test
  // Preserve legacy links without displaying a separate PREP learning catalog.
  assert.equal(await page.locator('[data-action="duckCatalog"]').count(),0);
  await page.evaluate(()=>location.hash="word-set?pack=1-1");
  await page.locator('[data-action="duckSave"][data-pack="1-1"]').waitFor();
  await page.locator('[data-action="duckSave"][data-pack="1-1"]').click();
  await page.evaluate(()=>location.hash="discover");
  await page.locator('[data-action="duckLibrary"]').first().click();
  assert.equal(await page.locator(".duck-pack-card").count(),1);
  await page.locator('[data-action="duckOpen"][data-pack="1-1"]').click();
  await page.waitForURL("**/#word-set?pack=1-1");
  assert.equal(await page.locator(".duck-word-row").count(),20);
  assert.equal(await page.locator(".duck-mode-card").count(),3);
  await inspect("word-set-detail");
  await page.locator('[data-action="duckStart"][data-pack="1-1"]').click();
  await page.locator(".duck-session-bar").waitFor();
  const originalWord=await page.locator(".flash-layout > .flash-central .flash-v714-front .hanzi").textContent();
  await page.locator('[data-action="flashAgain"]').click();
  await page.waitForFunction(w=>document.querySelector(".flash-layout > .flash-central .flash-v714-front .hanzi")?.textContent!==w,originalWord);
  await page.locator('[data-action="prevflash"]').click();
  await page.waitForFunction(w=>document.querySelector(".flash-layout > .flash-central .flash-v714-front .hanzi")?.textContent===w,originalWord);
  await page.locator('[data-action="nextflash"]').click();
  await page.waitForFunction(()=>document.querySelector(".duck-session-bar [role=progressbar]")?.getAttribute("aria-valuenow")==="5");
  await page.locator('[data-action="prevflash"]').click();
  await page.waitForFunction(()=>document.querySelector(".duck-session-bar [role=progressbar]")?.getAttribute("aria-valuenow")==="0");
  await page.locator('[data-action="duckOpen"]').click();
  await page.locator('[data-action="duckPractice"][data-mode="quiz"]').click();
  await page.locator(".duck-practice-options").waitFor();
  assert.ok((await page.locator(".duck-practice-options .btn").count())>=2);
  await page.locator(".duck-practice-options .btn").first().click();
  await page.locator('[data-action="duckPracticeNext"]').waitFor();
  await inspect("pack-practice");
  // Restore the earlier state so legacy tests remain independent.
  await page.evaluate(data=>{if(data===null)localStorage.removeItem("hsk-panda-v1");else localStorage.setItem("hsk-panda-v1",data);location.hash="home";},priorData);
  await page.reload();await page.locator(".welcome").waitFor();await page.addScriptTag({path:axePath});
  console.log("DUCK_DISCOVERY_SMOKE_PASS",width);
  // Legacy route must redirect, with no obsolete controls anywhere on the home dashboard.
  await page.evaluate(()=>location.hash="pronunciation");await page.waitForFunction(()=>location.hash==="#listening");
  await page.locator("#duckLinkedInput").waitFor();assert.equal(await page.locator(".duck-listen-player").count(),1);assert.equal(await page.locator('[data-to="pronunciation"],[data-action="recognize"]').count(),0);
  await page.evaluate(()=>location.hash="writing");await page.waitForFunction(()=>location.hash==="#roadmap");await page.locator(".duck-v730-roadmap").waitFor(); assert.ok((await page.locator(".duck-v730-lesson-row").count())>0, "Textbook roadmap must contain lessons");
  assert.equal(await page.locator('[data-to="writing"],#writeCanvas').count(),0);
  await page.evaluate(()=>location.hash="home");await page.locator(".welcome").waitFor();
  assert.equal(await page.locator(".home-task").count(),6); // textbook dashboard has six linked learning stages
  assert.equal(await page.locator(".method-chip").count(),6);
  assert.equal(await page.locator(".duck-goal-card").count(),3);
  assert.equal(await page.locator(".duck-goal-card.is-current").count(),1);
  await page.locator('[data-action="duckChooseGoal"]').click();
  await page.locator('.duck-goal-card.is-current [data-action="duckGoal"]').click();
  await page.waitForURL("**/#roadmap");await page.locator(".duck-v730-roadmap").waitFor(); assert.ok((await page.locator(".duck-v730-lesson-row").count())>0, "Textbook roadmap must contain lessons");
  await page.evaluate(()=>location.hash="home");await page.locator(".duck-goals").waitFor();
  // Search opens a real dialog instead of changing page unexpectedly.
  await page.locator(".topbar-search").click();
  await page.locator("#duckSearchDialog[open]").waitFor();
  await page.locator("#duckGlobalQuery").fill("你好");
  await page.locator('[data-action="duckSearchKind"][data-value="words"]').click();
  await page.locator('[data-action="duckSearchWord"]').first().waitFor();
  await page.locator("#duckGlobalQuery").press("Escape");
  await page.locator("#duckSearchDialog").waitFor({state:"detached"});
  await page.locator(".top-profile").click();await page.locator("#duckProfileMenu").waitFor({state:"visible"});await page.keyboard.press("Escape");await page.locator("#duckProfileMenu").waitFor({state:"hidden"});
  assert.equal(await page.locator(".duck-dashboard-grid").count(),1);
  await page.evaluate(()=>location.hash="vocab");
  await page.locator(".duck-vocab-row").first().waitFor();assert.equal(await page.locator(".duck-review-chart>div").count(),7);assert.equal(await page.locator(".duck-library-shortcut").count(),3);
  await page.locator('[data-action="duckWordStatus"][data-value="new"]').click();
  assert.ok(await page.locator(".duck-vocab-row").count()>0);
  await page.locator('[data-action="duckWordStatus"][data-value="all"]').click();
  await page.evaluate(()=>location.hash="home");await page.locator(".welcome").waitFor();

  assert.equal(await page.locator('[data-to="writing"],[data-to="pronunciation"]').count(),0);
  assert.equal(await page.locator('.sidebar .nav-item[data-to="progress"]').count(),1);
  await page.evaluate(()=>location.hash="roadmap");await page.locator(".duck-v730-roadmap").waitFor();
  const textbookCounts=[15,15,20,20,36,40,24];
  for(let level=1;level<=7;level++){
    await page.locator('.duck-v730-level[data-id="'+level+'"]').click();
    const band=level===7?79:level,stats=audit.levels.find(x=>x.level===band);
    const rows=await page.locator(".duck-v730-lesson-row").evaluateAll(rs=>rs.map(r=>({key:r.dataset.roadmapPack,count:Number(r.dataset.wordCount),label:r.querySelector(".duck-v730-lesson-meta span").textContent})));
    assert.equal(rows.length,textbookCounts[level-1]+stats.extraPacks);
    assert.equal(rows.filter(r=>r.key.startsWith("book-")).length,textbookCounts[level-1]);
    assert.equal(rows.filter(r=>r.key.startsWith("extra-")).reduce((n,r)=>n+r.count,0),stats.extraWords);
    assert.deepEqual(rows.map(r=>r.label),rows.map((r,i)=>"BÀI "+(i+1)));
    assert.equal(await page.locator("[data-extra-roadmap]").count(),0);
  }
  await page.locator('.duck-v730-level[data-id="1"]').click();
  await page.locator('[data-action="duckResume"][data-book="book-1-1"]').last().click();
  await page.locator(".duck-v730-workspace").waitFor();assert.equal(await page.locator(".duck-v730-step").count(),6);
  assert.equal(await page.locator('.duck-v730-step[data-value="listen"]').count(),1);
  assert.match(await page.locator(".duck-v730-chapter-head h1").textContent(),/你好/);
  await page.locator('.duck-v730-step[data-value="test"]').click();
  assert.equal(await page.locator(".duck-source-reader").count(),0);
  assert.equal(await page.locator("[data-reader-canvas]").count(),0);
  assert.ok(await page.locator(".duck-v8-question").count()>0);
  await page.evaluate(()=>location.hash="textbook-lesson?id=book-1-3&step=practice");
  await page.locator(".duck-v810-writing").waitFor();
  assert.equal(await page.locator(".duck-v810-group").count(),3);
  assert.equal(await page.locator(".duck-v8-question").count(),18);
  await page.locator('[data-writing-id="name"]').fill("我叫林安。");
  await page.reload();await page.locator('[data-writing-id="name"]').waitFor();await page.addScriptTag({path:axePath});
  assert.equal(await page.locator('[data-writing-id="name"]').inputValue(),"我叫林安。");
  await page.locator('[data-writing-id="name"]').fill("");
  await page.locator('.duck-v730-step[data-value="flash"]').click();
  const chapterRows=await page.locator(".duck-linked [data-chapter-word-id]").evaluateAll(rows=>rows.map(r=>({id:r.dataset.chapterWordId,h:r.querySelector(".word-char").textContent})));
  assert.ok(chapterRows.length>0);
  assert.equal(new Set(chapterRows.map(r=>r.id)).size,chapterRows.length);
  await page.locator('.duck-linked [data-action="duckStart"]').click();await page.locator(".duck-session-bar").waitFor();
  await page.waitForURL("**/#flashcards?pack=book-1-3");
  assert.equal(await page.locator("[data-flash-book]").getAttribute("data-flash-book"),"book-1-3");
  assert.equal(Number(await page.locator("[data-flash-total]").getAttribute("data-flash-total")),chapterRows.length);
  const firstChapterWord=await page.locator(".flash-v714-front .hanzi").textContent();assert.ok(chapterRows.some(r=>r.h===firstChapterWord),"First flashcard must belong to the chapter");
  await page.reload();await page.locator("[data-flash-book]").waitFor();await page.addScriptTag({path:axePath});
  assert.equal(await page.locator("[data-flash-book]").getAttribute("data-flash-book"),"book-1-3");
  assert.equal(Number(await page.locator("[data-flash-total]").getAttribute("data-flash-total")),chapterRows.length);
  const reloadedWord=await page.locator(".flash-v714-front .hanzi").textContent();assert.ok(chapterRows.some(r=>r.h===reloadedWord));
  await inspect("textbook-flash");
  if(width===1366){
    const snapshot=await page.evaluate(()=>localStorage.getItem("hsk-panda-v1"));
    for(const [level,count] of [[1,15],[2,15],[3,20],[4,20],[5,36],[6,40],[79,24]]){
      for(let n=1;n<=count;n++){
        const id="book-"+level+"-"+n;
        await page.evaluate(id=>location.hash="textbook-lesson?id="+id+"&step=flash",id);
        await page.locator('.duck-linked [data-action="duckStart"][data-pack="'+id+'"]').waitFor();
        const rows=await page.locator("[data-chapter-word-id]").evaluateAll(rs=>rs.map(r=>({id:r.dataset.chapterWordId,h:r.querySelector(".word-char").textContent})));
        assert.ok(rows.length>0,id+" empty");assert.equal(new Set(rows.map(r=>r.id)).size,rows.length,id+" duplicate IDs");
        await page.evaluate(id=>location.hash="flashcards?pack="+id,id);
        const panel=page.locator('[data-flash-book="'+id+'"]');await panel.waitFor();
        assert.equal(Number(await panel.getAttribute("data-flash-total")),rows.length,id+" count mismatch");
        const word=await page.locator(".flash-v714-front .hanzi").textContent();assert.ok(rows.some(r=>r.h===word),id+" wrong flashcard");
      }
    }
    await page.evaluate(data=>{if(data===null)localStorage.removeItem("hsk-panda-v1");else localStorage.setItem("hsk-panda-v1",data);},snapshot);
    await page.reload();await page.addScriptTag({path:axePath});
    console.log("PASS: 170 textbook chapter flashcard scopes and counts");
  }
  console.log("DUCK_LINKED_LESSON_SMOKE_PASS",width);
  await page.evaluate(()=>location.hash="roadmap?mode=practice");await page.locator(".study-step [data-action=studyOpen]").first().waitFor();
  await page.locator('.study-level-tab[data-id="1"]').click();await page.locator(".study-step [data-action=studyOpen]").first().click();
  await page.locator(".study-lesson-section").first().waitFor();
  assert.equal(await page.locator('[data-to="writing"]').count(),0);
  await page.evaluate(()=>location.hash="roadmap?mode=practice");await page.locator(".study-step [data-action=studyOpen]").first().waitFor();
  for(const level of [1,2,3,4,5,6,7,8,9]){await page.locator('.study-level-tab[data-id="'+level+'"]').click();assert.equal(await page.locator(".study-step").count(),level<=6?10:6);}
  await page.locator('.study-level-tab[data-id="1"]').click();await page.locator(".study-step [data-action=studyOpen]").nth(4).click();await page.locator(".topic-quiz").waitFor();
  await inspect("roadmap-topic-lesson");assert.equal(await page.locator(".study-word-card").count(),11);
  await page.locator("[data-action=topicFlash]").click();await page.locator(".flash-layout").waitFor();assert.match(await page.locator(".flash-count").textContent(),/11/);
  await page.locator("[data-action=topicFlashExit]").click();await page.locator(".topic-quiz").waitFor();
  await page.locator('.topic-quiz [data-action=studyAnswer][data-id="1"]').click();await page.locator("[data-action=topicQuizNext]").click();assert.match(await page.locator(".topic-quiz .study-section-heading").textContent(),/Câu 2/);
  assert.ok(!(await page.evaluate(()=>JSON.parse(localStorage.getItem("hsk-panda-v1")).courseDone)).includes("HSK-1-TOPIC-01"));
  await page.evaluate(()=>location.hash="home");await page.locator(".welcome").waitFor();
  // Exercise the completed-task CSS even on a fresh account with no completed tasks.
  const task=page.locator(".home-task").first();await task.waitFor();
  const taskColors=await task.evaluate(el=>{const had=el.classList.contains("done");el.classList.add("done");const title=getComputedStyle(el.querySelector(".task-copy strong")),check=getComputedStyle(el.querySelector(".task-check"));const result={color:title.color,line:title.textDecorationLine,strike:title.textDecorationColor,check:check.backgroundColor};if(!had)el.classList.remove("done");return result;});
  assert.deepEqual(taskColors,{color:"rgb(123, 23, 50)",line:"line-through",strike:"rgb(123, 23, 50)",check:"rgb(123, 23, 50)"});
  await page.evaluate(()=>location.hash="flashcards");
  const flash=page.locator(".flash-layout > .flash-central");
  await flash.waitFor();const stage=flash.locator(".flash-v714-stage");
  const front=stage.locator(".flash-v714-front"),back=stage.locator(".flash-v714-back");
  assert.equal(await front.getAttribute("aria-hidden"),"false");
  assert.equal(await back.getAttribute("aria-hidden"),"true");
  const original=await flash.boundingBox();
  await flash.click();
  // Check the real interpolated transform, not just the final answer class.
  await page.waitForFunction(()=>{const el=document.querySelector(".flash-v714-stage");const m=el&&new DOMMatrix(getComputedStyle(el).transform);return m&&Math.abs(m.m11)<.85&&el.getAnimations().some(a=>a.playState==="running");});
  console.log("FLASH_PHYSICAL_MIDPOINT",width,await stage.evaluate(el=>getComputedStyle(el).transform));
  await page.waitForFunction(()=>{const el=document.querySelector(".flash-v714-stage");return el?.classList.contains("is-flipped")&&Math.abs(new DOMMatrix(getComputedStyle(el).transform).m11+1)<.001&&!el.getAnimations().length;});
  assert.equal(await back.getAttribute("aria-hidden"),"false");
  assert.equal(await front.getAttribute("aria-hidden"),"true");
  assert.equal(await stage.evaluate(el=>getComputedStyle(el).transformStyle),"preserve-3d");
  assert.equal(await back.evaluate(el=>getComputedStyle(el).backfaceVisibility),"hidden");
  assert.ok(Math.abs((await flash.boundingBox()).height-original.height)<1,"Flip must not resize card");
  await inspect("flash-flipped");
  await flash.press("Space");await page.waitForFunction(()=>{const el=document.querySelector(".flash-v714-stage");return !el?.classList.contains("is-flipped")&&Math.abs(new DOMMatrix(getComputedStyle(el).transform).m11-1)<.001&&!el.getAnimations().length;});
  assert.equal(await front.getAttribute("aria-hidden"),"false");
  await page.evaluate(()=>location.hash="grammar-quiz");await page.locator(".answer").first().click();await inspect("grammar-answered");
  await page.evaluate(()=>location.hash="exam");await page.locator(".exam-cards").waitFor();const allExamCount=await page.locator(".exam-card").count();await page.locator('[data-action="duckExamFilter"][data-value="done"]').click();assert.equal(await page.locator(".exam-card").count(),0);await page.locator('[data-action="duckExamFilter"][data-value="all"]').click();assert.equal(await page.locator(".exam-card").count(),allExamCount);assert.equal(await page.locator(".exam-card h2").first().textContent(),"Đề 01");assert.equal(await page.locator(".exam-card .exam-status").filter({hasText:"Thi tương tác"}).count(),12);
  await page.locator('[data-action="startExam"][data-mode="mock"]').first().click();await page.locator(".exam-native-shell").waitFor();await inspect("exam-native-unloaded");
  assert.equal(await page.locator(".exam-pdf-frame").count(),0);assert.equal(await page.locator("canvas[data-crop]").count(),0);assert.equal(await page.locator("[data-page-reader] canvas").count(),1);
  assert.equal(await page.locator('[data-action="examPick"]').first().isDisabled(),true);
  assert.equal(await page.locator('[data-action="finishExam"]').isDisabled(),true);
  const audio=await page.locator("#examNativeAudio").elementHandle(),reader=await page.locator("[data-page-reader]").elementHandle();
  await page.locator('[data-action="examJump"][data-id="5"]').click();assert.equal(await page.locator("canvas[data-crop]").count(),0);assert.equal(await page.locator("[data-page-reader] canvas").count(),1);
  assert.equal(await page.locator('[data-action="examPick"]').count(),3);assert.ok(await audio.evaluate(el=>el.isConnected));assert.ok(await reader.evaluate(el=>el.isConnected));
  await page.locator('[data-action="examJump"][data-id="10"]').click();assert.equal(await page.locator("canvas[data-crop]").count(),0);assert.equal(await page.locator("[data-page-reader] canvas").count(),1);
  await page.locator('[data-action="examJump"][data-id="20"]').click();assert.equal(await page.locator("canvas[data-crop]").count(),0);assert.equal(await page.locator("[data-page-reader] canvas").count(),1);
  await page.locator('[data-action="examJump"][data-id="30"]').click();assert.equal(await page.locator('[data-action="examPick"]').count(),6);
  
  await page.evaluate(async()=>{const shell=document.querySelector(".exam-native-shell"),api=window.HSKExamNative,state=api.testState(shell.dataset.code);state.pdf={numPages:30,getPage:async n=>({getViewport:()=>({width:400,height:1400}),render:({canvasContext:c})=>{c.fillStyle="#fff";c.fillRect(0,0,400,1400);c.fillStyle="#123456";c.fillRect(0,0,400,120);return {promise:Promise.resolve(),cancel(){}};}})};state.audio="data:audio/mpeg;base64,";state.readerPage=1;await api.paint(shell.dataset.code);});
  await page.locator("#nativeCanvas[data-rendered='1']").waitFor({state:"visible"});
  await page.locator('[data-reader-step="1"]').click();
  await page.waitForFunction(()=>document.querySelector("#nativeCanvas")?.dataset.sourcePage==="2");
  await page.locator('[data-reader-zoom="25"]').click();
  await page.evaluate(()=>{const reader=document.querySelector('[data-page-reader="native"]'),canvas=reader.querySelector("canvas"),scroll=reader.querySelector(".exam-reader-scroll"),nav=document.querySelector(".exam-native-nav");scroll.scrollTop=100;scroll.scrollLeft=30;window.__nativeReader={reader,canvas,scroll,nav,audio:document.getElementById("examNativeAudio"),top:scroll.scrollTop,left:scroll.scrollLeft,pixels:Array.from(canvas.getContext("2d").getImageData(10,10,1,1).data),writes:0};new MutationObserver(m=>window.__nativeReader.writes+=m.length).observe(canvas,{attributes:true,attributeFilter:["width","height","data-source-page","data-rendered"]});});
  for(const action of ['[data-action="examJump"][data-id="5"]','[data-action="nextExam"]','[data-action="prevExam"]','[data-action="examPick"]']){
    await page.locator(action).first().click();
    assert.ok(await page.evaluate(()=>{const a=window.__nativeReader,c=document.getElementById("nativeCanvas"),r=document.querySelector('[data-page-reader="native"]');return a.reader===r&&a.canvas===c&&a.nav===document.querySelector(".exam-native-nav")&&a.audio===document.getElementById("examNativeAudio")&&a.scroll.scrollTop===a.top&&a.scroll.scrollLeft===a.left&&c.dataset.sourcePage==="2"&&r.querySelector("[data-reader-percent]").textContent==="125%"&&a.writes===0&&JSON.stringify(a.pixels)===JSON.stringify(Array.from(c.getContext("2d").getImageData(10,10,1,1).data));}),"Native answer actions must not replace, redraw or scroll the reader");
  }
  console.log("PASS V8.26 loaded native reader survives actual question and answer clicks",width);
  // Import a synthetic web document through the actual local file input; no PDF is needed.
  const webFixture=await page.evaluate(()=>{const code=document.querySelector(".exam-native-shell").dataset.code,spec=window.HSKA4Papers.papers[code];return {format:"hsk-web-svg-v1",code,first:spec.first,last:spec.last,pages:Array.from({length:spec.count},(_,i)=>({sourcePage:spec.first+i,svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 595 842"><text x="60" y="70" font-family="SimSun">测试 '+(i+1)+'</text></svg>'}))};});
  const wrong={...webFixture,code:"H00000"};
  await page.locator("[data-web-paper]").setInputFiles({name:"wrong.hsk.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(wrong))});
  await page.waitForFunction(()=>document.querySelector("[data-web-status]").textContent.includes("Không nạp được"));
  await page.locator("[data-web-paper]").setInputFiles({name:webFixture.code+".hsk.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(webFixture))});
  await page.locator("[data-web-sheet] svg text").waitFor({state:"visible"});
  assert.equal(await page.locator("#nativeCanvas").isVisible(),false);
  assert.match(await page.locator("[data-web-sheet] svg text").textContent(),/测试/);
  await page.locator('[data-reader-step="1"]').click();
  await page.waitForFunction(()=>document.querySelector("[data-web-sheet] svg text")?.textContent==="测试 2");
  await page.evaluate(()=>{window.__webSheet=document.querySelector("[data-web-sheet] svg");});
  await page.locator('[data-action="examJump"][data-id="20"]').click();
  assert.ok(await page.evaluate(()=>window.__webSheet===document.querySelector("[data-web-sheet] svg")));
  assert.equal(await page.locator("[data-web-sheet] svg text").textContent(),"测试 2");
  await page.locator("[data-web-clear]").click();
  await page.locator("#nativeCanvas[data-rendered='1']").waitFor({state:"visible"});
  console.log("PASS V8.28 native web document import, wrong-code rejection and independent navigation",width);

  await inspect("exam-native-reading");await page.evaluate(()=>{window.confirm=()=>true;});await page.locator('[data-action="examExit"]').click();await page.locator(".exam-cards").waitFor();
  for(let n=2;n<=12;n++){await page.locator('[data-action="startExam"][data-mode="mock"]').nth(n-1).click();await page.locator(".exam-native-shell").waitFor();assert.equal(await page.locator(".exam-pdf-frame").count(),0);assert.match(await page.locator(".container h1").textContent(),new RegExp("Đề "+String(n).padStart(2,"0")));await page.locator('[data-action="examJump"][data-id="25"]').click();assert.equal(await page.locator("canvas[data-crop]").count(),0);assert.equal(await page.locator("[data-page-reader] canvas").count(),1);await page.locator('[data-action="examExit"]').click();await page.locator(".exam-cards").waitFor();}
  assert.equal(await page.locator(".exam-levels .btn").count(),7);await page.locator('.exam-levels [data-id="7"]').click();assert.equal(await page.locator(".exam-card[data-advanced-paper]").count(),5);assert.equal(await page.locator('.exam-levels [aria-pressed="true"]').textContent(),"HSK 7–9");assert.equal(await page.locator('.exam-levels [data-id="8"],.exam-levels [data-id="9"]').count(),0);await inspect("exam-level-7-9");
  await page.locator('.exam-levels [data-id="2"]').click();
  assert.equal(await page.locator(".exam-card .exam-status").filter({hasText:"Thi tương tác"}).count(),12);
  for(let n=1;n<=12;n++){
    await page.locator('[data-action="startExam"][data-mode="mock"]').nth(n-1).click();
    await page.locator(".exam-native-shell").waitFor();
    assert.equal(await page.locator(".exam-pdf-frame").count(),0);
    assert.equal(await page.locator(".exam-native-nav .exam-number").count(),60);
    assert.equal(await page.locator("canvas[data-crop]").count(),0);assert.equal(await page.locator("[data-page-reader] canvas").count(),1);
    await page.locator('[data-action="examJump"][data-id="10"]').click();
    assert.equal(await page.locator("canvas[data-crop]").count(),0);assert.equal(await page.locator("[data-page-reader] canvas").count(),1);
    await page.locator('[data-action="examJump"][data-id="35"]').click();
    assert.equal(await page.locator("canvas[data-crop]").count(),0);assert.equal(await page.locator("[data-page-reader] canvas").count(),1);
    await page.locator('[data-action="examJump"][data-id="59"]').click();
    assert.equal(await page.locator('[data-action="examPick"]').count(),5);
    if(n===1)await inspect("exam-hsk2-reading");
    await page.locator('[data-action="examExit"]').click();
    await page.locator(".exam-cards").waitFor();
  }
  for(const level of [3,4,5,6]){
    await page.locator('.exam-levels [data-id="'+level+'"]').click();
    const total=[0,0,0,80,100,100,101][level],cards=await page.locator('.exam-card').count();
    assert.equal(await page.locator('[data-action="startExam"][data-mode="mock"]').count(),cards);
    await page.locator('[data-action="startExam"][data-mode="mock"]').first().click();
    await page.locator(".exam-native-shell").waitFor();
    assert.equal(await page.locator(".exam-pdf-frame").count(),0);
    assert.equal(await page.locator(".exam-native-nav .exam-number").count(),total);
    assert.equal(await page.locator("[data-page-reader]").count(),1);
    await page.locator(".exam-number").last().click();
    assert.equal(await page.locator("#examText").count(),1);assert.equal(await page.locator("#examText").isDisabled(),true);
    await inspect("exam-mapped-"+level);
    await page.locator('[data-action="examExit"]').click();await page.locator(".exam-cards").waitFor();
  }
  await page.locator('.exam-levels [data-id="7"]').click();await page.locator('[data-action="advancedStart"]').first().click();await page.locator(".exam-advanced-shell").waitFor();assert.equal(await page.locator("#advancedNumbers button").count(),98);await page.locator("[data-reader-retry]").waitFor({timeout:75000});assert.equal(await page.locator('[data-advanced-choice="T"]').isDisabled(),true);assert.equal(await page.locator('[data-advanced-external], [data-advanced-preview], #advancedExternalLink, #advancedDriveView').count(),0);await page.locator('[data-advanced-qnav="1"]').click();assert.match(await page.locator("#advancedQuestionTitle").textContent(),/Câu 2/);await page.locator('[data-advanced-qnav="-1"]').click();assert.equal(await page.locator('[data-advanced-choice="T"]').isDisabled(),true);await inspect("exam-advanced");await page.locator('[data-action="advancedExit"]').click();
  if(width===390){await page.locator(".topbar .mobile-menu").click();await page.locator(".sidebar.open").waitFor();await inspect("mobile-menu-open");await page.locator('.sidebar .nav-item[data-to="home"]').click();}
  else{await page.evaluate(()=>location.hash="home");await page.locator(".welcome").waitFor();await page.locator(".sidebar .nav-item:not(.active)").first().hover();await inspect("menu-hover");await page.locator(".welcome-primary").hover();await inspect("primary-hover");}
  assert.deepEqual(errors,[]);
  await page.close();
 }
 // Additional responsive/font smoke checks independent of the two full-state passes.
 for(const [width,height] of [[320,740],[768,900],[1024,768],[1440,900]]){
  const p=await browser.newPage({viewport:{width,height},reducedMotion:"reduce"});
  const errors=[];p.on("pageerror",e=>errors.push(String(e)));
  await p.route("**/*",r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.goto(base,{waitUntil:"domcontentloaded"});await p.locator(".app-shell .container").waitFor();
  for(const route of ["home","roadmap","course-lesson","vocab","discover","word-set?pack=1-1","flashcards","listening","grammar","exam","games","progress","pro","checkout","account","settings"]){
   await p.evaluate(r=>location.hash=r,route);await p.waitForTimeout(120);
   const q=await p.evaluate(()=>{const app=document.querySelector(".app-shell"),h=app.querySelector(".container h1"),cs=getComputedStyle(app),hs=getComputedStyle(h);return {width:innerWidth,scroll:document.documentElement.scrollWidth,font:cs.fontFamily,title:h.textContent,letter:hs.letterSpacing};});
   if(q.scroll>width+2)failures.push({name:route,width,type:"responsive overflow",scroll:q.scroll});
   assert.ok(q.font.includes("Be Vietnam Pro")&&q.font.includes("Microsoft YaHei"),"missing mixed-language fallback "+route);
   assert.ok(q.title&&!q.title.includes("\uFFFD"),"invalid title "+route);
   console.log("UI78",width,route,JSON.stringify(q));
  }
  await p.evaluate(()=>location.hash="flashcards");await p.locator(".flash-central .flash-v714-face[aria-hidden=false] .hanzi").waitFor();
  assert.match(await p.locator(".flash-central .flash-v714-face[aria-hidden=false] .hanzi").evaluate(e=>getComputedStyle(e).fontFamily),/Noto Sans SC/);
  assert.deepEqual(errors,[]);await p.close();
 }
 console.log("COLOR_AUDIT_RESULT",JSON.stringify(failures));console.log("UNRESOLVED",unresolved.length,JSON.stringify([...new Set(unresolved.map(v=>v.target))]).slice(0,8000));
 await import("node:fs/promises").then(fs=>fs.writeFile("audit-screenshots/color-report.json",JSON.stringify({failures,unresolved},null,2)));
 assert.equal(failures.length,0,"Color/overflow audit failures: "+failures.length);
}finally{await browser?.close();server.close();}
