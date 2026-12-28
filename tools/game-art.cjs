// Draws hz-den.webp (sky lantern) and hz-da.webp (stepping stone) for the games Đèn Trời and Hạc Qua Suối. Needs Playwright's Chromium.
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
  <path d="M30 88 Q40 34 128 24 Q232 10 336 24 Q424 36 430 86 Q424 138 336 150 Q230 164 124 150 Q36 138 30 88Z" fill="none" stroke="#1b1f22" stroke-width="5" opacity=".8"/></g>`]};
(async()=>{const b=await chromium.launch(),p=await b.newPage();
for(const [name,[w,h,svg]] of Object.entries(art)){
 const u=await p.evaluate(async([w,h,svg])=>{const i=new Image();i.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${svg}</svg>`);await i.decode();const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(i,0,0);return c.toDataURL("image/webp",.92);},[w,h,svg]);
 fs.writeFileSync(path.join(__dirname,"..",name+".webp"),Buffer.from(u.split(",")[1],"base64"));}
await b.close();})();
