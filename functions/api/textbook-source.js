const catalog={"1n9rCQi-xBvckcGACYv40icHP0XO0voDa":[36517087,143],"19i6ULeeXpZY_zh8fuz1vWJ6vfqmC_YGJ":[21678413,137],"1tj9TSxuUjowo1ruEyUeFp9uPLn_NLBLG":[31359004,145],"1LnOVQFBzUmOdKbZ9s1z1ApDc-IfvvjYV":[27797858,169],"1orTXWi4ktAAjQwGc_lVQTWH8kLyNPvD6":[46560879,207],"1XAafg4Mb9eQo-uRgwo_mo55PlnAR950F":[29671163,169],"1MiWGN4YU6TPYY__X6JJUlSVvXDeNqcvN":[282748269,161],"19MnJ-TN1NjrzOjC0mVL51Sp2z0wDoBJz":[158190314,150],"1Xl9-wnElsvrp_jhdubxT4384JVfSOwCI":[211662690,174],"14y1RQvft42H3kCScPIEgrlIhuz0IzK5c":[174687809,170],"1MLPrzqlL01N2J4liOamb06Ea6pec0o1t":[24529093,159],"1YPftt7zYhhAbUeCd4cCIoNTzAiDGm7WV":[25913341,144],"1IbUYUbvq09Jdf9tX8d1HFu3Qf5P9w7xU":[30174531,189],"1ket57TBMwAKjIYa1qq4pwDyP_TNoPATk":[30941021,156],"1AoFmwIpSVb6Je3IkERSPYENShDPShruH":[56426329,247],"1D_XQglcW1XTahJcxXbyyjsVI7chzRVwk":[38547334,180],"12Hi3x7-_Uw6SIxGkFwbdgn5t0L17XyUV":[60777800,257],"1wxa5PQwAJ6m3Un3nNj4PZAqjJAqy2dxJ":[43418786,197],"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm":[9178445,373]};
const fail=(status,msg)=>new Response(msg,{status,headers:{"Cache-Control":"no-store","Content-Type":"text/plain; charset=utf-8","X-Content-Type-Options":"nosniff"}});
export async function onRequestGet({request}){
 const id=new URL(request.url).searchParams.get("id"),asset=Object.prototype.hasOwnProperty.call(catalog,id)?catalog[id]:null;
 if(!asset)return fail(404,"Unknown textbook");
 const size=asset[0],mime="application/pdf",range=request.headers.get("Range");
 if(!range)return fail(416,"Use bounded PDF byte ranges.");
 let expected=null;
 if(range){
  const m=/^bytes=(\d+)-(\d*)$/.exec(range);
  if(!m)return fail(416,"Invalid range");
  const start=Number(m[1]),end=m[2]?Math.min(Number(m[2]),size-1):size-1;
  if(start>=size||end<start||end-start+1>4194304)return fail(416,"Invalid range");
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