/* One playback owner across lessons, games, placement and dictation. */
(function(){
 "use strict";
 const engine=window.speechSynthesis;
 const supported=!!(engine&&window.SpeechSynthesisUtterance);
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
 function clear(job){
   clearTimeout(job.timer);clearTimeout(job.guard);
   engine.removeEventListener?.("voiceschanged",job.ready);
 }
 function stop(){
   if(!current)return;
   const old=current;current=null;clear(old);stopped=Date.now();
   engine.cancel();
   old.cancel?.();
 }
 function play(input,opts={}){
   stop();
   const text=clean(input);
   if(!supported||!text){opts.error?.();return false;}
   const parts=chunks(text);
   const rate=Number(opts.rate)||(text.length < 5 ? 0.93 : 1);
   const job=current={cancel:opts.cancel};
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
 if(supported)engine.getVoices();
 window.addEventListener("pagehide",stop);
 window.HSKSpeech={supported,stop,play};
})();
