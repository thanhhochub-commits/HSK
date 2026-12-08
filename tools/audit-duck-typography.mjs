import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile,mkdir,writeFile} from "node:fs/promises";
import {existsSync} from "node:fs";
import path from "node:path";
import {chromium} from "playwright-core";
const root=path.resolve("dist"),mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp",".woff2":"font/woff2"};
const server=createServer(async(req,res)=>{try{const u=new URL(req.url,"http://127.0.0.1"),file=path.resolve(root,"."+(u.pathname==="/"?"/index.html":u.pathname));if(!file.startsWith(root+path.sep))throw Error("path");res.writeHead(200,{"Content-Type":mime[path.extname(file)]||"application/octet-stream"});res.end(await readFile(file));}catch{res.end();}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const base="http://127.0.0.1:"+server.address().port;
const executablePath=[process.env.CHROME_PATH,"/usr/bin/google-chrome","/usr/bin/google-chrome-stable","/usr/bin/chromium"].find(p=>p&&existsSync(p));
const routes=["home","roadmap","textbook-lesson?id=book-1-1","course-lesson","vocab","discover","word-set?pack=1-1","flashcards","listening","grammar","grammar-quiz","exam","exam-result","games","tutor","leaderboard","progress","pro","checkout","account","payment-status","settings"];
const results=[],failures=[],fonts=[];
let browser;
try{
 browser=await chromium.launch({executablePath,headless:true,args:["--no-sandbox"]});
 await mkdir("audit-screenshots",{recursive:true});
 for(const width of [390,768,1366]){
  const p=await browser.newPage({viewport:{width,height:844}});
  const errors=[];p.on("pageerror",e=>errors.push(String(e)));
  // Offline fallback pass; the separate CDP pass below allows only font hosts.
  await p.route("**/*",r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.goto(base,{waitUntil:"domcontentloaded"});await p.locator(".app-shell .container").waitFor();
  for(const route of routes){
   await p.evaluate(r=>location.hash=r,route);await p.waitForTimeout(100);
   const data=await p.evaluate(()=>{
    const container=document.querySelector(".container"),out=[];
    const rules=[[".page-head h1",innerWidth<=680?26:32,800],[".section-head h2",innerWidth<=680?18:20,700],[".study-step h3",16,700],[".task-copy strong",13,700],[".task-copy small",12,null],[".word-pinyin",14,500],[".flash-central .hanzi",null,600],[".stat-card em",12,null],[".trial-strip b",12,null],[".study-pill",12,600],[".home-methods .method-chip",13,600],[".focus-tile .focus-description",13,null]];
    for(const [selector,size,weight] of rules)for(const el of container.querySelectorAll(selector)){if(!el.getClientRects().length)continue;const s=getComputedStyle(el);out.push({selector,size:parseFloat(s.fontSize),weight:Number(s.fontWeight),family:s.fontFamily,expectedSize:size,expectedWeight:weight,text:el.textContent.slice(0,100)});}
    const tiny=Array.from(container.querySelectorAll("p,small,label,button,span,strong")).filter(e=>e.getClientRects().length&&e.childElementCount===0&&e.textContent.trim().length>1&&parseFloat(getComputedStyle(e).fontSize)<11).map(e=>({tag:e.tagName,cls:e.className,text:e.textContent.trim().slice(0,80),size:getComputedStyle(e).fontSize})).slice(0,30);
    return {out,tiny,overflow:document.documentElement.scrollWidth>innerWidth+2,title:container.querySelector("h1")?.textContent};
   });
   for(const x of data.out)if(x.expectedSize!==null&&x.size!==x.expectedSize||x.expectedWeight!==null&&x.weight!==x.expectedWeight)failures.push({width,route,...x});
   if(data.overflow)failures.push({width,route,type:"overflow"});
   if(route==="home"){
    const layout=await p.evaluate(()=>{
     const rect=s=>document.querySelector(s)?.getBoundingClientRect(),main=rect(".duck-dashboard-main"),side=rect(".duck-dashboard-side"),course=rect(".duck-current-course"),skills=rect(".duck-skill-grid"),daily=rect(".duck-daily");
     if(!main||!side||!course||!skills||!daily)return null;
     const mobile=innerWidth<=1000;
     return {mobile,columns:document.querySelectorAll(".duck-dashboard-grid>div,.duck-dashboard-grid>aside").length,aligned:mobile?Math.abs(main.left-side.left)<2:Math.abs(main.top-side.top)<2,between:mobile?side.top-main.bottom:side.left-main.right,skillsGap:skills.top-course.bottom};
    });
    if(!layout||layout.columns!==2||!layout.aligned||layout.between<0||layout.between>22||layout.skillsGap<0||layout.skillsGap>100)failures.push({width,route,type:"dashboard layout",layout});
    console.log("HOME_GAP",width,JSON.stringify(layout));
   }

   if(!data.title||data.title.includes("\uFFFD"))failures.push({width,route,type:"title"});
   if(["home","roadmap","vocab","discover","word-set?pack=1-1","flashcards","grammar","exam","tutor","checkout"].includes(route))await p.screenshot({path:"audit-screenshots/design711-"+width+"-"+route.replace(/[^a-z0-9-]/gi,"-")+".png",fullPage:true});
   results.push({width,route,...data});console.log("TYPE",width,route,JSON.stringify({roles:data.out.length,tiny:data.tiny.length,overflow:data.overflow}));
  }
  assert.deepEqual(errors,[]);await p.close();
 }
 const page=await browser.newPage({viewport:{width:1366,height:900}});
 await page.route("**/*",r=>{const u=new URL(r.request().url());return r.request().url().startsWith(base)||["fonts.googleapis.com","fonts.gstatic.com"].includes(u.hostname)?r.continue():r.abort();});
 await page.goto(base,{waitUntil:"domcontentloaded"});await page.locator(".app-shell .container").waitFor();
 await page.evaluate(async()=>{
  const root=document.createElement("div");root.id="type-probe";root.style.cssText="padding:24px;background:#fffdf9;color:#49252d";
  const samples=[["vi","Tiếng Việt: Nguyễn, học tiếng Trung, ẵ ễ ộ ự","--hsk-ui-font"],["han","汉语学习：你好，考试，读写","--hsk-han-font"],["pinyin","ā á ǎ à ē é ě è ī í ǐ ì ō ó ǒ ò ū ú ǔ ù ǖ ǘ ǚ ǜ nǐ hǎo, lǜ, xuéxí, zhōngwén","--hsk-pinyin-font"]];
  for(const [id,txt,variable] of samples){const e=document.createElement("p");e.id="probe-"+id;e.lang=id==="han"?"zh-CN":"vi";e.style.cssText="font-size:24px;line-height:1.7;font-weight:600;font-family:var("+variable+")";e.textContent=txt;root.append(e);}
  document.body.prepend(root);
  await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,12000))]);
 });
 const cdp=await page.context().newCDPSession(page);await cdp.send("DOM.enable");await cdp.send("CSS.enable");const {root:doc}=await cdp.send("DOM.getDocument");
 for(const id of ["vi","han","pinyin"]){const {nodeId}=await cdp.send("DOM.querySelector",{nodeId:doc.nodeId,selector:"#probe-"+id});const res=await cdp.send("CSS.getPlatformFontsForNode",{nodeId});fonts.push({id,fonts:res.fonts});}
 await page.locator("#type-probe").screenshot({path:"audit-screenshots/typography-font-probe.png"});
 const actual=fonts.map(x=>({id:x.id,primary:x.fonts.some(f=>f.isCustomFont&&new RegExp(x.id==="han"?"Noto Sans SC|NotoSansSC":x.id==="pinyin"?"Noto Sans|NotoSans":"Be Vietnam Pro|BeVietnamPro","i").test(f.familyName+" "+f.postScriptName)),fonts:x.fonts}));
 console.log("TYPE_ACTUAL_FONTS",JSON.stringify(actual));
 console.log("TYPE_RESULT",JSON.stringify({routes:results.length,failures:failures.length,tiny:results.reduce((n,r)=>n+r.tiny.length,0),primary:actual.filter(x=>x.primary).length}));
 await writeFile("audit-screenshots/typography-report.json",JSON.stringify({results,failures,actual},null,2));
 assert.equal(failures.length,0,JSON.stringify(failures.slice(0,12)));
 // A network failure is reported, never mislabeled as proof of a loaded webfont.
 if(actual.some(x=>!x.primary))console.warn("Primary webfonts not fully verified; see actual platform font report.");
 await page.close();
}finally{await browser?.close();server.close();}
