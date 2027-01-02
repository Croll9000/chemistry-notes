/* autoformat.js: the one autoformatter of the website. It puts subscripts, charges, powers, nuclear symbols, arrows and fractions in place while students type.
   Every page loads it before site.js. It needs no other file, so the checks can load it in Node too.
   New rules go here, so that every text box and every builder gets them. The list of what it can do is in builder-checks/format-check.js.

   WHO USES IT
   text boxes on every page   ChemFmt.format changes the text of the box
   naming builder             ChemFmt.ionFormat, for a box that holds one formula or one ion
   equation builder           ChemFmt.tail and ChemFmt.ion find the charges. answer-builders.js reads the rest of the equation
   calculation builder        ChemFmt.roles formats the formulas. math-line.js reads the calculation: what is above and below each line, and what can be graded

   ChemFmt.format(text)     H2O -> H₂O   SO42- -> SO₄²⁻   6.02 x 10^23 -> 6.02 × 10²³   235/92U -> ²³⁵₉₂U   1s2 2s2 -> 1s² 2s²   -> -> →
   ChemFmt.formula, power, degree, unit   boxes that hold only a formula, a number, or a unit. ChemFmt.live(box, ChemFmt.formula) formats a box and keeps the cursor in place
   ChemFmt.symbol(text)     one nuclear symbol: 19 9 F - -> ¹⁹₉F⁻     ChemFmt.config(text)  one electron configuration: 1s22s1 -> 1s² 2s¹
   ChemFmt.ionFormat(text)  one formula or ion. It also takes lowercase letters, and a charge in any order: Fe+3, SO4(2-), so4 2-
   ChemFmt.plain(text)      the same text in plain typing. format(plain(x)) is the same as format(x)
   ChemFmt.html(text)       safe HTML with <sub> and <sup>. With {fractions:true}, (25.0 g)/(18.02 g/mol) is a stacked fraction. Units like g/mol stay on the line
   ChemFmt.ion(text)        finds the charge: {b: end of the formula, q0, q1: where the charge is, n: its number, z: its sign}, or null
   ChemFmt.roles(text)      {r: "" plain, "b" subscript or "p" superscript for each character, hid: characters that are not shown}
   ChemFmt.attach(el, o)    formats one box. o.live: fractions stack in the box while students type
   A box with data-nofmt, or the class nofmt, is never changed.

   Capital letters are never corrected. Writing Co or CO is for the student to get right. */
(function(){
"use strict";
  const EL=("H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe "+
    "Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr "+
    "Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og").split(" ");
  const Z={}; EL.forEach((s,i)=>Z[s]=i+1); Object.assign(Z,{e:-1,n:0,p:1,"β":-1,"α":2,"γ":0});
  const SUB="₀₁₂₃₄₅₆₇₈₉", SUP="⁰¹²³⁴⁵⁶⁷⁸⁹";
  const sub=d=>String(d).replace(/[0-9]/g,c=>SUB[c]).replace(/-/g,"₋").replace(/\+/g,"₊");
  const sup=d=>String(d).replace(/[0-9]/g,c=>SUP[c]).replace(/[-−]/g,"⁻").replace(/\+/g,"⁺");
  const SUPC="⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻", SUBC="₀₁₂₃₄₅₆₇₈₉₊₋";
  const unS=c=>{ const i=SUPC.indexOf(c); return i<10?String(i):i===10?"+":"-"; };
  const unB=c=>{ const i=SUBC.indexOf(c); return i<10?String(i):i===10?"+":"-"; };
  /* a word starts at the beginning or after a character that is not a letter, a digit or "." */
  const GAP="\uE000";   // holds two signs apart while a line is formatted
  const B0="(^|[^A-Za-z0-9.#Δ])", B1="(?=$|[^A-Za-z0-9.]|\\.(?![0-9])|(?:ions?|and|or|is|in|to|from|with|has)(?![a-z]))";
  /* ---- what is known about ions. A number in front of a sign can be a charge (Ca2+, SO42-) or a number of atoms (NO3-, NH4+), and this list decides ---- */
  const POLY={}; `OAc 1- OBr 1- AcO 1- OCl 1- AlBr4 1- AlH4 1- FeBr4 1- BCl4 1- AsF6 1- AgCl2 1- CuCl2 1- ICl2 1- ICl4 1- PdCl4 2- HgCl4 2- CdCl4 2- MnCl4 2- PbI4 2- TiF6 2- Zn(CN)4 2- Cd(CN)4 2- FeF6 3- CoF6 3- NH4 1+ H3O 1+ Hg2 2+ PH4 1+ UO2 2+ VO2 1+ VO 2+ TiO 2+ NO 1+ NO2 1+ CH3NH3 1+ C2H5NH3 1+ C6H5NH3 1+ H 1+ H2 1+ D3O 1+ CH3 1+ H3 1+
    Ag(NH3)2 1+ Cu(NH3)4 2+ Ni(NH3)6 2+ Zn(NH3)4 2+ Cd(NH3)4 2+ Co(NH3)6 3+,2+ Cu(H2O)4 2+ Cu(H2O)6 2+ Fe(H2O)6 3+,2+ Al(H2O)6 3+ Cr(H2O)6 3+ Co(H2O)6 2+ Ni(H2O)6 2+ Zn(H2O)4 2+ FeSCN 2+ Fe(SCN) 2+ FeOH 2+ AlOH 2+ CaOH 1+ MgOH 1+
    OH 1- CN 1- SCN 1- NCS 1- OCN 1- CNO 1- NO2 1- NO3 1- ClO 1- ClO2 1- ClO3 1- ClO4 1- BrO 1- BrO2 1- BrO3 1- BrO4 1- IO 1- IO2 1- IO3 1- IO4 1- MnO4 1-,2- HCO3 1- HSO4 1- HSO3 1- HS 1- HSe 1- H2PO4 1- H2PO3 1- H2PO2 1- HC2O4 1- HCrO4 1- HO2 1- HF2 1-
    C2H3O2 1- CH3COO 1- CH3CO2 1- H3CCOO 1- HCOO 1- CHO2 1- HCO2 1- C2H5COO 1- C3H5O2 1- C3H5O3 1- C4H7O2 1- C6H5COO 1- C7H5O2 1- C6H5O 1- CH3O 1- C2H5O 1- C17H35COO 1- C18H35O2 1- NH2 1- N3 1- I3 1- Br3 1- O3 1- AlO2 1- Al(OH)4 1- B(OH)4 1- Cr(OH)4 1- Au(CN)2 1- Ag(CN)2 1- AuCl4 1- AlCl4 1- FeCl4 1- BH4 1- BF4 1- PF6 1- SbF6 1- ReO4 1- TcO4 1- VO3 1- BO2 1-
    CO3 2- SO4 2- SO3 2- S2O3 2- S2O4 2- S2O5 2- S2O7 2- S2O8 2- S4O6 2- C2O4 2- CrO4 2- Cr2O7 2- HPO4 2- HPO3 2- SiO3 2- SiF6 2- SeO4 2- SeO3 2- TeO4 2- TeO3 2- MoO4 2- WO4 2- O2 2- S2 2- C2 2- SnO3 2- SnO2 2- PbO2 2- ZnO2 2- BeO2 2- Zn(OH)4 2- Sn(OH)6 2- Pb(OH)4 2- C4H4O6 2- C4H4O5 2- C4H4O4 2- C8H4O4 2- C3H2O4 2- B4O7 2- PtCl6 2- PtCl4 2- CuCl4 2- CoCl4 2- ZnCl4 2- NiCl4 2- HgI4 2- PbCl4 2- SnCl6 2- Ni(CN)4 2- FeO4 2- HC6H5O7 2-
    PO4 3- PO3 3- AsO4 3- AsO3 3- BO3 3- VO4 3- C6H5O7 3- AlF6 3- CrCl6 3- Fe(CN)6 3-,4- Co(NO2)6 3- Cr(CN)6 3- Fe(C2O4)3 3- Al(OH)6 3- SbO4 3- P3O9 3- SiO4 4- P2O7 4- GeO4 4- P3O10 5-`
    .trim().split(/\s+/).forEach((w,i,L)=>{ if(i%2) (POLY[L[i-1]]=POLY[L[i-1]]||[]).push(...w.split(",")); });
  /* formulas that count in lowercase too, such as h2o. Any other lowercase word is left alone in a sentence */
  const KNOWN="H2O H2O2 CO2 O2 O3 H2 N2 F2 Cl2 Br2 I2 P4 S8 NH3 CH4 C2H2 C2H4 C2H6 C3H6 C3H8 C4H10 C5H12 C6H6 C6H12 C6H14 C7H16 C8H18 C6H12O6 C12H22O11 CH3OH C2H5OH CH3CH2OH CH3COOH HC2H3O2 HCOOH CH2O CHCl3 CCl4 CH3Cl C2H5Cl C3H7OH C2H6O SO2 SO3 NO2 N2O N2O3 N2O4 N2O5 PCl3 PCl5 P2O5 P4O10 P2O3 SiO2 CS2 SF6 SF4 BF3 BCl3 NF3 NCl3 OF2 XeF2 XeF4 H2S HNO2 HNO3 H2SO3 H2SO4 H2CO3 H3PO4 H3PO3 HClO2 HClO3 HClO4 H2C2O4 H2CrO4 NH4OH NH4Cl NH4NO3 NH4NO2 (NH4)2SO4 (NH4)2CO3 (NH4)3PO4 (NH4)2S (NH4)2Cr2O7 NaHCO3 Na2CO3 NaNO3 NaNO2 Na2SO4 Na2SO3 Na2S Na2O Na2O2 Na3PO4 NaC2H3O2 CH3COONa NaClO3 NaClO4 K2CO3 KNO3 KNO2 K2SO4 K2O K3PO4 K2CrO4 K2Cr2O7 KMnO4 KClO3 KClO4 KHCO3 KO2 Li2CO3 Li2O Li3N LiNO3 MgCl2 MgBr2 MgF2 MgSO4 MgCO3 Mg(OH)2 Mg(NO3)2 Mg3N2 CaCl2 CaBr2 CaF2 CaCO3 CaSO4 Ca(OH)2 Ca(NO3)2 Ca3(PO4)2 CaC2 BaCl2 BaSO4 BaCO3 Ba(OH)2 Ba(NO3)2 SrCl2 Sr(OH)2 AlCl3 AlBr3 Al2O3 Al2S3 Al(OH)3 Al(NO3)3 Al2(SO4)3 FeCl2 FeCl3 Fe2O3 Fe3O4 FeSO4 Fe(OH)2 Fe(OH)3 Fe(NO3)2 Fe(NO3)3 Fe2(SO4)3 FeS2 CuCl2 CuSO4 Cu2O Cu2S Cu(OH)2 Cu(NO3)2 CuCO3 AgNO3 Ag2O Ag2S Ag2SO4 Ag2CrO4 Ag2CO3 Ag3PO4 PbCl2 PbI2 PbO2 PbSO4 PbCrO4 Pb(NO3)2 ZnCl2 ZnSO4 ZnCO3 Zn(NO3)2 Zn(OH)2 HgCl2 Hg2Cl2 SnCl2 SnCl4 SnO2 SnF2 MnO2 MnCl2 MnSO4 NiCl2 NiSO4 Ni(NO3)2 CoCl2 CoSO4 Co(NO3)2 CrCl3 Cr2O3 CrO3 TiO2 TiCl4 V2O5 UF6 UO2 WO3".split(" ");
  const CAP={}; KNOWN.concat(Object.keys(POLY)).forEach(f=>{ const k=f.toLowerCase(); CAP[k]=CAP[k]||f; });
  const PART="[A-Z][a-z]?[0-9]*", GROUP="\\((?:en|ox|bpy|"+PART+"|\\((?:"+PART+")+\\)[0-9]*)+\\)[0-9]*", BRACK="\\[(?:"+PART+"|"+GROUP+")+\\][0-9]*", FORM="((?:"+PART+"|"+GROUP+"|"+BRACK+")+)", WHOLE=new RegExp("^"+FORM+"$");
  const real=f=>WHOLE.test(f)&&/[A-Z]/.test(f)&&f.match(/[A-Z][a-z]?/g).every(s=>Z[s]>0);
  /* the formula with the capital letters that it should have, or null when it cannot be one. NO3, no3 and No3 are all NO3 */
  const caps=f=>{ if(CAP[f.toLowerCase()]&&!real(f)) return CAP[f.toLowerCase()]; if(real(f)) return f; if(!/^[A-Za-z0-9()[\]]+$/.test(f)) return null;
    const go=i=>{ if(i>=f.length) return ""; if(!/[A-Za-z]/.test(f[i])){ const r=go(i+1); return r==null?null:f[i]+r; } for(const n of [2,1]){ const w=f.slice(i,i+n); if(w.length<n||!/^[A-Za-z]+$/.test(w)) continue; const s=w[0].toUpperCase()+w.slice(1).toLowerCase(); if(!(Z[s]>0)||n===2&&/[A-Z]/.test(w[1])) continue; const r=go(i+n); if(r!=null) return s+r; } return null; }, x=go(0); return x&&real(x)?x:null; };
  const isFormula=(f,any)=>!!(any?caps(f):real(f));
  /* the usual charges of one atom with a minus sign. With a plus sign, any number can be the charge */
  const NEG={H:1,F:1,Cl:1,Br:1,I:1,At:1,O:2,S:2,Se:2,Te:2,N:3,P:3,As:3,Sb:3,Bi:3,C:4,Si:4,Ge:4,B:3}, TWO=/^(?:H|N|O|F|Cl|Br|I)2$/;
  const has=(f,n,z)=>!!POLY[f]&&POLY[f].includes((n||"1")+z);
  /* Ca2+, SO42-, NO3-: how many of the digits in front of the sign belong to the charge, 0 or 1 */
  function tail(t,z){ const d=/[0-9]+$/.exec(t); if(!d) return 0; if(t[d.index-1]==="]") return 1; const n=d[0], q=n.slice(-1), f=caps(t)||t, b=caps(t.slice(0,-1))||t.slice(0,-1);
    if(n.length>1){ if(has(b,q,z)) return 1; if(has(f,"",z)) return 0; return /[CH]$/.test(b.replace(/[0-9]+$/,""))&&/[A-Z].*[A-Z]/.test(b)?0:1; }
    if(/^[A-Z][a-z]?[0-9]$/.test(f)&&!(has(f,"",z)&&!(NEG[b]&&NEG[b]==q)&&(z==="-"||TWO.test(f)||f==="H3"))){ if(q==="1") return 1; return z==="+"?TWO.test(f)?0:1:NEG[b]?+(NEG[b]==q):0; }
    return !has(f,"",z)&&has(b,q,z)?1:0; }
  /* can this formula have this charge? Used where a sign could also be a plus between substances */
  const canBe=(f,n,z)=>{ f=caps(f)||f; if(!POLY[f]&&/^\[[^\[\]]+\]$/.test(f)) f=f.slice(1,-1); if(POLY[f]) return has(f,n,z); return /^[A-Z][a-z]?$/.test(f)&&f!=="H"&&(z==="-"?NEG[f]==n:!NEG[f]&&+n<8&&!/^(He|Ne|Ar|Kr|Xe|Rn)$/.test(f)); };

  /* H2+ O2: this + joins two substances. next is the text after the + */
  const joins=(body,next,eq)=>/^\s+[0-9]*\s*\(?[A-Za-z]/.test(next)&&(TWO.test(body)||eq&&!/^\s+[0-9]*\s*(?:e|[A-Z][A-Za-z0-9()]*)[0-9]*[-+](?=\s|$|\+)/.test(next)&&!/^[A-Za-z][a-z]?[0-9]+$/.test(body));

  /* ---- one formula with its charge, written in any way ---- */
  const S="[-−–+]", sgn=c=>c==="+"?"+":"-", ION=[
    [/^(.*[A-Za-z)\]0-9])(\s*\^\s*)([0-9]*)([-−–+])$/,3,4],
    [/^(.*[A-Za-z)\]0-9])(\s*\^\s*[({]\s*)([0-9]*)([-−–+])(\s*[)}])$/,3,4],      /* SO4^2-  SO4^(2-)  SO4^{2-}  Na^+ */
    [/^(.*[A-Za-z)\]0-9])(\s*\^\s*)([-−–+])([0-9])$/,4,3],      /* SO4^-2 */
    [/^(.*[A-Za-z)\]0-9])(\s*\^\s*[({]\s*)([-−–+])([0-9])(\s*[)}])$/,4,3],
    [/^(.*[A-Za-z)\]0-9])(\s*\(\s*)([0-9]?)([-−–+])(\s*\))$/,3,4],                /* SO4(2-)  Na(+) */
    [/^(.*[A-Za-z)\]0-9])(\s*\(\s*)([-−–+])([0-9])(\s*\))$/,4,3],                 /* SO4(-2) */
    [/^(.*[A-Za-z)\]0-9])(\s*)([-−–+])([0-9])$/,4,3],                             /* SO4-2  Fe+3 */
    [/^(.*[A-Za-z)\]0-9])(\s+)([0-9])([-−–+])$/,3,4]];                            /* SO4 2- */
  function ion(t){ let m; for(const [re,n,z] of ION) if(m=re.exec(t)){ const b=m[1].length, q0=b+m[2].length; return {b,q0,q1:q0+m[3].length+m[4].length,n:m[n]==="1"?"":m[n],z:sgn(m[z]),end:t.length,rev:n>z}; }
    if(m=/^(.*[A-Za-z)\]0-9])(\s*)([-−–+])$/.exec(t)){ if(/[({]\s*[0-9]?$/.test(m[1])) return null; const k=m[2]?0:tail(m[1],sgn(m[3])), b=m[1].length-k, n=m[1].slice(b); return {b,q0:b+(k?0:m[2].length),q1:t.length,n:n==="1"?"":n,z:sgn(m[3]),end:t.length}; }
    return null; }
  const subs=f=>f.replace(/([A-Za-z)\]])([0-9]+)/g,(m,a,d)=>a+sub(d));
  /* a box that holds one formula or one ion. Every letter is kept as it was typed */
  function ionFormat(text){ const end=/\S(\s+)$/.exec(String(text)); if(end) return ionFormat(String(text).slice(0,-end[1].length))+end[1]; let t=plain(mend(String(text))); const d=/^([A-Za-z0-9()]+?)(\+{2,4}|-{2,4})$/.exec(t); if(d){ const f=caps(d[1])||d[1], k=d[2].length; if(d[2][0]==="+"?MORE[k]&&MORE[k].test(f):canBe(f,String(k),"-")) return subs(d[1])+sup(k+d[2][0]); } const q=ion(t); if(q) return subs(t.slice(0,q.b))+sup(q.n+q.z); const m=/^(.*[A-Za-z)\]0-9])\^([0-9]+)$/.exec(t); return m?subs(m[1])+sup(m[2]):subs(t); }
  /* the same, as a role for each character, for lines that draw their own view */
  function roles(t){ const o={r:Array(t.length).fill(""),hid:{}}, q=ion(t), b=q?q.b:t.length; for(let i=1;i<b;i++) if(/[0-9]/.test(t[i])&&(/[A-Za-z)\]]/.test(t[i-1])||/[0-9]/.test(t[i-1])&&o.r[i-1]==="b")) o.r[i]="b";
    if(q) for(let i=b;i<t.length;i++){ o.r[i]="p"; if(i<q.q0||i>=q.q1) o.hid[i]=1; } return o; }
  const reNuc=new RegExp(B0+"([0-9]{1,3})\\s?\\/\\s?([-+]?[0-9]{1,3})(\\s?)([A-Z][a-z]?|e|n|p|β|α|γ)"+"(?=$|[^A-Za-z0-9.]|\\.(?![0-9])|[1-8][-+−])","g");
  const reElectron=new RegExp(B0+"([0-9]*)e\\^?[-−]"+B1,"g");

  /* ---- plain typing -> Unicode ---- */
  /* words that look like formulas: substitution and elimination reactions, standards, carbon to carbon bonds */
  const SKIP=/^(HW[0-9]+|WW[12]|CS1|IB[1-9]|BIO[1-9]|PHYS[1-9]|CP[1-9]|BC[1-9]|US[0-9]+|Y2K|OS[1-9]|BS[1-9]|SPS[1-9]|P2P|B[1-9]B?|C[1-9]|C3PO|V8|CC[0-9]?|PS5|SN[12]|E[12]|PS[1-4]|ESS[1-3]|ETS[1-2]|LS[1-4]|CO2e|H[1-9]N[1-9])$/;
  const LOOSE="((?:[A-Za-z]{1,2}[0-9]*|\\([A-Za-z0-9]+\\)[0-9]*|\\[[A-Za-z0-9()]+\\][0-9]*)+)";
  /* a dash – is never a charge here, because –O– and –CO– are parts of a molecule */
  const CH="(\\s\\([1-4][-+−–]\\)|\\^[0-9]*[-+−–]|\\^[-+−–][0-9]|\\^?[({][0-9]?[-+−–][)}]|\\^?[({][-+−–][0-9][)}]|[-−][0-9](?=\\((?:aq|s|l|g)\\)|$|[\\s,;:)\\]?!+→⇌]|\\.(?![0-9]))|\\+[0-9](?=\\s*(?:\\+|->|-->|<=>|<->|→|⇌|[,;)\\]])|\\s+[a-z]{2}|\\s+[A-Z][a-z]?[-−+][1-4](?![0-9A-Za-z])|[.!?](?:\\s|$)|$|\\((?:aq|s|l|g)\\))|[0-9]*(?:\\+|[-−](?!\\([A-Z]))|\\s[0-9][-+−])?";
  const reFormula=new RegExp(B0+"((?:[0-9]*\\.)?[0-9]*)"+FORM+CH+B1,"g"), reLoose=new RegExp(B0+"([0-9]*)"+LOOSE+CH+B1,"g");
  function word(any){ return (m,b,coef,f,ch,off,all)=>{
      if(any&&/^[a-z][0-9]?$/.test(f)&&!/^(?:[hno]2|o3)$/.test(f)) return m; const F=any?CAP[f.toLowerCase()]||(ch&&caps(f)):f; if(!F||!any&&!real(f)) return m;
      if(any&&(real(f)||!/[0-9]/.test(f+(ch||""))&&!POLY[F])) return m;
      if(SKIP.test(f.replace(/[()]/g,""))) return m;
      /* Row B3, Vitamin B12 */
      if(!ch&&/^[A-Z][a-z]?[0-9]+$/.test(f)&&/(?:vitamins?|sections?|rows?|tables?|columns?|seats?|rooms?|grade|unit|pages?|figures?|questions?|class|period|parts?|steps?|box|cell|point|option|choice|answer)\s$/i.test(all.slice(0,off+b.length))) return m;
      /* U2 concert, He2 said, Building B3: in a sentence, one element with a number is a name, unless the substance exists */
      const nextText=all.slice(off+m.length), lone=/^[A-Z][a-z]?[0-9]$/.test(f)&&!/^(?:H2|N2|O[23]|F2|Cl2|Br2|I2|P4|S[28]|D2|T2)$/.test(f);
      if(lone&&!ch&&!/[→⇌⁺⁻+]/.test(all)&&(LABEL.test(all.slice(0,off+b.length))||/[a-z]{3,}[,:]?\s$/.test(all.slice(0,off+b.length))||/^\s[a-z]{3,}/.test(nextText))) return m;
      /* V1-V2 and C1- : a 1 in front of a sign is a number of a variable, except in Na1+ and Cl1- */
      if(!any&&/^1?[-+−]$/.test(ch||"")&&/^[A-Z]1?$/.test(f)&&(ch.length>1||/1$/.test(f))) return b+coef+f[0]+sub(1)+ch.slice(-1);
      if(/[0-9]{4}|[A-Za-z)\]]0/.test(f)) return m;  /* no 4-digit subscripts, and none that start with 0 */
      /* U235 and C14 are isotopes, not 235 or 14 atoms. C60 and C70 are molecules */
      if(/^[A-Za-z]{1,2}[0-9]{2,3}$/.test(f)&&!/^[CSN]O2[0-9]$/.test(f)&&!/^C[67]0$/i.test(f)&&!ch) return m;
      /* a dash joins the parts of a molecule, CH3-CH3, or a word, CO2-rich. Next to anything else the text stays */
      const after=all.slice(off+m.length); if(/^[-–][0-9A-Za-z]/.test(after)&&!ch&&!(!any&&/^[-–](?:\(?[A-Z][a-z]?[0-9₀-₉]|(?:C|CH|OH|COOH|COO|COONa|CONH|NH|CHO|CO|H|O|S|Cl|Br|F|I)(?![A-Za-z])|[a-z]{3})/.test(after))) return m;
      if((b==="-"||b==="–")&&f[0]!=="["&&/[A-Za-z0-9₀-₉]$/.test(all.slice(0,off))&&!(!any&&/(?:^|[^A-Za-z])(?:(?:C|N|O|H|S|Cl|Br|F|I|B|P|Si|Al|Na|K)[0-9₀-₉]?|\([A-Za-z0-9₀-₉]+\)[0-9₀-₉]*)+$/.test(all.slice(0,off)))) return m;
      if(!ch&&!/[0-9]/.test(f)) return m;
      if(!ch) return b+coef+subs(f);
      /* K^-1, x^2- and C^2+: a power, unless the ion exists. The sign of Ca^+2 waits for its number */
      if(ch[0]==="^"&&/^[A-Z][a-z]?$/.test(f)){ const c=/^\^([0-9]*)([-+−–])([0-9]*)$/.exec(ch); if(c){ const n=c[1]||c[3]||"1", z=sgn(c[2]);
        if(!c[1]&&!c[3]&&!after&&!(z==="+"?ONE.test(f):canBe(f,"1",z))) return m;
        if(!canBe(f,n,z)) return c[1]?b+coef+f+sup(c[1])+c[2]:b+coef+f+sup(z+c[3]); } }
      { const c=/^\^([2-9])([-+−])$/.exec(ch); if(c&&/^[[(](?:H|C|N|O|F|Cl|Br|I|S|P)(?![a-z])[^()[\]]*[\])]$/.test(f)) return b+coef+subs(f)+sup(c[1])+c[2]; }
      /* -CH2-CH2- and CH2-: a dash at the end of a part of a molecule is a bond */
      if(!any&&/^[-−]$/.test(ch)&&/[A-Z].*[A-Z]|[A-Z(].*[0-9]/.test(f)){ const q0=ion(f+ch); if(/[-–]$/.test(b)&&f[0]!=="["&&(/^[([]/.test(after)||!/S[0-9]?$|COO$|[SP]O[34]$|CO2$/.test(f))||!(q0&&canBe(f.slice(0,q0.b),q0.n||"1","-"))&&!/O[0-9]?\]?$/.test(f)&&/^(?:\(|C|N|H)(?![a-z])/.test(f)&&!/^[A-Z][a-z]?[0-9]$/.test(f)) return b+coef+subs(f)+ch; }
      if(!any&&/^[-−]$/.test(ch)&&(f==="H2O"||/[-–]$/.test(b)&&f==="H")) return b+coef+subs(f)+ch;
      if(f==="At"&&/^\s+[a-z]/.test(after)&&!/^\s+(?:ions?|is|and)\b/.test(after)) return m;
      if(f==="I"&&/^\s+(?:think|am|was|did|do|don|have|got|will|would|guess|mean|know|said)\b/.test(after)) return m;
      /* Ca++ */
      if(!any&&/^[-+−]$/.test(ch)&&after[0]===ch&&(ch==="+"?!ONE.test(f)&&/^[A-Z][a-z]?$/.test(f):!canBe(f,"1","-")&&!/^-+>/.test(after))) return b+coef+subs(f)+ch;
      if(!any&&/^[-−+]$/.test(ch)){ const one=/^[A-Z][a-z]?$/.test(f), q0=ion(f+ch), fits=/^\[[A-Z]/.test(f)&&!/^\[(?:H|C|N|O|F|Cl|Br|I|S|P)(?![a-z])/.test(f)||!!q0&&canBe(f.slice(0,q0.b),q0.n||"1",q0.z), plus=ch==="+";
        /* U+¹₀n is a sum */
        if(plus&&/^[⁰¹²³⁴-⁹]/.test(after)) return b+coef+subs(f)+ch;
        /* a grade (B+) or a dash after a word (Na- sodium) */
        if(one&&!fits&&/^[BCFO]$/.test(f)) return m;
        if(one&&!fits&&!(/^(?:[.,;)]|\s+ion)/.test(after)&&(plus?/^(?:Cl|Br|I)$/:/^H$/).test(f))) return m;
        if(!fits&&!(plus&&/^(?:N|P|As|S|Se|C|Si|B|Sb|Bi|Ge|Te)[2-7]$/.test(f))&&/^\s+[a-z]/.test(after)&&!/^\s+(?:ions?|e[-⁻]|aq)\b/.test(after)) return b+coef+subs(f)+ch;
        /* HCl+ NaOH and Zn+ Cu2+: the plus belongs to the equation, unless the ion really has 1+ */
        if(plus&&/^\s+[0-9]*\s*(?:[A-Z]|\((?!(?:aq|s|l|g)\)))/.test(after)&&(one?!/^(?:H|Li|Na|K|Rb|Cs|Fr|Ag|Cu|Au|Tl)$/.test(f):!fits)) return b+coef+subs(f)+ch; }
      if(ch==="+"&&!any){ const nx=after.match(/^\s+[0-9]*\s*([A-Z][A-Za-z0-9()]*)/); if(nx&&isFormula(nx[1])&&joins(f,after,/→|⇌|=/.test(all)&&!/^[A-Z][a-z]?$/.test(nx[1]))) return b+coef+subs(f)+ch; }
      const q=ion(f+ch); if(!q) return m; const body=f.slice(0,q.b);
      /* -2, +2, (2-) and a space can mean something else in a sentence, so they are only a charge when the ion really has it */
      if(/^(?:[-−–+][0-9]|[({]|\s)/.test(ch)&&!canBe(body,q.n||"1",q.z)) return b+coef+subs(f)+ch;
      /* C-4 and N-1 are places in a molecule, and m/s-2 is a unit */
      if(/^[-−–][0-9]/.test(ch)&&/^(?:[CHN]|[a-z]{1,2})$/.test(body)) return m;
      /* F-1 visa, Team B-3: one letter with a dash needs other ions in the sentence */
      if(/^[-−–][0-9]/.test(ch)&&/^[A-Z]$/.test(body)&&(body==="B"||b!=="["&&!/[⁺⁻+→⇌]|ions?(?![a-z])|charge|oxid|electron/.test(all))) return m;
      /* I-1 could still become I-131, so the charge of one atom waits for the next key. At the end of a box it is formatted when students leave the box */
      if(/^(?:[-−–][0-9]|\s[0-9][-−])/.test(ch)&&/^[A-Z][a-z]?$/.test(body)&&!after&&!(/^[-−–]/.test(ch)&&/[⁺⁻]|[A-Z][a-z]?[-+][1-4](?![0-9A-Za-z])/.test(all.slice(0,off)))) return m;
      if(/^\+[0-9]/.test(ch)&&!after&&!/[A-Za-z]{2,}\s|[⁺⁻]|[A-Z][a-z]?[-+][1-4](?![0-9A-Za-z])/.test(all.slice(0,off+b.length))) return m;
      if(any&&!CAP[body.toLowerCase()]&&!/^(?:[1-8]\+|\^)/.test(f.slice(q.b)+ch)) return m;
      /* in lowercase, a word with a hyphen or a plus after it is an ion only when the charge fits: h2o- is not one */
      if(any&&!canBe(body,q.n||"1",q.z)) return /[0-9]/.test(f)&&CAP[f.toLowerCase()]?b+coef+subs(f)+ch:m;
      return b+coef+subs(body)+sup(q.n+q.z); }; }
  const SHELL={s:2,p:6,d:10,f:14};
  const mend=t=>{ t=t.replace(/\^([-−+])(?=[⁰¹²³⁴-⁹])/g,(m,z)=>sup(z));
    t=t.replace(/⁻\^|\^[-−]?\^/g,"^").replace(/(^|[^A-Za-z0-9₀-₉)])([A-Z][a-z]?)([1-4](?=[⁺⁻^])|[₁-₄](?=\^))(\^[-+](?![0-9])|[⁺⁻])/g,(m,b,e,n,z)=>{ n=/[₁-₄]/.test(n)?unB(n):n; const s=z.length>1?sup(z[1]):z; return canBe(e,n,unS(s))&&!(z[0]==="^"&&/^(?:O2|N3|I3)$/.test(e+n))?b+e+sup(n)+s:m; }).replace(/([₀-₉])([1-4])(?=[⁺⁻])/g,(m,a,n)=>a+sup(n)).replace(/⁻→/g,"⁻"+GAP+"→");
    t=t.replace(/(^|[^A-Za-z0-9.])e⁻(?=k|Ea|ΔG|[0-9])/g,"$1e^-");   // e^-kt
    t=t.replace(/(^|[^A-Za-z])([MXAEQZ])([⁰¹²³⁴-⁹]*[⁺⁻])(?=[0-9A-Za-z])/g,(m,b,e,z)=>b+e+"^"+[...z].map(unS).join(""));   // A^2+b^2
    /* 30 s-10 s: s⁻¹ with one more digit was a subtraction */
    return t.replace(/([A-Za-z])⁻([¹²³⁴])(?=[0-9]|\.[0-9])/g,(m,a,n)=>a+"-"+unS(n)); };
  /* links and e-mail addresses are never changed */
  const LINK=/(?:https?:\/\/|www\.)\S*|[A-Za-z0-9₀-₉._-]+@[a-z]\S*|CnH2n(?:[-+]?[0-9])?(?:OH?|COOH)?|[A-Za-z0-9₀-₉-]+\.(?:com|org|edu|gov|net)(?![A-Za-z])\S*/g;
  const ONE=/^(?:H|Li|Na|K|Rb|Cs|Fr|Ag|Cu|Au|Tl)$/, MORE={2:/^(?:Be|Mg|Ca|Sr|Ba|Ra|Mn|Fe|Co|Ni|Cu|Zn|Cd|Hg|Pb|Sn|Pd|Pt|Cr|V)$/,3:/^(?:Al|Fe|Cr|Co|Ga|In|Sc|Bi|Au|La|V)$/,4:/^(?:Sn|Pb|Ti|Mn|Zr|Pt)$/};
  const UN="(?:kJ|kg|kPa|Pa|mol|mL|min|atm|cm|dm|mm|L|g|J|M|s|m|h|K|N|C|V|W|°C)", reUnits=new RegExp("(^|[^A-Za-z^])("+UN+"(?:\\^?-?[1-4])?(?:[ ·⋅*]"+UN+"(?:\\^?-?[1-4])?)+)(?![0-9A-Za-z^]|\\.[0-9])","g");
  const LABEL=/(?:team|plan|lane|exam|group|item|test|level|score|tube|sample|building|bldg|lab|gate|floor|spot|trial|beaker|zone|hall|flight|bus|size|problem|number|slide|chapter|line|set|locker|card|track|route)s?\s$/i;
  function format(text){
    let t=String(text==null?"":text);
    /* repairs while a student edits: 10⁻^-5, Ca2⁺ and SO₄2⁻ with a digit typed before the sign, and a charge that touches an arrow */
    t=mend(t);
    t=plain(t); const links=[]; t=t.replace(LINK,m=>{ links.push(m); return "\uE001"+String.fromCharCode(0xE100+links.length-1); });
    t=t.replace(/(^|[^\\A-Za-z])[Dd]elta\s?(?=[HSGTEPVmt](?:[^a-z]|$))/g,"$1Δ").replace(/Δ([A-Za-z](?:f|c|rxn)?)([1-9])(?![0-9])/g,(m,a,n)=>"Δ"+a+sub(n));
    /* Ca++ and SO4--: one sign for each charge */
    t=t.replace(/(^|[^A-Za-z0-9.)\]])([0-9]*)([A-Z][A-Za-z0-9]*|\[[^\[\]]+\])(\+{2,4}|-{2,4})(?=[\s,;)\]]|\((?:aq|s|l|g)\)|\.(?:\s|$))/g,(m,b,c,f,z)=>{ const n=z.length; return (MORE[n]&&z[0]==="+"&&MORE[n].test(f)||z[0]==="-"&&(NEG[f]===n||has(f,String(n),"-")))?b+c+f+"^"+n+z[0]:m; });
    /* Cl-->AgCl is the ion Cl- and then an arrow, but 2H2+O2-->2H2O is only a long arrow. O2 and NO2 are far more often the gases */
    t=t.replace(/([A-Za-z][A-Za-z0-9()]*)-(?:-+|=+)>/g,(m,f,off,all)=>{ const g=/(?:^|[^A-Z])(O2|NO2)$/.exec(f); if(g&&!new RegExp("^\\s*"+g[1]+"(?![0-9])").test(all.slice(off+m.length))||f==="H") return m; if(f==="e") return "e-"+GAP+"->"; const q=ion(f+"-"); return q&&canBe(f.slice(0,q.b),q.n||"1","-")?f+"-"+GAP+"->":m; }).replace(/([0-9])e-(?:-+|=+)>/g,"$1e-"+GAP+"->");
    t=t.replace(/<[-=]+>/g,"⇌").replace(/[-=—–]+>/g,"→");
    /* [NO2]2/[N2O4]: a number after a concentration is its power */
    if(!/\]1(?![0-9])/.test(t)) t=t.replace(/(^|[^A-Za-z)]|[^A-Za-z]k|^k)(\[(?!(?:[Hh]e|[Nn]e|[Aa]r|[Kk]r|[Xx]e|[Rr]n)\])[^\[\]]+\])([2-9])(?=$|[\s*/=[()\]·×])/g,"$1$2^$3").replace(/(\^[2-9])(\[(?!(?:[Hh]e|[Nn]e|[Aa]r|[Kk]r|[Xx]e|[Rr]n)\])[^\[\]]+\])([2-9])(?=$|[\s*/=[()\]·×])/g,"$1$2^$3");
    t=t.replace(/(\[[A-Z][^\[\]]*\])0(?![0-9.])/g,"$1₀");
    /* (PNO2)2/PN2O4: partial pressures */
    if(/K|\/|=/.test(t)) t=t.replace(/(^|[^A-Za-z0-9.)\]])\(P([A-Z][A-Za-z0-9]*)\)([2-9])(?![0-9])/g,(m,b,f,n)=>real(f)&&!/^O[2-5]$/.test(f)?`${b}(P${f})^${n}`:m);
    /* the half-life */
    t=t.replace(/(^|[^A-Za-z0-9])(t1\/2|T1\/2(?=\s*=))(?![0-9])/g,(m,b,v)=>b+v[0]+"₁/₂");
    /* 2n², the number of electrons in a shell, and the energy of a level */
    if(/electron|shell|level/i.test(t)) t=t.replace(/(^|[^A-Za-z0-9.])2n2(?![0-9A-Za-z])/g,(m,b)=>b+"2n²"); t=t.replace(/(13\.6\s?(?:eV)?\s?\/\s?)n2(?![0-9A-Za-z])/g,"$1n²");
    /* 1S2 2S2 2P6, typed with caps lock */
    t=t.replace(/(^|[^A-Za-z0-9.])(1S\^?2(?:\s?[2-7][SPDF]\^?[0-9]{1,2}(?![0-9]))+)/g,(m,b,c)=>b+c.replace(/([SPDF])\^?([0-9]+)/g,(x,a,n)=>a+sup(n)));
    /* M2+ and M(OH)2: any metal */
    t=t.replace(/(^|[^A-Za-z0-9.])M([1-4])\+(?=$|[\s,;)\]]|\((?:aq|s|l|g)\))/g,(m,b,n)=>b+"M^"+n+"+").replace(/(^|[^A-Za-z])M\((OH|NO3)\)([2-4])(?![0-9])/g,(m,b,f,n)=>`${b}M(${subs(f)})${sub(n)}`);
    /* a weak acid HA and its ion */
    if(/(^|[^A-Za-z])HA(?![A-Za-z])|\[A-\]/.test(t)) t=t.replace(/(^|[^A-Za-z0-9])A-(?=$|[^A-Za-z0-9>-])/g,"$1A⁻");
    /* 1s^22s^22p^6: a configuration with ^ is the same as one without it */
    t=t.replace(/(^|[^A-Za-z0-9.^])((?:\s?[1-7][spdf](?:\^?[0-9]{1,2}?)?(?=\s?[1-7][spdf]|[^0-9]|$))+)/g,(m,b,c)=>/\^/.test(c)&&/[spdf]\^?[0-9]+\s?[1-7][spdf]/.test(c)?b+c.replace(/\^(?=[0-9])/g,""):m);
    /* the charge after a group in parentheses: (SO4)2- and (SO4)-2 */
    t=t.replace(/(^|[^A-Za-z0-9.)\]])\(([A-Z][A-Za-z0-9]*)\)\^?(?:([1-4]?)([-−+])|([-−+])([1-4]))(?=$|[\s,;.)\]])/g,(m,b,f,n,z,z2,n2)=>POLY[f]&&canBe(f,n||n2||"1",z||z2)?`${b}(${subs(f)})${sup((n||(n2==="1"?"":n2)||"")+(z||z2))}`:m);
    /* SO4 -2, with a space: only when the ion has exactly that charge */
    t=t.replace(/(^|[^A-Za-z0-9.)\]])((?:NH4|[A-Z][A-Za-z]*[0-9]*[A-Za-z]*O[0-9]?|CN|SCN)) ([-−+])([1-4])(?=$|[\s,;)])/g,(m,b,f,z,n)=>POLY[f]&&canBe(f,n,z)?b+f+"^"+(n==="1"?"":n)+z:m);
    /* powers of ten: 6.02 x 10^23, 6.02x10-5, 6.02*10^23*/
    t=t.replace(/([0-9.])\s*[xX*×]\s*10\s*\^\s*(?:[({]([-−–+]?[0-9]+)[)}]|([-−–+]?[0-9]+))/g,(m,a,e1,e2)=>{ const e=e1||e2; return `${a} × 10${sup(e.replace("–","-"))}`; });
    t=t.replace(/([0-9.])\s*[xX*×]\s*10([-−–][0-9]+)(?![0-9]|\.[0-9])/g,(m,a,e)=>`${a} × 10${sup(e.replace("–","-"))}`);
    if(/× 10[⁰¹²³⁴-⁹⁻]/.test(t)) t=t.replace(/([0-9⁰¹²³⁴-⁹)])(\s*)x(\s*)(?=[0-9(])/g,(m,a,x,y)=>x===y&&x.length<2?a+" × ":m);
    /* hydrates: CuSO4*5H2O, CuSO4.5H2O */
    t=t.replace(/((?:[A-Z][a-z]?|\))[0-9]*)(?:\s?[*⋅•]\s?|\.|\s\.\s(?=[0-9]))([0-9]*)\s?H2O(?![A-Za-z0-9])/g,(m,a,n)=>a+"·"+n+"H2O");
    /* nuclear symbols: 222/86Rn, 222 86 Rn, ^222_86Rn. The bottom number must be the atomic number of the element, so an ordinary number is never taken */
    t=t.replace(/\^\{?([0-9]{1,3})\}?\s?_\{?([-+]?[0-9]{1,3})\}?\s?(?=[A-Za-zβαγ])/g,"$1/$2").replace(/_\{?([0-9]{1,3})\}?\s?\^\{?([0-9]{1,3})\}?\s?(?=[A-Z])/g,"$2/$1").replace(/\^(?=[0-9]{1,3}\/[0-9]{1,3}[A-Z])/g,""); t=t.replace(/(^|[^A-Za-z0-9.])([0-9]{1,3}) (-?[0-9]{1,3}) ?([A-Z][a-z]?|e|n|p|β|α)(?=$|[^A-Za-z0-9.]|\.(?![0-9])|[1-8][-+−])/g,(m,b,A,z,s)=>Z[s]!==undefined&&+z===(s==="n"?0:Z[s])&&(+A>=+z||s==="e")&&(s==="e"?+A===0:+A<=Math.max(3,3*Math.abs(+z)))?b+A+"/"+z+s:m);
    t=t.replace(reNuc,(m,b,A,z,gap,s,off,all)=>{ if(Z[s]===undefined||+z!==Z[s]&&!(/^[eβ]$/.test(s)&&+z===1)||+A<Math.max(0,+z)&&!/^[eβ]$/.test(s)) return m;
      /* 4/2 He was absent, 3/1 H to N: a date or a ratio, unless an equation follows */
      if(gap&&+A<=12&&all.trim()!==m.trim()&&!/^\s*(?:[+→⇌,;)]|->|<)/.test(all.slice(off+m.length))&&!/[+→⇌]\s*$/.test(all.slice(0,off+b.length))) return m;
      /* 31/0n is three neutrons: a neutron always has 1 on top */
      if(s==="n"&&/^[2-9]1$/.test(A)) return b+A[0]+sup("1")+sub(z)+s;
      return b+sup(A)+sub(z)+s; });
    /* electron configurations: 1s2 2s2 2p6 */
    t=t.replace(/(^|[^A-Za-z0-9.])((?:[1-7][spdf][0-9]{1,2}(?:\s?(?=[1-7][spdf][0-9])|(?![0-9A-Za-z])))+)/g,(m,b,c)=>{ const L=c.match(/[1-7][spdf][0-9]{1,2}(?=\s|$|[1-7][spdf])/g)||["0"]; return /\s|^...?.?$/.test(c)||L.every(x=>+x.slice(2)>0&&+x.slice(2)<=SHELL[x[1]])?b+c.replace(/([1-7][spdf])([0-9]{1,2})(?=\s|$|[1-7][spdf])/g,(x,a,n)=>a+sup(n)):m; });
    /* units come before formulas, so cm3 is not curium */
    /* m2 and m3 alone can be masses: m1 = 5.2 g, m2 = 5.4 g */
    const mass=/(^|[^A-Za-z])m1(?![0-9])/.test(t)||/(^|[^A-Za-z/0-9\s])\s*m[23]\s*[-+]\s*m/.test(t);
    t=t.replace(reUnits,(m,b,c)=>{ const u=c.split(/[ ·⋅*]/).map(x=>x.replace(/\^?-?[1-4]$/,"")); if(!/-[1-4]/.test(c)||new Set(u).size<u.length||!/mol|s-|L|J|kg|atm|M-|Pa|cm-|g m-/.test(c)) return m; return b+c.replace(/([A-Za-z])\^?(-?[1-4])/g,(x,a,n)=>a+sup(n)); });
    t=t.replace(/(^|[^A-Za-z])(c|d|k|m)?m([23])(?![0-9A-Za-z])/g,(m,b,p,n,off,all)=>{ const L=all.slice(0,off+b.length), R=all.slice(off+m.length);
      if(!p&&(/^\s*=/.test(R)&&!/[0-9]\s*$|\/\s*$/.test(L)||/m1$/.test(L)||mass&&!/[0-9]\s*$|[A-Za-z]\s?\/\s?$/.test(L)||L.trim()&&!/(?:[0-9⁰¹²³⁴-⁹]|\/|(?:^|[^A-Za-z])(?:g|kg|N|W|J|mol|Pa|per|in|of|square|cubic)|[·*×(⁻])\s*$/.test(L)||/\(\s*$/.test(L)&&/mass/i.test(L))) return m; return b+(p||"")+"m"+sup(n); });
    t=t.replace(/([0-9⁰¹²³⁴-⁹]\s+)(mol|K|M|L|cm|min|atm|Pa)-([1-3])(?![0-9A-Za-z]|\.[0-9]|\s*[0-9])(?!\s+(mol|K|M|L|cm|min|atm|Pa)\b(?!-))/g,(m,a,u,n)=>a+u+sup("-"+n));
    t=t.replace(/(\/\s?)s2(?![0-9A-Za-z])/g,"$1s²");
    t=t.replace(/([0-9⁰¹²³⁴-⁹]\s*)((?:M-[12]\s?[·*]?\s?)?)s-1(?![0-9A-Za-z]|\.[0-9])/g,(m,a,c)=>a+c.replace(/-([12])/,(x,d)=>sup("-"+d))+"s⁻¹");
    /* formulas and ions */
    t=t.replace(reFormula,word(false)).replace(reLoose,word(true));
    t=t.replace(reElectron,(m,b,c,off,all)=>{ const a=all.slice(off+m.length); return /\^/.test(m)&&!c&&/^[Δ(]/.test(a)?m:b+c+"e⁻"; });
    if(/e⁻|proton/.test(t)) t=t.replace(/(^|[^A-Za-z0-9])p\+(?=$|[\s,;)])/g,"$1p⁺");
    /* gas laws and dilutions: P1, V1, T1, n1, M1, and P1V1 */
    t=t.replace(/(^|[^A-Za-z0-9.])((?:[PVTnM][12])+)(?=$|[^A-Za-z0-9.]|\.(?![0-9]))/g,(m,b,v)=>b+v.replace(/[12]/g,d=>sub(d))).replace(/(nR|[0-9]R)T([12])(?![0-9A-Za-z])/g,(m,a,n)=>a+"T"+sub(n));
    if(/constant|equilib|K1[\s\S]*K2|K2[\s\S]*K1/i.test(t)) t=t.replace(/(^|[^A-Za-z0-9.])K([1-3])(?=$|[^A-Za-z0-9.]|\.(?![0-9]))/g,(m,b,n)=>b+"K"+sub(n));
    if(/concentrat|dilut|V[₁₂]/i.test(t)) t=t.replace(/(^|[^A-Za-z0-9.])C([12])(?=$|[^A-Za-z0-9.]|\.(?![0-9]))/g,(m,b,n)=>b+"C"+sub(n));
    /* masses, heats and rate constants: only in a calculation */
    t=t.replace(/(^|[^A-Za-z0-9.₀-₉])((?:[mcqkQVPTn][1-3]){1,3})(?=$|[^A-Za-z0-9.]|\.(?![0-9]))/g,(m,b,v,off,all)=>{ const R=all.slice(off+m.length), L=all.slice(0,off+b.length); return /^\s*=|^Δ|^\s*[-+×*·/]\s*(?:[mcqkQVPTn][1-3]|Δ)/.test(R)||/(?:[mcqkQVPTn][1-3₁₂₃]|[=ΔTV₁₂₃0-9)])\s*[-+×*·/=]\s*$/.test(L)?b+v.replace(/[1-3]/g,d=>sub(d)):m; });
    /* ΔH, and any other ^: x^2, 10^-3, (T)^4. A lone ^ that is being typed stays */
    t=t.replace(/\^\s*[({]([-−+]?[0-9]+)[)}]/g,(m,e)=>sup(e)).replace(/((?:^|[^A-Za-z])[MXAEQZ]|\([A-Za-z]+\)[0-9]*\])\^([1-4][-+])(?=$|[\s,;)\]]|\((?:aq|s|l|g)\)|\.(?![0-9]))/g,(m,a,e)=>a+sup(e))
      .replace(/((?:^|[^A-Za-z])[XAEQZ])\^([-+])(?=$|[\s,;)\]]|\.(?![0-9]))/g,(m,a,e)=>a+sup(e))
      .replace(/(^|[^A-Za-z])([A-Z][a-z]?[₀-₉]?)\^([-+])(?=[A-Z])/g,(m,b,e,z)=>b+e+sup(z))
      /* x^2+1: the sign after a power is a plus or a minus, not a charge */
      .replace(/\^([-−+]?[0-9]+)(?![0-9]|\.[0-9])/g,(m,e)=>sup(e));
    return t.split(GAP).join("").replace(/\uE001([\uE100-\uF8FF])/g,(m,c)=>links[c.charCodeAt(0)-0xE100]); }

  /* ---- Unicode -> plain typing ---- */
  function plain(text){
    let t=String(text==null?"":text);
    t=t.replace(/⇌/g,"<=>").replace(/→/g,"->");
    t=t.replace(/([1-7][spdf])([⁰¹²³⁴-⁹]+)/g,(m,a,n)=>a+[...n].map(unS).join(""));
    t=t.replace(/([0-9.]\s*)×\s*10([⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+)/g,(m,a,e)=>a+"x 10^"+[...e].map(unS).join(""));
    /* nuclear ²²²₈₆Rn */
    t=t.replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]+)([₀₁₂₃₄₅₆₇₈₉₋₊]+)([A-Za-zβαγ]|$|(?=\s))/g,(m,a,z,s)=>[...a].map(unS).join("")+"/"+[...z].map(unB).join("")+s);
    /* charges after a formula: Ca²⁺ -> Ca2+ ; other superscripts -> ^n */
    t=t.replace(/([A-Za-z0-9)\]₀-₉]?)([⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+)/g,(m,pre,s,off,all)=>{ const p=[...s].map(unS).join("");
      if(/^[23]?[+-]$/.test(p)&&/[₀-₉]/.test(pre)&&/(?:^|[^A-Za-z₀-₉)\]])(?:O|N|I|Br|S|C)$/.test(all.slice(0,off))&&p.length===1&&/^(?:$|[\s,;:)\].?!(])/.test(all.slice(off+m.length))&&p==="-") return pre+"^"+p;
      if(/^[+-]$/.test(p)&&/^[A-Z]/.test(all.slice(off+m.length))&&/(?:^|[^A-Za-z])[A-Z][a-z]?$/.test(all.slice(0,off)+pre)) return pre+"^"+p;
      if(/^[1-9]?[+-]$/.test(p)&&/^[\s,;:)}\].?!(\/·→]/.test(all.slice(off+m.length))){ const g=/(?:^|[^A-Za-z0-9₀-₉)\]])((?:[A-Z][a-z]?|[()[\]₀-₉0-9]|en|ox|bpy)+)$/.exec(all.slice(0,off)+pre); if(g){ const f=[...g[1]].map(c=>/[₀-₉]/.test(c)?unB(c):c).join(""); const el=/^[A-Z][a-z]?$/.test(f), plus=p.slice(-1)==="+"; if(!/^[A-Z][a-z]?[0-9]$/.test(f)&&real(f)&&!(plus&&(el?p.length>1&&NEG[f]:p.length<2&&f[0]!=="["))&&(!canBe(f,p.length>1?p[0]:"1",p.slice(-1)))) return pre+"^"+p; } if(/(?:^|[^A-Za-z])[MXAEQZ]$/.test(all.slice(0,off)+pre)) return pre+"^"+p; }
      if(/[+-]$/.test(p)&&/[A-Za-z)\]₀-₉]/.test(pre)) return pre+p.replace(/^1(?=[+-])/,"");
      return pre+"^"+p; });
    t=t.replace(/(c|d|k|m)m\^([23])(?![0-9])/g,"$1m$2").replace(/^(\s*)m\^([23])(?![0-9]|\s*=)/,"$1m$2").replace(/(\/\s?)s\^2(?![0-9])/g,"$1s2");
    t=t.replace(/[₀₁₂₃₄₅₆₇₈₉]/g,unB);
    return t; }

  /* ---- display ---- */
  const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  function html(text,o={}){
    let t=esc(o.keep?text:format(text));
    if(o.fractions) t=fractions(t,!!o.keep);
    t=t.replace(/[₀₁₂₃₄₅₆₇₈₉₊₋]+/g,m=>`<sub>${[...m].map(unB).join("").replace(/-/g,"−")}</sub>`)
       .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/g,m=>`<sup>${[...m].map(unS).join("").replace(/-/g,"−")}</sup>`);
    return t.replace(/\n/g,o.keep?'<span style="display:none">\n</span><br>':"<br>"); }
  /* stacked fractions in calculation setups: (a)/(b), or number-with-unit / number-with-unit.
     A slash between two units with no number (g/mol, J/g·K, mol/L) stays inline. */
  const BP=x=>`<span class="cf-bp" style="font-size:1.9em;line-height:1;vertical-align:middle;font-weight:300;margin:0 .03em">${x}</span>`;
  const HID=x=>`<span class="cf-h" style="display:none">${x}</span>`;
  const FR=(n,d,keep)=>`<span class="cf-fr" style="display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 .15em"><span style="padding:0 .2em">${n}</span>${keep?HID("/"):""}<span style="border-top:1.5px solid currentColor;padding:0 .2em;width:100%;text-align:center">${d}</span></span>`;
  const UNITS=/^(mol|mols|moles?|atm|kpa|mmhg|torr|cal|kcal|kj|g|grams?|kg|kilograms?|mg|milligrams?|ml|milliliters?|millilitres?|l|liters?|litres?|j|joules?|kilojoules?|calories?|k|kelvin|s|sec|seconds?|min|minutes?|h|hr|hrs|hours?|days?|years?|cm|mm|m|km|meters?|metres?|centimeters?|ppm|amu|u|°c|m³|cm³|dm³|atoms?|molecules?|particles?|ions?|units?|electrons?)$/i;
  const wordy=tok=>/^[A-Za-z]{2,}[.,:;]?$/.test(tok)&&!UNITS.test(tok.replace(/[.,:;]$/,""))&&!/^[A-Z][a-z]?$/.test(tok);
  const unwrap=x=>{ x=x.trim(); if(/^\(.*\)$/.test(x)){ let d=0, ok=true; for(let i=0;i<x.length;i++){ if(x[i]==="(") d++; else if(x[i]===")"){ d--; if(d===0&&i<x.length-1){ ok=false; break; } } } if(ok) return x.slice(1,-1).trim(); } return x; };
  /* Fractions (Dec 25 v2). A "/" is a unit slash (g/mol, J/g·K, and/or) when letters touch it on both sides.
     Any other "/" splits its own term: terms end at operators (x × * · ÷ + −) and at words, so
     "5.0 g/30.0 g x 100" keeps the 100 outside, and "10 g x (1 mol/44 g)" stacks the factor inside the parentheses.
     Dates (12/25/2026) and terms with two slashes are left as typed. */
  const isUnit=(L,R)=>/[A-Za-zΩ°µμ·]$/.test(L)&&/^[A-Za-zΩ°µμ]/.test(R)&&!/[₀-₉⁰¹²³⁴-⁹]$/.test(L);
  /* split a side into [term, op, term, ...] without regex lookbehind (old Safari can't parse it) */
  function splitOps(t){ const out=[]; let cur="", i=0;
    while(i<t.length){ const sp=t.slice(i).match(/^\s+[x×*·÷+−–-]\s+/);
      if(sp&&!/^10[⁰¹²³⁴-⁹⁻]/.test(t.slice(i+sp[0].length))){ out.push(cur,sp[0]); cur=""; i+=sp[0].length; continue; }
      const c=t[i], pv=t[i-1]||"", nx=t[i+1]||"";
      if(c===";"||(c===","&&/\s/.test(nx))){ out.push(cur,c); cur=""; i++; continue; }
      if("x×*÷+".includes(c)&&/[0-9)\u0002]/.test(pv)&&/[0-9(\u0001]/.test(nx)&&!/^10[⁰¹²³⁴-⁹⁻]/.test(t.slice(i+1))){ out.push(cur,c); cur=""; i++; continue; }
      cur+=c; i++; }
    out.push(cur); return out; }
  function side(t,keep){
    if(/\d\s*\/\s*\d+\s*\/\s*\d/.test(t)) return t;
    const store=[]; const ph=x=>{ store.push(x); return "\u0001"+(store.length-1)+"\u0002"; };
        const unwrapR=x=>{ const y=x.trim(), m=y.match(/^\u0001(\d+)\u0002$/); if(m&&typeof store[+m[1]]==="string"&&/^\(.*\)$/.test(store[+m[1]])) return store[+m[1]].slice(1,-1).trim(); return y; };
    function term(x,inParen){ const sl=[]; for(let i=0;i<x.length;i++) if(x[i]==="/"&&!isUnit(x.slice(0,i),x.slice(i+1))) sl.push(i);
      if(sl.length!==1) return null; const i=sl[0]; let L=x.slice(0,i), R=x.slice(i+1);
      const lt=L.split(/(\s+)/), rt=R.split(/(\s+)/); let a=lt.length; while(a>0&&!wordy(lt[a-1])) a--; let z=0; while(z<rt.length&&!wordy(rt[z])) z++;
      const pre=lt.slice(0,a).join(""), num=lt.slice(a).join(""), den=rt.slice(0,z).join(""), post=rt.slice(z).join("");
      if(!num.trim()||!den.trim()) return null; if(inParen&&(pre.trim()||post.trim())) return null;
      if(keep) return pre+ph({fr:[unwrapK(num),unwrapK(den)]})+post;
      const ws=num.match(/^\s*/)[0]; return pre+ws+ph({fr:[unwrapR(num),unwrapR(den)]})+(post?" "+post.trim():""); }
    /* keep mode (math box): every typed character stays in the output, removed ones are hidden, so the caret can be mapped */
    const unwrapK=x=>{ const m=x.match(/^(\s*)\u0001(\d+)\u0002(\s*)$/); if(m&&typeof store[+m[2]]==="string"&&/^\(.*\)$/.test(store[+m[2]])){ const g=store[+m[2]]; return m[1]+HID("(")+g.slice(1,-1)+HID(")")+m[3]; } return x; };
    /* parentheses, innermost first */
    for(let k=0;k<12;k++){ const nt=t.replace(/\(([^()\u0001]*(?:\u0001\d+\u0002[^()\u0001]*)*)\)/g,(m,c)=>{ const f=term(c,true); return f===null? ph(m) : ph({wrap:f}); }); if(nt===t) break; t=nt; }
    /* top level: split into terms */
    t=splitOps(t).map((x,j)=>j%2?x:(term(x,false)??x)).join("");
    const out=x=>x.replace(/\u0001(\d+)\u0002/g,(m,n)=>{ const v=store[+n]; return typeof v==="string"? out(v) : v.wrap!=null? BP("(")+out(v.wrap)+BP(")") : FR(out(v.fr[0]),out(v.fr[1]),keep); });
    return out(t); }
  function fractions(t,keep){ return t.split(/(\s*=\s*|\s*→\s*)/).map((x,i)=>i%2?x:side(x,keep)).join(""); }

  /* ---- live boxes ---- */
  let busy=false;
  /* Undo. A browser forgets its undo steps when a script changes a box, so each formatted box keeps its own. Typing without a pause is one step */
  const hist=el=>el._cfH&&el._cfH.v===el.value?el._cfH:null;
  const at=el=>el.selectionStart==null?el.value.length:el.selectionStart;
  function begin(el){ if(!hist(el)) el._cfH={v:el.value,at:at(el),past:[],next:[],t:0,back:false}; }
  function record(el,from,pos){ let h=el._cfH; if(!h||h.v!==from) h=el._cfH={v:from,at:pos,past:[],next:[],t:0,back:false}; if(el.value===h.v){ h.at=at(el); return; }
    const now=Date.now(), back=el.value.length<h.v.length; if(!h.past.length||now-h.t>700||back!==h.back||Math.abs(el.value.length-h.v.length)>3){ h.past.push([h.v,h.at]); if(h.past.length>200) h.past.shift(); }
    h.next=[]; h.v=el.value; h.at=at(el); h.t=now; h.back=back; }
  function step(el,from,to){ const h=hist(el); if(!h||!h[from].length) return false; h[to].push([h.v,h.at]); const [v,p]=h[from].pop(); h.v=v; h.at=p; h.t=0; el.value=v; try{ el.setSelectionRange(p,p); }catch(e){}
    busy=true; try{ el.dispatchEvent(new Event("input",{bubbles:true})); } finally{ busy=false; } return true; }
  const own=t=>(t instanceof HTMLTextAreaElement||(t instanceof HTMLInputElement&&/^(text|search|)$/.test(t.type||"")))&&!t.closest("[data-nofmt],.nofmt")&&!t.readOnly&&!t.disabled;
  function undoKey(e){ const k=(e.key||"").toLowerCase(), m=(e.ctrlKey||e.metaKey)&&!e.altKey; if(e.defaultPrevented||!m||k!=="z"&&k!=="y"||!own(e.target)||!e.target._cfT) return; e.preventDefault(); k==="y"||e.shiftKey?step(e.target,"next","past"):step(e.target,"past","next"); }
  /* What was typed. st = {v: what the box shows, raw: what the student typed}. Keys at the end are added to raw and the whole line is formatted again,
     so typing and pasting always give the same result. After a change in the middle, the text in the box is the new start */
  function next(st,v){ const raw=st&&v.length>st.v.length&&v.startsWith(st.v)?st.raw+v.slice(st.v.length):v; return {raw,v:format(raw)}; }
  /* A digit or a sign that is typed inside an exponent or a subscript, or in place of one, takes its level: ²³⁵₉₂U with 5 changed to 8 is ²³⁸₉₂U, and 10¹⁴ becomes 10⁻¹⁴ */
  const lev=c=>c&&SUPC.includes(c)?"p":c&&SUBC.includes(c)?"b":"", isD=c=>/[0-9⁰¹²³⁴-⁹₀-₉]/.test(c||"");
  function level(el,was,v,pos){ const add=v[pos-1]||"", tailN=v.length-pos, pre=pos-1, cut=was.slice(pre,was.length-tailN);
    if(!/^[-−+0-9]$/.test(add)||was.slice(0,pre)!==v.slice(0,pre)||was.slice(was.length-tailN)!==v.slice(pos)||was.length-tailN<pre) return null;
    const L=was[pre-1], R=was[was.length-tailN], g=el._cfG, D=isD(add); let k="";
    if(cut) k=lev(cut[0])&&isD(cut[0])===D?lev(cut[0]):"";
    else if(g&&g.v===was&&g.at===pre&&g.d===D) k=g.k;
    else if(lev(R)==="p"&&!(D&&/[⁺⁻]/.test(R)&&lev(L)!=="p")&&!(!D&&lev(L)==="p")) k="p"; else if(lev(L)==="p"&&lev(R)==="b"&&D) k="p"; else if(lev(L)==="b"&&lev(R)==="b") k="b";
    if(!k) return null; return v.slice(0,pre)+(k==="p"?sup(add):sub(add))+v.slice(pos); }
  function fix(el){ if(busy||!el||el.dataset.nofmt!=null||el.classList.contains("nofmt")) return;
    let v=el.value, pos=at(el); const was=el._cfH?el._cfH.v:null, p0=el._cfH?el._cfH.at:0; if(was===v) return;   // some boxes listen twice
    /* 6.02 × 10³² with its power deleted: the next digit is the new power, not a part of the number 10 */
    const left=v.slice(0,pos); if(was!=null&&v.length<was.length&&/× 10[⁻]?$/.test(left)&&/× 10[⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(was)) el._cfX=left.length;
    else if(el._cfX!=null){ const m=/^([\s\S]*× 10)(⁻?)([-−0-9])$/.exec(left); if(m&&left.length===el._cfX+1){ const add=m[1]+"^"+(m[2]?"-":"")+(m[2]&&/[-−]/.test(m[3])?"":m[3]); v=add+v.slice(pos); pos=add.length; if(/[-−]$/.test(add)){ const n=m[1]+"⁻"; el.value=n+v.slice(pos); try{ el.setSelectionRange(n.length,n.length); }catch(e){} el._cfX=n.length; el._cfT=true; if(was!=null) record(el,was,p0); return; } } el._cfX=null; }
    /* remember the level of a character that was deleted */
    if(was!=null&&v.length===was.length-1&&was.slice(0,pos)===v.slice(0,pos)&&was.slice(pos+1)===v.slice(pos)){ const c=was[pos]; el._cfG0=lev(c)?{k:lev(c),d:isD(c)}:null; } else el._cfG0=null;
    const lv=was!=null&&el._cfX==null?level(el,was,el.value,pos):null; el._cfG=null;
    if(lv!=null){ el.value=lv; try{ el.setSelectionRange(pos,pos); }catch(e){} el._cfT=true; el._cfR=null; record(el,was,p0); busy=true; try{ el.dispatchEvent(new Event("input",{bubbles:true})); } finally{ busy=false; } return; }
    const st=next(el._cfR&&el._cfR.v===was?el._cfR:null,v), f=st.v; el._cfR=st;
    if(el._cfG0&&f===v) el._cfG={...el._cfG0,v,at:pos};
    if(f!==el.value){ const np=pos===v.length?f.length:format(v.slice(0,pos)).length; el.value=f; try{ if(document.activeElement===el) el.setSelectionRange(np,np); }catch(e){} el._cfT=true;
      if(was!=null) record(el,was,p0);
      busy=true; try{ el.dispatchEvent(new Event("input",{bubbles:true})); } finally{ busy=false; } }
    else if(was!=null) record(el,was,p0); }
  function attach(el,o={}){ if(o.live){ const {live,...rest}=o; attach(el,rest); return mathBox(el); }
    if(!el||el._cfOn) { if(el&&o.preview&&!el._cfPrev) addPrev(el,o.preview); return el; }
    el._cfOn=true; el.addEventListener("input",()=>{ if(!busy) fix(el); upd(el); });
    if(o.preview) addPrev(el,o.preview); fix(el); upd(el); return el; }
  function addPrev(el,p){ const box=p===true? Object.assign(document.createElement("div"),{className:"cf-preview"}) : p; if(p===true) el.insertAdjacentElement("afterend",box); el._cfPrev=box; }
  function upd(el){ if(el._cfPrev) el._cfPrev.innerHTML=el.value?html(el.value,{fractions:true}):""; }
  function attachAll(root,sel){ (root||document).querySelectorAll(sel||'input[type="text"],input:not([type]),textarea').forEach(x=>attach(x)); }


  /* ---- math box (Dec 25): fractions stack where the student types ----
     The real input/textarea stays in place, focused and transparent, on top of a display drawn from its value.
     Everything else (el.value, input events, Enter, undo, phone keyboards, saving, grading) is unchanged. */
  let mbCss=false;
  function mbStyle(){ if(mbCss) return; mbCss=true; const st=document.createElement("style"); st.textContent=
   ".cf-mb{position:relative;display:inline-block;vertical-align:middle;max-width:100%}"+
   ".cf-mb>.cf-mb-in{position:absolute!important;inset:0;width:100%!important;height:100%!important;opacity:0;color:transparent;background:transparent;caret-color:transparent;font-size:16px;resize:none;z-index:1;cursor:text}"+
   ".cf-mb-show{box-sizing:border-box;min-height:2.4em;padding:.35em .55em;border:1.5px solid #9fb3ba;border-radius:8px;background:#fff;line-height:1.5;white-space:pre-wrap;word-break:break-word;font:inherit;color:inherit;display:flex;flex-wrap:wrap;align-items:center;align-content:center}"+
   ".cf-mb.cf-focus .cf-mb-show{border-color:#0b4c5b;box-shadow:0 0 0 3px rgba(64,186,210,.25)}"+
   ".cf-mb.ok .cf-mb-show{border-color:#2e8b57;background:#eef8f1}.cf-mb.no .cf-mb-show{border-color:#c40000;background:#fbeeee}"+
   ".cf-mb-show .cf-car{display:inline-block;width:0;height:1.15em;border-left:1.5px solid currentColor;margin-right:-1.5px;vertical-align:middle;animation:cfBlink 1s steps(1) infinite}"+
   ".cf-mb-show .cf-sel{background:rgba(64,186,210,.35)}"+
   ".cf-mb-show .cf-ph{color:#8a9aa0}"+".cf-mb-line{display:block;flex:1 1 100%;width:100%;min-width:0}"+
   "@keyframes cfBlink{50%{opacity:0}}"; document.head.appendChild(st); }
  const textNodes=root=>{ const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT), a=[]; let n; while((n=w.nextNode())) a.push(n); return a; };
  const isHid=n=>!!(n.parentElement&&n.parentElement.closest(".cf-h"));
  function mathBox(el){ if(!el||el._cfMath) return el; el._cfMath=true; const had=document.activeElement===el; mbStyle(); attach(el);
    const wrap=document.createElement("span"); wrap.className="cf-mb"; const show=document.createElement("div"); show.className="cf-mb-show"; show.setAttribute("aria-hidden","true");
    const cs=getComputedStyle(el); const w=el.style.width||(el.offsetWidth?el.offsetWidth+"px":""); if(w) wrap.style.width=w; else wrap.style.width="100%";
    if(el.tagName==="TEXTAREA"&&el.offsetHeight) show.style.minHeight=el.offsetHeight+"px";
    show.style.fontSize=Math.max(16,parseFloat(cs.fontSize)||16)+"px"; show.style.textAlign=cs.textAlign;
    el.parentNode.insertBefore(wrap,el); wrap.appendChild(show); wrap.appendChild(el); el.classList.add("cf-mb-in");
    const mirror=()=>{ wrap.classList.toggle("ok",el.classList.contains("ok")); wrap.classList.toggle("no",el.classList.contains("no")||el.classList.contains("bad")); };
    new MutationObserver(mirror).observe(el,{attributes:true,attributeFilter:["class"]});
    /* map: a click on the display -> index in the value */
    const idxAt=(x,y)=>{ let node=null, off=0;
      if(document.caretPositionFromPoint){ const c=document.caretPositionFromPoint(x,y); if(c){ node=c.offsetNode; off=c.offset; } }
      else if(document.caretRangeFromPoint){ const r=document.caretRangeFromPoint(x,y); if(r){ node=r.startContainer; off=r.startOffset; } }
      if(!node||!show.contains(node)) return el.value.length;
      if(node.nodeType!==3){ const kids=[...node.childNodes].slice(0,off); let n2=0; kids.forEach(k=>n2+=(k.textContent||"").replace(/\u200b/g,"").length); const pre=textNodes(show); let tot=0; for(const t of pre){ if(node.contains(t)) break; tot+=t.nodeValue.length; } return Math.min(el.value.length,tot+n2); }
      let tot=0; for(const t of textNodes(show)){ if(t===node) return Math.min(el.value.length,tot+off); if(!t.parentElement.closest(".cf-car")) tot+=t.nodeValue.length; } return el.value.length; };
    /* draw: value -> display, with the caret (or selection) put back at its index */
    const draw=()=>{ const v=el.value, foc=document.activeElement===el && !el.readOnly && !el.disabled;
      wrap.classList.toggle("cf-focus",foc);
      if(!v){ show.innerHTML=foc?'<span class="cf-car"></span>':(el.placeholder?`<span class="cf-ph">${esc(el.placeholder)}</span>`:"&#8203;"); return; }
      show.innerHTML=`<span class="cf-mb-line">${html(v,{fractions:true,keep:true})}</span>`;
      if(!foc) return;
      const a=el.selectionStart??v.length, b=el.selectionEnd??a;
      const nodes=textNodes(show); let tot=0, placed=false;
      const put=(t,off)=>{ const car=document.createElement("span"); car.className="cf-car";
        if(isHid(t)){ const h=t.parentElement.closest(".cf-h"); h.parentNode.insertBefore(car, off===0? h : h.nextSibling); }
        else { const r=t.splitText(off); r.parentNode.insertBefore(car,r); } placed=true; };
      if(b>a){ /* selection: highlight the chosen characters */
        for(const t of nodes){ const s0=tot, e0=tot+t.nodeValue.length; tot=e0; if(isHid(t)||e0<=a||s0>=b) continue; const i0=Math.max(a,s0)-s0, i1=Math.min(b,e0)-s0; let mid=t; if(i0>0) mid=t.splitText(i0); if(i1-i0<mid.nodeValue.length) mid.splitText(i1-i0); const sp=document.createElement("span"); sp.className="cf-sel"; mid.parentNode.insertBefore(sp,mid); sp.appendChild(mid); }
        return; }
      for(let k=0;k<nodes.length&&!placed;k++){ const t=nodes[k], L=t.nodeValue.length;
        if(a>=tot&&a<=tot+L){ const last=k===nodes.length-1;
          if(isHid(t)){ if(a===tot) put(t,0); else if(last) put(t,1); }
          else put(t,a-tot); }
        tot+=L; }
      if(!placed) show.appendChild(Object.assign(document.createElement("span"),{className:"cf-car"})); };
    el._cfDraw=draw;
    ["input","keyup","keydown","focus","blur","select","click","mouseup","touchend"].forEach(e=>el.addEventListener(e,()=>setTimeout(draw,0)));
    document.addEventListener("selectionchange",()=>{ if(document.activeElement===el) draw(); });
    /* clicks: the transparent box is on top; find where the student clicked in the drawing */
    el.addEventListener("pointerdown",ev=>{ if(ev.button>0) return; el.style.pointerEvents="none"; const i=idxAt(ev.clientX,ev.clientY); el.style.pointerEvents="";
      ev.preventDefault(); el.focus(); try{ el.setSelectionRange(i,i); }catch(e){} draw(); });
    /* up/down: hop between numerator and denominator */
    el.addEventListener("keydown",ev=>{ if(ev.key!=="ArrowUp"&&ev.key!=="ArrowDown") return; const car=show.querySelector(".cf-car"); if(!car) return; const fr=car.closest(".cf-fr"); if(!fr) return; const r=car.getBoundingClientRect(), part=car.parentElement.closest(".cf-fr>span");
      const kids=[...fr.children].filter(c=>!c.classList.contains("cf-h")); const target= ev.key==="ArrowDown"? kids[1] : kids[0]; if(!target||target===part) return; const tr=target.getBoundingClientRect();
      ev.preventDefault(); el.style.pointerEvents="none"; const i=idxAt(Math.min(Math.max(r.left,tr.left+1),tr.right-1),tr.top+tr.height/2); el.style.pointerEvents=""; try{ el.setSelectionRange(i,i); }catch(e){} draw(); });
    /* value set from code (restored answers, resets) */
    const proto=Object.getPrototypeOf(el), d=Object.getOwnPropertyDescriptor(proto,"value");
    if(d&&d.set) Object.defineProperty(el,"value",{configurable:true,get(){ return d.get.call(this); },set(x){ d.set.call(this,x); if(!busy) setTimeout(()=>{ fix(el); draw(); },0); }});
    /* a box that becomes a math box as the student taps it moves in the page, which drops its focus: give the focus back */
    if(had&&document.activeElement!==el) el.focus({preventScroll:true});
    draw(); return el; }
  /* a box that holds one nuclear symbol (counting, isotopes, ions): the first number goes to the top left, a space moves to the bottom left, and what follows the symbol is the charge.
     Mg-24 stays as it is */
  function symbol(v){ v=String(v); const SUPD=SUPC.slice(0,10), SUBD=SUBC.slice(0,10), ZW="\u200b";
    let out="", stage="pre", mode="sup", sawPre=false, letters="";
    const post=[];
    for(const ch of v.replace(/(^|[⁰¹²³⁴-⁹0-9])(m)(?=[/_ ,A-Z\u200b])/g,"$1ᵐ")){
      if(stage==="pre"){ if(ch==="ᵐ"){ out+=ch; continue; }
        if(/[-−–]/.test(ch)&&mode==="sup"&&sawPre){ out+=ZW; mode="sub"; continue; }
        if(ch==="_"&&!sawPre){ out+=ZW; mode="sub"; continue; }
        const a=SUPD.indexOf(ch), b=SUBD.indexOf(ch);
        if(a>=0){ out+=ch; sawPre=true; mode="sup"; continue; }
        if(b>=0){ out+=ch; sawPre=true; mode="sub"; continue; }
        if(ch===ZW){ out+=ZW; mode="sub"; continue; }
        if((ch==="₊"||ch==="+")&&mode==="sub"&&!/[₀-₉₋₊]$/.test(out)){ out+="₊"; continue; }
        if((ch==="₋"||/[-−–]/.test(ch))&&mode==="sub"&&!/[₀-₉₋]$/.test(out)){ out+="₋"; continue; }
      if(/[0-9]/.test(ch)){ out+= mode==="sup"? SUPD[+ch] : SUBD[+ch]; sawPre=true; continue; }
        if(ch==="^"){ mode="sup"; continue; }
        if(ch==="_"||ch===" "||ch===","||ch==="/"){ if(sawPre){ out+=ZW; mode="sub"; } continue; }
        if(/[A-Za-zαβγ]/.test(ch)){ stage="sym"; out=out.replace(/^\u200b?([₀-₉]+)([⁰¹²³⁴-⁹]+)$/,"$2$1"); letters+=ch; out+=ch; continue; }
        continue;
      }
      if(stage==="sym" && /[A-Za-z]/.test(ch)){ letters+=ch; out+=ch; continue; }
      stage="post";
      if(ch===" ") continue;
      post.push(ch);
    }
    if(!post.length) return out;
    const raw=post.map(c=>{ const a=SUPD.indexOf(c); if(a>=0) return String(a); if(c==="⁺") return "+"; if(c==="⁻"||c==="−"||c==="–"||c==="‑") return "-"; return c; }).join("");
    if(letters.length>2 || (!sawPre && /^-\d/.test(raw))) return out+raw.replace(/[^0-9-]/g,"");   // hyphen notation stays plain
    return out+raw.replace(/[^0-9+-]/g,"").replace(/^([+-])([0-9]+)$/,"$2$1").replace(/^1(?=[+-]$)/,"").split("").map(c=>c==="+"?"⁺":c==="-"?"⁻":SUPD[+c]).join("");
  }
  /* a box that holds one electron configuration (orbital pages): the number after s, p, d or f goes up, and letters get the right capitals */
  function config(str) { str=String(str); const SUP=SUPC.slice(0,10), CAP={d:10,f:14};
    let out = '', depth = 0, afterSub = false, subLetter = '', run = '', bracketPos = 0;
    for (let k = 0; k < str.length; k++) {
      let ch = str[k];
      if (ch === '^') continue;
      if (ch === '[') { depth = 1; bracketPos = 0; afterSub = false; run = ''; out += ch; continue; }
      if (ch === ']') { depth = 0; afterSub = false; run = ''; out += ch; continue; }
      if (depth) { // noble-gas symbol inside brackets: capitalize correctly
        if (/[a-z]/i.test(ch)) { ch = bracketPos === 0 ? ch.toUpperCase() : ch.toLowerCase(); bracketPos++; }
        out += ch; continue;
      }
      const supIdx = SUP.indexOf(ch);
      if (supIdx >= 0) { if (afterSub || run) { run += supIdx; afterSub = false; } out += ch; continue; }
      if (/[0-9]/.test(ch)) {
        if (out.endsWith(']')) out += ' ';
        if (afterSub && /[spdf]/i.test(str[k + 1] || '')) { out += ' ' + ch; afterSub = false; continue; }
        if (afterSub) { out += SUP[+ch]; run = ch; afterSub = false; continue; }
        if (run) {
          const cand = run + ch;
          if ((subLetter === 'd' || subLetter === 'f') && run === '1' && +cand <= CAP[subLetter]) { out += SUP[+ch]; run = cand; continue; }
          out += ' ' + ch; run = ''; continue;
        }
        out += ch; continue;
      }
      if (/[spdf]/i.test(ch) && /[1-7]$/.test(out)) { ch = ch.toLowerCase(); out += ch; afterSub = true; subLetter = ch; run = ''; continue; }
      afterSub = false; run = '';
      out += ch;
    }
    return out;
  }
  /* a box where students write a formula from memory: every number after a symbol or a parenthesis goes down, also in a wrong formula. A dot or * is the dot of a hydrate only where the page says so */
  const formula=v=>String(v).replace(/([A-Za-z)\]₀-₉])([0-9]+)/g,(m,a,n)=>a+sub(n)).replace(/(^|[^A-Za-z)\]₀-₉⁰¹²³⁴-⁹])([₀-₉]+)/g,(m,a,n)=>a+[...n].map(unB).join(""));
  /* a box for a number or a conversion factor: after x 10, a space, ^ or - starts the exponent. 1.05e24 becomes 1.05 × 10²⁴ */
  function power(s,factor){ let t=String(s); const up=x=>sup(x.replace(/[−–]/g,"-"));
    t=t.replace(/(\d)\s*[x×*X]\s*10\s*[-−–](\d*)$/,(m,a,e)=>`${a} × 10⁻${up(e)}`);
    t=t.replace(/(\d|^)\s*[x×*X]\s*10(?:\s+|\^)\(?([-−–]?\d+)\)?/g,(m,a,e)=>`${a}${a?" ":""}× 10${up(e)}`);
    t=t.replace(/(\d)\s*[eE]\s*\(?([-−–]?\d+)\)?/g,(m,a,e)=>`${a} × 10${up(e)}`);
    t=t.replace(/(\d)\s*\^\s*\(?([-−–]?\d+)\)?/g,(m,a,e)=>a+up(e));
    if(factor) t=t.replace(/^\s*10(?:\s+|\^)\(?([-−–]?\d+)\)?/,(m,e)=>"10"+up(e));
    return t.replace(/(\d[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)([-−–]?\d+)/g,(m,a,d)=>a+up(d)); }
  /* a box for a unit: degC becomes °C, and g H2O becomes g H₂O */
  const degree=s=>String(s).replace(/deg\s*/gi,"°").replace(/\^\s*o/g,"°").replace(/°\s*c\b/g,"°C").replace(/°\s*c$/,"°C");
  const unit=s=>String(s).split(/(\s+)/).map(t=>/^[A-Z(][A-Za-z0-9()]*$/.test(t)&&/[A-Z]/.test(t)?t.replace(/\d+/g,sub):t).join("");
  /* formats a box with one of the functions above and keeps the cursor in its place */
  function live(el,f){ const v=el.value, at=el.selectionStart==null?v.length:el.selectionStart, n=f(v); if(n===v) return; const np=at===v.length?n.length:Math.min(n.length,f(v.slice(0,at)).length); el.value=n; try{ if(document.activeElement===el) el.setSelectionRange(np,np); }catch(e){} }
  const api={format,next,formula,power,degree,unit,live,symbol,config,canBe,joins,ion,ionFormat,roles,tail,caps,isFormula,ELEMENTS:EL,IONS:POLY,plain,html,attach,attachAll,fix,mathBox,version:"2027-01"};
  /* Fe+3 in a box with nothing else: while students type it could still become an equation, so it waits until they leave the box */
  const leave=el=>{ const v=el.value; let n=null; const q=/^\s*[A-Za-z0-9()]+[-−–+][0-9]\s*$/.test(v)&&ion(v.trim());
    if(q&&canBe(v.trim().slice(0,q.b),q.n||"1",q.z)&&!/^(?:[CHN]|[a-z]{1,2})-/.test(v.trim())) n=ionFormat(v.trim());
    else{ const m=/^([\s\S]*[\s(=:,])([A-Z][a-z]?)(?:([-−+])([1-4])|\s([1-4])([-−+]))$/.exec(v); if(m&&!/^[CHN]$/.test(m[2])&&canBe(m[2],m[4]||m[5],unS(sup(m[3]||m[6])))) n=m[1]+ionFormat(m[2]+(m[4]||m[5])+(m[3]||m[6]));
      else{ const k=/^([A-Z][a-z]?)\s([1-4])([-−])$/.exec(v); if(k) n=ionFormat(v); } }
    if(n==null||n===v) return; const p0=at(el); el.value=n; el._cfT=true; record(el,v,p0); busy=true; try{ el.dispatchEvent(new Event("input",{bubbles:true})); } finally{ busy=false; } };
  const W=globalThis; W.ChemFmt=api; if(W.AS) W.AS.FMT=api;
  /* every text box on the page formats as the student types */
  if(typeof document!=="undefined"){ [["input",fix],["focusout",leave],["focusin",begin]].forEach(([k,f])=>document.addEventListener(k,ev=>{ if(own(ev.target)) f(ev.target); },k==="focusout")); document.addEventListener("keydown",undoKey); }
})();
