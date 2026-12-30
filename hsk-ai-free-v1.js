/* Free feedback pilot. No numeric grade without verified question context. */
(function(){
"use strict";
const endpoint="/api/hsk-ai-free",version="free-feedback-v5";
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
function add(root,tag,cls,text){const e=el(tag,cls,text);root.append(e);return e;}
const errors={disabled:"Phần chấm bằng AI đang tạm tắt.",provider_quota:"Hôm nay đã hết lượt chấm AI miễn phí. Hãy thử lại sau 07:00 ngày mai.",ai_unavailable:"AI đang bận hoặc đã hết lượt. Điểm bài thi của bạn không bị ảnh hưởng.",no_chinese_detected:"Không nhận dạng được tiếng Trung rõ ràng.",invalid_input:"Bài làm quá dài hoặc không đọc được.",origin:"Không thể xác minh yêu cầu."};
async function call(type,body,meta=""){
 const r=await fetch(endpoint+meta,{method:"POST",headers:{"Content-Type":type},body,cache:"no-store",signal:AbortSignal.timeout(120000)});let j;try{j=await r.json();}catch{throw Error("Chưa kết nối được với AI.");}if(!r.ok){const e=Error(errors[j.error]||"AI đang bận. Hãy thử lại sau ít phút.");e.code=j.error;throw e;}if(j.version!==version||j.score!==null)throw Error("Kết quả không hợp lệ.");return j;
}
async function status(){try{const r=await fetch(endpoint,{cache:"no-store",signal:AbortSignal.timeout(6000)});return r.ok&&(await r.json()).enabled===true;}catch{return false;}}
// Several questions are graded at once; the learner waits for the slowest one, not for the sum.
let running=0;const waiting=[];
async function pool(job){if(running>=4)await new Promise(go=>waiting.push(go));else running++;try{return await job();}finally{const go=waiting.shift();if(go)go();else running--;}}
const fatal=e=>["provider_quota","disabled"].includes(e?.code);
const cache=new Map(),pending=new Map();
async function keyFor(data){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(JSON.stringify(data)));return version+":"+(window.HSKPayment?.user?.id||"guest")+":"+Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join("");}
function read(key){if(cache.has(key))return cache.get(key);try{const v=JSON.parse(localStorage.getItem(key)||"null");return v?.version===version?v:null;}catch{return null;}}
function save(key,v){cache.set(key,v);try{localStorage.setItem(key,JSON.stringify(v));}catch{}}
function panel(root,title,desc){root.replaceChildren();const box=add(root,"section","panel hsk-ai-panel");add(box,"h2","",title);add(box,"p","small-note",desc);return box;}
function btn(root,text){const b=add(root,"button","btn",text);b.type="button";return b;}
const names={task:"Đáp ứng đề",grammar:"Ngữ pháp",vocabulary:"Từ vựng",coherence:"Mạch lạc",pronunciation:"Phát âm",fluency:"Độ lưu loát"};
const scoreOK=x=>Number.isInteger(x)&&x>=0&&x<=100;
function showGrade(root,x){
 const row=add(root,"div","hsk-ai-feedback");
 const head=add(row,"div","hsk-ai-grade-head");add(head,"strong","","Câu "+x.number);add(head,"strong","hsk-ai-score",scoreOK(x.score)?x.score+"/100":"Chưa chấm");
 add(row,"small","small-note",x.scope==="source"?(x.composite?"Điểm nội dung và phát âm":x.contentScore!==undefined?"Điểm nội dung theo đề":"Điểm luyện tập theo đề"):"Điểm ngôn ngữ, không tính vào điểm thi");
 if(x.prompt){const d=add(row,"details","");add(d,"summary","","Đề bài");add(d,"p","",x.prompt);}
 if(x.transcript){add(row,"strong","","Bạn đã nói");add(row,"p","hsk-ai-transcript",x.transcript);}else if(x.answer){add(row,"strong","","Bài của bạn");add(row,"p","hsk-ai-transcript",x.answer);}
 for(const [k,v] of Object.entries(x.criteria||{})){if(!scoreOK(v))continue;const l=add(row,"div","hsk-ai-grade-head");add(l,"span","",names[k]||k);add(l,"span","",v+"/100");}
 if(x.contentScore!==undefined){
  add(row,"p","small-note","Nội dung: "+(scoreOK(x.contentScore)?x.contentScore+"/100":"Chưa chấm"));
  const p=x.pronunciation;
  if(p&&["ok","partial"].includes(p.status)){
   add(row,"p","small-note","Phát âm "+p.accuracy+"/100 · lưu loát "+p.fluency+"/100"+(p.status==="partial"?" · chỉ một phần bản ghi":"")+(p.basis==="recognized_text"?" · so với chữ nhận dạng được":""));
   const errors=(p.words||[]).filter(w=>w.error&&w.error!=="None"||scoreOK(w.accuracy)&&w.accuracy<70);
   if(errors.length){const d=add(row,"details","");add(d,"summary","","Các từ cần luyện phát âm");for(const w of errors){add(d,"p","",w.word+" · "+(w.accuracy===null?"Chưa đo":w.accuracy+"/100")+" · "+({Omission:"Thiếu",Insertion:"Thừa",Mispronunciation:"Phát âm chưa chuẩn",None:"Cần luyện thêm"}[w.error]||"Cần luyện thêm"));}}
  }else add(row,"p","small-note",p?.status==="quota"?"Hôm nay đã hết lượt đo phát âm.":p?.status==="disabled"?"Phần đo phát âm đang tắt.":"Chưa đo được phát âm.");
  add(row,"p","small-note","Chưa chấm riêng thanh điệu.");
 }
 if(x.comment)add(row,"p","",x.comment);
 if(x.errors?.length){add(row,"strong","","Lỗi sai cần sửa");const list=add(row,"ol","hsk-ai-errors");for(const e of x.errors){const li=add(list,"li","");add(li,"div","",e.wrong&&e.fix?"✗ "+e.wrong+"  →  ✓ "+e.fix:e.fix?"Thiếu: "+e.fix:"Thừa: "+e.wrong);if(e.why)add(li,"div","small-note",e.why);}}
 if(x.suggestion){add(row,"strong","","Bài sửa gợi ý");add(row,"p","hsk-ai-suggestion",x.suggestion);}
 if(x.tip){add(row,"strong","","Cách cải thiện");add(row,"p","",x.tip);}
 return row;
}
function showText(out,data){out.replaceChildren();for(const x of data.items||[])showGrade(out,x);}
async function mountText(root,data,onGrades){
 if(!root||!data?.items?.length)return;
 const box=panel(root,"Giáo viên AI chấm và sửa bài viết","Mỗi câu chấm trên thang 100, kèm lỗi sai, bài sửa và cách cải thiện. Điểm ngôn ngữ không cộng vào điểm thi.");
 add(box,"p","small-note","Bài viết được gửi tới dịch vụ AI của Cloudflare để chấm.");
 const msg=add(box,"p","small-note","Đang kết nối với AI…"),b=btn(box,"Thử chấm lại"),out=add(box,"div","hsk-ai-output");msg.setAttribute("role","status");b.hidden=true;
 const good=await status();if(!root.isConnected)return;let key=null;try{key=await keyFor(data);}catch{}
 let results=[];const load=()=>{results=key?read(key)?.items||[]:[];if(results.length){showText(out,{items:results});if(onGrades)onGrades(results);}};load();
 if(!good||!key){msg.textContent=errors.disabled;return;}
 const done=()=>results.length===data.items.length;
 async function grade(){
  const todo=data.items.filter(i=>!results.some(x=>x.number===i.number));let error=null;
  const show=()=>{msg.textContent="Đang chấm… "+results.length+"/"+data.items.length+" câu xong.";};show();
  await Promise.all(todo.map(item=>pool(async()=>{
   if(!root.isConnected||fatal(error))return;
   try{const v=await call("application/json",JSON.stringify({...data,items:[item]}));const x=v.items?.[0];if(!x||x.number!==item.number||!(x.score===null||scoreOK(x.score)))throw Error("Kết quả không hợp lệ.");results.push(x);results.sort((a,b)=>a.number-b.number);save(key,{version,items:results});if(root.isConnected){show();showText(out,{items:results});if(onGrades)onGrades(results);}}
   catch(e){if(!fatal(error))error=e;}
  })));
  if(error){msg.textContent=(error.message||"Không thể chấm.")+" Các câu đã chấm vẫn được giữ.";b.hidden=false;}else msg.textContent="Đã chấm xong.";
 }
 async function run(){
  b.hidden=true;
  // A page redraw can mount a second panel while the first is still grading.
  while(pending.has(key)){msg.textContent="Đang chấm…";await pending.get(key);if(!root.isConnected)return;load();}
  if(done()){msg.textContent="Đã chấm xong.";return;}
  const job=grade();pending.set(key,job);try{await job;}finally{pending.delete(key);}
 }
 b.onclick=()=>void run();void run();
}
async function decode(blob){
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error("Thiết bị chưa hỗ trợ xử lý bản ghi.");
 const ac=new AC();try{const buffer=await ac.decodeAudioData(await blob.arrayBuffer());if(buffer.duration<=.5)throw Error("Bản ghi quá ngắn.");return buffer;}finally{await ac.close().catch(()=>{});}
}
async function wavSegment(buffer,start,maxSeconds){
 const len=Math.min(maxSeconds,buffer.duration-start),n=Math.floor(len*16000),offline=new OfflineAudioContext(1,n,16000),src=offline.createBufferSource();src.buffer=buffer;src.connect(offline.destination);src.start(0,start,len);const rendered=await offline.startRendering(),samples=rendered.getChannelData(0);
 const a=new ArrayBuffer(44+2*n),v=new DataView(a),tag=(at,s)=>{for(let i=0;i<s.length;i++)v.setUint8(at+i,s.charCodeAt(i));};tag(0,"RIFF");v.setUint32(4,a.byteLength-8,true);tag(8,"WAVE");tag(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);tag(36,"data");v.setUint32(40,2*n,true);for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,samples[i]))*32767),true);return a;
}
async function mountSpeech(root,blob){
 if(!root||!blob)return;const box=panel(root,"Giáo viên AI nhận xét bài nói","Bài ghi âm được chia thành từng phút, chuyển thành chữ rồi sửa lỗi ngữ pháp và từ vựng. Phần này không chấm phát âm, thanh điệu hay điểm HSKK.");
 add(box,"p","small-note","Bản ghi được gửi tới dịch vụ AI của Cloudflare để chấm.");
 const msg=add(box,"p","small-note","Đang kết nối với AI…"),b=btn(box,"Thử chấm lại"),out=add(box,"div","hsk-ai-output");msg.setAttribute("role","status");b.hidden=true;
 const good=await status();if(!root.isConnected)return;if(!good){msg.textContent=errors.disabled;return;}
 const minutes=new Map();let buffer=null;
 function show(){out.replaceChildren();for(const [m,g] of [...minutes].sort((a,b)=>a[0]-b[0]))if(g)showGrade(out,g).querySelector("strong").textContent="Phút "+(m+1);}
 async function run(){
  b.hidden=true;msg.textContent="Đang xử lý bản ghi…";
  try{
   buffer=buffer||await decode(blob);const count=Math.ceil((buffer.duration-.5)/60);let error=null;
   const tell=()=>{msg.textContent="Đang chấm… "+minutes.size+"/"+count+" phút xong.";};tell();
   await Promise.all(Array.from({length:count},(_,m)=>pool(async()=>{
    if(minutes.has(m)||!root.isConnected||fatal(error))return;
    try{const v=await call("audio/wav",await wavSegment(buffer,m*60,60),"?feedback=1");minutes.set(m,v.grade?{...v.grade,transcript:v.transcript}:null);}
    catch(e){if(e.code==="no_chinese_detected")minutes.set(m,null);else if(!fatal(error))error=e;}
    if(root.isConnected){tell();show();}
   })));
   if(error)throw error;
   buffer=null;msg.textContent=[...minutes.values()].some(Boolean)?"Đã chấm xong.":errors.no_chinese_detected;
  }catch(e){if(root.isConnected){msg.textContent=e.message||"Không thể chấm.";b.hidden=false;}}
 }
 b.onclick=()=>void run();void run();
}

// Dedicated question-by-question practice.
const sessions=new Map();
const sessionKey=id=>String(window.HSKPayment?.user?.id||"guest")+":"+id;
function sessionFor(id){
 id=sessionKey(id);if(sessions.has(id))return sessions.get(id);
 const s={id,recordings:new Map(),results:new Map(),urls:new Map(),jobs:new Map(),active:null,submitted:false,busy:false,grading:0,loaded:false,storageOK:true,writeQueue:Promise.resolve(),deleted:false};
 sessions.set(id,s);
 s.ready=(async()=>{try{
  const v=await window.HSKAIRecordingStore.read(id);if(s.deleted)return;
  if(v?.recordings instanceof Map){for(const [n,b] of v.recordings){if(Number.isInteger(n)&&b instanceof Blob&&b.size>0){s.recordings.set(n,b);s.urls.set(n,URL.createObjectURL(b));}}}
  if(v?.results instanceof Map){for(const [n,x] of v.results){if(s.recordings.has(n)&&x?.number===n)s.results.set(n,x);}}
  s.submitted=!!v?.submitted;s.historySaved=!!v?.historySaved;
 }catch{ s.storageOK=false;}finally{s.loaded=true;}})();
 return s;
}
function persistSession(s){
 if(s.deleted||!s.loaded)return Promise.resolve(false);
 const snapshot={recordings:new Map(s.recordings),results:new Map(s.results),submitted:s.submitted,historySaved:!!s.historySaved,updatedAt:Date.now()};
 s.writeQueue=s.writeQueue.catch(()=>{}).then(async()=>{if(s.deleted)return false;try{await window.HSKAIRecordingStore.write(s.id,snapshot);s.storageOK=true;return true;}catch{s.storageOK=false;return false;}});
 return s.writeQueue;
}
function clearSession(id){id=sessionKey(id);const s=sessions.get(id);if(s){s.deleted=true;if(s.active){try{s.active.rec.stop();}catch{}s.active.stream.getTracks().forEach(t=>t.stop());}for(const url of s.urls.values())URL.revokeObjectURL(url);sessions.delete(id);void s.writeQueue.finally(()=>window.HSKAIRecordingStore?.remove(id).catch(()=>{}));}else void window.HSKAIRecordingStore?.remove(id).catch(()=>{});}
function mountRecorder(root,{code,first,last,id,onSubmit,onRecordingChange,onSelect,questionButtons,submitSlot=null,deferGrade=false,resultOnly=false,canRecord=()=>true,pauseSource=()=>{}}){
 if(!root)return;
 const s=sessionFor(id);
 root.replaceChildren();
 const box=add(root,"section","panel hsk-ai-panel hz-speak-card");
 const headRow=add(box,"div","hz-speak-head");
 const titleWrap=add(headRow,"div","hz-speak-title");
 add(titleWrap,"h3","","Luyện nói từng câu");
 const note=add(headRow,"span","hz-speak-badge","Chọn câu để thu âm.");
 note.setAttribute("role","status");
 add(box,"p","hz-speak-desc",onSelect?"Bấm số câu để nghe đúng câu đó. Nghe xong thì thu âm câu trả lời; muốn làm lại câu nào thì thu lại hoặc xóa riêng câu đó.":"Chọn số câu, nghe câu hỏi trong đề, tạm dừng bài nghe rồi thu âm câu trả lời của bạn.");
 const nav=questionButtons?null:add(box,"div","hsk-ai-question-grid");
 const tools=add(box,"div","exam-actions hz-speak-actions");
 const iconBtn=(parent,cls,svg,label)=>{
  const b=add(parent,"button",cls);b.type="button";
  b.innerHTML='<svg class="hz-speak-ic" viewBox="0 0 24 24" aria-hidden="true">'+svg+'</svg><span data-lbl></span>';
  b.querySelector("[data-lbl]").textContent=label;
  return b;
 };
 const setLbl=(b,txt)=>{const sp=b.querySelector("[data-lbl]");if(sp)sp.textContent=txt;else b.textContent=txt;};
 const listen=iconBtn(tools,"btn secondary hz-speak-listen",'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>',"Nghe câu");
 const record=iconBtn(tools,"btn hz-speak-record",'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5M8.5 21.5h7"/>',"Thu âm câu");
 const stop=iconBtn(tools,"btn hz-speak-stop",'<rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor" stroke="none"/>',"Dừng thu âm");
 const erase=iconBtn(tools,"btn secondary hz-speak-erase",'<path d="M4 7h16M9 7V4.5h6V7M7 7l1 13h8l1-13M10 11v5M14 11v5"/>',"Xóa bản ghi");
 const restart=iconBtn(tools,"btn secondary hz-speak-restart",'<path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.7M4 4v4.7h4.7"/>',"Làm lại cả bài");
 const playerWrap=add(box,"div","hz-speak-playback");
 const player=add(playerWrap,"audio","hsk-ai-audio");player.controls=true;playerWrap.hidden=true;
 const sent=add(box,"p","hz-speak-note","Khi chuyển câu hoặc nộp bài, bản ghi được gửi tới AI để chấm. Điểm chi tiết hiển thị sau khi nộp.");
 const submitHost=submitSlot||tools;
 if(submitSlot)submitSlot.replaceChildren();
 const submit=btn(submitHost,"Nộp bài nói và chấm AI");
 if(submitSlot)submit.className="btn exam-submit-btn";
 const out=add(box,"div","hsk-ai-output");
 restart.hidden=resultOnly||deferGrade;listen.hidden=!onSelect;let selected=first,ready=false;if(resultOnly)s.submitted=true;
 const failures=new Map();const buttons=new Map();for(let n=first;n<=last;n++){const b=questionButtons?questionButtons[n-first]:btn(nav,String(n));buttons.set(n,b);b.onclick=()=>{if(s.active||s.busy)return;select(n);if(onSelect)onSelect(n,true);};}
 function select(n){if(n===selected||s.active||s.busy||n<first||n>last)return;const before=selected;selected=n;sync();gradeEarly(before);}
 function sync(){
  for(const [n,b] of buttons){b.className=questionButtons
    ?"exam-number"+(n===selected?" current":"")+(s.recordings.has(n)?" filled":"")
    :"btn sm "+(n===selected?"":"secondary")+(s.recordings.has(n)?" hsk-ai-recorded":"");b.disabled=!!s.active||s.busy;b.setAttribute("aria-pressed",String(n===selected));b.setAttribute("aria-label","Câu "+n+(s.recordings.has(n)?", đã ghi âm":""));}
  const has=s.recordings.has(selected);setLbl(listen,"Nghe câu "+selected);listen.disabled=!!s.active||s.busy;
  setLbl(record,(has?"Thu lại câu ":"Thu âm câu ")+selected);record.disabled=!s.loaded||resultOnly||!!s.active||s.busy||!canRecord();stop.disabled=stop.hidden=!s.active;record.hidden=!!s.active;setLbl(erase,"Xóa câu "+selected);erase.hidden=resultOnly||!has;erase.disabled=!!s.active||s.busy;restart.disabled=!s.loaded||!!s.active||s.busy||s.grading>0||!s.recordings.size;restart.hidden=resultOnly||deferGrade||!s.recordings.size;submit.disabled=!s.loaded||deferGrade&&!resultOnly||!ready||!!s.active||s.busy||s.grading>0||!s.recordings.size;submit.hidden=deferGrade&&!resultOnly;submit.textContent=!s.submitted?"Nộp bài nói và chấm AI":s.results.size<s.recordings.size?"Chấm tiếp":"Chấm lại tất cả";
  note.classList.toggle("is-recording",!!s.active);
  const url=s.urls.get(selected);if(url){if(player.getAttribute("src")!==url)player.src=url;playerWrap.hidden=false;}else{player.removeAttribute("src");playerWrap.hidden=true;}
 }
 function renderResults(){out.replaceChildren();let grounded=0,lang=0,points=0,langPoints=0,acoustic=0,acousticSum=0;for(let n=first;n<=last;n++){const x=s.results.get(n);if(x){const row=showGrade(out,x),url=s.urls.get(n);if(url){const au=add(row,"audio","hsk-ai-audio");au.controls=true;au.src=url;}if(scoreOK(x.score)){if(x.scope==="source"){grounded++;points+=scoreOK(x.contentScore)?x.contentScore:x.score;if(x.composite){acoustic++;acousticSum+=x.score;}}else{lang++;langPoints+=x.score;}}}else if(s.submitted){const row=add(out,"div","hsk-ai-feedback");add(row,"strong","","Câu "+n);add(row,"p","small-note",failures.get(n)||(s.recordings.has(n)?"Chưa chấm":"Chưa có bản ghi"));}}
 const total=add(out,"div","hsk-ai-feedback");
 add(total,"strong","","Kết quả bài nói");
 add(total,"p","",grounded?"Điểm nội dung trung bình: "+Math.round(points/grounded)+"/100 · "+grounded+"/"+(last-first+1)+" câu đã chấm":"Chưa có điểm nội dung theo đề.");
 if(lang)add(total,"p","small-note","Điểm ngôn ngữ: "+Math.round(langPoints/lang)+"/100 · "+lang+" câu.");
 if(acoustic)add(total,"p","small-note","Điểm kết hợp có đo phát âm: "+Math.round(acousticSum/acoustic)+"/100 · "+acoustic+" câu.");
 const count=last-first+1,blank=count-s.recordings.size;
 const weights=first===1&&count===27?[[1,15,40],[16,25,30],[26,27,30]]:first===1&&count===14?[[1,10,40],[11,12,30],[13,14,30]]:first===1&&count===6?[[1,3,40],[4,4,20],[5,6,40]]:[[first,last,100]];
 let low=0,high=0,complete=true;
 for(const [from,to,weight] of weights){let part=0,ungraded=0;for(let n=from;n<=to;n++){const x=s.results.get(n);if(!s.recordings.has(n))continue;if(x?.scope==="source"&&x.composite&&scoreOK(x.score))part+=x.score;else ungraded++;}
 const div=to-from+1;low+=weight*part/(100*div);high+=weight*(part+100*ungraded)/(100*div);if(ungraded)complete=false;
 add(total,"p","small-note","Câu "+from+"–"+to+": "+(Math.round(weight*part/(100*div)*10)/10)+"/"+weight+(ungraded?" · "+ungraded+" câu chưa chấm được":""));}
 if(s.submitted&&s.storageOK){add(total,"p","hsk-ai-score",complete?"Tổng điểm luyện tập: "+Math.round(low)+"/100":"Khoảng điểm luyện tập: "+Math.floor(low)+"–"+Math.ceil(high)+"/100");}
 add(total,"p","small-note","Điểm luyện tập, không phải điểm thi HSKK chính thức. "+blank+" câu chưa có bản ghi. Thanh điệu chưa được chấm riêng.");
 }
 record.onclick=async()=>{
  if(record.disabled||!canRecord())return;pauseSource();record.disabled=true;s.busy=true;let stream=null;try{
   if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==="undefined")throw Error("Trình duyệt chưa hỗ trợ thu âm.");
   stream=await navigator.mediaDevices.getUserMedia({audio:true});if(!root.isConnected){stream.getTracks().forEach(t=>t.stop());return;}
   const n=selected,rec=new MediaRecorder(stream),chunks=[];const entry={rec,stream,n,started:Date.now(),timer:null};s.active=entry;
   rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
   rec.onerror=()=>{stream.getTracks().forEach(t=>t.stop());clearTimeout(entry.timer);s.active=null;note.textContent="Thu âm lỗi.";sync();};
   rec.onstop=()=>{stream.getTracks().forEach(t=>t.stop());clearTimeout(entry.timer);s.active=null;if(!s.deleted&&chunks.length){const blob=new Blob(chunks,{type:rec.mimeType||chunks[0].type});const old=s.urls.get(n);if(old)URL.revokeObjectURL(old);s.recordings.set(n,blob);s.urls.set(n,URL.createObjectURL(blob));s.results.delete(n);if(onRecordingChange)onRecordingChange(n);note.textContent="Đã ghi câu "+n+" · "+s.recordings.size+"/"+(last-first+1)+" câu.";if(s.submitted)void gradeAll();else if(!onSelect&&n<last){selected=n+1;gradeEarly(n);}void persistSession(s).then(ok=>{if(root.isConnected&&!ok)note.textContent="Đã ghi nhưng không lưu được trên thiết bị. Đừng tải lại trang.";});}sync();};
   rec.start();entry.timer=setTimeout(()=>{if(rec.state==="recording")rec.stop();},180000);note.textContent="Đang thu câu "+n+"…";
  }catch(e){stream?.getTracks().forEach(t=>t.stop());note.textContent=e.message||"Không mở được micro.";}finally{s.busy=false;sync();}
 };
 stop.onclick=()=>{if(s.active?.rec.state==="recording")s.active.rec.stop();};
 listen.onclick=()=>{if(!s.active&&!s.busy)onSelect(selected,true);};
 erase.onclick=()=>{
  const n=selected;if(erase.disabled||!s.recordings.has(n)||!confirm("Xóa bản ghi câu "+n+"? Các câu khác vẫn giữ nguyên."))return;
  URL.revokeObjectURL(s.urls.get(n));s.urls.delete(n);s.recordings.delete(n);s.results.delete(n);failures.delete(n);
  if(onRecordingChange)onRecordingChange(n,true);note.textContent="Đã xóa bản ghi câu "+n+". Bạn có thể thu lại câu này.";void persistSession(s);sync();if(s.submitted)renderResults();
 };
 function gradeOne(n){
  const blob=s.recordings.get(n);if(!blob||s.results.has(n))return Promise.resolve();
  const open=s.jobs.get(n);if(open?.blob===blob)return open.job;
  const job=pool(async()=>{
   if(s.deleted||s.recordings.get(n)!==blob)return;if(s.halt)throw s.halt;
   try{const v=await call("audio/wav",await wavSegment(await decode(blob),0,180),"?code="+encodeURIComponent(code)+"&number="+n);if(!v.grade||v.grade.number!==n)throw Error("Kết quả câu không hợp lệ.");
    // The learner may have deleted or redone this answer meanwhile.
    if(s.deleted||s.recordings.get(n)!==blob)return;s.results.set(n,{...v.grade,transcript:v.transcript});await persistSession(s);
   }catch(e){if(fatal(e))s.halt=e;throw e;}
  }).finally(()=>{if(s.jobs.get(n)?.job===job)s.jobs.delete(n);});
  s.jobs.set(n,{blob,job});return job;
 }
 // Grading starts when the learner moves on, so most scores are ready at submission. Failures are retried then.
 function gradeEarly(n){if(ready&&!s.submitted)gradeOne(n).catch(()=>{});}
 async function gradeAll(){
  if(!ready||!s.recordings.size)return;s.halt=null;s.submitted=true;s.grading++;sync();if(onSubmit)onSubmit();void persistSession(s);renderResults();
  const tell=()=>{if(!root.isConnected)return;if(!s.active)note.textContent="Đang chấm… "+s.results.size+"/"+s.recordings.size+" câu xong.";renderResults();};tell();
  await Promise.all([...s.recordings.keys()].filter(n=>!s.results.has(n)).map(n=>gradeOne(n).then(()=>{failures.delete(n);},e=>{failures.set(n,e.message||"Chưa chấm được câu này.");}).then(tell)));
  s.grading--;if(!root.isConnected)return;
  if(!s.active&&!s.grading)note.textContent=s.halt?s.halt.message+" Có thể chấm tiếp.":"Đã chấm "+s.results.size+"/"+s.recordings.size+" bản ghi."+(s.results.size<s.recordings.size?" Các câu lỗi có thể chấm tiếp.":"");
  sync();
 }
 submit.onclick=()=>{if(submit.disabled)return;if(s.submitted&&s.results.size===s.recordings.size)s.results.clear();void gradeAll();};restart.onclick=()=>{if(restart.disabled||!confirm("Làm lại cả bài và xóa mọi bản ghi của lượt này?"))return;for(const url of s.urls.values())URL.revokeObjectURL(url);s.urls.clear();s.recordings.clear();s.results.clear();failures.clear();s.submitted=false;s.historySaved=false;selected=first;out.replaceChildren();note.textContent="Sẵn sàng luyện lượt mới.";if(onRecordingChange)onRecordingChange(first,true);void persistSession(s);sync();};
 Promise.all([s.ready,status()]).then(([,v])=>{if(!root.isConnected)return;if(resultOnly)s.submitted=true;ready=v;note.textContent=!s.storageOK?"Không truy cập được kho bản ghi trên thiết bị.":!v?errors.disabled:resultOnly?"Kết quả bản ghi đã nộp.":"Bản ghi được lưu trên thiết bị này.";sync();if(s.submitted)renderResults();if(s.submitted&&s.results.size<s.recordings.size&&!s.grading)void gradeAll();});sync();
 return {gradeAll,sync,select,dispose:()=>{if(s.active?.rec.state==="recording")s.active.rec.stop();},session:s};
}

window.HSKFreeAI={mountText,mountSpeech,mountRecorder,clearSession};
})();
