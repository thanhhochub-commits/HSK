import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";

const huihui={name:"Microsoft Huihui",lang:"zh-CN",localService:true};
const google={name:"Google 普通话",lang:"zh-CN",localService:false};
const taiwan={name:"Meijia",lang:"zh_TW",localService:true};
const cantonese={name:"Cantonese",lang:"zh-HK",localService:true};
let voices=[],queue=[],log=[];
const speechSynthesis=Object.assign(new EventTarget(),{getVoices:()=>voices,speak:u=>queue.push(u),cancel(){}});
class SpeechSynthesisUtterance{constructor(text){this.text=text;}}
let tick=0;const window={speechSynthesis,SpeechSynthesisUtterance,addEventListener(){}};
runInNewContext(readFileSync(new URL("../hsk-speech.js",import.meta.url),"utf8"),{window,SpeechSynthesisUtterance,setTimeout,clearTimeout,Date:{now:()=>tick+=100}});
const player=window.HSKSpeech,opts={start:()=>log.push("start"),end:()=>log.push("end"),error:()=>log.push("error"),cancel:()=>log.push("cancel")};
// the list of voices comes late
player.play("你好",opts);assert.equal(queue.length,0);
voices=[cantonese,taiwan,huihui,google];speechSynthesis.dispatchEvent(new Event("voiceschanged"));
assert.equal(queue.length,1);assert.equal(queue[0].voice,huihui);assert.equal(queue[0].rate,.88);
queue[0].onstart();queue[0].onend();queue[0].onend();assert.deepEqual(log,["start","end"]);
// spoken within the tap itself, at the asked speed
log=[];player.play("上去",{...opts,rate:.7});assert.equal(queue.length,2);assert.equal(queue[1].rate,.7);
// a new text replaces the old one; late events of the old one do nothing
player.play("下来",opts);queue[1].onerror({error:"interrupted"});queue[1].onend();assert.deepEqual(log,["cancel"]);
queue[2].onerror({error:"synthesis-failed"});assert.deepEqual(log,["cancel","error"]);
voices=[cantonese,taiwan];player.play("好",opts);assert.equal(queue.at(-1).voice,taiwan);player.stop();
voices=[cantonese];log=[];assert.equal(player.play("好",opts),false);assert.deepEqual(log,["error"]);
console.log("PASS original voice choice, late voices, speed, replacement and errors");

let source;
class Audio{
 constructor(){source=this;this.currentTime=0;}
 play(){this.running=true;this.onplaying();return Promise.resolve();}
 pause(){this.running=false;}
}
const mobile={Audio,addEventListener(){}};
runInNewContext(readFileSync(new URL("../hsk-speech.js",import.meta.url),"utf8"),{
 window:mobile,setTimeout,clearTimeout,URL,URLSearchParams
});
log=[];mobile.HSKSpeech.play("你好",opts);
assert.ok(source.running);assert.equal(new URL(source.src).searchParams.get("q"),"你好");
source.onended();assert.deepEqual(log,["start","end"]);
mobile.HSKSpeech.play("你好",opts);mobile.HSKSpeech.stop();assert.ok(!source.running);
mobile.HSKSpeech.play("学习",opts);source.onerror();assert.equal(new URL(source.src).hostname,"translate.googleapis.com");source.onerror();assert.equal(log.at(-1),"error");
console.log("PASS missing native engine, network playback, replay and stop");

const playerSource=readFileSync(new URL("../hsk-speech.js",import.meta.url),"utf8");
assert.doesNotMatch(playerSource,/Đang tải giọng|Đang đọc|Đã đọc xong|Đang chuẩn bị giọng|document\.body\.append/);
const hybrid={speechSynthesis,SpeechSynthesisUtterance,Audio,addEventListener(){}};
runInNewContext(playerSource,{window:hybrid,setTimeout,clearTimeout,URL,URLSearchParams});
voices=[huihui];log=[];
hybrid.HSKSpeech.play("学习。".repeat(50),opts);
const nativeJob=queue.at(-1);
nativeJob.onerror({error:"synthesis-failed"});
nativeJob.onend();
assert.deepEqual(log,["start"]);
const first=source.onended;
first();assert.deepEqual(log,["start"]);
source.onended();assert.deepEqual(log,["start","end"]);
hybrid.HSKSpeech.play("再见",opts);queue.at(-1).onend();
assert.equal(new URL(source.src).searchParams.get("q"),"再见");
hybrid.HSKSpeech.stop();assert.equal(log.at(-1),"cancel");
console.log("PASS no reading popups, failed or silent native voice and multiple chunks");
