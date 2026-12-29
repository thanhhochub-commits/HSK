/* Mandarin reading voice: a neural voice on the Workers AI free allowance. Each text is made once, then kept in D1 and at the edge.
   DAY keeps most of the 10,000 free units a day for marking exams (one reading costs well under 1 unit per second of sound). */
const MODEL="@cf/myshell-ai/melotts",MAX=130,DAY=1500,KEEP=12000;
const no=(status,error)=>Response.json({error},{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
const sound=b=>new Response(b,{headers:{"Content-Type":b[0]===82?"audio/wav":"audio/mpeg","Cache-Control":"public, max-age=31536000, immutable","X-Content-Type-Options":"nosniff"}});
export async function onRequestGet({request,env,waitUntil}){
 const t=(new URL(request.url).searchParams.get("t")||"").normalize("NFC").trim();
 if(!t||t.length>MAX||!/\p{Script=Han}/u.test(t)||!/^[\p{Script=Han}\p{P}\p{N}\sA-Za-z%+=]+$/u.test(t))return no(400,"invalid");
 const site=request.headers.get("Sec-Fetch-Site");if(site&&site!=="same-origin")return no(403,"origin");
 const key=new URL("/api/voice?v=1&t="+encodeURIComponent(t),request.url).href,box=globalThis.caches?.default,near=await box?.match(key);if(near)return near;
 const give=b=>{const r=sound(b);if(box)waitUntil(box.put(key,r.clone()));return r;};
 const row=await env.DB?.prepare("SELECT d FROM voice WHERE k=?").bind(t).first().catch(()=>null);if(row)return give(new Uint8Array(row.d));
 if(env.HSK_AI_FREE_ONLY!=="1"||!env.AI?.run||!env.DB)return no(503,"off");
 const now=Date.now(),n=await env.DB.prepare("SELECT (SELECT count(*) FROM voice WHERE t>?) today,(SELECT max(rowid) FROM voice) rows").bind(now-864e5).first().catch(()=>null);
 if(!n||n.today>=DAY)return no(429,"quota");
 let why="";
 for(const lang of ["zh","ZH","cn"])try{
  const a=await env.AI.run(MODEL,{prompt:t,lang}),s=typeof a?.audio==="string"?atob(a.audio):null;
  const b=s?Uint8Array.from(s,c=>c.charCodeAt(0)):new Uint8Array(await new Response(a).arrayBuffer());
  if(b.length<800){why+=" "+lang+":empty"+b.length;continue;}
  if(n.rows<KEEP&&b.length<4e5)waitUntil(env.DB.prepare("INSERT OR IGNORE INTO voice(k,d,t) VALUES(?,?,?)").bind(t,b.buffer,now).run().catch(()=>{}));
  return give(b);
 }catch(e){why+=" "+lang+":"+String(e?.message).slice(0,160);}
 return no(503,why);
}
