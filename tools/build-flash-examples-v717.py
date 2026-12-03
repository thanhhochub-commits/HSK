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
    for x in json.loads(s[s.index(" = [")+3:s.rindex(";")]): words[(x["level"],x["n"])]=x
    return {k:w for k,w in words.items() if k not in {(2,72),(2,74),(2,100),(2,130)} and w.get("h") and w.get("p") and w.get("v") and re.search(r"[\u3400-\u9fff]",w["h"])}
def valid(w,x):
    return x and x.get("w")==w["h"] and w["h"] in x.get("cn","") and bool(x.get("py")) and bool(x.get("vi") or x.get("en")) and (x.get("src")=="own" or (x.get("id") and x.get("head") and x.get("reading") and reading(x["reading"])==reading(w["p"])))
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
            w=words[k];wanted[(w["h"],reading(w["p"]))].append(k)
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
                    if w["h"] not in x.get("words",[]) or w["h"] not in x["hanzi"]:continue
                    score=(max(0,x.get("zsg",7)-level),x.get("newWordCount",{}).get(str(level),99),abs(len(x["hanzi"])-(10 if level<4 else 16)),x["id"])
                    if k not in best or score<best[k][0]:best[k]=(score,x,h)
        for k,(_,x,h) in best.items():
            w=words[k]
            datasets[band(k)]["entries"][str(k[1])]={"w":w["h"],"cn":x["hanzi"],"py":x["pinyin"],"en":x["english"],"src":"z","id":x["id"],"head":h["wordId"],"reading":w["p"],"grade":x.get("zsg"),"origin":x.get("source")}
        print("Additional corpus matches:",len(best),flush=True)
    if args.translate and not args.audit_only:
        import torch
        from transformers import MarianMTModel,MarianTokenizer
        tasks=[row(k) for k,w in words.items() if valid(w,row(k)) and not row(k).get("vi") and row(k).get("en")]
        english=sorted({x["en"] for x in tasks})
        if english:
            torch.set_num_threads(4)
            tok=MarianTokenizer.from_pretrained(MODEL)
            model=MarianMTModel.from_pretrained(MODEL).eval()
            translations={}
            with torch.inference_mode():
                for i in range(0,len(english),48):
                    batch=english[i:i+48]
                    enc=tok(batch,return_tensors="pt",padding=True,truncation=True,max_length=128)
                    ids=model.generate(**enc,max_new_tokens=96,num_beams=2)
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
