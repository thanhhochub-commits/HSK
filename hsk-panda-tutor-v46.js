/* HSK Panda V45: free-first tutor. Reference lookup never pretends to be generative AI.
   Optional inference runs locally using Chrome LanguageModel or WebLLM, only after a click. */
(function(){
"use strict";
const MODEL_ID="Qwen2.5-0.5B-Instruct-q4f16_1-MLC",WEBLLM="https://esm.run/@mlc-ai/web-llm@0.2.84";
const state={words:[],learned:[],reviews:{},lesson:null,level:1,tab:"sentence",sentence:"",word:"",
 result:"",wordResult:"",quiz:[],quizIndex:0,quizChoice:null,correct:0,
 engine:null,session:null,mode:"none",loading:false,busy:false,status:""};
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const han=/[\u3400-\u9fff]/u;
const level=n=>n>=7||n===79?"HSK 7–9":"HSK "+n;
const marker=()=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 2 8 8 2-8 2-2 8-2-8-8-2 8-2z"/></svg>';
const arrow=()=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>';
const modeName=()=>state.mode==="chrome"?"AI Chrome (trên thiết bị)":state.mode==="webllm"?"Qwen2.5 0.5B (WebGPU)":"Chế độ cơ bản";
function renderPage(ctx){
 state.words=Array.isArray(ctx.words)?ctx.words:[];
 state.learned=Array.isArray(ctx.learned)?ctx.learned:[];
 state.reviews=ctx.reviews||{};state.level=Number(ctx.level)||1;state.lesson=ctx.lesson&&Array.isArray(ctx.lesson.dialogue)?ctx.lesson:null;
 return '<section class="panda-ai-root" aria-label="Panda AI Tutor">'
 +'<div class="ai-hero"><div class="ai-hero-copy">'
 +'<span class="ai-eyebrow">'+marker()+' GIA SƯ HỌC TẬP · HSK PANDA</span>'
 +'<h1>Hiểu sâu hơn.<br><span>Tiến bộ từng ngày.</span></h1>'
 +'<p>Giải thích từ vựng, đối chiếu câu tiếng Trung và ôn tập đúng những gì bạn đang học. Kích hoạt AI trên thiết bị khi cần chữa câu tự do.</p>'
 +'<div class="ai-hero-facts"><span>✓ Miễn phí</span><span>✓ Không nhập API key</span><span>✓ Có chế độ máy yếu</span></div></div>'
 +'<div class="ai-hero-mark" aria-hidden="true"><img src="hsk-atelier-hero-v44.svg?v=atelier44b-20261201" loading="lazy" alt=""></div></div>'
 +'<div class="ai-summary"><div><span>CẤP ĐỘ HIỆN TẠI</span><strong>'+level(state.level)+'</strong></div>'
 +'<div><span>TỪ ĐÃ HỌC</span><strong>'+state.learned.length+'</strong></div>'
 +'<div><span>ĐANG SỬ DỤNG</span><strong id="ai-current-mode">'+esc(modeName())+'</strong></div></div>'
 +(state.lesson?'<div class="ai-lesson-context"><span class="ai-lesson-spark">'+marker()+'</span><div><span class="ai-eyebrow">GẮN VỚI BÀI HỌC CỦA BẠN</span><h3>'+esc(state.lesson.title)+'</h3><p>'+esc(state.lesson.topic||"Luyện hội thoại tiếng Trung")+'</p></div><button type="button" class="btn secondary" data-ai-action="lesson-example">Luyện câu trong bài '+arrow()+'</button></div>':'')
 +'<div class="ai-layout"><section class="panel ai-workspace"><div class="ai-section-head"><div>'
 +'<span class="ai-eyebrow">GÓC LUYỆN TẬP</span><h2>Panda AI Tutor</h2></div><span class="ai-badge">BẢN THỬ NGHIỆM</span></div>'
 +'<div class="ai-tabs" role="tablist" aria-label="Loại bài luyện">'
 +'<button type="button" role="tab" data-ai-action="tab" data-tab="sentence">Chữa câu</button>'
 +'<button type="button" role="tab" data-ai-action="tab" data-tab="word">Tra từ HSK</button>'
 +'<button type="button" role="tab" data-ai-action="tab" data-tab="quiz">Ôn từ yếu</button></div>'
 +'<div id="ai-panel-body"></div></section>'
 +'<aside class="ai-aside"><section class="panel ai-model-card"><div class="ai-model-symbol">'+marker()+'</div>'
 +'<span class="ai-eyebrow">CHỮA CÂU BẰNG AI THỰC</span><h2>AI chạy trên thiết bị</h2>'
 +'<p>Mô hình được tải khi bạn chủ động bật. Không gửi bài nhập đến API AI của HSK Panda.</p>'
 +'<div class="ai-runtime" id="ai-runtime" role="status" aria-live="polite"></div>'
 +'<div class="ai-model-buttons"><button type="button" class="btn" data-ai-action="native">Bật AI có sẵn trong Chrome '+arrow()+'</button>'
 +'<button type="button" class="btn secondary" data-ai-action="webgpu">Tải AI WebGPU về máy '+arrow()+'</button></div>'
 +'<p class="ai-smallprint">WebGPU yêu cầu GPU tương thích, khoảng 945 MB bộ nhớ GPU cho mô hình Qwen2.5 0.5B và tải tệp mô hình lần đầu. Chức năng cơ bản luôn dùng được dù máy không hỗ trợ AI.</p>'
 +'</section><section class="panel ai-info-card"><h3>Phân biệt kết quả</h3>'
 +'<p><b>Đối chiếu HSK:</b> tra dữ liệu đã biên soạn, không tự khẳng định câu đúng ngữ pháp.</p>'
 +'<p><b>AI cục bộ:</b> thử chữa câu mới nhưng có thể nhầm lẫn, không thay thế giáo viên hay kết quả thi.</p>'
 +'<p><b>Bài ôn:</b> dựa trên từ đã học và lịch SRS, không tự ghi điểm hay sửa dữ liệu học.</p>'
 +'</section></aside></div></section>';
}
function pane(){
 if(state.tab==="word")return '<div class="ai-pane"><label class="ai-label" for="ai-word-input">Nhập từ tiếng Trung muốn tra cứu</label>'
 +'<div class="ai-word-row"><input class="ai-input" maxlength="70" id="ai-word-input" placeholder="例如: 你好、学习、朋友">'
 +'<button type="button" class="btn" data-ai-action="lookup">Tra trong HSK '+arrow()+'</button></div>'
 +'<p class="ai-help">Nghĩa và Pinyin được lấy từ thư viện HSK Panda, không phải do AI tự tạo.</p>'
 +'<div class="ai-output" id="ai-word-result" aria-live="polite">'+state.wordResult+'</div></div>';
 if(state.tab==="quiz"){
   let body='<div class="ai-pane"><div class="ai-quiz-header"><h3>Tự ôn theo tiến độ</h3>'
    +'<p>Ưu tiên các từ bạn đã đánh dấu học và những từ đến hạn ôn bằng SRS. Mỗi lượt có tối đa năm câu.</p></div>';
   if(!state.quiz.length)body+='<button type="button" class="btn" data-ai-action="quiz-start">Tạo 5 câu ôn tập '+arrow()+'</button>';
   else if(state.quizIndex>=state.quiz.length){
    body+='<div class="ai-result"><span class="ai-result-kicker">KẾT QUẢ BÀI ÔN</span><h3>'+state.correct+' / '+state.quiz.length+' câu đúng</h3>'
     +'<p>Bài ôn này chưa thay đổi điểm SRS. Bạn có thể mở Flashcard để ghi nhớ lại những từ chưa thuộc.</p>'
     +'<button type="button" class="btn" data-ai-action="quiz-start">Tạo bài mới '+arrow()+'</button></div>';
   }else{
    const q=state.quiz[state.quizIndex],answered=state.quizChoice!==null;
    body+='<div class="ai-question"><span class="ai-result-kicker">CÂU '+(state.quizIndex+1)+' / '+state.quiz.length+'</span>'
     +'<h3 lang="zh-Hans">'+esc(q.word.h)+'</h3><p>'+esc(q.word.p)+' · '+level(q.word.level)+'</p>'
     +'<strong>Chọn nghĩa tiếng Việt tương ứng</strong><div class="ai-options">'
     +q.choices.map((v,i)=>'<button type="button" data-ai-action="quiz-answer" data-i="'+i+'" '+(answered?'disabled':'')+' class="ai-option '+(answered&&i===q.answer?"right":answered&&i===state.quizChoice?"wrong":"")+'">'+esc(v)+'</button>').join("")
     +'</div>'+(answered?'<div class="ai-result-inline">'+(state.quizChoice===q.answer?'Đúng rồi!':'Chưa đúng. Nghĩa trong thư viện: '+esc(q.word.v))+'</div>'
     +'<button type="button" class="btn" data-ai-action="quiz-next">'+(state.quizIndex===state.quiz.length-1?'Xem kết quả':'Câu tiếp theo')+' '+arrow()+'</button>':'')+'</div>';
   }
   return body+'</div>';
 }
 return '<div class="ai-pane"><label for="ai-sentence-input" class="ai-label">Nhập một câu tiếng Trung muốn kiểm tra</label>'
 +'<textarea id="ai-sentence-input" class="ai-textarea" maxlength="260" rows="5" placeholder="我昨天去学校学习中文。"></textarea>'
 +'<div class="ai-input-footer"><span id="ai-char-count">0 / 260 ký tự</span><span>Không nhập dữ liệu riêng tư</span></div>'
 +'<div class="ai-actions"><button type="button" class="btn" data-ai-action="rules">Đối chiếu dữ liệu HSK '+arrow()+'</button>'
 +'<button type="button" class="btn secondary" data-ai-action="ai">Nhờ AI chữa sâu '+marker()+'</button></div>'
 +'<div class="ai-output" id="ai-sentence-result" aria-live="polite">'+state.result+'</div>'
 +'<p class="ai-help">Nếu chưa bật AI, website chỉ đối chiếu từ vựng và ví dụ trong thư viện. Không chấm đúng/sai ngữ pháp theo cảm tính.</p></div>';
}
function refresh(){
 const el=document.getElementById("ai-panel-body");if(!el)return;
 el.innerHTML=pane();
 document.querySelectorAll(".ai-tabs button").forEach(b=>{const on=b.dataset.tab===state.tab;b.classList.toggle("active",on);b.setAttribute("aria-selected",String(on));b.tabIndex=on?0:-1;});
 const txt=document.getElementById("ai-sentence-input");if(txt){txt.value=state.sentence;const count=document.getElementById("ai-char-count");if(count)count.textContent=Array.from(state.sentence).length+" / 260 ký tự";}
 const word=document.getElementById("ai-word-input");if(word)word.value=state.word;
 status();
}
function status(){
 const t=document.getElementById("ai-runtime"),label=document.getElementById("ai-current-mode");
 if(t){t.textContent=(state.loading||state.busy?state.status||"AI đang xử lý...":state.mode!=="none"?"Đã sẵn sàng: "+modeName():state.status||"Chưa kích hoạt AI. Có thể luyện tập cơ bản ngay.");t.dataset.state=state.loading||state.busy?"loading":state.mode!=="none"?"ready":"idle";}
 if(label)label.textContent=modeName();
 document.querySelectorAll('.panda-ai-root [data-ai-action="ai"],.panda-ai-root [data-ai-action="native"],.panda-ai-root [data-ai-action="webgpu"]').forEach(b=>{b.disabled=state.loading||state.busy;});
}
function setStatus(v){state.status=String(v||"").slice(0,320);status();}
function matches(sentence,limit){
 const result=[],used=new Set(),q=sentence.trim();
 const candidates=state.words.filter(w=>w&&w.h&&w.v&&w.p&&w.h.length<=15&&q.includes(w.h)).sort((a,b)=>b.h.length-a.h.length||a.level-b.level);
 for(const w of candidates){if(used.has(w.h))continue;used.add(w.h);result.push(w);if(result.length>=limit)break;}
 return result;
}
function rows(words){return '<div class="ai-dictionary">'+words.map(w=>'<div class="ai-dict-row"><strong lang="zh-Hans">'+esc(w.h)+'</strong><span>'+esc(w.p)+'</span><span>'+esc(w.v)+'</span><small>'+level(w.level)+'</small></div>').join("")+'</div>';}
function rules(){
 const q=state.sentence.trim();if(!q){state.result='<p class="ai-alert">Hãy nhập câu muốn kiểm tra.</p>';refresh();return;}
 if(!han.test(q)){state.result='<p class="ai-alert">Vui lòng nhập ít nhất một chữ Hán.</p>';refresh();return;}
 const w=matches(q,8),norm=t=>String(t||"").replace(/[\s。，！？,!.?]/g,"");
 const direct=state.words.some(item=>item&&item.ex&&norm(item.ex)===norm(q));
 const repeat=/([。，！？])\1|的的|了了|吗吗/u.test(q);
 state.result='<div class="ai-result"><span class="ai-result-kicker">ĐỐI CHIẾU THƯ VIỆN · CHƯA CHẤM NGỮ PHÁP</span><h3>Nhận diện từ vựng</h3>'
 +'<p>Đối chiếu trực tiếp với dữ liệu HSK hiện có. Chưa đủ cơ sở khẳng định câu bạn viết đúng hoặc sai ngữ pháp.</p>'
 +(direct?'<p class="ai-alert ok">Câu này khớp một ví dụ có sẵn trong thư viện. Đây không phải kết luận về mọi cách diễn đạt.</p>':'')
 +(repeat?'<p class="ai-alert">Phát hiện ký tự hoặc dấu câu lặp liền nhau. Nên kiểm tra lại trong ngữ cảnh.</p>':'')
 +(w.length?rows(w):'<p>Chưa tìm thấy cụm từ khớp trực tiếp. Điều đó không chứng minh câu sai.</p>')
 +'<p class="ai-help">Muốn nhận xét ngữ pháp câu mới, hãy bật mô hình AI trên thiết bị và nhấn “Nhờ AI chữa sâu”.</p></div>';refresh();
}
function lookup(){
 const q=state.word.trim();if(!q){state.wordResult='<p class="ai-alert">Nhập từ tiếng Trung để bắt đầu.</p>';refresh();return;}
 const a=state.words.filter(w=>w&&w.h&&w.v&&(w.h===q||w.h.includes(q)||(q.includes(w.h)&&w.h.length>1)));
 a.sort((x,y)=>Number(y.h===q)-Number(x.h===q)||Math.abs(x.h.length-q.length)-Math.abs(y.h.length-q.length)||x.level-y.level);
 const out=[],used=new Set();for(const w of a){const key=w.h+"|"+w.p+"|"+w.v;if(used.has(key))continue;used.add(key);out.push(w);if(out.length>=12)break;}
 state.wordResult='<div class="ai-result"><span class="ai-result-kicker">TỪ ĐIỂN HSK PANDA</span><h3>'+(out.length?out.length+" kết quả phù hợp":"Chưa có trong thư viện")+'</h3>'
 +(out.length?rows(out):'<p>Không tự tạo nghĩa cho từ chưa được kiểm chứng.</p>')+'</div>';refresh();
}
function shuffle(v){const a=v.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function quizStart(){
 const lvl=state.level>=7?79:state.level,learned=new Set(state.learned);
 const pool=state.words.filter(w=>w?.h&&w?.v&&w?.p&&w.level===lvl&&w.v.length<58&&w.h.length<8);
 const known=pool.filter(w=>learned.has(w.id));
 const due=known.filter(w=>state.reviews[w.id]&&Number(state.reviews[w.id].next||0)<=Date.now());
 const priority=[...shuffle(due),...shuffle(known),...shuffle(pool)];
 const picked=[],used=new Set();
 for(const w of priority){if(used.has(w.h))continue;used.add(w.h);picked.push(w);if(picked.length>=5)break;}
 state.quiz=picked.map(word=>{
   const seenMeanings=new Set([word.v]);
   const distractors=[];
   const candidates=shuffle(pool.filter(w=>w.h!==word.h&&w.v!==word.v))
     .concat(shuffle(state.words.filter(w=>w?.v&&w.h!==word.h&&w.v!==word.v&&w.v.length<58)));
   for(const candidate of candidates){if(!candidate?.v||seenMeanings.has(candidate.v))continue;seenMeanings.add(candidate.v);distractors.push(candidate.v);if(distractors.length===3)break;}
   const choices=shuffle([word.v,...distractors]);
   return {word,choices,answer:choices.indexOf(word.v)};
 }).filter(q=>q.choices.length===4);
 state.quizIndex=0;state.quizChoice=null;state.correct=0;refresh();
}
function answer(n){
 const q=state.quiz[state.quizIndex];if(!q||state.quizChoice!==null||!Number.isInteger(n)||n<0||n>3)return;
 state.quizChoice=n;if(n===q.answer)state.correct++;refresh();
}
function next(){if(state.quizChoice===null)return;state.quizIndex++;state.quizChoice=null;refresh();}
async function native(){
 if(state.loading||state.busy)return;
 if(!window.LanguageModel?.create){setStatus("Trình duyệt này chưa có Chrome Prompt API. Hãy dùng WebGPU nếu máy hỗ trợ, hoặc tiếp tục chế độ cơ bản.");return;}
 state.loading=true;setStatus("Đang kiểm tra mô hình tích hợp Chrome...");
 try{
   const a=await window.LanguageModel.availability?.();
   if(a==="unavailable")throw Error("Mô hình không khả dụng trên thiết bị.");
   const session=await window.LanguageModel.create();
   state.session=session;state.mode="chrome";setStatus("AI Chrome đã sẵn sàng để chữa câu mới.");
 }catch(e){setStatus("Không bật được AI Chrome: "+String(e.message||e).slice(0,170));}
 finally{state.loading=false;status();}
}
async function webgpu(){
 if(state.loading||state.busy)return;
 if(!navigator.gpu?.requestAdapter){setStatus("WebGPU không được hỗ trợ trên máy này. Tra từ và bài ôn vẫn hoạt động.");return;}
 state.loading=true;setStatus("Đang kiểm tra GPU...");
 try{
   const adapter=await navigator.gpu.requestAdapter();
   if(!adapter)throw Error("Không tìm thấy GPU phù hợp.");
   setStatus("Đang tải thư viện mô hình (chỉ khi bạn yêu cầu)...");
   const sdk=await import(WEBLLM);
   if(!sdk.prebuiltAppConfig?.model_list?.some(m=>m.model_id===MODEL_ID))throw Error("Bản SDK chưa hỗ trợ mô hình Qwen2.5 này.");
   state.engine=await sdk.CreateMLCEngine(MODEL_ID,{initProgressCallback:p=>setStatus("Mô hình: "+String(p?.text||"đang tải").slice(0,140)+(typeof p?.progress==="number"?" · "+Math.round(p.progress*100)+"%":""))});
   state.mode="webllm";setStatus("Đã tải xong Qwen2.5 0.5B. Có thể chữa câu cục bộ.");
 }catch(e){setStatus("Không tải được AI WebGPU: "+String(e.message||e).slice(0,170)+". Bạn vẫn dùng được chức năng cơ bản.");}
 finally{state.loading=false;status();}
}
async function ai(){
 const text=state.sentence.trim();
 if(!text||!han.test(text)){rules();return;}
 if(state.mode==="none"){state.result='<p class="ai-alert">Chưa có mô hình AI được bật. Chọn một trong hai tùy chọn bên phải trước khi yêu cầu chữa câu tự do.</p>';refresh();return;}
 if(state.loading||state.busy)return;
 state.busy=true;setStatus("Đang kiểm tra câu trên thiết bị...");
 const lessonNote=state.lesson?"Ngữ cảnh bài học: "+String(state.lesson.title||"")+"; cấu trúc ngữ pháp: "+String(state.lesson.grammar||"")+"; "+String(state.lesson.rule||"").slice(0,300)+". ":"";
 const user="Bạn là gia sư tiếng Trung cho người Việt. "+lessonNote+"Nhận xét câu dưới đây cẩn thận, không bịa lỗi. Trả lời TIẾNG VIỆT ngắn gọn theo mục: 1. Có lỗi rõ ràng không; 2. Câu đề xuất bằng chữ Hán; 3. Giải thích lý do; 4. Ví dụ tương tự. Nếu câu đã đúng hoặc có nhiều cách viết đúng, nói rõ. Không tự chấm điểm HSK.\nCâu: "+text;
 try{
   let output="";
   if(state.mode==="chrome"&&state.session?.prompt)output=await state.session.prompt(user);
   else if(state.mode==="webllm"&&state.engine){
     const r=await state.engine.chat.completions.create({messages:[{role:"system",content:"You help Vietnamese learners of Mandarin. Respond concisely in Vietnamese, Chinese examples. Admit ambiguity and never invent mistakes."},{role:"user",content:user}],temperature:.2,max_tokens:430});
     output=r?.choices?.[0]?.message?.content||"";
   }
   output=String(output).trim().slice(0,4000);
   if(!output)throw Error("Mô hình không trả lại lời giải thích.");
   state.result='<div class="ai-result"><span class="ai-result-kicker">GỢI Ý TỪ AI CỤC BỘ · CẦN KIỂM CHỨNG</span><h3>Gợi ý chữa câu</h3>'
    +'<div class="ai-model-output">'+esc(output)+'</div><p class="ai-help">AI có thể nhầm ngữ pháp hoặc diễn đạt; đây không phải kết quả chấm thi hay chứng nhận HSK.</p></div>';
 }catch(e){state.result='<p class="ai-alert">AI chưa sửa được câu: '+esc(String(e.message||e).slice(0,200))+'. Nội dung nhập vẫn còn để bạn thử lại.</p>';}
 finally{state.busy=false;refresh();}
}
function mount(){if(document.querySelector(".panda-ai-root"))refresh();}
document.addEventListener("click",e=>{
 const b=e.target.closest(".panda-ai-root [data-ai-action]");if(!b)return;
 switch(b.dataset.aiAction){
   case "tab":state.tab=b.dataset.tab||"sentence";refresh();break;
   case "lesson-example":{
 const dialog=state.lesson?.dialogue||[],line=dialog[0]?.[0];
 if(typeof line==="string"&&line.trim()){state.tab="sentence";state.sentence=line.slice(0,260);state.result="";refresh();document.getElementById("ai-sentence-input")?.focus();}
 break;
 }
 case "rules":rules();break;
   case "lookup":lookup();break;
   case "quiz-start":quizStart();break;
   case "quiz-answer":answer(Number(b.dataset.i));break;
   case "quiz-next":next();break;
   case "native":native();break;
   case "webgpu":webgpu();break;
   case "ai":ai();break;
 }
});
document.addEventListener("input",e=>{
 if(!e.target.closest(".panda-ai-root"))return;
 if(e.target.id==="ai-sentence-input"){state.sentence=e.target.value;const count=document.getElementById("ai-char-count");if(count)count.textContent=Array.from(state.sentence).length+" / 260 ký tự";}
 if(e.target.id==="ai-word-input")state.word=e.target.value;
});
document.addEventListener("keydown",e=>{
 if(e.target.id==="ai-word-input"&&e.key==="Enter"){e.preventDefault();lookup();}
 if(e.target.id==="ai-sentence-input"&&(e.ctrlKey||e.metaKey)&&e.key==="Enter"){e.preventDefault();rules();}
});
window.HSKPandaTutor=Object.freeze({renderPage,mount});
})();
