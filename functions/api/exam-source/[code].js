// Anonymous source adapter: never uses owner credentials or changes Drive sharing.
const assets={
 H10901:{pdf:["1PW6GIFMmC7v_57rfEm9fALD3vrTdpYOb",576400,"ee34c090b7566b78b131445a8c8fe05c41b3a5729e63745dccf3a599217e494d"],audio:["1XLIQnUWvknGqLXTS1DWand0zz2YVHCDm",1750337,"a4950a678971c91ad74f1b4077343ba05796d5b2e47d67db37bc78343876e166"]},
 H10902:{pdf:["1qLI4pfW3PX-XsbimUc4X3OeLYF1f9Vyw",920017,"d02de7e1cbcf19ed5bffa7d8e8ffc1c97a2526d2add6f10fbb874384ca69e976"],audio:["1d0zXm4ZoYESFX_SXe-rw9Bpylbbpz-Ix",1736022,"e4d1d7ae63c97f68e386e73cb4839056713f6db3b52a931e58bf7165cea6f671"]}
};
function fail(status){return new Response("Source unavailable; use your authorized copy.",{status,headers:{"Cache-Control":"no-store","Content-Type":"text/plain; charset=utf-8"}});}
export async function onRequestGet({request,params}){
 const kind=new URL(request.url).searchParams.get("kind"),code=String(params.code);
 if(!Object.prototype.hasOwnProperty.call(assets,code)||!["pdf","audio"].includes(kind))return fail(404);
 const [id,size,hash]=assets[code][kind];
 try{
  const r=await fetch("https://drive.google.com/uc?export=download&id="+id,{redirect:"follow",headers:{"Accept":kind==="pdf"?"application/pdf":"audio/mpeg,application/octet-stream"},signal:AbortSignal.timeout(15000)});
  if(!r.ok)return fail(503);
  const host=new URL(r.url).hostname;
  if(host!=="drive.google.com"&&host!=="drive.usercontent.google.com"&&!host.endsWith(".googleusercontent.com"))return fail(503);
  if((r.headers.get("content-type")||"").includes("text/html"))return fail(503);
  const declared=Number(r.headers.get("content-length"));if(declared>size)return fail(503);
  const reader=r.body.getReader(),chunks=[];let length=0;
  for(;;){const {value,done}=await reader.read();if(done)break;length+=value.byteLength;if(length>size){await reader.cancel();return fail(503);}chunks.push(value);}
  if(length!==size)return fail(503);
  const bytes=new Uint8Array(length);let at=0;for(const c of chunks){bytes.set(c,at);at+=c.byteLength;}
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),b=>b.toString(16).padStart(2,"0")).join("");
  if(digest!==hash)return fail(503);
  return new Response(bytes,{headers:{"Content-Type":kind==="pdf"?"application/pdf":"audio/mpeg","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
 }catch(e){return fail(503);}
}