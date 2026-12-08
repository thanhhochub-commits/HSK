/* Web-only reader. Never opens PDF, SVG pages, canvas, or an external viewer. */
(function(){
"use strict";
function markup(prefix){return '<section class="panel exam-independent-reader" data-page-reader="'+prefix+'"><div class="exam-reader-header"><h2>Nội dung đề thi</h2><small>Văn bản và hình minh họa trên web · đọc liền mạch</small></div><div class="exam-reader-tools" hidden><button type="button" class="btn secondary sm" data-reader-step="-1" disabled>‹ Trang trước</button><label class="exam-reader-jump">Trang <input type="number" min="1" value="1" disabled data-reader-page aria-label="Số trang"><span data-reader-total></span></label><button type="button" class="btn secondary sm" data-reader-step="1" disabled>Trang sau ›</button><button type="button" class="btn secondary sm" data-reader-flow aria-pressed="true">Đọc từng trang</button><div class="exam-reader-zoom"><button type="button" class="btn secondary sm" data-reader-zoom="-25" disabled>−</button><span data-reader-percent>100%</span><button type="button" class="btn secondary sm" data-reader-zoom="25" disabled>+</button></div></div><p data-reader-status role="status">Đang tải nội dung HTML…</p><div class="exam-reader-scroll" hidden tabindex="0" aria-label="Đọc đề thi"><div class="exam-web-sheet" data-html-sheet hidden></div></div><button type="button" class="btn secondary sm" data-reader-retry hidden>Thử tải lại</button></section>';}
async function bind(root,c){
 if(!root)return false;
 const code=root.closest(".exam-native-shell")?.dataset.code,spec=window.HSKA4Papers?.papers[code],api=window.HSKExamHTML;
 if(!spec||!api)return false;
 let v=root._htmlViewer;if(!v)v=root._htmlViewer={token:0,pack:null,shown:null,zoom:100,flow:true};
 v.c=c;v.zoom=c.zoom||v.zoom;v.page=Math.max(spec.first,Math.min(spec.last,Number(c.page)||spec.first));
 const token=++v.token,scroll=root.querySelector(".exam-reader-scroll"),sheet=root.querySelector("[data-html-sheet]"),status=root.querySelector("[data-reader-status]"),input=root.querySelector("[data-reader-page]"),retry=root.querySelector("[data-reader-retry]"),tools=root.querySelector(".exam-reader-tools");
 const sync=()=>{const mode=root.querySelector("[data-reader-flow]");mode.textContent=v.flow?"Đọc từng trang":"Đọc liền mạch";mode.setAttribute("aria-pressed",String(v.flow));mode.disabled=!v.pack;input.value=v.page-spec.first+1;input.max=spec.count;input.disabled=!v.pack;root.querySelector("[data-reader-total]").textContent="/ "+spec.count;root.querySelector("[data-reader-percent]").textContent=v.zoom+"%";sheet.style.fontSize=(17*v.zoom/100)+"px";scroll.style.setProperty("--exam-reader-zoom","100%");root.querySelectorAll("[data-reader-step]").forEach(b=>b.disabled=!v.pack||v.page+Number(b.dataset.readerStep)<spec.first||v.page+Number(b.dataset.readerStep)>spec.last);root.querySelectorAll("[data-reader-zoom]").forEach(b=>b.disabled=!v.pack||v.zoom+Number(b.dataset.readerZoom)<75||v.zoom+Number(b.dataset.readerZoom)>200);};
 function savePage(n){if(v.page===n)return;v.page=n;v.c.page=n;v.c.onPage?.(n);sync();}
 function scrollToPage(n){const target=sheet.querySelector('[data-source-page="'+n+'"]');if(!target)return;scroll.scrollTop+=target.getBoundingClientRect().top-scroll.getBoundingClientRect().top-scroll.clientTop;scroll.scrollLeft=0;}
 function show(jump=false){sync();if(!v.pack){sheet.hidden=true;status.hidden=false;status.textContent=v.knownMissing?"Đề "+code+" chưa có dữ liệu HTML được phát hành. Không thể làm bài cho đến khi có nội dung.":"Không tải được nội dung đề "+code+". Hãy kiểm tra kết nối và thử tải lại.";tools.hidden=true;tools.style.display="none";scroll.hidden=true;scroll.style.display="none";retry.hidden=false;v.c.onError?.();return false;}
 const rebuild=v.shownPack!==v.pack||v.shownFlow!==v.flow||(!v.flow&&v.shown!==v.page);
 if(rebuild){
  const pages=document.createDocumentFragment();
  const first=v.flow?spec.first:v.page,last=v.flow?spec.last:v.page;
  for(let n=first;n<=last;n++){const article=api.render(v.pack,n);article.dataset.sourcePage=String(n);if(v.flow){article.style.paddingBlock="12px";article.style.borderBottom=n<last?"1px solid #ece7df":"none";if(n<last){const credit=article.querySelector("footer");if(credit)credit.hidden=true;}article.querySelectorAll("img").forEach(img=>{img.loading="lazy";});}pages.append(article);}
  sheet.replaceChildren(pages);v.shown=v.page;v.shownPack=v.pack;v.shownFlow=v.flow;
 }
 sheet.hidden=false;status.hidden=true;tools.hidden=false;tools.style.display="";scroll.hidden=false;scroll.style.display="";retry.hidden=true;
 if(rebuild||jump){if(v.flow)scrollToPage(v.page);else{scroll.scrollTop=0;scroll.scrollLeft=0;}}
 v.c.onReady?.();return true;
 }
 function nav(n){if(!v.pack)return;savePage(Math.max(spec.first,Math.min(spec.last,Math.trunc(Number(n)||spec.first))));show(true);}
 scroll.onscroll=()=>{if(!v.pack||!v.flow||sheet.hidden)return;const edge=scroll.getBoundingClientRect().top+scroll.clientTop+Math.min(40,scroll.clientHeight/4);let n=spec.first;
 for(const article of sheet.children){if(article.getBoundingClientRect().top<=edge)n=Number(article.dataset.sourcePage);else break;}
 if(scroll.scrollTop+scroll.clientHeight>=scroll.scrollHeight-2&&scroll.scrollHeight>scroll.clientHeight+2)n=spec.last;
 savePage(n);};
 root.onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.readerStep!==undefined)nav(v.page+Number(b.dataset.readerStep));else if(b.dataset.readerZoom!==undefined){v.zoom=Math.max(75,Math.min(200,v.zoom+Number(b.dataset.readerZoom)));v.c.onZoom?.(v.zoom);sync();if(v.flow)scrollToPage(v.page);}else if(b.hasAttribute("data-reader-flow")){v.flow=!v.flow;show(true);}else if(b.hasAttribute("data-reader-retry"))bind(root,v.c);};
 input.onchange=()=>nav(spec.first+Number(input.value)-1);
 sync();const pack=await api.get(code);let knownMissing=false;if(!pack){const codes=await api.publicCodes();knownMissing=codes.length>0&&!codes.includes(code);}if(token!==v.token||!root.isConnected)return false;v.pack=pack;v.knownMissing=knownMissing;return show();
}
window.HSKExamPages={markup,bind};
})();