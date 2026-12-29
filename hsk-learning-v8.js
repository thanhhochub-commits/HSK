/* HSK HeZi V8: independently authored contextual exercises, preserving existing chapter IDs.
 * Capstone terms are individually checked against Drive vocabulary sections; other extra words
 * are exact occurrences from the existing vocabulary catalog, not a claim of textbook coverage. */
(function(){
 const cn=/^[\u3400-\u9fff]{2,6}$/;
 const norm=s=>String(s||"").replace(/[\s\p{P}]/gu,"");
 function enrich(lessons,catalog){
  const byId=new Map(lessons.map(l=>[l.id,l]));
  for(const line of window.DUCK_CAPSTONE_V8_ROWS||[]){
   const [n,terms,a,b]=line.split("|"),l=byId.get("book-79-"+n);if(!l)continue;
   const examples=[a.split("~"),b.split("~")];l.dialogue.push(...examples);
   for(const [i,term] of terms.split(";").entries()){
    const [h,p,v]=term.split("~");if(l.words.some(w=>w.h===h))continue;
    const ex=examples.find(x=>x[0].includes(h));
    l.words.push({id:4000000+Number(n)*100+i,level:79,bookId:l.id,h,p,v,source:"HSK 7–9 · từ trọng tâm",sourceV8:"capstone",lessonExample:ex?{cn:ex[0],vi:ex[1],src:"own"}:undefined});
   }
   l.capstoneSourceV8=true;
  }
  const dict=new Map();
  for(const w of catalog)if(!w.flagged&&w.level<=6&&cn.test(w.h)&&w.p&&w.v){
   if(!dict.has(w.h))dict.set(w.h,[]);
   dict.get(w.h).push(w);
  }
  for(const l of lessons){
   if(l.sourceStatus!=="supplement"||l.level===79)continue;
   const used=new Set(l.words.map(w=>w.h)),added=[];
   const found=new Set();
   for(const [line] of l.dialogue)for(let i=0;i<line.length-1;i++){
    for(let len=2;len<=6&&i+len<=line.length;len++){
     const hit=dict.get(line.slice(i,i+len));
     if(hit)for(const w of hit)if(w.level<=l.level&&!used.has(w.h))found.add(w);
    }
   }
   const candidates=[...found].sort((a,b)=>b.h.length-a.h.length||b.level-a.level||a.id-b.id);
   for(const w of candidates){
    if(used.has(w.h)||[...used].some(h=>h.includes(w.h)||w.h.includes(h)))continue;
    const ex=l.dialogue.find(x=>x[0].includes(w.h));
    l.words.push({id:100000000+l.level*10000000+l.n*100000+w.id,level:l.level,bookId:l.id,h:w.h,p:w.p,v:w.v,source:"Kho từ vựng HSK HeZi · từ gặp trong câu",sourceV8:"context",lessonExample:{cn:ex[0],vi:ex[1],src:"own"}});
    used.add(w.h);added.push(w.h);if(added.length===6)break;
   }
  }
  return lessons;
 }
 function make(q,answer,wrong,seed,explanation,kind){
  const opts=[...new Set(wrong.filter(x=>typeof x==="string"&&x.trim()&&x!==answer))].slice(0,3);
  if(!opts.length)return null;
  const i=((seed%(opts.length+1))+(opts.length+1))%(opts.length+1);opts.splice(i,0,answer);
  return [q,opts,i,explanation,kind];
 }
 function cloze(l){
  const result=[];
  for(const w of l.words){
   const ex=l.dialogue.find(d=>d[0].includes(w.h))||(w.lessonExample?[w.lessonExample.cn,w.lessonExample.vi]:null);
   if(!ex?.[0]||!ex[0].includes(w.h)||!ex[1])continue;
   const q=make("Khôi phục từ trong câu mẫu: "+ex[0].replace(w.h,"____")+" ("+ex[1]+")",w.h,l.words.filter(x=>x.h!==w.h).map(x=>x.h),result.length+l.n,"Câu mẫu: "+ex[0]+" · "+ex[1]+(/[.!?…”"]$/.test(ex[1])?" ":". ")+"Từ cần điền: "+w.h+" ("+w.v+").","vocab");
   if(q)result.push(q);
  }
  return result;
 }
 function grammar(l,peers){
  const result=[];
  for(const g of l.grammar){
   const [pattern,rule,ex,vi]=g;if(!ex||!vi)continue;
   const tokens=String(pattern).match(/[\u3400-\u9fff]+/g)||[];
   const present=tokens.filter(t=>ex.includes(t)).sort((a,b)=>b.length-a.length);
   if(present.length){
    const target=present[0];
    const wrong=peers.flatMap(x=>x.grammar.flatMap(z=>String(z[0]).match(/[\u3400-\u9fff]+/g)||[])).filter(x=>x!==target&&!ex.includes(x)).concat(l.words.map(w=>w.h));
    const q=make("Khôi phục cấu trúc trong câu mẫu: "+ex.replace(target,"____")+" ("+vi+")",target,wrong,l.n+result.length,"Mẫu "+pattern+": "+rule+" Ví dụ đúng: "+ex+" · "+vi,"grammar");
    if(q)result.push(q);
   }
   const q=make("Mẫu câu nào tương ứng với ví dụ: "+ex+" ("+vi+")",pattern,peers.flatMap(x=>x.grammar.map(z=>z[0])),l.n+result.length,"Cấu trúc được minh họa: "+pattern+". "+rule,"grammar");
   if(q)result.push(q);
  }
  return result;
 }
 function reading(l,peers){
  return l.dialogue.map((d,i)=>make("Chọn ý nghĩa của câu: "+d[0],d[1],l.dialogue.map(x=>x[1]).concat(peers.flatMap(x=>x.dialogue.map(y=>y[1]))),l.n+i,"Câu "+d[0]+" có nghĩa: "+d[1],"read")).filter(Boolean);
 }
 // V8.16: reviewed topic-specific sentence sets. Original practice examples, not a transcription of the textbook.
 const listenReplacementsV816={"1-1":[["你好！","Xin chào!"],["您好！","Chào ông/bà (lịch sự)!"],["你们好！","Chào các bạn!"],["对不起！","Xin lỗi!"],["没关系！","Không sao!"]],"1-2":[["谢谢！","Cảm ơn!"],["不谢！","Không cần cảm ơn!"],["谢谢你！","Cảm ơn bạn!"],["不客气！","Đừng khách sáo!"],["再见！","Tạm biệt!"]],"1-4":[["她是谁？","Cô ấy là ai?"],["她是我的汉语老师。","Cô ấy là giáo viên tiếng Trung của tôi."],["他是哪国人？","Anh ấy là người nước nào?"],["他是中国人。","Anh ấy là người Trung Quốc."],["我是学生，你呢？","Tôi là học sinh, còn bạn?"],["这是我的朋友。","Đây là bạn của tôi."]],"1-8":[["你想喝什么？","Bạn muốn uống gì?"],["我想喝茶。","Tôi muốn uống trà."],["你想吃什么？","Bạn muốn ăn gì?"],["我想吃米饭。","Tôi muốn ăn cơm."],["我下午想去商店。","Chiều nay tôi muốn đi cửa hàng."],["我想买一个杯子。","Tôi muốn mua một cái cốc."],["这个杯子多少钱？","Cái cốc này bao nhiêu tiền?"],["那个杯子十块钱。","Cái cốc kia giá mười tệ."]],"1-13":[["喂，你在做什么呢？","A lô, bạn đang làm gì thế?"],["他在学做中国菜呢。","Anh ấy đang học nấu món Trung Quốc."],["我在看书呢。","Tôi đang đọc sách."],["下午给我打电话吧。","Chiều gọi điện cho tôi nhé."],["我们一起吃饭吧。","Chúng ta cùng ăn cơm nhé."]],"1-15":[["你是什么时候来的？","Bạn đến lúc nào?"],["我是昨天来的。","Tôi đến hôm qua."],["你是坐飞机来的吗？","Bạn đến bằng máy bay phải không?"],["我是坐出租车来的。","Tôi đến bằng taxi."],["你们是怎么来的？","Các bạn đến bằng cách nào?"],["我们是坐飞机来的。","Chúng tôi đến bằng máy bay."]],"2-6":[["你怎么不吃了？","Sao bạn không ăn nữa?"],["我吃饱了，不想吃了。","Tôi ăn no rồi, không muốn ăn nữa."],["你怎么不喝茶了？","Sao bạn không uống trà nữa?"],["我想喝水。","Tôi muốn uống nước."]],"2-12":[["你穿得太少了。","Bạn mặc ít quá."],["今天很冷，多穿一点儿吧。","Hôm nay lạnh, mặc thêm một chút nhé."],["这件衣服太大了。","Cái áo này rộng quá."],["我想换一件小一点儿的。","Tôi muốn đổi một chiếc nhỏ hơn."]],"2-13":[["门开着呢。","Cửa đang mở."],["桌子上放着一本书。","Trên bàn có đặt một quyển sách."],["他正坐在门口。","Anh ấy đang ngồi ở cửa."],["窗户也开着。","Cửa sổ cũng đang mở."]],"3-4":[["她总是笑着跟客人说话。","Cô ấy luôn mỉm cười khi nói chuyện với khách."],["客人有什么要求？","Khách có yêu cầu gì?"],["她笑着回答客人的问题。","Cô ấy mỉm cười trả lời câu hỏi của khách."],["我们先听客人的意见，再解决问题。","Chúng tôi nghe ý kiến khách trước, rồi giải quyết vấn đề."]],"3-8":[["你去哪儿我就去哪儿。","Bạn đi đâu tôi đi đó."],["你想吃什么，我就吃什么。","Bạn muốn ăn gì tôi ăn nấy."],["我不知道往哪个方向走。","Tôi không biết đi hướng nào."],["请跟我走，我来带路。","Xin đi theo tôi, tôi dẫn đường."]],"3-9":[["她的汉语说得跟中国人一样好。","Cô ấy nói tiếng Trung hay như người Trung Quốc."],["你说汉语说得比以前流利多了。","Bạn nói tiếng Trung trôi chảy hơn trước nhiều."],["我的发音还没有她那么好。","Phát âm của tôi vẫn chưa tốt bằng cô ấy."],["我们每天一起练习说汉语。","Chúng tôi cùng luyện nói tiếng Trung mỗi ngày."]],"3-11":[["别忘了把空调关了。","Đừng quên tắt điều hòa."],["走以前请把电脑关了。","Trước khi đi hãy tắt máy tính."],["我已经把灯关了。","Tôi đã tắt đèn rồi."],["谢谢你的提醒。","Cảm ơn bạn đã nhắc."]],"3-14":[["你把水果拿过来。","Bạn mang trái cây lại đây."],["请把那杯水拿过来。","Hãy mang cốc nước kia lại đây."],["我把文件带到办公室来。","Tôi mang tài liệu đến văn phòng."],["你把椅子搬过去吧。","Bạn chuyển cái ghế sang bên kia nhé."]],"3-18":[["我相信他们会同意的。","Tôi tin họ sẽ đồng ý."],["你觉得他们会接受这个办法吗？","Bạn nghĩ họ sẽ chấp nhận cách này không?"],["只要大家认真讨论，就能找到办法。","Chỉ cần mọi người thảo luận nghiêm túc thì sẽ tìm ra cách."],["我相信我们能做好。","Tôi tin chúng ta có thể làm tốt."]],"3-20":[["我被他影响了。","Tôi bị anh ấy ảnh hưởng."],["他的学习习惯对我有影响。","Thói quen học của anh ấy có ảnh hưởng đến tôi."],["我以前很少运动，现在每天都去运动。","Trước đây tôi ít vận động, giờ ngày nào cũng tập."],["朋友的建议让我改变了计划。","Lời khuyên của bạn khiến tôi thay đổi kế hoạch."]],"5-25":[["船在返航途中遇到了猛烈的风浪。","Con tàu gặp sóng gió dữ dội trên đường trở về."],["船长让水手往空舱里注水，以增加船的重量。","Thuyền trưởng bảo thủy thủ bơm nước vào khoang trống để tăng trọng lượng tàu."],["船身变得更加平稳，大家终于松了一口气。","Thân tàu ổn định hơn, mọi người cuối cùng thở phào."],["适当的压力有时能促使人发挥自己的潜力。","Áp lực thích hợp đôi khi thúc đẩy con người phát huy tiềm năng."]]};
 const listenAdditionsV816={"1-5":[["她今年二十岁。","Cô ấy năm nay hai mươi tuổi."]],"1-6":[["我会说一点儿汉语。","Tôi biết nói một chút tiếng Trung."]],"1-9":[["我儿子在学校工作。","Con trai tôi làm việc ở trường."]],"2-1":[["九月天气不太热，去北京旅游很好。","Tháng chín trời không quá nóng, đi du lịch Bắc Kinh rất tốt."],["我们九月去北京吧。","Tháng chín chúng ta đi Bắc Kinh nhé."]],"2-2":[["我每天早上六点起床。","Mỗi sáng tôi thức dậy lúc sáu giờ."],["吃完早饭，我就去上班。","Ăn sáng xong tôi đi làm."]],"2-3":[["左边那个红色的是我的。","Cái màu đỏ bên trái là của tôi."],["右边的白色杯子是你的。","Cốc trắng bên phải là của bạn."]],"2-4":[["这个工作是朋友帮我介绍的。","Công việc này do bạn giới thiệu giúp tôi."],["你是什么时候开始工作的？","Bạn bắt đầu làm việc lúc nào?"]],"2-5":[["就买这件吧。","Mua chiếc này đi."],["这件衣服又好看又便宜。","Chiếc áo này vừa đẹp vừa rẻ."]],"2-7":[["我家离公司不太远。","Nhà tôi không quá xa công ty."],["坐公共汽车要二十分钟。","Đi xe buýt mất hai mươi phút."]],"2-8":[["让我想想再告诉你。","Để tôi nghĩ rồi nói bạn biết."],["这个问题我还不知道怎么回答。","Tôi vẫn chưa biết trả lời câu hỏi này thế nào."]],"2-9":[["题太多，我没做完。","Câu hỏi nhiều quá, tôi chưa làm xong."],["我还有三道题没做。","Tôi còn ba câu chưa làm."]],"2-10":[["别找了，手机在桌子上呢。","Đừng tìm nữa, điện thoại ở trên bàn."],["你看看椅子下面有没有书。","Bạn xem dưới ghế có sách không."]],"2-11":[["他比我大三岁。","Anh ấy lớn hơn tôi ba tuổi."],["我妹妹比我小两岁。","Em gái tôi nhỏ hơn tôi hai tuổi."]],"2-14":[["我没看过这个电影。","Tôi chưa xem phim này."],["你去过北京吗？","Bạn đã từng đến Bắc Kinh chưa?"]],"2-15":[["新年就要到了。","Năm mới sắp đến rồi."],["我们快要放假了。","Chúng tôi sắp nghỉ rồi."]],"3-5":[["我最近越来越胖了。","Gần đây tôi ngày càng béo."],["我想少吃一点儿，多运动。","Tôi muốn ăn ít hơn và vận động nhiều hơn."]],"3-6":[["刚才还在这儿，怎么突然找不到了？","Vừa nãy còn ở đây, sao đột nhiên không tìm thấy?"],["我找了半天，还是没找到。","Tôi tìm mãi vẫn không thấy."]],"3-7":[["我跟她认识五年了。","Tôi và cô ấy quen nhau năm năm rồi."],["我们一起学习汉语两年了。","Chúng tôi học tiếng Trung cùng nhau hai năm rồi."]],"3-10":[["数学比历史难多了。","Toán khó hơn lịch sử nhiều."],["我觉得历史没有数学那么难。","Tôi thấy lịch sử không khó bằng toán."]],"3-12":[["把重要的东西放在我这儿吧。","Hãy để đồ quan trọng ở chỗ tôi."],["请把这些文件放进包里。","Hãy bỏ những tài liệu này vào túi."]],"3-13":[["我是走回来的。","Tôi đi bộ về."],["今天没有坐车，我走了半个小时。","Hôm nay tôi không đi xe, tôi đi bộ nửa tiếng."]],"3-15":[["除了这一题，其他都没什么问题。","Ngoài câu này, các câu khác đều không có vấn đề."],["请再检查一下其他的答案。","Hãy kiểm tra lại những đáp án khác."]],"3-16":[["我累得下了班就想睡觉。","Tôi mệt đến mức tan làm chỉ muốn ngủ."],["他忙得连午饭都没吃。","Anh ấy bận đến mức chưa ăn trưa."]],"3-17":[["医生说我需要好好休息。","Bác sĩ nói tôi cần nghỉ ngơi đầy đủ."],["按时吃药，身体会慢慢好起来。","Uống thuốc đúng giờ, cơ thể sẽ dần khỏe lại."]],"3-19":[["你没看出来吗？","Bạn không nhận ra à?"],["我听出来了，那是他的声音。","Tôi nghe ra rồi, đó là giọng anh ấy."]],"4-1":[["爱情不一定需要昂贵的礼物，重要的是彼此关心。","Tình yêu không nhất thiết cần quà đắt tiền, quan trọng là quan tâm nhau."]],"4-2":[["真正的朋友会在你需要帮助时陪在你身边。","Bạn bè thật sự sẽ ở bên khi bạn cần giúp đỡ."]],"4-3":[["面试结束后，经理对我的表现很满意。","Sau phỏng vấn, quản lý hài lòng với phần thể hiện của tôi."]],"4-4":[["不要为了赚钱而忽略自己的健康。","Đừng vì kiếm tiền mà bỏ qua sức khỏe."]],"4-5":[["买东西以前，我会先考虑自己是不是真的需要。","Trước khi mua đồ, tôi xem mình có thật sự cần không."]],"4-6":[["买东西时，我们既要看价格，也要看质量。","Khi mua đồ, vừa cần xem giá vừa xem chất lượng."]],"4-7":[["坚持运动和按时休息比事后补救更重要。","Duy trì vận động và nghỉ đúng giờ quan trọng hơn khắc phục về sau."]],"4-8":[["只要用心观察，普通的街道也能给人带来惊喜。","Chỉ cần quan sát bằng cả tấm lòng, con phố bình thường cũng đem lại bất ngờ."]],"4-9":[["失败以后，我们可以总结经验，再试一次。","Sau thất bại, ta có thể rút kinh nghiệm rồi thử lại."]],"4-10":[["每个人对幸福都有不同的理解。","Mỗi người có cách hiểu khác nhau về hạnh phúc."]],"4-11":[["选一本适合自己的好书，比盲目追求阅读数量更重要。","Chọn sách hay phù hợp quan trọng hơn chạy theo số lượng."]],"4-12":[["亲自观察和提出问题，可以帮助我们更好地认识世界。","Tự quan sát và đặt câu hỏi giúp hiểu thế giới hơn."]],"4-13":[["我们一边喝茶，一边欣赏京剧。","Chúng tôi vừa uống trà vừa thưởng thức Kinh kịch."]],"4-14":[["少用一次性用品，也是保护地球的一种方式。","Hạn chế đồ dùng một lần cũng là cách bảo vệ Trái Đất."]],"4-15":[["与其替孩子解决所有问题，不如教他们自己想办法。","Thay vì giải quyết mọi vấn đề cho trẻ, hãy dạy trẻ tự tìm cách."]],"4-16":[["改善生活不仅需要努力，也需要良好的习惯。","Cải thiện cuộc sống không chỉ cần cố gắng mà còn cần thói quen tốt."]],"4-17":[["我们应该给野生动物留下足够的生活空间。","Chúng ta nên dành đủ không gian sống cho động vật hoang dã."]],"4-18":[["科技给生活带来便利，但也需要合理使用。","Công nghệ đem lại tiện lợi nhưng cũng cần sử dụng hợp lý."]],"4-19":[["家乡的味道常常让人想起过去的生活。","Hương vị quê hương thường gợi nhớ cuộc sống trước kia."]],"4-20":[["旅途中最难忘的不一定是目的地，而可能是路上的风景。","Điều đáng nhớ nhất khi đi du lịch không nhất thiết là đích đến mà có thể là phong cảnh dọc đường."]],"5-2":[["给父母留一串家门钥匙，可以让他们来访时更方便。","Để một chùm chìa khóa nhà cho cha mẹ có thể giúp họ thuận tiện khi đến thăm."]],"5-4":[["子路背米的故事提醒我们珍惜能陪伴父母的时光。","Chuyện Tử Lộ vác gạo nhắc ta trân trọng thời gian bên cha mẹ."]],"5-5":[["游客沿着济南的泉水景观慢慢散步。","Du khách thong thả dạo qua cảnh suối ở Tế Nam."]],"5-8":[["同样的数量换一种说法，并不意味着结果真的改变。","Cùng một số lượng diễn đạt cách khác không có nghĩa kết quả thực sự thay đổi."]],"5-11":[["如果闹钟打断睡眠，人醒来后可能仍然觉得疲倦。","Nếu chuông báo thức làm gián đoạn giấc ngủ, người thức dậy vẫn có thể thấy mệt."]],"5-12":[["海外用户也可以借助微信与中国朋友交流。","Người dùng ở nước ngoài cũng có thể dùng WeChat giao tiếp với bạn bè Trung Quốc."]],"5-14":[["四合院的房屋围绕院子排列。","Các căn nhà trong tứ hợp viện được bố trí quanh sân."]],"5-15":[["没有实战经验，仅凭书本知识未必能解决实际问题。","Thiếu kinh nghiệm thực tiễn, chỉ dựa sách vở chưa chắc giải quyết được vấn đề thực tế."]],"5-18":[["面对抽象艺术作品，不同观众可能有不同的理解。","Trước tác phẩm nghệ thuật trừu tượng, các khán giả có thể có cách hiểu khác nhau."]],"5-21":[["研究汉字的历史演变，需要查阅大量文字资料。","Nghiên cứu diễn biến lịch sử chữ Hán cần tra cứu nhiều tư liệu chữ viết."]],"5-29":[["优秀的竞争对手有时能促使企业改进产品。","Đối thủ giỏi đôi khi thúc đẩy doanh nghiệp cải tiến sản phẩm."]],"5-31":[["先答应一个小请求的人，有时更容易接受接下来的请求。","Người đã đồng ý một yêu cầu nhỏ đôi khi dễ chấp nhận yêu cầu tiếp theo hơn."]],"5-33":[["交通管理措施应考虑道路使用效率，而不只是增加道路。","Biện pháp quản lý giao thông cần tính hiệu quả sử dụng đường, không chỉ tăng số đường."]],"5-34":[["鸟类会整理羽毛，以保持羽毛的良好状态。","Chim chải chuốt lông để duy trì trạng thái tốt của bộ lông."]],"6-3":[["一盒月饼也可以传递人与人之间的关怀。","Một hộp bánh Trung thu cũng có thể truyền tải sự quan tâm giữa người với người."]],"6-9":[["暂时放下手机，可以让我们重新感受面对面交流。","Tạm đặt điện thoại xuống giúp ta cảm nhận lại giao tiếp trực tiếp."]],"6-13":[["比较不同时期的旅游指南，有助于了解社会生活的变化。","So sánh sách hướng dẫn du lịch qua các thời kỳ giúp hiểu thay đổi đời sống xã hội."]],"6-14":[["去北极拍摄之前，摄影团队需要准备适合当地环境的设备和食品。","Trước khi chụp ảnh ở Bắc Cực, nhóm cần chuẩn bị thiết bị và thực phẩm phù hợp môi trường."]],"6-18":[["丝瓜的生长过程可以通过持续观察来记录。","Quá trình sinh trưởng của mướp có thể được ghi lại bằng quan sát liên tục."]],"6-24":[["体育明星遇到意想不到的事情时，也需要冷静应对。","Ngôi sao thể thao khi gặp việc bất ngờ cũng cần bình tĩnh ứng phó."]],"6-25":[["草船借箭的故事让人思考如何利用有利条件解决难题。","Chuyện thuyền cỏ mượn tên gợi suy nghĩ về cách tận dụng điều kiện thuận lợi giải quyết khó khăn."]],"6-27":[["完璧归赵的故事常被用来讨论交涉中的智慧与勇气。","Chuyện trả ngọc về Triệu thường được dùng để bàn về trí tuệ và dũng khí trong đàm phán."]],"6-28":[["高山流水的故事让人联想到真正理解自己的朋友。","Chuyện cao sơn lưu thủy khiến người ta liên tưởng đến bạn bè thật sự hiểu mình."]],"6-35":[["制作木版年画通常需要经过刻版和印刷等步骤。","Làm tranh Tết mộc bản thường phải qua các bước khắc bản và in."]],"79-23":[["专利许可的条件可能直接影响芯片企业之间的竞争。","Điều kiện cấp phép bằng sáng chế có thể ảnh hưởng trực tiếp đến cạnh tranh giữa các doanh nghiệp chip."]]};
 const listenRemoveV816={"1-7":["我去图书馆看书。"],"1-10":["我和朋友去学校。"],"1-11":[],"1-14":["他们都去学校了。"],"3-3":["天很冷，晚上可能会下雪。"],"79-2":["有关部门可以联手研究住房净值与教育机会的关系。"],"79-8":[],"79-19":["重复利用零部件可能成为一种节约资源的新风尚。"],"79-23":["未经许可使用受保护的作品可能引发著作权纠纷。"]};
 function listening(l){
  const key=l.id.replace(/^book-/,""),seen=new Set(),result=[];
  const lines=listenReplacementsV816[key]?listenReplacementsV816[key].slice():l.dialogue.concat(l.grammar.filter(g=>g[2]&&g[3]).map(g=>[g[2],g[3]]));
  lines.push(...(listenAdditionsV816[key]||[]));
  const removed=new Set((listenRemoveV816[key]||[]).map(norm));
  for(const [h,v] of lines){if(typeof h!=="string"||typeof v!=="string"||!v.trim()||!/[\u3400-\u9fff]/.test(h)||/[a-zA-Z\u00c0-\u024f]/.test(h))continue;const k=norm(h);if(!k||seen.has(k)||removed.has(k))continue;seen.add(k);result.push({id:"s"+result.length,h,v});}
  return result;
 }
 // Original exercises with the same three workbook reading formats; no copied textbook pages.
 function lesson3Practice(){
  const yes=["Đúng","Sai"],a=[];
  const tf=[["王安是学生。","王安是老师。",1],["陈明是美国人。","陈明是美国人。",0],["王安是中国人。","王安是美国人。",1],["陈明是美国人。","陈明是中国人。",1],["王安是学生。陈明是学生。","王安是学生。陈明是老师。",1]];
  tf.forEach(([fact,q,k])=>a.push(["Thông tin: "+fact+" · Nhận định: "+q,yes,k,"Đối chiếu hai thông tin; "+(k===0?"phù hợp.":"không phù hợp."),"read","Nhận định đúng/sai"]));
  const pairs=[["您叫什么名字？","我叫林安。",["我是学生。","不是老师。","我是中国人。"]],["你是老师吗？","不是，我是学生。",["我叫林安。","你好！","谢谢你。"]],["你是美国人吗？","是，我是美国人。",["我叫陈明。","你好吗？","再见。"]],["你好，我叫王宁。","你好，我叫陈安。",["不是老师。","是美国人。","什么书？"]],["她是学生吗？","是，她是学生。",["我叫李安。","你好！","她叫什么名字？"]]];
  pairs.forEach(([q,ans,wrong],i)=>a.push([...make(q,ans,wrong,i,"Câu trả lời phù hợp: "+ans,"read"),"Ghép câu hỏi và câu trả lời"]));
  const blanks=[["我___陈明。","叫",["什么","吗","人"],"叫 dùng để giới thiệu tên."],["你叫___名字？","什么",["是","我","老师"],"什么 hỏi thông tin chưa biết."],["我是学___。","生",["人","吗","名"],"学生 nghĩa là học sinh."],["你是老师___？","吗",["叫","名字","我"],"吗 đặt cuối câu hỏi có/không."],["我不___老师。","是",["叫","什么","人"],"不是 phủ định danh tính."],["他是中国___。","人",["名","叫","吗"],"中国人 nghĩa là người Trung Quốc."],["___是学生。","我",["什么","吗","叫"],"我 là đại từ chỉ người nói."],["王安的___是王安。","名字",["学生","老师","美国"],"名字 là tên."]];
  blanks.forEach(([q,ans,wrong,why],i)=>a.push([...make(q,ans,wrong,i+1,why,"vocab"),"Điền từ / chữ vào chỗ trống"]));
  return a;
 }
 function plan(l,all){
  const peers=all.filter(x=>x.level===l.level&&x.id!==l.id);
  const rotate=l.n%Math.max(1,peers.length),p=peers.slice(rotate).concat(peers.slice(0,rotate));
  const g=grammar(l,p),r=reading(l,p),v=cloze(l);
  const meaning=l.words.map((w,i)=>make("Chọn nghĩa của "+w.h,w.v,l.words.map(x=>x.v),i+l.n,"Từ "+w.h+" có nghĩa "+w.v+(w.lessonExample?.cn?". Ví dụ: "+w.lessonExample.cn+" · "+(w.lessonExample.vi||""):"")+".","vocab")).filter(Boolean);
  const practice=l.id==="book-1-3"?lesson3Practice():v;
  const assessment=[...meaning,...v,...g,...r].filter((q,i,arr)=>arr.findIndex(x=>x[0]===q[0])===i);
  return {grammar:g,read:r,cloze:practice,assessment,listening:listening(l)};
 }
 window.DUCK_V8={enrich,plan,norm};
})();