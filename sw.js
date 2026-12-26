/* HSK HeZi offline copy. Files whose address carries a content hash (?h=…) never change, so the stored copy is used at once.
   Pages come from the network first and fall back to the stored copy when the connection is slow or gone. */
const BOX="hz-1",KEEP=/\.(?:js|mjs|css|webp|png|jpe?g|svg|ico|woff2|json|txt)$/,FONTS=["fonts.googleapis.com","fonts.gstatic.com"],WAIT=4000;
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(all=>Promise.all(all.filter(k=>k!==BOX).map(k=>caches.delete(k)))).then(()=>self.clients.claim()).then(sweep)));
const good=r=>r&&(r.ok&&r.status===200||r.type==="opaque");
// While a new version is being published the server can answer a new address with the old file. Such a copy must never be kept.
async function sound(href,res){
 const h=new URL(href).searchParams.get("h");if(!h)return true;
 const d=new Uint8Array(await crypto.subtle.digest("SHA-256",await res.arrayBuffer()));
 return [...d.subarray(0,h.length/2)].map(x=>x.toString(16).padStart(2,"0")).join("")===h;
}
async function sweep(){
 const box=await caches.open(BOX);
 for(const req of await box.keys()){const res=new URL(req.url).origin===location.origin&&await box.match(req);if(res&&!await sound(req.url,res))await box.delete(req);}
}
async function store(req,res){
 if(!await sound(req.url,res.clone()))return;
 const box=await caches.open(BOX),url=new URL(req.url);
 if(url.searchParams.has("h"))for(const old of await box.keys(req,{ignoreSearch:true}))if(old.url!==req.url)await box.delete(old);
 await box.put(req,res);
}
async function page(e){
 const req=e.request,key=new URL(req.url);key.search="";key.hash="";
 const net=fetch(req).then(r=>{if(good(r)&&!r.redirected){const copy=r.clone();e.waitUntil(caches.open(BOX).then(b=>b.put(key.href,copy)));}return r;});
 const kept=await caches.match(key.href);if(!kept)return net;net.catch(()=>{});
 return Promise.race([net,new Promise(ok=>setTimeout(ok,WAIT,kept))]).catch(()=>kept);
}
async function asset(e,fixed){
 const kept=await caches.match(e.request);if(kept&&fixed)return kept;
 const net=fetch(e.request).then(r=>{if(good(r)){const copy=r.clone();e.waitUntil(store(e.request,copy).catch(()=>{}));}return r;});
 if(!kept)return net;
 e.waitUntil(net.catch(()=>{}));return kept;
}
// First visit: what loaded before this worker took over is copied from the browser's own cache, not downloaded again.
self.addEventListener("message",e=>{
 const list=e.data&&e.data.keep;if(!Array.isArray(list))return;
 e.waitUntil((async()=>{
  const box=await caches.open(BOX);
  for(const u of list){
   const url=new URL(u,location.origin),own=url.origin===location.origin;
   if(!(own?/^\/(dang-nhap)?$/.test(url.pathname)||KEEP.test(url.pathname)&&!url.pathname.startsWith("/api/")&&url.pathname!=="/sw.js":FONTS.includes(url.hostname))||await box.match(url.href))continue;
   const r=await fetch(url.href,{cache:"force-cache"}).catch(()=>null);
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
  e.respondWith(asset(e,url.searchParams.has("h")));
 }else if(FONTS.includes(url.hostname))e.respondWith(asset(e,url.hostname==="fonts.gstatic.com"));
});
