/* Answer builders: chemical equations, half-reactions and other ionic equations, nuclear equations, ICE tables and Bohr models.
   Load after site.js. Bohr models also need particle-kit.js, which has the shared drawing (AS.MODELS.bohr), and sketch.js, which reads what students draw by hand. This file adds its own styles.
   AS.BUILD.quiz(host, questions, {key})       a numbered set of questions. The types can be mixed
   AS.BUILD.ask(host, question, {key, bare, onCheck})   one question, for a lab or a Learning Check. bare: the words of the question are already on the page
   AS.BUILD.pad(host, {q, state, onChange})    only the board
   AS.BUILD.grade(question, state)             returns {ok, wait, almost, msg, look, bad}. wait: nothing is wrong yet, so it is not a try. look: what to look at, for a second try
   AS.BUILD.build(question)                    one correct answer
   AS.BUILD.figure(state, question)            a finished picture of an answer (HTML)
   In A.QSet: {type:"build", stem:"...", build:{type:"nuclear", ...}, explain:"..."}

   Three levels. Set one with level in a question or in the options, or let students choose (quiz, or ask with {levels:true}).
     1 Easy    equations: the right number of boxes, and totals that count for the student. ICE: the initial row is filled in. Bohr: only the electrons are missing
     2 Medium  equations: tiles, and one new box at a time. ICE: an empty table with headings. Bohr: the nucleus is drawn
     3 Hard    equations are typed on an empty line, and the numbers move into place while students type. ICE: the headings are empty too. Bohr: an empty board
   How students type: Zn2+, SO42-, e-, 2H2O(l), -> for an arrow, ^ when a charge could be read two ways. Nuclear: "238 92 U" or "238/92U". A third number in front is a coefficient: "3 1 0 n". Particles can also be written alone: "3n", "alpha", "β+". Heat or energy in an equation is ignored

   Every question has type, ask, src (where the facts come from) and good (what to say when it is right).
   Chemicals: "Zn", "H2O", "Zn2+", "e-". Write ^ before the charge when the formula has more than one atom, or when a number could be read two ways: "MnO4^-", "O^2-".

   type "half": any equation with charges
     tray   the tiles: ["Zn","Zn2+","e-"]
     want   {L:{Zn:1}, R:{"Zn2+":1,"e-":2}} with the smallest whole numbers
     kind   "ox", "red", or nothing for an overall equation
   type "reaction": a chemical equation, with tray and want as in "half"
     phase  {NaCl:"aq", AgCl:"s"} when the question asks for the states of matter. Students write them at the Hard level
   type "nuclear"
     L, R   what is given: ["U-238","neutron"]. A side that is not in "open" cannot be changed
     open   "R" (default), "L" or "LR"
     tray   the tiles: "nuclide" (empty boxes for the mass number, atomic number and symbol), "alpha", "beta", "positron", "neutron", "proton", "gamma"
     cards  the finished nuclides at the Easy level: ["Th-234","U-234"]. Without it, some are chosen automatically
     want   {L:{"U-238":1}, R:{"Th-234":1, alpha:1}}, with what is given
     name   the name of the process, such as "alpha decay"
   type "ice"
     eq     "N2(g) + 3H2(g) <=> 2NH3(g)". Liquids and solids get no column
     I      the initial concentrations, as they are written in the question: ["0.500","1.50","0"], without liquids and solids
     x      a number when students fill in numbers instead of x, such as .1
     reverse true when the reaction goes to the left
   type "bohr"
     Z, A, charge   the atom or ion. A is the mass number
     excited true for any excited state

   State: equations {n, T:[{id, d:"L" or "R", k, c}]}, and a nuclide also has a, z and s. ice {v:{"I0":"0.500", "C0":"-x"}}. bohr {p, n, e:[2,8,1]}.
   At the Hard level: equations {t:"Zn -> Zn2+ + 2e-"}, and ice also has the headings, such as {H0:"N2"} */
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
const isChem=q=>q.type!=="nuclear", phase=(q,k)=>q.phase&&q.phase[k]?`(${q.phase[k]})`:"";
const termHTML=(q,k)=>isChem(q)?fm(k)+phase(q,k):nucHTML(k), /* on a card, the state of matter can go on a second line */ cardHTML=(q,k)=>isChem(q)&&phase(q,k)?`<span class="bld-f">${fm(k)}</span><wbr><span class="bld-f">${phase(q,k)}</span>`:termHTML(q,k), partName=k=>k==="nuclide"?"Nuclide":PART[k]?PART[k].n:nameOf(nuc(k).s)+"-"+nuc(k).a;
/* finished nuclides for the Easy level: the right ones, and others that are easy to mix up with them */
const cards=q=>{ if(q.cards) return q.cards; const g=given(q,"L").concat(given(q,"R")).map(k=>lead(k)[1]), W=Object.keys(Object.assign({},q.want.L,q.want.R)).filter(k=>!PART[k]&&!g.includes(k)), out=W.slice(), add=(a,z)=>{ const k=SYM()[z]+"-"+a; if(z>0&&a>z&&out.length<4&&!out.includes(k)) out.push(k); };
  W.forEach(k=>{ const p=nuc(k); add(p.a,p.z+1); }); W.forEach(k=>{ const p=nuc(k); add(p.a+4,p.z); add(p.a,p.z-1); }); return out.sort((a,b)=>nuc(a).z-nuc(b).z||nuc(a).a-nuc(b).a); };
/* how many boxes an Easy question has on one side */
const needs=(q,d)=>Object.keys(q.want[d]).length-new Set(given(q,d).map(k=>lead(k)[1])).size;
const given=(q,d)=>q.type==="nuclear"?q[d]||[]:[], isOpen=(q,d)=>q.type!=="nuclear"||(q.open||"R").includes(d);
const mine=(S,d)=>S.T.filter(t=>t.d===d);
/* "3neutron" is three neutrons */
const lead=k=>{ const m=/^(\d+)(.+)$/.exec(k); return m?[+m[1],m[2]]:[1,k]; };

const EQ={
  start:()=>({n:1,T:[]}),
  valid:S=>S&&Array.isArray(S.T),
  empty:S=>!S.T.length,
  tiles:q=>(isChem(q)?q.tray:q.tray.flatMap(k=>k==="nuclide"&&q.lv===1?cards(q):[k])).map(k=>isChem(q)?{k,icon:`<b>${cardHTML(q,k)}</b>`,label:k==="e-"?"Electron":"",name:say(k)}:{k,icon:k==="nuclide"?`<svg width="46" height="34" viewBox="0 0 46 34" fill="#fff" stroke="${INK}" stroke-width="1.6"><rect x="2" y="2" width="14" height="13" rx="2.500"/><rect x="2" y="19" width="14" height="13" rx="2.500"/><rect x="20" y="5" width="24" height="24" rx="3"/></svg>`:PART[k]?partIcon(k):`<b class="bld-f">${nucHTML(k)}</b>`,label:k==="nuclide"||PART[k]?partName(k):"",name:partName(k)}),
  ring(q){ return this.tiles(q); },
  foot:(q,S)=>S.T.length?isChem(q)?"Type a coefficient in front of a formula, or leave the box blank for 1.":S.T.some(t=>t.k==="nuclide")?"Type the mass number, press the space bar, and then type the atomic number and the symbol.":"Drag a particle to the other side to move it, or off the board to remove it.":"Drag a tile into a dashed box, or click a box to choose what goes in it.",
  board(q,S,U){ const side=d=>{ const G=given(q,d).map(k=>{ const [n,p]=lead(k); return `<span class="bld-given">${n>1?n+" ":""}${nucHTML(p)}</span>`; }), M=mine(S,d).map(t=>this.term(q,t,U)), all=G.concat(M);
      const free=!isOpen(q,d)||U.done?0:q.lv===1?Math.max(0,needs(q,d)-M.length):1, box=`<button type="button" data-tok class="bld-box" data-zone="${d}" aria-label="Add to the ${SIDE[d]} side"></button>`;
      return `<div class="bld-side${U.open===d?" open":""}" ${isOpen(q,d)?`data-zone="${d}"`:""}>${all.map((h,i)=>`<span class="bld-unit">${i?'<i class="bld-op">+</i>':""}${h}</span>`).join("")}${Array.from({length:free},(_,i)=>`<span class="bld-unit${q.lv!==1&&all.length?" more":""}">${i||all.length?PLUS:""}${box}</span>`).join("")}</div>`; };
    return `<div class="bld-eq">${side("L")}<span class="bld-op">→</span>${side("R")}</div>${q.lv===1?`<div class="bld-sums">${this.sums(q,S)}</div>`:""}`; },
  /* Easy level: what each side adds up to */
  sums(q,S){ const T=d=>mine(S,d).map(t=>[coef(t.c)||0,t.k]).concat(given(q,d).map(lead)), W=Object.keys(Object.assign({},q.want.L,q.want.R)); let C;
    if(isChem(q)){ C=[...new Set(W.flatMap(k=>Object.keys(chem(k).atoms)))].map(e=>[`${e}<span class="w"> atoms</span>`,k=>chem(k).atoms[e]||0]); if(W.some(k=>chem(k).q)) C.push(["Charge",k=>chem(k).q,1]); } else C=[["Mass numbers",k=>nuc(k).a],["Atomic numbers",k=>nuc(k).z]];
    const row=d=>`<tr><th>${SIDE[d][0].toUpperCase()+SIDE[d].slice(1)}<span class="w"> total</span></th>${C.map(([,f,c])=>{ const n=T(d).reduce((a,[c,k])=>a+c*f(k),0); return `<td>${c?total(n):n<0?MINUS+-n:n}</td>`; }).join("")}</tr>`; return `<table><tr><th></th>${C.map(c=>`<th>${c[0]}</th>`).join("")}</tr>${row("L")}${row("R")}</table>`; },
  term(q,t,U){ const bad=U.bad&&U.bad.includes(t.id)?" no":"", name=isChem(q)?say(t.k):partName(t.k).toLowerCase(), inp=(f,v,c,l,m)=>`<input data-f="${t.id}.${f}" id="${U.uid}-${t.id}-${f}" class="${c}" value="${esc(v||"")}" aria-label="${l}" maxlength="${m}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-nofmt data-nomath${f==="c"||f==="a"?' inputmode="numeric"':""}>`;
    const body=t.k==="nuclide"?`<span class="bld-nz"><span>${inp("a",t.a,"n","Mass number",4)}${inp("z",t.z,"n","Atomic number",4)}</span>${inp("s",t.s,"s","Symbol",2)}</span>`:inp("c",t.c,"c",`Coefficient of ${name}`,3)+`<span class="bld-f">${termHTML(q,t.k)}</span>`;
    return `<span class="bld-term${bad}" data-id="${t.id}">${body}<button type="button" data-tok class="bld-x" data-del="${t.id}" aria-label="Remove ${name}" title="Remove">${icon("x")}</button></span>`; },
  /* a second tile of the same kind on one side raises the coefficient */
  drop(q,S,k,d){ if(isOpen(q,d)&&q.lv===1&&mine(S,d).length>=needs(q,d)&&!mine(S,d).some(t=>t.k===k)) return "Every box on that side is full. Remove something first."; if(!isOpen(q,d)) return "That side of the equation is given. Add to the other side."; const t=k!=="nuclide"&&mine(S,d).find(t=>t.k===k); if(t&&coef(t.c)){ t.c=String(coef(t.c)+1); return ""; } if(mine(S,d).length>=6) return "That side is full. Remove something first."; S.T.push({id:S.n++,d,k,c:""}); return ""; },
  move(q,S,id,d){ const t=S.T.find(t=>t.id===id); if(!t) return; if(!d){ S.T=S.T.filter(x=>x!==t); return; } if(t.d===d||!isOpen(q,d)) return; const u=t.k!=="nuclide"&&mine(S,d).find(x=>x.k===t.k); if(u&&coef(u.c)&&coef(t.c)){ u.c=String(coef(u.c)+coef(t.c)); S.T=S.T.filter(x=>x!==t); return; } t.d=d; S.T=S.T.filter(x=>x!==t).concat(t); },
  input(q,S,f,v,box){ const [id,k]=f.split("."), t=S.T.find(t=>t.id===+id); if(t) t[k]=v; const b=box.querySelector(".bld-sums"); if(b) b.innerHTML=this.sums(q,S); },
  tidy:(q,S,f)=>{ const [id,k]=f.split("."), t=S.T.find(t=>t.id===+id); if(!t||t[k]==null) return; t[k]=t[k].trim(); if(k==="z") t.z=t.z.replace(/[-–]/g,MINUS); },
  build(q){ const S=this.start(); ["L","R"].forEach(d=>{ const g={}; given(q,d).forEach(k=>{ const [n,p]=lead(k); g[p]=(g[p]||0)+n; }); Object.entries(q.want[d]).forEach(([k,n])=>{ n-=g[k]||0; if(n<=0) return; const p=q.type==="nuclear"&&!PART[k]&&q.lv!==1?nuc(k):null; S.T.push(p?{id:S.n++,d,k:"nuclide",c:"",a:String(p.a),z:String(p.z),s:p.s}:{id:S.n++,d,k,c:n>1?String(n):""}); }); }); return S; },
  figure(q,S){ const side=d=>given(q,d).map(k=>{ const [n,p]=lead(k); return (n>1?n+" ":"")+nucHTML(p); }).concat(mine(S,d).map(t=>(coef(t.c)>1?coef(t.c)+(isChem(q)?"":" "):"")+(t.k==="nuclide"?nz(esc(t.a),esc(t.z),esc(t.s)):termHTML(q,t.k)))).map((h,i)=>`<span class="bld-unit">${i?'<i class="bld-op">+</i>':""}<span class="bld-f">${h}</span></span>`).join(""); return `<div class="bld-eq still"><div class="bld-side">${side("L")}</div><span class="bld-op">→</span><div class="bld-side">${side("R")}</div></div>`; }
};
/* the nucleus: a bumpy shape without an outline, like a cluster of particles, so that it does not look like an energy level */
function blob(x,y,r,c="#d3dfe8",n=9,more=""){ const p=i=>{ const a=2*Math.PI*i/n-Math.PI/2; return `${(x+r*.9*Math.cos(a)).toFixed(2)} ${(y+r*.9*Math.sin(a)).toFixed(2)}`; }, b=(r*.9*Math.sin(Math.PI/n)*1.3).toFixed(2); return `<path class="nuc" d="M${p(0)}${Array.from({length:n},(_,i)=>`A${b} ${b} 0 0 1 ${p(i+1)}`).join("")}Z" fill="${c}"${more}/>`; }
const ART={alpha:P=>P.proton(-7,-6,8)+P.neutron(7,-6,8)+P.proton(7,7,8)+P.neutron(-7,7,8),beta:P=>P.electron(0,0,9),neutron:P=>P.neutron(0,0,11),proton:P=>P.proton(0,0,11),electron:P=>P.electron(0,0,9),
  positron:()=>`<circle r="9" fill="#c2255c" stroke="#000" stroke-width="1.200"/><path d="M-5 0H5M0 -5V5" stroke="#fff" stroke-width="2.800"/>`,gamma:()=>`<path d="M-20 0q4 -11 8 0t8 0t8 0t8 0t8 0" fill="none" stroke="#7048e8" stroke-width="2.600"/>`,
  level:()=>`<circle r="14.500" fill="none" stroke="${INK}" stroke-width="1.600" stroke-dasharray="5 4"/>${blob(0,0,5.5)}`};
const PLUS='<svg class="bld-plus" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M2 12h20" fill="none" stroke="#7d8a92" stroke-width="2.200" stroke-dasharray="3 1.250"/></svg>';
const partIcon=k=>`<svg width="46" height="34" viewBox="-23 -17 46 34" aria-hidden="true">${ART[k](AS.P)}</svg>`;

/* the coefficients of an answer divided by those that are wanted: the same number for every substance, or 0 */
const scale=(c,w)=>{ let r=0; for(const d of ["L","R"]){ const K=new Set([...Object.keys(c[d]),...Object.keys(w[d])]); for(const k of K){ const x=(c[d][k]||0)/(w[d][k]||0); if(!isFinite(x)||!x||r&&Math.abs(x-r)>1e-9) return 0; r=x; } } return r; };
const NUMBER="A coefficient is a whole number, such as 2.";
function bothSides(q,S,what){ const e=["L","R"].filter(d=>isOpen(q,d)&&!mine(S,d).length&&!given(q,d).length); if(!S.T.length) return wait(`Add something to the ${what} first.`); return e.length?wait(`The ${SIDE[e[0]]} side is still empty.`):null; }

const HALF=Object.assign(Object.create(EQ),{ grade(q,S){ const w=q.want, overall=!q.kind, plainEq=q.type==="reaction", ids=f=>S.T.filter(f).map(t=>t.id), what=overall?"equation":"half-reaction";
  const e0=bothSides(q,S,what); if(e0) return e0;
  const odd=S.T.find(t=>!coef(t.c)); if(odd) return wait(NUMBER,[odd.id]);
  const c={L:{},R:{}}; S.T.forEach(t=>c[t.d][t.k]=(c[t.d][t.k]||0)+coef(t.c)); const K=Object.keys(Object.assign({},w.L,w.R));
  /* 1. what does not belong */
  const s=S.T.find(t=>!K.includes(t.k)); if(s){ if(s.k==="e-") return no("There are electrons in the overall equation.","Multiply the half-reactions until the electrons lost equal the electrons gained. Then the electrons cancel.",ids(t=>t.k==="e-")); const a=Object.keys(chem(s.k).atoms).sort().join(), twin=K.find(k=>k!=="e-"&&chem(k).q!==chem(s.k).q&&chem(k).f===chem(s.k).f&&!S.T.some(t=>t.k===k)); const kin=!twin&&K.find(k=>chem(k).q===chem(s.k).q&&Object.keys(chem(k).atoms).sort().join()===a&&!S.T.some(t=>t.k===k)); if(kin) return no(`Check the subscripts in ${fm(s.k)}.`,a.includes(",")?"The subscripts show how many atoms of each element are in the formula. In an ionic compound, the charges add up to 0.":"Some elements are molecules with two atoms.",[s.id]);
    return twin?no(`Check the charge of ${fm(s.k)}.`,"Compare it with the substances in the question.",[s.id]):no(`${fm(s.k)} does not belong in this ${what}.`,"Compare each formula with the substances in the question.",[s.id]); }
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
  const st=q.phase&&S.T.find(t=>t.p&&t.p!==q.phase[t.k]); if(st) return no(`Check the state of matter of ${fm(st.k)}.`,"Read the question again. A substance that is dissolved in water is (aq), and a precipitate is (s).",[st.id]);
  if(q.phase&&S.T.some(t=>t.w&&!t.p)) return wait("Write the state of matter after each formula, such as (aq).",ids(t=>t.w&&!t.p));
  const m=scale(c,w); if(Math.abs(m-1)<1e-9) return yes(q); return m?wait("The equation is balanced. Now write it with the smallest whole numbers.",[],{almost:true}):no("Check the coefficients.",plainEq?"Count the atoms on each side.":"Count the atoms and the charge on each side."); } });

const NUCLEAR=Object.assign(Object.create(EQ),{ grade(q,S){ const w=q.want, e0=bothSides(q,S,"equation"); if(e0) return e0;
  const odd=S.T.find(t=>!coef(t.c)); if(odd) return wait(NUMBER,[odd.id]);
  const L=[]; ["L","R"].forEach(d=>given(q,d).forEach(k=>{ const [n,p]=lead(k); L.push(Object.assign({d,c:n},nuc(p))); }));
  for(const t of S.T){ if(t.k!=="nuclide"){ L.push(Object.assign({d:t.d,c:coef(t.c),id:t.id},nuc(t.k))); continue; }
    const a=String(t.a||"").trim(), z=String(t.z||"").trim().replace(/[−–]/g,"-").replace(/^\+/,""), s=String(t.s||"").trim(); if(!a||!z||!s) return wait("Fill in every box of the nuclide.",[t.id]);
    if(!/^\d+$/.test(a)||!/^-?\d+$/.test(z)) return wait("The mass number and the atomic number are whole numbers.",[t.id]);
    const p={d:t.d,c:coef(t.c),id:t.id,a:+a,z:+z,s}, small={"β":"e","β-":"e","β+":"e","α":"He"}[s]; if(small) p.s=small; if(p.s==="p"&&p.a===1) p.s="H";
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
function linear(s){ s=String(s||"").replace(/[−–—]/g,"-").replace(/½/g,"0.5").replace(/[\s*·×,]/g,"").replace(/M$/,"").toLowerCase().replace(/^\(([^()]*)\)$/,"$1"); if(!s) return null; let a=0,b=0,i=0; const re=/([+-]?)(\d+\.?\d*|\.\d+)?(?:\/(\d+))?(x)?(?:\/(\d+))?/y;
  while(i<s.length){ re.lastIndex=i; const m=re.exec(s); if(!m||!m[0]||(m[2]===undefined&&(!m[4]||m[3]))||i>0&&!m[1]||m[5]&&!m[4]) return null; const v=(m[1]==="-"?-1:1)*(m[2]===undefined?1:+m[2])/(+m[3]||1)/(+m[5]||1); if(!isFinite(v)) return null; if(m[4]) b+=v; else a+=v; i+=m[0].length; } return [a,b]; }
const pretty=s=>{ s=String(s||"").replace(/[-–—]/g,MINUS).replace(/X/g,"x").replace(/\s+/g,""); return s.replace(/(?!^)([+−])/g," $1 "); };
const ROWS=[["I","Initial"],["C","Change"],["E","Equilibrium"]];
const ICE={
  start:()=>({v:{}}), valid:S=>S&&S.v&&typeof S.v==="object", empty:S=>!Object.values(S.v).some(v=>String(v).trim()),
  fixed:(q,r,i)=>(q.give||[]).includes(r)?(ICE.build(q).v[r+i]):null,
  cells:q=>ROWS.flatMap(([r])=>colsOf(q).map((_,i)=>r+i)).filter(f=>ICE.fixed(q,f[0],+f.slice(1))==null),
  ring(q,S,x){ return q.x||!/^[CE]/.test(x.zone||"")?[]:this.steps(q); },
  tiles(q){ return q.x||q.heads?[]:this.steps(q); },
  steps(q){ const N=[...new Set(colsOf(q).map(s=>s.n).concat(1,2))].sort(); return N.flatMap(n=>[MINUS,"+"].map(s=>s+(n>1?n:"")+"x")).map(k=>({k,icon:`<b class="bld-m">${k}</b>`,label:"",name:k})); },
  foot:(q,S)=>q.heads&&!Object.keys(S.v).some(k=>k[0]==="H"&&S.v[k])?"Type a formula at the top of each column. Leave a column blank if you don't need it.":q.x?"Click a box and type a number.":ICE.empty(S)?"Type in a box, or drag a tile into it. You can also click a tile and then a box.":`An answer can have a number, x, or both, such as 0.25 + x.`,
  board(q,S,U){ const e=eqOf(q.eq), C=q.heads?e.l.concat(e.r):colsOf(q), side=L=>L.map(s=>`<span class="bld-f">${s.n>1?s.n:""}${fm(s.k)}</span>`).join(" + "), out=e.l.concat(e.r).filter(s=>s.out), head=(s,i)=>!q.heads?`[${fm(s.name)}]`:U.still?S.v["H"+i]?`[${fm(readHead(S.v["H"+i])||"")}]`:"":`<span class="bld-cell hd${U.bad&&U.bad.includes("H"+i)?" no":""}">${inkHTML("H"+i,S.v["H"+i],"head",`Heading of column ${i+1}`,U.uid)}</span>`;
    const cell=(r,i)=>{ const f=r+i, g=ICE.fixed(q,r,i); return g!=null?`<td class="bld-m">${g}</td>`:`<td><span class="bld-cell${U.bad&&U.bad.includes(f)?" no":""}"><input data-f="${f}" data-zone="${f}" id="${U.uid}-${f}" value="${esc(S.v[f]||"")}" aria-label="${ROWS.find(x=>x[0]===r)[1]} concentration${q.heads?`, column ${i+1}`:` of ${say(C[i].name)}`}" maxlength="16" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-nofmt data-nomath></span></td>`; };
    const table=U.w<680?`<tr><th></th>${ROWS.map(([r,n])=>`<th>${n}</th>`).join("")}</tr>${C.map((s,i)=>`<tr><th>${head(s,i)}</th>${ROWS.map(([r])=>cell(r,i)).join("")}</tr>`).join("")}`:`<tr><th></th>${C.map((s,i)=>`<th>${head(s,i)}</th>`).join("")}</tr>${ROWS.map(([r,n])=>`<tr><th>${n}</th>${C.map((_,i)=>cell(r,i)).join("")}</tr>`).join("")}`;
    return `<div class="bld-ice"><div class="bld-rx">${side(e.l)} ⇌ ${side(e.r)}</div><table class="bld-tb${U.w<680?" tall":""}">${table}</table><p>Concentrations are in M.${out.length&&!q.heads?` ${out.map(s=>fm(s.name)).join(" and ")} ${out.length>1?"have":"has"} no column because ${out.length>1?"they are":"it is"} a ${/\(l\)$/.test(out[0].k)?"liquid":"solid"}.`:""}</p></div>`; },
  /* a change goes after a number that is already in an equilibrium box */
  drop(q,S,k,f){ const old=linear(S.v[f]); S.v[f]=f[0]==="E"&&old&&!old[1]&&old[0]?pretty(S.v[f]+k):f[0]==="E"?k.replace(/^\+/,""):k; return ""; },
  move(){}, input(q,S,f,v){ if(v) S.v[f]=v; else delete S.v[f]; }, tidy(q,S,f){ if(S.v[f]&&linear(S.v[f])) S.v[f]=pretty(S.v[f]); },
  build(q){ const v={}, dir=q.reverse?-1:1, places=s=>(String(s).split(".")[1]||"").length, D=Math.max(...q.I.map(places)); colsOf(q).forEach((s,i)=>{ const b=s.v*dir, up=b>0?"+":MINUS, m=Math.abs(b), t=(m>1?m:"")+"x", I=+q.I[i]; v["I"+i]=q.I[i];
      if(q.x){ const c=m*q.x; v["C"+i]=up+c.toFixed(D); v["E"+i]=(I+b*q.x).toFixed(D); } else { v["C"+i]=up+t; v["E"+i]=I?`${q.I[i]} ${up} ${t}`:(b>0?"":MINUS)+t; } if(q.heads) v["H"+i]=s.name.replace(/\^/g,""); }); return {v}; },
  figure:(q,S)=>ICE.board(Object.assign({},q),S,{uid:"f",w:window.innerWidth<700?400:9999,still:1}).replace(/<span class="bld-cell"><input[^>]*?value="([^"]*)"[^>]*><\/span>/g,'<span class="bld-m">$1</span>'),
  grade(q,S){ if(q.heads) return this.free(q,S); const C=colsOf(q), dir=q.reverse?-1:1, all=this.cells(q), left=all.filter(f=>!String(S.v[f]||"").trim()); if(left.length===all.length) return wait("The table is empty. Fill in the boxes first."); if(left.length) return wait(left.length===1?"One box is still empty.":`${left.length} boxes are still empty.`,left);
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

/* Hard level: students write the headings, in any order */
ICE.free=function(q,S){ const e=eqOf(q.eq), all=e.l.concat(e.r), C=colsOf(q), has=(r,i)=>String(S.v[r+i]||"").trim(), J=all.map((_,i)=>i).filter(i=>["H","I","C","E"].some(r=>has(r,i))), to={}, v={}; if(!J.length) return wait("The table is empty. Write the headings first.");
  for(const j of J){ if(!has("H",j)) return wait("Write a formula above each column that you use.",["H"+j]); const k=readHead(S.v["H"+j]); if(!k) return wait("One heading can't be read. Check the capital letters.",["H"+j]);
    const s=all.find(s=>alike(s.name,k)); if(!s) return no(`${fm(k)} is not in this equation.`,"Compare the formula and its charge with the equation above the table.",["H"+j]); if(s.out) return no(`${fm(k)} does not get a column.`,"The table only has dissolved substances and gases. The concentration of a pure liquid or solid does not change.",["H"+j]);
    const i=C.indexOf(s); if(to[i]!=null) return no(`${fm(k)} has two columns.`,"Each substance gets one column.",["H"+j]); to[i]=j; }
  if(J.length<C.length) return wait("A substance is missing from the table."); C.forEach((_,i)=>ROWS.forEach(([r])=>v[r+i]=S.v[r+to[i]]||"")); const r=this.grade(Object.assign({},q,{heads:0}),{v}); return Object.assign(r,{bad:r.bad.map(f=>f[0]+to[f.slice(1)])}); };

/* ---------- Bohr models: the drawing is AS.MODELS.bohr, the same one as on the periodic tables ---------- */
const R0=30, STEP=22, MID=195, ringR=i=>R0+STEP*(i+1), CAP=[2,8,18,32,32,32,32], MOST=7, many=(n,w)=>`${n} ${w}${n===1?"":"s"}`;
const chargeText=c=>c?sign(c).replace(/^([+−])$/,"1$1"):"";
const BOHR={
  start:q=>q.nucleus==="given"?{p:q.Z,n:q.A-q.Z,e:q.rings?BOHR.ground(q).map(()=>0).concat(q.excited?[0]:[]):[]}:{p:0,n:0,e:[]}, valid:S=>S&&Array.isArray(S.e)&&S.p>=0&&S.n>=0, empty:S=>!S.p&&!S.n&&!S.e.length,
  tiles:q=>(q.nucleus==="given"?[]:["proton","neutron"]).concat("electron",q.rings?[]:"level").map(k=>({k,icon:partIcon(k),label:k==="level"?"Energy level":k[0].toUpperCase()+k.slice(1),name:k==="level"?"Energy level":k})),
  ring(q){ return this.tiles(q); },
  foot:(q,S,pen)=>pen?!S.p&&!S.n?BOHR.pen.how(q):!S.e.length?"Draw a circle around the nucleus for each energy level.":!S.e.some(n=>n)?"Draw a dot on an energy level for each electron.":"Scribble over something to erase it. Drag an electron to move it.":!S.p&&!S.n?"Drag a proton onto the board, type how many there are, or press the pencil to draw.":!S.e.length?"Add an energy level around the nucleus.":!S.e.some(n=>n)?"Drag electrons onto the energy levels.":"Drag an electron to move it to another energy level, or off the board to remove it.",
  /* a second way to change each number, which also works with a keyboard */
  extra(q,S,U){ const row=(f,l,v,a)=>`<div class="bld-ct"><span>${l}</span><button type="button" data-tok data-add="${f}:-1" aria-label="Remove one: ${a}"${v?"":" disabled"}>${MINUS}</button><input data-f="${f}" id="${U.uid}-${f}" value="${v}" inputmode="numeric" maxlength="3" autocomplete="off" data-nofmt data-nomath aria-label="${a}"><button type="button" data-tok data-add="${f}:1" aria-label="Add one: ${a}">+</button></div>`;
    return `<div class="bld-cts">${q.nucleus==="given"?"":row("p","Protons",S.p,"protons")+row("n","Neutrons",S.n,"neutrons")}${q.rings?"":row("l","Energy levels",S.e.length,"energy levels")}${S.e.map((n,i)=>row("e"+i,`Electrons, level ${i+1}`,n,`electrons in level ${i+1}`)).join("")}</div>`; },
  svg(S,U={}){ if(!AS.MODELS) return ""; const n=S.p+S.n, L=Math.max(S.e.length,3), D=2*(ringR(L-1)+14.5), one=n===1; let h=AS.MODELS.bohr(one?1:6,{shells:S.e,opts:{p:S.p,n:S.n,valenceOnly:false,label:U.label||`Bohr model with ${many(S.p,"proton")}, ${many(S.n,"neutron")} and ${S.e.length?S.e.map((e,i)=>`${many(e,"electron")} in level ${i+1}`).join(", "):"no energy levels"}`}}).match(/<svg[\s\S]*<\/svg>/)[0];
    const ring=(r,c,w,x="")=>`<circle cx="${MID}" cy="${MID}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"${x}/>`, sel=U.sel&&S.e[U.sel[0]]>U.sel[1]?U.sel:null; let under="";
    if(U.bad) U.bad.forEach(b=>under+=b==="nuc"?blob(MID,MID,37,"#f3a6a6"):ring(ringR(+b.slice(1)),"#f3a6a6",7)); if(sel) under+=((a,r)=>`<circle cx="${MID+r*Math.cos(a)}" cy="${MID+r*Math.sin(a)}" r="11" fill="#cdeaf3" stroke="#1f8fa8" stroke-width="2"/>`)(AS.eAngle(sel[0],sel[1],S.e[sel[0]]),ringR(sel[0])); if(U.hot!=null&&U.hot>=0) under+=ring(ringR(U.hot),"#a9dfea",9); if(U.hot===-1) under+=blob(MID,MID,37,"#a9dfea");
    h=h.replace(/(<g class="nucleus"[^>]*>)(<circle[^>]*(?:fill="#eef6fb"|stroke-dasharray)[^>]*>)?/,(_,g,c)=>g+(c||n>1?blob(MID,MID,29):""));
    h=h.replace(/<svg[^>]*>/,`<svg class="bld-bohr" viewBox="${MID-D/2} ${MID-D/2} ${D} ${D}" role="img" aria-label="${(/aria-label="([^"]*)"/.exec(h)||[])[1]}">${under}`); return h; },
  board(q,S,U){ return `<div class="bld-atom" data-zone="atom">${this.svg(S,U)}</div>`; },
  /* where a point is: -1 for the nucleus, or the closest energy level. null when it is far outside */
  place(S,box,x,y){ const s=box.querySelector(".bld-bohr"); if(!s) return null; const r=s.getBoundingClientRect(), v=s.viewBox.baseVal, k=v.width/r.width, d=Math.hypot(v.x+(x-r.left)*k-MID,v.y+(y-r.top)*k-MID); if(d<R0+STEP*.45) return -1; let b=-1; S.e.forEach((_,i)=>{ if(b<0||Math.abs(ringR(i)-d)<Math.abs(ringR(b)-d)) b=i; }); return b; },
  drop(q,S,k,z,at){ if(k==="proton"||k==="neutron"){ const f=k[0]; if(S[f]>=150) return "The nucleus is full."; S[f]++; return ""; } if(k==="level"){ if(S.e.length>=MOST) return `An atom has at most ${MOST} energy levels.`; S.e.push(0); return ""; }
    if(!S.e.length) return "Add an energy level first. Electrons go on the energy levels."; const i=at==null||at<0?S.e.length-1:at; if(at===-1) return "Electrons go on the energy levels, not in the nucleus."; if(S.e[i]>=32) return "That energy level is full."; S.e[i]++; return ""; },
  /* ---------- drawing by hand ----------
     A circle around the nucleus becomes an energy level. A dot, a small circle, a minus sign or an x on a level becomes an electron. In the nucleus, "6p" and "6n" set the numbers, a + is one proton and a small circle is one neutron. A scribble erases.
     box: the stage. L: strokes. Returns {f: what to change, t: what to say, keep: strokes that wait for more} */
  pen:{
    at(box){ const s=box.querySelector(".bld-bohr"), r=s.getBoundingClientRect(), v=s.viewBox.baseVal, k=v.width/r.width; return {k,d:(x,y)=>Math.hypot(v.x+(x-r.left)*k-MID,v.y+(y-r.top)*k-MID),xy:(x,y)=>[r.left+(x-v.x)/k,r.top+(y-v.y)/k]}; },
    own:q=>q.nucleus!=="given", how:q=>`Write the number and p or n in the nucleus, such as ${q.Z===8?7:8}p.`,
    /* right after a stroke: circles around the nucleus and scribbles. null: wait for more strokes */
    now(q,S,box,s,others){ const K=AS.SKETCH, o=K.shape(s), A=this.at(box), d=A.d(o.x,o.y), r=o.r*A.k;
      if(o.k==="scribble"){ const b=K.boxOf([s]), hit=others.filter(t=>{ const c=K.boxOf([t]); return c.x>b.x0-6&&c.x<b.x1+6&&c.y>b.y0-6&&c.y<b.y1+6; }); if(hit.length) return {f(){},gone:hit}; const E=[]; S.e.forEach((n,i)=>{ for(let j=0;j<n;j++){ const a=AS.eAngle(i,j,n), [x,y]=A.xy(MID+ringR(i)*Math.cos(a),MID+ringR(i)*Math.sin(a)); if(x>b.x0-7&&x<b.x1+7&&y>b.y0-7&&y<b.y1+7) E.push(i); } });
        if(E.length) return {f:S=>E.forEach(i=>S.e[i]--)}; if(d<R0){ return this.own(q)?{f:S=>{ S.p=S.n=0; }}:{f(){},t:"The nucleus of this model stays."}; } if(q.rings) return {f(){}}; let i=-1; S.e.forEach((_,j)=>{ if(Math.abs(ringR(j)-d)<STEP*.6&&(i<0||Math.abs(ringR(j)-d)<Math.abs(ringR(i)-d))) i=j; }); return i<0||Math.max(o.w,o.h)<24?{f(){}}:{f:S=>S.e.splice(i,1)}; }
      if(o.k!=="loop"||d>r*1.1||r<18) return null; const full=S.p+S.n>0; if(r<(full?31:R0+STEP*.3)) return full||!this.own(q)?{f(){}}:others.length?null:{f(){},t:"That is the nucleus. "+this.how(q)};
      if(q.rings) return {f(){},t:"The energy levels are already drawn. Add the electrons."}; if(S.e.length>=MOST) return {f(){},t:`An atom has at most ${MOST} energy levels.`}; return this.level(S,r); },
    level(S,r){ if(S.e.some((_,i)=>Math.abs(ringR(i)-r)<5)) return {f(){},t:"That energy level is already there. Draw the next circle farther out."}; let i=S.e.length; while(i>0&&r<ringR(i-1)-STEP*.4) i--; return {f:S=>S.e.splice(i,0,0)}; },
    /* long strokes: a circle that was drawn in parts, a circle that is not closed, or a stray line */
    long(q,S,box,L){ const K=AS.SKETCH, A=this.at(box), big=L.filter(s=>{ const o=K.shape(s); return Math.max(o.w,o.h)*A.k>55; }); if(!big.length) return null; const b=K.boxOf(big), seen=new Set(), R=(b.w+b.h)/4; big.forEach(s=>s.forEach(([x,y],i)=>{ const [X,Y]=s[i-1]||[x,y], n=Math.ceil(Math.hypot(x-X,y-Y)/4)||1; for(let j=0;j<=n;j++) seen.add(Math.floor((Math.atan2(Y+(y-Y)*j/n-b.y,X+(x-X)*j/n-b.x)/(2*Math.PI)+.5)*23.99)); }));
      const round=big.some(s=>K.shape(s).k!=="line")&&Math.min(b.w,b.h)>Math.max(b.w,b.h)*.5&&A.d(b.x,b.y)<R*A.k*1.1; if(q.rings) return {big,f(){},t:"The energy levels are already drawn. Add the electrons."};
      if(round&&seen.size>=22) return Object.assign(S.e.length>=MOST?{f(){}}:this.level(S,R*A.k),{big}); return {big,f(){},t:round&&seen.size>=12?"Close the circle to make an energy level.":`That could not be read. Draw a circle for an energy level${S.e.length?", or a dot for an electron":""}.`}; },
    /* after a pause */
    later(q,S,box,L){ const more=this.long(q,S,box,L); if(more){ const rest=L.filter(s=>!more.big.includes(s)); if(!rest.length) return Object.assign({keep:[]},more); const r=this.later(q,S,box,rest); return Object.assign(r,{f:(f=>S=>{ f(S); more.f(S); })(r.f),t:more.t||r.t}); }
      const K=AS.SKETCH, A=this.at(box), rows=K.glyphs(L), set={}, add=[], keep=[]; let t="", said=[];
      const spot=g=>{ const c=g.sh, m=Math.max(g.box.w,g.box.h); return c.some(s=>s.k==="dot")&&c.length===1||m<34&&(c.length===1&&(c[0].k==="loop"||c[0].k==="line")||c.length===2&&(c.every(s=>s.k==="line")||c.some(s=>s.k==="loop")&&c.some(s=>s.k==="line"||s.k==="dot"))); };
      const read=row=>{ let out=""; row.forEach((g,i)=>{ if(g.sh.length===1&&g.sh[0].k==="dot") return; const R=K.guess(g.s,"0123456789PNn+-"), p=R.p, dig=Object.keys(p).filter(c=>/\d/.test(c)).sort((a,b)=>p[b]-p[a])[0], P=p.P||0, N=(p.N||0)+(p.n||0), D=p[dig]||0; if(R.c==="+"||R.c==="-"){ out+=R.c; return; } const last=/[pn]$/.test(out); /* the small 0 of n0 */ if(last&&/n$/.test(out)&&g.sh.length===1&&g.sh[0].k==="loop"&&g.box.h<row[i-1].box.h*.75) return; if(Math.max(P,N,D)<.12){ out+="?"; return; } out+=P>D&&P>=N?"p":N>D?"n":i===row.length-1&&i>0&&/\d$/.test(out)&&Math.max(P,N)>.2?(P>N?"p":"n"):dig; }); return out; };
      rows.forEach(row=>{ const b=K.boxOf(row.flatMap(g=>g.s)), S0=row.flatMap(g=>g.s), mid=A.d(b.x,b.y)<R0+STEP*.45, inside=mid||!S.e.length&&!row.every(spot);
        if(!inside&&!(row.length>1&&!row.every(spot)&&/^\d+[pn]/.test(read(row)))){ row.forEach(g=>{ const d=A.d(g.box.x,g.box.y); if(d<R0+STEP*.45){ if(!spot(g)) t=t||"That could not be read. "+(this.own(q)?this.how(q):"Draw a dot on an energy level for each electron."); else if(!this.own(q)||g.sh[0].k==="dot") t=t||"Electrons go on the energy levels, not in the nucleus."; return; } if(!spot(g)){ t=t||"That could not be read. Draw a dot on an energy level for each electron."; return; } if(!S.e.length){ t=t||"Draw an energy level first. It is a circle around the nucleus."; return; } let i=0; S.e.forEach((_,j)=>{ if(Math.abs(ringR(j)-d)<Math.abs(ringR(i)-d)) i=j; }); if(Math.abs(ringR(i)-d)<STEP*.75) add.push(i); else if(g.sh[0].k!=="dot"||L.length>1) t=t||"Put each electron on an energy level."; }); return; }
        if(!this.own(q)){ t=t||(row.every(spot)?"Electrons go on the energy levels, not in the nucleus.":"The nucleus is already finished. Add the energy levels and the electrons."); return; }
        /* one particle: + or a circle with a + in it is a proton, an empty circle is a neutron */
        if(row.length<=2&&row.every(g=>{ const r=g.sh.filter(s=>s.k!=="loop"); return g.sh.length>1&&r.length===2&&K.guess(r.length<g.s.length?g.s.filter((_,i)=>g.sh[i].k!=="loop"):g.s,"+").c==="+"||g.sh.length===1&&g.sh[0].k==="loop"&&Math.max(g.box.w,g.box.h)<34; })){ row.forEach(g=>{ const f=g.sh.length>1?"p":"n"; set[f]=(set[f]==null?S[f]:set[f])+1; }); return; }
        if(row.every(g=>g.sh.length===1&&g.sh[0].k==="dot")){ t=t||this.how(q); return; }
        const w=read(row), M=[...w.replace(/[+-]/g,"").matchAll(/^[pn]\d/.test(w.replace(/[+-]/g,""))?/([pn])(\d{1,3})/g:/(\d{1,3})([pn])/g)]; if(M.length){ M.forEach(m=>{ const a=/\d/.test(m[1])?[m[2],+m[1]]:[m[1],+m[2]]; set[a[0]]=Math.min(150,a[1]); said.push(many(a[1],a[0]==="p"?"proton":"neutron")); }); return; }
        if(/^\d+$/.test(w)){ keep.push(...S0); t=`This was read as ${+w}. Write p for protons or n for neutrons after the number.`; } else if(w==="p"||w==="n") { keep.push(...S0); t="Write the number in front of the letter."; } else t="That could not be read. "+this.how(q); });
      return {f:S=>{ Object.assign(S,set); add.forEach(i=>{ if(S.e[i]<32) S.e[i]++; }); },t,ok:said.length&&!t?`This was read as ${said.join(" and ")}.`:"",keep}; } },
  add(q,S,f,n){ if(f==="l"){ if(n>0){ if(S.e.length<MOST) S.e.push(0); } else S.e.pop(); } else if(f[0]==="e"){ const i=+f.slice(1); S.e[i]=clamp(S.e[i]+n,0,32); } else S[f]=clamp(S[f]+n,0,150); },
  input(q,S,f,v){ const n=/^\s*\d+\s*$/.test(v)?+v:v.trim()===""?0:null; if(n==null) return; if(f==="l"){ const k=Math.min(n,MOST); while(S.e.length>k) S.e.pop(); while(S.e.length<k) S.e.push(0); } else if(f[0]==="e") S.e[+f.slice(1)]=Math.min(n,32); else S[f]=Math.min(n,150); },
  tidy(){}, move(){},
  ground:q=>{ const c=q.charge||0; return c?AS.ionShells(q.Z,c):AS.shells(q.Z).slice(); },
  build(q){ const e=this.ground(q); if(q.excited){ const i=e.length-1; e[i]--; if(!e[i]){ e[i]=0; e.push(1); } else e.push(1); } return {p:q.Z,n:q.A-q.Z,e}; },
  figure:(q,S)=>`<div class="bld-atom still">${BOHR.svg(S)}</div>`,
  grade(q,S){ const e=S.e.reduce((a,b)=>a+b,0), c=q.charge||0, el=AS.EL[q.Z].name.toLowerCase(), g=this.ground(q), what=c?"ion":"atom"; if(q.rings){ S=clone(S); while(S.e.length>g.length&&!S.e[S.e.length-1]) S.e.pop(); } if(this.empty(S)||q.nucleus==="given"&&!S.e.length) return wait("The model is empty. Add some particles first."); if(!S.p) return wait("The nucleus has no protons yet."); if(!e) return wait("There are no electrons yet.");
    if(S.p!==q.Z) return no("The number of protons is not right.",`The atomic number is the number of protons. Find ${el} on the periodic table.`,["nuc"]);
    if(S.n!==q.A-q.Z) return S.n?no("The number of neutrons is not right.","The mass number is the protons and the neutrons together.",["nuc"]):wait("The nucleus has no neutrons yet.");
    const last=S.e.length-1; if(e!==q.Z-c) return no(c?`The model has ${many(S.p,"proton")} and ${many(e,"electron")}. That is not a charge of ${chargeText(c)}.`:"The model does not have the right number of electrons for a neutral atom.",c?c>0?"A positive ion has lost electrons.":"A negative ion has gained electrons.":"In a neutral atom, the positive and negative charges are equal.",[]);
    const over=S.e.findIndex((n,i)=>n>CAP[i]); if(over>=0) return no(`Energy level ${over+1} has too many electrons.`,over===0?"The first energy level is the smallest. Think about how many electrons it can hold.":"Think about how many electrons each energy level can hold.",["r"+over]);
    if(!S.e[last]) return wait("The outermost energy level is empty. Remove it.",["r"+last]);
    if(q.excited) return same(S.e,g)?no("This model shows the ground state.","In an excited state, an electron has moved to a higher energy level. The number of electrons stays the same."):yes(q);
    if(same(S.e,g)) return yes(q); const i=S.e.findIndex((n,i)=>n!==g[i]); return no("The electrons are not in the ground state.",S.e[i]<(g[i]||0)?`Fill the lower energy levels first. This ${what} has room in a lower level.`:"Compare the number of electrons in each level with the electron configuration on the periodic table.",["r"+i]); }
};
/* ---------- writing from scratch: students type plain letters and numbers, and each one is shown in its place ----------
   A line has a clear input on top of a formatted view. The text in the input is never changed, so undo, paste and a phone's keyboard work as usual.
   read() finds what each character is: G is a list of pieces {s, e, k, t} from s to e. k: "" plain, "sub", "sup", "op", "ar" (arrow), "gap" (hidden), "top", "bot", "sy". t is the number of its term */
const ARROWS=/<=>|<-+>|⇌|[-−–—]+>|=+>|→|=/g, FLAT={"₀":"0","₁":"1","₂":"2","₃":"3","₄":"4","₅":"5","₆":"6","₇":"7","₈":"8","₉":"9","⁰":"0","¹":"1","²":"2","³":"3","⁴":"4","⁵":"5","⁶":"6","⁷":"7","⁸":"8","⁹":"9","⁺":"+","⁻":"-","−":"-","–":"-","—":"-"};
const UP=/[⁰¹²³⁴-⁹⁺⁻]/, flat=s=>s.replace(/[₀-₉⁰¹²³⁴-⁹⁺⁻−–—]/g,c=>FLAT[c]), STATE=/\((?:aq|s|l|g)\)/y, stateAt=(s,i)=>{ STATE.lastIndex=i; const m=STATE.exec(s); return m?m[0]:""; };
const real=f=>/^(?:[A-Z][a-z]?\d*|\((?:[A-Z][a-z]?\d*)+\)\d*)+$/.test(f)&&(f.match(/[A-Z][a-z]?/g)||[]).every(e=>SYM().slice(1).includes(e));
/* could it be a formula with other capital letters? */
const anyCase=f=>{ const L=SYM().slice(1).map(s=>s.toLowerCase()), t=f.toLowerCase().replace(/[()\d]/g,""), ok=i=>i===t.length||[1,2].some(n=>i+n<=t.length&&L.includes(t.slice(i,i+n))&&ok(i+n)); return !!t&&/^[a-z]+$/.test(t)&&ok(0); };
const arrows=(raw,s)=>{ const A=[]; for(const m of s.matchAll(ARROWS)){ let a=m.index, w=m[0]; if(/^--+>$/.test(w)&&/(?:^|[^A-Za-z])(?:e|Cl|Br|I|F|OH|NO3)$/.test(s.slice(0,a))){ a++; w=w.slice(1); } A.push({s:a,e:m.index+m[0].length,two:/^(<|⇌)/.test(w)}); } return A; };
const ORDER="In a charge, write the number before the sign, such as 2+.", ZERO="There is a zero where a letter should be. Oxygen is the capital letter O.";
function readChem(raw){ const s=flat(raw), A=arrows(raw,s), G=[], T=[], ops=[]; let err=null; const oops=(m,t)=>{ if(!err) err={m,t}; };
  const part=(a,b,d)=>{ let i=a, need=false; /* need: a substance came last, so a + has to come next */
    while(i<b){ if(/\s/.test(s[i])||s[i]==="."&&!s.slice(i+1).trim()){ G.push({s:i,e:i+1,k:""}); i++; continue; }
      if(s[i]==="+"&&!need||s[i]==="+"&&need){ G.push({s:i,e:i+1,k:"op"}); ops.push(d); if(!need) oops("There is a + without a substance in front of it."); need=false; i++; continue; }
      const n=T.length, t={d,k:"",c:"",p:"",w:1,s:i}, put=(x,y,k="")=>{ if(y>x) G.push({s:x,e:y,k,t:n}); }; let j=i, m;
      if(m=/^\d+(?:\/\d+|\.\d+)?/.exec(s.slice(j,b))){ t.c=m[0]; put(j,j+=m[0].length); while(j<b&&s[j]===" ") put(j,++j); }
      const f0=j; while(j<b&&/[A-Za-z0-9()]/.test(s[j])&&!UP.test(raw[j])&&!stateAt(s,j)) j++; let f1=j, q0=-1, q1=-1; const sg=x=>x<b&&(s[x]==="+"||s[x]==="-"), closes=x=>{ const y=x+1; return y>=b||/[\s+).]/.test(s[y])||!!stateAt(s,y); };
      if(j<b&&(s[j]==="^"||UP.test(raw[j]))){ let x=s[j]==="^"?j+1:j; q0=x; while(x<b&&/\d/.test(s[x])) x++; if(sg(x)) x++; if(x===q0+1&&sg(q0)&&/\d/.test(s[x]||"")) oops(ORDER,n); q1=x; j=x; }
      else if(sg(j)&&j>f0&&closes(j)){ const body=s.slice(f0,j), dg=/\d*$/.exec(body)[0].length, one=/^[A-Za-z][a-z]?\d*$/.test(body), next=s.slice(j+1,b);
        /* "H2+ O2": the + joins two substances */
        const joins=s[j]==="+"&&/^\s+\d*\s*\(?[A-Za-z]/.test(next)&&(/^(?:H|N|O|F|Cl|Br|I)2$/.test(body)||!/^\s+\d*\s*(?:e|[A-Z][A-Za-z0-9()]*)\d*[+-](?=\s|$|\+)/.test(next)&&!(one&&dg));
        if(!joins){ f1=j-(dg>1?1:one?dg:0); q0=f1; q1=j+1; j++; } }
      else if(j<b&&/^ +\d[+-](?=\s|$)/.test(s.slice(j,b))&&j>f0){ const g=/^ +/.exec(s.slice(j,b))[0].length; f1=j; q0=j+g; q1=q0+2; j=q1; }
      else if(j-f0===1&&s[f0]==="e"&&/^ +-(?=\s|$|\+)/.test(s.slice(j,b))){ f1=j; q0=j+/^ +/.exec(s.slice(j,b))[0].length; q1=q0+1; j=q1; }
      for(let x=f0;x<f1;){ let y=x+1; const num=/\d/.test(s[x]); while(y<f1&&/\d/.test(s[y])===num) y++; put(x,y,num?"sub":""); x=y; }
      if(q0>=0){ put(f1,q0,"gap"); put(q0,q1,"sup"); } let sp=j; while(s[sp]===" ") sp++; const st=j>f0?stateAt(s,sp):""; if(st){ put(j,sp); j=sp; t.p=st.slice(1,-1); put(j,j+=st.length); }
      if(j===i){ put(i,++j); oops(s[i]==="-"?/[A-Za-z0-9)]/.test(s[i-1]||"")&&/^\d+(?=\s|$)/.test(s.slice(j,b))?ORDER:"Use + between substances. A minus sign is only for a charge.":`${esc(raw[i])} can't be read here.`,n); }
      let f=s.slice(f0,f1), ch=q0>=0?s.slice(q0,q1):""; t.e=j; if(need) oops("Put a + between the substances.",n); need=true; T.push(t); i=j;
      if(EXTRA.test(f)&&!ch) t.x=true; else if(f==="e"){ t.k="e-"; if(ch&&!/^1?-$/.test(ch)||!ch) oops(ch?"Check the charge of the electron.":"Write the charge of the electron, e-.",n); } else if(!f&&/^0/.test(t.c)||/[A-Za-z)]0/.test(f)) oops(ZERO,n); else if(!f&&t.c&&s[t.s-1]==="+"&&/[A-Za-z0-9)]/.test(s[t.s-2]||"")) oops(ORDER,n); else if(!f) oops(t.c?"Write a formula after each coefficient.":"Write a formula in front of each charge.",n);
      else if(!real(f)) oops(anyCase(f)?`Check the capital letters in ${esc(f)}.`:`${esc(f)} is not a formula.`,n); else if(ch&&!/[+-]$/.test(ch)) oops(`Add + or ${MINUS} to the charge.`,n); else { ch=ch.replace(/^1(?=[+-])/,""); t.k=f+(ch?"^"+ch:""); } }
    return need; };
  frame(s,A,G,part,oops); return {G,T,A,err,raw}; }
/* the sides and the arrow */
function frame(s,A,G,part,oops){ const a=A[0], ends=(b,d)=>{ if(!b&&/\+\s*$/.test(s.slice(d==="L"?0:a.e,d==="L"&&a?a.s:s.length))) oops("There is a + with nothing after it."); }; ends(part(0,a?a.s:s.length,"L"),"L"); if(a){ G.push({s:a.s,e:a.e,k:"ar",two:a.two}); ends(part(a.e,s.length,"R"),"R"); } }
const GREEK={alpha:"α",beta:"β",gamma:"γ"}, EXTRA=/^(?:energy|heat|light|kJ|J|MeV)$/i;
/* particles that can be written without their numbers: α, 3n, β+ */
const ALONE={"γ":[0,0,"γ"],"α":[4,2,"He"],"β":[0,-1,"e"],"β-":[0,-1,"e"],"e-":[0,-1,"e"],"β+":[0,1,"e"],"e+":[0,1,"e"],positron:[0,1,"e"],n:[1,0,"n"],neutron:[1,0,"n"],p:[1,1,"H"],proton:[1,1,"H"]};
function readNuc(raw){ const s=flat(raw), A=arrows(raw,s), G=[], T=[]; let err=null; const oops=(m,t)=>{ if(!err) err={m,t}; }, how="Type the mass number, the atomic number and the symbol, such as 4 2 He.";
  const part=(a,b,d)=>{ let i=a, cur=null, need=false; const close=()=>{ if(!cur) return; const c=cur; cur=null; const N=c.N, n=T.length, full=c.sym+(c.q!=null?s[c.q]:""), low=(c.sym||"").toLowerCase().replace(/^(neutron|proton|positron)s$/,"$1"), key=ALONE[full]?full:ALONE[low]&&c.sym.length>1?low:"", bare=N.length<2&&ALONE[key], two=bare&&N.length<2?[]:N.length>2?N.slice(-2):N; let lead=bare&&N.length<2?N:N.length>2?N.slice(0,-2):[];
      const t={d,k:"nuclide",c:lead.map(x=>s.slice(...x)).join(""),a:two[0]?s.slice(...two[0]):bare?String(bare[0]):"",z:two[1]?s.slice(...two[1]).replace(/^\+/,""):bare?String(bare[1]):"",s:bare?bare[2]:c.sym||"",x:EXTRA.test(c.sym||""),b:c.s,e:c.e,step:N.length};
      lead.forEach(x=>G.push({s:x[0],e:x[1],k:"",t:n})); two.forEach((x,j)=>G.push({s:x[0],e:x[1],k:j?"bot":"top",t:n})); c.gaps.forEach(x=>G.push({s:x,e:x+1,k:"gap",t:n}));
      if(c.y) G.push({s:c.y[0],e:c.y[1],k:"sy",t:n,as:c.sym}); if(c.q!=null) G.push({s:c.q,e:c.q+1,k:"syp",t:n}); if(need) oops("Put a + between the particles.",n); need=true; T.push(t);
      if(t.x) return; if(c.bad) oops(c.bad,n); else if(!c.sym) oops(how,n); else if(N.length>3) oops("There are too many numbers in front of "+esc(c.sym)+". "+how,n); else if(!bare&&N.length<2) oops(N.length?`${esc(c.sym)} needs both numbers. ${how}`:`Write the mass number and the atomic number of ${esc(c.sym)}. ${how}`,n); };
    while(i<b){ const ch=s[i], open=cur&&!cur.sym; let m;
      if(cur&&cur.sym){ if(/[+-]/.test(ch)&&/^[eβ]$/.test(cur.sym)&&i===cur.e&&(i+1>=b||/[\s+-]/.test(s[i+1]))&&cur.q==null){ cur.q=i++; cur.e=i; continue; }
        if(m=/^-\d+/.exec(s.slice(i,b))){ cur.bad=`Write the numbers in front of ${esc(cur.sym)}. ${how}`; cur.e=i+m[0].length; G.push({s:i,e:cur.e,k:"",t:T.length}); i=cur.e; continue; } close(); }
      if(/[\s,;^_/{}()·.]/.test(ch)){ if(open){ cur.gaps.push(i); cur.e=i+1; } else G.push({s:i,e:i+1,k:""}); i++; continue; }
      if(ch==="+"&&!open){ G.push({s:i,e:i+1,k:"op"}); if(!need) oops("There is a + without a particle in front of it."); need=false; i++; continue; }
      if(m=/^[+-]?\d+|^[+-]/.exec(s.slice(i,b))){ if(!cur) cur={s:i,N:[],gaps:[]}; if(m[0].length>1||/\d/.test(m[0])) cur.N.push([i,i+m[0].length]); else { if(cur.N.length&&/\d/.test(s[i-1]||"")) cur.bad="Write the sign in front of the number, such as -1."; cur.N.push([i,i+1]); } i+=m[0].length; cur.e=i; continue; }
      if(m=/^[A-Za-zα-ωΑ-Ω]+/.exec(s.slice(i,b))){ if(!cur) cur={s:i,N:[],gaps:[]}; cur.y=[i,i+m[0].length]; cur.sym=GREEK[m[0].toLowerCase()]||m[0]; i+=m[0].length; cur.e=i; continue; }
      close(); G.push({s:i,e:i+1,k:""}); oops(`${esc(raw[i])} can't be read here.`); i++; }
    close(); return need; };
  frame(s,A,G,part,oops); G.sort((x,y)=>x.s-y.s||x.e-y.e); return {G,T,A,err,raw}; }
/* a heading in an ICE table */
const readHead=t=>{ const r=readChem(String(t||"").replace(/[[\]]/g," ").trim()); return !r.err&&!r.A.length&&r.T.length===1&&!r.T[0].c?r.T[0].k:null; };
/* the same substance, also when its formula is written another way */
const SAME=[["CH3COOH","HC2H3O2","C2H4O2"],["CH3COO^-","C2H3O2^-","CH3CO2^-"],["C2H5OH","CH3CH2OH","C2H6O"],["NH4^+"],["H3O^+"]];
const alike=(a,b)=>{ const x=chem(a), y=chem(b); return x.f===y.f&&x.q===y.q||SAME.some(L=>[a,b].every(k=>L.some(l=>chem(l).f===chem(k).f&&chem(l).q===chem(k).q))); };
const comp=k=>JSON.stringify(Object.entries(chem(k).atoms).sort())+chem(k).q;
/* the formatted view. at: where the cursor is, or null. sel: [from, to]. bad: numbers of terms */
function view(r,at,sel,bad){ const {G,raw}=r, n=raw.length; let own=null; if(at!=null){ const P=G.filter(g=>g.k!=="gap"); own=P.find(g=>g.e===at&&g.s<at)||P.find(g=>g.s<=at&&g.e>=at); if(!own&&at>0){ const t=(G.find(g=>g.k==="gap"&&g.e>=at&&g.s<at)||{}).t; own=t!=null&&(P.find(g=>g.t===t&&g.s>=at)||{t,k:r.T[t]&&r.T[t].step===1?"bot":"sy",s:at,e:at,ghost:1})||null; } }
  const cur='<b class="bld-cur"></b>', ch=g=>{ if(g.ghost) return cur; if(g.k==="ar"||g.as&&g.as!==raw.slice(g.s,g.e)&&!(own===g&&at>g.s&&at<g.e)){ const c=`<i data-i="${g.s}" data-n="${g.e-g.s}"${sel&&sel[0]<g.e&&sel[1]>g.s?' class="sel"':""}>${g.k==="ar"?g.two?"⇌":"→":esc(g.as)}</i>`; return own===g?at<=g.s?cur+c:c+cur:c; }
    let h=""; for(let i=g.s;i<=g.e;i++){ if(own===g&&i===at) h+=cur; if(i<g.e) h+=`<i data-i="${i}"${sel&&sel[0]<=i&&sel[1]>i?' class="sel"':""}>${esc(/[-–—]/.test(raw[i])?MINUS:raw[i])}</i>`; } return h; };
  const wrap=(g,h)=>g.k==="sub"?`<sub>${h}</sub>`:g.k==="sup"||g.k==="syp"?`<sup>${h}</sup>`:g.k==="op"||g.k==="ar"?`<span class="bld-iop">${h}</span>`:h, done={};
  let out=at===0&&!own?cur:""; for(const g of G){ if(g.t==null){ out+=wrap(g,ch(g)); continue; } if(done[g.t]) continue; done[g.t]=1; const L=G.filter(x=>x.t===g.t).concat(own&&own.ghost&&own.t===g.t?[own]:[]), of=(...k)=>L.filter(x=>k.includes(x.k)).map(x=>wrap(x,ch(x))).join(""), st=L.some(x=>x.k==="top"||x.k==="bot");
    out+=`<span class="bld-iterm${bad&&bad.includes(g.t+1)?" no":""}">${st?`${of("")}<span class="bld-inz"><span><span>${of("top")||"&#8203;"}</span><span>${of("bot")||"&#8203;"}</span></span><span>${of("sy","syp")||"&#8203;"}</span></span>`:L.map(x=>x.k==="gap"?"":wrap(x,ch(x))).join("")}</span>`; }
  return out+(at!=null&&at>0&&!own?cur:""); }
const inkHTML=(f,v,mode,label,uid,hint="")=>`<span class="bld-ink ${mode}" data-ink="${mode}"><span class="bld-view" aria-hidden="true"></span>${hint?`<span class="bld-hint" aria-hidden="true">${hint}</span>`:""}<input data-f="${f}" id="${uid}-${f}" value="${esc(v||"")}" aria-label="${label}" maxlength="${mode==="head"?14:160}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-nofmt data-nomath></span>`;

/* an equation that is written from scratch. It is checked by the same code as an equation made of tiles */
const base=q=>T[q.type], readEq=(q,t)=>(isChem(q)?readChem:readNuc)(t);
const WRITE={
  start:()=>({t:""}), valid:S=>S&&typeof S.t==="string", empty:S=>!S.t.trim(), tiles:()=>[], move(){}, tidy(){}, input(q,S,f,v){ S.t=v; },
  keys(q){ const c=isChem(q)&&Object.keys(q.want.L).concat(Object.keys(q.want.R)).some(k=>chem(k).q), P=q.phase?["s","l","g","aq"].map(p=>[`(${p})`,`(${p})`,{s:"Solid",l:"Liquid",g:"Gas",aq:"Dissolved in water"}[p]]):[];
    return [[" -> ","→","Arrow"],[" + ","+","Plus sign"]].concat(isChem(q)?(c?[["e-","e<sup>−</sup>","Electron"],["^","x<sup>+</sup>","Charge"]]:[]):[["/",'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="8" height="7.500" rx="1.500"/><rect x="4" y="13.500" width="8" height="7.500" rx="1.500" fill="currentColor"/><path d="M18 5v13M15 15l3 3 3-3"/></svg>',"Go to the bottom number"],["-",MINUS,"Minus sign"],["gamma","γ","Gamma ray"]]).concat(P).map(([k,icon,name])=>({k,icon:`<b>${icon}</b>`,name,label:""})); },
  ring(q){ return this.keys(q); },
  foot(q,S){ const r=readEq(q,S.t), t=r.T[r.T.length-1]; if(isChem(q)) return !S.t.trim()?`Type the equation. The numbers move into place, so ${q.type==="half"?`Zn2+ becomes ${fm("Zn2+")}, and -> becomes →`:"H2O becomes H<sub>2</sub>O, and -> becomes →"}.`:!r.A.length?"Type -> when you are ready for the arrow.":"Type a number in front of a formula for its coefficient.";
    if(!S.t.trim()) return `Type the top number, a space, the bottom number and the symbol. 4 2 He becomes ${nz(4,2,"He")}.`; if(t&&!t.s&&t.e>=S.t.trimEnd().length) return t.step===1?"Press the space bar, and then type the bottom number.":t.step===2?"Now type the symbol.":"The first number is the coefficient. Now type the symbol."; return !r.A.length?"Type + to add a particle, or -> for the arrow.":"For a coefficient, type a third number in front, such as 2 4 2 He."; },
  board(q,S,U){ return `<div class="bld-write">${inkHTML("t",S.t,isChem(q)?"chem":"nuc","Your equation",U.uid,"Type your equation here")}<div class="bld-keys">${this.keys(q).map(k=>`<button type="button" data-tok data-key="${esc(k.k)}" aria-label="${k.name}" title="${k.name}">${k.icon}</button>`).join("")}</div></div>`; },
  terms(q,S){ const r=readEq(q,S.t), K=isChem(q)?[...new Set([...Object.keys(q.want.L),...Object.keys(q.want.R),...(q.tray||[])])]:[]; r.T.forEach((t,i)=>{ t.id=i+1; if(t.x) return; if(isChem(q)&&t.k){ const m=K.find(k=>k===t.k||alike(k,t.k)); if(m) t.k=m; else t.odd=K.find(k=>comp(k)===comp(t.k)); } }); r.T=r.T.filter(t=>!t.x); return r; },
  grade(q,S){ if(!S.t.trim()) return wait("Write the equation first."); const r=this.terms(q,S), e=r.err, at=e&&e.t!=null?[e.t+1]:[]; if(r.A.length>1) return wait("There is more than one arrow."); if(e) return wait(e.m,at); if(!r.A.length) return wait("The equation needs an arrow. Type -> between the reactants and the products.");
    const o=r.T.find(t=>t.odd); if(o) return wait(`${fm(o.k)} has the right atoms. Now write its symbols in the usual order.`,[o.id]); return base(q).grade(q,r); },
  build(q){ const B=base(q).build(Object.assign({},q,{lv:2})), side=d=>mine(B,d).map(t=>isChem(q)?(t.c||"")+t.k+phase(q,t.k):(coef(t.c)>1?t.c+" ":"")+(t.k==="nuclide"?[t.a,t.z,t.s]:[PART[t.k].a,zs(PART[t.k]),PART[t.k].s]).join(" ")).join(" + "); return {t:side("L")+" -> "+side("R")}; },
  figure(q,S){ return `<div class="bld-write still"><span class="bld-view">${view(readEq(q,S.t),null,null,null)}</span></div>`; }
};

const REACTION=Object.create(HALF);
const T={half:HALF,reaction:REACTION,nuclear:NUCLEAR,ice:ICE,bohr:BOHR}, WRITTEN=["half","reaction","nuclear"], kind=q=>q.lv===3&&WRITTEN.includes(q.type)?WRITE:T[q.type];
const LEVELS=["Easy","Medium","Hard"];
/* a question at one level */
const atLevel=(q,l)=>{ if(q.lv) return q; const lv=l||q.level||2; return Object.assign({},q,{lv},q.type==="nuclear"&&lv===3?{L:[],R:[],open:"LR"}:q.type==="ice"?{give:lv===1?["I"]:[],heads:lv===3}:q.type==="bohr"?{nucleus:lv<3?"given":"",rings:lv===1}:{}); };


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
.bld-tile{touch-action:none;min-width:0;min-height:58px;padding:4px 3px;display:grid;justify-items:center;align-content:center;gap:1px;line-height:1.15;border:1.5px solid var(--b-line);border-radius:7px;background:#fff;color:var(--b-ink)!important;font-weight:500!important;cursor:grab!important}.bld-tile:hover{border-color:var(--b-teal);background:#e7f6f9}.bld-tile[aria-pressed=true]{border-color:#0e5f72;background:#cdeaf3;box-shadow:inset 0 0 0 1px #0e5f72}.bld-tile b{font-size:20px;font-weight:600;line-height:1.15;text-align:center}.bld-tile svg{display:block}.bld-m,.bld-tile b.bld-m{font:italic 400 20px/1.25 var(--b-math);color:var(--b-ink);white-space:nowrap}
.bld-board{display:flex;flex-direction:column;min-width:0}.bld-stage{flex:1;display:grid;align-items:center;min-height:210px;padding:22px 14px}
.bld-bar{min-height:58px;padding:9px 10px 9px 16px;border-top:1.5px solid var(--b-line);display:flex;align-items:center;justify-content:space-between;gap:12px}.bld-bar.good{background:#e3f6ea;color:#00843c;font-weight:600}.bld-bar.bad{background:#fde8e8;color:#c40000;font-weight:600}.bld-bar.ask{background:#fff4d6;color:#8a4b00;font-weight:600}
.bld-tools{display:flex;gap:6px;flex:none}.bld-ib{width:38px;height:38px;display:grid;place-items:center;border:1.5px solid var(--b-line);border-radius:8px;background:#fff;color:var(--b-deep)!important;padding:0}.bld-ib:hover{border-color:var(--b-teal);background:#e7f6f9}.bld-ib[aria-pressed=true]{border-color:#0e5f72;background:#cdeaf3;box-shadow:inset 0 0 0 1px #0e5f72}.drawing .bld-stage{cursor:crosshair}.drawing .bld-atom,.drawing .bld-stage{touch-action:none}.bld-board{position:relative}.bld-ib:disabled{opacity:.35;cursor:default}.bld-ib svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.bld-eq{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:18px 14px;color:var(--b-ink);font-size:24px;font-weight:600}.bld-side{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:18px 12px;min-height:76px;padding:6px 8px;border-radius:10px}.bld-side.hot{background:#e6f5f9}.bld-unit{display:inline-flex;align-items:center;gap:12px}.bld-op{font:400 26px/1 var(--b-math);font-style:normal}
.bld-box{width:64px;height:60px;padding:0;border:2px dashed #7d8a92;border-radius:10px;background:#fff}.bld-box.gone{display:none}.bld-eq.still{gap:4px 14px}.still .bld-side{min-height:44px}.bld-side.hot .bld-box{background:#e6f5f9}
.bld-term{position:relative;display:inline-flex;align-items:center;gap:7px;min-height:60px;padding:6px 14px 6px 8px;border:1.5px solid var(--b-line);border-radius:8px;background:#fff;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}.bld-term:is(:hover,:focus-within){border-color:var(--b-teal)}.bld-term.no{border-color:#c40000;background:#fde8e8}.bld-term.away{opacity:.3}
.bld input{margin:0;border:2px solid #7d8a92;border-radius:8px;background:#fff;color:var(--b-ink);text-align:center;font:italic 400 20px/1.2 var(--b-math);padding:0 2px;box-shadow:none;min-width:0}.bld input:focus{outline:3px solid #a9dfea;outline-offset:0;border-color:var(--b-deep)}
.bld-term .c{width:40px;height:40px}.bld-nz{display:inline-flex;align-items:center;gap:5px}.bld-nz>span{display:grid;gap:4px}.bld-term .n{width:54px;height:32px;font-size:18px}.bld-term .s{width:54px;height:48px;font:600 24px/1 "Inter",Arial,sans-serif}
.bld-x{position:absolute;right:-11px;top:-11px;width:24px;height:24px;padding:0!important;display:grid;place-items:center;border:1.5px solid #7d8a92;border-radius:50%;background:#fff}.bld-x::after{content:"";position:absolute;inset:-8px}.bld-x:hover,.no>.bld-x{border-color:#c40000;color:#c40000!important}.bld-x svg{width:11px;height:11px;fill:none;stroke:currentColor;stroke-width:3.5;stroke-linecap:round}
.bld-sums{display:grid;justify-content:center;margin-top:18px;color:var(--b-ink);overflow-x:auto}
.bld .bld-ice{display:grid;justify-items:center;gap:14px;min-width:0}.bld-ice p{margin:0;font-size:14px;color:#5f6b72;text-align:center}.bld-rx{font-size:20px;font-weight:600;color:var(--b-ink);text-align:center}
.bld .bld-tb{width:auto;margin:0;border-collapse:separate;border-spacing:0;border:1.5px solid var(--b-line);border-radius:10px;overflow:hidden;background:#fff;font-size:16px}.bld .bld-tb :is(th,td){padding:8px;border:0;border-top:1.5px solid var(--b-line);text-align:center;vertical-align:middle;background:#fff;color:var(--b-ink);min-width:0}.bld .bld-tb th{font-weight:700;padding:8px 12px;text-transform:none;letter-spacing:0;font-size:16px;white-space:nowrap}.bld .bld-tb tr:first-child th{border-top:0}.bld .bld-tb tr:first-child th{background:var(--b-teal);color:#fff}
.bld-cell{display:inline-block}.bld-cell input{display:block;width:124px;height:44px}.bld-cell.no input{border-color:#c40000;background:#fde8e8}.bld-cell input.hot{background:#e6f5f9}
.bld .tall :is(th,td){padding:6px 2px!important}.bld .tall th{font-size:14px!important;padding:8px 5px!important}.bld .tall input{width:min(88px,18.5vw);font-size:16.5px;padding:0}.bld .tall :is(td.bld-m,td .bld-m){font-size:16.5px}
.bld-atom{display:grid;place-items:center;touch-action:pan-y}.bld-bohr{display:block;width:min(100%,400px);height:auto;user-select:none;-webkit-user-select:none}.bld-bohr .e{cursor:grab;touch-action:none}.armed .bld-bohr,.armed .bld-bohr .e{cursor:copy}.bld-atom.still .bld-bohr{width:260px}.bld-atom.still .bld-bohr .e{cursor:auto}
.bld-cts{display:grid;gap:5px;margin-top:12px}.bld-ct{display:grid;grid-template-columns:minmax(0,1fr) 32px 44px 32px;gap:4px;align-items:center;font-size:14px;color:var(--b-ink)}.bld-ct button{height:32px;padding:0;border:1.5px solid var(--b-line);border-radius:7px;background:#fff;color:var(--b-deep);font-weight:600;font-size:18px;line-height:1}.bld-ct button:hover{border-color:var(--b-teal);background:#e7f6f9}.bld-ct button:disabled{opacity:.35;cursor:default}.bld-ct input{width:44px;height:32px;font-size:18px}
.bld-ghost{position:fixed;z-index:9999;pointer-events:none;transform:translate(-50%,-50%);padding:6px 12px;border:2px solid #40BAD2;border-radius:8px;background:#fff;color:#1b2328;font:600 22px/1.2 "InterSupSub","Inter",Arial,sans-serif;box-shadow:0 7px 18px rgba(0,0,0,.26)}.bld-ghost.bare{padding:0;border:0;background:none;box-shadow:none}.bld-ghost svg{display:block}.bld-ghost sub,.bld-ghost sup{font-size:.72em;line-height:0}
.bld-model{border:1.5px solid var(--b-line);border-radius:12px;padding:12px 16px;display:grid;grid-template-columns:minmax(0,1fr);gap:10px;background:#fff}.bld-model>b{color:var(--b-ink)}
.bld-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px 16px}.bld-lv{display:inline-flex;gap:2px;padding:2px;border:1.5px solid var(--b-line);border-radius:10px;background:#fff}.bld-lv button{height:32px;padding:0 14px;border:2px solid transparent;border-radius:7px;background:transparent;color:var(--b-ink);font-weight:600}.bld-lv button:hover{background:#e7f6f9}.bld-lv button[aria-pressed=true]{background:#cdeaf3;border-color:#0e5f72}
.bld-plus{flex:none;display:block}
/* Medium: once something is on a side, the next box waits until the student points at that side, holds a tile, or taps the side */
.bld-unit.more{opacity:0;transition:opacity .15s}.bld-side:is(:hover,.hot,.open)>.more,.bld-unit.more:focus-within,.armed .bld-unit.more{opacity:1}.bld-term>.bld-x{opacity:0}.bld-term:is(:hover,:focus-within,.no)>.bld-x{opacity:1}@media (hover:none){.bld-term>.bld-x{opacity:1}}
.bld-box:hover{border-color:var(--b-deep);background:#e7f6f9}.bld-box{cursor:pointer}
.bld .bld-sums table{width:auto;margin:0;border-collapse:collapse;font-size:16px;background:none}.bld .bld-sums :is(th,td){padding:4px 14px;border:0;border-top:1.5px solid var(--b-line);background:none;color:var(--b-ink);text-align:center;font-weight:600;font-size:16px;text-transform:none;letter-spacing:0;white-space:nowrap}.bld .bld-sums tr:first-child th{border-top:0;color:#5f6b72}.bld .bld-sums th:first-child{text-align:left}
.bld-ring{position:fixed;z-index:9998;width:0;height:0}.bld-ring::before{content:"";position:absolute;left:calc(-1*var(--r));top:calc(-1*var(--r));width:calc(2*var(--r));height:calc(2*var(--r));border-radius:50%;background:rgba(245,250,251,.97);border:1.5px solid var(--b-line);box-shadow:0 8px 28px rgba(14,95,114,.24)}
.bld .bld-ring button{position:absolute;transform:translate(-50%,-50%);width:var(--d);height:var(--d);padding:0;border-radius:50%;display:grid;place-items:center;border:1.5px solid var(--b-line);background:#fff;color:var(--b-ink)}.bld .bld-ring button:hover{border-color:var(--b-teal);background:#e7f6f9}.bld .bld-ring .mid{left:0;top:0;width:38px;height:38px;color:var(--b-deep)}.bld-ring b{font-size:15px;font-weight:600;letter-spacing:-.02em;line-height:1.15;text-align:center}.bld-ring b.bld-m{font-size:18px}.bld-ring svg{max-width:38px;max-height:30px}.bld-ring .mid svg,.bld-ring b>svg,.bld-keys svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.bld-ring .nz{font-size:16px}
.bld-write{display:grid;gap:16px;width:100%;min-width:0;cursor:text}.bld-ink{position:relative;display:block;min-width:0;color:var(--b-ink)}.bld-ink.chem,.bld-ink.nuc{min-height:88px;padding:18px 12px 14px;border-bottom:2px solid #7d8a92;font-size:30px;line-height:1.7;font-weight:600}.bld-ink.on.chem,.bld-ink.on.nuc{border-color:var(--b-deep)}
.bld .bld-ink input{position:absolute;inset:0;width:100%;height:100%;opacity:0;font-size:16px;cursor:text;border:0;padding:0}.bld-view{display:block;white-space:pre-wrap;overflow-wrap:break-word;min-height:1.2em}.bld-view i{font-style:normal}.bld-view .sel{background:#b9e2ed}.bld-hint{position:absolute;left:12px;top:18px;color:#5f6b72;font-weight:400;font-size:20px;line-height:51px;pointer-events:none}.bld-ink:is(.full,.on)>.bld-hint{display:none}
.bld-cur{display:inline-block;width:2px;height:1.1em;margin:0 -1px;vertical-align:-.2em;background:var(--b-deep,#1f8fa8);animation:bld-blink 1.1s steps(1) infinite}@keyframes bld-blink{55%{opacity:0}}
.bld-iop{font:400 1.05em/1 var(--b-math);padding:0 .12em}.bld-iterm{display:inline-block;white-space:pre;border-radius:7px;line-height:1.25}.bld-iterm.no{background:#fde8e8;box-shadow:0 0 0 3px #fde8e8,0 2px 0 4px #c40000}.bld-view sub,.bld-view sup{font-size:.68em;line-height:0}
.bld-inz{display:inline-flex;align-items:center;gap:.06em;vertical-align:middle;line-height:1.1}.bld-inz>span:first-child{display:grid;justify-items:end;font-size:.6em;line-height:1.2;min-width:.5em}.bld-write.still{font-size:24px;font-weight:600;color:var(--b-ink);text-align:center;cursor:auto}
.bld-keys{display:flex;flex-wrap:wrap;gap:6px}.bld-keys button{min-width:44px;height:38px;padding:0 8px;display:grid;place-items:center;border:1.5px solid var(--b-line);border-radius:8px;background:#fff;color:var(--b-ink)}.bld-keys button:hover{border-color:var(--b-teal);background:#e7f6f9}.bld-keys b{font-size:18px;font-weight:600;display:grid}.bld-keys b sup{line-height:1;font-size:.7em}.bld-keys b:has(sup){display:block}
.bld-ink.head{width:124px;height:44px;display:grid;place-items:center;font-size:20px;font-weight:600;border:2px solid #7d8a92;border-radius:8px;background:#fff}.bld-ink.head .bld-view::before{content:"["}.bld-ink.head .bld-view::after{content:"]"}.bld-ink.head:not(.full,.on) .bld-view{visibility:hidden}.bld-ink.head.on{border-color:var(--b-deep);outline:3px solid #a9dfea}.bld-cell.no .bld-ink{border-color:#c40000;background:#fde8e8}.bld .tall .bld-ink.head{width:min(88px,18.5vw);font-size:16px}.bld .bld-tb .bld-ink.head .bld-view{white-space:nowrap}
@media (max-width:1000px){.bld-sums .w{display:none}}
@media (max-width:820px){.bld{gap:10px}.bld-main{grid-template-columns:minmax(0,1fr)}.bld-tray{display:contents}.bld-tray[hidden]{display:none!important}.bld-tiles,.bld-more:not(:empty){padding:8px;background:#f5fafb}.bld-tiles{border-bottom:1.5px solid var(--b-line)}.bld-more:not(:empty){order:2;border-top:1.5px solid var(--b-line)}.bld-tiles{grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:5px}.bld-cts{grid-template-columns:repeat(auto-fit,minmax(240px,1fr));margin-top:0}.bld-stage{min-height:150px}.bld-q{align-items:flex-start}.bld-q p{font-size:18px}}
@media (max-width:600px){.bld-bar{flex-direction:column;align-items:stretch;gap:8px;padding-left:12px}.bld-tools{justify-content:flex-end}.bld-ct button{height:38px}.bld-ct input{height:38px}.bld-ct{grid-template-columns:minmax(0,1fr) 44px 48px 44px}.bld-ct input{width:48px}.bld-stage{padding:18px 6px}.bld .bld-sums :is(th,td){padding:4px 7px;font-size:14px}.bld-sums .w{display:none}.bld-ink:is(.chem,.nuc){font-size:26px;padding-left:6px;padding-right:6px}.bld-eq{font-size:22px;gap:12px 8px}.lab-b:has(.bld){padding-left:6px;padding-right:6px}}
@media (max-width:360px){.bld .tall th{padding:8px 3px!important;font-size:13px!important}.bld .tall :is(th,td){padding-left:1px!important;padding-right:1px!important}.bld .tall input{width:16vw}.bld .tall .bld-ink.head{width:20vw}.bld .tall .bld-ink.head input{width:100%}.bld-q{flex-wrap:wrap;gap:10px}}`;
function styles(){ if(document.getElementById("bld-css")) return; const s=document.createElement("style"); s.id="bld-css"; s.textContent=CSS; document.head.appendChild(s); }
const IC={pen:'<path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M13.500 6.500l4 4"/>',undo:'<path d="M8 5 4 9l4 4"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',redo:'<path d="m16 5 4 4-4 4"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',bin:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>'};
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`, ib=(k,l)=>`<button type="button" data-tok class="bld-ib" data-act="${k}" aria-label="${l}" title="${l}">${icon(k)}</button>`;
let UID=0;

/* ---------- the board ---------- */
function pad(host,o={}){ styles(); host.classList.add("bld");
  host.innerHTML=`<div class="bld-main"><div class="bld-tray"><div class="bld-tiles"></div><div class="bld-more"></div></div><div class="bld-board"><div class="bld-stage"></div><div class="bld-ring" role="menu" aria-label="Quick menu" hidden></div><div class="bld-bar"><div class="bld-foot" role="status" aria-live="polite"></div><div class="bld-tools">${ib("pen","Draw by hand")}${ib("undo","Undo")}${ib("redo","Redo")}${ib("bin","Start over")}</div></div></div></div>`;
  const $=s=>host.querySelector(s), stage=$(".bld-stage"), board=$(".bld-board"), bar=$(".bld-bar"), foot=$(".bld-foot"), ring=$(".bld-ring"), uid="bld"+(++UID);
  let open=null, last=0, q=atLevel(o.q,o.level), touch=false, spot=null, S, past=[], next=[], armed=null, bad=null, done=false, note=null, typing=null, sel=null, hot=null, drag=null, w=700;
  const own=s=>kind(q).valid(s)?clone(s):kind(q).start(q); S=own(o.state);
  const fire=()=>o.onChange&&o.onChange(clone(S)), clear=()=>{ note=null; bad=null; done=false; };
  const U=()=>({uid,open,w,bad,done,sel,hot});
  let pen=!matchMedia("(hover:none)").matches, ink=null; const penOn=()=>pen&&q.type==="bohr"&&!!AS.SKETCH;
  const buttons=()=>{ const p=$("[data-act=pen]"); p.hidden=q.type!=="bohr"||!AS.SKETCH; p.setAttribute("aria-pressed",String(pen&&!armed)); board.classList.toggle("drawing",penOn()&&!armed); $("[data-act=undo]").disabled=!past.length&&!(ink&&ink.strokes().length); $("[data-act=redo]").disabled=!next.length; $("[data-act=bin]").disabled=same(S,kind(q).start(q))&&!(ink&&ink.strokes().length); };
  const footer=()=>{ bar.className="bld-bar"+(note?" "+note.c:""); const t=note?note.t:armed?({bohr:(armed==="electron"?"Click an energy level.":"Click the board to add it.")+(penOn()?" To draw again, press the pencil.":""),ice:"Click a box."}[q.type]||"Click a dashed box to add it."):sel?"Press Delete to remove this electron, or drag it to another energy level.":kind(q).foot(q,S,penOn()); if(foot.innerHTML!==t) foot.innerHTML=t; };
  function render(){ const a=document.activeElement, id=a&&host.contains(a)&&(a.id||a.dataset.add&&`[data-add="${a.dataset.add}"]`), at=a&&a.id&&a.selectionStart, to=a&&a.id&&a.selectionEnd; stage.innerHTML=kind(q).board(q,S,U()); const more=kind(q).extra; $(".bld-more").innerHTML=more?more.call(kind(q),q,S,U()):""; paint(); board.classList.toggle("armed",!!armed); host.querySelectorAll(".bld-tile").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.k===armed))); footer(); buttons();
    if(id&&!document.contains(a)){ const b=id[0]==="["?host.querySelector(id):document.getElementById(id); if(b){ b.focus({preventScroll:true}); if(at!=null&&b.setSelectionRange) b.setSelectionRange(at,to); } } }
  function tray(){ const L=kind(q).tiles(q); $(".bld-main").classList.toggle("solo",!L.length); $(".bld-tray").hidden=!L.length; $(".bld-tiles").innerHTML=L.map(t=>`<button type="button" data-tok class="bld-tile" data-k="${esc(t.k)}" aria-label="${t.name}" aria-pressed="false">${t.icon}${t.label?`<span>${t.label}</span>`:""}</button>`).join(""); fitCards(); }
  function edit(f){ const b=clone(S), t=f(); typing=null; if(!same(b,S)){ past.push(b); if(past.length>120) past.shift(); next=[]; clear(); } if(t) note=t.t?t:{c:"ask",t}; render(); if(!same(b,S)) fire(); }
  function back(a,b){ if(ink&&ink.strokes().length){ ink.clear(); clear(); render(); return; } if(!a.length) return; b.push(clone(S)); S=a.pop(); typing=null; sel=null; clear(); render(); fire(); }
  const place=(k,z,at)=>{ const n=S.n; if(q.type!=="bohr") armed=null; edit(()=>kind(q).drop(q,S,k,z,at)); if(k==="nuclide"&&S.n>n){ const b=document.getElementById(`${uid}-${n}-a`); if(b) b.focus({preventScroll:true}); } };

  /* ---------- typed lines: the formatted view follows the input ---------- */
  function paint(){ host.querySelectorAll(".bld-ink").forEach(el=>{ const i=el.querySelector("input"), on=document.activeElement===i, a=i.selectionStart, b=i.selectionEnd, m=el.dataset.ink, r=m==="nuc"?readNuc(i.value):readChem(i.value); el.querySelector(".bld-view").innerHTML=view(r,on&&a===b?a:null,on&&a!==b?[a,b]:null,m==="head"?null:bad); el.classList.toggle("on",on); el.classList.toggle("full",!!i.value); if(m==="head"){ const v=el.querySelector(".bld-view"); el.style.fontSize=""; for(let f=parseFloat(getComputedStyle(el).fontSize);f>11&&v.scrollWidth>el.clientWidth-2;f--) el.style.fontSize=f-1+"px"; } }); }
  /* nothing goes past the edge of its card. Words that are too wide get smaller, down to 13 px */
  const fitCards=()=>host.querySelectorAll(".bld-tile,.bld-ring button").forEach(b=>{ const t=b.querySelector("b,span"); if(!t||!b.clientWidth) return; const T=b.querySelectorAll("b,span:not(b span)"), room=()=>[...T].every(x=>x.scrollWidth<=b.clientWidth-(b.matches(".bld-ring *")?6:8)&&x.getBoundingClientRect().width<=b.clientWidth-(b.matches(".bld-ring *")?6:8)); T.forEach(x=>x.style.fontSize=""); for(let n=0;n<10&&!room();n++) T.forEach(x=>{ const f=parseFloat(getComputedStyle(x).fontSize); if(f>13) x.style.fontSize=Math.max(13,f-1)+"px"; }); });
  const inkOf=e=>e.target.closest&&e.target.closest(".bld-ink");
  /* the character that is closest to a point */
  const charAt=(el,x,y)=>{ let b=null; el.querySelectorAll(".bld-view i").forEach(c=>{ const r=c.getBoundingClientRect(); if(!r.width) return; const dy=Math.max(r.top-y,0,y-r.bottom), dx=x-(r.left+r.width/2), d=Math.abs(dx)+dy*4; if(!b||d<b.d) b={d,i:+c.dataset.i+(dx>0?+(c.dataset.n||1):0)}; }); return b?b.i:0; };
  let pull=null; const pick=(i,a,b)=>{ i.setSelectionRange(Math.min(a,b),Math.max(a,b)); paint(); };
  host.addEventListener("pointerdown",e=>{ const el=inkOf(e); if(!el||e.button||e.pointerType==="touch") return; e.preventDefault(); const i=el.querySelector("input"); i.focus({preventScroll:true}); const a=charAt(el,e.clientX,e.clientY); pull={i,el,a:e.shiftKey?i.selectionStart:a,id:e.pointerId}; pick(i,pull.a,a); });
  host.addEventListener("mousedown",e=>{ if(inkOf(e)&&!touch) e.preventDefault(); });
  host.addEventListener("pointermove",e=>{ if(pull&&pull.id===e.pointerId){ if(!(e.buttons&1)||!pull.i.isConnected) pull=null; else pick(pull.i,pull.a,charAt(pull.el,e.clientX,e.clientY)); } });
  window.addEventListener("pointerup",function f(){ if(!host.isConnected) window.removeEventListener("pointerup",f); pull=null; });
  host.addEventListener("click",e=>{ const el=inkOf(e); if(el&&touch){ const i=el.querySelector("input"), a=charAt(el,e.clientX,e.clientY); pick(i,a,a); } });
  host.addEventListener("dblclick",e=>{ const el=inkOf(e); if(el){ const i=el.querySelector("input"); pick(i,0,i.value.length); } });
  document.addEventListener("selectionchange",function f(){ if(!host.isConnected){ document.removeEventListener("selectionchange",f); return; } const a=document.activeElement; if(a&&host.contains(a)&&a.closest(".bld-ink")) paint(); });
  ["focusin","focusout","keyup"].forEach(k=>host.addEventListener(k,e=>{ if(inkOf(e)) setTimeout(paint,0); }));
  /* a button, or the quick menu, types for the student */
  function insert(t){ const i=stage.querySelector(".bld-ink input"); if(!i) return; const a=i.selectionStart, b=i.selectionEnd, v=i.value; if(/^ /.test(t)&&/(^|\s)$/.test(v.slice(0,a))) t=t.slice(1); if(t==="-"&&/[\d]$/.test(v.slice(0,a))&&/^[+-]?\d+$/.test(v.slice(0,a).split(/\s/).pop())) t=" -"; if(v.length+t.length>160) return; i.focus({preventScroll:true}); typing=null; i.setRangeText(t,a,b,"end"); i.dispatchEvent(new Event("input",{bubbles:true})); }
  host.addEventListener("pointerdown",e=>{ if(e.target.closest(".bld-keys button")) e.preventDefault(); });

  /* ---------- quick menu: right-click, press and hold, or click a dashed box. The middle button closes the menu or removes something ---------- */
  function openRing(x,y,at){ const L=kind(q).ring(q,S,at); closeRing(); if(!L.length&&at.id==null&&!at.e) return false; armed=null; sel=null; if(!L.length){ remove(at); return true; } const big=q.phase&&kind(q)!==WRITE?66:50, R=Math.max(66,L.length*(big+7)/(2*Math.PI)+4), thing=at.id!=null||at.e, B=R+big/2+9; spot=at; render();
    ring.innerHTML=L.map((t,i)=>{ const a=2*Math.PI*i/L.length-Math.PI/2; return `<button type="button" data-tok role="menuitem" data-pick="${esc(t.k)}" style="left:${(R*Math.cos(a)).toFixed(1)}px;top:${(R*Math.sin(a)).toFixed(1)}px" aria-label="${t.name}" title="${t.name}">${t.icon}</button>`; }).join("")+`<button type="button" data-tok role="menuitem" class="mid" data-pick="" aria-label="${thing?"Remove":"Close"}" title="${thing?"Remove":"Close"}">${icon(thing?"bin":"x")}</button>`;
    ring.style.setProperty("--r",B+"px"); ring.style.setProperty("--d",big+"px"); ring.hidden=false; fitCards(); const c=(v,m)=>m<2*B+8?m/2:clamp(v,B+4,m-B-4); ring.style.left=c(x,document.documentElement.clientWidth)+"px"; ring.style.top=c(y,innerHeight)+"px"; /* a parent with a transform moves fixed things */ const b=ring.getBoundingClientRect(), dx=c(x,document.documentElement.clientWidth)-b.left, dy=c(y,innerHeight)-b.top; if(Math.abs(dx)+Math.abs(dy)>1){ ring.style.left=parseFloat(ring.style.left)+dx+"px"; ring.style.top=parseFloat(ring.style.top)+dy+"px"; } return true; }
  function closeRing(){ if(!ring.hidden){ ring.hidden=true; ring.innerHTML=""; } }
  const remove=at=>edit(()=>{ if(at.id!=null) kind(q).move(q,S,at.id,null); else if(at.e&&S.e[at.e[0]]) S.e[at.e[0]]--; });
  function choose(k){ const at=spot; closeRing(); if(!k){ if(at.id!=null||at.e) remove(at); return; } if(kind(q)===WRITE) insert(k); else { const box=q.type==="ice"&&stage.querySelector(`input[data-f="${at.zone}"]`); place(k,at.zone,at.at); if(box){ const b=stage.querySelector(`input[data-f="${at.zone}"]`); if(b) b.focus({preventScroll:true}); } } }
  /* letting go after press and hold does not press what is under the finger */
  let fresh=false; ring.addEventListener("pointerdown",()=>fresh=true);
  ring.addEventListener("click",e=>{ const b=e.target.closest("[data-pick]"); if(!b||e.detail&&!fresh) return; fresh=false; e.stopPropagation(); choose(b.dataset.pick); });
  ring.addEventListener("contextmenu",e=>e.preventDefault());
  /* a touch screen has no pointer to rest on a side, so a tap on the side shows its next box */
  stage.addEventListener("click",e=>{ const d=e.target.closest(".bld-side[data-zone]"); open=d?d.dataset.zone:null; stage.querySelectorAll(".bld-side").forEach(x=>x.classList.toggle("open",x===d)); });
  const spotAt=(el,x,y)=>{ const term=el.closest(".bld-term"), e=q.type==="bohr"&&el.closest(".bld-stage .e"), z=under(x,y); return {zone:z,at:z?levelAt(x,y):null,id:term?+term.dataset.id:null,e:e?[+e.dataset.shell,+e.dataset.idx]:null}; };
  function menu(el,x,y){ if(!stage.contains(el)) return false; const at=spotAt(el,x,y); return !!(at.zone||kind(q)===WRITE)&&openRing(x,y,at); }
  stage.addEventListener("contextmenu",e=>{ if(drag&&drag.g) return e.preventDefault(); if(!ring.hidden&&touch) return e.preventDefault(); let x=e.clientX, y=e.clientY; if(!x&&!y){ const r=e.target.getBoundingClientRect(); x=r.left+r.width/2; y=r.top+r.height/2; } if(menu(e.target,x,y)) e.preventDefault(); });
  const away=e=>{ if(!host.isConnected){ document.removeEventListener("pointerdown",away,true); window.removeEventListener("scroll",away,true); return; } if(!ring.hidden&&!ring.contains(e.target)&&!(e.type==="scroll"&&e.target!==document)) closeRing(); };
  document.addEventListener("pointerdown",away,true); window.addEventListener("scroll",away,true);
  let hold=null; const unhold=()=>{ clearTimeout(hold); hold=null; };
  stage.addEventListener("pointerdown",e=>{ touch=e.pointerType==="touch"; if(!touch) return; unhold(); const {clientX:x,clientY:y,target}=e; hold=setTimeout(()=>{ hold=null; if(drag&&drag.g||!target.isConnected) return; if(drag) end(); menu(target,x,y); },500); stage.dataset.hx=x; stage.dataset.hy=y; });
  window.addEventListener("pointermove",e=>{ if(hold&&Math.hypot(e.clientX-stage.dataset.hx,e.clientY-stage.dataset.hy)>8) unhold(); }); ["pointerup","pointercancel"].forEach(k=>window.addEventListener(k,unhold));

  /* typing: one undo step for each visit to a box, and the board is not drawn again while the student types */
  host.addEventListener("input",e=>{ const f=e.target.dataset.f; if(!f) return; const now=Date.now(); if(typing!==f||kind(q)===WRITE&&now-last>1200){ past.push(clone(S)); if(past.length>120) past.shift(); next=[]; typing=f; } last=now; kind(q).input(q,S,f,e.target.value,stage); const had=note||bad; clear(); if(had) host.querySelectorAll(".bld-stage .no").forEach(n=>n.classList.remove("no")); if(q.type==="bohr") stage.innerHTML=kind(q).board(q,S,U()); if(f==="l"&&q.type==="bohr"){ const none=!e.target.value.trim(); render(); if(none&&document.activeElement.select) document.activeElement.select(); } if(e.target.closest(".bld-ink")) paint(); footer(); buttons(); fire(); });
  host.addEventListener("focusout",e=>{ const f=e.target.dataset&&e.target.dataset.f; if(!f||!e.target.isConnected) return; const b=clone(S); kind(q).tidy(q,S,f); if(!same(b,S)) fire(); if(typing===f){ typing=null; if(past.length&&same(past[past.length-1],S)) past.pop(); buttons(); } if(kind(q)===WRITE) return; const nu=q.type==="bohr"?null:f.includes(".")?(S.T.find(t=>t.id===parseInt(f))||{})[f.split(".")[1]]:S.v[f];
    if(q.type==="bohr") sync(f); else e.target.value=nu||""; });
  host.addEventListener("focusin",e=>{ if(e.target.dataset.f&&q.type==="bohr") e.target.select(); });
  host.addEventListener("keydown",e=>{ const f=e.target.dataset&&e.target.dataset.f; if(e.key==="Enter"&&f){ e.preventDefault(); e.target.blur(); if(o.onEnter) setTimeout(o.onEnter,0); return; }
    /* the space bar goes from the mass number to the atomic number, and then to the symbol */
    if(f&&/\.[az]$/.test(f)&&(e.key===" "||e.key==="ArrowDown"&&/a$/.test(f))){ e.preventDefault(); const b=document.getElementById(`${uid}-${f.replace(".","-").replace(/[az]$/,c=>c==="a"?"z":"s")}`); if(b){ b.focus(); b.select(); } return; }
    if(f&&e.target.closest(".bld-ink.nuc")&&/^Arrow(Up|Down)$/.test(e.key)){ e.preventDefault(); const i=e.target, a=i.selectionStart, r=readNuc(i.value), g=r.G.find(g=>/top|bot/.test(g.k)&&g.s<=a&&g.e>=a); if(!g) return; const o=r.G.find(x=>x.t===g.t&&x.k===(e.key==="ArrowDown"?"bot":"top")); if(o&&o!==g) pick(i,o.e,o.e); else if(!o&&e.key==="ArrowDown"&&a===i.value.length) insert(" "); return; }
    if(e.key==="Escape"&&!ring.hidden){ closeRing(); return; }
    if(f&&kind(q)===WRITE&&(e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key)){ e.preventDefault(); if(/y/i.test(e.key)||e.shiftKey) back(next,past); else back(past,next); return; }
    if(f) return; if(e.key==="Escape"&&(armed||sel)){ armed=null; sel=null; render(); } else if((e.key==="Delete"||e.key==="Backspace")&&sel) cut(); else if((e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key)){ e.preventDefault(); if(/y/i.test(e.key)||e.shiftKey) back(next,past); else back(past,next); } });
  /* the number boxes of a Bohr model. They are only drawn again when a level is added or removed, so a student who goes from box to box keeps the cursor */
  const sync=f=>{ if(host.querySelectorAll(".bld-ct [data-f^=e]").length!==S.e.length){ setTimeout(()=>{ if(host.isConnected&&!drag) render(); },0); return; } host.querySelectorAll(".bld-ct").forEach(r=>{ const i=r.querySelector("input"), k=i.dataset.f, v=k==="l"?S.e.length:k[0]==="e"?S.e[+k.slice(1)]:S[k]; if(i!==document.activeElement||k===f) i.value=v; r.querySelector("button").disabled=!v; }); };
  const cut=()=>{ const i=sel&&sel[0]; sel=null; if(i!=null) edit(()=>{ if(S.e[i]) S.e[i]--; }); };
  host.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b||!host.contains(b)) return; const act=b.dataset.act;
    if(act==="pen"){ pen=!!armed||!pen; ink.clear(); armed=null; clear(); render(); } else if(act==="undo") back(past,next); else if(act==="redo") back(next,past); else if(act==="bin"){ if(ink) ink.clear(); sel=null; armed=null; edit(()=>{ S=kind(q).start(q); }); }
    else if(b.dataset.key!=null) insert(b.dataset.key); else if(b.dataset.del) edit(()=>kind(q).move(q,S,+b.dataset.del,null));
    else if(b.dataset.add){ const [f,n]=b.dataset.add.split(":"); sel=null; edit(()=>kind(q).add(q,S,f,+n)); }
    /* a tile that is pressed with the keyboard. With a pointer, the drag code below does this */
    else if(b.dataset.k&&e.detail===0){ arm(b.dataset.k); }
    else if(b.dataset.zone){ const r=b.getBoundingClientRect(); if(armed&&e.detail===0) place(armed,b.dataset.zone); else if(!armed&&!justPlaced){ openRing(r.left+r.width/2,r.top+r.height/2,{zone:b.dataset.zone}); if(e.detail===0){ const m=ring.querySelector("button"); if(m) m.focus(); } } } justPlaced=false; });
  let justPlaced=false;

  /* ---------- drawing by hand ---------- */
  const inked=r=>edit(()=>{ r.f(S); return r.t||(r.ok?{c:"",t:r.ok}:""); }), P=BOHR.pen, toPage=L=>{ const b=board.getBoundingClientRect(); return L.map(s=>s.map(([x,y])=>[x+b.left+board.clientLeft,y+b.top+board.clientTop])); };
  /* a dot drawn soon after another one can land on an electron that just moved there */
  let lastInk=0;
  if(AS.SKETCH) ink=AS.SKETCH.layer(board,{wait:L=>L.length===1&&AS.SKETCH.shape(L[0]).k==="dot"?60:850,
    on(e){ const on=penOn()&&!armed&&!drag&&ring.hidden&&stage.contains(e.target)&&!e.target.closest(Date.now()-lastInk<800?"button,input":".e,button,input"); if(on) sel=null; return on; },
    stroke(s){ const all=ink.strokes(), O=all.filter(x=>x!==s), T=toPage(O), r=P.now(q,S,stage,toPage([s])[0],T); lastInk=Date.now(); if(!r){ $("[data-act=undo]").disabled=$("[data-act=bin]").disabled=false; return false; } if(r.gone) ink.drop(O.filter((_,i)=>r.gone.includes(T[i]))); inked(r); return true; },
    done(L){ const T=toPage(L), r=P.later(q,S,stage,T); inked(r); lastInk=Date.now(); if(r.keep.length) $("[data-act=undo]").disabled=$("[data-act=bin]").disabled=false; return L.filter((_,i)=>r.keep.includes(T[i])); }});
  const arm=k=>{ armed=armed===k?null:k; sel=null; note=null; render(); };

  /* ---------- dragging: tiles, terms and electrons ---------- */
  const under=(x,y)=>{ const el=document.elementFromPoint(x,y); if(!el||!host.contains(el)) return null; const z=el.closest("[data-zone]"); if(q.type==="bohr") return board.contains(el)&&!bar.contains(el)?"atom":null; if(z) return z.dataset.zone; if(q.type!=="ice"&&stage.contains(el)){ /* an equation is one row: a drop above or below it counts for the closest side */ const L=[...stage.querySelectorAll(".bld-side[data-zone]")].map(s=>{ const r=s.getBoundingClientRect(); return [Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom)),s.dataset.zone]; }).sort((a,b)=>a[0]-b[0]); return L[0]&&L[0][1]; } return null; };
  const levelAt=(x,y)=>q.type==="bohr"?BOHR.place(S,stage,x,y):null;
  const light=(z,x,y)=>{ if(q.type==="bohr"){ const k=drag.k||"electron", h=!z||k==="level"?null:k==="electron"?(l=>l>=0?l:null)(levelAt(x,y)):-1; if(h!==hot){ hot=h; const e=stage.firstElementChild; e.innerHTML=BOHR.svg(S,U()); } return; } host.querySelectorAll(".hot").forEach(n=>n.classList.remove("hot")); if(z) (stage.querySelector(q.type==="ice"?`input[data-zone="${z}"]`:`.bld-side[data-zone="${z}"]`)||stage).classList.add("hot"); };
  host.addEventListener("pointerdown",e=>{ if(e.button||drag) return; const tile=e.target.closest(".bld-tile"), term=!e.target.closest("input,button")&&e.target.closest(".bld-term"), ele=q.type==="bohr"&&!armed&&!(ink&&ink.drawing())&&e.target.closest(".bld-stage .e");
    if(tile||term||ele){ if(term&&armed) return; drag={pid:e.pointerId,x:e.clientX,y:e.clientY,k:tile&&tile.dataset.k,id:term&&+term.dataset.id,e:ele?[+ele.dataset.shell,+ele.dataset.idx]:null,src:tile||term||null}; if(!tile) e.preventDefault(); window.addEventListener("pointermove",mv); window.addEventListener("pointerup",up); window.addEventListener("pointercancel",stop); return; }
    if(!armed){ if(sel&&stage.contains(e.target)){ sel=null; render(); } return; }
    if(e.target.closest(".bld-x")) return; const z=under(e.clientX,e.clientY); if(z&&board.contains(e.target)){ e.preventDefault(); justPlaced=!!e.target.closest(".bld-box"); const l=levelAt(e.clientX,e.clientY); place(armed,z,l); if(justPlaced) setTimeout(()=>justPlaced=false,400); } });
  function ghost(){ const g=document.createElement("div"), t=drag.k&&kind(q).tiles(q).find(t=>t.k===drag.k); g.className="bld-ghost"; if(drag.e||t&&/<svg/.test(t.icon)){ g.classList.add("bare"); g.innerHTML=t?t.icon:partIcon("electron"); } else g.innerHTML=t?t.icon:(m=>m.k==="nuclide"?m.s||q.lv===1?esc(m.s):kind(q).tiles(q).find(t=>t.k==="nuclide").icon:termHTML(q,m.k))(S.T.find(t=>t.id===drag.id)); document.body.appendChild(g); return g; }
  function mv(e){ if(!drag||e.pointerId!==drag.pid) return; if(!drag.g){ if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6) return; if(document.activeElement&&host.contains(document.activeElement)&&document.activeElement.dataset.f) document.activeElement.blur(); drag.g=ghost(); armed=null; sel=null; host.querySelectorAll(".bld-tile").forEach(b=>b.setAttribute("aria-pressed","false")); if(drag.id) drag.src.classList.add("away"); } drag.g.style.left=e.clientX+"px"; drag.g.style.top=e.clientY+"px"; light(under(e.clientX,e.clientY),e.clientX,e.clientY); }
  function end(){ window.removeEventListener("pointermove",mv); window.removeEventListener("pointerup",up); window.removeEventListener("pointercancel",stop); const d=drag; drag=null; hot=null; if(d&&d.g) d.g.remove(); host.querySelectorAll(".hot").forEach(n=>n.classList.remove("hot")); return d; }
  function stop(e){ if(drag&&e.pointerId===drag.pid){ end(); render(); } }
  function up(e){ if(!drag||e.pointerId!==drag.pid) return; const z=drag.g&&under(e.clientX,e.clientY), l=drag.g&&z?levelAt(e.clientX,e.clientY):null, d=end();
    if(!d.g){ if(d.k) arm(d.k); else if(d.e){ sel=same(sel,d.e)?null:d.e; note=null; render(); stage.tabIndex=-1; stage.focus({preventScroll:true}); } return; }
    if(d.k){ if(z) place(d.k,z,l); else render(); } else if(d.id) edit(()=>kind(q).move(q,S,d.id,z)); else edit(()=>{ if(!z) S.e[d.e[0]]--; else if(l>=0&&l!==d.e[0]&&S.e[l]<32){ S.e[d.e[0]]--; S.e[l]++; } }); }

  const fit=()=>{ const n=stage.clientWidth||700, tall=n<680!==w<680; w=n; fitCards(); if(tall&&q.type==="ice"&&!drag) render(); }; const ro=new ResizeObserver(fit); ro.observe(stage);
  tray(); w=stage.clientWidth||700; render(); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fitCards);
  return {get(){ if(ink) ink.finish(); return clone(S); },question:()=>q,set(s,nq,l){ if(drag) end(); closeRing(); if(nq) q=atLevel(nq,l); if(ink) ink.clear(); S=own(s); past=[]; next=[]; armed=null; sel=null; typing=null; clear(); tray(); w=stage.clientWidth||700; render(); },
    say(c,t,b,ok){ armed=null; sel=null; note={c,t}; bad=b&&b.length?b:null; done=!!ok; render(); }}; }

/* ---------- questions with checking ---------- */
function quiz(host,Qs,o={}){ styles(); const pick=o.levels!==false&&(Qs.length>1||!!o.levels), key=o.key||"answer-builders", PARTS=["d","ok","t","w"], load=()=>{ let m={}; try{ m=JSON.parse(localStorage.getItem(key))||{}; }catch(e){} PARTS.forEach(k=>m[k]=m[k]||{}); return m; }; let mem=load(), full=false, cur=0;
  /* another tab may have saved other questions since, so only this question is written over what is stored. When storage is full or turned off, everything stays in this tab */
  const keep=()=>{ if(!full){ const m=load(); PARTS.forEach(k=>{ if(mem[k][id()]!==undefined) m[k][id()]=mem[k][id()]; }); m.at=cur; if(pick) m.lv=lv; mem=m; } try{ localStorage.setItem(key,JSON.stringify(mem)); full=false; }catch(e){ full=true; } };
  host.classList.add("bld"); host.innerHTML=`${Qs.length>1||pick?`<div class="bld-top">`:""}${Qs.length>1?`<nav class="bld-nav" aria-label="Questions">${Qs.map((q,i)=>`<button type="button" data-tok data-i="${i}" aria-label="Question ${i+1}">${i+1}</button>`).join("")}</nav>`:""}${pick?`<div class="bld-lv" role="group" aria-label="Level">${LEVELS.map((n,i)=>`<button type="button" data-tok data-l="${i+1}">${n}</button>`).join("")}</div>`:""}${Qs.length>1||pick?"</div>":""}<div class="bld-q"><div></div><button type="button" data-tok class="bld-check">Check</button></div><div class="bld-pad"></div><div class="bld-model" hidden></div>`;
  const $=s=>host.querySelector(s); cur=Qs[mem.at]?mem.at:0; const Q=()=>Qs[cur]; let lv=pick&&LEVELS[mem.lv-1]?mem.lv:o.level||0; const at=()=>Q()&&(lv||Q().level||2), id=()=>at()+"-"+cur;
  const board=pad($(".bld-pad"),{q:Q(),level:at(),state:mem.d[id()],onChange:s=>{ mem.d[id()]=s; keep(); },onEnter:()=>check()});
  const nav=()=>host.querySelectorAll(".bld-nav button").forEach(b=>{ b.setAttribute("aria-current",String(+b.dataset.i===cur)); b.classList.toggle("done",!!mem.ok[at()+"-"+b.dataset.i]); });
  function model(){ const m=$(".bld-model"), q=Q(); m.hidden=(mem.t[id()]||0)<3; m.innerHTML=m.hidden?"":`<b>One correct answer</b>${figure(build(q,at()),q,at())}`; }
  function show(){ const q=Q(); $(".bld-q>div").innerHTML=o.bare?"":`<p>${rich(q.ask)}</p>${q.src?`<small>${q.src}</small>`:""}`; nav(); model(); host.querySelectorAll(".bld-lv button").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.l===at()))); }
  /* board.get() first finishes a drawing that is still waiting */
  const go=i=>{ board.get(); if(!full) mem=load(); cur=i; keep(); board.set(mem.d[id()],Q(),at()); show(); };
  const toLevel=l=>{ board.get(); if(!full) mem=load(); lv=l; keep(); board.set(mem.d[id()],Q(),at()); show(); };
  if($(".bld-nav")) $(".bld-nav").addEventListener("click",e=>{ const b=e.target.closest("[data-i]"); if(b) go(+b.dataset.i); });
  if(pick) $(".bld-lv").addEventListener("click",e=>{ const b=e.target.closest("[data-l]"); if(b&&+b.dataset.l!==at()) toLevel(+b.dataset.l); });
  /* the same wrong answer again is not a new try */
  function check(){ const S=board.get(), q=Q(), r=grade(q,S,at()); let t=r.msg; if(r.ok) mem.ok[id()]=1; else if(!r.wait){ const now=JSON.stringify(plain(S)); if(mem.w[id()]!==now){ mem.w[id()]=now; mem.t[id()]=(mem.t[id()]||0)+1; } if(mem.t[id()]>1&&r.look) t+=" "+r.look; } keep();
    board.say(r.ok?"good":r.wait?"ask":"bad",`<span>${r.ok?"Correct.":r.almost?"Almost.":r.wait?"Not yet.":"Not quite."} ${rich(t)}</span>`,r.bad,r.ok); nav(); model(); if(o.onCheck) o.onCheck(r,mem.t[id()]||0); }
  $(".bld-check").addEventListener("click",()=>check());
  /* work done in another tab shows up here */
  window.addEventListener("storage",function f(e){ if(!host.isConnected){ window.removeEventListener("storage",f); return; } if(e.key!==key&&e.key!==null) return; const was=JSON.stringify(mem.d[id()]||0); mem=load(); if(JSON.stringify(mem.d[id()]||0)!==was) board.set(mem.d[id()],Q(),at()); show(); });
  show(); return {pad:board,go,level:toLevel,check,grade:()=>grade(Q(),board.get(),at())}; }
/* an answer without the ids and the order of its parts */
const plain=S=>S.t!=null?S.t.replace(/\s+/g," ").trim():S.T?S.T.map(t=>[t.d,t.k,t.k==="nuclide"?[t.a,t.z,t.s]:coef(t.c)||t.c].join()).sort():S.v?Object.keys(S.v).sort().map(k=>k+String(linear(S.v[k])||S.v[k])):S;
const on=f=>(q,...a)=>{ const l=f==="build"?a[0]:a[1], Q=atLevel(q,l); return kind(Q)[f](Q,a[0]); }, grade=on("grade"), build=on("build"), figure=(S,q,l)=>on("figure")(q,S,l), ask=(host,q,o={})=>quiz(host,[q],Object.assign({levels:false,level:q.level||3},o));
AS.BUILD={level:atLevel,read:(t,type)=>readEq({type:type||"half"},t),quiz,ask,pad,grade,build,figure,rich,fm,linear,types:T};
})();
