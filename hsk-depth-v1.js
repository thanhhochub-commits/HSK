/* HSK Duck depth layer: the home scene (logo landscape + movable-type blocks) and a light pointer tilt.
   Decoration only: every element here is aria-hidden and the page works the same without this file. */
(function(){
 "use strict";
 var still=window.matchMedia("(prefers-reduced-motion: reduce)"),fine=window.matchMedia("(hover: hover) and (pointer: fine)");
 function svg(name,body){return '<svg class="kc-layer kc-'+name+'" viewBox="0 0 560 440" focusable="false">'+body+'</svg>';}
 function blossom(x,y,r){
  for(var i=0,s="";i<5;i++){var a=i*Math.PI*.4-Math.PI/2;s+='<circle cx="'+(x+Math.cos(a)*r*.78).toFixed(1)+'" cy="'+(y+Math.sin(a)*r*.78).toFixed(1)+'" r="'+(r*.62).toFixed(1)+'"/>';}
  return '<g fill="#c8424c">'+s+'</g><circle cx="'+x+'" cy="'+y+'" r="'+(r*.3).toFixed(1)+'" fill="#f3c063"/>';
 }
 function cloud(x,y,k){return '<g transform="translate('+x+' '+y+') scale('+k+')"><path d="M8 52c-16 0-16-24 2-24 0-22 32-26 38-8 12-14 38-6 34 14 18-4 26 18 8 18Z" fill="#fceeda" stroke="#b68c76" stroke-width="3" stroke-linejoin="round"/><path d="M26 40c-8-2-6-14 3-12 7 2 5 11-1 9M62 42c-9-1-8-15 3-14 8 1 7 12 0 11" fill="none" stroke="#b68c76" stroke-width="3" stroke-linecap="round"/></g>';}
 function cube(ch,i){return '<div class="kc-cube kc-cube-'+(i+1)+'"><div class="kc-cube-body"><i class="kc-face kc-front" lang="zh-CN">'+ch+'</i><i class="kc-face kc-right"></i><i class="kc-face kc-left"></i><i class="kc-face kc-top"></i></div></div>';}
 function scene(text){
  // The blocks spell the learner's current lesson; short titles are completed with 学 and 好.
  var chars=Array.from(new Set((String(text||"")+"学好字").match(/\p{Script=Han}/gu)||[])).slice(0,3);
  return '<div class="kc-stage" aria-hidden="true"><div class="kc-scene">'
  +svg("disc",'<defs><clipPath id="kcDisc"><circle cx="290" cy="200" r="176"/></clipPath><linearGradient id="kcMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fceeda" stop-opacity="0"/><stop offset="1" stop-color="#fceeda"/></linearGradient></defs>'
   +'<circle cx="290" cy="200" r="180" fill="#fceeda"/><g clip-path="url(#kcDisc)"><circle cx="352" cy="118" r="34" fill="#efb56b" opacity=".75"/>'
   +'<path d="M96 250l58-74 34 38 52-88 46 70 30-34 62 76 40-52 70 84v110H96Z" fill="#ead0be"/><path d="M96 296l70-62 44 40 58-74 60 72 40-34 100 74v90H96Z" fill="#d3ac97"/><path d="M96 262h392v70H96Z" fill="url(#kcMist)"/><path d="M96 340c60-44 92-6 140-34s80-6 120 6 70-10 132 20v70H96Z" fill="#b68c76"/>'
   +'<g fill="#79252e"><path d="M398 236h44l-9-10h-26zM403 252h34v-14h-34zM392 256h56l-10-9h-36zM401 276h38v-19h-38zM418 214h4v12h-4z"/></g></g>'
   +'<g fill="none" stroke="#3d1117" stroke-linecap="round"><path d="M226 34a180 180 0 1 0 146 8" stroke-width="22"/><path d="M196 34a194 194 0 0 0-88 236" stroke-width="7"/><path d="M398 32a196 196 0 0 1 72 250" stroke-width="9"/><path d="M250 24c26-6 50-6 74-2" stroke-width="9"/></g>')
  +svg("branch",'<g fill="none" stroke="#2d1819" stroke-linecap="round"><path d="M42 214c30-40 44-74 88-92 34-14 50-6 84-30" stroke-width="8"/><path d="M96 144c-4-26 8-44 22-58M150 116c16 10 34 8 50 22" stroke-width="5"/></g>'+[[118,82,17],[60,186,15],[96,138,19],[150,112,16],[204,140,15],[216,88,18],[176,96,11],[78,164,10]].map(function(b){return blossom(b[0],b[1],b[2]);}).join(""))
  +svg("lantern",'<g class="kc-swing"><path d="M446 0v66M446 160v22" stroke="#e6a94a" stroke-width="3"/><rect x="428" y="62" width="36" height="11" rx="3" fill="#e6a94a"/><ellipse cx="446" cy="112" rx="46" ry="42" fill="#d4472f"/><path d="M446 70v84M428 73c-16 24-16 54 0 78M464 73c16 24 16 54 0 78" fill="none" stroke="#f3c063" stroke-width="2.5" opacity=".75"/><rect x="428" y="151" width="36" height="11" rx="3" fill="#e6a94a"/><path d="M440 182h12l3 34h-18z" fill="#d4472f"/></g>')
  +svg("cloud",cloud(22,318,1.35)+cloud(452,262,1.05))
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
