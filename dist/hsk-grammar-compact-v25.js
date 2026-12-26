/* V25: compact grammar display. Keep V23/V24 source banks intact.
 * Canonical entries merge explicitly reviewed equivalent meanings; roadmap remains lesson-specific.
 */
(function(){
 const source=window.HSK_GRAMMAR_V23||[];
 const key=t=>String(t||"").normalize("NFKC").trim().replace(/\s+/g,"").replace(/\.{2,}|…+/g,"…");
 const id=(level,title)=>String(level)+":"+key(title);
 const rows=new Map(source.map(p=>[id(p.level,p.title),p]));
 const redirects=new Map();
 function merge(toLevel,toTitle,fromLevel,fromTitle){
  const a=id(toLevel,toTitle),b=id(fromLevel,fromTitle);
  if(a===b||!rows.has(a)||!rows.has(b)||redirects.has(b))throw Error("Invalid V25 merge: "+a+" <- "+b);
  redirects.set(b,a);
 }
 // Identical use, repeated across levels. Keep the main introduction in one band.
 for(const [l,t,other] of [
 [1,"太…了",[2]],[2,"没有…那么…",[3]],[2,"应该",[3]],[2,"动词 + 到",[3]],
 [2,"还是 (hỏi lựa chọn)",[1]],[3,"一边…一边…",[4,5]],[3,"对…感兴趣",[4]],
 [3,"除了…还…",[5]],[3,"只要…就…",[4]],[4,"既…又…",[5]],[4,"无论…都…",[5]],
 [4,"即使…也…",[3,79]],[4,"只有…才…",[5,79]],[4,"与其…不如…",[5,6]],
 [4,"既然…就…",[6]],[5,"有助于",[6]],[5,"从而",[79]],[5,"尽管…仍然…",[79]],
 [6,"鉴于",[79]]])for(const n of other)merge(l,t,n,t);
 // Explicit close variants. Keep distinct grammatical functions (会 ability vs prediction, 了 aspect vs change, etc.).
 merge(3,"为了",4,"为了…");
 merge(1,"是…的",3,"是…的 (nhấn mạnh)");
 merge(2,"得 (bổ ngữ mức độ)",3,"动词 + 得很…");
 merge(1,"跟",3,"跟 + 人 + 动词");
 merge(4,"不仅…而且…",4,"不但…而且…");
 merge(4,"不仅…而且…",5,"不仅…还…");
 merge(4,"既…又…",5,"既…也…");
 merge(4,"尽管…还是…",5,"尽管…仍然…");
 merge(5,"一旦…就…",6,"一旦…便…");
 merge(3,"先…再…",5,"先…然后…");
 merge(6,"伴随",79,"伴随着");
 merge(4,"按照",79,"按照…进行…");
 merge(4,"随着",6,"随着…逐渐…");
 merge(4,"随着",79,"随着…不断…");
 merge(3,"越来越…",3,"越来越不…");
 // 还是 and 或者 already have separate explanations. Remove redundant comparison card,
 // retain a contrast example in the 还是 card and don't equate mastery of the two particles.
 merge(2,"还是 (hỏi lựa chọn)",3,"还是 / 或者");
 function root(k){const seen=new Set();while(redirects.has(k)){if(seen.has(k))throw Error("V25 cycle");seen.add(k);k=redirects.get(k);}return k;}
 function compact(examples){
  const unique=[];for(const e of examples||[]){if(!Array.isArray(e)||!e[0]||!e[1])continue;const k=key(e[0]);if(!unique.some(x=>key(x[0])===k))unique.push(e);}
  if(unique.length<=2)return unique;
  return [unique[0],unique[unique.length-1]];
 }
 const edits=new Map();
 function edit(l,t,rule,pairs){const k=id(l,t);if(!rows.has(k)||redirects.has(k))throw Error("Missing edit: "+k);edits.set(k,{rule,examples:pairs});}
 edit(1,"是…的","是…的 nhấn mạnh thời gian, nơi chốn, cách thức hoặc người thực hiện một việc đã xảy ra.",[["我是昨天来的。","Tôi đến hôm qua."],["我是坐公交车来的。","Tôi đến bằng xe buýt."]]);
 edit(1,"跟","跟 + người: cùng ai làm việc gì hoặc học/làm theo người đó, tùy ngữ cảnh.",[["我跟妈妈一起去学校。","Tôi đến trường cùng mẹ."],["我跟老师学汉语。","Tôi học tiếng Trung với giáo viên."]]);
 edit(1,"很","Trong câu vị ngữ tính từ, 很 thường làm câu tự nhiên; 不 đứng trước tính từ để phủ định.",[["今天很冷。","Hôm nay trời lạnh."],["他不忙。","Anh ấy không bận."]]);
 edit(1,"几点","几点 hỏi giờ; 点 chỉ giờ, 分 chỉ phút, 半 là 30 phút.",[["你几点起床？","Bạn thức dậy lúc mấy giờ?"],["我八点半上课。","Tôi vào lớp lúc tám giờ rưỡi."]]);
 edit(1,"地点 + 有","Địa điểm + 有/没有 + danh từ: giới thiệu có hoặc không có người, vật tại một nơi.",[["桌子上有一本书。","Trên bàn có một quyển sách."],["教室里没有学生。","Trong lớp không có học sinh."]]);
 edit(1,"数词 + 量词 + 名词","Số từ + lượng từ + danh từ; 个 dùng phổ biến, 口 thường đếm thành viên gia đình.",[["我买了三个苹果。","Tôi mua ba quả táo."],["我家有四口人。","Nhà tôi có bốn người."]]);
 edit(2,"还是 (hỏi lựa chọn)","还是 nối phương án trong câu hỏi lựa chọn; phân biệt với 或者 thường dùng trong câu kể.",[["你想喝茶还是喝咖啡？","Bạn muốn uống trà hay cà phê?"],["我想喝茶或者咖啡。","Tôi muốn uống trà hoặc cà phê."]]);
 edit(2,"得 (bổ ngữ mức độ)","Động từ + 得 + tính từ/cụm tính từ miêu tả cách thức hoặc mức độ thực hiện. Có tân ngữ thì thường lặp động từ hoặc đưa tân ngữ ra trước.",[["他说汉语说得很流利。","Anh ấy nói tiếng Trung rất lưu loát."],["她跑得很快。","Cô ấy chạy rất nhanh."]]);
 edit(3,"越来越…","越来越 + tính từ/động từ chỉ tâm lý diễn tả mức độ thay đổi dần; cũng có thể dùng 越来越不… để diễn tả xu hướng phủ định.",[["天气越来越冷。","Thời tiết ngày càng lạnh."],["我越来越不喜欢熬夜。","Tôi ngày càng không thích thức khuya."]]);
 edit(3,"先…再…","先…再… hoặc 先…然后… biểu thị thứ tự hai hành động.",[["我先洗手，再吃饭。","Tôi rửa tay trước rồi ăn cơm."],["我们先查资料，然后写报告。","Chúng tôi tra tài liệu trước, sau đó viết báo cáo."]]);
 edit(4,"不仅…而且…","Nêu quan hệ tăng tiến; có thể dùng 不但…而且… hoặc 不仅…还… tùy câu.",[["这个办法不仅简单，而且有效。","Cách này không chỉ đơn giản mà còn hiệu quả."],["她不但会说汉语，还会说英语。","Cô ấy không những biết nói tiếng Trung mà còn biết nói tiếng Anh."]]);
 edit(4,"既…又…","既…又… hoặc 既…也… nối hai đặc điểm, hành động hay trách nhiệm cùng tồn tại.",[["这个方案既简单又实用。","Phương án này vừa đơn giản vừa thiết thực."],["我们既要考虑成本，也要保证质量。","Chúng ta vừa phải cân nhắc chi phí vừa phải đảm bảo chất lượng."]]);
 edit(4,"尽管…还是…","尽管 thừa nhận một tình huống bất lợi; 还是, 仍然 hoặc 却 có thể dẫn ý tương phản.",[["尽管天气很冷，他还是去跑步了。","Dù trời rất lạnh, anh ấy vẫn đi chạy bộ."],["尽管时间紧迫，团队仍然仔细检查。","Dù thời gian gấp, nhóm vẫn kiểm tra kỹ."]]);
 edit(4,"随着","随着 + sự biến đổi làm nền cho diễn biến khác; 不断, 逐渐 có thể chỉ quá trình tiếp diễn ở vế thích hợp.",[["随着技术不断发展，工作方式也在改变。","Cùng với công nghệ không ngừng phát triển, cách làm việc cũng thay đổi."],["随着经验的积累，他的能力逐渐提高。","Cùng với việc tích lũy kinh nghiệm, năng lực của anh ấy dần tăng lên."]]);
 edit(4,"按照","按照 + căn cứ, quy định hoặc trình tự để thực hiện một hành động; có thể đi với 进行.",[["请按照要求填写表格。","Hãy điền biểu mẫu theo yêu cầu."],["我们按照计划进行调整。","Chúng tôi tiến hành điều chỉnh theo kế hoạch."]]);
 edit(5,"一旦…就…","Một khi điều kiện xảy ra, hệ quả thường theo sau; 一旦…便… là biến thể trang trọng.",[["一旦发现问题，就应该及时处理。","Một khi phát hiện vấn đề, nên xử lý kịp thời."],["一旦获得批准，便可启动项目。","Một khi được phê duyệt, có thể khởi động dự án."]]);
 edit(6,"伴随","伴随/伴随着 nêu hiện tượng xuất hiện cùng một diễn biến khác.",[["技术进步往往伴随着新的挑战。","Tiến bộ công nghệ thường đi kèm những thách thức mới."],["伴随着人口增长，住房需求也在增加。","Cùng với dân số tăng, nhu cầu nhà ở cũng tăng."]]);
 const canonical=new Map();
 for(const [k,p] of rows)if(!redirects.has(k)){
  const e=edits.get(k);
  canonical.set(k,{...p,rule:e?.rule||p.rule,examples:e?.examples||compact(p.examples),oldIds:new Set([k,...(p.aliases||[]).map(t=>id(p.level,t))])});
 }
 for(const [k,p] of rows)if(redirects.has(k)){
  const target=canonical.get(root(k));target.oldIds.add(k);for(const t of p.aliases||[])target.oldIds.add(id(p.level,t));
 }
 // Exact old canonical IDs take precedence over old aliases that may have overlapped.
 const byOld=new Map();
 for(const [k,p] of canonical)for(const old of p.oldIds)if(!byOld.has(old))byOld.set(old,k);
 for(const k of rows.keys())byOld.set(k,root(k));
 const points=[...canonical.values()].map(p=>({...p,oldIds:[...p.oldIds]}));
 function lookup(old){const k=byOld.get(old);return k?canonical.get(k):null;}
 window.HSK_GRAMMAR_V25={points,compact,lookup,removed:source.length-points.length};
})();