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
// Source coordinates are used only to associate content, never as CSS positions.
const approxWidth=i=>Array.from(i.text).reduce((n,c)=>n+(/[\u0000-\u007f]/.test(c)?0.55:1),0)*i.size;
const sourceCredit=i=>i.kind==="text"&&Math.abs(i.angle)>1&&(/(?:https?:|www\.|[\w-]+\.(?:com|net|org|cn|vn))/i.test(i.text)||i.opacity<0.3);
function textRows(items){
 const rows=[];
 for(const item of [...items].sort((a,b)=>a.origin[1]-b.origin[1]||a.origin[0]-b.origin[0])){
  const row=rows.at(-1);
  if(row&&Math.abs(item.origin[1]-row.y)<=Math.max(2,item.size*.25))row.items.push(item);
  else rows.push({y:item.origin[1],items:[item]});
 }
 for(const row of rows)row.items.sort((a,b)=>a.origin[0]-b.origin[0]);
 return rows;
}
function flowText(parent,items,rules){
 let previous=null,paragraph=null;
 for(const row of textRows(items)){
  const groups=[];
  for(const item of row.items){
   const cell=groups.at(-1),last=cell?.at(-1);
   if(last&&item.origin[0]-last.origin[0]-approxWidth(last)>Math.max(18,item.size*1.6)&&/^[A-G](?:\s|[.．、：:]|(?=[\u3400-\u9fff])|$)/.test(item.text.trim()))groups.push([item]);
   else if(cell)cell.push(item);
   else groups.push([item]);
  }
  for(const group of groups){
   const value=group.map(i=>i.text).join(""),trimmed=value.trim();
   const size=Math.max(...group.map(i=>i.size));
   const heading=(size>=18&&trimmed.length<35)||/^第[一二三四五六七八九十]+部分$/.test(trimmed);
   const question=/^\d{1,3}\s*[.．、)）]/.test(trimmed);
   const choice=/^[A-G](?:\s|[.．、：:]|(?=[\u3400-\u9fff])|$)/.test(trimmed);
   const pinyin=!/[\u3400-\u9fff]/.test(trimmed)&&/[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/i.test(trimmed)&&!choice;
   const newParagraph=!paragraph||heading||question||choice||pinyin||previous.pinyin||previous.heading||previous.choice||row.y-previous.y>size*1.9||group[0].origin[0]-previous.x>size*1.4||groups.length>1;
   if(newParagraph){
    paragraph=node(heading?"h3":"p");
    paragraph.className="exam-flow-line"+(question?" exam-flow-question":choice?" exam-flow-option":pinyin?" exam-flow-pinyin":"");
    parent.append(paragraph);
   }
   for(const i of group){
    const span=node("span",i.text);
    if(i.bold)span.style.fontWeight="700";
    if(i.italic)span.style.fontStyle="italic";
    const underline=rules.some(r=>r[3]-r[1]<=2&&r[2]-r[0]>=6&&r[1]>=i.origin[1]-.5&&r[1]<=i.origin[1]+i.size*.35&&r[0]<=i.origin[0]+3&&r[2]>=i.origin[0]+Math.min(approxWidth(i)*.75,8));
    if(underline){
     span.style.textDecoration="underline";
     if(/^\s*\d{1,3}\s*$/.test(i.text)){span.className="exam-flow-blank";span.setAttribute("aria-label","Chỗ trống "+i.text.trim());}
    }
    paragraph.append(span);
   }
   previous={y:row.y,x:group[0].origin[0],pinyin,heading,choice};
  }
 }
}
function flowContent(parent,items){
 let words=[],pictures=[];
 const rules=items.flatMap(i=>i.kind==="rect"?[i.box]:i.kind==="line"&&Math.abs(i.xy[1]-i.xy[3])<2?[[Math.min(i.xy[0],i.xy[2]),Math.min(i.xy[1],i.xy[3]),Math.max(i.xy[0],i.xy[2]),Math.max(i.xy[1],i.xy[3])]]:[]);
 const flushWords=()=>{if(words.length){flowText(parent,words,rules);words=[];}};
 const flushPictures=()=>{
  if(!pictures.length)return;
  const figure=node("figure");figure.className="exam-flow-image";
  for(const i of pictures){const img=node("img");img.src=i.src;img.alt=i.alt;img.decoding="async";figure.append(img);}
  if(pictures.length>1)figure.classList.add("exam-flow-image-strips");
  parent.append(figure);pictures=[];
 };
 for(const i of items){
  if(i.kind==="text"){flushPictures();words.push(i);}
  else if(i.kind==="image"){
   flushWords();
   const p=pictures.at(-1);
   if(p&&(Math.abs(i.box[0]-p.box[0])>3||Math.abs(i.box[2]-p.box[2])>3||Math.abs(i.box[1]-p.box[3])>4))flushPictures();
   pictures.push(i);
  }
 }
 flushWords();flushPictures();
}
// Recognize complete rectangular grids as HTML tables. Partial borders from
// cropped questions are left to the normal question flow.
function tableGrid(items){
 const lines=[];
 for(const i of items){
  const b=i.kind==="rect"?i.box:i.kind==="line"?[Math.min(i.xy[0],i.xy[2]),Math.min(i.xy[1],i.xy[3]),Math.max(i.xy[0],i.xy[2]),Math.max(i.xy[1],i.xy[3])]:null;
  if(!b)continue;
  const [x,y,r,t]=b,w=r-x,h=t-y;
  if(w<=2&&h>=12)lines.push({axis:"x",at:(x+r)/2,from:y,to:t});
  if(h<=2&&w>=12)lines.push({axis:"y",at:(y+t)/2,from:x,to:r});
 }
 const groups=axis=>{
  const result=[];
  for(const line of lines.filter(l=>l.axis===axis).sort((a,b)=>a.at-b.at)){
   const last=result.at(-1);
   if(last&&Math.abs(line.at-last.at)<=2)last.parts.push(line);
   else result.push({at:line.at,parts:[line]});
  }
  return result;
 };
 const xs=groups("x"),ys=groups("y");
 if(xs.length<2||ys.length<2||xs.length>12||ys.length>30)return null;
 const edges=(group,min,max)=>{
  let end=min,covered=0;
  for(const s of group.parts.sort((a,b)=>a.from-b.from)){
   const a=Math.max(min,s.from),b=Math.min(max,s.to);
   if(b>Math.max(end,a)){covered+=b-Math.max(end,a);end=b;}
  }
  return covered>=.75*(max-min);
 };
 const x0=xs[0].at,x1=xs.at(-1).at,y0=ys[0].at,y1=ys.at(-1).at;
 if(x1-x0<65||y1-y0<24||!xs.every(g=>edges(g,y0,y1))||!ys.every(g=>edges(g,x0,x1)))return null;
 const x=xs.map(g=>g.at),y=ys.map(g=>g.at);
 const cells=Array.from({length:y.length-1},()=>Array.from({length:x.length-1},()=>[]));
 const inside=new Set();
 for(const i of items){
  const p=i.kind==="text"?[i.origin[0]+Math.min(i.size/2,5),i.origin[1]-i.size*.35]:i.kind==="image"?[(i.box[0]+i.box[2])/2,(i.box[1]+i.box[3])/2]:null;
  if(!p)continue;
  const c=x.findIndex((v,j)=>j>0&&p[0]>=x[j-1]&&p[0]<v)-1;
  const r=y.findIndex((v,j)=>j>0&&p[1]>=y[j-1]&&p[1]<v)-1;
  if(c>=0&&r>=0){cells[r][c].push(i);inside.add(i);}
 }
 if(!inside.size)return null;
 return {y0,cells,inside};
}
function nativeLayout(b){
 const root=node("div");root.className="exam-web-content-flow";
 const credits=b.items.filter(sourceCredit);
 const items=b.items.filter(i=>!sourceCredit(i));
 const grid=tableGrid(items);
 if(grid){
  const outer=items.filter(i=>!grid.inside.has(i));
  const top=i=>i.kind==="text"?i.origin[1]:i.kind==="image"?i.box[1]:Infinity;
  flowContent(root,outer.filter(i=>top(i)<grid.y0));
  const wrap=node("div");wrap.className="exam-flow-table-wrap";
  const table=node("table");table.className="exam-flow-table";
  const body=node("tbody");
  for(const cells of grid.cells){
   const tr=node("tr");
   for(const content of cells){const td=node("td");flowContent(td,content);tr.append(td);}
   body.append(tr);
  }
  table.append(body);wrap.append(table);root.append(wrap);
  flowContent(root,outer.filter(i=>top(i)>=grid.y0));
 }else flowContent(root,items);
 for(const i of credits){const f=node("small",i.text);f.className="exam-flow-source";root.append(f);}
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
// Public tests use prepared question records; no IndexedDB or page geometry
// is required to display the learner's text.
const quizMem=new Map(),quizPending=new Map();
async function getQuiz(code){
 if(!/^H[1-6]\d{4}$/.test(code))return null;
 if(quizMem.has(code))return quizMem.get(code);
 if(quizPending.has(code))return quizPending.get(code);
 const work=(async()=>{
  try{
   const response=await fetch(new URL("exam-content/questions/"+code+".json",document.baseURI),{cache:"no-cache",signal:AbortSignal.timeout(15000)});
   if(!response.ok)return null;
   const pack=await response.json();
   const book=window.HSKFixedExamData?.books.find(b=>b.code===code);
   if(pack.format!=="hsk-question-web-v1"||pack.code!==code||!textOK(pack.source)||!book||!Array.isArray(pack.sections)||!Array.isArray(pack.questions)||pack.questions.length!==book.parts.reduce((a,b)=>a+b,0))return null;
   const validIds=ids=>Array.isArray(ids)&&ids.every(id=>Number.isInteger(id)&&id>=0&&id<pack.sections.length);
   if(!pack.questions.every(q=>validIds(q.prompt)&&Array.isArray(q.choices)&&q.choices.every(validIds)&&(q.prompt.length||q.choices.length)))return null;
   quizMem.set(code,pack);return pack;
  }catch{return null;}
 })().finally(()=>quizPending.delete(code));
 quizPending.set(code,work);return work;
}
function hydrate(d){
 if(!d||!["div","p","h3","span","figure","img","table","tbody","tr","td","small"].includes(d.tag))throw Error("Invalid question content");
 const el=node(d.tag,d.text);
 if(d.className)el.className=d.className;
 if(d.tag==="p"&&d.className?.includes("exam-flow-line")&&!d.className.includes("exam-flow-pinyin")&&(d.children||[]).map(x=>x.text||"").join("").trim().length<=40)el.classList.add("exam-flow-short");
 if(d.lang==="zh-Hans")el.lang=d.lang;
 for(const name of ["fontWeight","fontStyle","textDecoration"])if(typeof d.style?.[name]==="string")el.style[name]=d.style[name];
 if(typeof d.attrs?.["aria-label"]==="string")el.setAttribute("aria-label",d.attrs["aria-label"]);
 if(d.tag==="img"){
  if(!/^exam-content\/media\/[a-f0-9]{64}\.(?:png|jpg|webp)$/.test(d.src)||!textOK(d.alt))throw Error("Invalid illustration");
  el.src=new URL(d.src,document.baseURI).href;el.alt=d.alt;el.decoding="async";
 }
 for(const child of d.children||[])el.append(hydrate(child));
 return el;
}
async function webQuestion(code,n){
 const pack=await getQuiz(code),q=pack?.questions[n-1];
 if(!q)return null;
 const render=ids=>ids.map(id=>hydrate(pack.sections[id]));
 return {prompt:render(q.prompt),choices:q.choices.map(render),source:pack.source};
}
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
function choiceTexts(container,q,labels,consume=false){
 if(!Array.isArray(labels)||labels.length<3||!labels.every((x,i)=>x===String.fromCharCode(65+i)))return null;
 const rows=Array.from(container.querySelectorAll("p,h3")).filter(x=>!x.closest(".exam-flow-figure"));
 const anchors=rows.map((x,i)=>questionNumber(x.textContent)===q?i:-1).filter(i=>i>=0);
 if(anchors.length!==1)return null;
 const start=anchors[0],result=[],optionRows=[];
 for(let i=start;i<rows.length;i++){
  let line=rows[i].textContent.trim();
  if(i>start&&questionNumber(line)!==null)break;
  if(i===start)line=line.replace(/^(?:第\s*\d{1,3}\s*题|\d{1,3}\s*[.．、)）])\s*/,"");
  const m=line.match(/^([A-G])(?:[.．、:：)\s]+|(?=[\u3400-\u9fff]))(.+)$/u);
  if(!m){if(result.length&&result.length<labels.length)return null;continue;}
  if(m[1]!==labels[result.length]||/[ \u3000][A-G][.．、:：)]/.test(m[2]))return null;
  result.push(m[2].trim());optionRows.push(rows[i]);
 }
 if(result.length!==labels.length)return null;
 if(consume&&optionRows.every(row=>!row.querySelector("img,ruby,table"))){for(const row of optionRows)row.remove();}
 return result;
}
window.HSKExamHTML=Object.freeze({load,get,render,region,renderGroup,choiceTexts,validate,localCodes,publicCodes,removeLocal,webQuestion,hasQuestions:code=>quizMem.has(code),has:code=>mem.has(code)});
})();