/* V7.3 experimental PDF question indexing. Fail closed on missing/ambiguous markers. */
(function(){
"use strict";
const clean=s=>String(s||"").normalize("NFKC").replace(/\u00a0/g," ");
const compact=s=>clean(s).replace(/\s+/g,"");
const marker=/^(\d{1,3})(?:\s*[-–—－~～]\s*(\d{1,3}))?\s*[.、．。]\s*/;
const stop=/听\s*力\s*(?:材\s*料|文\s*本|录\s*音)|卷\s*答\s*案|参考答案|答案及解析/;
function bank(level,n){return level===2&&(n>=11&&n<=20||n>=36&&n<=45||n>=51&&n<=60)||level===3&&(n<=10||n>=41&&n<=60)||level===4&&n>=46&&n<=55;}
function indexPages(book,pages){
 const total=book.parts.reduce((a,b)=>a+b,0), result={}, anchors=[], groups=[];
 const listening=book.parts[0],reading=listening+book.parts[1];
 if(!pages.length||!compact(pages[0].text).includes(book.code))throw Error("Trang bìa không khớp mã đề "+book.code);
 let end=1;
 for(const p of pages.slice(1)){
  if(stop.test(clean(p.text).slice(0,400)))break;
  end=p.number;
  const hits=[];
  for(const line of p.lines){
   const raw=clean(line.text).trim();
   let m=raw.match(marker);
   if(!m&&book.level===6&&/^第\s*101\s*题/.test(raw))m=["","101",undefined];
   if(!m)continue;
   const a=Number(m[1]),b=m[2]?Number(m[2]):a;
   if(a<1||b>total||a>b||b-a>10||line.y<65||line.y>p.height*.92)continue;
   const left=line.x>=p.width*.09&&line.x<=p.width*.28,right=line.x>=p.width*.47&&line.x<=p.width*.65;
   if(!left&&!right)continue;
   if(right&&!(book.level>=5&&a<=listening||book.level===4&&a>=96))continue;
   if(!hits.some(h=>h.a===a&&h.b===b&&Math.abs(h.y-line.y)<4&&Math.abs(h.x-line.x)<8))hits.push({a,b,p:p.number,x:line.x,y:line.y,col:right?1:0});
  }
  for(const h of hits){if(h.a!==h.b)groups.push(h);else anchors.push(h);}
 }
 if(end===1)throw Error("Không tìm được trang câu hỏi.");
 const missing=[],ambiguous=[];
 for(let n=1;n<=total;n++){
  const g=groups.filter(h=>h.a<=n&&n<=h.b);
  const arr=anchors.filter(h=>h.a===n&&(!g.length||g.some(k=>h.p>=k.p&&h.p<=k.p+1)));
  if(arr.length>1||g.length>1){ambiguous.push(n);continue;}
  const a=arr[0],group=g[0];
  if(!a&&!group){missing.push(n);continue;}
  const part=n<=listening?"Nghe":n<=reading?"Đọc":"Viết",p=pages[(a||group).p-1];
  const onPage=anchors.filter(h=>h.p===p.number),ranges=groups.filter(h=>h.p===p.number);
  const rect=(page,x,y,r,b)=>[page.number,Math.max(0,x),Math.max(0,y),Math.min(page.width,r),Math.min(page.height,b)];
  const L=p.width*.10,R=p.width*.90,B=p.height*.91;
  let prompt=[];
  let fullGroup=false;
  if(group){
   const gp=pages[group.p-1],after=groups.filter(h=>h.p===group.p&&h.y>group.y+4).sort((x,y)=>x.y-y.y)[0];
   const first=anchors.filter(h=>h.p===group.p&&h.a>=group.a&&h.a<=group.b&&h.y>group.y+4).sort((x,y)=>x.y-y.y)[0];
   fullGroup=!a||book.level===6&&n>=71&&n<=80;
   const bottom=fullGroup?(after?after.y-4:gp.height*.91):(first?first.y-4:gp.height*.91);
   prompt.push(rect(gp,gp.width*.10,group.y-4,gp.width*.90,bottom));
   if(!first&&!fullGroup&&a&&a.p>group.p+1)throw Error("Đoạn văn qua nhiều trang cần kiểm tra.");
  }
  if(a&&!fullGroup){
   const same=onPage.filter(h=>h.col===a.col&&h.a!==a.a).sort((x,y)=>x.y-y.y),prev=same.filter(h=>h.y<a.y-4).pop(),next=same.find(h=>h.y>a.y+4);
   const nextRange=ranges.filter(h=>h.y>a.y+4).sort((x,y)=>x.y-y.y)[0];
   const two=onPage.some(h=>h.col===1),boundary=two?Math.min(...onPage.filter(h=>h.col===1).map(h=>h.x))-6:R;
   let top=a.y-6,bottom=Math.min(next?next.y-6:B,nextRange?nextRange.y-5:B);
   if(book.level===2&&n<=10){top=prev?(prev.y+a.y)/2:a.y-43;bottom=next?(next.y+a.y)/2:a.y+44;}
   if(book.level===4&&n>=96){top=a.y-18;bottom=next?next.y-12:Math.min(B,a.y+155);}
   if(bank(book.level,n)){
    const first=onPage.filter(h=>h.col===0).sort((x,y)=>x.y-y.y)[0];
    if(first&&first.y>140)prompt.push(rect(p,L,Math.max(90,p.height*.11),R,first.y-8));
   }
   prompt.push(rect(p,a.col?boundary:L,top,a.col?R:boundary,bottom));
   if(book.level===6&&n===101)for(let pg=a.p+1;pg<=end;pg++){const more=pages[pg-1];prompt.push(rect(more,more.width*.10,more.height*.09,more.width*.90,more.height*.91));}
  }
  if(!prompt.length||prompt.some(r=>r[3]-r[1]<25||r[4]-r[2]<8)){missing.push(n);continue;}
  result[n]={prompt,choices:[],part,instruction:part==="Viết"?"Đọc yêu cầu gốc và nhập bài viết. Phần tự luận cần đối chiếu riêng.":part==="Nghe"?"Nghe audio của mã đề này rồi chọn đáp án tương ứng.":"Đọc nội dung gốc và chọn đáp án tương ứng.",note:group?"Đoạn dùng chung cho câu "+group.a+"–"+group.b+".":""};
 }
 if(missing.length||ambiguous.length)throw Error("Cần kiểm tra lại vị trí câu: "+[...new Set([...missing,...ambiguous])].join(", "));
 return result;
}
async function pageLines(page){
 const vp=page.getViewport({scale:1}),tc=await page.getTextContent(),items=tc.items.filter(i=>typeof i.str==="string"&&i.str.trim());
 const lines=[],sorted=items.map(i=>({text:i.str,x:i.transform[4],y:vp.height-i.transform[5]-Math.max(9,i.height||0),w:i.width||0})).sort((a,b)=>a.y-b.y||a.x-b.x),rows=[];
 for(const t of sorted){const row=rows.find(r=>Math.abs(r.y-t.y)<3);if(row)row.items.push(t);else rows.push({y:t.y,items:[t]});}
 for(const row of rows){
  row.items.sort((a,b)=>a.x-b.x);
  for(let i=0;i<row.items.length;i++){
   const t=row.items[i];if(!/^(?:\d|第)/.test(clean(t.text).trim()))continue;
   let text=t.text,edge=t.x+t.w;
   for(let j=i+1;j<row.items.length&&j<=i+4;j++){const z=row.items[j];if(z.x-edge>8)break;text+=z.text;edge=z.x+z.w;}
   lines.push({...t,text});
  }
 }
 return {number:page.pageNumber,width:vp.width,height:vp.height,text:tc.items.map(i=>i.str||"").join("\n"),lines};
}
function checkKey(book,pages){
 if(!book.key)return;
 const text=clean(pages.map(p=>p.text).join("\n"));
 const marks=[...text.matchAll(/卷\s*答\s*案|参考答案|答\s*案/g)].filter(m=>m.index>text.length*.55);
 let ok=false;
 for(const m of marks){
  const found=new Map();
  for(const a of text.slice(m.index).matchAll(/(?:^|\s)(\d{1,3})\s*[.、．]\s*([A-F](?:\s*[A-F]){0,2}|√|×)(?![A-Za-z])/g)){
   const n=+a[1],v=a[2].replace(/\s/g,"");if(n<=book.key.length&&!found.has(n))found.set(n,v);
  }
  if(book.key.every((v,i)=>found.get(i+1)===v)){ok=true;break;}
 }
 if(!ok)throw Error("Khóa đáp án PDF không khớp dữ liệu của mã đề.");
}
async function build(book,pdf){
 const pages=[];
 for(let p=1;p<=pdf.numPages;p++)pages.push(await pageLines(await pdf.getPage(p)));
 checkKey(book,pages);
 return indexPages(book,pages);
}
window.HSKExamAdaptive={indexPages,checkKey,build};
})();