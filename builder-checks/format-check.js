/* Checks autoformat.js, the autoformatter of every text box and every builder: node builder-checks/format-check.js
   Add a page address to also type into the text boxes of every page: node builder-checks/format-check.js http://localhost:8124
   Each line below is what a student types > what it becomes. It is checked typed one key at a time, pasted, and formatted twice. */
globalThis.window=globalThis; require("../autoformat.js"); const F=globalThis.ChemFmt, base=process.argv[2]; let bad=0, n=0; const X=(...a)=>{ bad++; console.log("X",...a); };
const list=s=>s.trim().split("\n").map(l=>l.trim()).filter(l=>l&&!l.startsWith("#")).flatMap(l=>l.split(" | ")).map(x=>x.includes(" > ")?x.split(" > "):[x,x]);
const TEXT=list(`
# formulas, coefficients and parentheses
H2O > H₂O | 2H2O > 2H₂O | C6H12O6 > C₆H₁₂O₆ | Ca(OH)2 > Ca(OH)₂ | 3Ca(OH)2 > 3Ca(OH)₂ | (NH4)2CO3 > (NH₄)₂CO₃ | Al2(SO4)3 > Al₂(SO₄)₃ | K4[Fe(CN)6] > K₄[Fe(CN)₆] | NaCl | CO | Co
# lowercase
h2o > h₂o | co2 > co₂ | fe2o3 > fe₂o₃ | ca(oh)2 > ca(oh)₂ | the co2 in air > the co₂ in air | h2so4 and nh3 > h₂so₄ and nh₃
# ions of one atom
Na+ > Na⁺ | Ca2+ > Ca²⁺ | Al3+ > Al³⁺ | Fe3+ > Fe³⁺ | Fe^3+ > Fe³⁺ | Cu+ > Cu⁺ | Mn7+ > Mn⁷⁺ | Pb4+ > Pb⁴⁺ | Cl- > Cl⁻ | O2- > O²⁻ | S2- > S²⁻ | N3- > N³⁻ | P3- > P³⁻ | O-2 | the O-2 ion > the O²⁻ ion | I-131 | F-18 | S-35 is used > S-35 is used | H+ > H⁺ | Hg22+ > Hg₂²⁺ | Hg2 2+ > Hg₂²⁺ | fe3+ > fe³⁺ | Ca 2+ > Ca²⁺
# ions of more than one atom
NH4+ > NH₄⁺ | H3O+ > H₃O⁺ | OH- > OH⁻ | NO3- > NO₃⁻ | NO2- > NO₂⁻ | CN- > CN⁻ | SCN- > SCN⁻ | ClO- > ClO⁻ | ClO4- > ClO₄⁻ | MnO4- > MnO₄⁻ | HCO3- > HCO₃⁻ | HSO4- > HSO₄⁻ | H2PO4- > H₂PO₄⁻ | C2H3O2- > C₂H₃O₂⁻ | CH3COO- > CH₃COO⁻
CO32- > CO₃²⁻ | SO42- > SO₄²⁻ | SO32- > SO₃²⁻ | S2O32- > S₂O₃²⁻ | C2O42- > C₂O₄²⁻ | CrO42- > CrO₄²⁻ | Cr2O72- > Cr₂O₇²⁻ | HPO42- > HPO₄²⁻ | O22- > O₂²⁻ | PO43- > PO₄³⁻ | AsO43- > AsO₄³⁻ | P2O74- > P₂O₇⁴⁻ | SiO44- > SiO₄⁴⁻ | P3O105- > P₃O₁₀⁵⁻
SO4 2- > SO₄²⁻ | SO4^2- > SO₄²⁻ | SO4-2 > SO₄²⁻ | SO4^-2 > SO₄²⁻ | SO4(2-) > SO₄²⁻ | SO4^(2-) > SO₄²⁻ | so42- > so₄²⁻ | no3- > no₃⁻ | nh4+ > nh₄⁺ | I3- > I₃⁻ | FeSCN2+ > FeSCN²⁺ | UO22+ > UO₂²⁺ | [Cu(NH3)4]2+ > [Cu(NH₃)₄]²⁺ | Cu(NH3)42+ > Cu(NH₃)₄²⁺ | Fe(CN)63- > Fe(CN)₆³⁻ | Al(OH)4- > Al(OH)₄⁻
# acids, bases and hydrates
HNO3(aq) > HNO₃(aq) | H2SO4(aq) > H₂SO₄(aq) | HC2H3O2 > HC₂H₃O₂ | Ba(OH)2(aq) > Ba(OH)₂(aq) | CuSO4*5H2O > CuSO₄·5H₂O | CuSO4.5H2O > CuSO₄·5H₂O | Ba(OH)2*8H2O > Ba(OH)₂·8H₂O
# organic
CH4 > CH₄ | CH3CH2OH > CH₃CH₂OH | CH3(CH2)4CH3 > CH₃(CH₂)₄CH₃ | CH2=CH2 > CH₂=CH₂ | CH3COOH > CH₃COOH | C12H22O11 > C₁₂H₂₂O₁₁ | 2-methylpropane | but-2-ene | –O– | –CO– | C-4
# equations
2H2 + O2 -> 2H2O > 2H₂ + O₂ → 2H₂O | 2H2+O2->2H2O > 2H₂+O₂→2H₂O | Mg+2HCl->MgCl2+H2 > Mg+2HCl→MgCl₂+H₂ | N2 + 3H2 <=> 2NH3 > N₂ + 3H₂ ⇌ 2NH₃ | Zn + Cu2+ -> Zn2+ + Cu > Zn + Cu²⁺ → Zn²⁺ + Cu | Cu2+ + 2e- -> Cu > Cu²⁺ + 2e⁻ → Cu | Fe+3 + SCN- > Fe³⁺ + SCN⁻ | Ag+(aq) + Cl-(aq) -> AgCl(s) > Ag⁺(aq) + Cl⁻(aq) → AgCl(s) | H2+ O2 -> H2O > H₂+ O₂ → H₂O
# nuclear symbols and electron configurations
235/92U > ²³⁵₉₂U | 235 92 U > ²³⁵₉₂U | ^235_92U > ²³⁵₉₂U | 4 2 He > ⁴₂He | 1 0 n > ¹₀n | 0 -1 e > ⁰₋₁e | 0/-1e > ⁰₋₁e | 27 13 Al 3+ > ²⁷₁₃Al³⁺ | C-14 | 238 92 U -> 234 90 Th + 4 2 He > ²³⁸₉₂U → ²³⁴₉₀Th + ⁴₂He | 1s2 2s2 2p6 > 1s² 2s² 2p⁶ | 1s22s22p6 > 1s²2s²2p⁶ | [Ne]3s2 3p4 > [Ne]3s² 3p⁴ | 2p^6 > 2p⁶
# numbers, units and variables
6.02 x 10^23 > 6.02 × 10²³ | 6.02x10^23 > 6.02 × 10²³ | 3.0*10^-5 > 3.0 × 10⁻⁵ | 10^-7. > 10⁻⁷. | cm3 > cm³ | g/cm3 > g/cm³ | m/s2 > m/s² | 0.05 s-1 > 0.05 s⁻¹ | x^2 > x² | P1V1=P2V2 > P₁V₁=P₂V₂ | V1/T1 = V2/T2 > V₁/T₁ = V₂/T₂ | M1V1 = M2V2 > M₁V₁ = M₂V₂ | deltaH = -286 kJ > ΔH = -286 kJ | E = mc^2. > E = mc².
# the careless ways students type
CH3-CH3 > CH₃-CH₃ | CH3-CH2-CH2-CH3 > CH₃-CH₂-CH₂-CH₃ | CH2=CH-CH3 > CH₂=CH-CH₃ | NH2-CH2-COOH > NH₂-CH₂-COOH | CH3–COO–C2H5 > CH₃–COO–C₂H₅ | F3B–NH3 > F₃B–NH₃ | CO2-rich air > CO₂-rich air | U235 | (SO4)2- > (SO₄)²⁻ | (SO4)-2 > (SO₄)²⁻ | (OH)- > (OH)⁻ | (NH4)2 > (NH₄)₂ | SO4 -2 > SO₄²⁻ | PO4 -3 > PO₄³⁻ | Mg +2 | 2e- > 2e⁻ | e^- > e⁻ | 1s^22s^22p^6 > 1s²2s²2p⁶ | 1s^2 2s^2 2p^3 > 1s² 2s² 2p³ | NH3 + H2O <--> NH4+ + OH- > NH₃ + H₂O ⇌ NH₄⁺ + OH⁻ | CuSO4 . 5H2O > CuSO₄·5H₂O | NH3+H2O<->NH4++OH- > NH₃+H₂O⇌NH₄⁺+OH⁻ | Fe2+/Fe3+ > Fe²⁺/Fe³⁺ | [H3O+][OH-] > [H₃O⁺][OH⁻] | [NH3]^2/[N2][H2]^3 > [NH₃]²/[N₂][H₂]³ | Al(H2O)63+ > Al(H₂O)₆³⁺ | 2h2+o2=2h2o > 2h₂+o₂=2h₂o
# parentheses, arrows and sums that touch a power or a charge
(6.02x10^23) > (6.02 × 10²³) | (3x10^8)(5) > (3 × 10⁸)(5) | (1.0x10^-14)/(2.0x10^-3) > (1.0 × 10⁻¹⁴)/(2.0 × 10⁻³) | (1x10-7) > (1 × 10⁻⁷) | Ksp=(1.0x10^-5)^2 > Ksp=(1.0 × 10⁻⁵)² | 6x10^(-5) > 6 × 10⁻⁵
Ag++Cl-->AgCl > Ag⁺+Cl⁻→AgCl | Cu2++2e-->Cu > Cu²⁺+2e⁻→Cu | H++OH-->H2O > H⁺+OH⁻→H₂O | Ba2++SO42-->BaSO4 > Ba²⁺+SO₄²⁻→BaSO₄ | 3Ca2++2PO43-->Ca3(PO4)2 > 3Ca²⁺+2PO₄³⁻→Ca₃(PO₄)₂ | Ca+2+CO3-2->CaCO3 > Ca²⁺+CO₃²⁻→CaCO₃ | 2H2+O2-->2H2O > 2H₂+O₂→2H₂O | 2NO2-->N2O4 > 2NO₂→N₂O₄ | A-->B > A→B | N2 + 3H2 ==> 2NH3 > N₂ + 3H₂ → 2NH₃
235/92U+1/0n->141/56Ba+92/36Kr+3 1/0n > ²³⁵₉₂U+¹₀n→¹⁴¹₅₆Ba+⁹²₃₆Kr+3 ¹₀n | 14/6C->14/7N+0/-1e > ¹⁴₆C→¹⁴₇N+⁰₋₁e | P4+ 5O2 -> P4O10 > P₄+ 5O₂ → P₄O₁₀ | Zn+ Cu2+ -> Zn2+ + Cu > Zn+ Cu²⁺ → Zn²⁺ + Cu | HCl+ NaOH | Ag+ Cl- > Ag⁺ Cl⁻
[NO2]2/[N2O4] > [NO₂]²/[N₂O₄] | [H2]3[N2]/[NH3]2 > [H₂]³[N₂]/[NH₃]² | [Co(NH3)6]3+ > [Co(NH₃)₆]³⁺ | Ca2^+ > Ca²⁺ | HA <-> H+ + A- > HA ⇌ H⁺ + A⁻ | Mg+2 and O-2 are > Mg²⁺ and O²⁻ are | Cu+2(aq) > Cu²⁺(aq) | Mg+2 HCl | O 2-6 | O 2- ion > O²⁻ ion
I got a B+ in chem | a C- and an F | H2O- water > H₂O- water | Na- sodium | No- it is not | Row B3 | Vitamin B12 | H1N1 | C14 | Co60
# left alone
in 1998-2001 | 5-3=2 | I have 2 dogs | PM2.5 | Group 2 | pH 7 | vitamin b12 | SN2 | no | so | he is | Oil A | 3-4 m | a+b | cl2 is 2 words later... > cl₂ is 2 words later... | Fe+3 | m/s-2`);
const ONE=list(`
Fe+3 > Fe³⁺ | Fe 3+ > Fe³⁺ | fe3+ > fe³⁺ | Ca+2 > Ca²⁺ | Cl-1 > Cl⁻ | Cu1+ > Cu⁺ | cl- > cl⁻ | co3-2 > co₃²⁻ | CO3(-2) > CO₃²⁻ | CO3 (2-) > CO₃²⁻ | po4 3- > po₄³⁻ | NH4 + > NH₄⁺ | Hg2+2 > Hg₂²⁺ | c2h3o2- > c₂h₃o₂⁻ | fe2(so4)3 > fe₂(so₄)₃ | n2o5 > n₂o₅ | iron(III) | HCl(aq)`);
const SYM=[["27 13 Al 3+","²⁷\u200b₁₃\u200bAl³⁺"],["19 9 F -","¹⁹\u200b₉\u200bF⁻"],["235 92 U","²³⁵\u200b₉₂\u200bU"],["0 -1 e","⁰\u200b₋₁\u200be"],["56 26 Fe +3","⁵⁶\u200b₂₆\u200bFe³⁺"],["Mg-24","Mg-24"]], CON=list(`1s2 2s2 2p6 > 1s² 2s² 2p⁶ | 1s22s22p6 > 1s² 2s² 2p⁶ | [ne]3s2 > [Ne] 3s² | [Ar]4s23d10 > [Ar] 4s² 3d¹⁰ | 2p^6 > 2p⁶`);
for(const [f,L] of [[F.format,TEXT],[F.ionFormat,ONE],[F.symbol,SYM],[F.config,CON]]) for(const [t,w] of L){ n++; const p=f(t), k=[...t].reduce((v,c)=>f(v+c),""); if(p!==w) X("pasted",t,"gave",p,"wanted",w); if(k!==w) X("typed",t,"gave",k,"wanted",w); if(f(p)!==p) X(t,"changes again",p,f(p)); }
/* every ion of the list, in every way to write its charge */
for(const f in F.IONS) for(const c of F.IONS[f]){ if(/^(N3|VO)$/.test(f)) continue;   // N3- is nitride unless it is written N₃⁻, and VO2+ has two ions
  const q=c[0]==="1"?"":c[0], z=c[1], w=F.ionFormat(f)+(q+z).replace(/./g,x=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[x]||(x==="+"?"⁺":"⁻")); for(const t of [f+q+z,`${f}^${q}${z}`,`${f}(${q}${z})`,...(q?[`${f} ${q}${z}`,f+z+q,`${f}^${z}${q}`]:[]),(f+q+z).toLowerCase()]){ n++; const g=F.ionFormat(t), same=t===t.toLowerCase()&&t!==f+q+z?w.toLowerCase():w; if(g!==same) X("ion",t,"gave",g,"wanted",same); } }
/* typing the name of an isotope or a plain number never loses a digit */
for(const e of F.ELEMENTS) for(const a of [1,2,3,14,35,60,131,238]) for(const s of ["","-"]){ n++; const w=e+s+a, k=F.plain([...w].reduce((v,c)=>F.format(v+c),"")); if(k!==w) X("isotope",w,"gave",k); }
for(const a of ["","-","+"]) for(const b of ["2","0.50","1,000","3/4","100."]) for(const c of ["","+","-","e-3","%"," g"," J"," s"," n"," C"," M","°C"," : 1"]){ n++; const w=a+b+c, k=[...w].reduce((v,c)=>F.format(v+c),""); if(k!==w) X("number",w,"gave",k); }
/* number boxes run ChemFmt.power before the shared format, so the two together are checked too */
for(const [t,w] of [["I-131","I-131"],["F-18","F-18"],["SO42-","SO₄²⁻"],["Cl-","Cl⁻"],["6.02 x 10^23","6.02 × 10²³"],["1.5x10-12","1.5 × 10⁻¹²"],["1.5x10 -3","1.5 × 10⁻³"],["3.2e-14","3.2 × 10⁻¹⁴"],["12.50","12.50"],["-286","-286"],["2^3","2³"]]){ n++; const k=[...t].reduce((v,c)=>F.format(F.power(v+c)),""); if(k!==w) X("number box",t,"gave",k,"wanted",w); }
/* text that is being corrected: a number typed again, a charge changed in the middle */
for(const [t,w] of [["Ca2⁺","Ca²⁺"],["Ca2^+","Ca²⁺"],["SO₄2⁻","SO₄²⁻"],["NO₃⁻","NO₃⁻"],["¹⁴₆","14/6"],["¹⁴₆N","14/6N"],["Cl⁻→","Cl⁻→"],["O²⁻→","O²⁻→"],["1 × 10⁻^-5","1 × 10⁻⁵"]]){ n++; if(F.format(t)!==w) X("corrected",t,"gave",F.format(t),"wanted",w); }
/* random keys never break it */
{ const K="H2O+-^()[]3 4xCa.e/10_>=<·²⁺₂N"; for(let i=0;i<20000;i++){ let t=""; for(let j=0;j<12;j++) t+=K[Math.random()*K.length|0]; n++; try{ F.ionFormat(t); F.html(t,{fractions:true}); const a=F.format(t); if([...a].filter(c=>/[A-Za-z]/.test(c)).join("")!==[...t].filter(c=>/[A-Za-z]/.test(c)).join("").replace(/x(?=10)/g,"")&&!/x/.test(t)) X("letters lost in",t,a); }catch(e){ X("error for",t,e.message); } } }
console.log(n,"checks of the formatter,",bad,"to look at");
if(base) (async()=>{ const {chromium}=require("playwright"), fs=require("fs"), b=await chromium.launch(), P=fs.readdirSync(__dirname+"/..").filter(f=>f.endsWith(".html")&&/autoformat\.js/.test(fs.readFileSync(__dirname+"/../"+f,"utf8"))), all=P.length, WAYS=["2Fe2(SO4)3 x 10^3","so42- CO3-2","235 92 U"]; let boxes=0;
  await Promise.all(Array.from({length:6},async()=>{ const c=await b.newContext({viewport:{width:1100,height:900},reducedMotion:"reduce"}), p=await c.newPage(); let f="", E=[]; p.on("pageerror",e=>E.push(e.message)); p.setDefaultTimeout(4000); while(f=P.shift()){ E=[]; try{ await p.goto(base+"/"+f,{waitUntil:"load",timeout:30000}); const r=await p.evaluate(async W=>{ const out=[], I=[...document.querySelectorAll("input[type=text],input:not([type]),textarea")].filter(e=>e.getClientRects().length&&!e.disabled&&!e.readOnly).slice(0,25); for(const el of I){ const was=el.value, off=!!el.closest("[data-nofmt],.nofmt"); for(const w of W){ if(!el.isConnected) break; if(el.maxLength>0&&el.maxLength<w.length+6) continue; el.focus(); el.value=""; for(const k of w){ const s=el.selectionStart??el.value.length; el.setRangeText(k,s,s,"end"); el.dispatchEvent(new InputEvent("input",{bubbles:true,data:k,inputType:"insertText"})); } const one=/name-builder/.test(location.pathname); if(off) continue; const want=one?ChemFmt.ionFormat(w):ChemFmt.format(w); if(el.isConnected&&el.value!==want) out.push((el.id||el.className||el.name)+": "+w+" gave "+el.value); } if(el.isConnected){ el.value=was; el.dispatchEvent(new Event("input",{bubbles:true})); } } return {n:I.length,out}; },WAYS); boxes+=r.n; r.out.slice(0,3).forEach(x=>X(f,x)); }catch(e){ X(f,e.message.split("\n")[0]); } E.slice(0,2).forEach(e=>X(f,"error",e)); } await c.close(); }));
  await b.close(); console.log(all,"pages,",boxes,"text boxes,",bad,"to look at"); process.exitCode=bad?1:0; })(); else process.exitCode=bad?1:0;
