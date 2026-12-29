/** Fingerprint of the sources that draw the home screen; a prepared home screen from other sources is not published. */
import { promises as fs } from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
export async function shellStamp(root){
 const h=createHash("sha256");
 for(const f of ["app-hsk-billing-v22-7.js","hsk-plus-v1.js","hsk-games-v1.js","hsk-games-tran-v1.js","hsk-games-suoi-den-v1.js","hsk-games-the-ca-v1.js","hsk-chat-v1.js","hsk-tin-v1.js","hsk-depth-v1.js","hsk-motion-v1.js"])h.update((await fs.readFile(path.join(root,f),"utf8")).replace(/\r\n/g,"\n"));
 return "home "+h.digest("hex").slice(0,16);
}
