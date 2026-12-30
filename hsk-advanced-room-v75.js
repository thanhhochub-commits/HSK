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
// Seconds where questions 1-40 (listening) and 92-98 (speaking) start in each paper's MP3, measured from its pauses.
// Questions that share one passage and have no spoken question of their own start at the passage.
const cues={1:{listening:[56.9,56.9,56.9,56.9,56.9,264.3,264.3,264.3,264.3,264.3,437.2,646.4,666.4,686.9,705.3,724.3,747.2,979.7,1000.2,1021.4,1042.9,1064,1095.1,1294.8,1315.2,1333.4,1354.5,1373.8,1397.6,1654,1673.1,1691.2,1714,1733.1,1755.7,1958.9,1980.2,1999.9,2031,2051.2],speaking:[57.7,269.2,471.8,866.7,998.1,1034.4,1171.9]},
 2:{listening:[87.5,87.5,87.5,87.5,87.5,288.8,288.8,288.8,288.8,288.8,471.6,696.2,717.2,737.6,757.4,777.2,800.9,1031.4,1051.7,1073.2,1093.7,1112.2,1145.8,1356.5,1376.5,1397.4,1417.5,1436.8,1461,1717.2,1735.3,1756,1777.5,1799.5,1822.8,2029.4,2050.6,2069.3,2089.9,2111.3],speaking:[57.7,269.2,471.8,866.7,1010.8,1046.9,1185]},
 3:{listening:[56.8,56.8,56.8,56.8,56.8,253.7,253.7,253.7,253.7,253.7,426.6,675.3,694.2,713.2,732.2,753.9,778.6,991.1,1011.6,1032.6,1052.2,1072,1104.9,1321.5,1340.9,1359.8,1379.7,1397.7,1421,1669.2,1688.7,1710.5,1728.4,1750.8,1775.7,1984.2,2004.8,2024.1,2044.2,2066],speaking:[57.7,269.2,471.8,866.7,1002.9,1038,1174.8]},
 4:{listening:[56.9,56.9,56.9,56.9,56.9,270.8,270.8,270.8,270.8,270.8,450.2,669.7,692.8,713.4,733.9,752.6,777.8,1000.2,1025.1,1046,1065,1085,1118.8,1333.2,1351.4,1370.7,1390.5,1409,1433.7,1696,1715.9,1736.9,1754.5,1772.1,1797.4,2014.7,2034.9,2056.9,2076.9,2097],speaking:[57.7,269.2,471.8,866.7,1004.2,1042.8,1180.5]},
 5:{listening:[56.7,56.7,56.7,56.7,56.7,243.9,243.9,243.9,243.9,243.9,429.7,671.1,690.9,708.4,728.4,747.7,772.4,1048.5,1068.6,1087.5,1109.5,1130.8,1165,1372.5,1392.8,1414.2,1438.3,1457.5,1485,1725.4,1746.1,1768.3,1789.5,1810,1835.4,2052.5,2072.2,2095,2113.5,2131.3],speaking:[57.7,269.2,471.8,866.7,1000.1,1038.2,1172.9]}};
function playFrom(root,q){
 const k=q<=40?"listening":"speaking",at=cues[draft.paper.number]?.[k][q<=40?q-1:q-92],au=root.querySelector('[data-advanced-audio="'+k+'"]');
 if(!au||speakingRecorder?.session.active?.rec.state==="recording")return;
 root.querySelectorAll("audio").forEach(a=>{if(a!==au)a.pause();});
 if(at===undefined){au.pause();au.onloadedmetadata=null;return;}
 if(!au.paused&&au.lastCue===at&&au.lastNumber!==q){au.lastNumber=q;const sm=au.closest("[data-advanced-track]")?.querySelector(".exam-native-audio-title small");if(sm)sm.textContent="Đang ở câu "+q;return;}
 au.lastCue=at;au.lastNumber=q;
 const go=()=>{au.currentTime=at;};
 au.onloadedmetadata=au.readyState?null:()=>{au.onloadedmetadata=null;go();};
 if(au.readyState)go();
 const sm2=au.closest("[data-advanced-track]")?.querySelector(".exam-native-audio-title small");if(sm2)sm2.textContent="Nghe từ câu "+q;
 window.HSKExamNative.playAudio(au);
}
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
function updateAvailability(){if(!draft)return;const allow=sourceReady||draft.externalConfirmed;document.querySelectorAll("[data-advanced-choice],#advancedResponse").forEach(el=>{if(!draft.finished&&!el.dataset.locked)el.disabled=!allow;});const submit=document.querySelector("[data-advanced-finish]");if(submit)submit.disabled=!allow&&!draft.finished;speakingRecorder?.sync();}
let speakingRecorder=null;
function speakingId(d=draft){return d?"advanced:"+d.paper.number+":"+d.mode+":"+d.started:"";}
function speakingOpts(d=draft){return {code:"H79-"+String(d.paper.number).padStart(2,"0"),first:94,last:98,id:speakingId(d),onRecordingChange:(n,removed)=>{if(draft===d&&!d.finished){d.speechRecorded=[...new Set([...(d.speechRecorded||[]),n])].filter(x=>!removed||x!==n);persist();refreshGrid();}}};}
function finishAdvanced(){
 if(!draft||draft.finished)return;
 if(speakingRecorder?.session.active){const d=draft,rec=speakingRecorder.session.active.rec;if(rec.state==="recording")rec.stop();setTimeout(()=>{if(draft===d)finishAdvanced();},300);return;}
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
 const data={notes:draft.notes,answers:draft.answers,speechRecorded:draft.speechRecorded||[],q:draft.q,sourcePage:draft.reviewMode?(draft.questionPage||draft.paper.pdfPage):draft.sourcePage,zoom:draft.zoom||100,started:draft.started,elapsedMs:elapsed()*1000,deadline:draft.deadline||0,timing:draft.timing,limitMinutes:draft.limitMinutes,paused:!!draft.paused,finished:!!draft.finished,finishedAt:draft.finishedAt,mode:draft.mode,heard:draft.heard};
 localStorage.setItem(savedKey(draft.paper,draft.mode),JSON.stringify(data));
 if(draft.finished)localStorage.setItem(savedKey(draft.paper,draft.mode,true),JSON.stringify(data));
 }catch(e){status("Không lưu được bài làm trên thiết bị.");}
}
function start(paper,level,mode,settings,resume=false,review=false){
 sourceReady=false;remoteFailed=false;if(preparedPaper!==null&&preparedPaper!==paper.number){if(pdf)pdf.destroy().catch(()=>{});pdf=null;preparedPaper=null;}
 mode=mode==="mock"?"mock":"practice";
 const a=review?readSaved(paper,mode,true):resume?readSaved(paper,mode):{},q=Math.min(98,Math.max(1,Number(a.q)||1));
 const timing=a.timing||settings?.timing||(mode==="mock"?"standard":"unlimited"),limitMinutes=Math.max(0,Number(a.limitMinutes??settings?.limitMinutes??(mode==="mock"?210:0))||0);
 draft={paper,level,mode,timing,limitMinutes,q,sourcePage:Math.min(paper.pdfEnd,Math.max(paper.pdfPage,Number(a.sourcePage)||paper.pdfPage)),questionPage:Math.min(paper.pdfEnd,Math.max(paper.pdfPage,Number(a.sourcePage)||paper.pdfPage)),zoom:Math.min(200,Math.max(75,Number(a.zoom)||100)),notes:Array.isArray(a.notes)?a.notes:[],answers:Array.from({length:98},(_,i)=>String(a.answers?.[i]||"")),speechRecorded:Array.isArray(a.speechRecorded)?a.speechRecorded.filter(n=>Number.isInteger(n)&&n>=94&&n<=98):[],started:Number(a.started)||Date.now(),elapsedMs:Math.max(0,Number(a.elapsedMs)||0),deadline:mode==="mock"&&limitMinutes?(Number(a.deadline)||0):0,paused:mode==="practice"&&!!a.paused,runningSince:0,externalConfirmed:false,finished:!!a.finished,finishedAt:Number(a.finishedAt)||0,reviewOnly:review,heard:a.heard||{}};
 if(draft.finished&&!draft.finishedAt)draft.finishedAt=Date.now();persist();
}
function advancedClockHtml(){if(!draft.limitMinutes)return "";return '<div class="duck-exam-timing"><span class="exam-clock" id="advancedElapsed">--:--:--</span>'+(draft.mode==="practice"?'<button type="button" class="btn secondary sm" data-advanced-pause="1" disabled>'+(draft.paused?"Tiếp tục giờ":"Tạm dừng giờ")+'</button>':'')+'<small id="advancedTimeNotice" role="status"></small></div>';}
function grade(p,a){const items=[];for(let q=1;q<=73;q++){const k=p.objectiveKey[q-1];if(k==="-")continue;items.push({q,key:k,answer:String(a[q-1]||""),ok:a[q-1]===k});}return {total:items.length,correct:items.filter(x=>x.ok).length,items};}
function setQuestion(q){if(!draft)return;draft.q=Math.min(98,Math.max(1,q));if(draft.q>=94)speakingRecorder?.select(draft.q);persist();refreshAnswers();}
function exit(){setReady(false);speakingRecorder?.dispose();speakingRecorder=null;persist();draft=null;if(remoteController){remoteController.abort();remoteController=null;}serial++;loadSerial++;loading=false;if(remoteTask){remoteTask.destroy().catch(()=>{});remoteTask=null;}if((remotePDF||preparedPaper!==null)&&pdf){pdf.destroy().catch(()=>{});pdf=null;remotePDF=false;preparedPaper=null;}document.querySelectorAll(".exam-advanced-shell audio").forEach(a=>a.pause());}
function render(){
 if(!draft)return "";const p=draft.paper,code="H79-"+String(p.number).padStart(2,"0"),q=draft.q;
 const prevIc='<svg class="hz-qnav-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
 const nextIc='<svg class="hz-qnav-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
 const source=["listening","speaking"].map((k,i)=>window.HSKExamLayout.player({
  title:i?"Bài nghe phần nói":"Bài nghe phần nghe",
  subtitle:"Chọn câu hoặc kéo thanh phát.",
  attrs:'data-advanced-track="'+k+'"',
  media:'<audio data-advanced-audio="'+k+'" controls preload="none" aria-label="Bài nghe '+(i?"phần nói":"phần nghe")+' · Đề '+p.number+'"></audio>',
  actions:'<div class="exam-actions hz-qnav-group"><button type="button" class="btn secondary sm hz-qnav-btn hz-qnav-prev" data-advanced-qnav="-1">'+prevIc+'<span>Câu trước</span></button><button type="button" class="btn secondary sm hz-qnav-btn hz-qnav-next" data-advanced-qnav="1"><span>Câu sau</span>'+nextIc+'</button></div>',
  status:'<div class="exam-audio-error" data-advanced-audio-error="'+k+'" hidden><small data-advanced-status="'+k+'"></small><button type="button" class="btn secondary sm" data-advanced-audio-retry="'+k+'">Tải lại âm thanh</button></div>'
 })).join("");
 const nav='<aside class="panel exam-nav exam-native-nav"><div class="exam-native-nav-head"><h2>Danh sách câu hỏi</h2><strong id="advancedCount">0/98</strong></div><div class="bar"><span id="advancedProgress" style="width:0%"></span></div><div id="advancedNumbers" class="exam-native-nav-scroll"></div><div class="exam-native-legend"><span><i></i> Chưa làm</span><span><i class="done"></i> Đã làm</span><span><i class="active"></i> Đang chọn</span></div><div class="exam-actions exam-native-actions"><button class="btn exam-submit-btn" data-advanced-finish="1">Nộp bài</button><button class="btn secondary exam-back-btn" data-action="advancedExit">Về kho đề</button></div><button class="btn secondary sm" data-advanced-result="1" '+(draft.finished?"":"hidden")+'>Kết quả</button>'+(draft.notes.some(x=>String(x||"").trim())?'<details><summary>Ghi chú đã lưu</summary>'+draft.notes.map((v,i)=>v?'<p>Trang '+(i+1)+': '+esc(v)+'</p>':"").join("")+'</details>':"")+'</aside>';
 return '<div class="page-head duck-page-heading"><h1>HSK 7–9 · Đề '+String(p.number).padStart(2,"0")+' · '+(draft.mode==="mock"?"Thi":"Thử")+'</h1><p>Đọc đề và chọn đáp án.</p></div><div class="exam-native-shell exam-advanced-shell" data-code="'+code+'">'+'<div id="advancedResult" hidden></div><div class="exam-room exam-native-room exam-independent-room exam-question-mode"><div class="exam-independent-answers"><section class="panel exam-paper exam-native-paper"><div class="exam-card-top"><span class="exam-native-label" id="advancedPageLabel"></span>'+advancedClockHtml()+'</div><div class="exam-question-progress"><div class="bar"><span id="advancedQuestionProgress" style="width:'+(q/98*100)+'%"></span></div></div><h2 id="advancedQuestionTitle"></h2><p class="exam-instruction" id="advancedGroup"></p><div class="exam-question-content" id="advancedQuestionContent" aria-live="polite"></div><div id="advancedAnswer"></div><div id="advancedFeedback" role="status"></div><div id="advancedSourceGroup"><div id="advancedSpeakingRecorder" hidden></div>'+source+'</div></section>'+nav+'</div></div></div>';
}
function renderAnswer(){
 if(!draft)return;const p=draft.paper,q=draft.q,v=draft.answers[q-1],opts=options(p,q),type=kind(p,q),a=document.getElementById("advancedAnswer"),f=document.getElementById("advancedFeedback");if(!a||!f)return;
 const k=q<=73?p.objectiveKey[q-1]:"-",past=(draft.finished||draft.mode==="practice"&&!!v)&&k!=="-",disabled=draft.finished||past||!(sourceReady||draft.externalConfirmed)?" disabled":"";
 a.innerHTML=opts.length?'<div class="exam-answer-grid exam-native-options '+(opts.length===2?"boolean":"")+'">'+opts.map(x=>{const cls=past?(x===k?"correct":x===v?"wrong":""):(x===v?"selected":"");return '<button class="answer exam-native-option '+cls+'" data-advanced-choice="'+x+'" aria-pressed="'+(v===x)+'" '+(past||draft.finished?'data-locked="1"':'')+disabled+'><span class="exam-choice-label">'+(x==="T"?"✓ Đúng":x==="F"?"✕ Sai":x)+'</span></button>';}).join("")+'</div>':'<label class="exam-input-label" for="advancedResponse">'+(type==="speaking"?"Luyện nói theo audio và thu âm ở phần phía trên":type==="long"?"Bài viết của bạn":"Nhập đáp án bằng chữ Hán")+'</label><textarea class="field" id="advancedResponse" rows="'+(type==="short"?2:6)+'" maxlength="12000"'+(draft.finished?' data-locked="1"':"")+disabled+'>'+esc(v)+'</textarea>';
 attachChoiceText();
 f.innerHTML=past?'<div class="feedback '+(v===k?"":"error")+'">'+(v===k?"✓ Chính xác":"Chưa chính xác · Đáp án: "+(k==="T"?"Đúng":k==="F"?"Sai":k))+'</div>':"";
}
function refreshGrid(){
 if(!draft)return;const el=document.getElementById("advancedNumbers"),count=document.getElementById("advancedCount");if(!el||!count)return;
 const n=draft.answers.filter((x,i)=>x.trim()||draft.speechRecorded?.includes(i+1)).length;count.textContent=n+"/98";const bar=document.getElementById("advancedProgress");if(bar)bar.style.width=(n/98*100)+"%";
 const existing=el.querySelectorAll("[data-advanced-question]");if(existing.length===98){existing.forEach(button=>{const q=Number(button.dataset.advancedQuestion),k=q<=73?draft.paper.objectiveKey[q-1]:"-",v=draft.answers[q-1];button.className="exam-number "+(v.trim()||draft.speechRecorded?.includes(q)?"filled ":"")+(q===draft.q?"current ":"")+(draft.finished&&k!=="-"?(v===k?"advanced-correct":"advanced-wrong"):"");button.setAttribute("aria-current",String(q===draft.q));});return;}
 el.innerHTML=bands.map(([name,a,b,min],i)=>'<h3>'+name+" · "+["听力","阅读","书写","翻译","口语"][i]+'</h3><div class="exam-number-grid">'+Array.from({length:b-a+1},(_,i)=>{const q=a+i,k=q<=73?draft.paper.objectiveKey[q-1]:"-",v=draft.answers[q-1];return '<button class="exam-number '+(v.trim()||draft.speechRecorded?.includes(q)?"filled ":"")+(q===draft.q?"current ":"")+(draft.finished&&k!=="-"?(v===k?"advanced-correct":"advanced-wrong"):"")+'" data-advanced-question="'+q+'" aria-label="Câu '+q+'" aria-current="'+(q===draft.q?'true':'false')+'">'+q+'</button>';}) .join("")+'</div>').join("");
}

/* HSK 7–9 practice: no official IRT or level prediction from partial answer key. */
/* Automatic practice estimates: equal weight within each skill, never official IRT.
   Unknown answered items remain ungraded; blank items receive zero. */
function advancedAutomaticScore(p,answers,spoken=[]){
 const g=grade(p,answers),byQuestion=new Map(g.items.map(x=>[x.q,x]));
 const skills=bands.map(([name,start,end])=>{
  let correct=0,known=0,pending=0;
  for(let q=start;q<=end;q++){const item=byQuestion.get(q);if(item){known++;if(item.ok)correct++;}else if(String(answers[q-1]??"").trim()||spoken.includes(q))pending++;}
  const count=end-start+1,points=Math.round(100*correct/count),upper=Math.round(100*(correct+pending)/count);
  return {name,count,correct,known,pending,points,upper};
 });
 return {skills,points:skills.reduce((t,x)=>t+x.points,0),upper:skills.reduce((t,x)=>t+x.upper,0),pending:skills.reduce((t,x)=>t+x.pending,0)};
}
function advancedPracticeLabel(p,a){const s=advancedAutomaticScore(p,a.answers||[],a.speechRecorded||[]);return s.points+"/500 · "+(s.pending?"Tạm tính":"Ước tính");}
function advancedPracticeHTML(p,a,g){
 const s=advancedAutomaticScore(p,a.answers||[],a.speechRecorded||[]);
 return '<div id="advancedHskPracticeScore" class="exam-clean-score"><h2>Kết quả luyện đề HSK 7–9</h2><div class="exam-clean-skills exam-clean-skills-advanced">'+s.skills.map(x=>'<div class="exam-clean-skill"><h3>'+x.name+'</h3><span class="exam-clean-count">'+(x.known?x.correct+"/"+x.count+" câu đúng":x.pending?x.pending+" câu chưa chấm":"0/"+x.count+" câu đúng")+'</span><strong>'+x.points+'<span>/100</span></strong>'+(x.pending?'<span class="exam-clean-count">'+(x.known?x.pending+" câu chưa chấm":"Chưa có điểm tự luận")+'</span>':'')+'</div>').join("")+'</div><div class="exam-clean-total"><h3>Tổng điểm '+(s.pending?"tạm tính":"ước tính")+'</h3><strong>'+s.points+'<span>/500</span></strong>'+(s.pending?'<p>'+s.pending+' câu chưa chấm · khoảng '+s.points+'–'+s.upper+'/500</p>':'')+'<p>Điểm luyện tập, không phải điểm thi HSK chính thức.</p></div></div>';
}

function showResult(){
 const out=document.getElementById("advancedResult");if(!out||!draft)return;
 const review=!!draft.resultReview,show=draft.finished&&!review,root=document.querySelector(".exam-advanced-shell"),room=root?.querySelector(".exam-native-room"),source=document.getElementById("advancedSourceGroup");
 out.hidden=!show;if(room)room.hidden=show;if(source)source.hidden=show;
 const resultButton=root?.querySelector("[data-advanced-result]");if(resultButton)resultButton.hidden=!draft.finished;
 if(!show){out.innerHTML="";delete out.dataset.resultStamp;return;}setReady(false);if(out.dataset.resultStamp===String(draft.finishedAt)&&out.childElementCount)return;out.dataset.resultStamp=String(draft.finishedAt);
 const p=draft.paper,g=grade(p,draft.answers),manual=98-g.total,wrong=g.items.filter(x=>!x.ok);
 out.innerHTML='<section class="panel quiz-result exam-clean-result">'+advancedPracticeHTML(p,draft,g)+'<div class="exam-actions"><button class="btn secondary" data-action="advancedExit">Về kho đề</button><button class="btn" data-advanced-restart="1">Làm lại đề</button></div></section><section class="panel exam-history"><h2>Các câu sai</h2>'+(wrong.length?wrong.map(x=>'<div class="exam-history-row"><b>Câu '+x.q+'</b><span>'+esc(x.answer||"Chưa trả lời")+'</span><strong>Đáp án '+esc(x.key==="T"?"Đúng":x.key==="F"?"Sai":x.key)+'</strong><button class="btn secondary sm" data-advanced-question="'+x.q+'">Xem câu</button></div>').join(""):'<p>Đúng toàn bộ phần khách quan.</p>')+'<h3>Các câu không chấm tự động</h3>'+Array.from({length:98},(_,i)=>i+1).filter(q=>q>73||p.objectiveKey[q-1]==="-").map(q=>'<div class="exam-history-row"><b>Câu '+q+'</b><span>'+esc(draft.answers[q-1]||"Chưa trả lời")+'</span><button class="btn secondary sm" data-advanced-question="'+q+'">Xem câu</button></div>').join("")+'</section>';
 if(window.HSKFreeAI){const items=Array.from({length:6},(_,i)=>({number:88+i,answer:String(draft.answers[87+i]||"").trim()})).filter(x=>x.answer);if(items.length){const host=document.createElement("div");out.append(host);void window.HSKFreeAI.mountText(host,{kind:"advanced",level:7,code:"H79-"+String(p.number).padStart(2,"0"),items});}const host=document.createElement("div");out.append(host);window.HSKFreeAI.mountRecorder(host,{...speakingOpts(),resultOnly:true});}
}
function status(t){const n=document.getElementById("advancedStatus");if(n)n.textContent=t;}
function sourceURL(p,k){return "/api/advanced-source?paper="+p.number+"&kind="+k;}
function refreshAnswers(auto=true){
 if(!draft||!document.getElementById("advancedQuestionTitle"))return;
 const q=draft.q,g=groupFor(draft.paper,q),b=bands.find(x=>q>=x[1]&&q<=x[2]);
 document.getElementById("advancedPageLabel").textContent=b[0]+" · "+["听力","阅读","书写","翻译","口语"][bands.indexOf(b)]+" · Câu "+q+"/98";
 document.getElementById("advancedQuestionTitle").textContent="Câu "+q;
 document.getElementById("advancedGroup").textContent=(kind(draft.paper,q)==="tf"?"Nghe và xác định nhận định đúng hay sai.":kind(draft.paper,q)==="choice"?"Chọn đáp án đúng.":kind(draft.paper,q)==="order"?"Chọn phương án trong ngân hàng đáp án.":"Trả lời theo nội dung câu hỏi.")+" · Nhóm câu "+g[0]+"–"+g[1];
 const bar=document.getElementById("advancedQuestionProgress");if(bar)bar.style.width=(q/98*100)+"%";
 refreshGrid();renderAnswer();showResult();updateElapsed();updateAvailability();const recording=document.getElementById("advancedSpeakingRecorder");if(recording)recording.hidden=q<94||draft.finished;speakingRecorder?.sync();
 if(auto)void paintPage();
 document.querySelectorAll("[data-advanced-qnav]").forEach(el=>el.disabled=q+Number(el.dataset.advancedQnav)<1||q+Number(el.dataset.advancedQnav)>98);
}
function attachChoiceText(){} // Choices are read from the PDF, not copied into HTML.
async function paintPage(){
 if(!draft||draft.finished&&!draft.resultReview)return false;
 const slot=document.getElementById("advancedQuestionContent");if(!slot||!window.HSKExamPDF)return false;
 const d=draft,code="H79-"+String(d.paper.number).padStart(2,"0");
 const ready=()=>{if(draft!==d||!slot.isConnected)return;setReady(true);status("Đề đã sẵn sàng.");updateAvailability();};
 if(!slot.querySelector(".duck-pdf-reader"))window.HSKExamPDF.mountFor(code,slot,ready);
 if(window.HSKExamPDF.isReady(code))ready();
 return window.HSKExamPDF.isReady(code);
}
async function paint(){refreshAnswers(false);return paintPage();}
function mount(){const root=document.querySelector(".exam-advanced-shell");if(!root||!draft)return; speakingRecorder?.dispose();speakingRecorder=null;const paper=draft.paper;const recorder=root.querySelector("#advancedSpeakingRecorder");if(recorder&&!draft.finished&&window.HSKFreeAI)speakingRecorder=window.HSKFreeAI.mountRecorder(recorder,{...speakingOpts(),onSelect:n=>{setQuestion(n);playFrom(root,n);},deferGrade:true,canRecord:()=>!!draft&&!draft.finished&&draft.q>=94&&(sourceReady||draft.externalConfirmed),pauseSource:()=>root.querySelectorAll("audio").forEach(a=>a.pause())});for(const k of ["listening","speaking"]){const au=root.querySelector('[data-advanced-audio="'+k+'"]'),url=audios.get(draft.paper.number+":"+k);if(url){au.src=url;}else{au.preload="none";au.src=sourceURL(paper,k);audioStatus(k,"Bấm phát để bắt đầu bài nghe.");cacheGet(audioKey(paper,k)).then(f=>{if(f&&root.isConnected&&draft?.paper.number===paper.number&&!audios.has(paper.number+":"+k))attachAudio(root,paper,k,f);}).catch(()=>{});}au.addEventListener("play",()=>root.querySelectorAll("audio").forEach(other=>{if(other!==au)other.pause();}));au.addEventListener("playing",()=>audioStatus(k,""));au.addEventListener("error",()=>audioStatus(k,"Chưa tải được bài nghe. Hãy thử lại."));
 const times=cues[paper.number]?.[k],first=k==="listening"?1:92;
 function sync(event){
  if(!root.isConnected||!draft||!times||au.seeking||au.onloadedmetadata||(au.paused&&event.type==="timeupdate")||speakingRecorder?.session.active)return;
  const i=Math.max(0,times.findLastIndex(at=>at<=au.currentTime+.025));
  const n=times[draft.q-first]===times[i]?draft.q:first+times.indexOf(times[i]);
  au.lastCue=times[i];au.lastNumber=n;
  if(n!==draft.q)setQuestion(n);
  const label=au.closest("[data-advanced-track]")?.querySelector(".exam-native-audio-title small");
  const text="Đang ở câu "+n;if(label&&label.textContent!==text)label.textContent=text;
 }
 au.addEventListener("timeupdate",sync);
 au.addEventListener("seeked",sync);}
 window.HSKExamLayout?.enhancePlayers?.(root);

 root.onchange=e=>{const k=e.target.dataset.advancedFile,file=e.target.files?.[0];if(!k||!file)return;if(k==="pdf"){return;}else{const p=draft.paper,expected=expectedAudioSizes[p.number]?.[k==="listening"?0:1];if(expected&&file.size!==expected){audioStatus(k,"Tệp MP3 này không đúng với đề đang làm.");return;}attachAudio(root,p,k,file);if(root.querySelector("#advancedCache")?.checked)cachePut(audioKey(p,k),file).then(()=>audioStatus(k,"Đã nạp và lưu MP3 trên thiết bị.")).catch(()=>audioStatus(k,"Đã nạp MP3 nhưng không lưu được vào bộ nhớ."));}};
 root.oninput=e=>{if(e.target.id==="advancedResponse"&&draft&&!draft.finished&&(sourceReady||draft.externalConfirmed)){draft.answers[draft.q-1]=e.target.value;persist();refreshGrid();}};
 root.onclick=e=>{
  const b=e.target.closest("button");if(!b||!draft)return;
  if(b.dataset.advancedAudioRetry){const au=root.querySelector('[data-advanced-audio="'+b.dataset.advancedAudioRetry+'"]');if(au){audioStatus(b.dataset.advancedAudioRetry,"");au.load();window.HSKExamNative.playAudio(au);}return;}if(b.dataset.advancedRetry){paint();return;}
  if(b.dataset.advancedClear){if(confirm("Xóa tệp bài nghe đã lưu? Bài làm vẫn được giữ."))cacheClear().then(()=>status("Đã xóa tệp lưu trên thiết bị.")).catch(()=>status("Không xóa được kho tệp."));return;}
  if(b.dataset.advancedChoice!==undefined&&!draft.finished&&(sourceReady||draft.externalConfirmed)){const v=b.dataset.advancedChoice;if(options(draft.paper,draft.q).includes(v)&&!(draft.mode==="practice"&&draft.answers[draft.q-1])){draft.answers[draft.q-1]=v;persist();refreshGrid();renderAnswer();}return;}
  if(b.dataset.advancedQuestion!==undefined){if(draft.finished)draft.resultReview=true;setQuestion(Number(b.dataset.advancedQuestion));playFrom(root,draft.q);return;}
  if(b.dataset.advancedQnav!==undefined){setQuestion(draft.q+Number(b.dataset.advancedQnav));playFrom(root,draft.q);return;}
  
  if(b.dataset.advancedPause){if(draft.mode!=="practice"||!draft.limitMinutes||draft.finished||!sourceReady)return;if(draft.paused){draft.paused=false;draft.runningSince=Date.now();}else{stopPracticeClock();draft.paused=true;}persist();updateElapsed();return;}
  if(b.dataset.advancedFinish){if(draft.finished){showResult();return;}if(!(sourceReady||draft.externalConfirmed))return;if(!confirm("Nộp bài? Câu chưa trả lời sẽ tính là bỏ trống."))return;finishAdvanced();return;}
  if(b.dataset.advancedRestart){if(!confirm("Làm lại đề và xóa câu trả lời hiện tại?"))return;speakingRecorder?.dispose();window.HSKFreeAI?.clearSession(speakingId());speakingRecorder=null;draft.answers=Array(98).fill("");draft.speechRecorded=[];root.querySelectorAll("audio").forEach(a=>{a.pause();a.currentTime=0;for(const k in draft.heard)delete draft.heard[k];});draft.finished=false;draft.resultReview=false;draft.finishedAt=0;draft.started=Date.now();draft.elapsedMs=0;draft.runningSince=0;draft.deadline=0;draft.paused=false;draft.reviewOnly=false;draft.reviewMode=false;draft.sourcePage=draft.paper.pdfPage;draft.questionPage=draft.sourcePage;const recorder=root.querySelector("#advancedSpeakingRecorder");if(recorder&&window.HSKFreeAI)speakingRecorder=window.HSKFreeAI.mountRecorder(recorder,{...speakingOpts(),deferGrade:true,canRecord:()=>!!draft&&!draft.finished&&draft.q>=94&&(sourceReady||draft.externalConfirmed),pauseSource:()=>root.querySelectorAll("audio").forEach(a=>a.pause())});setQuestion(1);paintPage();return;}
  if(b.dataset.advancedResult){draft.resultReview=false;refreshAnswers();return;}


 };
 paint();
}
setInterval(updateElapsed,1000);
window.HSKAdvancedRoom={start,exit,render,mount,historyInfo,savedInfo,grade,kind,groupFor,active:()=>!!draft};
})();
