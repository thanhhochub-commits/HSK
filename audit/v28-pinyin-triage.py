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
def match_choices(choices, expected, spell_only=True):
    clean=bare if spell_only else lambda x: re.sub(r"[\s'’·\-]", "",normalize(x))
    variants={0}
    target=clean(expected)
    for options in choices:
        variants={pos+len(z) for pos in variants for option in options if (z:=clean(option)) and target.startswith(z,pos)}
        if not variants:return False
    return len(target) in variants
def match_word(word, expected, spell_only=True, character_fallback=False, teaching_variants=False):
    style=Style.NORMAL if spell_only else Style.TONE
    choices=pinyin(word,style=style,heteronym=True)
    if character_fallback:
        # Phrase dictionaries may provide only one reading; individual character readings
        # are a weaker spelling check and never certify contextual pronunciation.
        single=[pinyin(ch,style=style,heteronym=True)[0] for ch in word]
        if len(choices)==len(single):
            choices=[list(dict.fromkeys(a+b)) for a,b in zip(choices,single)]
    if word.endswith("儿") and expected.endswith("r"):
        choices[-1]=list(dict.fromkeys(choices[-1]+["r"]))
    if teaching_variants and not spell_only:
        # Neutral tones and teaching-mode 一/不 sandhi require contextual review,
        # but should not be mistaken for a different syllable spelling.
        choices=[list(dict.fromkeys(opts+[bare(opt) for opt in opts])) for opts in choices]
        for i,ch in enumerate(word):
            if ch=="一" and i+1<len(word):choices[i]+= ["yí","yì"]
            if ch=="不" and i+1<len(word):choices[i]+= ["bú"]
    return match_choices(choices,expected,spell_only)
spelling=[];tones=[];variants=[];contextual=[];skipped=0;reviewed=0;complex_rows=[];partial_alternatives=[]
for x in rows:
    h,p=x.get("h",""),x.get("p","")
    if not han.fullmatch(h) or not p or not re.fullmatch(r"[\w\u00c0-\u024f\u0300-\u036f'’·\- /:]+",p):
        skipped+=1;complex_rows.append({k:x.get(k) for k in ('level','n','h','p','v')});continue
    alternatives=[a.strip() for a in p.split("/") if a.strip()]
    if not alternatives:skipped+=1;continue
    reviewed+=1
    entry={k:x.get(k) for k in ("level","n","h","p","v")}
    if len(alternatives)>1:
        invalid=[a for a in alternatives if not match_word(h,a,True,True)]
        if invalid:partial_alternatives.append(dict(entry,invalidAlternatives=invalid))
    if not any(match_word(h,a,True,True) for a in alternatives):
        spelling.append(entry)
    elif any(match_word(h,a,False) for a in alternatives):
        pass
    elif any(match_word(h,a,False,True) for a in alternatives):
        contextual.append(entry)
    elif any(match_word(h,a,False,True,True) for a in alternatives):
        variants.append(entry)
    else:
        tones.append(entry)
report={"total":len(rows),"checkedSimpleHanzi":reviewed,"complexSkipped":skipped,"spellingCandidates":len(spelling),"toneCandidates":len(tones),"teachingVariantCandidates":len(variants),"contextualReadingCandidates":len(contextual),"spelling":spelling,"tone":tones,"teachingVariants":variants,"contextual":contextual}
Path("audit/v28-pinyin-candidates.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
print("PINYIN_TRIAGE",json.dumps({k:v for k,v in report.items() if k not in ("spelling","tone","teachingVariants","contextual")},ensure_ascii=False))
for x in spelling:print("PINYIN_SPELLING",json.dumps(x,ensure_ascii=False))
for x in tones:print("PINYIN_TONE_SAMPLE",json.dumps(x,ensure_ascii=False))

# Expose review queues in CI logs so each candidate can be manually audited.
for label, queue in (("COMPLEX",complex_rows),("VARIANT",variants),("CONTEXT",contextual),("PARTIAL_ALTERNATIVE",partial_alternatives)):
    print("PINYIN_QUEUE_"+label, len(queue))
    for entry in queue:print("PINYIN_REVIEW_"+label,json.dumps(entry,ensure_ascii=False))
report.update(complexRows=complex_rows,partialAlternatives=partial_alternatives)
Path("audit/v28-pinyin-candidates.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
