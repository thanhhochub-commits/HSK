// Draws hz-den.webp (sky lantern), hz-da.webp (stepping stone), hz-cong.webp (dragon gate) and hz-ghenh.webp (rapids) for the games. Needs Playwright's Chromium.
const {chromium}=require("playwright"),fs=require("fs"),path=require("path");
const rough=(id,f,s)=>`<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="4" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${s}"/></filter>`;
const grain=(id,f,a)=>`<filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="5" seed="3"/><feColorMatrix values="0 0 0 0 .12  0 0 0 0 .1  0 0 0 0 .08  ${a} 0 0 0 -${a*.42}"/><feComposite in2="SourceGraphic" operator="in"/></filter>`;
const body="M88 74 Q82 40 138 30 Q200 20 262 30 Q318 40 312 74 L286 352 Q200 382 114 352 Z";
const art={
 "hz-den":[400,460,`<defs>${rough("r",".025",7)}${grain("g",".012 .05",1.5)}
  <radialGradient id="p" cx="50%" cy="82%" r="88%"><stop offset="0" stop-color="#fff3bf"/><stop offset=".28" stop-color="#ffd27a"/><stop offset=".62" stop-color="#f2913f"/><stop offset="1" stop-color="#b8391d"/></radialGradient>
  <radialGradient id="h"><stop offset="0" stop-color="#ffb65c" stop-opacity=".62"/><stop offset=".55" stop-color="#ff8a3c" stop-opacity=".2"/><stop offset="1" stop-color="#ff7a2c" stop-opacity="0"/></radialGradient>
  <radialGradient id="f"><stop offset="0" stop-color="#fffbe4"/><stop offset=".5" stop-color="#ffe08a" stop-opacity=".8"/><stop offset="1" stop-color="#ffc04d" stop-opacity="0"/></radialGradient></defs>
  <ellipse cx="200" cy="215" rx="200" ry="225" fill="url(#h)"/>
  <g filter="url(#r)"><path d="${body}" fill="url(#p)"/><path d="${body}" fill="#000" filter="url(#g)" opacity=".34"/>
  <g fill="none" stroke="#7c2410" stroke-linecap="round"><path d="M147 30 Q138 200 154 364M253 30 Q262 200 246 364" stroke-width="2.4" opacity=".42"/><path d="${body}" stroke-width="4" opacity=".62"/><path d="M96 78 Q200 104 304 78" stroke-width="2.4" opacity=".36"/></g>
  <path d="M114 352 Q200 382 286 352 L283 366 Q200 397 117 366Z" fill="#4a1a0c"/></g>
  <ellipse cx="200" cy="384" rx="46" ry="34" fill="url(#f)"/><path d="M200 356 Q218 384 200 404 Q182 384 200 356Z" fill="#fffbe4"/>`],
 "hz-da":[460,240,`<defs>${rough("r",".03",11)}${grain("g",".02 .07",1.9)}
  <linearGradient id="t" x2="0" y2="1"><stop offset="0" stop-color="#fbf7ec"/><stop offset="1" stop-color="#d9d5c8"/></linearGradient><linearGradient id="s" x2="0" y2="1"><stop offset="0" stop-color="#7d8380"/><stop offset="1" stop-color="#262d2f"/></linearGradient></defs>
  <g fill="none" stroke="#33454a" stroke-linecap="round" filter="url(#r)" opacity=".5"><path d="M14 188 Q90 226 230 226 Q372 226 446 186" stroke-width="4"/><path d="M58 212 Q230 246 398 212" stroke-width="2.6"/></g>
  <g filter="url(#r)"><path d="M34 92 Q24 158 78 188 Q230 224 384 186 Q436 156 426 90Z" fill="url(#s)"/><path d="M34 92 Q24 158 78 188 Q230 224 384 186 Q436 156 426 90Z" filter="url(#g)" opacity=".8"/>
  <path d="M30 88 Q40 34 128 24 Q232 10 336 24 Q424 36 430 86 Q424 138 336 150 Q230 164 124 150 Q36 138 30 88Z" fill="url(#t)"/><path d="M30 88 Q40 34 128 24 Q232 10 336 24 Q424 36 430 86 Q424 138 336 150 Q230 164 124 150 Q36 138 30 88Z" filter="url(#g)" opacity=".16"/>
  <path d="M30 88 Q40 34 128 24 Q232 10 336 24 Q424 36 430 86 Q424 138 336 150 Q230 164 124 150 Q36 138 30 88Z" fill="none" stroke="#1b1f22" stroke-width="5" opacity=".8"/></g>`],
 "hz-cong":[760,640,(()=>{
  const tile=(x,y,w,n)=>Array.from({length:n},(_,i)=>`<path d="M${x+i*w/n} ${y} q${w/n/2} 9 ${w/n} 0" />`).join("");
  const roof=(cx,y,w,h)=>{const a=cx-w/2,b=cx+w/2;return `<path d="M${a-26} ${y-10} Q${a+w*.14} ${y-2} ${cx-w*.33} ${y-h} L${cx+w*.33} ${y-h} Q${b-w*.14} ${y-2} ${b+26} ${y-10} Q${b+8} ${y+16} ${b-10} ${y+20} L${a+10} ${y+20} Q${a-8} ${y+16} ${a-26} ${y-10}Z" fill="url(#k)"/><g stroke="#0c1012" stroke-width="2.6" opacity=".7">${Array.from({length:Math.round(w/17)},(_,i,n=Math.round(w/17))=>`<path d="M${cx-w*.33+i*w*.66/(n-1)} ${y-h+5} Q${cx-w*.37+i*w*.74/(n-1)} ${y-h*.45} ${a+12+i*(w-24)/(n-1)} ${y+16}"/>`).join("")}</g><path d="M${cx-w*.35} ${y-h-3} H${cx+w*.35}" stroke="#14191c" stroke-width="11" stroke-linecap="round"/><path d="M${cx-w*.36} ${y-h-4} q-14 -6 -12 -20 M${cx+w*.36} ${y-h-4} q14 -6 12 -20" stroke="#14191c" stroke-width="7" stroke-linecap="round" fill="none"/>`;};
  const post=(x,top,w)=>`<path d="M${x-w/2} ${top} L${x+w/2} ${top} L${x+w/2+2} 588 L${x-w/2-2} 588Z" fill="url(#v)"/><path d="M${x-w/2-13} 588 L${x+w/2+13} 588 L${x+w/2+20} 630 L${x-w/2-20} 630Z" fill="url(#st)"/>`;
  const beam=(x1,x2,y,h)=>`<path d="M${x1} ${y} H${x2} V${y+h} H${x1}Z" fill="url(#v2)"/><g fill="none" stroke="#a9c2b4" stroke-width="2.4" opacity=".5">${tile(x1+8,y+h*.42,x2-x1-16,Math.round((x2-x1)/26))}</g>`;
  return `<defs>${rough("r",".022",6)}${grain("g",".012 .05",1.7)}<linearGradient id="k" x2="0" y2="1"><stop offset="0" stop-color="#59686c"/><stop offset="1" stop-color="#1f282c"/></linearGradient><linearGradient id="v"><stop offset="0" stop-color="#7d2015"/><stop offset=".4" stop-color="#c0412c"/><stop offset="1" stop-color="#681a10"/></linearGradient><linearGradient id="v2" x2="0" y2="1"><stop offset="0" stop-color="#3c6153"/><stop offset="1" stop-color="#213d35"/></linearGradient><linearGradient id="st" x2="0" y2="1"><stop offset="0" stop-color="#cfcabb"/><stop offset="1" stop-color="#6e7472"/></linearGradient></defs>
  <g filter="url(#r)">${post(78,250,30)}${post(246,176,38)}${post(514,176,38)}${post(682,250,30)}
  ${beam(60,250,268,34)}${beam(510,700,268,34)}${beam(226,534,196,40)}${beam(226,534,300,26)}
  <path d="M286 238 H474 V302 H286Z" fill="#f7edd6"/><path d="M286 238 H474 V302 H286Z" fill="none" stroke="#5c1b11" stroke-width="7"/>
  ${roof(162,250,236,52)}${roof(598,250,236,52)}${roof(380,172,400,84)}</g>
  <g filter="url(#g)" opacity=".34"><path d="M40 160 H720 V630 H40Z" fill="none"/></g>
  <text x="380" y="291" text-anchor="middle" font-family="Noto Serif CJK SC,Noto Serif SC,serif" font-weight="700" font-size="54" letter-spacing="14" fill="#1b1f22" dx="7">龙门</text>`;})()],
 "hz-ghenh":[420,620,(()=>{
  // a ledge of wet rocks across the river, the far end smaller, with foam on the side the water falls to (left)
  let k=23;const R=()=>(k=(k*16807)%2147483647)/2147483647,rocks=[],foam=[],white=[];
  for(let i=0;i<13;i++){const f=i/12,s=.4+.66*f,x=290-120*f+(R()-.5)*92*s,y=52+512*f,big=i%3===1?1.5:.72,w=(44+R()*26)*s*big,h=(34+R()*20)*s*big,a=(R()-.5)*.5;rocks.push(`<path d="M${x-w} ${y+h*.5} Q${x-w*(1.05+a*.3)} ${y-h*.2} ${x-w*.5} ${y-h*(.55+a)} L${x-w*.1} ${y-h*(.98+a)} L${x+w*.4} ${y-h*(.7-a)} Q${x+w*.95} ${y-h*.35} ${x+w} ${y+h*.5} Q${x} ${y+h*.82} ${x-w} ${y+h*.5}Z"/>`);}
  for(let i=0;i<70;i++){const f=R(),s=.4+.7*f,x=316-120*f,y=52+512*f+(R()-.5)*20;white.push(`<path d="M${x} ${y} q${-26*s} ${-9*s} ${-(48+R()*34)*s} ${(9+R()*12)*s}" stroke-width="${(3+R()*6)*s}" opacity="${(.4+R()*.5).toFixed(2)}"/>`);}
  for(let i=0;i<150;i++){const f=R(),s=.4+.7*f,x=250-120*f-R()*120*s,y=60+512*f+(R()-.4)*30*s,l=(14+R()*40)*s;foam.push(`<path d="M${x} ${y} q${-l*.5} ${-7*s} ${-l} ${3*s}" stroke-width="${(1.6+R()*4)*s}" opacity="${(.3+R()*.6).toFixed(2)}"/>`);}
  return `<defs>${rough("r",".03",22)}${grain("g",".02 .06",2.4)}<linearGradient id="s" x2="0" y2="1"><stop offset="0" stop-color="#8b918c"/><stop offset=".45" stop-color="#4b5657"/><stop offset="1" stop-color="#1d2528"/></linearGradient></defs>
  <g filter="url(#r)"><g fill="url(#s)" stroke="#14191c" stroke-width="3.4">${rocks.join("")}</g><g filter="url(#g)" opacity=".7">${rocks.join("")}</g><g fill="none" stroke="#fdfaf1" stroke-linecap="round">${foam.join("")}${white.join("")}</g></g>`;})()]};
(async()=>{const b=await chromium.launch(),p=await b.newPage();
for(const [name,[w,h,svg]] of Object.entries(art)){
 const u=await p.evaluate(async([w,h,svg])=>{const i=new Image();i.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${svg}</svg>`);await i.decode();const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(i,0,0);return c.toDataURL("image/webp",.92);},[w,h,svg]);
 fs.writeFileSync(path.join(__dirname,"..",name+".webp"),Buffer.from(u.split(",")[1],"base64"));}
await b.close();})();
