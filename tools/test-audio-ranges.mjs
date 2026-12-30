import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {TransformStream} from 'node:stream/web';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const cues=JSON.parse(read('functions/_lib/hsk-exam-cues.js').split('export const cues=')[1].split(';')[0]);
const source=read('functions/api/exam-source/[code].js').replace(/^import .*$/m,'').replace("export async","async");
let size,bad=false;
const context={cues,Response,URL,AbortSignal,FixedLengthStream:class extends TransformStream{constructor(){super()}},fetch:async(url,{headers})=>{
 const [lo,hi]=headers.Range.slice(6).split('-').map(Number);
 assert.ok(lo>=0&&hi<size);
 const bytes=Uint8Array.from({length:hi-lo+1},(_,i)=>(lo+i)%251);
 const r=new Response(bytes,{status:206,headers:{"content-type":"audio/mpeg","content-range":"bytes "+lo+"-"+hi+"/"+(size+Number(bad))}});
 Object.defineProperty(r,'url',{value:url});return r;
}};
vm.runInNewContext(source,context);
let total=0;
for(const cue of Object.values(cues)){
 size=cue.s;
 for(let n=0;n<=cue.q.length;n++){
  const offset=n?cue.q[n-1]:0,header=n&&cue.h?cue.h[1]-cue.h[0]:0;
  const r=await context.mappedAudio(new Request('https://test.local',{headers:{Range:'bytes=0-511'}}),'id',cue,n);
  assert.equal(r.status,206);assert.equal(r.headers.get("content-range"),"bytes 0-511/"+(size-offset+header));
  const bytes=new Uint8Array(await r.arrayBuffer());
  assert.equal(bytes.length,512);assert.equal(bytes[header],offset%251);
  if(header)assert.equal(new DataView(bytes.buffer).getUint32(cue.h[2]+12-cue.h[0]),size-offset+header);
  total+=Number(n>0);
 }
}
bad=true;
await assert.rejects(context.mappedAudio(new Request('https://test.local',{headers:{Range:'bytes=0-10'}}),'id',Object.values(cues).at(-1),0));
console.log("PASS MP3 ranges, verified lengths and "+total+" question offsets with simulated source bytes");
