import { promises as fs } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { inflateSync } from "node:zlib";
import { createHash } from "node:crypto";

// Compile the original, reviewed source text and individual illustrations
// into ready-to-render question records. The browser does no page cropping.
class ContentNode {
 constructor(tag) {
  this.tag=tag;this.textContent="";this.className="";this.children=[];
  this.style={};this.attrs={};
  this.classList={add:(...names)=>{this.className=[this.className,...names].filter(Boolean).join(" ");}};
 }
 append(...nodes){this.children.push(...nodes);}
 setAttribute(name,value){this.attrs[name]=value;}
 get childElementCount(){return this.children.length;}
}
export async function buildExamQuestions(root,output,codes){
 const ctx={window:{},Map,document:{createElement:tag=>new ContentNode(tag)}};
 for(const file of ["hsk-fixed-exam-data-v6.js","hsk-a4-papers-v827.js","hsk-exam-html-v829.js","hsk-exam-native-v7.js"]){
  let code=await fs.readFile(path.join(root,file),"utf8");
  if(file==="hsk-exam-native-v7.js")code=code.replace("window.HSKExamNative={","window.HSKExamNative={sourceHash:code=>specs[code]?.pdf,");
  vm.runInNewContext(code,ctx);
 }
 const api=ctx.window.HSKExamHTML,native=ctx.window.HSKExamNative,maps={};
 for(const level of [3,4,5,6]){
  const text=await fs.readFile(path.join(root,"hsk-native-map-"+level+"-v75.txt"),"utf8");
  Object.assign(maps,JSON.parse(inflateSync(Buffer.from(text.trim(),"base64")).toString("utf8")));
 }
 const media=new Map(),questionDir=path.join(output,"exam-content","questions"),mediaDir=path.join(output,"exam-content","media");
 await fs.mkdir(questionDir,{recursive:true});await fs.mkdir(mediaDir,{recursive:true});
 function serialize(n){
  const out={tag:n.tag};
  if(n.textContent)out.text=n.textContent;
  if(n.className)out.className=n.className;
  if(n.lang)out.lang=n.lang;
  if(Object.keys(n.style).length)out.style=n.style;
  if(Object.keys(n.attrs).length)out.attrs=n.attrs;
  if(n.tag==="img"){
   const match=/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(n.src);
   if(!match)throw Error("Invalid embedded illustration");
   const bytes=Buffer.from(match[2],"base64"),ext=match[1]==="jpeg"?"jpg":match[1];
   const name=createHash("sha256").update(bytes).digest("hex")+"."+ext;
   media.set(name,bytes);
   out.src="exam-content/media/"+name;out.alt=n.alt;
  }
  if(n.children.length)out.children=n.children.map(serialize);
  return out;
 }
 let count=0,largest=0;
 for(const code of codes){
  if(!/^H[1-6]\d{4}$/.test(code))continue;
  const pack=JSON.parse(await fs.readFile(path.join(root,"exam-content",code+".json"),"utf8"));
  const book=ctx.window.HSKFixedExamData.books.find(b=>b.code===code),map=maps[code];
  if(!book||pack.sourceSha256!==(map?map[1]:native.sourceHash(code)))throw Error("Source mismatch: "+code);
  const total=book.parts.reduce((a,b)=>a+b,0),sections=[],regionIds=new Map(),questions=[];
  function ids(rects){
   return rects.map(rect=>{
    const key=JSON.stringify(rect);
    if(regionIds.has(key))return regionIds.get(key);
    const content=api.region(pack,rect);
    if(!content)throw Error("Missing question region: "+code+" "+key);
    const id=sections.length;
    sections.push(serialize(content));regionIds.set(key,id);return id;
   });
  }
  for(let n=1;n<=total;n++){
   const q=native.question(code,n),prompt=ids(map?map[2][n-1]:q.prompt),choices=map?[]:q.choices.map(ids);
   if(!prompt.length&&!choices.length)throw Error("Empty question: "+code+" "+n);
   questions.push({prompt,choices});count++;
  }
  const data=JSON.stringify({format:"hsk-question-web-v1",code,source:pack.source,sections,questions});
  largest=Math.max(largest,Buffer.byteLength(data));
  await fs.writeFile(path.join(questionDir,code+".json"),data);
 }
 for(const [name,bytes] of media)await fs.writeFile(path.join(mediaDir,name),bytes);
 console.log("Compiled web questions:",count,"· images:",media.size,"· largest text pack:",largest,"bytes");
}
