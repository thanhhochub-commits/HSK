/* HSK HeZi games: Hạc Qua Suối (put the words of a sentence in order, each one a stepping stone) and Đèn Trời (hear a word, tap its sky lantern).
   Both register in HSKPlus.more (alone) and HSKPlus.vs (matches); hsk-games-v1.js shows them on the games page. */
(function(){
"use strict";
const HP=window.HSKPlus,{$,btn,link,acts,gloss,shuffle}=HP,S=HP.S,esc=x=>HP.A.esc(x),ic=k=>HP.A.ic(k),lang='lang="zh-CN"',HAC='<i class="hp-hac"></i>';
const back=()=>'<div class="hp-tools hp-back">'+link("← Tất cả game","games","secondary sm")+'</div>',level=()=>HP.A.state.level>=7?7:HP.A.state.level||1,on=k=>HP.A.urlPage()==="games"&&HP.param("play")===k;
const hearts=(n,all)=>Array.from({length:all},(_,i)=>'<i class="'+(i<n?"on":"")+'"></i>').join("")+'<span class="hp-sr">Còn '+n+' tim</span>',hearing=t=>'<button type="button" class="hp-say" data-hp="say" data-t="'+esc(t)+'" aria-label="Nghe '+esc(t)+'">'+ic("audio")+'</button>';
const again=(e,to)=>{e.classList.remove(to);void e.offsetWidth;e.classList.add(to);};
// Cache stage dimensions via ResizeObserver so animation frames never trigger forced layout reads.
const boxSize=typeof ResizeObserver==="function"?new ResizeObserver(entries=>{
 for(const {target,contentRect} of entries){
  target._w=Math.round(contentRect.width);
  target._h=Math.round(contentRect.height);
 }
}):null;
const watchBox=el=>{if(el&&!el._obs){el._obs=1;boxSize?.observe(el);}};
const unwatchBox=el=>{if(el&&el._obs){el._obs=0;boxSize?.unobserve(el);}};

/* ---------- Hạc Qua Suối ---------- */
let C=null,book=null;const ROUND=8,flock=window.HSKHac;
const stone=(w,cl)=>'<li class="'+(cl||"")+'"><b '+lang+'>'+esc(w)+'</b></li>';
HP.fordArt=()=>'<div class="fd-art" aria-hidden="true"><div class="hp-kite">'+HAC+'</div><ol class="fd-stones">'+["我","喜欢","中文"].map(w=>stone(w)).join("")+'</ol></div>';
function fordPage(){
 const best=S().best.cau;
 if(!C||C.vs)return HP.duel.lobby("cau","vs",HP.tran.art("cau"),fordPage.err?"Chưa tải được câu. Kiểm tra mạng rồi bấm lại.":HP.tran.err(),btn("Chơi một mình","fdStart","","secondary"),HP.vs.cau.rules);
 if(C.over)return back()+'<section class="panel hp-done"><p class="hp-dim">'+(C.record?"Kỷ lục mới":"Kỷ lục: "+(best||0)+" điểm")+'</p><h2 class="hp-big">'+C.score+' điểm</h2><p>Qua được '+C.done+' / '+ROUND+' suối, '+C.clean+' câu đúng ngay từ đầu.'+(C.xp?" +"+C.xp+" XP.":"")+'</p><div class="hp-tools">'+btn("Chơi lại","fdStart")+link("Về trang game","games","secondary")+'</div>'+(C.lost.length?'<h3>Câu cần xem lại</h3><ul class="hp-words fd-review">'+C.lost.map(q=>'<li>'+hearing(q.zh)+'<b '+lang+'>'+esc(q.zh)+'</b><i>'+esc(q.py)+'</i><span>'+esc(q.vi)+'</span></li>').join("")+'</ul><p class="small-note">Các câu này đã vào Sổ lỗi sai.</p>':"")+'</section>';
 return '<section class="fd-game hp-live" id="fdGame"><div class="fd-scene">'+fordBody('<div class="hp-hud"><b id="fdNo"></b><span id="fdPts"></span><span id="fdH" class="hp-hearts"></span>'+btn("Dừng","fdStop","","secondary sm")+'</div>')+'</div><div class="fd-tray" id="fdTray"></div></section>';
}
const fordBody=hud=>hud+'<div id="hpAir" aria-hidden="true"><div class="hp-kite" id="fdPlain">'+HAC+'</div></div><ol class="fd-stones" id="fdStones" aria-live="polite"></ol>';
const loadBook=async()=>book||(book=await fetch("hsk-cau-v1.json").then(r=>{if(!r.ok)throw Error("net");return r.json();}).then(rows=>{
 for(const l of Object.keys(rows)){
  const targets=new Set(HP.pool(+l).map(w=>w.h));
  rows[l]=rows[l].filter(([line])=>line.split(" ").some(w=>targets.has(w)));
  if(rows[l].length<ROUND)throw Error("Missing level "+l);
 }
 return rows;
}));
const fordNew=(list,vs)=>{unwatchBox(C?.sc);C={vs,log:[],list:list.map(x=>({w:x[0].split(" "),zh:x[0].replace(/ /g,"")+x[1],end:x[1],py:x[2],vi:x[3]})),i:0,n:0,hearts:5,score:0,done:0,clean:0,lost:[],bird:{x:-120,y:120,k:.18,way:.4,ph:0,amp:1,roll:0,pitch:.05,a:1}};HP.paint();window.scrollTo(0,0);};
acts.fdStart=async()=>{
 fordPage.err=false;
 try{await loadBook();}catch(_){C=null;fordPage.err=true;if(on("cau"))HP.paint();return;}
 if(!on("cau"))return;
 // sentences seen in the last rounds wait at the end of the queue
 const all=book[level()],seen=acts.fdStart.seen||(acts.fdStart.seen=new Set()),fresh=all.filter(x=>!seen.has(x[0]));if(fresh.length<ROUND)all.forEach(x=>seen.delete(x[0]));
 const list=shuffle((fresh.length<ROUND?all:fresh).slice()).slice(0,ROUND);list.forEach(x=>seen.add(x[0]));
 fordNew(list);
};
function fordAsk(){
 const q=C.list[C.i];C.n=0;C.bad=null;C.state="ask";C.bird.x=-120;
 let mix;do mix=HP.mix(q.w);while(mix.join()===q.w.join());C.mix=mix.map(t=>({t,used:false}));fordDraw();
}
function fordDraw(){
 if(!$("#fdTray"))return;const q=C.list[C.i],won=C.state==="won";
 $("#fdStones").innerHTML=q.w.map((w,i)=>i<C.n?stone(w,i===C.n-1&&!won?"is-new":""):'<li class="is-gap'+(i===C.n?" is-next":"")+'"><b aria-hidden="true">'+(won?"":"　")+'</b></li>').join("");
 $("#fdTray").innerHTML='<p class="fd-vi">'+esc(q.vi)+'</p>'+(C.state!=="ask"?'<p class="fd-zh">'+hearing(q.zh)+'<b '+lang+'>'+esc(q.zh)+'</b></p><p class="fd-py">'+esc(q.py)+'</p><div class="hp-tools">'+btn(C.vs?"Câu tiếp theo":C.hearts<=0||C.i+1>=ROUND?"Xem kết quả":"Qua suối tiếp theo","fdNext")+'</div>':'<div class="fd-words">'+C.mix.map((m,i)=>'<button type="button" class="hp-opt" data-hp="fdPick" data-i="'+i+'" '+lang+(m.used?" disabled":"")+'><span>'+esc(m.t)+'</span></button>').join("")+'</div>');
 fordHud();
}
function fordHud(){if(C.vs){HP.tran.score(C.score,C.done);return;}$("#fdNo").textContent="Câu "+(C.i+1)+"/"+ROUND;$("#fdPts").textContent=C.score+" điểm";$("#fdH").innerHTML=hearts(C.hearts,5);}
acts.fdPick=el=>{
 if(!C||C.over||C.state!=="ask"||C.lock>Date.now())return;const q=C.list[C.i],m=C.mix[+el.dataset.i];if(!m||m.used)return;
 if(m.t===q.w[C.n]){
  m.used=true;C.n++;C.score+=10;C.bird.push=1;el.disabled=true;HP.quiet(m.t);
  if(C.n===q.w.length){C.state="won";C.done++;if(!C.bad){C.clean++;C.score+=20;}C.log.push({h:q.zh,p:q.py,v:q.vi,ok:!C.bad});setTimeout(()=>HP.quiet(q.zh),500);if(C.vs){const me=C,at=C.i;setTimeout(()=>{if(C===me&&C.i===at)acts.fdNext();},2200);}}
  fordDraw();if(C.state==="won")$('[data-hp="fdNext"]')?.focus({preventScroll:true});return;
 }
 again(el,"is-no");again($("#fdStones"),"is-no");if(C.vs)C.lock=Date.now()+1200;else C.hearts--;
 if(!C.bad){C.bad=[...q.w.slice(0,C.n),m.t];const rest=q.w.slice();C.bad.forEach(t=>rest.splice(rest.indexOf(t),1));const wrong=C.bad.concat(rest).join("")+q.end,o=shuffle([q.zh,wrong]);C.lost.push(q);HP.missQ("Câu nào đúng thứ tự từ? "+q.vi,o,o.indexOf(q.zh),q.zh+" "+q.py,"Hạc Qua Suối");}
 if(C.hearts<=0){C.state="lost";fordDraw();}else fordHud();
};
acts.fdNext=()=>{if(!C||C.over||C.state==="ask")return;if(!C.vs&&(C.hearts<=0||C.i+1>=ROUND))return fordEnd();C.i=(C.i+1)%C.list.length;fordAsk();};
acts.fdStop=()=>fordEnd();
function fordEnd(){if(!C||C.over)return;unwatchBox(C.sc);C.over=true;C.xp=Math.min(60,C.done*3+C.clean*3);if(C.xp)HP.A.earn(C.xp,"games");if(C.score>(S().best.cau||0)){S().best.cau=C.score;C.record=true;}HP.A.save();if(on("cau")){HP.paint();window.scrollTo(0,0);}}
// the crane glides over the stone that was laid last; on the finished sentence it leaves for the far bank
function fordFly(ts){
 fordFly.id=0;
 if(!C||C.over){unwatchBox(C?.sc);fordFly.on=false;flock.length=0;return;}
 if(document.hidden){fordFly.last=0;return;}
 let sc=C.sc;if(!sc||!sc.isConnected){unwatchBox(sc);sc=C.sc=$("#fdStones")?.parentNode||null;watchBox(sc);}
 if(!sc){fordFly.on=false;flock.length=0;return;}
 const W=sc._w||(sc._w=sc.clientWidth);if(!W){fordFly.id=requestAnimationFrame(fordFly);return;}
 const dt=fordFly.last?Math.min(.05,(ts-fordFly.last)/1000):0,q=C.bird,small=W<600;fordFly.last=ts;
 if(C.spot!==C.n+"/"+C.i+C.state+W){C.spot=C.n+"/"+C.i+C.state+W;const box=$("#fdStones"),li=C.n?box.children[C.n-1]:null;C.to=C.state==="won"?W+260:li?box.offsetLeft+li.offsetLeft+li.offsetWidth/2:W*.08;C.top=box.offsetTop;}
 q.push=(q.push||0)*Math.exp(-1.6*dt);q.k=small?.135:.2;const v=(C.to-q.x)*(1-Math.exp(-(C.state==="won"?1.1:2.2)*dt));q.x+=v;
 const y=Math.max(C.vs?small?170:238:small?95:120,C.top-(small?48:74))-(C.state==="won"?(q.x/W)*70:0)-26*q.push+7*Math.sin(ts/900);q.y+=(y-q.y)*(1-Math.exp(-3*dt));
 q.amp+=((C.state==="lost"?.3:.62+.38*Math.max(q.push,Math.min(1,Math.abs(v)/(W*.004))))-q.amp)*Math.min(1,dt*3);q.ph+=dt*6.283*(.95+.5*q.amp);q.pitch=.05+.16*q.push;
 let plain=C.plain;if(!plain||!plain.isConnected)plain=C.plain=$("#fdPlain");
 if(plain)plain.style.transform="translate3d("+(q.x-75).toFixed(1)+"px,"+(q.y-60).toFixed(1)+"px,0)";
 flock.length=0;
 if(C.vs){
  // the opponent's crane crosses behind: ahead of the middle while it leads, back while it trails
  const o=C.rival||(C.rival={x:-80,y:150,k:.15,way:.4,ph:2,amp:1,roll:0,pitch:.05,a:1,push:0,sc:0}),s=HP.tran.scores();if(s[1]>o.sc){o.sc=s[1];o.push=1;}o.push*=Math.exp(-1.4*dt);o.k=small?.1:.16;
  o.x+=(W*(.5+.38*Math.max(-1,Math.min(1,(s[1]-s[0])/120)))-o.x)*(1-Math.exp(-1.2*dt));o.y+=((small?104:138)-14*o.push+7*Math.sin(ts/1100+2)-o.y)*(1-Math.exp(-2*dt));o.amp+=((.66+.34*o.push)-o.amp)*Math.min(1,dt*3);o.ph+=dt*6.283*(.95+.5*o.amp);o.pitch=.05+.14*o.push;
  flock.push(o);HP.tran.tag(1,o.x,o.y+(small?20:34));HP.tran.tag(0,q.x,q.y-(small?46:76));
 }
 flock.push(q);fordFly.id=requestAnimationFrame(fordFly);
}
HP.more.cau={title:["Hạc Qua Suối","Xếp các từ thành câu đúng để bắc đá cho hạc qua suối."],page:fordPage,left(){unwatchBox(C?.sc);C=null;},
 mount(fresh){loadBook().catch(()=>{});if(fresh&&C?.over){unwatchBox(C.sc);C=null;HP.paint();return;}if(!C||C.over||!$("#fdTray"))return;if(C.mix)fordDraw();else fordAsk();C.spot="";if(!fordFly.on){fordFly.on=true;fordFly.last=0;fordFly.id=requestAnimationFrame(fordFly);}}};

HP.vs.cau={name:"Hạc Qua Suối",rules:["Đọc nghĩa tiếng Việt rồi bấm các từ theo đúng thứ tự. Mỗi từ đúng là một tảng đá, đủ câu thì hạc qua suối.","Mỗi từ đúng được 10 điểm, cả câu không sai lần nào thêm 20 điểm.","Đấu 90 giây, hai bên xếp cùng một loạt câu, bấm sai phải chờ một nhịp. Hạc của ai nhiều điểm hơn thì bay trước. Hết giờ, ai nhiều điểm hơn thì thắng.","Chơi một mình có 8 câu và 5 tim.",HP.duel.XP],art:()=>HP.fordArt(),scene:t=>fordBody("")+t,box:()=>'<div class="fd-tray" id="fdTray"></div>',bot:[2.2,4.4,11],
 async start(v){try{await loadBook();}catch(_){fordPage.err=true;return;}if(on("cau")&&HP.tran.live(v))fordNew(HP.mix(book[v.level]),v);},log:()=>C?.log,stop(){if(C){unwatchBox(C.sc);C.over=true;}},left(){unwatchBox(C?.sc);C=null;}};

/* ---------- Đèn Trời ---------- */
let E=null;
HP.lampArt=()=>'<div class="dn-art" aria-hidden="true">'+[["听","l1"],["月亮","l2"],["朋友","l3"],["","l4"],["","l5"],["","l6"]].map(x=>'<span class="dn-lamp '+x[1]+'"><b '+lang+'>'+x[0]+'</b></span>').join("")+'</div>';
function lampPage(){
 const best=S().best.den;try{speechSynthesis.getVoices();}catch(_){}
 if(!E||E.vs)return HP.duel.lobby("den","vs",HP.tran.art("den"),HP.tran.err(),btn("Chơi một mình","dnStart",'data-m="3"',"secondary")+btn("Thong thả, không tính tim","dnStart",'data-m="0"',"secondary"),HP.vs.den.rules);
 if(E.over)return back()+'<section class="panel hp-done"><p class="hp-dim">'+(E.record?"Kỷ lục mới":"Kỷ lục: "+(best||0)+" điểm")+'</p><h2 class="hp-big">'+E.score+' điểm</h2><p>Nghe đúng '+E.right+' từ, chuỗi dài nhất '+E.top+'.'+(E.xp?" +"+E.xp+" XP.":"")+'</p><div class="hp-tools">'+btn("Chơi lại","dnStart",'data-m="'+E.mode+'"')+btn("Đổi cách chơi","dnHome","","secondary")+'</div>'+(E.lost.length?'<h3>Từ bạn nghe nhầm</h3><ul class="hp-words">'+E.lost.map(w=>'<li>'+hearing(w.h)+'<b '+lang+'>'+esc(w.h)+'</b><i>'+esc(w.p)+'</i><span>'+esc(w.v)+'</span></li>').join("")+'</ul><p class="small-note">Các từ này đã vào Sổ lỗi sai.</p>':"")+'</section>';
 return '<section class="dn-sky hp-live" id="dnSky"><div class="hp-hud"><b id="dnPts"></b><span id="dnRun"></span><span id="dnH" class="hp-hearts"></span>'+btn("Dừng","dnStop","","secondary sm")+'</div>'+LAMPS+earBox()+'</section>';
}
const LAMPS='<div id="dnAir"></div><p id="dnTell" class="dn-tell" aria-live="polite"></p>',earBox=()=>'<div class="dn-ear">'+btn(ic("audio")+' <span id="dnWord">Nghe lại</span>',"dnSay")+btn("Hiện pinyin","dnPy","","secondary sm")+'</div>';
const lampNew=(mode,vs)=>{
 unwatchBox(E?.sky);
 E={mode,vs,log:[],pool:HP.pool(vs?.level||HP.A.state.level||1).map(w=>({h:w.h,p:w.p,v:gloss(w.v),level:w.level,k:HP.plain(w.p)})),bag:[],up:[],target:null,score:0,right:0,run:0,top:0,hearts:3,lost:[],wait:.5};
 HP.paint();window.scrollTo(0,0);
};
acts.dnStart=el=>lampNew(+el.dataset.m);
acts.dnStop=()=>lampEnd();acts.dnHome=()=>{unwatchBox(E?.sky);E=null;HP.paint();};
acts.dnSay=()=>lampSay();acts.dnPy=()=>{if(E){E.py=!E.py;$('[data-hp="dnPy"]').textContent=E.py?"Ẩn pinyin":"Hiện pinyin";lampWord();}};
function lampSay(){if(!E?.w)return;E.mute=!HP.quiet(E.w.h);lampWord();}
// without a Chinese voice on the device the pinyin takes the place of the sound
function lampWord(){const e=$("#dnWord");if(e)e.textContent=E.w&&(E.py||E.mute)?E.w.p:"Nghe lại";}
function lampHud(){if(E.vs){HP.tran.score(E.score,E.right);strings();return;}$("#dnPts").textContent=E.score+" điểm";$("#dnRun").textContent=E.run>=3?"Chuỗi "+E.run:"";$("#dnH").innerHTML=E.mode?hearts(E.hearts,3):"Không tính tim";}
function lampAsk(W,H){
 if(!E.bag.length)E.bag=HP.mix(E.pool);
 const w=E.w=E.bag.pop(),n=Math.min(W<600||E.vs?4:6,3+Math.floor(E.right/4)),list=[w],ok=x=>list.every(y=>x.h!==y.h&&x.p!==y.p),others=HP.mix(E.pool);
 const near=others.filter(x=>x.k===w.k||x.h.length===w.h.length&&(x.k.slice(0,2)===w.k.slice(0,2)||x.k.slice(-3)===w.k.slice(-3)));
 for(const x of near.slice(0,40))if(list.length<Math.ceil(n/2)+1&&ok(x))list.push(x);
 for(const x of others){if(list.length>=n)break;if(ok(x))list.push(x);}
 const late=shuffle(list.map((_,i)=>i)),air=$("#dnAir"),frag=document.createDocumentFragment();
 E.up=HP.mix(list).map((x,i)=>{
  const el=document.createElement("button");el.type="button";el.className="dn-lamp";el.dataset.hp="dnPick";el.innerHTML='<b '+lang+' class="n'+x.h.length+'">'+esc(x.h)+'</b>';frag.appendChild(el);
  return {w:x,el,x:E.vs?W*.13+(i+.5)*W*.74/list.length:(i+.5)*W/list.length,y:H+10+late[i]*H*.045,s:Math.random()*6,v:1};
 });
 air.appendChild(frag);
 E.target=E.up.find(u=>u.w===w)||null;
 E.state="fly";E.pace=(H+160)/(E.mode||E.vs?Math.max(7,13-E.right*.18):18);$("#dnTell").textContent="";lampSay();
}
function lampTell(w){$("#dnTell").innerHTML='<b '+lang+'>'+esc(w.h)+'</b> '+esc(w.p)+' · '+esc(w.v);}
function lampClose(wait){E.state="rest";E.wait=wait;E.up.forEach(u=>{if(!u.won)u.el.classList.add("is-out");u.el.disabled=true;});}
function lampMiss(){E.run=0;E.log.push({...E.w,ok:false});if(!E.lost.some(x=>x.h===E.w.h))E.lost.push(E.w);HP.missWord(E.w,"Đèn Trời");if(E.mode)E.hearts--;lampHud();}
acts.dnPick=el=>{
 if(!E||E.state!=="fly")return;const u=E.up.find(x=>x.el===el);if(!u||u.off)return;
 if(u.w===E.w){u.won=true;u.el.classList.add("is-won");E.right++;E.run++;E.top=Math.max(E.top,E.run);E.score+=10+Math.min(20,Math.floor(E.run/3)*5);E.log.push({...E.w,ok:true});lampTell(E.w);lampClose(E.vs?1:1.5);lampHud();return;}
 u.off=true;el.disabled=true;el.classList.add("is-dark");lampMiss();if(E.mode&&E.hearts<=0){E.dead=true;lampTell(E.w);E.target?.el.classList.add("is-won");lampClose(2.4);}else if(E.vs){lampTell(E.w);lampClose(1.6);}else lampSay();
};
function lampFly(ts){
 lampFly.id=0;
 if(!E||E.over){unwatchBox(E?.sky);lampFly.on=false;return;}
 if(document.hidden){lampFly.last=0;return;}
 let sky=E.sky;if(!sky||!sky.isConnected){unwatchBox(sky);sky=E.sky=$("#dnAir")?.parentNode||null;watchBox(sky);}
 if(!sky){lampFly.on=false;return;}
 const W=sky._w||(sky._w=sky.clientWidth),H=sky._h||(sky._h=sky.clientHeight);if(!W||!H){lampFly.id=requestAnimationFrame(lampFly);return;}
 const dt=lampFly.last?Math.min(.05,(ts-lampFly.last)/1000):0,half=W<600?48:72;lampFly.last=ts;
 if(E.state!=="fly"&&(E.wait-=dt)<=0){E.up.forEach(u=>u.el.remove());E.up=[];E.target=null;if(E.dead){lampEnd();return;}lampAsk(W,H);}
 for(const u of E.up){
  u.v+=((u.won?6:u.off?-1.6:1)-u.v)*Math.min(1,dt*2.4);u.y-=E.pace*u.v*dt;
  u.el.style.transform="translate3d("+(u.x-half+Math.sin(ts/1300+u.s)*10).toFixed(1)+"px,"+u.y.toFixed(1)+"px,0) rotate("+(Math.sin(ts/1300+u.s+1)*2.4).toFixed(2)+"deg)";
 }
 if(E.state==="fly"&&E.target&&E.target.y<-half*2){lampMiss();lampTell(E.w);if(E.mode&&E.hearts<=0)E.dead=true;lampClose(2.2);}
 lampFly.id=requestAnimationFrame(lampFly);
}
function lampEnd(){if(!E||E.over)return;unwatchBox(E.sky);E.over=true;E.xp=Math.min(60,E.right*2);if(E.right)HP.A.earn(E.xp,"games");if(E.mode&&E.score>(S().best.den||0)){S().best.den=E.score;E.record=true;}HP.A.save();if(on("den")){HP.paint();window.scrollTo(0,0);}}
HP.more.den={title:["Đèn Trời","Nghe từ rồi chạm đúng chiếc đèn đang bay lên."],page:lampPage,left(){unwatchBox(E?.sky);E=null;},
 mount(fresh){if(fresh&&E?.over){unwatchBox(E.sky);E=null;HP.paint();return;}if(!E||E.over||!$("#dnAir"))return;const air=$("#dnAir");for(const u of E.up)air.appendChild(u.el);lampHud();lampWord();if(!lampFly.on){lampFly.on=true;lampFly.last=0;lampFly.id=requestAnimationFrame(lampFly);}}};

// each side ties one small lantern to its string for every word heard right
const cord=n=>'<div class="dn-cord '+(n?"op":"me")+'" data-cord="'+n+'"></div>';
function strings(){HP.tran.steps().forEach((n,i)=>{const el=$('[data-cord="'+i+'"]');while(el&&el.children.length<Math.min(n,18))el.insertAdjacentHTML("beforeend","<i></i>");});}
HP.vs.den={name:"Đèn Trời",rules:["Mỗi lượt bạn nghe một từ. Bấm chiếc đèn mang từ đó trước khi đèn bay khuất. Các từ nghe gần giống nhau hay đi cùng nhau.","Mỗi từ đúng được 10 điểm, đúng liền nhiều từ được thêm. Máy không có giọng tiếng Trung thì hiện pinyin thay tiếng.","Đấu 90 giây, hai bên nghe cùng một loạt từ. Mỗi từ đúng treo thêm một đèn vào dây đèn của mình. Hết giờ, ai nhiều điểm hơn thì thắng.","Chơi một mình có 3 tim. Chọn thong thả thì không tính tim.",HP.duel.XP],art:()=>HP.lampArt(),scene:t=>LAMPS+cord(0)+cord(1)+t,box:earBox,bot:[4,7.5,13],start:v=>lampNew(0,v),opp:()=>strings(),log:()=>E?.log,stop(){if(E){unwatchBox(E.sky);E.over=true;}},left(){unwatchBox(E?.sky);E=null;}};

document.addEventListener("visibilitychange",()=>{
 if(document.hidden)return;
 if(fordFly.on&&!fordFly.id){fordFly.last=0;fordFly.id=requestAnimationFrame(fordFly);}
 if(lampFly.on&&!lampFly.id){lampFly.last=0;lampFly.id=requestAnimationFrame(lampFly);}
});
HP.sentences=loadBook;
document.addEventListener("keydown",e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
 if($("#fdTray")&&/^[1-9]$/.test(e.key))$$pick('#fdTray [data-i="'+(e.key-1)+'"]');
 else if($("#dnAir")&&E&&!E.over){if(/^[1-6]$/.test(e.key)&&E.up[e.key-1])acts.dnPick(E.up[e.key-1].el);else if(e.key==="r"||e.key==="R")lampSay();}
});
function $$pick(q){const el=$(q);if(el&&!el.disabled)acts.fdPick(el);}
})();
