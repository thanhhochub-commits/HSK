// Mandarin playback for Chinese study material.
export async function onRequestPost({request,env,waitUntil}){
 const url=new URL(request.url);
 const fail=status=>new Response(null,{status});
 if(request.headers.get("Origin")!==url.origin)return fail(403);
 if(Number(request.headers.get("content-length"))>1600)return fail(413);
 let text;
 try{text=(await request.json()).text.trim()}catch{return fail(400)}
 if(!/[\u3400-\u9fff]/.test(text)||text.length>120)return fail(400);
 // Cache by digest only. Never put lesson text into URLs.
 const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text));
 const key=url.origin+"/api/mandarin/v1/"+Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
 const cache=globalThis.caches?.default;
 const hit=await cache?.match(key);
 if(hit)return hit;
 try{
  const url=new URL("https://translate.google.com/translate_tts");
  url.search=new URLSearchParams({ie:"UTF-8",client:"tw-ob",tl:"zh-CN",q:text});
  const result=await fetch(url,{redirect:"error"});
  if(!result.ok||!result.headers.get("Content-Type")?.startsWith("audio/"))return fail(502);
  const data=await result.arrayBuffer();
  if(data.byteLength<512)return fail(502);
  const response=new Response(data,{headers:{"Content-Type":"audio/mpeg","Cache-Control":"public, max-age=604800","X-Content-Type-Options":"nosniff"}});
  if(cache)waitUntil(cache.put(key,response.clone()).catch(()=>{}));
  return response;
 }catch{return fail(502)}
}
