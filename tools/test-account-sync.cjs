// Two devices, one account: node tools/test-account-sync.cjs
const fs=require("fs"),path=require("path"),vm=require("vm"),assert=require("assert");
const src=fs.readFileSync(path.join(__dirname,"../hsk-account-v1.js"),"utf8");
let row=null,log=[],down=false;const copy=x=>JSON.parse(JSON.stringify(x)),wait=()=>new Promise(r=>setTimeout(r,20));
function device(){
 const m=new Map(),on={};let state={xp:0,learned:[]};
 const localStorage={getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),key:i=>[...m.keys()][i],get length(){return m.size}};
 const net=async(n,f)=>{if(down)throw Error("down");log.push(n);return copy(f()??null)};
 const learn={read:()=>net("read",()=>row),rev:()=>net("rev",()=>row?.rev),write:(v,r)=>net("write",()=>{if((row?.rev||0)!==r)return false;row={data:copy(v),rev:r+1};return true})};
 const add=(k,f)=>{(on[k]=on[k]||[]).push(f)};
 const w={HSKState:{get:()=>state,set:s=>{state=s||{xp:0,learned:[]}},show(){},name(){}},HSKPayment:{user:{id:"u",user_metadata:{}},learn,signOut:async()=>{}},HSK_BILLING_CONFIG:{}};
 const ctx=vm.createContext({window:w,localStorage,sessionStorage:localStorage,navigator:{onLine:true},document:{addEventListener:add,querySelector:()=>null,hidden:false},addEventListener:add,setTimeout:(f,t)=>setTimeout(f,t).unref(),clearTimeout,console,location:{hash:""}});
 vm.runInContext(src,ctx);
 return {start:async()=>{on["hsk-billing-update"].forEach(f=>f());await wait()},sync:async()=>{on.online.forEach(f=>f());await wait()},get s(){return state}};
}
(async()=>{
 const A=device(),B=device();A.s.xp=10;A.s.learned=["a"];
 await A.start();assert.equal(row.data.state.xp,10);
 await B.start();assert.deepEqual([B.s.xp,B.s.learned.join()],[10,"a"]);
 log=[];await A.sync();assert.deepEqual(log,["rev"]); // nothing new: a few bytes only
 log=[];A.s.xp=15;A.s.learned.push("b");await A.sync();assert.deepEqual(log,["write"]);
 log=[];B.s.xp=13;B.s.learned.push("c");await B.sync();assert.deepEqual(log,["write","read","write"]); // the other device was first: joined
 assert.deepEqual([row.data.state.xp,[...row.data.state.learned].sort().join()],[18,"a,b,c"]);
 log=[];await A.sync();assert.deepEqual(log,["rev","read"]);assert.deepEqual([A.s.xp,A.s.learned.length],[18,3]);
 down=true;A.s.xp=20;await A.sync();down=false;await A.sync();assert.equal(row.data.state.xp,20);
 console.log("account sync ok");process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
