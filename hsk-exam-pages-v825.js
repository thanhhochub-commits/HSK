/* V8.25. Independent full-page viewer. Never crops or alters source pixels. */
(function(){
"use strict";
const caches=new WeakMap();
function cache(pdf){if(!caches.has(pdf))caches.set(pdf,new Map());return caches.get(pdf);}
function pageCanvas(pdf,n,a4=false){
 const m=cache(pdf),key=n+":"+Number(a4);if(m.has(key)){const p=m.get(key);m.delete(key);m.set(key,p);return p;}
 const p=(async()=>{let timer,task;try{const page=await Promise.race([pdf.getPage(n),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("Quá thời gian tải trang")),25000);})]);clearTimeout(timer);const canvas=document.createElement("canvas"),base=page.getViewport({scale:1}),w=1488,h=2105;const scale=a4?Math.min(w/base.width,h/base.height):2,vp=page.getViewport({scale});canvas.width=a4?w:Math.ceil(vp.width);canvas.height=a4?h:Math.ceil(vp.height);if(!canvas.width||!canvas.height)throw Error("Kích thước trang không hợp lệ");const ctx=canvas.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);task=page.render({canvasContext:ctx,viewport:vp,background:"rgb(255,255,255)",...(a4?{transform:[1,0,0,1,(w-vp.width)/2,(h-vp.height)/2]}:{})});await Promise.race([task.promise,new Promise((_,reject)=>{timer=setTimeout(()=>{task.cancel();reject(Error("Quá thời gian hiển thị trang"));},25000);})]);return canvas;}finally{clearTimeout(timer);}})();
 m.set(key,p);p.catch(()=>{if(m.get(key)===p)m.delete(key);});while(m.size>4)m.delete(m.keys().next().value);return p;
}
function markup(prefix){return '<section class="panel exam-independent-reader" data-page-reader="'+prefix+'"><div class="exam-reader-header"><h2>Nội dung đề thi</h2><small>Trang đề và phiếu trả lời hoạt động độc lập.</small></div><div class="exam-reader-tools"><button type="button" class="btn secondary sm" data-reader-step="-1" disabled aria-label="Trang trước">‹ Trang trước</button><label class="exam-reader-jump"><span>Trang</span><input type="number" min="1" value="1" disabled aria-label="Số trang" data-reader-page><span data-reader-total>/ —</span><span class="exam-reader-shown" data-reader-shown aria-live="polite"></span></label><button type="button" class="btn secondary sm" data-reader-step="1" disabled aria-label="Trang sau">Trang sau ›</button><div class="exam-reader-zoom"><button type="button" class="btn secondary sm" data-reader-zoom="-25" disabled aria-label="Thu nhỏ">−</button><span data-reader-percent>100%</span><button type="button" class="btn secondary sm" data-reader-zoom="25" disabled aria-label="Phóng to">+</button></div></div><p class="exam-native-loading" data-reader-status role="status">Đang chuẩn bị nội dung đề…</p><div class="exam-reader-scroll" tabindex="0" aria-label="Đọc trang đề"><canvas class="exam-crop" id="'+prefix+'Canvas" hidden role="img" aria-label="Trang đề thi"></canvas></div><button type="button" class="btn secondary sm" data-reader-retry hidden>Thử tải lại trang</button></section>';}
function bind(root,config){
 if(!root)return;
 let v=root._pageViewer;if(!v){v={serial:0,shown:null,pdf:null,zoom:100};root._pageViewer=v;}
 v.config=config;const input=root.querySelector("[data-reader-page]"),status=root.querySelector("[data-reader-status]"),cv=root.querySelector("canvas"),scroll=root.querySelector(".exam-reader-scroll"),retry=root.querySelector("[data-reader-retry]");
 const min=config.min,max=config.max;v.zoom=config.zoom||v.zoom||100;
 const clamp=n=>Math.max(min,Math.min(max,Math.trunc(Number(n)||min)));
 const sync=()=>{input.max=max-min+1;input.value=clamp(v.config.page)-min+1;root.querySelector("[data-reader-total]").textContent="/ "+(max-min+1);root.querySelector("[data-reader-percent]").textContent=v.zoom+"%";scroll.style.setProperty("--exam-reader-zoom",v.zoom+"%");root.querySelectorAll("[data-reader-step]").forEach(b=>b.disabled=!v.config.pdf||clamp(v.config.page)+Number(b.dataset.readerStep)<min||clamp(v.config.page)+Number(b.dataset.readerStep)>max);input.disabled=!v.config.pdf;root.querySelectorAll("[data-reader-zoom]").forEach(b=>b.disabled=!v.config.pdf||v.zoom+Number(b.dataset.readerZoom)<75||v.zoom+Number(b.dataset.readerZoom)>200);root.querySelector("[data-reader-shown]").textContent=v.pdf===v.config.pdf&&v.shown!==null&&v.shown!==clamp(v.config.page)?"Đang xem "+(v.shown-min+1):"";};
 async function show(){
  sync();const c=v.config,pdf=c.pdf,n=clamp(c.page);
  if(!pdf){status.hidden=false;status.textContent=c.error||"Đang chuẩn bị nội dung đề…";retry.hidden=!c.onRetry;return false;}
  if(v.pdf===pdf&&v.shown===n&&v.a4===!!c.a4&&cv.dataset.rendered){status.hidden=true;cv.hidden=false;c.onReady?.();return true;}
  const token=++v.serial;if(v.pdf!==pdf){cv.hidden=true;delete cv.dataset.rendered;v.shown=null;}status.hidden=false;status.textContent="Đang tải trang "+(n-min+1)+"…";retry.hidden=true;
  try{const src=await pageCanvas(pdf,n,!!c.a4);if(token!==v.serial||!root.isConnected)return false;
   const samePage=v.pdf===pdf&&v.shown===n;cv.width=src.width;cv.height=src.height;cv.getContext("2d").drawImage(src,0,0);
   cv.dataset.rendered="1";cv.dataset.sourcePage=String(n);cv.hidden=false;status.hidden=true;v.pdf=pdf;v.shown=n;v.a4=!!c.a4;if(!samePage){scroll.scrollTop=0;scroll.scrollLeft=0;}sync();c.onReady?.();
   // Preload neighboring pages only after the visible page is ready, and stop on navigation.
   (async()=>{for(const next of [n+1,n-1]){if(token!==v.serial||!root.isConnected)break;if(next>=min&&next<=max)await pageCanvas(pdf,next,!!c.a4).catch(()=>{});}})();
   return true;
  }catch(e){if(token===v.serial&&root.isConnected){status.hidden=false;status.textContent="Chưa tải được trang này. Có thể thử lại hoặc chọn trang khác.";retry.hidden=false;sync();c.onError?.(e);}return false;}
 }
 const navigate=n=>{if(!v.config.pdf)return;v.config.page=clamp(n);v.config.onPage?.(v.config.page);show();};
 root.onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.readerStep!==undefined){navigate(v.config.page+Number(b.dataset.readerStep));}else if(b.dataset.readerZoom!==undefined){v.zoom=Math.max(75,Math.min(200,v.zoom+Number(b.dataset.readerZoom)));v.config.zoom=v.zoom;v.config.onZoom?.(v.zoom);sync();}else if(b.hasAttribute("data-reader-retry")){if(v.config.pdf)show();else v.config.onRetry?.();}};
 input.onchange=()=>navigate(min+Number(input.value)-1);
 retry.onclick=null;return show();
}
window.HSKExamPages={markup,bind};
})();