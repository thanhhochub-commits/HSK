/* Local scanned-paper workspace. No copied exams or fabricated scores. */
(function(){
"use strict";
const esc=s=>String(s??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const key="hsk-duck-advanced-v75",hash="d0fa82e4baa365716d6d47ee4ef7fe7f33f4cb80c784edaff45945419e17f1cd",size=228974172;
let draft=null,pdf=null,lib=null,loading=false,serial=0,loadSerial=0,cachePromise=null,remoteTask=null,remoteFailed=false,remotePDF=false;
const audios=new Map();
function cacheDB(){
 if(!("indexedDB" in window))return Promise.reject(Error("Thiết bị không hỗ trợ lưu tệp."));
 if(!cachePromise)cachePromise=new Promise((resolve,reject)=>{const req=indexedDB.open("hsk-duck-advanced-assets",1);req.onupgradeneeded=()=>req.result.createObjectStore("assets");req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error("Kho lưu trữ đang bận."));}).catch(e=>{cachePromise=null;throw e;});
 return cachePromise;
}
async function cacheGet(k){const db=await cacheDB();return new Promise((res,rej)=>{const tx=db.transaction("assets","readonly"),q=tx.objectStore("assets").get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error);});}
async function cachePut(k,v){const db=await cacheDB();return new Promise((res,rej)=>{const tx=db.transaction("assets","readwrite");tx.objectStore("assets").put(v,k);tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error||Error("Không đủ dung lượng."));});}
async function cacheClear(){const db=await cacheDB();return new Promise((res,rej)=>{const tx=db.transaction("assets","readwrite");tx.objectStore("assets").clear();tx.oncomplete=res;tx.onerror=()=>rej(tx.error);});}
const pdfKey="pdf:"+hash;
const expectedAudioSizes={1:[49651042,39336645],2:[51139395,39835688],3:[50059179,39511561],4:[50790817,39828165],5:[51589537,39496515]};
function audioKey(p,k){return "audio:"+p.number+":"+k;}
function audioStatus(k,msg){const n=document.querySelector('[data-advanced-status="'+k+'"]');if(n)n.textContent=msg;}
function attachAudio(root,p,k,file){if(!draft||draft.paper.number!==p.number||!root.isConnected)return;const id=p.number+":"+k,old=audios.get(id);if(old)URL.revokeObjectURL(old);const url=URL.createObjectURL(file);audios.set(id,url);const au=root.querySelector('[data-advanced-audio="'+k+'"]');if(au){au.src=url;audioStatus(k,"Đã nạp âm thanh. Bấm phát để nghe.");}}
function previewURL(p,page){const m=String(p.pdf).match(/\/file\/d\/([A-Za-z0-9_-]+)/);return m?"https://drive.google.com/file/d/"+m[1]+"/preview#page="+page:p.pdf;}
const bands=[["Nghe",1,40,30],["Đọc",41,87,60],["Viết",88,89,55],["Dịch",90,93,41],["Nói",94,98,24]];
const groupFor=(p,q)=>p.questionGroups.find(g=>q>=g[0]&&q<=g[1]);
const kind=(p,q)=>q<=10?"tf":q<=73&&p.objectiveKey[q-1]!=="-"?q>=69?"order":"choice":q<=87?"short":q<=93?"long":"speaking";
const options=(p,q)=>kind(p,q)==="tf"?["T","F"]:kind(p,q)==="choice"?["A","B","C","D"]:kind(p,q)==="order"?["A","B","C","D","E","F","G"]:[];
function elapsed(){return draft?Math.max(0,Math.floor(((draft.finishedAt||Date.now())-draft.started)/1000)):0;}
function updateElapsed(){const e=document.getElementById("advancedElapsed");if(e&&draft){const t=elapsed();e.textContent=String(Math.floor(t/3600)).padStart(2,"0")+":"+String(Math.floor(t/60)%60).padStart(2,"0")+":"+String(t%60).padStart(2,"0");}}
function readSaved(p){try{return JSON.parse(localStorage.getItem(key+":"+p.number)||"{}");}catch(e){return {};}}
function historyInfo(p){const a=readSaved(p);return {count:Array.isArray(a.answers)?a.answers.filter(v=>String(v||"").trim()).length:0,page:Number(a.sourcePage)||p.pdfPage,finished:!!a.finished};}
function persist(){if(!draft)return;try{localStorage.setItem(key+":"+draft.paper.number,JSON.stringify({notes:draft.notes,answers:draft.answers,q:draft.q,sourcePage:draft.sourcePage,started:draft.started,finished:!!draft.finished,finishedAt:draft.finishedAt,mode:draft.mode}));}catch(e){status("Không lưu được bài làm trên thiết bị.");}}
function start(paper,level,mode){
 const a=readSaved(paper),q=Math.min(98,Math.max(1,Number(a.q)||1)),g=groupFor(paper,q);
 draft={paper,level,mode:mode==="mock"?"mock":"practice",q,sourcePage:Math.min(paper.pdfEnd,Math.max(paper.pdfPage,Number(a.sourcePage)||g[2])),notes:Array.isArray(a.notes)?a.notes:[],answers:Array.from({length:98},(_,i)=>String(a.answers?.[i]||"")),started:Number(a.started)||Date.now(),finished:!!a.finished,finishedAt:Number(a.finishedAt)||0};
 if(draft.finished&&!draft.finishedAt)draft.finishedAt=Date.now();persist();
}
function grade(p,a){const items=[];for(let q=1;q<=73;q++){const k=p.objectiveKey[q-1];if(k==="-")continue;items.push({q,key:k,answer:String(a[q-1]||""),ok:a[q-1]===k});}return {total:items.length,correct:items.filter(x=>x.ok).length,items};}
function setQuestion(q){if(!draft)return;draft.reviewMode=false;draft.q=Math.min(98,Math.max(1,q));draft.sourcePage=groupFor(draft.paper,draft.q)[2];persist();paint();}
function exit(){persist();draft=null;serial++;loadSerial++;loading=false;if(remoteTask){remoteTask.destroy().catch(()=>{});remoteTask=null;}if(remotePDF&&pdf){pdf.destroy().catch(()=>{});pdf=null;remotePDF=false;}document.querySelectorAll(".exam-advanced-shell audio").forEach(a=>a.pause());}
const link=(url,label)=>'<a class="exam-source" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>';
function render(){
 if(!draft)return "";const p=draft.paper;
 return '<div class="page-head"><div><div class="eyebrow">HSK DUCK / LUYỆN ĐỀ NÂNG CAO</div><h1>HSK '+esc(draft.level)+' · Đề '+String(p.number).padStart(2,"0")+'</h1><p>98 câu · 5 kỹ năng · '+(draft.mode==="mock"?"Thi thử":"Luyện tập")+' · Sách đỏ gốc</p></div></div><div class="exam-native-shell exam-advanced-shell"><details class="panel exam-advanced-source" '+(pdf?"":"open")+'><summary><strong>Tài liệu & audio gốc</strong></summary><p class="small-note">Website tự kết nối nguồn sách đỏ và MP3 đúng đề. Chỉ cần chọn tệp nếu Drive không cho truy cập trực tiếp.</p><div class="exam-actions">'+link(p.pdf,"Mở / tải sách đỏ")+'<label class="exam-file-button">Nạp PDF<input type="file" accept="application/pdf,.pdf" data-advanced-file="pdf"></label><button class="btn secondary sm" data-advanced-retry="1">Tải lại nguồn</button><button class="btn secondary sm" data-advanced-preview="1">Xem sách Drive</button></div><label class="small-note exam-advanced-cache"><input type="checkbox" id="advancedCache"> Lưu PDF và MP3 trên thiết bị</label><button class="btn secondary sm" data-advanced-clear="1">Xóa tệp đã lưu</button><p id="advancedStatus" role="status">'+(pdf?"Đã kết nối sách nguồn.":"Đang kết nối sách gốc…")+'</p><div class="exam-advanced-audios">'+["listening","speaking"].map((k,i)=>'<div><strong>'+(i?"Audio nói · 口语":"Audio nghe · 听力")+'</strong><audio data-advanced-audio="'+k+'" controls preload="metadata"></audio><div class="exam-actions">'+link(p[k],"MP3 gốc")+'<label class="exam-file-button">Nạp MP3<input type="file" accept="audio/mpeg,.mp3" data-advanced-file="'+k+'"></label></div><small data-advanced-status="'+k+'">Mở audio gốc hoặc nạp đúng MP3.</small></div>').join("")+'</div></details><div class="exam-native-room"><section class="panel exam-native-paper"><div class="exam-card-top"><span class="exam-native-label" id="advancedPageLabel"></span><span class="exam-clock" id="advancedElapsed">00:00:00</span></div><h2 id="advancedQuestionTitle"></h2><p class="exam-instruction" id="advancedGroup"></p><div class="exam-native-prompt exam-advanced-paper"><canvas id="advancedCanvas" hidden></canvas><p id="advancedPlaceholder" role="status">Đang tải nội dung đề gốc…</p><div id="advancedDriveView" hidden><p class="small-note">Nếu Drive không chuyển đúng trang, dùng số trang PDF hiển thị. Có thể mở ở tab riêng.</p><iframe title="Sách đề HSK 7–9" loading="lazy" style="width:100%;height:65vh;border:0"></iframe></div></div><div class="exam-actions"><button class="btn secondary sm" data-advanced-nav="-1">Trang nguồn trước</button><button class="btn secondary sm" data-advanced-nav="1">Trang nguồn sau</button>'+link(p.pdf,"Mở PDF gốc")+'</div><section class="advanced-answer-panel"><div id="advancedAnswer"></div><div id="advancedFeedback" role="status"></div><div class="exam-actions"><button class="btn secondary" data-advanced-qnav="-1">Câu trước</button><button class="btn" data-advanced-qnav="1">Câu tiếp theo</button></div></section></section><aside class="panel exam-native-nav"><h2>Phiếu trả lời</h2><p class="small-note" id="advancedCount"></p><div id="advancedNumbers"></div><p id="advancedSaved" role="status">Bài làm tự lưu</p><div class="exam-actions"><button class="btn" data-advanced-finish="1">Nộp bài</button><button class="btn secondary" data-advanced-restart="1">Làm lại</button><button class="btn secondary" data-action="advancedExit">Về kho đề</button></div><div id="advancedResult" role="status"></div>'+(draft.notes.some(x=>String(x||"").trim())?'<details><summary>Ghi chú phiên bản cũ</summary>'+draft.notes.map((v,i)=>v?'<p>Trang '+(i+1)+': '+esc(v)+'</p>':"").join("")+'</details>':"")+'</aside></div></div>';
}
function renderAnswer(){
 if(!draft)return;const p=draft.paper,q=draft.q,v=draft.answers[q-1],opts=options(p,q),type=kind(p,q),a=document.getElementById("advancedAnswer"),f=document.getElementById("advancedFeedback");if(!a||!f)return;
 const disabled=draft.finished?" disabled":"";
 a.innerHTML='<h3>Trả lời câu '+q+'</h3>'+(opts.length?'<div class="advanced-options">'+opts.map(x=>'<button class="btn '+(v===x?"":"secondary")+'" data-advanced-choice="'+x+'" aria-pressed="'+(v===x)+'"'+disabled+'>'+(x==="T"?"✓ Đúng":x==="F"?"✗ Sai":x)+'</button>').join("")+'</div>':'<label for="advancedResponse">'+(type==="speaking"?"Tự luyện nói theo audio; ghi nội dung hoặc đánh dấu đã luyện":type==="long"?"Bài viết / bản dịch":"Nhập đáp án bằng chữ Hán")+'</label><textarea class="field" id="advancedResponse" rows="'+(type==="short"?2:6)+'" maxlength="12000"'+disabled+'>'+esc(v)+'</textarea>');
 const k=q<=73?p.objectiveKey[q-1]:"-";
 f.innerHTML=(draft.finished||(draft.mode==="practice"&&v&&opts.length))&&k!=="-"?'<p class="small-note">'+(v===k?"Đúng.":"Đáp án tham chiếu: "+(k==="T"?"Đúng":k==="F"?"Sai":k))+' · PDF '+p.answerPage+'–'+(p.answerPage+1)+'</p>':(!opts.length?'<p class="small-note">Tự đối chiếu với đáp án gốc. Không chấm sai chỉ vì khác cách diễn đạt.</p>':"");
}
function refreshGrid(){
 if(!draft)return;const el=document.getElementById("advancedNumbers"),count=document.getElementById("advancedCount");if(!el||!count)return;
 count.textContent=draft.answers.filter(x=>x.trim()).length+"/98 câu đã ghi";
 el.innerHTML=bands.map(([name,a,b,min])=>'<div class="advanced-section"><h3>'+name+' <small>'+min+' phút</small></h3><div class="exam-number-grid">'+Array.from({length:b-a+1},(_,i)=>{const q=a+i,k=q<=73?draft.paper.objectiveKey[q-1]:"-",v=draft.answers[q-1];return '<button class="exam-number '+(v.trim()?"filled ":"")+(q===draft.q?"current ":"")+(draft.finished&&k!=="-"?(v===k?"advanced-correct":"advanced-wrong"):"")+'" data-advanced-question="'+q+'" aria-label="Câu '+q+'" aria-current="'+(q===draft.q?'true':'false')+'">'+q+'</button>';}).join("")+'</div></div>').join("");
}
function showResult(){
 const out=document.getElementById("advancedResult");if(!out||!draft)return;if(!draft.finished){out.innerHTML="";return;}
 const p=draft.paper,g=grade(p,draft.answers),manual=98-g.total;
 out.innerHTML='<div class="advanced-result"><h3>Kết quả đối chiếu</h3><strong>'+g.correct+'/'+g.total+' câu khách quan đúng</strong><p>'+manual+' câu tự đánh giá, không quy đổi thành điểm HSK.</p><p>Đáp án gốc: PDF '+p.answerPage+'–'+(p.answerPage+4)+'</p><button class="btn secondary sm" data-advanced-review="1">Xem đáp án trong PDF đã nạp</button><p>'+link(p.pdf,"Mở sách gốc")+'</p><details><summary>Câu khách quan sai hoặc bỏ trống</summary>'+g.items.filter(x=>!x.ok).map(x=>'<button class="btn secondary sm" data-advanced-question="'+x.q+'">'+x.q+'</button>').join(" ")+'</details></div>';
}
function status(t){const n=document.getElementById("advancedStatus");if(n)n.textContent=t;}
async function engine(){if(!lib){lib=await import("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs");lib.GlobalWorkerOptions.workerSrc="https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";}return lib;}
async function load(file,remember=false){if(!file)return;if(remoteTask){loadSerial++;remoteTask.destroy().catch(()=>{});remoteTask=null;loading=false;}if(loading)return;const token=++loadSerial;loading=true;status("Đang kiểm tra sách gốc…");try{
 if(file.size!==size)throw Error("Tệp không phải bản sách đỏ 228.974.172 byte đã đối chiếu. Mở liên kết sách đỏ gốc để tải đúng bản.");
 const bytes=await file.arrayBuffer();const h=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");if(h!==hash)throw Error("Tệp khác bản sách đỏ đã đối chiếu. Dùng trình xem Drive nếu chỉ cần đọc sách.");
 const e=await engine();const next=await e.getDocument({data:new Uint8Array(bytes),isEvalSupported:false}).promise;if(next.numPages!==212){await next.destroy();throw Error("Sai số trang sách.");}
 if(token!==loadSerial){await next.destroy();return;}if(pdf)await pdf.destroy();pdf=next;remotePDF=false;remoteFailed=false;status("Sách gốc đã xác thực.");const drive=document.getElementById("advancedDriveView");if(drive)drive.hidden=true;await paint();if(remember)try{await cachePut(pdfKey,file);status("Đã xác thực và lưu PDF trên trình duyệt.");}catch(e){status("Đã mở PDF; không lưu được vào bộ nhớ thiết bị (có thể thiếu dung lượng).");}
 }catch(e){if(token===loadSerial)status("Không nạp được sách: "+e.message+" Bạn vẫn có thể mở sách gốc trên Drive.");}finally{if(token===loadSerial)loading=false;}}
function sourceURL(p,k){return "/api/advanced-source?paper="+p.number+"&kind="+k;}
function showDriveFallback(){
 if(!draft||pdf)return;
 const view=document.getElementById("advancedDriveView"),ph=document.getElementById("advancedPlaceholder");
 if(view){view.hidden=false;const f=view.querySelector("iframe"),url=previewURL(draft.paper,draft.sourcePage);if(f.getAttribute("src")!==url)f.src=url;}
 if(ph){ph.hidden=false;ph.textContent="Nguồn trực tiếp chưa mở được. Đang hiển thị trình xem Drive bên dưới (có thể cần đăng nhập). Nếu bị chặn, mở sách gốc hoặc chọn bản PDF đã tải.";}
}
async function autoSource(){
 if(!draft||pdf||loading)return;
 const p=draft.paper,token=++loadSerial;loading=true;remoteFailed=false;
 status("Đang kết nối sách gốc; ưu tiên tải theo từng phần…");
 try{
  const cached=await cacheGet(pdfKey).catch(()=>null);
  if(token!==loadSerial||!draft)return;
  if(cached){loading=false;await load(cached,false);if(!pdf&&draft&&draft.paper.number===p.number){remoteFailed=true;showDriveFallback();}return;}
  const url=sourceURL(p,"pdf"),probe=await fetch(url,{headers:{Range:"bytes=0-1023"},credentials:"omit",cache:"no-store",signal:AbortSignal.timeout(35000)});
  if(!probe.ok||probe.status!==206||probe.headers.get("content-range")!=="bytes 0-1023/"+size)throw Error("Nguồn Drive chưa cho đọc theo phần.");
  const initial=new Uint8Array(await probe.arrayBuffer());
  if(initial.length!==1024||String.fromCharCode(...initial.slice(0,5))!=="%PDF-")throw Error("Phản hồi không phải PDF nguồn.");
  if(token!==loadSerial||!draft)return;
  const e=await engine();if(token!==loadSerial||!draft)return;
  class SourceRange extends e.PDFDataRangeTransport{
   constructor(){super(size,initial);this.ctrl=new AbortController();}
   requestDataRange(begin,end){const signal=this.ctrl.signal;
    fetch(url,{headers:{Range:"bytes="+begin+"-"+(end-1)},credentials:"omit",cache:"no-store",signal:AbortSignal.any([signal,AbortSignal.timeout(35000)])}).then(async r=>{
     if(r.status!==206||r.headers.get("content-range")!=="bytes "+begin+"-"+(end-1)+"/"+size)throw Error("Sai dải PDF");
     const bytes=new Uint8Array(await r.arrayBuffer());if(bytes.length!==end-begin)throw Error("Thiếu dữ liệu PDF");if(!signal.aborted)this.onDataRange(begin,bytes);
    }).catch(err=>{if(!signal.aborted&&token===loadSerial){remoteFailed=true;status("Không tải được trang nguồn. Có thể dùng trình xem Drive hoặc nạp PDF.");if(remoteTask)remoteTask.destroy().catch(()=>{});else if(remotePDF&&pdf)pdf.destroy().catch(()=>{});pdf=null;remotePDF=false;loading=false;showDriveFallback();}});
   }
   abort(){this.ctrl.abort();}
  }
  remoteTask=e.getDocument({range:new SourceRange(),length:size,disableAutoFetch:true,disableStream:true,rangeChunkSize:262144,isEvalSupported:false});
  const next=await remoteTask.promise;
  if(token!==loadSerial){await next.destroy();return;}
  if(next.numPages!==212){await next.destroy();throw Error("Số trang không khớp sách gốc.");}
  pdf=next;remotePDF=true;status("Đã kết nối sách nguồn theo từng phần.");
  const v=document.getElementById("advancedDriveView");if(v)v.hidden=true;await paint();
 }catch(e){if(token===loadSerial){remoteFailed=true;status("Không tự mở được sách: "+e.message+" Có thể đọc trong trình xem Drive hoặc dùng PDF đã tải.");showDriveFallback();}}
 finally{if(token===loadSerial){loading=false;remoteTask=null;}}
}
async function paint(){
 if(!draft)return;const r=++serial,p=draft.sourcePage,cv=document.getElementById("advancedCanvas"),ph=document.getElementById("advancedPlaceholder");if(!cv||!ph)return;
 const lab=document.getElementById("advancedPageLabel"),q=draft.q,g=groupFor(draft.paper,q),b=bands.find(x=>q>=x[1]&&q<=x[2]);
 lab.textContent="PDF "+p+" · "+(draft.reviewMode?"Đáp án gốc":b[0]);
 document.getElementById("advancedQuestionTitle").textContent="Câu "+q+" / 98";
 document.getElementById("advancedGroup").textContent="Nhóm câu "+g[0]+"–"+g[1]+" · Trang nguồn PDF "+g[2]+(g[3]!==g[2]?"–"+g[3]:"")+". Đọc câu mang đúng số thứ tự trong trang gốc.";
 refreshGrid();renderAnswer();showResult();updateElapsed();
 document.querySelectorAll("[data-advanced-qnav]").forEach(el=>el.disabled=q+Number(el.dataset.advancedQnav)<1||q+Number(el.dataset.advancedQnav)>98);
 document.querySelectorAll("[data-advanced-nav]").forEach(el=>el.disabled=p+Number(el.dataset.advancedNav)<(draft.reviewMode?draft.paper.answerPage:draft.paper.pdfPage)||p+Number(el.dataset.advancedNav)>(draft.reviewMode?draft.paper.answerPage+4:draft.paper.pdfEnd));
 const view=document.getElementById("advancedDriveView");if(view&&!view.hidden){const f=view.querySelector("iframe"),url=previewURL(draft.paper,p);if(f.getAttribute("src")!==url)f.src=url;}
 cv.hidden=true;ph.hidden=false;ph.textContent=pdf?"Đang hiển thị trang…":remoteFailed?"Không tự mở được PDF. Dùng trình xem Drive bên dưới hoặc chọn tệp gốc.":"Đang kết nối và tải nội dung đề gốc…";
 if(!pdf){if(remoteFailed)showDriveFallback();return;}try{const pg=await pdf.getPage(p),vp=pg.getViewport({scale:1.5}),temp=document.createElement("canvas");temp.width=Math.ceil(vp.width);temp.height=Math.ceil(vp.height);await pg.render({canvasContext:temp.getContext("2d"),viewport:vp}).promise;if(r!==serial||!cv.isConnected)return;cv.width=temp.width;cv.height=temp.height;cv.getContext("2d").drawImage(temp,0,0);cv.hidden=false;ph.hidden=true;if(view)view.hidden=true;}catch(e){if(r===serial){ph.textContent="Không hiển thị được trang. Mở sách gốc để tiếp tục.";if(!pdf)showDriveFallback();}}
}
function mount(){const root=document.querySelector(".exam-advanced-shell");if(!root||!draft)return;const paper=draft.paper;for(const k of ["listening","speaking"]){const au=root.querySelector('[data-advanced-audio="'+k+'"]'),url=audios.get(draft.paper.number+":"+k);if(url){au.src=url;}else{au.preload="none";au.src=sourceURL(paper,k);audioStatus(k,"Đã gắn nguồn MP3 gốc. Bấm phát để kết nối.");cacheGet(audioKey(paper,k)).then(f=>{if(f&&root.isConnected&&draft?.paper.number===paper.number&&!audios.has(paper.number+":"+k))attachAudio(root,paper,k,f);}).catch(()=>{});}au.addEventListener("playing",()=>audioStatus(k,"Đang phát MP3 gốc."));au.addEventListener("error",()=>audioStatus(k,"Không mở được MP3 trực tiếp. Mở audio Drive hoặc chọn tệp gốc."));}
 if(!pdf&&!loading)autoSource();
 root.onchange=e=>{const k=e.target.dataset.advancedFile,file=e.target.files?.[0];if(!k||!file)return;if(k==="pdf")load(file,!!root.querySelector("#advancedCache")?.checked);else{const p=draft.paper,expected=expectedAudioSizes[p.number]?.[k==="listening"?0:1];if(expected&&file.size!==expected){audioStatus(k,"Kích thước khác MP3 gốc của đề này. Hãy tải đúng audio từ liên kết bên cạnh.");return;}attachAudio(root,p,k,file);if(root.querySelector("#advancedCache")?.checked)cachePut(audioKey(p,k),file).then(()=>audioStatus(k,"Đã nạp và lưu MP3 trên thiết bị.")).catch(()=>audioStatus(k,"Đã nạp MP3 nhưng không lưu được vào bộ nhớ."));}};
 root.oninput=e=>{if(e.target.id==="advancedResponse"&&draft&&!draft.finished){draft.answers[draft.q-1]=e.target.value;persist();refreshGrid();}};
 root.onclick=e=>{
  const b=e.target.closest("button");if(!b||!draft)return;
  if(b.dataset.advancedRetry){if(!pdf&&!loading)autoSource();else if(pdf)paint();return;}
  if(b.dataset.advancedPreview){const v=root.querySelector("#advancedDriveView"),f=v.querySelector("iframe");v.hidden=!v.hidden;if(!v.hidden)f.src=previewURL(draft.paper,draft.sourcePage);else f.removeAttribute("src");return;}
  if(b.dataset.advancedClear){if(confirm("Xóa tệp nguồn đã lưu? Bài làm vẫn được giữ."))cacheClear().then(()=>status("Đã xóa tệp lưu trên thiết bị.")).catch(()=>status("Không xóa được kho tệp."));return;}
  if(b.dataset.advancedChoice!==undefined&&!draft.finished){const v=b.dataset.advancedChoice;if(options(draft.paper,draft.q).includes(v)){draft.answers[draft.q-1]=v;persist();refreshGrid();renderAnswer();}return;}
  if(b.dataset.advancedQuestion!==undefined){setQuestion(Number(b.dataset.advancedQuestion));return;}
  if(b.dataset.advancedQnav!==undefined){setQuestion(draft.q+Number(b.dataset.advancedQnav));return;}
  if(b.dataset.advancedNav!==undefined){draft.sourcePage=Math.min(draft.reviewMode?draft.paper.answerPage+4:draft.paper.pdfEnd,Math.max(draft.reviewMode?draft.paper.answerPage:draft.paper.pdfPage,draft.sourcePage+Number(b.dataset.advancedNav)));persist();paint();return;}
  if(b.dataset.advancedFinish){if(draft.finished){showResult();return;}if(!confirm("Nộp bài? Câu chưa trả lời được ghi nhận bỏ trống. Các câu tự luận cần tự đối chiếu."))return;draft.finished=true;draft.finishedAt=Date.now();persist();paint();return;}
  if(b.dataset.advancedRestart){if(!confirm("Làm lại đề và xóa câu trả lời hiện tại?"))return;draft.answers=Array(98).fill("");draft.finished=false;draft.finishedAt=0;draft.started=Date.now();setQuestion(1);return;}
  if(b.dataset.advancedReview){if(!draft.finished)return;draft.reviewMode=true;draft.sourcePage=draft.paper.answerPage+(draft.q>=48?1:0);paint();return;}
 };
 paint();
}
setInterval(updateElapsed,1000);
window.HSKAdvancedRoom={start,exit,render,mount,historyInfo,grade,kind,groupFor,active:()=>!!draft};
})();