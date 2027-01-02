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
 find:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',side:'<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path class="fill" d="M14.5 4.5H18a2.5 2.5 0 0 1 2.5 2.5v10a2.5 2.5 0 0 1-2.5 2.5h-3.5z"/>',edit:'<path d="M4.5 19.5l1-4L16 5l3 3L8.5 18.5zM13.5 7.5l3 3"/>',bell:'<path d="M6 16h12c-1.5-1.5-1.5-3-1.5-6a4.5 4.5 0 0 0-9 0c0 3 0 4.5-1.5 6zM10.5 19h3"/>',
 people:'<circle cx="9" cy="8.5" r="3.3"/><path d="M3 19c.4-3.6 2.6-5.5 6-5.5s5.6 1.9 6 5.5M15.5 5.6a3.2 3.2 0 0 1 0 5.8M17.5 13.9c2 .7 3.2 2.4 3.5 5.1"/>',down:'<path d="m7 10 5 5 5-5"/>',out:'<path d="M14 5H5.5v14H14M10.5 12H20M16.5 8.5 20 12l-3.5 3.5"/>',bin:'<path d="M5 7h14M9.5 7V4.5h5V7M7 7l.8 12.5h8.4L17 7M10.3 10.5v5.5M13.7 10.5v5.5"/>',ban:'<circle cx="12" cy="12" r="8.5"/><path d="m6 6 12 12"/>',
 sticker:'<path d="M20 12.5V7a2.5 2.5 0 0 0-2.5-2.5h-11A2.5 2.5 0 0 0 4 7v10a2.5 2.5 0 0 0 2.5 2.5H13zM13 19.5V15a2.5 2.5 0 0 1 2.5-2.5H20M8.8 9v.1M13.7 9v.1M8.5 12c1 1.3 2.7 1.6 4 .9"/>',words:'<path d="M5 6.5h9M9.5 4v2.5M12.5 6.5c-.8 4-3.5 7-7.5 8.5M7 9.5c1.2 2.3 3 4 5.5 5M12.5 20l4-9.5 4 9.5M14 17h5"/>',copy:'<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>',reply:'<path d="M9.5 6 4.5 11l5 5M4.5 11h9a6 6 0 0 1 6 6v1.5"/>',at:'<circle cx="12" cy="12" r="3.5"/><path d="M15.5 8.5V13c0 1.5.8 2.5 2 2.5s2.5-1.2 2.5-3.5a8 8 0 1 0-3 6.2"/>',flag:'<path d="M6 20.5V4.5c4-2 7 2 12 0v9c-5 2-8-2-12 0"/>',hide:'<path d="M3.5 12S6.5 6.5 12 6.5 20.5 12 20.5 12 17.5 17.5 12 17.5 3.5 12 3.5 12zM4.5 4.5l15 15"/>',undo:'<path d="M4.5 9.5h10a5 5 0 0 1 0 10H8M8 5.5l-4 4 4 4"/>',cam:'<path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13" r="3.2"/>',
 send:'<path d="M4 12 20 4.5 15.5 20l-4-6.5z"/><path d="M11.5 13.5 20 4.5"/>',plus:'<path d="M12 5v14M5 12h14"/>',talk:'<path d="M4 5h16v11.5h-8L7 20.5v-4H4zM8 9.3h8M8 12.6h5"/>',pin:'<path d="M8 4h8l-1 7 3 3H6l3-3zM12 14v6"/>',mute:'<path d="M6 16h12c-1.5-1.5-1.5-3-1.5-6A4.5 4.5 0 0 0 9 6.6M7.5 10c0 3 0 4.5-1.5 6M10.5 19h3M4 4l16 16"/>',
 love:'<path class="a" d="M12 20C5 15.5 3.5 11.5 4.5 8.5 5.7 5 10 4.7 12 8c2-3.3 6.3-3 7.5.5 1 3-.5 7-7.5 11.5z"/>',like:'<path class="b" d="M8 11.5 12 4c2 .3 2.7 1.7 2.2 4l-.4 2H19c1.2 0 1.9 1 1.6 2.2l-1.4 5.6c-.3 1-1 1.7-2.2 1.7H8zM3.5 11.5H8v8H3.5z"/>',
 laugh:'<circle class="c" cx="12" cy="12" r="8.5"/><path d="M7.5 9.8c.7-.9 1.8-.9 2.5 0M14 9.8c.7-.9 1.8-.9 2.5 0"/><path class="d" d="M7.5 13h9c-.4 2.8-2 4.2-4.5 4.2S7.9 15.8 7.5 13z"/>',wow:'<circle class="c" cx="12" cy="12" r="8.5"/><path d="M8.8 9.6v.1M15.2 9.6v.1"/><ellipse class="d" cx="12" cy="14.8" rx="1.8" ry="2.3"/>',sad:'<circle class="c" cx="12" cy="12" r="8.5"/><path d="M8.8 9.8v.1M15.2 9.8v.1M8.5 16.2c1.7-2 5.3-2 7 0"/>'
}).map(([k,d])=>[k,'<svg class="zl-i" viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>'])),RX=[["love","Thương"],["like","Thích"],["laugh","Haha"],["wow","Ngạc nhiên"],["sad","Buồn"]];
/* Stickers: the big thumb, then the pictures of hz-av.webp with a Chinese word. The server knows them by number (STICKERS). New ones go at the end. */
const STICK=[["赞","Hay quá"],["你好","Xin chào",0],["早安","Chào buổi sáng",1],["哈哈","Haha",2],["加油","Cố lên",3],["好的","Được nhé",4],["恭喜","Chúc mừng",5],["厉害","Giỏi quá",6],["没事","Không sao đâu",7],["晚安","Ngủ ngon",8],["对不起","Xin lỗi nhé",9],["想你","Nhớ bạn",10],["谢谢","Cảm ơn",11]];
const sticker=n=>{const [z,v,p]=STICK[n-1]||STICK[0];return p==null?'<span class="zl-like1" role="img" aria-label="Thích">'+I.like+'</span>':'<span class="zl-st"><i style="background-position:'+p%6*20+'% '+(p>5?100:0)+'%"></i><b lang="zh-CN">'+z+'</b><small>'+v+'</small></span>';};
const PHRASES=["你好！","加油！","谢谢！","哈哈","我不懂","再见！","没关系","你在做什么？","一起学习吧！","明天见！"],W="w",HERE=200000;
const Z={tok:"",rooms:[],fr:[],notes:[],block:[],here:[],nt:0,ring:"",box:new Map(),tab:"talk",r:"",at:"list",since:0,off:0,open:false,find:"",found:null,re:null,menu:0,err:"",wait:[],draft:{},match:null,mun:0,typ:"",act:Date.now(),pane:"",tray:"",pins:false,shut:{}};
const wide=()=>innerWidth>900,on=()=>HP.A?.urlPage()==="chat"&&view()==="room",shown=()=>!document.hidden&&(on()||Z.open)&&!!Z.r&&(Z.at!=="list"||cols()>=700);
/* The floating messenger looks like Messenger: a card with the talks and, beside it, a card with the open talk (duo). On a phone it is one sheet, in a match one small window. */
const duo=()=>innerWidth>=740&&!fight(),flo=()=>Z.el.classList.contains("is-float"),two=()=>Z.el.classList.contains("is-duo"),cols=()=>two()?0:Z.el.offsetWidth;
const now=()=>Date.now()+Z.off,prefs=()=>S().chat||(S().chat={}),muted=u=>(S().mute||[]).includes(u),who=u=>P.get(u)||{u,name:"Học viên",look:NOBODY,lv:1,t:0};
const nameOf=u=>u===C.me?"Bạn":who(u).name,rel=u=>Z.fr.find(f=>f[0]===u),isFriend=u=>rel(u)?.[1]===1,room=r=>Z.rooms.find(x=>x.r===r),peer=x=>x.f.find(u=>u!==C.me)||C.me,box=r=>{if(!Z.box.has(r))Z.box.set(r,{m:[],old:new Map(),mem:[],pins:[],more:false,full:false});return Z.box.get(r);};
const put=(q,html)=>{const el=typeof q==="string"?$(q,Z.el):q;if(!el||el._h===html)return false;el._h=html;el.innerHTML=html;return true;};
const icon=(k,act,label,at="")=>'<button type="button" class="zl-b" data-hp="'+act+'" aria-label="'+label+'" title="'+label+'" '+at+'>'+I[k]+'</button>';
const alive=u=>{const t=who(u).t;return t&&now()-t<HERE;},ago=u=>{const m=Math.floor((now()-who(u).t)/60000);return alive(u)?"Đang hoạt động":!who(u).t||m>43200?"Không hoạt động gần đây":m<60?"Hoạt động "+m+" phút trước":m<1440?"Hoạt động "+Math.floor(m/60)+" giờ trước":"Hoạt động "+Math.floor(m/1440)+" ngày trước";};
const dot=u=>alive(u)?'<i class="zl-on" title="Đang hoạt động"></i>':"";
function roomFace(r,cl=""){
 if(r===W)return '<i class="hz-face zl-world '+cl+'" aria-hidden="true"><i class="fp"></i></i>';
 if(r[0]==="m")return '<span class="zl-f">'+HP.face(P.get(Z.match?.u)||{name:Z.match?.name||"Đối thủ",look:NOBODY},cl)+'</span>';
 const x=room(r);if(!x)return HP.face({name:"?"},cl);
 if(x.k==="d")return '<span class="zl-f">'+HP.face(who(peer(x)),cl)+dot(peer(x))+'</span>';
 const l=x.c>4?x.f.slice(0,3):x.f;return x.pic?HP.face({look:{up:x.pic}},cl):'<i class="zl-gf n'+(x.c>4?4:l.length)+' '+cl+'" aria-hidden="true">'+l.map(u=>HP.face({...who(u),look:{...who(u).look,fr:0}},"")).join("")+(x.c>4?'<i class="zl-ct">'+x.c+'</i>':"")+'</i>';
}
const roomName=r=>r===W?"Kênh thế giới":r[0]==="m"?(Z.match?.name||"Đối thủ"):room(r)?.k==="d"?who(peer(room(r))).name:room(r)?.n||"Nhóm";
function sysText(m){
 const [k,...a]=String(m.x).split(" "),rest=a.join(" "),me=nameOf(m.u);
 return k==="friend"?"Hai bạn đã là bạn bè. Gửi lời chào đi!":k==="new"?me+" đã tạo nhóm":k==="add"?me+" đã thêm "+nameOf(rest):k==="kick"?me+" đã mời "+nameOf(rest)+" ra khỏi nhóm":k==="left"?me+" đã rời nhóm":k==="name"?me+" đã đổi tên nhóm thành "+rest:k==="pic"?me+" đã đổi ảnh nhóm":k==="pin"?me+" đã ghim một tin nhắn":"";
}
const gist=m=>m.h?"Tin nhắn đã thu hồi":m.k===2?sysText(m):m.k===1?"Đã gửi một ảnh":m.k===3?(+m.x===1?"Đã thích":"["+(STICK[m.x-1]||STICK[0])[1]+"]"):invite(m.x)?"Lời mời vào phòng đấu":m.x;
const unread=()=>Z.rooms.reduce((n,x)=>n+(x.mute?0:x.un),0)+Z.mun+asks().length+Z.notes.filter(n=>n.i>Z.nt).length,asks=()=>Z.fr.filter(f=>!f[1]&&!f[2]);

/* ---------- asking the server ---------- */
/* The rooms on screen: their news comes with every answer, and they count as read. */
function base(){
 const q=[],want=r=>{const b=box(r);q.push([r,b.full?b.m.at(-1)?.i||0:0]);};
 if(shown()&&Z.r)want(Z.r);if(Z.match&&Z.match.r!==q[0]?.[0])want(Z.match.r);else if(Z.open&&flo()&&!Z.match&&Z.r!==W)want(W); // the world channel brings the people who are here
 return {q,since:Z.since};
}
async function call(a,x={}){const b=base(),v=await api(a,{...b,...x});if(v.q){await meet(v);take(v,b.q);}return v;}
/* the answer brings only people who were active lately: ask for the others once */
async function meet(v){
 const got=new Set(v.p.map(p=>p.u)),l=[...new Set([...v.fr.map(f=>f[0]),...v.notes.map(n=>n.u),...v.rooms.flatMap(x=>x.f),...v.block,...Object.values(v.q).flatMap(q=>q?[...q.m,...q.old,...(q.mem||[]),...(q.pins||[])].map(m=>m.u):[]),...(Z.match?[Z.match.u]:[])])].filter(u=>!got.has(u)&&!P.has(u));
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
  const add=q.m.filter(m=>m.i>last);join(b,q);b.full=true;if(q.mem)b.mem=q.mem;if(q.pins)b.pins=q.pins;
  if(r===Z.match?.r&&add.length&&!(shown()&&Z.r===r)&&from!==null){const l=add.filter(m=>m.u!==C.me&&!m.h);if(b.seenOnce){Z.mun+=l.length;l.slice(-1).forEach(m=>toast(r,m.u,gist(m)));}}b.seenOnce=true;
  if(r===Z.r&&add.some(m=>m.u===C.me))mineNew=true;if(r===Z.r&&add.length&&!low&&!mineNew)Z.fresh=true;if(r===Z.r&&add.some(m=>m.u!==C.me))Z.typ="";
 }
 if(shown()&&Z.r===Z.match?.r)Z.mun=0;
 if(!first){
  for(const x of v.rooms){const o=was.get(x.r);if(x.un&&x.i>(o?.i||0)&&!x.mute&&x.u!==C.me&&!muted(x.u)&&x.ck!==2)toast(x.r,x.u,gist({h:x.ch,k:x.ck,x:x.x,u:x.u}));}
  for(const n of v.notes)if(n.i>noted)toast("",n.u,noteText(n));for(const f of asks())if(!asking.has(f[0]))toast("",f[0],"muốn kết bạn với bạn",true);
 }
 if(first&&spots().gone&&Z.rooms.some(x=>x.un&&!x.mute&&x.ct>spots().gone))wake(true); // someone wrote while the web was closed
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
 if(spots().gone||spots().fight?.gone)wake(true);if(r&&r[0]!=="m")Z.last=r;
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
 faceBall();
 document.querySelectorAll('.sidebar [data-to="chat"]').forEach(nav=>{
  let badge=nav.querySelector("em.zl-n");
  if(!badge&&!n)return;
  if(!badge){badge=document.createElement("em");badge.className="zl-n";nav.append(badge);}
  badge.textContent=t;badge.hidden=!n;
 });
}

/* ---------- drawing ---------- */
const tools=()=>'<span class="zl-win-b">'+icon("big","zlBig","Mở cả trang")+icon("x","zlShut","Thu vào bong bóng")+'</span>';
Z.el=document.createElement("section");Z.el.className="zl";Z.el.setAttribute("aria-label","Tin nhắn");
Z.el.innerHTML='<div class="zl-list"><header class="zl-bar0"><b>Tin nhắn</b>'+icon("find","zlLook","Tìm bạn, nhóm, mã")+tools()+'</header><div class="zl-top"></div><div class="zl-live"></div><div class="zl-tabs" role="tablist"></div><div class="zl-body"></div>'+icon("plus","zlGroup","Tạo nhóm học").replace("zl-b","zl-b zl-plus")+'</div>'
 +'<div class="zl-conv"><header class="zl-head"></header><div class="zl-pins"></div><ol class="ch-list" id="chList" role="log" aria-label="Tin nhắn" tabindex="0"></ol><button type="button" class="btn sm ch-new" id="chNew" data-hp="chDown" hidden>Có tin mới</button><div class="ch-foot"></div></div><div class="zl-info"></div>';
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
const blank=(t,p,x="")=>'<div class="zl-blank"><img src="hsk-hac-bay.webp" alt="" width="118" height="105"><b>'+t+'</b><p>'+p+'</p>'+x+'</div>';
function talks(){return [...(Z.match?[Z.match.r]:[]),W,...Z.rooms.filter(x=>x.k==="g"||x.i||x.r===Z.r).sort((a,b)=>b.pin-a.pin||b.t-a.t).map(x=>x.r)];}
function bodyHtml(){
 const f=fold(Z.find.trim()),hit=t=>fold(t).includes(f);
 if(f){
  const l=talks().filter(r=>hit(roomName(r))),known=Z.fr.filter(x=>x[1]&&hit(who(x[0]).name)&&!l.some(r=>room(r)?.k==="d"&&peer(room(r))===x[0])),more=(Z.found||[]).filter(u=>!isFriend(u));
  return (l.length||known.length?'<h3>Trò chuyện và bạn bè</h3>'+l.map(rowHtml).join("")+known.map(x=>person(x[0],ago(x[0]),relTools(x[0]))).join(""):"")+'<h3>Học viên HSK HeZi</h3>'+(f.length<2?'<p class="zl-none">Gõ ít nhất hai chữ.</p>':!Z.found?'<p class="zl-none">Đang tìm…</p>':more.length?more.map(u=>person(u,"HSK "+(who(u).lv>=7?"7–9":who(u).lv)+", mã "+u.slice(0,8).toUpperCase(),relTools(u))).join(""):'<p class="zl-none">Không thấy ai khác tên này. Hỏi bạn của bạn mã 8 ký tự rồi nhập vào ô tìm.</p>');
 }
 if(Z.tab==="new"){const l=talks().filter(r=>r[0]==="m"?Z.mun:room(r)?.un||r===Z.r&&r!==W);return l.length?l.map(rowHtml).join(""):blank("Đã đọc hết tin nhắn","Tin mới chưa đọc sẽ nằm ở đây.");}
 if(Z.tab==="talk")return talks().map(rowHtml).join("")+(Z.rooms.length?"":flo()?blank("Chưa có cuộc trò chuyện riêng","Tìm bạn học để nhắn tin, hoặc bấm dấu + để tạo nhóm học cùng nhau.",btn("Tìm bạn học","zlLook","","secondary sm")):'<p class="zl-none">Kết bạn để nhắn riêng và lập nhóm. Gõ tên bạn của bạn vào ô tìm ở trên.</p>');
 if(Z.tab==="friend"){
  const a=asks(),sent=Z.fr.filter(x=>!x[1]&&x[2]),l=Z.fr.filter(x=>x[1]).sort((p,q)=>alive(q[0])-alive(p[0])||who(p[0]).name.localeCompare(who(q[0]).name,"vi"));
  return '<div class="zl-code"><span>Mã bạn bè của bạn</span><b>'+code()+'</b>'+btn("Sao chép lời mời","zlCode","","secondary sm")+'</div>'
   +(a.length?'<h3>Lời mời kết bạn ('+a.length+')</h3>'+a.map(x=>person(x[0],"Muốn kết bạn với bạn",relTools(x[0]))).join(""):"")
   +'<h3>Bạn bè ('+l.length+')</h3>'+(l.length?l.map(x=>person(x[0],ago(x[0]),relTools(x[0]))).join(""):'<p class="zl-none">Chưa có bạn bè. Tìm theo tên, hoặc bấm vào hình của ai đó ở Kênh thế giới.</p>')
   +(sent.length?'<h3>Đã gửi lời mời</h3>'+sent.map(x=>person(x[0],"Đang chờ trả lời",relTools(x[0]))).join(""):"")
   +(Z.block.length?'<h3>Đã chặn</h3>'+Z.block.map(u=>person(u,"Không thể nhắn cho bạn",btn("Bỏ chặn","zlBlock",'data-u="'+u+'"',"secondary sm"))).join(""):"");
 }
 const p=prefs();return '<div class="zl-set"><label><input type="checkbox" id="zlDing" '+(p.ding===0?"":"checked")+'> Âm báo tin mới</label><label><input type="checkbox" id="zlShow" '+(spots().gone?"":"checked")+'> Hiện bong bóng chat trên các trang</label><label><input type="checkbox" id="zlTell" '+(p.tell&&window.Notification?.permission==="granted"?"checked":"")+'> Báo trên màn hình khi bạn ở tab khác</label></div>'
  +(asks().length?'<h3>Lời mời kết bạn</h3>'+asks().map(x=>person(x[0],"Muốn kết bạn với bạn",relTools(x[0]))).join(""):"")
  +'<h3>Gần đây</h3>'+(Z.notes.length?Z.notes.map(n=>'<button type="button" class="zl-row'+(n.i>Z.nw?" is-new":"")+'" data-hp="'+(room(n.r)?"zlOpen":"chCard")+'" data-r="'+esc(n.r)+'" data-u="'+n.u+'">'+HP.face(who(n.u))+'<span class="zl-mid"><b>'+esc(who(n.u).name)+'</b><small>'+esc(noteText(n))+'</small></span><span class="zl-end"><time>'+small(n.t)+'</time></span></button>').join(""):'<p class="zl-none">Khi có người đồng ý kết bạn hoặc thêm bạn vào nhóm, bạn sẽ thấy ở đây.</p>');
}
function paintList(){
 if(Z.tab==="new"&&!flo())Z.tab="talk";
 const n=asks().length,k=Z.notes.filter(x=>x.i>Z.nt).length,t=Z.rooms.reduce((s,x)=>s+(x.mute?0:x.un),0)+Z.mun,pill=c=>c?'<em class="zl-n">'+(c>99?"99+":c)+'</em>':"";
 put(".zl-top",'<button type="button" class="zl-me" data-action="nav" data-to="chat?view=me" aria-label="Tùy chỉnh hồ sơ của bạn" title="Tùy chỉnh hồ sơ">'+HP.face(mine())+'</button><label class="zl-find">'+I.find+'<input type="search" id="zlFind" autocomplete="off" maxlength="40" aria-label="Tìm bạn, nhóm hoặc mã bạn bè" placeholder="Tìm bạn, nhóm, mã"></label>'+icon("group","zlGroup","Tạo nhóm"));
 const live=flo()?[...new Set([...Z.fr.filter(f=>f[1]&&alive(f[0])).map(f=>f[0]),...Z.here.filter(u=>P.has(u))])].filter(u=>u!==C.me&&!Z.block.includes(u)):[],n1=live.length;
 put(".zl-live",flo()&&nick()&&HP.A?'<div class="zl-lh"><b>Đang trực tuyến</b><em>'+n1+(Z.here.length>=40?"+":"")+'</em>'+link("Thi đấu","games","sm")+'</div><div class="zl-faces"><button type="button" data-action="nav" data-to="chat?view=me" title="Tùy chỉnh hồ sơ">'+HP.face(mine())+'<span>Bạn</span></button>'+live.map(u=>'<button type="button" data-hp="'+(isFriend(u)?"zlDm":"chCard")+'" data-u="'+u+'" title="'+esc(who(u).name)+'"><span class="zl-f">'+HP.face(who(u))+'<i class="zl-on"></i></span><span>'+esc(who(u).name)+'</span></button>').join("")+'</div>':"");
 put(".zl-tabs",(flo()?[["talk","Tất cả",0],["new","Chưa đọc",t],["friend","Bạn bè",n],["note","Thông báo",k]]:[["talk","Tin nhắn",t],["friend","Bạn bè",n],["note","Thông báo",k]]).map(x=>'<button type="button" role="tab" data-hp="zlTab" data-k="'+x[0]+'" aria-selected="'+(Z.tab===x[0])+'">'+x[1]+pill(x[2])+'</button>').join(""));
 put(".zl-body",nick()?bodyHtml():'<form id="chName" class="zl-hello"><h2>Đặt tên để bắt đầu</h2><p>Bạn bè thấy tên này trong tin nhắn, bảng hạng và trận đấu.</p><input id="zlNick" maxlength="20" autocomplete="nickname" aria-label="Tên của bạn" placeholder="Tên của bạn"><button class="btn">Vào nhắn tin</button></form>');
}
function paintHead(){
 const r=Z.r,x=room(r);if(!r){put(".zl-head","");return;}
 const typ=Z.typ&&nameOf(Z.typ),sub=typ?(x?.k==="g"?esc(typ)+" đang nhập…":"Đang nhập…"):r===W?(Z.here.length?Z.here.length+(Z.here.length>=40?"+":"")+" người đang có mặt":"Ai cũng đọc được kênh này"):r[0]==="m"?"Đối thủ của bạn":x?.k==="d"?ago(peer(x)):(x?.c||0)+" thành viên";
 const k=r===W?"w":r[0];
 put(".zl-head",'<span class="zl-back">'+icon("back","zlBack","Về danh sách")+'</span><button type="button" class="zl-p" data-hp="zlInfo" title="Xem thông tin">'+roomFace(r)+'<span class="zl-mid"><b>'+esc(roomName(r))+'</b><small'+(typ?' class="is-typ"':"")+'>'+(k==="g"&&!typ?I.people:"")+sub+'</small></span></button>'
  +(k==="g"?'<span class="zl-far">'+icon("group","zlMore","Thêm bạn vào nhóm")+'</span>':"")+(k==="m"?"":'<span class="zl-far">'+icon("find","zlSeek","Tìm trong cuộc trò chuyện")+'</span>')+icon("side","zlInfo","Bảng thông tin",'aria-pressed="'+(cols()<1080?Z.at==="info":Z.side!==false)+'"')+(two()?'<span class="zl-win-b">'+icon("x","zlEnd","Đóng cuộc trò chuyện")+'</span>':tools()));
}
/* Links open in a new tab; a link to a match room becomes a button. */
const invite=t=>{const m=String(t).match(/^(?:https?:\/\/[^\s/]+\/)?#games\?play=([a-z]+)&room=(\d{5})$/);return m&&{g:m[1],code:m[2]};};
const GAME={duel:"Song Hạc Tranh Tài",kite:"Thả Hạc",cau:"Hạc Qua Suối",ca:"Cá Chép Vượt Vũ Môn",lat:"Lật Thẻ",tone:"Bắt Thanh"};
const rich=t=>String(t).split(/(https?:\/\/[^\s<>"']+)/g).map((s,i)=>i%2?'<a href="'+esc(s)+'" target="_blank" rel="noopener noreferrer nofollow">'+esc(s)+'</a>':zh(s)).join("").replace(/\n/g,"<br>");
function msgHtml(m,l,at){
 const p=who(m.u),x=l.k,iv=!m.k&&invite(m.x),q=m.re&&(l.byId.get(m.re)||l.old.get(m.re));
 const nm=l.name?'<b class="zl-nm co'+p.look.co+'">'+esc(p.name)+'</b>':"",tm=l.last?'<time>'+clock(m.t)+'</time>':"";let inside=false;
 const main=m.h?'<div class="ch-bub is-gone"><p>Tin nhắn đã thu hồi</p></div>':m.k===3?sticker(+m.x):m.k===1?'<button type="button" class="zl-photo" data-hp="zlPhoto" data-p="'+esc(m.x)+'" aria-label="Xem ảnh"><img src="/api/pic?i='+esc(m.x)+'" alt="Ảnh '+esc(nameOf(m.u))+' đã gửi" loading="lazy"></button>'
  :iv?.g==="den"?"Trò chơi đã ngừng hoạt động":iv?'<div class="zl-iv"><b>'+(GAME[iv.g]||"Trận đấu")+'</b><small>Mời bạn vào phòng '+iv.code+'</small>'+(m.u===C.me?"":link("Vào đấu","games?play="+iv.g+"&room="+iv.code,"sm"))+'</div>':(inside=true,bubble(p.look,nm+(q?'<button type="button" class="zl-q" data-hp="zlGo" data-i="'+q.i+'"><b>'+esc(nameOf(q.u))+'</b>'+esc(gist(q)).slice(0,140)+'</button>':"")+(x==="w"||x==="m"?zh(m.x):rich(m.x))+tm));
 const rx=m.rx&&Object.entries(m.rx),kinds=rx&&[...new Set(rx.map(e=>e[1]))].slice(0,3);
 return (inside?"":nm)+main+(rx?.length?'<button type="button" class="zl-rx" data-hp="chMenu" data-i="'+m.i+'" title="'+esc(rx.map(e=>nameOf(e[0])+": "+RX[e[1]-1]?.[1]).join(", "))+'">'+kinds.map(k=>I[RX[k-1]?.[0]]||"").join("")+(rx.length>1?rx.length:"")+'</button>':m.h||m.u===C.me?"":'<button type="button" class="zl-like" data-hp="zlReact" data-i="'+m.i+'" data-e="2" aria-label="Thích" title="Thích">'+I.like+'</button>')+(inside?"":tm);
}
function listHtml(){
 const r=Z.r,b=box(r),k=r===W?"w":r[0],l=b.m.filter(m=>!(m.h&&(k==="w"||k==="m"))&&!((k==="w"||k==="g")&&muted(m.u))),wait=Z.wait.filter(w=>w.r===r),ctx={k,byId:new Map(b.m.map(m=>[m.i,m])),old:b.old};
 if(!l.length&&!wait.length)return '<li class="ch-none">'+(!b.full?"Đang tải tin nhắn…":k==="m"?"Chúc đối thủ một câu trước khi vào trận.":flo()?blank("Chưa có tin nhắn nào",k==="w"?"Mọi người học HSK HeZi cùng trò chuyện ở đây.":"Gửi lời chào, một nhãn dán, hoặc rủ nhau thi đấu nhé!",btn("Gửi nhãn dán","zlTray",'data-k="st"',"secondary sm")):"Chưa có tin nhắn. Hãy gửi lời chào trước.")+'</li>';
 let day="";const others=b.mem.filter(m=>m.u!==C.me),last=l.at(-1);
 return (b.more?'<li class="zl-more">'+btn("Xem tin cũ hơn","zlOld","","secondary sm")+'</li>':"")+l.map((x,i)=>{
  const d=new Date(x.t).toDateString(),n=new Date(),line=d===day?"":'<li class="zl-day"><span>'+(d===n.toDateString()?"Hôm nay":d===new Date(n-864e5).toDateString()?"Hôm qua":new Date(x.t).toLocaleDateString("vi-VN"))+'</span></li>';day=d;
  if(x.k===2){const pin=x.x.startsWith("pin ")&&+x.x.slice(4),pm=pin&&(ctx.byId.get(pin)||b.pins.find(v=>v.i===pin));return line+'<li class="zl-day is-sys" data-m="'+x.i+'"><span>'+(pin?I.pin+'<b>'+esc(nameOf(x.u))+'</b> đã ghim tin nhắn '+(pm&&!pm.h?'<b>'+esc(gist(pm)).slice(0,60)+'</b> ':"")+'<button type="button" data-hp="zlGo" data-i="'+pin+'">Xem</button>':esc(sysText(x)))+'</span></li>';}
  const p=who(x.u),me=x.u===C.me,q=l[i-1],more=!line&&q&&q.k!==2&&q.u===x.u&&x.t-q.t<180000,seen=me&&x===last&&(k==="d"||k==="g")&&!x.h?others.filter(m=>m.s>=x.i):null;
  const nx=l[i+1],end=!nx||nx.k===2||nx.u!==x.u||nx.t-x.t>=180000||new Date(nx.t).toDateString()!==d,pinned=b.pins.some(v=>v.i===x.i),item=(ic,label,act,at)=>'<button type="button" data-hp="'+act+'" '+(at||'data-i="'+x.i+'"')+'>'+I[ic]+label+'</button>';
  return line+'<li class="ch-msg'+(me?" is-me":"")+(more?" is-more":"")+(end?" is-end":"")+'" data-m="'+x.i+'">'+((flo()?!end:more)?'<span class="ch-gap"></span>':'<button type="button" class="ch-who" data-hp="chCard" data-u="'+x.u+'" aria-label="Hồ sơ của '+esc(p.name)+'">'+HP.face(p,"md")+'</button>')
   +'<div><div class="ch-line"><div class="zl-m">'+msgHtml(x,{...ctx,name:!more&&!me&&k!=="d"&&k!=="m",last:end})+'</div>'+(x.h?"":'<button type="button" class="ch-dots" data-hp="chMenu" data-i="'+x.i+'" aria-expanded="'+(Z.menu===x.i)+'" aria-label="Tùy chọn cho tin nhắn này"><i></i><i></i><i></i></button>')
   +(Z.menu===x.i&&!x.h?'<div class="ch-do"><span class="zl-pick">'+RX.map((e,j)=>'<button type="button" data-hp="zlReact" data-i="'+x.i+'" data-e="'+(j+1)+'" aria-pressed="'+(x.rx?.[C.me]===j+1)+'" aria-label="'+e[1]+'" title="'+e[1]+'">'+I[e[0]]+'</button>').join("")+'</span>'+item("reply","Trả lời","zlRe")+(x.k?"":item("copy","Sao chép","zlCopy"))
     +(k==="d"||k==="g"?item("pin",pinned?"Bỏ ghim":"Ghim tin nhắn","zlPin",'data-i="'+x.i+'" data-on="'+(pinned?"":1)+'"'):"")
     +(me?item("undo","Thu hồi","chDel"):(k==="w"||k==="g"?item("at","Nhắc tên","chAt",'data-u="'+x.u+'"'):"")+item("flag","Báo cáo","chReport")+(k==="w"||k==="g"?item("hide","Ẩn người này","chMute",'data-u="'+x.u+'"'):""))+'</div>':"")+'</div>'
   +(seen?'<div class="zl-seen">'+(k==="d"?(!seen.length?"Đã gửi":flo()?seen.map(m=>'<span title="Đã xem">'+HP.face(who(m.u))+'</span>').join(""):"Đã xem"):seen.length?'<span>Đã xem</span>'+seen.slice(0,6).map(m=>HP.face(who(m.u))).join("")+(seen.length>6?"+"+(seen.length-6):""):"Đã gửi")+'</div>':"")+'</div></li>';}).join("")
  +wait.map(w=>'<li class="ch-msg is-me is-wait"><span class="ch-gap"></span><div><div class="ch-line">'+(w.sk?sticker(w.sk):w.x?bubble(mine().look,rich(w.x)):'<div class="ch-bub"><p>Đang gửi ảnh…</p></div>')+'</div><div class="zl-seen">Đang gửi…</div></div></li>').join("");
}
function footHtml(){
 const r=Z.r,x=room(r),k=r===W?"w":r[0];
 if(k==="d"&&x&&!isFriend(peer(x)))return '<div class="zl-shut"><p>'+(Z.block.includes(peer(x))?"Bạn đã chặn người này.":"Hai bạn chưa là bạn bè nên chưa nhắn tiếp được.")+'</p>'+(Z.block.includes(peer(x))?btn("Bỏ chặn","zlBlock",'data-u="'+peer(x)+'"',"sm"):relTools(peer(x)))+'</div>';
 const own=k==="d"||k==="g",tool=(ic,act,label)=>'<button type="button" class="zl-b" data-hp="'+act+'" aria-label="'+label+'" title="'+label+'">'+I[ic]+'</button>';
 return '<p class="ch-err" id="chErr" role="alert"></p><div id="zlRe"></div><div id="zlAt"></div><div class="zl-bar" role="toolbar" aria-label="Công cụ soạn tin">'+tool("sticker","zlTray","Nhãn dán").replace("<button",'<button data-k="st"')
   +(own?'<label class="zl-b" title="Gửi ảnh">'+I.photo+'<input type="file" id="zlFile" accept="image/*" aria-label="Gửi ảnh"></label>':"")+tool("words","zlTray","Câu tiếng Trung hay dùng").replace("<button",'<button data-k="ph"')+(k==="w"||k==="g"?tool("at","zlAtNow","Nhắc tên"):"")+(own?tool("group",k==="g"?"zlMore":"zlGroup",k==="g"?"Thêm bạn vào nhóm":"Tạo nhóm"):"")
   +(k==="w"?'<small>Ai cũng đọc được kênh này. Đừng gửi mật khẩu hay địa chỉ.</small>':"")+'</div><div id="zlTray"><div></div></div>'
  +'<form id="chForm" class="ch-form"><textarea id="chText" rows="1" maxlength="'+(own?2000:200)+'" enterkeyhint="send" aria-label="Tin nhắn" placeholder="'+esc(flo()?"Nhập tin nhắn…":(k==="g"||k==="w"?"Nhập @, tin nhắn tới ":"Nhập tin nhắn tới ")+(roomName(r).length>17&&!(on()&&wide())?roomName(r).slice(0,14).trim()+"…":roomName(r)))+'"></textarea><button type="button" class="zl-b zl-up" data-hp="zlStick" data-n="1" aria-label="Gửi lượt thích" title="Gửi lượt thích">'+I.like+'</button><button class="btn zl-send" aria-label="Gửi">'+I.send+'</button></form>';
}
/* The panel on the right: about the room, or one of its lists (members, pins, photos, search). */
const photos=r=>{const b=box(r),m=new Map([...(b.pics||[]),...b.m.filter(m=>m.k===1)].map(x=>[x.i,x]));return [...m.values()].filter(x=>!x.h&&x.x).sort((a,c)=>c.i-a.i);};
const pics=l=>'<div class="zl-pics">'+l.map(m=>'<button type="button" data-hp="zlPhoto" data-p="'+esc(m.x)+'" aria-label="Xem ảnh"><img src="/api/pic?i='+esc(m.x)+'" alt="" loading="lazy" decoding="async"></button>').join("")+'</div>';
const PANE={seek:"Tìm trong cuộc trò chuyện",pics:"Ảnh đã gửi",mem:"Thành viên",pin:"Tin nhắn đã ghim"};
const small2=t=>small(t)+(new Date(t).toDateString()===new Date().toDateString()?"":", "+clock(t));
const found=l=>l.map(m=>'<button type="button" class="zl-row" data-hp="zlGo" data-i="'+m.i+'">'+HP.face(who(m.u))+'<span class="zl-mid"><b>'+esc(nameOf(m.u))+'</b><small>'+esc(gist(m))+'</small></span><span class="zl-end"><time>'+small2(m.t)+'</time></span></button>').join("");
function infoHtml(){
 const r=Z.r,x=room(r),k=r===W?"w":r[0],b=box(r),top=(t,pane)=>'<header class="zl-ih"><span class="'+(pane?"":"zl-back")+'">'+icon("back",pane?"zlPane":"zlInfo",pane?"Về thông tin":"Về tin nhắn")+'</span><h2>'+t+'</h2></header>';
 if(Z.pane==="seek")return top(PANE.seek,1)+'<label class="zl-find">'+I.find+'<input type="search" id="zlSeek" autocomplete="off" maxlength="60" aria-label="Tìm trong cuộc trò chuyện" placeholder="Gõ từ cần tìm"></label><div id="zlFound"></div>';
 if(Z.pane==="pics"){const l=photos(r);return top(PANE.pics,1)+(l.length?pics(l):'<p class="zl-none">Chưa có ảnh nào.</p>');}
 if(Z.pane==="pin")return top(PANE.pin,1)+(b.pins.length?found(b.pins):'<p class="zl-none">Chưa ghim tin nào. Bấm ba chấm cạnh một tin nhắn rồi chọn Ghim tin nhắn.</p>');
 if(Z.pane==="mem"&&x)return top(PANE.mem+" ("+x.c+")",1)+'<div class="zl-pad">'+btn("Thêm bạn vào nhóm","zlMore","","sm")+'</div>'+b.mem.map(m=>person(m.u,(m.o?"Trưởng nhóm, ":"")+(m.o?ago(m.u).toLowerCase():ago(m.u)),x.o&&m.u!==C.me?btn("Mời ra","zlKick",'data-u="'+m.u+'"',"secondary sm"):m.u===C.me||isFriend(m.u)?"":relTools(m.u))).join("");
 const sec=(id,t,html)=>'<details class="zl-sec" data-sec="'+id+'"'+(Z.shut[id]?"":" open")+'><summary>'+t+I.down+'</summary><div>'+html+'</div></details>',row=(ic,t,act,at="",cl="")=>'<button type="button" class="zl-line '+cl+'" data-hp="'+act+'" '+at+'>'+I[ic]+'<span>'+t+'</span></button>';
 if(k==="w")return top("Thông tin kênh")+'<div class="zl-ghead">'+roomFace(r,"xl")+'<h2>Kênh thế giới</h2><p>Mọi người học HSK HeZi cùng trò chuyện ở đây.</p></div>'+sec("tool","Công cụ",row("find",PANE.seek,"zlSeek"))+sec("here","Đang có mặt ("+Z.here.length+(Z.here.length>=40?"+":"")+")",Z.here.filter(u=>P.has(u)).map(u=>person(u,esc(X.title(who(u))),u===C.me||isFriend(u)?"":relTools(u))).join("")||'<p class="zl-none">Người vào kênh sẽ hiện ở đây.</p>');
 if(k==="m")return top("Đối thủ")+card(who(Z.match.u),'<div class="pf-act">'+relTools(Z.match.u)+'</div>');
 if(!x)return "";
 const round=(ic,t,act,at="")=>'<button type="button" data-hp="'+act+'" '+at+'><i>'+I[ic]+'</i>'+t+'</button>',u=peer(x),l=photos(r);
 return top(k==="g"?"Thông tin nhóm":"Thông tin hội thoại")
  +(k==="g"?'<div class="zl-ghead"><label class="zl-gpic" title="Đổi ảnh nhóm">'+roomFace(r,"xl")+'<i>'+I.cam+'</i><input type="file" id="zlGpic" accept="image/*" aria-label="Đổi ảnh nhóm"></label><h2>'+esc(x.n)+icon("edit","zlName","Đổi tên nhóm")+'</h2></div>':card(who(u)))
  +'<div class="zl-round">'+round(x.mute?"mute":"bell",x.mute?"Bật thông báo":"Tắt thông báo","zlSet",'data-k="mute" aria-pressed="'+!!x.mute+'"')+round("pin",x.pin?"Bỏ ghim hội thoại":"Ghim hội thoại","zlSet",'data-k="pin" aria-pressed="'+!!x.pin+'"')+(k==="g"?round("group","Thêm thành viên","zlMore"):round("group","Tạo nhóm","zlGroup"))+round("find","Tìm tin nhắn","zlSeek")+'</div>'
  +(k==="g"?sec("mem","Thành viên nhóm",row("people",x.c+" thành viên","zlPane",'data-k="mem"')):"")
  +sec("pin",k==="g"?"Bảng tin nhóm":"Bảng tin",row("pin","Tin nhắn đã ghim"+(b.pins.length?" ("+b.pins.length+")":""),"zlPane",'data-k="pin"'))
  +sec("pics","Ảnh",l.length?pics(l.slice(0,8))+(l.length>8?btn("Xem tất cả","zlPane",'data-k="pics"',"secondary sm zl-wide"):""):'<p class="zl-none">Ảnh gửi trong cuộc trò chuyện sẽ hiện ở đây.</p>')
  +sec("set","Thiết lập",row("bin","Xóa cuộc trò chuyện ở phía tôi","zlWipe","","is-red")+(k==="g"?row("out","Rời nhóm","zlLeave","","is-red"):(isFriend(u)?row("out","Hủy kết bạn","zlNo",'data-u="'+u+'" data-ask="1"',"is-red"):"")+row("ban",Z.block.includes(u)?"Bỏ chặn":"Chặn người này","zlBlock",'data-u="'+u+'"',"is-red")));
}
/* the photos of a room come from the server once, when the panel is first seen */
async function album(){const r=Z.r,b=box(r);if(!/^[dg]:/.test(r)||b.pics||!(Z.at==="info"||cols()>=1080&&Z.side!==false))return;b.pics=[];try{b.pics=(await api("pics",{r})).m.map(m=>({...m,k:1}));if(Z.r===r)put(".zl-info",infoHtml());}catch(_){b.pics=null;}}
function pinsHtml(){
 const l=box(Z.r).pins;if(!l.length||Z.r===W)return "";const row=(m,x)=>'<div class="zl-pin"><button type="button" class="zl-p" data-hp="zlGo" data-i="'+m.i+'">'+I.talk+'<span class="zl-mid"><b>Tin nhắn</b><small>'+esc(nameOf(m.u))+": "+esc(gist(m))+'</small></span></button>'+x+'</div>';
 return Z.pins?'<div class="zl-pinh"><b>Danh sách ghim ('+l.length+')</b><button type="button" data-hp="zlPins">Thu gọn'+I.down+'</button></div>'+l.map(m=>row(m,btn("Bỏ ghim","zlPin",'data-i="'+m.i+'"',"secondary sm"))).join(""):row(l[0],'<button type="button" class="zl-pinm" data-hp="zlPins" aria-label="Mở danh sách ghim">'+(l.length>1?"+"+(l.length-1)+" ghim":"Xem")+I.down+'</button>');
}
const atEnd=()=>{const l=$("#chList",Z.el);return !l||l.scrollHeight-l.scrollTop-l.clientHeight<90;},down=()=>{const l=$("#chList",Z.el);if(l)l.scrollTop=l.scrollHeight;const n=$("#chNew",Z.el);if(n)n.hidden=true;Z.fresh=false;};
function paintConv(end){
 const l=$("#chList",Z.el);paintHead();
 if(!Z.r){put(l,'<li class="ch-none zl-hint">'+(nick()?"Chọn một cuộc trò chuyện để bắt đầu.":"Đặt tên của bạn ở khung bên cạnh để vào nhắn tin.")+'</li>');const f=$(".ch-foot",Z.el);put(f,"");f._k="";put(".zl-pins","");put(".zl-info","");return;}
 const top=l.scrollTop,had=l.scrollHeight;
 put(".zl-pins",pinsHtml());
 if(put(l,listHtml())){if(end)down();else l.scrollTop=Z.keep?top+l.scrollHeight-had:top;arrive(l);menuSide(l);}
 Z.keep=false;const n=$("#chNew",Z.el);n.hidden=!Z.fresh;
 const foot=$(".ch-foot",Z.el),key=Z.r+footHtml();if(foot._k!==key){foot._k=key;foot._h="";put(foot,footHtml());const t=$("#chText",Z.el);if(t){t.value=Z.draft[Z.r]||"";grow(t);}Z.tray="";}tray();
 put("#zlRe",Z.re?'<div class="zl-reply"><span><b>Trả lời '+esc(nameOf(Z.re.u))+'</b>'+esc(gist(Z.re)).slice(0,120)+'</span>'+icon("x","zlUnre","Bỏ trả lời")+'</div>':"");fail(Z.err);
 put(".zl-info",infoHtml());void album();
}
/* a message that has just come in rises into its place; the ones already read do not move */
let lastI=0,lastR="";
function arrive(l){
 const max=box(Z.r).m.at(-1)?.i||0,from=lastR===Z.r?lastI:max;lastR=Z.r;lastI=max;if(calm.matches||document.hidden)return;
 l.querySelectorAll(".ch-msg:not(.is-me)").forEach(e=>{if(+e.dataset.m>from)e.animate([{opacity:0,transform:"translateY(14px) scale(.96)"},{}],{duration:260,easing:OUT});});
 l.querySelectorAll(".is-wait").forEach(e=>{if(!Z.waited){e.animate([{opacity:0,transform:"translateY(18px)"},{}],{duration:220,easing:OUT});}});Z.waited=!!l.querySelector(".is-wait");
}
/* the menu of a message opens on the side with more room */
function menuSide(l){const m=$(".ch-do",l);if(!m)return;const a=m.parentNode.getBoundingClientRect(),b=l.getBoundingClientRect();m.classList.toggle("is-up",a.top-b.top>b.bottom-a.bottom);const w=m.offsetWidth,h=m.offsetHeight,me=m.closest(".is-me"),up=m.classList.contains("is-up"),q={left:me?a.right-w:a.left,right:me?a.right:a.left+w,top:up?a.top-8-h:a.bottom+8,bottom:up?a.top-8:a.bottom+8+h},x=q.left<b.left+4?b.left+4-q.left:q.right>b.right-8?b.right-8-q.right:0,y=q.top<b.top+6?b.top+6-q.top:q.bottom>b.bottom-6?b.bottom-6-q.bottom:0;if(x||y)m.style.translate=x+"px "+y+"px";}
function tray(){
 const el=$("#zlTray",Z.el);if(!el)return;if(Z.tray)put(el.firstChild,Z.tray==="st"?'<div class="zl-sts">'+STICK.slice(1).map((x,i)=>'<button type="button" data-hp="zlStick" data-n="'+(i+2)+'">'+sticker(i+2)+'</button>').join("")+'</div>':'<div class="ch-chips">'+PHRASES.map(t=>'<button type="button" data-hp="chPhrase" lang="zh-CN">'+t+'</button>').join("")+'</div>');
 el.classList.toggle("is-on",!!Z.tray);el.inert=!Z.tray;Z.el.querySelectorAll('[data-hp=zlTray]').forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===Z.tray));
}
function paint(end){Z.el.dataset.at=Z.at;Z.el.dataset.side=Z.side===false?"0":"1";if(Z.open&&two())place();paintList();paintConv(end);badge();}
function fail(t){Z.err=t||"";const el=$("#chErr",Z.el);if(el)el.textContent=Z.err;}
const grow=t=>{t.style.height="auto";t.style.height=Math.min(140,t.scrollHeight+2)+"px";t.form?.classList.toggle("has-text",!!t.value.trim());};

/* ---------- motion ---------- */
/* Only position, size by scale, and opacity move, so that the graphics chip does the work; springs are worked out once into linear(). */
const calm=matchMedia("(prefers-reduced-motion: reduce)"),OUT="cubic-bezier(.22,.8,.25,1)",GLIDE="cubic-bezier(.32,.72,0,1)",LIN=window.CSS?.supports("transition-timing-function","linear(0,1)");
/* A spring from 0 to 1 that starts with speed v (per second). */
function spring(v=0,k=260,z=.78){
 const w=Math.sqrt(k),d=w*Math.sqrt(1-z*z),T=Math.min(.9,5/(z*w));if(!LIN)return {duration:380,easing:"cubic-bezier(.2,.9,.3,1.1)"};
 return {duration:T*1000,easing:"linear("+Array.from({length:33},(_,i)=>{const t=T*i/32;return i===32?1:(1-Math.exp(-z*w*t)*(Math.cos(d*t)+(z*w-v)/d*Math.sin(d*t))).toFixed(4);}).join()+")"};
}

/* ---------- where it sits ---------- */
/* The round button and the window keep their place and size on this device. gone: the time the learner threw the button away. */
const fight=()=>$("#hpDuel.hp-live #hpBox"),spots=()=>{try{return JSON.parse(localStorage.getItem("hsk-chat-cho")||"{}");}catch(_){return {};}},spot=()=>fight()?spots().fight||{}:spots(),store=o=>{try{localStorage.setItem("hsk-chat-cho",JSON.stringify(o));}catch(_){}},keepSpot=o=>store(fight()?{...spots(),fight:{...spot(),...o}}:{...spots(),...o});
const F=document.createElement("div");F.id="zlFloat";F.innerHTML='<div id="zlDrop" aria-hidden="true"><i>'+I.x+'</i><span>Thả vào đây để ẩn</span></div><button type="button" id="zlBall" aria-label="Tin nhắn" title="Tin nhắn"><span class="zl-bf"></span><em class="zl-n" hidden></em></button><div id="zlWin" role="dialog" aria-label="Tin nhắn" hidden>'+["n","s","e","w","ne","nw","se","sw"].map(d=>'<i data-d="'+d+'" title="Kéo để đổi kích thước"></i>').join("")+'</div>';
/* the button's place in a match: at the edge of the picture, above "Bỏ cuộc" where that stands, below the frame where cards fill the picture */
function free(ask,bs){
 const arena=$("#hpDuel").getBoundingClientRect(),q=$("#hpDuel .hp-quit")?.getBoundingClientRect(),y=ask-bs-22;
 if(!wide()&&$("#hpDuel.vs-lat")&&innerHeight-arena.bottom>=bs)return innerHeight-bs-8;
 return q&&q.right>innerWidth-14-bs&&q.bottom>y?q.top-bs-10:y;
}
/* The button wears the face of the newest talk, with that person's own frame, or the picture of the group. */
const head=()=>{if(Z.match&&fight())return Z.match.r;const l=Z.rooms.filter(x=>x.i),n=l.filter(x=>x.un&&!x.mute);return (n.length?n:l).sort((a,b)=>b.ct-a.ct)[0]?.r||"";};
function faceBall(){const r=head(),b=$("#zlBall",F),q=$(".zl-bf",b),old=q._h;b.classList.toggle("is-face",!!r);if(put(q,r?roomFace(r):I.talk)&&old&&!b.hidden&&!calm.matches)q.animate([{transform:"scale(.7)",opacity:.3},{transform:"none",opacity:1}],spring(0,340,.6));}
const Ball={x:0,y:0,to(x,y,how){
 const b=$("#zlBall",F),was=this.a&&this.a.playState==="running"?new DOMMatrix(getComputedStyle(b).transform):null,x0=was?was.e:this.x,y0=was?was.f:this.y;this.a?.cancel();this.a=null;this.x=x;this.y=y;b.style.transform="translate3d("+x+"px,"+y+"px,0)";
 if(how&&!calm.matches&&(x0!==x||y0!==y))this.a=b.animate([{transform:"translate3d("+x0+"px,"+y0+"px,0)"},{transform:"translate3d("+x+"px,"+y+"px,0)"}],how);}};
/* shows the button again, or hides it for good until someone writes */
function wake(yes){const o=spots();if(yes){delete o.gone;if(o.fight)delete o.fight.gone;}else o.gone=Date.now();store(o);const b=$("#zlBall",F),was=b.hidden;place();if(yes&&was&&!b.hidden&&!calm.matches)$(".zl-bf",b).animate([{transform:"scale(0)"},{transform:"none"}],spring(0,240,.55));}
function place(how){
 const ball=$("#zlBall",F),win=$("#zlWin",F),p=spot(),vw=innerWidth,vh=innerHeight,bs=ball.offsetWidth||(wide()?58:54),low=wide()?20:(document.querySelector(".mobilenav")?.offsetHeight||64)+14;
 const box=fight(),ask=box?Math.max(320,Math.min(vh,box.getBoundingClientRect().top)):0; // in a match everything sits over the picture, never over the answers
 F.hidden=on();F.classList.toggle("is-exam",quietPage());ball.hidden=!!p.gone||Z.open&&!Z.fly;
 // it stays wherever the learner put it; the place is kept as a share of the screen
 const by=p.by==null?ask?free(ask,bs):vh-bs-low:Math.max(0,Math.min(1,p.by))*(vh-bs),bx=p.bx==null?p.left?14:vw-bs-14:Math.max(0,Math.min(1,p.bx))*(vw-bs),west=bx+bs/2<vw/2;if(!Ball.held)Ball.to(bx,by,how);
 win.hidden=!Z.open&&!Z.fly;
 const inWin=Z.el.parentNode===win,cl=Z.el.classList,d2=inWin&&duo(),turn=inWin!==flo()||d2!==two();if(turn){if(d2&&!two()&&Z.open&&Z.r)Z.solo=true;cl.toggle("is-float",inWin);cl.toggle("is-duo",d2);win.classList.toggle("is-duo",d2);Z.flank="";setTimeout(()=>paint(atEnd()));}
 if(Z.open){
  if(d2){
   const pair=!!Z.r&&Z.at!=="list"&&!Z.solo,had=Z.flank,w=Math.max(320,Math.min(560,(vw-40)/2,p.lw||372)),h=Math.max(380,Math.min(vh-24,p.lh||640)),y=Math.max(12,Math.min(vh-h-12,p.ly==null?by+bs/2<vh/2?by:by+bs-h:p.ly*vh));let x=Math.max(12,Math.min(vw-w-12,p.lx==null?west?bx:bx+bs-w:p.lx*vw));
   if(!pair)Z.flank="";else if(!had)Z.flank=x+w/2>vw/2?"l":"r";if(Z.flank==="l")x=Math.max(x,w+28);if(Z.flank==="r")x=Math.min(x,vw-w*2-28);
   Z.el.dataset.flank=Z.flank;cl.toggle("is-solo",!!Z.r&&Z.solo);Z.lx=x;win.style.cssText="left:"+(Z.flank==="l"?x-w-16:x)+"px;top:"+y+"px;width:"+(pair?w*2+16:w)+"px;height:"+h+"px";
   if(pair&&!had&&!Z.fly&&!turn&&!calm.matches)$(".zl-conv",Z.el).animate([{opacity:0,transform:"translate("+(Z.flank==="l"?26:-26)+"px,18px) scale(.94)"},{opacity:1,transform:"none"}],spring(0,300,.86));
  }
  else if(wide()){const w=Math.max(330,Math.min(vw-24,p.w||(ask?360:400))),h=Math.max(ask?300:380,Math.min(vh-24,p.h||(ask?ask-24:620))),x=Math.max(12,Math.min(vw-w-12,p.x==null?ask?vw-w-20:west?bx:bx+bs-w:p.x*vw)),y=Math.max(12,Math.min(vh-h-12,p.y==null?ask?12:by+bs/2<vh/2?by:by+bs-h:p.y*vh));win.style.cssText="left:"+x+"px;top:"+y+"px;width:"+w+"px;height:"+h+"px";}
  else if(ask){const v=window.visualViewport;win.style.cssText="left:0;width:100%;top:"+(v?v.offsetTop:0)+"px;height:"+Math.min(ask,v?v.height:vh)+"px";}
  else{const v=window.visualViewport,full=v?v.height:vh,h=Math.max(300,Math.min(full,(p.mh||.86)*full));win.style.cssText="left:0;width:100%;height:"+h+"px;top:"+((v?v.offsetTop:0)+full-h)+"px";}
 }
 const t=$("#zlToast");if(t){t.style.top="";t.style.bottom=(Z.open&&!wide()?vh-120:p.gone?low:vh-by+10)+"px";t.dataset.left=west?"1":"";const tx=Math.max(14,Math.min(vw-t.offsetWidth-14,west?bx:vw-bx-bs))+"px";t.style.left=west?tx:"";t.style.right=west?"":tx;if(!Z.open&&!p.gone&&by<250){t.style.bottom="auto";t.style.top=by+bs+12+"px";}if(on()||Z.open){t.style.left=t.style.right="";}if(on()||Z.open&&wide()){t.style.top="";t.style.bottom="20px";}if(Z.open&&wide()){const l=win.offsetLeft;if(l>340){t.dataset.left="";t.style.right=vw-l+12+"px";}else t.dataset.left=l+win.offsetWidth+340<vw?"":"1";}}
}
/* The window pours out of the button and back into it, like a window into the Dock: the end near the button narrows first, then the rest follows.
   A second press on the way turns it round. fly(true) opens, fly(false) closes, fly(null) stops at once. */
function fly(open){
 const win=$("#zlWin",F),ball=$("#zlBall",F);
 if(open===null){Z.fly?.cancel();Z.fly=null;place();return;}
 if(Z.fly){Z.fly.reverse();win.inert=!open;ball.getAnimations().forEach(a=>a.id==="fade"&&a.reverse());return;}
 const done=()=>{Z.fly=null;win.style.willChange="";win.inert=false;place();delete Z.el.dataset.quiet;};
 if(calm.matches||document.hidden){done();return;}
 win.hidden=false;const X=win.offsetLeft,Y=win.offsetTop,w=win.offsetWidth,h=win.offsetHeight,bs=ball.offsetWidth||56,bx=Ball.x+bs/2,by=Ball.y+bs/2,frames=[],N=spot().gone||bx<X-20||bx>X+w+20?0:18,ROWS=12,smooth=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t,cut=t=>Math.max(0,Math.min(1,t));
 if(!N){const s=.12;frames.push({transform:"none",opacity:1},{opacity:1,offset:.82},{transform:"translate("+(bx-X-w/2)+"px,"+(by-Y-h/2)+"px) scale("+s+")",opacity:0});}
 else{
  // d: distance from the far edge of the window towards the button
  const dir=by>Y+h/2?1:-1,edge=dir>0?Y:Y+h,D=Math.max(60,Math.abs(by-edge)),lx=Math.max(0,Math.min(w,bx-X)),r=bs/2-4;
  for(let i=0;i<=N;i++){
   const p=i/N,a=smooth(cut(p/.5)),b=smooth(cut((p-.22)/.78)),sx=mix(1,.34,b),sy=mix(1,.5,b),go=b*D,end=D+Math.max(0,h-D)*(1-a),tx=lx*(1-sx),ty=dir>0?go:h-h*sy-go,L=[],R=[];
   for(let j=0;j<=ROWS;j++){
    const v=j/ROWS,d=Math.min(end,go+v*h*sy),q=smooth(cut(d/D))*a,l=mix(0,lx-r,Math.max(q,b*.35)),e=mix(w,lx+r,Math.max(q,b*.35)),yy=dir>0?(d-go)/sy:h-(d-go)/sy;
    L.push(((l-tx)/sx).toFixed(1)+"px "+yy.toFixed(1)+"px");R.push(((e-tx)/sx).toFixed(1)+"px "+yy.toFixed(1)+"px");
   }
   frames.push({transform:"translate("+tx.toFixed(1)+"px,"+ty.toFixed(1)+"px) scale("+sx.toFixed(4)+","+sy.toFixed(4)+")",clipPath:"polygon("+L.concat(R.reverse()).join()+")",opacity:i===N?0:1,easing:"linear"});
  }
 }
 win.style.transformOrigin=N?"0 0":"50% 50%";win.style.willChange="transform";win.inert=!open; // what lies under a closing window can be pressed at once
 const time=N?430:300;Z.fly=win.animate(frames,{duration:time,easing:open?"cubic-bezier(.45,.02,.85,.6)":"cubic-bezier(.4,.05,.65,.95)",direction:open?"reverse":"normal",fill:"both"});place();
 const f=ball.animate([{opacity:0},{opacity:0,offset:.72},{opacity:1}],{duration:time,direction:open?"reverse":"normal",fill:"both"});f.id="fade";
 Z.fly.onfinish=()=>{const a=Z.fly;done();a.cancel();f.cancel();win.style.transformOrigin="";};Z.fly.oncancel=()=>{f.cancel();win.style.willChange="";win.inert=false;win.style.transformOrigin="";};
}
function house(){ // the messenger goes where it can be seen
 if(!F.isConnected)document.body.append(F);const slot=on()&&$("#zlPage"),to=slot||$("#zlWin",F);if(slot){Z.open=false;if(Z.fly)fly(null);}
 if(Z.el.parentNode!==to){const l=$("#chList",Z.el);to.append(Z.el);l.scrollTop=l.scrollHeight;}
 if(Z.match&&HP.A.urlPage()!=="games"){Z.match=null;Z.mun=0;if(Z.r[0]==="m"){Z.r="";Z.at="list";}}
 place();badge();
}
function drag(el,move,done){el.addEventListener("pointerdown",e=>{
 if(e.button)return;const go=move(e);if(!go)return;let far=false,last=[0,0,0],v0=[0,0];const page=document.documentElement,still=v=>v.preventDefault();page.style.userSelect="none";addEventListener("dragstart",still,true); // else the browser drags the picture lying below instead
 const sx=e.clientX,sy=e.clientY,mv=v=>{const dx=v.clientX-sx,dy=v.clientY-sy;if(!far&&Math.hypot(dx,dy)<6)return;far=true;v.preventDefault();const dt=v.timeStamp-last[2];if(dt>0){const k=Math.min(1,dt/40);v0=[v0[0]+((dx-last[0])/dt*1000-v0[0])*k,v0[1]+((dy-last[1])/dt*1000-v0[1])*k];last=[dx,dy,v.timeStamp];}go(dx,dy,v);},
 up=v=>{page.style.userSelect="";removeEventListener("dragstart",still,true);removeEventListener("pointermove",mv);removeEventListener("pointerup",up);removeEventListener("pointercancel",up);if(far){el.dataset.far="1";setTimeout(()=>delete el.dataset.far,60);if(v.timeStamp-last[2]>90)v0=[0,0];}done?.(far,v0);};
 last[2]=e.timeStamp;addEventListener("pointermove",mv);addEventListener("pointerup",up);addEventListener("pointercancel",up);});}
{
 const ball=$("#zlBall",F),win=$("#zlWin",F),drop=$("#zlDrop",F);let over=false,at=null;
 /* it stays where it is let go; held over the X, it sticks there */
 drag(ball,()=>{
  const m=new DOMMatrix(getComputedStyle(ball).transform),x=m.e,y=m.f,bs=ball.offsetWidth;let z=null;Ball.to(x,y);Ball.held=true;ball.classList.add("is-held");over=false;
  return (dx,dy)=>{
   if(!z){drop.classList.add("is-on");z=[innerWidth/2,drop.offsetTop+drop.firstChild.offsetTop+drop.firstChild.offsetHeight/2];}
   at=[Math.max(0,Math.min(innerWidth-bs,x+dx)),Math.max(0,Math.min(innerHeight-bs,y+dy))];const near=Math.hypot(at[0]+bs/2-z[0],at[1]+bs/2-z[1])<(over?96:72);
   if(near!==over){over=near;drop.classList.toggle("is-over",near);if(near)navigator.vibrate?.(8);Ball.to(near?z[0]-bs/2:at[0],near?z[1]-bs/2:at[1],spring(0,420,.8));}
   else if(!near)Ball.a?.playState==="running"?Ball.to(...at,{duration:90,easing:"ease-out"}):Ball.to(...at);
  };
 },far=>{
  Ball.held=false;ball.classList.remove("is-held");drop.classList.remove("is-on","is-over");if(!far)return;const bs=ball.offsetWidth;
  if(over){over=false;const end=()=>{keepSpot({gone:Date.now()});place();};if(calm.matches)return end();const o={duration:200,easing:"ease-in",fill:"forwards"},a=ball.firstChild.animate([{},{transform:"scale(0)",opacity:0}],o);a.onfinish=()=>{end();a.cancel();};return;}
  keepSpot({bx:at[0]/(innerWidth-bs),by:at[1]/(innerHeight-bs)});place(spring(0,420,.8));
 });
 ball.addEventListener("click",()=>{if(!ball.dataset.far)Z.open?shut():openWin();});
 ball.addEventListener("contextmenu",e=>e.preventDefault());
 let tick=0;const soon=()=>{if(!tick)tick=requestAnimationFrame(()=>{tick=0;place();});};
 win.querySelectorAll("i[data-d]").forEach(h=>drag(h,()=>{if(Z.fly)return null;const r=win.getBoundingClientRect(),d=h.dataset.d;return (dx,dy)=>{
  if(!wide()&&!two()){Z.pull=(r.height-dy)/(window.visualViewport?.height||innerHeight);keepSpot({mh:Math.max(.4,Math.min(1,Z.pull))});soon();return;}
  let {left:x,top:y,width:w,height:t}=r;if(d.includes("e"))w=Math.min(innerWidth-12-x,w+dx);if(d.includes("s"))t=Math.min(innerHeight-12-y,t+dy);if(d.includes("w")){const n=Math.max(330,Math.min(r.right-12,w-dx));x=r.right-n;w=n;}if(d.includes("n")){const n=Math.max(380,Math.min(r.bottom-12,t-dy));y=r.bottom-n;t=n;}
  if(two()){const pair=!!Z.flank,lw=Math.max(320,Math.min(560,pair?(w-16)/2:w)),full=pair?lw*2+16:lw,left=d.includes("w")?r.right-full:r.left;keepSpot({lx:(Z.flank==="l"?left+lw+16:left)/innerWidth,ly:y/innerHeight,lw,lh:Math.max(380,t)});soon();return;}
  keepSpot({x:x/innerWidth,y:y/innerHeight,w:Math.max(330,w),h:Math.max(380,t)});soon();};},(far,v)=>{if(!wide()&&!two()&&far&&(Z.pull<.38||v[1]>1100)){keepSpot({mh:.86});shut();}}));
 drag(Z.el,e=>{
  if(!Z.open||Z.fly||!e.target.closest(".zl-bar0,.zl-head")||e.target.closest(".zl-b"))return null;const r=win.getBoundingClientRect();
  if(two()){const x=Z.lx;return (dx,dy)=>{keepSpot({lx:(x+dx)/innerWidth,ly:(r.top+dy)/innerHeight});soon();};}
  if(!wide()){Z.sink=0;return (dx,dy)=>{Z.sink=Math.max(0,dy);win.style.transform="translateY("+Z.sink+"px)";};} // on a phone the sheet is pulled down to close it
  return (dx,dy)=>{keepSpot({x:(r.left+dx)/innerWidth,y:(r.top+dy)/innerHeight});soon();};
 },(far,v)=>{
  if(wide()||two()||!far)return;const h=win.offsetHeight,from=Z.sink,go=from>h*.3||v[1]>700;win.style.transform="";
  const a=win.animate([{transform:"translateY("+from+"px)"},{transform:go?"translateY("+(h+20)+"px)":"none"}],go?{duration:220,easing:"ease-out",fill:"both"}:spring(0,300,.9));
  if(go){Z.open=false;Z.fly=a;a.onfinish=()=>{Z.fly=null;place();a.cancel();if(!$("#zlBall",F).hidden)$(".zl-bf",F).animate([{transform:"scale(.5)"},{transform:"none"}],spring(0,300,.6));};Bell.join();plan();}
 });
 // a drag that started on a button is not a press
 Z.el.addEventListener("click",e=>{if(Z.el.dataset.far&&e.target.closest(".zl-bar0,.zl-head")){e.preventDefault();e.stopPropagation();}},true);
 win.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("dialog[open]")){e.stopPropagation();if(Z.menu||Z.tray){Z.menu=0;Z.tray="";paintConv(atEnd());}else{shut();ball.focus({preventScroll:true});}}});
}
// one press opens one card: the bubble the list, a notice its talk (Z.solo); the other card comes with the next press
function toList(){Z.at="list";Z.r="";Z.pane="";Z.solo=false;}
function openWin(){
 Z.act=Date.now();Z.el.dataset.quiet="";if(Z.match&&!Z.match.met){Z.match.met=true;pickRoom(Z.match.r);}else if(duo()){toList();Z.tab="talk";}else if(head()&&nick()){if(head()!==Z.r||Z.at!=="conv")pickRoom(head());} // the talk whose face is on the button
 if(Z.r)$("#zlToast")?.querySelectorAll('[data-r="'+Z.r+'"]').forEach(e=>e.remove());
 Z.open=true;house();paint(true);down();fly(true);Bell.join();void pull();if(wide())($("#zlNick",Z.el)||$(Z.r?"#chText":".zl-bar0 [data-hp=zlShut]",Z.el))?.focus({preventScroll:true});}
function shut(){if(!Z.open)return;Z.open=false;fly(false);Bell.join();plan();}
function pickRoom(r){Z.r=r;Z.at="conv";Z.re=null;Z.menu=0;Z.err="";Z.typ="";Z.fresh=false;Z.pane="";Z.pins=false;const b=Z.box.get(r);if(b)b.full=false;const x=room(r);if(x)x.un=0;if(r===Z.match?.r)Z.mun=0;}
function openRoom(r){Z.tab="talk";const come=!on()&&!Z.open;if(come){Z.open=true;Z.solo=duo();Z.el.dataset.quiet="";house();}pickRoom(r);paint(true);down();if(come)fly(true);Bell.join();void pull();$("#zlToast")?.querySelectorAll('[data-r="'+r+'"]').forEach(e=>e.remove());if(wide())$("#chText",Z.el)?.focus({preventScroll:true});}

/* ---------- actions ---------- */
const doing=async(a,x,then)=>{Z.act=Date.now();try{const v=await call(a,x);then?.(v);return v;}catch(e){const t=why(e);if($("#chErr",Z.el)&&Z.at!=="list")fail(t);else alert(t);}};
acts.zlOpen=el=>openRoom(el.dataset.r);
acts.zlBack=()=>{toList();paint();Bell.join();plan();};
acts.zlInfo=()=>{if(cols()>=1080)slideSide(()=>{Z.side=Z.side===false;paint(atEnd());});else{Z.at=Z.at==="info"?"conv":"info";paint();}if(Z.at==="conv")Z.pane="";};
/* The third column: the page is laid out once, then everything glides from where it was. */
function slideSide(turn){
 const p=$(".zl-info",Z.el),c=$(".zl-conv",Z.el),w=p.offsetWidth,shown=Z.side!==false;turn();if(calm.matches)return;const from=shown?-w:w,o={duration:340,easing:GLIDE},view=c.getBoundingClientRect();
 p.style.visibility="visible";const a=p.animate([{transform:"translateX("+(shown?0:w)+"px)"},{transform:"translateX("+(shown?w:0)+"px)"}],o);a.onfinish=a.oncancel=()=>{p.style.visibility="";};
 [...c.querySelectorAll(".zl-head>:not(.zl-p,.zl-back),.is-me,.zl-up,.zl-send,.zl-pinm")].filter(e=>{const q=e.getBoundingClientRect();return q.bottom>view.top&&q.top<view.bottom;}).forEach(e=>e.animate([{transform:"translateX("+from+"px)"},{}],o));
 c.querySelectorAll(".zl-day").forEach(e=>e.animate([{transform:"translateX("+from/2+"px)"},{}],o));
}
const openInfo=pane=>{Z.pane=pane;if(cols()>=1080){if(Z.side===false)return slideSide(()=>{Z.side=true;paint(atEnd());});}else Z.at="info";paint();};
acts.zlPane=el=>{Z.pane=el.dataset.k||"";paint();const p=$(".zl-info",Z.el);p.scrollTop=0;if(!calm.matches)[...p.children].forEach(e=>e.animate([{opacity:0,transform:"translateX("+(Z.pane?26:-26)+"px)"},{}],{duration:240,easing:OUT}));};
acts.zlSeek=()=>{openInfo("seek");$("#zlSeek",Z.el)?.focus({preventScroll:true});};
acts.zlPins=()=>{Z.pins=!Z.pins;paint();if(!calm.matches)$(".zl-pins",Z.el).animate([{clipPath:"inset(0 0 60% 0)"},{clipPath:"inset(0 0 -20px 0)"}],{duration:240,easing:OUT});};
acts.zlPin=el=>{Z.menu=0;void doing("pin",{i:+el.dataset.i,on:el.dataset.on?1:0});};
/* goes to a message, fetching everything back to it when it is older than what is here */
acts.zlGo=async el=>{
 const r=Z.r,i=+el.dataset.i,b=box(r);if(Z.at==="info"){Z.at="conv";Z.pane="";}Z.pins=false;
 if(!b.m.some(m=>m.i===i)&&b.more&&b.m.length)try{const v=await api("old",{r,i:b.m[0].i,to:i});v.p.forEach(p=>P.set(p.u,p));join(b,v);b.more=v.more;}catch(e){fail(why(e));return;}
 if(Z.r!==r)return;paint();const li=$('[data-m="'+i+'"]',$("#chList",Z.el));if(!li){fail("Tin nhắn này không còn nữa.");return;}
 li.scrollIntoView({block:"center",behavior:calm.matches?"auto":"smooth"});li.classList.remove("is-found");void li.offsetWidth;li.classList.add("is-found");setTimeout(()=>li.classList.remove("is-found"),2200);
};
acts.zlTray=el=>{Z.tray=Z.tray===el.dataset.k?"":el.dataset.k;const e=atEnd();tray();if(e)down();};
acts.zlStick=el=>{const n=+el.dataset.n;if(n>1){Z.tray="";tray();}void send(Z.r,"",null,n);};
acts.zlAtNow=()=>{const t=$("#chText",Z.el);t.value+=(t.value&&!/\s$/.test(t.value)?" ":"")+"@";t.focus();t.dispatchEvent(new Event("input",{bubbles:true}));};
acts.zlAtPick=el=>{const t=$("#chText",Z.el),a=t.selectionStart;t.value=t.value.slice(0,a).replace(/@[^@\n]*$/,"@"+el.dataset.n+" ")+t.value.slice(a);Z.draft[Z.r]=t.value;put("#zlAt","");grow(t);t.focus();};
/* while a name is typed after @: the people it could be */
function mention(t){
 const m=/^[wg]/.test(Z.r)&&/(?:^|\s)@([^@\n]{0,20})$/.exec(t.value.slice(0,t.selectionStart)),f=m&&fold(m[1]),l=m?[...new Set(Z.r===W?Z.here:box(Z.r).mem.map(x=>x.u))].filter(u=>u!==C.me&&P.has(u)&&fold(who(u).name).startsWith(f)).slice(0,5):[];
 put("#zlAt",l.length?'<div class="zl-ats">'+l.map(u=>'<button type="button" class="zl-row" data-hp="zlAtPick" data-n="'+esc(who(u).name)+'">'+HP.face(who(u))+'<b>'+esc(who(u).name)+'</b></button>').join("")+'</div>':"");
}
acts.zlShut=shut;
/* closes the open talk only; the list stays */
acts.zlEnd=()=>{if(Z.solo)return shut();const c=$(".zl-conv",Z.el),i=$(".zl-info",Z.el),end=()=>{Z.ending=0;toList();paint();Bell.join();plan();};if(Z.ending)return;if(calm.matches)return end();Z.ending=1;const a=[c,i].map(e=>e.animate([{},{opacity:0,transform:"translate("+(Z.flank==="l"?22:-22)+"px,14px) scale(.95)"}],{duration:170,easing:"ease-in",fill:"forwards"}))[0];a.onfinish=()=>{end();[c,i].forEach(e=>e.getAnimations().forEach(x=>x.effect?.getTiming().fill==="forwards"&&x.cancel()));};};
acts.zlLook=()=>{const t=Z.el.classList.toggle("is-look"),i=$("#zlFind",Z.el);if(Z.at!=="list"&&!two()){Z.at="list";Z.r="";paint();}if(t)i?.focus({preventScroll:true});else if(Z.find){Z.find="";Z.found=null;i.value="";paintList();}};acts.zlBig=()=>{Z.open=false;fly(null);HP.A.go("chat");};
acts.zlTab=el=>{if(!on()&&!Z.open){Z.open=true;if(duo())toList();house();fly(true);}Z.tab=el.dataset.k;Z.find="";Z.found=null;$("#zlFind",Z.el).value="";if(cols()<700&&!two()){Z.at="list";Z.r="";}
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
acts.zlName=()=>{const r=Z.r,d=dialog("zlPick",'<form class="zl-form" method="dialog"><h2>Đổi tên nhóm</h2><label class="zl-name">Tên nhóm<input id="zlGname" maxlength="40" autocomplete="off" value="'+esc(room(r).n)+'"></label><div class="pf-act"><button class="btn">Lưu tên</button>'+btn("Đóng","dlgClose","","secondary")+'</div></form>');$("#zlGname",d).select();$("form",d).onsubmit=()=>{const n=$("#zlGname",d).value.trim();if(n&&n!==room(r)?.n)void doing("gset",{r,n});};};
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
async function send(r,x,extra,sk){
 const w={r,x:x||"",sk};Z.wait.push(w);Z.act=Date.now();paint(true);down();const re=Z.re?.i;Z.re=null;put("#zlAt","");
 try{if(extra)extra=await extra();await call("say",{...dressed(),r,x,re,...(sk&&{sk}),...extra});Z.wait.splice(Z.wait.indexOf(w),1);fail("");paint(true);}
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
 if(t.id==="chText"){grow(t);mention(t);if(t.value)Z.draft[Z.r]=t.value;else delete Z.draft[Z.r];if(Z.err&&!Z.net)fail("");const x=room(Z.r);if(x&&t.value&&Date.now()-typed>2500){typed=Date.now();Bell.send("realtime:"+x.s,"broadcast",{type:"broadcast",event:"t",payload:{u:C.me}});}}
 if(t.id==="zlSeek"){clearTimeout(looking);const q=t.value.trim(),r=Z.r;put("#zlFound",q.length>1?'<p class="zl-none">Đang tìm…</p>':"");if(q.length>1)looking=setTimeout(async()=>{let v;try{v=await api("seek",{r,x:q});v.p?.forEach(p=>P.set(p.u,p));}catch(x){put("#zlFound",'<p class="zl-none">'+esc(why(x))+'</p>');return;}if($("#zlSeek",Z.el)?.value.trim()===q)put("#zlFound",v.m.length?found(v.m):'<p class="zl-none">Không có tin nhắn nào chứa từ này.</p>');},350);}
 if(t.id==="zlFind"){Z.find=t.value;Z.found=null;paintList();clearTimeout(looking);const q=t.value.trim();if(q.length>1&&nick())looking=setTimeout(async()=>{try{const v=await api("find",{x:q});v.p.forEach(p=>P.set(p.u,p));if(Z.find.trim()===q){Z.found=v.p.map(p=>p.u);paintList();}}catch(_){Z.found=[];paintList();}},400);}});
Z.el.addEventListener("keydown",e=>{if(e.target.id==="chText"&&e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();submit();}});
Z.el.addEventListener("paste",e=>{const f=[...(e.clipboardData?.files||[])].find(f=>/^image\//.test(f.type));if(f&&e.target.id==="chText"&&/^[dg]/.test(Z.r)){e.preventDefault();void sendPhoto(f);}});
Z.el.addEventListener("change",async e=>{const t=e.target,f=t.files?.[0];
 if(t.id==="zlFile"&&f){t.value="";void sendPhoto(f);}
 if(t.id==="zlGpic"&&f){t.value="";const r=Z.r;X.crop(f,"g",i=>call("gset",{r,pic:i})).catch(x=>fail(why(x)));}
 if(t.id==="zlShow"){wake(t.checked);}
 if(t.id==="zlDing"){prefs().ding=t.checked?1:0;HP.A.save();if(t.checked)ding();}
 if(t.id==="zlTell"){const ok=t.checked&&await window.Notification?.requestPermission?.()==="granted";prefs().tell=ok?1:0;HP.A.save();if(t.checked&&!ok){t.checked=false;alert("Trình duyệt đang chặn thông báo của trang này. Mở cài đặt trang của trình duyệt để cho phép.");}}
});
$("#chList",Z.el).addEventListener("scroll",()=>{Z.act=Date.now();if(atEnd()){Z.fresh=false;$("#chNew",Z.el).hidden=true;}},{passive:true});
Z.el.addEventListener("toggle",e=>{const k=e.target.dataset.sec;if(k)Z.shut[k]=!e.target.open;},true);
document.addEventListener("pointerdown",e=>{if(Z.menu&&!e.target.closest(".ch-do,.ch-dots,.zl-rx")){Z.menu=0;setTimeout(()=>paintConv(atEnd()));}if(Z.tray&&!e.target.closest(".ch-foot,[data-hp=zlTray]")){Z.tray="";tray();}});
$("#chList",Z.el).addEventListener("load",e=>{if(e.target.tagName==="IMG"&&Z.stick)down();},true); // photos open to their full height after the list was drawn
$("#chList",Z.el).addEventListener("scroll",()=>{Z.stick=atEnd();},{passive:true});Z.stick=true;
acts.chDown=down;
/* as in Messenger, a press on a message shows when it was sent */
$("#chList",Z.el).addEventListener("click",e=>{if(flo()&&e.target.closest(".ch-bub")&&!e.target.closest("a,button"))e.target.closest(".ch-msg")?.classList.toggle("is-time");});
acts.chPhrase=el=>{const t=$("#chText",Z.el);t.value=(t.value+el.textContent).slice(0,t.maxLength);Z.draft[Z.r]=t.value;grow(t);t.focus({preventScroll:true});};
acts.chMenu=el=>{const i=+el.dataset.i;Z.menu=Z.menu===i?0:i;paintConv();$('.ch-dots[data-i="'+i+'"]',Z.el)?.focus({preventScroll:true});};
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
 const i=1-v.me;Z.match={r,u:v.ids[i],name:v.names[i]};Z.mun=0;if(spots().fight?.gone)wake(true);if(Z.r[0]==="m"){Z.r="";Z.at="list";}house();paint();void pull();setTimeout(place,400); // once the arena is drawn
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
 if(!nick())return;fresh();if(Z.open||on())if(!Z.r&&cols()>=700)pickRoom(W);await X.push();await pull();Bell.start();
}
addEventListener("hashchange",()=>setTimeout(house));addEventListener("resize",()=>{if(F.isConnected)place();});window.visualViewport?.addEventListener("resize",()=>{if(Z.open&&!wide())place();});
addEventListener("online",()=>{Bell.start();void pull();});
let hid=0;document.addEventListener("visibilitychange",()=>{clearTimeout(hid);if(document.hidden){clearTimeout(timer);hid=setTimeout(()=>Bell.stop(),300000);}else{Z.act=Date.now();Bell.start();void pull();}}); // a tab left alone gives its place on the free connection back
addEventListener("pointerdown",()=>{if(!AC)try{AC=new AudioContext();}catch(_){}},{once:true});
/* starts after the page itself is ready */
const boot=()=>{if(!HP.A)return void setTimeout(boot,300);house();paint(true);new MutationObserver(badge).observe($("#app"),{childList:true});void begin();};
if(document.readyState==="complete")setTimeout(boot,600);else addEventListener("load",()=>setTimeout(boot,600));
})();
