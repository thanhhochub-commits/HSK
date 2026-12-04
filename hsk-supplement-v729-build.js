/* Original HSK Duck topic supplements. The chapter titles/order follow the supplied catalog;
 * word lists, passages and tests here are independently authored and await textbook/teacher review. */
(function(){
 const raw=window.DUCK_SUPPLEMENT_ROWS_V729||[];
 const explanations={
 "2-1":"最 đứng trước tính từ để diễn tả mức độ cao nhất.","2-2":"每天 chỉ tần suất; cụm thời gian thường đứng trước động từ.","2-3":"在 + địa điểm + từ chỉ phương vị diễn tả vị trí.","2-4":"给 + người nhận đặt trước động từ 介绍.","2-5":"比较 đứng trước tính từ, chỉ mức độ tương đối.","2-6":"因为 giới thiệu nguyên nhân, 所以 giới thiệu kết quả.","2-7":"离 nối hai địa điểm để nói về khoảng cách.","2-8":"一下 sau động từ làm hành động ngắn hoặc lời yêu cầu nhẹ nhàng.","2-9":"还没 phủ định việc đã hoàn thành tính đến hiện tại.","2-10":"到 làm bổ ngữ kết quả, ví dụ 找到 là tìm thấy.","2-11":"比 nối đối tượng được so sánh với đối tượng làm chuẩn.","2-12":"太 + tính từ + 了 nhấn mạnh mức độ quá cao.","2-13":"正在 đứng trước động từ chỉ hành động đang diễn ra.","2-14":"过 sau động từ chỉ trải nghiệm đã từng có.","2-15":"准备 + động từ chỉ dự định thực hiện.",
 "3-4":"先 diễn tả bước đầu, 再 diễn tả bước tiếp theo.","3-5":"越来越 + tính từ diễn tả sự thay đổi tăng dần.","3-6":"到 sau động từ chỉ đạt kết quả.","3-7":"Động từ + thời lượng + 了 cuối câu diễn tả trạng thái kéo dài tới hiện tại.","3-8":"跟 + người + động từ chỉ hành động theo một người.","3-9":"比以前 + động từ + 得 + tính từ diễn tả mức độ so với trước đây.","3-10":"没有…那么… chỉ mức độ thấp hơn đối tượng hoặc kỳ vọng.","3-11":"记得 + động từ nhắc nhớ việc cần làm.","3-12":"把 đưa tân ngữ lên trước động từ để nhấn mạnh kết quả xử lý.","3-13":"是…的 nhấn mạnh cách thức của sự kiện đã xảy ra.","3-14":"把 + vật + 带到 + địa điểm + 来 diễn tả mang vật đến một nơi.","3-15":"虽然 nêu sự nhượng bộ, 但是 nêu kết quả đối lập.","3-16":"一…就… diễn tả hành động xảy ra ngay sau hành động khác.","3-17":"应该 + động từ đưa ra lời khuyên hoặc điều nên làm.","3-18":"只要…就… nêu điều kiện đủ.","3-19":"出 sau động từ có thể chỉ kết quả nhận biết.","3-20":"对…有影响 diễn tả ảnh hưởng lên một đối tượng."
 };
 const fixes={
 "3-14":["把…带到…来","我把文件带到办公室来。","Tôi mang tài liệu đến văn phòng."],
 "4-12":["对…感兴趣","孩子对自然现象很感兴趣。","Trẻ em rất hứng thú với hiện tượng tự nhiên."],
 "6-15":["由…加工而成","有些雕刻由天然岩石加工而成。","Một số tác phẩm điêu khắc được gia công từ đá tự nhiên."],
 "79-1":["在…之间","教育机会在不同群体之间可能存在差距。","Cơ hội giáo dục giữa các nhóm có thể tồn tại chênh lệch."]
 };
 const parsed=raw.map(line=>{
  const [key,terms,pattern,a,b]=line.split("|"),[level,n]=key.split("-").map(Number);
  const words=terms.split(";").map((t,i)=>{const [h,p,v]=t.split("~");return {id:2000000+level*10000+n*100+i,h,p,v,level,bookId:"book-"+key};});
  const dialogue=[a.split("~"),b.split("~")];
  let [title,...hint]=pattern.split(":");let fix=fixes[key];
  if(fix){title=fix[0];if(!dialogue.some(d=>d[0]===fix[1]))dialogue.push(fix.slice(1));}
  const segments=title.match(/[\u3400-\u9fff]+/g)||[];
  const example=fix?fix.slice(1):dialogue.find(d=>segments.every(t=>d[0].includes(t)))||dialogue[1];
  const grammar=[[title,explanations[key]||hint.join(":").trim()||"Quan sát cấu trúc trong ví dụ.",example[0],example[1]]];
  words.forEach(w=>{const d=dialogue.find(d=>d[0].includes(w.h));if(d)w.lessonExample={cn:d[0],vi:d[1],src:"own"};});
  return {id:"book-"+key,n,level,sourceStatus:"supplement",pages:"Chủ đề bổ trợ",audioRef:"Không dùng audio sách",words,grammar,dialogue,listen:dialogue[1][0]};
 });
 function question(q,answer,wrong,slot){const options=[...new Set(wrong.filter(x=>x!==answer))].slice(0,3),a=slot%(options.length+1);options.splice(a,0,answer);return [q,options,a];}
 parsed.forEach((l,index)=>{
  const peers=parsed.filter(x=>x.level===l.level&&x.id!==l.id),near=peers.slice(index%Math.max(1,peers.length)).concat(peers);
  const tests=l.words.map((w,i)=>question("“"+w.h+"” nghĩa là gì?",w.v,l.words.map(x=>x.v),l.n+i));
  l.dialogue.slice(0,2).forEach((d,i)=>tests.push(question("Chọn bản dịch đúng: "+d[0],d[1],l.dialogue.map(x=>x[1]).concat(near.flatMap(x=>x.dialogue.map(y=>y[1]))),l.n+i+1)));
  l.questions=tests;
 });
 window.DUCK_SUPPLEMENT_LESSONS_V729=parsed;
})();