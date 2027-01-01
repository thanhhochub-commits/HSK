/* HSK HeZi games: Song Hạc Tranh Tài (1v1 on the server), Thả Hạc (typing pinyin), Bắt Thanh (tones), and the older matching game.
   Matches of the games other than Song Hạc: hsk-games-tran-v1.js; each game registers its scene in HP.vs. */
(function(){
"use strict";
const HP=window.HSKPlus,{$,btn,link,pages,acts,mounts,titles,bar,gloss,shuffle}=HP,S=HP.S,esc=x=>HP.A.esc(x),ic=k=>HP.A.ic(k);
const play=()=>HP.param("play")||"";
const lang='lang="zh-CN"',now=()=>Date.now()+D.off,clock=n=>Math.floor(n/60)+":"+String(n%60).padStart(2,"0");
const D={v:null,off:0,phase:"lobby",timer:0,since:0,err:"",rank:null,paid:"",sent:-1,seen:"",code:""};
HP.more={};HP.vs={};

titles.games=()=>({duel:["Song Hạc Tranh Tài","Hai hạc đua bay về phía mặt trời. Trả lời đúng và nhanh để vượt lên trước."],kite:["Thả Hạc","Gõ pinyin của chữ hạc đang mang để hạc bay cao trở lại."],tone:["Bắt Thanh 60 Giây","Chọn đúng thanh điệu của từ, càng nhiều càng tốt."],match:["Ghép Thẻ Mở","Ghép chữ Hán với nghĩa đúng, theo từng cấp HSK."]}[play()]||HP.more[play()]?.title||["Game học tập","Đấu với người khác hoặc chơi một mình, từ vựng theo đúng cấp HSK của bạn."]);
const back=()=>'<div class="hp-tools hp-back">'+link("← Tất cả game","games","secondary sm")+'</div>';
pages.games=()=>{const k=play();if(k){(S().tried||(S().tried={}))[k]=1;}return HP.tran?.page(k)||({duel:duelPage,kite:kitePage,tone:tonePage,match:()=>'<div class="hp-tools hp-back">'+link("← Lật Thẻ","games?play=lat","secondary sm")+'</div>'+HP.A.matchBody()}[k]||HP.more[k]?.page||hub)();};

// The cranes are painted by hsk-canh-dong-v1.js; .hp-hac is the plain flapping strip for browsers without WebGL.
const HAC='<i class="hp-hac"></i>',cranes=(tags="")=>'<div class="hp-field" aria-hidden="true"><i class="hp-sun"></i><i class="hp-far"></i><i class="hp-near"></i>'+HAC+HAC+tags+'</div>',versus=()=>'<div class="hp-versus" aria-hidden="true">'+HAC+HAC+'</div>';
const kites=()=>'<div class="hp-kites" aria-hidden="true">'+[["风","k1"],["学习","k2"]].map(x=>'<div class="hp-kite '+x[1]+'">'+HAC+'<i class="hp-cord"></i><b '+lang+'>'+x[0]+'</b></div>').join("")+'</div>';
function hub(){
 const best=S().best,card=(h,t,d,to,extra)=>'<button type="button" class="ink-card" data-action="nav" data-to="'+to+'" data-h="'+h+'"><b '+lang+' aria-hidden="true">'+h+'</b><strong>'+t+'</strong><small>'+d+'</small><em>'+extra+'</em></button>',mist=S().mist.filter(x=>x.t!=="exam").length;
 return HP.A.levelsBar()+'<div class="hp-feature"><section class="hp-f1"><div class="hp-f-copy"><h2>Song Hạc Tranh Tài</h2><p>Đấu từ vựng 1 với 1. Mười câu, trả lời đúng và nhanh để thắng.</p><div class="hp-tools">'+link("Vào sân đấu","games?play=duel")+'</div></div>'+versus()+'</section>'
  +'<section class="hp-f2">'+hills()+'<div class="hp-f-copy"><h2>Thả Hạc</h2><p>Gõ đúng pinyin để hạc bay lên.</p><div class="hp-tools">'+link("Thả hạc","games?play=kite")+'</div></div>'+kites()+'</section></div>'
  +'<div class="hp-feature is-two"><section class="hp-f3">'+HP.fordArt()+'<div class="hp-f-copy"><h2>Hạc Qua Suối</h2><p>Xếp từ thành câu để bắc đá cho hạc.</p><div class="hp-tools">'+link("Bắc đá","games?play=cau")+'</div></div></section>'
  +'<section class="hp-f1 hp-f4">'+HP.lampArt()+'<div class="hp-f-copy"><h2>Đèn Trời</h2><p>Nghe một từ, chạm đúng chiếc đèn mang từ đó trước khi đèn bay khuất.</p><div class="hp-tools">'+link("Thả đèn","games?play=den")+'</div></div></section></div>'
  +'<div class="hp-feature"><section class="hp-f5">'+HP.koiArt()+'<div class="hp-f-copy"><h2>Cá Chép Vượt Vũ Môn</h2><p>Chọn đúng từ còn thiếu trong câu, vượt 12 tầng thác để hóa rồng.</p><div class="hp-tools">'+link("Vượt thác","games?play=ca")+'</div></div></section>'
  +'<section class="hp-f3 hp-f6">'+HP.flipArt()+'<div class="hp-f-copy"><h2>Lật Thẻ</h2><p>Nhớ vị trí, lật đúng cặp chữ Hán và nghĩa.</p><div class="hp-tools">'+link("Lật thẻ","games?play=lat")+'</div></div></section></div>'
  +'<div class="hp-more is-two">'+card("听","Bắt Thanh 60 Giây","Chọn đúng thanh điệu","games?play=tone",best.tone?"Kỷ lục: "+best.tone+" điểm":"Chưa có kỷ lục")+card("复","Sửa Lỗi Sai","Ôn lại từ trả lời sai","mistakes",mist?mist+" từ cần ôn":"Chưa có từ sai")+'</div>'
  +'<div id="hpRank"></div>';
}

/* ---------- ranking ---------- */
const TIER=[[1500,"Hạc Vàng"],[1350,"Hạc Mây"],[1200,"Hạc Trắng"],[1050,"Hạc Tập Bay"],[0,"Hạc Non"]],tier=r=>TIER.find(t=>r>=t[0])[1];
const ranked=()=>HP.A.urlPage()==="games"&&HP.vs[play()]?play():"";
HP.rankHtml=()=>{
 const g=ranked(),r=D.rank?.[g],head="Bảng hạng "+(HP.vs[g]?.name||"Song Hạc");if(!r)return '<section class="panel hp-rank"><h2>'+head+'</h2><p class="hp-dim">'+(D.rankErr?"Chưa tải được bảng hạng. Tải lại trang để thử lại.":"Đang tải bảng hạng…")+'</p></section>';
 return '<section class="panel hp-rank"><div class="hp-line"><h2>'+head+'</h2>'+(r.me?'<span class="hp-dim">Bạn hạng '+r.me.pos+' · '+r.me.rating+' điểm · '+tier(r.me.rating)+'</span>':"")+'</div>'+(r.rows.length?'<ol>'+r.rows.slice(0,20).map((x,i)=>'<li class="'+(x.me?"is-me":"")+'"><b class="'+(i<3?"top":"")+'">'+(i+1)+'</b>'+(x.u?'<button type="button" class="ch-who" data-hp="chCard" data-u="'+x.u+'" aria-label="Hồ sơ của '+esc(x.name)+'">'+HP.face(x.me?{...x,look:S().look}:x)+'</button>':HP.face(x))+'<span><strong>'+esc(x.name)+(x.me?" (bạn)":"")+'</strong><small>'+tier(x.rating)+' · '+x.w+' thắng, '+x.l+' thua'+(x.dr?", "+x.dr+" hòa":"")+'</small></span><em>'+x.rating+'</em></li>').join("")+'</ol>':'<p>Chưa có ai trên bảng. Thắng trận đầu tiên để đứng hạng nhất.</p>')+'<p class="small-note">Ai cũng bắt đầu từ 1.000 điểm. Thắng người điểm cao hơn được cộng nhiều hơn. Chỉ trận tìm đối thủ ngẫu nhiên mới tính hạng.</p></section>';
};
HP.rankLoad=async()=>{const g=ranked(),put=()=>{const el=$("#hpRank");if(el&&g===ranked())el.innerHTML=HP.rankHtml();};put();try{const r=await api("rank",{g});(D.rank||(D.rank={}))[g]=r;D.rankErr=false;}catch(_){D.rankErr=true;}put();};

/* ---------- 1v1 ---------- */
/* Who the learner is for other learners: a secret kept in the learner's saved data, so it follows the account to other devices. */
function token(){const p=S(),ok=t=>/^[0-9a-f-]{36}$/.test(t||"");if(!ok(p.tok)){const old=localStorage.getItem("hsk-duel-id");p.tok=ok(old)?old:crypto.randomUUID();localStorage.removeItem("hsk-duel-id");HP.A.save();}return p.tok;}
/* One name everywhere: in the account, the messages, the matches. */
const nick=()=>{const s=HP.A.state,n=S().nick;return n&&n!=="Bạn"?n:s.name!=="Bạn"?s.name:"";};HP.rename=n=>{n=n.trim().slice(0,20);S().nick=n;if(n)HP.A.state.name=n;HP.A.save();};
async function api(a,x={}){
 const t0=Date.now(),r=await fetch("/api/duel",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({a,id:token(),name:nick(),level:HP.A.state.level>=7?7:HP.A.state.level,...x}),signal:AbortSignal.timeout(12000)}),v=await r.json().catch(()=>({}));
 if(!r.ok)throw Error(v.error||"net");if(v.now)D.off=v.now-(t0+Date.now())/2;return v;
}
const ERR={no_room:"Không tìm thấy phòng này, hoặc phòng đã hết hạn.",full:"Phòng này đã đủ hai người.",quota:"Lượt chơi miễn phí hôm nay của máy chủ đã hết, có lại lúc 07:00 sáng.",off:"Sân đấu chưa được bật."};
function duelPage(){
 const v=D.v;
 if(D.phase==="wait"&&v)return '<section class="panel hp-wait">'+cranes()+(v.kind==="room"?'<h2>Mã phòng</h2><p class="hp-code">'+v.code+'</p><p>Gửi mã hoặc đường dẫn cho bạn của bạn. Trận bắt đầu khi cả hai đã vào.</p><div class="hp-tools">'+btn("Mời bạn bè","hpInvite",'data-url="#games?play=duel&room='+v.code+'"')+btn("Sao chép đường dẫn","duCopy","","secondary")+btn("Hủy phòng","duQuit","","secondary")+'</div>':'<h2>Đang tìm đối thủ</h2><p>Đã chờ <b id="hpSince">0:00</b>. Hệ thống ưu tiên người cùng cấp HSK với bạn.</p><p id="hpLonely" hidden>Lúc này chưa có ai đang tìm trận. Bạn có thể chờ thêm, mời bạn bè, đấu với máy hoặc chơi một mình.</p><div class="hp-tools">'+btn("Đấu với Hạc Máy","duBot","","secondary")+btn("Dừng tìm","duQuit","","secondary")+'</div>')+'</section>';
 if((D.phase==="play"||D.phase==="end")&&v){
  const solo=v.kind==="solo",o=1-v.me,best=S().best.duel,side=i=>solo&&i?'<div class="hp-side op"><span>Kỷ lục</span><strong>của bạn</strong><b>'+(best||0)+'</b></div>':'<div class="hp-side '+(i===v.me?"me":"op")+'">'+HP.matchFace(v,i)+'<span>'+(i===v.me?"Bạn":"Đối thủ")+'</span><strong>'+esc(v.names[i])+'</strong><b data-sc="'+i+'">0</b><small data-st="'+i+'"></small></div>';
  return '<section class="panel hp-duel'+(D.phase==="play"?" hp-live":"")+'" id="hpDuel"><div class="hp-score">'+side(v.me)+'<div class="hp-round"><b id="hpRound"></b><small id="hpSec"></small></div>'+side(o)+'</div>'+cranes((solo?[0]:[v.me,o]).map(i=>'<div class="hp-tag '+(i===v.me?"me":"op")+'" data-tag="'+i+'"><b>'+esc(i===v.me?"Bạn":v.names[i])+'</b></div>').join(""))+'<div class="hp-time"><i id="hpTime"></i></div><div id="hpBox" aria-live="polite"></div>'+(D.phase==="play"?btn(solo?"Dừng":"Bỏ cuộc","duQuit","","secondary sm hp-quit"):"")+'</section>';
 }
 return lobby("duel","du",cranes(),D.err,btn("Chơi một mình","duSolo","","secondary"),["Đúng một câu được 100 điểm, trả lời càng nhanh càng thêm, tối đa 50 điểm.","Đúng liên tiếp từ câu thứ ba, mỗi câu thêm 20 điểm.","Hơn đối thủ 500 điểm là hạc của bạn tới mặt trời trước, thắng ngay. Nếu không, hết 10 câu ai nhiều điểm hơn thì thắng.","Bỏ trống ba câu liền bị xử thua.","Chơi một mình cũng 10 câu, hạc bay một mình về phía mặt trời để phá kỷ lục của bạn.",XP]);
}
const XP="Thắng +30 XP, hòa +20 XP, thua +10 XP. Đấu với máy được một phần ba.";
// The start screen of every game: nickname, the four ways to play, room code, rules, ranking.
function lobby(g,pre,art,err,solo,rules){
 const code=HP.param("room")||"",best=S().best[g];
 return back()+HP.A.levelsBar()+'<div class="hp-two hp-start"><section class="panel hp-lobby hp-look">'+art+'</section><section class="panel hp-lobby hp-play"><h2>Chọn cách chơi</h2>'+(err?'<p class="hp-err">'+err+'</p>':"")+'<label class="hp-find">Biệt danh khi đấu<span><input id="hpNick" class="field" maxlength="20" placeholder="Nhập biệt danh" value="'+esc(nick())+'" autocomplete="nickname"></span></label>'
  +(code?'<div class="hp-tools">'+btn("Vào phòng "+esc(code.slice(0,5)),pre+"Join",'data-code="'+esc(code)+'"')+'</div>':"")
  +'<div class="hp-tools hp-ways">'+btn("Tìm đối thủ",pre+"Quick","",code?"secondary":"")+btn("Tạo phòng mời bạn",pre+"Room","","secondary")+btn("Đấu với Hạc Máy",pre+"Bot","","secondary")+solo+'</div>'
  +(code?"":'<label class="hp-find">Có mã phòng?<span><input id="hpCode" class="field" inputmode="numeric" maxlength="5" placeholder="5 chữ số" autocomplete="off">'+btn("Vào phòng",pre+"Join","","secondary")+'</span></label>')
  +'</section><section class="panel hp-rules"><h2>Cách chơi</h2><ul>'+rules.map(x=>"<li>"+x+"</li>").join("")+'</ul>'+(best?'<p class="hp-dim">Kỷ lục chơi một mình: '+best+' điểm</p>':"")+'</section></div><div id="hpRank"></div>';
}
function saveNick(box=D){const v=$("#hpNick")?.value.trim();if(v!=null)HP.rename(v);if(!nick()){$("#hpNick")?.focus();box.err="Hãy nhập biệt danh để đối thủ biết bạn là ai.";HP.paint();$("#hpNick")?.focus();return false;}return true;}
HP.duel={token,nick,api,saveNick,lobby,cranes,now,ERR,XP,tier,take:v=>take(v,true)};
async function enter(a,x){
 if(D.busy)return;D.busy=true;D.err="";
 try{const v=await api(a,x);if(v.g){HP.tran.take(v,true);return;}take(v,true);}
 catch(e){D.phase="lobby";D.err=ERR[e.message]||"Chưa kết nối được sân đấu. Kiểm tra mạng rồi thử lại.";HP.paint();}
 finally{D.busy=false;}
}
function take(v,fresh){
 if(!v?.m){if(v?.state==="gone"&&D.phase!=="lobby"){reset();HP.paint();}return;}
 if(!fresh&&D.v&&D.v.m!==v.m)return;
 const was=D.phase;D.v=v;D.phase=v.state==="wait"?"wait":v.state==="play"?"play":v.state==="done"?"end":"lobby";
 if(fresh){D.since=Date.now();D.sent=-1;D.seen="";}
 if(D.phase==="end"&&v.kind==="quick"&&v.end&&!v.end.rate&&!D.again){D.again=true;setTimeout(()=>{D.again=false;void poll();},700);}
 if(was!==D.phase||fresh){HP.paint();if(D.phase!=="lobby")window.scrollTo(0,0);}else tick();
 HP.rival?.(v);if(D.phase==="end")finish();next();
}
function next(){
 clearTimeout(D.timer);if(D.phase!=="wait"&&D.phase!=="play"||D.v.kind==="solo")return;
 const v=D.v,t=now();let ms=2000;
 if(D.phase==="play"){const end=v.start+v.time+950;ms=v.hold?1500:!v.q?Math.max(150,v.start-1450-t):v.mine?(v.oppDone?400:900):Math.min(2600,Math.max(250,end-t));}
 D.timer=setTimeout(()=>void poll(),ms);
}
async function poll(){
 if(HP.A.urlPage()!=="games"||play()!=="duel"||!D.v||D.v.kind==="solo")return;
 try{take(await api("poll",{m:D.v.m}));D.miss=0;}catch(e){if(e.message==="gone"||(D.miss=(D.miss||0)+1)>8){D.err=ERR[e.message]||"Mất kết nối với sân đấu.";reset();HP.paint();}else D.timer=setTimeout(()=>void poll(),1500);}
}
function reset(){clearTimeout(D.timer);D.v=null;D.phase="lobby";}
setInterval(()=>{if(D.phase==="play"&&D.v.kind==="solo"&&now()>D.v.start+D.v.time+300)soloAnswer(-1);if(D.phase==="play"||D.phase==="wait")tick();},100);
function tick(){
 const v=D.v,t=now(),solo=v?.kind==="solo";if(!v)return;
 if(D.phase==="wait"){const n=Math.floor((Date.now()-D.since)/1000),el=$("#hpSince");if(el){el.textContent=clock(n);if(n>=15)$("#hpLonely").hidden=false;}return;}
 const box=$("#hpBox"),f=$("#hpDuel .hp-field");if(!box||!f)return; // the other games use the same frame
 const diff=(v.sc[v.me]-v.sc[1-v.me])/v.pull;
 const pull=solo?diff:v.end?(v.end.win<0?0:v.end.win===v.me?1:-1):Math.max(-1,Math.min(1,diff));
 if(Number(f.dataset.pull)!==pull){f.dataset.pull=pull;f.style.setProperty("--pull",pull);}
 f.dataset.sc=v.sc[v.me]+","+v.sc[1-v.me];
 function label(el,value){if(el.textContent!==String(value))el.textContent=value;}
 for(const i of solo?[0]:[0,1]){
  const sc=$('[data-sc="'+i+'"]'),gain=v.sc[i]-Number(sc.textContent);label(sc,v.sc[i]);
  if(gain>0&&D.seen)$('[data-tag="'+i+'"]').insertAdjacentHTML("beforeend",'<em>+'+gain+'</em>');
  label($('[data-st="'+i+'"]'),D.phase==="end"?"":(i===v.me?v.mine:v.oppDone)?"Đã trả lời":v.run[i]>=2?"Đúng "+v.run[i]+" câu liền":"");
 }
 if(D.phase==="end")return;
 label($("#hpRound"),"Câu "+(v.r+1)+"/"+v.rounds);
 const open=t>=v.start,left=Math.max(0,v.start+v.time-t);
 $("#hpTime").style.transform="scaleX("+(open?left/v.time:1)+")";label($("#hpSec"),open?Math.ceil(left/1000)+" giây":"");
 let key,html;
 if(v.hold){key="hold";html='<p class="hp-count">Đang chờ chủ phòng quay lại trang</p>';}
 else if(!open&&v.last){key="r"+v.last.r;html=reveal(v.last,v);}
 else if(!open){const n=Math.ceil((v.start-t)/1000);key="c"+n;html='<p class="hp-count">Bắt đầu sau <b>'+n+'</b></p>';}
 else if(v.q){const m=v.mine;key="q"+v.r+(m?"m":D.sent===v.r?"s":"")+(v.oppDone?"d":"");if(key===D.seen&&box.firstChild)return;const q={type:v.q.t,opts:v.q.opts,a:m?m.a:-1};
  html='<p class="hp-dim">'+{hv:"Từ này nghĩa là gì?",vh:"Từ nào có nghĩa này?",hp:"Phiên âm nào đúng?"}[v.q.t]+'</p><h2 class="hp-ask'+(v.q.t==="vh"?"":" is-han")+'" '+(v.q.t==="vh"?"":lang)+'>'+esc(v.q.ask)+'</h2>'+(m?HP.optsHtml(q,"duPick",m.c)+'<p class="hp-why">'+(m.pts?"Đúng, +"+m.pts+" điểm. ":"Chưa đúng. ")+'<b '+lang+'>'+esc(m.w[0])+'</b> '+esc(m.w[1])+' · '+esc(m.w[2])+(v.oppDone?"":". Đang chờ đối thủ.")+'</p>':HP.optsHtml(q,"duPick",null).replace(/class="hp-opt"/g,D.sent===v.r?'class="hp-opt" disabled':'class="hp-opt"'));}
 else{key="w";html='<p class="hp-count">Đang tải câu hỏi…</p>';}
 if(key!==D.seen||!box.firstChild){D.seen=key;box.innerHTML=html;}
}
function reveal(l,v){
 const o=1-v.me,solo=v.kind==="solo",who=i=>l.c[i]===-1?"bỏ trống":l.pts[i]?"đúng, +"+l.pts[i]:"sai";
 return '<p class="hp-dim">Kết quả câu '+(l.r+1)+'</p><h2 class="hp-ask is-han" '+lang+'>'+esc(l.w[0])+'</h2><p class="hp-why"><i>'+esc(l.w[1])+'</i> · '+esc(l.w[2])+'</p><p class="hp-who"><span class="'+(l.pts[v.me]?"ok":"no")+'">Bạn: '+who(v.me)+'</span>'+(solo?"":'<span class="'+(l.pts[o]?"ok":"no")+'">'+esc(v.names[o])+': '+who(o)+'</span>')+'</p>';
}
function finish(){
 const v=D.v,e=v.end,box=$("#hpBox"),solo=v.kind==="solo";if(!e||!box)return;
 const res=e.win<0?0:e.win===v.me?1:-1,right=e.all.filter(x=>x.pts[v.me]).length,why=solo?"Đúng "+right+"/"+v.rounds+" câu.":{pull:res>0?"Hạc của bạn đã tới mặt trời trước.":"Hạc của đối thủ đã tới mặt trời trước.",score:"Hết "+v.rounds+" câu, so điểm.",away:res>0?"Đối thủ bỏ trống ba câu liền.":"Bạn bỏ trống ba câu liền.",left:res>0?"Đối thủ đã bỏ cuộc.":"Bạn đã bỏ cuộc."}[e.why]||"",xp=solo?right*2:Math.round([10,20,30][res+1]/(v.kind==="bot"?3:1)),earned=e.why==="away"&&res<0||e.why==="left"&&res<0?0:xp;
 if(D.paid!==v.m){D.paid=v.m;D.record=false;if(solo&&v.sc[0]>(S().best.duel||0)){S().best.duel=v.sc[0];D.record=true;HP.A.save();}if(earned)HP.A.earn(earned,"games");for(const x of e.all)if(!x.pts[v.me])HP.missWord({h:x.w[0],p:x.w[1],v:x.w[2],level:v.level>=7?79:v.level},"Song Hạc Tranh Tài");}
 HP.finale?.match(v,D.record);
 $("#hpRound").textContent="Kết thúc";$("#hpTime").parentNode.hidden=true;$("#hpDuel").classList.add(res>0?"is-win":res<0?"is-lose":"is-draw");tick();
 box.innerHTML='<div class="hp-end"><h2>'+(solo?(D.record?"Kỷ lục mới: ":"Bạn được ")+v.sc[0]+" điểm":res>0?"Bạn thắng":res<0?"Lần này đối thủ thắng":"Hai hạc ngang sức")+'</h2><p>'+why+'</p><p class="hp-gain">'+(e.rate?'<b>'+(e.rate[v.me][1]>=0?"+":"")+e.rate[v.me][1]+' điểm hạng</b><span>Hiện có '+Math.max(100,e.rate[v.me][0]+e.rate[v.me][1])+', '+tier(e.rate[v.me][0]+e.rate[v.me][1])+'</span>':solo?"":v.kind!=="quick"?'<span>Trận này không tính hạng</span>':"")+(earned?'<b>+'+earned+' XP</b>':"")+'</p><div class="hp-tools">'+(solo?btn("Chơi lại","duSolo"):v.kind==="room"?btn("Tạo phòng mới","duRoom"):v.kind==="bot"?btn("Đấu lại","duBot"):btn("Tìm trận mới","duQuick"))+btn("Về sảnh","duHome","","secondary")+'</div>'+(HP.rivalTools?.(v)||"")+(e.all.length?'<h3>Các từ trong trận</h3><ul class="hp-words">'+e.all.map(x=>'<li class="'+(x.pts[v.me]?"ok":"no")+'"><button type="button" class="hp-say" data-hp="say" data-t="'+esc(x.w[0])+'" aria-label="Nghe '+esc(x.w[0])+'">'+ic("audio")+'</button><b '+lang+'>'+esc(x.w[0])+'</b><i>'+esc(x.w[1])+'</i><span>'+esc(x.w[2])+'</span><em>'+(x.pts[v.me]?"Đúng":"Sai")+'</em></li>').join("")+'</ul>':"")+'</div>';
}
acts.duQuick=()=>{if(saveNick())void enter("quick");};
acts.duRoom=()=>{if(saveNick())void enter("room");};
acts.duBot=()=>{if(D.phase==="wait"&&D.v)void api("leave",{m:D.v.m}).catch(()=>{});if($("#hpNick")?.value.trim())saveNick();void enter("bot");};
acts.duJoin=el=>{const code=(el.dataset.code||$("#hpCode")?.value||"").trim();if(!saveNick())return;if(!/^\d{5}$/.test(code)){D.err="Mã phòng gồm 5 chữ số.";HP.paint();return;}void enter("join",{code});};
acts.duPick=async el=>{const v=D.v;if(!v?.q||v.mine||D.sent===v.r)return;if(v.kind==="solo"){soloAnswer(+el.dataset.i);return;}D.sent=v.r;el.classList.add("is-sent");document.querySelectorAll("#hpBox .hp-opt").forEach(b=>b.disabled=true);D.seen="q"+v.r+"s";clearTimeout(D.timer);try{take(await api("answer",{m:v.m,r:v.r,c:+el.dataset.i}));}catch(_){D.sent=-1;D.timer=setTimeout(()=>void poll(),300);}};
acts.duQuit=()=>{const v=D.v;if(!v)return;if(v.kind==="solo"){reset();HP.paint();return;}if(D.phase==="play"&&!confirm("Bỏ cuộc sẽ bị tính thua trận này. Bạn chắc chứ?"))return;const id=v.m,playing=D.phase==="play";if(!playing){reset();HP.paint();}void api("leave",{m:id}).then(x=>{if(playing)take(x);}).catch(()=>{reset();HP.paint();});};
acts.duHome=()=>{reset();if(HP.param("room"))HP.A.go("games?play=duel");else HP.paint();};
acts.duCopy=el=>{const u=location.origin+location.pathname+"#games?play=duel&room="+D.v.code;(navigator.clipboard?.writeText(u)||Promise.reject()).then(()=>{el.textContent="Đã sao chép";}).catch(()=>prompt("Sao chép đường dẫn:",u));};
function dropWait(){if(D.v?.kind==="solo"){reset();return;}if(D.phase==="wait"&&D.v){try{navigator.sendBeacon("/api/duel",JSON.stringify({a:"leave",id:token(),name:nick(),m:D.v.m}));}catch(_){}reset();}}
window.addEventListener("pagehide",()=>{if(D.v?.kind==="quick")dropWait();});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&D.v&&D.phase!=="end"){clearTimeout(D.timer);void poll();}});

/* Song Hạc alone: the same ten questions and clock, worked out on this page; take() gets the same kind of view the server sends. */
let L=null;
function soloView(){
 const r=L.r,q=L.qs[r],m=L.A[r],shown=x=>{const y=L.qs[x],a=L.A[x];return {r:x,w:y.w,c:[a.c],pts:[a.pts]};};
 return {m:L.id,state:L.over?"done":"play",kind:"solo",level:L.level,me:0,names:[nick()||"Bạn"],hold:false,r,rounds:L.qs.length,time:12000,pull:1200,start:L.s,sc:[L.sc,0],run:[L.run,0],q:{t:q.type,ask:q.ask,opts:q.opts},mine:null,oppDone:false,last:m?shown(r):r?shown(r-1):null,end:L.over?{win:0,why:L.why,all:L.A.map((_,i)=>shown(i))}:null};
}
function soloAnswer(c){
 const q=L.qs[L.r],ok=c===q.a,ms=Math.max(0,Math.min(12000,now()-L.s));L.run=ok?L.run+1:0;const pts=ok?100+Math.round(50*(1-ms/12000))+(L.run>=3?20:0):0;
 L.A.push({c,pts});L.sc+=pts;if(L.r===L.qs.length-1)L.over=true;else{L.r++;L.s=now()+2800;}take(soloView());
}
acts.duSolo=()=>{
 if($("#hpNick"))HP.rename($("#hpNick").value);
 const level=HP.A.state.level>=7?7:HP.A.state.level||1,pool=HP.pool(level),qs=shuffle(pool.slice()).slice(0,10).map((w,i)=>{const q=HP.ask(w,["hv","vh","hp"][i%3],pool);return {...q,w:[w.h,w.p,gloss(w.v)]};});
 clearTimeout(D.timer);D.err="";L={id:"solo"+Date.now(),level,qs,r:0,s:now()+3500,A:[],sc:0,run:0,over:false,why:"score"};take(soloView(),true);
};

/* ---------- flying cranes ---------- */
let K=null;
const plain=p=>p.toLowerCase().replace(/ü|ǖ|ǘ|ǚ|ǜ/g,"v").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z]/g,"");HP.plain=plain;
const typed=s=>s.toLowerCase().replace(/ü/g,"v").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z]/g,"");
function kitePage(){
 const best=S().best;
 if(!K||K.vs)return lobby("kite","vs",HP.tran.art("kite"),HP.tran.err(),btn("Chơi một mình","kiStart",'data-m="3"',"secondary")+btn("Thong thả, không tính tim","kiStart",'data-m="0"',"secondary"),HP.vs.kite.rules);
 if(K.over){
  return back()+'<section class="panel hp-done"><p class="hp-dim">'+(K.record?"Kỷ lục mới":"Kỷ lục: "+(best.kite||0)+" điểm")+'</p><h2 class="hp-big">'+K.score+' điểm</h2><p>'+K.right+' hạc bay lên, chuỗi dài nhất '+K.top+'.'+(K.xp?" +"+K.xp+" XP.":"")+'</p><div class="hp-tools">'+btn("Chơi lại","kiStart",'data-m="'+K.mode+'"')+btn("Đổi cách chơi","kiHome","","secondary")+'</div>'+(K.lost.length?'<h3>Từ bạn để lỡ</h3><ul class="hp-words">'+K.lost.map(w=>'<li><button type="button" class="hp-say" data-hp="say" data-t="'+esc(w.h)+'" aria-label="Nghe '+esc(w.h)+'">'+ic("audio")+'</button><b '+lang+'>'+esc(w.h)+'</b><i>'+esc(w.p)+'</i><span>'+esc(w.v)+'</span></li>').join("")+'</ul><p class="small-note">Các từ này đã vào Sổ lỗi sai.</p>':"")+'</section>';
 }
 return '<section class="hp-sky hp-live" id="hpSky">'+skyBody('<div class="hp-hud"><b id="hpKs">0 điểm</b><span id="hpKc"></span><span id="hpKh" class="hp-hearts"></span>'+btn("Dừng","kiStop","","secondary sm")+'</div>')+typeBox()+'</section>';
}
const skyBody=hud=>hills()+hud+'<div id="hpAir" aria-hidden="true"></div><p id="hpFall" class="hp-fall" aria-live="polite"></p>',typeBox=()=>'<div class="hp-type"><input id="hpType" class="field" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Gõ pinyin ở đây" aria-label="Gõ pinyin của chữ hạc đang mang"></div>';
window.visualViewport?.addEventListener("resize",()=>{const y=$("#hpSky,#hpDuel.vs-kite.hp-live");if(!y)return;y.style.setProperty("--vh",visualViewport.height+"px");window.scrollTo(0,0);});
const hills=()=>'<i class="hp-hills"></i>';
function kiteNew(mode,vs){
 const pool=HP.pool(vs?.level||HP.A.state.level||1).map(w=>({h:w.h,p:w.p,v:gloss(w.v),level:w.level,k:plain(w.p)})).filter(w=>w.k.length>=1);
 K={mode,vs,log:[],pool,bag:[],up:[],gone:[],score:0,right:0,run:0,top:0,hearts:3,lost:[],wait:0,n:0};HP.paint();
 const s=$("#hpAir");if(s){window.scrollTo(0,0);$("#hpType").focus({preventScroll:true});hud();}
};
acts.kiStart=el=>kiteNew(+el.dataset.m);
acts.kiStop=()=>endKite();acts.kiHome=()=>{K=null;HP.paint();};
function hud(){if(K.vs){HP.tran.score(K.score,K.right);return;}$("#hpKs").textContent=K.score+" điểm";$("#hpKc").textContent=K.run>=3?"Chuỗi "+K.run:"";$("#hpKh").innerHTML=K.mode?Array.from({length:3},(_,i)=>'<i class="'+(i<K.hearts?"on":"")+'"></i>').join("")+'<span class="hp-sr">Còn '+K.hearts+' tim</span>':"Không tính tim";}
// Steering, label positions and scoring live here; hsk-canh-dong-v1.js paints the cranes of this list on every frame.
const flock=window.HSKHac=[],rnd=(a,b)=>a+Math.random()*(b-a);
function bird(o){return {x:0,y:0,way:Math.random()<.5?.4:2.74,aim:.4,think:0,turn:0,sail:rnd(0,9),pace:rnd(34,52),rest:0,sink:0,ph:rnd(0,6),amp:.8,pitch:.05,roll:0,a:1,k:.16,...o};}
function roam(q,dt,W,T){
 const edge=Math.min(150,W*.22),quick=W<600?.72:1;
 if((q.think-=dt)<=0){q.think=rnd(2.6,6);q.aim=Math.random()<.5?rnd(.36,1):rnd(2.14,2.78);}
 if(q.x<edge)q.aim=Math.min(q.aim,.5);else if(q.x>W-edge)q.aim=Math.max(q.aim,2.64);
 q.turn+=((Math.max(-1.1,Math.min(1.1,(q.aim-q.way)*1.5)))-q.turn)*Math.min(1,dt*2.2);q.way=Math.max(.34,Math.min(2.8,q.way+q.turn*dt));
 const wave=T*.55+q.sail,vy=q.sink+Math.cos(wave)*15+Math.cos(wave*1.73+q.sail)*9,vx=Math.cos(q.way)*q.pace*quick*1.25;
 q.x+=(vx+q.rest)*dt;q.y+=vy*dt;q.rest*=1-Math.min(1,dt*2);
 beat(q,dt,Math.cos(wave)<.25?1:.34);q.pitch+=((.07-(vy-q.sink)*.006)-q.pitch)*Math.min(1,dt*3);q.roll=q.turn*.28;
}
// full strokes while rising, a glide with half-open strokes while sinking
function beat(q,dt,amp){q.amp+=(amp-q.amp)*Math.min(1,dt*2.6);q.ph+=dt*6.283*(.95+.45*q.amp);}
function carry(u){u.el.style.transform="translate3d("+(u.x-75).toFixed(1)+"px,"+(u.y-58-u.k*18*Math.sin(u.ph-.7)*u.amp).toFixed(1)+"px,0)";u.el.classList.toggle("is-left",u.way>Math.PI/2);}
function spawn(W,H){
 if(!K.bag.length)K.bag=HP.mix(K.pool);
 // Two cranes in the air never share a spelling prefix, so typing is never ambiguous.
 const i=K.bag.findIndex(w=>!K.up.some(u=>u.w.k.startsWith(w.k)||w.k.startsWith(u.w.k)));if(i<0)return;
 const w=K.bag.splice(i,1)[0],el=document.createElement("div");el.className="hp-kite c"+(K.n++%4);el.innerHTML=HAC+'<i class="hp-cord"></i><b '+lang+' class="n'+w.h.length+'">'+w.h+'</b><em></em>';
 $("#hpAir").appendChild(el);const u=bird({w,el,x:W*[.2,.5,.68,.34,.6][K.n%5]*(W<600?.7:1),y:-70,k:W<600?.132:.178,sink:H/(K.mode||K.vs?Math.max(7,16-K.right*.18):22)});K.up.push(u);
}
function fly(ts){
 const sky=$("#hpSky,.vs-kite .vs-scene:not(.vs-art)");if(!sky||!K||K.over){fly.on=false;flock.length=0;return;}
 const dt=fly.last?Math.min(.05,(ts-fly.last)/1000):0,W=sky.clientWidth,H=sky.clientHeight,T=fly.t=(fly.t||0)+dt;fly.last=ts;
 K.wait-=dt;const floor=K.vs?H-96:H-190,edge=K.vs?(W<600?104:W*.2):W<600?70:98;
  if(!K.stop&&(K.wait<=0&&K.up.length<(W<600?3:5)||!K.up.length)){spawn(W,H);K.wait=K.mode||K.vs?Math.max(1.7,3.6-K.right*.05):4.5;}
  for(const u of K.up.slice()){
   for(const o of K.up)if(o!==u&&Math.abs(o.x-u.x)<(W<600?150:215)&&Math.abs(o.y-u.y)<170)u.rest+=(u.x>=o.x?1:-1)*dt*(W<600?95:190); // words never cover each other for long
   roam(u,dt,W,T);u.x=Math.max(edge,Math.min(W-edge,u.x));carry(u);if(!K.stop&&u.y>floor+58)drop(u);
  }
  // a named crane climbs away, a missed one sinks out of sight
  K.gone=K.gone.filter(u=>{u.age+=dt;beat(u,dt,u.saved?1:.2);u.x+=Math.cos(u.way)*(u.saved?190:40)*dt;u.y+=(u.saved?-60-430*u.age:70)*dt;u.pitch+=((u.saved?.42:-.12)-u.pitch)*Math.min(1,dt*3);u.a=Math.max(0,1-Math.max(0,u.age-(u.saved?.9:.1))*1.9);return u.a>0;});
  flock.length=0;flock.push(...K.up,...K.gone);if(K.vs)leaders(dt,W,H,T);
 requestAnimationFrame(fly);
}
function takeOff(){if(!fly.on&&K&&!K.over&&$("#hpAir")){fly.on=true;fly.last=0;requestAnimationFrame(fly);}}
/* Vietnamese keyboards (Telex) change letters while pinyin is typed: "xuesheng" arrives as "xuéheng", "wo" as "ưo". The marks tell which keys were pressed. */
const KEYS={"\u0301":"s","\u0300":"f","\u0309":"r","\u0303":"x","\u0323":"j"};
function pressed(raw,lone){ // lone: ư came from the key w alone
 let base="",mods="",tone=false;
 for(const c of raw.toLowerCase().replace(/đ/g,"d\u0335").normalize("NFD")){
  if(/[a-z]/.test(c))base+=c;else if(KEYS[c]){mods+=KEYS[c];tone=true;}else if(c==="\u0302"||c==="\u0335")mods+=base.slice(-1);
  else if(c==="\u031b"||c==="\u0306"){if(lone&&c==="\u031b"&&base.endsWith("u"))base=base.slice(0,-1);mods+="w";}
 }
 return {base,mods,tone};
}
function spells(raw,k){
 return [false,true].some(lone=>{
  const {base,mods,tone}=pressed(raw,lone);if(!mods)return base===k;
  let i=0,rest="";for(const c of k){if(c===base[i])i++;else rest+=c;}
  if(i<base.length)return false;
  for(const m of mods){const at=rest.indexOf(m);if(at<0)return false;rest=rest.slice(0,at)+rest.slice(at+1);}
  return !rest||tone&&/^[sfrxj]+$/.test(rest); // a second tone key replaces the first one
 });
}
// how many letters of k the typed text already covers
function reach(raw,k){const v=typed(raw);if(!v)return pressed(raw).base||!/ư/i.test(raw)?0:k[0]==="w"?1:0;if(k.startsWith(v)&&!pressed(raw).mods)return v.length;for(let n=1;n<=k.length;n++)if(spells(raw,k.slice(0,n)))return n;return k.startsWith(v)?v.length:0;}
// The keyboard may still hold the word that was just accepted and send its end again, together with the next key.
function unglue(raw,last){const {base,mods}=pressed(raw);if(!last||!mods)return raw;for(let i=0;i<last.length;i++){const end=last.slice(i);if(base.startsWith(end))return mods+base.slice(end.length);}return raw;}
HP.spells=spells;HP.unglue=unglue;
function leave(u,saved){K.up.splice(K.up.indexOf(u),1);u.age=0;u.saved=saved;K.gone.push(u);u.el.classList.add(saved?"is-saved":"is-lost");setTimeout(()=>u.el.remove(),500);}
function drop(u){
 leave(u,false);K.run=0;K.lost.push(u.w);K.log.push({...u.w,ok:false});HP.missWord(u.w,"Thả Hạc");
 $("#hpFall").innerHTML='<b '+lang+'>'+esc(u.w.h)+'</b> '+esc(u.w.p)+' · '+esc(u.w.v);
 if(K.mode&&--K.hearts<=0){K.stop=true;const round=K;setTimeout(()=>{if(K===round)endKite();},900);}hud();mark();
}
function mark(){const v=$("#hpType")?.value||"";let any=false;for(const u of K.up){const n=v?reach(v,u.w.k):0;any=any||n>0;u.el.classList.toggle("is-aim",n>0);u.el.querySelector("em").textContent=u.w.k.slice(0,n);}$("#hpType")?.classList.toggle("is-off",!!v&&!any);}
document.addEventListener("input",e=>{
 if(e.target.id!=="hpType"||!K||K.over||K.stop)return;const box=e.target,find=()=>K.up.find(x=>x.w.k===typed(box.value))||K.up.find(x=>spells(box.value,x.w.k));
 if(box.value&&box.value===K.raw&&performance.now()-K.at<600)box.value=""; // the keyboard put back the word that was just accepted
 if(!e.isComposing&&/\p{Script=Han}/u.test(box.value))box.value=""; // a Chinese keyboard puts the finished word in after it was accepted
 if(!K.up.some(x=>reach(box.value,x.w.k))){const v=unglue(box.value,K.last);if(v!==box.value&&K.up.some(x=>reach(v,x.w.k)))box.value=v;}
 const u=find();
 if(u){
  K.last=u.w.k;K.raw=box.value;K.at=performance.now();K.eaten=e.isComposing;
  leave(u,true);K.log.push({...u.w,ok:true});
  K.right++;K.run++;K.top=Math.max(K.top,K.run);K.score+=10+Math.min(20,Math.floor(K.run/3)*5)+Math.min(10,u.w.k.length);e.target.value="";HP.quiet(u.w.h);hud();if(K.up.length<2)K.wait=Math.min(K.wait,.4);
 }
 mark();
});
document.addEventListener("compositionend",e=>{if(e.target.id==="hpType"&&K?.eaten){K.eaten=false;setTimeout(()=>{e.target.value="";if(K)mark();});}});
document.addEventListener("keydown",e=>{if(e.target.id==="hpType"&&(e.key==="Enter"||e.key==="Escape")){e.preventDefault();e.target.value="";if(K)mark();}});
function endKite(){
 if(!K||K.over)return;K.over=true;K.xp=Math.min(60,K.right*2);if(K.right)HP.A.earn(K.xp,"games");
 if(K.mode&&K.score>(S().best.kite||0)){S().best.kite=K.score;K.record=true;}HP.A.save();if(HP.A.urlPage()==="games"&&play()==="kite"){HP.paint();window.scrollTo(0,0);}
}

// in a match each side has a leading crane at its edge of the sky: the more points, the higher it flies
function leaders(dt,W,H,T){
 const sc=HP.tran.scores(),small=W<600,l=K.lead||(K.lead=[0,1].map(i=>bird({way:i?2.74:.4,y:H*.55,k:small?.088:.2,ph:i*2,push:0,sc:0})));
 l.forEach((q,i)=>{
  if(sc[i]>q.sc){q.sc=sc[i];q.push=1;}q.push*=Math.exp(-1.4*dt);const top=small?150:205,low=H-(small?90:120),y=(top+low)/2-Math.max(-1,Math.min(1,(sc[i]-sc[1-i])/120))*(low-top)/2;
  q.y+=(y+8*Math.sin(T*1.1+i*2)-q.y)*(1-Math.exp(-1.8*dt));q.x=(i?W-(small?44:W*.1):small?44:W*.1)+6*Math.sin(T*.7+i);beat(q,dt,Math.max(q.push,.62));q.pitch=.05+.2*q.push;flock.push(q);HP.tran.tag(i,q.x,q.y+(small?22:48));
 });
}
HP.vs.kite={name:"Thả Hạc",rules:["Gõ pinyin của chữ hạc đang mang, không cần dấu thanh. Ví dụ <b "+lang+">学习</b> gõ <kbd>xuexi</kbd>, <b "+lang+">女</b> gõ <kbd>nv</kbd>.","Đấu 90 giây, hai bên nhận cùng một loạt từ. Đúng từ nào hạc bay lên từ đó, đúng liền nhiều từ được thêm điểm.","Hạc đầu đàn của ai nhiều điểm hơn thì bay cao hơn. Hết giờ, ai nhiều điểm hơn thì thắng.","Chơi một mình có 3 tim, hạc chạm hồ là mất một tim. Chọn thong thả thì không tính tim.",XP],art:()=>hills()+kites(),scene:t=>skyBody("")+t,box:typeBox,bot:[4.2,8,17],start:v=>kiteNew(0,v),log:()=>K?.log,stop(){if(K)K.over=true;},left(){K=null;}};

/* ---------- tones ---------- */
let N=null;const TM=["āáǎà","ēéěè","īíǐì","ōóǒò","ūúǔù","ǖǘǚǜ"],toneRow=c=>TM.find(r=>r.includes(c));
function toneAsk(){
 const pool=N.pool,rnd=HP.rnd,w=pool[Math.floor(rnd()*pool.length)],marks=[...w.p].map((c,i)=>toneRow(c)?i:-1).filter(i=>i>=0),opts=new Set([w.p]);
 for(let i=0;i<60&&opts.size<4;i++){const c=[...w.p];for(const m of marks)if(marks.length===1||rnd()<.6)c[m]=toneRow(c[m])[Math.floor(rnd()*4)];opts.add(c.join(""));}
 const l=HP.mix([...opts]);return {w,opts:l,a:l.indexOf(w.p)};
}
function tonePage(){
 if(!N||N.vs)return lobby("tone","vs",HP.tran.art("tone"),HP.tran.err(),btn("Chơi một mình","toStart","","secondary"),HP.vs.tone.rules);
 if(N.over)return back()+'<section class="panel hp-done"><p class="hp-dim">'+(N.record?"Kỷ lục mới":"Kỷ lục: "+(S().best.tone||0)+" điểm")+'</p><h2 class="hp-big">'+N.score+' điểm</h2><p>Đúng '+N.right+' / '+N.total+' câu.'+(N.xp?" +"+N.xp+" XP.":"")+'</p><div class="hp-tools">'+btn("Chơi lại","toStart")+link("Về trang game","games","secondary")+'</div></section>';
 const q=N.q;
 return '<section class="panel hp-quiz hp-live"><div class="hp-line"><b>'+N.score+' điểm</b><span id="hpToneT" class="hp-dim"></span></div><div class="hp-time"><i id="hpToneB"></i></div><h2 class="hp-ask is-han" '+lang+'>'+esc(q.w.h)+'</h2><p class="hp-dim">'+esc(gloss(q.w.v))+'</p>'+HP.optsHtml(q,"toPick",N.pick)+'<div class="hp-tools">'+btn(ic("audio")+" Nghe","say",'data-t="'+esc(q.w.h)+'"',"secondary sm")+btn("Dừng","toStop","","secondary sm")+'</div></section>';
}
const toneBox=()=>{const q=N.q;return '<h2 class="hp-ask is-han" '+lang+'>'+esc(q.w.h)+'</h2><p class="hp-dim">'+esc(gloss(q.w.v))+'</p>'+HP.optsHtml(q,"toPick",N.pick);};
HP.vs.tone={name:"Bắt Thanh",rules:["Mỗi câu hiện một từ và bốn cách đặt thanh. Chọn cách đúng.","Mỗi câu đúng được 10 điểm, đúng liền nhiều câu được thêm.","Đấu 90 giây, hai bên gặp cùng một loạt từ. Ai nhiều điểm hơn thì hạc bay trước và thắng khi hết giờ.","Chơi một mình có 60 giây, chọn sai mất 2 giây.",XP],art:()=>cranes(),scene:tags=>cranes(tags),box:toneBox,bot:[2.6,5.2,13],start:v=>toneNew(v),log:()=>N?.log,stop(){if(N)N.over=true;},left(){N=null;}};
const toneNew=vs=>{N={vs,log:[],pool:HP.pool(vs?.level||HP.A.state.level||1).filter(w=>[...w.p].some(toneRow)),end:Date.now()+(vs?1e9:60000),score:0,right:0,total:0,run:0,pick:null};N.q=toneAsk();HP.paint();window.scrollTo(0,0);HP.quiet(N.q.w.h);};
acts.toStart=()=>toneNew();
acts.toPick=el=>{if(!N||N.over||N.pick!=null)return;const i=+el.dataset.i,ok=i===N.q.a;N.pick=i;N.total++;N.log.push({h:N.q.w.h,p:N.q.w.p,v:gloss(N.q.w.v),ok});if(ok){N.right++;N.run++;N.score+=10+Math.min(10,Math.floor(N.run/3)*2);}else{N.run=0;N.end-=2000;HP.missWord(N.q.w,"Bắt Thanh");}if(N.vs)HP.tran.score(N.score,N.right);HP.paint();const me=N;setTimeout(()=>{if(N!==me||N.over)return;N.pick=null;N.q=toneAsk();if(play()==="tone"){HP.paint();HP.quiet(N.q.w.h);}},ok?450:1500);};
acts.toStop=()=>toneEnd();
function toneEnd(){if(!N||N.over)return;N.over=true;N.xp=Math.min(60,N.right*2);if(N.right)HP.A.earn(N.xp,"games");if(N.score>(S().best.tone||0)){S().best.tone=N.score;N.record=true;}HP.A.save();if(HP.A.urlPage()==="games"&&play()==="tone")HP.paint();}
setInterval(()=>{if(!N||N.over)return;const l=Math.max(0,N.end-Date.now()),t=$("#hpToneT"),b=$("#hpToneB");if(t)t.textContent="Còn "+Math.ceil(l/1000)+" giây";if(b)b.style.transform="scaleX("+Math.min(1,l/60000)+")";if(!l)toneEnd();},100);

let lastPlay="";
mounts.games=()=>{
 const p=play(),fresh=lastPlay!==p;if(fresh){HP.tran.moved(p);HP.more[lastPlay]?.left();if(lastPlay==="duel")dropWait();if(lastPlay==="kite"&&K&&!K.over){K=null;}if(lastPlay==="tone"&&N&&!N.over)N=null;lastPlay=p;if(p==="tone"&&N?.over||p==="kite"&&K?.over){N=K=null;HP.paint();return;}}
 if($("#hpRank"))void HP.rankLoad();
 if(p==="duel"&&D.v){if(D.phase==="end")finish();else{tick();next();}}
 if(document.querySelector("main[data-view=games] .hp-live"))HP.finale?.prepare(p);
 if(p==="kite"&&K?.over)HP.finale?.practice(p,K);
 HP.tran.mount(p);HP.more[p]?.mount(fresh);
 if(p==="kite")takeOff();
 if(p==="kite"&&K&&!K.over&&$("#hpAir")&&!$("#hpAir .hp-kite")&&K.up.length){for(const u of K.up)$("#hpAir").appendChild(u.el);hud();}
};
mounts.leaderboard=()=>{if($("#hpRank"))void HP.rankLoad();};
HP.left=()=>{HP.finale?.leave();HP.tran.moved("");dropWait();HP.more[lastPlay]?.left();K=null;N=null;lastPlay="";};
HP.homeArena=()=>'<section class="hp-home-arena hp"><div class="hp-f-copy"><h2>Song Hạc Tranh Tài</h2><p>Đấu từ vựng 1 với 1, có điểm và bảng hạng.</p><div class="hp-tools">'+link("Vào sân đấu","games?play=duel")+link("Tất cả game","games","secondary")+'</div></div>'+versus()+'</section>';
})();
