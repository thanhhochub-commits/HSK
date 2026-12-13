"""Read-only vocabulary pronunciation triage; dictionary candidates are not certified corrections."""
import json, re, subprocess, unicodedata
from pathlib import Path
from pypinyin import pinyin, Style

raw = subprocess.check_output(["node", "-e", """
const fs=require('node:fs'),vm=require('node:vm');
const ctx={window:{}};vm.createContext(ctx);
for(const file of fs.readdirSync('.').filter(x=>/^hsk-vocab-list-.*-v21\\.js$/.test(x)||x==='hsk-vocab-corrections-v21.js').sort())
 vm.runInContext(fs.readFileSync(file,'utf8'),ctx);
const map=new Map(ctx.window.HSK_VOCAB_IMPORTED.map(x=>[x.level+':'+x.n,x]));
for(const x of ctx.window.HSK_VOCAB_CORRECTIONS||[])map.set(x.level+':'+x.n,x);
process.stdout.write(JSON.stringify([...map.values()]));
"""],text=True)
rows=json.loads(raw)
han=re.compile(r"^[\u3400-\u9fff]+$")
def bare(s):
    s=s.lower().replace("ı","i").replace("u:","ü").replace("v","ü")
    s=unicodedata.normalize("NFD",s)
    s="".join(c for c in s if c not in "\u0300\u0301\u0304\u030c")
    return re.sub(r"[\s'’·\-1-5]", "", unicodedata.normalize("NFC",s))
def normalize(s):
    return unicodedata.normalize("NFC",s.lower().replace("ı","i").replace("’","'").replace("u:","ü").replace("v","ü"))
def match_word(word, expected, spell_only=True):
    choices=pinyin(word,style=Style.NORMAL if spell_only else Style.TONE,heteronym=True)
    clean=bare if spell_only else lambda x: re.sub(r"[\s'’·\-]", "",normalize(x))
    variants={0}
    target=clean(expected)
    for options in choices:
        variants={pos+len(z) for pos in variants for option in options if (z:=clean(option)) and target.startswith(z,pos)}
        if not variants:return False
    return len(target) in variants
spelling=[];tones=[];skipped=0;reviewed=0
for x in rows:
    h,p=x.get("h",""),x.get("p","")
    if not han.fullmatch(h) or not p or not re.fullmatch(r"[\w\u00c0-\u024f\u0300-\u036f'’·\- /:]+",p):
        skipped+=1;continue
    alternatives=[a.strip() for a in p.split("/") if a.strip()]
    if not alternatives:skipped+=1;continue
    reviewed+=1
    if not any(match_word(h,a) for a in alternatives):
        spelling.append({k:x.get(k) for k in ("level","n","h","p","v")})
    elif not any(match_word(h,a,False) for a in alternatives):
        # Sandhi, neutral tones, variant readings and dictionary omissions can be valid.
        tones.append({k:x.get(k) for k in ("level","n","h","p","v")})
report={"total":len(rows),"checkedSimpleHanzi":reviewed,"complexSkipped":skipped,"spellingCandidates":len(spelling),"toneCandidates":len(tones),"spelling":spelling,"tone":tones}
Path("audit/v28-pinyin-candidates.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
print("PINYIN_TRIAGE",json.dumps({k:v for k,v in report.items() if k not in ("spelling","tone")},ensure_ascii=False))
for x in spelling:print("PINYIN_SPELLING",json.dumps(x,ensure_ascii=False))
for x in tones[:100]:print("PINYIN_TONE_SAMPLE",json.dumps(x,ensure_ascii=False))
