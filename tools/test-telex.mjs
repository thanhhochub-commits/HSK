// Thả Hạc must accept a word typed through a Vietnamese (Telex) keyboard.
import assert from "node:assert";
import {readFileSync} from "node:fs";
const s=readFileSync(new URL("../hsk-games-v1.js",import.meta.url),"utf8");
const typed=s.match(/(const typed=[^\n]*|function typed\([^\n]*)/)[0];
const {hit,reach,unglue}=new Function(typed+"\n"+s.slice(s.indexOf("const KEYS="),s.indexOf("HP.spells=spells"))+"\nreturn {hit:(r,k)=>typed(r)===k||spells(r,k),reach,unglue}")();
for(const [raw,key,want] of [["xuéheng","xuesheng",true],["ưo","wo",true],["ưomen","women",true],["mâm","mama",true],["nihao","nihao",true],["hào","hao",true],["ni","nihao",false],["ma","mama",false],["gê","gege",false]])
 assert.equal(!!hit(raw,key),want,`${raw} for ${key}`);
assert.equal(reach("ni","nihao"),2);
assert.equal(unglue("nihao","mama"),"nihao");
console.log("PASS Telex typing in Thả Hạc");
