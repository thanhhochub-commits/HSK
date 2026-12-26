/* HSK HeZi account: the copy of the learner's data kept in the account, and the page of a learner who is logged in.
   Logging in happens outside the app, on dang-nhap.html.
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
  if(path==="plus.diagnostic")return mine.updated>=theirs.updated?mine:theirs;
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
var STATE="hsk-panda-v1",OWNER="hsk-sync-owner",BASE="hsk-sync-base",REV="hsk-sync-rev",KEEP="hsk-sync-keep:",EXTRA=/^hsk-duck-(advanced-v75:|hskk-history-v1$)/;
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
 // The account still holds what this device saved last: ask for its number only, not for the whole copy (weak wifi).
 var last=owner===me&&!kept&&get(BASE),rev=last?Number(get(REV)):0;
 if(rev){
  tell("busy");var now=here(),next=join(last,now,last,false);
  if(same(next,now)&&(same(now,last)?await store.rev()===rev:await store.write(now,rev)&&put(BASE,now)&&put(REV,rev+1))){seen=Date.now();tell("saved");return;}
  drop(REV);if(uid()!==me)return;
 }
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
   if(!put(BASE,all))drop(BASE);else put(REV,!row?1:same(all,row.data)?row.rev:row.rev+1);seen=Date.now();tell("saved");if(fresh)window.HSKState.show();return;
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
function clear(){Object.keys(extras()).forEach(drop);drop(BASE);drop(REV);drop(OWNER);window.HSKState.set(null);}
async function leave(){
 var me=uid();if(!me)return;
 if(busy)await busy;await run(); // the last changes go up before the learner leaves
 var mine=localStorage.getItem(OWNER)===me; // never joined: the data still belongs to this device and stays
 // not saved yet: set aside on the device, it joins the account at the next login
 if(mine&&!(sync.state==="saved"&&same(get(BASE),here()))&&!put(KEEP+me,{base:get(BASE),all:here()}))throw Error("full");
 await pay().signOut();sync.state="idle";if(mine){clear();window.HSKState.show();}
}
var known=null;
addEventListener("hsk-billing-update",function(){var me=uid();if(me===known)return;known=me;if(me){var m=pay().user.user_metadata||{};window.HSKState.name(m.full_name||m.name);run();}});
addEventListener("online",function(){if(uid())run();});
addEventListener("hashchange",touch);
document.addEventListener("visibilitychange",function(){if(!uid())return;if(document.hidden){if(timer)run();}else if(Date.now()-seen>60000)run();});

/* ---------- the page ---------- */
var note=null;
/* A guest who asks for the account goes to the login page. known: the library may still be reading a stored session. */
var stored=function(){try{return !!localStorage.getItem("sb-"+window.HSK_BILLING_CONFIG.supabaseProjectId+"-auth-token");}catch(e){return false;}},guest=function(){return !uid()&&!stored();};
document.addEventListener("click",function(e){
 if(!e.target.closest||!e.target.closest("[data-to=account]")||!guest())return;
 e.preventDefault();e.stopImmediatePropagation();try{sessionStorage.setItem("hsk-tu-web","1");}catch(x){}location.href="dang-nhap";
},true);
["pointerover","focusin"].forEach(function(n){document.addEventListener(n,function ready(e){ // the browser opens the login page in the background while the finger is on its way
 if(!e.target.closest||!e.target.closest("[data-to=account],[data-action=duckProfile]")||!guest())return;document.removeEventListener(n,ready);
 if(document.querySelector("script[type=speculationrules]"))return;var s=document.createElement("script");s.type="speculationrules";s.textContent='{"prerender":[{"urls":["dang-nhap"],"eagerness":"immediate"}]}';document.head.append(s);
},{passive:true});});
var esc=function(x){return String(x==null?"":x).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});};
// One period of a brush-drawn shoreline; both ends meet, so two of them in a row can flow for ever.
function shore(a,seed){
 var p=[],i;for(i=0;i<=192;i++){var t=i/48*Math.PI;p.push((50+a*(.50*Math.sin(t+seed)+.27*Math.sin(2*t+seed*2.3)+.13*Math.sin(3*t+seed*.7)+.05*Math.sin(7*t+seed))).toFixed(1)+" "+(i*1000/96).toFixed(1));}
 return "M"+p.join("L")+"L100 2000L100 0Z";
}
var EDGE=[[56,.4,23,"far"],[50,2.1,16,"mid"],[44,3.9,11,"near"]].map(function(e){return '<svg class="au-'+e[3]+'" viewBox="0 0 100 2000" preserveAspectRatio="none" style="--turn:'+e[2]+'s"><path d="'+shore(e[0],e[1])+'"/></svg>';}).join("");
function noteHtml(){return '<p class="au-note'+(note?note.ok?" is-ok":" is-bad":"")+'" role="status">'+(note?esc(note.text):"")+'</p>';}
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
function page(){
 if(!uid()){
  if(pay().recovering||guest()&&!/(access_token|error)=/.test(location.hash))location.replace("dang-nhap"+(pay().recovering?"#moi":""));
  return '<div class="boot" role="status"><img src="hsk-hac-logo.webp" width="96" height="96" alt=""><span>'+(navigator.onLine===false?"Đang mất mạng. Tài khoản sẽ mở lại khi có mạng.":"Đang mở tài khoản…")+'</span></div>';
 }
 if(pay().recovering)location.replace("dang-nhap#moi");
 return '<section class="au-card" aria-label="Tài khoản"><div class="au-scene" aria-hidden="true"></div><div class="au-sheet"><div class="au-edge au-start" aria-hidden="true">'+EDGE+'</div><div class="au-paper"></div><div class="au-body">'+card()+'</div></div></section>';
}
function say(text,ok){note=text?{text:text,ok:ok}:null;var el=document.querySelector(".au-note");if(el)el.outerHTML=noteHtml();}
function why(){return "Chưa kết nối được máy chủ tài khoản. Kiểm tra mạng rồi thử lại.";}
async function act(btn,job){
 if(btn&&btn.disabled)return;if(btn){btn.disabled=true;btn.classList.add("is-busy");}say("");
 try{if(!pay().configured)throw Error("offline");await job();}catch(e){say(why(),false);}
 finally{if(btn&&btn.isConnected){btn.disabled=false;btn.classList.remove("is-busy");}}
}
document.addEventListener("click",function(e){
 var b=e.target.closest&&e.target.closest("[data-au]");if(!b)return;var a=b.dataset.au;
 if(a==="save")act(b,function(){return run().then(function(){if(sync.state!=="saved")throw Error("offline");});});
 if(a==="leave")act(b,leave);
});
// An update that does not change who is logged in leaves the page alone.
var drawn=null;
function keep(){return !!document.querySelector(".au-card")&&drawn===who();}
function who(){var p=pay();return [uid(),p.pro,p.expiresAt,p.recovering].join("|");}
root.HSKAccount={page:function(){drawn=who();return page();},keep:keep,touch:touch,sync:sync,merge:merge,guest:guest};
})(typeof window!=="undefined"?window:globalThis);
