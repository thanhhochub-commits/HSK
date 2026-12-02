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
let browser;
try{
 browser=await chromium.launch({executablePath,headless:true,args:["--no-sandbox"]});
 await mkdir("audit-screenshots",{recursive:true});
 for(const [width,height] of [[1366,641],[1024,768],[768,900],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:"reduce"});
  const errors=[];
  page.on("pageerror",e=>errors.push(String(e)));
  await page.route("**/*",route=>route.request().url().startsWith(base)?route.continue():route.abort());
  await page.goto(base,{waitUntil:"domcontentloaded"});
  await page.locator(".welcome.atelier-welcome").waitFor();
  await page.locator(".atelier-mascot-art").evaluate(img=>img.decode());
  await page.screenshot({path:"audit-screenshots/home-"+width+".png",fullPage:false});
  const layout=await page.evaluate(()=>{const hero=document.querySelector(".welcome.atelier-welcome"),h=hero.querySelector("h1"),img=hero.querySelector("img"),nav=document.querySelector(".sidebar .nav"),brand=document.querySelector(".sidebar .brand");const r=hero.getBoundingClientRect(),t=h.getBoundingClientRect();return {scroll:document.documentElement.scrollWidth,viewport:innerWidth,heroLeft:r.left,heroRight:r.right,titleLeft:t.left,titleRight:t.right,font:getComputedStyle(h).fontFamily,letter:getComputedStyle(h).letterSpacing,loaded:img.complete&&img.naturalWidth>0,artWidth:img.getBoundingClientRect().width,sourceWidth:img.naturalWidth,navOverflow:getComputedStyle(nav).overflowY,brandHeight:brand.getBoundingClientRect().height,sidebarOverflow:getComputedStyle(document.querySelector(".sidebar")).overflowY};});
  assert.ok(layout.scroll<=width+2,JSON.stringify(layout));
  assert.ok(layout.titleLeft>=layout.heroLeft&&layout.titleRight<=layout.heroRight+1,JSON.stringify(layout));
  assert.match(layout.font,/Be Vietnam Pro/);
  assert.equal(layout.letter,"normal"===layout.letter?"normal":"0px");
  assert.ok(layout.loaded&&layout.artWidth<=layout.sourceWidth+1,JSON.stringify(layout));
  assert.equal(layout.navOverflow,"auto");assert.equal(layout.sidebarOverflow,"hidden");
  assert.ok(layout.brandHeight>50);
  if(width<=680){await page.locator(".topbar .mobile-menu").click();await page.locator(".sidebar.open").waitFor();}
  const nav=page.locator(".sidebar .nav"),brand=page.locator(".sidebar .brand");
  const initial=await brand.boundingBox();
  await nav.evaluate(el=>{el.scrollTop=el.scrollHeight;});
  const after=await brand.boundingBox();
  assert.ok(Math.abs(initial.y-after.y)<1,"Brand moved while scrolling nav");
  await page.locator('.sidebar .nav-item[data-to="settings"]').click();
  await page.waitForURL("**/#settings");await page.locator(".page-head h1").waitFor();
  if(width<=680){await page.locator(".topbar .mobile-menu").click();await page.locator(".sidebar.open").waitFor();}
  await page.locator('.sidebar .nav-item[data-to="home"]').click();
  await page.waitForURL("**/#home");await page.locator(".welcome").waitFor();
  assert.equal(await nav.evaluate(el=>el.scrollTop),0,"Home should reset menu scroll");
  assert.deepEqual(errors,[]);
  console.log("PASS:",width,height,JSON.stringify(layout));
  await page.close();
 }
}finally{await browser?.close();server.close();}
