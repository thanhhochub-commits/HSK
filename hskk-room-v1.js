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
const drive=id=>"https://drive.google.com/file/d/"+id+"/view";
const storageKey="hsk-duck-hskk-history-v1";
function history(){try{return JSON.parse(localStorage.getItem(storageKey)||"{}")||{};}catch(e){return {};}}
function saveDone(code){try{const h=history();h[code]={count:(Number(h[code]?.count)||0)+1,at:new Date().toISOString()};localStorage.setItem(storageKey,JSON.stringify(h));return true;}catch(e){return false;}}
function tabs(kind){return '<nav class="hskk-kind-tabs" aria-label="Loại kỳ thi"><a class="'+(kind==="hsk"?"selected":"")+'" href="#exam?library=1" '+(kind==="hsk"?'aria-current="page"':'')+'><b>HSK</b><span>Nghe · Đọc · Viết</span></a><a class="'+(kind==="hskk"?"selected":"")+'" href="'+href(currentLevel())+'" '+(kind==="hskk"?'aria-current="page"':'')+'><b>HSKK</b><span>Khẩu ngữ</span></a></nav>';}
function sourceLink(id,label){return id?'<a class="btn secondary sm" href="'+drive(id)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>':"";}
function renderLibrary(level){
 const c=configs[level],all=rows().filter(x=>x.level===level),done=history(),ready=all.filter(x=>x.audioOK&&x.pdf).length;
 return '<div class="hskk-workspace">'+tabs("hskk")+'<div class="hskk-level-tabs" aria-label="Cấp độ HSKK">'+Object.entries(configs).map(([k,v])=>'<a href="'+href(k)+'" class="'+(k===level?"selected":"")+'" '+(k===level?'aria-current="page"':'')+'><b>'+v.name+'</b><span lang="zh-CN">'+v.cn+'</span></a>').join("")+'</div><section class="panel hskk-hero"><div><span class="hskk-kicker">KHO ĐỀ KHẨU NGỮ · HSKK</span><h2>HSKK '+c.name+'</h2><p>Nghe đề gốc, luyện nói và thu âm câu trả lời.</p><div class="hskk-stats"><span><b>'+all.length+'</b> mã đề</span><span><b>'+ready+'</b> có PDF và audio</span><span><b>'+c.minutes+'</b> phút</span></div></div><div class="hskk-part-list">'+c.parts.map((p,i)=>'<div><span>0'+(i+1)+'</span><b>'+p[0]+'</b><small>'+p[1]+' câu</small></div>').join("")+'</div></section><div class="exam-library-heading"><div><h2>Danh sách đề thi</h2><p>'+all.length+' mã đề · '+all.filter(x=>done[x.code]).length+' đã luyện</p></div></div><div class="exam-cards hskk-cards">'+all.map((x,i)=>'<article class="panel exam-card"><div class="exam-card-top"><span class="hskk-card-number">'+String(i+1).padStart(2,"0")+'</span><span class="hskk-card-state">'+(!x.audioOK?"Audio lỗi":x.bundle?"PDF tổng hợp":"Audio có sẵn")+'</span></div><h2>'+esc(x.code)+'</h2><div class="exam-card-meta"><span>'+c.parts.reduce((a,p)=>a+p[1],0)+' câu</span><span>'+c.minutes+' phút</span></div><div class="exam-card-history"><span>'+(done[x.code]?"Đã luyện "+done[x.code].count+" lần":"Chưa luyện")+'</span></div><div class="exam-actions">'+(x.audioOK&&x.pdf?'<a class="btn exam-open-setup" href="'+href(level,x.code)+'">Làm đề →</a>':'<span class="hskk-unavailable">Chưa thể làm đề</span>')+sourceLink(x.pdf,"Đề gốc")+'</div></article>').join("")+'</div></div>';
}
function renderRoom(p){
 const c=configs[p.level];return '<div class="hskk-workspace hskk-room" data-hskk-paper="'+p.code+'"><div class="hskk-room-top"><a class="btn secondary" href="'+href(p.level)+'">← Về kho HSKK</a><div class="hskk-clock" aria-label="Thời gian luyện tập" data-hskk-clock>'+String(c.minutes).padStart(2,"0")+':00</div></div><section class="panel hskk-hero"><div><span class="hskk-kicker">PHÒNG LUYỆN NÓI</span><h2>HSKK '+c.name+' · '+p.code+'</h2><p>'+c.parts.reduce((a,x)=>a+x[1],0)+' câu · '+c.minutes+' phút (gồm chuẩn bị)</p></div><div class="hskk-part-list">'+c.parts.map((x,i)=>'<div><span>0'+(i+1)+'</span><b>'+x[0]+'</b><small>'+x[1]+' câu</small></div>').join("")+'</div></section><div class="hskk-room-grid"><section class="panel hskk-room-panel"><h2>1. Đề và audio gốc</h2><p>'+ (p.bundle?"Đề nằm trong PDF tổng hợp. Mở đúng mã "+p.code+".":"Mở tài liệu gốc để xem phần câu hỏi, hình ảnh hoặc đoạn đọc.")+'</p><div class="exam-actions">'+sourceLink(p.pdf,"Mở đề gốc")+'</div><audio controls preload="metadata" data-hskk-audio aria-label="Audio đề '+p.code+'" src="/api/hskk-audio/'+p.code+'"></audio><p data-hskk-audio-status role="status">Đang nạp thông tin audio…</p><div class="exam-actions"><button type="button" class="btn secondary sm" data-hskk-retry>Tải lại audio</button>'+sourceLink(p.audioId,"Audio gốc trên Drive")+'</div><details data-hskk-local><summary>Không phát được? Nạp MP3 gốc</summary><p>Chọn đúng file '+p.code+'.mp3 từ Drive đã tải xuống thiết bị.</p><input type="file" accept=".mp3,audio/mpeg" data-hskk-local-file aria-label="Nạp MP3 gốc"></details><p>Đề scan chưa chuyển thành câu hỏi chữ trên web.</p></section><section class="panel hskk-room-panel"><h2>2. Thu âm bài nói</h2><p>Dùng tai nghe để hạn chế thu lại audio đề. Bản ghi chỉ xử lý trên thiết bị.</p><div class="hskk-record-actions"><button type="button" class="btn" data-hskk-start>Bắt đầu luyện và thu âm</button><button type="button" class="btn secondary" data-hskk-stop disabled>Dừng thu âm</button></div><p data-hskk-status role="status">Chưa thu âm</p><div data-hskk-playback hidden><audio controls data-hskk-recorded aria-label="Nghe lại bài nói"></audio><a class="btn secondary" data-hskk-download>Tải bản ghi</a></div><button type="button" class="btn" data-hskk-finish disabled>Hoàn thành bài luyện</button><p data-hskk-result role="status"></p></section></div><section class="panel hskk-room-panel" data-hskk-review hidden><h2>Đối chiếu sau khi luyện</h2><div class="exam-actions">'+(p.answer?sourceLink(p.answer,"Xem tài liệu đáp án"):"<p>Drive chưa có đáp án riêng cho mã đề này.</p>")+'</div><p>Chưa hỗ trợ chấm điểm khẩu ngữ tự động. Không cho người làm tự nhập điểm.</p></section></div>';
}
function render(){
 const level=currentLevel(),code=params().get("paper"),p=rows().find(x=>x.code===code&&x.level===level);
 return p&&p.audioOK&&p.pdf?renderRoom(p):renderLibrary(level);
}
let dispose=null;
function mount(){
 if(dispose){dispose();dispose=null;}
 const root=document.querySelector(".hskk-room");if(!root)return;
 const paper=rows().find(x=>x.code===root.dataset.hskkPaper);if(!paper)return;
 const q=s=>root.querySelector(s),audio=q("[data-hskk-audio]"),start=q("[data-hskk-start]"),stop=q("[data-hskk-stop]"),finish=q("[data-hskk-finish]"),status=q("[data-hskk-status]"),clock=q("[data-hskk-clock]"),playback=q("[data-hskk-playback]"),recorded=q("[data-hskk-recorded]"),download=q("[data-hskk-download]"),result=q("[data-hskk-result]");
 let alive=true,rec=null,stream=null,url=null,timer=null,chunks=[],deadline=0,busy=false,finished=false,sourceBlob=null;
 function release(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}}
 function stopTimer(){if(timer){clearInterval(timer);timer=null;}}
 function tick(){if(!alive)return;const sec=Math.max(0,Math.ceil((deadline-Date.now())/1000));clock.textContent=String(Math.floor(sec/60)).padStart(2,"0")+":"+String(sec%60).padStart(2,"0");if(!sec){stopTimer();status.textContent="Hết thời gian luyện tập.";if(rec?.state==="recording")rec.stop();audio.pause();}}
 audio.addEventListener("loadedmetadata",()=>{if(alive)q("[data-hskk-audio-status]").textContent="Audio đã sẵn sàng.";});
 audio.addEventListener("error",()=>{if(alive){q("[data-hskk-audio-status]").textContent="Không tải được audio từ máy chủ. Thử lại hoặc nạp MP3 gốc.";q("[data-hskk-local]").open=true;}});
 audio.addEventListener("playing",()=>{q("[data-hskk-audio-status]").textContent="";});
 q("[data-hskk-retry]").onclick=()=>{q("[data-hskk-audio-status]").textContent="Đang tải lại audio…";audio.load();audio.play().catch(()=>{});};
 q("[data-hskk-local-file]").onchange=async e=>{const file=e.target.files?.[0];if(!file||!alive)return;const note=q("[data-hskk-audio-status]");if(file.name.toLowerCase()!==(paper.code+".mp3").toLowerCase()||file.size!==paper.audioSize){note.textContent="Không đúng tên hoặc dung lượng MP3 gốc của đề.";e.target.value="";return;}try{const b=new Uint8Array(await file.slice(0,3).arrayBuffer());if(!alive)return;if(!(b[0]===73&&b[1]===68&&b[2]===51)&&!(b[0]===255&&(b[1]&224)===224))throw Error("not MP3");audio.pause();if(sourceBlob)URL.revokeObjectURL(sourceBlob);sourceBlob=URL.createObjectURL(file);audio.src=sourceBlob;audio.load();note.textContent="Đã nạp audio gốc trên thiết bị. Bấm phát để nghe.";}catch(err){note.textContent="File không phải MP3 hợp lệ.";}};
 start.onclick=async()=>{
  if(busy||finished||rec?.state==="recording")return;
  if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==="undefined"){status.textContent="Trình duyệt chưa hỗ trợ thu âm.";return;}
  busy=true;start.disabled=true;finish.disabled=true;
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:true});if(!alive){release();return;}
   rec=new MediaRecorder(stream);chunks=[];
   rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
   rec.onerror=()=>{release();stopTimer();audio.pause();if(alive){status.textContent="Thu âm gặp lỗi. Thử lại.";start.disabled=false;stop.disabled=true;finish.disabled=true;}};
   rec.onstop=()=>{release();stopTimer();if(!alive)return;start.disabled=false;stop.disabled=true;if(!chunks.length){status.textContent="Không có bản ghi. Thử lại.";return;}if(url)URL.revokeObjectURL(url);const blob=new Blob(chunks,{type:rec.mimeType||chunks[0].type});url=URL.createObjectURL(blob);recorded.src=url;download.href=url;download.download=paper.code+"-bai-noi."+(blob.type.includes("mp4")?"m4a":blob.type.includes("ogg")?"ogg":"webm");playback.hidden=false;finish.disabled=false;status.textContent="Đã thu âm. Có thể nghe lại hoặc tải bản ghi."};
   rec.start(250);stop.disabled=false;playback.hidden=true;status.textContent="Đang thu âm…";deadline=Date.now()+configs[paper.level].minutes*60000;tick();timer=setInterval(tick,250);audio.currentTime=0;audio.play().catch(()=>{if(alive)status.textContent="Đang thu âm. Hãy bấm phát audio đề.";});
  }catch(e){release();if(alive){status.textContent="Không thể mở microphone. Kiểm tra quyền truy cập.";start.disabled=false;}}finally{busy=false;}
 };
 stop.onclick=()=>{if(rec?.state==="recording"){rec.stop();audio.pause();}};
 finish.onclick=()=>{if(finished||!url||rec?.state==="recording")return;finished=true;finish.disabled=true;start.disabled=true;const saved=saveDone(paper.code);result.textContent=saved?"Đã hoàn thành · Đã lưu lượt luyện":"Đã hoàn thành · Không lưu được lịch sử";q("[data-hskk-review]").hidden=false;};
 dispose=()=>{alive=false;stopTimer();audio.pause();if(rec?.state==="recording")rec.stop();release();if(url)URL.revokeObjectURL(url);if(sourceBlob)URL.revokeObjectURL(sourceBlob);};
}
window.HSKKRoom={render,tabs,mount};
})();
