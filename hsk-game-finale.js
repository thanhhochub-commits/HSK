/* Five short, silent HeZi films. Track points are [seconds, x%, y%].
   Track 0 follows the winner, track 1 the other player, independent of seat. */
(() => {
"use strict";
const HP=window.HSKPlus;
if(!HP)return;
const films={
 ca:{file:"finish-ca.mp4",art:"hz-vu-mon.webp",title:"Cá Chép Vượt Vũ Môn",win:"Cá chép hóa rồng",lose:"Lỡ nhịp vượt thác",cut:3.28,burst:3.85,
  a:[[0,41,55],[1,42,52],[2,46,49],[3,49,38],[4,51,46],[5,57,36],[6,62,34],[7,65,31],[9,66,27]],
  b:[[0,63,72],[.67,62,70],[1,63,68],[1.33,66,69],[1.67,69,76],[2,74,77],[2.24,75,80]]},
 duel:{file:"finish-duel.mp4",art:"hz-san-dau.webp",title:"Song Hạc Tranh Tài",win:"Bay qua vầng nhật",lose:"Khuất sau đỉnh núi",cut:3.52,burst:4.7,
  a:[[0,39,51],[1,44,45],[2,52,38],[3,59,31],[4,63,26],[5,55,40],[6,49,45],[7,50,47],[8,52,43],[9,56,41]],
  b:[[0,23,65],[1,28,64],[2,29,57],[3,38,59],[3.6,34,67]]},
 cau:{file:"finish-suoi.mp4",art:"hz-ghenh.webp",title:"Hạc Qua Suối",win:"Sải cánh qua suối",lose:"Chạm mặt nước",cut:3.55,burst:3.1,
  a:[[0,48,51],[1,53,48],[2,64,45],[3,74,38],[4,82,26],[5,75,25],[6,73,26],[7,70,28],[8,71,32],[9,72,32]],
  b:[[0,32,58],[1,35,61],[2,36,67],[2.8,40,75],[3.6,40,79]]},
 lat:{file:"finish-lat.mp4",art:"hz-truc.webp",title:"Lật Thẻ",win:"Mở trọn bộ thẻ",lose:"Thẻ rơi bên rừng trúc",cut:2.86,burst:3.35,
  a:[[0,69,46],[1,68,44],[2,67,43],[3,69,45],[5,70,46],[9,71,46]],
  b:[[0,23,63],[1,23,61],[2,23,63],[2.65,22,77],[3,21,87]]},
 kite:{file:"finish-den.mp4",art:"hz-son-thuy.webp",title:"Thả Hạc",win:"Đón ánh bình minh",lose:"Lạc giữa tầng mây",cut:5.48,burst:5.8,
  a:[[0,33,42],[1,35,38],[2,39,34],[3,42,30],[4,32,26],[5,27,30],[6,30,30],[7,34,30],[8,42,27],[9,50,29]],
  b:[[0,71,57],[1,68,58],[2,66,57],[3,70,68],[4,69,79],[5,68,89]]}
};
const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v));
function at(track,t){
 const i=track.findIndex(p=>p[0]>t);
 if(i<0)return track.at(-1).slice(1);
 if(!i)return track[0].slice(1);
 const [a,x,y]=track[i-1],[b,u,v]=track[i],p=(t-a)/(b-a);
 return [x+(u-x)*p,y+(v-y)*p];
}
// A foreground layer only. The decoder handles all painterly background movement.
function flourish(canvas,key,win,point){
 const c=canvas.getContext("2d");
 if(!c)return ()=>{};
 const [x,y]=[point[0]*9.6,point[1]*5.4];
 const sparks=Array.from({length:win?42:30},(_,i)=>{
  const a=i*2.39996;
  return [Math.cos(a),Math.sin(a),55+(i*53%132),i*.009,2+i%5];
 });
 function ring(rx,ry,alpha,color,angle=0){
  c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=2.4;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.stroke();
 }
 function feather(s){
  c.fillStyle="#fff8e0";c.beginPath();c.moveTo(-s*2,0);c.quadraticCurveTo(0,-s*1.8,s*2,0);c.quadraticCurveTo(s,s,-s*2,0);c.fill();
  c.strokeStyle="#8f806a";c.lineWidth=.7;c.beginPath();c.moveTo(-s*2-3,1);c.lineTo(s*1.6,-.4);c.stroke();
 }
 let dirty=false;
 return t=>{
  const active=t>=0&&t<=2.7;
  if(dirty)c.clearRect(0,0,960,540);
  dirty=active;
  if(!active)return;
  const water=key==="ca"||key==="cau",cards=key==="lat",night=key==="duel";
  if(win||water)for(let j=0;j<3;j++){
   const f=clamp((t-j*.18)/1.26),z=1-(1-f)**2;
   if(f>0&&f<1)ring(12+z*(win?220:150),6+z*(win?75:26),.88*(1-f),win?"#ffdf80":"#dffaff",win?-.28+j*.2:0);
  }
  for(const [a,b,r,d,s] of sparks){
   const u=t-d;if(u<=0||u>=2.2)continue;
   c.save();const drift=1-Math.exp(-2.5*u),px=x+a*r*drift,py=y+b*r*drift;
   c.globalAlpha=Math.min(1,u*12,2.2-u);
   if(win){
    c.translate(px,py-u*36);c.rotate(u*1.7);
    c.fillStyle=s>3?"#fff2a2":"#fbc04e";c.beginPath();
    for(let k=0;k<8;k++){let l=k%2?1:s*1.6;c.lineTo(Math.cos(k*Math.PI/4)*l,Math.sin(k*Math.PI/4)*l)}c.closePath();c.fill();
   }else if(water){
    const h=u*(r*2-300*u);
    if(h>0){c.translate(px,y-h);c.rotate(a*u);c.fillStyle="#e8ffff";c.beginPath();c.ellipse(0,0,s*.5,s*1.6,0,0,Math.PI*2);c.fill()}
   }else if(cards){
    c.translate(px,py-145*u+145*u*u);c.rotate(a+u*b*4);
    c.fillStyle=s>4?"#202b2a":s<4?"#c13d24":"#ebc680";
    c.beginPath();c.moveTo(-s*2,-s);c.lineTo(s*1.4,-s);c.lineTo(s,s*2);c.lineTo(-s,0);c.fill();
   }else{
    c.translate(px+Math.sin(u*5+r)*25+(night?-80:72)*u,py+u*u*54-36*u);c.rotate(b+Math.sin(u*4+a));feather(s*1.55);
   }
   c.restore();
  }
  c.globalAlpha=1;
 };
}
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
let current=null,buffer=null,previous=null;
function discard(v){
 if(!v)return;
 v.pause();v.removeAttribute("src");v.load();
}
function media(file){
 const el=document.createElement("video");
 el.muted=el.defaultMuted=el.playsInline=true;el.disablePictureInPicture=true;
 el.preload="auto";el.setAttribute("aria-hidden","true");el.src=file;
 return el;
}
function prepare(key){
 if(buffer?.key===key)return;
 discard(buffer?.el);discard(buffer?.black);buffer=null;
 if(Object.hasOwn(films,key)&&!reduced.matches&&!navigator.connection?.saveData&&!document.hidden){
  buffer={key,el:media(films[key].file),black:key==="ca"?media("finish-black.mp4"):null};
 }
}
function show(data,manual){
 const {key,players,state,solo}=data,f=films[key],win=state==="win",loss=state==="loss";
 const draw=state==="draw",short=loss||draw||state==="score",end=draw||state==="score"?1.75:key==="ca"?2.81:f.cut;
 const still=reduced.matches;
 const dialog=document.createElement("dialog");
 dialog.className="hz-film hf-"+state;
 dialog.setAttribute("aria-label","Kết quả trận đấu · "+f.title);
 dialog.innerHTML='<div class="hf-head"><span></span><button type="button" autofocus>Bỏ qua <i aria-hidden="true">›</i></button></div>'+
 '<div class="hf-stage"><div class="hf-shot"><div class="hf-poster"></div><canvas width="960" height="540" aria-hidden="true"></canvas><div class="hf-labels" aria-hidden="true"></div></div>'+
 '<div class="hf-result"><div class="hf-seal" lang="zh-CN"></div><div><h2></h2><p></p></div></div></div>'+
 '<div class="hf-scores"></div><div class="hf-time"></div>';
 const q=s=>dialog.querySelector(s),stage=q(".hf-stage"),shot=q(".hf-shot"),canvas=q("canvas"),skip=q("button"),poster=q(".hf-poster");
 poster.style.backgroundImage='url("'+f.art+'")';
 q(".hf-head span").textContent=f.title;
 const headline=draw?"Hòa trận":loss?(solo?"Chưa về đích":"Bạn thua"):win?(solo?"Hoàn thành":"Chiến thắng"):"Kết thúc lượt chơi";
 q("h2").textContent=headline;
 q(".hf-seal").textContent=draw?"和":loss?"惜":win?"胜":"终";
 q(".hf-result p").textContent=draw?"Hai bên ngang sức":!solo?"Người thắng: "+players[0].name:loss?f.lose:win?f.win:players[0].name;
 let w=0,h=0;
 const clock=q(".hf-time");
 const tags=players.map((p,i)=>{
  const card=document.createElement("div"),rank=document.createElement("span"),name=document.createElement("b"),score=document.createElement("strong");
  card.className="hf-player"+(p.me?" hf-me":"");
  rank.textContent=p.me?"Bạn":"Đối thủ";
  name.textContent=name.title=p.name;
  score.textContent=Number(p.score||0).toLocaleString("vi-VN");
  card.append(rank,name,score);q(".hf-scores").append(card);
  if(!solo&&!draw&&i===0)card.classList.add("hf-first");
  const tag=document.createElement("div");
  tag.className="hf-tag"+(p.me?" hf-mine":"");
  if(!solo&&!draw&&i===0)tag.classList.add("hf-leader");
  tag.textContent=p.name;tag.title=p.name;
  q(".hf-labels").append(tag);
  return {tag,i,card};
 });
 const controller=new AbortController(),signal=controller.signal;
 let video=null,raf=0,closed=false,finished=false,tail=0,paused=0,last=-1,started=false,timeout=0,limit=0;
 const [tx,ty]=at(loss?f.b:f.a,short?end:f.burst);
 const impact=win||loss?flourish(canvas,key,win,[tx,ty]):null;
 const measure=()=>{
  w=stage.clientWidth;h=stage.clientHeight;
  for(const o of tags){o.width=o.tag.offsetWidth;o.height=o.tag.offsetHeight}
 };
 const obs=new ResizeObserver(measure);
 function close(){
  if(closed)return;closed=true;
  clearTimeout(timeout);clearTimeout(limit);cancelAnimationFrame(raf);controller.abort();obs.disconnect();
  discard(video);dialog.close();dialog.remove();document.documentElement.classList.remove("hf-playing");
  if(current?.close===close)current=null;
 }
 let revealed=0;
 function reveal(){
  if(finished)return;finished=true;revealed=performance.now();
  dialog.classList.add("hf-final");skip.firstChild.data="Xem kết quả ";
  for(const {card} of tags)card.classList.add("hf-done");
 }
 function complete(){
  if(closed)return;
  reveal();clearTimeout(limit);clearTimeout(timeout);cancelAnimationFrame(raf);
  const left=1800-(performance.now()-revealed);
  if(left>0)timeout=setTimeout(close,left);else close();
 }
 function fallback(){
  if(closed||tail||finished)return;
  if(video)video.pause();
  dialog.classList.remove("hf-ready");dialog.classList.add("hf-still");
  reveal();clearTimeout(timeout);clearTimeout(limit);cancelAnimationFrame(raf);
  timeout=setTimeout(close,still?2100:2850);
 }
 function paint(t,after){
  // Times are taken from the film, so a delayed frame never moves a name to the other bird.
  let prev=null;
  for(const o of tags){
   const second=solo?loss:o.i===1,track=second?f.b:f.a;
   if(o.faded)continue;
   const [u,v]=at(track,t);
   const width=o.width,height=o.height;
   let x=clamp(w*u/100-width/2,6,w-width-6);
   // Keep the label on the same side throughout the fall, then pin it at the edge.
   let y=h*v/100+(second&&key!=="ca"?height*.85:-height*1.96);
   if(key==="lat")y=h*v/100+(second?height*1.5:-height*2.5);
   y=clamp(y,4,h-height-8);
   if(prev&&x<prev.x+prev.w+4&&x+width+4>prev.x&&Math.abs(prev.y-y)<height+5)
    y=prev.y+height*2+5<h?prev.y+height+5:prev.y-height-5;
   const a=second?Math.min(track.at(-1)[0]-.1,short?end+.12:4):(short?end:Math.min(5.9,f.burst+1.3));
   const opacity=clamp((a-t-after)*3);
   if(!opacity)o.faded=true;
   o.tag.style.opacity=String(opacity);
   o.tag.style.transform="translate3d("+Math.round(x)+"px,"+Math.round(y)+"px,0)";
   prev={x,y,w:width};
  }
  impact?.(short?after:t-f.burst);
  const duration=short?end+2.1:video.duration||9.7;
  clock.style.transform="scaleX("+clamp((t+after)/duration)+")";
 }
 function tick(now){
  if(closed||document.hidden)return;
  const t=video.currentTime;
  if(short&&!tail&&t>=end){
   video.pause();tail=now;dialog.classList.add("hf-impact");
   if(loss){
    shot.style.transformOrigin=tx+"% "+ty+"%";
    shot.style.transform="scale("+(key==="lat"?1.38:1.23)+")";
   }
  }
  const after=tail?(now-tail)/1000:0;
  if(tail&&after>=2.1){complete();return}
  if(now-last>=31){
   last=now;
   if((tail&&after>.45)||(!short&&t>=Math.min(6.4,video.duration-1.6)))reveal();
   paint(short?Math.min(t,end):t,after);
  }
  raf=requestAnimationFrame(tick);
 }
 skip.onclick=close;
 dialog.addEventListener("cancel",e=>{e.preventDefault();close()},{signal});
 window.addEventListener("hashchange",close,{signal});
 window.addEventListener("pagehide",close,{signal});
 document.addEventListener("visibilitychange",()=>{
  if(!video||closed||dialog.classList.contains("hf-still"))return;
  if(document.hidden){paused=performance.now();video.pause();cancelAnimationFrame(raf)}
  else if(tail){tail+=performance.now()-paused;raf=requestAnimationFrame(tick)}
  else video.play().catch(fallback);
 },{signal});
 document.body.append(dialog);dialog.showModal();document.documentElement.classList.add("hf-playing");
 current={data,close};measure();obs.observe(stage);
 if(still||(!manual&&navigator.connection?.saveData)){fallback();return}
 // The arena renders the local koi in white/red and its rival in charcoal/gold.
 const blackWins=key==="ca"&&loss;
 video=buffer?.key===key?(blackWins?buffer.black:buffer.el):media(blackWins?"finish-black.mp4":f.file);
 if(buffer?.black!==video)discard(buffer?.black);
 if(buffer?.el!==video)discard(buffer?.el);
 buffer=null;
 shot.insertBefore(video,canvas);
 video.addEventListener("ended",complete,{signal});
 video.addEventListener("error",fallback,{signal});
 video.addEventListener("playing",()=>{
  if(closed||dialog.classList.contains("hf-still")){video.pause();return}
  clearTimeout(timeout);
  if(!started){
   started=true;
   const firstFrame=()=>{
    if(closed||dialog.classList.contains("hf-still"))return;
    paint(video.currentTime,0);dialog.classList.add("hf-ready");
   };
   if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(firstFrame);else firstFrame();
  }
  cancelAnimationFrame(raf);raf=requestAnimationFrame(tick);
 },{signal});
 video.addEventListener("waiting",()=>{clearTimeout(timeout);timeout=setTimeout(fallback,4100)},{signal});
 video.playbackRate=short?1:1.18;
 if(short){
  // Never show the embedded victory caption on a loss, even on a very busy frame.
  video.addEventListener("timeupdate",()=>{if(video.currentTime>=end&&!tail&&!finished)video.pause()},{signal});
 }
 timeout=setTimeout(fallback,4100);limit=setTimeout(complete,14500);
 video.play().catch(fallback);
}

function present(data){
 const tools=document.querySelector("#hpDuel .hp-end .hp-tools, .hp-done .hp-tools");
 if(!tools||typeof HTMLDialogElement==="undefined"||HP.A.urlPage()!=="games"||HP.param("play")!==data.key)return;
 if(!tools.querySelector(".hf-again")){
  const replay=document.createElement("button");
  replay.type="button";replay.className="btn secondary hf-again";
  replay.textContent="Xem lại cảnh kết";
  replay.onclick=()=>{if(!current)show(data,true)};
  tools.append(replay);
 }
 if(previous===data.id)return;
 previous=data.id;
 current?.close();
 if(!document.hidden)show(data,false);
}
function match(v,record){
 const key=v.g||"duel",e=v.end;
 if(!Object.hasOwn(films,key)||!e||!v.m)return;
 const solo=v.kind==="solo",won=e.win===v.me;
 const state=solo?(record?"win":"score"):e.win<0?"draw":won?"win":"loss";
 // Track A is the winning character in every clip, regardless of the viewer.
 const order=solo?[v.me]:state==="draw"?[v.me,1-v.me]:[e.win,1-e.win];
 const players=order.map(i=>({me:i===v.me,name:String(v.names?.[i]||(i===v.me?HP.duel.nick()||"Bạn":"Đối thủ")),score:v.sc[i]}));
 queueMicrotask(()=>present({id:key+"-"+v.m,key,state,solo,players}));
}
const soloKeys=new WeakMap();
function soloId(g){if(!soloKeys.has(g))soloKeys.set(g,Symbol());return soloKeys.get(g)}
function practice(key,g,cleared){
 if(!g||g.vs||!g.over)return;
 const state=cleared===false?"loss":cleared||g.record?"win":"score";
 queueMicrotask(()=>present({id:soloId(g),key,state,solo:true,players:[{name:HP.duel.nick()||"Bạn",me:true,score:g.score}]}));
}
HP.finale={match,practice,prepare,leave(){current?.close();prepare(null)}};
})();