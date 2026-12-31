/* HSK HeZi: day, dusk, night, and the change of screen.
   Theme: html[data-theme] (set in the head of index.html before the first paint); colours come from tools/theme-css.mjs.
   Screens: the menu and the top bar stay where they are; only the content changes, the old one fades and the new one settles. */
(function(){
 "use strict";
 var page=document.documentElement,still=window.matchMedia("(prefers-reduced-motion: reduce)");
 var SOFT="cubic-bezier(.22,.8,.25,1)";

 /* ---------- theme ---------- */
 var THEMES=[["day","Sáng"],["dusk","Hoàng hôn"],["night","Đêm trăng"]];
 var ICON={
  day:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7"/>',
  dusk:'<path d="M7.6 15.5a4.4 4.4 0 0 1 8.8 0M2.8 15.5h18.4M6 19h12M12 5.2v2.6M4.9 8.7l1.8 1.8M19.1 8.7l-1.8 1.8"/>',
  night:'<path d="M19.6 14.4A8 8 0 0 1 9.6 4.4a8 8 0 1 0 10 10z"/>'};
 function now(){var t=page.dataset.theme;return t==="dusk"||t==="night"?t:"day";}
 function at(t){return THEMES.findIndex(function(x){return x[0]===t;});}
 function html(){
  var t=now(),i=at(t);
  return '<div class="hz-theme" role="radiogroup" aria-label="Giao diện sáng tối" style="--at:'+i+'">'
   +THEMES.map(function(x,n){return '<button type="button" role="radio" data-theme-to="'+x[0]+'" aria-checked="'+(n===i)+'" tabindex="'+(n===i?0:-1)+'" aria-label="'+x[1]+'" title="'+x[1]+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[x[0]]+'</svg></button>';}).join("")
   +'<span class="hz-knob" aria-hidden="true"><svg viewBox="0 0 24 24">'+ICON[t]+'</svg></span></div>';
 }
 // The knob rolls like a coin: it slides and turns once; the picture on it changes while it stands edge-on.
 function roll(box,from,to){
  var i=at(to),knob=box.querySelector(".hz-knob"),seal=knob.firstChild;
  box.style.setProperty("--at",i);
  box.querySelectorAll("[data-theme-to]").forEach(function(b,n){b.setAttribute("aria-checked",n===i);b.tabIndex=n===i?0:-1;});
  if(still.matches||from===to){seal.innerHTML=ICON[to];return;}
  var step=knob.offsetWidth+4,way=at(from)-i,side=way<0?1:-1;
  knob.animate([
   {transform:"translateX("+way*step+"px) perspective(220px) rotateY(0) scale(1)"},
   {transform:"translateX("+way*step*.5+"px) perspective(220px) rotateY("+90*side+"deg) scale(1.16)",offset:.5,easing:"linear"},
   {transform:"translateX("+way*step*.5+"px) perspective(220px) rotateY("+-90*side+"deg) scale(1.16)",offset:.5},
   {transform:"translateX(0) perspective(220px) rotateY(0) scale(1)"}],{duration:560,easing:"cubic-bezier(.45,.05,.3,1)"});
  setTimeout(function(){seal.innerHTML=ICON[now()];},280);
 }
 function apply(t){
  page.dataset.theme=t;
  try{localStorage.setItem("hsk-theme",t);}catch(e){}
  var bar=document.querySelector('meta[name="theme-color"]');if(bar)bar.content={day:"#f5efe2",dusk:"#f1d8ba",night:"#171d21"}[t];
  dispatchEvent(new Event("hsk-theme"));
 }
 function set(t,from){
  var old=now();if(at(t)<0||t===old)return;
  var box=from&&from.closest(".hz-theme"),r=(box||page).getBoundingClientRect(),x=box?r.left+r.width*(at(t)+.5)/3:innerWidth/2,y=box?r.top+r.height/2:0;
  var done=function(){apply(t);document.querySelectorAll(".hz-theme").forEach(function(b){roll(b,old,t);});};
  if(still.matches||!document.startViewTransition){done();return;}
  // New colours soak into the page like ink from the knob outwards.
  page.style.setProperty("--ink-x",x+"px");page.style.setProperty("--ink-y",y+"px");
  page.style.setProperty("--ink-far",Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)))+"px");
  page.classList.add("hz-soak");
  var v=document.startViewTransition(done);v.finished.finally(function(){page.classList.remove("hz-soak");});
 }
 document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-theme-to]");if(b){e.stopPropagation();set(b.dataset.themeTo,b);}},true);
 document.addEventListener("keydown",function(e){
  var b=e.target.closest&&e.target.closest("[data-theme-to]"),d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!b||!d)return;
  e.preventDefault();e.stopPropagation();var n=THEMES[(at(b.dataset.themeTo)+d+3)%3][0],box=b.closest(".hz-theme");set(n,b);box.querySelector('[data-theme-to="'+n+'"]').focus();
 },true);
 addEventListener("storage",function(e){if(e.key==="hsk-theme"&&at(e.newValue)>=0&&e.newValue!==now()){var old=now();apply(e.newValue);document.querySelectorAll(".hz-theme").forEach(function(b){roll(b,old,e.newValue);});}});

 /* ---------- change of screen ---------- */
 function same(a,b){if(!a.isEqualNode(b))a.replaceChildren.apply(a,[].slice.call(b.childNodes));}
 function attrs(a,b,names){names.forEach(function(n){var v=b.getAttribute(n);if(v===null)a.removeAttribute(n);else if(a.getAttribute(n)!==v)a.setAttribute(n,v);});}
 function menu(old,next){ // the menu keeps its elements, its scroll position and its living painting
  ["open","duck-compact"].forEach(function(c){old.classList.toggle(c,next.classList.contains(c));});
  var a=old.querySelectorAll("button"),b=next.querySelectorAll("button");if(a.length!==b.length)return false;
  a.forEach(function(x,i){attrs(x,b[i],["class","aria-current","aria-expanded","aria-label","title"]);same(x,b[i]);});
  var folders=next.querySelectorAll(".hz-branches");
  old.querySelectorAll(".hz-branches").forEach(function(branch,i){branch.inert=folders[i].inert;});
  return true;
 }
 function bar(old,next){
  var a=old.querySelector(".topbar-location strong"),b=next.querySelector(".topbar-location strong");
  if(a&&b&&a.textContent!==b.textContent){a.textContent=b.textContent;if(!still.matches)a.animate([{opacity:0,transform:"translateY(6px)"},{}],{duration:300,easing:SOFT});}
  same(old,next);
 }
 // What the learner sees first, cut into blocks: page head, panels, single cards of a grid.
 function blocks(from){
  var out=[],high=innerHeight;
  (function walk(list,deep){
   for(var i=0;i<list.length&&out.length<22;i++){
    var el=list[i],r=el.getBoundingClientRect();if(!r.height||r.bottom<0)continue;if(r.top>high)break;
    var grid=el.children.length>1&&/grid|flex/.test(getComputedStyle(el).display);
    if(deep<4&&el.children.length&&(r.height>high*.55||grid&&r.height>high*.2&&el.children.length<24)&&!el.matches(".flash-layout,.au-card,form,table,svg"))walk(el.children,deep+1);else out.push(el);
   }
  })(from,0);
  return out;
 }
 function settle(list,dx,dy){ // only opacity and position move: the graphics chip does that alone, even on a weak device
  list.forEach(function(el,i){el.animate([{opacity:0,translate:dx+"px "+dy+"px"},{opacity:1,translate:"0 0"}],{duration:560,delay:Math.min(i*36,240),easing:"cubic-bezier(.25,.55,.3,1)",fill:"backwards"});});
 }
 function count(main){ // figures run up to their value
  main.querySelectorAll(".report-grid .big,.ink-stats b,.ink-stats strong").forEach(function(el){
   var t=el.firstChild;if(!t||t.nodeType!==3)return;var full=t.data,m=/^(\s*)([\d.]+)/.exec(full);if(!m)return;var goal=Number(m[2].replace(/\./g,""));if(!(goal>1))return;
   var t0=performance.now();(function tick(){if(!el.isConnected)return;var p=Math.min(1,(performance.now()-t0)/750),v=Math.round(goal*(1-Math.pow(1-p,3)));t.data=p<1?m[1]+v.toLocaleString("vi-VN")+full.slice(m[0].length):full;if(p<1)requestAnimationFrame(tick);})();
  });
 }
 // The old content starts to fade before the new page is worked out. The graphics chip runs the fade, so the click is answered
 // at once even while a weak device is still busy building the page.
 var turning=null;
 function turn(run){
  if(turning){turning.run=run;return;}var old=document.querySelector("#app>.app-shell>.main>main"),page=location.hash.slice(1).split("?")[0]||"home";
  if(still.matches||document.hidden||!old||old.dataset.view===page){run();return;}
  // Keep the current page visible until its exit has played. Coalesce rapid taps.
  var turnJob=turning={run:run};
  var fade=old.animate([{opacity:1,translate:"0 0"},{opacity:.58,translate:"0 -5px"}],{duration:180,easing:"ease-in-out",fill:"forwards"});
  function once(){
    if(turning!==turnJob)return;
    turning=null;clearTimeout(timer);
    try{turnJob.run();}finally{fade.cancel();}
  }
  var timer=setTimeout(once,280);
  fade.onfinish=once;
 }
 var part=null;
 /* Puts the new screen into #app. changed: another page; here: which part of a lesson is open. */
 function paint(root,markup,changed,here){
  var shell=root.querySelector(":scope>.app-shell"),old=shell&&shell.querySelector(".main>main"),moved=here!==part,first=root.hasAttribute("data-shell")||!old;part=here;
  paint.enter=null;
  function rebuild(){
   root.innerHTML=markup;
   if(changed&&!still.matches&&!document.hidden)paint.enter=function(){
    var main=root.querySelector(".main>main");
    if(main)stamp(main);
   };
  }
  if(first){rebuild();return;}
  var next=document.createElement("template");next.innerHTML=markup;next=next.content.firstElementChild;
  var fresh=next.querySelector(".main>main"),was=old.querySelector(".ls-room")&&fresh.querySelector(".ls-room");
  if(!menu(shell.querySelector(".sidebar"),next.querySelector(".sidebar"))){rebuild();return;}
  bar(shell.querySelector(".topbar"),next.querySelector(".topbar"));
  if(shell.className!==next.className)shell.className=next.className;
  var nextButtons=next.querySelectorAll(".mobilenav button");
  shell.querySelectorAll(".mobilenav button").forEach(function(b,i){var n=nextButtons[i];if(n)attrs(b,n,["class","aria-current"]);});
  old.replaceWith(fresh);
  if(still.matches||document.hidden)return;
  if(changed){paint.enter=function(){settle(blocks(fresh.children),0,14);stamp(fresh);count(fresh);};}
  else if(moved&&was){var bar2=fresh.querySelector(".ls-bar"),list=[].slice.call(bar2.parentNode.children),n=list.indexOf(bar2);paint.enter=function(){settle([list[n-1]].concat(blocks(list.slice(n+1).filter(function(x){return !x.matches(".ls-foot");}))),0,10);};}
 }
 function stamp(main){if(main.dataset.view==="home")return;var h=main.querySelector(".duck-page-heading, #zlPage .zl-top");if(h&&h.offsetHeight)h.animate([{opacity:0,transform:"scale(1.7) rotate(-14deg)"},{opacity:1,transform:"scale(.94) rotate(0)",offset:.7},{}],{duration:420,delay:170,easing:"cubic-bezier(.5,0,.3,1)",fill:"backwards",pseudoElement:"::before"});}
 // Runs after the page has put in its late parts and the window stands at the right place.
 function enter(){var f=paint.enter;paint.enter=null;if(f)f();}
 /* ---------- the side menu folds and unfolds ---------- */
 /* The page is laid out once, in its final width; then the graphics chip lets everything glide there from where it was, so nothing is laid out again on the way.
    The wide menu lies under a picture of the narrow one: the icons travel between their two places while one fades into the other. A press on the way turns it round. */
 var fold=null,GLIDE="cubic-bezier(.32,.72,0,1)";
 var PARTS=".brand-logo,.duck-nav-collapse,.nav-item,.hz-theme,.profile-avatar";
 function places(side){return [].map.call(side.querySelectorAll(PARTS),function(el){var r=(el.matches(".nav-item")&&el.querySelector(":scope>.icon,:scope>svg,:scope>.profile-avatar")||el).getBoundingClientRect(),q=el.getBoundingClientRect();return {el:el,on:q.width>0,x:r.width?r.left+r.width/2:q.left+26,y:q.top+q.height/2};});}
 function nav(side,set){ // set(compact) puts the menu into one of its two states
  if(fold){fold.turn();return;}
  var shut=!side.classList.contains("duck-compact"),main=side.parentNode.querySelector(":scope>.main");
  if(still.matches||document.hidden||!main){set(shut);return;}
  var was=main.getBoundingClientRect(),sideWas=side.offsetWidth,y=scrollY;
  // both states are measured before anything is painted
  var wide,small,copy;
  if(shut){wide=places(side);set(true);small=places(side);copy=picture(side);}
  else{small=places(side);copy=picture(side);set(false);wide=places(side);}
  var now=main.getBoundingClientRect(),W=shut?sideWas:side.offsetWidth,N=shut?side.offsetWidth:sideWas,gap=W-N,ms=480,all=[];
  function run(el,from,to,o){var a=el.animate([from,to],Object.assign({duration:ms,easing:GLIDE,fill:"both"},o));all.push(a);return a;}
  if(scrollY!==y)scrollTo(0,y);
  // the page: stretched back to where it stood, then released
  main.style.transformOrigin="0 0";main.style.willChange="transform";
  run(main,{transform:"translateX("+(was.left-now.left)+"px) scaleX("+was.width/now.width+")"},{transform:"none"});
  // the menu keeps its wide form until the end; its edge moves with the page
  var width=side.style.cssText;
  if(shut)side.classList.remove("duck-compact");side.parentNode.style.gridTemplateColumns=(shut?N:W)+"px minmax(0,1fr)";
  side.style.width=W+"px";side.style.overflow="clip";side.style.zIndex=30;copy.style.top=side.getBoundingClientRect().top+"px";side.parentNode.appendChild(copy);
  var a={transform:"translateX("+-gap+"px)"},b={transform:"none"};run(side,shut?b:a,shut?a:b);
  [].forEach.call(side.children,function(c){var p={transform:"translateX("+gap+"px)",opacity:0},q={transform:"none",opacity:1};run(c,shut?q:p,shut?p:q);});
  run(copy,{opacity:shut?0:1},{opacity:shut?1:0});
  var twins=copy.querySelectorAll(PARTS);
  wide.forEach(function(w,i){
   var s=small[i],t=twins[i];if(!s||!w.on||!s.on||w.y<-60||w.y>innerHeight+60)return;var dx=s.x-w.x,dy=s.y-w.y;
   var there={transform:"translate("+dx+"px,"+dy+"px)"},home={transform:"none"};run(w.el,shut?home:there,shut?there:home);
   if(t){var back={transform:"translate("+-dx+"px,"+-dy+"px)"};run(t,shut?back:home,shut?home:back);}
  });
  function done(open){
   fold=null;copy.remove();side.style.cssText=width;side.parentNode.style.gridTemplateColumns="";main.style.transformOrigin=main.style.willChange="";
   side.classList.toggle("duck-compact",!open);all.forEach(function(x){x.cancel();});
  }
  var turned=false;
  fold={turn:function(){turned=!turned;all.forEach(function(x){x.reverse();});set(turned?!shut:shut,true);}};
  all[0].onfinish=function(){var end=turned?!shut:shut;if(turned){done(!end);set(end);}else done(!end);};
 }
 function picture(side){ // the narrow menu, still, without its living painting
  var c=side.cloneNode(true),n=side.querySelector(".nav"),top=n?n.scrollTop:0;c.querySelectorAll("canvas,.hz-song").forEach(function(x){x.remove();});
  c.removeAttribute("id");c.setAttribute("aria-hidden","true");c.inert=true;c.classList.add("hz-fold");c.style.cssText="width:"+side.offsetWidth+"px;height:"+side.offsetHeight+"px";
  requestAnimationFrame(function(){var m=c.querySelector(".nav");if(m)m.scrollTop=top;});return c;
 }
 /* On a phone the menu is a drawer: a tap beside it, Escape, or a push to the left puts it away. */
 function drawer(){return innerWidth<681&&document.querySelector(".app-shell>.sidebar.open");}
 function away(){var b=document.querySelector('[data-action="menu"]');if(drawer()&&b)b.click();}
 document.addEventListener("click",function(e){if(e.isTrusted&&drawer()&&!e.target.closest(".sidebar")){e.preventDefault();e.stopPropagation();away();}},true);
 document.addEventListener("keydown",function(e){if(e.key==="Escape"&&drawer())away();});
 document.addEventListener("touchstart",function(e){
  var d=drawer(),t=e.touches[0],x=0,go=null;if(!d||!d.contains(e.target))return;
  function move(v){var q=v.touches[0],dx=q.clientX-t.clientX,dy=q.clientY-t.clientY;if(go===null&&Math.hypot(dx,dy)>8)go=-dx>Math.abs(dy)*1.3;if(go){x=Math.min(0,dx);d.style.transition="none";d.style.transform="translateX("+x+"px)";}}
  function up(){removeEventListener("touchmove",move);removeEventListener("touchend",up);removeEventListener("touchcancel",up);if(!go)return;d.getBoundingClientRect();d.style.transition=d.style.transform="";if(x<-56)away();}
  addEventListener("touchmove",move,{passive:true});addEventListener("touchend",up);addEventListener("touchcancel",up);
 },{passive:true});
 /* ---------- every row of tabs changes the same way ---------- */
 /* The ink slides from the old tab to the new one and what stands below settles in, on every page. */
 var TABS=[".duck-v730-levels",".study-level-tabs",".exam-levels",".hskk-kind-tabs",".hp-tabs",".duck-library-tabs",".duck-segments",".duck-exam-filters",".hp-chips",".zl-tabs"],
  ON=":scope>:is([aria-pressed=true],[aria-current=page],[aria-selected=true],.selected,.chosen,.active,.is-current)";
 function spot(row){var on=row&&row.querySelector(ON);return on&&{on:on,n:[].indexOf.call(row.children,on),x:on.offsetLeft,w:on.offsetWidth,y:on.offsetTop};}
 function below(row){for(var el=row;el&&!el.matches("fieldset,main,.panel");el=el.parentElement)if(el.nextElementSibling){var l=[];while((el=el.nextElementSibling))l.push(el);return l;}return [];}
 document.addEventListener("click",function(e){
  if(still.matches||!e.target.closest)return;var kind=TABS.find(function(s){return e.target.closest(s+">*");});if(!kind)return;
  var row=e.target.closest(kind),at=[].indexOf.call(document.querySelectorAll(kind),row),old=spot(row),t0=performance.now();if(!old||row.children[old.n].contains(e.target))return;
  (function wait(){
   var next=document.querySelectorAll(kind)[at],now=spot(next);
   if(!now||now.n===old.n){if(performance.now()-t0<900)requestAnimationFrame(wait);return;}
   now.on.animate([{transform:"translate("+(old.x-now.x)+"px,"+(old.y-now.y)+"px) scaleX("+old.w/now.w+")",transformOrigin:"0 0"},{transform:"none",transformOrigin:"0 0"}],{duration:340,easing:"cubic-bezier(.32,.72,0,1)",pseudoElement:"::before"});
   next.scrollTo&&next.scrollWidth>next.clientWidth&&next.scrollTo({left:now.x-(next.clientWidth-now.w)/2});
   below(next).slice(0,8).forEach(function(el){el.animate([{opacity:0,translate:"0 8px"},{opacity:1,translate:"0 0"}],{duration:340,easing:SOFT});});
  })();
 },true);
 window.HSKMotion={theme:html,now:now,paint:paint,enter:enter,turn:turn,nav:nav};
})();
