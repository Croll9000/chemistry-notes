/* Answer builders: half-reactions and other ionic equations, nuclear equations, ICE tables and Bohr models.
   Load after site.js. Bohr models also need particle-kit.js, which has the shared drawing (AS.MODELS.bohr). This file adds its own styles.
   AS.BUILD.quiz(host, questions, {key})       a numbered set of questions. The types can be mixed
   AS.BUILD.ask(host, question, {key, bare, onCheck})   one question, for a lab or a Learning Check. bare: the words of the question are already on the page
   AS.BUILD.pad(host, {q, state, onChange})    only the board
   AS.BUILD.grade(question, state)             returns {ok, wait, almost, msg, look, bad}. wait: nothing is wrong yet, so it is not a try. look: what to look at, for a second try
   AS.BUILD.build(question)                    one correct answer
   AS.BUILD.figure(state, question)            a finished picture of an answer (HTML)
   In A.QSet: {type:"build", stem:"...", build:{type:"nuclear", ...}, explain:"..."}

   Every question has type, ask, src (where the facts come from) and good (what to say when it is right).
   Chemicals: "Zn", "H2O", "Zn2+", "e-". Write ^ before the charge when the formula has more than one atom, or when a number could be read two ways: "MnO4^-", "O^2-".

   type "half": any equation with charges
     tray   the tiles: ["Zn","Zn2+","e-"]
     want   {L:{Zn:1}, R:{"Zn2+":1,"e-":2}} with the smallest whole numbers
     kind   "ox", "red", or nothing for an overall equation
     totals true shows the total charge of each side while students work
   type "nuclear"
     L, R   what is given: ["U-238","neutron"]. A side that is not in "open" cannot be changed
     open   "R" (default), "L" or "LR"
     tray   the tiles: "nuclide" (empty boxes for the mass number, atomic number and symbol), "alpha", "beta", "positron", "neutron", "proton", "gamma"
     want   {L:{"U-238":1}, R:{"Th-234":1, alpha:1}}, with what is given
     name   the name of the process, such as "alpha decay"
   type "ice"
     eq     "N2(g) + 3H2(g) <=> 2NH3(g)". Liquids and solids get no column
     I      the initial concentrations, as they are written in the question: ["0.500","1.50","0"], without liquids and solids
     give   rows that are filled in already: ["I"]
     x      a number when students fill in numbers instead of x, such as .1
     reverse true when the reaction goes to the left
   type "bohr"
     Z, A, charge   the atom or ion. A is the mass number
     excited true for any excited state
     nucleus "given" when the protons and neutrons are drawn already

   State: half and nuclear {n, T:[{id, d:"L" or "R", k, c}]}, and a nuclide also has a, z and s. ice {v:{"I0":"0.500", "C0":"-x"}}. bohr {p, n, e:[2,8,1]} */
(function(){
"use strict";
const AS=window.AS=window.AS||{}; if(AS.BUILD) return;
const INK="#1b2328", RED="#c40000", MINUS="−", clone=o=>JSON.parse(JSON.stringify(o)), same=(a,b)=>JSON.stringify(a)===JSON.stringify(b), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const SIDE={L:"left",R:"right"}, other=d=>d==="L"?"R":"L";
const no=(msg,look,bad,more)=>Object.assign({ok:false,msg,look,bad:bad||[]},more), wait=(msg,bad,more)=>Object.assign({ok:false,wait:true,msg,bad:bad||[]},more), yes=q=>({ok:true,bad:[],msg:q.good||""});
const SYM=()=>AS.NUC.SYM, NAME=()=>AS.NUC.NAME, nameOf=s=>NAME()[SYM().indexOf(s)]||s;

/* ---------- formulas ---------- */
const memo=f=>{ const m={}; return k=>m[k]||(m[k]=f(k)); };
/* "Zn2+" -> {f:"Zn", q:2} */
const chem=memo(k=>{ if(k==="e-") return {f:"e",q:-1,atoms:{}}; const m=k.includes("^")?/^(.+)\^(\d*)([+-])$/.exec(k):/^([A-Za-z0-9()]*?[A-Za-z)])(\d*)([+-])$/.exec(k), f=m?m[1]:k, q=m?(+m[2]||1)*(m[3]==="+"?1:-1):0;
  const read=s=>{ const c={}; for(const t of s.matchAll(/\(([^()]*)\)(\d*)|([A-Z][a-z]?)(\d*)/g)){ if(t[1]!==undefined){ const r=read(t[1]); for(const e in r) c[e]=(c[e]||0)+r[e]*(+t[2]||1); } else c[t[3]]=(c[t[3]]||0)+(+t[4]||1); } return c; };
  return {f,q,atoms:read(f)}; });
const sign=q=>q===0?"0":(Math.abs(q)>1?Math.abs(q):"")+(q>0?"+":MINUS), total=q=>q===0?"0":(q>0?"+":MINUS)+Math.abs(q);
const fm=k=>{ const m=/\((aq|s|l|g)\)$/.exec(k), c=chem(m?k.slice(0,-m[0].length):k); return c.f.replace(/(\d+)/g,"<sub>$1</sub>")+(c.q?`<sup>${sign(c.q)}</sup>`:"")+(m?m[0]:""); };
const say=k=>{ if(k==="e-") return "electron"; const c=chem(k); return c.f+(c.q?" "+(Math.abs(c.q)>1?Math.abs(c.q):"")+(c.q>0?" plus":" minus"):""); };
const rich=s=>String(s).replace(/\{([^}]+)\}/g,(_,f)=>`<span class="bld-f">${fm(f)}</span>`).replace(/<=>/g,"⇌").replace(/->/g,"→");
/* a coefficient: blank is 1 */
const coef=c=>{ c=String(c==null?"":c).trim(); return c===""?1:/^\d+$/.test(c)&&+c>0?+c:NaN; };
const gcd=(a,b)=>b?gcd(b,a%b):a;

/* ---------- the two equation builders share their terms and their board ---------- */
const PART={alpha:{a:4,z:2,s:"He",n:"Alpha particle"},beta:{a:0,z:-1,s:"e",n:"Beta particle"},positron:{a:0,z:1,s:"e",n:"Positron"},neutron:{a:1,z:0,s:"n",n:"Neutron"},proton:{a:1,z:1,s:"H",n:"Proton"},gamma:{a:0,z:0,s:"γ",n:"Gamma ray"}};
const nz=(a,z,s)=>`<span class="nz"><span class="nz-n"><span class="nz-a">${a}</span><span class="nz-z">${z}</span></span><span class="nz-s">${s}</span></span>`;
const zs=p=>p.z<0?MINUS+-p.z:p.s==="e"?"+"+p.z:p.z;
/* "U-238" or "alpha" -> {a, z, s} */
const nuc=memo(k=>{ if(PART[k]) return PART[k]; const [s,a]=k.split("-"); return {a:+a,z:SYM().indexOf(s),s}; });
const nucHTML=k=>{ const p=nuc(k); return nz(p.a,zs(p),p.s); };
const termHTML=(q,k)=>q.type==="half"?fm(k):nucHTML(k);
const given=(q,d)=>q.type==="nuclear"?q[d]||[]:[], isOpen=(q,d)=>q.type==="half"||(q.open||"R").includes(d);
const mine=(S,d)=>S.T.filter(t=>t.d===d);
/* "3neutron" is three neutrons */
const lead=k=>{ const m=/^(\d+)(.+)$/.exec(k); return m?[+m[1],m[2]]:[1,k]; };

const EQ={
  start:()=>({n:1,T:[]}),
  valid:S=>S&&Array.isArray(S.T),
  empty:S=>!S.T.length,
  tiles:q=>q.tray.map(k=>q.type==="half"?{k,icon:`<b class="bld-f">${fm(k)}</b>`,label:k==="e-"?"Electron":"",name:say(k)}:{k,icon:k==="nuclide"?`<svg width="46" height="34" viewBox="0 0 46 34" fill="#fff" stroke="${INK}" stroke-width="1.6"><rect x="2" y="2" width="14" height="13" rx="2.500"/><rect x="2" y="19" width="14" height="13" rx="2.500"/><rect x="20" y="5" width="24" height="24" rx="3"/></svg>`:partIcon(k),label:k==="nuclide"?"Nuclide":PART[k].n,name:k==="nuclide"?"Nuclide":PART[k].n}),
  foot:(q,S)=>S.T.length?q.type==="half"?"Type a coefficient in front of a formula, or leave the box blank for 1.":S.T.some(t=>t.k==="nuclide")?"Type the mass number on top, the atomic number below it, and the symbol.":"Drag a particle to the other side to move it.":"Drag a tile to a side of the equation, or click it and then click a dashed box.",
  board(q,S,U){ const side=d=>{ const G=given(q,d).map(k=>{ const [n,p]=lead(k); return `<span class="bld-given">${n>1?n+" ":""}${nucHTML(p)}</span>`; }), M=mine(S,d).map(t=>this.term(q,t,U)), all=G.concat(M);
      return `<div class="bld-side" ${isOpen(q,d)?`data-zone="${d}"`:""}>${all.map((h,i)=>`<span class="bld-unit">${i?'<i class="bld-op">+</i>':""}${h}</span>`).join("")}${isOpen(q,d)?`<button type="button" data-tok class="bld-box${U.done?" gone":""}" data-zone="${d}" aria-label="Add to the ${SIDE[d]} side"></button>`:""}</div>`; };
    const sum=d=>{ const n=mine(S,d).reduce((a,t)=>a+(coef(t.c)||0)*chem(t.k).q,0); return `<div data-sum="${d}">Total charge: <b>${total(n)}</b></div>`; };
    return `<div class="bld-eq">${side("L")}<span class="bld-op">→</span>${side("R")}</div>${q.totals?`<div class="bld-sums">${sum("L")}${sum("R")}</div>`:""}`; },
  term(q,t,U){ const bad=U.bad&&U.bad.includes(t.id)?" no":"", name=t.k==="nuclide"?"nuclide":q.type==="half"?say(t.k):PART[t.k].n.toLowerCase(), inp=(f,v,c,l,m)=>`<input data-f="${t.id}.${f}" id="${U.uid}-${t.id}-${f}" class="${c}" value="${esc(v||"")}" aria-label="${l}" maxlength="${m}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-nofmt data-nomath${f==="c"||f==="a"?' inputmode="numeric"':""}>`;
    const body=t.k==="nuclide"?`<span class="bld-nz"><span>${inp("a",t.a,"n","Mass number",4)}${inp("z",t.z,"n","Atomic number",4)}</span>${inp("s",t.s,"s","Symbol",2)}</span>`:inp("c",t.c,"c",`Coefficient of ${name}`,3)+`<span class="bld-f">${termHTML(q,t.k)}</span>`;
    return `<span class="bld-term${bad}" data-id="${t.id}">${body}<button type="button" data-tok class="bld-x" data-del="${t.id}" aria-label="Remove ${name}" title="Remove">${icon("x")}</button></span>`; },
  /* a second tile of the same kind on one side raises the coefficient */
  drop(q,S,k,d){ if(!isOpen(q,d)) return "That side of the equation is given. Add to the other side."; const t=k!=="nuclide"&&mine(S,d).find(t=>t.k===k); if(t&&coef(t.c)){ t.c=String(coef(t.c)+1); return ""; } if(mine(S,d).length>=6) return "That side is full. Remove something first."; S.T.push({id:S.n++,d,k,c:""}); return ""; },
  move(q,S,id,d){ const t=S.T.find(t=>t.id===id); if(!t) return; if(!d){ S.T=S.T.filter(x=>x!==t); return; } if(t.d===d||!isOpen(q,d)) return; const u=t.k!=="nuclide"&&mine(S,d).find(x=>x.k===t.k); if(u&&coef(u.c)&&coef(t.c)){ u.c=String(coef(u.c)+coef(t.c)); S.T=S.T.filter(x=>x!==t); return; } t.d=d; S.T=S.T.filter(x=>x!==t).concat(t); },
  input(q,S,f,v,box){ const [id,k]=f.split("."), t=S.T.find(t=>t.id===+id); if(t) t[k]=v; if(q.totals) ["L","R"].forEach(d=>{ const b=box.querySelector(`[data-sum="${d}"] b`); if(b) b.textContent=total(mine(S,d).reduce((a,t)=>a+(coef(t.c)||0)*chem(t.k).q,0)); }); },
  tidy:(q,S,f)=>{ const [id,k]=f.split("."), t=S.T.find(t=>t.id===+id); if(!t||t[k]==null) return; t[k]=t[k].trim(); if(k==="z") t.z=t.z.replace(/[-–]/g,MINUS); },
  build(q){ const S=this.start(); ["L","R"].forEach(d=>{ const g={}; given(q,d).forEach(k=>{ const [n,p]=lead(k); g[p]=(g[p]||0)+n; }); Object.entries(q.want[d]).forEach(([k,n])=>{ n-=g[k]||0; if(n<=0) return; const p=q.type==="nuclear"&&!PART[k]?nuc(k):null; S.T.push(p?{id:S.n++,d,k:"nuclide",c:"",a:String(p.a),z:String(p.z),s:p.s}:{id:S.n++,d,k,c:n>1?String(n):""}); }); }); return S; },
  figure(q,S){ const side=d=>given(q,d).map(k=>{ const [n,p]=lead(k); return (n>1?n+" ":"")+nucHTML(p); }).concat(mine(S,d).map(t=>(coef(t.c)>1?coef(t.c)+(q.type==="half"?"":" "):"")+(t.k==="nuclide"?nz(esc(t.a),esc(t.z),esc(t.s)):termHTML(q,t.k)))).map((h,i)=>`<span class="bld-unit">${i?'<i class="bld-op">+</i>':""}<span class="bld-f">${h}</span></span>`).join(""); return `<div class="bld-eq still"><div class="bld-side">${side("L")}</div><span class="bld-op">→</span><div class="bld-side">${side("R")}</div></div>`; }
};
const ART={alpha:P=>P.proton(-7,-6,8)+P.neutron(7,-6,8)+P.proton(7,7,8)+P.neutron(-7,7,8),beta:P=>P.electron(0,0,9),neutron:P=>P.neutron(0,0,11),proton:P=>P.proton(0,0,11),electron:P=>P.electron(0,0,9),
  positron:()=>`<circle r="9" fill="#c2255c" stroke="#000" stroke-width="1.200"/><path d="M-5 0H5M0 -5V5" stroke="#fff" stroke-width="2.800"/>`,gamma:()=>`<path d="M-20 0q4 -11 8 0t8 0t8 0t8 0t8 0" fill="none" stroke="#7048e8" stroke-width="2.600"/>`,
  level:()=>`<circle r="14" fill="none" stroke="${INK}" stroke-width="1.600" stroke-dasharray="5 4"/>`};
const partIcon=k=>`<svg width="46" height="34" viewBox="-23 -17 46 34" aria-hidden="true">${ART[k](AS.P)}</svg>`;

/* the coefficients of an answer divided by those that are wanted: the same number for every substance, or 0 */
const scale=(c,w)=>{ let r=0; for(const d of ["L","R"]){ const K=new Set([...Object.keys(c[d]),...Object.keys(w[d])]); for(const k of K){ const x=(c[d][k]||0)/(w[d][k]||0); if(!isFinite(x)||!x||r&&Math.abs(x-r)>1e-9) return 0; r=x; } } return r; };
const NUMBER="A coefficient is a whole number, such as 2.";
function bothSides(q,S,what){ const e=["L","R"].filter(d=>isOpen(q,d)&&!mine(S,d).length&&!given(q,d).length); if(!S.T.length) return wait(`Add something to the ${what} first.`); return e.length?wait(`The ${SIDE[e[0]]} side is still empty.`):null; }

const HALF=Object.assign(Object.create(EQ),{ grade(q,S){ const w=q.want, overall=!q.kind, ids=f=>S.T.filter(f).map(t=>t.id), what=overall?"equation":"half-reaction";
  const e0=bothSides(q,S,what); if(e0) return e0;
  const odd=S.T.find(t=>!coef(t.c)); if(odd) return wait(NUMBER,[odd.id]);
  const c={L:{},R:{}}; S.T.forEach(t=>c[t.d][t.k]=(c[t.d][t.k]||0)+coef(t.c)); const K=Object.keys(Object.assign({},w.L,w.R));
  /* 1. what does not belong */
  const s=S.T.find(t=>!K.includes(t.k)); if(s){ if(s.k==="e-") return no("There are electrons in the overall equation.","Multiply the half-reactions until the electrons lost equal the electrons gained. Then the electrons cancel.",ids(t=>t.k==="e-")); const a=Object.keys(chem(s.k).atoms).sort().join(), twin=K.find(k=>k!=="e-"&&chem(k).q!==chem(s.k).q&&chem(k).f===chem(s.k).f&&!S.T.some(t=>t.k===k)); return twin?no(`Check the charge of ${fm(s.k)}.`,"Compare it with the substances in the question.",[s.id]):no(`${fm(s.k)} does not belong in this ${what}.`,"Compare each formula with the substances in the question.",[s.id]); }
  const twice=K.find(k=>c.L[k]&&c.R[k]); if(twice) return no(`${fm(twice)} is on both sides.`,"Think about what is there before the change, and what is there after it.",ids(t=>t.k===twice));
  /* 2. the sides */
  const wrong=k=>["L","R"].some(d=>c[d][k]&&!w[d][k]), P=K.filter(k=>k!=="e-"), here=P.filter(k=>c.L[k]||c.R[k]), flip=here.filter(wrong), el=!overall&&(c.L["e-"]||c.R["e-"]);
  if(flip.length&&flip.length===here.length){ const back=el&&wrong("e-"); return back?no(`This equation shows ${q.kind==="ox"?"reduction":"oxidation"}.`,"Reactants go on the left. Read the question again to find what each substance changes into.",ids(()=>true)):no("The reactants and products are switched.","Reactants go on the left, and products go on the right.",ids(t=>t.k!=="e-")); }
  if(flip.length) return no(`${fm(flip[0])} is on the wrong side.`,"Read the question again to find what reacts and what forms.",ids(t=>t.k===flip[0]));
  if(el&&wrong("e-")) return no("The electrons are on the wrong side.",q.kind==="ox"?"In oxidation, a substance loses electrons.":"In reduction, a substance gains electrons.",ids(t=>t.k==="e-"));
  /* 3. the atoms */
  const sum=(d,f)=>Object.entries(c[d]).reduce((a,[k,n])=>a+n*f(chem(k)),0), els=[...new Set(P.flatMap(k=>Object.keys(chem(k).atoms)))], x=els.find(e=>sum("L",o=>o.atoms[e]||0)!==sum("R",o=>o.atoms[e]||0));
  if(x){ const l=sum("L",o=>o.atoms[x]||0), r=sum("R",o=>o.atoms[x]||0), n=nameOf(x); return no(!l||!r?`There is ${n} on only one side.`:`The ${n} atoms are not balanced.`,`Left: ${l}. Right: ${r}. Atoms are conserved, so the numbers must be equal.`,ids(t=>chem(t.k).atoms[x])); }
  const gone=P.find(k=>!c.L[k]&&!c.R[k]); if(gone) return no("A substance is missing.","Compare your equation with the substances in the question.");
  /* 4. the charge */
  const ql=sum("L",o=>o.q), qr=sum("R",o=>o.q); if(ql!==qr) return no("The total charge is not the same on both sides.",`Left: ${total(ql)}. Right: ${total(qr)}. ${overall?"The electrons lost must equal the electrons gained.":el?`Each electron has a charge of 1${MINUS}.`:"A half-reaction also shows the electrons that are lost or gained."}`,el?ids(t=>t.k==="e-"):[]);
  const m=scale(c,w); if(Math.abs(m-1)<1e-9) return yes(q); return m?wait("The equation is balanced. Now write it with the smallest whole numbers.",[],{almost:true}):no("Check the coefficients.","Count the atoms and the charge on each side."); } });

const NUCLEAR=Object.assign(Object.create(EQ),{ grade(q,S){ const w=q.want, e0=bothSides(q,S,"equation"); if(e0) return e0;
  const odd=S.T.find(t=>!coef(t.c)); if(odd) return wait(NUMBER,[odd.id]);
  const L=[]; ["L","R"].forEach(d=>given(q,d).forEach(k=>{ const [n,p]=lead(k); L.push(Object.assign({d,c:n},nuc(p))); }));
  for(const t of S.T){ if(t.k!=="nuclide"){ L.push(Object.assign({d:t.d,c:coef(t.c),id:t.id},nuc(t.k))); continue; }
    const a=String(t.a||"").trim(), z=String(t.z||"").trim().replace(/[−–]/g,"-").replace(/^\+/,""), s=String(t.s||"").trim(); if(!a||!z||!s) return wait("Fill in every box of the nuclide.",[t.id]);
    if(!/^\d+$/.test(a)||!/^-?\d+$/.test(z)) return wait("The mass number and the atomic number are whole numbers.",[t.id]);
    const p={d:t.d,c:1,id:t.id,a:+a,z:+z,s}, small={"β":"e","β-":"e","β+":"e","α":"He"}[s]; if(small) p.s=small; if(p.s==="p"&&p.a===1) p.s="H";
    const lepton=p.s==="e"&&p.a===0&&Math.abs(p.z)===1, light=p.s==="n"&&p.z===0||p.s==="γ"&&!p.a&&!p.z||lepton; if(!light){ const right=SYM()[p.z];
      if(p.z<1||p.s!==right){ if(p.z>=1&&right&&p.s.toLowerCase()===right.toLowerCase()) return wait("Check the capital letters in the symbol. The first letter is a capital, and a second letter is lowercase.",[t.id]);
        const real=SYM().slice(1).some(x=>x.toLowerCase()===p.s.toLowerCase()); return real||/^[enγ]$/.test(p.s)?no("The symbol and the bottom number do not match.","Find the element on the periodic table and compare its atomic number.",[t.id]):no(`${esc(s)} is not the symbol of an element.`,"Use the atomic number to find the element on the periodic table.",[t.id]); }
      if(p.a<p.z) return no("The mass number is smaller than the atomic number.","The mass number counts the protons and the neutrons, and it goes on top.",[t.id]); }
    L.push(p); }
  const sum=(d,k)=>L.filter(t=>t.d===d).reduce((a,t)=>a+t.c*t[k],0), own=S.T.map(t=>t.id), key=t=>t.a+"|"+t.z, c={L:{},R:{}}, W={L:{},R:{}}; L.forEach(t=>c[t.d][key(t)]=(c[t.d][key(t)]||0)+t.c); ["L","R"].forEach(d=>Object.entries(w[d]).forEach(([k,n])=>W[d][key(nuc(k))]=n));
  const al=sum("L","a"), ar=sum("R","a"), zl=sum("L","z"), zr=sum("R","z"); /* a neutron that is still missing is easier to see from the kinds of particles */
  if(al!==ar) return no("The mass numbers do not add up to the same total on both sides.",`Top numbers: ${al} on the left and ${ar} on the right. Remember to count each coefficient.`,own);
  if(zl!==zr) return no("The atomic numbers do not add up to the same total on both sides.",`Bottom numbers: ${total(zl).replace("+","")} on the left and ${total(zr).replace("+","")} on the right. A beta particle counts as ${MINUS}1, and a positron counts as +1.`,own);
  const m=scale(c,W); if(Math.abs(m-1)<1e-9) return yes(q); if(m) return wait("The equation is balanced. Now write it with the smallest whole numbers.",[],{almost:true});
  if(scale({L:c.R,R:c.L},W)) return no("The reactants and products are switched.","The nucleus that changes goes on the left.",own);
  const bad=S.T.filter((t,i)=>!W[t.d][key(L[L.length-S.T.length+i])]).map(t=>t.id); return no(`The numbers balance, but this is not ${q.name||"the reaction in the question"}.`,"Read the question again to find which particles are used and which are released.",bad.length?bad:own); } });

/* ---------- ICE tables ---------- */
const eqOf=memo(s=>{ const [l,r]=s.split("<=>"), side=(t,v)=>t.split(" + ").map(p=>{ const m=/^(\d*)(.+)$/.exec(p.trim()), k=m[2]; return {n:+m[1]||1,k,v:v*(+m[1]||1),name:k.replace(/\((aq|s|l|g)\)$/,""),out:/\((s|l)\)$/.test(k)}; }); return {l:side(l,-1),r:side(r,1)}; });
const colsOf=q=>{ const e=eqOf(q.eq); return e.l.concat(e.r).filter(s=>!s.out); };
/* "0.40 - 2x" -> [0.4, -2]. x/2 and 1/2x are fine too. null when it can't be read */
function linear(s){ s=String(s||"").replace(/[−–—]/g,"-").replace(/½/g,"0.5").replace(/[\s*·×,]/g,"").replace(/M$/,"").toLowerCase(); if(!s) return null; let a=0,b=0,i=0; const re=/([+-]?)(\d+\.?\d*|\.\d+)?(?:\/(\d+))?(x)?(?:\/(\d+))?/y;
  while(i<s.length){ re.lastIndex=i; const m=re.exec(s); if(!m||!m[0]||(m[2]===undefined&&(!m[4]||m[3]))||i>0&&!m[1]||m[5]&&!m[4]) return null; const v=(m[1]==="-"?-1:1)*(m[2]===undefined?1:+m[2])/(+m[3]||1)/(+m[5]||1); if(!isFinite(v)) return null; if(m[4]) b+=v; else a+=v; i+=m[0].length; } return [a,b]; }
const pretty=s=>{ s=String(s||"").replace(/[-–—]/g,MINUS).replace(/X/g,"x").replace(/\s+/g,""); return s.replace(/(?!^)([+−])/g," $1 "); };
const ROWS=[["I","Initial"],["C","Change"],["E","Equilibrium"]];
const ICE={
  start:()=>({v:{}}), valid:S=>S&&S.v&&typeof S.v==="object", empty:S=>!Object.values(S.v).some(v=>String(v).trim()),
  fixed:(q,r,i)=>(q.give||[]).includes(r)?(ICE.build(q).v[r+i]):null,
  cells:q=>ROWS.flatMap(([r])=>colsOf(q).map((_,i)=>r+i)).filter(f=>ICE.fixed(q,f[0],+f.slice(1))==null),
  tiles(q){ if(q.x) return []; const N=[...new Set(colsOf(q).map(s=>s.n).concat(1,2))].sort(); return N.flatMap(n=>[MINUS,"+"].map(s=>s+(n>1?n:"")+"x")).map(k=>({k,icon:`<b class="bld-m">${k}</b>`,label:"",name:k})); },
  foot:(q,S)=>q.x?"Click a box and type a number.":ICE.empty(S)?"Type in a box, or drag a tile into it. You can also click a tile and then a box.":`An answer can have a number, x, or both, such as 0.25 + x.`,
  board(q,S,U){ const C=colsOf(q), e=eqOf(q.eq), side=L=>L.map(s=>`<span class="bld-f">${s.n>1?s.n:""}${fm(s.k)}</span>`).join(" + "), out=e.l.concat(e.r).filter(s=>s.out), head=s=>`[${fm(s.name)}]`;
    const cell=(r,i)=>{ const f=r+i, g=ICE.fixed(q,r,i); return g!=null?`<td class="bld-m">${g}</td>`:`<td><span class="bld-cell${U.bad&&U.bad.includes(f)?" no":""}"><input data-f="${f}" data-zone="${f}" id="${U.uid}-${f}" value="${esc(S.v[f]||"")}" aria-label="${ROWS.find(x=>x[0]===r)[1]} concentration of ${say(C[i].name)}" maxlength="16" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-nofmt data-nomath></span></td>`; };
    const table=U.w<560?`<tr><th></th>${ROWS.map(([r,n])=>`<th>${n}</th>`).join("")}</tr>${C.map((s,i)=>`<tr><th>${head(s)}</th>${ROWS.map(([r])=>cell(r,i)).join("")}</tr>`).join("")}`:`<tr><th></th>${C.map(s=>`<th>${head(s)}</th>`).join("")}</tr>${ROWS.map(([r,n])=>`<tr><th>${n}</th>${C.map((_,i)=>cell(r,i)).join("")}</tr>`).join("")}`;
    return `<div class="bld-ice"><div class="bld-rx">${side(e.l)} ⇌ ${side(e.r)}</div><table class="bld-tb${U.w<560?" tall":""}">${table}</table><p>Concentrations are in M.${out.length?` ${out.map(s=>fm(s.name)).join(" and ")} ${out.length>1?"have":"has"} no column because ${out.length>1?"they are":"it is"} a ${/\(l\)$/.test(out[0].k)?"liquid":"solid"}.`:""}</p></div>`; },
  /* a change goes after a number that is already in an equilibrium box */
  drop(q,S,k,f){ const old=linear(S.v[f]); S.v[f]=f[0]==="E"&&old&&!old[1]&&old[0]?pretty(S.v[f]+k):f[0]==="E"?k.replace(/^\+/,""):k; return ""; },
  move(){}, input(q,S,f,v){ if(v) S.v[f]=v; else delete S.v[f]; }, tidy(q,S,f){ if(S.v[f]&&linear(S.v[f])) S.v[f]=pretty(S.v[f]); },
  build(q){ const v={}, dir=q.reverse?-1:1, places=s=>(String(s).split(".")[1]||"").length, D=Math.max(...q.I.map(places)); colsOf(q).forEach((s,i)=>{ const b=s.v*dir, up=b>0?"+":MINUS, m=Math.abs(b), t=(m>1?m:"")+"x", I=+q.I[i]; v["I"+i]=q.I[i];
      if(q.x){ const c=m*q.x; v["C"+i]=up+c.toFixed(D); v["E"+i]=(I+b*q.x).toFixed(D); } else { v["C"+i]=up+t; v["E"+i]=I?`${q.I[i]} ${up} ${t}`:(b>0?"":MINUS)+t; } }); return {v}; },
  figure:(q,S)=>ICE.board(Object.assign({},q),S,{uid:"f",w:window.innerWidth<700?400:9999}).replace(/<span class="bld-cell"><input[^>]*?value="([^"]*)"[^>]*><\/span>/g,'<span class="bld-m">$1</span>'),
  grade(q,S){ const C=colsOf(q), dir=q.reverse?-1:1, all=this.cells(q), left=all.filter(f=>!String(S.v[f]||"").trim()); if(left.length===all.length) return wait("The table is empty. Fill in the boxes first."); if(left.length) return wait(left.length===1?"One box is still empty.":`${left.length} boxes are still empty.`,left);
    const w=this.build(q).v, at=f=>linear(this.fixed(q,f[0],+f.slice(1))??S.v[f]), odd=all.find(f=>!at(f)); if(odd) return wait(q.x?"One box is not a number.":"One box can't be read. Write it like 0.25 + x.",[odd]);
    const near=(a,b)=>Math.abs(a-b)<1e-6, name=i=>`[${fm(C[i].name)}]`, idx=C.map((_,i)=>i), P=r=>idx.map(i=>at(r+i));
    if(q.x){ const v=all.find(f=>at(f)[1]); if(v) return wait("Write a number in every box, without x.",[v]); }
    const I=P("I"), Ch=P("C"), E=P("E"); let i=idx.find(i=>I[i][1]||!near(I[i][0],+q.I[i])); if(i!=null) return no(`Check the initial value of ${name(i)}.`,"Use the starting concentrations in the question. A substance that is not there at the start is 0 M.",["I"+i]);
    const part=q.x?0:1, val=Ch.map(c=>c[part]); if(!q.x){ i=idx.find(i=>Ch[i][0]||!Ch[i][1]); if(i!=null) return Ch[i][0]||!Ch[i][1]&&!near(Ch[i][0],0)?no(`The change of ${name(i)} has a number without x.`,"How much reacts is not known yet, so every change is written with x.",["C"+i]):no(`The change of ${name(i)} can't be 0.`,"Every substance in the table reacts or forms.",["C"+i]); }
    i=idx.find(i=>val[i]*C[i].v*dir<=0); if(i!=null) return no(`Check the sign of the change of ${name(i)}.`,q.reverse?"There are no reactants at the start, so the reaction makes them from the products.":"A substance that is used up has a negative change. A substance that forms has a positive change.",idx.filter(i=>val[i]*C[i].v*dir<=0).map(i=>"C"+i));
    /* any multiple of the same ratio is an equivalent x */
    const k=idx.map(i=>val[i]/C[i].v/dir), most=k.slice().sort((a,b)=>k.filter(x=>near(x,b)).length-k.filter(x=>near(x,a)).length)[0], off=idx.filter(i=>!near(k[i],most)); if(off.length) return no("The changes are not in the same ratio as the coefficients.","Compare the coefficients in the balanced equation. They show how much of each substance reacts or forms.",off.length>=idx.length-1&&idx.length>2?idx.map(i=>"C"+i):off.length*2>=idx.length?idx.map(i=>"C"+i):off.map(i=>"C"+i));
    if(q.x&&!near(most,q.x)) return no("The changes have the right ratio, but they do not match the value in the question.","Start with the substance that has an initial and an equilibrium value. Subtract to find its change.",idx.map(i=>"C"+i));
    const bad=idx.filter(i=>!near(E[i][0],I[i][0]+Ch[i][0])||!near(E[i][1],Ch[i][1])); if(bad.length) return no(`Check the equilibrium value of ${name(bad[0])}.`,"Each equilibrium value is the initial value plus the change.",bad.map(i=>"E"+i)); return yes(q); }
};

/* ---------- Bohr models: the drawing is AS.MODELS.bohr, the same one as on the periodic tables ---------- */
const R0=30, STEP=22, MID=195, ringR=i=>R0+STEP*(i+1), CAP=[2,8,18,32,32,32,32], MOST=7, many=(n,w)=>`${n} ${w}${n===1?"":"s"}`;
const chargeText=c=>c?sign(c).replace(/^([+−])$/,"1$1"):"";
const BOHR={
  start:q=>q.nucleus==="given"?{p:q.Z,n:q.A-q.Z,e:[]}:{p:0,n:0,e:[]}, valid:S=>S&&Array.isArray(S.e)&&S.p>=0&&S.n>=0, empty:S=>!S.p&&!S.n&&!S.e.length,
  tiles:q=>(q.nucleus==="given"?[]:["proton","neutron"]).concat("electron","level").map(k=>({k,icon:partIcon(k),label:k==="level"?"Energy level":k[0].toUpperCase()+k.slice(1),name:k==="level"?"Energy level":k})),
  foot:(q,S)=>!S.p&&!S.n?"Drag a proton onto the board, or type how many there are.":!S.e.length?"Add an energy level around the nucleus.":!S.e.some(n=>n)?"Drag electrons onto the energy levels.":"Drag an electron to move it to another energy level, or off the board to remove it.",
  /* a second way to change each number, which also works with a keyboard */
  extra(q,S,U){ const row=(f,l,v,a)=>`<div class="bld-ct"><span>${l}</span><button type="button" data-tok data-add="${f}:-1" aria-label="Remove one: ${a}"${v?"":" disabled"}>${MINUS}</button><input data-f="${f}" id="${U.uid}-${f}" value="${v}" inputmode="numeric" maxlength="3" autocomplete="off" data-nofmt data-nomath aria-label="${a}"><button type="button" data-tok data-add="${f}:1" aria-label="Add one: ${a}">+</button></div>`;
    return `<div class="bld-cts">${q.nucleus==="given"?"":row("p","Protons",S.p,"protons")+row("n","Neutrons",S.n,"neutrons")}${row("l","Energy levels",S.e.length,"energy levels")}${S.e.map((n,i)=>row("e"+i,`Electrons, level ${i+1}`,n,`electrons in level ${i+1}`)).join("")}</div>`; },
  svg(S,U={}){ if(!AS.MODELS) return ""; const n=S.p+S.n, L=Math.max(S.e.length,3), D=2*(ringR(L-1)+14.5), one=n===1; let h=AS.MODELS.bohr(one?1:6,{shells:S.e,opts:{p:S.p,n:S.n,valenceOnly:false,label:U.label||`Bohr model with ${many(S.p,"proton")}, ${many(S.n,"neutron")} and ${S.e.length?S.e.map((e,i)=>`${many(e,"electron")} in level ${i+1}`).join(", "):"no energy levels"}`}}).match(/<svg[\s\S]*<\/svg>/)[0];
    const ring=(r,c,w,x="")=>`<circle cx="${MID}" cy="${MID}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"${x}/>`, sel=U.sel&&S.e[U.sel[0]]>U.sel[1]?U.sel:null; let under="";
    if(U.bad) U.bad.forEach(b=>under+=b==="nuc"?ring(29,RED,2.6):ring(ringR(+b.slice(1)),"#f3a6a6",7)); if(sel) under+=((a,r)=>`<circle cx="${MID+r*Math.cos(a)}" cy="${MID+r*Math.sin(a)}" r="11" fill="#cdeaf3" stroke="#1f8fa8" stroke-width="2"/>`)(AS.eAngle(sel[0],sel[1],S.e[sel[0]]),ringR(sel[0])); if(U.hot!=null&&U.hot>=0) under+=ring(ringR(U.hot),"#a9dfea",9); if(U.hot===-1) under+=ring(30,"#a9dfea",6);
    h=h.replace(/<svg[^>]*>/,`<svg class="bld-bohr" viewBox="${MID-D/2} ${MID-D/2} ${D} ${D}" role="img" aria-label="${(/aria-label="([^"]*)"/.exec(h)||[])[1]}">${under}`); return h; },
  board(q,S,U){ return `<div class="bld-atom" data-zone="atom">${this.svg(S,U)}</div>`; },
  /* where a point is: -1 for the nucleus, or the closest energy level. null when it is far outside */
  place(S,box,x,y){ const s=box.querySelector(".bld-bohr"); if(!s) return null; const r=s.getBoundingClientRect(), v=s.viewBox.baseVal, k=v.width/r.width, d=Math.hypot(v.x+(x-r.left)*k-MID,v.y+(y-r.top)*k-MID); if(d<R0+STEP*.45) return -1; let b=-1; S.e.forEach((_,i)=>{ if(b<0||Math.abs(ringR(i)-d)<Math.abs(ringR(b)-d)) b=i; }); return b; },
  drop(q,S,k,z,at){ if(k==="proton"||k==="neutron"){ const f=k[0]; if(S[f]>=150) return "The nucleus is full."; S[f]++; return ""; } if(k==="level"){ if(S.e.length>=MOST) return `An atom has at most ${MOST} energy levels.`; S.e.push(0); return ""; }
    if(!S.e.length) return "Add an energy level first. Electrons go on the energy levels."; const i=at==null||at<0?S.e.length-1:at; if(at===-1) return "Electrons go on the energy levels, not in the nucleus."; if(S.e[i]>=32) return "That energy level is full."; S.e[i]++; return ""; },
  add(q,S,f,n){ if(f==="l"){ if(n>0){ if(S.e.length<MOST) S.e.push(0); } else S.e.pop(); } else if(f[0]==="e"){ const i=+f.slice(1); S.e[i]=clamp(S.e[i]+n,0,32); } else S[f]=clamp(S[f]+n,0,150); },
  input(q,S,f,v){ const n=/^\s*\d+\s*$/.test(v)?+v:v.trim()===""?0:null; if(n==null) return; if(f==="l"){ const k=Math.min(n,MOST); while(S.e.length>k) S.e.pop(); while(S.e.length<k) S.e.push(0); } else if(f[0]==="e") S.e[+f.slice(1)]=Math.min(n,32); else S[f]=Math.min(n,150); },
  tidy(){}, move(){},
  ground:q=>{ const c=q.charge||0; return c?AS.ionShells(q.Z,c):AS.shells(q.Z).slice(); },
  build(q){ const e=this.ground(q); if(q.excited){ const i=e.length-1; e[i]--; if(!e[i]){ e[i]=0; e.push(1); } else e.push(1); } return {p:q.Z,n:q.A-q.Z,e}; },
  figure:(q,S)=>`<div class="bld-atom still">${BOHR.svg(S)}</div>`,
  grade(q,S){ const e=S.e.reduce((a,b)=>a+b,0), c=q.charge||0, el=AS.EL[q.Z].name.toLowerCase(), g=this.ground(q), what=c?"ion":"atom"; if(this.empty(S)||q.nucleus==="given"&&!S.e.length) return wait("The model is empty. Add some particles first."); if(!S.p) return wait("The nucleus has no protons yet."); if(!e) return wait("There are no electrons yet.");
    if(S.p!==q.Z) return no("The number of protons is not right.",`The atomic number is the number of protons. Find ${el} on the periodic table.`,["nuc"]);
    if(S.n!==q.A-q.Z) return S.n?no("The number of neutrons is not right.","The mass number is the protons and the neutrons together.",["nuc"]):wait("The nucleus has no neutrons yet.");
    const last=S.e.length-1; if(e!==q.Z-c) return no(c?`The model has ${many(S.p,"proton")} and ${many(e,"electron")}. That is not a charge of ${chargeText(c)}.`:"The model does not have the right number of electrons for a neutral atom.",c?c>0?"A positive ion has lost electrons.":"A negative ion has gained electrons.":"In a neutral atom, the positive and negative charges are equal.",[]);
    const over=S.e.findIndex((n,i)=>n>CAP[i]); if(over>=0) return no(`Energy level ${over+1} has too many electrons.`,over===0?"The first energy level is the smallest. Think about how many electrons it can hold.":"Think about how many electrons each energy level can hold.",["r"+over]);
    if(!S.e[last]) return wait("The outermost energy level is empty. Remove it.",["r"+last]);
    if(q.excited) return same(S.e,g)?no("This model shows the ground state.","In an excited state, an electron has moved to a higher energy level. The number of electrons stays the same."):yes(q);
    if(same(S.e,g)) return yes(q); const i=S.e.findIndex((n,i)=>n!==g[i]); return no("The electrons are not in the ground state.",S.e[i]<(g[i]||0)?`Fill the lower energy levels first. This ${what} has room in a lower level.`:"Compare the number of electrons in each level with the electron configuration on the periodic table.",["r"+i]); }
};
const T={half:HALF,nuclear:NUCLEAR,ice:ICE,bohr:BOHR}, kind=q=>T[q.type];

/* ---------- styles: the same look as the other builders ---------- */
const CSS=`
.bld{--b-ink:#1b2328;--b-body:#4a5257;--b-line:#cfdde1;--b-teal:#40BAD2;--b-deep:#1f8fa8;--b-math:var(--f-math,"LippOps",Cambria,serif);color:var(--b-body);font:400 16px/1.45 "InterSupSub","Inter",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;display:grid;grid-template-columns:minmax(0,1fr);gap:14px}
.enr-page .bld,.enr .bld{--b-teal:var(--teal,#40BAD2);--b-deep:var(--teal-deep,#1f8fa8)}
.bld *{box-sizing:border-box}.bld button{font:inherit;color:inherit;cursor:pointer}.bld :focus-visible{outline:3px solid #1b2328;outline-offset:2px}.bld [hidden]{display:none!important}.bld sub,.bld sup{font-size:.72em;line-height:0}.bld-f{white-space:nowrap}
.bld-nav{display:flex;flex-wrap:wrap;gap:6px}.bld-nav button{min-width:38px;height:38px;padding:0 10px;border:1.5px solid var(--b-line);border-radius:19px;background:#fff;color:var(--b-deep);font-weight:600}.bld-nav button:hover{border-color:var(--b-teal)}.bld-nav button.done{background:#e3f6ea;border-color:#00843c;color:#00843c}.bld-nav button[aria-current=true]{background:var(--b-teal);border-color:var(--b-teal);color:#fff}.bld-nav button.done[aria-current=true]{background:#00843c;border-color:#00843c}
.bld-q{display:flex;gap:16px;align-items:center;justify-content:space-between}.bld-q>div{min-width:0}.bld-q p{margin:0;font-size:20px;line-height:1.35;font-weight:600;color:var(--b-ink);max-width:44em;text-wrap:pretty}.bld-q small{display:block;margin-top:6px;font-size:14px;font-weight:400;color:#5f6b72}.bld-q small a{color:#0e5f72}
.bld-check{flex:none;height:38px;padding:0 20px;border:0;border-radius:8px;background:var(--b-teal);color:#fff!important;font-weight:600!important}.bld-check:hover{background:#2fa6be}
.bld-main{display:grid;grid-template-columns:268px minmax(0,1fr);border:1.5px solid var(--b-line);border-radius:12px;background:#fff;overflow:hidden}.bld-main.solo{grid-template-columns:minmax(0,1fr)}
.bld-tray{padding:14px;border-right:1.5px solid var(--b-line);background:#f5fafb;user-select:none;-webkit-user-select:none}
.bld-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.bld-tile{touch-action:none;min-width:0;min-height:58px;padding:4px 3px;display:grid;justify-items:center;align-content:center;gap:1px;line-height:1.15;border:1.5px solid var(--b-line);border-radius:7px;background:#fff;color:var(--b-ink)!important;font-weight:500!important;cursor:grab!important}.bld-tile:hover{border-color:var(--b-teal);background:#e7f6f9}.bld-tile[aria-pressed=true]{border-color:#0e5f72;background:#cdeaf3;box-shadow:inset 0 0 0 1px #0e5f72}.bld-tile b{font-size:20px;font-weight:600}.bld-tile svg{display:block}.bld-m,.bld-tile b.bld-m{font:italic 400 20px/1.25 var(--b-math);color:var(--b-ink);white-space:nowrap}
.bld-board{display:flex;flex-direction:column;min-width:0}.bld-stage{flex:1;display:grid;align-items:center;min-height:210px;padding:22px 14px}
.bld-bar{min-height:58px;padding:9px 10px 9px 16px;border-top:1.5px solid var(--b-line);display:flex;align-items:center;justify-content:space-between;gap:12px}.bld-bar.good{background:#e3f6ea;color:#00843c;font-weight:600}.bld-bar.bad{background:#fde8e8;color:#c40000;font-weight:600}.bld-bar.ask{background:#fff4d6;color:#8a4b00;font-weight:600}
.bld-tools{display:flex;gap:6px;flex:none}.bld-ib{width:38px;height:38px;display:grid;place-items:center;border:1.5px solid var(--b-line);border-radius:8px;background:#fff;color:var(--b-deep)!important;padding:0}.bld-ib:hover{border-color:var(--b-teal);background:#e7f6f9}.bld-ib:disabled{opacity:.35;cursor:default}.bld-ib svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.bld-eq{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:18px 14px;color:var(--b-ink);font-size:24px;font-weight:600}.bld-side{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:18px 12px;min-height:76px;padding:6px 8px;border-radius:10px}.bld-side.hot{background:#e6f5f9}.bld-unit{display:inline-flex;align-items:center;gap:12px}.bld-op{font:400 26px/1 var(--b-math);font-style:normal}
.bld-box{width:64px;height:60px;padding:0;border:2px dashed #7d8a92;border-radius:10px;background:#fff}.bld-box.gone{display:none}.bld-eq.still{gap:4px 14px}.still .bld-side{min-height:44px}.bld-side.hot .bld-box{background:#e6f5f9}
.bld-term{position:relative;display:inline-flex;align-items:center;gap:7px;min-height:60px;padding:6px 14px 6px 8px;border:2px solid var(--b-teal);border-radius:8px;background:#fff;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}.bld-term.no{border-color:#c40000;background:#fde8e8}.bld-term.away{opacity:.3}
.bld input{margin:0;border:2px solid #7d8a92;border-radius:8px;background:#fff;color:var(--b-ink);text-align:center;font:italic 400 20px/1.2 var(--b-math);padding:0 2px;box-shadow:none;min-width:0}.bld input:focus{outline:3px solid #a9dfea;outline-offset:0;border-color:var(--b-deep)}
.bld-term .c{width:40px;height:40px}.bld-nz{display:inline-flex;align-items:center;gap:5px}.bld-nz>span{display:grid;gap:4px}.bld-term .n{width:54px;height:32px;font-size:18px}.bld-term .s{width:54px;height:48px;font:600 24px/1 "Inter",Arial,sans-serif}
.bld-x{position:absolute;right:-11px;top:-11px;width:24px;height:24px;padding:0!important;display:grid;place-items:center;border:1.5px solid #7d8a92;border-radius:50%;background:#fff}.bld-x::after{content:"";position:absolute;inset:-8px}.bld-x:hover,.no>.bld-x{border-color:#c40000;color:#c40000!important}.bld-x svg{width:11px;height:11px;fill:none;stroke:currentColor;stroke-width:3.5;stroke-linecap:round}
.bld-sums{display:flex;justify-content:space-around;gap:20px;margin-top:14px;font-size:16px;color:var(--b-ink)}.bld-sums b{font-size:20px}
.bld .bld-ice{display:grid;justify-items:center;gap:14px;min-width:0}.bld-ice p{margin:0;font-size:14px;color:#5f6b72;text-align:center}.bld-rx{font-size:20px;font-weight:600;color:var(--b-ink);text-align:center}
.bld .bld-tb{width:auto;margin:0;border-collapse:separate;border-spacing:0;border:1.5px solid var(--b-line);border-radius:10px;overflow:hidden;background:#fff;font-size:16px}.bld .bld-tb :is(th,td){padding:8px;border:0;border-top:1.5px solid var(--b-line);text-align:center;vertical-align:middle;background:#fff;color:var(--b-ink);min-width:0}.bld .bld-tb th{font-weight:700;padding:8px 12px;text-transform:none;letter-spacing:0;font-size:16px;white-space:nowrap}.bld .bld-tb tr:first-child th{border-top:0;background:var(--b-teal);color:#fff}
.bld-cell{display:inline-block}.bld-cell input{display:block;width:124px;height:44px}.bld-cell.no input{border-color:#c40000;background:#fde8e8}.bld-cell input.hot{background:#e6f5f9}
.bld .tall :is(th,td){padding:6px 2px!important}.bld .tall th{font-size:14px!important;padding:8px 5px!important}.bld .tall input{width:min(88px,18.5vw);font-size:16.5px;padding:0}.bld .tall :is(td.bld-m,td .bld-m){font-size:16.5px}
.bld-atom{display:grid;place-items:center;touch-action:pan-y}.bld-bohr{display:block;width:min(100%,400px);height:auto;user-select:none;-webkit-user-select:none}.bld-bohr .e{cursor:grab;touch-action:none}.armed .bld-bohr,.armed .bld-bohr .e{cursor:copy}.bld-atom.still .bld-bohr{width:260px}.bld-atom.still .bld-bohr .e{cursor:auto}
.bld-cts{display:grid;gap:5px;margin-top:12px}.bld-ct{display:grid;grid-template-columns:minmax(0,1fr) 32px 44px 32px;gap:4px;align-items:center;font-size:14px;color:var(--b-ink)}.bld-ct button{height:32px;padding:0;border:1.5px solid var(--b-line);border-radius:7px;background:#fff;color:var(--b-deep);font-weight:600;font-size:18px;line-height:1}.bld-ct button:hover{border-color:var(--b-teal);background:#e7f6f9}.bld-ct button:disabled{opacity:.35;cursor:default}.bld-ct input{width:44px;height:32px;font-size:18px}
.bld-ghost{position:fixed;z-index:9999;pointer-events:none;transform:translate(-50%,-50%);padding:6px 12px;border:2px solid #40BAD2;border-radius:8px;background:#fff;color:#1b2328;font:600 22px/1.2 "InterSupSub","Inter",Arial,sans-serif;box-shadow:0 7px 18px rgba(0,0,0,.26)}.bld-ghost.bare{padding:0;border:0;background:none;box-shadow:none}.bld-ghost svg{display:block}.bld-ghost sub,.bld-ghost sup{font-size:.72em;line-height:0}
.bld-model{border:1.5px solid var(--b-line);border-radius:12px;padding:12px 16px;display:grid;grid-template-columns:minmax(0,1fr);gap:10px;background:#fff}.bld-model>b{color:var(--b-ink)}
@media (max-width:820px){.bld{gap:10px}.bld-main{grid-template-columns:minmax(0,1fr)}.bld-tray{display:contents}.bld-tray[hidden]{display:none!important}.bld-tiles,.bld-more:not(:empty){padding:8px;background:#f5fafb}.bld-tiles{border-bottom:1.5px solid var(--b-line)}.bld-more:not(:empty){order:2;border-top:1.5px solid var(--b-line)}.bld-tiles{grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:5px}.bld-cts{grid-template-columns:repeat(auto-fit,minmax(240px,1fr));margin-top:0}.bld-stage{min-height:150px}.bld-q{align-items:flex-start}.bld-q p{font-size:18px}}
@media (max-width:600px){.bld-bar{flex-direction:column;align-items:stretch;gap:8px;padding-left:12px}.bld-tools{justify-content:flex-end}.bld-ct button{height:38px}.bld-ct input{height:38px}.bld-ct{grid-template-columns:minmax(0,1fr) 44px 48px 44px}.bld-ct input{width:48px}.bld-stage{padding:18px 6px}.bld-eq{font-size:22px;gap:12px 8px}.lab-b:has(.bld){padding-left:6px;padding-right:6px}}
@media (max-width:360px){.bld-q{flex-wrap:wrap;gap:10px}}`;
function styles(){ if(document.getElementById("bld-css")) return; const s=document.createElement("style"); s.id="bld-css"; s.textContent=CSS; document.head.appendChild(s); }
const IC={undo:'<path d="M8 5 4 9l4 4"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',redo:'<path d="m16 5 4 4-4 4"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',bin:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>'};
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`, ib=(k,l)=>`<button type="button" data-tok class="bld-ib" data-act="${k}" aria-label="${l}" title="${l}">${icon(k)}</button>`;
let UID=0;

/* ---------- the board ---------- */
function pad(host,o={}){ styles(); host.classList.add("bld");
  host.innerHTML=`<div class="bld-main"><div class="bld-tray"><div class="bld-tiles"></div><div class="bld-more"></div></div><div class="bld-board"><div class="bld-stage"></div><div class="bld-bar"><div class="bld-foot" role="status" aria-live="polite"></div><div class="bld-tools">${ib("undo","Undo")}${ib("redo","Redo")}${ib("bin","Start over")}</div></div></div></div>`;
  const $=s=>host.querySelector(s), stage=$(".bld-stage"), board=$(".bld-board"), bar=$(".bld-bar"), foot=$(".bld-foot"), uid="bld"+(++UID);
  let q=o.q, S, past=[], next=[], armed=null, bad=null, done=false, note=null, typing=null, sel=null, hot=null, drag=null, w=700;
  const own=s=>kind(q).valid(s)?clone(s):kind(q).start(q); S=own(o.state);
  const fire=()=>o.onChange&&o.onChange(clone(S)), clear=()=>{ note=null; bad=null; done=false; };
  const U=()=>({uid,w,bad,done,sel,hot});
  const buttons=()=>{ $("[data-act=undo]").disabled=!past.length; $("[data-act=redo]").disabled=!next.length; $("[data-act=bin]").disabled=same(S,kind(q).start(q)); };
  const footer=()=>{ bar.className="bld-bar"+(note?" "+note.c:""); const t=note?note.t:armed?({bohr:armed==="electron"?"Click an energy level.":"Click the board to add it.",ice:"Click a box."}[q.type]||"Click a dashed box."):sel?"Press Delete to remove this electron, or drag it to another energy level.":kind(q).foot(q,S); if(foot.innerHTML!==t) foot.innerHTML=t; };
  function render(){ const a=document.activeElement, id=a&&host.contains(a)&&(a.id||a.dataset.add&&`[data-add="${a.dataset.add}"]`), at=a&&a.id&&a.selectionStart; stage.innerHTML=kind(q).board(q,S,U()); const more=kind(q).extra; $(".bld-more").innerHTML=more?more.call(kind(q),q,S,U()):""; board.classList.toggle("armed",!!armed); host.querySelectorAll(".bld-tile").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.k===armed))); footer(); buttons();
    if(id&&!document.contains(a)){ const b=id[0]==="["?host.querySelector(id):document.getElementById(id); if(b){ b.focus({preventScroll:true}); if(at!=null&&b.setSelectionRange) b.setSelectionRange(at,at); } } }
  function tray(){ const L=kind(q).tiles(q); $(".bld-main").classList.toggle("solo",!L.length); $(".bld-tray").hidden=!L.length; $(".bld-tiles").innerHTML=L.map(t=>`<button type="button" data-tok class="bld-tile" data-k="${esc(t.k)}" aria-label="${t.name}" aria-pressed="false">${t.icon}${t.label?`<span>${t.label}</span>`:""}</button>`).join(""); }
  function edit(f){ const b=clone(S), t=f(); typing=null; if(!same(b,S)){ past.push(b); if(past.length>120) past.shift(); next=[]; clear(); } if(t) note={c:"ask",t}; render(); if(!same(b,S)) fire(); }
  function back(a,b){ if(!a.length) return; b.push(clone(S)); S=a.pop(); typing=null; sel=null; clear(); render(); fire(); }
  const place=(k,z,at)=>edit(()=>kind(q).drop(q,S,k,z,at));

  /* typing: one undo step for each visit to a box, and the board is not drawn again while the student types */
  host.addEventListener("input",e=>{ const f=e.target.dataset.f; if(!f) return; if(typing!==f){ past.push(clone(S)); next=[]; typing=f; } kind(q).input(q,S,f,e.target.value,stage); const had=note||bad; clear(); if(had) host.querySelectorAll(".bld-stage .no").forEach(n=>n.classList.remove("no")); if(q.type==="bohr") stage.innerHTML=kind(q).board(q,S,U()); footer(); buttons(); fire(); });
  host.addEventListener("focusout",e=>{ const f=e.target.dataset&&e.target.dataset.f; if(!f||!e.target.isConnected) return; const b=clone(S); kind(q).tidy(q,S,f); if(!same(b,S)) fire(); if(typing===f){ typing=null; if(past.length&&same(past[past.length-1],S)) past.pop(); buttons(); } const nu=q.type==="bohr"?null:f.includes(".")?(S.T.find(t=>t.id===parseInt(f))||{})[f.split(".")[1]]:S.v[f];
    if(q.type==="bohr") setTimeout(()=>{ if(host.isConnected&&!drag) render(); },0); else e.target.value=nu||""; });
  host.addEventListener("focusin",e=>{ if(e.target.dataset.f&&q.type==="bohr") e.target.select(); });
  host.addEventListener("keydown",e=>{ const f=e.target.dataset&&e.target.dataset.f; if(e.key==="Enter"&&f){ e.preventDefault(); e.target.blur(); if(o.onEnter) setTimeout(o.onEnter,0); return; }
    if(f) return; if(e.key==="Escape"&&(armed||sel)){ armed=null; sel=null; render(); } else if((e.key==="Delete"||e.key==="Backspace")&&sel) cut(); else if((e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key)){ e.preventDefault(); if(/y/i.test(e.key)||e.shiftKey) back(next,past); else back(past,next); } });
  const cut=()=>{ const i=sel&&sel[0]; sel=null; if(i!=null) edit(()=>{ if(S.e[i]) S.e[i]--; }); };
  host.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b||!host.contains(b)) return; const act=b.dataset.act;
    if(act==="undo") back(past,next); else if(act==="redo") back(next,past); else if(act==="bin"){ sel=null; armed=null; edit(()=>{ S=kind(q).start(q); }); }
    else if(b.dataset.del) edit(()=>kind(q).move(q,S,+b.dataset.del,null));
    else if(b.dataset.add){ const [f,n]=b.dataset.add.split(":"); sel=null; edit(()=>kind(q).add(q,S,f,+n)); }
    /* a tile that is pressed with the keyboard. With a pointer, the drag code below does this */
    else if(b.dataset.k&&e.detail===0){ arm(b.dataset.k); }
    else if(b.dataset.zone&&e.detail===0){ if(armed) place(armed,b.dataset.zone); else { note={c:"ask",t:"Choose a tile first."}; render(); } } });
  const arm=k=>{ armed=armed===k?null:k; sel=null; note=null; render(); };

  /* ---------- dragging: tiles, terms and electrons ---------- */
  const under=(x,y)=>{ const el=document.elementFromPoint(x,y); if(!el||!host.contains(el)) return null; const z=el.closest("[data-zone]"); if(q.type==="bohr") return board.contains(el)&&!bar.contains(el)?"atom":null; if(z) return z.dataset.zone; if(q.type!=="ice"&&stage.contains(el)){ /* an equation is one row: a drop above or below it counts for the closest side */ const L=[...stage.querySelectorAll(".bld-side[data-zone]")].map(s=>{ const r=s.getBoundingClientRect(); return [Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom)),s.dataset.zone]; }).sort((a,b)=>a[0]-b[0]); return L[0]&&L[0][1]; } return null; };
  const level=(x,y)=>q.type==="bohr"?BOHR.place(S,stage,x,y):null;
  const light=(z,x,y)=>{ if(q.type==="bohr"){ const k=drag.k||"electron", h=!z||k==="level"?null:k==="electron"?(l=>l>=0?l:null)(level(x,y)):-1; if(h!==hot){ hot=h; const e=stage.firstElementChild; e.innerHTML=BOHR.svg(S,U()); } return; } host.querySelectorAll(".hot").forEach(n=>n.classList.remove("hot")); if(z) (stage.querySelector(q.type==="ice"?`input[data-zone="${z}"]`:`.bld-side[data-zone="${z}"]`)||stage).classList.add("hot"); };
  host.addEventListener("pointerdown",e=>{ if(e.button||drag) return; const tile=e.target.closest(".bld-tile"), term=!e.target.closest("input,button")&&e.target.closest(".bld-term"), ele=q.type==="bohr"&&!armed&&e.target.closest(".bld-stage .e");
    if(tile||term||ele){ if(term&&armed) return; drag={pid:e.pointerId,x:e.clientX,y:e.clientY,k:tile&&tile.dataset.k,id:term&&+term.dataset.id,e:ele?[+ele.dataset.shell,+ele.dataset.idx]:null,src:tile||term||null}; if(!tile) e.preventDefault(); window.addEventListener("pointermove",mv); window.addEventListener("pointerup",up); window.addEventListener("pointercancel",stop); return; }
    if(!armed){ if(sel&&stage.contains(e.target)){ sel=null; render(); } else if(e.target.closest(".bld-box")){ note={c:"ask",t:"Choose a tile first, or drag one here."}; footer(); } return; }
    if(e.target.closest(".bld-x")) return; const z=under(e.clientX,e.clientY); if(z&&board.contains(e.target)){ e.preventDefault(); const l=level(e.clientX,e.clientY); place(armed,z,l); } });
  function ghost(){ const g=document.createElement("div"), t=drag.k&&kind(q).tiles(q).find(t=>t.k===drag.k); g.className="bld-ghost"; if(drag.e||t&&/<svg/.test(t.icon)){ g.classList.add("bare"); g.innerHTML=t?t.icon:partIcon("electron"); } else g.innerHTML=t?t.icon:(m=>m.k==="nuclide"?m.s?esc(m.s):kind(q).tiles(q).find(t=>t.k==="nuclide").icon:termHTML(q,m.k))(S.T.find(t=>t.id===drag.id)); document.body.appendChild(g); return g; }
  function mv(e){ if(!drag||e.pointerId!==drag.pid) return; if(!drag.g){ if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6) return; if(document.activeElement&&host.contains(document.activeElement)&&document.activeElement.dataset.f) document.activeElement.blur(); drag.g=ghost(); armed=null; sel=null; host.querySelectorAll(".bld-tile").forEach(b=>b.setAttribute("aria-pressed","false")); if(drag.id) drag.src.classList.add("away"); } drag.g.style.left=e.clientX+"px"; drag.g.style.top=e.clientY+"px"; light(under(e.clientX,e.clientY),e.clientX,e.clientY); }
  function end(){ window.removeEventListener("pointermove",mv); window.removeEventListener("pointerup",up); window.removeEventListener("pointercancel",stop); const d=drag; drag=null; hot=null; if(d&&d.g) d.g.remove(); host.querySelectorAll(".hot").forEach(n=>n.classList.remove("hot")); return d; }
  function stop(e){ if(drag&&e.pointerId===drag.pid){ end(); render(); } }
  function up(e){ if(!drag||e.pointerId!==drag.pid) return; const z=drag.g&&under(e.clientX,e.clientY), l=drag.g&&z?level(e.clientX,e.clientY):null, d=end();
    if(!d.g){ if(d.k) arm(d.k); else if(d.e){ sel=same(sel,d.e)?null:d.e; note=null; render(); stage.tabIndex=-1; stage.focus({preventScroll:true}); } return; }
    if(d.k){ if(z) place(d.k,z,l); else render(); } else if(d.id) edit(()=>kind(q).move(q,S,d.id,z)); else edit(()=>{ if(!z) S.e[d.e[0]]--; else if(l>=0&&l!==d.e[0]&&S.e[l]<32){ S.e[d.e[0]]--; S.e[l]++; } }); }

  const fit=()=>{ const n=stage.clientWidth||700, tall=n<560!==w<560; w=n; if(tall&&q.type==="ice"&&!drag) render(); }; const ro=new ResizeObserver(fit); ro.observe(stage);
  tray(); w=stage.clientWidth||700; render();
  return {get:()=>clone(S),set(s,nq){ if(drag) end(); if(nq) q=nq; S=own(s); past=[]; next=[]; armed=null; sel=null; typing=null; clear(); tray(); w=stage.clientWidth||700; render(); },
    say(c,t,b,ok){ armed=null; sel=null; note={c,t}; bad=b&&b.length?b:null; done=!!ok; render(); }}; }

/* ---------- questions with checking ---------- */
function quiz(host,Qs,o={}){ styles(); const key=o.key||"answer-builders", PARTS=["d","ok","t","w"], load=()=>{ let m={}; try{ m=JSON.parse(localStorage.getItem(key))||{}; }catch(e){} PARTS.forEach(k=>m[k]=m[k]||{}); return m; }; let mem=load(), full=false, cur=0;
  /* another tab may have saved other questions since, so only this question is written over what is stored. When storage is full or turned off, everything stays in this tab */
  const keep=()=>{ if(!full){ const m=load(); PARTS.forEach(k=>{ if(mem[k][cur]!==undefined) m[k][cur]=mem[k][cur]; }); m.at=cur; mem=m; } try{ localStorage.setItem(key,JSON.stringify(mem)); full=false; }catch(e){ full=true; } };
  host.classList.add("bld"); host.innerHTML=`${Qs.length>1?`<nav class="bld-nav" aria-label="Questions">${Qs.map((q,i)=>`<button type="button" data-tok data-i="${i}" aria-label="Question ${i+1}">${i+1}</button>`).join("")}</nav>`:""}<div class="bld-q"><div></div><button type="button" data-tok class="bld-check">Check</button></div><div class="bld-pad"></div><div class="bld-model" hidden></div>`;
  const $=s=>host.querySelector(s); cur=Qs[mem.at]?mem.at:0; const Q=()=>Qs[cur];
  const board=pad($(".bld-pad"),{q:Q(),state:mem.d[cur],onChange:s=>{ mem.d[cur]=s; keep(); },onEnter:()=>check()});
  const nav=()=>host.querySelectorAll(".bld-nav button").forEach(b=>{ b.setAttribute("aria-current",String(+b.dataset.i===cur)); b.classList.toggle("done",!!mem.ok[b.dataset.i]); });
  function model(){ const m=$(".bld-model"), q=Q(); m.hidden=(mem.t[cur]||0)<3; m.innerHTML=m.hidden?"":`<b>One correct answer</b>${figure(build(q),q)}`; }
  function show(){ const q=Q(); $(".bld-q>div").innerHTML=o.bare?"":`<p>${rich(q.ask)}</p>${q.src?`<small>${q.src}</small>`:""}`; nav(); model(); }
  const go=i=>{ if(!full) mem=load(); cur=i; keep(); board.set(mem.d[i],Q()); show(); };
  if($(".bld-nav")) $(".bld-nav").addEventListener("click",e=>{ const b=e.target.closest("[data-i]"); if(b) go(+b.dataset.i); });
  /* the same wrong answer again is not a new try */
  function check(){ const S=board.get(), q=Q(), r=grade(q,S); let t=r.msg; if(r.ok) mem.ok[cur]=1; else if(!r.wait){ const now=JSON.stringify(plain(S)); if(mem.w[cur]!==now){ mem.w[cur]=now; mem.t[cur]=(mem.t[cur]||0)+1; } if(mem.t[cur]>1&&r.look) t+=" "+r.look; } keep();
    board.say(r.ok?"good":r.wait?"ask":"bad",`<span>${r.ok?"Correct.":r.almost?"Almost.":r.wait?"Not yet.":"Not quite."} ${rich(t)}</span>`,r.bad,r.ok); nav(); model(); if(o.onCheck) o.onCheck(r,mem.t[cur]||0); }
  $(".bld-check").addEventListener("click",()=>check());
  /* work done in another tab shows up here */
  window.addEventListener("storage",function f(e){ if(!host.isConnected){ window.removeEventListener("storage",f); return; } if(e.key!==key&&e.key!==null) return; const was=JSON.stringify(mem.d[cur]||0); mem=load(); if(JSON.stringify(mem.d[cur]||0)!==was) board.set(mem.d[cur],Q()); show(); });
  show(); return {pad:board,go,check,grade:()=>grade(Q(),board.get())}; }
/* an answer without the ids and the order of its parts */
const plain=S=>S.T?S.T.map(t=>[t.d,t.k,t.k==="nuclide"?[t.a,t.z,t.s]:coef(t.c)||t.c].join()).sort():S.v?Object.keys(S.v).sort().map(k=>k+String(linear(S.v[k])||S.v[k])):S;
const grade=(q,S)=>kind(q).grade(q,S), build=q=>kind(q).build(q), figure=(S,q)=>kind(q).figure(q,S), ask=(host,q,o={})=>quiz(host,[q],o);
AS.BUILD={quiz,ask,pad,grade,build,figure,rich,fm,linear,types:T};
})();
