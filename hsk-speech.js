/* One playback owner across lessons, games, placement and dictation. */
(function(){
 "use strict";
 const engine=window.speechSynthesis;
 const device=!!(engine&&window.SpeechSynthesisUtterance);
 const supported=device||!!window.Audio;
 let current=null,stopped=0;
 const mute=new Set(); // voices that were asked to speak and stayed silent: an online voice that cannot reach its server reports nothing
 const lang=v=>String(v.lang||"").toLowerCase().replace(/_/g,"-");
 function rank(v){
   const tag=lang(v);
   if(!/^(zh|cmn)(?:-(?:hans|hant))?(?:-(?:cn|sg|tw))?$/.test(tag)||
      /cantonese|yue|粤|粵|四川|东北|陝西|陕西|河南|辽宁|山東|山东/i.test(v.name))return -1;
   if(navigator.onLine===false&&v.localService===false)return -1;
   const mainland=/-cn$/.test(tag)||tag==="zh-hans"||tag==="cmn";
   return (mainland?100:0)+(/natural|neural|premium|enhanced|自然|晓晓|云希|xiaoxiao|yunxi/i.test(v.name)?35:0)
     +(/google|tingting|ting-ting|meijia/i.test(v.name)?10:0)+(v.localService?2:0);
 }
 function voices(){
   return Array.from(engine.getVoices()).filter(v=>rank(v)>=0&&!mute.has(v.voiceURI||v.name)).sort((a,b)=>rank(b)-rank(a));
 }
 function clean(s){
   return String(s||"").trim().replace(/[（(]([^()（）]+)[）)]/g,"$1")
     .replace(/…+/g,"，").replace(/([。！？；，])\s+/g,"$1");
 }
 // Only split long passages, preferring complete sentences and retaining their punctuation.
 function chunks(s){
   const result=[];
   while(s.length>120){
     let cut=0;
     for(const re of [/[。！？；]/,/[，、：\s]/]){
       for(let i=118;i>=36;i--)if(re.test(s[i])){cut=i+1;break;}
       if(cut)break;
     }
     if(!cut)cut=119;
     if(/[\uD800-\uDBFF]/.test(s[cut-1])||/[”’」』]/.test(s[cut]))cut++;
     result.push(s.slice(0,cut));s=s.slice(cut);
   }
   if(s)result.push(s);
   return result;
 }
 // Ready-made recordings: giong/*.bin, made by tools/giong/, several clips in one file chosen by a hash of the text.
 // They sound the same on every device; the device voice reads only what has no recording.
 const VERSION=1,FILES={w:2048,s:8192},boxes=new Map();
 const place=text=>{
   let h=2166136261;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619)>>>0;
   const kind=text.length<=6&&!/[，。！？、；：]/.test(text)?"w":"s";
   return "giong/"+kind+(h%FILES[kind]).toString(36)+".bin?v="+VERSION;
 };
 async function open(url){
   const res=await fetch(url);if(!res.ok)throw Error("voice "+res.status);
   const buf=await res.arrayBuffer(),n=new DataView(buf).getUint32(0,true);
   if(n>buf.byteLength-4)throw Error("voice file");
   const box=new Map();let at=4+n;
   for(const [key,size] of JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)))){box.set(key,new Blob([new Uint8Array(buf,at,size)],{type:"audio/mpeg"}));at+=size;}
   return box;
 }
 function box(text){
   const url=place(text);let b=boxes.get(url);
   if(!b){
     b=open(url);boxes.set(url,b);b.catch(()=>boxes.delete(url));
     if(boxes.size>60)boxes.delete(boxes.keys().next().value);
   }
   return b;
 }
 const clip=(text,py)=>box(text).then(b=>py&&b.get(text+"|"+py)||b.get(text)||null,()=>null);
 let tape=null,link="";
 // Phones let a page start sound later only on a player that a touch has already started once.
 function unlock(){
   if(tape||!window.Audio)return;
   tape=new Audio("data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==");
   tape.play()?.catch(()=>{});
 }
 function hush(){if(tape){tape.onplaying=tape.onended=tape.onerror=null;tape.pause();}}
 function clear(job){
   clearTimeout(job.timer);clearTimeout(job.guard);
   engine?.removeEventListener?.("voiceschanged",job.ready);
 }
 function stop(){
   if(!current)return;
   const old=current;current=null;clear(old);hush();
   if(old.spoken){stopped=Date.now();engine.cancel();}
   old.cancel?.();
 }
 function play(input,opts={}){
   stop();
   const text=clean(input);
   if(!supported||!text){opts.error?.();return false;}
   if(!window.Audio)return speak(text,opts);
   unlock();
   const job=current={cancel:opts.cancel},rate=Number(opts.rate)||1;let begun=false,left=false;
   const other=()=>{ // no recording, or it cannot be played here
     if(current!==job||left)return;left=true;clear(job);hush();
     if(begun||!device){current=null;opts.error?.();}else speak(text,opts);
   };
   job.guard=setTimeout(other,4000);
   clip(text,opts.py).then(sound=>{
     if(current!==job||left)return;
     if(!sound)return other();
     if(link)URL.revokeObjectURL(link);
     tape.src=link=URL.createObjectURL(sound);
     tape.defaultPlaybackRate=tape.playbackRate=rate;tape.preservesPitch=true;
     tape.onplaying=()=>{if(begun||current!==job)return;begun=true;clearTimeout(job.guard);opts.start?.(rate);};
     tape.onended=()=>{if(current!==job)return;current=null;clear(job);hush();opts.end?.();};
     tape.onerror=other;
     tape.play()?.catch(other);
   });
   return true;
 }
 // Fetch a recording early, so that the tap is answered at once.
 function ready(input){const text=clean(input);if(text&&window.Audio&&!navigator.connection?.saveData)box(text).catch(()=>{});}
 function speak(text,opts){
   if(!device){current=null;opts.error?.();return false;}
   const parts=chunks(text);
   const rate=Number(opts.rate)||(text.length < 5 ? 0.93 : 1);
   const job=current={cancel:opts.cancel,spoken:true};
   function finish(ok){
     if(current!==job)return;
     current=null;clear(job);
     if(ok)opts.end?.();else opts.error?.();
   }
   function read(i,voice){
     if(current!==job)return;
     if(i>=parts.length){finish(true);return;}
     const u=job.utterance=new SpeechSynthesisUtterance(parts[i]);
     u.lang=lang(voice);u.voice=voice;u.rate=rate;
     const active=()=>current===job&&job.utterance===u;
     let alive=false;
     const next=()=>{ // the voice failed or stayed silent: the same words with the next one
       job.utterance=null;mute.add(voice.voiceURI||voice.name);engine.cancel();
       const other=voices()[0];if(other)setTimeout(()=>read(i,other),60);else{mute.clear();finish(false);}
     };
     u.onstart=()=>{alive=true;if(active()){clearTimeout(job.guard);opts.start?.(rate);}};
     u.onend=()=>{if(!active())return;clearTimeout(job.guard);if(alive||parts[i].length<2)read(i+1,voice);else next();};
     u.onerror=e=>{
       if(!active())return;clearTimeout(job.guard);
       if(/^(interrupted|canceled)$/.test(e.error)){current=null;clear(job);opts.cancel?.();return;}
       next();
     };
     clearTimeout(job.guard);job.guard=setTimeout(()=>{if(active()&&!alive)next();},voice.localService===false?2200:3000);
     // Chrome can keep a paused queue from an earlier page, and drops words given in the same moment as a cancel.
     try{engine.resume?.();engine.speak(u);}catch{finish(false);}
   }
   job.ready=()=>{
     if(current!==job)return;
     const voice=voices()[0];if(!voice)return;
     clear(job);const wait=60-(Date.now()-stopped);if(wait>0)job.timer=setTimeout(()=>read(0,voice),wait);else read(0,voice);
   };
   if(!engine.getVoices().length){
     engine.addEventListener?.("voiceschanged",job.ready);
     job.timer=setTimeout(()=>{job.ready();if(!job.utterance)finish(false);},3000);
   }else if(voices().length)job.ready();
   else{finish(false);return false;}
   return true;
 }
 if(device)engine.getVoices();
 window.addEventListener("pagehide",stop);
 window.HSKSpeech={supported,stop,play,ready};
})();
