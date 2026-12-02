/* HSK Duck V7: question-specific crops from the original, verified local or anonymously accessible source. No original exam files are committed. */
(function(){
"use strict";
const specs={
  "H10901": {
    "pdf": "ee34c090b7566b78b131445a8c8fe05c41b3a5729e63745dccf3a599217e494d",
    "audio": "a4950a678971c91ad74f1b4077343ba05796d5b2e47d67db37bc78343876e166",
    "pages": 14,
    "layout": [
      [
        [
          168,
          253
        ],
        [
          270,
          370
        ],
        [
          387,
          502
        ]
      ],
      [
        [
          600,
          635,
          669,
          703,
          737
        ],
        [
          257,
          319,
          382,
          444,
          507
        ],
        [
          335,
          397,
          463,
          528,
          622
        ]
      ],
      [
        106,
        159,
        236,
        321,
        388,
        453,
        525
      ]
    ]
  },
  "H10902": {
    "pdf": "d02de7e1cbcf19ed5bffa7d8e8ffc1c97a2526d2add6f10fbb874384ca69e976",
    "audio": "e4d1d7ae63c97f68e386e73cb4839056713f6db3b52a931e58bf7165cea6f671",
    "pages": 14,
    "layout": [
      [
        [
          147,
          242
        ],
        [
          254,
          355
        ],
        [
          364,
          478
        ]
      ],
      [
        [
          578,
          612,
          647,
          681,
          715
        ],
        [
          258,
          320,
          383,
          445,
          539
        ],
        [
          336,
          398,
          495,
          561,
          654
        ]
      ],
      [
        109,
        174,
        233,
        303,
        376,
        435,
        525
      ]
    ]
  },
  "H11003": {
    "pdf": "0b73959e883d1ce165c0bb72adb7418e873712bc17833ba4cd22a86b4ef945c3",
    "audio": "5c6d6cd60dcb4a46387b2db8cac2f401070d9eeadd9089d3b41c6a10530aa6bd",
    "pages": 14,
    "layout": [
      [
        [
          152,
          253
        ],
        [
          267,
          357
        ],
        [
          364,
          478
        ]
      ],
      [
        [
          577,
          611,
          645,
          680,
          714
        ],
        [
          257,
          319,
          382,
          444,
          507
        ],
        [
          335,
          397,
          463,
          528,
          622
        ]
      ],
      [
        123,
        179,
        254,
        303,
        370,
        423,
        525
      ]
    ]
  },
  "H11004": {
    "pdf": "6cfc45c511fb847ebc9b729d9e4e2f6d356aaa47902e782042cb548ee670f097",
    "audio": "b532381094b08c06d72fa2a68d00c9049659fbde918e9957057a7ec6b3bef04c",
    "pages": 14,
    "layout": [
      [
        [
          153,
          253
        ],
        [
          267,
          357
        ],
        [
          364,
          478
        ]
      ],
      [
        [
          577,
          611,
          645,
          680,
          714
        ],
        [
          257,
          319,
          382,
          444,
          507
        ],
        [
          335,
          397,
          463,
          528,
          622
        ]
      ],
      [
        124,
        170,
        229,
        279,
        346,
        421,
        525
      ]
    ]
  },
  "H11005": {
    "pdf": "655c0bc377f604d967bbfa8c0b50c00d1fa8f7a20dce0b88a5fa073a05a07af9",
    "audio": "d69b20c1755db758c341f79d3e5794a812771092a6701c7319014bebe67ce1e6",
    "pages": 14,
    "layout": [
      [
        [
          149,
          241
        ],
        [
          255,
          353
        ],
        [
          364,
          478
        ]
      ],
      [
        [
          577,
          611,
          645,
          680,
          714
        ],
        [
          257,
          319,
          382,
          444,
          507
        ],
        [
          335,
          397,
          463,
          528,
          622
        ]
      ],
      [
        111,
        200,
        264,
        313,
        380,
        425,
        525
      ]
    ]
  },
  "H11006": {
    "pdf": "e30c1e6466e8810c7d9c65821ceab07a64aa1b3e30069167f39fc080c65f9ac6",
    "audio": "4c326ec4cdae424f3621d3dbda90906a397ccc4cd44a35a92b08bae270f3260a",
    "pages": 11,
    "layout": [
      [
        [
          153,
          252
        ],
        [
          271,
          369
        ],
        [
          380,
          494
        ]
      ],
      [
        [
          592,
          627,
          661,
          695,
          730
        ],
        [
          257,
          319,
          382,
          444,
          507
        ],
        [
          335,
          397,
          463,
          528,
          622
        ]
      ],
      [
        113,
        164,
        239,
        314,
        381,
        443,
        525
      ]
    ]
  },
  "H11329": {
    "pdf": "9d18387aedc2e89fa4bb2be7d5a0b0c6a6528b87fdde19eb3bd323b7923d0eba",
    "audio": "f8323a033848f660ba0897709be6ea320a2c4ef3db353c506ab08bae3d90db6e",
    "pages": 11,
    "layout": [
      [
        [
          161,
          245
        ],
        [
          271,
          353
        ],
        [
          364,
          478
        ]
      ],
      [
        [
          577,
          611,
          646,
          680,
          714
        ],
        [
          257,
          319,
          382,
          444,
          507
        ],
        [
          335,
          397,
          463,
          529,
          625
        ]
      ],
      [
        108,
        176,
        225,
        277,
        347,
        425,
        525
      ]
    ]
  },
  "H11330": {
    "pdf": "4249e4234b05c7a26a167fd7da54a48d7fa98775c54295cf8f3f8e9010ca0fb9",
    "audio": "4d0901a26e28994a49bea8e4aa994249a0c5c66042f079c437ac937a7b59f35f",
    "pages": 11,
    "layout": [
      [
        [
          160,
          261
        ],
        [
          288,
          383
        ],
        [
          387,
          501
        ]
      ],
      [
        [
          600,
          635,
          669,
          703,
          737
        ],
        [
          276,
          338,
          401,
          463,
          525
        ],
        [
          335,
          397,
          463,
          529,
          628
        ]
      ],
      [
        108,
        193,
        255,
        308,
        379,
        429,
        525
      ]
    ]
  },
  "H11331": {
    "pdf": "f595933654745f2e28f7a043e89942aa10ca6674ed5f9f1cbbb6ec1ce154e70d",
    "audio": "854861f656275bf0c94e57cbe1834fe077af1409b57e1ce7352af76ffbceb52f",
    "pages": 11,
    "layout": [
      [
        [
          149,
          241
        ],
        [
          262,
          361
        ],
        [
          372,
          486
        ]
      ],
      [
        [
          585,
          619,
          653,
          688,
          722
        ],
        [
          257,
          319,
          382,
          444,
          507
        ],
        [
          335,
          401,
          466,
          532,
          628
        ]
      ],
      [
        115,
        194,
        245,
        301,
        372,
        428,
        525
      ]
    ]
  },
  "H11332": {
    "pdf": "8a48c434b5dea5e5f1944c71a5f4505698adecda462154c7b19590f3e90d6a2a",
    "audio": "046f8ff6e69060919c2242707c41919c2b06c48e16a6a881480b7525fcccda60",
    "pages": 11,
    "layout": [
      [
        [
          162,
          259
        ],
        [
          278,
          361
        ],
        [
          372,
          486
        ]
      ],
      [
        [
          585,
          619,
          653,
          688,
          722
        ],
        [
          260,
          323,
          385,
          447,
          510
        ],
        [
          335,
          401,
          466,
          532,
          631
        ]
      ],
      [
        102,
        159,
        237,
        296,
        367,
        436,
        525
      ]
    ]
  },
  "H11334": {
    "pdf": "af4d1eff251578697d0d312d092a336301f57c1a9bf4003d7c554bd6a7b301b8",
    "audio": "c401bdf11dfb3d6b78ac5bea77964b0e2586819ee85292ac7d3b6f89cf49d74b",
    "pages": 11,
    "layout": [
      [
        [
          160,
          230
        ],
        [
          245,
          347
        ],
        [
          354,
          472
        ]
      ],
      [
        [
          569,
          603,
          638,
          672,
          706
        ],
        [
          257,
          319,
          382,
          444,
          507
        ],
        [
          335,
          397,
          460,
          522,
          619
        ]
      ],
      [
        106,
        181,
        238,
        295,
        366,
        427,
        525
      ]
    ]
  },
  "H11335": {
    "pdf": "bbb58697727c5a64d6c43f4d95e158c59a9212486458995630548b3848b9f544",
    "audio": "12a86e4657ed33a298bb539493f7732c93438112094aa2b47403b30b2fdb1e67",
    "pages": 14,
    "layout": [
      [
        [
          150,
          255
        ],
        [
          270,
          369
        ],
        [
          380,
          494
        ]
      ],
      [
        [
          592,
          627,
          661,
          695,
          730
        ],
        [
          260,
          323,
          385,
          447,
          510
        ],
        [
          335,
          401,
          466,
          532,
          631
        ]
      ],
      [
        99,
        161,
        241,
        292,
        363,
        432,
        525
      ]
    ]
  }
};
const rect=(p,x,y,r,b)=>[p,x,y,r,b];
const six=(page,ys,xs)=>ys.flatMap(y=>xs.map(x=>[rect(page,x[0],y[0],x[1],y[1])]));
function question(code,n){
 if(!specs[code]||!Number.isInteger(n)||n<1||n>40)return null;
 const v=code==="H10902", [imageRows,rows,bank]=specs[code].layout;
 let prompt=[],choices=[],instruction="",note="";
 if(n<=5){const y=[[348,427],[429,509],[512,591],[595,671],[678,754]][n-1];prompt=[rect(2,180,y[0],329,y[1])];instruction="Nghe và xác định hình ảnh có phù hợp với nội dung được nghe hay không.";}
 else if(n<=10){const page=n<=8?3:4,y=n<=8?[[300,408],[450,550],[593,697]][n-6]:[[104,208],[250,352]][n-9];choices=[[154,278],[279,396],[397,520]].map(x=>[rect(page,x[0],y[0],x[1],y[1])]);instruction="Nghe và chọn hình ảnh phù hợp nhất.";}
 else if(n<=15){choices=six(5,[[154,269],[272,398],[401,510]],[[140,290],[355,510]]);instruction="Nghe đoạn hội thoại và chọn một trong sáu hình ảnh.";}
 else if(n<=20){const y=[[336,369],[397,431],[459,493],[520,554],[582,616]][n-16];choices=[[148,266],[269,387],[389,520]].map(x=>[rect(6,x[0],y[0],x[1],y[1])]);instruction="Nghe và chọn đáp án đúng.";}
 else if(n<=25){const y=[[347,427],[429,509],[511,591],[594,672],[676,754]][n-21];prompt=[rect(7,167,y[0],430,y[1])];instruction="Quan sát hình ảnh và từ cho sẵn. Chọn đúng hoặc sai.";}
 else if(n<=30){const y=rows[0][n-26];prompt=[rect(8,85,y-13,433,y+18)];choices=six(8,imageRows,[[120,285],[325,515]]);instruction="Đọc câu và chọn hình ảnh phù hợp.";if(v&&n===29)note="Tài liệu gốc in lặp số 28; đây là câu 29 theo thứ tự đề.";}
 else if(n<=35){const y=rows[1][n-31];prompt=[rect(9,85,y-15,365,y+18)];const yy=[rows[1][0]-78,...rows[1]];choices=yy.map(t=>[rect(9,366,t-15,535,t+18)]);if(v){choices[4].push(rect(9,85,463,158,496));choices[5].push(rect(9,85,556,161,590));}instruction="Đọc câu và chọn câu đáp lại phù hợp.";}
 else{const idx=n-36,y=rows[2][idx],bottom=idx<4?rows[2][idx+1]-16:746;prompt=[rect(10,85,y-15,525,bottom)];choices=bank.slice(0,6).map((x,j)=>[rect(10,x,164,bank[j+1]-1,200)]);instruction="Chọn từ thích hợp để điền vào chỗ trống.";}
 return {prompt,choices,instruction,note,part:n<=20?"Nghe":"Đọc"};
}
const states=new Map();let enginePromise;
const adaptiveBook=code=>(window.HSKFixedExamData?.books||[]).find(b=>b.code===code&&b.parts&&b.level>=2&&b.level<=6);
const has=code=>!!specs[code]||!!adaptiveBook(code);
const baseQuestion=question;
function activeQuestion(code,n){const b=adaptiveBook(code);if(!b)return baseQuestion(code,n);const part=n<=b.parts[0]?"Nghe":n<=b.parts[0]+b.parts[1]?"Đọc":"Viết";return {prompt:[],choices:[],part,instruction:part==="Viết"?"Đọc yêu cầu gốc và nhập bài viết.":part==="Nghe"?"Nghe audio và chọn đáp án.":"Đọc nội dung và chọn đáp án.",adaptive:true};}
function engine(){
 if(!enginePromise)enginePromise=import("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs").then(m=>{m.GlobalWorkerOptions.workerSrc="https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";return m;}).catch(e=>{enginePromise=null;throw e;});return enginePromise;
}
function current(code){if(!states.has(code))states.set(code,{code,pdf:null,audio:null,pages:new Map(),pending:{},errors:{}});return states.get(code);}
function visible(code){return document.querySelector('.exam-native-shell[data-code="'+code+'"]');}
async function digest(bytes){const h=await crypto.subtle.digest("SHA-256",bytes);return Array.from(new Uint8Array(h),b=>b.toString(16).padStart(2,"0")).join("");}
async function accept(s,kind,bytes){
 if(specs[s.code]&&await digest(bytes)!==specs[s.code][kind])throw Error("Tệp không khớp bản gốc của mã đề này.");
 if(kind==="pdf"){const lib=await engine();const loaded=await lib.getDocument({data:new Uint8Array(bytes),isEvalSupported:false,cMapUrl:"https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/cmaps/",cMapPacked:true,standardFontDataUrl:"https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/standard_fonts/"}).promise;if(specs[s.code]&&loaded.numPages!==specs[s.code].pages)throw Error("Sai số trang của tài liệu.");if(adaptiveBook(s.code))s.map=await window.HSKExamAdaptive.build(adaptiveBook(s.code),loaded);s.pdf=loaded;s.pages.clear();}
 else{s.audio=URL.createObjectURL(new Blob([bytes],{type:"audio/mpeg"}));}
}
function setStatus(s){
 const el=visible(s.code);if(!el)return;
 const status=el.querySelector(".exam-source-status");
 if(status)status.textContent=s.pdf&&s.audio?(adaptiveBook(s.code)?(adaptiveBook(s.code).key?"Đã đối chiếu mã đề, khóa đáp án và vị trí câu.":"Đã đối chiếu mã đề và vị trí câu; tự đối chiếu đáp án.")+" Audio theo nguồn đã chọn.":"Đề và audio đã được xác thực."):Object.values(s.pending).some(Boolean)?"Đang nạp tài liệu gốc…":Object.values(s.errors).filter(Boolean).join(" · ")||"Cần nạp đúng đề PDF và MP3.";
 const details=el.querySelector(".exam-source-details");if(details)details.open=!(s.pdf&&s.audio);
 const audio=el.querySelector("#examNativeAudio");if(audio&&s.audio&&audio.getAttribute("src")!==s.audio)audio.src=s.audio;
 const p=el.querySelector(".exam-file-pdf");if(p)p.textContent=s.pdf?"PDF: đã xác thực":"PDF: chưa nạp";
 const a=el.querySelector(".exam-file-audio");if(a)a.textContent=s.audio?(adaptiveBook(s.code)?"MP3: đã nạp":"MP3: đã xác thực"):"MP3: chưa nạp";
}
async function getPageCanvas(s,pageNo){
 if(!s.pages.has(pageNo))s.pages.set(pageNo,(async()=>{const page=await s.pdf.getPage(pageNo),vp=page.getViewport({scale:2});const canvas=document.createElement("canvas");canvas.width=Math.ceil(vp.width);canvas.height=Math.ceil(vp.height);const context=canvas.getContext("2d");await page.render({canvasContext:context,viewport:vp}).promise;return canvas;})().catch(e=>{s.pages.delete(pageNo);throw e;}));
 return s.pages.get(pageNo);
}
async function paint(code,onReady){
 const el=visible(code);if(!el)return;const s=current(code);setStatus(s);
 const room=el.querySelector(".exam-native-room");if(!room)return;
 const auto=room.querySelector(".exam-adaptive-content");
 if(!s.pdf||!s.audio){room.querySelectorAll("[data-native-enable]").forEach(b=>b.disabled=true);return;}
 try{
  if(auto){const q=s.map?.[Number(auto.dataset.question)];if(!q)throw Error("Missing question map");auto.replaceChildren(...q.prompt.map(r=>{const node=document.createElement("canvas");node.className="exam-crop";node.dataset.crop=JSON.stringify(r);node.setAttribute("role","img");node.setAttribute("aria-label","Nội dung câu hỏi từ đề gốc");return node;}));const instruction=room.querySelector(".exam-instruction");if(instruction)instruction.textContent=q.instruction+(q.note?" "+q.note:"");}
  const nodes=Array.from(room.querySelectorAll("canvas[data-crop]"));
  await Promise.all(nodes.map(async node=>{const [p,x,y,r,b]=JSON.parse(node.dataset.crop),src=await getPageCanvas(s,p);if(!node.isConnected)return;node.width=Math.round((r-x)*2);node.height=Math.round((b-y)*2);node.getContext("2d").drawImage(src,x*2,y*2,node.width,node.height,0,0,node.width,node.height);node.dataset.rendered="true";}));
  if(!room.isConnected)return;
  room.querySelectorAll("[data-native-enable]").forEach(b=>b.disabled=false);
  const loading=room.querySelector(".exam-native-loading");if(loading)loading.hidden=true;
  if(typeof onReady==="function")onReady(code);
 }catch(e){const loading=room.querySelector(".exam-native-loading");if(loading){loading.hidden=false;loading.textContent="Không thể hiển thị câu hỏi. Kiểm tra tài liệu hoặc tải lại trang.";}room.querySelectorAll("[data-native-enable]").forEach(b=>b.disabled=true);console.error("HSK source rendering failed",e);}
}
async function load(s,kind,file,onReady){
 if(s.pending[kind]||s[kind])return;
 s.pending[kind]=true;s.errors[kind]="";setStatus(s);
 try{
  let bytes;
  if(file){if(kind==="audio"&&adaptiveBook(s.code)&&!file.name.toUpperCase().includes(s.code))throw Error("Tên MP3 cần chứa đúng mã đề "+s.code+".");bytes=await file.arrayBuffer();}
  else{
   const response=await fetch("/api/exam-source/"+s.code+"?kind="+kind,{credentials:"omit",cache:"no-store",signal:AbortSignal.timeout(18000)});
   if(!response.ok)throw Error("Không tải được tài liệu công khai từ Drive.");
   bytes=await response.arrayBuffer();
  }
  await accept(s,kind,bytes);
 }catch(e){s.errors[kind]=(kind==="pdf"?"PDF: ":"MP3: ")+(file?e.message:e.message+" Hãy chọn bản gốc tại đây.");}
 finally{s.pending[kind]=false;setStatus(s);await paint(s.code,onReady);}
}
function mount(code,onReady){
 const el=visible(code);if(!el||!has(code))return;
 const s=current(code);setStatus(s);
 for(const kind of ["pdf","audio"]){
  const input=el.querySelector('input[data-native-file="'+kind+'"]');if(input)input.onchange=()=>{if(input.files[0])load(s,kind,input.files[0],onReady);};
  if(!s[kind]&&!s.pending[kind]&&!s.errors[kind])load(s,kind,null,onReady);
 }
 paint(code,onReady);
}
window.HSKExamNative={has,question:activeQuestion,ready:code=>{const s=states.get(code);return !!(s&&s.pdf&&s.audio);},mount,paint};
})();