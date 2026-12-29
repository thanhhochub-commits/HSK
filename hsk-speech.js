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
   const list=Array.from(engine.getVoices());
   return list.find(v=>/^(zh-cn|cmn-cn|zh-hans-cn)(-|$)/.test(lang(v)))||list.find(v=>/^(cmn|zh-hans)(-|$)/.test(lang(v)))||
     list.find(v=>/^zh(-tw|-sg)?$/.test(lang(v)))||null;
 }
 function clear(job){clearTimeout(job.timer);engine.removeEventListener?.("voiceschanged",job.ready);}
 function stop(){
   if(!supported)return;
   const old=current;current=null;
   if(old)clear(old);
   engine.cancel();
   old?.cancel?.();
 }
 function play(input,opts={}){
   stop();
   const text=String(input||"").trim();
   if(!supported||!text){opts.error?.();return false;}
   const job=current={cancel:opts.cancel};
   const done=call=>{if(current!==job)return;current=null;clear(job);call?.();};
   function read(voice){
     clear(job);
     const u=job.utterance=new SpeechSynthesisUtterance(text); // kept on the job: Chrome drops the end event of a collected one
     u.lang=lang(voice);u.voice=voice;u.rate=Number(opts.rate)||.88;
     u.onstart=()=>{if(current===job)opts.start?.(u.rate);};
     u.onend=()=>done(opts.end);
     u.onerror=e=>done(/^(interrupted|canceled)$/.test(e.error)?opts.cancel:opts.error);
     try{engine.speak(u);}catch{done(opts.error);}
   }
   const voice=pick();
   if(voice){read(voice);return true;}
   if(engine.getVoices().length){done(opts.error);return false;}
   // The list of voices arrives a moment after the page.
   job.ready=()=>{const v=current===job&&pick();if(v)read(v);};
   engine.addEventListener?.("voiceschanged",job.ready);
   job.timer=setTimeout(()=>{job.ready();if(!job.utterance)done(opts.error);},3000);
   return true;
 }
 if(supported)engine.getVoices();
 window.addEventListener("pagehide",stop);
 window.HSKSpeech={supported,stop,play};
})();
