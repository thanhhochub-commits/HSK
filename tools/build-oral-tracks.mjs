import {references} from "../functions/_lib/hskk-practice.js";
import {promises as fs} from "node:fs";
import {gunzipSync} from "node:zlib";
import path from "node:path";
export async function buildOralTracks(root,output){
 const dest=path.join(output,"oral-audio");
 await fs.mkdir(dest,{recursive:true});
 for(const [code,{items}] of Object.entries(references))await fs.writeFile(path.join(dest,code+".json"),JSON.stringify(items));
 for(const code of ["H81311","H81312","H91311","H91312"]){
  const packed=await fs.readFile(path.join(root,"tools",code+".mp3.gz.b64"),"ascii");
  const mp3=gunzipSync(Buffer.from(packed,"base64"));
  const seconds=code.startsWith("H8")?1380:1500;
  if(mp3[0]!==255||Math.abs(mp3.length/6000-seconds)>.15)throw Error("Invalid track "+code);
  await fs.writeFile(path.join(dest,code+".mp3"),mp3);
 }
}
