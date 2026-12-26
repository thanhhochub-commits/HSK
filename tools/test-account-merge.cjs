// Merging the copy on the device with the copy in the account: node tools/test-account-merge.cjs
const assert=require("assert"),{merge}=require("../hsk-account-v1.js");
const base={name:"Vy",level:2,xp:100,streak:3,lastStudy:"2026-12-20",learned:[1,2,3],reviews:{1:{interval:1,next:10}},activity:{"2026-12-20":{learned:2}},results:[{code:"A",date:"2026-12-01"}],settings:{savedPacks:["a","b"],flash:{x:[1]},examDraft:{answers:["A",""]},plus:{mist:[{k:"w:1",n:1,at:5},{k:"w:2",n:1,at:6}]}}};
const copy=x=>JSON.parse(JSON.stringify(x));
const phone=copy(base),pc=copy(base);
phone.xp=130;phone.learned.push(4);phone.reviews[1]={interval:3,next:30};phone.lastStudy="2026-12-21";phone.streak=4;phone.activity["2026-12-20"].learned=5;phone.settings.savedPacks=["b"];phone.results.push({code:"B",date:"2026-12-21"});phone.settings.plus.mist=[{k:"w:2",n:4,at:9}];
pc.xp=150;pc.learned.push(5);pc.reviews[2]={interval:1,next:20};pc.activity["2026-12-20"].learned=3;pc.level=3;pc.settings.savedPacks.push("c");pc.results.push({code:"C",date:"2026-12-10"});pc.settings.examDraft.answers=["A","B"];
for(const [m,t] of [[phone,pc],[pc,phone]]){
 const r=merge(base,m,t);
 assert.equal(r.xp,180);assert.deepEqual([...r.learned].sort(),[1,2,3,4,5]);assert.equal(r.reviews[1].next,30);assert.equal(r.reviews[2].next,20);
 assert.equal(r.streak,4);assert.equal(r.lastStudy,"2026-12-21");assert.equal(r.activity["2026-12-20"].learned,6);assert.equal(r.level,3);
 assert.deepEqual([...r.settings.savedPacks].sort(),["b","c"]);assert.deepEqual(r.results.map(x=>x.code),["A","C","B"]);assert.deepEqual(r.settings.examDraft.answers,["A","B"]);
 assert.deepEqual(r.settings.plus.mist,[{k:"w:2",n:4,at:9}]);
}
// a guest's first login: both counts add up, the account's own name and level stay
const guest={name:"Bạn",level:1,xp:20,streak:1,lastStudy:"2026-12-26",learned:[1,9],reviews:{},activity:{},results:[],settings:{}};
let r=merge(undefined,guest,base,true);assert.equal(r.xp,120);assert.equal(r.name,"Vy");assert.equal(r.level,2);assert.deepEqual(r.learned,[1,2,3,9]);assert.equal(r.streak,1);
// same account again without a common copy: never counted twice
r=merge(undefined,copy(base),base,false);assert.deepEqual(r,base);const more=copy(base);more.xp=110;assert.equal(merge(undefined,more,base,false).xp,110);
// nothing changed here, wiped there on purpose
assert.deepEqual(merge(base,copy(base),{...copy(base),learned:[]}).learned,[]);
// keys in another order (the database sorts them) are not a change
assert.equal(merge({a:{x:1,y:2}},{a:{x:1,y:3}},{a:{y:2,x:1}}).a.y,3);
console.log("account merge ok");
