/* V8.09: read authorized original textbook/workbook pages on-device. */
(function(){
"use strict";
let enginePromise,active=null;const documents=new Map(),loaders=new Map(),remembered=new Map();
const digestBySize={
36517087:"68c1d4bbdc5cf653a708e2582795638946101eaf43eddf81731de9384c87ccb6",
21678413:"7b257a2409d8f50342644097e74140abec2718241acb1b7c0b98342f8660e192",
31359004:"20bcf0028cd57f4fee2af3b15979e130cb834535f27a55b05fac700152a1b113",
27797858:"990ad883b3dd6b4f4ab5e6e43f8ed56a4075cf8cafb93ddae81aafeab11fcbd7",
46560879:"f415d2233eeb18ef843514335ca5f09aae861d9c9a068f4908637e2f7fa43975",
29671163:"d95aa42405a33de4cb7ff397e7a4292fb7ea42e83a15ed2da59d9f1abbe73b78",
282748269:"236da4607ecbd16b19bd5b11d34d0bc85e100fabbc38a19f727f4d63b4c26b2e",
158190314:"484237fc0b3038de64e382ca4b7dd8d089a9afda33bc732b805e3d9b29333769",
211662690:"fa2d2d9d4749161e657f26851be59c05b844d9fa9f8a3db4b318f4d3ac7e9baa",
174687809:"a35cb2e5de55f21adde1d94b93209e8bc8f3e0c3753051f09916890f18c0e93d",
24529093:"987f23569dba86b798efa7eb17fdbc000d92e143c8a5a37d1319992ab96fca13",
25913341:"586642b62cc00c75b801c9715d5a0ddab197c400bdbda1cccdb9ede771dc331e",
30174531:"6082ec18dcefdcb8380bc8ad75f131ba136a8ccc6b6f9ac9b981a297cc8ccbea",
30941021:"19bda4472b4f6c275b518669323615e23230fd3ad16f067c56fbc77cc2003097",
56426329:"739f3b2cb8ba80f46c71f1a41c369f0d315ea6243ef684cedc11b4aea7ebfecb",
38547334:"2362936c55eb5feb1463f98277787eddd98517fba7a6b2001938b5ebe4504be4",
60777800:"9037a75c5ea1ccdf6ae9ea4f5e3fd9e1a4d4c32d6b89adc0e8de8837f33ddc38",
43418786:"d3a22c50184491f6e83ab3459901644a3c19157fad03896e00960de069ea2c07",
9178445:"4e8a66f8683b7ff865f9f96f667d790f99bd7e7c7c98cfd3f40ae1c7f3789fa8"};
function engine(){if(!enginePromise)enginePromise=import("./vendor/pdfjs/pdf.min.mjs").then(m=>{m.GlobalWorkerOptions.workerSrc=new URL("./vendor/pdfjs/pdf.worker.min.mjs",location.href).href;return m;}).catch(e=>{enginePromise=null;throw e;});return enginePromise;}
const current=x=>active===x&&x.root.isConnected;
function status(x,message){if(current(x))x.root.querySelector("[data-reader-status]").textContent=message;}
function timeout(p,ms,onTimeout){let t;return Promise.race([p,new Promise((_,reject)=>{t=setTimeout(()=>{try{onTimeout?.();}catch(e){}reject(Error("Quá thời gian tải tài liệu."));},ms);})]).finally(()=>clearTimeout(t));}
function store(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function read(k){try{return localStorage.getItem(k)||"";}catch(e){return "";}}
function hideCanvas(x){const c=x.root.querySelector("canvas");c.hidden=true;c.removeAttribute("data-rendered");}
function control(x){if(!current(x))return;let n=x.root.querySelector("[data-reader-number]");n.textContent="Trang "+x.page+" / "+x.spec.end;const j=x.root.querySelector("[data-reader-jump]");if(j)j.value=x.page;x.root.querySelector("[data-reader-prev]").disabled=!x.pdf||x.page<=x.spec.start;x.root.querySelector("[data-reader-next]").disabled=!x.pdf||x.page>=x.spec.end;}
function cache(id,pdf){if(documents.has(id)&&documents.get(id)!==pdf)documents.get(id).destroy().catch(()=>{});documents.delete(id);documents.set(id,pdf);while(documents.size>2){const [k,d]=documents.entries().next().value;documents.delete(k);d.destroy().catch(()=>{});}}
async function openRemote(spec){
 const m=await engine(),url="/api/textbook-source?id="+encodeURIComponent(spec.id);
 async function bytes(a,b,signal){const headers={Range:"bytes="+a+"-"+(b-1)};const res=await fetch(url,{headers,credentials:"omit",cache:"no-store",signal:signal?AbortSignal.any([signal,AbortSignal.timeout(60000)]):AbortSignal.timeout(60000)});if(res.status!==206||res.headers.get("content-range")!=="bytes "+a+"-"+(b-1)+"/"+spec.bytes)throw Error("Drive chưa cho website đọc trực tiếp.");const data=new Uint8Array(await res.arrayBuffer());if(data.length!==b-a)throw Error("Thiếu dữ liệu PDF.");return data;}
 const head=await bytes(0,1024);if(String.fromCharCode(...head.slice(0,5))!=="%PDF-")throw Error("Nguồn không phải PDF.");
 let task,transportError;
 class R extends m.PDFDataRangeTransport{
  constructor(){super(spec.bytes,head);this.controller=new AbortController();}
  requestDataRange(a,b){const signal=this.controller.signal;const requests=[];for(let i=a;i<b;i+=1048576)requests.push(bytes(i,Math.min(i+1048576,b),signal));
   Promise.all(requests).then(parts=>{if(signal.aborted)return;const data=new Uint8Array(b-a);let p=0;for(const part of parts){data.set(part,p);p+=part.length;}this.onDataRange(a,data);}).catch(e=>{if(!signal.aborted){transportError=e;task?.destroy().catch(()=>{});}});}
  abort(){this.controller.abort();}
 }
 task=m.getDocument({range:new R(),length:spec.bytes,disableStream:true,disableAutoFetch:true,rangeChunkSize:262144,isEvalSupported:false,cMapUrl:"https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/cmaps/",cMapPacked:true,standardFontDataUrl:"https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/standard_fonts/"});
 try{const pdf=await timeout(task.promise,90000,()=>task.destroy());if(pdf.numPages!==spec.pages){await pdf.destroy();throw Error("Sai số trang nguồn.");}return pdf;}catch(e){task.destroy().catch(()=>{});throw transportError||e;}
}
async function loadFile(x,file){
 if(!file)return;if(file.size!==x.spec.bytes)throw Error("Không đúng kích thước của PDF gốc.");
 status(x,"Đang xác minh đúng bản PDF từ Drive…");const data=await file.arrayBuffer();
 const sha=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",data)),v=>v.toString(16).padStart(2,"0")).join("");if(sha!==digestBySize[x.spec.bytes])throw Error("PDF không khớp bản nguồn đã đối chiếu.");
 const m=await engine(),task=m.getDocument({data:new Uint8Array(data),isEvalSupported:false,cMapUrl:"https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/cmaps/",cMapPacked:true,standardFontDataUrl:"https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/standard_fonts/"});
 const pdf=await timeout(task.promise,90000,()=>task.destroy());if(pdf.numPages!==x.spec.pages){await pdf.destroy();throw Error("Sai số trang nguồn.");}cache(x.spec.id,pdf);if(current(x)){x.pdf=pdf;await paint(x);}
}
async function paint(x){
 if(!x.pdf||!current(x))return;const serial=++x.serial;hideCanvas(x);control(x);status(x,"Đang hiển thị trang "+x.page+"…");
 try{const pg=await timeout(x.pdf.getPage(x.page),20000);if(!current(x)||serial!==x.serial)return;const view=pg.getViewport({scale:1.35}),temp=document.createElement("canvas");temp.width=Math.ceil(view.width);temp.height=Math.ceil(view.height);const ctx=temp.getContext("2d"),job=pg.render({canvasContext:ctx,viewport:view});
 await timeout(job.promise,20000,()=>job.cancel());if(!current(x)||serial!==x.serial)return;
 const px=ctx.getImageData(0,0,temp.width,temp.height).data;let ink=0;for(let i=0;i<px.length;i+=4*47){if(px[i+3]>100&&Math.min(px[i],px[i+1],px[i+2])<190&&++ink>10)break;}if(ink<=10)throw Error("Trang không có nội dung hiển thị.");
 const c=x.root.querySelector("canvas");c.width=temp.width;c.height=temp.height;c.getContext("2d").drawImage(temp,0,0);c.setAttribute("data-rendered","1");c.hidden=false;remembered.set(x.key,x.page);status(x,"Đang đọc PDF gốc · trang "+x.page);control(x);
 }catch(e){if(current(x)&&serial===x.serial){hideCanvas(x);status(x,"Không hiển thị được trang. Thử lại hoặc chọn PDF gốc. "+e.message);}}
}
async function load(x){
 if(!current(x)||x.loading)return;if(documents.has(x.spec.id)){x.pdf=documents.get(x.spec.id);await paint(x);return;}
 x.loading=true;status(x,"Đang đọc nguồn Drive theo từng phần…");
 try{let promise=loaders.get(x.spec.id);if(!promise){promise=openRemote(x.spec).then(pdf=>{cache(x.spec.id,pdf);return pdf;}).finally(()=>loaders.delete(x.spec.id));loaders.set(x.spec.id,promise);}
 const pdf=await promise;if(current(x)&&!x.pdf){x.pdf=pdf;await paint(x);}
 }catch(e){if(current(x)&&!x.pdf){hideCanvas(x);status(x,"Không tự mở được PDF. Hãy chọn đúng file đã tải từ Drive. "+e.message);}}
 finally{x.loading=false;control(x);}
}
function mount(){
 const root=document.querySelector(".duck-source-reader");if(!root){active=null;return;}if(active?.root===root)return;
 let spec;try{spec=JSON.parse(root.dataset.reader);}catch(e){return;}if(!spec.id||!Number.isInteger(spec.start)||spec.start<1||spec.end<spec.start||spec.end>spec.pages)return;
 const key=spec.lesson+":"+spec.step,answerKey="hsk-duck-original-answer-v809:"+key,x={root,spec,key,page:Math.min(spec.end,Math.max(spec.start,remembered.get(key)||spec.start)),serial:0,loading:false,pdf:documents.get(spec.id)||null};active=x;
 const answer=root.querySelector("[data-reader-answer]");if(answer){answer.value=read(answerKey);answer.addEventListener("input",()=>store(answerKey,answer.value));}
 root.querySelector("[data-reader-load]").addEventListener("click",()=>load(x));
 root.querySelector("[data-reader-file]").addEventListener("change",async e=>{try{await loadFile(x,e.target.files[0]);}catch(err){status(x,"Không nạp được PDF: "+err.message);}});
 root.querySelector("[data-reader-jump]")?.addEventListener("change",e=>{x.page=Number(e.target.value);paint(x);});
 root.querySelector("[data-reader-prev]").addEventListener("click",()=>{if(x.page>spec.start){x.page--;paint(x);}});
 root.querySelector("[data-reader-next]").addEventListener("click",()=>{if(x.page<spec.end){x.page++;paint(x);}});
 control(x);if(x.pdf)paint(x);else load(x);
}
window.HSKTextbookReader={mount};
})();