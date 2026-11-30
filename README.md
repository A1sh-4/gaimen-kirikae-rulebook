# Gaimen Kirikae Rulebook

A free English study guide for Japan's foreign driving licence conversion (外免切替, *gaimen kirikae*) knowledge test.

**Read it here:** https://a1sh-4.github.io/gaimen-kirikae-rulebook/

**Mock test:** https://a1sh-4.github.io/gaimen-kirikae-rulebook/mock-test/ (50 random true/false questions, 30-minute timer, the answer and rule explained after each question)

It covers every Japanese traffic rule the 50-question true/false knowledge test draws on, sorted by topic, with exceptions and common exam traps marked, plus diagrams and a numbers cheat sheet. It has search, light and dark mode, and a "Studied" tracker saved in your browser.

This is an unofficial guide, not connected to the National Police Agency or any licence centre. Always check official sources before your test.

## Found a mistake?

Please [open an issue](https://github.com/A1sh-4/gaimen-kirikae-rulebook/issues) with the section and what should change.

## How it is built

Static pages with no build step, hosted on GitHub Pages:

- `index.html` and `<lang>/index.html`: the rulebook (21 languages)
- `mock-test/` and `<lang>/mock-test/`: the mock test; questions are in `questions.js`
- `assets/`: shared styles and scripts
- `tools/`: translation guide, checks, and `build_langs.py` (run after any change to sync language links, the sitemap and asset versions)
