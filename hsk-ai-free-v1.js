/* Free feedback pilot. No numeric grade without verified question context. */
(function(){
"use strict";
const endpoint="/api/hsk-ai-free",version="free-feedback-v4";
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
function add(root,tag,cls,text){const e=el(tag,cls,text);root.append(e);return e;}
const errors={disabled:"AI miễn phí chưa được kích hoạt trên máy chủ.",login:"Đăng nhập tài khoản để sử dụng AI miễn phí.",auth_unavailable:"Chưa xác minh được tài khoản.",provider_quota:"Cloudflare đã hết tài nguyên miễn phí hôm nay. Thử lại sau 07:00 ngày mai.",ai_unavailable:"AI tạm thời không khả dụng hoặc đã hết hạn mức. Không trừ điểm bài thi.",no_chinese_detected:"Không nhận dạng được tiếng Trung rõ ràng.",invalid_input:"Bài làm vượt giới hạn hoặc dữ liệu không hợp lệ.",origin:"Không thể xác minh yêu cầu."};
async function token(){const b=window.HSKPayment;if(!b?.user||b.user.is_anonymous||!b.getAiAccessToken)throw Error(errors.login);const t=await b.getAiAccessToken();if(!t)throw Error(errors.login);return t;}
async function call(type,body,meta=""){
 const t=await token(),r=await fetch(endpoint+meta,{method:"POST",headers:{"Content-Type":type,Authorization:"Bearer "+t},body,cache:"no-store",signal:AbortSignal.timeout(120000)});let j;try{j=await r.json();}catch{throw Error("AI chưa kết nối được máy chủ.");}if(!r.ok)throw Error(errors[j.error]||"AI tạm thời không khả dụng.");if(j.version!==version||j.score!==null)throw Error("Kết quả không hợp lệ.");return j;
}
async function status(){try{const r=await fetch(endpoint,{cache:"no-store",signal:AbortSignal.timeout(6000)});return r.ok&&(await r.json()).enabled===true;}catch{return false;}}
const cache=new Map(),pending=new Map();
async function keyFor(data){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(JSON.stringify(data)));return version+":"+window.HSKPayment?.user?.id+":"+Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join("");}
function read(key){if(cache.has(key))return cache.get(key);try{const v=JSON.parse(localStorage.getItem(key)||"null");return v?.version===version?v:null;}catch{return null;}}
function save(key,v){cache.set(key,v);try{localStorage.setItem(key,JSON.stringify(v));}catch{}}
function panel(root,title,desc){root.replaceChildren();const box=add(root,"section","panel hsk-ai-panel");add(box,"h2","",title);add(box,"p","small-note",desc);return box;}
function btn(root,text){const b=add(root,"button","btn",text);b.type="button";return b;}
function consent(root,text){const label=add(root,"label","hsk-ai-consent"),check=el("input");check.type="checkbox";label.append(check,document.createTextNode(text));return check;}
const names={task:"Đáp ứng đề",grammar:"Ngữ pháp",vocabulary:"Từ vựng",coherence:"Mạch lạc",pronunciation:"Phát âm",fluency:"Độ lưu loát"};
const scoreOK=x=>Number.isInteger(x)&&x>=0&&x<=100;
function showGrade(root,x){
 const row=add(root,"div","hsk-ai-feedback");
 const head=add(row,"div","hsk-ai-grade-head");add(head,"strong","","Câu "+x.number);add(head,"strong","hsk-ai-score",scoreOK(x.score)?x.score+"/100":"Chưa chấm");
 add(row,"small","small-note",x.scope==="source"?"Điểm luyện tập đối chiếu đề gốc":"Điểm ngôn ngữ tham khảo · không tính điểm thi");
 if(x.prompt){const d=add(row,"details","");add(d,"summary","","Nội dung đối chiếu");add(d,"p","",x.prompt);}
 if(x.transcript)add(row,"p","hsk-ai-transcript",x.transcript);
 for(const [k,v] of Object.entries(x.criteria||{})){if(!scoreOK(v))continue;const l=add(row,"div","hsk-ai-grade-head");add(l,"span","",names[k]||k);add(l,"span","",v+"/100");}
 if(x.comment)add(row,"p","",x.comment);if(x.suggestion)add(row,"p","hsk-ai-suggestion",x.suggestion);
 return row;
}
function showText(out,data){out.replaceChildren();for(const x of data.items||[])showGrade(out,x);}
async function mountText(root,data,onGrades){
 if(!root||!data?.items?.length)return;
 const box=panel(root,"Chấm AI · Miễn phí","Điểm luyện tập theo từng câu trên thang 100. Chỉ cộng điểm có đề đối chiếu đáng tin cậy; điểm ngôn ngữ tham khảo không cộng vào điểm thi.");
 const check=consent(box," Tôi đồng ý gửi bài tự luận đã nộp tới Cloudflare Workers AI."),b=btn(box,"Chấm bài tự luận"),msg=add(box,"p","small-note","Đang kiểm tra dịch vụ…"),out=add(box,"div","hsk-ai-output");msg.setAttribute("role","status");b.disabled=true;
 const good=await status();if(!root.isConnected)return;const user=window.HSKPayment?.user;let key=null;if(user&&!user.is_anonymous){try{key=await keyFor(data);}catch{}}
 const consentKey=key?"hsk-ai-consent-v3:"+user.id:null;let auto=false;try{auto=consentKey&&localStorage.getItem(consentKey)==="yes";}catch{}
 let results=key?read(key)?.items||[]:[];const apply=()=>{showText(out,{items:results});if(onGrades)onGrades(results);};if(results.length){apply();b.textContent="Chấm lại";}
 function sync(){b.disabled=!good||!key||!check.checked||pending.has(key);}
 check.checked=!!auto;check.onchange=()=>{try{if(consentKey)localStorage.setItem(consentKey,check.checked?"yes":"no");}catch{}sync();};msg.textContent=!good?errors.disabled:!key?errors.login:results.length?"Đã có kết quả lưu trên thiết bị.":"Sẵn sàng.";sync();
 async function run(regrade=false){
  if(b.disabled||!key)return;pending.set(key,true);sync();
  if(regrade){results=[];apply();}
  try{
   for(const item of data.items){if(!root.isConnected)break;if(results.some(x=>x.number===item.number))continue;msg.textContent="Đang chấm câu "+item.number+" · "+(results.length+1)+"/"+data.items.length;
    const v=await call("application/json",JSON.stringify({...data,items:[item]}));const x=v.items?.[0];if(!x||x.number!==item.number||!(x.score===null||scoreOK(x.score)))throw Error("Kết quả không hợp lệ.");results.push(x);results.sort((a,b)=>a.number-b.number);save(key,{version,items:results});if(root.isConnected)apply();
   }
   if(root.isConnected){msg.textContent=results.length===data.items.length?"Đã chấm hết các câu đã trả lời.":"Đã lưu phần đã chấm.";b.textContent=results.length===data.items.length?"Chấm lại":"Chấm tiếp";}
  }catch(e){if(root.isConnected){msg.textContent=(e.message||"Không thể chấm.")+" Kết quả đã chấm được giữ lại.";b.textContent="Chấm tiếp";}}
  finally{pending.delete(key);if(root.isConnected)sync();}
 }
 b.onclick=()=>void run(results.length===data.items.length);if(auto&&good&&key&&results.length<data.items.length)void run();
}
async function wavSegment(blob,start,maxSeconds=60){
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error("Thiết bị chưa hỗ trợ xử lý bản ghi.");
 const ac=new AC();try{const buffer=await ac.decodeAudioData(await blob.arrayBuffer());if(start<0||start>=buffer.duration-.5)throw Error("Thời điểm vượt quá độ dài bản ghi.");
 const len=Math.min(maxSeconds,buffer.duration-start),n=Math.floor(len*16000),offline=new OfflineAudioContext(1,n,16000),src=offline.createBufferSource();src.buffer=buffer;src.connect(offline.destination);src.start(0,start,len);const rendered=await offline.startRendering(),samples=rendered.getChannelData(0);
 const a=new ArrayBuffer(44+2*n),v=new DataView(a),tag=(at,s)=>{for(let i=0;i<s.length;i++)v.setUint8(at+i,s.charCodeAt(i));};tag(0,"RIFF");v.setUint32(4,a.byteLength-8,true);tag(8,"WAVE");tag(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);tag(36,"data");v.setUint32(40,2*n,true);for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,samples[i]))*32767),true);return a;
 }finally{await ac.close().catch(()=>{});}
}
async function mountSpeech(root,blob){
 if(!root||!blob)return;const box=panel(root,"Nhận dạng bài nói · Miễn phí","Chọn một đoạn tối đa 60 giây chỉ có giọng của bạn. AI chuyển lời nói thành chữ để đối chiếu; không chấm phát âm, thanh điệu hay điểm HSKK. Có thể nhận dạng nhiều đoạn liên tiếp.");
 const label=add(box,"label","hsk-ai-segment","Bắt đầu từ giây "),input=el("input");input.type="number";input.min="0";input.step="1";input.value="0";label.append(input);
 const check=consent(box," Tôi đồng ý gửi đoạn ghi âm đã chọn tới Cloudflare Workers AI."),b=btn(box,"Nhận dạng đoạn ghi âm"),msg=add(box,"p","small-note","Đang kiểm tra dịch vụ…"),out=add(box,"div","hsk-ai-output");msg.setAttribute("role","status");b.disabled=true;
 const good=await status();if(!root.isConnected)return;const logged=!!window.HSKPayment?.user&&!window.HSKPayment.user.is_anonymous;let busy=false;const sync=()=>{b.disabled=!good||!logged||!check.checked||busy;};check.onchange=sync;msg.textContent=!good?errors.disabled:!logged?errors.login:"Sẵn sàng.";sync();
 b.onclick=async()=>{if(b.disabled)return;const start=Number(input.value);if(!Number.isFinite(start)||start<0){msg.textContent="Nhập số giây hợp lệ.";return;}busy=true;sync();msg.textContent="Đang xử lý đoạn ghi âm…";try{const bytes=await wavSegment(blob,start);const result=await call("audio/wav",bytes);if(!root.isConnected)return;add(out,"p","small-note","Đoạn từ giây "+start);add(out,"p","hsk-ai-transcript",result.transcript);msg.textContent="Đã nhận dạng. Có thể chọn đoạn khác hoặc nhận dạng lại.";input.value=String(start+60);}catch(e){if(root.isConnected)msg.textContent=e.message||"Không thể nhận dạng.";}finally{busy=false;if(root.isConnected)sync();}};
}

// Dedicated question-by-question practice. No inferred audio timestamps.
const sessions=new Map();
const sessionKey=id=>String(window.HSKPayment?.user?.id||"guest")+":"+id;
function sessionFor(id){
 id=sessionKey(id);if(sessions.has(id))return sessions.get(id);
 const s={id,recordings:new Map(),results:new Map(),urls:new Map(),active:null,submitted:false,busy:false,loaded:false,storageOK:true,writeQueue:Promise.resolve(),deleted:false};
 sessions.set(id,s);
 s.ready=(async()=>{try{
  const v=await window.HSKAIRecordingStore.read(id);if(s.deleted)return;
  if(v?.recordings instanceof Map){for(const [n,b] of v.recordings){if(Number.isInteger(n)&&b instanceof Blob&&b.size>0){s.recordings.set(n,b);s.urls.set(n,URL.createObjectURL(b));}}}
  if(v?.results instanceof Map){for(const [n,x] of v.results){if(s.recordings.has(n)&&x?.number===n)s.results.set(n,x);}}
  s.submitted=!!v?.submitted;s.consent=!!v?.consent;s.historySaved=!!v?.historySaved;
 }catch{ s.storageOK=false;}finally{s.loaded=true;}})();
 return s;
}
function persistSession(s){
 if(s.deleted||!s.loaded)return Promise.resolve(false);
 const snapshot={recordings:new Map(s.recordings),results:new Map(s.results),submitted:s.submitted,consent:!!s.consent,historySaved:!!s.historySaved,updatedAt:Date.now()};
 s.writeQueue=s.writeQueue.catch(()=>{}).then(async()=>{if(s.deleted)return false;try{await window.HSKAIRecordingStore.write(s.id,snapshot);s.storageOK=true;return true;}catch{s.storageOK=false;return false;}});
 return s.writeQueue;
}
function clearSession(id){id=sessionKey(id);const s=sessions.get(id);if(s){s.deleted=true;if(s.active){try{s.active.rec.stop();}catch{}s.active.stream.getTracks().forEach(t=>t.stop());}for(const url of s.urls.values())URL.revokeObjectURL(url);sessions.delete(id);void s.writeQueue.finally(()=>window.HSKAIRecordingStore?.remove(id).catch(()=>{}));}else void window.HSKAIRecordingStore?.remove(id).catch(()=>{});}
function mountRecorder(root,{code,first,last,id,onSubmit,onRecordingChange,deferGrade=false,resultOnly=false,canRecord=()=>true,pauseSource=()=>{}}){
 if(!root)return;const s=sessionFor(id),box=panel(root,"Luyện nói từng câu · AI","Chọn đúng câu theo đề gốc, nghe câu hỏi rồi tạm dừng audio đề và ghi câu trả lời. Mỗi bản ghi được gắn đúng số câu; không tự suy đoán mốc thời gian.");
 const nav=add(box,"div","hsk-ai-question-grid"),tools=add(box,"div","exam-actions"),record=btn(tools,"Thu âm câu"),stop=btn(tools,"Dừng thu âm"),player=add(box,"audio","hsk-ai-audio");player.controls=true;player.hidden=true;
 const note=add(box,"p","small-note","Chọn câu để thu âm."),check=consent(box," Tôi đồng ý gửi bản ghi cho Cloudflare Workers AI và Azure Speech (nếu được bật) để đánh giá."),submit=btn(box,"Nộp bài nói và chấm AI"),restart=btn(box,"Làm lại bài nói"),out=add(box,"div","hsk-ai-output");note.setAttribute("role","status");
 restart.className="btn secondary";restart.hidden=resultOnly||deferGrade;let selected=first,ready=false;if(resultOnly)s.submitted=true;check.checked=!!s.consent;
 const buttons=new Map();for(let n=first;n<=last;n++){const b=btn(nav,String(n));b.className="btn secondary sm";buttons.set(n,b);b.onclick=()=>{if(s.active||s.busy)return;selected=n;sync();};}
 function sync(){
  for(const [n,b] of buttons){b.className="btn sm "+(n===selected?"":"secondary")+(s.recordings.has(n)?" hsk-ai-recorded":"");b.disabled=!!s.active||s.busy;b.setAttribute("aria-pressed",String(n===selected));}
  record.textContent=s.recordings.has(selected)?"Thu lại câu "+selected:"Thu âm câu "+selected;record.disabled=!s.loaded||resultOnly||s.submitted||!!s.active||s.busy||!canRecord();stop.disabled=!s.active;restart.disabled=!s.loaded||!!s.active||s.busy||!s.recordings.size;submit.disabled=!s.loaded||deferGrade&&!resultOnly||!ready||!check.checked||!!s.active||s.busy||!s.recordings.size;submit.hidden=deferGrade&&!resultOnly;submit.textContent=s.submitted?"Chấm tiếp / chấm lại":"Nộp bài nói và chấm AI";
  const url=s.urls.get(selected);if(url){if(player.getAttribute("src")!==url)player.src=url;player.hidden=false;}else{player.removeAttribute("src");player.hidden=true;}
 }
 function renderResults(){out.replaceChildren();let grounded=0,lang=0,points=0,langPoints=0;for(let n=first;n<=last;n++){const x=s.results.get(n);if(x){const row=showGrade(out,x),url=s.urls.get(n);if(url){const au=add(row,"audio","hsk-ai-audio");au.controls=true;au.src=url;}if(scoreOK(x.score)){if(x.scope==="source"){grounded++;points+=x.score;}else{lang++;langPoints+=x.score;}}}else if(s.submitted){const row=add(out,"div","hsk-ai-feedback");add(row,"strong","","Câu "+n);add(row,"p","small-note",s.recordings.has(n)?"Chưa chấm":"Chưa có bản ghi");}}
 const total=add(out,"div","hsk-ai-feedback");
 add(total,"strong","","Kết quả bài nói");
 add(total,"p","",grounded?"Điểm nội dung trung bình: "+Math.round(points/grounded)+"/100 · "+grounded+"/"+(last-first+1)+" câu đối chiếu được":"Chưa có điểm nội dung theo đề.");
 if(lang)add(total,"p","small-note","Điểm ngôn ngữ tham khảo: "+Math.round(langPoints/lang)+"/100 · "+lang+" câu.");
 add(total,"p","small-note","Chưa chấm phát âm/thanh điệu; chưa đủ căn cứ tính tổng điểm HSKK hoặc kỹ năng Nói chính thức.");
 }
 record.onclick=async()=>{
  if(record.disabled||!canRecord())return;pauseSource();record.disabled=true;s.busy=true;let stream=null;try{
   if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==="undefined")throw Error("Trình duyệt chưa hỗ trợ microphone.");
   stream=await navigator.mediaDevices.getUserMedia({audio:true});if(!root.isConnected){stream.getTracks().forEach(t=>t.stop());return;}
   const n=selected,rec=new MediaRecorder(stream),chunks=[];const entry={rec,stream,n,started:Date.now(),timer:null};s.active=entry;
   rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
   rec.onerror=()=>{stream.getTracks().forEach(t=>t.stop());clearTimeout(entry.timer);s.active=null;note.textContent="Thu âm lỗi.";sync();};
   rec.onstop=()=>{stream.getTracks().forEach(t=>t.stop());clearTimeout(entry.timer);s.active=null;if(!s.deleted&&chunks.length){const blob=new Blob(chunks,{type:rec.mimeType||chunks[0].type});const old=s.urls.get(n);if(old)URL.revokeObjectURL(old);s.recordings.set(n,blob);s.urls.set(n,URL.createObjectURL(blob));s.results.delete(n);if(onRecordingChange)onRecordingChange(n);note.textContent="Đã ghi câu "+n+" · "+s.recordings.size+"/"+(last-first+1)+" câu.";if(n<last)selected=n+1;void persistSession(s).then(ok=>{if(root.isConnected&&!ok)note.textContent="Đã ghi nhưng không lưu được trên thiết bị. Đừng tải lại trang.";});}sync();};
   rec.start();entry.timer=setTimeout(()=>{if(rec.state==="recording")rec.stop();},180000);note.textContent="Đang thu câu "+n+"…";
  }catch(e){stream?.getTracks().forEach(t=>t.stop());note.textContent=e.message||"Không mở được microphone.";}finally{s.busy=false;sync();}
 };
 stop.onclick=()=>{if(s.active?.rec.state==="recording")s.active.rec.stop();};
 check.onchange=()=>{s.consent=check.checked;void persistSession(s);sync();};
 async function gradeAll(){
  if(submit.disabled)return;s.busy=true;s.submitted=true;sync();if(onSubmit)onSubmit();void persistSession(s);renderResults();
  try{for(const [n,blob] of [...s.recordings].sort((a,b)=>a[0]-b[0])){
    if(!root.isConnected)break;if(s.results.has(n))continue;note.textContent="Đang nhận dạng và chấm câu "+n+"…";
    const bytes=await wavSegment(blob,0,180);
    const v=await call("audio/wav",bytes,"?code="+encodeURIComponent(code)+"&number="+n);if(!v.grade||v.grade.number!==n)throw Error("Kết quả câu không hợp lệ.");
    const all=v.transcript;
    s.results.set(n,{...v.grade,transcript:all});await persistSession(s);renderResults();
   }note.textContent="Đã xử lý "+s.results.size+"/"+s.recordings.size+" bản ghi.";
  }catch(e){note.textContent=(e.message||"AI tạm thời không khả dụng.")+" Có thể chấm tiếp.";}finally{s.busy=false;sync();}
 }
 submit.onclick=()=>{if(submit.disabled)return;if(s.results.size===s.recordings.size)s.results.clear();void gradeAll();};restart.onclick=()=>{if(restart.disabled||!confirm("Làm lại bài nói và xóa các bản ghi của lượt này?"))return;for(const url of s.urls.values())URL.revokeObjectURL(url);s.urls.clear();s.recordings.clear();s.results.clear();s.submitted=false;s.historySaved=false;selected=first;out.replaceChildren();note.textContent="Sẵn sàng luyện lượt mới.";void persistSession(s);sync();};
 Promise.all([s.ready,status()]).then(([,v])=>{if(!root.isConnected)return;if(resultOnly)s.submitted=true;check.checked=!!s.consent;ready=v&&!!window.HSKPayment?.user&&!window.HSKPayment.user.is_anonymous;note.textContent=!s.storageOK?"Không truy cập được kho bản ghi trên thiết bị.":!v?errors.disabled:!ready?errors.login:resultOnly?"Kết quả bản ghi đã nộp.":"Bản ghi được lưu trên thiết bị này.";sync();if(s.submitted)renderResults();if(s.submitted&&s.consent&&s.results.size<s.recordings.size&&!s.busy)void gradeAll();});sync();
 return {gradeAll,sync,dispose:()=>{if(s.active?.rec.state==="recording")s.active.rec.stop();},session:s};
}

window.HSKFreeAI={mountText,mountSpeech,mountRecorder,clearSession};
})();
