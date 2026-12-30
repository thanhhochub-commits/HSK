/* Anonymous access to existing authorized Drive audio only; no sharing changes or owner credentials. */
const assets={"H70000":["1Ezylp0TEJRDubpDRjtvTtAjbejefc5is",20191234],"H71001":["1nknDPcv9s5q7ag-sG2dkSlNKRzxLAKFW",18704885],"H71002":["14NouJnP2b77Ya5D3ZqAj4BRVlgXCWs1F",18417371],"H71003":["1ECrpv9rSEnN2SwHqS7r3KULjlTXo7v72",16870130],"H71004":["1unFDNyciFMMB1rRxL1Nb1ZlLILPJwF7h",19744435],"H71105":["1j8Z9R8-lJMfoBDAZd0FNru4cNl1mrtgc",19696370],"H71106":["1lWUKQZtv2iwJ1eNPVAYq0crU4oVNNJM7",19760736],"H71107":["1UaCeBxfA3noksvrNGQh5QRk_wFaxuzw-",19807547],"H71208":["1rpVx3byN-HfiCef-sEOaKZTzxWolIXE6",19731853],"H71209":["1c_kdwzzRvp4Hare_npbTr13jZHd3V7Y5",20373838],"H71210":["1JUFI2p2QZ2o6G7GjY1Uzq_3gn-NzjWYJ",20248869],"H71311":["19_aB3WiC2cPbeAlGd2jbDi528_5Qx1d3",20189980],"H71312":["1X5ByogwQ9A3mGgA_i5LRW34NoXScEKWH",20230940],"H71416":["1JgC4ZF4EWMngcack0URWTTP0oxJfbruA",19462313],"H71519":["1Hk8M2Nshb4DMt3lqKijMrVb8Jij-Ytyu",19585611],"H80000":["1ifWoIOcyO8MbZue3C-FFUJ140JfqmB-h",21579694],"H81001":["1RpQGENI3Ej9VMlxAZHn4qx2WZUbvvWbv",21254522],"H81002":["1502lQz65raV7VwPW_Te-YPy2MuofdMcT",21416690],"H81003":["13vPmsPRWpKwjvo7j3bAZoFQDIy2OTX1n",21637373],"H81004":["167ZVNi0ONAPtqCItxOTLXxAzkzeMo5ix",22670568],"H81105":["11b7y0QArrqv6kXZkp1c2C1bhoe3LW3bA",22618323],"H81106":["18RZeCMGplvAs6MLJQMWyqfuDVHGHQGLN",22651342],"H81107":["1vFVDkVua5JMAC6WAv136mAGCkpFJEFon",22572347],"H81208":["1XUJQbh0Dps6A_ztq-5ANUeunttlWE9WP",22571050],"H81209":["1ieENmPrWSM1ve1vnW7Wxh7bQYczMG6wk",22619115],"H81210":["14udsw-RqgyOs0OXyr7dQDnuMVaSLSXQt",22579409],"H81416":["1BOVT87819jRJYKehnhNXfCqXeam17VOx",22505056],"H90000":["1i4Z_jXI1tsRdxeqVqgb8pgHZ8_ZQag7A",24050669],"H91001":["1qybCcexrGSCPZigBEG8u1SrUBaOJGsjX",24028935],"H91002":["1wb7e7ULcVRo-3GA9CO1HQUTFtxljAUNw",24028099],"H91003":["1X8suo2QbNrGb56C1ChKuok_lLh694-aG",26743998],"H91004":["1cS41hlotfD0KK6ANFPW5ImxKJczNYgCZ",24241258],"H91105":["1c9KpRvqMYZcoX3H-pRqX_nkJrNn6rxjo",24241258],"H91106":["1RBszSd5hSED2vdpu-Oc1zIU4w4qTna7U",24238751],"H91107":["1zCsbteAjvsWdhuyb2eHnQMmhnX5WTM4v",24250453],"H91416":["15YdcB8W-EztzChgHPwL1VA4Dyp3UB97P",24234989]};
const fail=(status,msg,headers={})=>new Response(msg,{status,headers:{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store",...headers}});
function parseRange(raw,size){
 if(!raw)return null;
 const m=/^bytes=(\d*)-(\d*)$/i.exec(raw.trim());if(!m||(!m[1]&&!m[2]))return false;
 let start,end;
 if(!m[1]){const suffix=Number(m[2]);if(!Number.isSafeInteger(suffix)||suffix<=0)return false;start=Math.max(0,size-suffix);end=size-1;}
 else{start=Number(m[1]);end=m[2]?Number(m[2]):size-1;if(!Number.isSafeInteger(end))return false;end=Math.min(end,size-1);}
 return Number.isSafeInteger(start)&&start<size&&end>=start?[start,end]:false;
}
function validSource(r){
 const host=new URL(r.url).hostname,ct=(r.headers.get("content-type")||"").toLowerCase();
 return r.ok&&r.body&&(host==="drive.google.com"||host==="drive.usercontent.google.com"||host.endsWith(".googleusercontent.com"))&&(ct.includes("audio/mpeg")||ct.includes("audio/mp3")||ct.includes("application/octet-stream"));
}
async function readExact(r,n){
 const reader=r.body.getReader(),out=new Uint8Array(n);let pos=0;
 try{for(;;){const {value,done}=await reader.read();if(done)break;if(pos+value.byteLength>n){await reader.cancel();return null;}out.set(value,pos);pos+=value.byteLength;}return pos===n?out:null;}
 finally{reader.releaseLock();}
}
function mp3(bytes){return bytes.length>=3&&((bytes[0]===73&&bytes[1]===68&&bytes[2]===51)||(bytes[0]===255&&(bytes[1]&224)===224));}
function output(body,size,range){
 const n=range?range[1]-range[0]+1:size,headers={"Content-Type":"audio/mpeg","Content-Length":String(n),"Accept-Ranges":"bytes","Cache-Control":"private, max-age=86400","X-Content-Type-Options":"nosniff"};
 if(range)headers["Content-Range"]="bytes "+range[0]+"-"+range[1]+"/"+size;
 return new Response(body,{status:range?206:200,headers});
}
export async function onRequestGet({request,params,env}){
 const code=String(params.code);
 if(["H81311","H81312","H91311","H91312"].includes(code)){
  // A static Pages response can ignore Range. Always expose seekable MP3s.
  const size=code[1]==="8"?8280288:9000288;
  const range=parseRange(request.headers.get("Range"),size);
  if(range===false)return fail(416,"Invalid range",{"Content-Range":"bytes */"+size});
  const url=new URL("/oral-audio/"+code+".mp3",request.url);
  const headers=range?{Range:"bytes="+range[0]+"-"+range[1]}:{};
  const r=await env.ASSETS.fetch(new Request(url,{headers}));
  if(range&&r.status===206&&r.headers.get("content-range")==="bytes "+range[0]+"-"+range[1]+"/"+size)return output(r.body,size,range);
  if(r.status!==200||Number(r.headers.get("Content-Length"))!==size){await r.body?.cancel();return fail(503,"Missing recording");}
  if(!range||range[0]===0&&range[1]===size-1)return output(r.body,size,range);
  const bytes=new Uint8Array(await r.arrayBuffer());
  return output(bytes.subarray(range[0],range[1]+1),size,range);
 }
 if(!Object.prototype.hasOwnProperty.call(assets,code))return fail(404,"Audio unavailable");
 const [id,size]=assets[code],range=parseRange(request.headers.get("Range"),size);
 if(range===false)return fail(416,"Invalid range",{"Content-Range":"bytes */"+size,"Accept-Ranges":"bytes"});
 const urls=["https://drive.usercontent.google.com/download?id="+id+"&export=download&confirm=t","https://drive.google.com/uc?export=download&confirm=t&id="+id];
 for(const url of urls){
  try{
   const headers={"Accept":"audio/mpeg,application/octet-stream","Accept-Encoding":"identity"};
   if(range)headers.Range="bytes="+range[0]+"-"+range[1];
   const r=await fetch(url,{headers,redirect:"follow",signal:AbortSignal.timeout(45000)});
   if(!validSource(r)){if(r.body)await r.body.cancel();continue;}
   const declared=r.headers.get("content-length");
   if(range&&r.status===206){
    const n=range[1]-range[0]+1,cr="bytes "+range[0]+"-"+range[1]+"/"+size;
    if(r.headers.get("content-range")!==cr||(declared!==null&&Number(declared)!==n)){await r.body.cancel();continue;}
    if(declared!==null)return output(r.body,size,range);
    const bytes=await readExact(r,n);if(bytes)return output(bytes,size,range);continue;
   }
   // Drive sometimes ignores Range and returns the complete MP3.
   if(r.status===200&&(declared===null||Number(declared)===size)){
    const bytes=await readExact(r,size);
    if(bytes&&mp3(bytes))return output(range?bytes.subarray(range[0],range[1]+1):bytes,size,range);
    continue;
   }
   await r.body.cancel();
  }catch(e){/* Try alternate anonymous source; never use private credentials. */}
 }
 return fail(503,"Audio unavailable anonymously; use your authorized local MP3.");
}
