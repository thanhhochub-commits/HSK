/* HSK HeZi chat room (#chat) and the profile a learner dresses up (#chat?view=me): picture, picture frame, speech frame, card painting, name colour, title.
   HP.face draws a dressed picture; <i data-face="uid"> anywhere on a page is filled with that learner's picture (rankings, matches).
   Server: functions/api/chat.js. Pictures: tools/chat-art.cjs. */
(function(){
"use strict";
const HP=window.HSKPlus,{$,btn,link,pages,acts,mounts,titles}=HP,S=HP.S,esc=x=>HP.A.esc(x),ic=k=>HP.A.ic(k),st=()=>HP.A.state;
/* [name, condition, amount]: xp points, days in a row, words learned, ranked wins. The order is saved in profiles: add new ones at the end, and count them in functions/_lib/chat-look.js. */
const LOOKS={
 av:[["Chữ cái tên bạn"],["Hạc bay"],["Hạc hồng nhật","xp",200],["Chim sẻ"],["Cá chép son"],["Cá chép mực","xp",400],["Đèn trời","xp",600],["Cổng rồng","xp",2000],["Rừng trúc"],["Đêm trăng","xp",800],["Thu vàng","day",3],["Trăng đỏ","xp",1200],["Vườn hạc"]],
 fr:[["Không khung"],["Nét mực"],["Nét son"],["Vòng trúc","xp",100],["Hoa mai","day",3],["Mây ngọc","xp",300],["Sóng biếc","xp",600],["Hội đèn","day",7],["Song ngư","xp",1200],["Song hạc","xp",2500],["Vũ Môn","win",3]],
 bb:[["Giấy"],["Mực"],["Son"],["Trúc"],["Hoa mai","xp",200],["Sóng biếc","xp",500],["Đèn đêm","day",3],["Mây ngọc","xp",900],["Hạc trắng","xp",1500]],
 bg:[["Vườn hạc"],["Rừng trúc"],["Đêm trăng","xp",300],["Thu vàng","day",3],["Núi tuyết","xp",800],["Trăng đỏ","xp",1500]],
 co:[["Mực"],["Son"],["Ngọc"],["Chàm"],["Tím"],["Nâu trà"]],
 ti:[["Học viên HSK"],["Chăm chỉ","day",3],["Bền bỉ","day",7],["Không nghỉ","day",30],["Nghìn điểm","xp",1000],["Vạn điểm","xp",10000],["Trăm chữ","word",100],["Nghìn chữ","word",1000],["Thắng trận đầu","win",1],["Cao thủ","win",10],["Kiện tướng","win",50]]
};
const PART={av:"Hình đại diện",fr:"Khung hình",bb:"Khung chat",bg:"Tranh nền thẻ",co:"Màu tên",ti:"Danh hiệu"},PAINT=["view-garden","ink-bamboo","view-moon","view-maples","view-glacier","view-dusk"];
const have=()=>({xp:st().xp||0,day:st().streak||0,word:(st().learned||[]).length,win:S().wins||0}),NEED={xp:n=>"Cần "+n.toLocaleString("vi-VN")+" XP",day:n=>"Học "+n+" ngày liền",word:n=>"Học "+n.toLocaleString("vi-VN")+" từ",win:n=>"Thắng "+n+" trận xếp hạng"};
const open=x=>!x[1]||have()[x[1]]>=x[2],num=n=>Number(n||0).toLocaleString("vi-VN");
const look=()=>S().look||(S().look={av:0,fr:0,bb:0,bg:0,co:0,ti:0,bio:""}),nick=()=>HP.duel.nick(),mine=()=>{const h=have();return {u:C.me,name:nick()||"Học viên",look:look(),bio:look().bio||"",lv:Math.min(7,st().level||1),xp:h.xp,st:h.day,wd:h.word,win:h.win};};
const level=n=>n>=7?"HSK 7–9":"HSK "+(n||1),title=p=>p.look.ti?LOOKS.ti[p.look.ti]?.[0]||"":"Học viên "+level(p.lv);
const cell=(i,w,h)=>(i%w)/(w-1)*100+"% "+Math.floor(i/w)/(h-1)*100+"%";
HP.face=(p,cl="")=>{const l=p.look||{},w=String(p.name||"HV").trim();return '<i class="hz-face '+cl+'" aria-hidden="true"><i class="fp"'+(l.av?' style="background-image:url(hz-av.webp);background-position:'+cell(l.av-1,6,2)+'"':"")+'>'+(l.av?"":esc([...w].slice(0,2).join("").toUpperCase()))+'</i>'+(l.fr?'<i class="fr" style="background-position:'+cell(l.fr-1,5,2)+'"></i>':"")+'</i>';};
/* the learner's own picture for the top bar, once it is dressed */
HP.myFace=()=>{const l=HP.A&&S().look;return l&&(l.av||l.fr)?'<span class="profile-avatar has-face">'+HP.face({name:nick(),look:l})+'</span>':"";};

/* ---------- server ---------- */
const C={me:"",m:[],p:new Map(),here:[],last:0,gap:3000,timer:0,seen:"",text:"",err:"",at:0,ready:false,off:false,menu:0,tab:"av",sent:0,save:0};
const ERR={name:"Bạn cần đặt biệt danh trước khi gửi.",link:"Phòng chat không nhận đường dẫn.",phone:"Đừng gửi số điện thoại hay dãy số dài ở phòng chung.",slow:"Bạn gửi hơi nhanh. Chờ vài giây rồi gửi lại.",quota:"Lượt dùng miễn phí hôm nay của máy chủ đã hết, có lại lúc 07:00 sáng.",off:"Phòng chat chưa được bật."};
async function api(a,x={}){
 const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({a,id:HP.duel.token(),...x}),signal:AbortSignal.timeout(12000)}),v=await r.json().catch(()=>({}));
 if(!r.ok)throw Error(v.error||"net");return v;
}
const dressed=()=>{const {name,...p}=mine();return {...p,u:undefined,name:nick()};};
async function push(){ // keeps the profile others see up to date
 if(!nick())return;try{const v=await api("me",dressed());C.me=v.u;S().wins=v.win;C.p.set(v.u,v);say("Đã lưu. Mọi người sẽ thấy hồ sơ mới của bạn.");}catch(e){say(ERR[e.message]||"Chưa lưu được lên máy chủ. Kiểm tra mạng rồi chọn lại.");}
}
const say=t=>{const el=$("#chSaved");if(el)el.textContent=t;};
function changed(){HP.A.save();const el=$(".topbar .profile-avatar"),f=HP.myFace();if(el&&f)el.outerHTML=f;say("Đang lưu…");clearTimeout(C.save);C.save=setTimeout(push,700);}
const asked=new Set();let asking=0;
HP.faceOf=(uid,name)=>(HP.fill(),'<i class="ch-slot" data-face="'+esc(uid||"")+'">'+HP.face(C.p.get(uid)||{name})+'</i>');
HP.matchFace=(v,i)=>i===v.me?'<i class="ch-slot">'+HP.face({name:v.names[i],look:S().look})+'</i>':HP.faceOf(v.ids?.[i],v.names[i]);
/* pictures of learners this page has not met yet */
HP.fill=()=>{clearTimeout(asking);asking=setTimeout(async()=>{const l=[...new Set([...document.querySelectorAll("[data-face]")].map(e=>e.dataset.face))].filter(u=>/^[0-9a-f]{24}$/.test(u)&&!C.p.has(u)&&!asked.has(u));if(!l.length)return;l.forEach(u=>asked.add(u));
 try{(await api("who",{u:l})).p.forEach(p=>{C.p.set(p.u,p);document.querySelectorAll('[data-face="'+p.u+'"]').forEach(e=>{e.innerHTML=HP.face(p);});});}catch(_){}},60);};

/* ---------- the room ---------- */
const view=()=>HP.param("view")==="me"?"me":"room",muted=u=>(S().mute||[]).includes(u),on=()=>HP.A.urlPage()==="chat";
titles.chat=()=>view()==="me"?["Tùy chỉnh hồ sơ","Chọn hình, khung và danh hiệu. Mọi người thấy hồ sơ này trong phòng chat, bảng hạng và trận đấu."]:null;
pages.chat=()=>view()==="me"?dressPage():roomPage();
const PHRASES=["你好！","加油！","谢谢！","哈哈","我不懂","再见！"];
const zh=t=>esc(t).replace(/\p{Script=Han}+/gu,h=>'<span lang="zh-CN">'+h+'</span>');
const card=(p,extra="")=>'<div class="pf-card"><div class="pf-paint" style="background-image:url('+(PAINT[p.look.bg]||PAINT[0])+'.webp)"></div>'+HP.face(p,"xl")+'<h2 class="co'+p.look.co+'">'+esc(p.name)+'</h2><span class="pf-title">'+esc(title(p))+'</span>'+(p.bio?'<p class="pf-bio">'+zh(p.bio)+'</p>':"")
 +'<dl><div><dt>Cấp</dt><dd>'+level(p.lv)+'</dd></div><div><dt>XP</dt><dd>'+num(p.xp)+'</dd></div><div><dt>Ngày liền</dt><dd>'+num(p.st)+'</dd></div><div><dt>Từ đã học</dt><dd>'+num(p.wd)+'</dd></div><div><dt>Trận thắng</dt><dd>'+num(p.win)+'</dd></div></dl>'+extra+'</div>';
function roomPage(){
 const named=nick();
 return '<div class="ch-room"><section class="panel ch-main"><header class="ch-head"><div><h1>Phòng chat</h1><p id="chHere">'+hereText()+'</p></div>'+link("Tùy chỉnh hồ sơ","chat?view=me","secondary sm")+'</header>'
  +'<ol class="ch-list" id="chList" role="log" aria-label="Tin nhắn" tabindex="0">'+listHtml()+'</ol><button type="button" class="btn sm ch-new" id="chNew" data-hp="chDown" hidden>Có tin mới</button>'
  +'<div class="ch-foot"><p class="ch-err" id="chErr" role="alert">'+esc(C.err)+'</p>'
  +(named?'<div class="ch-chips">'+PHRASES.map(t=>'<button type="button" data-hp="chPhrase" lang="zh-CN">'+t+'</button>').join("")+'</div><form id="chForm" class="ch-form"><input id="chText" maxlength="200" autocomplete="off" enterkeyhint="send" aria-label="Tin nhắn" placeholder="Nhập tin nhắn" value="'+esc(C.text)+'"><button class="btn">Gửi</button></form>'
   :'<form id="chName" class="ch-form"><input id="hpNick" maxlength="20" autocomplete="nickname" aria-label="Biệt danh" placeholder="Đặt biệt danh"><button class="btn">Vào chat</button></form>')
  +'<p class="small-note">Ai cũng đọc được phòng này. Đừng gửi mật khẩu, địa chỉ hay thông tin riêng.</p></div></section>'
  +'<aside class="ch-side">'+(named?'<section class="panel pf-mine">'+card(mine(),'<div class="pf-act">'+link("Tùy chỉnh hồ sơ","chat?view=me")+'</div>')+'</section>':"")+'<section class="panel ch-now"><h2>Đang có mặt</h2><div id="chNow">'+nowHtml()+'</div></section></aside></div>';
}
const hereText=()=>C.off?"Đang tạm nghỉ":!C.ready?"Đang vào phòng…":C.here.length?C.here.length+(C.here.length>=40?"+":"")+" người đang có mặt":"Chưa có ai khác trong phòng";
const nowHtml=()=>C.here.length?C.here.filter(u=>C.p.has(u)).map(u=>{const p=C.p.get(u);return '<button type="button" data-hp="chCard" data-u="'+u+'">'+HP.face(p)+'<span class="co'+p.look.co+'">'+esc(p.name)+'</span></button>';}).join(""):'<p class="hp-dim">Người vào phòng sẽ hiện ở đây.</p>';
const clock=t=>{const d=new Date(t),same=d.toDateString()===new Date().toDateString();return (same?"":d.getDate()+"/"+(d.getMonth()+1)+" ")+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");};
const bubble=(l,html)=>'<div class="ch-bub b'+l.bb+'">'+(l.bb>2?'<i style="background-position:'+(l.bb-3)*20+'% 0"></i>':"")+'<p>'+html+'</p></div>';
const NOBODY={av:0,fr:0,bb:0,bg:0,co:0,ti:0};
function listHtml(){
 const l=C.m.filter(x=>!muted(x.u));
 if(!l.length)return '<li class="ch-none">'+(C.ready?"Phòng chưa có tin nhắn. Hãy chào mọi người trước.":C.err?"":"Đang tải tin nhắn…")+'</li>';
 return l.map((x,i)=>{const p=C.p.get(x.u)||{u:x.u,name:"Học viên",look:NOBODY,lv:1},me=x.u===C.me,q=l[i-1],more=q&&q.u===x.u&&x.t-q.t<180000,name=me?"Bạn":p.name;
  return '<li class="ch-msg'+(me?" is-me":"")+(more?" is-more":"")+'">'+(more?'<span class="ch-gap"></span>':'<button type="button" class="ch-who" data-hp="chCard" data-u="'+x.u+'" aria-label="Hồ sơ của '+esc(p.name)+'">'+HP.face(p,"md")+'</button>')
   +'<div>'+(more?"":'<div class="ch-by"><b class="co'+p.look.co+'">'+esc(name)+'</b><small>'+esc(title(p))+'</small><time>'+clock(x.t)+'</time></div>')
   +'<div class="ch-line">'+bubble(p.look,zh(x.x))+'<button type="button" class="ch-dots" data-hp="chMenu" data-i="'+x.i+'" aria-expanded="'+(C.menu===x.i)+'" aria-label="Tùy chọn cho tin nhắn này"><i></i><i></i><i></i></button></div>'
   +(C.menu===x.i?'<div class="ch-do">'+(me?btn("Xóa tin","chDel",'data-i="'+x.i+'"',"secondary sm"):btn("Nhắc tên","chAt",'data-u="'+x.u+'"',"secondary sm")+btn("Báo cáo","chReport",'data-i="'+x.i+'"',"secondary sm")+btn("Ẩn người này","chMute",'data-u="'+x.u+'"',"secondary sm"))+'</div>':"")+'</div></li>';}).join("");
}
const low=()=>{const l=$("#chList");return !l||l.scrollHeight-l.scrollTop-l.clientHeight<90;},down=()=>{const l=$("#chList");if(l)l.scrollTop=l.scrollHeight;const n=$("#chNew");if(n)n.hidden=true;};
function draw(force){
 const l=$("#chList");if(!l||view()!=="room")return;
 const html=listHtml(),stay=low()||force,h=$("#chHere"),now=$("#chNow");if(h)h.textContent=hereText();if(now)now.innerHTML=nowHtml();
 if(html!==C.seen){C.seen=html;const top=l.scrollTop;l.innerHTML=html;if(stay)down();else{l.scrollTop=top;$("#chNew").hidden=!C.fresh;}}
}
const fail=e=>{C.err=ERR[e?.message]||"Chưa nối được phòng chat. Kiểm tra mạng, trang sẽ tự thử lại.";C.net=!ERR[e?.message];const el=$("#chErr");if(el)el.textContent=C.err;};
const clean=()=>{C.err="";C.net=false;const el=$("#chErr");if(el)el.textContent="";};
function take(v,sent){
 C.me=v.me;C.ready=true;if(C.net||sent)clean();
 v.p.forEach(p=>C.p.set(p.u,p));if(v.here)C.here=v.here;
 C.m=C.m.filter(x=>!v.gone.includes(x.i));const known=new Set(C.m.map(x=>x.i)),add=v.m.filter(x=>!known.has(x.i));
 C.m=C.m.concat(add).sort((a,b)=>a.i-b.i).slice(-200);C.last=Math.max(C.last,...v.m.map(x=>x.i));C.fresh=add.some(x=>x.u!==C.me);
 if(add.length)C.gap=3000;draw(!known.size);
}
/* Asks every 3 s while people talk, up to every 15 s in a quiet room, never in a hidden tab, and rests after 10 idle minutes: the free server has a daily number of requests. */
function wait(){clearTimeout(C.timer);if(on()&&view()==="room"&&!document.hidden)C.timer=setTimeout(poll,C.gap);}
async function poll(){
 clearTimeout(C.timer);if(!on()||view()!=="room"||document.hidden||C.busy)return;
 if(Date.now()-C.at>600000){C.off=true;draw();const el=$("#chErr");if(el)el.innerHTML='Phòng tạm nghỉ vì bạn không thao tác đã lâu. <button type="button" class="btn secondary sm" data-hp="chWake">Vào lại</button>';return;}
 C.gap=Math.min(15000,C.gap*1.2);C.busy=true;try{take(await api("poll",{after:C.last}));}catch(e){fail(e);C.gap=15000;}C.busy=false;wait();
}
acts.chWake=()=>{C.at=Date.now();C.off=false;C.gap=3000;void poll();};
async function send(text){
 text=text.trim();if(!text||C.sending)return;C.sending=true;C.at=Date.now();
 try{const v=await api("say",{...dressed(),x:text,after:C.last});C.text="";const i=$("#chText");if(i)i.value="";take(v,true);down();C.gap=3000;wait();}catch(e){fail(e);}
 C.sending=false;$("#chText")?.focus({preventScroll:true});
}
document.addEventListener("submit",e=>{
 if(e.target.id==="chForm"){e.preventDefault();void send($("#chText").value);}
 if(e.target.id==="chName"){e.preventDefault();const v=$("#hpNick").value.trim();if(!v){$("#hpNick").focus();return;}S().nick=v.slice(0,20);HP.A.save();HP.paint();$("#chText")?.focus();void push();}
});
document.addEventListener("input",e=>{if(e.target.id==="chText"){C.text=e.target.value;C.at=Date.now();if(C.err)clean();}});
document.addEventListener("scroll",e=>{if(e.target.id==="chList"){C.at=Date.now();if(low())$("#chNew").hidden=true;}},{capture:true,passive:true});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&on())void poll();});
acts.chDown=down;
acts.chPhrase=el=>{const i=$("#chText");i.value=(i.value+el.textContent).slice(0,200);C.text=i.value;i.focus();};
acts.chMenu=el=>{const i=+el.dataset.i;C.menu=C.menu===i?0:i;draw();$('.ch-dots[data-i="'+i+'"]')?.focus({preventScroll:true});};
acts.chAt=el=>{const p=C.p.get(el.dataset.u),i=$("#chText");$("#chDlg")?.close();C.menu=0;draw();if(!p||!i)return;i.value=("@"+p.name+" "+i.value).slice(0,200);C.text=i.value;i.focus();};
acts.chDel=async el=>{const i=+el.dataset.i;try{await api("del",{i});C.m=C.m.filter(x=>x.i!==i);C.menu=0;draw();}catch(e){fail(e);}};
acts.chReport=async el=>{const i=+el.dataset.i;try{await api("report",{i});C.m=C.m.filter(x=>x.i!==i);C.menu=0;draw();}catch(e){fail(e);}};
acts.chMute=el=>{const l=S().mute||(S().mute=[]),u=el.dataset.u;muted(u)?l.splice(l.indexOf(u),1):l.push(u);HP.A.save();C.menu=0;$("#chDlg")?.close();draw();};
acts.chCard=async el=>{
 const u=el.dataset.u;if(u===C.me){HP.A.go("chat?view=me");return;}
 let d=$("#chDlg");if(!d){d=document.createElement("dialog");d.id="chDlg";d.className="ch-dlg";d.addEventListener("click",e=>{if(e.target===d)d.close();});}
 const root=$("#hpRoot");root.append(d);const show=p=>{d.innerHTML=card(p,'<div class="pf-act">'+(nick()?btn("Nhắc tên","chAt",'data-u="'+u+'"'):"")+btn(muted(u)?"Hiện lại tin nhắn":"Ẩn tin nhắn","chMute",'data-u="'+u+'"',"secondary")+btn("Đóng","chClose","","secondary")+'</div>');};
 show(C.p.get(u)||{name:"Học viên",look:NOBODY,lv:1});if(!d.open)d.showModal();
 try{const p=await api("card",{u});C.p.set(u,p);if(d.open)show(p);}catch(_){}
};
acts.chClose=()=>$("#chDlg").close();

/* ---------- dressing up ---------- */
const swatch=(k,i,p)=>k==="av"||k==="fr"?HP.face({...p,look:{...p.look,[k]:i}},"lg"):k==="bb"?bubble({bb:i},'<span lang="zh-CN">你好</span>'):k==="bg"?'<span class="pf-thumb" style="background-image:url('+PAINT[i]+'.webp)"></span>':k==="co"?'<b class="pf-ink co'+i+'">'+esc(p.name)+'</b>':'<span class="pf-title">'+(i?LOOKS.ti[i][0]:"Học viên "+level(p.lv))+'</span>';
const gridHtml=()=>{const p=mine(),h=have();return LOOKS[C.tab].map((x,i)=>{const ok=open(x),sel=(look()[C.tab]||0)===i;return '<button type="button" class="pf-item'+(ok?"":" is-shut")+'" data-hp="pfPick" data-i="'+i+'" aria-pressed="'+sel+'" '+(ok?"":'aria-disabled="true"')+'><span class="pf-art">'+swatch(C.tab,i,p)+'</span><strong>'+x[0]+'</strong><small>'+(sel?"Đang dùng":ok?"Đã mở":ic("lock")+NEED[x[1]](x[2])+" · đang có "+num(h[x[1]]))+'</small></button>';}).join("");};
const mirror=()=>card(mine())+'<div class="pf-try"><span>Tin nhắn của bạn sẽ hiện như thế này</span><div class="ch-msg is-me">'+HP.face(mine(),"md")+'<div><div class="ch-by"><b class="co'+look().co+'">'+esc(mine().name)+'</b><small>'+esc(title(mine()))+'</small></div>'+bubble(look(),'<span lang="zh-CN">大家好！</span> Chào cả nhà!')+'</div></div></div>';
function dressPage(){
 return '<div class="hp-tools hp-back">'+link("← Phòng chat","chat","secondary sm")+'</div><div class="pf-room"><section class="panel pf-mine" id="pfMine">'+mirror()+'</section><section class="panel pf-shop"><div class="pf-form"><label>Biệt danh<input id="pfName" maxlength="20" autocomplete="nickname" value="'+esc(nick())+'" placeholder="Tên mọi người nhìn thấy"></label><label>Lời giới thiệu<input id="pfBio" maxlength="80" autocomplete="off" value="'+esc(look().bio||"")+'" placeholder="Ví dụ: Đang ôn HSK 4, thích phim Trung"></label></div>'
  +'<p class="pf-saved" id="chSaved" role="status">'+(nick()?"Chọn là lưu ngay.":"Đặt biệt danh để hồ sơ hiện cho mọi người.")+'</p><div class="hp-tabs" role="group" aria-label="Phần muốn đổi">'+Object.keys(PART).map(k=>'<button type="button" data-hp="pfTab" data-k="'+k+'" aria-pressed="'+(C.tab===k)+'">'+PART[k]+'</button>').join("")+'</div><div class="pf-grid is-'+C.tab+'" id="pfGrid">'+gridHtml()+'</div></section></div>';
}
const redress=()=>{$("#pfMine").innerHTML=mirror();const g=$("#pfGrid");g.className="pf-grid is-"+C.tab;g.innerHTML=gridHtml();};
acts.pfTab=el=>{C.tab=el.dataset.k;document.querySelectorAll(".pf-shop .hp-tabs button").forEach(b=>b.setAttribute("aria-pressed",String(b===el)));redress();};
acts.pfPick=el=>{const i=+el.dataset.i,x=LOOKS[C.tab][i];if(!open(x)){say(x[0]+": "+NEED[x[1]](x[2]).toLowerCase()+" để mở.");return;}look()[C.tab]=i;redress();$('.pf-item[data-i="'+i+'"]')?.focus({preventScroll:true});changed();if(!nick()){say("Đặt biệt danh để hồ sơ hiện cho mọi người.");}};
document.addEventListener("change",e=>{const v=e.target.value;if(e.target.id==="pfName"){if(!v.trim())return;S().nick=v.trim().slice(0,20);redress();changed();}if(e.target.id==="pfBio"){look().bio=v.trim().slice(0,80);redress();changed();}});

let was="";
mounts.chat=()=>{
 C.at=Date.now();C.off=false;C.seen="";const v=view();if(v!==was){was=v;C.menu=0;}
 if(nick()&&Date.now()-C.sent>60000){C.sent=Date.now();void push();}
 if(v==="room"){down();C.gap=3000;void poll();}
};
})();
