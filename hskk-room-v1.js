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
 player({title="Bài nghe",subtitle,media,actions="",status="",attrs=""}){
  return '<section class="panel exam-native-audio exam-player" '+attrs+'>'
   +'<div class="exam-native-audio-title"><strong>'+title+'</strong><small aria-live="polite">'+subtitle+'</small></div>'
   +media+'<div class="exam-player-actions">'+actions+'</div>'+status+'</section>';
 }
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
function paperViewer(kind,title){
 return '<section class="panel hskk-room-panel hskk-paper-panel" data-hskk-viewer="'+kind+'"><div class="hskk-viewer-head"><h2>'+title+'</h2><button class="btn secondary sm hskk-full-button" type="button" data-hskk-expand aria-pressed="false" aria-label="Toàn màn hình"><span aria-hidden="true">⛶</span> <span data-hskk-expand-label>Toàn màn hình</span></button></div><div class="hskk-viewer-toolbar" role="group" aria-label="Điều khiển trang đề"><div class="hskk-page-nav"><button class="btn secondary sm" type="button" data-hskk-prev disabled aria-label="Trang trước">‹</button><span data-hskk-page aria-live="polite">– / –</span><button class="btn secondary sm" type="button" data-hskk-next disabled aria-label="Trang sau">›</button></div><div class="hskk-zoom-controls"><button class="btn secondary sm" type="button" data-hskk-zoom-out disabled aria-label="Thu nhỏ">−</button><span data-hskk-zoom-label>100%</span><button class="btn secondary sm" type="button" data-hskk-zoom-in disabled aria-label="Phóng to">+</button><button class="btn secondary sm" type="button" data-hskk-fit disabled>Vừa chiều rộng</button>'+(kind==="question"?'<button class="btn secondary sm" type="button" data-hskk-original disabled aria-pressed="false">Trang đầy đủ</button>':'')+'</div></div><div class="hskk-paper-content" data-hskk-canvas-wrap tabindex="0" aria-label="Nội dung PDF, cuộn để xem"><canvas data-hskk-canvas aria-label="'+title+'" hidden></canvas><p data-hskk-paper-status role="status">Đang tải nội dung…</p></div><div class="exam-actions hskk-paper-retry"><button type="button" class="btn secondary sm" data-hskk-paper-retry hidden>Tải lại nội dung</button></div></section>';
}
function renderRoom(p){
 const c={...configs[p.level],minutes:p.minutes||configs[p.level].minutes};
 const full=params().get("mode")==="full";
 let number=0;
 const groups=c.parts.map(([name,count])=>{
  const items=Array.from({length:count},()=>'<span data-number="'+(++number)+'">'+number+'</span>');
  return '<section><strong>'+name+'</strong><div class="oral-numbers">'+items.join("")+'</div></section>';
 }).join("");
 return '<div class="hskk-workspace hskk-room" data-hskk-paper="'+p.code+'">'
  +'<div class="hskk-room-top"><a class="btn secondary sm" href="'+href(p.level)+'">← Về kho đề</a><h1>HSKK · '+label(p)+' · '+(full?"Thi":"Thử")+'</h1></div>'
  +layout.player({
   subtitle:full?"Nghe đề và thu âm khi bắt đầu làm bài.":"Chọn câu để nghe và luyện nói.",
   media:'<audio controls controlslist="nodownload noremoteplayback" disableRemotePlayback preload="metadata" data-hskk-audio aria-label="Bài nghe '+label(p)+'" src="/api/hskk-audio/'+p.code+'"></audio>',
   actions:'<div class="exam-actions" data-oral-nav><button type="button" class="btn secondary sm" data-oral-prev>Câu trước</button><button type="button" class="btn secondary sm" data-oral-next>Câu sau</button></div>',
   status:'<div class="exam-audio-error" data-hskk-media-error hidden><small data-hskk-audio-status role="status"></small><button type="button" class="btn secondary sm" data-hskk-retry>Tải lại âm thanh</button></div>'
  })
  +'<div class="hskk-room-grid"><section class="panel oral-main"><div class="oral-line"><strong data-oral-label>HSKK · '+c.name+' · '+total(c)+' câu</strong><div class="hskk-clock" data-hskk-clock>'+String(c.minutes).padStart(2,"0")+':00</div></div>'
  +'<progress data-oral-progress value="0" max="'+total(c)+'" aria-label="Vị trí bài nghe"></progress><h2 data-oral-title>'+c.parts[0][0]+'</h2>'
  +paperViewer("question",label(p))+'</section><div class="hskk-room-controls">'
  +(full?'<section class="panel oral-list"><h2>Danh sách câu hỏi</h2>'+groups+'</section>':"")
  +'<div data-hskk-questions></div><section class="panel hskk-room-panel" data-hskk-full hidden><h2>Bài nói của bạn</h2><p>Đeo tai nghe và cho phép dùng micro để thu âm.</p><div class="hskk-record-actions"><button type="button" class="btn" data-hskk-start disabled>Bắt đầu làm bài</button><button type="button" class="btn secondary" data-hskk-stop disabled>Dừng thu âm</button></div><p data-hskk-status role="status">Chưa thu âm</p><div data-hskk-playback hidden><audio controls data-hskk-recorded aria-label="Nghe lại bài nói"></audio><a class="btn secondary" data-hskk-download>Tải bài nói của tôi</a></div><button type="button" class="btn" data-hskk-finish disabled>Hoàn thành bài luyện</button><p data-hskk-result role="status"></p></section></div></div><div data-hskk-review hidden>'+(p.minutes?'<section class="panel hskk-room-panel" data-oral-guide></section>':p.hasAnswer?paperViewer("answer","So với đáp án"):'<section class="panel hskk-room-panel"><h2>So với đáp án</h2><p>Chưa có đáp án riêng cho đề này.</p></section>')+'<p>Điểm từng câu dựa trên nội dung bạn nói, chưa tính phát âm và thanh điệu.</p><div data-hskk-ai></div></div></div>';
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
let pdfEnginePromise;
function getPdfEngine(){return pdfEnginePromise||(pdfEnginePromise=import("./vendor/pdfjs/pdf.min.mjs").then(m=>{m.GlobalWorkerOptions.workerSrc=new URL("vendor/pdfjs/pdf.worker.min.mjs",document.baseURI).href;return m;}).catch(e=>{pdfEnginePromise=null;throw e;}));}
/* Bounds measured from all 54 verified clean question pages. No source PDF is modified.
   The full-page view is always available, including the official timing and paper header. */
const questionRegions={"H70000":[[61,155,478,638]],"H71001":[[61,144,487,628]],"H71002":[[61,155,439,637]],"H71003":[[61,155,451,637]],"H71004":[[64,123,464,605]],"H71105":[[66,124,441,605]],"H71106":[[66,123,423,605]],"H71107":[[69,124,437,606]],"H71208":[[55,154,445,611]],"H71209":[[35,154,432,639]],"H71210":[[31,154,367,635]],"H71311":[[61,155,441,637]],"H71312":[[61,155,503,653]],"H71416":[[61,155,452,637]],"H71519":[[70,128,423,613]],"H80000":[[62,169,336,699],[62,155,500,578]],"H81001":[[62,144,459,776],[62,144,500,583]],"H81002":[[62,155,336,713],[62,155,502,562]],"H81003":[[62,155,336,713],[62,155,504,532]],"H81004":[[55,175,329,710],[67,140,478,518]],"H81105":[[61,173,335,701],[63,138,455,516]],"H81106":[[53,172,328,667],[70,138,510,531]],"H81107":[[54,174,328,702],[70,139,506,533]],"H81208":[[45,150,325,678],[68,140,573,640]],"H81209":[[48,143,454,776],[64,132,573,671]],"H81210":[[40,144,436,776],[104,147,527,613]],"H81311":[[62,155,469,780],[62,155,484,532]],"H81312":[[62,155,469,765],[62,155,499,563]],"H81416":[[62,155,469,780],[62,155,504,532]],"H90000":[[61,155,504,698]],"H91001":[[61,140,504,683]],"H91002":[[61,140,504,668]],"H91003":[[61,140,504,668]],"H91004":[[61,161,503,689]],"H91105":[[54,159,498,701]],"H91106":[[56,163,500,707]],"H91107":[[65,163,508,691]],"H91311":[[61,140,504,668]],"H91312":[[61,140,504,682]],"H91416":[[61,140,505,653]]};
function mountViewer(root,code,kind,onReady){
 const q=s=>root.querySelector(s),wrap=q("[data-hskk-canvas-wrap]"),status=q("[data-hskk-paper-status]"),prev=q("[data-hskk-prev]"),next=q("[data-hskk-next]"),num=q("[data-hskk-page]"),retry=q("[data-hskk-paper-retry]"),plus=q("[data-hskk-zoom-in]"),minus=q("[data-hskk-zoom-out]"),fit=q("[data-hskk-fit]"),zoomLabel=q("[data-hskk-zoom-label]"),original=q("[data-hskk-original]"),expand=q("[data-hskk-expand]"),expandLabel=q("[data-hskk-expand-label]");
 let canvas=q("[data-hskk-canvas]"),dead=false,serial=0,doc=null,job=null,controller=null,task=null,page=1,busy=false,pending=false,observer=null,zoom=wrap.clientWidth<480?1.25:1,whole=false,frame=0,bodyOverflow=null,ready=false;
 const listeners=new AbortController(),signal=listeners.signal;
 const full=()=>document.fullscreenElement===root||root.classList.contains("hskk-paper-expanded");
 function buttons(){prev.disabled=busy||!doc||page<=1;next.disabled=busy||!doc||page>=doc.numPages;plus.disabled=!doc||zoom>=2.5;minus.disabled=!doc||zoom<=.75;fit.disabled=!doc;if(original){original.disabled=!doc;original.setAttribute("aria-pressed",String(whole));original.textContent=whole?"Chỉ nội dung":"Trang đầy đủ";}zoomLabel.textContent=Math.round(zoom*100)+"%";expand.setAttribute("aria-pressed",String(full()));expandLabel.textContent=full()?"Thoát toàn màn hình":"Toàn màn hình";expand.setAttribute("aria-label",expandLabel.textContent);}
 function schedule(){if(dead||!doc)return;pending=true;cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{frame=0;if(!busy)void paint();});}
 function setExpanded(on){if(on){if(bodyOverflow===null)bodyOverflow=document.body.style.overflow;document.body.style.overflow="hidden";root.classList.add("hskk-paper-expanded");}else{root.classList.remove("hskk-paper-expanded");if(bodyOverflow!==null){document.body.style.overflow=bodyOverflow;bodyOverflow=null;}}buttons();schedule();}
 async function toggleFull(){
  if(document.fullscreenElement===root){try{await document.exitFullscreen();}catch(e){}return;}
  if(root.classList.contains("hskk-paper-expanded")){setExpanded(false);return;}
  if(root.requestFullscreen){try{await root.requestFullscreen();return;}catch(e){}}
  if(!dead)setExpanded(true);
 }
 async function paint(){
  if(dead||!doc||busy)return;busy=true;pending=false;buttons();const token=serial,number=page,viewZoom=zoom,viewWhole=whole;
  try{
   const pg=await doc.getPage(number);if(dead||token!==serial)return;
   const natural=pg.getViewport({scale:1});
   const region=kind==="question"&&!viewWhole&&questionRegions[code]?.[number-1]||[0,0,natural.width,natural.height];
   const [x,y,right,bottom]=region,w=right-x,h=bottom-y;
   const available=Math.max(160,wrap.clientWidth-(wrap.clientWidth<480?14:24));
   const cssWidth=Math.max(140,Math.min(full()?1080:1000,available)*viewZoom),scale=cssWidth/w,cssHeight=h*scale;
   // Supersample even on DPR=1. Bound memory at high zoom without stretching a low-res canvas with CSS.
   const ratio=Math.min(Math.max(2.5,window.devicePixelRatio||1),3,Math.sqrt(12000000/(cssWidth*cssHeight)),8192/cssWidth,8192/cssHeight);
   const vp=pg.getViewport({scale}),nextCanvas=document.createElement("canvas");
   nextCanvas.setAttribute("data-hskk-canvas","");nextCanvas.setAttribute("aria-label",canvas.getAttribute("aria-label")||"Nội dung đề thi");
   nextCanvas.width=Math.ceil(cssWidth*ratio);nextCanvas.height=Math.ceil(cssHeight*ratio);nextCanvas.style.width=cssWidth+"px";nextCanvas.style.height=cssHeight+"px";
   const ctx=nextCanvas.getContext("2d",{alpha:false});ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
   job=pg.render({canvasContext:ctx,viewport:vp,transform:[ratio,0,0,ratio,-x*scale*ratio,-y*scale*ratio],background:"rgb(255,255,255)"});
   await job.promise;if(dead||token!==serial)return;
   canvas.replaceWith(nextCanvas);canvas=nextCanvas;status.hidden=true;retry.hidden=true;num.textContent=number+" / "+doc.numPages;ready=true;onReady(true);
  }catch(e){if(!dead&&token===serial&&e?.name!=="RenderingCancelledException"){if(!ready)canvas.hidden=true;status.hidden=false;status.textContent="Không thể hiển thị trang. Thử tải lại.";retry.hidden=false;if(!ready)onReady(false);}}
  finally{if(token===serial){busy=false;buttons();if(pending)schedule();}}
 }
 async function load(){
  const token=++serial;if(controller)controller.abort();if(job)try{job.cancel();}catch(e){}if(task)try{await task.destroy();}catch(e){}if(dead||token!==serial)return;
  doc=null;busy=false;pending=false;ready=false;page=1;canvas.hidden=true;status.hidden=false;status.textContent="Đang tải nội dung…";retry.hidden=true;onReady(false);buttons();controller=new AbortController();
  try{const response=await fetch("/api/hskk-paper/"+code+"?kind="+kind,{cache:"no-store",signal:controller.signal});if(!response.ok||!(response.headers.get("content-type")||"").includes("application/pdf"))throw Error("source");const data=new Uint8Array(await response.arrayBuffer());if(dead||token!==serial)return;const m=await getPdfEngine();if(dead||token!==serial)return;task=m.getDocument({data,isEvalSupported:false,disableFontFace:false});const loaded=await task.promise;if(dead||token!==serial){await loaded.destroy();return;}if(loaded.numPages<1||loaded.numPages>60)throw Error("pages");doc=loaded;await paint();}
  catch(e){if(!dead&&token===serial){status.hidden=false;status.textContent="Chưa tải được nội dung đề. Vui lòng thử lại.";retry.hidden=false;onReady(false);}}
 }
 function changePage(n){if(!busy&&doc&&n>=1&&n<=doc.numPages){page=n;wrap.scrollTop=0;wrap.scrollLeft=0;schedule();}}
 prev.onclick=()=>changePage(page-1);next.onclick=()=>changePage(page+1);retry.onclick=()=>void load();
 plus.onclick=()=>{zoom=Math.min(2.5,zoom+.25);buttons();schedule();};minus.onclick=()=>{zoom=Math.max(.75,zoom-.25);buttons();schedule();};fit.onclick=()=>{zoom=1;wrap.scrollLeft=0;buttons();schedule();};
 if(original)original.onclick=()=>{whole=!whole;wrap.scrollTop=0;wrap.scrollLeft=0;buttons();schedule();};
 expand.onclick=()=>void toggleFull();
 document.addEventListener("fullscreenchange",()=>{if(!dead){buttons();schedule();}},{signal});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&root.classList.contains("hskk-paper-expanded"))setExpanded(false);},{signal});
 if(typeof ResizeObserver!=="undefined"){let w=wrap.clientWidth;observer=new ResizeObserver(()=>{const nw=wrap.clientWidth;if(Math.abs(nw-w)>5){w=nw;schedule();}});observer.observe(wrap);}
 buttons();void load();
 return ()=>{dead=true;serial++;controller?.abort();observer?.disconnect();listeners.abort();cancelAnimationFrame(frame);if(root.classList.contains("hskk-paper-expanded"))setExpanded(false);if(document.fullscreenElement===root)document.exitFullscreen().catch(()=>{});try{job?.cancel();}catch(e){}if(task)Promise.resolve(task.destroy()).catch(()=>{});};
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
 if(window.HSKFreeAI)practice=window.HSKFreeAI.mountRecorder(host,{code:paper.code,first:1,last:total(configs[paper.level]),id:sessionId,canRecord:()=>mode==="questions"&&paperReady&&audioReady,pauseSource:()=>audio.pause(),onSelect:cue&&playFrom,onSubmit:()=>{audio.pause();showGuide(root,paper);if(!practice.session.historySaved){practice.session.historySaved=true;saveDone(paper.code);}}});
 // Play one question and stop where the learner should speak. Playing on from there follows the whole recording.
 let selected=1;
 function playFrom(n){
  if(!cue||!alive||!cue.q.hasOwnProperty(n-1)||practice?.session.active||practice?.session.busy)return;
  showQuestion(n);
  if(mode==="questions")practice?.select(n);
  stopAt=mode==="questions"?cue.e[n-1]:0;audio.currentTime=cue.q[n-1];audio.play().then(()=>{if(alive&&!audio.paused)mediaError("");}).catch(e=>{if(alive&&e.name!=="AbortError")mediaError("Chưa phát được câu "+n+". Hãy thử lại.",true);});}
 function showQuestion(index){
 selected=index;
 q(".exam-native-audio-title small").textContent="Câu "+index+" / "+cue.q.length;
 q("[data-oral-prev]").disabled=index<=1;
 q("[data-oral-next]").disabled=index>=cue.q.length;
 const progress=q("[data-oral-progress]");
 if(progress.value!==index){
  progress.value=index;
  let limit=0;
  const part=configs[paper.level].parts.find(x=>index<=(limit+=x[1]));
  if(part)q("[data-oral-title]").textContent=part[0];
  q("[data-oral-label]").textContent="HSKK · Câu "+Math.max(1,index)+"/"+progress.max;
  root.querySelectorAll("[data-number]").forEach(el=>el.classList.toggle("current",+el.dataset.number===index));
 }
 }
 q("[data-oral-nav]").hidden=!cue;
 if(cue){
  q("[data-oral-prev]").onclick=()=>playFrom(selected-1);
  q("[data-oral-next]").onclick=()=>playFrom(selected+1);
  root.querySelectorAll("[data-number]").forEach(el=>{
   el.tabIndex=0;el.setAttribute("role","button");el.style.cursor="pointer";
   el.onclick=()=>playFrom(Number(el.dataset.number));
   el.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();el.click();}};
  });
  showQuestion(1);
  function syncPosition(event){
   if(!alive||audio.seeking||practice?.session.active||(audio.paused&&event.type==="timeupdate"))return;
   const t=audio.currentTime;
   if(event.type==="seeked"&&Math.abs(t-cue.q[selected-1])>.25)stopAt=0;
   if(stopAt&&t>=stopAt){
    stopAt=0;audio.pause();mediaError("Bấm thu âm để trả lời.");return;
   }
   const n=Math.max(1,1+cue.q.findLastIndex(at=>at<=t+.025));
   if(n!==selected)showQuestion(n);
   if(mode==="questions")practice?.select(n);
  }
  audio.addEventListener("timeupdate",syncPosition);
  audio.addEventListener("seeked",syncPosition);
 }
 if(mode==="full")q(".exam-player-actions").append(start);
 host.hidden=mode!=="questions";full.hidden=mode!=="full";clock.hidden=mode!=="full";audio.controls=true;
 const paperDispose=mountViewer(q('[data-hskk-viewer="question"]'),paper.code,"question",ok=>{paperReady=ok;syncStart();});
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
 start.onclick=async()=>{
  if(mode!=="full"||busy||finished||rec?.state==="recording"||!paperReady||!audioReady)return;
  if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==="undefined"){status.textContent="Trình duyệt chưa hỗ trợ thu âm.";return;}
  busy=true;start.disabled=true;finish.disabled=true;
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:true});if(!alive){release();return;}
   rec=new MediaRecorder(stream);chunks=[];
   rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
   rec.onerror=()=>{release();stopTimer();audio.pause();if(alive){status.textContent="Thu âm gặp lỗi. Thử lại.";syncStart();stop.disabled=true;finish.disabled=true;}};
   rec.onstop=()=>{release();stopTimer();if(!alive)return;syncStart();stop.disabled=true;if(!chunks.length){status.textContent="Không có bản ghi. Thử lại.";return;}if(url)URL.revokeObjectURL(url);const blob=new Blob(chunks,{type:rec.mimeType||chunks[0].type});recordingBlob=blob;url=URL.createObjectURL(blob);recorded.src=url;download.href=url;download.download=paper.code+"-bai-noi."+(blob.type.includes("mp4")?"m4a":blob.type.includes("ogg")?"ogg":"webm");playback.hidden=false;finish.disabled=false;status.textContent="Đã thu âm. Có thể nghe lại hoặc tải bản ghi."};
   rec.start(250);stop.disabled=false;playback.hidden=true;status.textContent="Đang thu âm…";const seconds=(paper.minutes||configs[paper.level].minutes)*60;deadline=Date.now()+1000*Math.max(seconds,Number.isFinite(audio.duration)?Math.floor(audio.duration):0);tick();timer=setInterval(tick,250);audio.currentTime=0;audio.play().catch(()=>{if(alive){stopTimer();if(rec?.state==="recording")rec.stop();status.textContent="Không phát được bài nghe. Hãy tải lại rồi bắt đầu lại."; }});
  }catch(e){release();if(alive){status.textContent="Không thể mở micro. Kiểm tra quyền truy cập.";syncStart();}}finally{busy=false;syncStart();}
 };
 stop.onclick=()=>{if(rec?.state==="recording"){rec.stop();audio.pause();}};
 finish.onclick=()=>{if(finished||!url||rec?.state==="recording")return;finished=true;finish.disabled=true;start.disabled=true;const saved=saveDone(paper.code);result.textContent=saved?"Đã hoàn thành · Đã lưu lượt luyện":"Đã hoàn thành · Không lưu được lịch sử";q("[data-hskk-review]").hidden=false;showGuide(root,paper);if(paper.hasAnswer)answerDispose=mountViewer(q('[data-hskk-viewer="answer"]'),paper.code,"answer",()=>{});if(recordingBlob&&window.HSKFreeAI)void window.HSKFreeAI.mountSpeech(q("[data-hskk-ai]"),recordingBlob);};
 dispose=()=>{alive=false;stopTimer();audio.pause();if(rec?.state==="recording")rec.stop();release();if(url)URL.revokeObjectURL(url);paperDispose();answerDispose?.();practice?.dispose();};
}
window.HSKKRoom={render,tabs,mount};
})();
