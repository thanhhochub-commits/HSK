/* Main lessons laid out like the book chapters: warm-up, texts with their new words, grammar, exercises with
   explained answers. Content: tools/giao-an/*.txt, built by tools/build-giao-an.py into hsk-giao-an-<level>-v1.js. */
(function(){
 const DATA=window.HSK_GIAO_AN_DATA||{};let A={}; // app helpers, handed over by init()
 const get=l=>l&&!l.extra&&typeof l.id==="string"?DATA[l.id.replace("book-","")]||null:null;
 const han=s=>(String(s).match(/[\u3400-\u9fff]/g)||[]).length;
 // Sentence pairs of a lesson, texts first, then the completed exercise sentences.
 function pairs(d){
  const out=d.t.flatMap(t=>t[1].map(x=>({cn:x[1],py:x[2],vi:x[3]})));
  for(const q of d.e)if(q[6])out.push({cn:q[0].includes("____")?q[0].replace("____",q[1][q[2]]):q[1][q[2]],py:"",vi:q[6]});
  return out;
 }
 // Long texts and exercises: one file per level, fetched when a screen needs that level, the rest once the page is idle.
 const FILES=window.HSK_BAI||{}; // level -> file, listed in index.html
 const LINKED={},asked={},full=new Set();
 const ready=level=>!FILES[level]||full.has(String(level));
 function need(level){
  if(ready(level))return Promise.resolve();
  return asked[level]||(asked[level]=new Promise((ok,no)=>{
   const s=document.createElement("script");s.src=FILES[level];s.onload=()=>{full.add(String(level));ok();};s.onerror=()=>{delete asked[level];s.remove();no(new Error("bai "+level));};document.head.append(s);
  }));
 }
 // Joins the texts to their lessons and gives every word its example sentence from them.
 function fill(part){
  for(const [key,x] of Object.entries(part)){
   const d=Object.assign(DATA[key],x),l=LINKED[key];if(!l)continue;
   const all=pairs(d).sort((a,b)=>Math.abs(han(a.cn)-9)-Math.abs(han(b.cn)-9)),used=new Set();
   for(const w of l.words){
    const parts=w.h.split("…").filter(Boolean),fits=all.filter(x=>x.cn!==w.h&&parts.every(y=>x.cn.includes(y))&&han(x.cn)>han(w.h)),ex=fits.find(x=>!used.has(x))||fits[0];
    used.add(ex);
    if(ex)w.lessonExample={cn:ex.cn,...(ex.py?{py:ex.py}:{}),vi:ex.vi,src:"own"};
   }
   l.dialogue=d.t.flatMap(t=>t[1].map(x=>[x[1],x[3]]));
   l.texts=d.t;l.warm=d.q;
  }
 }
 // Replaces the words of every lesson that has new content; returns the words that left the lessons.
 function apply(lessons){
  const removed=[];
  for(const l of lessons){
   const d=get(l);if(!d)continue;
   const old=new Map(l.words.map(w=>[w.h,w]));LINKED[l.id.replace("book-","")]=l;let i=0;
   l.words=d.w.flatMap((g,group)=>g.map(([h,p,v,pos])=>{
    const n=i++;
    return {id:old.get(h)?.id??5000000+l.level*10000+l.n*100+n,level:l.level,bookId:l.id,h,p,v,...(pos?{pos}:{}),group,source:"HSK HeZi"};
   }));
   const kept=new Set(l.words.map(w=>w.id));
   removed.push(...[...old.values()].filter(w=>!kept.has(w.id)).map(({bookId,...w})=>w));
   if(d.g&&window.HSK_CURRICULUM_V26&&!window.HSK_CURRICULUM_V26.lessons[l.id])window.HSK_CURRICULUM_V26.lessons[l.id]=d.g;
  }
  return removed;
 }
 function reshuffle(q,seed){const opts=q[1].slice(),right=opts[q[2]],k=1+seed%Math.max(1,opts.length-1);const r=opts.slice(k).concat(opts.slice(0,k));return [q[0],r,r.indexOf(right),...q.slice(3)];}
 function choose(q,answer,wrong,why,seed,group){const opts=[...new Set(wrong.filter(x=>x&&x!==answer))].slice(0,3),i=seed%(opts.length+1);opts.splice(i,0,answer);return [q,opts,i,why,"vocab",group];}
 function plan(l,grammar){
  const d=get(l),words=l.words;
  const step=Math.max(1,words.length/10),picked=[...new Set(Array.from({length:Math.min(10,words.length)},(_,i)=>words[Math.floor(i*step)]))];
  const meanings=picked.map((w,i)=>{const at=words.indexOf(w),near=words.slice(at+1).concat(words.slice(0,at)).filter(x=>x.v!==w.v&&x.h!==w.h);return i%2?choose("Từ nào có nghĩa “"+w.v+"”?",w.h,near.map(x=>x.h),w.h+" ("+w.p+"): "+w.v+".",i+l.n,"Từ vựng"):choose(w.h+" ("+w.p+") nghĩa là gì?",w.v,near.map(x=>x.v),w.h+": "+w.v+".",i+l.n,"Từ vựng");});
  const seen=new Set(),lines=[],min=l.level===1&&l.n<3?2:4,max=l.level>=5?30:24;
  for(const x of pairs(d)){const k=x.cn.replace(/[\s\p{P}]/gu,"");if(seen.has(k)||han(x.cn)<min||han(x.cn)>max)continue;seen.add(k);lines.push(x);}
  const gap=Math.max(1,lines.length/10),listening=Array.from({length:Math.min(10,lines.length)},(_,i)=>lines[Math.floor(i*gap)]).map((x,i)=>({id:"s"+i,h:x.cn,v:x.vi}));
  const group=(qs,name)=>qs.map(q=>[...q.slice(0,5),q[5]||name,...q.slice(6)]);
  return {read:d.r,grammar,cloze:d.e,listening,assessment:[...meanings,...d.e.filter((_,i)=>i%2===0||d.e.length<10).map((q,i)=>reshuffle(q,i+l.n)),...group(grammar,"Ngữ pháp"),...d.r.map((q,i)=>q[1][0]==="Đúng"?q:reshuffle(q,i+l.n))]};
 }
 const prefs=()=>A.state.settings.giaoAn||(A.state.settings.giaoAn={py:true,vi:true});
 const speak=(text,label)=>A.button(A.ic("audio"),"duckGrammarSpeak",'data-sentence="'+A.esc(text)+'" aria-label="'+A.esc(label)+'"',"secondary sm ga-speak");
 const wordRow=w=>'<li><b lang="zh-CN">'+A.esc(w[0])+'</b><span class="ga-read"><i>'+A.esc(w[1])+'</i>'+(w[3]?'<em>'+A.esc(w[3])+'</em>':"")+'</span><span>'+A.esc(w[2])+'</span></li>';
 // "Đọc thử": the browser's own speech recognition (free, no key). It checks the words only, never the tones.
 const Recognizer=()=>window.SpeechRecognition||window.webkitSpeechRecognition;
 const mic=label=>Recognizer()?'<button type="button" class="btn secondary sm ga-speak" data-ga-mic aria-pressed="false" aria-label="'+label+'" title="'+label+'">'+A.ic("mic")+'</button>':"";
 const num=n=>{const d="零一二三四五六七八九";n=Number(n);return n<10?d[n]:n<100?(n<20?"":d[n/10|0])+"十"+(n%10?d[n%10]:""):String(n).replace(/\d/g,c=>d[c]);};
 // Characters the recogniser cannot tell apart by ear count as the same.
 const same=c=>({"她":"他","它":"他","地":"的","得":"的","两":"二","〇":"零"})[c]||c;
 const chars=t=>[...String(t).replace(/\d+/g,num).replace(/[^\p{Script=Han}A-Za-z]/gu,"")];
 function compare(want,heard){
  const a=chars(want),b=chars(heard),t=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));
  for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)t[i][j]=same(a[i])===same(b[j])?t[i+1][j+1]+1:Math.max(t[i+1][j],t[i][j+1]);
  const ok=a.map(()=>false);for(let i=0,j=0;i<a.length&&j<b.length;){if(same(a[i])===same(b[j])){ok[i]=true;i++;j++;}else if(t[i+1][j]>=t[i][j+1])i++;else j++;}
  return {a,ok,hit:t[0][0]};
 }
 const why={"not-allowed":"Trình duyệt chưa được phép dùng micro.","service-not-allowed":"Trình duyệt này không cho dùng nhận giọng.","audio-capture":"Không tìm thấy micro.","no-speech":"Chưa nghe thấy gì. Hãy đọc to hơn.","network":"Cần có mạng để nhận giọng.","language-not-supported":"Trình duyệt này chưa nhận được tiếng Trung."};
 let hearing=null;
 function deafen(){const h=hearing;hearing=null;if(!h)return;h.btn.setAttribute("aria-pressed","false");h.rec.abort();}
 function listen(btn){
  const again=hearing?.btn===btn;deafen();if(again){btn.parentNode.parentNode.querySelector(".ga-heard").textContent="";return;}
  stop();
  const row=btn.parentNode.parentNode,want=(row.querySelector("b,.ga-cn")||row).textContent;
  let out=row.querySelector(".ga-heard");if(!out){out=document.createElement("div");out.className="ga-heard";out.setAttribute("role","status");row.append(out);}
  const rec=new (Recognizer())();rec.lang="zh-CN";rec.interimResults=false;rec.maxAlternatives=3;
  const done=html=>{if(hearing?.rec!==rec)return;hearing=null;btn.setAttribute("aria-pressed","false");out.innerHTML=html;};
  rec.onresult=e=>{let best=null;for(const alt of e.results[0]){const r=compare(want,alt.transcript);if(!best||r.hit>best.hit)best={...r,text:alt.transcript};}
   done('<p lang="zh-CN">'+best.a.map((c,i)=>'<span class="'+(best.ok[i]?"is-ok":"is-miss")+'">'+A.esc(c)+'</span>').join("")+'</p><p><strong>Máy nghe đúng '+best.hit+'/'+best.a.length+' chữ.</strong> Nghe được: <span lang="zh-CN">'+A.esc(best.text)+'</span></p>');};
  rec.onerror=e=>done('<p>'+(why[e.error]||"Chưa nhận được giọng đọc. Hãy thử lại.")+'</p>');
  rec.onend=()=>done('<p>'+why["no-speech"]+'</p>');
  hearing={rec,btn};btn.setAttribute("aria-pressed","true");out.innerHTML="<p>Đang nghe, hãy đọc câu này…</p>";
  try{rec.start();}catch(e){done("<p>Chưa mở được nhận giọng. Hãy thử lại.</p>");}
 }
 addEventListener("hashchange",deafen);
 function textsHtml(l){
  const d=get(l),p=prefs(),py=d.t.some(t=>t[1].some(x=>x[2]));
  const toggle=(k,label)=>'<button type="button" class="btn secondary sm" data-ga-toggle="'+k+'" aria-pressed="'+!!p[k]+'">'+label+'</button>';
  let line=0;
  return '<div class="ga-texts'+(p.py?" is-py":"")+(p.vi?" is-vi":"")+'"><div class="ga-tools" role="group" aria-label="Cách hiển thị bài khóa">'+(py?toggle("py","Pinyin"):"")+toggle("vi","Nghĩa tiếng Việt")+'</div>'+(Recognizer()?'<p class="small-note">Bấm micro để đọc thử. Máy chỉ kiểm tra đọc đúng chữ, không chấm thanh điệu. Giọng của bạn được gửi tới dịch vụ nhận giọng của trình duyệt.</p>':"")
  +d.t.map(([title,rows],i)=>{
   const talk=rows.some(x=>x[0]&&x[0]!=="+");
   const body=talk||py?rows.map(x=>'<div class="ga-line'+(talk?"":" is-solo")+'" data-ga-line="'+line+++'">'+(talk?'<span class="ga-who" lang="zh-CN">'+A.esc(x[0]==="+"?"":x[0])+'</span>':"")+'<div class="ga-say">'+(x[2]?'<small class="ga-py">'+A.esc(x[2])+'</small>':"")+'<b lang="zh-CN">'+A.esc(x[1])+'</b><p class="ga-vi">'+A.esc(x[3])+'</p></div><div class="ga-acts">'+speak(x[1],"Nghe câu này")+mic("Đọc thử câu này")+'</div></div>').join("")
    :rows.reduce((ps,x)=>{if(x[0]!=="+"||!ps.length)ps.push([]);ps[ps.length-1].push(x);return ps;},[]).map(ps=>'<div class="ga-para"><p class="ga-cn" lang="zh-CN">'+ps.map(x=>'<span data-ga-line="'+line+++'">'+A.esc(x[1])+'</span>').join("")+'</p><p class="ga-vi">'+A.esc(ps.map(x=>x[3]).join(" "))+'</p>'+(Recognizer()?'<div class="ga-acts">'+mic("Đọc thử đoạn này")+'</div>':"")+'</div>').join("");
   const words=d.w[i]||[];
   return '<section class="ga-text"><header><span class="ga-no">Bài khóa'+(d.t.length>1?" "+(i+1):"")+'</span><h3>'+A.esc(title)+'</h3><button type="button" class="btn secondary sm" data-ga-play="'+i+'" data-ga-book="'+l.id+'" aria-pressed="false">'+A.ic("headphones")+'<span>Nghe cả bài</span></button></header><div class="ga-body">'+body+'</div>'+(words.length?'<aside class="ga-new"><h4>Từ mới</h4><ul>'+words.map(wordRow).join("")+'</ul></aside>':"")+'</section>';
  }).join("")+'</div>';
 }
 function warmHtml(l,p,grammarTitles){
  const d=get(l);
  return '<div class="ga-warm"><div class="ga-ask"><span class="ga-no">Câu hỏi dẫn vào bài</span><p>'+A.esc(d.q)+'</p></div>'
  +'<details class="ga-goals"><summary>Học xong bài này bạn sẽ làm được gì?</summary><ul><li>Nhớ và dùng được <b>'+p.words.length+' từ mới</b> của bài.</li><li>Hiểu '+(d.t.length>1?d.t.length+" bài khóa":"bài khóa")+': '+A.esc(d.t.map(t=>t[0]).join("; "))+'.</li>'+(grammarTitles.length?'<li>Dùng được: '+A.esc(grammarTitles.join("; "))+'.</li>':"")+'</ul></details></div>';
 }
 const groupTitle=(l,i)=>{const d=get(l);return d&&d.w.length>1?"Từ mới bài khóa "+(i+1)+(d.t[i]?" · "+d.t[i][0]:""):"";};
 let playing=0;
 function stop(){playing++;if("speechSynthesis" in window)speechSynthesis.cancel();document.querySelectorAll(".is-reading").forEach(x=>x.classList.remove("is-reading"));document.querySelectorAll("[data-ga-play]").forEach(b=>{b.setAttribute("aria-pressed","false");b.querySelector("span").textContent="Nghe cả bài";});}
 function play(btn){
  const on=btn.getAttribute("aria-pressed")==="true";deafen();stop();if(on)return;
  if(!A.duckSpeechSupported()||!A.duckMandarinVoice(speechSynthesis.getVoices())){A.say("");return;}
  const run=playing,box=btn.closest(".ga-text"),rows=[...box.querySelectorAll("[data-ga-line]")];
  btn.setAttribute("aria-pressed","true");btn.querySelector("span").textContent="Dừng nghe";
  const next=i=>{if(run!==playing)return;box.querySelectorAll(".is-reading").forEach(x=>x.classList.remove("is-reading"));if(!rows[i]||!rows[i].isConnected){stop();return;}
   rows[i].classList.add("is-reading");const cn=(rows[i].querySelector("b")||rows[i]).textContent,u=A.duckChineseUtterance(cn);if(!u){stop();return;}u.onend=()=>next(i+1);u.onerror=()=>{if(run===playing)stop();};speechSynthesis.speak(u);};
  next(0);
 }
 document.addEventListener("click",e=>{
  const t=e.target.closest?.("[data-ga-toggle]"),b=e.target.closest?.("[data-ga-play]");
  const m=e.target.closest?.("[data-ga-mic]");
  if(m){listen(m);return;}
  if(e.target.closest?.("[data-action]"))deafen();
  if(t){const k=t.dataset.gaToggle,p=prefs();p[k]=!p[k];A.save();t.setAttribute("aria-pressed",String(p[k]));t.closest(".ga-texts").classList.toggle("is-"+k,p[k]);}
  else if(b)play(b);
  else if(e.target.closest?.("[data-action]"))stop();
 },true);
 window.HSK_GIAO_AN={init(api){A=api;},ready,need,fill,levels:Object.keys(FILES),get,apply,plan,textsHtml,warmHtml,groupTitle};
})();
