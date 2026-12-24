/* HSK Duck depth layer: the home scene (three blocks set with the current lesson) and a light pointer tilt.
   Decoration only: every element here is aria-hidden and the page works the same without this file. */
(function(){
 "use strict";
 var still=window.matchMedia("(prefers-reduced-motion: reduce)"),fine=window.matchMedia("(hover: hover) and (pointer: fine)");
 function cube(ch,i){return '<div class="kc-cube kc-cube-'+(i+1)+'"><div class="kc-cube-body"><i class="kc-face kc-front" lang="zh-CN">'+ch+'</i><i class="kc-face kc-right"></i><i class="kc-face kc-left"></i><i class="kc-face kc-top"></i></div></div>';}
 function scene(text){
  // The blocks spell the learner's current lesson; short titles are completed with 学 and 好.
  var chars=Array.from(new Set((String(text||"")+"学好字").match(/\p{Script=Han}/gu)||[])).slice(0,3);
  return '<div class="kc-stage" aria-hidden="true"><div class="kc-scene">'
  +'<div class="kc-blocks">'+chars.map(cube).join("")+'</div></div></div>';
 }
 window.HSKDepth={scene:scene};
 if(still.matches)return;
 var root=document.documentElement;
 root.classList.add("kc-arrive");setTimeout(function(){root.classList.remove("kc-arrive");},2200);
 var frame=0,event=null,tilted=null;
 function clear(){if(tilted){tilted.style.removeProperty("--tilt-x");tilted.style.removeProperty("--tilt-y");tilted=null;}}
 function paint(){
  frame=0;var e=event,hero=e.target.closest?.(".duck-hero"),card=e.target.closest?.(".duck-goal-card,.duck-pack-card,.duck-library-shortcut,.duck-track,.pro-plan");
  if(card!==tilted)clear();
  var host=hero||card;if(!host)return;
  var box=host.getBoundingClientRect(),x=(e.clientX-box.left)/box.width-.5,y=(e.clientY-box.top)/box.height-.5,stage=hero&&hero.querySelector(".kc-stage");
  if(stage){stage.style.setProperty("--look-x",(-y*10).toFixed(2)+"deg");stage.style.setProperty("--look-y",(x*20).toFixed(2)+"deg");}
  else if(card){tilted=card;card.style.setProperty("--tilt-x",(-y*7).toFixed(2)+"deg");card.style.setProperty("--tilt-y",(x*7).toFixed(2)+"deg");}
 }
 if(fine.matches){
  document.addEventListener("pointermove",function(e){event=e;if(!frame)frame=requestAnimationFrame(paint);},{passive:true});
  root.addEventListener("pointerleave",clear);
 }else{
  // Touch screens have no hover, so the scene turns slightly with the page scroll instead.
  addEventListener("scroll",function(){if(!frame)frame=requestAnimationFrame(function(){frame=0;var stage=document.querySelector(".kc-stage");if(stage)stage.style.setProperty("--look-y",(Math.min(scrollY,500)/500*24-6).toFixed(2)+"deg");});},{passive:true});
 }
})();
