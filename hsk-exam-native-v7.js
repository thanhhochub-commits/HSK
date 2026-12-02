/* HSK Duck V7: question-specific crops from the original, verified local or anonymously accessible source. No original exam files are committed. */
(function(){
"use strict";
const specs={
 H10901:{pdf:"ee34c090b7566b78b131445a8c8fe05c41b3a5729e63745dccf3a599217e494d",audio:"a4950a678971c91ad74f1b4077343ba05796d5b2e47d67db37bc78343876e166"},
 H10902:{pdf:"d02de7e1cbcf19ed5bffa7d8e8ffc1c97a2526d2add6f10fbb874384ca69e976",audio:"e4d1d7ae63c97f68e386e73cb4839056713f6db3b52a931e58bf7165cea6f671"}
};
const rect=(p,x,y,r,b)=>[p,x,y,r,b];
const six=(page,ys,xs)=>ys.flatMap(y=>xs.map(x=>[rect(page,x[0],y[0],x[1],y[1])]));
function question(code,n){
 if(!specs[code]||!Number.isInteger(n)||n<1||n>40)return null;
 const v=code==="H10902";let prompt=[],choices=[],instruction="",note="";
 if(n<=5){const y=[[349,425],[431,507],[513,589],[596,670],[679,753]][n-1];prompt=[rect(2,180,y[0],329,y[1])];instruction="Nghe và xác định hình ảnh có phù hợp với nội dung được nghe hay không.";}
 else if(n<=10){let page=n<=8?3:4,y=(n<=8?[[304,405],[451,550],[596,695]][n-6]:[[104,207],[252,349]][n-9]);choices=[[155,278],[281,395],[398,518]].map(x=>[rect(page,x[0],y[0],x[1],y[1])]);instruction="Nghe và chọn hình ảnh phù hợp nhất.";}
 else if(n<=15){choices=six(5,[[154,269],[272,398],[402,508]],[[145,282],[363,505]]);instruction="Nghe đoạn hội thoại và chọn một trong sáu hình ảnh.";}
 else if(n<=20){const y=[[336,369],[397,431],[459,493],[520,554],[582,616]][n-16];choices=[[148,266],[269,387],[389,520]].map(x=>[rect(6,x[0],y[0],x[1],y[1])]);instruction="Nghe và chọn đáp án đúng.";}
 else if(n<=25){const y=[[347,427],[429,509],[511,591],[594,672],[676,754]][n-21];prompt=[rect(7,167,y[0],430,y[1])];instruction="Quan sát hình ảnh và từ cho sẵn. Chọn đúng hoặc sai.";}
 else if(n<=30){const ys=v?[[564,596],[598,630],[632,664],[667,699],[701,734]]:[[587,619],[622,653],[656,687],[690,722],[725,755]];const y=ys[n-26];prompt=[rect(8,116,y[0],433,y[1])];choices=six(8,v?[[147,244],[253,357],[364,480]]:[[166,255],[270,373],[387,505]],[[130,282],[345,510]]);instruction="Đọc câu và chọn hình ảnh phù hợp.";if(v&&n===29)note="Tài liệu gốc in lặp số 28 ở dòng này; hệ thống giữ vị trí câu 29 theo thứ tự đề.";}
 else if(n<=35){const y=v?[[243,277],[305,339],[368,400],[430,463],[524,557]][n-31]:[[243,277],[305,339],[368,401],[430,465],[493,526]][n-31];prompt=[rect(9,116,y[0],361,y[1])];let ys=v?[[164,198],[243,277],[305,339],[368,401],[430,463],[524,557]]:[[164,198],[243,277],[305,339],[368,401],[430,465],[493,526]];choices=ys.map(t=>[rect(9,375,t[0],530,t[1])]);if(v){choices[4].push(rect(9,85,463,158,496));choices[5].push(rect(9,85,556,161,590));}instruction="Đọc câu và chọn câu đáp lại phù hợp.";}
 else{const y=v?[[320,355],[382,449],[480,515],[546,609],[639,707]][n-36]:[[320,354],[383,416],[449,482],[514,578],[607,675]][n-36];prompt=[rect(10,86,y[0],523,y[1])];const xs=v?[[111,184],[185,244],[245,315],[316,387],[388,444],[445,502]]:[[106,167],[168,245],[246,332],[333,397],[398,461],[462,503]];choices=xs.map(x=>[rect(10,x[0],164,x[1],200)]);instruction="Chọn từ thích hợp để điền vào chỗ trống.";}
 return {prompt,choices,instruction,note,part:n<=20?"Nghe":"Đọc"};
}
const states=new Map();let enginePromise;
function engine(){
 if(!enginePromise)enginePromise=import("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs").then(m=>{m.GlobalWorkerOptions.workerSrc="https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";return m;}).catch(e=>{enginePromise=null;throw e;});return enginePromise;
}
function current(code){if(!states.has(code))states.set(code,{code,pdf:null,audio:null,pages:new Map(),pending:{},errors:{}});return states.get(code);}
function visible(code){return document.querySelector('.exam-native-shell[data-code="'+code+'"]');}
async function digest(bytes){const h=await crypto.subtle.digest("SHA-256",bytes);return Array.from(new Uint8Array(h),b=>b.toString(16).padStart(2,"0")).join("");}
async function accept(s,kind,bytes){
 if(await digest(bytes)!==specs[s.code][kind])throw Error("Tệp không khớp bản gốc của mã đề này.");
 if(kind==="pdf"){const lib=await engine();s.pdf=await lib.getDocument({data:new Uint8Array(bytes),isEvalSupported:false,cMapUrl:"https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/cmaps/",cMapPacked:true,standardFontDataUrl:"https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/standard_fonts/"}).promise;if(s.pdf.numPages!==14){s.pdf=null;throw Error("Sai số trang của tài liệu.");}s.pages.clear();}
 else{s.audio=URL.createObjectURL(new Blob([bytes],{type:"audio/mpeg"}));}
}
function setStatus(s){
 const el=visible(s.code);if(!el)return;
 const status=el.querySelector(".exam-source-status");
 if(status)status.textContent=s.pdf&&s.audio?"Đề và audio đã được xác thực.":Object.values(s.pending).some(Boolean)?"Đang nạp tài liệu gốc…":Object.values(s.errors).filter(Boolean).join(" · ")||"Cần nạp đúng đề PDF và MP3.";
 const details=el.querySelector(".exam-source-details");if(details)details.open=!(s.pdf&&s.audio);
 const audio=el.querySelector("#examNativeAudio");if(audio&&s.audio&&audio.getAttribute("src")!==s.audio)audio.src=s.audio;
 const p=el.querySelector(".exam-file-pdf");if(p)p.textContent=s.pdf?"PDF: đã xác thực":"PDF: chưa nạp";
 const a=el.querySelector(".exam-file-audio");if(a)a.textContent=s.audio?"MP3: đã xác thực":"MP3: chưa nạp";
}
async function getPageCanvas(s,pageNo){
 if(!s.pages.has(pageNo))s.pages.set(pageNo,(async()=>{const page=await s.pdf.getPage(pageNo),vp=page.getViewport({scale:2});const canvas=document.createElement("canvas");canvas.width=Math.ceil(vp.width);canvas.height=Math.ceil(vp.height);const context=canvas.getContext("2d");await page.render({canvasContext:context,viewport:vp}).promise;return canvas;})().catch(e=>{s.pages.delete(pageNo);throw e;}));
 return s.pages.get(pageNo);
}
async function paint(code,onReady){
 const el=visible(code);if(!el)return;const s=current(code);setStatus(s);
 const room=el.querySelector(".exam-native-room");if(!room)return;
 const nodes=Array.from(room.querySelectorAll("canvas[data-crop]"));
 if(!s.pdf||!s.audio){room.querySelectorAll("[data-native-enable]").forEach(b=>b.disabled=true);return;}
 try{
  await Promise.all(nodes.map(async node=>{const [p,x,y,r,b]=JSON.parse(node.dataset.crop),src=await getPageCanvas(s,p);if(!node.isConnected)return;node.width=Math.round((r-x)*2);node.height=Math.round((b-y)*2);node.getContext("2d").drawImage(src,x*2,y*2,node.width,node.height,0,0,node.width,node.height);node.dataset.rendered="true";}));
  if(!room.isConnected)return;
  room.querySelectorAll("[data-native-enable]").forEach(b=>b.disabled=false);
  const loading=room.querySelector(".exam-native-loading");if(loading)loading.hidden=true;
  if(typeof onReady==="function")onReady(code);
 }catch(e){const loading=room.querySelector(".exam-native-loading");if(loading){loading.hidden=false;loading.textContent="Không thể hiển thị câu hỏi. Kiểm tra tài liệu hoặc tải lại trang.";}room.querySelectorAll("[data-native-enable]").forEach(b=>b.disabled=true);console.error("HSK source rendering failed",e);}
}
async function load(s,kind,file,onReady){
 if(s.pending[kind]||s[kind])return;
 s.pending[kind]=true;s.errors[kind]="";setStatus(s);
 try{
  let bytes;
  if(file)bytes=await file.arrayBuffer();
  else{
   const response=await fetch("/api/exam-source/"+s.code+"?kind="+kind,{credentials:"omit",cache:"no-store",signal:AbortSignal.timeout(18000)});
   if(!response.ok)throw Error("Không tải được tài liệu công khai từ Drive.");
   bytes=await response.arrayBuffer();
  }
  await accept(s,kind,bytes);
 }catch(e){s.errors[kind]=(kind==="pdf"?"PDF: ":"MP3: ")+(file?e.message:"hãy tải tệp gốc và chọn tại đây.");}
 finally{s.pending[kind]=false;setStatus(s);await paint(s.code,onReady);}
}
function mount(code,onReady){
 const el=visible(code);if(!el||!specs[code])return;
 const s=current(code);setStatus(s);
 for(const kind of ["pdf","audio"]){
  const input=el.querySelector('input[data-native-file="'+kind+'"]');if(input)input.onchange=()=>{if(input.files[0])load(s,kind,input.files[0],onReady);};
  if(!s[kind]&&!s.pending[kind]&&!s.errors[kind])load(s,kind,null,onReady);
 }
 paint(code,onReady);
}
window.HSKExamNative={has:code=>!!specs[code],question,ready:code=>{const s=states.get(code);return !!(s&&s.pdf&&s.audio);},mount,paint};
})();