(function(){
"use strict";
var root=document.getElementById("app");
var KEYS={credits:"Bản quyền & thông tin",home:"Trang chủ",roadmap:"Lộ trình","textbook-lesson":"Bài học",discover:"Khám phá","word-set":"Bộ từ","pack-practice":"Luyện bộ từ",vocab:"Từ vựng",flashcards:"Flashcard",listening:"Luyện nghe",grammar:"Ngữ pháp",exam:"Luyện đề",games:"Game học tập",leaderboard:"Bảng xếp hạng",progress:"Tiến độ",pro:"Gói Premium",checkout:"Thanh toán",account:"Tài khoản", "payment-status":"Trạng thái thanh toán",settings:"Cài đặt"};
var NAV=[["home","home"],["roadmap","map"],["vocab","book"],["discover","layers"],["flashcards","cards"],["listening","headphones"],["grammar","layers"],["exam","clipboard"],["games","game"],["leaderboard","trophy"],["progress","chart"],["pro","star"],["account","user"],["settings","settings"]];
var PATHS={
sparkles:'<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z"/><path d="m19 17 .7 2.3L22 20l-2.3.7L19 23l-.7-2.3L16 20l2.3-.7z"/><path d="M5 2l.7 1.9L8 5l-2.3.7L5 8l-.7-2.3L2 5l2.3-1.1z"/>',
home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
book:'<path d="M12 7v14m0-14C10 5 7 4 3 4v15c4 0 7 1 9 3 2-2 5-3 9-3V4c-4 0-7 1-9 3z"/>',
cards:'<rect x="7" y="4" width="15" height="15" rx="2"/><path d="M4 8H3a1 1 0 0 0-1 1v11a2 2 0 0 0 2 2h13a1 1 0 0 0 1-1"/>',
headphones:'<path d="M3 14v-3a9 9 0 0 1 18 0v3"/><rect x="2" y="13" width="5" height="8" rx="2"/><rect x="17" y="13" width="5" height="8" rx="2"/>',
mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5m-4 0h8"/>',
pen:'<path d="m14 6 4 4M4 20l5-.8L20 8a2.8 2.8 0 0 0-4-4L5 15z"/>',
layers:'<path d="m12 2 10 6-10 6L2 8zM2 12l10 6 10-6M2 16l10 6 10-6"/>',
clipboard:'<rect x="5" y="4" width="14" height="18" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="m9 14 2 2 4-5"/>',
game:'<path d="M7 10h10a5 5 0 0 1 4.8 4l1.1 5a2 2 0 0 1-3.1 2l-3.3-2H7.5l-3.3 2a2 2 0 0 1-3.1-2l1.1-5A5 5 0 0 1 7 10z"/><path d="M7 13v5m-2.5-2.5h5M16 14h.01M19 16h.01"/>',
trophy:'<path d="M7 3h10v8a5 5 0 0 1-10 0zM7 5H3v3a4 4 0 0 0 4 4m10-7h4v3a4 4 0 0 1-4 4M12 16v4M8 21h8"/>',
chart:'<path d="M4 20v-6m5 6V8m5 12V4m5 16v-9"/>',
settings:'<path d="M4 7h9m4 0h3M4 17h3m4 0h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',chevron:'<path d="m9 18 6-6-6-6"/>',
check:'<path d="m4 12 5 5L20 6"/>',lock:'<rect x="5" y="11" width="14" height="11" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
play:'<path d="m8 5 11 7-11 7z"/>',audio:'<path d="M11 5 6 9H3v6h3l5 4zM15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
fire:'<path d="M12 22c5 0 8-3.5 8-8 0-3-1-5-4-8 .2 4-2 4-2 4-1-2-2-5-3-8-3 5-7 7-7 12 0 4.5 3 8 8 8z"/><path d="M12 22c2.2 0 4-1.7 4-4 0-1.6-.8-2.5-2-3.8-.2 1.8-1.1 2.2-2 2.4-1-1.3-1.4-2.4-2-3.5-1.4 2-2 3.1-2 4.9 0 2.3 1.8 4 4 4z"/>',
star:'<path d="m12 2 3.1 6.4 7.1 1-5.1 5 1.2 7-6.3-3.3-6.3 3.3 1.2-7-5.1-5 7.1-1z"/>',
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 22a8 8 0 0 1 16 0"/>',
menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',close:'<path d="M5 5l14 14M19 5 5 19"/>',
download:'<path d="M12 3v13m-5-5 5 5 5-5M4 18v3h16v-3"/>',
upload:'<path d="M12 17V4m-5 5 5-5 5 5M4 18v3h16v-3"/>',
refresh:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5 9a8 8 0 0 1 14-2l1 5M4 12l1 5a8 8 0 0 0 14-2"/>',
info:'<circle cx="12" cy="12" r="10"/><path d="M12 11v5m0-8h.01"/>',
list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'
};
function ic(k){return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+(PATHS[k]||PATHS.star)+'</svg>';}
function panda(){return '<img src="hsk-duck-logo.webp?v=duck2" alt="Linh vật HSK Duck" style="width:100%;height:100%;object-fit:contain">';}
function scenery(){return '<svg class="scene" viewBox="0 0 360 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M0 106Q39 28 78 80Q123 14 164 82Q211 26 250 79Q301 31 360 94v46H0Z" fill="#f7e9d9"/><path d="M0 121Q60 64 100 105Q155 55 218 104Q283 67 360 111v29H0Z" fill="#efd8b7"/><path d="M0 126Q83 104 158 128Q261 99 360 119v21H0Z" fill="#d5a56d"/><path d="M235 121h80V77h-80z" fill="#f9cb77"/><path d="M232 78h87l-19-13h-50z" fill="#e8883d"/><path d="M249 64h57V47h-57z" fill="#f4cc7b"/><path d="M246 48h63l-15-11h-33z" fill="#e48838"/><path d="M267 36h29l-8-9h-13z" fill="#eda651"/><path d="M261 89h7v32h-7zm21 0h7v32h-7z" fill="#bf663c"/><path d="M246 122h60v5h-60z" fill="#df925d"/><circle cx="218" cy="108" r="22" fill="#a7354c"/><circle cx="337" cy="116" r="24" fill="#7b1732"/></svg>';}
var W=[
["你好","nǐ hǎo","xin chào",1,"Giao tiếp","你好！很高兴认识你。"],
["谢谢","xiè xie","cảm ơn",1,"Giao tiếp","谢谢你的帮助。"],
["再见","zài jiàn","tạm biệt",1,"Giao tiếp","老师，再见！"],
["对不起","duì bu qǐ","xin lỗi",1,"Giao tiếp","对不起，我来晚了。"],
["没关系","méi guān xi","không sao",1,"Giao tiếp","没关系，我们等你。"],
["请","qǐng","xin mời",1,"Giao tiếp","请坐。"],
["是","shì","là, đúng",1,"Cơ bản","我是学生。"],
["不","bù","không",1,"Cơ bản","我不喝咖啡。"],
["有","yǒu","có",1,"Cơ bản","我有一本书。"],
["我","wǒ","tôi",1,"Cơ bản","我学习汉语。"],
["你","nǐ","bạn",1,"Cơ bản","你好吗？"],
["他","tā","anh ấy",1,"Cơ bản","他是我的朋友。"],
["她","tā","cô ấy",1,"Cơ bản","她喜欢音乐。"],
["我们","wǒ men","chúng tôi",1,"Cơ bản","我们一起学习。"],
["他们","tā men","họ",1,"Cơ bản","他们在学校。"],
["老师","lǎo shī","giáo viên",1,"Trường học","老师很友好。"],
["学生","xué sheng","học sinh",1,"Trường học","我是大学生。"],
["学校","xué xiào","trường học",1,"Trường học","学校很大。"],
["学习","xué xí","học tập",1,"Trường học","我喜欢学习中文。"],
["书","shū","sách",1,"Trường học","这本书很有意思。"],
["中国","Zhōng guó","Trung Quốc",1,"Địa điểm","我想去中国。"],
["北京","Běi jīng","Bắc Kinh",1,"Địa điểm","北京是中国的首都。"],
["家","jiā","nhà, gia đình",1,"Gia đình","我家有四个人。"],
["妈妈","mā ma","mẹ",1,"Gia đình","妈妈在做饭。"],
["爸爸","bà ba","bố",1,"Gia đình","爸爸喜欢喝茶。"],
["朋友","péng you","bạn bè",1,"Gia đình","他是我的好朋友。"],
["水","shuǐ","nước",1,"Ăn uống","我想喝水。"],
["茶","chá","trà",1,"Ăn uống","你喜欢喝茶吗？"],
["米饭","mǐ fàn","cơm",1,"Ăn uống","中午吃米饭。"],
["吃","chī","ăn",1,"Ăn uống","你吃什么？"],
["喝","hē","uống",1,"Ăn uống","我喝一杯水。"],
["买","mǎi","mua",1,"Mua sắm","我想买这本书。"],
["钱","qián","tiền",1,"Mua sắm","这个多少钱？"],
["多少","duō shao","bao nhiêu",1,"Mua sắm","你有多少本书？"],
["大","dà","to, lớn",1,"Miêu tả","这只熊猫很大。"],
["小","xiǎo","nhỏ",1,"Miêu tả","我的猫很小。"],
["好","hǎo","tốt",1,"Miêu tả","今天天气很好。"],
["今天","jīn tiān","hôm nay",1,"Thời gian","今天是星期六。"],
["明天","míng tiān","ngày mai",1,"Thời gian","明天见！"],
["昨天","zuó tiān","hôm qua",1,"Thời gian","昨天我很忙。"],
["现在","xiàn zài","bây giờ",1,"Thời gian","现在几点？"],
["时间","shí jiān","thời gian",2,"Thời gian","我没有时间。"],
["因为","yīn wèi","bởi vì",2,"Ngữ pháp","因为下雨，所以我在家。"],
["所以","suǒ yǐ","cho nên",2,"Ngữ pháp","我很累，所以想休息。"],
["但是","dàn shì","nhưng",2,"Ngữ pháp","我喜欢茶，但是不喜欢咖啡。"],
["已经","yǐ jīng","đã",2,"Thời gian","我已经吃饭了。"],
["觉得","jué de","cảm thấy, nghĩ rằng",2,"Giao tiếp","我觉得中文很有趣。"],
["希望","xī wàng","hy vọng",2,"Giao tiếp","希望你考试成功。"],
["准备","zhǔn bèi","chuẩn bị",2,"Học tập","我在准备考试。"],
["考试","kǎo shì","kỳ thi",2,"Học tập","明天有一个考试。"],
["旅游","lǚ yóu","du lịch",2,"Du lịch","我喜欢旅游。"],
["旅行","lǚ xíng","chuyến đi, du lịch",2,"Du lịch","这次旅行很开心。"],
["火车","huǒ chē","tàu hỏa",2,"Du lịch","坐火车去北京。"],
["飞机","fēi jī","máy bay",2,"Du lịch","飞机几点起飞？"],
["机场","jī chǎng","sân bay",2,"Du lịch","我们去机场。"],
["工作","gōng zuò","công việc",2,"Công việc","我在一家银行工作。"],
["公司","gōng sī","công ty",2,"Công việc","这家公司很大。"],
["同事","tóng shì","đồng nghiệp",2,"Công việc","我的同事很友好。"],
["重要","zhòng yào","quan trọng",3,"Công việc","这个问题很重要。"],
["比较","bǐ jiào","khá, so sánh",3,"Ngữ pháp","这本书比较容易。"],
["如果","rú guǒ","nếu",3,"Ngữ pháp","如果有时间，我会去。"],
["虽然","suī rán","tuy rằng",3,"Ngữ pháp","虽然很忙，但是我很开心。"],
["特别","tè bié","đặc biệt",3,"Miêu tả","这里的风景特别美。"],
["解决","jiě jué","giải quyết",3,"Công việc","我们要解决这个问题。"],
["理解","lǐ jiě","hiểu",3,"Học tập","我理解你的意思。"],
["提高","tí gāo","nâng cao",3,"Học tập","我想提高听力水平。"],
["锻炼","duàn liàn","rèn luyện",3,"Sức khỏe","每天锻炼身体。"],
["健康","jiàn kāng","sức khỏe, khỏe mạnh",3,"Sức khỏe","健康很重要。"],
["环境","huán jìng","môi trường",3,"Cuộc sống","保护环境很重要。"],
["发展","fā zhǎn","phát triển",3,"Công việc","城市发展得很快。"]
].map(function(w,i){return {id:i,h:w[0],p:w[1],v:w[2],level:w[3],topic:w[4],ex:w[5]};});
var GRAMMAR=[
{title:"是: câu giới thiệu",structure:"A + 是 + B",ex:"我是学生。",vi:"Tôi là học sinh.",hint:"Dùng 是 để nói A là B.",q:"Chọn câu đúng: Tôi là giáo viên.",opts:["我是老师。","我有老师。","我不老师。"],a:0},
{title:"不: phủ định",structure:"不 + động từ / tính từ",ex:"我不喝茶。",vi:"Tôi không uống trà.",hint:"Đặt 不 trước động từ.",q:"Chọn câu đúng: Tôi không uống cà phê.",opts:["我喝不咖啡。","我不喝咖啡。","我咖啡不喝。"],a:1},
{title:"吗: câu hỏi có/không",structure:"Câu kể + 吗？",ex:"你是学生吗？",vi:"Bạn có phải học sinh không?",hint:"Thêm 吗 ở cuối câu kể.",q:"Bạn có thích tiếng Trung không?",opts:["你喜欢汉语吗？","吗你喜欢汉语？","你吗喜欢汉语？"],a:0},
{title:"很: mức độ",structure:"Chủ ngữ + 很 + tính từ",ex:"今天很热。",vi:"Hôm nay rất nóng.",hint:"很 thường nối chủ ngữ với tính từ.",q:"Chọn câu tự nhiên: Cô ấy rất vui.",opts:["她很高兴。","她是很高兴。","很她高兴。"],a:0},
{title:"比: so sánh",structure:"A + 比 + B + tính từ",ex:"我比他高。",vi:"Tôi cao hơn anh ấy.",hint:"Không đặt 很 ngay sau 比 trong cấu trúc so sánh thông thường.",q:"Chọn câu đúng: Tôi cao hơn anh ấy.",opts:["我高比他。","我比他高。","我比很他高。"],a:1},
{title:"因为…所以…",structure:"因为 + nguyên nhân， 所以 + kết quả",ex:"因为下雨，所以我不出去。",vi:"Vì trời mưa nên tôi không ra ngoài.",hint:"Hai vế lần lượt nêu nguyên nhân và kết quả.",q:"Điền từ: ____ 下雨，____ 我在家。",opts:["虽然 / 但是","如果 / 就","因为 / 所以"],a:2},
{title:"了: hoàn thành / thay đổi",structure:"Động từ + 了 (một số cách dùng)",ex:"我吃饭了。",vi:"Tôi ăn cơm rồi.",hint:"了 có nhiều chức năng; không phải cứ hành động quá khứ đều phải có 了.",q:"Câu nào biểu thị đã ăn rồi?",opts:["我吃饭了。","我吃饭吗？","我不吃饭。"],a:0},
{title:"如果…就…",structure:"如果 + điều kiện，就 + kết quả",ex:"如果你有时间，我们就去。",vi:"Nếu bạn có thời gian thì chúng ta đi.",hint:"Nêu điều kiện và kết quả có thể xảy ra.",q:"Điền từ: ____ 明天下雨，我们 ____ 不去。",opts:["因为 / 所以","如果 / 就","虽然 / 但是"],a:1}
];
var EXAMS=[
{q:"'你好' có nghĩa là gì?",opts:["Tạm biệt","Xin chào","Cảm ơn","Không sao"],a:1,ex:"你好 (nǐ hǎo) là lời chào thông dụng.",tag:"Từ vựng"},
{q:"'谢谢' nghĩa là gì?",opts:["Cảm ơn","Xin lỗi","Chào buổi sáng","Vâng"],a:0,ex:"谢谢 (xiè xie) nghĩa là cảm ơn.",tag:"Từ vựng"},
{q:"Chọn câu tiếng Trung: Tôi là học sinh.",opts:["我有学生。","我是学生。","我去学生。","我不学生。"],a:1,ex:"我是学生。 dùng cấu trúc A + 是 + B.",tag:"Ngữ pháp"},
{q:"'明天' chỉ thời điểm nào?",opts:["Hôm nay","Hôm qua","Ngày mai","Bây giờ"],a:2,ex:"明天 = ngày mai; 今天 = hôm nay; 昨天 = hôm qua.",tag:"Từ vựng"},
{q:"Điền từ: 你___学生吗？",opts:["有","是","喝","买"],a:1,ex:"是 là động từ liên kết trong câu 你是学生吗？",tag:"Ngữ pháp"},
{q:"'飞机' có nghĩa là gì?",opts:["Tàu hỏa","Xe buýt","Sân bay","Máy bay"],a:3,ex:"飞机 (fēi jī) là máy bay.",tag:"Từ vựng"},
{q:"Chọn cấu trúc so sánh đúng.",opts:["我比他高。","我高比他。","比我他高。","我比很他高。"],a:0,ex:"A + 比 + B + tính từ là cấu trúc so sánh cơ bản.",tag:"Ngữ pháp"},
{q:"'考试' có nghĩa là gì?",opts:["Bài học","Kỳ thi","Giáo viên","Trường học"],a:1,ex:"考试 (kǎo shì) là kỳ thi hoặc thi cử.",tag:"Từ vựng"},
{q:"Chọn cặp liên từ chỉ nguyên nhân và kết quả.",opts:["虽然…但是…","如果…就…","因为…所以…","一边…一边…"],a:2,ex:"因为…所以… = bởi vì…cho nên…",tag:"Ngữ pháp"},
{q:"'健康' gần nghĩa nhất với?",opts:["Khỏe mạnh","Quan trọng","Đặc biệt","Phát triển"],a:0,ex:"健康 (jiàn kāng) nói về sức khỏe, khỏe mạnh.",tag:"Từ vựng"}
];
var LISTEN=[
{h:"你好！很高兴认识你。",hint:"Lời chào khi gặp người mới.",p:"nǐ hǎo, hěn gāo xìng rèn shi nǐ",v:"Xin chào! Rất vui được gặp bạn."},
{h:"明天我们一起去学校。",hint:"Một kế hoạch cho ngày mai.",p:"míng tiān wǒ men yì qǐ qù xué xiào",v:"Ngày mai chúng ta cùng đến trường."},
{h:"我想买一本中文书。",hint:"Một người muốn mua thứ gì đó.",p:"wǒ xiǎng mǎi yì běn zhōng wén shū",v:"Tôi muốn mua một cuốn sách tiếng Trung."},
{h:"因为今天下雨，所以我在家学习。",hint:"Nguyên nhân và kết quả.",p:"yīn wèi jīn tiān xià yǔ, suǒ yǐ wǒ zài jiā xué xí",v:"Vì hôm nay trời mưa nên tôi học ở nhà."}
];

/* Tích hợp nội dung bài học ngay vào các mô-đun học cũ.
   Nguồn PDF đa phần là ảnh scan, nên chỉ phân loại CHỦ ĐỀ từ thư mục Drive.
   Hội thoại, từ, giải thích và quiz bên dưới là bản biên soạn mới, không phải
   nguyên văn bài học hay đề thi được cấp phép. */
var STUDY=window.HSK_STUDY_CONTENT||{lessons:[],levels:[],grouped:{}};
var STUDY_LESSONS=STUDY.lessons||[];
var originalListenCount=LISTEN.length;
function studyFree(item){return !billingGate()||!!item?.free;}
function studyLessonCount(level){
 return STUDY_LESSONS.filter(function(l){return hskSameLevel(l.level,level);}).length;
}
function studyWordPool(level){var n=hskVocabLevel(level);return HSK_IMPORTED_WORDS.filter(function(w){return w.level===n;}).slice(0,150);}
function studyLevelsBar(){
 return '<div class="study-level-tabs">'+[1,2,3,4,5,6,7].map(function(l){
  var current=hskSameLevel(state.level,l);
  return '<button type="button" class="study-level-tab'+(current?' active':'')+'" data-action="level" data-id="'+l+'" aria-pressed="'+current+'">'+hskVocabLabel(l)+'</button>';
 }).join("")+'</div>';
}
(function appendStudyContent(){
 var seen=new Set(W.map(function(w){return w.h;}));
 STUDY_LESSONS.forEach(function(lesson,i){
   lesson.globalIndex=i;
   lesson.vocab.forEach(function(v){
     if(seen.has(v[0]))return;
     seen.add(v[0]);
     W.push({id:W.length,h:v[0],p:v[1],v:v[2],
       level:lesson.level,topic:lesson.topic,
       free:!!lesson.free,
       ex:(lesson.dialogue[0]||[])[0]||v[0]});
   });
   GRAMMAR.push({
     title:lesson.grammar,structure:lesson.grammar,
     ex:lesson.dialogue[0][0],vi:lesson.dialogue[0][1],
     hint:lesson.rule,q:lesson.question,opts:lesson.options,a:lesson.answer,
     level:lesson.level,free:!!lesson.free
   });
   LISTEN.push({
     h:lesson.dialogue.map(function(d){return d[0];}).join(" "),
     hint:hskVocabLabel(lesson.level)+" · "+lesson.title+" · hội thoại",
     p:"",v:lesson.dialogue.map(function(d){return d[1];}).join(" "),
     level:lesson.level,free:!!lesson.free
   });
   var meanings=STUDY_LESSONS.filter(function(other){return other.level===lesson.level;})
      .flatMap(function(other){return other.vocab.map(function(v){return v[2];});});
   lesson.vocab.forEach(function(v,n){
      var distractors=meanings.filter(function(z){return z!==v[2];}).slice((i+n)%Math.max(1,meanings.length));
      distractors=distractors.concat(meanings.filter(function(z){return z!==v[2];}));
      distractors=Array.from(new Set(distractors)).slice(0,3);
      if(distractors.length<3)return;
      var a=(i+n)%4,options=distractors.slice();
      options.splice(a,0,v[2]);
      EXAMS.push({q:"“"+v[0]+"” có nghĩa là gì?",opts:options,a,
        ex:v[0]+" ("+v[1]+") nghĩa là "+v[2]+".",
        tag:hskVocabLabel(lesson.level)+" · "+lesson.topic,level:lesson.level});
   });
 });
})();
function studyOpenLesson(index){
 var lesson=STUDY_LESSONS[index];
 if(!lesson)return;
 if(!studyFree(lesson)){go("pro");return;}
 courseIndex=index;courseChoice=-1;courseQuizPos=0;state.level=hskUILevel(lesson.level);vocabLevel=hskVocabLevel(lesson.level);save();
 try{sessionStorage.setItem("hsk-panda-course",String(index));}catch(_){}
 go("course-lesson");
}
function expandedLessonPage(l){
 var pos=courseQuizPos,q=l.quiz[pos]||l.quiz[0],answered=courseChoice>=0,correct=answered&&courseChoice===q.answer,done=(state.courseDone||[]).includes(l.id),last=pos===l.quiz.length-1;
 var list=STUDY_LESSONS.filter(x=>hskSameLevel(x.level,l.level)),num=list.findIndex(x=>x.id===l.id)+1;
 return head(hskVocabLabel(l.level)+" · "+esc(l.title),"Chủ đề: "+esc(l.topic)+" · Từ vựng và ngữ cảnh giao tiếp.")
 +'<div class="study-lesson-head"><span class="study-pill">Bài '+num+' / '+list.length+'</span><span class="study-pill '+(done?'completed':'')+'">'+(done?'✓ Đã hoàn thành':'Bài học mở rộng')+'</span>'+button("Quay lại lộ trình","nav",'data-to="roadmap"',"sm secondary")+'</div>'
 +'<div class="study-lesson-layout"><section class="panel study-lesson-section"><h2>Mẫu câu và hội thoại</h2><p class="small-note">Nghe từng câu, đọc lại và đối chiếu nghĩa.</p>'+l.dialogue.map((d,i)=>'<div class="study-dialogue"><div class="study-dialogue-line"><strong>'+esc(d[0])+'</strong>'+button("Nghe","studySpeak",'data-id="'+l.globalIndex+'" data-line="'+i+'"',"sm secondary")+'</div><p>'+esc(d[1])+'</p></div>').join("")+'</section>'
 +'<section class="panel study-lesson-section"><h2>Ngữ pháp trọng tâm</h2><div class="study-pattern">'+esc(l.grammar)+'</div><p>'+esc(l.rule)+'</p><p class="small-note">Đọc mẫu câu và tự đặt thêm một câu tương tự.</p>'+button("Luyện nghe và chép","topicListen",'data-id="'+l.globalIndex+'"',"secondary")+'</section></div>'
 +'<section class="panel study-lesson-section"><div class="study-section-heading"><h2>Từ vựng trọng tâm</h2><span>'+l.vocab.length+' từ</span></div><div class="study-word-grid">'+l.vocab.map((v,i)=>'<div class="study-word-card"><b>'+esc(v[0])+'</b><span>'+esc(v[1])+'</span><p>'+esc(v[2])+'</p><div class="topic-word-actions">'+button("Nghe","speak",'data-id="'+l.wordIds[i]+'"',"sm secondary")+button(state.learned.includes(l.wordIds[i])?"✓ Đã học":"Đã nhớ","learn",'data-id="'+l.wordIds[i]+'" '+(state.learned.includes(l.wordIds[i])?"disabled":""),"sm secondary")+'</div></div>').join("")+'</div><div class="study-shortcuts">'+button("Ôn Flashcard bài này","topicFlash",'data-id="'+l.globalIndex+'"',"secondary")+button("Tra cứu từ vựng","nav",'data-to="vocab"',"secondary")+'</div></section>'
 +'<section class="panel study-lesson-section topic-quiz"><div class="study-section-heading"><h2>Kiểm tra cuối bài</h2><span>Câu '+(pos+1)+' / '+l.quiz.length+'</span></div><div class="bar"><span style="width:'+pct(pos+(correct?1:0),l.quiz.length)+'%"></span></div><p class="small-note">Trả lời đúng từng câu để hoàn thành. Có thể thử lại khi sai.</p><p><b>'+esc(q.question)+'</b></p><div class="study-quiz-options">'+q.options.map((opt,i)=>'<button class="answer '+(answered?(i===q.answer?'correct':i===courseChoice?'wrong':''):'')+'" data-action="studyAnswer" data-id="'+i+'" '+(answered?'disabled':'')+'>'+String.fromCharCode(65+i)+'. '+esc(opt)+'</button>').join("")+'</div>'
 +(answered?'<div class="feedback '+(correct?'':'error')+'" role="status"><strong>'+(correct?'✓ Chính xác':'✕ Chưa đúng')+'</strong><p>'+esc(q.why)+'</p></div>':'')
 +'<div class="study-shortcuts">'+(answered&&!correct?button("Thử lại câu này","studyRetry","","secondary"):"")+(correct&&!last?button("Câu tiếp theo","topicQuizNext","",""):"")+(correct&&last?'<span class="study-pill completed">✓ Hoàn thành bài</span>'+button("Bài tiếp theo","studyNext","",""):"")+'</div></section>'
 +'<p class="small-note">Củng cố từ vựng, mẫu câu và ngữ pháp qua bài luyện. '+(l.level>=7?'Chương trình nâng cao HSK 7–9.':'Không phải bài học chính thức của kỳ thi HSK.')+'</p>';
}
function studyLessonPage(){
 var lesson=STUDY_LESSONS[courseIndex]||STUDY_LESSONS[0];
 if(!lesson)return head("Bài học","Nội dung đang cập nhật.");
 if(!studyFree(lesson))return premiumNotice(lesson.title);
 if(lesson.expanded)return expandedLessonPage(lesson);
 var done=(state.courseDone||[]).includes(lesson.id),answered=courseChoice>=0,
     correct=answered&&courseChoice===lesson.answer;
 var others=STUDY_LESSONS.filter(function(l){return hskSameLevel(l.level,lesson.level);}),
     pos=others.findIndex(function(l){return l.id===lesson.id;}),
     next=others[pos+1];
 return head(hskVocabLabel(lesson.level)+" · "+esc(lesson.title),
     "Chủ đề: "+esc(lesson.topic)+" · Hội thoại, từ vựng, ngữ pháp và bài tập tương tác.")
 +'<div class="study-lesson-head"><span class="study-pill">Bài '+(pos+1)+' / '+others.length+'</span>'
 +(done?'<span class="study-pill completed">✓ Đã hoàn thành</span>':'<span class="study-pill">Luyện tập</span>')
 +button("Quay lại lộ trình","nav",'data-to="roadmap"',"sm secondary")+'</div>'
 +'<div class="study-lesson-layout">'
 +'<section class="panel study-lesson-section"><h2>🎧 Hội thoại thực hành</h2><p class="small-note">Bấm nghe bằng giọng đọc tiếng Trung trên thiết bị.</p>'
 +lesson.dialogue.map(function(d,i){
   return '<div class="study-dialogue"><div class="study-dialogue-line"><strong>'+esc(d[0])+'</strong>'
   +button("🔊 Nghe","studySpeak",'data-id="'+lesson.globalIndex+'" data-line="'+i+'"',"sm secondary")+'</div>'
   +'<p>'+esc(d[1])+'</p></div>';
 }).join("")
 +'</section><section class="panel study-lesson-section"><h2>🧩 Điểm ngữ pháp</h2>'
 +'<div class="study-pattern">'+esc(lesson.grammar)+'</div><p>'+esc(lesson.rule)+'</p>'
 +'<p class="small-note">Ghi nhớ cấu trúc, sau đó tự đặt thêm một câu tương tự.</p></section>'
 +'</div>'
 +'<section class="panel study-lesson-section"><div class="study-section-heading"><h2>📗 Từ vựng trọng tâm</h2><span>'+lesson.vocab.length+' mục</span></div>'
 +'<div class="study-word-grid">'+lesson.vocab.map(function(v){
    return '<div class="study-word-card"><b>'+esc(v[0])+'</b><span>'+esc(v[1])+'</span><p>'+esc(v[2])+'</p></div>';
 }).join("")+'</div><div class="study-shortcuts">'
 +button("Ôn bằng Flashcard","nav",'data-to="flashcards"',"secondary")
 +button("Tra cứu từ","nav",'data-to="vocab"',"secondary")
 +'</div></section>'
 +'<section class="panel study-lesson-section"><h2>✏️ Kiểm tra nhanh</h2><p><b>'+esc(lesson.question)+'</b></p>'
 +'<div class="study-quiz-options">'+lesson.options.map(function(opt,i){
   var cls=answered?(i===lesson.answer?'correct':i===courseChoice?'wrong':''):'';
   return '<button class="answer '+cls+'" data-action="studyAnswer" data-id="'+i+'" '+(answered?'disabled':'')+'>'+String.fromCharCode(65+i)+'. '+esc(opt)+'</button>';
 }).join("")+'</div>'
 +(answered?'<div class="feedback '+(correct?'':'error')+'" role="status"><strong>'
 +(correct?'✓ Đúng rồi!':'✕ Chưa đúng')+'</strong><p><b>Đáp án:</b> '+esc(lesson.options[lesson.answer])+'</p><p>'
 +esc(lesson.why)+'</p></div>':'')
 +'<div class="study-shortcuts">'+(!correct&&answered?button("Thử trả lời lại","studyRetry","","secondary"):'')
 +(next?button("Bài tiếp theo","studyNext","","") :button("Chọn cấp độ khác","nav",'data-to="roadmap"',""))+'</div>'
 +'</section><p class="small-note">Ôn tập thường xuyên để củng cố kiến thức.</p>';
}


// Source: seven user-uploaded HSK handouts attributed to PREP.
// Reading, glossary and short Pinyin facts are shown openly; paid Pro still protects
// the original authored interactive lessons and practice features.
var HSK_IMPORTED_WORDS=[];
(function hskImportSevenLists(){
 var data=window.HSK_VOCAB_IMPORTED||[],repaired=window.HSK_VOCAB_CORRECTIONS||[];
 var map=new Map(),risky=new Set(["2:72","2:74","2:100","2:130"]);
 for(var item of data){map.set(item.level+":"+item.n,Object.assign({},item));}
 for(var item of repaired){map.set(item.level+":"+item.n,Object.assign({},item));}
 var ordered=Array.from(map.values()).filter(function(item){
   var key=item.level+":"+item.n;
   if(risky.has(key))return false; // contradictory printed Hanzi, Pinyin and Vietnamese
   return !!item.h&&/[\u3400-\u9fff]/.test(item.h)&&!!item.p&&!!item.v;
 }).sort(function(a,b){return a.level-b.level||a.n-b.n});
 var labels={1:"HSK 1",2:"HSK 2",3:"HSK 3",4:"HSK 4",5:"HSK 5",6:"HSK 6",79:"HSK 7–9"};
 for(var item of ordered){
   var record={
     id:W.length,h:item.h,p:item.p.replace(/ı\u030c/g,"ǐ"),v:item.v,level:item.level,
     group:labels[item.level]||"HSK",kind:item.kind||"",n:item.n,
     topic:"Từ vựng theo cấp",ex:"",fromPDF:true,free:item.n<=15,
     source:item.corrected?"Đối chiếu PDF":"PREP",
     flagged:(item.flags||[]).length>0
   };
   record.searchIndex=(record.h+" "+record.p+" "+record.v+" "+record.kind)
       .normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").toLowerCase();
   W.push(record);
   HSK_IMPORTED_WORDS.push(record);
 }
})();
/* Append after original word import to preserve old vocabulary IDs and progress. */
(function appendTopicRoadmap(){
 if(!window.HSKRoadmapV77)return;
 window.HSKRoadmapV77.build(HSK_IMPORTED_WORDS,STUDY_LESSONS).forEach(function(l){
  l.globalIndex=STUDY_LESSONS.length;STUDY_LESSONS.push(l);
  GRAMMAR.push({title:l.grammar,structure:l.grammar,ex:l.dialogue[0][0],vi:l.dialogue[0][1],hint:l.rule,q:l.question,opts:l.options,a:l.answer,level:l.level,free:l.free});
  LISTEN.push({h:l.dialogue.map(d=>d[0]).join(" "),hint:hskVocabLabel(l.level)+" · "+l.title+" · mẫu câu",p:"",v:l.dialogue.map(d=>d[1]).join(" "),level:l.level,free:l.free});
 });
})();
function hskVocabLabel(level){return hskVocabLevel(level)===79?"HSK 7–9":"HSK "+level;}
function hskVocabLevel(level){return level>=7?79:level;}
function hskSameLevel(a,b){return hskVocabLevel(Number(a))===hskVocabLevel(Number(b));}
function hskUILevel(level){var n=Number(level);return n>=7?7:Number.isInteger(n)&&n>=1&&n<=6?n:1;}
function hskSearchNormalize(value){
 return String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .replace(/[đĐ]/g,"d").toLowerCase().trim();
}

var seed={name:"Bạn",level:1,xp:0,streak:0,lastStudy:"",learned:[],reviews:{},activity:{},results:[],grammarDone:[],courseDone:[],settings:{hidePinyin:false}};
var chosenPlan=30;var state=load();state.level=hskUILevel(state.level);var vocabPageIndex=0;var courseIndex=0,courseChoice=-1,courseQuizPos=0,courseFlashIds=null;var flashIndex=0,flipped=false,vocabSearch="",vocabLevel=hskVocabLevel(state.level||1),grammarIndex=0,grammarChoice=-1,listenIndex=0,listenFeedback="",matching=null,exam=null,examTimer=null,mobileOpen=false;
function load(){try{var s=JSON.parse(localStorage.getItem("hsk-panda-v1"));return Object.assign({},seed,s||{}, {reviews:Object.assign({},s&&s.reviews||{}),activity:Object.assign({},s&&s.activity||{}),settings:Object.assign({},seed.settings,s&&s.settings||{})});}catch(e){return Object.assign({},seed);}}
function save(){try{localStorage.setItem("hsk-panda-v1",JSON.stringify(state));}catch(e){}}
function day(){return new Date().toLocaleDateString("sv-SE",{timeZone:"Asia/Ho_Chi_Minh"});}
function daysApart(a,b){if(!a||!b)return 99;return Math.round((new Date(b+"T00:00:00Z")-new Date(a+"T00:00:00Z"))/86400000);}
function activity(){var d=day();if(!state.activity[d])state.activity[d]={learned:0,reviewed:0,listened:0,pronounced:0,written:0,quizzes:0};return state.activity[d];}
function earn(x,type){var d=day();if(state.lastStudy!==d){state.streak=daysApart(state.lastStudy,d)===1?state.streak+1:1;state.lastStudy=d;}state.xp+=x;if(type){activity()[type]=(activity()[type]||0)+1;}save();duckRankEarn(x);}
function pct(a,b){return b?Math.min(100,Math.round(a*100/b)):0;}
function esc(x){return String(x==null?"":x).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function go(view){if(!KEYS[view.split("?")[0]]&&["grammar-quiz","exam-result","course-lesson"].indexOf(view)<0)view="home";mobileOpen=false;if(location.hash==="#"+view)render();else location.hash=view;window.scrollTo(0,0);}
function urlPage(){var id=location.hash.replace(/^#/,"").split("?")[0];if(id==="pronunciation"){history.replaceState(history.state,"",location.pathname+location.search+"#listening");id="listening";}if(id==="tutor"){history.replaceState(history.state,"",location.pathname+location.search+"#home");id="home";}if(id==="writing"){history.replaceState(history.state,"",location.pathname+location.search+"#roadmap");id="roadmap";}if(id==="grammar-quiz"||id==="flashcards"&&new URLSearchParams(location.hash.split("?")[1]||"").get("from")==="grammar"){history.replaceState(history.state,"",location.pathname+location.search+"#grammar");id="grammar";}return KEYS[id]||["grammar-quiz","exam-result","course-lesson"].indexOf(id)>=0?id:"home";}
function button(label,action,attrs,cl){return '<button class="btn '+(cl||"")+'" data-action="'+action+'" '+(attrs||"")+'>'+label+'</button>';}
function duckNavCompact(){return window.matchMedia("(min-width:681px)").matches&&(typeof state.settings.navCompact==="boolean"?state.settings.navCompact:window.matchMedia("(max-width:1100px)").matches);}
function duckToggleNav(){
 var side=root.querySelector(".sidebar"),btn=side?.querySelector(".duck-nav-collapse");if(!side||!btn)return;
 if(!window.matchMedia("(min-width:681px)").matches){mobileOpen=false;side.classList.remove("open");return;}
 var compact=!side.classList.contains("duck-compact");state.settings.navCompact=compact;
 side.classList.toggle("duck-compact",compact);btn.setAttribute("aria-expanded",String(!compact));btn.setAttribute("aria-label",compact?"Mở rộng menu":"Thu gọn menu");btn.title=compact?"Mở rộng menu":"Thu gọn menu";save();
}
function navHtml(active){
 var groups=[["",["home","roadmap","vocab","discover","pro"]],["Luyện tập",["flashcards","listening","grammar","exam","games"]],["Tiện ích",["leaderboard","settings"]]];
 var compact=duckNavCompact(),current=duckGrammarOrigin()?"grammar":["word-set","pack-practice"].includes(active)?"discover":["textbook-lesson","course-lesson"].includes(active)?"roadmap":active;
 return '<aside class="sidebar '+(mobileOpen?"open":"")+(compact?" duck-compact":"")+'"><div class="brand"><div class="brand-logo">'+pandaLogo()+'</div><div><b>HSK Duck</b><small>HỌC TIẾNG TRUNG CÙNG VỊT HSK</small></div></div><button type="button" class="icon-btn duck-nav-collapse" data-action="navCompact" aria-expanded="'+(!compact)+'" aria-label="'+(compact?"Mở rộng menu":"Thu gọn menu")+'" title="'+(compact?"Mở rộng menu":"Thu gọn menu")+'">'+ic("menu")+'</button><nav class="nav" aria-label="Điều hướng chính">'+groups.map(function(g){return (g[0]?'<div class="nav-label">'+g[0]+'</div>':"")+g[1].map(function(k){var n=NAV.find(function(x){return x[0]===k;});return '<button type="button" class="nav-item '+(current===k?"active":"")+'" data-action="nav" data-to="'+k+'" title="'+esc(KEYS[k])+'" aria-label="'+esc(KEYS[k])+'" '+(current===k?'aria-current="page"':'')+'>'+ic(n[1])+'<span>'+KEYS[k]+'</span></button>';}).join("");}).join("")+'</nav><div class="duck-sidebar-bottom"><button class="nav-item duck-side-achieve '+(current==="progress"?"active":"")+'" data-action="nav" data-to="progress" title="Thành tích" aria-label="Tiến độ học tập">'+ic("trophy")+'<span><b>Thành tích</b><small>'+Number(state.xp||0).toLocaleString("vi-VN")+' XP</small></span></button><button class="nav-item duck-side-profile '+(current==="account"?"active":"")+'" data-action="nav" data-to="account" title="Tài khoản" aria-label="Tài khoản">'+ic("user")+'<span><b>'+esc(state.name==="Bạn"?"Học viên":state.name)+'</b><small>'+(billingInfo().pro?"HSK Pro":"Miễn phí")+'</small></span>'+ic("chevron")+'</button></div></aside>';
}
function pandaLogo(){return '<img src="hsk-duck-logo.webp?v=duck2" alt="Logo HSK Duck" style="width:100%;height:100%;object-fit:contain">';}
function mobileNav(active){return '<nav class="mobilenav" aria-label="Điều hướng dưới">'+[["home","home","Trang chủ"],["roadmap","map","Lộ trình"],["discover","layers","Học"],["exam","clipboard","Luyện đề"],["account","user","Tôi"]].map(function(n){var here=active===n[0]||n[0]==="roadmap"&&["textbook-lesson","course-lesson"].includes(active)||n[0]==="discover"&&["word-set","pack-practice","vocab","flashcards","listening","grammar","games"].includes(active);return '<button type="button" data-action="'+(n[0]==="discover"?"menu":"nav")+'" data-to="'+n[0]+'" title="'+n[2]+'" aria-label="'+n[2]+'" '+(here?'aria-current="page"':'')+' class="'+(here?"active":"")+'">'+ic(n[1])+'<span>'+n[2]+'</span></button>';}).join("")+'</nav>';}
function topbar(){
 var b=billingInfo(),name=KEYS[duckGrammarOrigin()?"grammar":urlPage()]||"HSK Duck";
 return '<header class="topbar">'
  +'<div class="topbar-location"><span class="topbar-location-label">HSK Duck</span><strong>'+esc(name)+'</strong></div>'
  +'<div class="top-actions">'
  +'<button type="button" class="icon-btn mobile-menu" aria-label="Mở menu" data-action="menu">'+ic("menu")+'</button>'
  +'<button type="button" class="topbar-search" aria-label="Tìm kiếm toàn website" data-action="duckSearch">'+ic("search")+'<span>Tìm kiếm</span><kbd>Ctrl K</kbd>'+'</button>'
  +'<button type="button" class="icon-btn topbar-activity" title="Tiến độ học tập" aria-label="Xem tiến độ học tập" data-action="nav" data-to="progress">'+ic("chart")+'<span class="duck-top-xp">'+Number(state.xp||0).toLocaleString("vi-VN")+' XP</span></button>'
  +'<button type="button" class="btn sm topbar-pro" data-action="nav" data-to="pro">'+ic("star")+' Nâng cấp gói</button>'
  +'</div><button type="button" class="top-profile" title="Tài khoản học viên" aria-label="Mở tài khoản học viên" data-action="duckProfile" aria-haspopup="true" aria-expanded="false">'
  +'<span class="profile-avatar">'+esc((state.name&&state.name!=="Bạn"?state.name:"HSK").slice(0,2).toUpperCase())+'</span>'
  +'<span class="profile-meta">'+esc(state.name==="Bạn"?"Học viên":state.name)+'<small>'+(b.pro?"Thành viên HSK Pro":hskVocabLabel(state.level)+" · "+state.learned.length+" từ đã học")+'</small></span>'
  +ic("chevron")+'</button><div class="duck-profile-menu" id="duckProfileMenu" hidden><div class="duck-profile-heading"><strong>'+esc(state.name==="Bạn"?"Học viên":state.name)+'</strong><small>'+(b.pro?"HSK Pro":"Miễn phí")+' · '+Number(state.xp||0).toLocaleString("vi-VN")+' XP</small></div>'+[["user","Tài khoản","account"],["chart","Tiến độ học tập","progress"],["star","Gói Premium","pro"],["settings","Cài đặt","settings"]].map(function(n){return '<button data-action="nav" data-to="'+n[2]+'">'+ic(n[0])+'<span>'+n[1]+'</span>'+ic("chevron")+'</button>';}).join("")+'</div></header>';
}
/* Global search, with original HSK content and keyboard navigation. */
var duckSearchReturnFocus=null,duckSearchKind="all";
function duckSearchOpen(){
 if(document.getElementById("duckSearchDialog"))return;
 duckSearchReturnFocus=document.activeElement;duckSearchKind="all";
 var dialog=document.createElement("dialog");dialog.id="duckSearchDialog";dialog.className="duck-global-search";dialog.setAttribute("aria-label","Tìm kiếm HSK Duck");
 dialog.innerHTML='<div class="duck-search-top">'+ic("search")+'<input id="duckGlobalQuery" type="search" class="field" autocomplete="off" placeholder="Tìm từ vựng, bộ từ, bài học..." aria-label="Truy vấn tìm kiếm"><button class="icon-btn" data-action="duckSearchClose" aria-label="Đóng tìm kiếm">×</button></div><div class="duck-search-filters">'+[["all","Tất cả"],["words","Từ vựng"],["packs","Bộ từ"],["lessons","Bài học"],["pages","Trang"]].map(function(x){return '<button class="btn sm secondary" data-action="duckSearchKind" data-value="'+x[0]+'" aria-pressed="'+(x[0]==="all")+'">'+x[1]+'</button>';}).join("")+'</div><div id="duckGlobalResults"></div><div class="duck-search-foot"><span>Enter · Mở kết quả đầu tiên</span><span>Esc · Đóng</span></div>';
 document.body.appendChild(dialog);dialog.addEventListener("close",function(){dialog.remove();if(duckSearchReturnFocus?.isConnected)duckSearchReturnFocus.focus();});dialog.addEventListener("click",function(e){if(e.target===dialog)dialog.close();});dialog.addEventListener("cancel",function(e){e.preventDefault();duckSearchClose();});dialog.addEventListener("keydown",function(e){if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();duckSearchClose();}},true);dialog.showModal();duckSearchResults();document.getElementById("duckGlobalQuery").focus();
}
function duckSearchClose(){var dialog=document.getElementById("duckSearchDialog");if(!dialog)return;if(dialog.open)dialog.close();dialog.remove();if(duckSearchReturnFocus?.isConnected)duckSearchReturnFocus.focus();}
function duckSearchResults(){
 var q=hskSearchNormalize(document.getElementById("duckGlobalQuery")?.value||""),el=document.getElementById("duckGlobalResults");if(!el)return;
 var groups=[],match=function(x){return hskSearchNormalize(x).includes(q);},has=function(k){return duckSearchKind==="all"||duckSearchKind===k;};
 function item(icon,title,desc,action,attrs){return '<button class="duck-search-result" data-action="'+action+'" '+attrs+'><span class="duck-search-icon">'+ic(icon)+'</span><span><strong>'+esc(title)+'</strong><small>'+esc(desc)+'</small></span>'+ic("chevron")+'</button>';}
 if(has("pages")){var pages=NAV.filter(function(n){return match(KEYS[n[0]]);}).slice(0,q?5:6);if(pages.length)groups.push(["Khám phá nhanh",pages.map(function(n){return item(n[1],KEYS[n[0]],"Trang học tập","duckSearchNav",'data-to="'+n[0]+'"');})]);}
 if(q&&has("words")){var words=duckAllWords().filter(function(w){return (w.searchIndex||hskSearchNormalize(w.h+" "+w.p+" "+w.v)).includes(q);}).slice(0,8);if(words.length)groups.push(["Từ vựng",words.map(function(w){return item("book",w.h+" · "+w.p,w.v+" · "+hskVocabLabel(w.level),"duckSearchWord",'data-id="'+w.id+'"');})]);}
 if(has("packs")){var packs=duckChapterPacks().concat(duckExtras(),duckPacks.filter(p=>duckSaved().includes(p.key))).filter(function(p){return q?duckPackMatches(p,q):duckSaved().includes(p.key);}).slice(0,6);if(packs.length)groups.push(["Bộ từ",packs.map(function(p){return item("layers",duckTitle(p),p.words.length+" từ","duckSearchPack",'data-pack="'+p.key+'"');})]);}
 if(q&&has("lessons")){var lessons=DUCK_TEXTBOOKS.concat([...duckExtraBooks.values()]).filter(function(l){return match(l.title+" "+(l.titleVI||"")+" "+hskVocabLabel(l.level)+" "+l.n);}).slice(0,8);if(lessons.length)groups.push(["Bài học",lessons.map(function(l){return item("book",l.title,hskVocabLabel(l.level)+" · Bài "+l.n,"duckBookOpen",'data-book="'+l.id+'"');})]);}
 el.innerHTML=groups.length?groups.map(function(g){return '<div class="duck-search-group"><h3>'+g[0]+'</h3>'+g[1].join("")+'</div>';}).join(""):'<div class="empty">Nhập từ khóa để tìm kiếm, hoặc đổi bộ lọc.</div>';
}

function billingInfo(){return window.HSKPayment||{configured:false,live:false,user:null,pro:false,expiresAt:null,error:""};}
// Trạng thái thử nghiệm chỉ mở khóa UI bài học, không giả lập Pro thanh toán.
function experimentalOpenAll(){return window.HSK_BILLING_CONFIG?.experimentalOpenAll === true;}
function billingGate(){if(experimentalOpenAll())return false;var b=billingInfo();return b.configured && !b.pro;}
function premiumNotice(title){return head(title,"Bài đầu tiên miễn phí. Bạn có thể nâng cấp Pro để học các bài tiếp theo.")+'<section class="panel panel-pad" style="max-width:720px;margin:auto;text-align:center"><div style="font-size:46px">🦆🔒</div><h2>Bài tiếp theo thuộc gói HSK Pro</h2><p class="hint-text">Bài đầu vẫn học được miễn phí, không giới hạn số lần học lại.</p>'+button("Tìm hiểu gói HSK Pro","nav",'data-to="pro"',"")+'</section>';}
function head(title,desc){return '<div class="page-head duck-page-heading"><h1>'+title+'</h1><p>'+desc+'</p></div>';}
function sectionHead(icon,title,sub,action){return '<div class="section-head"><div class="lead">'+ic(icon)+'<div><h2>'+title+'</h2><p>'+sub+'</p></div></div>'+(action||"")+'</div>';}
function stat(icon,title,val,extra){return '<div class="panel stat-card"><span class="stat-icon">'+ic(icon)+'</span><small>'+title+'</small><strong>'+val+'</strong>'+(extra?'<em>'+extra+'</em>':"")+'</div>';}
function tasks(){var l=duckActiveBook(),p=l&&duckLinkedPack(l.id);if(p){var st=duckLinkedStages(l);return [{label:"Từ vựng và Flashcard",icon:"cards",step:"flash"},{label:"Bài khóa và đọc hiểu",icon:"book",step:"read"},{label:"Ngữ pháp",icon:"layers",step:"grammar"},{label:"Luyện nghe",icon:"headphones",step:"listen"},{label:"Luyện tập và vận dụng",icon:"game",step:"practice"},{label:"Kiểm tra cuối bài",icon:"clipboard",step:"test"}].map((t,i)=>Object.assign(t,{target:1,value:st[i]?1:0,to:"textbook-lesson?id="+l.id+"&step="+t.step}));}var a=activity();return [{key:"learned",target:10,label:"Học 10 từ mới",icon:"book",to:"vocab"},{key:"reviewed",target:10,label:"Ôn flashcard SRS",icon:"cards",to:"flashcards"},{key:"listened",target:1,label:"Luyện nghe một bài",icon:"headphones",to:"listening"},{key:"quizzes",target:1,label:"Làm một mini quiz",icon:"clipboard",to:"exam"}].map(function(t){t.value=a[t.key]||0;return t;});}
function homePage(){
 var ts=tasks(),complete=ts.filter(function(t){return t.value>=t.target;}).length,level=hskVocabLevel(state.level||1),lev=hskVocabLabel(level);
 var words=duckLevelWords(),known=words.filter(duckKnownWord).length;
 var lessons=duckBooks(state.level),next=duckActiveBook()||lessons.find(function(l){return !duckBookDone(l);})||lessons[0];
 var methods=[["book","Từ vựng","vocab","Tra cứu và ghi nhớ từ mới"],["layers","Khám phá","discover","Thư mục và các bộ từ"],["cards","Flashcard","flashcards","Ôn tập hai mặt"],["headphones","Luyện nghe","listening","Nghe và chép chính tả"],["clipboard","Luyện đề","exam","Đề cố định theo cấp HSK"],["game","Game học tập","games","Ghép cặp và củng cố"]];
 var goalGroups=[{start:1,end:2,label:"HSK 1–2",title:"Xây dựng nền tảng",description:"Từ vựng thiết yếu, mẫu câu và ngữ pháp cơ bản.",symbol:"book"},{start:3,end:4,label:"HSK 3–4",title:"Giao tiếp tự tin",description:"Mở rộng vốn từ, luyện nghe và đọc theo chủ đề.",symbol:"layers"},{start:5,end:6,label:"HSK 5–6",title:"Phát triển chuyên sâu",description:"Nâng cao khả năng đọc hiểu và diễn đạt.",symbol:"clipboard"},{start:7,end:9,label:"HSK 7–9",title:"Chinh phục HSK nâng cao",description:"Một lộ trình chung cho ba mức đánh giá nâng cao.",symbol:"target"}];
 return '<section class="welcome duck-dash-welcome duck-hero"><div class="duck-hero-copy"><h1>Bắt đầu <span>hành trình</span></h1><p>Xin chào, '+esc(state.name==="Bạn"?"bạn":state.name)+'! Chọn mục tiêu HSK phù hợp và học từng bước theo lộ trình của bạn.</p><div class="welcome-actions">'+button(ic("map")+" Chọn lộ trình","duckChooseGoal","","welcome-primary")+button("Khám phá bộ từ","nav",'data-to="discover"',"welcome-secondary")+'</div></div><div class="duck-hero-achievement"><div class="duck-hero-ring" style="--progress:'+pct(known,words.length)+'%" role="img" aria-label="Tiến độ từ vựng '+pct(known,words.length)+' phần trăm"><span>'+lev+'<small>'+pct(known,words.length)+'%</small></span></div><div class="duck-hero-score"><strong>'+Number(state.xp||0).toLocaleString("vi-VN")+' XP</strong><small>'+known+' / '+words.length+' từ đã học</small><span class="duck-streak">'+ic("fire")+' '+state.streak+' ngày liên tiếp</span></div></div></section>'
 +'<section id="duckGoals" class="panel duck-goals"><div class="duck-goals-heading"><h2>Chọn mục tiêu học</h2><p>Chọn cấp độ để bắt đầu hoặc tiếp tục lộ trình phù hợp.</p></div><div class="duck-goal-grid">'+goalGroups.map(function(g){var selected=state.level>=g.start&&state.level<=g.end;return '<article class="duck-goal-card '+(selected?'is-current':'')+'"><div class="duck-goal-top"><span class="duck-goal-icon">'+ic(g.symbol)+'</span><span class="study-pill">'+g.label+'</span></div><h3>'+g.title+'</h3><p>'+g.description+'</p><div class="duck-goal-bottom"><span>'+(selected?"Đang học "+lev:"Theo cấp độ")+'</span>'+button(selected?"Học tiếp":"Chọn","duckGoal",'data-id="'+(selected?state.level:g.start)+'"',selected?"sm":"secondary sm")+'</div></article>';}).join("")+'</div></section>'
 +(experimentalOpenAll()?'<div class="duck-access-line">'+ic("check")+' Tất cả tính năng học đang mở miễn phí trong giai đoạn thử nghiệm.</div>':'')
  +duckReviewSummary()+'<div class="duck-dashboard-grid"><div class="duck-dashboard-main"><section class="panel duck-current-course"><div class="duck-section-line"><div><span class="duck-caption">Lộ trình của tôi</span><h2>'+lev+' · Từ vựng và kỹ năng</h2></div><span class="study-pill">'+pct(known,words.length)+'%</span></div>'+duckMeter(known,words.length)+'<div class="duck-course-meta"><span>'+known+' / '+words.length+' từ đã học</span><span>'+(lessons.filter(duckBookDone).length+duckExtras(level).filter(duckExtraDone).length)+' / '+(lessons.length+duckExtras(level).length)+' bài học hoàn thành</span></div><div class="duck-next-lesson"><div class="duck-folder-symbol">'+ic("book")+'</div><div><small>Bài đang học / tiếp theo</small><strong>'+esc(next?.title||"Chọn bài học")+'</strong></div>'+button("Học tiếp","duckResume",'data-book="'+(next?.id||"") +'"',"sm")+'</div></section>'
 +'<div class="duck-section-line"><h2>Luyện theo kỹ năng</h2>'+button("Khám phá bộ từ","nav",'data-to="discover"',"secondary sm")+'</div><div class="duck-skill-grid">'+methods.map(function(m){return '<button class="panel method-chip duck-skill-card" data-action="nav" data-to="'+m[2]+'"><span class="duck-skill-icon">'+ic(m[0])+'</span><span><strong>'+m[1]+'</strong><small>'+m[3]+'</small></span>'+ic("chevron")+'</button>';}).join("")+'</div></div>'
 +'<aside class="duck-dashboard-side"><section class="panel duck-daily"><div class="duck-section-line"><h2>Nhiệm vụ bài đang học</h2><span class="study-pill">'+complete+'/'+ts.length+'</span></div>'+duckMeter(complete,ts.length)+'<div class="home-task-list">'+ts.map(function(t){var done=t.value>=t.target;return '<button class="home-task '+(done?"done":"")+'" data-action="nav" data-to="'+t.to+'"><span class="task-check">'+(done?ic("check"):"")+'</span><span class="task-copy"><strong>'+esc(t.label)+'</strong><small>'+Math.min(t.value,t.target)+' / '+t.target+'</small></span><span class="task-cta">'+ic("chevron")+'</span></button>';}).join("")+'</div></section><section class="panel duck-daily"><div class="duck-section-line"><h2>Thành tích của tôi</h2>'+button("Chi tiết","nav",'data-to="progress"',"secondary sm")+'</div><div class="duck-mini-stats"><div>'+ic("fire")+'<strong>'+state.streak+'</strong><small>Ngày liên tiếp</small></div><div>'+ic("star")+'<strong>'+state.xp+'</strong><small>XP tích lũy</small></div><div>'+ic("book")+'<strong>'+state.learned.length+'</strong><small>Từ đã học</small></div></div></section><section class="panel duck-daily"><h2>Thư viện của tôi</h2><p class="hint-text">'+duckSaved().length+' bộ từ đã lưu trên thiết bị.</p>'+button("Mở thư viện","duckLibrary","","secondary full")+'</section></aside></div>';
}
/* V7.26: verified textbook navigation. Chapter labels are original topic summaries,
not copied textbook passages. HSK 1–6 pages from the supplied Drive edition:
HSK 1–4 and 6 from contents; HSK 5 from chapter-opening PDF pages.
Capstone Chinese is a shared advanced reference, not a validated HSK 7/8/9 syllabus.
Original interactive lesson IDs and vocabulary IDs remain unchanged. */
var DUCK_TEXTBOOKS=[{"id":"book-1-1","level":1,"volume":1,"n":1,"page":14,"title":"你好！","book":"1n9rCQi-xBvckcGACYv40icHP0XO0voDa","workbook":"19i6ULeeXpZY_zh8fuz1vWJ6vfqmC_YGJ","titleCN":"你好！","titleVI":"Chào anh!","titleVerified":true,"pageKind":"printed","sourcePage":14,"pdfStart":14,"pdfEnd":19,"pdfPages":143,"pdfSize":36517087,"wbStart":7,"wbEnd":10,"wbPages":137,"wbSize":21678413},{"id":"book-1-2","level":1,"volume":1,"n":2,"page":20,"title":"谢谢你！","book":"1n9rCQi-xBvckcGACYv40icHP0XO0voDa","workbook":"19i6ULeeXpZY_zh8fuz1vWJ6vfqmC_YGJ","titleCN":"谢谢你！","titleVI":"Cảm ơn anh!","titleVerified":true,"pageKind":"printed","sourcePage":20,"pdfStart":20,"pdfEnd":25,"pdfPages":143,"pdfSize":36517087,"wbStart":11,"wbEnd":14,"wbPages":137,"wbSize":21678413},{"id":"book-1-3","level":1,"volume":1,"n":3,"page":26,"title":"你叫什么名字？","book":"1n9rCQi-xBvckcGACYv40icHP0XO0voDa","workbook":"19i6ULeeXpZY_zh8fuz1vWJ6vfqmC_YGJ","titleCN":"你叫什么名字？","titleVI":"Cô tên gì?","titleVerified":true,"pageKind":"printed","sourcePage":26,"pdfStart":26,"pdfEnd":33,"pdfPages":143,"pdfSize":36517087,"wbStart":15,"wbEnd":22,"wbPages":137,"wbSize":21678413,"wbReadStart":18,"wordsVerified":true,"grammarVerified":true},{"id":"book-1-4","level":1,"volume":1,"n":4,"page":34,"title":"她是我的汉语老师。","book":"1n9rCQi-xBvckcGACYv40icHP0XO0voDa","workbook":"19i6ULeeXpZY_zh8fuz1vWJ6vfqmC_YGJ","titleCN":"她是我的汉语老师。","titleVI":"Cô ấy là cô giáo dạy tôi tiếng Trung Quốc.","titleVerified":true,"pageKind":"printed","sourcePage":34,"pdfStart":34,"pdfEnd":41,"pdfPages":143,"pdfSize":36517087,"wbStart":23,"wbEnd":30,"wbPages":137,"wbSize":21678413,"wbReadStart":26},{"id":"book-1-5","level":1,"volume":1,"n":5,"page":42,"title":"她女儿今年二十岁。","book":"1n9rCQi-xBvckcGACYv40icHP0XO0voDa","workbook":"19i6ULeeXpZY_zh8fuz1vWJ6vfqmC_YGJ","titleCN":"她女儿今年二十岁。","titleVI":"Con gái của cô ấy năm nay 20 tuổi.","titleVerified":true,"pageKind":"printed","sourcePage":42,"pdfStart":42,"pdfEnd":49,"pdfPages":143,"pdfSize":36517087,"wbStart":31,"wbEnd":38,"wbPages":137,"wbSize":21678413,"wbReadStart":34},{"id":"book-1-6","level":1,"volume":1,"n":6,"page":52,"title":"我会说汉语。","book":"1n9rCQi-xBvckcGACYv40icHP0XO0voDa","workbook":"19i6ULeeXpZY_zh8fuz1vWJ6vfqmC_YGJ","titleCN":"我会说汉语。","titleVI":"Tôi biết nói tiếng Trung Quốc.","titleVerified":true,"pageKind":"printed","sourcePage":52,"pdfStart":50,"pdfEnd":57,"pdfPages":143,"pdfSize":36517087,"wbStart":39,"wbEnd":46,"wbPages":137,"wbSize":21678413,"wbReadStart":42},{"id":"book-1-7","level":1,"volume":1,"n":7,"page":60,"title":"今天几号？","book":"1n9rCQi-xBvckcGACYv40icHP0XO0voDa","workbook":"19i6ULeeXpZY_zh8fuz1vWJ6vfqmC_YGJ","titleCN":"今天几号？","titleVI":"Hôm nay là ngày mấy?","titleVerified":true,"pageKind":"printed","sourcePage":60,"pdfStart":58,"pdfEnd":65,"pdfPages":143,"pdfSize":36517087,"wbStart":47,"wbEnd":54,"wbPages":137,"wbSize":21678413,"sectionPages":{"flash":[58,59],"read":[58,59],"grammar":[60,60],"practice":[61,65],"test":[50,52]},"wordsVerified":true,"grammarVerified":true,"wbReadStart":50},{"id":"book-1-8","level":1,"volume":1,"n":8,"page":68,"title":"我想喝茶。","book":"1n9rCQi-xBvckcGACYv40icHP0XO0voDa","workbook":"19i6ULeeXpZY_zh8fuz1vWJ6vfqmC_YGJ","titleCN":"我想喝茶。","titleVI":"Tôi muốn uống trà.","titleVerified":true,"pageKind":"printed","sourcePage":68,"pdfStart":66,"pdfEnd":73,"pdfPages":143,"pdfSize":36517087,"wbStart":55,"wbEnd":62,"wbPages":137,"wbSize":21678413,"wbReadStart":58},{"id":"book-1-9","level":1,"volume":1,"n":9,"page":76,"title":"你儿子在哪儿工作？","book":"1n9rCQi-xBvckcGACYv40icHP0XO0voDa","workbook":"19i6ULeeXpZY_zh8fuz1vWJ6vfqmC_YGJ","titleCN":"你儿子在哪儿工作？","titleVI":"Con trai anh làm việc ở đâu?","titleVerified":true,"pageKind":"printed","sourcePage":76,"pdfStart":74,"pdfEnd":81,"pdfPages":143,"pdfSize":36517087,"wbStart":63,"wbEnd":70,"wbPages":137,"wbSize":21678413,"wbReadStart":66},{"id":"book-1-10","level":1,"volume":1,"n":10,"page":84,"title":"我能坐这儿吗？","book":"1n9rCQi-xBvckcGACYv40icHP0XO0voDa","workbook":"19i6ULeeXpZY_zh8fuz1vWJ6vfqmC_YGJ","titleCN":"我能坐这儿吗？","titleVI":"Tôi có thể ngồi ở đây được không?","titleVerified":true,"pageKind":"printed","sourcePage":84,"pdfStart":82,"pdfEnd":91,"pdfPages":143,"pdfSize":36517087,"wbStart":71,"wbEnd":78,"wbPages":137,"wbSize":21678413,"wbReadStart":74},{"id":"book-1-11","level":1,"volume":1,"n":11,"page":94,"title":"现在几点？","book":"1n9rCQi-xBvckcGACYv40icHP0XO0voDa","workbook":"19i6ULeeXpZY_zh8fuz1vWJ6vfqmC_YGJ","titleCN":"现在几点？","titleVI":"Bây giờ là mấy giờ?","titleVerified":true,"pageKind":"printed","sourcePage":94,"pdfStart":92,"pdfEnd":99,"pdfPages":143,"pdfSize":36517087,"wbStart":79,"wbEnd":86,"wbPages":137,"wbSize":21678413,"wbReadStart":82},{"id":"book-1-12","level":1,"volume":1,"n":12,"page":102,"title":"明天天气怎么样？","book":"1n9rCQi-xBvckcGACYv40icHP0XO0voDa","workbook":"19i6ULeeXpZY_zh8fuz1vWJ6vfqmC_YGJ","titleCN":"明天天气怎么样？","titleVI":"Ngày mai thời tiết thế nào?","titleVerified":true,"pageKind":"printed","sourcePage":102,"pdfStart":100,"pdfEnd":107,"pdfPages":143,"pdfSize":36517087,"wbStart":87,"wbEnd":95,"wbPages":137,"wbSize":21678413,"wbReadStart":90},{"id":"book-1-13","level":1,"volume":1,"n":13,"page":110,"title":"他在学做中国菜呢。","book":"1n9rCQi-xBvckcGACYv40icHP0XO0voDa","workbook":"19i6ULeeXpZY_zh8fuz1vWJ6vfqmC_YGJ","titleCN":"他在学做中国菜呢。","titleVI":"Anh ấy đang học nấu món ăn Trung Quốc.","titleVerified":true,"pageKind":"printed","sourcePage":110,"pdfStart":108,"pdfEnd":113,"pdfPages":143,"pdfSize":36517087,"wbStart":96,"wbEnd":104,"wbPages":137,"wbSize":21678413,"wbReadStart":99},{"id":"book-1-14","level":1,"volume":1,"n":14,"page":116,"title":"她买了不少衣服。","book":"1n9rCQi-xBvckcGACYv40icHP0XO0voDa","workbook":"19i6ULeeXpZY_zh8fuz1vWJ6vfqmC_YGJ","titleCN":"她买了不少衣服。","titleVI":"Cô ấy đã mua nhiều quần áo.","titleVerified":true,"pageKind":"printed","sourcePage":116,"pdfStart":114,"pdfEnd":121,"pdfPages":143,"pdfSize":36517087,"wbStart":105,"wbEnd":112,"wbPages":137,"wbSize":21678413,"wbReadStart":108},{"id":"book-1-15","level":1,"volume":1,"n":15,"page":124,"title":"我是坐飞机来的。","book":"1n9rCQi-xBvckcGACYv40icHP0XO0voDa","workbook":"19i6ULeeXpZY_zh8fuz1vWJ6vfqmC_YGJ","titleCN":"我是坐飞机来的。","titleVI":"Tôi đáp máy bay đến đây.","titleVerified":true,"pageKind":"printed","sourcePage":124,"pdfStart":122,"pdfEnd":129,"pdfPages":143,"pdfSize":36517087,"wbStart":113,"wbEnd":120,"wbPages":137,"wbSize":21678413,"wbReadStart":116},{"id":"book-2-1","level":2,"volume":1,"n":1,"page":15,"title":"九月去北京旅游最好。","book":"1tj9TSxuUjowo1ruEyUeFp9uPLn_NLBLG","workbook":"1LnOVQFBzUmOdKbZ9s1z1ApDc-IfvvjYV","titleCN":"九月去北京旅游最好。","titleVI":"Nếu đi Bắc Kinh để du lịch thì tốt nhất là đi vào tháng chín.","titleVerified":true,"pageKind":"printed","sourcePage":15,"pdfStart":15,"pdfEnd":22,"pdfPages":145,"pdfSize":31359004,"wbStart":7,"wbEnd":16,"wbPages":169,"wbSize":27797858},{"id":"book-2-2","level":2,"volume":1,"n":2,"page":23,"title":"我每天六点起床。","book":"1tj9TSxuUjowo1ruEyUeFp9uPLn_NLBLG","workbook":"1LnOVQFBzUmOdKbZ9s1z1ApDc-IfvvjYV","titleCN":"我每天六点起床。","titleVI":"Hằng ngày tôi thức dậy lúc 6 giờ.","titleVerified":true,"pageKind":"printed","sourcePage":23,"pdfStart":23,"pdfEnd":30,"pdfPages":145,"pdfSize":31359004,"wbStart":17,"wbEnd":26,"wbPages":169,"wbSize":27797858},{"id":"book-2-3","level":2,"volume":1,"n":3,"page":31,"title":"左边那个红色的是我的。","book":"1tj9TSxuUjowo1ruEyUeFp9uPLn_NLBLG","workbook":"1LnOVQFBzUmOdKbZ9s1z1ApDc-IfvvjYV","titleCN":"左边那个红色的是我的。","titleVI":"Ly màu đỏ ở bên trái là của tôi.","titleVerified":true,"pageKind":"printed","sourcePage":31,"pdfStart":31,"pdfEnd":38,"pdfPages":145,"pdfSize":31359004,"wbStart":27,"wbEnd":36,"wbPages":169,"wbSize":27797858},{"id":"book-2-4","level":2,"volume":1,"n":4,"page":39,"title":"这个工作是他帮我介绍的。","book":"1tj9TSxuUjowo1ruEyUeFp9uPLn_NLBLG","workbook":"1LnOVQFBzUmOdKbZ9s1z1ApDc-IfvvjYV","titleCN":"这个工作是他帮我介绍的。","titleVI":"Ông ấy đã giới thiệu giúp tôi công việc này.","titleVerified":true,"pageKind":"printed","sourcePage":39,"pdfStart":39,"pdfEnd":46,"pdfPages":145,"pdfSize":31359004,"wbStart":37,"wbEnd":46,"wbPages":169,"wbSize":27797858},{"id":"book-2-5","level":2,"volume":1,"n":5,"page":47,"title":"就买这件吧。","book":"1tj9TSxuUjowo1ruEyUeFp9uPLn_NLBLG","workbook":"1LnOVQFBzUmOdKbZ9s1z1ApDc-IfvvjYV","titleCN":"就买这件吧。","titleVI":"Mua chiếc áo này đi.","titleVerified":true,"pageKind":"printed","sourcePage":47,"pdfStart":47,"pdfEnd":54,"pdfPages":145,"pdfSize":31359004,"wbStart":47,"wbEnd":56,"wbPages":169,"wbSize":27797858},{"id":"book-2-6","level":2,"volume":1,"n":6,"page":55,"title":"你怎么不吃了？","book":"1tj9TSxuUjowo1ruEyUeFp9uPLn_NLBLG","workbook":"1LnOVQFBzUmOdKbZ9s1z1ApDc-IfvvjYV","titleCN":"你怎么不吃了？","titleVI":"Sao anh không ăn nữa?","titleVerified":true,"pageKind":"printed","sourcePage":55,"pdfStart":55,"pdfEnd":62,"pdfPages":145,"pdfSize":31359004,"wbStart":57,"wbEnd":66,"wbPages":169,"wbSize":27797858},{"id":"book-2-7","level":2,"volume":1,"n":7,"page":63,"title":"你家离公司远吗？","book":"1tj9TSxuUjowo1ruEyUeFp9uPLn_NLBLG","workbook":"1LnOVQFBzUmOdKbZ9s1z1ApDc-IfvvjYV","titleCN":"你家离公司远吗？","titleVI":"Nhà chị có ở xa công ty không?","titleVerified":true,"pageKind":"printed","sourcePage":63,"pdfStart":63,"pdfEnd":70,"pdfPages":145,"pdfSize":31359004,"wbStart":67,"wbEnd":75,"wbPages":169,"wbSize":27797858},{"id":"book-2-8","level":2,"volume":1,"n":8,"page":71,"title":"让我想想再告诉你。","book":"1tj9TSxuUjowo1ruEyUeFp9uPLn_NLBLG","workbook":"1LnOVQFBzUmOdKbZ9s1z1ApDc-IfvvjYV","titleCN":"让我想想再告诉你。","titleVI":"Để mình suy nghĩ rồi sẽ nói cho bạn biết.","titleVerified":true,"pageKind":"printed","sourcePage":71,"pdfStart":71,"pdfEnd":78,"pdfPages":145,"pdfSize":31359004,"wbStart":76,"wbEnd":84,"wbPages":169,"wbSize":27797858},{"id":"book-2-9","level":2,"volume":1,"n":9,"page":79,"title":"题太多，我没做完。","book":"1tj9TSxuUjowo1ruEyUeFp9uPLn_NLBLG","workbook":"1LnOVQFBzUmOdKbZ9s1z1ApDc-IfvvjYV","titleCN":"题太多，我没做完。","titleVI":"Câu hỏi quá nhiều nên mình không làm hết.","titleVerified":true,"pageKind":"printed","sourcePage":79,"pdfStart":79,"pdfEnd":86,"pdfPages":145,"pdfSize":31359004,"wbStart":85,"wbEnd":93,"wbPages":169,"wbSize":27797858},{"id":"book-2-10","level":2,"volume":1,"n":10,"page":87,"title":"别找了，手机在桌子上呢。","book":"1tj9TSxuUjowo1ruEyUeFp9uPLn_NLBLG","workbook":"1LnOVQFBzUmOdKbZ9s1z1ApDc-IfvvjYV","titleCN":"别找了，手机在桌子上呢。","titleVI":"Đừng tìm nữa, điện thoại di động ở trên bàn kia.","titleVerified":true,"pageKind":"printed","sourcePage":87,"pdfStart":87,"pdfEnd":94,"pdfPages":145,"pdfSize":31359004,"wbStart":94,"wbEnd":102,"wbPages":169,"wbSize":27797858},{"id":"book-2-11","level":2,"volume":1,"n":11,"page":95,"title":"他比我大三岁。","book":"1tj9TSxuUjowo1ruEyUeFp9uPLn_NLBLG","workbook":"1LnOVQFBzUmOdKbZ9s1z1ApDc-IfvvjYV","titleCN":"他比我大三岁。","titleVI":"Anh ấy lớn hơn mình ba tuổi.","titleVerified":true,"pageKind":"printed","sourcePage":95,"pdfStart":95,"pdfEnd":102,"pdfPages":145,"pdfSize":31359004,"wbStart":103,"wbEnd":111,"wbPages":169,"wbSize":27797858},{"id":"book-2-12","level":2,"volume":1,"n":12,"page":103,"title":"你穿得太少了。","book":"1tj9TSxuUjowo1ruEyUeFp9uPLn_NLBLG","workbook":"1LnOVQFBzUmOdKbZ9s1z1ApDc-IfvvjYV","titleCN":"你穿得太少了。","titleVI":"Anh mặc ít quần áo quá.","titleVerified":true,"pageKind":"printed","sourcePage":103,"pdfStart":103,"pdfEnd":110,"pdfPages":145,"pdfSize":31359004,"wbStart":112,"wbEnd":120,"wbPages":169,"wbSize":27797858},{"id":"book-2-13","level":2,"volume":1,"n":13,"page":111,"title":"门开着呢。","book":"1tj9TSxuUjowo1ruEyUeFp9uPLn_NLBLG","workbook":"1LnOVQFBzUmOdKbZ9s1z1ApDc-IfvvjYV","titleCN":"门开着呢。","titleVI":"Cửa đang mở.","titleVerified":true,"pageKind":"printed","sourcePage":111,"pdfStart":111,"pdfEnd":118,"pdfPages":145,"pdfSize":31359004,"wbStart":121,"wbEnd":129,"wbPages":169,"wbSize":27797858},{"id":"book-2-14","level":2,"volume":1,"n":14,"page":119,"title":"你看过那个电影吗？","book":"1tj9TSxuUjowo1ruEyUeFp9uPLn_NLBLG","workbook":"1LnOVQFBzUmOdKbZ9s1z1ApDc-IfvvjYV","titleCN":"你看过那个电影吗？","titleVI":"Cậu đã từng xem phim đó chưa?","titleVerified":true,"pageKind":"printed","sourcePage":119,"pdfStart":119,"pdfEnd":126,"pdfPages":145,"pdfSize":31359004,"wbStart":130,"wbEnd":138,"wbPages":169,"wbSize":27797858},{"id":"book-2-15","level":2,"volume":1,"n":15,"page":127,"title":"新年就要到了。","book":"1tj9TSxuUjowo1ruEyUeFp9uPLn_NLBLG","workbook":"1LnOVQFBzUmOdKbZ9s1z1ApDc-IfvvjYV","titleCN":"新年就要到了。","titleVI":"Năm mới sắp đến rồi.","titleVerified":true,"pageKind":"printed","sourcePage":127,"pdfStart":127,"pdfEnd":134,"pdfPages":145,"pdfSize":31359004,"wbStart":139,"wbEnd":148,"wbPages":169,"wbSize":27797858},{"id":"book-3-1","level":3,"volume":1,"n":1,"page":17,"title":"周末你有什么打算？","book":"1orTXWi4ktAAjQwGc_lVQTWH8kLyNPvD6","workbook":"1XAafg4Mb9eQo-uRgwo_mo55PlnAR950F","titleCN":"周末你有什么打算？","titleVI":"Anh dự định làm gì vào cuối tuần vậy?","titleVerified":true,"pageKind":"printed","sourcePage":17,"pdfStart":17,"pdfEnd":26,"pdfPages":207,"pdfSize":46560879,"wbStart":5,"wbEnd":11,"wbPages":169,"wbSize":29671163},{"id":"book-3-2","level":3,"volume":1,"n":2,"page":27,"title":"他什么时候回来？","book":"1orTXWi4ktAAjQwGc_lVQTWH8kLyNPvD6","workbook":"1XAafg4Mb9eQo-uRgwo_mo55PlnAR950F","titleCN":"他什么时候回来？","titleVI":"Khi nào anh ấy quay về?","titleVerified":true,"pageKind":"printed","sourcePage":27,"pdfStart":27,"pdfEnd":35,"pdfPages":207,"pdfSize":46560879,"wbStart":12,"wbEnd":18,"wbPages":169,"wbSize":29671163},{"id":"book-3-3","level":3,"volume":1,"n":3,"page":36,"title":"桌子上放着很多饮料。","book":"1orTXWi4ktAAjQwGc_lVQTWH8kLyNPvD6","workbook":"1XAafg4Mb9eQo-uRgwo_mo55PlnAR950F","titleCN":"桌子上放着很多饮料。","titleVI":"Trên bàn có rất nhiều thức uống.","titleVerified":true,"pageKind":"printed","sourcePage":36,"pdfStart":36,"pdfEnd":44,"pdfPages":207,"pdfSize":46560879,"wbStart":19,"wbEnd":25,"wbPages":169,"wbSize":29671163},{"id":"book-3-4","level":3,"volume":1,"n":4,"page":45,"title":"她总是笑着跟客人说话。","book":"1orTXWi4ktAAjQwGc_lVQTWH8kLyNPvD6","workbook":"1XAafg4Mb9eQo-uRgwo_mo55PlnAR950F","titleCN":"她总是笑着跟客人说话。","titleVI":"Cô ấy luôn cười khi nói chuyện với khách hàng.","titleVerified":true,"pageKind":"printed","sourcePage":45,"pdfStart":45,"pdfEnd":52,"pdfPages":207,"pdfSize":46560879,"wbStart":26,"wbEnd":32,"wbPages":169,"wbSize":29671163},{"id":"book-3-5","level":3,"volume":1,"n":5,"page":53,"title":"我最近越来越胖了。","book":"1orTXWi4ktAAjQwGc_lVQTWH8kLyNPvD6","workbook":"1XAafg4Mb9eQo-uRgwo_mo55PlnAR950F","titleCN":"我最近越来越胖了。","titleVI":"Dạo này em ngày càng béo ra.","titleVerified":true,"pageKind":"printed","sourcePage":53,"pdfStart":53,"pdfEnd":61,"pdfPages":207,"pdfSize":46560879,"wbStart":33,"wbEnd":39,"wbPages":169,"wbSize":29671163},{"id":"book-3-6","level":3,"volume":1,"n":6,"page":62,"title":"怎么突然找不到了？","book":"1orTXWi4ktAAjQwGc_lVQTWH8kLyNPvD6","workbook":"1XAafg4Mb9eQo-uRgwo_mo55PlnAR950F","titleCN":"怎么突然找不到了？","titleVI":"Sao bỗng dưng lại không tìm thấy?","titleVerified":true,"pageKind":"printed","sourcePage":62,"pdfStart":62,"pdfEnd":70,"pdfPages":207,"pdfSize":46560879,"wbStart":40,"wbEnd":46,"wbPages":169,"wbSize":29671163},{"id":"book-3-7","level":3,"volume":1,"n":7,"page":71,"title":"我跟她都认识五年了。","book":"1orTXWi4ktAAjQwGc_lVQTWH8kLyNPvD6","workbook":"1XAafg4Mb9eQo-uRgwo_mo55PlnAR950F","titleCN":"我跟她都认识五年了。","titleVI":"Tôi và cô ấy quen nhau được năm năm rồi.","titleVerified":true,"pageKind":"printed","sourcePage":71,"pdfStart":71,"pdfEnd":79,"pdfPages":207,"pdfSize":46560879,"wbStart":47,"wbEnd":53,"wbPages":169,"wbSize":29671163},{"id":"book-3-8","level":3,"volume":1,"n":8,"page":80,"title":"你去哪儿我就去哪儿。","book":"1orTXWi4ktAAjQwGc_lVQTWH8kLyNPvD6","workbook":"1XAafg4Mb9eQo-uRgwo_mo55PlnAR950F","titleCN":"你去哪儿我就去哪儿。","titleVI":"Em đi đâu thì anh đi đến đó.","titleVerified":true,"pageKind":"printed","sourcePage":80,"pdfStart":80,"pdfEnd":87,"pdfPages":207,"pdfSize":46560879,"wbStart":54,"wbEnd":60,"wbPages":169,"wbSize":29671163},{"id":"book-3-9","level":3,"volume":1,"n":9,"page":88,"title":"她的汉语说得跟中国人一样好。","book":"1orTXWi4ktAAjQwGc_lVQTWH8kLyNPvD6","workbook":"1XAafg4Mb9eQo-uRgwo_mo55PlnAR950F","titleCN":"她的汉语说得跟中国人一样好。","titleVI":"Cô ấy nói tiếng Trung Quốc hay như người Trung Quốc vậy.","titleVerified":true,"pageKind":"printed","sourcePage":88,"pdfStart":88,"pdfEnd":96,"pdfPages":207,"pdfSize":46560879,"wbStart":61,"wbEnd":67,"wbPages":169,"wbSize":29671163},{"id":"book-3-10","level":3,"volume":1,"n":10,"page":97,"title":"数学比历史难多了。","book":"1orTXWi4ktAAjQwGc_lVQTWH8kLyNPvD6","workbook":"1XAafg4Mb9eQo-uRgwo_mo55PlnAR950F","titleCN":"数学比历史难多了。","titleVI":"Môn Toán khó hơn môn Lịch sử nhiều.","titleVerified":true,"pageKind":"printed","sourcePage":97,"pdfStart":97,"pdfEnd":105,"pdfPages":207,"pdfSize":46560879,"wbStart":68,"wbEnd":74,"wbPages":169,"wbSize":29671163},{"id":"book-3-11","level":3,"volume":1,"n":11,"page":106,"title":"别忘了把空调关了。","book":"1orTXWi4ktAAjQwGc_lVQTWH8kLyNPvD6","workbook":"1XAafg4Mb9eQo-uRgwo_mo55PlnAR950F","titleCN":"别忘了把空调关了。","titleVI":"Đừng quên tắt máy điều hòa không khí nhé.","titleVerified":true,"pageKind":"printed","sourcePage":106,"pdfStart":106,"pdfEnd":113,"pdfPages":207,"pdfSize":46560879,"wbStart":75,"wbEnd":81,"wbPages":169,"wbSize":29671163},{"id":"book-3-12","level":3,"volume":1,"n":12,"page":114,"title":"把重要的东西放在我这儿吧。","book":"1orTXWi4ktAAjQwGc_lVQTWH8kLyNPvD6","workbook":"1XAafg4Mb9eQo-uRgwo_mo55PlnAR950F","titleCN":"把重要的东西放在我这儿吧。","titleVI":"Hãy để những đồ quan trọng ở chỗ tôi đi.","titleVerified":true,"pageKind":"printed","sourcePage":114,"pdfStart":114,"pdfEnd":122,"pdfPages":207,"pdfSize":46560879,"wbStart":82,"wbEnd":88,"wbPages":169,"wbSize":29671163},{"id":"book-3-13","level":3,"volume":1,"n":13,"page":123,"title":"我是走回来的。","book":"1orTXWi4ktAAjQwGc_lVQTWH8kLyNPvD6","workbook":"1XAafg4Mb9eQo-uRgwo_mo55PlnAR950F","titleCN":"我是走回来的。","titleVI":"Anh đi bộ về.","titleVerified":true,"pageKind":"printed","sourcePage":123,"pdfStart":123,"pdfEnd":131,"pdfPages":207,"pdfSize":46560879,"wbStart":89,"wbEnd":95,"wbPages":169,"wbSize":29671163},{"id":"book-3-14","level":3,"volume":1,"n":14,"page":132,"title":"你把水果拿过来。","book":"1orTXWi4ktAAjQwGc_lVQTWH8kLyNPvD6","workbook":"1XAafg4Mb9eQo-uRgwo_mo55PlnAR950F","titleCN":"你把水果拿过来。","titleVI":"Cậu hãy mang trái cây đến đây.","titleVerified":true,"pageKind":"printed","sourcePage":132,"pdfStart":132,"pdfEnd":140,"pdfPages":207,"pdfSize":46560879,"wbStart":96,"wbEnd":102,"wbPages":169,"wbSize":29671163},{"id":"book-3-15","level":3,"volume":1,"n":15,"page":141,"title":"其他都没什么问题。","book":"1orTXWi4ktAAjQwGc_lVQTWH8kLyNPvD6","workbook":"1XAafg4Mb9eQo-uRgwo_mo55PlnAR950F","titleCN":"其他都没什么问题。","titleVI":"Những câu khác đều không có vấn đề gì.","titleVerified":true,"pageKind":"printed","sourcePage":141,"pdfStart":141,"pdfEnd":150,"pdfPages":207,"pdfSize":46560879,"wbStart":103,"wbEnd":109,"wbPages":169,"wbSize":29671163},{"id":"book-3-16","level":3,"volume":1,"n":16,"page":151,"title":"我现在累得下了班就想睡觉。","book":"1orTXWi4ktAAjQwGc_lVQTWH8kLyNPvD6","workbook":"1XAafg4Mb9eQo-uRgwo_mo55PlnAR950F","titleCN":"我现在累得下了班就想睡觉。","titleVI":"Bây giờ tôi mệt đến nỗi chỉ muốn đi ngủ sau khi hết giờ làm việc.","titleVerified":true,"pageKind":"printed","sourcePage":151,"pdfStart":151,"pdfEnd":158,"pdfPages":207,"pdfSize":46560879,"wbStart":110,"wbEnd":116,"wbPages":169,"wbSize":29671163},{"id":"book-3-17","level":3,"volume":1,"n":17,"page":159,"title":"谁都有办法看好你的“病”。","book":"1orTXWi4ktAAjQwGc_lVQTWH8kLyNPvD6","workbook":"1XAafg4Mb9eQo-uRgwo_mo55PlnAR950F","titleCN":"谁都有办法看好你的“病”。","titleVI":"Ai cũng có cách chữa khỏi “bệnh” của em.","titleVerified":true,"pageKind":"printed","sourcePage":159,"pdfStart":159,"pdfEnd":166,"pdfPages":207,"pdfSize":46560879,"wbStart":117,"wbEnd":124,"wbPages":169,"wbSize":29671163},{"id":"book-3-18","level":3,"volume":1,"n":18,"page":167,"title":"我相信他们会同意的。","book":"1orTXWi4ktAAjQwGc_lVQTWH8kLyNPvD6","workbook":"1XAafg4Mb9eQo-uRgwo_mo55PlnAR950F","titleCN":"我相信他们会同意的。","titleVI":"Tôi tin họ sẽ đồng ý.","titleVerified":true,"pageKind":"printed","sourcePage":167,"pdfStart":167,"pdfEnd":172,"pdfPages":207,"pdfSize":46560879,"wbStart":125,"wbEnd":131,"wbPages":169,"wbSize":29671163},{"id":"book-3-19","level":3,"volume":1,"n":19,"page":175,"title":"你没看出来吗？","book":"1orTXWi4ktAAjQwGc_lVQTWH8kLyNPvD6","workbook":"1XAafg4Mb9eQo-uRgwo_mo55PlnAR950F","titleCN":"你没看出来吗？","titleVI":"Anh không nhận ra được à?","titleVerified":true,"pageKind":"printed","sourcePage":175,"pdfStart":173,"pdfEnd":181,"pdfPages":207,"pdfSize":46560879,"wbStart":132,"wbEnd":138,"wbPages":169,"wbSize":29671163},{"id":"book-3-20","level":3,"volume":1,"n":20,"page":184,"title":"我被他影响了。","book":"1orTXWi4ktAAjQwGc_lVQTWH8kLyNPvD6","workbook":"1XAafg4Mb9eQo-uRgwo_mo55PlnAR950F","titleCN":"我被他影响了。","titleVI":"Mình chịu ảnh hưởng từ anh ấy.","titleVerified":true,"pageKind":"printed","sourcePage":184,"pdfStart":182,"pdfEnd":191,"pdfPages":207,"pdfSize":46560879,"wbStart":139,"wbEnd":146,"wbPages":169,"wbSize":29671163},{"id":"book-4-1","level":4,"volume":1,"n":1,"page":10,"title":"简单的爱情","book":"1MiWGN4YU6TPYY__X6JJUlSVvXDeNqcvN","workbook":"19MnJ-TN1NjrzOjC0mVL51Sp2z0wDoBJz","titleCN":"简单的爱情","titleVI":"Tình yêu đơn giản","titleVerified":true,"pageKind":"printed","sourcePage":10,"pdfStart":10,"pdfEnd":21,"pdfPages":161,"pdfSize":282748269,"wbStart":7,"wbEnd":16,"wbPages":150,"wbSize":158190314},{"id":"book-4-2","level":4,"volume":1,"n":2,"page":22,"title":"真正的朋友","book":"1MiWGN4YU6TPYY__X6JJUlSVvXDeNqcvN","workbook":"19MnJ-TN1NjrzOjC0mVL51Sp2z0wDoBJz","titleCN":"真正的朋友","titleVI":"Người bạn chân chính","titleVerified":true,"pageKind":"printed","sourcePage":22,"pdfStart":22,"pdfEnd":33,"pdfPages":161,"pdfSize":282748269,"wbStart":17,"wbEnd":26,"wbPages":150,"wbSize":158190314},{"id":"book-4-3","level":4,"volume":1,"n":3,"page":34,"title":"经理对我印象不错。","book":"1MiWGN4YU6TPYY__X6JJUlSVvXDeNqcvN","workbook":"19MnJ-TN1NjrzOjC0mVL51Sp2z0wDoBJz","titleCN":"经理对我印象不错。","titleVI":"Giám đốc có ấn tượng tốt về tôi.","titleVerified":true,"pageKind":"printed","sourcePage":34,"pdfStart":34,"pdfEnd":47,"pdfPages":161,"pdfSize":282748269,"wbStart":27,"wbEnd":36,"wbPages":150,"wbSize":158190314},{"id":"book-4-4","level":4,"volume":1,"n":4,"page":48,"title":"不要太着急赚钱。","book":"1MiWGN4YU6TPYY__X6JJUlSVvXDeNqcvN","workbook":"19MnJ-TN1NjrzOjC0mVL51Sp2z0wDoBJz","titleCN":"不要太着急赚钱。","titleVI":"Đừng quá nôn nóng kiếm tiền.","titleVerified":true,"pageKind":"printed","sourcePage":48,"pdfStart":48,"pdfEnd":59,"pdfPages":161,"pdfSize":282748269,"wbStart":37,"wbEnd":46,"wbPages":150,"wbSize":158190314},{"id":"book-4-5","level":4,"volume":1,"n":5,"page":60,"title":"只买对的，不买贵的。","book":"1MiWGN4YU6TPYY__X6JJUlSVvXDeNqcvN","workbook":"19MnJ-TN1NjrzOjC0mVL51Sp2z0wDoBJz","titleCN":"只买对的，不买贵的。","titleVI":"Chỉ mua cái đúng, không mua cái đắt.","titleVerified":true,"pageKind":"printed","sourcePage":60,"pdfStart":60,"pdfEnd":73,"pdfPages":161,"pdfSize":282748269,"wbStart":47,"wbEnd":56,"wbPages":150,"wbSize":158190314},{"id":"book-4-6","level":4,"volume":1,"n":6,"page":74,"title":"一分钱一分货。","book":"1MiWGN4YU6TPYY__X6JJUlSVvXDeNqcvN","workbook":"19MnJ-TN1NjrzOjC0mVL51Sp2z0wDoBJz","titleCN":"一分钱一分货。","titleVI":"Tiền nào của nấy.","titleVerified":true,"pageKind":"printed","sourcePage":74,"pdfStart":74,"pdfEnd":85,"pdfPages":161,"pdfSize":282748269,"wbStart":57,"wbEnd":66,"wbPages":150,"wbSize":158190314},{"id":"book-4-7","level":4,"volume":1,"n":7,"page":86,"title":"最好的医生是自己。","book":"1MiWGN4YU6TPYY__X6JJUlSVvXDeNqcvN","workbook":"19MnJ-TN1NjrzOjC0mVL51Sp2z0wDoBJz","titleCN":"最好的医生是自己。","titleVI":"Bác sĩ tốt nhất là bản thân.","titleVerified":true,"pageKind":"printed","sourcePage":86,"pdfStart":86,"pdfEnd":97,"pdfPages":161,"pdfSize":282748269,"wbStart":67,"wbEnd":76,"wbPages":150,"wbSize":158190314},{"id":"book-4-8","level":4,"volume":1,"n":8,"page":98,"title":"生活中不缺少美。","book":"1MiWGN4YU6TPYY__X6JJUlSVvXDeNqcvN","workbook":"19MnJ-TN1NjrzOjC0mVL51Sp2z0wDoBJz","titleCN":"生活中不缺少美。","titleVI":"Cuộc sống không thiếu cái đẹp.","titleVerified":true,"pageKind":"printed","sourcePage":98,"pdfStart":98,"pdfEnd":109,"pdfPages":161,"pdfSize":282748269,"wbStart":77,"wbEnd":86,"wbPages":150,"wbSize":158190314},{"id":"book-4-9","level":4,"volume":1,"n":9,"page":110,"title":"阳光总在风雨后。","book":"1MiWGN4YU6TPYY__X6JJUlSVvXDeNqcvN","workbook":"19MnJ-TN1NjrzOjC0mVL51Sp2z0wDoBJz","titleCN":"阳光总在风雨后。","titleVI":"Sau cơn mưa trời lại sáng.","titleVerified":true,"pageKind":"printed","sourcePage":110,"pdfStart":110,"pdfEnd":123,"pdfPages":161,"pdfSize":282748269,"wbStart":87,"wbEnd":96,"wbPages":150,"wbSize":158190314},{"id":"book-4-10","level":4,"volume":1,"n":10,"page":124,"title":"幸福的标准","book":"1MiWGN4YU6TPYY__X6JJUlSVvXDeNqcvN","workbook":"19MnJ-TN1NjrzOjC0mVL51Sp2z0wDoBJz","titleCN":"幸福的标准","titleVI":"Tiêu chuẩn của hạnh phúc","titleVerified":true,"pageKind":"printed","sourcePage":124,"pdfStart":124,"pdfEnd":136,"pdfPages":161,"pdfSize":282748269,"wbStart":97,"wbEnd":106,"wbPages":150,"wbSize":158190314},{"id":"book-4-11","level":4,"volume":2,"n":11,"page":10,"title":"读书好，读好书，好读书","book":"1Xl9-wnElsvrp_jhdubxT4384JVfSOwCI","workbook":"14y1RQvft42H3kCScPIEgrlIhuz0IzK5c","titleCN":"读书好，读好书，好读书","titleVI":"Đọc sách có rất nhiều lợi ích, đọc sách hay, thích đọc sách","titleVerified":true,"pageKind":"printed","sourcePage":10,"pdfStart":10,"pdfEnd":22,"pdfPages":174,"pdfSize":211662690,"wbStart":7,"wbEnd":16,"wbPages":170,"wbSize":174687809},{"id":"book-4-12","level":4,"volume":2,"n":12,"page":23,"title":"用心发现世界","book":"1Xl9-wnElsvrp_jhdubxT4384JVfSOwCI","workbook":"14y1RQvft42H3kCScPIEgrlIhuz0IzK5c","titleCN":"用心发现世界","titleVI":"Khám phá thế giới bằng trái tim","titleVerified":true,"pageKind":"printed","sourcePage":23,"pdfStart":23,"pdfEnd":35,"pdfPages":174,"pdfSize":211662690,"wbStart":17,"wbEnd":26,"wbPages":170,"wbSize":174687809},{"id":"book-4-13","level":4,"volume":2,"n":13,"page":36,"title":"喝着茶看京剧","book":"1Xl9-wnElsvrp_jhdubxT4384JVfSOwCI","workbook":"14y1RQvft42H3kCScPIEgrlIhuz0IzK5c","titleCN":"喝着茶看京剧","titleVI":"Uống trà trong lúc xem Kinh kịch","titleVerified":true,"pageKind":"printed","sourcePage":36,"pdfStart":36,"pdfEnd":49,"pdfPages":174,"pdfSize":211662690,"wbStart":27,"wbEnd":36,"wbPages":170,"wbSize":174687809},{"id":"book-4-14","level":4,"volume":2,"n":14,"page":50,"title":"保护地球母亲","book":"1Xl9-wnElsvrp_jhdubxT4384JVfSOwCI","workbook":"14y1RQvft42H3kCScPIEgrlIhuz0IzK5c","titleCN":"保护地球母亲","titleVI":"Bảo vệ Mẹ Trái đất","titleVerified":true,"pageKind":"printed","sourcePage":50,"pdfStart":50,"pdfEnd":63,"pdfPages":174,"pdfSize":211662690,"wbStart":37,"wbEnd":46,"wbPages":170,"wbSize":174687809},{"id":"book-4-15","level":4,"volume":2,"n":15,"page":64,"title":"教育孩子的艺术","book":"1Xl9-wnElsvrp_jhdubxT4384JVfSOwCI","workbook":"14y1RQvft42H3kCScPIEgrlIhuz0IzK5c","titleCN":"教育孩子的艺术","titleVI":"Nghệ thuật giáo dục con cái","titleVerified":true,"pageKind":"printed","sourcePage":64,"pdfStart":64,"pdfEnd":79,"pdfPages":174,"pdfSize":211662690,"wbStart":47,"wbEnd":56,"wbPages":170,"wbSize":174687809},{"id":"book-4-16","level":4,"volume":2,"n":16,"page":80,"title":"生活可以更美好。","book":"1Xl9-wnElsvrp_jhdubxT4384JVfSOwCI","workbook":"14y1RQvft42H3kCScPIEgrlIhuz0IzK5c","titleCN":"生活可以更美好。","titleVI":"Cuộc sống có thể tốt đẹp hơn.","titleVerified":true,"pageKind":"printed","sourcePage":80,"pdfStart":80,"pdfEnd":93,"pdfPages":174,"pdfSize":211662690,"wbStart":57,"wbEnd":66,"wbPages":170,"wbSize":174687809},{"id":"book-4-17","level":4,"volume":2,"n":17,"page":94,"title":"人与自然","book":"1Xl9-wnElsvrp_jhdubxT4384JVfSOwCI","workbook":"14y1RQvft42H3kCScPIEgrlIhuz0IzK5c","titleCN":"人与自然","titleVI":"Con người và thiên nhiên","titleVerified":true,"pageKind":"printed","sourcePage":94,"pdfStart":94,"pdfEnd":107,"pdfPages":174,"pdfSize":211662690,"wbStart":67,"wbEnd":76,"wbPages":170,"wbSize":174687809},{"id":"book-4-18","level":4,"volume":2,"n":18,"page":108,"title":"科技与世界","book":"1Xl9-wnElsvrp_jhdubxT4384JVfSOwCI","workbook":"14y1RQvft42H3kCScPIEgrlIhuz0IzK5c","titleCN":"科技与世界","titleVI":"Khoa học công nghệ và thế giới","titleVerified":true,"pageKind":"printed","sourcePage":108,"pdfStart":108,"pdfEnd":121,"pdfPages":174,"pdfSize":211662690,"wbStart":77,"wbEnd":86,"wbPages":170,"wbSize":174687809},{"id":"book-4-19","level":4,"volume":2,"n":19,"page":122,"title":"生活的味道","book":"1Xl9-wnElsvrp_jhdubxT4384JVfSOwCI","workbook":"14y1RQvft42H3kCScPIEgrlIhuz0IzK5c","titleCN":"生活的味道","titleVI":"Mùi vị của cuộc sống","titleVerified":true,"pageKind":"printed","sourcePage":122,"pdfStart":122,"pdfEnd":134,"pdfPages":174,"pdfSize":211662690,"wbStart":87,"wbEnd":96,"wbPages":170,"wbSize":174687809},{"id":"book-4-20","level":4,"volume":2,"n":20,"page":135,"title":"路上的风景","book":"1Xl9-wnElsvrp_jhdubxT4384JVfSOwCI","workbook":"14y1RQvft42H3kCScPIEgrlIhuz0IzK5c","titleCN":"路上的风景","titleVI":"Quang cảnh dọc đường","titleVerified":true,"pageKind":"printed","sourcePage":135,"pdfStart":135,"pdfEnd":148,"pdfPages":174,"pdfSize":211662690,"wbStart":97,"wbEnd":106,"wbPages":170,"wbSize":174687809},{"id":"book-5-1","level":5,"volume":1,"n":1,"page":4,"title":"爱的细节","book":"1MLPrzqlL01N2J4liOamb06Ea6pec0o1t","workbook":"1YPftt7zYhhAbUeCd4cCIoNTzAiDGm7WV","titleCN":"爱的细节","titleVI":"Những điều nhỏ nhặt trong tình yêu","titleVerified":true,"pageKind":"pdf","sourcePage":4,"unit":1,"unitCN":"了解生活","unitTitle":"Hiểu về cuộc sống","pdfStart":4,"pdfEnd":10,"pdfPages":159,"pdfSize":24529093,"wbStart":8,"wbEnd":14,"wbPages":144,"wbSize":25913341},{"id":"book-5-2","level":5,"volume":1,"n":2,"page":11,"title":"留串钥匙给父母","book":"1MLPrzqlL01N2J4liOamb06Ea6pec0o1t","workbook":"1YPftt7zYhhAbUeCd4cCIoNTzAiDGm7WV","titleCN":"留串钥匙给父母","titleVI":"Để chìa khóa cho ba mẹ","titleVerified":true,"pageKind":"pdf","sourcePage":11,"unit":1,"unitCN":"了解生活","unitTitle":"Hiểu về cuộc sống","pdfStart":11,"pdfEnd":17,"pdfPages":159,"pdfSize":24529093,"wbStart":15,"wbEnd":21,"wbPages":144,"wbSize":25913341},{"id":"book-5-3","level":5,"volume":1,"n":3,"page":18,"title":"人生有选择，一切可改变。","book":"1MLPrzqlL01N2J4liOamb06Ea6pec0o1t","workbook":"1YPftt7zYhhAbUeCd4cCIoNTzAiDGm7WV","titleCN":"人生有选择，一切可改变。","titleVI":"Đời người có lựa chọn, mọi thứ có thể đổi thay.","titleVerified":true,"pageKind":"pdf","sourcePage":18,"unit":1,"unitCN":"了解生活","unitTitle":"Hiểu về cuộc sống","pdfStart":18,"pdfEnd":27,"pdfPages":159,"pdfSize":24529093,"wbStart":22,"wbEnd":29,"wbPages":144,"wbSize":25913341},{"id":"book-5-4","level":5,"volume":1,"n":4,"page":28,"title":"子路背米。","book":"1MLPrzqlL01N2J4liOamb06Ea6pec0o1t","workbook":"1YPftt7zYhhAbUeCd4cCIoNTzAiDGm7WV","titleCN":"子路背米。","titleVI":"Tử Lộ vác gạo.","titleVerified":true,"pageKind":"pdf","sourcePage":28,"pdfStart":28,"pdfEnd":35,"pdfPages":159,"pdfSize":24529093,"wbStart":30,"wbEnd":36,"wbPages":144,"wbSize":25913341},{"id":"book-5-5","level":5,"volume":1,"n":5,"page":36,"title":"济南的泉水","book":"1MLPrzqlL01N2J4liOamb06Ea6pec0o1t","workbook":"1YPftt7zYhhAbUeCd4cCIoNTzAiDGm7WV","titleCN":"济南的泉水","titleVI":"Nước suối Tế Nam","titleVerified":true,"pageKind":"pdf","sourcePage":36,"pdfStart":36,"pdfEnd":44,"pdfPages":159,"pdfSize":24529093,"wbStart":37,"wbEnd":43,"wbPages":144,"wbSize":25913341},{"id":"book-5-6","level":5,"volume":1,"n":6,"page":45,"title":"除夕的由来","book":"1MLPrzqlL01N2J4liOamb06Ea6pec0o1t","workbook":"1YPftt7zYhhAbUeCd4cCIoNTzAiDGm7WV","titleCN":"除夕的由来","titleVI":"Nguồn gốc đêm giao thừa","titleVerified":true,"pageKind":"pdf","sourcePage":45,"pdfStart":45,"pdfEnd":55,"pdfPages":159,"pdfSize":24529093,"wbStart":44,"wbEnd":51,"wbPages":144,"wbSize":25913341},{"id":"book-5-7","level":5,"volume":1,"n":7,"page":56,"title":"成语故事两则","book":"1MLPrzqlL01N2J4liOamb06Ea6pec0o1t","workbook":"1YPftt7zYhhAbUeCd4cCIoNTzAiDGm7WV","titleCN":"成语故事两则","titleVI":"Hai câu chuyện thành ngữ","titleVerified":true,"pageKind":"pdf","sourcePage":56,"pdfStart":56,"pdfEnd":64,"pdfPages":159,"pdfSize":24529093,"wbStart":52,"wbEnd":58,"wbPages":144,"wbSize":25913341},{"id":"book-5-8","level":5,"volume":1,"n":8,"page":65,"title":"“朝三暮四”的古今义","book":"1MLPrzqlL01N2J4liOamb06Ea6pec0o1t","workbook":"1YPftt7zYhhAbUeCd4cCIoNTzAiDGm7WV","titleCN":"“朝三暮四”的古今义","titleVI":"Thành ngữ “Sáng ba chiều bốn”","titleVerified":true,"pageKind":"pdf","sourcePage":65,"pdfStart":65,"pdfEnd":72,"pdfPages":159,"pdfSize":24529093,"wbStart":59,"wbEnd":65,"wbPages":144,"wbSize":25913341},{"id":"book-5-9","level":5,"volume":1,"n":9,"page":73,"title":"别样鲁迅","book":"1MLPrzqlL01N2J4liOamb06Ea6pec0o1t","workbook":"1YPftt7zYhhAbUeCd4cCIoNTzAiDGm7WV","titleCN":"别样鲁迅","titleVI":"Một Lỗ Tấn khác","titleVerified":true,"pageKind":"pdf","sourcePage":73,"pdfStart":73,"pdfEnd":81,"pdfPages":159,"pdfSize":24529093,"wbStart":66,"wbEnd":73,"wbPages":144,"wbSize":25913341},{"id":"book-5-10","level":5,"volume":1,"n":10,"page":82,"title":"争论的奇迹","book":"1MLPrzqlL01N2J4liOamb06Ea6pec0o1t","workbook":"1YPftt7zYhhAbUeCd4cCIoNTzAiDGm7WV","titleCN":"争论的奇迹","titleVI":"Kỳ tích của cuộc tranh luận","titleVerified":true,"pageKind":"pdf","sourcePage":82,"pdfStart":82,"pdfEnd":89,"pdfPages":159,"pdfSize":24529093,"wbStart":74,"wbEnd":80,"wbPages":144,"wbSize":25913341},{"id":"book-5-11","level":5,"volume":1,"n":11,"page":90,"title":"闹钟的危害","book":"1MLPrzqlL01N2J4liOamb06Ea6pec0o1t","workbook":"1YPftt7zYhhAbUeCd4cCIoNTzAiDGm7WV","titleCN":"闹钟的危害","titleVI":"Tác hại của đồng hồ báo thức","titleVerified":true,"pageKind":"pdf","sourcePage":90,"pdfStart":90,"pdfEnd":98,"pdfPages":159,"pdfSize":24529093,"wbStart":81,"wbEnd":87,"wbPages":144,"wbSize":25913341},{"id":"book-5-12","level":5,"volume":1,"n":12,"page":99,"title":"海外用户玩儿微信。","book":"1MLPrzqlL01N2J4liOamb06Ea6pec0o1t","workbook":"1YPftt7zYhhAbUeCd4cCIoNTzAiDGm7WV","titleCN":"海外用户玩儿微信。","titleVI":"Người dùng WeChat ở nước ngoài.","titleVerified":true,"pageKind":"pdf","sourcePage":99,"pdfStart":99,"pdfEnd":107,"pdfPages":159,"pdfSize":24529093,"wbStart":88,"wbEnd":95,"wbPages":144,"wbSize":25913341},{"id":"book-5-13","level":5,"volume":1,"n":13,"page":108,"title":"锯掉生活的“筐底”","book":"1MLPrzqlL01N2J4liOamb06Ea6pec0o1t","workbook":"1YPftt7zYhhAbUeCd4cCIoNTzAiDGm7WV","titleCN":"锯掉生活的“筐底”","titleVI":"Cưa bỏ “Đáy giỏ” cuộc sống","titleVerified":true,"pageKind":"pdf","sourcePage":108,"pdfStart":108,"pdfEnd":115,"pdfPages":159,"pdfSize":24529093,"wbStart":96,"wbEnd":102,"wbPages":144,"wbSize":25913341},{"id":"book-5-14","level":5,"volume":1,"n":14,"page":116,"title":"北京的四合院","book":"1MLPrzqlL01N2J4liOamb06Ea6pec0o1t","workbook":"1YPftt7zYhhAbUeCd4cCIoNTzAiDGm7WV","titleCN":"北京的四合院","titleVI":"Tứ hợp viện Bắc Kinh","titleVerified":true,"pageKind":"pdf","sourcePage":116,"pdfStart":116,"pdfEnd":124,"pdfPages":159,"pdfSize":24529093,"wbStart":103,"wbEnd":109,"wbPages":144,"wbSize":25913341},{"id":"book-5-15","level":5,"volume":1,"n":15,"page":125,"title":"纸上谈兵","book":"1MLPrzqlL01N2J4liOamb06Ea6pec0o1t","workbook":"1YPftt7zYhhAbUeCd4cCIoNTzAiDGm7WV","titleCN":"纸上谈兵","titleVI":"Đánh trận trên giấy","titleVerified":true,"pageKind":"pdf","sourcePage":125,"pdfStart":125,"pdfEnd":135,"pdfPages":159,"pdfSize":24529093,"wbStart":110,"wbEnd":117,"wbPages":144,"wbSize":25913341},{"id":"book-5-16","level":5,"volume":1,"n":16,"page":136,"title":"体重与节食","book":"1MLPrzqlL01N2J4liOamb06Ea6pec0o1t","workbook":"1YPftt7zYhhAbUeCd4cCIoNTzAiDGm7WV","titleCN":"体重与节食","titleVI":"Cân nặng và ăn kiêng","titleVerified":true,"pageKind":"pdf","sourcePage":136,"pdfStart":136,"pdfEnd":143,"pdfPages":159,"pdfSize":24529093,"wbStart":118,"wbEnd":124,"wbPages":144,"wbSize":25913341},{"id":"book-5-17","level":5,"volume":1,"n":17,"page":144,"title":"在最美好的时刻离开","book":"1MLPrzqlL01N2J4liOamb06Ea6pec0o1t","workbook":"1YPftt7zYhhAbUeCd4cCIoNTzAiDGm7WV","titleCN":"在最美好的时刻离开","titleVI":"Rời khỏi vào thời khắc tốt đẹp nhất","titleVerified":true,"pageKind":"pdf","sourcePage":144,"pdfStart":144,"pdfEnd":151,"pdfPages":159,"pdfSize":24529093,"wbStart":125,"wbEnd":131,"wbPages":144,"wbSize":25913341},{"id":"book-5-18","level":5,"volume":1,"n":18,"page":152,"title":"抽象艺术美不美？","book":"1MLPrzqlL01N2J4liOamb06Ea6pec0o1t","workbook":"1YPftt7zYhhAbUeCd4cCIoNTzAiDGm7WV","titleCN":"抽象艺术美不美？","titleVI":"Nghệ thuật trừu tượng đẹp hay xấu?","titleVerified":true,"pageKind":"pdf","sourcePage":152,"pdfStart":152,"pdfEnd":159,"pdfPages":159,"pdfSize":24529093,"wbStart":132,"wbEnd":138,"wbPages":144,"wbSize":25913341},{"id":"book-5-19","level":5,"volume":2,"n":19,"page":15,"title":"家乡的萝卜饼","book":"1IbUYUbvq09Jdf9tX8d1HFu3Qf5P9w7xU","workbook":"1ket57TBMwAKjIYa1qq4pwDyP_TNoPATk","titleCN":"家乡的萝卜饼","titleVI":"Bánh củ cải quê nhà","titleVerified":true,"pageKind":"pdf","sourcePage":15,"unit":7,"unitCN":"交流文化","unitTitle":"Giao lưu văn hóa","pdfStart":15,"pdfEnd":22,"pdfPages":189,"pdfSize":30174531,"wbStart":7,"wbEnd":13,"wbPages":156,"wbSize":30941021},{"id":"book-5-20","level":5,"volume":2,"n":20,"page":23,"title":"小人书摊","book":"1IbUYUbvq09Jdf9tX8d1HFu3Qf5P9w7xU","workbook":"1ket57TBMwAKjIYa1qq4pwDyP_TNoPATk","titleCN":"小人书摊","titleVI":"Quầy truyện tranh","titleVerified":true,"pageKind":"pdf","sourcePage":23,"unit":7,"unitCN":"交流文化","unitTitle":"Giao lưu văn hóa","pdfStart":23,"pdfEnd":30,"pdfPages":189,"pdfSize":30174531,"wbStart":14,"wbEnd":20,"wbPages":156,"wbSize":30941021},{"id":"book-5-21","level":5,"volume":2,"n":21,"page":31,"title":"汉字叔叔：一个美国人的汉字情缘","book":"1IbUYUbvq09Jdf9tX8d1HFu3Qf5P9w7xU","workbook":"1ket57TBMwAKjIYa1qq4pwDyP_TNoPATk","titleCN":"汉字叔叔：一个美国人的汉字情缘","titleVI":"Tình yêu chữ Hán của “ông chú người Mỹ”","titleVerified":true,"pageKind":"pdf","sourcePage":31,"unit":7,"unitCN":"交流文化","unitTitle":"Giao lưu văn hóa","pdfStart":31,"pdfEnd":40,"pdfPages":189,"pdfSize":30174531,"wbStart":21,"wbEnd":28,"wbPages":156,"wbSize":30941021},{"id":"book-5-22","level":5,"volume":2,"n":22,"page":41,"title":"阅读与思考","book":"1IbUYUbvq09Jdf9tX8d1HFu3Qf5P9w7xU","workbook":"1ket57TBMwAKjIYa1qq4pwDyP_TNoPATk","titleCN":"阅读与思考","titleVI":"Đọc và suy nghĩ","titleVerified":true,"pageKind":"pdf","sourcePage":41,"unit":8,"unitCN":"体会教育","unitTitle":"Hiểu về giáo dục","pdfStart":41,"pdfEnd":47,"pdfPages":189,"pdfSize":30174531,"wbStart":29,"wbEnd":35,"wbPages":156,"wbSize":30941021},{"id":"book-5-23","level":5,"volume":2,"n":23,"page":48,"title":"放手","book":"1IbUYUbvq09Jdf9tX8d1HFu3Qf5P9w7xU","workbook":"1ket57TBMwAKjIYa1qq4pwDyP_TNoPATk","titleCN":"放手","titleVI":"Buông tay","titleVerified":true,"pageKind":"pdf","sourcePage":48,"unit":8,"unitCN":"体会教育","unitTitle":"Hiểu về giáo dục","pdfStart":48,"pdfEnd":55,"pdfPages":189,"pdfSize":30174531,"wbStart":36,"wbEnd":42,"wbPages":156,"wbSize":30941021},{"id":"book-5-24","level":5,"volume":2,"n":24,"page":56,"title":"支教行动","book":"1IbUYUbvq09Jdf9tX8d1HFu3Qf5P9w7xU","workbook":"1ket57TBMwAKjIYa1qq4pwDyP_TNoPATk","titleCN":"支教行动","titleVI":"Hoạt động dạy học tình nguyện","titleVerified":true,"pageKind":"pdf","sourcePage":56,"unit":8,"unitCN":"体会教育","unitTitle":"Hiểu về giáo dục","pdfStart":56,"pdfEnd":64,"pdfPages":189,"pdfSize":30174531,"wbStart":43,"wbEnd":50,"wbPages":156,"wbSize":30941021},{"id":"book-5-25","level":5,"volume":2,"n":25,"page":65,"title":"给自己加满水","book":"1IbUYUbvq09Jdf9tX8d1HFu3Qf5P9w7xU","workbook":"1ket57TBMwAKjIYa1qq4pwDyP_TNoPATk","titleCN":"给自己加满水","titleVI":"Bơm nước vào tàu","titleVerified":true,"pageKind":"pdf","sourcePage":65,"unit":9,"unitCN":"感受人生","unitTitle":"Cảm nhận về đời người","pdfStart":65,"pdfEnd":71,"pdfPages":189,"pdfSize":30174531,"wbStart":51,"wbEnd":57,"wbPages":156,"wbSize":30941021},{"id":"book-5-26","level":5,"volume":2,"n":26,"page":72,"title":"你属于哪一种“忙”？","book":"1IbUYUbvq09Jdf9tX8d1HFu3Qf5P9w7xU","workbook":"1ket57TBMwAKjIYa1qq4pwDyP_TNoPATk","titleCN":"你属于哪一种“忙”？","titleVI":"Bạn thuộc nhóm người “bận rộn” nào?","titleVerified":true,"pageKind":"pdf","sourcePage":72,"unit":9,"unitCN":"感受人生","unitTitle":"Cảm nhận về đời người","pdfStart":72,"pdfEnd":79,"pdfPages":189,"pdfSize":30174531,"wbStart":58,"wbEnd":64,"wbPages":156,"wbSize":30941021},{"id":"book-5-27","level":5,"volume":2,"n":27,"page":80,"title":"下棋","book":"1IbUYUbvq09Jdf9tX8d1HFu3Qf5P9w7xU","workbook":"1ket57TBMwAKjIYa1qq4pwDyP_TNoPATk","titleCN":"下棋","titleVI":"Đánh cờ","titleVerified":true,"pageKind":"pdf","sourcePage":80,"unit":9,"unitCN":"感受人生","unitTitle":"Cảm nhận về đời người","pdfStart":80,"pdfEnd":88,"pdfPages":189,"pdfSize":30174531,"wbStart":65,"wbEnd":72,"wbPages":156,"wbSize":30941021},{"id":"book-5-28","level":5,"volume":2,"n":28,"page":89,"title":"最受欢迎的毕业生","book":"1IbUYUbvq09Jdf9tX8d1HFu3Qf5P9w7xU","workbook":"1ket57TBMwAKjIYa1qq4pwDyP_TNoPATk","titleCN":"最受欢迎的毕业生","titleVI":"Người tốt nghiệp được hoan nghênh nhất","titleVerified":true,"pageKind":"pdf","sourcePage":89,"unit":10,"unitCN":"关注经济","unitTitle":"Quan tâm kinh tế","pdfStart":89,"pdfEnd":96,"pdfPages":189,"pdfSize":30174531,"wbStart":73,"wbEnd":79,"wbPages":156,"wbSize":30941021},{"id":"book-5-29","level":5,"volume":2,"n":29,"page":97,"title":"培养对手","book":"1IbUYUbvq09Jdf9tX8d1HFu3Qf5P9w7xU","workbook":"1ket57TBMwAKjIYa1qq4pwDyP_TNoPATk","titleCN":"培养对手","titleVI":"Đào tạo đối thủ","titleVerified":true,"pageKind":"pdf","sourcePage":97,"unit":10,"unitCN":"关注经济","unitTitle":"Quan tâm kinh tế","pdfStart":97,"pdfEnd":104,"pdfPages":189,"pdfSize":30174531,"wbStart":80,"wbEnd":86,"wbPages":156,"wbSize":30941021},{"id":"book-5-30","level":5,"volume":2,"n":30,"page":105,"title":"竞争让市场更高效。","book":"1IbUYUbvq09Jdf9tX8d1HFu3Qf5P9w7xU","workbook":"1ket57TBMwAKjIYa1qq4pwDyP_TNoPATk","titleCN":"竞争让市场更高效。","titleVI":"Cạnh tranh khiến thị trường phát triển.","titleVerified":true,"pageKind":"pdf","sourcePage":105,"unit":10,"unitCN":"关注经济","unitTitle":"Quan tâm kinh tế","pdfStart":105,"pdfEnd":114,"pdfPages":189,"pdfSize":30174531,"wbStart":87,"wbEnd":94,"wbPages":156,"wbSize":30941021},{"id":"book-5-31","level":5,"volume":2,"n":31,"page":115,"title":"登门槛效应","book":"1IbUYUbvq09Jdf9tX8d1HFu3Qf5P9w7xU","workbook":"1ket57TBMwAKjIYa1qq4pwDyP_TNoPATk","titleCN":"登门槛效应","titleVI":"Hiệu ứng đặt chân vào cửa","titleVerified":true,"pageKind":"pdf","sourcePage":115,"unit":11,"unitCN":"观察社会","unitTitle":"Quan sát xã hội","pdfStart":115,"pdfEnd":122,"pdfPages":189,"pdfSize":30174531,"wbStart":95,"wbEnd":101,"wbPages":156,"wbSize":30941021},{"id":"book-5-32","level":5,"volume":2,"n":32,"page":123,"title":"身边的环保","book":"1IbUYUbvq09Jdf9tX8d1HFu3Qf5P9w7xU","workbook":"1ket57TBMwAKjIYa1qq4pwDyP_TNoPATk","titleCN":"身边的环保","titleVI":"Bảo vệ môi trường quanh ta","titleVerified":true,"pageKind":"pdf","sourcePage":123,"unit":11,"unitCN":"观察社会","unitTitle":"Quan sát xã hội","pdfStart":123,"pdfEnd":130,"pdfPages":189,"pdfSize":30174531,"wbStart":102,"wbEnd":108,"wbPages":156,"wbSize":30941021},{"id":"book-5-33","level":5,"volume":2,"n":33,"page":131,"title":"以堵治堵——缓解交通有妙招","book":"1IbUYUbvq09Jdf9tX8d1HFu3Qf5P9w7xU","workbook":"1ket57TBMwAKjIYa1qq4pwDyP_TNoPATk","titleCN":"以堵治堵——缓解交通有妙招","titleVI":"“Dùng tắc trị tắc” – tuyệt chiêu giảm tải giao thông","titleVerified":true,"pageKind":"pdf","sourcePage":131,"unit":11,"unitCN":"观察社会","unitTitle":"Quan sát xã hội","pdfStart":131,"pdfEnd":140,"pdfPages":189,"pdfSize":30174531,"wbStart":109,"wbEnd":116,"wbPages":156,"wbSize":30941021},{"id":"book-5-34","level":5,"volume":2,"n":34,"page":141,"title":"鸟儿的护肤术","book":"1IbUYUbvq09Jdf9tX8d1HFu3Qf5P9w7xU","workbook":"1ket57TBMwAKjIYa1qq4pwDyP_TNoPATk","titleCN":"鸟儿的护肤术","titleVI":"Cách loài chim bảo vệ da","titleVerified":true,"pageKind":"pdf","sourcePage":141,"unit":12,"unitCN":"亲近自然","unitTitle":"Gần với thiên nhiên","pdfStart":141,"pdfEnd":148,"pdfPages":189,"pdfSize":30174531,"wbStart":117,"wbEnd":123,"wbPages":156,"wbSize":30941021},{"id":"book-5-35","level":5,"volume":2,"n":35,"page":149,"title":"植物会出汗。","book":"1IbUYUbvq09Jdf9tX8d1HFu3Qf5P9w7xU","workbook":"1ket57TBMwAKjIYa1qq4pwDyP_TNoPATk","titleCN":"植物会出汗。","titleVI":"Thực vật cũng đổ mồ hôi.","titleVerified":true,"pageKind":"pdf","sourcePage":149,"unit":12,"unitCN":"亲近自然","unitTitle":"Gần với thiên nhiên","pdfStart":149,"pdfEnd":156,"pdfPages":189,"pdfSize":30174531,"wbStart":124,"wbEnd":130,"wbPages":156,"wbSize":30941021},{"id":"book-5-36","level":5,"volume":2,"n":36,"page":157,"title":"老舍与养花","book":"1IbUYUbvq09Jdf9tX8d1HFu3Qf5P9w7xU","workbook":"1ket57TBMwAKjIYa1qq4pwDyP_TNoPATk","titleCN":"老舍与养花","titleVI":"Lão Xá và hoa","titleVerified":true,"pageKind":"pdf","sourcePage":157,"unit":12,"unitCN":"亲近自然","unitTitle":"Gần với thiên nhiên","pdfStart":157,"pdfEnd":164,"pdfPages":189,"pdfSize":30174531,"wbStart":131,"wbEnd":137,"wbPages":156,"wbSize":30941021},{"id":"book-6-1","level":6,"volume":1,"n":1,"page":14,"title":"孩子给我们的启示","book":"1AoFmwIpSVb6Je3IkERSPYENShDPShruH","workbook":"1D_XQglcW1XTahJcxXbyyjsVI7chzRVwk","titleCN":"孩子给我们的启示","titleVI":"Điều con trẻ dạy chúng ta","titleVerified":true,"pageKind":"printed","sourcePage":14,"unit":1,"unitCN":"生活点滴","unitTitle":"Những việc nhỏ nhặt trong cuộc sống","pdfStart":14,"pdfEnd":23,"pdfPages":247,"pdfSize":56426329,"wbStart":8,"wbEnd":15,"wbPages":180,"wbSize":38547334},{"id":"book-6-2","level":6,"volume":1,"n":2,"page":24,"title":"父母之爱","book":"1AoFmwIpSVb6Je3IkERSPYENShDPShruH","workbook":"1D_XQglcW1XTahJcxXbyyjsVI7chzRVwk","titleCN":"父母之爱","titleVI":"Tình yêu của ba mẹ","titleVerified":true,"pageKind":"printed","sourcePage":24,"unit":1,"unitCN":"生活点滴","unitTitle":"Những việc nhỏ nhặt trong cuộc sống","pdfStart":24,"pdfEnd":32,"pdfPages":247,"pdfSize":56426329,"wbStart":16,"wbEnd":23,"wbPages":180,"wbSize":38547334},{"id":"book-6-3","level":6,"volume":1,"n":3,"page":33,"title":"一盒月饼","book":"1AoFmwIpSVb6Je3IkERSPYENShDPShruH","workbook":"1D_XQglcW1XTahJcxXbyyjsVI7chzRVwk","titleCN":"一盒月饼","titleVI":"Một hộp bánh Trung thu","titleVerified":true,"pageKind":"printed","sourcePage":33,"unit":1,"unitCN":"生活点滴","unitTitle":"Những việc nhỏ nhặt trong cuộc sống","pdfStart":33,"pdfEnd":43,"pdfPages":247,"pdfSize":56426329,"wbStart":24,"wbEnd":31,"wbPages":180,"wbSize":38547334},{"id":"book-6-4","level":6,"volume":1,"n":4,"page":44,"title":"完美的胜利","book":"1AoFmwIpSVb6Je3IkERSPYENShDPShruH","workbook":"1D_XQglcW1XTahJcxXbyyjsVI7chzRVwk","titleCN":"完美的胜利","titleVI":"Chiến thắng hoàn hảo","titleVerified":true,"pageKind":"printed","sourcePage":44,"unit":1,"unitCN":"生活点滴","unitTitle":"Những việc nhỏ nhặt trong cuộc sống","pdfStart":44,"pdfEnd":53,"pdfPages":247,"pdfSize":56426329,"wbStart":32,"wbEnd":41,"wbPages":180,"wbSize":38547334},{"id":"book-6-5","level":6,"volume":1,"n":5,"page":54,"title":"学一门外语需要理由吗？","book":"1AoFmwIpSVb6Je3IkERSPYENShDPShruH","workbook":"1D_XQglcW1XTahJcxXbyyjsVI7chzRVwk","titleCN":"学一门外语需要理由吗？","titleVI":"Học ngoại ngữ cần lý do ư?","titleVerified":true,"pageKind":"printed","sourcePage":54,"unit":2,"unitCN":"不甘平庸","unitTitle":"Không cam chịu tầm thường","pdfStart":54,"pdfEnd":64,"pdfPages":247,"pdfSize":56426329,"wbStart":42,"wbEnd":49,"wbPages":180,"wbSize":38547334},{"id":"book-6-6","level":6,"volume":1,"n":6,"page":65,"title":"当好职场插班生","book":"1AoFmwIpSVb6Je3IkERSPYENShDPShruH","workbook":"1D_XQglcW1XTahJcxXbyyjsVI7chzRVwk","titleCN":"当好职场插班生","titleVI":"Hãy là học sinh giỏi tại nơi làm việc","titleVerified":true,"pageKind":"printed","sourcePage":65,"unit":2,"unitCN":"不甘平庸","unitTitle":"Không cam chịu tầm thường","pdfStart":65,"pdfEnd":73,"pdfPages":247,"pdfSize":56426329,"wbStart":50,"wbEnd":57,"wbPages":180,"wbSize":38547334},{"id":"book-6-7","level":6,"volume":1,"n":7,"page":74,"title":"我的人生我做主。","book":"1AoFmwIpSVb6Je3IkERSPYENShDPShruH","workbook":"1D_XQglcW1XTahJcxXbyyjsVI7chzRVwk","titleCN":"我的人生我做主。","titleVI":"Tôi làm chủ cuộc đời tôi.","titleVerified":true,"pageKind":"printed","sourcePage":74,"unit":2,"unitCN":"不甘平庸","unitTitle":"Không cam chịu tầm thường","pdfStart":74,"pdfEnd":84,"pdfPages":247,"pdfSize":56426329,"wbStart":58,"wbEnd":65,"wbPages":180,"wbSize":38547334},{"id":"book-6-8","level":6,"volume":1,"n":8,"page":85,"title":"遇见原来的我","book":"1AoFmwIpSVb6Je3IkERSPYENShDPShruH","workbook":"1D_XQglcW1XTahJcxXbyyjsVI7chzRVwk","titleCN":"遇见原来的我","titleVI":"Gặp lại tôi của ngày xưa","titleVerified":true,"pageKind":"printed","sourcePage":85,"unit":2,"unitCN":"不甘平庸","unitTitle":"Không cam chịu tầm thường","pdfStart":85,"pdfEnd":95,"pdfPages":247,"pdfSize":56426329,"wbStart":66,"wbEnd":75,"wbPages":180,"wbSize":38547334},{"id":"book-6-9","level":6,"volume":1,"n":9,"page":96,"title":"不用手机的日子","book":"1AoFmwIpSVb6Je3IkERSPYENShDPShruH","workbook":"1D_XQglcW1XTahJcxXbyyjsVI7chzRVwk","titleCN":"不用手机的日子","titleVI":"Một ngày không sử dụng điện thoại di động","titleVerified":true,"pageKind":"printed","sourcePage":96,"unit":3,"unitCN":"多彩社会","unitTitle":"Xã hội nhiều màu sắc","pdfStart":96,"pdfEnd":106,"pdfPages":247,"pdfSize":56426329,"wbStart":76,"wbEnd":83,"wbPages":180,"wbSize":38547334},{"id":"book-6-10","level":6,"volume":1,"n":10,"page":107,"title":"全球化视野中的中国饮食","book":"1AoFmwIpSVb6Je3IkERSPYENShDPShruH","workbook":"1D_XQglcW1XTahJcxXbyyjsVI7chzRVwk","titleCN":"全球化视野中的中国饮食","titleVI":"Thức ăn Trung Quốc trong xu thế toàn cầu hóa","titleVerified":true,"pageKind":"printed","sourcePage":107,"unit":3,"unitCN":"多彩社会","unitTitle":"Xã hội nhiều màu sắc","pdfStart":107,"pdfEnd":115,"pdfPages":247,"pdfSize":56426329,"wbStart":84,"wbEnd":91,"wbPages":180,"wbSize":38547334},{"id":"book-6-11","level":6,"volume":1,"n":11,"page":116,"title":"我不在时，猫在干什么？","book":"1AoFmwIpSVb6Je3IkERSPYENShDPShruH","workbook":"1D_XQglcW1XTahJcxXbyyjsVI7chzRVwk","titleCN":"我不在时，猫在干什么？","titleVI":"Các chú mèo làm gì khi tôi đi vắng?","titleVerified":true,"pageKind":"printed","sourcePage":116,"unit":3,"unitCN":"多彩社会","unitTitle":"Xã hội nhiều màu sắc","pdfStart":116,"pdfEnd":125,"pdfPages":247,"pdfSize":56426329,"wbStart":92,"wbEnd":99,"wbPages":180,"wbSize":38547334},{"id":"book-6-12","level":6,"volume":1,"n":12,"page":126,"title":"我们都爱白噪音。","book":"1AoFmwIpSVb6Je3IkERSPYENShDPShruH","workbook":"1D_XQglcW1XTahJcxXbyyjsVI7chzRVwk","titleCN":"我们都爱白噪音。","titleVI":"Chúng ta đều yêu tiếng ồn trắng.","titleVerified":true,"pageKind":"printed","sourcePage":126,"unit":3,"unitCN":"多彩社会","unitTitle":"Xã hội nhiều màu sắc","pdfStart":126,"pdfEnd":135,"pdfPages":247,"pdfSize":56426329,"wbStart":100,"wbEnd":109,"wbPages":180,"wbSize":38547334},{"id":"book-6-13","level":6,"volume":1,"n":13,"page":136,"title":"从旅游指南看世事变迁","book":"1AoFmwIpSVb6Je3IkERSPYENShDPShruH","workbook":"1D_XQglcW1XTahJcxXbyyjsVI7chzRVwk","titleCN":"从旅游指南看世事变迁","titleVI":"Nhìn thế sự đổi thay qua trang sách cẩm nang du lịch","titleVerified":true,"pageKind":"printed","sourcePage":136,"unit":4,"unitCN":"走遍天下","unitTitle":"Đi khắp thế giới","pdfStart":136,"pdfEnd":146,"pdfPages":247,"pdfSize":56426329,"wbStart":110,"wbEnd":117,"wbPages":180,"wbSize":38547334},{"id":"book-6-14","level":6,"volume":1,"n":14,"page":147,"title":"背着电饭锅拍北极","book":"1AoFmwIpSVb6Je3IkERSPYENShDPShruH","workbook":"1D_XQglcW1XTahJcxXbyyjsVI7chzRVwk","titleCN":"背着电饭锅拍北极","titleVI":"Vác nồi cơm điện đi chụp ảnh Bắc Cực","titleVerified":true,"pageKind":"printed","sourcePage":147,"unit":4,"unitCN":"走遍天下","unitTitle":"Đi khắp thế giới","pdfStart":147,"pdfEnd":155,"pdfPages":247,"pdfSize":56426329,"wbStart":118,"wbEnd":125,"wbPages":180,"wbSize":38547334},{"id":"book-6-15","level":6,"volume":1,"n":15,"page":156,"title":"山脉上的雕刻","book":"1AoFmwIpSVb6Je3IkERSPYENShDPShruH","workbook":"1D_XQglcW1XTahJcxXbyyjsVI7chzRVwk","titleCN":"山脉上的雕刻","titleVI":"Các tác phẩm điêu khắc trên dãy núi","titleVerified":true,"pageKind":"printed","sourcePage":156,"unit":4,"unitCN":"走遍天下","unitTitle":"Đi khắp thế giới","pdfStart":156,"pdfEnd":166,"pdfPages":247,"pdfSize":56426329,"wbStart":126,"wbEnd":133,"wbPages":180,"wbSize":38547334},{"id":"book-6-16","level":6,"volume":1,"n":16,"page":167,"title":"徐健和他的野生动物摄影师们","book":"1AoFmwIpSVb6Je3IkERSPYENShDPShruH","workbook":"1D_XQglcW1XTahJcxXbyyjsVI7chzRVwk","titleCN":"徐健和他的野生动物摄影师们","titleVI":"Từ Kiện và các nhà nhiếp ảnh động vật hoang dã","titleVerified":true,"pageKind":"printed","sourcePage":167,"unit":4,"unitCN":"走遍天下","unitTitle":"Đi khắp thế giới","pdfStart":167,"pdfEnd":177,"pdfPages":247,"pdfSize":56426329,"wbStart":134,"wbEnd":143,"wbPages":180,"wbSize":38547334},{"id":"book-6-17","level":6,"volume":1,"n":17,"page":178,"title":"小动物眼中的慢世界","book":"1AoFmwIpSVb6Je3IkERSPYENShDPShruH","workbook":"1D_XQglcW1XTahJcxXbyyjsVI7chzRVwk","titleCN":"小动物眼中的慢世界","titleVI":"Thế giới chậm trong mắt động vật nhỏ","titleVerified":true,"pageKind":"printed","sourcePage":178,"unit":5,"unitCN":"美丽家园","unitTitle":"Quê hương xinh đẹp","pdfStart":178,"pdfEnd":187,"pdfPages":247,"pdfSize":56426329,"wbStart":144,"wbEnd":151,"wbPages":180,"wbSize":38547334},{"id":"book-6-18","level":6,"volume":1,"n":18,"page":188,"title":"神奇的丝瓜","book":"1AoFmwIpSVb6Je3IkERSPYENShDPShruH","workbook":"1D_XQglcW1XTahJcxXbyyjsVI7chzRVwk","titleCN":"神奇的丝瓜","titleVI":"Quả mướp thần kỳ","titleVerified":true,"pageKind":"printed","sourcePage":188,"unit":5,"unitCN":"美丽家园","unitTitle":"Quê hương xinh đẹp","pdfStart":188,"pdfEnd":196,"pdfPages":247,"pdfSize":56426329,"wbStart":152,"wbEnd":159,"wbPages":180,"wbSize":38547334},{"id":"book-6-19","level":6,"volume":1,"n":19,"page":197,"title":"无阳光的深海世界","book":"1AoFmwIpSVb6Je3IkERSPYENShDPShruH","workbook":"1D_XQglcW1XTahJcxXbyyjsVI7chzRVwk","titleCN":"无阳光的深海世界","titleVI":"Thế giới biển sâu không ánh mặt trời","titleVerified":true,"pageKind":"printed","sourcePage":197,"unit":5,"unitCN":"美丽家园","unitTitle":"Quê hương xinh đẹp","pdfStart":197,"pdfEnd":206,"pdfPages":247,"pdfSize":56426329,"wbStart":160,"wbEnd":167,"wbPages":180,"wbSize":38547334},{"id":"book-6-20","level":6,"volume":1,"n":20,"page":207,"title":"金鸡窝","book":"1AoFmwIpSVb6Je3IkERSPYENShDPShruH","workbook":"1D_XQglcW1XTahJcxXbyyjsVI7chzRVwk","titleCN":"金鸡窝","titleVI":"Ổ gà vàng","titleVerified":true,"pageKind":"printed","sourcePage":207,"unit":5,"unitCN":"美丽家园","unitTitle":"Quê hương xinh đẹp","pdfStart":207,"pdfEnd":215,"pdfPages":247,"pdfSize":56426329,"wbStart":168,"wbEnd":176,"wbPages":180,"wbSize":38547334},{"id":"book-6-21","level":6,"volume":2,"n":21,"page":14,"title":"未来商店","book":"12Hi3x7-_Uw6SIxGkFwbdgn5t0L17XyUV","workbook":"1wxa5PQwAJ6m3Un3nNj4PZAqjJAqy2dxJ","titleCN":"未来商店","titleVI":"Cửa hàng tương lai","titleVerified":true,"pageKind":"printed","sourcePage":14,"unit":6,"unitCN":"趣味世界","unitTitle":"Thế giới thú vị","pdfStart":14,"pdfEnd":22,"pdfPages":257,"pdfSize":60777800,"wbStart":8,"wbEnd":15,"wbPages":197,"wbSize":43418786},{"id":"book-6-22","level":6,"volume":2,"n":22,"page":23,"title":"2050年的汽车什么样？","book":"12Hi3x7-_Uw6SIxGkFwbdgn5t0L17XyUV","workbook":"1wxa5PQwAJ6m3Un3nNj4PZAqjJAqy2dxJ","titleCN":"2050年的汽车什么样？","titleVI":"Xe hơi năm 2050 sẽ như thế nào?","titleVerified":true,"pageKind":"printed","sourcePage":23,"unit":6,"unitCN":"趣味世界","unitTitle":"Thế giới thú vị","pdfStart":23,"pdfEnd":32,"pdfPages":257,"pdfSize":60777800,"wbStart":16,"wbEnd":23,"wbPages":197,"wbSize":43418786},{"id":"book-6-23","level":6,"volume":2,"n":23,"page":33,"title":"大数据时代","book":"12Hi3x7-_Uw6SIxGkFwbdgn5t0L17XyUV","workbook":"1wxa5PQwAJ6m3Un3nNj4PZAqjJAqy2dxJ","titleCN":"大数据时代","titleVI":"Thời đại dữ liệu lớn","titleVerified":true,"pageKind":"printed","sourcePage":33,"unit":6,"unitCN":"趣味世界","unitTitle":"Thế giới thú vị","pdfStart":33,"pdfEnd":41,"pdfPages":257,"pdfSize":60777800,"wbStart":24,"wbEnd":31,"wbPages":197,"wbSize":43418786},{"id":"book-6-24","level":6,"volume":2,"n":24,"page":42,"title":"体育明星们的离奇遭遇","book":"12Hi3x7-_Uw6SIxGkFwbdgn5t0L17XyUV","workbook":"1wxa5PQwAJ6m3Un3nNj4PZAqjJAqy2dxJ","titleCN":"体育明星们的离奇遭遇","titleVI":"Cảnh ngộ ly kỳ của các ngôi sao thể thao","titleVerified":true,"pageKind":"printed","sourcePage":42,"unit":6,"unitCN":"趣味世界","unitTitle":"Thế giới thú vị","pdfStart":42,"pdfEnd":51,"pdfPages":257,"pdfSize":60777800,"wbStart":32,"wbEnd":41,"wbPages":197,"wbSize":43418786},{"id":"book-6-25","level":6,"volume":2,"n":25,"page":52,"title":"草船借箭","book":"12Hi3x7-_Uw6SIxGkFwbdgn5t0L17XyUV","workbook":"1wxa5PQwAJ6m3Un3nNj4PZAqjJAqy2dxJ","titleCN":"草船借箭","titleVI":"Thuyền cỏ mượn tên","titleVerified":true,"pageKind":"printed","sourcePage":52,"unit":7,"unitCN":"经典阅读","unitTitle":"Đọc các tác phẩm kinh điển","pdfStart":52,"pdfEnd":61,"pdfPages":257,"pdfSize":60777800,"wbStart":42,"wbEnd":49,"wbPages":197,"wbSize":43418786},{"id":"book-6-26","level":6,"volume":2,"n":26,"page":62,"title":"奇异的灯光","book":"12Hi3x7-_Uw6SIxGkFwbdgn5t0L17XyUV","workbook":"1wxa5PQwAJ6m3Un3nNj4PZAqjJAqy2dxJ","titleCN":"奇异的灯光","titleVI":"Ánh sáng kỳ lạ","titleVerified":true,"pageKind":"printed","sourcePage":62,"unit":7,"unitCN":"经典阅读","unitTitle":"Đọc các tác phẩm kinh điển","pdfStart":62,"pdfEnd":70,"pdfPages":257,"pdfSize":60777800,"wbStart":50,"wbEnd":57,"wbPages":197,"wbSize":43418786},{"id":"book-6-27","level":6,"volume":2,"n":27,"page":71,"title":"完璧归赵","book":"12Hi3x7-_Uw6SIxGkFwbdgn5t0L17XyUV","workbook":"1wxa5PQwAJ6m3Un3nNj4PZAqjJAqy2dxJ","titleCN":"完璧归赵","titleVI":"Trả ngọc nguyên vẹn cho nước Triệu","titleVerified":true,"pageKind":"printed","sourcePage":71,"unit":7,"unitCN":"经典阅读","unitTitle":"Đọc các tác phẩm kinh điển","pdfStart":71,"pdfEnd":80,"pdfPages":257,"pdfSize":60777800,"wbStart":58,"wbEnd":65,"wbPages":197,"wbSize":43418786},{"id":"book-6-28","level":6,"volume":2,"n":28,"page":81,"title":"高山流水遇知音","book":"12Hi3x7-_Uw6SIxGkFwbdgn5t0L17XyUV","workbook":"1wxa5PQwAJ6m3Un3nNj4PZAqjJAqy2dxJ","titleCN":"高山流水遇知音","titleVI":"Cao sơn lưu thủy gặp tri âm","titleVerified":true,"pageKind":"printed","sourcePage":81,"unit":7,"unitCN":"经典阅读","unitTitle":"Đọc các tác phẩm kinh điển","pdfStart":81,"pdfEnd":91,"pdfPages":257,"pdfSize":60777800,"wbStart":66,"wbEnd":75,"wbPages":197,"wbSize":43418786},{"id":"book-6-29","level":6,"volume":2,"n":29,"page":92,"title":"“笑”的备忘录","book":"12Hi3x7-_Uw6SIxGkFwbdgn5t0L17XyUV","workbook":"1wxa5PQwAJ6m3Un3nNj4PZAqjJAqy2dxJ","titleCN":"“笑”的备忘录","titleVI":"Bản ghi nhớ việc cười","titleVerified":true,"pageKind":"printed","sourcePage":92,"unit":8,"unitCN":"人体探秘","unitTitle":"Khám phá bí mật cơ thể người","pdfStart":92,"pdfEnd":102,"pdfPages":257,"pdfSize":60777800,"wbStart":76,"wbEnd":83,"wbPages":197,"wbSize":43418786},{"id":"book-6-30","level":6,"volume":2,"n":30,"page":103,"title":"你睡好了吗？","book":"12Hi3x7-_Uw6SIxGkFwbdgn5t0L17XyUV","workbook":"1wxa5PQwAJ6m3Un3nNj4PZAqjJAqy2dxJ","titleCN":"你睡好了吗？","titleVI":"Bạn ngủ ngon không?","titleVerified":true,"pageKind":"printed","sourcePage":103,"unit":8,"unitCN":"人体探秘","unitTitle":"Khám phá bí mật cơ thể người","pdfStart":103,"pdfEnd":111,"pdfPages":257,"pdfSize":60777800,"wbStart":84,"wbEnd":91,"wbPages":197,"wbSize":43418786},{"id":"book-6-31","level":6,"volume":2,"n":31,"page":112,"title":"运动的学问","book":"12Hi3x7-_Uw6SIxGkFwbdgn5t0L17XyUV","workbook":"1wxa5PQwAJ6m3Un3nNj4PZAqjJAqy2dxJ","titleCN":"运动的学问","titleVI":"Kiến thức tập thể dục","titleVerified":true,"pageKind":"printed","sourcePage":112,"unit":8,"unitCN":"人体探秘","unitTitle":"Khám phá bí mật cơ thể người","pdfStart":112,"pdfEnd":121,"pdfPages":257,"pdfSize":60777800,"wbStart":92,"wbEnd":99,"wbPages":197,"wbSize":43418786},{"id":"book-6-32","level":6,"volume":2,"n":32,"page":122,"title":"有时，不妨悲伤","book":"12Hi3x7-_Uw6SIxGkFwbdgn5t0L17XyUV","workbook":"1wxa5PQwAJ6m3Un3nNj4PZAqjJAqy2dxJ","titleCN":"有时，不妨悲伤","titleVI":"Đôi lúc cũng nên buồn","titleVerified":true,"pageKind":"printed","sourcePage":122,"unit":8,"unitCN":"人体探秘","unitTitle":"Khám phá bí mật cơ thể người","pdfStart":122,"pdfEnd":133,"pdfPages":257,"pdfSize":60777800,"wbStart":100,"wbEnd":109,"wbPages":197,"wbSize":43418786},{"id":"book-6-33","level":6,"volume":2,"n":33,"page":134,"title":"怀念慢生活","book":"12Hi3x7-_Uw6SIxGkFwbdgn5t0L17XyUV","workbook":"1wxa5PQwAJ6m3Un3nNj4PZAqjJAqy2dxJ","titleCN":"怀念慢生活","titleVI":"Nhớ (lúc) sống chậm","titleVerified":true,"pageKind":"printed","sourcePage":134,"unit":9,"unitCN":"古今博览","unitTitle":"Tinh thông kim cổ","pdfStart":134,"pdfEnd":142,"pdfPages":257,"pdfSize":60777800,"wbStart":110,"wbEnd":117,"wbPages":197,"wbSize":43418786},{"id":"book-6-34","level":6,"volume":2,"n":34,"page":143,"title":"为文物而生的人","book":"12Hi3x7-_Uw6SIxGkFwbdgn5t0L17XyUV","workbook":"1wxa5PQwAJ6m3Un3nNj4PZAqjJAqy2dxJ","titleCN":"为文物而生的人","titleVI":"Một người dành cả cuộc đời cho các di vật văn hóa","titleVerified":true,"pageKind":"printed","sourcePage":143,"unit":9,"unitCN":"古今博览","unitTitle":"Tinh thông kim cổ","pdfStart":143,"pdfEnd":153,"pdfPages":257,"pdfSize":60777800,"wbStart":118,"wbEnd":125,"wbPages":197,"wbSize":43418786},{"id":"book-6-35","level":6,"volume":2,"n":35,"page":154,"title":"走近木版年画","book":"12Hi3x7-_Uw6SIxGkFwbdgn5t0L17XyUV","workbook":"1wxa5PQwAJ6m3Un3nNj4PZAqjJAqy2dxJ","titleCN":"走近木版年画","titleVI":"Đến với tranh Tết mộc bản","titleVerified":true,"pageKind":"printed","sourcePage":154,"unit":9,"unitCN":"古今博览","unitTitle":"Tinh thông kim cổ","pdfStart":154,"pdfEnd":164,"pdfPages":257,"pdfSize":60777800,"wbStart":126,"wbEnd":133,"wbPages":197,"wbSize":43418786},{"id":"book-6-36","level":6,"volume":2,"n":36,"page":165,"title":"中国古代书院","book":"12Hi3x7-_Uw6SIxGkFwbdgn5t0L17XyUV","workbook":"1wxa5PQwAJ6m3Un3nNj4PZAqjJAqy2dxJ","titleCN":"中国古代书院","titleVI":"Trường học Trung Quốc thời xưa","titleVerified":true,"pageKind":"printed","sourcePage":165,"unit":9,"unitCN":"古今博览","unitTitle":"Tinh thông kim cổ","pdfStart":165,"pdfEnd":175,"pdfPages":257,"pdfSize":60777800,"wbStart":134,"wbEnd":143,"wbPages":197,"wbSize":43418786},{"id":"book-6-37","level":6,"volume":2,"n":37,"page":176,"title":"警察的故事","book":"12Hi3x7-_Uw6SIxGkFwbdgn5t0L17XyUV","workbook":"1wxa5PQwAJ6m3Un3nNj4PZAqjJAqy2dxJ","titleCN":"警察的故事","titleVI":"Chuyện của cảnh sát","titleVerified":true,"pageKind":"printed","sourcePage":176,"unit":10,"unitCN":"热点追踪","unitTitle":"Theo dõi các chủ đề nóng hổi","pdfStart":176,"pdfEnd":186,"pdfPages":257,"pdfSize":60777800,"wbStart":144,"wbEnd":151,"wbPages":197,"wbSize":43418786},{"id":"book-6-38","level":6,"volume":2,"n":38,"page":187,"title":"慧眼捕捉商机","book":"12Hi3x7-_Uw6SIxGkFwbdgn5t0L17XyUV","workbook":"1wxa5PQwAJ6m3Un3nNj4PZAqjJAqy2dxJ","titleCN":"慧眼捕捉商机","titleVI":"“Tuệ nhãn” nắm bắt thời cơ","titleVerified":true,"pageKind":"printed","sourcePage":187,"unit":10,"unitCN":"热点追踪","unitTitle":"Theo dõi các chủ đề nóng hổi","pdfStart":187,"pdfEnd":197,"pdfPages":257,"pdfSize":60777800,"wbStart":152,"wbEnd":159,"wbPages":197,"wbSize":43418786},{"id":"book-6-39","level":6,"volume":2,"n":39,"page":198,"title":"互联网时代的生活","book":"12Hi3x7-_Uw6SIxGkFwbdgn5t0L17XyUV","workbook":"1wxa5PQwAJ6m3Un3nNj4PZAqjJAqy2dxJ","titleCN":"互联网时代的生活","titleVI":"Cuộc sống trong thời đại Internet","titleVerified":true,"pageKind":"printed","sourcePage":198,"unit":10,"unitCN":"热点追踪","unitTitle":"Theo dõi các chủ đề nóng hổi","pdfStart":198,"pdfEnd":207,"pdfPages":257,"pdfSize":60777800,"wbStart":160,"wbEnd":167,"wbPages":197,"wbSize":43418786},{"id":"book-6-40","level":6,"volume":2,"n":40,"page":208,"title":"人类超能力会改变世界纪录吗？","book":"12Hi3x7-_Uw6SIxGkFwbdgn5t0L17XyUV","workbook":"1wxa5PQwAJ6m3Un3nNj4PZAqjJAqy2dxJ","titleCN":"人类超能力会改变世界纪录吗？","titleVI":"Siêu năng lực của con người có làm thay đổi kỷ lục thế giới?","titleVerified":true,"pageKind":"printed","sourcePage":208,"unit":10,"unitCN":"热点追踪","unitTitle":"Theo dõi các chủ đề nóng hổi","pdfStart":208,"pdfEnd":218,"pdfPages":257,"pdfSize":60777800,"wbStart":168,"wbEnd":176,"wbPages":197,"wbSize":43418786},{"id":"book-79-1","level":79,"volume":1,"n":1,"unit":1,"unitTitle":"Giáo dục","title":"没有高考，你怎么拼得过富二代？","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"没有高考，你怎么拼得过富二代？","titleVI":"Cơ hội giáo dục và bất bình đẳng","titleVerified":true,"unitCN":"教育篇","sourceIndex":"课文一","pdfStart":3,"pdfEnd":13,"pdfPages":373,"pdfSize":9178445},{"id":"book-79-2","level":79,"volume":1,"n":2,"unit":1,"unitTitle":"Giáo dục","title":"学区房情结怎么破？","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"学区房情结怎么破？","titleVI":"Nhà ở gắn với trường học","titleVerified":true,"unitCN":"教育篇","sourceIndex":"课文二","pdfStart":14,"pdfEnd":24,"pdfPages":373,"pdfSize":9178445},{"id":"book-79-3","level":79,"volume":1,"n":3,"unit":1,"unitTitle":"Giáo dục","title":"“高考移民”动了谁的奶酪？","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"“高考移民”动了谁的奶酪？","titleVI":"Di chuyển để tham gia kỳ thi","titleVerified":true,"unitCN":"教育篇","sourceIndex":"课文三","pdfStart":25,"pdfEnd":46,"pdfPages":373,"pdfSize":9178445},{"id":"book-79-4","level":79,"volume":1,"n":4,"unit":2,"unitTitle":"Xã hội đương đại","title":"融不进的城市，回不去的农村","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"融不进的城市，回不去的农村","titleVI":"Đô thị hóa và nông thôn","titleVerified":true,"unitCN":"时代篇","sourceIndex":"课文一","pdfStart":47,"pdfEnd":58,"pdfPages":373,"pdfSize":9178445},{"id":"book-79-5","level":79,"volume":1,"n":5,"unit":2,"unitTitle":"Xã hội đương đại","title":"信息化社会：“一个都不能少”","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"信息化社会：“一个都不能少”","titleVI":"Khả năng tiếp cận công nghệ thông tin","titleVerified":true,"unitCN":"时代篇","sourceIndex":"课文二","pdfStart":59,"pdfEnd":69,"pdfPages":373,"pdfSize":9178445},{"id":"book-79-6","level":79,"volume":1,"n":6,"unit":2,"unitTitle":"Xã hội đương đại","title":"群体性孤独：网络社交正在扼杀深度关系","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"群体性孤独：网络社交正在扼杀深度关系","titleVI":"Cô đơn trong quan hệ trực tuyến","titleVerified":true,"unitCN":"时代篇","sourceIndex":"课文三","pdfStart":70,"pdfEnd":88,"pdfPages":373,"pdfSize":9178445},{"id":"book-79-7","level":79,"volume":1,"n":7,"unit":3,"unitTitle":"Môi trường","title":"碳排放的“蛋糕”怎么切？","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"碳排放的“蛋糕”怎么切？","titleVI":"Phân bổ quyền phát thải carbon","titleVerified":true,"unitCN":"环保篇","sourceIndex":"课文一","pdfStart":89,"pdfEnd":99,"pdfPages":373,"pdfSize":9178445},{"id":"book-79-8","level":79,"volume":1,"n":8,"unit":3,"unitTitle":"Môi trường","title":"“随手扔”还是“随手分”，你“拎得清”吗？","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"“随手扔”还是“随手分”，你“拎得清”吗？","titleVI":"Phân loại rác sinh hoạt","titleVerified":true,"unitCN":"环保篇","sourceIndex":"课文二","pdfStart":100,"pdfEnd":110,"pdfPages":373,"pdfSize":9178445},{"id":"book-79-9","level":79,"volume":1,"n":9,"unit":3,"unitTitle":"Môi trường","title":"“塑战”能否速决？","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"“塑战”能否速决？","titleVI":"Giảm ô nhiễm nhựa","titleVerified":true,"unitCN":"环保篇","sourceIndex":"课文三","pdfStart":111,"pdfEnd":132,"pdfPages":373,"pdfSize":9178445},{"id":"book-79-10","level":79,"volume":1,"n":10,"unit":4,"unitTitle":"Công nghệ","title":"真的，你的隐私只值一分钱！","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"真的，你的隐私只值一分钱！","titleVI":"Quyền riêng tư dữ liệu","titleVerified":true,"unitCN":"科技篇","sourceIndex":"课文一","pdfStart":133,"pdfEnd":144,"pdfPages":373,"pdfSize":9178445},{"id":"book-79-11","level":79,"volume":1,"n":11,"unit":4,"unitTitle":"Công nghệ","title":"机器人医生，简直神了！","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"机器人医生，简直神了！","titleVI":"Robot trong y khoa","titleVerified":true,"unitCN":"科技篇","sourceIndex":"课文二","pdfStart":145,"pdfEnd":154,"pdfPages":373,"pdfSize":9178445},{"id":"book-79-12","level":79,"volume":1,"n":12,"unit":4,"unitTitle":"Công nghệ","title":"算法时代：谁是你的菜？","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"算法时代：谁是你的菜？","titleVI":"Thuật toán và gợi ý nội dung","titleVerified":true,"unitCN":"科技篇","sourceIndex":"课文三","pdfStart":155,"pdfEnd":177,"pdfPages":373,"pdfSize":9178445},{"id":"book-79-13","level":79,"volume":1,"n":13,"unit":5,"unitTitle":"Gia đình","title":"对家暴必须“零容忍”","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"对家暴必须“零容忍”","titleVI":"Phòng chống bạo lực gia đình","titleVerified":true,"unitCN":"家庭篇","sourceIndex":"课文一","pdfStart":178,"pdfEnd":188,"pdfPages":373,"pdfSize":9178445},{"id":"book-79-14","level":79,"volume":1,"n":14,"unit":5,"unitTitle":"Gia đình","title":"“养儿防老”变“养子啃老”?","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"“养儿防老”变“养子啃老”?","titleVI":"Quan hệ kinh tế giữa các thế hệ","titleVerified":true,"unitCN":"家庭篇","sourceIndex":"课文二","pdfStart":189,"pdfEnd":200,"pdfPages":373,"pdfSize":9178445},{"id":"book-79-15","level":79,"volume":1,"n":15,"unit":5,"unitTitle":"Gia đình","title":"相亲鄙视链：爱情被黑得惨不忍睹","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"相亲鄙视链：爱情被黑得惨不忍睹","titleVI":"Định kiến khi tìm bạn đời","titleVerified":true,"unitCN":"家庭篇","sourceIndex":"课文三","pdfStart":201,"pdfEnd":226,"pdfPages":373,"pdfSize":9178445},{"id":"book-79-16","level":79,"volume":1,"n":16,"unit":6,"unitTitle":"Công sở","title":"职场 996","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"职场 996","titleVI":"Văn hóa làm việc 996","titleVerified":true,"unitCN":"职场篇","sourceIndex":"课文一","pdfStart":227,"pdfEnd":240,"pdfPages":373,"pdfSize":9178445},{"id":"book-79-17","level":79,"volume":1,"n":17,"unit":6,"unitTitle":"Công sở","title":"谁能站在新职业风口？","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"谁能站在新职业风口？","titleVI":"Nghề nghiệp mới","titleVerified":true,"unitCN":"职场篇","sourceIndex":"课文二","pdfStart":241,"pdfEnd":252,"pdfPages":373,"pdfSize":9178445},{"id":"book-79-18","level":79,"volume":1,"n":18,"unit":6,"unitTitle":"Công sở","title":"30 岁的职场姐姐如何乘风破浪？","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"30 岁的职场姐姐如何乘风破浪？","titleVI":"Cơ hội của phụ nữ tại nơi làm việc","titleVerified":true,"unitCN":"职场篇","sourceIndex":"课文三","pdfStart":253,"pdfEnd":276,"pdfPages":373,"pdfSize":9178445},{"id":"book-79-19","level":79,"volume":1,"n":19,"unit":7,"unitTitle":"Kinh tế","title":"闲置经济是真正的共享经济","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"闲置经济是真正的共享经济","titleVI":"Kinh tế chia sẻ và đồ dùng nhàn rỗi","titleVerified":true,"unitCN":"经济篇","sourceIndex":"课文一","pdfStart":277,"pdfEnd":286,"pdfPages":373,"pdfSize":9178445},{"id":"book-79-20","level":79,"volume":1,"n":20,"unit":7,"unitTitle":"Kinh tế","title":"天下没有永远免费的午餐","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"天下没有永远免费的午餐","titleVI":"Chi phí và lợi ích kinh tế","titleVerified":true,"unitCN":"经济篇","sourceIndex":"课文二","pdfStart":287,"pdfEnd":298,"pdfPages":373,"pdfSize":9178445},{"id":"book-79-21","level":79,"volume":1,"n":21,"unit":7,"unitTitle":"Kinh tế","title":"中国扶贫的道路选择","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"中国扶贫的道路选择","titleVI":"Chính sách giảm nghèo","titleVerified":true,"unitCN":"经济篇","sourceIndex":"课文三","pdfStart":299,"pdfEnd":324,"pdfPages":373,"pdfSize":9178445},{"id":"book-79-22","level":79,"volume":1,"n":22,"unit":8,"unitTitle":"Pháp luật","title":"“大头条”对簿“小油条”","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"“大头条”对簿“小油条”","titleVI":"Tranh chấp pháp lý","titleVerified":true,"unitCN":"法律篇","sourceIndex":"课文一","pdfStart":325,"pdfEnd":336,"pdfPages":373,"pdfSize":9178445},{"id":"book-79-23","level":79,"volume":1,"n":23,"unit":8,"unitTitle":"Pháp luật","title":"高通：打官司打出的“江山”","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"高通：打官司打出的“江山”","titleVI":"Bản quyền và kiện tụng công nghệ","titleVerified":true,"unitCN":"法律篇","sourceIndex":"课文二","pdfStart":337,"pdfEnd":351,"pdfPages":373,"pdfSize":9178445},{"id":"book-79-24","level":79,"volume":1,"n":24,"unit":8,"unitTitle":"Pháp luật","title":"善终也是一种权利","book":"1bS1K63N3CGfN-LbC-pi-ri94rrtGOWnm","titleCN":"善终也是一种权利","titleVI":"Quyền được chăm sóc cuối đời","titleVerified":true,"unitCN":"法律篇","sourceIndex":"课文三","pdfStart":352,"pdfEnd":373,"pdfPages":373,"pdfSize":9178445}];
/* V7.27: explicit chapter-scoped content; no fallback to unrelated vocabulary. */
var DUCK_LINKED_LESSONS=(window.DUCK_LINKED_LESSONS_V727||[]).concat(window.DUCK_SUPPLEMENT_LESSONS_V729||[]);
DUCK_LINKED_LESSONS.forEach(l=>{if(!Number.isFinite(l.level))l.level=Number(l.id.split("-")[1]);});
function duckCurriculumReadingNote(w){
 const notes={"倒车":"dǎochē: đổi xe giữa đường; dàochē: lùi xe. Ví dụ: 中途需要倒车。 (Cần đổi xe giữa đường.) / 请慢慢倒车。 (Hãy lùi xe từ từ.)","结果":"jiēguǒ: kết trái; jiéguǒ: kết quả. Ví dụ: 果树开始结果了。 (Cây ăn quả bắt đầu kết trái.) / 考试结果出来了。 (Kết quả thi đã có.)","穿着":"chuānzhuó: trang phục, cách ăn mặc; chuānzhe: đang mặc (着 là trợ từ). Ví dụ: 她的穿着很朴素。 (Cách ăn mặc của cô ấy rất giản dị.) / 她穿着白衬衫。 (Cô ấy đang mặc áo sơ mi trắng.)","供养":"gōngyǎng: nuôi dưỡng, phụng dưỡng; gòngyǎng: dâng cúng trong ngữ cảnh tôn giáo. Ví dụ: 他供养年迈的父母。 (Anh ấy phụng dưỡng cha mẹ già.) / 信徒供养佛像。 (Tín đồ dâng cúng trước tượng Phật.)","一行":"yìxíng: đoàn người cùng đi; yìháng: một hàng, một dòng. Ví dụ: 我们一行五人。 (Đoàn chúng tôi có năm người.) / 请写一行字。 (Hãy viết một dòng chữ.)"};
 Object.assign(notes,{"都会":"dūhuì: đô thị lớn. Trong cụm 都会 đọc dōu huì, 都 nghĩa là đều và 会 là biết/sẽ. Ví dụ: 上海是一座大都会。 (Thượng Hải là một đô thị lớn.) / 他们都会游泳。 (Họ đều biết bơi.)","难处":"nánchù (cũng có cách đọc nhẹ nánchu): khó khăn, nỗi khổ; nánchǔ: khó hòa hợp. Ví dụ: 每个人都有自己的难处。 (Ai cũng có khó khăn riêng.) / 他这个人很难处。 (Người này khó hòa hợp.)","正当":"zhèngdàng: chính đáng, hợp lý; zhèngdāng: đúng lúc, vào lúc. Ví dụ: 这是正当防卫。 (Đây là phòng vệ chính đáng.) / 正当我准备出门时，电话响了。 (Đúng lúc tôi chuẩn bị ra ngoài, điện thoại reo.)","一晃":"yíhuàng: thời gian trôi qua nhanh (cách đọc trong danh mục HSK); yìhuǎng: thoáng qua trước mắt; 晃 huàng còn có nghĩa là đung đưa, lắc. Ví dụ: 一晃三年过去了。 (Thoắt cái ba năm đã qua.) / 他在我眼前一晃就不见了。 (Anh ấy thoáng qua trước mắt tôi rồi biến mất.)","地道":"dìdao: chính gốc, đúng chất; dìdào: đường hầm. Ví dụ: 他说一口地道的北京话。 (Anh ấy nói tiếng Bắc Kinh rất chuẩn bản địa.) / 村民挖了一条地道。 (Dân làng đào một đường hầm.)","琢磨":"zuómo: suy nghĩ, cân nhắc; zhuómó: mài giũa, chạm khắc ngọc. Ví dụ: 我再琢磨一下这个办法。 (Tôi suy nghĩ thêm về cách này.) / 工匠正在琢磨玉石。 (Người thợ đang mài giũa ngọc.)","上":"shàng: ở trên, đi lên, lên; có thể đọc nhẹ shang khi đứng sau trong một số từ như 晚上 (wǎnshang, buổi tối). Ví dụ: 请上车。 (Mời lên xe.) / 我晚上学习。 (Tôi học vào buổi tối.)"});
 Object.assign(notes,{"精神":"jīngshén: tinh thần, ý thức; jīngshen: sức sống, phấn chấn. Ví dụ: 我们要学习他的精神。 (Chúng ta nên học tinh thần của anh ấy.) / 他今天很精神。 (Hôm nay anh ấy rất tỉnh táo, đầy sức sống.)","运气":"yùnqi: vận may; yùnqì: vận khí, điều hòa hơi thở. Ví dụ: 今天我的运气不错。 (Hôm nay tôi khá may mắn.) / 他练习运气。 (Anh ấy luyện điều hòa hơi thở.)","摆设":"bǎishe: đồ bày biện, vật trang trí; bǎishè: bày biện. Ví dụ: 房间里的摆设很简单。 (Đồ bày biện trong phòng rất đơn giản.) / 她正在摆设家具。 (Cô ấy đang bày biện đồ nội thất.)","买卖":"mǎimai: việc buôn bán, việc kinh doanh; mǎimài: mua và bán. Ví dụ: 他做小买卖。 (Anh ấy buôn bán nhỏ.) / 不得非法买卖野生动物。 (Không được mua bán trái phép động vật hoang dã.)","裁缝":"cáifeng: thợ may; cáiféng: cắt may. Ví dụ: 她是一名裁缝。 (Cô ấy là thợ may.) / 她擅长裁缝衣服。 (Cô ấy giỏi cắt may quần áo.)","公道":"gōngdao: công bằng, hợp lý; gōngdào: lẽ công bằng. Ví dụ: 这家店的价格很公道。 (Giá ở cửa hàng này rất hợp lý.) / 大家希望讨回公道。 (Mọi người mong đòi lại công bằng.)","大意":"dàyi: sơ ý, bất cẩn; dàyì: ý chính. Ví dụ: 开车时不能大意。 (Khi lái xe không được bất cẩn.) / 请概括文章的大意。 (Hãy tóm tắt ý chính của bài viết.)","大方":"dàfang: hào phóng, tự nhiên; dàfāng: người am hiểu, chuyên gia (trong 见笑大方). Ví dụ: 他对朋友很大方。 (Anh ấy rất hào phóng với bạn bè.) / 这种错误难免见笑大方。 (Lỗi này khó tránh bị người am hiểu chê cười.)","结实":"jiēshi: chắc chắn, khỏe mạnh; jiēshí: kết hạt, kết quả (thực vật). Ví dụ: 这张桌子很结实。 (Chiếc bàn này rất chắc chắn.) / 植物开花结实。 (Cây ra hoa, kết hạt.)","踏实":"tāshi: vững vàng, yên tâm; 踏 trong 脚踏实地 đọc tà. Ví dụ: 他做事很踏实。 (Anh ấy làm việc rất chắc chắn.) / 做事要脚踏实地。 (Làm việc phải thực tế, vững vàng.)","标识":"biāoshí: dấu hiệu, nhận diện; biāozhì: cũng được dùng với nghĩa dấu hiệu, ký hiệu. Ví dụ: 请注意入口处的标识。 (Hãy chú ý biển chỉ dẫn ở lối vào.) / 这些标识可以帮助我们找到出口。 (Các biển này giúp chúng ta tìm lối ra.)","流血":"liúxuè: chảy máu, đổ máu (cách đọc đầy đủ); 血 cũng đọc xiě trong khẩu ngữ, ví dụ 流血 liúxiě. Ví dụ: 他的手指流血了。 (Ngón tay anh ấy chảy máu.) / 战争造成流血和伤亡。 (Chiến tranh gây đổ máu và thương vong.)","人家":"rénjia: người ta, đại từ chỉ người khác; rénjiā: nhà dân, hộ gia đình. Ví dụ: 别打扰人家。 (Đừng làm phiền người ta.) / 山下有几户人家。 (Dưới chân núi có vài hộ dân.)"});
 if(w.h==="上"&&w.p==="shang"){w.identityKeyV28=duckLexKey(w);w.p="shàng";}
 // Do not normalize authentic neutral-tone forms into a different sense.
 Object.assign(notes,{"固执":"gùzhi: cố chấp, bướng bỉnh (tính từ, khẩu ngữ); gùzhí: cố giữ, khăng khăng giữ ý kiến. Ví dụ: 他这个人很固执。 (Anh ấy rất cố chấp.) / 不要固执己见。 (Đừng khăng khăng giữ ý kiến riêng.)","试探":"shìtan: thăm dò phản ứng, ý định của người khác; shìtàn: thử tìm tòi, khám phá. Ví dụ: 他先试探了一下我的口气。 (Anh ấy thăm dò ý tứ của tôi trước.) / 我们试探着寻找新的办法。 (Chúng tôi thử tìm cách mới.)"});
 if(Object.prototype.hasOwnProperty.call(notes,w.h))w.lessonReadingNoteV28=notes[w.h];
 return w;
}
if(window.DUCK_V8)window.DUCK_V8.enrich(DUCK_LINKED_LESSONS,HSK_IMPORTED_WORDS);
DUCK_LINKED_LESSONS.forEach(l=>{l.words=l.words.map(w=>duckCurriculumReadingNote({...w}));});
var duckV8Plans=new Map();
function duckV26Fixed(l){return !!(l.extra||window.HSK_CURRICULUM_V26?.get(l)||window.HSK_CURRICULUM_V26?.supplementExamples[l.id]);}
function duckV26Revision(l){if(l.extra&&duckExtraUnits.get(l.id)?.words.some(w=>w.lessonSourceRepairV28||w.lessonPinyinRepairV28))return "v28-prep-reading2";if(l.extra&&duckExtraUnits.get(l.id)?.words.some(w=>w.source==="Hiệu đính trong Lộ trình"))return "v28-reading1";if(["extra-79-verb-70","extra-79-adjective-5"].includes(l.id))return "v28-paired1";if(l.id==="book-5-18")return "v28-source18";if(l.extra&&window.HSK_EXTRA_V27?.get(l.level,l.topic,l.id)?.id===l.id||l.id==="book-5-18"&&window.HSK_CURRICULUM_V26?.get(l)||l.level===5&&l.n<=17&&window.HSK_CURRICULUM_V26?.get(l)||l.level===79&&window.HSK_CURRICULUM_V26?.get(l))return "v28";return l.extra||l.level===4&&l.n<=10||l.level===5&&l.n>=19||l.level===6?"v27":duckV26Fixed(l)?"v26":"v810";}
function duckV26MasteryPassed(m){return !!m&&Number(m.total)>0&&Number(m.best)>=Math.ceil(Number(m.total)*.8);}
function duckV26Questions(l,u){
 const api=window.HSK_CURRICULUM_V26;
 const q=api?.quiz(l);if(q)return q;
 const examples=api?.supplementExamples[l.id];if(!examples||u.grammar.length!==1)return null;
 const g=u.grammar[0],p=window.HSK_ROADMAP_GRAMMAR_V24?.resolve(l,g),rule=p?.rule||g[1];
 const opts=[...new Set(DUCK_LINKED_LESSONS.filter(x=>x.level===l.level&&x.id!==l.id).flatMap(x=>(x.grammar||[]).filter(y=>duckGrammarKey(y[0])!==duckGrammarKey(g[0])).map(y=>y[1])).filter(x=>x&&x!==rule))].slice(0,3);
 if(!opts.length)return null;
 const i=l.n%(opts.length+1);opts.splice(i,0,rule);
 return [["Chọn giải thích đúng nhất cho: "+g[0],opts,i,rule+" Ví dụ: "+examples[0][0]+" · "+examples[0][1],"grammar"]];
}
function duckV8Plan(l){
 var u=duckLinked(l.id);
 if(l.extra&&u){if(!duckV8Plans.has(l.id))duckV8Plans.set(l.id,duckExtraPlan(l,u));return duckV8Plans.get(l.id);}
 if(!u)return {read:[],grammar:[],cloze:[],assessment:[],listening:[]};
 if(!duckV8Plans.has(l.id)){
  const p=window.DUCK_V8?window.DUCK_V8.plan(u,DUCK_LINKED_LESSONS):{read:[],grammar:[],cloze:[],assessment:u.questions,listening:[{id:"s0",h:u.listen,v:u.dialogue.find(d=>d[0]===u.listen)?.[1]||""}]};
  const q=duckV26Questions(l,u);
  if(q?.length){const oldGrammar=new Set(p.grammar.map(x=>x[0]));p.grammar=q;p.assessment=[...p.assessment.filter(x=>x[4]!=="grammar"&&!oldGrammar.has(x[0])),...q];}
  duckV8Plans.set(l.id,p);
 }
 return duckV8Plans.get(l.id);
}
function duckV8StageQuestions(l,step){var p=duckV8Plan(l);return step==="grammar"?p.grammar:step==="read"?p.read:step==="context"?p.cloze:p.assessment;}
function duckV8Pass(l){var d=duckLinkedProgress(l.id),q=duckV8Plan(l).assessment,m=d.masteryV8;if(!q.length)return false;if(duckV26Fixed(l))return [m,d.previousMasteryV8].some(duckV26MasteryPassed);return m?.revision==="v810"&&Number(m.best||0)>=Math.ceil(q.length*.8);}
function duckListenKey(item){return normalizeHan(item.h);}
function duckV8Heard(l){var saved=duckLinkedProgress(l.id).heardV812||[];return Array.isArray(saved)?saved:[];}
function duckListenItems(l){return duckV8Plan(l).listening;}
function duckListenDone(l){return duckListenItems(l).filter(x=>duckV8Heard(l).includes(duckListenKey(x))).length;}
function duckV8ListeningItem(l){var items=duckListenItems(l),done=duckV8Heard(l),key=duckLessonRoom?.key===l.id&&duckLessonRoom.stage==="listen"&&urlPage()==="flashcards"?duckLessonRoom.audio:new URLSearchParams(location.hash.split("?")[1]||"").get("audio");return items.find(x=>x.id===key)||items.find(x=>!done.includes(duckListenKey(x)))||items[0];}
// Playback and grading must refer to the sentence currently displayed, not the next unfinished sentence.
function duckVisibleListeningItem(l){
 var room=document.querySelector(".duck-listen-shared");
 if(room?.dataset.listenBook===l.id){var shown=duckListenItems(l).find(x=>x.id===room.dataset.listenItem);if(shown)return shown;}
 return duckV8ListeningItem(l);
}
function duckListenURL(l,item,route){return (route==="listening"?"listening?id="+l.id:"textbook-lesson?id="+l.id+"&step=listen")+(item?"&audio="+encodeURIComponent(item.id):"");}
function duckListenChapter(){var id=new URLSearchParams(location.hash.split("?")[1]||"").get("id"),l=duckBook(id)||duckActiveBook();return l&&duckLinked(l.id)?l:null;}
var duckListenSpeech=null,duckListenSerial=0;
function duckListenRate(value){var n=Number(value===undefined?state.settings.listenRateV813:value);return Number.isFinite(n)&&n>=0.5&&n<=1.5?Math.round(n*10)/10:1;}
function duckListenRateLabel(n){return n.toFixed(1).replace(".",",")+"×";}
function duckListenRateControl(){var rate=duckListenRate();return '<div class="duck-listen-speed"><label for="duckListenRate">Tốc độ đọc</label><select id="duckListenRate" aria-label="Tốc độ đọc">'+Array.from({length:11},(_,i)=>{var n=(5+i)/10;return '<option value="'+n+'" '+(n===rate?"selected":"")+'>'+duckListenRateLabel(n)+'</option>';}).join("")+'</select></div>';}
function duckListenPlayIcon(){return '<svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M10 8.5l5.5 3.5-5.5 3.5z" fill="currentColor" stroke="none"/></svg>';}
function duckListenPaintPlayback(active,message){var player=document.querySelector(".duck-listen-shared .duck-listen-player"),status=document.getElementById("duckV8AudioStatus");if(player){player.classList.toggle("is-playing",active);var btn=player.querySelector("[data-action=duckV8Listen]");if(btn){btn.setAttribute("aria-label",active?"Dừng đọc":"Phát câu nghe");btn.setAttribute("aria-pressed",String(active));btn.innerHTML=active?'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/></svg>':duckListenPlayIcon();}var label=player.querySelector(".duck-listen-play-label");if(label)label.textContent=active?"Đang phát câu nghe":"Phát câu nghe";}if(status)status.textContent=message;}
function duckListenStop(message){++duckListenSerial;var was=!!duckListenSpeech;duckListenSpeech=null;if(was&&"speechSynthesis" in window)speechSynthesis.cancel();if(message)duckListenPaintPlayback(false,message);}
function duckListenPlay(l){
 var item=l&&duckVisibleListeningItem(l);if(!item)return;
 if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window)){duckListenPaintPlayback(false,"Thiết bị chưa hỗ trợ giọng đọc tổng hợp.");return;}
 var synth=window.speechSynthesis,voice=duckMandarinVoice(synth.getVoices());
 if(!voice){duckListenPaintPlayback(false,"Chưa có giọng tiếng Trung. Hãy bật hoặc cài giọng tiếng Trung trên thiết bị.");return;}
 duckStopHands();duckListenStop();var serial=++duckListenSerial;
 try{var ut=new SpeechSynthesisUtterance(item.h);ut.lang=voice.lang.replace(/_/g,"-");ut.voice=voice;ut.rate=duckListenRate();duckListenSpeech=ut;duckListenPaintPlayback(true,"Đang chuẩn bị phát…");ut.onstart=()=>{if(serial===duckListenSerial)duckListenPaintPlayback(true,"Đang đọc · "+duckListenRateLabel(ut.rate));};ut.onend=()=>{if(serial===duckListenSerial){duckListenSpeech=null;duckListenPaintPlayback(false,"Đã phát xong · Nhấn phát để nghe lại.");}};ut.onerror=()=>{if(serial===duckListenSerial){duckListenSpeech=null;duckListenPaintPlayback(false,"Không phát được giọng đọc. Hãy thử lại.");}};synth.cancel();synth.speak(ut);}catch(e){duckListenStop();duckListenPaintPlayback(false,"Không phát được giọng đọc.");}
}
function duckSharedListening(l){
 var items=duckListenItems(l),item=duckV8ListeningItem(l),done=duckListenDone(l),route=urlPage(),i=items.indexOf(item),bookAttr='data-book="'+l.id+'"';
 if(!item)return '<p class="hint-text">Chưa có câu nghe đã xây dựng cho bài này.</p>';
 var saved=duckLinkedProgress(l.id).listenDraftV812||{},completed=duckV8Heard(l).includes(duckListenKey(item));
 return '<div class="duck-listen-shared" data-listen-book="'+l.id+'" data-listen-item="'+item.id+'"><div class="duck-room-top"><div class="duck-track-symbol">'+ic("headphones")+'</div><div><h2>Nghe chép chính tả</h2><p class="hint-text">'+esc(hskVocabLabel(l.level)+" · Bài "+l.n+" · "+l.title)+'</p></div><span class="study-pill">'+done+'/'+items.length+' đã đạt</span></div>'+duckMeter(done,items.length)+'<div class="duck-listen-player duck-listen-player-v814"><div class="duck-listen-player-main">'+button(duckListenPlayIcon(),"duckV8Listen",bookAttr+' aria-label="Phát câu nghe" aria-pressed="false"',"duck-listen-play")+'<div class="duck-listen-player-copy"><strong class="duck-listen-play-label">Phát câu nghe</strong><p id="duckV8AudioStatus" role="status" class="hint-text">Nghe lại không giới hạn</p></div>'+duckListenRateControl()+'</div></div><p class="hint-text">Giọng đọc tổng hợp · Nghe và nhập lại câu để củng cố kỹ năng.</p><label class="field-label" for="duckLinkedInput">Câu tiếng Trung bạn nghe được</label><textarea class="field" id="duckLinkedInput" rows="3" maxlength="2000" placeholder="Nhập chữ Hán...">'+esc(saved[duckListenKey(item)]||"")+'</textarea><div class="exercise-control">'+button("Kiểm tra","duckV8Dictation",bookAttr,"")+button("Gợi ý nghĩa","duckV8Hint",bookAttr,"secondary")+button("Xem đáp án","duckV812Reveal",bookAttr+' aria-expanded="false" aria-controls="duckListenAnswer"',"secondary")+'</div><div id="duckListenAnswer" class="duck-listen-answer" hidden></div><div id="duckLinkedFeedback" role="status">'+(completed?'<p class="hint-text">Bạn đã trả lời đúng câu này trước đây.</p>':"")+'</div><div class="duck-listen-question-grid" aria-label="Danh sách câu nghe">'+items.map((x,j)=>button(String(j+1),"duckV8AudioSelect",bookAttr+' data-value="'+x.id+'" aria-label="Câu '+(j+1)+(duckV8Heard(l).includes(duckListenKey(x))?", đã đạt":"")+'" aria-current="'+(x.id===item.id?"true":"false")+'"',x.id===item.id?"sm":duckV8Heard(l).includes(duckListenKey(x))?"secondary sm duck-listen-done":"secondary sm")).join("")+'</div><div class="exercise-control">'+(i>0?button("Câu trước","duckV8AudioSelect",bookAttr+' data-value="'+items[i-1].id+'"',"secondary"):"")+(i<items.length-1?button("Câu tiếp theo","duckV8AudioSelect",bookAttr+' data-value="'+items[i+1].id+'"',""):"")+(route==="flashcards"&&duckLessonRoom?.key===l.id?"":button(route==="listening"?"Mở bài trong lộ trình":"Mở trang luyện nghe","nav",'data-to="'+duckListenURL(l,item,route==="listening"?"textbook-lesson":"listening")+'"',"secondary"))+'</div></div>';
}
function duckListenRefresh(l){
 var n=duckListenDone(l),total=duckListenItems(l).length,room=document.querySelector(".duck-listen-shared");
 if(room){var pill=room.querySelector(".study-pill");if(pill)pill.textContent=n+"/"+total+" đã đạt";var bar=room.querySelector(".duck-meter i");if(bar)bar.style.width=(n/Math.max(1,total)*100)+"%";}
 var st=duckLinkedStages(l),counter=document.querySelector(".duck-v730-step-head h2");if(counter)counter.textContent=st.filter(Boolean).length+"/6 phần";var pctDone=pct(n,total);if(room){var meter=room.querySelector(".duck-meter");if(meter)meter.setAttribute("aria-valuenow",pctDone);room.querySelectorAll("[data-action=duckV8AudioSelect][aria-current]").forEach(btn=>{var x=duckListenItems(l).find(i=>i.id===btn.dataset.value);if(x&&duckV8Heard(l).includes(duckListenKey(x))){btn.classList.add("duck-listen-done");btn.setAttribute("aria-label","Câu "+(duckListenItems(l).indexOf(x)+1)+", đã đạt");}});}var step=document.querySelector(".duck-v730-step[data-value=listen]");if(step&&n===total){step.querySelector("small").textContent="Đã hoàn thành";step.querySelector(".duck-v730-step-num").innerHTML=ic("check");}var stageMeter=document.querySelector(".duck-v730-step-head .duck-meter");if(stageMeter){var val=pct(st.filter(Boolean).length,6);stageMeter.setAttribute("aria-valuenow",val);stageMeter.querySelector("i").style.width=val+"%";}duckLessonRefreshStages(l);var chapter=document.querySelector(".duck-listen-chapter-list [data-book=\""+l.id+"\"] small");if(chapter)chapter.textContent=(l.titleVI||"")+" · "+n+"/"+total+" câu";
}
function duckV8QuizHtml(l,step){
 var qs=duckV8StageQuestions(l,step);
 if(!qs.length)return '<p class="hint-text">Chưa có câu hỏi đủ dữ liệu cho phần này.</p>';
 return '<div class="duck-v8-exercises"><div class="duck-v8-exercise-heading"><span class="duck-caption">'+qs.length+' CÂU HỎI</span><h3>'+(step==="grammar"?"Kiểm tra kiến thức":step==="read"?"Hiểu nội dung":step==="context"?"Điền từ theo ngữ cảnh":"Kiểm tra tổng hợp")+'</h3><p>Chọn phương án khớp với kiến thức và câu mẫu đã học.</p></div><form id="duckV8Quiz">'+qs.map((q,i)=>(q[5]&&q[5]!==qs[i-1]?.[5]?'<h3 class="duck-v810-group">'+esc(q[5])+'</h3>':"")+'<fieldset class="duck-linked-question duck-v8-question"><legend><span class="duck-v8-qnumber">'+String(i+1).padStart(2,"0")+'</span> '+esc(q[0])+'</legend><div class="duck-v8-options">'+q[1].map((a,j)=>'<label><input type="radio" name="v8q'+i+'" value="'+j+'"><span>'+esc(a)+'</span></label>').join("")+'</div><div class="duck-v8-explain" id="duckV8Explain'+i+'" hidden></div></fieldset>').join("")+'</form>'+button(step==="test"?"Nộp bài kiểm tra":"Kiểm tra đáp án","duckV8Submit",'data-book="'+l.id+'" data-value="'+step+'"',"")+'<div id="duckV8Feedback" role="status"></div></div>';
}
function duckV8Submit(l,step){
 var qs=duckV8StageQuestions(l,step),f=document.getElementById("duckV8Quiz"),out=document.getElementById("duckV8Feedback");if(!qs.length||!f||!out)return;
 var answers=qs.map((q,i)=>f.querySelector('input[name="v8q'+i+'"]:checked'));if(answers.some(x=>!x)){out.textContent="Vui lòng trả lời đủ "+qs.length+" câu.";return;}
 var wrong=[],score=0,skills={};
 qs.forEach((q,i)=>{var ok=Number(answers[i].value)===q[2],kind=q[4]||"vocab";if(!skills[kind])skills[kind]={correct:0,total:0};skills[kind].total++;if(ok){score++;skills[kind].correct++;}else wrong.push(i);var e=document.getElementById("duckV8Explain"+i);if(e){e.hidden=false;e.className="duck-v8-explain "+(ok?"is-correct":"is-wrong");e.textContent=(ok?"Đúng. ":"Chưa khớp. ")+(q[3]||"Đáp án tham chiếu: "+q[1][q[2]]);}});
 var d=duckLinkedProgress(l.id),pass=step==="test"?score>=Math.ceil(qs.length*.8):score===qs.length,patch={};
 if(step==="test"){const rev=duckV26Revision(l);if(d.masteryV8&&d.masteryV8.revision!==rev)patch.previousMasteryV8=d.masteryV8;patch.masteryV8={revision:rev,best:Math.max(d.masteryV8?.revision===rev?Number(d.masteryV8?.best)||0:0,score),last:score,total:qs.length,wrong,skills,at:Date.now()};if(pass&&!duckV8Pass(l))earn(12,"quizzes");}
 else{patch[step+"V8"]=pass||d[step+"V8"]===true;if(pass&&!d[step+"V8"])earn(10);}
 duckLinkedSave(l.id,patch);
 out.innerHTML='<div class="notice"><strong>'+score+' / '+qs.length+' · '+(pass?"Đạt":"Cần ôn lại")+'</strong><p>'+(pass?"Kết quả đã được lưu.":"Đọc phần giải thích ở từng câu rồi thử lại.")+'</p></div>'+(step==="grammar"&&duckGrammarOrigin()?(pass?button("Về danh sách ngữ pháp","nav",'data-to="grammar"',"secondary sm"):""):button(pass?"Tiếp tục học":"Ôn phần chưa đạt","duckResume",'data-book="'+l.id+'"',"secondary sm"));
 var stages=duckLinkedStages(l),counter=document.querySelector(".duck-v730-step-head h2");if(counter)counter.textContent=stages.filter(Boolean).length+"/6 phần";duckLessonRefreshStages(l);duckLessonCapture();
}
function duckV8Objectives(l){
 var u=duckLinked(l.id);if(!u)return "";var prev=duckStudyBooks(l.level===79?7:l.level).find(x=>x.n===l.n-1);
 return '<details class="duck-v8-objectives" '+(duckLinkedStages(l).every(x=>!x)?"open":"")+'><summary>Mục tiêu & kiến thức cần ôn</summary><ul><li>Nắm nghĩa, nhận biết và dùng '+u.words.length+' mục từ trong ngữ cảnh.</li><li>Hiểu và vận dụng '+u.grammar.length+' mẫu câu: '+esc(u.grammar.map(g=>g[0]).join(" · "))+'</li><li>Đạt ít nhất 80% kiểm tra tổng hợp; vận dụng từ và mẫu câu.</li></ul>'+(prev?'<p>Kiến thức trước: '+esc(prev.title)+'. '+(duckBookDone(prev)?"Có thể ôn lại từ đã học.":"Nên hoàn thành bài trước để củng cố nền tảng.")+'</p>'+button("Ôn bài trước","duckResume",'data-book="'+prev.id+'"',"secondary sm"):"")+'</details>';
}
function duckV8Summary(l){
 var d=duckLinkedProgress(l.id),st=duckLinkedStages(l),m=d.masteryV8,q=duckV8Plan(l);if(!m)return "";if(m.revision!==duckV26Revision(l))return '<p class="hint-text">Điểm lần trước: '+Number(m.last||0)+'/'+Number(m.total||0)+' · Được lưu; làm bài mới để đánh giá theo bộ câu hỏi mở rộng.</p>';
 var names={vocab:"Từ vựng",grammar:"Ngữ pháp",knowledge:"Kiến thức ngôn ngữ",read:"Đọc hiểu"};
 return '<div class="duck-v8-summary"><span class="duck-caption">KẾT QUẢ HỌC TẬP</span><h3>'+(st.every(Boolean)?"Đã hoàn thành bài học":"Tiến độ củng cố")+'</h3><p>'+st.filter(Boolean).length+'/6 phần · Lần gần nhất: '+m.last+'/'+m.total+'</p>'+(m.skills?Object.entries(m.skills).map(([k,v])=>'<div class="duck-v8-skill"><span>'+esc(names[k]||k)+'</span>'+duckMeter(v.correct,v.total)+'<small>'+v.correct+'/'+v.total+'</small></div>').join(""):"")+(m.wrong?.length?'<details><summary>Câu cần ôn ('+m.wrong.length+')</summary>'+m.wrong.filter(i=>q.assessment[i]).map(i=>'<p>'+esc(q.assessment[i][3]||q.assessment[i][0])+'</p>').join("")+'</details>':"")+'</div>';
}
var duckChapterWords=new Map(DUCK_LINKED_LESSONS.flatMap(l=>l.words.map(w=>[w.id,w])));
function duckWord(id){return duckChapterWords.get(id)||W[id];}
/* V8.19: reconcile the existing source lists without changing chapter contents or historical IDs.
   Exact headword + tone-preserving reading, within the same level; no inferred textbook membership. */
function duckLexKey(w){
 if(w.identityKeyV28)return w.identityKeyV28;
 var h=String(w.h||"").normalize("NFC").replace(/\s+/g,"").replace(/[（）]/g,x=>x==="（"?"(":")");
 var p=String(w.p||"").toLowerCase().normalize("NFC").replace(/[\s'’·-]+/g,"").replace(/u:/g,"ü");
 return w.level+"|"+h+"|"+p;
}
var duckTopicDefinitions=[
 ["numbers","Số đếm, đo lường và số lượng",/^(số từ|lượng từ|số lượng từ)$|số đếm|phần trăm|đơn vị đo|số lượng|mét vuông|kilô|^trăm$|^nghìn$|^triệu$|^một nửa/],
 ["time","Thời gian, lịch và tần suất",/thời gian|thời điểm|ngày tháng|ngày hôm|buổi sáng|buổi trưa|buổi tối|ban ngày|ban đêm|tuần lễ|tháng|năm ngoái|năm nay|giờ giấc|phút|giây|mùa xuân|mùa hè|mùa thu|mùa đông|tần suất/],
 ["people","Con người, gia đình và quan hệ",/gia đình|cha mẹ|bố mẹ|anh trai|em trai|chị gái|em gái|ông nội|bà nội|ông ngoại|bà ngoại|vợ chồng|người thân|họ hàng|hôn nhân|kết hôn|con cái|bạn bè|hàng xóm|đồng nghiệp|quan hệ|xưng hô/],
 ["food","Ẩm thực, đồ uống và dinh dưỡng",/bánh bao|bánh mì|bánh ngọt|cơm|mì sợi|món ăn|thức ăn|thực phẩm|rau củ|trái cây|hoa quả|nhà hàng|quán ăn|nấu ăn|đồ uống|cà phê|trà sữa|rượu|bia|dinh dưỡng|khẩu vị|gia vị|thịt|cá tươi|đường ăn/],
 ["travel","Giao thông, du lịch và địa điểm",/giao thông|xe buýt|xe hơi|ô tô|taxi|tàu hỏa|máy bay|sân bay|nhà ga|đường phố|du lịch|khách sạn|hộ chiếu|thị thực|phương tiện|lái xe|bến xe|thành phố|địa điểm|địa chỉ|đường đi|bản đồ|tỉnh thành/],
 ["study","Học tập, ngôn ngữ và nghiên cứu",/học sinh|sinh viên|học tập|trường học|đại học|giáo viên|giảng viên|giáo dục|bài học|bài học|bài tập|kỳ thi|kiểm tra|chữ hán|từ vựng|ngữ pháp|ngôn ngữ|từ điển|nghiên cứu|học thuật|luận văn|luận án/],
 ["business","Công việc, kinh tế và thương mại",/công việc|công sở|nghề nghiệp|doanh nghiệp|công ty|nhân viên|quản lý|kinh tế|thương mại|tài chính|đầu tư|ngân hàng|thị trường|hàng hóa|mua bán|mua sắm|giá cả|giá tiền|lợi nhuận|doanh thu|chi phí|tiền tệ|thanh toán|hợp đồng|thuế|kế toán|siêu thị|cửa hàng/],
 ["health","Sức khỏe, cơ thể và y tế",/sức khỏe|bệnh|bác sĩ|y tế|điều trị|thuốc|triệu chứng|cơ thể|bộ phận cơ thể|phẫu thuật|dạ dày|hô hấp|tim mạch|vết thương|phục hồi|khám bệnh|tập thể dục/],
 ["home","Sinh hoạt, nhà ở và đồ dùng",/nhà ở|phòng ngủ|phòng khách|phòng bếp|nhà bếp|đồ dùng|quần áo|mặc áo|giặt|dọn dẹp|tắm|rửa mặt|ngủ|thức dậy|đồ nội thất|cái bàn|cái ghế|cái cốc|chiếc cốc|tủ lạnh|chăn|gối|đèn điện/],
 ["nature","Thiên nhiên, thời tiết và môi trường",/thiên nhiên|thời tiết|khí hậu|môi trường|ô nhiễm|sinh thái|động vật|thực vật|rừng|sông|biển|núi|mưa|tuyết|gió|bão|nắng|đất đai|năng lượng|tài nguyên/],
 ["tech","Khoa học, công nghệ và truyền thông",/khoa học|công nghệ|kỹ thuật|máy tính|điện thoại|internet|mạng xã hội|phần mềm|dữ liệu|truyền thông|viễn thông|trí tuệ nhân tạo|thiết bị điện|lập trình|tự động hóa/],
 ["society","Xã hội, văn hóa và thể chế",/xã hội|văn hóa|phong tục|lễ hội|lịch sử|tôn giáo|chính trị|pháp luật|luật pháp|chính phủ|quốc gia|nhà nước|công dân|cộng đồng|quốc tế|ngoại giao|quân sự|tòa án|cảnh sát/],
 ["leisure","Giải trí, thể thao và nghệ thuật",/giải trí|thể thao|âm nhạc|điện ảnh|phim|hội họa|nghệ thuật|văn học|sân khấu|ca hát|khiêu vũ|bóng đá|bóng rổ|bơi lội|chạy bộ|sở thích/],
 ["emotion","Cảm xúc, giao tiếp và thái độ",/cảm xúc|tình cảm|tâm trạng|vui vẻ|buồn bã|tức giận|lo lắng|hạnh phúc|xấu hổ|sợ hãi|yêu mến|cảm ơn|xin lỗi|chào hỏi|khen ngợi|phê bình|giao tiếp|thái độ|tôn trọng|tin tưởng/]
];
var duckTopicNames=new Map(duckTopicDefinitions.map(x=>[x[0],x[1]]).concat([["function","Từ chức năng và liên kết câu"],["verb","Động từ và hành động"],["adjective","Tính chất và trạng thái"],["noun","Danh từ và khái niệm"],["phrase","Cụm từ và cách diễn đạt"],["review","Phân biệt từ và cách đọc"]]));
function duckTopicFor(w,conflict){
 if(w.flagged||conflict)return "review";
 var k=String(w.kind||"").toLowerCase(),v=String(w.v||"").toLowerCase().normalize("NFC");
 if(/^(trợ từ|liên từ|giới từ|phó từ|đại từ|thán từ|trợ động từ|tiền tố|hậu tố)$/.test(k))return "function";
 for(var [id,title,re] of duckTopicDefinitions)if(re.test(v)||id==="numbers"&&re.test(k))return id;
 if(k.includes("động từ"))return "verb";
 if(k.includes("tính từ"))return "adjective";
 if(k.includes("danh từ"))return "noun";
 return "phrase";
}
var duckVocabularyModel=(function(){
 var byKey=new Map(),byHanzi=new Set(),aliases=new Map(),groups=new Map(),matched=0,duplicate=0;
 function register(w){var k=duckLexKey(w);if(!aliases.has(k))aliases.set(k,[]);aliases.get(k).push(w.id);return k;}
 for(var l of DUCK_LINKED_LESSONS)for(var w of l.words){var k=register(w);if(!byKey.has(k))byKey.set(k,w);byHanzi.add(w.level+"|"+String(w.h).normalize("NFC").replace(/\s+/g,""));}
 var chapterUnique=byKey.size;
 for(var w of HSK_IMPORTED_WORDS){
  var k=register(w);
  if(byKey.has(k)){if(byKey.get(k).bookId)matched++;else duplicate++;continue;}
  byKey.set(k,w);
  var conflict=byHanzi.has(w.level+"|"+String(w.h).normalize("NFC").replace(/\s+/g,""));
  var topic=duckTopicFor(w,conflict),g=w.level+"|"+topic;
  if(!groups.has(g))groups.set(g,{level:w.level,topic,words:[]});
  groups.get(g).words.push(w);
 }
 var packs=[];
 for(var level of [1,2,3,4,5,6,79])for(var [topic,title] of duckTopicNames){
  var g=groups.get(level+"|"+topic);if(!g)continue;
  var count=Math.ceil(g.words.length/18);
  for(var i=0;i<count;i++)packs.push({key:"extra-"+level+"-"+topic+"-"+(i+1),level,number:i+1,extra:true,topic,title:title+(count>1?" · Phần "+(i+1)+"/"+count:""),words:g.words.slice(i*18,(i+1)*18)});
 }
 var words=Array.from(byKey.values()),extraWords=packs.flatMap(p=>p.words);
 var prepUnique=new Set(HSK_IMPORTED_WORDS.map(duckLexKey));
 var chapterKeys=new Set(DUCK_LINKED_LESSONS.flatMap(l=>l.words.map(duckLexKey)));
 var extraKeys=new Set(extraWords.map(duckLexKey));
 var missing=[...prepUnique].filter(k=>!chapterKeys.has(k)&&!extraKeys.has(k)).length;
 var overlap=[...extraKeys].filter(k=>chapterKeys.has(k)).length;
 var stats={chapterUnique,prepRecords:HSK_IMPORTED_WORDS.length,prepUnique:prepUnique.size,matched,duplicate,extraWords:extraWords.length,extraPacks:packs.length,missing,overlap,unique:words.length,levels:[1,2,3,4,5,6,79].map(level=>({level,chapterWords:words.filter(w=>w.level===level&&w.bookId).length,extraWords:extraWords.filter(w=>w.level===level).length,extraPacks:packs.filter(p=>p.level===level).length,review:extraWords.filter(w=>w.level===level&&packs.some(p=>p.level===level&&p.topic==="review"&&p.words.includes(w))).length}))};
 window.HSKDuckVocabularyAudit=Object.freeze(stats);
 return {words,packs,aliases};
})();
/* V28 editorial review: apply after pack grouping to preserve every existing pack and word ID.
   Pinyin spelling was already normalized by import; the remaining flags below are resolved
   from linguistic review, not asserted to be verified against inaccessible PDF pages. */
(function(){
 const fixed={
  "2:249":["有时（候）","Có lúc, đôi khi","Phó từ"],
  "3:16":["报纸","Báo, tờ báo","Danh từ"],"3:96":["电子书","Sách điện tử","Danh từ"],
  "3:222":["经理","Giám đốc, người quản lý","Danh từ"],"3:246":["矿泉水","Nước khoáng","Danh từ"],
  "3:252":["礼物","Quà, quà tặng","Danh từ"],"3:253":["历史","Lịch sử","Danh từ"],
  "3:305":["起","Đứng dậy; bắt đầu, phát sinh; từ (mốc)","Động từ/Giới từ"],"3:306":["起飞","Cất cánh","Động từ"],
  "3:308":["铅笔","Bút chì","Danh từ"],"3:312":["请假","Xin nghỉ, xin phép nghỉ","Động từ"],
  "3:313":["请客","Mời khách; khao, đãi","Động từ"],"3:350":["水平","Trình độ, mức độ","Danh từ"],
  "3:357":["体育","Thể dục, thể thao","Danh từ"],"3:358":["体育馆","Nhà thi đấu, nhà thể thao","Danh từ"],
  "3:362":["挺","Khá, rất (khẩu ngữ)","Phó từ"],"3:369":["腿","Chân (người, động vật); chân bàn, ghế","Danh từ"],
  "3:391":["喜爱","Yêu thích, ưa thích","Động từ"],"3:392":["洗衣机","Máy giặt","Danh từ"],
  "3:393":["洗澡","Tắm","Động từ"],"3:407":["心里","Trong lòng, trong tâm trí","Danh từ"],
  "3:431":["以后","Sau này, về sau; sau khi","Từ chỉ thời gian"],"3:432":["以前","Trước đây, trước kia; trước khi","Từ chỉ thời gian"],
  "3:433":["以上","Trở lên; ở trên, trên đây","Từ chỉ phương vị"],"3:434":["以外","Ngoài, ngoài ra","Từ chỉ phương vị"],
  "3:435":["以为","Tưởng, cứ tưởng (thường hàm ý nhận định chưa đúng)","Động từ"],"3:436":["以下","Trở xuống; dưới đây","Từ chỉ phương vị"],
  "3:444":["饮料","Đồ uống","Danh từ"],"3:446":["影响","Ảnh hưởng; sự ảnh hưởng","Động từ/Danh từ"],
  "3:482":["只","Chỉ (giới hạn phạm vi)","Phó từ"],"3:483":["纸","Giấy","Danh từ"],
  "3:484":["只能","Chỉ có thể, đành phải","Cụm động từ tình thái"],"3:485":["只是","Chỉ là; nhưng, có điều","Phó từ/Liên từ"],
  "3:486":["只要","Chỉ cần, miễn là (kết hợp với 就)","Liên từ"],"3:487":["只有","Chỉ có; chỉ khi (kết hợp với 才)","Liên từ/Cụm từ"],
  "3:502":["嘴","Miệng, mồm","Danh từ"],"4:688":["熟","Chín; quen thuộc; thành thạo; ngủ say (shú hoặc shóu tùy cách nói)","Tính từ"]
 };
 const reviewed=[];
 for(const w of HSK_IMPORTED_WORDS){
  const key=w.level+":"+w.n,x=fixed[key];
  if(!x||w.h!==x[0]||!w.flagged)continue;
  w.v=x[1];w.kind=x[2];w.flagged=false;w.source="Hiệu đính ngôn ngữ";
  w.searchIndex=(w.h+" "+w.p+" "+w.v+" "+w.kind).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").toLowerCase();
  reviewed.push(key);
 }
 const meaningFixes={
  "1:143":["哪儿","Ở đâu, chỗ nào"],"1:275":["早上","Buổi sáng, sáng sớm"],"1:281":["这个","Cái này, người này, việc này"],
  "2:19":["不好意思","Ngại, áy náy; xin lỗi"],"2:137":["没意思","Chán, không thú vị"],"2:138":["妹妹","Em gái"],
  "2:245":["意思","Ý nghĩa; ý định, ý muốn; chút lòng thành"],"3:38":["不但","Không những (thường kết hợp với 而且)"],
  "3:40":["不用","Không cần, khỏi phải"],"3:91":["地方","Nơi, chỗ, địa phương; phương diện"],
  "3:260":["聊天儿","Trò chuyện, tán gẫu"],"3:439":["一会儿","Một lát, một lúc; lát nữa"],
  "4:70":["差点儿","Suýt nữa, gần như; hơi kém một chút (tùy ngữ cảnh)"],
  "4:200":["费用","Chi phí, phí tổn","fèiyòng"],
  // V28 dictionary-based gloss corrections; keep raw vocabulary and pack membership intact.
  "5:1010":["时差","Chênh lệch thời gian giữa các múi giờ; không đồng nghĩa với triệu chứng lệch múi giờ (时差反应)"],
  "79:303":["不肖","Không có phẩm hạnh, không xứng đáng; (nói về con cháu) không nối được đức hạnh của cha ông"]
 };
 const meaningReviewed=[];
 for(const w of HSK_IMPORTED_WORDS){
  const key=w.level+":"+w.n,x=meaningFixes[key];
  if(!x||w.h!==x[0])continue;
  w.v=x[1];
  if(x[2]&&w.p!==x[2]){w.identityKeyV28=duckLexKey(w);w.p=x[2];}
  w.source="Hiệu đính ngôn ngữ";
  w.searchIndex=(w.h+" "+w.p+" "+w.v+" "+w.kind).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").toLowerCase();
  meaningReviewed.push(key);
 }
 window.HSKDuckV28EditorialAudit=Object.freeze({reviewed,meaningReviewed,remainingFlagged:HSK_IMPORTED_WORDS.filter(w=>w.flagged).length});
})();
function duckKnownWord(w){return !!w&&(duckVocabularyModel.aliases.get(duckLexKey(w))||[w.id]).some(id=>state.learned.includes(id));}
function duckReviewFor(w){var ids=duckVocabularyModel.aliases.get(duckLexKey(w))||[w.id];return ids.map(id=>state.reviews[id]).filter(r=>r&&Number.isFinite(Number(r.next))).sort((a,b)=>Number(b.next)-Number(a.next))[0];}
function duckExtras(level){return duckVocabularyModel.packs.filter(p=>!level||p.level===level);}

/* V8.21 Full lesson workspace for thematic vocabulary. Sources: PREP vocabulary, original
   situations, and attributed contextual sentences from the existing CC BY-SA example assets. */
var duckExtraThemes={
 numbers:["数字和数量","几","几 + lượng từ + danh từ: hỏi số lượng.","你要几本书？","Bạn muốn mấy quyển sách?","我要三本书，一共多少钱？","Tôi muốn ba quyển sách, tổng cộng bao nhiêu tiền?","按","按 + căn cứ: tính hoặc thực hiện theo một tiêu chuẩn.","请按实际数量计算费用。","Hãy tính chi phí theo số lượng thực tế.","数量增加了，但单价没有变化。","Số lượng tăng nhưng đơn giá không đổi."],
 time:["时间和安排","几点","几点 hỏi giờ; thời gian đặt trước hành động.","你今天几点出门？","Hôm nay bạn ra ngoài lúc mấy giờ?","我明天上午有课，下午有空。","Sáng mai tôi có tiết học, chiều rảnh.","自从…以来","Nêu mốc bắt đầu của tình trạng kéo dài.","自从调整时间表以来，我每天都能按时完成任务。","Từ khi điều chỉnh lịch, tôi đều hoàn thành nhiệm vụ đúng giờ.","我们需要根据实际情况调整进度。","Chúng ta cần điều chỉnh tiến độ theo thực tế."],
 people:["人物与关系","的","的 nối người sở hữu với danh từ.","这是我的哥哥。","Đây là anh trai tôi.","他和我的朋友一起吃饭。","Anh ấy ăn cơm cùng bạn tôi.","既…又…","Nêu hai đặc điểm cùng tồn tại.","她既尊重家人的意见，又有自己的判断。","Cô ấy vừa tôn trọng ý kiến gia đình vừa có nhận định riêng.","良好的关系需要双方共同维护。","Quan hệ tốt cần hai bên cùng gìn giữ."],
 food:["饮食与营养","想","想 + động từ: diễn tả mong muốn.","你想吃什么？","Bạn muốn ăn gì?","我想喝茶，也想吃一点儿东西。","Tôi muốn uống trà và ăn một chút.","不仅…还…","Nêu hai ý tăng tiến.","合理的饮食不仅能提供能量，还能帮助保持健康。","Chế độ ăn hợp lý không chỉ cung cấp năng lượng mà còn giúp giữ sức khỏe.","选择食物时，要考虑自己的实际需要。","Khi chọn thực phẩm cần cân nhắc nhu cầu thực tế."],
 travel:["出行与地点","从…到…","从 chỉ điểm xuất phát, 到 chỉ đích đến.","我从学校到车站。","Tôi đi từ trường đến trạm xe.","然后我坐车回家。","Sau đó tôi đi xe về nhà.","与其…不如…","So sánh hai lựa chọn, ưu tiên lựa chọn sau.","与其在路上浪费时间，不如提前安排好路线。","Thay vì lãng phí thời gian trên đường, chi bằng lên tuyến đường trước.","出发之前，我们先了解当地的交通情况。","Trước khi xuất phát, chúng ta tìm hiểu giao thông địa phương."],
 study:["学习与研究","会","会 chỉ khả năng do học được.","你会写汉字吗？","Bạn biết viết chữ Hán không?","我每天学习，今天也要做练习。","Tôi học mỗi ngày, hôm nay cũng làm bài tập.","只有…才…","Nêu điều kiện cần thiết.","只有不断检验自己的理解，才能真正掌握知识。","Chỉ khi liên tục kiểm tra hiểu biết mới thực sự nắm kiến thức.","遇到不懂的问题，应该先查资料再讨论。","Gặp vấn đề chưa hiểu nên tra tài liệu trước rồi thảo luận."],
 business:["工作与经济","在","在 + địa điểm + động từ: nơi thực hiện hành động.","你在哪儿工作？","Bạn làm việc ở đâu?","我在公司工作，今天很忙。","Tôi làm việc ở công ty, hôm nay rất bận.","随着","Nêu thay đổi đi cùng một quá trình.","随着市场需求的变化，企业需要及时调整计划。","Cùng với thay đổi nhu cầu thị trường, doanh nghiệp cần điều chỉnh kế hoạch kịp thời.","作出决定之前，必须分析成本和风险。","Trước khi quyết định cần phân tích chi phí và rủi ro."],
 health:["身体与健康","太…了","Nhấn mạnh mức độ.","你太累了，应该休息。","Bạn mệt quá, nên nghỉ ngơi.","我今天不太舒服。","Hôm nay tôi không khỏe lắm.","即使…也…","Diễn tả nhượng bộ giả định.","即使工作再忙，也要注意身体健康。","Dù công việc bận đến đâu cũng phải chú ý sức khỏe.","出现不适时，应及时寻求专业帮助。","Khi thấy không khỏe nên tìm trợ giúp chuyên môn kịp thời."],
 home:["日常生活与用品","在","在 + địa điểm biểu thị vị trí.","杯子在哪儿？","Cái cốc ở đâu?","杯子在桌子上，我去拿。","Cốc ở trên bàn, tôi đi lấy.","把","把 đưa đối tượng chịu tác động lên trước động từ, nêu cách xử lý hoặc kết quả.","请把常用物品放在容易找到的地方。","Hãy để đồ thường dùng ở nơi dễ tìm.","良好的生活习惯可以减少不必要的麻烦。","Thói quen sinh hoạt tốt giúp giảm phiền toái."],
 nature:["自然与环境","很","很 thường nối chủ ngữ với tính từ.","今天很冷。","Hôm nay rất lạnh.","外面下雨了，我们在家吧。","Ngoài trời mưa rồi, chúng ta ở nhà nhé.","由于","Giới thiệu nguyên nhân.","由于天气发生变化，原来的安排需要调整。","Do thời tiết thay đổi, lịch ban đầu cần điều chỉnh.","保护环境离不开每个人的努力。","Bảo vệ môi trường không thể thiếu nỗ lực của mỗi người."],
 tech:["科技与信息","用","用 giới thiệu công cụ.","我用手机学习。","Tôi dùng điện thoại để học.","你可以在网上找资料。","Bạn có thể tìm tài liệu trên mạng.","通过","Giới thiệu phương tiện đạt mục tiêu.","通过合理利用技术，我们可以提高处理信息的效率。","Bằng cách sử dụng công nghệ hợp lý, ta có thể nâng cao hiệu quả xử lý thông tin.","使用新工具时，也要了解它的局限。","Khi dùng công cụ mới cũng cần hiểu giới hạn."],
 society:["社会与文化","和","和 nối danh từ hoặc người cùng thực hiện hành động.","我和朋友去看展览。","Tôi và bạn đi xem triển lãm.","我们想了解中国文化。","Chúng tôi muốn tìm hiểu văn hóa Trung Quốc.","从…角度来看","Giới thiệu góc nhìn phân tích.","从社会发展的角度来看，文化交流具有重要意义。","Xét từ góc độ phát triển xã hội, giao lưu văn hóa có ý nghĩa quan trọng.","理解不同的观点，有助于减少误解。","Hiểu các quan điểm khác nhau giúp giảm hiểu lầm."],
 leisure:["休闲与艺术","喜欢","喜欢 + danh từ hoặc động từ chỉ sở thích.","你喜欢做什么？","Bạn thích làm gì?","我喜欢听音乐，也喜欢看电影。","Tôi thích nghe nhạc và xem phim.","一方面…另一方面…","Nêu hai phương diện cùng cần cân nhắc.","休闲活动一方面能够放松身心，另一方面也能丰富生活。","Giải trí một mặt giúp thư giãn, mặt khác làm phong phú cuộc sống.","我们可以根据兴趣选择适合自己的活动。","Ta có thể chọn hoạt động phù hợp sở thích."],
 emotion:["情感与交流","觉得","Giới thiệu nhận xét hoặc cảm nhận.","你觉得怎么样？","Bạn thấy thế nào?","我觉得今天很开心。","Tôi thấy hôm nay rất vui.","尽管…还是…","Nêu nhượng bộ và kết quả vẫn giữ nguyên.","尽管双方意见不同，他们还是愿意继续交流。","Dù hai bên khác ý kiến, họ vẫn sẵn sàng trao đổi.","表达感受时，应注意对方的反应。","Khi bày tỏ cảm xúc nên chú ý phản ứng đối phương."],
 function:["句子连接与虚词","因为…所以…","因为 nêu nguyên nhân, 所以 nêu kết quả.","因为下雨，所以我不出门。","Vì trời mưa nên tôi không ra ngoài.","如果你有空，我们一起学习。","Nếu bạn rảnh, chúng ta học cùng nhau.","不仅…而且…","Nối hai ý tăng tiến.","这不仅是一个语言问题，而且涉及表达习惯。","Đây không chỉ là vấn đề ngôn ngữ mà còn liên quan thói quen diễn đạt.","选择连接词时，要注意两句话之间的关系。","Khi chọn liên từ cần chú ý quan hệ giữa hai câu."],
 verb:["动作与行为","先…再…","Nêu hành động trước và sau.","我先吃饭，再学习。","Tôi ăn cơm trước rồi học.","你做完以后告诉我。","Làm xong thì báo tôi.","一旦…就…","Nêu điều kiện xảy ra và kết quả.","一旦确定了目标，就应该采取具体行动。","Một khi xác định mục tiêu thì nên hành động cụ thể.","执行过程中需要不断总结经验。","Trong quá trình thực hiện cần liên tục tổng kết kinh nghiệm."],
 adjective:["性质与状态","比","A 比 B + tính từ dùng để so sánh.","这本书比那本书大。","Quyển này lớn hơn quyển kia.","今天比昨天冷。","Hôm nay lạnh hơn hôm qua.","越…越…","Diễn tả hai mức độ thay đổi tương ứng.","对情况了解得越全面，判断就越准确。","Càng hiểu tình hình toàn diện thì nhận định càng chính xác.","评价事物时，不能只看一个方面。","Khi đánh giá sự vật không thể chỉ nhìn một mặt."],
 noun:["事物与概念","这","这 chỉ gần, 那 chỉ xa; chọn lượng từ thích hợp.","这是一本书。","Đây là một quyển sách.","那是什么东西？","Kia là thứ gì?","所谓","Dẫn thuật ngữ hoặc khái niệm cần giải thích.","所谓有效的方法，是指能够解决实际问题的方法。","Phương pháp hiệu quả là phương pháp có thể giải quyết vấn đề thực tế.","理解概念时，要区分它和相近的概念。","Khi hiểu khái niệm cần phân biệt với khái niệm gần nghĩa."],
 phrase:["词组与表达","可以","Biểu thị khả năng hoặc sự cho phép.","我可以进来吗？","Tôi có thể vào không?","你可以再说一遍吗？","Bạn có thể nói lại một lần không?","换句话说","Diễn đạt lại một ý bằng cách khác.","换句话说，表达准确比使用复杂的词语更重要。","Nói cách khác, diễn đạt chính xác quan trọng hơn dùng từ phức tạp.","同一个意思可以用不同的方式表达。","Cùng một ý có thể diễn đạt bằng nhiều cách."],
 review:["词义与读音辨析","怎么","怎么 hỏi cách thực hiện.","这个字怎么读？","Chữ này đọc thế nào?","这个词是什么意思？","Từ này có nghĩa là gì?","究竟","Nhấn mạnh việc muốn xác định rõ vấn đề.","这个词在不同语境中究竟有什么区别？","Từ này trong các ngữ cảnh khác nhau rốt cuộc khác biệt thế nào?","遇到不确定的读音和词义，要查阅可靠的词典。","Khi gặp cách đọc và nghĩa chưa chắc chắn, cần tra từ điển đáng tin cậy."]
};
var duckExtraBooks=new Map(),duckExtraUnits=new Map(),duckExtraLoads=new Map(),duckExtraErrors=new Set(),duckExtraAssets=new Map();
for(var _lev of [1,2,3,4,5,6,79]){
 var _offset=DUCK_TEXTBOOKS.filter(l=>l.level===_lev).length;
 duckExtras(_lev).forEach((p,i)=>{
  var t=duckExtraThemes[p.topic]||duckExtraThemes.phrase,j=p.level>=4?7:1,n=_offset+i+1,part=p.title.match(/Phần (\d+\/\d+)$/),curated=window.HSK_EXTRA_V27?.get(p.level,p.topic,p.key);
  var l={id:p.key,n,level:p.level,extra:true,topic:p.topic,title:t[0]+(part?" · "+part[1]:""),titleVI:p.title};
  var dialogue=curated?(curated.reading||curated.examples).map(e=>e.slice()):[[t[j+2],t[j+3]],[t[j+4],t[j+5]]];
  duckExtraBooks.set(l.id,l);duckExtraUnits.set(l.id,{id:l.id,n,level:l.level,extra:true,sourceStatus:"authored-topic",words:p.words.map(w=>{
   const copy=Object.assign({},w);
   // Lesson-local editorial corrections. Do not mutate imported library words,
   // aliases, group membership, IDs or independent flashcard data.
   const fixes={"79:2054":["脚踏实地","jiǎotàshídì","Làm việc thiết thực, vững vàng, không viển vông"],"79:3415":["任性","rènxìng","Tùy ý làm theo ý mình; bướng bỉnh, ngang ngạnh"]};
   const fix=fixes[w.level+":"+w.n];
   if(fix&&w.h===fix[0]){copy.identityKeyV28=duckLexKey(w);copy.p=fix[1];copy.v=fix[2];copy.source="Hiệu đính trong Lộ trình";}
   duckCurriculumReadingNote(copy);
   return copy;
  }),grammar:curated?[[curated.title,curated.rule,...curated.examples[0]]]:[[t[j],t[j+1],t[j+2],t[j+3]]],curated,dialogue,contextLines:dialogue.slice(),questions:[],ready:false});
 });
}
// PREP HSK2 printed rows 72,74,100,130 visually checked against the supplied PDF (pp.6,8,10).
// Keep the imported catalog quarantine/IDs unchanged. Restore corrected learning entries only in existing lessons.
// 近 already occurs in book-2-7; 开车 and 明年 already have correct HSK1 entries.
// 绿 is independently supported and resolves the color gloss in row 130, not an assertion that PREP printed 绿.
var duckRestoredPrepRowsV28=[["extra-2-time-1",920000072,72,"过年","guònián","Đón Tết, ăn Tết","Động từ","我们回家过年。","Wǒmen huí jiā guònián.","Chúng tôi về nhà ăn Tết."],["extra-2-verb-1",920000074,74,"过去","guòqù","Đi qua, trôi qua; trước đây, quá khứ","Động từ / danh từ","一个小时过去了。","Yí ge xiǎoshí guòqù le.","Một giờ đã trôi qua."],["extra-2-adjective-1",920000130,130,"绿","lǜ","Xanh lá cây","Tính từ","这件衣服是绿色的。","Zhè jiàn yīfu shì lǜsè de.","Chiếc áo này màu xanh lá cây."]];
for(const [lessonId,id,n,h,p,v,kind,cn,py,vi] of duckRestoredPrepRowsV28){
 const u=duckExtraUnits.get(lessonId);if(!u)throw Error("Missing PREP restoration lesson "+lessonId);
 const exists=[...DUCK_LINKED_LESSONS,...duckExtraUnits.values()].some(x=>x.level===2&&x.words.some(w=>w.h===h));
 if(exists)continue;
 const word={id,n,h,p,v,kind,level:2,bookId:lessonId,source:"PREP HSK2 · hiệu đính riêng cho Lộ trình",lessonSourceRepairV28:true,lessonExample:{cn,py,vi,src:"own"}};
 u.words.push(word);duckChapterWords.set(id,word);
 // Separate sentences for the restored vocabulary. Preserve earlier reading order and IDs.
 u.contextLines.push([cn,vi]);u.dialogue.push([cn,vi]);
}
function duckExtraLoadAsset(group){
 if(!duckExtraAssets.has(group))duckExtraAssets.set(group,fetch("flash-examples-v717-"+group+".json?v=lesson-audit-20261211").then(r=>{if(!r.ok)throw Error("example asset");return r["json"]();}).then(d=>{if(!d.entries)throw Error("example data");return d.entries;}).catch(e=>{duckExtraAssets.delete(group);throw e;}));
 return duckExtraAssets.get(group);
}
function duckExtraLoad(l,auditOnly){
 if(!l?.extra)return;var u=duckExtraUnits.get(l.id);if(u.ready||duckExtraLoads.has(l.id)||duckExtraErrors.has(l.id))return;
 var groups=[...new Set(u.words.map(w=>flashExampleGroupV717(w)).filter(Boolean))];
 var task=Promise.all(groups.map(async g=>{try{return [g,await duckExtraLoadAsset(g)];}catch(e){return [g,null];}})).then(rows=>{
  var assets=new Map(rows),seen=new Set(u.contextLines.map(d=>normalizeHan(d[0]))),examples=[];u.exampleAssetsUnavailable=rows.some(x=>!x[1]);
  for(var w of u.words){
   var e=assets.get(flashExampleGroupV717(w))?.[w.n],h=String(w.h).replace(/\s/g,"");
   if(!e||String(e.w).replace(/\s/g,"")!==h||!e.cn||!e.vi||!e.cn.includes(h)||w.flagged||l.id.includes("-review-")||e.viStatus==="machine"||e.viStatus==="draft")continue;
   w.lessonExample={cn:e.cn,py:e.py||"",vi:e.vi,src:e.src,viStatus:e.viStatus};var k=normalizeHan(e.cn);
   if(!seen.has(k)){seen.add(k);examples.push([e.cn,e.vi]);}
  }
  u.dialogue=u.contextLines.concat(examples);u.exampleCount=examples.length;if(!u.curated)duckExtraAddGrammar(u,examples);u.ready=true;duckV8Plans.delete(l.id);
  var plan=duckV8Plan(l);if(!auditOnly)duckLinkedSave(l.id,{extraPlanV821:{revision:duckV26Revision(l),listenKeys:plan.listening.map(duckListenKey),assessment:plan.assessment.length}});
 }).catch(()=>duckExtraErrors.add(l.id)).finally(()=>{duckExtraLoads.delete(l.id);var q=new URLSearchParams(location.hash.split("?")[1]||"");if(!auditOnly&&((q.get("id")===l.id||urlPage()==="listening"&&duckListenChapter()?.id===l.id)&&["textbook-lesson","listening"].includes(urlPage())||urlPage()==="flashcards"&&duckLessonRoom?.key===l.id)){duckLessonCapture();render();}});
 duckExtraLoads.set(l.id,task);
}
function duckExtraAddGrammar(u,examples){
 var patterns=[
  ["正在",/正在[\u3400-\u9fff]/,"正在 + động từ chỉ hành động đang diễn ra.",1],
  ["已经",/已经[\u3400-\u9fff]/,"已经 đứng trước vị ngữ, chỉ việc hoặc tình trạng đã xảy ra.",1],
  ["想",/(?:我|你|他|她|我们|他们)想[\u3400-\u9fff]/,"想 + động từ diễn tả mong muốn hoặc dự định.",1],
  ["可以",/可以[\u3400-\u9fff]/,"可以 + động từ diễn tả khả năng hoặc sự cho phép tùy ngữ cảnh.",1],
  ["从…到…",/从.{1,20}到/,"从…到… chỉ phạm vi, điểm bắt đầu và kết thúc.",2],
  ["一边…一边…",/一边.{1,25}一边/,"Hai hành động diễn ra đồng thời.",3],
  ["虽然…但是…",/虽然.{1,45}但是/,"Vế đầu nhượng bộ; vế sau nêu ý tương phản.",3],
  ["因为…所以…",/因为.{1,45}所以/,"Vế đầu nêu nguyên nhân, vế sau nêu kết quả.",2],
  ["如果…就…",/如果.{1,45}就/,"Nếu điều kiện xảy ra thì có kết quả tương ứng.",2],
  ["只要…就…",/只要.{1,45}就/,"Nêu điều kiện đủ để dẫn đến kết quả.",4],
  ["只有…才…",/只有.{1,45}才/,"Nêu điều kiện cần thiết.",4],
  ["不仅…而且…",/不仅.{1,45}而且/,"Hai vế tăng tiến.",4],
  ["即使…也…",/即使.{1,45}也/,"Nhượng bộ trong điều kiện giả định.",5],
  ["无论…都…",/无论.{1,45}都/,"Kết quả không đổi dù điều kiện thay đổi.",5],
  ["随着",/随着.{2,45}[，,]/,"随着 giới thiệu quá trình hoặc tình huống biến đổi cùng sự việc khác.",4],
  ["之所以…是因为…",/之所以.{1,45}是因为/,"Nêu kết quả trước, giải thích nguyên nhân sau.",6],
  ["与其…不如…",/与其.{1,45}不如/,"Đối chiếu hai phương án, ưu tiên vế sau.",5]
 ];
 var available=patterns.filter(p=>p[3]<=Math.min(u.level,6)&&!u.grammar.some(g=>g[0]===p[0])).map(p=>({p,example:examples.find(d=>p[1].test(d[0]))})).filter(x=>x.example).sort((a,b)=>b.p[3]-a.p[3]);
 for(var x of available.slice(0,2))u.grammar.push([x.p[0],x.p[2],x.example[0],x.example[1]]);
}
function duckExtraPlan(l,u){
 var validWords=u.words.filter(w=>!w.flagged&&w.v&&w.h),base=window.DUCK_V8.plan({...u,words:validWords},DUCK_LINKED_LESSONS),pool=duckAllWords().filter(w=>w.level===l.level&&!w.flagged&&w.v&&w.h);
 function q(prompt,answer,wrong,why,kind,seed){var opts=[...new Set(wrong.filter(x=>x&&x!==answer))].slice(0,3);var i=seed%(opts.length+1);opts.splice(i,0,answer);return [prompt,opts,i,why,kind];}
 var meanings=validWords.map((w,i)=>q("Chọn nghĩa của "+w.h+" ("+w.p+")",w.v,validWords.filter(x=>x.id!==w.id&&x.h!==w.h).map(x=>x.v).concat(pool.slice(w.id%Math.max(1,pool.length),w.id%Math.max(1,pool.length)+20).map(x=>x.v),pool.slice(0,8).map(x=>x.v)),w.h+" · "+w.p+" · "+w.v,"vocab",i+l.n));
 var context=base.cloze.slice();
 for(var [i,w] of validWords.entries())if(!context.some(item=>item[1][item[2]]===w.h))context.push(q("Chọn chữ Hán ứng với nghĩa và âm đọc: "+w.v+" ("+w.p+")",w.h,validWords.filter(x=>x.id!==w.id&&x.v!==w.v).map(x=>x.h).concat(pool.filter(x=>x.v!==w.v).slice(i,i+8).map(x=>x.h)),w.h+" · "+w.p,"vocab",i));
 if(u.curated){
  const c=u.curated,other=(window.HSK_EXTRA_V27?.data||[]).filter(x=>x.level===l.level&&x.topic!==c.topic&&x.title!==c.title).map(x=>x.rule);
  base.grammar=[q("Chọn cách dùng đúng của "+c.title,c.rule,other,c.rule+" · "+c.examples[0][0]+" · "+c.examples[0][1],"grammar",l.n)];
  const rows=[...c.examples,...(c.reading||[])].map(([h,v])=>[h.replace(/^[ABＡＢ][：:]\s*/i,""),v.replace(/^[ABＡＢ][：:]\s*/i,"")]);
  // If every word is marked for review, practice authored sentences rather than scoring uncertain vocabulary.
  if(!context.length)for(const [i,[h,v]] of rows.entries()){
   const distractors=rows.filter(x=>x[0]!==h&&x[1]!==v).map(x=>x[0]);
   if(distractors.length)context.push(q("Chọn câu tiếng Trung ứng với: "+v,h,distractors,h+" · "+v,"read",l.n+i));
  }
  // Preserve existing listening items and their IDs; append the omitted speaker-labelled lines and second example.
  const seen=new Set(base.listening.map(x=>window.DUCK_V8.norm(x.h)));
  for(const [h,v] of rows){
   const key=window.DUCK_V8.norm(h);
   if(!key||seen.has(key)||!v.trim()||!/[\u3400-\u9fff]/.test(h)||/[a-zA-Z\u00c0-\u024f]/.test(h))continue;
   seen.add(key);base.listening.push({id:"s"+base.listening.length,h,v});
  }
 }
 // Identical meaning and pronunciation cannot distinguish these two legitimate
 // near-synonyms / spellings. Test the pair together; never mark either as wrong.
 const paired=[["启程","起程"],["纯朴","淳朴"]];
 for(const pair of paired){
  const matches=context.filter(x=>x[0].startsWith("Chọn chữ Hán ứng với nghĩa và âm đọc: ")&&pair.includes(x[1][x[2]]));
  if(matches.length!==2||matches[0][0]!==matches[1][0])continue;
  const original=matches[0],answer=pair.join(" / "),wrong=[...new Set(matches.flatMap(x=>x[1]).filter(x=>!pair.includes(x)))];
  const distractors=wrong.slice(0,3).map(x=>pair[0]+" / "+x);
  if(!distractors.length)continue;
  const combined=q(original[0].replace("Chọn chữ Hán ứng với","Chọn cặp từ đều ứng với"),answer,distractors,pair[0]+" và "+pair[1]+" đều có nghĩa và âm đọc đã nêu; không dùng một từ làm phương án sai của từ kia.","vocab",l.n);
  context=context.flatMap(x=>x===original?[combined]:x===matches[1]?[]:[x]);
 }
 var assessment=[...meanings,...context,...base.grammar,...base.read].filter((q,i,a)=>a.findIndex(x=>x[0]===q[0])===i);
 return {...base,cloze:context,assessment};
}
window.HSKDuckAuditFullLessons=async function(){var result={count:0,empty:[],noExamples:[],examples:0,questions:0,listening:0};for(var l of duckExtraBooks.values()){duckExtraLoad(l,true);await duckExtraLoads.get(l.id);var u=duckLinked(l.id),p=duckV8Plan(l);result.count++;if(!u.ready||!p.read.length||!p.grammar.length||!p.cloze.length||!p.assessment.length||!p.listening.length||!u.words.length||p.assessment.some(q=>q[1].length<2||!q[1][q[2]]))result.empty.push(l.id);if(!u.exampleCount)result.noExamples.push(l.id);result.examples+=u.exampleCount||0;result.questions+=p.assessment.length;result.listening+=p.listening.length;}return result;};
/* Read-only diagnostic for full textbook content, not an answer export. */
window.HSKDuckAuditTextbooksV28=function(){
 const out={lessons:0,knowledge:0,examples:0,questions:0,listening:0,missing:[],invalid:[],levels:{}};
 for(const l of DUCK_TEXTBOOKS){
  out.lessons++;out.levels[l.level]=(out.levels[l.level]||0)+1;
  const u=duckLinked(l.id),p=duckV8Plan(l),k=window.HSK_CURRICULUM_V26?.get(l)||[];
  if(!u||!u.words.length||!u.dialogue.length)out.missing.push([l.id,"content"]);
  out.knowledge+=k.length;out.examples+=k.reduce((n,x)=>n+x.examples.length,0);
  for(const x of k)if(x.examples.length!==2||!x.rule||!x.title||x.examples.some(e=>e.length!==2||e.some(t=>!String(t).trim())))out.invalid.push([l.id,"knowledge",x.title]);
  for(const key of ["read","grammar","cloze","assessment"]){
   if(!p[key]?.length){out.missing.push([l.id,key]);continue;}
   p[key].forEach((q,i)=>{if(!q[0]||q[1]?.length<2||!Number.isInteger(q[2])||!q[1][q[2]]||new Set(q[1]).size!==q[1].length)out.invalid.push([l.id,key,i]);});
  }
  out.questions+=p.assessment.length;out.listening+=p.listening.length;
  if(!p.listening.length)out.missing.push([l.id,"listening"]);
 }
 return out;
};
// Comprehensive read-only curriculum diagnostics. Structural checks are not language certification.
window.HSKDuckAuditCurriculumV28=async function(){
 const out={lessons:0,levels:{},stageQuestions:{read:0,grammar:0,cloze:0,assessment:0},listening:0,issues:[],reviewCandidates:[],contextualNotes:[],lessonCorrections:[],sourceRestorations:[],pinyinRepairs:[],readingPairs:0,readingCandidates:[]};
 const ids=new Set();
 for(const l of [...DUCK_TEXTBOOKS,...duckExtraBooks.values()]){
  if(l.extra){duckExtraLoad(l,true);await duckExtraLoads.get(l.id);}
  const u=duckLinked(l.id),p=duckV8Plan(l);
  out.lessons++;out.levels[l.level]=(out.levels[l.level]||0)+1;
  if(ids.has(l.id))out.issues.push([l.id,"duplicate-lesson-id"]);ids.add(l.id);
  if(!u?.words?.length||!u?.dialogue?.length)out.issues.push([l.id,"missing-content"]);
  if(u?.words?.length!==new Set(u?.words?.map(w=>w.id)).size)out.issues.push([l.id,"duplicate-word-id"]);
  for(const [i,w] of (u?.words||[]).entries()){
   if(!String(w.h||"").trim()||!String(w.p||"").trim()||!String(w.v||"").trim())out.issues.push([l.id,"word",i]);
   if(w.lessonReadingNoteV28)out.contextualNotes.push([l.id,w.h,w.p,w.lessonReadingNoteV28]);
   if(w.source==="Hiệu đính trong Lộ trình")out.lessonCorrections.push([l.id,w.h,w.p,w.v]);
   if(w.lessonSourceRepairV28)out.sourceRestorations.push([l.id,w.h,w.p,w.id]);
   if(w.lessonPinyinRepairV28)out.pinyinRepairs.push([l.id,w.h,w.p]);

  }
  const readingSeen=new Map();
  for(const [i,row] of (u?.dialogue||[]).entries()){
   out.readingPairs++;
   const cn=String(row[0]||"").trim(),vi=String(row[1]||"").trim();
   if(!cn||!vi)out.issues.push([l.id,"reading",i]);
   else{
    const key=normalizeHan(cn);
    if(!/[\u3400-\u9fff]/.test(cn)||!/[a-zA-Z\u00c0-\u024f]/.test(vi)||/[\u3400-\u9fff]/.test(vi))out.readingCandidates.push([l.id,i,"language-mix",cn,vi]);
    if(readingSeen.has(key))out.readingCandidates.push([l.id,i,"duplicate-reading",cn,vi,readingSeen.get(key)]);
    else readingSeen.set(key,vi);
    const cSpeaker=cn.match(/^([ABＡＢ])[：:]/i),vSpeaker=vi.match(/^([ABＡＢ])[：:]/i);
    if(!!cSpeaker!==!!vSpeaker||(cSpeaker&&vSpeaker&&cSpeaker[1].normalize("NFKC").toUpperCase()!==vSpeaker[1].normalize("NFKC").toUpperCase()))out.readingCandidates.push([l.id,i,"speaker-mismatch",cn,vi]);
   }
  }
  const k=window.HSK_CURRICULUM_V26?.get(l)||(u?.curated?[u.curated]:[]);
  for(const x of k){
   if(!x.title||!x.rule||x.examples?.length!==2||x.examples.some(e=>e.length!==2||e.some(t=>!String(t).trim())))out.issues.push([l.id,"knowledge",x.title]);
   else if(normalizeHan(x.examples[0][0])===normalizeHan(x.examples[1][0]))out.reviewCandidates.push([l.id,"repeated-example",x.title]);
  }
  for(const key of Object.keys(out.stageQuestions)){
   const qs=p[key]||[];out.stageQuestions[key]+=qs.length;
   if(!qs.length)out.issues.push([l.id,"missing-stage",key]);
   const prompts=new Map();
   for(const [i,q] of qs.entries()){
    if(!String(q[0]||"").trim()||!Array.isArray(q[1])||q[1].length<2||!Number.isInteger(q[2])||!q[1][q[2]]||new Set(q[1]).size!==q[1].length||q[1].some(x=>!String(x).trim()))out.issues.push([l.id,key,i,"invalid-question"]);
    else if(prompts.has(q[0])){const first=qs[prompts.get(q[0])];out.reviewCandidates.push([l.id,key,i,"repeated-prompt",prompts.get(q[0]),q[0],first[1][first[2]],q[1][q[2]],first[3],q[3]]);}
    else prompts.set(q[0],i);
   }
  }
  const listening=p.listening||[],keys=new Set(),listenIds=new Set();out.listening+=listening.length;
  if(!listening.length)out.issues.push([l.id,"missing-listening"]);
  for(const [i,x] of listening.entries()){
   const key=duckListenKey(x);
   if(!key||!x.id||listenIds.has(x.id))out.issues.push([l.id,"invalid-listening",i]);listenIds.add(x.id);
   if(keys.has(key))out.reviewCandidates.push([l.id,"duplicate-dictation-key",i]);keys.add(key);
   if(!String(x.v||"").trim())out.reviewCandidates.push([l.id,"missing-listening-gloss",i]);
  }
 }
 return out;
};
function duckStudyBooks(level){var n=hskVocabLevel(level);return duckBooks(level).concat([...duckExtraBooks.values()].filter(l=>l.level===n));}
function duckExtraLoading(l){if(!l.extra)return "";var u=duckExtraUnits.get(l.id);if(u.ready)return "";duckExtraLoad(l);return '<section class="panel duck-book-detail"><h2>'+ (duckExtraErrors.has(l.id)?"Chưa tải được nội dung":"Đang mở bài học")+'</h2><p>Đang lấy câu mẫu theo đúng bộ từ của bài. '+(duckExtraErrors.has(l.id)?"Tải lại trang để thử lại.":"")+'</p></section>';}


function duckAllWords(){return duckVocabularyModel.words;}
function duckLevelWords(){return duckAllWords().filter(w=>w.level===hskVocabLevel(state.level));}
function duckDueWords(){return duckLevelWords().filter(w=>duckKnownWord(w)&&duckReviewFor(w)&&Number(duckReviewFor(w).next)<=Date.now());}
function duckScope(){return state.settings.studyScopeV729==="lesson";}
function duckSelectLevel(l){if(!l)return;state.level=hskUILevel(l.level);vocabLevel=hskVocabLevel(state.level);}
function duckMigrateChapterReviews(){
 if(state.settings.masteryMigrationV9)return;
 var changed=false;
 DUCK_LINKED_LESSONS.forEach(u=>{var ids=duckLinkedProgress(u.id).flash;if(!Array.isArray(ids))return;
 u.words.forEach(w=>{if(!ids.includes(w.id))return;if(!state.learned.includes(w.id)){state.learned.push(w.id);changed=true;}if(!state.reviews[w.id]){state.reviews[w.id]={interval:1,repetitions:1,next:Date.now()};changed=true;}});});
 state.settings.masteryMigrationV9=true;save();
}
function duckScheduleWord(id,remember){
 var r=Object.assign({interval:0,repetitions:0},state.reviews[id]||{});
 if(remember){if(!state.learned.includes(id)){state.learned.push(id);earn(10,"learned");}r.repetitions++;r.interval=r.repetitions===1?1:Math.max(2,Math.round(r.interval*2.1));earn(7,"reviewed");}
 else{r.repetitions=0;r.interval=1/1440;earn(1,"reviewed");}
 r.next=Date.now()+r.interval*86400000;state.reviews[id]=r;save();
}
var duckDuePack=null;
function duckStartDue(){
 var words=duckDueWords();if(!words.length){go("vocab");return;}
 duckDuePack={key:"review-v729",level:hskVocabLevel(state.level),number:0,reviewOnly:true,words:words.slice()};duckStart(duckDuePack);
}
function duckPriorPack(l){
 if(!l)return [];var prior=duckStudyBooks(l.level===79?7:l.level).filter(x=>x.n<l.n&&duckLinked(x.id)&&duckBookDone(x));
 return prior.flatMap(x=>duckLinkedPack(x.id).words).filter(w=>state.learned.includes(w.id)).sort((a,b)=>(state.reviews[a.id]?.next||0)-(state.reviews[b.id]?.next||0)).slice(0,12);
}
function duckStartPrior(l){var words=duckPriorPack(l);if(!words.length)return;duckDuePack={key:"review-v729",level:l.level,number:0,reviewOnly:true,returnBook:l.id,words:words};duckStart(duckDuePack);}
function duckStudyNav(to){
 if(to==="exam"){window.HSKAdvancedRoom?.exit();if(exam){examDraftSave();exam=null;}go("exam?library=1");return;}
 if(to==="flashcards"){duckStopHands();duckSession=null;courseFlashIds=null;flashIndex=0;flipped=false;state.settings.studyScopeV729="library";save();go("flashcards");return;}
 if(to==="grammar"){duckLessonCapture();duckLessonPersistDraft();duckSpeedPause(duckPractice);duckStopHands();duckSession=null;duckPractice=null;duckLessonRoom=null;courseFlashIds=null;go("grammar");return;}
 go(to);
}
// V7.28: persistent textbook context, reusing V7.27 progress and lesson IDs.
function duckActiveBook(){
 var key=hskVocabLevel(state.level),id=state.settings.activeBooksV728?.[key];
 var saved=duckBook(id);return saved&&!duckBookDone(saved)?saved:duckStudyBooks(state.level).find(l=>!duckBookDone(l))||saved||duckStudyBooks(state.level)[0]||null;
}
function duckRememberBook(l){
 if(!l)return;duckSelectLevel(l);
 var old=state.settings.activeBooksV728||{};
 if(old[l.level]!==l.id){state.settings.activeBooksV728=Object.assign({},old,{[l.level]:l.id});matching=null;save();}
}
function duckResumeStep(l){
 if(!l||!duckLinked(l.id))return "flash";
 return ["flash","read","grammar","listen","practice","test"][duckLinkedStages(l).findIndex(x=>!x)]||"test";
}
function duckContextPanel(page){
 if(!["vocab","discover","games","progress"].includes(page))return "";
 var l=duckActiveBook();if(!l)return "";
 return '<section class="panel duck-book-detail duck-current-lesson-banner"><div class="duck-section-line"><div><span class="duck-caption">BÀI HỌC HIỆN TẠI</span><h2>'+esc(hskVocabLabel(l.level)+" · Bài "+l.n+" · "+l.title)+'</h2><p class="hint-text">Tiếp tục rèn luyện kiến thức của bài học đang chọn.</p></div><div class="duck-pack-actions">'+button("Tiếp tục học","duckResume",'data-book="'+l.id+'"',"sm")+'</div></div></section>';
}
function duckLinked(id){return duckExtraUnits.get(id)||DUCK_LINKED_LESSONS.find(function(x){return x.id===id;});}
function duckLinkedPack(id){var x=duckLinked(id),l=duckBook(id);return x&&l?{key:id,level:l.level,number:l.n,bookId:id,extra:!!l.extra,title:l.titleVI,words:x.words}:null;}
/* Keep chapter sessions keyed by the URL, never by a mutable level or inferred active chapter. */
function duckGrammarOrigin(){return location.hash.split("?")[0]==="#flashcards"&&new URLSearchParams(location.hash.split("?")[1]||"").get("from")==="grammar";}
function duckGrammarRoute(p,stage){return "flashcards?pack="+encodeURIComponent(p.key)+"&from=grammar&stage="+encodeURIComponent(stage);}
function duckFlashRouteSync(page){
 if(page!=="flashcards"){if(duckFlashHands)duckStopHands();duckSession=null;duckLessonRoom=null;return;}
 var params=new URLSearchParams(location.hash.split("?")[1]||""),key=params.get("pack");
 if(!key){if(duckSession){duckStopHands();duckSession=null;flashIndex=0;flipped=false;}duckLessonRoom=null;duckPractice=null;return;}
 var p=duckPack(key);
 if(!p){duckSession=null;duckLessonRoom=null;return;}
 if(duckSession?.key===key){if(p.bookId)duckLessonEnsure(p);return;}
 duckLessonRoom=null;duckPractice=null;
 if(p.bookId)duckRememberBook(duckBook(key));else state.level=p.level===79?7:p.level;state.settings.studyScopeV729=p.bookId?"lesson":"library";state.settings.supplementExplicitV808=false;
 var ids=p.words.map(w=>w.id),pending=p.words.filter(w=>!duckFlashPassed(p).includes(w.id)).map(w=>w.id);
 var selected=p.reviewOnly?ids:duckSessionIds(p,ids,pending);duckSession={key:p.key,queue:selected,total:selected.length,done:0,again:0,history:[]};
 duckActivePack=p.key;courseFlashIds=null;flashIndex=0;flipped=false;if(p.bookId){const room=duckLessonEnsure(p);var requested=duckGrammarOrigin()?params.get("stage"):null;room.stage=duckLessonStageList().some(x=>x[0]===requested)?requested:duckLessonResumeTarget(duckBook(p.bookId));duckPractice=room.stage==="flash"?null:room.stage==="speed"?(room.practices.speed||(room.practices.speed=duckLessonPractice(p,"speed"))):null;}save();
}
function duckPackWord(p,id){return p&&(p.bookId||p.reviewOnly)?p.words.find(w=>w.id===id):duckWord(id);}
function duckLinkedProgress(id){var store=state.settings.linkedLessonsV727;return store&&store[id]&&typeof store[id]==="object"?store[id]:{};}
function duckLinkedSave(id,patch){if(!duckLinked(id))return;if(!state.settings.linkedLessonsV727||typeof state.settings.linkedLessonsV727!=="object")state.settings.linkedLessonsV727={};state.settings.linkedLessonsV727[id]=Object.assign({},duckLinkedProgress(id),patch);save();}
function duckLinkedFlash(p){var ids=duckLinkedProgress(p.bookId).flash;return p.words.filter(w=>(Array.isArray(ids)&&ids.includes(w.id))||duckKnownWord(w)).map(w=>w.id);}
function duckLinkedStages(l){
 var u=duckLinked(l.id);if(!u)return [];
 var p=duckLinkedPack(l.id),d=duckLinkedProgress(l.id);
 if(l.extra&&!u.ready){var meta=d.extraPlanV821,keys=meta?.listenKeys||[];return [duckVocabReady(p),d.readV8===true,d.grammarV8===true,keys.length>0&&keys.every(k=>duckV8Heard(l).includes(k)),p.words.every(w=>duckPracticeIds(p,"quiz").includes(w.id))&&d.contextV8===true,!!meta&&[d.masteryV8,d.previousMasteryV8].some(duckV26MasteryPassed)];}
 return [duckVocabReady(p),d.readV8===true,d.grammarV8===true,duckListenItems(l).length>0&&duckListenDone(l)===duckListenItems(l).length,p.words.every(w=>duckPracticeIds(p,"quiz").includes(w.id))&&(!duckV8Plan(l).cloze.length||d.contextV8===true),duckV8Pass(l)];
}
function duckQuizStage(l,step){
 var u=duckLinked(l.id);if(!u)return [];
 var rows=step==="read"?u.dialogue.map(d=>[d[0],d[1]]):u.grammar.map(g=>[g[2],g[3]]);
 return rows.filter(x=>x[0]&&x[1]).map((x,i)=>{var wrong=[...new Set(rows.map(y=>y[1]).concat(u.words.map(w=>w.v)).filter(y=>y!==x[1]))].slice(0,3);var opts=wrong.slice(),a=i%(opts.length+1);opts.splice(a,0,x[1]);return ["Chọn nghĩa đúng: "+x[0],opts,a];});
}
function duckStageCheckHtml(l,step){
 return '<h3>Kiểm tra hiểu bài</h3><form id="duckStageQuiz">'+duckQuizStage(l,step).map((q,i)=>'<fieldset class="duck-linked-question"><legend>'+esc(q[0])+'</legend>'+q[1].map((a,j)=>'<label><input type="radio" name="s'+i+'" value="'+j+'"> '+esc(a)+'</label>').join("")+'</fieldset>').join("")+'</form>'+button("Kiểm tra và ghi nhận","duckStageSubmit",'data-book="'+l.id+'" data-value="'+step+'"',"")+'<div id="duckStageFeedback" role="status"></div>';
}
function duckStageSubmit(l,step){
 var qs=duckQuizStage(l,step),f=document.getElementById("duckStageQuiz"),out=document.getElementById("duckStageFeedback");if(!f||!out||!qs.length)return;
 var choices=qs.map((q,i)=>f.querySelector('input[name="s'+i+'"]:checked'));if(choices.some(x=>!x)){out.textContent="Trả lời đủ các câu trước khi kiểm tra.";return;}
 var correct=choices.filter((x,i)=>Number(x.value)===qs[i][2]).length;
 if(correct===qs.length){if(!duckLinkedProgress(l.id)[step])earn(10);duckLinkedSave(l.id,{[step]:true});render();out=document.getElementById("duckStageFeedback");if(out)out.textContent="Chính xác tất cả. Đã ghi nhận hoàn thành.";}else out.textContent="Đúng "+correct+"/"+qs.length+". Đọc lại phần giải thích và thử lại.";
}
function duckWritingPractice(l){
 if(l.id!=="book-1-3")return "";
 var tasks=[["characters","Nhận biết và luyện viết chữ","月、心、中、人 · Gõ từng chữ theo thứ tự trên. Nếu luyện viết tay, hãy viết thêm trên giấy."],["name","Giới thiệu tên","Viết hai câu: chào và giới thiệu tên của bạn."],["identity","Nghề nghiệp","Viết một câu giới thiệu bạn là học sinh hoặc giáo viên, sau đó viết một câu phủ định."],["country","Quốc tịch","Viết một câu hỏi về quốc tịch và một câu trả lời."],["conversation","Vận dụng giao tiếp","Tự viết hội thoại ngắn giữa hai người về tên, nghề nghiệp và quốc tịch."]];
 var saved=duckLinkedProgress(l.id).writtenV810||{};
 return '<section class="duck-v810-writing"><h3>Luyện chữ Hán và vận dụng</h3><p class="hint-text">Thực hành viết theo yêu cầu và tự đánh giá bài làm.</p>'+tasks.map(([id,title,prompt])=>'<div class="duck-linked-line"><h3>'+esc(title)+'</h3><p>'+esc(prompt)+'</p><textarea class="field" data-writing-book="'+l.id+'" data-writing-id="'+id+'" aria-label="'+esc(title)+'" rows="3" maxlength="3000">'+esc(saved[id]||"")+'</textarea></div>').join("")+'<small class="hint-text">Tự lưu nội dung khi nhập.</small></section>';
}
function duckLessonCoverageText(u){return u?.extra?"Bộ từ mở rộng theo cấp độ HSK":u?.sourceStatus==="supplement"?"Từ trọng tâm bổ trợ · chưa phải danh sách đầy đủ của giáo trình":"Từ vựng trọng tâm";}
function duckLessonCoverage(l,u){const v=window.HSK_CURRICULUM_V26?.source(l);return '<div class="duck-curriculum-source"><strong>'+(v?.supplementaryReference?"Trọng điểm theo tài liệu nâng cao":v?"Trọng điểm theo giáo trình":l.extra?"Bài bổ trợ theo chủ đề":l.level===79?"Luyện tập nâng cao HSK 7–9":"Bài luyện tập bổ trợ") +'</strong><span>'+(v?.supplementaryReference?"Đối chiếu mẫu câu theo 顶石中文 · Bài "+l.n+". Đây là tài liệu nâng cao bổ trợ HSK 7–9; không phải đề cương thi chính thức."+(l.id==="book-79-15"?" Bản gốc đã được kiểm tra bằng hình ảnh: sách đánh số từ 3 sang 5, không có mục 4 được in.":"")+"":v?"Đã đối chiếu danh mục kiến thức HSK "+l.level+" · Bài "+l.n+" · trang in "+v.page+". Ví dụ và bài tập được biên soạn riêng.":l.extra&&u.curated?.id===l.id?"Luyện tập mở rộng "+hskVocabLabel(l.level)+" · chủ điểm và mẫu câu biên soạn riêng, không phải bài trong giáo trình.":l.extra?"Bài mở rộng dùng mẫu chủ điểm chung; nội dung riêng đang được bổ sung.":l.id==="book-5-18"?"Ngữ liệu luyện tập tự biên soạn theo chủ đề nghệ thuật trừu tượng.":"Nội dung thực hành theo chủ điểm; chưa xác nhận đầy đủ với giáo trình.")+'</span></div>';}
/* V24: display enrichment in the existing lesson grammar stage, without changing grading or stored progress. */
function duckReviewedKnowledgeHtml(l,points){
 const cats=[["grammar","Ngữ pháp"],["usage","Cách dùng và phân biệt từ"],["discourse","Diễn đạt và tổ chức văn bản"],["pronunciation","Ngữ âm"],["communication","Giao tiếp"],["characters","Chữ Hán"]];
 return '<section class="duck-roadmap-grammar duck-reviewed-knowledge">'+cats.map(([kind,title])=>{
  const group=points.filter(p=>p.kind===kind);if(!group.length)return "";
  return '<section class="duck-knowledge-group"><div class="duck-roadmap-grammar-heading"><h2>'+title+'</h2><span class="study-pill">'+group.length+' mục</span></div>'+group.map((p,i)=>'<article class="duck-linked-line duck-roadmap-grammar-point"><div class="duck-roadmap-grammar-point-head"><span class="duck-caption">'+title.toUpperCase()+' · '+String(i+1).padStart(2,"0")+'</span><span class="hint-text">2 ví dụ</span></div><h3>'+esc(p.title)+'</h3><p>'+esc(p.rule)+'</p><div class="duck-roadmap-example-list">'+p.examples.map((e,j)=>'<div class="duck-grammar-example duck-grammar-numbered"><span class="duck-grammar-example-no">'+String(j+1).padStart(2,"0")+'</span><div><strong lang="zh-CN">'+esc(e[0])+'</strong><small>'+esc(e[1])+'</small></div>'+((kind==="grammar"||kind==="usage"||kind==="discourse"||kind==="communication")&&/^[\u3400-\u9fff，。！？、…：；“”‘’\s]+$/.test(e[0])?button("Nghe","duckGrammarSpeak",'data-sentence="'+esc(e[0])+'" aria-label="Nghe ví dụ '+(j+1)+'"',"secondary sm"):"")+'</div>').join("")+'</div></article>').join("")+'</section>';
 }).join("")+'</section>';
}
function duckRoadmapGrammarHtml(l,u){
 const reviewed=window.HSK_CURRICULUM_V26?.get(l);if(reviewed)return duckReviewedKnowledgeHtml(l,reviewed);if(l.extra&&u.curated)return duckReviewedKnowledgeHtml(l,[{...u.curated,kind:u.curated.kind||"usage"}]);
 const rows=Array.isArray(u.grammar)?u.grammar:[],api=window.HSK_ROADMAP_GRAMMAR_V24,compact=window.HSK_GRAMMAR_V25?.compact;
 if(!rows.length)return '<h2>Ngữ pháp trọng tâm</h2><p class="hint-text">Bài này chưa có cấu trúc ngữ pháp được biên soạn.</p>';
 const seen=new Set(),resolved=[];
 for(const g of rows){
  const p=api?.resolve(l,g)||null;
  // Do not collapse different senses of a pattern merely because they look alike.
  const k=duckGrammarKey(p?.title||g[0])+"|"+String(p?.rule||g[1]).trim();
  if(seen.has(k))continue;seen.add(k);
  const topical=rows.length===1?window.HSK_CURRICULUM_V26?.supplementExamples[l.id]:null;const samples=topical|| (compact?compact(p?.examples||(g[2]&&g[3]?[[g[2],g[3]]]:[])):(p?.examples||[]).slice(0,2));
  resolved.push({g,p,samples});
 }
 const count=resolved.reduce((n,x)=>n+x.samples.length,0);
 const title=resolved.every(x=>x.p&&x.p.kind!=="grammar")?"Kiến thức giao tiếp và phát âm":"Ngữ pháp bổ trợ theo chủ đề";
 return '<section class="duck-roadmap-grammar"><div class="duck-roadmap-grammar-heading"><div><h2>'+title+'</h2><p class="hint-text">'+resolved.length+' mục kiến thức · '+count+' ví dụ song ngữ</p></div><span class="study-pill">'+esc(hskVocabLabel(l.level))+'</span></div>'+resolved.map(({g,p,samples},i)=>{
 const kind=p?.kind==="pronunciation"?"PHÁT ÂM":p?.kind==="communication"?"GIAO TIẾP":"NGỮ PHÁP";
 return '<article class="duck-linked-line duck-roadmap-grammar-point"><div class="duck-roadmap-grammar-point-head"><span class="duck-caption">'+kind+' · '+String(i+1).padStart(2,"0")+'</span><span class="hint-text">'+samples.length+' ví dụ</span></div><h3 lang="zh-CN">'+esc(g[0])+'</h3><p><b>Cách dùng:</b> '+esc(p?.rule||g[1])+'</p>'+(samples.length?'<div class="duck-roadmap-example-list">'+samples.map((e,j)=>'<div class="duck-grammar-example duck-grammar-numbered"><span class="duck-grammar-example-no">'+String(j+1).padStart(2,"0")+'</span><div><strong lang="zh-CN">'+esc(e[0])+'</strong><small>'+esc(e[1])+'</small></div>'+(p?.kind==="pronunciation"?"":button("Nghe","duckGrammarSpeak",'data-sentence="'+esc(e[0])+'" aria-label="Nghe ví dụ '+(j+1)+'"',"secondary sm"))+'</div>').join("")+'</div>':'<p class="hint-text">Chưa có ví dụ đã đối chiếu.</p>')+'</article>';
 }).join("")+'</section>';
}
function duckLinkedStageContent(l,selected){var u=duckLinked(l.id),p=duckLinkedPack(l.id);
 var body="";
 if(selected==="flash"){body='<h2>Từ vựng bài '+l.n+'</h2><p class="hint-text">'+duckLinkedFlash(p).length+' / '+p.words.length+' thẻ đã nhớ · '+esc(duckLessonCoverageText(u))+'</p>'+button("Học Flashcard riêng bài này","duckStart",'data-pack="'+p.key+'"',"")+'<div class="duck-word-list">'+p.words.map(function(w){return '<article class="duck-word-row" data-chapter-word-id="'+w.id+'"><div><strong class="word-char" lang="zh-CN">'+esc(w.h)+'</strong><span class="word-pinyin">'+esc(w.p)+'</span></div><div><strong>'+esc(w.v)+'</strong>'+(w.pos?'<small class="duck-v8-word-source">'+esc(w.pos)+'</small>':"")+(w.lessonReadingNoteV28?'<p class="hint-text duck-reading-note-v28">'+esc(w.lessonReadingNoteV28)+'</p>':"")+(w.lessonExample?.cn?'<div class="duck-v8-example"><b lang="zh-CN">'+esc(w.lessonExample.cn)+'</b><small>'+esc(w.lessonExample.vi||"")+'</small></div>':"")+'</div>'+button(ic("audio"),"duckLinkedSpeak",'data-book="'+l.id+'" data-id="'+w.id+'"',"secondary sm")+'<span class="study-pill">'+(duckLinkedFlash(p).includes(w.id)?"Đã nhớ":"Chưa nhớ")+'</span></article>';}).join("")+'</div>';}
 if(selected==="read"){body=(l.extra&&u.curated?'<h2>Đọc theo chủ điểm</h2><p class="hint-text">Mẫu tình huống theo '+esc(hskVocabLabel(l.level))+'; các câu luyện từ bên dưới được trình bày riêng, không phải một đoạn hội thoại liên tục.</p>':'<h2>Luyện đọc bổ trợ</h2><p class="hint-text">Các đoạn hội thoại, câu mẫu và bản dịch dưới đây do HSK Duck biên soạn theo chủ đề bài học, không phải bản chép hoặc bản dịch đầy đủ của bài khóa giáo trình. Đọc bài khóa gốc trong tài liệu của bài.</p>')+u.dialogue.map(function(x,i){return (l.extra&&u.curated&&i===u.contextLines.length?'<h3 class="duck-extra-reading-heading">Câu luyện từ vựng trong ngữ cảnh</h3>':l.id==="book-1-3"&&i%3===0?'<h3>'+esc(["1. Hỏi tên","2. Hỏi nghề nghiệp","3. Hỏi quốc tịch"][i/3])+'</h3>':"")+'<div class="duck-linked-line"><b lang="zh-CN">'+esc(x[0])+'</b><p>'+esc(x[1])+'</p>'+button(ic("audio")+" Nghe","duckLinkedAudio",'data-book="'+l.id+'" data-id="'+i+'"',"secondary sm")+'</div>';}).join("")+duckV8QuizHtml(l,"read");}
 if(selected==="grammar"){body=duckRoadmapGrammarHtml(l,u)+duckV8QuizHtml(l,"grammar");}
 if(selected==="listen"){body=duckSharedListening(l);}
 if(selected==="practice"){body='<h2>Luyện tập bổ trợ và vận dụng</h2><p>Hoàn thành các bài trắc nghiệm và thực hành theo chủ điểm. Ghép cặp là hoạt động củng cố thêm.</p>'+duckPracticeCards(p,true)+(duckLessonRoom?.key===l.id&&urlPage()==="flashcards"?duckLessonMatchPanel(p):button("Ghép cặp từ của bài","nav",'data-to="games"',"secondary"))+duckV8QuizHtml(l,"context");}
 if(selected==="test"){body='<h2>Kiểm tra năng lực cuối bài</h2><p class="hint-text">Đạt ít nhất 80% để hoàn thành bài. Ôn tập từ vựng, mẫu câu và đọc hiểu.</p>'+duckV8Summary(l)+duckV8QuizHtml(l,"test");}
 body=duckLessonCoverage(l,u)+body+(selected==="practice"?duckWritingPractice(l):"");
 return body;
}
function duckLessonResumeTarget(l){
 const saved=state.settings.lessonResumeV17?.[l.id],steps=["flash","read","grammar","listen","practice","test"],st=duckLinkedStages(l),i=steps.indexOf(saved);
 // Resume unfinished work. A completed stage remains available for deliberate review,
 // but must not trap the main Continue button on a stage already passed.
 return i>=0&&(!st[i]||st.every(Boolean))?saved:duckResumeStep(l);
}
function duckLessonRememberStage(p,stage){
 if(!p?.bookId||stage==="speed")return;
 const store=state.settings.lessonResumeV17||(state.settings.lessonResumeV17={});store[p.bookId]=stage;save();
}
function duckLinkedBody(l){
 const p=duckLinkedPack(l.id),st=duckLinkedStages(l),n=st.filter(Boolean).length,target=duckLessonResumeTarget(l);
 const desc=["Flashcard và luyện ghi nhớ","Câu mẫu và đọc hiểu",l.level===1&&l.n<=2?"Ngữ âm, giao tiếp và chữ Hán":"Kiến thức trọng tâm và bài tập","Nghe và chép chính tả","Củng cố, ghép cặp và luyện tập","Đạt ít nhất 80%"];
 return '<section class="panel duck-lesson-summary"><div class="duck-summary-top"><div><span class="duck-caption">TIẾN ĐỘ BÀI HỌC</span><h2>'+n+' / 6 phần hoàn thành</h2><p>'+p.words.length+' từ · '+duckMastered(p).length+' đã thuộc</p></div>'+button(n===6?"Ôn lại":n||state.settings.lessonResumeV17?.[l.id]?"Tiếp tục học":"Bắt đầu học","duckLessonStage",'data-book="'+esc(l.id)+'" data-value="'+target+'"',"")+'</div>'+duckMeter(n,6)+'<h3>Nội dung bài học</h3><div class="duck-summary-grid">'+duckLessonStageList(l).slice(0,6).map(([k,label,icon],i)=>'<button type="button" class="duck-summary-item" data-action="duckLessonStage" data-book="'+esc(l.id)+'" data-value="'+k+'"><span class="duck-summary-icon">'+ic(st[i]?"check":icon)+'</span><span><strong>'+(i+1)+'. '+label+'</strong><small>'+desc[i]+'</small><small class="duck-summary-status">'+(st[i]?"Đã hoàn thành":k===target?"Học tiếp":"Chưa hoàn thành")+'</small></span><span aria-hidden="true">›</span></button>').join("")+'</div><div class="duck-summary-extra">'+button("Phản xạ 60 giây","duckLessonStage",'data-book="'+esc(l.id)+'" data-value="speed"',"secondary")+(duckPriorPack(l).length?button("Ôn bài trước","duckPrior",'data-book="'+esc(l.id)+'"',"secondary"):"")+'</div></section>';
}
function duckLinkedStep(id,step){if(!duckLinked(id))return;state.settings.studyScopeV729="lesson";duckRememberBook(duckBook(id));save();go("textbook-lesson?id="+id+"&step="+step);}
function duckLinkedSubmit(l){var u=duckLinked(l.id),form=document.getElementById("duckLinkedTest"),el=document.getElementById("duckLinkedFeedback");if(!u||!form||!el)return;var values=u.questions.map(function(q,i){return form.querySelector('input[name="q'+i+'"]:checked');});if(values.some(function(x){return !x;})){el.textContent="Vui lòng trả lời tất cả câu hỏi.";return;}var score=values.filter(function(x,i){return Number(x.value)===u.questions[i][2];}).length,prior=Number(duckLinkedProgress(l.id).score)||0;if(score>=Math.ceil(u.questions.length*.8)&&prior<Math.ceil(u.questions.length*.8))earn(12,"quizzes");duckLinkedSave(l.id,{score:Math.max(prior,score),lastScore:score,wrongQuestions:values.map((v,i)=>Number(v.value)!==u.questions[i][2]?i:null).filter(i=>i!==null)});render();el=document.getElementById("duckLinkedFeedback");if(el)el.innerHTML='<div class="notice"><b>Điểm: '+score+' / '+u.questions.length+' · '+(score>=Math.ceil(u.questions.length*.8)?"Đạt":"Cần ôn lại")+'</b>'+u.questions.map(function(q,i){return '<p>'+ (i+1)+'. '+(Number(values[i].value)===q[2]?"Đúng":"Sai")+' · Đáp án: '+esc(q[1][q[2]])+'</p>';}).join("")+'</div>';}

var duckBookTasks=["Đọc bài khóa và hiểu nội dung","Ghi chú từ mới, pinyin và ngữ pháp","Làm bài tập củng cố theo tài liệu","Tự kiểm tra và ôn lại nội dung"];
function duckBooks(level){return DUCK_TEXTBOOKS.filter(function(l){return l.level===hskVocabLevel(level);});}
function duckBook(id){return duckExtraBooks.get(id)||DUCK_TEXTBOOKS.find(function(l){return l.id===id;});}
function duckBookChecks(id){var store=state.settings.textbookStudy,checks=store&&store[id];return Array.isArray(checks)?checks.filter(function(n,i,a){return Number.isInteger(n)&&n>=0&&n<4&&a.indexOf(n)===i;}):[];}
function duckBookDone(l){return !!duckLinked(l.id)&&duckLinkedStages(l).every(Boolean);}
function duckBookSelfDone(l){return duckBookChecks(l.id).length===duckBookTasks.length;}
function duckBookLink(id,label){return "";}
function duckBookOpen(l){if(!l)return;state.settings.studyScopeV729="lesson";state.settings.supplementExplicitV808=false;duckRememberBook(l);duckSession=null;duckPractice=null;courseFlashIds=null;state.level=hskUILevel(l.level);vocabLevel=hskVocabLevel(state.level);save();go("textbook-lesson?id="+l.id);}
/* V7.30: compact curriculum dashboard and focused chapter workspace. */
function duckSourceLabel(u){return !u?"Chưa có bài tương tác":u.id==="book-5-18"?"Luyện tập bổ trợ":window.HSK_CURRICULUM_V26?.lessons[u.id]?"Trọng điểm theo giáo trình":"Luyện tập bổ trợ";}
function duckSourceNote(u){return u?.id==="book-5-18"?"Kiến thức bổ trợ tự biên soạn, chưa đối chiếu trang gốc.":window.HSK_CURRICULUM_V26?.lessons[u?.id]?"Phần kiến thức bám mục lục giáo trình; ví dụ và bài tập được biên soạn riêng.":"Củng cố theo chủ điểm; nội dung tương tác chưa được đối chiếu đầy đủ với sách.";}
function duckBookReference(l){return (duckLinkedPack(l.id)?.words.length||0)+" từ";}
function duckBookSourceLink(l,label){return "";}
function roadmapPage(){
 if(new URLSearchParams(location.hash.split("?")[1]||"").get("mode")==="practice")return duckOriginalRoadmapPage();
 var level=hskVocabLevel(state.level||1),items=duckBooks(state.level),done=items.filter(duckBookDone).length,active=duckActiveBook()||items[0],verified=items.filter(l=>l.titleVerified).length;
 var tabs=[1,2,3,4,5,6,79].map(n=>'<button class="duck-v730-level '+(n===level?"is-active":"")+'" data-action="level" data-id="'+(n===79?7:n)+'" aria-pressed="'+(n===level)+'">'+hskVocabLabel(n)+'</button>').join("");
 var bands=[...new Set(items.map(x=>level===79?x.unit:x.volume))],additional=duckExtras(level),totalLessons=items.length+additional.length;done+=additional.filter(duckExtraDone).length;
 return '<div class="duck-v730-roadmap">'+head("Lộ trình học tập","Phát triển từ vựng và kỹ năng tiếng Trung theo từng bài học.")
 +'<nav class="duck-v730-levels" aria-label="Chọn cấp độ">'+tabs+'</nav><section class="panel duck-v730-overview"><div class="duck-v730-intro"><span class="duck-caption">BÀI HỌC HIỆN TẠI</span><h2>'+hskVocabLabel(level)+' <span>· HSK Duck</span></h2><p>'+done+' / '+totalLessons+' bài học hoàn thành</p>'+duckMeter(done,totalLessons)+'<small>'+totalLessons+' bài · 6 kỹ năng học tập</small></div><div class="duck-v730-resume"><span class="duck-caption">TIẾP TỤC HỌC</span><h3 lang="zh-CN">'+esc(active?.title||"Chọn bài")+'</h3><p>'+esc(active?.titleVI||"")+'</p>'+button("Mở bài đang học","duckResume",'data-book="'+esc(active?.id||"")+'"',"")+'</div></section>'

 +bands.map(v=>{var rows=items.filter(x=>(level===79?x.unit:x.volume)===v),first=rows[0],prevUnit=null;return '<section class="duck-v730-band"><div class="duck-book-band"><div><span class="duck-caption">'+(level===79?"ĐƠN NGUYÊN "+v:"CHƯƠNG TRÌNH "+hskVocabLabel(level))+'</span><h2 class="duck-section-title">'+(level===79?esc(first.unitCN+" · "+first.unitTitle):level>=4?"Tập "+v:"Danh sách bài học")+'</h2><p class="hint-text">'+(rows.length+(v===bands[bands.length-1]?additional.length:0))+' bài</p></div></div><div class="duck-v730-lesson-list">'+rows.map(l=>{var checks=duckLinkedStages(l),current=active?.id===l.id,complete=duckBookDone(l),heading="";if(level!==79&&l.unit&&prevUnit!==l.unit){prevUnit=l.unit;heading='<h3 class="duck-section-title">Chủ đề '+l.unit+' · '+esc(l.unitCN||"")+' · '+esc(l.unitTitle||"")+'</h3>';}return heading+'<article class="panel duck-v730-lesson-row '+(current?"is-current":"")+'" data-roadmap-pack="'+l.id+'" data-word-count="'+(duckLinkedPack(l.id)?.words.length||0)+'"><div class="duck-v730-number">'+(complete?ic("check"):String(l.n).padStart(2,"0"))+'</div><div class="duck-v730-lesson-info"><div class="duck-v730-lesson-meta"><span>BÀI '+l.n+'</span><span>'+esc(duckBookReference(l))+'</span></div><h3 lang="zh-CN">'+esc(l.title)+'</h3><p>'+esc(l.titleVI||"")+'</p></div><div class="duck-v730-row-progress"><div class="duck-v730-segments" style="grid-template-columns:repeat(6,minmax(0,1fr))" aria-label="'+checks.filter(Boolean).length+' trên 6 phần">'+Array.from({length:6},(_,i)=>'<i class="'+(checks[i]?"done":"")+'"></i>').join("")+'</div><small>'+(complete?"Hoàn thành":checks.filter(Boolean).length+"/6 phần")+'</small></div>'+button(complete?"Ôn lại":current||checks.some(Boolean)?"Học tiếp":"Mở bài","duckResume",'data-book="'+l.id+'"',current?"sm":"secondary sm")+'</article>';}).join("")+(v===bands[bands.length-1]?additional.map(duckExtraLessonRow).join(""):"")+'</div></section>';}).join("")
 +'</div>';
}
function duckExtraDone(p){return duckBookDone(duckBook(p.key));}
function duckExtraLessonNumber(p){return duckBook(p.key)?.n||0;}
function duckUnifiedLessonNav(p){if(!p)return "";var list=duckCatalogPacks().filter(x=>x.level===p.level),i=list.findIndex(x=>x.key===p.key),prev=list[i-1],next=list[i+1];var link=(x,label,style)=>x.bookId?button(label,"duckBookOpen",'data-book="'+x.bookId+'"',style):button(label,"duckOpen",'data-pack="'+x.key+'"',style);return '<div class="duck-v730-chapter-nav">'+(prev?link(prev,"← Bài trước","secondary sm"):button("← Lộ trình","nav",'data-to="roadmap"',"secondary sm"))+(next?link(next,"Bài tiếp theo →","sm"):button("Về lộ trình","nav",'data-to="roadmap"',"sm"))+'</div>';}
function duckExtraLessonRow(p){
 var l=duckBook(p.key),checks=duckLinkedStages(l),n=checks.filter(Boolean).length,complete=checks.every(Boolean);
 return '<article class="panel duck-v730-lesson-row" data-roadmap-pack="'+esc(p.key)+'" data-word-count="'+p.words.length+'"><div class="duck-v730-number">'+(complete?ic("check"):String(l.n).padStart(2,"0"))+'</div><div class="duck-v730-lesson-info"><div class="duck-v730-lesson-meta"><span>BÀI '+l.n+'</span><span>'+p.words.length+' từ</span></div><h3 lang="zh-CN">'+esc(l.title)+'</h3><p>'+esc(l.titleVI)+'</p></div><div class="duck-v730-row-progress"><div class="duck-v730-segments" style="grid-template-columns:repeat(6,minmax(0,1fr))" aria-label="'+n+' trên 6 phần">'+checks.map(x=>'<i class="'+(x?"done":"")+'"></i>').join("")+'</div><small>'+(complete?"Hoàn thành":n+"/6 phần")+'</small></div>'+button(complete?"Ôn lại":n?"Học tiếp":"Mở bài","duckResume",'data-book="'+l.id+'"',"secondary sm")+'</article>';
}
function duckTextbookPage(){
 var q=new URLSearchParams(location.hash.split("?")[1]||""),l=duckBook(q.get("id"));
 if(!l)return head("Bài học","Không tìm thấy bài.")+button("Về lộ trình","nav",'data-to="roadmap"',"secondary");
 duckRememberBook(l);var list=duckStudyBooks(l.level===79?7:l.level),idx=list.findIndex(x=>x.id===l.id),prev=list[idx-1],next=list[idx+1],checks=duckBookChecks(l.id),u=duckLinked(l.id),practice=q.get("mode")==="practice"&&!!u;
 state.settings.studyScopeV729="lesson";state.settings.supplementExplicitV808=false;save();
 var nav=duckUnifiedLessonNav(duckLinkedPack(l.id));
 return '<div class="duck-v730-chapter"><div class="duck-v730-breadcrumb">'+button("← Lộ trình","nav",'data-to="roadmap"',"secondary sm")+'<span>'+hskVocabLabel(l.level)+' / Bài '+l.n+' / '+list.length+'</span></div><section class="panel duck-v730-chapter-head"><div><span class="duck-caption">'+"BÀI HỌC"+'</span><h1 lang="zh-CN">'+esc(l.title)+'</h1><p>'+esc(l.titleVI||"")+'</p><p>'+esc(duckBookReference(l))+'</p></div></section>'
 +(u?(duckExtraLoading(l)||duckLinkedBody(l)):'<section class="panel duck-book-detail"><h2>Bài đang thiếu dữ liệu tương tác</h2><p>Chưa có nội dung đủ căn cứ để hiển thị.</p></section>')
 +nav+'</div>';
}

function duckOriginalRoadmapPage(){
 var current=hskUILevel(state.level),items=STUDY_LESSONS.filter(function(l){return hskSameLevel(l.level,current);}),
     done=items.filter(function(l){return (state.courseDone||[]).includes(l.id);}).length;
 return head("Luyện tập theo chủ đề","Củng cố kiến thức với các bài luyện theo chủ điểm.")+button("← Lộ trình học tập","nav",'data-to="roadmap"',"secondary sm")
 +'<div class="duck-track-grid">'+[[1,2,"Nền tảng","Làm quen chữ Hán và mẫu câu cơ bản."],[3,4,"Giao tiếp","Mở rộng vốn từ và đọc hiểu."],[5,6,"Chuyên sâu","Phát triển kỹ năng đọc hiểu và diễn đạt."],[7,9,"Nâng cao","Luyện tập chung HSK 7–9."]].map(function(g){var selected=current>=g[0]&&current<=g[1],count=STUDY_LESSONS.filter(function(l){return l.level>=g[0]&&l.level<=g[1];}).length;return '<button class="panel duck-track '+(selected?"is-current":"")+'" data-action="level" data-id="'+(selected?current:g[0])+'" aria-pressed="'+selected+'"><span class="duck-track-symbol">'+ic(g[0]===1?"book":g[0]===3?"layers":"target")+'</span><span class="study-pill">HSK '+g[0]+'–'+g[1]+'</span><strong>'+g[2]+'</strong><small>'+g[3]+'</small><span class="duck-track-count">'+count+' bài học '+ic("chevron")+'</span></button>';}).join("")+'</div><section class="panel panel-pad duck-roadmap-level"><h2>Chọn cấp HSK</h2>'
 +studyLevelsBar()
 +'<p class="small-note">Chọn chủ đề phù hợp với cấp độ và mục tiêu học tập.</p>'
 +'</section>'
 +'<section class="study-level-summary"><div><span>'+hskVocabLabel(current)+'</span><h2>'
 +(current>=7?'Lộ trình nâng cao · ':'Lộ trình chủ đề · ')+hskVocabLabel(current)
 +'</h2><p>Đã hoàn thành '+done+' / '+items.length+' bài học</p></div>'
 +'<div class="bar"><span style="width:'+pct(done,items.length)+'%"></span></div></section>'
 +'<div class="study-roadmap-grid">'+items.map(function(l,i){
   var completed=(state.courseDone||[]).includes(l.id),free=!!l.free,locked=billingGate()&&!free;
   return '<article class="panel study-step duck-roadmap-row"><div class="study-step-top"><span class="duck-step-index">'+String(i+1).padStart(2,"0")+'</span><span class="study-pill">Bài '+(i+1)+'</span>'
   +'<span class="study-pill '+(completed?'completed':'')+'">'
   +(completed?'✓ Hoàn thành':!locked?'Học miễn phí':'🔒 Pro')+'</span></div>'
   +'<div class="duck-roadmap-content"><h3>'+esc(l.title)+'</h3><p>'+esc(l.topic)+' · '+esc(l.grammar)+'</p>'
   +'<div class="study-step-meta">'+l.vocab.length+' từ vựng · '+l.dialogue.length+' mẫu câu · '+(l.quiz?l.quiz.length:1)+' câu luyện tập</div></div>'
   +button(locked?'Nâng cấp để học':completed?'Ôn lại bài':'Bắt đầu học',
      "studyOpen",'data-id="'+l.globalIndex+'"',locked?"secondary full":"full")
   +'</article>';
 }).join("")+'</div>'
 +'<div class="notice">Luyện từ vựng, mẫu câu và vận dụng trong ngữ cảnh.</div>';
}
/* Discovery library, independent of the original vocabulary IDs. */
var duckCatalogMode="chapter",duckFolder=0,duckQuery="",duckSavedOnly=false,duckPage=0,duckActivePack=null,duckSession=null,duckPractice=null;
var duckLessonRoom=null;
var duckPacks=(function(){
 var groups=new Map();HSK_IMPORTED_WORDS.forEach(function(w){
 var n=Math.floor((w.n-1)/20)+1,k=w.level+"-"+n;
 if(!groups.has(k))groups.set(k,{key:k,level:w.level,number:n,words:[]});
 groups.get(k).words.push(w);});
 return Array.from(groups.values()).sort(function(a,b){return a.level-b.level||a.number-b.number;});
})();
function duckPack(key){return key==="review-v729"?duckDuePack:duckLinkedPack(key)||duckPacks.find(function(p){return p.key===key;});}
function duckChapterPacks(){return DUCK_TEXTBOOKS.map(l=>duckLinkedPack(l.id)).filter(p=>p&&p.words.length);}
function duckCatalogPacks(){return [1,2,3,4,5,6,79].flatMap(level=>duckStudyBooks(level===79?7:level).map(l=>duckLinkedPack(l.id)));}
function duckPackMatches(p,q){return hskSearchNormalize(duckTitle(p)).includes(q)||p.words.some(w=>(w.searchIndex||hskSearchNormalize(w.h+" "+w.p+" "+w.v)).includes(q));}
function duckTitle(p){if(p.extra)return hskVocabLabel(p.level)+" · Bài "+duckExtraLessonNumber(p)+" · "+p.title;if(p.reviewOnly)return hskVocabLabel(p.level)+" · Ôn tích lũy";return hskVocabLabel(p.level)+(p.bookId?" · Bài "+p.number+" · "+duckBook(p.bookId).title:" · Bộ "+String(p.number).padStart(2,"0"));}
function duckSaved(){return Array.isArray(state.settings.savedPacks)?state.settings.savedPacks:[];}
function duckKnown(p){return p.bookId?duckLinkedFlash(p).length:p.words.filter(duckKnownWord).length;}
function duckMeter(n,total){return '<div class="duck-meter" role="progressbar" aria-label="Tiến độ" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct(n,total)+'"><i style="width:'+pct(n,total)+'%"></i></div>';}
function duckPackCard(p){
 var saved=duckSaved().includes(p.key),n=duckKnown(p);
 return '<article class="panel duck-pack-card" data-catalog-pack="'+esc(p.key)+'" data-word-count="'+p.words.length+'"><div class="duck-pack-top"><span class="study-pill">'+hskVocabLabel(p.level)+'</span><button class="icon-btn" data-action="duckSave" data-pack="'+p.key+'" aria-label="'+(saved?"Bỏ lưu bộ từ":"Lưu bộ từ")+'" aria-pressed="'+saved+'">'+ic(saved?"check":"star")+'</button></div><h3>'+esc(duckTitle(p))+'</h3><p>Từ vựng trọng tâm và thực hành</p><div class="duck-pack-preview">'+p.words.slice(0,4).map(function(w){return '<span lang="zh-CN">'+esc(w.h)+'</span>';}).join("")+'</div><div class="duck-pack-meta"><span>'+p.words.length+' từ</span><span>'+n+'/'+p.words.length+' đã học</span></div>'+duckMeter(n,p.words.length)+'<div class="duck-pack-actions">'+button("Chi tiết","duckOpen",'data-pack="'+p.key+'"',"secondary")+button(n?"Học tiếp":"Học ngay","duckStart",'data-pack="'+p.key+'"',"")+'</div></article>';
}
function duckFolderCard(level){
 var packs=duckCatalogPacks().filter(function(p){return p.level===level;}),total=packs.reduce(function(n,p){return n+p.words.length;},0),done=packs.reduce(function(n,p){return n+duckKnown(p);},0),first=packs.find(function(p){return duckKnown(p)<p.words.length;})||packs[0];
 return '<article class="panel duck-pack-card"><div class="duck-pack-top"><span class="study-pill">Thư mục</span><span class="study-pill">'+hskVocabLabel(level)+'</span></div><div class="duck-folder-symbol">'+ic("book")+'</div><h3>'+hskVocabLabel(level)+' · Từ vựng '+(level===79?"nâng cao":level<=2?"nền tảng":"theo cấp độ")+'</h3><p>'+ ("Học theo thứ tự bài trong lộ trình, cùng bộ từ và tiến độ.")+'</p><div class="duck-pack-meta"><span>'+packs.length+' bộ · '+total.toLocaleString("vi-VN")+' từ</span><span>'+pct(done,total)+'%</span></div>'+duckMeter(done,total)+'<div class="duck-pack-actions">'+button("Chi tiết","duckFolder",'data-id="'+level+'"',"secondary")+button("Học ngay","duckStart",'data-pack="'+first.key+'"',"")+'</div></article>';
}
function duckDiscover(){
 var packs=duckCatalogPacks();return head("Khám phá bộ từ","Chọn cấp HSK và học theo đúng thứ tự bài trong lộ trình.")
 +'<section class="duck-discover-summary"><div class="duck-library-stats"><div><strong>'+packs.length+'</strong><small>Bộ từ</small></div><div><strong>7</strong><small>Thư mục</small></div><div><strong>'+packs.reduce((n,p)=>n+p.words.length,0).toLocaleString("vi-VN")+'</strong><small>Lượt từ theo bộ</small></div></div><div class="duck-pack-actions">'+button("Thư viện của tôi","duckLibrary","","secondary")+button("Tra cứu từ","nav",'data-to="vocab"',"secondary")+'</div></section>'
 +'<div class="duck-discover-tools"><div class="search-wrap">'+ic("search")+'<input type="search" id="duckQuery" class="field" placeholder="Tìm bộ từ, chữ Hán, pinyin..." aria-label="Tìm bộ từ" value="'+esc(duckQuery)+'"></div><select id="duckLevel" class="field" aria-label="Cấp HSK"><option value="0">Tất cả cấp HSK</option>'+[1,2,3,4,5,6,79].map(function(n){return '<option value="'+n+'" '+(duckFolder===n?"selected":"")+'>'+hskVocabLabel(n)+'</option>';}).join("")+'</select></div><div class="duck-segments">'+button("Tất cả bài học","duckAll","",duckSavedOnly?"secondary":"")+button("Đã lưu ("+duckSaved().length+")","duckLibrary","",duckSavedOnly?"":"secondary")+'</div><div id="duckResults"></div>';
}
function duckResults(){
 var el=document.getElementById("duckResults");if(!el)return;var q=hskSearchNormalize(duckQuery);
 if(!q&&!duckFolder&&!duckSavedOnly){el.innerHTML='<h2 class="duck-section-title">Thư mục theo cấp độ</h2><div class="duck-pack-grid">'+[1,2,3,4,5,6,79].map(duckFolderCard).join("")+'</div>';return;}
 var rows=(duckSavedOnly?duckSaved().map(duckPack).filter(Boolean):duckCatalogPacks()).filter(p=>(!duckFolder||p.level===duckFolder)&&(!q||duckPackMatches(p,q)));
 var pages=Math.max(1,Math.ceil(rows.length/18));duckPage=Math.max(0,Math.min(duckPage,pages-1));
 el.innerHTML='<h2 class="duck-section-title">'+(duckSavedOnly?"Thư viện của tôi":duckFolder?hskVocabLabel(duckFolder):"Kết quả tìm kiếm")+' · '+rows.length+' bộ</h2><div class="duck-pack-grid">'+rows.slice(duckPage*18,(duckPage+1)*18).map(duckPackCard).join("")+'</div>'+(rows.length?"":'<div class="empty">Chưa có bộ từ phù hợp.</div>')+(pages>1?'<div class="hsk-vocab-pages">'+button("← Trước","duckPage",'data-id="'+Math.max(0,duckPage-1)+'" '+(!duckPage?"disabled":""),"secondary sm")+'<span>Trang '+(duckPage+1)+' / '+pages+'</span>'+button("Tiếp →","duckPage",'data-id="'+Math.min(pages-1,duckPage+1)+'" '+(duckPage===pages-1?"disabled":""),"secondary sm")+'</div>':"");
}
function duckOpen(p){if(!p)return;if(p.reviewOnly){duckSession=null;if(p.returnBook)duckBookOpen(duckBook(p.returnBook));else go("vocab");return;}if(p.bookId){duckSession=null;duckPractice=null;duckLinkedStep(p.bookId,"flash");return;}duckActivePack=p.key;duckSession=null;go("word-set?pack="+p.key);}
function duckPracticeModes(){return [["quiz","Trắc nghiệm","clipboard"],["listen","Nghe chọn nghĩa","headphones"],["type","Gõ chữ Hán","pen"]];}
function duckFlashPassed(p){if(!p)return [];if(p.bookId)return duckLinkedFlash(p);const saved=state.settings.flashPassedV9?.[p.key]||[];return p.words.filter(w=>saved.includes(w.id)||duckKnownWord(w)).map(w=>w.id);}
function duckMastered(p){if(!p)return [];const f=new Set(duckFlashPassed(p)),m=duckPracticeModes().map(x=>new Set(duckPracticeIds(p,x[0])));return p.words.filter(w=>f.has(w.id)&&m.filter(x=>x.has(w.id)).length>=2).map(w=>w.id);}
function duckVocabReady(p){return !!p?.words.length&&(duckMastered(p).length===p.words.length||p.words.every(duckKnownWord));}
function duckConfirmWord(p,id){const w=duckPackWord(p,id);if(w&&duckMastered(p).includes(id)&&!duckKnownWord(w))duckScheduleWord(id,true);}
function duckRecordFlash(p,id){if(p.bookId){const seen=duckLinkedFlash(p);if(!seen.includes(id)){duckLinkedSave(p.bookId,{flash:seen.concat(id)});earn(5);}}else{const store=state.settings.flashPassedV9||(state.settings.flashPassedV9={}),a=store[p.key]||[];if(!a.includes(id)){store[p.key]=a.concat(id);earn(5);}}duckConfirmWord(p,id);save();}
function duckStudyPath(p){if(!p||p.reviewOnly)return "";const modes=[["flash","Flashcard","cards",duckFlashPassed(p)],...duckPracticeModes().map(m=>[...m,duckPracticeIds(p,m[0])])],n=duckMastered(p).length;return '<section class="panel duck-mastery-path"><div class="duck-mastery-title"><div><span class="duck-caption">GHI NHỚ CHỦ ĐỘNG</span><h3>Tiến độ thuộc từ</h3><p>Nhớ qua Flashcard và trả lời đúng ở ít nhất 2 trong 3 bài luyện.</p></div><strong>'+n+' / '+p.words.length+'</strong></div>'+duckMeter(n,p.words.length)+'<div class="duck-mastery-modes">'+modes.map(([k,label,icon,ids])=>'<button class="duck-mastery-mode" data-action="'+(k==="flash"?"duckStart":"duckPractice")+'" data-pack="'+esc(p.key)+'" data-mode="'+k+'"><span>'+ic(icon)+'</span><strong>'+label+'</strong><small>'+ids.filter(id=>p.words.some(w=>w.id===id)).length+'/'+p.words.length+' từ</small>'+duckMeter(ids.filter(id=>p.words.some(w=>w.id===id)).length,p.words.length)+'</button>').join("")+'</div></section>';}
function duckSessionTools(p,active){if(!p||p.reviewOnly)return "";return '<nav class="duck-focus-modes" aria-label="Chế độ học">'+[["flash","Flashcard","cards"],...duckPracticeModes()].map(([k,label,icon])=>button(ic(icon)+'<span>'+label+'</span>',k==="flash"?"duckStart":"duckPractice",'data-pack="'+esc(p.key)+'" data-mode="'+k+'" aria-pressed="'+(active===k)+'"',active===k?"is-current":"secondary")).join("")+'</nav>';}

function duckPracticeIds(p,mode){
 var data=state.settings.packPractice||{},a=data[p.key]&&data[p.key][mode];return Array.isArray(a)?a:[];
}
function duckPracticeCards(p,excludeListen){
 return '<h2 class="duck-section-title">Luyện thêm theo bộ</h2><div class="duck-mode-grid">'+duckPracticeModes().filter(m=>!excludeListen||m[0]!=="listen").map(function(m){var n=duckPracticeIds(p,m[0]).length;return '<article class="panel duck-mode-card"><span class="stat-icon">'+ic(m[2])+'</span><h3>'+m[1]+'</h3><small>'+n+'/'+p.words.length+' từ trả lời đúng</small>'+duckMeter(n,p.words.length)+button(n===p.words.length?"Ôn lại":n?"Học tiếp":"Bắt đầu","duckPractice",'data-pack="'+p.key+'" data-mode="'+m[0]+'"',"secondary")+'</article>';}).join("")+'</div>';
}
function duckPracticeStart(p,mode){
 if(!p||!duckPracticeModes().some(function(m){return m[0]===mode;}))return;
 if(p.bookId){duckLessonOpen(p,mode);return;}duckStopHands();if(p.bookId)duckRememberBook(duckBook(p.bookId));
 var seen=duckPracticeIds(p,mode),ids=p.words.map(function(w){return w.id;}),pending=ids.filter(function(id){return !seen.includes(id);});
 duckPractice={key:p.key,mode:mode,queue:pending.length?pending:ids,total:pending.length||ids.length,done:0,feedback:null};
 duckSession=null;go("pack-practice");
}
function duckPracticePage(){
 var d=duckPractice,p=d&&duckPack(d.key);
 if(!p)return head("Luyện bộ từ","Chọn bộ từ để bắt đầu.")+button("Khám phá","nav",'data-to="discover"',"");
 var label=duckPracticeModes().find(function(m){return m[0]===d.mode;})[1],w=duckPackWord(p,d.queue[0]);
 var back=p.bookId?button("← Về bài học","duckLinkedStep",'data-book="'+p.bookId+'" data-value="practice"',"secondary sm"):button("← Về bộ từ","duckOpen",'data-pack="'+p.key+'"',"secondary sm");
 if(!w){const next=duckPracticeModes().find(m=>m[0]!==d.mode&&p.words.some(w=>!duckPracticeIds(p,m[0]).includes(w.id)));return head("Hoàn thành "+label,duckTitle(p))+'<section class="panel duck-session-finish"><h2>'+d.done+' từ trả lời đúng</h2>'+(!duckVocabReady(p)&&next?button("Học tiếp · "+next[1],"duckPractice",'data-pack="'+esc(p.key)+'" data-mode="'+next[0]+'"',""):p.bookId?button("Tiếp tục bài học","duckResume",'data-book="'+p.bookId+'"',""):"")+back+'</section>'+duckStudyPath(p);}
 var unique=new Set([w.v]),hanzi=new Set([w.h]),choices=[w];var distractors=p.words.concat(duckAllWords().filter(x=>x.level===p.level&&!x.flagged).slice(w.id%50,w.id%50+40));distractors.forEach(function(x){if(choices.length<4&&!unique.has(x.v)&&!hanzi.has(x.h)){unique.add(x.v);hanzi.add(x.h);choices.push(x);}});choices.sort(function(a,b){return (a.id*37+w.id*13)%101-(b.id*37+w.id*13)%101;});
 return '<div class="duck-practice-workspace">'+head(label,duckTitle(p))+back+duckSessionTools(p,d.mode)+'<section class="panel duck-practice-card">'+duckMeter(d.done,d.total)+'<p class="hint-text">Đã đúng '+d.done+' / '+d.total+'</p>'
 +(d.mode==="listen"?button(ic("audio")+" Nghe từ","speak",'data-id="'+w.id+'"',"secondary"):'<div class="duck-practice-prompt">'+esc(w.v)+'</div>')
 +(d.mode!=="type"?'<div class="duck-practice-options">'+choices.map(function(x){return button(esc(d.mode==="quiz"?x.h:x.v),"duckAnswer",'data-id="'+x.id+'" '+(d.feedback?"disabled":""),"secondary"+(d.feedback&&x.id===w.id?" duck-practice-correct":d.feedback&&d.feedback.selected===x.id?" duck-practice-wrong":""));}).join("")+'</div>':'<input id="duckPracticeInput" class="field" autocomplete="off" aria-label="Nhập chữ Hán" placeholder="Nhập chữ Hán" '+(d.feedback?"disabled":"")+'>'+button("Kiểm tra","duckAnswer",d.feedback?"disabled":"",""))
 +(d.feedback?'<div class="notice"><b>'+(d.feedback.ok?"Chính xác!":"Chưa đúng.")+'</b> Đáp án: '+esc(w.h)+' · '+esc(w.p)+' · '+esc(w.v)+'</div>'+button("Tiếp theo","duckPracticeNext","",""):"")+'</section></div>';
}
function duckPracticeAnswer(id){
 var d=duckPractice,w=d&&duckPackWord(duckPack(d.key),d.queue[0]);if(!w||d.feedback)return;
 var input=document.getElementById("duckPracticeInput");if(d.mode==="type"&&(!input||!input.value.trim())){if(input)input.focus();return;}
 var target=w.h.replace(/[\s0-9]/g,"").replace(/（[^）]*）/g,"").replace(/…/g,"");
 var full=w.h.replace(/[\s0-9（）…]/g,"");
 var answer=input?input.value.trim().replace(/\s/g,""):"";
 var ok=d.mode!=="type"?id===w.id:answer===target||answer===full;
 d.typed=input?input.value:"";d.feedback={ok:ok,selected:id};
 if(ok){if(duckLessonRoom?.key===d.key&&duckSession)duckSession.history=[];var store=state.settings.packPractice||(state.settings.packPractice={}),row=store[d.key]||(store[d.key]={}),ids=Array.isArray(row[d.mode])?row[d.mode]:[];if(!ids.includes(w.id)){row[d.mode]=ids.concat(w.id);earn(2);}duckConfirmWord(duckPack(d.key),w.id);d.done++;save();}
 render();
}

function duckTextbookPageForPack(p){history.replaceState(history.state,"",location.pathname+location.search+"#textbook-lesson?id="+p.key+"&step=flash");return duckTextbookPage();}
function duckDetail(){
 var p=duckPack(new URLSearchParams(location.hash.split("?")[1]||"").get("pack"));if(p?.extra)return duckTextbookPageForPack(p);if(!p)return head("Bộ từ","Chọn bộ từ trong Khám phá.")+button("Khám phá","nav",'data-to="discover"',"");
 var n=duckKnown(p);
 return head(duckTitle(p),"Ôn tập từ vựng, luyện phản xạ và theo dõi tiến độ.")+button(p.extra?"← Lộ trình":"← Khám phá","nav",'data-to="'+(p.extra?"roadmap":"discover")+'"',"secondary sm")+'<section class="panel duck-library-head"><div><h2>'+p.words.length+' từ vựng</h2><p>'+n+' từ đã học</p>'+duckMeter(n,p.words.length)+'</div><div class="duck-pack-actions">'+button(duckSaved().includes(p.key)?"Bỏ lưu":"Lưu bộ từ","duckSave",'data-pack="'+p.key+'"',"secondary")+button("Học Flashcard","duckStart",'data-pack="'+p.key+'"',"")+'</div></section>'+duckStudyPath(p)+'<h2 class="duck-section-title">Danh sách từ</h2><div class="panel duck-word-list">'+p.words.map(function(w){return '<article class="duck-word-row"><div class="duck-reading"><strong class="word-char" lang="zh-CN">'+esc(w.h)+'</strong><span class="word-pinyin">'+esc(w.p)+'</span></div><div><strong>'+esc(w.v)+'</strong><small>'+esc(w.kind||"")+'</small></div><button class="icon-btn" data-action="speak" data-id="'+w.id+'" aria-label="Nghe '+esc(w.h)+'">'+ic("audio")+'</button><span class="study-pill">'+(duckKnownWord(w)?"Đã học":"Chưa học")+'</span></article>';}).join("")+'</div>'+(p.extra?duckUnifiedLessonNav(p):"");
}
function duckStart(p,initialMode="flash",origin=""){
 if(!p)return;duckStopHands();if(p.bookId){state.settings.studyScopeV729="lesson";state.settings.supplementExplicitV808=false;}else if(!p.reviewOnly){state.settings.studyScopeV729="library";state.settings.supplementExplicitV808=false;}if(p.bookId)duckRememberBook(duckBook(p.bookId));if(!p.reviewOnly&&!duckSaved().includes(p.key)){state.settings.savedPacks=duckSaved().concat(p.key);save();}
 var ids=p.words.map(function(w){return w.id;}),pending=p.reviewOnly?ids:p.words.filter(w=>!duckFlashPassed(p).includes(w.id)).map(w=>w.id);
 var selected=p.reviewOnly?ids:duckSessionIds(p,ids,pending);duckSession={key:p.key,queue:selected,total:selected.length,done:0,again:0,history:[]};duckActivePack=p.key;courseFlashIds=null;state.level=p.level===79?7:p.level;flashIndex=0;flipped=false;if(p.bookId){duckLessonEnsure(p);if(initialMode.startsWith("stage:")){duckLessonRoom.stage=initialMode.slice(6);duckPractice=duckLessonRoom.stage==="speed"?(duckLessonRoom.practices.speed||(duckLessonRoom.practices.speed=duckLessonPractice(p,"speed"))):null;}else duckLessonActivate(p,initialMode);duckLessonRememberStage(p,duckLessonRoom.stage);}else duckLessonRoom=null;save();go(origin==="grammar"&&p.bookId?duckGrammarRoute(p,duckLessonRoom.stage):"flashcards?pack="+encodeURIComponent(p.key));
}
function duckFinish(){const d=duckSession,p=duckPack(d.key);if(!p)return head("Kết thúc buổi học","");if(duckFlashHands)duckStopHands();const next=duckPracticeModes().find(m=>p.words.some(w=>!duckPracticeIds(p,m[0]).includes(w.id)));return head(d.total?"Hoàn thành lượt Flashcard":"Không có từ phù hợp",duckTitle(p))+'<section class="panel duck-session-finish"><h2>'+d.done+' / '+d.total+' thẻ đã nhớ</h2><p>'+d.again+' lượt cần học lại trong buổi.</p>'+(!d.total?button("Đổi thiết lập","duckFlashSetup","",""):!p.reviewOnly&&duckFlashPassed(p).length<p.words.length?button("Học thêm từ","duckStart",'data-pack="'+esc(p.key)+'"',""):!p.reviewOnly&&!duckVocabReady(p)&&next?button("Học tiếp · "+next[1],"duckPractice",'data-pack="'+esc(p.key)+'" data-mode="'+next[0]+'"',""):p.bookId?button("Tiếp tục bài học","duckResume",'data-book="'+esc(p.bookId)+'"',""):"")+' '+button("Quay lại","duckOpen",'data-pack="'+esc(p.key)+'"',"secondary")+'</section>'+duckStudyPath(p);}

var duckWordStatus="all";
function duckReviewSummary(){
 var current=day(),now=Date.now(),level=hskVocabLevel(state.level||1),rows=duckAllWords().filter(w=>w.level===level&&duckKnownWord(w)&&duckReviewFor(w)).map(w=>({id:w.id,review:duckReviewFor(w)}));
 var due=rows.filter(function(w){return Number(w.review.next)<=now;}).length;
 var counts=Array.from({length:7},function(_,i){var d=new Date(now+i*86400000),key=d.toLocaleDateString("sv-SE",{timeZone:"Asia/Ho_Chi_Minh"});return {label:i===0?"Hôm nay":d.toLocaleDateString("vi-VN",{weekday:"short",timeZone:"Asia/Ho_Chi_Minh"}),n:i===0?due:rows.filter(function(w){return new Date(Number(w.review.next)).toLocaleDateString("sv-SE",{timeZone:"Asia/Ho_Chi_Minh"})===key;}).length};});
 var max=Math.max(1,...counts.map(function(x){return x.n;}));
 return '<section class="panel duck-review-panel"><div class="duck-review-copy"><div class="duck-caption">Ôn tập ngắt quãng · '+hskVocabLabel(level)+'</div><h2>'+due+' từ cần ôn hôm nay</h2><p>'+(due?"Ôn lại những từ đã đến hạn trong lịch học của bạn.":"Chưa có từ đến hạn. Hãy học một bộ từ mới để bắt đầu lịch ôn.")+'</p>'+button(due?"Ôn từ đến hạn":"Khám phá bộ từ",due?"duckDue":"nav",'data-to="discover"',"sm")+'</div><div class="duck-review-chart" aria-label="Lịch ôn 7 ngày">'+counts.map(function(x){return '<div><strong>'+x.n+'</strong><span class="duck-review-track"><i style="height:'+Math.max(3,Math.round(x.n/max*100))+'%"></i></span><small>'+x.label+'</small></div>';}).join("")+'</div></section>';
}

function vocabPage(){
 var known=duckAllWords().filter(duckKnownWord).length;
 return '<div class="duck-library-intro">'+head("Sổ tay từ vựng","Lưu bộ từ từ Khám phá, học theo Flashcard và quản lý từ vựng của bạn.")+'<div class="duck-pack-actions">'+button("Khám phá bộ từ","nav",'data-to="discover"',"")+button("Bộ của tôi","duckLibrary","","secondary")+'</div></div>'+duckReviewSummary()+'<h2 class="duck-section-title">Học và quản lý</h2><div class="duck-library-shortcuts">'+[["layers","Bộ của tôi","Các bộ từ đã lưu theo cấp HSK.","duckLibrary","",duckSaved().length+" bộ"],["book","Tất cả từ vựng","Tra cứu và lọc trạng thái từng từ.","duckVocabScroll","",duckAllWords().length.toLocaleString("vi-VN")+" từ"],["cards","Ôn tập SRS","Mở Flashcard theo cấp độ đang học.","nav",'data-to="flashcards"',"Ôn ngay"]].map(function(x){return '<button class="panel duck-library-shortcut" data-action="'+x[3]+'" '+x[4]+'><span class="duck-goal-icon">'+ic(x[0])+'</span><strong>'+x[1]+'</strong><small>'+x[2]+'</small><span class="duck-shortcut-meta">'+x[5]+ic("chevron")+'</span></button>';}).join("")+'</div><h2 class="duck-section-title" id="duckVocabListStart">Tất cả từ vựng</h2>'
 +'<div class="duck-library-tabs">'+button("Tất cả từ vựng","duckWordStatus",'data-value="all"',duckWordStatus==="all"?"":"secondary")+button("Chưa học ("+(duckAllWords().length-known)+")","duckWordStatus",'data-value="new"',duckWordStatus==="new"?"":"secondary")+button("Đã học ("+known+")","duckWordStatus",'data-value="known"',duckWordStatus==="known"?"":"secondary")+button("Bộ đã lưu","duckLibrary","","secondary")+'</div>'
 +'<section class="panel duck-vocab-tools"><div class="toolbar hsk-vocab-toolbar"><div class="search-wrap">'+ic("search")+'<input class="field" id="vocabSearch" autocomplete="off" placeholder="Tìm chữ Hán, pinyin, nghĩa..." value="'+esc(vocabSearch)+'"></div><select id="vocabLevel" class="field hsk-vocab-select" aria-label="Cấp HSK"><option value="0">Tất cả cấp HSK</option>'+[1,2,3,4,5,6,79].map(function(n){return '<option value="'+n+'" '+(vocabLevel===n?"selected":"")+'>'+hskVocabLabel(n)+'</option>';}).join("")+'</select>'+button("Ôn Flashcard","nav",'data-to="flashcards"',"secondary")+'</div><div class="hsk-vocab-count" id="vocabCount"></div></section><div class="duck-vocab-list" id="vocabResults"></div><div id="hskVocabPages" class="hsk-vocab-pages"></div>';
}
function renderVocabResults(){
 var box=document.getElementById("vocabResults"),count=document.getElementById("vocabCount"),pager=document.getElementById("hskVocabPages");
 if(!box||!count||!pager)return;
 var query=hskSearchNormalize(vocabSearch),selected=vocabLevel;
 var active=duckScope()?duckLinkedPack(duckActiveBook()?.id):null;var matches=(active?active.words:duckAllWords()).filter(function(w){
   return (active||!selected||selected===w.level)&&(!query||(w.searchIndex||hskSearchNormalize(w.h+" "+w.p+" "+w.v)).includes(query))&&(duckWordStatus==="all"||(duckWordStatus==="known")===duckKnownWord(w));
 });
 var batchSize=36,pages=Math.max(1,Math.ceil(matches.length/batchSize));
 vocabPageIndex=Math.max(0,Math.min(vocabPageIndex,pages-1));
 var offset=vocabPageIndex*batchSize;
 count.textContent=matches.length.toLocaleString("vi-VN")+" kết quả · Trang "+(vocabPageIndex+1)+" / "+pages;
 box.innerHTML=matches.slice(offset,offset+batchSize).map(function(w){
   var known=duckKnownWord(w);
   return '<article class="panel word-card hsk-vocab-card duck-vocab-row"><div class="duck-vocab-hanzi"><span class="word-char" lang="zh-CN">'+esc(w.h)+'</span><span class="word-pinyin">'+esc(w.p)+'</span></div><div class="duck-vocab-meaning"><strong class="word-mean">'+esc(w.v)+'</strong><small>'+esc(w.kind||"")+' · '+hskVocabLabel(w.level)+(w.bookId?' · '+esc(duckBook(w.bookId)?.title||"Bài học"):' · #'+w.n)+'</small></div><button class="icon-btn" aria-label="Nghe từ '+esc(w.h)+'" data-action="speak" data-id="'+w.id+'">'+ic("audio")+'</button>'+button(known?ic("check")+" Đã học":"Đánh dấu","learn",'data-id="'+w.id+'"',known?"sm secondary":"sm")+'</article>';
 }).join("");
 if(!matches.length)box.innerHTML='<div class="empty">Không tìm thấy từ phù hợp. Hãy thử chữ Hán hoặc cách viết Pinyin không dấu.</div>';
 pager.innerHTML=pages>1?'<button class="btn sm secondary" data-action="vocabPaginate" data-page="'+(vocabPageIndex-1)+'" '+(vocabPageIndex===0?"disabled":"")+'>← Trước</button>'
   +'<span>Trang '+(vocabPageIndex+1)+' / '+pages+'</span>'
   +'<button class="btn sm secondary" data-action="vocabPaginate" data-page="'+(vocabPageIndex+1)+'" '+(vocabPageIndex>=pages-1?"disabled":"")+'>Tiếp →</button>':'';
}

function flashSource(){
 var level=hskVocabLevel(state.level||1);
 var fromPDF=duckAllWords().filter(w=>w.level===level);
 var source=fromPDF.length?fromPDF:W.filter(function(w){return hskSameLevel(w.level,state.level);});
 if(courseFlashIds)source=courseFlashIds.map(id=>W[id]).filter(Boolean);
 if(billingGate())source=source.filter(function(w){return w.free;});
 return source;
}
function flashWords(){
 if(duckSession){var p=duckPack(duckSession.key);return duckSession.queue.map(function(id){return duckPackWord(p,id);}).filter(Boolean);}
 return flashSource();
}

/* V7.14: two-sided recall. Preserve word IDs, SRS and existing swipe engine. */
var flashExamplesV714={
 "爱":["我爱我的家人。","Wǒ ài wǒ de jiārén.","Tôi yêu gia đình mình."],
 "八":["我八点去学校。","Wǒ bā diǎn qù xuéxiào.","Tôi đến trường lúc tám giờ."],
 "吧":["我们走吧。","Wǒmen zǒu ba.","Chúng ta đi thôi."],
 "爸爸":["我爸爸在家。","Wǒ bàba zài jiā.","Bố tôi ở nhà."],
 "妈妈":["我妈妈在做饭。","Wǒ māma zài zuò fàn.","Mẹ tôi đang nấu cơm."],
 "杯子":["杯子里有水。","Bēizi li yǒu shuǐ.","Trong cốc có nước."],
 "北京":["我想去北京。","Wǒ xiǎng qù Běijīng.","Tôi muốn đến Bắc Kinh."],
 "不":["我不喝咖啡。","Wǒ bù hē kāfēi.","Tôi không uống cà phê."],
 "吃":["我想吃米饭。","Wǒ xiǎng chī mǐfàn.","Tôi muốn ăn cơm."],
 "喝":["我喝水。","Wǒ hē shuǐ.","Tôi uống nước."],
 "学习":["我每天学习汉语。","Wǒ měitiān xuéxí Hànyǔ.","Tôi học tiếng Trung mỗi ngày."],
 "你好":["你好！很高兴认识你。","Nǐ hǎo! Hěn gāoxìng rènshi nǐ.","Xin chào! Rất vui được gặp bạn."],
 "谢谢":["谢谢你的帮助。","Xièxie nǐ de bāngzhù.","Cảm ơn sự giúp đỡ của bạn."],
 "再见":["老师，再见！","Lǎoshī, zàijiàn!","Tạm biệt thầy/cô!"],
 "对不起":["对不起，我来晚了。","Duìbuqǐ, wǒ lái wǎn le.","Xin lỗi, tôi đến muộn."],
 "朋友":["他是我的朋友。","Tā shì wǒ de péngyou.","Anh ấy là bạn của tôi."],
 "学校":["我去学校。","Wǒ qù xuéxiào.","Tôi đến trường."],
 "今天":["今天很冷。","Jīntiān hěn lěng.","Hôm nay rất lạnh."],
 "水":["我想喝水。","Wǒ xiǎng hē shuǐ.","Tôi muốn uống nước."],
 "工作":["我在银行工作。","Wǒ zài yínháng gōngzuò.","Tôi làm việc tại ngân hàng."]
};
/* V7.17: independently licensed, per-band example assets; never fabricate an example. */
var flashExampleCacheV714=new Map(),flashExampleFilesV717=new Map(),flashExampleLoadsV717=new Map(),flashExampleFailuresV717=new Set();
var flashExampleTranslationsV717=new Map(),flashExampleTranslatorV717=null;
function flashExampleSourceWord(w){return w.fromPDF&&w.n?w:HSK_IMPORTED_WORDS.find(x=>duckLexKey(x)===duckLexKey(w))||null;}
function flashExampleGroupV717(w){var x=flashExampleSourceWord(w);return x?(x.level===79?"79-"+Math.ceil(x.n/1400):String(x.level)):null;}
function flashExampleIncludes(w,e){var h=String(w.h).replace(/\d+$/,"").replace(/\s/g,"");if(!e?.cn||!e.vi)return false;var parts=h.split("…").filter(Boolean);if(parts.length>1)return parts.every(x=>e.cn.includes(x));var variants=[h.replace(/[（(][^）)]*[）)]/g,""),h.replace(/[（）()]/g,"")];return variants.some(x=>x&&e.cn.includes(x));}
function flashExampleV714(w){
 if(!w)return null;
 if(w.lessonExample?.py&&flashExampleIncludes(w,w.lessonExample))return w.lessonExample;
 if(Object.prototype.hasOwnProperty.call(flashExamplesV714,w.h)){var v=flashExamplesV714[w.h];return {cn:v[0],py:v[1],vi:v[2],src:"own"};}
 var source=flashExampleSourceWord(w),group=flashExampleGroupV717(w),entry=group&&flashExampleFilesV717.get(group)?.entries?.[source?.n];
 if(entry&&entry.w===source.h&&entry.py&&flashExampleIncludes(w,entry))return entry;
 if(flashExampleIncludes(w,w.lessonExample))return w.lessonExample;
 if(flashExampleCacheV714.has(duckLexKey(w)))return flashExampleCacheV714.get(duckLexKey(w));
 var base=W.find(function(x){return duckLexKey(x)===duckLexKey(w)&&typeof x.ex==="string"&&x.ex.trim()&&!x.fromPDF;});
 var answer=base?{cn:base.ex,src:"own"}:null;
 flashExampleCacheV714.set(duckLexKey(w),answer);return answer;
}
function flashExampleMarkupV717(w){
 var ex=flashExampleV714(w),group=flashExampleGroupV717(w);
 if(!ex){var msg=group&&flashExampleFailuresV717.has(group)?"Không tải được câu mẫu. Chuyển thẻ hoặc tải lại trang để thử lại.":group&&!flashExampleFilesV717.has(group)?"Đang tải câu mẫu…":"Từ này đang chờ bổ sung ví dụ đúng nghĩa.";
 return '<small>CÂU VÍ DỤ</small><p class="hint-text">'+esc(msg)+'</p>';}
 var cached=flashExampleTranslationsV717.get(ex.cn),unreviewed=ex.viStatus==="machine"||ex.viStatus==="draft"||!!cached,vi=unreviewed?null:ex.vi;
 return '<small>CÂU VÍ DỤ</small><p class="example-line" lang="zh-CN">'+esc(ex.cn)+'</p>'
 +(ex.py?'<div class="flash-v714-example-pinyin">'+esc(ex.py)+'</div>':'')
 +(vi?'<div class="flash-v714-example-vi">'+esc(vi)+'</div>':ex.en?'<div class="flash-v714-example-vi" lang="en">'+esc(ex.en)+'</div>':'')
 +(unreviewed?'<small>Bản dịch tiếng Việt chưa hiệu đính, không dùng để chấm điểm</small>':!vi&&ex.en?'<small>Bản dịch tiếng Anh · tiếng Việt đang bổ sung</small>':'')
 ;
}
function flashExampleRefreshV717(){
 if(urlPage()!=="flashcards")return;
 var w=flashCurrentWord(),slot=document.querySelector(".flash-layout > .flash-central .flash-v714-example");
 if(!w||!slot||slot.dataset.wordId!==String(w.id))return;
 if(flashIsBusy()){setTimeout(flashExampleRefreshV717,180);return;}
 slot.innerHTML=flashExampleMarkupV717(w);
 var translate=document.querySelector('[data-action="flashTranslateExample"]');if(translate){var ex=flashExampleV714(w);translate.hidden=!(ex&&ex.en&&!ex.vi&&!flashExampleTranslationsV717.has(ex.cn));}
}
function flashExampleEnsureV717(w){
 var group=flashExampleGroupV717(w);if(!group||flashExampleFilesV717.has(group)||flashExampleLoadsV717.has(group)||flashExampleFailuresV717.has(group))return;
 var task=fetch("flash-examples-v717-"+group+".json?v=lesson-audit-20261211",{cache:"default"}).then(function(r){if(!r.ok)throw Error("example asset unavailable");return r["json"]();}).then(function(d){if(!d||!d.entries||!d.meta)throw Error("invalid example data");flashExampleFilesV717.set(group,d);}).catch(function(){flashExampleFailuresV717.add(group);}).finally(function(){flashExampleLoadsV717.delete(group);flashExampleRefreshV717();});
 flashExampleLoadsV717.set(group,task);
}
async function flashTranslateExampleV717(){
 var w=flashCurrentWord(),ex=w&&flashExampleV714(w);if(!ex||!ex.en||ex.vi)return;
 var el=document.querySelector('[data-action="flashTranslateExample"]');if(!el)return;
 if(!window.Translator?.create){alert("Trình duyệt này chưa hỗ trợ dịch trên thiết bị. Bản dịch tiếng Anh được giữ để đối chiếu.");return;}
 el.disabled=true;
 try{if(!flashExampleTranslatorV717){flashExampleTranslatorV717=await window.Translator.create({sourceLanguage:"en",targetLanguage:"vi"});}
 var vi=await flashExampleTranslatorV717.translate(ex.en);if(vi&&vi.trim())flashExampleTranslationsV717.set(ex.cn,vi.trim());flashExampleRefreshV717();
 }catch(e){alert("Chưa thể tải mô hình dịch trên thiết bị. Vui lòng dùng bản dịch tiếng Anh tham khảo.");}finally{if(el.isConnected)el.disabled=false;}
}
function duckFocusCard(){document.querySelector(".flash-layout > .flash-central")?.focus({preventScroll:true});}
function duckIsLessonFlash(){const p=duckSession&&duckPack(duckSession.key);return !!p?.bookId;}
function flashFacesV714(w,revealed){
 const browse=!duckSession;
 flashExampleEnsureV717(w);
 const pos=w.pos||w.kind||"",count=Array.from(String(w.h||"").replace(/\s/g,"")).length,wordClass=count>8?" is-long":count>4?" is-medium":"";
 const han='<div class="hanzi duck-focus-hanzi'+wordClass+'" lang="zh-CN">'+esc(w.h)+'</div>';
 const meta='<div class="duck-focus-word-meta"><span class="duck-focus-pinyin">'+esc(w.p||"")+'</span>'+(pos?'<span class="duck-focus-pos">'+esc(pos)+'</span>':"")+'</div>';
 const sound='<button type="button" class="duck-focus-sound" data-action="speak" data-id="'+w.id+'" aria-label="Nghe từ">'+ic("audio")+'</button>';
 const hint=label=>'<span class="duck-focus-hint">'+label+' · Space hoặc chạm để lật</span>';
 return '<span class="flash-swipe-tag flash-swipe-tag-left" aria-hidden="true">'+(browse?"← Quay lại":"Chưa thuộc")+'</span><span class="flash-swipe-tag flash-swipe-tag-right" aria-hidden="true">'+(browse?"Tiếp tục →":"Đã nhớ")+'</span><div class="flash-v714-stage'+(revealed?' is-flipped':'')+'">'
 +'<div class="flash-v714-face flash-v714-front" aria-hidden="'+revealed+'"><div class="duck-focus-face-label">MẶT TRƯỚC</div><div class="duck-focus-center">'+han+meta+sound+'</div>'+hint("Xem nghĩa")+'</div>'
 +'<div class="flash-v714-face flash-v714-back" aria-hidden="'+(!revealed)+'"><div class="duck-focus-answer"><div class="duck-focus-face-label">MẶT SAU</div><div class="duck-focus-answer-word"><div class="duck-focus-word-line">'+han+sound+'</div>'+meta+'<div class="meaning">'+esc(w.v)+'</div></div><div class="duck-focus-example-shell"><div class="flash-v714-example" data-word-id="'+w.id+'">'+flashExampleMarkupV717(w)+'</div><button class="duck-focus-sound" type="button" data-action="flashSpeakExample" aria-label="Nghe câu ví dụ">'+ic("audio")+'</button></div>'+hint("Về mặt trước")+'</div></div></div>';
}
var duckFlashHands=false,duckFlashHandsToken=0,duckFlashSettingsOpen=false;
function duckMandarinVoice(voices){
 const list=Array.from(voices||[]),lang=v=>String(v.lang||"").toLowerCase().replace(/_/g,"-");
 return list.find(v=>/^(zh-cn|cmn-cn|zh-hans-cn)(-|$)/.test(lang(v)))||list.find(v=>/^(cmn|zh-hans)(-|$)/.test(lang(v)))||list.find(v=>/^(zh|zh-tw|zh-sg)(-|$)/.test(lang(v))&&!/^(zh-hk|zh-mo|zh-yue)(-|$)/.test(lang(v))&&/^zh(?:$|-tw(?:-|$)|-sg(?:-|$))/.test(lang(v)))||null;
}
function duckSpeechSupported(){return "speechSynthesis" in window&&"SpeechSynthesisUtterance" in window;}
function duckPaintHands(){const btn=document.querySelector('[data-action="duckFlashHands"]');if(btn){btn.setAttribute("aria-pressed",String(duckFlashHands));btn.innerHTML=ic("headphones")+(duckFlashHands?"Dừng nghe rảnh tay":"Nghe rảnh tay");}}
function duckStopHands(){duckFlashHands=false;duckFlashHandsToken++;if(duckSpeechSupported())window.speechSynthesis.cancel();duckPaintHands();}
function duckChineseUtterance(text,speed){
 if(!duckSpeechSupported())return null;
 const voice=duckMandarinVoice(window.speechSynthesis.getVoices());if(!voice||!String(text||"").trim())return null;
 const u=new SpeechSynthesisUtterance(String(text));u.lang=voice.lang.replace(/_/g,"-");u.voice=voice;u.rate=Number(speed)||.88;return u;
}
function duckHandsPlay(){
 if(!duckFlashHands||urlPage()!=="flashcards")return;
 const w=flashCurrentWord();if(!w){duckStopHands();return;}
 const token=++duckFlashHandsToken,u=duckChineseUtterance(w.h,.88);
 if(!u){duckStopHands();alert("Chưa có giọng tiếng Trung phổ thông. Hãy bật hoặc cài giọng Mandarin trên thiết bị.");return;}
 try{
 window.speechSynthesis.cancel();
 u.onend=()=>{if(token!==duckFlashHandsToken||!duckFlashHands||urlPage()!=="flashcards"||flashCurrentWord()?.id!==w.id)return;
 setTimeout(()=>{if(token===duckFlashHandsToken&&duckFlashHands&&urlPage()==="flashcards"&&flashCurrentWord()?.id===w.id&&!flipped)flipFlashcard();},350);};
 u.onerror=()=>{if(token===duckFlashHandsToken){duckStopHands();}};
 window.speechSynthesis.speak(u);
 }catch(e){duckStopHands();}
}
function duckFlashSetup(p){
 const old=document.getElementById("duck-flash-setup");if(old){old.close();return;}
 const dialog=document.createElement("dialog");dialog.id="duck-flash-setup";dialog.className="duck-exam-setup duck-flash-setup";
 const cfg=state.settings.flashSessionV9||{};
 dialog.innerHTML='<form class="duck-exam-setup-form"><div class="duck-exam-setup-head"><span class="exam-paper-icon">'+ic("settings")+'</span><div><h2>Thiết lập buổi học</h2><p>'+esc(p?duckTitle(p):hskVocabLabel(hskVocabLevel(state.level)))+'</p></div><button type="button" class="duck-exam-setup-close" aria-label="Đóng">×</button></div><label>Phạm vi từ<select name="filter" class="field"><option value="pending">Từ chưa nhớ</option><option value="all">Toàn bộ từ</option><option value="due">Từ đến hạn ôn</option></select></label><label>Số từ mỗi lượt<select name="limit" class="field"><option value="10">10 từ</option><option value="20">20 từ</option><option value="50">50 từ</option><option value="0">Toàn bộ</option></select></label><label>Thứ tự<select name="order" class="field"><option value="seq">Theo thứ tự bài</option><option value="random">Ngẫu nhiên</option></select></label><label class="duck-focus-check"><input type="checkbox" name="motion" '+(state.settings.flashMotion!==false?"checked":"")+'> Hiệu ứng lật thẻ</label><div class="duck-exam-setup-actions"><button class="btn secondary" type="button" data-cancel>Hủy</button><button class="btn" type="submit">Áp dụng và bắt đầu lượt mới</button></div></form>';
 const f=dialog.querySelector("form");f.elements.filter.value=cfg.filter||"pending";f.elements.limit.value=String(cfg.limit??0);f.elements.order.value=cfg.order||"seq";
 const close=()=>dialog.close();dialog.querySelector(".duck-exam-setup-close").onclick=close;dialog.querySelector("[data-cancel]").onclick=close;dialog.addEventListener("close",()=>dialog.remove());dialog.addEventListener("click",e=>{if(e.target===dialog)close();});
 f.onsubmit=e=>{e.preventDefault();state.settings.flashSessionV9={filter:f.elements.filter.value,limit:Number(f.elements.limit.value),order:f.elements.order.value};state.settings.flashMotion=f.elements.motion.checked;save();close();if(p?.reviewOnly){const ids=p.words.map(w=>w.id),selected=duckSessionIds(p,ids,p.words.filter(w=>!duckKnownWord(w)).map(w=>w.id));duckDuePack=Object.assign({},p,{words:selected.map(id=>p.words.find(w=>w.id===id)).filter(Boolean)});duckStart(duckDuePack);}else if(p)duckStart(p);else duckStartLevelSession(); };document.body.append(dialog);dialog.showModal();
}
function duckSessionIds(p,ids,pending){const cfg=state.settings.flashSessionV9||{},filter=cfg.filter||"pending";let a=filter==="all"?ids.slice():filter==="due"?p.words.filter(w=>duckReviewFor(w)&&Number(duckReviewFor(w).next)<=Date.now()).map(w=>w.id):pending.length||cfg.filter==="pending"?pending.slice():ids.slice();if(cfg.order==="random"){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}}const limit=Number(cfg.limit)||0;return limit>0?a.slice(0,limit):a;}
function duckStartLevelSession(){const l=duckActiveBook(),p=l&&duckLinkedPack(l.id);if(p){duckStart(p);return;}const words=flashSource();if(!words.length)return;const ids=words.map(w=>w.id),selected=duckSessionIds({words},ids,words.filter(w=>!duckKnownWord(w)).map(w=>w.id));duckDuePack={key:"review-v729",level:hskVocabLevel(state.level),number:0,reviewOnly:true,words:selected.map(id=>words.find(w=>w.id===id)).filter(Boolean)};duckStart(duckDuePack);}
/* One in-place lesson workspace. Each tab retains its own queue and feedback. */
function duckLessonModes(){return [...duckPracticeModes(),["cloze","Điền từ vào câu","pen"]];}
function duckClozeExample(p,w){
 const e=flashExampleV714(w),target=String(w.h||"").trim();
 if(!target)return null;
 const candidates=[e,...(duckLinked(p.bookId)?.dialogue||[]).map(x=>({cn:x[0],vi:x[1]}))];
 for(const x of candidates){if(!x?.cn||!x.vi||!x.cn.includes(target)||x.cn===target)continue;const masked=x.cn.split(target).join("____");if(masked!==x.cn)return {cn:x.cn,vi:x.vi,masked};}
 return null;
}
function duckSpeedLeft(d){return Math.max(0,d.deadline?d.deadline-Date.now():d.remaining??60000);}
function duckSpeedPause(d){if(d?.mode==="speed"&&d.deadline){d.remaining=duckSpeedLeft(d);d.deadline=0;}}
function duckSpeedTick(){const d=duckPractice;if(urlPage()!=="flashcards"||duckLessonRoom?.stage!=="speed"||!d?.deadline)return;const ms=duckSpeedLeft(d),el=document.getElementById("duckSpeedClock");if(el)el.textContent=String(Math.ceil(ms/1000))+" giây";if(ms<=0){duckSpeedPause(d);d.finished=true;render();}}
function duckSpeedStart(){const d=duckPractice;if(d?.mode!=="speed"||d.finished||!d.queue.length||d.deadline)return;d.deadline=Date.now()+duckSpeedLeft(d);render();}
function duckSpeedPanel(p,d){
 const w=duckPackWord(p,d.queue[0]),left=duckSpeedLeft(d);
 if(d.finished||!w||left<=0){duckSpeedPause(d);d.finished=true;return '<section class="duck-lesson-challenge duck-lesson-complete"><span class="duck-lesson-complete-icon">'+ic("check")+'</span><h2>Kết thúc phản xạ</h2><p>Đúng '+d.done+' / '+(d.attempted||0)+' câu đã trả lời · '+d.total+' từ trong lượt</p>'+button("Chơi lại","duckLessonRestart","","")+'</section>';}
 if(!d.deadline)return '<section class="duck-lesson-challenge duck-lesson-complete"><h2>Phản xạ 60 giây</h2><p>Chọn chữ Hán theo nghĩa. Mỗi từ xuất hiện một lần trong lượt; kết quả không thay thế điều kiện thuộc từ.</p><strong class="duck-speed-number">'+Math.ceil(left/1000)+' giây</strong>'+button(left<60000?"Tiếp tục":"Bắt đầu","duckSpeedStart","","")+'</section>';
 return '<div class="duck-lesson-practice-panel"><section class="duck-lesson-challenge"><div class="duck-speed-status"><strong id="duckSpeedClock">'+Math.ceil(left/1000)+' giây</strong><span>'+d.done+' đúng · '+(d.attempted||0)+' đã trả lời</span></div><div class="duck-lesson-question"><span class="duck-focus-face-label">CHỌN CHỮ HÁN TƯƠNG ỨNG</span><div class="duck-lesson-prompt">'+esc(w.v)+'</div></div><div class="duck-practice-options duck-lesson-options">'+duckLessonChoices(p,w).map((x,i)=>button('<span class="duck-choice-letter">'+String.fromCharCode(65+i)+'</span><span lang="zh-CN">'+esc(x.h)+'</span>',"duckSpeedAnswer",'data-id="'+x.id+'"',"secondary")).join("")+'</div><p class="duck-lesson-placeholder">'+(d.last?"Câu trước: "+(d.last.ok?"Đúng":"Sai · "+esc(d.last.h)):"Chọn nhanh và chính xác.")+'</p></section></div>';
}
function duckSpeedAnswer(id){const d=duckPractice,p=d&&duckPack(d.key),w=p&&duckPackWord(p,d.queue[0]);if(!w||d.mode!=="speed"||!d.deadline||d.finished)return;if(duckSpeedLeft(d)<=0){duckSpeedTick();return;}if(!duckLessonChoices(p,w).some(x=>x.id===id))return;const ok=id===w.id;d.attempted=(d.attempted||0)+1;if(ok)d.done++;d.last={ok,h:w.h};d.queue.shift();if(!d.queue.length){duckSpeedPause(d);d.finished=true;}render();}
function duckLessonEnsure(p){
 if(!duckLessonRoom||duckLessonRoom.key!==p.key)duckLessonRoom={key:p.key,stage:"flash",mode:"flash",practices:{},stageDrafts:duckLessonReadDraft(p.key),audio:null};
 return duckLessonRoom;
}
function duckLessonPractice(p,mode,repeat=false){
 if(mode==="cloze")p.words.forEach(w=>flashExampleEnsureV717(w));
 const seen=new Set(duckPracticeIds(p,mode)),ids=p.words.filter(w=>mode!=="cloze"||duckClozeExample(p,w)).map(w=>w.id),pending=ids.filter(id=>!seen.has(id)),queue=(repeat||mode==="speed"||!pending.length?ids:pending).slice();
 return {key:p.key,mode,queue,total:queue.length,done:0,feedback:null,typed:"",...(mode==="speed"?{remaining:60000,deadline:0,attempted:0,finished:false}:{})};
}
function duckLessonActivate(p,mode){
 const room=duckLessonEnsure(p);
 if(mode!=="flash"&&!duckLessonModes().some(m=>m[0]===mode))return false;
 duckSpeedPause(duckPractice);
 room.stage="flash";room.mode=mode;
 duckPractice=mode==="flash"?null:(room.practices[mode]||(room.practices[mode]=duckLessonPractice(p,mode)));
 return true;
}
function duckLessonOpen(p,mode){
 if(!p?.bookId)return;
 if(!duckSession||duckSession.key!==p.key||urlPage()!=="flashcards"){duckStart(p,mode);return;}
 if(duckLessonRoom?.stage==="flash"&&duckLessonRoom?.mode===mode)return;
 if(flashIsBusy())return;
 if(duckPractice?.mode==="type"&&!duckPractice.feedback){const input=document.getElementById("duckPracticeInput");if(input)duckPractice.typed=input.value;}
 duckLessonCapture();duckStopHands();flashDrag=null;
 if(duckLessonActivate(p,mode)){render();document.getElementById("duckLessonModePicker")?.focus({preventScroll:true});}
}
function duckLessonModePicker(mode){
 const modes=[["flash","Flashcard"],...duckLessonModes()];
 return '<label class="duck-lesson-mode-picker"><span>Chế độ</span><select id="duckLessonModePicker" aria-label="Chế độ luyện từ vựng">'+modes.map(([k,label])=>'<option value="'+k+'" '+(mode===k?"selected":"")+'>'+esc(label)+'</option>').join("")+'</select></label>';
}
function duckLessonChoices(p,w){
 const choices=[w],meanings=new Set([w.v]),hanzi=new Set([w.h]);
 const pool=p.words.concat(duckAllWords().filter(x=>x.level===p.level&&!x.flagged).slice(Math.abs(Number(w.id)||0)%50,Math.abs(Number(w.id)||0)%50+80));
 for(const x of pool){if(choices.length===4)break;if(!x.h||!x.v||meanings.has(x.v)||hanzi.has(x.h))continue;choices.push(x);meanings.add(x.v);hanzi.add(x.h);}
 return choices.sort((a,b)=>(a.id*37+w.id*13)%101-(b.id*37+w.id*13)%101);
}
function duckLessonComplete(p,mode,d){
 const label=mode==="flash"?"Flashcard":duckLessonModes().find(m=>m[0]===mode)[1];
 if(duckLessonRoom?.stage==="practice"&&(mode==="quiz"||mode==="type"))return '<section class="duck-lesson-challenge duck-lesson-complete"><span class="duck-lesson-complete-icon">'+ic("check")+'</span><h2>Hoàn thành '+esc(label)+'</h2><p>'+d.done+' / '+d.total+' từ trong lượt này</p><div class="duck-lesson-complete-actions">'+button("Ôn lại","duckApplyRestart","","secondary")+button("Bài tập ngữ cảnh →","duckApplyMode",'data-mode="context"',"")+'</div></section>';
 const next=([["flash","Flashcard"],...duckPracticeModes()]).find(m=>m[0]!==mode&&(m[0]==="flash"?duckFlashPassed(p).length<p.words.length:duckPracticeIds(p,m[0]).length<p.words.length));
 return '<section class="duck-lesson-challenge duck-lesson-complete"><span class="duck-lesson-complete-icon">'+ic("check")+'</span><h2>'+(!d.total?"Không có từ phù hợp":"Hoàn thành "+esc(label))+'</h2><p>'+d.done+' / '+d.total+' từ trong lượt này</p><div class="duck-lesson-complete-actions">'+(next&&!duckVocabReady(p)?button("Học tiếp · "+next[1],"duckLessonMode",'data-mode="'+next[0]+'"',""):duckVocabReady(p)?button("Tiếp tục bài học","duckResume",'data-book="'+esc(p.bookId)+'"',""):"")+button(mode==="flash"?"Học thêm / đổi lượt":"Ôn lại chế độ này","duckLessonRestart","","secondary")+'</div></section>';
}
function duckLessonFlashPanel(p){
 const d=duckSession,w=duckPackWord(p,d.queue[0]);if(!w)return duckLessonComplete(p,"flash",d);
 return '<div class="flash-layout duck-focus-layout"><div class="flash-central" role="button" tabindex="0" data-action="flip" aria-pressed="'+flipped+'" aria-label="Lật Flashcard">'+flashFacesV714(w,flipped)+'</div>'+(w.lessonReadingNoteV28?'<p class="hint-text duck-reading-note-v28"'+(flipped?'':' hidden style="display:none"')+'>'+esc(w.lessonReadingNoteV28)+'</p>':"")+'<div class="flash-swipe-actions duck-focus-ratings">'+button("↶","prevflash",(!d.history.length?"disabled ":"")+'aria-label="Hoàn tác"',"secondary flash-prev")+button("Chưa thuộc <kbd>←</kbd>","flashAgain",'data-id="'+w.id+'"',"flash-again")+button("Đã nhớ <kbd>→</kbd>","nextflash","","flash-next")+'</div><p class="flash-swipe-help">Space để lật · ← Chưa thuộc · → Đã nhớ · Backspace hoàn tác</p></div>';
}
function duckLessonPracticePanel(p,d){
 if(d.mode==="speed")return duckSpeedPanel(p,d);
 const w=duckPackWord(p,d.queue[0]);if(!w)return d.mode==="cloze"&&!d.total?'<section class="duck-lesson-challenge duck-lesson-complete"><h2>Chưa có câu mẫu phù hợp</h2><p>Chế độ này chỉ sử dụng câu ví dụ có sẵn chứa đúng từ và bản dịch. Không tự tạo câu thiếu căn cứ.</p>'+button("Thử lại","duckLessonRestart","","secondary")+'</section>':duckLessonComplete(p,d.mode,d);
 const mode=d.mode,listen=mode==="listen",type=mode==="type",cloze=mode==="cloze",f=d.feedback,example=cloze?duckClozeExample(p,w):null,question=cloze?"Chọn từ điền vào chỗ trống":listen?"Nghe và chọn nghĩa đúng":type?"Nhập chữ Hán tương ứng":"Chọn chữ Hán có nghĩa sau";
 const prompt=cloze&&example?'<div class="duck-cloze-sentence" lang="zh-CN">'+esc(f?example.cn:example.masked)+'</div><p class="duck-cloze-translation">'+esc(example.vi)+'</p>':listen?'<button type="button" class="duck-lesson-listen" data-action="speak" data-id="'+w.id+'" aria-label="Nghe từ tiếng Trung">'+ic("audio")+'</button><span class="duck-lesson-listen-caption">Nhấn loa để nghe hoặc nghe lại</span>':'<div class="duck-lesson-prompt">'+esc(w.v)+'</div>';
 const options=type?'<div class="duck-lesson-input-row"><input id="duckPracticeInput" class="field" lang="zh-CN" autocomplete="off" spellcheck="false" aria-label="Nhập chữ Hán" placeholder="Nhập chữ Hán..." value="'+esc(d.typed||"")+'" '+(f?"disabled":"")+'>'+(!f?button("Kiểm tra","duckAnswer","",""):"")+'</div>':'<div class="duck-practice-options duck-lesson-options">'+duckLessonChoices(p,w).map((x,i)=>button('<span class="duck-choice-letter">'+String.fromCharCode(65+i)+'</span><span '+(listen?"":'lang="zh-CN"')+'>'+esc(listen?x.v:x.h)+'</span>'+(f&&x.id===w.id?ic("check"):""),"duckAnswer",'data-id="'+x.id+'" '+(f?"disabled":""),"secondary "+(f&&x.id===w.id?"duck-practice-correct":f&&f.selected===x.id?"duck-practice-wrong":""))).join("")+'</div>';
 const feedback=f?'<div class="duck-lesson-feedback '+(f.ok?"is-correct":"is-wrong")+'" role="status"><strong>'+(f.ok?"Chính xác!":"Chưa đúng · từ này sẽ được luyện lại")+'</strong><div><b lang="zh-CN">'+esc(w.h)+'</b><span>'+esc(w.p)+' · '+esc(w.v)+'</span></div></div>':'<div class="duck-lesson-placeholder">'+(type?"Nhập đáp án rồi nhấn Enter hoặc Kiểm tra.":"Chọn một đáp án để nhận phản hồi ngay.")+'</div>';
 return '<div class="duck-lesson-practice-panel"><section class="duck-lesson-challenge"><div class="duck-lesson-question"><span class="duck-focus-face-label">'+question+'</span>'+prompt+'</div>'+options+feedback+'</section><div class="duck-lesson-practice-actions">'+button("Tiếp theo →","duckPracticeNext",f?"":"disabled","")+'</div><p class="flash-swipe-help">Từ trả lời sai sẽ quay lại cuối lượt học.</p></div>';
}
function duckLessonVocabulary(p){
 const room=duckLessonEnsure(p),mode=room.mode,d=mode==="flash"?duckSession:(room.practices[mode]||(room.practices[mode]=duckLessonPractice(p,mode)));
 if(mode==="cloze"&&!d.total&&p.words.some(w=>duckClozeExample(p,w))){room.practices[mode]=duckLessonPractice(p,mode);return duckLessonVocabulary(p);}
 if(mode!=="flash")duckPractice=d;
 const w=mode==="flash"?duckPackWord(p,d.queue[0]):null;
 const tools='<div class="duck-lesson-tools">'+duckLessonModePicker(mode)+(mode==="flash"?button(ic("headphones")+'<span>'+(duckFlashHands?"Dừng nghe":"Nghe rảnh tay")+'</span>',"duckFlashHands",'aria-pressed="'+duckFlashHands+'"',"secondary")+(w&&flashExampleV714(w)?.en&&!flashExampleV714(w)?.vi&&!flashExampleTranslationsV717.has(flashExampleV714(w)?.cn)?button("Dịch ví dụ","flashTranslateExample","","secondary"):"")+button(ic("settings"),"duckFlashSetup",'aria-label="Thiết lập"',"secondary duck-lesson-settings"):"")+'</div>';
 return {tools,content:'<div class="duck-focus-progress"><span>'+(mode==="flash"?"Đã nhớ":"Đã đúng")+'</span>'+duckMeter(d.done,d.total)+'<strong>'+d.done+' / '+d.total+'</strong></div>'+(mode==="flash"?duckLessonFlashPanel(p):duckLessonPracticePanel(p,d))};
}
/* V18: inline application activities, sharing the existing vocabulary and assessment state. */
function duckApplyModes(){return [["quiz","Trắc nghiệm","clipboard","Củng cố nhận diện từ"],["type","Gõ chữ Hán","pen","Nhớ cách viết chữ"],["match","Ghép cặp","layers","Kết nối từ và nghĩa"],["context","Bài tập ngữ cảnh","book","Sử dụng từ trong câu"]];}
function duckApplyCapture(){if(duckPractice?.mode==="type"&&!duckPractice.feedback){const input=document.getElementById("duckPracticeInput");if(input)duckPractice.typed=input.value;}duckLessonCapture();}
function duckApplyActivate(p,mode){
 const room=duckLessonEnsure(p);
 if(!duckApplyModes().some(x=>x[0]===mode))return false;
 room.applyMode=mode;
 duckPractice=mode==="quiz"||mode==="type"?(room.practices[mode]||(room.practices[mode]=duckLessonPractice(p,mode))):null;
 return true;
}
function duckApplyOpen(p,mode){
 if(!p?.bookId||duckLessonRoom?.stage!=="practice"||duckLessonRoom.applyMode===mode)return;
 duckApplyCapture();duckStopHands();duckListenStop();
 if(duckApplyActivate(p,mode)){render();document.querySelector('.duck-apply-choices [aria-pressed="true"]')?.focus({preventScroll:true});}
}
function duckApplyPanel(l,p){
 const room=duckLessonEnsure(p),mode=room.applyMode||"quiz";
 duckApplyActivate(p,mode);
 const completed=duckLinkedStages(l)[4],contextDone=duckLinkedProgress(l.id).contextV8===true,qs=duckV8StageQuestions(l,"context");
 const status=k=>{if(k==="quiz"||k==="type"){const n=p.words.filter(w=>duckPracticeIds(p,k).includes(w.id)).length;return n+"/"+p.words.length+" từ đúng";}if(k==="match")return (room.match?.matched.length||0)+"/"+Math.min(6,p.words.length)+" cặp";return qs.length?(contextDone?"Đã đạt":qs.length+" câu hỏi"):"Chưa có câu hỏi";};
 const choices='<div class="duck-apply-choices" role="group" aria-label="Hoạt động vận dụng">'+duckApplyModes().map(([k,label,icon,desc])=>'<button type="button" class="duck-apply-choice '+(mode===k?"is-current":"")+'" data-action="duckApplyMode" data-mode="'+k+'" aria-pressed="'+(mode===k)+'"><span class="duck-apply-icon">'+ic(icon)+'</span><span class="duck-apply-choice-text"><strong>'+label+'</strong><small>'+desc+'</small><span class="duck-apply-count">'+status(k)+'</span></span></button>').join("")+'</div>';
 let content="";
 if(mode==="quiz"||mode==="type"){
 const d=duckPractice;
 content='<div class="duck-apply-progress"><strong>'+duckApplyModes().find(m=>m[0]===mode)[1]+'</strong>'+duckMeter(d.done,d.total)+'<span>'+d.done+' / '+d.total+' từ</span></div>'+duckLessonPracticePanel(p,d);
 }else if(mode==="match")content=duckLessonMatchPanel(p);
 else content=duckV8QuizHtml(l,"context")+duckWritingPractice(l);
 return '<section class="duck-lesson-challenge duck-lesson-stage-content duck-apply-workspace"><div class="duck-apply-heading"><div><span class="duck-caption">PHẦN 05 / 06</span><h2>Luyện tập và vận dụng</h2><p>Củng cố kiến thức đã học qua các hoạt động thực hành.</p></div><span class="duck-apply-status '+(completed?"is-done":"")+'">'+(completed?"Đã hoàn thành":"Đang học")+'</span></div>'+choices+'<div class="duck-apply-content">'+content+'</div></section>';
}
function duckLessonMatchPanel(p){
 const room=duckLessonRoom;if(!room.match){const pool=p.words.slice(0,6),cards=pool.flatMap(w=>[{id:w.id,text:w.h,side:"h"},{id:w.id,text:w.v,side:"v"}]);for(let i=cards.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]];}room.match={cards,selected:[],matched:[],moves:0,message:"Chọn một chữ Hán và nghĩa tương ứng."};}
 const m=room.match;
 return '<section class="duck-lesson-match"><div class="duck-lesson-match-head"><div><h3>Ghép cặp từ của bài</h3><p>'+m.matched.length+' / '+m.cards.length/2+' cặp · '+m.moves+' lượt chọn</p></div>'+button("Chơi lại","duckLessonMatchReset","","secondary sm")+'</div><div class="game-grid">'+m.cards.map((c,i)=>'<button type="button" class="match-card '+(m.matched.includes(c.id)?"matched":m.selected.includes(i)?"selected":"")+'" data-action="duckLessonMatch" data-id="'+i+'" '+(m.matched.includes(c.id)?"disabled":"")+' '+(c.side==="h"?'lang="zh-CN"':"")+'>'+esc(c.text)+'</button>').join("")+'</div><p role="status" class="hint-text">'+esc(m.message)+'</p><small>Hoạt động củng cố, không thay thế điều kiện hoàn thành bài.</small></section>';
}
function duckLessonMatchPick(i){
 const room=duckLessonRoom,m=room?.match;if(!m||room.stage!=="practice"||!m.cards[i]||m.matched.includes(m.cards[i].id))return;
 if(m.selected.length===2)m.selected=[];if(m.selected.includes(i))return;
 m.selected.push(i);if(m.selected.length===2){m.moves++;const [a,b]=m.selected.map(j=>m.cards[j]);if(a.id===b.id&&a.side!==b.side){m.matched.push(a.id);m.selected=[];m.message=m.matched.length===m.cards.length/2?"Đã ghép đúng tất cả các cặp.":"Ghép đúng!";}else m.message="Chưa khớp, hãy chọn lại.";}else m.message="Chọn thẻ tương ứng.";
 duckLessonCapture();render();
}
function duckLessonStageList(l){const kind=l?.extra?duckExtraUnits.get(l.id)?.curated?.kind:null,label=kind==="usage"?"Cách dùng từ":kind==="communication"?"Giao tiếp":window.HSK_CURRICULUM_V26?.stage(l)||"Ngữ pháp";return [["flash","Từ vựng","cards"],["read","Bài khóa","book"],["grammar",label,"layers"],["listen","Luyện nghe","headphones"],["practice","Vận dụng","pen"],["test","Kiểm tra","clipboard"],["speed","Phản xạ 60s","clock"]];}
function duckLessonReadDraft(key){try{const x=JSON.parse(sessionStorage.getItem("hsk-lesson-draft-v17:"+key)||"{}");if(!x||typeof x!=="object"||Array.isArray(x))return {};const l=duckBook(key);if(l&&duckV26Fixed(l)){const rev=duckV26Revision(l),stages=(rev==="v27"||rev.startsWith("v28"))&&l.extra?["read","grammar","practice","test"]:["grammar","test"];for(const st of stages){if(["v28-paired1","v28-reading1"].includes(rev)&&["read","grammar"].includes(st)&&x[st]?.revision==="v28"){x[st].revision=rev;continue;}if(x[st]?.revision!==rev)delete x[st];}}return x;}catch(e){return {};}}
function duckLessonPersistDraft(){try{if(duckLessonRoom)sessionStorage.setItem("hsk-lesson-draft-v17:"+duckLessonRoom.key,JSON.stringify(duckLessonRoom.stageDrafts));}catch(e){}}
function duckLessonCapture(){
 const room=duckLessonRoom;if(!room||room.stage==="flash")return;
 const form=document.getElementById("duckV8Quiz");if(!form)return;
 room.stageDrafts[room.stage]={revision:duckV26Revision(duckBook(room.key)||{}),answers:Array.from(form.querySelectorAll("input:checked")).map(x=>[x.name,x.value]),explains:Array.from(form.querySelectorAll(".duck-v8-explain")).map(x=>({hidden:x.hidden,className:x.className,text:x.textContent})),feedbackText:document.getElementById("duckV8Feedback")?.textContent||"",feedbackAction:document.querySelector("#duckV8Feedback [data-action=duckResume]")?.textContent?.trim()||""};duckLessonPersistDraft();
}
function duckLessonRestore(){
 const room=duckLessonRoom,d=room?.stageDrafts[room.stage],form=document.getElementById("duckV8Quiz");if(!d||!form)return;
 if(!Array.isArray(d.answers)||!Array.isArray(d.explains))return;
 form.querySelectorAll("input[type=radio]").forEach(x=>x.checked=d.answers.some(a=>a[0]===x.name&&a[1]===x.value));
 form.querySelectorAll(".duck-v8-explain").forEach((x,i)=>{const e=d.explains[i];if(e){x.hidden=e.hidden;x.className=e.className;x.textContent=e.text;}});
 const out=document.getElementById("duckV8Feedback");if(out){
  out.textContent=d.feedbackText||"";
  // Restore only the two known curriculum navigation actions, never stored HTML.
  if(d.feedbackAction==="Tiếp tục học"||d.feedbackAction==="Ôn phần chưa đạt"){
   const b=document.createElement("button");b.type="button";b.className="btn secondary sm";b.dataset.action="duckResume";b.dataset.book=room.key;b.textContent=d.feedbackAction;out.append(document.createElement("p"),b);
  }
 }
}
function duckLessonStageOpen(p,stage){
 if(!p?.bookId||!duckLessonStageList().some(x=>x[0]===stage))return;
 if(!duckSession||duckSession.key!==p.key||urlPage()!=="flashcards"){duckStart(p,"stage:"+stage);return;}
 const room=duckLessonEnsure(p);if(room.stage===stage||flashIsBusy())return;
 if((room.stage==="flash"||room.stage==="practice")&&duckPractice?.mode==="type"&&!duckPractice.feedback){const input=document.getElementById("duckPracticeInput");if(input)duckPractice.typed=input.value;}
 duckLessonCapture();duckSpeedPause(duckPractice);duckStopHands();duckListenStop();flashDrag=null;room.stage=stage;duckLessonRememberStage(p,stage);if(duckGrammarOrigin())history.replaceState(history.state,"",location.pathname+location.search+"#"+duckGrammarRoute(p,stage));
 if(stage==="flash")duckLessonActivate(p,room.mode);else duckPractice=stage==="speed"?(room.practices.speed||(room.practices.speed=duckLessonPractice(p,"speed"))):null;
 render();window.scrollTo(0,0);
}
function duckLessonStageNav(l){
 const st=duckLinkedStages(l),room=duckLessonRoom,steps=duckLessonStageList(l);
 return '<div class="duck-lesson-stage-overview"><nav class="duck-focus-modes duck-main-study-tabs" aria-label="Các phần học">'+steps.map(([k,label,icon],i)=>'<button type="button" class="btn '+(room.stage===k?"is-current":"secondary")+'" data-action="duckLessonStage" data-value="'+k+'" aria-current="'+(room.stage===k?"step":"false")+'">'+ic(icon)+'<span>'+label+'</span>'+(st[i]?'<span class="duck-stage-done" aria-label="Đã hoàn thành">'+ic("check")+'</span>':"")+'</button>').join("")+'</nav><div class="duck-lesson-stage-progress"><strong>'+st.filter(Boolean).length+' / 6 phần hoàn thành</strong>'+duckMeter(st.filter(Boolean).length,6)+'</div></div>';
}
function duckLessonRevealActive(){const nav=document.querySelector(".duck-main-study-tabs"),active=nav?.querySelector("[aria-current=step]");if(!nav||!active||nav.scrollWidth<=nav.clientWidth)return;const n=nav.getBoundingClientRect(),a=active.getBoundingClientRect();if(a.left<n.left)nav.scrollLeft-=n.left-a.left+6;else if(a.right>n.right)nav.scrollLeft+=a.right-n.right+6;}
function duckLessonRefreshStages(l){
 if(duckLessonRoom?.key!==l.id||urlPage()!=="flashcards")return;
 const el=document.querySelector(".duck-lesson-stage-overview");if(el){el.outerHTML=duckLessonStageNav(l);duckLessonRevealActive();}
}
function duckLessonWorkspace(p){
 const room=duckLessonEnsure(p),l=duckBook(p.bookId),stage=room.stage,steps=duckLessonStageList(l),i=steps.findIndex(x=>x[0]===stage);
 let v;
 if(stage==="flash")v=duckLessonVocabulary(p);
 else if(stage==="practice"){v={tools:"",content:duckExtraLoading(l)||duckApplyPanel(l,p)};}
 else if(stage==="speed"){duckPractice=room.practices.speed||(room.practices.speed=duckLessonPractice(p,"speed"));v={tools:"",content:duckSpeedPanel(p,duckPractice)};}
 else v={tools:"",content:'<section class="duck-lesson-challenge duck-lesson-stage-content"><div class="duck-lesson-stage-caption"><span class="duck-caption">PHẦN '+(i+1)+' / 6</span><h2>'+steps[i][1]+'</h2></div>'+(duckExtraLoading(l)||duckLinkedStageContent(l,stage))+'</section>'};
 const footer=stage==="speed"?"":'<div class="duck-lesson-stage-footer">'+(i>0?button("← "+steps[i-1][1],"duckLessonStage",'data-value="'+steps[i-1][0]+'"',"secondary"):button("← Về bài học","duckLessonExit",'data-book="'+esc(p.bookId)+'"',"secondary"))+(i<5?button(steps[i+1][1]+" →","duckLessonStage",'data-value="'+steps[i+1][0]+'"',""):button(duckLinkedStages(l).every(Boolean)?"Hoàn thành · về lộ trình":"Tiếp tục phần chưa đạt","duckResume",'data-book="'+esc(p.bookId)+'"',""))+'</div>';
 return '<div class="duck-focus-session duck-lesson-workspace duck-six-stage-room" data-focus-active="true" data-study-mode="'+(stage==="flash"?room.mode:stage)+'"><header class="duck-lesson-header"><div class="duck-lesson-heading">'+button("×","duckLessonExit",'data-book="'+esc(p.bookId)+'" aria-label="'+(duckGrammarOrigin()?"Về danh sách ngữ pháp":"Về bài học")+'"',"duck-focus-exit")+'<div class="duck-focus-title"><strong>'+esc(duckTitle(p))+'</strong><small>'+p.words.length+' từ · '+duckMastered(p).length+' đã thuộc</small></div>'+v.tools+'</div>'+duckLessonStageNav(l)+'</header>'+v.content+footer+'</div>';
}
function flashPage(){
 const routePack=new URLSearchParams(location.hash.split("?")[1]||"").get("pack");
 if(routePack&&!duckPack(routePack))return head("Flashcard bài học","Không tìm thấy bộ từ của bài này.")+button("Về lộ trình","nav",'data-to="roadmap"',"secondary");
 if(duckIsLessonFlash())return duckLessonWorkspace(duckPack(duckSession.key));
 if(duckSession&&!duckSession.queue.length)return duckFinish();
 const arr=flashWords(),pos=arr.length?((flashIndex%arr.length)+arr.length)%arr.length:0,w=arr[pos];
 const browse=!duckSession,pack=duckSession&&duckPack(duckSession.key),lesson=duckIsLessonFlash(),chapter=lesson&&duckLinked(pack.bookId),level=hskVocabLabel(hskVocabLevel(state.level));
 const library=browse?head("Flashcard","Duyệt toàn bộ kho từ vựng theo cấp HSK.")+'<div class="duck-focus-library">'+studyLevelsBar()+'</div>':"";
 if(!w)return library+head("Chưa có từ vựng","Hãy chọn cấp độ khác.");
 const total=browse?arr.length:duckSession.total,done=browse?pos+1:duckSession.done,label=pack?duckTitle(pack):level+" · Kho từ vựng";
 const exit=lesson?button("×","duckLinkedStep",'data-book="'+esc(pack.bookId)+'" data-value="flash" aria-label="Về từ vựng của bài"',"duck-focus-exit"):pack?button("×","duckOpen",'data-pack="'+esc(pack.key)+'" aria-label="Về bộ từ"',"duck-focus-exit"):"";
 const sub=chapter?'<small data-flash-book="'+esc(pack.bookId)+'" data-flash-total="'+pack.words.length+'">'+pack.words.length+' từ của bài · '+duckFlashPassed(pack).length+' đã nhớ</small>':'<small>'+(browse?total+' từ · Duyệt tự do, không chấm mức độ nhớ':"Ôn tập từ vựng")+'</small>';
 const controls=browse?'<div class="flash-swipe-actions duck-focus-ratings duck-focus-browse-controls">'+button("← Quay lại <kbd>←</kbd>","prevflash",'aria-label="Từ trước"',"secondary flash-prev")+button("Tiếp tục → <kbd>→</kbd>","nextflash",'aria-label="Từ tiếp theo"',"flash-next")+'</div><p class="flash-swipe-help">Space để lật · ← Từ trước · → Từ tiếp theo</p>':'<div class="flash-swipe-actions duck-focus-ratings">'+button("↶","prevflash",(!duckSession.history.length?"disabled ":"")+'aria-label="Hoàn tác"',"secondary flash-prev")+button("Chưa thuộc <kbd>←</kbd>","flashAgain",'data-id="'+w.id+'"',"flash-again")+button("Đã nhớ <kbd>→</kbd>","nextflash","","flash-next")+'</div><p class="flash-swipe-help">Space để lật · ← Chưa thuộc · → Đã nhớ · Backspace hoàn tác</p>';
 return '<div class="duck-focus-session" data-focus-active="'+(lesson?"true":"false")+'" data-flash-browse="'+browse+'">'+library+'<div class="duck-focus-toolbar">'+exit+'<div class="duck-focus-title"><strong>'+esc(label)+'</strong>'+sub+'</div>'+duckSessionTools(pack,"flash")+'<div class="duck-focus-utilities duck-focus-toolbar-tools"><button class="btn secondary" data-action="duckFlashHands" aria-pressed="'+duckFlashHands+'">'+ic("headphones")+(duckFlashHands?"Dừng nghe rảnh tay":"Nghe rảnh tay")+'</button><button class="btn secondary" data-action="flashTranslateExample" '+((flashExampleV714(w)?.en&&!flashExampleV714(w)?.vi&&!flashExampleTranslationsV717.has(flashExampleV714(w)?.cn))?'':'hidden')+'>Dịch tiếng Việt</button></div>'+(browse?'<label class="duck-focus-motion"><input id="flashMotionV716" type="checkbox" '+(state.settings.flashMotion!==false?"checked":"")+'> Lật 3D</label>':'<button class="duck-focus-settings" data-action="duckFlashSetup" aria-label="Thiết lập">'+ic("settings")+'</button>')+'</div><div class="duck-focus-progress">'+duckMeter(done,total)+'<strong>'+done+' / '+total+'</strong></div>'
 +'<div class="flash-layout duck-focus-layout"><div class="flash-central" role="button" tabindex="0" data-action="flip" aria-pressed="'+flipped+'" aria-label="'+(browse?"Lật Flashcard, dùng mũi tên trái hoặc phải để chuyển từ":"Lật Flashcard, vuốt trái nếu chưa thuộc, vuốt phải nếu đã nhớ")+'">'+flashFacesV714(w,flipped)+'</div>'
 +controls+'</div></div>';
}
function studyListenSelector(){
 var arr=STUDY_LESSONS.filter(function(l){return hskSameLevel(l.level,state.level);});
 return '<section class="panel study-selector"><h2>🎧 Hội thoại '+hskVocabLabel(state.level)+' theo chủ đề</h2>'
  +studyLevelsBar()
  +'<p class="small-note">Giọng đọc tổng hợp hỗ trợ luyện nghe tiếng Trung.</p>'
  +'<div class="study-selector-grid">'+arr.map(function(l){
    var locked=billingGate()&&!l.free;
    return '<button class="study-selector-btn" data-action="studyListen" data-id="'+l.globalIndex+'">'
      +'<b>'+(locked?'🔒 ':'🎧 ')+esc(l.title)+'</b><small>'+esc(l.topic)+(locked?' · Pro':' · Nghe và chép')+'</small></button>';
  }).join("")+'</div></section>';
}
function listenPage(){
 var l=duckListenChapter();if(!l)return head("Luyện nghe","Chưa có bài nghe theo lộ trình.");
 var level=l.level,items=duckStudyBooks(level===79?7:level);
 return head("Luyện nghe theo bài học","Chọn cấp độ và bài học; nội dung và tiến độ giống phần Luyện nghe trong lộ trình.")
 +'<nav class="duck-v730-levels" aria-label="Cấp độ luyện nghe">'+[1,2,3,4,5,6,79].map(n=>button(hskVocabLabel(n),"duckListenLevel",'data-id="'+n+'" aria-pressed="'+(n===level)+'"',n===level?"sm":"secondary sm")).join("")+'</nav><div class="duck-learning-layout"><section class="exercise-card panel duck-listen-room">'+(duckExtraLoading(l)||duckSharedListening(l))+'</section><aside class="duck-learning-side"><section class="panel duck-help-card"><h2>Danh sách bài nghe</h2><p class="hint-text">'+items.length+' bài · '+esc(hskVocabLabel(level))+'</p><div class="duck-listen-chapter-list">'+items.map(x=>'<button class="duck-v730-step '+(x.id===l.id?"is-active":"")+'" data-action="duckListenBook" data-book="'+x.id+'" aria-current="'+(x.id===l.id?"true":"false")+'"><span class="duck-v730-step-num">'+x.n+'</span><span><strong lang="zh-CN">'+esc(x.title)+'</strong><small>'+esc(x.titleVI||"")+' · '+(x.extra&&!duckLinked(x.id).ready?(duckLinkedProgress(x.id).extraPlanV821?.listenKeys?.length?duckV8Heard(x).length+'/'+duckLinkedProgress(x.id).extraPlanV821.listenKeys.length+' câu':'Mở bài để nghe'):duckListenDone(x)+'/'+duckListenItems(x).length+' câu')+'</small></span></button>').join("")+'</div></section></aside></div>';
}
/* V22: standalone grammar library. No chapter routes, shared stage flags or roadmap level changes. */
var duckGrammarFilter="",duckGrammarAnswers={};
function duckGrammarLevel(){const old=new URLSearchParams(location.hash.split("?")[1]||"").get("point"),target=old&&window.HSK_GRAMMAR_V25?.lookup(old),band=old&&/^(1|2|3|4|5|6|79):/.exec(old);return hskUILevel(target?.level??(band?Number(band[1]):undefined)??state.settings.grammarLevelV22??state.level);}
function duckGrammarKey(t){return String(t||"").normalize("NFKC").trim().replace(/\s+/g,"").replace(/\.{2,}|…+/g,"…");}
function duckGrammarID(level,title){return String(hskVocabLevel(level))+":"+duckGrammarKey(title);}
function duckGrammarLegacyCatalog(level){
 const map=new Map(),band=hskVocabLevel(level);
 function add(title,rule,cn,vi,quiz,legacy){
  title=String(title||"").trim();rule=String(rule||"").trim();if(!title||!rule)return;
  const id=duckGrammarID(level,title);if(!map.has(id))map.set(id,{id,title,level:band,rules:[],examples:[],quizzes:[],legacy:[]});
  const p=map.get(id);if(!p.rules.includes(rule))p.rules.push(rule);
  if(cn&&vi&&!p.examples.some(e=>e[0]===cn&&e[1]===vi))p.examples.push([cn,vi]);
  if(quiz&&Array.isArray(quiz.opts)&&quiz.opts.length>1&&quiz.opts[quiz.a]!==undefined&&!p.quizzes.some(q=>q.q===quiz.q))p.quizzes.push(quiz);
  if(Number.isInteger(legacy))p.legacy.push(legacy);
 }
 const legacyLevels=[1,1,1,1,2,2,1,3];
 GRAMMAR.forEach((g,i)=>{const lv=g.level??legacyLevels[i]??1;if(hskVocabLevel(lv)!==band)return;const title=g.level==null?g.title.split(":")[0]:g.title;add(title,g.hint,g.ex,g.vi,{q:g.q,opts:g.opts,a:g.a},i);});
 DUCK_LINKED_LESSONS.forEach(u=>{const lv=duckBook(u.id)?.level??u.level;if(hskVocabLevel(lv)!==band)return;(u.grammar||[]).forEach(g=>add(g[0],g[1],g[2],g[3]));});
 duckExtraUnits.forEach(u=>{if(hskVocabLevel(u.level)!==band)return;(u.grammar||[]).forEach(g=>add(g[0],g[1],g[2],g[3]));});
 return [...map.values()];
}
function duckGrammarCatalog(level){
 const band=hskVocabLevel(level),source=window.HSK_GRAMMAR_V25?.points||[],map=new Map(),covered=new Set();
 for(const p of source.filter(p=>p.level===band)){
  const id=duckGrammarID(level,p.title),aliases=(p.oldIds||[]).filter(x=>x!==id);
  map.set(id,{id,title:p.title,level:band,rules:[p.rule],examples:p.examples.slice(0,2),quizzes:[],legacy:[],aliases});
  covered.add(id);aliases.forEach(x=>covered.add(x));
 }
 // Share the reviewed roadmap's explicitly classified grammar. Keep lexical distinctions,
 // pronunciation and communication in their own lesson categories; never fuzzy-merge senses.
 for(const u of DUCK_LINKED_LESSONS.filter(x=>x.level===band)){
  const reviewed=window.HSK_CURRICULUM_V26?.get(u)||[];
  for(const p of reviewed){
   if(p.kind!=="grammar"||!p.title||!p.rule||p.examples?.length!==2)continue;
   const id=duckGrammarID(level,p.title);
   if(covered.has(id)||window.HSK_GRAMMAR_V25?.lookup(id))continue;
   map.set(id,{id,title:p.title,level:band,rules:[p.rule],examples:p.examples.map(e=>e.slice()),quizzes:[],legacy:[],aliases:[]});
   covered.add(id);
  }
 }
 return [...map.values()];
}
function duckGrammarDone(p){const store=state.settings.grammarMasteryV22||{};return !!store[p.id]||(p.aliases||[]).some(id=>!!store[id]);}
function duckGrammarArchive(level,all){const covered=new Set(all.flatMap(p=>[p.id,...(p.aliases||[])]));const items=duckGrammarLegacyCatalog(level).filter(p=>!covered.has(p.id));if(!items.length)return "";return '<details class="panel duck-grammar-archive"><summary>Tài liệu tham khảo cũ ('+items.length+' mục)</summary><p class="hint-text">Các mục phát âm, cách nói hoặc mẫu cũ chưa được chuẩn hóa theo quy tắc 2 ví dụ. Giữ nguyên để tham khảo, không tính vào tổng số cấu trúc mới.</p>'+items.map(p=>'<div class="duck-grammar-archive-item"><strong>'+esc(p.title)+'</strong>'+p.rules.map(t=>'<p>'+esc(t)+'</p>').join("")+p.examples.map(e=>'<p lang="zh-CN">'+esc(e[0])+'</p><small>'+esc(e[1])+'</small>').join("")+'</div>').join("")+'</details>';}

function duckGrammarQuestion(p,all){
 if(p.quizzes.length)return p.quizzes[0];
 const right=p.rules[0],wrong=[...new Set(all.filter(x=>x.id!==p.id).flatMap(x=>x.rules.slice(0,1)))].filter(x=>x!==right).slice(0,3);
 if(!wrong.length)return null;const opts=wrong.slice(),a=[...p.id].reduce((n,c)=>n+c.codePointAt(0),0)%(opts.length+1);opts.splice(a,0,right);return {q:"Chọn cách dùng phù hợp với cấu trúc "+p.title,opts,a};
}
function duckGrammarSelected(){const id=new URLSearchParams(location.hash.split("?")[1]||"").get("point");if(!id)return null;const target=window.HSK_GRAMMAR_V25?.lookup(id),level=target?.level??duckGrammarLevel(),key=target?duckGrammarID(level,target.title):id;return duckGrammarCatalog(level).find(p=>p.id===key||p.aliases.includes(id))||null;}
function duckGrammarSearchText(p){return hskSearchNormalize([p.title,...p.rules,...p.examples.flat()].join(" "));}
function duckGrammarCards(all){const q=hskSearchNormalize(duckGrammarFilter),items=all.filter(p=>!q||duckGrammarSearchText(p).includes(q));return '<div class="duck-grammar-count">'+items.length+' / '+all.length+' cấu trúc</div><div class="duck-grammar-grid">'+items.map(p=>'<article class="panel duck-grammar-card"><div class="duck-grammar-card-top"><span class="duck-caption">'+esc(hskVocabLabel(p.level))+' · '+p.examples.length+' ví dụ</span><span class="duck-grammar-mark">'+(duckGrammarDone(p)?"Đã luyện":"")+'</span></div><h2 lang="zh-CN">'+esc(p.title)+'</h2><p>'+esc(p.rules[0])+'</p>'+'<div class="duck-grammar-card-actions">'+button(duckGrammarDone(p)?"Ôn lại":"Học cấu trúc","duckGrammarPoint",'data-point="'+esc(p.id)+'"',"secondary")+'</div></article>').join("")+'</div>'+(!items.length?'<p class="hint-text">Không tìm thấy cấu trúc phù hợp.</p>':"");}
function grammarPage(){
 const level=duckGrammarLevel(),all=duckGrammarCatalog(level),p=duckGrammarSelected(),done=all.filter(duckGrammarDone).length;
 const tabs=[1,2,3,4,5,6,7].map(n=>button(hskVocabLabel(n),"duckGrammarLevel",'data-id="'+n+'" aria-pressed="'+(n===level)+'"',n===level?"sm":"secondary sm")).join("");
 const top=head("Ngữ pháp tiếng Trung","Tra cứu theo cấp độ HSK. Mỗi cấu trúc có 2 ví dụ song ngữ ngắn gọn.")+'<nav class="duck-v730-levels duck-grammar-levels" aria-label="Chọn cấp độ ngữ pháp">'+tabs+'</nav>';
 if(p){const quiz=duckGrammarQuestion(p,all),answer=duckGrammarAnswers[p.id],answered=Number.isInteger(answer),pos=all.findIndex(x=>x.id===p.id),next=all[pos+1],prev=all[pos-1];return '<div class="duck-grammar-library">'+top+'<div class="duck-grammar-detail-nav">'+button("← Tất cả cấu trúc","duckGrammarBack","","secondary sm")+'<span>'+esc(hskVocabLabel(level))+' · '+(pos+1)+' / '+all.length+'</span></div><section class="panel duck-grammar-detail"><span class="duck-caption">CẤU TRÚC NGỮ PHÁP</span><h2 lang="zh-CN">'+esc(p.title)+'</h2><h3>Cách dùng</h3>'+p.rules.map(t=>'<p>'+esc(t)+'</p>').join("")+(p.examples.length?'<h3>Ví dụ minh họa ('+p.examples.length+')</h3>'+p.examples.map((e,i)=>'<div class="duck-grammar-example duck-grammar-numbered"><span class="duck-grammar-example-no">'+String(i+1).padStart(2,"0")+'</span><div><strong lang="zh-CN">'+esc(e[0])+'</strong><small>'+esc(e[1])+'</small></div>'+button("Nghe","duckGrammarSpeak",'data-sentence="'+esc(e[0])+'" aria-label="Nghe ví dụ '+(i+1)+'"',"secondary sm")+'</div>').join(""):"")+'</section>'+(quiz?'<section class="panel duck-grammar-detail"><h3>Luyện tập</h3><p>'+esc(quiz.q)+'</p><div class="quiz-answers">'+quiz.opts.map((o,i)=>'<button class="answer '+(answered?(i===quiz.a?"correct":i===answer?"wrong":""):"")+'" data-action="duckGrammarAnswer" data-id="'+i+'" '+(answered?"disabled":"")+'>'+String.fromCharCode(65+i)+'. '+esc(o)+'</button>').join("")+'</div>'+(answered?'<div class="feedback '+(answer===quiz.a?"":"error")+'"><strong>'+(answer===quiz.a?"Chính xác!":"Chưa đúng.")+'</strong><p>'+esc(quiz.opts[quiz.a])+'</p><p>'+esc(p.rules[0])+'</p></div>'+button("Làm lại","duckGrammarRetry","","secondary sm"):"")+'</section>':"")+'<div class="duck-grammar-detail-nav">'+(prev?button("← Cấu trúc trước","duckGrammarPoint",'data-point="'+esc(prev.id)+'"',"secondary"):"")+(next?button("Cấu trúc tiếp theo →","duckGrammarPoint",'data-point="'+esc(next.id)+'"',""):"")+'</div></div>';}
 return '<div class="duck-grammar-library">'+top+'<section class="panel duck-grammar-summary"><div><span class="duck-caption">THƯ VIỆN NGỮ PHÁP</span><h2>'+esc(hskVocabLabel(level))+'</h2><p>'+done+' / '+all.length+' cấu trúc đã luyện</p><p class="hint-text">'+all.reduce((n,p)=>n+p.examples.length,0)+' ví dụ song ngữ</p>'+duckMeter(done,all.length)+'</div><div><label for="duckGrammarSearch">Tìm cấu trúc hoặc cách dùng</label><input class="field" id="duckGrammarSearch" placeholder="Ví dụ: 是, 因为, câu hỏi..." value="'+esc(duckGrammarFilter)+'"></div></section><div id="duckGrammarCards">'+(all.length?duckGrammarCards(all):'<p class="hint-text">Chưa tải được thư viện ngữ pháp. Hãy tải lại trang.</p>')+'</div><p class="hint-text">Phân cấp phục vụ học tập, không phải danh mục ngữ pháp HSK chính thức đã được chứng nhận.</p>'+'</div>';
}
function grammarQuizPage(){return grammarPage();}
function examData(){return window.HSKFixedExamData||{books:[],collection:[]};}
function examHistory(){return Array.isArray(state.examAttempts)?state.examAttempts:[];}
function examBook(code){return examData().books.find(b=>b.code===code);}
function examLabel(b){return b?'Đề '+String(b.number).padStart(2,'0'):'Đề đã lưu';}
function examTitle(b){return b?'HSK '+b.level+' · '+examLabel(b):'Đề đã lưu';}
function examSource(url,label){return "";}
function examDraftMap(){
 if(!state.examDrafts||typeof state.examDrafts!=="object")state.examDrafts={};
 const old=state.examDraft;
 if(old?.code&&!state.examDrafts[old.code+":"+old.mode])state.examDrafts[old.code+":"+old.mode]=old;
 return state.examDrafts;
}
function examDraftSave(){if(exam){examDraftMap()[exam.code+":"+exam.mode]=exam;state.examDraft=exam;}save();}
function examDraftDelete(){if(exam)delete examDraftMap()[exam.code+":"+exam.mode];state.examDraft=null;}
function examPracticeSetup(label,minutes,existing,begin,allowMock=false){
 document.getElementById("duck-exam-setup")?.close();
 const dialog=document.createElement("dialog"),focus=document.activeElement;
 dialog.id="duck-exam-setup";dialog.className="duck-exam-setup";dialog.setAttribute("aria-labelledby","duck-exam-setup-title");
 const choice=(name,value,title,desc,checked=false)=>'<label class="duck-exam-time-choice"><input type="radio" name="'+name+'" value="'+value+'" '+(checked?"checked":"")+'><span><strong>'+title+'</strong><small>'+desc+'</small></span></label>';
 const saved=existing?.practice!==undefined||existing?.mock!==undefined?existing:{practice:existing};
 dialog.innerHTML='<form class="duck-exam-setup-form"><div class="duck-exam-setup-head"><span class="exam-paper-icon">'+ic("clipboard")+'</span><div><span class="duck-caption">LUYỆN ĐỀ HSK</span><h2 id="duck-exam-setup-title">Thiết lập làm đề</h2><p>'+esc(label)+'</p></div><button type="button" class="duck-exam-setup-close" aria-label="Đóng">×</button></div><div class="duck-exam-setup-body"><fieldset><legend><span class="duck-exam-step">01</span> Thời gian làm bài</legend>'+choice("timing","unlimited","Không giới hạn","Không hiển thị đồng hồ.",true)+choice("timing","standard","Theo thời gian đề gốc",minutes+" phút · Đếm ngược theo đề.")+choice("timing","custom","Tùy chỉnh thời gian","Tự đặt mục tiêu từ 1–600 phút.")+'<div class="duck-exam-custom" hidden><label for="duck-exam-minutes">Số phút</label><input id="duck-exam-minutes" class="field" type="number" min="1" max="600" step="1" value="'+minutes+'" disabled><span>phút</span></div></fieldset><fieldset><legend><span class="duck-exam-step">02</span> Thời điểm xem đáp án</legend>'+choice("feedback","immediate","Ngay sau mỗi câu","Biết đúng/sai ngay; câu đã chấm được khóa.",true)+choice("feedback","submit","Sau khi nộp bài","Giấu kết quả khi làm, được đổi lựa chọn trước khi nộp.")+'</fieldset></div><div class="duck-exam-setup-note" aria-live="polite"><strong>Thiết lập của bạn</strong><p data-setup-note></p><small>Câu chưa có đáp án hoặc câu tự luận cần tự đối chiếu.</small></div>'+((saved.practice||saved.mock)?'<div class="duck-exam-saved-note">Có bài đang làm trên thiết bị này. Tiếp tục bài cũ để giữ câu trả lời và thiết lập trước đó.</div>':'')+'<div class="duck-exam-setup-actions"><button type="button" class="btn secondary" data-setup-cancel>Hủy</button><button type="button" class="btn secondary" data-setup-resume hidden>Tiếp tục bài cũ</button><button type="submit" class="btn">Bắt đầu làm đề</button></div></form>';
 const form=dialog.querySelector("form"),custom=dialog.querySelector(".duck-exam-custom"),input=dialog.querySelector("#duck-exam-minutes"),note=dialog.querySelector("[data-setup-note]"),resumeBtn=dialog.querySelector("[data-setup-resume]");
 function selectedMode(){return form.elements.feedback.value==="submit"?"mock":"practice";}
 function refresh(){
 const timing=form.elements.timing.value,on=timing==="custom",delayed=selectedMode()==="mock";custom.hidden=!on;input.disabled=!on;input.required=on;
 note.textContent=(timing==="unlimited"?"Không giới hạn thời gian.":(timing==="standard"?minutes:input.value)+" phút. "+(delayed?"Hết giờ tự nộp, không tạm dừng.":"Được tạm dừng; hết giờ vẫn làm tiếp."))+" "+(delayed?"Chỉ hiện kết quả sau khi nộp bài.":"Hiện đúng/sai ngay ở câu có đáp án.");
 resumeBtn.hidden=!saved[selectedMode()];
 }
 form.addEventListener("change",e=>{refresh();if(e.target?.name==="timing"&&form.elements.timing.value==="custom")input.focus();});input.addEventListener("input",refresh);refresh();
 function close(){dialog.close();}
 dialog.querySelector(".duck-exam-setup-close").onclick=close;dialog.querySelector("[data-setup-cancel]").onclick=close;
 resumeBtn.addEventListener("click",()=>{const mode=selectedMode();if(!saved[mode])return;close();begin(null,true,mode);});
 form.onsubmit=e=>{e.preventDefault();const timing=form.elements.timing.value,limit=timing==="unlimited"?0:timing==="standard"?minutes:Number(input.value),mode=selectedMode();if(timing==="custom"&&(!Number.isInteger(limit)||limit<1||limit>600)){input.reportValidity();return;}if(saved[mode]&&!confirm("Bắt đầu lượt mới sẽ thay bài đang làm của chế độ này. Tiếp tục?"))return;close();begin({timing,limitMinutes:limit},false,mode);};
 dialog.addEventListener("close",()=>{dialog.remove();if(focus?.isConnected)focus.focus();});dialog.addEventListener("click",e=>{if(e.target===dialog)close();});document.body.append(dialog);dialog.showModal();
}
function examLimit(b){return Math.max(0,Number(exam.limitMinutes??(exam.mode==="mock"?b.minutes:0))||0);}
function examSeconds(){if(!exam?.start)return 0;return Math.max(0,Math.floor(((exam.pausedAt||Date.now())-exam.start-(exam.pauseMs||0))/1000));}
function examClockHtml(b){if(!examLimit(b))return "";return '<div class="duck-exam-timing"><span class="exam-clock" id="examClock">--:--</span>'+(exam.mode==="practice"?'<button type="button" class="btn secondary sm" data-action="examPause" id="examPause" '+(exam.start?"":"disabled")+'>'+(exam.pausedAt?"Tiếp tục giờ":"Tạm dừng giờ")+'</button>':'')+'<small id="examTimeNotice" role="status"></small></div>';}
function examTogglePause(){if(!exam||exam.mode!=="practice"||!examLimit(examBook(exam.code))||!exam.start)return;if(exam.pausedAt){exam.pauseMs=(exam.pauseMs||0)+Date.now()-exam.pausedAt;exam.pausedAt=0;}else exam.pausedAt=Date.now();examDraftSave();updateClock();}
function advancedBegin(paper,mode,settings,resume,review){if(exam){examDraftSave();exam=null;}window.HSKAdvancedRoom.exit();window.HSKAdvancedRoom.start(paper,7,mode,settings,resume,review);go("exam");window.scrollTo(0,0);}

var duckExamFilter="all";
function examPage(){
 var library=new URLSearchParams(location.hash.split("?")[1]||"").get("library")==="1";
 if(!library&&window.HSKAdvancedRoom?.active())return window.HSKAdvancedRoom.render();
 if(!library&&!exam&&state.examDraft&&examBook(state.examDraft.code)?.parts)exam=state.examDraft;
 if(!library&&exam)return examRunning()+(examNativeHas(examBook(exam.code))?"":'<div class="exam-actions" style="margin-top:12px">'+button("Về kho đề (giữ bài đang làm)","examLibrary","","secondary sm")+'</div>');
 var level=hskUILevel(Number(state.settings.examLevelV807)||state.level),all=examData().books,items=all.filter(b=>b.level===level),history=examHistory(),ready=items.filter(b=>b.key).length,done=items.filter(b=>history.some(r=>r.code===b.code)).length;
 var nativeCount=items.filter(b=>examNativeHas(b)).length; var top=head("Luyện đề HSK","Chọn cấp độ, chọn đề và thiết lập thời gian làm bài theo mục tiêu của bạn.")+'<div class="exam-levels" aria-label="Chọn cấp độ">'+[1,2,3,4,5,6,7].map(n=>{var chosen=n===7?level>=7:level===n;return button(n===7?"HSK 7–9":"HSK "+n,"examLevel",'data-id="'+n+'" aria-pressed="'+chosen+'"',"exam-level "+(chosen?"chosen":"secondary"));}).join("")+'</div>';

 if(level>=7){
 var advanced=examData().advancedPapers||[],getHistory=p=>window.HSKAdvancedRoom?.historyInfo(p)||{},finished=advanced.filter(p=>getHistory(p).finished).length,shown=advanced.filter(p=>duckExamFilter==="all"||duckExamFilter==="scored"||duckExamFilter==="done"&&getHistory(p).finished||duckExamFilter==="new"&&!getHistory(p).finished);
 var intro='<section class="panel exam-intro exam-library-intro"><div><span class="exam-kicker">KHO ĐỀ · HSK 7–9</span><h2>Luyện thi HSK 7–9</h2><p>Một kho đề chung cho HSK 7–9, không chia thành ba kho trùng lặp. Mỗi bộ có 98 câu, 210 phút và audio gốc riêng. Chấm câu khách quan; phần trả lời mở tự đối chiếu.</p></div><div class="exam-library-stats"><div><strong>'+advanced.length+'</strong><small>Bộ đề</small></div><div><strong>'+advanced.length+'</strong><small>Chấm nghe/đọc</small></div><div><strong>'+finished+'</strong><small>Đã làm</small></div></div></section><p class="exam-coverage-note">Phòng thi PDF: '+advanced.length+' / '+advanced.length+' bộ. Mỗi bộ đề có PDF riêng, đọc cuộn dọc trong phòng thi.</p>';
 var cards='<div class="exam-library-heading"><div><h2>Danh sách đề thi</h2><p>'+shown.length+' / '+advanced.length+' bộ đề</p></div><div class="duck-exam-filters">'+[["all","Tất cả"],["new","Chưa làm"],["done","Đã làm"],["scored","Có đáp án"]].map(x=>button(x[1],"duckExamFilter",'data-value="'+x[0]+'"',duckExamFilter===x[0]?"sm":"secondary sm")).join("")+'</div></div><div class="exam-cards">'+shown.map(p=>{var h=getHistory(p);return '<article class="panel exam-card" data-advanced-paper="'+p.number+'"><div class="exam-card-top"><span class="exam-paper-icon">'+ic("clipboard")+'</span></div><h2>Đề '+String(p.number).padStart(2,"0")+'</h2><div class="exam-card-meta"><span>98 câu</span><span>210 phút</span></div><div class="exam-card-history"><span>'+(h.finished?"Đã làm 1 lần":h.count?"Đang làm "+h.count+"/98 câu":"Chưa làm đề")+'</span>'+(h.finished?'<strong>'+esc(h.score||"Đã lưu")+'</strong>':"")+'</div><div class="exam-actions">'+button("Làm đề "+ic("arrow"),"advancedPracticeSetup",'data-id="'+p.number+'" aria-haspopup="dialog"',"exam-open-setup")+'</div></article>';}).join("")+'</div>';
 return top+intro+cards+(!shown.length?'<div class="panel empty">Không có đề phù hợp với bộ lọc.</div>':'')+'<section class="panel exam-history"><h2>Lịch sử làm đề</h2>'+(finished?advanced.filter(p=>getHistory(p).finished).map(p=>'<div class="exam-history-row"><b>Đề '+String(p.number).padStart(2,"0")+'</b><span>'+esc(getHistory(p).score||"Đã lưu")+'</span>'+button("Xem lại","advancedStart",'data-id="'+p.number+'" data-mode="'+(getHistory(p).mode||"practice")+'" data-review="1"',"secondary sm")+'</div>').join(""):'<p>Chưa có bài thi đã nộp.</p>')+'</section>';
 }
 var intro='<section class="panel exam-intro exam-library-intro"><div><span class="exam-kicker">KHO ĐỀ · HSK 2.0</span><h2>Luyện thi HSK '+level+'</h2><p>Kho đề cố định HSK 2.0. Mỗi mã đề có tài liệu riêng. HSK 1–6 dùng phòng thi với PDF riêng của từng đề. Phần viết và đề thiếu đáp án được lưu để tự đối chiếu.</p></div><div class="exam-library-stats"><div><strong>'+items.length+'</strong><small>Bộ đề</small></div><div><strong>'+ready+'</strong><small>Chấm nghe/đọc</small></div><div><strong>'+done+'</strong><small>Đã làm</small></div></div></section><p class="exam-coverage-note">Phòng thi PDF: '+nativeCount+' / '+items.length+' bộ. '+(nativeCount===items.length?"Tài liệu PDF sẵn sàng đọc trực tiếp.":"Một số đề có thể chưa khả dụng.")+'</p>';
 var shown=items.filter(function(b){return duckExamFilter==="all"||(duckExamFilter==="done"&&history.some(function(h){return h.code===b.code;}))||(duckExamFilter==="new"&&!history.some(function(h){return h.code===b.code;}))||(duckExamFilter==="scored"&&b.key);});
 var cards='<div class="exam-library-heading"><div><h2>Danh sách đề thi</h2><p>'+shown.length+' / '+items.length+' bộ đề</p></div><div class="duck-exam-filters">'+[["all","Tất cả"],["new","Chưa làm"],["done","Đã làm"],["scored","Có đáp án"]].map(function(x){return button(x[1],"duckExamFilter",'data-value="'+x[0]+'"',duckExamFilter===x[0]?"sm":"secondary sm");}).join("")+'</div></div><div class="exam-cards">'+shown.map(function(b){var prev=history.filter(x=>x.code===b.code),idx=all.indexOf(b),last=prev[0];return '<article class="panel exam-card" data-exam-code="'+esc(b.code)+'"><div class="exam-card-top"><span class="exam-paper-icon">'+ic("clipboard")+'</span>'+(b.key&&examNativeHas(b)?'':'<span class="exam-status '+(b.key?"verified":"")+'">'+(examNativeHas(b)?"Tự đối chiếu":b.key?"Chấm nghe/đọc":"Chưa khả dụng")+'</span>')+'</div><h2>'+esc(examLabel(b))+'</h2><div class="exam-card-meta">'+(b.parts?'<span>'+b.parts.reduce((a,n)=>a+n,0)+' câu</span><span>'+b.minutes+' phút</span>':'<span>Nội dung bài thi</span>')+'</div><div class="exam-card-history">'+(last?'<span>Đã làm '+prev.length+' lần</span><strong>'+(last.unscored?'Đã lưu':last.correct+'/'+last.total)+'</strong>':'<span>Chưa làm đề</span>')+'</div><div class="exam-actions">'+((b.key||examNativeHas(b))?button("Làm đề "+ic("arrow"),"examPracticeSetup",'data-id="'+idx+'" aria-haspopup="dialog"',"exam-open-setup"):'<span class="small-note">Chưa phát hành</span>')+'</div>'+(b.key?"":'<p class="small-note">Đề này chưa hỗ trợ chấm điểm tự động.</p>')+'</article>';}).join("")+'</div>';
 return top+intro+cards+(!shown.length?'<div class="panel empty">Không có đề phù hợp với bộ lọc.</div>':'')+'<section class="panel exam-history"><h2>Lịch sử làm đề</h2>'+(history.length?history.slice(0,10).map((r,i)=>'<div class="exam-history-row"><b>'+esc(examTitle(examBook(r.code)))+'</b><span>'+esc(r.mode==="mock"?"Chấm sau khi nộp":"Chấm ngay")+' · '+esc(r.date)+'</span><strong>'+(r.unscored?'Đã lưu':r.correct+'/'+r.total)+'</strong>'+button("Xem","examReview",'data-id="'+i+'"',"sm secondary")+'</div>').join(""):'<p class="small-note">Chưa có lượt làm đề cố định.</p>')+'</section>';
}
function examOptions(level,n){
 var rules={1:[[5,"√×"],[10,"ABC"],[15,"ABCDEF"],[20,"ABC"],[25,"√×"],[40,"ABCDEF"]],2:[[10,"√×"],[15,"ABCDEF"],[20,"ABCDE"],[35,"ABC"],[45,"ABCDEF"],[50,"√×"],[55,"ABCDEF"],[60,"ABCDE"]],3:[[5,"ABCDEF"],[10,"ABCDE"],[20,"√×"],[40,"ABC"],[45,"ABCDEF"],[50,"ABCDE"],[60,"ABCDEF"],[70,"ABC"]],4:[[10,"√×"],[45,"ABCD"],[55,"ABCDEF"],[65,"ABC ACB BAC BCA CAB CBA"],[85,"ABCD"]],5:[[90,"ABCD"]],6:[[70,"ABCD"],[80,"ABCDE"],[100,"ABCD"]]};
 var r=(rules[level]||[]).find(x=>n<=x[0]);return r?(r[1].includes(" ")?r[1].split(" "):Array.from(r[1])):[];
}
function examPreview(url){var m=String(url||"").match(/^https:\/\/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)\//);return m?"https://drive.google.com/file/d/"+m[1]+"/preview":"";}
function examMedia(b){return '<section class="panel exam-media"><h2>Nội dung bài thi chưa khả dụng</h2><p>Vui lòng chọn một bài thi có hỗ trợ luyện tập trực tiếp.</p>'+button("Về kho đề","nav",'data-to="exam"',"secondary")+'</section>';}
function examRenderAnswers(){
 var b=exam&&examBook(exam.code),shell=document.querySelector(".exam-native-shell:not(.exam-advanced-shell)");
 if(!b)return;
 if(examNativeHas(b)){
  if(urlPage()!=="exam"||!shell||shell.dataset.code!==b.code)return;
  var oldAnswers=shell.querySelector(".exam-independent-answers"),tpl=document.createElement("template");
  tpl.innerHTML=examNativeRunning(b);
  var newAnswers=tpl.content.querySelector(".exam-independent-answers"),paper=oldAnswers?.querySelector(".exam-native-paper"),nextPaper=newAnswers?.querySelector(".exam-native-paper"),nav=oldAnswers?.querySelector(".exam-native-nav"),nextNav=newAnswers?.querySelector(".exam-native-nav");
  if(!paper||!nextPaper||!nav||!nextNav)return;
  var active=document.activeElement,focusAction=active?.dataset?.action,focusValue=active?.dataset?.value;
  var oldPdf=paper.querySelector(".duck-pdf-reader"),newSlot=nextPaper.querySelector("[data-question-content]"),pdfScroll=oldPdf?.querySelector("[data-pdf-scroll]"),pdfTop=pdfScroll?.scrollTop,pdfLeft=pdfScroll?.scrollLeft;if(oldPdf&&newSlot){newSlot.append(oldPdf);}
  paper.replaceWith(nextPaper);if(pdfScroll){pdfScroll.scrollTop=pdfTop;pdfScroll.scrollLeft=pdfLeft;}
  var oldButtons=nav.querySelectorAll("[data-action=examJump]"),newButtons=nextNav.querySelectorAll("[data-action=examJump]");
  oldButtons.forEach((button,i)=>{var next=newButtons[i];if(next){button.className=next.className;button.setAttribute("aria-current",next.getAttribute("aria-current"));}});
  var count=nav.querySelector(".exam-native-nav-head strong"),newCount=nextNav.querySelector(".exam-native-nav-head strong");if(count&&newCount)count.textContent=newCount.textContent;
  var bar=nav.querySelector(".bar span"),newBar=nextNav.querySelector(".bar span");if(bar&&newBar)bar.style.width=newBar.style.width;
  var scroll=nav.querySelector(".exam-native-nav-scroll"),current=nav.querySelector(".exam-number.current");
  if(scroll&&current){var area=scroll.getBoundingClientRect(),item=current.getBoundingClientRect();if(item.bottom>area.bottom)scroll.scrollTop+=item.bottom-area.bottom+8;else if(item.top<area.top)scroll.scrollTop-=area.top-item.top+8;}
  updateClock();if(!exam)return;window.HSKExamNative.refreshAnswers(exam.code,examNativeReady);
  if(focusAction&&active&&!active.isConnected){var target=Array.from(nextPaper.querySelectorAll("[data-action]")).find(x=>x.dataset.action===focusAction&&(focusValue===undefined||x.dataset.value===focusValue));if(target&&!target.disabled)target.focus({preventScroll:true});}
  return;
 }
 var room=document.querySelector(".exam-room");if(urlPage()==="exam"&&room){var tpl=document.createElement("template");tpl.innerHTML=examRunning();var next=tpl.content.querySelector(".exam-room");if(next){room.replaceWith(next);updateClock();return;}}render();
}
function examSanitize(b){if(!exam||!b)return;var changed=false;exam.answers=exam.answers.map(function(a,i){var opts=examOptions(b.level,i+1);if(opts.length&&a&&!opts.includes(a)){changed=true;return "";}return a;});if(changed)examDraftSave();}
function examNativeHas(b){return !!(b&&window.HSKExamNative&&window.HSKExamNative.has(b.code));}
function examNativeCanvas(parts){return (parts||[]).map(r=>'<canvas class="exam-crop" data-crop="'+esc(JSON.stringify(r))+'" role="img" aria-label="Nội dung trích từ đề gốc"></canvas>').join("");}
function examNativeReady(code){if(!exam||exam.code!==code||urlPage()!=="exam")return;if(!exam.start){exam.start=Date.now();examDraftSave();}var submit=document.querySelector(".exam-native-actions [data-action=finishExam]");if(submit)submit.disabled=false;updateClock();}
function examNativeRunning(b){
 var i=exam.index,k=b.key?.[i],value=exam.answers[i],practice=exam.mode==="practice",total=exam.answers.length,count=exam.answers.filter(Boolean).length,q=window.HSKExamNative.question(b.code,i+1),opts=examOptions(b.level,i+1),ready=window.HSKExamNative.ready(b.code),past=practice&&!!value&&!!k;
 var source='<div class="exam-native-audio"><div class="exam-native-audio-title"><strong>Bài nghe · 听力</strong><small>Phát bài nghe của đề</small></div><audio id="examNativeAudio" controls preload="none" aria-label="Audio nghe đề '+esc(examLabel(b))+'"></audio><div class="exam-audio-error" data-audio-error hidden><small class="exam-file-audio"></small><button type="button" class="btn secondary sm" data-audio-retry>Tải lại âm thanh</button></div></div>';
 var answers=opts.length?'<div class="exam-answer-grid exam-native-options '+(opts.length===2?"boolean":"")+'">'+opts.map(function(o,j){var cls=past?(o===k?"correct":o===value?"wrong":""):(o===value?"selected":"");return '<button class="answer exam-native-option '+cls+'" data-action="examPick" data-value="'+esc(o)+'" aria-pressed="'+(o===value)+'" '+(past?'disabled':'data-native-enable disabled')+'><span class="exam-choice-label">'+esc(o==="√"?"✓ Đúng":o==="×"?"✕ Sai":o)+'</span></button>';}).join("")+'</div>':'<label class="exam-input-label" for="examText">Bài viết của bạn · chưa chấm tự động</label><textarea id="examText" class="field" rows="6" maxlength="5000" data-native-enable disabled>'+esc(value)+'</textarea>';
 var nav='<aside class="panel exam-nav exam-native-nav"><div class="exam-native-nav-head"><h2>Danh sách câu hỏi</h2><strong>'+count+'/'+total+'</strong></div><div class="bar"><span style="width:'+pct(count,total)+'%"></span></div><div class="exam-native-nav-scroll">'+["Nghe · 听力","Đọc · 阅读","Viết · 书写"].map(function(name,p){if(!b.parts[p])return "";return '<h3>'+name+'</h3><div class="exam-number-grid">'+Array.from({length:b.parts[p]},(_,j)=>{var n=b.parts.slice(0,p).reduce((x,y)=>x+y,0)+j;return '<button class="exam-number '+(exam.answers[n]?"filled ":"")+(n===i?"current":"")+'" data-action="examJump" data-id="'+n+'" aria-label="Câu '+(n+1)+'" aria-current="'+(n===i?"true":"false")+'">'+(n+1)+'</button>';}).join("")+'</div>';}).join("")+'</div><div class="exam-native-legend"><span><i></i> Chưa làm</span><span><i class="done"></i> Đã làm</span><span><i class="active"></i> Đang chọn</span></div><div class="exam-actions">'+button("Về kho đề","examLibrary","","secondary")+button("Thoát đề","examExit","","secondary sm")+'</div></aside>';
 return head(examTitle(b)+" · "+(practice?"Chấm ngay":"Chấm sau khi nộp"),"Đọc đề PDF và chọn đáp án ngay trên web.")+'<div class="exam-native-shell" data-code="'+esc(b.code)+'">'+source+ '<div class="exam-room exam-native-room exam-independent-room exam-question-mode"><div class="exam-independent-answers"><section class="panel exam-paper exam-native-paper" data-question="'+(i+1)+'"><div class="exam-card-top"><span class="exam-native-label">'+q.part+' · '+(i<b.parts[0]?"听力":i<b.parts[0]+b.parts[1]?"阅读":"书写")+' · CÂU '+(i+1)+'/'+total+'</span>'+examClockHtml(b)+'</div><div class="exam-question-progress"><div class="bar"><span style="width:'+pct(i+1,total)+'%"></span></div></div><h2>Câu '+(i+1)+'</h2><p class="exam-instruction">'+esc(q.instruction)+'</p><div class="exam-question-content" data-question-content aria-live="polite"></div>'+answers+(past?'<div class="feedback '+(value===k?"":"error")+'">'+(value===k?"✓ Chính xác":"Chưa chính xác · Đáp án: "+esc(k))+'</div>':'')+'<div class="exam-actions exam-native-actions">'+button("Câu trước","prevExam",i===0?"disabled":"","secondary")+button("Câu tiếp theo","nextExam",i===total-1?"disabled":"","secondary")+button("Nộp bài","finishExam",ready&&exam.start?"":"disabled","")+'</div></section>'+nav+'</div></div></div>';
}
function examRunning(){var b=examBook(exam.code);if(!b){exam=null;state.examDraft=null;save();return examPage();}examSanitize(b);if(examNativeHas(b))return examNativeRunning(b);var i=exam.index,k=b.key[i],value=exam.answers[i],practice=exam.mode==="practice",count=exam.answers.filter(Boolean).length,part=i<b.parts[0]?"Nghe":i<b.parts[0]+b.parts[1]?"Đọc":"Viết",opts=examOptions(b.level,i+1),total=exam.answers.length;
 return head(examTitle(b)+" · "+(practice?"Chấm ngay":"Chấm sau khi nộp"),"Đọc đề và chọn đáp án tương ứng.")+examMedia(b)+'<div class="exam-room"><section class="panel exam-paper"><div class="exam-card-top"><span class="pill">'+part+' · Câu '+(i+1)+'/'+total+'</span>'+examClockHtml(b)+'</div><p class="small-note">Đối chiếu câu đang làm với đề gốc ở trên. Chỉ hiển thị phương án thuộc đúng dạng câu.</p><h2>Câu '+(i+1)+'</h2>'+(opts.length?'<div class="exam-answer-grid">'+opts.map(function(o){var cls=practice&&value?(o===k?"correct":o===value?"wrong":""):(o===value?"selected":"");return '<button class="answer '+cls+'" data-action="examPick" data-value="'+o+'" '+(practice&&value?"disabled":"")+'>'+esc(o==="√"?"Đúng (√)":o==="×"?"Sai (×)":o)+'</button>';}).join("")+'</div>':'<label class="exam-input-label" for="examText">'+(k?"Nhập thứ tự chữ cái theo đề (ví dụ ABC)":"Nhập bài viết của bạn; phần này tự đối chiếu, chưa chấm tự động")+'</label><textarea id="examText" class="field" rows="'+(k?2:5)+'" maxlength="5000">'+esc(value)+'</textarea>')+(practice&&value&&k&&opts.length?'<div class="feedback '+(value===k?"":"error")+'">'+(value===k?"✓ Chính xác":"Chưa chính xác · Đáp án: "+esc(k))+'</div>':'')+'<div class="exam-actions">'+button("Câu trước","prevExam",i===0?"disabled":"","secondary")+button("Câu tiếp theo","nextExam",i===total-1?"disabled":"","secondary")+button("Nộp bài","finishExam","","")+'</div></section><aside class="panel exam-nav"><h2>Phiếu trả lời</h2><p>'+count+'/'+total+' câu đã nhập</p><div class="bar"><span style="width:'+pct(count,total)+'%"></span></div>'+["Nghe","Đọc","Viết"].map(function(name,p){var start=b.parts.slice(0,p).reduce((a,n)=>a+n,0);return b.parts[p]?'<h3>'+name+'</h3><div class="exam-number-grid">'+Array.from({length:b.parts[p]},(_,j)=>{var n=start+j;return '<button class="exam-number '+(exam.answers[n]?"filled ":"")+(n===i?"current":"")+'" data-action="examJump" data-id="'+n+'" aria-label="Câu '+(n+1)+'" aria-current="'+(n===i?"true":"false")+'">'+(n+1)+'</button>';}).join("")+'</div>':"";}).join("")+'<div class="exam-actions">'+button("Thoát đề","examExit","","secondary")+'</div></aside></div>';
}
function examResultPage(){var r=examHistory()[state.examReviewIndex||0];if(!r)return examPage();var b=examBook(r.code);if(r.unscored)return head("Bài làm · "+examTitle(b),"Đề này chưa hỗ trợ chấm điểm tự động.")+'<section class="panel quiz-result"><h2>Đã lưu bài làm</h2><p>Bài làm đã được lưu để bạn tự đánh giá.</p>'+""+'<div class="exam-actions">'+button("Về kho đề","nav",'data-to="exam"',"secondary")+'</div></section><section class="panel exam-history"><h2>Câu trả lời đã lưu</h2>'+r.answers.map((v,i)=>'<div class="exam-history-row"><b>Câu '+(i+1)+'</b><span>'+esc(v||"Chưa trả lời")+'</span></div>').join("")+'</section>';return head("Kết quả · "+examTitle(b),"Kết quả luyện tập, không quy đổi thành điểm HSK chính thức.")+'<section class="panel quiz-result"><span class="pill">'+(r.mode==="mock"?"Chấm sau khi nộp":"Chấm ngay")+'</span><div class="big-number">'+r.correct+' / '+r.total+'</div><h2>'+pct(r.correct,r.total)+'% câu khách quan đúng</h2><p>'+(r.timing==="unlimited"?"":Math.floor(r.seconds/60)+" phút · ")+r.wrongs.length+' câu sai hoặc bỏ trống</p><div class="exam-score-parts">'+r.sections.map(x=>'<div><small>'+esc(x.name)+'</small><strong>'+x.correct+'/'+x.total+'</strong></div>').join("")+'</div><div class="exam-actions">'+button("Về kho đề","nav",'data-to="exam"',"secondary")+(b?button("Làm lại đề","startExam",'data-id="'+examData().books.indexOf(b)+'" data-mode="'+r.mode+'"',""):"")+'</div></section><section class="panel exam-history"><h2>Đối chiếu câu sai</h2>'+""+(r.wrongs.length?r.wrongs.map(w=>'<div class="exam-history-row"><b>Câu '+(w.number+1)+'</b><span>'+esc(w.ex)+'</span><strong>Đáp án '+esc(w.correct)+'</strong></div>').join(""):"<p>Đúng toàn bộ phần khách quan.</p>")+(r.writing.length?'<h3>Phần viết · chưa chấm tự động</h3>'+r.writing.map((v,i)=>'<div class="exam-history-row"><b>Câu '+(r.total+i+1)+'</b><span>'+esc(v||"Chưa trả lời")+'</span></div>').join(""):"")+'</section>';}
function initMatch(){var p=duckScope()?duckLinkedPack(duckActiveBook()?.id):null,pool=p?p.words:HSK_IMPORTED_WORDS.filter(function(w){return w.level===hskVocabLevel(state.level||1);});if(!p&&pool.length<6)pool=W.filter(function(w){return hskSameLevel(w.level,state.level);});pool=pool.slice();for(var i=pool.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),tmp=pool[i];pool[i]=pool[j];pool[j]=tmp;}pool=pool.slice(0,6);var cards=[];pool.forEach(function(w){cards.push({id:w.id,text:w.h});cards.push({id:w.id,text:w.v});});matching={cards:cards.sort(function(){return Math.random()-.5;}),selected:[],matched:[],moves:0,locked:false};}
function gamePage(){if(!matching)initMatch();return head("Game học tập","Củng cố từ vựng bằng thử thách ghép cặp theo cấp HSK.")+studyLevelsBar()+'<div class="panel panel-pad duck-game-room">'+sectionHead("game","Thử thách trí nhớ",(matching.cards.length/2)+" cặp từ · "+matching.moves+" lượt chọn")+'<div class="game-grid">'+matching.cards.map(function(c,i){var matched=matching.matched.indexOf(c.id)>=0;return '<button class="match-card '+(matched?"matched":"")+' '+(matching.selected.indexOf(i)>=0?"selected":"")+'" data-action="match" data-id="'+i+'" '+(matched?"disabled":"")+'>'+esc(c.text)+'</button>';}).join("")+'</div><div class="exercise-control">'+button("Chơi lại "+ic("refresh"),"newGame","","secondary")+button("Ôn bằng Flashcard","nav",'data-to="flashcards"',"outline")+'</div><p class="small-note">Đúng 1 cặp: +5 XP. Bạn có thể chơi lại để củng cố từ vựng.</p></div>';}
var duckRank={uid:null,period:"week",data:null,joined:false,loading:false,error:false,writing:false,request:0,draft:"",flushing:false};
function duckRankUser(){const u=billingInfo().user;return u&&!u.is_anonymous?u.id:null;}
function duckRankQueueKey(uid){return "hsk-rank-events-v21:"+uid;}
function duckRankQueue(uid){try{const q=JSON.parse(localStorage.getItem(duckRankQueueKey(uid))||"[]");return Array.isArray(q)?q:[];}catch(_){return [];}}
function duckRankWriteQueue(uid,q){try{localStorage.setItem(duckRankQueueKey(uid),JSON.stringify(q));}catch(_){}}
function duckRankPaint(){if(urlPage()!=="leaderboard")return;const el=document.getElementById("duckRankBoard");if(el)el.innerHTML=duckRankBody();}
function duckRankSession(){const uid=duckRankUser();if(duckRank.uid===uid)return;duckRank.uid=uid;duckRank.request++;duckRank.data=null;duckRank.joined=false;duckRank.loading=false;duckRank.error=false;duckRank.writing=false;duckRank.draft="";if(uid)void duckRankRefresh();}
async function duckRankRefresh(){const uid=duckRankUser(),api=billingInfo();if(!uid||!api.rankRead)return;const n=++duckRank.request,period=duckRank.period;duckRank.loading=true;duckRank.error=false;duckRankPaint();try{const data=await api.rankRead(period);if(n!==duckRank.request||uid!==duckRankUser())return;if(!data||!Array.isArray(data.rows))throw Error("Invalid rank data");duckRank.data=data;duckRank.joined=!!data.me;if(duckRank.joined)void duckRankFlush();}catch(_){if(n===duckRank.request){duckRank.error=true;duckRank.data=null;}}finally{if(n===duckRank.request){duckRank.loading=false;duckRankPaint();}}}
function duckRankEarn(x){const uid=duckRankUser(),xp=Math.floor(Number(x));if(!uid||uid!==duckRank.uid||!duckRank.joined||!Number.isFinite(xp)||xp<1||!globalThis.crypto?.randomUUID)return;const q=duckRankQueue(uid);if(q.length>=2000)return;q.push({id:crypto.randomUUID(),xp:Math.min(xp,1000)});duckRankWriteQueue(uid,q);void duckRankFlush();}
async function duckRankFlush(){const uid=duckRankUser(),api=billingInfo();if(!uid||uid!==duckRank.uid||!duckRank.joined||duckRank.flushing||!api.rankAward)return;duckRank.flushing=true;let changed=false;try{for(let i=0;i<100;i++){if(uid!==duckRankUser()||!duckRank.joined)break;const q=duckRankQueue(uid),event=q[0];if(!event)break;await api.rankAward(uid,event);duckRankWriteQueue(uid,duckRankQueue(uid).filter(e=>e.id!==event.id));changed=true;}}catch(_){}finally{duckRank.flushing=false;if(changed&&uid===duckRankUser()&&urlPage()==="leaderboard")void duckRankRefresh();}}
async function duckRankJoin(join){const uid=duckRankUser(),api=billingInfo();if(!uid||!api.rankJoin||duckRank.writing)return;const name=(document.getElementById("duckRankName")?.value||duckRank.draft).trim();if(join&&(name.length<2||name.length>35||name.includes("@"))){alert("Nhập biệt danh từ 2–35 ký tự, không dùng địa chỉ email.");return;}if(!join&&!confirm("Rời bảng xếp hạng? Thành tích sẽ không hiển thị với học viên khác."))return;duckRank.draft=name;duckRank.writing=true;duckRankPaint();try{await api.rankJoin(name,join);if(uid!==duckRankUser())return;duckRank.joined=join;if(!join)duckRankWriteQueue(uid,[]);await duckRankRefresh();}catch(_){if(uid===duckRankUser()){duckRank.error=true;duckRankPaint();}}finally{if(uid===duckRankUser()){duckRank.writing=false;duckRankPaint();}}}
function duckRankBody(){const uid=duckRankUser(),d=duckRank.data,me=d?.me,fmt=n=>Number(n||0).toLocaleString("vi-VN");
 if(!uid)return '<section class="panel panel-pad duck-rank-empty"><h2>Tham gia cùng học viên thật</h2><p>Đăng nhập để xem bảng xếp hạng và tự chọn tham gia bằng biệt danh. Không công khai email hay dữ liệu cá nhân.</p>'+button("Đăng nhập","nav",'data-to="account"',"")+'</section>';
 const controls='<div class="duck-rank-controls"><div class="duck-rank-period">'+[["week","Tuần này"],["all","Tất cả thời gian"]].map(([v,t])=>button(t,"duckRankPeriod",'data-value="'+v+'" aria-pressed="'+(duckRank.period===v)+'"',duckRank.period===v?"sm":"secondary sm")).join("")+'</div>'+button("Làm mới","duckRankRefresh","", "secondary sm")+'</div>';
 if(duckRank.error)return controls+'<section class="panel panel-pad duck-rank-empty"><h2>Chưa kết nối được bảng xếp hạng</h2><p>Không thể lấy dữ liệu từ máy chủ. Không hiển thị điểm hoặc người dùng giả.</p>'+button("Thử lại","duckRankRefresh","","")+'</section>';
 if(duckRank.loading&&!d)return controls+'<section class="panel panel-pad duck-rank-empty" role="status"><p>Đang tải bảng xếp hạng…</p></section>';
 const self=me?'<section class="panel duck-rank-self"><div><span class="duck-caption">HẠNG CỦA BẠN</span><h2>#'+fmt(me.position)+'</h2></div><div><span class="duck-caption">XP XẾP HẠNG</span><h2>'+fmt(me.xp)+'</h2></div><div><span class="duck-caption">HỌC VIÊN THAM GIA</span><h2>'+fmt(d.total)+'</h2></div></section>':'<section class="panel panel-pad duck-rank-join"><h2>Tham gia bảng xếp hạng</h2><p>Chỉ XP phát sinh sau khi tham gia được tính. Biệt danh và XP sẽ hiển thị với các học viên đã đăng nhập.</p><label for="duckRankName">Biệt danh hiển thị</label><input class="field" id="duckRankName" maxlength="35" placeholder="Nhập biệt danh" value="'+esc(duckRank.draft)+'">'+button(duckRank.writing?"Đang xử lý…":"Tham gia","duckRankJoin",duckRank.writing?"disabled":"","")+'</section>';
 const rows=d?.rows||[];
 const list='<section class="panel duck-rank-list"><div class="duck-rank-list-head"><h2>Thứ hạng học viên</h2><p>'+fmt(d?.total)+' người tham gia · Tối đa 100 vị trí đầu</p></div>'+(rows.length?'<div class="duck-rank-row duck-rank-labels"><span>Hạng</span><span>Học viên</span><span>XP</span></div>'+rows.map(r=>'<div class="duck-rank-row '+(r.is_me?"is-me":"")+'"><span class="duck-rank-number '+(r.position<=3?"is-top":"")+'">'+fmt(r.position)+'</span><div class="duck-rank-person"><span class="duck-rank-avatar">'+esc(String(r.display_name||"").slice(0,2).toUpperCase())+'</span><strong>'+esc(r.display_name)+(r.is_me?' <small>(Bạn)</small>':"")+'</strong></div><strong class="duck-rank-xp">'+fmt(r.xp)+'</strong></div>').join(""):'<div class="duck-rank-empty"><p>Chưa có học viên tham gia trong bảng xếp hạng.</p></div>')+'</section>';
 return controls+self+list+'<p class="hint-text">XP được ghi nhận từ hoạt động học trên website, giới hạn 1.000 XP/ngày theo giờ Việt Nam. Điểm hiện tại chưa phải kết quả thi được máy chủ xác minh.</p>'+(me?button("Rời bảng xếp hạng","duckRankLeave",duckRank.writing?"disabled":"","secondary sm"):"");
}
function leaderboardPage(){return head("Bảng xếp hạng","Thi đua với học viên thật trên HSK Duck và theo dõi thành tích học tập.")+'<div id="duckRankBoard" class="duck-rank-board">'+duckRankBody()+'</div>';}

function progressPage(){var active=Object.keys(state.activity).filter(function(d){return Object.values(state.activity[d]).some(function(v){return v>0;});}).length;return head("Tiến độ học tập","Những con số này dựa trên hoạt động thực tế của bạn trong trình duyệt, không phải dữ liệu minh họa.")+'<div class="report-grid"><div class="panel"><small>Tổng XP</small><div class="big">'+state.xp.toLocaleString("vi-VN")+'</div></div><div class="panel"><small>Từ đã đánh dấu học</small><div class="big">'+state.learned.length+' lượt từ đã học'+'</div></div><div class="panel"><small>Số ngày có hoạt động</small><div class="big">'+active+'</div></div><div class="panel"><small>Bài kiểm tra hoàn thành</small><div class="big">'+state.results.length+'</div></div><div class="panel"><small>Bài ngữ pháp đã luyện</small><div class="big">'+state.grammarDone.length+' / '+GRAMMAR.length+'</div></div><div class="panel"><small>Chuỗi học hiện tại</small><div class="big">'+state.streak+' ngày</div></div></div><div class="two-col"><section class="panel panel-pad">'+sectionHead("chart","Các hoạt động hôm nay","Cập nhật tự động sau khi bạn học")+'<div class="skill-bars">'+tasks().map(function(t){return '<div class="skill-item"><b style="width:145px">'+t.label+'</b><div class="bar"><span style="width:'+pct(t.value,t.target)+'%"></span></div><span>'+Math.min(t.value,t.target)+'/'+t.target+'</span></div>';}).join("")+'</div></section><section class="panel panel-pad">'+sectionHead("clipboard","Lịch sử kiểm tra","Các bài gần đây")+(state.results.length?state.results.slice(-6).reverse().map(function(r){return '<div class="method-item">'+ic("check")+'<div><b>'+r.correct+'/'+r.total+' câu đúng</b><small>'+esc(r.date)+'</small></div><strong style="margin-left:auto">'+pct(r.correct,r.total)+'%</strong></div>';}).join(""):'<div class="empty">Chưa có bài kiểm tra. Hãy vào Luyện đề!</div>')+'</section></div>';}

var PRICES={30:{label:"30 ngày",money:89000},90:{label:"90 ngày",money:219000},365:{label:"365 ngày",money:699000}};
function money(n){return Number(n).toLocaleString("vi-VN")+"đ";}
function proPage(){
 var b=billingInfo();
 var cards=Object.keys(PRICES).map(function(k){
  var p=PRICES[k],featured=k==="90";
  return '<div class="panel pro-plan '+(featured?"best":"")+'">'
   +'<span class="pill">'+(featured?"Được lựa chọn nhiều":"HSK Duck Pro")+'</span>'
   +'<h3>Pro '+p.label+'</h3><div class="pro-price">'+money(p.money)+'</div>'
   +'<p>Thời hạn '+p.label+' từ lúc payOS xác nhận thanh toán.</p>'
   +'<div class="pro-checks">✓ Mở khóa nội dung Pro hiện có<br>✓ Tiếp tục học không cần đăng nhập<br>✓ Gia hạn cộng dồn khi còn ngày<br>✓ Khôi phục bằng mã bí mật</div>'
   +button("Chọn gói "+p.label+" "+ic("arrow"),"choosePlan",'data-id="'+k+'"',"full "+(featured?"":"secondary"))
   +'</div>';
 }).join("");
 return head("HSK Duck Premium","Giữ nguyên bảng giá và payOS; trong giai đoạn thực nghiệm, mọi bài học được mở miễn phí.")
 +(experimentalOpenAll()?'<div class="notice"><b>🧪 Đang mở miễn phí mọi chức năng</b><p>Bạn không cần đăng nhập hoặc mua Pro để học. Phần giá và payOS được giữ lại để kiểm thử; nếu chủ động thanh toán, đó vẫn là giao dịch tiền thật.</p></div>':'')
 +'<section class="pro-hero"><div><span class="pill">'+(experimentalOpenAll()?"Toàn bộ kỹ năng mở miễn phí":"Học một bài miễn phí mỗi kỹ năng")+'</span><h2>Học tiếng Trung thú vị hơn <br>cùng HSK Duck</h2><p>Học và trải nghiệm đầy đủ chức năng trong giai đoạn thực nghiệm.</p></div><div class="pro-panda">'+panda()+'</div></section>'
 +(b.pro?'<div class="notice">✓ Pro đang hoạt động đến '+esc(new Date(b.expiresAt).toLocaleString("vi-VN"))+'. Nếu mua tiếp, thời gian được cộng dồn.</div>':'')
 +'<h2 class="pro-subtitle">Chọn gói phù hợp</h2><div class="pro-grid">'
 +'<div class="panel pro-plan"><span class="pill">'+(experimentalOpenAll()?"Mở toàn bộ · giai đoạn thử nghiệm":"Học thử miễn phí")+'</span><h3>FREE</h3><div class="pro-price">0đ</div><p>'+(experimentalOpenAll()?"Mở miễn phí trong thời gian thử nghiệm":"Không có thời hạn")+'</p><div class="pro-checks">✓ Tất cả bài học HSK 1–9<br>✓ Từ vựng, Flashcard và ôn tập<br>✓ Luyện nghe, ngữ pháp và đề<br>✓ Game, XP, luyện tập và theo dõi tiến độ</div>'
 +button("Học miễn phí","nav",'data-to="home"',"secondary full")+'</div>'
 +cards+'</div>'
 +'<p class="small-note">Gói Pro gắn với phiên trình duyệt của bạn. Hãy lưu mã khôi phục sau thanh toán để có thể chuyển thiết bị.</p>';
}

function checkoutPage(){
 var b=billingInfo(),p=PRICES[chosenPlan]||PRICES[30];
 var hasOrder=!!b.lastPayment,active=b.pro;
 return head("Nâng cấp HSK Pro","Thông tin gói và thanh toán qua payOS vẫn được lưu giữ.")
 +(experimentalOpenAll()?'<div class="notice"><b>🧪 Chưa cần thanh toán</b><p>Tất cả chức năng học đã được mở miễn phí trong giai đoạn thực nghiệm. Nút tạo QR dưới đây vẫn là thanh toán bằng tiền thật, nhưng không cần sử dụng để truy cập bài học.</p></div>':'')
 +'<div class="pay-layout"><section class="panel pay-order"><div class="pay-order-title">'
 +ic("lock")+'<div><h2>Thông tin gói học</h2><p>Giá và thời hạn cố định, không có phí ẩn trong website</p></div></div>'
 +'<div class="pay-line"><span>Gói</span><b>HSK Pro '+p.label+'</b></div>'
 +'<div class="pay-line"><span>Thời hạn</span><b>'+p.label+'</b></div>'
 +'<div class="pay-line pay-total"><span>Thanh toán</span><b>'+money(p.money)+'</b></div>'
 +'<div class="pay-feature">✓ Tạo QR payOS riêng cho mỗi đơn<br>✓ Không cần email hoặc mật khẩu<br>✓ Chỉ cấp Pro sau khi xác minh giao dịch<br>✓ Mua thêm được cộng thời hạn vào quyền hiện tại</div>'
 +'<div class="pay-warning"><b>Lưu ý về thiết bị</b><p>Quyền học ban đầu gắn với mã bí mật lưu trong trình duyệt này. Hãy sao chép mã khôi phục sau khi thanh toán. Người biết mã có thể truy cập gói của bạn, vì vậy không chia sẻ mã công khai.</p></div></section>'
 +'<section class="panel pay-order"><div style="text-align:center;font-size:46px">🦆</div>'
 +(active?'<h2>HSK Pro đang hoạt động</h2><p>Hết hạn hiện tại: '+esc(new Date(b.expiresAt).toLocaleString("vi-VN"))+'. Bạn có thể gia hạn thêm ngay.</p>':
 '<h2>Thanh toán bảo mật qua payOS</h2><p>Nhấn nút dưới để lấy QR '+money(p.money)+' và mã đơn tương ứng.</p>')
 +button((active?"Gia hạn gói ":"Tạo QR thanh toán ")+money(p.money), "planCheckout", "", "full")
 +(hasOrder?'<p class="pay-note">Trạng thái đơn gần nhất: '+esc(String(b.lastPayment.status||"đang cập nhật"))+'</p>'+button("Kiểm tra giao dịch","checkPayment","","secondary full"):'')
 +'<div class="pay-feature">✓ Xác minh chữ ký payOS<br>✓ Chống cấp trùng khi webhook gửi lại<br>✓ Đối soát khi ngân hàng cập nhật chậm</div>'
 +(active&&window.HSKPayment?.getRecoveryCode()?'<div class="notice"><b>Hãy lưu mã khôi phục quyền Pro:</b> '+button("Sao chép mã bí mật","copyRecovery","","secondary")+'<p class="hint-text">Không gửi mã này cho người khác.</p></div>':'')
 +'</section></div><p class="small-note">Bạn sẽ được chuyển sang trang thanh toán payOS. Chỉ thanh toán một lần cho mỗi đơn; không có gia hạn tự động trừ tiền.</p>';
}

function accountPage(){
 var b=billingInfo();
 return head("Tài khoản học viên","Đăng nhập để đồng bộ quyền Pro sau khi hệ thống được kết nối.")
 +'<section class="panel panel-pad" style="max-width:680px;margin:auto">'+(!b.configured?
 '<div class="notice warning"><b>Chưa kết nối đăng nhập:</b> cần thêm Supabase Publishable Key vào cấu hình công khai. Không nhập API Key payOS hoặc khóa bí mật vào mã website.</div>'
 :b.user?'<h2>Đang đăng nhập</h2><p><b>Email:</b> '+esc(b.user.email||"")+'</p><p><b>Gói hiện tại:</b> '+(b.pro?"HSK Pro":"Free")+'</p>'+(b.pro?'<p><b>Hết hạn:</b> '+esc(new Date(b.expiresAt).toLocaleString("vi-VN"))+'</p>':'')+'<div class="bottom-actions">'+button("Cập nhật trạng thái","refreshAccess","","secondary")+button("Đăng xuất","signOut","","outline")+'</div>'
 :'<h2>Đăng nhập bằng email</h2><p>Nhập email và nhận đường dẫn đăng nhập. Không cần tạo mật khẩu.</p><label class="field-label" for="hsk-login-email">Email đăng nhập</label><input id="hsk-login-email" type="email" class="field" placeholder="email@example.com" autocomplete="email"><div class="exercise-control">'+button("Gửi đường dẫn đăng nhập","signInEmail","","")+button("Tiếp tục với Google","signInGoogle","","secondary")+'</div><p class="hint-text">Google cần được bật trong Supabase Authentication trước khi sử dụng.</p>')
 +(b.error?'<div class="feedback error">'+esc(b.error)+'</div>':'')
 +'</section>'+recoveryPageSection();
}
function recoveryPageSection(){
 var code=window.HSKPayment?.getRecoveryCode();
 return '<section class="panel panel-pad" style="max-width:680px;margin:18px auto">'
 +'<h2>Khôi phục gói Pro khi đổi thiết bị</h2>'
 +'<p>Nếu đã thanh toán nhưng muốn dùng trên trình duyệt khác, hãy nhập mã khôi phục đã sao chép từ thiết bị cũ.</p>'
 +'<label class="field-label" for="hsk-recovery-input">Mã khôi phục quyền Pro</label><input id="hsk-recovery-input" class="field" placeholder="Nhập mã 64 ký tự" autocomplete="off" spellcheck="false">'
 +'<div class="exercise-control">'+button("Khôi phục quyền Pro","restoreRecovery","","secondary")
 +(code?button("Sao chép mã đang có","copyRecovery","",""):'')+'</div>'
 +'<p class="hint-text">Mã này tương đương mật khẩu truy cập quyền Pro. Không đăng công khai và không gửi cho người lạ.</p>'
 +'</section>';
}
function paymentStatusPage(){
 var b=billingInfo(),p=b.lastPayment,active=b.pro;
 return head("Trạng thái thanh toán","Quyền Pro chỉ được cấp khi máy chủ nhận được xác nhận payOS.")
 +'<section class="panel panel-pad" style="max-width:700px;margin:auto;text-align:center">'
 +'<div style="font-size:46px">'+(active?"✅":"⏳")+'</div>'
 +(active?'<h2>HSK Pro đã mở khóa thành công!</h2><p>Hết hạn: '+esc(new Date(b.expiresAt).toLocaleString("vi-VN"))+'</p>'
 :'<h2>Đang xác minh thanh toán</h2><p>Nếu vừa chuyển tiền, hệ thống sẽ tự kiểm tra. Trở lại website không đồng nghĩa giao dịch đã hoàn tất.</p>')
 +(p?'<p class="hint-text">Trạng thái đơn: '+esc(String(p.status||"đang cập nhật"))+'</p>':'')
 +(b.error?'<div class="notice warning">'+esc(b.error)+'</div>':'')
 +'<div class="bottom-actions" style="justify-content:center">'
 +button("Kiểm tra lại","checkPayment",b.isChecking?"disabled":"","secondary")
 +button(active?"Học Pro ngay":"Xem gói Pro","nav",'data-to="'+(active?"home":"pro")+'"',"")+'</div>'
 +(active&&window.HSKPayment?.getRecoveryCode()?'<div class="notice" style="margin-top:18px"><b>Mã khôi phục khi đổi máy</b><p class="hint-text">Sao chép và giữ riêng. Người có mã có thể sử dụng quyền học Pro của bạn.</p>'+button("Sao chép mã khôi phục","copyRecovery","","secondary")+'</div>':'')
 +'</section>';
}

function creditsPage(){return head("Bản quyền và thông tin","Thông tin về nội dung, giấy phép và phạm vi sử dụng.")+'<section class="panel panel-pad"><h2>Về HSK Duck</h2><p>HSK Duck là nền tảng luyện tiếng Trung độc lập, không phải đơn vị tổ chức kỳ thi HSK. Giao diện, công cụ học tập và các bài luyện tự biên soạn thuộc dự án; quyền đối với nội dung bên thứ ba vẫn thuộc chủ sở hữu tương ứng.</p><h2>Nguồn và giấy phép</h2><p>Danh mục bài và từ vựng tham khảo HSK Standard Course, Capstone Chinese và tài liệu PREP do người dùng cung cấp. Các câu mẫu được tuyển chọn từ no7z/hsk-sentences-audio, Zhongdex / SayMei và CC-CEDICT (MDBG), theo CC BY-SA 4.0. Các thay đổi gồm lựa chọn câu, phân nhóm, biên soạn bài tập và dịch tiếng Việt; phần dịch có thể cần hiệu đính.</p><p><a href="https://github.com/no7z/hsk-sentences-audio" target="_blank" rel="noopener noreferrer">no7z / hsk-sentences-audio</a> · <a href="https://zhongdex.org" target="_blank" rel="noopener noreferrer">Zhongdex / SayMei</a> · <a href="https://www.mdbg.net/chinese/dictionary?page=cc-cedict" target="_blank" rel="noopener noreferrer">CC-CEDICT</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>.</p><p>Đề thi và âm thanh tham chiếu giữ nguyên quyền của chủ sở hữu; không tuyên bố sở hữu hoặc tái cấp phép tài liệu bên thứ ba. Khả dụng của bài thi phụ thuộc quyền truy cập hợp lệ. Các nội dung có giấy phép chia sẻ tương tự giữ nguyên điều kiện giấy phép.</p><h2>Chất lượng học tập</h2><p>Nội dung và phân nhóm từ vẫn được hoàn thiện; một số bản dịch là bản dịch tham khảo. Giọng luyện nghe trong bài học là giọng tổng hợp. Điểm luyện tập không phải điểm HSK chính thức.</p></section>';}
function settingsPage(){return head("Cài đặt & dữ liệu","Chủ động quản lý hồ sơ và dữ liệu học tập. Tiến độ học tập được lưu trên thiết bị của bạn.")+'<div class="settings-section"><section class="panel"><h2>Hồ sơ học tập</h2><p>Tên hiển thị trong hồ sơ học tập.</p><label class="field-label" for="profileName">Tên hiển thị</label><input type="text" id="profileName" class="field" maxlength="35" autocomplete="nickname" value="'+esc(state.name)+'" placeholder="Tên của bạn"><div class="exercise-control">'+button("Lưu tên","saveName","","")+button("Đổi cấp độ","nav",'data-to="roadmap"',"secondary")+'</div></section><section class="panel"><h2>Sao lưu và khôi phục</h2><p>Xuất file dữ liệu của bạn để chuyển sang thiết bị khác. Không cần tạo tài khoản.</p><div class="bottom-actions">'+button(ic("download")+" Xuất dữ liệu JSON","exportData","","secondary")+'<label class="btn outline upload-label">'+ic("upload")+' Nhập dữ liệu <input type="file" id="importFile" accept="application/json,.json"></label></div><p class="small-note">File xuất chứa tiến độ và tên hồ sơ đã lưu. Chỉ nhập file từ nguồn đáng tin cậy.</p></section><section class="panel"><h2>Quyền riêng tư</h2><p>Tiến độ học và tên hiển thị được lưu trong trình duyệt này. Nếu sử dụng tài khoản hoặc thanh toán gói Pro, dịch vụ Supabase và payOS có thể xử lý thông tin đăng nhập và giao dịch theo chức năng đã kết nối. Hãy sao lưu tiến độ trước khi xóa dữ liệu trên thiết bị.</p>'+button("Xóa toàn bộ tiến độ trên thiết bị","resetData","","orange")+'</section><section class="panel"><h2>Thông tin phiên bản</h2><p>HSK Duck · Nền tảng luyện tập tiếng Trung theo cấp độ HSK.</p></section></div>';}
var hskPreviousPage="";
function render(){duckListenStop();var priorSidebar=document.querySelector(".sidebar .nav"),priorSidebarScroll=priorSidebar?priorSidebar.scrollTop:0;var focused=document.activeElement,editing=focused&&/^(INPUT|TEXTAREA)$/.test(focused.tagName||"")&&focused.type!=="file"&&!!focused.id;var editingId=editing?focused.id:null,editingValue=editing?focused.value:null;var page=urlPage(),changed=page!==hskPreviousPage;duckFlashRouteSync(page);hskPreviousPage=page;var html=navHtml(page)+ '<div class="main">'+topbar()+'<main data-view="'+esc(page)+'" class="container'+(changed?' hsk-page-enter':'')+'">'+duckContextPanel(page)+({"home":homePage,"roadmap":roadmapPage,"textbook-lesson":duckTextbookPage,"course-lesson":studyLessonPage,"vocab":vocabPage,"discover":duckDiscover,"word-set":duckDetail,"pack-practice":duckPracticePage,"flashcards":flashPage,"listening":listenPage,"grammar":grammarPage,"exam":examPage,"games":gamePage,"leaderboard":leaderboardPage,"progress":progressPage,"settings":settingsPage,"credits":creditsPage,"pro":proPage,"checkout":checkoutPage,"account":accountPage,"payment-status":paymentStatusPage,"grammar-quiz":grammarQuizPage,"exam-result":examResultPage}[page]||homePage)()+'<div class="footer"><strong>HSK Duck</strong> · Học tiếng Trung mỗi ngày · <button class="btn secondary sm" data-action="nav" data-to="credits">Bản quyền &amp; thông tin</button></div></main></div>'+mobileNav(page);root.innerHTML='<div class="app-shell duck-workspace '+(page==="home"?"duck-home":"")+'">'+html+'</div>';var restoredSidebar=root.querySelector(".sidebar .nav");if(restoredSidebar){restoredSidebar.scrollTop=changed&&page==="home"?0:priorSidebarScroll;if(changed&&page!=="home"){var currentNav=restoredSidebar.querySelector(".nav-item.active");if(currentNav){var navRect=restoredSidebar.getBoundingClientRect(),itemRect=currentNav.getBoundingClientRect();if(itemRect.top<navRect.top)restoredSidebar.scrollTop+=itemRect.top-navRect.top-6;else if(itemRect.bottom>navRect.bottom)restoredSidebar.scrollTop+=itemRect.bottom-navRect.bottom+6;}}}if(!changed&&editingId&&editingId!=="duckLinkedInput"){var restoredInput=document.getElementById(editingId);if(restoredInput){restoredInput.value=editingValue;try{restoredInput.focus({preventScroll:true});}catch(ignore){restoredInput.focus();}}}if(page==="flashcards"&&duckLessonRoom){duckLessonRestore();duckLessonRevealActive();}if(changed)window.scrollTo(0,0);if(page==="vocab")renderVocabResults();if(page==="discover")duckResults();window.HSKExamPDF?.cleanup();if(page==="exam"&&window.HSKAdvancedRoom?.active())window.HSKAdvancedRoom.mount();if(page==="exam"&&exam){updateClock();if(exam&&examNativeHas(examBook(exam.code)))window.HSKExamNative.mount(exam.code,examNativeReady);}}
function say(text,speed){
 if(!duckSpeechSupported()){alert("Trình duyệt này chưa hỗ trợ phát âm tự động.");return;}
 duckListenStop("Đã dừng.");duckStopHands();
 const u=duckChineseUtterance(text,speed);if(!u){alert("Chưa có giọng tiếng Trung phổ thông. Hãy bật hoặc cài giọng Mandarin trên thiết bị.");return;}
 try{window.speechSynthesis.speak(u);}catch(e){alert("Không thể phát âm trên thiết bị này.");}
}
function markLearn(id){if(state.learned.indexOf(id)>=0)return;if(duckChapterWords.has(id))duckScheduleWord(id,true);else{state.learned.push(id);earn(10,"learned");if(!state.reviews[id])state.reviews[id]={interval:1,repetitions:1,next:Date.now()+86400000};save();}render();}
function rate(id,grade){var before=flashWords(),pos=before.length?((flashIndex%before.length)+before.length)%before.length:0;var r=state.reviews[id]||{interval:0,repetitions:0};if(grade==="again"){r.interval=1/1440;r.repetitions=0;}else if(grade==="good"){r.repetitions++;r.interval=r.repetitions===1?1:Math.round(Math.max(2,r.interval*2.1));}else{r.repetitions++;r.interval=r.repetitions===1?3:Math.round(Math.max(4,r.interval*2.7));}r.next=Date.now()+r.interval*86400000;state.reviews[id]=r;if(grade!=="again"&&state.learned.indexOf(id)<0)state.learned.push(id);earn(grade==="again"?1:7,"reviewed");flipped=false;var after=flashWords();flashIndex=after.length?(pos+(after.some(function(w){return w.id===id;})?1:0))%after.length:0;render();}



/* Flashcard 3D V28: an explicit Web Animations transition that does not
   silently disappear when system reduced-motion is enabled. */

/* Flashcard V29: replicate the vertical 3D launcher-column transition in reference video. */

/* V30: tap reveals the answer; only swipe triggers the 3D ribbon transition. */
/* V31: a tap only reveals the answer; left/right navigation uses a cylindrical 3D mesh. */
/* V34: interaction handlers. The roll follows each move and settles with velocity. */
var flashDrag=null,flashSuppressClickUntil=0;
function flashCurrentWord(){
 var words=flashWords();
 return words.length?words[((flashIndex%words.length)+words.length)%words.length]:null;
}
function flashAdvance(step){var words=flashWords();if(!words.length)return;flashIndex=((flashIndex+(step||1))%words.length+words.length)%words.length;flipped=false;render();}
var flashTurnV716=null;
function flashIsBusy(){return !!((flashTurnV716&&flashTurnV716.element.isConnected)||(window.HSKFragmentRoll&&window.HSKFragmentRoll.isActive()));}
function flashPreviewWord(direction){
 if(duckSession){var q=duckSession.queue,h=duckSession.history[duckSession.history.length-1];return duckPackWord(duckPack(duckSession.key),direction==="previous"?(h?.queue[0]||q[0]):(q[1]||q[0]));}
 var list=flashWords();if(!list.length)return null;
 var pos=((flashIndex%list.length)+list.length)%list.length;
 var nextIndex=pos+(direction==="previous"||direction==="left"?-1:1);
 return list[((nextIndex%list.length)+list.length)%list.length];
}
function flashPreviewHTML(direction){
 var w=flashPreviewWord(direction);
 return w?flashFacesV714(w,false):"";
}
function flashCommit(direction,wordId){
 if(urlPage()==="flashcards"&&duckLessonRoom&&(duckLessonRoom.stage!=="flash"||duckLessonRoom.mode!=="flash"))return;
 if(duckSession){
  var d=duckSession,p=duckPack(d.key);
  if(p){
   var seen=p.reviewOnly?[]:duckFlashPassed(p);
   if(direction==="previous"){
    var h=d.history.pop();if(!h)return;d.queue=h.queue;d.done=h.done;d.again=h.again;
    state.learned=h.learned;state.xp=h.xp;state.streak=h.streak;state.lastStudy=h.lastStudy;
    if(h.activity)state.activity[h.day]=h.activity;else delete state.activity[h.day];
    if(h.review)state.reviews[h.id]=h.review;else delete state.reviews[h.id];if(p.bookId)duckLinkedSave(p.bookId,{flash:h.seen});else if(!p.reviewOnly){const store=state.settings.flashPassedV9||(state.settings.flashPassedV9={});store[p.key]=h.seen;}save();
   }else{
    var id=d.queue[0];if(id==null)return;var today=day();
    d.history.push({queue:d.queue.slice(),done:d.done,again:d.again,id:id,seen:seen.slice(),learned:state.learned.slice(),xp:state.xp,streak:state.streak,lastStudy:state.lastStudy,day:today,activity:state.activity[today]?Object.assign({},state.activity[today]):null,review:state.reviews[id]?Object.assign({},state.reviews[id]):null});
    if(d.history.length>30)d.history.shift();d.queue.shift();if(p.reviewOnly)duckScheduleWord(id,direction!=="left");
    if(direction==="left"){d.queue.push(id);d.again++;}else{d.done++;if(!p.reviewOnly)duckRecordFlash(p,id);}
   }
   if(!duckFlashHands&&duckSpeechSupported())window.speechSynthesis.cancel();flashIndex=0;flipped=false;render();duckFocusCard();if(duckFlashHands)duckHandsPlay();return;
  }
  if(direction==="previous"){
   var h=d.history.pop();if(!h)return;
   d.queue=h.queue;d.done=h.done;d.again=h.again;
   if(h.added){state.learned=state.learned.filter(function(id){return id!==h.id;});state.xp=h.xp;state.streak=h.streak;state.lastStudy=h.lastStudy;if(h.activity)state.activity[h.day]=h.activity;else delete state.activity[h.day];}
   if(h.createdReview)delete state.reviews[h.id];save();
  }else{
   var id=d.queue[0],today=day(),added=direction==="right"&&!state.learned.includes(id),createdReview=direction==="right"&&!state.reviews[id];
   d.history.push({queue:d.queue.slice(),done:d.done,again:d.again,id:id,added:added,createdReview:createdReview,xp:state.xp,streak:state.streak,lastStudy:state.lastStudy,day:today,activity:state.activity[today]?Object.assign({},state.activity[today]):null});if(d.history.length>30)d.history.shift();
   d.queue.shift();if(direction==="left"){d.queue.push(id);d.again++;}
   else{d.done++;if(added){state.learned.push(id);earn(10,"learned");}if(createdReview)state.reviews[id]={interval:1,repetitions:1,next:Date.now()+86400000};save();}
  }
  flashIndex=0;flipped=false;render();var card=document.querySelector(".flash-layout > .flash-central");if(card)card.focus({preventScroll:true});return;
 }
 if(!duckFlashHands&&duckSpeechSupported())window.speechSynthesis.cancel();
 flashAdvance(direction==="left"||direction==="previous"?-1:1);duckFocusCard();if(duckFlashHands)duckHandsPlay();
}
function flipFlashcard(){
 if(flashIsBusy())return;
 var card=document.querySelector(".flash-layout > .flash-central"),stage=card&&card.querySelector(".flash-v714-stage");
 var previous=flipped;flipped=!flipped;
 if(!stage){render();return;}
 var from=previous?180:0,to=flipped?180:0;
 stage.classList.toggle("is-flipped",flipped);
 card.setAttribute("aria-pressed",String(flipped));
 stage.querySelector(".flash-v714-front").setAttribute("aria-hidden",String(flipped));
 stage.querySelector(".flash-v714-back").setAttribute("aria-hidden",String(!flipped));
 // Keep lesson-only reading explanations synchronized without re-rendering the rotating card.
 var readingNote=card.parentElement.querySelector(".duck-reading-note-v28");
 if(readingNote){readingNote.hidden=!flipped;readingNote.style.display=flipped?"":"none";}
 if(state.settings.flashMotion===false)return;
 // Explicit physical rotation, independent of CSS transition preferences.
 // The user may turn this optional effect off at any time.
 if(typeof stage.animate==="function"){
  var turn={element:stage,animation:null};flashTurnV716=turn;
  var animation=stage.animate([
   {transform:"rotateY("+from+"deg)",offset:0},
   {transform:"rotateY("+((from+to)/2)+"deg)",offset:.5},
   {transform:"rotateY("+to+"deg)",offset:1}
  ],{duration:760,easing:"cubic-bezier(.4,.05,.2,1)",fill:"none"});
  turn.animation=animation;
  var clear=function(){if(flashTurnV716===turn)flashTurnV716=null;};
  animation.onfinish=clear;animation.oncancel=clear;
  setTimeout(clear,1100);
 }else{
  stage.style.transition="none";stage.style.transform="rotateY("+from+"deg)";
  stage.getBoundingClientRect();
  var turn={element:stage};flashTurnV716=turn;
  requestAnimationFrame(function(){if(!stage.isConnected)return;stage.style.transition="transform 760ms cubic-bezier(.4,.05,.2,1)";stage.style.transform="rotateY("+to+"deg)";});
  setTimeout(function(){stage.style.transition="";stage.style.transform="";if(flashTurnV716===turn)flashTurnV716=null;},800);
 }
}
function flashMove(direction){
 if(flashIsBusy()||(duckSession&&direction==="previous"&&!duckSession.history.length))return;
 var w=flashCurrentWord();
 if(!w)return;
 flashDrag=null;
 var originalLevel=state.level,originalSession=duckSession;
 var callback=function(){if(urlPage()==="flashcards"&&state.level===originalLevel&&duckSession===originalSession&&(!duckLessonRoom||duckLessonRoom.stage==="flash"&&duckLessonRoom.mode==="flash")&&flashCurrentWord()?.id===w.id)flashCommit(direction,w.id);};
 var engine=window.HSKFragmentRoll;
 if(engine&&typeof engine.trigger==="function")
  engine.trigger(direction==="previous"?"left":direction,function(){return flashPreviewHTML(direction);},callback);
 else callback();
}
function flashDragReset(drag){
 if(!drag||!drag.card||!drag.card.isConnected)return;
 var card=drag.card;
 card.classList.remove("flash-dragging");
 card.style.transform="";
 card.style.opacity="";
 card.style.removeProperty("--flash-left-opacity");
 card.style.removeProperty("--flash-right-opacity");
}
document.addEventListener("pointerdown",function(e){
 if(e.target.closest?.("button"))return;
 var card=e.target.closest&&e.target.closest(".flash-layout > .flash-central");
 if(!card||flashIsBusy()||urlPage()!=="flashcards"||!e.isPrimary||
   (e.pointerType==="mouse"&&e.button!==0))return;
 flashDrag={card:card,pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,
  lastX:e.clientX,lastTime:e.timeStamp,velocity:0,active:false};
});
document.addEventListener("pointermove",function(e){
 var d=flashDrag;
 if(!d||d.pointerId!==e.pointerId||!d.card.isConnected)return;
 var dx=e.clientX-d.startX,dy=e.clientY-d.startY;
 if(!d.active){
  if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)*1.25){flashDrag=null;return;}
  if(Math.abs(dx)<10||Math.abs(dx)<=Math.abs(dy)*1.15)return;
  d.active=true;
  d.card.classList.add("flash-dragging");
  try{d.card.setPointerCapture(e.pointerId);}catch(err){}
 }
 if(e.cancelable)e.preventDefault();
 var dt=e.timeStamp-d.lastTime;
 if(dt>0&&dt<180){
  var instant=(e.clientX-d.lastX)/dt;
  d.velocity=d.velocity*.55+instant*.45;
 }
 d.lastX=e.clientX;
 d.lastTime=e.timeStamp;
 var engine=window.HSKFragmentRoll;
 if(engine&&typeof engine.drag==="function"){
  engine.drag(dx,flashPreviewHTML);
 }else{
  d.card.style.transform="translate3d("+Math.max(-22,Math.min(22,dx*.12))+"px,0,0)";
 }
},{passive:false});
document.addEventListener("pointerup",function(e){
 var d=flashDrag;
 if(!d||d.pointerId!==e.pointerId)return;
 flashDrag=null;if(!d.card.isConnected)return;
 if(!d.active)return;
 flashSuppressClickUntil=Date.now()+500;
 var dx=e.clientX-d.startX;
 var endDt=e.timeStamp-d.lastTime;
 var velocity=endDt>100?0:d.velocity;
 var predicted=dx+velocity*140;
 var width=d.card.offsetWidth;
 var threshold=Math.min(105,Math.max(60,width*.16));
 var commit=Math.abs(predicted)>=threshold&&(Math.abs(dx)>=24||Math.abs(velocity)>=.65);
 var direction=(Math.abs(dx)>8?dx:velocity)<0?"left":"right";
 var w=flashCurrentWord();
 var engine=window.HSKFragmentRoll;
 if(engine&&typeof engine.release==="function"&&engine.isActive()){
  if(typeof engine.drag==="function"&&Math.abs(dx)>1)engine.drag(dx,flashPreviewHTML);
  engine.release(commit,velocity,commit&&w?function(){flashCommit(direction,w.id);}:null);
 }else{
  flashDragReset(d);
  if(commit&&w)flashCommit(direction,w.id);
 }
});
document.addEventListener("pointercancel",function(e){
 var d=flashDrag;
 if(d&&d.pointerId===e.pointerId){
  flashDrag=null;
  var engine=window.HSKFragmentRoll;
  if(engine&&engine.isActive()&&typeof engine.cancel==="function")engine.cancel();
  flashDragReset(d);
 }
});
function normalizeHan(s){return String(s||"").replace(/[\s\u3000.,!?，。？！；;：:（）()"'“”‘’]/g,"").toLowerCase();}
function checkListen(reveal){var l=LISTEN[listenIndex],v=document.getElementById("dictationInput");var typed=v?v.value:"";var correct=normalizeHan(typed)===normalizeHan(l.h);if(reveal){listenFeedback='<div class="feedback"><b>Đáp án:</b> '+l.h+'<br>'+esc(l.p)+'<br>'+esc(l.v)+'</div>';}else if(!typed.trim()){listenFeedback='<div class="feedback error">Bạn cần nhập câu nghe được trước khi kiểm tra.</div>';}else{listenFeedback='<div class="feedback '+(correct?"":"error")+'"><b>'+(correct?"Chính xác! +15 XP":"Chưa trùng khớp, thử nghe lại.")+'</b><br>'+(correct?"Tốt lắm, bạn đã nghe đúng cả câu.":"Đáp án: "+l.h+"<br>"+esc(l.v))+'</div>';if(correct)earn(15,"listened");}var box=document.getElementById("listeningFeedback");if(box)box.innerHTML=listenFeedback;}

function startExam(idx,mode,settings,resume){
 const b=examData().books[idx];if(!b||!b.parts||(!b.key&&!examNativeHas(b)))return;
 mode=mode==="mock"?"mock":"practice";const saved=examDraftMap()[b.code+":"+mode];
 if(mode==="practice"&&!settings&&!resume){examPracticeSetup(examTitle(b),b.minutes,{practice:saved||null,mock:examDraftMap()[b.code+":mock"]||null},(cfg,again,selected)=>startExam(idx,selected,cfg,again),true);return;}
 if(mode==="mock"&&resume===undefined)resume=!!saved&&confirm("Tiếp tục bài thi thử đang lưu? Chọn Hủy để bắt đầu lượt mới.");
 if(exam)examDraftSave();window.HSKAdvancedRoom?.exit();
 const total=b.parts.reduce((a,n)=>a+n,0);
 exam=resume&&saved?Object.assign({},saved,{answers:saved.answers.slice()}):{code:b.code,mode,answers:Array(total).fill(""),index:0,start:examNativeHas(b)?0:Date.now(),timing:settings?.timing||(mode==="mock"?"standard":"unlimited"),limitMinutes:settings?.limitMinutes??(mode==="mock"?b.minutes:0),pauseMs:0,pausedAt:0};
 if(mode==="mock"){exam.pausedAt=0;exam.pauseMs=0;}
 state.level=b.level;examDraftSave();go("exam");
}
function updateClock(){
 if(!exam)return;const book=examBook(exam.code),el=document.getElementById("examClock");if(!book||!el)return;
 const limit=examLimit(book);if(!limit)return;
 const sec=Math.max(0,limit*60-examSeconds());
 el.textContent=String(Math.floor(sec/60)).padStart(2,"0")+":"+String(sec%60).padStart(2,"0");
 const pause=document.getElementById("examPause"),notice=document.getElementById("examTimeNotice");
 if(pause){pause.disabled=!exam.start||sec===0;pause.textContent=exam.pausedAt?"Tiếp tục giờ":"Tạm dừng giờ";}
 if(notice)notice.textContent=!exam.start?"Bắt đầu khi đề sẵn sàng":sec===0&&exam.mode==="practice"?"Đã hết thời gian · Bạn vẫn có thể làm tiếp.":exam.pausedAt?"Đồng hồ đang tạm dừng":"";
 if(exam.mode==="mock"&&exam.start&&sec===0)finishExam(true);
}
function finishExam(force){if(!exam)return;var b=examBook(exam.code);if(!b)return;if(!force&&exam.answers.some(x=>!x)&&!confirm("Bạn còn câu chưa trả lời. Nộp bài?"))return;var correct=0,wrongs=[],sections=[{name:"Nghe",correct:0,total:b.parts[0]},{name:"Đọc",correct:0,total:b.parts[1]}];(b.key||[]).forEach(function(k,i){var a=String(exam.answers[i]||"").trim().toUpperCase().replace(/\s+/g,"");if(a===k){correct++;sections[i<b.parts[0]?0:1].correct++;}else wrongs.push({number:i,q:"Câu "+(i+1),correct:k,ex:a?"Bạn chọn: "+a:"Chưa trả lời"});});var r={code:b.code,mode:exam.mode,date:day(),correct:correct,total:(b.key||[]).length,unscored:!b.key,seconds:examSeconds(),timing:exam.timing|| (exam.mode==="mock"?"standard":"unlimited"),wrongs:wrongs,sections:sections,writing:exam.answers.slice(b.parts[0]+b.parts[1]),answers:exam.answers.slice()};state.examAttempts=[r].concat(examHistory()).slice(0,100);if(b.key){state.results.push(r);state.results=state.results.slice(-25);}examDraftDelete();exam=null;state.examReviewIndex=0;if(b.key)earn(correct*5+10,"quizzes");else save();go("exam-result");}
function grammarAnswer(n){
 if(grammarChoice!==-1||n<0||n>=GRAMMAR[grammarIndex].opts.length)return;
 grammarChoice=n;
 var g=GRAMMAR[grammarIndex];
 if(n===g.a && state.grammarDone.indexOf(grammarIndex)<0){state.grammarDone.push(grammarIndex);earn(10);}
 save();render();
}
function nextGrammar(){var level=hskUILevel(state.level),ids=GRAMMAR.map((g,i)=>({g,i})).filter(x=>hskSameLevel(x.g.level,level)||(level===1&&x.g.level==null)).map(x=>x.i);if(!ids.length){go("grammar");return;}var next=ids[(ids.indexOf(grammarIndex)+1)%ids.length];if(billingGate()&&next>0&&!GRAMMAR[next]?.free){go("pro");return;}grammarIndex=next;grammarChoice=-1;render();}
function match(n){if(!matching||matching.locked||matching.selected.indexOf(n)>=0)return;var c=matching.cards[n];if(matching.matched.indexOf(c.id)>=0)return;matching.selected.push(n);if(matching.selected.length===2){matching.moves++;matching.locked=true;var a=matching.cards[matching.selected[0]],b=matching.cards[matching.selected[1]];if(a.id===b.id){matching.matched.push(a.id);matching.selected=[];matching.locked=false;earn(5);render();if(matching.matched.length===matching.cards.length/2)setTimeout(function(){alert("🦆 Hoàn thành! Bạn đã ghép đúng tất cả các cặp.");},80);}else{render();setTimeout(function(){if(matching){matching.selected=[];matching.locked=false;render();}},650);}}else render();}
function downloadData(){var blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});var link=document.createElement("a");link.href=URL.createObjectURL(blob);link.download="hsk-duck-tien-do-"+day()+".json";link.click();setTimeout(function(){URL.revokeObjectURL(link.href);},1000);}
function importData(file){if(!file)return;var reader=new FileReader();reader.onload=function(){try{var data=JSON.parse(reader.result);if(!data||typeof data!=="object"||!Array.isArray(data.learned)||!Array.isArray(data.results))throw Error("Định dạng không hợp lệ");if(!confirm("Nhập bản sao lưu sẽ thay thế tiến độ hiện tại. Tiếp tục?"))return;state=Object.assign({},seed,data);state.level=hskUILevel(state.level);save();go("home");alert("Đã nhập tiến độ thành công.");}catch(e){alert("Không đọc được dữ liệu hợp lệ: "+e.message);}};reader.readAsText(file);}
document.addEventListener("input",function(e){if(e.target.id==="duckGrammarSearch"){duckGrammarFilter=e.target.value;const el=document.getElementById("duckGrammarCards");if(el)el.innerHTML=duckGrammarCards(duckGrammarCatalog(duckGrammarLevel()));return;}if(e.target.id==="duckPracticeInput"&&duckPractice?.mode==="type"&&!duckPractice.feedback){duckPractice.typed=e.target.value;return;}if(e.target.id==="duckLinkedInput"){var room=e.target.closest(".duck-listen-shared"),l=room&&duckBook(room.dataset.listenBook),item=l&&duckListenItems(l).find(x=>x.id===room.dataset.listenItem);if(item){var old=duckLinkedProgress(l.id).listenDraftV812||{};duckLinkedSave(l.id,{listenDraftV812:Object.assign({},old,{[duckListenKey(item)]:e.target.value})});}return;}if(e.target.dataset.writingBook&&e.target.dataset.writingId){var id=e.target.dataset.writingBook,key=e.target.dataset.writingId,old=duckLinkedProgress(id).writtenV810||{};duckLinkedSave(id,{writtenV810:Object.assign({},old,{[key]:e.target.value})});return;}if(e.target.id==="duckGlobalQuery"){duckSearchResults();return;}if(e.target.id==="duckQuery"){duckQuery=e.target.value;duckPage=0;duckResults();return;}if(e.target.id==="vocabSearch"){vocabSearch=e.target.value;vocabPageIndex=0;renderVocabResults();}});
document.addEventListener("change",function(e){if(e.target.closest?.("#duckV8Quiz")&&duckLessonRoom)duckLessonCapture();if(e.target.id==="duckLessonModePicker"){const p=duckSession&&duckPack(duckSession.key);if(p?.bookId){duckLessonOpen(p,e.target.value);if(duckLessonRoom?.mode!==e.target.value)e.target.value=duckLessonRoom.mode;}return;}if(e.target.id==="duckListenRate"){state.settings.listenRateV813=duckListenRate(e.target.value);save();if(duckListenSpeech){var room=e.target.closest(".duck-listen-shared"),l=room&&duckBook(room.dataset.listenBook);duckListenStop();duckListenPlay(l);}return;}if(e.target.id==="duckLevel"){duckFolder=Number(e.target.value);duckPage=0;duckResults();return;}if(e.target.id==="flashMotionV716"){state.settings.flashMotion=e.target.checked;save();return;}if(e.target.id==="vocabLevel"){state.settings.studyScopeV729="library";save();vocabLevel=Number(e.target.value);vocabPageIndex=0;renderVocabResults();}if(e.target.id==="importFile")importData(e.target.files[0]);});
document.addEventListener("keydown",function(e){
 if(e.key==="Escape"&&!document.getElementById("duckProfileMenu")?.hidden){var menu=document.getElementById("duckProfileMenu");if(menu){menu.hidden=true;document.querySelector(".top-profile")?.setAttribute("aria-expanded","false");}}
 if(e.key==="Escape"&&document.getElementById("duckSearchDialog")){e.preventDefault();duckSearchClose();return;}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();if(document.getElementById("duckSearchDialog"))duckSearchClose();else duckSearchOpen();return;}
 if(e.target.id==="duckGlobalQuery"&&e.key==="Enter"){e.preventDefault();document.querySelector(".duck-search-result")?.click();return;}
 if(e.key==="Enter"&&e.target.id==="duckPracticeInput"&&!e.isComposing){e.preventDefault();duckPracticeAnswer(0);return;}
 if(urlPage()!=="flashcards"||duckLessonRoom&&(duckLessonRoom.stage!=="flash"||duckLessonRoom.mode!=="flash")||/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.target.tagName)||document.querySelector("dialog[open]"))return;
 if(e.key==="Enter"||e.key===" "){e.preventDefault();flipFlashcard();}
 else if(e.key==="Backspace"&&duckSession){e.preventDefault();if(duckSession.history.length)flashMove("previous");}
 else if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();flashMove(e.key==="ArrowLeft"?"left":"right");}
});
document.addEventListener("click",function(e){if(!e.target.closest(".duck-profile-menu,.top-profile")){var menu=document.getElementById("duckProfileMenu");if(menu){menu.hidden=true;document.querySelector(".top-profile")?.setAttribute("aria-expanded","false");}}if(Date.now()<flashSuppressClickUntil&&e.target.closest(".flash-central")){e.preventDefault();return;}var el=e.target.closest("[data-action]");if(!el)return;var action=el.dataset.action,id=Number(el.dataset.id),to=el.dataset.to;switch(action){
case "duckRankPeriod":if(["week","all"].includes(el.dataset.value)){duckRank.period=el.dataset.value;duckRank.data=null;void duckRankRefresh();}break;
case "duckRankRefresh":void duckRankRefresh();break;
case "duckRankJoin":void duckRankJoin(true);break;
case "duckRankLeave":void duckRankJoin(false);break;
case "nav":courseFlashIds=null;duckSession=null;duckPractice=null;duckStudyNav(to);break;
case "duckScope":state.settings.supplementExplicitV808=!duckScope();state.settings.studyScopeV729=state.settings.supplementExplicitV808?"lesson":"library";matching=null;vocabPageIndex=0;vocabSearch="";save();render();break;
case "duckDue":duckStartDue();break;
case "duckPrior":duckStartPrior(duckBook(el.dataset.book));break;
case "navCompact":duckToggleNav();break;
case "duckChooseGoal":document.getElementById("duckGoals")?.scrollIntoView({behavior:"smooth",block:"center"});document.querySelector(".duck-goal-card.is-current .btn")?.focus({preventScroll:true});break;
case "duckGoal":if(id>=1&&id<=9){duckSession=null;duckPractice=null;courseFlashIds=null;state.level=hskUILevel(id);vocabLevel=hskVocabLevel(id);vocabPageIndex=0;flashIndex=0;flipped=false;save();go("roadmap");}break;
case "duckResume":{var l=duckBook(el.dataset.book);if(l){var q=new URLSearchParams(location.hash.split("?")[1]||"");if(duckLessonRoom?.key===l.id&&urlPage()==="flashcards"){if(duckLinkedStages(l).every(Boolean)){duckSession=null;duckPractice=null;duckLessonRoom=null;go("roadmap");}else duckLessonStageOpen(duckLinkedPack(l.id),duckResumeStep(l));}else if(duckLinkedPack(l.id))duckLessonStageOpen(duckLinkedPack(l.id),duckLessonResumeTarget(l));else duckBookOpen(l);}break;}
case "duckSupplementOpen":{var l=duckBook(el.dataset.book);if(l)duckLinkedStep(l.id,duckResumeStep(l));break;}
case "duckLessonExit":{const fromGrammar=duckGrammarOrigin(),l=duckBook(el.dataset.book),step=duckLessonRoom?.stage==="speed"?"flash":duckLessonRoom?.stage||"flash";duckLessonCapture();duckLessonPersistDraft();duckSpeedPause(duckPractice);duckStopHands();duckSession=null;duckPractice=null;duckLessonRoom=null;if(fromGrammar){if(l)duckSelectLevel(l);state.settings.studyScopeV729="library";save();go("grammar");}else if(l)duckBookOpen(l);break;}
case "duckApplyMode":{const p=duckSession&&duckPack(duckSession.key);if(p?.bookId)duckApplyOpen(p,el.dataset.mode);break;}
case "duckApplyRestart":{const p=duckSession&&duckPack(duckSession.key),room=duckLessonRoom,m=room?.applyMode;if(p?.bookId&&room.stage==="practice"&&(m==="quiz"||m==="type")){room.practices[m]=duckLessonPractice(p,m,true);duckApplyActivate(p,m);render();}break;}
case "duckLessonMatch":duckLessonMatchPick(id);break;
case "duckLessonMatchReset":{if(duckLessonRoom){duckLessonCapture();duckLessonRoom.match=null;render();}break;}
case "duckLessonStage":{const p=duckLinkedPack(el.dataset.book||duckLessonRoom?.key);if(p)duckLessonStageOpen(p,el.dataset.value);break;}
case "duckLinkedStep":if(duckLessonRoom?.key===el.dataset.book&&urlPage()==="flashcards"){const p=duckLinkedPack(el.dataset.book);if(p)duckLessonStageOpen(p,el.dataset.value);break;}{const p=duckLinkedPack(el.dataset.book);if(p)duckLessonStageOpen(p,el.dataset.value);else duckLinkedStep(el.dataset.book,el.dataset.value);}break;
case "duckLinkedSpeak":{var p=duckLinkedPack(el.dataset.book),w=p&&duckPackWord(p,id);if(w)say(w.h);break;}
case "duckLinkedAudio":{var u=duckLinked(el.dataset.book);if(u?.dialogue[id])say(u.dialogue[id][0]);break;}
case "duckLinkedListen":{var u=duckLinked(el.dataset.book);if(u)say(u.listen,Number(el.dataset.speed)||.88);break;}
case "duckLinkedMark":break;
case "duckStageSubmit":{var l=duckBook(el.dataset.book);if(l&&["read","grammar"].includes(el.dataset.value))duckStageSubmit(l,el.dataset.value);break;}
case "duckLinkedDictation":{var u=duckLinked(el.dataset.book),input=document.getElementById("duckLinkedInput"),feedback=document.getElementById("duckLinkedFeedback");if(!u||!input||!feedback)break;var clean=function(t){return t.replace(/[\s\p{P}]/gu,"");};if(!input.value.trim()){feedback.textContent="Nhập câu vừa nghe.";break;}var ok=clean(input.value)===clean(u.listen);if(ok){if(!duckLinkedProgress(u.id).listen)earn(15,"listened");duckLinkedSave(u.id,{listen:true});render();feedback=document.getElementById("duckLinkedFeedback");}if(feedback)feedback.textContent=ok?"Chính xác!":"Chưa đúng. Hãy nghe lại và thử tiếp.";break;}
case "duckGrammarOpen":go("grammar");break;
case "duckGrammarLevel":if(id>=1&&id<=7){state.settings.grammarLevelV22=id;duckGrammarFilter="";save();go("grammar");}break;
case "duckGrammarPoint":{const p=duckGrammarCatalog(duckGrammarLevel()).find(x=>x.id===el.dataset.point);if(p){delete duckGrammarAnswers[p.id];go("grammar?point="+encodeURIComponent(p.id));}break;}
case "duckGrammarBack":state.settings.grammarLevelV22=duckGrammarLevel();save();go("grammar");break;
case "duckGrammarSpeak":if(el.dataset.sentence)say(el.dataset.sentence);break;
case "duckGrammarRetry":{const p=duckGrammarSelected();if(p){delete duckGrammarAnswers[p.id];render();}break;}
case "duckGrammarAnswer":{const p=duckGrammarSelected(),q=p&&duckGrammarQuestion(p,duckGrammarCatalog(duckGrammarLevel()));if(!q||!Number.isInteger(id)||id<0||id>=q.opts.length||Number.isInteger(duckGrammarAnswers[p.id]))break;duckGrammarAnswers[p.id]=id;if(id===q.a&&!duckGrammarDone(p)){const store=state.settings.grammarMasteryV22||(state.settings.grammarMasteryV22={});store[p.id]=true;earn(10,"quizzes");}save();render();break;}
case "duckListenLevel":{var level=Number(el.dataset.id),items=duckStudyBooks(level===79?7:level),l=items.find(x=>x.id===state.settings.activeBooksV728?.[level])||items[0];if(l)go(duckListenURL(l,null,"listening"));break;}
case "duckListenBook":{var l=duckBook(el.dataset.book);if(l)go(duckListenURL(l,null,"listening"));break;}
case "duckV8AudioSelect":{var l=duckBook(el.dataset.book),item=l&&duckListenItems(l).find(x=>x.id===el.dataset.value);if(item){duckListenStop();if(duckLessonRoom?.key===l.id&&duckLessonRoom.stage==="listen"&&urlPage()==="flashcards"){duckLessonRoom.audio=item.id;render();}else go(duckListenURL(l,item,urlPage()));}break;}
case "duckV8Listen":{if(duckListenSpeech){duckListenStop("Đã dừng · Nhấn phát để nghe lại.");}else duckListenPlay(duckBook(el.dataset.book));break;}
case "duckV8Hint":{var l=duckBook(el.dataset.book),item=l&&duckVisibleListeningItem(l),out=document.getElementById("duckLinkedFeedback");if(item&&out)out.textContent="Gợi ý nghĩa: "+item.v;break;}
case "duckV812Reveal":{var l=duckBook(el.dataset.book),item=l&&duckVisibleListeningItem(l),out=document.getElementById("duckListenAnswer");if(!item||!out)break;var open=out.hidden;out.hidden=!open;out.innerHTML=open?'<b lang="zh-CN">'+esc(item.h)+'</b><p>'+esc(item.v)+'</p><small>Xem đáp án không tính hoàn thành.</small>':"";el.textContent=open?"Ẩn đáp án":"Xem đáp án";el.setAttribute("aria-expanded",String(open));break;}
case "duckV8Dictation":{var l=duckBook(el.dataset.book),item=l&&duckVisibleListeningItem(l),input=document.getElementById("duckLinkedInput"),out=document.getElementById("duckLinkedFeedback");if(!item||!input||!out)break;if(!input.value.trim()){out.textContent="Nhập câu vừa nghe.";break;}if(duckListenKey({h:input.value})!==duckListenKey(item)){out.textContent="Chưa khớp câu mẫu. Hãy nghe lại hoặc xem gợi ý.";break;}var ids=duckV8Heard(l),key=duckListenKey(item);if(!ids.includes(key)){duckLinkedSave(l.id,{heardV812:ids.concat(key)});earn(3,"listened");}var next=duckListenItems(l).find(x=>!duckV8Heard(l).includes(duckListenKey(x)));out.innerHTML='<div class="notice"><b>Chính xác!</b><p>'+esc(item.h)+' · '+esc(item.v)+'</p></div>'+(next?button("Câu chưa đạt tiếp theo","duckV8AudioSelect",'data-book="'+l.id+'" data-value="'+next.id+'"',""):button("Hoàn thành · về bài học","duckLinkedStep",'data-book="'+l.id+'" data-value="practice"',""));duckListenRefresh(l);break;}
case "duckV8Submit":{var l=duckBook(el.dataset.book),step=el.dataset.value;if(l&&["read","grammar","context","test"].includes(step))duckV8Submit(l,step);break;}
case "duckLinkedSubmit":{var l=duckBook(el.dataset.book);if(l)duckLinkedSubmit(l);break;}
case "duckBookOpen":duckSearchClose();duckBookOpen(duckBook(el.dataset.book));break;
case "duckBookCheck":{var l=duckBook(el.dataset.book);if(!l||!Number.isInteger(id)||id<0||id>=4)break;var checks=duckBookChecks(l.id);if(!state.settings.textbookStudy||typeof state.settings.textbookStudy!=="object")state.settings.textbookStudy={};state.settings.textbookStudy[l.id]=checks.includes(id)?checks.filter(function(x){return x!==id;}):checks.concat(id);save();render();break;}
case "duckExamFilter":duckExamFilter=el.dataset.value;render();break;
case "duckProfile":{var menu=document.getElementById("duckProfileMenu");if(menu){menu.hidden=!menu.hidden;el.setAttribute("aria-expanded",String(!menu.hidden));}break;}
case "duckVocabScroll":document.getElementById("duckVocabListStart")?.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});break;
case "duckSearch":duckSearchOpen();break;
case "duckSearchClose":duckSearchClose();break;
case "duckSearchKind":duckSearchKind=el.dataset.value;document.querySelectorAll('[data-action="duckSearchKind"]').forEach(function(x){x.setAttribute("aria-pressed",String(x.dataset.value===duckSearchKind));});duckSearchResults();break;
case "duckSearchNav":duckSearchClose();duckSession=null;duckPractice=null;courseFlashIds=null;if(to==="flashcards")duckStudyNav(to);else go(to);break;
case "duckSearchWord":{var w=duckWord(id);if(!w)break;duckSearchClose();duckSession=null;duckPractice=null;courseFlashIds=null;state.settings.studyScopeV729="library";save();vocabLevel=w.level;vocabSearch=w.h;duckWordStatus="all";vocabPageIndex=0;go("vocab");requestAnimationFrame(function(){document.getElementById("duckVocabListStart")?.scrollIntoView({block:"start"});});break;}
case "duckSearchPack":duckSearchClose();duckOpen(duckPack(el.dataset.pack));break;
case "duckSearchLesson":duckSearchClose();duckSession=null;duckPractice=null;studyOpenLesson(id);break;
case "duckWordStatus":duckWordStatus=el.dataset.value;vocabPageIndex=0;render();break;
case "duckCatalog":duckCatalogMode="chapter";duckSavedOnly=false;duckQuery="";duckPage=0;render();break;
case "duckAll":duckCatalogMode="chapter";duckSavedOnly=false;duckFolder=0;duckQuery="";duckPage=0;render();break;
case "duckLibrary":duckSavedOnly=true;duckFolder=0;duckQuery="";duckPage=0;go("discover");break;
case "duckFolder":duckSavedOnly=false;duckFolder=id;duckPage=0;render();break;
case "duckPage":duckPage=id;duckResults();break;
case "duckOpen":duckOpen(duckPack(el.dataset.pack));break;
case "duckSave":{var p=duckPack(el.dataset.pack);if(!p)break;var saved=duckSaved();state.settings.savedPacks=saved.includes(p.key)?saved.filter(function(k){return k!==p.key;}):saved.concat(p.key);save();render();break;}
case "duckStart":duckPractice=null;duckStart(duckPack(el.dataset.pack));break;
case "duckPractice":duckPracticeStart(duckPack(el.dataset.pack),el.dataset.mode);break;
case "duckSpeedStart":duckSpeedStart();break;
case "duckSpeedAnswer":duckSpeedAnswer(id);break;
case "duckLessonMode":{const p=duckSession&&duckPack(duckSession.key);if(p?.bookId)duckLessonOpen(p,el.dataset.mode);break;}
case "duckLessonRestart":{const p=duckSession&&duckPack(duckSession.key),m=duckLessonRoom?.stage==="speed"?"speed":duckLessonRoom?.mode;if(!p?.bookId||!m)break;if(m==="speed"){duckSpeedPause(duckPractice);duckPractice=duckLessonRoom.practices.speed=duckLessonPractice(p,"speed",true);render();break;}if(m==="flash"){duckFlashSetup(p);}else{duckLessonRoom.practices[m]=duckLessonPractice(p,m,true);duckLessonActivate(p,m);render();}break;}
case "duckAnswer":duckPracticeAnswer(id);break;
case "duckPracticeNext":if(duckPractice&&duckPractice.feedback){var word=duckPractice.queue.shift();if(!duckPractice.feedback.ok)duckPractice.queue.push(word);duckPractice.feedback=null;duckPractice.typed="";render();}break;
case "vocabPaginate":{var pageIndex=Number(el.dataset.page);if(pageIndex>=0){vocabPageIndex=pageIndex;renderVocabResults();}break;}
case "studyListen":go("listening");break;
case "studyOpen":studyOpenLesson(id);break;
case "studyAnswer":{
 var l=STUDY_LESSONS[courseIndex];
 if(l&&l.expanded){var q=l.quiz[courseQuizPos];if(!q||!studyFree(l)||courseChoice>=0||id<0||id>=q.options.length)break;courseChoice=id;if(id===q.answer&&courseQuizPos===l.quiz.length-1&&!state.courseDone.includes(l.id)){state.courseDone.push(l.id);earn(12,"quizzes");save();}render();break;}
 if(!l||courseChoice>=0||id<0||id>=l.options.length)break;
 courseChoice=id;
 if(id===l.answer&&!state.courseDone.includes(l.id)){
   state.courseDone.push(l.id);earn(12,"quizzes");save();
 }
 render();break;
}
case "studyRetry":courseChoice=-1;render();break;
case "topicQuizNext":{var l=STUDY_LESSONS[courseIndex],q=l?.quiz?.[courseQuizPos];if(q&&courseChoice===q.answer&&courseQuizPos<l.quiz.length-1){courseQuizPos++;courseChoice=-1;render();}break;}
case "topicListen":go("listening");break;
case "topicFlash":{duckSession=null;var l=STUDY_LESSONS[id];if(l&&studyFree(l)){courseFlashIds=l.wordIds.slice();flashIndex=0;flipped=false;go("flashcards");}break;}
case "topicFlashExit":courseFlashIds=null;flashIndex=0;flipped=false;go("course-lesson");break;
case "studyNext":{
 var l=STUDY_LESSONS[courseIndex],arr=STUDY_LESSONS.filter(function(x){return hskSameLevel(x.level,l.level);});
 var next=arr[arr.findIndex(function(x){return x.id===l.id;})+1];
 if(next)studyOpenLesson(next.globalIndex);else go("roadmap");
 break;
}
case "studySpeak":{
 var l=STUDY_LESSONS[courseIndex],line=Number(el.dataset.line);
 if(l&&l.dialogue[line])say(l.dialogue[line][0]);break;
}
case "choosePlan":chosenPlan=Number(el.dataset.id)||30;go("checkout");break;
case "signInEmail":{var input=document.getElementById("hsk-login-email");window.HSKPayment?.signInEmail(input?.value||"").then(function(m){alert(m);}).catch(function(e){alert(e.message);});break;}
case "signInGoogle":window.HSKPayment?.signInGoogle().catch(function(e){alert(e.message);});break;
case "signOut":window.HSKPayment?.signOut().catch(function(e){alert(e.message);});break;
case "refreshAccess":window.HSKPayment?.refresh().catch(function(e){alert(e.message);});break;
case "planCheckout":if(el.disabled)break;el.disabled=true;window.HSKPayment?.createPlanCheckout("pro_"+chosenPlan).catch(function(e){el.disabled=false;alert(e.message);});break;
case "copyRecovery":{var rec=window.HSKPayment?.getRecoveryCode();if(!rec){alert("Chưa có mã khôi phục.");break;}if(navigator.clipboard?.writeText){navigator.clipboard.writeText(rec).then(function(){alert("Đã sao chép mã khôi phục. Hãy lưu riêng.");}).catch(function(){prompt("Sao chép mã khôi phục:",rec);});}else{prompt("Sao chép mã khôi phục:",rec);}break;}
case "restoreRecovery":{var inp=document.getElementById("hsk-recovery-input");window.HSKPayment?.restoreRecoveryCode(inp?.value||"").then(function(){alert("Đã kiểm tra và khôi phục quyền học.");go("checkout");}).catch(function(e){alert(e.message);});break;}
case "checkPayment":window.HSKPayment?.checkPayment().catch(function(e){alert(e.message);});break;
case "menu":mobileOpen=!mobileOpen;render();break;
case "learn":markLearn(id);break;
case "speak":{var w=duckPackWord(duckSession?duckPack(duckSession.key):duckPractice?duckPack(duckPractice.key):null,id);if(w)say(w.h);break;}
case "duckFlashSetup":duckFlashSetup(duckSession&&duckPack(duckSession.key));break;
case "duckFlashHands":if(duckFlashHands){duckStopHands();render();}else{duckFlashHands=true;render();duckHandsPlay();}break;
case "flashSpeakExample":{var ex=flashExampleV714(flashCurrentWord());if(ex?.cn)say(ex.cn);break;}
case "flashTranslateExample":flashTranslateExampleV717();break;
case "flip":flipFlashcard();break;
case "flashAgain":flashMove("left");break;
case "nextflash":flashMove("right");break;
case "prevflash":flashMove("previous");break;
case "rate":rate(id,el.dataset.grade);break;
case "examLevel":if(id>=1&&id<=7){window.HSKAdvancedRoom?.exit();if(exam){examDraftSave();exam=null;}state.settings.examLevelV807=id;duckExamFilter="all";save();go("exam?library=1");}break;
case "level":if(id>=1&&id<=9){if(urlPage()==="flashcards")duckStopHands();if(urlPage()==="exam"){window.HSKAdvancedRoom?.exit();if(exam){examDraftSave();exam=null;}}duckExamFilter="all";matching=null;duckSession=null;courseFlashIds=null;state.level=hskUILevel(id);vocabLevel=hskVocabLevel(id);vocabPageIndex=0;flashIndex=0;flipped=false;save();render();}break;
case "listen":say(LISTEN[listenIndex].h,Number(el.dataset.speed)||.88);break;
case "nextlisten":if(billingGate()){go("pro");break;}listenIndex=(listenIndex+1)%LISTEN.length;listenFeedback="";render();break;
case "checklisten":checkListen(false);break;
case "revealListen":checkListen(true);break;


case "grammarQuiz":go("grammar");break;
case "grammarAnswer":grammarAnswer(id);break;
case "nextGrammar":nextGrammar();break;
case "examPracticeSetup":{const book=examData().books[id];if(book&&book.parts){const drafts=examDraftMap();examPracticeSetup(examTitle(book),book.minutes,{practice:drafts[book.code+":practice"]||null,mock:drafts[book.code+":mock"]||null},(cfg,resume,mode)=>startExam(id,mode,cfg,resume),true);}break;}
case "advancedPracticeSetup":{const paper=(examData().advancedPapers||[]).find(p=>p.number===id),room=window.HSKAdvancedRoom;if(paper&&room){examPracticeSetup("HSK 7–9 · Đề "+String(paper.number).padStart(2,"0"),210,{practice:room.savedInfo?.(paper,"practice")||null,mock:room.savedInfo?.(paper,"mock")||null},(cfg,resume,mode)=>advancedBegin(paper,mode,cfg,resume,false),true);}break;}
case "startExam":startExam(id,el.dataset.mode);break;
case "examPause":examTogglePause();break;
case "advancedStart":{const paper=(examData().advancedPapers||[]).find(p=>p.number===id),mode=el.dataset.mode==="mock"?"mock":"practice",room=window.HSKAdvancedRoom;if(paper&&room){if(el.dataset.review==="1"){advancedBegin(paper,mode,null,false,true);break;}const saved=room.savedInfo?.(paper,mode);if(mode==="practice")examPracticeSetup("HSK 7–9 · Đề "+String(paper.number).padStart(2,"0"),210,{practice:saved||null,mock:room.savedInfo?.(paper,"mock")||null},(cfg,resume,selected)=>advancedBegin(paper,selected,cfg,resume,false),true);else advancedBegin(paper,mode,null,!!saved&&confirm("Tiếp tục bài thi thử đang lưu? Chọn Hủy để bắt đầu lượt mới."),false);}break;}
case "advancedExit":window.HSKAdvancedRoom?.exit();go("exam?library=1");break;
case "examLibrary":if(exam){examDraftSave();exam=null;}window.HSKAdvancedRoom?.exit();go("exam?library=1");break;
case "examPick":if(exam&&(!examNativeHas(examBook(exam.code))||window.HSKExamNative.ready(exam.code))&&examOptions(examBook(exam.code).level,exam.index+1).includes(el.dataset.value)&&!(exam.mode==="practice"&&examBook(exam.code).key?.[exam.index]&&exam.answers[exam.index])){exam.answers[exam.index]=el.dataset.value;examDraftSave();examRenderAnswers();}break;
case "examJump":if(exam&&id>=0&&id<exam.answers.length){exam.index=id;examDraftSave();examRenderAnswers();}break;
case "prevExam":if(exam&&exam.index>0){exam.index--;examDraftSave();examRenderAnswers();}break;
case "nextExam":if(exam&&exam.index<exam.answers.length-1){exam.index++;examDraftSave();examRenderAnswers();}break;
case "finishExam":if(exam&&(!examNativeHas(examBook(exam.code))||(exam.start&&window.HSKExamNative.ready(exam.code))))finishExam(false);break;
case "examExit":if(confirm("Thoát và bỏ lượt làm hiện tại?")){examDraftDelete();exam=null;save();go("exam?library=1");}break;
case "examReview":state.examReviewIndex=id;save();go("exam-result");break;
case "newGame":initMatch();render();break;
case "match":match(id);break;
case "saveName":var n=document.getElementById("profileName").value.trim();if(n){state.name=n.slice(0,35);save();render();}break;
case "exportData":downloadData();break;
case "resetData":if(confirm("Xóa toàn bộ dữ liệu học trên thiết bị này? Không thể hoàn tác nếu chưa xuất file sao lưu.")){state=Object.assign({},seed,{learned:[],reviews:{},activity:{},results:[],grammarDone:[],settings:{hidePinyin:false}});save();go("home");}break;
}});
document.addEventListener("input",function(e){if(exam&&e.target.id==="examText"){exam.answers[exam.index]=e.target.value;examDraftSave();}});
window.addEventListener("pagehide",()=>{duckLessonCapture();duckLessonPersistDraft();duckSpeedPause(duckPractice);});
window.addEventListener("hashchange",function(){duckListenStop();duckStopHands();if(urlPage()!=="flashcards"){duckSession=null;duckLessonRoom=null;}if(urlPage()!=="pack-practice"&&!(urlPage()==="flashcards"&&duckLessonRoom))duckPractice=null;render();});
window.addEventListener("hsk-billing-update",function(){duckRankSession();if(urlPage()==="flashcards"&&flashIsBusy())return;if(urlPage()==="flashcards"&&duckLessonRoom)duckLessonCapture();render();});
window.addEventListener("online",()=>{duckRankSession();void duckRankFlush();if(urlPage()==="leaderboard")void duckRankRefresh();});
window.addEventListener("hashchange",()=>{if(urlPage()==="leaderboard"){duckRankSession();if(duckRankUser())void duckRankRefresh();}});
setInterval(()=>{void duckRankFlush();},30000);
duckRankSession();
duckMigrateChapterReviews();
// Read-only test snapshots, available only to the loopback browser fixture.
// Never expose mutable application state or account information.
if(location.hostname==="127.0.0.1"&&window.__v28SpeechAudit){
 Object.defineProperty(window,"HSKDuckLocalAuditV28",{value:Object.freeze({
  listenDone:id=>{const l=duckBook(id);return l?duckListenDone(l):null;},
  xp:()=>state.xp,
  flash:id=>{const p=duckLinkedPack(id),d=duckSession;return {queue:d?d.queue.slice():[],done:d?.done,again:d?.again,passed:p?duckFlashPassed(p).slice():[],xp:state.xp};},
  flashBusy:()=>flashIsBusy()
 })});
}
setInterval(updateClock,1000);setInterval(duckSpeedTick,200);
render();
})();

