# Gaimen Kirikae Rulebook

**A free study guide and mock test for Japan's foreign driving licence conversion (外免切替, *gaimen kirikae*) knowledge test, in 21 languages.**

![Gaimen Kirikae Rulebook](og-image.png)

| | Link |
|---|---|
| 📖 **Rulebook** | https://a1sh-4.github.io/gaimen-kirikae-rulebook/ |
| ✅ **Mock test** | https://a1sh-4.github.io/gaimen-kirikae-rulebook/mock-test/ |

Free to use, no sign-up, no ads, no analytics.

---

## What's inside

### Rulebook
Every Japanese traffic rule the 50-question true/false knowledge test draws on, in 22 topic sections.

- **Exceptions** (amber) and **exam traps** (red) marked on every rule they apply to
- **A visual start**: the test at a glance, where it fits in the licence conversion, how to study with the guide, and an icon grid of all 22 topics
- **32 diagrams**, many of them animated: signals, police hand signals, signs, road markings, lanes, speed limits, passing bicycles, hazard scenes, turning paths, right of way, roundabouts, railway crossings, expressways and more
- **Numbers cheat sheet**: every distance, speed, age, fine and point value in one place
- **Study tools**: search with highlighting, filters for exceptions or exam traps only, a "Studied" tick for each section, a "continue where you left off" card, and a link to copy for any section
- **Up to date** with the October 2025 test format and the 2026 rule changes (the 30 km/h limit on roads without a center line, and passing bicycles)

### Mock test
- **A visual start**: a picture of a question, four illustrated steps and an icon grid of the 15 topics
- **50 random questions** every time, drawn from a bank of **333**
- **30-minute timer** that starts when you press Start. After 30 minutes it shows *Time limit exceeded*, but you can still finish.
- **Instant feedback**: after each answer you see whether you were right, a short explanation, and a link to the rule
- Pass mark **45 / 50 (90%)**, as in the real test
- Your score history and weakest topic are saved in your browser
- A test in progress survives a page reload

### Everywhere
- Light, dark and automatic themes, plus text-size buttons
- Works on phones; right-to-left layout for Arabic, Persian and Urdu
- Respects *reduce motion* settings, and prints cleanly
- Works offline after the first visit, in the language you opened
- Share buttons, a skip-to-content link for keyboard users, and it can be added to a phone's home screen

## Languages

The test is offered in these languages, and so is this site:

English · 日本語 · 中文（简体） · 한국어 · Tiếng Việt · Bahasa Indonesia · नेपाली · Tagalog · ไทย · မြန်မာ · ខ្មែរ · Монгол · සිංහල · हिन्दी · اردو · فارسی · العربية · Español · Português · Русский · Українська

English is the source. The other languages were translated with AI and checked automatically (see below), but they have **not been reviewed by native speakers**. If you speak one of them, corrections are very welcome.

## Disclaimer

This is an **unofficial** study aid. It is not made by, or connected to, the National Police Agency, any prefectural police or any driving licence centre. The official question pool is not published, so no guide can promise a pass. Rules change, so check official sources and your licence centre before your test.

## Found a mistake?

Please [open an issue](https://github.com/A1sh-4/gaimen-kirikae-rulebook/issues) and say:
- which page and language (rulebook or mock test, and the section or question)
- what it says now, and what it should say (with a source, if you have one)

---

## For maintainers

Plain static HTML, CSS and JavaScript. There's no framework and no build step to run the site; GitHub Pages serves the files as they are.

### Layout

| Path | What it is |
|---|---|
| `index.html` | English rulebook (the source for every translation) |
| `<lang>/index.html`, `<lang>/i18n.js` | Translated rulebook, and that language's interface and diagram text |
| `mock-test/index.html`, `mock-test/questions.js` | English mock test and the question bank |
| `<lang>/mock-test/` | Translated mock test |
| `assets/style.css`, `assets/app.js` | Shared design, diagrams and rulebook study tools |
| `assets/mock.css`, `assets/mock.js` | Mock test engine |
| `tools/` | Translation guide, checks, the build script and the small generators listed below |
| `sitemap.xml`, `robots.txt`, `og-image.png`, `favicon.svg` | Search and sharing |
| `manifest.webmanifest`, `icon-*.png` | Home-screen install: app name, colours and icons |
| `sw.js` | Offline support. Pages load from the network first and fall back to a saved copy, so online visitors always get the newest version |
| `AGENTS.md` | Working notes for continuing this project with an AI coding agent |
| `404.html` | "Page not found" page with links back to the rulebook and mock test |

### Updating content

1. Edit the English page: `index.html` for rules, `mock-test/questions.js` for questions.
   - Keep each question's `id`, answer and order. Visitors' saved progress refers to the ids.
2. Apply the same change to every language; `tools/TRANSLATING.md` explains how.
3. If you add text in `assets/app.js` or `assets/mock.js`, wrap it in `tr("...")` and add the string to `tools/i18n-keys.json` or `tools/i18n-keys-mock.json`, and to each `<lang>/i18n.js`.
4. Run the checks:
   ```
   python tools/check_translation.py <lang>   # rulebook structure, ids, links, untranslated text
   python tools/check_mock.py <lang>          # same answers, ids and numbers as the English questions
   python tools/check_scripts.py              # no text from another language mixed in
   ```
5. Run `python tools/build_langs.py`. It refreshes the language menus, the hreflang tags, the Rulebook / Mock test links, the sitemap and the asset version stamps, so visitors get the update straight away.
6. Commit and push. GitHub Pages publishes within a minute or two.

A translated mock test goes live only when its language code is listed in `tools/mock-ready.json`.

Each page carries a Content-Security-Policy tag that `tools/build_langs.py` writes. Inline scripts are allowed only by their hash, so run the build tool after changing one. The policy allows scripts from this site only, plus Google Fonts for the typefaces.

To preview locally, run `python -m http.server 8765` in the repo folder and open http://localhost:8765/.

### Other jobs

| Job | How |
|---|---|
| Add or change a diagram | Diagrams are the `V.<name>` functions in `assets/app.js`. Put every label through `tr("...")`, add the new strings to `tools/i18n-keys.json` and to each `<lang>/i18n.js`, and add the diagram to the placement list near "Place the extra figures" in the same file. Then run the build tool. |
| Choose the diagram a mock question shows | Edit the map in `tools/question_diagrams.py`, run it, then run the build tool. |
| Change the "Last updated" date | It is written by hand in every page: the `<time datetime="...">` tags (twice per page, in each language's own wording) and `dateModified` in the JSON-LD. Change all 42 pages together. |
| Redraw the home-screen icons | `python tools/make_icons.py` (needs Pillow). |
| Remake the share image | Open `tools/og-image.html` in a 1200 x 630 window, take a screenshot and save it as `og-image.png`. |
| Add a language | Follow `tools/TRANSLATING.md`, add the language to `tools/langs.json`, and list its code in `tools/mock-ready.json` once its mock test passes the checks. |

### Things to know

- **Offline copies.** `sw.js` serves pages from the network first, so a push reaches online visitors at once. Assets are cached by their `?v=` stamp, which is why the build tool must run after any change to a file in `assets/`.
- **Shared scripts.** The mock test loads `assets/app.js` in a diagrams-only mode (`window.GK_DIAGRAMS_ONLY`) to reuse the drawings, icons and share button. Code placed after that check in `app.js` runs on the rulebook only.
- **Class names.** `assets/style.css` is loaded on both kinds of page, so a new class name must not already be in use there or in `assets/mock.css`.
- **Search Console.** The site is verified with the `google-site-verification` tag in the root `index.html`. Do not remove it.

### Open items (as of 16 December 2026)

- Google had not yet indexed the site. The sitemap is submitted and indexing was requested for the two English pages; check Search Console.
- The 20 translations are AI-made and have not been reviewed by native speakers.
