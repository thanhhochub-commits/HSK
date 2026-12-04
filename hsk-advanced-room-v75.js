/* Local scanned-paper workspace. No copied exams or fabricated scores. */
(function(){
"use strict";
const esc=s=>String(s??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const key="hsk-duck-advanced-v75",hash="d0fa82e4baa365716d6d47ee4ef7fe7f33f4cb80c784edaff45945419e17f1cd",size=228974172;
let draft=null,pdf=null,lib=null,loading=false,serial=0,loadSerial=0,cachePromise=null,remoteTask=null,remoteFailed=false,remotePDF=false,sourceReady=false,remoteController=null;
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
function elapsed(){return draft?Math.max(0,Math.floor(((draft.elapsedMs||0)+(draft.runningSince?Date.now()-draft.runningSince:0))/1000)):0;}
function setReady(ready){sourceReady=ready;if(!draft)return;if(ready&&!draft.finished&&!draft.runningSince)draft.runningSince=Date.now();if((!ready||draft.finished)&&draft.runningSince){draft.elapsedMs=(draft.elapsedMs||0)+Math.max(0,Date.now()-draft.runningSince);draft.runningSince=0;}updateElapsed();persist();}
function updateAvailability(){if(!draft)return;const allow=sourceReady||draft.externalConfirmed;document.querySelectorAll("[data-advanced-choice],#advancedResponse").forEach(el=>{if(!draft.finished&&!el.dataset.locked)el.disabled=!allow;});const submit=document.querySelector("[data-advanced-finish]");if(submit)submit.disabled=!allow&&!draft.finished;}
function updateElapsed(){const e=document.getElementById("advancedElapsed");if(e&&draft){const t=elapsed();e.textContent=String(Math.floor(t/3600)).padStart(2,"0")+":"+String(Math.floor(t/60)%60).padStart(2,"0")+":"+String(t%60).padStart(2,"0");}}
function readSaved(p){try{return JSON.parse(localStorage.getItem(key+":"+p.number)||"{}");}catch(e){return {};}}
function historyInfo(p){const a=readSaved(p);return {count:Array.isArray(a.answers)?a.answers.filter(v=>String(v||"").trim()).length:0,page:Number(a.sourcePage)||p.pdfPage,finished:!!a.finished,score:a.finished?grade(p,a.answers||[]).correct+"/"+grade(p,a.answers||[]).total:""};}
function persist(){if(!draft)return;try{localStorage.setItem(key+":"+draft.paper.number,JSON.stringify({notes:draft.notes,answers:draft.answers,q:draft.q,sourcePage:draft.sourcePage,started:draft.started,elapsedMs:elapsed()*1000,finished:!!draft.finished,finishedAt:draft.finishedAt,mode:draft.mode}));}catch(e){status("Không lưu được bài làm trên thiết bị.");}}
function start(paper,level,mode){sourceReady=false;remoteFailed=false;
 const a=readSaved(paper),q=Math.min(98,Math.max(1,Number(a.q)||1)),g=groupFor(paper,q);
 draft={paper,level,mode:mode==="mock"?"mock":"practice",q,sourcePage:Math.min(paper.pdfEnd,Math.max(paper.pdfPage,Number(a.sourcePage)||g[2])),notes:Array.isArray(a.notes)?a.notes:[],answers:Array.from({length:98},(_,i)=>String(a.answers?.[i]||"")),started:Number(a.started)||Date.now(),elapsedMs:Math.max(0,Number(a.elapsedMs)||0),runningSince:0,externalConfirmed:false,finished:!!a.finished,finishedAt:Number(a.finishedAt)||0};
 if(draft.finished&&!draft.finishedAt)draft.finishedAt=Date.now();persist();
}
function grade(p,a){const items=[];for(let q=1;q<=73;q++){const k=p.objectiveKey[q-1];if(k==="-")continue;items.push({q,key:k,answer:String(a[q-1]||""),ok:a[q-1]===k});}return {total:items.length,correct:items.filter(x=>x.ok).length,items};}
function setQuestion(q){if(!draft)return;setReady(false);draft.externalConfirmed=false;draft.reviewMode=false;draft.q=Math.min(98,Math.max(1,q));draft.sourcePage=groupFor(draft.paper,draft.q)[2];persist();paint();}
function exit(){setReady(false);persist();draft=null;if(remoteController){remoteController.abort();remoteController=null;}serial++;loadSerial++;loading=false;if(remoteTask){remoteTask.destroy().catch(()=>{});remoteTask=null;}if(remotePDF&&pdf){pdf.destroy().catch(()=>{});pdf=null;remotePDF=false;}document.querySelectorAll(".exam-advanced-shell audio").forEach(a=>a.pause());}
const link=(url,label)=>'<a class="exam-source" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>';
function render(){
 if(!draft)return "";const p=draft.paper,code="H79-"+String(p.number).padStart(2,"0"),q=draft.q;
 const source=["listening","speaking"].map((k,i)=>'<div class="exam-native-audio" data-advanced-track="'+k+'" '+((q>=94?i===0:i===1)?"hidden":"")+'><div class="exam-native-audio-title"><span class="exam-native-label">AUDIO PHẦN '+(i?"NÓI · 口语":"NGHE · 听力")+'</span><strong>Audio gốc toàn bộ phần '+(i?"nói":"nghe")+'</strong><small>Phát liên tục theo đề gốc; không tự cắt hoặc giả lập thời điểm từng câu.</small></div><audio data-advanced-audio="'+k+'" controls preload="none" aria-label="Audio '+(i?"nói":"nghe")+' đề '+p.number+'"></audio></div>').join("")
 +'<details class="exam-source-details" '+(pdf?"":"open")+'><summary>Tài liệu nguồn và nạp tệp</summary><p class="exam-source-status" id="advancedStatus" role="status">'+(pdf?"Đã kết nối sách nguồn.":"Đang kiểm tra tài liệu…")+'</p><div class="exam-source-load"><div><small>PDF · Sách đỏ</small><label class="exam-file-button">Chọn PDF đúng mã<input type="file" accept="application/pdf,.pdf" data-advanced-file="pdf"></label>'+link(p.pdf,"Tệp PDF gốc ↗")+'</div>'+["listening","speaking"].map((k,i)=>'<div><small>MP3 '+(i?"nói":"nghe")+'</small><label class="exam-file-button">Chọn MP3 đúng đề<input type="file" accept="audio/mpeg,.mp3" data-advanced-file="'+k+'"></label>'+link(p[k],"Tệp MP3 gốc ↗")+'<small data-advanced-status="'+k+'"></small></div>').join("")+'</div><p class="small-note">Nếu Drive không cho tải tự động, hãy tải tệp bằng tài khoản có quyền và chọn tệp tại đây. Tệp được xử lý trên thiết bị.</p><label class="small-note exam-advanced-cache"><input type="checkbox" id="advancedCache"> Lưu PDF và MP3 trên thiết bị</label><div class="exam-actions"><button class="btn secondary sm" data-advanced-retry="1">Tải lại nguồn</button><button class="btn secondary sm" data-advanced-preview="1">Mở sách Drive ↗</button><button class="btn secondary sm" data-advanced-clear="1">Xóa tệp đã lưu</button></div></details>';
 const nav='<aside class="panel exam-nav exam-native-nav"><div class="exam-native-nav-head"><h2>Danh sách câu hỏi</h2><strong id="advancedCount">0/98</strong></div><div class="bar"><span id="advancedProgress" style="width:0%"></span></div><div id="advancedNumbers"></div><div class="exam-native-legend"><span><i></i> Chưa làm</span><span><i class="done"></i> Đã làm</span><span><i class="active"></i> Đang chọn</span></div><p id="advancedSaved" class="small-note" role="status">Bài làm tự lưu</p><div class="exam-actions"><button class="btn secondary" data-action="advancedExit">Thoát đề</button><button class="btn secondary" data-advanced-restart="1">Làm lại</button></div><button class="btn secondary sm" data-advanced-result="1" '+(draft.finished?"":"hidden")+'>Kết quả</button>'+(draft.notes.some(x=>String(x||"").trim())?'<details><summary>Ghi chú phiên bản cũ</summary>'+draft.notes.map((v,i)=>v?'<p>Trang '+(i+1)+': '+esc(v)+'</p>':"").join("")+'</details>':"")+'</aside>';
 return '<div class="page-head duck-page-heading"><h1>HSK '+esc(draft.level)+' · Đề '+String(p.number).padStart(2,"0")+' · '+(draft.mode==="mock"?"Thi thử":"Luyện tập")+'</h1><p>Mã đề gốc: Sách đỏ · Bộ '+p.number+' · Đề cố định HSK 7–9</p></div><div class="exam-native-shell exam-advanced-shell" data-code="'+code+'">'+'<div id="advancedResult" hidden></div><div id="advancedSourceGroup">'+source+'</div><div class="exam-room exam-native-room"><section class="panel exam-paper exam-native-paper"><div class="exam-card-top"><span class="exam-native-label" id="advancedPageLabel"></span><span class="exam-clock" id="advancedElapsed">00:00:00</span></div><div class="exam-question-progress"><div class="bar"><span id="advancedQuestionProgress" style="width:'+(q/98*100)+'%"></span></div></div><h2 id="advancedQuestionTitle"></h2><p class="exam-instruction" id="advancedGroup"></p><div class="exam-native-loading" id="advancedPlaceholder" role="status">Đang chờ tài liệu được xác thực…</div><div id="advancedRecovery" class="advanced-recovery" hidden><strong>Chưa hiển thị được câu hỏi gốc</strong><p>Không thể bắt đầu khi nội dung đề chưa sẵn sàng. Chọn PDF sách đỏ hoặc mở đúng trang trong Drive.</p><div class="exam-actions"><button class="btn secondary sm" data-advanced-retry="1">Thử lại</button><label class="exam-file-button">Chọn PDF sách đỏ<input type="file" accept="application/pdf,.pdf" data-advanced-file="pdf"></label><a class="exam-source" id="advancedExternalLink" target="_blank" rel="noopener noreferrer">Mở trang nguồn ↗</a></div><button class="btn secondary sm" data-advanced-external="1">Tôi đã mở đúng đề ở tab khác</button></div><div class="exam-native-prompt exam-advanced-paper" id="advancedPrompt" hidden><canvas class="exam-crop" id="advancedCanvas" hidden></canvas><div id="advancedDriveView" hidden><p class="small-note">Nếu Drive không chuyển đúng trang, dùng số trang PDF hiển thị.</p><iframe title="Sách đề HSK 7–9" loading="lazy" style="width:100%;height:65vh;border:0"></iframe></div></div><div class="exam-actions advanced-source-nav"><button class="btn secondary sm" data-advanced-nav="-1">Trang nguồn trước</button><button class="btn secondary sm" data-advanced-nav="1">Trang nguồn sau</button>'+link(p.pdf,"PDF gốc ↗")+'</div><div id="advancedAnswer"></div><div id="advancedFeedback" role="status"></div><div class="exam-actions exam-native-actions"><button class="btn secondary" data-advanced-qnav="-1">Câu trước</button><button class="btn secondary" data-advanced-qnav="1">Câu tiếp theo</button><button class="btn" data-advanced-finish="1">Nộp bài</button></div></section>'+nav+'</div></div>';
}
function renderAnswer(){
 if(!draft)return;const p=draft.paper,q=draft.q,v=draft.answers[q-1],opts=options(p,q),type=kind(p,q),a=document.getElementById("advancedAnswer"),f=document.getElementById("advancedFeedback");if(!a||!f)return;
 const k=q<=73?p.objectiveKey[q-1]:"-",past=(draft.finished||draft.mode==="practice"&&!!v)&&k!=="-",disabled=draft.finished||past||!(sourceReady||draft.externalConfirmed)?" disabled":"";
 a.innerHTML=opts.length?'<div class="exam-answer-grid exam-native-options '+(opts.length===2?"boolean":"")+'">'+opts.map(x=>{const cls=past?(x===k?"correct":x===v?"wrong":""):(x===v?"selected":"");return '<button class="answer exam-native-option '+cls+'" data-advanced-choice="'+x+'" aria-pressed="'+(v===x)+'" '+(past||draft.finished?'data-locked="1"':'')+disabled+'><span class="exam-choice-label">'+(x==="T"?"✓ Đúng":x==="F"?"✕ Sai":x)+'</span></button>';}).join("")+'</div>':'<label class="exam-input-label" for="advancedResponse">'+(type==="speaking"?"Tự luyện nói theo audio · ghi nội dung để tự đối chiếu":type==="long"?"Bài viết của bạn · chưa chấm tự động":"Nhập đáp án bằng chữ Hán · tự đối chiếu")+'</label><textarea class="field" id="advancedResponse" rows="'+(type==="short"?2:6)+'" maxlength="12000"'+(draft.finished?' data-locked="1"':"")+disabled+'>'+esc(v)+'</textarea>';
 f.innerHTML=past?'<div class="feedback '+(v===k?"":"error")+'">'+(v===k?"✓ Chính xác":"Chưa chính xác · Đáp án: "+(k==="T"?"Đúng":k==="F"?"Sai":k))+'</div>':"";
}
function refreshGrid(){
 if(!draft)return;const el=document.getElementById("advancedNumbers"),count=document.getElementById("advancedCount");if(!el||!count)return;
 const n=draft.answers.filter(x=>x.trim()).length;count.textContent=n+"/98";const bar=document.getElementById("advancedProgress");if(bar)bar.style.width=(n/98*100)+"%";
 el.innerHTML=bands.map(([name,a,b,min],i)=>'<h3>'+name+" · "+["听力","阅读","书写","翻译","口语"][i]+'</h3><div class="exam-number-grid">'+Array.from({length:b-a+1},(_,i)=>{const q=a+i,k=q<=73?draft.paper.objectiveKey[q-1]:"-",v=draft.answers[q-1];return '<button class="exam-number '+(v.trim()?"filled ":"")+(q===draft.q?"current ":"")+(draft.finished&&k!=="-"?(v===k?"advanced-correct":"advanced-wrong"):"")+'" data-advanced-question="'+q+'" aria-label="Câu '+q+'" aria-current="'+(q===draft.q?'true':'false')+'">'+q+'</button>';}) .join("")+'</div>').join("");
}
function showResult(){
 const out=document.getElementById("advancedResult");if(!out||!draft)return;
 const review=!!draft.resultReview,show=draft.finished&&!review,root=document.querySelector(".exam-advanced-shell"),room=root?.querySelector(".exam-native-room"),source=document.getElementById("advancedSourceGroup");
 out.hidden=!show;if(room)room.hidden=show;if(source)source.hidden=show;
 const resultButton=root?.querySelector("[data-advanced-result]");if(resultButton)resultButton.hidden=!draft.finished;
 if(!show){out.innerHTML="";return;}setReady(false);
 const p=draft.paper,g=grade(p,draft.answers),manual=98-g.total,wrong=g.items.filter(x=>!x.ok);
 out.innerHTML='<section class="panel quiz-result"><span class="pill">'+(draft.mode==="mock"?"Thi thử":"Luyện tập")+'</span><div class="big-number">'+g.correct+' / '+g.total+'</div><h2>'+Math.round(g.correct/Math.max(1,g.total)*100)+'% câu khách quan đúng</h2><p>'+Math.floor(elapsed()/60)+' phút · '+wrong.length+' câu sai hoặc bỏ trống</p><div class="exam-score-parts">'+bands.map(([name,a,b])=>{const part=g.items.filter(x=>x.q>=a&&x.q<=b);return '<div><small>'+name+'</small><strong>'+(part.length?part.filter(x=>x.ok).length+"/"+part.length:"Tự đối chiếu")+'</strong></div>';}).join("")+'</div><p class="small-note">'+manual+' câu mở tự đánh giá; không quy đổi thành điểm HSK chính thức.</p><div class="exam-actions"><button class="btn secondary" data-action="advancedExit">Về kho đề</button><button class="btn" data-advanced-restart="1">Làm lại đề</button></div></section><section class="panel exam-history"><h2>Đối chiếu câu sai</h2>'+link(p.pdf,"Xem đáp án trong PDF ↗")+'<button class="btn secondary sm" data-advanced-review="1">Mở trang đáp án gốc</button>'+(wrong.length?wrong.map(x=>'<div class="exam-history-row"><b>Câu '+x.q+'</b><span>'+esc(x.answer||"Chưa trả lời")+'</span><strong>Đáp án '+esc(x.key==="T"?"Đúng":x.key==="F"?"Sai":x.key)+'</strong><button class="btn secondary sm" data-advanced-question="'+x.q+'">Xem câu</button></div>').join(""):'<p>Đúng toàn bộ phần khách quan.</p>')+'<h3>Phần tự đánh giá · chưa chấm tự động</h3>'+Array.from({length:98},(_,i)=>i+1).filter(q=>q>73||p.objectiveKey[q-1]==="-").map(q=>'<div class="exam-history-row"><b>Câu '+q+'</b><span>'+esc(draft.answers[q-1]||"Chưa trả lời")+'</span><button class="btn secondary sm" data-advanced-question="'+q+'">Xem câu</button></div>').join("")+'</section>';
}
function status(t){const n=document.getElementById("advancedStatus");if(n)n.textContent=t;}
async function engine(){if(!lib){lib=await import("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs");lib.GlobalWorkerOptions.workerSrc="https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";}return lib;}
async function load(file,remember=false){if(!file)return;if(remoteController){remoteController.abort();remoteController=null;loadSerial++;loading=false;}if(remoteTask){loadSerial++;remoteTask.destroy().catch(()=>{});remoteTask=null;loading=false;}if(loading)return;const token=++loadSerial;loading=true;setReady(false);updateAvailability();status("Đang kiểm tra sách gốc…");try{
 if(file.size!==size)throw Error("Tệp không phải bản sách đỏ 228.974.172 byte đã đối chiếu. Mở liên kết sách đỏ gốc để tải đúng bản.");
 const bytes=await file.arrayBuffer();const h=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");if(h!==hash)throw Error("Tệp khác bản sách đỏ đã đối chiếu. Dùng trình xem Drive nếu chỉ cần đọc sách.");
 const e=await engine();const next=await e.getDocument({data:new Uint8Array(bytes),isEvalSupported:false}).promise;if(next.numPages!==212){await next.destroy();throw Error("Sai số trang sách.");}
 if(token!==loadSerial){await next.destroy();return;}if(pdf)await pdf.destroy();pdf=next;remotePDF=false;remoteFailed=false;status("Sách gốc đã xác thực.");const drive=document.getElementById("advancedDriveView");if(drive)drive.hidden=true;await paint();if(remember)try{await cachePut(pdfKey,file);status("Đã xác thực và lưu PDF trên trình duyệt.");}catch(e){status("Đã mở PDF; không lưu được vào bộ nhớ thiết bị (có thể thiếu dung lượng).");}
 }catch(e){if(token===loadSerial){status("Không nạp được sách: "+e.message);showDriveFallback("Không mở được tệp: "+e.message);}}finally{if(token===loadSerial)loading=false;}}
function sourceURL(p,k){return "/api/advanced-source?paper="+p.number+"&kind="+k;}
function showDriveFallback(message){
 if(!draft)return;setReady(false);
 const view=document.getElementById("advancedDriveView"),ph=document.getElementById("advancedPlaceholder"),prompt=document.getElementById("advancedPrompt"),rec=document.getElementById("advancedRecovery"),url=document.getElementById("advancedExternalLink");
 if(view){view.hidden=true;view.querySelector("iframe")?.removeAttribute("src");}
 if(prompt)prompt.hidden=true;
 const canvas=document.getElementById("advancedCanvas");if(canvas){canvas.hidden=true;canvas.removeAttribute("data-rendered");}
 if(rec)rec.hidden=false;
 if(url)url.href=draft.paper.pdf.replace(/#.*$/,"")+"#page="+draft.sourcePage;
 if(ph){ph.hidden=false;ph.textContent=message||"Không mở được nguồn PDF trực tiếp. Hãy dùng bản sách đỏ có quyền truy cập. Đồng hồ đang dừng.";}
 updateAvailability();
}
async function autoSource(){
 if(!draft||pdf||loading)return;
 const p=draft.paper,token=++loadSerial;loading=true;remoteFailed=false;setReady(false);if(remoteController)remoteController.abort();remoteController=new AbortController();const controller=remoteController;const rec=document.getElementById("advancedRecovery");if(rec)rec.hidden=true;
 status("Đang kết nối sách gốc; ưu tiên tải theo từng phần…");
 try{
  const cached=await cacheGet(pdfKey).catch(()=>null);
  if(token!==loadSerial||!draft)return;
  if(cached){loading=false;await load(cached,false);if(!pdf&&draft&&draft.paper.number===p.number){remoteFailed=true;showDriveFallback();}return;}
  const url=sourceURL(p,"pdf"),probe=await fetch(url,{headers:{Range:"bytes=0-1023"},credentials:"omit",cache:"no-store",signal:AbortSignal.any([controller.signal,AbortSignal.timeout(18000)])});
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
  let openTimer;const next=await Promise.race([remoteTask.promise,new Promise((_,reject)=>{openTimer=setTimeout(()=>reject(Error("Quá thời gian mở PDF.")),25000);})]).finally(()=>clearTimeout(openTimer));
  if(token!==loadSerial){await next.destroy();return;}
  if(next.numPages!==212){await next.destroy();throw Error("Số trang không khớp sách gốc.");}
  pdf=next;remotePDF=true;status("Đã kết nối sách nguồn theo từng phần.");
  const v=document.getElementById("advancedDriveView");if(v)v.hidden=true;await paint();
 }catch(e){if(token===loadSerial){remoteFailed=true;if(remoteTask)remoteTask.destroy().catch(()=>{});status("Không tự mở được sách: "+e.message);showDriveFallback("Không tải được PDF gốc: "+e.message);}}
 finally{if(token===loadSerial){loading=false;remoteTask=null;}}
}
async function paint(){
 if(!draft)return;const r=++serial,p=draft.sourcePage,cv=document.getElementById("advancedCanvas"),ph=document.getElementById("advancedPlaceholder");if(!cv||!ph)return;
 const lab=document.getElementById("advancedPageLabel"),q=draft.q,g=groupFor(draft.paper,q),b=bands.find(x=>q>=x[1]&&q<=x[2]);
 lab.textContent=(draft.reviewMode?"Đáp án gốc":b[0]+" · "+["听力","阅读","书写","翻译","口语"][bands.indexOf(b)])+" · CÂU "+q+"/98";const bar=document.getElementById("advancedQuestionProgress");if(bar)bar.style.width=(q/98*100)+"%";document.querySelectorAll("[data-advanced-track]").forEach(el=>{el.hidden=el.dataset.advancedTrack!==(q>=94?"speaking":"listening");if(el.hidden)el.querySelector("audio")?.pause();});
 document.getElementById("advancedQuestionTitle").textContent="Câu "+q;
 document.getElementById("advancedGroup").textContent=(kind(draft.paper,q)==="tf"?"Nghe và xác định nhận định đúng hay sai.":kind(draft.paper,q)==="choice"?"Chọn đáp án đúng theo đề gốc.":kind(draft.paper,q)==="order"?"Chọn phương án tương ứng trong ngân hàng đáp án.":"Trả lời theo yêu cầu của đề gốc.")+" · PDF "+p+" (nhóm câu "+g[0]+"–"+g[1]+")";
 refreshGrid();renderAnswer();showResult();updateElapsed();
 document.querySelectorAll("[data-advanced-qnav]").forEach(el=>el.disabled=q+Number(el.dataset.advancedQnav)<1||q+Number(el.dataset.advancedQnav)>98);
 document.querySelectorAll("[data-advanced-nav]").forEach(el=>el.disabled=p+Number(el.dataset.advancedNav)<(draft.reviewMode?draft.paper.answerPage:draft.paper.pdfPage)||p+Number(el.dataset.advancedNav)>(draft.reviewMode?draft.paper.answerPage+4:draft.paper.pdfEnd));
 const view=document.getElementById("advancedDriveView");if(view&&!view.hidden){const f=view.querySelector("iframe"),url=previewURL(draft.paper,p);if(f.getAttribute("src")!==url)f.src=url;}
 const prompt=document.getElementById("advancedPrompt"),rec=document.getElementById("advancedRecovery");if(prompt)prompt.hidden=true;if(rec)rec.hidden=true;cv.hidden=true;cv.removeAttribute("data-rendered");ph.hidden=false;setReady(false);updateAvailability();ph.textContent=pdf?"Đang hiển thị trang…":remoteFailed?"Không tự mở được PDF. Mở sách gốc ở tab khác hoặc chọn tệp gốc.":"Đang kết nối và tải nội dung đề gốc…";
 if(!pdf){if(remoteFailed)showDriveFallback();return;}try{let pageTimer;const pg=await Promise.race([pdf.getPage(p),new Promise((_,reject)=>{pageTimer=setTimeout(()=>reject(Error("Không nhận được trang PDF.")),18000);})]).finally(()=>clearTimeout(pageTimer)),vp=pg.getViewport({scale:1.5}),temp=document.createElement("canvas");temp.width=Math.ceil(vp.width);temp.height=Math.ceil(vp.height);const task=pg.render({canvasContext:temp.getContext("2d"),viewport:vp});let timer;try{await Promise.race([task.promise,new Promise((_,reject)=>{timer=setTimeout(()=>{task.cancel();reject(Error("Trang nguồn tải quá lâu."));},18000);})]);}finally{clearTimeout(timer);}if(r!==serial||!draft||!cv.isConnected)return;cv.width=temp.width;cv.height=temp.height;cv.getContext("2d").drawImage(temp,0,0);const ctx=temp.getContext("2d"),sample=ctx.getImageData(0,0,temp.width,temp.height).data;let ink=0;for(let j=0;j<sample.length;j+=4*53){if(sample[j+3]>100&&Math.min(sample[j],sample[j+1],sample[j+2])<190)ink++;if(ink>10)break;}if(ink<=10)throw Error("Trang nguồn hiển thị trắng.");cv.setAttribute("data-rendered","1");cv.hidden=false;ph.hidden=true;if(prompt)prompt.hidden=false;if(view)view.hidden=true;if(rec)rec.hidden=true;setReady(true);updateAvailability();}catch(e){if(r===serial){showDriveFallback("Không hiển thị được trang PDF "+p+": "+e.message);}}
}
function mount(){const root=document.querySelector(".exam-advanced-shell");if(!root||!draft)return;const paper=draft.paper;for(const k of ["listening","speaking"]){const au=root.querySelector('[data-advanced-audio="'+k+'"]'),url=audios.get(draft.paper.number+":"+k);if(url){au.src=url;}else{au.preload="none";au.src=sourceURL(paper,k);audioStatus(k,"Đã gắn nguồn MP3 gốc. Bấm phát để kết nối.");cacheGet(audioKey(paper,k)).then(f=>{if(f&&root.isConnected&&draft?.paper.number===paper.number&&!audios.has(paper.number+":"+k))attachAudio(root,paper,k,f);}).catch(()=>{});}au.addEventListener("playing",()=>audioStatus(k,"Đang phát MP3 gốc."));au.addEventListener("error",()=>audioStatus(k,"Không mở được MP3 trực tiếp. Mở audio Drive hoặc chọn tệp gốc."));}
 if(!pdf&&!loading)autoSource();
 root.onchange=e=>{const k=e.target.dataset.advancedFile,file=e.target.files?.[0];if(!k||!file)return;if(k==="pdf")load(file,!!root.querySelector("#advancedCache")?.checked);else{const p=draft.paper,expected=expectedAudioSizes[p.number]?.[k==="listening"?0:1];if(expected&&file.size!==expected){audioStatus(k,"Kích thước khác MP3 gốc của đề này. Hãy tải đúng audio từ liên kết bên cạnh.");return;}attachAudio(root,p,k,file);if(root.querySelector("#advancedCache")?.checked)cachePut(audioKey(p,k),file).then(()=>audioStatus(k,"Đã nạp và lưu MP3 trên thiết bị.")).catch(()=>audioStatus(k,"Đã nạp MP3 nhưng không lưu được vào bộ nhớ."));}};
 root.oninput=e=>{if(e.target.id==="advancedResponse"&&draft&&!draft.finished&&(sourceReady||draft.externalConfirmed)){draft.answers[draft.q-1]=e.target.value;persist();refreshGrid();}};
 root.onclick=e=>{
  const b=e.target.closest("button");if(!b||!draft)return;
  if(b.dataset.advancedRetry){if(loading)return;if(remotePDF&&pdf){pdf.destroy().catch(()=>{});pdf=null;remotePDF=false;}if(!pdf)autoSource();else paint();return;}
  if(b.dataset.advancedPreview){window.open(draft.paper.pdf.replace(/#.*$/,"")+"#page="+draft.sourcePage,"_blank","noopener,noreferrer");return;}
  if(b.dataset.advancedExternal){draft.externalConfirmed=true;setReady(true);updateAvailability();const ph=document.getElementById("advancedPlaceholder");if(ph)ph.textContent="Đang trả lời theo tài liệu bạn đã mở ở tab khác.";return;}
  if(b.dataset.advancedClear){if(confirm("Xóa tệp nguồn đã lưu? Bài làm vẫn được giữ."))cacheClear().then(()=>status("Đã xóa tệp lưu trên thiết bị.")).catch(()=>status("Không xóa được kho tệp."));return;}
  if(b.dataset.advancedChoice!==undefined&&!draft.finished&&(sourceReady||draft.externalConfirmed)){const v=b.dataset.advancedChoice;if(options(draft.paper,draft.q).includes(v)&&!(draft.mode==="practice"&&draft.answers[draft.q-1])){draft.answers[draft.q-1]=v;persist();refreshGrid();renderAnswer();}return;}
  if(b.dataset.advancedQuestion!==undefined){if(draft.finished)draft.resultReview=true;setQuestion(Number(b.dataset.advancedQuestion));return;}
  if(b.dataset.advancedQnav!==undefined){setQuestion(draft.q+Number(b.dataset.advancedQnav));return;}
  if(b.dataset.advancedNav!==undefined){draft.externalConfirmed=false;draft.sourcePage=Math.min(draft.reviewMode?draft.paper.answerPage+4:draft.paper.pdfEnd,Math.max(draft.reviewMode?draft.paper.answerPage:draft.paper.pdfPage,draft.sourcePage+Number(b.dataset.advancedNav)));persist();paint();return;}
  if(b.dataset.advancedFinish){if(draft.finished){showResult();return;}if(!(sourceReady||draft.externalConfirmed))return;if(!confirm("Nộp bài? Câu chưa trả lời được ghi nhận bỏ trống. Các câu tự luận cần tự đối chiếu."))return;setReady(false);draft.finished=true;draft.resultReview=false;draft.finishedAt=Date.now();persist();paint();return;}
  if(b.dataset.advancedRestart){if(!confirm("Làm lại đề và xóa câu trả lời hiện tại?"))return;draft.answers=Array(98).fill("");draft.finished=false;draft.resultReview=false;draft.finishedAt=0;draft.started=Date.now();draft.elapsedMs=0;draft.runningSince=0;setQuestion(1);return;}
  if(b.dataset.advancedResult){draft.resultReview=false;paint();return;}
  if(b.dataset.advancedReview){if(!draft.finished)return;draft.resultReview=true;draft.reviewMode=true;draft.sourcePage=draft.paper.answerPage+(draft.q>=48?1:0);paint();return;}
 };
 paint();
}
setInterval(updateElapsed,1000);
window.HSKAdvancedRoom={start,exit,render,mount,historyInfo,grade,kind,groupFor,active:()=>!!draft};
})();