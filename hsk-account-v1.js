/* HSK HeZi account: the login page (a living ink painting; a sheet of paper with a flowing ink edge carries the form)
   and the copy of the learner's data kept in the account.
   Server side: table public.hsk_learning (supabase/hsk_learning.sql), one row per learner. */
(function(root){
"use strict";

/* ---------- merging two copies of the learner's data ----------
   base: what this device and the account last agreed on. Changes on both sides are kept; nothing learned gets lost. */
function plain(x){return x!==null&&typeof x==="object"&&!Array.isArray(x);}
function same(a,b){
 if(a===b)return true;
 if(Array.isArray(a))return Array.isArray(b)&&a.length===b.length&&a.every(function(x,i){return same(x,b[i]);});
 if(!plain(a)||!plain(b))return false;
 var k=Object.keys(a).filter(function(x){return a[x]!==undefined;});
 return k.length===Object.keys(b).filter(function(x){return b[x]!==undefined;}).length&&k.every(function(x){return same(a[x],b[x]);});
}
function stable(x){return Array.isArray(x)?"["+x.map(stable).join()+"]":plain(x)?"{"+Object.keys(x).sort().map(function(k){return JSON.stringify(k)+":"+stable(x[k]);}).join()+"}":JSON.stringify(x)+"";}
function id(x){return plain(x)&&typeof x.k==="string"?"k:"+x.k:stable(x);}
var WHOLE=/draft|answers|wrong|typed|listenKeys|order/i; // positions matter in these lists: never mixed
function list(base,mine,theirs){
 var b=new Set((base||[]).map(id)),m=new Map(mine.map(function(x){return [id(x),x];})),t=new Map(theirs.map(function(x){return [id(x),x];})),out=[];
 // taken out on one side since the last common copy: stays out
 t.forEach(function(x,k){var y=m.get(k);if(y!==undefined)out.push(plain(x)&&Number(y.at)>Number(x.at)?y:x);else if(!b.has(k))out.push(x);});
 m.forEach(function(x,k){if(!t.has(k)&&!b.has(k))out.push(x);});
 return out;
}
function merge(base,mine,theirs,guest,path){
 path=path||"";
 if(same(mine,theirs))return mine;
 if(base!==undefined){if(same(base,mine))return theirs;if(same(base,theirs))return mine;}
 if(mine===undefined)return theirs;if(theirs===undefined)return mine;
 if(plain(mine)&&plain(theirs)){
  if(/^reviews\./.test(path))return Number(mine.next)>Number(theirs.next)?mine:theirs;
  var out={},b=plain(base)?base:{};
  Object.keys(theirs).concat(Object.keys(mine)).forEach(function(k){if(k in out||k==="__proto__")return;var v=merge(b[k],mine[k],theirs[k],guest,path?path+"."+k:k);if(v!==undefined)out[k]=v;});
  if(!path&&("streak" in out)){ // the run of days belongs to the side that studied last
   var a=String(mine.lastStudy||""),c=String(theirs.lastStudy||"");
   out.lastStudy=a>c?a:c;out.streak=a===c?Math.max(mine.streak||0,theirs.streak||0):(a>c?mine:theirs).streak;
  }
  return out;
 }
 if(Array.isArray(mine)&&Array.isArray(theirs)){
  if(WHOLE.test(path))return base!==undefined||mine.length>=theirs.length?mine:theirs;
  var l=list(base,mine,theirs),way=path==="examAttempts"?-1:path==="results"?1:0,at=/mist/.test(path);
  return way?l.sort(function(p,q){return way*String(p.date||"").localeCompare(String(q.date||""));}):at?l.sort(function(p,q){return (q.at||0)-(p.at||0);}):l;
 }
 if(typeof mine==="number"&&typeof theirs==="number"){
  if(/^xp$|^activity\./.test(path))return typeof base==="number"?Math.max(0,mine+theirs-base):guest?mine+theirs:Math.max(mine,theirs);
  if(path!=="level")return Math.max(mine,theirs);
 }
 if(path==="name"&&theirs==="Bạn")return mine;
 return base===undefined?theirs:mine;
}
var pure={merge:merge,same:same};
if(typeof module!=="undefined"){module.exports=pure;return;}

/* ---------- the copy in the account ---------- */
var STATE="hsk-panda-v1",OWNER="hsk-sync-owner",BASE="hsk-sync-base",KEEP="hsk-sync-keep:",EXTRA=/^hsk-duck-(advanced-v75:|hskk-history-v1$)/;
var pay=function(){return window.HSKPayment||{};},uid=function(){return pay().user&&pay().user.id||null;};
function get(k){try{return JSON.parse(localStorage.getItem(k)||"null");}catch(e){return null;}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}}
function drop(k){try{localStorage.removeItem(k);}catch(e){}}
function extras(){var o={};try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(EXTRA.test(k)){var v=get(k);if(v!==null)o[k]=v;}}}catch(e){}return o;}
function here(){return {state:JSON.parse(JSON.stringify(window.HSKState.get())),extra:extras()};}
// Whole papers of the 7–9 room: the copy that is further on wins.
function step(d){return plain(d)?(d.finished?1e6:0)+(Array.isArray(d.answers)?d.answers.filter(Boolean).length:0)*1e3+(d.q||0):0;}
function join(base,mine,theirs,guest){
 var b=base||{},out={state:merge(b.state,mine.state,theirs.state||{},guest),extra:{}},be=b.extra||{},te=theirs.extra||{};
 Object.keys(te).concat(Object.keys(mine.extra)).forEach(function(k){
  var m=mine.extra[k],t=te[k];if(k in out.extra||!EXTRA.test(k))return;
  out.extra[k]=/history/.test(k)?merge(be[k],m,t,guest):m===undefined?t:t===undefined||same(be[k],t)?m:same(be[k],m)?t:step(m)>=step(t)?m:t;
 });
 return out;
}
function lay(all){ // write a merged copy to this device
 var now=here();
 Object.keys(all.extra).forEach(function(k){if(!same(now.extra[k],all.extra[k]))put(k,all.extra[k]);});
 if(!same(now.state,all.state)){window.HSKState.set(all.state);return true;}
 return false;
}
var sync={state:"idle",at:0,error:""},timer=0,busy=null,again=false,seen=0;
function tell(s,e){sync.state=s;sync.error=e||"";if(s==="saved")sync.at=Date.now();var el=document.querySelector(".au-sync");if(el)el.outerHTML=syncHtml();}
async function round(){
 var me=uid(),store=pay().learn;if(!me||!store||!window.HSKState)return;
 var owner=localStorage.getItem(OWNER);
 if(owner&&owner!==me){ // someone else's data is on this device: set it aside, never mix two learners
  if(!put(KEEP+owner,{base:get(BASE),all:here()}))throw Error("full");clear();owner=null;
 }
 var kept=get(KEEP+me);
 for(var n=0;n<4;n++){
  tell("busy");
  var row=await store.read(),mine=here(),base=owner===me?get(BASE):null,all;
  if(uid()!==me)return;
  if(row){
   all=join(base,mine,row.data,!owner);
   if(kept)all=join(kept.base,kept.all,all,false);
  }else all=kept?join(null,kept.all,mine,false):mine;
  // first this device, then the account: if the connection breaks, the next round starts from the right common copy
  var fresh=lay(all);localStorage.setItem(OWNER,me);owner=me;if(kept){drop(KEEP+me);kept=null;}if(row){if(!put(BASE,row.data))drop(BASE);}else drop(BASE);
  if(row&&same(all,row.data)||await store.write(all,row?row.rev:0)){
   if(!put(BASE,all))drop(BASE);seen=Date.now();tell("saved");if(fresh)window.HSKState.show();return;
  }
  if(fresh)window.HSKState.show(); // another device was faster: read again and join once more
 }
 throw Error("busy");
}
function run(){
 clearTimeout(timer);timer=0;if(busy){again=true;return busy;}
 busy=round().catch(function(e){tell(navigator.onLine===false?"offline":"error",e&&e.message);timer=setTimeout(run,60000);}).finally(function(){busy=null;if(again){again=false;touch();}});
 return busy;
}
function touch(){if(uid()&&!timer)timer=setTimeout(run,Math.max(4000,20000-(Date.now()-seen)));}
function clear(){Object.keys(extras()).forEach(drop);drop(BASE);drop(OWNER);window.HSKState.set(null);}
async function leave(){
 var me=uid();if(!me)return;
 if(busy)await busy;await run(); // the last changes go up before the learner leaves
 var mine=localStorage.getItem(OWNER)===me; // never joined: the data still belongs to this device and stays
 // not saved yet: set aside on the device, it joins the account at the next login
 if(mine&&!(sync.state==="saved"&&same(get(BASE),here()))&&!put(KEEP+me,{base:get(BASE),all:here()}))throw Error("full");
 await pay().signOut();sync.state="idle";if(mine){clear();window.HSKState.show();}
}
var known=null;
addEventListener("hsk-billing-update",function(){keep();var me=uid();if(me===known)return;known=me;if(me){mode="in";run();}});
addEventListener("online",function(){if(uid())run();});
addEventListener("hashchange",touch);
document.addEventListener("visibilitychange",function(){if(!uid())return;if(document.hidden){if(timer)run();}else if(Date.now()-seen>60000)run();});

/* ---------- the page ---------- */
var mode="in",note=null,mail="",still=window.matchMedia("(prefers-reduced-motion: reduce)"),moving=false;
var esc=function(x){return String(x==null?"":x).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});};
// One period of a brush-drawn shoreline; both ends meet, so two of them in a row can flow for ever.
function shore(w,a,seed){
 var p=[],q=[],N=96,x,i;
 for(i=0;i<=N*2;i++){var t=i/N*2*Math.PI;x=w*.5+a*(.50*Math.sin(t+seed)+.27*Math.sin(2*t+seed*2.3)+.13*Math.sin(3*t+seed*.7)+.05*Math.sin(7*t+seed));p.push(x.toFixed(1)+" "+(i*1000/N).toFixed(1));}
 return "M"+p.join("L")+"L"+w+" 2000L"+w+" 0Z|M"+p.join("L");
}
var EDGE=[[34,.4,17,"far"],[38,2.1,12,"mid"],[42,3.9,8.5,"near"]].map(function(e){var d=shore(100,e[0],e[1]).split("|");return '<svg class="au-'+e[3]+'" viewBox="0 0 100 2000" preserveAspectRatio="none" style="--turn:'+e[2]+'s"><path d="'+d[0]+'"/>'+(e[3]==="near"?'<path class="au-line" d="'+d[1]+'"/>':"")+'</svg>';}).join("");
var GOOGLE='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#4285f4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.4z"/><path fill="#34a853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z"/><path fill="#fbbc05" d="M6.4 14a6 6 0 0 1 0-3.9V7.500H3.100a10 10 0 0 0 0 9z"/><path fill="#ea4335" d="M12 5.900c1.5 0 2.8.5 3.8 1.500l2.9-2.900A10 10 0 0 0 3.1 7.500l3.3 2.600C7.2 7.7 9.4 5.9 12 5.900z"/></svg>';
var EYE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></svg>';
function field(id,label,type,auto,more){return '<label class="au-field" for="'+id+'"><span>'+label+'</span><input id="'+id+'" name="'+id+'" type="'+type+'" autocomplete="'+auto+'" class="field" required '+(more||"")+'>'+(type==="password"?'<button type="button" class="au-eye" data-au="eye" aria-label="Hiện mật khẩu" aria-pressed="false">'+EYE+'</button>':"")+'</label>';}
function go(to,label){return '<button type="button" class="au-link" data-au="go" data-to-form="'+to+'">'+label+'</button>';}
function google(){var p=pay().providers;return p&&p.google===false?"":'<p class="au-or"><span>hoặc</span></p><button type="button" class="btn secondary au-google" data-au="google">'+GOOGLE+'<span>Tiếp tục với Google</span></button>';}
var EMAIL=function(){return field("au-mail","Email","email","email",'inputmode="email" placeholder="ban@email.com" value="'+esc(mail)+'"');};
var FORMS={
 in:function(){return ["Đăng nhập","Học tiếp đúng chỗ bạn đã dừng, trên mọi thiết bị.",EMAIL()+field("au-pass","Mật khẩu","password","current-password")+'<p class="au-side">'+go("lost","Quên mật khẩu?")+'</p>',"Đăng nhập",google()+'<p class="au-foot">Chưa có tài khoản? '+go("up","Đăng ký")+'</p>'];},
 up:function(){return ["Tạo tài khoản","Từ đã nhớ, bài đã học, điểm và lịch ôn được lưu vào tài khoản.",field("au-name","Tên của bạn","text","name",'maxlength="35"')+EMAIL()+field("au-pass","Mật khẩu","password","new-password",'minlength="8" aria-describedby="au-hint"')+'<p class="au-hint" id="au-hint">Ít nhất 8 ký tự.</p>',"Đăng ký",google()+'<p class="au-foot">Đã có tài khoản? '+go("in","Đăng nhập")+'</p>'];},
 lost:function(){return ["Quên mật khẩu","Nhập email của tài khoản. Bạn chọn nhận liên kết đặt mật khẩu mới hoặc liên kết đăng nhập ngay.",EMAIL(),"Gửi liên kết đặt mật khẩu",'<button type="button" class="btn secondary au-google" data-au="link"><span>Gửi liên kết đăng nhập</span></button><p class="au-foot">'+go("in","Quay lại đăng nhập")+'</p>'];},
 fresh:function(){return ["Mật khẩu mới","Đặt mật khẩu mới cho tài khoản của bạn.",field("au-pass","Mật khẩu mới","password","new-password",'minlength="8" aria-describedby="au-hint"')+'<p class="au-hint" id="au-hint">Ít nhất 8 ký tự.</p>',"Lưu mật khẩu",""];}
};
function noteHtml(){return '<p class="au-note'+(note?note.ok?" is-ok":" is-bad":"")+'" role="status">'+(note?esc(note.text):"")+'</p>';}
function form(m){var f=FORMS[m]();return '<form class="au-form" data-form="'+m+'" novalidate><h1>'+f[0]+'</h1><p class="au-lead">'+f[1]+'</p>'+f[2]+noteHtml()+'<button class="btn au-main" type="submit">'+f[3]+'</button>'+f[4]+'</form>';}
function clock(t){return new Date(t).toLocaleTimeString("vi-VN",{hour:"2-digit",minute:"2-digit"});}
function syncHtml(){
 var s=sync.state,t=s==="busy"?"Đang lưu vào tài khoản…":s==="saved"?"Đã lưu vào tài khoản lúc "+clock(sync.at):s==="offline"?"Đang mất mạng. Dữ liệu được giữ trên máy và tự lưu khi có mạng.":s==="error"?"Chưa lưu được vào tài khoản. Dữ liệu vẫn còn trên máy, web sẽ tự thử lại.":"Dữ liệu học tự lưu vào tài khoản.";
 return '<p class="au-sync is-'+s+'" role="status"><i aria-hidden="true"></i><span>'+t+'</span></p>';
}
function card(){
 var u=pay().user,s=window.HSKState?window.HSKState.get():{},name=s.name&&s.name!=="Bạn"?s.name:u.user_metadata&&(u.user_metadata.full_name||u.user_metadata.name)||s.name||"Học viên",p=pay();
 return '<div class="au-form au-me"><div class="au-who"><b aria-hidden="true">'+esc(name.trim().charAt(0).toUpperCase())+'</b><div><h1>'+esc(name)+'</h1><p>'+esc(u.email||"")+'</p></div></div>'+syncHtml()
  +'<dl class="au-sum"><div><dt>XP</dt><dd>'+(s.xp||0).toLocaleString("vi-VN")+'</dd></div><div><dt>Từ đã nhớ</dt><dd>'+((s.learned||[]).length).toLocaleString("vi-VN")+'</dd></div><div><dt>Chuỗi ngày</dt><dd>'+(s.streak||0)+'</dd></div></dl>'
  +'<p class="au-plan"><span>Gói hiện tại: <b>'+(p.pro?"HSK Pro":"Miễn phí")+'</b>'+(p.pro?", hết hạn "+esc(new Date(p.expiresAt).toLocaleDateString("vi-VN")):"")+'</span><button type="button" class="au-link" data-action="refreshAccess">Cập nhật trạng thái</button></p>'
  +noteHtml()+'<button type="button" class="btn au-main" data-action="nav" data-to="roadmap">Học tiếp</button><div class="au-two"><button type="button" class="btn secondary" data-au="save">Lưu ngay</button><button type="button" class="btn secondary" data-au="leave">Đăng xuất</button></div></div>';
}
function side(){return mode==="up"&&!uid()?"left":"right";}
function inner(){if(pay().recovering)return form("fresh");return uid()?card():form(mode==="fresh"?"in":mode);}
function page(){
 return '<section class="au-card" data-side="'+side()+'" aria-label="Tài khoản"><div class="au-scene" aria-hidden="true"></div>'
  +'<div class="au-sheet"><div class="au-edge au-start" aria-hidden="true">'+EDGE+'</div><div class="au-edge au-end" aria-hidden="true">'+EDGE+'</div><div class="au-paper"></div><div class="au-body"><p class="au-brand"><img src="hsk-hac-logo.webp" alt="" width="40" height="40"><span>HSK HeZi</span></p>'+inner()+'</div></div></section>';
}
function rise(from){
 if(still.matches)return;
 [].slice.call(from.children).forEach(function(el,i){el.animate([{opacity:0,transform:"perspective(900px) translate3d(0,26px,-70px) rotateX(-22deg)"},{opacity:1,transform:"none"}],{duration:560,delay:40+i*55,easing:"cubic-bezier(.2,.8,.25,1)",fill:"backwards"});});
}
function swap(){ // put the current form on the sheet without redrawing the page
 var old=document.querySelector(".au-body>.au-form");if(!old)return;
 old.outerHTML=inner();var el=document.querySelector(".au-body>.au-form");rise(el);return el;
}
function flow(to){
 var c=document.querySelector(".au-card");if(!c||moving)return;
 var before=side();mode=to;note=null;var after=side(),old=c.querySelector(".au-body>.au-form");
 if(before===after||still.matches){c.dataset.side=after;swap();focus();return;}
 // the sheet runs across like a wave: both shores swell, it leans into the turn, the forms change halfway
 moving=true;c.classList.add("is-flowing");c.dataset.side=after;
 old.animate([{opacity:1,transform:"none"},{opacity:0,transform:"perspective(900px) translate3d("+(after==="left"?40:-40)+"px,0,-60px) rotateY("+(after==="left"?-16:16)+"deg)"}],{duration:300,easing:"ease-in",fill:"forwards"});
 setTimeout(function(){swap();},430);
 setTimeout(function(){moving=false;c.classList.remove("is-flowing");focus();},1080);
}
function focus(){if(window.matchMedia("(pointer:fine)").matches){var i=document.querySelector(".au-form input");if(i)i.focus({preventScroll:true});}}
function say(text,ok){note=text?{text:text,ok:ok}:null;var el=document.querySelector(".au-note");if(el)el.outerHTML=noteHtml();}
function why(e){
 var c=e&&(e.code||"")+" "+(e.message||""),p=pay().providers,g=p&&p.google===false?" Dữ liệu học vẫn được lưu trên máy này.":" Hãy dùng nút Google.";
 return /invalid_credentials|Invalid login/i.test(c)?"Email hoặc mật khẩu chưa đúng.":/user_already_exists|already registered/i.test(c)?"Email này đã có tài khoản. Hãy đăng nhập.":/email_not_confirmed|not confirmed/i.test(c)?"Email chưa được xác nhận. Mở thư xác nhận trong hộp thư của bạn rồi đăng nhập lại."
  :/weak_password|at least|pwned/i.test(c)?"Mật khẩu quá yếu. Hãy dùng ít nhất 8 ký tự, có cả chữ và số.":/email_address_not_authorized|not authorized|sending|smtp/i.test(c)?"Trang chưa gửi được thư tới email này."+g:/rate_limit|rate limit|security purposes|429/i.test(c)?"Bạn thử hơi nhanh. Chờ vài phút rồi thử lại."
  :/signup_disabled|not allowed/i.test(c)?"Trang chưa mở đăng ký bằng email."+g:/provider is not enabled|unsupported provider/i.test(c)?"Đăng nhập Google chưa được bật. Hãy dùng email.":/email_address_invalid|validate email|hợp lệ/i.test(c)?"Email chưa đúng. Kiểm tra lại địa chỉ.":"Chưa kết nối được máy chủ tài khoản. Kiểm tra mạng rồi thử lại.";
}
async function act(btn,job){
 if(btn&&btn.disabled)return;if(btn){btn.disabled=true;btn.classList.add("is-busy");}say("");
 try{if(!pay().configured)throw Error("offline");var ok=await job();if(ok)say(ok,true);}catch(e){say(why(e),false);}
 finally{if(btn&&btn.isConnected){btn.disabled=false;btn.classList.remove("is-busy");}}
}
function val(id){var e=document.getElementById(id);return e?e.value:"";}
document.addEventListener("submit",function(e){
 var f=e.target;if(!f.matches||!f.matches(".au-form"))return;e.preventDefault();
 var bad=[].slice.call(f.querySelectorAll("input")).find(function(i){return !i.validity.valid;}),kind=f.dataset.form;
 if(bad){say(bad.type==="email"?"Nhập email hợp lệ, ví dụ ban@email.com.":bad.type==="password"?(bad.value?"Mật khẩu cần ít nhất 8 ký tự.":"Nhập mật khẩu."):"Nhập tên của bạn.",false);bad.focus();return;}
 act(f.querySelector(".au-main"),async function(){
  var m=val("au-mail").trim(),p=val("au-pass");
  if(kind==="in")await pay().signInPassword(m,p);
  else if(kind==="up"){var n=val("au-name").trim(),r=await pay().signUp(m,p,n);window.HSKState.name(n);if(!r)return "Đã gửi thư xác nhận tới "+m+". Mở thư rồi bấm liên kết để hoàn tất.";}
  else if(kind==="lost"){await pay().resetPassword(m);return "Đã gửi liên kết đặt mật khẩu tới "+m+".";}
  else{await pay().setPassword(p);note={text:"Đã lưu mật khẩu mới.",ok:true};swap();}
 });
});
document.addEventListener("input",function(e){if(e.target.id==="au-mail")mail=e.target.value;});
document.addEventListener("click",function(e){
 var b=e.target.closest&&e.target.closest("[data-au]");if(!b)return;var a=b.dataset.au;
 if(a==="go")flow(b.dataset.toForm);
 if(a==="eye"){var i=b.previousElementSibling,on=i.type==="password";i.type=on?"text":"password";b.setAttribute("aria-pressed",on);b.setAttribute("aria-label",on?"Ẩn mật khẩu":"Hiện mật khẩu");}
 if(a==="google")act(b,function(){return pay().signInGoogle();});
 if(a==="link"){if(!val("au-mail").trim()){say("Nhập email hợp lệ, ví dụ ban@email.com.",false);return;}act(b,function(){return pay().signInEmail(val("au-mail"));});}
 if(a==="save")act(b,function(){return run().then(function(){if(sync.state!=="saved")throw Error("offline");});});
 if(a==="leave")act(b,leave);
});
// An update that does not change who is logged in leaves the page, and what is being typed, alone.
var drawn=null;
function keep(){
 var c=document.querySelector(".au-card"),p=pay();if(!c||drawn!==who())return false;
 if(p.providers&&p.providers.google===false)c.querySelectorAll(".au-or,[data-au=google]").forEach(function(x){x.remove();});
 return true;
}
function who(){var p=pay();return [uid(),p.pro,p.expiresAt,p.recovering].join("|");}
root.HSKAccount={page:function(){drawn=who();return page();},keep:keep,touch:touch,sync:sync,merge:merge,enter:function(){var c=document.querySelector(".au-card");if(c&&!still.matches){c.classList.add("is-arriving");setTimeout(function(){c.classList.remove("is-arriving");},1300);rise(c.querySelector(".au-body>.au-form"));}}};
})(typeof window!=="undefined"?window:globalThis);
