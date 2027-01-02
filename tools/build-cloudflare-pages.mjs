import {buildOralTracks} from "./build-oral-tracks.mjs";
/**
 * HSK Panda V45b -> Cloudflare Pages. No runtime dependencies.
 * Pages build command: node tools/build-cloudflare-pages.mjs
 * Pages output directory: dist
 * Excludes server functions, SQL, Github workflows, tools and design documents.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { buildWritingData, dataFile } from "./build-writing-data.mjs";
import { shellStamp } from "./home-shell-stamp.mjs";
import { themeCss } from "./theme-css.mjs";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const output=path.join(root,"dist");
const allowed=new Set([".html",".js",".css",".svg",".png",".jpg",".jpeg",".webp",".gif",".ico",".woff",".woff2",".json",".pdf",".mjs"]);
const queue=["admin.html","index.html","dang-nhap.html","duck-original-practice.html","exam-library-import.html","hsk-atelier-hero-v44.svg","hsk-native-map-3-v75.txt","hsk-native-map-4-v75.txt","hsk-native-map-5-v75.txt","hsk-native-map-6-v75.txt"],seen=new Set(),missing=new Set(),published=[];
queue.push("hsk-cau-v1.json","favicon.svg");
for(const band of ["1","2","3","4","5","6","79-1","79-2","79-3","79-4"])queue.push("flash-examples-v717-"+band+".json");
// Only publish explicitly reviewed, rights-cleared exam packs. Missing manifest means no approved packs.
const approvedPath=path.join(root,"exam-content","approved.json");
let approved=[];
try { approved=JSON.parse(await fs.readFile(approvedPath,"utf8")); }
catch(e){if(e.code!=="ENOENT")throw e;}
if(!Array.isArray(approved)||approved.length>82)throw Error("Invalid approved exam manifest");
const approvedCodes=new Set();
// Publish exactly one PDF for every named paper; no aggregated level PDFs.
const paperManifest=JSON.parse(await fs.readFile(path.join(root,"exam-pdf","manifest.json"),"utf8"));
const paperEntries=Object.entries(paperManifest);
if(paperEntries.length!==82)throw Error("Expected 82 independent examination PDFs");
const pdfPaths=new Set();
for(const [code,paper] of paperEntries){
 if(!/^H(?:[1-6]\d{4}|79-0[1-5])$/.test(code)||!Number.isInteger(paper.pages)||paper.pages<1||!/^exam-pdf\/papers\/HSK_(?:[1-6]|7-9)_De_\d{2}\.pdf$/.test(paper.url)||pdfPaths.has(paper.url))throw Error("Invalid PDF manifest "+code);
 const bytes=await fs.readFile(path.join(root,paper.url));
 if(bytes.subarray(0,5).toString()!=="%PDF-"||createHash("sha256").update(bytes).digest("hex")!==paper.sha256)throw Error("Incorrect PDF bytes "+code);
 pdfPaths.add(paper.url);queue.push(paper.url);
}
queue.push("exam-pdf/manifest.json");
queue.push("vendor/pdfjs/pdf.min.mjs","vendor/pdfjs/pdf.worker.min.mjs","vendor/pdfjs/LICENSE");
if(approved.length){
 const vm=await import("node:vm");
 const ctx={window:{},Map};
 for(const file of ["hsk-a4-papers-v827.js","hsk-exam-html-v829.js"]){
  new vm.Script(await fs.readFile(path.join(root,file),"utf8")).runInNewContext(ctx);
 }
 for(const entry of approved){
  const code=entry?.code;
  if(typeof code!=="string"||!/^H(?:[1-6]\d{4}|79-0[1-5])$/.test(code)||approvedCodes.has(code)||typeof entry.rightsBasis!=="string"||!entry.rightsBasis.trim())throw Error("Missing exam approval record or duplicate code");
  const name="exam-content/"+code+".json";
  const bytes=await fs.readFile(path.join(root,name));
  if(bytes.length>32*1024*1024)throw Error("Exam pack exceeds size limit: "+code);
  ctx.window.HSKExamHTML.validate(JSON.parse(bytes.toString("utf8")),code);
  approvedCodes.add(code);
 }
}
console.log("Approved HTML exam packs:",approvedCodes.size);
const nightPictures=(await fs.readdir(path.join(root,"dem"))).filter(n=>/^hz-[\w-]+\.webp$/.test(n)); // see tools/night-pictures.py
for(const n of nightPictures)queue.push("dem/"+n);
const htmlRefs=/(?:src|href)\s*=\s*["']([^"']+)["']/g;
const cssRefs=/url\(\s*["']?([^)'"]+)["']?\s*\)/g;
const fileRefs=/(?:^|[^A-Za-z0-9_./:-])((?:\.\/)?[A-Za-z0-9_./-]+\.(?:svg|png|jpe?g|webp|gif|ico|woff2?|css|js)(?![A-Za-z0-9_.-])(?:\?[A-Za-z0-9_.=-]+)?)/g;

function localName(value){
  if(!value||/^(?:https?:|data:|blob:|mailto:|tel:|#|\/\/)/i.test(value))return null;
  const pathname=value.split(/[?#]/,1)[0].replace(/^\/+/,"");
  const name=path.posix.normalize(pathname);
  if(name==="."||name.startsWith("../")||name.includes("/../")||name.startsWith(".")||name.includes("\\")||name.includes(":"))return null;
  if(!allowed.has(path.posix.extname(name).toLowerCase()))return null;
  if(/^(?:supabase|tools|\.github)\//.test(name))return null;
  return name;
}
function enqueue(value,required=false){
  const file=localName(value);
  if(!file){
    if(required&&!/^(?:https?:|data:|mailto:|tel:|#|\/\/|\/$)/i.test(value||""))throw Error("Unsafe local reference: "+value);
    return;
  }
  if(!seen.has(file)&&!queue.includes(file))queue.push(file);
}
function scan(file,text){
  if(file.endsWith(".html"))for(const m of text.matchAll(htmlRefs))enqueue(m[1],true);
  if(file.endsWith(".css"))for(const m of text.matchAll(cssRefs))enqueue(m[1]);
  if(/\.(?:js|css|html)$/.test(file)&&!file.startsWith("vendor-"))for(const m of text.matchAll(fileRefs))enqueue(m[1]);
}
await fs.rm(output,{recursive:true,force:true});
await fs.mkdir(output,{recursive:true});
while(queue.length){
  const file=queue.shift();
  if(seen.has(file))continue;
  seen.add(file);
  if(seen.size>350)throw Error("Refusing to publish more than 350 assets");
  let bytes;
  try{bytes=await fs.readFile(path.join(root,file));}
  catch(e){if(e.code==="ENOENT"){missing.add(file);continue;}throw e;}
  const target=path.resolve(output,file);
  if(!target.startsWith(output+path.sep))throw Error("Out-of-root path: "+file);
  await fs.mkdir(path.dirname(target),{recursive:true});
  await fs.writeFile(target,bytes);
  published.push(file);
  if(/\.(?:html|css|js)$/.test(file))scan(file,bytes.toString("utf8"));
}
if(missing.size)throw Error("Missing site assets: "+[...missing].join(", "));
// The HSKK viewer uses these exact cleaned question PDFs via the same-origin Pages Function.
const hskkManifest=JSON.parse(await fs.readFile(path.join(root,"hskk-papers-clean","manifest.json"),"utf8"));
const hskkEntries=Object.entries(hskkManifest);
const hskkCtx={window:{}};
new (await import("node:vm")).Script(await fs.readFile(path.join(root,"hskk-source-catalog-v1.js"),"utf8")).runInNewContext(hskkCtx);
const hskkCodes=new Set(hskkCtx.window.HSKKSourceCatalog.map(p=>p.code));
if(hskkEntries.length!==40||hskkCodes.size!==40)throw Error("Expected all 40 HSKK papers");
for(const [code,info] of hskkEntries){
 if(!/^H[789]\d{4}$/.test(code)||!hskkCodes.has(code)||!Number.isSafeInteger(info.size)||info.size<5||info.size>2*1024*1024||!/^[a-f0-9]{64}$/.test(info.sha256))throw Error("Invalid HSKK manifest "+code);
 const file="hskk-papers-clean/"+code+".pdf",bytes=await fs.readFile(path.join(root,file));
 if(bytes.length!==info.size||bytes.subarray(0,5).toString()!=="%PDF-"||createHash("sha256").update(bytes).digest("hex")!==info.sha256)throw Error("Incorrect HSKK PDF bytes "+code);
 await fs.mkdir(path.dirname(path.join(output,file)),{recursive:true});
 await fs.writeFile(path.join(output,file),bytes);published.push(file);
}
console.log("PASS: 40 verified HSKK question PDFs included in dist");

for(const file of ["index.html","billing-config.js","app-hsk-billing-v22-7.js","hsk-billing-v18-1.js","hsk-atelier-hero-v44.svg"]){
  if(!seen.has(file))throw Error("Essential V45b asset missing: "+file);
}
// Join the transport chunks once. Browsers receive one seekable, silent H.264 film per game.
for(const [game,count,digest] of [
  ["black",3,"87e0ade45c8d113b9bad049b98ac7c51b06577b26fb98ea5b03a099df7c6b596"],
  ["ca",9,"0f3b761d02708eeb5dd3afa19924666c82375cae0785f9c2b3ba603ebf518a36"],
  ["suoi",6,"e96e1e361161394f5777ecde5ee876737cabe0cb15fabb282ff978e49c9faf67"],
  ["lat",8,"0ebc65e842c7518931664248bf7082f36376a34949eb484ae78aa8f5a8a06d46"],
  ["duel",7,"fc95d8a75c869320568feda504c1a91aae5d58ef072049a01a7a4a0a69751bc2"],
  ["den",6,"57b62ab5d8051c976d9f715321822181b105c275af8b0e0a3b170b7ae19eb0a7"]
]){
 const chunks=await Promise.all(Array.from({length:count},(_,i)=>fs.readFile(path.join(root,"cinema",game+"."+i))));
 const film=Buffer.concat(chunks),name="finish-"+game+".mp4";
 if(createHash("sha256").update(film).digest("hex")!==digest)throw Error("Incorrect film bytes "+name);
 await fs.writeFile(path.join(output,name),film);published.push(name);
}
// Weak connections: one style sheet, the prepared home screen for a first visit, and a content hash on every address (see sw.js).
{
 let page=await fs.readFile(path.join(output,"index.html"),"utf8");
 const sheet=/[ \t]*<link rel="stylesheet" href="(styles-[\w-]+\.css)(?:\?[^"]*)?">\r?\n/g,names=[...page.matchAll(sheet)].map(m=>m[1]);
 if(names.length<20)throw Error("Style sheets not found in index.html");
 await fs.writeFile(path.join(output,"hsk-site.css"),themeCss((await Promise.all(names.map(n=>fs.readFile(path.join(output,n),"utf8")))).join("\n"),nightPictures.map(n=>n.slice(0,-5))));
 published.push("hsk-site.css");
 page=page.replace(sheet,"");
 // After the loading logo, not in the head: a browser paints what stands before a sheet while the sheet is still on its way.
 if(!page.includes("  <!-- hz-shell -->"))throw Error("No place for the style sheet in index.html");
 page=page.replace("  <!-- hz-shell -->",'  <link rel="stylesheet" href="hsk-site.css">\n  <!-- hz-shell -->').replace("</title>",'</title>\n  <link rel="preload" as="style" href="hsk-site.css">');
 const shell=await fs.readFile(path.join(root,"hsk-home-shell.html"),"utf8").catch(()=>""),stamp=await shellStamp(root);
 if(shell.startsWith("<!-- "+stamp+" -->"))page=page.replace("<!-- hz-shell -->",()=>shell.slice(shell.indexOf("\n")+1));
 else console.warn("Home shell is out of date, skipped: run node tools/build-home-shell.mjs and commit the result");
 await fs.writeFile(path.join(output,"index.html"),page);
 const known=new Set(published),done=new Map();
 const ref=/(["'`(])((?:\.\/)?[\w./-]+\.(?:webp|png|jpe?g|svg|ico|woff2|css|js|mjs))(\?[\w.=-]*)?(?=["'`)])/g;
 async function hashed(file){
  if(done.has(file))return done.get(file);
  done.set(file,"");
  const target=path.join(output,file);let bytes=await fs.readFile(target);
  if(/\.(?:html|css|js)$/.test(file)&&!file.startsWith("vendor")){
   const text=bytes.toString("utf8"),found=new Map();
   for(const m of text.matchAll(ref)){const name=path.posix.normalize(m[2]);if(known.has(name)&&name!==file)found.set(name,await hashed(name));}
   const next=text.replace(ref,(all,open,name)=>{const h=found.get(path.posix.normalize(name));return h?open+name+"?h="+h:all;});
   if(next!==text){bytes=Buffer.from(next);await fs.writeFile(target,bytes);}
  }
  const h=createHash("sha256").update(bytes).digest("hex").slice(0,10);done.set(file,h);return h;
 }
 await hashed("admin.html");await hashed("index.html");await hashed("dang-nhap.html");await hashed("duck-original-practice.html");
}
await fs.copyFile(path.join(root,"sw.js"),path.join(output,"sw.js"));
const exampleCounts={};
for(const band of ["1","2","3","4","5","6","79-1","79-2","79-3","79-4"]){
 const data=JSON.parse(await fs.readFile(path.join(output,"flash-examples-v717-"+band+".json"),"utf8"));
 if(data.meta?.license!=="CC BY-SA 4.0"||!data.entries)throw Error("Invalid example source "+band);
 let count=0,vi=0;
 for(const [n,entry] of Object.entries(data.entries)){
  if(!/^\d+$/.test(n)||!entry.w||!entry.cn||!entry.py||!(entry.vi||entry.en))throw Error("Invalid example "+band+":"+n);
  if(entry.src!=="own"&&(!entry.id||!entry.head||!entry.reading))throw Error("Missing source provenance "+band+":"+n);
  count++;if(entry.vi)vi++;
 }
 if(band.startsWith("79-")&&(count!==1400||vi!==1400))throw Error("Incomplete advanced examples "+band);
 exampleCounts[band]={count,vi};
 if(Number(band)<=4&&count!==({"1":304,"2":281,"3":507,"4":1000}[band]))throw Error("Incomplete foundation examples "+band);
}
console.log("FLASH_EXAMPLES_V717",JSON.stringify(exampleCounts));
const html=await fs.readFile(path.join(output,"index.html"),"utf8");
if(!html.includes("hsk-panda-ai-v45b-20261201"))throw Error("This builder only deploys the restored V45b product");
if(html.includes("app-hsk-billing-v22-8.js"))throw Error("Refusing to publish V46 redesign");
// The legacy HTML question packs are no longer published in the PDF library.
await fs.mkdir(path.join(output,"exam-content"),{recursive:true});
await fs.writeFile(path.join(output,"exam-content","approved.json"),JSON.stringify([]));
// Server-side writing grading: only the pictures are static files, under content-hashed names.
const writing=await buildWritingData();
if(await fs.readFile(dataFile,"utf8")!==writing.source)throw Error("Stale writing data: run node tools/build-writing-data.mjs and commit the result");
await fs.mkdir(path.join(output,"writing-media"),{recursive:true});
for(const [name,bytes] of writing.media)await fs.writeFile(path.join(output,"writing-media",name),bytes);
console.log("Writing grading data:",writing.codes,"papers,",writing.media.size,"pictures");
await fs.writeFile(path.join(output,"_headers"),[
 "/*",
 "  X-Content-Type-Options: nosniff",
 "  Referrer-Policy: strict-origin-when-cross-origin",
 "  X-Frame-Options: DENY",
 "  Permissions-Policy: camera=(), geolocation=(), microphone=(self)",
 "",
 "/",
 "  Cache-Control: no-cache, must-revalidate",
 "",
 "/admin",
 "  Cache-Control: private, no-store",
 "  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src data:; connect-src https://ylljdozgrfjtukfobzml.supabase.co; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
 "",
 "/index.html",
 "  Cache-Control: no-cache, must-revalidate",
 "",
 "/exam-content/*",
 "  Cache-Control: no-cache, must-revalidate",
 "",
].join("\n"));
console.log("Cloudflare package:",published.length,"website assets in dist/");
console.log("Release: HSK Panda V45b. Original billing configuration unchanged.");

// Prevent releases without playback in either learning surface.

for(const name of ["index.html","duck-original-practice.html"]){
 if(!(await fs.readFile(path.join(output,name),"utf8")).includes("hsk-speech.js?h="))throw Error("Missing versioned speech player in "+name);
}
await import("./test-speech.mjs");

await buildOralTracks(root,output);
await import("./test-exam-cues.mjs");
await import("./test-oral-playback.mjs");
