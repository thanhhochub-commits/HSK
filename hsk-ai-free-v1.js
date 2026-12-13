/* Free feedback pilot. No numeric grade without verified question context. */
(function(){
"use strict";
const endpoint="/api/hsk-ai-free",version="free-feedback-v1";
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
function add(root,tag,cls,text){const e=el(tag,cls,text);root.append(e);return e;}
const errors={disabled:"AI miễn phí chưa được kích hoạt trên máy chủ.",login:"Đăng nhập tài khoản để sử dụng AI miễn phí.",auth_unavailable:"Chưa xác minh được tài khoản.",quota_or_duplicate:"Đã hết lượt hôm nay hoặc bài này đã được gửi. Hạn mức làm mới lúc 07:00.",quota_unavailable:"Hệ thống hạn mức tạm thời không hoạt động.",ai_unavailable:"AI tạm thời không khả dụng hoặc đã hết hạn mức. Không trừ điểm bài thi.",no_chinese_detected:"Không nhận dạng được tiếng Trung rõ ràng.",invalid_input:"Bài làm vượt giới hạn hoặc dữ liệu không hợp lệ.",origin:"Không thể xác minh yêu cầu."};
async function token(){const b=window.HSKPayment;if(!b?.user||b.user.is_anonymous||!b.getAiAccessToken)throw Error(errors.login);const t=await b.getAiAccessToken();if(!t)throw Error(errors.login);return t;}
async function call(type,body){
 const t=await token(),r=await fetch(endpoint,{method:"POST",headers:{"Content-Type":type,Authorization:"Bearer "+t},body,cache:"no-store",signal:AbortSignal.timeout(120000)});let j;try{j=await r.json();}catch{throw Error("AI chưa kết nối được máy chủ.");}if(!r.ok)throw Error(errors[j.error]||"AI tạm thời không khả dụng.");if(j.version!==version||j.score!==null)throw Error("Kết quả không hợp lệ.");return j;
}
async function status(){try{const r=await fetch(endpoint,{cache:"no-store",signal:AbortSignal.timeout(6000)});return r.ok&&(await r.json()).enabled===true;}catch{return false;}}
const cache=new Map(),pending=new Map();
async function keyFor(data){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(JSON.stringify(data)));return version+":"+window.HSKPayment?.user?.id+":"+Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join("");}
function read(key){if(cache.has(key))return cache.get(key);try{const v=JSON.parse(localStorage.getItem(key)||"null");return v?.version===version?v:null;}catch{return null;}}
function save(key,v){cache.set(key,v);try{localStorage.setItem(key,JSON.stringify(v));}catch{}}
function panel(root,title,desc){root.replaceChildren();const box=add(root,"section","panel hsk-ai-panel");add(box,"h2","",title);add(box,"p","small-note",desc);return box;}
function btn(root,text){const b=add(root,"button","btn",text);b.type="button";return b;}
function consent(root,text){const label=add(root,"label","hsk-ai-consent"),check=el("input");check.type="checkbox";label.append(check,document.createTextNode(text));return check;}
function showText(out,data){out.replaceChildren();if(!Array.isArray(data.items))return;for(const x of data.items){const row=add(out,"div","hsk-ai-feedback");add(row,"strong","","Câu "+x.number);add(row,"p","",x.comment);if(x.suggestion)add(row,"p","hsk-ai-suggestion",x.suggestion);}}
async function mountText(root,data){
 if(!root||!data?.items?.length)return;
 const box=panel(root,"Nhận xét AI · Miễn phí","Nhận xét ngữ pháp và cách diễn đạt, chưa tính vào điểm thi vì chưa có đề đối chiếu đầy đủ. Tối đa 3 lượt/ngày/tài khoản.");
 const check=consent(box," Tôi đồng ý gửi các câu tự luận đã nộp tới Cloudflare Workers AI để nhận xét."),b=btn(box,"Nhận xét bài làm"),msg=add(box,"p","small-note","Đang kiểm tra dịch vụ…"),out=add(box,"div","hsk-ai-output");msg.setAttribute("role","status");b.disabled=true;
 const good=await status();if(!root.isConnected)return;const user=window.HSKPayment?.user;let key=null;if(user&&!user.is_anonymous){try{key=await keyFor(data);}catch{}}
 if(key){const old=read(key);if(old){showText(out,old);msg.textContent="Đã có nhận xét lưu trên thiết bị.";check.disabled=true;return;}}
 function sync(){b.disabled=!good||!key||!check.checked||pending.has(key);}
 check.onchange=sync;msg.textContent=!good?errors.disabled:!key?errors.login:"Sẵn sàng.";sync();
 b.onclick=async()=>{if(b.disabled||!key)return;pending.set(key,true);sync();msg.textContent="Đang nhận xét…";try{const v=await call("application/json",JSON.stringify(data));save(key,v);if(root.isConnected){showText(out,v);msg.textContent="Đã nhận xét. Điểm thi không thay đổi.";check.disabled=true;}}catch(e){if(root.isConnected)msg.textContent=e.message||"Không thể nhận xét.";}finally{pending.delete(key);if(root.isConnected){sync();if(check.disabled)b.disabled=true;}}};
}
async function wavSegment(blob,start){
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error("Thiết bị chưa hỗ trợ xử lý bản ghi.");
 const ac=new AC();try{const buffer=await ac.decodeAudioData(await blob.arrayBuffer());if(start<0||start>=buffer.duration-.5)throw Error("Thời điểm vượt quá độ dài bản ghi.");
 const len=Math.min(60,buffer.duration-start),n=Math.floor(len*16000),offline=new OfflineAudioContext(1,n,16000),src=offline.createBufferSource();src.buffer=buffer;src.connect(offline.destination);src.start(0,start,len);const rendered=await offline.startRendering(),samples=rendered.getChannelData(0);
 const a=new ArrayBuffer(44+2*n),v=new DataView(a),tag=(at,s)=>{for(let i=0;i<s.length;i++)v.setUint8(at+i,s.charCodeAt(i));};tag(0,"RIFF");v.setUint32(4,a.byteLength-8,true);tag(8,"WAVE");tag(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);tag(36,"data");v.setUint32(40,2*n,true);for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,samples[i]))*32767),true);return a;
 }finally{await ac.close().catch(()=>{});}
}
async function mountSpeech(root,blob){
 if(!root||!blob)return;const box=panel(root,"Nhận dạng bài nói · Miễn phí","Chọn một đoạn tối đa 60 giây chỉ có giọng của bạn. AI chuyển lời nói thành chữ để đối chiếu; không chấm phát âm, thanh điệu hay điểm HSKK. 1 lượt/ngày/tài khoản.");
 const label=add(box,"label","hsk-ai-segment","Bắt đầu từ giây "),input=el("input");input.type="number";input.min="0";input.step="1";input.value="0";label.append(input);
 const check=consent(box," Tôi đồng ý gửi đoạn ghi âm đã chọn tới Cloudflare Workers AI."),b=btn(box,"Nhận dạng đoạn ghi âm"),msg=add(box,"p","small-note","Đang kiểm tra dịch vụ…"),out=add(box,"div","hsk-ai-output");msg.setAttribute("role","status");b.disabled=true;
 const good=await status();if(!root.isConnected)return;const logged=!!window.HSKPayment?.user&&!window.HSKPayment.user.is_anonymous;let busy=false,done=false;const sync=()=>{b.disabled=!good||!logged||!check.checked||busy||done;};check.onchange=sync;msg.textContent=!good?errors.disabled:!logged?errors.login:"Sẵn sàng.";sync();
 b.onclick=async()=>{if(b.disabled)return;const start=Number(input.value);if(!Number.isFinite(start)||start<0){msg.textContent="Nhập số giây hợp lệ.";return;}busy=true;sync();msg.textContent="Đang xử lý đoạn ghi âm…";try{const bytes=await wavSegment(blob,start);const result=await call("audio/wav",bytes);if(!root.isConnected)return;add(out,"p","hsk-ai-transcript",result.transcript);msg.textContent="Đã nhận dạng. Có thể có lỗi nhận dạng; không phải điểm thi.";done=true;}catch(e){if(root.isConnected)msg.textContent=e.message||"Không thể nhận dạng.";}finally{busy=false;if(root.isConnected)sync();}};
}
window.HSKFreeAI={mountText,mountSpeech};
})();
