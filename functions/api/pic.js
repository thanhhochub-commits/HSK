/* Pictures learners send: profile pictures, group pictures, photos in private chats. The address holds a random name, so only who was given it can open it. */
export async function onRequestGet({request,env,waitUntil}){
 const i=new URL(request.url).searchParams.get("i")||"",box=globalThis.caches?.default,kept=box&&await box.match(request);if(kept)return kept;
 const row=env.DB&&/^[0-9a-f]{32}$/.test(i)&&await env.DB.prepare("SELECT d FROM pic WHERE id=? AND hide=0").bind(i).first();
 if(!row)return new Response(null,{status:404,headers:{"Cache-Control":"no-store"}});
 const s=atob(row.d),b=new Uint8Array(s.length);for(let n=0;n<s.length;n++)b[n]=s.charCodeAt(n);
 const r=new Response(b,{headers:{"Content-Type":b[0]===255?"image/jpeg":"image/webp","Cache-Control":"public, max-age=31536000, immutable","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'"}});
 if(box)waitUntil(box.put(request,r.clone()));return r;
}
