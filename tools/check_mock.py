"""Check a translated mock test against the English one.

    python tools/check_mock.py ja

Fails (exit 1) on errors; prints warnings for things worth a look.
"""
import sys, re, json, pathlib
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent.parent
code = sys.argv[1]
LANGS = {l["code"]: l for l in json.loads((ROOT / "tools/langs.json").read_text(encoding="utf-8"))}
lang = LANGS[code]
errors, warns = [], []

def qdata(path):
    s = path.read_text(encoding="utf-8")
    return json.loads(s[s.index("window.QDATA =") + len("window.QDATA ="): s.rstrip().rstrip(";").rindex("}") + 1])

# ---------- questions.js ----------
en = qdata(ROOT / "mock-test/questions.js")
try:
    tx = qdata(ROOT / code / "mock-test/questions.js")
except Exception as e:
    tx = None
    errors.append(f"questions.js does not parse as JSON after 'window.QDATA =': {e}")
if tx:
    if set(tx["topics"]) != set(en["topics"]):
        errors.append("topic keys differ")
    same_topics = [k for k in en["topics"] if tx["topics"].get(k) == en["topics"][k]]
    if same_topics:
        warns.append(f"topic names still in English: {same_topics}")
    if len(tx["q"]) != len(en["q"]):
        errors.append(f"question count {len(tx['q'])} != {len(en['q'])}")
    nums = lambda t: sorted(re.sub(r"(?<=\d)[,  .](?=\d{3}\b)", "", n).replace(",", ".") for n in re.findall(r"\d+(?:[.,  ]\d+)*", t))
    untranslated = 0
    for a, b in zip(en["q"], tx["q"]):
        if a[0] != b[0] or a[1] != b[1] or a[2] != b[2] or a[5:] != b[5:]:
            errors.append(f"{a[0]}: id/topic/answer/new flag changed or rows out of order (got {b[:3]})")
            continue
        if len(b) < 5 or not b[3].strip() or not b[4].strip():
            errors.append(f"{a[0]}: empty statement or explanation")
            continue
        if b[3] == a[3] or b[4] == a[4]:
            untranslated += 1
        for i, part in ((3, "statement"), (4, "explanation")):
            na, nb = nums(a[i]), nums(b[i])
            missing = [n for n in na if n not in nb]
            if missing:
                warns.append(f"{a[0]} {part}: numbers {missing} from the English are not in the translation")
    if untranslated:
        errors.append(f"{untranslated} questions still have English text")

# ---------- page ----------
en_p = (ROOT / "mock-test/index.html").read_text(encoding="utf-8")
p = ROOT / code / "mock-test/index.html"
if not p.exists():
    errors.append("missing page " + str(p))
else:
    tp = p.read_text(encoding="utf-8")
    for name, pat in [("spec", r'class="spec"'), ("<p", r"<p[\s>]"), ("<time", r"<time")]:
        a, b = len(re.findall(pat, en_p)), len(re.findall(pat, tp))
        if name == "<p":
            b -= 1  # the added mt-note line
        if a != b:
            errors.append(f"{name}: English has {a}, {code} has {b}")
    for must in ['href="../../assets/style.css', 'href="../../assets/mock.css', 'src="../../assets/mock.js', '<script src="../i18n.js',
                 '<script src="questions.js', 'href="../../favicon.svg"', f'lang="{lang["hreflang"]}"', f'dir="{lang["dir"]}"',
                 "data-lang-label=", "<!-- alternates -->", "<!-- langmenu -->", "<!-- sitenav -->", 'class="mt-note"',
                 f'rel="canonical" href="https://a1sh-4.github.io/gaimen-kirikae-rulebook/{code}/mock-test/"']:
        if must not in tp:
            errors.append("page missing: " + must)
    order = [tp.find(x) for x in ('<script src="../i18n.js', '<script src="questions.js', 'src="../../assets/mock.js')]
    if -1 not in order and order != sorted(order):
        errors.append("scripts must load in this order: ../i18n.js, questions.js, mock.js")
    m = re.search(r'application/ld\+json">(.*?)</script>', tp, re.S)
    try:
        ld = json.loads(m.group(1))
        if ld.get("inLanguage") != lang["hreflang"]:
            warns.append("JSON-LD inLanguage not set")
    except Exception as e:
        errors.append(f"JSON-LD does not parse: {e}")
    class T(HTMLParser):
        def __init__(s): super().__init__(); s.out = []; s.skip = 0
        def handle_starttag(s, t, a):
            if t in ("script", "style"): s.skip += 1
        def handle_endtag(s, t):
            if t in ("script", "style"): s.skip -= 1
        def handle_data(s, d):
            if not s.skip and d.strip(): s.out.append(d.strip())
    def texts(h):
        h = re.sub(r"<!-- (langmenu|sitenav) -->.*?<!-- /\1 -->", "", h, flags=re.S)
        t = T(); t.feed(h); return t.out
    en_t = {t for t in texts(en_p) if re.search(r"[A-Za-z]{4,}\s+[A-Za-z]{3,}", t)}
    left = [t for t in texts(tp) if t in en_t and "Gaimen Kirikae" not in t]
    if left:
        errors.append(f"{len(left)} page texts still in English, e.g. {left[:3]}")

# ---------- interface strings ----------
keys = json.loads((ROOT / "tools/i18n-keys-mock.json").read_text(encoding="utf-8"))
js = (ROOT / code / "i18n.js").read_text(encoding="utf-8")
try:
    d = json.loads(js[js.index("{"): js.rindex("}") + 1])
    miss = [k for k in keys if k not in d]
    if miss:
        errors.append(f"i18n.js missing {len(miss)} mock keys, e.g. {miss[:3]}")
    for k in keys:
        for ph in re.findall(r"\{\w+\}", k):
            if k in d and ph not in d[k]:
                errors.append(f"placeholder {ph} lost in i18n key {k!r}")
except Exception as e:
    errors.append(f"i18n.js is not strict JSON: {e}")

# ---------- other-language text ----------
SCRIPTS = {"cyrillic": r"[Ѐ-ӿ]", "arabic": r"[؀-ۿﭐ-﷿ﹰ-﻿]", "devanagari": r"[ऀ-ॿ]",
           "thai": r"[฀-๿]", "myanmar": r"[က-႟]", "khmer": r"[ក-៿]", "sinhala": r"[඀-෿]", "hangul": r"[가-힯]"}
OWN = {"ru": "cyrillic", "uk": "cyrillic", "mn": "cyrillic", "ar": "arabic", "fa": "arabic", "ur": "arabic", "hi": "devanagari", "ne": "devanagari",
       "th": "thai", "my": "myanmar", "km": "khmer", "si": "sinhala", "ko": "hangul"}
if tx:
    blob = json.dumps(tx, ensure_ascii=False)
    for name, pat in SCRIPTS.items():
        if OWN.get(code) != name and re.search(pat, blob):
            errors.append(f"questions.js contains {name} text, which belongs to another language")

for w in warns[:15]: print("WARN ", w)
if len(warns) > 15: print(f"WARN  ... and {len(warns) - 15} more")
for e in errors[:20]: print("ERROR", e)
print("OK" if not errors else f"{len(errors)} error(s)")
sys.exit(1 if errors else 0)
