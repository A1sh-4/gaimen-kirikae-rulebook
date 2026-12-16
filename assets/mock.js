/* Gaimen Kirikae mock test: exam mode, practice mode, saved progress.
   Questions come from window.QDATA (questions.js next to the page); interface text goes through tr(),
   using window.I18N from the language's i18n.js when present. */
(function(){
const DICT=window.I18N||{};
const tr=(s,o)=>{if(window.__i18nKeys)window.__i18nKeys.add(s);let r=(s in DICT)?DICT[s]:s;if(o)for(const k in o)r=r.split("{"+k+"}").join(o[k]);return r;};
const DATA=window.QDATA||{topics:{},q:[]};
const TOPICS=DATA.topics;
const QUESTIONS=DATA.q.map(([id,t,a,q,e,n])=>({id,t,a:!!a,q,e,n:!!n}));
const BY_ID=Object.fromEntries(QUESTIONS.map(q=>[q.id,q]));
const EXAM_N=50,PASS_N=45,EXAM_SECS=30*60;
const ANCHOR={signals:"signals",signs:"signs",row:"junctions",peds:"peds",speed:"speed",pass:"overtake",park:"parking",rail:"rail",expwy:"expwy",law:"law",car:"vehicle",emerg:"emergency",hazard:"hazards",duties:"duties",licence:"licence"};
const ruleLink=q=>`<a class="rl" href="../#${ANCHOR[q.t]||""}">${tr("Read the rule")} →</a>`;

/* Question id -> rulebook diagram shown with the answer. */
const QVIZ=Object.fromEntries(Object.entries({"signals#1":"signals-1 signals-21","signals#2":"signals-2 signals-3 signals-23","signals#6":"signals-4","signals#5":"signals-5","signals#4":"signals-6","signals#3":"signals-7 signals-14","signs#6.6":"signals-8","police#0":"signals-9 signals-10","police#1":"signals-11 signals-12","police":"signals-13","handsig#0":"signals-15","handsig#1":"signals-16","handsig#2":"signals-17","handsig#3":"signals-18","signs#0.0":"signs-1 signs-2","signs#0.1":"signs-3","slowstop#0":"signs-4 row-7 peds-6 peds-7 peds-16 speed-12 speed-13 speed-14 hazard-16","markings#1":"signs-5 signs-27 pass-24","markings#0":"signs-6","markings#3":"signs-7","markings#7":"signs-8 signs-9","signs#2.0+2.1":"signs-11","signs#2.0":"signs-12","signs#5.0+5.2+5.4":"signs-13","signs#3.1":"signs-14","signs#6.1+6.2":"signs-15","markings#5":"signs-16 signs-17","markings#6":"signs-18 signs-19","signs#3.5":"signs-20 signs-35","signs#1.2":"signs-22","ovsigns#0":"signs-23 signs-24","ovsigns#1":"signs-25 signs-26","signs#0.3":"signs-28 signs-29","signs#1.3+1.4":"signs-32","signs#0.1+0.0":"signs-33","signs#1.0":"signs-34","signs#0.2":"signs-36 signs-37","signs#6.4+6.5":"signs-38","signs#6.0+6.1+6.3":"signs-39","signs#1.5":"signs-41","signs#3.1+6.3":"signs-42","signs#3.0+3.1":"signs-43","signs#3.2":"signs-44","priority#0":"row-1 row-2","priority#1":"row-3 row-4 row-18 row-26","priority#2":"row-5 row-6","turns#0":"row-8 row-14 hazard-10","turns#1":"row-9 row-22 row-27","turns#2":"row-10","roundabout":"row-15 row-16 row-23 row-24 row-25","crosswalk#0":"peds-1 peds-2 peds-3","crosswalk#1":"peds-4","overtake":"peds-5 pass-1 pass-2 pass-4 pass-5 pass-6 pass-7 pass-9 pass-15 pass-18 pass-21 pass-22","bikepass":"peds-13 peds-14","limits":"speed-1 speed-4 speed-5 speed-6 speed-19 speed-2 speed-3","signs#1.3":"speed-7 speed-20 speed-21 speed-22","stopping":"speed-8 speed-9 speed-10 speed-11 speed-15 speed-17","doubleov":"pass-3 pass-19 pass-20","lanes#1":"pass-11 expwy-8","lanes#0":"pass-12","slowstop#2+3":"park-1 park-2 park-3","distances":"park-4 park-5 park-6 park-7 park-10 park-11 park-12 park-13 park-14 park-17 park-21 park-22","parkstrip":"park-15 park-16 park-20","railx":"rail-1 rail-2","railx#2":"rail-4","railx#1":"rail-8","railx#0":"rail-11","breakdown":"expwy-2 expwy-3 expwy-9","expressway":"expwy-4 expwy-5 expwy-13","mark":"car-1 car-2 car-3","evap":"car-6","blindspot":"car-19","emergency":"emerg-1 emerg-2 emerg-3","accident":"emerg-4 emerg-5 emerg-14","turns#3":"hazard-6","hazards#0":"hazard-1","hazards#1":"hazard-3","hazards#2":"hazard-4","alcohol":"law-1 law-2 law-20"}).flatMap(([k,v])=>v.split(" ").map(id=>[id,k])));
/* Draw a question's diagram: a whole rulebook figure, some of its panels ("turns#0+3") or some signs ("signs#1.3+1.4"). */
function vizHTML(id){
  const spec=QVIZ[id],G=window.GKV;if(!spec||!G)return "";
  const [name,sel]=spec.split("#"),f=G.V[name];if(!f)return "";
  let html=f();
  if(sel){const tmp=document.createElement("div");tmp.innerHTML=html;
    if(name==="signs"){const groups=tmp.querySelectorAll(".sgrp");
      html=`<div class="signs">${sel.split("+").map(k=>{const[g,i]=k.split(".").map(Number),el=groups[g]&&groups[g].querySelectorAll(".sign")[i];return el?el.outerHTML:"";}).join("")}</div>`;}
    else{const ps=tmp.querySelectorAll(".panel"),pick=sel.split("+").map(Number).map(i=>ps[i]).filter(Boolean);
      html=`<div class="panels${pick.length===1?" one":""}">${pick.map(el=>el.outerHTML).join("")}</div>`;}}
  return `<figure class="viz qviz">${html}</figure>`;
}
const fitViz=()=>{if(!window.GKV)return;document.querySelectorAll(".qviz").forEach(el=>{window.GKV.fit(el);
  /* wide drawings scroll sideways on phones: start in the middle, where the action is */
  el.querySelectorAll(".wide").forEach(w=>{const d=(w.scrollWidth-w.clientWidth)/2;if(d>0)w.scrollLeft=document.dir==="rtl"?-d:d;});});};

/* ---------- storage (this browser only; shared by every language) ---------- */
const KEY="gaimen-quiz-v1";
let store={stats:{},mistakes:[],history:[]};
try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(s&&typeof s==="object")store=Object.assign(store,s);}catch(e){}
store.mistakes=(store.mistakes||[]).filter(id=>BY_ID[id]);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(store));}catch(e){}};
function record(id,ok){const s=store.stats[id]||(store.stats[id]={seen:0,right:0});s.seen++;if(ok)s.right++;
  const i=store.mistakes.indexOf(id);if(!ok&&i<0)store.mistakes.push(id);if(ok&&i>=0)store.mistakes.splice(i,1);}

/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c]));
const shuffle=arr=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const fmt=secs=>{secs=Math.max(0,Math.round(secs));return String(Math.floor(secs/60)).padStart(2,"0")+":"+String(secs%60).padStart(2,"0");};
const glyph=v=>v?'<svg class="glyph" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="10.5" fill="none" stroke="currentColor" stroke-width="3.2"/></svg>'
               :'<svg class="glyph" viewBox="0 0 30 30" aria-hidden="true"><path d="M6 6l18 18M24 6L6 24" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>';
const tf=v=>v?tr("True"):tr("False");
const plural=(n,one,many)=>tr(n===1?one:many,{n});
const topicName=t=>TOPICS[t]||t;
const lang=document.documentElement.lang||"en";

function buildExam(){
  const groups={};QUESTIONS.forEach(q=>(groups[q.t]=groups[q.t]||[]).push(q));
  const quotas=Object.keys(groups).map(t=>{const exact=EXAM_N*groups[t].length/QUESTIONS.length;return{t,exact,n:Math.floor(exact)};});
  const rem=EXAM_N-quotas.reduce((s,x)=>s+x.n,0);
  shuffle(quotas).sort((a,b)=>(b.exact-b.n)-(a.exact-a.n)).slice(0,rem).forEach(x=>x.n++);
  const picked=[];quotas.forEach(x=>picked.push(...shuffle(groups[x.t]).slice(0,x.n)));
  return shuffle(picked).map(q=>q.id);
}

/* ---------- state ---------- */
let state={view:"home"};
let tick=null;
const band=$("#band"),bar=$("#testbar"),app=$("#app"),foot=$("footer.foot");
function go(view){state.view=view;render();window.scrollTo(0,0);}
const setChrome=testing=>{band.hidden=testing;if(foot)foot.hidden=testing;if(!testing)bar.innerHTML="";document.documentElement.classList.toggle("testing",testing);};
/* Warn before leaving an exam in progress */
addEventListener("beforeunload",e=>{if(state.view==="exam"&&state.exam&&!state.exam.done){e.preventDefault();e.returnValue="";}});

/* ---------- pictures for the home screen (icons and steps come from the rulebook script) ---------- */
const G=window.GKV||null;
const TOPIC_ICON={signals:"light",signs:"sign",row:"cross",peds:"walk",speed:"gauge",pass:"pass",park:"park",rail:"rail",expwy:"road",law:"glass",car:"wheel",emerg:"aid",hazard:"warn",duties:"shield",licence:"card"};
/* A schematic question card: statement, True / False, and the green "correct" panel. No words, so nothing to translate. */
const HERO=`<svg class="hero-pic" viewBox="0 0 260 172" aria-hidden="true"><rect x="1" y="1" width="258" height="170" rx="14" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/>
  <rect x="16" y="16" width="54" height="12" rx="6" fill="var(--accent)" opacity=".25"/><rect x="186" y="12" width="58" height="20" rx="10" fill="var(--accent-soft)"/><circle cx="198" cy="22" r="5" fill="none" stroke="var(--accent)" stroke-width="2"/><path d="M198 19v3l2 1.5" fill="none" stroke="var(--accent)" stroke-width="1.6" stroke-linecap="round"/><rect x="208" y="19" width="28" height="6" rx="3" fill="var(--accent)" opacity=".6"/>
  <rect x="16" y="42" width="228" height="9" rx="4.5" fill="var(--ink)" opacity=".75"/><rect x="16" y="58" width="150" height="9" rx="4.5" fill="var(--ink)" opacity=".75"/>
  <rect x="16" y="80" width="108" height="34" rx="9" fill="var(--go-soft)" stroke="var(--go)" stroke-width="2.5"/><circle cx="70" cy="97" r="8" fill="none" stroke="var(--go)" stroke-width="3"/>
  <rect x="136" y="80" width="108" height="34" rx="9" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/><path d="M183 90l14 14M197 90l-14 14" stroke="var(--stop)" stroke-width="3" stroke-linecap="round" opacity=".55"/>
  <rect x="16" y="124" width="228" height="34" rx="9" fill="var(--go-soft)"/><rect x="16" y="124" width="5" height="34" rx="2.5" fill="var(--go)"/><path d="M30 141l5 5 9-10" fill="none" stroke="var(--go)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><rect x="54" y="133" width="120" height="6" rx="3" fill="var(--go)" opacity=".7"/><rect x="54" y="144" width="170" height="6" rx="3" fill="var(--muted)" opacity=".5"/></svg>`;
const howSteps=()=>G?G.stepper([["play","Press Start","The 30-minute timer starts"],["tf","Answer True or False","50 random questions"],["bulb","See the answer","With the rule explained"],["ring","Get your score","45 or more is a pass"]],1):"";
const topicGrid=()=>G?`<div class="covers"><p class="vsub">${tr("What the test covers")}</p><div class="tgrid">${Object.keys(TOPICS).map(k=>`<span class="tg">${G.ico(G.IC[TOPIC_ICON[k]]||G.IC.book)}<span>${esc(topicName(k))}</span></span>`).join("")}</div></div>`:"";
/* icons on the four header tiles (the text is already in the page) */
if(G)document.querySelectorAll(".specs .spec").forEach((el,i)=>{const n=["sheet","ring","clock","book"][i];if(n&&!el.querySelector(".ico"))el.insertAdjacentHTML("afterbegin",G.ico(G.IC[n]));});

/* ---------- home ---------- */
function topicAccuracy(){const agg={};for(const[id,s]of Object.entries(store.stats)){const q=BY_ID[id];if(!q)continue;const a=agg[q.t]||(agg[q.t]={seen:0,right:0});a.seen+=s.seen;a.right+=s.right;}return agg;}
function renderHome(){
  setChrome(false);
  const agg=topicAccuracy(),hist=store.history||[],best=hist.length?Math.max(...hist.map(h=>h.s)):null,passes=hist.filter(h=>h.p).length;
  const weakest=Object.keys(TOPICS).filter(k=>agg[k]&&agg[k].seen>=3).sort((a,b)=>agg[a].right/agg[a].seen-agg[b].right/agg[b].seen)[0];
  const bars=Object.keys(TOPICS).filter(k=>agg[k]).map(k=>{const p=Math.round(100*agg[k].right/agg[k].seen),cls=p>=90?"hi":p>=75?"mid":"low";
    return `<div class="mbar"><span class="lbl">${esc(topicName(k))}</span><span class="track"><span class="fill ${cls}" style="width:${p}%"></span></span><span class="num">${p}%</span></div>`;}).join("");
  const histList=hist.slice(-6).reverse().map(h=>`<li><span>${esc(new Date(h.d).toLocaleDateString(lang,{month:"short",day:"numeric"}))} · <span class="num">${fmt(h.t)}</span></span><span><b class="num">${h.s}/50</b> <span class="pill ${h.p?"pass":"fail"}">${h.p?tr("PASS"):tr("FAIL")}</span></span></li>`).join("");
  app.innerHTML=`
  <div class="mstack">
    <section class="card mode mode-exam start-test">
      <div class="start-hero"><div class="start-hero-txt"><h2>${tr("Mock test: 50 random questions")}</h2>
        <div class="row"><button type="button" class="btn pri big" id="start-exam">${tr("Start the test")} →</button>${G?`<button type="button" class="btn share-btn" data-share>${G.SHARE_ICON}<span>${tr("Share this test")}</span></button>`:""}</div></div>${HERO}</div>
      ${G?`<p class="vsub">${tr("How the test works")}</p>${howSteps()}`:`<ul class="how">
        <li>${tr("Every test is 50 new random questions from all topics.")}</li>
        <li>${tr("The 30-minute timer starts as soon as you press Start.")}</li>
        <li>${tr("Answer True or False. You see straight away if you were right, with a short explanation of the rule.")}</li>
        <li>${tr("You pass with 45 or more correct (90%), just like the real test.")}</li>
      </ul>`}
      ${topicGrid()}
    </section>
    <section class="card">
      <p class="eyebrow">${tr("Your progress (saved in this browser)")}</p>
      ${hist.length?`
        <div class="kpis">
          <div class="kpi"><b class="num">${hist.length}</b><span>${tr("mock exams taken")}</span></div>
          <div class="kpi"><b class="num">${best===null?"–":best+"/50"}</b><span>${tr("best score")}</span></div>
          <div class="kpi"><b class="num">${passes}</b><span>${tr("passes")}</span></div>
        </div>
        ${weakest?`<p class="tip">${tr("Your weakest topic is {topic}.",{topic:`<b>${esc(topicName(weakest))}</b>`})} <a href="../#${ANCHOR[weakest]}">${tr("Read the rule")} →</a></p>`:""}
        ${histList?`<h3 class="h3">${tr("Recent mock exams")}</h3><ul class="hist">${histList}</ul>`:""}
        ${bars?`<h3 class="h3">${tr("Accuracy by topic")}</h3><div class="mbars">${bars}</div>`:""}
        <div class="row" style="margin-top:14px"><button type="button" class="btn ghost" id="reset">${tr("Clear my progress")}</button></div>
      `:`<div class="empty">${tr("No tests yet. After your first test, your scores and accuracy by topic will show up here.")}</div>`}
    </section>
  </div>`;
  $("#start-exam").onclick=startExam;
  const r=$("#reset");if(r)r.onclick=()=>confirmBox(tr("Clear your progress?"),tr("This removes your test history and topic accuracy from this browser."),tr("Clear progress"),()=>{store={stats:{},mistakes:[],history:[]};save();render();});
}

/* ---------- dialog ---------- */
function confirmBox(title,body,okLabel,onOk,cancelLabel){
  const m=$("#modal"),back=document.activeElement;
  m.innerHTML=`<div class="scrim"><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dlg-t"><h3 id="dlg-t">${esc(title)}</h3><p>${esc(body)}</p><div class="row end"><button type="button" class="btn" id="dlg-no">${esc(cancelLabel||tr("Cancel"))}</button><button type="button" class="btn pri" id="dlg-ok">${esc(okLabel)}</button></div></div></div>`;
  const close=()=>{m.innerHTML="";if(back&&back.focus)back.focus();};
  $("#dlg-no").onclick=close;$("#dlg-ok").onclick=()=>{m.innerHTML="";onOk();};
  m.querySelector(".scrim").onclick=e=>{if(e.target.classList.contains("scrim"))close();};
  m.querySelector(".dialog").onkeydown=e=>{if(e.key==="Escape")close();};
  $("#dlg-ok").focus();
}

/* ---------- exam ---------- */
function startExam(){
  state.exam={ids:buildExam(),ans:{},flags:new Set(),idx:0,start:Date.now(),deadline:Date.now()+EXAM_SECS*1000,done:false};
  clearInterval(tick);tick=setInterval(updateTimer,1000);go("exam");
}
const remaining=()=>(state.exam.deadline-Date.now())/1000;
function updateTimer(){
  if(state.view!=="exam"||!state.exam||state.exam.done)return;
  const r=remaining(),el=$("#timer");
  if(el){el.textContent=timerText(r);el.classList.toggle("warn",r<=300&&r>0);el.classList.toggle("over",r<=0);}
  /* The real test stops at 30 minutes. Here we only tell the reader, so they can still finish and learn. */
  if(r<=0&&!state.exam.overShown){state.exam.overShown=true;toastMsg(tr("Time limit exceeded. In the real test you would be out of time, but you can keep going here."));}
}
/* Counts down to 0, then shows how far over the 30-minute limit you are. The test carries on. */
const timerText=r=>r>0?fmt(r):tr("Time limit exceeded")+" +"+fmt(-r);
function toastMsg(t){let el=$(".mtoast");if(!el){el=document.createElement("div");el.className="mtoast";el.setAttribute("role","status");document.body.appendChild(el);}
  el.textContent=t;el.classList.add("show");clearTimeout(el._h);el._h=setTimeout(()=>el.classList.remove("show"),4200);}
function examCounts(){const ex=state.exam;let r=0,w=0;Object.entries(ex.ans).forEach(([id,v])=>{v===BY_ID[id].a?r++:w++;});return{r,w,n:r+w};}
/* A test in progress is kept for this tab, so a reload or the phone closing the page doesn't lose it. */
const EKEY="gaimen-exam";
function saveExam(){const ex=state.exam;try{if(ex&&!ex.done)sessionStorage.setItem(EKEY,JSON.stringify({ids:ex.ids,ans:ex.ans,idx:ex.idx,start:ex.start,deadline:ex.deadline,overShown:!!ex.overShown}));else sessionStorage.removeItem(EKEY);}catch(e){}}
function restoreExam(){try{const d=JSON.parse(sessionStorage.getItem(EKEY)||"null");
  if(!d||!Array.isArray(d.ids)||d.ids.length!==EXAM_N||!d.ids.every(id=>BY_ID[id])||typeof d.deadline!=="number")return false;
  const ans={};Object.keys(d.ans||{}).forEach(id=>{if(BY_ID[id]&&typeof d.ans[id]==="boolean")ans[id]=d.ans[id];});
  state.exam={ids:d.ids,ans,flags:new Set(),idx:Math.min(EXAM_N-1,Math.max(0,d.idx|0)),start:+d.start||Date.now(),deadline:d.deadline,overShown:!!d.overShown,done:false};
  state.view="exam";clearInterval(tick);tick=setInterval(updateTimer,1000);return true;}catch(e){return false;}}
function renderExam(){
  saveExam();
  const ex=state.exam,id=ex.ids[ex.idx],q=BY_ID[id],my=ex.ans[id],picked=my!==undefined,ok=my===q.a,c=examCounts(),last=c.n===EXAM_N;
  setChrome(true);
  bar.innerHTML=`<div class="testbar"><div class="tb-in">
    <span class="where">${tr("Question {n}",{n:`<span class="num">${ex.idx+1}</span>`})}<span class="of">/50</span></span>
    <span class="mmeta score-live"><span class="ok-n"><b class="num">${c.r}</b> ${tr("correct")}</span> · <span class="ng-n"><b class="num">${c.w}</b> ${tr("wrong")}</span></span>
    <span class="grow"></span>
    <span class="timer num${remaining()<=0?" over":remaining()<=300?" warn":""}" id="timer" role="timer" aria-label="${tr("Time remaining")}">${timerText(remaining())}</span>
    <button type="button" class="btn tb" id="quit">${tr("Quit")}</button>
    <button type="button" class="btn tb pri" id="submit">${tr("Finish")}</button>
  </div><div class="tb-line"><i style="width:${c.n/EXAM_N*100}%"></i></div></div>`;
  const cells=ex.ids.map((cid,i)=>{const a=ex.ans[cid],st=a===undefined?"":a===BY_ID[cid].a?"right":"wrong";
    return `<button type="button" class="cell ${st} ${i===ex.idx?"cur":""}" data-jump="${i}" aria-label="${tr("Question {n}",{n:i+1})}${st?": "+(st==="right"?tr("Correct"):tr("Wrong")):""}">${i+1}</button>`;}).join("");
  const cls=v=>!picked?"":v===q.a?"right":v===my?"wrong":"";
  const nextLabel=last?tr("See my score"):tr("Next question");
  app.innerHTML=`<div class="exam-grid">
    <article class="qcard">
      <div class="qhead"><span class="qnum">${tr("Question {n}",{n:ex.idx+1})}</span><span class="tag tp">${esc(topicName(q.t))}</span>${q.n?`<span class="tag">${tr("New 2026")}</span>`:""}</div>
      <p class="qtext">${esc(q.q)}</p>
      <div class="answers">
        <button type="button" class="ans t ${cls(true)}" data-a="1" ${picked?"disabled":""}>${glyph(true)} ${tr("True")} <span class="kbd">1</span></button>
        <button type="button" class="ans f ${cls(false)}" data-a="0" ${picked?"disabled":""}>${glyph(false)} ${tr("False")} <span class="kbd">2</span></button>
      </div>
      <div aria-live="polite">${!picked?"":`<div class="feedback ${ok?"ok":"no"}">
        <span class="verdict">${ok?"✓ "+tr("Correct"):"✗ "+tr("Incorrect")}: ${tr("the answer is {a}",{a:tf(q.a)})}</span>
        <p class="why"><b>${tr("Why")}:</b> ${esc(q.e)}</p>
        <p>${ruleLink(q)}</p></div>${vizHTML(q.id)}`}</div>
      <div class="qnav">
        <button type="button" class="btn" id="prev" ${ex.idx===0?"disabled":""}>← ${tr("Previous")}</button>
        ${picked?`<button type="button" class="btn pri" id="next">${nextLabel} → <span class="kbd">Enter</span></button>`:`<button type="button" class="btn ghost" id="skip" ${ex.idx===EXAM_N-1?"disabled":""}>${tr("Skip for now")} →</button>`}
      </div>
    </article>
    <section class="card side">
      <p class="eyebrow">${tr("Answer sheet")}</p>
      <div class="marks">${cells}</div>
      <div class="legend"><span><i class="r"></i>${tr("Correct")}</span><span><i class="w"></i>${tr("Wrong")}</span><span><i></i>${tr("Not answered")}</span></div>
    </section>
  </div>`;
  document.querySelectorAll(".ans").forEach(b=>b.onclick=()=>answerExam(b.dataset.a==="1"));
  $("#prev").onclick=()=>moveExam(-1);
  const nx=$("#next");if(nx){nx.onclick=nextExam;nx.focus({preventScroll:true});}
  const sk=$("#skip");if(sk)sk.onclick=()=>moveExam(1);
  document.querySelectorAll("[data-jump]").forEach(b=>b.onclick=()=>{ex.idx=+b.dataset.jump;renderExam();});
  $("#submit").onclick=askSubmit;
  $("#quit").onclick=()=>confirmBox(tr("Quit this mock exam?"),tr("Your answers will not be scored or saved."),tr("Quit exam"),()=>{clearInterval(tick);state.exam=null;saveExam();go("home");});
  fitViz();
}
/* Answer once: lock it, show right/wrong and the rule straight away */
function answerExam(v){const ex=state.exam,id=ex.ids[ex.idx];if(ex.ans[id]!==undefined)return;ex.ans[id]=v;renderExam();}
function moveExam(d){const ex=state.exam;ex.idx=Math.min(EXAM_N-1,Math.max(0,ex.idx+d));renderExam();window.scrollTo(0,0);}
/* Go to the next unanswered question; when none are left, show the score */
function nextExam(){const ex=state.exam;if(examCounts().n===EXAM_N){submitExam(false);return;}
  for(let k=1;k<=EXAM_N;k++){const i=(ex.idx+k)%EXAM_N;if(ex.ans[ex.ids[i]]===undefined){ex.idx=i;break;}}renderExam();window.scrollTo(0,0);}
function askSubmit(){
  const left=EXAM_N-examCounts().n;
  if(!left){submitExam(false);return;}
  confirmBox(tr("Finish now?"),plural(left,"You have {n} unanswered question; it will be marked wrong.","You have {n} unanswered questions; they will be marked wrong."),tr("Finish and see my score"),()=>submitExam(false),tr("Keep going"));
}
function submitExam(timeUp){
  const ex=state.exam;if(ex.done)return;
  ex.done=true;ex.timeUp=remaining()<=0;clearInterval(tick);saveExam();
  ex.used=(Date.now()-ex.start)/1000;
  let score=0;ex.ids.forEach(id=>{const ok=ex.ans[id]===BY_ID[id].a;if(ok)score++;record(id,ok);});
  ex.score=score;
  store.history=(store.history||[]).concat([{d:new Date().toISOString(),s:score,p:score>=PASS_N,t:Math.round(Math.min(ex.used,5999))}]).slice(-30);
  save();$("#modal").innerHTML="";state.reviewTab="wrong";go("results");
}

/* ---------- results ---------- */
function renderResults(){
  const ex=state.exam,pass=ex.score>=PASS_N;
  setChrome(false);
  const per={};ex.ids.forEach(id=>{const q=BY_ID[id],p=per[q.t]||(per[q.t]={n:0,ok:0});p.n++;if(ex.ans[id]===q.a)p.ok++;});
  const bars=Object.keys(TOPICS).filter(k=>per[k]).map(k=>{const p=per[k],pct=Math.round(100*p.ok/p.n),cls=pct===100?"hi":pct>=75?"mid":"low";
    return `<div class="mbar"><span class="lbl">${esc(topicName(k))}</span><span class="track"><span class="fill ${cls}" style="width:${pct}%"></span></span><span class="num">${p.ok}/${p.n}</span></div>`;}).join("");
  const wrongIds=ex.ids.filter(id=>ex.ans[id]!==BY_ID[id].a);
  const list=(state.reviewTab==="all"?ex.ids:wrongIds).map(id=>{const q=BY_ID[id],my=ex.ans[id],ok=my===q.a,n=ex.ids.indexOf(id)+1;
    return `<div class="ritem ${ok?"good":"bad"}">
      <div class="mmeta"><span class="num">Q${n}</span><span>${esc(topicName(q.t))}</span>${q.n?`<span class="tag">${tr("New 2026")}</span>`:""}</div>
      <p class="q">${esc(q.q)}</p>
      <div class="mmeta"><span>${tr("Your answer")}: <b>${my===undefined?tr("No answer"):tf(my)}</b></span><span>${tr("Correct")}: <b>${tf(q.a)}</b></span></div>
      <p>${esc(q.e)} ${ruleLink(q)}</p>${vizHTML(q.id)}</div>`;}).join("");
  const cells=ex.ids.map((id,i)=>{const ok=ex.ans[id]===BY_ID[id].a;return `<span class="cell ${ok?"right":"wrong"}" aria-label="${tr("Question {n}",{n:i+1})}: ${ok?tr("Correct"):tr("Wrong")}">${i+1}</span>`;}).join("");
  const msg=pass?(ex.score<48?tr("You cleared the 45-point pass mark, but only just. Aim for 48 or more to leave a margin on the day."):tr("You cleared the 45-point pass mark. Well done!"))
                :tr("You needed 45 to pass, so you were {n} short.",{n:PASS_N-ex.score});
  app.innerHTML=`<div class="results-grid"><div class="mstack res-side">
    <section class="card result">
      <div class="stamp ${pass?"pass":"fail"}">${pass?tr("PASS"):tr("FAIL")}</div>
      <div class="res-txt">
        <div class="score num">${ex.score}<small> / 50</small></div>
        <p>${msg}</p>
        <p class="muted">${ex.timeUp?tr("You went over the 30-minute limit (time used: {t}). Practise answering faster.",{t:`<span class="num">${fmt(ex.used)}</span>`}):tr("Time used: {t} of 30:00.",{t:`<span class="num">${fmt(ex.used)}</span>`})}</p>
        <div class="row">
          <button type="button" class="btn pri" id="again">${tr("Start a new test")}</button>${G?`<button type="button" class="btn share-btn" data-share>${G.SHARE_ICON}<span>${tr("Share this test")}</span></button>`:""}
          <button type="button" class="btn ghost" id="home">${tr("Home")}</button>
        </div>
      </div>
    </section>
    <section class="card"><p class="eyebrow">${tr("Answer sheet")}</p><div class="marks">${cells}</div></section>
    <section class="card"><p class="eyebrow">${tr("By topic")}</p><div class="mbars">${bars}</div></section>
    </div>
    <section class="mstack res-main">
      <div class="row between"><h2 class="h2">${tr("Review")}</h2>
        <div class="tabs"><button type="button" class="tchip" id="tab-wrong" aria-pressed="${state.reviewTab!=="all"}">${tr("Wrong")} (${wrongIds.length})</button><button type="button" class="tchip" id="tab-all" aria-pressed="${state.reviewTab==="all"}">${tr("All 50")}</button></div></div>
      <div class="review">${list||`<div class="empty">${tr("No mistakes. A perfect paper!")}</div>`}</div>
    </section>
  </div>`;
  $("#again").onclick=startExam;$("#home").onclick=()=>go("home");
  $("#tab-wrong").onclick=()=>{state.reviewTab="wrong";renderResults();};
  $("#tab-all").onclick=()=>{state.reviewTab="all";renderResults();};
  fitViz();
}

/* share buttons (home and results) and the skip link */
document.addEventListener("click",e=>{const b=e.target.closest("[data-share]");if(b&&G)G.shareLink(toastMsg);});
if(G)G.addSkipLink("app");

/* ---------- keyboard ---------- */
document.addEventListener("keydown",e=>{
  if($("#modal").innerHTML||e.metaKey||e.ctrlKey||e.altKey||/input|textarea|select/i.test(document.activeElement.tagName))return;
  const k=e.key.toLowerCase();
  if(state.view==="exam"&&state.exam&&!state.exam.done){const ans=state.exam.ans[state.exam.ids[state.exam.idx]]!==undefined;if(!ans&&(k==="1"||k==="t"))answerExam(true);else if(!ans&&(k==="2"||k==="f"))answerExam(false);else if(ans&&k==="enter"){e.preventDefault();nextExam();}else if(k==="arrowright")moveExam(1);else if(k==="arrowleft")moveExam(-1);}
});

function render(){if(state.view==="exam")renderExam();else if(state.view==="results")renderResults();else renderHome();}
/* Static text in the page shell */
document.querySelectorAll("[data-tr]").forEach(el=>{el.innerHTML=tr(el.dataset.tr,{n:QUESTIONS.length});});
restoreExam();
render();

/* ---------- theme switch, language menu (same behaviour as the rulebook) ---------- */
const TKEY="gaimen-theme",root=document.documentElement,tBtns=[...document.querySelectorAll("[data-theme-set]")];
function applyTheme(t){if(t==="light"||t==="dark")root.setAttribute("data-theme",t);else root.removeAttribute("data-theme");
  tBtns.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.themeSet===(t||"system"))));}
let saved="system";try{saved=localStorage.getItem(TKEY)||"system";}catch(e){}
applyTheme(saved);
tBtns.forEach(b=>b.addEventListener("click",()=>{const t=b.dataset.themeSet;try{if(t==="system")localStorage.removeItem(TKEY);else localStorage.setItem(TKEY,t);}catch(e){}saved=t;applyTheme(t);}));
const m=document.querySelector("details.lang");
if(m){document.addEventListener("click",e=>{if(m.open&&!m.contains(e.target))m.open=false;});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&m.open){m.open=false;m.querySelector("summary").focus();}});}
const fs=+(localStorage.getItem("gaimen-fs")||1);if(fs&&fs!==1)document.documentElement.style.fontSize=(fs*100)+"%";
})();
