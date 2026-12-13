/* Grounded writing source loader. Only existing authorized same-origin exam material.
 * Fail closed on missing anchors, uncertain pictures or non-extracted pages. */
export function writingSpec(level,n){
 const offset={3:71,4:86,5:91,6:101}[level],i=n-offset;
 const weights={3:[12,12,12,12,12,8,8,8,8,8],4:[...Array(10).fill(6),...Array(5).fill(8)],5:[...Array(8).fill(5),30,30],6:[100]}[level]||[];
 if(!Number.isInteger(i)||i<0||i>=weights.length)return null;
 const type=level===3?(i<5?"sentence":"hanzi"):level===4?(i<10?"sentence":"picture"):level===5?(i<8?"sentence":i===8?"words":"essay_picture"):"summary";
 return {type,max:weights[i]};
}
const clean=s=>String(s||"").trim();
const footer=(i,p)=>i.kind==="text"&&(i.origin?.[1]>p.height*.91||/^(?:tiengtrungnet\.com|www\.)/i.test(clean(i.text)));
export function extractWriting(pack,code,level){
 const out={};if(!pack||pack.code!==code||pack.format!=="hsk-html-v1"||!Array.isArray(pack.pages))return out;
 const min={3:71,4:86,5:91,6:101}[level],max={3:80,4:100,5:100,6:101}[level];if(!min)return out;
 const pages=pack.pages.map(pg=>({page:pg.sourcePage,items:(pg.blocks||[]).flatMap(b=>b.type==="layout"?(b.items||[]).filter(i=>!footer(i,b)&&["text","image"].includes(i.kind)):[])}));
 if(level===6){
  const start=pages.findIndex(pg=>/三[、.\s]*书\s*写/.test(pg.items.filter(i=>i.kind==="text").map(i=>clean(i.text)).join(""))&&/缩写/.test(pg.items.map(i=>clean(i.text)).join("")));
  if(start<0)return out;const text=pages.slice(start).flatMap(p=>p.items.filter(i=>i.kind==="text").map(i=>clean(i.text))).join("");if(text.length>=400&&text.length<=6500&&/400/.test(text)&&/缩写/.test(text))out[101]={...writingSpec(6,101),prompt:text,sourcePage:pages[start].page};return out;
 }
 const start=pages.findIndex(pg=>/三[、.\s]*书\s*写/.test(pg.items.filter(i=>i.kind==="text").map(i=>clean(i.text)).join("")));
 if(start<0)return out;
 for(const pg of pages.slice(start)){
  const items=pg.items,anchors=[];
  for(let j=0;j<items.length;j++){
   const x=items[j];if(x.kind!=="text")continue;const t=clean(x.text),m=t.match(/^(\d{2,3})\s*[．.、](.*)$/s),pure=t.match(/^(\d{2,3})$/);
   let num=m?Number(m[1]):pure?Number(pure[1]):0,rest=m?m[2]:"",end=j+1;
   if(num<min||num>max)continue;
   if(!m){const k=items[j+1];if(k?.kind!=="text"||!/^[．.、]/.test(clean(k.text))||Math.abs((x.origin?.[1]||0)-(k.origin?.[1]||0))>4)continue;rest=clean(k.text).replace(/^[．.、]/,"");end=j+2;}
   anchors.push({num,j,end,rest});
  }
  for(let j=0;j<anchors.length;j++){
   const a=anchors[j],spec=writingSpec(level,a.num),slice=items.slice(a.end,anchors[j+1]?.j??items.length),txt=[a.rest,...slice.filter(i=>i.kind==="text").map(i=>clean(i.text))].filter(Boolean).join(" / "),images=slice.filter(i=>i.kind==="image");
   if(!spec||out[a.num]||!txt||txt.length>1800||!/\p{Script=Han}/u.test(txt))continue;
   if(spec.type==="hanzi"&&!/[（(]/.test(txt))continue;
   if(spec.type==="sentence"&&images.length)continue;
   if(["picture","essay_picture"].includes(spec.type)){
    if(images.length!==1||!/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(images[0].src||"")||images[0].src.length>1200000)continue;
    out[a.num]={...spec,prompt:txt,image:images[0].src,sourcePage:pg.page};
   }else if(!images.length)out[a.num]={...spec,prompt:txt,sourcePage:pg.page};
  }
 }
 // No guessed numbering: require a complete contiguous writing section before awarding any score.
 return Object.keys(out).length===max-min+1?out:{};
}
export async function loadWriting(env,request,code,level){
 if(!env.ASSETS?.fetch)return {};
 try{const u=new URL("/exam-content/"+code+".json",request.url),r=await env.ASSETS.fetch(new Request(u));if(!r.ok||!(r.headers.get("content-type")||"").includes("json"))return {};const body=await r.text();if(body.length>16000000)return {};return extractWriting(JSON.parse(body),code,level);}catch{return {};}
}
