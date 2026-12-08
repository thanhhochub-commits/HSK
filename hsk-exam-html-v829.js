/* Native HTML exam content: verified structure, same-origin authorized assets, no PDF fallback. */
(function(){
"use strict";
const mem=new Map(),pending=new Map();
const validCode=c=>/^H(?:[1-6]\d{4}|79-0[1-5])$/.test(c);
const specFor=c=>window.HSKA4Papers?.papers[c];
const textOK=s=>typeof s==="string"&&s.length>0&&s.length<=30000;
const imageOK=s=>typeof s==="string"&&s.length<=6000000&&/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s);
function optionOK(item){if(textOK(item))return true;return !!item&&typeof item==="object"&&textOK(item.label)&&item.label.length<=20&&Array.isArray(item.blocks)&&item.blocks.length>0&&item.blocks.length<=50&&item.blocks.every(b=>b&&((b.type==="image"&&imageOK(b.src)&&textOK(b.alt))||(b.type==="paragraph"&&textOK(b.text))||(b.type==="ruby"&&textOK(b.text)&&textOK(b.pinyin))));}

// Native text, individually cropped figures and vector rules retain original page coordinates.
const finite=(n,min,max)=>typeof n==="number"&&Number.isFinite(n)&&n>=min&&n<=max;
const hex=c=>typeof c==="string"&&/^#[0-9a-f]{6}$/i.test(c);
function layoutOK(b){
 if(!finite(b.width,100,2400)||!finite(b.height,100,3400)||!Array.isArray(b.items)||!b.items.length||b.items.length>10000)return false;
 const xy=(a,len)=>Array.isArray(a)&&a.length===len&&a.every((n,i)=>finite(n,-100,(i%2?b.height:b.width)+100));
 const box=a=>xy(a,4)&&a[2]>a[0]&&a[3]>a[1];
 return b.items.some(i=>i?.kind==="text")&&b.items.every(i=>{
  if(!i||typeof i!=="object")return false;
  if(i.kind==="text")return textOK(i.text)&&xy(i.origin,2)&&finite(i.size,1,180)&&finite(i.angle,-360,360)&&hex(i.color)&&["serif","sans"].includes(i.family)&&(i.opacity===undefined||finite(i.opacity,0,1))&&typeof i.bold==="boolean"&&typeof i.italic==="boolean";
  if(i.kind==="image")return box(i.box)&&imageOK(i.src)&&textOK(i.alt)&&((i.box[2]-i.box[0])*(i.box[3]-i.box[1])<b.width*b.height*.70);
  if(i.kind==="rect")return box(i.box)&&(i.fill===null||hex(i.fill))&&(i.stroke===null||hex(i.stroke))&&finite(i.strokeWidth,0,20);
  if(i.kind==="line")return xy(i.xy,4)&&hex(i.stroke)&&finite(i.strokeWidth,0,20);
  return false;
 });
}
function nativeLayout(b){
 const p=node("div");p.className="exam-native-html-layout";p.style.aspectRatio=b.width+"/"+b.height;p.style.position="relative";p.style.containerType="inline-size";p.style.width="100%";p.style.background="#fff";
 const pct=(v,d)=>100*v/d+"%";const cw=v=>100*v/b.width+"cqw";
 const position=(e,x,y)=>{e.style.position="absolute";e.style.left=pct(x,b.width);e.style.top=pct(y,b.height);};
 const box=(e,a)=>{position(e,a[0],a[1]);e.style.width=pct(a[2]-a[0],b.width);e.style.height=pct(a[3]-a[1],b.height);};
 for(const i of b.items){
  let e;
  if(i.kind==="text"){e=node("span",i.text);position(e,...i.origin);Object.assign(e.style,{display:"block",fontSize:cw(i.size),lineHeight:"1",whiteSpace:"pre",overflowWrap:"normal",color:i.color,opacity:i.opacity??1,fontFamily:i.family==="serif"?' "Noto Serif CJK SC","SimSun","Songti SC","Times New Roman",serif':' "Noto Sans CJK SC","Microsoft YaHei",Arial,sans-serif',fontWeight:i.bold?"700":"400",fontStyle:i.italic?"italic":"normal",transformOrigin:"0 0",transform:"rotate("+i.angle+"deg) translateY(-0.8em)"});}
  else if(i.kind==="image"){e=node("img");e.src=i.src;e.alt=i.alt;e.decoding="async";box(e,i.box);Object.assign(e.style,{objectFit:"fill",maxWidth:"none",display:"block"});}
  else if(i.kind==="rect"){e=node("div");e.setAttribute("aria-hidden","true");box(e,i.box);e.style.boxSizing="border-box";e.style.background=i.fill||"transparent";if(i.stroke)e.style.border=cw(i.strokeWidth)+" solid "+i.stroke;}
  else{e=node("div");e.setAttribute("aria-hidden","true");const [x,y,X,Y]=i.xy;position(e,x,y);Object.assign(e.style,{width:cw(Math.hypot(X-x,Y-y)),height:cw(i.strokeWidth),background:i.stroke,transformOrigin:"0 0",transform:"rotate("+Math.atan2(Y-y,X-x)+"rad)"});}
  p.append(e);
 }
 return p;
}

function validate(p,code){
 const spec=specFor(code);
 if(!validCode(code)||!spec||p?.format!=="hsk-html-v1"||p.code!==code||!textOK(p.source)||!Array.isArray(p.pages)||p.pages.length!==spec.count)throw Error("Gói HTML không đúng mã đề hoặc thiếu trang.");
 for(let i=0;i<p.pages.length;i++){
  const page=p.pages[i];
  if(page?.sourcePage!==spec.first+i||!Array.isArray(page.blocks)||!page.blocks.length||page.blocks.length>1000)throw Error("Thiếu nội dung hoặc sai thứ tự trang.");
  for(const b of page.blocks){
   if(!b||!["heading","paragraph","question","options","image","ruby","layout"].includes(b.type))throw Error("Khối nội dung không hợp lệ.");
   if(b.type==="layout"){if(!layoutOK(b))throw Error("Bố cục HTML không hợp lệ.");}
   else if(b.type==="image"){if(!imageOK(b.src)||!textOK(b.alt))throw Error("Ảnh không hợp lệ.");}
   else if(b.type==="options"){if(!Array.isArray(b.items)||!b.items.length||b.items.length>12||!b.items.every(optionOK))throw Error("Phương án không hợp lệ.");}
   else if(b.type==="ruby"){if(!textOK(b.text)||!textOK(b.pinyin))throw Error("Phiên âm không hợp lệ.");}
   else if(!textOK(b.text))throw Error("Thiếu văn bản.");
  }
 }
 return p;
}
function db(){return new Promise((resolve,reject)=>{const q=indexedDB.open("hsk-html-library",1);q.onupgradeneeded=()=>q.result.createObjectStore("papers");q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});}
async function store(p){const d=await db();try{await new Promise((res,rej)=>{const t=d.transaction("papers","readwrite");t.objectStore("papers").put(p,p.code);t.oncomplete=res;t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error);});}finally{d.close();}}
async function restore(code){const d=await db();try{return await new Promise((res,rej)=>{const q=d.transaction("papers","readonly").objectStore("papers").get(code);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error);});}finally{d.close();}}
async function load(file,code){if(!file||file.size>32*1024*1024)throw Error("Gói nội dung quá lớn.");const raw=JSON.parse(await file.text()),p=validate(raw,code||raw.code);await store(p);mem.set(p.code,p);return p;}
async function localCodes(){const d=await db();try{return await new Promise((res,rej)=>{const q=d.transaction("papers","readonly").objectStore("papers").getAllKeys();q.onsuccess=()=>res(q.result.filter(validCode));q.onerror=()=>rej(q.error);});}finally{d.close();}}
async function removeLocal(code){if(!validCode(code))throw Error("Mã đề không hợp lệ.");const d=await db();try{await new Promise((res,rej)=>{const t=d.transaction("papers","readwrite");t.objectStore("papers").delete(code);t.oncomplete=res;t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error);});mem.delete(code);}finally{d.close();}}
async function publicCodes(){try{const r=await fetch(new URL("exam-content/approved.json",document.baseURI),{cache:"no-cache",signal:AbortSignal.timeout(5000)});if(!r.ok)return [];const a=await r.json();return Array.isArray(a)?a.map(x=>x.code).filter(validCode):[];}catch{return [];}}
async function get(code){if(!validCode(code))return null;if(mem.has(code))return mem.get(code);if(pending.has(code))return pending.get(code);const job=(async()=>{try{const saved=await restore(code);if(saved){const p=validate(saved,code);mem.set(code,p);return p;}}catch(e){}try{const r=await fetch(new URL("exam-content/"+code+".json",document.baseURI),{signal:AbortSignal.timeout(10000)});if(!r.ok||!r.headers.get("content-type")?.includes("json"))return null;const p=validate(await r["json"](),code);mem.set(code,p);return p;}catch(e){return null;}})().finally(()=>pending.delete(code));pending.set(code,job);return job;}
function node(tag,value){const e=document.createElement(tag);if(value!==undefined)e.textContent=value;return e;}
function imageNode(b){const figure=node("figure"),img=node("img");img.src=b.src;img.alt=b.alt;img.decoding="async";img.style.maxWidth="100%";img.style.height="auto";figure.append(img);return figure;}
function rubyNode(b){const p=node("p"),r=node("ruby",b.text);r.append(node("rt",b.pinyin));p.append(r);return p;}
function render(pack,n){const page=pack.pages[n-specFor(pack.code).first];if(!page||page.sourcePage!==n)throw Error("Trang ngoài phạm vi.");const a=node("article");a.className="exam-html-page";a.lang="zh-Hans";for(const b of page.blocks){let e;if(b.type==="layout"){a.classList.add("has-native-layout");a.style.padding="0";e=nativeLayout(b);}else if(b.type==="image"){e=imageNode(b);}else if(b.type==="options"){e=node("ol");e.type="A";for(const item of b.items){if(typeof item==="string"){e.append(node("li",item));continue;}const li=node("li");li.style.listStyle="none";const label=node("span",item.label);label.style.fontWeight="600";li.append(label);for(const part of item.blocks){li.append(part.type==="image"?imageNode(part):part.type==="ruby"?rubyNode(part):node("p",part.text));}e.append(li);}}else if(b.type==="ruby"){e=rubyNode(b);}else{e=node(b.type==="heading"?"h3":"p",b.text);e.style.whiteSpace="pre-wrap";if(b.type==="question")e.className="exam-html-question";}a.append(e);}const credit=node("footer",pack.source);credit.lang="vi";a.append(credit);return a;}
window.HSKExamHTML=Object.freeze({load,get,render,validate,localCodes,publicCodes,removeLocal,has:code=>mem.has(code)});
})();