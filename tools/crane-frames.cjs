/* Paints one wing beat of the crane from hsk-canh-dong-v1.js as a strip of frames for the login page, where a strip moved by
   CSS costs almost nothing. Run: node tools/crane-frames.cjs out.png, then save it as hz-vao-hac.webp (quality 88). */
const fs=require("fs"),path=require("path"),{chromium}=require("playwright");
const root=path.join(__dirname,".."),N=24,W=240,H=204;
(async()=>{
 const b=await chromium.launch(),p=await b.newPage();
 let js=fs.readFileSync(path.join(root,"hsk-canh-dong-v1.js"),"utf8").replace('"use strict";','"use strict";window.__rig=()=>({Batch,drawCrane,FLY,ink,texture,image});');
 await p.route("http://x/*",r=>{const n=new URL(r.request().url()).pathname.slice(1);return n?r.fulfill({path:path.join(root,n)}):r.fulfill({contentType:"text/html",body:"<body></body>"});});
 await p.goto("http://x/");await p.addScriptTag({content:js});
 const url=await p.evaluate(async([N,W,H])=>{
  const R=window.__rig(),c=document.createElement("canvas"),S=2;c.width=W*S;c.height=H*S;
  const gl=c.getContext("webgl2",{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true}),B=new R.Batch(gl),tex=R.texture(gl,await R.image("hz-hac-manh.webp"),true);
  const out=document.createElement("canvas");out.width=W;out.height=H*N;const o=out.getContext("2d");o.imageSmoothingQuality="high";
  gl.viewport(0,0,W*S,H*S);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);
  for(let i=0;i<N;i++){const ph=2*Math.PI*i/N,k=.1264*S;gl.clear(gl.COLOR_BUFFER_BIT);
   R.drawCrane(B,{x:W*S*.47,y:H*S*.575-k*30*Math.sin(ph-.7),k,dir:1,yaw:.4,elev:.3,ph,amp:1,pitch:.05+.03*Math.sin(ph-1.2),p:R.FLY,tone:R.ink()});B.flush(tex,W*S,H*S);o.drawImage(c,0,i*H,W,H);}
  return out.toDataURL();
 },[N,W,H]);
 fs.writeFileSync(process.argv[2],Buffer.from(url.split(",")[1],"base64"));await b.close();
})();
