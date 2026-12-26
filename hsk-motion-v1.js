/* HSK HeZi: day, dusk, night, and the change of screen.
   Theme: html[data-theme] (set in the head of index.html before the first paint); colours come from tools/theme-css.mjs.
   Screens: the menu and the top bar stay where they are; only the content changes, the old one fading as the new one settles. */
(function(){
 "use strict";
 var page=document.documentElement,still=window.matchMedia("(prefers-reduced-motion: reduce)");
 var weak=(navigator.deviceMemory||8)<=2||(navigator.hardwareConcurrency||8)<=2; // blur is the costly part; weak devices go without it
 var SOFT="cubic-bezier(.22,.8,.25,1)";

 /* ---------- theme ---------- */
 var THEMES=[["day","Sáng","日"],["dusk","Hoàng hôn","夕"],["night","Đêm trăng","月"]];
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
   +'<span class="hz-knob" aria-hidden="true"><i lang="zh-CN">'+THEMES[i][2]+'</i></span></div>';
 }
 // The knob rolls like a coin: it slides and turns once; the seal changes while it stands edge-on.
 function roll(box,from,to){
  var i=at(to),knob=box.querySelector(".hz-knob"),seal=knob.firstChild;
  box.style.setProperty("--at",i);
  box.querySelectorAll("[data-theme-to]").forEach(function(b,n){b.setAttribute("aria-checked",n===i);b.tabIndex=n===i?0:-1;});
  if(still.matches||from===to){seal.textContent=THEMES[i][2];return;}
  var step=knob.offsetWidth+4,way=at(from)-i,side=way<0?1:-1;
  knob.animate([
   {transform:"translateX("+way*step+"px) perspective(220px) rotateY(0) scale(1)"},
   {transform:"translateX("+way*step*.5+"px) perspective(220px) rotateY("+90*side+"deg) scale(1.16)",offset:.5,easing:"linear"},
   {transform:"translateX("+way*step*.5+"px) perspective(220px) rotateY("+-90*side+"deg) scale(1.16)",offset:.5},
   {transform:"translateX(0) perspective(220px) rotateY(0) scale(1)"}],{duration:560,easing:"cubic-bezier(.45,.05,.3,1)"});
  setTimeout(function(){seal.textContent=THEMES[at(now())][2];},280);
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
  page.style.setProperty("--ink-far",Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))*1.35+120)+"px");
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
 function same(a,b){if(a.innerHTML!==b.innerHTML)a.replaceChildren.apply(a,[].slice.call(b.childNodes));}
 function attrs(a,b,names){names.forEach(function(n){var v=b.getAttribute(n);if(v===null)a.removeAttribute(n);else if(a.getAttribute(n)!==v)a.setAttribute(n,v);});}
 function menu(old,next){ // the menu keeps its elements, its scroll position and its living painting
  ["open","duck-compact"].forEach(function(c){old.classList.toggle(c,next.classList.contains(c));});
  var a=old.querySelectorAll("button"),b=next.querySelectorAll("button");if(a.length!==b.length)return false;
  a.forEach(function(x,i){attrs(x,b[i],["class","aria-current","aria-expanded","aria-label","title"]);same(x,b[i]);});return true;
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
 function settle(list,dx,dy){
  var blur=!weak;
  list.forEach(function(el,i){
   var a={opacity:0,translate:dx+"px "+dy+"px"},b={};if(blur&&i<14)a.filter="blur(7px)";
   if(blur&&i<14)b.filter="blur(0)";
   el.animate([a,b],{duration:460,delay:40+Math.min(i*34,340),easing:SOFT,fill:"backwards"});
  });
 }
 function count(main){ // figures run up to their value
  main.querySelectorAll(".report-grid .big,.ink-stats b,.ink-stats strong").forEach(function(el){
   var t=el.firstChild;if(!t||t.nodeType!==3)return;var full=t.data,m=/^(\s*)([\d.]+)/.exec(full);if(!m)return;var goal=Number(m[2].replace(/\./g,""));if(!(goal>1))return;
   var t0=performance.now();(function tick(){if(!el.isConnected)return;var p=Math.min(1,(performance.now()-t0)/750),v=Math.round(goal*(1-Math.pow(1-p,3)));t.data=p<1?m[1]+v.toLocaleString("vi-VN")+full.slice(m[0].length):full;if(p<1)requestAnimationFrame(tick);})();
  });
 }
 function leave(old,box,shell){ // the old content fades on its own layer, outside the app, so nothing waits for it
  if(old.getElementsByTagName("*").length>2600)return;
  var layer=document.createElement("div"),inner=document.createElement("div");
  layer.className=shell+" hz-leave";inner.className="main";layer.setAttribute("aria-hidden","true");layer.inert=true;
  old.style.cssText+=";position:absolute!important;margin:0!important;left:"+box.left+"px;top:"+box.top+"px;width:"+box.width+"px;max-width:none!important";
  inner.append(old);layer.append(inner);document.body.append(layer);
  layer.animate([{opacity:1},{opacity:0,translate:"0 -8px"}],{duration:190,easing:"ease-in",fill:"forwards"}).finished.finally(function(){layer.remove();});
 }
 var part=null;
 /* Puts the new screen into #app. changed: another page; here: which part of a lesson is open. */
 function paint(root,markup,changed,here){
  var shell=root.querySelector(":scope>.app-shell"),old=shell&&shell.querySelector(".main>main"),moved=here!==part,first=root.hasAttribute("data-shell")||!old;part=here;
  if(first){root.innerHTML=markup;return;}
  var next=document.createElement("template");next.innerHTML=markup;next=next.content.firstElementChild;
  var fresh=next.querySelector(".main>main"),box=old.getBoundingClientRect(),look=shell.className,was=old.querySelector(".ls-room")&&fresh.querySelector(".ls-room");
  if(!menu(shell.querySelector(".sidebar"),next.querySelector(".sidebar"))){root.innerHTML=markup;return;}
  bar(shell.querySelector(".topbar"),next.querySelector(".topbar"));
  shell.className=next.className;
  shell.querySelectorAll(".mobilenav button").forEach(function(b,i){var n=next.querySelectorAll(".mobilenav button")[i];if(n)attrs(b,n,["class","aria-current"]);});
  old.replaceWith(fresh);
  if(still.matches||document.hidden)return;
  if(changed){leave(old,box,look);paint.enter=function(){settle(blocks(fresh.children),0,14);stamp(fresh);count(fresh);};}
  else if(moved&&was){var bar2=fresh.querySelector(".ls-bar"),list=[].slice.call(bar2.parentNode.children),n=list.indexOf(bar2);paint.enter=function(){settle([list[n-1]].concat(blocks(list.slice(n+1).filter(function(x){return !x.matches(".ls-foot");}))),0,10);};}
 }
 function stamp(main){var h=main.querySelector(":scope>.duck-page-heading,:scope>.duck-library-intro .duck-page-heading");if(h)h.animate([{opacity:0,transform:"scale(1.7) rotate(-14deg)"},{opacity:1,transform:"scale(.94) rotate(0)",offset:.7},{}],{duration:420,delay:170,easing:"cubic-bezier(.5,0,.3,1)",fill:"backwards",pseudoElement:"::before"});}
 // Runs after the page has put in its late parts and the window stands at the right place.
 function enter(){var f=paint.enter;paint.enter=null;if(f)f();}
 window.HSKMotion={theme:html,now:now,paint:paint,enter:enter,weak:weak};
})();
