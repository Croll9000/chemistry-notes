/* Particle Model Builder. Students draw what a sample looks like at the particle level, in one, two or three boxes.
   Load after site.js and particle-kit.js, which has every drawing of an atom, ion and molecule. This file adds its own styles.
   AS.PBOX.pad(host, {q, state, onChange})    a drawing board
   AS.PBOX.quiz(host, questions, {key, free}) a set of drawing questions plus a free-draw board
   AS.PBOX.grade(question, state)             returns {ok, wait, msg, look, bad:[ids]}. wait: nothing is wrong yet. look: what to look at, for a second try
   AS.PBOX.build(question)                    one correct drawing for a question
   AS.PBOX.figure(state, question, {w})       a finished picture (SVG)

   A question:
     ask      the words. {H2O} and {Ca2+} are written with subscripts and superscripts. src: where the facts come from
     tray     what students can use: "H" an atom, "Na+" an ion ("O^2-" for oxide), "H2O" a whole molecule
     boxes    one entry for each box, from left to right:
       name     the words above it.  lock: true when it is given and cannot be changed
       start    {H2:4, O2:2} drawn for the student, arranged like "form"
       want     {H2O:4, O2:1} exactly these particles
       least    {H2O:6} at least this many, for water around ions
       is       "element", "compound" or "mixture": any drawing of that kind, with count particles or more
       form     "solid", "liquid", "gas" or "aq" (ions apart from each other): the arrangement to check
       orient   true when every water molecule has to be next to an ion
       each     how many water molecules every ion needs next to it. Near any ion, the correct end of the water is always checked
     times    true when any whole-number multiple of the particles in "want" is right, the same one for every box
     conserve true when all of the boxes must have the same atoms
     arrow    true for a reaction arrow between the boxes
     good     what to say when it is right

   Drawing state: {n, P:[{id, b, x, y, a, e:["H","H","O"]} or {id, b, x, y, a, q:"Na+"}]}
     b = the box, x and y = the middle of the particle in that box, a = how far it is turned, in degrees, e = its atoms, q = an ion. */
(function(){
"use strict";
const AS=window.AS=window.AS||{}, M=AS.MODELS; if(!M||AS.PBOX) return;
const INK="#1b2328", GRAY="#5f6b72", RED="#c40000", RAD=Math.PI/180, FONT='"InterSupSub","Inter",Arial,sans-serif';
const F=v=>(+v).toFixed(1), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), clone=o=>JSON.parse(JSON.stringify(o)), same=(a,b)=>JSON.stringify(a)===JSON.stringify(b), cap=s=>s[0].toUpperCase()+s.slice(1);
const NAME={H:"hydrogen",He:"helium",Li:"lithium",Be:"beryllium",B:"boron",C:"carbon",N:"nitrogen",O:"oxygen",F:"fluorine",Ne:"neon",Na:"sodium",Mg:"magnesium",Al:"aluminum",Si:"silicon",P:"phosphorus",S:"sulfur",Cl:"chlorine",Ar:"argon",K:"potassium",Ca:"calcium",Fe:"iron",Ni:"nickel",Cu:"copper",Zn:"zinc",Br:"bromine",Kr:"krypton",Ag:"silver",Sn:"tin",I:"iodine",Xe:"xenon",Ba:"barium",Au:"gold",Hg:"mercury",Pb:"lead"};
/* atoms that are not in a molecule: metals and noble gases never join, and a metal atom is larger than its ion */
const LONE={He:8,Ne:9.5,Ar:12,Kr:13,Xe:14,Li:14.5,Be:12.5,Na:17,Mg:15,Al:14,K:19.5,Ca:17,Fe:13.5,Ni:13.5,Cu:13.5,Zn:13.5,Ag:15,Sn:15,Ba:18.5,Au:15,Hg:14.5,Pb:16.5};
const ANION={F:"fluoride",Cl:"chloride",Br:"bromide",I:"iodide",O:"oxide",S:"sulfide",N:"nitride",P:"phosphide",OH:"hydroxide",NO3:"nitrate",SO4:"sulfate",CO3:"carbonate",PO4:"phosphate",HCO3:"hydrogen carbonate",C2H3O2:"acetate",NH4:"ammonium",H3O:"hydronium"}, ROMAN={Fe:{2:"(II)",3:"(III)"},Cu:{1:"(I)",2:"(II)"},Pb:{2:"(II)"},Sn:{2:"(II)"}};
const ion=memo(k=>{ const g=M.get(k), o=g.ions[0]; return {e:o.e,q:o.q,r:o.r,poly:o.poly}; }), isIon=k=>/[+-]$/.test(k);
function memo(f){ const m={}; return k=>m[k]||(m[k]=f(k)); }
const tally=L=>L.reduce((c,k)=>(c[k]=(c[k]||0)+1,c),{});
/* the atoms in a formula such as Ca(OH)2 */
const atomsIn=memo(f=>{ const g=M.get(f); return (g.P||g.ions.flatMap(o=>o.P)).map(p=>p.el); });
const keyOf=e=>{ const c=tally(e); return Object.keys(c).sort().map(k=>k+c[k]).join(""); };
/* every molecule that the shared drawings have, found by its atoms */
const KNOWN={}; M.GROUPS.forEach(g=>g.f.forEach(f=>{ if(M.get(f).kind==="molecule"){ const k=keyOf(atomsIn(f)); if(!KNOWN[k]) KNOWN[k]=f; } }));
const joins=e=>e.every(s=>!LONE[s]);
/* the formula of a cluster of atoms that is not a known molecule, in the usual order */
const ORDER="Si C P S N Br I Cl H O F".split(" "), rough=e=>{ const c=tally(e); return Object.keys(c).sort((a,b)=>ORDER.indexOf(a)-ORDER.indexOf(b)).map(k=>k+(c[k]>1?c[k]:"")).join(""); };
/* what a particle is: "H", "H2O", "Na+", or "?" and a formula for atoms that do not make a known molecule */
const kind=p=>p.q||(p.e.length===1?p.e[0]:KNOWN[keyOf(p.e)]||"?"+rough(p.e));
const sub=s=>s.replace(/([A-Za-z)])(\d+)/g,"$1<sub>$2</sub>");
const fm=k=>{ k=k.replace(/^\?/,""); if(!isIon(k)) return sub(k); const i=ion(k), n=Math.abs(i.q); return sub(i.e)+`<sup>${n>1?n:""}${i.q>0?"+":"−"}</sup>`; };
const ionName=k=>{ const i=ion(k); return (ANION[i.e]||NAME[i.e]+((ROMAN[i.e]||{})[i.q]||""))+" ion"; };
const nameOf=(k,n=1)=>(isIon(k)?ionName(k):NAME[k]?NAME[k]+" atom":k==="H2O"?"water molecule":k[0]==="?"?fm(k)+" particle":fm(k)+" molecule")+(n===1?"":"s");
const rich=s=>s.replace(/\{([^}]+)\}/g,(_,f)=>`<span style="white-space:nowrap">${fm(f)}</span>`).replace(/->/g,"→");

/* ---------- the shape of each particle, at standard size ---------- */
const VAL={C:4,Si:4,N:3,P:3,B:3,S:2.5,O:2,Se:2,Cl:1,Br:1,I:1,F:.9,H:.5}, rad=s=>M.R[s]||12;
/* atoms that do not make a known molecule, such as a half-finished one: the atoms with the most bonds make a chain, and the others go around them */
const roughShape=memo(k=>{ const e=k.split(" "), top=Math.max(...e.map(s=>VAL[s]||1)), core=e.filter(s=>(VAL[s]||1)===top), out=e.filter(s=>(VAL[s]||1)!==top), gap=(a,b)=>rad(a)+rad(b)+Math.max(4,Math.max(rad(a),rad(b))/3+2);
  for(let L=1;;L+=.08){ const P=[], B=[]; core.forEach((s,i)=>{ if(!i) P.push({el:s,x:0,y:0,r:rad(s)}); else { const q=P[i-1], l=gap(s,q.el)*L, t=(i%2?-30:30)*RAD; P.push({el:s,x:q.x+l*Math.cos(t),y:q.y+l*Math.sin(t),r:rad(s)}); B.push([i-1,i]); } });
    const on=core.map(()=>[]); out.forEach((s,i)=>on[i%core.length].push(s));
    on.forEach((L2,i)=>{ const used=P.slice(0,core.length).filter((_,j)=>Math.abs(j-i)===1).map(q=>Math.atan2(q.y-P[i].y,q.x-P[i].x)/RAD), n=L2.length; let D;
      if(!used.length) D=n===2?[142,38]:n===1?[0]:L2.map((_,j)=>-90+360*j/n);
      else if(used.length===1) D=L2.map((_,j)=>used[0]+360*(j+1)/(n+1));
      else { const up=i%2===0?90:-90; D=n===1?[up]:L2.map((_,j)=>up+(j-(n-1)/2)*Math.min(66,150/n)); }
      L2.forEach((s,j)=>{ const l=gap(s,P[i].el)*L, t=D[j]*RAD; P.push({el:s,x:P[i].x+l*Math.cos(t),y:P[i].y+l*Math.sin(t),r:rad(s)}); B.push([i,P.length-1]); }); });
    if(L>2||P.every((a,i)=>P.every((b,j)=>j<=i||Math.hypot(a.x-b.x,a.y-b.y)>a.r+b.r+2))){ const x=(Math.min(...P.map(p=>p.x-p.r))+Math.max(...P.map(p=>p.x+p.r)))/2, y=(Math.min(...P.map(p=>p.y-p.r))+Math.max(...P.map(p=>p.y+p.r)))/2; P.forEach(p=>{ p.x-=x; p.y-=y; }); return {P,B}; } } });
/* the circles of a particle around its middle: one for an atom or an ion, one for each atom of a molecule */
function shape(p){ if(p.q) return [{x:0,y:0,r:ion(p.q).r}]; if(p.e.length===1) return [{x:0,y:0,r:LONE[p.e[0]]||rad(p.e[0]),el:p.e[0]}]; const f=KNOWN[keyOf(p.e)], L=f?M.get(f).P:roughShape(p.e.join(" ")).P, c=Math.cos((p.a||0)*RAD), n=Math.sin((p.a||0)*RAD); return L.map(q=>({el:q.el,x:q.x*c-q.y*n,y:q.x*n+q.y*c,r:q.r})); }
const reach=(p,s)=>Math.max(...shape(p).map(q=>Math.hypot(q.x,q.y)+q.r))*s;
const single=p=>!!p.q||p.e.length===1;
/* [the particle, its charge]. Charges are drawn after everything else, so that no neighbor covers one */
function art(p,x,y,s){ const o={s,a:p.a||0,letters:true}; if(p.q){ const body=M.svg(p.q,x,y,{...o,charges:false}); return [body,M.svg(p.q,x,y,o).slice(body.length)]; }
  if(p.e.length===1){ const el=p.e[0]; return [M.ball(el,x,y,(LONE[el]||rad(el))*s,{sw:M.lineSizes(s).out,letters:true}),""]; } const f=KNOWN[keyOf(p.e)]; if(f) return [M.svg(f,x,y,o),""];
  const {B}=roughShape(p.e.join(" ")), L=shape(p).map(q=>({...q,x:x+q.x*s,y:y+q.y*s})), W=M.lineSizes(s); return [B.map(([i,j])=>`<line x1="${F(L[i].x)}" y1="${F(L[i].y)}" x2="${F(L[j].x)}" y2="${F(L[j].y)}" stroke="${INK}" stroke-width="${W.bond}"/>`).join("")+L.map(q=>M.ball(q.el,q.x,q.y,q.r*s,{sw:W.out,letters:true})).join(""),""]; }
const make=k=>isIon(k)?{q:k}:{e:NAME[k]?[k]:atomsIn(k).slice().sort()};
const icon1=(k,h=32)=>{ const p=make(k), up=p.q?7:0, r=reach(p,1)+1.5, s=Math.min(1.25,h/(2*r+up)), A=art({...p,a:0},0,0,s); return `<svg width="${F(h*1.35)}" height="${h}" viewBox="${F(-h*.675)} ${F(-h/2-up*s/2)} ${F(h*1.35)} ${h}" aria-hidden="true">${A.join("")}</svg>`; };

/* ---------- the boxes ---------- */
const DIM={1:[480,300,1.7],2:[300,280,1.35],3:[206,206,1.15]}, HEAD=30, PAD=10;
const boxesOf=q=>q&&q.boxes||[{}], dims=q=>{ const n=boxesOf(q).length, [w,h,s]=DIM[n]||DIM[3]; return {n,w,h,s:q&&q.s||s,forms:boxesOf(q).map(b=>b.form)}; };
/* side by side, or one above the other on a phone */
function frame(q,W){ const d=dims(q), B=boxesOf(q), names=B.some(b=>b.name), up=d.n>1&&W<560, gap=q&&q.arrow?52:18, top=names?HEAD:PAD, L=B.map((_,i)=>up?{x:PAD,y:i*(d.h+top+(q.arrow?26:0))+top}:{x:PAD+i*(d.w+gap),y:top}), l=L[L.length-1], VW=l.x+d.w+PAD, VH=l.y+d.h+PAD;
  let k=Math.min(W/VW,up?1.02:1.6); if(d.n===1) k=Math.min(k,1.45); return {...d,L,up,VW,VH,k,ox:(W/k-VW)/2,W,H:VH*k,B,arrow:q&&q.arrow}; }

/* ---------- moving, joining and packing ---------- */
const byId=(S,id)=>S.P.find(p=>p.id===id), empty=()=>({n:1,P:[]});
/* the smallest space between two particles. Below 0 they overlap */
function space(p,q,s){ const A=shape(p), B=shape(q); let g=1e9; for(const a of A) for(const b of B) g=Math.min(g,Math.hypot(p.x-q.x+(a.x-b.x)*s,p.y-q.y+(a.y-b.y)*s)-(a.r+b.r)*s); return g; }
/* ions of every size rest at the same height, so that a small ion on the floor leaves room for a larger one beside it */
const low=p=>p.q&&!ion(p.q).poly?Math.max(0,16-ion(p.q).r):0;
/* the room that a charge takes above and to the right of its ion, so that it stays in the box */
const charge=(p,s)=>{ if(!p.q) return 0; const i=ion(p.q); return (i.poly||Math.abs(i.q)>1?7.6:4.6)*s; };
const inside=(p,D)=>{ const s=D.s, m=3; return shape(p).every(a=>p.x+(a.x-a.r)*s>=m&&p.x+(a.x+a.r)*s<=D.w-m-charge(p,s)&&p.y+(a.y-a.r)*s>=m+charge(p,s)&&p.y+(a.y+a.r+low(p))*s<=D.h-m); };
const free=(S,p,D)=>inside(p,D)&&S.P.every(q=>q.id===p.id||q.b!==p.b||Math.abs(q.x-p.x)>90*D.s||space(p,q,D.s)>=(single(p)&&single(q)?.4:3));
function fence(p,D){ const L=shape(p), s=D.s, lo=f=>Math.max(...L.map(f))*s+3.1; p.x=clamp(p.x,lo(a=>a.r-a.x),D.w-lo(a=>a.r+a.x)-charge(p,s)); p.y=clamp(p.y,lo(a=>a.r-a.y)+charge(p,s),D.h-lo(a=>a.r+a.y+low(p))); }
/* the nearest open place. Returns false when the box is full */
function settle(S,p,D){ fence(p,D); if(free(S,p,D)) return true; const x=p.x, y=p.y; for(let r=1.5;r<D.w+D.h;r+=r<40?1.5:5){ const n=Math.max(16,Math.min(60,Math.round(r*.9))); for(let i=0;i<n;i++){ p.x=x+r*Math.cos(6.2832*i/n); p.y=y+r*Math.sin(6.2832*i/n); if(free(S,p,D)) return true; } } p.x=x; p.y=y; return false; }
/* particles of a liquid only settle on the floor. Ions lock onto the four sides of an ion with the opposite charge, and round particles roll into the nearest pocket between two others or a particle and the floor */
function snap(S,p,D){ if(!single(p)||p.e&&joins(p.e)) return; const s=D.s, r=shape(p)[0].r*s, floor=D.h-r-low(p)*s-3.1, wet=(D.forms||[])[p.b]==="liquid", near=S.P.filter(q=>q.id!==p.id&&q.b===p.b&&single(q)&&Math.hypot(q.x-p.x,q.y-p.y)<r*6), C=[], R=q=>r+shape(q)[0].r*s+.6;
  if(p.q) near.forEach(q=>{ if(q.q&&ion(q.q).q*ion(p.q).q<0) [[1,0],[-1,0],[0,1],[0,-1]].forEach(([x,y])=>C.push([q.x+x*R(q),q.y+y*R(q)])); });
  else if(!wet) near.forEach((q,i)=>{ const a=R(q), dy=floor-q.y; if(Math.abs(dy)<a){ const dx=Math.sqrt(a*a-dy*dy); C.push([q.x+dx,floor],[q.x-dx,floor]); }
    near.slice(i+1).forEach(t=>{ const b=R(t), d=Math.hypot(t.x-q.x,t.y-q.y); if(d>=a+b||d<1) return; const u=(a*a-b*b+d*d)/2/d, h=Math.sqrt(Math.max(0,a*a-u*u)), ux=(t.x-q.x)/d, uy=(t.y-q.y)/d; C.push([q.x+ux*u-uy*h,q.y+uy*u+ux*h],[q.x+ux*u+uy*h,q.y+uy*u-ux*h]); }); });
  let best=null; C.forEach(([x,y])=>{ const d=Math.hypot(x-p.x,y-p.y); if(d<(p.q?17:9)*s/1.35&&(!best||d<best.d)&&free(S,{...p,x,y},D)) best={d,x,y}; }); if(best){ p.x=best.x; p.y=best.y; } else if(Math.abs(p.y-floor)<8&&free(S,{...p,y:floor},D)) p.y=floor; }
/* nonmetal atoms that are dropped next to each other join. Two finished molecules never do */
function join(S,p,D){ if(!p.e||!joins(p.e)) return p; const open=q=>q.e.length===1||!KNOWN[keyOf(q.e)]; let best=null;
  S.P.forEach(q=>{ if(q.id===p.id||q.b!==p.b||!q.e||!joins(q.e)||!(open(p)||open(q))||p.e.length+q.e.length>14) return; const g=space(p,q,D.s), lim=(open(p)&&open(q)?9:2)*D.s; const v=g+(open(p)&&open(q)?0:99); if(g<lim&&(!best||v<best.v)) best={v,q}; });
  if(!best) return p; const q=best.q, big=q.e.length>=p.e.length?q:p, a=big.a||0, x=q.x, y=q.y; S.P=S.P.filter(t=>t!==p&&t!==q); const m={id:p.id,b:p.b,x,y,a,e:p.e.concat(q.e).sort()}; S.P.push(m); return m; }
/* put one particle at a place in a box. Returns it, or null when there is no room */
function put(S,p,D){ if(!S.P.includes(p)) S.P.push(p); fence(p,D); const m=join(S,p,D); if(m===p) snap(S,p,D); if(settle(S,m,D)) return m; S.P=S.P.filter(q=>q!==m); return null; }

/* ---------- the drawing ---------- */
/* U (optional): sel, bad = ids, ghost = {p} a particle that is not placed yet, box = a selection box in board units */
function draw(S,G,U={}){ let s="", top=""; const {L,w,h,k,B}=G, fs=Math.max(16/k,0), sel=U.sel||[], bad=U.bad||[];
  B.forEach((b,i)=>{ s+=`<rect x="${L[i].x}" y="${L[i].y}" width="${w}" height="${h}" rx="4" fill="${b.lock?"#f5fafb":"#fff"}" stroke="${U.badBox===i?RED:U.over===i?"#1f8fa8":INK}" stroke-width="${U.badBox===i||U.over===i?2.6:2}"/>`;
    if(b.name) s+=`<text x="${F(L[i].x+w/2)}" y="${F(L[i].y-9)}" text-anchor="middle" font-family='${FONT}' font-size="${F(fs)}" font-weight="600" fill="${INK}">${b.name}${b.lock?" (given)":""}</text>`;
    if(G.arrow&&i){ const x=G.up?L[i].x+w/2-52:L[i].x-26, y=G.up?L[i].y-HEAD-10:L[i].y+h/2; s+=`<path transform="translate(${F(x)} ${F(y)})${G.up?" rotate(90)":""}" d="M-17 0H8M17 0L5 -6V6Z" stroke="${INK}" stroke-width="2.4" fill="${INK}" stroke-linejoin="round"/>`; } });
  if(U.box) s+=`<rect x="${F(U.box.x0)}" y="${F(U.box.y0)}" width="${F(U.box.x1-U.box.x0)}" height="${F(U.box.y1-U.box.y0)}" rx="8" fill="#eaf7fa" stroke="#40BAD2" stroke-width="1.8" stroke-dasharray="6 4"/>`;
  const one=(p,fade)=>{ const X=L[p.b].x+p.x, Y=L[p.b].y+p.y, [a,t]=art(p,X,Y,G.s), r=reach(p,G.s)+4, o=fade?` opacity="${fade}"`:"";
    if(bad.includes(p.id)) s+=`<circle cx="${F(X)}" cy="${F(Y)}" r="${F(r)}" fill="none" stroke="${RED}" stroke-width="2.4" stroke-dasharray="6 4"/>`; else if(sel.includes(p.id)||U.hov===p.id) s+=`<circle cx="${F(X)}" cy="${F(Y)}" r="${F(r)}" fill="${sel.includes(p.id)?"#d9f1f6":"#eef9fb"}" stroke="#40BAD2" stroke-width="${sel.includes(p.id)?2:1.4}"/>`;
    s+=o?`<g${o}>${a}</g>`:a; top+=o?`<g${o}>${t}</g>`:t; };
  /* rings go under every particle, so that a ring never covers a neighbor */
  S.P.slice().sort((p,q)=>(sel.includes(q.id)||bad.includes(q.id))-(sel.includes(p.id)||bad.includes(p.id))).forEach(p=>one(p,U.dim===p.id?.35:0)); if(U.ghost) one(U.ghost,.5); const T=U.turn; return s+top+(T?`<g data-turn>${T.on?`<line x1="${F(T.cx)}" y1="${F(T.cy)}" x2="${F(T.x)}" y2="${F(T.y)}" stroke="#40BAD2" stroke-width="${F(1.5/k)}" stroke-dasharray="4 3"/>`:""}<circle cx="${F(T.x)}" cy="${F(T.y)}" r="${F(13/k)}" fill="${T.on?"#cdeaf3":"#fff"}" stroke="#1f8fa8" stroke-width="${F(1.8/k)}"/><g transform="translate(${F(T.x)} ${F(T.y)}) scale(${(.72/k).toFixed(3)}) translate(-12 -12)" fill="none" stroke="#1f8fa8" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${IC.turn}</g></g>`:""); }
function figure(S,q,o={}){ const W=o.w||640, G=frame(q,W); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${F(G.VW)} ${F(G.VH)}" width="${F(G.VW*G.k)}" height="${F(G.VH*G.k)}" style="max-width:100%;height:auto" role="img" aria-label="${o.label||"Particle model"}">${draw(S,G)}</svg>`; }

/* ---------- drawings made by the page: what is given, and one correct answer ---------- */
const rng=s=>()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; };
function arrange(S,b,mix,form,D,seed,orient){ const R=rng(seed), L=Object.entries(mix).flatMap(([k,n])=>Array.from({length:n},()=>k)), add=(k,x,y,a=0)=>{ const p={id:S.n++,b,x,y,a,...make(k)}; S.P.push(p); return p; };
  const mixUp=L=>{ for(let i=L.length-1;i>0;i--){ const j=Math.floor(R()*(i+1)); [L[i],L[j]]=[L[j],L[i]]; } return L; }, r=Math.max(...L.map(k=>reach(make(k),D.s))), N=L.length;
  if(form==="solid"){ const plus=L.filter(k=>isIon(k)&&ion(k).q>0), minus=L.filter(k=>isIon(k)&&ion(k).q<0);
    if(plus.length&&plus.length===minus.length){ const step=(ion(plus[0]).r+ion(minus[0]).r)*D.s+.6, c=[4,3,5,2,6].find(c=>N%c===0&&N/c<=4)||Math.ceil(Math.sqrt(N*1.4)), big=Math.max(ion(plus[0]).r,ion(minus[0]).r)*D.s, x0=D.w/2-(c-1)*step/2; for(let i=0;i<N;i++){ const y=Math.floor(i/c), x=i%c; add((x+y)%2?plus.pop()||minus.pop():minus.pop()||plus.pop(),x0+x*step,D.h-big-3.1-y*step); } return true; }
    const d=2*r+.6, c=Math.min(Math.floor((D.w-8-d/2)/d),Math.ceil(Math.sqrt(N*1.5))), x0=D.w/2-(c-1)*d/2-d/4; L.forEach((k,i)=>{ const y=Math.floor(i/c); add(k,x0+(i%c)*d+(y%2?d/2:0),D.h-r-3.1-y*d*.866); }); return true; }
  /* a liquid: close together with small uneven gaps, about two layers deep, with no rows */
  if(form==="liquid"&&N>3&&L.every(k=>NAME[k])){ const d=2*r, low=Math.ceil(N*.6), gap=()=>d*(.08+R()*.36), xs=[]; let x=0; for(let i=0;i<low;i++){ xs.push(x); x+=d+gap(); } const off=(D.w-xs[low-1])/2, ys=xs.map(()=>D.h-r-3.1-R()*d*.32), top=xs.slice(1).map((_,i)=>i).sort(()=>R()-.5).slice(0,N-low); mixUp(L).forEach((k,i)=>{ if(i<low) add(k,off+xs[i],ys[i]); else { const j=top[i-low]; add(k,off+(xs[j]+xs[j+1])/2+(R()-.5)*d*.36,Math.min(ys[j],ys[j+1])-d*(.9+R()*.15)); } }); return S.P.filter(p=>p.b===b).every(p=>free(S,p,D)); }
  if(form==="liquid"){ mixUp(L).forEach(k=>{ let best=null; for(let t=0;t<90;t++){ const N=S.P.filter(t=>t.b===b), o=N[Math.floor(R()*N.length)], p={id:0,b,x:o?o.x+(R()<.5?-1:1)*(reach(o,D.s)+r)*(.5+R()*.6):D.w/2,y:0,a:R()*360,...make(k)}; for(let y=D.h-r-3.1;y>0;y-=3){ p.y=y; if(free(S,p,D)){ const v=y-R()*7-1.6*Math.min(40,...S.P.filter(t=>t.b===b).map(t=>space(p,t,D.s))); if(!best||v>best[1]) best=[p.x,v,p.a,y]; break; } } } if(best) add(k,best[0],best[3],isIon(k)||NAME[k]?0:best[2]); }); return S.P.filter(p=>p.b===b).length===N; }
  if(orient){ const I=L.filter(isIon), W=L.filter(k=>!isIon(k)); I.forEach((k,i)=>add(k,D.w*(i+.5)/I.length,D.h/2)); W.forEach((k,j)=>{ const i=j%I.length, m=Math.floor(j/I.length), n=Math.ceil(W.length/I.length), t=360*(m+.5)/n+45+(n<2?90*i:0), c=S.P.filter(p=>p.b===b&&p.q)[i], out=ion(I[i]).q>0, p=add(k,0,0,out?t-90:t+90+0); for(let d=20;d<150;d+=2){ p.x=c.x+d*Math.cos(t*RAD); p.y=c.y+d*Math.sin(t*RAD); if(space(p,c,D.s)>=4*D.s) break; } }); return S.P.filter(p=>p.b===b).every(p=>free(S,p,D)); }
  /* a gas or a solution: spread over the whole box, each particle as far from the others as a few tries allow */
  for(const k of mixUp(L)){ let best=null; for(let t=0;t<160;t++){ const p={id:0,b,x:r+4+R()*(D.w-2*r-8),y:r+6+R()*(D.h-2*r-10),a:isIon(k)||NAME[k]?0:R()*360,...make(k)}; if(!inside(p,D)) continue; const g=Math.min(99,...S.P.filter(q=>q.b===b).map(q=>space(p,q,D.s))); if(!best||g>best.g) best={g,p}; if(g>=99) break; } if(!best||best.g<3) return false; add(k,best.p.x,best.p.y,best.p.a); } return true; }
const startOf=q=>{ const S=empty(), D=dims(q); boxesOf(q).forEach((b,i)=>{ if(b.start) for(let t=1;t<40;t++){ const T=clone(S); if(arrange(T,i,b.start,b.form||"gas",D,t*17+3,b.orient)){ Object.assign(S,T); break; } } }); return S; };
function build(q){ const D=dims(q); let last=null; for(let t=1;t<200;t++){ const S=startOf(q); S.P=S.P.filter(p=>boxesOf(q)[p.b].lock); let ok=true; boxesOf(q).forEach((b,i)=>{ if(b.lock||!ok) return; const mix=Object.assign({},b.want||(b.is==="compound"?{H2O:b.count||3}:b.is==="element"?{O2:b.count||3}:b.is?{N2:(b.count||4)-1,Ar:2}:{}),b.least); ok=arrange(S,i,mix,b.form||"gas",D,t*29+i*7,b.orient||b.each); }); last=S; if(ok&&grade(q,S).ok) return S; } return last; }

/* ---------- the checker: the particles, their numbers and how they are arranged, never the exact places ---------- */
const plural=(n,k)=>`${n} ${nameOf(k,n)}`, listOf=L=>L.length<2?L.join(""):L.slice(0,-1).join(", ")+" and "+L[L.length-1];
const elements=L=>tally(L.flatMap(p=>p.q?atomsIn(p.q):p.e));
/* how the particles of one box are arranged. row: the share of particles whose neighbors sit at regular angles */
function pattern(L,D,wide,tight){ const s=D.s, n=L.length, size=L.reduce((a,p)=>a+2*reach(p,s),0)/n, G=L.map((p,i)=>L.map((q,j)=>i===j?1e9:space(p,q,s))), near=L.map((_,i)=>L.map((_,j)=>j).filter(j=>G[i][j]<size*wide));
  const seen=new Set([0]), Q=[0]; while(Q.length) near[Q.pop()].forEach(j=>{ if(!seen.has(j)){ seen.add(j); Q.push(j); } }); let ok=0, of=0;
  L.forEach((p,i)=>{ const T=near[i].filter(j=>G[i][j]<size*tight&&!(p.q&&L[j].q&&ion(p.q).q*ion(L[j].q).q>0)).map(j=>Math.atan2(L[j].y-p.y,L[j].x-p.x)/RAD); if(T.length<2) return; of++; const fit=u=>T.slice(1).every(t=>{ const m=(((t-T[0])%u)+u)%u; return Math.min(m,u-m)<=(p.q?17:13); }); if(fit(60)||fit(90)) ok++; });
  const low=Math.max(...L.map(p=>Math.max(...shape(p).map(a=>p.y+(a.y+a.r)*s)))), xs=L.map(p=>p.x), ys=L.map(p=>p.y);
  return {size,alone:L.map((_,i)=>i).filter(i=>!near[i].length),touch:L.map((_,i)=>i).filter(i=>near[i].length),one:seen.size===n,seen,row:of?ok/of:1,neat:ok/n,floor:D.h-low,spanX:Math.max(...xs)-Math.min(...xs)+size,spanY:Math.max(...ys)-Math.min(...ys)+size}; }
function arranged(b,L,D,at){ const n=L.length, no=(msg,look,bad)=>({ok:false,msg,look,bad:bad||[]}); if(b.form==="aq"){ for(const p of L) if(p.q) for(const q of L) if(q.q&&ion(p.q).q>0&&ion(q.q).q<0&&space(p,q,D.s)<9*D.s) return no(`${at}some ions are still right next to each other.`,"Think about what happens to the ions of a solid when it dissolves.",[p.id,q.id]); return null; }
  if(!b.form||n<3) return null; 
  /* in an ionic solid the closest neighbors of an ion have the opposite charge */
  if(b.form==="solid"&&L.some(p=>p.q)){ const q=L.filter(p=>p.q), sign=p=>Math.sign(ion(p.q).q), even=q.filter(p=>sign(p)>0).length*2===q.length, meets=(p,like)=>q.filter(t=>t!==p&&(sign(t)===sign(p))===like&&space(p,t,D.s)<4*D.s);
    for(const p of q){ const same=meets(p,true); if(same.length&&(even||!meets(p,false).length)) return no(`${at}${same[0].q===p.q?`two ${ionName(p.q)}s are`:"two ions with the same kind of charge are"} right next to each other.`,"Like charges repel, and opposite charges attract. Think about which ions should be neighbors.",[p.id,...same.map(t=>t.id)]); } }
  const A=pattern(L,D,b.form==="liquid"?1:b.form==="gas"?.1:.3,b.form==="liquid"?.12:.3), ids=I=>I.map(i=>L[i].id);
  if(b.form==="gas"){ /* crowded boxes are fine: only particles that almost touch count, and most of them have to */ if(A.touch.length>n*(n<8?.5:.65)) return no(`${at}some particles are very close together.`,"Compare how far apart the particles are in a gas and in a liquid.",ids(A.touch)); /* the widest empty strip along one side of the container */ const bare=(k,W)=>{ const e=L.map(p=>[p[k]-reach(p,D.s),p[k]+reach(p,D.s)]); return Math.max(Math.min(...e.map(v=>v[0])),W-Math.max(...e.map(v=>v[1])))/W; }, most=n<8?.44:.4; if(A.spanX<D.w*.5||A.spanY<D.h*.45||bare("x",D.w)>most||bare("y",D.h)>most) return no(`${at}the particles are only in one part of the container.`,"Think about how much of its container a gas fills."); return null; }
  /* a liquid may have small gaps, up to about one particle wide, and it may be in a few groups. A solid is one packed block */
  const liquid=b.form==="liquid", far=liquid?(A.alone.length>Math.max(1,n*.2)?ids(A.alone):[]):A.alone.length?ids(A.alone):A.one?[]:L.filter((_,i)=>!A.seen.has(i)).map(p=>p.id);
  if(far.length||liquid&&A.spanX*A.spanY>7*n*A.size*A.size) return no(`${at}some particles are far apart from the others.`,`Think about how close together the particles of a ${b.form} are.`,far);
  const stray=liquid?L.filter((p,i)=>Math.min(...L.map((q,j)=>i===j?1e9:space(p,q,D.s)))>A.size*1.6).map(p=>p.id):[]; if(stray.length) return no(`${at}one particle is far away from the others.`,"Think about how close together the particles of a liquid are.",stray);
  /* resting a little above the bottom is fine: up to three quarters of a particle */
  if(A.floor>Math.max(14,A.size*.75)) return no(`${at}the ${b.form} is floating above the bottom of the container.`,"Gravity pulls a solid or a liquid to the bottom. Select all of the particles with a box and drag them down.");
  if(b.form==="solid"&&n>4&&A.spanY<A.size*1.4) return no(`${at}all of the particles are in one row.`,"The particles of a solid are packed in several rows."); if(b.form==="solid"&&A.row<.7) return no(`${at}the particles are close together, but they have no regular pattern.`,"Think about how the particles of a solid are lined up."); if(liquid&&n>4){ if(A.neat>.8&&A.spanY>A.size*1.4) return no(`${at}the particles are in neat rows.`,"Compare the pattern of the particles in a solid and in a liquid."); if(A.spanX<Math.min(D.w*.4,n*A.size*.35)) return no(`${at}the liquid is piled up in one place.`,"Think about the shape that a liquid takes in its container."); } return null; }
/* a particle that does not belong in the box: name what is wrong with it */
function stranger(p,want,at){ const k=kind(p), W=Object.keys(want), no=(msg,look)=>({ok:false,msg,look,bad:[p.id]}), has=s=>W.filter(f=>atomsIn2(f).includes(s));
  if(p.q){ const i=ion(k); if(W.some(f=>isIon(f)&&ion(f).e===i.e)) return no(`${at}check the charge on the ${ionName(k)}.`,"Use the group of the element on the periodic table to find the charge of its ion."); return no(`${at}the ${ionName(k)} does not belong.`,"Compare each particle with the formulas in the question."); }
  if(p.e.length===1){ const s=p.e[0], w=has(s); if(w.some(f=>isIon(f))) return no(`${at}one ${NAME[s]} atom has no charge.`,"Think about what happens to the electrons of the atoms when this compound forms."); if(w.length) return no(`${at}one ${NAME[s]} atom is by itself.`,"Look at the subscripts in the formulas. They tell you how many atoms are joined in one molecule."); return no(`${at}${NAME[s]} does not belong.`,"Compare each particle with the formulas in the question."); }
  if(p.e.every(s=>has(s).length)) return no(`${at}one particle is ${fm(k)}, which is not in the question.`,"Look at the subscripts in the formulas. They tell you how many atoms are joined in one molecule."); return no(`${at}${fm(k)} does not belong.`,"Compare each particle with the formulas in the question."); }
const atomsIn2=k=>NAME[k]?[k]:atomsIn(k);
function sort(b,L,at){ /* any drawing of an element, a compound or a mixture */
  const n=b.count||3, no=(msg,look,bad)=>({ok:false,msg,look,bad:bad||[]}), kinds=[...new Set(L.map(kind))], odd=L.find(p=>kind(p)[0]==="?"); if(odd) return no(`${at}${fm(kind(odd))} is not finished, or its atoms do not join this way.`,"Count the bonds that each atom usually forms.",[odd.id]);
  const solo=L.find(p=>p.e&&p.e.length===1&&joins(p.e)&&p.e[0]!=="C"&&p.e[0]!=="Si"&&p.e[0]!=="B"&&p.e[0]!=="P"&&p.e[0]!=="S"&&p.e[0]!=="Se"); if(solo) return no(`${at}one ${NAME[solo.e[0]]} atom is by itself.`,"Some elements are found as pairs of joined atoms. Check if this is one of them.",[solo.id]);
  const ions=L.filter(p=>p.q), net=ions.reduce((a,p)=>a+ion(p.q).q,0); if(net) return no(`${at}the charges of the ions do not add up to zero.`,"Count the positive charges and the negative charges.",ions.map(p=>p.id));
  /* ions together make one compound */
  const sorts=kinds.filter(k=>!isIon(k)).concat(ions.length?["ions"]:[]), el=k=>k==="ions"?2:new Set(atomsIn2(k)).size;
  if(b.is==="mixture"){ if(sorts.length<2) return no(`${at}every particle is the same.`,"Think about how many kinds of particles a mixture has."); } else { if(sorts.length>1) return no(`${at}there is more than one kind of particle.`,"A pure substance has only one kind of particle.");
    if(b.is==="compound"&&el(sorts[0])<2) return no(`${at}each particle has only one element.`,"Think about the difference between an element and a compound.",L.map(p=>p.id)); if(b.is==="element"&&el(sorts[0])>1) return no(`${at}each particle has more than one element.`,"Think about the difference between an element and a compound.",L.map(p=>p.id)); }
  if(L.length<n) return {ok:false,wait:true,msg:`Draw at least ${n} particles. ${L.length===1?"There is":"There are"} ${L.length} now.`,bad:[]}; return null; }
/* water near an ion: oxygen faces a positive ion and hydrogen faces a negative one. This is checked in every solution.
   orient: every water molecule has to be close to an ion. each: how many water molecules every ion needs */
function facing(L,D,at,b={}){ const I=L.filter(p=>p.q), W=L.filter(p=>kind(p)==="H2O"), s=D.s, near=new Map(I.map(p=>[p.id,0])), no=(msg,look,p)=>({ok:false,msg,look,bad:[p.id]}); if(!I.length||!W.length) return null;
  for(const w of W){ const [gap,o]=I.map(p=>[space(w,p,s),p]).sort((x,y)=>x[0]-y[0])[0]; if(gap>(b.orient?32:20)*s){ if(b.orient) return no(`${at}one water molecule is far from the ions.`,"Drag the water molecules close to an ion.",w); continue; } near.set(o.id,near.get(o.id)+1);
    const A=shape(w), d=e=>Math.min(...A.filter(a=>a.el===e).map(a=>Math.hypot(w.x+a.x*s-o.x,w.y+a.y*s-o.y))), plus=ion(o.q).q>0; if(plus?d("O")>=d("H"):d("H")>=d("O")) return no(`${at}one water molecule has the wrong end toward ${/^[aeio]/.test(ionName(o.q))?"an":"a"} ${ionName(o.q)}.`,"Oxygen is the partially negative end of water, and hydrogen is the partially positive end. Opposite charges attract.",w); }
  const n=b.each||(b.orient?2:0), lone=I.find(p=>near.get(p.id)<n); return lone?{ok:false,wait:true,bad:[lone.id],msg:`Put at least ${plural(n,"H2O")} next to each ion. One ${ionName(lone.q)} has ${near.get(lone.id)||"none"}.`}:null; }
function grade(q,S){ const B=boxesOf(q), D=dims(q), many=B.length>1, inBox=i=>S.P.filter(p=>p.b===i), open=B.map((b,i)=>i).filter(i=>!B[i].lock), wrong=(i,r)=>Object.assign(r,{box:i,msg:cap(r.msg)}), at=i=>many?`in the ${B[i].name||"box "+(i+1)} box, `:"";
  const none=open.filter(i=>!inBox(i).length); if(none.length) return {ok:false,wait:true,bad:[],msg:none.length===open.length&&!many?"The box is empty. Add some particles first.":`The ${listOf(none.map(i=>B[i].name||i+1))} ${none.length>1?"boxes are":"box is"} still empty.`};
  /* 1. the right kinds of particles */
  for(const i of open){ const b=B[i], L=inBox(i); if(b.is){ const r=sort(b,L,at(i)); if(r) return wrong(i,r); } if(b.want||b.least){ const W=Object.assign({},b.want,b.least), x=L.find(p=>!W[kind(p)]); const left=x&&q.arrow&&B.some((c,j)=>j!==i&&(c.start||c.want||{})[kind(x)]); if(left) return wrong(i,{ok:false,bad:[x.id],msg:`${at(i)}there is ${fm(kind(x))} that could still react.`,look:"The reaction is complete when one of the reactants runs out."}); if(x) return wrong(i,stranger(x,W,at(i))); } }
  /* 2. the same atoms in every box */
  if(q.conserve) for(const i of B.keys()) if(i){ const a=elements(inBox(0)), c=elements(inBox(i)), k=Object.keys({...a,...c}).find(k=>(a[k]||0)!==(c[k]||0)); if(k) return wrong(open.includes(i)?i:0,{ok:false,bad:[],msg:`the ${B[0].name} box has ${a[k]||0} ${NAME[k]} atoms, but the ${B[i].name} box has ${c[k]||0}.`,look:"Atoms are not created or destroyed in a chemical reaction. Count the atoms of each element in both boxes."}); }
  /* 3. the right numbers */
  let m=1; if(q.times){ const i=open[0], [k,n]=Object.entries(B[i].want)[0]; m=Math.max(1,Math.round((tally(inBox(i).map(kind))[k]||0)/n)); }
  for(const i of open){ const b=B[i], c=tally(inBox(i).map(kind)); for(const [k,n] of Object.entries(b.want||{})) if((c[k]||0)!==n*m) return wrong(i,{ok:false,bad:[],msg:c[k]?`${at(i)}there ${c[k]===1?"is":"are"} ${plural(c[k],k)}. Check that number.`:`${at(i)}something is missing.`,look:q.count||(q.conserve?"The atoms are all there. Check how many molecules reacted.":q.times?"Compare the numbers of particles with the coefficients in the equation.":`Compare the number of ${nameOf(k,2)} with the question.`)});
    for(const [k,n] of Object.entries(b.least||{})) if((c[k]||0)<n) return {ok:false,wait:true,box:i,bad:[],msg:`Add at least ${plural(n,k)}. ${c[k]===1?"There is":"There are"} ${c[k]||0} now.`}; }
  /* 4. how they are arranged */
  for(const i of open){ const b=B[i], L=inBox(i), r=arranged(b,L,D,at(i)); if(r) return wrong(i,r); const f=facing(L,D,at(i),b); if(f) return f.wait?Object.assign(f,{box:i}):wrong(i,f); }
  return {ok:true,bad:[],msg:q.good||"Correct."}; }
/* a free drawing has no right answer, so this says what it shows */
function read(q,S){ if(!S.P.length) return {ok:false,wait:true,bad:[],msg:"The box is empty. Add some particles first."}; const B=boxesOf(q), out=[]; for(let i=0;i<B.length;i++){ const L=S.P.filter(p=>p.b===i), at=B.length>1?`in the ${B[i].name} box, `:""; if(!L.length){ return {ok:false,wait:true,bad:[],msg:`The ${B[i].name} box is still empty.`}; }
    const r=sort({is:"any",count:1},L,at), many=new Set(L.map(p=>p.q?"ions":kind(p))).size>1; if(r&&!/more than one kind/.test(r.msg)) return {...r,msg:cap(r.msg)};
    const f=facing(L,dims(q),at); if(f) return {...f,msg:cap(f.msg)};
    const c=tally(L.map(kind)), p0=L[0], what=many?"a mixture":p0.q||new Set(p0.e).size>1?"a compound":"an element"; out.push(`${cap(at+(at?"there is ":"this box shows ")+what)}: ${listOf(Object.keys(c).map(k=>plural(c[k],k)))}.`); }
  if(q.arrow){ const a=elements(S.P.filter(p=>p.b===0)), c=elements(S.P.filter(p=>p.b===1)), k=Object.keys({...a,...c}).find(k=>(a[k]||0)!==(c[k]||0)); if(k) return {ok:false,bad:[],msg:`The Before box has ${a[k]||0} ${NAME[k]} atoms, but the After box has ${c[k]||0}.`}; return {ok:true,bad:[],msg:"Both boxes have the same atoms. "+out[1]}; } return {ok:true,bad:[],msg:out.join(" ")}; }
AS.PBOX={grade,read,build,figure,startOf,draw,frame,kind,fm,rich,empty};

/* ---------- styles: the same look as the other builders ---------- */
const CSS=`
.pmb{--pmb-ink:#1b2328;--pmb-body:#4a5257;--pmb-line:#cfdde1;--pmb-teal:#40BAD2;--pmb-deep:#1f8fa8;color:var(--pmb-body);font:400 16px/1.45 "InterSupSub","Inter",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;display:grid;gap:14px}
.enr-page .pmb,.enr .pmb{--pmb-teal:var(--teal,#40BAD2);--pmb-deep:var(--teal-deep,#1f8fa8)}
.pmb *{box-sizing:border-box}.pmb button{font:inherit;color:inherit;cursor:pointer}.pmb :focus-visible{outline:3px solid #e07b00;outline-offset:2px}.pmb [hidden]{display:none!important}.pmb sub,.pmb sup{font-size:.72em;line-height:0}
.pmb-nav{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.pmb-nav button,.pmb-seg button{min-width:38px;height:38px;padding:0 10px;border:1.5px solid var(--pmb-line);border-radius:19px;background:#fff;color:var(--pmb-deep);font-weight:600}
.pmb-nav button:hover{border-color:var(--pmb-teal)}.pmb-nav button.done{background:#e3f6ea;border-color:#00843c;color:#00843c}.pmb-nav button[aria-current=true]{background:var(--pmb-teal);border-color:var(--pmb-teal);color:#fff}.pmb-nav .free{margin-left:auto;padding:0 16px}
.pmb-q{display:flex;gap:16px;align-items:center;justify-content:space-between}.pmb-q>div{min-width:0}.pmb-q p{margin:0;font-size:20px;line-height:1.35;font-weight:600;color:var(--pmb-ink);max-width:44em;text-wrap:pretty}.pmb-q small{display:block;margin-top:6px;font-size:14px;font-weight:400;color:#5f6b72}.pmb-q small a{color:#0e5f72}
.pmb-seg{display:flex;margin-top:8px}.pmb-seg button{white-space:nowrap;border-radius:0;margin-left:-1.5px;padding:0 14px}.pmb-seg button:first-child{border-radius:8px 0 0 8px;margin:0}.pmb-seg button:last-child{border-radius:0 8px 8px 0}.pmb-seg button[aria-pressed=true]{background:#cdeaf3;color:var(--pmb-ink);border-color:var(--pmb-deep);position:relative}
.pmb-check{flex:none;height:38px;padding:0 20px;border:0;border-radius:8px;background:var(--pmb-teal);color:#fff!important;font-weight:600!important}.pmb-check:hover{filter:brightness(.95)}
.pmb-main{display:grid;grid-template-columns:268px minmax(0,1fr);border:1.5px solid var(--pmb-line);border-radius:12px;background:#fff;overflow:hidden}.pmb-main.all{grid-template-columns:304px minmax(0,1fr)}
.pmb-tray{padding:14px;border-right:1.5px solid var(--pmb-line);background:#f5fafb;user-select:none;-webkit-user-select:none}
.pmb-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;align-content:start}
.pmb-tile{touch-action:none;min-width:0;min-height:64px;padding:4px 3px;display:grid;justify-items:center;align-content:center;gap:1px;line-height:1.1;border:1.5px solid var(--pmb-line);border-radius:7px;background:#fff;color:var(--pmb-ink)!important;font-weight:500!important;cursor:grab!important}
.pmb-tile:hover{border-color:var(--pmb-teal);box-shadow:0 2px 6px rgba(14,95,114,.2)}.pmb-tile.on{border-color:var(--pmb-teal);background:#cdeaf3!important;box-shadow:inset 0 0 0 1px var(--pmb-teal)}.pmb-tile svg{display:block;max-width:100%}.pmb-tile span{max-width:100%;text-align:center;overflow-wrap:anywhere}
.pmb-set{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;margin-bottom:12px}.pmb-set.w{grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}.pmb-set:last-child{margin:0}.pmb-set .pmb-tile{min-height:0;height:40px;padding:0}.pmb-set:not(.w) .pmb-tile{height:36px}.pmb-tile .f{margin:0!important;font-size:15px!important;color:var(--pmb-ink)!important;white-space:nowrap}.pmb-tray b{display:block;margin-bottom:5px;font-size:14px;font-weight:600;color:#5f6b72}
.pmb-board{position:relative;display:flex;flex-direction:column;min-width:0}
.pmb-stage{flex:1;display:grid;align-items:center;min-height:360px;padding:8px 0}
.pmb-svg{display:block;width:100%;background:#fff;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;outline-offset:-3px!important}.pmb-svg:focus:not(:focus-visible){outline:none}.pmb-svg.armed{cursor:copy}
.pmb-tools{position:relative;flex:none;display:flex;gap:6px}
.pmb-ib{width:38px;height:38px;display:grid;place-items:center;border:1.5px solid var(--pmb-line);border-radius:8px;background:#fff;color:var(--pmb-deep)!important;padding:0}.pmb-ib:hover{border-color:var(--pmb-teal);background:#eef9fb}.pmb-ib.on{border-color:var(--pmb-teal);background:#d9f1f6}.pmb-ib:disabled{opacity:.35;cursor:default}
.pmb-ib svg,.pmb-ring .mid svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.pmb-pill{position:absolute;display:flex;gap:2px;padding:3px;border-radius:10px;background:#fff;border:1.5px solid var(--pmb-line);box-shadow:0 4px 14px rgba(14,95,114,.18)}.pmb-pill .pmb-ib{border:0}
.pmb-bar{min-height:58px;padding:9px 10px 9px 16px;border-top:1.5px solid var(--pmb-line);display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:16px;color:var(--pmb-body)}
.pmb-bar.good{background:#e3f6ea;color:#00843c;font-weight:600}.pmb-bar.bad{background:#fde8e8;color:#c40000;font-weight:600}.pmb-bar.ask{background:#fff4d6;color:#8a4b00;font-weight:600}
.pmb-ghost{position:fixed;z-index:99;pointer-events:none;transform:translate(-50%,-50%)}
.pmb-ring{position:absolute;width:0;height:0;z-index:5}.pmb-ring::before{content:"";position:absolute;left:calc(var(--r)*-1px);top:calc(var(--r)*-1px);width:calc(var(--r)*2px);height:calc(var(--r)*2px);border-radius:50%;background:rgba(245,250,251,.97);border:1.5px solid var(--pmb-line);box-shadow:0 8px 28px rgba(14,95,114,.24)}
.pmb-ring button{position:absolute;transform:translate(-50%,-50%);width:46px;height:46px;padding:0;border-radius:50%;display:grid;place-items:center;border:1.5px solid var(--pmb-line);background:#fff;color:var(--pmb-ink)}.pmb-ring button:hover,.pmb-ring button:focus-visible{border-color:var(--pmb-teal);background:#cdeaf3}.pmb-ring .mid{width:38px;height:38px;color:var(--pmb-deep)}
.pmb-model{border:1.5px solid var(--pmb-line);border-radius:12px;padding:12px 16px;display:grid;gap:6px;justify-items:center;background:#fff}.pmb-model b{color:var(--pmb-ink);justify-self:start}
.pmb-savepop{position:absolute;right:0;bottom:46px;z-index:6;display:grid;gap:2px;padding:6px;border-radius:10px;background:#fff;border:1.5px solid var(--pmb-line);box-shadow:0 8px 28px rgba(14,95,114,.24)}.pmb-savepop button{height:38px;padding:0 14px;border:0;border-radius:7px;background:none;text-align:left;white-space:nowrap;font-weight:500;color:var(--pmb-ink)}.pmb-savepop button:hover{background:#e6f6fa}
.pmb-saved{margin-top:12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:14px}.pmb-sv{position:relative;display:inline-block}.pmb-sv [data-open]{padding:4px;border:1.5px solid var(--pmb-line);border-radius:8px;background:#fff}.pmb-sv [data-open]:hover{border-color:var(--pmb-teal)}.pmb-sv svg{display:block}.pmb-sv [data-open] svg{width:132px;height:88px}
.pmb-sv .x{position:absolute;right:-7px;top:-7px;width:24px;height:24px;padding:0;display:grid;place-items:center;border:1.5px solid var(--pmb-line);border-radius:50%;background:#fff}.pmb-sv .x:hover{border-color:#c40000;color:#c40000}.pmb-sv .x svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round}
@media (max-width:820px){.pmb{gap:10px}.pmb-main,.pmb-main.all{grid-template-columns:minmax(0,1fr)}.pmb-tray{border-right:0;border-bottom:1.5px solid var(--pmb-line);padding:8px}.pmb-tiles{grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:5px}.pmb-stage{min-height:0}.pmb-set.w{grid-template-columns:repeat(8,minmax(0,1fr));gap:3px}.pmb-set{margin-bottom:8px}.pmb-bar{padding-left:12px;min-height:76px}.pmb-q{align-items:flex-start}.pmb-q p{font-size:16px}}
@media (max-width:600px){.pmb-bar{flex-direction:column;align-items:stretch;gap:8px}.pmb-tools{justify-content:flex-end}.game:has(.pmb),.lab-b:has(.pmb){padding-left:6px;padding-right:6px}}
@media (max-width:360px){.pmb-q{flex-wrap:wrap;gap:10px}}
@media (max-width:480px){.pmb-set.w{grid-template-columns:repeat(6,minmax(0,1fr))}.pmb-tile .f{font-size:14px!important}.pmb-seg button{padding:0 9px;font-size:15px}.pmb-nav{gap:4px}.pmb-nav button{min-width:36px;padding:0;height:36px}.pmb-nav .free{padding:0 12px}}`;
function styles(){ if(document.getElementById("pmb-css")) return; const s=document.createElement("style"); s.id="pmb-css"; s.textContent=CSS; document.head.appendChild(s); }

/* ---------- the drawing board ---------- */
const IC={undo:'<path d="M8 5 4 9l4 4"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',redo:'<path d="m16 5 4 4-4 4"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',bin:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',box:'<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M11 4h2M11 20h2M4 11v2M20 11v2"/>',save:'<path d="M12 3v12M7 10l5 5 5-5M4 17v3h16v-3"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',copy:'<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>',turn:'<path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/>',split:'<circle cx="6" cy="12" r="3"/><circle cx="18" cy="12" r="3"/><path d="M12 4v3M12 17v3M12 10.500v3"/>'};
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`, ib=(k,l)=>`<button type="button" data-tok class="pmb-ib" data-act="${k}" aria-label="${l}" title="${l}">${icon(k)}</button>`;
const label=k=>cap(isIon(k)?ionName(k):NAME[k]||M.info(k).name);
/* everything, for free drawing */
const ALL=[["Atoms",0,"H C N O F S P Cl Br I Si He Ne Ar Li Na K Mg Ca Al Fe Cu Zn Ag Pb".split(" ")],["Ions",1,"Na+ K+ Mg2+ Ca2+ Al3+ Ag+ Cu2+ Zn2+ Pb2+ NH4+ F- Cl- Br- I- O^2- S^2- OH- NO3- CO32- SO42-".split(" ")],["Molecules",1,"H2O CO2 CH4 NH3 HCl".split(" ")]];
const FREE={ask:"Draw any particle model.",boxes:[{}],all:1}, FREE2={ask:"Draw any chemical reaction, before and after.",boxes:[{name:"Before"},{name:"After"}],arrow:true,all:1};

AS.PBOX.pad=function(host,o={}){ styles(); host.classList.add("pmb");
  host.innerHTML=`<div class="pmb-main"><div class="pmb-tray"></div><div class="pmb-board"><div class="pmb-stage"><svg class="pmb-svg" tabindex="0" role="application" aria-label="Drawing board. With a keyboard, press Enter on a particle in the tray to add it. On the board, Enter goes to the next particle, the arrow keys move it, R turns it, and Delete removes it."></svg></div><div class="pmb-pill" hidden></div><div class="pmb-ring" role="menu" aria-label="Quick menu" hidden></div><div class="pmb-bar"><div class="pmb-foot" role="status" aria-live="polite"></div><div class="pmb-tools">${ib("box","Select with a box")}${ib("undo","Undo")}${ib("redo","Redo")}${ib("bin","Start over")}${ib("save","Save drawing")}</div></div></div></div><div class="pmb-saved" hidden></div>`;
  const $=s=>host.querySelector(s), svg=$(".pmb-svg"), foot=$(".pmb-foot"), pill=$(".pmb-pill"), ring=$(".pmb-ring"), tray=$(".pmb-tray"), board=$(".pmb-board");
  let q=o.q||FREE, S0=startOf(q), S=o.state?clone(o.state):clone(S0), past=[], next=[], sel=[], show=false, armed=null, drag=null, note=null, bad=null, badBox=null, hov=null, ghost=null, over=null, touch=!!(window.matchMedia&&matchMedia("(hover:none)").matches), D=dims(q), G=frame(q,700);
  const locked=b=>!!(boxesOf(q)[b]||{}).lock, pieces=()=>q.all?ALL.flatMap(g=>g[2]):q.tray||[];
  const raw=e=>{ const r=svg.getBoundingClientRect(); return {x:(e.clientX-r.left)/G.k-G.ox,y:(e.clientY-r.top)/G.k}; }, onSvg=e=>{ const r=svg.getBoundingClientRect(); return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom; };
  /* the box at a point, or the nearest one, and the place in it */
  const at=p=>{ let best=null; G.L.forEach((l,b)=>{ const d=Math.hypot(Math.max(l.x-p.x,0,p.x-l.x-G.w),Math.max(l.y-p.y,0,p.y-l.y-G.h)); if(!best||d<best.d) best={b,d}; }); return {b:best.b,x:p.x-G.L[best.b].x,y:p.y-G.L[best.b].y,d:best.d}; };
  const fire=()=>o.onChange&&o.onChange(clone(S)), save=b=>{ past.push(b); if(past.length>120) past.shift(); next=[]; clear(); }, clear=()=>{ note=null; bad=null; badBox=null; };
  function edit(f){ const b=clone(S); f(); if(!same(b,S)) save(b); render(); if(!same(b,S)) fire(); }
  const FULL="There is no room there. Remove or move a particle first.", GIVEN=()=>`The ${boxesOf(q)[0].lock?boxesOf(q)[0].name:"given"} box is given. Draw in the other box.`;

  function trayHTML(){ $(".pmb-main").classList.toggle("all",!!q.all); const tile=(k,big)=>`<button type="button" data-tok class="pmb-tile" data-p="${k}" aria-label="${label(k)}" title="${label(k)}" aria-pressed="false">${!big&&isIon(k)&&ion(k).poly?`<b class="f">${fm(k)}</b>`:icon1(k,big?34:30)}${big?`<span>${label(k)}</span>`:""}</button>`;
    tray.innerHTML=q.all?ALL.map(([n,w,L])=>`<b>${n}</b><div class="pmb-set${w?" w":""}">${L.map(k=>tile(k,0)).join("")}</div>`).join(""):`<div class="pmb-tiles">${(q.tray||[]).map(k=>tile(k,1)).join("")}</div>`;
    tray.querySelectorAll("[data-p]").forEach(b=>{ const k=b.dataset.p; b.addEventListener("pointerdown",e=>{ if(e.button||drag) return; e.preventDefault(); touch=e.pointerType==="touch"; const g=document.createElement("div"); g.className="pmb-ghost"; g.innerHTML=icon1(k,40); g.style.display="none"; document.body.appendChild(g); start(e,{k:"piece",p:k,g,click:()=>{ armed=armed===k?null:k; sel=[]; clear(); render(); }}); });
      b.addEventListener("click",e=>{ if(e.detail===0){ const i=boxesOf(q).findIndex((_,i)=>!locked(i)); edit(()=>{ const m=putAt(k,{b:i,x:D.w/2,y:D.h/2}); if(m) sel=[m.id]; }); } }); }); }
  const putAt=(k,t,T=S)=>put(T,{id:T.n++,b:t.b,x:t.x,y:t.y,a:0,...make(k)},D);
  function help(){ const t=touch?"tap":"click", L=S.P.filter(p=>!locked(p.b)); if(armed==="box") return "Drag a box around the particles you want to move."; if(armed) return `${cap(t)} in ${G.n>1?"a":"the"} box to add ${/^[aeio]/i.test(label(armed))?"an":"a"} ${label(armed).toLowerCase().replace(/\((i+)\)/,m=>m.toUpperCase())}${NAME[armed]?" atom":""}. ${cap(t)} again to add more.`;
    if(!L.length) return `Drag a particle into ${G.n>1?"a":"the"} box, or ${t} it and then ${t} in the box.`; if(sel.length>1) return "Drag the box to move everything in it."; if(sel.length===1&&show){ const p=byId(S,sel[0]); if(p&&p.e&&p.e.length>1) return "Drag the round handle to turn the molecule."; }
    if(boxesOf(q).some(b=>b.orient)&&S.P.some(p=>p.e&&p.e.length>1)) return `${touch?"Tap":"Point at"} a molecule, then drag its round handle to turn it.`; if(S.P.some(p=>p.e&&p.e.length===1&&joins(p.e)&&!locked(p.b))) return "Drag nonmetal atoms next to each other to join them."; return `Drag a particle out of the box to remove it, or ${touch?"press and hold":"right-click"} for a quick menu.`; }
  const bounds=ids=>{ const L=ids.map(i=>byId(S,i)).filter(Boolean); return {x0:Math.min(...L.map(p=>G.L[p.b].x+p.x-reach(p,G.s)))-6,x1:Math.max(...L.map(p=>G.L[p.b].x+p.x+reach(p,G.s)))+6,y0:Math.min(...L.map(p=>G.L[p.b].y+p.y-reach(p,G.s)))-6,y1:Math.max(...L.map(p=>G.L[p.b].y+p.y+reach(p,G.s)))+6}; };
  /* the handle that turns a molecule. It sits on the ring around the molecule, on a side with open space, and goes around with it */
  const side={}; function handle(){ if(armed||drag&&drag.k!=="turn") return null; const id=drag?drag.a:sel.length===1?sel[0]:sel.length?null:hov, p=id!=null&&byId(S,id); if(!p||!p.e||p.e.length<2||locked(p.b)) return null; const cx=G.L[p.b].x+p.x, cy=G.L[p.b].y+p.y, r=reach(p,G.s)+4+6/G.k, pt=u=>({id,cx,cy,x:cx+r*Math.cos(u*RAD),y:cy+r*Math.sin(u*RAD),on:!!drag}); if(drag) return pt(drag.u);
    let best=null; [-90,0,180,90,-45,-135,45,135].forEach((u,i)=>{ const t=pt(u), m=14/G.k; let n=i+(side[id]===u?-3:0); if(t.y<m||t.y>G.VH-m||t.x-m<-G.ox||t.x+m>G.VW+G.ox) n+=500; const l=G.L[p.b]; if(t.x-m<l.x||t.x+m>l.x+G.w||t.y-m<l.y||t.y+m>l.y+G.h) n+=30; S.P.forEach(q=>{ if(q.id!==id){ const d=Math.min(...shape(q).map(a=>Math.hypot(G.L[q.b].x+q.x+a.x*G.s-t.x,G.L[q.b].y+q.y+a.y*G.s-t.y)-a.r*G.s)); if(d<m) n+=60+(m-d); } }); if(!best||n<best.n) best={n,u,t}; }); side[id]=best.u; best.t.u=best.u; return best.t; }
  const onHandle=p=>{ const t=handle(); return t&&Math.hypot(p.x-t.x,p.y-t.y)<(touch?24:15)/G.k?t:null; };
  function render(){ const W=svg.getBoundingClientRect().width; if(W){ G=frame(q,W); svg.style.height=F(G.H)+"px"; svg.setAttribute("viewBox",`${F(-G.ox)} 0 ${F(W/G.k)} ${F(G.VH)}`); }
    sel=sel.filter(i=>byId(S,i)); if(hov!=null&&!byId(S,hov)) hov=null; svg.innerHTML=draw(S,G,{sel:sel.length===1||drag&&drag.k==="box"?sel:[],bad,badBox,hov:drag?null:hov,ghost:drag?null:ghost,over,turn:handle(),box:drag&&drag.box||(sel.length>1?bounds(sel):null)}); svg.classList.toggle("armed",!!armed);
    tray.querySelectorAll("[data-p]").forEach(b=>{ const on=armed===b.dataset.p; b.classList.toggle("on",on); b.setAttribute("aria-pressed",on); });
    foot.parentNode.className="pmb-bar"+(note?" "+note.c:""); const t=note?note.t:help(); if(foot.innerHTML!==t) foot.innerHTML=t;
    const T=$(".pmb-tools").children, mine=S.P.filter(p=>!locked(p.b)); T[0].disabled=!mine.length; T[0].classList.toggle("on",armed==="box"); T[0].setAttribute("aria-pressed",armed==="box"); T[1].disabled=!past.length; T[2].disabled=!next.length; T[3].disabled=same(S.P,S0.P); T[4].disabled=!S.P.length; placePill(); }
  function placePill(){ if(!sel.length||!show||drag){ pill.hidden=true; pill.dataset.k=""; return; } const p=sel.length===1&&byId(S,sel[0]), mol=p&&p.e&&p.e.length>1, key=mol?"mol":"any"; if(pill.dataset.k!==key){ pill.dataset.k=key; pill.innerHTML=(mol?ib("split","Break apart into atoms"):"")+ib("copy","Copy")+ib("bin","Remove"); }
    pill.hidden=false; const b=bounds(sel), w=pill.offsetWidth, h=pill.offsetHeight, br=board.getBoundingClientRect(), sr=svg.getBoundingClientRect(), ox=sr.left-br.left, oy=sr.top-br.top, k=G.k, X=x=>clamp(x,6,br.width-w-6), Y=y=>clamp(y,4,oy+sr.height-h-2), cx=(b.x0+b.x1)/2, cy=(b.y0+b.y1)/2, px=x=>ox+(x+G.ox)*k, py=y=>oy+y*k; let best=null;
    [[px(cx)-w/2,py(b.y1)+6],[px(cx)-w/2,py(b.y0)-h-6],[px(b.x1)+8,py(cy)-h/2],[px(b.x0)-w-8,py(cy)-h/2]].forEach(([x,y],i)=>{ x=X(x); y=Y(y); let n=i*30; const hit=(x0,y0,x1,y1)=>Math.max(0,Math.min(x+w,x1)-Math.max(x,x0))*Math.max(0,Math.min(y+h,y1)-Math.max(y,y0)); n+=hit(px(b.x0),py(b.y0),px(b.x1),py(b.y1))*5; const T=handle(); if(T) n+=hit(px(T.x)-16,py(T.y)-16,px(T.x)+16,py(T.y)+16)*20; S.P.forEach(t=>{ if(sel.includes(t.id)) return; const r=reach(t,G.s), tx=G.L[t.b].x+t.x, ty=G.L[t.b].y+t.y; n+=hit(px(tx-r),py(ty-r),px(tx+r),py(ty+r)); }); if(!best||n<best.n) best={n,x,y}; }); pill.style.left=best.x+"px"; pill.style.top=best.y+"px"; }

  /* what is under the pointer */
  function hit(p){ let best=null; S.P.forEach(t=>{ if(locked(t.b)) return; const x=p.x-G.L[t.b].x-t.x, y=p.y-G.L[t.b].y-t.y, d=Math.min(...shape(t).map(a=>Math.hypot(x-a.x*G.s,y-a.y*G.s)-a.r*G.s)), mol=t.e&&t.e.length>1&&Math.hypot(x,y)<reach(t,G.s)*.8?0:d; if(mol<(touch?10:3)/G.k&&(!best||d<best.d)) best={d,t}; }); return best&&best.t; }
  const inSet=p=>{ if(sel.length<2) return false; const b=bounds(sel); return p.x>=b.x0&&p.x<=b.x1&&p.y>=b.y0&&p.y<=b.y1; };

  /* ---- pointer: every move starts again from the drawing as it was, so what students see is what they get ---- */
  function start(e,d){ drag=Object.assign({x:e.clientX,y:e.clientY,S0:clone(S),sel0:sel.slice(),on:false,id:e.pointerId},d); addEventListener("pointermove",move); addEventListener("pointerup",up); addEventListener("pointercancel",cancel); if(touch&&d.k!=="piece"&&d.k!=="turn") drag.hold=setTimeout(()=>{ if(drag&&!drag.on){ const p={clientX:drag.x,clientY:drag.y}; stop(); openRing(p); } },480); }
  function stop(){ removeEventListener("pointermove",move); removeEventListener("pointerup",up); removeEventListener("pointercancel",cancel); if(drag){ clearTimeout(drag.hold); if(drag.g) drag.g.remove(); } over=null; drag=null; }
  function cancel(e){ if(!drag||e&&e.pointerId!==drag.id) return; S=drag.S0; sel=drag.sel0; stop(); render(); }
  /* several particles move together, and stop at the nearest place where all of them fit */
  function moveSet(ids,dx,dy,b){ const L=ids.map(i=>byId(S,i)), O=L.map(p=>[p.x,p.y]), rest={P:S.P.filter(p=>!ids.includes(p.id))}; L.forEach(p=>p.b=b); const go=(u,v)=>L.forEach((p,i)=>{ p.x=O[i][0]+u; p.y=O[i][1]+v; });
    go(dx,dy); let lx=0, hx=0, ly=0, hy=0; L.forEach(p=>{ const c={...p}; fence(c,D); lx=Math.max(lx,c.x-p.x); hx=Math.min(hx,c.x-p.x); ly=Math.max(ly,c.y-p.y); hy=Math.min(hy,c.y-p.y); }); dx+=lx||hx; dy+=ly||hy; const ok=()=>L.every(p=>inside(p,D)&&free(rest,p,D));
    for(let r=0;r<D.w;r+=4){ const n=r?Math.max(10,Math.round(r*.8)):1; for(let i=0;i<n;i++){ go(dx+r*Math.cos(6.2832*i/n),dy+r*Math.sin(6.2832*i/n)); if(ok()) return true; } } return false; }
  function move(e){ if(!drag||e.pointerId!==drag.id) return; const N=drag; if(!N.on&&Math.hypot(e.clientX-N.x,e.clientY-N.y)<(N.stamp&&touch?12:5)) return; if(!N.on){ N.on=true; clear(); clearTimeout(N.hold); if(N.k!=="turn") show=false; armed=null; ghost=null; }
    if(e.cancelable) e.preventDefault(); const p=raw(e), t=at(p), inB=onSvg(e)&&t.d<14; S=clone(N.S0); N.out=false; N.full=false; over=null; let g=false;
    if(N.k==="piece"){ if(inB&&!locked(t.b)){ over=G.n>1?t.b:null; const m=putAt(N.p,t); if(m) sel=[m.id]; else { N.full=true; g=true; } } else { g=true; sel=[]; N.given=inB&&locked(t.b); } }
    else if(N.k==="one"){ const m=byId(S,N.a); if(!inB) N.out=true; else if(locked(t.b)){ N.given=true; } else { over=G.n>1?t.b:null; m.b=t.b; m.x=t.x+N.dx; m.y=t.y+N.dy; const r=put(S,m,D); if(!r){ S=clone(N.S0); N.full=true; } sel=[r?r.id:N.a]; } if(N.out){ S.P=S.P.filter(q=>q.id!==N.a); g=true; } }
    else if(N.k==="set"){ if(!inB) N.out=true; else if(!locked(t.b)){ over=G.n>1?t.b:null; if(!moveSet(N.ids,t.x-N.px,t.y-N.py,t.b)){ S=clone(N.S0); N.full=true; } } if(N.out) S.P=S.P.filter(q=>!N.ids.includes(q.id)); }
    else if(N.k==="turn"){ const m=byId(S,N.a), v=Math.round((Math.atan2(p.y-G.L[m.b].y-m.y,p.x-G.L[m.b].x-m.x)/RAD-N.a0)/5)*5; m.a=(((m.a||0)+v)%360+360)%360; N.u=(N.u0??=N.u)+v; settle(S,m,D); }
    else if(N.k==="box"){ N.box={x0:Math.min(N.px,p.x),y0:Math.min(N.py,p.y),x1:Math.max(N.px,p.x),y1:Math.max(N.py,p.y)}; const L=S.P.filter(q=>{ if(locked(q.b)) return false; const x=G.L[q.b].x+q.x, y=G.L[q.b].y+q.y; return x>=N.box.x0&&x<=N.box.x1&&y>=N.box.y0&&y<=N.box.y1; }), b=L.length?at({x:N.px,y:N.py}).b:0, own=L.some(q=>q.b===b)?b:L.length&&L[0].b; sel=L.filter(q=>q.b===own).map(q=>q.id); }
    if(N.g){ N.g.style.left=e.clientX+"px"; N.g.style.top=e.clientY+"px"; N.g.style.display=g?"":"none"; } render(); }
  function up(e){ if(!drag||e.pointerId!==drag.id) return; const N=drag; if(!N.on){ stop(); if(N.click) N.click(e); else render(); return; } const b=N.S0, ch=!same(b.P,S.P); if(!ch) S=b; stop(); if(ch) save(b); if(N.full) note={c:"ask",t:FULL}; else if(N.given&&!ch) note={c:"ask",t:GIVEN()}; if(N.k==="turn"){ side[N.a]=null; sel=N.sel0; } if(N.k==="box") show=!!sel.length; hover(e); render(); if(ch) fire(); }
  function hover(e){ const was=hov; hov=null; ghost=null; svg.style.cursor=""; if(e.pointerType==="touch"||!onSvg(e)||drag) return; const p=raw(e); if(armed&&armed!=="box"){ const t=at(p); if(t.d<14&&!locked(t.b)){ const T=clone(S), m=putAt(armed,t,T); if(m) ghost=m; } return; } if(armed) return; if(was!=null&&byId(S,was)&&!sel.length){ hov=was; const t=onHandle(p); if(t){ svg.style.cursor="grab"; return; } const q=byId(S,was), d=Math.hypot(p.x-G.L[q.b].x-q.x,p.y-G.L[q.b].y-q.y); if(!hit(p)&&q.e&&q.e.length>1&&d<reach(q,G.s)+12/G.k) return; hov=null; } if(onHandle(p)){ svg.style.cursor="grab"; return; } const h=hit(p); hov=h&&!inSet(p)?h.id:null; svg.style.cursor=h||inSet(p)?"grab":""; }
  function stamp(k,p){ const t=at(p); if(t.d>=14) return; if(locked(t.b)){ note={c:"ask",t:GIVEN()}; render(); return; } let m=null; edit(()=>{ m=putAt(k,t); sel=[]; }); if(!m){ note={c:"ask",t:FULL}; render(); } }
  svg.addEventListener("touchstart",e=>{ touch=true; const p=raw(e.touches[0]); if(onHandle(p)||armed==="box"||!armed&&(hit(p)||inSet(p))) e.preventDefault(); },{passive:false});
  /* with words on the page selected, the browser would start its own drag of them and stop ours */
  ["mousedown","dragstart"].forEach(t=>svg.addEventListener(t,e=>e.preventDefault())); host.addEventListener("dragstart",e=>e.preventDefault());
  svg.addEventListener("pointerdown",e=>{ if(e.button||drag) return; touch=e.pointerType==="touch"; svg.focus({preventScroll:true}); const p=raw(e), T=onHandle(p); if(T){ clear(); return start(e,{k:"turn",a:T.id,u:T.u,a0:Math.atan2(p.y-T.cy,p.x-T.cx)/RAD,click:()=>{ sel=[T.id]; act("turn",true); }}); } const t=at(p), h=hit(p), P=armed, box={k:"box",px:p.x,py:p.y};
    if(P==="box"){ sel=[]; return start(e,{...box,click:()=>{ armed=null; render(); }}); }
    const pick=h&&{k:"one",a:h.id,dx:h.x-t.x,dy:h.y-t.y}; if(h&&t.b!==h.b){ pick.dx=0; pick.dy=0; }
    if(P) return start(e,{...(pick||(touch?{k:"none"}:box)),stamp:1,click:()=>stamp(P,p)});
    if(inSet(p)) return start(e,{k:"set",ids:sel.slice(),px:t.x,py:t.y,click:()=>{ sel=[]; render(); }});
    if(h) return start(e,{...pick,click:()=>{ const open=show&&sel.length===1&&sel[0]===h.id; sel=open?[]:[h.id]; show=!open; clear(); render(); }});
    sel=[]; show=false; render(); start(e,touch?{k:"none"}:box); });
  svg.addEventListener("pointermove",e=>{ if(drag) return; const a=hov, g=ghost; hover(e); if(a!==hov||g||ghost) render(); }); svg.addEventListener("pointerleave",()=>{ if(drag) return; hov=null; ghost=null; render(); });

  /* ---- quick menu: right-click, or press and hold ---- */
  let seat=null; function openRing(e){ const p=raw(e), t=at(p), h=hit(p); if(t.d>=14) return; if(locked(t.b)){ note={c:"ask",t:GIVEN()}; render(); return; } armed=null; ghost=null; seat={t,on:h&&h.id}; sel=h?[h.id]:[]; show=false; clear(); render(); const L=q.all?"H C N O Cl Na+ Cl- H2O Ca2+ Mg Cu Ne CO2 O^2-".split(" "):pieces(), n=L.length, r=n>9?92:66;
    ring.innerHTML=L.map((k,i)=>{ const u=(-90+360*i/n)*RAD; return `<button type="button" data-tok role="menuitem" data-p="${k}" aria-label="${label(k)}" title="${label(k)}" style="left:${F(Math.cos(u)*r)}px;top:${F(Math.sin(u)*r)}px${n>12?";width:40px;height:40px":""}">${icon1(k,30)}</button>`; }).join("")+`<button type="button" data-tok role="menuitem" class="mid" data-p="${h?"bin":"x"}" style="left:0;top:0" aria-label="${h?"Remove":"Close"}" title="${h?"Remove":"Close"}">${icon(h?"bin":"x")}</button>`;
    ring.style.setProperty("--r",r+32); ring.hidden=false; const b=board.getBoundingClientRect(), m=r+34; ring.style.left=(b.width<2*m?b.width/2:clamp(e.clientX-b.left,m,b.width-m))+"px"; ring.style.top=clamp(e.clientY-b.top,m,Math.max(m,b.height-m))+"px"; }
  const closeRing=()=>{ if(!ring.hidden){ ring.hidden=true; ring.innerHTML=""; } };
  ring.addEventListener("click",e=>{ const b=e.target.closest("[data-p]"); if(!b) return; const k=b.dataset.p, {t,on}=seat; closeRing(); if(k==="x"){ render(); return; } if(k==="bin"){ edit(()=>{ S.P=S.P.filter(p=>p.id!==on); sel=[]; }); return; } let m=null; edit(()=>{ m=putAt(k,t); sel=m?[m.id]:[]; }); if(!m){ note={c:"ask",t:FULL}; render(); } });
  ring.addEventListener("contextmenu",e=>e.preventDefault()); svg.addEventListener("contextmenu",e=>{ e.preventDefault(); if(drag||!ring.hidden) return; if(e.clientX||e.clientY) openRing(e); });
  document.addEventListener("pointerdown",e=>{ if(!ring.hidden&&!ring.contains(e.target)) closeRing(); },true);

  /* ---- small buttons ---- */
  function act(k,inPill){ if(k==="undo"||k==="redo"){ const [a,b]=k==="undo"?[past,next]:[next,past]; if(!a.length) return; b.push(clone(S)); S=a.pop(); sel=[]; clear(); render(); fire(); return; } if(k==="box"){ armed=armed==="box"?null:"box"; sel=[]; clear(); render(); return; } if(k==="bin"&&!inPill){ edit(()=>{ S={n:S.n,P:clone(S0.P)}; sel=[]; armed=null; }); return; }
    if(!sel.length) return; if(k==="bin"){ edit(()=>{ S.P=S.P.filter(p=>!sel.includes(p.id)); sel=[]; }); return; } const p=byId(S,sel[0]);
    if(k==="turn") edit(()=>{ p.a=((p.a||0)+45)%360; settle(S,p,D); });
    if(k==="split") edit(()=>{ const L=shape(p); S.P=S.P.filter(t=>t!==p); const N=L.map(a=>({id:S.n++,b:p.b,x:p.x+a.x*D.s*1.9,y:p.y+a.y*D.s*1.9,a:0,e:[a.el]})), old=S.P.slice(); /* the atoms land far enough apart that they do not join again at once */
      const clearOf=(m,L)=>L.every(t=>t.b!==m.b||space(m,t,D.s)>(t.e&&joins(t.e)?10:3)*D.s); N.forEach((m,i)=>{ const x=m.x, y=m.y, T=old.concat(N.slice(0,i)); let done=false; for(let r=0;r<D.w&&!done;r+=4) for(let j=0;j<(r?24:1)&&!done;j++){ m.x=x+r*Math.cos(j*.2618); m.y=y+r*Math.sin(j*.2618); done=inside(m,D)&&clearOf(m,T); } if(!done){ m.x=x; m.y=y; } S.P.push(m); if(!done) settle(S,m,D); }); sel=N.map(m=>m.id); show=false; sel=[]; });
    if(k==="copy"){ let ok=false; edit(()=>{ const old=clone(S), b=bounds(sel), C=sel.map(i=>({...clone(byId(S,i)),id:S.n++})); S.P.push(...C); const ids=C.map(c=>c.id), w=b.x1-b.x0; ok=moveSet(ids,C[0].x+w+(b.x1-G.L[p.b].x)>D.w&&b.x0-G.L[p.b].x>w?-w:w,0,p.b); if(ok) sel=ids; else S=old; }); if(!ok){ note={c:"ask",t:FULL}; render(); } } }
  $(".pmb-tools").addEventListener("click",e=>{ const b=e.target.closest("[data-act]"); if(b&&b.dataset.act!=="save") act(b.dataset.act); });
  pill.addEventListener("click",e=>{ const b=e.target.closest("[data-act]"); if(b) act(b.dataset.act,true); });
  svg.addEventListener("keydown",e=>{ const z=(e.ctrlKey||e.metaKey)&&e.key.toLowerCase(), mine=S.P.filter(p=>!locked(p.b)); if(z==="z"||z==="y"){ e.preventDefault(); act(z==="y"||e.shiftKey?"redo":"undo"); return; } if(z) return; if(e.key==="Escape"){ closeRing(); armed=null; sel=[]; show=false; ghost=null; render(); return; }
    if(e.key==="Enter"&&mine.length){ e.preventDefault(); const i=mine.findIndex(p=>p.id===sel[0]); sel=[mine[(i+1)%mine.length].id]; show=true; clear(); render(); return; } if(!sel.length) return; if(e.key==="Delete"||e.key==="Backspace"){ e.preventDefault(); act("bin",true); return; } if(e.key.toLowerCase()==="r"){ act("turn",true); return; }
    const v={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key]; if(!v) return; e.preventDefault(); edit(()=>{ if(sel.length>1){ const L=clone(S); if(!moveSet(sel,...v,byId(S,sel[0]).b)) S=L; return; } const p=byId(S,sel[0]), r=reach(p,D.s); let b=p.b; if(v[0]>0&&p.x+r+12>D.w&&b+1<G.n&&!locked(b+1)){ p.b++; p.x=r+6; } else if(v[0]<0&&p.x-r-12<0&&b&&!locked(b-1)){ p.b--; p.x=D.w-r-6; } else { p.x+=v[0]; p.y+=v[1]; } fence(p,D); const m=join(S,p,D); if(!settle(S,m,D)) S=clone(S); sel=[m.id]; }); });
  saver();
  /* ---- save: a picture file, a copy to paste, or a drawing kept in this browser ---- */
  async function picture(){ const k=3, d=new DOMParser().parseFromString(figure(S,q,{w:720}).replace(' style="max-width:100%;height:auto"',""),"image/svg+xml").documentElement, w=+d.getAttribute("width"), h=+d.getAttribute("height"), f=w/+d.getAttribute("viewBox").split(" ")[2], T=[...d.querySelectorAll("text")]; T.forEach(t=>t.remove()); d.setAttribute("width",w*k); d.setAttribute("height",h*k);
    const c=document.createElement("canvas"); c.width=w*k; c.height=h*k; const g=c.getContext("2d"); g.fillStyle="#fff"; g.fillRect(0,0,c.width,c.height); const im=new Image(); im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(d)); await im.decode(); g.drawImage(im,0,0,c.width,c.height); g.setTransform(k*f,0,0,k*f,0,0); g.textAlign="center"; T.forEach(t=>{ g.font=`${t.getAttribute("font-weight")} ${t.getAttribute("font-size")}px ${FONT}`; g.fillStyle=t.getAttribute("fill"); g.fillText(t.textContent,+t.getAttribute("x"),+t.getAttribute("y")); }); return new Promise(r=>c.toBlob(r,"image/png")); }
  function saver(){ const btn=$('[data-act="save"]'), strip=$(".pmb-saved"), key="particle-saved-drawings", say=(c,t)=>{ note={c,t}; render(); }; let pop=null; const readAll=()=>{ try{ return JSON.parse(localStorage.getItem(key))||[]; }catch(e){ return []; } }, write=L=>{ try{ localStorage.setItem(key,JSON.stringify(L)); return true; }catch(e){ return false; } }, slim=()=>({arrow:q.arrow,s:q.s,boxes:boxesOf(q).map(b=>({name:b.name,lock:b.lock}))}), told=()=>document.dispatchEvent(new CustomEvent("pmb-saved"));
    /* a saved drawing opens on a board with the same number of boxes */
    const paint=()=>{ const L=readAll().map((s,i)=>[s,i]).filter(([s])=>s.q.boxes.length===boxesOf(q).length); strip.hidden=!L.length; strip.innerHTML=L.length?"<b>Saved drawings</b>"+L.map(([s,i],n)=>`<span class="pmb-sv"><button type="button" data-tok data-open="${i}" aria-label="Open saved drawing ${n+1}" title="Open this drawing">${figure(s.S,s.q,{w:640})}</button><button type="button" data-tok class="x" data-del="${i}" aria-label="Remove saved drawing ${n+1}" title="Remove">${icon("x")}</button></span>`).join(""):""; };
    const close=()=>{ if(pop){ pop.remove(); pop=null; btn.setAttribute("aria-expanded","false"); } }; btn.setAttribute("aria-haspopup","menu"); btn.addEventListener("click",()=>{ if(pop){ close(); return; } pop=document.createElement("div"); pop.className="pmb-savepop"; pop.setAttribute("role","menu"); pop.innerHTML=[["file","Download picture"],["copy","Copy picture"],["keep","Keep for later"]].map(([k,t])=>`<button type="button" data-tok role="menuitem" data-k="${k}">${t}</button>`).join(""); btn.parentNode.appendChild(pop); btn.setAttribute("aria-expanded","true"); pop.addEventListener("click",e=>{ const b=e.target.closest("[data-k]"); if(b){ e.stopPropagation(); close(); go(b.dataset.k); } }); });
    document.addEventListener("pointerdown",e=>{ if(pop&&!pop.contains(e.target)&&!btn.contains(e.target)) close(); }); btn.parentNode.addEventListener("keydown",e=>{ if(e.key==="Escape"&&pop){ close(); btn.focus(); } });
    async function go(k){ if(k==="keep"){ const L=readAll(), s={S:clone(S),q:slim()}; if(L.some(x=>same(x,s))) return say("good","This drawing is already saved."); if(L.length>=24) return say("ask","There is room for 24 saved drawings. Remove one first."); L.push(s); if(write(L)){ told(); say("good","Saved in this browser. Click a saved drawing to open it again."); } else say("ask","This browser is not keeping data. Download the picture instead."); return; }
      try{ if(k==="copy"){ await navigator.clipboard.write([new ClipboardItem({"image/png":picture()})]); return say("good","Copied. Paste the picture into a document or slide."); } const u=URL.createObjectURL(await picture()), a=document.createElement("a"); a.href=u; a.download="particle-model.png"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); say("good","The picture is in your downloads."); } catch(e){ say("ask",k==="copy"?"This browser does not allow copying here. Download the picture instead.":"The picture could not be made. Try again."); } }
    strip.addEventListener("click",e=>{ const d=e.target.closest("[data-del]"), b=e.target.closest("[data-open]"); if(d){ const L=readAll(); L.splice(+d.dataset.del,1); write(L); told(); } else if(b){ const s=readAll()[+b.dataset.open]; /* a box that is given stays as it is */ if(s) edit(()=>{ let n=Math.max(S.n,s.S.n); S.P=S.P.filter(p=>locked(p.b)).concat(s.S.P.filter(p=>!locked(p.b)).map(p=>({...p,id:n++}))); S.n=n; sel=[]; armed=null; }); } });
    document.addEventListener("pmb-saved",()=>{ if(strip.isConnected) paint(); }); paint(); host.addEventListener("pmb-new",paint); }
  trayHTML(); new ResizeObserver(()=>{ if(!drag) render(); }).observe(board); render();
  return {host,redraw:render,get:()=>clone(S),changed:()=>!same(S.P,S0.P),set(s,nq){ if(nq){ q=nq; D=dims(q); S0=startOf(q); } closeRing(); if(drag) stop(); S=s?clone(s):clone(S0); past=[]; next=[]; sel=[]; show=false; armed=null; hov=null; ghost=null; clear(); trayHTML(); render(); host.dispatchEvent(new CustomEvent("pmb-new")); },say(c,t,b,box){ note=c?{c,t}:null; bad=b&&b.length?b:null; badBox=box==null||c!=="bad"||G.n<2?null:box; sel=[]; show=false; ghost=null; render(); }}; };

/* ---------- a set of questions, plus a free board ---------- */
/* data-tok on the buttons: site.js leaves such buttons alone instead of marking the last one clicked as selected */
AS.PBOX.quiz=function(host,Qs,o={}){ styles(); const key=o.key||"particle-builder-v1"; let mem={}; try{ mem=JSON.parse(localStorage.getItem(key))||{}; }catch(e){} ["d","ok","t","w"].forEach(k=>mem[k]=mem[k]||{}); const keep=()=>{ try{ localStorage.setItem(key,JSON.stringify(mem)); }catch(e){} };
  host.classList.add("pmb"); host.innerHTML=`<nav class="pmb-nav" aria-label="Questions">${Qs.map((q,i)=>`<button type="button" data-tok data-i="${i}" aria-label="Question ${i+1}">${i+1}</button>`).join("")}${o.free===false?"":`<button type="button" data-tok class="free" data-i="free" aria-label="Free draw">Free draw</button>`}</nav><div class="pmb-q"><div></div><button type="button" data-tok class="pmb-check">Check</button></div><div class="pmb-pad"></div><div class="pmb-model" hidden></div>`;
  const $=s=>host.querySelector(s), isFree=()=>typeof cur==="string", Q=()=>cur==="free"?FREE:cur==="free2"?FREE2:Qs[cur]; let cur=mem.at??0; if(isFree()?o.free===false:!Qs[cur]) cur=0;
  const pad=AS.PBOX.pad($(".pmb-pad"),{q:Q(),state:mem.d[cur],onChange:s=>{ mem.d[cur]=s; if(mem.ok[cur]){ delete mem.ok[cur]; nav(); } keep(); }}); $(".pmb-pad").classList.remove("pmb");
  const nav=()=>host.querySelectorAll(".pmb-nav button").forEach(b=>{ const i=b.dataset.i; b.setAttribute("aria-current",i===(isFree()?"free":String(cur))); b.classList.toggle("done",!!mem.ok[i]); });
  function model(){ const m=$(".pmb-model"), q=Q(); if(isFree()||(mem.t[cur]||0)<3){ m.hidden=true; return; } m.hidden=false; m.innerHTML=`<b>One correct drawing</b>${figure(build(q),q,{w:clamp(host.clientWidth-36,280,660),label:"A correct drawing"})}`; }
  function show(){ const q=Q(); $(".pmb-q div").innerHTML=`<p>${rich(q.ask)}${q.src?`<small>${q.src}</small>`:""}</p>${isFree()?`<div class="pmb-seg" role="group" aria-label="Number of boxes">${[["free","One box"],["free2","Before and after"]].map(([k,t])=>`<button type="button" data-tok data-f="${k}" aria-pressed="${cur===k}">${t}</button>`).join("")}</div>`:""}`; nav(); model(); }
  const go=i=>{ cur=i; mem.at=i; if(typeof i==="string") mem.f=i; keep(); pad.set(mem.d[i],Q()); show(); };
  $(".pmb-nav").addEventListener("click",e=>{ const b=e.target.closest("[data-i]"); if(b) go(b.dataset.i==="free"?mem.f||"free":+b.dataset.i); }); $(".pmb-q").addEventListener("click",e=>{ const b=e.target.closest("[data-f]"); if(b) go(b.dataset.f); });
  $(".pmb-check").addEventListener("click",()=>{ const S=pad.get(), q=Q(), r=isFree()?read(q,S):grade(q,S); let t=r.msg;
    if(!isFree()){ if(r.ok) mem.ok[cur]=1; else { delete mem.ok[cur]; if(!r.wait){ const now=JSON.stringify(S.P); if(mem.w[cur]!==now){ mem.w[cur]=now; mem.t[cur]=(mem.t[cur]||0)+1; } if(mem.t[cur]>1&&r.look) t+=" "+r.look; } } } keep();
    const c=r.ok?"good":r.wait?"ask":"bad"; pad.say(c,`<span>${isFree()&&r.ok?"":{good:/^Correct/.test(t)?"":"Correct. ",bad:"Not quite. ",ask:"Not yet. "}[c]}${t}</span>`,r.wait?null:r.bad,r.box); nav(); model(); });
  show(); return {pad,go,grade:()=>isFree()?null:grade(Q(),pad.get())}; };
})();
