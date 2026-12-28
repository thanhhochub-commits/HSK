/* The profile a learner dresses up (#chat?view=me): picture or own photo, picture frame, speech frame, card painting, name colour, title.
   HP.face draws a dressed picture; <i data-face="uid"> anywhere on a page is filled with that learner's picture (rankings, matches).
   The messages are in hsk-tin-v1.js. Server: functions/api/chat.js. Pictures: tools/chat-art.cjs. */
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
HP.face=(p,cl="")=>{const l=p.look||{},w=String(p.name||"HV").trim();return '<i class="hz-face '+cl+'" aria-hidden="true"><i class="fp"'+(l.up?' style="background:#e9dfc9 url(/api/pic?i='+esc(l.up)+') center/cover"':l.av?' style="background-image:url(hz-av.webp);background-position:'+cell(l.av-1,6,2)+'"':"")+'>'+(l.up||l.av?"":esc([...w].slice(0,2).join("").toUpperCase()))+'</i>'+(l.fr?'<i class="fr" style="background-position:'+cell(l.fr-1,5,2)+'"></i>':"")+'</i>';};
/* the learner's own picture for the top bar and the side bar */
HP.myFace=()=>{return HP.A&&HP.duel&&nick()?'<span class="profile-avatar has-face">'+HP.face(mine())+'</span>':"";};

/* ---------- server ---------- */
const C={me:"",p:new Map(),tab:"av",save:0};
const ERR={name:"Bạn cần đặt tên trước.",link:"Kênh này không nhận đường dẫn.",phone:"Đừng gửi số điện thoại hay dãy số dài ở kênh chung.",slow:"Bạn thao tác hơi nhanh. Chờ vài giây rồi thử lại.",quota:"Lượt dùng miễn phí hôm nay của máy chủ đã hết, có lại lúc 07:00 sáng.",off:"Phần tin nhắn chưa được bật.",stranger:"Hai bạn chưa là bạn bè nên chưa nhắn riêng được.",blocked:"Không gửi được lời mời tới người này.",many:"Đã tới giới hạn cho phép.",picture:"Ảnh này không dùng được. Hãy chọn ảnh JPG, PNG hoặc WebP.",pictures:"Mỗi ngày tải được 30 ảnh. Hãy thử lại vào ngày mai.",gone:"Nội dung này không còn nữa."};
const why=(e,t)=>ERR[e?.message]||t||"Chưa nối được máy chủ. Kiểm tra mạng rồi thử lại.";
async function api(a,x={}){
 const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({a,id:HP.duel.token(),...x}),signal:AbortSignal.timeout(a==="pic"?40000:12000)}),v=await r.json().catch(()=>({}));
 if(!r.ok)throw Error(v.error||"net");return v;
}
const dressed=()=>{const {name,...p}=mine();return {...p,u:undefined,name:nick()};};
async function push(){ // keeps the profile others see up to date
 if(!nick())return;try{const v=await api("me",dressed());C.me=v.u;S().wins=v.win;C.p.set(v.u,v);say("Đã lưu. Mọi người sẽ thấy hồ sơ mới của bạn.");}catch(e){say(why(e,"Chưa lưu được lên máy chủ. Kiểm tra mạng rồi chọn lại."));}
}
const say=t=>{const el=$("#chSaved");if(el)el.textContent=t;};
function changed(){HP.A.save();const f=HP.myFace();if(f)document.querySelectorAll(".topbar .profile-avatar,.duck-side-profile .profile-avatar").forEach(e=>{e.outerHTML=f;});const b=$(".duck-side-profile b");if(b)b.textContent=nick();say("Đang lưu…");clearTimeout(C.save);C.save=setTimeout(push,700);}
const asked=new Set();let asking=0;
HP.faceOf=(uid,name)=>(HP.fill(),'<i class="ch-slot" data-face="'+esc(uid||"")+'">'+HP.face(C.p.get(uid)||{name})+'</i>');
HP.matchFace=(v,i)=>i===v.me?'<i class="ch-slot">'+HP.face({name:v.names[i],look:S().look})+'</i>':HP.faceOf(v.ids?.[i],v.names[i]);
/* pictures of learners this page has not met yet */
HP.fill=()=>{clearTimeout(asking);asking=setTimeout(async()=>{const l=[...new Set([...document.querySelectorAll("[data-face]")].map(e=>e.dataset.face))].filter(u=>/^[0-9a-f]{24}$/.test(u)&&!C.p.has(u)&&!asked.has(u));if(!l.length)return;l.forEach(u=>asked.add(u));
 try{(await api("who",{u:l})).p.forEach(p=>{C.p.set(p.u,p);document.querySelectorAll('[data-face="'+p.u+'"]').forEach(e=>{e.innerHTML=HP.face(p);});});}catch(_){}},60);};

/* ---------- the card ---------- */
const view=()=>HP.param("view")==="me"?"me":"room";
const zh=t=>esc(t).replace(/\p{Script=Han}+/gu,h=>'<span lang="zh-CN">'+h+'</span>');
const card=(p,extra="",tag="h2",sub="")=>'<div class="pf-card"><div class="pf-paint" style="background-image:url('+(PAINT[p.look.bg]||PAINT[0])+'.webp)"></div>'+HP.face(p,"xl")+'<'+tag+' class="co'+p.look.co+'">'+esc(p.name)+'</'+tag+'>'+sub+'<span class="pf-title">'+esc(title(p))+'</span>'+(p.bio?'<p class="pf-bio">'+zh(p.bio)+'</p>':"")
 +'<dl><div><dt>Cấp</dt><dd>'+level(p.lv)+'</dd></div><div><dt>XP</dt><dd>'+num(p.xp)+'</dd></div><div><dt>Ngày liền</dt><dd>'+num(p.st)+'</dd></div><div><dt>Từ đã học</dt><dd>'+num(p.wd)+'</dd></div><div><dt>Trận thắng</dt><dd>'+num(p.win)+'</dd></div></dl>'+extra+'</div>';
const clock=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");};
const bubble=(l,html)=>'<div class="ch-bub b'+l.bb+'">'+(l.bb>2?'<i style="background-position:'+(l.bb-3)*20+'% 0"></i>':"")+'<p>'+html+'</p></div>';
const NOBODY={av:0,fr:0,bb:0,bg:0,co:0,ti:0};

/* ---------- pictures from the learner's device ---------- */
const dialog=(id,html)=>{let d=$("#"+id);if(!d){d=document.createElement("dialog");d.id=id;d.className="ch-dlg hp";d.addEventListener("click",e=>{if(e.target===d)d.close();});document.body.append(d);}d.innerHTML=html;if(!d.open)d.showModal();return d;};
acts.dlgClose=el=>el.closest("dialog").close();
/* Redrawn on a canvas: smaller, and without the place and camera data phones put into photos. */
async function shrink(draw,w,h){
 const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");g.fillStyle="#fffdf6";g.fillRect(0,0,w,h);g.imageSmoothingQuality="high";draw(g);
 for(const q of [.9,.8,.65,.5]){let b=await new Promise(ok=>c.toBlob(ok,"image/webp",q));if(b?.type!=="image/webp")b=await new Promise(ok=>c.toBlob(ok,"image/jpeg",q));
  if(b&&b.size<=300000)return new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result.split(",")[1]);r.readAsDataURL(b);});}
 throw Error("picture");
}
const load=async f=>{if(!/^image\//.test(f?.type||""))throw Error("picture");const i=new Image();i.src=URL.createObjectURL(f);try{await i.decode();}catch(_){throw Error("picture");}return i;};
async function photo(f){const i=await load(f),k=Math.min(1,1600/Math.max(i.naturalWidth,i.naturalHeight)),w=Math.round(i.naturalWidth*k),h=Math.round(i.naturalHeight*k);const d=await shrink(g=>g.drawImage(i,0,0,w,h),w,h);URL.revokeObjectURL(i.src);return (await api("pic",{k:"m",d})).i;}
/* The learner moves and zooms the picture inside a circle; done(id) runs once it is stored. */
async function crop(f,k,done){
 const i=await load(f),B=280,base=B/Math.min(i.naturalWidth,i.naturalHeight);let z=1,x=0,y=0,from=null;
 const d=dialog("chCrop",'<div class="ch-crop"><h2>Căn ảnh</h2><p>Kéo ảnh để chọn phần hiện trong khung tròn.</p><div class="ch-hole" id="chHole"></div><label>Phóng to<input type="range" id="chZoom" min="1" max="4" step="0.01" value="1"></label><p class="ch-err" id="chCropErr" role="alert"></p><div class="pf-act">'+btn("Dùng ảnh này","","id=\"chUse\"")+btn("Hủy","dlgClose","","secondary")+'</div></div>'),hole=$("#chHole",d);
 i.alt="";i.draggable=false;hole.append(i);
 const lay=()=>{const w=i.naturalWidth*base*z,h=i.naturalHeight*base*z;x=Math.max(-(w-B)/2,Math.min((w-B)/2,x));y=Math.max(-(h-B)/2,Math.min((h-B)/2,y));i.style.cssText="width:"+w+"px;height:"+h+"px;left:"+((B-w)/2+x)+"px;top:"+((B-h)/2+y)+"px";};lay();
 hole.onpointerdown=e=>{from=[e.clientX-x,e.clientY-y];hole.setPointerCapture(e.pointerId);};hole.onpointermove=e=>{if(from){x=e.clientX-from[0];y=e.clientY-from[1];lay();}};hole.onpointerup=hole.onpointercancel=()=>{from=null;};
 $("#chZoom",d).oninput=e=>{x*=e.target.value/z;y*=e.target.value/z;z=+e.target.value;lay();};
 $("#chUse",d).onclick=async e=>{const b=e.currentTarget;b.disabled=true;b.textContent="Đang tải lên…";try{
   const s=base*z,side=B/s,sx=(i.naturalWidth-side)/2-x/s,sy=(i.naturalHeight-side)/2-y/s,data=await shrink(g=>g.drawImage(i,sx,sy,side,side,0,0,400,400),400,400);
   await done((await api("pic",{k,d:data})).i);d.close();}catch(err){$("#chCropErr",d).textContent=why(err,"Chưa tải được ảnh lên. Kiểm tra mạng rồi thử lại.");b.disabled=false;b.textContent="Dùng ảnh này";}};
}

/* ---------- dressing up ---------- */
const swatch=(k,i,p)=>k==="av"||k==="fr"?HP.face({...p,look:{...p.look,[k]:i,...(k==="av"&&{up:""})}},"lg"):k==="bb"?bubble({bb:i},'<span lang="zh-CN">你好</span>'):k==="bg"?'<span class="pf-thumb" style="background-image:url('+PAINT[i]+'.webp)"></span>':k==="co"?'<b class="pf-ink co'+i+'">'+esc(p.name)+'</b>':'<span class="pf-title">'+(i?LOOKS.ti[i][0]:"Học viên "+level(p.lv))+'</span>';
const mineTile=()=>{const p=mine(),up=look().up;return '<label class="pf-item pf-up"'+(up?' data-on="1"':"")+'><span class="pf-art">'+(up?HP.face(p,"lg"):'<i class="pf-plus" aria-hidden="true"></i>')+'</span><strong>Ảnh của bạn</strong><small>'+(up?"Đang dùng, bấm để đổi":"Tải từ máy lên")+'</small><input type="file" id="pfFile" accept="image/*"></label>';};
const gridHtml=()=>{const p=mine(),h=have();return (C.tab==="av"?mineTile():"")+LOOKS[C.tab].map((x,i)=>{const ok=open(x),sel=(look()[C.tab]||0)===i&&!(C.tab==="av"&&look().up);return '<button type="button" class="pf-item'+(ok?"":" is-shut")+'" data-hp="pfPick" data-i="'+i+'" aria-pressed="'+sel+'" '+(ok?"":'aria-disabled="true"')+'><span class="pf-art">'+swatch(C.tab,i,p)+'</span><strong>'+x[0]+'</strong><small>'+(sel?"Đang dùng":ok?"Đã mở":ic("lock")+NEED[x[1]](x[2])+" · đang có "+num(h[x[1]]))+'</small></button>';}).join("");};
const mirror=()=>card(mine())+'<div class="pf-try"><span>Tin nhắn của bạn sẽ hiện như thế này</span><div class="ch-msg is-me">'+HP.face(mine(),"md")+'<div><div class="ch-by"><b class="co'+look().co+'">'+esc(mine().name)+'</b><small>'+esc(title(mine()))+'</small></div>'+bubble(look(),'<span lang="zh-CN">大家好！</span> Chào cả nhà!')+'</div></div></div>';
function dressPage(){
 return '<div class="hp-tools hp-back">'+link("← Tin nhắn","chat","secondary sm")+'</div><div class="pf-room"><section class="panel pf-mine" id="pfMine">'+mirror()+'</section><section class="panel pf-shop"><div class="pf-form"><label>Biệt danh<input id="pfName" maxlength="20" autocomplete="nickname" value="'+esc(nick())+'" placeholder="Tên mọi người nhìn thấy"></label><label>Lời giới thiệu<input id="pfBio" maxlength="80" autocomplete="off" value="'+esc(look().bio||"")+'" placeholder="Ví dụ: Đang ôn HSK 4, thích phim Trung"></label></div>'
  +'<p class="pf-saved" id="chSaved" role="status">'+(nick()?"Chọn là lưu ngay.":"Đặt biệt danh để hồ sơ hiện cho mọi người.")+'</p><div class="hp-tabs" role="group" aria-label="Phần muốn đổi">'+Object.keys(PART).map(k=>'<button type="button" data-hp="pfTab" data-k="'+k+'" aria-pressed="'+(C.tab===k)+'">'+PART[k]+'</button>').join("")+'</div><div class="pf-grid is-'+C.tab+'" id="pfGrid">'+gridHtml()+'</div></section></div>';
}
const redress=()=>{$("#pfMine").innerHTML=mirror();const g=$("#pfGrid");g.className="pf-grid is-"+C.tab;g.innerHTML=gridHtml();};
acts.pfTab=el=>{C.tab=el.dataset.k;document.querySelectorAll(".pf-shop .hp-tabs button").forEach(b=>b.setAttribute("aria-pressed",String(b===el)));redress();};
acts.pfPick=el=>{const i=+el.dataset.i,x=LOOKS[C.tab][i];if(!open(x)){say(x[0]+": "+NEED[x[1]](x[2]).toLowerCase()+" để mở.");return;}look()[C.tab]=i;if(C.tab==="av")delete look().up;redress();$('.pf-item[data-i="'+i+'"]')?.focus({preventScroll:true});changed();if(!nick()){say("Đặt biệt danh để hồ sơ hiện cho mọi người.");}};
document.addEventListener("change",e=>{const v=e.target.value;if(e.target.id==="pfFile"){const f=e.target.files[0];e.target.value="";if(!f)return;if(!nick()){say("Đặt biệt danh trước, rồi chọn ảnh.");$("#pfName")?.focus();return;}push().then(()=>crop(f,"a",i=>{look().up=i;redress();changed();})).catch(x=>say(why(x)));}if(e.target.id==="pfName"){if(!v.trim())return;HP.rename(v);redress();changed();}if(e.target.id==="pfBio"){look().bio=v.trim().slice(0,80);redress();changed();}});

HP.chat={C,P:C.p,esc,ic,num,api,why,mine,dressed,nick,look,push,card,title,level,bubble,NOBODY,zh,clock,dialog,photo,crop,view,dressPage};
/* the XP ranking: the learner's own picture, and the others' by the public id they share with the ranking */
HP.rankFace=r=>{const u=r.is_me?C.me:r.u,face=r.is_me?HP.face(mine()):HP.faceOf(u,r.display_name);return u?'<button type="button" class="ch-who" data-hp="chCard" data-u="'+esc(u)+'" aria-label="Hồ sơ của '+esc(r.display_name)+'">'+face+'</button>':'<span class="ch-who">'+face+'</span>';};
/* the card of the account page */
HP.myCard=(sub,extra)=>card(mine(),extra,"h1",sub);
})();
