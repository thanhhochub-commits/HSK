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
// Readable web flow: source spans remain text; only existing individual
// figures and meaningful diagram/table rules retain local coordinates.
const approxWidth=i=>Array.from(i.text).reduce((n,c)=>n+(/[\u0000-\u007f]/.test(c)?0.55:1),0)*i.size;
const sourceCredit=i=>i.kind==="text"&&Math.abs(i.angle)>1&&(/(?:https?:|www\.|[\w-]+\.(?:com|net|org|cn|vn))/i.test(i.text)||i.opacity<0.3);
function nativeLayout(b){
 const root=node("div");root.className="exam-web-content-flow";
 const credits=b.items.filter(sourceCredit),items=b.items.filter(i=>!sourceCredit(i));
 const font=(e,i,relative)=>Object.assign(e.style,{color:i.color,opacity:i.opacity??1,fontWeight:i.bold?"700":"400",fontStyle:i.italic?"italic":"normal",fontSize:relative});
 const textOnly=items.every(i=>i.kind==="text"&&Math.abs(i.angle)<1);
 if(textOnly){
  const rows=[];
  for(const i of items){
   const last=rows.at(-1);
   // Keep extraction order for multi-column questions. Start a new line
   // whenever the baseline changes or the x coordinate resets.
   if(last&&Math.abs(i.origin[1]-last.y)<=Math.max(2,i.size*.24)&&i.origin[0]>=last.items.at(-1).origin[0]-1){last.items.push(i);}
   else rows.push({y:i.origin[1],items:[i]});
  }
  const footerRows=[];
  let prev=null;
  for(const row of rows){
   const value=row.items.map(i=>i.text).join("");
   if(row.y>b.height*.92&&/^\s*(?:H(?:[1-6]\d{4}|79-0[1-5])\s*[-–]\s*)?\d{1,3}\s*$/i.test(value)){footerRows.push(value);continue;}
   const size=Math.max(...row.items.map(i=>i.size));
   const heading=size>=18&&value.trim().length<35||/^\s*第[一二三四五六七八九十]+部分\s*$/.test(value);
   const q=/^\s*\d{1,3}\s*[.．、]/.test(value);
   const line=node(heading?"h3":"p");line.className="exam-flow-line"+(q?" exam-flow-question":"");
   Object.assign(line.style,{margin:q?"1em 0 .25em":heading?".8em 0 .6em":prev&&row.y-prev.y>size*2.3?".75em 0 .2em":".16em 0",lineHeight:"1.75",whiteSpace:"pre-wrap",overflowWrap:"anywhere"});
   if(heading)line.style.fontWeight="700";
   let previous=null;
   for(const i of row.items){
    const e=node("span",i.text);
    font(e,i,heading?"1em":Math.max(.9,Math.min(1.18,i.size/12))+"em");
    if(previous){const gap=i.origin[0]-previous.origin[0]-approxWidth(previous);if(gap>i.size*.3)e.style.marginInlineStart=Math.min(1.25,gap/i.size*.5)+"em";}
    line.append(e);previous=i;
   }
   root.append(line);prev=row;
  }
  for(const value of footerRows){const f=node("small",value);f.className="exam-flow-source";Object.assign(f.style,{display:"block",marginTop:"1em",color:"#666"});root.append(f);}
 }else{
  // Group intersecting visual elements so labels, sliced illustrations,
  // answer blanks and tables never become detached from one another.
  const bounds=i=>i.kind==="text"?[i.origin[0],i.origin[1]-i.size,i.origin[0]+approxWidth(i),i.origin[1]+i.size*.3]:i.kind==="line"?[Math.min(i.xy[0],i.xy[2]),Math.min(i.xy[1],i.xy[3]),Math.max(i.xy[0],i.xy[2]),Math.max(i.xy[1],i.xy[3])]:i.box;
  const entries=items.map((i,index)=>({i,index,b:bounds(i)})).sort((a,c)=>a.b[1]-c.b[1]||a.index-c.index);
  const groups=[];
  for(const e of entries){const g=groups.at(-1);if(g&&e.b[1]<=g.bottom+12){g.entries.push(e);g.bottom=Math.max(g.bottom,e.b[3]);}else groups.push({top:e.b[1],bottom:e.b[3],entries:[e]});}
  for(const g of groups){
   if(g.entries.every(e=>e.i.kind==="image")){
    for(const {i} of g.entries.sort((a,c)=>a.b[0]-c.b[0]||a.index-c.index)){const f=imageNode({src:i.src,alt:i.alt});f.className="exam-flow-image";root.append(f);}
    continue;
   }
   if(g.entries.every(e=>e.i.kind==="text"&&Math.abs(e.i.angle)<1)){
    root.append(nativeLayout({...b,items:g.entries.sort((a,c)=>a.index-c.index).map(e=>e.i)}));continue;
   }
   const x0=Math.max(-100,Math.min(...g.entries.map(e=>e.b[0]))-8);
   const x1=Math.min(b.width+100,Math.max(...g.entries.map(e=>e.b[2]),x0+60)+12);
   const y0=g.top-5,y1=Math.max(g.bottom+5,y0+16),w=Math.max(60,x1-x0),h=y1-y0;
   const wrap=node("div");wrap.className="exam-flow-figure-scroll";Object.assign(wrap.style,{overflowX:"auto",margin:".25em 0 .6em",maxWidth:"100%"});
   const p=node("div");p.className="exam-native-html-layout exam-flow-figure";Object.assign(p.style,{aspectRatio:w+"/"+h,position:"relative",containerType:"inline-size",width:"100%",minWidth:(w*1.30/16)+"em",background:"#fff"});
   // Avoid magnifying short labels to the width of an entire viewport.
   p.style.width="min(100%, "+(w*1.65/16)+"em)";
   const pct=(v,d)=>100*v/d+"%",cw=v=>100*v/w+"cqw";
   const position=(e,x,y)=>{e.style.position="absolute";e.style.left=pct(x-x0,w);e.style.top=pct(y-y0,h);};
   const box=(e,a)=>{position(e,a[0],a[1]);e.style.width=pct(a[2]-a[0],w);e.style.height=pct(a[3]-a[1],h);};
   for(const {i} of g.entries.sort((a,c)=>a.index-c.index)){
    let e;
    if(i.kind==="text"){e=node("span",i.text);position(e,...i.origin);font(e,i,cw(i.size));Object.assign(e.style,{display:"block",lineHeight:"1",whiteSpace:"pre",overflowWrap:"normal",fontFamily:i.family==="serif"?'"Noto Serif CJK SC","SimSun","Songti SC",serif':'"Noto Sans SC","Microsoft YaHei",Arial,sans-serif',transformOrigin:"0 0",transform:"rotate("+i.angle+"deg) translateY(-0.8em)"});}
    else if(i.kind==="image"){e=node("img");e.src=i.src;e.alt=i.alt;e.decoding="async";box(e,i.box);Object.assign(e.style,{objectFit:"fill",maxWidth:"none",display:"block"});}
    else if(i.kind==="rect"){e=node("div");e.setAttribute("aria-hidden","true");box(e,i.box);e.style.boxSizing="border-box";e.style.background=i.fill||"transparent";if(i.stroke)e.style.border=cw(i.strokeWidth)+" solid "+i.stroke;}
    else{e=node("div");e.setAttribute("aria-hidden","true");const [x,y,X,Y]=i.xy;position(e,x,y);Object.assign(e.style,{width:cw(Math.hypot(X-x,Y-y)),height:cw(i.strokeWidth),background:i.stroke,transformOrigin:"0 0",transform:"rotate("+Math.atan2(Y-y,X-x)+"rad)"});}
    p.append(e);
   }
   wrap.append(p);root.append(wrap);
  }
 }
 for(const i of credits){const f=node("small",i.text);f.className="exam-flow-source";Object.assign(f.style,{display:"block",marginTop:".5em",color:"#666",overflowWrap:"anywhere"});root.append(f);}
 return root;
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
async function get(code){if(!validCode(code))return null;if(mem.has(code))return mem.get(code);if(pending.has(code))return pending.get(code);const job=(async()=>{try{const saved=await restore(code);if(saved){const p=validate(saved,code);mem.set(code,p);return p;}}catch(e){}try{const r=await fetch(new URL("exam-content/"+code+".json",document.baseURI),{cache:"no-cache",signal:AbortSignal.timeout(10000)});if(!r.ok||!r.headers.get("content-type")?.includes("json"))return null;const p=validate(await r["json"](),code);mem.set(code,p);return p;}catch(e){return null;}})().finally(()=>pending.delete(code));pending.set(code,job);return job;}
function node(tag,value){const e=document.createElement(tag);if(value!==undefined)e.textContent=value;return e;}
function imageNode(b){const figure=node("figure"),img=node("img");img.src=b.src;img.alt=b.alt;img.decoding="async";img.style.maxWidth="100%";img.style.height="auto";figure.append(img);return figure;}
function rubyNode(b){const p=node("p"),r=node("ruby",b.text);r.append(node("rt",b.pinyin));p.append(r);return p;}
function render(pack,n){const page=pack.pages[n-specFor(pack.code).first];if(!page||page.sourcePage!==n)throw Error("Trang ngoài phạm vi.");const a=node("article");a.className="exam-html-page";a.lang="zh-Hans";for(const b of page.blocks){let e;if(b.type==="layout"){a.classList.add("has-native-layout","has-web-flow");e=nativeLayout(b);}else if(b.type==="image"){e=imageNode(b);}else if(b.type==="options"){e=node("ol");e.type="A";for(const item of b.items){if(typeof item==="string"){e.append(node("li",item));continue;}const li=node("li");li.style.listStyle="none";const label=node("span",item.label);label.style.fontWeight="600";li.append(label);for(const part of item.blocks){li.append(part.type==="image"?imageNode(part):part.type==="ruby"?rubyNode(part):node("p",part.text));}e.append(li);}}else if(b.type==="ruby"){e=rubyNode(b);}else{e=node(b.type==="heading"?"h3":"p",b.text);e.style.whiteSpace="pre-wrap";if(b.type==="question")e.className="exam-html-question";}a.append(e);}const credit=node("footer",pack.source);credit.lang="vi";a.append(credit);return a;}
// Select original text spans and individual figures using the existing verified
// question coordinates; never rasterize the source question or its page.
function region(pack,r){
 if(!Array.isArray(r)||r.length!==5||!r.every(Number.isFinite))return null;
 const [n,x,y,R,B]=r,page=pack.pages[n-specFor(pack.code).first];
 if(!page||page.sourcePage!==n||R<=x||B<=y)return null;
 const out=node("div");out.className="exam-question-region";out.lang="zh-Hans";
 for(const b of page.blocks){
  if(b.type!=="layout")continue;
  // The existing map is measured against a 595 x 842 source page.
  const sx=b.width/595,sy=b.height/842,l=x*sx,t=y*sy,right=R*sx,bottom=B*sy;
  const inside=(X,Y)=>X>=l-1&&X<=right+1&&Y>=t-1&&Y<=bottom+1;
  const selected=b.items.filter(i=>{
   if(sourceCredit(i))return false;
   if(i.kind==="text")return inside(i.origin[0],i.origin[1]-i.size*.35);
   if(i.kind==="image"){
    const [a,c,d,e]=i.box,area=(d-a)*(e-c);
    const overlap=Math.max(0,Math.min(right,d)-Math.max(l,a))*Math.max(0,Math.min(bottom,e)-Math.max(t,c));
    return area>0&&overlap/area>=.55;
   }
   if(i.kind==="rect")return inside(i.box[0],i.box[1])&&inside(i.box[2],i.box[3]);
   if(i.kind==="line")return inside(i.xy[0],i.xy[1])&&inside(i.xy[2],i.xy[3]);
   return false;
  });
  if(selected.some(i=>i.kind==="text"||i.kind==="image"))out.append(nativeLayout({...b,items:selected}));
 }
 return out.childElementCount?out:null;
}
// Display the verified source range as one responsive content group, not a paper viewer.
function questionNumber(s){
 const m=String(s||"").trim().match(/^(?:第\s*(\d{1,3})\s*题(?!\s*[-—至])|(\d{1,3})\s*[.．、)）])/);
 return m?Number(m[1]||m[2]):null;
}
function renderGroup(pack,first,last,q){
 const spec=specFor(pack.code);
 if(!Number.isInteger(first)||!Number.isInteger(last)||first<spec.first||last>spec.last||last<first)throw Error("Phạm vi nội dung nhóm không hợp lệ.");
 const group=node("div");group.className="exam-content-group";group.lang="zh-Hans";
 for(let n=first;n<=last;n++){
  const a=render(pack,n);
  a.classList.add("exam-group-fragment");
  a.querySelectorAll("footer").forEach(x=>x.remove());
  a.querySelectorAll(".exam-flow-source").forEach(x=>{if(/^\s*(?:H(?:[1-6]\d{4}|79-0[1-5])\s*[-–]\s*)?\d{1,3}\s*$/i.test(x.textContent))x.remove();});
  group.append(a);
 }
 const rows=Array.from(group.querySelectorAll("p,h3"));
 const matches=rows.filter(e=>questionNumber(e.textContent)===q);
 if(matches.length===1){matches[0].classList.add("exam-current-source-line");matches[0].setAttribute("aria-current","true");}
 const credit=node("small",pack.source);credit.className="exam-question-credit";credit.lang="vi";group.append(credit);
 return group;
}
// Only promote choices to buttons when their labels and order are unambiguous.
function choiceTexts(container,q,labels){
 if(!Array.isArray(labels)||labels.length<3||!labels.every((x,i)=>x===String.fromCharCode(65+i)))return null;
 const rows=Array.from(container.querySelectorAll("p,h3")).filter(x=>!x.closest(".exam-flow-figure"));
 const anchors=rows.map((x,i)=>questionNumber(x.textContent)===q?i:-1).filter(i=>i>=0);
 if(anchors.length!==1)return null;
 const start=anchors[0],result=[];
 for(let i=start;i<rows.length;i++){
  let line=rows[i].textContent.trim();
  if(i>start&&questionNumber(line)!==null)break;
  if(i===start)line=line.replace(/^(?:第\s*\d{1,3}\s*题|\d{1,3}\s*[.．、)）])\s*/,"");
  const m=line.match(/^([A-G])(?:[.．、:：)\s]+|(?=[\u3400-\u9fff]))(.+)$/u);
  if(!m){if(result.length&&result.length<labels.length)return null;continue;}
  if(m[1]!==labels[result.length]||/[ \u3000][A-G][.．、:：)]/.test(m[2]))return null;
  result.push(m[2].trim());
 }
 return result.length===labels.length?result:null;
}
window.HSKExamHTML=Object.freeze({load,get,render,region,renderGroup,choiceTexts,validate,localCodes,publicCodes,removeLocal,has:code=>mem.has(code)});
})();