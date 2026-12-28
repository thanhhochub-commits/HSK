/* HSK HeZi messages: private talks, groups, friends, notices, the world channel and the talk with the opponent of a match.
   One messenger (.zl) for the whole site: it sits in the page #chat, or in a floating window opened by the round button on every other page.
   Server: functions/api/chat.js. New messages are announced by an empty ping (Supabase Realtime); the text always comes from our own server.
   The look of people comes from hsk-chat-v1.js. */
(function(){
"use strict";
const HP=window.HSKPlus,{$,btn,link,pages,acts,mounts,titles}=HP,S=HP.S,X=HP.chat,{C,P,esc,api,why,mine,dressed,nick,card,bubble,NOBODY,zh,clock,dialog,view}=X;
const I=Object.fromEntries(Object.entries({
 back:'<path d="M15 5 8 12l7 7"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.1"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',big:'<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>',
 group:'<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 19.5c.4-4 2.8-6 6.5-6s6.1 2 6.5 6M18.5 8v6M15.5 11h6"/>',photo:'<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4 3.5 3 3-2.5 5 4"/>',
 send:'<path d="M4 12 20 4.5 15.5 20l-4-6.5z"/><path d="M11.5 13.5 20 4.5"/>',talk:'<path d="M4 5h16v11.5h-8L7 20.5v-4H4zM8 9.3h8M8 12.6h5"/>',pin:'<path d="M8 4h8l-1 7 3 3H6l3-3zM12 14v6"/>',mute:'<path d="M6 16h12c-1.5-1.5-1.5-3-1.5-6A4.5 4.5 0 0 0 9 6.6M7.5 10c0 3 0 4.5-1.5 6M10.5 19h3M4 4l16 16"/>',
 love:'<path class="a" d="M12 20C5 15.5 3.5 11.5 4.5 8.5 5.7 5 10 4.7 12 8c2-3.3 6.3-3 7.5.5 1 3-.5 7-7.5 11.5z"/>',like:'<path class="b" d="M8 11.5 12 4c2 .3 2.7 1.7 2.2 4l-.4 2H19c1.2 0 1.9 1 1.6 2.2l-1.4 5.6c-.3 1-1 1.7-2.2 1.7H8zM3.5 11.5H8v8H3.5z"/>',
 laugh:'<circle class="c" cx="12" cy="12" r="8.5"/><path d="M7.5 9.8c.7-.9 1.8-.9 2.5 0M14 9.8c.7-.9 1.8-.9 2.5 0"/><path class="d" d="M7.5 13h9c-.4 2.8-2 4.2-4.5 4.2S7.9 15.8 7.5 13z"/>',wow:'<circle class="c" cx="12" cy="12" r="8.5"/><path d="M8.8 9.6v.1M15.2 9.6v.1"/><ellipse class="d" cx="12" cy="14.8" rx="1.8" ry="2.3"/>',sad:'<circle class="c" cx="12" cy="12" r="8.5"/><path d="M8.8 9.8v.1M15.2 9.8v.1M8.5 16.2c1.7-2 5.3-2 7 0"/>'
}).map(([k,d])=>[k,'<svg class="zl-i" viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>'])),RX=[["love","Thương"],["like","Thích"],["laugh","Haha"],["wow","Ngạc nhiên"],["sad","Buồn"]];
const PHRASES=["你好！","加油！","谢谢！","哈哈","我不懂","再见！"],W="w",HERE=200000;
const Z={tok:"",rooms:[],fr:[],notes:[],block:[],here:[],nt:0,ring:"",box:new Map(),tab:"talk",r:"",at:"list",since:0,off:0,open:false,find:"",found:null,re:null,menu:0,err:"",wait:[],draft:{},match:null,mun:0,typ:"",act:Date.now()};
const wide=()=>innerWidth>900,on=()=>HP.A?.urlPage()==="chat"&&view()==="room",shown=()=>!document.hidden&&(on()||Z.open)&&!!Z.r&&(Z.at!=="list"||Z.el.offsetWidth>=700);
const now=()=>Date.now()+Z.off,prefs=()=>S().chat||(S().chat={}),muted=u=>(S().mute||[]).includes(u),who=u=>P.get(u)||{u,name:"Học viên",look:NOBODY,lv:1,t:0};
const nameOf=u=>u===C.me?"Bạn":who(u).name,rel=u=>Z.fr.find(f=>f[0]===u),isFriend=u=>rel(u)?.[1]===1,room=r=>Z.rooms.find(x=>x.r===r),peer=x=>x.f.find(u=>u!==C.me)||C.me,box=r=>{if(!Z.box.has(r))Z.box.set(r,{m:[],old:new Map(),mem:[],more:false,full:false});return Z.box.get(r);};
const put=(q,html)=>{const el=typeof q==="string"?$(q,Z.el):q;if(!el||el._h===html)return false;el._h=html;el.innerHTML=html;return true;};
const icon=(k,act,label,at="")=>'<button type="button" class="zl-b" data-hp="'+act+'" aria-label="'+label+'" title="'+label+'" '+at+'>'+I[k]+'</button>';
const alive=u=>{const t=who(u).t;return t&&now()-t<HERE;},ago=u=>{const m=Math.floor((now()-who(u).t)/60000);return alive(u)?"Đang hoạt động":!who(u).t||m>43200?"Không hoạt động gần đây":m<60?"Hoạt động "+m+" phút trước":m<1440?"Hoạt động "+Math.floor(m/60)+" giờ trước":"Hoạt động "+Math.floor(m/1440)+" ngày trước";};
const dot=u=>alive(u)?'<i class="zl-on" title="Đang hoạt động"></i>':"";
function roomFace(r,cl=""){
 if(r===W)return '<i class="hz-face zl-world '+cl+'" aria-hidden="true"><i class="fp"></i></i>';
 if(r[0]==="m")return '<span class="zl-f">'+HP.face(who(Z.match?.u),cl)+'</span>';
 const x=room(r);if(!x)return HP.face({name:"?"},cl);
 if(x.k==="d")return '<span class="zl-f">'+HP.face(who(peer(x)),cl)+dot(peer(x))+'</span>';
 return x.pic?HP.face({look:{up:x.pic}},cl):'<i class="zl-gf n'+x.f.length+' '+cl+'" aria-hidden="true">'+x.f.map(u=>HP.face({...who(u),look:{...who(u).look,fr:0}},"")).join("")+'</i>';
}
const roomName=r=>r===W?"Kênh thế giới":r[0]==="m"?(Z.match?.name||"Đối thủ"):room(r)?.k==="d"?who(peer(room(r))).name:room(r)?.n||"Nhóm";
function sysText(m){
 const [k,...a]=String(m.x).split(" "),rest=a.join(" "),me=nameOf(m.u);
 return k==="friend"?"Hai bạn đã là bạn bè. Gửi lời chào đi!":k==="new"?me+" đã tạo nhóm":k==="add"?me+" đã thêm "+nameOf(rest):k==="kick"?me+" đã mời "+nameOf(rest)+" ra khỏi nhóm":k==="left"?me+" đã rời nhóm":k==="name"?me+" đã đổi tên nhóm thành "+rest:k==="pic"?me+" đã đổi ảnh nhóm":"";
}
const gist=m=>m.h?"Tin nhắn đã thu hồi":m.k===2?sysText(m):m.k===1?"Đã gửi một ảnh":invite(m.x)?"Lời mời vào phòng đấu":m.x;
const unread=()=>Z.rooms.reduce((n,x)=>n+(x.mute?0:x.un),0)+Z.mun+asks().length+Z.notes.filter(n=>n.i>Z.nt).length,asks=()=>Z.fr.filter(f=>!f[1]&&!f[2]);

/* ---------- asking the server ---------- */
/* The rooms on screen: their news comes with every answer, and they count as read. */
function base(){
 const q=[],want=r=>{const b=box(r);q.push([r,b.full?b.m.at(-1)?.i||0:0]);};
 if(shown()&&Z.r)want(Z.r);if(Z.match&&Z.match.r!==q[0]?.[0])want(Z.match.r);
 return {q,since:Z.since};
}
async function call(a,x={}){const b=base(),v=await api(a,{...b,...x});if(v.q){await meet(v);take(v,b.q);}return v;}
/* the answer brings only people who were active lately: ask for the others once */
async function meet(v){
 const got=new Set(v.p.map(p=>p.u)),l=[...new Set([...v.fr.map(f=>f[0]),...v.notes.map(n=>n.u),...v.rooms.flatMap(x=>x.f),...v.block,...Object.values(v.q).flatMap(q=>q?[...q.m,...q.old,...(q.mem||[])].map(m=>m.u):[])])].filter(u=>!got.has(u)&&!P.has(u));
 for(let i=0;i<l.length;i+=60)v.p.push(...(await api("who",{u:l.slice(i,i+60)})).p);
}
let busy=false,again=false,timer=0;
async function pull(x){
 if(!nick()||busy){again=busy;return;}busy=true;clearTimeout(timer);
 try{fresh();await call("sync",x);if(Z.net){Z.net=false;fail("");}}catch(e){if(on()||Z.open){Z.net=true;fail(why(e));}}
 busy=false;if(again){again=false;void pull();}else plan();
}
/* With the bell connected the server is asked only now and then, to show who is here; without it, more often. The free server has a daily number of requests. */
function plan(){clearTimeout(timer);if(document.hidden||!nick())return;const idle=Date.now()-Z.act>600000;timer=setTimeout(pull,Bell.ok?(idle?300000:110000):shown()&&!idle?6000:idle?300000:45000);}
/* Another learner's data has come onto this device (login, logout): nothing of the previous one may stay. */
function fresh(){
 const t=HP.duel.token();if(t===Z.tok)return;const first=!Z.tok;Z.tok=t;if(first)return;
 Object.assign(Z,{rooms:[],fr:[],notes:[],block:[],nt:0,ring:"",r:"",at:"list",since:0,re:null,wait:[],draft:{},typ:""});Z.box.clear();C.me="";Bell.stop();paint();void X.push();
}
function take(v,asked){
 const first=!Z.since,was=new Map(Z.rooms.map(x=>[x.r,x])),noted=Math.max(0,...Z.notes.map(n=>n.i)),asking=new Set(asks().map(f=>f[0]));
 C.me=v.me;Z.off=v.now-Date.now();Z.since=v.now;v.p.forEach(p=>P.set(p.u,p));
 Object.assign(Z,{rooms:v.rooms,fr:v.fr,notes:v.notes,block:v.block,nt:Math.max(Z.nt,v.nt)});if(v.here)Z.here=v.here;if(v.ring!==Z.ring){Z.ring=v.ring;Bell.join();}
 let low=atEnd(),mineNew=false;
 for(const [r,q] of Object.entries(v.q)){
  if(!q){Z.box.delete(r);if(r===Z.r){Z.r="";Z.at="list";}continue;}
  const b=box(r),from=asked.find(a=>a[0]===r)?.[1]||0,last=b.m.at(-1)?.i||0;
  if(!from&&b.m.length&&(q.m[0]?.i>last))b.m=[];if(!from){b.more=q.more&&!(b.m[0]?.i<q.m[0]?.i)||b.more&&b.m.length>0;}
  const add=q.m.filter(m=>m.i>last);join(b,q);b.full=true;if(q.mem)b.mem=q.mem;
  if(r===Z.match?.r&&add.length&&!(shown()&&Z.r===r)&&from!==null){const l=add.filter(m=>m.u!==C.me&&!m.h);if(b.seenOnce){Z.mun+=l.length;l.slice(-1).forEach(m=>toast(r,m.u,m.x));}}b.seenOnce=true;
  if(r===Z.r&&add.some(m=>m.u===C.me))mineNew=true;if(r===Z.r&&add.length&&!low&&!mineNew)Z.fresh=true;if(r===Z.r&&add.some(m=>m.u!==C.me))Z.typ="";
 }
 if(shown()&&Z.r===Z.match?.r)Z.mun=0;
 if(!first){
  for(const x of v.rooms){const o=was.get(x.r);if(x.un&&x.i>(o?.i||0)&&!x.mute&&x.u!==C.me&&!muted(x.u)&&x.ck!==2)toast(x.r,x.u,x.ch?"Tin nhắn đã thu hồi":x.ck===1?"Đã gửi một ảnh":x.x);}
  for(const n of v.notes)if(n.i>noted)toast("",n.u,noteText(n));for(const f of asks())if(!asking.has(f[0]))toast("",f[0],"muốn kết bạn với bạn",true);
 }
 HP.fill();paint(low||mineNew);
}
function join(b,q){const m=new Map(b.m.map(x=>[x.i,x]));q.m.forEach(x=>m.set(x.i,x));b.m=[...m.values()].sort((a,c)=>a.i-c.i);q.old.forEach(x=>b.old.set(x.i,x));}
/* The doorbell: one light connection to Supabase Realtime, spoken to directly so that no library is loaded. */
const Bell={ok:false,ws:null,n:0,topics:new Set(),tries:0,
 want(){const x=room(Z.r);return new Set([Z.ring,shown()&&Z.r===W&&"hz-world",shown()&&x?.s].filter(Boolean));},
 send(topic,event,payload){if(this.ws?.readyState===1)this.ws.send(JSON.stringify({topic,event,payload,ref:String(++this.n)}));},
 start(){
  const c=window.HSK_BILLING_CONFIG;if(this.ws||!Z.ring||document.hidden||!c?.supabaseUrl||!navigator.onLine)return;
  let ws;try{ws=new WebSocket(c.supabaseUrl.replace("http","ws")+"/realtime/v1/websocket?apikey="+c.supabasePublishableKey+"&vsn=1.0.0");}catch(_){return;}this.ws=ws;
  ws.onopen=()=>{this.topics.clear();this.join();this.beat=setInterval(()=>this.send("phoenix","heartbeat",{}),25000);};
  ws.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch(_){return;}
   if(m.event==="phx_reply"&&m.payload.status==="ok"&&m.topic==="realtime:"+Z.ring&&!this.ok){this.ok=true;this.tries=0;void pull();}
   if(m.event==="broadcast"){if(m.payload.event==="t")typing(m.topic,m.payload.payload);else{clearTimeout(this.soon);this.soon=setTimeout(pull,Math.random()*120);}}
   if(m.event==="phx_error"||m.event==="phx_close"){this.topics.delete(m.topic.slice(9));if(m.topic==="realtime:"+Z.ring)this.ok=false;}};
  ws.onclose=()=>{if(this.ws!==ws)return;this.drop();clearTimeout(this.re);this.re=setTimeout(()=>this.start(),Math.min(120000,3000*2**this.tries++));plan();};
 },
 join(){
  if(this.ws?.readyState!==1){this.start();return;}const want=this.want();
  for(const t of this.topics)if(!want.has(t)){this.topics.delete(t);this.send("realtime:"+t,"phx_leave",{});}
  for(const t of want)if(!this.topics.has(t)){this.topics.add(t);this.send("realtime:"+t,"phx_join",{config:{broadcast:{self:false},presence:{key:""},postgres_changes:[],private:false}});}
 },
 drop(){clearInterval(this.beat);this.ws=null;this.ok=false;this.topics.clear();},
 stop(){const w=this.ws;this.drop();w?.close();}};
let typed=0,typOff=0;
function typing(topic,p){const x=room(Z.r);if(!x||topic!=="realtime:"+x.s||!p||p.u===C.me||!x.f.includes(p.u)&&!box(Z.r).mem.some(m=>m.u===p.u))return;Z.typ=p.u;paintHead();clearTimeout(typOff);typOff=setTimeout(()=>{Z.typ="";paintHead();},4000);}

/* ---------- toasts, the title, the sound ---------- */
const HP_TITLE=document.title.replace(/^\(\d+\+?\) /,"");
const quietPage=()=>HP.A.urlPage()==="exam";
function toast(r,u,text,bare){
 if(quietPage())return; // nobody is disturbed during an exam; the number on the button still counts
 let t=$("#zlToast");if(!t){t=document.createElement("div");t.id="zlToast";t.setAttribute("aria-live","polite");document.body.append(t);}
 const x=r&&room(r),el=document.createElement("button");el.type="button";el.className="zl-toast";el.dataset.hp=r?"zlOpen":"zlTab";if(r)el.dataset.r=r;else el.dataset.k=bare?"friend":"note";
 el.innerHTML=HP.face(who(u),"md")+'<span><b>'+esc(x?.k==="g"?who(u).name+" trong "+x.n:who(u).name)+'</b><small>'+esc(text)+'</small></span>';
 t.append(el);while(t.children.length>3)t.firstChild.remove();setTimeout(()=>el.remove(),6000);if(!Z.open)place();
 if(prefs().ding!==0)ding();
 if(document.hidden&&prefs().tell&&window.Notification?.permission==="granted")try{const n=new Notification(who(u).name,{body:text,icon:"hsk-hac-logo.webp",tag:r||"hz"});n.onclick=()=>{focus();if(r)openRoom(r);n.close();};}catch(_){}
}
let AC=null;function ding(){try{AC=AC||new AudioContext();if(AC.state!=="running")return;const t=AC.currentTime;[[880,0],[1320,.09]].forEach(([f,d])=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(.07,t+d+.01);g.gain.exponentialRampToValueAtTime(.0005,t+d+.35);o.connect(g).connect(AC.destination);o.start(t+d);o.stop(t+d+.4);});}catch(_){}}
function badge(){
 const n=unread(),t=n>99?"99+":String(n);document.title=(n?"("+t+") ":"")+HP_TITLE;
 const b=$("#zlBall em");if(b){b.textContent=t;b.hidden=!n;}$("#zlBall")?.setAttribute("aria-label",n?"Tin nhắn, "+n+" mục mới":"Tin nhắn");
 const nav=$('.sidebar [data-to="chat"]');if(nav){let e=nav.querySelector("em");if(!e){e=document.createElement("em");e.className="zl-n";nav.append(e);}e.textContent=t;e.hidden=!n;}
}

/* ---------- drawing ---------- */
Z.el=document.createElement("section");Z.el.className="zl";Z.el.setAttribute("aria-label","Tin nhắn");
Z.el.innerHTML='<div class="zl-list"><header class="zl-top"></header><label class="zl-find"><input type="search" id="zlFind" autocomplete="off" maxlength="40" aria-label="Tìm bạn, nhóm hoặc mã bạn bè" placeholder="Tìm bạn, nhóm hoặc mã"></label><div class="zl-tabs" role="tablist"></div><div class="zl-body"></div></div>'
 +'<div class="zl-conv"><header class="zl-head"></header><ol class="ch-list" id="chList" role="log" aria-label="Tin nhắn" tabindex="0"></ol><button type="button" class="btn sm ch-new" id="chNew" data-hp="chDown" hidden>Có tin mới</button><div class="ch-foot"></div></div><div class="zl-info"></div>';
const small=t=>{const d=new Date(t),n=new Date();return d.toDateString()===n.toDateString()?clock(t):n-d<6*864e5?["CN","T2","T3","T4","T5","T6","T7"][d.getDay()]:d.getDate()+"/"+(d.getMonth()+1);};
function rowHtml(r){
 const x=room(r),b=Z.box.get(r),l=b?.m.at(-1),m=x?(x.i?{i:x.i,u:x.u,x:x.x,t:x.ct,k:x.ck,h:x.ch}:null):l,un=x?x.un:r[0]==="m"?Z.mun:0;
 const say=Z.draft[r]&&r!==Z.r?'<i>Nháp:</i> '+esc(Z.draft[r]):m?(m.k!==2&&!m.h?m.u===C.me?"Bạn: ":x?.k==="d"||r[0]==="m"?"":esc(nameOf(m.u))+": ":"")+esc(gist(m)):r===W?"Mọi người học HSK HeZi cùng trò chuyện":r[0]==="m"?"Đối thủ trong trận này":"Chưa có tin nhắn";
 return '<button type="button" class="zl-row'+(un?" is-new":"")+'" data-hp="zlOpen" data-r="'+r+'" aria-current="'+(r===Z.r)+'">'+roomFace(r)+'<span class="zl-mid"><b>'+esc(roomName(r))+'</b><small>'+say+'</small></span><span class="zl-end">'+(m?'<time>'+small(m.t)+'</time>':"")+'<span>'+(x?.mute?I.mute:"")+(x?.pin?I.pin:"")+(un?'<em class="zl-n">'+(un>98?"99+":un)+'</em>':"")+'</span></span></button>';
}
const person=(u,sub,tools)=>'<div class="zl-row is-p"><button type="button" class="zl-p" data-hp="chCard" data-u="'+u+'"><span class="zl-f">'+HP.face(who(u))+dot(u)+'</span><span class="zl-mid"><b class="co'+who(u).look.co+'">'+esc(who(u).name)+'</b><small>'+sub+'</small></span></button><span class="zl-do">'+tools+'</span></div>';
const relTools=u=>{const f=rel(u);return u===C.me?"":isFriend(u)?btn("Nhắn tin","zlDm",'data-u="'+u+'"',"sm"):!f?btn("Kết bạn","zlAdd",'data-u="'+u+'"',"sm"):f[2]?btn("Thu hồi lời mời","zlNo",'data-u="'+u+'"',"secondary sm"):btn("Đồng ý","zlYes",'data-u="'+u+'"',"sm")+btn("Từ chối","zlNo",'data-u="'+u+'"',"secondary sm");};
const noteText=n=>n.k==="yes"?"đã đồng ý kết bạn":"đã thêm bạn vào nhóm "+(room(n.r)?.n||"");
const code=()=>C.me.slice(0,8).toUpperCase(),fold=t=>t.toLowerCase().replace(/đ/g,"d").normalize("NFD").replace(/\p{M}/gu,"");
function talks(){return [...(Z.match?[Z.match.r]:[]),W,...Z.rooms.filter(x=>x.k==="g"||x.i||x.r===Z.r).sort((a,b)=>b.pin-a.pin||b.t-a.t).map(x=>x.r)];}
function bodyHtml(){
 const f=fold(Z.find.trim()),hit=t=>fold(t).includes(f);
 if(f){
  const l=talks().filter(r=>hit(roomName(r))),known=Z.fr.filter(x=>x[1]&&hit(who(x[0]).name)&&!l.some(r=>room(r)?.k==="d"&&peer(room(r))===x[0])),more=(Z.found||[]).filter(u=>!isFriend(u));
  return (l.length||known.length?'<h3>Trò chuyện và bạn bè</h3>'+l.map(rowHtml).join("")+known.map(x=>person(x[0],ago(x[0]),relTools(x[0]))).join(""):"")+'<h3>Học viên HSK HeZi</h3>'+(f.length<2?'<p class="zl-none">Gõ ít nhất hai chữ.</p>':!Z.found?'<p class="zl-none">Đang tìm…</p>':more.length?more.map(u=>person(u,"HSK "+(who(u).lv>=7?"7–9":who(u).lv)+", mã "+u.slice(0,8).toUpperCase(),relTools(u))).join(""):'<p class="zl-none">Không thấy ai khác tên này. Hỏi bạn của bạn mã 8 ký tự rồi nhập vào ô tìm.</p>');
 }
 if(Z.tab==="talk")return talks().map(rowHtml).join("")+(Z.rooms.length?"":'<p class="zl-none">Kết bạn để nhắn riêng và lập nhóm. Gõ tên bạn của bạn vào ô tìm ở trên.</p>');
 if(Z.tab==="friend"){
  const a=asks(),sent=Z.fr.filter(x=>!x[1]&&x[2]),l=Z.fr.filter(x=>x[1]).sort((p,q)=>alive(q[0])-alive(p[0])||who(p[0]).name.localeCompare(who(q[0]).name,"vi"));
  return '<div class="zl-code"><span>Mã bạn bè của bạn</span><b>'+code()+'</b>'+btn("Sao chép lời mời","zlCode","","secondary sm")+'</div>'
   +(a.length?'<h3>Lời mời kết bạn ('+a.length+')</h3>'+a.map(x=>person(x[0],"Muốn kết bạn với bạn",relTools(x[0]))).join(""):"")
   +'<h3>Bạn bè ('+l.length+')</h3>'+(l.length?l.map(x=>person(x[0],ago(x[0]),relTools(x[0]))).join(""):'<p class="zl-none">Chưa có bạn bè. Tìm theo tên, hoặc bấm vào hình của ai đó ở Kênh thế giới.</p>')
   +(sent.length?'<h3>Đã gửi lời mời</h3>'+sent.map(x=>person(x[0],"Đang chờ trả lời",relTools(x[0]))).join(""):"")
   +(Z.block.length?'<h3>Đã chặn</h3>'+Z.block.map(u=>person(u,"Không thể nhắn cho bạn",btn("Bỏ chặn","zlBlock",'data-u="'+u+'"',"secondary sm"))).join(""):"");
 }
 const p=prefs();return '<div class="zl-set"><label><input type="checkbox" id="zlDing" '+(p.ding===0?"":"checked")+'> Âm báo tin mới</label><label><input type="checkbox" id="zlTell" '+(p.tell&&window.Notification?.permission==="granted"?"checked":"")+'> Báo trên màn hình khi bạn ở tab khác</label></div>'
  +(asks().length?'<h3>Lời mời kết bạn</h3>'+asks().map(x=>person(x[0],"Muốn kết bạn với bạn",relTools(x[0]))).join(""):"")
  +'<h3>Gần đây</h3>'+(Z.notes.length?Z.notes.map(n=>'<button type="button" class="zl-row'+(n.i>Z.nw?" is-new":"")+'" data-hp="'+(room(n.r)?"zlOpen":"chCard")+'" data-r="'+esc(n.r)+'" data-u="'+n.u+'">'+HP.face(who(n.u))+'<span class="zl-mid"><b>'+esc(who(n.u).name)+'</b><small>'+esc(noteText(n))+'</small></span><span class="zl-end"><time>'+small(n.t)+'</time></span></button>').join(""):'<p class="zl-none">Khi có người đồng ý kết bạn hoặc thêm bạn vào nhóm, bạn sẽ thấy ở đây.</p>');
}
function paintList(){
 const n=asks().length,k=Z.notes.filter(x=>x.i>Z.nt).length,t=Z.rooms.reduce((s,x)=>s+(x.mute?0:x.un),0)+Z.mun,pill=c=>c?'<em class="zl-n">'+(c>99?"99+":c)+'</em>':"";
 put(".zl-top",'<button type="button" class="zl-p" data-action="nav" data-to="chat?view=me" aria-label="Tùy chỉnh hồ sơ của bạn">'+HP.face(mine())+'<span class="zl-mid"><b>'+esc(mine().name)+'</b><small>Tùy chỉnh hồ sơ</small></span></button>'+icon("group","zlGroup","Tạo nhóm")+tools());
 put(".zl-tabs",[["talk","Tin nhắn",t],["friend","Bạn bè",n],["note","Thông báo",k]].map(x=>'<button type="button" role="tab" data-hp="zlTab" data-k="'+x[0]+'" aria-selected="'+(Z.tab===x[0])+'">'+x[1]+pill(x[2])+'</button>').join(""));
 put(".zl-body",nick()?bodyHtml():'<form id="chName" class="zl-hello"><h2>Đặt tên để bắt đầu</h2><p>Bạn bè thấy tên này trong tin nhắn, bảng hạng và trận đấu.</p><input id="zlNick" maxlength="20" autocomplete="nickname" aria-label="Tên của bạn" placeholder="Tên của bạn"><button class="btn">Vào nhắn tin</button></form>');
}
const tools=()=>'<span class="zl-win-b">'+icon("big","zlBig","Mở cả trang")+icon("x","zlShut","Thu nhỏ")+'</span>';
function paintHead(){
 const r=Z.r,x=room(r);if(!r){put(".zl-head","");return;}
 const typ=Z.typ&&nameOf(Z.typ),sub=typ?(x?.k==="g"?esc(typ)+" đang nhập…":"Đang nhập…"):r===W?(Z.here.length?Z.here.length+(Z.here.length>=40?"+":"")+" người đang có mặt":"Ai cũng đọc được kênh này"):r[0]==="m"?"Đối thủ của bạn":x?.k==="d"?ago(peer(x)):(x?.c||0)+" thành viên";
 put(".zl-head",'<span class="zl-back">'+icon("back","zlBack","Về danh sách")+'</span><button type="button" class="zl-p" data-hp="zlInfo">'+roomFace(r)+'<span class="zl-mid"><b>'+esc(roomName(r))+'</b><small'+(typ?' class="is-typ"':"")+'>'+sub+'</small></span></button>'+icon("info","zlInfo","Thông tin",'aria-pressed="'+(Z.side!==false)+'"')+tools());
}
/* Links open in a new tab; a link to a match room becomes a button. */
const invite=t=>{const m=String(t).match(/^(?:https?:\/\/[^\s/]+\/)?#games\?play=([a-z]+)&room=(\d{5})$/);return m&&{g:m[1],code:m[2]};};
const GAME={duel:"Song Hạc Tranh Tài",kite:"Thả Hạc",cau:"Hạc Qua Suối",den:"Đèn Trời",ca:"Cá Chép Vượt Vũ Môn",lat:"Lật Thẻ",tone:"Bắt Thanh"};
const rich=t=>String(t).split(/(https?:\/\/[^\s<>"']+)/g).map((s,i)=>i%2?'<a href="'+esc(s)+'" target="_blank" rel="noopener noreferrer nofollow">'+esc(s)+'</a>':zh(s)).join("").replace(/\n/g,"<br>");
function msgHtml(m,l,at){
 const p=who(m.u),x=l.k,iv=!m.k&&invite(m.x),q=m.re&&(l.byId.get(m.re)||l.old.get(m.re));
 const main=m.h?'<div class="ch-bub is-gone"><p>Tin nhắn đã thu hồi</p></div>':m.k===1?'<button type="button" class="zl-photo" data-hp="zlPhoto" data-p="'+esc(m.x)+'" aria-label="Xem ảnh"><img src="/api/pic?i='+esc(m.x)+'" alt="Ảnh '+esc(nameOf(m.u))+' đã gửi" loading="lazy"></button>'
  :iv?'<div class="zl-iv"><b>'+(GAME[iv.g]||"Trận đấu")+'</b><small>Mời bạn vào phòng '+iv.code+'</small>'+(m.u===C.me?"":link("Vào đấu","games?play="+iv.g+"&room="+iv.code,"sm"))+'</div>':bubble(p.look,(q?'<span class="zl-q"><b>'+esc(nameOf(q.u))+'</b>'+esc(gist(q)).slice(0,140)+'</span>':"")+(x==="w"||x==="m"?zh(m.x):rich(m.x)));
 const rx=m.rx&&Object.entries(m.rx),kinds=rx&&[...new Set(rx.map(e=>e[1]))].slice(0,3);
 return main+(rx?.length?'<button type="button" class="zl-rx" data-hp="chMenu" data-i="'+m.i+'" title="'+esc(rx.map(e=>nameOf(e[0])+": "+RX[e[1]-1]?.[1]).join(", "))+'">'+kinds.map(k=>I[RX[k-1]?.[0]]||"").join("")+(rx.length>1?rx.length:"")+'</button>':"");
}
function listHtml(){
 const r=Z.r,b=box(r),k=r===W?"w":r[0],l=b.m.filter(m=>!(m.h&&(k==="w"||k==="m"))&&!((k==="w"||k==="g")&&muted(m.u))),wait=Z.wait.filter(w=>w.r===r),ctx={k,byId:new Map(b.m.map(m=>[m.i,m])),old:b.old};
 if(!l.length&&!wait.length)return '<li class="ch-none">'+(!b.full?"Đang tải tin nhắn…":k==="m"?"Chúc đối thủ một câu trước khi vào trận.":"Chưa có tin nhắn. Hãy gửi lời chào trước.")+'</li>';
 let day="";const others=b.mem.filter(m=>m.u!==C.me),last=l.at(-1);
 return (b.more?'<li class="zl-more">'+btn("Xem tin cũ hơn","zlOld","","secondary sm")+'</li>':"")+l.map((x,i)=>{
  const d=new Date(x.t).toDateString(),n=new Date(),line=d===day?"":'<li class="zl-day"><span>'+(d===n.toDateString()?"Hôm nay":d===new Date(n-864e5).toDateString()?"Hôm qua":new Date(x.t).toLocaleDateString("vi-VN"))+'</span></li>';day=d;
  if(x.k===2)return line+'<li class="zl-day is-sys"><span>'+esc(sysText(x))+'</span></li>';
  const p=who(x.u),me=x.u===C.me,q=l[i-1],more=!line&&q&&q.k!==2&&q.u===x.u&&x.t-q.t<180000,seen=me&&x===last&&(k==="d"||k==="g")&&!x.h?others.filter(m=>m.s>=x.i):null;
  return line+'<li class="ch-msg'+(me?" is-me":"")+(more?" is-more":"")+'">'+(more?'<span class="ch-gap"></span>':'<button type="button" class="ch-who" data-hp="chCard" data-u="'+x.u+'" aria-label="Hồ sơ của '+esc(p.name)+'">'+HP.face(p,"md")+'</button>')
   +'<div>'+(more?"":'<div class="ch-by">'+(k==="d"||k==="m"?"":'<b class="co'+p.look.co+'">'+esc(me?"Bạn":p.name)+'</b><small>'+esc(X.title(p))+'</small>')+'<time>'+clock(x.t)+'</time></div>')
   +'<div class="ch-line">'+'<div class="zl-m">'+msgHtml(x,ctx)+'</div>'+(x.h?"":'<button type="button" class="ch-dots" data-hp="chMenu" data-i="'+x.i+'" aria-expanded="'+(Z.menu===x.i)+'" aria-label="Tùy chọn cho tin nhắn này"><i></i><i></i><i></i></button>')+'</div>'
   +(Z.menu===x.i&&!x.h?'<div class="ch-do"><span class="zl-pick">'+RX.map((e,j)=>'<button type="button" data-hp="zlReact" data-i="'+x.i+'" data-e="'+(j+1)+'" aria-pressed="'+(x.rx?.[C.me]===j+1)+'" aria-label="'+e[1]+'" title="'+e[1]+'">'+I[e[0]]+'</button>').join("")+'</span>'+btn("Trả lời","zlRe",'data-i="'+x.i+'"',"secondary sm")+(x.k?"":btn("Sao chép","zlCopy",'data-i="'+x.i+'"',"secondary sm"))
     +(me?btn("Thu hồi","chDel",'data-i="'+x.i+'"',"secondary sm"):(k==="w"||k==="g"?btn("Nhắc tên","chAt",'data-u="'+x.u+'"',"secondary sm"):"")+btn("Báo cáo","chReport",'data-i="'+x.i+'"',"secondary sm")+(k==="w"||k==="g"?btn("Ẩn người này","chMute",'data-u="'+x.u+'"',"secondary sm"):""))+'</div>':"")
   +(seen?'<div class="zl-seen">'+(k==="d"?(seen.length?"Đã xem":"Đã gửi"):seen.length?'<span>Đã xem</span>'+seen.slice(0,6).map(m=>HP.face(who(m.u))).join("")+(seen.length>6?"+"+(seen.length-6):""):"Đã gửi")+'</div>':"")+'</div></li>';}).join("")
  +wait.map(w=>'<li class="ch-msg is-me is-wait"><span class="ch-gap"></span><div><div class="ch-line">'+(w.x?bubble(mine().look,rich(w.x)):'<div class="ch-bub"><p>Đang gửi ảnh…</p></div>')+'</div><div class="zl-seen">Đang gửi…</div></div></li>').join("");
}
function footHtml(){
 const r=Z.r,x=room(r),k=r===W?"w":r[0];
 if(k==="d"&&x&&!isFriend(peer(x)))return '<div class="zl-shut"><p>'+(Z.block.includes(peer(x))?"Bạn đã chặn người này.":"Hai bạn chưa là bạn bè nên chưa nhắn tiếp được.")+'</p>'+(Z.block.includes(peer(x))?btn("Bỏ chặn","zlBlock",'data-u="'+peer(x)+'"',"sm"):relTools(peer(x)))+'</div>';
 return '<p class="ch-err" id="chErr" role="alert"></p><div id="zlRe"></div>'+(k==="w"||k==="m"?'<div class="ch-chips">'+PHRASES.map(t=>'<button type="button" data-hp="chPhrase" lang="zh-CN">'+t+'</button>').join("")+'</div>':"")
  +'<form id="chForm" class="ch-form">'+(k==="d"||k==="g"?'<label class="zl-b" title="Gửi ảnh">'+I.photo+'<input type="file" id="zlFile" accept="image/*" aria-label="Gửi ảnh"></label>':"")+'<textarea id="chText" rows="1" maxlength="'+(k==="d"||k==="g"?2000:200)+'" enterkeyhint="send" aria-label="Tin nhắn" placeholder="Nhập tin nhắn"></textarea><button class="btn zl-send" aria-label="Gửi">'+I.send+'</button></form>'
  +(k==="w"?'<p class="small-note">Ai cũng đọc được kênh này. Đừng gửi mật khẩu, địa chỉ hay thông tin riêng.</p>':"");
}
function infoHtml(){
 const r=Z.r,x=room(r),k=r===W?"w":r[0],back='<span class="zl-back zl-iback">'+icon("back","zlInfo","Về tin nhắn")+'</span>';
 if(k==="w")return back+'<h2>Đang có mặt</h2>'+(Z.here.filter(u=>P.has(u)).map(u=>person(u,esc(X.title(who(u))),u===C.me||isFriend(u)?"":relTools(u))).join("")||'<p class="zl-none">Người vào kênh sẽ hiện ở đây.</p>');
 if(k==="m")return back+card(who(Z.match.u),'<div class="pf-act">'+relTools(Z.match.u)+'</div>');
 if(!x)return back;
 const own='<div class="zl-opts">'+btn(x.pin?"Bỏ ghim":"Ghim lên đầu","zlSet",'data-k="pin"',"secondary sm")+btn(x.mute?"Bật thông báo":"Tắt thông báo","zlSet",'data-k="mute"',"secondary sm")+'</div>',ph=box(r).m.filter(m=>m.k===1&&!m.h).slice(-9).reverse(),pics=ph.length?'<h3>Ảnh đã gửi</h3><div class="zl-pics">'+ph.map(m=>'<button type="button" data-hp="zlPhoto" data-p="'+esc(m.x)+'" aria-label="Xem ảnh"><img src="/api/pic?i='+esc(m.x)+'" alt="" loading="lazy"></button>').join("")+'</div>':"",wipe=btn("Xóa cuộc trò chuyện ở phía tôi","zlWipe","","secondary sm");
 if(k==="d"){const u=peer(x);return back+card(who(u),own)+'<div class="zl-pad">'+pics+'<div class="zl-opts">'+wipe+(isFriend(u)?btn("Hủy kết bạn","zlNo",'data-u="'+u+'" data-ask="1"',"secondary sm"):"")+btn(Z.block.includes(u)?"Bỏ chặn":"Chặn","zlBlock",'data-u="'+u+'"',"secondary sm")+'</div></div>';}
 const mem=box(r).mem;
 return back+'<div class="zl-pad zl-ghead">'+roomFace(r,"xl")+'<h2>'+esc(x.n)+'</h2>'+own+'<div class="zl-opts">'+btn("Đổi tên nhóm","zlName","","secondary sm")+'<label class="btn secondary sm">Đổi ảnh nhóm<input type="file" id="zlGpic" accept="image/*"></label></div></div>'
  +'<h3>Thành viên ('+x.c+')</h3>'+btn("Thêm bạn vào nhóm","zlMore","","sm zl-wide")+mem.map(m=>person(m.u,(m.o?"Trưởng nhóm, ":"")+ago(m.u).toLowerCase(),x.o&&m.u!==C.me?btn("Mời ra","zlKick",'data-u="'+m.u+'"',"secondary sm"):m.u===C.me||isFriend(m.u)?"":relTools(m.u))).join("")
  +'<div class="zl-pad">'+pics+'<div class="zl-opts">'+wipe+btn("Rời nhóm","zlLeave","","secondary sm")+'</div></div>';
}
const atEnd=()=>{const l=$("#chList",Z.el);return !l||l.scrollHeight-l.scrollTop-l.clientHeight<90;},down=()=>{const l=$("#chList",Z.el);if(l)l.scrollTop=l.scrollHeight;const n=$("#chNew",Z.el);if(n)n.hidden=true;Z.fresh=false;};
function paintConv(end){
 const l=$("#chList",Z.el);paintHead();
 if(!Z.r){put(l,'<li class="ch-none zl-hint">'+(nick()?"Chọn một cuộc trò chuyện để bắt đầu.":"Đặt tên của bạn ở khung bên cạnh để vào nhắn tin.")+'</li>');put(".ch-foot","");put(".zl-info","");return;}
 const top=l.scrollTop,had=l.scrollHeight;
 if(put(l,listHtml())){if(end)down();else l.scrollTop=Z.keep?top+l.scrollHeight-had:top;}
 Z.keep=false;const n=$("#chNew",Z.el);n.hidden=!Z.fresh;
 const foot=$(".ch-foot",Z.el),key=Z.r+footHtml();if(foot._k!==key){foot._k=key;foot._h="";put(foot,footHtml());const t=$("#chText",Z.el);if(t){t.value=Z.draft[Z.r]||"";grow(t);}}
 put("#zlRe",Z.re?'<div class="zl-reply"><span><b>Trả lời '+esc(nameOf(Z.re.u))+'</b>'+esc(gist(Z.re)).slice(0,120)+'</span>'+icon("x","zlUnre","Bỏ trả lời")+'</div>':"");fail(Z.err);
 put(".zl-info",infoHtml());
}
function paint(end){Z.el.dataset.at=Z.at;Z.el.dataset.side=Z.side===false?"0":"1";paintList();paintConv(end);badge();}
function fail(t){Z.err=t||"";const el=$("#chErr",Z.el);if(el)el.textContent=Z.err;}
const grow=t=>{t.style.height="auto";t.style.height=Math.min(140,t.scrollHeight+2)+"px";};

/* ---------- where it sits ---------- */
/* The round button and the window keep their place and size on this device. */
const fight=()=>$("#hpDuel.hp-live #hpBox"),spots=()=>{try{return JSON.parse(localStorage.getItem("hsk-chat-cho")||"{}");}catch(_){return {};}},spot=()=>fight()?spots().fight||{}:spots(),keepSpot=o=>{try{localStorage.setItem("hsk-chat-cho",JSON.stringify(fight()?{...spots(),fight:{...spot(),...o}}:{...spots(),...o}));}catch(_){}};
const F=document.createElement("div");F.id="zlFloat";F.innerHTML='<button type="button" id="zlBall" aria-label="Tin nhắn" title="Tin nhắn">'+I.talk+'<em class="zl-n" hidden></em></button><div id="zlWin" role="dialog" aria-label="Tin nhắn" hidden>'+["n","s","e","w","ne","nw","se","sw"].map(d=>'<i data-d="'+d+'" title="Kéo để đổi kích thước"></i>').join("")+'</div>';
/* the button's place in a match: at the edge of the picture, above "Bỏ cuộc" where that stands, below the frame where cards fill the picture */
function free(ask,bs){
 const arena=$("#hpDuel").getBoundingClientRect(),q=$("#hpDuel .hp-quit")?.getBoundingClientRect(),y=ask-bs-22;
 if(!wide()&&$("#hpDuel.vs-lat")&&innerHeight-arena.bottom>=bs)return innerHeight-bs-8;
 return q&&q.right>innerWidth-14-bs&&q.bottom>y?q.top-bs-10:y;
}
function place(){
 const ball=$("#zlBall",F),win=$("#zlWin",F),p=spot(),vw=innerWidth,vh=innerHeight,bs=ball.offsetWidth||56,low=wide()?20:(document.querySelector(".mobilenav")?.offsetHeight||64)+14;
 const box=fight(),ask=box?Math.max(320,Math.min(vh,box.getBoundingClientRect().top)):0; // in a match everything sits over the picture, never over the answers
 F.hidden=on();F.classList.toggle("is-exam",quietPage());ball.hidden=Z.open;
 const by=Math.max(70,Math.min(ask?vh-bs-8:vh-bs-low,p.by==null?ask?free(ask,bs):vh-bs-low:p.by*vh));ball.style.top=by+"px";ball.style.left=(p.left?14:vw-bs-14)+"px";
 win.hidden=!Z.open;
 if(Z.open){
  if(wide()){const w=Math.max(330,Math.min(vw-24,p.w||(ask?360:400))),h=Math.max(ask?300:380,Math.min(vh-24,p.h||(ask?ask-24:600))),x=Math.max(12,Math.min(vw-w-12,p.x==null?vw-w-20:p.x*vw)),y=Math.max(12,Math.min(vh-h-12,p.y==null?ask?12:vh-h-20:p.y*vh));win.style.cssText="left:"+x+"px;top:"+y+"px;width:"+w+"px;height:"+h+"px";}
  else if(ask){const v=window.visualViewport;win.style.cssText="left:0;width:100%;top:"+(v?v.offsetTop:0)+"px;height:"+Math.min(ask,v?v.height:vh)+"px";}
  else{const v=window.visualViewport,full=v?v.height:vh,h=Math.max(300,Math.min(full,(p.mh||.86)*full));win.style.cssText="left:0;width:100%;height:"+h+"px;top:"+((v?v.offsetTop:0)+full-h)+"px";}
 }
 const t=$("#zlToast");if(t){t.style.top="";t.style.bottom=(Z.open&&!wide()?vh-120:vh-by+10)+"px";t.dataset.left=p.left?"1":"";t.style.right="";if(on()||Z.open&&wide())t.style.bottom="20px";if(Z.open&&wide()){const l=win.offsetLeft;if(l>340){t.dataset.left="";t.style.right=vw-l+12+"px";}else t.dataset.left=l+win.offsetWidth+340<vw?"":"1";}}
}
function house(){ // the messenger goes where it can be seen
 if(!F.isConnected)document.body.append(F);const slot=on()&&$("#zlPage"),to=slot||$("#zlWin",F);if(slot)Z.open=false;
 if(Z.el.parentNode!==to){const l=$("#chList",Z.el);to.append(Z.el);l.scrollTop=l.scrollHeight;}
 if(Z.match&&HP.A.urlPage()!=="games"){Z.match=null;Z.mun=0;if(Z.r[0]==="m"){Z.r="";Z.at="list";}}
 place();badge();
}
function drag(el,move,done){el.addEventListener("pointerdown",e=>{
 const go=move(e);if(!go)return;let far=false;const page=document.documentElement;page.style.userSelect="none";const sx=e.clientX,sy=e.clientY,mv=v=>{if(!far&&Math.hypot(v.clientX-sx,v.clientY-sy)<6)return;far=true;v.preventDefault();go(v.clientX-sx,v.clientY-sy,v);},up=()=>{page.style.userSelect="";removeEventListener("pointermove",mv);removeEventListener("pointerup",up);removeEventListener("pointercancel",up);if(far){el.dataset.far="1";setTimeout(()=>delete el.dataset.far,60);}done?.(far);};
 addEventListener("pointermove",mv);addEventListener("pointerup",up);addEventListener("pointercancel",up);});}
{
 const ball=$("#zlBall",F),win=$("#zlWin",F);
 drag(ball,()=>{const r=ball.getBoundingClientRect();return (dx,dy)=>{ball.style.left=r.left+dx+"px";ball.style.top=r.top+dy+"px";};},far=>{if(far){const r=ball.getBoundingClientRect();keepSpot({left:r.left+r.width/2<innerWidth/2,by:r.top/innerHeight});place();}});
 ball.addEventListener("click",()=>{if(!ball.dataset.far)openWin();});
 win.querySelectorAll("i[data-d]").forEach(h=>drag(h,()=>{const r=win.getBoundingClientRect(),d=h.dataset.d;return (dx,dy)=>{
  if(!wide()){keepSpot({mh:Math.max(.4,Math.min(1,(r.height-dy)/(window.visualViewport?.height||innerHeight)))});place();return;}
  let {left:x,top:y,width:w,height:t}=r;if(d.includes("e"))w=Math.min(innerWidth-12-x,w+dx);if(d.includes("s"))t=Math.min(innerHeight-12-y,t+dy);if(d.includes("w")){const n=Math.max(330,Math.min(r.right-12,w-dx));x=r.right-n;w=n;}if(d.includes("n")){const n=Math.max(380,Math.min(r.bottom-12,t-dy));y=r.bottom-n;t=n;}
  keepSpot({x:x/innerWidth,y:y/innerHeight,w:Math.max(330,w),h:Math.max(380,t)});place();};}));
 drag(Z.el,e=>{if(!Z.open||!wide()||!e.target.closest(".zl-top,.zl-head")||e.target.closest(".zl-b"))return null;const r=win.getBoundingClientRect();return (dx,dy)=>{keepSpot({x:(r.left+dx)/innerWidth,y:(r.top+dy)/innerHeight});place();};});
 // a drag that started on a button is not a press
 Z.el.addEventListener("click",e=>{if(Z.el.dataset.far&&e.target.closest(".zl-top,.zl-head")){e.preventDefault();e.stopPropagation();}},true);
 win.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("dialog[open]")){e.stopPropagation();shut();}});
}
function openWin(){Z.open=true;Z.act=Date.now();if(Z.match&&!Z.match.met){Z.match.met=true;pickRoom(Z.match.r);}house();paint(true);Bell.join();void pull();if(wide())($("#chText",Z.el)||$("#zlFind",Z.el))?.focus({preventScroll:true});}
function shut(){Z.open=false;house();Bell.join();$("#zlBall",F).focus({preventScroll:true});plan();}
function pickRoom(r){Z.r=r;Z.at="conv";Z.re=null;Z.menu=0;Z.err="";Z.typ="";Z.fresh=false;const b=Z.box.get(r);if(b)b.full=false;const x=room(r);if(x)x.un=0;if(r===Z.match?.r)Z.mun=0;}
function openRoom(r){Z.tab="talk";if(!on()&&!Z.open){Z.open=true;house();}pickRoom(r);paint(true);down();Bell.join();void pull();$("#zlToast")?.querySelectorAll('[data-r="'+r+'"]').forEach(e=>e.remove());if(wide())$("#chText",Z.el)?.focus({preventScroll:true});}

/* ---------- actions ---------- */
const doing=async(a,x,then)=>{Z.act=Date.now();try{const v=await call(a,x);then?.(v);return v;}catch(e){const t=why(e);if($("#chErr",Z.el)&&Z.at!=="list")fail(t);else alert(t);}};
acts.zlOpen=el=>openRoom(el.dataset.r);
acts.zlBack=()=>{Z.at="list";Z.r="";paint();Bell.join();plan();};
acts.zlInfo=()=>{if(Z.el.offsetWidth>=1080)Z.side=Z.side===false;else Z.at=Z.at==="info"?"conv":"info";paint();};
acts.zlShut=shut;acts.zlBig=()=>{Z.open=false;HP.A.go("chat");};
acts.zlTab=el=>{if(!on()&&!Z.open){Z.open=true;house();}Z.tab=el.dataset.k;Z.find="";Z.found=null;$("#zlFind",Z.el).value="";if(Z.el.offsetWidth<700){Z.at="list";Z.r="";}
 if(Z.tab==="note"){Z.nw=Z.nt;const n=Math.max(0,...Z.notes.map(x=>x.i));if(n>Z.nt){Z.nt=n;void pull({nt:n});}}paint();};
acts.zlDm=async el=>{const u=el.dataset.u;el.closest("dialog")?.close();try{const {r}=await api("dm",{u});if(!room(r))await call("sync");openRoom(r);}catch(e){alert(why(e));}};
const answer=a=>el=>{const u=el.dataset.u;if(el.dataset.ask&&!confirm("Hủy kết bạn với "+who(u).name+"? Hai bạn sẽ không nhắn riêng được nữa."))return;
 if(!nick()){el.closest("dialog")?.close();openWin();return;}el.disabled=true;return doing(a,{u},()=>{document.querySelectorAll('[data-rel="'+u+'"]').forEach(e=>{e.innerHTML=relTools(u);});if($("#chDlg")?.open)$("#chDlg").close();}).then(()=>{el.disabled=false;});};
acts.zlAdd=answer("add");acts.zlYes=answer("yes");acts.zlNo=answer("no");
acts.zlBlock=el=>{const u=el.dataset.u,on=!Z.block.includes(u);if(on&&!confirm("Chặn "+who(u).name+"? Người này không nhắn và không mời kết bạn với bạn được."))return;$("#chDlg")?.close();void doing("block",{u,on:on?1:0});};
acts.zlSet=el=>{const k=el.dataset.k;void doing("set",{r:Z.r,[k]:room(Z.r)[k]?0:1});};
acts.zlWipe=()=>{if(!confirm("Xóa toàn bộ tin nhắn trong cuộc trò chuyện này ở phía bạn? Bạn không lấy lại được, còn người kia vẫn thấy."))return;const r=Z.r;void doing("set",{r,wipe:1},()=>{Z.box.delete(r);void pull();paint(true);});};
acts.zlLeave=()=>{if(!confirm("Rời nhóm "+roomName(Z.r)+"?"))return;const r=Z.r;void doing("leave",{r},()=>{Z.box.delete(r);Z.r="";Z.at="list";paint();});};
acts.zlKick=el=>{if(confirm("Mời "+who(el.dataset.u).name+" ra khỏi nhóm?"))void doing("gkick",{r:Z.r,u:el.dataset.u});};
acts.zlName=()=>{const n=prompt("Tên mới của nhóm:",room(Z.r).n);if(n?.trim())void doing("gset",{r:Z.r,n});};
acts.zlCode=el=>{const t="Kết bạn với mình trên HSK HeZi: "+location.origin+"/#chat?add="+C.me+" (mã "+code()+")";(navigator.clipboard?.writeText(t)||Promise.reject()).then(()=>{el.textContent="Đã sao chép";}).catch(()=>prompt("Sao chép lời mời:",t));};
acts.zlPhoto=el=>dialog("zlView",'<img src="/api/pic?i='+esc(el.dataset.p)+'" alt="Ảnh trong cuộc trò chuyện"><div class="pf-act">'+btn("Đóng","dlgClose","","secondary")+'</div>');
acts.zlOld=async el=>{const r=Z.r,b=box(r);el.disabled=true;try{const v=await api("old",{r,i:b.m[0].i});v.p.forEach(p=>P.set(p.u,p));join(b,v);b.more=v.more;Z.keep=true;paintConv();}catch(e){fail(why(e));el.disabled=false;}};
/* choosing friends: for a new group, for an old one, or to invite into a match room */
function choose(title,sub,ready,many,go,out=[]){
 const l=Z.fr.filter(f=>f[1]&&!out.includes(f[0])).map(f=>f[0]),d=dialog("zlPick",'<form class="zl-form" method="dialog"><h2>'+title+'</h2>'+sub+(l.length?'<div class="zl-pickl">'+l.map(u=>'<label class="zl-row"><input type="'+(many?"checkbox":"radio")+'" name="u" value="'+u+'">'+HP.face(who(u))+'<span class="zl-mid"><b>'+esc(who(u).name)+'</b><small>'+ago(u)+'</small></span></label>').join("")+'</div>':'<p class="zl-none">Chưa có bạn bè nào để chọn. Hãy kết bạn trước.</p>')+'<p class="ch-err" role="alert"></p><div class="pf-act">'+(l.length?'<button class="btn">'+ready+'</button>':"")+btn("Đóng","dlgClose","","secondary")+'</div></form>');
 $("form",d).onsubmit=async e=>{e.preventDefault();const u=[...d.querySelectorAll("[name=u]:checked")].map(x=>x.value),say=t=>{$(".ch-err",d).textContent=t;};if(!u.length)return say("Chọn ít nhất một người.");const b=$("button.btn",d);b.disabled=true;try{await go(u,d);d.close();}catch(x){say(x.say||why(x));b.disabled=false;}};
}
acts.zlGroup=()=>choose("Tạo nhóm",'<label class="zl-name">Tên nhóm<input id="zlGname" maxlength="40" autocomplete="off" placeholder="Ví dụ: Lớp HSK 3 tối thứ Năm"></label>',"Tạo nhóm",true,async(u,d)=>{const n=$("#zlGname",d).value.trim();if(!n)throw {say:"Đặt tên cho nhóm."};const v=await call("group",{n,u});openRoom(v.r);});
acts.zlMore=()=>choose("Thêm vào nhóm","","Thêm",true,async u=>{await call("gadd",{r:Z.r,u});},box(Z.r).mem.map(m=>m.u));
acts.hpInvite=el=>choose("Mời bạn vào phòng đấu","","Gửi lời mời",false,async u=>{const {r}=await api("dm",{u:u[0]});await call("say",{...dressed(),r,x:location.origin+"/"+el.dataset.url});el.textContent="Đã gửi lời mời";});
async function send(r,x,extra){
 const w={r,x:x||""};Z.wait.push(w);Z.act=Date.now();paint(true);down();const re=Z.re?.i;Z.re=null;
 try{if(extra)extra=await extra();await call("say",{...dressed(),r,x,re,...extra});Z.wait.splice(Z.wait.indexOf(w),1);fail("");paint(true);}
 catch(e){Z.wait.splice(Z.wait.indexOf(w),1);const t=$("#chText",Z.el);if(x&&Z.r===r&&t&&!t.value){t.value=x;Z.draft[r]=x;grow(t);}else if(x)Z.draft[r]=x;paint(true);if(Z.r===r)fail(why(e));}
}
function submit(){const t=$("#chText",Z.el),x=t.value.trim();if(!x||!Z.r)return;t.value="";delete Z.draft[Z.r];grow(t);void send(Z.r,x);t.focus({preventScroll:true});}
const sendPhoto=f=>send(Z.r,"",async()=>({pic:await X.photo(f)}));
document.addEventListener("submit",e=>{
 if(e.target.id==="chForm"){e.preventDefault();submit();}
 if(e.target.id==="chName"){e.preventDefault();const v=$("#zlNick",Z.el).value.trim();if(!v){$("#zlNick",Z.el).focus();return;}HP.rename(v);void begin();}
});
let looking=0;
Z.el.addEventListener("input",e=>{const t=e.target;Z.act=Date.now();
 if(t.id==="chText"){grow(t);if(t.value)Z.draft[Z.r]=t.value;else delete Z.draft[Z.r];if(Z.err&&!Z.net)fail("");const x=room(Z.r);if(x&&t.value&&Date.now()-typed>2500){typed=Date.now();Bell.send("realtime:"+x.s,"broadcast",{type:"broadcast",event:"t",payload:{u:C.me}});}}
 if(t.id==="zlFind"){Z.find=t.value;Z.found=null;paintList();clearTimeout(looking);const q=t.value.trim();if(q.length>1&&nick())looking=setTimeout(async()=>{try{const v=await api("find",{x:q});v.p.forEach(p=>P.set(p.u,p));if(Z.find.trim()===q){Z.found=v.p.map(p=>p.u);paintList();}}catch(_){Z.found=[];paintList();}},400);}});
Z.el.addEventListener("keydown",e=>{if(e.target.id==="chText"&&e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();submit();}});
Z.el.addEventListener("paste",e=>{const f=[...(e.clipboardData?.files||[])].find(f=>/^image\//.test(f.type));if(f&&e.target.id==="chText"&&/^[dg]/.test(Z.r)){e.preventDefault();void sendPhoto(f);}});
Z.el.addEventListener("change",async e=>{const t=e.target,f=t.files?.[0];
 if(t.id==="zlFile"&&f){t.value="";void sendPhoto(f);}
 if(t.id==="zlGpic"&&f){t.value="";const r=Z.r;X.crop(f,"g",i=>call("gset",{r,pic:i})).catch(x=>fail(why(x)));}
 if(t.id==="zlDing"){prefs().ding=t.checked?1:0;HP.A.save();if(t.checked)ding();}
 if(t.id==="zlTell"){const ok=t.checked&&await window.Notification?.requestPermission?.()==="granted";prefs().tell=ok?1:0;HP.A.save();if(t.checked&&!ok){t.checked=false;alert("Trình duyệt đang chặn thông báo của trang này. Mở cài đặt trang của trình duyệt để cho phép.");}}
});
$("#chList",Z.el).addEventListener("scroll",()=>{Z.act=Date.now();if(atEnd()){Z.fresh=false;$("#chNew",Z.el).hidden=true;}},{passive:true});
$("#chList",Z.el).addEventListener("load",e=>{if(e.target.tagName==="IMG"&&Z.stick)down();},true); // photos open to their full height after the list was drawn
$("#chList",Z.el).addEventListener("scroll",()=>{Z.stick=atEnd();},{passive:true});Z.stick=true;
acts.chDown=down;
acts.chPhrase=el=>{const t=$("#chText",Z.el);t.value=(t.value+el.textContent).slice(0,200);Z.draft[Z.r]=t.value;t.focus();};
acts.chMenu=el=>{const i=+el.dataset.i;Z.menu=Z.menu===i?0:i;const end=atEnd();paintConv(end);$('.ch-dots[data-i="'+i+'"]',Z.el)?.focus({preventScroll:true});};
const msg=el=>box(Z.r).m.find(m=>m.i===+el.dataset.i);
acts.zlRe=el=>{Z.re=msg(el);Z.menu=0;paintConv(atEnd());$("#chText",Z.el)?.focus();};
acts.zlUnre=()=>{Z.re=null;paintConv();};
acts.zlCopy=el=>{const m=msg(el);void navigator.clipboard?.writeText(m.x).then(()=>{el.textContent="Đã sao chép";}).catch(()=>{});};
acts.zlReact=async el=>{const m=msg(el),e=+el.dataset.e,old=m.rx?.[C.me],v=old===e?0:e;m.rx={...m.rx};if(v)m.rx[C.me]=v;else delete m.rx[C.me];Z.menu=0;paintConv(atEnd());try{await api("react",{i:m.i,e:v});}catch(x){if(old)m.rx[C.me]=old;else delete m.rx[C.me];paintConv();fail(why(x));}};
acts.chAt=el=>{const p=who(el.dataset.u),t=$("#chText",Z.el);$("#chDlg")?.close();Z.menu=0;paintConv();if(!t)return;t.value=("@"+p.name+" "+t.value).slice(0,200);Z.draft[Z.r]=t.value;t.focus();};
acts.chDel=async el=>{const m=msg(el);if(!confirm("Thu hồi tin nhắn này? Mọi người sẽ không đọc được nữa."))return;try{await api("del",{i:m.i});m.h=1;m.x="";delete m.rx;Z.menu=0;paintConv(atEnd());}catch(e){fail(why(e));}};
acts.chReport=async el=>{const m=msg(el);try{await api("report",{i:m.i});Z.menu=0;box(Z.r).m=box(Z.r).m.filter(y=>y!==m);paintConv();fail("Đã báo cáo và ẩn tin này với bạn. Đủ ba người báo cáo thì tin bị ẩn với mọi người.");}catch(e){fail(why(e));}};
acts.chMute=el=>{const l=S().mute||(S().mute=[]),u=el.dataset.u;muted(u)?l.splice(l.indexOf(u),1):l.push(u);HP.A.save();Z.menu=0;$("#chDlg")?.close();paintConv();};
acts.zlFlag=async el=>{const u=el.dataset.u;try{await api("flag",{u});el.textContent="Đã báo cáo";el.disabled=true;}catch(e){alert(why(e));}};
acts.chCard=async el=>{
 const u=el.dataset.u;if(!u||u===C.me){HP.A.go("chat?view=me");if(Z.open)shut();return;}
 const show=p=>dialog("chDlg",card(p,'<div class="pf-act">'+relTools(u)+btn("Đóng","dlgClose","","secondary sm")+'</div><div class="pf-act is-low">'+(Z.r===W&&nick()?btn("Nhắc tên","chAt",'data-u="'+u+'"',"secondary sm"):"")+btn(muted(u)?"Hiện lại tin nhắn":"Ẩn tin nhắn","chMute",'data-u="'+u+'"',"secondary sm")+btn(Z.block.includes(u)?"Bỏ chặn":"Chặn","zlBlock",'data-u="'+u+'"',"secondary sm")+(p.look.up||p.bio?btn("Báo cáo hồ sơ","zlFlag",'data-u="'+u+'"',"secondary sm"):"")+'</div>'));
 const d=show(who(u));try{const p=await api("card",{u});P.set(u,p);if(d.open)show(p);}catch(_){}
};

/* ---------- matches ---------- */
/* Called by both match clients with every view of a match: opens the talk between the two players. */
HP.rival=v=>{
 if(!v||v.kind!=="quick"&&v.kind!=="room"||!v.ids?.[1]||v.state!=="play"&&v.state!=="done")return;const r="m:"+v.m;if(Z.match?.r===r)return;
 const i=1-v.me;Z.match={r,u:v.ids[i],name:v.names[i]};Z.mun=0;if(Z.r[0]==="m"){Z.r="";Z.at="list";}house();paint();void pull();setTimeout(place,400); // once the arena is drawn
};
/* under the result of a match */
HP.rivalTools=v=>{setTimeout(place,50);const u=v?.ids?.[1-v.me];return v?.kind!=="quick"&&v?.kind!=="room"||!u?"":'<div class="hp-tools hp-rival">'+btn("Nhắn đối thủ","zlOpen",'data-r="m:'+v.m+'"',"secondary sm")+'<span data-rel="'+u+'">'+(isFriend(u)?"":relTools(u))+'</span></div>';};

/* ---------- the page ---------- */
titles.chat=(t=>()=>view()==="me"?t():null)(()=>["Tùy chỉnh hồ sơ","Chọn hình, khung và danh hiệu. Mọi người thấy hồ sơ này trong tin nhắn, bảng hạng và trận đấu."]);
pages.chat=()=>view()==="me"?X.dressPage():'<div class="panel zl-page" id="zlPage"></div>';
mounts.chat=()=>{
 house();if(!on())return;const add=HP.param("add"),r=HP.param("r");
 if(!Z.r&&Z.el.offsetWidth>=700&&nick())pickRoom(W);paint(true);Bell.join();void pull();
 if(r&&room(r))openRoom(r);if(/^[0-9a-f]{24}$/.test(add||"")&&add!==C.me){history.replaceState(null,"","#chat");void acts.chCard({dataset:{u:add}});}
};
async function begin(){
 if(!nick())return;fresh();if(Z.open||on())if(!Z.r&&Z.el.offsetWidth>=700)pickRoom(W);await X.push();await pull();Bell.start();
}
addEventListener("hashchange",()=>setTimeout(house));addEventListener("resize",()=>{if(F.isConnected)place();});window.visualViewport?.addEventListener("resize",()=>{if(Z.open&&!wide())place();});
addEventListener("online",()=>{Bell.start();void pull();});
let hid=0;document.addEventListener("visibilitychange",()=>{clearTimeout(hid);if(document.hidden){clearTimeout(timer);hid=setTimeout(()=>Bell.stop(),300000);}else{Z.act=Date.now();Bell.start();void pull();}}); // a tab left alone gives its place on the free connection back
addEventListener("pointerdown",()=>{if(!AC)try{AC=new AudioContext();}catch(_){}},{once:true});
/* starts after the page itself is ready */
const boot=()=>{if(!HP.A)return void setTimeout(boot,300);house();paint(true);new MutationObserver(badge).observe($("#app"),{childList:true});void begin();};
if(document.readyState==="complete")setTimeout(boot,600);else addEventListener("load",()=>setTimeout(boot,600));
})();
