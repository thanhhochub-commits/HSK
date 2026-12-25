// Rules of "Kéo Co Từ Vựng": pure functions, so tools/test-duel.mjs can check them without a server.
import {WORDS} from "./duel-words.js";
export const ROUNDS=10,TIME=12000,REVEAL=2800,PULL=500,LATE=900;
const pick=(list,rnd)=>list[Math.floor(rnd()*list.length)];
export function questions(level,rnd=Math.random){
 const pool=WORDS[level>=7?79:level]||WORDS[1],used=new Set(),qs=[];
 for(let i=0;i<ROUNDS;i++){
  let w;do w=pick(pool,rnd);while(used.has(w[0]));used.add(w[0]);
  const t=["hv","vh","hp"][i%3],field=t==="hv"?2:t==="vh"?0:1,opts=[w[field]];
  while(opts.length<4){const x=pick(pool,rnd);if(!opts.includes(x[field])&&x[2]!==w[2])opts.push(x[field]);}
  for(let j=3;j>0;j--){const k=Math.floor(rnd()*(j+1));[opts[j],opts[k]]=[opts[k],opts[j]];}
  qs.push({t,w,opts,a:opts.indexOf(w[field])});
 }
 return qs;
}
export function start(level,now,bot,rnd=Math.random){
 return {qs:questions(level,rnd),r:0,s:now+4000,A:[[],[]],sc:[0,0],run:[0,0],
  bot:bot?Array.from({length:ROUNDS},()=>[2500+Math.floor(rnd()*4500),rnd()<.62]):null,end:null};
}
export function answer(d,me,r,c,now){
 if(d.end||r!==d.r||d.A[me][r]||now<d.s-300||now>d.s+TIME+LATE)return false;
 const ms=Math.max(0,Math.min(TIME,now-d.s)),ok=c===d.qs[r].a;
 d.run[me]=ok?d.run[me]+1:0;
 const pts=ok?100+Math.round(50*(1-ms/TIME))+(d.run[me]>=3?20:0):0;
 d.A[me][r]={c,ms,pts};d.sc[me]+=pts;return true;
}
const skipped=(list,r)=>r>=2&&[r,r-1,r-2].every(i=>list[i]?.c===-1);
export function advance(d,now){
 let moved=false;
 while(!d.end){
  const r=d.r;
  if(d.bot&&!d.A[1][r]&&now>=d.s+d.bot[r][0]){const at=d.s+d.bot[r][0],q=d.qs[r];answer(d,1,r,d.bot[r][1]?q.a:(q.a+1)%4,at);moved=true;}
  const both=d.A[0][r]&&d.A[1][r],late=now>d.s+TIME+LATE;
  if(!both&&!late)break;
  for(const i of [0,1])if(!d.A[i][r]){d.A[i][r]={c:-1,ms:TIME,pts:0};d.run[i]=0;}
  moved=true;
  const gone=[skipped(d.A[0],r),skipped(d.A[1],r)],diff=d.sc[0]-d.sc[1];
  if(gone[0]||gone[1])d.end={win:gone[0]&&gone[1]?-1:gone[0]?1:0,why:"away"};
  else if(Math.abs(diff)>=PULL)d.end={win:diff>0?0:1,why:"pull"};
  else if(r===ROUNDS-1)d.end={win:diff===0?-1:diff>0?0:1,why:"score"};
  else{d.r++;d.s=(late?d.s+TIME+LATE:now)+REVEAL;}
 }
 return moved;
}
export function elo(a,b,score){const e=1/(1+10**((b-a)/400));return Math.round(32*(score-e));}
