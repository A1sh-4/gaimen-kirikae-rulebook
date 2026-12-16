"""Which rulebook diagram the mock test shows with each answer.

Edit the map below, then run from the repo root:

    python tools/question_diagrams.py
    python tools/build_langs.py

The first command rewrites the QVIZ block in assets/mock.js; the second refreshes the version stamps.

Each entry is  question number: "diagram".  The question id is "<topic>-<number>" (see mock-test/questions.js),
and the diagram names are the V.<name> functions in assets/app.js.
  "railx"          the whole figure
  "railx#1"        one panel of it (counting from 0)
  "slowstop#2+3"   several panels
  "signs#2.0+2.1"  single signs: group.item (counting from 0)
Questions that are not listed show no diagram.
"""
import json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
M = {
 "signals": {1:"signals#1", 2:"signals#2", 3:"signals#2", 4:"signals#6", 5:"signals#5", 6:"signals#4", 7:"signals#3",
              8:"signs#6.6", 9:"police#0", 10:"police#0", 11:"police#1", 12:"police#1", 13:"police", 14:"signals#3",
              15:"handsig#0", 16:"handsig#1", 17:"handsig#2", 18:"handsig#3", 21:"signals#1", 23:"signals#2"},
 "signs": {1:"signs#0.0", 2:"signs#0.0", 3:"signs#0.1", 4:"slowstop#0", 5:"markings#1", 6:"markings#0",
            7:"markings#3", 8:"markings#7", 9:"markings#7", 11:"signs#2.0+2.1", 12:"signs#2.0",
            13:"signs#5.0+5.2+5.4", 14:"signs#3.1", 15:"signs#6.1+6.2", 16:"markings#5", 17:"markings#5",
            18:"markings#6", 19:"markings#6", 20:"signs#3.5", 22:"signs#1.2", 23:"ovsigns#0", 24:"ovsigns#0",
            25:"ovsigns#1", 26:"ovsigns#1", 27:"markings#1", 28:"signs#0.3", 29:"signs#0.3", 32:"signs#1.3+1.4",
            33:"signs#0.1+0.0", 34:"signs#1.0", 35:"signs#3.5", 36:"signs#0.2", 37:"signs#0.2", 38:"signs#6.4+6.5",
            39:"signs#6.0+6.1+6.3", 41:"signs#1.5", 42:"signs#3.1+6.3", 43:"signs#3.0+3.1", 44:"signs#3.2"},
 "row": {1:"priority#0", 2:"priority#0", 3:"priority#1", 4:"priority#1", 5:"priority#2", 6:"priority#2",
          7:"slowstop#0", 8:"turns#0", 9:"turns#1", 10:"turns#2", 14:"turns#0", 15:"roundabout", 16:"roundabout",
          18:"priority#1", 22:"turns#1", 23:"roundabout", 24:"roundabout", 25:"roundabout", 26:"priority#1",
          27:"turns#1"},
 "peds": {1:"crosswalk#0", 2:"crosswalk#0", 3:"crosswalk#0", 4:"crosswalk#1", 5:"overtake", 6:"slowstop#0",
           7:"slowstop#0", 13:"bikepass", 14:"bikepass", 16:"slowstop#0"},
 "speed": {1:"limits", 2:"limits", 3:"limits", 4:"limits", 5:"limits", 6:"limits", 7:"signs#1.3", 8:"stopping",
            9:"stopping", 10:"stopping", 11:"stopping", 12:"slowstop#0", 13:"slowstop#0", 14:"slowstop#0",
            15:"stopping", 17:"stopping", 19:"limits", 20:"signs#1.3", 21:"signs#1.3", 22:"signs#1.3"},
 "pass": {1:"overtake", 2:"overtake", 3:"doubleov", 4:"overtake", 5:"overtake", 6:"overtake", 7:"overtake",
           9:"overtake", 11:"lanes#1", 12:"lanes#0", 15:"overtake", 18:"overtake", 19:"doubleov", 20:"doubleov",
           21:"overtake", 22:"overtake", 24:"markings#1"},
 "park": {1:"slowstop#2+3", 2:"slowstop#2+3", 3:"slowstop#2+3", 4:"distances", 5:"distances", 6:"distances",
           7:"distances", 10:"distances", 11:"distances", 12:"distances", 13:"distances", 14:"distances",
           15:"parkstrip", 16:"parkstrip", 17:"distances", 20:"parkstrip", 21:"distances", 22:"distances"},
 "rail": {1:"railx", 2:"railx", 4:"railx#2", 8:"railx#1", 11:"railx#0"},
 "expwy": {2:"breakdown", 3:"breakdown", 4:"expressway", 5:"expressway", 8:"lanes#1", 9:"breakdown",
            13:"expressway"},
 "law": {1:"alcohol", 2:"alcohol", 20:"alcohol"},
 "car": {1:"mark", 2:"mark", 3:"mark", 6:"evap", 19:"blindspot"},
 "emerg": {1:"emergency", 2:"emergency", 3:"emergency", 4:"accident", 5:"accident", 14:"accident"},
 "hazard": {1:"hazards#0", 3:"hazards#1", 4:"hazards#2", 6:"turns#3", 10:"turns#0", 16:"slowstop#0"},
}

s = (ROOT / "mock-test/questions.js").read_text(encoding="utf-8")
ids = {r[0] for r in json.loads(s[s.index("{"):s.rindex("}") + 1])["q"]}
groups = {}
for t, m in M.items():
    for n, spec in m.items():
        qid = f"{t}-{n}"
        if qid not in ids:
            raise SystemExit(f"{qid}: no such question in mock-test/questions.js")
        groups.setdefault(spec, []).append(qid)
js = ("/* Question id -> rulebook diagram shown with the answer. */\n"
      "const QVIZ=Object.fromEntries(Object.entries(" + json.dumps({k: " ".join(v) for k, v in groups.items()}, separators=(",", ":"))
      + ").flatMap(([k,v])=>v.split(\" \").map(id=>[id,k])));\n")

p = ROOT / "assets/mock.js"
src = p.read_text(encoding="utf-8")
new, n = re.subn(r"/\* Question id -> rulebook diagram shown with the answer\. \*/\nconst QVIZ=.*?\n", lambda _: js, src, count=1, flags=re.S)
if n != 1:
    raise SystemExit("assets/mock.js: QVIZ block not found")
p.write_text(new, encoding="utf-8", newline="\n")
print(sum(len(v) for v in groups.values()), "questions mapped;", "assets/mock.js updated" if new != src else "assets/mock.js already up to date")
