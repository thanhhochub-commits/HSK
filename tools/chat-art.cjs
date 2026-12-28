// Draws the learner pictures (hz-av.webp, 6x2 cells), picture frames (hz-khung.webp, 5x2) and speech-frame corners (hz-goc.webp, 6x1)
// for the chat room, from the site's own paintings. The cell order is the order of the lists in functions/_lib/chat-look.js.
const {chromium}=require("playwright"),fs=require("fs"),path=require("path"),root=path.join(__dirname,"..");
const src=fs.readFileSync(path.join(root,"hsk-games-the-ca-v1.js"),"utf8"),cut=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b));
const KOI="const TAU=Math.PI*2,mixN=(a,b,k)=>a+(b-a)*k;"+cut("function koi(","const RED=")+cut("const RED=","function flow(");
const uri=n=>"data:image/webp;base64,"+fs.readFileSync(path.join(root,n+".webp")).toString("base64");
const pics=Object.fromEntries(["hz-hac-bay","hsk-hac-bay","hz-se","hz-den","hz-cong","hz-an-tron","view-moon","view-maples","view-dusk","view-dawn","ink-bamboo","view-garden"].map(n=>[n,uri(n)]));
async function draw({pics,KOI}){
 const im={};for(const [n,u] of Object.entries(pics)){im[n]=new Image();im[n].src=u;await im[n].decode();}
 const {koi,SKIN}=new Function(KOI+"return {koi,SKIN}")(),T=Math.PI*2,INK="#1b1f22",RED="#b82c21",JADE="#4c7266";
 let seed=1;const R=()=>(seed=seed*16807%2147483647)/2147483647,reset=n=>{seed=n*7919+13;for(let i=0;i<5;i++)R();};
 const make=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return [c,c.getContext("2d")];};
 // a brush stroke: many dry hairs next to each other along a line p(t)
 function brush(g,p,width,color,{n=26,dry=.35,a=.8,steps=90}={}){
  g.save();g.strokeStyle=color;g.lineCap="round";
  for(let i=0;i<n;i++){const off=(i/(n-1)-.5),edge=1-Math.abs(off)*1.1,s=R()*.05*(1-edge),e=1-R()*dry*(1.2-edge),hop=R()*9;g.lineWidth=width(.5)/n*2.1*(.6+R()*.8);g.globalAlpha=a*(.45+.55*R());g.beginPath();let on=false;
   for(let k=0;k<=steps;k++){const t=k/steps;if(t<s||t>e||t>.72&&Math.sin(k*.9+hop)>1.55-t+edge*.4){on=false;continue;}const q=p(t),r=p(Math.min(1,t+.004)),b=p(Math.max(0,t-.004)),l=Math.hypot(r[0]-b[0],r[1]-b[1])||1,w=width(t)*off,x=q[0]-(r[1]-b[1])/l*w,y=q[1]+(r[0]-b[0])/l*w;on?g.lineTo(x,y):g.moveTo(x,y);on=true;}g.stroke();}
  g.restore();
 }
 const ring=(r,a0=-1.9,a1=T-1.75)=>t=>[160+Math.cos(a0+(a1-a0)*t)*r,160+Math.sin(a0+(a1-a0)*t)*r],swell=w=>t=>w*(.35+.65*Math.sin(Math.PI*Math.min(1,.18+t*.9)));
 const at=(a,r,f,g)=>{g.save();g.translate(160+Math.cos(a)*r,160+Math.sin(a)*r);g.rotate(a);f();g.restore();};
 function leaf(g,x,y,l,a,c,al=.9){g.save();g.translate(x,y);g.rotate(a);g.globalAlpha=al;g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(l*.25,-l*.15,l*.6,-l*.12,l,0);g.bezierCurveTo(l*.6,l*.07,l*.25,l*.1,0,0);g.fill();g.globalAlpha=al*.35;g.strokeStyle="#fff";g.lineWidth=.8;g.beginPath();g.moveTo(l*.08,0);g.lineTo(l*.85,-l*.01);g.stroke();g.restore();}
 function plum(g,x,y,s,c="#c8402f"){g.save();g.translate(x,y);g.rotate(R()*T);for(let i=0;i<5;i++){g.save();g.rotate(i*T/5);const f=g.createRadialGradient(s*.5,0,s*.06,s*.55,0,s*.6);f.addColorStop(0,"#f6c9bd");f.addColorStop(.55,c);f.addColorStop(1,"#8f2318");g.fillStyle=f;g.globalAlpha=.94;g.beginPath();g.ellipse(s*.55,0,s*.5,s*.42,0,0,T);g.fill();g.restore();}
  g.strokeStyle="#5b1710";g.lineWidth=s*.06;for(let i=0;i<9;i++){const a=i*T/9;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*s*.42,Math.sin(a)*s*.42);g.stroke();g.fillStyle="#f2d79a";g.beginPath();g.arc(Math.cos(a)*s*.44,Math.sin(a)*s*.44,s*.07,0,T);g.fill();}g.restore();}
 function cloud(g,x,y,s,c,flip=1){g.save();g.translate(x,y);g.scale(flip*s,s);g.fillStyle="#f3efe2";g.strokeStyle=c;g.lineWidth=3.4;g.lineCap="round";g.lineJoin="round";g.beginPath();g.moveTo(-46,14);g.bezierCurveTo(-58,2,-44,-12,-32,-6);g.bezierCurveTo(-30,-26,-4,-30,2,-13);g.bezierCurveTo(14,-24,34,-12,28,2);g.bezierCurveTo(44,0,52,14,38,18);g.bezierCurveTo(16,24,-26,24,-46,14);g.fill();g.stroke();
  g.lineWidth=2.4;for(const [cx,cy,r] of [[-14,-8,9],[14,0,7.5],[-32,6,5.5]]){g.beginPath();for(let k=0;k<=26;k++){const a=k/26*T*1.35+2.6,q=r*(1-k/34);g.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q);}g.stroke();}g.restore();}
 function wave(g,s){ // a curling crest, foot at the origin, height s
  g.save();g.scale(s/60,s/60);const f=g.createLinearGradient(0,-60,0,6);f.addColorStop(0,"#6f98a0");f.addColorStop(1,"#22485a");g.fillStyle=f;g.strokeStyle="#16303c";g.lineWidth=2.4;g.lineJoin="round";g.beginPath();g.moveTo(-46,6);g.bezierCurveTo(-34,-14,-22,-52,8,-58);g.bezierCurveTo(34,-60,40,-36,24,-30);g.bezierCurveTo(26,-42,8,-42,8,-24);g.bezierCurveTo(8,-8,24,2,46,6);g.closePath();g.fill();g.stroke();
  g.strokeStyle="#f7f3e6";g.lineCap="round";g.lineWidth=2.6;for(let k=0;k<4;k++){g.globalAlpha=.85-k*.15;g.beginPath();g.moveTo(-34+k*9,2);g.bezierCurveTo(-24+k*8,-16,-14+k*6,-42+k*5,10,-50+k*6);g.stroke();}g.globalAlpha=1;g.fillStyle="#fbf8ee";for(const [x,y,r] of [[27,-31,5],[20,-27,3.6],[34,-38,3.8],[33,-24,2.6],[14,-32,2.4]]){g.beginPath();g.arc(x,y,r,0,T);g.fill();}g.restore();}
 const pic=(g,n,x,y,w,h)=>g.drawImage(im[n],x,y,w,h),whole=(g,n,sx,sy,sw,x,y,w)=>g.drawImage(im[n],sx,sy,sw,sw,x,y,w,w);
 const bamboo=(g,r,a0,a1,dir)=>{const p=t=>[160+Math.cos(a0+(a1-a0)*t)*r,160+Math.sin(a0+(a1-a0)*t)*r];brush(g,p,t=>13-t*4,"#48695a",{dry:.05,a:.95,n:22});for(let k=0;k<=5;k++){const q=p(k/5.2);g.save();g.translate(...q);g.rotate(a0+(a1-a0)*k/5.2);g.fillStyle="#223a31";g.globalAlpha=.85;g.fillRect(-7,-1.6,14,3.2);g.restore();}
  for(let k=1;k<=6;k++){const t=k/6.3,q=p(t),a=a0+(a1-a0)*t+dir*1.25;for(let j=0;j<4;j++)leaf(g,...q,30+R()*16,a+(j-1.4)*.42+(k%2?.5:-.9)*dir,["#2f4f43","#4c7266","#6d9181","#223a31"][j]);}};

 /* ----- learner pictures ----- */
 const S=240,[av,A]=make(S*6,S*2);
 const back=(g,c0,c1)=>{const f=g.createLinearGradient(0,0,0,S);f.addColorStop(0,c0);f.addColorStop(1,c1);g.fillStyle=f;g.fillRect(0,0,S,S);};
 const fish=(g,k)=>{back(g,"#b9cbc3","#6f918b");g.strokeStyle="#f6f3e8";g.globalAlpha=.5;for(let i=0;i<16;i++){g.lineWidth=1+R()*2;const y=R()*S,x=R()*S;g.beginPath();g.moveTo(x-40,y);g.quadraticCurveTo(x,y-9,x+40,y);g.stroke();}g.globalAlpha=1;g.save();g.translate(0,8);koi(g,116,116,236,.9+k,{...SKIN[k],rate:4,tilt:-.62,bend:.7,leap:0});g.restore();};
 const cells=[
  g=>{back(g,"#f7e9d6","#dfe6de");g.fillStyle="#cf4531";g.globalAlpha=.9;g.beginPath();g.arc(150,92,62,0,T);g.fill();g.globalAlpha=1;pic(g,"hz-hac-bay",8,38,232,176);},
  g=>{back(g,"#fbf5e6","#ecdfc6");pic(g,"hsk-hac-bay",2,12,238,213);},
  g=>{back(g,"#f3ead6","#cbd8cc");brush(g,t=>[-10+260*t,206-34*t+10*Math.sin(t*5)],t=>11-5*t,"#3a3330",{dry:.02,a:1});for(const [x,y,s] of [[48,176,17],[204,150,19],[226,190,13]])plum(g,x,y,s);g.drawImage(im["hz-se"],0,0,60,56,44,54,150,140);},
  g=>fish(g,0),g=>fish(g,1),
  g=>{back(g,"#0f1720","#3b2630");for(const [x,y,s,a] of [[14,40,.24,.7],[168,18,.2,.6],[52,10,.5,1]]){g.globalAlpha=a;pic(g,"hz-den",x,y,400*s*(s>.4?.72:1),460*s);}g.globalAlpha=1;},
  g=>{back(g,"#f1e4cf","#a9bfb8");g.fillStyle="#d2553c";g.beginPath();g.arc(120,62,38,0,T);g.fill();pic(g,"hz-cong",6,40,228,192);},
  g=>whole(g,"ink-bamboo",60,120,430,0,0,S),g=>whole(g,"view-moon",650,60,420,0,0,S),g=>whole(g,"view-maples",620,150,440,0,0,S),g=>whole(g,"view-dusk",420,0,330,0,0,S),g=>whole(g,"view-garden",560,250,440,0,0,S)];
 cells.forEach((f,i)=>{reset(i+3);A.save();A.translate(i%6*S,Math.floor(i/6)*S);A.beginPath();A.rect(0,0,S,S);A.clip();f(A);A.restore();});

 /* ----- picture frames: 320 px cells, the picture fills a circle of radius 104 ----- */
 const F=320,[kh,K]=make(F*5,F*2);
 const frames=[
  g=>{brush(g,ring(116),swell(22),INK,{n:34,dry:.3});brush(g,ring(122,-1.2,T-2.4),swell(6),INK,{n:6,a:.5});},
  g=>{brush(g,ring(117),swell(26),RED,{n:36,dry:.25,a:.95});brush(g,ring(106,.4,T-.6),swell(4),"#7d1b12",{n:4,a:.5});},
  g=>{brush(g,ring(110),()=>5,"#dfe7dc",{n:8,dry:0,a:.9});bamboo(g,117,1.75,4.35,1);bamboo(g,117,1.39,-1.2,-1);},
  g=>{brush(g,ring(113),()=>7,"#4a3a34",{n:10,dry:.02,a:.9});brush(g,t=>ring(118,1.2,5.2)(t),t=>15-9*t,"#3b2d28",{n:22,dry:.05,a:1});
   for(let i=0;i<15;i++){const a=1.35+i*.27+R()*.12,r=112+R()*22;brush(g,t=>[160+Math.cos(a+t*.13)*(116+t*(r-104)),160+Math.sin(a+t*.13)*(116+t*(r-104))],()=>3,"#3b2d28",{n:4,dry:0,a:1});plum(g,160+Math.cos(a+.13)*r,160+Math.sin(a+.13)*r,i%3?11+R()*4:16);}
   for(let i=0;i<9;i++){const a=5.2+R()*2,r=112+R()*26;g.fillStyle="#c8402f";g.beginPath();g.ellipse(160+Math.cos(a)*r,160+Math.sin(a)*r,4.5,3,R()*3,0,T);g.fill();}},
  g=>{brush(g,ring(112),()=>9,"#7fa294",{n:14,dry:.02,a:.9});for(const [a,s,f] of [[2.6,1,1],[3.3,.66,1],[.5,.94,-1],[-.2,.62,-1],[1.57,.86,1],[-1.75,.56,1]])cloud(g,160+Math.cos(a)*119,160+Math.sin(a)*119,s,"#3f6a5d",f);},
  g=>{brush(g,ring(111),()=>8,"#2c5566",{n:14,dry:.02,a:.95});for(let i=0;i<13;i++){const a=i*T/13+.12;at(a,109,()=>{g.rotate(Math.PI/2);wave(g,i%2?30:40);},g);}},
  g=>{brush(g,ring(114),()=>13,"#5c2a1c",{n:20,dry:.02,a:1});brush(g,ring(112),()=>3,"#e6a05a",{n:4,dry:0,a:.7});for(const [a,s] of [[.42,.24],[Math.PI-.42,.24],[1.05,.19],[Math.PI-1.05,.19],[Math.PI/2,.2]]){const x=160+Math.cos(a)*118,y=160+Math.sin(a)*116;pic(g,"hz-den",x-200*s,y-(a===Math.PI/2?190:150)*s,400*s,460*s);}
   for(const a of [-Math.PI/2-.55,-Math.PI/2,-Math.PI/2+.55])cloud(g,160+Math.cos(a)*120,160+Math.sin(a)*120,.5,"#8a3b24",a<-1.6?1:-1);},
  g=>{brush(g,ring(110),()=>8,"#5f827f",{n:14,dry:.02,a:.95});for(let i=0;i<22;i++){const a=R()*T;brush(g,ring(116+R()*24,a,a+.35),()=>2.4,"#7fa29b",{n:3,a:.7});}
   for(const k of [0,1])at(k*Math.PI-.5,121,()=>{g.rotate(Math.PI/2);koi(g,0,0,186,1.1+k*2,{...SKIN[k],rate:4,tilt:0,bend:1.9,leap:0});},g);},
  g=>{brush(g,ring(112),()=>13,INK,{n:22,dry:.03,a:.95});brush(g,ring(107),()=>3,"#c8352a",{n:4,dry:0,a:.9});
   for(const [x,y,f,a,w] of [[232,66,1,-.5,152],[86,252,-1,-.35,140]]){g.save();g.translate(x,y);g.scale(f,1);g.rotate(a);pic(g,"hz-hac-bay",-w/2,-w*.4,w,w*.757);g.restore();}},
  g=>{brush(g,ring(112),()=>13,"#8f2318",{n:20,dry:.02,a:1});brush(g,ring(106),()=>3,"#f0b77c",{n:4,dry:0,a:.75});for(let i=-3;i<=3;i++){at(Math.PI/2+i*.33,112,()=>{g.rotate(-Math.PI/2+Math.PI);g.scale(i<0?-1:1,1);wave(g,38-Math.abs(i)*3);},g);}
   g.drawImage(im["hz-cong"],0,60,760,250,58,2,204,67);at(2.75,122,()=>{g.rotate(Math.PI/2);koi(g,0,0,92,1,{...SKIN[0],rate:4,tilt:0,bend:1,leap:0});},g);at(.38,122,()=>{g.rotate(-Math.PI/2);koi(g,0,0,92,2,{...SKIN[1],rate:4,tilt:0,bend:-1,leap:0});},g);}];
 frames.forEach((f,i)=>{reset(i+31);K.save();K.translate(i%5*F,Math.floor(i/5)*F);K.beginPath();K.rect(0,0,F,F);K.clip();f(K);K.restore();});

 /* ----- corners of the speech frames, 160 px, for the top right ----- */
 const C=160,[go,G]=make(C*6,C);
 const corners=[
  g=>{brush(g,t=>[156,14].map((v,k)=>k?v+40*t:v-96*t),t=>6-4*t,"#48695a",{n:10,dry:.02,a:1});for(const [x,y,a,l] of [[140,22,2.2,58],[128,26,2.8,62],[106,36,2.4,52],[92,42,3.1,56],[120,28,3.4,46],[78,48,2.6,44]])leaf(g,x,y,l,a,x%4?"#2f4f43":"#5d8374");},
  g=>{brush(g,t=>[160-120*t,18+30*t+14*Math.sin(t*4)],t=>8-6*t,"#3b2d28",{n:12,dry:.02,a:1});for(const [x,y,s] of [[128,34,19],[96,48,22],[62,46,15],[148,16,14],[44,60,9]])plum(g,x,y,s);},
  g=>{g.translate(84,112);wave(g,70);g.translate(48,8);wave(g,44);g.translate(-104,4);wave(g,34);},
  g=>{pic(g,"hz-den",62,6,96,110);pic(g,"hz-den",16,34,62,72);},
  g=>{cloud(g,98,54,1.05,"#3f6a5d",-1);cloud(g,48,92,.6,"#3f6a5d",1);},
  g=>pic(g,"hz-hac-bay",4,14,152,115)];
 corners.forEach((f,i)=>{reset(i+71);G.save();G.translate(i*C,0);G.beginPath();G.rect(0,0,C,C);G.clip();f(G);G.restore();});
 return {"hz-av":av.toDataURL("image/webp",.92),"hz-khung":kh.toDataURL("image/webp",.92),"hz-goc":go.toDataURL("image/webp",.92)};
}
(async()=>{const b=await chromium.launch(),p=await b.newPage(),out=await p.evaluate(draw,{pics,KOI});
 for(const [n,u] of Object.entries(out))fs.writeFileSync(path.join(root,n+".webp"),Buffer.from(u.split(",")[1],"base64"));await b.close();})();
