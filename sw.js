/* HSK HeZi offline copy. Files whose address carries a content hash (?h=…) never change, so the stored copy is used at once.
   Pages come from the network first and fall back to the stored copy when the connection is slow or gone. */
const BOX="hz-1",KEEP=/\.(?:js|mjs|css|webp|png|jpe?g|svg|ico|woff2|json|txt)$/,HASHED_FONT=/^\/fonts\/[\w-]+-[0-9a-f]{8}\.woff2$/,FONTS=["fonts.googleapis.com","fonts.gstatic.com"],WAIT=1100;
// Reuse the same cache handle for all parallel script, image and font requests, opened eagerly on startup.
let opened;
function siteCache(){
 if(!opened)opened=caches.open(BOX).catch(error=>{opened=null;throw error});
 return opened;
}
siteCache().catch(()=>{});
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(
 Promise.all([
  caches.keys().then(all=>Promise.all(all.filter(k=>k!==BOX).map(k=>caches.delete(k)))),
  self.registration.navigationPreload?.enable().catch(()=>{})
 ]).then(()=>self.clients.claim()).then(sweep)
));
const good=r=>r&&(r.ok&&r.status===200||r.type==="opaque");
// While a new version is being published the server can answer a new address with the old file. Such a copy must never be kept.
async function sound(href,res){
 if(!href.includes("h="))return true;
 const h=new URL(href).searchParams.get("h");if(!h)return true;
 const d=new Uint8Array(await crypto.subtle.digest("SHA-256",await res.arrayBuffer()));
 return [...d.subarray(0,h.length/2)].map(x=>x.toString(16).padStart(2,"0")).join("")===h;
}
async function sweep(){
 const box=await siteCache(),keys=await box.keys();
 await Promise.all(keys.map(async req=>{
  if(!req.url.includes("h=")||new URL(req.url).origin!==location.origin)return;
  const res=await box.match(req);
  if(res&&!await sound(req.url,res))await box.delete(req);
 }));
}
async function store(req,res){
 if(!await sound(req.url,res.clone()))return;
 const box=await siteCache(),url=new URL(req.url);
 if(url.searchParams.has("h")){
  const olds=await box.keys(req,{ignoreSearch:true});
  await Promise.all(olds.filter(old=>old.url!==req.url).map(old=>box.delete(old)));
 }
 await box.put(req,res);
}
async function page(e){
 const req=e.request,key=new URL(req.url);key.search="";key.hash="";
 const net=Promise.resolve(e.preloadResponse).then(r=>r||fetch(req)).catch(()=>fetch(req));
 // Keep the refresh alive even when the cached page wins on a slow connection.
 e.waitUntil(net.then(r=>{
  if(good(r)&&!r.redirected){
   const copy=r.clone();
   return siteCache().then(box=>box.put(key.href,copy));
  }
 }).catch(()=>{}));
 const kept=await siteCache().then(box=>box.match(key.href)).catch(()=>null);
 if(!kept)return net;
 let timer=0;
 const fallback=new Promise(ok=>{timer=setTimeout(()=>ok(kept),req.cache==="reload"?4000:WAIT);});
 return Promise.race([net.then(r=>{clearTimeout(timer);return r;}),fallback]).catch(()=>{clearTimeout(timer);return kept;});
}
async function asset(e,fixed){
 const kept=await siteCache().then(box=>box.match(e.request)).catch(()=>null);
 if(kept&&fixed)return kept;
 const net=fetch(e.request).then(r=>{if(good(r)){const copy=r.clone();e.waitUntil(store(e.request,copy).catch(()=>{}));}return r;});
 if(!kept)return net;
 e.waitUntil(net.catch(()=>{}));return kept;
}
// First visit: what loaded before this worker took over is copied from the browser's own cache, not downloaded again.
self.addEventListener("message",e=>{
 const list=e.data&&e.data.keep;if(!Array.isArray(list))return;
 e.waitUntil((async()=>{
  const box=await siteCache();
  for(const u of list){
   const url=new URL(u,location.origin),own=url.origin===location.origin;
   if(!(own?/^\/(dang-nhap)?$/.test(url.pathname)||KEEP.test(url.pathname)&&!url.pathname.startsWith("/api/")&&url.pathname!=="/sw.js":FONTS.includes(url.hostname))||await box.match(url.href))continue;
   // First-visit warmup must not compete with the current lesson on a slow link.
   const r=await fetch(url.href,{cache:"force-cache",priority:"low"}).catch(()=>null);
   if(good(r)&&(!own||await sound(url.href,r.clone())))await box.put(url.href,r).catch(()=>{});
  }
 })());
});
self.addEventListener("fetch",e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=="GET"||req.headers.has("range"))return;
 if(url.origin===location.origin){
  if(req.mode==="navigate"){if(url.pathname==="/"||url.pathname==="/dang-nhap"||url.pathname.endsWith(".html"))e.respondWith(page(e));return;}
  if(url.pathname.startsWith("/api/")||url.pathname==="/sw.js"||!KEEP.test(url.pathname))return;
  e.respondWith(asset(e,url.searchParams.has("h")||HASHED_FONT.test(url.pathname)));
 }else if(FONTS.includes(url.hostname))e.respondWith(asset(e,url.hostname==="fonts.gstatic.com"));
});
