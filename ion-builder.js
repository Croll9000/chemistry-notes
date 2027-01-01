/* Ion and Formula Builder. It looks and works like the Lewis Dot Diagram Builder, and it uses lewis-builder.css.
   Load after site.js (or particle-base.js), particle-kit.js, lewis-builder.js and builder-shell.js.
   AS.IONS.quiz(host, questions, {key, free, levels, level})   questions with checking, three levels and a free board. AS.SHELL.quiz can mix them with other types, with type:"ions"
   AS.IONS.pad(host, {q, state, level, onChange, onEnter})      the board alone. Returns {get, set, say}
   AS.IONS.grade(question, state, level)                       {ok, msg, bad:[ion ids], field:"formula" or "name", wait, almost, look}. wait and almost do not use up a try
   AS.IONS.build(question)                                     one correct answer, as a state
   AS.IONS.figure(state)                                       a picture of the ions, with the formula and the name under it
   A question: {ask:"Build … {CaCl2}.", f:"CaCl2", do:["ions","formula","name"]}. f is a formula, or one ion such as "S^2-".
     do says what students answer. Left out, it is the ions and the formula. {…} in ask is written as a formula.
   Levels: 1 Easy    the ions have their charges, and the total charge is shown. Metals that form more than one ion need their charge added.
           2 Medium  students add the charge to every ion.
           3 Hard    students write the formula or the name. The board is there to work it out on.
   A state: {n, ions:[{id, e, q, x, y}], formula, name}. e is an element or a polyatomic ion, such as "Ca" or "SO4". */
(function(){
"use strict";
const AS=window.AS=window.AS||{}, D=AS.DOT, M=AS.MODELS, X=AS.SHELL; if(!D||!M||!X) return;
const INK="#1b2328", R=22, RAD=Math.PI/180, F=v=>(+v).toFixed(1);

/* ---------- the ions ---------- */
const PT=[["H",0,0,0,0,0,0,"He"],["Li","Be","B","C","N","O","F","Ne"],["Na","Mg","Al","Si","P","S","Cl","Ar"],["K","Ca","Ga","Ge","As","Se","Br","Kr"],["Rb","Sr","In","Sn","Sb","Te","I","Xe"],["Cs","Ba",0,"Pb",0,0,0,0]], TM=["Cr","Mn","Fe","Co","Ni","Cu","Zn","Ag"];
const NAME={H:"hydrogen",He:"helium",Li:"lithium",Be:"beryllium",B:"boron",C:"carbon",N:"nitrogen",O:"oxygen",F:"fluorine",Ne:"neon",Na:"sodium",Mg:"magnesium",Al:"aluminum",Si:"silicon",P:"phosphorus",S:"sulfur",Cl:"chlorine",Ar:"argon",K:"potassium",Ca:"calcium",Ga:"gallium",Ge:"germanium",As:"arsenic",Se:"selenium",Br:"bromine",Kr:"krypton",Rb:"rubidium",Sr:"strontium",In:"indium",Sn:"tin",Sb:"antimony",Te:"tellurium",I:"iodine",Xe:"xenon",Cs:"cesium",Ba:"barium",Pb:"lead",Cr:"chromium",Mn:"manganese",Fe:"iron",Co:"cobalt",Ni:"nickel",Cu:"copper",Zn:"zinc",Ag:"silver"};
const FIXED={Li:1,Na:1,K:1,Rb:1,Cs:1,Ag:1,Be:2,Mg:2,Ca:2,Sr:2,Ba:2,Zn:2,Al:3,Ga:3,In:3,F:-1,Cl:-1,Br:-1,I:-1,O:-2,S:-2,Se:-2,Te:-2,N:-3,P:-3,As:-3};
/* metals that form more than one ion. Their names have a Roman numeral */
const VARY={Cr:[2,3],Mn:[2,3,4],Fe:[2,3],Co:[2,3],Ni:[2,3],Cu:[1,2],Sn:[2,4],Pb:[2,4]};
const IDE={N:"nitride",P:"phosphide",As:"arsenide",O:"oxide",S:"sulfide",Se:"selenide",Te:"telluride",F:"fluoride",Cl:"chloride",Br:"bromide",I:"iodide"};
const POLY={NH4:[1,"ammonium"],OH:[-1,"hydroxide"],NO3:[-1,"nitrate"],C2H3O2:[-1,"acetate"],HCO3:[-1,"hydrogen carbonate"],ClO3:[-1,"chlorate"],CO3:[-2,"carbonate"],SO4:[-2,"sulfate"],PO4:[-3,"phosphate"],NO2:[-1,"nitrite"],SO3:[-2,"sulfite"],CrO4:[-2,"chromate"]};
const TRAY=["NH4","OH","NO3","CO3","SO4","PO4","C2H3O2","HCO3","ClO3"];
/* other ways to write the same ion, and other names for it */
const ALSO={C2H3O2:["CH3COO"]}, ALSO_NAME={"hydrogen carbonate":["bicarbonate"],aluminum:["aluminium"],cesium:["caesium"],sulfate:["sulphate"],sulfide:["sulphide"],sulfite:["sulphite"]};
const ROMAN=["","I","II","III","IV"], GROUP={}; PT.forEach(r=>r.forEach((s,j)=>{ if(s) GROUP[s]=s==="He"?18:[1,2,13,14,15,16,17,18][j]; }));
const known=e=>POLY[e]?POLY[e][0]:FIXED[e]||0, right=e=>POLY[e]?[POLY[e][0]]:VARY[e]||(FIXED[e]?[FIXED[e]]:[]), noble=e=>["He","Ne","Ar","Kr","Xe"].includes(e);
const word=(e,q)=>POLY[e]?POLY[e][1]:q<0&&IDE[e]?IDE[e]:NAME[e], full=(e,q)=>word(e,q)+(VARY[e]&&q>0?` (${ROMAN[q]||q})`:"");
const chg=q=>!q?"0":(Math.abs(q)>1?Math.abs(q):"")+(q>0?"+":"−"), tot=q=>!q?"0":Math.abs(q)+(q>0?"+":"−"), cap=s=>s[0].toUpperCase()+s.slice(1), clone=o=>JSON.parse(JSON.stringify(o)), sub=f=>f.replace(/\d+/g,"<sub>$&</sub>");
const ionHTML=(e,q)=>`<span class="bs-f">${sub(e)}${q?`<sup>${chg(q)}</sup>`:""}</span>`, gcd=(a,b)=>b?gcd(b,a%b):a;
const empty=()=>({n:1,ions:[],formula:"",name:""}), byId=(S,id)=>S.ions.find(i=>i.id===id), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const plural=(n,s)=>`${n} ${s}${n===1?"":"s"}`;

/* ---------- drawing: an ion of one atom looks as it does on the Lewis board. A polyatomic ion has a dashed circle ---------- */
const PS=1.22, inner={}, ballOf=e=>inner[e]||(inner[e]=D.ball(e).replace(/^<svg[^>]*>|<\/svg>$/g,"")), kit=e=>M.get("ion:"+e).ions[0];
const rad=e=>POLY[e]?kit(e).r*PS:R;
const tagAt=i=>{ const r=rad(i.e); if(!POLY[i.e]) return {x:i.x+r*.74,y:i.y-r*.74}; const t=kit(i.e).tag, a=Math.atan2(t.y,t.x); return {x:i.x+Math.cos(a)*r,y:i.y+Math.sin(a)*r}; }, TAG=11;
function tag(i){ const t=tagAt(i), s=chg(i.q); return `<circle cx="${F(t.x)}" cy="${F(t.y)}" r="${TAG}" fill="#fff" stroke="${INK}" stroke-width="1.5"/><text x="${F(t.x)}" y="${F(t.y+(s.length>1?4.3:5.2))}" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-size="${s.length>1?12.5:16}" font-weight="800" fill="${INK}">${s}</text>`; }
function draw(S,U={}){ const mark=(i,c,d,w)=>`<circle cx="${F(i.x)}" cy="${F(i.y)}" r="${F(rad(i.e)+5)}" fill="none" stroke="${c}" stroke-width="${w}"${d?` stroke-dasharray="${d}"`:""}/>`;
  let s=S.ions.map(i=>`<g data-id="${i.id}"${U.leaving===i.id?' opacity=".35"':""}>${U.bad&&U.bad.includes(i.id)?mark(i,"#c40000","5 4",2.6):U.sel===i.id||U.lit&&U.lit.includes(i.id)?mark(i,"#40BAD2","",3):U.over===i.id?mark(i,"#a9dfea","",3):""}${POLY[i.e]?M.svg("ion:"+i.e,i.x,i.y,{s:PS,letters:true,charges:false}):`<g transform="translate(${F(i.x)} ${F(i.y)})">${ballOf(i.e)}</g>`}</g>`).join("");
  s+=S.ions.filter(i=>i.q).map(tag).join("");
  if(U.box) s+=`<rect x="${F(U.box.x0)}" y="${F(U.box.y0)}" width="${F(U.box.x1-U.box.x0)}" height="${F(U.box.y1-U.box.y0)}" rx="8" fill="rgba(64,186,210,.1)" stroke="#40BAD2" stroke-width="1.8" stroke-dasharray="6 5"/>`;
  return s; }
const bounds=(L,p=0)=>L.reduce((b,i)=>{ const r=rad(i.e), t=tagAt(i); return {x0:Math.min(b.x0,i.x-r-p),x1:Math.max(b.x1,i.x+r+p,t.x+TAG+p),y0:Math.min(b.y0,i.y-r-p,t.y-TAG-p),y1:Math.max(b.y1,i.y+r+p)}; },{x0:1e9,x1:-1e9,y0:1e9,y1:-1e9});
function picture(S,o={}){ if(!S.ions.length) return ""; const b=bounds(S.ions,5), w=b.x1-b.x0, h=b.y1-b.y0, k=Math.min(o.k||1,(o.w||1e9)/w,(o.h||1e9)/h); return `<svg viewBox="${F(b.x0)} ${F(b.y0)} ${F(w)} ${F(h)}" width="${F(w*k)}" height="${F(h*k)}" role="img" aria-label="${S.ions.map(i=>word(i.e,i.q)+" "+chg(i.q)).join(", ")}">${draw(S)}</svg>`; }
const icon=e=>POLY[e]?`<svg viewBox="-44 -44 88 88" aria-hidden="true">${M.svg("ion:"+e,0,0,{s:PS,letters:true,charges:false})}</svg>`:D.ball(e);

/* ---------- where ions go. Opposite charges attract, so an ion moves next to the closest ion with the opposite charge, on the left, on the right, above or below it, as in a crystal ---------- */
const clash=(S,i,x,y,gap=0)=>S.ions.some(o=>{ if(o.id===i.id) return false; const p={x,y}, me=Object.assign({},i,p); if(dist(o,p)<rad(o.e)+rad(i.e)+gap) return true; return i.q&&dist(tagAt(me),o)<rad(o.e)+TAG||o.q&&dist(tagAt(o),p)<rad(i.e)+TAG||i.q&&o.q&&dist(tagAt(me),tagAt(o))<2*TAG+2; });
const inside=(i,x,y,W,H)=>{ const b=bounds([Object.assign({},i,{x,y})],3); return b.x0>=0&&b.y0>=0&&b.x1<=W&&b.y1<=H; };
function beside(S,i,W,H,reach){ let best=null; S.ions.forEach(o=>{ if(o.id===i.id||!(o.q*i.q<0)) return; const L=rad(o.e)+rad(i.e)+1; [0,90,180,270].forEach(a=>{ const x=o.x+L*Math.cos(a*RAD), y=o.y+L*Math.sin(a*RAD); if(!inside(i,x,y,W,H)||clash(S,i,x,y)) return;
    if(reach&&(dist(i,o)>L+reach)) return; let s; if(reach) s=Math.hypot(x-i.x,y-i.y); else { const near=S.ions.filter(k=>k.id!==o.id&&k.id!==i.id&&dist(k,{x,y})<rad(k.e)+rad(i.e)+16), full=S.ions.filter(k=>k.id!==o.id&&dist(k,o)<rad(k.e)+rad(o.e)+4).length; s=full*70-near.filter(k=>k.q*i.q<0).length*60+near.filter(k=>k.q*i.q>0).length*30+Math.hypot(x-W/2,y-H/2)*.2+(a%180?25:0); } if(!best||s<best.s) best={s,x,y}; }); }); return best; }
function settle(S,i,W,H){ const b=beside(S,i,W,H,38); if(b){ i.x=b.x; i.y=b.y; return true; }
  /* everything else keeps apart */
  const keep=()=>{ const b=bounds([i],3); i.x+=Math.max(0,-b.x0)-Math.max(0,b.x1-W); i.y+=Math.max(0,-b.y0)-Math.max(0,b.y1-H); }; keep(); if(!clash(S,i,i.x,i.y,6)) return false; const x0=i.x, y0=i.y;
  for(let r=8;r<700;r+=8) for(let a=0;a<360;a+=15){ const x=x0+r*Math.cos(a*RAD), y=y0+r*Math.sin(a*RAD); if(inside(i,x,y,W,H)&&!clash(S,i,x,y,14)){ i.x=x; i.y=y; return false; } } return false; }
function spot(S,i,W,H){ const b=i.q?beside(S,i,W,H,0):null; if(b){ i.x=b.x; i.y=b.y; return; } let best=null; for(const gap of [40,16,4]){ for(let x=50;x<=W-50;x+=15) for(let y=55;y<=H-50;y+=15){ if(!inside(i,x,y,W,H)||clash(S,i,x,y,gap)) continue; const d=Math.abs(x-W/2)+2.4*Math.abs(y-H/2); if(!best||d<best.d) best={d,x,y}; } if(best) break; } i.x=best?best.x:W/2; i.y=best?best.y:H/2; }

/* ---------- formulas and names ---------- */
const CATS=["NH4",...Object.keys(NAME).filter(e=>!IDE[e])].sort((a,b)=>b.length-a.length), ANS=[...Object.keys(POLY).filter(e=>e!=="NH4"),...Object.keys(IDE)].sort((a,b)=>b.length-a.length);
function parse(f){ const one=/^([A-Z][A-Za-z0-9]*?)\^?(\d?)([+-])$/.exec(f); if(one){ let e=one[1], n=one[2]; if(!POLY[e]&&!NAME[e]&&POLY[e+n]){ e+=n; n=""; } return [{e,n:1,q:(+n||(POLY[e]?Math.abs(POLY[e][0]):1))*(one[3]==="+"?1:-1)}]; }
  for(const c of CATS) for(const a of ANS) for(const v of [a].concat(ALSO[a]||[])){ const m=new RegExp(`^(?:${c}(\\d*)|\\(${c}\\)(\\d+))(?:${v}|${POLY[a]?`\\(${v}\\)(\\d+)`:`${v}(\\d+)`})$`).exec(f); if(!m||POLY[c]&&m[1]) continue; const n=+(m[1]||m[2]||1), k=+(m[3]||1), q=known(a), p=-q*k/n; return [{e:c,n,q:p},{e:a,n:k,q}]; } throw new Error("AS.IONS cannot read "+f); }
const part=(e,n,v=e)=>n>1?(POLY[e]?`(${v})`:v)+n:v, formulaOf=P=>P.map(p=>part(p.e,p.n)).join("");
const written=P=>P.length<2?[formulaOf(P)]:(ALSO[P[1].e]||[]).reduce((L,v)=>L.concat([part(P[0].e,P[0].n)+part(P[1].e,P[1].n,v),part(P[1].e,P[1].n,v)+part(P[0].e,P[0].n)]),[formulaOf(P)]), nameOf=P=>P.map(p=>full(p.e,p.q)).join(" ");
const flat=s=>String(s||"").replace(/[₀-₉]/g,c=>c.charCodeAt(0)-0x2080).replace(/\s+/g,"");
const typing=v=>v.replace(/([A-Za-z)₀-₉])(\d+)/g,(_,x,n)=>x+n.replace(/\d/g,d=>String.fromCharCode(0x2080+ +d)));
function atoms(f){ const st=[{}], re=/([A-Z][a-z]?)(\d*)|(\()|\)(\d*)/y; re.lastIndex=0; while(re.lastIndex<f.length){ const m=re.exec(f); if(!m) return null; if(m[1]){ if(!NAME[m[1]]) return null; st[st.length-1][m[1]]=(st[st.length-1][m[1]]||0)+ +(m[2]||1); } else if(m[3]) st.push({}); else { if(st.length<2) return null; const g=st.pop(), n=+(m[4]||1); for(const k in g) st[st.length-1][k]=(st[st.length-1][k]||0)+g[k]*n; } } return st.length===1&&Object.keys(st[0]).length?st[0]:null; }
const sameA=(a,b)=>{ const k=Object.keys(a); return k.length===Object.keys(b).length&&k.every(x=>a[x]===b[x]); };
function gradeFormula(v,P){ const f=flat(v), L=written(P), no=(msg,o={})=>({ok:false,field:"formula",msg,...o}), want=L[0]; if(!f) return no("Write the formula in the box under the board.",{wait:1}); if(L.includes(f)) return {ok:true};
  if(/[+\-−⁺⁻^²³]/.test(f)) return no("Leave the charges out of the formula. The total charge of the compound is zero.",{almost:1});
  if(/^\d/.test(f)) return no("A number in front of the formula is a coefficient. Use subscripts to show how many of each ion are in the compound.");
  const plain=s=>s.replace(/\((\w+)\)(?!\d)/g,"$1").replace(/([A-Za-z)])1(?!\d)/g,"$1").replace(/\((\w+)\)(?!\d)/g,"$1").replace(/\(([A-Z][a-z]?)\)/g,"$1"); if(L.includes(plain(f))) return no(/1/.test(f.replace(/1\d/g,""))?"A subscript of 1 is not written.":"Parentheses are only needed when there is more than one of a polyatomic ion.",{almost:1});
  if(L.some(x=>x.toLowerCase()===f.toLowerCase())) return no("Check the capital letters. The first letter of each symbol is a capital, and the second letter is lowercase.",{almost:1});
  const a=atoms(f), w=atoms(want); if(!a) return no("Check the symbols and the parentheses in your formula.",{almost:1});
  if(P.length>1&&L.some(x=>x.replace(/[()]/g,"")===f)){ const p=P.find(p=>POLY[p.e]&&p.n>1); if(p) return no(`Put ${ionHTML(p.e)} in parentheses, because there are ${p.n} ${word(p.e,p.q)} ions. The subscript goes outside.`); }
  if(sameA(a,w)) return no("The atoms are correct. Write the positive ion first, and keep the atoms of each polyatomic ion together.");
  const x=Object.keys(a).find(e=>!w[e]), y=Object.keys(w).find(e=>!a[e]); if(x) return no(`${cap(NAME[x])} is not in this compound.`); if(y) return no(`Your formula has no ${NAME[y]}.`);
  /* the numbers of each ion that the student wrote */
  if(P.length>1) for(let i=1;i<9;i++) for(let j=1;j<9;j++) if([part(P[0].e,i)+part(P[1].e,j),part(P[1].e,j)+part(P[0].e,i)].includes(f)){ const p=P[0].q*i, n=P[1].q*j; if(!f.startsWith(part(P[0].e,i))&&p+n===0) return no("Write the positive ion first."); if(p+n===0) return no("The charges are balanced, but the subscripts can be smaller. Use the smallest whole numbers."); return no(`${plural(i,word(P[0].e,P[0].q)+" ion")} ${i===1?"has":"have"} a total charge of ${tot(p)}, and ${plural(j,word(P[1].e,P[1].q)+" ion")} ${j===1?"has":"have"} a total charge of ${tot(n)}. These must add to zero.`); }
  const p=P.find(p=>POLY[p.e]); return no(p?`Keep the formula of ${word(p.e,p.q)} as ${ionHTML(p.e)}. Its own subscripts never change.`:"Check the subscripts. The positive and negative charges must add to zero."); }
const lev=(a,b)=>{ const p=Array.from({length:b.length+1},(_,j)=>j); for(let i=1;i<=a.length;i++){ let l=i-1; p[0]=i; for(let j=1;j<=b.length;j++){ const x=Math.min(p[j]+1,p[j-1]+1,l+(a[i-1]===b[j-1]?0:1)); l=p[j]; p[j]=x; } } return p[b.length]; };
function gradeName(v,P){ const tidy=s=>s.toLowerCase().replace(/[‐-―]/g,"-").replace(/\s*\(\s*/g," (").replace(/\s*\)\s*/g,") ").replace(/[.,]/g,"").replace(/\s+/g," ").trim(), t=tidy(String(v||"")), no=(msg,o={})=>({ok:false,field:"name",msg,...o}); if(!t) return no("Write the name in the box under the board.",{wait:1});
  let g=t; for(const k in ALSO_NAME) ALSO_NAME[k].forEach(x=>{ g=g.replace(new RegExp(`\\b${x}\\b`),k); }); const want=tidy(nameOf(P)); if(g===want||g.replace(/ (ion|compound)$/,"")===want) return {ok:true};
  const rn=/\((\w+)\)|\b(i{1,3}|iv)\b/, m=rn.exec(g), base=s=>s.replace(/\s*\(\w*\)|\s\b(i{1,3}|iv)\b/g,""), pos=P[0], neg=P[P.length-1];
  if(base(g)===base(want)){ if(VARY[pos.e]&&!m) return no(`${cap(NAME[pos.e])} forms more than one ion. Write the charge of this one as a Roman numeral in parentheses.`); if(!VARY[pos.e]) return no(`${cap(word(pos.e,pos.q))} forms only one ion, so its name has no Roman numeral.`); if(/\d/.test(m[0])) return no("Write the charge as a Roman numeral, such as (II).",{almost:1}); if((m[1]||m[2])===ROMAN[pos.q].toLowerCase()) return no("Put the Roman numeral in parentheses, right after the metal.",{almost:1}); return no(`The Roman numeral is the charge of one ${NAME[pos.e]} ion. It is not the number of ions. Use the charge of the negative ions to find it.`); }
  if(/\b(mono|di|tri|tetra|penta|hexa)/.test(g)) return no("Names of ionic compounds do not have prefixes such as di or tri. The charges already tell how many ions there are.");
  if(!POLY[neg.e]&&neg.q<0&&g.includes(NAME[neg.e])) return no(`A negative ion of one atom ends in -ide. Change the ending of ${NAME[neg.e]}.`);
  const w=want.split(" "), h=g.split(" "); if(P.length>1&&base(g)===[neg,pos].map(p=>word(p.e,p.q)).join(" ")) return no("Name the positive ion first.");
  const end=s=>(/(ide|ite|ate|um)$/.exec(s)||[""])[0]; if(w.length===h.length&&w.every((x,i)=>x===h[i]||x[0]!=="("&&end(x)===end(h[i])&&lev(x,h[i])<=2)) return no("Check your spelling.",{almost:1});
  if(!g.includes(word(neg.e,neg.q))) return no(POLY[neg.e]?`Check the name of the polyatomic ion ${ionHTML(neg.e,neg.q)}.`:"Check the name of the negative ion."); return no(`Check the name of the positive ion, ${ionHTML(pos.e,pos.q)}.`); }

/* ---------- checking the ions on the board ---------- */
const sum=(S,s)=>S.ions.reduce((t,i)=>t+(i.q*s>0?i.q:0),0);
const why=(e,q)=>POLY[e]?`Look for ${word(e,q)} in a table of ions.`:q>0?`${cap(NAME[e])} is in Group ${GROUP[e]}, so each atom loses ${plural(q,"valence electron")}.`:`${cap(NAME[e])} is in Group ${GROUP[e]}. Each atom gains electrons until it has 8 valence electrons.`;
function chargeHint(i,q,given){ const nm=POLY[i.e]?word(i.e,q):NAME[i.e]; if(!i.q) return {msg:`${cap(nm)} has no charge yet. Use + or − to add it.`}; if(Math.sign(i.q)!==Math.sign(q)) return {msg:POLY[i.e]?`Check the sign of the charge on ${nm}.`:q>0?`Check the sign of the charge on ${nm}. A metal atom loses electrons, so its ion is positive.`:`Check the sign of the charge on ${nm}. A nonmetal atom gains electrons, so its ion is negative.`,look:VARY[i.e]?"":why(i.e,q)};
  return VARY[i.e]?{msg:given?`Check the size of the charge on ${nm}. The Roman numeral in the name is the charge of each ion.`:`Check the size of the charge on ${nm}. All of the charges must add to zero.`}:{msg:`Check the size of the charge on ${nm}.`,look:why(i.e,q)}; }
function gradeIons(S,P,q){ const no=(msg,bad=[],o={})=>({ok:false,msg,bad,...o}), I=S.ions; if(!I.length) return no("Drag the ions onto the board first.",[],{wait:1});
  const x=I.find(i=>!P.some(p=>p.e===i.e)); if(x){ const el=P.find(p=>POLY[p.e]&&atoms(p.e)[x.e]); return no(el?`Use the polyatomic ion ${word(el.e,el.q)} from the tray. Its atoms are already bonded together.`:`${cap(word(x.e,x.q))} is not part of this ${P.length>1?"compound":"ion"}.`,I.filter(i=>i.e===x.e).map(i=>i.id)); }
  const m=P.find(p=>!I.some(i=>i.e===p.e)); if(m) return no(`There is no ${POLY[m.e]?word(m.e,m.q)+" ion":word(m.e,m.q)+" ion"} on the board yet.`);
  for(const p of P){ const w=I.filter(i=>i.e===p.e&&i.q!==p.q); if(w.length){ const h=chargeHint(w[0],p.q,q.do&&q.do.includes("formula")||!q.do); return no(h.msg,w.map(i=>i.id),{look:h.look||""}); } }
  if(P.length<2) return I.length===1?{ok:true}:no("Only one ion is needed. Remove the others.",I.slice(1).map(i=>i.id));
  const n=P.map(p=>I.filter(i=>i.e===p.e).length), a=sum(S,1), b=sum(S,-1); if(a+b) return no(`The positive charges add to ${tot(a)}, and the negative charges add to ${tot(b)}. Add ${a+b>0?"negative":"positive"} ions until the total is zero.`,[]);
  if(n[0]!==P[0].n) return no("The total charge is zero, but the board shows more than one formula unit. Keep the smallest number of each ion.",[],{almost:1}); return {ok:true}; }
const asks=(q,l)=>{ const d=q.do||["ions","formula"], h=d.filter(x=>x!=="ions"); return l>2&&h.length?h:d; };
function grade(q,S,l){ S=Object.assign(empty(),S); if(!q||!q.f) return freeGrade(S); const P=parse(q.f), d=asks(q,l||q.level||2); let r;
  /* a wrong answer in any part comes before a part that is still empty */ const R=[]; if(d.includes("ions")) R.push(gradeIons(S,P,q)); if(d.includes("formula")) R.push(gradeFormula(S.formula,P)); if(d.includes("name")) R.push(gradeName(S.name,P));
  r=R.find(r=>!r.ok&&!r.wait&&!r.almost)||R.find(r=>!r.ok); if(r) return {bad:[],look:"",...r}; return {ok:true,bad:[],msg:q.good||`${P.length>1?`${cap(nameOf(P))} is <span class="bs-f">${sub(formulaOf(P))}</span>. The total charge is zero.`:`This is the ${full(P[0].e,P[0].q)} ion.`}`}; }
/* any compound on the free board */
function freeGrade(S){ const no=(msg,bad=[],o={})=>({ok:false,msg,bad,...o}), I=S.ions; if(!I.length) return no("Drag some ions onto the board first.",[],{wait:1});
  const g=I.find(i=>noble(i.e)); if(g) return no(`${cap(NAME[g.e])} is a noble gas. Its valence shell is full, so it does not form ions.`,[g.id]); const u=I.find(i=>!right(i.e).length); if(u) return no(`${cap(NAME[u.e])} usually forms covalent bonds instead of an ion of one atom.`,[u.id]);
  const w=I.find(i=>!right(i.e).includes(i.q)); if(w){ const h=chargeHint(w,right(w.e)[0]); return no(i0(w)?h.msg:VARY[w.e]?`${cap(NAME[w.e])} forms ${right(w.e).map(q=>ionHTML(w.e,q)).join(" and ")} ions.`:h.msg+(h.look?" "+h.look:""),[w.id]); }
  const K=[...new Set(I.map(i=>i.e+"|"+i.q))].map(k=>{ const [e,q]=k.split("|"); return {e,q:+q,n:I.filter(i=>i.e===e&&i.q===+q).length}; }); if(K.length===1&&I.length===1) return {ok:true,bad:[],msg:`This is the ${full(K[0].e,K[0].q)} ion.`};
  const a=sum(S,1), b=sum(S,-1); if(a+b) return no(`The positive charges add to ${tot(a)}, and the negative charges add to ${tot(b)}. A compound has a total charge of zero.`); if(K.length>2) return {ok:true,bad:[],msg:"The total charge is zero. There are more than two kinds of ions here."};
  const P=K.sort((x,y)=>y.q-x.q), d=gcd(P[0].n,P[1].n); P.forEach(p=>p.n/=d); if(S.formula.trim()){ const r=gradeFormula(S.formula,P); if(!r.ok) return {bad:[],look:"",...r}; } if(S.name.trim()){ const r=gradeName(S.name,P); if(!r.ok) return {bad:[],look:"",...r}; }
  return {ok:true,bad:[],msg:`This is ${nameOf(P)}, <span class="bs-f">${sub(formulaOf(P))}</span>${d>1?`. The board shows ${d} formula units`:""}. The total charge is zero.`}; }
const i0=i=>!i.q;
function build(q){ const P=parse(q.f), S=empty(), W=700, H=380, L=P.length<2?[P[0]]:[]; if(P.length>1){ const [a,b]=P[0].n>=P[1].n?P:[P[1],P[0]], A=Array(a.n).fill(a), B=Array(b.n).fill(b); while(A.length||B.length){ if(A.length) L.push(A.pop()); if(B.length) L.push(B.pop()); } }
  let x=60; L.forEach((p,k)=>{ const i={id:S.n++,e:p.e,q:p.q,x:0,y:80}, r=rad(p.e); i.x=k?x+r+1:x; if(!k) x=i.x; x=i.x+r; S.ions.push(i); }); S.formula=typing(formulaOf(P)); S.name=cap(nameOf(P)); return S; }
function figure(S,q){ const d=q&&q.do||["ions","formula"]; return `<div class="bs-fig">${picture(S,{w:560})}${d.includes("formula")&&S.formula?`<p class="bs-f">${sub(flat(S.formula).replace(/[<>&"]/g,""))}</p>`:""}${d.includes("name")&&S.name?`<p>${S.name.replace(/[<>&]/g,"")}</p>`:""}</div>`; }

/* ---------- the few styles that lewis-builder.css does not have ---------- */
const CSS=`.ldb .ion-tray{gap:12px}.ldb-pt+.ion-tm{margin-top:-4px}.ion-tm small{display:block;font-size:14px;line-height:18px;text-align:center;color:#5f6b72}
.ion-poly .ldb-tile{height:38px;font-size:16px;font-weight:600;display:grid;place-items:center;padding:0 2px}.ldb .ion-poly{grid-template-columns:repeat(3,minmax(0,1fr))}.ion-chg.ldb-pcs{grid-template-columns:repeat(2,minmax(0,1fr))}.ion-chg .ldb-tile{grid-column:auto;display:flex!important;align-items:center;justify-content:center;gap:8px;height:44px!important;font-size:16px;font-weight:500}.ion-chg b{font-size:22px;line-height:1}
.ion-board .ldb-svg{height:400px}.ion-sum{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 26px;padding:9px 12px;border-top:1.5px solid var(--line);background:#f5fafb;color:var(--ink)}.ion-sum b{font-weight:700}
.ldb-pill .sg{font-size:22px;font-weight:700;line-height:1}.ldb-ring .tx{font-size:14px;letter-spacing:-.03em}
@media (max-width:820px){.ion-board .ldb-svg{height:300px}.ion-tray .ldb-pt .ldb-tile{height:33px}.ldb .ion-poly{grid-template-columns:repeat(9,minmax(0,1fr));gap:3px}.ion-tray .ion-poly .ldb-tile{height:38px;font-size:14px;letter-spacing:-.03em}}
@media (max-width:600px){.ldb .ion-poly{grid-template-columns:repeat(5,minmax(0,1fr))}.ion-sum{gap:2px 18px}}
@media (max-width:360px){.ldb .ion-poly{grid-template-columns:repeat(4,minmax(0,1fr))}.ion-tray .ion-poly .ldb-tile{font-size:13px;padding:0}}`;
const styles=()=>{ X.styles(); X.css("ion-css",CSS); };
const svgI=X.icon, ib=X.ib;

/* ---------- the board ---------- */
function pad(host,o={}){ styles(); host.classList.add("ion-pad"); let q=o.q||null, lv=o.level||q&&q.level||2, S=Object.assign(empty(),clone(o.state||{})), past=[], next=[], sel=null, armed=null, drag=null, note=null, U={}, W=700,H=400,K=1, touch=!!(window.matchMedia&&matchMedia("(hover:none)").matches), spotAt=null, held=false;
  const tile=e=>`<button type="button" data-tok class="ldb-tile" data-p="${e}" aria-label="${POLY[e]?word(e,1):NAME[e]}" title="${cap(POLY[e]?word(e,1):NAME[e])}">${POLY[e]?`<span>${ionHTML(e,lv<2?POLY[e][0]:0)}</span>`:D.ball(e)}</button>`;
  host.innerHTML=`<div class="ldb-main"><div class="ldb-tray ion-tray"><div class="ldb-pt"><i></i>${[1,2,13,14,15,16,17,18].map(g=>`<span aria-hidden="true">${g}</span>`).join("")}${PT.map((r,i)=>`<span class="per" aria-hidden="true">${i+1}</span>`+r.map(s=>s?tile(s):"<i></i>").join("")).join("")}</div><div class="ion-tm"><small>Transition metals</small><div class="ldb-pt"><i></i>${TM.map(tile).join("")}</div></div><div class="ldb-pcs ion-poly"></div><div class="ldb-pcs ion-chg">${[["+","Positive"],["-","Negative"]].map(([k,n])=>`<button type="button" data-tok class="ldb-tile w" data-p="${k}" aria-label="${n} charge" title="${n} charge" aria-pressed="false"><b>${k==="+"?"+":"−"}</b><span>${n}</span></button>`).join("")}</div></div>
   <div class="ldb-board ion-board"><svg class="ldb-svg" tabindex="0" role="application" aria-label="Board for ions"></svg><div class="ldb-pill" hidden></div><div class="ldb-ring" role="menu" aria-label="Quick menu" hidden></div><div class="ion-sum" aria-live="polite" hidden></div><div class="bs-ans" hidden><label class="fm">Formula <input type="text" class="bs-in" autocomplete="off" autocapitalize="off" spellcheck="false" data-nofmt data-nomath data-k="formula" aria-label="Formula"></label><label class="nm">Name <input type="text" class="bs-in long" autocomplete="off" autocapitalize="off" spellcheck="false" data-nofmt data-nomath data-k="name" aria-label="Name"></label></div><div class="ldb-bar"><div class="ldb-foot" role="status" aria-live="polite"></div><div class="ldb-tools">${ib("box","Select with a box")}${ib("undo","Undo")}${ib("redo","Redo")}${ib("bin","Clear the board")}${ib("save","Save drawing")}</div></div></div></div><div class="ldb-saved" hidden></div>`;
  const $=s=>host.querySelector(s), svg=$(".ldb-svg"), foot=$(".ldb-foot"), pill=$(".ldb-pill"), ring=$(".ldb-ring"), IN=[...host.querySelectorAll(".bs-ans input")];
  const size=()=>{ const r=svg.getBoundingClientRect(); if(!r.width) return; const b=S.ions.length?bounds(S.ions,6):{x1:0,y1:0}, w=drag?W:Math.max(r.width/(r.width>700?1.25:1.05),300,b.x1,b.y1*r.width/r.height); K=r.width/w; W=w; H=r.height/K; svg.setAttribute("viewBox",`0 0 ${F(W)} ${F(H)}`); };
  const pt=e=>{ const r=svg.getBoundingClientRect(); return {x:(e.clientX-r.left)/K,y:(e.clientY-r.top)/K}; }, over=e=>{ const r=svg.getBoundingClientRect(); return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom; };
  const same=(a,b)=>JSON.stringify(a.ions)===JSON.stringify(b.ions), fire=()=>o.onChange&&o.onChange(clone(S)), quiet=()=>{ note=null; U.bad=null; IN.forEach(i=>i.classList.remove("no")); };
  const save=b=>{ past.push(b.ions); if(past.length>120) past.shift(); next=[]; quiet(); };
  function edit(f){ const b=clone(S); f(); if(!same(b,S)) save(b); render(); fire(); }
  const make=e=>({id:S.n++,e,q:lv<2?known(e):0,x:W/2,y:H/2}), locked=i=>lv<2&&!!known(i.e);
  const hit=(p,s=0)=>{ for(let k=S.ions.length-1;k>=0;k--){ const i=S.ions[k]; if(dist(i,p)<=rad(i.e)+s||i.q&&dist(tagAt(i),p)<TAG+2) return i; } return null; };
  function charge(i,v){ if(locked(i)){ note={c:"ask",t:`<span>${cap(word(i.e,i.q))} already has its correct charge.</span>`}; return; } i.q=Math.max(-4,Math.min(4,i.q+v)); }
  function help(){ if(armed==="box") return "Drag a box around the ions you want to move."; if(armed) return `Click an ion to add a ${armed==="+"?"positive":"negative"} charge. Click again to add more.`; const h=touch?"press and hold":"right-click";
    if(!S.ions.length) return lv>2&&q&&q.f?`Write your answer in the box${IN.filter(i=>!i.closest("label").hidden).length>1?"es":""}. You can use the board to work it out.`:`Drag an ion onto the board, or ${h} here for a quick menu.`; if(sel&&sel.ids) return "Drag the box to move everything in it.";
    if(S.ions.some(i=>!i.q&&right(i.e).length)) return "Click an ion, then use + or − to set its charge."; const a=sum(S,1)+sum(S,-1); if(S.ions.length===1) return "Drag another ion close to this one. Opposite charges attract."; if(lv<2&&a) return `The total charge is ${tot(a)}. Add ${a>0?"negative":"positive"} ions to reach zero.`; return `Drag an ion off the board to remove it, or ${h} for a quick menu.`; }
  function render(){ if(sel){ if(sel.ids){ sel.ids=sel.ids.filter(i=>byId(S,i)); if(!sel.ids.length) sel=null; } else if(!byId(S,sel.id)) sel=null; } size(); U.sel=sel&&!sel.ids?sel.id:null; U.lit=sel&&sel.ids?sel.ids:null; if(!drag||drag.k!=="box") U.box=sel&&sel.ids?(b=>({x0:b.x0,x1:b.x1,y0:b.y0,y1:b.y1}))(bounds(sel.ids.map(i=>byId(S,i)),12)):null;
    svg.innerHTML=draw(S,U); svg.classList.toggle("armed",!!armed); host.querySelectorAll(".ion-chg [data-p]").forEach(b=>{ const on=armed===b.dataset.p; b.classList.toggle("on",on); b.setAttribute("aria-pressed",on); });
    const t=note?note.t:help(); foot.parentNode.className="ldb-bar"+(note?" "+(note.c!=="ask"&&AS.FB&&AS.FB.tone?AS.FB.tone(note.c,note.t):note.c):""); if(foot.innerHTML!==t) foot.innerHTML=t;
    const z=$(".ion-sum"); z.hidden=lv>1; if(lv<2){ const a=sum(S,1), b=sum(S,-1); z.innerHTML=`<span>Positive charge: <b>${tot(a)}</b></span><span>Negative charge: <b>${tot(b)}</b></span><span>Total: <b>${tot(a+b)}</b></span>`; }
    const T=$(".ldb-tools").children, none=!S.ions.length; T[0].disabled=none; T[0].classList.toggle("on",armed==="box"); T[0].setAttribute("aria-pressed",armed==="box"); T[1].disabled=!past.length; T[2].disabled=!next.length; T[3].disabled=none; T[4].disabled=none; placePill(); }
  function placePill(){ if(!sel||!sel.pill||drag){ pill.hidden=true; pill.dataset.k=""; return; } const L=sel.ids?sel.ids.map(i=>byId(S,i)):[byId(S,sel.id)], k=sel.ids?"set":locked(L[0])?"fix":"ion"; if(pill.dataset.k!==k){ pill.dataset.k=k; pill.innerHTML=(k==="ion"?ib("-","Add a negative charge",'<span class="sg">−</span>')+ib("+","Add a positive charge",'<span class="sg">+</span>'):"")+ib("copy","Copy")+ib("bin","Remove"); }
    pill.hidden=false; const b=bounds(L,2), w=pill.offsetWidth, h=pill.offsetHeight, bw=W*K, bh=H*K, X=x=>Math.max(6,Math.min(bw-w-6,x)), Y=y=>Math.max(6,Math.min(bh-h-6,y)), cx=(b.x0+b.x1)/2*K, cy=(b.y0+b.y1)/2*K;
    const cover=([x,y])=>S.ions.reduce((n,i)=>{ const c=bounds([i]), ox=Math.min(x+w,c.x1*K)-Math.max(x,c.x0*K), oy=Math.min(y+h,c.y1*K)-Math.max(y,c.y0*K); return n+(ox>0&&oy>0?ox*oy:0); },0), P=[[X(cx-w/2),b.y1*K+10],[X(cx-w/2),b.y0*K-h-10],[b.x1*K+12,Y(cy-h/2)],[b.x0*K-w-12,Y(cy-h/2)],[X(cx-w/2),bh-h-6],[X(cx-w/2),6]].filter(([x,y])=>x>=4&&y>=4&&x+w<=bw-4&&y+h<=bh-4);
    /* the menu stays where it is while its buttons are being clicked */ if(sel.at){ pill.style.left=sel.at[0]+"px"; pill.style.top=sel.at[1]+"px"; return; } const p=P.map((p,i)=>[cover(p)+i,p]).sort((a,b)=>a[0]-b[0])[0][1]; pill.style.left=p[0]+"px"; pill.style.top=p[1]+"px"; sel.at=p; }
  /* every move starts again from the board as it was, so what students see is what they get */
  function start(e,d){ drag=Object.assign({x:e.clientX,y:e.clientY,S0:clone(S),id:e.pointerId,on:false},d); addEventListener("pointermove",move); addEventListener("pointerup",up); addEventListener("pointercancel",cancel); if(touch&&!drag.tray) drag.hold=setTimeout(()=>{ if(drag&&!drag.on){ const p=pt({clientX:drag.x,clientY:drag.y}); S=drag.S0; stop(); held=true; openRing(p); } },480); }
  function stop(){ removeEventListener("pointermove",move); removeEventListener("pointerup",up); removeEventListener("pointercancel",cancel); if(drag){ clearTimeout(drag.hold); if(drag.g) drag.g.remove(); } U.leaving=null; U.over=null; U.box=null; drag=null; }
  function cancel(e){ if(e&&drag&&e.pointerId!==drag.id) return; S=drag.S0; stop(); render(); }
  const ghost=(h,c)=>{ const g=document.createElement("div"); g.className="ldb-ghost "+(c||""); g.innerHTML=h; g.style.display="none"; document.body.appendChild(g); return g; };
  function shiftAll(L,dx,dy){ const b=bounds(L,4); dx=Math.max(-b.x0,Math.min(W-b.x1,dx)); dy=Math.max(-b.y0,Math.min(H-b.y1,dy)); L.forEach(i=>{ i.x+=dx; i.y+=dy; }); }
  function move(e){ if(!drag||e.pointerId!==drag.id) return; const d=drag; if(!d.on&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<(d.tray?5:6)) return; clearTimeout(d.hold); if(!d.on){ d.on=true; quiet(); armed=null; } const p=pt(e), inB=over(e); S=clone(d.S0); d.out=false; U.over=null; U.leaving=null; let g=false;
    if(d.k==="piece"){ if(d.p==="+"||d.p==="-"){ g=true; const i=inB&&hit(p,8); if(i) U.over=i.id; d.on2=i?i.id:null; } else if(inB){ const i=make(d.p); i.x=p.x; i.y=p.y; S.ions.push(i); settle(S,i,W,H); sel={id:i.id}; } else { g=true; sel=null; } }
    else if(d.k==="ion"){ const i=byId(S,d.a); i.x=p.x-d.dx; i.y=p.y-d.dy; if(inB) settle(S,i,W,H); else { d.out=true; U.leaving=d.a; } sel={id:d.a}; }
    else if(d.k==="set"){ shiftAll(d.ids.map(i=>byId(S,i)),p.x-d.px,p.y-d.py); d.out=!inB; sel={ids:d.ids.slice()}; }
    else if(d.k==="box"){ U.box={x0:Math.min(d.px,p.x),y0:Math.min(d.py,p.y),x1:Math.max(d.px,p.x),y1:Math.max(d.py,p.y)}; const I=S.ions.filter(i=>i.x>U.box.x0&&i.x<U.box.x1&&i.y>U.box.y0&&i.y<U.box.y1).map(i=>i.id); sel=I.length?{ids:I}:null; }
    if(d.g){ d.g.style.left=e.clientX+"px"; d.g.style.top=e.clientY+"px"; d.g.style.display=g?"":"none"; } render(); }
  function up(e){ if(!drag||e.pointerId!==drag.id) return; const d=drag, b=d.S0; if(!d.on){ stop(); if(d.click) d.click(); else render(); return; }
    if(d.out) { S.ions=S.ions.filter(i=>d.k==="set"?!d.ids.includes(i.id):i.id!==d.a); sel=null; } else if(d.k==="set"){ /* a group may not land on other ions */ const L=d.ids.map(i=>byId(S,i)), rest={ions:S.ions.filter(i=>!d.ids.includes(i.id))}; if(L.some(i=>clash(rest,i,i.x,i.y))) S=clone(b); }
    let c=null; if(d.on2!=null) c=byId(S,d.on2); stop(); if(c) charge(c,d.p==="+"?1:-1); if(sel) sel.pill=true; if(!same(b,S)) save(b); render(); fire(); }
  svg.addEventListener("touchstart",e=>{ touch=true; if(armed||sel&&sel.ids||hit(pt(e.touches[0]),4)) e.preventDefault(); },{passive:false});
  /* after press and hold, lifting the finger is not a click on the menu */ svg.addEventListener("touchend",e=>{ if(held){ held=false; e.preventDefault(); } },{passive:false});
  ["mousedown","dragstart"].forEach(t=>svg.addEventListener(t,e=>e.preventDefault()));
  svg.addEventListener("pointerdown",e=>{ if(e.button||e.ctrlKey||drag) return; svg.style.outline="none"; touch=e.pointerType==="touch"; svg.focus({preventScroll:true}); const p=pt(e), i=hit(p,touch?6:0);
    if(armed==="box"){ sel=null; return start(e,{k:"box",px:p.x,py:p.y,click:()=>{ armed=null; render(); }}); }
    if(armed){ if(!i){ armed=null; render(); } else edit(()=>charge(i,armed==="+"?1:-1)); return; }
    if(sel&&sel.ids){ const b=U.box; if(b&&p.x>=b.x0&&p.x<=b.x1&&p.y>=b.y0&&p.y<=b.y1) return start(e,{k:"set",ids:sel.ids,px:p.x,py:p.y,click:()=>{ sel=null; render(); }}); }
    if(i) return start(e,{k:"ion",a:i.id,dx:p.x-i.x,dy:p.y-i.y,click:()=>{ sel=sel&&sel.id===i.id&&sel.pill?null:{id:i.id,pill:true}; render(); }});
    sel=null; render(); start(e,touch?{k:"none"}:{k:"box",px:p.x,py:p.y}); });
  svg.addEventListener("pointermove",e=>{ if(drag||e.pointerType==="touch") return; const i=hit(pt(e)); svg.style.cursor=armed?"":i?"grab":""; if((i?i.id:null)!==U.over){ U.over=i?i.id:null; render(); } });
  svg.addEventListener("pointerleave",()=>{ if(!drag&&U.over!=null){ U.over=null; render(); } });
  /* tray */
  const add=e=>edit(()=>{ const i=make(e); spot(S,i,W,H); S.ions.push(i); sel={id:i.id,pill:true}; });
  $(".ldb-tray").addEventListener("pointerdown",e=>{ const b=e.target.closest("[data-p]"); if(!b||e.button||drag) return; e.preventDefault(); touch=e.pointerType==="touch"; const k=b.dataset.p, c=k==="+"||k==="-"; start(e,{k:"piece",p:k,tray:1,g:ghost(c?(k==="+"?"+":"−"):icon(k),c?"":"el"),click:()=>press(k)}); });
  $(".ldb-tray").addEventListener("click",e=>{ const b=e.target.closest("[data-p]"); if(b&&e.detail===0) press(b.dataset.p); });
  function press(k){ if(k==="+"||k==="-"){ if(sel&&!sel.ids&&byId(S,sel.id)&&armed!==k&&!locked(byId(S,sel.id))){ edit(()=>charge(byId(S,sel.id),k==="+"?1:-1)); return; } armed=armed===k?null:k; sel=null; quiet(); render(); } else { armed=null; add(k); } }
  /* quick menu */
  const OUT=["Na","K","Mg","Ca","Ba","Al","Fe","Cu","N","O","S","F","Cl","Br"], INN=["+","NH4","OH","NO3","-","CO3","SO4","PO4"];
  function openRing(p){ const i=hit(p,touch?6:0); armed=null; quiet(); spotAt={p,on:i&&i.id}; sel=i?{id:i.id}:null; render(); const btn=(k,n,N,r,h,c)=>{ const t=(-90+360*n/N)*RAD, l=k==="+"?"Positive charge":k==="-"?"Negative charge":cap(POLY[k]?word(k,1):NAME[k]); return `<button type="button" data-tok role="menuitem" data-p="${k}" class="${c}" aria-label="${l}" title="${l}" style="left:${F(Math.cos(t)*r)}px;top:${F(Math.sin(t)*r)}px">${h}</button>`; };
    ring.innerHTML=INN.map((k,n)=>btn(k,n,INN.length,62,k==="+"?"+":k==="-"?"−":sub(k),POLY[k]?"tx":"")).join("")+OUT.map((k,n)=>btn(k,n,OUT.length,111,D.ball(k),"el")).join("")+`<button type="button" data-tok role="menuitem" class="mid" style="left:0;top:0${i?"":";color:#a3b5bc"}" data-p="${i?"bin":"x"}" aria-label="${i?"Remove":"Nothing to remove here"}" title="${i?"Remove":"Nothing to remove here"}">${svgI("bin")}</button>`; ring.hidden=false; const m=134, w=W*K, h=H*K; ring.style.left=Math.max(Math.min(m,w/2),Math.min(w-m,p.x*K))+"px"; ring.style.top=Math.max(m,Math.min(h-m,p.y*K))+"px"; }
  const closeRing=()=>{ if(!ring.hidden){ ring.hidden=true; ring.innerHTML=""; } };
  ring.addEventListener("click",e=>{ const b=e.target.closest("[data-p]"); if(!b) return; const k=b.dataset.p, {p,on}=spotAt, i=on!=null?byId(S,on):null; closeRing(); if(k==="x"){ render(); return; } if(k==="bin"){ edit(()=>{ S.ions=S.ions.filter(x=>x!==i); sel=null; }); return; }
    if(k==="+"||k==="-"){ if(i) edit(()=>{ charge(i,k==="+"?1:-1); sel={id:i.id,pill:true}; }); else { armed=k; render(); } return; } edit(()=>{ const n=make(k); if(i) spot(S,n,W,H); else { n.x=p.x; n.y=p.y; settle(S,n,W,H); } S.ions.push(n); sel={id:n.id,pill:true}; }); });
  ring.addEventListener("contextmenu",e=>e.preventDefault()); svg.addEventListener("contextmenu",e=>{ e.preventDefault(); if(drag||!ring.hidden&&touch) return; openRing(e.clientX||e.clientY?pt(e):{x:W/2,y:H/2}); });
  const outside=e=>{ if(!host.isConnected){ document.removeEventListener("pointerdown",outside,true); return; } if(!ring.hidden&&!ring.contains(e.target)) closeRing(); }; document.addEventListener("pointerdown",outside,true);
  /* small buttons */
  function act(k,small){ if(k==="undo"&&past.length||k==="redo"&&next.length){ const [a,b]=k==="undo"?[past,next]:[next,past]; b.push(clone(S.ions)); S.ions=a.pop(); S.n=Math.max(S.n,...S.ions.map(i=>i.id+1)); sel=null; quiet(); render(); fire(); return; } if(k==="box"){ closeRing(); armed=armed==="box"?null:"box"; sel=null; quiet(); render(); return; }
    if(k==="bin"&&!small){ edit(()=>{ S.ions=[]; sel=null; }); return; } if(!sel) return; const L=sel.ids?sel.ids.map(i=>byId(S,i)):[byId(S,sel.id)]; if(k==="+"||k==="-"){ edit(()=>charge(L[0],k==="+"?1:-1)); return; } if(k==="bin"){ edit(()=>{ S.ions=S.ions.filter(i=>!L.includes(i)); sel=null; }); return; }
    if(k==="copy") edit(()=>{ const N=L.map(i=>{ const c=Object.assign(clone(i),{id:S.n++}); spot(S,c,W,H); S.ions.push(c); return c.id; }); sel=N.length>1?{ids:N,pill:true}:{id:N[0],pill:true}; }); }
  $(".ldb-tools").addEventListener("click",e=>{ const b=e.target.closest("[data-act]"); if(b&&b.dataset.act!=="save") act(b.dataset.act); }); pill.addEventListener("click",e=>{ const b=e.target.closest("[data-act]"); if(b) act(b.dataset.act,true); });
  svg.addEventListener("keydown",e=>{ const k=e.key; if((e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(k)){ e.preventDefault(); act(k.toLowerCase()==="y"||e.shiftKey?"redo":"undo"); return; } if(k==="Escape"){ closeRing(); armed=null; sel=null; render(); return; } if(!sel) return; if(k==="Delete"||k==="Backspace"){ e.preventDefault(); act("bin",true); } else if((k==="+"||k==="="||k==="-")&&!sel.ids){ e.preventDefault(); act(k==="-"?"-":"+",true); }
    else if(/^Arrow/.test(k)&&!sel.ids){ e.preventDefault(); const v={ArrowLeft:[-14,0],ArrowRight:[14,0],ArrowUp:[0,-14],ArrowDown:[0,14]}[k]; edit(()=>{ const i=byId(S,sel.id); if(inside(i,i.x+v[0],i.y+v[1],W,H)&&!clash(S,i,i.x+v[0],i.y+v[1])){ i.x+=v[0]; i.y+=v[1]; } sel.at=null; }); } });
  D.saver($('[data-act="save"]'),$(".ldb-saved"),{svg:()=>picture(S),get:()=>clone(S.ions),note:()=>({n:1,atoms:[],bonds:[],cons:[],br:[],ion:clone(S),m:1}),open:s=>{ closeRing(); edit(()=>{ S.ions=clone(s); S.n=Math.max(S.n,...S.ions.map(i=>i.id+1)); sel=null; }); },thumb:s=>picture({ions:s},{w:110,h:64}),key:"ion-saved-drawings",name:"ions",say:(c,t)=>{ note={c,t}; render(); }});
  /* what students write */
  IN.forEach(i=>{ i.addEventListener("input",()=>{ if(i.dataset.k==="formula"){ const v=typing(i.value); if(v!==i.value){ const at=i.selectionStart; i.value=v; i.setSelectionRange(at,at); } } S[i.dataset.k]=i.value; if(note){ quiet(); render(); } fire(); }); i.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); if(o.onEnter) o.onEnter(); } }); });
  function show(){ const d=q&&q.f?asks(q,lv):["formula","name"]; $(".fm").hidden=!d.includes("formula"); $(".nm").hidden=!d.includes("name"); $(".bs-ans").hidden=!d.includes("formula")&&!d.includes("name"); IN.forEach(i=>i.value=S[i.dataset.k]||""); $(".ion-poly").innerHTML=TRAY.map(tile).join(""); }
  let ro; if(window.ResizeObserver){ let w=0; ro=new ResizeObserver(()=>{ if(!host.isConnected) return; const n=svg.clientWidth; if(n!==w){ w=n; if(!drag){ if(sel) sel.at=null; render(); } } }); ro.observe(svg); }
  show(); render();
  return {host,redraw:render,get:()=>clone(S),set:(s,nq,nl)=>{ if(drag) cancel(); closeRing(); S=Object.assign(empty(),clone(s||{})); if(nq!==undefined) q=nq; if(nl) lv=nl; past=[]; next=[]; sel=null; armed=null; quiet(); show(); render(); },say:(c,t,bad,field)=>{ note={c,t}; U.bad=bad||[]; sel=null; armed=null; IN.forEach(i=>i.classList.toggle("no",c==="bad"&&i.dataset.k===field)); render(); }}; }

const sig=S=>JSON.stringify([S.ions.map(i=>i.e+i.q).sort(),flat(S.formula),(S.name||"").trim().toLowerCase()]);
X.add("ions",{pad,grade,build,figure,sig,wrong:q=>build({f:q.f==="NaCl"?"KCl":"NaCl"})});
/* a set of questions, plus a free board */
const quiz=(host,Qs,o={})=>X.quiz(host,Qs.map(q=>Object.assign({type:"ions"},q)),Object.assign({key:"ion-builder",free:o.free===false?null:{type:"ions",ask:"Build any ion or ionic compound."}},o,o.free===false||o.free===true?{free:o.free?{type:"ions",ask:"Build any ion or ionic compound."}:null}:{}));

AS.IONS={pad,quiz,grade,build,figure,parse,nameOf:f=>nameOf(parse(f)),formula:f=>sub(f),sig,POLY,FIXED,VARY,_:{gradeFormula,gradeName,draw,clash,bounds}};
})();
