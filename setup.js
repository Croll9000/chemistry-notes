/* setup.js: AS.SETUP, one tool for the calculations that students set up in labs, simulations, games and practice.
   Load after site.js (it uses AS.parseTyped and AS.CALC, the rounding rule of the whole site) and with setup.css.

   One description of a calculation gives all three amounts of help:
     help:"numbers"  Trial 1: the setup is given. Students type their numbers into it
     help:"cards"    Trial 2: students drag cards into an outline
     help:"write"    Trial 3: students write the equation, or build the conversion factors, from scratch

   AS.SETUP.mount(host,{title, say, help, ...calculation, ans, done})      one calculation. It stays on the page after it is right
   AS.SETUP.run(host,[calculation, or v=>calculation, ...], done)          several. Each one opens below the one before it

   A calculation with a formula looks like the formula:
     formula:"q = m c ΔT", find:"q",
     vars:{q:{n:"heat",u:"J"}, m:{n:"mass of water",t:"100.0",u:"g"}, ΔT:{h:"ΔT",type:["dT"],n:"change in temperature",t:"−5.9",u:"K"}, ...}
   Any other calculation is dimensional analysis:
     start:{t:"5.4",u:"g",s:"Al"}, factors:[[{t:"1",u:"mol",s:"Al"},{t:"26.98",u:"g",s:"Al",or:[27]}], ...], want:{u:"mol",s:"Al"}
     start can be a pair, such as [{t:"90.0",u:"km"},{t:"1",u:"h"}]. Then want has a bottom too: {u:"m",per:{u:"s"}}

   A quantity: t = the number as it is written (its digits set the rounding), u = unit, s = substance, n = name in words, or = other accepted values,
     exact:true = a count, which doesn't limit significant figures (whole numbers in conversion factors are exact without it), miss = a hint of its own
   A symbol: h = html (the key is formatted by itself: M1 gives a subscript), type = other ways to type it
   extra:[quantity with n and miss]  cards that are not needed        facts:[[quantity,quantity]]  other true conversion factors
   ans:{sf:3}  asks for significant figures      hint  replaces the general hint for the answer      good  the last message
   colors:true  colors the units of dimensional analysis            done(v,{text,setup})  v = the student's answer

   What it takes care of: any equivalent setup is right, a hint names the mistake, the setup is shown after three tries (the answer after five), units that cancel are
   crossed out, the rounding limits come from the numbers in the question, and the finished work stays in the student's own numbers. */
(function(){
"use strict";
const A=window.AS=window.AS||{}, S=A.SETUP={}, MINUS="−", TRIES=3;
const el=(c,h="",t="div")=>{ const e=document.createElement(t); if(c) e.className=c; e.innerHTML=h; return e; }, esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])), near=(a,b,t=1e-9)=>Math.abs(a-b)<=t*Math.max(Math.abs(a),Math.abs(b),1e-300);

/* ================= how things are written ================= */
const SUB={"₀":0,"₁":1,"₂":2,"₃":3,"₄":4,"₅":5,"₆":6,"₇":7,"₈":8,"₉":9}, SUP={"⁰":0,"¹":1,"²":2,"³":3,"⁴":4,"⁵":5,"⁶":6,"⁷":7,"⁸":8,"⁹":9,"⁻":"-"};
const flat=t=>String(t).replace(/[₀-₉]/g,c=>SUB[c]);
/* H2O: digits after a letter or a bracket are subscripts */
const chem=t=>esc(flat(t)).replace(/([A-Za-z)\]])(\d+)/g,"$1<sub>$2</sub>");
/* g/cm3: digits after a unit are superscripts */
const unitH=u=>esc(u).replace(/([A-Za-z])(-?\d)/g,(m,a,b)=>`${a}<sup>${b.replace("-",MINUS)}</sup>`).replace(/·/g,'<span class="su-dot">·</span>');
const numH=t=>{ const s=String(t).trim().replace(/[−–]/g,"-").replace(/[⁰¹²³⁴-⁹⁻]+/g,x=>"^"+[...x].map(c=>SUP[c]).join("")), m=/^(.*?)\s*(?:e|E|[x×*]\s*10\s*\^?)\s*([-+]?\d+)$/.exec(s), g=x=>x.replace("-",MINUS); return m?`${esc(g(m[1]))} × 10<sup>${g(m[2].replace("+",""))}</sup>`:esc(g(s)); };
const symH=k=>{ const m=/^(Δ?[A-Za-z])([A-Za-z0-9]+)$/.exec(k); return m?`${m[1]}<sub>${m[2]}</sub>`:esc(k); };
/* a unit and its substance. x marks the ones that cancel */
const COL={mol:"#c40000",g:"#00843c",kg:"#00843c",mg:"#00843c",L:"#b34d00",mL:"#b34d00",atoms:"#0070C0",molecules:"#0070C0",ions:"#0070C0","formula units":"#0070C0"};
const un=(q,o={})=>q.u||q.s?`<span class="su-u${o.x?" x":""}${q.u==="%"?" pc":""}"${o.col&&COL[q.u]?` style="color:${COL[q.u]}"`:""}>${unitH(q.u||"")}${q.s?`<span class="su-s"${o.col&&COL[q.u]?' style="color:#1b2328"':""}>${chem(q.s)}</span>`:""}</span>`:"";
const qty=(q,o={})=>`<span class="su-q"><span class="su-n">${numH(o.t??q.t)}</span>${un(q,o)}</span>`;
const frac=(a,b)=>`<span class="su-fr"><span>${a}</span><span>${b}</span></span>`, par=x=>`<span class="su-pa"><i class="l"></i>${x}<i class="r"></i></span>`, op=o=>`<span class="su-o">${o}</span>`;
/* the two sides of an equation. On a narrow screen the line breaks before the equal sign */
const eqH=(a,b,short)=>short?a+op("=")+b:`<span class="su-side">${a}</span><span class="su-side">${op("=")}${b}</span>`;
/* a number and its unit stay on one line of a sentence */
const keep=t=>String(t).replace(/(\d\.?) (?=(?:[a-zA-Zμ]{1,3}|kPa|J\/g·K|g\/cm)(?![a-zA-Z]))/g,"$1\u00a0");
Object.assign(S,{chem,unitH,numH,symH,qty});

/* ================= numbers ================= */
const read=t=>{ const p=A.parseTyped(String(t).replace(/[−–]/g,"-")); return p&&isFinite(p.v)?p.v:null; };
const digits=t=>{ const s=String(t).replace(/[−–-]/g,"").replace(/\s*(?:e|x|×).*$/i,""), d=(s.split(".")[1]||"").length; return {sf:Math.max(1,s.replace(".","").replace(/^0+/,"").length),dp:d}; };
const norm=(q,exactInt)=>q&&({...q,t:String(q.t),v:read(q.t),or:[].concat(q.or||[]),exact:q.exact??(!!exactInt&&/^\d+$/.test(String(q.t)))});
const fits=(q,p)=>p!=null&&(near(p,q.v)||q.or.some(x=>near(p,+x)));

/* ================= formulas =================
   A formula is read into a tree: {k:"v",v} symbol, {k:"n",n} number, {k:"*",a,b,x} (x = written with ×), {k:"/",a,b}, {k:"+"}, {k:"-"}, {k:"^",a,n} */
const tidy=t=>String(t).replace(/([A-Za-z])([²³]?)([⁺⁻])(?![⁰¹²³⁴-⁹])/g,(m,a,n,c)=>a+(n?SUP[n]:"")+(c==="⁺"?"+":"-")).replace(/[₀-₉]/g,c=>SUB[c]).replace(/ₐ/g,"a").replace(/[⁰¹²³⁴-⁹⁻]+/g,x=>"^"+[...x].map(c=>SUP[c]).join("")).replace(/[∆△]/g,"Δ").replace(/[\s_{}]/g,"");
const OPS={"×":"×","*":"×","·":"×","•":"×","⋅":"×","∙":"×","÷":"/","/":"/","(":"(",")":")","[":"(","]":")","=":"=","+":"+","-":"-","−":"-","–":"-","^":"^"};
S.tokens=(raw,vars)=>{ const names=Object.keys(vars).flatMap(k=>[k,...[].concat(vars[k].type||[])].map(t=>[tidy(t),k])).sort((a,b)=>b[0].length-a[0].length), low=t=>t.toLowerCase(), L=[]; let s=tidy(raw);
  while(s){ const c=names.filter(n=>low(s).startsWith(low(n[0]))&&(!/[+-]$/.test(n[0])||/^([-+−–=)\]*×/÷]|$)/.test(s.slice(n[0].length)))), /* Na+ is a name only when an operator comes next, so Na+Cl is a sum */ top=c.length?c.filter(n=>n[0].length===c[0][0].length):[], hit=top.find(n=>s.startsWith(n[0]))||(new Set(top.map(n=>n[1])).size===1?top[0]:null), d=/^\d+(\.\d+)?|^\.\d+/.exec(s);
    if(hit){ L.push({v:hit[1]}); s=s.slice(hit[0].length); } else if(d){ L.push({n:+d[0],t:d[0]}); s=s.slice(d[0].length); } else if(OPS[s[0]]||/^[xX]/.test(s)){ L.push({o:OPS[s[0]]||"×"}); s=s.slice(1); } else return {L,rest:s,bad:(/^Δ?[A-Za-z]+\d*/.exec(s)||[s[0]])[0]}; } return {L}; };
/* symbols that touch are multiplied before a division, so MBVB/MAVA is one fraction. The picture of the equation shows how it was read */
const tree=L=>{ let i=0; const at=(...o)=>i<L.length&&o.includes(L[i].o), starts=()=>i<L.length&&(L[i].v||L[i].n!=null||L[i].o==="(");
  const unit=()=>{ const t=L[i]; if(!t) return null; if(t.v){ i++; return {k:"v",v:t.v}; } if(t.n!=null){ i++; return {k:"n",n:t.n,t:t.t}; } if(at("(")){ i++; const v=sum(); if(!v||!at(")")) return null; i++; return {...v,g:true}; } return null; };
  const pow=()=>{ const v=unit(); if(v&&at("^")){ i++; const t=L[i]; if(!t||t.n==null) return null; i++; return {k:"^",a:v,n:t.n}; } return v; };
  const touch=()=>{ let v=pow(); while(v&&starts()){ const w=pow(); v=w&&{k:"*",a:v,b:w}; } return v; };
  const term=()=>{ let v=touch(); while(v&&at("×","/")){ const o=L[i++].o, w=touch(); v=w&&(o==="/"?{k:"/",a:v,b:w}:{k:"*",a:v,b:w,x:1}); } return v; };
  const sum=()=>{ const neg=at("-"); if(neg) i++; let v=term(); if(neg&&v) v={k:"-",a:{k:"n",n:0,t:""},b:v}; while(v&&at("+","-")){ const o=L[i++].o, w=term(); v=w&&{k:o,a:v,b:w}; } return v; };
  const v=sum(); return i===L.length?v:null; };
S.parse=(raw,vars)=>{ const r=S.tokens(raw,vars), n=r.L.filter(t=>t.o==="=").length, e=r.L.findIndex(t=>t.o==="="); return {...r,eq:n,l:n===1?tree(r.L.slice(0,e)):null,r:n===1?tree(r.L.slice(e+1)):null,all:n?null:tree(r.L)}; };
const val=(t,V)=>t.k==="v"?V[t.v]:t.k==="n"?t.n:t.k==="^"?Math.pow(val(t.a,V),t.n):t.k==="root"?Math.pow(val(t.a,V),1/t.n):t.k==="*"?val(t.a,V)*val(t.b,V):t.k==="/"?val(t.a,V)/val(t.b,V):t.k==="+"?val(t.a,V)+val(t.b,V):val(t.a,V)-val(t.b,V);
const uses=(t,k)=>t.k==="v"?(t.v===k?1:0):t.k==="n"?0:uses(t.a,k)+(t.b?uses(t.b,k):0), leaves=(t,o=[])=>{ if(t.k==="v") o.push(t); else if(t.k!=="n"){ leaves(t.a,o); t.b&&leaves(t.b,o); } return o; };
/* the tree of the unknown, only for checking and for the calculator hint. Students are not asked to rearrange */
const solve=(l,r,key)=>{ let n=uses(l,key)?l:r, T=n===l?r:l; while(n.k!=="v"){ const inA=uses(n.a,key)>0; if(n.k==="*"){ T={k:"/",a:T,b:inA?n.b:n.a}; n=inA?n.a:n.b; } else if(n.k==="/"){ T=inA?{k:"*",a:T,b:n.b}:{k:"/",a:n.a,b:T}; n=inA?n.a:n.b; } else if(n.k==="+"){ T={k:"-",a:T,b:inA?n.b:n.a}; n=inA?n.a:n.b; } else if(n.k==="-"){ T=inA?{k:"+",a:T,b:n.b}:{k:"-",a:n.a,b:T}; n=inA?n.a:n.b; } else { T={k:"root",a:T,n:n.n}; n=n.a; } } return T; };
/* is l = r the same relation as the formula? Tested with made-up values. A wrong symbol or a missing one breaks it */
const PRB=[[3.7,2.3,1.9,5.3,4.1,6.7,8.9],[1.3,6.1,4.7,2.9,7.7,3.1,1.7],[7.1,1.1,3.3,9.7,2.2,4.9,5.9]];
const same=(F,l,r)=>PRB.every(p=>{ const V={}; F.keys.forEach((k,i)=>{ V[k]=p[i%7]+(i>6?i:0); }); V[F.find]=val(F.sol,V); const ok=W=>{ const a=val(l,W), b=val(r,W); return isFinite(a)&&isFinite(b)&&near(a,b,1e-8); }; return ok(V)&&F.keys.every(k=>!ok({...V,[k]:V[k]*1.37})); });
/* a tree as html. leaf(symbol) draws one symbol, or the box that takes its place. nums: numbers stand side by side in parentheses */
const draw=(t,leaf,o={})=>{ const D=(x,c)=>{ if(x.k==="v") return leaf(x); if(x.k==="n") return x.t===""?"":`<span class="su-n">${x.t??x.n}</span>`; if(x.k==="/") return frac(D(x.a),D(x.b)); if(x.k==="^") return `${o.nums||!/^[vn]$/.test(x.a.k)?par(D(x.a)):D(x.a)}<sup class="su-up">${x.n}</sup>`;
    if(x.k==="+"||x.k==="-"){ const w=y=>{ const h=D(y); return y.k==="v"&&o.nums&&o.neg&&!(o.bare&&o.bare(y))?par(h):(x.k==="-"&&y===x.b&&/^[+-]$/.test(y.k))?par(h):h; }; const h=w(x.a)+`<span class="su-g">${op(x.k==="-"?MINUS:"+")}${w(x.b)}</span>`; return c==="*"?par(h):h; }
    const w=y=>y.k==="*"&&!!y.x===!!x.x?D(y):y.k==="v"&&o.nums&&!x.x&&!(o.bare&&o.bare(y))?par(D(y)):D(y,"*"); return w(x.a)+(x.x?`<span class="su-g">${op("×")}${w(x.b)}</span>`:w(x.b)); };
  return D(t); };

/* ================= the answer ================= */
/* tops and bottoms of a tree that only multiplies and divides */
const parts=(t,up=true,o={t:[],b:[]})=>{ if(t.k==="*"){ parts(t.a,up,o); parts(t.b,up,o); } else if(t.k==="/"){ parts(t.a,up,o); parts(t.b,!up,o); } else o[up?"t":"b"].push(t); return o; };
/* how many digits the numbers of the question allow */
const sig=(t,Q)=>{ if(t.k==="v"){ const q=Q[t.v], d=digits(q.t); return q.exact?{sf:99,dp:99,v:q.v}:{sf:d.sf,dp:d.dp,v:q.v}; } if(t.k==="n") return {sf:99,dp:99,v:t.n}; const a=sig(t.a,Q); if(t.k==="^"||t.k==="root") return {...a,v:Math.pow(a.v,t.k==="^"?t.n:1/t.n),dp:99}; const b=sig(t.b,Q), v=t.k==="*"?a.v*b.v:t.k==="/"?a.v/b.v:t.k==="+"?a.v+b.v:a.v-b.v, m=v?Math.floor(Math.log10(Math.abs(v))+1e-9)+1:1;
  if(t.k==="+"||t.k==="-"){ const dp=Math.min(a.dp,b.dp); return {v,dp,sf:dp>90?99:Math.max(1,m+dp)}; } const sf=Math.min(a.sf,b.sf); return {v,sf,dp:sf>90?99:sf-m}; };
const cut=(x,n)=>n?+x.toPrecision(n):x, uniq=a=>[...new Map(a.filter(isFinite).map(v=>[v.toPrecision(10),v])).values()];
/* every value that a student can reach by rounding at the levels in L (AS.CALC.reach does the products) */
const reach=(t,V,L,Q)=>{ if(t.k==="v") return [V[t.v]]; if(t.k==="n") return [t.n]; if(t.k==="^"||t.k==="root") return uniq(reach(t.a,V,L,Q).flatMap(v=>L.map(n=>cut(Math.pow(v,t.k==="^"?t.n:1/t.n),n))));
  if(t.k==="+"||t.k==="-"){ const dp=Math.min(9,sig(t,Q).dp), lo=L.includes(1)?1:0, out=[]; reach(t.a,V,L,Q).slice(0,40).forEach(a=>reach(t.b,V,L,Q).slice(0,40).forEach(b=>{ const v=t.k==="+"?a+b:a-b; out.push(v); for(let d=Math.max(0,dp-lo);d<=dp+1;d++) out.push(+v.toFixed(d)); })); return uniq(out); }
  const p=parts(t), sets=[...p.t.map(x=>[1,x]),...p.b.map(x=>[0,x])].map(([u,x])=>[u,reach(x,V,L,Q).slice(0,8)]); let rows=[{t:[],b:[]}]; sets.forEach(([u,vs])=>{ rows=rows.flatMap(r=>vs.map(v=>u?{t:[...r.t,v],b:r.b}:{t:r.t,b:[...r.b,v]})).slice(0,64); });
  return uniq(rows.flatMap(r=>{ const one=x=>x.filter(v=>v!==1); const s={t:one(r.t),b:one(r.b)}; if(!s.t.length) s.t=[1]; return A.CALC.reach(s,L); })); };
/* "" = right, or {t:hint, soft:true} for a prompt that is not a mistake */
S.checkAnswer=(raw,c)=>{ const p=read(raw); if(p==null) return {t:/^\s*[-−+]?[\d.]/.test(raw)?"Type only the number. The unit is already there.":"Type a number.",soft:true}; const s=sig(c.tree,c.Q), N=Math.min(s.sf,7), T=parts(c.tree), prod=[...T.t,...T.b].length>1, w=val(c.tree,c.vals[0]);
  const eq=(v,lo)=>{ if(prod&&Math.abs(p-v)<=Math.abs(v)*.002) return lo<0||near(p,v,1e-6)||A.CALC.sfOf(raw.replace(/\s*(?:e|x|×|\*).*$/i,""))>=lo; if(near(p,v,1e-9)) return true; for(let n=Math.max(1,lo);n<=9;n++) if(near(p,cut(v,n),1e-7)) return true; return false; };
  const lev=(from,to)=>{ const L=[null]; for(let n=from;n<=to;n++) L.push(n); return L; };
  if(!c.vals.some(V=>reach(c.tree,V,[null,N,N+1],c.Q).some(v=>eq(v,N)))){
    if(p*w<0&&(near(-p,w,.01))) return {t:"The number is right, but check the sign."};
    if(Math.abs(p/w-1)<.12&&c.vals.some(V=>reach(c.tree,V,lev(1,N),c.Q).some(v=>eq(v,-1)))) return {t:A.CALC.roundTip(N),mild:true}; /* a prompt, and the box doesn’t turn red */
    const nm=x=>x.k==="v"?numH(c.Q[x.v].t):numH(x.t??x.n), all=[...T.t.map(x=>[x,1]),...T.b.map(x=>[x,-1])].filter(([x])=>/^[vn]$/.test(x.k)&&val(x,c.vals[0])!==1);
    if(all.length>1){ for(const [x,u] of all){ const v=val(x,c.vals[0]); if(near(p,u>0?w/v/v:w*v*v,.004)) return {t:`It looks like you ${u>0?"divided":"multiplied"} by ${nm(x)}. ${c.chain?`Look at where ${nm(x)} is in the setup.`:"Check that step of your work."}`}; } for(const [x,u] of all){ const v=val(x,c.vals[0]); if(near(p,u>0?w/v:w*v,.004)) return {t:`It looks like you left out ${nm(x)}.`}; } }
    if(p&&w){ const l=Math.log10(Math.abs(p/w)), k=Math.round(l); if(k&&(Math.abs(l-k)<.002||[2,3,4].some(n=>near(p/Math.pow(10,k),cut(w,n),1e-6)))) return {t:"Your answer is off by a power of 10. Check the decimal point."}; }
    const k=w?Math.abs(p/w):1; return {t:(k>3?"Your answer is too large. ":k<1/3&&p?"Your answer is too small. ":"")+c.hint}; }
  if(c.sf){ const [lo,hi]=A.CALC.sfRange(raw), k=`${c.sf} significant figure${c.sf>1?"s":""}`; if(lo>c.sf) return {t:`Your number is right. Now round it to ${k}.`,soft:true}; if(hi<c.sf) return {t:`Your number is right, but it needs ${k}.`,soft:true}; if(!near(cut(p,c.sf),p,1e-9)) return {t:`Round your answer to ${k}.`,soft:true}; }
  return ""; };
/* what to press on a calculator */
const keys=(t,V)=>{ const p=parts(t), g=x=>x.k==="v"?numH(V[x.v].t):x.k==="n"?numH(x.t??x.n):x.k==="^"?`${g(x.a)}<sup>${x.n}</sup>`:`(${x.k==="+"||x.k==="-"?`${/^[+-]$/.test(x.a.k)?g(x.a).slice(1,-1):g(x.a)} ${x.k==="-"?MINUS:"+"} ${/^−/.test(g(x.b))?`(${g(x.b)})`:g(x.b)}`:keys(x,V)})`, f=x=>x.filter(y=>g(y)!=="1").map(g); if(p.t.length+p.b.length===1) return g(p.t[0]).replace(/^\((.*)\)$/,"$1"); const a=f(p.t), b=f(p.b); return (a.length?a.join(op("×")):"1")+b.map(x=>op("÷")+x).join(""); };

/* ================= units ================= */
const NAME={gram:"g",grams:"g",kilogram:"kg",kilograms:"kg",milligram:"mg",milligrams:"mg",mole:"mol",moles:"mol",mols:"mol",liter:"L",liters:"L",l:"L",ml:"mL",milliliter:"mL",milliliters:"mL",joule:"J",joules:"J",j:"J",kj:"kJ",kilojoule:"kJ",kilojoules:"kJ",meter:"m",meters:"m",kilometer:"km",kilometers:"km",centimeter:"cm",centimeters:"cm",millimeter:"mm",millimeters:"mm",second:"s",seconds:"s",sec:"s",minute:"min",minutes:"min",mins:"min",hour:"h",hours:"h",hr:"h",hrs:"h",atom:"atoms",molecule:"molecules",ion:"ions"};
const MET=[{kg:1000,g:1,mg:.001},{km:1000,m:1,cm:.01,mm:.001},{L:1,mL:.001},{kJ:1000,J:1},{h:3600,min:60,s:1}], id=q=>(q.u||"")+"|"+(q.s||"").toLowerCase();
/* "5.4 g Al" to a quantity */
const typed=(raw,known)=>{ const m=/^\s*([-+−]?\s*[\d.,]+(?:\s*(?:[eE]|[x×*]\s*10\s*\^?)\s*[-+−]?\d+|\s*[x×*]\s*10[⁰¹²³⁴-⁹⁻]+)?)\s*(.*?)\s*$/.exec(raw); if(!m) return null; const v=read(m[1]); if(v==null) return null; let r=flat(m[2]).replace(/\bof\b/gi," ").replace(/[()]/g," ").trim(); const U=[...new Set([...known.map(q=>q.u),...Object.keys(NAME),...Object.values(NAME)])].filter(Boolean).sort((a,b)=>b.length-a.length), sp=known.map(q=>q.s).filter(Boolean);
  const nx=c=>c===undefined||!/[a-z]/i.test(c), hit=U.find(u=>r.startsWith(u)&&nx(r[u.length]))||U.find(u=>r.toLowerCase().startsWith(u.toLowerCase())&&nx(r[u.length]))||U.find(u=>r.startsWith(u)&&sp.some(s=>flat(s).toLowerCase()===r.slice(u.length).trim().toLowerCase())), u=hit?(NAME[hit]&&!known.some(q=>q.u===hit)?NAME[hit]:hit):"", rest=hit?r.slice(hit.length).trim():r, s=sp.find(x=>flat(x).toLowerCase()===rest.toLowerCase());
  return {t:m[1].trim(),v,u,s:rest?(s||rest):"",odd:!hit,odds:!!rest&&!s}; };
/* cancels one top with one bottom. Returns what is left and marks what cancels */
const cancel=(tops,bots)=>{ const X=new Set(), left={t:[],b:[]}; tops.forEach((q,i)=>{ const j=bots.findIndex((r,n)=>!X.has("b"+n)&&id(r)===id(q)); if(j<0) left.t.push(q); else { X.add("t"+i); X.add("b"+j); } }); bots.forEach((q,i)=>{ if(!X.has("b"+i)) left.b.push(q); }); return {X,left}; };
const plain=h=>{ const d=el("",h); return d.textContent.replace(/\s+/g," ").trim(); };

/* ================= one calculation ================= */
let serial=0;
S.mount=(host,o)=>{ const help=o.help||"numbers", chain=!o.formula, box=el("su"+(o.colors?" col":"")), ID="su"+(++serial); let miss=0, finished=false; box.dataset.nofmt=""; host.append(box); /* data-nofmt: the site’s own math boxes stay out, because this tool writes its numbers itself */
  const F=chain?chainOf(o):formulaOf(o), $=k=>box.querySelector(`[data-u="${k}"]`), C={col:!!o.colors};
  box.innerHTML=`${o.title?`<h4 class="su-t">${o.title}</h4>`:""}${o.say?`<p class="su-p">${keep(o.say)}</p>`:""}${chain?"":legend()}<p class="su-do" data-u="do"></p><div class="su-w" data-u="w"></div><div data-u="tray"></div><div class="su-b"><button type="button" class="btn sm" data-u="go">Check</button><p class="su-m" data-u="m" aria-live="polite"></p></div><div data-u="show"></div>`;
  const say=(c,t)=>{ const m=$("m"); m.className="su-m "+c; m.innerHTML=t; }, dir=t=>{ $("do").innerHTML=t; };
  /* the formula, with what every symbol stands for */
  function legend(){ const w=help==="write", row=k=>{ const q=F.vars[k], word=/^[a-z ]{4,}$/i.test(q.h), u=q.u?` (${unitH(q.u)})`:"", h=word?`<b class="su-v">${q.h}</b>${u?`<span>${u.trim()}</span>`:""}`:`<b class="su-v">${q.h}</b><span>${q.n}${u}</span>`; /* a word doesn’t need its name again */ return w?`<button type="button" class="su-k" data-ins="${esc(k)}" aria-label="Type the symbol for ${esc(plain(q.n))}">${h}</button>`:`<span class="su-k">${h}</span>`; };
    return `<div class="su-top">${w?"":`<div class="su-f">${F.html()}</div>`}<div class="su-l">${F.all.map(row).join("")}</div></div>`; }
  /* a box to type in. key = its symbol, shown inside until something is typed */
  const inp=(k,o2={})=>`<span class="su-i${o2.wide?" wide":/^[a-z ]{9,}$/i.test(o2.ph||"")?" word":""}"><input data-b="${k}" type="text" ${o2.wide?'inputmode="text"':'inputmode="decimal"'} autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-nofmt data-nomath aria-label="${esc(o2.a||"Answer")}">${o2.ph?`<span class="su-ph${/^[a-z ]{7,}$/i.test(o2.ph)?" sm":""}" aria-hidden="true">${o2.ph}</span>`:""}</span>`;
  const I=k=>box.querySelector(`input[data-b="${k}"]`), inputs=()=>[...box.querySelectorAll("input[data-b]")], mark=(e,ok)=>{ e.parentNode.classList.toggle("no",ok===false); e.parentNode.classList.toggle("ok",ok===true); };
  box.addEventListener("input",e=>{ if(!e.target.matches("input")) return; e.target.parentNode.classList.toggle("has",!!e.target.value); fit(e.target); mark(e.target,null); if($("m").className!=="su-m") say("",""); });
  /* a power of ten is shown as one when the student leaves the box */
  const over=(e,h)=>{ const w=e.parentNode; let v=w.querySelector(".su-ov"); if(!v){ v=el("su-ov","","span"); v.setAttribute("aria-hidden","true"); w.append(v); } v.innerHTML=h||""; w.classList.toggle("nice",!!h&&document.activeElement!==e); };
  box.addEventListener("focusin",e=>{ if(e.target.matches(".su-i input")) e.target.parentNode.classList.remove("nice"); });
  box.addEventListener("focusout",e=>{ const t=e.target; if(t.matches(".su-i:not(.wide) input")) setTimeout(()=>over(t,/\d\s*[eE×x*^]/.test(t.value)&&read(t.value)!=null?`<span class="su-n">${numH(t.value)}</span>`:""),0); });
  /* a box for a number with its unit grows with what is typed */
  const fit=e=>{ if(e.parentNode.classList.contains("wide")) e.parentNode.style.width=e.value.length>13?Math.min(230,142+(e.value.length-13)*9)+"px":""; };
  const fail=(t,show,soft)=>{ if(!soft) miss++; say("ask",t); if(miss>=TRIES&&show&&!soft){ const d=$("show"); d.className="su-sh"; d.innerHTML=show(miss); } };
  const clear=()=>{ miss=0; const d=$("show"); d.className=""; d.innerHTML=""; };
  let act=null; $("go").addEventListener("click",()=>act&&act()); box.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target.matches("input")){ e.preventDefault(); act&&act(); } });
  const focus=e=>{ if(e&&box.contains(document.activeElement)&&window.matchMedia("(pointer:fine)").matches) e.focus({preventScroll:true}); };

  /* ---- the answer opens when the setup is right, and the setup stays ---- */
  function answer(line,vals,txt){ clear(); $("tray").innerHTML=""; $("tray").className=""; const W=$("w"), alone=chain||F.leftAlone, q=chain?F.want:F.vars[F.find]; W.innerHTML=`<div class="su-line">${line}${alone?"":`</div><div class="su-line"><span class="su-lone">${q.h}</span>`}<span class="su-an">${op("=")}${inp("z",{a:"Answer"+(q.n?", "+plain(q.n):"")})}${unitOf()}</span></div>`; box.classList.add("set");
    const sf=o.ans&&o.ans.sf; const okT=o.ok||(chain?"The setup is right. The units that cancel are crossed out.":"The setup is right."); say("",""); dir(`<b class="su-yes">${okT}</b> `+((o.ans&&o.ans.say)||(alone?"Now calculate the answer.":`Now solve for ${q.h}.`))+(sf?` Round to <b>${sf} significant figure${sf>1?"s":""}</b>.`:""));
    const c={tree:F.sol,Q:F.vars,vals:[...(vals?[vals]:[]),F.val],chain,sf,hint:(o.ans&&o.ans.hint)||F.hint}; act=()=>{ const e=I("z"), raw=e.value.trim(); if(!raw) return say("ask","Type your answer first."); const h=S.checkAnswer(raw,c); mark(e,h?(h.soft||h.mild?null:false):true); if(h) return fail(h.t,n=>`<span>On a calculator:</span> <span class="su-line sm">${keys(F.sol,txt||F.vars)}${n>=TRIES+2?` = ${numH(shortest(val(F.sol,vals||F.val)))}`:""}</span>`,h.soft);
      const a=W.querySelector(".su-an"); a.innerHTML=op("=")+`<b class="su-r">${numH(raw)}${unitOf()}</b>`; clear(); finished=true; act=null; box.classList.add("ok"); $("go").remove(); $("do").remove(); if(o.good) say("good",o.good); else say("good","Correct."); W.setAttribute("role","group"); o.done&&o.done(read(raw),{text:raw,setup:W.innerHTML}); }; focus(I("z")); }
  const shortest=v=>{ const n=Math.min(6,Math.max(sig(F.sol,F.vars).sf+(o.ans&&o.ans.sf?0:0),1)); const x=+v.toPrecision(n); return Math.abs(x)>=1e6||Math.abs(x)<1e-4&&x?x.toExponential(Math.max(0,n-1)).replace("+",""):n>12?String(+v.toPrecision(8)):String(Math.abs(x)>=Math.pow(10,n-1)?x:v.toPrecision(n)); };
  const unitOf=()=>{ const w=chain?F.want:F.vars[F.find]; return w.per?`<span class="su-u">${unitH(w.u)}${w.s?`<span class="su-s">${chem(w.s)}</span>`:""}/${unitH(w.per.u)}${w.per.s?`<span class="su-s">${chem(w.per.s)}</span>`:""}</span>`:un(w,C); };

  /* ================= with a formula ================= */
  const bare=x=>x.v===F.find, brief=t=>t.k==="v"&&plain(F.vars[t.v].h).length<7, eqLine=(l,r,leaf)=>{ const d={nums:true,neg:F.keys.some(k=>F.vars[k].v<0),bare}; return eqH(draw(l,leaf,d),draw(r,leaf,d),brief(l)); };
  const own=(l,r,T)=>eqLine(l,r,x=>bare(x)?`<span class="su-v">${F.vars[x.v].h}</span>`:qty(F.vars[x.v],{t:T?T[x.i??x.v]:undefined}));
  /* students type numbers into the formula l = r (the given one, or the one that they wrote) */
  function numbers(l,r){ F.leftAlone=l.k==="v"&&bare(l); let n=0; const L=[...leaves(l),...leaves(r)].filter(x=>!bare(x)); L.forEach(x=>{ x.i="b"+n++; }); $("w").innerHTML=`<div class="su-line">${eqLine(l,r,x=>bare(x)?`<span class="su-v">${F.vars[x.v].h}</span>`:`<span class="su-q">${inp(x.i,{a:F.vars[x.v].n,ph:F.vars[x.v].h})}${un(F.vars[x.v])}</span>`)}</div>`;
    dir(help==="write"?'<b class="su-yes">Your equation is right.</b> Now put the numbers into it.':"Type each number into its box."); act=()=>{ const P={}, T={}; let empty=false; L.forEach(x=>{ T[x.i]=I(x.i).value.trim(); P[x.i]=read(T[x.i]); if(!T[x.i]) empty=true; }); const bad=L.filter(x=>T[x.i]&&!fits(F.vars[x.v],P[x.i]));
      if(bad.length&&!empty){ /* the same kind of value in another order can be just as right */ const M={}; const all=L.every(x=>{ const k=F.keys.find(k=>F.vars[k].u===F.vars[x.v].u&&fits(F.vars[k],P[x.i])); M[x.i]=k; return k; }); if(all&&same(F,swap(l,M),swap(r,M))) return right(l,r,L,P,T,M); }
      L.forEach(x=>mark(I(x.i),T[x.i]?fits(F.vars[x.v],P[x.i]):null)); if(bad.length) return fail(wrongNumber(F.vars[bad[0].v],P[bad[0].i],bad[0].v),()=>`<span>The setup is:</span> <span class="su-line sm">${own(l,r)}</span>`); if(empty) return say("ask","Fill in every box."); right(l,r,L,P,T); }; focus(I("b0")); }
  const right=(l,r,L,P,T,M)=>{ const V={...F.val}, Tx=Object.fromEntries(F.keys.map(k=>[k,F.vars[k]])); L.forEach(x=>{ const k=M?M[x.i]:x.v; V[k]=P[x.i]; Tx[k]={...F.vars[k],t:T[x.i]}; }); answer(own(l,r,T),V,Tx); };
  const swap=(t,M)=>t.k==="v"?(bare(t)?t:{k:"v",v:M[t.i]}):t.k==="n"?t:{...t,a:swap(t.a,M),b:t.b&&swap(t.b,M)};
  function wrongNumber(q,p,key){ if(p==null) return `Type only the number for the ${q.n}. The unit is already there.`; if(near(-p,q.v)) return `Check the sign of the ${q.n}.`; const w=[...F.keys.map(k=>[k,F.vars[k]]),...F.extra.map(e=>["",e])].find(([k,x])=>k!==key&&fits(x,p)); if(w) return w[1].miss&&!w[0]?w[1].miss:`${numH(w[1].t)} ${unitH(w[1].u||"")} is the ${w[1].n}. This box needs the ${q.n}.`; if(q.miss) return q.miss; const l=Math.log10(Math.abs(p/q.v)); return p&&Math.abs(l)>.5&&near(l,Math.round(l),1e-6)?`Check the decimal point in the ${q.n}.`:`Look for the ${q.n} again.`; }
  function fCards(){ const L=[...leaves(F.l),...leaves(F.r)].filter(x=>!bare(x)); L.forEach((x,i)=>{ x.i="b"+i; }); const K={}; L.forEach((x,i)=>{ K["v"+i]={q:F.vars[x.v],k:x.v}; }); /* a value that is used twice has two cards */ F.extra.forEach((e,i)=>{ K["e"+i]={q:e}; });
    dir(`Drag the cards into the boxes.${F.extra.length?" You won’t need every card.":""}`); cards(eqLine(F.l,F.r,x=>bare(x)?`<span class="su-v">${F.vars[x.v].h}</span>`:zone(x.i)),K,Z=>{ const M={}; for(const x of L){ const c=K[Z[x.i]]; if(!c.k) return c.q.miss||`You don’t need the ${c.q.n}.`; M[x.i]=qtyKey(c.q)===qtyKey(F.vars[x.v])?x.v:c.k; }
      if(!same(F,swap(F.l,M),swap(F.r,M))){ const x=L.find(y=>M[y.i]!==y.v), c=F.vars[M[x.i]]; return `The ${c.n} is not in the right place. Find ${c.h} in the equation.`; } return ""; },()=>own(F.l,F.r),Z=>answer(eqLine(F.l,F.r,x=>bare(x)?`<span class="su-v">${F.vars[x.v].h}</span>`:qty(K[Z[x.i]].q)))); }
  const qtyKey=q=>q.v+"|"+(q.u||"")+"|"+(q.s||"");
  /* students type the equation. It is drawn as they type */
  function write(){ dir("Write the equation that uses all of these symbols. You can type it or click the symbols."); $("w").innerHTML=`<div class="su-ty"><input type="text" data-b="eq" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-nofmt data-nomath aria-label="Your equation"><span class="su-ks">${[["=","="],["×","×"],["÷","/"],...(/[+]/.test(F.ops)?[["+","+"]]:[]),...(/-/.test(F.ops)?[[MINUS,"-"]]:[]),["(","("],[")",")"]].map(([t,v])=>`<button type="button" data-ins="${v}">${t}</button>`).join("")}</span></div><div class="su-line su-see" data-u="see" aria-live="polite"></div>`;
    const e=I("eq"), see=$("see"), leaf=x=>`<span class="su-v">${F.vars[x.v].h}</span>`, rough=L=>L.map(t=>t.v?leaf(t):t.o?op({"/":"÷","-":MINUS}[t.o]||t.o):`<span class="su-n">${t.t}</span>`).join("");
    const paint=()=>{ const p=S.parse(e.value,F.vars); see.innerHTML=p.bad?rough(p.L)+`<span class="su-bad">${esc(p.bad)}</span>`:p.l&&p.r?eqH(draw(p.l,leaf),draw(p.r,leaf),brief(p.l)):p.all?draw(p.all,leaf):rough(p.L); }; e.addEventListener("input",paint);
    const ins=ev=>{ const b=ev.target.closest("[data-ins]"); if(!b||!e.isConnected) return; const i=e.selectionStart??e.value.length, j=e.selectionEnd??i, t=b.dataset.ins; e.value=e.value.slice(0,i)+t+e.value.slice(j); e.setSelectionRange(i+t.length,i+t.length); e.dispatchEvent(new Event("input",{bubbles:true})); if(window.matchMedia("(pointer:fine)").matches) e.focus({preventScroll:true}); }; box.addEventListener("click",ins);
    act=()=>{ const p=S.parse(e.value,F.vars), no=(t,soft)=>fail(t,()=>`<span>The equation can be:</span> <span class="su-line sm">${F.html()}</span>`,soft), has=k=>p.L.some(t=>t.v===k); if(!e.value.trim()) return say("ask","Type your equation first."); const w=p.bad&&(o.wrong||[]).find(x=>x[0].test(p.rest)); if(w) return no(w[1]); if(p.bad) return no(`“${esc(p.bad)}” is not one of the symbols in the list.`); if(p.eq!==1) return no(p.eq?"Use only one equal sign.":"An equation needs an equal sign."); if(!p.l||!p.r) return no("Check your signs and parentheses. Something is missing.");
      const m=[F.find,...F.keys].find(k=>!has(k)); if(m) return no(`Your equation does not have the ${F.vars[m].n}, ${F.vars[m].h}.`); if(!same(F,p.l,p.r)) return no(o.pair||"All of the symbols are there, but the equation is not true. Check what you multiply and what you divide."); box.removeEventListener("click",ins); box.querySelectorAll(".su-l [data-ins]").forEach(b=>{ b.outerHTML=`<span class="su-k">${b.innerHTML}</span>`; }); clear(); const wrote=eqH(draw(p.l,leaf),draw(p.r,leaf),brief(p.l)); const t=box.querySelector(".su-top"); t.insertAdjacentHTML("afterbegin",`<div class="su-f">${wrote}</div>`); say("",""); numbers(p.l,p.r); }; }

  /* ================= dimensional analysis ================= */
  const factorH=(a,b)=>op("×")+par(frac(a,b)), group=h=>`<span class="su-g">${h}</span>`;
  /* the whole line, in quantities. st = [top] or [top,bottom], fs = [[top,bottom],...] */
  const chainLine=(st,fs)=>{ const {X}=cancel([st[0],...fs.map(f=>f[0])],[...(st[1]?[st[1]]:[]),...fs.map(f=>f[1])]), nb=st[1]?1:0, d=(q,s,i)=>qty(q,{x:X.has(s+i),...C}); return group(st[1]?frac(d(st[0],"t",0),d(st[1],"b",0)):d(st[0],"t",0))+fs.map((f,i)=>group(factorH(d(f[0],"t",i+1),d(f[1],"b",i+nb)))).join(""); };
  const model=()=>chainLine(F.start,F.factors), showSetup=()=>`<span>The setup can be:</span> <span class="su-line sm">${model()}</span>`;
  function cNumbers(){ const b=(k,q)=>`<span class="su-q">${inp(k,{a:`Number of ${plain(un(q))}`})}${un(q,C)}</span>`; $("w").innerHTML=`<div class="su-line">${group(F.start[1]?frac(b("s0",F.start[0]),b("s1",F.start[1])):b("s0",F.start[0]))}${F.factors.map((f,i)=>group(factorH(b("t"+i,f[0]),b("b"+i,f[1])))).join("")}${ask()}</div>`; dir(`Type a number into every box so that only <b>${wantW()}</b> is left.`);
    act=()=>{ const v=k=>read(I(k).value), es=inputs(), empty=es.some(e=>!e.value.trim()); let hint=""; const set=(k,ok)=>{ if(I(k).value.trim()) mark(I(k),ok); }; F.start.forEach((q,i)=>{ const k="s"+i, ok=fits(q,v(k)); set(k,ok); if(!ok&&I(k).value.trim()&&!hint) hint=q.miss||(near(-(v(k)??0),q.v)?"Check the sign of the number that you start with.":`Start with the ${q.n||"amount that you know"}.`); });
      F.factors.forEach((f,i)=>{ const a=v("t"+i), c=v("b"+i), full=I("t"+i).value.trim()&&I("b"+i).value.trim(); if(!full) return; const ok=a!=null&&c&&truth(f,a/c); set("t"+i,!!ok); set("b"+i,!!ok); if(!ok&&!hint) hint=factHint(f,a,c); }); if(hint) return fail(hint,showSetup); if(empty) return say("ask","Fill in every box.");
      const g=(q,k)=>({...q,t:I(k).value.trim(),v:v(k)}); finish(F.start.map((q,i)=>g(q,"s"+i)),F.factors.map((f,i)=>[g(f[0],"t"+i),g(f[1],"b"+i)])); }; focus(I("s0")); }
  const alts=q=>[q.v,...q.or.map(Number)], truth=(f,r)=>alts(f[0]).some(a=>alts(f[1]).some(b=>near(r,a/b,1e-6)));
  const factHint=(f,a,c)=>{ if(a==null||c==null) return "Type only a number in each box."; if(f[0].miss||f[1].miss) return f[0].miss||f[1].miss; const s=(n,q)=>`${numH(n)} ${plain(un(q)).replace(/^(\S+?)(\d*)$/,"$1$2")}`; if(c&&truth(f,c/a)) return `${numH(a)} ${uw(f[0])} is not equal to ${numH(c)} ${uw(f[1])}. Check which number goes with which unit.`; return `Check this conversion factor. How many ${uw(near(f[0].v,1)?f[1]:f[0])} are in ${near(f[0].v,1)?"1 "+uw(f[0]):numH(f[1].t)+" "+uw(f[1])}?`; };
  /* a unit in a sentence */
  const uw=q=>`${unitH(q.u||"")}${q.s?" "+chem(q.s):""}`;
  /* the setup is right. The student's own numbers go into the answer */
  function finish(st,fs){ const V={}, T={}; const tops=[st[0],...fs.map(f=>f[0])], bots=[...(st[1]?[st[1]]:[]),...fs.map(f=>f[1])]; F.sol=F.build(tops,bots,F.vars,V); Object.assign(F.val,V); answer(chainLine(st,fs),V,F.vars); }
  function cCards(){ const K={}, add=(k,q,x)=>{ K[k]={q,x}; }; F.start.forEach((q,i)=>add("s"+i,q)); F.factors.forEach((f,i)=>{ add("t"+i,f[0]); add("b"+i,f[1]); }); F.extra.forEach((q,i)=>add("e"+i,q,1)); dir(`Drag the cards into the boxes so that only <b>${wantW()}</b> is left.${F.extra.length?" You won’t need every card.":""}`);
    cards(group(F.start[1]?frac(zone("s0"),zone("s1")):zone("s0"))+F.factors.map((f,i)=>group(factorH(zone("t"+i),zone("b"+i)))).join("")+ask(),K,Z=>{ const top=["s0",...F.factors.map((f,i)=>"t"+i)].map(k=>K[Z[k]]), bot=[...(F.start[1]?["s1"]:[]),...F.factors.map((f,i)=>"b"+i)].map(k=>K[Z[k]]), x=[...top,...bot].find(c=>c.x); if(x) return x.q.miss||`You don’t need ${numH(x.q.t)} ${uw(x.q)} here.`;
      const key=a=>a.map(qtyKey).sort().join(";"), T0=[F.start[0],...F.factors.map(f=>f[0])], B0=[...(F.start[1]?[F.start[1]]:[]),...F.factors.map(f=>f[1])]; if(key(top.map(c=>c.q))===key(T0)&&key(bot.map(c=>c.q))===key(B0)) return ""; if(bot.some(c=>qtyKey(c.q)===qtyKey(F.start[0]))) return `Start with ${numH(F.start[0].t)} ${uw(F.start[0])} on top.`; return unitHint(top.map(c=>c.q),bot.map(c=>c.q)); },model,Z=>{ const q=k=>K[Z[k]].q; finish(F.start.map((x,i)=>q("s"+i)),F.factors.map((f,i)=>[q("t"+i),q("b"+i)])); }); }
  const ask=()=>`<span class="su-an">${op("=")}<span class="su-n su-qm">?</span>${unitOf()}</span>`, wantW=()=>uw(F.want)+(F.want.per?`/${uw(F.want.per)}`:"");
  function unitHint(t,b){ const {left}=cancel(t,b), W=F.want, P=W.per, lt=left.t.filter(q=>id(q)!==id(W)), lb=left.b.filter(q=>!P||id(q)!==id(P)), twice=(a,where,other)=>{ const q=a.find((x,i)=>a.findIndex(y=>id(y)===id(x))!==i); return q?`${uw(q)} is on the ${where} twice, so it does not cancel. Put one of them on the ${other}.`:""; };
    return twice(lt,"top","bottom")||(left.b.some(q=>id(q)===id(W))?`The answer is in ${wantW()}, so ${uw(W)} must be on the top.`:"")||(P&&left.t.some(q=>id(q)===id(P))?`The answer is in ${wantW()}, so ${uw(P)} must be on the bottom.`:"")||twice(lb,"bottom","top")||(lt[0]?`${uw(lt[0])} does not cancel. It must also be on the bottom.`:lb[0]?`${uw(lb[0])} does not cancel. It must also be on the top.`:left.t.length!==1?`The answer is in ${wantW()}. ${uw(W)} must be on the top once.`:"Check each conversion factor. Its top and bottom must be equal amounts."); }
  /* from scratch: the student types the amount, adds conversion factors and types both parts of each one */
  function cWrite(){ const known=[...F.start,...F.factors.flat(),...F.facts.flat(),...F.extra,F.want,...(F.want.per?[F.want.per]:[])], subst=new Set(known.map(q=>q.s).filter(Boolean)); let fs=[], n=0;
    dir(`Set up the calculation so that only <b>${wantW()}</b> is left. Type a number and its unit${subst.size?" and substance":""} in every box.`); const st=el("su-g"), W=$("w"); W.innerHTML='<div class="su-line" data-u="ln"></div>'; const ln=$("ln"), bx=(k,a)=>inp(k,{wide:true,a}); st.innerHTML=F.start[1]?frac(bx("s0","Starting amount, top"),bx("s1","Starting amount, bottom")):bx("s0","Starting amount"); const plus=el("su-add","+ Conversion factor","button"); plus.type="button"; const end=el("su-an",op("=")+'<span class="su-n su-qm">?</span>'+unitOf(),"span"); ln.append(st,plus,end);
    const add=()=>{ if(fs.length>5) return; const i=n++, g=el("su-g su-fc",op("×")+par(frac(bx("t"+i,"Conversion factor, top"),bx("b"+i,"Conversion factor, bottom")))+'<button type="button" class="su-rm" aria-label="Remove this conversion factor"><svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M2.5 4.2h11M6 4V2.6h4V4M4 4.4l.7 9h6.6l.7-9M6.7 6.8l.2 4.2M9.3 6.8l-.2 4.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>','span'); fs.push([i,g]); g.querySelector(".su-rm").addEventListener("click",()=>{ fs=fs.filter(f=>f[1]!==g); g.remove(); plus.hidden=false; say("",""); }); ln.insertBefore(g,plus); plus.hidden=fs.length>5; say("",""); return g; };
    plus.addEventListener("click",()=>{ const g=add(); if(g) g.querySelector("input").focus({preventScroll:true}); });
    /* what was typed is shown with its subscripts when the student leaves the box */
    const pretty=e=>{ const q=typed(e.value,known); fit(e); over(e,q&&!q.odd?qty(q,C):""); }; ln.addEventListener("focusout",e=>{ if(e.target.matches("input")) setTimeout(()=>pretty(e.target),0); }); 
    act=()=>{ const es=inputs(); es.forEach(e=>{ mark(e,null); if(e.value.trim()) pretty(e); }); if(!I("s0").value.trim()) return say("ask","Type the amount that you start with."); if(!fs.length) return say("ask","Add a conversion factor."); const mt=es.find(e=>!e.value.trim()); if(mt) return say("ask","Fill in every box, or remove a conversion factor that you don’t need.");
      const R={}, no=(e,t,soft)=>{ [].concat(e).forEach(x=>x&&mark(x,soft?null:false)); fail(t,showSetup,soft); }; for(const e of es){ const q=typed(e.value,known); if(!q) return no(e,"Start each box with a number, such as 2.0 cm.",1); if(q.odd) return no(e,q.s?`“${esc(q.s)}” is not a unit that this problem uses.`:`Write a unit after ${numH(q.t)}.`,!q.s); if(q.odds) return no(e,`“${esc(q.s)}” is not in this problem. Check the substance.`); const pos=[...new Set(known.filter(k=>k.u===q.u&&k.s).map(k=>k.s))]; if(!q.s&&pos.length&&!known.some(k=>k.u===q.u&&!k.s)){ if(pos.length>1) return no(e,`Write the substance too: ${pos.slice(0,2).map(s=>`${unitH(q.u)} ${chem(s)}`).join(" or ")}.`,1); q.s=pos[0]; } R[e.dataset.b]=q; }
      const st1=F.start.map((q,i)=>R["s"+i]); for(let i=0;i<F.start.length;i++){ const q=F.start[i], g=st1[i]; if(id(q)!==id(g)||!fits(q,g.v)) return no(I("s"+i),q.miss||(id(q)===id(g)?`Check the number that you start with, in ${uw(q)}.`:`Start with the ${q.n||"amount that you know"}, in ${uw(q)}.`)); }
      const fx=fs.map(([i])=>[R["t"+i],R["b"+i],i]); for(const [a,b,i] of fx){ const e=[I("t"+i),I("b"+i)], f=[...F.factors,...F.facts].map(f=>id(f[0])===id(a)&&id(f[1])===id(b)?f:id(f[1])===id(a)&&id(f[0])===id(b)?[f[1],f[0]]:null).find(Boolean), m=!f&&a.s.toLowerCase()===b.s.toLowerCase()&&a.u!==b.u&&MET.find(t=>t[a.u]&&t[b.u]); if(id(a)===id(b)) return no(e,`The top and bottom are both in ${uw(a)}. A conversion factor changes one unit into another.`); if(f?truth(f,a.v/b.v):m?near(a.v*m[a.u],b.v*m[b.u],1e-6):false) continue; const w=!f&&!m&&F.extra.find(x=>[a,b].some(q=>id(q)===id(x)&&fits(x,q.v))); if(w&&w.miss) return no(e,w.miss); if(!f&&!m) return no(e,`You can’t go from ${uw(b)} to ${uw(a)} in one step here. Look for a unit between them.`); const mi=f&&!truth(f,b.v/a.v)&&(f[0].miss||f[1].miss); if(mi) return no(e,mi); return no(e,`${numH(a.t)} ${uw(a)} is not equal to ${numH(b.t)} ${uw(b)}. Check the numbers.`); }
      const t=[st1[0],...fx.map(f=>f[0])], b=[...(st1[1]?[st1[1]]:[]),...fx.map(f=>f[1])], {left}=cancel(t,b), W2=F.want, P=W2.per, good=left.t.length===1&&id(left.t[0])===id(W2)&&(P?left.b.length===1&&id(left.b[0])===id(P):!left.b.length); if(!good) return no(null,unitHint(t,b)); const known2=q=>known.find(k=>id(k)===id(q)&&near(k.v,q.v)); finish(st1.map((q,i)=>({...F.start[i],t:q.t,v:q.v})),fx.map(f=>f.slice(0,2).map(q=>({...norm({t:q.t,u:q.u,s:q.s},1),...(known2(q)?{exact:known2(q).exact}:{})})))); }; }

  /* ================= cards =================
     drag with a mouse or a finger, or click a card and then a box, or use Tab and Enter. The boxes are never highlighted for the student */
  const zone=k=>`<span class="su-z" data-z="${k}"></span>`;
  function cards(line,K,check,show,done){ const Z={}; let pick=null, g=null; const W=$("w"), tray=$("tray"), order=mix(Object.keys(K),o.title||F.seed); tray.className="su-tray"; tray.dataset.z="_"; tray.setAttribute("aria-label","Cards"); W.innerHTML=`<div class="su-line">${line}</div>`; W.querySelectorAll("[data-z]").forEach(z=>{ Z[z.dataset.z]=null; z.tabIndex=0; z.setAttribute("role","button"); });
    const card=k=>`<button type="button" class="su-c${pick===k?" sel":""}" data-cd="${k}" aria-pressed="${pick===k}">${qty(K[k].q,C)}</button>`;
    const paint=f=>{ W.querySelectorAll("[data-z]").forEach((z,i)=>{ const k=Z[z.dataset.z]; z.innerHTML=k?card(k):""; z.classList.toggle("full",!!k); z.setAttribute("aria-label",`Box ${i+1}${k?": "+plain(qty(K[k].q)):", empty"}`); }); const used=Object.values(Z); tray.innerHTML=order.filter(k=>!used.includes(k)).map(card).join("")||'<span class="su-none">All of the cards are in the setup.</span>'; if(f){ const e=box.querySelector(f); e&&e.focus({preventScroll:true}); } };
    /* a card that lands on a full box trades places with the card there */
    const put=(k,z,f)=>{ const from=Object.keys(Z).find(n=>Z[n]===k); if(from) Z[from]=null; if(z!=="_"){ if(Z[z]&&from&&from!==z) Z[from]=Z[z]; Z[z]=k; } pick=null; say("",""); paint(f); };
    const at=(x,y)=>{ const e=document.elementFromPoint(x,y), z=e&&e.closest("[data-z]"); if(z&&box.contains(z)&&z.dataset.z!=="_") return z; let best=null, d0=24; W.querySelectorAll("[data-z]").forEach(q=>{ const r=q.getBoundingClientRect(), d=Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom)); if(d<d0){ d0=d; best=q; } }); return best||(z&&box.contains(z)?z:null); };
    const hot=z=>W.querySelectorAll(".su-z").forEach(e=>e.classList.toggle("over",e===z)), stop=()=>{ removeEventListener("pointermove",move); removeEventListener("pointerup",up); removeEventListener("pointercancel",up); };
    const move=e=>{ if(!g||e.pointerId!==g.id) return; if(!g.gh){ if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<6) return; g.gh=g.c.cloneNode(true); g.gh.className="su-c su-gh"; g.gh.removeAttribute("data-cd"); g.gh.style.width=g.w+"px"; const hold=el("su su-hold"); hold.append(g.gh); if(o.colors) hold.classList.add("col"); (box.closest("dialog,.lab-b")||document.body).append(hold); g.hold=hold; g.c.classList.add("away"); } g.gh.style.left=e.clientX-g.dx+"px"; g.gh.style.top=e.clientY-g.dy+"px"; const z=at(e.clientX,e.clientY); hot(z); };
    const up=e=>{ if(!g||e.pointerId!==g.id) return; const q=g; g=null; stop(); if(q.hold) q.hold.remove(); q.c.classList.remove("away"); hot(null); if(e.type==="pointercancel") return; if(q.gh){ const z=at(e.clientX,e.clientY); put(q.k,z?z.dataset.z:"_"); skip=true; setTimeout(()=>{ skip=false; },0); } }; let skip=false;
    const down=e=>{ const c=e.target.closest("[data-cd]"); if(!c||g||e.button>0) return; const r=c.getBoundingClientRect(); g={k:c.dataset.cd,id:e.pointerId,x:e.clientX,y:e.clientY,dx:e.clientX-r.left,dy:e.clientY-r.top,w:r.width,c}; if(e.pointerType==="mouse") e.preventDefault(); addEventListener("pointermove",move); addEventListener("pointerup",up); addEventListener("pointercancel",up); };
    const click=e=>{ if(skip) return; const c=e.target.closest("[data-cd]"), z=e.target.closest("[data-z]"); if(c){ const k=c.dataset.cd; if(pick&&pick!==k&&z&&z.dataset.z!=="_") return put(pick,z.dataset.z); pick=pick===k?null:k; return paint(`[data-cd="${k}"]`); } if(z&&pick) put(pick,z.dataset.z,z.dataset.z==="_"?null:`[data-z="${z.dataset.z}"]`); };
    const key=e=>{ if((e.key==="Enter"||e.key===" ")&&e.target.matches(".su-z")&&pick){ e.preventDefault(); put(pick,e.target.dataset.z,`[data-z="${e.target.dataset.z}"]`); } else if((e.key==="Delete"||e.key==="Backspace"||e.key==="Escape")&&e.target.closest("[data-cd]")){ const k=e.target.closest("[data-cd]").dataset.cd; e.preventDefault(); pick=null; if(e.key==="Escape") paint(`[data-cd="${k}"]`); else put(k,"_",`[data-cd="${k}"]`); } };
    const H=[["pointerdown",down],["click",click],["keydown",key]]; H.forEach(([t,f])=>box.addEventListener(t,f)); paint();
    act=()=>{ const n=Object.values(Z).filter(Boolean).length; if(!n) return say("ask","Drag the cards into the boxes first."); if(n<Object.keys(Z).length) return say("ask","Put a card in every box."); const h=check(Z); if(h) return fail(h,()=>`<span>The setup can be:</span> <span class="su-line sm">${show()}</span>`); H.forEach(([t,f])=>box.removeEventListener(t,f)); stop(); done(Z); }; }

  if(chain) ({numbers:cNumbers,cards:cCards,write:cWrite})[help](); else if(help==="numbers") numbers(F.l,F.r); else if(help==="cards") fCards(); else write();
  return {el:box,get done(){ return finished; }}; };
/* the cards are in the same mixed order every time */
const mix=(a,seed)=>{ let h=7; for(const c of String(seed)) h=(h*31+c.charCodeAt(0))>>>0; return a.map(k=>{ h=(h*1103515245+12345)>>>0; return [h>>>8,k]; }).sort((x,y)=>x[0]-y[0]).map(x=>x[1]); };

function formulaOf(o){ const vars={}; Object.keys(o.vars).forEach(k=>{ const q=o.vars[k]; vars[k]={n:k,...(q.t!=null?norm(q):q),h:q.h||symH(k)}; }); const p=S.parse(o.formula,vars); if(!p.l||!p.r) throw new Error("AS.SETUP can't read the formula "+o.formula); const keys=[...new Set([...leaves(p.l),...leaves(p.r)].map(x=>x.v))].filter(k=>k!==o.find), F={vars,all:[...new Set([...leaves(p.l),...leaves(p.r)].map(x=>x.v))],l:p.l,r:p.r,keys,find:o.find,seed:o.formula,ops:o.formula,extra:(o.extra||[]).map(e=>norm(e))}; keys.forEach(k=>{ if(vars[k].v==null) throw new Error("AS.SETUP needs a number for "+k); }); F.sol=solve(p.l,p.r,o.find); F.val=Object.fromEntries(keys.map(k=>[k,vars[k].v])); F.alone=F.leftAlone=p.l.k==="v"&&p.l.v===o.find; F.html=()=>{ const leaf=x=>`<span class="su-v">${vars[x.v].h}</span>`; return eqH(draw(p.l,leaf),draw(p.r,leaf),p.l.k==="v"&&plain(vars[p.l.v].h).length<7); };
  const t=parts(F.sol); F.hint=F.alone?(t.t.length+t.b.length===1?"Add and subtract again. Check each sign.":t.b.length?t.t.length+t.b.length===2&&[...t.t,...t.b].every(x=>x.k==="v")?"Divide the number on the top by the number on the bottom.":"Do the top and the bottom first. Then divide.":"Multiply the numbers again. Keep the sign."):`Get ${vars[o.find].h} alone first. Then use your calculator.`; return F; }
function chainOf(o){ const start=[].concat(o.start).map((q,i)=>norm(q,i===1)), factors=o.factors.map(f=>f.map(q=>norm(q,1))), F={start,factors,facts:(o.facts||[]).map(f=>f.map(q=>norm(q,1))),extra:(o.extra||[]).map(q=>norm(q,1)),want:o.want,vars:{},val:{},seed:o.start.t||o.want.u};
  /* the line as a tree, so that the answer is checked the same way as a formula */
  F.build=(tops,bots,Q,V)=>{ const mk=(a,p)=>a.map((q,i)=>{ const k=p+i; Q[k]=q; V[k]=q.v; return {k:"v",v:k}; }), t=mk(tops,"t"), b=mk(bots,"b"), m=a=>a.reduce((x,y)=>({k:"*",a:x,b:y})); return b.length?{k:"/",a:m(t),b:m(b)}:m(t); };
  F.sol=F.build([start[0],...factors.map(f=>f[0])],[...(start[1]?[start[1]]:[]),...factors.map(f=>f[1])],F.vars,F.val); const ones=[...(start[1]?[start[1]]:[]),...factors.map(f=>f[1])].every(q=>q.v===1); F.hint=ones?"Multiply the numbers on the top.":"Multiply by the numbers on the top. Then divide by the numbers on the bottom."; return F; }

/* several calculations, one below the other. An item can be a function of the answers so far: {id:answer} */
S.run=(host,list,done)=>{ const v={}; let i=-1; const next=()=>{ if(++i>=list.length) return done&&done(v); const s=typeof list[i]==="function"?list[i](v):list[i], f=s.done, id0=s.id??i, n=i; const m=S.mount(host,{...s,done:(x,d)=>{ v[id0]=x; f&&f(x,d); next(); }}); if(n&&m.el.scrollIntoView) m.el.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth",block:"nearest"}); }; next(); return v; };
S._={val,solve,parts,reach,typed,same,sig,formulaOf,chainOf,keys};
})();
