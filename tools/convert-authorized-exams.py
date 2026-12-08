#!/usr/bin/env python3
"""Offline conversion for lawfully usable, text-layer source PDFs.
No upload, no OCR guesses, no page-size raster substitutions.
Run: python tools/convert-authorized-exams.py --input /private/pdfs --output /private/html
Install dependency: python -m pip install pymupdf
"""
import argparse, base64, hashlib, json, math, pathlib, re, sys
import fitz

ROOT=pathlib.Path(__file__).resolve().parents[1]
def manifest():
    text=(ROOT/"hsk-a4-papers-v827.js").read_text(encoding="utf8")
    rows=re.findall(r"^(H(?:[1-6]\d{4}|79-0[1-5])) (\d+) (\d+) ([0-9a-f]{64})$",text,re.M)
    if len(rows)==81:
        m=re.search(r"const rows=`(H\d{5}) (\d+) (\d+) ([0-9a-f]{64})",text)
        if m and not any(x[0]==m[1] for x in rows): rows.insert(0,m.groups())
    if len(rows)!=82: raise ValueError("Expected exactly 82 paper specifications")
    return {c:(int(a),int(b),sha) for c,a,b,sha in rows}
def rnd(v): return round(float(v),3)
def xy(a): return [rnd(x) for x in a]
def color(v):
    if v is None: return None
    if len(v)==1: v=v*3
    if len(v)!=3: raise ValueError("Unsupported vector color space")
    return "#"+"".join(f"{max(0,min(255,round(x*255))):02x}" for x in v)
def digest(p):
    h=hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda:f.read(1024*1024),b""): h.update(chunk)
    return h.hexdigest()
def convert(source,code,first,last,prepared=False):
    pages=[]; issues=[]; counts={"textSpans":0,"illustrations":0}
    with fitz.open(source) as doc:
        if prepared and len(doc)!=last-first+1: raise ValueError("Prepared PDF page count mismatch")
        if not prepared and len(doc)<last: raise ValueError("Source PDF does not contain the required page range")
        for n in range(first,last+1):
            p=doc[n-first if prepared else n-1]
            w,h=p.rect.width,p.rect.height
            if p.rotation: raise ValueError(f"Page {n}: rotated page requires review")
            items=[]; figures=0; chars=0
            for d in p.get_drawings():
                for shape in d["items"]:
                    if shape[0]=="re":
                        r=shape[1]
                        if r.is_empty: continue
                        items.append({"kind":"rect","box":xy(r),"fill":color(d.get("fill")),"stroke":color(d.get("color")),"strokeWidth":rnd(d.get("width") or .5)})
                    elif shape[0]=="l" and d.get("color") is not None:
                        a,b=shape[1:3]
                        items.append({"kind":"line","xy":xy([a.x,a.y,b.x,b.y]),"stroke":color(d["color"]),"strokeWidth":rnd(d.get("width") or .5)})
                    else: issues.append(f"Page {n}: unsupported vector shape; inspect source and output")
            for b in p.get_text("dict")["blocks"]:
                if b["type"]==1:
                    r=fitz.Rect(b["bbox"]) & p.rect
                    if r.is_empty: continue
                    if r.get_area()>=w*h*.70: raise ValueError(f"Page {n}: full-page raster; manually transcribe and check")
                    pix=p.get_pixmap(matrix=fitz.Matrix(2.5,2.5),clip=r,alpha=False)
                    src="data:image/png;base64,"+base64.b64encode(pix.tobytes("png")).decode("ascii")
                    if len(src)>6000000: raise ValueError(f"Page {n}: illustration requires compression review")
                    figures+=1
                    items.append({"kind":"image","box":xy(r),"src":src,"alt":f"Hình minh họa {figures}, trang {n}"})
                elif b["type"]==0:
                    for line in b["lines"]:
                        angle=math.degrees(math.atan2(line["dir"][1],line["dir"][0]))
                        for s in line["spans"]:
                            t=s["text"]
                            if not t.strip(): continue
                            if "\ufffd" in t: issues.append(f"Page {n}: unreadable replacement glyph")
                            chars+=len(t.strip())
                            f=s["font"].lower()
                            items.append({"kind":"text","text":t,"origin":xy(s["origin"]),"size":rnd(s["size"]),"angle":rnd(angle),"color":f"#{s['color']:06x}","opacity":rnd(s.get("alpha",255)/255),"family":"sans" if "arial" in f or "helvetica" in f else "serif","bold":bool(s["flags"]&16),"italic":bool(s["flags"]&2)})
                            counts["textSpans"]+=1
            if chars<20: raise ValueError(f"Page {n}: insufficient native text; manually transcribe and check")
            counts["illustrations"]+=figures
            pages.append({"sourcePage":n,"blocks":[{"type":"layout","width":rnd(w),"height":rnd(h),"items":items}]})
    return {"format":"hsk-html-v1","code":code,"source":f"Nguồn: {source.name}. Giữ thông tin nguồn và bản quyền trong nội dung gốc.","sourceSha256":digest(source),"pages":pages,"conversionReview":list(dict.fromkeys(issues))},counts
def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--input",type=pathlib.Path,required=True);ap.add_argument("--output",type=pathlib.Path,required=True)
    ap.add_argument("--advanced-book",type=pathlib.Path,help="Single authorized HSK 7–9 source containing the five known ranges")
    a=ap.parse_args()
    out=a.output.resolve()
    if out==ROOT or ROOT in out.parents: ap.error("Use a private output folder outside the public repository")
    out.mkdir(parents=True,exist_ok=True); specs=manifest();report=[]
    files={p.stem.upper():p for p in a.input.glob("*.pdf")}
    for code,(first,last,sha) in specs.items():
        source=files.get(code) or (a.advanced_book if code.startswith("H79-") else None)
        target=out/(code+".json")
        if target.exists(): target.unlink()
        if source is None: report.append({"code":code,"state":"missing_source"});continue
        try:
            prepared=digest(source)==sha
            pack,counts=convert(source,code,first,last,prepared)
            raw=json.dumps(pack,ensure_ascii=False,separators=(",",":")).encode()
            if len(raw)>32*1024*1024: raise ValueError("Output exceeds browser import size")
            target.write_bytes(raw)
            report.append({"code":code,"state":"converted_pending_manual_review","pages":len(pack["pages"]),**counts,"issues":pack["conversionReview"]})
        except Exception as e: report.append({"code":code,"state":"blocked","reason":str(e)})
    (out/"conversion-audit.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf8")
    done=sum(x["state"]=="converted_pending_manual_review" for x in report)
    print(f"Converted {done}/{len(specs)} papers. Every converted paper requires source, visual, numbering and answer review. No publishing performed.")
    return 0 if done==len(specs) else 2
if __name__=="__main__": sys.exit(main())
