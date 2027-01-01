"""Build hsk-giao-an-<level>-v1.js from the lesson sources in tools/giao-an/.

Usage: python3 tools/build-giao-an.py [level ...]      (needs: pip install pypinyin, node)
Source format, one item per line:
  # 2-5                     lesson key (level-number)
  w 词 词 | 词               words of the lesson, grouped by text with | (meanings: nghia.txt, else the site's word lists)
  ? câu hỏi khởi động
  @ tên bài khóa            then lines "人：中文 = tiếng Việt" (dialogue), or for a passage
                            "- 中文 = tiếng Việt" (new paragraph) and "+ 中文 = tiếng Việt" (next sentence)
  T câu = Đ|S | giải thích            R câu hỏi = *đúng / sai / sai | giải thích
  D câu nói = câu đáp [/ sai / sai] | giải thích
  C câu có [từ] hoặc [từ/sai/sai] = tiếng Việt | giải thích
  O từ / từ / từ = tiếng Việt | giải thích
  G mẫu | cách dùng | câu = nghĩa | câu = nghĩa      grammar (U: word usage), only where hsk-curriculum-review-v26 has none
字{pinyin} anywhere in Chinese text forces a reading.
"""
import json, pathlib, re, subprocess, sys, zlib
from pypinyin import Style, pinyin

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "tools" / "giao-an"
HAN = re.compile(r"[\u3400-\u9fff]")
NAMES = {"小马": "Xiǎo Mǎ", "小谢": "Xiǎo Xiè", "小张": "Xiǎo Zhāng", "小王": "Xiǎo Wáng", "大卫": "Dàwèi", "法国": "Fǎguó", "香山": "Xiāngshān", "云南": "Yúnnán", "小方": "Xiǎo Fāng", "张经理": "Zhāng jīnglǐ", "张太太": "Zhāng tàitai", "王安": "Wáng Ān", "陈明": "Chén Míng", "李月": "Lǐ Yuè", "大明": "Dàmíng", "李文": "Lǐ Wén", "王方": "Wáng Fāng",
         "谢文": "Xiè Wén", "小月": "Xiǎo Yuè", "小雨": "Xiǎo Yǔ", "李老师": "Lǐ lǎoshī", "王老师": "Wáng lǎoshī",
         "张先生": "Zhāng xiānsheng", "王小姐": "Wáng xiǎojiě", "美国": "Měiguó", "中国": "Zhōngguó", "北京": "Běijīng",
         "上海": "Shànghǎi", "中国人": "Zhōngguó rén", "美国人": "Měiguó rén", "越南": "Yuènán"}
# Readings that the word list or pypinyin gets wrong in running text.
FIX = {"我们": "wǒmen", "上": "shàng", "学生": "xuésheng", "回来": "huílai", "谁": "shéi", "什么样": "shénmeyàng", "这个": "zhège", "那个": "nàge",
       "哪个": "nǎge", "几个": "jǐ gè", "一个": "yí gè", "两个": "liǎng gè", "没有": "méiyǒu", "吃饭": "chī fàn", "睡觉": "shuì jiào",
       "下雨": "xià yǔ", "打电话": "dǎ diànhuà", "女儿": "nǚ'ér", "不客气": "bú kèqi", "里": "li", "了": "le", "着": "zhe", "过": "guo",
       "地": "de", "得": "de", "的": "de", "吗": "ma", "呢": "ne", "吧": "ba", "啊": "a", "还": "hái", "都": "dōu", "为": "wèi",
       "只": "zhǐ", "长": "cháng", "种": "zhǒng", "行": "xíng", "教": "jiāo", "好": "hǎo", "看": "kàn", "一": "yī", "不": "bù",
       "汉语书": "Hànyǔ shū", "看书": "kàn shū", "喂": "wèi", "那": "nà", "点": "diǎn", "分": "fēn", "两": "liǎng", "大": "dà",
       "家": "jiā", "数": "shù", "中": "zhōng", "空": "kōng", "便": "biàn", "少": "shǎo", "号": "hào", "差": "chà", "当": "dāng",
       "看看": "kànkan", "说说": "shuōshuo", "想想": "xiǎngxiang", "试试": "shìshi", "听听": "tīngting", "问问": "wènwen",
       "你好": "nǐ hǎo", "您好": "nín hǎo", "一个人": "yí gè rén", "一起来": "yìqǐ lái", "一起去": "yìqǐ qù", "那天": "nà tiān", "分钟": "fēnzhōng",
       "谢谢": "xièxie", "因为": "yīnwèi", "所以": "suǒyǐ", "虽然": "suīrán", "但是": "dànshì", "有时间": "yǒu shíjiān", "别看": "bié kàn", "都会": "dōu huì", "写作业": "xiě zuòyè", "也好吃": "yě hǎochī",
       "第一": "dì yī", "画画儿": "huà huàr", "踢足球": "tī zúqiú", "朋友们": "péngyoumen", "看看书": "kànkan shū", "走走": "zǒuzou", "聊聊": "liáoliao", "找找": "zhǎozhao", "坐坐": "zuòzuo", "写写": "xiěxie", "等等": "děngdeng", "尝尝": "chángchang",
       "咖啡馆": "kāfēiguǎn", "这样": "zhèyàng", "那样": "nàyàng", "今年": "jīnnián", "上边": "shàngbian", "西边": "xībian", "东边": "dōngbian", "上面": "shàngmiàn", "可爱": "kě'ài", "大学生": "dàxuéshēng", "那个人": "nàge rén", "这个人": "zhège rén", "哪个人": "nǎge rén", "几个人": "jǐ gè rén", "两个人": "liǎng gè rén", "三个人": "sān gè rén", "每个人": "měi gè rén",
       "姓谢": "xìng Xiè", "姓王": "xìng Wáng", "姓张": "xìng Zhāng", "姓李": "xìng Lǐ", "穿着": "chuān zhe", "进去": "jìnqu", "先进去": "xiān jìnqu", "这个星期": "zhège xīngqī", "天天": "tiāntiān", "第一天": "dì yī tiān", "最好吃": "zuì hǎochī", "过生日": "guò shēngrì", "过新年": "guò xīnnián", "帮帮": "bāngbang", "好好儿": "hǎohāor", "点儿": "diǎnr",
       "早点儿": "zǎo diǎnr", "近点儿": "jìn diǎnr", "同事": "tóngshì", "大家": "dàjiā", "一会儿": "yíhuìr", "玩儿": "wánr", "房子": "fángzi", "年轻": "niánqīng", "明年": "míngnián", "有点儿": "yǒudiǎnr", "不要": "bú yào", "是不是": "shì bu shì", "去不去": "qù bu qù", "要不要": "yào bu yào", "好不好": "hǎo bu hǎo", "能不能": "néng bu néng", "对不对": "duì bu duì", "有没有": "yǒu méiyǒu", "来不来": "lái bu lái",
       "多个人": "duō gè rén", "真是": "zhēn shì", "好听的话": "hǎotīng de huà", "说的话": "shuō de huà", "放下": "fàngxià", "面对面": "miànduìmiàn", "陪同学": "péi tóngxué", "别说": "bié shuō", "假话": "jiǎhuà", "人们": "rénmen", "孩子们": "háizimen", "音乐会": "yīnyuèhuì", "不满": "bù mǎn", "散散步": "sànsan bù", "擦擦": "cāca", "洗洗": "xǐxi", "爬爬山": "pápa shān", "醒醒": "xǐngxing", "一天天": "yì tiāntiān", "赢得": "yíng de", "得了第一": "dé le dì yī", "从小事": "cóng xiǎoshì", "小事": "xiǎoshì", "十分钟": "shí fēnzhōng", "有意见": "yǒu yìjiàn", "电子邮件": "diànzǐ yóujiàn", "水龙头": "shuǐlóngtóu", "一地": "yí dì", "过分": "guòfèn", "地上": "dìshang", "离开车": "lí kāichē", "从不": "cóng bù", "纸杯": "zhǐbēi", "睡觉前": "shuìjiào qián", "国外": "guówài", "把手上": "bǎ shǒu shang", "从小鸟": "cóng xiǎoniǎo", "只好在": "zhǐhǎo zài", "最好听": "zuì hǎotīng", "最好的": "zuì hǎo de", "校车": "xiàochē", "海边": "hǎibiān", "北京人": "Běijīngrén", "心情": "xīnqíng", "一只": "yì zhī", "两只": "liǎng zhī", "这只": "zhè zhī", "那只": "nà zhī", "几只": "jǐ zhī", "体重": "tǐzhòng", "坚持": "jiānchí", "暖和": "nuǎnhuo", "作品": "zuòpǐn", "根本": "gēnběn", "忍不住": "rěnbuzhù", "长大": "zhǎngdà", "祝贺": "zhùhè", "钥匙": "yàoshi", "机会": "jīhuì", "美丽": "měilì", "口袋": "kǒudai", "笑话": "xiàohua", "会不会": "huì bu huì", "大不大": "dà bu dà", "想不想": "xiǎng bu xiǎng", "回家": "huí jiā", "学汉语": "xué Hànyǔ", "说汉语": "shuō Hànyǔ", "睡着": "shuì zháo"}


def catalog():
    js = r"""
const vm=require('vm'),fs=require('fs'),w={};w.window=w;vm.createContext(w);
vm.runInContext(fs.readFileSync('hsk-giao-an-chu-de-v1.js','utf8'),w);
for(const m of fs.readFileSync('index.html','utf8').matchAll(/<script src="([^"?]+)/g))
 if(/^hsk-(vocab-list|vocab-corr|linked|supplement|capstone|learning|study-content|curriculum)/.test(m[1]))vm.runInContext(fs.readFileSync(m[1],'utf8'),w);
const map=new Map();
for(const i of [...w.HSK_VOCAB_IMPORTED,...w.HSK_VOCAB_CORRECTIONS])map.set(i.level+':'+i.n,i);
const cat=[...map.values()].filter(i=>i.h&&i.p&&i.v).map(i=>[i.h,i.p.replace(/ı\u030c/g,'ǐ'),w.HSK_GIAO_AN_MEANINGS[i.level]?.[i.h+'/'+i.p]||w.HSK_GIAO_AN_MEANINGS[i.level]?.[i.h]||i.v,i.kind||'',i.level]);
const old=w.DUCK_LINKED_LESSONS_V727.concat(w.DUCK_SUPPLEMENT_LESSONS_V729).flatMap(l=>l.words.map(x=>[x.h,x.p,x.v,x.pos||'',l.id]));
process.stdout.write(JSON.stringify({cat,old,grammar:Object.keys(w.HSK_CURRICULUM_V26.lessons)}));"""
    return json.loads(subprocess.run(["node", "-e", js], cwd=ROOT, capture_output=True, check=True).stdout)


DATA = catalog()
OLD, CAT = {}, {}
for h, p, v, k, _ in DATA["old"]:
    OLD.setdefault(h, (p, v, k))
for h, p, v, k, lv in DATA["cat"]:
    CAT.setdefault(re.sub(r"[（(].*?[)）]|\d+$", "", h).strip(), []).append((p, v, k, lv))
READ = {h: v[0][0].split("/")[0].strip().replace("’", "'") for h, v in CAT.items() if len(h) > 1 and "(" not in v[0][0]}  # headword -> pinyin for running text


NUM = dict(zip("零〇一二三四五六七八九十百千万亿两", "líng líng yī èr sān sì wǔ liù qī bā jiǔ shí bǎi qiān wàn yì liǎng".split()))
TONE4 = re.compile(r"^[^aeiouüāáǎēéěīíǐōóǒūúǔǖǘǚ]*[aeiouü]*[àèìòùǜ]", re.I)
TONE0 = re.compile(r"^[a-zü']+$", re.I)


VERBS = set("跑停赶装改站穿看听找睡起放吃来记说买学做写走想坐住拿用受离忘分谈聊打搬回猜数认")
RESULTS = {"见", "到", "着", "来", "下", "及", "住", "完", "清楚", "懂", "起", "了", "出来", "出去", "动", "上", "清", "开", "进", "去", "起来", "下来", "下去", "明白", "出"}


def syllables(text):
    return [x[0] for x in pinyin(text, style=Style.TONE, neutral_tone_with_five=False)]


def segment(text, extra):
    """Fewest-token split; ties go to the longer first word."""
    m = re.match(r"^(.*?)([%s]{2,})(.*)$" % "".join(NUM), text)
    if m:  # 二十六 stays one word; digits read one by one stay separate
        return (segment(m[1], extra) if m[1] else []) + [m[2]] + (segment(m[3], extra) if m[3] else [])
    n = len(text)
    best = [(0, None)] * (n + 1)
    for i in range(n - 1, -1, -1):
        cand = None
        for j in range(min(n, i + 7), i, -1):
            w = text[i:j]
            if j - i > 1 and not (w in NAMES or w in FIX or w in extra or w in READ):
                continue
            c = best[j][0] + 1 + (0.3 if j - i == 1 and w not in extra and w not in FIX else 0)
            if cand is None or c < cand[0]:
                cand = (c, j)
        best[i] = cand
    out, i = [], 0
    while i < n:
        out.append(text[i:best[i][1]])
        i = best[i][1]
    return out


def to_pinyin(text, extra):
    """Word-joined pinyin for a sentence; `extra` maps lesson words to their reading."""
    out, hans = [], []
    for forced, run, other in _runs(text.replace("……", "…")):
        if forced:
            out.append(run)
            hans.append(forced)
        elif HAN.match(other):
            for w in segment(other, extra):
                if len(w) > 1 and all(c in NUM for c in w):
                    r = ("" if re.search("[十百千万]", w) else " ").join(NUM[c] for c in w).replace("shíèr", "shí'èr")
                elif w in NAMES: r = NAMES[w]
                elif w in extra: r = extra[w]
                elif w in FIX: r = FIX[w]
                elif w in READ: r = READ[w]
                else: r = "".join(syllables(w))
                out.append(r)
                hans.append(w)
        else:
            out.append(other)
            hans.append(other)
    for i, w in enumerate(hans[:-1]):
        if len(w) == 1 and w == hans[i + 1] and HAN.match(w):  # 慢慢
            out[i], out[i + 1] = out[i] + out[i + 1], ""
    for i, w in enumerate(hans[:-1]):  # 不 and 一 are written with the tone they are read with, as in the books
        if w == "不" and i and (hans[i - 1] == hans[i + 1] or hans[i - 1] in VERBS and hans[i + 1] in RESULTS):
            out[i] = "bu"  # 甜不甜, 看不清楚
        elif w == "不" and TONE4.match(out[i + 1]):
            out[i] = "bú"
        elif w == "一" and HAN.match(hans[i + 1]) and hans[i + 1] not in ("月", "号", "日") and not (i and hans[i - 1] in ("星期", "第", "初", "周")):
            out[i] = "yí" if TONE4.match(out[i + 1]) or hans[i + 1] == "个" else "yì" if not TONE0.match(out[i + 1]) else "yī"
    s = " ".join(x for x in out if x.strip())
    s = re.sub(r"\s*([，。！？、：；…—,.!?])\s*", lambda m: {"，": ", ", "。": ". ", "！": "! ", "？": "? ", "、": ", ", "：": ": ", "；": "; "}.get(m[1], m[1] + " "), s)
    s = re.sub(r"\s*“\s*", " “", s); s = re.sub(r"\s*”\s*", "” ", s); s = re.sub(r"\s*《\s*", " “", s); s = re.sub(r"\s*》\s*", "” ", s)
    s = re.sub(r"\s+", " ", re.sub(r"” ([,.!?;:])", r"”\1", s)).strip()
    return re.sub(r"(^[“\s]*|: “|[.!?]”? [“]?)([a-zàáǎāèéěēìíǐīòóǒōùúǔūǜ])", lambda m: m[1] + m[2].upper(), s)


def _runs(text):
    """(forced?, pinyin, plain) pieces: 长{zhǎng} forces the reading of as many characters before the brace as it has syllables."""
    split = lambda t: [("", "", x) for x in re.findall(r"[\u3400-\u9fff]+|[^\u3400-\u9fff]+", t)]
    pieces, pos = [], 0
    for m in re.finditer(r"\{([^}]+)\}", text):
        n = len(re.findall(r"[aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+", m[1])) + (text[m.start() - 1] == "儿" and m[1][-1] == "r")
        plain_text = text[pos:m.start() - n]
        if pieces and not plain_text:  # 口{kǒu}袋{dài} is one word
            pieces[-1] = (pieces[-1][0] + text[m.start() - n:m.start()], pieces[-1][1] + m[1], "")
        else:
            pieces += split(plain_text) + [(text[m.start() - n:m.start()], m[1], "")]
        pos = m.end()
    return pieces + split(text[pos:])


def plain(text):
    return re.sub(r"\{[^}]+\}", "", text).strip()


def mcq(q, right, wrong, why, kind, group, hint=""):
    opts = []
    for x in wrong:
        if x and x != right and x not in opts:
            opts.append(x)
    opts = opts[:3]
    i = zlib.crc32((q + right).encode()) % (len(opts) + 1)
    opts.insert(i, right)
    return [q, opts, i, why, kind, group] + ([hint] if hint else [])


def tidy_kind(k):
    k = (k or "").strip()
    k = {"(Lượng)": "lượng từ"}.get(k, k)
    return "" if len(k) > 26 or not re.match(r"^[A-Za-zÀ-ỹĐđ /]+$", k) or k.endswith(" t") else (k[0].lower() + k[1:] if k else "")


# tools/giao-an/nghia.txt: "词 = nghĩa | loại | pinyin" for words whose list entry is missing or garbled (loại, pinyin optional)
MINE = {}
for row in (SRC / "nghia.txt").read_text(encoding="utf8").splitlines():
    if " = " in row:
        h, _, rest = row.partition(" = ")
        MINE[h.strip()] = [x.strip() for x in (rest + "||").split("|")[:3]]


# word class for words whose list entry has none; four-character words default to "thành ngữ"
KIND = dict(x.split("=") for x in """今年=danh từ,读=động từ,月=danh từ,在=động từ/giới từ,没有=động từ,吃饭=động từ,打算=động từ/danh từ,爬山=động từ,小心=tính từ/động từ,新鲜=tính từ,绿=tính từ,开玩笑=động từ,发生=động từ,坚持=động từ,表演=động từ/danh từ,打招呼=động từ,对话=động từ/danh từ,不耐烦=tính từ,不行=động từ/tính từ,四合院=danh từ,打交道=động từ,毫无=động từ,支教=động từ,蒸腾=động từ,养=động từ,知音=danh từ,伤脑筋=động từ,丝瓜=danh từ,合算=tính từ,通货膨胀=danh từ,户籍=danh từ,减排=động từ,配额=danh từ,诊疗=động từ,算法=danh từ,择偶=động từ,工时=danh từ,琐事=danh từ,孝道=danh từ""".split(","))


LACK = []  # words with no meaning anywhere: add them to nghia.txt


def word(spec, level, warn, where):
    f = spec.replace("_", " ").split("~")  # 词~pinyin~nghĩa~loại overrides everything; _ stands for a space
    if len(f) > 4:
        raise SystemExit(f"{where}: thừa cột trong mục từ {spec}")
    h, p, v, k = (f + ["", "", ""])[:4]
    if h in MINE:
        v, k, p = v or MINE[h][0], k or MINE[h][1], p or MINE[h][2]
    h = plain(h)
    # Dictionary readings. Neutral tones in connected speech may differ.
    p = p or {"学生":"xuéshēng", "回来":"huílái", "味道":"wèidào", "态度":"tàidù", "月饼":"yuèbing"}.get(h)
    old, cat = OLD.get(h), sorted(CAT.get(h, []), key=lambda x: abs(x[3] - level))
    src = old or (cat[0][:3] if cat else ("", "", ""))
    if not v and not old and level <= 4:
        warn.append(f"{where} {h}: nghĩa từ kho -> {src[0]} | {src[1]}")
    p, v, k = p or src[0].split("/")[0].strip().replace("’", "'"), v or src[1], tidy_kind(k or src[2] or (cat[0][2] if cat else ""))
    k = k or KIND.get(h, "") or "/".join(dict.fromkeys(x.lower() for x in re.findall(r"\((\S+ từ)\)", v))) or ("thành ngữ" if len(h) == 4 else "")
    p = p or ("".join(syllables(h)) if v else "")
    if not p or not v:
        LACK.append(f"{where}: thiếu pinyin/nghĩa cho {h}")
    return [h, p, v, k]


def parse(level):
    lessons, cur = [], None
    for no, raw in enumerate((SRC / f"hsk{level}.txt").read_text(encoding="utf8").split("\n"), 1):
        line = raw.strip()
        if not line:
            continue
        if line[0] == "#":
            cur = {"key": line[1:].strip(), "w": [], "q": "", "t": [], "x": [], "g": []}
            lessons.append(cur)
        elif line[:2] == "w ":
            cur["w"] = [g.split() for g in line[2:].split("|")]
        elif line[0] == "?":
            cur["q"] = line[1:].strip()
        elif line[0] == "@":
            cur["t"].append([line[1:].strip(), []])
        elif line[:2] in ("T ", "R ", "D ", "C ", "O ", "G ", "U "):
            cur["x"].append((line[0], line[2:].strip(), no))
        else:
            m = re.match(r"^(?:([-+])\s*|([^：=]{1,8})：)(.+?)\s=\s(.+)$", line)
            if not m:
                raise SystemExit(f"hsk{level}.txt:{no}: không đọc được: {line}")
            cur["t"][-1][1].append([m[2] or m[1].strip("-"), m[3].strip(), m[4].strip()])
    return lessons


def exercises(les, words):
    read, ex, grammar = [], [], []
    hs = [w[0] for w in words]
    kinds = {w[0]: w[3] for w in words}
    answers = [plain(b.split("|")[0].split("=")[1].split("/")[0]) for t, b, _ in les["x"] if t == "D"]
    for t, body, no in les["x"]:
        if t in "GU":
            title, rule, *exs = [x.strip() for x in body.split("|")]
            grammar.append({"kind": "grammar" if t == "G" else "usage", "title": title, "rule": rule, "examples": [[y.strip() for y in e.split(" = ")] for e in exs]})
            continue
        body, _, why = plain(body).partition(" | ")
        q, _, a = body.partition(" = ")
        if not a or not why:
            raise SystemExit(f"{les['key']} dòng {no}: thiếu đáp án hoặc lời giải")
        a = a.strip()
        if t == "T":
            read.append([q, ["Đúng", "Sai"], 0 if a == "Đ" else 1, why, "read", "Đúng hay sai"])
        elif t == "R":
            opts = [x.strip() for x in a.split(" / ")]
            right = next(x for x in opts if x[0] == "*")[1:]
            read.append(mcq(q, right, [x for x in opts if x[0] != "*"], why, "read", "Chọn đáp án đúng"))
        elif t == "D":
            right, *wrong = [x.strip() for x in a.split(" / ")]
            ex.append(mcq(q, right, wrong or [x for x in answers if x != right], why, "read", "Chọn câu đáp phù hợp"))
        elif t == "C":
            m = re.search(r"\[([^\]]+)\]", q)
            right, *wrong = m[1].split("/")
            near = sorted([h for h in hs if h != right and h not in q], key=lambda h: (kinds.get(h) != kinds.get(right), abs(len(h) - len(right)), zlib.crc32((h + q).encode())))
            gap = re.sub(r"\[([^\]/]+)[^\]]*\]", r"\1", q.replace(m[0], "____"))
            ex.append(mcq(gap, right, wrong or near, why, "vocab", "Chọn từ điền vào chỗ trống", a))
        else:
            tok = [x.strip() for x in q.split(" / ")]
            end = {"?": "？", "!": "！"}.get(a[-1], "。")
            orders = [tok[::-1], tok[1:] + tok[:1], tok[-1:] + tok[:-1]]
            shown = sorted(tok, key=lambda x: zlib.crc32((x + q).encode()))
            if shown == tok:
                shown = shown[1:] + shown[:1]
            ex.append(mcq(" / ".join(shown), "".join(tok) + end, ["".join(o) + end for o in orders], why, "grammar", "Sắp xếp thành câu đúng", a))
    order = ["Chọn từ điền vào chỗ trống", "Chọn câu đáp phù hợp", "Sắp xếp thành câu đúng"]
    return read, sorted(ex, key=lambda q: order.index(q[5])), grammar


def other_language():
    """tools/giao-an/song-ngu: every question, warm-up, title and rule in the language it lacks."""
    rows = lambda name: [x for x in (SRC / "song-ngu" / name).read_text(encoding="utf8").splitlines() if x and x[0] != "#"]
    pairs = dict(x.split("|") for x in rows("cau-hoi.txt"))
    warm = {k: (q, t.split("/")) for k, q, t in (x.split("|") for x in rows("khoi-dong.txt"))}
    rules = {}
    for x in rows("kien-thuc.txt"):
        key, rest = x.split("#", 1)
        rules.setdefault(key, []).append(rest.split("|"))
    extra = [x.split("|") for x in rows("bo-sung.txt")]
    answers = dict(x.split("|") for x in rows("dap-an.txt"))
    return pairs, answers, warm, rules, dict(zip([1, 2, 3, 4, 5, 6, 79], [extra[i:i + 20] for i in range(0, 140, 20)]))


PAIRS, ANSWERS, WARM, RULES, EXTRA = other_language()
LATIN = re.compile("[a-zA-ZÀ-ÖØ-öø-ỹ]")


def translations(key, d):
    """Per lesson: warm-up, titles, reading questions, reply questions, rules; the page pairs them by position."""
    q, titles = WARM[key]
    lack = [x[0] for x in d["r"] if x[0] not in PAIRS] + [x[3] for x in d["r"] if LATIN.search(x[3]) and x[3] not in PAIRS]
    lack += [x[0] for x in d["e"] if not x[6:] and x[0] not in PAIRS]
    if lack or len(titles) != len(d["t"]):
        raise SystemExit(f"{key}: thiếu bản dịch trong tools/giao-an/song-ngu: {lack or titles}")
    return [q, titles, [[PAIRS[x[0]], *([PAIRS[x[3]]] if x[3] in PAIRS else [])] for x in d["r"]], [0 if x[6:] else PAIRS[x[0]] for x in d["e"]], RULES[key]]


def answers(level, lessons):
    """Vietnamese of the Chinese answers of a level. Single words in a gap may be left to the word lists; the pieces of one sentence need none."""
    got, lack = {}, []
    for key, d in lessons.items():
        for q in d["r"] + d["e"]:
            letters = {"".join(sorted(re.sub(r"\W", "", a))) for a in q[1]}
            if len(letters) == 1:
                continue
            for a in q[1]:
                if a in ANSWERS:
                    got[a] = ANSWERS[a]
                elif not LATIN.search(a) and a not in PAIRS.values() and "____" not in q[0]:
                    lack.append(f"{key}: {a}")
    if lack:
        raise SystemExit("thiếu nghĩa đáp án trong tools/giao-an/song-ngu/dap-an.txt:\n" + "\n".join(lack))
    return got


def build(level):
    out, warn, known, reads = {}, [], set(), {}
    for lv in [1, 2, 3, 4]:  # words of the lower books count as learned
        if lv < level and (SRC / f"hsk{lv}.txt").exists():
            for l in parse(lv):
                for g in l["w"]:
                    for s in g:
                        known.add(plain(s.split("~")[0]))
    for les in parse(level):
        key = les["key"]
        groups = [[word(s, level, warn, key) for s in g] for g in les["w"]]
        words = [w for g in groups for w in g]
        hs = [w[0] for w in words]
        if len(set(hs)) != len(hs):
            raise SystemExit(f"{key}: từ lặp {[h for h in hs if hs.count(h) > 1]}")
        known |= set(hs)
        reads.update({w[0]: w[1] for w in words if len(w[0]) > 1})
        full = level <= 4
        texts = [[title, [[sp, plain(cn), to_pinyin(cn, reads) if full else "", vi] for sp, cn, vi in lines]] for title, lines in les["t"]]
        read, ex, grammar = exercises(les, words)
        blob = " ".join(l[1] for t in texts for l in t[1]) + " ".join(b for _, b, _ in les["x"])
        miss = [h for h in hs if h not in blob and not all(part in blob for part in re.split(r"…+", h) if part)]
        if miss:
            warn.append(f"{key} từ chưa xuất hiện trong bài: {miss}")
        if full:
            seen = set()
            for t in texts:
                for l in t[1]:
                    for run in re.findall(r"[\u3400-\u9fff]+", l[1]):
                        for w in segment(run, {**reads, **{k: "" for k in known}}):
                            if w not in known and w not in NAMES and not all(c in known or c in "一二三四五六七八九十零百两第日天" for c in w):
                                seen.add(w)
            if seen:
                warn.append(f"{key} từ chưa học trong bài khóa: {sorted(seen)}")
        for q in read + ex:
            if len(q[1]) < 2 or len(set(q[1])) != len(q[1]):
                raise SystemExit(f"{key}: câu hỏi thiếu phương án: {q[0]}")
        out[key] = {"w": groups, "q": les["q"], "t": texts, "r": read, "e": ex}
        out[key]["z"] = translations(key, out[key])
        if grammar:
            out[key]["g"] = grammar
        elif f"book-{key}" not in DATA["grammar"]:
            warn.append(f"{key} chưa có ngữ pháp")
    if LACK:
        raise SystemExit("\n".join(LACK))
    # Words and grammar load with the page; the long texts and exercises (…-bai) follow per level, see hsk-giao-an-v1.js.
    def write(name, head, tail, keys):
        body = ",\n".join(json.dumps(k) + ":" + json.dumps({x: v[x] for x in keys if x in v}, ensure_ascii=False, separators=(",", ":")) for k, v in out.items())
        (ROOT / name).write_text(f"// Generated by tools/build-giao-an.py from tools/giao-an/hsk{level}.txt\n{head}{{\n{body}\n}}{tail};\n", encoding="utf8")
    write(f"hsk-giao-an-{level}-v1.js", "window.HSK_GIAO_AN_DATA=Object.assign(window.HSK_GIAO_AN_DATA||{},", ")", "wg")
    write(f"hsk-giao-an-{level}-bai-v1.js", "window.HSK_GIAO_AN.fill(", "".join("," + json.dumps(x, ensure_ascii=False, separators=(",", ":")) for x in (EXTRA[level], answers(level, out))) + ")", "qtrez")
    print(f"HSK {level}: {len(out)} bài, {sum(len(g) for v in out.values() for g in v['w'])} từ, {sum(len(v['r']) + len(v['e']) for v in out.values())} câu hỏi")
    print("\n".join(warn))


for arg in sys.argv[1:] or [p.stem[3:] for p in sorted(SRC.glob("hsk*.txt"))]:
    build(int(arg))
