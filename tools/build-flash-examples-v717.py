"""Build a separate, attributed CC BY-SA example dataset. No edits to word IDs.
Machine translations are drafts, not teacher-reviewed examples."""
import json, re, unicodedata, urllib.request, pathlib, collections
import torch
from transformers import MarianMTModel, MarianTokenizer

ROOT = pathlib.Path(__file__).resolve().parents[1]
SOURCE = "https://raw.githubusercontent.com/saymei/zhongdex/90feb6521f63390b7b51869bfb86b9f45c22f30e/data/"
MODEL = "Helsinki-NLP/opus-mt-en-vi"

def get(name):
    with urllib.request.urlopen(SOURCE + name, timeout=120) as f:
        return f.read().decode("utf-8")

def reading(s):
    # Retain tone marks, normalize spaces, punctuation, neutral-tone spelling.
    return re.sub(r"[\s'’·-]", "", unicodedata.normalize("NFC", s.lower().replace("u:", "ü").replace("v", "ü")))

words = {}
for path in sorted(ROOT.glob("hsk-vocab-list-*-v21.js")):
    s = path.read_text(encoding="utf-8")
    a = json.loads(s[s.index("push(...[")+8:s.rindex("].map(")+1])
    level = int(re.search(r"level:(\d+)", s).group(1))
    for x in a:
        words[(level,x["n"])] = x
s = (ROOT/"hsk-vocab-corrections-v21.js").read_text(encoding="utf-8")
for x in json.loads(s[s.index(" = [")+3:s.rindex(";")]):
    words[(x["level"],x["n"])] = x
words = {k:w for k,w in words.items() if k not in {(2,72),(2,74),(2,100),(2,130)} and w.get("h") and w.get("p") and w.get("v")}
canon = collections.defaultdict(set)
for x in json.loads(get("hsk_bands.json")):
    canon[(x["simplified"],reading(x["pinyin"]["marked"]))].add(x["id"])
targets = collections.defaultdict(list)
for k,w in words.items():
    for wid in canon.get((w["h"],reading(w["p"])),()):
        targets[wid].append(k)
best = {}
for line in get("sentences.jsonl").splitlines():
    if not line.strip(): continue
    x = json.loads(line)
    if not all(x.get(k) for k in ("id","hanzi","pinyin","english")): continue
    if x.get("beyondHskTokens",0)>1 or len(x["hanzi"])>45: continue
    for h in x.get("headwords",[]):
        if h.get("slot")=="easy": continue
        for k in targets.get(h.get("wordId"),()):
            word = words[k]["h"]
            if word not in x["hanzi"] or word not in x.get("words",[]): continue
            band = min(7,k[0])
            difficulty = x.get("zsg",7)
            score=(max(0,difficulty-band), x.get("newWordCount",{}).get(str(band),99), abs(len(x["hanzi"])-(10 if band<4 else 16)),x["id"])
            if k not in best or score<best[k][0]: best[k]=(score,x,h)
print("Matched",len(best),"of",len(words),flush=True)
# Translate unique English glosses once, CPU batches. Output labelled machine translation.
torch.set_num_threads(4)
tok=MarianTokenizer.from_pretrained(MODEL)
model=MarianMTModel.from_pretrained(MODEL).eval()
english=sorted({x["english"] for _,x,_ in best.values()})
translations={}
with torch.inference_mode():
    for i in range(0,len(english),48):
        batch=english[i:i+48]
        enc=tok(batch,return_tensors="pt",padding=True,truncation=True,max_length=128)
        ids=model.generate(**enc,max_new_tokens=96,num_beams=2)
        out=tok.batch_decode(ids,skip_special_tokens=True)
        translations.update(zip(batch,out))
        if i%480==0: print("Translated",i+len(batch),"/",len(english),flush=True)
result={}
for k,(_,x,h) in sorted(best.items()):
    vi=translations[x["english"]].strip()
    if not vi: continue
    result[f"{k[0]}:{k[1]}"]={"h":words[k]["h"],"p":words[k]["p"],"cn":x["hanzi"],"py":x["pinyin"],"vi":vi,"en":x["english"],"id":x["id"],"wordId":h["wordId"],"source":x.get("source"),"review":"machine-draft"}
report={"total":len(words),"matched":len(result),"byLevel":{},"unmatched":[],"sourceRevision":"90feb6521f63390b7b51869bfb86b9f45c22f30e","translationModel":MODEL}
for k,w in sorted(words.items()):
    level=str(k[0]);group=report["byLevel"].setdefault(level,{"total":0,"matched":0});group["total"]+=1
    if f"{k[0]}:{k[1]}" in result:group["matched"]+=1
    else:report["unmatched"].append({"level":k[0],"n":k[1],"h":w["h"],"p":w["p"]})
assert len(result)>0 and all(x["h"] in x["cn"] and x["py"] and x["vi"] for x in result.values())
(ROOT/"hsk-flash-examples-open-v717.js").write_text("/* Zhongdex by SayMei, CC BY-SA 4.0. Adapted selection and machine translation. See FLASHCARD_EXAMPLES_LICENSE.md. */\nwindow.HSKFlashExamplesV717="+json.dumps(result,ensure_ascii=False,separators=(",",":"))+";\n",encoding="utf-8")
(ROOT/"tools/flash-example-coverage-v717.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print(json.dumps({k:v for k,v in report.items() if k!="unmatched"},ensure_ascii=False),flush=True)
