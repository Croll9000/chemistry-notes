/* Naming and Formula Builder. Students write the name of a compound from its formula, or the formula from its name. Everything is typed.
   Load after site.js, with lewis-builder.css. It looks and works like the Lewis Dot Diagram Builder.

   AS.NAMES.quiz(host, sets, {key})            numbered questions with a menu of sets and both directions. sets: [{name:"Ionic", list:["NaCl", ...]}, ...]
   AS.NAMES.ask(host, question, {key, onCheck})   one question, for a lab or a Learning Check
   AS.NAMES.pad(host, {q, state, onChange, onEnter})   the board alone. Returns {get, set, say, focus}
   AS.NAMES.grade(question, state)             {ok, wait, almost, msg, look}. wait and almost do not use up a try. look is added from the second try on
   AS.NAMES.build(question)                    the correct answer, as a state      AS.NAMES.figure(state, question)   the answer with the work that leads to it
   AS.NAMES.of("Fe2O3")                        what the builder knows about a compound: {kind, f, name, ...}

   A question is {type:"name", f:"Fe2O3"} (the formula is given) or {type:"formula", f:"Fe2O3"} (the name is given). f is always the formula.
   A state is {v:"what the student typed"}.
   When builder-shell.js is loaded first, both types also work in AS.SHELL.quiz and in homework.

   TO ADD ANOTHER KIND, such as acids or organic molecules: AS.NAMES.add({is, of, name, formula, work}).
     is(f)            true when this kind reads f
     of(f)            {kind, f, name, show}. show: the HTML that is given instead of the formula, such as a drawing
     name(C, text)    grades a name, and formula(C, text) grades a formula. Both return the same as grade
     work(C)          the lines of work for the answer card
   Organic names should come from AS.ORG and AS.NAMING (naming.js), which already have the rules. */
(function(){
"use strict";
const AS=window.AS=window.AS||{}; if(AS.NAMES) return;
const clone=x=>JSON.parse(JSON.stringify(x)), cap=s=>s[0].toUpperCase()+s.slice(1), esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]), gcd=(a,b)=>b?gcd(b,a%b):a;
const no=(msg,look,o)=>Object.assign({ok:false,msg,look:look||""},o), almost=msg=>no(msg,"",{almost:true}), wait=msg=>no(msg,"",{wait:true}), yes=msg=>({ok:true,msg:msg||"",look:""});

/* ================= elements and ions ================= */
const EL={H:"hydrogen",He:"helium",Li:"lithium",Be:"beryllium",B:"boron",C:"carbon",N:"nitrogen",O:"oxygen",F:"fluorine",Ne:"neon",Na:"sodium",Mg:"magnesium",Al:"aluminum",Si:"silicon",P:"phosphorus",S:"sulfur",Cl:"chlorine",Ar:"argon",K:"potassium",Ca:"calcium",Sc:"scandium",Ti:"titanium",V:"vanadium",Cr:"chromium",Mn:"manganese",Fe:"iron",Co:"cobalt",Ni:"nickel",Cu:"copper",Zn:"zinc",Ga:"gallium",Ge:"germanium",As:"arsenic",Se:"selenium",Br:"bromine",Kr:"krypton",Rb:"rubidium",Sr:"strontium",Y:"yttrium",Zr:"zirconium",Nb:"niobium",Mo:"molybdenum",Tc:"technetium",Ru:"ruthenium",Rh:"rhodium",Pd:"palladium",Ag:"silver",Cd:"cadmium",In:"indium",Sn:"tin",Sb:"antimony",Te:"tellurium",I:"iodine",Xe:"xenon",Cs:"cesium",Ba:"barium",W:"tungsten",Pt:"platinum",Au:"gold",Hg:"mercury",Tl:"thallium",Pb:"lead",Bi:"bismuth",Po:"polonium",At:"astatine",Rn:"radon",Fr:"francium",Ra:"radium",La:"lanthanum",Ce:"cerium",Pr:"praseodymium",Nd:"neodymium",Sm:"samarium",Eu:"europium",Gd:"gadolinium",Tb:"terbium",Dy:"dysprosium",Ho:"holmium",Er:"erbium",Tm:"thulium",Yb:"ytterbium",Lu:"lutetium",Hf:"hafnium",Ta:"tantalum",Re:"rhenium",Os:"osmium",Ir:"iridium",Pm:"promethium",Ac:"actinium",Th:"thorium",Pa:"protactinium",U:"uranium",Np:"neptunium",Pu:"plutonium",Am:"americium"};
const IDE={N:"nitride",P:"phosphide",O:"oxide",S:"sulfide",Se:"selenide",F:"fluoride",Cl:"chloride",Br:"bromide",I:"iodide",C:"carbide",H:"hydride"};
const FIXED={Li:1,Na:1,K:1,Rb:1,Cs:1,Ag:1,Be:2,Mg:2,Ca:2,Sr:2,Ba:2,Zn:2,Cd:2,Al:3,Ga:3};
/* metals whose names have a Roman numeral. Nickel is in the list because its compounds are named nickel (II) */
const VARY=["Cr","Mn","Fe","Co","Ni","Cu","Sn","Pb","Au","Ti","V","Hg"], GROUP={Li:1,Na:1,K:1,Rb:1,Cs:1,Be:2,Mg:2,Ca:2,Sr:2,Ba:2,Al:13,Ga:13,N:15,P:15,O:16,S:16,Se:16,F:17,Cl:17,Br:17,I:17};
const MONO={F:-1,Cl:-1,Br:-1,I:-1,O:-2,S:-2,Se:-2,N:-3,P:-3};
const POLY={NH4:[1,"ammonium"],OH:[-1,"hydroxide"],NO3:[-1,"nitrate"],NO2:[-1,"nitrite"],C2H3O2:[-1,"acetate"],HCO3:[-1,"hydrogen carbonate"],ClO4:[-1,"perchlorate"],ClO3:[-1,"chlorate"],ClO2:[-1,"chlorite"],ClO:[-1,"hypochlorite"],CN:[-1,"cyanide"],MnO4:[-1,"permanganate"],HSO4:[-1,"hydrogen sulfate"],CO3:[-2,"carbonate"],SO4:[-2,"sulfate"],SO3:[-2,"sulfite"],CrO4:[-2,"chromate"],Cr2O7:[-2,"dichromate"],PO4:[-3,"phosphate"],PO3:[-3,"phosphite"]};
/* other ways to write the same ion */
const ALSO={C2H3O2:["CH3COO","CH3CO2"],ClO:["OCl"]};
const ROMAN=["","I","II","III","IV","V","VI","VII"], PRE=["","mono","di","tri","tetra","penta","hexa","hepta","octa","nona","deca"];
const METAL=e=>e in FIXED||VARY.includes(e), ANION=Object.assign({},IDE); delete ANION.C; delete ANION.H;
const ionName=e=>POLY[e]?POLY[e][1]:MONO[e]?IDE[e]:EL[e];
const sub=f=>`<span class="nmb-f">${esc(f).replace(/(?<=[A-Za-z)])\d+/g,"<sub>$&</sub>")}</span>`, ch=q=>(Math.abs(q)>1?Math.abs(q):"")+(q>0?"+":"−"), ion=(e,q)=>`<span class="nmb-f">${e.replace(/\d+/g,"<sub>$&</sub>")}<sup>${ch(q)}</sup></span>`, tot=q=>Math.abs(q)+(q>0?"+":"−");

/* ================= reading what students type ================= */
const plain=s=>{ s=String(s||"").replace(/[₀-₉]/g,c=>"₀₁₂₃₄₅₆₇₈₉".indexOf(c)).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,c=>"^"+"⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)).replace(/⁺/g,"+").replace(/[⁻−‐-―]/g,"-"); return s.replace(/[\s_]/g,"").replace(/[[{]/g,"(").replace(/[\]}]/g,")").replace(/\((s|l|g|aq|ℓ)\)$/,""); };
const TOK=/^(?:[A-Z][a-z]?\d*|\((?:[A-Z][a-z]?\d*)+\)\d*)+$/, syms=f=>f.match(/[A-Z][a-z]?/g)||[], flat=f=>f.replace(/[()]/g,"");
const dist=(a,b)=>{ const p=Array.from({length:b.length+1},(_,j)=>j); for(let i=1;i<=a.length;i++){ let l=i-1; p[0]=i; for(let j=1;j<=b.length;j++){ const x=Math.min(p[j]+1,p[j-1]+1,l+(a[i-1]===b[j-1]?0:1)); l=p[j]; p[j]=x; } } return p[b.length]; };
const WORDS=[...new Set([...Object.values(EL),...Object.values(IDE),...Object.values(POLY).map(p=>p[1])])];
/* a spelling mistake of w, and not a different word such as nitrite for nitrate */
const typo=(t,w)=>{ if(!t||t===w||WORDS.includes(t)) return false; const d=dist(t,w); return d<=(w.length>7?2:1)&&WORDS.every(x=>x===w||dist(t,x)>d); };
const tidy=s=>{ let t=String(s||"").toLowerCase().replace(/[‐-―−]/g,"-").replace(/[.,;:]/g," ").replace(/sulph/g,"sulf").replace(/aluminium/g,"aluminum").replace(/caesium/g,"cesium").replace(/phosphorous/g,"phosphorus").replace(/\bbicarbonate\b/g,"hydrogen carbonate").replace(/\bbisulfate\b/g,"hydrogen sulfate").replace(/hydrogencarbonate/g,"hydrogen carbonate").replace(/hydrogensulfate/g,"hydrogen sulfate");
  Object.entries(OLD).forEach(([k,v])=>{ t=t.replace(new RegExp("\\b"+k+"\\b"),v); });
  return t.replace(/-/g," ").replace(/\s*\(\s*/g," (").replace(/\s*\)\s*/g,") ").replace(/\s+/g," ").trim(); };
/* older names for the same ions */
const OLD={ferrous:"iron (ii)",ferric:"iron (iii)",cuprous:"copper (i)",cupric:"copper (ii)",stannous:"tin (ii)",stannic:"tin (iv)",plumbous:"lead (ii)",plumbic:"lead (iv)"};
const COMMON={NaCl:["salt","table salt"],NaHCO3:["baking soda"],CaCO3:["limestone","chalk"],Fe2O3:["rust"],NaOH:["lye"],N2O:["laughing gas","nitrous oxide"],CaO:["lime"],"Mg(OH)2":["milk of magnesia"]};
const unit=(e,n)=>n>1?(POLY[e]?`(${e})${n}`:e+n):e;

/* a formula as 2 kinds of ions, in any amount: {c, a, nC, nA}. turned: the negative ion is first */
const NEG=()=>[...Object.keys(POLY).filter(k=>POLY[k][0]<0).flatMap(k=>[k,...(ALSO[k]||[])].map(w=>[k,w])),...Object.keys(MONO).map(k=>[k,k])], POS=()=>["NH4",...Object.keys(FIXED),...VARY].map(k=>[k,k]);
const pieces=(v,L)=>L.flatMap(([k,w])=>{ const out=[], m=v.startsWith(`(${w})`)?[w.length+2]:v.startsWith(w)?[w.length]:null; if(!m) return out; const d=/^\d*/.exec(v.slice(m[0]))[0], par=v[0]==="("; if(!d||par||!POLY[k]) out.push({k,n:+(d||1),rest:v.slice(m[0]+d.length)}); return out; });
const ions=v=>{ for(const t of [0,1]) for(const p of pieces(v,t?NEG():POS())) for(const r of pieces(p.rest,t?POS():NEG())) if(!r.rest) return t?{c:r.k,nC:r.n,a:p.k,nA:p.n,turned:true}:{c:p.k,nC:p.n,a:r.k,nA:r.n}; return null; };

/* ================= ionic compounds ================= */
const IONIC={
  is:f=>!!ions(f),
  of(f){ const I=ions(f), qa=POLY[I.a]?POLY[I.a][0]:MONO[I.a], q=POLY[I.c]?POLY[I.c][0]:-qa*I.nA/I.nC, vary=VARY.includes(I.c); if(!POLY[I.c]&&!vary&&FIXED[I.c]!==q||q%1) throw new Error("AS.NAMES: the charges in "+f+" do not add up to zero");
    return {kind:"ionic",f,c:I.c,a:I.a,nC:I.nC,nA:I.nA,q,qa,vary,name:`${ionName(I.c)}${vary?` (${ROMAN[q]})`:""} ${ionName(I.a)}`}; },
  why:C=>POLY[C.c]?`It contains ${ion(C.c,C.q)}, a polyatomic ion`:`It contains ${EL[C.c]}, a metal`,
  /* how to find the charges */
  charges(C){ const p=POLY[C.c]?`Ammonium is ${ion(C.c,C.q)}`:C.vary?`The Roman numeral shows that each ${EL[C.c]} ion is ${ion(C.c,C.q)}`:`${cap(EL[C.c])} forms ${ion(C.c,C.q)}`; return `${p}, and ${ionName(C.a)} is ${ion(C.a,C.qa)}.`; },
  formula(C,v){ const I=ions(v), who=C.vary?EL[C.c]+` (${ROMAN[C.q]})`:ionName(C.c), L=IONIC.charges(C);
    if(flat(v)===flat(C.f)||(ALSO[C.a]||[]).some(w=>flat(v)===flat(unit(C.c,C.nC)+(C.nA>1?w+C.nA:w)))){ const e=C.nA>1&&POLY[C.a]?C.a:C.c, n=e===C.a?C.nA:C.nC; if(n>1&&POLY[e]&&!I) return no(`The ${n} has to count the whole ${ionName(e)} ion, but here it follows only the last part of it.`,`Put parentheses around ${sub(e)}, and write the ${n} outside of them.`); }
    if(!I){ const S=syms(v), need=syms(C.f), odd=S.find(s=>!need.includes(s)), gone=need.find(s=>!S.includes(s)&&!(C.a==="C2H3O2"&&"CHO".includes(s)));
      if(odd) return no(`${odd} is the symbol for ${EL[odd]}, which is not in this compound.`,`Find the symbols for the ions in ${C.name}.`); if(gone&&POLY[C.a]&&C.a.includes(gone)||!gone) return no(`The formula of one of the ions is not right.`,POLY[C.a]?`${cap(ionName(C.a))} is a polyatomic ion, ${ion(C.a,C.qa)}.`:L); return no(`The ${gone===C.c||POLY[C.c]&&C.c.includes(gone)?"positive":"negative"} ion is missing.`,L); }
    if(I.c!==C.c) return no(`${sub(I.c)} is ${ionName(I.c)}. This compound has ${ionName(C.c)}.`,POLY[C.c]?L:`Find the symbol for ${EL[C.c]} on the periodic table.`);
    if(I.a!==C.a){ const q=POLY[I.a]?POLY[I.a][0]:MONO[I.a]; return no(`${ion(I.a,q)} is ${ionName(I.a)}. This compound has ${ionName(C.a)}.`,POLY[C.a]?`${cap(ionName(C.a))} is a polyatomic ion, ${ion(C.a,C.qa)}.`:`The ending -ide means a single element, so ${ionName(C.a)} is ${ion(C.a,C.qa)}.`); }
    if(I.nC===C.nC&&I.nA===C.nA){ if(I.turned&&!(C.a==="C2H3O2"&&/^\(?CH3CO/.test(v))) return no("The ions are in the wrong order.","The positive ion is always written first."); if(/\)(?!\d)/.test(v)) return almost("Parentheses are only needed when there is more than 1 of a polyatomic ion."); if(!POLY[C.c]&&v.includes(`(${C.c})`)||!POLY[C.a]&&v.includes(`(${C.a})`)) return almost("Parentheses are only for polyatomic ions."); return yes(`${I.nC}(${C.q>0?"+":""}${C.q}) + ${I.nA}(−${-C.qa}) = 0, so the charges cancel.`); }
    if(I.nC*C.nA===I.nA*C.nC) return no("The charges cancel, but this is not the lowest ratio of ions.",`Divide both subscripts by ${I.nC/C.nC}.`);
    if(C.vary&&I.nC===C.q&&C.nC!==C.q) return no(`The Roman numeral (${ROMAN[C.q]}) is the charge of each ${EL[C.c]} ion. It is not the number of ${EL[C.c]} ions.`,L);
    return no("The charges do not add up to zero with these subscripts.",L); },
  name(C,t){ const neg=ionName(C.a), pos=ionName(C.c), isPos=POLY[C.c]?"ammonium":EL[C.c], sumNeg=C.nA*-C.qa;
    const m=/^(.*?)\s*(?:\(\s*([ivx]+|\d\s*\+?|\+\s*\d)\s*\)|(?<=\s)([ivx]+|\d\+?)(?=\s|$))\s*(.*)$/.exec(t), num=m&&(m[2]||m[3]), par=m&&m[2], w=m?(m[1]+" "+m[4]).trim():t, nv=num?(/\d/.test(num)?+num.replace(/\D/g,""):ROMAN.indexOf(num.toUpperCase())):0, digits=num&&/\d/.test(num);
    if(w===`${pos} ${neg}`){
      if(C.vary){ if(!num) return no(`${cap(pos)} can form more than one ion, so the name has to show its charge.`,C.nC>1||C.nA>1?`The ${neg} ions have a total charge of ${sumNeg}−. Find the charge of each ${pos} ion, and write it as a Roman numeral in parentheses.`:`The ${neg} ion has a charge of ${tot(C.qa)}. Write the charge of the ${pos} ion as a Roman numeral in parentheses.`);
        if(nv!==C.q) return no(nv===C.nC?`The Roman numeral is the charge of each ${pos} ion. It is not the number of ${pos} ions.`:`The Roman numeral does not match the charge of ${pos} in this compound.`,`Each ${neg} ion is ${ion(C.a,C.qa)}, so the total negative charge is ${sumNeg}−. ${C.nC>1?`The ${C.nC} ${pos} ions share the same amount of positive charge.`:`The ${pos} ion has the same amount of positive charge.`}`);
        if(digits) return almost("Write the charge as a Roman numeral, such as (II)."); if(!par) return almost("Put the Roman numeral in parentheses."); if(m[4]!==neg) return almost(`The Roman numeral goes right after the name of the metal.`); return yes(`The total negative charge is ${sumNeg}−, so ${C.nC>1?"each":"the"} ${pos} ion is ${C.q}+.`); }
      if(num) return almost(`${cap(pos)} forms only one ion, so its name does not need a Roman numeral.`);
      return yes(POLY[C.a]?`${ion(C.a,C.qa)} keeps its own name, ${neg}.`:""); }
    if(w===`${neg} ${pos}`) return no("The ions are in the wrong order.","The positive ion is named first.");
    if(/\bions?\b/.test(w)&&w.replace(/\s*\bions?\b/g,"")===`${pos} ${neg}`) return almost("Leave out the word ion in the name of a compound.");
    if(w.replace(/ /g,"")===(pos+neg).replace(/ /g,"")) return almost("Check the spaces. The name of each ion is separate.");
    /* prefixes: a word that becomes an ion or an element when a prefix is taken off */
    const bare=w.split(" ").map(x=>{ if(WORDS.includes(x)) return x; const r=/^(mono?|di|tri|tetra?|penta?|hexa?|hepta?)([a-z]{4,})$/.exec(x); return r&&WORDS.some(y=>y===r[2]||typo(r[2],y))?r[2]:x; }).join(" ");
    if(bare!==w) return no(`Prefixes are only for covalent compounds. ${IONIC.why(C)}, so this compound is ionic.`,"Write the name of each ion, with no prefixes.");
    const first=w===neg?"":w.startsWith(pos+" ")||w===pos?pos:w.endsWith(" "+neg)?w.slice(0,-neg.length-1):w.split(" ")[0], rest=w.slice(first.length).trim();
    if(first!==pos){ if(!first) return no("The name of the positive ion is missing.",`The positive ion is ${ion(C.c,C.q)}.`); if(typo(first,pos)) return almost(`Check the spelling of ${POLY[C.c]?"the positive ion":"the metal"}.`); const k=Object.keys(EL).find(e=>EL[e]===first); return no(k?`${cap(first)} has the symbol ${k}. This formula starts with ${sub(C.c)}.`:`Check the name of the positive ion, ${sub(C.c)}.`,POLY[C.c]?`${ion(C.c,C.q)} is a polyatomic ion, so it has a name of its own.`:`Find ${C.c} on the periodic table.`); }
    if(!rest) return no("The name of the negative ion is missing.",`The negative ion is ${ion(C.a,C.qa)}.`);
    if(rest===neg) return no("Check the name of the positive ion.");
    if(typo(rest,neg)) return almost("Check the spelling of the negative ion.");
    const other=Object.keys(POLY).concat(Object.keys(MONO)).find(e=>ionName(e)===rest), L=POLY[C.a]?`Look for ${ion(C.a,C.qa)} in a list of polyatomic ions.`:`Remove the ending of ${EL[C.a]}, and add -ide.`;
    if(!POLY[C.a]&&rest===EL[C.a]) return no("The name of the negative ion needs a different ending.",L);
    if(other) return no(`${cap(rest)} is ${ion(other,POLY[other]?POLY[other][0]:MONO[other])}. This formula has ${ion(C.a,C.qa)}.`,L);
    if(POLY[C.a]) return no(`The atoms in ${sub(C.a)} make up one polyatomic ion, which has a name of its own.`,L); return no("Check the name of the negative ion.",L); },
  work(C){ const P=`<b class="nmb-p">`, N=`<b class="nmb-n">`, pos=ionName(C.c)+(C.vary?` (${ROMAN[C.q]})`:""), g=C.qa*C.nA;
    return [`The ions are ${P}${ion(C.c,C.q)}</b> and ${N}${ion(C.a,C.qa)}</b>.`,`The charges cancel: ${C.nC}(+${C.q}) + ${C.nA}(−${-C.qa}) = 0`,C.vary?`The Roman numeral (${ROMAN[C.q]}) is the ${C.q}+ charge of each ${EL[C.c]} ion.`:"",`${P}${sub(unit(C.c,C.nC))}</b>${N}${sub(unit(C.a,C.nA))}</b> is ${P}${pos}</b> ${N}${ionName(C.a)}</b>.`].filter(Boolean); } };

/* ================= covalent compounds of 2 nonmetals ================= */
const BIN=/^([A-Z][a-z]?)(\d*)([A-Z][a-z]?)(\d*)$/, bin=v=>{ const m=BIN.exec(v); return m?{x:m[1],n:+(m[2]||1),y:m[3],k:+(m[4]||1)}:null; };
const prefixed=(n,w)=>{ let p=PRE[n]; if(w[0]==="o"&&/[ao]$/.test(p)) p=p.slice(0,-1); return p+w; };
/* "tetroxide" -> {n:4, w:"oxide"}. n is 0 without a prefix */
const unpre=(t,L)=>{ if(L.includes(t)) return {n:0,w:t}; for(let n=1;n<PRE.length;n++) for(const p of [PRE[n],PRE[n].slice(0,-1)]) if(t.startsWith(p)&&p.length>1){ const w=t.slice(p.length); if(L.includes(w)) return {n,w}; } for(let n=1;n<PRE.length;n++) for(const p of [PRE[n],PRE[n].slice(0,-1)]) if(t.startsWith(p)&&p.length>1&&L.some(x=>typo(t.slice(p.length),x))) return {n,w:t.slice(p.length)}; return {n:0,w:t}; };
const atoms=(n,e)=>`${n} ${EL[e]} atom${n>1?"s":""}`;
const COVALENT={
  is:f=>{ const b=bin(f); return !!b&&!METAL(b.x)&&!METAL(b.y)&&!!IDE[b.y]; },
  of(f){ const b=bin(f); return {kind:"covalent",f,...b,name:`${b.n>1?prefixed(b.n,EL[b.x]):EL[b.x]} ${prefixed(b.k,IDE[b.y])}`}; },
  formula(C,v){ const b=bin(flat(v)), P=`${C.n>1?`${cap(PRE[C.n])}- means ${C.n}`:`No prefix on ${EL[C.x]} means 1`}`, K=`${C.name.split(" ")[1].startsWith(PRE[C.k])?PRE[C.k]:PRE[C.k].slice(0,-1)}-`; 
    if(!b){ const odd=syms(v).find(s=>s!==C.x&&s!==C.y); return odd?no(`${odd} is the symbol for ${EL[odd]}, which is not in this compound.`,"Find the symbol of each element in the name."):no("Write the symbol of each element once.",`The 2 elements are ${EL[C.x]} and ${EL[C.y]}.`); }
    if(b.x===C.y&&b.y===C.x&&b.x!==b.y) return no("The elements are in the wrong order.","Write the symbols in the same order as the name.");
    for(const [s,w] of [[b.x,C.x],[b.y,C.y]]) if(s!==w) return no(`${s} is the symbol for ${EL[s]}, which is not ${s===b.x?"the first":"the second"} element in the name.`,`Find the symbol for ${EL[w]}.`);
    if(b.n===C.n&&b.k===C.k) return v.includes("(")?almost("Parentheses are only for polyatomic ions."):yes("Each prefix is a subscript.");
    if(b.n*C.k===b.k*C.n) return no("The formula of a covalent compound is not reduced, because it shows the atoms in 1 molecule.",`${P}, and ${K} means ${C.k}.`);
    if(b.n===C.k&&b.k===C.n) return no("The subscripts are switched.","A prefix goes with the element right after it.");
    return b.n!==C.n?no(`The number of ${EL[C.x]} atoms does not match the name.`,P+"."):no(`The number of ${EL[C.y]} atoms does not match the name.`,`${cap(K)} means ${C.k}.`); },
  name(C,t){ const W=t.split(" "), X=Object.values(EL), D=Object.values(IDE), a=EL[C.x], b=IDE[C.y];
    if(/\(|\b[ivx]+\b/.test(t)) return no("Roman numerals are only for metals that form more than one ion. This compound has no metal.","Use prefixes to show the number of atoms of each element.");
    if(W.length>2){ const j=t.replace(/ /g,""); return [C.name,...COVALENT.names(C)].some(n=>n.replace(/ /g,"")===j)?almost("Check the spaces. A prefix is joined to the element after it."):no("The name has one word for each element.",`The 2 elements are ${EL[C.x]} and ${EL[C.y]}.`); }
    if(W.length<2) return COVALENT.names(C).some(n=>n.replace(" ","")===t)?almost("Leave a space between the 2 elements."):no("The name has one word for each element.",`The 2 elements are ${EL[C.x]} and ${EL[C.y]}.`);
    const p=unpre(W[0],[...X,...D]), s=unpre(W[1],[...D,...X]);
    if(COVALENT.names(C).includes(t)) return yes(`There ${C.n>1?"are":"is"} ${atoms(C.n,C.x)} and ${atoms(C.k,C.y)}.`);
    if([EL[C.y],IDE[C.y]].includes(p.w)&&(s.w===IDE[C.x]||s.w===a)) return no("The elements are in the wrong order.","Name the elements in the same order as the formula.");
    if(p.w!==a) return typo(p.w,a)?almost("Check the spelling of the first element."):no(`Check the name of the first element, ${C.x}.`,`Find ${C.x} on the periodic table.`);
    if(s.w===EL[C.y]) return no("The second element needs a different ending.",`Remove the ending of ${EL[C.y]}, and add -ide.`);
    if(s.w!==b) return typo(s.w,b)?almost("Check the spelling of the second element."):no(`Check the name of the second element, ${C.y}.`,`Remove the ending of ${EL[C.y]}, and add -ide.`);
    if(!p.n&&!s.n) return no("Both elements are nonmetals, so this compound is covalent. Its name has to show the number of atoms.","Use prefixes, such as di- for 2 and tri- for 3.");
    if(p.n===1&&C.n===1&&s.n===C.k) return no("The first element does not use the prefix mono-.","A first element with no prefix means 1 atom.");
    if(p.n!==C.n&&!(C.n===1&&p.n<2)) return no(p.n?`${cap(PRE[p.n])}- means ${p.n}, which is not the number of ${a} atoms.`:`The name does not show that there is more than 1 ${a} atom.`,`The formula has ${atoms(C.n,C.x)}.`);
    if(!s.n) return no("The second element always has a prefix.",`The formula has ${atoms(C.k,C.y)}.`);
    return no(`${cap(PRE[s.n])}- means ${s.n}, which is not the number of ${EL[C.y]} atoms.`,`The formula has ${atoms(C.k,C.y)}.`); },
  /* monooxide and tetraoxide are also understood */
  names:C=>{ const a=C.n>1?[prefixed(C.n,EL[C.x]),PRE[C.n]+EL[C.x]]:[EL[C.x]], b=[prefixed(C.k,IDE[C.y]),PRE[C.k]+IDE[C.y]]; return a.flatMap(x=>b.map(y=>x+" "+y)); },
  work:C=>[`${cap(EL[C.x])} and ${EL[C.y]} are both nonmetals, so the name uses prefixes.`,`${atoms(C.n,C.x)}: ${C.n>1?C.name.split(" ")[0]:`${EL[C.x]}, with no prefix`}`,`${atoms(C.k,C.y)}: ${C.name.split(" ")[1]}`,`<b>${sub(C.f)}</b> is <b>${C.name}</b>.`] };

/* ================= grading ================= */
const KINDS=[IONIC,COVALENT], memo={}, kindOf=f=>{ const K=KINDS.find(k=>k.is(f)); if(!K) throw new Error("AS.NAMES: no rules for "+f); return K; }, of=f=>memo[f]||(memo[f]=kindOf(f).of(f));
function grade(q,S){ const C=of(q.f), K=kindOf(q.f), raw=String(S&&S.v||"").trim(), r=()=>{
  if(!raw) return wait(q.type==="name"?"Type the name in the box first.":"Type the formula in the box first.");
  if(q.type==="name"){ const t=tidy(raw); if((COMMON[q.f]||[]).includes(t)) return almost("That is a common name. Write the name that follows the naming rules."); if(!/[a-z]{3}/.test(t)) return wait("Write the name in words."); if(C.kind!=="organic"&&plain(raw)===q.f) return wait("That is the formula. Write the name in words."); return K.name(C,t); }
  let v=plain(raw); if(tidy(raw)===tidy(C.name)) return wait("That is the name. Write the formula with symbols."); 
  if(/[+^-]/.test(v)) return almost("Leave the charges out of the finished formula.");
  if(/^\d/.test(v)) return no("A number in front is a coefficient. It is not part of the formula.","Write only symbols and subscripts.");
  if((v.match(/\(/g)||[]).length!==(v.match(/\)/g)||[]).length) return almost("One of the parentheses is missing.");
  const same=v.toLowerCase()===q.f.toLowerCase()&&v!==q.f, real=TOK.test(v)&&syms(v).every(s=>EL[s]);
  if(same) return (real?no:almost)("Check the capital letters. The first letter of a symbol is a capital letter, and the second is lowercase."); if(/^[a-z]/.test(v)) return almost("A symbol starts with a capital letter.");
  if(!TOK.test(v)) return no("This is not written with symbols and subscripts.","Each symbol is 1 capital letter, sometimes with 1 lowercase letter after it."); const bad=syms(v).find(s=>!EL[s]); if(bad) return no(`There is no element with the symbol ${bad}.`,"Find each symbol on the periodic table.");
  const one=v.replace(/(?<=[A-Za-z)])1(?!\d)/g,""); if(one!==v){ const g=K.formula(C,one); return g.ok?almost("A subscript of 1 is not written."):g; }
  return K.formula(C,v); };
  return Object.assign({bad:[]},r()); }
const build=q=>({v:q.type==="name"?of(q.f).name:q.f});
const figure=(S,q)=>{ styles(); return `<ol class="nmb-work">${kindOf(q.f).work(of(q.f)).map(t=>`<li>${t}</li>`).join("")}</ol>`; };
const sig=S=>String(S&&S.v||"").trim().toLowerCase().replace(/\s+/g," ");

/* ================= the board ================= */
const CSS=`.nmb .ldb-main{grid-template-columns:minmax(0,1fr)}.nmb-f{white-space:nowrap}.nmb-stage{display:grid;justify-items:center;align-content:center;gap:20px;min-height:220px;padding:26px 18px;color:var(--ink)}
.nmb-given{font-size:34px;line-height:1.25;font-weight:600;text-align:center;overflow-wrap:anywhere}.nmb-given.words{font-size:28px}.nmb-in{display:grid;justify-items:center;gap:6px;width:100%;margin:0;font-size:16px;font-weight:600;color:var(--ink)}
.ldb .nmb-in input{width:min(100%,440px);height:54px;margin:0;padding:0 14px;border:2px solid #7d8a92;border-radius:8px;background:#fff;color:var(--ink);text-align:center;font:600 24px/1.2 "InterSupSub","Inter",Arial,sans-serif;box-shadow:none}.ldb .nmb-in input.f{width:min(100%,300px);font-size:28px}.ldb .nmb-in input:focus{outline:3px solid #a9dfea;outline-offset:0;border-color:#1f8fa8}.ldb .nmb-in input.no{border-color:#c40000;background:#fde8e8}.ldb .nmb-in input.ask{border-color:#b26a00;background:#fff4d6}.ldb .nmb-in input.ok{border-color:#00843c;background:#e3f6ea}
.nmb .ldb-bar{flex:none}.nmb .ldb-bar.ask{background:#fff4d6;color:#8a4b00;font-weight:600}.nmb-next{flex:none;height:38px;padding:0 16px;border:2px solid var(--teal);border-radius:8px;background:#fff;color:#0e5f72!important;font-weight:600!important}.nmb-next:hover{background:#e7f6f9}
.nmb .ldb-board{position:relative}.nmb .ldb-ring::before{left:-94px;top:-94px;width:188px;height:188px}.nmb .ldb-ring svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.nmb .ldb-ring .mid:disabled{color:#a3b5bc}.nmb .ldb-ring button:disabled{cursor:default}.nmb .ldb-ring button:not(.mid):disabled{color:#a3b5bc;background:#fff;border-color:var(--line)}
.nmb-seg{display:inline-flex;flex-wrap:wrap;gap:2px;padding:2px;border:1.5px solid var(--line);border-radius:10px;background:#fff}.nmb-seg button{height:34px;padding:0 14px;border:2px solid transparent;border-radius:7px;background:transparent;color:var(--ink);font-weight:600}.nmb-seg button:hover{background:#e7f6f9}.nmb-seg button[aria-pressed=true]{background:#cdeaf3;border-color:#0e5f72}
.nmb-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px 16px}.nmb-ans{border:1.5px solid var(--line);border-radius:12px;padding:14px 18px;background:#fff;color:var(--ink)}.nmb-ans>b{display:block;margin-bottom:6px}.ldb ol.nmb-work{margin:0;padding:0;list-style:none;display:grid;gap:6px;font-size:18px;line-height:1.45}.nmb-work li{margin:0;padding:0}.nmb-work li::before{content:none}.nmb-p{color:#005ea3}.nmb-n{color:#c40000}.nmb-work li:last-child{font-size:20px}
@media (max-width:600px){.nmb-stage{min-height:190px;padding:20px 12px}.nmb-given{font-size:30px}.nmb-given.words{font-size:24px}.nmb .ldb-q{align-items:flex-start}.nmb-seg{width:100%}.nmb-seg button{flex:1 0 auto;padding:0 8px;white-space:nowrap}.nmb .ldb-nav{display:flex;flex-wrap:wrap}.nmb .ldb-nav button{flex:0 0 38px;height:38px}.nmb .ldb-bar{flex-wrap:wrap}.nmb .ldb-tools{margin-left:auto}}`;
function styles(){ if(typeof document==="undefined"||document.getElementById("nmb-css")) return; const s=document.createElement("style"); s.id="nmb-css"; s.textContent=CSS; document.head.append(s); }
/* drawing-ok: small icons for the buttons */
const IC={undo:'<path d="M8 5 4 9l4 4"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',redo:'<path d="m16 5 4 4-4 4"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',bin:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',par:'<path d="M8.5 4c-3.300 4.500-3.300 11.500 0 16M15.500 4c3.300 4.500 3.300 11.500 0 16"/>',check:'<path d="m5 12.500 4.500 4.500L19 7.500"/>'};
const ib=(k,l)=>`<button type="button" data-tok class="ldb-ib" data-act="${k}" aria-label="${l}" title="${l}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg></button>`;
function pad(host,o){ styles(); host.classList.add("ldb","nmb"); const q=o.q, C=of(q.f), nm=q.type==="name", HELP=nm?"Type the whole name, and then press Check.":"Type the whole formula, and then press Check. Numbers become subscripts as you type.";
  host.innerHTML=`<div class="ldb-main solo"><div class="ldb-board"><div class="nmb-stage"><div class="nmb-given${nm?"":" words"}">${nm?C.show||sub(q.f):C.name}</div><label class="nmb-in">${nm?"Name":"Formula"}<input type="text" class="${nm?"n":"f"}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" data-nomath ${nm?"data-nofmt":""}></label></div><div class="ldb-ring" role="menu" aria-label="Quick menu" hidden></div><div class="ldb-bar"><div class="ldb-foot" role="status" aria-live="polite"></div><div class="ldb-tools">${ib("undo","Undo")}${ib("redo","Redo")}${ib("bin","Clear")}</div></div></div></div>`;
  const $=s=>host.querySelector(s), inp=$("input"), bar=$(".ldb-bar"), foot=$(".ldb-foot"), B=[...$(".ldb-tools").children]; let past=[], next=[], last="";
  const quiet=()=>{ bar.className="ldb-bar"; foot.textContent=HELP; inp.classList.remove("no","ask","ok"); const n=$(".nmb-next"); if(n) n.remove(); }, btns=()=>{ B[0].disabled=!past.length; B[1].disabled=!next.length; B[2].disabled=!inp.value; };
  const put=v=>{ inp.value=v; last=v; quiet(); btns(); if(o.onChange) o.onChange({v}); inp.focus({preventScroll:true}); };
  inp.value=last=o.state&&o.state.v||""; if(!nm&&AS.FMT) AS.FMT.attach(inp);
  inp.addEventListener("input",()=>{ if(inp.value===last) return; past.push(last); if(past.length>200) past.shift(); next=[]; last=inp.value; quiet(); btns(); if(o.onChange) o.onChange({v:last}); });
  inp.addEventListener("keydown",e=>{ if(e.key==="Enter"&&!e.isComposing){ e.preventDefault(); const n=$(".nmb-next"); if(n) n.click(); else if(o.onEnter) o.onEnter(); } });
  $(".ldb-tools").addEventListener("click",e=>{ const b=e.target.closest("[data-act]"); if(!b) return; const k=b.dataset.act; if(k==="bin"){ past.push(last); next=[]; put(""); } else { const [a,c]=k==="undo"?[past,next]:[next,past]; if(a.length){ c.push(last); put(a.pop()); } } });
  /* the quick menu: a right-click, or Control and a click. A long press on a phone keeps the phone's own menu, with Paste */
  const ring=$(".ldb-ring"), board=$(".ldb-board"), shut=f=>{ if(ring.hidden) return; ring.hidden=true; ring.innerHTML=""; if(f) inp.focus({preventScroll:true}); }, act=k=>{ const a=inp.selectionStart, b=inp.selectionEnd; shut(true); if(k==="check") return o.onEnter&&o.onEnter(); if(k!=="par") return $(`.ldb-tools [data-act="${k}"]`).click(); const v=inp.value; inp.value=v.slice(0,a)+"("+v.slice(a,b)+")"+v.slice(b); inp.setSelectionRange(b+1,b+1); inp.dispatchEvent(new Event("input",{bubbles:true})); };
  let touch=false; board.addEventListener("pointerdown",e=>{ touch=e.pointerType==="touch"; if(!ring.hidden&&!ring.contains(e.target)) shut(); });
  /* the cursor stays where the student was typing */ inp.addEventListener("mousedown",e=>{ if(e.button===2||e.button===0&&e.ctrlKey) e.preventDefault(); });
  board.addEventListener("contextmenu",e=>{ if(touch) return; e.preventDefault(); const r=board.getBoundingClientRect(), x=Math.max(98,Math.min(r.width-98,e.clientX?e.clientX-r.left:r.width/2)), y=Math.max(98,Math.min(r.height-98,e.clientY?e.clientY-r.top:r.height/2)), off={undo:!past.length,redo:!next.length};
    ring.style.left=x+"px"; ring.style.top=y+"px"; ring.hidden=false; ring.innerHTML=[["check","Check",0,-62],["par","Parentheses",62,0],["redo","Redo",0,62],["undo","Undo",-62,0]].map(([k,l,a,b])=>`<button type="button" data-tok role="menuitem" data-m="${k}" style="left:${a}px;top:${b}px" aria-label="${l}" title="${l}"${off[k]?" disabled":""}><svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg></button>`).join("")+`<button type="button" data-tok role="menuitem" data-m="${inp.value?"bin":"x"}" class="mid" style="left:0;top:0${inp.value?"":";color:#a3b5bc"}" aria-label="${inp.value?"Remove":"Nothing to remove here"}" title="${inp.value?"Remove":"Nothing to remove here"}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC.bin}</svg></button>`; });
  ring.addEventListener("click",e=>{ const b=e.target.closest("[data-m]"); if(!b) return; if(b.dataset.m==="x") shut(true); else act(b.dataset.m); }); host.addEventListener("keydown",e=>{ if(e.key==="Escape") shut(true); });
  quiet(); btns();
  return {get:()=>({v:inp.value}),set:s=>{ inp.value=last=s&&s.v||""; past=[]; next=[]; quiet(); btns(); },focus:()=>inp.focus({preventScroll:true}),
    say(c,t,bad,ok,onNext){ quiet(); bar.className="ldb-bar "+c; foot.innerHTML=t; inp.classList.add(c==="good"?"ok":c==="bad"?"no":"ask"); if(onNext){ const b=document.createElement("button"); b.type="button"; b.className="nmb-next"; b.dataset.tok=""; b.textContent="Next"; b.addEventListener("click",onNext); foot.after(b); } }}; }

/* ================= sets of questions ================= */
const DIR=[["name","Formula to Name"],["formula","Name to Formula"]], ASK={name:"Write the name of this compound.",formula:"Write the formula of this compound."};
function quiz(host,sets,o={}){ styles(); const key=o.key||"name-builder", one=!!o.one, PARTS=["d","ok","t","w","a","x"], load=()=>{ let m={}; try{ m=JSON.parse(localStorage.getItem(key))||{}; }catch(e){} if(typeof m!=="object"||Array.isArray(m)) m={}; PARTS.forEach(k=>{ if(!m[k]||typeof m[k]!=="object") m[k]={}; }); return m; };
  let mem=load(), full=false, board=null; let set=sets[mem.set]?mem.set:0, dir=one?sets[0].type:mem.dir==="formula"?"formula":"name", cur=(mem.at||{})[set+dir]||0; if(!sets[set].list[cur]) cur=0;
  const Q=()=>({type:dir,f:sets[set].list[cur]}), idOf=f=>dir+" "+f, id=()=>idOf(Q().f);
  /* another tab may have saved other questions since, so only this question is written over what is stored. When storage is full or turned off, everything stays in this tab */
  const keep=()=>{ if(!full){ const m=load(), k=id(); PARTS.forEach(p=>{ if(mem[p][k]!==undefined) m[p][k]=mem[p][k]; else delete m[p][k]; }); mem=m; } mem.set=set; mem.dir=dir; mem.at=Object.assign({},mem.at,{[set+dir]:cur}); try{ localStorage.setItem(key,JSON.stringify(mem)); full=false; }catch(e){ full=true; } };
  host.classList.add("ldb","nmb"); host.innerHTML=`${one?"":`<div class="nmb-top">${sets.length>1?`<div class="nmb-seg" role="group" aria-label="Kind of compound" data-g="set">${sets.map((s,i)=>`<button type="button" data-tok data-v="${i}">${s.name}</button>`).join("")}</div>`:""}<div class="nmb-seg" role="group" aria-label="Direction" data-g="dir">${DIR.map(([v,t])=>`<button type="button" data-tok data-v="${v}">${t}</button>`).join("")}</div></div><nav class="ldb-nav" aria-label="Questions"></nav>`}<div class="ldb-q"><div><p></p></div><button type="button" data-tok class="ldb-check">Check</button></div><div class="nmb-pad"></div><div class="nmb-ans" hidden></div>`;
  const $=s=>host.querySelector(s), L=()=>sets[set].list;
  const nav=()=>{ const n=$(".ldb-nav"); if(!n) return; if(n.children.length!==L().length) n.innerHTML=L().map((f,i)=>`<button type="button" data-tok data-i="${i}" aria-label="Question ${i+1}">${i+1}</button>`).join(""); [...n.children].forEach((b,i)=>{ b.setAttribute("aria-current",String(i===cur)); b.classList.toggle("done",!!mem.ok[idOf(L()[i])]); }); host.querySelectorAll(".nmb-seg").forEach(g=>[...g.children].forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===String(g.dataset.g==="set"?set:dir))))); };
  const answer=()=>{ const m=$(".nmb-ans"), k=id(); m.hidden=!((mem.t[k]||0)>=3||(mem.a[k]||0)>=3); m.innerHTML=m.hidden?"":`<b>One correct answer</b>${figure(null,Q())}`; };
  function open(focus){ const n=document.createElement("div"); n.className="nmb-pad"; $(".nmb-pad").replaceWith(n); const k=id(); board=pad(n,{q:Q(),state:mem.d[k],onChange:s=>{ mem.d[k]=s; if(mem.ok[k]){ delete mem.ok[k]; nav(); } keep(); },onEnter:()=>check()}); $(".ldb-q p").textContent=o.ask||ASK[dir]; nav(); answer(); if(focus) board.focus(); }
  const go=(i,f)=>{ if(!full) mem=load(); cur=i; keep(); open(f); }, move=(s,d)=>{ if(!full) mem=load(); set=s; dir=d; cur=(mem.at||{})[set+dir]||0; if(!L()[cur]) cur=0; keep(); open(); };
  /* the next question that is not done yet */
  const after=()=>{ const n=L().length; for(let i=1;i<n;i++) if(!mem.ok[idOf(L()[(cur+i)%n])]) return (cur+i)%n; return -1; };
  /* the same wrong answer again is not a new try */
  function check(){ const S=board.get(), k=id(), r=grade(Q(),S), s=sig(S); let t=r.msg; mem.d[k]=S; if(r.ok) mem.ok[k]=1; else { delete mem.ok[k]; if(!r.wait){ const p=r.almost?"a":"t", w=r.almost?"x":"w", had=mem[w][k]||[]; if(!had.includes(s)){ mem[w][k]=had.concat(s); mem[p][k]=(mem[p][k]||0)+1; } if(mem.t[k]>1&&r.look) t+=" "+r.look; } } keep();
    const nx=r.ok&&!one?after():-1, all=r.ok&&!one&&nx<0; board.say(r.ok?"good":r.wait||r.almost?"ask":"bad",`<span>${r.ok?"Correct.":r.almost?"Almost.":r.wait?"Not yet.":"Not quite."} ${t}${all?" Every question in this set is done.":""}</span>`,[],r.ok,nx>=0?()=>go(nx,true):null); nav(); answer(); if(o.onCheck) o.onCheck(r,mem.t[k]||0); }
  host.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b||!host.contains(b)) return; if(b.matches(".ldb-check")) check(); else if(b.dataset.i) go(+b.dataset.i); else if(b.dataset.v){ const g=b.parentNode.dataset.g; if(g==="set") move(+b.dataset.v,dir); else move(set,b.dataset.v); } });
  open(); return {check,go,move,get pad(){ return board; },grade:()=>grade(Q(),board.get())}; }
const ask=(host,q,o={})=>quiz(host,[{list:[q.f],type:q.type||"name"}],Object.assign({one:true,key:"name-"+(q.type||"name")+"-"+q.f,ask:q.ask},o));

AS.NAMES={quiz,ask,pad,grade,build,figure,of,sig,add:K=>{ KINDS.unshift(K); },
  /* real compounds, from easier to harder. Every one is used in both directions */
  SETS:[
   {name:"Ionic",list:["NaCl","MgO","CaCl2","K2O","AlCl3","Na2S","BaF2","ZnS","Li3N","AgBr","Mg3N2","Al2O3"]},
   {name:"Roman Numerals",list:["FeCl2","CuO","FeCl3","NiO","Cu2O","SnF2","PbO2","CoCl2","Fe2O3","SnCl4","MnO2","Cr2O3"]},
   {name:"Polyatomic Ions",list:["NaOH","KNO3","NH4Cl","CaCO3","Mg(OH)2","NaHCO3","Cu(NO3)2","KClO3","(NH4)2SO4","NaC2H3O2","Ca3(PO4)2","Al2(SO4)3"]},
   {name:"Covalent",list:["CO2","CO","CCl4","SO3","PCl3","N2O","N2O4","CS2","SF6","P2O5","Cl2O7","P4O10"]},
   {name:"Mixed",list:["MgCl2","SCl2","Fe(OH)3","N2O3","NH4NO3","PbI2","PCl5","Na3PO4","CuSO4","SO2","NaNO2","N2O5"]}]};
if(AS.SHELL) ["name","formula"].forEach(t=>AS.SHELL.add(t,{level:false,css:"ldb",pad,grade,build,figure,sig:S=>sig(S)}));
})();
