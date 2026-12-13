/* Optional Azure Speech baseline pronunciation assessment (F0 only by owner configuration).
 * Short REST clips <=30 seconds; no paid fallback; never infer lexical tones from overall accuracy. */
const valid=x=>typeof x==="number"&&Number.isFinite(x)&&x>=0&&x<=100;
const score=x=>valid(x)?Math.round(x):null;
const base64=b=>{let s="";for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s);};
export function azureEnabled(env){
 return env.HSK_AZURE_F0==="1"&&typeof env.AZURE_SPEECH_KEY==="string"&&env.AZURE_SPEECH_KEY.length>=16&&/^[a-z0-9]{2,63}$/i.test(env.AZURE_SPEECH_RESOURCE||"");
}
export function parsePronunciation(p){
 const n=p?.NBest?.[0];if(p?.RecognitionStatus!=="Success"||!n)return null;
 const accuracy=score(n.AccuracyScore),fluency=score(n.FluencyScore);
 if(accuracy===null||fluency===null)return null;
 const words=Array.isArray(n.Words)?n.Words.slice(0,160).map(w=>({word:String(w.Word||"").slice(0,60),accuracy:score(w.AccuracyScore),error:["Omission","Insertion","Mispronunciation","None"].includes(w.ErrorType)?w.ErrorType:null})).filter(w=>w.word):[];
 return {accuracy,fluency,words};
}
export async function assessPronunciation(env,bytes,reference,scripted,fetcher=fetch){
 if(!azureEnabled(env))return {status:"disabled"};
 if(bytes.length<16044||bytes.length>960044||!reference||reference.length>2500)return {status:"unsupported"};
 const params={ReferenceText:reference,GradingSystem:"HundredMark",Granularity:"Word",Dimension:"Comprehensive",EnableMiscue:scripted?"True":"False"};
 try{
  const url="https://"+env.AZURE_SPEECH_RESOURCE+".cognitiveservices.azure.com/stt/speech/recognition/conversation/cognitiveservices/v1?language=zh-CN&format=detailed&profanity=raw";
  const r=await fetcher(url,{method:"POST",headers:{"Ocp-Apim-Subscription-Key":env.AZURE_SPEECH_KEY,"Pronunciation-Assessment":base64(new TextEncoder().encode(JSON.stringify(params))),"Content-Type":"audio/wav; codecs=audio/pcm; samplerate=16000","Accept":"application/json"},body:bytes,redirect:"error",signal:AbortSignal.timeout(20000)});
  if(!r.ok)return {status:r.status===429?"quota":"unavailable"};
  const result=parsePronunciation(await r.json());
  return result?{status:"ok",...result,basis:scripted?"source":"recognized_text"}:{status:"unavailable"};
 }catch{return {status:"unavailable"};}
}
export function aggregatePronunciation(parts){
 const validParts=parts.filter(p=>p.assessment?.status==="ok"&&p.weight>0);
 if(!validParts.length)return {status:parts.find(p=>p.assessment?.status==="quota")?"quota":"unavailable"};
 const sum=validParts.reduce((s,p)=>s+p.weight,0);
 return {status:validParts.length===parts.length?"ok":"partial",accuracy:Math.round(validParts.reduce((s,p)=>s+p.weight*p.assessment.accuracy,0)/sum),fluency:Math.round(validParts.reduce((s,p)=>s+p.weight*p.assessment.fluency,0)/sum),basis:validParts.every(p=>p.assessment.basis==="source")?"source":"recognized_text",words:validParts.flatMap(p=>p.assessment.words).slice(0,300),coverage:validParts.length,total:parts.length};
}
