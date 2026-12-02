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
const routes=["home","roadmap","course-lesson","vocab","flashcards","listening","pronunciation","writing","grammar","grammar-quiz","exam","exam-result","games","tutor","leaderboard","progress","pro","checkout","account","payment-status","settings"];
let browser;
let failures=[];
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
   const result=await page.evaluate(async()=>{const r=await axe.run(document.querySelector(".app-shell"),{runOnly:{type:"rule",values:["color-contrast"]}});return {violations:r.violations.flatMap(v=>v.nodes.map(n=>({target:n.target.join(" "),summary:n.failureSummary,html:n.html.slice(0,180)}))),incomplete:r.incomplete.reduce((n,v)=>n+v.nodes.length,0)};});
   for(const v of result.violations)failures.push({name,width,...v});
   if(width===1366||["home","vocab","flashcards","grammar-quiz","pro","checkout"].includes(name))await page.screenshot({path:"audit-screenshots/color-"+width+"-"+name+".png",fullPage:false});
   console.log("ROUTE",width,name,JSON.stringify({title:info.title,violations:result.violations.length,incomplete:result.incomplete,scroll:info.scroll}));
  }
  for(const route of routes){await page.evaluate(r=>{location.hash=r;},route);await page.waitForFunction(r=>location.hash==="#"+r,route);await page.waitForTimeout(80);await inspect(route);}
  await page.evaluate(()=>location.hash="flashcards");await page.locator(".flash-central").click();await inspect("flash-flipped");
  await page.evaluate(()=>location.hash="grammar-quiz");await page.locator(".answer").first().click();await inspect("grammar-answered");
  await page.evaluate(()=>location.hash="exam");await page.locator('[data-action="startExam"]').first().click();await inspect("exam-running");
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log("COLOR_AUDIT_RESULT",JSON.stringify(failures));
 await import("node:fs/promises").then(fs=>fs.writeFile("audit-screenshots/color-report.json",JSON.stringify(failures,null,2)));
 assert.equal(failures.length,0,"Color/overflow audit failures: "+failures.length);
}finally{await browser?.close();server.close();}
