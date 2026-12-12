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
add(1,"这 / 那","这 chỉ vật gần, 那 chỉ vật xa; có thể đi với lượng từ.","这是{0}。","Đây là {0}.",F);
add(1,"这些 / 那些","这些 và 那些 chỉ nhiều đối tượng gần hoặc xa.","这些是我的{0}。","Những {0} này là của tôi.",E,["这些"]);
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
add(1,"多少","多少 hỏi số lượng hoặc giá tiền.","这个{0}多少钱？","{0} này bao nhiêu tiền?",E);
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
add(1,"去 + 地点 + 动词","Câu liên động: đi đến một nơi để thực hiện hành động.","我去{0}等你。","Tôi đến {0} để đợi bạn.",D,["去 + địa điểm + động từ"]);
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
add(2,"过","Động từ + 过 chỉ trải nghiệm đã từng có.","我去过{0}。","Tôi từng đến {0}.",D,["động từ + 过 diễn tả trải nghiệm"]);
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
add(2,"动词 + 动词","Lặp động từ đơn âm biểu thị thử làm hoặc hành động ngắn.","你可以{0}{0}。","Bạn có thể {0} thử một chút.",NEG);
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
add(3,"动词 + 来/去","来 hướng về người nói, 去 hướng ra xa.","请把{0}拿过来。","Hãy mang {0} lại đây.",E,["Động từ + 来/去"]);
add(3,"动词 + 得/不 + 到","Bổ ngữ khả năng biểu thị có thể hoặc không thể đạt kết quả.","我找不到{0}。","Tôi không tìm thấy {0}.",E);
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
add(3,"对…感兴趣","对 + đối tượng + 感兴趣: có hứng thú với.","我对{0}感兴趣。","Tôi hứng thú với {0}.",PROCESS);
add(3,"跟…一样","跟…一样 biểu thị giống nhau.","{0}跟{1}一样{2}。","{0} {2} giống như {1}.",K);
add(3,"除了…还…","Ngoài đối tượng/hành động đầu, còn có thêm điều khác.","除了{0}，我还喜欢{1}。","Ngoài {0}, tôi còn thích {1}.",SIM);
add(3,"一…也/都不…","Số lượng tối thiểu + 也/都 + phủ định: không một chút/đơn vị nào.","我一个{0}也没有。","Tôi không có một {0} nào.",bank(`苹果~quả táo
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
add(3,"动词 + 了 + 就 + 动词","Việc thứ hai diễn ra sau khi việc đầu hoàn thành.","我{0}以后就{1}。","Tôi {0} xong thì {1}.",ACTION,["Động từ 1 + 了 + 就 + động từ 2"]);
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
add(3,"动词 + 得很…","得 sau động từ giới thiệu bổ ngữ mức độ.","他{0}，做得很{1}。","Anh ấy {0}, làm rất {1}.",bank(`工作|认真~làm việc|nghiêm túc
写报告|仔细~viết báo cáo|cẩn thận
做作业|认真~làm bài tập|nghiêm túc
准备材料|充分~chuẩn bị hồ sơ|đầy đủ
整理资料|细致~sắp xếp tài liệu|tỉ mỉ
安排活动|周到~sắp xếp hoạt động|chu đáo
设计方案|好~thiết kế phương án|tốt
检查设备|仔细~kiểm tra thiết bị|cẩn thận
打扫房间|好~dọn phòng|tốt
记录数据|准确~ghi dữ liệu|chính xác`));
// HSK 4.
add(4,"不仅…而且…","Hai vế tăng tiến, bổ sung đặc điểm hoặc lợi ích.","这个方案不仅{0}，而且{1}。","Phương án này không chỉ {0} mà còn {1}.",BOTH);
add(4,"既…又…","既…又… nối hai đặc điểm cùng tồn tại.","这个方案既{0}又{1}。","Phương án này vừa {0} vừa {1}.",BOTH);
add(4,"无论…都…","无论 nêu các khả năng, 都 nêu kết quả không thay đổi.","无论{0}如何变化，我们都要认真分析。","Dù {0} thay đổi thế nào, chúng ta đều phải phân tích nghiêm túc.",FACTOR);
add(4,"即使…也…","Nhượng bộ giả định: ngay cả khi có trở ngại, kết quả vẫn giữ nguyên.","即使{0}，{1}。","Ngay cả khi {0}, {1}.",CONCESS);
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
add(4,"按照","按照 + căn cứ, rồi thực hiện hành động.","请按照{0}进行调整。","Hãy điều chỉnh theo {0}.",OBJ,["按照 + căn cứ + hành động"]);
add(4,"根据","根据 + căn cứ: dựa trên dữ liệu hoặc thông tin để nhận định.","我们根据{0}作出判断。","Chúng tôi đưa ra nhận định dựa trên {0}.",OBJ);
add(4,"对…来说","Đối với ai đó hoặc một nhóm người.","对{0}来说，时间很重要。","Đối với {0}, thời gian rất quan trọng.",PEOPLE);
add(4,"通过","通过 + phương thức để đạt mục tiêu.","我们通过{0}积累经验。","Chúng tôi tích lũy kinh nghiệm thông qua {0}.",PROCESS,["通过…"]);
add(4,"为了…","为了 nêu mục đích, thường đứng trước hành động.","为了{0}，我们改进了工作方法。","Để {0}, chúng tôi đã cải tiến phương pháp làm việc.",PURPOSE);
add(4,"让","让 + người + động từ: cho phép hoặc khiến ai làm gì.","这项活动让{0}有机会交流。","Hoạt động này giúp {0} có cơ hội trao đổi.",PEOPLE,["让 + người + động từ"]);
add(4,"使","使 + đối tượng + kết quả, thường dùng trong văn viết.","这项措施使我们能够{0}。","Biện pháp này giúp chúng tôi có thể {0}.",PURPOSE,["使 + đối tượng + kết quả"]);
add(4,"随着","随着 + sự thay đổi, nêu tình huống đi kèm.","随着{0}的{1}，原来的计划需要调整。","Cùng với việc {0} {1}, kế hoạch ban đầu cần điều chỉnh.",INCREASE,["随着…"]);
add(4,"不一定","Không nhất định/không chắc chắn; phủ định tính tất yếu.","这个方法不一定能{0}。","Phương pháp này chưa chắc có thể {0}.",PURPOSE);
add(4,"反而","Phản lại điều thường kỳ vọng.","这种做法不仅没有解决{0}，反而使情况更复杂。","Cách làm này không những không giải quyết {0}, trái lại còn khiến tình hình phức tạp hơn.",ISSUE);
add(4,"尽管…还是…","尽管 nêu sự thật bất lợi, 还是 nêu hành động vẫn tiếp tục.","尽管{0}，{1}。","Dù {0}, {1}.",CONCESS);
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
add(4,"来得及 / 来不及","来得及 biểu thị còn kịp thời gian làm việc gì; 来不及 biểu thị không kịp.","现在还来得及{0}。","Bây giờ vẫn còn kịp {0}.",B);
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
add(5,"借助","借助 + công cụ hoặc nguồn hỗ trợ để thực hiện việc gì.","我们可以借助{0}了解实际情况。","Chúng tôi có thể nhờ đến {0} để hiểu tình hình thực tế.",OBJ,["借助…"]);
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
add(79,"按照…进行…","Nêu căn cứ và cách thực hiện công việc.","应按照{0}进行必要的调整。","Cần tiến hành điều chỉnh cần thiết theo {0}.",OBJ);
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
add(79,"不宜以…概括…","Nêu giới hạn của cách khái quát hóa.","不宜以单一指标概括{0}的整体情况。","Không nên dùng một chỉ số duy nhất để khái quát tình hình tổng thể về {0}.",ABST);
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
add(79,"与其说…不如说…","Điều chỉnh cách diễn giải: cách nói sau chính xác hơn cách nói trước.","与其说这是{0}，不如说这是多种因素共同作用的结果。","Thay vì nói đây là {0}, đúng hơn là kết quả tác động đồng thời của nhiều yếu tố.",ISSUE);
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
add(79,"换言之","Diễn đạt lại ý vừa nêu bằng cách khác.","我们必须重视{0}。换言之，不能只追求短期效果。","Chúng ta phải coi trọng {0}. Nói cách khác, không thể chỉ chạy theo hiệu quả ngắn hạn.",ABST);
window.HSK_GRAMMAR_V23=rows;
})();