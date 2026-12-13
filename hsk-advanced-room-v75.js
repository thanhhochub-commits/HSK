/* Local scanned-paper workspace. No copied exams or fabricated scores. */
(function(){
"use strict";
const esc=s=>String(s??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const key="hsk-duck-advanced-v75",hash="d0fa82e4baa365716d6d47ee4ef7fe7f33f4cb80c784edaff45945419e17f1cd",size=228974172;
let groupRenderToken=0;
let draft=null,pdf=null,lib=null,loading=false,serial=0,loadSerial=0,cachePromise=null,remoteTask=null,remoteFailed=false,remotePDF=false,sourceReady=false,remoteController=null,preparedPaper=null;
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
function audioStatus(k,msg){const n=document.querySelector('[data-advanced-status="'+k+'"]'),box=document.querySelector('[data-advanced-audio-error="'+k+'"]');if(n)n.textContent=msg;if(box)box.hidden=!/Chưa tải|Không tải|Kích thước khác/.test(msg);}
function attachAudio(root,p,k,file){if(!draft||draft.paper.number!==p.number||!root.isConnected)return;const id=p.number+":"+k,old=audios.get(id);if(old)URL.revokeObjectURL(old);const url=URL.createObjectURL(file);audios.set(id,url);const au=root.querySelector('[data-advanced-audio="'+k+'"]');if(au){au.src=url;audioStatus(k,"Đã nạp âm thanh. Bấm phát để nghe.");}}

const bands=[["Nghe",1,40,30],["Đọc",41,87,60],["Viết",88,89,55],["Dịch",90,93,41],["Nói",94,98,24]];
const groupFor=(p,q)=>p.questionGroups.find(g=>q>=g[0]&&q<=g[1]);
const kind=(p,q)=>q<=10?"tf":q<=73&&p.objectiveKey[q-1]!=="-"?q>=69?"order":"choice":q<=87?"short":q<=93?"long":"speaking";
const options=(p,q)=>kind(p,q)==="tf"?["T","F"]:kind(p,q)==="choice"?["A","B","C","D"]:kind(p,q)==="order"?["A","B","C","D","E","F","G"]:[];
function elapsed(){
 if(!draft)return 0;
 if(draft.mode==="mock"&&!draft.finished&&draft.deadline&&draft.limitMinutes){const max=draft.limitMinutes*60;return Math.min(max,Math.max(0,max-Math.ceil((draft.deadline-Date.now())/1000)));}
 return Math.max(0,Math.floor(((draft.elapsedMs||0)+(draft.runningSince?Date.now()-draft.runningSince:0))/1000));
}
function stopPracticeClock(){if(draft?.runningSince){draft.elapsedMs=(draft.elapsedMs||0)+Math.max(0,Date.now()-draft.runningSince);draft.runningSince=0;}}
function setReady(ready){
 sourceReady=ready;if(!draft)return;
 if(draft.mode==="mock"&&draft.limitMinutes){if(ready&&!draft.finished&&!draft.deadline)draft.deadline=Date.now()+Math.max(0,draft.limitMinutes*60000-(draft.elapsedMs||0));}
 else if(ready&&!draft.finished&&!draft.paused&&!draft.runningSince)draft.runningSince=Date.now();
 else if(!ready||draft.finished||draft.paused)stopPracticeClock();
 updateElapsed();persist();
}
function updateAvailability(){if(!draft)return;const allow=sourceReady||draft.externalConfirmed;document.querySelectorAll("[data-advanced-choice],#advancedResponse").forEach(el=>{if(!draft.finished&&!el.dataset.locked)el.disabled=!allow;});const submit=document.querySelector("[data-advanced-finish]");if(submit)submit.disabled=!allow&&!draft.finished;}
function finishAdvanced(){
 if(!draft||draft.finished)return;
 const seconds=elapsed();draft.finished=true;draft.elapsedMs=seconds*1000;draft.runningSince=0;draft.finishedAt=Date.now();draft.resultReview=false;draft.paused=false;sourceReady=false;
 document.querySelectorAll(".exam-advanced-shell audio").forEach(a=>a.pause());
 persist();if(document.querySelector(".exam-advanced-shell"))refreshAnswers(false);
}
function updateElapsed(){
 if(!draft)return;
 const e=document.getElementById("advancedElapsed"),limit=Number(draft.limitMinutes)||0;
 if(!limit)return;
 const t=Math.max(0,limit*60-elapsed());
 if(e)e.textContent=String(Math.floor(t/3600)).padStart(2,"0")+":"+String(Math.floor(t/60)%60).padStart(2,"0")+":"+String(t%60).padStart(2,"0");
 const pause=document.querySelector("[data-advanced-pause]"),note=document.getElementById("advancedTimeNotice");
 if(pause){pause.disabled=!sourceReady||draft.finished||t===0;pause.textContent=draft.paused?"Tiếp tục giờ":"Tạm dừng giờ";}
 if(note)note.textContent=draft.finished?"":!sourceReady&&!draft.deadline?"Bắt đầu khi đề sẵn sàng":t===0&&draft.mode==="practice"?"Đã hết thời gian · Bạn vẫn có thể làm tiếp.":draft.paused?"Đồng hồ đang tạm dừng":"";
 if(draft.mode==="mock"&&!draft.finished&&draft.deadline&&Date.now()>=draft.deadline)finishAdvanced();
}
function savedKey(p,mode,finished=false){return key+":"+p.number+":"+mode+(finished?":result":"");}
function readJSON(k){try{return JSON.parse(localStorage.getItem(k)||"null");}catch(e){return null;}}
function readSaved(p,mode,finished=false){
 const current=readJSON(savedKey(p,mode,finished));if(current)return current;
 const legacy=readJSON(key+":"+p.number);
 return legacy&&(legacy.mode||"practice")===mode&&!!legacy.finished===finished?legacy:{};
}
function savedInfo(p,mode){const a=readSaved(p,mode);return Array.isArray(a.answers)&&!a.finished?a:null;}
function historyInfo(p){
 const completed=["practice","mock"].map(mode=>({...readSaved(p,mode,true),mode})).filter(a=>a.finished).sort((a,b)=>(b.finishedAt||0)-(a.finishedAt||0));
 const pending=["practice","mock"].map(mode=>({...readSaved(p,mode),mode})).filter(a=>Array.isArray(a.answers)).sort((a,b)=>b.answers.filter(Boolean).length-a.answers.filter(Boolean).length);
 const a=completed[0]||pending[0]||{};
 return {count:Array.isArray(a.answers)?a.answers.filter(v=>String(v||"").trim()).length:0,page:Number(a.sourcePage)||p.pdfPage,finished:!!a.finished,mode:a.mode,score:a.finished?advancedPracticeLabel(p,a):""};
}
function persist(){
 if(!draft||draft.reviewOnly)return;
 try{
 const data={notes:draft.notes,answers:draft.answers,q:draft.q,sourcePage:draft.reviewMode?(draft.questionPage||draft.paper.pdfPage):draft.sourcePage,zoom:draft.zoom||100,started:draft.started,elapsedMs:elapsed()*1000,deadline:draft.deadline||0,timing:draft.timing,limitMinutes:draft.limitMinutes,paused:!!draft.paused,finished:!!draft.finished,finishedAt:draft.finishedAt,mode:draft.mode};
 localStorage.setItem(savedKey(draft.paper,draft.mode),JSON.stringify(data));
 if(draft.finished)localStorage.setItem(savedKey(draft.paper,draft.mode,true),JSON.stringify(data));
 }catch(e){status("Không lưu được bài làm trên thiết bị.");}
}
function start(paper,level,mode,settings,resume=false,review=false){
 sourceReady=false;remoteFailed=false;if(preparedPaper!==null&&preparedPaper!==paper.number){if(pdf)pdf.destroy().catch(()=>{});pdf=null;preparedPaper=null;}
 mode=mode==="mock"?"mock":"practice";
 const a=review?readSaved(paper,mode,true):resume?readSaved(paper,mode):{},q=Math.min(98,Math.max(1,Number(a.q)||1));
 const timing=a.timing||settings?.timing||(mode==="mock"?"standard":"unlimited"),limitMinutes=Math.max(0,Number(a.limitMinutes??settings?.limitMinutes??(mode==="mock"?210:0))||0);
 draft={paper,level,mode,timing,limitMinutes,q,sourcePage:Math.min(paper.pdfEnd,Math.max(paper.pdfPage,Number(a.sourcePage)||paper.pdfPage)),questionPage:Math.min(paper.pdfEnd,Math.max(paper.pdfPage,Number(a.sourcePage)||paper.pdfPage)),zoom:Math.min(200,Math.max(75,Number(a.zoom)||100)),notes:Array.isArray(a.notes)?a.notes:[],answers:Array.from({length:98},(_,i)=>String(a.answers?.[i]||"")),started:Number(a.started)||Date.now(),elapsedMs:Math.max(0,Number(a.elapsedMs)||0),deadline:mode==="mock"&&limitMinutes?(Number(a.deadline)||0):0,paused:mode==="practice"&&!!a.paused,runningSince:0,externalConfirmed:false,finished:!!a.finished,finishedAt:Number(a.finishedAt)||0,reviewOnly:review};
 if(draft.finished&&!draft.finishedAt)draft.finishedAt=Date.now();persist();
}
function advancedClockHtml(){if(!draft.limitMinutes)return "";return '<div class="duck-exam-timing"><span class="exam-clock" id="advancedElapsed">--:--:--</span>'+(draft.mode==="practice"?'<button type="button" class="btn secondary sm" data-advanced-pause="1" disabled>'+(draft.paused?"Tiếp tục giờ":"Tạm dừng giờ")+'</button>':'')+'<small id="advancedTimeNotice" role="status"></small></div>';}
function grade(p,a){const items=[];for(let q=1;q<=73;q++){const k=p.objectiveKey[q-1];if(k==="-")continue;items.push({q,key:k,answer:String(a[q-1]||""),ok:a[q-1]===k});}return {total:items.length,correct:items.filter(x=>x.ok).length,items};}
function setQuestion(q){if(!draft)return;draft.q=Math.min(98,Math.max(1,q));persist();refreshAnswers();}
function exit(){setReady(false);persist();draft=null;if(remoteController){remoteController.abort();remoteController=null;}serial++;loadSerial++;loading=false;if(remoteTask){remoteTask.destroy().catch(()=>{});remoteTask=null;}if((remotePDF||preparedPaper!==null)&&pdf){pdf.destroy().catch(()=>{});pdf=null;remotePDF=false;preparedPaper=null;}document.querySelectorAll(".exam-advanced-shell audio").forEach(a=>a.pause());}
function render(){
 if(!draft)return "";const p=draft.paper,code="H79-"+String(p.number).padStart(2,"0"),q=draft.q;
 const source=["listening","speaking"].map((k,i)=>'<div class="exam-native-audio" data-advanced-track="'+k+'" '+""+'><div class="exam-native-audio-title"><span class="exam-native-label">AUDIO PHẦN '+(i?"NÓI · 口语":"NGHE · 听力")+'</span><strong>Audio gốc toàn bộ phần '+(i?"nói":"nghe")+'</strong><small>Phát liên tục theo đề gốc; không tự cắt hoặc giả lập thời điểm từng câu.</small></div><audio data-advanced-audio="'+k+'" controls preload="none" aria-label="Audio '+(i?"nói":"nghe")+' đề '+p.number+'"></audio><div class="exam-audio-error" data-advanced-audio-error="'+k+'" hidden><small data-advanced-status="'+k+'"></small><button type="button" class="btn secondary sm" data-advanced-audio-retry="'+k+'">Tải lại âm thanh</button></div></div>').join("");
 const nav='<aside class="panel exam-nav exam-native-nav"><div class="exam-native-nav-head"><h2>Danh sách câu hỏi</h2><strong id="advancedCount">0/98</strong></div><div class="bar"><span id="advancedProgress" style="width:0%"></span></div><div id="advancedNumbers" class="exam-native-nav-scroll"></div><div class="exam-native-legend"><span><i></i> Chưa làm</span><span><i class="done"></i> Đã làm</span><span><i class="active"></i> Đang chọn</span></div><p id="advancedSaved" class="small-note" role="status">Bài làm tự lưu</p><div class="exam-actions"><button class="btn secondary" data-action="advancedExit">Thoát đề</button><button class="btn secondary" data-advanced-restart="1">Làm lại</button></div><button class="btn secondary sm" data-advanced-result="1" '+(draft.finished?"":"hidden")+'>Kết quả</button>'+(draft.notes.some(x=>String(x||"").trim())?'<details><summary>Ghi chú phiên bản cũ</summary>'+draft.notes.map((v,i)=>v?'<p>Trang '+(i+1)+': '+esc(v)+'</p>':"").join("")+'</details>':"")+'</aside>';
 return '<div class="page-head duck-page-heading"><h1>HSK 7–9 · Đề '+String(p.number).padStart(2,"0")+' · '+(draft.mode==="mock"?"Chấm sau khi nộp":"Chấm ngay")+'</h1><p>Bộ đề '+p.number+' · Đề cố định HSK 7–9</p></div><div class="exam-native-shell exam-advanced-shell" data-code="'+code+'">'+'<div id="advancedResult" hidden></div><div id="advancedSourceGroup">'+source+'</div><div class="exam-room exam-native-room exam-independent-room exam-question-mode"><div class="exam-independent-answers"><section class="panel exam-paper exam-native-paper"><div class="exam-card-top"><span class="exam-native-label" id="advancedPageLabel"></span>'+advancedClockHtml()+'</div><div class="exam-question-progress"><div class="bar"><span id="advancedQuestionProgress" style="width:'+(q/98*100)+'%"></span></div></div><h2 id="advancedQuestionTitle"></h2><p class="exam-instruction" id="advancedGroup"></p><div class="exam-question-content" id="advancedQuestionContent" aria-live="polite"></div><div id="advancedAnswer"></div><div id="advancedFeedback" role="status"></div><div class="exam-actions exam-native-actions"><button class="btn secondary" data-advanced-qnav="-1">Câu trước</button><button class="btn secondary" data-advanced-qnav="1">Câu tiếp theo</button><button class="btn" data-advanced-finish="1">Nộp bài</button></div></section>'+nav+'</div></div></div>';
}
function renderAnswer(){
 if(!draft)return;const p=draft.paper,q=draft.q,v=draft.answers[q-1],opts=options(p,q),type=kind(p,q),a=document.getElementById("advancedAnswer"),f=document.getElementById("advancedFeedback");if(!a||!f)return;
 const k=q<=73?p.objectiveKey[q-1]:"-",past=(draft.finished||draft.mode==="practice"&&!!v)&&k!=="-",disabled=draft.finished||past||!(sourceReady||draft.externalConfirmed)?" disabled":"";
 a.innerHTML=opts.length?'<div class="exam-answer-grid exam-native-options '+(opts.length===2?"boolean":"")+'">'+opts.map(x=>{const cls=past?(x===k?"correct":x===v?"wrong":""):(x===v?"selected":"");return '<button class="answer exam-native-option '+cls+'" data-advanced-choice="'+x+'" aria-pressed="'+(v===x)+'" '+(past||draft.finished?'data-locked="1"':'')+disabled+'><span class="exam-choice-label">'+(x==="T"?"✓ Đúng":x==="F"?"✕ Sai":x)+'</span></button>';}).join("")+'</div>':'<label class="exam-input-label" for="advancedResponse">'+(type==="speaking"?"Tự luyện nói theo audio · ghi nội dung để tự đối chiếu":type==="long"?"Bài viết của bạn · chưa chấm tự động":"Nhập đáp án bằng chữ Hán · tự đối chiếu")+'</label><textarea class="field" id="advancedResponse" rows="'+(type==="short"?2:6)+'" maxlength="12000"'+(draft.finished?' data-locked="1"':"")+disabled+'>'+esc(v)+'</textarea>';
 attachChoiceText();
 f.innerHTML=past?'<div class="feedback '+(v===k?"":"error")+'">'+(v===k?"✓ Chính xác":"Chưa chính xác · Đáp án: "+(k==="T"?"Đúng":k==="F"?"Sai":k))+'</div>':"";
}
function refreshGrid(){
 if(!draft)return;const el=document.getElementById("advancedNumbers"),count=document.getElementById("advancedCount");if(!el||!count)return;
 const n=draft.answers.filter(x=>x.trim()).length;count.textContent=n+"/98";const bar=document.getElementById("advancedProgress");if(bar)bar.style.width=(n/98*100)+"%";
 const existing=el.querySelectorAll("[data-advanced-question]");if(existing.length===98){existing.forEach(button=>{const q=Number(button.dataset.advancedQuestion),k=q<=73?draft.paper.objectiveKey[q-1]:"-",v=draft.answers[q-1];button.className="exam-number "+(v.trim()?"filled ":"")+(q===draft.q?"current ":"")+(draft.finished&&k!=="-"?(v===k?"advanced-correct":"advanced-wrong"):"");button.setAttribute("aria-current",String(q===draft.q));});return;}
 el.innerHTML=bands.map(([name,a,b,min],i)=>'<h3>'+name+" · "+["听力","阅读","书写","翻译","口语"][i]+'</h3><div class="exam-number-grid">'+Array.from({length:b-a+1},(_,i)=>{const q=a+i,k=q<=73?draft.paper.objectiveKey[q-1]:"-",v=draft.answers[q-1];return '<button class="exam-number '+(v.trim()?"filled ":"")+(q===draft.q?"current ":"")+(draft.finished&&k!=="-"?(v===k?"advanced-correct":"advanced-wrong"):"")+'" data-advanced-question="'+q+'" aria-label="Câu '+q+'" aria-current="'+(q===draft.q?'true':'false')+'">'+q+'</button>';}) .join("")+'</div>').join("");
}

/* HSK 7–9 practice: no official IRT or level prediction from partial answer key. */
function advancedPracticeTotal(values){
 const a=Array.from({length:5},(_,i)=>values?.[i]);
 return a.every(v=>Number.isInteger(v)&&v>=0&&v<=100)?a.reduce((x,y)=>x+y,0):null;
}
function advancedScoreKey(p,a){return key+":self-score:"+p.number+":"+a.mode+":"+a.finishedAt;}
function advancedScores(p,a){return a?.finished&&a.finishedAt?readJSON(advancedScoreKey(p,a))||{}:{};}
function advancedPracticeLabel(p,a){const total=advancedPracticeTotal(advancedScores(p,a)),g=grade(p,a.answers||[]);return total===null?g.correct+"/"+g.total+" câu khách quan · Chờ chấm":total+"/500 · Tự đánh giá";}
function advancedPracticeHTML(p,a,g){
 const values=advancedScores(p,a),total=advancedPracticeTotal(values);
 return '<section class="panel exam-history" id="advancedHskPracticeScore"><h2>Điểm luyện tập HSK 7–9</h2><div class="big-number" id="advancedHskTotal">'+(total===null?"Chưa đủ điểm":total+" / 500")+'</div><p class="small-note">Mỗi kỹ năng tối đa 100 điểm. Số câu đúng chỉ phản ánh phần có đáp án. Nhập điểm đánh giá toàn bộ kỹ năng từ giáo viên hoặc tự đánh giá; không dùng tỷ lệ câu khách quan làm điểm chuẩn hóa.</p>'+bands.map(([name,start,end],i)=>{const part=g.items.filter(x=>x.q>=start&&x.q<=end),v=values[i];return '<div class="exam-history-row"><b>'+name+' / 100</b><span>'+(part.length?part.filter(x=>x.ok).length+"/"+part.length+" câu khách quan đúng · ":"")+(end-start+1-part.length)+' câu cần đánh giá thêm</span><label>Điểm <input class="field" style="width:6em" type="number" inputmode="numeric" min="0" max="100" step="1" data-advanced-hsk-score="'+i+'" aria-label="Điểm '+name+'" value="'+(Number.isInteger(v)&&v>=0&&v<=100?v:"")+'"></label></div>';}).join("")+'<p class="small-note" id="advancedHskScoreStatus" role="status">Không suy ra cấp HSK 7, 8 hay 9 vì điểm chính thức dùng IRT. <a href="https://www.chinesetest.cn/HSK/7-9" target="_blank" rel="noopener noreferrer">Thang điểm CTI</a>.</p></section>';
}
function advancedScoreChange(el){
 if(!draft?.finished)return;
 const i=Number(el.dataset.advancedHskScore),values=advancedScores(draft.paper,draft),v=el.value.trim()===""?null:Number(el.value),note=document.getElementById("advancedHskScoreStatus");
 if(!Number.isInteger(i)||i<0||i>4)return;
 if(v!==null&&(!Number.isInteger(v)||v<0||v>100)){el.value=values[i]??"";if(note)note.textContent="Nhập số nguyên từ 0 đến 100.";return;}
 if(!draft.finishedAt){if(note)note.textContent="Bài cũ thiếu mã lượt thi, không thể lưu điểm riêng.";el.value=values[i]??"";return;}
 values[i]=v;
 try{localStorage.setItem(advancedScoreKey(draft.paper,draft),JSON.stringify(values));}catch(e){if(note)note.textContent="Không lưu được điểm trên thiết bị.";return;}
 const total=advancedPracticeTotal(values),out=document.getElementById("advancedHskTotal");if(out)out.textContent=total===null?"Chưa đủ điểm":total+" / 500";
 if(note)note.textContent="Đã lưu điểm tự đánh giá. Không xác định cấp HSK chính thức.";
}

function showResult(){
 const out=document.getElementById("advancedResult");if(!out||!draft)return;
 const review=!!draft.resultReview,show=draft.finished&&!review,root=document.querySelector(".exam-advanced-shell"),room=root?.querySelector(".exam-native-room"),source=document.getElementById("advancedSourceGroup");
 out.hidden=!show;if(room)room.hidden=show;if(source)source.hidden=show;
 const resultButton=root?.querySelector("[data-advanced-result]");if(resultButton)resultButton.hidden=!draft.finished;
 if(!show){out.innerHTML="";return;}setReady(false);
 const p=draft.paper,g=grade(p,draft.answers),manual=98-g.total,wrong=g.items.filter(x=>!x.ok);
 out.innerHTML='<section class="panel quiz-result"><span class="pill">'+(draft.mode==="mock"?"Chấm sau khi nộp":"Chấm ngay")+'</span><div class="big-number">'+g.correct+' / '+g.total+'</div><h2>'+Math.round(g.correct/Math.max(1,g.total)*100)+'% câu khách quan đúng</h2><p>'+(draft.timing==="unlimited"?"":Math.floor(elapsed()/60)+" phút · ")+wrong.length+' câu sai hoặc bỏ trống</p><div class="exam-score-parts">'+bands.map(([name,a,b])=>{const part=g.items.filter(x=>x.q>=a&&x.q<=b);return '<div><small>'+name+'</small><strong>'+(part.length?part.filter(x=>x.ok).length+"/"+part.length:"Tự đối chiếu")+'</strong></div>';}).join("")+'</div><p class="small-note">'+manual+' câu mở tự đánh giá; không quy đổi thành điểm HSK chính thức.</p><div class="exam-actions"><button class="btn secondary" data-action="advancedExit">Về kho đề</button><button class="btn" data-advanced-restart="1">Làm lại đề</button></div></section>'+advancedPracticeHTML(p,draft,g)+'<section class="panel exam-history"><h2>Đối chiếu câu sai</h2>'+(wrong.length?wrong.map(x=>'<div class="exam-history-row"><b>Câu '+x.q+'</b><span>'+esc(x.answer||"Chưa trả lời")+'</span><strong>Đáp án '+esc(x.key==="T"?"Đúng":x.key==="F"?"Sai":x.key)+'</strong><button class="btn secondary sm" data-advanced-question="'+x.q+'">Xem câu</button></div>').join(""):'<p>Đúng toàn bộ phần khách quan.</p>')+'<h3>Phần tự đánh giá · chưa chấm tự động</h3>'+Array.from({length:98},(_,i)=>i+1).filter(q=>q>73||p.objectiveKey[q-1]==="-").map(q=>'<div class="exam-history-row"><b>Câu '+q+'</b><span>'+esc(draft.answers[q-1]||"Chưa trả lời")+'</span><button class="btn secondary sm" data-advanced-question="'+q+'">Xem câu</button></div>').join("")+'</section>';
}
function status(t){const n=document.getElementById("advancedStatus");if(n)n.textContent=t;}
function sourceURL(p,k){return "/api/advanced-source?paper="+p.number+"&kind="+k;}
function refreshAnswers(auto=true){
 if(!draft||!document.getElementById("advancedQuestionTitle"))return;
 const q=draft.q,g=groupFor(draft.paper,q),b=bands.find(x=>q>=x[1]&&q<=x[2]);
 document.getElementById("advancedPageLabel").textContent=b[0]+" · "+["听力","阅读","书写","翻译","口语"][bands.indexOf(b)]+" · CÂU "+q+"/98";
 document.getElementById("advancedQuestionTitle").textContent="Câu "+q;
 document.getElementById("advancedGroup").textContent=(kind(draft.paper,q)==="tf"?"Nghe và xác định nhận định đúng hay sai.":kind(draft.paper,q)==="choice"?"Chọn đáp án đúng.":kind(draft.paper,q)==="order"?"Chọn phương án trong ngân hàng đáp án.":"Trả lời theo nội dung câu hỏi.")+" · Nhóm câu "+g[0]+"–"+g[1];
 const bar=document.getElementById("advancedQuestionProgress");if(bar)bar.style.width=(q/98*100)+"%";
 refreshGrid();renderAnswer();showResult();updateElapsed();updateAvailability();
 if(auto)void paintPage();
 document.querySelectorAll("[data-advanced-qnav]").forEach(el=>el.disabled=q+Number(el.dataset.advancedQnav)<1||q+Number(el.dataset.advancedQnav)>98);
}
function attachChoiceText(){} // Choices are read from the PDF, not copied into HTML.
async function paintPage(){
 if(!draft||draft.finished&&!draft.resultReview)return false;
 const slot=document.getElementById("advancedQuestionContent");if(!slot||!window.HSKExamPDF)return false;
 const d=draft,code="H79-"+String(d.paper.number).padStart(2,"0");
 const ready=()=>{if(draft!==d||!slot.isConnected)return;setReady(true);status("Tài liệu PDF đã sẵn sàng.");updateAvailability();};
 if(!slot.querySelector(".duck-pdf-reader"))window.HSKExamPDF.mountFor(code,slot,ready);
 if(window.HSKExamPDF.isReady(code))ready();
 return window.HSKExamPDF.isReady(code);
}
async function paint(){refreshAnswers(false);return paintPage();}
function mount(){const root=document.querySelector(".exam-advanced-shell");if(!root||!draft)return;const paper=draft.paper;for(const k of ["listening","speaking"]){const au=root.querySelector('[data-advanced-audio="'+k+'"]'),url=audios.get(draft.paper.number+":"+k);if(url){au.src=url;}else{au.preload="none";au.src=sourceURL(paper,k);audioStatus(k,"Bấm phát để bắt đầu bài nghe.");cacheGet(audioKey(paper,k)).then(f=>{if(f&&root.isConnected&&draft?.paper.number===paper.number&&!audios.has(paper.number+":"+k))attachAudio(root,paper,k,f);}).catch(()=>{});}au.addEventListener("playing",()=>audioStatus(k,"Đang phát bài nghe."));au.addEventListener("error",()=>audioStatus(k,"Chưa tải được bài nghe. Hãy thử lại."));}

 root.onchange=e=>{if(e.target.dataset.advancedHskScore!==undefined){advancedScoreChange(e.target);return;}const k=e.target.dataset.advancedFile,file=e.target.files?.[0];if(!k||!file)return;if(k==="pdf"){return;}else{const p=draft.paper,expected=expectedAudioSizes[p.number]?.[k==="listening"?0:1];if(expected&&file.size!==expected){audioStatus(k,"Kích thước khác MP3 gốc của đề này. Hãy tải đúng audio từ liên kết bên cạnh.");return;}attachAudio(root,p,k,file);if(root.querySelector("#advancedCache")?.checked)cachePut(audioKey(p,k),file).then(()=>audioStatus(k,"Đã nạp và lưu MP3 trên thiết bị.")).catch(()=>audioStatus(k,"Đã nạp MP3 nhưng không lưu được vào bộ nhớ."));}};
 root.oninput=e=>{if(e.target.id==="advancedResponse"&&draft&&!draft.finished&&(sourceReady||draft.externalConfirmed)){draft.answers[draft.q-1]=e.target.value;persist();refreshGrid();}};
 root.onclick=e=>{
  const b=e.target.closest("button");if(!b||!draft)return;
  if(b.dataset.advancedAudioRetry){const au=root.querySelector('[data-advanced-audio="'+b.dataset.advancedAudioRetry+'"]');if(au){au.load();audioStatus(b.dataset.advancedAudioRetry,"Đang tải lại âm thanh.");au.play().catch(()=>{});}return;}if(b.dataset.advancedRetry){paint();return;}
  if(b.dataset.advancedClear){if(confirm("Xóa tệp nguồn đã lưu? Bài làm vẫn được giữ."))cacheClear().then(()=>status("Đã xóa tệp lưu trên thiết bị.")).catch(()=>status("Không xóa được kho tệp."));return;}
  if(b.dataset.advancedChoice!==undefined&&!draft.finished&&(sourceReady||draft.externalConfirmed)){const v=b.dataset.advancedChoice;if(options(draft.paper,draft.q).includes(v)&&!(draft.mode==="practice"&&draft.answers[draft.q-1])){draft.answers[draft.q-1]=v;persist();refreshGrid();renderAnswer();}return;}
  if(b.dataset.advancedQuestion!==undefined){if(draft.finished)draft.resultReview=true;setQuestion(Number(b.dataset.advancedQuestion));return;}
  if(b.dataset.advancedQnav!==undefined){setQuestion(draft.q+Number(b.dataset.advancedQnav));return;}
  
  if(b.dataset.advancedPause){if(draft.mode!=="practice"||!draft.limitMinutes||draft.finished||!sourceReady)return;if(draft.paused){draft.paused=false;draft.runningSince=Date.now();}else{stopPracticeClock();draft.paused=true;}persist();updateElapsed();return;}
  if(b.dataset.advancedFinish){if(draft.finished){showResult();return;}if(!(sourceReady||draft.externalConfirmed))return;if(!confirm("Nộp bài? Câu chưa trả lời được ghi nhận bỏ trống. Các câu tự luận cần tự đối chiếu."))return;finishAdvanced();return;}
  if(b.dataset.advancedRestart){if(!confirm("Làm lại đề và xóa câu trả lời hiện tại?"))return;draft.answers=Array(98).fill("");draft.finished=false;draft.resultReview=false;draft.finishedAt=0;draft.started=Date.now();draft.elapsedMs=0;draft.runningSince=0;draft.deadline=0;draft.paused=false;draft.reviewOnly=false;draft.reviewMode=false;draft.sourcePage=draft.paper.pdfPage;draft.questionPage=draft.sourcePage;setQuestion(1);paintPage();return;}
  if(b.dataset.advancedResult){draft.resultReview=false;refreshAnswers();return;}


 };
 paint();
}
setInterval(updateElapsed,1000);
window.HSKAdvancedRoom={start,exit,render,mount,historyInfo,savedInfo,grade,kind,groupFor,active:()=>!!draft};
})();
