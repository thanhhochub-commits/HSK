/* V24: lesson-specific grammar enrichment. Original lesson grammar, quizzes and progress are not mutated.
   Only exact title / explicit reviewed aliases are permitted; never fuzzy-match by substring. */
(function(){
 const key=t=>String(t||"").normalize("NFKC").trim().replace(/\s+/g,"").replace(/\.{2,}|…+/g,"…");
 const bank=window.HSK_GRAMMAR_V23||[], levels=[1,2,3,4,5,6,79], index=new Map();
 for(const p of bank)for(const t of [p.title,...(p.aliases||[])]){const k=p.level+":"+key(t);if(!index.has(k))index.set(k,[]);if(!index.get(k).includes(p))index.get(k).push(p);}
 const special=new Map();
 function add(id,title,rule,raw,kind="grammar"){
  const examples=raw.trim().split("\n").map(x=>x.split("~"));
  if(examples.length!==10||examples.some(e=>e.length!==2||!e[0]||!e[1])||new Set(examples.map(e=>e[0])).size!==10)throw Error("V24 invalid examples "+id+" "+title);
  special.set(id+":"+key(title),{title,rule,examples,kind});
 }
 add("book-1-1","你好 / 您好","Lời chào; 你 dùng thông thường, 您 dùng khi muốn thể hiện sự kính trọng. Đây là mẫu giao tiếp bổ trợ.",`你好，小明！~Chào Tiểu Minh!
你好，小红！~Chào Tiểu Hồng!
你好，新同学！~Chào bạn học mới!
你好，朋友！~Chào bạn!
你好，我叫安。~Xin chào, tôi tên An.
您好，李老师！~Em chào thầy/cô Lý!
您好，王先生！~Chào ông Vương!
您好，张医生！~Chào bác sĩ Trương!
您好，陈教授！~Chào giáo sư Trần!
您好，请问您贵姓？~Xin chào, cho hỏi quý danh của ông/bà?`,"communication");
 add("book-1-1","Thanh điệu","Khi hai thanh 3 liền nhau, thanh đầu thường đọc gần thanh 2. Pinyin quy ước vẫn ghi thanh gốc.",`你好 (nǐ hǎo → ní hǎo)~Xin chào.
很好 (hěn hǎo → hén hǎo)~Rất tốt.
水果 (shuǐ guǒ → shuí guǒ)~Trái cây.
可以 (kě yǐ → ké yǐ)~Có thể.
老虎 (lǎo hǔ → láo hǔ)~Con hổ.
雨伞 (yǔ sǎn → yú sǎn)~Ô/dù.
小狗 (xiǎo gǒu → xiáo gǒu)~Chó nhỏ.
手表 (shǒu biǎo → shóu biǎo)~Đồng hồ đeo tay.
早起 (zǎo qǐ → záo qǐ)~Dậy sớm.
洗澡 (xǐ zǎo → xí zǎo)~Tắm.`,"pronunciation");
 add("book-1-2","谢谢 / 不客气","谢谢 là lời cảm ơn; 不客气 là một cách đáp lại lời cảm ơn.",`谢谢你！~Cảm ơn bạn!
谢谢您！~Cảm ơn ông/bà!
谢谢老师！~Em cảm ơn thầy/cô!
谢谢你的帮助！~Cảm ơn sự giúp đỡ của bạn!
谢谢你的礼物！~Cảm ơn món quà của bạn!
谢谢你来接我！~Cảm ơn bạn đã đến đón tôi!
谢谢你等我！~Cảm ơn bạn đã đợi tôi!
谢谢！不客气。~Cảm ơn! Không có gì.
谢谢您的提醒！不客气。~Cảm ơn lời nhắc của ông/bà! Không có gì.
谢谢你帮我买票！不客气。~Cảm ơn bạn mua vé giúp tôi! Không có gì.`,"communication");
 add("book-1-2","Biến điệu của 不","不 thường đọc bú trước thanh 4, đọc bù trước các thanh 1, 2, 3. Các dòng dưới minh họa âm đọc thực tế.",`不是 (bú shì)~Không phải.
不要 (bú yào)~Không muốn/đừng.
不错 (bú cuò)~Không tệ.
不去 (bú qù)~Không đi.
不看 (bú kàn)~Không xem.
不吃 (bù chī)~Không ăn.
不喝 (bù hē)~Không uống.
不忙 (bù máng)~Không bận.
不好 (bù hǎo)~Không tốt.
不买 (bù mǎi)~Không mua.`,"pronunciation");
 add("book-1-3","什么","什么 thay cho thành phần cần hỏi; câu hỏi từ nghi vấn không cần thêm 吗.",`你叫什么名字？~Bạn tên là gì?
这是什么？~Đây là cái gì?
你喝什么？~Bạn uống gì?
你想吃什么？~Bạn muốn ăn gì?
你买什么？~Bạn mua gì?
你学什么？~Bạn học gì?
你看什么书？~Bạn đọc sách gì?
你喜欢什么水果？~Bạn thích trái cây gì?
你说什么语言？~Bạn nói ngôn ngữ gì?
你在做什么？~Bạn đang làm gì?`);
 add("book-1-4","谁 / 哪","谁 hỏi người; 哪 thường đi với lượng từ để hỏi một lựa chọn cụ thể.",`他是谁？~Anh ấy là ai?
谁是你的老师？~Ai là giáo viên của bạn?
你在等谁？~Bạn đang đợi ai?
这是谁的书？~Đây là sách của ai?
谁想喝茶？~Ai muốn uống trà?
你是哪国人？~Bạn là người nước nào?
你想买哪本书？~Bạn muốn mua quyển sách nào?
你喜欢哪件衣服？~Bạn thích chiếc áo nào?
哪位是王老师？~Vị nào là thầy/cô Vương?
你住在哪个房间？~Bạn ở phòng nào?`);
 add("book-1-6","Chủ ngữ + 很/不 + tính từ","Tính từ có thể làm vị ngữ trực tiếp. 很 thường làm câu miêu tả tự nhiên; 不 đứng trước tính từ để phủ định.",`我很好。~Tôi khỏe.
她很忙。~Cô ấy bận.
今天很冷。~Hôm nay trời lạnh.
这本书很贵。~Quyển sách này đắt.
这里很安静。~Ở đây yên tĩnh.
我不累。~Tôi không mệt.
他不忙。~Anh ấy không bận.
今天不热。~Hôm nay trời không nóng.
这道题不难。~Bài này không khó.
学校不远。~Trường không xa.`);
 add("book-1-7","Tháng + 月 + ngày + 号 / 日","Tháng đứng trước ngày; 号 thường dùng trong khẩu ngữ, 日 thường gặp trong văn viết.",`今天一月五号。~Hôm nay là ngày 5 tháng 1.
明天二月八号。~Ngày mai là ngày 8 tháng 2.
我的生日是三月十号。~Sinh nhật tôi là ngày 10 tháng 3.
我们四月十二号见面。~Chúng ta gặp nhau ngày 12 tháng 4.
考试在五月二十号。~Kỳ thi diễn ra ngày 20 tháng 5.
六月一日是活动开始的日期。~Ngày 1 tháng 6 là ngày bắt đầu hoạt động.
会议定于七月三日举行。~Cuộc họp được ấn định vào ngày 3 tháng 7.
八月十五日开学。~Khai giảng ngày 15 tháng 8.
九月十日是教师节。~Ngày 10 tháng 9 là ngày Nhà giáo ở Trung Quốc.
通知写的是十二月二日。~Thông báo ghi ngày 2 tháng 12.`);
 add("book-1-7","Câu vị ngữ danh từ","Trong câu hỏi/đáp về tuổi, ngày tháng và thời điểm, cụm danh từ có thể làm vị ngữ không cần 是.",`我今年十八岁。~Năm nay tôi 18 tuổi.
她今年二十岁。~Năm nay cô ấy 20 tuổi.
我妹妹十岁。~Em gái tôi 10 tuổi.
今天星期一。~Hôm nay là thứ Hai.
明天星期二。~Ngày mai là thứ Ba.
今天三月八号。~Hôm nay là ngày 8 tháng 3.
明天六月一号。~Ngày mai là ngày 1 tháng 6.
现在八点。~Bây giờ là 8 giờ.
现在上午十点。~Bây giờ là 10 giờ sáng.
现在下午三点半。~Bây giờ là 3 giờ rưỡi chiều.`);
 add("book-1-8","个 / 口","个 là lượng từ thông dụng; 口 đặc biệt dùng khi đếm số người trong một gia đình.",`一个苹果。~Một quả táo.
两个杯子。~Hai cái cốc.
三个学生。~Ba học sinh.
四个朋友。~Bốn người bạn.
五个问题。~Năm câu hỏi.
我家有三口人。~Nhà tôi có ba người.
你家有几口人？~Nhà bạn có mấy người?
他家有四口人。~Nhà anh ấy có bốn người.
我们一家五口人。~Gia đình chúng tôi có năm người.
她家只有两口人。~Nhà cô ấy chỉ có hai người.`);
 add("book-1-10","Địa điểm + 有 / 没有 + danh từ","Giới thiệu có hoặc không có người/vật ở một địa điểm. Địa điểm đứng trước 有/没有.",`桌子上有一本书。~Trên bàn có một quyển sách.
房间里有两把椅子。~Trong phòng có hai chiếc ghế.
学校旁边有一家商店。~Cạnh trường có một cửa hàng.
包里有一部手机。~Trong túi có một điện thoại.
公园里有很多人。~Trong công viên có nhiều người.
桌子上没有水。~Trên bàn không có nước.
教室里没有学生。~Trong lớp không có học sinh.
附近没有银行。~Gần đây không có ngân hàng.
冰箱里没有牛奶。~Trong tủ lạnh không có sữa.
这里没有厕所。~Ở đây không có nhà vệ sinh.`);
 add("book-1-11","Giờ + 点 + phút + 分","Nói giờ bằng 点, phút bằng 分; 半 là 30 phút; 两点 là 2 giờ.",`现在七点。~Bây giờ là 7 giờ.
现在八点五分。~Bây giờ là 8 giờ 5 phút.
我九点十分上课。~Tôi vào lớp lúc 9 giờ 10 phút.
我们十点十五分见面。~Chúng ta gặp nhau lúc 10 giờ 15 phút.
他十一点二十分到。~Anh ấy đến lúc 11 giờ 20 phút.
我十二点半吃饭。~Tôi ăn cơm lúc 12 giờ 30 phút.
下午一点四十分出发。~Xuất phát lúc 1 giờ 40 phút chiều.
下午两点开会。~Họp lúc 2 giờ chiều.
三点四十五分下课。~Tan lớp lúc 3 giờ 45 phút.
晚上十点零五分睡觉。~Đi ngủ lúc 10 giờ 5 phút tối.`);
 add("book-1-12","会 + động từ (khả năng)","会 ở đây dùng để dự đoán hoặc nói điều có khả năng xảy ra, khác với 会 biểu thị kỹ năng đã học.",`明天会下雨。~Ngày mai có thể trời sẽ mưa.
天气会变冷。~Thời tiết sẽ trở lạnh.
他明天会来。~Ngày mai anh ấy sẽ đến.
她会回来的。~Cô ấy sẽ quay lại.
你会喜欢这本书的。~Bạn sẽ thích quyển sách này.
我们会再见面的。~Chúng ta sẽ gặp lại.
今天晚上会很冷。~Tối nay trời sẽ rất lạnh.
他不会迟到的。~Anh ấy sẽ không đến muộn đâu.
明天会不会下雪？~Ngày mai liệu có tuyết không?
一切都会好起来。~Mọi chuyện rồi sẽ tốt lên.`);
 add("book-1-13","喂","Lời mở đầu khi nghe hoặc gọi điện, thường phát âm wèi trong ngữ cảnh này.",`喂，你好！~A lô, xin chào!
喂，请问你是谁？~A lô, cho hỏi ai đấy?
喂，是小明吗？~A lô, có phải Tiểu Minh không?
喂，你在哪儿？~A lô, bạn đang ở đâu?
喂，你听得见吗？~A lô, bạn có nghe thấy không?
喂，请找王老师。~A lô, cho tôi gặp thầy/cô Vương.
喂，妈妈，我到家了。~A lô, mẹ ơi, con về đến nhà rồi.
喂，我现在有空。~A lô, bây giờ tôi rảnh.
喂，请稍等一下。~A lô, xin đợi một chút.
喂，您打错了。~A lô, ông/bà gọi nhầm số rồi.`,"communication");
 add("book-1-13","Đọc số điện thoại","Đọc từng chữ số; 1 có thể đọc yāo để tránh nhầm. Các dãy ngắn dưới đây chỉ là ví dụ luyện đọc.",`八六二三 (bā liù èr sān)~8623.
五零四七 (wǔ líng sì qī)~5047.
九二八六 (jiǔ èr bā liù)~9286.
三七五四 (sān qī wǔ sì)~3754.
六零九二 (liù líng jiǔ èr)~6092.
一八三五 (yāo bā sān wǔ)~1835.
四一六八 (sì yāo liù bā)~4168.
七二零九 (qī èr líng jiǔ)~7209.
二五八零 (èr wǔ bā líng)~2580.
零三一七 (líng sān yāo qī)~0317.`,"pronunciation");
 add("book-3-2","能……吗？","Trong câu phản vấn, 能…吗？ không đơn thuần xin phép mà hàm ý điều đó khó hoặc không hợp lý. Ngữ cảnh giúp phân biệt với câu hỏi thật.",`不努力学习，能取得好成绩吗？~Không chăm học thì sao có thể đạt điểm tốt?
不带钥匙，能进门吗？~Không mang chìa khóa thì sao vào nhà được?
不看说明，能知道怎么用吗？~Không đọc hướng dẫn thì sao biết cách dùng?
不练习，能说得流利吗？~Không luyện tập thì sao nói lưu loát được?
不准备，能顺利通过考试吗？~Không chuẩn bị thì sao thi đỗ thuận lợi được?
这么晚出门，能按时到吗？~Ra ngoài muộn thế này thì sao đến đúng giờ được?
一点儿水都没有，能做饭吗？~Không có chút nước nào thì sao nấu cơm được?
连地址都不知道，能找到他家吗？~Ngay cả địa chỉ cũng không biết thì sao tìm được nhà anh ấy?
没有证据，能下结论吗？~Không có chứng cứ thì sao kết luận được?
不听别人的意见，能解决问题吗？~Không nghe ý kiến người khác thì sao giải quyết vấn đề được?`);
 add("book-3-7","động từ + 了 + thời lượng","Động từ + 了 + thời lượng + 了 cuối câu có thể biểu thị hành động/trạng thái đã kéo dài đến hiện tại, tùy ngữ cảnh.",`我学汉语学了三年了。~Tôi học tiếng Trung được ba năm rồi.
我在这儿住了两年了。~Tôi sống ở đây được hai năm rồi.
他在这家公司工作了五年了。~Anh ấy làm ở công ty này được năm năm rồi.
她等了半个小时了。~Cô ấy đợi được nửa giờ rồi.
我们认识三年了。~Chúng tôi quen nhau được ba năm rồi.
孩子睡了两个小时了。~Đứa trẻ ngủ được hai giờ rồi.
他病了三天了。~Anh ấy ốm ba ngày rồi.
这场雨下了一个小时了。~Trận mưa này kéo dài được một giờ rồi.
我已经跑了二十分钟了。~Tôi đã chạy được 20 phút rồi.
他们已经谈了一个下午了。~Họ đã nói chuyện cả một buổi chiều rồi.`);
 add("book-3-13","是…的 nhấn mạnh cách thức","是…的 nhấn mạnh cách thức hoặc phương tiện của một việc đã xảy ra. Thành phần được nhấn mạnh nằm sau 是.",`我是坐公交车来的。~Tôi đến bằng xe buýt.
他是骑自行车来的。~Anh ấy đến bằng xe đạp.
她是走路来的。~Cô ấy đi bộ đến.
我们是坐地铁去的。~Chúng tôi đi bằng tàu điện ngầm.
这本书是我在网上买的。~Quyển sách này tôi mua trên mạng.
我是跟老师学的。~Tôi học với giáo viên.
他是用电脑写的。~Anh ấy viết bằng máy tính.
这张照片是用手机拍的。~Tấm ảnh này được chụp bằng điện thoại.
这个消息是朋友告诉我的。~Tin này do bạn tôi nói cho tôi biết.
这道菜是她自己做的。~Món này do cô ấy tự nấu.`);
 add("book-3-14","把…带到…来","把 + vật + 带到 + địa điểm + 来: mang vật về phía người nói hoặc điểm nhìn của câu.",`请把书带到教室来。~Hãy mang sách đến lớp đây.
请把电脑带到会议室来。~Hãy mang máy tính đến phòng họp đây.
请把文件带到办公室来。~Hãy mang tài liệu đến văn phòng đây.
请把照片带到我家来。~Hãy mang ảnh đến nhà tôi đây.
请把作业带到学校来。~Hãy mang bài tập đến trường đây.
请把水带到操场来。~Hãy mang nước đến sân tập đây.
请把钥匙带到这里来。~Hãy mang chìa khóa đến đây.
请把材料带到实验室来。~Hãy mang vật liệu đến phòng thí nghiệm đây.
请把雨伞带到门口来。~Hãy mang ô đến cửa đây.
请把礼物带到活动现场来。~Hãy mang quà đến địa điểm tổ chức đây.`);
 add("book-3-19","động từ + 出 chỉ kết quả","出 hoặc 出来 sau động từ có thể biểu thị kết quả nhận ra, tìm ra hoặc phát hiện.",`我看出他很累。~Tôi nhận ra anh ấy rất mệt.
我听出了她的声音。~Tôi nhận ra giọng cô ấy.
他认出了老朋友。~Anh ấy nhận ra bạn cũ.
她想出了一个好办法。~Cô ấy nghĩ ra một cách hay.
我找出了错误的原因。~Tôi tìm ra nguyên nhân sai sót.
他猜出了答案。~Anh ấy đoán ra đáp án.
她说出了自己的想法。~Cô ấy nói ra suy nghĩ của mình.
我终于读出了这个字。~Cuối cùng tôi đã đọc được chữ này.
医生查出了病因。~Bác sĩ tìm ra nguyên nhân bệnh.
他从这些资料中发现了问题，并指出了错误。~Anh ấy phát hiện vấn đề trong tài liệu và chỉ ra lỗi.`);
 add("*","用","用 + công cụ/phương tiện + động từ: nêu cách thức thực hiện.",`我用笔写字。~Tôi dùng bút viết chữ.
我用手机打电话。~Tôi dùng điện thoại gọi điện.
他用电脑写报告。~Anh ấy dùng máy tính viết báo cáo.
她用筷子吃饭。~Cô ấy dùng đũa ăn cơm.
我用杯子喝水。~Tôi dùng cốc uống nước.
我们用汉语聊天。~Chúng tôi trò chuyện bằng tiếng Trung.
他用地图找路。~Anh ấy dùng bản đồ tìm đường.
我用词典查生词。~Tôi dùng từ điển tra từ mới.
她用相机拍照。~Cô ấy dùng máy ảnh chụp hình.
我用纸做了一个盒子。~Tôi dùng giấy làm một cái hộp.`);
 add("*","觉得","觉得 + mệnh đề hoặc tính từ nêu cảm nhận/ý kiến chủ quan.",`我觉得很累。~Tôi thấy rất mệt.
我觉得今天很冷。~Tôi thấy hôm nay trời lạnh.
她觉得这本书很有趣。~Cô ấy thấy quyển sách này thú vị.
他觉得这道题不难。~Anh ấy thấy bài này không khó.
你觉得怎么样？~Bạn thấy thế nào?
我觉得这个办法很好。~Tôi thấy cách này rất tốt.
我们觉得时间不够。~Chúng tôi thấy không đủ thời gian.
我觉得这里很安静。~Tôi thấy ở đây rất yên tĩnh.
她觉得那件衣服太贵。~Cô ấy thấy chiếc áo kia quá đắt.
你觉得他会来吗？~Bạn nghĩ anh ấy sẽ đến không?`);
 add("*","按","按 + căn cứ, tiêu chuẩn hoặc trình tự để thực hiện một hành động.",`请按规定办理。~Hãy xử lý theo quy định.
请按顺序排队。~Hãy xếp hàng theo thứ tự.
我们按计划工作。~Chúng tôi làm việc theo kế hoạch.
按人数分组。~Chia nhóm theo số người.
按实际数量计算费用。~Tính chi phí theo số lượng thực tế.
按时间先后整理文件。~Sắp xếp tài liệu theo trình tự thời gian.
按要求填写表格。~Điền biểu mẫu theo yêu cầu.
请按地址寄送材料。~Hãy gửi tài liệu theo địa chỉ.
按合同约定付款。~Thanh toán theo thỏa thuận hợp đồng.
按不同情况制定方案。~Xây dựng phương án theo từng tình hình.`);
 add("*","自从…以来","自从 nêu mốc bắt đầu; 以来 chỉ khoảng thời gian kéo dài từ mốc đó đến thời điểm nói.",`自从入学以来，我每天都学习汉语。~Từ khi nhập học, tôi học tiếng Trung mỗi ngày.
自从搬家以来，她一直坐地铁上班。~Từ khi chuyển nhà, cô ấy luôn đi làm bằng tàu điện ngầm.
自从毕业以来，他一直在这家公司工作。~Từ khi tốt nghiệp, anh ấy luôn làm ở công ty này.
自从开始锻炼以来，我的身体好多了。~Từ khi bắt đầu tập thể dục, sức khỏe tôi tốt hơn nhiều.
自从实行新制度以来，工作效率有所提高。~Từ khi áp dụng cơ chế mới, hiệu suất đã tăng.
自从认识他以来，我学到了很多。~Từ khi quen anh ấy, tôi học được nhiều điều.
自从项目启动以来，团队一直保持沟通。~Từ khi dự án khởi động, nhóm luôn duy trì trao đổi.
自从去年以来，这里的交通改善了不少。~Từ năm ngoái đến nay, giao thông ở đây đã cải thiện khá nhiều.
自从开课以来，她没有缺过课。~Từ khi khóa học bắt đầu, cô ấy chưa nghỉ buổi nào.
自从调整计划以来，工作进展顺利。~Từ khi điều chỉnh kế hoạch, công việc tiến triển thuận lợi.`);
 add("*","换句话说","Dùng để diễn đạt lại cùng một ý theo cách dễ hiểu hoặc chính xác hơn.",`他还没有完成任务。换句话说，他还需要继续工作。~Anh ấy chưa hoàn thành nhiệm vụ. Nói cách khác, anh ấy vẫn cần làm tiếp.
这项服务不收费。换句话说，使用者无需付费。~Dịch vụ này không thu phí. Nói cách khác, người dùng không cần trả tiền.
我们无法确定结果。换句话说，结论仍有不确定性。~Chúng ta không thể xác định chắc kết quả. Nói cách khác, kết luận vẫn còn bất định.
会议改到明天。换句话说，今天不开会了。~Cuộc họp chuyển sang ngày mai. Nói cách khác, hôm nay không họp nữa.
这道题有两个正确答案。换句话说，答案并不唯一。~Bài này có hai đáp án đúng. Nói cách khác, đáp án không duy nhất.
这两个数字相等。换句话说，它们之间的差为零。~Hai số này bằng nhau. Nói cách khác, hiệu của chúng bằng 0.
他不具备申请资格。换句话说，他目前不能提出申请。~Anh ấy không đủ điều kiện đăng ký. Nói cách khác, hiện anh ấy không thể nộp đơn.
这一条件是必要的。换句话说，没有它就不能实现目标。~Điều kiện này là cần thiết. Nói cách khác, thiếu nó thì không thể đạt mục tiêu.
该规定仅适用于本地居民。换句话说，外地居民不在适用范围内。~Quy định chỉ áp dụng cho cư dân địa phương. Nói cách khác, cư dân nơi khác không thuộc phạm vi áp dụng.
我们需要更多证据。换句话说，现有证据还不够。~Chúng ta cần thêm chứng cứ. Nói cách khác, chứng cứ hiện tại chưa đủ.`);
 add("*","从…角度来看","从 + góc độ + 来看: giới hạn góc nhìn đang dùng để nhận định.",`从经济角度来看，这项投资需要谨慎评估。~Xét từ góc độ kinh tế, khoản đầu tư cần được đánh giá thận trọng.
从教育角度来看，实践很重要。~Xét từ góc độ giáo dục, thực hành rất quan trọng.
从安全角度来看，应该先检查设备。~Xét từ góc độ an toàn, nên kiểm tra thiết bị trước.
从法律角度来看，需要明确双方责任。~Xét từ góc độ pháp lý, cần làm rõ trách nhiệm hai bên.
从环境角度来看，减少浪费十分必要。~Xét từ góc độ môi trường, giảm lãng phí rất cần thiết.
从历史角度来看，这一变化并不突然。~Xét từ góc độ lịch sử, thay đổi này không đột ngột.
从用户角度来看，操作应该更简单。~Xét từ góc độ người dùng, thao tác nên đơn giản hơn.
从管理角度来看，沟通机制需要完善。~Xét từ góc độ quản lý, cơ chế giao tiếp cần hoàn thiện.
从技术角度来看，这一方案仍需测试。~Xét từ góc độ kỹ thuật, phương án này vẫn cần kiểm thử.
从长期发展的角度来看，质量比速度更重要。~Xét từ góc độ phát triển lâu dài, chất lượng quan trọng hơn tốc độ.`);
 add("*","由于","由于 + nguyên nhân: thường dùng trong văn viết, có thể đứng đầu mệnh đề.",`由于下雨，比赛取消了。~Do trời mưa, trận đấu bị hủy.
由于天气寒冷，活动改在室内举行。~Do trời lạnh, hoạt động chuyển vào trong nhà.
由于交通拥堵，他迟到了。~Do tắc đường, anh ấy đến muộn.
由于设备故障，生产暂时停止。~Do thiết bị trục trặc, sản xuất tạm dừng.
由于资料不足，我们无法得出结论。~Do thiếu tài liệu, chúng tôi chưa thể kết luận.
由于时间有限，会议缩短了。~Do thời gian hạn chế, cuộc họp được rút ngắn.
由于成本上涨，价格有所调整。~Do chi phí tăng, giá đã được điều chỉnh.
由于准备充分，任务顺利完成。~Do chuẩn bị đầy đủ, nhiệm vụ hoàn thành thuận lợi.
由于需求变化，公司调整了计划。~Do nhu cầu thay đổi, công ty điều chỉnh kế hoạch.
由于道路维修，公交车改变了路线。~Do sửa đường, xe buýt đổi tuyến.`);
 add("*","越…越…","Hai mức độ biến đổi tương ứng: càng A càng B.",`天气越冷，我越不想出门。~Trời càng lạnh, tôi càng không muốn ra ngoài.
你越努力，就越有可能取得进步。~Bạn càng cố gắng, càng có khả năng tiến bộ.
练习得越多，发音就越自然。~Luyện càng nhiều, phát âm càng tự nhiên.
距离越远，所需时间就越长。~Khoảng cách càng xa, thời gian cần càng dài.
资料越完整，分析就越可靠。~Tài liệu càng đầy đủ, phân tích càng đáng tin.
问题越复杂，就越需要耐心。~Vấn đề càng phức tạp, càng cần kiên nhẫn.
价格越高，购买的人可能越少。~Giá càng cao, số người mua có thể càng ít.
经验越丰富，处理问题就越熟练。~Kinh nghiệm càng phong phú, xử lý vấn đề càng thành thạo.
了解得越深入，判断就越准确。~Hiểu càng sâu, nhận định càng chính xác.
沟通越充分，误解就越容易减少。~Trao đổi càng đầy đủ, càng dễ giảm hiểu lầm.`);
 add("*","究竟","究竟 trong câu hỏi nhấn mạnh nhu cầu xác định rõ sự thật hoặc nguyên nhân.",`你究竟想说什么？~Rốt cuộc bạn muốn nói gì?
事情究竟是怎么发生的？~Rốt cuộc sự việc xảy ra thế nào?
他究竟去了哪里？~Rốt cuộc anh ấy đi đâu?
这个问题究竟该怎么解决？~Rốt cuộc vấn đề này nên giải quyết thế nào?
你究竟同意不同意？~Rốt cuộc bạn có đồng ý không?
这些数据究竟来自哪里？~Rốt cuộc dữ liệu này đến từ đâu?
我们究竟需要多少时间？~Rốt cuộc chúng ta cần bao nhiêu thời gian?
两种方法究竟有什么区别？~Rốt cuộc hai phương pháp có khác biệt gì?
结果究竟是否可靠？~Rốt cuộc kết quả có đáng tin không?
问题的原因究竟是什么？~Rốt cuộc nguyên nhân vấn đề là gì?`);
 add("*","把","把 đưa tân ngữ xác định lên trước động từ có kết quả, vị trí hoặc cách xử lý rõ.",`请把门关上。~Hãy đóng cửa lại.
请把窗户打开。~Hãy mở cửa sổ ra.
我把书放在桌子上了。~Tôi đã đặt sách trên bàn.
他把作业做完了。~Anh ấy đã làm xong bài tập.
她把衣服洗干净了。~Cô ấy đã giặt sạch quần áo.
请把名字写下来。~Hãy viết tên xuống.
我把这封信寄出去了。~Tôi đã gửi bức thư này đi.
他把电脑修好了。~Anh ấy đã sửa xong máy tính.
请把文件发给我。~Hãy gửi tài liệu cho tôi.
我们把房间收拾好了。~Chúng tôi đã dọn phòng xong.`);

 add("book-1-5","多 + tính từ","多 đứng trước tính từ trong câu hỏi về tuổi, chiều cao, khoảng cách, kích thước hoặc mức độ.",`你多大？~Bạn bao nhiêu tuổi?
你妹妹多大了？~Em gái bạn bao nhiêu tuổi rồi?
他有多高？~Anh ấy cao bao nhiêu?
这张桌子有多长？~Chiếc bàn này dài bao nhiêu?
这个箱子有多重？~Chiếc va li này nặng bao nhiêu?
这条河有多宽？~Con sông này rộng bao nhiêu?
这口井有多深？~Cái giếng này sâu bao nhiêu?
你家离学校有多远？~Nhà bạn cách trường bao xa?
这个房间有多大？~Căn phòng này rộng bao nhiêu?
这道题有多难？~Bài này khó đến mức nào?`);
 add("book-2-2","每天 + thời gian + động từ","每天 chỉ tần suất; thời điểm cụ thể đứng trước động từ.",`我每天六点起床。~Tôi thức dậy lúc 6 giờ mỗi ngày.
她每天七点吃早饭。~Cô ấy ăn sáng lúc 7 giờ mỗi ngày.
他每天八点上班。~Anh ấy đi làm lúc 8 giờ mỗi ngày.
我们每天上午九点上课。~Chúng tôi vào lớp lúc 9 giờ sáng mỗi ngày.
我每天中午十二点吃午饭。~Tôi ăn trưa lúc 12 giờ mỗi ngày.
他每天下午三点去图书馆。~Anh ấy đến thư viện lúc 3 giờ chiều mỗi ngày.
她每天五点下班。~Cô ấy tan làm lúc 5 giờ mỗi ngày.
我每天晚上七点学习汉语。~Tôi học tiếng Trung lúc 7 giờ tối mỗi ngày.
他们每天晚上八点散步。~Họ đi dạo lúc 8 giờ tối mỗi ngày.
我每天十点半睡觉。~Tôi đi ngủ lúc 10 giờ rưỡi mỗi ngày.`);
 add("book-2-4","给 + người + giới thiệu","给 + người nhận + 介绍 + đối tượng được giới thiệu: giới thiệu điều gì/ai cho người đó.",`我给你介绍一下我的朋友。~Tôi giới thiệu bạn tôi với bạn nhé.
老师给我们介绍了这本书。~Giáo viên đã giới thiệu quyển sách này cho chúng tôi.
他给我介绍了一位医生。~Anh ấy giới thiệu một bác sĩ cho tôi.
她给同学介绍了自己的家乡。~Cô ấy giới thiệu quê hương mình với bạn học.
我给你介绍一下这家餐厅。~Tôi giới thiệu nhà hàng này cho bạn.
经理给新员工介绍了工作内容。~Quản lý giới thiệu nội dung công việc cho nhân viên mới.
导游给我们介绍了这个地方。~Hướng dẫn viên giới thiệu nơi này cho chúng tôi.
请给我介绍一下你的学校。~Hãy giới thiệu trường của bạn cho tôi.
他给大家介绍了新同事。~Anh ấy giới thiệu đồng nghiệp mới với mọi người.
我想给你介绍一个学习方法。~Tôi muốn giới thiệu một phương pháp học cho bạn.`);
 add("book-3-8","跟 + người + động từ","跟 + người + 学/练习/做: học, thực hành hoặc làm theo/cùng người đó; ngữ cảnh xác định quan hệ.",`我跟老师学汉语。~Tôi học tiếng Trung với giáo viên.
她跟妈妈学做饭。~Cô ấy học nấu ăn với mẹ.
他跟教练练习游泳。~Anh ấy luyện bơi với huấn luyện viên.
我跟哥哥学开车。~Tôi học lái xe với anh trai.
请跟我读。~Hãy đọc theo tôi.
孩子跟爸爸学写字。~Đứa trẻ học viết chữ với bố.
我跟同学一起复习。~Tôi ôn tập cùng bạn học.
她跟朋友练习口语。~Cô ấy luyện nói cùng bạn.
我们跟师傅学修电脑。~Chúng tôi học sửa máy tính với người thợ.
他跟老师一起做实验。~Anh ấy làm thí nghiệm cùng giáo viên.`);
 add("book-3-9","A 比 B + động từ + 得 + tính từ","比以前 dùng để so với trước đây; động từ + 得 + tính từ miêu tả mức độ thực hiện.",`他比以前跑得快。~Anh ấy chạy nhanh hơn trước.
我比以前起得早。~Tôi dậy sớm hơn trước.
她比以前说得流利。~Cô ấy nói lưu loát hơn trước.
他比以前写得好。~Anh ấy viết tốt hơn trước.
我比以前学得认真。~Tôi học nghiêm túc hơn trước.
她比以前唱得好听。~Cô ấy hát hay hơn trước.
他比以前走得快。~Anh ấy đi nhanh hơn trước.
我比以前睡得早。~Tôi ngủ sớm hơn trước.
她比以前讲得清楚。~Cô ấy giải thích rõ hơn trước.
他比以前做得仔细。~Anh ấy làm cẩn thận hơn trước.`);
 add("book-5-9","从…的视角","从…的视角 nêu góc nhìn dùng để quan sát và phân tích vấn đề.",`从学生的视角看，这门课程很实用。~Từ góc nhìn học sinh, khóa học này rất thiết thực.
从教师的视角看，练习质量十分重要。~Từ góc nhìn giáo viên, chất lượng luyện tập rất quan trọng.
从消费者的视角看，价格并非唯一因素。~Từ góc nhìn người tiêu dùng, giá không phải yếu tố duy nhất.
从投资者的视角看，风险需要认真评估。~Từ góc nhìn nhà đầu tư, rủi ro cần được đánh giá nghiêm túc.
从历史的视角看，这一变化有其背景。~Từ góc nhìn lịch sử, thay đổi này có bối cảnh riêng.
从管理者的视角看，沟通机制需要完善。~Từ góc nhìn nhà quản lý, cơ chế trao đổi cần hoàn thiện.
从研究者的视角看，样本质量值得关注。~Từ góc nhìn nhà nghiên cứu, chất lượng mẫu đáng quan tâm.
从居民的视角看，公共交通非常重要。~Từ góc nhìn cư dân, giao thông công cộng rất quan trọng.
从使用者的视角看，操作流程应尽量简单。~Từ góc nhìn người sử dụng, quy trình thao tác nên đơn giản nhất có thể.
从社会发展的视角看，教育具有长期意义。~Từ góc nhìn phát triển xã hội, giáo dục có ý nghĩa lâu dài.`);

 // Explicit generic title mapping for topic-based units and dynamically added contextual grammar.
 const aliases={
 "几":[1,"几 + 量词"],"在":[1,"在 + 地点"],"这":[1,"这 / 那"],"可以":[2,"可以"],
 "正在":[2,"正在"],"已经":[2,"已经…了"],"想":[1,"想"],"从…到…":[2,"从…到…"],
 "一边…一边…":[3,"一边…一边…"],"虽然…但是…":[3,"虽然…但是…"],"因为…所以…":[2,"因为…所以…"],
 "如果…就…":[3,"如果…就…"],"只要…就…":[3,"只要…就…"],"只有…才…":[4,"只有…才…"],
 "不仅…而且…":[4,"不仅…而且…"],"即使…也…":[4,"即使…也…"],"无论…都…":[4,"无论…都…"],
 "随着":[4,"随着"],"之所以…是因为…":[6,"之所以…是因为…"],"与其…不如…":[4,"与其…不如…"],
 "几点":[1,"几点"],"的":[1,"的"],"会":[1,"会"],"太…了":[1,"太…了"],"很":[1,"很"],
 "和":[1,"和"],"喜欢":[1,"喜欢"],"先…再…":[3,"先…再…"],"比":[2,"比"],"怎么":[1,"怎么"],
 "既…又…":[4,"既…又…"],"不仅…还…":[5,"不仅…还…"],"通过":[4,"通过"],
 "一方面…另一方面…":[4,"一方面…另一方面…"],"尽管…还是…":[4,"尽管…还是…"],
 "一旦…就…":[5,"一旦…就…"],"所谓":[6,"所谓"],"无条件地…":[6,"无条件地"]
 };
 function resolve(lesson,g){
  const title=g[0],k=key(title),level=lesson.level===79?79:Number(lesson.level);
  const specific=special.get(lesson.id+":"+k)||special.get("*:"+k);
  if(specific)return {...specific,source:"lesson-authored",referenceLevel:level};
  // 在 has two meanings in extra topics: distinguish location vs prepositional use.
  if(lesson.extra&&k==="在"&&String(g[1]).includes("động từ"))return from(1,"在 + 地点 + 动词",level);
  const exact=index.get(level+":"+k)||[];
  if(exact.length===1)return {...exact[0],kind:"grammar",source:"library",referenceLevel:level};
  // Some existing topic units deliberately review a lower level or introduce a structure early.
  // Explicit alias only; never silently assign a different lesson or alter its level.
  const a=aliases[title]||Object.entries(aliases).find(([t])=>key(t)===k)?.[1];
  if(a)return from(a[0],a[1],level);
  return null;
 }
 function from(l,t,level){const p=(index.get(l+":"+key(t))||[]);return p.length===1?{...p[0],kind:"grammar",source:"library",referenceLevel:l}:null;}
 window.HSK_ROADMAP_GRAMMAR_V24={resolve,customCount:special.size};
})();