/* HSK HeZi home scene (the first crane flies above the painted mountains) and the short fade between screens.
   Decoration only: the scene is aria-hidden and the page works the same without this file. */
(function(){
 "use strict";
 var still=window.matchMedia("(prefers-reduced-motion: reduce)"),fine=window.matchMedia("(hover: hover) and (pointer: fine)");
 function scene(){return '<div class="kc-stage" aria-hidden="true"><img src="hz-hac-bay.webp" width="420" height="318" loading="lazy" alt=""></div>';}
 window.HSKDepth={scene:scene};
 if(still.matches)return;
 // Loops rest while their picture is outside the window.
 var eye=new IntersectionObserver(function(list){list.forEach(function(e){e.target.classList.toggle("is-off",!e.isIntersecting);});});
 function watch(){document.querySelectorAll(":is(.hp-versus,.hp-pull,.hp-kites,.kc-stage):not([data-eye])").forEach(function(el){el.dataset.eye="";eye.observe(el);});}
 // Each screen change fades in once; answers and filters on the same screen do not replay it.
 var view=null;
 new MutationObserver(function(){
  watch();
  var main=document.querySelector("main"),next=main&&main.dataset.view;
  if(!next||next===view)return;
  var first=view===null;view=next;
  if(!first)main.animate([{opacity:0,transform:"translateY(10px)"},{opacity:1,transform:"none"}],{duration:260,easing:"cubic-bezier(.2,.8,.2,1)"});
 }).observe(document.getElementById("app")||document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["data-view"]});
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
