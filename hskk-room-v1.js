/* Separate HSKK practice workspace. Recordings stay on the user's device. */
(function(){
"use strict";
const configs={
 basic:{name:"Sơ cấp",cn:"初级",minutes:17,parts:[["Nghe và nhắc lại",15,4],["Nghe và trả lời",10,3],["Trả lời câu hỏi",2,3]]},
 intermediate:{name:"Trung cấp",cn:"中级",minutes:21,parts:[["Nghe và nhắc lại",10,3],["Nhìn tranh nói",2,4],["Trả lời câu hỏi",2,4]]},
 advanced:{name:"Cao cấp",cn:"高级",minutes:24,parts:[["Nghe và thuật lại",3,7],["Đọc thành tiếng",1,2],["Trả lời câu hỏi",2,5]]}
};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rows=()=>window.HSKKSourceCatalog||[];
const params=()=>new URLSearchParams(location.hash.split("?")[1]||"");
const currentLevel=()=>Object.hasOwn(configs,params().get("level"))?params().get("level"):"basic";
const href=(level,code="")=>"#exam?library=1&kind=hskk&level="+level+(code?"&paper="+code:"");
const storageKey="hsk-duck-hskk-history-v1";
function history(){try{return JSON.parse(localStorage.getItem(storageKey)||"{}")||{};}catch(e){return {};}}
function saveDone(code){try{const h=history();h[code]={count:(Number(h[code]?.count)||0)+1,at:new Date().toISOString()};localStorage.setItem(storageKey,JSON.stringify(h));return true;}catch(e){return false;}}
function tabs(kind){return '<nav class="hskk-kind-tabs" aria-label="Loại kỳ thi"><a class="'+(kind==="hsk"?"selected":"")+'" href="#exam?library=1" '+(kind==="hsk"?'aria-current="page"':'')+'><b>HSK</b><span>Nghe · Đọc · Viết</span></a><a class="'+(kind==="hskk"?"selected":"")+'" href="'+href(currentLevel())+'" '+(kind==="hskk"?'aria-current="page"':'')+'><b>HSKK</b><span>Khẩu ngữ</span></a></nav>';}
const label=p=>"Đề "+String(p.number).padStart(2,"0");
const total=c=>c.parts.reduce((a,p)=>a+p[1],0);
const filterOptions=[["all","Tất cả"],["new","Chưa làm"],["done","Đã làm"],["ready","Có thể làm"]];
function currentFilter(){const f=params().get("filter");return filterOptions.some(x=>x[0]===f)?f:"all";}
const prevChevron='<svg class="hz-qnav-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
const nextChevron='<svg class="hz-qnav-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
const playIconSvg='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/></svg>';
const pauseIconSvg='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5.5" width="4" height="13" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.5" y="5.5" width="4" height="13" rx="1.2" fill="currentColor" stroke="none"/></svg>';
const volOnSvg='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="none"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.5a7.8 7.8 0 0 1 0 11"/></svg>';
const volOffSvg='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="none"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
function fmtAudioTime(sec){
 if(!Number.isFinite(sec)||sec<0)return "0:00";
 const s=Math.floor(sec),h=Math.floor(s/3600),m=Math.floor((s%3600)/60),r=s%60;
 return h?h+":"+String(m).padStart(2,"0")+":"+String(r).padStart(2,"0"):m+":"+String(r).padStart(2,"0");
}
function upgradePlayer(section){
 if(!section||section.dataset.hzAudioUpgraded==="1")return;
 const audio=section.querySelector("audio"),ui=section.querySelector("[data-hz-audio-ui]");
 if(!audio||!ui)return;
 section.dataset.hzAudioUpgraded="1";
 section.classList.add("hz-audio-upgraded");
 ui.hidden=false;
 const playBtn=ui.querySelector("[data-hz-play]"),seek=ui.querySelector("[data-hz-seek]"),cur=ui.querySelector("[data-hz-cur]"),dur=ui.querySelector("[data-hz-dur]"),muteBtn=ui.querySelector("[data-hz-mute]");
 let dragging=false;
 function paintBar(ratio){
  const p=Math.max(0,Math.min(100,ratio*100));
  seek.style.setProperty("--p",p.toFixed(2)+"%");
 }
 function sync(){
  const playing=!audio.paused&&!audio.ended;
  playBtn.innerHTML=playing?pauseIconSvg:playIconSvg;
  playBtn.classList.toggle("is-playing",playing);
  playBtn.setAttribute("aria-label",playing?"Tạm dừng bài nghe":"Phát bài nghe");
  const d=Number.isFinite(audio.duration)&&audio.duration>0?audio.duration:0;
  dur.textContent=fmtAudioTime(d);
  if(!dragging){
   const t=Number.isFinite(audio.currentTime)?audio.currentTime:0;
   cur.textContent=fmtAudioTime(t);
   const ratio=d?Math.max(0,Math.min(1,t/d)):0;
   seek.value=String(Math.round(ratio*1000));
   paintBar(ratio);
  }
  const muted=audio.muted||audio.volume===0;
  muteBtn.innerHTML=muted?volOffSvg:volOnSvg;
  muteBtn.classList.toggle("is-muted",muted);
  muteBtn.setAttribute("aria-label",muted?"Bật tiếng":"Tắt tiếng");
 }
 playBtn.addEventListener("click",()=>{
  if(audio.paused||audio.ended){
   if(window.HSKExamNative?.playAudio)window.HSKExamNative.playAudio(audio);
   else audio.play().catch(()=>{});
  }else audio.pause();
 });
 muteBtn.addEventListener("click",()=>{audio.muted=!audio.muted;sync();});
 seek.addEventListener("pointerdown",()=>{dragging=true;});
 const endDrag=()=>{dragging=false;sync();};
 seek.addEventListener("pointerup",endDrag);
 seek.addEventListener("pointercancel",endDrag);
 seek.addEventListener("input",()=>{
  const ratio=Number(seek.value)/1000;
  paintBar(ratio);
  const d=Number.isFinite(audio.duration)&&audio.duration>0?audio.duration:0;
  if(d){cur.textContent=fmtAudioTime(ratio*d);audio.currentTime=ratio*d;}
 });
 seek.addEventListener("change",()=>{
  const d=Number.isFinite(audio.duration)&&audio.duration>0?audio.duration:0;
  if(d)audio.currentTime=(Number(seek.value)/1000)*d;
  dragging=false;sync();
 });
 for(const ev of ["play","pause","ended","timeupdate","loadedmetadata","durationchange","seeked","volumechange","emptied"])audio.addEventListener(ev,sync);
 sync();
}
function enhancePlayers(scope){
 if(typeof document==="undefined")return;
 const root=scope||document;
 if(root.matches?.(".exam-player"))upgradePlayer(root);
 root.querySelectorAll?.(".exam-player").forEach(upgradePlayer);
}
if(typeof document!=="undefined"&&typeof MutationObserver!=="undefined"){
 const run=()=>enhancePlayers(document);
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run,{once:true});
 else run();
 new MutationObserver(list=>{
  for(const m of list){
   for(const n of m.addedNodes){if(n.nodeType===1&&(n.matches?.(".exam-player")||n.querySelector?.(".exam-player")))enhancePlayers(n);}
  }
 }).observe(document.documentElement,{childList:true,subtree:true});
}
// Shared exam library and audio layout. Each room keeps its own playback and scoring.
const layout=window.HSKExamLayout={
 library({kind,levels,title,description,total,done,extra,shown,filters,cards,modes,history}){
  return '<div class="exam-library-frame" data-exam-library="'+kind+'">'+tabs(kind)+levels
   +'<section class="panel exam-intro exam-library-intro"><div><h2>'+title+'</h2><p>'+description+'</p></div>'
   +'<div class="exam-library-stats">'+[[total,"Bộ đề"],extra,[done,"Đã làm"]].map(([value,label])=>'<div><strong>'+value+'</strong><small>'+label+'</small></div>').join("")+'</div></section>'
   +'<div class="exam-library-heading"><div><h2>Danh sách đề</h2><p>'+shown+' / '+total+' bộ đề</p></div>'+filters+'</div>'
   +'<div class="exam-cards">'+cards+'</div>'+(!shown?'<p class="panel empty">Không có đề phù hợp với bộ lọc.</p>':"")
   +'<aside class="exam-modes-note" aria-label="Chế độ làm đề">'+modes+'</aside>'
   +'<section class="panel exam-history"><h2>Lịch sử làm đề</h2>'+history+'</section></div>';
 },
 player({title="Bài nghe",subtitle="",media,actions="",status="",attrs=""}){
  return '<section class="panel exam-native-audio exam-player" '+attrs+'>'
   +'<div class="exam-native-audio-title" hidden><strong>'+title+'</strong><small aria-live="polite">'+subtitle+'</small></div>'
   +'<div class="hz-audio-dock"><div class="hz-audio-wrap">'+media
   +'<div class="hz-audio-ui" data-hz-audio-ui hidden>'
   +'<button type="button" class="hz-audio-play" data-hz-play aria-label="Phát bài nghe">'+playIconSvg+'</button>'
   +'<span class="hz-audio-time" data-hz-cur>0:00</span>'
   +'<input type="range" class="hz-audio-seek" data-hz-seek min="0" max="1000" step="1" value="0" aria-label="Tua bài nghe">'
   +'<span class="hz-audio-time hz-audio-dur" data-hz-dur>0:00</span>'
   +'<button type="button" class="hz-audio-mute" data-hz-mute aria-label="Tắt tiếng">'+volOnSvg+'</button>'
   +'</div></div><div class="exam-player-actions">'+actions+'</div></div>'+status+'</section>';
 },
 enhancePlayers
};
function renderLibrary(level){
 const c=configs[level],all=rows().filter(x=>x.level===level),done=history(),ready=all.filter(x=>x.ready).length,filter=currentFilter(),finished=all.filter(x=>done[x.code]).length;
 const shown=all.filter(x=>filter==="all"||filter==="new"&&!done[x.code]||filter==="done"&&done[x.code]||filter==="ready"&&x.ready);
 const levels='<nav class="exam-levels hskk-exam-levels" aria-label="Cấp độ HSKK">'+Object.entries(configs).map(([k,v])=>'<a href="'+href(k)+'" class="btn exam-level '+(k===level?"chosen":"secondary")+'" '+(k===level?'aria-current="page"':'')+'>HSKK '+v.name+'</a>').join("")+'</nav>';
 const filters='<nav class="duck-exam-filters" aria-label="Lọc đề">'+filterOptions.map(([k,v])=>'<a class="btn '+(filter===k?"sm":"secondary sm")+'" href="'+href(level)+'&amp;filter='+k+'" '+(filter===k?'aria-current="page"':'')+'>'+v+'</a>').join("")+'</nav>';
 const cards=shown.map(x=>'<article class="panel exam-card" data-hskk-card="'+x.number+'"><h2>'+label(x)+'</h2><div class="exam-card-meta"><span>'+total(c)+' câu</span><span>'+(x.minutes||c.minutes)+' phút</span></div><div class="exam-card-history"><span>'+(done[x.code]?"Đã làm "+Number(done[x.code].count||0)+" lần":"Chưa làm đề")+'</span></div><div class="exam-actions"><a class="btn secondary exam-mode" href="'+href(level,x.code)+'">Thử</a><a class="btn exam-mode" href="'+href(level,x.code)+'&amp;mode=full">Thi</a></div></article>').join("");
 const log=finished?all.filter(x=>done[x.code]).map(x=>'<div class="exam-history-row"><b>'+label(x)+'</b><span>Đã làm '+Number(done[x.code].count||0)+' lần</span>'+(x.ready?'<a class="btn secondary sm" href="'+href(level,x.code)+'">Làm lại</a>':"")+'</div>').join(""):'<p>Chưa có bài thi đã nộp.</p>';
 return layout.library({kind:"hskk",levels,title:"HSKK "+c.name,description:"Nghe câu hỏi, trả lời và thu âm ngay trên trình duyệt.",total:all.length,done:finished,extra:[ready,"Có thể làm"],shown:shown.length,filters,cards,modes:'<p><b>Thử</b> · Luyện nói từng câu, không tính giờ.</p><p><b>Thi</b> · Nói liền mạch cả bài, có đếm giờ.</p>',history:log});
}
function renderRoom(p){
 const c={...configs[p.level],minutes:p.minutes||configs[p.level].minutes};
 const full=params().get("mode")==="full";
 let number=0;
 const groups=c.parts.map(([name,count])=>{
  const items=Array.from({length:count},()=>{
   const n=++number;
   return '<button type="button" class="exam-number'+(n===1?' current':'')+'" data-number="'+n+'" aria-current="'+(n===1)+'" aria-label="Câu '+n+'">'+n+'</button>';
  });
  return '<h3>'+name+'</h3><div class="exam-number-grid">'+items.join("")+'</div>';
 }).join("");
 const player=layout.player({
   subtitle:full?"Nghe đề và thu âm khi bắt đầu làm bài.":"Chọn câu để nghe và luyện nói.",
   media:'<audio controls controlslist="nodownload noremoteplayback" disableRemotePlayback preload="metadata" data-hskk-audio aria-label="Bài nghe '+label(p)+'" src="/api/hskk-audio/'+p.code+'"></audio>',
   actions:'<div class="exam-actions hz-qnav-group" data-oral-nav><button type="button" class="btn secondary sm hz-qnav-btn hz-qnav-prev" data-oral-prev>'+prevChevron+'<span>Câu trước</span></button><button type="button" class="btn secondary sm hz-qnav-btn hz-qnav-next" data-oral-next><span>Câu sau</span>'+nextChevron+'</button></div>',
   status:'<div class="exam-audio-error" data-hskk-media-error hidden><small data-hskk-audio-status role="status"></small><button type="button" class="btn secondary sm" data-hskk-retry>Tải lại âm thanh</button></div>'
  });
 const heading='<div class="page-head duck-page-heading"><h1>HSKK '+c.name+' · '+label(p)+' · '+(full?"Thi":"Thử")+'</h1><p>'+(full?"Nghe đề và thu âm liền mạch cả bài.":"Nghe đề và thu âm câu trả lời từng câu.")+'</p></div>';
 const back='<a class="btn secondary exam-back-btn" href="'+href(p.level)+'">Về kho đề</a>';
 const navSubmit=full?'<button type="button" class="btn exam-submit-btn" data-hskk-finish disabled>Nộp bài</button>':'<div class="exam-submit-slot" data-hskk-submit-slot></div>';
 const nav='<aside class="panel exam-nav exam-native-nav"><div class="exam-native-nav-head"><h2>Danh sách câu hỏi</h2><strong data-oral-count>'+(full?"1":"0")+'/'+total(c)+'</strong></div><div class="bar"><span data-oral-nav-progress></span></div><div class="exam-native-nav-scroll">'+groups+'</div><div class="exam-native-legend"><span><i></i> Chưa làm</span><span><i class="done"></i> Đã làm</span><span><i class="active"></i> Đang chọn</span></div><div class="exam-actions exam-native-actions">'+navSubmit+back+'</div></aside>';
 const fullAnswer='<div class="hz-speak-card hz-speak-full" data-hskk-full hidden><div class="hz-speak-head"><h3>Thu âm bài thi</h3><span class="hz-speak-badge" data-hskk-status role="status">Chưa thu âm</span></div><div class="exam-actions hz-speak-actions"><button type="button" class="btn" data-hskk-start disabled>Bắt đầu làm bài</button><button type="button" class="btn secondary" data-hskk-stop disabled>Dừng thu âm</button></div><div class="hz-speak-playback" data-hskk-playback hidden><audio controls data-hskk-recorded aria-label="Nghe lại bài nói"></audio><a class="btn secondary sm" data-hskk-download>Tải bài nói của tôi</a></div><p class="hz-speak-note" data-hskk-result role="status"></p></div>';
 const review=p.minutes?'<section class="panel hskk-room-panel" data-oral-guide></section>':p.hasAnswer?'<div class="exam-question-content" data-hskk-viewer="answer"></div>':'<section class="panel hskk-room-panel"><h2>Đối chiếu đáp án</h2><p>Chưa có đáp án riêng cho đề này.</p></section>';
 return heading+'<div class="hskk-workspace hskk-room exam-native-shell" data-hskk-paper="'+p.code+'"><div class="exam-room exam-native-room exam-independent-room exam-question-mode"><div class="exam-independent-answers">'
  +'<section class="panel exam-paper exam-native-paper"><div class="exam-card-top"><span class="exam-native-label" data-oral-label>HSKK · Câu 1/'+total(c)+'</span><div class="exam-clock hskk-clock" data-hskk-clock>'+String(c.minutes).padStart(2,"0")+':00</div></div>'
  +'<div class="exam-question-progress"><div class="bar"><span data-oral-paper-progress></span></div></div><h2 data-oral-title>Câu 1</h2><p class="exam-instruction" data-oral-instruction>'+c.parts[0][0]+'</p>'
  +'<div class="exam-question-content" data-hskk-viewer="question"></div><div data-hskk-questions></div>'+fullAnswer+player+'</section>'+nav+'</div></div>'
  +'<div data-hskk-review hidden>'+review+'<p>Điểm từng câu chỉ phản ánh nội dung câu trả lời, chưa bao gồm phát âm và thanh điệu.</p><div data-hskk-ai></div></div></div>';
}
function showGuide(root,paper){
 const host=root.querySelector("[data-oral-guide]");
 if(!host||host.dataset.loaded)return;
 root.querySelector("[data-hskk-review]").hidden=false;
 host.dataset.loaded="1";
 const labels={repeat:"Đối chiếu lời đọc",retell:"Nội dung cần thuật lại",oralPicture:"Gợi ý tả tranh",answer:"Câu hỏi mở"};
 fetch("/oral-audio/"+paper.code+".json").then(r=>{if(!r.ok)throw Error();return r.json()}).then(items=>{
  if(!host.isConnected)return;
  host.innerHTML='<h2>Đối chiếu bài nói</h2><p>Với câu hỏi mở và tả tranh, bạn có thể diễn đạt theo cách riêng.</p>'+Object.entries(items).map(([n,x])=>'<details><summary>Câu '+n+' · '+labels[x.type]+'</summary><p lang="zh-CN">'+esc(x.prompt)+'</p>'+(x.sample?'<p lang="zh-CN">'+esc(x.sample)+'</p>':'')+'</details>').join("");
 }).catch(()=>{delete host.dataset.loaded;host.innerHTML='<button type="button" class="btn secondary">Tải lại phần đối chiếu</button>';host.firstChild.onclick=()=>showGuide(root,paper);});
}
function render(){
 const level=currentLevel(),code=params().get("paper"),p=rows().find(x=>x.code===code&&x.level===level);
 return p?renderRoom(p):renderLibrary(level);
}
let dispose=null;
function mount(){
 if(dispose){dispose();dispose=null;}
 const root=document.querySelector(".hskk-room");if(!root)return;
 const paper=rows().find(x=>x.code===root.dataset.hskkPaper);if(!paper)return;
 const q=s=>root.querySelector(s),audio=q("[data-hskk-audio]"),start=q("[data-hskk-start]"),stop=q("[data-hskk-stop]"),finish=q("[data-hskk-finish]"),status=q("[data-hskk-status]"),clock=q("[data-hskk-clock]"),playback=q("[data-hskk-playback]"),recorded=q("[data-hskk-recorded]"),download=q("[data-hskk-download]"),result=q("[data-hskk-result]");
 const cue=window.HSKKCues?.[paper.code];let practice=null,stopAt=0,mode=params().get("mode")==="full"?"full":"questions",alive=true,rec=null,stream=null,url=null,timer=null,chunks=[],deadline=0,busy=false,finished=false,paperReady=false,audioReady=false,answerDispose=null,recordingBlob=null;
 function syncStart(){start.disabled=mode!=="full"||busy||finished||rec?.state==="recording"||!paperReady||!audioReady;practice?.sync();}
 const sessionId="hskk:"+paper.code,host=q("[data-hskk-questions]"),full=q("[data-hskk-full]");
 const questionButtons=[...root.querySelectorAll("[data-number]")];
 const totalQuestions=questionButtons.length;
 function syncNavProgress(){
  if(mode==="questions"&&practice){
   const done=practice.session.recordings.size;
   q("[data-oral-count]").textContent=done+"/"+totalQuestions;
   q("[data-oral-nav-progress]").style.width=(100*done/totalQuestions)+"%";
  }else{
   q("[data-oral-count]").textContent=selected+"/"+totalQuestions;
   q("[data-oral-nav-progress]").style.width=(100*selected/totalQuestions)+"%";
  }
 }
 if(mode==="questions"&&window.HSKFreeAI)practice=window.HSKFreeAI.mountRecorder(host,{questionButtons,submitSlot:q("[data-hskk-submit-slot]"),code:paper.code,first:1,last:total(configs[paper.level]),id:sessionId,canRecord:()=>mode==="questions"&&paperReady&&audioReady,pauseSource:()=>audio.pause(),onSelect:cue&&playFrom,onRecordingChange:()=>syncNavProgress(),onSubmit:()=>{audio.pause();showGuide(root,paper);if(!practice.session.historySaved){practice.session.historySaved=true;saveDone(paper.code);}}});
 practice?.session.ready?.then(()=>{if(alive)syncNavProgress();});
 // Play one question and stop where the learner should speak. Playing on from there follows the whole recording.
 let selected=1;
 function playFrom(n){
  if(!cue||!alive||!cue.q.hasOwnProperty(n-1)||practice?.session.active||practice?.session.busy)return;
  showQuestion(n);
  if(mode==="questions")practice?.select(n);
  stopAt=mode==="questions"?cue.e[n-1]:0;audio.currentTime=cue.q[n-1];audio.play().then(()=>{if(alive&&!audio.paused)mediaError("");}).catch(e=>{if(alive&&e.name!=="AbortError")mediaError("Chưa phát được câu "+n+". Hãy thử lại.",true);});}
 function showQuestion(index){
  selected=index;
  const sub=q(".exam-native-audio-title small");if(sub)sub.textContent="Câu "+index+" / "+totalQuestions;
  q("[data-oral-prev]").disabled=index<=1;
  q("[data-oral-next]").disabled=index>=totalQuestions;
  let limit=0;
  const part=configs[paper.level].parts.find(x=>index<=(limit+=x[1]));
  q("[data-oral-title]").textContent="Câu "+index;
  q("[data-oral-instruction]").textContent=part[0];
  q("[data-oral-label]").textContent="HSKK · Câu "+index+"/"+totalQuestions;
  const progress=(100*index/totalQuestions)+"%";
  q("[data-oral-paper-progress]").style.width=progress;
  syncNavProgress();
  questionButtons.forEach((button,i)=>{
   button.classList.toggle("current",i===index-1);
   button.setAttribute("aria-current",String(i===index-1));
  });
 }
 q("[data-oral-nav]").hidden=!cue;
 if(cue){
  q("[data-oral-prev]").onclick=()=>playFrom(selected-1);
  q("[data-oral-next]").onclick=()=>playFrom(selected+1);
  if(!practice)questionButtons.forEach((button,i)=>{button.onclick=()=>playFrom(i+1);});
  showQuestion(1);
  function syncPosition(event){
   if(!alive||audio.seeking||practice?.session.active||(audio.paused&&event.type==="timeupdate"))return;
   const t=audio.currentTime;
   if(event.type==="seeked"&&Math.abs(t-cue.q[selected-1])>.25)stopAt=0;
   if(stopAt&&t>=stopAt){
    stopAt=0;audio.pause();mediaError("Chọn “Thu âm” để trả lời.");return;
   }
   const n=Math.max(1,1+cue.q.findLastIndex(at=>at<=t+.025));
   if(n!==selected)showQuestion(n);
   if(mode==="questions")practice?.select(n);
  }
  audio.addEventListener("timeupdate",syncPosition);
  audio.addEventListener("seeked",syncPosition);
 }
 host.hidden=mode!=="questions";full.hidden=mode!=="full";clock.hidden=mode!=="full";audio.controls=true;
 layout.enhancePlayers(root);
 const paperDispose=window.HSKExamPDF.mountOral(paper,"question",q('[data-hskk-viewer="question"]'),()=>{paperReady=true;syncStart();});
 function release(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}}
 function stopTimer(){if(timer){clearInterval(timer);timer=null;}}
 function tick(){if(!alive)return;const sec=Math.max(0,Math.ceil((deadline-Date.now())/1000));clock.textContent=String(Math.floor(sec/60)).padStart(2,"0")+":"+String(sec%60).padStart(2,"0");if(!sec){stopTimer();status.textContent="Hết thời gian luyện tập.";if(rec?.state==="recording")rec.stop();audio.pause();}}
 function mediaError(message, retry=false){
  const panel=q("[data-hskk-media-error]");
  panel.hidden=!message;
  q("[data-hskk-audio-status]").textContent=message;
  q("[data-hskk-retry]").hidden=!retry;
 }
 function audioLoaded(){if(alive){audioReady=true;mediaError("");syncStart();}}
 audio.addEventListener("loadedmetadata",audioLoaded);audio.addEventListener("canplay",audioLoaded);
 audio.addEventListener("error",()=>{if(alive){audioReady=false;syncStart();mediaError("Không tải được bài nghe. Vui lòng thử lại.",true);}});if(audio.readyState>=1)audioLoaded();
 for(const type of ["playing","pause"])audio.addEventListener(type,()=>{if(type==="pause"?stopAt:!stopAt)mediaError("");});
 q("[data-hskk-retry]").onclick=()=>{audioReady=false;syncStart();mediaError("");audio.load();if(mode==="questions")audio.play().catch(()=>{});};
 if(start)start.onclick=async()=>{
  if(mode!=="full"||busy||finished||rec?.state==="recording"||!paperReady||!audioReady)return;
  if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==="undefined"){status.textContent="Trình duyệt chưa hỗ trợ thu âm.";return;}
  busy=true;start.disabled=true;if(finish)finish.disabled=true;
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:true});if(!alive){release();return;}
   rec=new MediaRecorder(stream);chunks=[];
   rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
   rec.onerror=()=>{release();stopTimer();audio.pause();if(alive){status.textContent="Không thể thu âm. Vui lòng thử lại.";syncStart();stop.disabled=true;if(finish)finish.disabled=true;}};
   rec.onstop=()=>{release();stopTimer();if(!alive)return;syncStart();stop.disabled=true;if(!chunks.length){status.textContent="Không có bản ghi. Thử lại.";return;}if(url)URL.revokeObjectURL(url);const blob=new Blob(chunks,{type:rec.mimeType||chunks[0].type});recordingBlob=blob;url=URL.createObjectURL(blob);recorded.src=url;download.href=url;download.download=paper.code+"-bai-noi."+(blob.type.includes("mp4")?"m4a":blob.type.includes("ogg")?"ogg":"webm");playback.hidden=false;if(finish)finish.disabled=false;status.textContent="Đã thu âm. Bạn có thể nghe lại hoặc tải bản ghi xuống."};
   rec.start(250);stop.disabled=false;playback.hidden=true;status.textContent="Đang thu âm…";const seconds=(paper.minutes||configs[paper.level].minutes)*60;deadline=Date.now()+1000*Math.max(seconds,Number.isFinite(audio.duration)?Math.floor(audio.duration):0);tick();timer=setInterval(tick,250);audio.currentTime=0;audio.play().catch(()=>{if(alive){stopTimer();if(rec?.state==="recording")rec.stop();status.textContent="Không phát được bài nghe. Hãy tải lại rồi bắt đầu lại."; }});
  }catch(e){release();if(alive){status.textContent="Không thể truy cập micrô. Hãy kiểm tra quyền thu âm trong trình duyệt.";syncStart();}}finally{busy=false;syncStart();}
 };
 if(stop)stop.onclick=()=>{if(rec?.state==="recording"){rec.stop();audio.pause();}};
 if(finish)finish.onclick=()=>{if(finished||!url||rec?.state==="recording")return;finished=true;finish.disabled=true;start.disabled=true;const saved=saveDone(paper.code);result.textContent=saved?"Đã hoàn thành · Đã lưu lượt luyện":"Đã hoàn thành · Không lưu được lịch sử";q("[data-hskk-review]").hidden=false;showGuide(root,paper);if(paper.hasAnswer)answerDispose=window.HSKExamPDF.mountOral(paper,"answer",q('[data-hskk-viewer="answer"]'));if(recordingBlob&&window.HSKFreeAI)void window.HSKFreeAI.mountSpeech(q("[data-hskk-ai]"),recordingBlob);};
 dispose=()=>{alive=false;stopTimer();audio.pause();if(rec?.state==="recording")rec.stop();release();if(url)URL.revokeObjectURL(url);paperDispose?.();answerDispose?.();practice?.dispose();};
}
window.HSKKRoom={render,tabs,mount};
})();
