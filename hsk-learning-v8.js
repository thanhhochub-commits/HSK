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
 function plan(l,all){
  const peers=all.filter(x=>x.level===l.level&&x.id!==l.id);
  const rotate=l.n%Math.max(1,peers.length),p=peers.slice(rotate).concat(peers.slice(0,rotate));
  const g=grammar(l,p),r=reading(l,p),v=cloze(l);
  const meaning=l.words.map((w,i)=>make("Chọn nghĩa của "+w.h,w.v,l.words.map(x=>x.v),i+l.n,"Từ "+w.h+" có nghĩa "+w.v+(w.lessonExample?.cn?". Ví dụ: "+w.lessonExample.cn+" · "+(w.lessonExample.vi||""):"")+".","vocab")).filter(Boolean);
  const assessment=[...meaning.slice(0,8),...v.slice(0,6),...g.slice(0,4),...r.slice(0,4)];
  return {grammar:g,read:r,cloze:v,assessment,listening:listening(l)};
 }
 window.DUCK_V8={enrich,plan,norm};
})();