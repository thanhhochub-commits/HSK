/**
 * Day, dusk and night from one set of style sheets.
 * Every colour in the CSS becomes var(--<context>-<colour>, <colour>): without definitions the page looks exactly as written (day).
 * For dusk and night this file adds one block of definitions each, worked out from the colour and from where it is used
 * (text, surface, line, shadow, icon wash), so ink text turns pale while an ink surface only gets lighter.
 * Paintings change to dem/<name>.webp through --u-<name>; --mul (blend mode) and the rest is in styles-hsk-theme-v1.css.
 */
const COLOR=/#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3,4}\b|rgba?\([^()]*\)|(?<![\w-])(?:white|black)(?![\w-])/g;

function parse(text){
 const t=text.toLowerCase();
 if(t==="white")return [255,255,255,1];if(t==="black")return [0,0,0,1];
 if(t[0]==="#"){let h=t.slice(1);if(h.length<5)h=[...h].map(c=>c+c).join("");return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)).concat(h.length===8?parseInt(h.slice(6),16)/255:1);}
 const n=t.match(/[\d.]+%?/g)||[];if(n.length<3)return null;
 return n.slice(0,3).map(Number).concat(n[3]?(n[3].endsWith("%")?parseFloat(n[3])/100:Number(n[3])):1);
}
const lin=c=>(c/=255)<=.04045?c/12.92:((c+.055)/1.055)**2.4,gam=c=>255*(c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055);
function lch([r,g,b]){
 [r,g,b]=[r,g,b].map(lin);
 const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
 const L=.2104542553*l+.793617785*m-.0040720468*s,A=1.9779984951*l-2.428592205*m+.4505937099*s,B=.0259040371*l+.7827717662*m-.808675766*s;
 return [L,Math.hypot(A,B),(Math.atan2(B,A)*180/Math.PI+360)%360];
}
function css(L,C,H,alpha){
 const A=C*Math.cos(H*Math.PI/180),B=C*Math.sin(H*Math.PI/180),l=(L+.3963377774*A+.2158037573*B)**3,m=(L-.1055613458*A-.0638541728*B)**3,s=(L-.0894841775*A-1.291485548*B)**3;
 return hex([4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(gam),alpha);
}
const hex=(rgb,a)=>"#"+rgb.concat(a<1?[a*255]:[]).map(v=>Math.round(Math.min(255,Math.max(0,v))).toString(16).padStart(2,"0")).join("");

// Paper and ink are near grey; anything else (red, jade, gold) keeps its hue.
const night={
 T([L,C,H],a){if(L>.72)return null;return C<.05?css(.94-(L-.23)*.42,.016,85,a):css(Math.max(L,.72),Math.min(C*.85,.15),H,a);},
 B([L,C,H],a){
  if(L>.7){if(a>0&&a<.5||C>.085)return null;const paper=C<.012||C<.075&&H>58&&H<118;return css(.28+Math.max(0,.98-L)*.55,paper?.014:Math.min(C*1.5,.05),paper?232:H,a);}
  if(C>=.05)return null;
  if(L<.4)return a<.5?css(.9,.016,85,a):a<1?null:css(.37,.018,232,a);
  return css(.5,.014,232,a);},
 L([L,C,H],a){if(L>.7)return a<.5?null:css(.42,.016,232,a);if(C>=.05)return css(Math.max(L,.6),C*.85,H,a);return L<.4?css(.78,.016,85,a):css(.55,.016,232,a);},
 S([L,C,H],a){if(L>.7)return a<.5?null:css(.4,.016,232,a);return C<.05?"#000000"+Math.round(Math.min(.55,a*1.6)*255).toString(16).padStart(2,"0"):null;},
 F(c,a){return c[0]>.72?css(.42,.02,232,a):night.T(c,a);},
};
const tint=(rgb,a)=>hex([rgb[0]*.985,rgb[1]*.905,rgb[2]*.82],a);
const warm=(c,a,rgb)=>c[0]>.7&&(a===0||a>=.5)?tint(rgb,a):null;
const dusk={T:()=>null,B:warm,L:warm,F:warm,S:()=>null};

function context(prop){
 if(/^(?:color|stroke|caret-color|text-decoration(?:-color)?|-webkit-text-(?:fill|stroke)(?:-color)?)$/.test(prop))return "T";
 if(prop==="fill")return "F";
 if(/^background(?:-color|-image)?$|^border-image(?:-source)?$/.test(prop))return "B";
 if(/shadow$|^filter$/.test(prop))return "S";
 if(/^(?:border|outline|column-rule|scrollbar-color|accent-color)/.test(prop))return "L";
 return null;
}
/** Calls edit(prop, value) for each declaration; strings, brackets and comments are passed over whole. */
function declarations(text,edit){
 let out="",i=0,start=0,raw=false;const n=text.length; // rules for one theme ([data-theme=...]) keep their own colours
 const flush=(end,isDecl)=>{const piece=text.slice(start,end),m=isDecl&&!raw&&/^((?:\s|\/\*[\s\S]*?\*\/)*)([-\w]+)(\s*:)([\s\S]*)$/.exec(piece);out+=m?m[1]+edit(m[2],m[4],m[3]):piece;start=end;};
 let depth=0;
 while(i<n){
  const c=text[i];
  if(c==="/"&&text[i+1]==="*"){i=text.indexOf("*/",i+2)+2;if(i<2)break;continue;}
  if(c==='"'||c==="'"){i++;while(i<n&&text[i]!==c){if(text[i]==="\\")i++;i++;}i++;continue;}
  if(c==="("){depth++;if(/url$/i.test(text.slice(i-3,i))&&!/["']/.test(text[i+1])){i=text.indexOf(")",i);}else{i++;}
   if(text[i]===")"){depth--;i++;}continue;}
  if(c===")"){depth--;i++;continue;}
  if(!depth&&c==="{"){raw=text.slice(start,i).includes("[data-theme=");flush(i+1,false);i++;continue;}
  if(!depth&&(c===";"||c==="}")){flush(i,true);i++;flush(i,false);continue;}
  i++;
 }
 return out+text.slice(start);
}

export function themeCss(source,nightPictures=[]){
 const props=new Map();
 declarations(source,(p,v,colon)=>{if(p.startsWith("--"))props.set(p,(props.get(p)||"")+" "+v);return p+colon+v;});
 const tinted=new Set([...props].filter(([,v])=>v.replace(/url\([^)]*\)/g,"").match(COLOR)).map(([p])=>p));
 for(let grew=true;grew;){grew=false;for(const [p,v] of props)if(!tinted.has(p)&&[...v.matchAll(/var\(\s*(--[\w-]+)/g)].some(m=>tinted.has(m[1]))){tinted.add(p);grew=true;}}
 const used=new Map();
 const vars=(value,ctx)=>{ // var(--x, rest) -> var(--x-T,var(--x, rest))
  let out="",i=0;
  for(let at;(at=value.indexOf("var(--",i))>=0;){
   let end=at+4,deep=1;while(end<value.length&&deep){if(value[end]==="(")deep++;if(value[end]===")")deep--;end++;}
   const inner=value.slice(at+4,end-1),name=/^--[\w-]+/.exec(inner)[0],rest=vars(inner.slice(name.length),ctx),plain="var("+name+rest+")";
   out+=value.slice(i,at)+(tinted.has(name)?"var("+name+"-"+ctx+","+plain+")":plain);i=end;
  }
  return out+value.slice(i);
 };
 const paint=(value,ctx)=>vars(value,ctx).split(/(url\((?:"[^"]*"|'[^']*'|[^)]*)\))/).map((part,i)=>i%2?part:part.replace(COLOR,c=>{
  const rgb=parse(c);if(!rgb)return c;
  const key="--"+ctx+hex(rgb.slice(0,3),rgb[3]).slice(1);used.set(key,[ctx,rgb]);return "var("+key+","+c+")";
 })).join("");
 const pictures=new Set(nightPictures);
 const swap=v=>v.replace(/url\(\s*["']?(hz-[\w-]+)\.(webp|svg)["']?\s*\)/g,(all,name)=>pictures.has(name)?"var(--u-"+name+","+all+")":all);
 let out=declarations(source,(p,v,colon)=>{
  if(p==="background-blend-mode"||p==="mix-blend-mode")return p+colon+v.replace(/multiply/g,"var(--mul,multiply)");
  if(/mask/.test(p))return p+colon+v;
  if(p.startsWith("--")){
   if(p.startsWith("--u-"))return p+colon+v;
   const base=p+colon+swap(v);if(!tinted.has(p))return base;
   return base+[..."TBLSF"].map(c=>";"+p+"-"+c+":"+swap(paint(v,c))).join("");
  }
  const ctx=context(p);if(!ctx)return p+colon+v;
  return p+colon+swap(paint(v,ctx));
 });
 for(const [name,map] of [["dusk",dusk],["night",night]]){
  const lines=[...used].map(([key,[ctx,rgb]])=>{const c=map[ctx](lch(rgb),rgb[3],rgb);return c?key+":"+c:"";}).filter(Boolean);
  if(name==="night")for(const p of pictures)lines.push("--u-"+p+':url("dem/'+p+'.webp")');
  out+="\nhtml[data-theme="+name+"]{"+lines.join(";")+"}";
 }
 return out;
}
