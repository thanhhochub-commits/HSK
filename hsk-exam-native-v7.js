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
Object.assign(specs,{"H20901":{"pages":18,"pdf":"9a74742f0a052c755ddf9819e010b1e2ca1bf3be8bb168207330ac2e736080f2","audio":"e6d84aa99f1b3f1b834004cb55bd4803ca6ccadfc59415277f70d6307557d1e1","layout2":[0,622,374,499,624,101,226,462]},"H20902":{"pages":18,"pdf":"38305b5a786f0b174e38ce076f19ae4ad885d6e0aa288ba5d10f3436f6aea815","audio":"2d09abbe8efa245e5b29e51583191a432a473d6046707f81121db5357fbdc436","layout2":[0,591,358,483,639,101,226,462]},"H21003":{"pages":18,"pdf":"c0055c84ddd697646755fb77f4dcc14eb8709d6c67dc416625302f7ba61dfa84","audio":"14dc54ff7f6337db53057ffa8cf1d471337d0e397549c838191fa0db1d59d36a","layout2":[0,591,358,483,608,101,226,462]},"H21004":{"pages":18,"pdf":"5fa0611872af9aa2fb21d597288e18a533273292ba74c9d3ce3e3e4d1c1bd014","audio":"115b0cc0d9ee1b543885f696d8fb3962a55018982aacd25f6026ba2376fe5a87","layout2":[0,591,358,483,608,101,226,462]},"H21005":{"pages":18,"pdf":"71d1ed5dad582dd2559b8f70a5f2707c076533aca50612b2d78cc8897a3216fc","audio":"bc9676464e39d7274856ec8d5e729ab69a83272250a6e02b2f8274f35ba0bd3e","layout2":[0,591,358,483,608,101,226,462]},"H21006":{"pages":14,"pdf":"cf8d55736a26a12b07c212f296770f041586ccf8fc67c314193dff830552a010","audio":"d9ac4f4ac7ca96de79d0bb72298dcc8f849911383510eec38ca620e2f9879527","layout2":[0,591,358,483,608,101,226,444]},"H21329":{"pages":15,"pdf":"a6ec9a5ab7329e71648810f314ec34aaa9da4b79e9dee43390e6bfe8b333859c","audio":"cba272369a6f37f48bb73d12ecb9bbc834e4fc4a3076b31f3ae72f8f590c6ca0","layout2":[1,588,358,455,583,101,229,444]},"H21330":{"pages":15,"pdf":"e990edad226ee2069ecfb53bd3a61bed573a2d6128f925ba43d9a4fd36775507","audio":"8111556a2dd4f71b8595ea0d6ab117b12447b0acb5405c4d32e4fbeec18c4ce7","layout2":[1,588,358,486,583,101,229,444]},"H21331":{"pages":15,"pdf":"2bca86913da6d634a4b223f567f224357376970a047c76f72d770d575f37ea89","audio":"97d71e8f20e88cb4e04c99a1128a55ef9a44c1d64b1ace88d778f4d5d432d356","layout2":[1,588,358,486,614,101,229,444]},"H21332":{"pages":15,"pdf":"c142f92ffafc3dab0b46d9c3e38ad3fb50d889cd3da9ce884c239eb12f7a4a78","audio":"9ae0a01365f7ab5093fb980fa89f6ddfee5a75420d2fbd2faa21e1bf83cf144e","layout2":[1,619,358,486,614,101,229,444]},"H21334":{"pages":15,"pdf":"6e1f31dca8e9b7e44e308ef1d9995f3b8e37ac3f1745dcc40e8e6cc643ce2a55","audio":"08070a507f940769a3955dcc09cebfd042af64b4f21d7cfde27c8c584dde63ce","layout2":[1,619,358,486,614,101,229,444]},"H21335":{"pages":19,"pdf":"ecb6a926d939f0ec975df48ea103fc13d2071ed692404af7071b411718e30d5a","audio":"60c2766128f7b94c3621d044c8f0ff53adbbef19b3d50ff80282874766df99eb","layout2":[1,588,358,455,583,101,232,425]}});
const rect=(p,x,y,r,b)=>[p,x,y,r,b];
const six=(page,ys,xs)=>ys.flatMap(y=>xs.map(x=>[rect(page,x[0],y[0],x[1],y[1])]));
function question2(code,n){
 if(!Number.isInteger(n)||n<1||n>60)return null;
 const [shift,last45,y46,y47,y48,y49,y50,y56]=specs[code].layout2;
 let prompt=[],choices=[],instruction="";
 const box=(page,x,y,r,b)=>rect(page,x,y,r,b);
 const bankImages=(page,ys,num)=>six(page,ys,[[143,292],[345,501]]).slice(0,num);
 if(n<=10){const ys=n<=5?[[348,423],[427,507],[510,589],[592,674],[676,755]][n-1]:[[103,188],[190,274],[276,358],[360,442],[444,528]][n-6];prompt=[box(n<=5?2:3,173,ys[0],364,ys[1])];instruction="Nghe và xác định hình ảnh đúng hay sai.";}
 else if(n<=15){choices=bankImages(4,[[151,265],[269,393],[395,505]],6);instruction="Nghe hội thoại và chọn một trong sáu hình ảnh.";}
 else if(n<=20){choices=bankImages(5,[[117,236],[239,357],[362,470]],5);instruction="Nghe hội thoại và chọn một trong năm hình ảnh.";}
 else if(n<=35){const y=n<=30?[353,395,438,480,523,566,608,651,693,736][n-21]:[435,479,523,567,611][n-31];const columns=n<=30?[[148,268],[269,389],[390,540]]:[[147,276],[277,405],[406,540]];choices=columns.map(([l,r])=>[box(n<=30?6:7,l,y-14,r,y+20)]);instruction="Nghe và chọn đáp án đúng.";}
 else if(n<=40){const y=[588,622,657,691,725][n-36];prompt=[box(8+shift,85,y-14,535,y+19)];choices=bankImages(8+shift,[[174,279],[281,392],[395,493]],6);instruction="Đọc câu và chọn hình ảnh phù hợp.";}
 else if(n<=45){const ys=[338,401,shift?463:466,shift?525:528,last45],i=n-41,y=ys[i];prompt=[box(9+shift,100,160,535,207),box(9+shift,85,y-15,535,i<4?ys[i+1]-15:750)];instruction="Đọc câu và chọn từ trong ngân hàng A–F.";}
 else if(n<=50){const i=n-46,ys=[y46,y47,y48,y49,y50],p=(n<=48?10:11)+shift;prompt=[box(p,85,ys[i]-15,535,(n===48||n===50)?756:ys[i+1]-15)];instruction="Đọc đoạn văn và xác định nhận định đúng hay sai.";}
 else if(n<=55){const y=[553,596,639,683,726][n-51];prompt=[box(12+shift,85,155,535,440),box(12+shift,85,y-14,535,y+20)];instruction="Chọn câu đáp lại phù hợp trong ngân hàng A–F.";}
 else{const y=Math.round(y56+(n-56)*43.25);prompt=[box(13+shift,85,140,535,y56-25),box(13+shift,85,y-14,535,y+21)];instruction="Chọn câu đáp lại phù hợp trong ngân hàng A–E.";}
 return {prompt,choices,instruction,note:"",part:n<=35?"Nghe":"Đọc"};
}

function question(code,n){
 if(specs[code]?.layout2)return question2(code,n);
 if(!specs[code]||!Number.isInteger(n)||n<1||n>40)return null;
 const v=code==="H10902", [imageRows,rows,bank]=specs[code].layout;
 let prompt=[],choices=[],instruction="",note="";
 if(n<=5){const y=[[348,427],[429,509],[512,591],[595,671],[678,754]][n-1];prompt=[rect(2,180,y[0],329,y[1])];instruction="Nghe và xác định hình ảnh có phù hợp với nội dung được nghe hay không.";}
 else if(n<=10){const page=n<=8?3:4,y=n<=8?[[300,408],[450,550],[593,697]][n-6]:[[104,208],[250,352]][n-9];choices=[[154,278],[279,396],[397,520]].map(x=>[rect(page,x[0],y[0],x[1],y[1])]);instruction="Nghe và chọn hình ảnh phù hợp nhất.";}
 else if(n<=15){choices=six(5,[[154,269],[272,398],[401,510]],[[140,290],[355,510]]);instruction="Nghe đoạn hội thoại và chọn một trong sáu hình ảnh.";}
 else if(n<=20){const y=[[336,369],[397,431],[459,493],[520,554],[582,616]][n-16];choices=[[148,266],[269,387],[389,520]].map(x=>[rect(6,x[0],y[0],x[1],y[1])]);instruction="Nghe và chọn đáp án đúng.";}
 else if(n<=25){const y=[[347,427],[429,509],[511,591],[594,672],[676,754]][n-21];prompt=[rect(7,167,y[0],430,y[1])];instruction="Quan sát hình ảnh và từ cho sẵn. Chọn đúng hoặc sai.";}
 else if(n<=30){const y=rows[0][n-26];prompt=[rect(8,85,y-13,433,y+18)];choices=six(8,imageRows,[[120,285],[325,515]]);instruction="Đọc câu và chọn hình ảnh phù hợp.";if(v&&n===29)note="Câu 29 theo thứ tự bài thi.";}
 else if(n<=35){const y=rows[1][n-31];prompt=[rect(9,85,y-15,365,y+18)];const yy=[rows[1][0]-78,...rows[1]];choices=yy.map(t=>[rect(9,366,t-15,535,t+18)]);if(v){choices[4].push(rect(9,85,463,158,496));choices[5].push(rect(9,85,556,161,590));}instruction="Đọc câu và chọn câu đáp lại phù hợp.";}
 else{const idx=n-36,y=rows[2][idx],bottom=idx<4?rows[2][idx+1]-16:746;prompt=[rect(10,85,y-15,525,bottom)];choices=bank.slice(0,6).map((x,j)=>[rect(10,x,164,bank[j+1]-1,200)]);instruction="Chọn từ thích hợp để điền vào chỗ trống.";}
 return {prompt,choices,instruction,note,part:n<=20?"Nghe":"Đọc"};
}
const states=new Map();let enginePromise;
const hasWeb=code=>!!window.HSKExamHTML?.has(code);
const mapFiles={3:"hsk-native-map-3-v75.txt",4:"hsk-native-map-4-v75.txt",5:"hsk-native-map-5-v75.txt",6:"hsk-native-map-6-v75.txt"};
const mapPromises=new Map();
const mappedBook=code=>(window.HSKFixedExamData?.books||[]).find(b=>b.code===code&&b.level>=3&&b.level<=6&&b.parts);
const has=code=>Object.prototype.hasOwnProperty.call(specs,code)||!!mappedBook(code);
function activeQuestion(code,n){
 const b=mappedBook(code);if(!b)return question(code,n);
 if(!Number.isInteger(n)||n<1||n>b.parts.reduce((a,v)=>a+v,0))return null;
 const part=n<=b.parts[0]?"Nghe":n<=b.parts[0]+b.parts[1]?"Đọc":"Viết";
 const grouped=code==="H51113"||b.level===3&&n<=10||b.level===6&&n>=71&&n<=80;
 return {prompt:[],choices:[],mapped:true,part,instruction:part==="Viết"?"Đọc yêu cầu và nhập bài viết của bạn.":part==="Nghe"?"Nghe audio của đúng mã đề rồi chọn đáp án.":"Đọc nội dung và chọn đáp án tương ứng.",note:grouped?"Một số câu dùng chung hình ảnh, đoạn văn hoặc nhóm trang. Làm theo số câu đang chọn.":""};
}
async function mapping(code){
 const b=mappedBook(code);if(!b)throw Error("Mã đề không có bản đồ.");
 if(!mapPromises.has(b.level))mapPromises.set(b.level,(async()=>{
  const r=await fetch(mapFiles[b.level]+"?v=20261202-v75",{cache:"no-cache"});
  if(!r.ok)throw Error("Không tải được bản đồ câu hỏi.");
  const bytes=Uint8Array.from(atob((await r.text()).trim()),c=>c.charCodeAt(0));
  const json=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate"))).text();
  return JSON.parse(json);
 })().catch(e=>{mapPromises.delete(b.level);throw e;}));
 const m=(await mapPromises.get(b.level))[code],total=b.parts.reduce((a,v)=>a+v,0);
 if(!m||!Number.isInteger(m[0])||!/^[a-f0-9]{64}$/.test(m[1])||m[2].length!==total||m[2].some(rs=>!rs.length||rs.some(r=>r.length!==5||r[0]<1||r[0]>m[0]||r[1]<0||r[2]<0||r[3]<=r[1]||r[4]<=r[2]||r[3]>595||r[4]>842)))throw Error("Bản đồ câu hỏi không hợp lệ.");
 return m;
}
function engine(){
 if(!enginePromise)enginePromise=import("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs").then(m=>{m.GlobalWorkerOptions.workerSrc="https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";return m;}).catch(e=>{enginePromise=null;throw e;});return enginePromise;
}
function current(code){if(!states.has(code))states.set(code,{code,pdf:null,audio:null,pages:new Map(),pending:{},errors:{}});return states.get(code);}
function visible(code){return document.querySelector('.exam-native-shell[data-code="'+code+'"]');}
async function digest(bytes){const h=await crypto.subtle.digest("SHA-256",bytes);return Array.from(new Uint8Array(h),b=>b.toString(16).padStart(2,"0")).join("");}
async function accept(s,kind,bytes){
 const mapped=mappedBook(s.code),m=mapped&&kind==="pdf"?await mapping(s.code):null;
 const a4=kind==="pdf"?window.HSKA4Papers?.papers[s.code]:null;
 const actualHash=(!mapped||kind==="pdf")?await digest(bytes):null;
 const prepared=!!(a4&&actualHash===a4.sha);
 if((!mapped||kind==="pdf")&&!prepared&&actualHash!==(m?m[1]:specs[s.code][kind]))throw Error("Tệp không khớp mã đề hoặc bản A4 đã xác thực.");if(mapped&&kind==="audio"){const a=new Uint8Array(bytes);if(!(String.fromCharCode(...a.slice(0,3))==="ID3"||a[0]===255&&(a[1]&224)===224))throw Error("Tệp âm thanh không hợp lệ.");}
 if(kind==="pdf"){const lib=await engine();const next=await lib.getDocument({data:new Uint8Array(bytes),isEvalSupported:false,cMapUrl:"https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/cmaps/",cMapPacked:true,standardFontDataUrl:"https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/standard_fonts/"}).promise;
 if(next.numPages!==(prepared?a4.count:(m?m[0]:specs[s.code].pages))){await next.destroy();throw Error("Nội dung không khớp với mã đề.");}
 s.pdf=prepared?window.HSKA4Papers.wrap(next,a4):next;s.a4Spec=a4;s.prepared=prepared;if(m)s.map=m[2];s.pages.clear();s.pageReady=false;}
 else{s.audio=URL.createObjectURL(new Blob([bytes],{type:"audio/mpeg"}));}
}
function setStatus(s){
 const el=visible(s.code);if(!el)return;
 const status=el.querySelector(".exam-source-status"),documentReady=hasWeb(s.code);
 if(status)status.textContent=documentReady&&s.audio?(mappedBook(s.code)?"Nội dung đề và bài nghe đã sẵn sàng.":"Bài thi đã sẵn sàng."):Object.values(s.pending).some(Boolean)?"Đang tải bài thi…":Object.values(s.errors).filter(Boolean).join(" · ")||"Bài thi chưa tải được. Hãy thử lại hoặc nạp nội dung hợp lệ.";
 const details=el.querySelector(".exam-source-details");if(details)details.open=!(documentReady&&s.audio);
 const audio=el.querySelector("#examNativeAudio");if(audio&&s.audio&&audio.getAttribute("src")!==s.audio)audio.src=s.audio;
 const p=el.querySelector(".exam-file-pdf");if(p)p.textContent=hasWeb(s.code)?"Nội dung web: đã nạp":"Nội dung đề: chưa tải";
 const a=el.querySelector(".exam-file-audio");if(a)a.textContent=s.audio?(mappedBook(s.code)?"MP3: đã nạp":"MP3: đã xác thực"):"MP3: chưa nạp";
}
// Native question display reuses the existing coordinate maps and the exact
// source JSON; the full source remains accessible when a mapping is incomplete.
async function mountQuestion(code,el){
 const paper=el.querySelector(".exam-native-paper[data-question]"),room=el.querySelector(".exam-independent-room");
 const slot=paper?.querySelector("[data-question-content]");
 if(!paper||!room||!slot||slot.dataset.state)return;
 const api=window.HSKExamHTML,n=Number(paper.dataset.question);
 if(!api?.region||!Number.isInteger(n)||n<1)return;
 slot.dataset.state="loading";
 room.classList.add("exam-question-mode");room.classList.remove("exam-question-source-open");
 slot.textContent="Đang tải câu hỏi…";
 try{
  const pack=await api.get(code);
  if(!pack)throw Error("No source pack");
  let prompt,choices=[];
  const mapped=mappedBook(code);
  if(mapped){
   const m=await mapping(code);
   if(pack.sourceSha256!==m[1])throw Error("Source hash mismatch");
   prompt=m[2][n-1];
  }else{
   const q=question(code,n);
   if(!q||pack.sourceSha256!==specs[code]?.pdf)throw Error("Source hash mismatch");
   prompt=q.prompt;choices=q.choices;
  }
  if(!paper.isConnected)return;
  const make=rects=>{
   const nodes=(rects||[]).map(r=>api.region(pack,r));
   if(nodes.some(x=>!x))throw Error("Missing source region");
   return nodes;
  };
  const content=make(prompt),optionNodes=choices.map(make),buttons=Array.from(paper.querySelectorAll("[data-action=examPick]"));
  if((!content.length&&!optionNodes.length)||(optionNodes.length&&optionNodes.length!==buttons.length))throw Error("Incomplete question mapping");
  const source=document.createElement("small");source.className="exam-question-credit";source.textContent=pack.source;
  const toggle=document.createElement("button");toggle.type="button";toggle.className="btn secondary sm exam-question-source-toggle";toggle.textContent="Xem nội dung đề liên quan";toggle.setAttribute("aria-expanded","false");
  toggle.onclick=()=>{const open=room.classList.toggle("exam-question-source-open");toggle.setAttribute("aria-expanded",String(open));toggle.textContent=open?"Ẩn nội dung đề liên quan":"Xem nội dung đề liên quan";};
  const first=prompt?.[0]?.[0]??choices?.[0]?.[0]?.[0];
  if(first&&Number.isInteger(first)){
   toggle.addEventListener("click",()=>{
    if(!room.classList.contains("exam-question-source-open"))return;
    const input=room.querySelector("[data-reader-page]");
    const spec=window.HSKA4Papers?.papers[code];
    if(input&&!input.disabled&&spec){input.value=first-spec.first+1;input.dispatchEvent(new Event("change",{bubbles:true}));}
   });
  }
  slot.replaceChildren(...content,source,toggle);
  if(!optionNodes.length){const values=api.choiceTexts?.(slot,n,buttons.map(b=>b.dataset.value));if(values){buttons.forEach((b,i)=>{const t=document.createElement("span");t.className="exam-choice-text";t.lang="zh-Hans";t.textContent=values[i];b.append(t);});paper.classList.add("exam-question-has-options");}}
  optionNodes.forEach((nodes,i)=>{const wrap=document.createElement("span");wrap.className="exam-question-choice-content";wrap.append(...nodes);buttons[i].append(wrap);});
  if(optionNodes.length)paper.classList.add("exam-question-has-options");
  slot.dataset.state="ready";room.classList.add("exam-question-mode");
 }catch(e){
  if(!paper.isConnected)return;
  slot.dataset.state="fallback";
  room.classList.remove("exam-question-mode");
  slot.textContent="Câu này chưa có bản ghép riêng đủ tin cậy. Nội dung web liên quan được hiển thị trong khung đọc; không thay thế bằng ảnh hoặc PDF.";
  slot.classList.add("exam-question-notice");
 }
}
function refreshAnswers(code,onReady){
 const el=visible(code),s=current(code);if(!el)return;const ready=!!(hasWeb(code)&&s.audio&&s.pageReady);if(hasWeb(code))void mountQuestion(code,el);
 el.querySelectorAll("[data-native-enable]").forEach(b=>b.disabled=!ready);
 const submit=el.querySelector('[data-action="finishExam"]');if(submit)submit.disabled=!ready;
 if(ready&&typeof onReady==="function")onReady(code);
}
async function paint(code,onReady){
 const el=visible(code);if(!el)return;const s=current(code);setStatus(s);
 const reader=el.querySelector('[data-page-reader="native"]');if(!reader)return;
 const spec=window.HSKA4Papers?.papers[code];if(!spec)return;
 if(!s.readerPage){try{s.readerPage=Number(sessionStorage.getItem("hsk-reader:"+code))||spec.first;}catch(e){s.readerPage=spec.first;}}
 refreshAnswers(code,onReady);
 return window.HSKExamPages.bind(reader,{min:spec.first,max:spec.last,page:s.readerPage,zoom:s.readerZoom,onPage:n=>{s.readerPage=n;try{sessionStorage.setItem("hsk-reader:"+code,String(n));}catch(e){}},onZoom:z=>{s.readerZoom=z;},onReady:()=>{s.pageReady=true;setStatus(s);refreshAnswers(code,onReady);},onError:()=>{s.pageReady=false;setStatus(s);refreshAnswers(code,onReady);}});
}
async function load(s,kind,file,onReady){
 if(kind!=="audio")return;
 if(!file&&(s.pending[kind]||s[kind]))return;if(file&&kind!=="pdf"&&(s.pending[kind]||s[kind]))return;
 const token=(s.requests?.[kind]||0)+1;(s.requests||={})[kind]=token;
 s.pending[kind]=true;s.errors[kind]="";setStatus(s);
 try{
  let bytes;
  if(file){if(mappedBook(s.code)&&kind==="audio"&&!file.name.toUpperCase().includes(s.code))throw Error("Tên tệp MP3 phải chứa mã đề "+s.code+".");bytes=await file.arrayBuffer();}
  else{
   const response=await fetch("/api/exam-source/"+s.code+"?kind="+kind,{credentials:"omit",cache:"no-store",signal:AbortSignal.timeout(18000)});
   if(!response.ok)throw Error("Chưa tải được nội dung bài thi.");
   bytes=await response.arrayBuffer();
  }
  if(s.requests[kind]!==token)return;
  if(kind==="pdf"){const next={...s,pages:new Map()};await accept(next,kind,bytes);if(s.requests[kind]!==token){await next.pdf.destroy();return;}const old=s.pdf;Object.assign(s,{pdf:next.pdf,a4Spec:next.a4Spec,prepared:next.prepared,map:next.map,pages:next.pages,pageReady:false});if(old)await old.destroy().catch(()=>{});}
  else await accept(s,kind,bytes);
 }catch(e){if(s.requests[kind]===token)s.errors[kind]=(kind==="pdf"?"PDF: ":"MP3: ")+(file?e.message:e.message+" Hãy thử lại hoặc nạp nội dung hợp lệ.");}
 finally{if(s.requests[kind]===token){s.pending[kind]=false;setStatus(s);await paint(s.code,onReady);}}
}
function mount(code,onReady){
 const el=visible(code);if(!el||!has(code))return;
 const s=current(code);setStatus(s);
 for(const kind of ["audio"]){
  const input=el.querySelector('input[data-native-file="'+kind+'"]');if(input)input.onchange=()=>{if(input.files[0])load(s,kind,input.files[0],onReady);input.value="";};
  if(!s[kind]&&!s.pending[kind]&&!s.errors[kind]&&!(kind==="pdf"&&hasWeb(code)))load(s,kind,null,onReady);
 }
 paint(code,onReady);
}
window.HSKExamNative={has,question:activeQuestion,ready:code=>{const s=states.get(code);return !!(s&&hasWeb(code)&&s.audio&&s.pageReady);},mount,paint,refreshAnswers};
})();