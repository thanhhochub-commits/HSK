"""Extend existing HSK Duck example JSON files in place.
No word IDs change. Preserve Vietnamese already present. Missing examples remain
explicitly unmatched. Use --translate for model-generated Vietnamese drafts.
Run from a checkout: python tools/build-flash-examples-v717.py --translate
"""
import argparse, collections, json, pathlib, re, unicodedata, urllib.request
ROOT = pathlib.Path(__file__).resolve().parents[1]
SOURCE = "https://raw.githubusercontent.com/saymei/zhongdex/90feb6521f63390b7b51869bfb86b9f45c22f30e/data/"
MODEL = "Helsinki-NLP/opus-mt-en-vi"
BANDS = ["1","2","3","4","5","6","79-1","79-2","79-3","79-4"]
def read_json(path): return json.loads(path.read_text(encoding="utf-8"))
def put_json(path,data): path.write_text(json.dumps(data,ensure_ascii=False,separators=(",",":"))+"\n",encoding="utf-8")
def get(name):
    with urllib.request.urlopen(SOURCE+name,timeout=120) as f:
        return f.read().decode("utf-8")
def reading(s):
    return re.sub(r"[\s'’·-]","",unicodedata.normalize("NFC",s.lower().replace("u:","ü").replace("v","ü")))
def band(k):
    level,n=k
    return str(level) if level!=79 else "79-"+str((n-1)//1400+1)
def load_words():
    words={}
    for path in sorted(ROOT.glob("hsk-vocab-list-*-v21.js")):
        s=path.read_text(encoding="utf-8")
        rows=json.loads(s[s.index("push(...[")+8:s.rindex("].map(")+1])
        level=int(re.search(r"level:(\d+)",s).group(1))
        for x in rows: words[(level,x["n"])]=x
    s=(ROOT/"hsk-vocab-corrections-v21.js").read_text(encoding="utf-8")
    pattern=r"window\.HSK_VOCAB_CORRECTIONS(?:\s*=\s*|\s*\.push\(\.\.\.)(\[[\s\S]*?\])\s*\)?;"
    matches=list(re.finditer(pattern,s))
    if not matches: raise ValueError("Cannot parse vocabulary corrections")
    for m in matches:
        for x in json.loads(m.group(1)):
            words[(x["level"],x["n"])]=x
    return {k:w for k,w in words.items() if k not in {(2,72),(2,74),(2,100),(2,130)} and w.get("h") and w.get("p") and w.get("v") and re.search(r"[\u3400-\u9fff]",w["h"])}
def form(s):
    return re.sub(r"[\s0-9]", "", s).replace("（一）","一").replace("(一)","一")
def readings(s):
    return {reading(p) for p in re.split(r"[/／;；]", s) if p.strip()}
def valid(w,x):
    if not x or x.get("w")!=w["h"] or not x.get("cn") or not x.get("py") or not (x.get("vi") or x.get("en")):return False
    if not any(v and v in x["cn"] for v in [form(w["h"]),re.sub(r"[（(][^）)]*[）)]","",form(w["h"])),re.sub(r"[（）()]","",form(w["h"]))]) and not ("…" in w["h"] and all(v in x["cn"] for v in w["h"].split("…") if v)) and not ("（一）" in w["h"] and form(w["h"]).replace("一","") in x["cn"]):return False
    return x.get("src")=="own" or bool(x.get("id") and x.get("head") and x.get("reading") and readings(x["reading"]) & readings(w["p"]))
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--translate",action="store_true")
    parser.add_argument("--audit-only",action="store_true")
    args=parser.parse_args()
    words=load_words()
    datasets={b:read_json(ROOT/f"flash-examples-v717-{b}.json") for b in BANDS}
    def row(k): return datasets[band(k)]["entries"].get(str(k[1]))
    missing=[k for k,w in words.items() if not valid(w,row(k))]
    print("Existing valid examples:",len(words)-len(missing),"/",len(words),flush=True)
    if missing and not args.audit_only:
        # Keep exact reading and discrete headword matches; do not synthesize templates.
        targets=collections.defaultdict(list)
        wanted=collections.defaultdict(list)
        for k in missing:
            w=words[k]
            # Numbered homographs need explicit sense review, never conflate them.
            if re.search(r"\d",w["h"]):continue
            for p in readings(w["p"]):wanted[(form(w["h"]),p)].append(k)
        for x in json.loads(get("hsk_bands.json")):
            for k in wanted.get((x["simplified"],reading(x["pinyin"]["marked"])),[]):
                targets[x["id"]].append(k)
        best={}
        for line in get("sentences.jsonl").splitlines():
            if not line.strip():continue
            x=json.loads(line)
            if not all(x.get(f) for f in ("id","hanzi","pinyin","english")):continue
            if x.get("beyondHskTokens",0)>1 or len(x["hanzi"])>45:continue
            for h in x.get("headwords",[]):
                if h.get("slot")=="easy":continue
                for k in targets.get(h.get("wordId"),[]):
                    w=words[k];level=min(k[0],7)
                    if form(w["h"]) not in x.get("words",[]) or form(w["h"]) not in x["hanzi"]:continue
                    score=(max(0,x.get("zsg",7)-level),x.get("newWordCount",{}).get(str(level),99),abs(len(x["hanzi"])-(10 if level<4 else 16)),x["id"])
                    if k not in best or score<best[k][0]:best[k]=(score,x,h)
        for k,(_,x,h) in best.items():
            w=words[k]
            datasets[band(k)]["entries"][str(k[1])]={"w":w["h"],"cn":x["hanzi"],"py":x["pinyin"],"en":x["english"],"src":"z","id":x["id"],"head":h["wordId"],"reading":w["p"],"grade":x.get("zsg"),"origin":x.get("source")}
        print("Additional corpus matches:",len(best),flush=True)
        # Secondary source covers the 2021 syllabus and supplies token-level readings.
        # No guess from substring-only matches or numeric homographs.
        pending={k for k in missing if not valid(words[k],row(k))}
        lookup=collections.defaultdict(list)
        for k in pending:
            w=words[k]
            if re.search(r"\d",w["h"]):continue
            for p in readings(w["p"]):lookup[(form(w["h"]),p)].append(k)
        source="https://raw.githubusercontent.com/no7z/hsk-sentences-audio/593509c64a8a052f9f30538ca4c4f5b3a2cef281/dist/sentences.json"
        with urllib.request.urlopen(source,timeout=120) as f: corpus=json.load(f)
        if isinstance(corpus,dict):corpus=corpus.get("sentences",[])
        candidates={}
        for x in corpus:
            cn=x.get("chinese","");py=x.get("pinyin","");en=x.get("translation",{}).get("en","")
            if not cn or not py or not en or not x.get("id") or len(cn)>45:continue
            for token in x.get("tokens",[]):
                h=token.get("word","");p=token.get("pinyin","")
                if not h or not p or h not in cn:continue
                for k in lookup.get((h,reading(p)),[]):
                    # Avoid single-character surnames and single characters buried in words.
                    if len(h)==1 and re.search(re.escape(h)+r"(先生|女士|医生|老师|同学|教授)",cn):continue
                    level=min(k[0],7);grade=x.get("hsk_level",7)
                    score=(max(0,grade-level),abs(len(cn)-(10 if level<4 else 16)),x["id"])
                    if k not in candidates or score<candidates[k][0]:candidates[k]=(score,x,token)
        for k,(_,x,token) in candidates.items():
            w=words[k]
            datasets[band(k)]["entries"][str(k[1])]={"w":w["h"],"cn":x["chinese"],"py":x["pinyin"],"en":x["translation"]["en"],"src":"n","id":x["id"],"head":token["word"],"reading":token["pinyin"],"grade":x.get("hsk_level"),"origin":{"license":"CC BY-SA 4.0"}}
        print("Additional 2021 corpus matches:",len(candidates),flush=True)
    if args.translate and not args.audit_only:
        import torch
        from transformers import MarianMTModel,MarianTokenizer
        tasks=[row(k) for k,w in words.items() if valid(w,row(k)) and not row(k).get("vi") and row(k).get("en")]
        english=sorted({x["en"] for x in tasks})
        if english:
            torch.set_num_threads(4)
            revision="ac2394dccd62cf8f983063f9f02f42e1a91c7e4e"
            tok=MarianTokenizer.from_pretrained(MODEL,revision=revision)
            model=MarianMTModel.from_pretrained(MODEL,revision=revision,use_safetensors=False).eval()
            translations={}
            with torch.inference_mode():
                for i in range(0,len(english),48):
                    batch=english[i:i+48]
                    enc=tok(batch,return_tensors="pt",padding=True,truncation=True,max_length=128)
                    ids=model.generate(**enc,max_new_tokens=96,num_beams=1)
                    translations.update(zip(batch,tok.batch_decode(ids,skip_special_tokens=True)))
                    if i%480==0:print("Translated",min(i+48,len(english)),"/",len(english),flush=True)
            for x in tasks:
                vi=translations.get(x["en"],"").strip()
                if vi:x["vi"]=vi;x["viStatus"]="machine";x["translationModel"]=MODEL
    report={"total":len(words),"byLevel":{},"missingExamples":[],"missingVietnamese":[]}
    for k,w in sorted(words.items()):
        level,n=k;g=report["byLevel"].setdefault(str(level),{"total":0,"examples":0,"vietnamese":0})
        g["total"]+=1;x=row(k);item={"level":level,"n":n,"h":w["h"],"p":w["p"],"v":w["v"]}
        if valid(w,x):
            g["examples"]+=1
            if x.get("vi"):g["vietnamese"]+=1
            else:report["missingVietnamese"].append(item)
        else:report["missingExamples"].append(item)
    report["examples"]=sum(g["examples"] for g in report["byLevel"].values())
    report["vietnamese"]=sum(g["vietnamese"] for g in report["byLevel"].values())
    if not args.audit_only:
        for b,d in datasets.items():
            d["meta"]["changes"]="Selected examples from credited sources. Existing original examples and authored translations retained; machine translations explicitly labelled, not teacher-reviewed."
            put_json(ROOT/f"flash-examples-v717-{b}.json",d)
    put_json(ROOT/"tools/flash-example-coverage-v717.json",report)
    print(json.dumps({k:v for k,v in report.items() if not k.startswith("missing")},ensure_ascii=False),flush=True)
if __name__=="__main__":main()
