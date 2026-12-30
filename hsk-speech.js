/* One playback owner across lessons, games, placement and dictation.
   The voice is the first Mainland Mandarin voice in the device's own list, as on the site before 2026-12-29:
   on Windows that is the installed voice. Ranking online voices first left some computers silent. */
(function(){
 "use strict";
 const engine=window.speechSynthesis;
 const supported=!!(engine&&window.SpeechSynthesisUtterance);
 let current=null;
 const lang=v=>String(v.lang||"").toLowerCase().replace(/_/g,"-");
 function pick(){
   const list=Array.from(engine.getVoices()).filter(v=>window.navigator?.onLine!==false||v.localService!==false);
   return list.find(v=>/^(zh-cn|cmn-cn|zh-hans-cn)(-|$)/.test(lang(v)))||list.find(v=>/^(cmn|zh-hans)(-|$)/.test(lang(v)))||
     list.find(v=>/^zh(-tw|-sg)?$/.test(lang(v)))||null;
 }
 let media;
 function clear(job){
   clearTimeout(job.timer);
   if(job.ready)engine?.removeEventListener?.("voiceschanged",job.ready);
 }
 function stop(){
   const old=current;if(!old)return;
   current=null;clear(old);if(old.audio){old.audio.pause();old.audio.onended=old.audio.onerror=old.audio.onplaying=null;}
   if(old.utterance)engine.cancel();
   old.cancel?.();
 }
 function play(input,opts={}){
   stop();
   const text=String(input||"").trim().replace(/…+/g,"，");
   if(!text){opts.error?.();return false;}
   const job=current={cancel:opts.cancel};
   const active=()=>current===job;
   const rate=Math.max(.5,Math.min(2,Number(opts.rate)||.88));
   let started=false;
   function start(){
     if(started)return;
     started=true;opts.start?.(rate);
   }
   function done(ok){
     if(!active())return;
     current=null;clear(job);
     if(ok){opts.end?.();}
     else{opts.error?.();}
   }
   const parts=[];
   for(const phrase of text.match(/[^。！？；]*[。！？；]+|[^。！？；]+$/gu)||[text]){
     if(parts.length&&parts.at(-1).length+phrase.length<=110)parts[parts.length-1]+=phrase;
     else parts.push(...phrase.match(/[\s\S]{1,110}/g));
   }
   function remote(i,retry=false){
     if(!active())return;
     clear(job);
     if(!window.Audio){done(false);return;}

     // Reuse the media element so subsequent sentences remain user-initiated on mobile.
     const audio=job.audio=media||(media=new window.Audio());
     const url=new URL(retry?"https://translate.googleapis.com/translate_tts":"https://translate.google.com/translate_tts");
     url.search=new URLSearchParams({ie:"UTF-8",client:retry?"gtx":"tw-ob",tl:"zh-CN",q:parts[i]});
     const valid=()=>active()&&audio.src===url.href;
     function fail(){
       if(!valid())return;
       clear(job);audio.pause();
       if(!retry&&audio.currentTime<.1&&window.navigator?.onLine!==false){remote(i,true);return;}
       done(false);
     }
     audio.onplaying=()=>{
       if(!valid())return;
       clear(job);start();
       if(valid())job.timer=setTimeout(fail,8000+parts[i].length*900/rate);
     };
     audio.onended=()=>{
       if(!valid())return;
       if(i+1<parts.length)remote(i+1);else done(true);
     };
     audio.onerror=fail;
     audio.src=url.href;
     audio.preservesPitch=true;
     audio.playbackRate=rate/.88;
     job.timer=setTimeout(fail,16000);
     try{audio.play()?.catch(fail);}catch{fail();}
   }
   function read(voice,i=0){
     clear(job);
     const u=job.utterance=new window.SpeechSynthesisUtterance(parts[i]);
     const valid=()=>active()&&job.utterance===u;
     function fallback(){
       if(!valid())return;
       job.utterance=null;engine.cancel();remote(i);
     }
     u.lang=lang(voice);u.voice=voice;u.rate=rate;u.volume=1;
     let began=0;
     u.onstart=()=>{
       if(!valid())return;
       began=Date.now();clear(job);start();
       if(valid())job.timer=setTimeout(fallback,6000+parts[i].length*850/rate);
     };
     u.onend=()=>{
       if(!valid())return;
       if(!began||Date.now()-began<60){fallback();return;}
       if(i+1<parts.length)read(voice,i+1);else done(true);
     };
     u.onerror=fallback;
     job.timer=setTimeout(fallback,2200);
     try{if(engine.paused)engine.resume();engine.speak(u);}catch{fallback();}
   }
   const voice=supported&&pick();
   if(voice){read(voice);return true;}
   if(!window.Audio&&(!supported||engine.getVoices().length)){done(false);return false;}
   if(window.Audio||!supported||engine.getVoices().length){remote(0);return true;}
   job.ready=()=>{const v=active()&&pick();if(v)read(v);};
   engine.addEventListener?.("voiceschanged",job.ready);

   job.timer=setTimeout(()=>{job.ready();if(!job.utterance)remote(0);},400);
   return true;
 }
 if(supported)engine.getVoices();
 window.addEventListener("pagehide",stop);
 window.HSKSpeech={supported:supported||!!window.Audio,stop,play};
})();
