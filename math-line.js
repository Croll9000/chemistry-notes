/* math-line.js: AS.MATHLINE, a line of math that formats itself while students type. No buttons are needed.
   It uses math-line.css. setup.js needs it. Other tools can use the line with a reader of their own.

   const L=AS.MATHLINE.line(host,{label, read, value, max, cls, onInput, onEnter})
     read(text) returns {html(caret, selection, wrong)}. AS.MATHLINE.reader(options) makes one for calculations
     L.value  L.input  L.focus()  L.set(text)  L.wrong([start,end]) marks a part that needs another look, until the next change
     L.cut([[start,end], ...]) crosses out units that cancel      onLeave(-1 or 1)  the up or down arrow was pressed and there is no other row in this line
   The text in the input is never changed, so undo, paste and a phone's keyboard work as usual. The formatted view lies under a clear input.

   AS.MATHLINE.reader({vars, units, chain, free})   reads a calculation. calc-builder.js uses it with free
     vars   {key:{h:"ΔH<sub>lattice</sub>", names:["ΔH lattice", ...]}}  the symbols. Spaces, _ and capital letters don't matter in a name
     units  the units that can follow a number, such as ["g","J/g·K"]
     chain  true for dimensional analysis: numbers with units and substances, and no symbols
     free   true when students may use names of their own, such as x. In a tree they are {k:"w", name}
     subs   the substances of the question, so H2O after m or n is a subscript and h2o is written as H2O       half   t1/2 or T1/2 is the half-life
   guess(text) returns the rest of what is being typed. It is shown in gray, and Tab, the right arrow or a tap adds it. show(text) formats it
   How to get out of a fraction: =, x, a second space, the right arrow, or a click to its right. One space is enough when nothing more belongs there
  ring:true  a right click, a long press or Ctrl+Space opens the round menu
What students can type:
     delta H lattice, dH lattice, ΔHlattice     Δ, and what follows the letter is a subscript       M1, M_1    subscripts
     (1 mol Al/26.98 g Al)   a / makes a fraction. A / inside a unit, such as g/cm3, stays          x * ×      times
     6.02e23, 6.02 x 10^23   powers of ten       cm3, T^2   superscripts       CuSO4 after a unit   subscripts
     log, ln, sqrt or √       10^-3.5   any power       ->   an arrow, for amounts that change step by step       ≈   works like = */
(function(){
"use strict";
const A=globalThis.AS=globalThis.AS||{}, M=A.MATHLINE={}, MINUS="−";
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const LOW="₀₁₂₃₄₅₆₇₈₉", HIGH="⁰¹²³⁴⁵⁶⁷⁸⁹", low=c=>{ const i=LOW.indexOf(c); return i<0?c:String(i); }, skip=c=>/[\s_{}^]/.test(c);
/* a symbol as the plain letters that are compared: Δ, letters, digits and the sign of an ion */
M.plain=t=>String(t).replace(/<[^>]*>/g,"").replace(/delta\s*/gi,"Δ").replace(/[∆△]/g,"Δ").replace(/[₀-₉]/g,low).replace(/[⁰¹²³⁴-⁹]/g,c=>String(HIGH.indexOf(c))).replace(/ₐ/g,"a").replace(/⁺/g,"+").replace(/[⁻−–]/g,"-").replace(/[\s_{}^]/g,"");
const plainChar=c=>c==="⁺"?"+":/[⁻−–]/.test(c)?"-":/[∆△]/.test(c)?"Δ":HIGH.includes(c)?String(HIGH.indexOf(c)):c==="ₐ"?"a":low(c);
/* how far a name goes in the text from i. null when it does not match */
const match=(raw,i,name)=>{ let r=i, exact=true; for(let n=0;n<name.length;n++){ if(n) while(r<raw.length&&skip(raw[r])) r++; if(r>=raw.length) return null; const w=name[n];
    if(w==="Δ"){ const d=/^delta/i.exec(raw.slice(r,r+5)); if(d){ r+=5; continue; } if(raw[r]==="d"){ r++; continue; } }
    const c=plainChar(raw[r]); if(c!==w){ if(c.toLowerCase()!==w.toLowerCase()) return null; exact=false; } r++; } if(raw[r]==="}") r++; return {e:r,exact}; };
const NUM=/(?:\d[\d,]*\.?\d*|\.\d+)(?:\s*[x×*·]\s*10\s*(?:\^\s*[-+−–]?\d*|[⁰¹²³⁴-⁹⁻]+)|[eE][-+−]?\d+)?/y, TIMES=/^\s*[xX×*·•⋅](?=\s*(?:[-−–(\d.]|$))|^\s+[xX](?=\s+[A-Za-zΔ∆√%])/, OP={"×":"×","*":"×","·":"×","•":"×","⋅":"×","+":"+","-":"-","−":"-","–":"-"};

/* ---------- predictions: is a digit an exponent, a subscript, a charge or a plain number? ---------- */
const ELS=new Set("H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce W Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Th U Pu Am".split(" "));
const FORM=/^\d*(?:[A-Z][a-z]?\d*|\((?:[A-Z][a-z]?\d*)+\)\d*)+(?:\^?\d*[-+−–⁺⁻]?)?$/, isForm=t=>FORM.test(t)&&t.match(/[A-Z][a-z]?/g).every(e=>ELS.has(e)), COMMON=/^(?:H2O|HCl|NaOH|KOH|HNO3|H2SO4|O2|H2|N2|CO2|NaCl|acid|base)$/;
/* what is written as a subscript after the letter of a quantity: T final, q water, Ka */
const SUBW=/^(?:i|f|init|initial|fin|final|water|metal|rxn|reaction|soln|sol|solution|sys|system|surr|surroundings|cal|calorimeter|acid|base|tot|total|avg|average|hot|cold|lost|gained|solute|solvent|gas|liquid|ice|STP|H\+|OH-)$/i, KSUB=/^(?:a|b|w|c|p|sp|eq|f)$/, QTY=/^[mnMVPTqQcdDNE]$/;
/* 2.09 x 104 is a power of ten when that gives a number of this question */
const sciAt=(t,o)=>{ const y=/^(([1-9]\.\d+)\s*[x×*·]\s*10)([2-9])(?![\d.])/.exec(t); return y&&(o.sci||[]).some(v=>Math.abs(y[2]*10**y[3]/v-1)<.02)?[y[0],null,null,y[1],y[3]]:null; };
/* the role of each character: "" plain, "b" subscript, "p" superscript. hid: ^ and _ are not shown */
const forced=(t,o)=>{ for(let i=0;i<t.length;i++) if(t[i]==="^"||t[i]==="_"){ const up=t[i]==="^", r=up?"p":"b"; o.r[i]=r; o.hid[i]=1; let j=i+1; while(j<t.length&&(up?/[-+−–\d]/:/[A-Za-z\d]/).test(t[j])) o.r[j++]=r; i=j-1; } return o; };
const chemRoles=t=>{ const o={r:Array(t.length).fill(""),hid:{}}; for(let i=1;i<t.length;i++) if(/\d/.test(t[i])&&(/[A-Za-z)\]]/.test(t[i-1])||/\d/.test(t[i-1])&&o.r[i-1]==="b")) o.r[i]="b";
  const m=/^(.*?[A-Za-z)\]])(\d*)(\s*\^?\s*)(\d*)([-+−–])$/.exec(t); if(m){ const e=t.length; o.r[e-1]="p"; if(m[3]) for(let i=e-1-m[4].length;i<e;i++) o.r[i]="p"; else if(m[2]&&(/^\d*[A-Z][a-z]?$/.test(m[1])?true:m[2].length>1)) o.r[e-2]="p"; } return forced(t,o); };
const unitRoles=t=>{ const o={r:Array(t.length).fill(""),hid:{}}; for(let i=1;i<t.length;i++) if(/[-−–]/.test(t[i])&&/[A-Za-z]/.test(t[i-1])&&/\d/.test(t[i+1]||"")||/\d/.test(t[i])&&(/[A-Za-z)]/.test(t[i-1])||o.r[i-1]==="p")) o.r[i]="p"; return forced(t,o); };
/* gO2 -> 1, molH2O -> 3: how much of the word after a number is its unit */
const LEN=/^(?:cm|m|dm|mm|km)\^?[23]$/i;
const unitLen=(w,units)=>{ if(/^[A-Z]/.test(w)&&/\d/.test(w)&&isForm(w)&&!(units||[]).includes(w)&&!LEN.test(w)) return 0; const c=w.replace(/[\d^_]/g,"").toLowerCase(); if((units||[]).some(u=>u.replace(/[\d^]/g,"").toLowerCase()===c)) return w.length; const m=/^(mol|kg|mg|mL|ml|kJ|g|L|J)(?=[A-Z(])/.exec(w); if(m&&isForm(w.slice(m[0].length))) return m[0].length; return isForm(w)&&/\d|[-+−–]$/.test(w)&&!/^(?:[KCNJLMV]|[a-z].*)\d$/.test(w)?0:w.length; };
/* units with the capital letters that they should have. Only done after the student has moved on */
const UFIX={ml:"mL",l:"L",kj:"kJ",j:"J",kpa:"kPa",k:"K",mmhg:"mmHg"};
/* a charge at the end of a formula, such as OH- or SO4 2-. An operator is followed by a number or a bracket */
const isCharge=(raw,j)=>/^[-+−–]\s*(?:$|[)=/≈→,]|[xX×*·]\s|\s[A-Za-z]|\s+[-+−–])/.test(raw.slice(j))&&(w=>w&&(isForm(w[0])||/\s\d$/.test(w[0])))(/(?:\(?[A-Z][A-Za-z\d()^]*|\s\d)$/.exec(raw.slice(0,j)));

/* ---------- the text as pieces, each with its place in the text ---------- */
function lex(raw,o){ const L=[], V=o.vars||{}, names=[]; Object.keys(V).forEach(k=>(V[k].names||[k]).forEach(n=>{ n=M.plain(n); if(n) names.push([n,k]); })); names.sort((a,b)=>b[0].length-a[0].length); let i=0; const N=raw.length;
  const last=()=>{ for(let j=L.length-1;j>=0;j--) if(L[j].k!=="sp") return L[j]; return null; }, first=()=>{ const p=last(); return !p||/^[(=/o]$/.test(p.k); };
  const nameAt=i=>{ let best=null, two=false; for(const [n,k] of names){ if(best&&n.length<best.n) break; const m=match(raw,i,n); if(!m) continue; /* Na+ is a name only when nothing but an operator comes next, so Na+Cl is a sum */ if(/[+-]$/.test(n)&&/^\s*[A-Za-z\d(Δ∆]/.test(raw.slice(m.e))) continue; if(!best||m.exact&&!best.exact) { best={...m,v:k,n:n.length}; two=false; } else if(best.v!==k&&best.exact===m.exact) two=true; } return best&&!two?best:null; };
  const isTimes=i=>/^[xX](?=[A-ZΔ])/.test(raw.slice(i))&&/\d/.test(raw[i-1]||"")||TIMES.test(raw.slice(i))||/[×*•⋅]/.test(raw[i])||/^[xX·](?![A-Za-z])/.test(raw.slice(i));
  /* 10x = ...: this x is a name. So is the M of 10M = 8.4 */ const xName=i=>!o.chain&&/^[xX]\s*[=/)+]/.test(raw.slice(i))&&/[\d)]$/.test(raw.slice(0,i)), coef=o.free&&/^\s*\d[\d.]*[MVTPmn](?=\s*=\s*[\d(.])/.exec(raw), coefAt=coef?coef[0].length-1:-1;
  while(i<N){ const c=raw[i]; if(xName(i)||i===coefAt){ L.push({k:"w",s:i,e:++i}); continue; } if(/\s/.test(c)){ let j=i; while(j<N&&/\s/.test(raw[j])) j++; L.push({k:"sp",s:i,e:j}); i=j; continue; }
    if(c==="["&&!o.chain){ const v=nameAt(i); if(v){ L.push({k:"v",v:v.v,s:i,e:v.e}); i=v.e; continue; } } if("([".includes(c)){ L.push({k:"(",s:i,e:++i}); continue; } if(")]".includes(c)){ L.push({k:")",s:i,e:++i}); continue; } if((c==="="||c==="≈")&&raw[i+1]!==">"){ L.push({k:"=",s:i,e:++i}); continue; } { const a=/^(?:[-–—=]+>|→)/.exec(raw.slice(i)); if(a){ L.push({k:"=",ar:1,s:i,e:i+=a[0].length}); continue; } } if(c==="/"||c==="÷"){ L.push({k:"/",s:i,e:++i}); continue; }
    if(c==="^"){ const g=/^\^\s*(?:\(\s*([-−–]?[\d.]+)\s*(?:[/÷]\s*([\d.]+)\s*)?\)|([nN])(?![A-Za-z])|(\(\s*[A-Za-z]\s*[/÷]\s*[A-Za-z][\d/½]*\s*\)))/.exec(raw.slice(i)), w=!g&&o.pow&&/^\^\s*(\d[\d.]*)\s*\/\s*(\d[\d.]*)/.exec(raw.slice(i)); if(w&&Math.abs(w[1]/w[2]-o.pow)<1e-9){ L.push({k:"^",s:i,e:i+=w[0].length,n:o.pow}); continue; } if(g){ L.push({k:"^",s:i,e:i+=g[0].length,n:g[3]||g[4]?o.pow??NaN:parseFloat(g[1].replace(/[−–]/,"-"))/(g[2]?+g[2]:1)}); continue; } }
    if(c==="^"||/[⁰¹²³⁴-⁹⁻]/.test(c)){ const m=/^(?:\^\s*[-+−–]?\s*(?:\d+\.?\d*|\.\d+)?|[⁰¹²³⁴-⁹⁻]+)/.exec(raw.slice(i)); L.push({k:"^",s:i,e:i+=m[0].length,n:parseFloat(M.plain(m[0]))}); continue; }
    const neg=/[-−–]/.test(c)&&first()&&/^[-−–]\s*[\d.]/.test(raw.slice(i)), at=neg?i+/^[-−–]\s*/.exec(raw.slice(i))[0].length:i;
    if(/\d/.test(raw[at])||raw[at]==="."&&/\d/.test(raw[at+1]||"")){ NUM.lastIndex=at; const m=NUM.exec(raw), z=sciAt(raw.slice(at),o)||/^(?:([1-9](?:\.\d+)?\s*[x×*·]\s*10)([-−–]\d{1,2})|(6\.02\d*\s*[x×*·]\s*10)(23))(?![\d.])/.exec(raw.slice(at)), e=at+(z||m)[0].length, q={k:"q",s:i,n:e,at,t:(z?raw.slice(i,at)+(z[1]||z[3])+"^"+(z[2]||z[4]).replace(/[−–]/,"-"):raw.slice(i,e)).replace(/,/g,"").replace(/^[−–]\s*/,"-")}; let j=e, seen=false;
      while(j<N){ const x=raw[j], nx=raw.slice(j+1).replace(/^\s+/,""); if(!seen&&(xName(j)||j===coefAt||j===e&&o.free&&(/^[xX][A-ZΔ]/.test(raw.slice(j))||/^[VPT](?![A-Za-z\d])/.test(raw.slice(j))&&!(o.units||[]).includes(raw[j])))) break; if(x==="("&&seen){ const f=/^\((?:[A-Z][a-z]?\d*)+\)\d+|^\((?:aq|s|l|g)\)/.exec(raw.slice(j)); if(f&&(/[A-Za-z\d]/.test(raw[j-1])||/^\([A-Z]/.test(f[0]))){ j+=f[0].length; continue; } } if(/[-+−–]/.test(x)&&seen&&isCharge(raw,j)&&!(o.units||[]).includes(raw.slice(e,j).trim())){ j++; continue; } if(/\d/.test(x)&&seen&&/\s/.test(raw[j-1])&&/^\d[-+−–]/.test(raw.slice(j))&&isCharge(raw,j+1)&&/[A-Z][a-z]?\d*\s$/.test(raw.slice(e,j))){ j+=2; continue; } if(/[=≈→√()[\]×,+]/.test(x)||TIMES.test(raw.slice(j))&&/[xX*·•⋅]/.test(raw.slice(j).trim()[0])&&(!/[*·•⋅]/.test(raw.slice(j).trim()[0])||/\s/.test(raw[j])||!/^[A-Za-z]/.test(raw.slice(j).trim().slice(1)))) break; if(/[*·•⋅]/.test(x)&&!(seen&&/^[A-Za-z°]/.test(nx))) break; if(x==="-"&&/half$/i.test(raw.slice(0,j))&&/^li/i.test(raw.slice(j+1))){ j++; continue; } /* J g-1 K-1 */ if(/[-−–]/.test(x)&&!(seen&&(raw[j-1]==="^"||/[A-Za-z]/.test(raw[j-1])&&/^[-−–](?:1(?![\d.])|[23](?![\d.]|\s*[A-Za-z]))/.test(raw.slice(j))))) break; if(x==="÷") break;
        if(x==="/"){ const u=/^\(\s*[A-Za-z°][A-Za-z°·*\s⋅]*\)/.exec(nx); if(!seen||!(u||/^[A-Za-z°μ]/.test(nx))) break; if(u){ j=raw.indexOf(")",j)+1; continue; } }
        if(/[\d.]/.test(x)&&(!seen||/\s/.test(raw[j-1]))) break; if(!seen&&!/\s/.test(x)){ if(!/[A-Za-z°%μΔ∆]/.test(x)) break; if(!o.chain){ const v=nameAt(j), w=/^[A-Za-z°%μ]+/.exec(raw.slice(j)), un=w&&(/^(?:mol|kg|mg|mL|g|L)[A-Z]/.test(w[0])||(o.units||[]).some(u=>u.toLowerCase().startsWith(w[0].toLowerCase())||w[0].toLowerCase()===u.toLowerCase().split(/[/·]/)[0])); if(v&&!un||!w) break; } seen=true; } j++; }
      while(j>e&&/\s/.test(raw[j-1])) j--; q.e=seen?j:e; q.r=raw.slice(e,q.e).trim(); L.push(q); i=q.e; continue; }
    { const f=/^(?:(log|ln|sqrt)(?![A-Za-z])|√)/i.exec(raw.slice(i)); if(f){ L.push({k:"f",f:f[1]?f[1].toLowerCase():"sqrt",s:i,e:i+=f[0].length}); continue; } }
    /* t1/2 is the half-life */ if(!o.chain){ const h=/^[tT]\s?_?\(?1\/2\)?(?![\d.])/.exec(raw.slice(i)); if(h&&(c==="t"||o.half)&&!/[A-Za-zΔ∆]/.test(raw[i-1]||"")){ const y=names.find(n=>/^half-?life$/i.test(n[0])); L.push(y?{k:"v",v:y[1],s:i,e:i+=h[0].length,half:1}:{k:"w",s:i,e:i+=h[0].length,half:1}); continue; }
      const f=/^(?:[A-Z][a-z]?\d*|\((?:[A-Z][a-z]?\d*)+\)\d+)+/.exec(raw.slice(i)); if(/^MM(?![A-Za-z])/.test(raw.slice(i))){ L.push({k:"w",s:i,e:i+=2}); continue; } if(f&&(/\(/.test(f[0])||f[0].length>2&&((o.subs||[]).includes(f[0])||COMMON.test(f[0])))&&isForm(f[0])){ L.push({k:"w",s:i,e:i+=f[0].length}); continue; } }
    const v=o.chain?null:nameAt(i); /* x is a name when there is nothing in front of it to multiply */ if(!v&&/[xX]/.test(c)&&first()&&!/[A-Za-z]/.test(raw[i+1]||"")){ L.push({k:"w",s:i,e:i+=/^x\d(?=\s*(?:=|$))/i.test(raw.slice(i))?2:1}); continue; }
    if(!v&&isTimes(i)&&!(o.chain&&/^[xX][a-z]/.test(raw.slice(i)))){ L.push({k:"o",o:"×",s:i,e:++i}); continue; } if(!v&&/[-+−–]/.test(c)){ L.push({k:"o",o:OP[c],s:i,e:++i}); continue; }
    /* letters go on after the name: it is another word, such as "mass" when m is a symbol */
    if(v){ const g=/^\s*/.exec(raw.slice(v.e))[0].length, j=v.e+g; if(!(j<N&&(/[a-z]/.test(raw[j])&&!g||/[A-Za-z]/.test(raw[j])&&/^Δ/.test((o.vars[v.v]||{}).h||v.v))&&!nameAt(j)&&!isTimes(j))){ L.push({k:"v",v:v.v,s:i,e:v.e}); i=v.e; continue; } }
    { const D=/^(?:delta\s*|[Δ∆△]\s*|d(?=[A-Z]))/i.exec(raw.slice(i)), isD=!!D&&!/^D[A-Z]/.test(raw.slice(i)); let j=i+1; if(isD) j=i+D[0].length; const st=j; while(j<N&&!/[=()[\]/÷×*]/.test(raw[j])){ if(/\s/.test(raw[j])){ let z=j; while(z<N&&/\s/.test(raw[z])) z++; if(z>=N||!/[A-Za-z]/.test(raw[z])||isTimes(z)||!isD||nameAt(z)&&j>st+1&&!/^\s*$/.test(raw.slice(st,j))) break; j=z; continue; } if(/[-+−–]/.test(raw[j])&&!(isD&&/^[-+−–](?=\s*(?:[-+−–=)]|$))/.test(raw.slice(j))&&/[A-Za-z\d]/.test(raw[j-1])&&!/\s/.test(raw[j-1])&&/[a-z]/.test(raw[j-1]))) break; if(!/[A-Za-z\d_^{}Δ∆₀-₉⁰¹²³⁴-⁹⁺⁻ₐ°%.'+\-−–]/.test(raw[j])) break; j++; } if(j<N&&/[-+−–]/.test(raw[j])&&isCharge(raw,j)) j++; L.push({k:"w",s:i,e:j,d:isD}); i=j; } }
  /* m H2O, T final, qwater: the second part is a subscript */
  if(!o.chain) L.forEach((t,j)=>{ if(t.k!=="v"&&t.k!=="w"||t.d||t.half||t.e-t.s>1||!QTY.test(raw[t.s])) return; const z=L[j+1], w=z&&z.k==="sp"&&z.e-z.s===1?L[j+2]:z; if(!w||w.k!=="w"||w.d||w.half||w.e-w.s<2) return; const x=raw.slice(w.s,w.e); if(SUBW.test(x)||isForm(x)&&(COMMON.test(x)||(o.subs||[]).includes(x)||x.length>2)){ w.low=1; if(z!==w) z.hide=1; } });
  return L; }

/* ---------- what belongs together: brackets, and what is above and below each / ---------- */
const real=l=>l.filter(t=>t.k!=="sp");
function build(L){ let i=0; const stop=t=>t.k==="o"||t.k==="=";
  const closes=j=>{ let d=0; for(;j<L.length;j++){ if(L[j].k==="(") d++; else if(L[j].k===")"&&!--d) return j; } return -1; };
  /* does the denominator end at this space? Two spaces always end it. One space ends it when nothing more is expected there */
  const done=(a,b)=>{ const p=b[b.length-1], n=L[i+1]; if(!b.length) return false; if(L[i].e-L[i].s>1) return true; if(n) return n.k==="("&&factor(i+1); if(p.k!=="q") return true; const u=t=>String(t.r||"").trim(), A=a.filter(t=>t.k==="q"), top=A.length?u(A[A.length-1]):""; if(!u(p)) return !top; return !(/^(?:g|mol|mg|kg|moles?|grams?|atoms|molecules)$/i.test(u(p))&&/^\S+\s+\S/.test(top)); };
  /* (1 mol/32 g) or (1 mol)/(32 g) after a denominator is the next factor */
  const factor=j=>{ const c=closes(j), e=c<0?L.length:c; let d=0; for(let k=j;k<e;k++){ if(L[k].k==="(") d++; else if(L[k].k===")") d--; else if(L[k].k==="/"&&d===1) return true; } if(c<0) return false; let k=c+1; if(L[k]&&L[k].k==="sp") k++; return !!L[k]&&L[k].k==="/"; };
  const seq=depth=>{ const out=[]; while(i<L.length){ const t=L[i]; /* an equal sign closes the brackets that are still open */ if(t.k==="="&&depth) break; if(t.k===")"){ if(depth) break; out.push({...t,k:"x"}); i++; continue; } if(t.k==="("){ out.push(group()); continue; }
      if(t.k==="/"){ i++; let j=out.length; while(j>0&&!stop(out[j-1])&&!(out[j-1].k==="/"&&real(out.slice(j)).length)) j--; while(j<out.length&&out[j].k==="sp") j++; /* 771 g (1 mol)/(32 g): only the bracket is on top */ { const r=real(out.slice(j)), z=r.length; if(z>1&&r[z-1].k==="g"&&r[z-2].k==="q") j=out.lastIndexOf(r[z-1]); } const a=out.splice(j), b=[]; while(i<L.length&&!stop(L[i])&&L[i].k!==")"&&L[i].k!=="/"){ if(L[i].k==="sp"&&(i+1<L.length&&(stop(L[i+1])||L[i+1].k===")"||L[i+1].k==="/")||done(a,b))) break; if(L[i].k==="("&&real(b).length&&real(b)[real(b).length-1].k==="g"&&factor(i)) break; b.push(L[i].k==="("?group():L[i++]); } out.push({k:"/",a,b,at:t.s,s:a[0]?a[0].s:t.s,e:b.length?b[b.length-1].e:t.e}); continue; }
      out.push(t); i++; } return out; };
  const group=()=>{ const o=L[i++], body=seq(1); let c=-1, e=body.length?body[body.length-1].e:o.e; if(i<L.length&&L[i].k===")"){ c=L[i].s; e=L[i].e; i++; } return {k:"g",s:o.s,e,c,body,shut:c<0&&i<L.length}; };
  return seq(0); }

/* ---------- the pieces as a formula tree: {k:"q"} number, {k:"v"} symbol, {k:"*" "/" "+" "-" "^"}. {err,s,e} when something is missing ---------- */
const bad=(err,t)=>({err,s:t?t.s:0,e:t?t.e:0});
function tree(list,where,raw){ /* the H2O in m H2O only says which m it is */ const R0=real(list), T=R0.filter(t=>!t.low); if(!T.length) return bad("empty",where); let v=null, sign=null, cur=null, i=0, op=null; const flush=()=>{ v=v?{k:sign,a:v,b:cur}:sign==="-"?{k:"-",a:{k:"n",n:0,t:""},b:cur}:cur; cur=null; };
  for(;i<T.length;i++){ const t=T[i]; if(t.k==="o"){ if(t.o==="×"){ if(!cur||op) return bad("op",t); op=t; continue; } if(op) return bad("op",op); if(cur) flush(); else if(sign||v||t.o==="+") return bad("op",t); sign=t.o; continue; }
    let x; if(t.k==="q") x={k:"q",q:t}; else if(t.k==="v") x={k:"v",v:t.v,s:t.s,e:t.e}; else if(t.k==="g"){ x=tree(t.body,t,raw); if(!x.err) x={...x,g:true}; } else if(t.k==="/"){ const a=tree(t.a,{s:t.at,e:t.at+1},raw), b=tree(t.b,{s:t.at,e:t.at+1},raw); x=a.err?a:b.err?b:{k:"/",a,b}; } else if(t.k==="f"){ /* log and √ belong to the next number, symbol or bracket */ const n=T[i+1]; if(!n||!/^[qvgw/]$/.test(n.k)) return bad("op",t); const a=tree([n],t,raw); if(a.err) return a; i++; x={k:"f",f:t.f,a,g:true}; } else if(t.k==="w"&&raw!=null&&/[A-Za-zΔ∆△%]/.test(raw[t.s])) x={k:"w",name:raw.slice(t.s,t.e),s:t.s,e:t.e}; else if(t.k==="^"){ if(!cur||op||!isFinite(t.n)) return bad("op",t); const f=cur.k==="*"&&!cur.g?cur:null; if(f) f.b={k:"^",a:f.b,n:t.n}; else cur={k:"^",a:cur,n:t.n}; continue; } else return bad(t.k==="w"?"word":"bracket",t);
    if(x.err) return x; cur=cur?{k:"*",a:cur,b:x,...(op?{x:1}:{})}:x; op=null; }
  if(op) return bad("op",op); if(!cur) return bad("op",T[T.length-1]); flush(); return v; }

/* ---------- the view ---------- */
function draw(raw,P,o,at,sel,wrong,cut,ghost){ const vars=o.vars||{}, CUR='<b class="ml-cur"></b>'+(ghost?`<span class="ml-rest">${ghost}</span>`:""), on=(s,e)=>at!=null&&at>s&&at<=e?CUR:"";
  const ch=(i,h,n=1,c="")=>{ const k=[c,sel&&i>=sel[0]&&i<sel[1]?"sel":"",wrong&&i>=wrong[0]&&i<wrong[1]?"no":"",cut&&cut.some(r=>i>=r[0]&&i<r[1])?"cut":""].filter(Boolean).join(" "); return `<i data-i="${i}" data-n="${n}"${k?` class="${k}"`:""}>${h}</i>`+on(i,i+n); }, gap=(s,e)=>{ let h=""; for(let i=s;i<e;i++) h+=on(i,i+1); return h; }, txt=(s,e,f)=>{ let h=""; for(let i=s;i<e;i++) h+=ch(i,f?f(raw[i]):esc(raw[i])); return h; };
  const mi=c=>/[-–]/.test(c)?MINUS:esc(c), number=(s,e)=>{ const t=raw.slice(s,e), m=/^(.*?)(\s*)([x×*·]\s*10|[eE])(\s*\^?\s*)([-+−–⁻]?[\d⁰¹²³⁴-⁹]*)$/.exec(t); if(!m) return txt(s,e,mi); let p=s+m[1].length, h=txt(s,p,mi)+gap(p,p+=m[2].length); h+=ch(p,"\u2009×\u200910",m[3].length); p+=m[3].length; return h+`<sup>${gap(p,p+m[4].length)}${txt(p+m[4].length,e,c=>mi(plainChar(c)))}</sup>`; };
  /* characters with their roles. glyph: what is shown in place of a character */
  const put=(s,o,glyph={})=>{ let h="", i=0; const n=o.r.length; while(i<n){ const r=o.r[i]; let g=""; while(i<n&&o.r[i]===r){ const c=raw[s+i], y=glyph[i]; if(o.hid[i]) g+=gap(s+i,s+i+1); else if(y&&y.n){ g+=ch(s+i,y.h,y.n); i+=y.n; continue; } else g+=ch(s+i,y!=null?y:/\s/.test(c)?"&nbsp;":/[*·•⋅]/.test(c)?"·":/[₀-₉]/.test(c)?`<sub>${low(c)}</sub>`:r==="p"||!/[A-Za-z]/.test(raw[s+i+1]||"")?mi(c):esc(c)); i++; } h+=r==="b"?`<sub>${g}</sub>`:r==="p"?`<sup>${g}</sup>`:g; } return h; };
  const settled=e=>at==null||at!==e;
  /* what follows a number: its unit, and then its substance */
  const label=(s,e)=>{ let t=raw.slice(s,e), h="", p=0; const deg=/^\s*(?:degrees?|deg|º|°|o)\s*(?=[CF]\b)/i.exec(t); if(deg&&deg[0].trim()){ const k=/^\s*/.exec(deg[0])[0].length; for(let i=0;i<k;i++) h+=ch(s+i,"&nbsp;"); h+=ch(s+k,"°",deg[0].length-k); p=deg[0].length; }
    let first=true, chem=false; while(p<t.length){ const m=/^(\s*)(\S*)/.exec(t.slice(p)), w=m[2]; for(let i=0;i<m[1].length;i++) h+=ch(s+p+i,"&nbsp;"); p+=m[1].length; if(!w) break; const end=s+p+w.length, fix=(x,k)=>{ const g={}; if(!settled(end)&&x.length===w.length) { if(x==="C"&&!deg) g[0]="°C"; return g; } let q=0; x.split(/([/·*⋅()])/).forEach(z=>{ const f=UFIX[z.toLowerCase()]; if(f&&z!==f) [...f].forEach((c,i)=>{ if(c!==z[i]) g[q+i]=c; }); else if(/^c$/i.test(z)&&!deg) g[q]="°C"; else if(/^gc$/i.test(z)&&q) g[q+1]="·°C"; else if(/^gk$/i.test(z)&&q) g[q+1]="·K"; q+=z.length; }); return g; };
      const sub=w=>{ const x=(o.subs||[]).find(y=>y!==w&&y.toLowerCase()===w.toLowerCase()&&y.length>1); return x&&settled(end)?x:w; };
      const chemOf=(w,off)=>{ const x=sub(w), g={}; if(x!==w) [...x].forEach((c,i)=>{ if(c!==w[i]) g[i]=c; }); return put(s+p+off,chemRoles(x),g); };
      if(first){ const u=unitLen(w,o.units); if(u&&!m[1]&&!deg&&w!=="%") h+="&thinsp;"; if(u) h+=put(s+p,unitRoles(w.slice(0,u)),fix(w.slice(0,u))); if(u<w.length){ if(u) h+="&thinsp;"; h+=chemOf(w.slice(u),u); chem=true; } first=false; }
      else if(chem&&/^\d?[-+−–]$/.test(w)) h+=put(s+p,{r:Array(w.length).fill("p"),hid:{}}); else if(!chem&&/^(?:g|mol|K|L|s|kg|m|cm|J|C|°C)[-−–^]+\d$/.test(w)) h+=put(s+p,unitRoles(w)); else if(LEN.test(w)) h+=put(s+p,unitRoles(w)); else { h+=chemOf(w,0); if(!/^of$/i.test(w)) chem=true; } p+=w.length; } return h; };
  const low1=(s,w)=>ch(s,esc(w[0]))+`<sub>${put(s+1,chemRoles(w.slice(1)))}</sub>`;
  /* a word that is not one of the symbols: H2O, x1, nNaOH, Tf, Ka */
  const other=t=>{ const w=raw.slice(t.s,t.e), n=w.length, all=k=>({r:Array(n).fill("").map((_,i)=>i>=k?"b":""),hid:{}}), rest=w.slice(1); if(t.half){ const g=all(1); for(let i=1;i<n;i++) if(/[\s_()]/.test(w[i])) g.hid[i]=1; return put(t.s,g); } if(t.low) return `<sub>${put(t.s,chemRoles(w))}</sub>`; if(/[_^]/.test(w)) return put(t.s,LEN.test(w)?unitRoles(w):chemRoles(w));
    if(QTY.test(w[0])&&(SUBW.test(rest)||COMMON.test(rest)||(o.subs||[]).includes(rest)||/^[MV][abAB]$/.test(w))||/^[Kk]/.test(w)&&KSUB.test(rest)) return low1(t.s,w); if(LEN.test(w)) return put(t.s,unitRoles(w)); { const x=[...(o.subs||[]),"H2O","CO2","O2","H2","N2","NaOH","HCl","NaCl"].find(y=>y!==w&&y.length>1&&y.toLowerCase()===w.toLowerCase()); if(x&&settled(t.e)){ const g={}; [...x].forEach((c,i)=>{ if(c!==w[i]) g[i]=c; }); return put(t.s,chemRoles(x),g); } } if(isForm(w)) return put(t.s,chemRoles(w)); if(/^[A-Za-z]{1,2}\d+$/.test(w)) return put(t.s,chemRoles(w)); if(/^[A-Z]/.test(rest)&&QTY.test(w[0])&&isForm(rest)&&rest.length>1) return low1(t.s,w); return put(t.s,{r:Array(n).fill(""),hid:{}}); };
  const delta=(s)=>{ const m=/^delta/i.exec(raw.slice(s)); return m?[ch(s,"Δ",5),s+5]:[ch(s,"Δ"),s+1]; };
  /* a symbol: its letter, and the rest as a subscript */
  const symbol=(s,e,sub,d)=>{ let h="", p=s; if(d){ [h,p]=delta(s); while(p<e&&skip(raw[p])) h+=gap(p,++p); } if(!sub) return h+txt(p,e); if(p<e) h+=ch(p,esc(raw[p])),p++; let g=""; let first=true; for(;p<e;p++){ const c=raw[p]; if(/[_{}^]/.test(c)||first&&/\s/.test(c)){ g+=gap(p,p+1); continue; } first=false; const z=p===e-1&&/[-+−–]/.test(c)&&/[A-Za-z\d]/.test(raw[p-1]); g+=ch(p,z?`<sup>${mi(c)}</sup>`:/\s/.test(c)?"&nbsp;":/[₀-₉]/.test(c)?low(c):esc(c)); } return h+(g?`<sub>${g}</sub>`:""); };
  const list=l=>l.map(node).join(""), hole=(i,on2)=>`<i data-i="${i}" data-n="0" class="ml-hole"></i>${on2?CUR:""}`;
  const node=t=>{ switch(t.k){
    case "sp": return t.hide?gap(t.s,t.e):txt(t.s,t.e,()=>" "); case "=": return `<span class="ml-o">${t.ar?ch(t.s,"→",t.e-t.s):ch(t.s,esc(raw[t.s]))}</span>`; case "f": return `<span class="ml-w">${t.f==="sqrt"?ch(t.s,"√",t.e-t.s):txt(t.s,t.e)}</span>`; case "o": return `<span class="ml-o">${ch(t.s,t.o==="-"?MINUS:t.o)}</span>`;
    case "x": return ch(t.s,esc(raw[t.s])); case "^": return `<sup>${raw[t.s]==="^"?gap(t.s,t.s+1)+txt(t.s+1,t.e,mi):txt(t.s,t.e,plainChar)}</sup>`;
    case "q": return `<span class="ml-q">${number(t.s,t.n)}${label(t.n,t.e)}</span>`;
    case "v": { if(t.half) return `<span class="ml-v">${other(t)}</span>`; const h=(vars[t.v]||{}).h||t.v, d=/^\s*Δ/.test(h)&&/^(?:delta|[dΔ∆△])/i.test(raw.slice(t.s,t.e)), word=/^[A-Za-z ]{4,}$/.test(h); return `<span class="ml-v">${symbol(t.s,t.e,/<sub>/.test(h)&&(d||!/Δ/.test(h))&&!word,d)}</span>`; }
    case "w": return `<span class="ml-v">${t.d?symbol(t.s,t.e,t.d,t.d):other(t)}</span>`;
    case "g": return `<span class="ml-g">${ch(t.s,"",1,"l")}<span class="ml-in">${list(t.body)}</span>${t.c<0?t.shut?`<i data-i="${t.e}" data-n="0" class="r"></i>`:"":ch(t.c,"",1,"r")}</span>`;
    case "/": return `<span class="ml-f"><span>${t.a.length?list(t.a):hole(t.at)}</span><span>${at===t.at+1&&t.b.length?CUR:""}${t.b.length?list(t.b):hole(t.at+1,at===t.at+1)}</span></span>`; } return ""; };
  return (at===0?CUR:"")+list(P); }

M.reader=o=>raw=>{ const L=lex(raw,o), P=build(L), sides=[[]], eq=[]; P.forEach(t=>{ if(t.k==="="){ eq.push(t); sides.push([]); } else sides[sides.length-1].push(t); });
  return {raw,tokens:L,eq,sides,trees:()=>sides.map((s,i)=>tree(s,eq[i]||eq[i-1],o.free?raw:null)),html:(at,sel,wrong,cut,ghost)=>draw(raw,P,o,at,sel,wrong,cut,ghost)}; };

/* ---------- the ring: a round menu at the cursor for what is hard to type ----------
   M.ring(line, x, y, pointer) opens it around a point. Press, slide to a choice and let go, or tap a choice. Everything in it can also be typed */
const RING=[["fraction","Fraction",'<span class="ml-f"><span>a</span><span>b</span></span>'],["up","Exponent","x<sup>2</sup>"],["x","Multiply","×"],["ten","Power of ten","10<sup><i>n</i></sup>"],["=","Equal sign","="],["(","Parentheses","(&thinsp;)"],["D","Delta","Δ"],["low","Subscript","x<sub>2</sub>"]];
let ringEl=null; const shut=()=>{ if(ringEl){ ringEl.off(); ringEl.remove(); ringEl=null; } };
const act=(L,k)=>{ const i=L.input, t=i.value, a=i.selectionStart, b=i.selectionEnd, sel=t.slice(a,b), pre=t.slice(0,a);
  if(k==="fraction") return sel?L.type(`(${sel})/`,a,b):L.type("/"); if(k==="(") return sel?L.type(`(${sel})`,a,b):L.type("("); if(k==="x"||k==="=") return L.type((/\s$|^$/.test(pre)?"":" ")+k+" "); if(k==="D") return L.type("Δ"); if(k==="ten") return L.type(/\d\s*$/.test(pre)?" x 10^":"10^");
  /* up and down also change what was typed last: the 2 in cm2, H2 or x2 */
  const mark=k==="up"?"^":"_", m=/([A-Za-z)\]])([\^_]?)(\d+[-+]?|[-+])$/.exec(pre); if(sel) return L.type(mark+sel.replace(/^[\^_]/,""),a,b); if(m) return L.type(mark+m[3],a-m[3].length-m[2].length,a); L.type(mark); };
M.ring=(L,x,y,held)=>{ shut(); const r=ringEl=document.createElement("div"), R=66, W=R+26, x0=x, y0=y; let fresh=!!held; x=Math.min(Math.max(x,W+4),Math.max(W+4,innerWidth-W-4)); y=Math.min(Math.max(y,W+4),Math.max(W+4,innerHeight-W-4)); r.className="ml-ring"; r.setAttribute("role","menu"); r.setAttribute("aria-label","Symbols"); r.style.left=x+"px"; r.style.top=y+"px";
  r.innerHTML=RING.map(([k,n,h],j)=>{ const g=(j/8-.25)*2*Math.PI; return `<button type="button" data-tok role="menuitem" tabindex="-1" data-j="${j}" aria-label="${n}" title="${n}" style="left:${(Math.cos(g)*R).toFixed(1)}px;top:${(Math.sin(g)*R).toFixed(1)}px">${h}</button>`; }).join(""); document.body.append(r);
  const Y=scrollY, B=[...r.querySelectorAll("button")]; let on=-1, slid=false; const mark=j=>{ on=j; B.forEach((b,k)=>b.classList.toggle("on",k===j)); }, at=e=>{ const dx=e.clientX-x, dy=e.clientY-y, d=Math.hypot(dx,dy); return d<24||d>R+60?-1:(Math.round((Math.atan2(dy,dx)/(2*Math.PI)+.25)*8)+16)%8; }, take=j=>{ shut(); L.input.focus({preventScroll:true}); act(L,RING[j][0]); };
  const move=e=>{ if(held&&!slid&&Math.hypot(e.clientX-x0,e.clientY-y0)>24) slid=true; mark(held&&!slid?-1:at(e)); }, up=e=>{ if(!held) return; held=false; const j=at(e); if(slid&&j>=0){ e.preventDefault(); take(j); } }, down=e=>{ fresh=false; const j=at(e); e.preventDefault(); e.stopPropagation(); if(j<0) shut(); }, click=e=>{ /* the click of the press that opened it */ if(fresh){ fresh=false; e.preventDefault(); e.stopPropagation(); return; } if(e.detail===0&&!r.contains(e.target)) return; e.preventDefault(); e.stopPropagation(); const j=r.contains(e.target)?B.indexOf(e.target.closest("button")):at(e); if(j>=0&&!held) take(j); };
  const key=e=>{ if(/^Arrow/.test(e.key)){ e.preventDefault(); e.stopPropagation(); mark(on<0?0:(on+(/Right|Down/.test(e.key)?1:7))%8); } else if(e.key==="Enter"&&on>=0){ e.preventDefault(); e.stopPropagation(); take(on); } else { if(e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); } if(!/^(Control|Shift|Alt|Meta)$/.test(e.key)) shut(); } };
  const T=[["pointermove",move],["pointerup",up],["pointerdown",down],["click",click],["keydown",key],["scroll",e=>{ if(e.target===document&&Math.abs(scrollY-Y)>12) shut(); }],["resize",shut]]; T.forEach(([n,f])=>window.addEventListener(n,f,true)); r.off=()=>T.forEach(([n,f])=>window.removeEventListener(n,f,true)); };

/* ---------- the line ---------- */
let serial=0;
M.line=(host,o)=>{ const el=document.createElement("div"), id="ml"+(++serial); el.className="ml"+(o.cls?" "+o.cls:""); el.innerHTML=`<div class="ml-view" aria-hidden="true"></div><input id="${id}" type="text" maxlength="${o.max||240}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="enter" data-nofmt data-nomath aria-label="${esc(o.label||"Type here")}">`; host.append(el);
  const i=el.querySelector("input"), v=el.querySelector(".ml-view"); let wrong=null, cut=null, touch=false, pull=null; i.value=o.value||"";
  let ghost="", hush=null, tapped="";
  /* typed for the student, so undo still works */
  const type=(t,a,b)=>{ i.focus({preventScroll:true}); if(a!=null) i.setSelectionRange(a,b??a); if(!document.execCommand||!document.execCommand("insertText",false,t)){ i.setRangeText(t,i.selectionStart,i.selectionEnd,"end"); i.dispatchEvent(new Event("input",{bubbles:true})); } paint(); };
  const paint=()=>{ const on=document.activeElement===i, a=i.selectionStart, b=i.selectionEnd, t=i.value; ghost=on&&a===b&&a===t.length&&t&&hush!==t&&o.guess&&o.guess(t)||""; v.innerHTML=o.read(t).html(on&&a===b?a:null,on&&a!==b?[a,b]:null,wrong,cut,ghost&&(o.show||esc)(ghost))||""; el.classList.toggle("on",on); /* a wide fraction gets smaller letters, so it stays inside the box */ v.style.fontSize=""; v.classList.remove("tight"); if(v.scrollWidth>v.clientWidth+1){ const f=parseFloat(getComputedStyle(v).fontSize); v.style.fontSize=Math.max(12,Math.floor(f*v.clientWidth/v.scrollWidth*2-1)/2)+"px"; /* still too wide: long parts may break */ if(v.scrollWidth>v.clientWidth+1) v.classList.add("tight"); } };
  /* the place in the text that is closest to a point */
  const charAt=(x,y)=>{ let b=null; v.querySelectorAll("i").forEach(c=>{ const r=c.getBoundingClientRect(); if(!r.width&&!r.height) return; const dy=Math.max(r.top-y,0,y-r.bottom), dx=x-(r.left+r.width/2), d=Math.abs(dx)+dy*4; if(!b||d<b.d) b={d,i:+c.dataset.i+(dx>0?+c.dataset.n:0)}; }); return b?b.i:0; };
  /* out of the bracket or the fraction that the cursor is in, at the end of the line */
  const leave=()=>{ const c=v.querySelector(".ml-cur"), n=i.value.length; if(!c||i.selectionStart!==n||i.selectionEnd!==n) return false; const g=c.closest(".ml-g"), f=c.closest(".ml-f"); if(!f&&!g) return false; /* closing a bracket also ends the fraction in it */ if(!g){ if(c.closest(".ml-f>span")===f.firstElementChild||f.querySelector(".ml-hole")) return false; type(/\s$/.test(i.value)?" ":"  "); } else type(")"); return true; };
  /* did the cursor move to another row of the fraction, or only stay in its own row? */
  const moved=(a,b,r)=>{ if(a===b) return false; const c=v.querySelector(".ml-cur"), q=c&&c.getBoundingClientRect(); return !!q&&Math.abs(q.top-r.top)>6; };
  const pick=(a,b)=>{ i.setSelectionRange(Math.min(a,b),Math.max(a,b),b<a?"backward":"forward"); paint(); };
  const ghostAt=e=>{ const g=v.querySelector(".ml-rest"); if(!g) return false; const r=g.getBoundingClientRect(); return e.clientX>=r.left-2&&e.clientX<=r.right+8&&e.clientY>=r.top-10&&e.clientY<=r.bottom+10; };
  /* a click to the right of everything */
  const past=e=>{ let x=0; v.querySelectorAll("i").forEach(c=>{ x=Math.max(x,c.getBoundingClientRect().right); }); return !!i.value&&e.clientX>x+14; };
  el.addEventListener("pointerdown",e=>{ touch=e.pointerType==="touch"; if(touch) tapped=ghostAt(e)?ghost:""; if(e.button||touch) return; e.preventDefault(); i.focus({preventScroll:true}); if(e.target.closest&&ghostAt(e)){ type(ghost); return; } const far=past(e); const c=charAt(e.clientX,e.clientY); if(far&&!e.shiftKey){ pick(i.value.length,i.value.length); leave(); return; } pull={a:e.shiftKey?i.selectionStart:c,id:e.pointerId}; el.setPointerCapture&&el.setPointerCapture(e.pointerId); pick(pull.a,c); });
  el.addEventListener("mousedown",e=>{ if(!touch) e.preventDefault(); });
  el.addEventListener("pointermove",e=>{ if(pull&&pull.id===e.pointerId){ if(!(e.buttons&1)) pull=null; else pick(pull.a,charAt(e.clientX,e.clientY)); } }); ["pointerup","pointercancel"].forEach(k=>el.addEventListener(k,()=>{ pull=null; }));
  el.addEventListener("click",e=>{ if(touch){ if(tapped){ const n=i.value.length; return type(tapped,n,n); } if(past(e)){ pick(i.value.length,i.value.length); leave(); return; } const c=charAt(e.clientX,e.clientY); pick(c,c); } }); el.addEventListener("dblclick",()=>pick(0,i.value.length));
  document.addEventListener("selectionchange",function f(){ if(!el.isConnected){ document.removeEventListener("selectionchange",f); return; } if(document.activeElement===i) paint(); });
  ["focus","blur","keyup"].forEach(k=>i.addEventListener(k,()=>setTimeout(paint,0)));
  i.addEventListener("input",()=>{ wrong=cut=null; paint(); o.onInput&&o.onInput(i.value); });
  i.addEventListener("keydown",e=>{ const end=i.selectionStart===i.value.length&&i.selectionEnd===i.value.length; if(!e.shiftKey&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&end&&(e.key==="Tab"&&ghost||e.key==="ArrowRight")){ if(ghost){ e.preventDefault(); type(ghost); return; } if(leave()){ e.preventDefault(); return; } } if(e.key==="Escape"&&ghost){ hush=i.value; paint(); return; } if(e.key==="Enter"){ e.preventDefault(); e.stopPropagation(); if(!e.isComposing) o.onEnter&&o.onEnter(); } else if(/^Arrow(Up|Down)$/.test(e.key)&&!e.shiftKey){ const c=v.querySelector(".ml-cur"); if(!c) return; e.preventDefault(); const r=c.getBoundingClientRect(), n=charAt(r.left,e.key==="ArrowUp"?r.top-r.height*.8:r.bottom+r.height*.8), was=i.selectionStart; pick(n,n); if(o.onLeave&&!moved(was,n,r)) o.onLeave(e.key==="ArrowUp"?-1:1); } });
  let api=null; if(o.ring){ el.addEventListener("contextmenu",e=>{ e.preventDefault(); if(ringEl) return; i.focus({preventScroll:true}); M.ring(api,e.clientX,e.clientY); });
    /* on a touch screen: hold */ let hold=0, from=null; const stop=()=>{ clearTimeout(hold); hold=0; }; el.addEventListener("pointerdown",e=>{ if(e.pointerType!=="touch") return; from=e; stop(); hold=setTimeout(()=>{ i.focus({preventScroll:true}); M.ring(api,from.clientX,from.clientY,true); },450); }); el.addEventListener("pointermove",e=>{ if(hold&&Math.hypot(e.clientX-from.clientX,e.clientY-from.clientY)>8) stop(); }); ["pointerup","pointercancel"].forEach(k=>el.addEventListener(k,stop));
    i.addEventListener("keydown",e=>{ if(e.key===" "&&e.ctrlKey){ e.preventDefault(); const c=(v.querySelector(".ml-cur")||el).getBoundingClientRect(); M.ring(api,c.left,c.top+c.height/2); } }); }
  paint(); return api={el,input:i,paint,type,leave,get ghost(){ return ghost; },get value(){ return i.value; },set:t=>{ i.value=t; wrong=cut=null; paint(); },focus:()=>i.focus({preventScroll:true}),wrong:r=>{ wrong=r; paint(); },cut:r=>{ cut=r; paint(); }}; };
})();
