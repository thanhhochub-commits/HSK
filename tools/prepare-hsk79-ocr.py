#!/usr/bin/env python3
"""Prepare private, UNREVIEWED OCR drafts from the authorized HSK 7–9 scan.
Requires PyMuPDF and Tesseract with chi_sim and eng models. Never publishes
or modifies exam-content/approved.json. Review every line and crop real
illustrations separately before moving a complete pack into exam-content/.
Usage: python tools/prepare-hsk79-ocr.py source.pdf /path/to/private-drafts
"""
import argparse, csv, hashlib, json, os, pathlib, subprocess, tempfile
from collections import defaultdict
import fitz

RANGES = [(9,35),(37,63),(65,90),(92,118),(120,146)]
SOURCE_SHA256 = "d0fa82e4baa365716d6d47ee4ef7fe7f33f4cb80c784edaff45945419e17f1cd"
SOURCE = "HSK（七—九级）全真模拟测试题集（一）｜用户授权提供的原始资料"

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pdf", type=pathlib.Path)
    parser.add_argument("output", type=pathlib.Path)
    args = parser.parse_args()
    output = args.output.resolve()
    if "exam-content" in output.parts:
        parser.error("Draft output must not be in the published exam-content directory")
    output.mkdir(parents=True, exist_ok=True)
    with args.pdf.open("rb") as source:
        digest = hashlib.file_digest(source, "sha256").hexdigest()
    if digest != SOURCE_SHA256:
        raise ValueError("Source SHA-256 does not match the registered scan")
    doc = fitz.open(args.pdf)
    if len(doc) < 146:
        raise ValueError("Incomplete source")
    page_numbers = [n for a,b in RANGES for n in range(a,b+1)]
    with tempfile.TemporaryDirectory(prefix="hsk79-") as temp:
        work = pathlib.Path(temp)
        paths, dimensions = [], {}
        for n in page_numbers:
            page = doc[n-1]
            pix = page.get_pixmap(matrix=fitz.Matrix(3,3), colorspace=fitz.csGRAY, alpha=False)
            path = work / f"p{n:03}.png"
            pix.save(path)
            paths.append(str(path))
            dimensions[n] = (pix.width,pix.height)
        listing = work / "pages.txt"
        listing.write_text("\n".join(paths)+"\n", encoding="utf-8")
        prefix = work / "ocr"
        # Single batch invocation; do not run separate recognition for each page.
        env = dict(os.environ, OMP_THREAD_LIMIT="2")
        subprocess.run(["tesseract", str(listing), str(prefix), "-l", "chi_sim+eng", "--psm", "3", "tsv"], check=True, env=env)
        lines = defaultdict(lambda: defaultdict(list))
        with prefix.with_suffix(".tsv").open(encoding="utf-8", newline="") as src:
            # OCR may emit literal double quotes; TSV has no CSV quoting semantics.
            for row in csv.DictReader(src, delimiter="\t", quoting=csv.QUOTE_NONE):
                if row["level"] != "5" or not (row.get("text") or "").strip():
                    continue
                i = int(row["page_num"])-1
                if not 0 <= i < len(page_numbers):
                    raise ValueError("Unexpected OCR page index")
                n = page_numbers[i]
                lines[n][(row["block_num"],row["par_num"],row["line_num"])].append(row)
        audit = []
        for index,(a,b) in enumerate(RANGES,1):
            code = f"H79-{index:02d}"
            pages = []
            for n in range(a,b+1):
                words = [w for line in lines[n].values() for w in line]
                blocks = []
                for line in lines[n].values():
                    # Preserve OCR word order. Human reviewer must repair spacing,
                    # Chinese characters, punctuation, columns, figures and tables.
                    text = " ".join(w["text"] for w in line)
                    if text.strip():
                        blocks.append({"type":"paragraph","text":text})
                pages.append({"sourcePage":n,"blocks":blocks})
                audit.append({"code":code,"sourcePage":n,"words":len(words),"lowConfidence":sum(float(w["conf"])<85 for w in words),"status":"REVIEW_REQUIRED" if words else "MISSING_TEXT","figures":"MANUAL_CHECK_REQUIRED"})
            pack = {"format":"hsk-html-v1","code":code,"source":SOURCE,"sourceSha256":digest,"pages":pages,"reviewStatus":"NOT_FINAL","publishable":False}
            (output / (code+".draft.json")).write_text(json.dumps(pack,ensure_ascii=False,indent=2),encoding="utf-8")
        (output/"review-report.json").write_text(json.dumps({"sourceSHA256":digest,"pages":audit,"publishable":False},ensure_ascii=False,indent=2),encoding="utf-8")
    print("Drafts only. No exam was approved or published.")

if __name__ == "__main__":
    main()
