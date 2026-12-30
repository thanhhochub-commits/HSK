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
 return '<div class="hskk-workspace">'+tabs("hskk")+'<nav class="exam-levels hskk-exam-levels" aria-label="Cấp độ HSKK">'+Object.entries(configs).map(([k,v])=>'<a href="'+href(k)+'" class="btn exam-level '+(k===level?"chosen":"secondary")+'" '+(k===level?'aria-current="page"':'')+'>HSKK '+v.name+'</a>').join("")+'</nav><section class="panel exam-intro exam-library-intro"><div><span class="exam-kicker">Kho đề HSKK</span><h2>Luyện thi HSKK '+c.name+'</h2><p>'+total(c)+' câu trong '+c.minutes+' phút. Nghe đề, trả lời và thu âm ngay trên trình duyệt.</p></div><div class="exam-library-stats"><div><strong>'+all.length+'</strong><small>Bộ đề</small></div><div><strong>'+ready+'</strong><small>Có thể làm</small></div><div><strong>'+finished+'</strong><small>Đã làm</small></div></div></section><p class="exam-coverage-note"><b>Luyện nghe</b> không tính giờ, làm từng câu và nhận điểm ngay. <b>Thi:</b> như thi thật, có đếm giờ, nói liền mạch cả bài.</p><div class="exam-library-heading"><div><h2>Danh sách đề thi</h2><p>'+shown.length+' / '+all.length+' bộ đề</p></div><nav class="duck-exam-filters" aria-label="Lọc đề">'+filterOptions.map(([k,v])=>'<a class="btn '+(filter===k?"sm":"secondary sm")+'" href="'+href(level)+'&amp;filter='+k+'" '+(filter===k?'aria-current="page"':'')+'>'+v+'</a>').join("")+'</nav></div><div class="exam-cards hskk-cards">'+shown.map(x=>'<article class="panel exam-card" data-hskk-card="'+x.number+'"><div class="exam-card-top"><span class="exam-paper-icon">'+icon+'</span>'+'</div><h2>'+label(x)+'</h2><div class="exam-card-meta"><span>'+total(c)+' câu</span><span>'+c.minutes+' phút</span></div><div class="exam-card-history"><span>'+(done[x.code]?"Đã làm "+Number(done[x.code].count||0)+" lần":"Chưa làm đề")+'</span></div><div class="exam-actions">'+(x.ready?'<a class="btn secondary exam-mode" href="'+href(level,x.code)+'">Luyện nghe</a><a class="btn exam-mode" href="'+href(level,x.code)+'&amp;mode=full">Thi</a>':'<a class="btn secondary exam-mode" href="'+href(level,x.code)+'">Luyện nghe</a>')+'</div></article>').join("")+'</div>'+(!shown.length?'<div class="panel empty">Không có đề phù hợp với bộ lọc.</div>':'')+'<section class="panel exam-history"><h2>Lịch sử làm đề</h2>'+(finished?all.filter(x=>done[x.code]).map(x=>'<div class="exam-history-row"><b>'+label(x)+'</b><span>Đã làm '+Number(done[x.code].count||0)+' lần</span>'+(x.ready?'<a class="btn secondary sm" href="'+href(level,x.code)+'">Làm lại</a>':'')+'</div>').join(""):'<p>Chưa có bài thi đã nộp.</p>')+'</section></div>';
}
function paperViewer(kind,title){
 return '<section class="panel hskk-room-panel hskk-paper-panel" data-hskk-viewer="'+kind+'"><div class="hskk-viewer-head"><h2>'+title+'</h2><button class="btn secondary sm hskk-full-button" type="button" data-hskk-expand aria-pressed="false" aria-label="Toàn màn hình"><span aria-hidden="true">⛶</span> <span data-hskk-expand-label>Toàn màn hình</span></button></div><div class="hskk-viewer-toolbar" role="group" aria-label="Điều khiển trang đề"><div class="hskk-page-nav"><button class="btn secondary sm" type="button" data-hskk-prev disabled aria-label="Trang trước">‹</button><span data-hskk-page aria-live="polite">– / –</span><button class="btn secondary sm" type="button" data-hskk-next disabled aria-label="Trang sau">›</button></div><div class="hskk-zoom-controls"><button class="btn secondary sm" type="button" data-hskk-zoom-out disabled aria-label="Thu nhỏ">−</button><span data-hskk-zoom-label>100%</span><button class="btn secondary sm" type="button" data-hskk-zoom-in disabled aria-label="Phóng to">+</button><button class="btn secondary sm" type="button" data-hskk-fit disabled>Vừa chiều rộng</button>'+(kind==="question"?'<button class="btn secondary sm" type="button" data-hskk-original disabled aria-pressed="false">Trang đầy đủ</button>':'')+'</div></div><div class="hskk-paper-content" data-hskk-canvas-wrap tabindex="0" aria-label="Nội dung PDF, cuộn để xem"><canvas data-hskk-canvas aria-label="'+title+'" hidden></canvas><p data-hskk-paper-status role="status">Đang tải nội dung…</p></div><div class="exam-actions hskk-paper-retry"><button type="button" class="btn secondary sm" data-hskk-paper-retry hidden>Tải lại nội dung</button></div></section>';
}
function renderRoom(p){
 const c=configs[p.level];
 const full=params().get("mode")==="full";
 let number=0;
 const groups=c.parts.map(([name,count])=>{
  const items=Array.from({length:count},()=>'<span data-number="'+(++number)+'">'+number+'</span>');
  return '<section><strong>'+name+'</strong><div class="oral-numbers">'+items.join("")+'</div></section>';
 }).join("");
 return '<div class="hskk-workspace hskk-room" data-hskk-paper="'+p.code+'">'
  +'<div class="hskk-room-top"><a class="btn secondary sm" href="'+href(p.level)+'">← Về kho đề</a><strong>'+label(p)+' · '+(full?"Thi":"Thử")+'</strong></div>'
  +'<section class="panel oral-listen"><div><strong>Luyện nghe</strong><p>'+(full?"Bài nghe và thu âm cùng bắt đầu khi bạn làm bài.":"Chọn câu để nghe và luyện nói, không tính giờ.")+'</p></div><audio controls controlslist="nodownload noremoteplayback" disableRemotePlayback preload="metadata" data-hskk-audio aria-label="Audio đề thi" src="/api/hskk-audio/'+p.code+'"></audio><p data-hskk-audio-status role="status"></p><button type="button" class="btn secondary sm" data-hskk-retry>Tải lại bài nghe</button></section>'
  +'<div class="hskk-room-grid"><section class="panel oral-main"><div class="oral-line"><strong data-oral-label>HSKK · '+c.name+' · '+total(c)+' câu</strong><div class="hskk-clock" data-hskk-clock>'+String(c.minutes).padStart(2,"0")+':00</div></div>'
  +'<progress data-oral-progress value="0" max="'+total(c)+'" aria-label="Vị trí bài nghe"></progress><h2 data-oral-title>'+c.parts[0][0]+'</h2>'
  +paperViewer("question",label(p))+'</section><div class="hskk-room-controls">'
  +(full?'<section class="panel oral-list"><h2>Danh sách câu hỏi</h2>'+groups+'</section>':"")
  +'<div data-hskk-questions></div><section class="panel hskk-room-panel" data-hskk-full hidden><h2>Bài nói của bạn</h2><p>Đeo tai nghe và cho phép dùng micro để thu âm.</p><div class="hskk-record-actions"><button type="button" class="btn" data-hskk-start disabled>Bắt đầu làm bài</button><button type="button" class="btn secondary" data-hskk-stop disabled>Dừng thu âm</button></div><p data-hskk-status role="status">Chưa thu âm</p><div data-hskk-playback hidden><audio controls data-hskk-recorded aria-label="Nghe lại bài nói"></audio><a class="btn secondary" data-hskk-download>Tải bài nói của tôi</a></div><button type="button" class="btn" data-hskk-finish disabled>Hoàn thành bài luyện</button><p data-hskk-result role="status"></p></section></div></div><div data-hskk-review hidden>'+(p.hasAnswer?paperViewer("answer","So với đáp án"):'<section class="panel hskk-room-panel"><h2>So với đáp án</h2><p>Chưa có đáp án riêng cho đề này.</p></section>')+'<p>Điểm từng câu dựa trên nội dung bạn nói, chưa tính phát âm và thanh điệu.</p><div data-hskk-ai></div></div></div>';
}
// Original practice prompts replace only the missing listening task, never the source paper.
const drills={
 H81311:["明天的会议改在三楼举行。","请把刚才的地址再说一遍。","她每天骑自行车去上班。","这道菜比我想象的辣得多。","你要是有空，就来我家坐坐。","我们到车站时，火车已经开走了。","我把要买的东西都写在纸上了。","由于大雾，今天上午的航班取消了。","他虽然没说什么，但是看上去很高兴。","养成一个好习惯，有时候需要很长时间。"],
 H81312:["这附近有一家新开的书店。","他们约好周六一起去爬山。","麻烦你帮我把窗户关一下。","我从来没见过这么大的雪。","这条路正在修，我们换条路走吧。","她一边整理照片，一边给我讲旅行的故事。","这台电脑用了五年，最近才出了点问题。","只要提前订票，就能选到合适的座位。","我刚把手机放进口袋，电话就响了。","与其在家里等消息，不如主动打个电话问问。"],
 H91311:[
 "社区里有一块空地，过去总有人把车停在那里。去年春天，几位居民提议把它改成小花园。有人担心花园建好后没人照料，便提出先拿一小块地试试。没想到，报名参加的居民越来越多。如今，大家轮流浇水，还在树下摆了几把椅子。原来见面只点点头的邻居，现在常坐在一起聊天。",
 "小林第一次负责组织公司的培训。他花了一个星期准备讲义，结果培训当天，大家最关心的却是工作中遇到的具体困难。第二次培训前，他请每位同事先交一个问题，再把相似的问题归到一起。上课时，他让大家分组讨论解决办法。这一次，时间到了，许多人还舍不得走。",
 "一位面包师发现，每天关门时总会剩下一些面包。他试着减少产量，可是下班后来买面包的老顾客又常常买不到。后来，他开始接受预订，并在傍晚公布当天剩余的品种和数量。这样一来，顾客不用白跑一趟，店里浪费的面包也越来越少了。"],
 H91312:[
 "老周退休后报名学摄影。起初，他以为只要买一台好相机，就能拍出好照片。老师却让他连续一个月在同一个路口拍照。几天下来，他就觉得没什么可拍了。直到一个雨天，他从路面的积水里看见了整条街的倒影。此后，他开始留意光线和天气的变化，慢慢找到了自己的拍摄角度。",
 "一家图书馆打算延长开放时间。工作人员原以为，读者最希望图书馆晚上晚一点关门。调查后才发现，附近不少上班族更希望早晨上班前能借还书。图书馆于是提前半小时开门，并在门口安装了自助还书机。几个月后，早晨来借书的人数比过去增加了一倍。",
 "为了鼓励孩子做家务，一位父亲规定，每洗一次碗就能得到两块钱。起初，儿子十分积极，可是有一天，奶奶请他帮忙拿个杯子，他也问能得多少钱。父亲意识到问题所在，便和家人商量，列出每个人应该承担的家务。现在，一家人每周轮流做饭、洗碗，谁忙不过来，别人就主动帮忙。"]
};
const printed={
 H81311:["你最想感谢的人是谁？为什么？","你对自己现在的生活满意吗？为什么？"],
 H81312:["请简单介绍一下，跟一年以前比，你有哪些变化？","你对“失败是成功之母”这句话是怎么理解的？"],
 H91311:["请谈谈你未来五年的人生规划。","你认为电子书会取代纸质图书吗？为什么？"],
 H91312:["你有什么愿望？你打算如何实现它？","选择工作时，你最看重什么？福利待遇、发展前景还是其他方面？为什么？"]
};
function previewAudio(p){
 const custom=drills[p.code];
 return '<section class="panel hskk-room-panel"><h2>Luyện nghe</h2>'+
 (custom?'<div class="exam-actions" style="flex-wrap:wrap">'+practiceLines(p.code).map((_,i)=>'<button type="button" class="btn secondary sm" data-preview-line="'+i+'" aria-pressed="false">Nghe câu '+(i+1)+'</button>').join("")+'</div>':'')+
 '<audio style="width:100%" data-preview-player controls preload="none" '+(custom?'hidden':'src="/api/hskk-audio/'+p.code+'"')+'></audio>'+
 '<label class="btn secondary sm">Chọn MP3 trên máy<input type="file" hidden accept="audio/mpeg,.mp3" data-preview-file></label><p data-preview-error role="alert"></p></section>';
}
function practiceLines(code){
 return [...drills[code],...(code.startsWith("H8")?["第十一题，请看第一张图片，说一段话。","第十二题，请看第二张图片，说一段话。"]:["第四题，请朗读试卷上的文章。"]),...printed[code]];
}
function mountPreview(root){
 const code=root.dataset.hskkPaper,audio=root.querySelector("[data-preview-player]"),error=root.querySelector("[data-preview-error]");
 let url=null,selected=null;
 const reset=()=>{if(selected)selected.setAttribute("aria-pressed","false");selected=null;};
 const stop=()=>{if(selected)window.HSKSpeech.stop();reset();};
 audio.onplay=()=>{stop();error.textContent="";};
 audio.onerror=()=>{error.textContent="Không mở được bài nghe. Hãy thử lại hoặc chọn MP3 đúng mã đề.";};
 root.querySelector("[data-preview-file]").onchange=e=>{
   const file=e.target.files[0];if(!file)return;
   stop();audio.pause();if(url)URL.revokeObjectURL(url);
   audio.src=url=URL.createObjectURL(file);audio.hidden=false;error.textContent="";
 };
 root.querySelectorAll("[data-preview-line]").forEach(b=>b.onclick=()=>{
   const repeat=b===selected;stop();audio.pause();if(repeat)return;
   error.textContent="";selected=b;b.setAttribute("aria-pressed","true");
   window.HSKSpeech.play(practiceLines(code)[Number(b.dataset.previewLine)],{end:reset,cancel:reset,error:()=>{reset();error.textContent="Chưa phát được. Hãy kiểm tra kết nối và thử lại.";}});
 });
 const close=mountViewer(root.querySelector('[data-hskk-viewer="question"]'),code,"question",()=>{});
 return ()=>{stop();audio.pause();if(url)URL.revokeObjectURL(url);close();};
}
function renderPreview(p){
 const c=configs[p.level];
 return '<div class="hskk-workspace hskk-preview" data-hskk-paper="'+p.code+'"><div class="hskk-room-top"><a class="btn secondary" href="'+href(p.level)+'">← Về kho đề</a></div><section class="panel exam-intro"><div><span class="exam-kicker">HSKK · '+c.name+'</span><h2>'+label(p)+'</h2><p>Nghe và luyện nói theo từng phần.</p></div></section>'+previewAudio(p)+paperViewer("question","Nội dung đề thi")+'</div>';
}
function render(){
 const level=currentLevel(),code=params().get("paper"),p=rows().find(x=>x.code===code&&x.level===level);
 return p?(p.ready?renderRoom(p):renderPreview(p)):renderLibrary(level);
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
 const preview=document.querySelector(".hskk-preview");if(preview){dispose=mountPreview(preview);return;}
 const root=document.querySelector(".hskk-room");if(!root)return;
 const paper=rows().find(x=>x.code===root.dataset.hskkPaper);if(!paper)return;
 const q=s=>root.querySelector(s),audio=q("[data-hskk-audio]"),start=q("[data-hskk-start]"),stop=q("[data-hskk-stop]"),finish=q("[data-hskk-finish]"),status=q("[data-hskk-status]"),clock=q("[data-hskk-clock]"),playback=q("[data-hskk-playback]"),recorded=q("[data-hskk-recorded]"),download=q("[data-hskk-download]"),result=q("[data-hskk-result]");
 const cue=window.HSKKCues?.[paper.code];let practice=null,stopAt=0,mode=params().get("mode")==="full"?"full":"questions",alive=true,rec=null,stream=null,url=null,timer=null,chunks=[],deadline=0,busy=false,finished=false,paperReady=false,audioReady=false,answerDispose=null,recordingBlob=null;
 function syncStart(){start.disabled=mode!=="full"||busy||finished||rec?.state==="recording"||!paperReady||!audioReady;practice?.sync();}
 const sessionId="hskk:"+paper.code,host=q("[data-hskk-questions]"),full=q("[data-hskk-full]");
 if(window.HSKFreeAI)practice=window.HSKFreeAI.mountRecorder(host,{code:paper.code,first:1,last:total(configs[paper.level]),id:sessionId,canRecord:()=>mode==="questions"&&paperReady&&audioReady,pauseSource:()=>audio.pause(),onSelect:cue&&playFrom,onSubmit:()=>{audio.pause();if(!practice.session.historySaved){practice.session.historySaved=true;saveDone(paper.code);}}});
 // Play one question and stop where the learner should speak. Playing on from there follows the whole recording.
 function playFrom(n){showQuestion(n);stopAt=cue.e[n-1];audio.currentTime=cue.q[n-1];audio.play().then(()=>{if(alive&&!audio.paused)q("[data-hskk-audio-status]").textContent="";}).catch(e=>{if(alive&&e.name!=="AbortError")q("[data-hskk-audio-status]").textContent="Chưa phát được câu "+n+". Hãy bấm nút phát.";});}
 function showQuestion(index){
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
 audio.addEventListener("timeupdate",()=>{
  if(!alive||!cue||audio.seeking)return;
 const index=cue.q.filter(at=>at<=audio.currentTime+.05).length;
 showQuestion(index);
 if(mode!=="questions"||audio.paused)return;const t=audio.currentTime;const n=index;
  if(n)practice?.select(n);
  if(stopAt&&t>=stopAt){const near=t<stopAt+1;stopAt=0;if(near){audio.pause();q("[data-hskk-audio-status]").textContent="Bấm thu âm để trả lời.";}}
 });
 if(mode==="full")q(".oral-listen").append(start);
 host.hidden=mode!=="questions";full.hidden=mode!=="full";clock.hidden=mode!=="full";audio.controls=mode!=="full";
 const paperDispose=mountViewer(q('[data-hskk-viewer="question"]'),paper.code,"question",ok=>{paperReady=ok;syncStart();});
 function release(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}}
 function stopTimer(){if(timer){clearInterval(timer);timer=null;}}
 function tick(){if(!alive)return;const sec=Math.max(0,Math.ceil((deadline-Date.now())/1000));clock.textContent=String(Math.floor(sec/60)).padStart(2,"0")+":"+String(sec%60).padStart(2,"0");if(!sec){stopTimer();status.textContent="Hết thời gian luyện tập.";if(rec?.state==="recording")rec.stop();audio.pause();}}
 function audioLoaded(){if(alive){audioReady=true;q("[data-hskk-audio-status]").textContent="";syncStart();}}
 audio.addEventListener("loadedmetadata",audioLoaded);audio.addEventListener("canplay",audioLoaded);
 audio.addEventListener("error",()=>{if(alive){audioReady=false;syncStart();q("[data-hskk-audio-status]").textContent="Không tải được bài nghe. Vui lòng thử lại.";}});if(audio.readyState>=1)audioLoaded();
 for(const type of ["playing","pause"])audio.addEventListener(type,()=>{if(type==="pause"?stopAt:!stopAt)q("[data-hskk-audio-status]").textContent="";});
 q("[data-hskk-retry]").onclick=()=>{audioReady=false;syncStart();q("[data-hskk-audio-status]").textContent="";audio.load();if(mode==="questions")audio.play().catch(()=>{});};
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
