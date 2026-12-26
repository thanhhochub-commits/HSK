/* Original HSK Duck practice paper. Not an official past paper. */
(function(){
const pics={apple:"🍎",tea:"🍵",book:"📕",cat:"🐈",dog:"🐕",bus:"🚌",plane:"✈️",bike:"🚲",rice:"🍚",water:"💧",phone:"📱",clock:"🕒",rain:"🌧️",sun:"☀️",cup:"🥛",banana:"🍌",school:"🏫",home:"🏠",train:"🚆",hospital:"🏥",fish:"🐟",shoe:"👟",hat:"🧢",flower:"🌷"};
const sections=[];
const add=(title,instruction,rows,bank=null)=>sections.push({title,instruction,bank,rows:rows.map((r,i)=>({...r,n:sections.reduce((a,s)=>a+s.rows.length,0)+i+1}))});
const tf=["√","×"],abc=["A","B","C"],abcdef=["A","B","C","D","E","F"];
add("听力 · 第一部分","Nghe câu nói và xác định hình minh họa đúng hay sai.",[
{pic:"apple",audio:"这是一个苹果。",options:tf,key:"√"},
{pic:"cat",audio:"这是一只狗。",options:tf,key:"×"},
{pic:"book",audio:"这是我的书。",options:tf,key:"√"},
{pic:"bus",audio:"我坐飞机去北京。",options:tf,key:"×"},
{pic:"tea",audio:"我想喝茶。",options:tf,key:"√"}]);
add("听力 · 第二部分","Nghe và chọn hình A, B hoặc C.",[
{images:["water","rice","tea"],audio:"我想吃米饭。",options:abc,key:"B"},
{images:["bike","plane","bus"],audio:"他坐公共汽车去学校。",options:abc,key:"C"},
{images:["phone","book","cup"],audio:"这是我的手机。",options:abc,key:"A"},
{images:["rain","sun","clock"],audio:"今天下雨了。",options:abc,key:"A"},
{images:["dog","cat","fish"],audio:"她喜欢猫。",options:abc,key:"B"}]);
add("听力 · 第三部分","Nghe hội thoại rồi chọn một hình trong nhóm A–F.",[
{audio:"你去哪儿？我去学校。",options:abcdef,key:"D"},
{audio:"你想喝什么？我想喝水。",options:abcdef,key:"B"},
{audio:"你怎么去上海？我坐火车去。",options:abcdef,key:"F"},
{audio:"你家在哪儿？就在这儿。",options:abcdef,key:"A"},
{audio:"你买什么？我买香蕉。",options:abcdef,key:"C"}],
["home","water","banana","school","flower","train"]);
add("听力 · 第四部分","Nghe câu nói và câu hỏi, chọn đáp án phù hợp.",[
{audio:"我今年十八岁。问：他今年多大？",choices:["十六岁","十八岁","二十岁"],options:abc,key:"B"},
{audio:"我星期六去看电影。问：他什么时候看电影？",choices:["星期一","星期五","星期六"],options:abc,key:"C"},
{audio:"妈妈在医院工作。问：妈妈在哪儿工作？",choices:["医院","学校","家"],options:abc,key:"A"},
{audio:"我有三个杯子。问：他有几个杯子？",choices:["两个","三个","五个"],options:abc,key:"B"},
{audio:"小李下午两点回家。问：小李几点回家？",choices:["一点","三点","两点"],options:abc,key:"C"}]);
add("阅读 · 第一部分","Đọc chữ và Pinyin, xác định hình minh họa có phù hợp không.",[
{pic:"fish",text:"鱼",py:"yú",options:tf,key:"√"},
{pic:"shoe",text:"帽子",py:"màozi",options:tf,key:"×"},
{pic:"school",text:"学校",py:"xuéxiào",options:tf,key:"√"},
{pic:"banana",text:"苹果",py:"píngguǒ",options:tf,key:"×"},
{pic:"cup",text:"杯子",py:"bēizi",options:tf,key:"√"}]);
add("阅读 · 第二部分","Chọn hình A–F phù hợp với câu.",[
{text:"我想喝水。",py:"Wǒ xiǎng hē shuǐ.",options:abcdef,key:"F"},
{text:"爸爸坐飞机去上海。",py:"Bàba zuò fēijī qù Shànghǎi.",options:abcdef,key:"B"},
{text:"这是一只小狗。",py:"Zhè shì yì zhī xiǎo gǒu.",options:abcdef,key:"D"},
{text:"她在看书。",py:"Tā zài kàn shū.",options:abcdef,key:"A"},
{text:"今天下雨了。",py:"Jīntiān xià yǔ le.",options:abcdef,key:"E"}],
["book","plane","hat","dog","rain","water"]);
add("阅读 · 第三部分","Ghép mỗi câu hỏi với câu trả lời A–F.",[
{text:"你叫什么名字？",py:"Nǐ jiào shénme míngzi?",options:abcdef,key:"C"},
{text:"你家有几个人？",py:"Nǐ jiā yǒu jǐ ge rén?",options:abcdef,key:"F"},
{text:"现在几点？",py:"Xiànzài jǐ diǎn?",options:abcdef,key:"A"},
{text:"你是老师吗？",py:"Nǐ shì lǎoshī ma?",options:abcdef,key:"E"},
{text:"你去哪儿？",py:"Nǐ qù nǎr?",options:abcdef,key:"B"}],
["现在三点。","我去商店。","我叫王月。","谢谢你。","不是，我是学生。","四个人。"]);
add("阅读 · 第四部分","Chọn từ A–F điền vào chỗ trống.",[
{text:"我（　）中国人。",py:"Wǒ (　) Zhōngguó rén.",options:abcdef,key:"D"},
{text:"你想（　）什么？",py:"Nǐ xiǎng (　) shénme?",options:abcdef,key:"B"},
{text:"他今天（　）去学校。",py:"Tā jīntiān (　) qù xuéxiào.",options:abcdef,key:"E"},
{text:"我有三（　）书。",py:"Wǒ yǒu sān (　) shū.",options:abcdef,key:"A"},
{text:"（　）是我的妈妈。",py:"(　) shì wǒ de māma.",options:abcdef,key:"C"}],
["本","吃","她","是","不","很"]);
window.HSKDuckOriginal={code:"DUCK-HSK1-01",level:1,sections,pics};
})();