/* HSK HeZi living paintings: cranes over the home painting, bamboo and sparrows in the sidebar.
   Decoration only. Without WebGL, with reduced motion or after any failure the still paintings stay as they are. */
(function(){
"use strict";
var PI=Math.PI,sin=Math.sin,cos=Math.cos,clamp=function(v,a,b){return v<a?a:v>b?b:v;},mix=function(a,b,t){return a+(b-a)*t;},
 smooth=function(a,b,v){v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v);};
var AT={"w":720,"h":608,"r":{"wing":[8,8,319,344,60,80,0.42],"fold":[341,8,181,206,330,640,0.42],"body":[8,366,277,158,350,630,0.42],"tarsus":[299,366,88,90,730,1145,0.42],"thigh":[401,366,59,86,640,880,0.42],"head":[474,366,128,84,895,440,0.42],"tibia":[616,366,36,69,715,1040,0.42],"neck":[8,538,256,64,0,0,0.5],"foot":[278,538,84,63,870,1310,0.42],"dot":[376,538,40,40,0,0,1],"line":[430,538,8,34,0,0,1]}};
var SPAN=808;

/* ---------- small WebGL layer: one textured-triangle batch and one painted background ---------- */
var VS="attribute vec2 p,t;attribute vec4 c;attribute vec2 k;uniform vec2 r;varying vec2 u;varying vec4 q;varying vec2 w;void main(){u=t;q=c;w=k;gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0.,1.);}";
var FS="precision mediump float;uniform sampler2D s;varying vec2 u;varying vec4 q;varying vec2 w;void main(){vec4 c=texture2D(s,u);gl_FragColor=vec4(mix(c.rgb*w.y,q.rgb*c.a,q.a),c.a)*w.x;}";
function program(gl,v,f){
 var p=gl.createProgram();[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(function(x){var s=gl.createShader(x[0]);gl.shaderSource(s,x[1]);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));gl.attachShader(p,s);});
 gl.linkProgram(p);return p;
}
function image(src){ // decoded away from the main thread, so the page does not stutter when a painting arrives
 var i=new Image();i.src=src;return i.decode().then(function(){return window.createImageBitmap?createImageBitmap(i,{premultiplyAlpha:"premultiply"}).catch(function(){return i;}):i;});
}
function texture(gl,img,mip){
 var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(mip)gl.generateMipmap(gl.TEXTURE_2D);
 var af=mip&&gl.getExtension("EXT_texture_filter_anisotropic");if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); // wings seen at a slant stay crisp
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);return t;
}
function Batch(gl){
 var pr=program(gl,VS,FS),buf=gl.createBuffer(),d=new Float32Array(10*24000),n=0,loc=["p","t","c","k"].map(function(a){return gl.getAttribLocation(pr,a);}),res=gl.getUniformLocation(pr,"r");
 this.v=function(x,y,s,t,o){if(n+10>d.length)return;d[n++]=x;d[n++]=y;d[n++]=s;d[n++]=t;d[n++]=o.r;d[n++]=o.g;d[n++]=o.b;d[n++]=o.m;d[n++]=o.a;d[n++]=o.s;};
 // a grid of [x,y,s,t] rows and columns
 this.grid=function(g,cols,o){for(var i=0;i+cols<g.length;i++){if((i+1)%cols===0)continue;var a=g[i],b=g[i+1],c=g[i+cols],e=g[i+cols+1];this.v(a[0],a[1],a[2],a[3],o);this.v(b[0],b[1],b[2],b[3],o);this.v(c[0],c[1],c[2],c[3],o);this.v(c[0],c[1],c[2],c[3],o);this.v(b[0],b[1],b[2],b[3],o);this.v(e[0],e[1],e[2],e[3],o);}};
 this.flush=function(tex,w,h){
  if(!n)return;gl.useProgram(pr);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform2f(res,w,h);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,d.subarray(0,n),gl.DYNAMIC_DRAW);
  [2,2,4,2].reduce(function(off,size,i){gl.enableVertexAttribArray(loc[i]);gl.vertexAttribPointer(loc[i],size,gl.FLOAT,false,40,off);return off+size*4;},0);
  gl.drawArrays(gl.TRIANGLES,0,n/10);n=0;
 };
}
function ink(o){o=o||{};return {r:o.r||0,g:o.g||0,b:o.b||0,m:o.m||0,a:o.a==null?1:o.a,s:o.s==null?1:o.s};}
function uv(part,X,Y){var r=AT.r[part];return [(r[0]+(X-r[4])*r[6])/AT.w,(r[1]+(Y-r[5])*r[6])/AT.h];}

/* ---------- the crane: painted parts on a small skeleton ----------
   Parts keep the coordinates of the original drawing. The body lies in the plane (forward, up); the wings are real
   surfaces in 3D that swing about the body axis, so every wing position is seen in correct perspective. */
var O=[700,800],REST=-24*PI/180;               // the drawn body climbs 24 degrees
var SH=[772,672],HIP=[716,915],NECK=[925,742]; // shoulder, hip, base of the neck
// two-bone leg: length of thigh+tibia and of the lower leg, in drawing units
var L1=325,L2=300;
var FLY={pitch:.24,flap:1,lift:.20,hand:0,fold:0,nx:388,ny:150,nb:.10,ne:.44,head:-.05,leg:1,squash:.8,dang:0,sink:0,nw:.76},
 STAND={pitch:.36,flap:0,lift:.1,hand:0,fold:1,nx:120,ny:352,nb:.5,ne:1.45,head:-.08,leg:0,squash:1,dang:1.4,sink:0,nw:1};
function pose(a,b,t){
 var o={};for(var k in a)o[k]=mix(a[k],b[k],t);
 // the head swings round on an arc; a straight line would squash the neck halfway
 var ga=Math.atan2(a.ny,a.nx),gb=Math.atan2(b.ny,b.nx),g=mix(ga,gb,t),l=mix(Math.hypot(a.nx,a.ny),Math.hypot(b.nx,b.ny),t)+60*Math.abs(gb-ga)*t*(1-t);o.nx=l*cos(g);o.ny=l*sin(g);return o;
}

/* c.free: the crane may turn through the view facing us (yaw up to a quarter turn), so depth shortens legs and body as well.
   c: x,y centre in px; k px per drawing unit; dir 1 right, -1 left; yaw, elev, roll; ph wing phase; amp; p pose; feet [[x,y],[x,y]] on the ground; tone */
function drawCrane(B,c){
 var p=c.p,k=c.k,dir=c.dir,yaw=c.yaw,el=c.elev,cy=cos(yaw),sy=sin(yaw),ce=cos(el),se=sin(el),ro=c.roll||0,cr=cos(ro),sr=sin(ro),tone=c.tone||ink(),
  far=ink(tone);far.s*=.9;
 var pitch=p.pitch+(c.pitch||0),cp=cos(pitch),sp=sin(pitch),cR=cos(REST),sR=sin(REST);
 // world (forward, up, side) to screen
 function put(f,u,s,thick){return [c.x+dir*k*(f*(thick?Math.max(cy,thick):cy)-s*sy),c.y-k*(u*ce-(f*sy+s*cy)*se)];}
 var turn=c.free?Math.min(1,cy/.92):1;
 // raised wings open towards the viewer like a V, lowered wings close in under the body
 var wy=yaw+turn*mix(.34,mix(-.22,.34,.5+.5*cos(c.ph-.35)),c.amp*Math.min(1,p.flap))*(1-p.fold),wc=cos(wy),ws=sin(wy),we=el+.06,wu=cos(we),wv=sin(we);
 function putWing(f,u,s,r0){var q=put(r0[0],r0[1],r0[2]);f-=r0[0];u-=r0[1];s-=r0[2];return [q[0]+dir*k*(f*wc-s*ws),q[1]-k*(u*wu-(f*ws+s*wc)*wv)];}
 // body frame (forward, up, side) to world, with pitch and roll
 function body(f,u,s){var u2=u*cr-s*sr,s2=u*sr+s*cr;return [f*cp-u2*sp,f*sp+u2*cp,s2];}
 // drawing coordinates to body frame
 function local(X,Y){var x=X-O[0],y=-(Y-O[1]),v=x*sR+y*cR;return [x*cR-y*sR,v*(v>0?2*p.squash-1:p.squash)];} // in flight the back is flatter than the belly
 function piece(name,map,cols,rows,o,b){
  var r=AT.r[name],x0=r[4],y0=r[5],w=r[2]/r[6],h=r[3]/r[6],g=[];
  for(var j=0;j<=rows;j++)for(var i=0;i<=cols;i++){var X=x0+w*i/cols,Y=y0+h*j/rows,q=map(X,Y),t=uv(name,X,Y);g.push([q[0],q[1],t[0],t[1]]);}
  B.grid(g,cols+1,o);
 }
 function onBody(X,Y){var l=local(X,Y),b=body(l[0],l[1],0);return put(b[0],b[1],b[2],c.free?.42:0);}
 function wing(side,o){
  var l=local(SH[0],SH[1]),o2=ink(o);o2.s*=1-.10*Math.max(0,sin(p.lift+c.amp*p.flap*cos(c.ph)))*(side>0?1:.4);
  var root=[l[0]-10,l[1]-6-46*(1-p.fold),side*34],r0=body(root[0],root[1],root[2]);
  wingMesh(B,function(f,u,s){var b=body(f,u,s);return putWing(b[0],b[1],b[2],r0);},root,side,{ph:c.ph,amp:c.amp*p.flap,lift:p.lift,hand:p.hand,fold:p.fold,set:.34,px:k,len:SPAN*1.16},AT.r.wing,AT,o2);
 }
 // a bone piece: drawing points a,b go to screen points A,Bb
 function bone(name,a,b,A,E,wide,o,rot){
  var dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),ex=E[0]-A[0],ey=E[1]-A[1],LL=Math.hypot(ex,ey)||1,W=wide*k;
  piece(name,function(X,Y){var u=((X-a[0])*dx+(Y-a[1])*dy)/L,v=((X-a[0])*-dy+(Y-a[1])*dx)/L;v*=dir;return [A[0]+ex/LL*u*LL/L-ey/LL*v*W,A[1]+ey/LL*u*LL/L+ex/LL*v*W];},1,1,o);
 }
 function leg(side,i,o){
  var h=local(HIP[0],HIP[1]),w=body(h[0],h[1],side*16),H=put(w[0],w[1],w[2]),g=1-p.leg,foot,ank,toe;
  // both leg bones as angles from straight down, forward positive; flying, they trail behind the tail
  var f1=pitch-PI/2+.06+.07*i+p.dang*(1+.12*i),f2=pitch-PI/2+.01+.05*i+p.dang*(1.25-.1*i);
  if(g>0&&c.feet){
   // the foot stays on its spot; once that spot is out of reach the straight leg keeps pointing back at it
   var F=c.feet[i],dx=(F[0]-H[0])*dir,dy=F[1]-H[1],D=clamp(Math.hypot(dx,dy),1,k*(L1+L2)*.998),a=Math.atan2(dy,dx),q=a+Math.acos(clamp((k*k*(L1*L1-L2*L2)+D*D)/(2*D*k*L1),-1,1));
   f1=mix(f1,PI/2-q,g);f2=mix(f2,Math.atan2(cos(a)*D-cos(q)*k*L1,sin(a)*D-sin(q)*k*L1),g);
  }
  var A1=[H[0]+dir*turn*k*L1*sin(f1),H[1]+k*L1*cos(f1)],F1=[A1[0]+dir*turn*k*L2*sin(f2),A1[1]+k*L2*cos(f2)];
  ank=A1;foot=F1;
  var K=[mix(H[0],ank[0],.56),mix(H[1],ank[1],.56)];
  var ft=mix(f2-.15,PI/2+.05,smooth(.55,1,g));toe=[foot[0]+dir*turn*k*150*sin(ft),foot[1]+k*150*cos(ft)]; // toes turn through straight down, never up
  bone("foot",[902,1334],[1040,1412],foot,toe,.95,o);
  bone("tarsus",[768,1176],[902,1338],ank,foot,.95,o);
  bone("tibia",[741,1062],[766,1172],K,ank,1.05,o);
  bone("thigh",[712,900],[742,1066],H,[mix(H[0],ank[0],.6),mix(H[1],ank[1],.6)],1,o);
 }
 function neck(o){
  var a=local(NECK[0],NECK[1]),w=body(a[0]-26,a[1]+100*(1-p.nw),0),e=(c.pitch||0)*.8,x0=w[0],y0=w[1],x3=x0+p.nx*cos(e)-p.ny*sin(e),y3=y0+p.nx*sin(e)+p.ny*cos(e),b0=p.nb+e,b1=p.ne+e,LEN=455,D=Math.hypot(p.nx,p.ny),m,lo=.5*D,hi=2.6*D,pts,i,j;
  function curve(m){var q=[],px=x0,py=y0,L=0;for(var i=0;i<=22;i++){var t=i/22,u=1-t,h0=u*u*(1+2*t),h1=t*u*u,h2=t*t*(3-2*t),h3=-t*t*u,x=h0*x0+h1*m*cos(b0)+h2*x3+h3*m*cos(b1),y=h0*y0+h1*m*sin(b0)+h2*y3+h3*m*sin(b1);L+=Math.hypot(x-px,y-py);px=x;py=y;q.push([x,y]);}q.L=L;return q;}
  for(i=0;i<9;i++){m=(lo+hi)/2;pts=curve(m);if(pts.L<LEN)lo=m;else hi=m;}
  var g=[],r=AT.r.neck;
  for(i=0;i<=22;i++){
   var A=pts[Math.max(0,i-1)],E=pts[Math.min(22,i+1)],dx=E[0]-A[0],dy=E[1]-A[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,ww=60*mix(p.nw,1,smooth(0,14,i));
   for(j=0;j<=1;j++){var v=j?-ww:ww,z=put(pts[i][0]+nx*v,pts[i][1]+ny*v,0);g.push([z[0],z[1],(r[0]+.5+(r[2]-1)*i/22)/AT.w,(r[1]+r[3]*j)/AT.h]);}
  }
  B.grid(g,2,o);
  // head: turns about the back of the skull; the drawn beak points 21 degrees down
  var hx=x3,hy=y3,ha=p.head+.37+e*.5,ch=cos(ha),sh=sin(ha),n=cos(b1),m2=sin(b1);
  piece("head",function(X,Y){var x=X-948,y=-(Y-509);var a=put(hx+x*ch-y*sh,hy+x*sh+y*ch,0);if(c.free&&cy<.5)a[0]+=dir*k*(x*ch-y*sh)*(.5-cy);return a;},1,1,o);
  return put(hx+(1184-948)*ch+(562-509)*sh,hy+(1184-948)*sh-(562-509)*ch,0);
 }
 wing(-1,far);leg(-1,1,far);
 var tip=neck(tone);
 piece("body",onBody,5,3,tone);
 leg(1,0,tone);
 if(p.fold>.7){var fo=ink(tone);fo.a*=smooth(.70,.82,p.fold);piece("fold",function(X,Y){var l=local(X,Y),b=body(l[0],l[1],0);return put(b[0],b[1],0);},2,2,fo);}
 wing(1,tone);
 return tip;
}
/* one wing as a surface: s along the arm, chord backwards; the hand trails the arm by a quarter beat */
function wingMesh(B,to,pos,side,w,r,at,o){
 var fold=w.fold||0;if(fold>.985)return;
 var ph=w.ph,A=w.amp,up=Math.max(0,-sin(ph)),live=1-fold,arm=w.lift+A*(.08+.70*cos(ph))*live+fold*.06,hand=(A*.55*sin(ph)+(w.hand||0))*live,flex=A*.5*up*live,
  twist=-A*.34*sin(ph)-.10,g=[],N=16,M=6,len=w.len*(1-.12*up*A)*(1-.72*fold),k=w.len/(SPAN*1.16),x0=r[0]-6,x1=r[0]+r[2]+6,y0=r[1]-6,y1=r[1]+r[3]+6;
 o.a*=1-smooth(.80,.97,fold);
 for(var i=0;i<=N;i++){
  var s=i/N,q=smooth(.18,.85,s),fl=arm+hand*q,sw=-.12*(1-q)+(.10+flex)*q+fold*1.42,cf=cos(fl),sf=sin(fl),cs=cos(sw),ss=sin(sw),th=twist*(.25+.75*s)-(w.set||0)*(1-s)*(1-s)*live,ct=cos(th),st=sin(th),
   span=[-ss,cs*sf-.42*fold*fold,side*cs*cf],chord=[-cs*ct,-ss*sf*ct+cf*st,-side*ss*cf*ct-side*sf*st];
  if(i)pos=[pos[0]+span[0]*len/N,pos[1]+span[1]*len/N,pos[2]+span[2]*len/N];
  // seen edge-on a real wing is a bare line; here the feathers roll over quickly instead of thinning out
  var add=[0,0];
  if(w.px){
   var o0=to(pos[0],pos[1],pos[2]),d1=to(pos[0]+span[0],pos[1]+span[1],pos[2]+span[2]),q1=to(pos[0]+chord[0],pos[1]+chord[1],pos[2]+chord[2]),dx=d1[0]-o0[0],dy=d1[1]-o0[1],dl=Math.hypot(dx,dy)||1e-6,
    face=(dx*(q1[1]-o0[1])-dy*(q1[0]-o0[0]))/dl/w.px,more=(face*Math.sqrt((face*face+.15)/(face*face+.075))-face)*smooth(.10,.45,dl/w.px)*live*w.px*k;
   add=[-dy/dl*more,dx/dl*more];
  }
  for(var j=0;j<=M;j++){
   var cc=mix(-.24,.50,j/M)*SPAN,ds=(s*1.12-.06)*SPAN,X=768-.823*ds-.569*cc,Y=664-.569*ds+.823*cc,z=to(pos[0]+chord[0]*cc*k,pos[1]+chord[1]*cc*k,pos[2]+chord[2]*cc*k);
   g.push([z[0]+add[0]*cc,z[1]+add[1]*cc,clamp(r[0]+(X-r[4])*r[6],x0,x1)/at.w,clamp(r[1]+(Y-r[5])*r[6],y0,y1)/at.h]);
  }
 }
 B.grid(g,M+1,o);
}

/* ---------- painted backgrounds: river, waterfalls, mist and leaves move inside the original painting ----------
   White paper turns into transparency, so the page's own paper texture shows through as before. */
var BG="precision highp float;uniform sampler2D s,m;uniform float t,z,g;uniform vec2 f;uniform int q;varying vec2 u;"
+"float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.35);return fract(p.x*p.y);}"
+"float n(vec2 p){vec2 i=floor(p),e=fract(p);e=e*e*(3.-2.*e);return mix(mix(h(i),h(i+vec2(1,0)),e.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),e.x),e.y);}"
+"float cloud(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}"
+"void main(){vec2 p=u;vec3 c;if(q==0){vec3 k=texture2D(m,p).rgb;"
+"p+=k.b*vec2(sin(t*1.15+u.x*16.+u.y*9.)*.0018+sin(t*2.3+u.x*41.-u.y*23.)*.0007,sin(t*1.4+u.x*22.)*.0009);"
+"p+=k.r*vec2(sin(u.y*330.+t*1.9)*.0016+sin(u.y*150.-t*1.1)*.0013,sin(u.x*70.+u.y*120.+t*1.5)*.0016);"
+"c=texture2D(s,p).rgb;"
+"if(k.g>.02){float a=fract(t*.42),b=fract(a+.5);vec3 x=texture2D(s,p-vec2(0,.05*(a-.5)*k.g)).rgb,y=texture2D(s,p-vec2(0,.05*(b-.5)*k.g)).rgb;vec3 w=mix(y,x,1.-abs(2.*a-1.));float l=n(vec2(u.x*260.,u.y*26.-t*3.4));w+=smoothstep(.45,.95,l)*.30-smoothstep(.55,.1,l)*.10;c=mix(c,clamp(w,0.,1.),smoothstep(.02,.5,k.g));}"
+"if(k.r>.002){float sp=n(vec2(u.x*150.+sin(t*.6)*2.,u.y*420.+t*1.2))*n(vec2(u.x*60.-t*.9,u.y*230.));c=mix(c,vec3(1.,.985,.94),k.r*smoothstep(.34,.62,sp)*.85);}"
+"float fog=smoothstep(.50,.74,u.y)*(1.-smoothstep(.80,.97,u.y))+.35*smoothstep(.30,.42,u.y)*(1.-smoothstep(.45,.6,u.y));if(fog>.002)c=mix(c,vec3(1.),fog*smoothstep(.42,.80,cloud(vec2(u.x*5.-t*.045,u.y*7.+t*.012)))*.62);"
+"}else if(q==1){float e=1.-u.y,a=u.y<.5?.773-1.33*(.5-u.y)*(.5-u.y):.773-.12*(u.y-.5),d=smoothstep(.03,.30,abs(u.x-a));"
+"vec2 o=vec2(e*e*(6.5*g*sin(t*.9)+2.*sin(t*1.9+e*2.5)+3.*(g-.5))+d*(.4+.6*g)*(2.*sin(t*2.3+9.*u.x+30.*u.y)+1.2*sin(t*3.7+17.*u.x-40.*u.y)),d*(.4+.6*g)*(2.4*sin(t*1.9+8.*u.x+26.*u.y)+sin(t*4.1+15.*u.x+44.*u.y)));"
+"c=texture2D(s,p-o/vec2(120.,570.)).rgb;"
+"}else{c=mix(texture2D(s,p).rgb,vec3(1.),smoothstep(.40,.80,cloud(vec2(u.x*2.4-t*.05,u.y*3.)))*.6);}"
+"float w=min(c.r,min(c.g,c.b));gl_FragColor=vec4(c-w,1.-w)*z*(f.y>f.x?smoothstep(f.x,f.y,u.x):1.);}";
var BV="attribute vec2 p;uniform vec4 b;varying vec2 u;void main(){u=p;vec2 q=b.xy+p*b.zw;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0.,1.);}";
function Painter(gl){
 var pr=program(gl,BV,BG),buf=gl.createBuffer(),U={},a=gl.getAttribLocation(pr,"p");"s m t z g f q b".split(" ").forEach(function(k){U[k]=gl.getUniformLocation(pr,k);});
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,0,1,1,0,1,1]),gl.STATIC_DRAW);
 // box in px; mode 0 landscape, 1 bamboo, 2 hills
 this.draw=function(tex,mask,mode,x,y,w,h,W,H,t,gust,fade){
  gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,mask||tex);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.uniform1i(U.s,0);gl.uniform1i(U.m,1);gl.uniform1f(U.t,t);gl.uniform1f(U.z,1);gl.uniform1f(U.g,gust||0);gl.uniform2f(U.f,fade?fade[0]:0,fade?fade[1]:0);gl.uniform1i(U.q,mode);gl.uniform4f(U.b,x/W,y/H,w/W,h/H);gl.drawArrays(gl.TRIANGLES,0,6);
 };
}

/* ---------- time lines ---------- */
// smooth curve through [t, ...values]; the speed never jumps at a key
function track(k,t){
 var n=k.length-1,i=0;if(t<=k[0][0])return k[0].slice(1);if(t>=k[n][0])return k[n].slice(1);
 while(t>k[i+1][0])i++;
 var a=k[i],b=k[i+1],p=k[i-1]||a,q=k[i+2]||b,h=b[0]-a[0],u=(t-a[0])/h,u2=u*u,u3=u2*u,r=[];
 for(var j=1;j<a.length;j++){var m0=(b[j]-p[j])/(b[0]-p[0])*h,m1=(q[j]-a[j])/(q[0]-a[0])*h;r.push((2*u3-3*u2+1)*a[j]+(u3-2*u2+u)*m0+(3*u2-2*u3)*b[j]+(u3-u2)*m1);}
 return r;
}
function poses(k,t){for(var i=0;i<k.length-1&&t>k[i+1][0];i++);var a=k[i],b=k[i+1]||a;return pose(a[1],b[1],b===a?0:smooth(a[0],b[0],t));}
function P(base,o){var r={};for(var k in base)r[k]=base[k];for(k in o)r[k]=o[k];return r;}
var GLIDE=P(FLY,{lift:.42,flap:.16,dang:.10,hand:-.10}),
 DROP=P(FLY,{lift:.60,flap:.14,dang:.50,hand:-.16,pitch:.32,nx:378,ny:168}),
 FLARE=P(FLY,{lift:.36,flap:1.12,dang:.88,pitch:.62,nx:318,ny:222,nb:.42,ne:.62,head:-.10,squash:.92,nw:.88}),
 TOUCH=P(STAND,{fold:0,lift:.55,flap:.75,pitch:.42,nx:235,ny:300,nb:.5,ne:1,sink:90}),
 OPEN=P(STAND,{fold:0,lift:.78,flap:0,sink:40}),
 TALL=P(STAND,{nx:95,ny:392,ne:1.52,nb:.62,pitch:.42}),
 LOOK=P(STAND,{nx:158,ny:336,ne:1.2,head:-.22}),
 DIP=P(STAND,{pitch:-.17,nx:262,ny:-352,nb:-.06,ne:-1.72,head:-1.30,sink:70}),
 NIB=P(DIP,{nx:276,ny:-334,ne:-1.66,head:-1.22,sink:78}),
 GULP=P(STAND,{nx:140,ny:366,ne:1.15,head:.42,pitch:.40}),
 CROUCH=P(STAND,{fold:0,lift:.98,flap:0,pitch:.34,sink:150,nx:288,ny:260,ne:.8,head:-.05}),
 LEAP=P(FLY,{pitch:.42,lift:.20,flap:1.12,dang:.15,nx:352,ny:208,nb:.24,ne:.52,squash:.86});
var REACH=735;

/* ---------- the landscape: who flies when (units of the painting) ---------- */
var DAY=60;
var WIDE={img:"hz-son-dong.webp",mask:"hz-son-mat.webp",w:1150,h:578,ground:553,
 fliers:[
  // the crane that sets out from the red sun
  {dir:-1,k:.100,f:1.2,seed:0,keys:[[0,707,172],[3,592,108],[6,455,56],[9,325,-12],[11,245,-80]],back:[[49,1240,70],[53,1070,122],[56.5,895,166],[60,707,172]]},
  // the crane on the left, nearer
  {dir:1,k:.126,f:1.1,seed:2,keys:[[0,395,182],[3,522,240],[5.8,662,258],[8.5,822,206],[11,968,96],[13,1075,-10],[14.5,1140,-100]],back:[[50.5,60,262],[54,165,236],[57,275,205],[60,395,182]],mist:[52,55.5]},
  // a far crane crosses the sun while the other one stands in the river
  {dir:-1,k:.058,f:1.4,seed:4,haze:.22,keys:[[21,1215,92],[27,980,120],[33,730,112],[39,480,84],[45,240,18],[48,120,-50]]}],
 far:[[822,73,.036],[983,38,.038],[915,103,.043]],gulls:[[443,77],[500,80],[466,102]],
 guest:{dir:-1,k:.132,x:618,down:22.6,up:43.4,
  inn:[[11.2,1275,140],[14,1115,182],[17,945,262],[19.4,800,356],[21.2,702,432]],
  out:[[45.2,540,398],[48,424,262],[51,305,130],[53.5,205,10],[55.5,130,-95]]}};
var TALLP={img:"hz-dien-thoai-dong.webp",mask:"hz-dien-thoai-mat.webp",w:1100,h:691,ground:604,
 fliers:[
  // on phones the painting has no frame, so every crane leaves by the sides and never by the top edge
  {dir:-1,k:.215,f:1.05,seed:0,keys:[[0,850,222],[3,690,206],[6,500,200],[9,290,204],[11.5,110,202],[14.5,-120,200]],back:[[49,1330,196],[53,1160,214],[56.5,1010,226],[60,850,222]]},
  {dir:1,k:.095,f:1.3,seed:2,keys:[[0,395,408],[4.5,580,356],[9,800,232],[12,975,128],[14.5,1190,100]],back:[[50,40,470],[53,140,452],[57,280,428],[60,395,408]],mist:[51,54]}],
 far:[[528,110,.062]],gulls:[[300,60],[352,72],[322,92]],
 guest:{dir:-1,k:.185,x:640,down:22.6,up:43.4,
  inn:[[10,1320,168],[13,1150,186],[16,985,242],[19,820,350],[21.2,712,428]],
  out:[[45.2,540,389],[48,405,262],[51,260,192],[53.5,110,176],[56.6,-110,170]]}};

function ring(B,x,y,r,w,a){var g=[],R=AT.r.line,u=(R[0]+4)/AT.w;for(var i=0;i<=36;i++){var q=i/36*2*PI,c=cos(q),s=sin(q)*.24;g.push([x+c*(r-w),y+s*(r-w),u,(R[1]+1)/AT.h],[x+c*(r+w),y+s*(r+w),u,(R[1]+R[3]-1)/AT.h]);}B.grid(g,2,ink({r:.22,g:.30,b:.34,m:1,a:a}));}
function dot(B,x,y,r,o){var R=AT.r.dot,a=R[0]/AT.w,b=(R[0]+R[2])/AT.w,c=R[1]/AT.h,d=(R[1]+R[3])/AT.h;B.grid([[x-r,y-r,a,c],[x+r,y-r,b,c],[x-r,y+r,a,d],[x+r,y+r,b,d]],2,o);}
function gull(B,x,y,z,ph){
 var g=[],R=AT.r.line,u=(R[0]+4)/AT.w,a=sin(ph);
 for(var i=-8;i<=8;i++){var s=i/8,q=Math.abs(s),yy=-(sin(q*PI*.62)*(.42+.5*a)-q*q*.55*(1-a*.4))*z*.62,w=z*.085*(1.15-q);g.push([x+s*z*(1-.16*Math.abs(a)),y+yy-w,u,(R[1]+3)/AT.h],[x+s*z*(1-.16*Math.abs(a)),y+yy+w,u,(R[1]+R[3]-3)/AT.h]);}
 B.grid(g,2,ink({r:.20,g:.17,b:.13,m:1,a:.85}));
}
function heading(at,t,e){var a=at(t-e),b=at(t+e);return Math.atan2(a[1]-b[1],Math.abs(b[0]-a[0])+1e-3);}
/* everything alive in the landscape at second t; X maps painting units to px */
function landscape(B,S,t,ox,z,oy){
 var d=t%DAY,i;
 oy=oy||0;function X(x){return ox+x*z;}function Y(y){return oy+y*z;}
 function breath(f,seed){return .30+.70*smooth(-.55,.25,sin(2*PI*(d*(f>1.25?9:7)/DAY)+seed*1.7));}
 S.far.forEach(function(q,i){
  var L=S.w+110,x=((q[0]-d*L/DAY)%L+L)%L-30,y=q[1]+7*sin(2*PI*d*3/DAY+i*2),e=smooth(20,170,x)*(1-smooth(S.w-60,S.w+30,x));
  drawCrane(B,{x:X(x),y:Y(y),k:q[2]*z,dir:-1,yaw:.35,elev:.30,ph:2*PI*(1.55*d+i*.31),amp:.72*breath(1.5,i*2),p:FLY,tone:ink({r:.66,g:.65,b:.64,m:.80,a:.92*e})});
 });
 S.gulls.forEach(function(q,i){var x=q[0]+((d*7.5+60)%(DAY*7.5))-60,e=smooth(0,40,(d*7.5+60)%(DAY*7.5))*(1-smooth(DAY*7.5-50,DAY*7.5,(d*7.5+60)%(DAY*7.5)));if(e>.01)gull(B,X(x),Y(q[1]-((d*7.5+60)%(DAY*7.5))*.05+3*sin(d*.8+i)),(i===2?13:11)*z,2*PI*(1.9*d+i*.4));});
 S.fliers.forEach(function(q){
  var k=q.back&&d>=q.back[0][0]?q.back:q.keys;if(d<k[0][0]||d>k[k.length-1][0])return;
  // one curve through both ends of the day keeps the speed steady at midnight
  var all=q.back?q.back.concat(q.keys.map(function(a){return [a[0]+DAY,a[1],a[2]];}).slice(1)):q.keys,at=function(v){return track(all,v);},v=q.back&&d<q.back[0][0]?d+DAY:d,c=at(v),ph=2*PI*q.f*d,amp=breath(q.f,q.seed),up=heading(at,v,.25);
  var a=q.mist&&k===q.back?smooth(q.mist[0],q.mist[1],d):1;
  drawCrane(B,{x:X(c[0]),y:Y(c[1])-q.k*z*30*sin(ph-.7)*amp,k:q.k*z,dir:q.dir,yaw:.40+.05*sin(d*.5+q.seed),elev:.30,roll:.05*sin(d*.9+q.seed),ph:ph,amp:amp,pitch:clamp(up*.5,-.16,.26)+.03*sin(ph-1.2)*amp,p:pose(GLIDE,FLY,amp),tone:ink({r:.80,g:.79,b:.76,m:q.haze||0,a:a})});
 });
 guest(B,S,S.guest,d,X,Y,z);
 // gold leaf drifting down
 for(i=0;i<14;i++){var s0=i*.618%1,sp=.016+.010*((i*.37)%1),yy=(s0+d*Math.round(sp*DAY)/DAY)%1,xx=(.16+.80*((i*.7548)%1))*S.w+18*sin(2*PI*d*(2+i%3)/DAY+i),tw=.55+.45*sin(2*PI*d*(9+i%5)/DAY+i*2);dot(B,X(xx),Y(yy*S.h),(1.1+.9*((i*.29)%1))*z*(S.w<1120?1.5:1),ink({r:.80,g:.62,b:.26,m:1,a:tw*smooth(0,.1,yy)*(1-smooth(.86,1,yy))}));}
}
/* the second big crane: glides down, brakes, stands in the river, drinks three times and leaves */
var ACT=[[9,FLY],[15.5,FLY],[17.6,GLIDE],[20.2,DROP],[21.5,FLARE],[22.55,FLARE],[23.0,TOUCH],[23.7,OPEN],[24.9,STAND],[26.2,TALL],[27.6,TALL],[28.6,LOOK],[29.9,DIP],[30.5,NIB],[31.0,DIP],[31.5,NIB],[32.7,GULP],[33.7,GULP],[34.6,LOOK],[35.6,DIP],[36.2,NIB],[36.7,DIP],[37.2,NIB],[38.4,GULP],[39.3,GULP],[40.3,STAND],[41.4,TALL],[42.4,OPEN],[43.08,CROUCH],[43.32,CROUCH],[43.75,LEAP],[45.4,LEAP],[47.6,FLY],[57,FLY]];
var SIPS=[30.4,31.4,36.1,37.1];
function guest(B,S,q,d,X,Y,z){
 var k=q.k,G=S.ground,p=poses(ACT,d),up=REACH*k,stand=[q.x,G-up],rise=[[q.up,q.x+q.dir*30*k,G-up*.80],[q.up+.35,q.x+q.dir*130*k,G-up],[q.up+.9,q.x+q.dir*310*k,G-up*1.22]].concat(q.out),fall=q.inn.concat([[q.down,q.x-q.dir*60*k,G-up*1.02],[q.down+.45,q.x,G-up*.90]]);
 if(d<fall[0][0]||d>rise[rise.length-1][0])return;
 var on=smooth(q.down-.25,q.down+.1,d)*(1-smooth(q.up,q.up+.28,d)),land=d>q.down+.45&&d<q.up,at=function(v){return track(d<30?fall:rise,v);},c=land?stand:at(d),pitch=0,i;
 if(land)c=[q.x+(p.nx-120)*.10*k*-q.dir,G-(REACH-p.sink)*k+1.2*k*sin(d*2.1)*4];
 else pitch=clamp(heading(at,d,.25)*.45,-.20,.20)*(1-on)*(d>30?1:mix(1,.3,smooth(17,20.5,d)));
 // the hand-over between flight and standing is blended so the body never jumps
 if(d>q.down+.2&&d<q.down+.9){var w=smooth(q.down+.2,q.down+.9,d),l=[q.x+(p.nx-120)*.10*k*-q.dir,G-(REACH-p.sink)*k],f=track(fall,d);c=[mix(f[0],l[0],w),mix(f[1],l[1],w)];}
 if(d>q.up-.35&&d<q.up+.35){var w2=smooth(q.up-.35,q.up+.35,d),l2=[q.x+(p.nx-120)*.10*k*-q.dir,G-(REACH-p.sink)*k],f2=track(rise,Math.max(d,q.up));c=[mix(l2[0],f2[0],w2),mix(l2[1],f2[1],w2)];}
 p.leg=d<30?1-on:smooth(q.up+.12,q.up+1.3,d); // at take-off the feet push first, then swing back and up behind the tail
 var ph=d<30?2*PI*(d<20.6?1.2*d:1.2*20.6+1.9*(d-20.6)):2*PI*(d<47?1.65*(d-q.up-.02):1.65*(46.98-q.up)+1.2*(d-47)),amp=mix(.35+.65*smooth(-.5,.3,sin(d*1.1)),1,smooth(15,17.5,d)),
  bob=k*30*sin(ph-.7)*amp*p.flap*(1-on),feet=[[X(q.x+q.dir*34*k),Y(G+4)],[X(q.x-q.dir*42*k),Y(G-2)]],o={x:X(c[0]),y:Y(c[1]-bob),k:k*z,dir:q.dir,yaw:mix(.40,.22,on),elev:mix(.30,.14,on),ph:ph,amp:amp,pitch:pitch,p:p,feet:feet,tone:ink()};
 // rings on the water: landing, each sip, and slow ones around the legs
 var rings=[[q.down+.12,q.x,1.5],[q.down+.42,q.x-q.dir*3,1.25],[q.down+.85,q.x,1],[q.up+.1,q.x,1.5],[q.up+.4,q.x,1.1]];
 for(i=0;i<8;i++)rings.push([24.6+i*2.35,q.x+(i%2?4:-4),.62]);
 SIPS.forEach(function(s){var x=q.x+q.dir*(262+26+236*.30+190)*k;rings.push([s,x,.60],[s+.32,x,.45]);});
 rings.forEach(function(r){var a=d-r[0];if(a<0||a>3.4)return;var e=1-a/3.4;ring(B,X(r[1]),Y(G+3),(4+a*17*r[2])*z*(k/.106),(.8+1.0*e)*z,.85*e*e*Math.min(1,a*6));});
 if(on>0){var m=ink(o.tone);m.a=.20*on;m.s=.8;var real=B.v,gy=Y(G+3);B.v=function(x,y,s,u,c2){var h=Math.max(0,gy-y),a=c2.a;c2.a=a*Math.max(0,1-h/(64*z*k/.132));real.call(B,x+sin(h*.35+d*3)*1.1*z,gy+h,s,u,c2);c2.a=a;};o.tone=m;drawCrane(B,o);B.v=real;o.tone=ink();}
 drawCrane(B,o);
 // drops thrown up by the feet and falling from the beak
 function drop(t0,x,y,vx,vy,r){var a=d-t0;if(a<0)return;var yy=y+vy*a+140*a*a*(k/.106);if(yy>G+4)return;dot(B,X(x+vx*a),Y(yy),r*z,ink({r:.38,g:.46,b:.50,m:1,a:.75}));}
 for(i=0;i<12;i++){var h=(i*.618)%1,vx=(h-.5)*90;drop(q.down+.08+h*.12,q.x+(h-.5)*16,G,vx,-42-46*((i*.37)%1),.9+.8*h);drop(q.up+.12+h*.1,q.x+(h-.5)*16,G,vx,-36-50*((i*.37)%1),.9+.7*h);}
 [31.95,37.65].forEach(function(s){for(var j=0;j<4;j++)drop(s+j*.17,q.x+q.dir*(430-j*26)*k,G-(150+j*95)*k,q.dir*3,0,.95);});
}

/* ---------- bamboo and sparrows in the sidebar ---------- */
var SE={w:256,h:128,wing:[140,2,95,103,60,80,.125]},LOOP=34;
var BIRDS=[
 {r:[2,2,60,54],at:[81,431],face:1,tilt:-.52,out:[7,-1,[[0,81,431],[.14,74,419],[.5,22,372],[.9,-70,322],[1.4,-200,236],[1.9,-340,130]]],inn:[23,1,[[0,-340,205],[.7,-170,262],[1.3,-24,346],[1.7,48,404],[1.95,77,422],[2.12,81,431]]],hops:[1.6,3.9,5.7,26.4,28.2,31]},
 {r:[68,2,62,56],at:[126,608],face:-1,tilt:.60,out:[7.7,-1,[[0,126,608],[.14,118,592],[.5,62,536],[.9,-28,486],[1.4,-160,408],[2,-340,300]]],inn:[24.1,-1,[[0,330,322],[.6,272,424],[1.1,192,544],[1.4,143,594],[1.58,126,608]]],hops:[2.3,4.6,6.6,27.1,29.6,32.2]}];
function gust(t){return .55+.45*sin(t*.31)*sin(t*.173+1);}
function sway(x,y,t){ // the same bend as in the shader, in display px at 570 px height
 var u=x/223,v=y/1058,g=gust(t),e=1-v,a=v<.5?.773-1.33*(.5-v)*(.5-v):.773-.12*(v-.5),d=smooth(.03,.30,Math.abs(u-a));
 return [e*e*(6.5*g*sin(t*.9)+2*sin(t*1.9+e*2.5)+3*(g-.5))+d*(.4+.6*g)*(2*sin(t*2.3+9*u+30*v)+1.2*sin(t*3.7+17*u-40*v)),d*(.4+.6*g)*(2.4*sin(t*1.9+8*u+26*v)+sin(t*4.1+15*u+44*v))];
}
function sparrow(B,q,i,t,ox,oy,z){
 var d=t%LOOP,o=q.out,n=q.inn,fly=null,dir=q.face,sit=1;
 if(d>=o[0]&&d<n[0]){fly=[o[2],d-o[0]];dir=o[1];}else if(d>=n[0]&&d<n[0]+n[2][n[2].length-1][0]){fly=[n[2],d-n[0]];dir=n[1];}
 if(fly&&fly[1]>fly[0][fly[0].length-1][0])return;
 var x,y,ang=0,sx=1,sy=1,wings=0,climb=0,s=sway(q.at[0],q.at[1]+26,t);
 if(fly){
  var at=function(v){return track(fly[0],v);},c=at(fly[1]),end=fly[0][fly[0].length-1][0],f0=fly[0]===n[2]?1-smooth(end-.18,end,fly[1]):smooth(0,.10,fly[1]);
  x=c[0];y=c[1];climb=clamp(heading(at,fly[1],.05),-1,1);sit=1-f0;wings=f0;
 }else{
  x=q.at[0];y=q.at[1];sy=1+.018*sin(t*7+i*2);
  // little hops and tilts between still moments; a quick turn before leaving
  q.hops.forEach(function(h,j){var a=d-h;if(a>0&&a<.24){y-=sin(a/.24*PI)*(j%2?5:2.5);}ang+=(j%2?.13:-.10)*(smooth(0,.09,a)-smooth(.7+.3*(j%3),.8+.3*(j%3),a));});
  if(o[1]!==q.face&&d<o[0]){var a=d-(o[0]-.55);if(a>0){sx=mix(1,-1,smooth(0,.12,a));if(a<.2)y-=sin(a/.2*PI)*6;}}
 }
 var side=dir/q.face*sx,face=fly?dir:q.face*(sx<0?-1:1),px=ox+x*z+s[0]*z/.539*sit,py=oy+y*z+s[1]*z/.539*sit,
  rot=(fly?mix(0,(q.tilt*(dir===q.face?1:-1))*-1*1+-climb*.75*dir,1-sit):0)+ang,ca=cos(rot),sa=sin(rot),r=q.r,w=r[2]/2,h=r[3]/2;
 var tone=ink();
 function put(u,v){u*=side;v*=sy;return [px+(u*ca-v*sa)*z,py+(u*sa+v*ca)*z];}
 var ph=2*PI*9*t+i,wr=function(sd,o2){
  if(wings<.02)return;var g=climb*.8,cg=cos(g),sg=sin(g);
  wingMesh(B,function(f,u,sv){var a=f*cg-u*sg,b=f*sg+u*cg,cy=cos(.42),sy2=sin(.42);return [px+face*z*(a*cy-sv*sy2),py-z*(b*.95-(a*sy2+sv*cy)*.30)];},[5,7,sd*3],sd,{ph:ph,amp:1.05,lift:.12,len:50*(.5+.5*wings)},SE.wing,SE,o2);
 };
 var fo=ink({a:wings});fo.s=.86;wr(-1,fo);
 var a0=(r[0]-1)/SE.w,a1=(r[0]+r[2]+1)/SE.w,b0=(r[1]-1)/SE.h,b1=(r[1]+r[3]+1)/SE.h,A=put(-w-1,-h-1),C=put(w+1,-h-1),D=put(-w-1,h+1),E=put(w+1,h+1);
 B.grid([[A[0],A[1],a0,b0],[C[0],C[1],a1,b0],[D[0],D[1],a0,b1],[E[0],E[1],a1,b1]],2,tone);
 wr(1,ink({a:wings}));
}

/* ---------- stages: one canvas each for the home painting and the sidebar; they survive every screen change ---------- */
/* The painted background (water, mist, leaves) costs by far the most and moves slowly. It is painted at full size into a spare
   texture, one strip per frame, and shown when complete; the birds are drawn over it on every frame. A device that cannot keep up
   paints the slow background in more strips and the sidebar on every second frame; size and sharpness never change. */
var stages=[],still=window.matchMedia("(prefers-reduced-motion: reduce)"),clock=0,last=0,loop=0,strips=2,pace=.016,slow=false,turn=0;
var CV="attribute vec2 p;varying vec2 u;void main(){u=p;gl_Position=vec4(p*2.-1.,0.,1.);}",CF="precision highp float;uniform sampler2D s;uniform float n;varying vec2 u;"
+"void main(){vec4 c=texture2D(s,u);float l=(c.r+c.g+c.b)/3.;gl_FragColor=mix(c,vec4(clamp(c.rgb+c.a-2.*l,0.,1.)*.8,c.a),n);}";
function Backdrop(gl){
 var pr=program(gl,CV,CF),buf=gl.createBuffer(),a=gl.getAttribLocation(pr,"p"),un=gl.getUniformLocation(pr,"n"),pair=[0,1].map(function(){return {tex:gl.createTexture(),fb:gl.createFramebuffer()};}),W=0,H=0,t0=-1,done=1,of=1;
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,0,1,1,0,1,1]),gl.STATIC_DRAW);
 function size(w,h){
  pair.forEach(function(x){
   gl.bindTexture(gl.TEXTURE_2D,x.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST]].forEach(function(q){gl.texParameteri(gl.TEXTURE_2D,q[0],q[1]);});
   gl.bindFramebuffer(gl.FRAMEBUFFER,x.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x.tex,0);
  });W=w;H=h;
 }
 this.draw=function(w,h,t,paint){
  var fresh=w!==W||h!==H;gl.activeTexture(gl.TEXTURE0);gl.viewport(0,0,w,h);if(fresh)size(w,h);
  if(fresh||done>=of&&(t-t0>=.030||t<t0)){t0=t;done=0;of=fresh?1:strips;}
  if(done<of){
   var y=Math.round(h*done/of),y2=Math.round(h*(done+1)/of);
   gl.bindFramebuffer(gl.FRAMEBUFFER,pair[1].fb);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,y,w,y2-y);
   gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
   var ok=paint(t0)!==false;gl.disable(gl.SCISSOR_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
   if(!ok){done=0;of=1;return false;}
   if(++done===of)pair.reverse();
  }
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.BLEND);gl.useProgram(pr);gl.uniform1f(un,document.documentElement.dataset.theme==="night"?1:0);gl.bindTexture(gl.TEXTURE_2D,pair[0].tex);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,6);gl.enable(gl.BLEND);
  return true;
 };
}
function noSong(){
 document.documentElement.classList.remove("hz-gl");
 if (!still.matches) document.querySelector(".wings")?.classList.add("fallback");
} // the still paintings take over
function Stage(host,cls,files,measure,back,birds){
 var cv=document.createElement("canvas");cv.className="hz-song "+cls;cv.setAttribute("aria-hidden","true");
 var me={canvas:cv,ok:false,seen:true,host:host,box:null},gl,B,Pn,Bd,T={},eye=null,rule=new ResizeObserver(function(){me.measure();if(me.box)run();});
 // sizes are read only when the layout changed, never in the middle of a frame
 me.measure=function(){var w=cv.clientWidth,h=cv.clientHeight;me.box=cv.isConnected&&w>=40&&h>=40?measure(w,h,cv.parentNode):null;};
 me.start=function(){
  if(me.begun)return;me.begun=true;
  gl=cv.getContext("webgl2",{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:"low-power"});if(!gl){noSong();return;}
  cv.addEventListener("webglcontextlost",function(){me.ok=false;me.mark(false);noSong();});
  var loading=new Map();
  me.load=function(names){
   return Promise.all(names.filter(function(n){return !T[n];}).map(function(n){
    if(!loading.has(n))loading.set(n,image(n).then(function(i){
     try{T[n]=texture(gl,i,true);}finally{if(i.close)i.close();}
    }).finally(function(){loading.delete(n);}));
    return loading.get(n);
   }));
  };
  B=new Batch(gl);if(back){Pn=new Painter(gl);Bd=new Backdrop(gl);}me.load(files()).then(function(){me.ok=true;me.attach();run();}).catch(function(e){console.warn("song",e);noSong();});
 };
 me.mark=function(on){var h=document.querySelector(host);if(h)h.classList.toggle("is-song",on);};
 me.attach=function(){
  var h=document.querySelector(host);if(!h){if(!me.at)return;if(eye)eye.disconnect();rule.disconnect();me.at.classList.remove("is-song");me.at=null;me.seen=false;me.box=null;cv.remove();return;}
  // nothing is loaded or painted before the place for it comes into view
  if(me.at!==h){me.at=h;me.seen=false;if(eye)eye.disconnect();eye=new IntersectionObserver(function(e){me.seen=e[e.length-1].isIntersecting;if(me.seen){try{me.start();run();}catch{noSong();}}});eye.observe(h);}
  if(!me.ok)return;
  if(cls==="hz-song-login")h.classList.remove("fallback");
  if(cv.parentNode!==h){h.appendChild(cv);me.measure();rule.disconnect();rule.observe(cv);var nav=h.querySelector(".nav");if(nav)rule.observe(nav);}
  if(!h.classList.contains("is-song")){h.classList.add("is-song");me.measure();if(me.seen)me.draw(clock);}
 };
 me.draw=function(t){
  if(!me.ok||!me.box)return;
  var o=me.box,r=Math.min(window.devicePixelRatio||1,2,Math.max(1,Math.sqrt(2400000/(o.w*o.h)))),W=Math.round(o.w*r),H=Math.round(o.h*r);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}
  if(!back){gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);birds(B,T,o,t);return;}
  if(Bd.draw(W,H,t,function(when){return back(Pn,T,o,when,me);}))birds(B,T,o,t);
 };
 stages.push(me);return me;
}
function phone(){return window.innerWidth<=760;}
Stage(".duck-home .duck-hero","hz-song-hero",function(){var S=phone()?TALLP:WIDE;return [S.img,S.mask,"hz-hac-manh.webp"];},function(w,h){
 var S=phone()?TALLP:WIDE,z=h/S.h,aw=S.w*z;return {w:w,h:h,S:S,z:z,aw:aw,ox:w-aw,fade:!phone()&&window.innerWidth<=1240?[.2,.6]:null};
},function(Pn,T,o,t,me){
 if(!T[o.S.img]||!T[o.S.mask]){me.load([o.S.img,o.S.mask]);return false;}
 Pn.draw(T[o.S.img],T[o.S.mask],0,o.ox,0,o.aw,o.h,o.w,o.h,t,0,o.fade);
},function(B,T,o,t){landscape(B,o.S,t,o.ox,o.z);B.flush(T["hz-hac-manh.webp"],o.w,o.h);});
Stage(".app-shell .sidebar","hz-song-side",function(){return ["hz-truc-dong.webp","hz-nui-mo.webp","hz-se.webp"];},function(w,H,host){
 var nav=host.querySelector(".nav"),nh=nav?nav.offsetHeight:H,h=nav?nav.offsetTop+nh:H,bh=Math.min(nh*.91,570),bw=bh*223/1058;return {w:w,h:H,foot:h,bh:bh,bw:bw,ox:w-bw,oy:h-bh};
},function(Pn,T,o,t){
 Pn.draw(T["hz-nui-mo.webp"],null,2,0,o.foot-188*235/405,188,188*235/405,o.w,o.h,t,0);
 Pn.draw(T["hz-truc-dong.webp"],null,1,o.ox,o.oy,o.bw,o.bh,o.w,o.h,t,gust(t));
},function(B,T,o,t){BIRDS.forEach(function(q,i){sparrow(B,q,i,t,o.ox,o.oy,o.bh/1058);});B.flush(T["hz-se.webp"],o.w,o.h);});
var HAC="hz-hac-manh.webp",plain=function(w,h,host){return {w:w,h:h,host:host};};
/* q: x,y px; k px per unit; way 0 right .. PI left, turning through the view that faces us; ph wing phase; amp; roll; pitch; a; far */
function free(B,q){
 var c=cos(q.way),dir=c>=0?1:-1,yaw=dir>0?q.way:PI-q.way;
 drawCrane(B,{x:q.x,y:q.y-q.k*30*sin(q.ph-.7)*q.amp,k:q.k,dir:dir,yaw:Math.max(.34,yaw),elev:.30,roll:(q.roll||0)*dir,ph:q.ph,amp:q.amp,pitch:(q.pitch||0)+.03*sin(q.ph-1.2)*q.amp,free:true,p:pose(GLIDE,FLY,q.amp),tone:ink({r:.80,g:.79,b:.76,m:q.far||0,a:q.a==null?1:q.a})});
}
/* The race (.hp-field): the scenery scrolls past in CSS, the cranes stay in view and gain or lose ground with the score.
   Everything is worked out from elapsed time, so overtaking takes the same time on every display. */
var R={host:null};
function race(B,o,t){
 var W=o.w,H=o.h,host=o.host,card=host.closest(".hp-duel"),won=!card?0:card.classList.contains("is-win")?1:card.classList.contains("is-lose")?-1:0;
 if(R.host!==host)R={host:host,t:t,ahead:won?0:+host.dataset.pull||0,ph:[0,2.1],push:[0,0],rush:0,run:0,home:0,sc:host.dataset.sc,rate:0,tags:host.querySelectorAll(".hp-tag"),move:[].concat.apply([],[].map.call(host.querySelectorAll(".hp-far,.hp-near"),function(x){return x.getAnimations?x.getAnimations():[];}))};
 var dt=Math.min(.05,Math.max(0,t-R.t)),i,near=function(k){return 1-Math.exp(-k*dt);},want=card?+host.dataset.pull||0:0;R.t=t;
 if(host.dataset.sc!==R.sc){var was=(R.sc||"0,0").split(","),is=host.dataset.sc.split(",");for(i=0;i<2;i++)if(+is[i]>+was[i]){R.push[i]=1;if(!i)R.rush=1;}R.sc=host.dataset.sc;}
 R.ahead+=(Math.sign(want)*Math.sqrt(Math.abs(want))-R.ahead)*near(2.4);R.home+=((won?1:0)-R.home)*near(1.1);R.rush*=Math.exp(-1.1*dt);
 // the land flies by faster after a right answer and comes to rest at the end
 var rate=Math.round((card?won?.25:1+2.2*R.rush:.7)*20)/20;if(rate!==R.rate){R.rate=rate;R.move.forEach(function(m){m.updatePlaybackRate(rate);});}
 R.run+=dt*W*(.30+1.5*R.rush);
 var L=AT.r.line,u=(L[0]+4)/AT.w;
 for(i=0;i<11;i++){
  var h=i*.618%1,len=W*(.05+.08*h)*(1+1.6*R.rush),span=W+len*2,wx=W+len-((R.run*(.7+.6*h)+i*span*.37)%span),wy=H*(.20+.72*((i*.7548)%1)),q=[];
  for(var j=0;j<=6;j++){var e=j/6,th=sin(e*PI)*(.8+.8*R.rush),yy=wy+3*sin(e*3+i+t);q.push([wx+e*len,yy-th,u,(L[1]+3)/AT.h],[wx+e*len,yy+th,u,(L[1]+L[3]-3)/AT.h]);}
  B.grid(q,2,ink({r:.93,g:.90,b:.82,m:1,a:.16+.38*R.rush}));
 }
 var sun=[W*(W<600?.96:.91)-.195*H,H*(card?.39:.25)],size=Math.min(H*.50,W*(W<600?.40:.30)),spot=[];
 (R.tags.length===1?[0]:[1,0]).forEach(function(i){ // one tag: Song Hạc alone
  var side=i?-1:1,seed=i*2.1,push=R.push[i]*=Math.exp(-1.3*dt),surge=sin(PI*Math.min(1,(1-push)*1.25))*(push>.02?1:0),first=won&&(won>0)===!i,amp=mix(.5+.5*smooth(-.65,.24,sin(t*1.27+seed)),1,Math.max(push,first?R.home:0));
  R.ph[i]+=dt*2*PI*((i?1.12:1.24)+.75*push);
  var x=W*.43+side*(R.ahead*W*.20+size*.16)+size*(.05*sin(t*.91+seed)+.10*sin(t*.47+seed*2)*(1-Math.abs(R.ahead))+.34*surge),y=H*(card?i?.735:.46:i?.68:.36)+size*(.05*sin(t*1.53+seed)-.05*surge),k=size/1040;
  if(card&&won){var g=R.home;if(first){x=mix(x,sun[0]-size*.05,g);y=mix(y,sun[1]+size*.04,g);k*=mix(1,.80,g);}else{x=mix(x,W*.27,g);y=mix(y,H*.70,g);k*=mix(1,.86,g);}}
  x=Math.min(x,W-size*.47);
  for(var n=0;n<16&&push>.03;n++){var a=1-push,z=(n*.618)%1,far=(.15+1.3*z)*size*(.3+a);dot(B,x-far,y+size*(.30*((n*.7548)%1)-.12)+size*.25*a*a,(1+1.6*((n*.37)%1))*size/190,ink({r:.86,g:.68,b:.30,m:1,a:push*(1-z*.6)}));}
  free(B,{x:x,y:y,k:k,way:.36,ph:R.ph[i],amp:amp,roll:.06*sin(t*.9+seed),pitch:.035-.045*cos(t*1.53+seed)+.06*surge});
  spot[i]=[x,y+size*.24];
 });
 // the name tags fly along with their cranes
 for(i=0;i<R.tags.length;i++)R.tags[i].style.transform="translate3d("+spot[i][0].toFixed(1)+"px,"+spot[i][1].toFixed(1)+"px,0)";
}
Stage(".hp-versus,.hp-field","hz-song-race",function(){return [HAC];},plain,null,function(B,T,o,t){
 var W=o.w,H=o.h,width=Math.min(H*.53,W*.29);
 if(o.host.classList.contains("hp-field"))race(B,o,t);
 else [1,0].forEach(function(i){
  var side=i?-1:1,seed=i*2.1,amp=.5+.5*smooth(-.65,.24,sin(t*1.27+seed)),stride=sin(t*1.58)+.26*sin(t*3.16);
  free(B,{x:(W<500?.52:.62)*W+side*stride*width*.29+width*.045*sin(t*.91),y:H*.50-side*width*.31+width*.046*sin(t*1.53+seed),k:width/1040,way:PI-.40+.07*sin(t*.5+seed),ph:2*PI*(i?1.12:1.24)*t+seed,amp:amp,roll:.06*sin(t*.9+seed),pitch:.035-.045*cos(t*1.53+seed)});
 });
 B.flush(T[HAC],W,H);
});
/* Thả Hạc: in the game hsk-games-v1.js moves the cranes (window.HSKHac); on the card and the start screen they hover with their word. */
[[".hp-kites,#hpAir","hz-song-air"],[".fd-art","hz-song-ford"]].forEach(function(at){Stage(at[0],at[1],function(){return [HAC];},function(w,h,host){
 return {w:w,h:h,host:host,kites:host.id==="hpAir"?null:[].filter.call(host.querySelectorAll(".hp-kite"),function(e){return e.offsetWidth;}).map(function(e){var s=parseFloat(getComputedStyle(e).scale)||1;return {el:e,s:s,x:e.offsetLeft+75,y:e.offsetTop+75-17*s};})};
},null,function(B,T,o,t){
 if(o.kites)o.kites.forEach(function(q,i){
  var ph=2*PI*(1.15+.12*i)*t+i*2,amp=.42+.58*smooth(-.6,.3,sin(t*.95+i*2)),x=11*sin(t*.62+i*2),y=9*sin(t*.95+i*2-1.2);
  free(B,{x:q.x+x,y:q.y+y,k:.178*q.s,way:(i?PI-.42:.42)+.08*sin(t*.5+i),ph:ph,amp:amp,roll:.05*sin(t*.8+i),pitch:.05});q.el.style.transform="translate3d("+x.toFixed(1)+"px,"+y.toFixed(1)+"px,0)";
 });
 else (window.HSKHac||[]).forEach(function(q){free(B,q);});
 B.flush(T[HAC],o.w,o.h);
});});
// A compact moving canvas keeps the wing mesh independent of the size of the scenery.
// Offset the follower's beat and vary lift continuously between flapping and gliding.
Stage(".valley .wings","hz-song-login",function(){return [HAC];},plain,null,function(B,T,o,t){
 for(const follower of [true,false]){
  const time=t+(follower?1.46:0);
  const phase=2*PI*time*(follower?1.08:.98)+.26*sin(time*1.3);
  const effort=.14+.84*smooth(-.83,.18,sin(time*1.06)+.18*cos(time*2.12));
  const depth=.96+.04*sin(time*.68);
  const size=o.w*(follower?.26:.53)*depth;
  free(B,{x:o.w*(follower?.18:.64),y:o.h*((follower?.34:.57)+.035*sin(time*1.24)),
   k:size/1400,way:.44+.09*sin(time*.76),ph:phase,amp:effort,
   pitch:-.035*cos(time*1.24),roll:.085*sin(time*.76),far:follower?.38:0});
 }
 B.flush(T[HAC],o.w,o.h);
});
function frame(now){
 loop=0;if(still.matches||document.hidden){last=0;return;}
 var visible=false;turn++;
 var dt=last?(now-last)/1000:0;last=now;if(!slow&&clock>4&&dt<.25){pace+=(dt-pace)*.03;if(pace>.024){slow=true;strips=4;}}clock+=Math.min(dt,.05); // a pause or a busy moment never makes the birds jump
 for(const stage of stages){
  if(!stage.ok||!stage.seen||!stage.box||!stage.canvas.isConnected)continue;
  visible=true;
  if(!slow||turn%2||!stage.canvas.classList.contains("hz-song-side"))stage.draw(clock);
 }
 if(visible)loop=requestAnimationFrame(frame);
 else last=0;
}
function run(){if(!loop)loop=requestAnimationFrame(frame);}
function look(){if(still.matches)return;stages.forEach(function(s){s.attach();});run();}
if(!still.matches){
 still.addEventListener("change",function(){
  if(still.matches){stages.forEach(function(s){s.canvas.remove();s.mark(false);});noSong();}
  else{document.documentElement.classList.add("hz-gl");look();}
 });
 document.addEventListener("visibilitychange",run);
 const app=document.getElementById("app");
 if(app)new MutationObserver(function(changes){
  if(changes.some(function(c){return c.target===app||c.target.matches?.(".main,main,.app-shell,#hpRoot");}))look();
 }).observe(app,{childList:true,subtree:true});
 window.addEventListener("hsk-theme",function(){stages.forEach(function(s){if(s.ok&&s.canvas.isConnected)s.draw(clock);});}); // pale ink on a dark night (hsk-motion-v1.js)
window.addEventListener("resize",function(){stages.forEach(function(s){s.measure();});run();},{passive:true});look();}
})();
