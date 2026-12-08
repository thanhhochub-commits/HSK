/* V8.28: local native web exam documents. SVG text remains selectable; images and paths retain their original positions and source marks. No exam content shipped. */
(function(){
"use strict";
const ns="http://www.w3.org/2000/svg",xlink="http://www.w3.org/1999/xlink",xml="http://www.w3.org/XML/1998/namespace",xmlns="http://www.w3.org/2000/xmlns/";
const documents=new Map(),tags=new Set(["svg","defs","clipPath","g","path","text","tspan","image"]),attrs=new Set(["clip-path","clip-rule","d","fill","fill-opacity","fill-rule","font-family","font-size","font-weight","height","href","id","space","stroke","stroke-linecap","stroke-linejoin","stroke-miterlimit","stroke-width","transform","version","viewBox","width","x","y"]);
function parse(svg){
 if(typeof svg!=="string"||svg.length>8*1024*1024||/<!DOCTYPE|<!ENTITY/i.test(svg))throw Error("Trang web không hợp lệ.");
 const doc=new DOMParser().parseFromString(svg,"image/svg+xml"),root=doc.documentElement;
 if(root.localName!=="svg"||root.namespaceURI!==ns||doc.querySelector("parsererror"))throw Error("Không đọc được trang web.");
 const view=(root.getAttribute("viewBox")||"").trim().split(/[ ,]+/).map(Number);
 if(view.length!==4||view.some(x=>!Number.isFinite(x))||view[2]<=0||view[3]<=0||view[2]>2000||view[3]>2000)throw Error("Sai kích thước trang.");
 let count=0;
 for(const el of [root,...root.querySelectorAll("*")]){
  if(++count>35000||el.namespaceURI!==ns||!tags.has(el.localName))throw Error("Trang chứa thành phần không được phép.");
  for(const a of Array.from(el.attributes)){
   if(a.namespaceURI===xmlns)continue;
   if(!attrs.has(a.localName)||a.namespaceURI&&!(a.namespaceURI===xlink&&a.localName==="href")&&!(a.namespaceURI===xml&&a.localName==="space"))throw Error("Thuộc tính trang không hợp lệ.");
   if(a.localName==="href"&&(el.localName!=="image"||!/^data:image\/(?:jpeg|png);base64,[A-Za-z0-9+/=\s]+$/.test(a.value)))throw Error("Ảnh phải được nhúng trực tiếp.");
   if(a.localName==="clip-path"&&!/^url\(#[A-Za-z0-9_-]+\)$/.test(a.value))throw Error("Vùng cắt không hợp lệ.");
   if(a.localName!=="clip-path"&&a.localName!=="href"&&/url\s*\(|javascript:|@import/i.test(a.value))throw Error("Liên kết ngoài không được phép.");
  }
  if(el.localName==="text"){
   const f=el.getAttribute("font-family")||"",latin=/Times|Arial|Tahoma|Calibri|Verdana|PinYin/i.test(f);
   el.setAttribute("font-family",latin?(/Times/i.test(f)?'Times New Roman, Noto Serif CJK SC, SimSun, serif':'Arial, Noto Sans CJK SC, Microsoft YaHei, sans-serif'):'SimSun, Songti SC, Noto Serif CJK SC, Microsoft YaHei, serif');
  }
 }
 if(!root.querySelector("text"))throw Error("Trang không có lớp chữ gốc; cần bản văn bản được kiểm tra.");
 root.removeAttribute("width");root.removeAttribute("height");
 root.setAttribute("preserveAspectRatio","xMidYMid meet");
 root.setAttribute("role","document");root.setAttribute("aria-label","Trang đề thi dạng văn bản");
 return root;
}
function validate(pack,code){
 const spec=window.HSKA4Papers?.papers?.[code];
 if(!spec||!/^H[1-6]\d{4}$/.test(code)||pack?.format!=="hsk-web-svg-v1"||pack.code!==code||pack.first!==spec.first||pack.last!==spec.last||!Array.isArray(pack.pages)||pack.pages.length!==spec.count)throw Error("Tệp web không đúng mã đề hoặc thiếu trang.");
 for(let i=0;i<pack.pages.length;i++){const p=pack.pages[i];if(p?.sourcePage!==spec.first+i)throw Error("Sai thứ tự trang.");parse(p["svg"]);}
 return pack;
}
async function load(file,code){if(!file||file.size>24*1024*1024)throw Error("Tệp web không hợp lệ hoặc quá lớn.");const pack=validate(JSON.parse(await file.text()),code);documents.set(code,pack);return pack;}
function render(pack,n){const page=pack.pages[n-pack.first];if(!page||page.sourcePage!==n)throw Error("Trang không nằm trong đề.");return document.importNode(parse(page["svg"]),true);}
window.HSKExamWeb=Object.freeze({load,render,get:code=>documents.get(code),has:code=>documents.has(code),clear:code=>documents.delete(code)});
})();