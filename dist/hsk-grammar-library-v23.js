/* HSK Duck V23 – original bilingual grammar examples.
 * Level placement is a pedagogical grouping, not a certified official syllabus.
 * Each row is a grammar point with ten independently paired Chinese/Vietnamese examples. */
(function(){
const rows=[];
const bank=s=>s.trim().split("\n").filter(Boolean).map(line=>{
 const parts=line.split("~");if(parts.length!==2)throw Error("Grammar bank: "+line);
 return parts.map(x=>x.split("|"));
});
const fill=(s,a)=>s.replace(/\{(\d+)\}/g,(_,i)=>{if(a[Number(i)]===undefined)throw Error("Missing grammar slot");return a[Number(i)];});
function add(level,title,rule,cn,vi,b,aliases=[]){
 const examples=b.map(([c,v])=>[fill(cn,c),fill(vi,v)]);
 if(examples.length!==10||new Set(examples.map(x=>x[0])).size!==10||examples.some(e=>!e[0]||!e[1]))throw Error("Grammar examples: "+title);
 rows.push({level,title,rule,examples,aliases});
}
function direct(level,title,rule,s,aliases=[]){add(level,title,rule,"{0}","{0}",bank(s),aliases);}
const A=bank(`学生~học sinh
老师~giáo viên
医生~bác sĩ
朋友~bạn bè
同学~bạn cùng lớp
中国人~người Trung Quốc
越南人~người Việt Nam
记者~nhà báo
司机~tài xế
工程师~kỹ sư`);
const B=bank(`喝茶~uống trà
看书~đọc sách
学习汉语~học tiếng Trung
吃米饭~ăn cơm
买水果~mua trái cây
听音乐~nghe nhạc
看电影~xem phim
做饭~nấu ăn
打电话~gọi điện thoại
写汉字~viết chữ Hán`);
const C=bank(`冷~lạnh
热~nóng
忙~bận
累~mệt
高兴~vui
漂亮~đẹp
贵~đắt
大~lớn
远~xa
快~nhanh`);
const D=bank(`学校~trường học
医院~bệnh viện
商店~cửa hàng
家~nhà
图书馆~thư viện
车站~nhà ga
饭店~nhà hàng
办公室~văn phòng
银行~ngân hàng
公园~công viên`);
const E=bank(`书~sách
手机~điện thoại
杯子~cốc
电脑~máy tính
衣服~quần áo
自行车~xe đạp
桌子~bàn
椅子~ghế
照片~ảnh
包~túi`);
const F=bank(`一本书~một quyển sách
两杯茶~hai cốc trà
三个苹果~ba quả táo
四张照片~bốn tấm ảnh
五支笔~năm cây bút
六件衣服~sáu bộ quần áo
七把椅子~bảy chiếc ghế
八辆车~tám chiếc xe
九个学生~chín học sinh
十只猫~mười con mèo`);
const T=bank(`今天~hôm nay
明天~ngày mai
后天~ngày kia
星期一~thứ Hai
星期二~thứ Ba
星期三~thứ Tư
星期四~thứ Năm
星期五~thứ Sáu
星期六~thứ Bảy
星期日~Chủ nhật`);
const H=bank(`说汉语~nói tiếng Trung
游泳~bơi
开车~lái xe
做饭~nấu ăn
唱歌~hát
写汉字~viết chữ Hán
用电脑~dùng máy tính
弹钢琴~chơi đàn piano
骑自行车~đi xe đạp
打篮球~chơi bóng rổ`);
const P=bank(`学校|图书馆~trường học|thư viện
医院|银行~bệnh viện|ngân hàng
我家|商店~nhà tôi|cửa hàng
车站|公园~nhà ga|công viên
饭店|超市~nhà hàng|siêu thị
办公室|地铁站~văn phòng|ga tàu điện
机场|市中心~sân bay|trung tâm thành phố
教室|操场~phòng học|sân vận động
酒店|博物馆~khách sạn|bảo tàng
书店|电影院~hiệu sách|rạp phim`);
const K=bank(`这本书|那本书|贵~quyển sách này|quyển sách kia|đắt
这辆车|那辆车|快~xe này|xe kia|nhanh
这个房间|那个房间|大~phòng này|phòng kia|rộng
今天|昨天|冷~hôm nay|hôm qua|lạnh
姐姐|妹妹|高~chị gái|em gái|cao
这条路|那条路|长~đường này|đường kia|dài
这杯茶|那杯茶|热~cốc trà này|cốc trà kia|nóng
这个问题|那个问题|难~vấn đề này|vấn đề kia|khó
这里|那里|安静~chỗ này|chỗ kia|yên tĩnh
这件衣服|那件衣服|便宜~áo này|áo kia|rẻ`);
const ACTION=bank(`看书|写作业~đọc sách|làm bài tập
吃饭|喝茶~ăn cơm|uống trà
洗手|吃饭~rửa tay|ăn cơm
买菜|做饭~mua rau|nấu ăn
起床|刷牙~thức dậy|đánh răng
听录音|读课文~nghe bản ghi âm|đọc bài khóa
复习|考试~ôn tập|thi
收拾房间|休息~dọn phòng|nghỉ ngơi
查资料|写报告~tra tài liệu|viết báo cáo
买票|进站~mua vé|vào ga`);
const SIM=bank(`走路|听音乐~đi bộ|nghe nhạc
吃饭|聊天~ăn cơm|trò chuyện
看电视|喝茶~xem tivi|uống trà
做饭|听广播~nấu ăn|nghe radio
开会|记笔记~họp|ghi chép
跑步|听播客~chạy bộ|nghe podcast
读文章|查词典~đọc bài viết|tra từ điển
排队|看手机~xếp hàng|xem điện thoại
画画|听歌~vẽ tranh|nghe hát
复习|整理笔记~ôn tập|sắp xếp ghi chép`);
const CAUSE=bank(`下雨|比赛取消了~trời mưa|trận đấu bị hủy
天气太冷|我们留在家里~trời quá lạnh|chúng tôi ở nhà
他生病了|他没有来上课~anh ấy bị ốm|anh ấy không đến lớp
路上堵车|我迟到了~đường tắc|tôi đến muộn
电池没电了|手机关机了~pin hết điện|điện thoại tắt nguồn
时间不够|我们先做重要的事~không đủ thời gian|chúng tôi làm việc quan trọng trước
价格下降了|买的人多了~giá giảm|số người mua tăng
她准备得很充分|她顺利通过了考试~cô ấy chuẩn bị kỹ|cô ấy vượt qua kỳ thi thuận lợi
资料不完整|研究需要补充数据~tài liệu chưa đầy đủ|nghiên cứu cần bổ sung dữ liệu
设备出了故障|生产暂时停止了~thiết bị gặp sự cố|sản xuất tạm dừng`);
const COND=bank(`明天下雨|我们就取消野餐~ngày mai trời mưa|chúng tôi sẽ hủy buổi dã ngoại
你有空|我们就一起复习~bạn rảnh|chúng ta sẽ cùng ôn tập
时间来得及|我就坐公交车~còn kịp giờ|tôi sẽ đi xe buýt
你想喝茶|我就给你倒一杯~bạn muốn uống trà|tôi sẽ rót cho bạn một cốc
天气好|我们就去公园~trời đẹp|chúng ta sẽ đi công viên
考试通过|她就申请下一阶段的课程~thi đỗ|cô ấy sẽ đăng ký khóa học tiếp theo
这家店关门|我们就去别家~cửa hàng này đóng cửa|chúng ta sẽ sang cửa hàng khác
材料齐全|我们就提交申请~đủ hồ sơ|chúng tôi sẽ nộp đơn
方案可行|团队就开始实施~phương án khả thi|nhóm sẽ bắt đầu triển khai
证据不足|我们就暂缓判断~chưa đủ chứng cứ|chúng tôi sẽ tạm hoãn đưa ra nhận định`);
const CONCESS=bank(`天气很冷|他仍然坚持跑步~trời rất lạnh|anh ấy vẫn kiên trì chạy bộ
这道题很难|我仍然想试一试~bài này rất khó|tôi vẫn muốn thử
工作很忙|她仍然每天学习~công việc rất bận|cô ấy vẫn học mỗi ngày
路程很远|他们仍然准时到了~đường rất xa|họ vẫn đến đúng giờ
价格较高|有些人仍然愿意购买~giá khá cao|một số người vẫn sẵn lòng mua
时间紧迫|团队仍然仔细检查~thời gian gấp|nhóm vẫn kiểm tra kỹ
任务复杂|我们仍然按计划进行~nhiệm vụ phức tạp|chúng tôi vẫn tiến hành theo kế hoạch
双方意见不同|他们仍然保持沟通~hai bên bất đồng|họ vẫn duy trì trao đổi
条件有限|研究仍然取得了进展~điều kiện hạn chế|nghiên cứu vẫn có tiến triển
风险存在|项目仍然有研究价值~rủi ro tồn tại|dự án vẫn có giá trị nghiên cứu`);
const BOTH=bank(`认真|负责~nghiêm túc|có trách nhiệm
便宜|实用~rẻ|thiết thực
方便|安全~tiện lợi|an toàn
清楚|准确~rõ ràng|chính xác
安静|舒适~yên tĩnh|thoải mái
简单|有效~đơn giản|hiệu quả
耐心|细心~kiên nhẫn|tỉ mỉ
稳定|可靠~ổn định|đáng tin cậy
灵活|合理~linh hoạt|hợp lý
完整|详细~đầy đủ|chi tiết`);
const PURPOSE=bank(`提高效率~nâng cao hiệu suất
减少错误~giảm sai sót
节省时间~tiết kiệm thời gian
降低成本~giảm chi phí
保护环境~bảo vệ môi trường
改善服务~cải thiện dịch vụ
加强合作~tăng cường hợp tác
避免误解~tránh hiểu lầm
保证质量~đảm bảo chất lượng
控制风险~kiểm soát rủi ro`);
const OBJ=bank(`数据~dữ liệu
证据~chứng cứ
事实~sự thật
实际情况~tình hình thực tế
研究结果~kết quả nghiên cứu
统计资料~tài liệu thống kê
调查结果~kết quả khảo sát
相关规定~quy định liên quan
专家意见~ý kiến chuyên gia
历史记录~hồ sơ lịch sử`);
const PROCESS=bank(`学习~học tập
研究~nghiên cứu
讨论~thảo luận
工作~làm việc
调查~khảo sát
设计~thiết kế
生产~sản xuất
实验~thí nghiệm
交流~trao đổi
实践~thực hành`);
const FACTOR=bank(`天气~thời tiết
时间~thời gian
成本~chi phí
需求~nhu cầu
质量~chất lượng
经验~kinh nghiệm
技术~công nghệ
政策~chính sách
资源~nguồn lực
市场环境~môi trường thị trường`);
const ISSUE=bank(`安全问题~vấn đề an toàn
质量问题~vấn đề chất lượng
资金问题~vấn đề nguồn vốn
沟通问题~vấn đề giao tiếp
技术问题~vấn đề kỹ thuật
环境问题~vấn đề môi trường
教育问题~vấn đề giáo dục
管理问题~vấn đề quản lý
就业问题~vấn đề việc làm
数据问题~vấn đề dữ liệu`);
const ABST=bank(`公平~công bằng
安全~an toàn
效率~hiệu suất
质量~chất lượng
创新~đổi mới
合作~hợp tác
诚信~trung thực
透明~minh bạch
稳定~ổn định
可持续发展~phát triển bền vững`);
const PEOPLE=bank(`学生~học sinh
教师~giáo viên
员工~nhân viên
客户~khách hàng
居民~cư dân
消费者~người tiêu dùng
研究人员~nhà nghiên cứu
管理人员~nhân sự quản lý
志愿者~tình nguyện viên
参与者~người tham gia`);
const RESULT=bank(`提高了效率~đã nâng cao hiệu suất
减少了错误~đã giảm sai sót
节省了时间~đã tiết kiệm thời gian
降低了成本~đã giảm chi phí
改善了服务~đã cải thiện dịch vụ
加强了合作~đã tăng cường hợp tác
避免了误解~đã tránh hiểu lầm
保证了质量~đã đảm bảo chất lượng
提高了安全性~đã tăng độ an toàn
控制了风险~đã kiểm soát rủi ro`);
const OBJECTS=bank(`书|桌子上~sách|trên bàn
杯子|厨房里~cốc|trong bếp
衣服|柜子里~quần áo|trong tủ
手机|包里~điện thoại|trong túi
钥匙|门口~chìa khóa|ở cửa
文件|抽屉里~tài liệu|trong ngăn kéo
照片|书里~ảnh|trong sách
眼镜|床头柜上~kính|trên tủ đầu giường
笔|盒子里~bút|trong hộp
礼物|桌子下面~quà|dưới bàn`);
const DONE=bank(`写|报告~viết|báo cáo
做|作业~làm|bài tập
看|电影~xem|phim
读|文章~đọc|bài viết
吃|饭~ăn|cơm
喝|水~uống|nước
洗|衣服~giặt|quần áo
整理|资料~sắp xếp|tài liệu
检查|文件~kiểm tra|văn bản
修改|方案~sửa|phương án`);
const NEG=bank(`去~đi
来~đến
吃~ăn
喝~uống
买~mua
看~xem
听~nghe
说~nói
写~viết
等~chờ`);
const N=bank(`一~một
二~hai
三~ba
四~bốn
五~năm
六~sáu
七~bảy
八~tám
九~chín
十~mười`);
const TIME=bank(`七点~bảy giờ
八点~tám giờ
九点~chín giờ
十点~mười giờ
十一点~mười một giờ
十二点~mười hai giờ
一点~một giờ
两点~hai giờ
三点~ba giờ
四点~bốn giờ`);
const CHANGE=bank(`天气|冷~thời tiết|lạnh
工作|忙~công việc|bận
价格|高~giá|cao
城市|热闹~thành phố|náo nhiệt
生活|方便~cuộc sống|thuận tiện
交通|拥挤~giao thông|đông đúc
房间|干净~căn phòng|sạch sẽ
问题|复杂~vấn đề|phức tạp
情况|严重~tình hình|nghiêm trọng
技术|成熟~công nghệ|trưởng thành`);
const DE=bank(`说汉语|好~nói tiếng Trung|tốt
跑|快~chạy|nhanh
写字|漂亮~viết chữ|đẹp
唱歌|好听~hát|hay
起床|早~dậy|sớm
睡觉|晚~ngủ|muộn
走路|慢~đi bộ|chậm
讲课|清楚~giảng bài|rõ ràng
工作|认真~làm việc|nghiêm túc
回答|准确~trả lời|chính xác`);
const NEED=bank(`认真复习|通过考试~ôn tập nghiêm túc|vượt qua kỳ thi
掌握方法|提高效率~nắm phương pháp|nâng cao hiệu suất
了解情况|作出判断~hiểu tình hình|đưa ra nhận định
准备充分|顺利完成任务~chuẩn bị đầy đủ|hoàn thành nhiệm vụ thuận lợi
遵守规则|保证安全~tuân thủ quy định|đảm bảo an toàn
加强沟通|减少误解~tăng cường trao đổi|giảm hiểu lầm
收集证据|得出可靠结论~thu thập chứng cứ|rút ra kết luận đáng tin cậy
控制成本|实现长期盈利~kiểm soát chi phí|đạt lợi nhuận dài hạn
持续练习|取得进步~luyện tập liên tục|đạt tiến bộ
尊重差异|建立互信~tôn trọng khác biệt|xây dựng lòng tin`);
const INCREASE=bank(`人口|增加~dân số|tăng
需求|扩大~nhu cầu|mở rộng
技术|发展~công nghệ|phát triển
经验|积累~kinh nghiệm|tích lũy
交通|改善~giao thông|cải thiện
教育水平|提高~trình độ giáo dục|nâng cao
市场|变化~thị trường|thay đổi
信息|增多~thông tin|tăng lên
合作|深入~hợp tác|đi vào chiều sâu
制度|完善~thể chế|hoàn thiện`);
// HSK 1: basic sentence construction and common questions.
add(1,"是","S + 是 + danh từ: xác định danh tính hoặc phân loại.","我是{0}。","Tôi là {0}.",A,["Chủ ngữ + 是 + danh từ"]);
add(1,"不","不 đứng trước động từ; phủ định thói quen hoặc ý định.","我不{0}。","Tôi không {0}.",B);
add(1,"吗","Thêm 吗 vào cuối câu kể để hỏi có/không.","你{0}吗？","Bạn có {0} không?",B,["Câu hỏi với 吗"]);
add(1,"很","S + 很 + tính từ; 很 thường dùng trong câu miêu tả, không nhất thiết nhấn mạnh rất.","今天很{0}。","Hôm nay khá {0}.",bank(`冷~lạnh
热~nóng
忙~bận
累~mệt
暖和~ấm áp
凉快~mát mẻ
安静~yên tĩnh
舒服~dễ chịu
开心~vui
热闹~náo nhiệt`),["Chủ ngữ + 很/不 + tính từ"]);
add(1,"有","有 + danh từ biểu thị có hoặc sở hữu.","我有{0}。","Tôi có {0}.",F);
add(1,"没有","没有 phủ định 有; cũng dùng phủ định việc đã xảy ra.","我没有{0}。","Tôi không có {0}.",E);
add(1,"也","也 đứng trước vị ngữ, nghĩa là cũng.","我也{0}。","Tôi cũng {0}.",B);
add(1,"都","都 đứng trước vị ngữ, chỉ tất cả các thành viên.","我们都{0}。","Chúng tôi đều {0}.",B);
add(1,"的","Danh từ/đại từ + 的 + danh từ biểu thị sở hữu hoặc bổ nghĩa.","这是我的{0}。","Đây là {0} của tôi.",E,["Định ngữ + 的 + danh từ"]);
add(1,"这 / 那","这 chỉ vật gần, 那 chỉ vật xa; có thể đi với lượng từ.","{0}是{1}。","{0} là {1}.",F.map(([c,v],i)=>[[i<5?"这":"那",c[0]],[i<5?"Đây":"Kia",v[0]]]));
add(1,"这些 / 那些","这些 và 那些 chỉ nhiều đối tượng gần hoặc xa.","{0}是我的{1}。","Những {1} {0} là của tôi.",E.map(([c,v],i)=>[[i<5?"这些":"那些",c[0]],[i<5?"này":"kia",v[0]]]),["这些"]);
add(1,"谁","谁 hỏi về người, đứng ở vị trí thành phần được hỏi.","谁{0}？","Ai {0}?",B);
add(1,"什么","什么 hỏi về sự vật hoặc nội dung.","你想{0}什么？","Bạn muốn {0} gì?",bank(`吃~ăn
喝~uống
买~mua
看~xem
听~nghe
学~học
写~viết
说~nói
做~làm
读~đọc`));
add(1,"哪儿 / 哪里","哪儿 hoặc 哪里 hỏi địa điểm.","你去哪儿{0}？","Bạn đi đâu để {0}?",B,["哪儿"]);
add(1,"在 + 地点","在 + địa điểm chỉ vị trí.","我在{0}。","Tôi ở {0}.",D,["在 + địa điểm"]);
add(1,"在 + 地点 + 动词","Cụm chỉ nơi chốn đứng trước động từ.","我在{0}等你。","Tôi đợi bạn ở {0}.",D,["在 + địa điểm + động từ"]);
add(1,"地点 + 有","Địa điểm + 有 + danh từ: giới thiệu sự tồn tại.","桌子上有{0}。","Trên bàn có {0}.",bank(`一本书~một quyển sách
一杯茶~một cốc trà
两个苹果~hai quả táo
三张照片~ba tấm ảnh
一支笔~một cây bút
一个手机~một điện thoại
一把钥匙~một chìa khóa
一个包~một cái túi
一台电脑~một máy tính
一副眼镜~một cặp kính`),["Địa điểm + 有 / 没有 + danh từ"]);
add(1,"会","会 + động từ chỉ kỹ năng đã học được.","我会{0}。","Tôi biết {0}.",H,["会 + động từ","会 + động từ (khả năng)"]);
add(1,"能","能 + động từ chỉ khả năng hoặc điều kiện cho phép.","我今天能{0}。","Hôm nay tôi có thể {0}.",B,["能 + động từ"]);
add(1,"想","想 + động từ biểu thị mong muốn.","我想{0}。","Tôi muốn {0}.",B,["想 + động từ"]);
add(1,"请","请 + động từ: lời mời hoặc yêu cầu lịch sự.","请{0}。","Xin mời/hãy {0}.",bank(`坐~ngồi
进来~vào
喝茶~uống trà
等一下~đợi một chút
看这里~nhìn đây
听我说~nghe tôi nói
打开门~mở cửa
关上窗户~đóng cửa sổ
写名字~viết tên
跟我来~đi theo tôi`),["请 + động từ"]);
add(1,"和","和 nối danh từ hoặc cụm danh từ; không dùng như liên từ nối hai câu độc lập.","我和{0}一起吃饭。","Tôi ăn cơm cùng {0}.",bank(`妈妈~mẹ
爸爸~bố
哥哥~anh trai
姐姐~chị gái
弟弟~em trai
妹妹~em gái
朋友~bạn
同学~bạn học
老师~giáo viên
同事~đồng nghiệp`));
add(1,"了 (hoàn thành)","了 sau động từ đánh dấu sự việc hoàn thành trong ngữ cảnh phù hợp.","我买了{0}。","Tôi đã mua {0}.",bank(`一本书~một quyển sách
一件衣服~một chiếc áo
一部手机~một điện thoại
一台电脑~một máy tính
一张桌子~một chiếc bàn
一把椅子~một chiếc ghế
一个杯子~một cái cốc
一辆自行车~một xe đạp
一个书包~một cặp sách
一张票~một vé`),["了","了 sau động từ"]);
add(1,"了 (thay đổi)","了 cuối câu báo hiệu tình huống mới hoặc thay đổi.","{0}{1}了。","{0} đã trở nên {1}.",CHANGE);
add(1,"太…了","太 + tính từ + 了 nhấn mạnh mức độ.","太{0}了！","{0} quá!",C,["太……了"]);
add(1,"呢 (hỏi lại)","呢 sau danh từ/đại từ để hỏi tiếp trong ngữ cảnh.","我很好，{0}呢？","Tôi khỏe, còn {0} thì sao?",bank(`你~bạn
你妈妈~mẹ bạn
你爸爸~bố bạn
你姐姐~chị bạn
你哥哥~anh bạn
你弟弟~em trai bạn
你妹妹~em gái bạn
你朋友~bạn của bạn
你老师~giáo viên của bạn
你同学~bạn cùng lớp của bạn`));
add(1,"呢 (hỏi vị trí)","Danh từ + 呢 trong ngữ cảnh tìm đồ/người có thể hỏi đang ở đâu.","我的{0}呢？","{0} của tôi đâu rồi?",E);
add(1,"吧","吧 cuối câu làm mềm lời đề nghị hoặc gợi ý.","我们{0}吧。","Chúng ta {0} nhé.",B);
add(1,"怎么","怎么 hỏi cách thức thực hiện.","这个字怎么{0}？","Chữ này {0} thế nào?",bank(`读~đọc
写~viết
念~đọc thành tiếng
用~dùng
记~ghi nhớ
认~nhận biết
解释~giải thích
输入~nhập vào máy
翻译~dịch
理解~hiểu`),["怎么 + động từ"]);
add(1,"怎么样","怎么样 hỏi nhận xét hoặc tình trạng.","这个{0}怎么样？","{0} này thế nào?",bank(`地方~nơi
人~người
办法~cách
问题~vấn đề
老师~giáo viên
学校~trường
电影~bộ phim
工作~công việc
房间~phòng
故事~câu chuyện`));
add(1,"多少","多少 hỏi số lượng hoặc giá tiền。","{0}多少钱？","{0} bao nhiêu tiền?",bank(`这本书~Quyển sách này
这部手机~Điện thoại này
这个杯子~Cái cốc này
这台电脑~Máy tính này
这件衣服~Chiếc áo này
这辆自行车~Chiếc xe đạp này
这张桌子~Chiếc bàn này
这把椅子~Chiếc ghế này
这张照片~Tấm ảnh này
这个包~Cái túi này`));
add(1,"几 + 量词","几 + lượng từ hỏi số lượng thường không lớn.","你有几{0}？","Bạn có mấy {0}?",bank(`本书~quyển sách
个苹果~quả táo
张照片~tấm ảnh
支笔~cây bút
件衣服~chiếc áo
辆车~chiếc xe
把椅子~chiếc ghế
只猫~con mèo
杯茶~cốc trà
个朋友~người bạn`),["几 + lượng từ + danh từ"]);
add(1,"数词 + 量词 + 名词","Số từ + lượng từ + danh từ; chọn lượng từ theo danh từ.","我看见了{0}。","Tôi nhìn thấy {0}.",F,["个 / 口"]);
add(1,"时间 + 动词","Thời gian thường đứng trước động từ hoặc trước chủ ngữ.","我{0}去学校。","Tôi đi học vào {0}.",T,["Thời gian làm trạng ngữ"]);
add(1,"几点","几点 hỏi giờ; số + 点 biểu thị giờ.","我{0}起床。","Tôi thức dậy lúc {0}.",TIME,["Giờ + 点 + phút + 分"]);
add(1,"去 + 地点 + 动词","Câu liên động: đi đến một nơi để thực hiện hành động.","我去{0}等你。","Tôi đến {0} để đợi bạn.",D.map(([c,v])=>c[0]==="家"?[["你家"],["nhà bạn"]]:[c,v]),["去 + địa điểm + động từ"]);
add(1,"在…呢 (đang)","在 + động từ + 呢 biểu thị hành động đang diễn ra.","我在{0}呢。","Tôi đang {0} đây.",B,["在 + động từ + 呢"]);
add(1,"时间 + 前","Mốc thời gian + 前: trước mốc đó.","请在{0}前到学校。","Hãy đến trường trước {0}.",TIME,["Thời gian + 前"]);
add(1,"时间 + 后","Mốc thời gian + 后: sau mốc đó.","我{0}后有空。","Tôi rảnh sau {0}.",TIME,["Thời gian + 后"]);
// HSK 2.
add(2,"比","A + 比 + B + tính từ: so sánh hơn.","{0}比{1}{2}。","{0} {2} hơn {1}.",K,["A 比 B + tính từ"]);
add(2,"没有…那么…","A 没有 B 那么 + tính từ: A không đạt mức như B.","{0}没有{1}那么{2}。","{0} không {2} bằng {1}.",K);
add(2,"最","最 + tính từ chỉ mức độ cao nhất trong phạm vi xác định.","在这几本书中，这本书最{0}。","Trong số những quyển sách này, quyển này {0} nhất.",bank(`贵~đắt
便宜~rẻ
厚~dày
薄~mỏng
有趣~thú vị
难~khó
简单~đơn giản
新~mới
实用~thiết thực
好看~đẹp`),["最 + tính từ"]);
add(2,"比较","比较 + tính từ chỉ mức độ tương đối.","这家店的东西比较{0}。","Đồ ở cửa hàng này tương đối {0}.",bank(`贵~đắt
便宜~rẻ
新~mới
多~nhiều
少~ít
好~tốt
实用~thiết thực
漂亮~đẹp
简单~đơn giản
特别~đặc biệt`),["比较 + tính từ"]);
add(2,"非常","非常 + tính từ nhấn mạnh mức độ cao.","这个地方非常{0}。","Nơi này rất {0}.",bank(`安静~yên tĩnh
热闹~náo nhiệt
漂亮~đẹp
干净~sạch sẽ
安全~an toàn
方便~thuận tiện
舒服~dễ chịu
有名~nổi tiếng
拥挤~đông đúc
特别~đặc biệt`));
add(2,"有点儿","有点儿 + tính từ, thường diễn tả điều không như mong muốn.","我觉得有点儿{0}。","Tôi thấy hơi {0}.",bank(`冷~lạnh
热~nóng
累~mệt
忙~bận
饿~đói
渴~khát
困~buồn ngủ
紧张~căng thẳng
难受~khó chịu
着急~sốt ruột`));
add(2,"每天","每天 đặt trước vị ngữ, diễn tả tần suất mỗi ngày.","我每天{0}。","Tôi {0} mỗi ngày.",B,["每天 + thời gian + động từ"]);
add(2,"正在","正在 + động từ biểu thị hành động đang diễn ra.","他正在{0}。","Anh ấy đang {0}.",B,["正在 + động từ"]);
add(2,"已经…了","已经…了 diễn tả việc đã xảy ra hoặc trạng thái đã hình thành.","我已经{0}了。","Tôi đã {0} rồi.",B);
add(2,"还没","还没 + động từ: chưa thực hiện tính đến hiện tại.","我还没{0}。","Tôi vẫn chưa {0}.",B,["还没 + động từ"]);
add(2,"过","Động từ + 过 chỉ trải nghiệm đã từng có.","我去过{0}。","Tôi từng đến {0}.",D.map(([c,v])=>c[0]==="家"?[["朋友家"],["nhà bạn"]]:[c,v]),["động từ + 过 diễn tả trải nghiệm"]);
add(2,"再","再 + động từ: làm lại hoặc tiếp tục trong tương lai.","明天再{0}。","Ngày mai sẽ {0} tiếp.",B);
add(2,"又","又 + động từ thường chỉ hành động lặp lại đã xảy ra.","他今天又{0}了。","Hôm nay anh ấy lại {0}.",B);
add(2,"一下","Động từ + 一下: làm trong chốc lát hoặc làm nhẹ lời yêu cầu.","请{0}一下。","Xin {0} một chút.",bank(`等~đợi
看~xem
听~nghe
想~nghĩ
试~thử
停~dừng
休息~nghỉ
检查~kiểm tra
介绍~giới thiệu
考虑~cân nhắc`),["động từ + 一下"]);
add(2,"动词 + 动词","Lặp động từ đơn âm biểu thị thử làm hoặc hành động ngắn.","你可以{0}{0}。","Bạn có thể {0} thử một chút.",bank(`看~xem
听~nghe
想~nghĩ
试~thử
问~hỏi
读~đọc
写~viết
找~tìm
说~nói
练~luyện`));
add(2,"离","A 离 B + tính từ: nói về khoảng cách.","{0}离{1}不远。","{0} không xa {1}.",P,["A 离 B + tính từ"]);
add(2,"从…到…","从…到… chỉ điểm bắt đầu và kết thúc.","从{0}到{1}要十分钟。","Từ {0} đến {1} mất mười phút.",P);
add(2,"给","给 + người nhận + động từ: thực hiện việc gì cho người đó.","我给{0}打电话。","Tôi gọi điện cho {0}.",bank(`妈妈~mẹ
爸爸~bố
姐姐~chị gái
哥哥~anh trai
老师~giáo viên
朋友~bạn
同学~bạn học
同事~đồng nghiệp
医生~bác sĩ
经理~quản lý`),["给 + người + giới thiệu"]);
add(2,"准备","准备 + động từ: chuẩn bị hoặc dự định làm việc gì.","我准备{0}。","Tôi dự định {0}.",B,["准备 + động từ"]);
add(2,"因为…所以…","因为 nêu nguyên nhân, 所以 nêu kết quả.","因为{0}，所以{1}。","Vì {0}, nên {1}.",CAUSE);
add(2,"要","要 + động từ có thể biểu thị dự định hoặc nhu cầu.","我明天要{0}。","Ngày mai tôi sẽ {0}.",B);
add(2,"可以","可以 + động từ biểu thị được phép hoặc có thể.","这里可以{0}吗？","Ở đây có thể {0} không?",B);
add(2,"应该","应该 + động từ biểu thị điều nên làm.","你应该{0}。","Bạn nên {0}.",bank(`休息~nghỉ ngơi
学习~học tập
多喝水~uống nhiều nước
早点睡觉~ngủ sớm
认真听课~nghe giảng nghiêm túc
按时吃饭~ăn đúng giờ
注意安全~chú ý an toàn
问老师~hỏi giáo viên
先复习~ôn tập trước
做运动~tập thể dục`));
add(2,"别","别 + động từ là lời khuyên hoặc yêu cầu đừng làm.","别{0}。","Đừng {0}.",bank(`着急~sốt ruột
说话~nói chuyện
迟到~đến muộn
担心~lo lắng
忘记~quên
走开~đi khỏi
哭~khóc
笑~cười
生气~tức giận
乱动~cử động lung tung`));
add(2,"就要…了","就要…了 diễn tả việc sắp xảy ra.","我们就要{0}了。","Chúng tôi sắp {0} rồi.",bank(`出发~xuất phát
上课~vào lớp
下课~tan học
吃饭~ăn cơm
回家~về nhà
考试~thi
开会~họp
放假~nghỉ lễ
毕业~tốt nghiệp
到站~đến ga`));
add(2,"动词 + 到","到 làm bổ ngữ kết quả, biểu thị đạt được mục tiêu.","我找到了{0}。","Tôi đã tìm thấy {0}.",E,["động từ + 到 biểu thị kết quả"]);
add(2,"还是 (hỏi lựa chọn)","还是 nối các lựa chọn trong câu hỏi.","你想{0}还是{1}？","Bạn muốn {0} hay {1}?",ACTION);
add(2,"或者","或者 nối lựa chọn trong câu kể.","周末我想{0}或者{1}。","Cuối tuần tôi muốn {0} hoặc {1}.",SIM);
add(2,"在 + 方位","Danh từ địa điểm + từ phương vị xác định vị trí.","学校在{0}的旁边。","Trường học ở cạnh {0}.",bank(`医院~bệnh viện
银行~ngân hàng
公园~công viên
超市~siêu thị
车站~nhà ga
图书馆~thư viện
书店~hiệu sách
饭店~nhà hàng
电影院~rạp phim
邮局~bưu điện`),["在 + địa điểm + phương vị"]);
add(2,"得 (bổ ngữ mức độ)","Động từ + 得 + tính từ: miêu tả cách thực hiện. Động từ có tân ngữ thường lặp lại động từ.","他{0}{1}得很{2}。","Anh ấy {3} rất {4}.",bank(`说汉语|说|好~nói tiếng Trung|nói|tốt|nói tiếng Trung|tốt
写字|写|快~viết chữ|viết|nhanh|viết chữ|nhanh
唱歌|唱|好听~hát|hát|hay|hát|hay
讲课|讲|清楚~giảng bài|giảng|rõ|giảng bài|rõ
做饭|做|好~nấu ăn|nấu|tốt|nấu ăn|giỏi
打字|打|快~gõ chữ|gõ|nhanh|gõ chữ|nhanh
跳舞|跳|好~nhảy|nhảy|tốt|nhảy|giỏi
开车|开|稳~lái xe|lái|vững|lái xe|vững
画画|画|漂亮~vẽ|vẽ|đẹp|vẽ|đẹp
读书|读|认真~đọc sách|đọc|nghiêm túc|đọc sách|nghiêm túc`));
// HSK 3.
add(3,"如果…就…","如果 nêu điều kiện, 就 nêu kết quả tương ứng.","如果{0}，{1}。","Nếu {0}, thì {1}.",COND);
add(3,"先…再…","先…再… sắp xếp thứ tự hai hành động.","我先{0}，再{1}。","Tôi {0} trước, rồi {1}.",ACTION);
add(3,"一边…一边…","Hai hành động diễn ra đồng thời.","我一边{0}，一边{1}。","Tôi vừa {0} vừa {1}.",SIM);
add(3,"越来越…","越来越 + tính từ diễn tả mức độ thay đổi dần.","{0}越来越{1}。","{0} ngày càng {1}.",CHANGE,["越来越 + tính từ"]);
add(3,"一…就…","Biểu thị kết quả xảy ra ngay khi điều kiện hoặc hành động trước xuất hiện.","我一{0}，就开始{1}。","Tôi vừa {0} là bắt đầu {1}.",bank(`到家|做饭~về đến nhà|nấu ăn
到学校|学习~đến trường|học
起床|刷牙~thức dậy|đánh răng
吃完饭|复习~ăn xong|ôn tập
打开电脑|工作~mở máy tính|làm việc
拿到资料|整理~nhận tài liệu|sắp xếp
下课|写作业~tan học|làm bài tập
进办公室|检查邮件~vào văn phòng|kiểm tra email
听到音乐|唱歌~nghe thấy nhạc|hát
收到通知|准备材料~nhận thông báo|chuẩn bị hồ sơ`));
add(3,"虽然…但是…","虽然 nêu tình huống nhượng bộ, 但是 giới thiệu ý tương phản.","虽然{0}，但是{1}。","Mặc dù {0}, nhưng {1}.",CONCESS);
add(3,"把 + 宾语 + 动词 + 地点","把 đưa đối tượng xác định lên trước động từ để nhấn mạnh cách xử lý hoặc kết quả.","请把{0}放在{1}。","Hãy đặt {0} ở {1}.",OBJECTS,["把 + tân ngữ + động từ + nơi chốn"]);
add(3,"被","被 giới thiệu tác nhân trong câu bị động.","我的{0}被别人拿走了。","{0} của tôi bị người khác lấy đi.",E);
add(3,"着","Động từ + 着 biểu thị trạng thái đang duy trì.","{1}放着{0}。","Ở {1} có đặt {0}.",OBJECTS,["Vị trí + động từ + 着 + danh từ"]);
add(3,"动词 + 完","完 làm bổ ngữ kết quả, chỉ hoàn thành hành động.","我{0}完{1}了。","Tôi đã {0} xong {1}.",DONE);
add(3,"动词 + 好","好 biểu thị hành động được thực hiện xong hoặc đạt trạng thái sẵn sàng.","我已经{0}好{1}了。","Tôi đã {0} xong {1} rồi.",bank(`写|报告~viết|báo cáo
做|饭~nấu|cơm
准备|材料~chuẩn bị|hồ sơ
洗|衣服~giặt|quần áo
整理|资料~sắp xếp|tài liệu
修|电脑~sửa|máy tính
收拾|房间~dọn|phòng
订|机票~đặt|vé máy bay
买|车票~mua|vé xe
画|图~vẽ|hình`),["Động từ + 好"]);
add(3,"动词 + 懂","懂 làm bổ ngữ kết quả, chỉ hiểu được nội dung.","这篇文章我看懂了，{0}我也看懂了。","Tôi đã đọc hiểu bài này, và cũng hiểu {0}.",bank(`这封信~bức thư này
这个故事~câu chuyện này
那篇报道~bản tin kia
这段对话~đoạn hội thoại này
这份说明~bản hướng dẫn này
这份报告~báo cáo này
那段文字~đoạn văn kia
这个例子~ví dụ này
这条消息~tin này
这个问题的说明~phần giải thích vấn đề này`));
add(3,"动词 + 来/去","来 hướng về người nói, 去 hướng ra xa.","请把{0}拿{1}。","Hãy mang {0} {1}.",E.map(([c,v],i)=>[[c[0],i<5?"过来":"过去"],[v[0],i<5?"lại đây":"qua đó"]]),["Động từ + 来/去"]);
add(3,"动词 + 得/不 + 到","Bổ ngữ khả năng biểu thị có thể hoặc không thể đạt kết quả.","我找{1}到{0}。","Tôi {1} tìm thấy {0}.",E.map(([c,v],i)=>[[c[0],i<5?"不":"得"],[v[0],i<5?"không":"có thể"]]));
add(3,"动词 + 了 + 时量","Động từ + 了 + khoảng thời gian: hành động đã kéo dài bao lâu.","我学了{0}汉语。","Tôi đã học tiếng Trung trong {0}.",bank(`一天~một ngày
两天~hai ngày
三天~ba ngày
一个星期~một tuần
两个星期~hai tuần
一个月~một tháng
两个月~hai tháng
半年~nửa năm
一年~một năm
两年~hai năm`),["động từ + 了 + thời lượng"]);
add(3,"是…的 (nhấn mạnh)","是…的 nhấn mạnh thời gian, nơi chốn hoặc cách thức của sự việc đã xảy ra.","我是{0}来的。","Tôi đến vào {0}.",bank(`昨天~hôm qua
前天~hôm kia
今天早上~sáng nay
昨天晚上~tối qua
上星期一~thứ Hai tuần trước
上个月~tháng trước
去年~năm ngoái
前年~năm kia
早上八点~tám giờ sáng
下午三点~ba giờ chiều`),["是…的 nhấn mạnh cách thức"]);
add(3,"对…感兴趣","对 + đối tượng + 感兴趣: có hứng thú với.","我对{0}感兴趣。","Tôi hứng thú với {0}.",bank(`音乐~âm nhạc
历史~lịch sử
汉语~tiếng Trung
文学~văn học
科技~khoa học công nghệ
体育~thể thao
摄影~nhiếp ảnh
数学~toán học
艺术~nghệ thuật
经济~kinh tế`));
add(3,"跟…一样","跟…一样 biểu thị giống nhau.","{0}跟{1}一样{2}。","{0} {2} giống như {1}.",K);
add(3,"除了…还…","Ngoài đối tượng/hành động đầu, còn có thêm điều khác.","除了{0}，我还喜欢{1}。","Ngoài {0}, tôi còn thích {1}.",SIM);
add(3,"一…也/都不/没…","Số lượng tối thiểu + 也/都 + phủ định: không một chút/đơn vị nào.","我一个{0}也没有。","Tôi không có một {0} nào.",bank(`苹果~quả táo
朋友~người bạn
杯子~cái cốc
问题~câu hỏi
机会~cơ hội
办法~cách
包~cái túi
号码~số
座位~chỗ ngồi
理由~lý do`),["一 + lượng từ + danh từ + 也/都 + 不/没"]);
add(3,"只要…就…","只要 nêu điều kiện đủ; 就 nêu kết quả.","只要{0}，就有机会{1}。","Chỉ cần {0}, sẽ có cơ hội {1}.",NEED);
add(3,"为了","为了 + mục đích: nêu mục tiêu của hành động.","为了{0}，我们需要制定计划。","Để {0}, chúng tôi cần lập kế hoạch.",PURPOSE);
add(3,"对…有影响","对 + đối tượng + 有影响: có ảnh hưởng tới.","{0}对生活有影响。","{0} có ảnh hưởng đến cuộc sống.",FACTOR);
add(3,"记得","记得 + động từ: nhớ thực hiện việc gì.","记得{0}。","Nhớ {0} nhé.",B,["记得 + động từ"]);
add(3,"跟 + 人 + 动词","跟 + người + động từ: cùng hoặc với ai.","我跟{0}一起学习。","Tôi học cùng {0}.",PEOPLE,["跟 + người + động từ"]);
add(3,"动词 + 了 + 就 + 动词","Việc thứ hai diễn ra sau khi việc đầu hoàn thành.","我{0}就{1}。","Tôi {0} xong thì {1}.",bank(`吃了饭|去上课~ăn cơm|đi học
洗了手|吃饭~rửa tay|ăn cơm
买了菜|回家做饭~mua rau|về nhà nấu ăn
下了课|去图书馆~tan học|đến thư viện
交了作业|去休息~nộp bài tập|đi nghỉ
拿了钥匙|出门~lấy chìa khóa|ra ngoài
买了票|进站~mua vé|vào ga
看了医生|回家休息~khám bác sĩ|về nhà nghỉ
收到了通知|开始准备~nhận thông báo|bắt đầu chuẩn bị
签了合同|开始工作~ký hợp đồng|bắt đầu làm việc`),["Động từ 1 + 了 + 就 + động từ 2"]);
add(3,"动词 + 出","出 biểu thị kết quả nhận ra, tìm ra hoặc tạo ra.","他想出了一个{0}的办法。","Anh ấy nghĩ ra một cách để {0}.",PURPOSE,["động từ + 出 chỉ kết quả"]);
add(3,"把…带到…","把…带到… đưa vật đến một địa điểm.","请把{0}带到{1}。","Hãy mang {0} đến {1}.",bank(`书|学校~sách|trường học
文件|办公室~tài liệu|văn phòng
照片|教室~ảnh|phòng học
电脑|会议室~máy tính|phòng họp
礼物|朋友家~quà|nhà bạn
衣服|酒店~quần áo|khách sạn
材料|实验室~vật liệu|phòng thí nghiệm
行李|车站~hành lý|nhà ga
药|医院~thuốc|bệnh viện
水|操场~nước|sân vận động`),["把…带到…来"]);
add(3,"动词 + 得很…","得 sau động từ giới thiệu bổ ngữ mức độ.","他{0}得很{1}。","Anh ấy {0} rất {1}.",bank(`工作|认真~làm việc|nghiêm túc
写报告写|仔细~viết báo cáo|cẩn thận
做作业做|认真~làm bài tập|nghiêm túc
材料准备|充分~chuẩn bị hồ sơ|đầy đủ
整理资料整理|细致~sắp xếp tài liệu|tỉ mỉ
安排活动安排|周到~sắp xếp hoạt động|chu đáo
方案设计|好~thiết kế phương án|tốt
检查设备检查|仔细~kiểm tra thiết bị|cẩn thận
房间打扫|干净~dọn phòng|sạch
数据记录|准确~ghi dữ liệu|chính xác`));
// HSK 4.
add(4,"不仅…而且…","Hai vế tăng tiến, bổ sung đặc điểm hoặc lợi ích.","这个方案不仅{0}，而且{1}。","Phương án này không chỉ {0} mà còn {1}.",BOTH);
add(4,"既…又…","既…又… nối hai đặc điểm cùng tồn tại.","这个方案既{0}又{1}。","Phương án này vừa {0} vừa {1}.",BOTH);
add(4,"无论…都…","无论 nêu các khả năng, 都 nêu kết quả không thay đổi.","无论{0}如何变化，我们都要认真分析。","Dù {0} thay đổi thế nào, chúng ta đều phải phân tích nghiêm túc.",FACTOR);
add(4,"即使…也…","Nhượng bộ giả định: ngay cả khi có trở ngại, kết quả vẫn giữ nguyên.","即使{0}，{1}。","Ngay cả khi {0}, {1}.",CONCESS.map(([c,v])=>[[c[0],c[1].replace("仍然","也")],v]));
add(4,"只有…才…","只有 nêu điều kiện cần, 才 nêu kết quả mới có thể đạt.","只有{0}，才有可能{1}。","Chỉ khi {0} mới có khả năng {1}.",NEED);
add(4,"只要…就…","Điều kiện đủ, không có nghĩa mọi điều kiện cần khác đều không quan trọng.","只要{0}，就有希望{1}。","Chỉ cần {0}, sẽ có hy vọng {1}.",NEED);
add(4,"与其…不如…","So sánh hai phương án và ưu tiên phương án sau.","与其{0}，不如{1}。","Thay vì {0}, thà {1} hơn.",bank(`一直抱怨|想办法解决~than phiền mãi|tìm cách giải quyết
盲目猜测|先查资料~đoán mò|tra tài liệu trước
一个人着急|找人商量~một mình sốt ruột|tìm người bàn bạc
浪费时间|认真复习~lãng phí thời gian|ôn tập nghiêm túc
重复犯错|总结经验~lặp lại lỗi|rút kinh nghiệm
等待机会|主动行动~chờ cơ hội|chủ động hành động
追求速度|保证质量~chạy theo tốc độ|đảm bảo chất lượng
逃避问题|面对现实~né vấn đề|đối mặt thực tế
随便决定|仔细考虑~quyết định tùy tiện|cân nhắc kỹ
争论不休|寻找共识~tranh luận không ngừng|tìm đồng thuận`));
add(4,"按照","按照 + căn cứ, rồi thực hiện hành động.","请按照{0}进行调整。","Hãy điều chỉnh theo {0}.",bank(`规定~quy định
要求~yêu cầu
指示~chỉ dẫn
计划~kế hoạch
合同约定~thỏa thuận hợp đồng
操作流程~quy trình thao tác
时间安排~lịch trình
技术标准~tiêu chuẩn kỹ thuật
工作程序~trình tự công việc
修改意见~ý kiến chỉnh sửa`),["按照 + căn cứ + hành động"]);
add(4,"根据","根据 + căn cứ: dựa trên dữ liệu hoặc thông tin để nhận định.","我们根据{0}作出判断。","Chúng tôi đưa ra nhận định dựa trên {0}.",OBJ);
add(4,"对…来说","Đối với ai đó hoặc một nhóm người.","对{0}来说，时间很重要。","Đối với {0}, thời gian rất quan trọng.",PEOPLE);
add(4,"通过","通过 + phương thức để đạt mục tiêu.","我们通过{0}积累经验。","Chúng tôi tích lũy kinh nghiệm thông qua {0}.",PROCESS,["通过…"]);
add(4,"为了…","为了 nêu mục đích, thường đứng trước hành động.","为了{0}，我们改进了工作方法。","Để {0}, chúng tôi đã cải tiến phương pháp làm việc.",PURPOSE);
add(4,"让","让 + người + động từ: cho phép hoặc khiến ai làm gì.","这项活动让{0}有机会交流。","Hoạt động này giúp {0} có cơ hội trao đổi.",PEOPLE,["让 + người + động từ"]);
add(4,"使","使 + đối tượng + kết quả, thường dùng trong văn viết.","这项措施使我们能够{0}。","Biện pháp này giúp chúng tôi có thể {0}.",PURPOSE,["使 + đối tượng + kết quả"]);
add(4,"随着","随着 + sự thay đổi, nêu tình huống đi kèm.","随着{0}的{1}，原来的计划需要调整。","Cùng với việc {0} {1}, kế hoạch ban đầu cần điều chỉnh.",INCREASE,["随着…"]);
add(4,"不一定","Không nhất định/không chắc chắn; phủ định tính tất yếu.","这个方法不一定能{0}。","Phương pháp này chưa chắc có thể {0}.",PURPOSE);
add(4,"反而","Phản lại điều thường kỳ vọng.","这种做法不仅没有解决{0}，反而使情况更复杂。","Cách làm này không những không giải quyết {0}, trái lại còn khiến tình hình phức tạp hơn.",ISSUE);
add(4,"尽管…还是…","尽管 nêu sự thật bất lợi, 还是 nêu hành động vẫn tiếp tục.","尽管{0}，{1}。","Dù {0}, {1}.",CONCESS.map(([c,v])=>[[c[0],c[1].replace("仍然","还是")],v]));
add(4,"从…中…","从…中… chỉ nguồn thu nhận thông tin, kinh nghiệm.","我们从{0}中学到了很多。","Chúng tôi học được nhiều điều từ {0}.",PROCESS);
add(4,"给…留下…印象","给 + người + 留下 + ấn tượng.","这次活动给{0}留下了深刻的印象。","Hoạt động lần này để lại ấn tượng sâu sắc cho {0}.",PEOPLE);
add(4,"一方面…另一方面…","Trình bày hai phương diện của cùng một vấn đề.","一方面要重视{0}，另一方面也要考虑成本。","Một mặt phải coi trọng {0}, mặt khác cũng phải cân nhắc chi phí.",ABST);
add(4,"既然…就…","既然 nêu căn cứ đã được thừa nhận, 就 nêu hành động hợp lý.","既然已经发现了{0}，就应该尽快处理。","Đã phát hiện {0} thì nên xử lý sớm.",ISSUE);
add(4,"不得不","不得不 + động từ: buộc phải làm điều gì.","由于时间有限，我们不得不推迟{0}。","Vì thời gian hạn chế, chúng tôi buộc phải hoãn {0}.",bank(`会议~cuộc họp
旅行~chuyến du lịch
比赛~trận đấu
课程~khóa học
活动~hoạt động
培训~buổi đào tạo
实验~thí nghiệm
调查~khảo sát
讨论~thảo luận
发布会~buổi công bố`));
add(4,"来得及 / 来不及","来得及 biểu thị còn kịp thời gian làm việc gì; 来不及 biểu thị không kịp.","现在{1}{0}。","Bây giờ {1} {0}.",B.map(([c,v],i)=>[[c[0],i<5?"还来得及":"来不及"],[v[0],i<5?"vẫn còn kịp":"không kịp"]]));
add(4,"值得","值得 + động từ: đáng để thực hiện.","这个问题值得{0}。","Vấn đề này đáng được {0}.",bank(`研究~nghiên cứu
讨论~thảo luận
思考~suy ngẫm
分析~phân tích
关注~quan tâm
重视~coi trọng
了解~tìm hiểu
调查~khảo sát
考虑~cân nhắc
进一步探讨~tìm hiểu sâu hơn`));
add(4,"甚至","甚至 đưa ra trường hợp mạnh hơn hoặc ngoài dự kiến.","这个问题甚至影响到了{0}。","Vấn đề này thậm chí ảnh hưởng đến {0}.",PEOPLE);
add(4,"另外","另外 bổ sung một nội dung khác, nghĩa là ngoài ra.","另外，我们还需要关注{0}。","Ngoài ra, chúng tôi còn cần quan tâm đến {0}.",ISSUE);
add(4,"否则","否则 nêu hậu quả nếu không thực hiện điều kiện trước đó.","必须重视{0}，否则可能出现新的困难。","Phải coi trọng {0}, nếu không có thể phát sinh khó khăn mới.",ISSUE);
add(4,"无论如何","无论如何 biểu thị quyết tâm hoặc kết quả không phụ thuộc hoàn cảnh.","无论如何，我们都不能忽视{0}。","Dù thế nào, chúng ta cũng không thể xem nhẹ {0}.",ISSUE);
add(4,"尽量","尽量 + động từ: cố gắng hết mức có thể.","我们会尽量{0}。","Chúng tôi sẽ cố gắng {0}.",PURPOSE);
add(4,"及时","及时 + động từ: thực hiện kịp thời.","发现{0}后，要及时处理。","Sau khi phát hiện {0}, cần xử lý kịp thời.",ISSUE);
// HSK 5.
add(5,"往往","往往 diễn tả khuynh hướng thường xảy ra theo kinh nghiệm, không phải tất yếu.","{0}往往会影响决策。","{0} thường ảnh hưởng đến quyết định.",FACTOR);
add(5,"据说","据说 dẫn lại thông tin chưa được người nói trực tiếp xác minh.","据说这项措施可以{0}。","Nghe nói biện pháp này có thể {0}.",PURPOSE);
add(5,"逐渐","逐渐 chỉ quá trình thay đổi từng bước.","{0}正在逐渐改善。","{0} đang dần được cải thiện.",bank(`生活条件~điều kiện sống
交通状况~tình trạng giao thông
服务质量~chất lượng dịch vụ
学习环境~môi trường học tập
工作条件~điều kiện làm việc
管理水平~trình độ quản lý
就业状况~tình trạng việc làm
医疗条件~điều kiện y tế
空气质量~chất lượng không khí
合作关系~quan hệ hợp tác`));
add(5,"未必","未必 phủ định sự chắc chắn của một nhận định.","这个方案未必能{0}。","Phương án này chưa chắc có thể {0}.",PURPOSE);
add(5,"并非…而是…","Phủ định nhận định đầu và xác định nhận định đúng ở vế sau.","我们的重点并非{0}，而是{1}。","Trọng tâm của chúng tôi không phải {0}, mà là {1}.",bank(`追求速度|保证质量~chạy theo tốc độ|đảm bảo chất lượng
增加数量|提高效率~tăng số lượng|nâng cao hiệu suất
扩大规模|控制风险~mở rộng quy mô|kiểm soát rủi ro
模仿别人|解决实际问题~bắt chước người khác|giải quyết vấn đề thực tế
争论输赢|寻找共识~tranh thắng thua|tìm đồng thuận
节省一切费用|合理分配资源~tiết kiệm mọi khoản chi|phân bổ nguồn lực hợp lý
短期收益|长期发展~lợi ích ngắn hạn|phát triển dài hạn
表面形式|实际效果~hình thức bề ngoài|hiệu quả thực tế
个人利益|团队利益~lợi ích cá nhân|lợi ích nhóm
简单重复|持续改进~lặp lại đơn giản|cải tiến liên tục`));
add(5,"表面上…实际上…","Đối chiếu hiện tượng bề ngoài với bản chất thực tế.","这个方案表面上很简单，实际上还涉及{0}。","Phương án này bề ngoài rất đơn giản, thực tế còn liên quan đến {0}.",ISSUE);
add(5,"一旦…就…","Một khi điều kiện xảy ra, hệ quả thường theo sau.","一旦发现{0}，就应该立即报告。","Một khi phát hiện {0}, cần báo cáo ngay.",ISSUE);
add(5,"有助于","有助于 + động từ hoặc mục tiêu: có ích cho việc đạt mục tiêu.","这项措施有助于{0}。","Biện pháp này góp phần {0}.",PURPOSE,["有助于…"]);
add(5,"有利于","有利于 + đối tượng/mục tiêu: có lợi cho.","这种做法有利于{0}。","Cách làm này có lợi cho việc {0}.",PURPOSE,["有利于…"]);
add(5,"以…为中心","以…为中心 chỉ trọng tâm của hoạt động.","我们的工作应以{0}为中心。","Công việc của chúng tôi nên lấy {0} làm trọng tâm.",ABST);
add(5,"借助","借助 + công cụ hoặc nguồn hỗ trợ để thực hiện việc gì.","我们可以借助{0}了解实际情况。","Chúng tôi có thể nhờ đến {0} để hiểu tình hình thực tế.",bank(`调查问卷~bảng khảo sát
统计数据~dữ liệu thống kê
网络平台~nền tảng trực tuyến
地图~bản đồ
相关资料~tài liệu liên quan
分析工具~công cụ phân tích
实地访谈~phỏng vấn thực địa
监测设备~thiết bị giám sát
专家的帮助~sự hỗ trợ của chuyên gia
历史记录~hồ sơ lịch sử`),["借助…"]);
add(5,"从…的角度来看","Nêu góc độ xem xét một vấn đề.","从{0}的角度来看，这个方案还有改进空间。","Xét từ góc độ {0}, phương án này vẫn còn chỗ để cải thiện.",ABST,["从…的视角"]);
add(5,"并不意味着","Phủ định suy luận rằng A tất yếu dẫn tới B.","增加投入并不意味着一定能{0}。","Tăng đầu tư không có nghĩa chắc chắn có thể {0}.",PURPOSE,["并不意味着…"]);
add(5,"并不等于","Phủ định việc đồng nhất hai khái niệm.","制定计划并不等于已经解决了{0}。","Lập kế hoạch không đồng nghĩa đã giải quyết {0}.",ISSUE);
add(5,"不能只…还要…","Không thể chỉ xét một khía cạnh mà còn phải xét khía cạnh khác.","不能只考虑成本，还要重视{0}。","Không thể chỉ cân nhắc chi phí, mà còn phải coi trọng {0}.",ABST);
add(5,"不仅…还…","Nêu thêm một tác động hoặc lợi ích.","这项措施不仅节省了时间，还{0}。","Biện pháp này không chỉ tiết kiệm thời gian mà còn {0}.",RESULT.filter((_,i)=>i!==2).concat(bank(`改善了沟通~đã cải thiện giao tiếp`)));
add(5,"除了…还…","Bổ sung yếu tố ngoài yếu tố đã nêu.","除了成本，我们还要考虑{0}。","Ngoài chi phí, chúng tôi còn phải cân nhắc {0}.",ABST);
add(5,"采取…措施","采取 + biện pháp, thường dùng trong văn viết.","为了解决{0}，必须采取有效措施。","Để giải quyết {0}, cần thực hiện biện pháp hiệu quả.",ISSUE);
add(5,"起到…作用","起到 + tác dụng: nhấn mạnh vai trò hoặc hiệu quả.","这项制度在{0}方面起到了积极作用。","Cơ chế này đã có tác dụng tích cực trong việc {0}.",PURPOSE);
add(5,"从…做起","Bắt đầu từ một hành động nhỏ hoặc cơ sở.","要{0}，就应该从日常工作做起。","Muốn {0}, nên bắt đầu từ công việc hằng ngày.",PURPOSE);
add(5,"通过…来…","通过 nêu phương tiện, 来 giới thiệu mục đích.","我们通过改进流程来{0}。","Chúng tôi cải tiến quy trình nhằm {0}.",PURPOSE);
add(5,"在…条件下","Nêu điều kiện hoặc hoàn cảnh mà hành động diễn ra.","在资源有限的条件下，仍然要努力{0}。","Trong điều kiện nguồn lực hạn chế, vẫn cần cố gắng {0}.",PURPOSE);
add(5,"从…中获得…","从…中获得… biểu thị nhận được điều gì từ một quá trình.","我们从{0}中获得了宝贵经验。","Chúng tôi thu được kinh nghiệm quý báu từ {0}.",PROCESS);
add(5,"毕竟","毕竟 nêu căn cứ cần được xét đến khi đánh giá.","不要急于下结论，毕竟我们还不了解{0}。","Đừng vội kết luận, vì suy cho cùng chúng ta vẫn chưa hiểu {0}.",ISSUE);
add(5,"难免","难免 biểu thị khó tránh khỏi.","在{0}过程中，难免会遇到困难。","Trong quá trình {0}, khó tránh gặp khó khăn.",PROCESS);
add(5,"可见","可见 giới thiệu kết luận rút ra từ căn cứ trước đó.","多次调查都提到了{0}，可见这个问题值得关注。","Nhiều cuộc khảo sát đều đề cập {0}, có thể thấy vấn đề này đáng quan tâm.",ISSUE);
add(5,"从而","从而 nối hành động trước với hệ quả.","我们优化了工作流程，从而{0}。","Chúng tôi tối ưu hóa quy trình làm việc, nhờ đó {0}.",RESULT);
add(5,"反之","反之 giới thiệu tình huống ngược lại.","重视{0}有助于长期发展，反之，忽视它可能带来风险。","Coi trọng {0} góp phần phát triển dài hạn; ngược lại, xem nhẹ điều đó có thể mang đến rủi ro.",ABST);
add(5,"以免","以免 nêu mục đích tránh hậu quả xấu.","请及时处理{0}，以免造成更大损失。","Hãy xử lý kịp thời {0}, để tránh gây thiệt hại lớn hơn.",ISSUE);
add(5,"尽管…仍然…","Dù có trở ngại, kết quả hoặc hành động vẫn tiếp diễn.","尽管{0}，{1}。","Mặc dù {0}, {1}.",CONCESS);
// HSK 6.
add(6,"取决于","取决于 + yếu tố quyết định; không khẳng định chỉ có một yếu tố.","最终结果在一定程度上取决于{0}。","Kết quả cuối cùng phần nào phụ thuộc vào {0}.",FACTOR,["取决于…"]);
add(6,"不能仅凭","Không thể chỉ dựa vào một căn cứ để kết luận.","不能仅凭{0}就作出最终决定。","Không thể chỉ dựa vào {0} mà đưa ra quyết định cuối cùng.",OBJ,["不能仅凭…"]);
add(6,"在…过程中","Nêu quá trình diễn ra một hành động hoặc hiện tượng.","在{0}过程中，应及时记录问题。","Trong quá trình {0}, nên ghi lại vấn đề kịp thời.",PROCESS);
add(6,"曾经…如今…","Đối chiếu quá khứ với hiện tại.","我们曾经忽视{0}，如今已经认识到它的重要性。","Trước đây chúng ta từng xem nhẹ {0}, nay đã nhận ra tầm quan trọng của nó.",ABST);
add(6,"一旦…便…","Cách diễn đạt trang trọng của quan hệ điều kiện và hệ quả.","一旦发现{0}，便应启动处理程序。","Một khi phát hiện {0}, cần khởi động quy trình xử lý.",ISSUE);
add(6,"伴随","伴随 + hiện tượng, chỉ hai diễn biến đi kèm.","{0}的{1}往往伴随着新的挑战。","Việc {0} {1} thường đi kèm những thách thức mới.",INCREASE,["伴随…"]);
add(6,"在一定程度上","Giới hạn phạm vi hoặc mức độ của nhận định.","这项措施在一定程度上{0}。","Biện pháp này phần nào {0}.",RESULT);
add(6,"折射出","折射出 chỉ hiện tượng phản ánh gián tiếp một vấn đề sâu xa.","这次事件折射出了{0}。","Sự việc lần này phản ánh {0}.",ISSUE,["折射出…"]);
add(6,"面对","面对 + tình huống hoặc vấn đề cần ứng phó.","面对{0}，我们需要冷静分析。","Đối mặt với {0}, chúng tôi cần phân tích bình tĩnh.",ISSUE,["面对…"]);
add(6,"由…加工而成","Chỉ nguyên liệu và quá trình chế tạo.","这件产品由{0}加工而成。","Sản phẩm này được gia công từ {0}.",bank(`木材~gỗ
竹子~tre
玻璃~thủy tinh
钢材~thép
铝材~nhôm
塑料~nhựa
棉花~bông
羊毛~len
陶土~đất sét
再生纸~giấy tái chế`));
add(6,"在不…的前提下","Nêu điều kiện giới hạn để thực hiện một hành động.","在不影响{0}的前提下，可以适当调整计划。","Với điều kiện không ảnh hưởng {0}, có thể điều chỉnh kế hoạch phù hợp.",ABST);
add(6,"与…相比","Đặt đối tượng hiện tại cạnh đối tượng làm chuẩn để so sánh.","与{0}相比，这个方案更容易实施。","So với {0}, phương án này dễ triển khai hơn.",bank(`原方案~phương án ban đầu
旧方案~phương án cũ
第一种方法~phương pháp thứ nhất
第二种方法~phương pháp thứ hai
以往的做法~cách làm trước đây
传统模式~mô hình truyền thống
其他方案~các phương án khác
去年的计划~kế hoạch năm ngoái
复杂的方案~phương án phức tạp
最初的设计~thiết kế ban đầu`));
add(6,"与…密切相关","Diễn tả mối liên hệ chặt chẽ, không mặc nhiên là nhân quả.","项目的实施效果与{0}密切相关。","Hiệu quả triển khai dự án có liên hệ chặt chẽ với {0}.",FACTOR);
add(6,"不再局限于","Phạm vi đã được mở rộng, không chỉ giới hạn trong một lĩnh vực.","研究不再局限于{0}。","Nghiên cứu không còn giới hạn trong {0}.",ISSUE,["不再局限于…"]);
add(6,"在…方面","Giới thiệu phương diện đánh giá.","我们在{0}方面还有改进空间。","Chúng tôi vẫn còn chỗ để cải thiện về {0}.",ABST);
add(6,"尚未","尚未 + động từ: chưa xảy ra tính đến hiện tại, sắc thái văn viết.","我们尚未完成对{0}的分析。","Chúng tôi vẫn chưa hoàn thành phân tích về {0}.",ISSUE,["尚未…"]);
add(6,"所谓","所谓 dùng để giới thiệu hoặc định nghĩa một khái niệm.","所谓{0}，需要结合具体语境来理解。","Khái niệm gọi là {0} cần được hiểu trong ngữ cảnh cụ thể.",ABST,["所谓…"]);
add(6,"并不代表","Phủ định tính đại diện hoặc suy luận trực tiếp.","一次成功并不代表已经解决了{0}。","Một lần thành công không có nghĩa đã giải quyết {0}.",ISSUE,["并不代表…"]);
add(6,"不仅取决于…还…","Nêu nhiều yếu tố ảnh hưởng đến kết quả.","结果不仅取决于{0}，还受到其他因素的影响。","Kết quả không chỉ phụ thuộc {0}, mà còn chịu ảnh hưởng của các yếu tố khác.",FACTOR);
add(6,"为…作出贡献","Chỉ đối tượng hoặc mục tiêu được đóng góp.","这项研究为{0}作出了贡献。","Nghiên cứu này đã đóng góp vào {0}.",bank(`教育发展~phát triển giáo dục
环境保护~bảo vệ môi trường
技术创新~đổi mới công nghệ
社会进步~tiến bộ xã hội
公共安全~an toàn công cộng
文化交流~giao lưu văn hóa
医学研究~nghiên cứu y học
资源节约~tiết kiệm tài nguyên
行业发展~phát triển ngành
知识传播~phổ biến tri thức`));
add(6,"兼具…功能","Chỉ một vật hoặc hệ thống đồng thời có hai chức năng.","这套系统兼具{0}和{1}功能。","Hệ thống này có cả chức năng {0} và {1}.",bank(`记录|分析~ghi chép|phân tích
查询|统计~tra cứu|thống kê
存储|传输~lưu trữ|truyền tải
监测|预警~giám sát|cảnh báo
教学|练习~giảng dạy|luyện tập
展示|编辑~hiển thị|chỉnh sửa
搜索|筛选~tìm kiếm|lọc
支付|退款~thanh toán|hoàn tiền
审核|管理~kiểm duyệt|quản lý
备份|恢复~sao lưu|khôi phục`));
add(6,"能否…取决于…","Nêu việc có đạt mục tiêu hay không phụ thuộc yếu tố nào.","能否{0}取决于具体的实施条件。","Có thể {0} hay không phụ thuộc điều kiện triển khai cụ thể.",PURPOSE);
add(6,"并不保证","Phủ định việc điều kiện đầu bảo đảm chắc chắn kết quả.","增加预算并不保证一定能{0}。","Tăng ngân sách không đảm bảo chắc chắn có thể {0}.",PURPOSE,["并不保证…"]);
add(6,"未必意味着","Nêu điều A không nhất thiết đồng nghĩa với kết luận B.","取得初步成果未必意味着已经解决了{0}。","Đạt kết quả bước đầu chưa hẳn có nghĩa đã giải quyết {0}.",ISSUE,["未必意味着…"]);
add(6,"之所以…是因为…","Đưa kết quả lên trước, rồi giải thích nguyên nhân.","我们之所以重视{0}，是因为它关系到长远发展。","Sở dĩ chúng tôi coi trọng {0} là vì nó liên quan đến phát triển lâu dài.",ABST);
add(6,"由于…因此…","Quan hệ nguyên nhân và kết quả trong văn viết.","由于{0}，因此{1}。","Do {0}, vì vậy {1}.",CAUSE);
add(6,"与此同时","Nêu sự việc xảy ra đồng thời hoặc khía cạnh cần thực hiện song song.","我们要提高效率，与此同时也要重视{0}。","Chúng ta cần nâng cao hiệu suất, đồng thời cũng phải coi trọng {0}.",ABST);
add(6,"不妨","不妨 + động từ: đề xuất một phương án đáng thử.","遇到{0}时，不妨先听取不同意见。","Khi gặp {0}, có thể thử lắng nghe các ý kiến khác nhau trước.",ISSUE);
add(6,"何况","何况 bổ sung căn cứ mạnh hơn trong lập luận.","这种方法对专家来说都不容易，何况{0}。","Phương pháp này ngay cả với chuyên gia cũng không dễ, huống chi {0}.",bank(`初学者~người mới học
新员工~nhân viên mới
普通用户~người dùng thông thường
小学生~học sinh tiểu học
外行人~người ngoài ngành
新手~người mới
没有经验的人~người thiếu kinh nghiệm
刚毕业的学生~sinh viên vừa tốt nghiệp
第一次参加的人~người tham gia lần đầu
不熟悉流程的人~người chưa quen quy trình`));
add(6,"与其…不如…","Đề xuất lựa chọn tốt hơn sau khi so sánh.","与其继续争论{0}，不如先收集证据。","Thay vì tiếp tục tranh luận về {0}, chi bằng thu thập chứng cứ trước.",ISSUE);
// HSK 7–9: advanced formal discourse, academic/administrative patterns.
add(79,"鉴于","鉴于 + tình hình đã biết: xét đến, căn cứ vào.","鉴于{0}仍然存在，我们有必要重新评估方案。","Xét đến việc {0} vẫn tồn tại, chúng ta cần đánh giá lại phương án.",ISSUE);
add(79,"倘若…则…","Quan hệ giả định - hệ quả, sắc thái văn viết trang trọng.","倘若{0}无法解决，则应暂缓实施。","Nếu {0} không thể giải quyết, thì nên tạm hoãn triển khai.",ISSUE);
add(79,"即便…也未必…","Nhượng bộ giả định kết hợp phủ định tính tất yếu.","即便增加投入，也未必能够{0}。","Ngay cả khi tăng đầu tư, cũng chưa chắc có thể {0}.",PURPOSE);
add(79,"不仅在于…还在于…","Nhấn mạnh giá trị hoặc nguyên nhân ở nhiều phương diện.","方案的价值不仅在于降低成本，还在于{0}。","Giá trị của phương án không chỉ ở việc giảm chi phí mà còn ở việc {0}.",PURPOSE);
add(79,"以…为基础","Xác định nền tảng của hành động hoặc nhận định.","结论应以{0}为基础。","Kết luận nên lấy {0} làm cơ sở.",OBJ);
add(79,"以…为依据","Nêu căn cứ chính thức hoặc thực tế để ra quyết định.","我们应以{0}为依据作出判断。","Chúng ta nên dựa vào {0} để đưa ra nhận định.",OBJ);
add(79,"按照…进行…","Nêu căn cứ và cách thực hiện công việc.","应按照{0}进行必要的调整。","Cần tiến hành điều chỉnh cần thiết theo {0}.",bank(`规定~quy định
要求~yêu cầu
指示~chỉ dẫn
计划~kế hoạch
合同约定~thỏa thuận hợp đồng
操作流程~quy trình thao tác
时间安排~lịch trình
技术标准~tiêu chuẩn kỹ thuật
工作程序~trình tự công việc
修改意见~ý kiến chỉnh sửa`));
add(79,"未经…不得…","Điều kiện thủ tục: khi chưa qua bước xác nhận thì không được làm việc nhất định.","未经{0}，不得擅自实施。","Khi chưa qua {0}, không được tự ý triển khai.",bank(`审批~phê duyệt
审核~thẩm tra
授权~ủy quyền
许可~cho phép
同意~đồng ý
核实~xác minh
检验~kiểm nghiệm
评估~đánh giá
论证~luận chứng
备案~đăng ký lưu hồ sơ`),["未经许可…"]);
add(79,"有必要","Nêu sự cần thiết của một hành động.","有必要进一步分析{0}。","Cần phân tích sâu hơn về {0}.",ISSUE,["有必要…"]);
add(79,"应当优先","应当优先 + động từ: cần ưu tiên việc gì.","应当优先解决{0}。","Cần ưu tiên giải quyết {0}.",ISSUE,["应当优先…"]);
add(79,"涉及","涉及 + lĩnh vực/vấn đề: liên quan đến.","该方案涉及{0}，需要进一步讨论。","Phương án này liên quan đến {0}, cần thảo luận thêm.",ISSUE,["涉及…"]);
add(79,"不宜以…概括…","Nêu giới hạn của cách khái quát hóa.","不宜以单一指标概括{0}的整体情况。","Không nên dùng một chỉ số duy nhất để khái quát tình hình tổng thể về {0}.",bank(`教育发展~phát triển giáo dục
经济发展~phát triển kinh tế
公共卫生~y tế công cộng
环境保护~bảo vệ môi trường
企业经营~hoạt động doanh nghiệp
社会治理~quản trị xã hội
科研成果~thành quả nghiên cứu
就业市场~thị trường việc làm
服务质量~chất lượng dịch vụ
技术创新~đổi mới công nghệ`));
add(79,"应兼顾","Yêu cầu cân nhắc đồng thời nhiều mục tiêu.","制定政策时应兼顾效率与{0}。","Khi xây dựng chính sách cần cân nhắc cả hiệu suất và {0}.",ABST.filter((_,i)=>i!==2).concat(bank(`社会责任~trách nhiệm xã hội`)),["应兼顾…"]);
add(79,"随着…不断…","Nêu diễn biến kéo dài và sự thay đổi song hành.","随着{0}不断{1}，相关制度也需要完善。","Cùng với việc {0} không ngừng {1}, cơ chế liên quan cũng cần hoàn thiện.",INCREASE);
add(79,"从而","Nối nguyên nhân, biện pháp với kết quả phát sinh.","通过改进管理，我们减少了重复工作，从而{0}。","Thông qua cải tiến quản lý, chúng tôi giảm công việc trùng lặp, nhờ đó {0}.",RESULT,["从而…"]);
add(79,"不能忽略","Không thể xem nhẹ một yếu tố trong lập luận.","在评估方案时，不能忽略{0}。","Khi đánh giá phương án, không thể bỏ qua {0}.",FACTOR,["不能忽略…"]);
add(79,"针对","针对 + đối tượng/vấn đề: hướng đến giải quyết có mục tiêu.","针对{0}，应制定具体措施。","Đối với {0}, cần xây dựng biện pháp cụ thể.",ISSUE,["针对…"]);
add(79,"依据","依据 + căn cứ: dựa vào thông tin, quy định hoặc chứng cứ.","依据{0}，我们可以提出初步判断。","Dựa trên {0}, chúng ta có thể đưa ra nhận định sơ bộ.",OBJ,["依据…"]);
add(79,"在尊重…的前提下","Nêu giới hạn mang tính nguyên tắc khi hành động.","在尊重{0}的前提下，应寻求合理的解决办法。","Trên cơ sở tôn trọng {0}, cần tìm cách giải quyết hợp lý.",bank(`个人意愿~nguyện vọng cá nhân
客观事实~sự thật khách quan
文化差异~khác biệt văn hóa
法律规定~quy định pháp luật
他人权利~quyền của người khác
科学规律~quy luật khoa học
历史背景~bối cảnh lịch sử
合理需求~nhu cầu hợp lý
合同约定~thỏa thuận hợp đồng
专业意见~ý kiến chuyên môn`));
add(79,"并不意味着可以…","Ngăn suy luận sai từ sự cho phép hoặc điều kiện trước.","获得初步成果并不意味着可以忽视{0}。","Đạt kết quả bước đầu không có nghĩa có thể bỏ qua {0}.",ISSUE);
add(79,"在…的同时","Nêu hai mục tiêu hoặc quá trình phải thực hiện song song.","在提高效率的同时，也要重视{0}。","Trong khi nâng cao hiệu suất, cũng cần coi trọng {0}.",ABST.filter((_,i)=>i!==2).concat(bank(`社会责任~trách nhiệm xã hội`)));
add(79,"与…挂钩","Chỉ mối liên kết giữa hai tiêu chí hoặc cơ chế.","该项目的考核结果与{0}挂钩。","Kết quả đánh giá dự án này gắn với {0}.",bank(`预算分配~phân bổ ngân sách
绩效奖励~thưởng hiệu suất
后续投资~đầu tư tiếp theo
资源配置~phân bổ nguồn lực
合同续签~gia hạn hợp đồng
改进计划~kế hoạch cải tiến
管理责任~trách nhiệm quản lý
项目审批~phê duyệt dự án
资金拨付~giải ngân vốn
服务评价~đánh giá dịch vụ`));
add(79,"受到…限制","Chỉ yếu tố ràng buộc phạm vi hoặc khả năng thực hiện.","该方案的实施受到{0}的限制。","Việc triển khai phương án chịu giới hạn bởi {0}.",FACTOR);
add(79,"在…之间","Nêu quan hệ hoặc phạm vi giữa các đối tượng.","需要在{0}与成本之间取得平衡。","Cần đạt cân bằng giữa {0} và chi phí.",ABST);
add(79,"伴随着","Nêu hiện tượng xuất hiện đi kèm một diễn biến.","伴随着{0}的{1}，新的问题逐渐显现。","Cùng với việc {0} {1}, các vấn đề mới dần bộc lộ.",INCREASE,["伴随着…"]);
add(79,"有鉴于此","Dựa trên tình hình vừa nêu để đưa ra hành động tiếp theo.","有鉴于此，我们应进一步关注{0}。","Xét tình hình đó, chúng ta nên quan tâm sâu hơn đến {0}.",ISSUE);
add(79,"诚然…然而…","Thừa nhận một nhận định, sau đó bổ sung giới hạn hoặc ý tương phản.","诚然，该方案能够{0}；然而，其长期效果仍需验证。","Quả thực phương án có thể {0}; tuy nhiên, hiệu quả dài hạn vẫn cần kiểm chứng.",PURPOSE);
add(79,"固然…但…","Thừa nhận điều đúng hoặc hợp lý ở vế đầu, nêu giới hạn ở vế sau.","{0}固然重要，但不能忽视其他因素。","{0} đương nhiên quan trọng, nhưng không thể bỏ qua các yếu tố khác.",ABST);
direct(79,"与其说…不如说…","Điều chỉnh cách diễn giải: cách nói sau chính xác hơn cách nói trước.",`与其说这是偶然成功，不如说这是长期准备的结果。~Thay vì nói đây là thành công tình cờ, đúng hơn là kết quả của sự chuẩn bị lâu dài.
与其说他不愿意合作，不如说他还没有了解合作的条件。~Thay vì nói anh ấy không muốn hợp tác, đúng hơn là anh ấy chưa hiểu điều kiện hợp tác.
与其说这是技术问题，不如说这是管理不到位的表现。~Thay vì nói đây là vấn đề kỹ thuật, đúng hơn là biểu hiện của quản lý chưa tốt.
与其说她在抱怨，不如说她在表达自己的需求。~Thay vì nói cô ấy đang than phiền, đúng hơn là cô ấy đang bày tỏ nhu cầu của mình.
与其说这是一次失败，不如说这是一次学习的机会。~Thay vì nói đây là một thất bại, đúng hơn là một cơ hội học hỏi.
与其说他缺乏能力，不如说他缺少实践经验。~Thay vì nói anh ấy thiếu năng lực, đúng hơn là anh ấy thiếu kinh nghiệm thực hành.
与其说这是命令，不如说这是一项建议。~Thay vì nói đây là mệnh lệnh, đúng hơn là một đề xuất.
与其说这是一场比赛，不如说这是一次交流活动。~Thay vì nói đây là cuộc thi, đúng hơn là hoạt động giao lưu.
与其说市场没有需求，不如说现有产品没有满足需求。~Thay vì nói thị trường không có nhu cầu, đúng hơn là sản phẩm hiện tại chưa đáp ứng nhu cầu.
与其说这个方案毫无价值，不如说它需要进一步改进。~Thay vì nói phương án này hoàn toàn vô giá trị, đúng hơn là nó cần được cải tiến thêm.`);
add(79,"无异于","Biểu thị hai hành vi tương đương về hệ quả, thường mang sắc thái đánh giá.","忽视{0}无异于给未来埋下隐患。","Xem nhẹ {0} chẳng khác nào gieo rủi ro cho tương lai.",ISSUE);
add(79,"不啻于","Cách nói trang trọng: chẳng khác nào, không kém gì.","忽视{0}不啻于放弃改进的机会。","Xem nhẹ {0} chẳng khác nào từ bỏ cơ hội cải tiến.",ISSUE);
add(79,"姑且","姑且 biểu thị tạm thời chấp nhận hoặc làm một việc trước khi có căn cứ đầy đủ.","我们姑且把{0}作为讨论的起点。","Chúng ta tạm lấy {0} làm điểm xuất phát cho thảo luận.",OBJ);
add(79,"毋庸置疑","Nêu điều được xem là không cần nghi ngờ trong ngữ cảnh.","毋庸置疑，{0}对长期发展十分重要。","Không thể phủ nhận rằng {0} rất quan trọng đối với phát triển lâu dài.",ABST);
add(79,"不可一概而论","Không thể đánh đồng mọi trường hợp.","对于{0}，不能脱离具体情况一概而论。","Đối với {0}, không thể tách khỏi tình hình cụ thể rồi đánh đồng mọi trường hợp.",ISSUE);
add(79,"有待","Chỉ vấn đề cần được tiếp tục thực hiện hoặc xác minh.","关于{0}的结论还有待进一步验证。","Kết luận về {0} vẫn cần được kiểm chứng thêm.",ISSUE);
add(79,"不容忽视","Nhấn mạnh một vấn đề cần được coi trọng.","在制定政策时，{0}不容忽视。","Khi xây dựng chính sách, {0} không thể bị xem nhẹ.",ISSUE);
add(79,"以致","Nêu hệ quả thường không mong muốn do tình huống trước.","他们忽视了{0}，以致项目被迫暂停。","Họ đã xem nhẹ {0}, đến mức dự án buộc phải tạm dừng.",ISSUE);
add(79,"以便","Nêu mục đích giúp hành động sau thuận lợi hơn.","我们应保存完整记录，以便进一步分析{0}。","Chúng ta nên lưu hồ sơ đầy đủ để thuận tiện phân tích sâu hơn về {0}.",ISSUE);
add(79,"抑或","Liên từ lựa chọn trong văn viết trang trọng.","这是由{0}造成的，抑或另有原因？","Điều này do {0} gây ra, hay còn nguyên nhân khác?",FACTOR);
direct(79,"换言之","Diễn đạt lại cùng một ý bằng cách khác.",`这项任务尚未完成。换言之，工作还没有结束。~Nhiệm vụ này chưa hoàn thành. Nói cách khác, công việc vẫn chưa kết thúc.
两个方案的成本相同。换言之，成本不是区分它们的依据。~Hai phương án có chi phí như nhau. Nói cách khác, chi phí không phải căn cứ phân biệt chúng.
该项目没有盈利。换言之，其收入不足以覆盖成本，或者仅能覆盖成本。~Dự án không có lãi. Nói cách khác, doanh thu không đủ bù chi phí hoặc chỉ vừa đủ bù chi phí.
结果仍有不确定性。换言之，我们还不能作出确定判断。~Kết quả vẫn chưa chắc chắn. Nói cách khác, chúng ta chưa thể đưa ra nhận định chắc chắn.
样本不具有代表性。换言之，不能直接将结果推广到总体。~Mẫu không có tính đại diện. Nói cách khác, không thể trực tiếp khái quát kết quả cho tổng thể.
会议已经推迟。换言之，会议不会按原定时间举行。~Cuộc họp đã bị hoãn. Nói cách khác, cuộc họp sẽ không diễn ra vào thời gian dự kiến ban đầu.
这项规定只适用于成年人。换言之，未成年人不在其适用范围内。~Quy định này chỉ áp dụng cho người trưởng thành. Nói cách khác, người chưa thành niên nằm ngoài phạm vi áp dụng.
两者没有必然联系。换言之，前者发生并不必然导致后者。~Hai điều không có liên hệ tất yếu. Nói cách khác, điều trước xảy ra không tất yếu dẫn đến điều sau.
该服务完全免费。换言之，使用者无需支付费用。~Dịch vụ hoàn toàn miễn phí. Nói cách khác, người dùng không cần trả phí.
这一决定尚未获得批准。换言之，审批程序还没有完成。~Quyết định này chưa được phê duyệt. Nói cách khác, thủ tục phê duyệt chưa hoàn tất.`);

// Additional coverage: preserve and expand existing grammar topics, while excluding pronunciation from grammar counts.
add(1,"哪","哪 + lượng từ + danh từ hỏi lựa chọn cụ thể.","你想买哪{0}？","Bạn muốn mua {0} nào?",bank(`本书~quyển sách
件衣服~chiếc áo
双鞋~đôi giày
辆车~chiếc xe
台电脑~máy tính
部手机~điện thoại
把椅子~chiếc ghế
张票~tấm vé
个包~cái túi
支笔~cây bút`),["谁 / 哪"]);
add(1,"多 + 形容词","多 + tính từ trong câu hỏi về mức độ hoặc kích thước.","这个{0}有多{1}？","{0} này {1} đến mức nào?",bank(`房间|大~phòng|rộng
孩子|高~đứa trẻ|cao
箱子|重~va li|nặng
地方|远~nơi|xa
桌子|长~bàn|dài
水池|深~bể nước|sâu
问题|难~vấn đề|khó
杯子|大~cốc|lớn
袋子|重~túi|nặng
房子|旧~nhà|cũ`),["多 + tính từ"]);
add(1,"名词谓语句","Trong câu giới thiệu tuổi, ngày hoặc giờ, danh từ/cụm danh từ có thể làm vị ngữ mà không cần 是.","我今年{0}岁。","Năm nay tôi {0} tuổi.",bank(`十六~16
十七~17
十八~18
十九~19
二十~20
二十一~21
二十二~22
二十三~23
二十四~24
二十五~25`),["Câu vị ngữ danh từ"]);
add(1,"主谓谓语句","Một cụm chủ-vị làm vị ngữ của chủ đề lớn hơn.","他{0}{1}。","Anh ấy có {0} {1}.",bank(`眼睛|大~mắt|to
个子|高~dáng người|cao
头发|长~tóc|dài
手|大~bàn tay|to
腿|长~chân|dài
声音|大~giọng|to
鼻子|高~mũi|cao
皮肤|白~da|trắng
牙齿|白~răng|trắng
脸|圆~mặt|tròn`),["Câu chủ-vị làm vị ngữ"]);
add(1,"是…的","是…的 nhấn mạnh thời điểm, nơi chốn hoặc phương thức của hành động đã xảy ra.","我是{0}来的。","Tôi đến vào {0}.",bank(`昨天~hôm qua
前天~hôm kia
今天早上~sáng nay
昨天晚上~tối qua
星期一~thứ Hai
上个月~tháng trước
去年~năm ngoái
前年~năm kia
早上八点~tám giờ sáng
下午三点~ba giờ chiều`));
add(1,"坐 + 交通工具","坐 + phương tiện: đi bằng phương tiện đó.","我坐{0}去学校。","Tôi đi học bằng {0}.",bank(`公交车~xe buýt
地铁~tàu điện ngầm
出租车~taxi
汽车~ô tô
火车~tàu hỏa
校车~xe đưa đón học sinh
电车~xe điện
船~thuyền
大巴~xe khách
摩托车~xe máy`),["Phương tiện: 坐 + phương tiện"]);
add(1,"元 / 块","元 là đơn vị tiền tệ; 块 là cách nói thông dụng trong khẩu ngữ.","这本书{0}{1}。","Quyển sách này giá {0} tệ.",bank(`十~10
十二~12
十五~15
十八~18
二十~20
二十五~25
三十~30
三十五~35
四十~40
五十~50`).map(([c,v],i)=>[[c[0],i<5?"元":"块钱"],v]),["Số tiền với 元 / 块"]);
add(1,"年 + 月 + 日","Thứ tự ngày tháng tiếng Trung: năm, tháng, ngày.","今天是{0}。","Hôm nay là {0}.",bank(`二〇二六年一月一日~ngày 1/1/2026
二〇二六年二月十日~ngày 10/2/2026
二〇二六年三月八日~ngày 8/3/2026
二〇二六年四月十五日~ngày 15/4/2026
二〇二六年五月一日~ngày 1/5/2026
二〇二六年六月六日~ngày 6/6/2026
二〇二六年七月二日~ngày 2/7/2026
二〇二六年八月二十日~ngày 20/8/2026
二〇二六年九月十日~ngày 10/9/2026
二〇二六年十二月十二日~ngày 12/12/2026`),["Năm + tháng + ngày","Tháng + 月 + ngày + 号 / 日"]);
add(1,"十 / 百","Đọc số đếm dưới 100: 十, 二十, 二十一; 100 là 一百.","我买了{0}个苹果。","Tôi đã mua {0} quả táo.",bank(`十~10
十一~11
十二~12
十五~15
二十~20
二十一~21
三十~30
四十~40
五十~50
一百~100`),["Số dưới 100"]);
add(1,"跟","跟 + người: cùng ai hoặc với ai.","我跟{0}一起去学校。","Tôi đến trường cùng {0}.",bank(`妈妈~mẹ
爸爸~bố
姐姐~chị gái
哥哥~anh trai
弟弟~em trai
妹妹~em gái
朋友~bạn
同学~bạn học
老师~giáo viên
邻居~hàng xóm`));
add(1,"还是 (hỏi lựa chọn)","还是 dùng nối các phương án trong câu hỏi lựa chọn.","你想喝{0}还是{1}？","Bạn muốn uống {0} hay {1}?",bank(`茶|咖啡~trà|cà phê
水|牛奶~nước|sữa
果汁|茶~nước trái cây|trà
咖啡|牛奶~cà phê|sữa
热水|冷水~nước nóng|nước lạnh
绿茶|红茶~trà xanh|trà đen
豆浆|牛奶~sữa đậu nành|sữa bò
可乐|果汁~coca|nước trái cây
柠檬水|茶~nước chanh|trà
温水|冰水~nước ấm|nước đá`));
add(1,"要 (mong muốn)","要 + danh từ/động từ diễn tả nhu cầu hoặc lựa chọn.","我要{0}。","Tôi muốn {0}.",F);
add(2,"太…了","太 + tính từ + 了 chỉ mức độ vượt mong đợi hoặc nhấn mạnh.","这件事太{0}了！","Việc này {0} quá!",bank(`难~khó
简单~đơn giản
重要~quan trọng
突然~đột ngột
有意思~thú vị
麻烦~phiền phức
奇怪~kỳ lạ
复杂~phức tạp
危险~nguy hiểm
可惜~đáng tiếc`),["太 + tính từ + 了"]);
add(2,"每…都…","每 + đơn vị + 都 nêu tính phổ quát.","每个{0}都需要时间。","Mỗi {0} đều cần thời gian.",bank(`学生~học sinh
老师~giáo viên
员工~nhân viên
项目~dự án
任务~nhiệm vụ
过程~quá trình
计划~kế hoạch
团队~nhóm
家庭~gia đình
人~người`));
add(2,"就","就 có thể nêu hành động xảy ra sớm hơn dự kiến.","我{0}就起床了。","Tôi đã thức dậy ngay từ {0}.",bank(`凌晨三点~ba giờ sáng
凌晨四点~bốn giờ sáng
早上五点~năm giờ sáng
五点半~năm giờ rưỡi
六点~sáu giờ
六点半~sáu giờ rưỡi
七点~bảy giờ
七点半~bảy giờ rưỡi
八点~tám giờ
八点半~tám giờ rưỡi`));
add(2,"才","才 diễn tả hành động xảy ra muộn hoặc sau khi điều kiện được đáp ứng.","他{0}才到家。","Mãi đến {0} anh ấy mới về tới nhà.",bank(`晚上七点~bảy giờ tối
晚上八点~tám giờ tối
晚上九点~chín giờ tối
晚上十点~mười giờ tối
晚上十一点~mười một giờ tối
半夜十二点~nửa đêm
凌晨一点~một giờ sáng
凌晨两点~hai giờ sáng
凌晨三点~ba giờ sáng
凌晨四点~bốn giờ sáng`));
add(2,"一起","一起 đứng trước động từ, biểu thị làm cùng nhau.","我们一起{0}吧。","Chúng ta cùng {0} nhé.",B);
add(2,"可能","可能 biểu thị khả năng chưa chắc chắn.","他明天可能去{0}。","Ngày mai anh ấy có thể đến {0}.",D);
add(2,"是不是","是不是 tạo câu hỏi xác nhận điều người nói suy đoán.","你是不是想{0}？","Có phải bạn muốn {0} không?",B);
add(2,"一会儿","一会儿 biểu thị khoảng thời gian ngắn.","我想{0}。","Tôi muốn {0} một lát.",bank(`休息一会儿~nghỉ
睡一会儿~ngủ
坐一会儿~ngồi
走一会儿~đi bộ
等一会儿~đợi
看一会儿书~đọc sách
听一会儿音乐~nghe nhạc
聊一会儿天~trò chuyện
学习一会儿~học
练习一会儿~luyện tập`));
add(3,"那 (nối tình huống)","那 ở đầu câu nối thông tin trước và phản ứng tiếp theo.","那我们就先{0}吧。","Vậy chúng ta {0} trước nhé.",B,["那"]);
add(3,"能…吗？","能…吗？ hỏi khả năng hoặc đề nghị người nghe thực hiện việc gì.","你能帮我{0}吗？","Bạn có thể giúp tôi {0} không?",bank(`开门~mở cửa
关窗~đóng cửa sổ
拿书~lấy sách
买票~mua vé
找钥匙~tìm chìa khóa
搬桌子~chuyển bàn
查资料~tra tài liệu
写名字~viết tên
问老师~hỏi giáo viên
打电话~gọi điện thoại`));
add(3,"还是 / 或者","还是 thường dùng trong câu hỏi lựa chọn; 或者 thường dùng trong câu kể.","{0}{1}{2}{3}{4}","{0} {1} {2} {3}{4}",ACTION.map(([c,v],i)=>[[i<5?"你想":"我打算",c[0],i<5?"还是":"或者",c[1],i<5?"？":"。"],[i<5?"Bạn muốn":"Tôi dự định",v[0],i<5?"hay":"hoặc",v[1],i<5?"?":"."]]));
add(3,"会 (dự đoán)","会 còn biểu thị dự đoán về tương lai, không chỉ kỹ năng.","他以后会{0}的。","Sau này anh ấy sẽ {0}.",bank(`明白~hiểu
成功~thành công
进步~tiến bộ
回来~quay lại
适应~thích nghi
改变~thay đổi
长大~lớn lên
找到工作~tìm được việc
学会汉语~học được tiếng Trung
完成任务~hoàn thành nhiệm vụ`),["会 + động từ"]);
add(3,"动词 + 到","到 làm bổ ngữ kết quả, biểu thị đạt được đích hoặc mục tiêu.","我终于找到了{0}。","Cuối cùng tôi đã tìm thấy {0}.",E,["động từ + 到 chỉ kết quả"]);
add(3,"A 比 B + 动词 + 得","So sánh mức độ thực hiện hành động bằng 比 và bổ ngữ 得.","他比我{0}得{1}。","Anh ấy {0} {1} hơn tôi.",bank(`跑|快~chạy|nhanh
起|早~dậy|sớm
睡|晚~ngủ|muộn
走|慢~đi|chậm
写|好~viết|tốt
说|清楚~nói|rõ ràng
跳|高~nhảy|cao
唱|好听~hát|hay
做|认真~làm|nghiêm túc
学|快~học|nhanh`),["A 比 B + động từ + 得 + tính từ"]);
add(3,"没有…那么…","A 没有 B 那么 + tính từ: A không đạt mức như B.","{0}没有{1}那么{2}。","{0} không {2} bằng {1}.",K);
add(3,"应该","应该 + động từ diễn tả điều nên làm theo lời khuyên hoặc lý lẽ.","遇到{0}时，应该先了解情况。","Khi gặp {0}, nên tìm hiểu tình hình trước.",ISSUE,["应该 + động từ"]);
add(3,"越…越…","越…越… diễn tả hai mức độ cùng thay đổi.","{0}得越多，就越容易进步。","Càng {1} nhiều thì càng dễ tiến bộ.",bank(`练|练~luyện|luyện
读|读~đọc|đọc
写|写~viết|viết
听|听~nghe|nghe
说|说~nói|nói
学|学~học|học
问|问~hỏi|hỏi
想|想~suy nghĩ|suy nghĩ
看|看~xem|xem
做|做~làm|làm`));
add(3,"又…又…","Nêu hai đặc điểm cùng tồn tại.","这个地方又{0}又{1}。","Nơi này vừa {0} vừa {1}.",bank(`安静|干净~yên tĩnh|sạch sẽ
漂亮|舒服~đẹp|dễ chịu
热闹|方便~náo nhiệt|thuận tiện
宽敞|明亮~rộng rãi|sáng sủa
安全|整洁~an toàn|gọn gàng
温暖|舒适~ấm áp|thoải mái
干净|漂亮~sạch sẽ|đẹp
安静|凉快~yên tĩnh|mát mẻ
有趣|热闹~thú vị|náo nhiệt
方便|安全~thuận tiện|an toàn`));
add(3,"把 + 宾语 + 动词 + 完","把 + đối tượng + động từ + 完 nhấn mạnh việc đã xử lý xong đối tượng.","我把{1}{0}完了。","Tôi đã {0} xong {1}.",DONE);
add(3,"越来越不…","越来越不… diễn tả xu hướng ngày càng ít hoặc không còn như trước.","我越来越不喜欢{0}。","Tôi ngày càng không thích {0}.",B);
add(4,"对…感兴趣","对…感兴趣 biểu thị hứng thú với lĩnh vực hoặc chủ đề.","我对{0}越来越感兴趣。","Tôi ngày càng hứng thú với {0}.",bank(`中国文化~văn hóa Trung Quốc
环境保护~bảo vệ môi trường
经济学~kinh tế học
人工智能~trí tuệ nhân tạo
心理学~tâm lý học
现代文学~văn học hiện đại
历史研究~nghiên cứu lịch sử
语言学习~học ngôn ngữ
社会调查~khảo sát xã hội
国际贸易~thương mại quốc tế`));
add(4,"与…和谐相处","与…和谐相处: sống hoặc làm việc hòa hợp với người/đối tượng khác.","我们应该学会与{0}和谐相处。","Chúng ta nên học cách hòa hợp với {0}.",PEOPLE);
add(4,"一边…一边…","Hai hành động diễn ra song song trong cùng thời gian.","我一边{0}，一边{1}。","Tôi vừa {0} vừa {1}.",SIM);
add(4,"无论是否…都…","Dù điều kiện đúng hay không, kết quả vẫn không thay đổi.","无论是否能够{0}，我们都应该认真总结。","Dù có thể {0} hay không, chúng ta đều nên tổng kết nghiêm túc.",PURPOSE);
add(4,"即将","即将 nêu việc sắp xảy ra, thường dùng trong văn viết.","我们即将{0}。","Chúng tôi sắp {0}.",bank(`出发~xuất phát
毕业~tốt nghiệp
开会~họp
开始工作~bắt đầu làm việc
提交报告~nộp báo cáo
结束课程~kết thúc khóa học
开展调查~triển khai khảo sát
公布结果~công bố kết quả
完成任务~hoàn thành nhiệm vụ
进入下一阶段~bước sang giai đoạn tiếp theo`));
add(4,"无非","无非 giới hạn bản chất của sự việc, nghĩa là chẳng qua là.","我们的目的无非是{0}。","Mục đích của chúng tôi chẳng qua là {0}.",PURPOSE);
add(4,"不如","不如 nêu phương án tốt hơn hoặc so sánh không bằng.","与其继续等待，不如先{0}。","Thay vì tiếp tục chờ đợi, chi bằng {0} trước.",ACTION.map(([c,v])=>[[c[1]],[v[1]]]));
add(5,"无论…都…","Dù hoàn cảnh thay đổi thế nào, kết quả hoặc nguyên tắc vẫn giữ nguyên.","无论{0}如何变化，都不能放松管理。","Dù {0} thay đổi thế nào, cũng không được buông lỏng quản lý.",FACTOR);
add(5,"与其…不如…","So sánh phương án và nêu lựa chọn tốt hơn.","与其继续抱怨{0}，不如寻找解决办法。","Thay vì tiếp tục phàn nàn về {0}, chi bằng tìm cách giải quyết.",ISSUE);
add(5,"既…也…","Kết hợp hai đặc điểm hoặc trách nhiệm cùng tồn tại.","我们既要重视效率，也要考虑{0}。","Chúng ta vừa phải coi trọng hiệu suất, vừa phải cân nhắc {0}.",ABST.filter((_,i)=>i!==2).concat(bank(`社会责任~trách nhiệm xã hội`)));
add(5,"从…涌出","从…涌出 diễn tả người hoặc vật tuôn ra từ một nơi.","人群从{0}涌出。","Đám đông ùa ra từ {0}.",bank(`车站~nhà ga
体育馆~nhà thi đấu
电影院~rạp phim
会场~hội trường
商场~trung tâm thương mại
地铁站~ga tàu điện
展览馆~nhà triển lãm
剧院~nhà hát
学校~trường học
大楼~tòa nhà`));
add(5,"只有…才…","Chỉ khi điều kiện cần được đáp ứng thì kết quả mới có khả năng xảy ra.","只有{0}，才有可能{1}。","Chỉ khi {0} mới có khả năng {1}.",NEED);
add(5,"让…想起…","让…想起… biểu thị điều gì khiến ai nhớ lại một người hoặc kỷ niệm.","这张照片让我想起了{0}。","Tấm ảnh này khiến tôi nhớ đến {0}.",bank(`童年~tuổi thơ
家乡~quê hương
父母~bố mẹ
老师~giáo viên
老朋友~bạn cũ
那次旅行~chuyến đi ấy
大学生活~cuộc sống đại học
过去的经历~trải nghiệm trước đây
那个夏天~mùa hè ấy
第一次见面~lần đầu gặp mặt`));
add(5,"一边…一边…","Nêu hai hành động diễn ra đồng thời.","他一边{0}，一边{1}。","Anh ấy vừa {0} vừa {1}.",SIM);
add(5,"对…着迷","对…着迷 biểu thị bị cuốn hút mạnh bởi điều gì.","她从小就对{0}着迷。","Từ nhỏ cô ấy đã say mê {0}.",bank(`音乐~âm nhạc
绘画~hội họa
文学~văn học
历史~lịch sử
数学~toán học
天文学~thiên văn
电影~điện ảnh
摄影~nhiếp ảnh
书法~thư pháp
舞蹈~múa`));
add(5,"通过…为…","通过 nêu phương thức, 为 giới thiệu đối tượng hưởng lợi hoặc mục tiêu.","我们通过技术改进，为{0}提供更好的服务。","Thông qua cải tiến công nghệ, chúng tôi cung cấp dịch vụ tốt hơn cho {0}.",PEOPLE);
add(5,"把…分成…","把 + đối tượng + 分成 + nhóm/phần: chia đối tượng thành nhiều phần.","我们把{0}分成三个部分。","Chúng tôi chia {0} thành ba phần.",bank(`报告~báo cáo
文章~bài viết
课程~khóa học
任务~nhiệm vụ
项目~dự án
计划~kế hoạch
调查问卷~bảng khảo sát
培训内容~nội dung đào tạo
研究过程~quá trình nghiên cứu
演讲内容~nội dung diễn thuyết`));
add(5,"既…又…","Hai đặc điểm hoặc lợi ích đồng thời tồn tại.","这个方案既{0}又{1}。","Phương án này vừa {0} vừa {1}.",BOTH);
add(5,"先…然后…","Sắp xếp trình tự hành động.","我们先{0}，然后{1}。","Chúng tôi {0} trước, sau đó {1}.",ACTION);
add(5,"通过…进行…","Nêu phương thức tiến hành một hoạt động.","我们通过网络平台进行{0}。","Chúng tôi tiến hành {0} qua nền tảng trực tuyến.",PROCESS);
add(5,"以…为例","Lấy một trường hợp làm ví dụ trong lập luận.","以{0}为例，可以看出这个问题的复杂性。","Lấy {0} làm ví dụ, có thể thấy tính phức tạp của vấn đề này.",ISSUE);
add(5,"除非…否则…","除非 nêu ngoại lệ hoặc điều kiện cần; 否则 nêu hệ quả nếu không đáp ứng.","除非解决了{0}，否则不能贸然实施。","Trừ khi đã giải quyết {0}, nếu không không thể vội vàng triển khai.",ISSUE);
add(5,"究竟","究竟 nhấn mạnh yêu cầu làm rõ điều chưa biết.","{0}究竟是怎样形成的？","Rốt cuộc {0} hình thành như thế nào?",ISSUE);
add(5,"难道…吗？","Câu hỏi tu từ dùng 难道 để biểu thị điều khó tin hoặc nhấn mạnh.","难道我们可以忽视{0}吗？","Chẳng lẽ chúng ta có thể xem nhẹ {0} sao?",ISSUE);
add(6,"从…身上…","从…身上… biểu thị học được hoặc nhận ra điều gì từ một người hoặc nhóm người.","我们可以从{0}身上学到很多东西。","Chúng ta có thể học được nhiều điều từ {0}.",PEOPLE);
add(6,"无条件地","无条件地 + động từ: thực hiện không kèm điều kiện.","不能无条件地接受{0}。","Không thể chấp nhận {0} một cách vô điều kiện.",OBJ);
add(6,"象征着","象征着 + ý nghĩa trừu tượng: tượng trưng cho.","这个标志象征着{0}。","Biểu tượng này tượng trưng cho {0}.",ABST,["象征着…"]);
add(6,"既然…就…","Nêu căn cứ đã được chấp nhận để đưa ra quyết định.","既然已经发现{0}，就应该制定应对措施。","Đã phát hiện {0} thì nên xây dựng biện pháp ứng phó.",ISSUE);
add(6,"随着…逐渐…","Nêu diễn biến song hành theo quá trình thay đổi.","随着{0}的{1}，人们的观念也逐渐发生变化。","Cùng với việc {0} {1}, quan niệm của mọi người cũng dần thay đổi.",INCREASE);
add(6,"为了适应","为了适应 + tình hình mới: nhằm thích ứng với.","为了适应{0}的变化，我们需要调整计划。","Để thích ứng với sự thay đổi của {0}, chúng tôi cần điều chỉnh kế hoạch.",FACTOR,["为了适应…"]);
add(6,"出乎意料","出乎意料: nằm ngoài dự đoán.","{0}的变化出乎意料。","Sự thay đổi của {0} nằm ngoài dự đoán.",FACTOR);
add(6,"善于","善于 + động từ: giỏi trong việc thực hiện.","他善于{0}。","Anh ấy giỏi {0}.",bank(`沟通~giao tiếp
分析~phân tích
总结~tổng kết
协调~điều phối
观察~quan sát
表达~diễn đạt
发现问题~phát hiện vấn đề
解决问题~giải quyết vấn đề
组织活动~tổ chức hoạt động
利用资源~sử dụng nguồn lực`),["善于…"]);
add(6,"在…之下","Nêu điều kiện, tác động hoặc khuôn khổ của hành động.","在{0}之下，项目仍然取得了进展。","Trong {0}, dự án vẫn đạt tiến triển.",bank(`压力~áp lực
困难条件~điều kiện khó khăn
资源限制~hạn chế nguồn lực
时间限制~hạn chế thời gian
严格监管~sự giám sát nghiêm ngặt
多重约束~nhiều ràng buộc
不确定性~tình trạng bất định
外部冲击~cú sốc bên ngoài
技术约束~ràng buộc kỹ thuật
资金压力~áp lực tài chính`));
add(6,"有助于","Có ích cho việc đạt mục tiêu, không nhất thiết bảo đảm kết quả.","持续改进有助于{0}。","Cải tiến liên tục góp phần {0}.",PURPOSE,["有助于…"]);
add(6,"根据…调整…","根据 nêu căn cứ để điều chỉnh hành động hoặc phương án.","我们将根据{0}调整实施方案。","Chúng tôi sẽ điều chỉnh phương án triển khai dựa trên {0}.",OBJ);
add(6,"并非","Phủ định mạnh hoặc sửa nhận định: không phải, không hẳn.","这个决定并非只考虑了{0}。","Quyết định này không chỉ cân nhắc {0}.",FACTOR,["并非…"]);
add(6,"通过…呈现","通过 nêu phương tiện trình bày thông tin.","研究结果可以通过{0}呈现。","Kết quả nghiên cứu có thể được trình bày qua {0}.",bank(`图表~biểu đồ
表格~bảng
报告~báo cáo
地图~bản đồ
视频~video
照片~ảnh
模型~mô hình
案例~trường hợp minh họa
演示文稿~bài trình chiếu
数据可视化~trực quan hóa dữ liệu`));
add(6,"在履行…时","Nêu thời điểm thực hiện nghĩa vụ hoặc trách nhiệm.","在履行{0}时，应遵守相关规定。","Khi thực hiện {0}, cần tuân thủ quy định liên quan.",bank(`合同义务~nghĩa vụ hợp đồng
法定义务~nghĩa vụ pháp lý
工作职责~trách nhiệm công việc
管理职责~trách nhiệm quản lý
监督职责~trách nhiệm giám sát
报告义务~nghĩa vụ báo cáo
保密义务~nghĩa vụ bảo mật
社会责任~trách nhiệm xã hội
服务承诺~cam kết dịch vụ
岗位职责~trách nhiệm vị trí công tác`));
add(6,"在享受…的同时","Nêu quyền/lợi ích đồng thời với nghĩa vụ hoặc điều cần chú ý.","在享受{0}的同时，也应承担相应责任。","Trong khi hưởng {0}, cũng nên gánh vác trách nhiệm tương ứng.",bank(`便利~sự tiện lợi
自由~tự do
权利~quyền lợi
优惠~ưu đãi
公共服务~dịch vụ công
技术成果~thành quả công nghệ
发展红利~lợi ích phát triển
教育资源~nguồn lực giáo dục
社会福利~phúc lợi xã hội
合作成果~thành quả hợp tác`));
add(6,"不言而喻","Nêu điều được xem là rõ ràng, không cần giải thích thêm.","{0}的重要性不言而喻。","Tầm quan trọng của {0} là điều hiển nhiên.",ABST);
add(6,"归根结底","Nêu nguyên nhân hoặc bản chất căn bản sau khi phân tích.","归根结底，我们必须解决{0}。","Xét đến cùng, chúng ta phải giải quyết {0}.",ISSUE);
add(6,"唯有…方能…","Cách nói trang trọng nêu điều kiện cần.","唯有{0}，方能{1}。","Chỉ khi {0} mới có thể {1}.",NEED);
add(6,"鉴于","Nêu căn cứ đã có để đề xuất hành động.","鉴于{0}的变化，原计划需要重新评估。","Xét sự thay đổi của {0}, kế hoạch ban đầu cần được đánh giá lại.",FACTOR);
add(79,"有赖于","Biểu thị kết quả đạt được nhờ vào điều kiện hoặc sự hỗ trợ.","目标的实现有赖于{0}。","Việc đạt mục tiêu phụ thuộc vào {0}.",bank(`充分准备~sự chuẩn bị đầy đủ
有效沟通~giao tiếp hiệu quả
制度保障~bảo đảm thể chế
科学决策~quyết định khoa học
技术支持~hỗ trợ công nghệ
资源投入~đầu tư nguồn lực
团队协作~phối hợp nhóm
持续改进~cải tiến liên tục
公众参与~sự tham gia của công chúng
严格监督~giám sát nghiêm ngặt`));
add(79,"有别于","Nêu đặc điểm khác biệt so với đối tượng khác.","这种模式有别于{0}。","Mô hình này khác với {0}.",bank(`传统模式~mô hình truyền thống
以往的做法~cách làm trước đây
原有制度~thể chế hiện có
一般方法~phương pháp thông thường
第一种方案~phương án thứ nhất
第二种方案~phương án thứ hai
常规流程~quy trình thông thường
其他机制~cơ chế khác
旧有框架~khung cũ
现行模式~mô hình hiện hành`));
add(79,"不失为","Đánh giá một phương án vẫn có giá trị hoặc là lựa chọn hợp lý.","在处理{0}时，加强沟通不失为一种可行的办法。","Khi xử lý {0}, tăng cường trao đổi vẫn là một cách khả thi.",ISSUE);
add(79,"未尝不可","Nêu phương án đáng cân nhắc, không phải không thể thực hiện.","如果条件允许，尝试新的方法以{0}也未尝不可。","Nếu điều kiện cho phép, thử phương pháp mới để {0} cũng không phải là không thể.",PURPOSE);
add(79,"与其…毋宁…","Cách nói trang trọng ưu tiên lựa chọn ở vế sau.","与其仓促决定{0}，毋宁先开展调查。","Thay vì vội quyết định về {0}, chi bằng tiến hành khảo sát trước.",ISSUE);
add(79,"若非…便…","Giả định phủ định: nếu không có điều kiện trước thì kết quả khác có thể xảy ra.","若非及时处理{0}，项目便可能受到更大影响。","Nếu không xử lý kịp thời {0}, dự án có thể đã chịu ảnh hưởng lớn hơn.",ISSUE);
add(79,"诚如…所言","Dẫn lại ý kiến của người khác một cách trang trọng.","诚如{0}所言，进一步核实是必要的。","Đúng như {0} đã nói, việc xác minh thêm là cần thiết.",bank(`专家~chuyên gia
研究人员~nhà nghiên cứu
负责人~người phụ trách
老师~giáo viên
评审人员~người thẩm định
发言人~người phát ngôn
顾问~cố vấn
作者~tác giả
报告撰写者~người viết báo cáo
与会代表~đại biểu tham dự`));
add(79,"由此可见","Từ căn cứ trước suy ra kết luận.","多项研究均提及{0}。由此可见，有必要进一步探讨该问题。","Nhiều nghiên cứu đều đề cập {0}. Từ đó có thể thấy cần tìm hiểu thêm vấn đề này.",ISSUE);
add(79,"基于","Dựa trên căn cứ để tiến hành phân tích hoặc hành động.","基于{0}，我们提出了以下建议。","Dựa trên {0}, chúng tôi đưa ra các đề xuất sau.",OBJ);
add(79,"立足于","Lấy tình hình thực tế hoặc nguồn lực làm điểm xuất phát.","制定方案必须立足于{0}。","Xây dựng phương án phải xuất phát từ {0}.",bank(`实际情况~tình hình thực tế
客观事实~sự thật khách quan
现有资源~nguồn lực hiện có
本地需求~nhu cầu địa phương
市场环境~môi trường thị trường
现实条件~điều kiện thực tế
已有经验~kinh nghiệm sẵn có
长远目标~mục tiêu dài hạn
调查结果~kết quả khảo sát
具体问题~vấn đề cụ thể`));
add(79,"就…而言","Giới hạn nhận định theo một phương diện cụ thể.","就{0}而言，这个方案仍有改进空间。","Xét về {0}, phương án này vẫn còn chỗ để cải thiện.",ABST);
add(79,"不乏","Nêu sự tồn tại với ý không thiếu.","在这个领域不乏关于{0}的研究。","Trong lĩnh vực này không thiếu nghiên cứu về {0}.",ISSUE);
add(79,"何以","Cách hỏi trang trọng về lý do hoặc cách thức.","这一现象何以与{0}有关？","Vì sao hiện tượng này lại có liên quan đến {0}?",FACTOR);
add(79,"岂能…","Câu hỏi tu từ phản đối mạnh mẽ, thường trong văn viết.","我们岂能忽视{0}？","Sao chúng ta có thể xem nhẹ {0} được?",ISSUE);
add(79,"不无…","Phủ định kép nhẹ, biểu thị có phần hoặc không phải không có.","这种做法对于{0}不无益处。","Cách làm này không phải không có lợi đối với việc {0}.",PURPOSE);


add(1,"好不好？","Câu hỏi chính phản A 不 A để hỏi ý kiến hoặc xin xác nhận.","我们{0}，好不好？","Chúng ta {0}, được không?",B);
add(1,"A 不 A","Lặp vị ngữ khẳng định và phủ định để tạo câu hỏi có/không.","你{0}不{0}{1}？","Bạn có {2} không?",bank(`喝|茶~uống|trà|uống trà
吃|饭~ăn|cơm|ăn cơm
看|书~đọc|sách|đọc sách
买|水果~mua|trái cây|mua trái cây
听|音乐~nghe|nhạc|nghe nhạc
说|汉语~nói|tiếng Trung|nói tiếng Trung
写|汉字~viết|chữ Hán|viết chữ Hán
去|学校~đến|trường|đến trường
做|饭~nấu|cơm|nấu cơm
学|汉语~học|tiếng Trung|học tiếng Trung`));
add(1,"喜欢","喜欢 + danh từ hoặc động từ: biểu thị sở thích.","我喜欢{0}。","Tôi thích {0}.",B);
add(1,"叫","叫 + tên dùng khi giới thiệu tên người.","我叫{0}。","Tôi tên là {0}.",bank(`小明~Tiểu Minh
小红~Tiểu Hồng
王华~Vương Hoa
李娜~Lý Na
张伟~Trương Vĩ
陈芳~Trần Phương
刘洋~Lưu Dương
赵敏~Triệu Mẫn
周林~Chu Lâm
吴杰~Ngô Kiệt`),["我叫 + tên"]);
add(1,"姓","姓 + họ để giới thiệu họ.","我姓{0}。","Tôi họ {0}.",bank(`王~Vương
李~Lý
张~Trương
刘~Lưu
陈~Trần
杨~Dương
赵~Triệu
黄~Hoàng
周~Chu
吴~Ngô`));
add(1,"只","只 đứng trước động từ, giới hạn phạm vi: chỉ.","我只{0}。","Tôi chỉ {0}.",B);
add(1,"先","先 + động từ chỉ hành động làm trước.","我先{0}。","Tôi {0} trước.",B);
add(1,"什么时候","什么时候 hỏi thời điểm thực hiện hành động.","你什么时候{0}？","Khi nào bạn {0}?",B);
add(1,"还是…吧","还是…吧 biểu thị lựa chọn hoặc đề nghị sau khi cân nhắc.","我们还是{0}吧。","Chúng ta vẫn nên {0} thì hơn.",B);
add(1,"好吗？","Câu hỏi mềm dùng để đề nghị hoặc xác nhận sự đồng ý.","我们一起{0}，好吗？","Chúng ta cùng {0}, được không?",B);
add(1,"没 + 动词","没 + động từ phủ định việc đã xảy ra; thường không dùng 了 hoàn thành sau động từ.","我昨天没{0}。","Hôm qua tôi không {0}.",B);
add(1,"动词谓语句","Cấu trúc cơ bản chủ ngữ + động từ + tân ngữ.","我每天{0}。","Tôi {0} mỗi ngày.",B);
add(2,"往 + 方向","往 + phương hướng + động từ chỉ hướng di chuyển.","请往{0}走。","Xin đi về phía {0}.",bank(`东~đông
西~tây
南~nam
北~bắc
前~trước
左边~bên trái
右边~bên phải
里边~bên trong
外边~bên ngoài
前面~phía trước`));
add(2,"有…的时候","Chỉ thời điểm hoặc điều kiện khi có một trạng thái.","有时间的时候，我喜欢{0}。","Khi có thời gian, tôi thích {0}.",B);
add(2,"快…了","快…了 diễn tả thời điểm hoặc việc sắp đến.","快到{0}了。","Sắp đến {0} rồi.",TIME);
add(3,"即使…也…","Ngay cả khi điều kiện bất lợi xảy ra, kết quả vẫn không thay đổi.","即使{0}，{1}。","Ngay cả khi {0}, {1}.",CONCESS.map(([c,v])=>[[c[0],c[1].replace("仍然","也")],v]));
add(4,"不但…而且…","Liên từ tăng tiến: vế thứ hai bổ sung đặc điểm hoặc ý nghĩa.","这个方案不但{0}，而且{1}。","Phương án này không những {0} mà còn {1}.",BOTH);
add(4,"然而","然而 nối hai ý tương phản, thường dùng văn viết.","这个方案有不少优点，然而在{0}方面还需改进。","Phương án này có nhiều ưu điểm, tuy nhiên vẫn cần cải tiến về {0}.",ABST);
add(5,"不但不…反而…","Nêu kết quả ngược lại hoàn toàn so với mong đợi.","这种做法不但不能解决{0}，反而可能使问题更加严重。","Cách làm này không những không thể giải quyết {0}, mà ngược lại có thể làm vấn đề nghiêm trọng hơn.",ISSUE);
add(5,"以…为目标","Chỉ mục tiêu hướng tới của một hoạt động.","我们以{0}为目标，不断改进工作方法。","Chúng tôi lấy việc {0} làm mục tiêu, không ngừng cải tiến phương pháp làm việc.",PURPOSE);
add(6,"因而","Nối nguyên nhân với hệ quả, sắc thái văn viết.","{0}，因而{1}。","{0}, do đó {1}.",CAUSE);
add(6,"一则…二则…","Nêu lần lượt hai lý do hoặc hai phương diện.","我们选择这一方案，一则可以{0}，二则便于后续管理。","Chúng tôi chọn phương án này, một là có thể {0}, hai là thuận tiện cho quản lý về sau.",PURPOSE);
add(79,"尽管…仍然…","Thừa nhận sự thật bất lợi nhưng khẳng định kết quả vẫn giữ nguyên.","尽管{0}，{1}。","Mặc dù {0}, {1}.",CONCESS);
add(79,"在…前提下","Nêu điều kiện tiên quyết hoặc giới hạn cho một hành động.","在保证{0}的前提下，可以适当调整方案。","Với điều kiện đảm bảo {0}, có thể điều chỉnh phương án phù hợp.",ABST);
add(79,"只有…才…","Điều kiện cần trong lập luận: chỉ khi đáp ứng điều kiện thì mới có khả năng đạt kết quả.","只有{0}，才有可能{1}。","Chỉ khi {0} mới có khả năng {1}.",NEED);
add(79,"即使…也…","Nhượng bộ giả định, kết quả vẫn không thay đổi.","即使{0}，{1}。","Ngay cả khi {0}, {1}.",CONCESS.map(([c,v])=>[[c[0],c[1].replace("仍然","也")],v]));

window.HSK_GRAMMAR_V23=rows;
})();