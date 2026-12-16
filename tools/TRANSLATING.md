# Translating the rulebook

Each language lives in its own folder: `<code>/index.html` plus `<code>/i18n.js`.
Codes, native names and text direction are in `tools/langs.json`. English is the root `index.html` and is the source of truth.

## 1. Make the page

Copy `index.html` to `<code>/index.html`, then change only what is listed here.

### Head
- `<html lang="en">` → `<html lang="<hreflang>" dir="<dir>" data-lang-label="<the word 'Language' in this language>">`.
- Paths: `assets/style.css` → `../assets/style.css`, `assets/app.js` → `../assets/app.js`, `favicon.svg` → `../favicon.svg`, `manifest.webmanifest` → `../manifest.webmanifest`, `icon-180.png` → `../icon-180.png`.
- Add `<script src="i18n.js"></script>` on the line just before `<script src="../assets/app.js"></script>`.
- `canonical` and `og:url`: `https://a1sh-4.github.io/gaimen-kirikae-rulebook/<code>/`.
- Translate `<title>`, `meta description`, `og:title`, `og:description`, `twitter:title`, `twitter:description`. Set `og:locale` to the right locale (e.g. `ja_JP`). Keep `og:image` pointing at the root `og-image.png`.
- In the JSON-LD, change every URL to the language URL, set `inLanguage`, and translate `headline`, `description`, `teaches` and `keywords`. Keep `外免切替` and `gaimen kirikae` in the keywords as well as local-language search terms. The JSON must still parse.
- Leave the `<!-- alternates -->`, `<!-- langmenu -->`, `<!-- sitenav -->` and `<!-- csp -->` marker blocks exactly as they are. `tools/build_langs.py` rewrites them.
- Leave the small inline `<script>` in the head (theme and font loading) exactly as it is. The security policy allows it by its hash.

### Body
- Translate every piece of text a reader sees, plus these attributes: `aria-label`, `title`, `placeholder`, and `data-short` (it labels the contents list).
- Add this line right after the `<p class="updated">…</p>` line in the header, translated:
  `<p class="mt-note">This page was translated from English with AI. If something looks wrong, check the <a href="../">English version</a> or <a href="https://github.com/A1sh-4/gaimen-kirikae-rulebook/issues">report it</a>.</p>`
- Keep the dates (`<time datetime>` values stay as they are; translate the visible date).
- Keep the closing Japanese line `合格をお祈りしています。安全運転で！` as it is (with `lang="ja"`) in every language. Translate the English good-luck lines above it.

### Never change
- Tags, nesting, `id`, `class`, `href="#..."`, `data-viz`, `<time datetime>`, or the order of items. Every list item, table row, callout and section must still be there, in the same order. The script counts them.
- Japanese sign and plate text in 「」 (for example 「追越し禁止」, 「止まれ」): keep the Japanese, and add a translation in brackets after it if helpful.
- Numbers, units, yen amounts, points and dates: keep them exact. Convert only the number format if the language really needs it.

## 2. Make `i18n.js`

```js
window.I18N = {
  "English text": "translation",
  ...
};
```

Translate every key in `tools/i18n-keys.json`. These are the diagram labels, the welcome figures, the topic grid and the script messages. If you add a diagram to `assets/app.js`, add its new `tr()` strings to that file and to every language's `i18n.js`.
- Keep `{n}`, `{d}`, `{rules}`, `{ex}`, `{figs}` and `<b>…</b>` exactly as they are.
- If the language has no singular/plural difference, give both forms the same translation.
- Short labels drawn on diagrams (all-caps words, `bike`, `curb`, `sidewalk` and so on) must stay short.
- Use the same words as the page for terms that appear in both, such as *Studied*, *Exam traps*, *Mock test*, *True* and *False*.
- Some labels sit right after a number that is drawn separately (`50` + "true/false questions", `45` + "correct to pass (90%)", `30` + "minutes", `21` + "languages"). Translate them so they read correctly after that number.

## 3. Terminology

Use the terms of the official Japanese "Rules of the Road" (交通の教則) and the wording used in the licence-conversion test in that language. Keep the key contrasts clear, because the test relies on them:
drive slowly vs stop, stopping vs parking, overtaking vs passing, may vs must, uphill vs downhill, left vs right.
For Japanese, use the legal terms: 徐行, 一時停止, 停車, 駐車, 追越し, 追抜き, 優先道路, 路側帯, 安全地帯, 進路変更, 横断歩道, 踏切, 環状交差点, 原動機付自転車, 軽車両, 特定小型原動機付自転車, and so on.

## 4. Check

```
node --check <code>/i18n.js
python tools/check_translation.py <code>
python tools/check_scripts.py <code>
python tools/build_langs.py
```

`check_scripts.py` catches text from another language that slipped into the page.

## 5. When several people or agents translate at once

- Keep temporary files in a private folder (for example `scratch/<code>/`). A shared folder lets one translator's helper script overwrite another's.
- Run `tools/build_langs.py` only once, after everyone has finished: it rewrites every published page.

## 6. The mock test

Each language also gets `<code>/mock-test/index.html` and `<code>/mock-test/questions.js`.

- Page: copy `mock-test/index.html`. Change `lang`/`dir`/`data-lang-label` on `<html>`, the canonical and `og:url` (`.../<code>/mock-test/`), and `og:locale`. Translate the title, the meta and social descriptions, the JSON-LD text (set `inLanguage`), and every visible text and `aria-label`. Add the `mt-note` line after `<p class="updated">`, with its English link pointing to `../../mock-test/`. Paths gain one more `../` (`../../assets/...`, `../../favicon.svg`, `../../manifest.webmanifest`, `../../icon-180.png`). Add `<script src="../i18n.js"></script>` just before `<script src="questions.js"></script>`. Leave the marker blocks alone. Keep the `<script>window.GK_DIAGRAMS_ONLY=1</script>` line and the `app.js` script that follow `questions.js`: they give the mock test its diagrams and icons.
- Questions: copy `mock-test/questions.js`. Translate the `topics` values, then the statement (4th item) and explanation (5th item) of every row. Never change the id, topic key, answer or "new" flag, and never reorder rows. A question must stay exactly as true or as false as the English: keep every number, every exception and every absolute word ("always", "never", "only").
- Interface text: add every key in `tools/i18n-keys-mock.json` to `<code>/i18n.js`.
- Check: `python tools/check_mock.py <code>`.
