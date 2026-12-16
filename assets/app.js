(function(){
/* ---------- translation ----------
   Each language page may define window.I18N = {"English text": "translation", ...}.
   Missing keys fall back to English. {n}-style placeholders are filled from the second argument. */
const DICT=window.I18N||{};
const tr=(s,o)=>{if(window.__i18nKeys)window.__i18nKeys.add(s);let r=(s in DICT)?DICT[s]:s;if(o)for(const k in o)r=r.split("{"+k+"}").join(o[k]);return r;};
const textW=s=>[...s].reduce((w,c)=>w+(/[ᄀ-￿]/.test(c)?10.5:6.3),0);
/* ---------- SVG helpers ---------- */
const svg=(w,h,inner,label)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${tr(label)}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
const f1=n=>(+n).toFixed(1);
function head(x,y,deg,c){const a=deg*Math.PI/180,h=9,hx=x-h*Math.cos(a),hy=y-h*Math.sin(a),s=Math.sin(a),co=Math.cos(a);
  return `<polygon class="f-${c}" points="${f1(x)},${f1(y)} ${f1(hx+5*s)},${f1(hy-5*co)} ${f1(hx-5*s)},${f1(hy+5*co)}"/>`;}
function arrow(x1,y1,x2,y2,c,w=3){const a=Math.atan2(y2-y1,x2-x1),hx=x2-8*Math.cos(a),hy=y2-8*Math.sin(a);
  return `<line x1="${x1}" y1="${y1}" x2="${f1(hx)}" y2="${f1(hy)}" class="s-${c}" stroke-width="${w}" stroke-linecap="round"/>`+head(x2,y2,a*180/Math.PI,c);}
const path=(d,c,w=3,dash)=>`<path d="${d}" class="s-${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${dash?` stroke-dasharray="${dash}"`:""}${dash&&c!=="no"?` data-flow="1"`:""}/>`;
const txt=(x,y,t,cls="",a="middle")=>`<text x="${x}" y="${y}" class="vt ${cls}" text-anchor="${a}">${tr(t)}</text>`;
function pill(x,y,t,c,max=200){t=tr(t);let w=textW(t)+14,fs=9.5;
  /* Long translated labels shrink to fit instead of spilling out of the drawing. */
  if(w>max){fs=Math.max(6.5,9.5*(max-14)/(w-14));w=max;}
  return `<g class="pill"><rect x="${f1(x-w/2)}" y="${y-9}" width="${f1(w)}" height="18" rx="9" class="f-${c}"/><text x="${x}" y="${y+3.4}" class="vt on s" text-anchor="middle" style="font-size:${f1(fs)}px"${fs<9.5?` textLength="${f1(w-12)}" lengthAdjust="spacingAndGlyphs"`:""}>${t}</text></g>`;}
/* Top-down car: wheels, body with outline, windscreen and rear window. Front = top (vertical) or right (horizontal). */
const car=(x,y,w,h,c)=>{
  const vert=h>=w,L=vert?h:w,S=vert?w:h,r=Math.min(S*.32,6),glass="rgba(14,22,40,.62)";
  if(S<9)return `<rect x="${f1(x-w/2)}" y="${f1(y-h/2)}" width="${w}" height="${h}" rx="${f1(r)}" class="f-${c}" stroke="rgba(0,0,0,.28)" stroke-width="1"/>`;
  const wl=L*.2,wt=Math.max(2,S*.16),at=t=>vert?y-h/2+L*t:x+w/2-L*t;
  const wheel=(t,side)=>{const a=at(t),o=S/2-wt*.35;return vert
    ?`<rect x="${f1(x+side*o-wt/2)}" y="${f1(a-wl/2)}" width="${f1(wt)}" height="${f1(wl)}" rx="1.2" fill="#1d232c"/>`
    :`<rect x="${f1(a-wl/2)}" y="${f1(y+side*o-wt/2)}" width="${f1(wl)}" height="${f1(wt)}" rx="1.2" fill="#1d232c"/>`;};
  const pane=(t,len,inset)=>{const a=at(t),ww=S-inset*2;return vert
    ?`<rect x="${f1(x-ww/2)}" y="${f1(a-len/2)}" width="${f1(ww)}" height="${f1(len)}" rx="1.5" fill="${glass}"/>`
    :`<rect x="${f1(a-len/2)}" y="${f1(y-ww/2)}" width="${f1(len)}" height="${f1(ww)}" rx="1.5" fill="${glass}"/>`;};
  return `<g>`+wheel(.2,-1)+wheel(.2,1)+wheel(.8,-1)+wheel(.8,1)+
    `<rect x="${f1(x-w/2)}" y="${f1(y-h/2)}" width="${w}" height="${h}" rx="${f1(r)}" class="f-${c}" stroke="rgba(0,0,0,.3)" stroke-width="1.1"/>`+
    pane(.3,L*.17,S*.14)+pane(.8,L*.1,S*.18)+
    (vert?`<rect x="${f1(x-S*.3)}" y="${f1(at(.42))}" width="${f1(S*.6)}" height="${f1(L*.3)}" rx="2" fill="#fff" opacity=".16"/>`
         :`<rect x="${f1(at(.72))}" y="${f1(y-S*.3)}" width="${f1(L*.3)}" height="${f1(S*.6)}" rx="2" fill="#fff" opacity=".16"/>`)+`</g>`;
};
/* Side-view car standing on y (ground line). */
const sideCar=(x,y,len,c,door)=>{const h=len*.36,b=y-len*.09;
  return `<g><path d="M${f1(x-len/2)} ${f1(b)}v${f1(-h*.48)}q0-${f1(h*.12)} ${f1(len*.08)}-${f1(h*.16)}l${f1(len*.14)}-${f1(h*.04)}l${f1(len*.14)}-${f1(h*.3)}h${f1(len*.34)}l${f1(len*.14)} ${f1(h*.32)}l${f1(len*.12)} ${f1(h*.04)}q${f1(len*.04)} ${f1(h*.03)} ${f1(len*.04)} ${f1(h*.14)}v${f1(h*.48)}z" class="f-${c}" stroke="rgba(0,0,0,.3)" stroke-width="1.2"/>`+
    `<path d="M${f1(x-len*.18)} ${f1(b-h*.62)}l${f1(len*.1)}-${f1(h*.27)}h${f1(len*.12)}v${f1(h*.27)}zM${f1(x+len*.08)} ${f1(b-h*.62)}v-${f1(h*.27)}h${f1(len*.12)}l${f1(len*.11)} ${f1(h*.27)}z" fill="rgba(14,22,40,.6)"/>`+
    (door?`<path d="M${f1(x+len*.07)} ${f1(b-h*.6)}l${f1(len*.2)}-${f1(h*.12)}v${f1(h*.66)}l-${f1(len*.2)} ${f1(h*.06)}z" class="f-${c}" stroke="rgba(0,0,0,.35)" stroke-width="1.2" opacity=".92"/>`:"")+
    [x-len*.29,x+len*.29].map(cx=>`<circle cx="${f1(cx)}" cy="${f1(b)}" r="${f1(len*.1)}" fill="#1d232c"/><circle cx="${f1(cx)}" cy="${f1(b)}" r="${f1(len*.045)}" fill="#9aa3b2"/>`).join("")+`</g>`;};
const MOTION=!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
/* A small vehicle that drives along a route, then pauses and repeats. */
const mover=(d,c,dur=4,w=9,h=15)=>MOTION?`<g class="f-${c}"><rect x="${-h/2}" y="${-w/2}" width="${h}" height="${w}" rx="${f1(w*.35)}" stroke="rgba(0,0,0,.3)" stroke-width="1"/><rect x="${f1(h*.12)}" y="${f1(-w/2+w*.16)}" width="${f1(h*.18)}" height="${f1(w*.68)}" rx="1" fill="rgba(14,22,40,.6)"/><rect x="${f1(-h*.38)}" y="${f1(-w/2+w*.2)}" width="${f1(h*.12)}" height="${f1(w*.6)}" rx="1" fill="rgba(14,22,40,.55)"/><animateMotion dur="${dur}s" repeatCount="indefinite" rotate="auto" path="${d}" keyPoints="0;1;1" keyTimes="0;.8;1" calcMode="linear"/></g>`:"";
const walker=(d,dur=5)=>MOTION?`<g><circle r="4.5" class="f-amb"/><animateMotion dur="${dur}s" repeatCount="indefinite" path="${d}"/></g>`:"";
const cross=(x)=>`<line x1="${x[0]-6}" y1="${x[1]-6}" x2="${x[0]+6}" y2="${x[1]+6}" class="s-no" stroke-width="3.2" stroke-linecap="round"/><line x1="${x[0]+6}" y1="${x[1]-6}" x2="${x[0]-6}" y2="${x[1]+6}" class="s-no" stroke-width="3.2" stroke-linecap="round"/>`;
function junction(W,H,cx,cy,rw){
  return `<rect width="${W}" height="${H}" class="v-bg"/><rect x="${cx-rw/2}" y="0" width="${rw}" height="${H}" class="v-rd"/><rect x="0" y="${cy-rw/2}" width="${W}" height="${rw}" class="v-rd"/>`+
  `<line x1="${cx}" y1="0" x2="${cx}" y2="${cy-rw/2-4}" class="v-dash"/><line x1="${cx}" y1="${cy+rw/2+4}" x2="${cx}" y2="${H}" class="v-dash"/>`+
  `<line x1="0" y1="${cy}" x2="${cx-rw/2-4}" y2="${cy}" class="v-dash"/><line x1="${cx+rw/2+4}" y1="${cy}" x2="${W}" y2="${cy}" class="v-dash"/>`;}
const panels=items=>`<div class="panels">${items.map(([s,t,d])=>`<div class="panel">${s}<p><b>${tr(t)}</b>${tr(d)}</p></div>`).join("")}</div>`;

const V={};
const SIGN314=`<circle cx="40" cy="40" r="37" fill="#fff"/><circle cx="40" cy="40" r="35" fill="#d7262f"/><circle cx="40" cy="40" r="28" fill="#fff"/><line x1="20.2" y1="20.2" x2="59.8" y2="59.8" stroke="#d7262f" stroke-width="7"/>`+
  `<path d="M41 62L51 49L41 36V25" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round"/><polygon points="41,12 32,27 50,27" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`+
  `<path d="M41 62L51 49L41 36V25" fill="none" stroke="#1a56b0" stroke-width="5" stroke-linejoin="round"/><polygon points="41,14 34.5,26 47.5,26" fill="#1a56b0"/>`+
  `<path d="M29 59V46" stroke="#1a56b0" stroke-width="4"/><polygon points="29,37 24,47 34,47" fill="#1a56b0"/>`;

/* ---------- signals ---------- */
V.signals=()=>{
  const lamp=(cx,cy,on,col,fl)=>`<circle cx="${cx}" cy="${cy}" r="11" fill="${on?col:"#3e444d"}"${on&&fl?` class="blink"`:""}/>`+(on&&fl?`<circle cx="${cx}" cy="${cy}" r="16" fill="none" stroke="${col}" stroke-width="2" stroke-dasharray="3 3.5"/>`:"");
  const G="#14c4a2",Y="#ffc61a",R="#ff4136";
  const box=(g,y,r,fl,arr)=>{let s=`<rect x="4" y="6" width="112" height="36" rx="18" fill="#22272e"/>`+lamp(26,24,g,G,fl==="g")+lamp(60,24,y,Y,fl==="y")+lamp(94,24,r,R,fl==="r");
    if(arr){s+=`<rect x="4" y="48" width="112" height="24" rx="6" fill="#22272e"/>`+lamp(26,60,0)+lamp(60,60,0)+lamp(94,60,1,G)+
      `<path d="M88 60h11M95 56l4 4-4 4" fill="none" stroke="#22272e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`+
      `<path d="M32 60h-11M25 56l-4 4 4 4M60 66v-11M56 59l4-4 4 4" fill="none" stroke="#5a616b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;}
    return svg(120,arr?78:48,s,"traffic signal");};
  return panels([
    [svg(120,48,`<rect x="4" y="6" width="112" height="36" rx="18" fill="#22272e"/><circle cx="26" cy="24" r="11" fill="#3e444d" class="cyc-g"/><circle cx="60" cy="24" r="11" fill="#3e444d" class="cyc-y"/><circle cx="94" cy="24" r="11" fill="#3e444d" class="cyc-r"/>`,"traffic signal"),"The cycle","Green, then yellow, then red. Yellow means stop unless you can't stop safely."],
    [box(1,0,0),"Green","Go straight, left or right. Right-turners give way."],
    [box(0,1,0),"Yellow","Stop at the stop position, unless you can't stop safely."],
    [box(0,0,1),"Red","Stop. Cars already turning may finish the turn."],
    [box(0,0,1,null,1),"Red + green arrow","Go only the way the arrow points. A right arrow also allows a U-turn."],
    [box(0,1,0,"y"),"Flashing yellow","Go carefully. No stop needed."],
    [box(0,0,1,"r"),"Flashing red","Stop, check, then go."]
  ]);
};

/* ---------- police ---------- */
V.police=()=>{
  const fig=(raised)=>{
    let s=`<rect x="34" y="37" width="22" height="7" rx="2" class="f-acc"/><circle cx="45" cy="52" r="9" class="f-ink"/><rect x="36" y="63" width="18" height="46" rx="6" class="f-acc"/>`+
      `<line x1="40" y1="108" x2="37" y2="150" class="s-ink" stroke-width="5" stroke-linecap="round"/><line x1="50" y1="108" x2="53" y2="150" class="s-ink" stroke-width="5" stroke-linecap="round"/>`;
    s+= raised ? `<line x1="52" y1="70" x2="58" y2="24" class="s-acc" stroke-width="6" stroke-linecap="round"/><line x1="38" y1="70" x2="31" y2="104" class="s-acc" stroke-width="6" stroke-linecap="round"/>`
               : `<line x1="8" y1="72" x2="82" y2="72" class="s-acc" stroke-width="6" stroke-linecap="round"/>`;
    return s+txt(45,172,raised?"Arm raised":"Arms out","m s");};
  const top=(raised)=>{
    const cx=200,cy=115,rw=56,side=raised?"amb":"go",sideT=raised?"YELLOW":"GREEN";
    let s=`<rect x="100" y="15" width="200" height="200" class="v-bg"/><rect x="${cx-rw/2}" y="15" width="${rw}" height="200" class="v-rd"/><rect x="100" y="${cy-rw/2}" width="200" height="${rw}" class="v-rd"/>`;
    s+=arrow(186,210,186,152,"no",4)+arrow(214,20,214,78,"no",4)+arrow(104,101,162,101,side,4)+arrow(296,129,238,129,side,4);
    s+=`<circle cx="${cx}" cy="${cy}" r="8" class="f-acc"/><polygon points="${cx},${cy+15} ${cx-5},${cy+8} ${cx+5},${cy+8}" class="f-ink"/>`;
    if(!raised) s+=`<line x1="${cx-20}" y1="${cy}" x2="${cx+20}" y2="${cy}" class="s-acc" stroke-width="4" stroke-linecap="round"/>`;
    s+=pill(146,198,"RED","no")+pill(254,32,"RED","no")+pill(131,76,sideT,side)+pill(268,158,sideT,side);
    s+=txt(cx,cy+30,"front","w s");
    return s;};
  const one=(r)=>svg(300,218,fig(r)+top(r),r?"Police officer with arm raised":"Police officer with arms out");
  return panels([
    [one(false),"Both arms out","Facing the officer's front or back: red. Moving parallel to the arms: green."],
    [one(true),"One arm raised","Facing the officer's front or back: red. Moving side to side across the front: yellow."]
  ]);
};

/* ---------- signs ---------- */
V.signs=()=>{
  const RED="#d7262f",BLUE="#1a56b0",YEL="#f5c400",BLK="#1b1b1b",W="#ffffff";
  const S=(inner,h=80)=>svg(80,h,inner,"sign");
  const T=(x,y,t,size,fill,weight=800)=>`<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}" text-anchor="middle" font-family="Overpass, Arial, sans-serif">${t}</text>`;
  const stopTri=`<polygon points="2,6 78,6 40,75" fill="${W}"/><polygon points="8,10 72,10 40,66" fill="${RED}"/>`+T(40,31,"止まれ",15,W,700)+T(40,43,"STOP",8.5,W,700);
  const slowTri=`<polygon points="2,6 78,6 40,75" fill="${W}"/><polygon points="7,9.5 73,9.5 40,67" fill="${RED}"/><polygon points="14,13.5 66,13.5 40,59" fill="${W}"/>`+T(40,29,"徐行",14,BLUE,700)+T(40,39,"SLOW",7.5,BLUE,700);
  const disc=(ring,fill,inner)=>S(`<circle cx="40" cy="40" r="37" fill="${W}"/><circle cx="40" cy="40" r="35" fill="${ring}"/><circle cx="40" cy="40" r="28" fill="${fill}"/>${inner||""}`);
  const ring=(fill,inner)=>disc(RED,fill,inner);
  const blueDisc=inner=>S(`<circle cx="40" cy="40" r="37" fill="${W}"/><circle cx="40" cy="40" r="35" fill="${BLUE}"/>${inner}`);
  const band=`<line x1="20.2" y1="20.2" x2="59.8" y2="59.8" stroke="${RED}" stroke-width="6"/>`;
  const band2=`<line x1="59.8" y1="20.2" x2="20.2" y2="59.8" stroke="${RED}" stroke-width="6"/>`;
  const blueSq=inner=>S(`<rect x="5" y="5" width="70" height="70" rx="5" fill="${BLUE}"/><rect x="8" y="8" width="64" height="64" rx="3" fill="none" stroke="${W}" stroke-width="1.5"/>${inner}`);
  const dia=inner=>S(`<polygon points="40,2 78,40 40,78 2,40" fill="${BLK}"/><polygon points="40,7 73,40 40,73 7,40" fill="${YEL}"/>${inner}`);
  const plate=(t,size,extra="",tx=40)=>svg(80,34,`<rect x="3" y="3" width="74" height="28" fill="${W}" stroke="${BLK}" stroke-width="2"/>`+T(tx,22,t,size,BLK,700)+extra,"plate");
  const bike=c=>`<g fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="27" cy="48" r="7.5"/><circle cx="53" cy="48" r="7.5"/><path d="M27 48L35 35H49L53 48M35 35L41 48H27M41 48L49 35M33 31H38M47 31L49 35"/></g>`;
  const ped=(c,x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${c}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="0" cy="-17" r="3.8" fill="${c}" stroke="none"/><path d="M0 -11L-2 3M-2 3L-8 15M-2 3L5 15M-1 -7L-8 0M-1 -7L7 -2"/></g>`;
  const car=c=>`<path d="M15 50V42L23 40L29 31H51L57 40L65 42V50Z" fill="${c}"/><circle cx="27" cy="51" r="5.5" fill="${c}"/><circle cx="53" cy="51" r="5.5" fill="${c}"/><circle cx="27" cy="51" r="2" fill="${BLUE}"/><circle cx="53" cy="51" r="2" fill="${BLUE}"/><path d="M31 33H39V40H26ZM42 33H49L54 40H42Z" fill="${BLUE}"/>`;
  const rArc=(a1,a2)=>{const R=16,p=d=>[40+R*Math.cos(d*Math.PI/180),40+R*Math.sin(d*Math.PI/180)],[x1,y1]=p(a1),[x2,y2]=p(a2),a=(a2+90)*Math.PI/180,hx=x2+6*Math.cos(a),hy=y2+6*Math.sin(a);
    return `<path d="M${f1(x1)} ${f1(y1)}A${R} ${R} 0 0 1 ${f1(x2)} ${f1(y2)}" fill="none" stroke="${W}" stroke-width="4.5"/><polygon points="${f1(hx)},${f1(hy)} ${f1(x2+6*Math.cos(a2*Math.PI/180))},${f1(y2+6*Math.sin(a2*Math.PI/180))} ${f1(x2-6*Math.cos(a2*Math.PI/180))},${f1(y2-6*Math.sin(a2*Math.PI/180))}" fill="${W}"/>`;};
  const groups=[
    ["Stop, slow and no entry",[
      [S(stopTri),"Stop","Full stop at the line, every time."],
      [S(slowTri),"Slow","White inside, blue text. Speed at which you can stop at once."],
      [S(stopTri+`<rect x="6" y="80" width="68" height="22" fill="${W}" stroke="${BLK}" stroke-width="1.5"/>`+T(40,95.5,"前方優先道路",10.5,BLK,700),106),"Priority road ahead","Plate under Stop or Slow: give way to the road ahead.","tall"],
      [S(`<circle cx="40" cy="40" r="37" fill="${W}"/><circle cx="40" cy="40" r="35" fill="${RED}"/><rect x="15" y="34" width="50" height="12" fill="${W}"/>`),"No entry for vehicles","Don't enter from this side."]
    ]],
    ["Bans and limits (white disc, red ring)",[
      [S(SIGN314),"No crossing into the right side to overtake","Long arrow swerving round a short one, crossed out. No plate: you may overtake only if you stay on your side."],
      [S(SIGN314+`<rect x="6" y="80" width="68" height="22" fill="${W}" stroke="${BLK}" stroke-width="1.5"/>`+T(40,96,"追越し禁止",12,BLK,700),106),"No overtaking","The same sign with a 「追越し禁止」 plate: no overtaking at all.","tall"],
      [ring(W,`<path d="M50 60V36a10 10 0 0 0-20 0v14" fill="none" stroke="${BLUE}" stroke-width="5"/><polygon points="22,48 38,48 30,60" fill="${BLUE}"/>`+band),"No U-turn","No U-turns here."],
      [ring(W,T(40,51,"40",30,BLUE)),"Maximum speed","Don't exceed 40 km/h."],
      [ring(W,T(40,47,"50",27,BLUE)+`<rect x="24" y="53" width="32" height="4" fill="${BLUE}"/>`),"Minimum speed","Line under the number. Don't go below 50."],
      [ring(W,T(40,48,"5.5t",19,BLUE)),"Weight limit","Total weight over 5.5 t banned."],
      [ring(W,`<polygon points="33,17 47,17 40,25" fill="${BLUE}"/>`+T(40,46,"3.3m",16,BLUE)+`<polygon points="33,63 47,63 40,55" fill="${BLUE}"/>`),"Height limit","Taller than 3.3 m (with load) banned."],
      [ring(W,`<polygon points="15,33 15,47 22,40" fill="${BLUE}"/>`+T(40,45,"2.2m",14,BLUE)+`<polygon points="65,33 65,47 58,40" fill="${BLUE}"/>`),"Width limit","Wider than 2.2 m (with load) banned."],
      [ring(W,bike(BLUE)+band),"Bicycles prohibited","Only the vehicle shown is banned."],
      [ring(W,ped(BLUE,40,44,1.15)+band),"Pedestrians prohibited","A rule for people on foot."]
    ]],
    ["Parking and stopping",[
      [ring(BLUE,band),"No parking","Stopping is still allowed."],
      [ring(BLUE,band+band2),"No stopping or parking","Not even to drop someone off."],
      [blueSq(T(40,57,"P",46,W)),"Parking allowed","You may park here."],
      [blueSq(T(40,55,"停",38,W,700)),"Stopping allowed","You may stop here."]
    ]],
    ["Must follow / reserved for (blue)",[
      [blueDisc(`<path d="M46 64V26M46 45H24" fill="none" stroke="${W}" stroke-width="6"/><polygon points="46,14 36,28 56,28" fill="${W}"/><polygon points="14,45 26,36 26,54" fill="${W}"/>`),"Designated directions","Only straight or left here."],
      [svg(80,40,`<rect x="4" y="2" width="72" height="36" rx="3" fill="${BLUE}"/><polygon points="14,16 50,16 50,8 66,20 50,32 50,24 14,24" fill="${W}"/>`,"sign"),"One-way","Travel only in the arrow's direction.","plate-w"],
      [blueDisc(car(W)),"Motor vehicles only","No pedestrians, bicycles or mopeds."],
      [blueDisc(bike(W)),"Bicycles only","Other vehicles keep out."],
      [blueDisc(ped(W,33,44,1.05)+ped(W,51,48,.8)),"Pedestrians only","Vehicles keep out (permitted ones drive slowly)."],
      [blueDisc(`<polygon points="18,34 32,34 58,20 58,60 32,46 18,46" fill="${W}"/>`),"Sound horn","You must sound the horn."],
      [blueDisc(rArc(-80,0)+rArc(40,120)+rArc(160,240)),"Roundabout","Go round clockwise."]
    ]],
    ["Instruction (blue squares)",[
      [blueSq(`<polygon points="40,14 70,66 10,66" fill="${W}"/><circle cx="41" cy="32" r="4" fill="${BLK}"/><path d="M40 37l-2 13M38 50l-6 10M38 50l7 10M39 41l-7 5M39 41l8 3" stroke="${BLK}" stroke-width="3" stroke-linecap="round" fill="none"/>`),"Crosswalk","A pedestrian crossing is here."]
    ]],
    ["Warning (yellow diamonds)",[
      [dia(`<rect x="36.5" y="20" width="7" height="40" fill="${BLK}"/><rect x="20" y="36.5" width="40" height="7" fill="${BLK}"/>`),"Crossroads ahead","Intersection ahead."],
      [dia(`<rect x="20" y="26" width="40" height="7" fill="${BLK}"/><rect x="36.5" y="26" width="7" height="34" fill="${BLK}"/>`),"T-junction ahead","The road ends at a T."],
      [dia(`<path d="M34 60V42q0-12 12-12h2" fill="none" stroke="${BLK}" stroke-width="6"/><polygon points="58,30 46,21 46,39" fill="${BLK}"/>`),"Bend right","Slow down before the curve."],
      [dia(`<path d="M33 64V50C33 42 47 44 47 34V27" fill="none" stroke="${BLK}" stroke-width="6"/><polygon points="47,15 38,28 56,28" fill="${BLK}"/>`),"S-bend","Curve one way, then the other."],
      [dia(`<path d="M28 64V46L34 36V16M52 64V46L46 36V16" fill="none" stroke="${BLK}" stroke-width="5"/>`),"Road narrows","Same lanes, narrower road."]
    ]],
    ["Plates and others",[
      [plate("追越し禁止",13),"\"No overtaking\" plate","Under the round sign: no overtaking at all.","plate-w"],
      [plate("8-20",18),"Hours","Main sign applies 8:00–20:00.","plate-w"],
      [plate("日・休日を除く",10),"Days","Not on Sundays and holidays.","plate-w"],
      [plate("自転車を除く",11),"Vehicle exception","Bicycles are exempt.","plate-w"],
      [plate("ここから",12,`<path d="M58 17H72M67 12L72 17L67 22" fill="none" stroke="${RED}" stroke-width="2.5"/>`,32),"Start","The restriction starts here.","plate-w"],
      [plate("ここまで",12,`<path d="M22 17H8M13 12L8 17L13 22" fill="none" stroke="${RED}" stroke-width="2.5"/>`,48),"End","The restriction ends here.","plate-w"],
      [svg(80,36,`<rect x="4" y="2" width="72" height="32" rx="3" fill="${BLUE}"/><polygon points="66,14 30,14 30,6 14,18 30,30 30,22 66,22" fill="${W}"/>`,"sign"),"Left turn permitted","Fitted at signals: turn left on any light.","plate-w"]
    ]]
  ];
  return groups.map(([t,items])=>`<div class="sgrp"><p class="sgt">${tr(t)}</p><div class="signs">${items.map(([s,n,d,c])=>`<div class="sign ${c||""}">${s}<p><b>${tr(n)}</b>${tr(d)}</p></div>`).join("")}</div></div>`).join("");
};

/* ---------- overtaking signs ---------- */
V.ovsigns=()=>{
  const sg=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${SIGN314}</g>`;
  const plateJ=(x,y)=>`<rect x="${x}" y="${y}" width="66" height="20" fill="#ffffff" stroke="#1b1b1b" stroke-width="1.5"/><text x="${x+33}" y="${y+14.5}" fill="#1b1b1b" font-size="11.5" font-weight="700" text-anchor="middle" font-family="Overpass, Arial, sans-serif">追越し禁止</text>`;
  const road=(line)=>`<rect width="220" height="156" class="v-bg"/><rect y="56" width="220" height="100" class="v-rd"/>`+line;
  const a=svg(220,156,road(`<line x1="0" y1="106" x2="220" y2="106" class="v-yl" stroke-width="3"/>`)+sg(6,4,.6)+txt(60,24,"No plate","","start")+txt(60,40,"(or a yellow center line)","s m","start")+
    car(112,70,14,8,"paint")+car(40,86,24,12,"acc")+path("M54 86 L96 86 C112 86 118 86 140 84 C160 82 170 72 196 72","go",2.6,"5 4")+head(204,72,0,"go")+
    path("M54 92 C76 92 84 122 104 126","no",2.6,"5 4")+cross([112,126]),"Round sign without plate");
  const b=svg(220,156,road(`<line x1="0" y1="106" x2="220" y2="106" class="v-dash"/>`)+sg(6,4,.6)+txt(62,30,"+","","middle")+plateJ(72,14)+
    car(112,70,14,8,"paint")+car(40,86,24,12,"acc")+path("M54 86 L88 86","no",2.6,"5 4")+cross([96,86])+txt(110,144,"moped or car ahead: can't overtake","w s"),"Round sign with plate");
  const c=svg(220,156,road(`<line x1="0" y1="106" x2="220" y2="106" class="v-dash"/><line x1="0" y1="58" x2="220" y2="58" class="v-wl"/><line x1="0" y1="154" x2="220" y2="154" class="v-wl"/>`)+sg(6,4,.6)+txt(62,30,"+","","middle")+plateJ(72,14)+
    car(120,80,24,12,"paint")+car(40,130,24,12,"acc")+arrow(54,130,200,130,"go",2.6),"Passing in the next lane");
  return panels([
    [a,"Sign alone, or a yellow line","Overtaking while staying on your side: allowed. Moving into the right side: not allowed."],
    [b,"Sign + 「追越し禁止」 plate","No overtaking at all, even on your own side. Overtaking a bicycle is not covered."],
    [c,"Already in the next lane","Driving past in your own lane is passing, not overtaking, so it is allowed."]
  ]);
};

/* ---------- driver hand signals ---------- */
V.handsig=()=>{
  const base=`<rect width="170" height="110" class="v-bg"/><rect x="18" y="44" width="104" height="46" rx="8" class="f-mut"/><path d="M30 44 L40 16 H100 L110 44 Z" class="f-mut"/><path d="M38 41 L45 21 H95 L102 41 Z" class="f-surf"/><rect x="26" y="56" width="16" height="8" rx="2" class="f-no"/><rect x="98" y="56" width="16" height="8" rx="2" class="f-no"/><rect x="26" y="88" width="18" height="12" rx="3" class="f-ink"/><rect x="96" y="88" width="18" height="12" rx="3" class="f-ink"/><circle cx="84" cy="30" r="7" class="f-ink"/>`;
  const arm=(d)=>path(d,"ink",5);
  const hand=(x,y)=>`<circle cx="${x}" cy="${y}" r="4" class="f-ink"/>`;
  const p=(inner,label)=>svg(170,110,base+inner,label);
  return panels([
    [p(arm("M100 34 L104 34 L150 34")+hand(152,34),"Right"),"Right turn or move right","Right arm straight out, level."],
    [p(arm("M100 34 L132 34 L132 6")+hand(132,5),"Left"),"Left turn or move left","Right arm out, forearm bent straight up. (Or left arm straight out to the left.)"],
    [p(arm("M100 34 L104 34 L142 66")+hand(144,68),"Slow"),"Slowing down or stopping","Arm out, pointing diagonally down."],
    [p(arm("M100 34 L104 34 L142 66")+hand(144,68)+path("M150 52 l8 8 M158 60 l-1 -6 M158 60 l-6 -1 M150 78 l8 -8 M158 70 l-6 1 M158 70 l-1 6","amb",2),"Reverse"),"Reversing","Arm out diagonally down, palm facing back, moving back and forth."]
  ]);
};

/* ---------- markings ---------- */
V.markings=()=>{
  const road=`<rect width="220" height="100" class="v-bg"/><rect y="10" width="220" height="80" class="v-rd"/>`;
  const center=(line,ok)=>svg(220,100,road+line+car(30,30,26,12,"acc")+car(120,30,26,12,"paint")+
      (ok?path("M46 30 C 70 30 76 68 100 68 L140 68 C 164 68 170 30 194 30","go",2.6,"5 4")+head(200,30,0,"go")
         :path("M46 30 C 66 30 72 44 82 50","no",2.6,"5 4")+cross([90,52])),"center line");
  const lanes=(kind)=>{let s=road+`<line x1="0" y1="12" x2="220" y2="12" class="v-wl"/><line x1="0" y1="88" x2="220" y2="88" class="v-wl"/>`;
    if(kind==="w") s+=`<line x1="0" y1="50" x2="220" y2="50" class="v-dash" stroke-width="2.5"/>`+car(40,69,26,12,"acc")+path("M56 69 C 90 69 100 31 140 31","go",2.6,"5 4")+head(150,31,0,"go");
    if(kind==="y") s+=`<line x1="0" y1="50" x2="220" y2="50" class="v-yl"/>`+car(40,69,26,12,"acc")+path("M56 69 C 76 69 84 60 92 54","no",2.6,"5 4")+cross([100,52]);
    if(kind==="yw") s+=`<line x1="0" y1="47" x2="220" y2="47" class="v-yl"/><line x1="0" y1="53" x2="220" y2="53" class="v-dash" stroke-width="2.2"/>`+
      car(30,70,24,12,"acc")+path("M44 70 C 74 70 82 31 112 31","go",2.6,"5 4")+head(120,31,0,"go")+
      car(140,30,24,12,"acc")+path("M154 30 C 168 30 176 38 182 44","no",2.6,"5 4")+cross([190,47]);
    return svg(220,100,s,"lane lines");};
  const curb=svg(220,100,`<rect width="220" height="100" class="v-bg"/><rect y="0" width="220" height="26" class="v-sw"/><rect y="26" width="220" height="74" class="v-rd"/>`+
      `<line x1="0" y1="30" x2="104" y2="30" class="v-yl" stroke-width="4"/><line x1="116" y1="30" x2="220" y2="30" class="v-ydash"/>`+
      txt(52,18,"sidewalk","m s")+txt(166,18,"sidewalk","m s")+txt(52,62,"Solid yellow","w")+txt(52,78,"no stopping/parking","w s")+txt(166,62,"Dashed yellow","w")+txt(166,78,"no parking","w s"),"curb lines");
  const strip=(x,kind,lab)=>{let s=`<rect x="${x}" y="0" width="72" height="18" class="v-bg"/><rect x="${x}" y="18" width="72" height="30" class="v-sw"/><rect x="${x}" y="48" width="72" height="52" class="v-rd"/>`;
    if(kind===1) s+=`<line x1="${x}" y1="48" x2="${x+72}" y2="48" class="v-wl" stroke-width="2.6"/>`;
    if(kind===2) s+=`<line x1="${x}" y1="50" x2="${x+72}" y2="50" class="v-wl" stroke-width="2.4"/><line x1="${x}" y1="45" x2="${x+72}" y2="45" class="v-dash" stroke-width="2.2"/>`;
    if(kind===3) s+=`<line x1="${x}" y1="50" x2="${x+72}" y2="50" class="v-wl" stroke-width="2.4"/><line x1="${x}" y1="45" x2="${x+72}" y2="45" class="v-wl" stroke-width="2.4"/>`;
    s+=person(x+20,40,"ink",.62)+txt(x+36,70,lab[0],"w s")+txt(x+36,84,lab[1],"w s");
    return s;};
  const strips=svg(220,100,strip(0,1,["1 line","park if wide"])+strip(74,2,["line + dash","no stop/park"])+strip(148,3,["2 lines","walkers only"])+`<line x1="73" y1="0" x2="73" y2="100" class="s-mut" stroke-width="2"/><line x1="147" y1="0" x2="147" y2="100" class="s-mut" stroke-width="2"/>`,"roadside strips");
  const other=(()=>{let s=`<rect width="220" height="100" class="v-bg"/>`;
    // diamond + crosswalk
    s+=`<rect x="0" y="0" width="52" height="78" class="v-rd"/><polygon points="26,50 32,58 26,66 20,58" class="v-wl" stroke-width="1.8" fill="none"/>`;
    for(let i=0;i<5;i++) s+=`<rect x="${4+i*10}" y="10" width="5" height="22" class="f-paint"/>`;
    // channel
    s+=`<rect x="56" y="0" width="52" height="78" class="v-rd"/><polygon points="62,70 102,70 82,10" class="v-wl" stroke-width="1.8" fill="none"/>`;
    for(let i=0;i<5;i++) s+=`<line x1="${70+i*6}" y1="68" x2="${78+i*6}" y2="${52-i*7}" class="v-wl" stroke-width="1.4"/>`;
    // yellow no-entry
    s+=`<rect x="112" y="0" width="52" height="78" class="v-rd"/><rect x="120" y="12" width="36" height="54" class="v-yl" fill="none"/>`;
    for(let i=0;i<5;i++) s+=`<line x1="120" y1="${24+i*11}" x2="156" y2="${12+i*11}" class="v-yl" stroke-width="1.8"/>`;
    // stop box
    s+=`<rect x="168" y="0" width="52" height="78" class="v-rd"/><rect x="174" y="12" width="40" height="54" class="v-wl" fill="none"/><line x1="174" y1="12" x2="214" y2="66" class="v-wl"/><line x1="214" y1="12" x2="174" y2="66" class="v-wl"/>`;
    s+=txt(26,92,"◇ ahead","s")+txt(82,92,"channel","s")+txt(138,92,"no entry","s")+txt(194,92,"keep clear","s");
    return svg(220,100,s,"other markings");})();
  return panels([
    [center(`<line x1="0" y1="50" x2="220" y2="50" class="v-dash" stroke-width="2.5"/>`,true),"White dashed center line","May cross to overtake if safe and your side is under 6 m wide."],
    [center(`<line x1="0" y1="50" x2="220" y2="50" class="v-yl" stroke-width="3"/>`,false),"Yellow center line","Don't move into the right side."],
    [lanes("w"),"White dashed lane line","You may change lanes."],
    [lanes("y"),"Yellow lane line","No lane changes across it."],
    [lanes("yw"),"Yellow + white dashed","Change only from the dashed side."],
    [curb,"Curb lines","Solid: no stopping or parking. Dashed: no parking."],
    [strips,"Roadside strips","Count the lines to know if you may park."],
    [other,"Other markings","Diamond, channelising zone, yellow no-entry zone, stop-prohibited box."]
  ]);
};

/* ---------- priority ---------- */
V.priority=()=>{
  const a=svg(220,220,junction(220,220,110,110,64)+`<line x1="104" y1="104" x2="116" y2="116" class="s-mut" stroke-width="1.5"/><line x1="116" y1="104" x2="104" y2="116" class="s-mut" stroke-width="1.5"/>`+
    car(100,190,12,20,"no")+path("M100 176 L100 140 Q107 108 140 96 L204 96","no",3)+head(212,96,0,"no")+
    car(126,24,12,20,"go")+arrow(126,38,126,206,"go",3)+pill(54,206,"GIVES WAY","no")+pill(170,24,"GOES FIRST","go")+mover("M126 20 L126 214","go",3.5),"Right turn gives way");
  const b=svg(220,220,junction(220,220,110,110,64)+
    car(94,192,12,20,"no")+arrow(94,178,94,34,"no",3)+car(22,94,20,12,"go")+arrow(36,94,206,94,"go",3)+
    pill(154,196,"GIVES WAY","no")+pill(46,66,"FROM LEFT: FIRST","go")+mover("M10 94 L214 94","go",3.5),"Vehicle from the left goes first");
  const c=svg(220,220,`<rect width="220" height="220" class="v-bg"/><rect x="0" y="74" width="220" height="72" class="v-rd"/><rect x="92" y="146" width="36" height="74" class="v-rd"/><rect x="92" y="0" width="36" height="74" class="v-rd"/>`+
    `<line x1="0" y1="110" x2="220" y2="110" class="v-wl" stroke-width="2.5"/><line x1="86" y1="146" x2="134" y2="146" class="v-wl" stroke-width="2.5"/>`+
    car(200,128,20,12,"go")+arrow(186,128,16,128,"go",3)+car(101,196,10,18,"no")+
    pill(110,56,"PRIORITY / WIDER ROAD FIRST","go")+pill(52,200,"GIVE WAY","no"),"Priority road goes first");
  return panels([
    [a,"Turning right","Give way to oncoming traffic going straight or left, and pass just inside the center (×)."],
    [b,"Equal roads, no signals","The vehicle coming from your left goes first."],
    [c,"Priority or clearly wider road","Its traffic goes first. The center line runs straight through the junction."]
  ]);
};

/* ---------- turns ---------- */
V.turns=()=>{
  const L=svg(220,220,junction(220,220,110,110,64)+car(86,198,12,20,"acc")+path("M86 186 L86 152 Q86 136 70 136 L14 136","acc",3)+head(8,136,180,"acc")+
    cyclist(68,176,.9)+txt(40,196,"bike","s m")+mover("M86 196 L86 152 Q86 136 70 136 L10 136","acc",4),"Left turn");
  const R=svg(220,220,junction(220,220,110,110,64)+`<line x1="104" y1="104" x2="116" y2="116" class="s-mut" stroke-width="1.5"/><line x1="116" y1="104" x2="104" y2="116" class="s-mut" stroke-width="1.5"/>`+
    car(102,198,12,20,"acc")+path("M102 186 L102 140 Q108 108 140 96 L204 96","acc",3)+head(212,96,0,"acc")+mover("M102 196 L102 140 Q108 108 140 96 L214 96","acc",4),"Right turn");
  const O=svg(220,220,`<rect width="220" height="220" class="v-bg"/><rect x="78" y="0" width="64" height="220" class="v-rd"/><rect x="0" y="78" width="220" height="64" class="v-rd"/><line x1="0" y1="110" x2="74" y2="110" class="v-dash"/><line x1="146" y1="110" x2="220" y2="110" class="v-dash"/>`+
    arrow(92,214,92,170,"mut",2)+arrow(128,214,128,170,"mut",2)+txt(110,160,"one-way","w s")+
    car(134,196,12,20,"acc")+path("M134 184 L134 118 Q134 94 158 94 L204 94","acc",3)+head(212,94,0,"acc")+mover("M134 194 L134 118 Q134 94 158 94 L214 94","acc",4),"Right turn from a one-way road");
  const W=svg(220,220,`<rect width="220" height="220" class="v-bg"/><rect x="60" y="60" width="160" height="160" class="v-rd"/><rect x="0" y="60" width="60" height="80" class="v-rd"/><rect x="0" y="140" width="60" height="80" class="v-sw"/><path d="M60 140V220" class="s-mut" stroke-width="2"/><path d="M0 140H60" class="s-mut" stroke-width="2"/>`+
    `<path d="M60 140 L80 140 Q76 120 56 118 L60 140 Z" class="zone-no"/>`+
    path("M100 200 L100 150 Q100 104 56 102 L4 102","acc",2.6,"6 4")+path("M100 200 L100 172 Q94 128 52 118 L4 118","no",3)+
    `<rect x="88" y="150" width="24" height="16" rx="3" class="f-acc" stroke="rgba(0,0,0,.3)"/><rect x="91" y="153" width="18" height="5" rx="1.5" fill="rgba(14,22,40,.6)"/>`+
    `<rect x="89" y="168" width="22" height="46" rx="2" class="f-mut" stroke="rgba(0,0,0,.3)"/>`+
    cyclist(70,150,.85)+cyclist(70,176,.85)+
    pill(160,40,"dashed: front wheels","acc")+pill(160,64,"red: rear wheels cut inside","no")+txt(30,212,"curb","s m"),"Inner wheel difference");
  return panels([
    [L,"Left turn","Move to the left edge first, turn slowly along it."],
    [R,"Right turn, two-way road","Move near the center line, turn slowly just inside the center (×)."],
    [O,"Right turn from a one-way road","Move to the right edge first."],
    [W,"Inner wheel difference","The rear wheels cut the corner. Cyclists on your left can be caught."]
  ]);
};

/* ---------- roundabout ---------- */
V.roundabout=()=>{
  const c=130,r=58;let s=`<rect width="260" height="260" class="v-bg"/><rect x="104" y="0" width="52" height="260" class="v-rd"/><rect x="0" y="104" width="260" height="52" class="v-rd"/><circle cx="${c}" cy="${c}" r="80" class="v-rd"/><circle cx="${c}" cy="${c}" r="36" class="v-bg"/><circle cx="${c}" cy="${c}" r="36" class="v-wl" stroke-width="2"/>`;
  [[200,250],[290,340],[20,70],[110,160]].forEach(([a1,a2])=>{const R=70,p=d=>[c+R*Math.cos(d*Math.PI/180),c+R*Math.sin(d*Math.PI/180)];const [x1,y1]=p(a1),[x2,y2]=p(a2);
    s+=path(`M${f1(x1)} ${f1(y1)} A${R} ${R} 0 0 1 ${f1(x2)} ${f1(y2)}`,"mut",2)+head(x2,y2,a2+90,"mut");});
  s+=car(117,240,12,20,"acc")+path(`M117 228 L117 186.5 A${r} ${r} 0 1 1 186.5 117 L240 117`,"acc",2.8,"6 4")+head(250,117,0,"acc")+mover(`M117 240 L117 186.5 A${r} ${r} 0 1 1 186.5 117 L256 117`,"acc",6);
  const sx=c+r*Math.cos(285*Math.PI/180),sy=c+r*Math.sin(285*Math.PI/180);
  s+=`<circle cx="${f1(sx)}" cy="${f1(sy)}" r="6" class="f-amb"/>`+`<line x1="${f1(sx+5)}" y1="${f1(sy-4)}" x2="196" y2="34" class="s-amb" stroke-width="1.5"/>`+pill(206,26,"SIGNAL LEFT HERE","amb");
  s+=pill(56,236,"GIVE WAY TO RING","no")+txt(c,c+4,"clockwise","s m");
  return `<div class="panels"><div class="panel">${svg(260,260,s,"Roundabout")}<p><b>${tr("Taking the third exit")}</b>${tr("Enter slowly giving way to the ring, go clockwise, and signal left after passing the exit before yours.")}</p></div></div>`;
};

/* ---------- emergency ---------- */
V.emergency=()=>{
  let s=junction(300,210,150,90,52);
  s+=`<rect x="34" y="70" width="30" height="14" rx="3" class="f-surf" stroke="var(--stop)" stroke-width="2"/><path d="M49 73v8M45 77h8" class="s-no" stroke-width="2.4"/>`+arrow(70,77,270,77,"no",3);
  s+=car(130,150,12,20,"acc")+path("M138 204 L138 178 Q138 164 130 162","acc",2,"4 3")+txt(232,160,"Keep out of the","s","middle")+txt(232,174,"intersection, pull","s")+txt(232,188,"left and stop","s");
  return `<div class="panels"><div class="panel">${svg(300,210,s,"Emergency vehicle")}<p><b>${tr("Near an intersection")}</b>${tr("Stop on the left before the intersection. Elsewhere, pull left and give way.")}</p></div></div>`;
};

/* ---------- overtake ---------- */
V.overtake=()=>{
  let s=`<rect width="680" height="150" class="v-bg"/><rect x="380" y="0" width="50" height="150" class="v-rd"/><rect x="0" y="55" width="680" height="50" class="v-rd"/><line x1="0" y1="80" x2="380" y2="80" class="v-dash"/><line x1="430" y1="80" x2="680" y2="80" class="v-dash"/>`;
  for(let y=58;y<=98;y+=9) s+=`<rect x="160" y="${y}" width="20" height="5" class="f-paint"/>`;
  s+=`<rect x="589" y="40" width="4" height="80" class="f-ink"/><rect x="603" y="40" width="4" height="80" class="f-ink"/>`;
  [[70,"No overtaking or passing"],[290,"No overtaking*"],[499,"No overtaking"]].forEach(([x,t])=>{s+=`<rect x="${x}" y="55" width="90" height="50" class="zone-no"/>`+txt(x+45,40,"30 m","")+txt(x+45,26,t,"s")+`<line x1="${x}" y1="46" x2="${x+90}" y2="46" class="s-no" stroke-width="1.5"/>`;});
  s+=car(30,67,24,12,"acc")+arrow(44,67,64,67,"acc",2)+txt(170,124,"crosswalk","s m")+txt(405,140,"intersection","w s")+txt(598,134,"railway crossing","s m")+txt(335,124,"*allowed on a priority road","s m");
  return `<div class="wide">${svg(680,150,s,"No overtaking zones")}</div>`;
};

/* ---------- expressway ---------- */
V.expressway=()=>{
  let s=`<rect width="680" height="170" class="v-bg"/>`;
  s+=`<path d="M0 0 L40 0 L92 26 L245 26 L292 54 L70 54 L0 22 Z" class="v-rd"/><path d="M388 54 L436 26 L596 26 L650 0 L680 0 L680 24 L644 54 Z" class="v-rd"/>`;
  s+=`<rect x="292" y="40" width="96" height="14" class="v-sw"/><rect x="0" y="54" width="680" height="60" class="v-rd"/><rect x="0" y="114" width="680" height="10" class="v-sw"/>`;
  s+=`<line x1="0" y1="54" x2="70" y2="54" class="v-wl"/><line x1="92" y1="54" x2="282" y2="54" class="v-dash" stroke-width="3"/><line x1="292" y1="54" x2="388" y2="54" class="v-wl"/><line x1="436" y1="54" x2="640" y2="54" class="v-dash" stroke-width="3"/><line x1="644" y1="54" x2="680" y2="54" class="v-wl"/>`;
  s+=`<line x1="0" y1="84" x2="680" y2="84" class="v-dash"/><line x1="0" y1="114" x2="680" y2="114" class="v-wl"/>`;
  s+=car(190,40,24,12,"acc")+path("M204 40 Q250 40 276 66","acc",2.6)+head(282,72,50,"acc")+car(330,69,24,12,"paint")+car(520,99,24,12,"paint")+arrow(536,99,566,99,"mut",2);
  s+=car(560,40,24,12,"acc")+path("M500 69 Q530 69 546 46","acc",2,"4 3");
  s+=txt(168,16,"Acceleration lane: speed up, then merge","s")+txt(540,14,"Deceleration lane: slow down here","s")+txt(340,36,"shoulder: emergencies only","s m");
  s+=txt(130,73,"Driving lane (left)","w s")+txt(130,103,"Overtaking lane: overtake, then return","w s")+txt(340,143,"Main-lane traffic has priority over merging cars","s")+txt(620,140,"median","s m");
  return `<div class="wide">${svg(680,170,s,"Expressway layout")}</div>`;
};

/* ---------- beginner mark ---------- */
V.mark=()=>`<div class="sign" style="grid-template-columns:64px minmax(0,1fr);max-width:520px">${svg(80,80,`<polygon points="10,8 40,28 40,76 10,56" fill="#f6c700"/><polygon points="70,8 40,28 40,76 70,56" fill="#00a040"/>`,"Beginner mark")}<p><b>${tr("Beginner mark")}</b>${tr("Yellow left, green right. Display front and rear for 1 year after getting an ordinary licence. Never cut in front of or squeeze a car showing it.")}</p></div>`;

/* ---------- distances (bars) ---------- */
V.distances=()=>{
  const rows=[["Intersection (from its edges)",5,"sp"],["Corner of the road",5,"sp"],["Crosswalk / bicycle crossing (each side)",5,"sp"],["Safety zone (left side, each end)",10,"sp"],["Bus or tram stop sign (while running)",10,"sp"],["Railway crossing (each side)",10,"sp"],
    ["Fire hydrant / fire-water intake",5,"pk"],["Fire equipment store / fire-water tank",5,"pk"],["Road works (from the edge)",5,"pk"],["Garage or car-park entrance",3,"pk"],["Fire alarm box",1,"pk"]];
  return `<div class="legend"><span><i style="background:var(--stop)"></i>${tr("No stopping or parking")}</span><span><i style="background:var(--accent)"></i>${tr("No parking")}</span></div><div class="bars">`+
    rows.map(([l,m,c])=>`<div class="brow"><span>${tr(l)}</span><span class="track"><span class="fill ${c}" style="width:${m*10}%">${m} m</span></span></div>`).join("")+
    `</div><div class="scale"><span></span><div><span>0</span><span>5 m</span><span>10 m</span></div></div>`;
};

/* ---------- stopping distance ---------- */
V.stopping=()=>{
  const sp=[20,40,60,80,100],max=90;
  const rows=sp.map(v=>{const re=v/3.6*1,br=Math.pow(v/3.6,2)/(2*9.8*0.7),t=re+br;
    return `<div class="srow"><span class="num">${v} km/h</span><span class="stack" style="width:${(t/max*100).toFixed(1)}%"><span class="re" style="width:${(re/t*100).toFixed(1)}%">${re>=10?Math.round(re):""}</span><span class="br" style="width:${(br/t*100).toFixed(1)}%">${br>=10?Math.round(br):""}</span></span><span class="tot">${Math.round(t)} m</span></div>`;}).join("");
  return `<div class="legend"><span><i style="background:var(--amber)"></i>${tr("Reaction distance (1 s)")}</span><span><i style="background:var(--stop)"></i>${tr("Braking distance")}</span></div><div class="bars">${rows}</div><figcaption>${tr("Illustrative figures for a dry road and good tyres. From 40 to 80 km/h the braking part goes from about 9 m to 36 m: double the speed, four times the distance. Wet roads and worn tyres can roughly double the total.")}</figcaption>`;
};

/* ---------- extra illustrations (v2) ---------- */
const clockIcon=(x,y,c)=>`<circle cx="${x}" cy="${y}" r="14" class="f-surf" stroke="var(--${c==="no"?"stop":c==="go"?"go":"accent"})" stroke-width="3"/><path d="M${x} ${y-8}V${y}l6 4" class="s-ink" stroke-width="2.2" stroke-linecap="round" fill="none"/>`;
const clock=(x,y,t,c)=>`<circle cx="${x}" cy="${y}" r="15" class="f-surf" stroke="var(--${c==="no"?"stop":c==="go"?"go":"accent"})" stroke-width="2.5"/><path d="M${x} ${y-9}V${y}l6 4" class="s-ink" stroke-width="2" stroke-linecap="round"/>`+txt(x,y+30,t,"s");
/* Small cyclist seen from the side. */
const cyclist=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="-7" cy="5" r="5" class="s-amb" stroke-width="2"/><circle cx="7" cy="5" r="5" class="s-amb" stroke-width="2"/><path d="M-7 5L-2 -3H5L7 5M-2 -3L1 5H-7" class="s-amb" stroke-width="2"/><circle cx="0" cy="-13" r="2.6" class="f-ink"/><path d="M0 -10L-1 -4L3 -1M-1 -6L4 -5" class="s-ink" stroke-width="2"/></g>`;
const person=(x,y,c="ink",s=1,extra="")=>`<g transform="translate(${x} ${y}) scale(${s})"${extra}><circle cy="-15" r="4.2" class="f-${c}"/><path d="M0 -10V3M0 3l-5 10M0 3l5 10M0 -6l-6 5M0 -6l6 5" class="s-${c}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const stopLine=(x1,x2,y)=>`<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" class="v-wl" stroke-width="3.5"/>`;
const zebra=(x,w,y,h,n)=>{let s="";for(let i=0;i<n;i++)s+=`<rect x="${x+i*(w/n)+2}" y="${y}" width="${w/n-4}" height="${h}" class="f-paint"/>`;return s;};
const vroad=(W,H,x,w)=>`<rect width="${W}" height="${H}" class="v-bg"/><rect x="${x}" y="0" width="${w}" height="${H}" class="v-rd"/>`;

V.slowstop=()=>{
  const sky=`<rect width="220" height="140" class="v-bg" rx="8"/>`;
  /* side-view street: pavement, kerb, road with a dashed lane line */
  const street=`<rect x="0" y="88" width="220" height="10" class="v-sw"/><rect x="0" y="98" width="220" height="42" class="v-rd"/><line x1="0" y1="98" x2="220" y2="98" class="v-wl" stroke-width="2"/><line x1="0" y1="124" x2="220" y2="124" class="v-dash"/>`;
  const badge=(x,y,t,c)=>clockIcon(x,y,c)+pill(x,y+27,t,c);
  const gauge=svg(220,140,sky+
    `<path d="M40 112A70 70 0 0 1 180 112" class="s-mut" stroke-width="12" stroke-linecap="round" opacity=".45"/><path d="M40 112A70 70 0 0 1 47.5 80.5" class="s-go" stroke-width="12" stroke-linecap="round"/>`+
    [0,30,60,90,120,150,180].map(a=>{const r=a*Math.PI/180,c=Math.cos(r),sn=Math.sin(r);return `<line x1="${f1(110-c*56)}" y1="${f1(112-sn*56)}" x2="${f1(110-c*48)}" y2="${f1(112-sn*48)}" class="s-mut" stroke-width="2"/>`;}).join("")+
    `<g class="${MOTION?"needle":""}" style="transform-origin:110px 112px"><line x1="110" y1="112" x2="58" y2="98" class="s-ink" stroke-width="4" stroke-linecap="round"/></g><circle cx="110" cy="112" r="7" class="f-ink"/>`+
    pill(110,62,"10 km/h or less","go")+txt(110,134,"can stop at once","s m"),"Drive slowly");
  const stop=svg(220,140,vroad(220,140,64,92)+`<line x1="110" y1="0" x2="110" y2="44" class="v-dash"/>`+stopLine(64,156,50)+car(87,82,26,42,"acc")+
    `<polygon points="160,8 212,8 186,52" fill="#d7262f" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><text x="186" y="25" fill="#fff" font-size="8.5" font-weight="800" text-anchor="middle">止まれ</text><text x="186" y="34" fill="#fff" font-size="6" font-weight="800" text-anchor="middle">STOP</text>`+
    pill(110,124,"0 km/h","no"),"Stop");
  const stopping=svg(220,140,sky+street+sideCar(78,104,104,"acc",1)+person(146,98,"ink",1.05)+
    `<path d="M156 84h14M166 80l4 4-4 4" class="s-ink" stroke-width="2.2" fill="none" stroke-linecap="round"/>`+badge(186,26,"5 min or less","go"),"Stopping");
  const parking=svg(220,140,sky+street+`<rect x="150" y="34" width="56" height="54" rx="3" class="f-surf" stroke="var(--line)" stroke-width="1.5"/><rect x="164" y="58" width="16" height="30" class="f-mut" opacity=".55"/><rect x="184" y="46" width="14" height="12" fill="rgba(29,85,184,.25)"/>`+
    sideCar(70,104,104,"mut")+person(134,98,"ink",1.05)+`<path d="M146 84h0" />`+badge(34,26,"over 5 min","no"),"Parking");
  return panels([
    [gauge,"Drive slowly (徐行)","A speed at which you can stop immediately, about 10 km/h or less. Not a stop."],
    [stop,"Stop (一時停止)","Wheels come to a complete stop at the line, even for a moment."],
    [stopping,"Stopping (停車)","A short stop: passengers getting in or out, or loading within 5 minutes."],
    [parking,"Parking (駐車)","Waiting, loading over 5 minutes, or the driver leaving the car."]
  ]);
};

V.crosswalk=()=>{
  const a=svg(220,180,vroad(220,180,50,120)+zebra(50,120,46,26,6)+stopLine(50,170,84)+`<line x1="110" y1="0" x2="110" y2="40" class="v-dash"/><line x1="110" y1="92" x2="110" y2="180" class="v-dash"/>`+
    car(80,118,24,38,"acc")+person(112,66,"amb",.95)+walker("M60 60 L180 60",5)+pill(150,104,"STOP","no"),"Pedestrian crossing");
  const b=svg(220,180,vroad(220,180,40,140)+zebra(40,140,46,26,7)+stopLine(40,180,84)+`<line x1="110" y1="92" x2="110" y2="180" class="v-dash"/>`+
    car(75,108,24,38,"mut")+person(75,64,"amb",.8,` opacity=".55"`)+car(145,150,22,36,"acc")+path("M145 130 L145 96","acc",2.6,"5 4")+pill(160,30,"STOP ONCE","no")+txt(75,140,"stopped car","s w"),"Stopped car before a crosswalk");
  return panels([
    [a,"Someone is crossing","Stop just before the crosswalk and let them cross."],
    [b,"A car is stopped before the crosswalk","Someone may be hidden in front of it. Stop once before you pass beside it."]
  ]);
};

V.doubleov=()=>{
  const base=(slow,ok)=>vroad(220,190,60,100)+`<line x1="110" y1="0" x2="110" y2="190" class="v-dash"/>`+
    (slow?`<rect x="80" y="36" width="10" height="18" rx="3" class="f-paint"/>`:car(85,45,20,32,"paint"))+
    car(135,95,20,32,"mut")+path("M85 120 Q85 100 120 88 L 135 72","mut",2.2,"4 3")+car(85,150,20,32,"acc")+
    (ok?path("M85 132 Q85 118 150 110 L150 40","go",2.6,"5 4")+head(150,30,-90,"go"):path("M85 132 Q90 122 140 116","no",2.6,"5 4")+cross([150,116]))+
    txt(30,48,slow?"moped":"car","s m")+txt(30,98,"overtaking","s m")+txt(30,152,"you","s m");
  return panels([
    [svg(220,190,base(false,false),"Double overtaking"),"The car ahead is overtaking a car","Don't start overtaking: this is double overtaking."],
    [svg(220,190,base(true,true),"Not double overtaking"),"The car ahead is overtaking a moped","Not double overtaking. You may overtake if everything else allows it."]
  ]);
};

V.parkstrip=()=>{
  let s=`<rect width="320" height="190" class="v-bg"/><rect x="20" y="0" width="56" height="190" class="v-sw"/><rect x="76" y="0" width="244" height="190" class="v-rd"/><line x1="76" y1="0" x2="76" y2="190" class="v-wl" stroke-width="2.6"/><line x1="300" y1="0" x2="300" y2="190" class="v-dash"/>`;
  s+=car(66,95,30,58,"acc");
  s+=`<path d="M20 160H51M24 155l-4 5 4 5M47 155l4 5-4 5" class="s-amb" stroke-width="2" fill="none"/>`+txt(36,178,"0.75 m+","s");
  s+=`<path d="M83 95H296M89 89l-6 6 6 6M290 89l6 6-6 6" class="s-go" stroke-width="2.4" fill="none"/>`+pill(190,80,"3.5 m OR MORE","go");
  s+=txt(200,20,"roadway","s w");
  return `<div class="panels one"><div class="panel">${svg(320,190,s,"Parking in a roadside strip")}<p><b>${tr("Parking beside a roadside strip")}</b>${tr("Leave at least 0.75 m on your left inside a wide strip, and at least 3.5 m of road on your right.")}</p></div></div>`;
};

V.railx=()=>{
  const scene=(inner)=>`<rect width="220" height="170" class="v-bg"/><rect x="80" y="0" width="60" height="170" class="v-rd"/><rect x="0" y="40" width="220" height="30" class="v-sw"/>`+
    Array.from({length:11},(_,i)=>`<rect x="${4+i*20}" y="42" width="6" height="26" class="f-mut"/>`).join("")+
    `<line x1="0" y1="48" x2="220" y2="48" class="s-ink" stroke-width="2.5"/><line x1="0" y1="62" x2="220" y2="62" class="s-ink" stroke-width="2.5"/>`+stopLine(80,140,96)+
    `<rect x="148" y="84" width="6" height="22" class="f-ink"/><rect x="149" y="22" width="4" height="64" class="f-no"/><rect x="149" y="30" width="4" height="8" class="f-paint"/><rect x="149" y="50" width="4" height="8" class="f-paint"/>`+inner.s;
  const a=svg(220,170,scene({s:car(110,124,24,38,"acc")+pill(110,160,"1 STOP","no")}),"Stop");
  const b=svg(220,170,scene({s:car(110,124,24,38,"acc")+arrow(96,108,30,108,"amb",2.4)+arrow(124,108,190,108,"amb",2.4)+`<circle cx="110" cy="112" r="6" class="f-amb ${MOTION?"pulse":""}"/>`+pill(110,160,"2 LOOK & LISTEN","amb")}),"Look and listen");
  const c=svg(220,170,scene({s:car(110,40,24,38,"acc")+`<rect x="80" y="2" width="60" height="18" class="zone-go"/>`+path("M110 130 L110 64","go",2.6,"5 4")+pill(110,160,"3 CROSS IN LOW GEAR","go")}),"Cross");
  return panels([
    [a,"1. Stop","Stop before the crossing, even if the barrier is up."],
    [b,"2. Look and listen","Check both ways with your eyes and ears. Open the window."],
    [c,"3. Cross without changing gear","Make sure there is room for your car on the far side."]
  ]);
};

V.breakdown=()=>{
  let s=`<rect width="680" height="190" class="v-bg"/><rect x="0" y="20" width="680" height="96" class="v-rd"/><rect x="0" y="116" width="680" height="26" class="v-rd" opacity=".8"/><line x1="0" y1="68" x2="680" y2="68" class="v-dash"/><line x1="0" y1="116" x2="680" y2="116" class="v-wl"/><line x1="0" y1="150" x2="680" y2="150" class="s-mut" stroke-width="5"/>`;
  s+=car(560,129,56,22,"acc")+[[531,121],[531,137],[589,121],[589,137]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.5" class="f-amb ${MOTION?"blink":""}"/>`).join("");
  s+=`<polygon points="420,121 412,136 428,136" fill="none" stroke="var(--stop)" stroke-width="3"/>`+`<path d="M432 129H526" class="s-mut" stroke-width="1.5" stroke-dasharray="3 3"/>`;
  s+=person(600,176,"ink",.8)+person(620,176,"ink",.8);
  s+=pill(560,104,"HAZARD LIGHTS","amb")+pill(420,104,"WARNING TRIANGLE","no")+pill(500,176,"BEHIND THE GUARDRAIL","go")+txt(90,166,"guardrail","s m");
  s+=mover("M-20 44 L700 44","paint",3.5,12,22)+mover("M-20 92 L700 92","paint",5,12,22);
  return `<div class="wide">${svg(680,190,s,"Breakdown on an expressway")}</div><figcaption>${tr("Hazard lights on, car on the shoulder, warning triangle behind it, and everyone waiting behind the guardrail.")}</figcaption>`;
};

V.evap=()=>{
  let s=`<rect width="320" height="170" class="v-bg"/><rect x="0" y="40" width="320" height="90" class="v-rd"/><line x1="0" y1="85" x2="320" y2="85" class="v-dash"/>`;
  s+=`<defs><linearGradient id="hlA" x1="0" x2="1"><stop offset="0" stop-color="#ffe88a" stop-opacity=".75"/><stop offset="1" stop-color="#ffe88a" stop-opacity="0"/></linearGradient><linearGradient id="hlB" x1="1" x2="0"><stop offset="0" stop-color="#ffe88a" stop-opacity=".75"/><stop offset="1" stop-color="#ffe88a" stop-opacity="0"/></linearGradient></defs>`;
  s+=`<polygon points="60,108 210,90 210,128" fill="url(#hlA)"/><polygon points="262,62 110,46 110,82" fill="url(#hlB)"/>`;
  s+=car(40,108,40,20,"acc")+car(282,62,40,20,"paint");
  s+=person(160,96,"amb",1,` class="${MOTION?"pulse":""}"`)+txt(160,152,"pedestrian between the lights","s m")+txt(40,150,"you","s m");
  return `<div class="panels one"><div class="panel">${svg(320,170,s,"Evaporation effect")}<p><b>${tr("The \"evaporation\" effect")}</b>${tr("Between your headlights and an oncoming car's, a pedestrian can vanish from view. Slow down.")}</p></div></div>`;
};

V.blindspot=()=>{
  let s=`<rect width="260" height="230" class="v-bg"/>`;
  s+=`<path d="M104 70 L60 230 H112 Z" fill="var(--accent)" opacity=".2"/><path d="M156 70 L200 230 H148 Z" fill="var(--accent)" opacity=".2"/>`;
  s+=`<path d="M95 100 L14 124 L14 200 L68 200 Z" class="zone-no"/><path d="M165 100 L246 124 L246 200 L192 200 Z" class="zone-no"/>`;
  s+=`<rect x="108" y="40" width="44" height="80" rx="9" class="f-acc"/><rect x="113" y="56" width="34" height="16" rx="3" class="f-surf"/><rect x="101" y="66" width="7" height="5" rx="1" class="f-ink"/><rect x="152" y="66" width="7" height="5" rx="1" class="f-ink"/>`;
  s+=pill(46,170,"BLIND SPOT","no")+pill(214,170,"BLIND SPOT","no")+txt(130,215,"what the mirrors show","s m")+arrow(130,30,130,8,"ink",2);
  return `<div class="panels one"><div class="panel">${svg(260,230,s,"Mirror blind spots")}<p><b>${tr("Mirror blind spots")}</b>${tr("The red areas don't show in your mirrors. Look over your shoulder before pulling out or changing lanes.")}</p></div></div>`;
};

/* ---------- welcome figures: the test and this guide in pictures ---------- */
const ico=d=>`<svg class="ico" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IC={
  sheet:`<rect x="10" y="6" width="28" height="36" rx="4"/><circle cx="19" cy="18" r="3.5"/><path d="M27 18h6M16 28l6 6M22 28l-6 6M27 31h6"/>`,
  ring:`<circle cx="24" cy="24" r="17" opacity=".25"/><circle cx="24" cy="24" r="17" stroke-dasharray="96.1 106.8" transform="rotate(-90 24 24)"/><path d="M16 25l5 5 11-12"/>`,
  clock:`<circle cx="24" cy="24" r="17"/><path d="M24 13v11l7 5"/>`,
  globe:`<circle cx="24" cy="24" r="17"/><path d="M7 24h34M24 7c6 5 8 11 8 17s-2 12-8 17M24 7c-6 5-8 11-8 17s2 12 8 17"/>`,
  docs:`<path d="M14 6h14l8 8v28H14z"/><path d="M28 6v8h8M19 24h12M19 31h12"/>`,
  eye:`<path d="M5 24c5-9 12-13 19-13s14 4 19 13c-5 9-12 13-19 13S10 33 5 24z"/><circle cx="24" cy="24" r="6"/>`,
  wheel:`<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="4"/><path d="M8 21c5-3 10-4 16-4s11 1 16 4M22 28l-4 12M26 28l4 12"/>`,
  card:`<rect x="5" y="10" width="38" height="28" rx="4"/><circle cx="16" cy="22" r="4"/><path d="M10 32c1-4 4-5 6-5s5 1 6 5M27 20h10M27 27h7"/>`,
  book:`<path d="M6 10c6-2 12-2 18 2 6-4 12-4 18-2v26c-6-2-12-2-18 2-6-4-12-4-18-2z"/><path d="M24 12v26"/>`,
  tick:`<rect x="8" y="8" width="32" height="32" rx="6"/><path d="M15 25l6 6 12-14"/>`,
  warn:`<path d="M24 6L44 40H4z"/><path d="M24 19v10M24 34.5v.5"/>`,
  test:`<rect x="10" y="8" width="28" height="34" rx="4"/><path d="M18 8V5h12v3M16 20l3 3 5-6M16 31l3 3 5-6M28 21h5M28 32h5"/>`,
  light:`<rect x="16" y="4" width="16" height="40" rx="6"/><circle cx="24" cy="13" r="3"/><circle cx="24" cy="24" r="3"/><circle cx="24" cy="35" r="3"/>`,
  sign:`<path d="M6 9h36L24 41z"/>`,
  lines:`<path d="M4 12h40M4 36h40M6 24h8M20 24h8M34 24h8"/>`,
  lane:`<path d="M8 6v36M40 6v36M24 42V14M17 21l7-8 7 8"/>`,
  gauge:`<path d="M7 34a17 17 0 1 1 34 0"/><path d="M24 34l8-12"/><circle cx="24" cy="34" r="2"/>`,
  cross:`<path d="M18 4v14H4M30 4v14h14M18 44V30H4M30 44V30h14"/>`,
  walk:`<circle cx="24" cy="9" r="4"/><path d="M24 15v14M15 22l9-5 9 5M24 29l-7 13M24 29l7 13"/>`,
  pass:`<path d="M15 42V10M9 17l6-7 6 7M33 42V26M27 33l6-7 6 7"/>`,
  park:`<rect x="7" y="7" width="34" height="34" rx="7"/><path d="M19 35V14h7a6 6 0 0 1 0 12h-7"/>`,
  rail:`<path d="M8 8l32 32M40 8L8 40"/><circle cx="24" cy="24" r="4"/>`,
  road:`<path d="M4 42L18 6M44 42L30 6M24 10v5M24 22v6M24 35v7"/>`,
  lamp:`<path d="M20 10a14 14 0 0 0 0 28c4 0 6-6 6-14s-2-14-6-14z"/><path d="M31 14h12M32 24h12M31 34h12"/>`,
  glass:`<path d="M14 6h20l-2 14a8 8 0 0 1-16 0zM24 28v12M17 42h14"/><path d="M6 6l36 36"/>`,
  shield:`<path d="M24 5l16 6v11c0 10-7 17-16 21C15 39 8 32 8 22V11z"/><path d="M17 23l5 5 9-10"/>`,
  aid:`<rect x="6" y="6" width="36" height="36" rx="8"/><path d="M24 14v20M14 24h20"/>`,
  star:`<path d="M24 5l5.6 12 13 1.6-9.6 9 2.5 13L24 34l-11.5 6.6 2.5-13-9.6-9 13-1.6z"/>`,
  play:`<circle cx="24" cy="24" r="17"/><path d="M20 16l12 8-12 8z"/>`,
  tf:`<circle cx="13" cy="24" r="8"/><path d="M28 16l14 16M42 16L28 32"/>`,
  bulb:`<path d="M17 31a12 12 0 1 1 14 0v4H17zM19 41h10"/>`,
  nums:`<text x="24" y="32" text-anchor="middle" font-size="21" font-weight="800" fill="currentColor" stroke="none" font-family="inherit">123</text>`
};
/* Icon for each section, used by the topic grid in the Start card. */
const TICON={test:"test",terms:"book",signals:"light",signs:"sign",markings:"lines",position:"lane",speed:"gauge",junctions:"cross",peds:"walk",overtake:"pass",
  parking:"park",rail:"rail",expwy:"road",conditions:"lamp",law:"glass",duties:"shield",licence:"card",vehicle:"wheel",hazards:"warn",emergency:"aid",new:"star",numbers:"nums"};
const stepper=(items,num)=>`<ol class="stepper${num?" numbered":""}">${items.map(([i,label,sub,here])=>`<li${here?' class="here"':""}><span class="si">${ico(IC[i])}</span><span class="sl"><b>${tr(label)}</b>${sub?`<small>${tr(sub)}</small>`:""}${here?`<em class="here-tag">${tr(here)}</em>`:""}</span></li>`).join("")}</ol>`;
V.glance=()=>`<div class="glance">${[["sheet","50","true/false questions"],["ring","45","correct to pass (90%)"],["clock","30","minutes"],["globe","21","languages"]]
    .map(([i,n,t])=>`<div class="gl">${ico(IC[i])}<b class="num">${n}</b><span>${tr(t)}</span></div>`).join("")}</div>`+
  `<p class="vsub">${tr("Where this test fits")}</p>`+
  stepper([["docs","Documents"],["eye","Eye test"],["test","Knowledge test","","This guide"],["wheel","Driving test"],["card","Japanese licence"]])+
  `<figcaption>${tr("Licence holders from some countries skip both tests. Ask your licence centre.")}</figcaption>`;
V.howto=()=>stepper([["book","Read one section"],["tick","Tick Studied"],["warn","Review the traps and numbers"],["test","Take the mock test","Aim for 48 or more"]],1)+
  `<p class="vsub">${tr("What the colours mean")}</p>`+
  `<div class="ckey"><div class="ckc ck-r"><b>${tr("Rules")}</b><span>${tr("The normal rule.")}</span></div><div class="ckc ck-e"><b>${tr("Exceptions")}</b><span>${tr("When the rule doesn't apply.")}</span></div><div class="ckc ck-t"><b>${tr("Exam traps")}</b><span>${tr("The detail that questions twist.")}</span></div></div>`;
V.tricks=()=>{const sw=`<svg class="sw" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/></svg>`;
  return `<p class="vlead">${tr("The test swaps one detail. Watch for these pairs.")}</p><div class="pairs">${
    [["Left","Right"],["Uphill","Downhill"],["Stopping","Parking"],["Overtaking","Passing"],["Drive slowly","Stop"],["May","Must"]]
      .map(([a,b])=>`<span class="pair"><b>${tr(a)}</b>${sw}<b>${tr(b)}</b></span>`).join("")}<span class="pair"><b class="num" dir="ltr">5 m</b>${sw}<b class="num" dir="ltr">10 m</b>${sw}<b class="num" dir="ltr">30 m</b></span></div>`;};
/* These three go in front of the text groups of the first section, so a newcomer sees pictures first. */
[["test",0,"glance","The test at a glance"],["test",1,"howto","How to study with this guide"],["test",2,"tricks","One changed word makes it false"]].forEach(([id,gi,viz,title])=>{
  const g=document.querySelectorAll(`#${id} > .grp`)[gi];if(!g)return;
  g.insertAdjacentHTML("beforebegin",`<figure class="viz welcome" data-viz="${viz}"><span class="ttl">${tr(title)}</span></figure>`);
});

/* ---------- more illustrations (v3): lanes, limits, bicycles, alcohol, hazards, accidents ---------- */
V.lanes=()=>{
  const lane=(x,h)=>`<line x1="${x}" y1="0" x2="${x}" y2="${h}" class="v-dash"/>`;
  const edge=(x,h)=>`<line x1="${x}" y1="0" x2="${x}" y2="${h}" class="v-wl"/>`;
  const a=svg(220,190,`<rect width="220" height="190" class="v-bg"/><rect x="50" y="0" width="120" height="190" class="v-rd"/>`+edge(50,190)+edge(170,190)+lane(110,150)+
    car(80,92,24,40,"mut")+mover("M140 200 L140 -20","acc",3.2,13,22)+arrow(140,128,140,96,"acc",2.6)+
    pill(80,170,"drive","go",56)+pill(140,170,"overtake","acc",56),"Two lanes your way");
  const b=svg(220,190,`<rect width="220" height="190" class="v-bg"/><rect x="35" y="0" width="150" height="190" class="v-rd"/>`+edge(35,190)+edge(185,190)+lane(85,150)+lane(135,150)+
    car(60,104,22,36,"mut")+car(110,70,22,36,"mut")+mover("M160 200 L160 -20","acc",3.6,12,20)+
    `<rect x="136" y="0" width="48" height="150" fill="var(--accent)" opacity=".12"/>`+
    pill(85,170,"drive","go",96)+pill(160,170,"overtake","acc",46),"Three or more lanes");
  return panels([
    [a,"Two lanes your way","Drive in the left lane. Use the right lane to overtake or turn right."],
    [b,"Three or more lanes","Keep the rightmost lane free for overtaking. Slower vehicles keep left."]
  ]);
};
V.limits=()=>{
  const max=n=>svg(80,80,`<circle cx="40" cy="40" r="37" fill="#fff"/><circle cx="40" cy="40" r="35" fill="#d7262f"/><circle cx="40" cy="40" r="27" fill="#fff"/><text x="40" y="${n.length>2?50:52}" text-anchor="middle" font-size="${n.length>2?26:34}" font-weight="800" fill="#1d4fa5" font-family="Overpass,system-ui,sans-serif">${n}</text>`,"sign");
  const min=n=>svg(80,80,`<circle cx="40" cy="40" r="37" fill="#fff"/><circle cx="40" cy="40" r="35" fill="#1d4fa5"/><text x="40" y="50" text-anchor="middle" font-size="32" font-weight="800" fill="#fff" font-family="Overpass,system-ui,sans-serif">${n}</text><line x1="22" y1="58" x2="58" y2="58" stroke="#fff" stroke-width="4"/>`,"sign");
  return `<div class="signs">${[[max("60"),"Road with a center line",""],[max("30"),"Road with no center line","New 2026"],[max("100"),"Expressway",""],[min("50"),"Expressway minimum",""],[max("30"),"Moped",""]]
    .map(([g,n,d])=>`<div class="sign">${g}<p><b>${tr(n)}</b>${d?`<span class="tag">${tr(d)}</span>`:""}</p></div>`).join("")}</div>`;
};
V.bikepass=()=>{
  const road=`<rect width="220" height="180" class="v-bg"/><rect x="40" y="0" width="140" height="180" class="v-rd"/><line x1="40" y1="0" x2="40" y2="180" class="v-wl"/><line x1="110" y1="0" x2="110" y2="180" class="v-dash"/>`;
  const gap=(x1,x2,c)=>`<line x1="${x1}" y1="92" x2="${x2}" y2="92" class="s-${c}" stroke-width="2.6"/><line x1="${x1}" y1="85" x2="${x1}" y2="99" class="s-${c}" stroke-width="2.6"/><line x1="${x2}" y1="85" x2="${x2}" y2="99" class="s-${c}" stroke-width="2.6"/>`;
  const a=svg(220,180,road+cyclist(54,92,.95)+car(94,96,24,40,"acc")+gap(65,81,"go")+arrow(94,66,94,38,"acc",2.6)+pill(110,160,"about 1 m","go"),"Enough space");
  const b=svg(220,180,road+cyclist(54,92,.95)+car(82,96,24,40,"acc")+gap(65,69,"no")+car(134,60,24,40,"mut")+pill(110,160,"20–30 km/h","no"),"Not enough space");
  return panels([
    [a,"Enough space","Keep about 1 m beside the bicycle as you pass."],
    [b,"Not enough space","Slow to about 20–30 km/h to pass. The horn does not replace this."]
  ]);
};
V.alcohol=()=>`<div class="alc">${[["< 0.15 mg/L","a0","Still not allowed",""],["0.15 – 0.25 mg/L","a1","13 points",""],["≥ 0.25 mg/L","a2","25 points","Licence revoked"]]
    .map(([h,c,t,u])=>`<div class="alc-c ${c}"><span class="num" dir="ltr">${h}</span><b>${tr(t)}</b>${u?`<small>${tr(u)}</small>`:""}</div>`).join("")}`+
  `<div class="alc-c a3"><span>${tr("Drunk: unable to drive normally")}</span><b>${tr("35 points")}</b><small>${tr("Licence revoked")}</small></div></div>`;
V.hazards=()=>{
  const road=`<rect width="220" height="180" class="v-bg"/><rect x="50" y="0" width="120" height="180" class="v-rd"/><line x1="110" y1="0" x2="110" y2="180" class="v-dash"/>`;
  const warn=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0 -12L12 9H-12Z" fill="var(--stop)"/><path d="M0 -5V3M0 6.2v.6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></g>`;
  const a=svg(220,180,road+person(24,62,"amb",.9)+path("M34 60 L70 60","amb",2.2,"4 4")+walker("M40 74 L96 74",2.6)+car(82,132,24,40,"acc")+warn(82,96),"A ball rolls out");
  const b=svg(220,180,road+`<rect x="56" y="44" width="34" height="74" rx="5" class="f-mut" stroke="rgba(0,0,0,.3)"/><rect x="60" y="50" width="26" height="10" rx="2" fill="rgba(14,22,40,.6)"/><rect x="60" y="102" width="26" height="8" rx="2" fill="rgba(14,22,40,.5)"/>`+
    person(73,30,"amb",.8,` opacity=".6"`)+walker("M73 30 L150 30",3)+car(134,140,24,40,"acc")+path("M134 116 L134 60","acc",2.6,"5 4")+warn(134,44),"A bus at a stop");
  const c=svg(220,180,road+car(66,60,22,38,"mut")+car(66,120,22,38,"mut")+`<path d="M77 108 L96 100" class="s-ink" stroke-width="3.4" stroke-linecap="round"/>`+
    person(48,92,"amb",.7,` opacity=".7"`)+car(126,150,24,40,"acc")+path("M126 126 L126 70","acc",2.6,"5 4")+warn(100,82),"Parked cars");
  return panels([
    [a,"A ball rolls out","A child may run after it. Slow down and be ready to stop."],
    [b,"A bus at a stop","People may cross in front of or behind it. Slow down and leave space."],
    [c,"Parked cars","A door may open or someone may step out. Keep space and slow down."]
  ]);
};
V.accident=()=>stepper([["sign","Stop at once"],["warn","Prevent a second accident","Hazard lights and warning triangle"],["aid","Help the injured","Ambulance: 119"],["shield","Report to the police","Police: 110, for every accident"]],1);
[["position",1,"lanes","Which lane to use"],["speed",0,"limits","Speed limits when there is no sign"],["peds",2,"bikepass","Passing a bicycle"],
 ["law",0,"alcohol","Alcohol: breath level and points"],["emergency",1,"accident","After an accident"]].forEach(([id,gi,viz,title])=>{
  const g=document.querySelectorAll(`#${id} > .grp`)[gi];if(!g)return;
  g.insertAdjacentHTML("afterend",`<figure class="viz" data-viz="${viz}"><span class="ttl">${tr(title)}</span></figure>`);
});
{const hz=document.querySelector("#hazards > .intro");if(hz)hz.insertAdjacentHTML("afterend",`<figure class="viz" data-viz="hazards"><span class="ttl">${tr("Expect the worst")}</span></figure>`);}

/* Place the extra figures after a group inside a section (by section id and group index). */
[["terms",0,"slowstop","Drive slowly, stop, stopping and parking"],["peds",0,"crosswalk","At a crosswalk"],["overtake",1,"doubleov","Double overtaking"],
 ["parking",3,"parkstrip","Where to park"],["rail",0,"railx","Railway crossing: three steps"],["expwy",4,"breakdown","Breakdown on an expressway"],
 ["conditions",0,"evap","Headlights at night"],["vehicle",1,"blindspot","Blind spots"]].forEach(([id,gi,viz,title])=>{
  const g=document.querySelectorAll(`#${id} > .grp`)[gi];if(!g)return;
  g.insertAdjacentHTML("afterend",`<figure class="viz" data-viz="${viz}"><span class="ttl">${tr(title)}</span></figure>`);
});

document.querySelectorAll("[data-viz]").forEach(el=>{const f=V[el.dataset.viz];if(f)el.insertAdjacentHTML("beforeend",f());});
document.querySelectorAll(".brow").forEach((b,i)=>b.style.setProperty("--i",i));
/* Keep every label pill inside its drawing (translations can be longer than English). */
const fitPills=(root=document)=>root.querySelectorAll(".viz svg").forEach(sv=>{const W=sv.viewBox.baseVal.width;sv.querySelectorAll("g.pill").forEach(g=>{
  if(g.dataset.fit)return;g.dataset.fit="1";
  const r=g.querySelector("rect"),x=+r.getAttribute("x"),w=+r.getAttribute("width");let dx=0;
  if(w>W-4){const k=(W-4)/w;g.setAttribute("transform",`translate(${f1(2-x*k)} 0) scale(${k.toFixed(3)} 1)`);return;}
  if(x<2)dx=2-x;else if(x+w>W-2)dx=W-2-(x+w);if(dx)g.setAttribute("transform",`translate(${f1(dx)} 0)`);});});
/* Same for plain diagram labels: nudge them inside the drawing, or squeeze them if they are wider than it. */
const fitLabels=(root=document)=>root.querySelectorAll(".viz svg").forEach(sv=>{const W=sv.viewBox.baseVal.width;sv.querySelectorAll("text.vt").forEach(t=>{
  if(t.closest("g.pill")||t.dataset.fit)return;let b;try{b=t.getBBox();}catch(e){return;}if(!b.width)return;t.dataset.fit="1";
  const x=+t.getAttribute("x");if(b.width>W-6){t.setAttribute("textLength",W-6);t.setAttribute("lengthAdjust","spacingAndGlyphs");t.setAttribute("x",W/2);t.setAttribute("text-anchor","middle");return;}
  if(b.x<3)t.setAttribute("x",f1(x+3-b.x));else if(b.x+b.width>W-3)t.setAttribute("x",f1(x-(b.x+b.width-(W-3))));});});
fitPills();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>fitLabels());else fitLabels();
/* The mock test reuses these drawings: it sets window.GK_DIAGRAMS_ONLY before loading this file,
   so the rulebook study tools below don't run there. */
/* ---------- offline support: register the service worker and save this page and its sister page ---------- */
if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost")){
  const mf=document.querySelector('link[rel="manifest"]');
  if(mf)addEventListener("load",()=>{navigator.serviceWorker.register(new URL("sw.js",mf.href).href).then(()=>navigator.serviceWorker.ready).then(reg=>{
    const pages=[location.pathname,...[...document.querySelectorAll(".navlinks a")].map(a=>a.href)];
    if(reg.active)reg.active.postMessage({save:[...new Set(pages)]});}).catch(()=>{});});
}
/* ---------- skip link and share (used by the rulebook and the mock test) ---------- */
const SHARE_ICON=`<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="15" cy="4.5" r="2.3"/><circle cx="5" cy="10" r="2.3"/><circle cx="15" cy="15.5" r="2.3"/><path d="M7 9l6-3.4M7 11l6 3.4"/></svg>`;
/* Opens the phone's share sheet where there is one; otherwise copies the link. `say` shows a short message. */
function shareLink(say){const url=location.origin+location.pathname,title=document.title;
  if(navigator.share){navigator.share({title,url}).catch(()=>{});return;}
  const done=()=>say(tr("Link copied"));if(navigator.clipboard)navigator.clipboard.writeText(url).then(done,()=>prompt("",url));else prompt("",url);}
function addSkipLink(target){if(document.querySelector(".skip")||!document.getElementById(target))return;
  document.body.insertAdjacentHTML("afterbegin",`<a class="skip" href="#${target}">${tr("Skip to content")}</a>`);
  const el=document.getElementById(target);if(!el.hasAttribute("tabindex"))el.setAttribute("tabindex","-1");}
window.GKV={V,fit:root=>{fitPills(root);fitLabels(root);},ico,IC,stepper,shareLink,addSkipLink,SHARE_ICON};
if(window.GK_DIAGRAMS_ONLY)return;

/* Reveal blocks as they scroll into view */
if(MOTION&&"IntersectionObserver" in window){
  document.documentElement.classList.add("anim");
  const rv=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");rv.unobserve(e.target);}}),{rootMargin:"0px 0px -8% 0px"});
  document.querySelectorAll(".grp,.viz,.traps,.intro,.luck").forEach(el=>{el.classList.add("reveal");rv.observe(el);});
}

/* ---------- rules, counts, studied ---------- */
document.querySelectorAll("ul.rules>li, ol.rules>li, table.rt tbody tr, .callout").forEach(e=>e.classList.add("r"));
const KEY="gaimen-rulebook-v1";
let st={};try{st=JSON.parse(localStorage.getItem(KEY)||"{}")||{};}catch(e){st={};}
const saveSt=()=>{try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}};
const secs=[...document.querySelectorAll(".sec")];
const toc=document.getElementById("tocList");
secs.forEach(s=>{
  const n=s.querySelectorAll(".r").length,ex=s.querySelectorAll("li.ex").length,tp=s.querySelectorAll(".callout.trap").length;
  const h2=s.querySelector("h2"),hd=document.createElement("div"),left=document.createElement("div");
  hd.className="sec-h";h2.replaceWith(hd);
  left.innerHTML=`<p class="meta">${tr(n===1?"{n} rule":"{n} rules",{n})}${ex?" · "+tr(ex===1?"{n} exception":"{n} exceptions",{n:ex}):""}${tp?" · "+tr(tp===1?"{n} trap":"{n} traps",{n:tp}):""}</p>`;
  left.appendChild(h2);hd.appendChild(left);
  hd.insertAdjacentHTML("beforeend",`<label class="studied" for="st-${s.id}"><input type="checkbox" id="st-${s.id}"${st[s.id]?" checked":""}> ${tr("Studied")}</label>`);
  toc.insertAdjacentHTML("beforeend",`<li><a href="#${s.id}" data-id="${s.id}"><span class="ck"></span><span>${s.dataset.short}</span><span class="n">${n}</span></a></li>`);
});
const total=document.querySelectorAll(".r").length,exc=document.querySelectorAll("li.ex").length,figs=document.querySelectorAll(".viz").length;
document.getElementById("stat").innerHTML=tr("<b>{rules}</b> rules · <b>{ex}</b> exceptions · <b>{figs}</b> diagrams",{rules:total,ex:exc,figs});
document.getElementById("tocCount").textContent=tr("{n} sections",{n:secs.length});
function refresh(){let d=0;secs.forEach(s=>{const on=!!st[s.id];if(on)d++;const a=toc.querySelector(`[data-id="${s.id}"]`);a.classList.toggle("done",on);});
  document.getElementById("studiedTxt").innerHTML=tr("<b>{d}</b> of {n} sections studied",{d,n:secs.length});document.getElementById("bar").style.width=(d/secs.length*100)+"%";}
document.querySelectorAll(".studied input").forEach(i=>i.addEventListener("change",()=>{st[i.id.slice(3)]=i.checked;saveSt();refresh();}));
refresh();

/* ---------- contents on small screens ---------- */
const tocEl=document.getElementById("toc"),mq=window.matchMedia("(max-width:920px)");
const syncToc=()=>{tocEl.open=!mq.matches;};syncToc();
if(mq.addEventListener) mq.addEventListener("change",syncToc); else if(mq.addListener) mq.addListener(syncToc);
toc.addEventListener("click",e=>{if(e.target.closest("a")&&mq.matches) tocEl.open=false;});

/* ---------- scroll spy ---------- */
if("IntersectionObserver" in window){
  const io=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting){toc.querySelectorAll("a").forEach(a=>a.classList.toggle("on",a.dataset.id===en.target.id));}});},{rootMargin:"-30% 0px -60% 0px"});
  secs.forEach(s=>io.observe(s));
}
const back=document.getElementById("back");
back.hidden=false;const showBack=()=>back.classList.toggle("show",window.scrollY>900);showBack();
window.addEventListener("scroll",showBack,{passive:true});
back.addEventListener("click",()=>window.scrollTo({top:0}));

/* ---------- open at a linked section ---------- */
const jump=()=>{const id=decodeURIComponent(location.hash.slice(1));const el=id&&document.getElementById(id);if(el)el.scrollIntoView({behavior:"instant",block:"start"});};
window.addEventListener("hashchange",jump);setTimeout(jump,60);

/* ---------- search, filters and highlights ---------- */
const q=document.getElementById("q"),clear=document.getElementById("clear"),hits=document.getElementById("hits");
const items=[...document.querySelectorAll(".r")],groups=[...document.querySelectorAll(".grp, .traps")],extras=[...document.querySelectorAll(".viz, .intro")];
let mode="all";
const orig=new Map();
const unmark=()=>{orig.forEach((h,el)=>{el.innerHTML=h;});orig.clear();};
const esc=t=>t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
function mark(el,terms){
  if(!orig.has(el))orig.set(el,el.innerHTML);
  const re=new RegExp("("+terms.map(esc).join("|")+")","gi"),w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[];
  while(w.nextNode())nodes.push(w.currentNode);
  nodes.forEach(n=>{const v=n.nodeValue;re.lastIndex=0;if(!re.test(v))return;re.lastIndex=0;
    const f=document.createDocumentFragment();let last=0,m;
    while((m=re.exec(v))){f.append(v.slice(last,m.index));const k=document.createElement("mark");k.textContent=m[0];f.append(k);last=m.index+m[0].length;if(!m[0].length)re.lastIndex++;}
    f.append(v.slice(last));n.replaceWith(f);});
}
const inMode=i=>mode==="all"||(mode==="ex"&&i.matches("li.ex"))||(mode==="trap"&&i.matches(".callout.trap"));
function run(){
  unmark();
  const v=q.value.trim().toLowerCase();clear.hidden=!v;
  const filtering=!!v||mode!=="all";
  document.documentElement.classList.toggle("filtering",filtering);
  if(!filtering){items.forEach(i=>i.hidden=false);groups.forEach(g=>g.hidden=false);secs.forEach(s=>s.hidden=false);extras.forEach(x=>x.hidden=false);hits.textContent="";return;}
  const terms=v?v.split(/\s+/):[];let n=0;
  items.forEach(i=>{const t=i.textContent.toLowerCase(),m=inMode(i)&&terms.every(w=>t.includes(w));i.hidden=!m;if(m){n++;if(terms.length)mark(i,terms);}});
  extras.forEach(x=>x.hidden=true);
  groups.forEach(g=>g.hidden=!g.querySelector(".r:not([hidden])"));
  secs.forEach(s=>s.hidden=!s.querySelector(".r:not([hidden])"));
  if(!n){hits.textContent=tr("No rules match. Try a shorter word, such as \"cross\" or \"10 m\".");return;}
  hits.textContent=v?tr(n===1?"{n} matching rule. Clear the search to see diagrams again.":"{n} matching rules. Clear the search to see diagrams again.",{n})
    :tr(mode==="trap"?"Showing {n} exam traps.":"Showing {n} exceptions.",{n})+" "+tr("Choose \"All rules\" to see everything again.");
}
q.addEventListener("input",run);
/* "/" jumps to the search box, as on many sites (not while typing somewhere else) */
document.addEventListener("keydown",e=>{if(e.key!=="/"||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;e.preventDefault();q.focus();q.select();});
q.addEventListener("keydown",e=>{if(e.key==="Escape"&&q.value){q.value="";run();}});
clear.addEventListener("click",()=>{q.value="";run();q.focus();});

/* Filter chips: everything / exceptions only / exam traps only */
const nTrap=document.querySelectorAll(".callout.trap").length;
hits.insertAdjacentHTML("beforebegin",`<div class="chips" role="group" aria-label="${tr("Show")}">`+
  [["all",tr("All rules"),total],["ex",tr("Exceptions"),exc],["trap",tr("Exam traps"),nTrap]].map(([m,l,c])=>`<button type="button" data-mode="${m}" aria-pressed="${m==="all"}">${l} <span class="num">${c}</span></button>`).join("")+`</div>`);
const chips=[...document.querySelectorAll(".chips button")];
function setMode(m,scroll){mode=m;chips.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mode===m)));run();if(scroll){const f=document.querySelector(".sec:not([hidden])");if(f)f.scrollIntoView({block:"start"});}}
chips.forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.mode,true)));

/* ---------- helpers for the study tools ---------- */
const store={get:k=>{try{return localStorage.getItem(k);}catch(e){return null;}},set:(k,v)=>{try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}}};
const toast=(()=>{const t=document.createElement("div");t.className="toast";t.setAttribute("role","status");t.setAttribute("aria-live","polite");document.body.appendChild(t);let h;
  return msg=>{t.textContent=msg;t.classList.add("show");clearTimeout(h);h=setTimeout(()=>t.classList.remove("show"),1800);};})();
{const lk=document.querySelector(".luck");if(lk){lk.insertAdjacentHTML("beforeend",`<p><button type="button" class="btn share-btn">${SHARE_ICON}<span>${tr("Share this guide")}</span></button></p>`);
  lk.querySelector(".share-btn").addEventListener("click",()=>shareLink(toast));}}
const ICON={
  link:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8.5 11.5a3.5 3.5 0 0 0 5 0l2.5-2.5a3.5 3.5 0 0 0-5-5l-1 1M11.5 8.5a3.5 3.5 0 0 0-5 0L4 11a3.5 3.5 0 0 0 5 5l1-1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  search:'<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M13 13l5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  list:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 5h10M7 10h10M7 15h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="3.5" cy="5" r="1.4" fill="currentColor"/><circle cx="3.5" cy="10" r="1.4" fill="currentColor"/><circle cx="3.5" cy="15" r="1.4" fill="currentColor"/></svg>',
  next:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
const nameOf=s=>s.dataset.short;
const studiedCount=()=>secs.filter(s=>st[s.id]).length;
const goTo=el=>{el.scrollIntoView({block:"start"});if(history.replaceState)history.replaceState(null,"","#"+el.id);};

/* ---------- copy a link to any section ---------- */
secs.forEach(s=>{const hd=s.querySelector(".sec-h");if(!hd)return;
  hd.insertAdjacentHTML("beforeend",`<button type="button" class="copy" title="${tr("Copy link to this section")}" aria-label="${tr("Copy link to this section")}">${ICON.link}</button>`);
  const tools=document.createElement("div");tools.className="sec-tools";hd.querySelectorAll(".studied,.copy").forEach(x=>tools.appendChild(x));hd.appendChild(tools);
  hd.querySelector(".copy").addEventListener("click",()=>{const u=location.origin+location.pathname+"#"+s.id;
    const done=()=>toast(tr("Link copied"));if(navigator.clipboard)navigator.clipboard.writeText(u).then(done,()=>prompt("",u));else prompt("",u);});
});

/* ---------- "mark as studied and go to the next section" ---------- */
const markStudied=s=>{if(st[s.id])return;st[s.id]=true;saveSt();const i=document.getElementById("st-"+s.id);if(i)i.checked=true;refreshAll();toast(tr("Marked as studied"));};
secs.forEach((s,i)=>{const nx=secs[i+1],b=document.createElement("div");b.className="sec-next";
  b.innerHTML=`<button type="button" class="btn ${nx?"pri":""}"></button>`;s.appendChild(b);
  b.querySelector("button").addEventListener("click",()=>{markStudied(s);if(nx)goTo(nx);else window.scrollTo({top:0});});});
function paintNext(){secs.forEach((s,i)=>{const nx=secs[i+1],btn=s.querySelector(".sec-next button");if(!btn)return;
  btn.innerHTML=nx?`<span>${st[s.id]?tr("Next: {name}",{name:nameOf(nx)}):tr("Mark as studied and go to next: {name}",{name:nameOf(nx)})}</span>${ICON.next}`
                  :`<span>${st[s.id]?tr("Back to top"):tr("Mark as studied")}</span>`;});}

/* ---------- start / welcome-back card ---------- */
const start=document.createElement("section");start.className="start";start.setAttribute("aria-label",tr("Start here"));
document.getElementById("main").prepend(start);
function paintStart(){const d=studiedCount(),N=secs.length,next=secs.find(s=>!st[s.id]),last=document.getElementById(store.get("gaimen-last")||"");
  const fresh=!d&&!last;let title,text,go;
  if(fresh){title=tr("Start here");text=tr("Read one section at a time and tick Studied when you finish it. Before your test, review the exam traps and the numbers cheat sheet.");go=`<a class="btn pri" href="#${secs[0].id}">${tr("Start from the beginning")}${ICON.next}</a>`;}
  else if(next){title=tr("Welcome back!");text=tr("<b>{d}</b> of {n} sections studied",{d,n:N});go=`<a class="btn pri" href="#${next.id}">${tr("Continue: {name}",{name:nameOf(next)})}${ICON.next}</a>`;}
  else{title=tr("Welcome back!");text=tr("You've studied every section. Review the exam traps once more before your test.");go="";}
  start.innerHTML=`<div class="start-txt"><p class="start-k">${title}</p><p>${text}</p>${fresh?"":`<div class="start-bar" aria-hidden="true"><i style="width:${(d/N*100).toFixed(1)}%"></i></div>`}</div>`+
    `<div class="start-btns">${go}<button type="button" class="btn" data-go-mode="trap">${tr("Review exam traps")}</button><a class="btn" href="#numbers">${tr("Numbers cheat sheet")}</a></div>`+
    `<nav class="topics" aria-label="${tr("Pick a topic")}"><p class="vsub">${tr("Pick a topic")}</p><div class="tgrid">${secs.map(x=>`<a href="#${x.id}"${st[x.id]?' class="done"':""}>${ico(IC[TICON[x.id]]||IC.book)}<span>${nameOf(x)}</span></a>`).join("")}</div></nav>`;
  start.querySelector("[data-go-mode]").addEventListener("click",()=>{setMode("trap",true);});}

/* ---------- reset ticks ---------- */
const studiedTxt=document.getElementById("studiedTxt");
const reset=document.createElement("button");reset.type="button";reset.className="reset";reset.textContent=tr("Reset ticks");
studiedTxt.parentElement.after(reset);
reset.addEventListener("click",()=>{if(!confirm(tr("Clear all your Studied ticks?")))return;st={};saveSt();document.querySelectorAll(".studied input").forEach(i=>i.checked=false);store.set("gaimen-last",null);refreshAll();toast(tr("Ticks cleared"));});

/* ---------- text size ---------- */
const SIZES=[.9,1,1.1,1.2,1.32];let fs=+(store.get("gaimen-fs")||1);if(!SIZES.includes(fs))fs=1;
const applyFs=()=>{document.documentElement.style.fontSize=fs===1?"":(fs*100)+"%";};applyFs();
document.querySelector(".ctrls").insertAdjacentHTML("afterbegin",`<div class="fsz" role="group" aria-label="${tr("Text size")}"><button type="button" data-fs="-1" aria-label="${tr("Smaller text")}" title="${tr("Smaller text")}">A<small>−</small></button><button type="button" data-fs="1" aria-label="${tr("Larger text")}" title="${tr("Larger text")}">A<small>+</small></button></div>`);
document.querySelectorAll("[data-fs]").forEach(b=>b.addEventListener("click",()=>{const i=SIZES.indexOf(fs)+ +b.dataset.fs;if(i<0||i>=SIZES.length)return;fs=SIZES[i];store.set("gaimen-fs",fs===1?null:fs);applyFs();}));

/* ---------- sticky top bar ---------- */
const logo=document.querySelector(".brand .logo");
const bar=document.createElement("div");bar.className="appbar";bar.innerHTML=
  `<div class="appbar-in"><a class="ab-brand" href="#top" aria-label="${tr("Back to top")}">${logo?logo.outerHTML:""}<span class="ab-sec"></span></a>`+
  `<div class="ab-tools"><span class="ab-prog" title="${tr("<b>{d}</b> of {n} sections studied",{d:0,n:secs.length}).replace(/<[^>]+>/g,"")}"></span>`+
  `<button type="button" class="ab-btn" data-ab="search" aria-label="${tr("Search")}" title="${tr("Search")}">${ICON.search}</button>`+
  `<button type="button" class="ab-btn ab-toc" data-ab="toc" aria-label="${tr("Contents")}">${ICON.list}<span>${tr("Contents")}</span></button></div></div>`+
  `<div class="ab-line" aria-hidden="true"><i></i></div>`;
document.body.prepend(bar);
const hdr=document.querySelector("header.band");hdr.id=hdr.id||"top";
const abSec=bar.querySelector(".ab-sec"),abProg=bar.querySelector(".ab-prog"),abLine=bar.querySelector(".ab-line i");
if("IntersectionObserver" in window){new IntersectionObserver(es=>es.forEach(e=>bar.classList.toggle("show",!e.isIntersecting)),{rootMargin:"-40px 0px 0px 0px"}).observe(hdr);}
const onScroll=()=>{const h=document.documentElement.scrollHeight-innerHeight;abLine.style.width=(h>0?Math.min(100,scrollY/h*100):0)+"%";};
addEventListener("scroll",onScroll,{passive:true});onScroll();
bar.querySelector("[data-ab=search]").addEventListener("click",()=>{window.scrollTo({top:0});setTimeout(()=>q.focus({preventScroll:true}),250);});
document.addEventListener("keydown",e=>{if(e.key==="/"&&!/input|textarea|select/i.test(document.activeElement.tagName)){e.preventDefault();window.scrollTo({top:0});q.focus({preventScroll:true});}});

/* Contents as a sheet (handy on phones, where the list is far away once you scroll) */
const sheet=document.createElement("div");sheet.className="sheet";sheet.hidden=true;
sheet.innerHTML=`<div class="sheet-bg"></div><div class="sheet-in" role="dialog" aria-modal="true" aria-label="${tr("Contents")}"><div class="sheet-h"><b>${tr("Contents")}</b><button type="button" class="ab-btn sheet-x" aria-label="${tr("Close")}">✕</button></div><ol class="sheet-list"></ol></div>`;
document.body.appendChild(sheet);
const openSheet=()=>{sheet.querySelector(".sheet-list").innerHTML=toc.innerHTML;sheet.hidden=false;document.documentElement.classList.add("noscroll");(sheet.querySelector("a.on")||sheet.querySelector("a")).focus();};
const closeSheet=()=>{sheet.hidden=true;document.documentElement.classList.remove("noscroll");};
bar.querySelector("[data-ab=toc]").addEventListener("click",openSheet);
sheet.addEventListener("click",e=>{if(e.target.closest(".sheet-bg,.sheet-x,a"))closeSheet();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!sheet.hidden)closeSheet();});

/* Remember where the reader is, and show it in the top bar */
if("IntersectionObserver" in window){const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){abSec.textContent=nameOf(e.target);store.set("gaimen-last",e.target.id);}}),{rootMargin:"-30% 0px -60% 0px"});secs.forEach(s=>spy.observe(s));}

/* ---------- suggest a translation that matches the browser language ---------- */
(function(){const SUGGEST={en:"This guide is also available in English",ja:"このガイドは日本語でも読めます",zh:"本指南有中文版",ko:"이 가이드는 한국어로도 읽을 수 있습니다",vi:"Hướng dẫn này có bản tiếng Việt",id:"Panduan ini tersedia dalam Bahasa Indonesia",ne:"यो गाइड नेपालीमा पनि उपलब्ध छ",tl:"Mayroon ding Tagalog na bersyon ang gabay na ito",th:"คู่มือนี้มีฉบับภาษาไทย",my:"ဤလမ်းညွှန်ကို မြန်မာဘာသာဖြင့်လည်း ဖတ်နိုင်ပါသည်",km:"មគ្គុទ្ទេសក៍នេះមានជាភាសាខ្មែរ",mn:"Энэ гарын авлага монгол хэлээр бас бий",si:"මෙම මාර්ගෝපදේශය සිංහලෙන්ද ඇත",hi:"यह गाइड हिन्दी में भी उपलब्ध है",ur:"یہ گائیڈ اردو میں بھی دستیاب ہے",fa:"این راهنما به فارسی هم موجود است",ar:"هذا الدليل متوفر أيضًا باللغة العربية",es:"Esta guía también está en español",pt:"Este guia também está em português",ru:"Это руководство есть и на русском языке",uk:"Цей посібник є і українською мовою"};
  const cur=(document.documentElement.lang||"en").split("-")[0];if(store.get("gaimen-lang-hint"))return;
  const links=[...document.querySelectorAll(".lang a[hreflang]")];const want=(navigator.languages||[navigator.language||""]).map(l=>(l||"").toLowerCase().split("-")[0]).filter(Boolean);
  if(!want.length||want[0]===cur)return;
  const a=links.find(l=>l.getAttribute("hreflang").split("-")[0]===want[0]);if(!a||!SUGGEST[want[0]])return;
  const b=document.createElement("div");b.className="hint";b.setAttribute("lang",a.getAttribute("hreflang"));b.setAttribute("dir",a.getAttribute("dir")||"ltr");
  b.innerHTML=`<a href="${a.getAttribute("href")}">${SUGGEST[want[0]]} →</a><button type="button" aria-label="${tr("Close")}">✕</button>`;
  hdr.before(b);b.querySelector("button").addEventListener("click",()=>{store.set("gaimen-lang-hint","1");b.remove();});
  b.querySelector("a").addEventListener("click",()=>store.set("gaimen-lang-hint","1"));})();

/* ---------- keep everything in sync with the ticks ---------- */
function refreshAll(){refresh();paintStart();paintNext();const d=studiedCount();abProg.innerHTML=`<b>${d}</b>/${secs.length}`;reset.hidden=!d;}
document.querySelectorAll(".studied input").forEach(i=>i.addEventListener("change",refreshAll));
refreshAll();

/* ---------- theme switch (Auto / Light / Dark) ---------- */
const TKEY="gaimen-theme",root=document.documentElement,tBtns=[...document.querySelectorAll("[data-theme-set]")];
const metaTheme=[...document.querySelectorAll('meta[name="theme-color"]')];
function applyTheme(t){
  if(t==="light"||t==="dark") root.setAttribute("data-theme",t); else root.removeAttribute("data-theme");
  tBtns.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.themeSet===(t||"system"))));
  const dark=t==="dark"||(t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);
  metaTheme.forEach(m=>{m.removeAttribute("media");m.content=dark?"#123166":"#17418a";});
}
let saved="system";try{saved=localStorage.getItem(TKEY)||"system";}catch(e){}
applyTheme(saved);
tBtns.forEach(b=>b.addEventListener("click",()=>{const t=b.dataset.themeSet;try{if(t==="system")localStorage.removeItem(TKEY);else localStorage.setItem(TKEY,t);}catch(e){}saved=t;applyTheme(t);}));
const dmq=window.matchMedia("(prefers-color-scheme: dark)");
const onSys=()=>{if(saved==="system")applyTheme("system");};
if(dmq.addEventListener) dmq.addEventListener("change",onSys); else if(dmq.addListener) dmq.addListener(onSys);
})();

/* Close the language menu when clicking elsewhere or pressing Escape */
(function(){const m=document.querySelector("details.lang");if(!m)return;
document.addEventListener("click",e=>{if(m.open&&!m.contains(e.target))m.open=false;});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&m.open){m.open=false;m.querySelector("summary").focus();}});
})();
/* last, so it is the first thing a keyboard user reaches (the mock test adds its own) */
if(window.GKV&&!window.GK_DIAGRAMS_ONLY)window.GKV.addSkipLink("main");
