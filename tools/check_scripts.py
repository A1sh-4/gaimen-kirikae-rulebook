"""Flag text in a language page that is written in another language's script.

    python tools/check_scripts.py            # every translated page
    python tools/check_scripts.py uk ar      # just these

Japanese (kanji/kana) and Latin letters are allowed everywhere: pages quote Japanese
sign text and terms, and keep units, brand names and numbers in Latin.
"""
import sys, re, json, pathlib
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent.parent
SCRIPTS = {
    "cyrillic": r"[Ѐ-ӿ]", "arabic": r"[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]",
    "devanagari": r"[ऀ-ॿ]", "thai": r"[฀-๿]", "myanmar": r"[က-႟]",
    "khmer": r"[ក-៿]", "sinhala": r"[඀-෿]", "hangul": r"[가-힯ᄀ-ᇿ]",
}
OWN = {"ru": {"cyrillic"}, "uk": {"cyrillic"}, "mn": {"cyrillic"}, "ar": {"arabic"}, "fa": {"arabic"}, "ur": {"arabic"},
       "hi": {"devanagari"}, "ne": {"devanagari"}, "th": {"thai"}, "my": {"myanmar"}, "km": {"khmer"}, "si": {"sinhala"}, "ko": {"hangul"}}
# Letters that mark one Cyrillic/Arabic-script language rather than its neighbours.
MARKERS = {
    "uk": r"[іїєґІЇЄҐ]", "mn": r"[өүӨҮ]", "ru": r"[ыэъЫЭЪ]",
    "fa": r"[پچژگ]", "ur": r"[ٹڈڑںےھ]", "ar": r"[ةى]",
}
FOREIGN_MARKERS = {
    "ru": ["uk", "mn"], "uk": ["mn", "ru"], "mn": ["uk"],
    "ar": ["fa", "ur"], "fa": ["ur"], "ur": [],
}
# Common words that give away another Latin-script language.
LATIN_WORDS = {
    "es": r"\b(?:não|você|também|yang|dengan|untuk|anh|của|ang mga|ng mga)\b",
    "pt": r"\b(?:usted|también|yang|dengan|untuk|của|ang mga|ng mga)\b",
    "id": r"\b(?:usted|não|você|del|của|ang mga|ng mga)\b",
    "vi": r"\b(?:usted|não|você|yang|dengan|untuk|ang mga|ng mga)\b",
    "tl": r"\b(?:usted|não|você|yang|dengan|untuk|của)\b",
}

class T(HTMLParser):
    def __init__(s):
        super().__init__(); s.out = []; s.skip = 0
    def handle_starttag(s, t, a):
        if t in ("script", "style"): s.skip += 1
    def handle_endtag(s, t):
        if t in ("script", "style"): s.skip -= 1
    def handle_data(s, d):
        if not s.skip and d.strip(): s.out.append(d.strip())

def texts(code):
    page = (ROOT / code / "index.html").read_text(encoding="utf-8")
    page = re.sub(r"<!-- langmenu -->.*?<!-- /langmenu -->", "", page, flags=re.S)  # lists every language on purpose
    p = T(); p.feed(page)
    js = (ROOT / code / "i18n.js").read_text(encoding="utf-8")
    return p.out + re.findall(r':\s*"((?:[^"\\]|\\.)*)"', js)

codes = sys.argv[1:] or [l["code"] for l in json.loads((ROOT / "tools/langs.json").read_text(encoding="utf-8"))
                         if l["code"] not in ("en",) and (ROOT / l["code"] / "index.html").exists()]
bad_total = 0
for code in codes:
    own = OWN.get(code, set())
    problems = []
    for t in texts(code):
        for name, pat in SCRIPTS.items():
            if name not in own and re.search(pat, t):
                problems.append(f"{name}: {t[:70]}")
        for other in FOREIGN_MARKERS.get(code, []):
            if re.search(MARKERS[other], t):
                problems.append(f"looks like {other}: {t[:70]}")
        if code in LATIN_WORDS and re.search(LATIN_WORDS[code], t, re.I):
            problems.append(f"other-language words: {t[:70]}")
    bad_total += len(problems)
    print(f"{code}: {'OK' if not problems else str(len(problems)) + ' suspicious'}")
    for p in problems[:8]:
        print("   ", p)
sys.exit(1 if bad_total else 0)
