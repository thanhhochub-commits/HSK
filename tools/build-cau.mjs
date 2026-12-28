// tools/cau-van.txt + flash-examples-v717-*.json -> hsk-cau-v1.json, the sentences of the game Hạc Qua Suối: {level:[[words joined by a space, mark, pinyin, Vietnamese],...]}
import fs from "node:fs";
const root=new URL("../",import.meta.url),read=f=>fs.readFileSync(new URL(f,root),"utf8"),data={},out={};
for(const line of read("tools/cau-van.txt").split("\n")){
 if(!line||line[0]==="#")continue;
 const [level,id,...words]=line.split(" "),file=level==="7"?"79-1":level,e=(data[file]||(data[file]=JSON.parse(read("flash-examples-v717-"+file+".json")).entries))[id];
 if(!e)throw Error("no entry "+line);
 const mark=e.cn.slice(-1);
 if(words.join("")+mark!==e.cn)throw Error("differs from the example: "+line+" / "+e.cn);
 if(words.length<4||!e.vi||!e.py)throw Error("incomplete: "+line);
 (out[level]||(out[level]=[])).push([words.join(" "),mark,e.py.replace(/[.?!]$/,""),e.vi]);
}
fs.writeFileSync(new URL("hsk-cau-v1.json",root),JSON.stringify(out));
console.log("sentences",Object.entries(out).map(([k,v])=>k+":"+v.length).join(" "));
