/* What a learner can wear: how many choices each part has, and which choices need wins in ranked matches.
   Names, pictures and the other conditions (XP, days in a row, words) live in LOOKS of hsk-chat-v1.js; tools/test-chat.mjs compares the two.
   shortcut: XP, days and words are counted on the learner's device, so only wins are checked here; move the counts to the account when prizes are worth cheating for. */
export const PARTS={av:13,fr:11,bb:9,bg:6,co:6,ti:11},WINS={fr:{10:3},ti:{8:1,9:10,10:50}};
export const cleanLook=(x,wins)=>Object.fromEntries(Object.entries(PARTS).map(([k,n])=>{const v=x?.[k];return [k,Number.isInteger(v)&&v>=0&&v<n&&!(WINS[k]?.[v]>wins)?v:0];}));
export const wearsWins=x=>Object.entries(WINS).some(([k,m])=>m[x?.[k]]);

/* Rude words are starred out; links and phone numbers are refused: learners of every age read this room. */
const RUDE=["địt","đụ","đéo","đếch","lồn","buồi","cặc","đm","đcm","đkm","dcm","dkm","vcl","vkl","vãi lồn","clgt","đm","đĩ","óc chó","thằng chó","fuck","fucking","shit","bitch","dick","pussy","操你妈","操你","傻逼","傻屄","妈的","他妈的","鸡巴","滚蛋"];
const HAN=/\p{Script=Han}/u,rude=new RegExp("(?<![\\p{L}\\p{M}])(?:"+RUDE.filter(w=>!HAN.test(w)).join("|")+")(?![\\p{L}\\p{M}])|"+RUDE.filter(w=>HAN.test(w)).join("|"),"giu");
const plain=x=>String(x??"").normalize("NFC").replace(/\p{M}{3,}/gu,"");
export const tidy=(x,max)=>plain(x).replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu," ").replace(/\s+/g," ").trim().slice(0,max).replace(rude,w=>"*".repeat(Math.min(6,[...w].length)));
/* private messages keep their line breaks and their words */
export const letter=(x,max)=>plain(x).replace(/\r\n?/g,"\n").replace(/(?!\n)[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu," ").replace(/\n{3,}/g,"\n\n").trim().slice(0,max);
export const fold=x=>String(x??"").toLowerCase().replace(/đ/g,"d").normalize("NFD").replace(/\p{M}/gu,"").replace(/\s+/g," ").trim();
export const unsafe=x=>/https?:|www\.|\b[a-z0-9-]{2,}\.(com|net|org|vn|io|me|xyz|info|app|dev|gg|cn|link|shop|top)\b/i.test(x)?"link":/(?:\+?\d[ .-]?){9,}/.test(x)?"phone":"";
