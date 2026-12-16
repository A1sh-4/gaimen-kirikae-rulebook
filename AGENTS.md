# Gaimen Kirikae Rulebook: notes for coding agents

A free study site for Japan's foreign driving licence conversion (外免切替) knowledge test: a rulebook and a
50-question mock test, each in 21 languages. Static HTML, CSS and JavaScript on GitHub Pages; no framework, no
build step to serve it. Live at https://a1sh-4.github.io/gaimen-kirikae-rulebook/.

Read `README.md` first (layout, update steps, "Other jobs", "Things to know", open items), then
`tools/TRANSLATING.md` before touching any translated page.

## Commands

```
python tools/build_langs.py                 # ALWAYS run after changing any page or anything in assets/
python tools/check_translation.py <lang>    # rulebook page structure against English
python tools/check_mock.py <lang>           # mock questions: same ids, answers, numbers as English
python tools/check_scripts.py               # no text from another language mixed in
python tools/question_diagrams.py           # rewrite the question -> diagram map in assets/mock.js
python -m http.server 8765                  # local preview at http://localhost:8765/
```

Syntax-check scripts with `node -e "new Function(require('fs').readFileSync('assets/app.js','utf8'))"`.

## How the pieces fit

- `index.html` is the English rulebook and the source for every `<lang>/index.html`. Pages are separate files,
  not generated from a template: a change to page structure must be applied to all 21.
- Text produced by JavaScript (diagram labels, buttons, messages) goes through `tr("English text")` and is looked
  up in `<lang>/i18n.js`. A new string needs a key in `tools/i18n-keys.json` (rulebook) or
  `tools/i18n-keys-mock.json` (mock test) and a translation in all 20 `<lang>/i18n.js` files.
- `tools/build_langs.py` rewrites the marker blocks in every page (`alternates`, `langmenu`, `sitenav`, `csp`),
  the `?v=` version stamps and `sitemap.xml`.
- Diagrams are `V.<name>` functions in `assets/app.js`. The mock test loads `app.js` with
  `window.GK_DIAGRAMS_ONLY=1` and reuses them through `window.GKV`.
- Mock questions: `window.QDATA` in `mock-test/questions.js`, rows of
  `[id, topic, answer, statement, explanation, new?]`. Ids are stable; visitors' saved progress refers to them.

## Rules that have bitten before

- **Run the build tool before testing in a browser.** Pages reference assets by `?v=` stamp, and the browser and
  the service worker both cache by it. Without a rebuild you will be looking at the old script.
- **Class names collide.** `assets/style.css` loads on both page kinds. Check a new class name is unused in
  `style.css`, `mock.css` and both scripts first (`.ck`, `.num`, `.intro`, `.stack`, `.meta` all clashed once).
- **`app.js` is not one closure.** The main IIFE ends before the language-menu IIFE at the bottom of the file.
  Code added at the very end cannot see helpers from the main part; use `window.GKV`.
- **Inline scripts are hash-locked by the CSP.** Editing one needs a rebuild; adding an inline event handler
  (`onclick=`, `onload=`) will be blocked.
- **Never change a question's id, answer or row order**, and keep every number identical across languages.
- **Write helper scripts to files**, not shell heredocs with backslashes, and write files as UTF-8 with LF.
- **Commit with a message file** (`git commit -F file`); quoting multi-line messages in PowerShell fails.
- `_og/`, `.claude/` and `.playwright-mcp/` are git-ignored scratch folders. Nothing in them is needed.

## Testing a change

Check in a real browser, not only by reading code: English plus at least Japanese and Arabic (right-to-left),
desktop and phone width, light and dark. For the mock test, start a test, answer, reload mid-test (it should
resume), and finish to the results screen. After pushing, confirm on the live site.

## Working with the owner

- Plain language, short answers, say what was and wasn't verified.
- They are mindful of usage: translate a few languages at a time rather than spawning many agents at once.
- The mock test is always 50 random questions with instant feedback and a 30-minute timer that warns but does not
  stop the test. Do not add other modes or question counts.
- Ask before downloading files into the repo (for example font files) or doing anything in Google Search Console
  beyond what was requested.

## Open items (16 December 2026)

- Google had not indexed the site. Sitemap submitted; indexing requested for the two English pages. The sitemap
  showed "Couldn't fetch" in Search Console although it is served correctly.
- All 20 translations are AI-made and unreviewed by native speakers.
- Still loads typefaces from Google Fonts; self-hosting them would remove the only third-party request.
