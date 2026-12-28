/* HSK HeZi games: Lật Thẻ (memory: a Hanzi card and the card with its meaning) and Cá Chép Vượt Vũ Môn (the missing word of a sentence; every right answer
   takes the koi over one ledge of the river, up to the dragon gate). Alone: HSKPlus.more, matches: HSKPlus.vs. */
(function(){
"use strict";
const HP=window.HSKPlus,{$,btn,link,acts,gloss,shuffle}=HP,S=HP.S,esc=x=>HP.A.esc(x),ic=k=>HP.A.ic(k),lang='lang="zh-CN"';
const back=()=>'<div class="hp-tools hp-back">'+link("← Tất cả game","games","secondary sm")+'</div>',on=k=>HP.A.urlPage()==="games"&&HP.param("play")===k,levelNow=v=>v?.level||HP.A.state.level||1;
const hearing=t=>'<button type="button" class="hp-say" data-hp="say" data-t="'+esc(t)+'" aria-label="Nghe '+esc(t)+'">'+ic("audio")+'</button>',hearts=(n,all)=>Array.from({length:all},(_,i)=>'<i class="'+(i<n?"on":"")+'"></i>').join("")+'<span class="hp-sr">Còn '+n+' tim</span>';
const review=l=>'<ul class="hp-words fd-review">'+l.map(x=>'<li>'+hearing(x.h)+'<b '+lang+'>'+esc(x.h)+'</b><i>'+esc(x.p)+'</i><span>'+esc(x.v)+'</span></li>').join("")+'</ul>';
const keep=(k,g,xp)=>{g.over=true;g.xp=Math.min(60,xp);if(g.xp)HP.A.earn(g.xp,"games");if(g.score>(S().best[k]||0)){S().best[k]=g.score;g.record=true;}HP.A.save();if(on(k)){HP.paint();window.scrollTo(0,0);}};
const done=(k,g,text,again,list,note)=>back()+'<section class="panel hp-done"><p class="hp-dim">'+(g.record?"Kỷ lục mới":"Kỷ lục: "+(S().best[k]||0)+" điểm")+'</p><h2 class="hp-big">'+g.score+' điểm</h2><p>'+text+(g.xp?" +"+g.xp+" XP.":"")+'</p><div class="hp-tools">'+btn("Chơi lại",again)+link("Về trang game","games","secondary")+'</div>'+(list.length?'<h3>'+note+'</h3>'+review(list):"")+'</section>';

/* ---------- Lật Thẻ ---------- */
let F=null;const PAIRS=6,BOARDS=3;
const face=(w,han)=>han?'<b '+lang+' class="n'+w.h.length+'">'+esc(w.h)+'</b><i>'+esc(w.p)+'</i>':'<span class="'+(w.v.length>22?"is-long":"")+'">'+esc(w.v)+'</span>';
const card=(inner,cl,attr)=>'<button type="button" class="lt-card '+cl+'" '+attr+'><span class="lt-in"><span class="lt-back"></span><span class="lt-face">'+inner+'</span></span></button>';
HP.flipArt=()=>'<div class="lt-art" aria-hidden="true">'+[["is-open f1","<b "+lang+">山</b><i>shān</i>"],["f2",""],["is-open f3","<span>núi</span>"],["f4",""]].map(x=>'<span class="lt-card '+x[0]+'"><span class="lt-in"><span class="lt-back"></span><span class="lt-face">'+x[1]+'</span></span></span>').join("")+'</div>';
const boardHtml=()=>'<div class="lt-board" id="ltBoard"></div>';
function flipPage(){
 if(!F||F.vs)return HP.duel.lobby("lat","vs",HP.tran.art("lat"),HP.tran.err(),btn("Chơi một mình","ltStart","","secondary")+link("Ghép thẻ mở sẵn","games?play=match","secondary"),HP.vs.lat.rules);
 if(F.over)return done("lat",F,"Ghép được "+F.right+" cặp sau "+F.turns+" lượt lật, chuỗi dài nhất "+F.top+".","ltStart",F.log,"Các từ trong ván");
 return '<section class="lt-game hp-live"><div class="lt-scene"><div class="hp-hud"><b id="ltNo"></b><span id="ltPts"></span><span id="ltTurns"></span>'+btn("Dừng","ltStop","","secondary sm")+'</div>'+boardHtml()+'<p class="lt-tell" id="ltTell" aria-live="polite"></p></div></section>';
}
function flipNew(vs){F={vs,log:[],bag:HP.mix(HP.pool(levelNow(vs))),board:0,right:0,turns:0,run:0,top:0,score:0};HP.paint();window.scrollTo(0,0);}
function deal(){
 const list=[];
 while(list.length<PAIRS){if(!F.bag.length)F.bag=HP.mix(HP.pool(levelNow(F.vs)));const w=F.bag.pop(),v=gloss(w.v);if(!list.some(x=>x.v===v||x.h===w.h||x.p===w.p))list.push({h:w.h,p:w.p,v,level:w.level});}
 F.board++;F.open=[];F.left=PAIRS;F.cards=HP.mix(list.flatMap(w=>[{w,han:true},{w,han:false}]));F.peek=true;draw();
 const me=F,b=F.board;setTimeout(()=>{if(F!==me||me.board!==b)return;me.peek=false;me.cards.forEach((_,i)=>show(i,false));},2600);
}
function draw(){
 const box=$("#ltBoard");if(!box||!F?.cards)return;
 box.innerHTML=F.cards.map((c,i)=>card(F.peek||c.up||c.won?face(c.w,c.han):"",(F.peek||c.up||c.won?"is-open":"")+(c.won?" is-won":""),'data-hp="ltFlip" data-i="'+i+'" style="--i:'+i+'" '+(c.won?"disabled ":"")+'aria-label="'+label(c,i)+'"')).join("");flipHud();
}
const label=(c,i)=>"Thẻ "+(i+1)+(F.peek||c.up||c.won?": "+esc(c.han?c.w.h:c.w.v):", đang úp");
function show(i,up){
 const c=F.cards[i],el=$('#ltBoard [data-i="'+i+'"]');c.up=up;if(!el)return;if(up)el.querySelector(".lt-face").innerHTML=face(c.w,c.han);else setTimeout(()=>{if(!c.up&&!c.won&&el.isConnected&&!el.classList.contains("is-open"))el.querySelector(".lt-face").innerHTML="";},420);
 el.classList.toggle("is-open",up||!!c.won);el.setAttribute("aria-label",label(c,i));
}
function flipHud(){
 if(F.vs){HP.tran.score(F.score,F.right);minis();return;}
 if($("#ltNo")){$("#ltNo").textContent="Bàn "+F.board+"/"+BOARDS;$("#ltPts").textContent=F.score+" điểm";$("#ltTurns").textContent=F.turns+" lượt";}
}
acts.ltStart=()=>flipNew();acts.ltStop=()=>flipEnd();
acts.ltFlip=el=>{
 if(!F||F.over||F.peek||F.open.length>1)return;const i=+el.dataset.i,c=F.cards[i];if(!c||c.won||c.up)return;
 show(i,true);F.open.push(i);if(c.han)HP.quiet(c.w.h);if(F.open.length<2)return;
 F.turns++;const [a,b]=F.open.map(j=>F.cards[j]),me=F;
 if(a.w===b.w){
  a.won=b.won=true;F.right++;F.left--;F.run++;F.top=Math.max(F.top,F.run);F.score+=20+Math.min(20,(F.run-1)*5);F.log.push({...a.w,ok:true});if(!c.han)HP.quiet(a.w.h);
  const both=F.open;F.open=[];setTimeout(()=>{if(F===me)both.forEach(j=>{const e=$('#ltBoard [data-i="'+j+'"]');e?.classList.add("is-won");if(e)e.disabled=true;});},380);
  $("#ltTell").innerHTML='<b '+lang+'>'+esc(a.w.h)+'</b> '+esc(a.w.p)+' · '+esc(a.w.v);
  if(!F.left)setTimeout(()=>{if(F!==me||me.over)return;if(!me.vs&&me.board>=BOARDS)flipEnd();else deal();},1300);
 }else{F.run=0;setTimeout(()=>{if(F!==me)return;const l=me.open;me.open=[];l.forEach(j=>show(j,false));},1000);}
 flipHud();
};
function flipEnd(){if(F&&!F.over)keep("lat",F,F.right*2);}
HP.more.lat={title:["Lật Thẻ","Nhớ vị trí, lật đúng cặp chữ Hán và nghĩa."],page:flipPage,left(){F=null;},mount(fresh){if(fresh&&F?.over){F=null;HP.paint();return;}if(!F||F.over||!$("#ltBoard"))return;if(F.cards)draw();else deal();}};
// in a match both tables are in view: yours in full, small tables show the pairs each side has found
const mini=(n,name)=>'<div class="lt-mini '+(n?"op":"me")+'"><small>'+esc(name)+'</small><div data-mini="'+n+'">'+'<i></i>'.repeat(PAIRS*2)+'</div></div>';
function minis(){HP.tran.steps().forEach((p,n)=>{const el=$('[data-mini="'+n+'"]');if(!el)return;const up=(p%PAIRS||(p?PAIRS:0))*2;[...el.children].forEach((x,i)=>x.classList.toggle("on",i*5%12<up));});}
HP.vs.lat={name:"Lật Thẻ",rules:["Mỗi bàn có 6 cặp thẻ: chữ Hán và nghĩa. Thẻ mở ra vài giây để bạn nhớ, rồi úp lại.","Lật hai thẻ mỗi lượt. Đúng cặp được 20 điểm, đúng liền nhiều cặp được thêm.","Đấu 90 giây, hai bên có cùng các bàn thẻ, xong bàn này sang bàn khác. Bàn nhỏ bên phải cho thấy đối thủ đã mở được mấy cặp. Hết giờ, ai nhiều điểm hơn thì thắng.","Chơi một mình có 3 bàn, không giới hạn giờ.",HP.duel.XP],art:()=>HP.flipArt(),scene:t=>boardHtml()+t,
 box:()=>'<div class="lt-race">'+mini(0,"Bạn")+'<p class="lt-tell" id="ltTell" aria-live="polite"></p>'+mini(1,"Đối thủ")+'</div>',bot:[4.6,8.4,25],start:v=>flipNew(v),opp:()=>minis(),log:()=>F?.log,stop(){if(F)F.over=true;},left(){F=null;}};

/* ---------- Cá Chép Vượt Vũ Môn ---------- */
let Q=null,err=false;const GATE=12;HP.vs.ca={goal:GATE};
HP.dragonArt=()=>'<div class="dragon-falls" role="img" aria-label="Cá chép vượt thác hóa rồng"><canvas class="ca-river" data-victory="1"></canvas></div>';
HP.koiArt=()=>'<div class="ca-art" aria-hidden="true"><canvas class="ca-river" data-demo="1"></canvas></div>';
const river='<canvas class="ca-river" aria-hidden="true"></canvas>';
function koiPage(){
 if(!Q||Q.vs)return HP.duel.lobby("ca","vs",HP.tran.art("ca"),err?"Chưa tải được câu. Kiểm tra mạng rồi bấm lại.":HP.tran.err(),btn("Chơi một mình","caStart","","secondary"),HP.vs.ca.rules);
 if(Q.over)return (Q.p>=GATE?HP.dragonArt():"")+done("ca",Q,(Q.p>=GATE?"Cá chép đã hóa rồng! ":"Cá chép vượt được "+Q.p+"/"+GATE+" tầng thác. ")+"Đúng "+Q.right+" câu.","caStart",Q.lost,"Câu cần xem lại");
 return '<section class="fd-game ca-game hp-live"><div class="ca-scene">'+river+'<div class="hp-hud"><b id="caNo"></b><span id="caPts"></span><span id="caH" class="hp-hearts"></span>'+btn("Dừng","caStop","","secondary sm")+'</div></div><div class="fd-tray ca-tray" id="caBox"></div></section>';
}
async function koiNew(vs){
 let book;try{book=await HP.sentences();err=false;}catch(_){err=true;if(on("ca"))HP.paint();return;}
 if(!on("ca")||vs&&!HP.tran.live(vs))return;
 const targets=new Set(HP.pool(levelNow(vs)).map(w=>w.h));
 const all=book[levelNow(vs)>=7?7:levelNow(vs)].map(x=>({w:x[0].split(" "),end:x[1],zh:x[0].replace(/ /g,"")+x[1],py:x[2],vi:x[3]}));
 Q={vs,log:[],all,targets,words:[...targets],bag:[],p:0,right:0,run:0,score:0,hearts:5,lost:[]};HP.paint();window.scrollTo(0,0);
}
function koiAsk(){
 if(!Q.bag.length)Q.bag=HP.mix(Q.all);
 const s=Q.s=Q.bag.pop(),from=s.w.map((w,i)=>i).filter(i=>Q.targets.has(s.w[i]));
 Q.gap=from[Math.floor(HP.rnd()*from.length)];const w=s.w[Q.gap],others=HP.mix(Q.words).filter(x=>!s.w.includes(x)&&/^[\u3400-\u9fff]+$/.test(x)),same=others.filter(x=>x.length===w.length);
 const opts=HP.mix([w,...[...same,...others.filter(x=>x.length!==w.length)].slice(0,3)]);Q.q={opts,a:opts.indexOf(w),zh:true};Q.pick=null;koiDraw();
}
function koiDraw(){
 const box=$("#caBox");if(!box||!Q?.s)return;const s=Q.s,shown=Q.pick!=null;
 box.innerHTML='<p class="fd-vi">'+esc(s.vi)+'</p><p class="ca-zh" '+lang+'>'+s.w.map((w,i)=>i===Q.gap?'<b class="'+(shown?Q.pick===Q.q.a?"ok":"no":"")+'">'+(shown?esc(w):"　　")+'</b>':esc(w)).join("")+esc(s.end)+'</p>'+HP.optsHtml(Q.q,"caPick",Q.pick);
 if(Q.vs)HP.tran.score(Q.score,Q.p);else if($("#caNo")){$("#caNo").textContent="Thác "+Q.p+"/"+GATE;$("#caPts").textContent=Q.score+" điểm";$("#caH").innerHTML=hearts(Q.hearts,5);}
}
acts.caStart=()=>koiNew();acts.caStop=()=>koiEnd();
acts.caPick=el=>{
 if(!Q||Q.over||Q.pick!=null)return;const s=Q.s,ok=(Q.pick=+el.dataset.i)===Q.q.a,me=Q;Q.log.push({h:s.zh,p:s.py,v:s.vi,ok});
 if(ok){Q.right++;Q.run++;Q.p++;Q.score+=10+Math.min(20,Math.floor(Q.run/3)*5);HP.quiet(s.zh);}
 else{Q.run=0;if(Q.p)Q.p--;if(!Q.vs)Q.hearts--;Q.lost.push({h:s.zh,p:s.py,v:s.vi});HP.missQ("Điền từ còn thiếu: "+s.w.map((w,i)=>i===Q.gap?"＿＿":w).join("")+s.end+" ("+s.vi+")",Q.q.opts,Q.q.a,s.zh+" "+s.py,"Cá Chép Vượt Vũ Môn");}
 koiDraw();const last=Q.p>=GATE||!Q.vs&&Q.hearts<=0;
 setTimeout(()=>{if(Q!==me||me.over)return;if(last){if(!me.vs)koiEnd();return;}koiAsk();},last?1900:ok?1150:2100);
};
function koiEnd(){if(Q&&!Q.over)keep("ca",Q,Q.right*3);}
HP.more.ca={title:["Cá Chép Vượt Vũ Môn","Chọn đúng từ còn thiếu để cá chép nhảy qua từng tầng thác tới cổng rồng."],page:koiPage,left(){Q=null;},mount(fresh){HP.sentences().catch(()=>{});if(fresh&&Q?.over){Q=null;HP.paint();return;}if(!Q||Q.over||!$("#caBox"))return;if(Q.s)koiDraw();else koiAsk();}};
HP.vs.ca={goal:GATE,name:"Cá Chép Vượt Vũ Môn",rules:["Đọc nghĩa tiếng Việt, chọn từ còn thiếu trong câu tiếng Trung.","Đúng một câu, cá chép nhảy qua một tầng thác. Sai thì cá trôi lùi một tầng thác.","Cổng rồng ở sau tầng thác thứ 12. Đấu 90 giây, hai cá chép cùng bơi trên một dòng sông, ai qua cổng trước thì thắng ngay. Hết giờ, ai đi xa hơn thì thắng.","Chơi một mình có 5 tim, không giới hạn giờ.",HP.duel.XP],art:()=>HP.koiArt(),scene:t=>river+t,box:()=>'<div class="fd-tray ca-tray" id="caBox"></div>',bot:[4.6,8,12],start:v=>koiNew(v),log:()=>Q?.log,stop(){if(Q)Q.over=true;},left(){Q=null;}};

/* ---------- the river ---------- */
const pic=n=>{const i=new Image();i.src=n;return i;};let art=null,tile=null;
const TAU=Math.PI*2,mixN=(a,b,k)=>a+(b-a)*k,noise=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x);};
function ripples(){
 const c=document.createElement("canvas");c.width=1200;c.height=300;const g=c.getContext("2d");g.lineCap="round";
 for(let i=0;i<150;i++){const x=noise(i)*1200,y=noise(i+500)*290+5,l=30+noise(i+900)*120,light=noise(i+77)>.45;g.strokeStyle=light?"#fdfaf0":"#2f4a4d";g.globalAlpha=light?.16+.4*noise(i+3):.08+.2*noise(i+3);g.lineWidth=1+2.6*noise(i+40);for(const o of [0,-1200]){g.beginPath();g.moveTo(x+o,y);g.quadraticCurveTo(x+o+l*.5,y-5-6*noise(i+9),x+o+l,y+3);g.stroke();}}
 return c;
}
// a koi seen from above at a slant, swimming to the right; every part hangs on one bending spine
function koi(g,x,y,L,t,o){
 const N=22,wave=o.leap?.7:1,W=[],P=[],w=s=>L*.118*Math.pow(Math.sin(Math.PI*Math.pow(.05+.93*s,.62)),.72)*(s>.72?1-.35*(s-.72)/.28:1);
 for(let i=0;i<=N;i++){const s=i/N,a=L*(.012+.105*Math.pow(s,1.7))*wave*Math.sin(t*o.rate-s*4.4)+L*.10*o.bend*Math.pow(s-.4,2)*4;P.push([L*(.46-s*.80),a]);W.push(w(s));}
 const n=i=>{const a=P[Math.max(0,i-1)],b=P[Math.min(N,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [-(b[1]-a[1])/l,(b[0]-a[0])/l];},at=(s,k)=>{const f=Math.min(N-.001,s*N),i=Math.floor(f),r=f-i,m=n(i);const cx=mixN(P[i][0],P[i+1][0],r),cy=mixN(P[i][1],P[i+1][1],r),ww=mixN(W[i],W[i+1],r)*k;return [cx+m[0]*ww,cy+m[1]*ww];};
 g.save();g.translate(x,y);g.rotate(o.tilt);g.scale(1,.74);
 const fin=(s,side,len,wide,sweep,a)=>{const b=at(s,side*.8),e=at(Math.min(.99,s+.14),side*.8);g.beginPath();g.moveTo(b[0],b[1]);g.quadraticCurveTo(b[0]-len*.1,b[1]-side*wide*.9,b[0]-len*sweep,b[1]-side*wide);g.quadraticCurveTo(b[0]-len,b[1]-side*wide*.72,e[0],e[1]);g.closePath();g.globalAlpha=a;g.fillStyle=o.fin;g.fill();g.globalAlpha=a*.7;g.strokeStyle=o.ink;g.lineWidth=L*.004;for(let k=1;k<6;k++){g.beginPath();g.moveTo(mixN(b[0],e[0],k/7),mixN(b[1],e[1],k/7));g.lineTo(b[0]-len*(sweep*(1-k/7)+k/7*.8),b[1]-side*wide*(1-.2*k/6));g.stroke();}};
 const row=.5+.5*Math.sin(t*o.rate*.5);
 fin(.24,1,L*.17,L*(.13+.05*row),.75,.62);fin(.24,-1,L*.17,L*(.18-.05*row),.75,.62);fin(.56,1,L*.09,L*.07,.9,.5);fin(.56,-1,L*.09,L*.07,.9,.5);
 // tail: two trailing lobes that lag behind the body
 const b=P[N],m=P[N-3],d=Math.atan2(b[1]-m[1],b[0]-m[0])+.5*wave*Math.sin(t*o.rate-5.4);g.save();g.translate(b[0],b[1]);g.rotate(d);
 for(const k of [1,-1]){g.beginPath();g.moveTo(-L*.03,0);g.bezierCurveTo(L*.05,k*L*.03,L*.10,k*L*.10,L*.215,k*L*.118);g.bezierCurveTo(L*.185,k*L*.07,L*.16,k*L*.03,L*.105,0);g.closePath();g.globalAlpha=.78;g.fillStyle=o.fin;g.fill();g.globalAlpha=.5;g.strokeStyle=o.ink;g.lineWidth=L*.004;for(let j=1;j<6;j++){g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(L*.08,k*L*.03*j/3,L*(.11+.017*j),k*L*(.022*j));g.stroke();}}
 g.restore();
 const body=()=>{g.beginPath();const a=[];for(let i=0;i<=N;i++){const m=n(i);a.push([P[i][0]+m[0]*W[i],P[i][1]+m[1]*W[i]]);}for(let i=N;i>=0;i--){const m=n(i);a.push([P[i][0]-m[0]*W[i],P[i][1]-m[1]*W[i]]);}const h=P[0];g.moveTo(h[0]+L*.012,h[1]);for(let i=0;i<a.length;i++){const c=a[i],e=a[i+1]||[h[0]+L*.012,h[1]];g.quadraticCurveTo(c[0],c[1],(c[0]+e[0])/2,(c[1]+e[1])/2);}g.closePath();};
 g.globalAlpha=1;body();const f=g.createLinearGradient(0,-L*.12,0,L*.13);f.addColorStop(0,o.skin[0]);f.addColorStop(.42,o.skin[1]);f.addColorStop(1,o.skin[2]);g.fillStyle=f;g.fill();
 g.save();body();g.clip();
 for(const p of o.spots){g.beginPath();for(let k=0;k<=14;k++){const q=k/14*TAU,r=1+.26*Math.sin(q*3+p[0]*20)+.14*Math.sin(q*5+p[1]*9),c=at(Math.max(.01,Math.min(.985,p[0]+Math.cos(q)*p[2]*r)),p[1]+Math.sin(q)*p[3]*r);k?g.lineTo(c[0],c[1]):g.moveTo(c[0],c[1]);}g.closePath();g.globalAlpha=.93;g.fillStyle=p[4];g.fill();}
 g.strokeStyle=o.ink;g.lineWidth=L*.0034;g.globalAlpha=.2;for(let i=5;i<20;i++)for(let k=-3;k<=3;k++){const c=at(i/22+(k%2?.022:0),k/3.4);g.beginPath();g.arc(c[0],c[1],L*.017,Math.PI*.6,Math.PI*1.4);g.stroke();}
 g.globalAlpha=.5;g.strokeStyle="#fff";g.lineWidth=L*.016;g.beginPath();for(let i=3;i<17;i++){const c=at(i/22,-.55);i>3?g.lineTo(c[0],c[1]):g.moveTo(c[0],c[1]);}g.stroke();g.restore();
 g.globalAlpha=.85;g.strokeStyle=o.ink;g.lineWidth=L*.0085;g.lineJoin="round";body();g.stroke();
 // back fin, gill, eyes, barbels
 g.globalAlpha=.8;g.fillStyle=o.back;g.beginPath();for(let i=0;i<=8;i++){const c=at(.34+.03*i,-.05-.3*Math.sin(i/8*Math.PI));i?g.lineTo(c[0],c[1]):g.moveTo(c[0],c[1]);}for(let i=8;i>=0;i--){const c=at(.34+.03*i,.05);g.lineTo(c[0],c[1]);}g.fill();
 g.globalAlpha=.45;g.lineWidth=L*.006;for(const k of [1,-1]){const a=at(.17,k*.95),c=at(.2,k*.2),e=at(.225,k*.55);g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(e[0],e[1],c[0],c[1]);g.stroke();}
 g.globalAlpha=1;for(const k of [1,-1]){const c=at(.085,k*.8);g.fillStyle="#fdf6e4";g.beginPath();g.arc(c[0],c[1],L*.0135,0,TAU);g.fill();g.fillStyle="#0f1416";g.beginPath();g.arc(c[0]+L*.003,c[1],L*.0088,0,TAU);g.fill();const h=at(.02,k*.8);g.globalAlpha=.8;g.lineWidth=L*.005;g.beginPath();g.moveTo(h[0],h[1]);g.quadraticCurveTo(h[0]+L*.03,h[1]-k*L*.004,h[0]+L*.034,h[1]-k*L*(.026+.006*Math.sin(t*3)));g.stroke();g.globalAlpha=1;}
 g.restore();
}
const RED="#c6351f",SKIN=[{ink:"#1b1f22",skin:["#d9d6cb","#fffdf5","#c9cbc2"],fin:"#f3e3d2",back:"#a92a17",spots:[[.1,0,.075,.62,RED],[.36,-.2,.12,.8,"#cf3f24"],[.64,.25,.09,.75,RED],[.86,-.1,.05,.8,"#cf3f24"]]},{ink:"#101517",skin:["#2f3a3f","#59686c","#20292d"],fin:"#6d7b7d",back:"#12181b",spots:[[.07,.1,.05,.5,"#d9a441"],[.3,.3,.1,.6,"#e2b04f"],[.55,-.35,.1,.6,"#d9a441"],[.8,.2,.07,.6,"#e2b04f"]]}];
// Water accelerates down the rock face and breaks into spray at the pool.
function cascade(g,x,y,w,h,t){
 g.save();g.translate(x,y);g.scale(w,h);

 const shade=g.createLinearGradient(0,0,0,1);
 for(const [p,c] of [[0,"#f5fbf100"],[.1,"#f1fff8"],[.46,"#c4e2df"],[.82,"#e1f8f3"],[1,"#ffffff00"]])shade.addColorStop(p,c);
 g.strokeStyle=shade;g.lineCap="round";
 for(let i=0;i<88;i++){
  const u=noise(i+2)-.5,z=noise(i+80),k=.09+noise(i+84)*.26,a=(noise(i+400)+t*(.56+noise(i+100)*.51))%1;
  const at=b=>[u*(.76+b*.35)+k*(.65-Math.sqrt(b))+.013*Math.sin(b*18+i+t*4),b+.15*u+.05*Math.sin(u*12)];
  g.globalAlpha=(1-1.91*Math.abs(u))*(.3+.51*z);g.lineWidth=.018+z*.034;
  g.beginPath();g.moveTo(...at(.01));for(let j=1;j<=9;j++)g.lineTo(...at(j/9));g.stroke();
  g.globalAlpha=.2+z*.6;g.lineWidth=.003+.008*z;g.beginPath();g.moveTo(...at(a*a));g.lineTo(...at(Math.min(1,a*a+.035+z*.14)));g.stroke();
 }
 g.scale(1,w/h);
 const mist=g.createRadialGradient(0,0,0,0,0,.19);mist.addColorStop(0,"#fafff9");mist.addColorStop(1,"#e1f6f000");
 g.fillStyle=mist;
 for(let i=0;i<38;i++){
  const a=(noise(i)+t*.85)%1,u=noise(i+60)-.5,dx=u*(1+a*.42)-.09,dy=h/w*(.94+u*.12)-4*a*(1-a)*noise(i+52)*.16;
  g.globalAlpha=(1-a)*.65;g.translate(dx,dy);g.fillRect(-.2,-.2,.4,.4);g.translate(-dx,-dy);
 }
 g.restore();
}
function ascent(g,W,H,t){
 const a=still.matches?1:Math.min(1,t/1.6),r=Math.min(W/680,H/315),cx=W*.5,cy=H*(.83-.42*Math.sin(a*Math.PI/2));
 if(a<.64)koi(g,cx,cy,146*r,t,{...SKIN[0],tilt:-1.24,bend:.5,leap:true,rate:8});
 const flash=Math.max(0,1-Math.abs(a-.58)*4);
 g.save();g.translate(cx,cy);g.scale(r,r);
 if(a>.46){
 g.save();g.globalAlpha=Math.min(1,(a-.46)*4);g.scale(.22+.78*a,.22+.78*a);
 g.rotate((a-1)*1.35);
 const point=i=>[208-i*4.4,54*Math.sin(i*.105-t*2)-32+i*.59];
 function line(c,w,...points){g.strokeStyle=c;g.lineWidth=w;g.beginPath();points.forEach(p=>g.lineTo(...p));g.stroke()}
 g.lineCap="round";g.lineJoin="round";
 for(let i=105;i>=0;i--){
  const [x,y]=point(i),d=21*Math.min(1,(106-i)/37);
  g.save();g.translate(x,y);g.rotate(Math.atan2(point(i-1)[1]-y,4.4));
  if(i%3===0)line("#ae3f1b",4,[0,-d*.6],[-11,-d*1.47],[-3,-d*.6]);
  if(i===21||i===66){line("#9a481b",11,[0,8],[-20,31],[3,51]);for(let j=-1;j<=1;j++)line("#ffe299",3,[3,51],[16,53+9*j])}
  const gold=g.createLinearGradient(0,-d,0,d);gold.addColorStop(0,"#9b3818");gold.addColorStop(.43,"#ef8e20");gold.addColorStop(.76,"#ffdc76");gold.addColorStop(1,"#fff5ce");
  g.fillStyle=gold;g.beginPath();g.ellipse(0,0,6,d,0,0,TAU);g.fill();
  if(i%3===0){g.strokeStyle="#9d481d";g.lineWidth=1.4;g.beginPath();g.arc(-5,0,d*.63,-1.2,1.2);g.stroke()}
  g.restore();
 }
 g.translate(...point(0));
 for(const s of [-1,1]){
  line("#813017",9,[0,0],[-30,30*s],[-60,34*s]);
  line("#ffdc80",5,[0,0],[-30,30*s],[-60,34*s]);line("#ffdc80",4,[-36,31*s],[-47,47*s]);
  for(let j=0;j<6;j++)line(j%2?"#d44a18":"#ffb62c",9,[0,j*s*4],[-44-j*4,(j*7+6)*s]);
 }
 g.fillStyle="#ffc454";g.strokeStyle="#853113";g.lineWidth=3;
 g.beginPath();g.moveTo(-19,-23);g.lineTo(10,-26);g.lineTo(24,-11);g.lineTo(48,-13);g.lineTo(52,4);g.lineTo(21,6);g.lineTo(45,15);g.lineTo(37,22);g.lineTo(-14,19);g.closePath();g.fill();g.stroke();
 for(const [x,y,d,c] of [[9,-10,8,"#fff5be"],[11,-10,5,"#231915"],[40,-7,3,"#672810"]]){g.fillStyle=c;g.beginPath();g.arc(x,y,d,0,TAU);g.fill()}
 line("#922b16",5,[-10,-24],[18,-16]);
 for(const s of [-1,1]){g.strokeStyle="#ffda73";g.lineWidth=2;g.beginPath();g.moveTo(43,0);g.bezierCurveTo(100,s*25,-18,s*(90+Math.sin(t*3)*12),-80,s*56);g.stroke()}
 g.restore();
 }
 const glow=g.createRadialGradient(0,0,1,0,0,200);glow.addColorStop(0,"#fffde6");glow.addColorStop(1,"#ffc43100");g.globalAlpha=flash;g.fillStyle=glow;g.fillRect(-200,-200,400,400);
 g.fillStyle="#ffdf89";for(let i=0;i<58;i++){const k=(t*.46+noise(i))%1;g.globalAlpha=1-k;g.beginPath();g.arc(Math.cos(i*4)*310*k,Math.sin(i*4)*160*k,1+noise(i)*3,0,TAU);g.fill()}
 g.restore();
}
function demoRatio(cv){return cv.dataset.demo?1:navigator.hardwareConcurrency<=4?1.25:2}
function flow(cv,now){
 const st=cv.st||(cv.st={t:0,last:now,cam:0,drops:[],fish:[0,1].map(i=>({x:0,to:0,from:0,k:1,ph:i*2.4,seen:0}))}),W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;
 const dpr=Math.min(demoRatio(cv),window.devicePixelRatio||1);if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}
 const dt=Math.min(.05,Math.max(0,(now-st.last)/1000)),t=st.t+=dt,g=cv.getContext("2d"),demo=cv.dataset.demo,small=W<600,under=demo&&small&&cv.closest(".hp-f5");st.last=now;
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
 const top=H*(under?.64:.4),low=H-top,step=demo?W*.24:Math.max(170,W*.3),L=Math.min(low*(under?1.1:demo?.74:.95),W*(small?.42:demo?.3:.25)),vs=!demo&&!!cv.closest("#hpDuel"),p=demo?[1,.45]:vs?HP.tran.steps():[Q?.p||0,0],n=demo||vs?2:1;
 // positions: a step forward is a leap, a step back is a slide with the stream
 for(let i=0;i<n;i++){const f=st.fish[i];if(p[i]!==f.to){f.from=f.x;f.up=p[i]>f.to;f.to=p[i];f.k=0;}if(f.k<1){f.k=Math.min(1,f.k+dt/(f.up?1.05:1.3));const e=f.k<.5?2*f.k*f.k:1-Math.pow(-2*f.k+2,2)/2;f.x=mixN(f.from,f.to,e);}else f.x=f.to;}
 if(demo&&!st.set){st.set=1;st.fish.forEach((f,i)=>{f.x=f.to=p[i];f.k=1;});}
 st.cam+=((demo?.62:Math.max(0,st.fish[0].x))-st.cam)*(1-Math.exp(-(demo?9:3.2)*dt));
 const x0=W*(demo?.5:small?.36:.34),X=(s,y)=>x0+(s-st.cam)*step+(y-H*.7)*-.16;
 const win=cv.dataset.victory;
 if(!win)cascade(g,W*.52,H*.19,W*.12,H*.29,t);
 // water
 const f=g.createLinearGradient(0,top-H*.09,0,H);f.addColorStop(0,"rgba(196,208,199,0)");f.addColorStop(.2,"rgba(178,196,188,.94)");f.addColorStop(.6,"#8aa7a1");f.addColorStop(1,"#5f827f");g.fillStyle=f;g.fillRect(0,top-H*.09,W,H);
 tile=tile||ripples();
 [[top,low*.24,.42,.5],[top+low*.2,low*.36,.7,.8],[top+low*.5,low*.52,1.1,1]].forEach(([y,h,k,a])=>{const w=1200*k,off=((st.cam*step*(.6+.4*k)+t*46*k+st.fish[0].x*0)%w+w)%w;g.globalAlpha=a;for(let x=-off;x<W;x+=w)g.drawImage(tile,x,y,w,h);});g.globalAlpha=1;
 const goal=demo?1.62:GATE+.55,G=art.gate,gy=top+low*.2,gw=Math.min((gy-(under?H*.44:demo?H*.04:small?84:70))*760/640,W*(small?.8:.6)),gh=gw*640/760,gx=X(goal,gy);
 if(!win&&gx<W+gw&&G.complete&&G.naturalWidth){g.globalAlpha=.22;g.save();g.translate(gx,gy+2);g.scale(1,-.34);g.drawImage(G,-gw/2,-gh,gw,gh);g.restore();g.globalAlpha=1;g.drawImage(G,gx-gw/2,gy-gh,gw,gh);}
 const E=art.edge;if(!win&&E.complete&&E.naturalWidth)for(let s=demo?0:0;s<(demo?2:GATE);s++){const h=low*1.08,w=h*420/620,x=X(s+.5,H*.7);if(x>-w&&x<W+w)g.drawImage(E,x-w*.55,top-low*.03,w,h);}
 if(win){cascade(g,W*.5,H*.22,Math.min(W*.58,H*.95),H*.62,t);ascent(g,W,H,t);return}
 for(let j=0;j<(demo?2:GATE);j++){
  const x=X(j+.5,H*.7);
  if(x>-step&&x<W+step) cascade(g,x,top+low*.08,Math.min(step*.65,low*.85),low*.76,t+j*.23);
 }
 const order=n>1?[1,0]:[0];
 for(const i of order){
  const q=st.fish[i],y0=top+low*(n===1?.62:i?.34:.76),k=i?.84:1,air=q.k<1&&q.up?Math.sin(Math.PI*q.k):0,size=L*k*(1+.12*air),sway=Math.sin(t*.8+i*2);let x=X(q.x,y0)+sway*size*.05,y=y0+Math.sin(t*1.1+i)*size*.025;
  if(i)x=Math.max(size*.32,Math.min(W-size*.3,x));
  const lift=air*Math.min(low*.69,size*1.35),tilt=q.k<1&&q.up?-.62*Math.cos(Math.PI*q.k):q.k<1?.1:.03*Math.sin(t*.9+i);
  g.globalAlpha=.2*(1-.4*air);g.fillStyle="#16282b";g.beginPath();g.ellipse(x-size*.03,y+size*.10+air*size*.05,size*.42*(1-.2*air),size*.085,0,0,TAU);g.fill();
  if(q.up&&q.k<1){if(!q.out){q.out=1;splash(st,x-size*.1,y,size);}if(q.k>.86&&!q.in){q.in=1;splash(st,x+size*.15,y,size);}}else q.out=q.in=0;
  g.globalAlpha=1;koi(g,x,y-lift,size,t+q.ph,{...SKIN[i],tilt,bend:air*.9*(q.k<.5?1:-1),leap:air>.05,rate:q.k<1?11:5.4});
  // wake
  if(air<.1){g.strokeStyle="#fdfaf0";g.lineWidth=1.6;for(let j=0;j<3;j++){const a=(t*.7+j/3)%1;g.globalAlpha=.42*(1-a);g.beginPath();g.moveTo(x+size*(.44-a*.75),y-size*(.06+.12*a));g.quadraticCurveTo(x+size*(.52-a*.7),y,x+size*(.44-a*.75),y+size*(.07+.13*a));g.stroke();}}
  if(vs)HP.tran.tag(i,Math.max(44,Math.min(W-44,x)),y-lift-size*.34-(small?18:24));
 }
 g.fillStyle="#fdfaf0";st.drops=st.drops.filter(d=>{d.a-=dt*1.25;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=620*dt;if(d.a<=0)return false;if(d.ring){g.globalAlpha=d.a*.7;g.strokeStyle="#fdfaf0";g.lineWidth=2.4;d.y-=d.vy*dt;d.vy=0;g.beginPath();g.ellipse(d.x,d.y,d.r*(1.7-d.a),d.r*.3*(1.7-d.a),0,0,TAU);g.stroke();}else{g.globalAlpha=Math.min(1,d.a*1.4);g.beginPath();g.ellipse(d.x,d.y,d.r,d.r*1.5,0,0,TAU);g.fill();}return true;});g.globalAlpha=1;
}
function splash(st,x,y,L){for(const r of [.3,.48])st.drops.push({ring:1,x,y,r:L*r,vx:0,vy:0,a:1});for(let i=0;i<20;i++)st.drops.push({x:x+(Math.random()-.5)*L*.3,y,r:1.2+Math.random()*L*.013,vx:(Math.random()-.5)*L*1.5,vy:-L*(.8+Math.random()*1.5),a:.6+Math.random()*.5});}
const still=matchMedia("(prefers-reduced-motion:reduce)");let looping=false;
function loop(now){
 const all=document.querySelectorAll(".ca-river");if(!all.length){looping=false;return;}
 art=art||{gate:pic("hz-cong.webp"),edge:pic("hz-ghenh.webp")};
 for(const cv of all){const b=cv.getBoundingClientRect();if(b.bottom>-60&&b.top<innerHeight+60&&!(still.matches&&(cv.dataset.demo||cv.dataset.victory)&&cv.st&&cv.st.t>.4&&art.gate.complete&&art.edge.complete))flow(cv,now);}
 requestAnimationFrame(loop);
}
// the canvas comes and goes with the page, so look for it after every render
const wake=()=>{if(!looping&&document.querySelector(".ca-river")){looping=true;requestAnimationFrame(loop);}};
new MutationObserver(wake).observe(document.body,{childList:true,subtree:true});wake();

document.addEventListener("keydown",e=>{if(e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||!/^[1-4]$/.test(e.key))return;const el=$('#caBox [data-i="'+(e.key-1)+'"]');if(el&&!el.disabled)acts.caPick(el);});
})();
