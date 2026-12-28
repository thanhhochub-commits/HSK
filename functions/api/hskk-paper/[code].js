/* HSKK clean question PDFs are served from same-origin static assets; original answer retrieval remains unchanged. */
const questions={"H70000":83993,"H71001":85475,"H71002":80634,"H71003":82723,"H71004":57987,"H71105":57479,"H71106":57415,"H71107":57215,"H71208":84454,"H71209":90802,"H71210":98742,"H71311":81903,"H71312":85015,"H71416":80688,"H71519":367213,"H80000":132577,"H81001":135976,"H81002":130252,"H81003":133363,"H81004":108185,"H81105":108131,"H81106":104963,"H81107":85370,"H81208":874342,"H81209":668618,"H81210":815778,"H81311":126066,"H81312":127611,"H81416":131051,"H90000":187665,"H91001":186649,"H91002":180109,"H91003":175674,"H91004":75795,"H91105":76668,"H91106":75335,"H91107":75021,"H91311":165737,"H91312":162374,"H91416":161038};
const answers={"H71002":["1B-EMvBE6menjG8wi4i98WbodtVRYT7iN",124153],"H71004":["1vWMXZdUAzzKJ1iFHGRmZMoirygxAFBfg",45663],"H71105":["1bS8J7zk-0UBlUh7txNFSaCZIxNz8kwb3",45170],"H71106":["1v9-RuQ81MW40s6YtYZGA5OscopZjoA67",45276],"H71107":["1HZv1kb2C_K3qnEQtAGioQfzvoocAJHrA",46891],"H71208":["1tfFONM_ADTJJ5cwBk9DNjCjhCVQPF0ok",98443],"H71209":["1n7UiS4URVUh66TXasJvV6in3IP3kKwxH",97684],"H71210":["1Ang4QAYCA7t_uaUaMWuHXk04T0F5p3Mu",96893],"H71311":["1Gh1081xABGG5lVPhJlwvpAF9J3aOP8bp",92498],"H71416":["1U18C3lJTQf2E-SlloyShGw6Z8Pk3VcLn",127734],"H71519":["14LogoQcQBnb2iML9od_sgudwxiDt-_YG",125797],"H81002":["122Mj78VOdC5h9DpPN1IZsjcNyDOchLvz",106990],"H81004":["1wxptopRdjNwq0peczCEfC4-NsfVioC7L",32445],"H81105":["1mLjKwtnHkBT_oU8eGsGWBfzkB8RHYY_d",32151],"H81106":["1EnB5yY_Wiv399ApKKzEEIAG_sZz8bxPm",32073],"H81107":["1JmJcEFJH-HpeUYIqxa_0H0BzxtM_nxfy",32011],"H81416":["1qGa6YSW6QBeO1CL5v-VfXXZ-13XBOOxJ",107130],"H91002":["1OZtgwsU5N9tcmbssxfnLoOpRseOnN13V",122258],"H91004":["1gaiu789bOmvaaiGXGMlvKZZWNKKaHEZD",46887],"H91105":["1DU-_2fj3YTCKFTvVdyQqCl5js7lBdbxM",48000],"H91106":["1od9BwNEKGoPRTk-LsJFraNZ3S_tqPBUS",50509],"H91107":["15x9TPiK7kCgU_dfOX1SP3_7K-VAGIS0-",49951],"H91416":["1Slyyi-NonNECSrsjQ0M59kG75ZySHDEw",126079]};
const fail=(status,msg)=>new Response(msg,{status,headers:{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
export async function onRequestGet({request,params,env}){
 const code=String(params.code),kind=new URL(request.url).searchParams.get("kind")||"question";
 if(!["question","answer"].includes(kind)||!Object.hasOwn(questions,code))return fail(404,"Unavailable");
 if(kind==="question"){
  try{
   const url=new URL("/hskk-papers-clean/"+code+".pdf",request.url);
   const r=await env.ASSETS.fetch(new Request(url,{method:"GET"}));
   if(!r.ok)return fail(503,"Document currently unavailable");
   const bytes=new Uint8Array(await r.arrayBuffer());
   if(bytes.length!==questions[code]||String.fromCharCode(...bytes.subarray(0,5))!=="%PDF-")return fail(503,"Invalid document");
   return new Response(bytes,{headers:{"Content-Type":"application/pdf","Content-Length":String(bytes.length),"Content-Disposition":"inline","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
  }catch(e){return fail(503,"Document currently unavailable");}
 }
 const item=answers[code];if(!item)return fail(404,"Unavailable");
 const [id,size]=item;
 if(!Number.isSafeInteger(size)||size<5||size>2*1024*1024)return fail(503,"Invalid document size");
 const urls=["https://drive.usercontent.google.com/download?id="+id+"&export=download&confirm=t","https://drive.google.com/uc?export=download&confirm=t&id="+id];
 for(const url of urls){
  try{
   const r=await fetch(url,{headers:{"Accept":"application/pdf,application/octet-stream","Accept-Encoding":"identity"},redirect:"follow",signal:AbortSignal.timeout(30000)});
   const host=new URL(r.url).hostname,ct=(r.headers.get("content-type")||"").toLowerCase(),len=r.headers.get("content-length");
   if(r.status!==200||!r.body||!(host==="drive.google.com"||host==="drive.usercontent.google.com"||host.endsWith(".googleusercontent.com"))||!(ct.includes("application/pdf")||ct.includes("application/octet-stream"))||(len!==null&&Number(len)!==size)){if(r.body)await r.body.cancel();continue;}
   const reader=r.body.getReader(),bytes=new Uint8Array(size);let pos=0,overflow=false;
   try{for(;;){const {value,done}=await reader.read();if(done)break;if(pos+value.byteLength>size){overflow=true;await reader.cancel();break;}bytes.set(value,pos);pos+=value.byteLength;}}finally{reader.releaseLock();}
   if(overflow||pos!==size||String.fromCharCode(...bytes.subarray(0,5))!=="%PDF-")continue;
   return new Response(bytes,{headers:{"Content-Type":"application/pdf","Content-Length":String(size),"Content-Disposition":"inline","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
  }catch(e){}
 }
 return fail(503,"Document currently unavailable");
}
