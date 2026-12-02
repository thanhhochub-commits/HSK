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
const routes=["home","roadmap","course-lesson","vocab","flashcards","listening","pronunciation","grammar","grammar-quiz","exam","exam-result","games","tutor","leaderboard","progress","pro","checkout","account","payment-status","settings"];
let browser;
let failures=[];let unresolved=[];
try{
 browser=await chromium.launch({executablePath,headless:true,args:["--no-sandbox"]});
 await mkdir("audit-screenshots",{recursive:true});
 for(const [width,height] of [[1366,768],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:"reduce"});
  const errors=[];page.on("pageerror",e=>errors.push(String(e)));
  await page.route("**/*",route=>route.request().url().startsWith(base)?route.continue():route.abort());
  await page.goto(base,{waitUntil:"domcontentloaded"});await page.locator(".app-shell .container").waitFor();
  await page.addScriptTag({path:axePath});
  async function inspect(name){
   await page.locator(".app-shell .container").waitFor();
   const info=await page.evaluate(()=>({title:document.querySelector(".container h1")?.textContent,scroll:document.documentElement.scrollWidth,width:innerWidth}));
   assert.ok(info.title,name+" missing title");if(info.scroll>width+2)failures.push({name,width,type:"overflow",scroll:info.scroll});
   const result=await page.evaluate(async()=>{const r=await axe.run(document.querySelector(".app-shell"),{runOnly:{type:"rule",values:["color-contrast"]}});return {violations:r.violations.flatMap(v=>v.nodes.map(n=>({target:n.target.join(" "),summary:n.failureSummary,html:n.html.slice(0,180)}))),incomplete:r.incomplete.flatMap(v=>v.nodes.map(n=>({target:n.target.join(" "),summary:n.failureSummary,html:n.html.slice(0,180)})))};});
   for(const v of result.violations)failures.push({name,width,...v}); for(const v of result.incomplete)unresolved.push({name,width,...v});
   if(width===1366||["home","vocab","flashcards","grammar-quiz","pro","checkout"].includes(name))await page.screenshot({path:"audit-screenshots/color-"+width+"-"+name+".png",fullPage:false});
   console.log("ROUTE",width,name,JSON.stringify({title:info.title,violations:result.violations.length,incomplete:result.incomplete.length,scroll:info.scroll}));
  }
  for(const route of routes){await page.evaluate(r=>{location.hash=r;},route);await page.waitForFunction(r=>location.hash==="#"+r,route);await page.waitForTimeout(80);await inspect(route);}
  // Mock speech recognition, not microphone access. Assert rendered state colors.
  await page.evaluate(()=>location.hash="pronunciation");await page.locator("#pronFeedback").waitFor();
  const assertPron=async(tone,color,bg)=>{
   const actual=await page.locator("#pronFeedback").evaluate(e=>({tone:e.dataset.tone,color:getComputedStyle(e).color,bg:getComputedStyle(e).backgroundColor}));
   assert.deepEqual(actual,{tone,color,bg});
  };
  await assertPron("idle","rgb(99, 75, 67)","rgb(255, 246, 231)");
  await page.evaluate(()=>{
   window.SpeechRecognition=class{start(){window.__speechMock=this;}abort(){this.onend?.();}};
  });
  await page.locator('[data-action="recognize"]').click();
  await assertPron("listening","rgb(123, 23, 50)","rgb(251, 239, 237)");
  assert.ok(await page.locator('[data-action="recognize"]').isDisabled());
  await page.evaluate(()=>window.__speechMock.onresult({results:[[{transcript:document.querySelector(".speaking-box .exercise-large").textContent}]]}));
  await assertPron("success","rgb(123, 23, 50)","rgb(251, 239, 237)");await inspect("pron-success");
  await page.locator('[data-action="recognize"]').click();await page.evaluate(()=>window.__speechMock.onresult({results:[[{transcript:"zzzz"}]]}));
  await assertPron("retry","rgb(128, 80, 24)","rgb(255, 244, 223)");
  await page.locator('[data-action="recognize"]').click();await page.evaluate(()=>window.__speechMock.onerror({error:"not-allowed"}));
  await assertPron("error","rgb(150, 46, 49)","rgb(255, 240, 237)");await inspect("pron-error");
  await page.locator('[data-action="nextPron"]').click();await assertPron("idle","rgb(99, 75, 67)","rgb(255, 246, 231)");
  await page.locator('[data-action="recognize"]').click();
  await page.locator('.study-level-tab[data-id="2"]').click();
  await assertPron("idle","rgb(99, 75, 67)","rgb(255, 246, 231)");
  await page.evaluate(()=>window.__speechMock.onresult({results:[[{transcript:"late"}]]}));
  await assertPron("idle","rgb(99, 75, 67)","rgb(255, 246, 231)");
  await page.locator('.study-level-tab[data-id="1"]').click();
  await page.evaluate(()=>location.hash="listening");await page.locator('[data-action="revealListen"]').click();
  assert.equal(await page.locator(".feedback-reference").evaluate(e=>getComputedStyle(e).backgroundColor),"rgb(255, 246, 231)");
  await inspect("listen-reference");
  // Legacy route must redirect, with no obsolete controls anywhere on the home dashboard.
  await page.evaluate(()=>location.hash="writing");await page.waitForFunction(()=>location.hash==="#roadmap");await page.locator(".study-roadmap-grid").waitFor();
  assert.equal(await page.locator('[data-to="writing"],#writeCanvas').count(),0);
  await page.evaluate(()=>location.hash="home");await page.locator(".welcome").waitFor();
  assert.equal(await page.locator(".home-task").count(),5);
  assert.equal(await page.locator(".method-chip").count(),8);
  assert.equal(await page.locator('[data-to="writing"]').count(),0);
  assert.equal(await page.locator('.sidebar .nav-item[data-to="progress"]').count(),1);
  await page.evaluate(()=>location.hash="roadmap");await page.locator(".study-roadmap-grid").waitFor();
  await page.locator('.study-level-tab[data-id="1"]').click();await page.locator(".study-step [data-action=studyOpen]").first().click();
  await page.locator(".study-lesson-section").first().waitFor();
  assert.equal(await page.locator('[data-to="writing"]').count(),0);
  await page.evaluate(()=>location.hash="roadmap");await page.locator(".study-roadmap-grid").waitFor();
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
  await page.evaluate(()=>location.hash="flashcards");await page.locator(".flash-central").click();await inspect("flash-flipped");
  await page.evaluate(()=>location.hash="grammar-quiz");await page.locator(".answer").first().click();await inspect("grammar-answered");
  await page.evaluate(()=>location.hash="exam");await page.locator(".exam-cards").waitFor();assert.equal(await page.locator(".exam-card h2").first().textContent(),"Đề 01");assert.equal(await page.locator(".exam-card .exam-status").filter({hasText:"Thi tương tác"}).count(),12);
  await page.locator('[data-action="startExam"][data-mode="mock"]').first().click();await page.locator(".exam-native-shell").waitFor();await inspect("exam-native-unloaded");
  assert.equal(await page.locator(".exam-pdf-frame").count(),0);assert.equal(await page.locator("canvas[data-crop]").count(),1);
  assert.equal(await page.locator('[data-action="examPick"]').first().isDisabled(),true);
  assert.equal(await page.locator('[data-action="finishExam"]').isDisabled(),true);
  const audio=await page.locator("#examNativeAudio").elementHandle();
  await page.locator('[data-action="examJump"][data-id="5"]').click();assert.equal(await page.locator("canvas[data-crop]").count(),3);
  assert.equal(await page.locator('[data-action="examPick"]').count(),3);assert.ok(await audio.evaluate(el=>el.isConnected));
  await page.locator('[data-action="examJump"][data-id="10"]').click();assert.equal(await page.locator("canvas[data-crop]").count(),6);
  await page.locator('[data-action="examJump"][data-id="20"]').click();assert.equal(await page.locator("canvas[data-crop]").count(),1);
  await page.locator('[data-action="examJump"][data-id="30"]').click();assert.equal(await page.locator('[data-action="examPick"]').count(),6);
  await inspect("exam-native-reading");await page.evaluate(()=>{window.confirm=()=>true;});await page.locator('[data-action="examExit"]').click();await page.locator(".exam-cards").waitFor();
  for(let n=2;n<=12;n++){await page.locator('[data-action="startExam"][data-mode="mock"]').nth(n-1).click();await page.locator(".exam-native-shell").waitFor();assert.equal(await page.locator(".exam-pdf-frame").count(),0);assert.match(await page.locator(".container h1").textContent(),new RegExp("Đề "+String(n).padStart(2,"0")));await page.locator('[data-action="examJump"][data-id="25"]').click();assert.equal(await page.locator("canvas[data-crop]").count(),7);await page.locator('[data-action="examExit"]').click();await page.locator(".exam-cards").waitFor();}
  assert.equal(await page.locator(".exam-levels .btn").count(),9);for(const n of [7,8,9]){await page.locator('.exam-levels [data-id="'+n+'"]').click();assert.equal(await page.locator(".exam-card[data-advanced-paper]").count(),5);assert.equal(await page.locator('.exam-levels [aria-pressed="true"]').textContent(),"HSK "+n);await inspect("exam-level-"+n);}
  await page.locator('.exam-levels [data-id="2"]').click();
  assert.equal(await page.locator(".exam-card .exam-status").filter({hasText:"Thi tương tác"}).count(),12);
  for(let n=1;n<=12;n++){
    await page.locator('[data-action="startExam"][data-mode="mock"]').nth(n-1).click();
    await page.locator(".exam-native-shell").waitFor();
    assert.equal(await page.locator(".exam-pdf-frame").count(),0);
    assert.equal(await page.locator(".exam-native-nav .exam-number").count(),60);
    assert.equal(await page.locator("canvas[data-crop]").count(),1);
    await page.locator('[data-action="examJump"][data-id="10"]').click();
    assert.equal(await page.locator("canvas[data-crop]").count(),6);
    await page.locator('[data-action="examJump"][data-id="35"]').click();
    assert.equal(await page.locator("canvas[data-crop]").count(),7);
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
    assert.equal(await page.locator(".exam-mapped-content").count(),1);
    await page.locator(".exam-number").last().click();
    assert.equal(await page.locator("#examText").count(),1);assert.equal(await page.locator("#examText").isDisabled(),true);
    await inspect("exam-mapped-"+level);
    await page.locator('[data-action="examExit"]').click();await page.locator(".exam-cards").waitFor();
  }
  await page.locator('.exam-levels [data-id="7"]').click();await page.locator('[data-action="advancedStart"]').first().click();await page.locator(".exam-advanced-shell").waitFor();assert.equal(await page.locator("#advancedNumbers button").count(),28);await page.locator('[data-advanced-nav="1"]').click();assert.match(await page.locator("#advancedPageLabel").textContent(),/Trang 2/);await page.locator("#advancedNotes").fill("1. A");await page.locator('[data-advanced-nav="-1"]').click();await page.locator('[data-advanced-nav="1"]').click();assert.equal(await page.locator("#advancedNotes").inputValue(),"1. A");await inspect("exam-advanced");await page.locator('[data-action="advancedExit"]').click();
  await page.evaluate(()=>location.hash="tutor");await page.locator('[data-ai-action="tab"][data-tab="word"]').click();await inspect("tutor-word");
  await page.locator('[data-ai-action="tab"][data-tab="quiz"]').click();await inspect("tutor-quiz");
  await page.locator('[data-ai-action="quiz-start"]').click();await inspect("tutor-quiz-running");
  await page.locator('[data-ai-action="quiz-answer"]').first().click();await inspect("tutor-quiz-answered");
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
  for(const route of ["home","roadmap","course-lesson","vocab","flashcards","listening","pronunciation","grammar","exam","games","tutor","progress","pro","checkout","account","settings"]){
   await p.evaluate(r=>location.hash=r,route);await p.waitForTimeout(120);
   const q=await p.evaluate(()=>{const app=document.querySelector(".app-shell"),h=app.querySelector(".container h1"),cs=getComputedStyle(app),hs=getComputedStyle(h);return {width:innerWidth,scroll:document.documentElement.scrollWidth,font:cs.fontFamily,title:h.textContent,letter:hs.letterSpacing};});
   if(q.scroll>width+2)failures.push({name:route,width,type:"responsive overflow",scroll:q.scroll});
   assert.ok(q.font.includes("Be Vietnam Pro")&&q.font.includes("Microsoft YaHei"),"missing mixed-language fallback "+route);
   assert.ok(q.title&&!q.title.includes("\uFFFD"),"invalid title "+route);
   console.log("UI78",width,route,JSON.stringify(q));
  }
  await p.evaluate(()=>location.hash="flashcards");await p.locator(".flash-central .hanzi").waitFor();
  assert.match(await p.locator(".flash-central .hanzi").evaluate(e=>getComputedStyle(e).fontFamily),/Noto Sans SC/);
  assert.deepEqual(errors,[]);await p.close();
 }
 console.log("COLOR_AUDIT_RESULT",JSON.stringify(failures));console.log("UNRESOLVED",unresolved.length,JSON.stringify([...new Set(unresolved.map(v=>v.target))]).slice(0,8000));
 await import("node:fs/promises").then(fs=>fs.writeFile("audit-screenshots/color-report.json",JSON.stringify({failures,unresolved},null,2)));
 assert.equal(failures.length,0,"Color/overflow audit failures: "+failures.length);
}finally{await browser?.close();server.close();}
