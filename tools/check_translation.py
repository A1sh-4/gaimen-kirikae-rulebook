"""Check a translated page against the English source.

    python tools/check_translation.py ja

Fails (exit 1) on structural problems; prints warnings for text that looks untranslated.
"""
import sys, re, json, pathlib
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent.parent
code = sys.argv[1]
LANGS = {l["code"]: l for l in json.loads((ROOT / "tools/langs.json").read_text(encoding="utf-8"))}
lang = LANGS[code]
en = (ROOT / "index.html").read_text(encoding="utf-8")
tx = (ROOT / code / "index.html").read_text(encoding="utf-8")
errors, warns = [], []

def count(pat, s):
    return len(re.findall(pat, s))

for name, pat in [("<li", r"<li[\s>]"), ("<tr", r"<tr[\s>]"), ("<section", r"<section[\s>]"), ("callout", r'class="callout'),
                  ("exception li", r'<li class="ex"'), ("data-viz", r"data-viz="), ("<table", r"<table[\s>]"), ("<h2", r"<h2[\s>]"), ("<h3", r"<h3[\s>]")]:
    a, b = count(pat, en), count(pat, tx)
    if a != b:
        errors.append(f"{name}: English has {a}, {code} has {b}")

ids = lambda s: re.findall(r'\sid="([^"]+)"', s)
if ids(en) != ids(tx):
    errors.append("id attributes differ or are out of order")
anchors = lambda s: sorted(re.findall(r'href="(#[^"]*)"', s))
if anchors(en) != anchors(tx):
    errors.append("in-page #links differ")

for must in ['href="../assets/style.css"', '<script src="i18n.js"></script>', 'src="../assets/app.js"', 'href="../favicon.svg"',
             f'lang="{lang["hreflang"]}"', f'dir="{lang["dir"]}"', "data-lang-label=", "<!-- alternates -->", "<!-- langmenu -->", 'class="mt-note"',
             f'rel="canonical" href="https://a1sh-4.github.io/gaimen-kirikae-rulebook/{code}/"']:
    if must not in tx:
        errors.append(f"missing: {must}")
if tx.index('<script src="i18n.js"></script>') > tx.index('src="../assets/app.js"'):
    errors.append("i18n.js must load before app.js")

m = re.search(r'application/ld\+json">(.*?)</script>', tx, re.S)
try:
    ld = json.loads(m.group(1))
    if any(g.get("inLanguage") != lang["hreflang"] for g in ld["@graph"]):
        warns.append("JSON-LD inLanguage not set on every node")
except Exception as e:
    errors.append(f"JSON-LD does not parse: {e}")

# i18n.js coverage
keys = json.loads((ROOT / "tools/i18n-keys.json").read_text(encoding="utf-8"))
js = (ROOT / code / "i18n.js").read_text(encoding="utf-8")
body = js[js.index("{"): js.rindex("}") + 1]
try:
    d = json.loads(body)
except Exception:
    d = None
    warns.append("i18n.js object is not strict JSON; skipped key check (use double quotes and no trailing comma)")
if d is not None:
    missing = [k for k in keys if k not in d]
    if missing:
        errors.append(f"i18n.js missing {len(missing)} keys, e.g. {missing[:3]}")
    for k, v in d.items():
        for ph in re.findall(r"\{\w+\}|</?b>", k):
            if v.count(ph) != k.count(ph):
                errors.append(f"i18n placeholder {ph} lost in: {k!r}")
    if code != "en":
        same = [k for k in keys if d.get(k) == k and re.search(r"[a-z]{4,}", k)]
        if same:
            warns.append(f"{len(same)} i18n strings identical to English, e.g. {same[:4]}")

# text nodes left in English
class T(HTMLParser):
    def __init__(s):
        super().__init__(); s.out = []; s.skip = 0
    def handle_starttag(s, t, a):
        if t in ("script", "style"): s.skip += 1
    def handle_endtag(s, t):
        if t in ("script", "style"): s.skip -= 1
    def handle_data(s, data):
        if not s.skip and data.strip(): s.out.append(data.strip())
def texts(h):
    p = T(); p.feed(h); return p.out
en_t = set(t for t in texts(en) if re.search(r"[A-Za-z]{4,}\s+[A-Za-z]{3,}", t))
left = [t for t in texts(tx) if t in en_t]
if left and code != "en":
    warns.append(f"{len(left)} text nodes still identical to English, e.g. {left[:4]}")

for w in warns: print("WARN ", w)
for e in errors: print("ERROR", e)
print("OK" if not errors else f"{len(errors)} error(s)")
sys.exit(1 if errors else 0)
