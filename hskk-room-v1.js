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
const icon='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M9 10h6M9 14h6M9 18h4"/></svg>';
const label=p=>"Đề "+String(p.number).padStart(2,"0");
const total=c=>c.parts.reduce((a,p)=>a+p[1],0);
const filterOptions=[["all","Tất cả"],["new","Chưa làm"],["done","Đã làm"],["ready","Có thể làm"]];
function currentFilter(){const f=params().get("filter");return filterOptions.some(x=>x[0]===f)?f:"all";}
function renderLibrary(level){
 const c=configs[level],all=rows().filter(x=>x.level===level),done=history(),ready=all.filter(x=>x.ready).length,filter=currentFilter(),finished=all.filter(x=>done[x.code]).length;
 const shown=all.filter(x=>filter==="all"||filter==="new"&&!done[x.code]||filter==="done"&&done[x.code]||filter==="ready"&&x.ready);
 return '<div class="hskk-workspace">'+tabs("hskk")+'<nav class="exam-levels hskk-exam-levels" aria-label="Cấp độ HSKK">'+Object.entries(configs).map(([k,v])=>'<a href="'+href(k)+'" class="btn exam-level '+(k===level?"chosen":"secondary")+'" '+(k===level?'aria-current="page"':'')+'>HSKK '+v.name+'</a>').join("")+'</nav><section class="panel exam-intro exam-library-intro"><div><span class="exam-kicker">Kho đề HSKK</span><h2>Luyện thi HSKK '+c.name+'</h2><p>'+total(c)+' câu trong '+c.minutes+' phút. Nghe đề, trả lời và thu âm ngay trên trình duyệt.</p></div><div class="exam-library-stats"><div><strong>'+all.length+'</strong><small>Bộ đề</small></div><div><strong>'+ready+'</strong><small>Có thể làm</small></div><div><strong>'+finished+'</strong><small>Đã làm</small></div></div></section><p class="exam-coverage-note"><b>Thử:</b> không tính giờ, làm từng câu và nhận điểm ngay. <b>Thi:</b> như thi thật, có đếm giờ, nói liền mạch cả bài.</p><div class="exam-library-heading"><div><h2>Danh sách đề thi</h2><p>'+shown.length+' / '+all.length+' bộ đề</p></div><nav class="duck-exam-filters" aria-label="Lọc đề">'+filterOptions.map(([k,v])=>'<a class="btn '+(filter===k?"sm":"secondary sm")+'" href="'+href(level)+'&amp;filter='+k+'" '+(filter===k?'aria-current="page"':'')+'>'+v+'</a>').join("")+'</nav></div><div class="exam-cards hskk-cards">'+shown.map(x=>'<article class="panel exam-card" data-hskk-card="'+x.number+'"><div class="exam-card-top"><span class="exam-paper-icon">'+icon+'</span>'+(!x.ready?'<span class="exam-status">Chỉ xem đề</span>':'')+'</div><h2>'+label(x)+'</h2><div class="exam-card-meta"><span>'+total(c)+' câu</span><span>'+c.minutes+' phút</span></div><div class="exam-card-history"><span>'+(done[x.code]?"Đã làm "+Number(done[x.code].count||0)+" lần":"Chưa làm đề")+'</span></div><div class="exam-actions">'+(x.ready?'<a class="btn secondary exam-mode" href="'+href(level,x.code)+'">Thử</a><a class="btn exam-mode" href="'+href(level,x.code)+'&amp;mode=full">Thi</a>':'<a class="btn secondary exam-mode" href="'+href(level,x.code)+'">Xem đề</a>')+'</div></article>').join("")+'</div>'+(!shown.length?'<div class="panel empty">Không có đề phù hợp với bộ lọc.</div>':'')+'<section class="panel exam-history"><h2>Lịch sử làm đề</h2>'+(finished?all.filter(x=>done[x.code]).map(x=>'<div class="exam-history-row"><b>'+label(x)+'</b><span>Đã làm '+Number(done[x.code].count||0)+' lần</span>'+(x.ready?'<a class="btn secondary sm" href="'+href(level,x.code)+'">Làm lại</a>':'')+'</div>').join(""):'<p>Chưa có bài thi đã nộp.</p>')+'</section></div>';
}
function paperViewer(kind,title){
 return '<section class="panel hskk-room-panel hskk-paper-panel" data-hskk-viewer="'+kind+'"><div class="hskk-viewer-head"><h2>'+title+'</h2><div class="hskk-page-nav"><button class="btn secondary sm" type="button" data-hskk-prev disabled aria-label="Trang trước">‹</button><span data-hskk-page>– / –</span><button class="btn secondary sm" type="button" data-hskk-next disabled aria-label="Trang sau">›</button></div></div><div class="hskk-paper-content" data-hskk-canvas-wrap><canvas data-hskk-canvas aria-label="'+title+'" hidden></canvas><p data-hskk-paper-status role="status">Đang tải nội dung…</p></div><div class="exam-actions"><button type="button" class="btn secondary sm" data-hskk-paper-retry hidden>Tải lại nội dung</button></div></section>';
}
function renderRoom(p){
 const c=configs[p.level];
 return '<div class="hskk-workspace hskk-room" data-hskk-paper="'+p.code+'"><div class="hskk-room-top"><a class="btn secondary" href="'+href(p.level)+'">← Về kho đề</a><div class="hskk-clock" aria-label="Thời gian luyện tập" data-hskk-clock>'+String(c.minutes).padStart(2,"0")+':00</div></div><section class="panel exam-intro exam-library-intro hskk-room-intro"><div><span class="exam-kicker">HSKK · '+c.name+'</span><h2>'+label(p)+' · '+(params().get("mode")==="full"?"Thi":"Thử")+'</h2><p>'+(params().get("mode")==="full"?total(c)+' câu trong '+c.minutes+' phút. Bấm Bắt đầu làm bài, bài nghe tự chạy và micro thu liền mạch.':'Không tính giờ. Bấm số câu để nghe đúng câu đó, nhận điểm và lời sửa cho từng câu.')+'</p></div><div class="hskk-part-list">'+c.parts.map((x,i)=>'<div><span>0'+(i+1)+'</span><b>'+x[0]+'</b><small>'+x[1]+' câu</small></div>').join("")+'</div></section><div class="hskk-room-grid">'+paperViewer("question","Nội dung đề thi")+'<div class="hskk-room-controls"><section class="panel hskk-room-panel"><h2>Nghe đề</h2><audio controls controlslist="nodownload noremoteplayback" disableRemotePlayback preload="metadata" data-hskk-audio aria-label="Audio đề thi" src="/api/hskk-audio/'+p.code+'"></audio><p data-hskk-audio-status role="status">Đang tải bài nghe…</p><button type="button" class="btn secondary sm" data-hskk-retry>Tải lại bài nghe</button></section><div data-hskk-questions></div><section class="panel hskk-room-panel" data-hskk-full hidden><h2>Bài nói của bạn</h2><p>Đeo tai nghe và cho phép dùng micro để thu âm.</p><div class="hskk-record-actions"><button type="button" class="btn" data-hskk-start disabled>Bắt đầu làm bài</button><button type="button" class="btn secondary" data-hskk-stop disabled>Dừng thu âm</button></div><p data-hskk-status role="status">Chưa thu âm</p><div data-hskk-playback hidden><audio controls data-hskk-recorded aria-label="Nghe lại bài nói"></audio><a class="btn secondary" data-hskk-download>Tải bài nói của tôi</a></div><button type="button" class="btn" data-hskk-finish disabled>Hoàn thành bài luyện</button><p data-hskk-result role="status"></p></section></div></div><div data-hskk-review hidden>'+(p.hasAnswer?paperViewer("answer","So với đáp án"):'<section class="panel hskk-room-panel"><h2>So với đáp án</h2><p>Chưa có đáp án riêng cho đề này.</p></section>')+'<p>Điểm từng câu dựa trên nội dung bạn nói, chưa tính phát âm và thanh điệu.</p><div data-hskk-ai></div></div></div>';
}
function renderPreview(p){
 const c=configs[p.level];
 return '<div class="hskk-workspace hskk-preview" data-hskk-paper="'+p.code+'"><div class="hskk-room-top"><a class="btn secondary" href="'+href(p.level)+'">← Về kho đề</a></div><section class="panel exam-intro"><div><span class="exam-kicker">HSKK · '+c.name+'</span><h2>'+label(p)+'</h2><p>Đã có nội dung đề. Chế độ luyện với bài nghe chưa sẵn sàng.</p></div></section>'+paperViewer("question","Nội dung đề thi")+'</div>';
}
function render(){
 const level=currentLevel(),code=params().get("paper"),p=rows().find(x=>x.code===code&&x.level===level);
 return p?(p.ready?renderRoom(p):renderPreview(p)):renderLibrary(level);
}
let pdfEnginePromise;
function getPdfEngine(){return pdfEnginePromise||(pdfEnginePromise=import("./vendor/pdfjs/pdf.min.mjs").then(m=>{m.GlobalWorkerOptions.workerSrc=new URL("vendor/pdfjs/pdf.worker.min.mjs",document.baseURI).href;return m;}).catch(e=>{pdfEnginePromise=null;throw e;}));}
function mountViewer(root,code,kind,onReady){
 const q=s=>root.querySelector(s),canvas=q("[data-hskk-canvas]"),wrap=q("[data-hskk-canvas-wrap]"),status=q("[data-hskk-paper-status]"),prev=q("[data-hskk-prev]"),next=q("[data-hskk-next]"),num=q("[data-hskk-page]"),retry=q("[data-hskk-paper-retry]");
 let dead=false,serial=0,doc=null,job=null,controller=null,task=null,page=1,busy=false,observer=null;
 const buttons=()=>{prev.disabled=busy||!doc||page<=1;next.disabled=busy||!doc||page>=doc.numPages;};
 async function paint(){
  if(dead||!doc||busy)return;busy=true;buttons();const token=serial;
  try{const pg=await doc.getPage(page);if(dead||token!==serial)return;const natural=pg.getViewport({scale:1}),width=Math.max(200,wrap.clientWidth-20),scale=Math.min(2.4,width/natural.width),dpr=Math.min(2,window.devicePixelRatio||1),vp=pg.getViewport({scale});canvas.width=Math.ceil(vp.width*dpr);canvas.height=Math.ceil(vp.height*dpr);canvas.style.width=Math.floor(vp.width)+"px";canvas.style.height="auto";canvas.hidden=false;job=pg.render({canvasContext:canvas.getContext("2d"),viewport:vp,transform:dpr===1?null:[dpr,0,0,dpr,0,0]});await job.promise;if(dead||token!==serial)return;status.hidden=true;num.textContent=page+" / "+doc.numPages;onReady(true);}
  catch(e){if(!dead&&token===serial){canvas.hidden=true;status.hidden=false;status.textContent="Không thể hiển thị trang. Thử tải lại.";retry.hidden=false;onReady(false);}}
  finally{busy=false;buttons();}
 }
 async function load(){
  const token=++serial;if(controller)controller.abort();if(job)try{job.cancel();}catch(e){}if(task)try{await task.destroy();}catch(e){}if(dead||token!==serial)return;doc=null;busy=false;page=1;canvas.hidden=true;status.hidden=false;status.textContent="Đang tải nội dung…";retry.hidden=true;onReady(false);buttons();controller=new AbortController();
  try{const response=await fetch("/api/hskk-paper/"+code+"?kind="+kind,{cache:"no-store",signal:controller.signal});if(!response.ok||!(response.headers.get("content-type")||"").includes("application/pdf"))throw Error("source");const data=new Uint8Array(await response.arrayBuffer());if(dead||token!==serial)return;const m=await getPdfEngine();if(dead||token!==serial)return;task=m.getDocument({data,isEvalSupported:false,disableFontFace:false});const loaded=await task.promise;if(dead||token!==serial){await loaded.destroy();return;}if(loaded.numPages<1||loaded.numPages>60)throw Error("pages");doc=loaded;await paint();}
  catch(e){if(!dead&&token===serial){status.hidden=false;status.textContent="Chưa tải được nội dung đề. Vui lòng thử lại.";retry.hidden=false;onReady(false);}}
 }
 prev.onclick=()=>{if(!busy&&doc&&page>1){page--;void paint();}};next.onclick=()=>{if(!busy&&doc&&page<doc.numPages){page++;void paint();}};retry.onclick=()=>void load();
 if(typeof ResizeObserver!=="undefined"){let w=wrap.clientWidth;observer=new ResizeObserver(()=>{const nw=wrap.clientWidth;if(Math.abs(nw-w)>8&&!busy&&doc){w=nw;void paint();}});observer.observe(wrap);}
 void load();
 return ()=>{dead=true;serial++;controller?.abort();observer?.disconnect();try{job?.cancel();}catch(e){}if(task)Promise.resolve(task.destroy()).catch(()=>{});};
}
let dispose=null;
function mount(){
 if(dispose){dispose();dispose=null;}
 const preview=document.querySelector(".hskk-preview");if(preview){dispose=mountViewer(preview.querySelector('[data-hskk-viewer="question"]'),preview.dataset.hskkPaper,"question",()=>{});return;}
 const root=document.querySelector(".hskk-room");if(!root)return;
 const paper=rows().find(x=>x.code===root.dataset.hskkPaper);if(!paper)return;
 const q=s=>root.querySelector(s),audio=q("[data-hskk-audio]"),start=q("[data-hskk-start]"),stop=q("[data-hskk-stop]"),finish=q("[data-hskk-finish]"),status=q("[data-hskk-status]"),clock=q("[data-hskk-clock]"),playback=q("[data-hskk-playback]"),recorded=q("[data-hskk-recorded]"),download=q("[data-hskk-download]"),result=q("[data-hskk-result]");
 const cue=window.HSKKCues?.[paper.code];let practice=null,stopAt=0,mode=params().get("mode")==="full"?"full":"questions",alive=true,rec=null,stream=null,url=null,timer=null,chunks=[],deadline=0,busy=false,finished=false,paperReady=false,audioReady=false,answerDispose=null,recordingBlob=null;
 function syncStart(){start.disabled=mode!=="full"||busy||finished||rec?.state==="recording"||!paperReady||!audioReady;practice?.sync();}
 const sessionId="hskk:"+paper.code,host=q("[data-hskk-questions]"),full=q("[data-hskk-full]");
 if(window.HSKFreeAI)practice=window.HSKFreeAI.mountRecorder(host,{code:paper.code,first:1,last:total(configs[paper.level]),id:sessionId,canRecord:()=>mode==="questions"&&paperReady&&audioReady,pauseSource:()=>audio.pause(),onSelect:cue&&playFrom,onSubmit:()=>{audio.pause();if(!practice.session.historySaved){practice.session.historySaved=true;saveDone(paper.code);}}});
 // Play one question and stop where the learner should speak. Playing on from there follows the whole recording.
 function playFrom(n){stopAt=cue.e[n-1];audio.currentTime=cue.q[n-1];audio.play().then(()=>{if(alive&&!audio.paused)q("[data-hskk-audio-status]").textContent="Đang phát câu "+n+".";}).catch(e=>{if(alive&&e.name!=="AbortError")q("[data-hskk-audio-status]").textContent="Chưa phát được câu "+n+". Hãy bấm nút phát.";});}
 audio.addEventListener("timeupdate",()=>{
  if(!cue||mode!=="questions"||audio.paused||audio.seeking)return;const t=audio.currentTime;const n=cue.q.filter(at=>at<=t+.05).length;
  if(n)practice?.select(n);
  if(stopAt&&t>=stopAt){const near=t<stopAt+1;stopAt=0;if(near){audio.pause();q("[data-hskk-audio-status]").textContent="Đã phát xong câu "+n+". Bấm thu âm để trả lời.";}}
 });
 host.hidden=mode!=="questions";full.hidden=mode!=="full";clock.hidden=mode!=="full";audio.controls=mode!=="full";
 const paperDispose=mountViewer(q('[data-hskk-viewer="question"]'),paper.code,"question",ok=>{paperReady=ok;syncStart();});
 function release(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}}
 function stopTimer(){if(timer){clearInterval(timer);timer=null;}}
 function tick(){if(!alive)return;const sec=Math.max(0,Math.ceil((deadline-Date.now())/1000));clock.textContent=String(Math.floor(sec/60)).padStart(2,"0")+":"+String(sec%60).padStart(2,"0");if(!sec){stopTimer();status.textContent="Hết thời gian luyện tập.";if(rec?.state==="recording")rec.stop();audio.pause();}}
 function audioLoaded(){if(alive){audioReady=true;q("[data-hskk-audio-status]").textContent="Bài nghe đã sẵn sàng.";syncStart();}}
 audio.addEventListener("loadedmetadata",audioLoaded);audio.addEventListener("canplay",audioLoaded);
 audio.addEventListener("error",()=>{if(alive){audioReady=false;syncStart();q("[data-hskk-audio-status]").textContent="Không tải được bài nghe. Vui lòng thử lại.";}});if(audio.readyState>=1)audioLoaded();
 for(const type of ["playing","pause"])audio.addEventListener(type,()=>{if(type==="pause"?stopAt:!stopAt)q("[data-hskk-audio-status]").textContent="";});
 q("[data-hskk-retry]").onclick=()=>{audioReady=false;syncStart();q("[data-hskk-audio-status]").textContent="Đang tải lại bài nghe…";audio.load();};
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
   rec.start(250);stop.disabled=false;playback.hidden=true;status.textContent="Đang thu âm…";deadline=Date.now()+configs[paper.level].minutes*60000;tick();timer=setInterval(tick,250);audio.currentTime=0;audio.play().catch(()=>{if(alive)status.textContent="Đang thu âm. Hãy bấm phát audio đề.";});
  }catch(e){release();if(alive){status.textContent="Không thể mở micro. Kiểm tra quyền truy cập.";syncStart();}}finally{busy=false;syncStart();}
 };
 stop.onclick=()=>{if(rec?.state==="recording"){rec.stop();audio.pause();}};
 finish.onclick=()=>{if(finished||!url||rec?.state==="recording")return;finished=true;finish.disabled=true;start.disabled=true;const saved=saveDone(paper.code);result.textContent=saved?"Đã hoàn thành · Đã lưu lượt luyện":"Đã hoàn thành · Không lưu được lịch sử";q("[data-hskk-review]").hidden=false;if(paper.hasAnswer)answerDispose=mountViewer(q('[data-hskk-viewer="answer"]'),paper.code,"answer",()=>{});if(recordingBlob&&window.HSKFreeAI)void window.HSKFreeAI.mountSpeech(q("[data-hskk-ai]"),recordingBlob);};
 dispose=()=>{alive=false;stopTimer();audio.pause();if(rec?.state==="recording")rec.stop();release();if(url)URL.revokeObjectURL(url);paperDispose();answerDispose?.();practice?.dispose();};
}
window.HSKKRoom={render,tabs,mount};
})();
