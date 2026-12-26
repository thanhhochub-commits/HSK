/* Short diagnostic written for HeZi. Each row covers listening, reading, and language use.
   The last three bands also sample translation and extended oral production. */
(function () {
"use strict";
const HP = window.HSKPlus;
const { S, btn, acts, pages, titles, mounts, $, link } = HP;
const esc = text => HP.A.esc(String(text ?? ""));
const questions = [];
function level(n, listening, reading, usage, translation, speaking) {
  const [audio, prompt, ...options] = listening;
  questions.push({n, skill:"Nghe", audio, prompt, ...choice(options)});
  for (const [skill, row] of [["Đọc",reading], [n < 3 ? "Ngữ pháp" : "Viết",usage]]) {
    const [prompt, ...options] = row;
    if (options.length === 2) questions.push({n, skill, prompt, answer:options[0], why:options[1]});
    else questions.push({n, skill, prompt, ...choice(options)});
  }
  for (const [skill, row] of [["Dịch",translation],["Nói",speaking]]) {
    if (row) questions.push({n, skill, prompt:row[0], sample:row[1], why:row[2]});
  }
}
function choice(options) {
  const why = options.pop();
  return {options, why, answer:options[0]};
}
level(1,
 ["我有一个妹妹。","Người nói có ai?","Em gái","Anh trai","Chị gái","Em trai","妹妹 (mèimei) là em gái."],
 ["今天是星期一。明天星期几？","星期二","星期一","星期三","星期天","Hôm nay là thứ hai nên ngày mai là thứ ba (星期二)."],
 ["我喜欢喝___。","茶","书","猫","人","喝 (uống) kết hợp với 茶 (trà)."]);
level(2,
 ["现在八点半，我们九点上课。","Còn bao lâu nữa đến giờ học?","半个小时","一个小时","十分钟","两个小时","Từ 8 giờ 30 đến 9 giờ còn nửa tiếng."],
 ["小王比小李高，小李比小张高。谁最矮？","小张","小王","小李","一样高","A 比 B 高 nghĩa là A cao hơn B. Tiểu Trương thấp nhất."],
 ["他昨天___去学校，因为他生病了。","没","别","很","正在","Dùng 没 để phủ định hành động đã xảy ra trong quá khứ."]);
level(3,
 ["我本来想坐公共汽车，可是怕迟到，最后还是打车去了。","Người nói đã đi bằng gì?","出租车","公共汽车","地铁","自行车","最后还是打车 nói rõ lựa chọn cuối cùng là taxi."],
 ["除了小林以外，大家都到了。小林怎么了？","还没到","已经到了","第一个到","不想来","除了…以外 ở đây loại trừ Tiểu Lâm khỏi nhóm đã đến."],
 ["Xếp các cụm thành câu, bắt đầu bằng 我.\n看完了 / 这本书 / 我 / 把","我把这本书看完了","Cấu trúc 把 đưa tân ngữ lên trước động từ và bổ ngữ kết quả 看完."]);
level(4,
 ["原定周五的会议提前了两天，地点还是三楼的会议室。","会议改到哪一天？","星期三","星期四","星期五","星期日","提前两天 nghĩa là sớm hai ngày so với thứ sáu."],
 ["尽管价格不低，这款手机却因电池耐用而受到欢迎。顾客最看重什么？","电池用得久","价格便宜","样子漂亮","操作简单","因…而 chỉ nguyên nhân. 耐用 là dùng được lâu."],
 ["Xếp câu, bắt đầu bằng 这次活动.\n推迟了 / 这次活动 / 因为大雨 / 一周","这次活动因为大雨推迟了一周","推迟了 đứng trước khoảng thời gian trì hoãn 一周."]);
level(5,
 ["你看这家店，门口排了那么多人。我倒觉得，与其在这儿等上一个小时，不如去街角那家尝尝。","说话人有什么打算？","换一家店","排队等位","回家做饭","提前订桌","与其 A 不如 B thể hiện người nói ưu tiên B."],
 ["图书馆取消了逾期罚款，改为暂停借阅，直到读者归还图书。实施半年后，按时还书的比例反而提高了。哪项符合原文？","新制度仍有限制措施","逾期不再有任何后果","所有读者都按时还书","借书人数明显下降","Người trả muộn bị tạm ngừng mượn. Đoạn văn chỉ nêu tỷ lệ trả đúng hạn."],
 ["Điền cặp liên từ để diễn tả điều kiện cần.\n___充分沟通，双方___能消除误会。","只有…才","只要…就","即使…也","尽管…却","只有…才 đánh dấu điều kiện cần. 只要…就 nêu điều kiện đủ."]);
level(6,
 ["不少人把销量上升归功于广告。可要是没有同期推出的降价措施，广告能起多大作用，还真不好说。","说话人对广告的效果持什么态度？","难以单独判断","完全否定","毫不怀疑","认为远超预期","Cụm 还真不好说 cho thấy tác động riêng của quảng cáo chưa rõ vì có giảm giá cùng lúc."],
 ["老街改造保住了屋檐的轮廓，却让原有的店铺因租金上涨而纷纷迁出。所谓的原汁原味，恐怕只剩下照片里的样子了。作者意在强调什么？","外观保留不等于生活延续","应全面禁止老街翻修","照片比建筑更值得保存","商铺搬迁改善了街区","屋檐 đối lập với 店铺迁出. Tác giả tiếc sinh hoạt khu phố đã mất."],
 ["Chọn câu không có lỗi ngữ pháp.","这项措施有效地缓解了交通压力。","通过这次培训，使我掌握了新技能。","能否准时出发，取决于所有人都到齐了。","为了防止事故不再发生，我们加强了检查。","Câu đúng có chủ ngữ và kết hợp 缓解压力. Ba câu kia lần lượt thiếu chủ ngữ, lệch hai vế và thừa phủ định."]);
level(7,
 ["有人担心，预约入馆会把不熟悉智能手机的读者挡在门外。馆方表示，每天将预留三成名额供现场登记，试行一个月后再作调整。","预留名额主要是为了什么？","兼顾不同人群的需求","鼓励读者提前到馆","减少每日接待人数","取消网络预约制度","Ba phần mười số chỗ dành cho đăng ký tại chỗ giúp người khó sử dụng điện thoại."],
 ["城市绿地的价值若只按面积衡量，一块远离居民区的草坪便可抵消街角树荫的消失。然而，对步行者而言，烈日下的最后五百米恰恰决定了他们是否愿意出门。作者质疑什么？","以总量取代可及性的评价方式","在郊区建设公园的必要性","步行对身体健康的益处","公众参与规划的可行性","Ví dụ cuối chỉ ra diện tích tổng không phản ánh khả năng tiếp cận."],
 ["选择最恰当的衔接语。\n数据本身并无差错，___，据此得出的结论却经不起推敲。","尽管如此","有鉴于此","毋庸置疑","换言之","Dữ liệu đúng nhưng kết luận thiếu vững chắc. 尽管如此 nối hai ý nhượng bộ."],
 ["Dịch sang tiếng Trung.\nThư viện sẽ giữ lại một số chỗ cho độc giả đến đăng ký trực tiếp.","图书馆将为现场登记的读者预留部分名额。","Giữ đủ chủ thể, ý tương lai, đối tượng đăng ký trực tiếp và số chỗ dành riêng."],
 ["请用中文说明线上预约的一个优点和一个局限，并提出改进办法。","网上预约能缩短等候时间，但不方便不会使用智能手机的老人。因此，可以保留现场登记窗口。","Nêu được lợi ích, hạn chế và giải pháp phù hợp."]);
level(8,
 ["这份调查只访问了仍在使用该软件的人。至于那些嫌操作烦琐而早已卸载的用户，他们的意见自然不会出现在这份满意度高达九成的报告里。","说话人暗示了什么？","样本选择可能使结果偏高","调查者故意捏造数据","卸载比例只有一成","软件使用门槛已经降低","Những người đã bỏ ứng dụng bị loại khỏi mẫu nên có thể làm mức hài lòng cao hơn thực tế."],
 ["修复古籍时，补纸若与原纸天衣无缝，读者固然赏心悦目，研究者却可能把后人的补笔当作史料。因此，修复师常有意让新旧之间留下一道可辨的界线。其用意何在？","维护文献作为证据的可靠性","降低修复工序的技术难度","重现古籍最初的装帧风格","突出修复者的艺术个性","界线 giúp phân biệt phần bổ sung với tư liệu gốc."],
 ["哪种改写最忠实于原意？\n尚无证据表明该措施无效。","现有证据不足以认定该措施无效。","已有证据充分证明该措施有效。","该措施已被证实毫无效果。","该措施的有效性不容置疑。","Thiếu bằng chứng về sự vô hiệu chưa đủ để khẳng định hiệu quả."],
 ["Dịch sang tiếng Trung.\nNếu chỉ hỏi những người vẫn đang sử dụng dịch vụ, kết quả khó tránh khỏi thiên lệch.","若只征询仍在使用该服务的用户的意见，结果难免会有偏差。","Giữ quan hệ giả định, phạm vi mẫu và sắc thái khó tránh khỏi."],
 ["有人说数字越精确，结论就越可靠。请举例评价这一观点。","精确不等于可靠。即使把满意度算到小数点后两位，若样本只包含活跃用户，结果仍可能偏高。","Nêu quan điểm, ví dụ cụ thể và giải thích quan hệ giữa ví dụ với nhận định."]);
level(9,
 ["每当讨论公共空间的改造，我们总爱问，建成后每天能多吸引多少人。可一条长椅让原本匆匆穿过广场的人愿意多坐一刻钟，这笔账，又该算在哪儿呢？","末句反问的言外之意是什么？","人流量指标遗漏了使用体验的变化","长椅的维护成本难以核算","改造前的人流数据不足为信","增加设施必然造成广场拥堵","Câu hỏi tu từ phê bình cách đo chỉ đếm người mà bỏ qua chất lượng sử dụng."],
 ["若把经典的生命力归结为它能为每个时代提供现成的答案，便很难解释为何历代读者常从同一篇章中读出彼此抵牾的主张。或许，得以流传的与其说是答案，不如说是那种使既有答案重新成为问题的能力。作者如何理解经典的生命力？","促使读者反思习以为常的定论","在不同历史情境中维持解释的一致","消除各时代读者之间的价值分歧","以含混的措辞回避现实争论","与其说…不如说… đặt trọng tâm ở khả năng chất vấn lại các kết luận quen thuộc."],
 ["为下文选择逻辑最严密的收束句。\n一项政策出台后，某项指标连续三年改善。然而，未实施该政策的邻近地区同期也呈现相似走势。","若不排除共同因素的影响，便难以断定改善应归功于该政策。","由此足以断定该政策毫无实际作用。","相似的走势恰好证实了该政策的决定性作用。","政策出台与指标改善在时间上并无先后之分。","Xu hướng chung tạo cách giải thích khác. Chưa đủ cơ sở kết luận chính sách có hoặc không có tác dụng."],
 ["Dịch sang tiếng Trung.\nGiá trị của một tác phẩm kinh điển có lẽ nằm ở chỗ nó khiến ta đặt lại những câu hỏi tưởng như đã có lời giải.","经典之所以可贵，或许在于它能促使我们重新审视那些看似已有定论的问题。","Thể hiện sắc thái phỏng đoán, ý xem xét lại và sự khác biệt giữa tưởng chừng với thực tế."],
 ["假如只能保留两个指标来评价公共空间改造的成效，你会选什么？请说明取舍，并回应一种可能的质疑。","我会看停留时长和使用者的多样性。前者反映舒适度，后者有助于判断设施是否包容。有人担心停留时间长仅仅因为排队，因此统计时应扣除被动等待的时间。","Lập luận cho hai tiêu chí, chỉ ra đánh đổi, phản biện và diễn đạt mạch lạc."]);

const total = questions.length;
const levels = Array.from({length:9}, (_,i)=>i+1);
const norm = value => String(value || "").replace(/[\s。！？，,.!?]/g,"");
function right(test,i) {
  const q=questions[i];
  return !q.sample && !test.assisted?.[i] && norm(test.answers[i]) === norm(q.answer);
}
const answered = (test,i) => !!test.answers[i]?.trim();
const draft = () => S().diagnostic;
let review = null, timer, recorder, playback, request = 0;
function save() {
  draft().updated = Date.now();
  HP.A.save();
}
function redraw() {
  HP.paint();
  const root=$("#hpRoot");
  if(root && root.getBoundingClientRect().top < 0)root.scrollIntoView({block:"start"});
}
function tools(...items) { return '<div class="hp-tools">'+items.join("")+'</div>'; }
function button(label,action,i,extra="") {
  return btn(label,action,'data-i="'+i+'" '+extra,"secondary sm");
}
const date = time => new Date(time).toLocaleString("vi-VN",{dateStyle:"short",timeStyle:"short"});
titles.placement = () => ["Kiểm tra đầu vào","HSK 1 đến 9 · Chọn cấp học phù hợp với bạn"];
function intro() {
  const last=S().place, t=draft();
  return '<section class="panel pl-intro"><h2>Thử sức qua 9 cấp HSK</h2>'+
    '<p>33 câu tăng dần độ khó. Mỗi cấp có nghe, đọc và ngữ pháp hoặc viết. Từ HSK 7 có thêm dịch và nói.</p>'+
    '<p>27 câu chấm tự động. 6 câu mở có bài mẫu để tự đối chiếu. Bạn có thể bỏ qua câu khó, đánh dấu để xem lại hoặc nộp sớm.</p>'+
    (t?'<p>Đã lưu '+questions.filter((q,i)=>answered(t,i)).length+' câu trả lời.</p>'+tools(btn("Làm tiếp","plResume"),button("Làm lại từ đầu","plRestart",0)):
    tools(btn("Bắt đầu · 30 phút","plStart"),button("Không giới hạn giờ","plFree",0)))+
    (last&&!S().placementHistory?.length?'<p>Lần gần nhất · '+esc(last.at)+' · Gợi ý HSK '+Number(last.band||last.level)+'</p>':"")+'</section>'+
    (S().placementHistory||[]).map((item,i)=>'<div class="pl-history">'+button(date(item.finished)+' · '+item.correct+'/27 · HSK '+item.band,"plPast",i)+'</div>').join("");
}
function start(minutes) {
  const now=Date.now();
  S().diagnostic={id:now,until:minutes?now+minutes*60000:0,i:0,answers:{},assisted:{},flags:{},order:questions.map(q=>q.options?HP.shuffle(q.options.slice()):null)};
  review=null;
  save();
  redraw();
}
acts.plRestart=()=>{
  if(confirm("Xóa bài đang làm để chọn lại chế độ kiểm tra?")){
    delete S().diagnostic;
    HP.A.save();
    redraw();
  }
};
let working=false;
acts.plStart=()=>{working=true;start(30);};
acts.plFree=()=>{working=true;start(0);};
acts.plResume=()=>{working=true;redraw();};
function board(t) {
  return '<div class="pl-map" aria-label="Danh sách câu hỏi">'+levels.map(n=>
    '<div><b>HSK '+n+'</b>'+questions.map((q,i)=>q.n!==n?"":button(i+1,"plGo",i,
      'aria-label="Câu '+(i+1)+(answered(t,i)?', đã làm':'')+(t.flags[i]?', đánh dấu':'')+'" aria-current="'+(i===t.i)+'" data-done="'+answered(t,i)+'" data-flag="'+!!t.flags[i]+'"')).join("")+'</div>'
  ).join("")+'</div>';
}
function field(t,q,i) {
  if(q.options) return '<div class="hp-opts">'+t.order[i].map((o,j)=>
    '<button type="button" class="hp-opt" data-hp="plPick" data-i="'+j+'" aria-pressed="'+(t.answers[i]===o)+'"><kbd>'+(j+1)+'</kbd><span>'+esc(o)+'</span></button>').join("")+'</div>';
  if(q.skill==="Nói")return tools(button("Ghi âm","plRecord",i),'<span id="plMic" role="status">Bản ghi lưu trên thiết bị này.</span>')+'<audio id="plVoice" controls hidden></audio>';
  return '<textarea id="plText" class="field" rows="3" maxlength="700" aria-label="Câu trả lời bằng tiếng Trung" placeholder="Nhập câu trả lời bằng tiếng Trung">'+esc(t.answers[i])+'</textarea>';
}
function exercise(t) {
  const i=t.i, q=questions[i], count=questions.filter((_,k)=>answered(t,k)).length;
  return '<section class="panel pl-room"><div class="pl-row"><strong>HSK '+q.n+' · '+q.skill+' · Câu '+(i+1)+'/'+total+'</strong><b id="plClock"></b></div>'+
    '<progress max="'+total+'" value="'+count+'"></progress>'+
    (q.audio?tools(button("Nghe câu hỏi","plListen",i),button("Nghe chậm","plSlow",i),'<small id="plAudio" role="status"></small>'):"")+
    '<h2 class="pl-prompt">'+esc(q.prompt)+'</h2>'+field(t,q,i)+
    tools(button(t.flags[i]?"Bỏ đánh dấu":"Đánh dấu","plFlag",i),button("Chưa biết","plSkip",i))+
    '<div class="pl-row">'+button("← Câu trước","plGo",i-1,i?"":"disabled")+
    (i===total-1?btn("Kiểm tra lại","plCheck"):btn("Tiếp tục →","plGo",'data-i="'+(i+1)+'"'))+'</div></section>'+
    '<details class="panel pl-list"><summary>Đã làm '+count+'/'+total+' · '+Object.keys(t.flags).length+' câu đánh dấu</summary>'+board(t)+'</details>'+
    tools(button(t.until?"Lưu và thoát (giờ vẫn chạy)":"Lưu và thoát","plExit",i),btn("Nộp bài","plCheck"));
}
function results(t) {
  const skills={};
  const rows=questions.map((q,i)=>{
    const a=t.answers[i], ok=right(t,i);
    if(!q.sample){
      const skill=skills[q.skill] ||= {n:0,ok:0};
      skill.n++; if(ok)skill.ok++;
    }
    return '<details class="pl-review"><summary>'+(i+1)+'. HSK '+q.n+' · '+q.skill+' · '+(t.assisted?.[i]?"Đã xem lời nghe":!a?"Bỏ trống":q.sample?"Tự đánh giá":ok?"Đúng":"Sai")+'</summary>'+
      (q.audio?'<p lang="zh-CN">'+esc(q.audio)+'</p>'+button("Nghe lại","plListen",i):"")+
      '<p class="pl-prompt">'+esc(q.prompt)+'</p>'+
      (q.skill==="Nói"&&a?button("Nghe bản ghi","plReplay",i)+'<audio hidden controls id="plVoice'+i+'"></audio>':'<p>Bài làm · '+esc(a||"Bỏ trống")+'</p>')+
      '<strong>'+(q.sample?"Gợi ý":"Đáp án")+' · '+esc(q.sample||q.answer)+'</strong><p>'+esc(q.why)+'</p></details>';
  }).join("");
  return '<section class="panel hp-done"><p>'+date(t.finished)+' · Đúng '+t.correct+'/27 câu tự chấm</p>'+
    '<h2>Gợi ý học HSK '+t.band+'</h2><p>Gợi ý theo cấp đầu tiên có dưới 2/3 câu đúng, tính cả câu bỏ trống. Dịch và nói tự đánh giá riêng.</p>'+
    '<p>'+Object.entries(skills).map(([name,v])=>name+" "+v.ok+"/"+v.n).join(" · ")+'</p>'+
    '<div class="hp-levels">'+levels.map(n=>'<div><span>HSK '+n+'</span><progress max="3" value="'+t.score[n]+'"></progress><b>'+t.score[n]+'/3</b></div>').join("")+'</div>'+
    tools(btn("Lập kế hoạch HSK "+(t.band>=7?"7–9":t.band),"plUse"),link("Luyện đề","exam","secondary"),button("Quay lại","plExit",0))+
    '</section><section class="panel"><h2>Xem lại từng câu</h2>'+rows+'</section>';
}
pages.placement=()=>review?results(review):working&&draft()?exercise(draft()):intro();
function finish(){
  const t=draft(); if(!t)return;
  stop();
  const score=Object.fromEntries(levels.map(n=>[n,0]));
  questions.forEach((q,i)=>{
    if(right(t,i))score[q.n]++;
    else if(q.options&&answered(t,i)&&!t.assisted?.[i])HP.missQ((q.audio?q.audio+" ":"")+q.prompt,t.order[i],t.order[i].indexOf(q.answer),q.why,"Đầu vào HSK "+q.n);
  });
  const band=levels.find(n=>score[n]<2)||9;
  const finished=Date.now(), correct=Object.values(score).reduce((a,b)=>a+b,0);
  review={id:t.id,answers:t.answers,assisted:t.assisted,correct,score,band,finished};
  S().place={level:Math.min(7,band),score,band,at:date(finished)};
  S().placementHistory=[review,...(S().placementHistory||[])];
  delete S().diagnostic;
  working=false;
  HP.A.save();
  redraw();
}
acts.plCheck=()=>{
  const t=draft(), left=questions.filter((_,i)=>!answered(t,i)).length;
  if(recorder?.state==="recording"){recorder.stop();alert("Đã dừng ghi. Hãy nghe lại rồi nộp bài.");return;}
  if(confirm("Còn "+left+" câu trống và "+Object.keys(t.flags).length+" câu đánh dấu. Nộp bài ngay?"))finish();
};
acts.plGo=el=>{draft().i=Number(el.dataset.i);save();redraw();};
acts.plPick=el=>{
  const t=draft();
  t.answers[t.i]=t.order[t.i][+el.dataset.i];
  save(); HP.paint();
};
acts.plFlag=()=>{
  const t=draft();
  if(t.flags[t.i])delete t.flags[t.i];else t.flags[t.i]=true;
  save(); HP.paint();
};
acts.plSkip=()=>{
  const t=draft();
  if(questions[t.i].skill==="Nói")window.HSKAIRecordingStore.remove(key(t,t.i)).catch(()=>{});
  delete t.answers[t.i];
  if(t.i<total-1)t.i++;
  save();redraw();
};
acts.plPast=el=>{review=S().placementHistory[+el.dataset.i];redraw();};
acts.plExit=()=>{working=false;review=null;redraw();};
acts.plUse=()=>{const n=Math.min(review.band,7);review=null;HP.planFor(n);};
function listen(el,slow){
  const q=questions[+el.dataset.i];
  const speech=window.speechSynthesis;
  const voice=speech?.getVoices().find(v=>/^zh[-_](CN|Hans)/i.test(v.lang));
  const message=$("#plAudio");
  function unavailable(){
    if(message?.isConnected)message.innerHTML='Thiếu giọng Trung phổ thông. '+button("Xem lời nghe (không tính điểm)","plTranscript",+el.dataset.i);
    else if(review)HP.A.say(q.audio);
  }
  if(!voice){unavailable();return;}
  speech.cancel();
  const utterance=new SpeechSynthesisUtterance(q.audio);
  utterance.voice=voice;
  utterance.lang=voice.lang;
  utterance.rate=slow ? 0.72 : 0.94;
  utterance.onerror=e=>{if(!["interrupted","canceled"].includes(e.error))unavailable();};
  speech.speak(utterance);
}
acts.plTranscript=el=>{
  const t=draft();
  t.assisted[t.i]=true;
  save();
  $("#plAudio").textContent=questions[t.i].audio;
};
acts.plListen=el=>listen(el,false);
acts.plSlow=el=>listen(el,true);
function stop(){
  request++;
  if(recorder?.state==="recording")recorder.stop();
  recorder=null;
  if(playback)URL.revokeObjectURL(playback);
  playback=null;
  window.speechSynthesis?.cancel();
  clearInterval(timer);
}
function key(t,i){return "placement:"+(window.HSKPayment?.user?.id || "guest")+":"+t.id+":"+i;}
async function replay(t,i,player) {
  const blob=await window.HSKAIRecordingStore.read(key(t,i)).catch(()=>null);
  if(!player?.isConnected)return;
  if(!blob){player.after(" Không tìm thấy bản ghi trên thiết bị này.");return;}
  if(playback)URL.revokeObjectURL(playback);
  playback=URL.createObjectURL(blob);
  player.src=playback;
  player.hidden=false;
}
acts.plReplay=el=>replay(review,+el.dataset.i,$("#plVoice"+el.dataset.i));
acts.plRecord=async el=>{
  if(recorder?.state==="recording"){recorder.stop();return;}
  const t=draft(),i=t.i, mic=$("#plMic"),ticket=++request;
  let stream;
  try{
    el.disabled=true;
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(ticket!==request){stream.getTracks().forEach(track=>track.stop());return;}
    const rec=recorder=new MediaRecorder(stream),parts=[];
    rec.ondataavailable=e=>parts.push(e.data);
    rec.onstop=async()=>{
      stream.getTracks().forEach(track=>track.stop());
      el.textContent="Ghi âm";el.disabled=true;
      try{
        const blob=new Blob(parts,{type:rec.mimeType});
        if(!blob.size)throw Error();
        await window.HSKAIRecordingStore.write(key(t,i),blob);
        if(draft()===t){
          t.answers[i]="Đã ghi âm";save();
          if(el.isConnected)HP.paint();
        }
      }catch{mic.textContent="Không lưu được. Hãy thử ghi lại.";}
      finally{el.disabled=false;}
    };
    rec.start();el.textContent="Dừng ghi";mic.textContent="Đang ghi âm…";
    setTimeout(()=>{if(rec.state==="recording")rec.stop();},90000);
  }catch{stream?.getTracks().forEach(track=>track.stop());mic.textContent="Hãy cấp quyền micrô hoặc thử trình duyệt hỗ trợ ghi âm.";}
  finally{el.disabled=false;}
};
function tick(){
  const t=draft(),clock=$("#plClock");
  if(!clock||!t?.until)return;
  const s=Math.ceil((t.until-Date.now())/1000);
  if(s<=0){finish();return;}
  clock.textContent=Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
}
mounts.placement=()=>{
  stop();
  const t=draft();
  if(!working||!t)return;
  const input=$("#plText");
  if(input)input.oninput=()=>{
    t.answers[t.i]=input.value;
    $(".pl-room progress").value=questions.filter((q,i)=>answered(t,i)).length;
    save();
  };
  if($("#plVoice")&&answered(t,t.i))void replay(t,t.i,$("#plVoice"));
  if(t.assisted?.[t.i]&&$("#plAudio"))$("#plAudio").textContent=questions[t.i].audio;
  if(t.until){timer=setInterval(tick,1000);tick();}
};
document.addEventListener("keydown",event=>{
  if(!working || !draft() || !$("#plClock") || event.repeat || event.altKey || event.ctrlKey || event.metaKey)return;
  if(event.target.closest("input,textarea,audio,[contenteditable]"))return;
  if(/^[1-4]$/.test(event.key)){
    const choice=$('[data-hp="plPick"][data-i="'+(Number(event.key)-1)+'"]');
    if(choice){event.preventDefault();choice.click();}
  }
});
const leave=HP.left;
HP.left=page=>{if(page==="placement"){stop();working=false;review=null;}leave?.(page);};
window.addEventListener("pagehide",()=>{if(working)stop();});
})();
