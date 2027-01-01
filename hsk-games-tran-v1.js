/* Matches of every game except Song Hạc: find an opponent, room with a code, Hạc Máy. The server (functions/api/duel.js) owns clock and result;
   both pages play their own game on the same shuffled words. A game describes its arena in HP.vs[name]:
   art, scene, box (html), start(view), stop, left, log (answers), rules, bot [seconds from, to, points a hit], and optionally opp(points), state(). */
(function(){
"use strict";
const HP=window.HSKPlus,{$,btn,link,acts,shuffle}=HP,U=HP.duel,esc=x=>HP.A.esc(x),lang='lang="zh-CN"';
const T={g:"",v:null,phase:"",err:"",my:null,rand:null,timer:0,paid:""},G=()=>HP.vs[T.g],here=()=>HP.A.urlPage()==="games"&&HP.param("play")===T.g;
HP.rnd=()=>T.rand?T.rand():Math.random();
HP.mix=list=>{const l=list.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(HP.rnd()*(i+1));[l[i],l[j]]=[l[j],l[i]];}return l;};
const seeded=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
const them=()=>1-T.v.me,score=i=>i===T.v.me&&T.phase==="play"?Math.max(T.my.sc,T.v.sc[i]):T.v.sc[i],steps=i=>i===T.v.me&&T.phase==="play"?T.my.p:T.v.p[i];
const tagHtml=()=>[T.v.me,them()].map((i,n)=>'<div class="hp-tag '+(n?"op":"me")+'" data-tag="'+n+'"><b>'+esc(n?T.v.names[i]:"Bạn")+'</b></div>').join("");
const art=g=>'<div class="vs-scene vs-art vs-'+g+'" aria-hidden="true">'+HP.vs[g].art()+'</div>';

function page(k){
 if(T.g!==k||!T.phase)return "";
 const v=T.v;
 if(T.phase==="wait")return '<section class="panel hp-wait">'+art(k)+(v.kind==="room"?'<h2>Mã phòng</h2><p class="hp-code">'+v.code+'</p><p>Gửi mã hoặc đường dẫn cho bạn của bạn. Trận bắt đầu khi cả hai đã vào.</p><div class="hp-tools">'+btn("Mời bạn bè","hpInvite",'data-url="#games?play='+v.g+'&room='+v.code+'"')+btn("Sao chép đường dẫn","vsCopy","","secondary")+btn("Hủy phòng","vsQuit","","secondary")+'</div>':'<h2>Đang tìm đối thủ</h2><p>Đã chờ <b id="hpSince">0:00</b>. Hệ thống ưu tiên người cùng cấp HSK với bạn.</p><p id="hpLonely" hidden>Lúc này chưa có ai đang tìm trận. Bạn có thể chờ thêm, mời bạn bè, đấu với máy hoặc chơi một mình.</p><div class="hp-tools">'+btn("Đấu với Hạc Máy","vsBot","","secondary")+btn("Dừng tìm","vsQuit","","secondary")+'</div>')+'</section>';
 const side=(i,n)=>'<div class="hp-side '+(n?"op":"me")+'">'+HP.matchFace(v,i)+'<span>'+(n?"Đối thủ":"Bạn")+'</span><strong>'+esc(v.names[i])+'</strong><b data-vs="'+n+'">'+score(i)+'</b><small></small></div>',live=T.phase==="play",tags=tagHtml();
 return '<section class="panel hp-duel vs-'+k+(live?" hp-live":result()>0?" is-win":result()<0?" is-lose":" is-draw")+'" id="hpDuel"><div class="hp-score">'+side(v.me,0)+'<div class="hp-round"><b id="vsRound">'+(live?"Còn":"Kết thúc")+'</b><small id="vsSec"></small></div>'+side(them(),1)+'</div>'
  +'<div class="vs-scene'+(live?"":" vs-art")+'">'+(live?G().scene(tags):k==="ca" && steps(v.me)>=G().goal ? HP.dragonArt():G().art())+'</div>'+(live?'<div class="hp-time"><i id="vsTime"></i></div>':"")
  +'<div id="hpBox">'+(!live?endHtml():T.on?G().box():'<p class="hp-count" id="vsCount" aria-live="polite"></p>')+'</div>'+(live?btn("Bỏ cuộc","vsQuit","","secondary sm hp-quit"):"")+'</section>';
}
const result=()=>{const e=T.v.end;return !e||e.win<0?0:e.win===T.v.me?1:-1;};
function endHtml(){
 const v=T.v,e=v.end,res=result(),log=T.log||[],why={goal:res>0?"Bạn tới đích trước.":"Đối thủ tới đích trước.",score:"Hết giờ, "+(v.goal&&v.p[0]!==v.p[1]?"ai đi xa hơn thì thắng.":"so điểm."),left:res>0?"Đối thủ đã bỏ cuộc.":"Bạn đã bỏ cuộc."}[e.why]||"",rate=e.rate?.[v.me];
 return '<div class="hp-end"><h2>'+(res>0?"Bạn thắng":res<0?"Lần này đối thủ thắng":"Hai bên ngang sức")+'</h2><p>'+why+'</p><p class="hp-gain">'+(rate?'<b>'+(rate[1]>=0?"+":"")+rate[1]+' điểm hạng</b><span>Hiện có '+Math.max(100,rate[0]+rate[1])+', '+U.tier(rate[0]+rate[1])+'</span>':v.kind!=="quick"?'<span>Trận này không tính hạng</span>':"")+(T.xp?'<b>+'+T.xp+' XP</b>':"")+'</p><div class="hp-tools">'+(v.kind==="room"?btn("Tạo phòng mới","vsRoom"):v.kind==="bot"?btn("Đấu lại","vsBot"):btn("Tìm trận mới","vsQuick"))+btn("Về sảnh","vsHome","","secondary")+'</div>'+(HP.rivalTools?.(v)||"")
  +(log.length?'<h3>Bạn đã trả lời</h3><ul class="hp-words">'+log.map(x=>'<li class="'+(x.ok?"ok":"no")+'"><button type="button" class="hp-say" data-hp="say" data-t="'+esc(x.h)+'" aria-label="Nghe '+esc(x.h)+'">'+HP.A.ic("audio")+'</button><b '+lang+'>'+esc(x.h)+'</b><i>'+esc(x.p)+'</i><span>'+esc(x.v)+'</span><em>'+(x.ok?"Đúng":"Sai")+'</em></li>').join("")+'</ul>':"")+'</div>';
}
async function enter(a,x){
 if(T.busy)return;const g=HP.param("play");T.busy=true;T.err="";
 try{const v=await U.api(a,{g,...x});if(v.g)take(v,true);else{HP.A.go("games?play=duel");U.take(v);}}
 catch(e){drop();T.g=g;T.err=U.ERR[e.message]||"Chưa kết nối được sân đấu. Kiểm tra mạng rồi thử lại.";HP.paint();}
 finally{T.busy=false;}
}
function take(v,fresh){
 if(!v?.m){if(v?.state==="gone"&&T.phase){drop();HP.paint();}return;}
 if(!fresh&&(T.v?.m!==v.m||T.phase==="end"&&T.v.end?.rate))return;
 const was=T.phase,old=T.v;T.v=v;
 if(fresh){clearTimeout(T.timer);if(old&&T.on)G()?.left();T.g=v.g;T.on=false;T.over=false;T.log=null;T.xp=0;T.err="";T.my={sc:0,p:0};T.since=Date.now();T.seen=[0,0];}
 T.phase=v.state==="wait"?"wait":v.state==="play"?"play":v.state==="done"?"end":"";
 if(T.phase==="end"&&(was!=="end"||fresh))settle();
 if(fresh&&!here()){HP.A.go("games?play="+v.g);}
 else if(was!==T.phase||fresh||T.phase==="end"){HP.paint();if(T.phase!=="wait"&&was!==T.phase)window.scrollTo(0,0);}
 if(T.phase==="end"&&v.kind==="quick"&&!v.end.rate&&!T.again){T.again=true;setTimeout(()=>{T.again=false;void poll();},700);}
 HP.rival?.(v);next();tick();
}
function next(){
 clearTimeout(T.timer);const v=T.v;if(!v||v.kind==="bot"||T.phase!=="wait"&&T.phase!=="play")return;
 const t=U.now(),left=v.start+v.time-t;
 T.timer=setTimeout(()=>void poll(),T.phase==="wait"?2000:v.hold?1500:t<v.start?Math.max(300,v.start-t):T.over?900:Math.max(200,Math.min(2400,left)));
}
async function poll(){
 if(!T.v||T.v.kind==="bot"||!here())return;const m=T.v.m;clearTimeout(T.timer);
 try{const v=await U.api("poll",{m,...(T.on?{sc:T.my.sc,p:T.my.p,fin:T.over?1:0}:{})});T.miss=0;if(T.v?.m===m)take(v);}
 catch(e){if(T.v?.m!==m)return;if(e.message==="gone"||(T.miss=(T.miss||0)+1)>8){drop();T.err=U.ERR[e.message]||"Mất kết nối với sân đấu.";HP.paint();}else T.timer=setTimeout(()=>void poll(),1500);}
}
function settle(){
 if(T.on){G().stop();T.log=(G().log()||[]).slice();G().left();}
 T.on=false;T.rand=null;const v=T.v,res=result();if(T.paid===v.m)return;T.paid=v.m;
 T.xp=v.end.why==="left"&&res<0||!T.my.sc?0:Math.round([10,20,30][res+1]/(v.kind==="bot"?3:1));if(T.xp)HP.A.earn(T.xp,"games");HP.A.save();
}
function begin(){T.on=true;T.rand=seeded(T.v.seed);G().start(T.v);T.hit=nextHit();}
const nextHit=()=>{const b=G().bot;return U.now()+1000*(b[0]+Math.random()*(b[1]-b[0]));};
function bot(t){
 const v=T.v;v.sc[0]=T.my.sc;v.p[0]=T.my.p;
 if(t>T.hit&&!T.over){T.hit=nextHit();if(Math.random()<.85){v.p[1]++;v.sc[1]+=G().bot[2];}}
 const at=v.goal&&v.p.findIndex(x=>x>=v.goal);
 if(v.goal&&at>=0)take({...v,state:"done",end:{win:at,why:"goal"}});
 else if(t>=v.start+v.time){const a=v.goal&&v.p[0]!==v.p[1]?v.p:v.sc;take({...v,state:"done",end:{win:a[0]===a[1]?-1:a[0]>a[1]?0:1,why:"score"}});}
}
const put=(el,x)=>{if(el&&el.textContent!==String(x))el.textContent=x;};
function tick(){
 const v=T.v;if(!v||!here())return;
 if(T.phase==="wait"){const n=Math.floor((Date.now()-T.since)/1000);put($("#hpSince"),Math.floor(n/60)+":"+String(n%60).padStart(2,"0"));if(n>=15&&$("#hpLonely"))$("#hpLonely").hidden=false;return;}
 if(T.phase!=="play"||!$("#hpDuel"))return;
 const t=U.now();
 if(v.hold||t<v.start){const n=Math.ceil((v.start-t)/1000),el=$("#vsCount"),html=v.hold?"Đang chờ chủ phòng quay lại trang":"Bắt đầu sau <b>"+n+"</b>";if(el&&el.dataset.n!==html){el.dataset.n=html;el.innerHTML=html;}return;}
 if(!T.on)return begin();
 if(v.kind==="bot"){bot(t);if(T.phase!=="play")return;}
 const left=Math.max(0,v.start+v.time-t);put($("#vsSec"),Math.ceil(left/1000)+" giây");const bar=$("#vsTime");if(bar)bar.style.transform="scaleX("+left/v.time+")";
 const is=[score(v.me),score(them())];
 is.forEach((s,n)=>{put($('[data-vs="'+n+'"]'),s);const up=s-T.seen[n];if(up<=0)return;T.seen[n]=s;const tag=$('#hpDuel [data-tag="'+n+'"]');tag?.querySelector("em")?.remove();tag?.insertAdjacentHTML("beforeend","<em>+"+up+"</em>");if(n)G().opp?.(up);});
 const f=$("#hpDuel .hp-field");if(f){f.dataset.pull=Math.max(-1,Math.min(1,(is[0]-is[1])/100));f.dataset.sc=is.join();}
 if(!left&&!T.over){T.over=true;G().stop();$("#hpBox").innerHTML='<p class="hp-count">Hết giờ, đang tính điểm</p>';void poll();}
}
setInterval(tick,100);
function drop(){clearTimeout(T.timer);if(T.on)G()?.left();T.on=false;T.rand=null;T.v=null;T.phase="";}
function beacon(){if(T.v&&T.v.kind!=="bot"&&(T.phase==="wait"||T.phase==="play"))try{navigator.sendBeacon("/api/duel",JSON.stringify({a:"leave",id:U.token(),name:U.nick(),m:T.v.m}));}catch(_){}}
const named=()=>{const ok=U.saveNick(T);if(!ok)T.g=HP.param("play");return ok;};

acts.vsQuick=()=>{if(named())void enter("quick");};
acts.vsRoom=()=>{if(named())void enter("room");};
acts.vsJoin=el=>{const code=(el.dataset.code||$("#hpCode")?.value||"").trim();if(!named())return;if(!/^\d{5}$/.test(code)){T.g=HP.param("play");T.err="Mã phòng gồm 5 chữ số.";HP.paint();return;}void enter("join",{code});};
acts.vsBot=()=>{
 if(T.phase==="wait"){beacon();drop();}
 if($("#hpNick"))HP.rename($("#hpNick").value);
 const g=HP.param("play"),level=HP.A.state.level>=7?7:HP.A.state.level||1;
 take({m:"bot"+Date.now(),state:"play",kind:"bot",g,level,me:0,names:[U.nick()||"Bạn","Hạc Máy"],seed:Math.floor(Math.random()*2**31),start:U.now()+3500,time:90000,goal:HP.vs[g].goal||0,sc:[0,0],p:[0,0],end:null},true);
};
acts.vsQuit=()=>{
 const v=T.v;if(!v)return;if(T.phase==="play"&&!confirm("Bỏ cuộc sẽ bị tính thua trận này. Bạn chắc chứ?"))return;
 if(v.kind==="bot"){take({...v,state:"done",end:{win:1,why:"left"}});return;}
 if(T.phase==="wait"){beacon();drop();HP.paint();return;}
 void U.api("leave",{m:v.m}).then(x=>take(x)).catch(()=>{drop();HP.paint();});
};
acts.vsHome=()=>{const g=T.g;drop();if(HP.param("room"))HP.A.go("games?play="+g);else HP.paint();};
acts.vsCopy=el=>{const u=location.origin+location.pathname+"#games?play="+T.g+"&room="+T.v.code;(navigator.clipboard?.writeText(u)||Promise.reject()).then(()=>{el.textContent="Đã sao chép";}).catch(()=>prompt("Sao chép đường dẫn:",u));};
window.addEventListener("pagehide",()=>{if(T.phase==="wait"&&T.v.kind==="quick")beacon();});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&T.v&&T.phase!=="end")void poll();});

HP.tran={page,take,art,live:v=>T.on&&T.v?.m===v.m,err:()=>T.g===HP.param("play")?T.err:"",
 score(sc,p){if(T.my&&!T.over){T.my.sc=sc;T.my.p=p;if(T.v.goal&&p>=T.v.goal)void poll();}},
 scores:()=>T.v?[score(T.v.me),score(them())]:[0,0],steps:()=>T.v?[steps(T.v.me),steps(them())]:[0,0],
 tag(n,x,y){const el=$('#hpDuel [data-tag="'+n+'"]');if(el){el.style.display="flex";el.style.transform="translate3d("+x.toFixed(1)+"px,"+y.toFixed(1)+"px,0)";}},
 // leaving the game's page gives up the match, and a new page load starts clean
 moved(to){if(T.phase&&T.g!==to){beacon();drop();}if(T.g!==to)T.err="";},mount(){tick();if(T.phase==="end"&&here())HP.finale?.match(T.v);}};
})();
