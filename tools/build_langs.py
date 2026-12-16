"""Sync language links across all pages and rebuild sitemap.xml.

Run from the repo root after adding or updating a page:
    python tools/build_langs.py

The site has two kinds of page, each in several languages:
  rulebook   index.html             (English)   <code>/index.html
  mock test  mock-test/index.html   (English)   <code>/mock-test/index.html
A page is "published" when its file exists.

For every published page this rewrites:
  <!-- alternates -->...<!-- /alternates -->  hreflang links in <head>
  <!-- langmenu -->...<!-- /langmenu -->      the language menu in the header
  <!-- sitenav -->...<!-- /sitenav -->        Rulebook / Mock test links (inserted into rulebook pages if missing)
  <!-- csp -->...<!-- /csp -->                the Content-Security-Policy tag (inline scripts allowed by hash)
and stamps asset URLs with a content hash (?v=...) so visitors get updates at once.
"""
import base64
import json, re, datetime, pathlib, html, hashlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://a1sh-4.github.io/gaimen-kirikae-rulebook/"
LANGS = json.loads((ROOT / "tools" / "langs.json").read_text(encoding="utf-8"))
KINDS = {"rulebook": "", "mock": "mock-test/"}

def rel_dir(code, kind):
    """Folder of the page, relative to the site root ('' for the English rulebook)."""
    return ("" if code == "en" else code + "/") + KINDS[kind]

def page_path(code, kind):
    return ROOT / rel_dir(code, kind) / "index.html"

def url(code, kind):
    return SITE + rel_dir(code, kind)

def rel_link(code, kind, t_code, t_kind):
    """Relative href from one page to another."""
    here, there = rel_dir(code, kind), rel_dir(t_code, t_kind)
    if here == there:
        return "./"
    if there.startswith(here):
        return there[len(here):]
    return to_root(code, kind) + there or "./"

def to_root(code, kind):
    """Relative path from the page back to the site root."""
    depth = rel_dir(code, kind).count("/")
    return "../" * depth

# Mock-test translations go live only when listed in tools/mock-ready.json (after they pass tools/check_mock.py).
MOCK_READY = set(json.loads((ROOT / "tools" / "mock-ready.json").read_text(encoding="utf-8")))
published = {k: [l for l in LANGS if page_path(l["code"], k).exists() and (k != "mock" or l["code"] in MOCK_READY)] for k in KINDS}

def alternates(kind):
    out = [f'<link rel="alternate" hreflang="{l["hreflang"]}" href="{url(l["code"], kind)}">' for l in published[kind]]
    out.append(f'<link rel="alternate" hreflang="x-default" href="{url("en", kind)}">')
    return "<!-- alternates -->\n" + "\n".join(out) + "\n<!-- /alternates -->"

GLOBE = ('<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.6" fill="none" stroke="currentColor" stroke-width="1.7"/>'
         '<path d="M2.6 10h14.8M10 2.4c2.3 2.3 3.2 4.9 3.2 7.6s-.9 5.3-3.2 7.6M10 2.4C7.7 4.7 6.8 7.3 6.8 10s.9 5.3 3.2 7.6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>')

def langmenu(cur, kind, label):
    up = to_root(cur, kind)
    items = []
    for l in published[kind]:
        href = rel_link(cur, kind, l["code"], kind)
        attr = ' aria-current="page"' if l["code"] == cur else ""
        items.append(f'<li><a href="{href}" lang="{l["hreflang"]}" hreflang="{l["hreflang"]}" dir="{l["dir"]}"{attr}>{html.escape(l["name"])}</a></li>')
    curname = next(l["name"] for l in LANGS if l["code"] == cur)
    return ('<!-- langmenu --><details class="lang"><summary aria-label="' + html.escape(label) + '">' + GLOBE +
            f'<span>{html.escape(curname)}</span></summary><ul>' + "".join(items) + '</ul></details><!-- /langmenu -->')

def i18n(code):
    if code == "en":
        return {}
    js = (ROOT / code / "i18n.js").read_text(encoding="utf-8")
    try:
        return json.loads(js[js.index("{"): js.rindex("}") + 1])
    except Exception:
        return {}

BOOK_ICON = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 4.5c2.5-1 4.7-1 7 .6 2.3-1.6 4.5-1.6 7-.6v11c-2.5-1-4.7-1-7 .6-2.3-1.6-4.5-1.6-7-.6z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M10 5.1v11" stroke="currentColor" stroke-width="1.7"/></svg>'
TEST_ICON = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><rect x="3.5" y="2.5" width="13" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M6.5 7l1.5 1.5L11 5.5M6.5 12.5l1.5 1.5 3-3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'

def sitenav(code, kind):
    d = i18n(code)
    t = lambda s: html.escape(d.get(s, s))
    up = to_root(code, kind)
    book = rel_link(code, kind, code, "rulebook")
    links = [(book, BOOK_ICON + t("Rulebook"), kind == "rulebook")]
    if True:
        mock_code = code if code in MOCK_READY else "en"
        links.append((rel_link(code, kind, mock_code, "mock"), TEST_ICON + t("Mock test"), kind == "mock"))
    a = "".join(f'<a href="{h}"{" aria-current=\"page\"" if cur else ""}>{lab}</a>' for h, lab, cur in links)
    return f'<!-- sitenav --><nav class="navlinks" aria-label="{t("Site")}">{a}</nav><!-- /sitenav -->'

def csp(html):
    """Content-Security-Policy for one page. Inline scripts are allowed only by their exact hash, so any change to
    an inline <script> is picked up here the next time this tool runs."""
    hashes = []
    for m in re.finditer(r"<script>(.*?)</script>", html, re.S):
        h = "'sha256-" + base64.b64encode(hashlib.sha256(m.group(1).replace("\r\n", "\n").encode("utf-8")).digest()).decode() + "'"
        if h not in hashes:
            hashes.append(h)
    policy = ("default-src 'self'; script-src 'self' " + " ".join(hashes) + "; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
              "font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'")
    return f'<!-- csp --><meta http-equiv="Content-Security-Policy" content="{policy}"><!-- /csp -->'

def stamp(name):
    return hashlib.sha1((ROOT / name).read_bytes()).hexdigest()[:8]
VERS = {n: stamp(n) for n in ("assets/style.css", "assets/app.js", "assets/mock.css", "assets/mock.js")}

def with_versions(s, code, kind):
    for n, v in VERS.items():
        s = re.sub(r'(["/])' + re.escape(n) + r'(\?v=[0-9a-f]+)?"', lambda m: f'{m.group(1)}{n}?v={v}"', s)
    if code != "en":
        up = "../" if kind == "mock" else ""
        v = stamp(f"{code}/i18n.js")
        s = re.sub(r'<script src="(' + re.escape(up) + r')i18n\.js(\?v=[0-9a-f]+)?"></script>', lambda m: f'<script src="{m.group(1)}i18n.js?v={v}"></script>', s)
    if kind == "mock":
        v = stamp(rel_dir(code, kind) + "questions.js")
        s = re.sub(r'<script src="questions\.js(\?v=[0-9a-f]+)?"></script>', lambda m: f'<script src="questions.js?v={v}"></script>', s)
    return s

for kind in KINDS:
    for l in published[kind]:
        code = l["code"]
        p = page_path(code, kind)
        s = p.read_text(encoding="utf-8")
        s = with_versions(s, code, kind)
        m = re.search(r'data-lang-label="([^"]*)"', s)
        label = m.group(1) if m else "Language"
        if kind == "rulebook" and "<!-- sitenav -->" not in s:
            s = s.replace('<div class="tools">', '<!-- sitenav --><!-- /sitenav -->\n    <div class="tools">', 1)
        s, n1 = re.subn(r"<!-- alternates -->.*?<!-- /alternates -->", lambda _: alternates(kind), s, flags=re.S)
        s, n2 = re.subn(r"<!-- langmenu -->.*?<!-- /langmenu -->", lambda _: langmenu(code, kind, label), s, flags=re.S)
        s, n3 = re.subn(r"<!-- sitenav -->.*?<!-- /sitenav -->", lambda _: sitenav(code, kind), s, flags=re.S)
        s = re.sub(r"<!-- csp -->.*?<!-- /csp -->", lambda _: csp(s), s, count=1, flags=re.S)
        if n1 != 1 or n2 != 1 or n3 != 1:
            raise SystemExit(f"{p}: markers missing (alternates={n1}, langmenu={n2}, sitenav={n3})")
        p.write_text(s, encoding="utf-8", newline="\n")

today = datetime.date.today().isoformat()
urls = []
for kind in KINDS:
    for l in published[kind]:
        alts = "\n".join(f'    <xhtml:link rel="alternate" hreflang="{a["hreflang"]}" href="{url(a["code"], kind)}"/>' for a in published[kind])
        urls.append(f"  <url>\n    <loc>{url(l['code'], kind)}</loc>\n    <lastmod>{today}</lastmod>\n{alts}\n  </url>")
(ROOT / "sitemap.xml").write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n'
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
    + "\n".join(urls) + "\n</urlset>\n", encoding="utf-8", newline="\n")
for kind in KINDS:
    print(f"{kind}:", ", ".join(l["code"] for l in published[kind]))
