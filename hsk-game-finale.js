/* HeZi — in-game epilogues. Timings in seconds, stage in 960 x 540 design units.
   Player zero in a two-player finish is the winner, irrespective of server seat. */
(()=>{
"use strict";
const HP=window.HSKPlus;
if(!HP)return;
const bird="hz-vao-hac.webp";
const films={
 ca:{title:"Cá Chép Vượt Vũ Môn",images:["hz-vu-mon.webp","hz-cong.webp"],win:"Cá chép vượt Vũ Môn, hóa rồng",loss:"Cá chép lỡ nhịp vượt thác",render:waterfall},
 duel:{title:"Song Hạc Tranh Tài",images:["hz-dua-nui.webp","hz-dua-troi.webp",bird],win:"Sải cánh dẫn đầu",loss:"Đối thủ cán đích trước",render:race},
 cau:{title:"Hạc Qua Suối",images:["hz-dau-trang.webp","hz-da.webp",bird],win:"Băng qua dòng suối",loss:"Lỡ nhịp trên phiến đá cuối",render:stream},
 lat:{title:"Lật Thẻ",images:["hz-tre.webp","hz-bai.webp"],win:"Ghép đúng cặp thẻ cuối cùng",loss:"Lỡ mất cặp thẻ cuối",render:memory},
 kite:{title:"Thả Hạc",images:["hz-bai.webp","hz-dua-troi.webp",bird],win:"Cánh hạc vươn cao",loss:"Cánh hạc chậm một nhịp",render:kites}
};
const TAU=Math.PI*2,{cos,sin,PI}=Math,ink="#172b2c",white="#fff7e3",gold="#ffd775",red="#ae301e";
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,u)=>a+(b-a)*u;
function ease(a,b,t){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
function pen(c,color,w,...points){
 c.strokeStyle=color;c.lineWidth=w;c.beginPath();
 for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
 c.stroke()
}
function dot(c,x,y,w,h,color,a=0){
 c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fillStyle=color;c.fill()
}
function wash(c,y,h,top,bottom){
 const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,top);g.addColorStop(1,bottom);
 c.fillStyle=g;c.fillRect(0,y,960,h)
}
function light(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+"00");
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function image(c,i,...rect){if(i?.naturalWidth)c.drawImage(i,...rect)}
function back(c,k,art){
 const [a,b]=art;
 if(k==="ca"){
  wash(c,0,540,"#3a998e","#103a43");
  image(c,a,0,0,960,540);image(c,b,325,8,310,260);
 }else if(k==="duel"){
  wash(c,0,540,"#09191e","#3a5052");
  for(let i=1;i<90;i++)dot(c,i*131%961,i*331%338,i%3*.4+.55,1,"#fff3c4a8");
  light(c,696,143,226,"#ffb15770");image(c,b,537,11,318,262);
  image(c,a,0,0,960,600);
 }else if(k==="lat"){
  wash(c,0,540,"#fff8e4","#cbb893");
  c.save();c.globalAlpha=.8;c.globalCompositeOperation="multiply";image(c,b,0,88,960,470);image(c,a,698,-20,270,260);
  c.translate(237,0);c.scale(-1,1);image(c,a,0,0,240,230);c.restore();
  wash(c,0,540,"#05262032","#102e29aa");
 }else if(k==="cau"){
  wash(c,0,540,"#f9ead4","#fffbeb");image(c,a,-160,-78,1610,368);
  wash(c,251,289,"#b8d5c2","#205563");wash(c,245,42,"#fff9e699","#c1e1d200");
  image(c,b,-35,302,215,114);image(c,b,148,263,176,93);
  image(c,b,382,313,193,101);image(c,b,581,257,170,88);image(c,b,766,295,211,112);
 }else{
  wash(c,0,540,"#f5d59a","#fffdf0");
  light(c,649,134,200,"#fff6c7ff");image(c,b,522,40,216,178);c.save();c.globalCompositeOperation="multiply";image(c,a,-75,-6,1100,546);c.restore();
 }
}
// Each droplet follows its own ballistic arc. Rings keep spreading after the landing.
function splash(c,x,y,t){
 if(t<0||t>1.7)return;
 c.save();
 for(let j=0;j<3;j++){
  const f=clamp((t-j*.17)/1.14);
  c.globalAlpha=.78*(1-f);c.lineWidth=3-f*2;c.strokeStyle="#e2fffc";
  c.beginPath();c.ellipse(x,y,16+123*f,4+24*f,0,0,TAU);c.stroke()
 }
 for(let j=0;j<32;j++){
  const u=t-(j%5)*.032,h=u*(145+j*73%262-420*u);
  if(h<=0)continue;
  const dx=sin(j*3.84)*(38+j*17%146);
  c.globalAlpha=.88;dot(c,x+dx*u,y-h,1.6+j%3,4+j%6,"#f0ffff",Math.atan2(dx,345-600*u))
 }
 c.restore()
}
function flare(c,x,y,t){
 if(t<0||t>2.15)return;
 c.save();
 const z=1-Math.exp(-t*3);
 c.globalAlpha=clamp((1-t)*1.4);light(c,x,y,52+160*z,"#fff3b4fa");
 for(let j=0;j<3;j++){
  const f=clamp((t-j*.09)/.86);
  c.globalAlpha=(1-f)*.94;c.strokeStyle=j?"#ffde81":"#fffbdc";c.lineWidth=4-3*f;c.beginPath();
  c.ellipse(x,y,23+202*f,12+125*f,-.43+j*.34,.08*j,TAU-.2*j);c.stroke()
 }
 for(let i=0;i<46;i++){
  const a=i*2.4,u=t-(i%9)*.04;if(u<0)continue;
  const r=(1-Math.exp(-u*2.3))*(55+i*47%183);
  const px=x+cos(a)*r,py=y+sin(a)*r*.75-40*u+13*u*u;
  c.globalAlpha=clamp(2.12-u)*(.7+.3*cos(i+u*8));
  dot(c,px,py,1.5+i%2,i%6===0?7:2+i%3,i%2?gold:white,a-PI*.5)
 }
 c.restore()
}
function currents(c,t,top){
 c.save();c.lineWidth=1.4;c.strokeStyle="#f4ffed";
 c.beginPath();
 for(let i=0;i<58;i++){
  const x=((i*149+t*(12+i%9))%1010)-40,y=top+(i*43%(540-top))+sin(t*2+i)*2;
  c.moveTo(x,y);c.quadraticCurveTo(x+11,y-3,x+29,y)
 }
 c.globalAlpha=.32;c.stroke();c.restore()
}
function ribbons(c,x,y,t,shade){
 for(let j=0;j<2;j++){
  c.strokeStyle=j?white:shade;c.lineWidth=j?1.5:4;c.beginPath();
  for(let i=0;i<25;i++)c.lineTo(x-i*4,y+j*6+sin(i*.25-t*6)*i*.52+i*.72);
  c.stroke()
 }
}
// The same 24 wing poses that fly in the arena. No frame interpolation or image stretching.
function crane(c,s,x,y,size,t,angle,shade){
 const sheet=s.art[2];
 c.save();c.translate(x,y);c.rotate(angle);
 if(sheet.naturalWidth){
  const h=sheet.naturalHeight/24;
  c.drawImage(sheet,0,Math.floor(t*26)%24*h,sheet.naturalWidth,h,-size*.49,-size*.48,size,size*h/sheet.naturalWidth);
 }else{
  dot(c,0,0,size*.21,size*.065,white);pen(c,ink,5,0,0,size*.35,-size*.08,size*.43,-size*.08);
  pen(c,white,13,0,0,-size*.11,-size*.19,-size*.24,-size*.28);
 }
 c.scale(size/210,size/210);ribbons(c,8,7,t,shade);c.restore()
}
function plume(c,x,y,u){
 if(u<0||u>2.8)return;
 c.save();
 for(let j=0;j<13;j++){
  const d=u-j%4*.08;if(d<0)continue;
  c.save();c.globalAlpha=clamp(2.8-d);
  c.translate(x+cos(j*5)*d*100-35*d,y+sin(j)*d*65+32*d*d);
  c.rotate(j+sin(d*3+j));dot(c,0,0,7+j%6,2.9,j%4?white:gold);pen(c,"#7d7865",.8,-13,0,6,0);c.restore()
 }
 c.restore()
}
function race(c,s,t){
 const push=ease(1.1,2.9,t);
 for(let i=0;i<2;i++){
  if(!s.show(i))continue;
  const lead=s.ahead(i),lag=s.behind(i);
  const x=(s.loss?ease(2.1,3.46,t)*(lead?418:107):0)+177+80*i+204*ease(0,2,t)+push*(lead?282:lag?-125:118)+18*sin(t+i);
  const y=168+151*i+(lag?(s.loss?-55:36):lead?-12:0)*push+11*sin(t*3+i);
  const size=190+push*(lead?(s.win?86:24):lag?(s.loss?46:-48):8);
  if(lead&&s.win)flare(c,523,171,t-1.82);
  if(lag&&s.loss)plume(c,413,282,t-1.76);
  crane(c,s,x,y,size,t+i*.31,lag?.36*push:-.05,s.color(i));
  s.tag(i,x,y-size*.34)
 }
}
function stream(c,s,t){
 currents(c,t,303);
 for(let i=0;i<2;i++){
  if(!s.show(i))continue;
  const lag=s.behind(i),lead=s.ahead(i),u=clamp((t-i*.17)/2.7);
  const jump=Math.abs(sin(u*PI*3)),drop=ease(1.6,2.36,t);
  const x=125+u*(lead?686:lag?395:i?500:470)+i*34+(s.loss?ease(2.14,3.35,t)*(lead?275:-119):0);
  const y=(i?260:184)-jump*(lag?43:66)+(lag?107*drop-(s.loss?91*ease(2.34,3.28,t):0):lead?10:0)+sin(t*3)*6;
  if(lead&&s.win)flare(c,784,263,t-2.46);
  c.save();c.globalAlpha=.22;dot(c,x,i?398:316,71-30*jump,9,ink);c.restore();
  crane(c,s,x,y,lead?202:163,t+i*.6,lag?.32*drop:-.21*cos(u*PI*3),s.color(i));
  if(lag){splash(c,480,382,t-2.05);if(s.loss)splash(c,429,379,t-2.41)}
  s.tag(i,x,y-(i?-101:58))
 }
}
function kites(c,s,t){
 const rise=ease(1.2,2.91,t);
 for(let j=0;j<9;j++){
  const x=(j*157+t*24)%1080-55,y=325-(j*97+t*26)%310;
  c.save();c.globalAlpha=.46;dot(c,x,y,4,7,"#c56c29");dot(c,x,y+2,2,3,white);c.restore()
 }
 for(let i=0;i<2;i++){
  if(!s.show(i))continue;
  const lag=s.behind(i),lead=s.ahead(i),x=236+i*384+22*sin(2*t+i)+rise*(lead?86:lag?82:0)-(s.loss&&lag?235*ease(1.8,3.26,t):0);
  const y=240+31*i-90*ease(0,1.5,t)+(lag?66:lead?-36:0)*rise+8*sin(3*t+i)-(lead&&s.loss?250*ease(1.9,3.26,t):0);
  const swing=sin(t*3+i)*.16,slip=lag?ease(1.6,2.58,t):0;
  if(lead&&s.win)flare(c,x,y+102,t-1.95);
  c.save();c.translate(x,y+6);c.rotate(swing);
  pen(c,"#443825",1.7,-5,0,-18,57+slip*91,20,57+slip*91,3,0);
  c.translate(0,83+slip*91);c.rotate(-swing*.48+slip*.52);
  c.fillStyle=s.color(i);c.strokeStyle="#ffe39a";c.lineWidth=2.4;
  c.beginPath();c.roundRect(-42,-28,84,62,7);c.fill();c.stroke();
  pen(c,gold,2,-41,-24,0,0,41,-24);dot(c,0,1,6,6,gold);c.restore();
  if(lag&&s.loss)plume(c,625,224,t-1.65);
  crane(c,s,x,y,194+rise*(lead?34:0),t+i*.42,lag?.26*slip:-.05,s.color(i));
  s.tag(i,x,y-62)
 }
}
function memory(c,s,t){
 const u=ease(1.35,2.75,t);
 for(let j=0;j<12;j++){
  const x=(j*173+t*23)%1020-22,y=(j*77+45*t)%570;
  dot(c,x,y,10,2.6,"#33514087",j+sin(t+j))
 }
 for(let i=0;i<2;i++){
  if(!s.show(i))continue;
  const lead=s.ahead(i),lag=s.behind(i),x=s.solo?480:258+444*i,y=254+(lag?58:lead?-38:0)*u;
  const k=1+u*(lead?(s.loss?-.1:.17):lag?(s.loss?.03:-.13):0);
  if(lead&&s.win)flare(c,x,y,t-1.66);
  for(let j=0;j<2;j++){
   const side=j*2-1;
   const turn=ease(.26+.68*j+i*.17,.93+.68*j+i*.17,t)*PI*(lag&&j?.45*(1-u):1)*(lag&&s.loss?1-ease(1.92,2.71,t):1);
   const face=cos(turn)<0;
   const opened=lag?ease(2.12,2.69,t)*(s.loss?-1:1):0;
   c.save();c.translate(x+side*(90+opened*43)-(s.loss&&lag?95*u:0),y+opened*18*j);
   c.rotate(side*(.18*(1-u)+.38*opened+.03*sin(3*t+j)));
   c.scale(Math.max(.02,Math.abs(cos(turn)))*k,k);
   c.fillStyle="#131e1d52";c.beginPath();c.roundRect(-70,-90,148,204,12);c.fill();
   const col=s.color(i);
   c.beginPath();c.roundRect(-74,-99,148,198,12);
   c.fillStyle=face?white:col;c.fill();c.strokeStyle=lead?gold:"#d1b77a";c.lineWidth=3;c.stroke();
   c.strokeStyle=face?col:gold;c.lineWidth=1.4;c.strokeRect(-65,-90,130,180);
   if(face){
    c.fillStyle=col;c.textAlign="center";c.textBaseline="middle";
    c.font=j?'bold 39px Georgia,serif':'bold 79px "Noto Serif SC","SimSun",serif';
    c.fillText(j?(i?"nước":"núi"):(i?"水":"山"),0,1,116);
    for(const dy of [-68,68]){pen(c,"#cba358",1.4,-22,dy,22,dy);dot(c,0,dy,4,4,"#cba358")}
   }else{
    c.rotate(PI/4);c.strokeStyle=gold;c.strokeRect(-32,-32,64,64);
    c.rotate(PI/4);c.strokeRect(-32,-32,64,64);dot(c,0,0,9,9,gold)
   }
   c.restore()
  }
  s.tag(i,x-(s.loss&&lag?95*u:0),y-119*k)
 }
}
// Linked fins, tail and body follow the fish's turn.
function fish(c,x,y,t,angle,mine,scale){
 const color=mine?"#bd3519":"#215458",spot=mine?white:gold,tail=21*sin(8*t);
 c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
 c.lineWidth=1.6;c.strokeStyle="#352d20";c.fillStyle=spot;
 for(const j of [-1,1]){
  c.beginPath();c.moveTo(-44,0);c.quadraticCurveTo(-66,tail,-93,tail+j*29);c.quadraticCurveTo(-79,tail,-44,0);c.fill();c.stroke();
  dot(c,12,24*j,23,9,spot,-.64*j+j*sin(t*7)*.14)
 }
 const body=c.createLinearGradient(0,-25,0,25);
 body.addColorStop(0,"#e1ddc4");body.addColorStop(.55,mine?"#fffdf7":"#477074");body.addColorStop(1,mine?"#b8c2b9":"#102b32");
 c.beginPath();c.moveTo(62,0);c.bezierCurveTo(57,-39,-15,-23,-57,tail*.34-4);
 c.lineTo(-57,tail*.34+4);c.bezierCurveTo(-12,24,56,38,62,0);c.fillStyle=body;c.fill();c.stroke();
 c.save();c.clip();
 for(let j=0;j<6;j++)dot(c,39-j*16,11*sin(j*4),15,10,j%2?color:mine?"#ed5b26":"#ffcc75",j*.7);
 for(let j=0;j<9;j++)for(let n=-2;n<=2;n++){
  c.beginPath();c.arc(-40+j*8,8*n+4*(j%2),5,-1,1);c.strokeStyle="#5037234d";c.lineWidth=1;c.stroke()
 }
 c.restore();
 for(const j of [-1,1]){
  dot(c,48,j*11,5,4,ink);dot(c,49,j*11-1,1.7,1.6,white);
  c.beginPath();c.moveTo(60,j*3);c.quadraticCurveTo(77,13*j,43,j*23);c.stroke()
 }
 c.restore()
}
// A serpentine spine, layered gold scales, antlers and trailing whiskers.
function dragon(c,x,y,t,u){
 c.save();c.translate(x,y);c.scale(u,u);c.rotate(-.23);
 const points=[];
 for(let j=0;j<=64;j++)points.push([-j*6.6,Math.min(1,j/15)*42*sin(j*.145-t*4.6)]);
 for(let j=64;j>0;j--){
  const [a,b]=points[j],r=23*(1-j*.013);
  c.save();c.translate(a,b);c.rotate(Math.atan2(points[j-1][1]-b,6.6));
  if(j%2===0)pen(c,"#9e3816",3,0,-r*.72,-12,-r-9,3,-r*.7);
  if(j===14||j===36){
   pen(c,"#984416",11,0,9,-21,31,-6,45);
   for(let l=-1;l<=1;l++)pen(c,"#ffda73",3,-6,44,8+5*l,41+9*l)
  }
  dot(c,0,0,7,r,"#994020");dot(c,0,0,6,r*.88,"#f4941e");dot(c,0,r*.22,6,r*.58,"#ffce57");
  dot(c,0,r*.6,5,r*.19,"#fff1b6");
  if(j%2===0){c.strokeStyle="#b35c21";c.lineWidth=1.5;c.beginPath();c.arc(-4,0,r*.57,-1.15,1.15);c.stroke()}
  c.restore()
 }
 for(let i=-1;i<=1;i+=2){
  pen(c,"#6d2d16",8,1,0,-34,32*i,-72,39*i);pen(c,gold,5,1,0,-34,32*i,-72,39*i);pen(c,gold,4,-31,i*30,-41,i*55);
  for(let j=0;j<6;j++)dot(c,-18-j*4,j*i*6,39-j*2,7,j%2?"#cd471b":"#fa9421",j*i*-.12)
 }
 dot(c,2,0,37,28,"#7c351e");dot(c,2,0,35,26,"#ffb738");
 dot(c,31,9,30,9,"#8c2d17");dot(c,32,16,23,5,"#ffca54");dot(c,38,-5,28,11,"#ffcf52");
 dot(c,15,-10,11,9,white);dot(c,17,-9,6,6,ink);dot(c,18,-11,2,2,white);dot(c,56,-9,4,3,"#7c351e");
 pen(c,"#9e3517",6,-6,-23,24,-17);pen(c,white,3,35,5,37,12,40,5);
 for(const j of [1,-1]){
  c.beginPath();c.moveTo(50,0);c.bezierCurveTo(142,j*34,-46,j*(114+sin(t*4)*24),-111,44*j);
  c.lineWidth=2.6;c.strokeStyle=gold;c.stroke()
 }
 c.restore()
}
function waterfall(c,s,t){
 currents(c,t,288);
 c.save();c.strokeStyle="#ddfffb";c.lineWidth=2;c.beginPath();
 for(let j=0;j<54;j++){
  const x=206+j*10.2,u=(t*1.6+j*.631)%1,y=240+sin(j*.6)*6+u*u*55;
  c.moveTo(x,y);c.lineTo(x+3,y+17*u)
 }
 c.globalAlpha=.43;c.stroke();c.restore();
 for(let i=1;i>=0;i--){
  if(!s.show(i))continue;
  const lead=s.ahead(i),lag=s.behind(i),p=ease(.25,2.05,t),bounce=clamp((t-.48)/1.82);
  const settle=ease(2.06,3.42,t);
  const x=lead?mix(329,476,p):lag?636+24*sin(t*2)-(s.loss?155*settle:0):340+i*280;
  const y=lead?390-216*p-(s.loss?290*ease(1.8,2.78,t):0):375-143*sin(PI*bounce)+12*sin(4*t+i)-(s.loss?84*settle:0);
  const morph=lead&&s.win?ease(1.81,2.27,t):0;
  if(morph<1){
   fish(c,x,y,t,-PI*.5+(lead?.27:lag?2.6*ease(1.42,2.35,t)-settle*1.15:.13)*sin(PI*.5*clamp(t)),s.mine(i),(1.25+(s.loss&&lag?.38*settle:0))*(1-morph));
  }
  if(lag){splash(c,625,368,t-2.07);if(s.loss)splash(c,575,357,t-2.38)}
  if(lead){
   const dx=482+215*ease(1.88,3.45,t)+sin(t*3)*7,dy=174+14*sin(t*2.8);
   if(morph)dragon(c,dx,dy,t,morph);
   if(s.win)flare(c,480,178,t-1.76);
   s.tag(i,mix(x,dx,morph),mix(y-90,dy-72,morph));
  }else s.tag(i,x,y-87)
 }
}
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
let current=null,buffer=null,previous=null;
function prepare(key){
 if(buffer?.key===key)return;
 buffer=null;
 if(!Object.hasOwn(films,key))return;
 const art=films[key].images.map(file=>{
  const img=new Image();img.decoding="async";img.src=file;return img
 });
 buffer={key,art,ready:Promise.allSettled(art.map(img=>img.decode()))};
}
function show(data){
 const {key,players,state,solo}=data,film=films[key];
 const win=state==="win",loss=state==="loss",draw=state==="draw",duo=!solo;
 const headline=draw?"Hòa trận":win?(solo?"Hoàn thành":"Chiến thắng"):loss?(solo?"Chưa hoàn thành":"Bạn thua"):"Kết thúc lượt chơi";
 const caption=draw?"Hai bên ngang sức":win?film.win:loss?film.loss:players[0].name;
 const dialog=document.createElement("dialog");
 dialog.className="hz-film hf-"+state;
 dialog.setAttribute("aria-labelledby","hf-game hf-title");
 dialog.innerHTML='<div class="hf-head"><span id="hf-game"></span><button type="button" autofocus>Bỏ qua <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 3l5 5-5 5M12 3v10"/></svg></button></div>'+
 '<div class="hf-stage"><canvas aria-hidden="true"></canvas><div class="hf-labels" aria-hidden="true"></div>'+
 '<div class="hf-result"><div class="hf-ornament" aria-hidden="true"><i></i></div><h2 id="hf-title"></h2><p></p></div></div>'+
 '<div class="hf-scores"></div><div class="hf-time"></div>';
 const q=sel=>dialog.querySelector(sel),stage=q(".hf-stage"),canvas=q("canvas"),skip=q("button"),clock=q(".hf-time");
 q("#hf-game").textContent=film.title;
 q("#hf-title").textContent=headline;
 q(".hf-result p").textContent=caption;
 const tags=players.map((p,i)=>{
  const card=document.createElement("div"),rank=document.createElement("span"),name=document.createElement("b"),score=document.createElement("strong");
  card.className="hf-player"+(p.me?" hf-me":"");
  rank.textContent=p.me?"Bạn":"Đối thủ";name.textContent=name.title=p.name;
  score.textContent=Number(p.score||0).toLocaleString("vi-VN");
  card.append(rank,name,score);q(".hf-scores").append(card);
  if(duo&&!draw&&i===0){
   card.classList.add("hf-first");
   rank.insertAdjacentHTML("beforeend",'<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" role="img" aria-label="Người thắng"><path d="M5 2h14v2h4v3q0 6-6 6.5Q16 16 13 16v3h4v3H7v-3h4v-3q-3 0-4-2.5Q1 13 1 7V4h4zm0 4H3q0 4 3 5zm14 0-1 5q3-1 3-5z"/></svg>')
  }
  const tag=document.createElement("div");
  tag.className="hf-tag"+(p.me?" hf-mine":"");tag.textContent=p.name;
  q(".hf-labels").append(tag);
  return {tag,slot:solo&&loss?1:i,p};
 });
 prepare(key);
 const {art,ready}=buffer,controller=new AbortController(),{signal}=controller;
 const bg=document.createElement("canvas"),c=canvas.getContext("2d",{alpha:false});
 let w,h,closed=false,animated=false,elapsed=0,raf=0,start=0,last=0,timeout=0,finalAt=0,loading=0;
 const still=reduced.matches,slow=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<4;
 const end=draw||state==="score"?2.3:3.05;
 const scene={art,win,loss,solo,show:i=>duo||i===(loss?1:0),ahead:i=>(win||loss)&&i===0,behind:i=>loss&&i===1||duo&&win&&i===1,
  mine:i=>players[solo?0:i].me,color:i=>scene.mine(i)?red:"#1a5353",
  tag(i,x,y){const item=tags[solo?0:i];item.x=x;item.y=y}
 };
 function backdrop(){
  if(!bg.width)return;
  const b=bg.getContext("2d",{alpha:false});if(!b)return;
  b.setTransform(bg.width/960,0,0,bg.height/540,0,0);back(b,key,art);
 }
 function measure(){
  w=stage.clientWidth;h=stage.clientHeight;
  for(const item of tags){item.w=item.tag.offsetWidth;item.h=item.tag.offsetHeight}
  const px=Math.min(1.8,devicePixelRatio||1);
  const wide=Math.max(320,Math.min(slow?1088:1536,Math.round(w*px)));
  if(bg.width!==wide||!canvas.width){
   bg.width=canvas.width=wide;bg.height=canvas.height=Math.round(wide*9/16);
   backdrop()
  }
 }
 function render(t){
  c.setTransform(1,0,0,1,0,0);c.drawImage(bg,0,0);
  c.setTransform(canvas.width/960,0,0,canvas.height/540,0,0);
  c.lineJoin=c.lineCap="round";film.render(c,scene,t);
  if(t<end+.1){
   let other;
   for(const a of tags){
    const x=Math.max(5,Math.min(w-a.w-5,w*a.x/960-a.w*.5));
    let y=Math.max(5,Math.min(h-a.h-5,h*a.y/540-a.h));
    if(other&&Math.abs(y-other.y)<a.h+3&&x<other.x+other.w+3&&x+a.w>other.x-3)
     y=other.y+a.h*2+4<h?other.y+a.h+4:other.y-a.h-4;
    a.tag.style.opacity=String(clamp(Math.min(a.x,960-a.x,a.y+30,540-a.y)/45));
    a.tag.style.transform="translate3d("+Math.round(x)+"px,"+Math.round(y)+"px,0)";
    other={x,y,w:a.w}
   }
  }
  clock.style.transform="scaleX("+clamp(t/(end+2.85))+")";
 }
 function close(){
  if(closed)return;closed=true;clearTimeout(timeout);clearTimeout(loading);
  cancelAnimationFrame(raf);controller.abort();obs.disconnect();
  dialog.close();dialog.remove();document.documentElement.classList.remove("hf-playing");
  bg.width=canvas.width=0;
  if(current?.close===close)current=null
 }
 function reveal(){
  if(finalAt)return;
  finalAt=performance.now();dialog.classList.add("hf-final");
  skip.firstChild.data="Xem kết quả ";
 }
 function step(now){
  if(closed||document.hidden)return;
  if(!start)start=now-elapsed*1000;
  if(now-last>=(slow?30:15)){
   elapsed=Math.max(0,(now-start)/1000);last=now;
   render(elapsed);
   if(elapsed>=end)reveal();
   if(elapsed>=end+2.85){
    timeout=setTimeout(close,Math.max(0,2100-(performance.now()-finalAt)));return
   }
  }
  raf=requestAnimationFrame(step)
 }
 function begin(){
  if(closed||animated)return;
  animated=true;clearTimeout(loading);
  if(c){measure()}dialog.classList.add("hf-ready");
  if(still||!c){
   if(c)render(end+.23);dialog.classList.add("hf-still");reveal();timeout=setTimeout(close,3300)
  }else{render(0);raf=requestAnimationFrame(step)}
 }
 const obs=new ResizeObserver(()=>{if(!closed&&animated&&c){measure();render(elapsed||(still?end+.23:0))}});
 skip.onclick=close;
 dialog.addEventListener("cancel",e=>{e.preventDefault();close()},{signal});
 window.addEventListener("hashchange",close,{signal});window.addEventListener("pagehide",close,{signal});
 document.addEventListener("visibilitychange",()=>{
  if(!animated||closed||still||!c)return;
  if(document.hidden){cancelAnimationFrame(raf);start=0}
  else if(!timeout)raf=requestAnimationFrame(step)
 },{signal});
 document.body.append(dialog);dialog.showModal();document.documentElement.classList.add("hf-playing");
 current={data,close};obs.observe(stage);
 loading=setTimeout(begin,850);
 ready.then(()=>{if(closed)return;if(!animated)begin();else if(c){backdrop();render(still?end+.23:elapsed)}});
}
function present(data){
 const tools=document.querySelector("#hpDuel .hp-end .hp-tools, .hp-done .hp-tools");
 if(!tools||typeof HTMLDialogElement==="undefined"||HP.A.urlPage()!=="games"||HP.param("play")!==data.key)return;
 if(!tools.querySelector(".hf-again")){
  const replay=document.createElement("button");
  replay.type="button";replay.className="btn secondary hf-again";
  replay.textContent="Xem lại cảnh kết";
  replay.onclick=()=>{if(!current)show(data)};
  tools.append(replay);
 }
 if(previous===data.id)return;
 previous=data.id;
 current?.close();
 if(!document.hidden)show(data);
}
function match(v,record){
 const key=v.g||"duel",e=v.end;
 if(!Object.hasOwn(films,key)||!e||!v.m)return;
 const solo=v.kind==="solo",won=e.win===v.me;
 const state=solo?(record?"win":"score"):e.win<0?"draw":won?"win":"loss";
 const order=solo?[v.me]:state==="loss"?[1-v.me,v.me]:[v.me,1-v.me];
 const players=order.map(i=>({me:i===v.me,name:String(v.names?.[i]||(i===v.me?HP.duel.nick()||"Bạn":"Đối thủ")).normalize('NFC'),score:v.sc[i]}));
 queueMicrotask(()=>present({id:key+"-"+v.m,key,state,solo,players}));
}
const soloKeys=new WeakMap();
function soloId(g){if(!soloKeys.has(g))soloKeys.set(g,Symbol());return soloKeys.get(g)}
function practice(key,g,cleared){
 if(!g||g.vs||!g.over)return;
 const state=cleared===false?"loss":cleared||g.record?"win":"score";
 queueMicrotask(()=>present({id:soloId(g),key,state,solo:true,players:[{name:HP.duel.nick()||"Bạn",me:true,score:g.score}]}));
}
HP.finale={match,practice,prepare,leave(){current?.close();prepare(null)}};
})();