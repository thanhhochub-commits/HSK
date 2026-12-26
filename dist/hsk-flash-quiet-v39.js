/* HSK Panda V39: quiet, finger-led horizontal card transition.
 * Two full-size cards replace the 12 fragmented 3D ribbons.
 * Only translateX and subtle opacity change; text never scales or blurs.
 * Existing app controls SRS, tap reveal, swipe thresholds and navigation.
 */
(function(){
 "use strict";
 var scene=null,raf=0,watchdog=0;
 function clamp(v,min,max){return Math.max(min,Math.min(max,v));}
 function smooth(v){v=clamp(v,0,1);return v*v*(3-2*v);}
 function ease(v){v=clamp(v,0,1);return 1-Math.pow(1-v,3);}
 function reducedMotion(){return !!(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);}
 function isActive(){return !!scene;}
 function removeScene(){
  if(raf)cancelAnimationFrame(raf);
  if(watchdog)clearTimeout(watchdog);
  raf=0;watchdog=0;
  var s=scene;scene=null;
  if(!s)return;
  if(s.badge&&s.badge.isConnected)s.badge.remove();
  if(s.viewport&&s.viewport.isConnected)s.viewport.remove();
  if(s.card&&s.card.isConnected){
   s.card.classList.remove("hsk-v39-native-hidden");
   s.card.style.minHeight="";
  }
  if(s.layout&&s.layout.isConnected)s.layout.classList.remove("hsk-v39-host");
  document.documentElement.classList.remove("hsk-v39-no-overflow");
 }
 function makeCard(html,extra,width,height){
  var node=document.createElement("div");
  node.className="flash-central hsk-v39-card "+extra;
  node.style.width=width+"px";
  node.style.height=height+"px";
  node.innerHTML=html;
  return node;
 }
 function build(direction,preview){
  if(scene)return false;
  var card=document.querySelector(".flash-layout > .flash-central");
  var layout=card&&card.closest(".flash-layout");
  if(!card||!layout)return false;
  var rect=card.getBoundingClientRect(),host=layout.getBoundingClientRect();
  var width=rect.width,height=rect.height;
  if(width<20||height<20)return false;
  var current=card.innerHTML;
  var next=typeof preview==="function"?preview(direction):String(preview||"");
  if(!next)return false;

  card.classList.remove("flash-dragging");
  card.style.transform="";card.style.opacity="";
  card.style.removeProperty("--flash-left-opacity");
  card.style.removeProperty("--flash-right-opacity");
  card.style.minHeight=height+"px";
  card.classList.add("hsk-v39-native-hidden");
  layout.classList.add("hsk-v39-host");
  document.documentElement.classList.add("hsk-v39-no-overflow");

  var viewport=document.createElement("div");
  viewport.className="hsk-v39-viewport";
  viewport.setAttribute("aria-hidden","true");
  viewport.style.left=(rect.left-host.left+layout.scrollLeft-layout.clientLeft)+"px";
  viewport.style.top=(rect.top-host.top+layout.scrollTop-layout.clientTop)+"px";
  viewport.style.width=width+"px";
  viewport.style.height=height+"px";
  var back=makeCard(next,"hsk-v39-next",width,height);
  var front=makeCard(current,"hsk-v39-front",width,height);
  viewport.appendChild(back);
  viewport.appendChild(front);
  layout.appendChild(viewport);

  var badge=document.createElement("div");
  badge.className="hsk-v39-badge";
  badge.setAttribute("aria-hidden","true");
  badge.textContent=direction==="left"?"← Chưa nhớ":"Tiếp theo →";
  document.body.appendChild(badge);
  scene={card:card,layout:layout,viewport:viewport,front:front,back:back,
   badge:badge,direction:direction,width:width,height:height,
   progress:0,dragX:0,status:"drag"};
  paint(scene,0,0);
  return true;
 }
 function paint(s,progress,dx){
  if(!s||!s.viewport.isConnected)return;
  var p=clamp(progress,0,1);
  dx=Number(dx)||0;
  s.progress=p;s.dragX=dx;
  var sign=s.direction==="left"?-1:1;

  // The old card follows the finger, while the next card stays beneath it.
  // At completion the old card exits cleanly; neither card is ever resized.
  var travel=clamp(dx*.94,-s.width*1.12,s.width*1.12);
  var reduce=reducedMotion();
  s.front.style.transform=reduce?"none":"translate3d("+travel.toFixed(2)+"px,0,0)";
  s.front.style.opacity=(reduce?1-p:1-.18*smooth((p-.50)/.50)).toFixed(3);
  s.back.style.transform=reduce?"none":"translate3d("+(-sign*s.width*.18*(1-p)).toFixed(2)+"px,0,0)";
  s.back.style.opacity=(reduce?1:(.84+.16*smooth((p-.04)/.86))).toFixed(3);

  // The indicator stays in the upper corner, regardless of viewport width.
  var badge=s.badge,rect=s.card.getBoundingClientRect();
  var left=s.direction==="left",inset=clamp(rect.width*.028,11,20);
  badge.textContent=left?"← Chưa nhớ":"Tiếp theo →";
  badge.classList.toggle("hsk-v39-badge-left",left);
  badge.classList.toggle("hsk-v39-badge-right",!left);
  badge.style.left=(left?rect.left+inset:rect.right-inset).toFixed(2)+"px";
  badge.style.top=(rect.top+clamp(rect.height*.18,48,63)).toFixed(2)+"px";
  badge.style.transform=left?"translate(0,-50%)":"translate(-100%,-50%)";
  var show=Math.abs(dx)>=10;
  badge.style.visibility=show?"visible":"hidden";
  badge.style.opacity=show?(.70+.16*smooth((Math.abs(dx)-10)/80)).toFixed(3):"0";
 }
 function drag(dx,preview){
  if(!isFinite(dx)||dx===0)return false;
  var direction=dx<0?"left":"right",s=scene;
  if(!s){if(!build(direction,preview))return false;s=scene;}
  if(s.status!=="drag")return false;
  if(s.direction!==direction){removeScene();if(!build(direction,preview))return false;s=scene;}
  paint(s,clamp(Math.abs(dx)/(s.width*.94),0,.99),dx);
  return true;
 }
 function release(commit,velocity,callback){
  var s=scene;if(!s||s.status!=="drag")return false;
  s.status="settling";
  var from=s.progress,fromX=s.dragX,to=commit?1:0;
  var destination=commit?(s.direction==="left"?-s.width*1.10:s.width*1.10):0;
  var distance=Math.abs(destination-fromX)/s.width;
  var speed=Math.abs(Number(velocity)||0);
  var duration=clamp(340*distance/(1+speed*.20),160,390);
  if(!commit)duration=clamp(190*distance,110,210);
  if(reducedMotion())duration=180;
  var done=false,start=null;
  function finish(){
   if(done||scene!==s)return;
   done=true;var attached=s.card.isConnected;removeScene();
   if(commit&&attached&&typeof callback==="function")callback();
  }
  if(duration===0){finish();return true;}
  function step(t){
   if(scene!==s)return;
   if(!s.viewport.isConnected){removeScene();return;}
   if(start===null)start=t;
   var q=ease((t-start)/duration);
   paint(s,from+(to-from)*q,fromX+(destination-fromX)*q);
   if(q<1)raf=requestAnimationFrame(step);else finish();
  }
  raf=requestAnimationFrame(step);
  watchdog=setTimeout(finish,duration+320);
  return true;
 }
 function trigger(direction,preview,callback){
  if(!build(direction,preview)){
   if(!scene&&typeof callback==="function")callback();
   return false;
  }
  paint(scene,0,0);
  return release(true,0,callback);
 }
 function cancel(){if(scene&&scene.status==="drag")return release(false,0,null);return false;}
 window.HSKFragmentRoll={
  begin:build,drag:drag,release:release,trigger:trigger,cancel:cancel,
  isActive:isActive,getProgress:function(){return scene?scene.progress:0;}
 };
})();