/* The two languages of a lesson, "Song Ngữ" and "Tiếng Trung". Questions, titles and grammar notes are written out in both (see "Both
   languages" below). The app still writes its screens in Vietnamese; while a lesson carries
   .is-zh this file turns the labels into Chinese as they appear and folds every other Vietnamese text (meanings,
   translations) behind a small mark that opens on a tap. Switching back only renders the lesson anew. */
(function(){
 const T={
  // steps and parts
  "Từ vựng":"生词","Bài khóa":"课文","Ngữ pháp":"语法","Kiến thức":"知识","Luyện nghe":"听力","Luyện tập":"练习","Kiểm tra":"测试",
  "Từ mới":"生词表","Thẻ nhớ":"单词卡","Nghe chọn nghĩa":"听音选字","Nghe chép câu":"听写句子","Chọn chữ Hán":"看拼音选汉字","Ghép cặp":"配对","Điền từ":"选词填空","Gõ chữ Hán":"看拼音写汉字","Bài tập":"课后练习","Phản xạ 60 giây":"60秒快答","Kiểm tra cuối bài":"本课测试",
  "Đọc từng từ và bấm loa để nghe. Chưa cần thuộc ngay.":"读一读每个生词，点喇叭听发音。现在不用马上记住。",
  "Nhìn chữ và thử nhớ nghĩa. Bấm vào thẻ để xem đáp án, rồi chọn Đã nhớ hoặc Chưa thuộc.":"看汉字，想一想意思。点卡片看答案，然后选“记住了”或“没记住”。",
  "Nghe và đọc từng câu, sau đó trả lời câu hỏi ở cuối trang.":"一句一句地听和读，然后回答页面下方的问题。",
  "Đọc từng mục cùng ví dụ, sau đó làm phần kiểm tra ở cuối trang.":"先看每个语言点和例句，再做页面下方的练习。",
  "Bấm loa để nghe một từ, rồi chọn nghĩa đúng.":"点喇叭听一个词，然后选出你听到的汉字。",
  "Nghe cả câu rồi gõ lại bằng chữ Hán. Khó quá thì xem gợi ý nghĩa.":"听完整句，用汉字写下来。太难的话，可以看提示。",
  "Đọc nghĩa tiếng Việt, chọn chữ Hán đúng.":"看拼音，选出正确的汉字。",
  "Chọn một chữ Hán và nghĩa của nó. Phần này chơi để nhớ từ, không tính điểm.":"把汉字和拼音配成一对。这部分帮助你记单词，不计分。",
  "Chọn từ hợp với chỗ trống trong câu.":"选择合适的词语填空。",
  "Đọc nghĩa, gõ chữ Hán bằng bàn phím pinyin.":"看拼音，用拼音输入法写出汉字。",
  "Làm bài tập của bài, xem lời giải từng câu ở cuối trang.":"做本课练习，交卷后看每道题的讲解。",
  "Chọn chữ Hán thật nhanh. Phần này để thử sức, không tính vào tiến độ.":"又快又准地选出汉字。这部分是挑战，不计入学习进度。",
  "Đúng từ 80% là đạt. Làm xong sẽ có lời giải từng câu.":"答对80%就通过。做完以后，每道题都有讲解。",
  // moving on
  "Bài tiếp theo":"下一课","Về lộ trình":"回到学习路线","Ôn từ bài trước":"复习学过的生词","Chuyển phần":"切换学习内容","Lộ trình":"学习路线","Trang chủ":"首页","Kế hoạch học":"学习计划","Khám phá":"发现","Luyện đề":"模拟考试","Flashcard":"单词卡","Tiến độ":"学习进度","đã xong":"已完成",
  // new words
  "Câu hỏi dẫn vào bài":"热身问题","Học xong bài này bạn sẽ làm được gì?":"学完这一课，你能做什么？","Nhớ và dùng được":"记住并会用","của bài.":"。","Đã nhớ":"记住了","Chưa thuộc":"没记住",
  "Trọng tâm bài học":"本课重点","Bài học theo chủ đề":"主题课","Luyện tập nâng cao HSK 7–9":"HSK 7–9 提高练习","Bài luyện tập":"练习课","Từ vựng, mẫu câu và bài tập xoay quanh một chủ đề.":"生词、句型和练习都围绕一个主题。",
  // cards
  "Mặt trước":"正面","Mặt sau":"背面","Xem nghĩa, chạm để lật":"点一下，看意思","Về mặt trước, chạm để lật":"点一下，回到正面","Câu ví dụ":"例句","Nghe rảnh tay":"自动播放","Dừng nghe":"停止播放","Dừng nghe rảnh tay":"停止播放","Dịch ví dụ":"翻译例句","Thiết lập":"设置","Lật Flashcard":"翻卡片","Nghe từ":"听生词","Nghe câu ví dụ":"听例句","Hoàn tác":"撤销",
  "Phím cách để lật thẻ, ← chưa thuộc, → đã nhớ, Backspace để hoàn tác":"按空格键翻卡片，← 没记住，→ 记住了，Backspace 撤销","Chạm thẻ để lật. Vuốt phải: đã nhớ, vuốt trái: chưa thuộc.":"点卡片翻面。向右滑：记住了；向左滑：没记住。",
  "Xong một lượt":"这一轮完成了","Xong phần này":"这部分完成了","Không có từ phù hợp":"没有合适的词语","Ôn lại":"再复习一遍","Đổi thiết lập":"更改设置","Làm lại":"再做一遍",
  "Thiết lập buổi học":"学习设置","Phạm vi từ":"生词范围","Từ chưa nhớ":"没记住的词","Toàn bộ từ":"全部生词","Từ đến hạn ôn":"该复习的词","Số từ mỗi lượt":"每轮生词数","Toàn bộ":"全部","Thứ tự":"顺序","Theo thứ tự bài":"按课文顺序","Ngẫu nhiên":"随机","Hiệu ứng lật thẻ":"翻卡动画","Hủy":"取消","Áp dụng và bắt đầu lượt mới":"保存并重新开始","Đóng":"关闭",
  // drills
  "Đã đúng":"答对","Nghe và chọn nghĩa đúng":"听一听，选出正确的汉字","Nhấn loa để nghe hoặc nghe lại":"点喇叭听，可以反复听","Chọn chữ Hán có nghĩa sau":"看拼音，选出正确的汉字","Nhập chữ Hán tương ứng":"看拼音，写出汉字","Chọn từ điền vào chỗ trống":"选词填空","Chọn một đáp án để nhận phản hồi ngay.":"选一个答案，马上看结果。","Nhập đáp án rồi nhấn Enter hoặc Kiểm tra.":"写好以后，按 Enter 键或点“检查”。","Câu tiếp theo →":"下一题 →","Từ trả lời sai sẽ quay lại cuối lượt học.":"答错的词会在这一轮最后再出现。","Chính xác!":"正确！","Chưa đúng · từ này sẽ được luyện lại":"不对 · 这个词还会再练一次","Nghe từ tiếng Trung":"听生词","Nhập chữ Hán":"写汉字","Nhập chữ Hán...":"写汉字……",
  "Chưa có câu mẫu phù hợp":"没有合适的例句","Bộ từ này chưa đủ câu ví dụ cho dạng điền từ. Bạn sang phần tiếp theo nhé.":"这些生词的例句不够，不能做填空题。请继续下一部分。",
  "Chơi lại":"再玩一次","Chọn một chữ Hán và nghĩa tương ứng.":"选一个汉字和它的拼音。","Chọn thẻ tương ứng.":"选出对应的卡片。","Ghép đúng!":"配对正确！","Chưa khớp, hãy chọn lại.":"不对，请再选一次。","Đã ghép đúng tất cả các cặp.":"全部配对正确。",
  "Bắt đầu":"开始","Tiếp tục":"继续","Kết thúc phản xạ":"快答结束","Chọn chữ Hán tương ứng":"选出正确的汉字","Chọn nhanh và chính xác.":"又快又准地选。",
  // texts
  "Pinyin":"拼音","Nghe cả bài":"听全文","Nghe câu này":"听这一句","Nghe":"听","Đọc theo chủ điểm":"主题阅读","Luyện đọc":"阅读练习","Câu luyện từ vựng trong ngữ cảnh":"生词例句","Đọc từng câu, nghe phát âm rồi trả lời câu hỏi bên dưới.":"一句一句地读和听，然后回答下面的问题。",
  // grammar
  "Ngữ âm":"语音","Giao tiếp":"交际","Chữ Hán":"汉字","Phát âm":"发音","Cách dùng và phân biệt từ":"词语用法与辨析","Diễn đạt và tổ chức văn bản":"表达与篇章","Kiến thức giao tiếp và phát âm":"交际与发音","Ngữ pháp trong bài":"本课语法","Ngữ pháp trọng tâm":"重点语法","Cách dùng:":"用法：","Bài này không có điểm ngữ pháp mới.":"本课没有新的语法点。","Chưa có ví dụ.":"没有例句。",
  "Cách dùng":"用法","Phân biệt từ":"词语辨析","Diễn đạt":"表达",
  "Bản dịch để tham khảo":"译文仅供参考","Dịch tự động, chỉ để tham khảo":"机器翻译，仅供参考","Từ này chưa có câu ví dụ.":"这个词没有例句。",
  // questions
  "Hiểu nội dung":"理解课文","Kiểm tra kiến thức":"语言知识练习","Bài tập của bài":"本课练习","Điền từ theo ngữ cảnh":"选词填空","Kiểm tra tổng hợp":"综合测试","Làm xong, bấm nút cuối trang để xem đáp án và lời giải từng câu.":"做完以后，点页面下方的按钮，看答案和讲解。","Chọn phương án khớp với kiến thức và câu mẫu đã học.":"根据学过的内容，选出正确答案。",
  "Đúng hay sai":"判断对错","Chọn đáp án đúng":"选出正确答案","Sắp xếp thành câu đúng":"排列顺序，组成句子","Chọn câu đáp phù hợp":"选出合适的回答","Kiểm tra đáp án":"检查答案","Nộp bài kiểm tra":"交卷","Làm lại phần này":"再做一遍","Đúng":"对","Sai":"错","Đúng.":"正确。","Chưa đúng.":"不对。",
  "Kết quả đã được lưu.":"成绩已保存。","Đọc phần giải thích ở từng câu rồi thử lại.":"请看每道题的讲解，然后再试一次。",
  "KẾT QUẢ HỌC TẬP":"学习成绩","Đã hoàn thành bài học":"本课已完成","Tiến độ củng cố":"复习进度","Đọc hiểu":"阅读","Kiến thức ngôn ngữ":"语言知识",
  // dictation
  "Nghe chép chính tả":"听写","Phát câu nghe":"播放句子","Đang phát câu nghe":"正在播放","Dừng phát":"停止播放","Nghe lại không giới hạn":"可以反复听","Tốc độ đọc":"语速","Giọng đọc tổng hợp · Nghe và nhập lại câu để củng cố kỹ năng.":"合成语音 · 听句子，再写下来。","Câu tiếng Trung bạn nghe được":"你听到的句子","Gợi ý nghĩa":"看提示","Xem đáp án":"看答案","Ẩn đáp án":"隐藏答案","Danh sách câu nghe":"听力句子列表","Câu trước":"上一句","Câu tiếp theo":"下一句","Bạn đã trả lời đúng câu này trước đây.":"这一句你以前答对过。",
  "Dừng đọc":"停止播放","Đang chuẩn bị phát…":"正在准备……","Đã phát xong · Nhấn phát để nghe lại.":"播放完了 · 可以再听一遍。","Đã dừng · Nhấn phát để nghe lại.":"已停止 · 可以再听一遍。","Đã dừng.":"已停止。","Không phát được giọng đọc. Hãy thử lại.":"播放失败，请再试一次。","Không phát được giọng đọc.":"播放失败。",
  "Xem đáp án không tính hoàn thành.":"看答案不算完成。","Nhập câu vừa nghe.":"请先写下你听到的句子。","Chưa khớp câu mẫu. Hãy nghe lại hoặc xem gợi ý.":"跟原句不一样。请再听一遍，或者看提示。","Câu chưa đạt tiếp theo":"下一个没完成的句子","Tiếp: Luyện tập →":"下一步：练习 →",
  // handwriting tasks of lesson 1-3
  "Luyện chữ Hán và vận dụng":"汉字与表达练习","Thực hành viết theo yêu cầu và tự đánh giá bài làm.":"按要求写一写，然后自己检查。","Tự lưu nội dung khi nhập.":"内容会自动保存。",
  "Nhận biết và luyện viết chữ":"认字和写字","Giới thiệu tên":"介绍名字","Nghề nghiệp":"职业","Quốc tịch":"国籍","Vận dụng giao tiếp":"会话练习",
  "Chưa tải được nội dung":"内容没有打开","Đang mở bài học":"正在打开课文","Câu mẫu của bài sẽ hiện trong giây lát.":"课文马上就来。"
 };
 const POS={"danh từ":"名词","động từ":"动词","tính từ":"形容词","phó từ":"副词","đại từ":"代词","liên từ":"连词","giới từ":"介词","lượng từ":"量词","số từ":"数词","trợ từ":"助词","thán từ":"叹词","tượng thanh":"拟声词","từ tượng thanh":"拟声词","trợ động từ":"能愿动词","động từ năng nguyện":"能愿动词","đại từ nghi vấn":"疑问代词","trợ từ nghi vấn":"疑问助词","cụm động từ":"动词短语","cụm phó từ":"副词短语","cụm từ":"短语","thành ngữ":"成语","tiền tố":"前缀","hậu tố":"后缀","danh từ riêng":"专有名词","tên riêng":"专有名词","số lượng từ":"数量词","quán dụng ngữ":"惯用语","tục ngữ":"俗语","mẫu câu":"句型","ngữ khí từ":"语气词","động từ ly hợp":"离合词"};
 const pos=t=>{const a=t.toLowerCase().split(/\s*[\/,;]\s*/).map(x=>POS[x]);return a.every(Boolean)?a.join("/"):null;};
 const part=t=>T[t]||t.split(/ & |, /).map(x=>T[x]||T[x[0].toUpperCase()+x.slice(1)]).reduce((a,x)=>a===null||!x?null:a?a+"与"+x:x,"")||null;
 /* [pattern, Chinese, group that stays Vietnamese]. The Chinese may be a function of the match; null means "no match after all". */
 const R=[
  [/^(HSK [\d–-]+) · Bài (\d+)(?: · .*)?$/,m=>/[\u3400-\u9fff]/.test(m[0])?m[1]+" · 第"+m[2]+"课 · "+m[0].split(" · ").slice(2).join(" · "):m[1]+" · 第"+m[2]+"课"],
  [/^Phần tiếp: (.+)$/,m=>part(m[1])&&"下一步："+part(m[1])],
  [/^Học phần còn thiếu: (.+)$/,m=>part(m[1])&&"还没学完："+part(m[1])],
  [/^Về phần trước: (.+)$/,m=>part(m[1])&&"上一步："+part(m[1])],
  [/^Thoát bài học, về (.+)$/,m=>"离开课文，回到"+(T[m[1]]||"上一页")],
  [/^Các phần của bước (.+)$/,m=>part(m[1])&&part(m[1])+"的内容"],
  [/^(\d+) trên 6 bước đã xong$/,"6步中已完成$1步"],
  [/^(\d+) từ mới$/,"$1个生词"],
  [/^Hiểu (?:(\d+) )?bài khóa: .*$/,m=>"读懂"+(m[1]||1)+"篇课文。"],
  [/^Dùng được: (.*)$/,m=>/[a-zA-ZÀ-ÖØ-öø-ỹ]/.test(m[1])?"学会本课的语言点。":"会用："+m[1]],
  [/^Từ mới bài khóa (\d+)(?: · .*)?$/,"课文$1 生词"],
  [/^Bài khóa (\d+)$/,"课文$1"],
  [/^Nghe ví dụ (\d+)$/,"听例句$1"],[/^Nghe ([\u3400-\u9fff（）()]+)$/,"听“$1”"],
  [/^(\d+) câu hỏi$/,"$1道题"],[/^(\d+) mục$/,"$1项"],[/^(\d+) ví dụ$/,"$1个例句"],[/^(\d+) mục kiến thức · (\d+) ví dụ song ngữ$/,"$1个语言点 · $2个例句"],
  [/^(.+?)( ·)? (\d\d)$/,m=>T[m[1]]&&T[m[1]]+" "+m[3]],
  [/^(\d+) từ$/,"$1个"],[/^Học (\d+) từ còn lại$/,"继续学剩下的$1个"],
  [/^(Đã nhớ|Đúng) (\d+) \/ (\d+) từ trong lượt này\.(?: Còn (\d+) từ chưa thuộc\.)?$/,m=>"这一轮"+(m[1]==="Đúng"?"答对":"记住")+" "+m[2]+" / "+m[3]+" 个。"+(m[4]?"还有"+m[4]+"个没记住。":"")],
  [/^(\d+) \/ (\d+) cặp · (\d+) lượt chọn$/,"$1 / $2 对 · 选了$3次"],
  [/^(\d+) giây$/,"$1秒"],[/^(\d+) đúng · (\d+) đã trả lời$/,"答对$1题 · 已答$2题"],
  [/^Đúng (\d+) \/ (\d+) câu đã trả lời · (\d+) từ trong lượt$/,"已答$2题，答对$1题 · 共$3个词"],
  [/^Câu trước: Đúng$/,"上一题：对"],[/^Câu trước: Sai · (.+)$/,"上一题：错 · $1"],
  [/^(\d+)\/(\d+) đã đạt$/,"完成 $1/$2"],[/^Câu (\d+)(, đã đạt)?$/,m=>"第"+m[1]+"句"+(m[2]?"，已完成":"")],
  [/^Vui lòng trả lời đủ (\d+) câu\.$/,"请先回答全部$1道题。"],
  [/^(\d+) \/ (\d+) · (Đạt|Cần ôn lại)$/,m=>m[1]+" / "+m[2]+" · "+(m[3]==="Đạt"?"通过":"还要复习")],
  [/^(\d+)\/6 phần · Lần gần nhất: (\d+)\/(\d+)$/,"完成$1/6步 · 最近一次：$2/$3"],[/^Câu cần ôn \((\d+)\)$/,"要复习的题（$1）"],
  [/^Mẫu tình huống theo (HSK [\d–-]+)\. .*$/,"$1 情景例句。每个句子都是独立的，帮助你在语境中学生词。"],
  [/^Luyện tập mở rộng (HSK [\d–-]+)\. .*$/,"$1 扩展练习。生词、句型和练习都围绕一个主题。"],
  [/^Đang đọc · (.+)$/,"正在播放 · $1"],[/^Gợi ý nghĩa: ([\s\S]+)$/,"提示： ",1],[/^([\u3400-\u9fff][^a-zA-ZÀ-ÖØ-öø-ỹ]*) · ([\s\S]+)$/,"$1 ",2]
 ];
 const LATIN=/[a-zA-ZÀ-ÖØ-öø-ỹ]/,KEEP=/^(?:HSK[\s\d–-]*|Enter|Backspace|XP|[×←→\s]+)$/;
 // Pinyin and the lesson's own Chinese stay as they are; questions, titles and grammar notes already come in the chosen language.
 const PINYIN=".ls-py,.ga-py,.ga-read>i,.duck-focus-pinyin,.flash-v714-example-pinyin,.vn-py",ASIDE='[lang="zh-CN"],.vn-an,.duck-choice-letter,.ls-lang,svg,textarea,.duck-v8-question,.duck-v810-group,.ga-ask p,.ga-text h3,.duck-roadmap-grammar-point>h3,.duck-roadmap-grammar-point>p';
 const WORDS=".ga-new,.ls-words,.flash-v714-face"; // new words are learned through their meaning: the same in both languages
 const UNIT="article,.ga-line,.ga-para,li,.duck-linked-line,.duck-focus-answer,.duck-lesson-question,.duck-lesson-feedback";
 function translate(s){
  const t=s.trim();if(!t||!LATIN.test(t)||KEEP.test(t))return {zh:s};
  if(Object.hasOwn(T,t))return {zh:T[t]};
  for(const [re,zh,vi] of R){const m=re.exec(t);if(!m)continue;const out=typeof zh==="function"?zh(m):zh.replace(/\$(\d)/g,(_,n)=>m[n]);if(out)return {zh:out,vi:vi&&m[vi]};}
  const more=pos(t)||part(t);
  return more?{zh:more}:{vi:t};
 }
 const original=new WeakMap(); // the result line under a quiz: element -> its Vietnamese text and what it says now
 const scope=el=>el?.closest?.(".ls-room.is-zh,#duck-flash-setup");
 function text(n){
  const el=n.parentElement;if(!n.data.trim()||!el||el.closest(ASIDE)||el.closest(WORDS)||el.matches(PINYIN))return;
  if(n.data.trim()==="Kiểm tra"&&el.matches(".btn:not(.ls-step,.ls-chip)")){n.data="检查";return;} // the button, not the step
  const {zh,vi}=translate(n.data);if(!vi){if(zh!==n.data)n.data=zh;return;}
  const s=document.createElement("span");s.className="vn-an";s.lang="vi";s.tabIndex=0;s.setAttribute("role","button");s.setAttribute("aria-label","显示越南语");s.textContent=vi;
  if(zh)n.before(zh);
  n.replaceWith(s);
 }
 function label(el){for(const a of ["aria-label","placeholder"]){const v=el.getAttribute(a);if(v&&!el.matches(".ls-lang,.ls-lang *,.vn-an")){const {zh}=translate(v);if(zh&&zh!==v)el.setAttribute(a,zh);}}}
 function walk(root){
  const kept=[...(root.matches?.("#duckV8Feedback")?[root]:[]),...(root.querySelectorAll?.("#duckV8Feedback")||[])].map(el=>[el,el.textContent]);
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),all=[];while(w.nextNode())all.push(w.currentNode);
  all.forEach(text);[root,...(root.querySelectorAll?.("[aria-label],[placeholder]")||[])].forEach(el=>el.getAttribute&&label(el));
  for(const [el,vi] of kept)if(vi&&el.textContent!==vi)original.set(el,{vi,now:el.textContent});
 }
 const eye=new MutationObserver(list=>{
  if(!document.querySelector(".ls-room.is-zh"))return;
  const roots=new Set();
  for(const r of list){
   if(r.type==="childList"){const result=r.target.closest?.("#duckV8Feedback");if(result){if(scope(result))roots.add(result);continue;}for(const n of r.addedNodes)if(n.nodeType===1){if(scope(n))roots.add(n);else n.querySelectorAll(".ls-room.is-zh,#duck-flash-setup").forEach(x=>roots.add(x));}else if(n.nodeType===3&&scope(n.parentElement))roots.add(n.parentElement);}
   else if(r.type==="attributes"){if(scope(r.target))label(r.target);}
   else if(scope(r.target.parentElement))roots.add(r.target.parentElement);
  }
  for(const x of roots)if(x.isConnected)walk(x);
  eye.takeRecords(); // our own changes
 });
 /* Both languages. ZH: Vietnamese -> Chinese, VI: Chinese -> Vietnamese; filled by learn() with each level's texts (tools/giao-an/song-ngu). */
 const ZH=new Map(Object.entries({"Đúng":"对","Sai":"错","Bạn ấy đi máy bay":"她坐飞机去","Không có taxi":"没有出租车","Nhiều người":"很多人","Một người":"一个人","Để cảm ơn":"表示感谢","Để chào tạm biệt":"说再见","Để đáp lại lời xin lỗi":"回答别人的道歉","Không chào ai":"没跟人打招呼","Nhà ở ngay sau khách sạn":"他家就在饭店后面"})),VI=new Map();
 // Vietnamese of the Chinese answers (tools/giao-an/song-ngu/dap-an.txt); kept apart, a title may mean something else.
 const ANSWERS={},answers=x=>Object.assign(ANSWERS,x);
 const learn=(vi,zh)=>{if(vi&&zh&&vi!==zh){ZH.set(vi,zh);VI.set(zh,vi);}};
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
 // {zh, vi} of a text in either language; vi is empty when there is nothing to add.
 const two=t=>ZH.has(t)?{zh:ZH.get(t),vi:t}:{zh:t,vi:VI.get(t)||""};
 const lines=({zh,vi})=>esc(zh)+(vi&&!on?'<small class="sn-vi" lang="vi">'+esc(vi)+'</small>':"");
 const html=t=>lines(two(t));
 const sound=w=>String(w?.p||"").toLowerCase().replace(/[\s'’-]/g,"");
 // Each wrong option by its own word where that word is known; no two options may sound alike.
 function bySound(q,right,words,show,find){
  const used=new Set([sound(right)]),shown=new Set([show(right)]),free=w=>w&&w.p&&!used.has(sound(w))&&!shown.has(show(w));
  return q[1].map((a,i)=>{if(i===q[2])return show(right);const w=[words.find(x=>find(x,a)&&free(x)),words.find(x=>free(x)&&[...x.h].length===[...right.h].length),words.find(free)].find(Boolean);if(!w)return a;used.add(sound(w));shown.add(show(w));return show(w);});
 }
 // The sentence cut into at most six pieces, and the same wrong orders the lesson exercises use.
 function order(q,cn){
  const end=/[。！？?!]$/.exec(cn)?.[0]||"。",body=cn.replace(/[。！？?!]$/,"");
  let piece=window.Intl?.Segmenter?[...new Intl.Segmenter("zh",{granularity:"word"}).segment(body)].reduce((a,x)=>{if(x.isWordLike||!a.length)a.push(x.segment);else a[a.length-1]+=x.segment;return a;},[]):body.match(/.{1,2}/gu);
  if(piece.length<3)piece=[...body];
  if(piece.length>6){const n=piece.length;piece=Array.from({length:6},(_,i)=>piece.slice(Math.round(i*n/6),Math.round((i+1)*n/6)).join(""));}
  const n=piece.length,line=o=>o.join("").replace(/[，、；：]$/,"")+end,orders=[piece.slice().reverse(),[...piece.slice(1),piece[0]],[piece[n-1],...piece.slice(0,n-1)],[piece[1],piece[0],...piece.slice(2)],[...piece.slice(0,n-2),piece[n-1],piece[n-2]]].map(line);
  const wrong=[...new Set(orders)].filter(x=>x!==cn);if(wrong.length<q[1].length-1)return null;
  const mix=[...piece.filter((_,i)=>i%2),...piece.filter((_,i)=>i%2===0)];let k=0;
  return {zh:"排列顺序，组成句子："+mix.join(" / "),vi:"Sắp xếp thành câu đúng",options:q[1].map((_,i)=>i===q[2]?cn:wrong[k++])};
 }
 // Too short to cut: ask for its pinyin.
 function read(q,cn,words){
  const all=words.map(w=>w.lessonExample).filter(x=>x?.py),parts=[...cn.replace(/[。！？]$/,"")].map(c=>words.find(w=>w.h===c)?.p),own=all.find(x=>x.cn===cn)||(parts.every(Boolean)?{py:parts.join(" ")[0].toUpperCase()+parts.join(" ").slice(1)+(/[！？]$/.exec(cn)?.[0]==="！"?"!":".")}:null),wrong=[...new Set(all.map(x=>x.py))].filter(x=>x!==own?.py);let k=0;
  return own&&wrong.length>=q[1].length-1?{zh:"“"+cn+"”怎么读？",vi:"Câu này đọc thế nào?",options:q[1].map((_,i)=>i===q[2]?own.py:wrong[k++])}:null;
 }
 /* One question as the learner sees it: {legend, options, why(ok), recap}. The options keep their places, so marking by number holds.
    words: the lesson's words first, then others of the level. */
 function quiz(q,words,find=()=>null,peers=[]){
  const t=q[0],right=q[1][q[2]];let m,head,opts=null,note="",said=q[3]||"",ruled=false,ask="";
  const rough=cn=>words.some(w=>w.lessonExample?.viStatus==="machine"&&[w.lessonExample.cn,w.lessonExample.vi].includes(cn)); // machine translation, often wrong: never asked about nor shown
  if(m=/^(.+?)(?: \(([^()]*)\))? nghĩa là gì\?$/.exec(t)||/^Chọn nghĩa của (.+)$/.exec(t)){
   const w=words.find(x=>x.h===m[1]&&x.v===right)||words.find(x=>x.h===m[1]);note=m[1]+(w?.p?" "+w.p:"");ask="mean";
   if(on&&w?.p){head={zh:"“"+m[1]+"”怎么读？"};opts=bySound(q,w,words,x=>x.p,(x,a)=>x.v===a);}
   else head={zh:"“"+m[1]+"”"+(w?.p?"("+w.p+")":"")+"是什么意思？",vi:"“"+m[1]+"” nghĩa là gì?"};
  }else if(m=/^Từ nào có nghĩa “([\s\S]+)”\?$/.exec(t)||/^Chọn chữ Hán ứng với nghĩa: ([\s\S]+)$/.exec(t)){
   const w=words.find(x=>x.h===right&&x.v===m[1])||words.find(x=>x.h===right);note=right+(w?.p?" "+w.p:"");ask="word";
   if(on&&w?.p){head={zh:"哪个词读“"+w.p+"”？"};opts=bySound(q,w,words,x=>x.h,(x,a)=>x.h===a);}
   else head={zh:"哪个词的意思是“"+m[1]+"”？",vi:"Từ nào có nghĩa “"+m[1]+"”?"};
  }else if(m=/^Khôi phục (?:từ|cấu trúc) trong câu mẫu: (.+?) \(([\s\S]*)\)$/.exec(t)){note=m[1].replace("____",right);const bad=rough(note);head={zh:"选词填空："+m[1],vi:"Điền vào chỗ trống"+(bad?"":": "+m[2])};if(bad)said="Câu mẫu: "+note;}
  else if(m=/^Mẫu câu nào tương ứng với ví dụ: (.+?) \(([\s\S]*)\)$/.exec(t))head={zh:"“"+m[1]+"”用了哪个句型？",vi:"Câu này dùng mẫu câu nào? "+m[2]};
  else if(m=/^Chọn ý nghĩa của câu: (.+)$/.exec(t)){const o=(on||[m[1],...q[1]].some(rough))&&(order(q,m[1])||read(q,m[1],words));ask="mean";if(o){head=o;opts=o.options;if(!on)said="";}else head={zh:"“"+m[1]+"”是什么意思？",vi:"Câu này nghĩa là gì?"};}
  else if(m=/^Chọn (?:giải thích đúng nhất cho:|cách dùng đúng của) (.+)$/.exec(t)){
   const p=two(m[1]);ruled=true;head={zh:"“"+p.zh+"”，哪个解释最合适？",vi:"Giải thích nào đúng nhất cho “"+m[1]+"”?"};
   const ex=q[3].slice(right.length).replace(/^ (?:Ví dụ:|·) /,"").split(" · ")[0];note=ex&&"例如："+ex;
  }else{
   head=two(t);if(!on&&!head.vi)head={...head,vi:q[6]||""};
   note=q[6]?t.includes("____")?t.replace("____",right):"":q[5]==="Chọn câu đáp phù hợp"?"":LATIN.test(q[3]||"")?ZH.get(q[3])||"":q[3]||"";
  }
  const shown=opts||q[1],answer=opts?opts[q[2]]:ask==="mean"&&!on?right:two(right).zh;
  /* Song Ngữ: each answer in both languages. Where the second language would give the answer away, the pinyin stands there
     and the rest (.sn-after) appears once the question is marked. The pieces of one sentence stay as they are. */
  const letters=a=>[...a.replace(/[\s\p{P}]/gu,"")].sort().join(""),pieces=q[1].every(a=>letters(a)===letters(q[1][0]));
  const known=a=>words.find(x=>x.h===a)||find(a),small=(a,cl,lang)=>'<small class="'+cl+'" lang="'+lang+'">'+a+'</small>';
  const option=a=>{
   if(on||opts)return opts||!ZH.has(a)?esc(a):html(a);
   if(ask==="word"){const w=known(a);return esc(a)+(w?small('<span class="sn-py">'+esc(w.p||"")+'</span><span class="sn-after"> · '+esc(w.v)+'</span>',"sn-vi","vi"):"");}
   if(ask==="mean"){const cn=words.find(x=>x.v===a)?.h||words.find(x=>x.lessonExample?.vi===a)?.lessonExample.cn||/^Chọn ý nghĩa của câu: (.+)$/.exec(peers.find(p=>p[1][p[2]]===a&&p[0].startsWith("Chọn ý nghĩa của câu:"))?.[0])?.[1];return esc(a)+(cn?small(esc(cn),"sn-vi sn-after","zh-CN"):"");}
   if(ZH.has(a)||VI.has(a))return html(a);
   return lines({zh:a,vi:pieces?"":ANSWERS[a]||known(a)?.v||""});
  };
  return {legend:lines(head),options:shown.map(option),
   why:ok=>on?(ok?"正确。":"不对。正确答案："+answer.replace(/[。.]$/,"")+(/[？！?!]$/.test(answer)?"":"。"))+note.replace(/([\u3400-\u9fff”])\.$/,"$1。"):(ok?"Đúng. ":"Chưa đúng. Đáp án: "+answer+(said?" · ":""))+said,
   recap:on?ruled?answer+note:note||answer:said||answer};
 }
 const group=g=>lines({zh:translate(g).zh||g,vi:g});
 let on=false;
 function set(v){if(v===on)return;on=v;if(v)eye.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["aria-label","placeholder"]});else eye.disconnect();}
 function open(e){
  const s=e.target.closest?.(".vn-an[role]");if(!s||e.type==="keydown"&&e.key!=="Enter"&&e.key!==" ")return;
  e.preventDefault();e.stopImmediatePropagation();
  for(const x of [s,...(s.closest(UNIT)?.querySelectorAll(".vn-an[role]")||[])]){x.classList.add("is-open");for(const a of ["role","tabindex","aria-label"])x.removeAttribute(a);}
 }
 addEventListener("click",open,true);addEventListener("keydown",open,true);
 window.HSKHanNgu={set,translate,learn,answers,two,html,quiz,group,source:el=>{const o=original.get(el);return o&&o.now===el.textContent?o.vi:el.textContent;}};
})();
