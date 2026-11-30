"""Sync language links across all pages and rebuild sitemap.xml.

Run from the repo root after adding or updating a language page:
    python tools/build_langs.py

A language is "published" when <code>/index.html exists (English is the root index.html).
For every published page this rewrites:
  <!-- alternates -->...<!-- /alternates -->  hreflang links in <head>
  <!-- langmenu -->...<!-- /langmenu -->      the language menu in the header
"""
import json, re, datetime, pathlib, html, hashlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://a1sh-4.github.io/gaimen-kirikae-rulebook/"
LANGS = json.loads((ROOT / "tools" / "langs.json").read_text(encoding="utf-8"))

def page_path(code):
    return ROOT / "index.html" if code == "en" else ROOT / code / "index.html"

def url(code):
    return SITE if code == "en" else f"{SITE}{code}/"

published = [l for l in LANGS if page_path(l["code"]).exists()]

def alternates():
    out = [f'<link rel="alternate" hreflang="{l["hreflang"]}" href="{url(l["code"])}">' for l in published]
    out.append(f'<link rel="alternate" hreflang="x-default" href="{SITE}">')
    return "<!-- alternates -->\n" + "\n".join(out) + "\n<!-- /alternates -->"

GLOBE = ('<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.6" fill="none" stroke="currentColor" stroke-width="1.7"/>'
         '<path d="M2.6 10h14.8M10 2.4c2.3 2.3 3.2 4.9 3.2 7.6s-.9 5.3-3.2 7.6M10 2.4C7.7 4.7 6.8 7.3 6.8 10s.9 5.3 3.2 7.6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>')

def langmenu(cur, label):
    prefix = "" if cur == "en" else "../"
    items = []
    for l in published:
        href = prefix if l["code"] == "en" else f'{prefix}{l["code"]}/'
        href = href or "./"
        attr = ' aria-current="page"' if l["code"] == cur else ""
        items.append(f'<li><a href="{href}" lang="{l["hreflang"]}" hreflang="{l["hreflang"]}" dir="{l["dir"]}"{attr}>{html.escape(l["name"])}</a></li>')
    curname = next(l["name"] for l in LANGS if l["code"] == cur)
    return ('<!-- langmenu --><details class="lang"><summary aria-label="' + html.escape(label) + '">' + GLOBE +
            f'<span>{html.escape(curname)}</span></summary><ul>' + "".join(items) + '</ul></details><!-- /langmenu -->')

# Cache-busting: stamp asset URLs with a short hash of their contents, so visitors get updates at once.
def stamp(name):
    return hashlib.sha1((ROOT / name).read_bytes()).hexdigest()[:8]
VERS = {n: stamp(n) for n in ("assets/style.css", "assets/app.js")}

def with_versions(s):
    for n, v in VERS.items():
        s = re.sub(r'(["/])' + re.escape(n) + r'(\?v=[0-9a-f]+)?"', lambda m: f'{m.group(1)}{n}?v={v}"', s)
    s = re.sub(r'<script src="i18n\.js(\?v=[0-9a-f]+)?"></script>', lambda m: '<script src="i18n.js?v=' + I18NV + '"></script>', s)
    return s

for l in published:
    p = page_path(l["code"])
    s = p.read_text(encoding="utf-8")
    I18NV = stamp(f'{l["code"]}/i18n.js') if l["code"] != "en" else ""
    s = with_versions(s)
    m = re.search(r'data-lang-label="([^"]*)"', s)
    label = m.group(1) if m else "Language"
    s, n1 = re.subn(r"<!-- alternates -->.*?<!-- /alternates -->", lambda _: alternates(), s, flags=re.S)
    s, n2 = re.subn(r"<!-- langmenu -->.*?<!-- /langmenu -->", lambda _: langmenu(l["code"], label), s, flags=re.S)
    if n1 != 1 or n2 != 1:
        raise SystemExit(f"{p}: markers missing (alternates={n1}, langmenu={n2})")
    p.write_text(s, encoding="utf-8", newline="\n")

today = datetime.date.today().isoformat()
urls = []
for l in published:
    alts = "\n".join(f'    <xhtml:link rel="alternate" hreflang="{a["hreflang"]}" href="{url(a["code"])}"/>' for a in published)
    urls.append(f"  <url>\n    <loc>{url(l['code'])}</loc>\n    <lastmod>{today}</lastmod>\n{alts}\n  </url>")
(ROOT / "sitemap.xml").write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n'
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
    + "\n".join(urls) + "\n</urlset>\n", encoding="utf-8", newline="\n")
print("published:", ", ".join(l["code"] for l in published))
