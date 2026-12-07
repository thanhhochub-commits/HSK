/* HSK Duck V8: independently authored contextual exercises, preserving existing chapter IDs.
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
    l.words.push({id:4000000+Number(n)*100+i,level:79,bookId:l.id,h,p,v,source:"Capstone · từ đã đối chiếu",sourceV8:"capstone",lessonExample:ex?{cn:ex[0],vi:ex[1],src:"own"}:undefined});
   }
   l.capstoneSourceV8=true;
  }
  const dict=catalog.filter(w=>!w.flagged&&cn.test(w.h)&&w.p&&w.v);
  for(const l of lessons){
   if(l.sourceStatus!=="supplement"||l.level===79)continue;
   const used=new Set(l.words.map(w=>w.h)),added=[];
   const candidates=dict.filter(w=>w.level<=l.level&&!used.has(w.h)&&l.dialogue.some(d=>d[0].includes(w.h))).sort((a,b)=>b.h.length-a.h.length||b.level-a.level||a.id-b.id);
   for(const w of candidates){
    if(used.has(w.h)||[...used].some(h=>h.includes(w.h)||w.h.includes(h)))continue;
    const ex=l.dialogue.find(x=>x[0].includes(w.h));
    l.words.push({id:100000000+l.level*10000000+l.n*100000+w.id,level:l.level,bookId:l.id,h:w.h,p:w.p,v:w.v,source:"Kho từ vựng Duck · từ gặp trong câu",sourceV8:"context",lessonExample:{cn:ex[0],vi:ex[1],src:"own"}});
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
   const q=make("Khôi phục từ trong câu mẫu: "+ex[0].replace(w.h,"____")+" ("+ex[1]+")",w.h,l.words.filter(x=>x.h!==w.h).map(x=>x.h),result.length+l.n,"Câu mẫu: "+ex[0]+" · "+ex[1]+". Từ cần điền: "+w.h+" ("+w.v+").","vocab");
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
 function listening(l){
  const seen=new Set(),result=[];
  const lines=l.dialogue.slice();
  for(const g of l.grammar)if(g[2]&&g[3])lines.push([g[2],g[3]]);
  for(const [h,v] of lines){const key=norm(h);if(!key||seen.has(key)||!v)continue;seen.add(key);result.push({id:"s"+result.length,h,v});}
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