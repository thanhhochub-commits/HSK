/* HSK HeZi learning tools: translator, mistake notebook, placement test, study plan, stroke order, pinyin chart.
   The app hands over its helpers through HSKPlus.init(); games live in hsk-games-v1.js and use the same object. */
(function(){
"use strict";
let A=null,lastPage="";
const $=(q,r=document)=>r.querySelector(q),pages={},acts={},mounts={},titles={};
const S=()=>{const s=A.state;const p=s.plus||(s.plus={});p.mist||(p.mist=[]);p.tr||(p.tr=[]);p.strokes||(p.strokes={});p.best||(p.best={});return p;};
const param=k=>new URLSearchParams(location.hash.split("?")[1]||"").get(k);
const shuffle=l=>{for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]];}return l;};
const gloss=v=>String(v||"").split(/[;；(（]/)[0].replace(/^từ\/Phó từ\s*/i,"").trim()||String(v||"");
// Imported rows whose meaning is garbled ("H ai") or run into the next row ("Tiền Trước, phía trước") stay out of questions.
const noisy=(k,v)=>/[()\/]|\s,|\p{Ll} \p{Lu}/u.test(v)||/(^|\s)[bcdđghklmnpqrstvx](?=\s|$)/iu.test(v);
const btn=(label,act,attrs,cl)=>'<button type="button" class="btn '+(cl||"")+'" data-hp="'+act+'" '+(attrs||"")+'>'+label+'</button>';
const link=(label,to,cl)=>'<button type="button" class="btn '+(cl||"")+'" data-action="nav" data-to="'+to+'">'+label+'</button>';
const HP=window.HSKPlus={
 $,S,param,shuffle,gloss,btn,link,pages,acts,mounts,titles,
 get A(){return A;},
 init(api){A=api;},
 page(n){const t=titles[n](),html=pages[n]();return (t?A.head(t[0],t[1]):"")+'<div id="hpRoot" class="hp hp-'+n+'">'+html+'</div>';},
 paint(){const r=$("#hpRoot"),n=A.urlPage();if(r&&pages[n]){r.innerHTML=pages[n]();mounts[n]?.();}},
 mounted(n){if(lastPage&&lastPage!==n)HP.left?.(lastPage);lastPage=n;mounts[n]?.();},
 load(src){const got=HP.load[src];return got||(HP.load[src]=new Promise((ok,no)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>{delete HP.load[src];s.remove();no(Error("load"));};document.head.appendChild(s);}));},
 /* Speaks only when a Chinese voice exists; used by games, where an alert would interrupt play. */
 quiet(t){return window.HSKSpeech.play(t,{rate:.9});},
 pool(level){const l=A.vlevel(Number(level));HP.pool.c||(HP.pool.c={});return HP.pool.c[l]||(HP.pool.c[l]=A.words().filter(w=>w.level===l&&!w.flagged&&/^[\u3400-\u9fff]{1,4}$/.test(w.h)&&/^[\p{L}' ]+$/u.test(w.p)&&gloss(w.v).length<=42&&!noisy(w.level+w.h,gloss(w.v))));},
 ask(w,type,pool){
  const f={hv:x=>gloss(x.v),vh:x=>x.h,hp:x=>x.p}[type],opts=[f(w)];
  for(let i=0;i<200&&opts.length<4;i++){const x=pool[Math.floor(Math.random()*pool.length)];if(!opts.includes(f(x))&&gloss(x.v)!==gloss(w.v)&&x.h!==w.h)opts.push(f(x));}
  const right=opts[0];shuffle(opts);
  return {type,opts,a:opts.indexOf(right),ask:type==="vh"?gloss(w.v):w.h,label:{hv:"Từ này nghĩa là gì?",vh:"Từ nào có nghĩa này?",hp:"Phiên âm nào đúng?"}[type],w};
 },
 optsHtml(q,act,chosen){return '<div class="hp-opts">'+q.opts.map((o,i)=>'<button type="button" class="hp-opt'+(chosen==null?"":i===q.a?" is-right":i===chosen?" is-wrong":" is-off")+'" data-hp="'+act+'" data-i="'+i+'" '+(chosen==null?"":"disabled")+' '+(q.type==="vh"||q.zh?'lang="zh-CN"':"")+'><kbd>'+(i+1)+'</kbd><span>'+A.esc(o)+'</span></button>').join("")+'</div>';},
 miss(x){
  const l=S().mist,i=l.findIndex(y=>y.k===x.k),old=i>=0?l.splice(i,1)[0]:null;
  l.unshift({...x,n:(old?.n||0)+1,ok:0,at:Date.now()});if(l.length>400)l.length=400;A.save();
 },
 missWord(w,src){if(w?.h)HP.miss({k:"w:"+w.h,t:"word",h:w.h,p:w.p,v:w.v,level:w.level,src});},
 missQ(q,opts,a,why,src){if(q&&opts?.length>1&&opts[a]!=null)HP.miss({k:"q:"+String(q).slice(0,160)+"|"+String(opts[a]).slice(0,80),t:"q",q:String(q),opts:opts.map(String),a,why:why?String(why):"",src});},
 missExam(code,title,wrongs){for(const w of wrongs)if(/^Bạn chọn: ./.test(w.ex))HP.miss({k:"e:"+code+":"+w.number,t:"exam",code,title,no:w.number+1,your:w.ex.slice(10),ans:w.correct,src:"Đề thi"});}
};
const esc=x=>A.esc(x),ic=k=>A.ic(k);

/* ---------- translator ---------- */
const T={to:"zh",text:"",out:"",py:"",busy:false,err:""};
titles.translate=()=>["Dịch Việt – Trung","Dịch hai chiều, kèm pinyin, giọng đọc và nghĩa từng từ."];
const low=x=>x.charAt(0).toLowerCase()+x.slice(1);
const HAN=/\p{Script=Han}/u;
function dict(text){
 const q=text.trim();if(!q)return [];const words=A.words();
 if(HAN.test(q))return words.filter(w=>w.h===q).slice(0,3);
 const n=A.norm(q);if(n.length<2)return [];
 return words.filter(w=>String(w.v).split(/[;,；/]/).some(v=>A.norm(v)===n)).slice(0,6);
}
function split(zh){
 const m=HP.byHan||(HP.byHan=new Map(A.words().slice().reverse().map(w=>[w.h,w]))),out=[],seen=new Set();
 for(let i=0;i<zh.length;){let n=Math.min(6,zh.length-i),w=null;for(;n>0;n--){w=m.get(zh.slice(i,i+n));if(w)break;}if(w&&!seen.has(w.h)){seen.add(w.h);out.push(w);}i+=w?n:1;}
 return out;
}
const wordRow=w=>'<li><button type="button" class="hp-say" data-hp="say" data-t="'+esc(w.h)+'" aria-label="Nghe '+esc(w.h)+'">'+ic("audio")+'</button><b lang="zh-CN">'+esc(w.h)+'</b><i>'+esc(w.p)+'</i><span>'+esc(w.v)+'</span><em>'+A.levelLabel(w.level)+'</em></li>';
let review=null;
const chinese=()=> (HAN.test(T.text)?T.text:T.to==="zh"?T.out:"").trim();
acts.trGrammar=async()=>{
 const text=chinese();
 if(!HAN.test(text)||review?.pending)return;
 const job=review={text,pending:true,result:"Đang kiểm tra…"};
 sidePaint();
 try{
  const response=await fetch("/api/translate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text,to:"vi",mode:"grammar"}),signal:AbortSignal.timeout(40000)});
  const data=await response.json();
  if(!response.ok||!data.text)throw Error(data.error);
  job.result=data.text;
 }catch(error){
  job.result=error.message==="quota"?"Đã hết lượt kiểm tra hôm nay.":"Chưa kiểm tra được. Vui lòng thử lại.";
 }
 job.pending=false;
 if(review===job)sidePaint();
};
function trSide(){
 if(review?.text!==chinese())review=null;

 const zh=T.to==="zh"?T.out:T.text,rows=T.out?split(zh):[],hits=T.out?[]:dict(T.text);
 return '<div class="hp-tr-out" aria-live="polite">'+(T.busy?'<p class="hp-dim">Đang dịch…</p>':T.err?'<p class="hp-err">'+T.err+'</p>':T.out?'<p class="hp-tr-text" '+(T.to==="zh"?'lang="zh-CN"':"")+'>'+esc(T.out)+'</p>':'<p class="hp-dim">Bản dịch hiện ở đây.</p>')+'</div>'
  +(T.out&&T.py?'<p class="hp-tr-py">'+esc(T.py)+'</p>':"")
  +'<div class="hp-tools">'+(T.out?btn(ic("audio")+" Nghe tiếng Trung","say",'data-t="'+esc(zh)+'"',"secondary sm")+btn("Sao chép","trCopy","","secondary sm")+btn(ic("pen")+" Tập viết","trWrite","","secondary sm"):"")+'</div>'
  +(review?'<section class="grammar-result" role="status"><h3>Ngữ pháp tiếng Trung</h3><p>'+esc(review.result)+'</p></section>':"")
  +(rows.length||hits.length?'<h3>'+(rows.length?"Từ trong câu":"Có trong kho từ HSK")+'</h3><ul class="hp-words">'+(rows.length?rows:hits).map(wordRow).join("")+'</ul>':"");
}
pages.translate=()=>{
 const name={vi:"Tiếng Việt",zh:"Tiếng Trung"},from=T.to==="zh"?"vi":"zh";
 return '<section class="panel hp-tr"><div class="hp-tr-bar"><b>'+name[from]+'</b>'+btn(ic("refresh")+'<span>Đổi chiều</span>',"trSwap",'aria-label="Đổi chiều dịch"',"secondary sm")+'<b>'+name[T.to]+'</b></div>'
  +'<div class="hp-tr-cols"><div class="hp-tr-in"><textarea id="hpTrText" class="field" maxlength="500" aria-label="Nhập '+low(name[from])+'" placeholder="Nhập '+low(name[from])+' cần dịch..." '+(from==="zh"?'lang="zh-CN"':"")+'>'+esc(T.text)+'</textarea><div class="hp-tools"><span class="hp-dim" id="hpTrN">'+T.text.length+'/500</span>'+btn("Xóa","trClear","","secondary sm")+btn("Kiểm tra ngữ pháp","trGrammar",'id="hpTrGrammar" '+(!HAN.test(chinese())||review?.pending?"disabled":""),"secondary sm")+btn("Dịch","trGo",'id="hpTrGo" '+(T.busy?"disabled":""))+'</div></div><div class="hp-tr-side" id="hpTrSide">'+trSide()+'</div></div></section>'
  +(S().tr.length?'<section class="panel hp-hist"><div class="hp-line"><h2>Đã dịch gần đây</h2>'+btn("Xóa lịch sử","trWipe","","secondary sm")+'</div><ul>'+S().tr.map((x,i)=>'<li><button type="button" data-hp="trOpen" data-i="'+i+'"><span>'+esc(x.s)+'</span><b>'+esc(x.o)+'</b></button></li>').join("")+'</ul></section>':"")
  +'<p class="small-note">Bản dịch do AI tạo, có thể sai. Hãy kiểm tra lại khi dùng cho việc quan trọng.</p>';
};
async function addPinyin(){if(!T.out)return;const zh=T.to==="zh"?T.out:T.text;try{await HP.load("vendor-pinyin-pro-3.29.5.js");T.py=window.pinyinPro.pinyin(zh,{nonZh:"consecutive"}).replace(/\s+([，。！？；：、）》”])\s*/g,"$1 ").trim();}catch(_){T.py="";}sidePaint();}
const sidePaint=()=>{const el=$("#hpTrSide"),b=$("#hpTrGo");if(el)el.innerHTML=trSide();if(b)b.disabled=T.busy;const grammar=$("#hpTrGrammar");if(grammar)grammar.disabled=!HAN.test(chinese())||!!review?.pending;};
acts.trGo=async()=>{
 const text=T.text.trim();if(!text||T.busy)return;
 const want=HAN.test(text)?"vi":"zh";if(want!==T.to&&(want==="vi"||T.to==="vi")){T.to=want;HP.paint();}
 const request=T.request={};T.busy=true;T.err="";T.out="";T.py="";sidePaint();
 try{
  const r=await fetch("/api/translate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text,to:T.to}),signal:AbortSignal.timeout(40000)}),x=await r.json().catch(()=>({}));
  if(!r.ok||!x.text)throw Error(x.error||"busy");
  if(request!==T.request)return;
  T.out=x.text;const l=S().tr.filter(y=>y.s!==text);l.unshift({s:text,o:x.text,to:T.to});S().tr=l.slice(0,12);A.save();
 }catch(e){if(request!==T.request)return;T.err=e.message==="quota"?"Lượt dịch miễn phí hôm nay đã hết, có lại lúc 07:00 sáng. Bạn vẫn tra được từ trong kho HSK.":"Chưa dịch được. Kiểm tra mạng rồi bấm Dịch lại.";}
 T.busy=false;if(T.out&&A.urlPage()==="translate")HP.paint();else sidePaint();void addPinyin();
};
acts.trSwap=()=>{T.request=null;T.busy=false;const t=T.out;T.to=T.to==="zh"?"vi":"zh";if(t){T.text=t.slice(0,500);T.out="";T.py="";}T.err="";HP.paint();$("#hpTrText")?.focus();};
acts.trClear=()=>{T.request=null;T.busy=false;T.text=T.out=T.py=T.err="";HP.paint();$("#hpTrText")?.focus();};
acts.trCopy=el=>navigator.clipboard?.writeText(T.out).then(()=>{el.textContent="Đã sao chép";}).catch(()=>{});
acts.trWipe=()=>{S().tr=[];A.save();HP.paint();};
acts.trOpen=el=>{T.request=null;T.busy=false;const x=S().tr[+el.dataset.i];if(!x)return;Object.assign(T,{text:x.s,out:x.o,to:x.to,err:"",py:""});HP.paint();void addPinyin();window.scrollTo({top:0,behavior:"smooth"});};
acts.trWrite=()=>{const c=(T.to==="zh"?T.out:T.text).match(/\p{Script=Han}/gu);if(c)A.go("strokes?c="+encodeURIComponent([...new Set(c)].slice(0,12).join("")));};
acts.say=el=>A.say(el.dataset.t);
document.addEventListener("input",e=>{
 if(e.target.id==="hpTrText"){T.request=null;T.busy=false;T.text=e.target.value;if(T.out||T.err){T.out=T.py=T.err="";}const n=$("#hpTrN");if(n)n.textContent=T.text.length+"/500";sidePaint();}
});
document.addEventListener("keydown",e=>{
 if(e.target.id==="hpTrText"&&e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();void acts.trGo();}
 if(e.target.id==="hpStrokeIn"&&e.key==="Enter"&&!e.isComposing){e.preventDefault();acts.stFind();}
 if(/^[1-4]$/.test(e.key)&&!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){const o=document.querySelectorAll("#hpRoot .hp-opt:not(:disabled)")[e.key-1];if(o){e.preventDefault();o.click();}}
});

/* ---------- mistake notebook ---------- */
const M={f:"all",limit:10,run:null};
const mistakeFilter=items=>items.filter(x=>M.f==="all"||x.t===M.f);
titles.mistakes=()=>["Sổ lỗi sai","Câu bạn làm sai tự vào đây. Trả lời đúng hai lần thì câu đó rời sổ."];
const KIND={all:"Tất cả",word:"Từ vựng",q:"Bài học",exam:"Đề thi"};
function pastExams(){const p=S();if(p.imported)return;p.imported=1;for(const r of A.examHistory().slice(0,10).reverse())if(r.wrongs?.length)HP.missExam(r.code,A.examName(r.code),r.wrongs.filter(w=>!p.mist.some(m=>m.k==="e:"+r.code+":"+w.number)));A.save();}
function mistRow(x){
 const act=(x.t==="word"?btn(ic("audio"),"say",'data-t="'+esc(x.h)+'" aria-label="Nghe"',"secondary sm"):x.t==="exam"?btn("Xem bài làm","miExam",'data-c="'+esc(x.code)+'"',"secondary sm"):"")+btn("Đã nắm","miDrop",'data-k="'+esc(x.k)+'"',"secondary sm");
 const body=x.t==="word"?'<b lang="zh-CN">'+esc(x.h)+'</b> <i>'+esc(x.p)+'</i><span>'+esc(x.v)+'</span>':x.t==="exam"?'<b>'+esc(x.title)+' · Câu '+x.no+'</b><span>'+(x.your?"Bạn chọn "+esc(x.your)+". ":"Bạn bỏ trống. ")+'Đáp án '+esc(x.ans)+'</span>':'<b>'+esc(x.q)+'</b><span>Đáp án: '+esc(x.opts[x.a])+'</span>';
 return '<li class="hp-mist"><div>'+body+'<small>'+esc(x.src)+' · sai '+x.n+' lần'+(x.ok?" · đã đúng lại 1 lần":"")+'</small></div><div class="hp-tools">'+act+'</div></li>';
}
pages.mistakes=()=>{
 pastExams();const all=S().mist,R=M.run;
 if(R){
  const it=R.items[R.i];
  if(!it)return '<section class="panel hp-done"><h2>Đúng '+R.right+' / '+R.items.length+' câu</h2><p>'+(R.out?R.out+" câu đã rời sổ.":"Ôn thêm một lượt nữa để các câu này rời sổ.")+'</p><div class="hp-tools">'+(mistakeFilter(all).length?btn("Ôn lượt nữa","miRun",R.all?'data-all="1"':""):"")+btn("Về sổ lỗi sai","miStop","","secondary")+'</div></section>';
  if(it.x.t==="exam"){
   const x=it.x;
   return '<section class="panel hp-quiz">'+bar(R.i,R.items.length)+'<p class="hp-dim">Đề thi · Tự đối chiếu</p><h2>'+esc(x.title)+' · Câu '+x.no+'</h2>'
    +'<p>'+(x.your?'Bạn đã chọn <b>'+esc(x.your)+'</b>.':"Bạn chưa trả lời câu này.")+'</p>'
    +'<details class="hp-mist-answer"><summary>Xem đáp án</summary><p><b>'+esc(x.ans)+'</b></p></details>'
    +'<div class="hp-tools">'+btn("Xem bài làm","miExam",'data-c="'+esc(x.code)+'"',"secondary sm")+btn("Ôn lại sau","miRecall",'data-correct="0"',"secondary")+btn("Đã nhớ","miRecall",'data-correct="1"')+'</div></section>';
  }
  const q=it.q||(it.q=mistakeQuestion(it.x));
  return '<section class="panel hp-quiz">'+bar(R.i+(R.pick==null?0:1),R.items.length)+'<p class="hp-dim">'+(q.label||it.x.src)+'</p><h2 class="hp-ask'+(HAN.test(q.ask)&&q.ask.length<=6?" is-han":"")+'">'+esc(q.ask)+'</h2>'+HP.optsHtml(q,"miPick",R.pick)+(R.pick==null?"":'<p class="hp-why">'+(R.pick===q.a?"Đúng rồi. ":"Chưa đúng. ")+(it.x.t==="word"?'<b lang="zh-CN">'+esc(it.x.h)+'</b> '+esc(it.x.p)+' · '+esc(it.x.v):esc(it.x.why||"Đáp án: "+q.opts[q.a]))+'</p>'+btn("Câu tiếp theo","miNext"))+'</section>';
 }
 const list=mistakeFilter(all);
 if(!all.length)return '<section class="panel hp-done"><h2>Chưa có lỗi nào</h2><p>Làm đề, luyện từ hoặc chơi game. Câu sai sẽ tự được ghi vào sổ này.</p><div class="hp-tools">'+link("Luyện đề","exam")+link("Chơi game","games","secondary")+'</div></section>';
 const limit=Math.min(M.limit,list.length);
 return '<section class="panel hp-hero-row hp-mist-overview"><div><h2>'+list.length+' câu cần ôn</h2><p>'+(list.length?'Ưu tiên câu sai nhiều nhất trong nhóm '+KIND[M.f].toLowerCase()+'.':'Nhóm này chưa có câu sai.')+'</p></div>'
  +(list.length?'<form class="hp-mist-review" data-mistake-form><label for="hpMistLimit">Số câu ôn</label><div class="hp-mist-review-actions"><input id="hpMistLimit" class="field" type="number" inputmode="numeric" min="1" max="'+list.length+'" step="1" required value="'+limit+'"><button type="submit" class="btn">Bắt đầu ôn</button>'+btn("Ôn tất cả","miRun",'data-all="1"',"secondary")+'</div></form>':"")+'</section>'
  +'<div class="hp-tabs" role="group" aria-label="Lọc lỗi sai">'+Object.entries(KIND).map(([k,v])=>'<button type="button" data-hp="miTab" data-k="'+k+'" aria-pressed="'+(M.f===k)+'">'+v+' <small>'+(k==="all"?all.length:all.filter(x=>x.t===k).length)+'</small></button>').join("")+'</div>'
  +'<section class="panel hp-list"><ul>'+(list.slice(0,60).map(mistRow).join("")||'<li class="hp-dim">Không có lỗi thuộc nhóm này.</li>')+'</ul>'+(list.length>60?'<p class="small-note">Đang hiện 60 câu mới nhất trong '+list.length+' câu.</p>':"")+'</section>';
};
const bar=(n,t)=>'<div class="hp-bar" role="progressbar" aria-valuemin="0" aria-valuemax="'+t+'" aria-valuenow="'+n+'"><i style="width:'+(t?n*100/t:0)+'%"></i></div>';HP.bar=bar;
acts.miTab=el=>{M.f=el.dataset.k;HP.paint();};
acts.miDrop=el=>{S().mist=S().mist.filter(x=>x.k!==el.dataset.k);A.save();HP.paint();};
acts.miExam=el=>{const i=A.examHistory().findIndex(r=>r.code===el.dataset.c);if(i<0){A.go("exam?library=1");return;}A.state.examReviewIndex=i;A.save();A.go("exam-result");};
function mistakeQuestion(x){
 if(x.t==="word")return HP.ask(x,["hv","vh","hp"][Math.floor(Math.random()*3)],HP.pool(x.level||1));
 const options=shuffle(x.opts.map((label,index)=>({label,index})));
 return {ask:x.q,opts:options.map(o=>o.label),a:options.findIndex(o=>o.index===x.a),zh:options.every(o=>HAN.test(o.label))};
}
acts.miRun=el=>{
 const sorted=mistakeFilter(S().mist).sort((a,b)=>b.n-a.n||a.at-b.at);
 if(!sorted.length)return;
 const all=el?.dataset.all==="1",limit=Math.min(M.limit,sorted.length);
 M.run={items:(all?sorted:sorted.slice(0,limit)).map(x=>({x})),all,i:0,pick:null,right:0,out:0};
 HP.paint();
 window.scrollTo(0,0);
};
document.addEventListener("submit",e=>{
 if(!e.target.matches("[data-mistake-form]"))return;
 e.preventDefault();
 const input=e.target.querySelector("input");
 if(!input.reportValidity())return;
 M.limit=input.valueAsNumber;
 acts.miRun();
});
acts.miStop=()=>{M.run=null;HP.paint();};
function recordMistakeReview(run,item,correct){
 const x=S().mist.find(y=>y.k===item.x.k);
 if(correct){
  run.right++;
  if(item.x.t!=="exam")A.earn(3,"fixed");
  if(x){
   x.ok=(x.ok||0)+1;
   if(x.ok>=2){S().mist=S().mist.filter(y=>y!==x);run.out++;}
  }
 }else if(x){x.ok=0;x.n++;x.at=Date.now();}
 A.save();
}
acts.miPick=el=>{
 const R=M.run,it=R?.items[R.i];if(!it?.q||R.pick!=null)return;
 R.pick=+el.dataset.i;
 recordMistakeReview(R,it,R.pick===it.q.a);
 HP.paint();
};
acts.miRecall=el=>{
 const R=M.run,it=R?.items[R.i];if(it?.x.t!=="exam")return;
 recordMistakeReview(R,it,el.dataset.correct==="1");
 acts.miNext();
};
acts.miNext=()=>{if(M.run){M.run.i++;M.run.pick=null;HP.paint();}};

/* ---------- placement test ---------- */
HP.planFor = level => {
  A.setLevel(level);
  plan.edit={level,minutes:S().plan?.minutes||20,date:S().plan?.date||""};
  A.go("plan");
};

/* ---------- study plan ---------- */
const plan={edit:null};
titles.plan=()=>["Kế hoạch học mỗi ngày",""];
const daysTo=d=>Math.round((new Date(d+"T00:00:00Z")-new Date(A.day()+"T00:00:00Z"))/86400000);
function pace(p){
 const top=A.vlevel(p.level),from=Math.min(A.vlevel(A.state.level),top),rest=new Set(A.words().filter(w=>w.level>=from&&w.level<=top&&!w.flagged&&!A.known(w)).map(w=>w.h)).size;
 const perDay=Math.max(3,Math.round(p.minutes*.5)),days=Math.ceil(rest/perDay),left=p.date?daysTo(p.date):null;
 return {rest,perDay,days,left,need:left>0?Math.ceil(rest/Math.max(1,left-7)):null};
}
function planTasks(p){
 const a=A.state.activity[A.day()]||{},c=pace(p),due=A.due(),mist=S().mist.filter(x=>x.t!=="exam").length,t=[];
 const add=(icon,label,done,target,html)=>t.push({icon,label,done:Math.min(done||0,target),target,html});
 if(due||a.reviewed)add("cards","Ôn từ đến hạn",a.reviewed,Math.min(30,(a.reviewed||0)+due)||1,'<button type="button" class="btn sm secondary" data-action="duckDue">Ôn</button>');
 if(c.rest)add("book","Học "+Math.min(c.perDay,c.rest)+" từ mới",a.learned,Math.min(c.perDay,c.rest),link("Học","flashcards","sm secondary"));
 if(mist||a.fixed)add("refresh","Sửa lỗi sai",a.fixed,Math.min(5,(a.fixed||0)+mist)||1,link("Sửa","mistakes","sm secondary"));
 if(p.minutes>=20)add("headphones","Nghe chép chính tả",a.listened,p.minutes>=45?4:2,link("Nghe","listening","sm secondary"));
 if(p.minutes>=20)add("pen","Viết chữ Hán đúng nét",a.written,p.minutes>=45?6:3,link("Viết","strokes","sm secondary"));
 if(p.minutes>=30)add("game","Chơi một ván từ vựng",a.games,1,link("Chơi","games","sm secondary"));
 if(p.minutes>=45)add("clipboard","Làm một bài kiểm tra",a.quizzes,1,link("Làm","exam","sm secondary"));
 return t;
}
const taskHtml=t=>'<ul class="hp-tasks">'+t.map((x,i)=>{const ok=x.done>=x.target;return '<li class="'+(ok?"is-done":i===t.findIndex(a=>a.done<a.target)?"next-task":"")+'"><span class="hp-tick">'+ic(ok?"check":x.icon)+'</span><div><b>'+x.label+'</b><small>'+x.done+' / '+x.target+(ok?" · xong":"")+'</small></div>'+(ok?"":x.html)+'</li>';}).join("")+'</ul>';
pages.plan=()=>{
 const p=S().plan,e=plan.edit||(!p?plan.edit={level:Math.max(1,A.state.level),minutes:20,date:""}:null);
 if(e){
  const c=pace(e);
  return '<section class="panel hp-form plan-editor"><h2>Mục tiêu học tập</h2><fieldset><legend>Cấp độ HSK</legend><div class="hp-chips">'+[1,2,3,4,5,6,7].map(l=>'<button type="button" data-hp="paLevel" data-i="'+l+'" aria-pressed="'+(e.level===l)+'">'+A.levelLabel(l)+'</button>').join("")+'</div></fieldset><fieldset><legend>Thời lượng mỗi ngày</legend><div class="hp-chips">'+[10,20,30,45,60].map(m=>'<button type="button" data-hp="paMin" data-i="'+m+'" aria-pressed="'+(e.minutes===m)+'">'+m+' phút</button>').join("")+'</div></fieldset><fieldset><legend>Ngày thi dự kiến (tuỳ chọn)</legend><input type="date" id="hpDate" class="field" min="'+A.day()+'" value="'+esc(e.date)+'" aria-label="Ngày thi"></fieldset>'
   +'<div class="hp-tools">'+btn("Lưu kế hoạch","paSave")+(p?btn("Hủy","paCancel","","secondary"):link("Kiểm tra đầu vào","placement","secondary"))+'</div></section>';
 }
 const c=pace(p),t=planTasks(p),done=t.filter(x=>x.done>=x.target).length,days=Array.from({length:7},(_,i)=>{const d=new Date(Date.now()-(6-i)*86400000),k=d.toLocaleDateString("sv-SE",{timeZone:"Asia/Ho_Chi_Minh"}),a=A.state.activity[k];return {k,on:a&&Object.values(a).some(v=>v>0),n:d.toLocaleDateString("vi-VN",{weekday:"short",timeZone:"Asia/Ho_Chi_Minh"})};});
 return '<div class="hp-two daily-plan"><section class="panel"><div class="hp-line"><h2>Hôm nay</h2><b>'+done+'/'+t.length+'</b></div>'+bar(done,t.length)+(t.length?taskHtml(t):'<p>Bạn đã học hết từ của mục tiêu này. Hãy chọn mục tiêu cao hơn.</p>')+(t.length&&done===t.length?'<p class="hp-note">Bạn đã xong kế hoạch hôm nay.</p>':"")+'</section>'
  +'<section class="panel"><div class="hp-line"><h2>'+A.levelLabel(p.level)+' · '+p.minutes+' phút/ngày</h2>'+btn("Sửa","paEdit","","secondary sm")+'</div><h3>7 ngày gần đây</h3><div class="hp-week">'+days.map(d=>'<div class="'+(d.on?"on":"")+'"><i>'+(d.on?ic("check"):"")+'</i><small>'+d.n+'</small></div>').join("")+'</div><p class="hp-dim">Chuỗi học hiện tại: '+A.state.streak+' ngày.</p>'+link("Kiểm tra đầu vào","placement","secondary")+'</section></div>';
};
function paceText(p,c){
 if(!c.rest)return "Bạn đã học hết từ của "+A.levelLabel(p.level)+" trong kho.";
 let s="Còn "+c.rest.toLocaleString("vi-VN")+" từ chưa học. Với "+p.minutes+" phút, mỗi ngày khoảng "+c.perDay+" từ mới, cần chừng "+c.days.toLocaleString("vi-VN")+" ngày.";
 if(c.left!=null)s+=c.left<=0?" Ngày thi đã qua, hãy chọn lại.":c.need<=c.perDay?" Còn "+c.left+" ngày tới ngày thi, kịp tiến độ.":" Còn "+c.left+" ngày tới ngày thi: muốn kịp cần khoảng "+c.need+" từ mỗi ngày, tức chừng "+c.need*2+" phút.";
 return s+" <small>Ước tính: một nửa thời gian cho từ mới, mỗi từ khoảng một phút.</small>";
}
acts.paLevel=el=>{plan.edit.level=+el.dataset.i;HP.paint();};
acts.paMin=el=>{plan.edit.minutes=+el.dataset.i;HP.paint();};
acts.paSave=()=>{S().plan={...plan.edit,from:S().plan?.from||A.day()};plan.edit=null;A.save();HP.paint();window.scrollTo(0,0);};
acts.paEdit=()=>{plan.edit={...S().plan};HP.paint();};
acts.paCancel=()=>{plan.edit=null;HP.paint();};
document.addEventListener("change",e=>{if(e.target.id==="hpDate"&&plan.edit){plan.edit.date=e.target.value;HP.paint();}});
HP.homeStrip=()=>{
 const p=S().plan;
 if(!p)return '<section class="panel hp-hero-row"><div><h2>Chưa biết bắt đầu từ đâu?</h2><p>Làm bài kiểm tra đầu vào, rồi nhận danh sách việc cần học mỗi ngày.</p></div><div class="hp-tools">'+link("Kiểm tra đầu vào","placement")+link("Tự lập kế hoạch","plan","secondary")+'</div></section>';
 const t=planTasks(p),done=t.filter(x=>x.done>=x.target).length,next=t.find(x=>x.done<x.target);
 return '<section class="panel hp-hero-row"><div><h2>Kế hoạch hôm nay: '+done+'/'+t.length+' việc</h2><p>'+(next?"Việc tiếp theo: "+next.label.charAt(0).toLowerCase()+next.label.slice(1)+" ("+next.done+"/"+next.target+").":"Bạn đã xong kế hoạch hôm nay.")+'</p>'+bar(done,t.length)+'</div><div class="hp-tools">'+link("Mở kế hoạch","plan")+'</div></section>';
};

/* ---------- stroke order ---------- */
const W={level:0,page:0,c:"",writer:null,mode:"",msg:"",outline:true,n:0,set:""};
titles.strokes=()=>["Tập viết chữ Hán","Xem thứ tự nét rồi tự viết bằng chuột hoặc ngón tay."];
function charsOf(l){charsOf.c||(charsOf.c={});return charsOf.c[l]||(charsOf.c[l]=[...new Set(A.words().filter(w=>w.level===l).flatMap(w=>w.h.match(/\p{Script=Han}/gu)||[]))]);}
const infoOf=c=>A.words().find(w=>w.h===c),within=c=>A.words().filter(w=>w.h.includes(c)&&w.h!==c&&!w.flagged).slice(0,4);
pages.strokes=()=>{
 const own=param("c"),l=A.vlevel(A.state.level),size=48,list=own?[...own].filter(c=>HAN.test(c)).slice(0,40):charsOf(l),pagesN=Math.max(1,Math.ceil(list.length/size));
 const set=own||String(l);if(W.set!==set){W.set=set;W.page=0;W.c=list[0]||"";W.mode="";W.msg="";}
 W.page=Math.min(W.page,pagesN-1);const c=W.c,info=infoOf(c),rows=c?within(c):[],done=S().strokes;
 return (own?'<div class="hp-tools">'+link("← Chữ theo cấp HSK","strokes","secondary sm")+'</div>':A.levelsBar())
  +'<div class="hp-two hp-st"><section class="panel hp-st-pad"><div id="hpWriter" role="img" aria-label="Khung viết chữ '+esc(c)+'"></div><p id="hpStMsg" class="hp-st-msg" aria-live="polite">'+esc(W.msg||"Bấm “Tập viết” rồi viết từng nét theo đúng thứ tự.")+'</p><div class="hp-tools">'+btn("Xem thứ tự nét","stShow","","secondary")+btn("Tập viết","stWrite")+btn(W.outline?"Ẩn chữ mẫu":"Hiện chữ mẫu","stOutline",'aria-pressed="'+!W.outline+'"',"secondary")+'</div></section>'
  +'<section class="panel hp-st-info"><div class="hp-line"><h2><span lang="zh-CN">'+esc(c)+'</span> <i id="hpStPy">'+esc(info?.p||"")+'</i></h2>'+btn(ic("audio"),"say",'data-t="'+esc(c)+'" aria-label="Nghe chữ '+esc(c)+'"',"secondary sm")+'</div><p>'+(info?esc(info.v):"Chữ này thường đi trong từ ghép.")+' <span id="hpStN" class="hp-dim"></span></p>'+(rows.length?'<ul class="hp-words">'+rows.map(wordRow).join("")+'</ul>':"")+'<label class="hp-find">Viết chữ khác<span><input id="hpStrokeIn" class="field" lang="zh-CN" maxlength="12" placeholder="Nhập chữ Hán" autocomplete="off">'+btn("Mở","stFind","","secondary")+'</span></label></section></div>'
  +'<section class="panel"><div class="hp-line"><h2>'+(own?"Chữ đã chọn":"Chữ của "+A.levelLabel(l))+'</h2><span class="hp-dim">'+list.filter(x=>done[x]).length+' / '+list.length+' chữ đã viết</span></div><div class="hp-chars" lang="zh-CN">'+list.slice(W.page*size,W.page*size+size).map(x=>'<button type="button" data-hp="stPick" data-c="'+x+'" class="'+(done[x]?"is-done":"")+'" aria-pressed="'+(x===c)+'" aria-label="Chữ '+x+(done[x]?", đã viết":"")+'">'+x+'</button>').join("")+'</div>'+(pagesN>1?'<div class="hp-tools hp-pager">'+btn("Trước","stPage",'data-i="-1" '+(W.page?"":"disabled"),"secondary sm")+'<span>'+(W.page+1)+' / '+pagesN+'</span>'+btn("Sau","stPage",'data-i="1" '+(W.page<pagesN-1?"":"disabled"),"secondary sm")+'</div>':"")+'</section>';
};
const stMsg=t=>{W.msg=t;const el=$("#hpStMsg");if(el)el.textContent=t;};
const inks=()=>{const t=document.documentElement.dataset.theme,[ink,red,pale]=t==="night"?["#ece7da","#ec6a59","#43515a"]:t==="dusk"?["#1f1b1c","#b52a1f","#d8bd97"]:["#1b1f22","#b82c21","#ddd2bd"];return {strokeColor:ink,radicalColor:red,outlineColor:pale,drawingColor:ink,highlightColor:red};};
addEventListener("hsk-theme",()=>{if(W.writer&&$("#hpWriter"))for(const [k,v] of Object.entries(inks()))W.writer.updateColor(k,v);});
mounts.strokes=async()=>{
 const el=$("#hpWriter"),c=W.c;if(!el||!c)return;const n=++W.n;W.writer=null;
 try{
  await HP.load("vendor-hanzi-writer-3.7.3.js");if(n!==W.n||!el.isConnected)return;
  const size=Math.min(320,Math.max(220,el.clientWidth));
  W.writer=window.HanziWriter.create(el,c,{width:size,height:size,padding:12,...inks(),drawingWidth:26,strokeAnimationSpeed:1.1,delayBetweenStrokes:180,showOutline:W.outline,showCharacter:W.outline,
   charDataLoader:(ch,ok,no)=>fetch("https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/"+encodeURIComponent(ch)+".json").then(r=>{if(!r.ok)throw Error("data");return r.json();}).then(d=>{const m=$("#hpStN");if(m&&n===W.n)m.textContent=d.strokes.length+" nét";ok(d);}).catch(no),
   onLoadCharDataError:()=>{if(n===W.n)stMsg("Chưa tải được nét của chữ này. Kiểm tra mạng rồi chọn lại chữ.");}});
  if(W.mode==="write")quiz();
 }catch(_){stMsg("Chưa tải được bảng viết. Kiểm tra mạng rồi thử lại.");}
 if(!infoOf(c))try{await HP.load("vendor-pinyin-pro-3.29.5.js");const p=$("#hpStPy");if(p&&n===W.n)p.textContent=window.pinyinPro.pinyin(c);}catch(_){}
};
function quiz(){
 const c=W.c;let bad=0;W.mode="write";stMsg("Viết nét đầu tiên.");
 W.writer?.quiz({showHintAfterMisses:2,onMistake:()=>{bad++;stMsg("Chưa đúng nét hoặc sai thứ tự. Thử lại nét này.");},onCorrectStroke:d=>stMsg(d.strokesRemaining?"Đúng. Còn "+d.strokesRemaining+" nét.":"Đúng nét cuối."),onComplete:()=>{
  const today=A.day(),first=S().strokes[c]!==today;S().strokes[c]=today;if(first)A.earn(3,"written");else A.save();W.mode="";
  stMsg((bad?"Hoàn thành, "+bad+" lần viết sai.":"Hoàn thành, không sai nét nào.")+(first?" +3 XP":""));$('.hp-chars [data-c="'+c+'"]')?.classList.add("is-done");
 }});
}
acts.stPick=el=>{W.c=el.dataset.c;W.mode="write";W.msg="";HP.paint();$(".hp-st-pad")?.scrollIntoView({behavior:"smooth",block:"nearest"});};
acts.stPage=el=>{W.page+=+el.dataset.i;W.mode="";HP.paint();};
acts.stShow=()=>{W.mode="";W.writer?.cancelQuiz();stMsg("Đang chạy thứ tự nét.");W.writer?.animateCharacter({onComplete:()=>stMsg("Đến lượt bạn: bấm “Tập viết”.")});};
acts.stWrite=()=>quiz();
acts.stOutline=()=>{W.outline=!W.outline;W.mode="write";HP.paint();};
acts.stFind=()=>{const c=($("#hpStrokeIn")?.value||"").match(/\p{Script=Han}/gu);if(!c){stMsg("Hãy nhập ít nhất một chữ Hán.");return;}A.go("strokes?c="+encodeURIComponent([...new Set(c)].join("")));};

/* ---------- pinyin chart ---------- */
const SYL=Object.fromEntries("a=阿--- ai=哎癌矮爱 an=安-俺按 ang=肮昂-盎 ao=凹熬袄傲 ba=八拔靶爸 bai=掰白百败 ban=班-板半 bang=帮-绑棒 bao=包雹饱报 bei=杯-北倍 ben=奔-本笨 beng=崩甭-蹦 bi=逼鼻比必 bian=编-贬变 biao=标-表- bie=憋别瘪- bin=宾--摈 bing=冰-饼病 bo=播博-簸 bu=--补步 ca=擦--- cai=猜才彩菜 can=餐残惨灿 cang=仓藏-- cao=操嘈草- ce=---厕 ceng=-层-蹭 cha=插茶-岔 chai=拆柴-- chan=搀馋产颤 chang=猖常敞唱 chao=超潮炒- che=车-扯彻 chen=郴晨-衬 cheng=撑成逞秤 chi=吃迟齿翅 chong=充虫宠- chou=抽愁丑臭 chu=出除础触 chuai=揣--踹 chuan=穿船喘串 chuang=窗床闯创 chui=吹垂-- chun=春纯蠢- chuo=戳--绰 ci=疵词此次 cong=聪从-- cou=---凑 cu=粗--促 cuan=蹿--窜 cui=催-璀脆 cun=村存-寸 cuo=搓--错 da=搭达打大 dai=呆-歹带 dan=耽-胆蛋 dang=当-党档 dao=刀-导到 de=-德-- deng=灯-等瞪 di=低敌抵第 dian=颠-点电 diao=叼--掉 die=跌蝶-- ding=盯-顶定 diu=丢--- dong=东-懂动 dou=兜-抖豆 du=督独堵渡 duan=端-短段 dui=堆--对 dun=吨-盹盾 duo=多夺朵惰 e=-额-饿 en=恩--- er=-儿耳二 fa=发罚法珐 fan=翻烦反饭 fang=方房访放 fei=非肥诽费 fen=纷坟粉奋 feng=封逢讽奉 fo=-佛-- fou=--否- fu=肤幅腐附 ga=-噶嘎尬 gai=该-改概 gan=肝-感赣 gang=刚-港杠 gao=高-搞告 ge=歌隔葛个 gei=--给- gen=跟--- geng=耕-哽更 gong=公-巩贡 gou=沟-狗够 gu=姑-鼓故 gua=刮-寡挂 guai=乖-拐怪 guan=关-馆惯 guang=光-广逛 gui=规-轨贵 gun=--滚棍 guo=锅国果过 ha=哈蛤-- hai=咳孩海害 han=酣寒喊汉 hang=夯航-- hao=-毫好耗 he=喝河-贺 hei=黑--- hen=-痕很恨 heng=哼衡-- hong=轰宏哄- hou=-猴吼后 hu=乎湖虎护 hua=花滑-话 huai=-怀-坏 huan=欢环缓换 huang=荒黄谎晃 hui=挥回悔汇 hun=婚浑-混 huo=豁活火或 ji=机级己记 jia=加颊甲架 jian=坚-简件 jiang=江-讲酱 jiao=交嚼饺叫 jie=接捷姐介 jin=今-紧进 jing=京-警静 jiong=--窘- jiu=究-九就 ju=居橘举剧 juan=捐--倦 jue=撅决-倔 jun=军--俊 ka=咖-卡- kai=开-慨- kan=刊-砍看 kang=康扛-抗 kao=--考靠 ke=科壳渴客 ken=--肯- keng=坑--- kong=空-恐控 kou=抠-口扣 ku=哭-苦裤 kua=夸-垮跨 kuai=---块 kuan=宽-款- kuang=筐狂-矿 kui=亏魁傀馈 kun=昆-捆困 kuo=---扩 la=垃--辣 lai=-来-赖 lan=-篮懒烂 lang=-狼朗浪 lao=捞劳老涝 le=---乐 lei=-雷蕾类 leng=-棱冷愣 li=哩离理历 lia=--俩- lian=-联脸炼 liang=-良两亮 liao=-聊了料 lie=咧--列 lin=拎邻凛吝 ling=-零领另 liu=溜留柳六 long=-龙拢- lou=-楼搂漏 lu=-炉鲁路 luan=-孪卵乱 lun=抡轮-论 luo=啰逻裸落 lv=-驴旅律 lve=---略 ma=妈麻码骂 mai=-埋买卖 man=-馒满慢 mang=-忙莽- mao=猫毛卯貌 mei=-玫每妹 men=闷门-- meng=-盟猛梦 mi=眯迷米密 mian=-眠免面 miao=-描秒妙 mie=---灭 min=-民敏- ming=-明-命 miu=---谬 mo=摸膜抹末 mou=-谋某- mu=--母目 na=-拿哪纳 nai=--奶耐 nan=-男-- nang=-囊-- nao=-挠脑闹 nei=--馁内 nen=---嫩 neng=-能-- ni=妮泥你匿 nian=拈年撵念 niang=-娘-酿 niao=--鸟尿 nie=捏--啮 nin=-您-- ning=-凝拧泞 niu=-牛扭- nong=-农-弄 nu=-奴努怒 nuan=--暖- nuo=-挪-诺 nv=--女- nve=---虐 o=---哦 ou=欧-偶- pa=趴爬-怕 pai=拍牌-派 pan=攀盘-判 pang=乓庞耪胖 pao=抛袍跑泡 pei=胚陪-配 pen=喷盆-- peng=抨朋捧碰 pi=批啤匹屁 pian=篇--骗 piao=飘瓢-票 pie=瞥-撇- pin=拼贫品聘 ping=乒平-- po=泼婆-破 pou=剖--- pu=扑葡普铺 qi=七骑起气 qia=掐--恰 qian=千钱遣歉 qiang=腔墙抢呛 qiao=敲桥巧峭 qie=-茄且怯 qin=侵琴寝沁 qing=轻晴请庆 qiong=-穷-- qiu=秋球-- qu=屈渠取去 quan=圈全犬劝 que=缺瘸-却 qun=-裙-- ran=-然染- rang=-瓤壤让 rao=-饶扰绕 re=--惹热 ren=-人忍认 reng=扔仍-- ri=---日 rong=-容冗- rou=-柔-肉 ru=-如乳入 ruan=--软- rui=--蕊锐 run=---润 ruo=---弱 sa=撒-洒萨 sai=塞--赛 san=三-伞散 sang=桑-嗓丧 sao=骚-嫂- se=---涩 sen=森--- seng=僧--- sha=杀啥傻厦 shai=筛--晒 shan=衫-闪善 shang=商-赏尚 shao=烧勺少绍 she=奢舌-社 shen=身神审慎 sheng=生绳省剩 shi=师十始市 shou=收-手受 shu=书赎暑束 shua=刷-耍- shuai=摔-甩帅 shuan=拴--涮 shuang=双-爽- shui=-谁水睡 shun=--吮顺 shuo=说--烁 si=司-死四 song=松-耸送 sou=搜-擞嗽 su=酥俗-诉 suan=酸--算 sui=虽随髓岁 sun=孙-损- suo=梭-所- ta=他-塔蹋 tai=胎抬-太 tan=滩谈毯碳 tang=汤糖躺烫 tao=掏萄讨套 te=---特 teng=-疼-- ti=踢题体替 tian=天甜腆- tiao=挑条-眺 tie=贴-铁- ting=听庭挺- tong=通童桶痛 tou=偷投-透 tu=突图土兔 tuan=湍团-- tui=推颓腿退 tun=吞豚-- tuo=脱驮妥唾 wa=挖娃瓦袜 wai=歪--外 wan=弯玩晚腕 wang=汪王网忘 wei=微围伟喂 wen=温文稳问 weng=翁--瓮 wo=窝-我握 wu=屋无午务 xi=西习喜细 xia=瞎辖-下 xian=先咸险现 xiang=箱祥想向 xiao=消淆小笑 xie=歇鞋写谢 xin=新--衅 xing=星型醒姓 xiong=兄熊-- xiu=羞-朽秀 xu=须徐许续 xuan=宣玄选炫 xue=靴学雪血 xun=勋询-训 ya=押牙雅亚 yan=烟颜眼验 yang=央阳养样 yao=邀摇咬药 ye=椰爷也页 yi=一宜以意 yin=阴银引印 ying=婴迎影映 yo=哟--- yong=拥-泳用 you=优游友右 yu=淤鱼羽遇 yuan=冤元远院 yue=曰--月 yun=晕云允运 za=匝杂咋- zai=灾-宰在 zan=-咱攒暂 zang=赃--葬 zao=糟凿早造 ze=-则-- zei=-贼-- zen=--怎- zeng=增--赠 zha=渣闸眨诈 zhai=摘宅窄寨 zhan=沾-展站 zhang=张-掌丈 zhao=招-找照 zhe=遮哲者这 zhen=真-诊震 zheng=争-整证 zhi=汁直纸至 zhong=钟-肿众 zhou=周轴帚骤 zhu=猪逐主住 zhua=抓-爪- zhuai=---拽 zhuan=专-转撰 zhuang=装--状 zhui=追--缀 zhun=谆-准- zhuo=桌浊-- zi=资-子字 zong=踪-总粽 zou=邹-走奏 zu=租足组- zuan=--纂钻 zui=--嘴最 zun=尊--- zuo=-昨左坐".split(" ").map(x=>x.split("=")));
const INI=["b","p","m","f","d","t","n","l","g","k","h","j","q","x","zh","ch","sh","r","z","c","s"];
const FIN={"a · o · e":["a","o","e","ai","ei","ao","ou","an","en","ang","eng","ong","er"],"i":["i","ia","ie","iao","iu","ian","in","iang","ing","iong"],"u":["u","ua","uo","uai","ui","uan","un","uang"],"ü":["ü","üe","üan","ün"]};
const ZERO={i:"yi",ia:"ya",ie:"ye",iao:"yao",iu:"you",ian:"yan",in:"yin",iang:"yang",ing:"ying",iong:"yong",u:"wu",ua:"wa",uo:"wo",uai:"wai",ui:"wei",uan:"wan",un:"wen",uang:"wang","ü":"yu","üe":"yue","üan":"yuan","ün":"yun"};
const Y={tab:"a · o · e",s:"ma"};
titles.pinyin=()=>["Bảng pinyin","Chọn một âm tiết để nghe đủ bốn thanh."];
function syl(i,f){
 let k;if(f[0]==="ü"){if("jqx".includes(i)&&i)k=i+"u"+f.slice(1);else if(i==="n"||i==="l")k=i+"v"+f.slice(1);else if(!i)k=ZERO[f];else return "";}
 else if(!i)k=ZERO[f]||f;else{if("jqx".includes(i)&&f[0]==="u")return "";k=i+f;}
 return SYL[k]?k:"";
}
const show=k=>k.replace(/v/g,"ü");
const MARK={a:"āáǎà",e:"ēéěè",i:"īíǐì",o:"ōóǒò",u:"ūúǔù","ü":"ǖǘǚǜ"};
function tone(k,t){const s=show(k),v=/a/.test(s)?"a":/e/.test(s)?"e":/ou/.test(s)?"o":(s.match(/[iouü]/g)||[]).pop();const i=s.lastIndexOf(v);return s.slice(0,i)+MARK[v][t]+s.slice(i+1);}
const TONES=["Thanh 1: cao, đều","Thanh 2: đi lên","Thanh 3: xuống rồi lên","Thanh 4: xuống nhanh"];
pages.pinyin=()=>{
 const fs=FIN[Y.tab],row=SYL[Y.s]||"----";
 return '<section class="panel hp-py-top"><div class="hp-py-now"><b>'+show(Y.s)+'</b><span class="hp-dim">Bấm từng thanh để nghe</span></div><div class="hp-py-tones">'+[0,1,2,3].map(t=>{const c=[...row][t];return c==="-"?'<div class="is-none" title="Không có chữ thông dụng"><b>'+tone(Y.s,t)+'</b><small>'+TONES[t]+'</small></div>':'<button type="button" data-hp="say" data-t="'+c+'"><b>'+tone(Y.s,t)+'</b><small>'+TONES[t]+'</small></button>';}).join("")+'</div></section>'
  +'<div class="hp-tabs" role="group" aria-label="Nhóm vận mẫu">'+Object.keys(FIN).map(k=>'<button type="button" data-hp="pyTab" data-k="'+k+'" aria-pressed="'+(Y.tab===k)+'">Nhóm '+k+'</button>').join("")+'</div>'
  +'<section class="panel hp-py-wrap" tabindex="0" aria-label="Bảng âm tiết"><table class="hp-py"><thead><tr><th scope="col">Thanh mẫu</th>'+fs.map(f=>'<th scope="col">'+f+'</th>').join("")+'</tr></thead><tbody>'+["",...INI].map(i=>{const cells=fs.map(f=>syl(i,f));return cells.some(Boolean)?'<tr><th scope="row">'+(i||"không có")+'</th>'+cells.map(k=>'<td>'+(k?'<button type="button" data-hp="pySay" data-k="'+k+'" aria-pressed="'+(Y.s===k)+'">'+show(k)+'</button>':"")+'</td>').join("")+'</tr>':"";}).join("")+'</tbody></table></section>'
  +'<p class="small-note">Âm thanh là giọng đọc tiếng Trung có sẵn trên thiết bị của bạn.</p>';
};
acts.pyTab=el=>{Y.tab=el.dataset.k;HP.paint();};
acts.pySay=el=>{Y.s=el.dataset.k;const x=$(".hp-py-wrap").scrollLeft;HP.paint();$(".hp-py-wrap").scrollLeft=x;$('.hp-py [data-k="'+Y.s+'"]')?.focus({preventScroll:true});const c=[...SYL[Y.s]].find(x=>x!=="-");if(c&&!HP.quiet(c))A.say(c);};

document.addEventListener("click",e=>{const el=e.target.closest("[data-hp]");if(!el||el.disabled)return;const f=acts[el.dataset.hp];if(f)void f(el,e);});
})();
