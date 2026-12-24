/* Grounded writing source loader. The text of each writing section ships inside the
 * server bundle; full exam packs are never published. See tools/build-writing-data.mjs. */
import {writingData} from "./hsk-writing-data.js";
const mime={png:"image/png",jpg:"image/jpeg",webp:"image/webp"};
async function picture(env,request,name){
 try{
  const type=mime[name.split(".").pop()],r=await env.ASSETS.fetch(new Request(new URL("/writing-media/"+name,request.url)));
  // Pages answers unknown paths with index.html, so check the type as well as the status.
  if(!r.ok||!(r.headers.get("content-type")||"").startsWith(type))return null;
  const bytes=new Uint8Array(await r.arrayBuffer());let s="";for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return "data:"+type+";base64,"+btoa(s);
 }catch{return null;}
}
export async function loadWriting(env,request,code,level,numbers){
 if(!Object.hasOwn(writingData,code)||!code.startsWith("H"+level))return {};
 const out={};
 for(const n of numbers){
  const spec=writingData[code][n];if(!spec)continue;
  if(!spec.image){out[n]=spec;continue;}
  // A picture question without its picture stays ungraded rather than guessed.
  const image=env.ASSETS?.fetch?await picture(env,request,spec.image):null;
  if(image)out[n]={...spec,image};
 }
 return out;
}
