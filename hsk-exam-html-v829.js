/* Native HTML exam content: verified structure, same-origin authorized assets, no PDF fallback. */
(function(){
"use strict";
const mem=new Map(),pending=new Map();
const validCode=c=>/^H(?:[1-6]\d{4}|79-0[1-5])$/.test(c);
const specFor=c=>window.HSKA4Papers?.papers[c];
const textOK=s=>typeof s==="string"&&s.length>0&&s.length<=30000;
const imageOK=s=>typeof s==="string"&&s.length<=6000000&&/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s);
function optionOK(item){if(textOK(item))return true;return !!item&&typeof item==="object"&&textOK(item.label)&&item.label.length<=20&&Array.isArray(item.blocks)&&item.blocks.length>0&&item.blocks.length<=50&&item.blocks.every(b=>b&&((b.type==="image"&&imageOK(b.src)&&textOK(b.alt))||(b.type==="paragraph"&&textOK(b.text))||(b.type==="ruby"&&textOK(b.text)&&textOK(b.pinyin))));}
function validate(p,code){
 const spec=specFor(code);
 if(!validCode(code)||!spec||p?.format!=="hsk-html-v1"||p.code!==code||!textOK(p.source)||!Array.isArray(p.pages)||p.pages.length!==spec.count)throw Error("Gói HTML không đúng mã đề hoặc thiếu trang.");
 for(let i=0;i<p.pages.length;i++){
  const page=p.pages[i];
  if(page?.sourcePage!==spec.first+i||!Array.isArray(page.blocks)||!page.blocks.length||page.blocks.length>1000)throw Error("Thiếu nội dung hoặc sai thứ tự trang.");
  for(const b of page.blocks){
   if(!b||!["heading","paragraph","question","options","image","ruby"].includes(b.type))throw Error("Khối nội dung không hợp lệ.");
   if(b.type==="image"){if(!imageOK(b.src)||!textOK(b.alt))throw Error("Ảnh không hợp lệ.");}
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
async function load(file,code){if(!file||file.size>32*1024*1024)throw Error("Gói nội dung quá lớn.");const p=validate(JSON.parse(await file.text()),code);await store(p);mem.set(code,p);return p;}
async function get(code){if(!validCode(code))return null;if(mem.has(code))return mem.get(code);if(pending.has(code))return pending.get(code);const job=(async()=>{try{const saved=await restore(code);if(saved){const p=validate(saved,code);mem.set(code,p);return p;}}catch(e){}try{const r=await fetch(new URL("exam-content/"+code+".json",document.baseURI),{signal:AbortSignal.timeout(10000)});if(!r.ok||!r.headers.get("content-type")?.includes("json"))return null;const p=validate(await r["json"](),code);mem.set(code,p);return p;}catch(e){return null;}})().finally(()=>pending.delete(code));pending.set(code,job);return job;}
function node(tag,value){const e=document.createElement(tag);if(value!==undefined)e.textContent=value;return e;}
function imageNode(b){const figure=node("figure"),img=node("img");img.src=b.src;img.alt=b.alt;img.decoding="async";img.style.maxWidth="100%";img.style.height="auto";figure.append(img);return figure;}
function rubyNode(b){const p=node("p"),r=node("ruby",b.text);r.append(node("rt",b.pinyin));p.append(r);return p;}
function render(pack,n){const page=pack.pages[n-specFor(pack.code).first];if(!page||page.sourcePage!==n)throw Error("Trang ngoài phạm vi.");const a=node("article");a.className="exam-html-page";a.lang="zh-Hans";for(const b of page.blocks){let e;if(b.type==="image"){e=imageNode(b);}else if(b.type==="options"){e=node("ol");e.type="A";for(const item of b.items){if(typeof item==="string"){e.append(node("li",item));continue;}const li=node("li");li.style.listStyle="none";const label=node("span",item.label);label.style.fontWeight="600";li.append(label);for(const part of item.blocks){li.append(part.type==="image"?imageNode(part):part.type==="ruby"?rubyNode(part):node("p",part.text));}e.append(li);}}else if(b.type==="ruby"){e=rubyNode(b);}else{e=node(b.type==="heading"?"h3":"p",b.text);e.style.whiteSpace="pre-wrap";if(b.type==="question")e.className="exam-html-question";}a.append(e);}const credit=node("footer",pack.source);credit.lang="vi";a.append(credit);return a;}
window.HSKExamHTML=Object.freeze({load,get,render,validate,has:code=>mem.has(code)});
})();