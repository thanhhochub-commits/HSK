// Only the pre-existing Drive assets; anonymous access only. No tokens, owner credentials or changes to sharing.
const book=["1Nj5IjbwTpl9-AueZGSwqxcjxR_TCB3Gh",228974172,"application/pdf"];
const audio=[
[["1iWHQgw3vtLnr5D5qAXPULxUnESbXzn9k",49651042],["1039JcUplX2HtqJG8s7OsLuc9M2SYJ414",39336645]],
[["15uHGdJ0j9-xfgp6lMDjfXbLKizWN1R4u",51139395],["1MOoAfHdwKeXmoT6fDAB5H0ldGqbpQrA7",39835688]],
[["1zLAPwn1w7-IhX_lHwhj7gyU4QVpAEePl",50059179],["1Gap-OMQKCYdCETix0Ss-ygkI7vatOpr_",39511561]],
[["1MqbFXNK-GJjLJMFp5vQaxjTLTUG0Vpyn",50790817],["1KJ3GDIbDEdQKBD4hXuyCiT4Qq9jhSZTb",39828165]],
[["1bfaNfCcpl7eDr44mvKm2LPHwbRDM_avr",51589537],["1nikIPgQQ1mu-XwW5_jCtue1t4kRnzez1",39496515]]
];
const fail=(status,msg)=>new Response(msg,{status,headers:{"Cache-Control":"no-store","Content-Type":"text/plain; charset=utf-8","X-Content-Type-Options":"nosniff"}});
export async function onRequestGet({request}){
 const u=new URL(request.url),kind=u.searchParams.get("kind"),paper=Number(u.searchParams.get("paper"));
 if(!Number.isInteger(paper)||paper<1||paper>5||!["pdf","listening","speaking"].includes(kind))return fail(404,"Unknown source");
 const a=kind==="pdf"?book:[...audio[paper-1][kind==="listening"?0:1],"audio/mpeg"];
 const [id,size,mime]=a,range=request.headers.get("Range");
 let expected=null;
 if(range){
  const m=/^bytes=(\d+)-(\d*)$/.exec(range);
  if(!m)return fail(416,"Invalid range");
  const start=Number(m[1]),end=m[2]?Math.min(Number(m[2]),size-1):size-1;
  if(start>=size||end<start)return fail(416,"Invalid range");
  expected=[start,end];
 }
 try{
  const headers={"Accept":mime+",application/octet-stream","Accept-Encoding":"identity"};
  if(expected)headers.Range="bytes="+expected[0]+"-"+expected[1];
  const r=await fetch("https://drive.usercontent.google.com/download?id="+id+"&export=download&confirm=t",{headers,redirect:"follow",signal:AbortSignal.timeout(30000)});
  const host=new URL(r.url).hostname,ct=(r.headers.get("content-type")||"").toLowerCase();
  if(!r.ok||!r.body||!(host==="drive.google.com"||host==="drive.usercontent.google.com"||host.endsWith(".googleusercontent.com"))||!(ct.includes(mime)||ct.includes("application/octet-stream"))){if(r.body)await r.body.cancel();return fail(503,"Drive source not available anonymously. Use your authorized copy.");}
  const len=Number(r.headers.get("content-length"));
  if(expected){
   const cr=r.headers.get("content-range");
   if(r.status!==206||cr!=="bytes "+expected[0]+"-"+expected[1]+"/"+size||len!==expected[1]-expected[0]+1){await r.body.cancel();return fail(503,"Drive did not return the verified byte range.");}
  }else if(r.status!==200||len!==size){await r.body.cancel();return fail(503,"Unexpected source size.");}
  const out={"Content-Type":mime,"Content-Length":String(len),"Accept-Ranges":r.headers.get("accept-ranges")==="bytes"||expected?"bytes":"none","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"};
  if(expected)out["Content-Range"]="bytes "+expected[0]+"-"+expected[1]+"/"+size;
  return new Response(r.body,{status:expected?206:200,headers:out});
 }catch(e){return fail(503,"Source unavailable. Open the original Drive link or use your authorized local file.");}
}