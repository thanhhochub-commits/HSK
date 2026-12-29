import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";

const native={name:"Mandarin",lang:"zh_CN",localService:true};
const online={name:"Xiaoxiao Natural",lang:"zh-CN",localService:false};
const cantonese={name:"Cantonese Natural",lang:"zh-HK",localService:true};
let voices=[],queue=[],ended=0,errors=0;
const speechSynthesis=Object.assign(new EventTarget(),{
 getVoices:()=>voices,
 speak:u=>queue.push(u),
 cancel(){queue.at(-1)?.onerror({error:"canceled"});}
});
class SpeechSynthesisUtterance{constructor(text){this.text=text;}}
const window={speechSynthesis,SpeechSynthesisUtterance,addEventListener(){}};
const navigator={onLine:true};
runInNewContext(readFileSync(new URL("../hsk-speech.js",import.meta.url),"utf8"),{window,navigator,SpeechSynthesisUtterance,setTimeout,clearTimeout});
const player=window.HSKSpeech;
const tick=()=>new Promise(ok=>setTimeout(ok,90)),heard=u=>{u.onstart();u.onend();};
const opts={rate:.7,end:()=>ended++,error:()=>errors++};
player.play("上去",opts);
player.play("虽然…但是…",opts);
voices=[cantonese,native,online];
speechSynthesis.dispatchEvent(new Event("voiceschanged"));await tick();
assert.equal(queue.length,1);
assert.equal(queue[0].voice,online);
assert.equal(queue[0].rate,.7);
assert.equal(queue[0].text,"虽然，但是，");
queue[0].onerror({error:"network"});await tick();
assert.equal(queue[1].voice,native);
queue[0].onend();
assert.equal(ended,0);
heard(queue[1]);
assert.equal(ended,1);
navigator.onLine=false;
const passage="我们明天去图书馆。".repeat(40);
player.play(passage,opts);await tick();
for(let i=2;i<queue.length;i++){
 assert.ok(queue[i].text.length<=120);
 assert.equal(queue[i].voice,native);
 heard(queue[i]);
}
assert.equal(queue.slice(2).map(u=>u.text).join(""),passage);
assert.equal(ended,2);
player.play("我在家。",opts);await tick();player.stop();queue.at(-1).onend();
assert.equal(ended,2);assert.equal(errors,0);
voices=[cantonese,online];
assert.equal(player.play("中国",opts),false);
assert.equal(errors,1);
// an online voice that never starts: the device voice takes over by itself
navigator.onLine=true;voices=[{name:"Google 普通话",voiceURI:"g2",lang:"zh-CN",localService:false},native];
let n=queue.length;player.play("你们好",opts);await tick();
assert.equal(queue[n].voice.voiceURI,"g2");
await new Promise(ok=>setTimeout(ok,2400));
assert.equal(queue[n+1].voice,native);assert.equal(queue[n+1].text,"你们好");heard(queue[n+1]);assert.equal(ended,3);
n=queue.length;player.play("谢谢",opts);await tick();assert.equal(queue[n].voice,native);
console.log("PASS silent voice skipped, Mandarin loading, voice ranking, local fallback, rate, long passages and cancellation");
