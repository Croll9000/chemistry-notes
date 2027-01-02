/* Naming and Formula Builder. Students write the name of a compound from its formula, or the formula from its name. Everything is typed.
   Load after autoformat.js, site.js and builder-next.js, with lewis-builder.css. Organic questions also need lewis-builder.js, organic-builder.js and naming.js, with organic-builder.css, naming.css and work.css. It looks and works like the Lewis Dot Diagram Builder.

   AS.NAMES.quiz(host, sets, {key})            numbered questions with a menu of sets and both directions. sets: [{name:"Ionic", list:["NaCl", ...]}, ...]
   AS.NAMES.ask(host, question, {key, onCheck})   one question, for a lab or a Learning Check
   AS.NAMES.pad(host, {q, state, onChange, onEnter})   the board alone. Returns {get, set, say, focus}
   AS.NAMES.grade(question, state)             {ok, wait, almost, msg, look}. wait and almost do not use up a try. look is added from the second try on
   AS.NAMES.build(question)                    the correct answer, as a state      AS.NAMES.figure(state, question)   the answer with the work that leads to it
   AS.NAMES.of("Fe2O3")                        what the builder knows about a compound: {kind, f, name, ...}

   A question is {type:"name", f:"Fe2O3"} (the formula is given) or {type:"formula", f:"Fe2O3"} (the name is given). f is always the formula.
     An acid has (aq) after its formula: "HCl(aq)".   An organic molecule is org: and its SMILES: "org:CC(O)C". Its structure is given or drawn
     ions:true   adds 2 boxes where students can write the ions and their charges first. They may stay empty. Don't use it when the question is whether a compound is ionic
   A state is {v:"what the student typed", p:"positive ion", n:"negative ion"}, or {d:drawing} when students draw.
   When builder-shell.js is loaded first, both types also work in AS.SHELL.quiz and in homework.

   TO ADD ANOTHER KIND, such as hydrates: AS.NAMES.add({is, of, name, formula, work}).
     is(f)            true when this kind reads f
     of(f)            {kind, f, name, show}. show: the HTML that is given instead of the formula, such as a drawing
     name(C, text)    grades a name, and formula(C, text) grades a formula. Both return the same as grade
     work(C)          the lines of work for the answer card
   Organic names, rules and steps come from AS.ORG and AS.NAMING (naming.js), and the drawing board is AS.ORG.Builder. */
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
const ROMAN=["","I","II","III","IV","V","VI","VII","VIII"], PRE=["","mono","di","tri","tetra","penta","hexa","hepta","octa","nona","deca"];
const METAL=e=>e in FIXED||VARY.includes(e), ANION=Object.assign({},IDE); delete ANION.C; delete ANION.H;
const ionName=e=>POLY[e]?POLY[e][1]:MONO[e]?IDE[e]:EL[e];
const sub=f=>`<span class="nmb-f">${esc(f).replace(/([A-Za-z)])(\d+)/g,"$1<sub>$2</sub>")}</span>`, ch=q=>(Math.abs(q)>1?Math.abs(q):"")+(q>0?"+":"−"), ion=(e,q)=>`<span class="nmb-f">${e.replace(/\d+/g,"<sub>$&</sub>")}<sup>${ch(q)}</sup></span>`, tot=q=>Math.abs(q)+(q>0?"+":"−");

/* ================= reading what students type ================= */
const plain=s=>{ s=String(s||"").replace(/[₀-₉]/g,c=>"₀₁₂₃₄₅₆₇₈₉".indexOf(c)).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,c=>"^"+"⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)).replace(/⁺/g,"+").replace(/[⁻−‐-―]/g,"-"); return s.replace(/[\s_]/g,"").replace(/[[{]/g,"(").replace(/[\]}]/g,")").replace(/\.$/,"").replace(/\((s|l|g|aq|ℓ)\)$/,""); };
const TOK=/^(?:[A-Z][a-z]?\d*|\((?:[A-Z][a-z]?\d*)+\)\d*)+$/, syms=f=>f.match(/[A-Z][a-z]?/g)||[], flat=f=>f.replace(/[()]/g,"");
/* how many letters are missing, extra, wrong or switched with the next one */
const dist=(a,b)=>{ let P=null; const p=Array.from({length:b.length+1},(_,j)=>j); for(let i=1;i<=a.length;i++){ const old=p.slice(); let l=i-1; p[0]=i; for(let j=1;j<=b.length;j++){ const x=Math.min(p[j]+1,p[j-1]+1,l+(a[i-1]===b[j-1]?0:1),P&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]?P[j-2]+1:99); l=p[j]; p[j]=x; } P=old; } return p[b.length]; };
const WORDS=[...new Set([...Object.values(EL),...Object.values(IDE),...Object.values(POLY).map(p=>p[1])])];
/* a spelling mistake of w, and not a different word such as nitrite for nitrate */
const typo=(t,w)=>{ if(!t||t===w||WORDS.includes(t)) return false; const d=dist(t,w); return d<=(w.length>7?2:1)&&WORDS.every(x=>x===w||dist(t,x)>d); };
const tidy=s=>{ let t=String(s||"").toLowerCase().replace(/[‐-―−]/g,"-").replace(/[.,;:]/g," ").replace(/sulph/g,"sulf").replace(/aluminium/g,"aluminum").replace(/caesium/g,"cesium").replace(/phosphorous/g,"phosphorus").replace(/\bbicarbonate\b/g,"hydrogen carbonate").replace(/\bbisulfate\b/g,"hydrogen sulfate").replace(/hydrogencarbonate/g,"hydrogen carbonate").replace(/hydrogensulfate/g,"hydrogen sulfate").replace(/\bethanoate\b/g,"acetate").replace(/\bacids\b/g,"acid").replace(/\(\s*([ivxl]*l[ivxl]*)\s*\)/g,(m,x)=>`(${x.replace(/l/g,"i")})`).replace(/\(\s*(1{2,3})\s*\)/g,(m,x)=>`(${x.length})`);
  Object.entries(OLD).forEach(([k,v])=>{ t=t.replace(new RegExp("\\b"+k+"\\b"),v); });
  return t.replace(/-/g," ").replace(/\s*\(\s*/g," (").replace(/\s*\)\s*/g,") ").replace(/\s+/g," ").trim(); };
/* older names for the same ions */
const OLD={ferrous:"iron (ii)",ferric:"iron (iii)",cuprous:"copper (i)",cupric:"copper (ii)",stannous:"tin (ii)",stannic:"tin (iv)",plumbous:"lead (ii)",plumbic:"lead (iv)"};
/* the Stock system also gives the oxidation number inside a polyatomic ion: potassium manganate (VII), sodium sulfate (VI), nitric (V) acid */
const OXO={"manganate vii":"permanganate","chlorate i":"hypochlorite","chlorate iii":"chlorite","chlorate v":"chlorate","chlorate vii":"perchlorate","nitrate v":"nitrate","nitrate iii":"nitrite","sulfate vi":"sulfate","sulfate iv":"sulfite","chromate vi":"chromate","dichromate vi":"dichromate","phosphate v":"phosphate","phosphate iii":"phosphite","carbonate iv":"carbonate",
  "chloric i":"hypochlorous","chloric iii":"chlorous","chloric v":"chloric","chloric vii":"perchloric","nitric v":"nitric","nitric iii":"nitrous","sulfuric vi":"sulfuric","sulfuric iv":"sulfurous","phosphoric v":"phosphoric","carbonic iv":"carbonic"};
/* the numeral of copper nitrate (II) belongs to copper, so a metal that needs a numeral has to have its own first */
const oxo=(C,t)=>C.kind!=="ionic"&&C.kind!=="acid"||C.vary&&!/\).*\(/.test(t)?t:t.replace(/([a-z]+) \(([ivx]+)\)(?=$| acid$)/,(m,w,n)=>OXO[w+" "+n]||m);
const COMMON={NaCl:["salt","table salt"],NaHCO3:["baking soda"],CaCO3:["limestone","chalk"],Fe2O3:["rust"],NaOH:["lye"],N2O:["laughing gas","nitrous oxide"],CaO:["lime"],"Mg(OH)2":["milk of magnesia"],"HCl(aq)":["muriatic acid"],"HC2H3O2(aq)":["vinegar"]};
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
      if(odd) return no(`${odd} is the symbol for ${EL[odd]}, which is not in this compound.`,`Find the symbols for the ions in ${C.name}.`); if(gone&&POLY[C.a]&&C.a.includes(gone)||!gone) return no(`The formula of one of the ions is not right.`,POLY[C.a]&&!v.includes(C.a)?`${cap(ionName(C.a))} is a polyatomic ion, ${ion(C.a,C.qa)}.`:L); return no(`The ${gone===C.c||POLY[C.c]&&C.c.includes(gone)?"positive":"negative"} ion is missing.`,L); }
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
      if(num&&["Ag","Zn","Cd"].includes(C.c)&&nv===C.q&&!digits&&par&&m[4]===neg) return yes(); /* silver (I) and zinc (II) are often written */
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
/* the oxidation number of the first element, or 0 when it is not a whole number. Hydrogen is only ever 1 */
const stock=C=>{ const z={F:1,Cl:1,Br:1,I:1,H:1,O:2,S:2,Se:2,N:3,P:3,C:4}[C.y], q=z*C.k/C.n; return z&&ROMAN[q]&&(C.x!=="H"||q===1)?q:0; };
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
    /* the Stock system also names these compounds, with an oxidation number: nitrogen (III) oxide. Both names are right */
    const R=/^(.*?)\s*(?:\(\s*([ivx]+|\+?\s*\d\s*\+?)\s*\)|(?<=\s)([ivx]+|\+?\d\+?)(?=\s|$))\s*(.*)$/.exec(t);
    if(R){ const num=R[2]||R[3], digit=/\d/.test(num), v=digit?+num.replace(/\D/g,""):ROMAN.indexOf(num.toUpperCase()), [x,y,...more]=(R[1]+" "+R[4]).trim().split(" "), use="You can also use prefixes, which show the number of atoms of each element."; if(!y||more.length) return no("The name has one word for each element.",`The 2 elements are ${EL[C.x]} and ${EL[C.y]}.`);
      if([EL[C.y],b].includes(x)&&[IDE[C.x],a].includes(y)) return no("The elements are in the wrong order.","Name the elements in the same order as the formula.");
      if(x!==a) return unpre(x,X).n&&unpre(x,X).w===a?no("This name has both a prefix and a Roman numeral.","Use only one of them."):typo(x,a)?almost("Check the spelling of the first element."):no(`Check the name of the first element, ${C.x}.`,`Find ${C.x} on the periodic table.`);
      if(y===EL[C.y]) return no("The second element needs a different ending.",`Remove the ending of ${EL[C.y]}, and add -ide.`);
      if(y!==b) return unpre(y,D).n&&unpre(y,D).w===b?no("This name has both a prefix and a Roman numeral.","Use only one of them."):typo(y,b)?almost("Check the spelling of the second element."):no(`Check the name of the second element, ${C.y}.`,`Remove the ending of ${EL[C.y]}, and add -ide.`);
      if(!stock(C)||v!==stock(C)) return no("The Roman numeral does not match this compound.",use);
      if(digit) return almost("Write the number as a Roman numeral, such as (II)."); if(!R[2]) return almost("Put the Roman numeral in parentheses."); if(R[4]!==b) return almost("The Roman numeral goes right after the name of the first element.");
      return yes(`There ${C.n>1?"are":"is"} ${atoms(C.n,C.x)} and ${atoms(C.k,C.y)}.`); }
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

/* ================= acids ================= */
const ACIDS={HF:"hydrofluoric",HCl:"hydrochloric",HBr:"hydrobromic",HI:"hydroiodic",H2S:"hydrosulfuric",HNO3:"nitric",HNO2:"nitrous",H2SO4:"sulfuric",H2SO3:"sulfurous",H3PO4:"phosphoric",H2CO3:"carbonic",HC2H3O2:"acetic",HClO:"hypochlorous",HClO2:"chlorous",HClO3:"chloric",HClO4:"perchloric"};
const acidOf=w=>Object.keys(ACIDS).find(k=>ACIDS[k]===w), hyd=v=>{ v=v.replace(/^(CH3COO|CH3CO2)H$/,"H$1"); const m=/^H(\d*)(.+)$/.exec(v); if(!m) return null; const a=NEG().find(([k,w])=>m[2]===w||m[2]===`(${w})`); return a?{n:+(m[1]||1),a:a[0],par:m[2][0]==="("}:null; };
const ACID={
  is:f=>/\(aq\)$/.test(f)&&f.slice(0,-4) in ACIDS,
  of(f){ const c=f.slice(0,-4), h=hyd(c); return {kind:"acid",f,core:c,n:h.n,a:h.a,qa:POLY[h.a]?POLY[h.a][0]:MONO[h.a],name:ACIDS[c]+" acid"}; },
  rule(C){ const n=ionName(C.a); return /ide$/.test(n)?`A negative ion that ends in -ide gives hydro-, then -ic acid.`:/ate$/.test(n)?`A negative ion that ends in -ate gives an acid that ends in -ic.`:`A negative ion that ends in -ite gives an acid that ends in -ous.`; },
  formula(C,v){ const h=hyd(v), L=`${ACID.rule(C)} This acid has the ${ionName(C.a)} ion, ${ion(C.a,C.qa)}.`, bal=`Each hydrogen ion is ${ion("H",1)}, and ${ionName(C.a)} is ${ion(C.a,C.qa)}.`;
    if(!h){ const S=syms(v), need=syms(C.core), odd=S.find(s=>!need.includes(s)); if(!S.includes("H")) return no("The formula of an acid has hydrogen in it.","Hydrogen is written first."); if(odd) return no(`${odd} is the symbol for ${EL[odd]}, which is not in this acid.`,L); return v[0]!=="H"?no("Hydrogen is written first in the formula of an acid.",L):no("The formula of the negative ion is not right.",L); }
    if(h.a!==C.a){ const q=POLY[h.a]?POLY[h.a][0]:MONO[h.a], k=Object.keys(ACIDS).find(x=>hyd(x).a===h.a); return no(`${ion(h.a,q)} is ${ionName(h.a)}${k?`, which is in ${ACIDS[k]} acid`:""}.`,L); }
    if(h.n!==C.n) return no("The charges do not add up to zero with this number of hydrogen ions.",bal); if(h.par) return almost("Parentheses are only needed when there is more than 1 of a polyatomic ion."); return yes(`${C.n>1?`${C.n} ${ion("H",1)} ions cancel`:`1 ${ion("H",1)} ion cancels`} the charge of ${ion(C.a,C.qa)}.`); },
  name(C,t){ const want=ACIDS[C.core], n=ionName(C.a), L=`The negative ion is ${n}, ${ion(C.a,C.qa)}. ${ACID.rule(C)}`, w=t.replace(/ ?\bacid\b ?/,"").trim();
    if(w===want||C.a==="C2H3O2"&&w==="ethanoic") return /\bacid$/.test(t)?yes(ACID.rule(C)):almost("The name of an acid ends with the word acid.");
    if(/^(di|tri)?hydrogen /.test(t)) return no("The (aq) shows that this compound is dissolved in water, so it is named as an acid.",L);
    if(w===n||w===`hydro${n}`||/(ide|ate|ite)$/.test(w)) return no("The name of the negative ion changes in the name of an acid.",L);
    const all=Object.values(ACIDS), other=acidOf(w); if(other) return no(`${cap(w)} acid is ${sub(other)}.`,L);
    if(/u?s$/.test(w)&&/ic$/.test(want)) return no(/^hydro/.test(w)||!/^hydro/.test(want)?"The ending -ous is only for a negative ion that ends in -ite.":"The beginning and the ending of the name are not right.",L);
    if(w.replace(/ /g,"")===want) return almost("Check the spaces in the name."); if(all.every(x=>x===want||dist(w,x)>dist(w,want))&&dist(w,want)<=(want.length>8?2:1)) return almost("Check the spelling of the acid.");
    if(/^hydro/.test(w)&&POLY[C.a]) return no("Hydro- is only for an acid with a negative ion that ends in -ide.",L);
    if(!/^hydro/.test(w)&&!POLY[C.a]) return no("The beginning of the name is not right.",L);
    return no("This name does not match the negative ion in the acid.",L); },
  work:C=>[`The negative ion is ${ion(C.a,C.qa)}, ${ionName(C.a)}.`,ACID.rule(C),`The charges cancel: ${C.n}(+1) + 1(−${-C.qa}) = 0`,`<b>${sub(C.f)}</b> is <b>${C.name}</b>.`] };

/* ================= organic molecules: the rules, pictures and steps of naming.js ================= */
const ORG=()=>AS.ORG, NM=()=>AS.NAMING, COUNT=["","one carbon","two carbons","three carbons","four carbons","five carbons","six carbons","seven carbons","eight carbons","nine carbons","ten carbons"], STEMS=/meth(?!yl|oxy)|eth(?!yl|oxy|er)|prop(?!yl)|but(?!yl)|pent|hex|hept|oct|non|dec/;
const ENDS={acid:"an organic acid, and its name ends in -oic acid",ester:"an ester, and its name ends in -oate",amide:"an amide, and its name ends in -amide",ald:"an aldehyde, and its name ends in -al",ketone:"a ketone, and its name ends in -one",alcohol:"an alcohol, and its name ends in -ol",amine:"an amine, and its name ends in -amine"};
/* names that are used outside of class, and the parts that real names are made of */
const USED={"CC(C)CC":["isopentane"],"C=CC":["propylene"],"CC(O)C":["isopropanol","isopropyl alcohol","rubbing alcohol"],"CC(=O)O":["acetic acid","vinegar"],"CCC(C)=O":["methyl ethyl ketone","ethyl methyl ketone"],"CC(=O)OC":["methyl acetate"],CCOCC:["ether"],CCN:["ethylamine","ethyl amine","aminoethane"],CCCCl:["propyl chloride"]};
const REAL=/^(?:di|tri|tetra|iso|cyclo|meth|eth|prop|but|pent|hex|hept|oct|non|dec|yl|[aey]n(?=ol|al|one|oic|oate|amine|amide|e)|ol|al|one|oic|acid|oate|amine|amide|ether|ketone|alcohol|chloride|chloro|bromo|fluoro|iodo|hydroxy|oxy|amino|e$|\s)+$/;
const ORGANIC={
  is:f=>f.startsWith("org:"),
  of(f){ const smi=f.slice(4), Q=NM().look(smi); return {kind:"organic",f,smi,Q,name:Q.name,show:NM().pic(Q.m,{L:50,fs:18,aria:"The molecule to name"}),draw:true}; },
  name(C,t,raw){ const Q=C.Q, P=NM().parts, a=P.front(P.tidy(String(raw).replace(/[_.]/g,m=>m==="_"?"-":""))), b=P.tidy(Q.name), sq=x=>x.replace(/[\s,-]/g,""), word=x=>x.replace(/[\d,-]+/g," ").trim().replace(/\s+/g," "), who=P.WHO[Q.cls], stemOf=x=>(x.match(STEMS)||[])[0], num=x=>(x.match(/\d+/g)||[]).sort().join();
    if(NM().same(a,Q.name,Q.cls)||C.smi==="CCOCC"&&a==="ethoxyethane") return yes(Q.cls==="ester"?"The -yl part is the chain on the oxygen, and the other part has the C=O.":Q.cls==="ether"?"Both chains on the oxygen are named.":`The parent chain has ${COUNT[Q.path.length]}.`);
    if(sq(a)===sq(b)||sq(a)===sq(P.tidy(ORG().altName(Q.name)))) return almost(a.replace(/ /g,"")===b.replace(/ /g,"")?"Check the spaces in the name.":"Commas go between numbers, and hyphens go between a number and a word.");
    if((USED[C.smi]||[]).includes(a)) return almost("That is a common name. Write the name that follows the naming rules.");
    if(/^\(?(cis|trans|e|z)\)?-/.test(a)&&NM().same(a.replace(/^\(?(cis|trans|e|z)\)?-/,""),Q.name,Q.cls)) return almost("This drawing does not show cis or trans, so leave that part out.");
    { const x=word(a), y=word(b), d=dist(x,y); if(d&&d<=(y.length>9?2:1)&&!REAL.test(x)) return almost("Check the spelling of the name."); }
    if(Q.cls==="ether"){ const G=P.groups(a.replace(/ether/,"")).L.map(x=>x.trim()).sort().join(), W=Q.sides.map(s=>s.name).sort().join(); return !/ether$/.test(a)?no("The last word of the name tells what kind of molecule this is.","There is an O between two carbons, so this is an ether."):G!==W?no("Check the chains on the two sides of the oxygen.","Each chain ends in -yl. Count the carbons in each one."):no("The parts are right, but they are not put together correctly.","Use di- when both chains are the same."); }
    if(Q.cls==="ester"){ const [x,y]=a.split(" "); if(!y) return no("The name of an ester has two words.","The first word is the chain on the –O–, and it ends in -yl."); if(!/oate$/.test(y)) return no("The ending of the name does not fit this molecule.",`This is ${ENDS.ester}.`); if(y!==Q.parent) return no("Check the chain that has the C=O.","Count its carbons, and include the carbon of the C=O."); return no("Check the chain on the other side of the –O–.","Count its carbons, and end its name in -yl."); }
    const core=a.replace(P.GRP,"").replace(/[\d,-]/g,"").replace(/^(di|tri)(?=[a-z])/,"").trim(), st=stemOf(core), G=P.groups(a), W=P.groups(b), names=g=>g.L.map(x=>x.replace(/^\d*\s/,"")).sort().join();
    if(!st) return no("The name has no parent chain that matches the number of carbons.",`Find the longest chain of carbons${who&&Q.cls!=="halide"?` with the ${who}`:""}, and count it.`);
    if(st!==Q.stem) return no(`${cap(st)}- means ${COUNT[ORG().PRE.indexOf(st)]}, which does not match the parent chain.`,`Find the longest chain of carbons${who&&Q.cls!=="halide"?` with the ${who}`:""}. It can turn a corner.`);
    const tail=x=>x.replace(st,""); if(core!==P.tidy(Q.parent)){ if(dist(tail(core),tail(Q.parent))===1&&!/^(an|en|yn)(e|ol|al|one|amine|amide|oic acid)?$/.test(tail(core))) return almost("Check the spelling of the ending."); return no("The ending of the name does not fit this molecule.",ENDS[Q.cls]?`This is ${ENDS[Q.cls]}.`:"Use -ane for only single bonds, -ene for a double bond and -yne for a triple bond."); }
    if(names(G)!==names(W)) return no(G.L.length<W.L.length?"Something attached to the parent chain is missing from the name.":G.L.length>W.L.length?"The name has more branches than the molecule.":"Check the name of what is attached to the parent chain.",Q.cls==="halide"?"Use fluoro-, chloro-, bromo- or iodo- for a halogen.":"Count the carbons in each branch. Its name ends in -yl."); if(G.bad) return no(G.bad.replace(/<\/?b>/g,""));
    if(num(a)!==num(b)) return no(num(a)?"The words are right, but a number is not.":"The words are right, but the name needs a number to show the position.",who&&Q.cls!=="halide"?`The number shows which carbon has the ${who}. Count from the end that is closer to it.`:Q.multi[0]?`The number shows where the ${Q.multi[0].o===3?"triple":"double"} bond starts. Count from the end that is closer to it.`:`The number shows which carbon has the ${Q.cls==="halide"?"halogen":"branch"}. Count from the end that is closer to it.`); return no("The parts are right, but they are not in the correct order.","Write the branches first, and then the parent chain."); },
  formula:()=>wait("Draw the molecule on the board."),
  work(C){ return NM().steps({smi:C.smi}).map(([w,h])=>h); } };

/* ================= the ions that students write first ================= */
const readIon=(v,first)=>{ v=plain(v); const L=[first,...Object.keys(POLY),...Object.keys(MONO),...Object.keys(EL)].filter(Boolean); for(const k of L) for(const w of [k,...(ALSO[k]||[])]) for(const x of [w,`(${w})`]) if(v.startsWith(x)){ const m=/^\^?(\d?)\^?([+-])$|^\^?([+-])\^?(\d?)$/.exec(v.slice(x.length)); if(m) return {k,q:+(m[1]||m[4]||1)*((m[2]||m[3])==="+"?1:-1)}; if(v===x) return {k,q:0}; } return null; };
function gradeIons(C,S){ for(const [box,k,q,word] of [["p",C.c,C.q,"positive"],["n",C.a,C.qa,"negative"]]){ const t=String(S[box]||"").trim(); if(!t) continue; const r=readIon(t,k), nm=ionName(k), bad=(...a)=>Object.assign(no(...a),{field:box});
    const where=POLY[k]?`${cap(nm)} is a polyatomic ion, so it has its own formula and charge.`:C.vary&&box==="p"?"In a name, the Roman numeral is the charge. In a formula, find the charge from the negative ion.":GROUP[k]?`${cap(EL[k])} is in Group ${GROUP[k]} of the periodic table. Use its group to find the charge.`:`${cap(EL[k])} forms only one ion. Look up its charge.`;
    if(!r) return bad(`The ${word} ion is not written as a formula with a charge.`,"Write the symbol first and then the charge, such as the 2+ in Ca2+."); if(r.k===k&&!r.q) return Object.assign(almost(`The ${word} ion needs its charge.`),{field:box});
    if(r.k!==k){ if(r.k===(box==="p"?C.a:C.c)) return Object.assign(almost("The positive ion goes in the first box, and the negative ion goes in the second."),{field:box}); return bad(`The ${word} ion is not ${sub(r.k)}.`,where); }
    if(r.q!==q) return bad(Math.sign(r.q)!==Math.sign(q)?`The ${word} ion has the wrong sign.`:`The size of the charge on ${sub(k)} is not right.`,where); } return null; }

/* ================= grading ================= */
const KINDS=[ACID,ORGANIC,IONIC,COVALENT], memo={}, kindOf=f=>{ const K=KINDS.find(k=>k.is(f)); if(!K) throw new Error("AS.NAMES: no rules for "+f); return K; }, of=f=>memo[f]||(memo[f]=kindOf(f).of(f));
/* the ions come first, because the formula and the name depend on them */
function grade(q,S){ S=S||{}; const C=of(q.f), i=q.ions&&C.kind==="ionic"?gradeIons(C,S):null; if(i) return Object.assign({bad:[]},i); const some=q.ions&&(S.p||S.n); if(some&&!String(S.v||"").trim()) return Object.assign({bad:[]},wait(`The ion${S.p&&S.n?"s are":" is"} right. Now write the ${q.type==="name"?"name":"formula"}.`)); return gradeMain(q,S); }
function gradeMain(q,S){ const C=of(q.f), K=kindOf(q.f), raw=String(S&&S.v||"").trim(), r=()=>{
  if(!raw) return wait(q.type==="name"?"Type the name in the box first.":"Type the formula in the box first.");
  if(q.type==="name"){ const t=oxo(C,tidy(raw)); if((C.kind==="organic"?[]:COMMON[q.f]||[]).includes(t)) return almost("That is a common name. Write the name that follows the naming rules."); if(!/[a-z]{3}/.test(t)) return wait("Write the name in words."); if(C.kind!=="organic"&&plain(raw)===(C.core||q.f)) return wait("That is the formula. Write the name in words."); if((C.vary||C.kind==="covalent")&&/\biiii\b/.test(t)) return almost("The Roman numeral for 4 is IV."); if(C.kind!=="acid"&&C.kind!=="organic"&&/\bacid$/.test(t)) return no("This compound is not an acid.","The formula of an acid starts with hydrogen."); return K.name(C,t,raw); }
  if(C.draw) return K.formula(C);
  const F=C.core||q.f; let v=plain(raw); if(tidy(raw)===tidy(C.name)) return wait("That is the name. Write the formula with symbols."); 
  if(/[a-z]{3}/.test(v)&&v.toLowerCase()!==F.toLowerCase()) return wait("Write the formula with symbols.");
  if(/[+^-]/.test(v)) return almost("Leave the charges out of the finished formula.");
  if(/^\d/.test(v)) return no("A number in front is a coefficient. It is not part of the formula.","Write only symbols and subscripts.");
  if((v.match(/\(/g)||[]).length!==(v.match(/\)/g)||[]).length) return almost("One of the parentheses is missing.");
  const O0=x=>x.replace(/0/g,"O"), Il=x=>x.replace(/I/g,"l"); if(v!==F&&O0(v)===O0(F)) return almost("The letter O and the number 0 look alike. Check which one you typed."); if(v!==F&&Il(v)===Il(F)) return almost("A capital I and a lowercase L look alike. Check which one you typed.");
  if(C.vary&&v.startsWith(C.c)&&(/\([IV]+\)/.test(v)||C.a!=="I"&&/^[IV]{2,}/.test(v.slice(C.c.length)))) return almost("The Roman numeral is only for the name. Leave it out of the formula.");
  if(v===`(${F})`) return almost("Parentheses are only for polyatomic ions.");
  if(TOK.test(v)&&/(?!OO)([A-Z][a-z]?)\1(?![a-z])/.test(v)) return no("Write each symbol once.","A subscript shows how many atoms or ions there are.");
  const same=v.toLowerCase()===F.toLowerCase()&&v!==F, real=TOK.test(v)&&syms(v).every(s=>EL[s]);
  if(same) return (real?no:almost)("Check the capital letters. The first letter of a symbol is a capital letter, and the second is lowercase."); if(/^[a-z]/.test(v)) return almost("A symbol starts with a capital letter.");
  if(!TOK.test(v)) return no("This is not written with symbols and subscripts.","Each symbol is 1 capital letter, sometimes with 1 lowercase letter after it."); const bad=syms(v).find(s=>!EL[s]); if(bad) return no(`There is no element with the symbol ${bad}.`,"Find each symbol on the periodic table.");
  const one=v.replace(/(?<=[A-Za-z)])1(?!\d)/g,""); if(one!==v){ const g=K.formula(C,one); return g.ok?almost("A subscript of 1 is not written."):g; }
  return K.formula(C,v); };
  return Object.assign({bad:[]},r()); }
const build=q=>({v:q.type==="name"?of(q.f).name:of(q.f).core||q.f});
const figure=(S,q)=>{ styles(); return `<ol class="nmb-work">${kindOf(q.f).work(of(q.f)).map(t=>`<li>${t}</li>`).join("")}</ol>`; };
const sig=S=>[S&&S.v,S&&S.p,S&&S.n].map(x=>String(x||"").trim().toLowerCase().replace(/\s+/g," ")).join("|");

/* ================= the board ================= */
const CSS=`.nmb .ldb-main.solo{grid-template-columns:minmax(0,1fr)}.nmb-f{white-space:nowrap}.nmb-stage{display:grid;justify-items:center;align-content:center;gap:20px;min-height:220px;padding:26px 18px;color:var(--ink)}
.nmb-given{font-size:34px;line-height:1.25;font-weight:600;text-align:center;overflow-wrap:anywhere}.nmb-given.words{font-size:28px}.nmb-in{display:grid;justify-items:center;gap:6px;width:100%;margin:0;font-size:16px;font-weight:600;color:var(--ink)}
.ldb .nmb-in input{width:min(100%,440px);height:54px;margin:0;padding:0 14px;border:2px solid #7d8a92;border-radius:8px;background:#fff;color:var(--ink);text-align:center;font:600 24px/1.2 "InterSupSub","Inter",Arial,sans-serif;box-shadow:none}.ldb .nmb-in input.f{width:min(100%,300px);font-size:28px}.ldb .nmb-in input:focus{outline:3px solid #a9dfea;outline-offset:0;border-color:#1f8fa8}.ldb .nmb-in input.no{border-color:#c40000;background:#fde8e8}.ldb .nmb-in input.ask{border-color:#b26a00;background:#fff4d6}.ldb .nmb-in input.ok{border-color:#00843c;background:#e3f6ea}
.nmb .ldb-bar{flex:none}.nmb .ldb-bar.ask{background:#fff4d6;color:#8a4b00;font-weight:600}
.nmb .ldb-board{position:relative}.nmb .nmb-ring::before{left:-94px;top:-94px;width:188px;height:188px}.nmb .nmb-ring svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.nmb .nmb-ring button:disabled{cursor:default}.nmb .nmb-ring button:not(.mid):disabled{color:#a3b5bc;background:#fff;border-color:var(--line)}
.nmb-seg{display:inline-flex;flex-wrap:wrap;gap:2px;padding:2px;border:1.5px solid var(--line);border-radius:10px;background:#fff}.nmb-seg button{height:34px;padding:0 14px;border:2px solid transparent;border-radius:7px;background:transparent;color:var(--ink);font-weight:600}.nmb-seg button:hover{background:#e7f6f9}.nmb-seg button[aria-pressed=true]{background:#cdeaf3;border-color:#0e5f72}
.nmb-ions{display:flex;flex-wrap:wrap;justify-content:center;gap:12px 20px;width:100%}.nmb-ions .nmb-in{width:150px}.ldb .nmb-ions .nmb-in input{width:150px;height:46px;font-size:22px}.nmb-given svg{display:block;max-width:100%;height:auto;margin:auto}.nmb-how{height:38px;padding:0 16px;border:2px solid var(--teal);border-radius:8px;background:#fff;color:#0e5f72!important;font-weight:600!important}.nmb-how:hover{background:#e7f6f9}
.nmb-steps{border:1.5px solid var(--line);border-radius:12px;background:#fff;padding:6px;margin-top:14px}.nmb-steps .score-chip{display:none}.nmb .nmb-draw .ldb-q[data-r="top"]{display:none!important}.nmb .nmb-molname{color:var(--ink);padding:4px 0 14px}.nmb .nmb-steps .btn:not(.ghost){color:#fff}.nmb-draw .lab-b.ob{padding:0;background:none}.nmb-draw .orb-read:empty{display:none}
.nmb-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px 12px}.nmb-top .nmb-seg button{padding:0 11px}.nmb-seg button{position:relative}.nmb-seg button.done{color:#00702f}.nmb-seg button.done::after{content:"\\2713";position:absolute;right:0;top:-3px;color:#00843c;font-size:13px;font-weight:700}.nmb-row{display:flex;justify-content:space-between;align-items:center;gap:10px}.nmb-over{flex:none;height:38px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:#0e5f72!important;font-weight:600!important;text-decoration:underline;text-underline-offset:3px}.nmb-over:hover{background:#e7f6f9}.nmb-over[aria-pressed=true]{background:#cdeaf3;text-decoration:none}.nmb-acts{display:flex;flex:none;gap:4px}.nmb-ans{border:1.5px solid var(--line);border-radius:12px;padding:14px 18px;background:#fff;color:var(--ink)}.nmb-ans>b{display:block;margin-bottom:6px}.ldb ol.nmb-work{margin:0;padding:0;list-style:none;display:grid;gap:6px;font-size:18px;line-height:1.45}.nmb-work li{margin:0;padding:0}.nmb-work li::before{content:none}.nmb-p{color:#005ea3}.nmb-n{color:#c40000}.nmb-work li:last-child{font-size:20px}
@media (max-width:600px){.nmb-stage{min-height:190px;padding:20px 12px}.nmb-given{font-size:30px}.nmb-given.words{font-size:24px}.nmb .ldb-q{display:flex!important;justify-content:space-between;align-items:center;gap:8px;flex-wrap:nowrap!important}.nmb .ldb-q>*{flex:0 1 auto}.nmb .ldb-check{flex:none;padding-left:16px;padding-right:16px}.nmb-seg{width:100%}.nmb-top .nmb-seg button{flex:1 0 auto;padding:0 6px;font-size:15px;white-space:nowrap}.nmb-top [data-g="dir"] button{padding:0 3px!important;flex:1 1 0!important}.nmb-ions{flex-wrap:nowrap;gap:12px}.nmb-ions .nmb-in{width:auto;flex:1 1 0;min-width:0}.ldb .nmb-ions .nmb-in input{width:100%}.nmb-row{position:relative}.nmb-row:has(.nmb-miss:not([hidden])){flex-wrap:wrap;justify-content:flex-end}.nmb-row:has(.nmb-miss:not([hidden])) .ldb-nav{flex:1 1 100%}.nmb-row:not(:has(.nmb-miss:not([hidden]))) .nmb-re{position:absolute;right:0;bottom:0;padding:0 4px}.nmb-miss{margin-left:auto}.nmb .ldb-nav{display:flex;flex-wrap:wrap}.nmb .ldb-nav button{flex:0 0 38px;height:38px}.nmb .ldb-bar{flex-wrap:wrap}.nmb .ldb-tools{margin-left:auto}}`;
function styles(){ if(typeof document==="undefined"||document.getElementById("nmb-css")) return; const s=document.createElement("style"); s.id="nmb-css"; s.textContent=CSS; document.head.append(s); }
/* drawing-ok: small icons for the buttons */
const IC={undo:'<path d="M8 5 4 9l4 4"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',redo:'<path d="m16 5 4 4-4 4"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',bin:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',par:'<path d="M8.5 4c-3.300 4.500-3.300 11.500 0 16M15.500 4c3.300 4.500 3.300 11.500 0 16"/>',check:'<path d="m5 12.500 4.500 4.500L19 7.500"/>'};
const ib=(k,l)=>`<button type="button" data-tok class="ldb-ib" data-act="${k}" aria-label="${l}" title="${l}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg></button>`;
/* numbers and charges take their place while students type. The rules are in autoformat.js */
const live=v=>globalThis.ChemFmt.ionFormat(v);
function pad(host,o){ styles(); host.classList.add("ldb","nmb"); const q=o.q, C=of(q.f); if(C.draw&&q.type==="formula") return drawing(host,o,C);
  const nm=q.type==="name", org=C.kind==="organic", ionic=!!q.ions&&C.kind==="ionic", HELP=ionic?`You can write the ions first. Type the whole ${nm?"name":"formula"}, and then press Check.`:nm?"Type the whole name, and then press Check.":"Type the whole formula, and then press Check. Numbers become subscripts as you type.";
  const box=(k,l,c,fm)=>`<label class="nmb-in">${l}<input type="text" data-k="${k}" class="${c}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="${k==="v"?"done":"next"}" data-nomath ${k==="v"?"data-main":""} ${fm?"data-live":""} data-nofmt></label>`;
  host.innerHTML=`<div class="ldb-main solo"><div class="ldb-board"><div class="nmb-stage"><div class="nmb-given${nm?"":" words"}">${nm?C.show||sub(q.f):C.name}</div>${ionic?`<div class="nmb-ions">${box("p","Positive ion","i",1)}${box("n","Negative ion","i",1)}</div>`:""}${box("v",nm?"Name":"Formula",nm?"n":"f",!nm)}${org&&NM()?'<button type="button" data-tok class="nmb-how" aria-expanded="false">Name it in steps</button>':""}</div><div class="ldb-ring nmb-ring" role="menu" aria-label="Quick menu" hidden></div><div class="ldb-bar"><div class="ldb-foot" role="status" aria-live="polite"></div><div class="ldb-tools">${ib("undo","Undo")}${ib("redo","Redo")}${ib("bin","Clear")}</div></div></div></div><div class="nmb-steps" hidden></div>`;
  const $=s=>host.querySelector(s), I=[...host.querySelectorAll(".nmb-in input")], main=I[I.length-1], bar=$(".ldb-bar"), foot=$(".ldb-foot"), B=[...$(".ldb-tools").children], read=()=>{ const s={}; I.forEach(i=>{ if(i===main||i.value) s[i.dataset.k]=i.value; }); return s; }, same=(a,b)=>JSON.stringify(a)===JSON.stringify(b), blank=s=>!s.v&&!s.p&&!s.n; let past=[], next=[], last, at=main;
  const quiet=()=>{ bar.className="ldb-bar"; foot.textContent=HELP; I.forEach(i=>i.classList.remove("no","ask","ok")); }, btns=()=>{ B[0].disabled=!past.length; B[1].disabled=!next.length; B[2].disabled=blank(read()); }, fill=s=>I.forEach(i=>{ i.value=s&&s[i.dataset.k]||""; }), fire=()=>{ if(o.onChange) o.onChange(read()); };
  const put=s=>{ fill(s); last=read(); quiet(); btns(); fire(); at.focus({preventScroll:true}); };
  fill(o.state); last=read(); I.forEach(i=>{ if(i.dataset.live!=null) i.addEventListener("input",()=>{ const v=i.value, f=live(v), at=i.selectionStart; if(f===v) return; const n=at===v.length?f.length:Math.min(f.length,live(v.slice(0,at)).length); i.value=f; i.setSelectionRange(n,n); });
    i.addEventListener("focus",()=>{ at=i; }); i.addEventListener("input",()=>{ const now=read(); if(same(now,last)) return; past.push(last); if(past.length>200) past.shift(); next=[]; last=now; quiet(); btns(); fire(); });
    i.addEventListener("keydown",e=>{ const z=(e.ctrlKey||e.metaKey)&&!e.altKey&&e.key.toLowerCase(); if(z==="z"||z==="y"){ e.preventDefault(); $(`.ldb-tools [data-act="${z==="y"||e.shiftKey?"redo":"undo"}"]`).click(); return; } if(e.key!=="Enter"||e.isComposing) return; e.preventDefault(); if(e.repeat) return; if(i!==main) I[I.indexOf(i)+1].focus(); else if(o.onEnter) o.onEnter(); });
    /* the cursor stays where the student was typing */ i.addEventListener("mousedown",e=>{ if(e.button===2||e.button===0&&e.ctrlKey){ e.preventDefault(); if(at!==i){ i.focus({preventScroll:true}); i.setSelectionRange(i.value.length,i.value.length); } } }); });
  $(".ldb-tools").addEventListener("click",e=>{ const b=e.target.closest("[data-act]"); if(!b) return; const k=b.dataset.act; if(k==="bin"){ past.push(last); next=[]; put({}); } else { const [a,c]=k==="undo"?[past,next]:[next,past]; if(a.length){ c.push(last); put(a.pop()); } } });
  /* the steps of naming.js, for the same molecule */
  const how=$(".nmb-how"), steps=$(".nmb-steps"); if(how) how.addEventListener("click",()=>{ steps.hidden=!steps.hidden; how.setAttribute("aria-expanded",String(!steps.hidden)); how.textContent=steps.hidden?"Name it in steps":"Close the steps"; if(!steps.hidden&&!steps.firstChild) NM().Game(steps,{list:[C.smi],how:"Do each step on the drawing or type in the box, and then press Check.",onDone:(name,helped)=>{ if(!helped&&!main.value.trim()){ past.push(last); next=[]; put({v:name}); } if(!helped&&o.onEnter) o.onEnter(); else foot.textContent="Now write the whole name in the box."; }}); if(!steps.hidden) steps.scrollIntoView({block:"nearest",behavior:"smooth"}); });
  /* the quick menu: a right-click, or Control and a click. A long press on a phone keeps the phone's own menu, with Paste */
  const ring=$(".nmb-ring"), board=$(".ldb-board"), shut=f=>{ if(ring.hidden) return; ring.hidden=true; ring.innerHTML=""; if(f) at.focus({preventScroll:true}); }, act=k=>{ const a=at.selectionStart, b=at.selectionEnd; shut(true); if(k==="check") return o.onEnter&&o.onEnter(); if(k==="bin"){ past.push(last); next=[]; const s=read(); s[at.dataset.k]=""; return put(s); } if(k!=="par") return $(`.ldb-tools [data-act="${k}"]`).click(); const v=at.value; at.value=v.slice(0,a)+"("+v.slice(a,b)+")"+v.slice(b); at.setSelectionRange(b+1,b+1); at.dispatchEvent(new Event("input",{bubbles:true})); };
  let touch=false; board.addEventListener("pointerdown",e=>{ touch=e.pointerType==="touch"; });
  const away=e=>{ if(!ring.isConnected) document.removeEventListener("pointerdown",away,true); else if(!ring.hidden&&!ring.contains(e.target)) shut(); }; document.addEventListener("pointerdown",away,true);
  board.addEventListener("contextmenu",e=>{ if(touch) return; e.preventDefault(); const r=board.getBoundingClientRect(), x=Math.max(98,Math.min(r.width-98,e.clientX?e.clientX-r.left:r.width/2)), y=Math.max(98,Math.min(r.height-98,e.clientY?e.clientY-r.top:r.height/2)), off={undo:!past.length,redo:!next.length}, v=at.value, l=v?"Remove":"Nothing to remove here";
    ring.style.left=x+"px"; ring.style.top=y+"px"; ring.hidden=false; ring.innerHTML=[["check","Check",0,-62],["par","Parentheses",62,0],["redo","Redo",0,62],["undo","Undo",-62,0]].map(([k,l,a,b])=>`<button type="button" data-tok role="menuitem" data-m="${k}" style="left:${a}px;top:${b}px" aria-label="${l}" title="${l}"${off[k]?" disabled":""}><svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg></button>`).join("")+`<button type="button" data-tok role="menuitem" data-m="${v?"bin":"x"}" class="mid" style="left:0;top:0${v?"":";color:#a3b5bc"}" aria-label="${l}" title="${l}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC.bin}</svg></button>`; });
  ring.addEventListener("click",e=>{ const b=e.target.closest("[data-m]"); if(!b) return; if(b.dataset.m==="x") shut(true); else act(b.dataset.m); }); host.addEventListener("keydown",e=>{ if(e.key==="Escape") shut(true); });
  quiet(); btns();
  return {get:read,set:s=>{ fill(s); last=read(); past=[]; next=[]; quiet(); btns(); },focus:()=>(host.querySelector(".nmb-ions .no,.nmb-ions .ask")||main).focus({preventScroll:true}),
    say(c,t,bad,ok,field){ quiet(); bar.className="ldb-bar "+c; foot.innerHTML=t; const cl=c==="good"?"ok":c==="bad"?"no":"ask"; if(field) $(`[data-k="${field}"]`).classList.add(cl); else { main.classList.add(cl); if(ok) I.forEach(i=>{ if(i.value) i.classList.add("ok"); }); } }}; }
/* draw a molecule from its name, on the board of the Organic Molecule Builder. It checks the drawing and names the mistake itself */
function drawing(host,o,C){ host.innerHTML=`<div class="nmb-given words nmb-molname">${C.name}</div><div class="nmb-draw"></div>`; let wrong=0, b, ready=false;
  b=ORG().Builder(host.querySelector(".nmb-draw"),{mode:"target",targets:[{smi:C.smi,name:C.name}],style:"struct",pieces:true,onLose:()=>{ wrong=1; },onChange:()=>{ if(ready&&o.onChange) o.onChange({d:b.get()}); }}); if(o.state&&o.state.d) b.set(o.state.d); ready=true;
  return {get:()=>({d:b.get()}),set:s=>{ if(s&&s.d) b.set(s.d); else b.reset(); },focus:()=>{},say(){},check(){ wrong=0; const ok=!!b.check(); return {ok,wrong,bad:[]}; }}; }

/* ================= sets of questions ================= */
const DIR=[["name","Formula to Name","Structure to Name"],["formula","Name to Formula","Name to Structure"]], ASK=q=>{ return q.type==="name"?"Write the name.":of(q.f).kind==="organic"?"Draw this molecule.":"Write the formula."; };
function quiz(host,sets,o={}){ styles(); const key=o.key||"name-builder", one=!!o.one, PARTS=["d","ok","t","w","a","x"], load=()=>{ let m={}; try{ m=JSON.parse(localStorage.getItem(key))||{}; }catch(e){} if(typeof m!=="object"||Array.isArray(m)) m={}; [...PARTS,"m","pl"].forEach(k=>{ if(!m[k]||typeof m[k]!=="object") m[k]={}; }); return m; };
  /* the practice set: every question with a wrong answer, from all of the sets. mem.m marks them, and mem.pl is the list of this round. A question leaves when it is right with no wrong answer */
  const AG=one?-1:sets.length, BOOK=sets; if(!one) sets=sets.concat({name:"Missed",again:true,get list(){ return mem.pl[dir]||[]; }});
  let mem=load(), full=false, board=null, dir=one?sets[0].type:mem.dir==="formula"?"formula":"name"; const known=f=>BOOK.some(s=>s.list.includes(f)); if(!one) DIR.forEach(([d])=>{ mem.pl[d]=(Array.isArray(mem.pl[d])?mem.pl[d]:[]).filter(known); }); let set=sets[mem.set]&&sets[mem.set].list.length?mem.set:0, cur=(mem.at||{})[set+dir]||0; if(!sets[set].list[cur]) cur=0;
  const Q=()=>({type:dir,f:sets[set].list[cur],ions:!!(set===AG?BOOK.find(s=>s.list.includes(sets[set].list[cur])):sets[set]).ions}), idOf=(f,s=set)=>(s===AG?"again ":"")+dir+" "+f, id=()=>idOf(Q().f), plainId=f=>dir+" "+f;
  const missed=()=>BOOK.flatMap(s=>s.list).filter((f,i,a)=>mem.m[plainId(f)]&&a.indexOf(f)===i);
  /* a round that is not finished goes on, with the newly missed questions at the end. A finished one starts again with what was missed in it */
  const round=()=>{ const now=mem.pl[dir]||[], M=missed(); if(now.some(f=>!mem.ok[idOf(f,AG)])) mem.pl[dir]=now.concat(M.filter(f=>!now.includes(f))); else { now.concat(M).forEach(f=>PARTS.forEach(p=>{ delete mem[p][idOf(f,AG)]; })); mem.pl[dir]=M; } try{ localStorage.setItem(key,JSON.stringify(mem)); }catch(e){} return mem.pl[dir].length; };
  /* another tab may have saved other questions since, so only this question is written over what is stored. When storage is full or turned off, everything stays in this tab */
  const keep=()=>{ if(!full){ const m=load(), k=id(); PARTS.forEach(p=>{ if(mem[p][k]!==undefined) m[p][k]=mem[p][k]; else delete m[p][k]; }); const b=plainId(Q().f); if(mem.m[b]) m.m[b]=1; else delete m.m[b]; if(!one) m.pl=mem.pl; mem=m; } if(set!==AG) mem.from=set; mem.set=set; mem.dir=dir; mem.at=Object.assign({},mem.at,{[set+dir]:cur}); try{ localStorage.setItem(key,JSON.stringify(mem)); full=false; }catch(e){ full=true; } };
  host.classList.add("ldb","nmb"); host.innerHTML=`${one?"":`<div class="nmb-top">${BOOK.length>1?`<div class="nmb-seg" role="group" aria-label="Kind of compound" data-g="set">${BOOK.map((s,i)=>`<button type="button" data-tok data-v="${i}">${s.name}</button>`).join("")}</div>`:""}<div class="nmb-seg" role="group" aria-label="Direction" data-g="dir">${DIR.map(([v,t])=>`<button type="button" data-tok data-v="${v}">${t}</button>`).join("")}</div></div><div class="nmb-row"><nav class="ldb-nav" aria-label="Questions"></nav><div class="nmb-acts"><button type="button" data-tok class="nmb-over nmb-miss" hidden></button><button type="button" data-tok class="nmb-over nmb-re" hidden>Start over</button></div></div>`}<div class="ldb-q"><div><p></p></div><button type="button" data-tok class="ldb-check">Check</button></div><div class="nmb-pad"></div><div class="nmb-ans" hidden></div>`;
  const $=s=>host.querySelector(s), L=()=>sets[set].list;
  const nav=()=>{ const n=$(".ldb-nav"); if(!n) return; if(n.children.length!==L().length) n.innerHTML=L().map((f,i)=>`<button type="button" data-tok data-i="${i}" aria-label="Question ${i+1}">${i+1}</button>`).join(""); [...n.children].forEach((b,i)=>{ b.setAttribute("aria-current",String(i===cur)); b.classList.toggle("done",!!mem.ok[idOf(L()[i])]); }); host.querySelectorAll(".nmb-seg").forEach(g=>[...g.children].forEach(b=>{ const S=g.dataset.g==="set"; b.setAttribute("aria-pressed",String(b.dataset.v===String(S?set:dir))); if(S){ const all=sets[+b.dataset.v].list.every(f=>mem.ok[plainId(f)]); b.classList.toggle("done",all); b.title=all?"Every question in this set is done":""; } else b.textContent=DIR.find(d=>d[0]===b.dataset.v)[of(Q().f).kind==="organic"?2:1]; })); const c=missed().length, pm=$(".nmb-miss"); pm.hidden=!c&&set!==AG; pm.textContent=`Practice missed${c?` (${c})`:""}`; pm.setAttribute("aria-pressed",String(set===AG)); const v=$(".nmb-re"); v.hidden=!gone&&!L().some(f=>PARTS.some(p=>mem[p][idOf(f)]!==undefined)); v.textContent=gone?"Undo":"Start over"; v.title=gone?"Bring the answers back":"Clear the answers of this set"; };
  /* Start Over clears this set in this direction. Until the next change, the same button brings everything back */
  let gone=null; const wipe=()=>{ if(!full) mem=load(); if(gone){ L().forEach(f=>PARTS.forEach(p=>{ const k=idOf(f); if(gone[p][k]!==undefined) mem[p][k]=gone[p][k]; })); gone=null; } else { gone=JSON.parse(JSON.stringify(mem)); L().forEach(f=>PARTS.forEach(p=>{ delete mem[p][idOf(f)]; })); cur=0; } try{ localStorage.setItem(key,JSON.stringify(mem)); }catch(e){} keep(); open(); };
  const answer=()=>{ const m=$(".nmb-ans"), k=id(); m.hidden=!((mem.t[k]||0)>=3||(mem.a[k]||0)>=3); m.innerHTML=m.hidden?"":`<b>One correct answer</b>${figure(null,Q())}`; if(!m.hidden&&of(Q().f).kind==="organic"&&dir==="formula") m.innerHTML=`<b>One correct answer</b><div class="nmb-given">${of(Q().f).show}</div>`; };
  function open(focus){ const n=document.createElement("div"); n.className="nmb-pad"; $(".nmb-pad").replaceWith(n); const k=id(); board=pad(n,{q:Q(),state:mem.d[k],onChange:s=>{ if(gone){ gone=null; nav(); } mem.d[k]=s; if(blankState(s)) delete mem.d[k]; if(mem.ok[k]){ delete mem.ok[k]; nav(); } keep(); },onEnter:()=>check()}); $(".ldb-q p").textContent=o.ask||ASK(Q()); nav(); answer(); if(mem.ok[k]) show(); if(focus) board.focus(); }
  const go=(i,f)=>{ gone=gone&&i===cur?gone:null; if(!full) mem=load(); cur=i; keep(); open(f); }, move=(s,d)=>{ gone=null; if(!full) mem=load(); dir=d; if(s===AG&&!round()) s=0; set=s; cur=(mem.at||{})[set+dir]||0; if(!L()[cur]) cur=0; keep(); open(); };
  /* the next question that is not done yet */
  const after=()=>{ const n=L().length; for(let i=1;i<n;i++) if(!mem.ok[idOf(L()[(cur+i)%n])]) return (cur+i)%n; return -1; };
  /* after the last question of a set, Next opens the questions that were missed, and then the next set that is not done */
  const onward=()=>{ if(one) return null; const nx=after(); if(nx>=0) return {label:"Next",go:()=>go(nx)}; const again=label=>({label,go:()=>{ move(AG,dir); go(Math.max(0,L().findIndex(f=>!mem.ok[idOf(f)]))); }}), from=set===AG?mem.from||0:set; if(set!==AG&&missed().length) return again("Practice missed");
    for(let i=0;i<BOOK.length;i++){ const j=(from+i)%BOOK.length; if(j!==set&&BOOK[j].list.some(f=>!mem.ok[plainId(f)])) return {label:"Next set",go:()=>{ move(j,dir); go(L().findIndex(f=>!mem.ok[idOf(f)])); }}; } return missed().length?again("Practice again"):null; };
  /* a wrong answer puts the question in the practice set. In the practice set, a right answer with no wrong one before it takes it out */
  const mark=(ok,wrong)=>{ if(one) return; const b=plainId(Q().f); if(wrong) mem.m[b]=1; else if(ok&&set===AG&&!mem.t[id()]) delete mem.m[b]; };
  /* a question that was done before opens with its check mark */
  const show=()=>{ if(board.check){ if(board.check().ok){ mem.ok[id()]=1; keep(); } return; } const r=grade(Q(),board.get()); if(r.ok) board.say("good",`<span>Correct. ${r.msg}</span>`,[],true); };
  /* the same wrong answer again is not a new try */
  function check(){ const k=id(); if(board.check){ const r=board.check(); mem.d[k]=board.get(); if(r.ok) mem.ok[k]=1; else { delete mem.ok[k]; mem.t[k]=(mem.t[k]||0)+r.wrong; } mark(r.ok,r.wrong); keep(); nav(); answer(); if(o.onCheck) o.onCheck(r,mem.t[k]||0); return; }
    const S=board.get(), r=grade(Q(),S), s=sig(S); let t=r.msg; mem.d[k]=S; if(r.ok) mem.ok[k]=1; else { delete mem.ok[k]; if(!r.wait){ const p=r.almost?"a":"t", w=r.almost?"x":"w", had=mem[w][k]||[]; if(!had.includes(s)){ mem[w][k]=had.concat(s); mem[p][k]=(mem[p][k]||0)+1; } if(mem.t[k]>1&&r.look) t+=" "+r.look; } } mark(r.ok,!r.ok&&!r.wait&&!r.almost); keep();
    const all=r.ok&&!one&&after()<0; board.say(r.ok?"good":r.wait||r.almost?"ask":"bad",`<span>${r.ok?"Correct.":r.almost?"Almost.":r.wait?"Not yet.":"Not quite."} ${t}${all?" Every question in this set is done.":""}</span>`,[],r.ok,r.field); nav(); answer(); if(o.onCheck) o.onCheck(r,mem.t[k]||0); }
  host.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b||!host.contains(b)||b.closest(".nmb-pad")) return; if(b.matches(".ldb-check")){ check(); /* with a mouse or a keyboard, Enter goes on and typing fixes the answer */ if(e.pointerType!=="touch"){ if(!$(".ldb-foot").closest(".good")) board.focus(); } } else if(b.matches(".nmb-miss")) move(AG,dir); else if(b.matches(".nmb-re")) wipe(); else if(b.dataset.i) go(+b.dataset.i,e.pointerType!=="touch"); else if(b.dataset.v){ const g=b.parentNode.dataset.g; if(g==="set") move(+b.dataset.v,dir); else move(set,b.dataset.v); } });
  open(); if(AS.NEXT&&!one) AS.NEXT(host,{next:onward}); return {check,go,move,get pad(){ return board; },grade:()=>grade(Q(),board.get())}; }
const blankState=s=>!s||!s.v&&!s.p&&!s.n&&!(s.d&&s.d.atoms&&s.d.atoms.length);
const ask=(host,q,o={})=>quiz(host,[{list:[q.f],type:q.type||"name",ions:q.ions}],Object.assign({one:true,key:"name-"+(q.type||"name")+"-"+q.f,ask:q.ask},o));

AS.NAMES={live,quiz,ask,pad,grade,build,figure,of,sig,add:K=>{ KINDS.unshift(K); },
  /* real compounds, from easier to harder. Every one is used in both directions */
  SETS:[
   {name:"Ionic",ions:true,list:["NaCl","MgO","CaCl2","K2O","AlCl3","Na2S","BaF2","ZnS","Li3N","AgBr","Mg3N2","Al2O3"]},
   {name:"Roman Numerals",ions:true,list:["FeCl2","CuO","FeCl3","NiO","Cu2O","SnF2","PbO2","CoCl2","Fe2O3","SnCl4","MnO2","Cr2O3"]},
   {name:"Polyatomic",ions:true,list:["NaOH","KNO3","NH4Cl","CaCO3","Mg(OH)2","NaHCO3","Cu(NO3)2","KClO3","(NH4)2SO4","NaC2H3O2","Ca3(PO4)2","Al2(SO4)3"]},
   {name:"Covalent",list:["CO2","CO","CCl4","SO3","PCl3","N2O","N2O4","CS2","SF6","P2O5","Cl2O7","P4O10"]},
   {name:"Acids",list:["HCl","HNO3","H2SO4","HF","H3PO4","H2CO3","HNO2","H2S","HC2H3O2","H2SO3","HI","HClO3"].map(f=>f+"(aq)")},
   {name:"Organic",list:["CCC","C=CC","CC(C)CC","CC=CC","CCCCl","CC(O)C","CCC=O","CCC(C)=O","CC(=O)O","CC(=O)OC","CCOCC","CCN"].map(f=>"org:"+f)},
   {name:"Mixed",list:["MgCl2","SCl2","HBr(aq)","Fe(OH)3","N2O3","NH4NO3","PbI2","PCl5","HClO4(aq)","Na3PO4","CuSO4","NaNO2"]}]};
if(AS.SHELL) ["name","formula"].forEach(t=>AS.SHELL.add(t,{level:false,css:"ldb",pad,grade,build,figure,sig:S=>sig(S)}));
})();
