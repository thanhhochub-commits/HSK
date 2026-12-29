/** Saves the home screen of a first visit as hsk-home-shell.html. The Pages build puts it into index.html, so that the page
    stands at once on a weak connection while the app is still loading. Needs playwright. Run: node tools/build-home-shell.mjs */
import { createRequire } from "node:module";
import { promises as fs } from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { shellStamp } from "./home-shell-stamp.mjs";
const { chromium }=createRequire(import.meta.url)("playwright");
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const type={".html":"text/html",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",".svg":"image/svg+xml",".webp":"image/webp",".woff2":"font/woff2"};
const server=http.createServer(async(q,r)=>{
 const name=path.join(root,decodeURIComponent(new URL(q.url,"http://x").pathname).replace(/\/$/,"/index.html"));
 try{const b=await fs.readFile(name);r.writeHead(200,{"Content-Type":type[path.extname(name)]||"application/octet-stream"});r.end(b);}catch{r.writeHead(404);r.end();}
}).listen(0,"127.0.0.1");
await new Promise(ok=>server.once("listening",ok));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined}),shots=[];
for(const [width,height] of [[1536,730],[390,844]]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:"reduce"});
 await page.route("**/*",r=>r.request().url().startsWith("http://127.0.0.1:")?r.continue():r.abort());
 await page.goto("http://127.0.0.1:"+server.address().port+"/");
 await page.waitForSelector("#app .duck-home .footer");await page.waitForTimeout(500);
 shots.push(await page.evaluate(()=>{
  const app=document.getElementById("app").cloneNode(true);
  app.querySelector("main").classList.remove("hsk-page-enter");
  app.querySelectorAll(".duck-review-chart small").forEach((x,i)=>{if(i)x.textContent="\u00a0";}); // the weekday is only known in the learner's browser
  return app.innerHTML;
 }));
}
await browser.close();server.close();
if(shots[0]!==shots[1])throw Error("The home screen differs between phone and desktop");
await fs.writeFile(path.join(root,"hsk-home-shell.html"),`<!-- ${await shellStamp(root)} -->
<template id="hzShell">${shots[0]}</template>
<script>
 if(window.HSK_FIRST_VISIT)(()=>{
  const app=document.getElementById("app");app.innerHTML=document.getElementById("hzShell").innerHTML;app.dataset.shell="";
  let want=null,note=null;
  // A tap before the app is ready is kept and carried out as soon as it is.
  const tap=e=>{
   if(!("shell" in app.dataset))return;
   const el=e.target.closest("button,a");if(!el)return;
   e.preventDefault();e.stopPropagation();want=[...app.querySelectorAll("button,a")].indexOf(el);
   if(!note){note=Object.assign(document.createElement("div"),{className:"hz-wait",textContent:"Đang tải bài học, sẽ mở ngay…"});note.setAttribute("role","status");document.body.append(note);}
  };
  document.addEventListener("click",tap,true);
  new MutationObserver((_,eye)=>{
   if("shell" in app.dataset)return;
   eye.disconnect();document.removeEventListener("click",tap,true);note?.remove();
   if(want!==null)setTimeout(()=>app.querySelectorAll("button,a")[want]?.click());
  }).observe(app,{attributes:true,attributeFilter:["data-shell"]});
 })();
</script>
`);
console.log("hsk-home-shell.html",shots[0].length,"characters");
