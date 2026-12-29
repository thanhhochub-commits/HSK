/* HSK HeZi home scene (the first crane flies above the painted mountains).
   Decoration only: the scene is aria-hidden and the page works the same without this file. */
(function(){
 "use strict";
 var still=window.matchMedia("(prefers-reduced-motion: reduce)"),fine=window.matchMedia("(hover: hover) and (pointer: fine)");
 function scene(){return '<div class="kc-stage" aria-hidden="true"><img src="hz-hac-bay.webp" width="420" height="318" loading="lazy" alt=""></div>';}
 window.HSKDepth={scene:scene};
 if(still.matches)return;
 // Loops rest while their picture is outside the window.
 var eye=new IntersectionObserver(function(list){list.forEach(function(e){e.target.classList.toggle("is-off",!e.isIntersecting);});});
 const selector=":is(.hp-versus,.hp-pull,.hp-kites,.kc-stage):not([data-eye])";
 function observeScene(el){el.dataset.eye="";eye.observe(el)}
 function watch(node){
  if(node.nodeType!==1)return;
  if(node.matches(selector))observeScene(node);
  if(node.childElementCount)node.querySelectorAll(selector).forEach(observeScene);
 }
 watch(document.body);
 new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(watch))).observe(document.getElementById("app")||document.body,{childList:true,subtree:true});
 if(!fine.matches)return;
 var frame=0,event=null;
 document.addEventListener("pointermove",function(e){
  event=e;if(frame)return;
  frame=requestAnimationFrame(function(){
   frame=0;var hero=event.target.closest?.(".duck-hero"),stage=hero&&hero.querySelector(".kc-stage");if(!stage)return;
   var box=hero.getBoundingClientRect();
   stage.style.setProperty("--look-x",(((event.clientX-box.left)/box.width-.5)*12).toFixed(1)+"px");
   stage.style.setProperty("--look-y",(((event.clientY-box.top)/box.height-.5)*8).toFixed(1)+"px");
  });
 },{passive:true});
})();
