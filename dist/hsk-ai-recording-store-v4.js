/* Local private recordings. No remote upload until the learner explicitly consents. */
(function(){
"use strict";
let connection;
function open(){
 if(!connection)connection=new Promise((resolve,reject)=>{
  if(!window.indexedDB){reject(Error("IndexedDB unavailable"));return;}
  const r=indexedDB.open("hsk-duck-ai-recordings-v4",1);
  r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains("attempts"))r.result.createObjectStore("attempts");};
  r.onsuccess=()=>{const db=r.result;db.onversionchange=()=>{db.close();connection=null;};resolve(db);};
  r.onerror=()=>reject(r.error||Error("Storage unavailable"));
  r.onblocked=()=>reject(Error("Storage blocked"));
 }).catch(e=>{connection=null;throw e;});
 return connection;
}
async function tx(mode,action){
 const db=await open();
 return new Promise((resolve,reject)=>{
  const t=db.transaction("attempts",mode);let r;
  try{r=action(t.objectStore("attempts"));}catch(e){t.abort();reject(e);return;}
  t.oncomplete=()=>resolve(r?.result);t.onerror=()=>reject(t.error||Error("Storage error"));t.onabort=()=>reject(t.error||Error("Storage aborted"));
 });
}
const read=key=>tx("readonly",s=>s.get(key));
const write=(key,value)=>tx("readwrite",s=>s.put(value,key));
const remove=key=>tx("readwrite",s=>s.delete(key));
window.HSKAIRecordingStore={read,write,remove};
})();
