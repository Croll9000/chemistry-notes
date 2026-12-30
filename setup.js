/* setup.js: AS.SETUP, one tool for the calculations that students set up in labs, simulations, games and practice.
   Load after site.js (it uses AS.parseTyped and AS.CALC, the rounding rule of the whole site) with math-line.js, and with setup.css and math-line.css.

   One description of a calculation gives all four amounts of help:
     help:"numbers"  Trial 1: the setup is given. Students type their numbers into it
     help:"blanks"   the outline is given. Students type every number with its unit, and its substance, such as 771 g O2. No units are printed
     help:"cards"    Trial 2: students drag cards into an outline
     help:"write"    Trial 3: students type the whole setup on one empty line, which formats itself (math-line.js). There are no buttons for symbols or fractions

   AS.SETUP.mount(host,{title, say, help, ...calculation, ans, done})      one calculation. It stays on the page after it is right
   AS.SETUP.run(host,[calculation, or v=>calculation, ...], done)          several. Each one opens below the one before it

   A calculation with a formula looks like the formula:
     formula:"q = m c ΔT", find:"q",
     vars:{q:{n:"heat",u:"J"}, m:{n:"mass of water",t:"100.0",u:"g"}, ΔT:{h:"ΔT",type:["dT"],n:"change in temperature",t:"−5.9",u:"K"}, ...}
   Any other calculation is dimensional analysis:
     start:{t:"5.4",u:"g",s:"Al"}, factors:[[{t:"1",u:"mol",s:"Al"},{t:"26.98",u:"g",s:"Al",or:[27]}], ...], want:{u:"mol",s:"Al"}
     start can be a pair, such as [{t:"90.0",u:"km"},{t:"1",u:"h"}]. Then want has a bottom too: {u:"m",per:{u:"s"}}

   A quantity: t = the number as it is written (its digits set the rounding), u = unit, s = substance, n = name in words, or = other accepted values,
     sf = its significant figures, when they are not the ones that are written, such as a number from an earlier step
     exact:true = a count, which doesn't limit significant figures (whole numbers in conversion factors are exact without it), miss = a hint of its own
   A symbol: h = html (the key is formatted by itself: M1 gives a subscript), type = other ways to type it
   extra:[quantity with n and miss]  cards that are not needed        facts:[[quantity,quantity]]  other true conversion factors
   ans:{sf:3}  asks for significant figures      hint  replaces the general hint for the answer      good  the last message
   ans:{unit:true}  students write the unit of the answer too, at every amount of help        ans:{abs:true}  the sign of the answer doesn't matter
   eqGiven:true  for help:"write", when the equation is already on the page: students start with the numbers
   colors:true  colors the units of dimensional analysis            done(v,{text,setup,used})  v = the student's answer, used = the numbers in the setup

   Work that isn't finished can be kept. mount and run-items take
     onChange(state)  called after every change. state is plain data (JSON.stringify it), and it holds what the student typed or placed, not the question
     onMiss(n)        called after every wrong try, for games that keep a score
     state            the last state of the same calculation and the same help. The work comes back as it was, also a finished calculation. done isn't called again
   mount returns {el, done, value, state}: value = the answer when it is right, state = the state now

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
const numH=t=>{ const s=String(t).trim().replace(/[−–]/g,"-").replace(/[⁰¹²³⁴-⁹⁻]+/g,x=>"^"+[...x].map(c=>SUP[c]).join("")), m=/^(.*?)\s*(?:e|E|[x×*]\s*10\s*\^?)\s*([-+]?\d+)$/.exec(s), g=x=>x.replace("-",MINUS); if(m&&/^1e/.test(s)) return `10<sup>${g(m[2].replace("+",""))}</sup>`; return m?`${esc(g(m[1]))} × 10<sup>${g(m[2].replace("+",""))}</sup>`:esc(g(s)); };
const symH=k=>{ const m=/^(Δ?[A-Za-z])([A-Za-z0-9]+)$/.exec(k); return m?`${m[1]}<sub>${m[2]}</sub>`:esc(k); };
/* a unit and its substance. x marks the ones that cancel */
const COL={mol:"#c40000",g:"#00843c",kg:"#00843c",mg:"#00843c",L:"#b34d00",mL:"#b34d00",atoms:"#0070C0",molecules:"#0070C0",ions:"#0070C0","formula units":"#0070C0"};
const un=(q,o={})=>q.u||q.s?`<span class="su-u${o.x?" x":""}${q.u==="%"?" pc":""}"${o.col&&COL[q.u]?` style="color:${COL[q.u]}"`:""}>${unitH(q.u==="day"&&q.t!=null&&read(q.t)!==1?"days":q.u||"")}${q.s?`<span class="su-s"${o.col&&COL[q.u]?' style="color:#1b2328"':""}>${chem(q.s)}</span>`:""}</span>`:"";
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
const OPS={"×":"×","*":"×","·":"×","•":"×","⋅":"×","∙":"×","÷":"/","/":"/","(":"(",")":")","[":"(","]":")","=":"=","+":"+","-":"-","−":"-","–":"-","^":"^","√":"√"};
S.tokens=(raw,vars)=>{ const names=Object.keys(vars).flatMap(k=>[k,...[].concat(vars[k].type||[])].map(t=>[tidy(t),k])).sort((a,b)=>b[0].length-a[0].length), low=t=>t.toLowerCase(), L=[]; let s=tidy(raw);
  while(s){ const c=names.filter(n=>low(s).startsWith(low(n[0]))&&(!/[+-]$/.test(n[0])||/^([-+−–=)\]*×/÷]|$)/.test(s.slice(n[0].length)))), /* Na+ is a name only when an operator comes next, so Na+Cl is a sum */ top=c.length?c.filter(n=>n[0].length===c[0][0].length):[], hit=top.find(n=>s.startsWith(n[0]))||(new Set(top.map(n=>n[1])).size===1?top[0]:null), d=/^\d+(\.\d+)?|^\.\d+/.exec(s);
    if(hit){ L.push({v:hit[1]}); s=s.slice(hit[0].length); } else if(d){ L.push({n:+d[0],t:d[0]}); s=s.slice(d[0].length); } else if(OPS[s[0]]||/^[xX]/.test(s)){ L.push({o:OPS[s[0]]||"×"}); s=s.slice(1); } else return {L,rest:s,bad:(/^Δ?[A-Za-z]+\d*/.exec(s)||[s[0]])[0]}; } return {L}; };
/* symbols that touch are multiplied before a division, so MBVB/MAVA is one fraction. The picture of the equation shows how it was read */
const tree=L=>{ let i=0; const at=(...o)=>i<L.length&&o.includes(L[i].o), starts=()=>i<L.length&&(L[i].v||L[i].n!=null||/^[(√]$/.test(L[i].o||""));
  const unit=()=>{ const t=L[i]; if(!t) return null; if(t.v){ i++; return {k:"v",v:t.v}; } if(t.n!=null){ i++; return {k:"n",n:t.n,t:t.t}; } if(at("(")){ i++; const v=sum(); if(!v||!at(")")) return null; i++; return {...v,g:true}; } if(at("√")){ i++; const v=unit(); return v&&{k:"root",a:v,n:2}; } return null; };
  const pow=()=>{ const v=unit(); if(v&&at("^")){ i++; const t=L[i]; if(!t||t.n==null) return null; i++; return {k:"^",a:v,n:t.n}; } return v; };
  const touch=()=>{ let v=pow(); while(v&&starts()){ const w=pow(); v=w&&{k:"*",a:v,b:w}; } return v; };
  const term=()=>{ let v=touch(); while(v&&at("×","/")){ const o=L[i++].o, w=touch(); v=w&&(o==="/"?{k:"/",a:v,b:w}:{k:"*",a:v,b:w,x:1}); } return v; };
  const sum=()=>{ const neg=at("-"); if(neg) i++; let v=term(); if(neg&&v) v={k:"-",a:{k:"n",n:0,t:""},b:v}; while(v&&at("+","-")){ const o=L[i++].o, w=term(); v=w&&{k:o,a:v,b:w}; } return v; };
  const v=sum(); return i===L.length?v:null; };
S.parse=(raw,vars)=>{ const r=S.tokens(raw,vars), n=r.L.filter(t=>t.o==="=").length, e=r.L.findIndex(t=>t.o==="="); return {...r,eq:n,l:n===1?tree(r.L.slice(0,e)):null,r:n===1?tree(r.L.slice(e+1)):null,all:n?null:tree(r.L)}; };
const val=(t,V)=>t.k==="v"?V[t.v]:t.k==="n"?t.n:t.k==="^"?Math.pow(val(t.a,V),t.n):t.k==="root"?Math.pow(val(t.a,V),1/t.n):t.k==="*"?val(t.a,V)*val(t.b,V):t.k==="/"?val(t.a,V)/val(t.b,V):t.k==="+"?val(t.a,V)+val(t.b,V):val(t.a,V)-val(t.b,V);
const uses=(t,k)=>t.k==="v"?(t.v===k?1:0):t.k==="n"?0:uses(t.a,k)+(t.b?uses(t.b,k):0), leaves=(t,o=[])=>{ if(t.k==="v") o.push(t); else if(t.k!=="n"){ leaves(t.a,o); t.b&&leaves(t.b,o); } return o; };
/* the tree of the unknown, only for checking and for the calculator hint. Students are not asked to rearrange */
const solve=(l,r,key)=>{ let n=uses(l,key)?l:r, T=n===l?r:l; while(n.k!=="v"){ const inA=uses(n.a,key)>0; if(n.k==="*"){ T={k:"/",a:T,b:inA?n.b:n.a}; n=inA?n.a:n.b; } else if(n.k==="/"){ T=inA?{k:"*",a:T,b:n.b}:{k:"/",a:n.a,b:T}; n=inA?n.a:n.b; } else if(n.k==="+"){ T={k:"-",a:T,b:inA?n.b:n.a}; n=inA?n.a:n.b; } else if(n.k==="-"){ T=inA?{k:"+",a:T,b:n.b}:{k:"-",a:n.a,b:T}; n=inA?n.a:n.b; } else { T={k:n.k==="root"?"^":"root",a:T,n:n.n}; n=n.a; } } return T; };
/* is l = r the same relation as the formula? Tested with made-up values. A wrong symbol or a missing one breaks it */
const PRB=[[3.7,2.3,1.9,5.3,4.1,6.7,8.9],[1.3,6.1,4.7,2.9,7.7,3.1,1.7],[7.1,1.1,3.3,9.7,2.2,4.9,5.9]];
const same=(F,l,r)=>PRB.every(p=>{ const V={}; F.keys.forEach((k,i)=>{ V[k]=p[i%7]+(i>6?i:0); }); V[F.find]=val(F.sol,V); const ok=W=>{ const a=val(l,W), b=val(r,W); return isFinite(a)&&isFinite(b)&&near(a,b,1e-8); }; return ok(V)&&F.keys.every(k=>!ok({...V,[k]:V[k]*1.37})); });
/* 1000000 is written 1,000,000 */
const big=t=>/^\d{5,}$/.test(t)?(+t).toLocaleString("en-US"):t;
/* a tree as html. leaf(symbol) draws one symbol, or the box that takes its place. nums: numbers stand side by side in parentheses */
const draw=(t,leaf,o={})=>{ const D=(x,c)=>{ if(x.k==="v") return leaf(x); if(x.k==="n") return x.t===""?"":`<span class="su-n">${big(x.t??x.n)}</span>`; if(x.k==="/") return frac(D(x.a),D(x.b)); if(x.k==="root") return `<span class="su-rt"><i></i><span>${D(x.a)}</span></span>`; if(x.k==="^") return `${o.nums||!/^[vn]$/.test(x.a.k)?par(D(x.a)):D(x.a)}<sup class="su-up">${x.n}</sup>`;
    if(x.k==="+"||x.k==="-"){ const w=y=>{ const h=D(y); return y.k==="v"&&o.nums&&o.neg&&!(o.bare&&o.bare(y))?par(h):(x.k==="-"&&y===x.b&&/^[+-]$/.test(y.k))?par(h):h; }; const h=w(x.a)+`<span class="su-g">${op(x.k==="-"?MINUS:"+")}${w(x.b)}</span>`; return c==="*"?par(h):h; }
    const w=y=>y.k==="*"&&!!y.x===!!x.x?D(y):y.k==="v"&&o.nums&&!x.x&&!(o.bare&&o.bare(y))?par(D(y)):D(y,"*"); return w(x.a)+(x.x?`<span class="su-g">${op("×")}${w(x.b)}</span>`:w(x.b)); };
  return D(t); };

/* ================= the answer ================= */
/* tops and bottoms of a tree that only multiplies and divides */
const parts=(t,up=true,o={t:[],b:[]})=>{ if(t.k==="*"){ parts(t.a,up,o); parts(t.b,up,o); } else if(t.k==="/"){ parts(t.a,up,o); parts(t.b,!up,o); } else o[up?"t":"b"].push(t); return o; };
/* how many digits the numbers of the question allow */
const sig=(t,Q)=>{ if(t.k==="v"){ const q=Q[t.v], d=digits(q.t); return q.exact?{sf:99,dp:99,v:q.v}:{sf:q.sf||d.sf,dp:d.dp,v:q.v}; } if(t.k==="n") return {sf:99,dp:99,v:t.n}; const a=sig(t.a,Q); if(t.k==="^"||t.k==="root") return {...a,v:Math.pow(a.v,t.k==="^"?t.n:1/t.n),dp:99}; const b=sig(t.b,Q), v=t.k==="*"?a.v*b.v:t.k==="/"?a.v/b.v:t.k==="+"?a.v+b.v:a.v-b.v, m=v?Math.floor(Math.log10(Math.abs(v))+1e-9)+1:1;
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
    /* a number copied from the question is not a rounding error, even when it is close to the answer */ const copy=prod&&Math.abs(p/w-1)>.02&&Object.keys(c.Q).find(k=>c.Q[k].t!=null&&c.Q[k].v!==1&&near(p,c.Q[k].v)); if(copy!=null&&copy!==false) return {t:`${numH(c.Q[copy].t)} is a number from the question, not the answer. Use the whole setup.`};
    if(Math.abs(p/w-1)<.12&&c.vals.some(V=>reach(c.tree,V,lev(1,N),c.Q).some(v=>eq(v,-1)))) return {t:A.CALC.roundTip(N),mild:true}; /* a prompt, and the box doesn’t turn red */
    const nm=x=>x.k==="v"?numH(c.Q[x.v].t):numH(x.t??x.n), all=[...T.t.map(x=>[x,1]),...T.b.map(x=>[x,-1])].filter(([x])=>/^[vn]$/.test(x.k)&&val(x,c.vals[0])!==1);
    if(all.length>1){ for(const [x,u] of all){ const v=val(x,c.vals[0]); if(near(p,u>0?w/v/v:w*v*v,.004)) return {t:`It looks like you ${u>0?"divided":"multiplied"} by ${nm(x)}. ${c.chain?`Look at where ${nm(x)} is in the setup.`:"Check that step of your work."}`}; } for(const [x,u] of all){ const v=val(x,c.vals[0]); if(near(p,u>0?w/v:w*v,.004)) return {t:`It looks like you left out ${nm(x)}.`}; } }
    if(p&&w){ const l=Math.log10(Math.abs(p/w)), k=Math.round(l); if(k&&(Math.abs(l-k)<.002||[2,3,4].some(n=>near(p/Math.pow(10,k),cut(w,n),1e-6)))) return {t:"Your answer is off by a power of 10. Check the decimal point."}; }
    const k=w?Math.abs(p/w):1; return {t:(k>3?"Your answer is too large. ":k<1/3&&p?"Your answer is too small. ":"")+c.hint}; }
  if(c.sf){ const [lo,hi]=A.CALC.sfRange(raw), k=`${c.sf} significant figure${c.sf>1?"s":""}`; if(lo>c.sf) return {t:`Your number is right. Now round it to ${k}.`,soft:true}; if(hi<c.sf) return {t:`Your number is right, but it needs ${k}.`,soft:true}; if(!near(cut(p,c.sf),p,1e-9)) return {t:`Round your answer to ${k}.`,soft:true}; }
  return ""; };
/* what to press on a calculator */
const keys=(t,V)=>{ const p=parts(t), g=x=>x.k==="v"?numH(V[x.v].t):x.k==="n"?numH(x.t??x.n):x.k==="^"?`${/^[vn]$/.test(x.a.k)?g(x.a):`(${keys(x.a,V)})`}<sup>${x.n}</sup>`:x.k==="root"?`√(${keys(x.a,V)})`:`(${x.k==="+"||x.k==="-"?`${/^[+-]$/.test(x.a.k)?g(x.a).slice(1,-1):g(x.a)} ${x.k==="-"?MINUS:"+"} ${/^−/.test(g(x.b))?`(${g(x.b)})`:g(x.b)}`:keys(x,V)})`, f=x=>x.filter(y=>g(y)!=="1").map(g); if(p.t.length+p.b.length===1) return g(p.t[0]).replace(/^\((.*)\)$/,"$1"); const a=f(p.t), b=f(p.b); return (a.length?a.join(op("×")):"1")+b.map(x=>op("÷")+x).join(""); };

/* ================= units ================= */
const NAME={gram:"g",grams:"g",kilogram:"kg",kilograms:"kg",milligram:"mg",milligrams:"mg",mole:"mol",moles:"mol",mols:"mol",liter:"L",liters:"L",l:"L",ml:"mL",milliliter:"mL",milliliters:"mL",joule:"J",joules:"J",j:"J",kj:"kJ",kilojoule:"kJ",kilojoules:"kJ",meter:"m",meters:"m",kilometer:"km",kilometers:"km",centimeter:"cm",centimeters:"cm",millimeter:"mm",millimeters:"mm",second:"s",seconds:"s",sec:"s",minute:"min",minutes:"min",mins:"min",hour:"h",hours:"h",hr:"h",hrs:"h",atom:"atoms",molecule:"molecules",ion:"ions",particle:"particles",particles:"particles","formula unit":"formula units","formula units":"formula units",day:"day",days:"day",um:"μm","µm":"μm",micrometer:"μm",micrometers:"μm",nanometer:"nm",nanometers:"nm",ug:"μg","µg":"μg",microgram:"μg",micrograms:"μg",millisecond:"ms",milliseconds:"ms",nanosecond:"ns",nanoseconds:"ns",mile:"mi",miles:"mi",foot:"ft",feet:"ft",inch:"in",inches:"in",yard:"yd",yards:"yd"};
/* 10^-3 g is 1e-3 g */
const ten=t=>String(t).replace(/^(\s*)10\s*(?:\^\s*([-+−–]?)(\d+)|([⁰¹²³⁴-⁹⁻]+))(?=\s|[A-Za-zμµ]|$)/,(m,a,b,c,d)=>`${a}1e${d?[...d].map(x=>SUP[x]).join(""):(/[-−–]/.test(b)?"-":"")+c}`);
/* words that count particles. "particles" is right for all of them */
const PART=["atoms","molecules","formula units","ions"];
const MET=[{kg:1000,g:1,mg:.001,"μg":1e-6},{km:1000,m:1,cm:.01,mm:.001,"μm":1e-6,nm:1e-9},{L:1,mL:.001},{kJ:1000,J:1},{day:86400,h:3600,min:60,s:1,ms:.001,"μs":1e-6,ns:1e-9},{mi:63360,yd:36,ft:12,in:1}], id=q=>(q.u||"")+"|"+(q.s||"").toLowerCase();
/* "5.4 g Al" to a quantity */
const typed=(raw,known)=>{ const m=/^\s*([-+−]?\s*[\d.,]+(?:\s*(?:[eE]|[x×*]\s*10\s*\^?)\s*[-+−]?\d+|\s*[x×*]\s*10[⁰¹²³⁴-⁹⁻]+)?)\s*(.*?)\s*$/.exec(ten(raw)); if(!m) return null; const v=read(m[1]); if(v==null) return null; let r=flat(m[2]).replace(/\bof\b/gi," ").replace(/[()]/g," ").trim(); const U=[...new Set([...known.map(q=>q.u),...Object.keys(NAME),...Object.values(NAME)])].filter(Boolean).sort((a,b)=>b.length-a.length), sp=known.map(q=>q.s).filter(Boolean);
  const nx=c=>c===undefined||!/[a-z]/i.test(c), hit=U.find(u=>r.startsWith(u)&&nx(r[u.length]))||U.find(u=>r.toLowerCase().startsWith(u.toLowerCase())&&nx(r[u.length]))||U.find(u=>r.startsWith(u)&&sp.some(s=>flat(s).toLowerCase()===r.slice(u.length).trim().toLowerCase())), u0=hit?(NAME[hit]&&!known.some(q=>q.u===hit)?NAME[hit]:hit):"", u=u0==="particles"&&!known.some(q=>q.u===u0)?(known.find(q=>PART.includes(q.u))||{u:u0}).u:u0, rest=hit?r.slice(hit.length).trim():r, s=sp.find(x=>flat(x).toLowerCase()===rest.toLowerCase());
  return {t:m[1].trim(),v,u,s:rest?(s||rest):"",odd:!hit,odds:!!rest&&!s}; };
/* a number and everything after it */
const split=raw=>{ const m=/^\s*([-+−–]?\s*[\d.,]+(?:\s*(?:[eE]|[x×*·]\s*10\s*\^?)\s*[-+−–]?\d+|\s*[x×*·]\s*10[⁰¹²³⁴-⁹⁻]+)?)\s*(.*?)\s*$/.exec(ten(raw).replace(/–/g,"−")), v=m&&read(m[1]); return v==null?null:{t:m[1].trim(),v,r:m[2]}; };
/* a unit as its parts, so J/g·K, J/(g K) and J g^-1 K^-1 are the same. dK: a change of 1 °C is a change of 1 K */
const canon=(u,dK)=>{ const m={}, add=(n,e)=>{ m[n]=(m[n]||0)+e; }, S1=String(u).replace(/[⁰¹²³⁴-⁹⁻]/g,c=>SUP[c]).replace(/[−–]/g,"-").replace(/\bper\b/gi,"/").replace(/[º˚]/g,"°").replace(/\bdeg(?:rees?)?\s*/gi,"°").replace(/°\s+/g,"°").split("/");
  S1.forEach((t,i)=>{ for(const x of t.matchAll(/([A-Za-z°%μµ]+)(?:\s*\^\s*)?(-?\d)?/g)){ let n=NAME[x[1]]||NAME[x[1].toLowerCase()]||x[1], e=(i?-1:1)*(+x[2]||1); if(n==="M"){ add("mol",e); add("l",-e); continue; } n=n.toLowerCase(); if(n==="cm"&&Math.abs(e)===3){ n="ml"; e/=3; } else if(n==="cc") n="ml"; else if(/^°?c(?:elsius)?$/.test(n)) n=dK?"k":"°c"; else if(/^kelvins?$/.test(n)) n="k"; add(n,e); } });
  return Object.keys(m).filter(n=>m[n]).sort().map(n=>n+m[n]).join(" "); };
/* cancels one top with one bottom. Returns what is left and marks what cancels */
const cancel=(tops,bots)=>{ const X=new Set(), left={t:[],b:[]}; tops.forEach((q,i)=>{ const j=bots.findIndex((r,n)=>!X.has("b"+n)&&id(r)===id(q)); if(j<0) left.t.push(q); else { X.add("t"+i); X.add("b"+j); } }); bots.forEach((q,i)=>{ if(!X.has("b"+i)) left.b.push(q); }); return {X,left}; };
const plain=h=>{ const d=el("",h); return d.textContent.replace(/\s+/g," ").trim(); };

/* ================= one calculation ================= */
let serial=0;
const own2=(x,k)=>Object.prototype.hasOwnProperty.call(x,k), copyOf=x=>JSON.parse(JSON.stringify(x));
S.mount=(host,o)=>{ const help=o.help||"numbers", blanks=help==="blanks", asks=blanks||!!(o.ans&&o.ans.unit), chain=!o.formula, box=el("su"+(o.colors?" col":"")), ID="su"+(++serial); let miss=0, finished=false, value=null, busy=false, shower=null, phase={}; const st={v:1,help,miss:0}, tell=()=>{ if(!busy&&o.onChange) o.onChange(copyOf(st)); }; box.dataset.nofmt=""; host.append(box); /* data-nofmt: the site’s own math boxes stay out, because this tool writes its numbers itself */
  const F=chain?chainOf(o):formulaOf(o), $=k=>box.querySelector(`[data-u="${k}"]`), C={col:!!o.colors};
  box.innerHTML=`${o.title?`<h4 class="su-t">${o.title}</h4>`:""}${o.say?`<p class="su-p">${keep(o.say)}</p>`:""}${chain?"":legend()}<p class="su-do" data-u="do"></p><div class="su-w" data-u="w"></div><div data-u="tray"></div><div class="su-b"><button type="button" class="btn sm" data-u="go">Check</button><p class="su-m" data-u="m" aria-live="polite"></p></div><div data-u="show"></div>`;
  const say=(c,t)=>{ const m=$("m"); m.className="su-m "+c; m.innerHTML=t; }, dir=t=>{ $("do").innerHTML=t; };
  /* the formula, with what every symbol stands for */
  function legend(){ const w=help==="write", row=k=>{ const q=F.vars[k], word=/^[a-z ]{4,}$/i.test(q.h), u=q.u&&(k===F.find?!(o.ans&&o.ans.unit):!blanks)?` (${unitH(q.u)})`:""; /* a word doesn’t need its name again */ return `<span class="su-k">${word?`<b class="su-v">${q.h}</b>${u?`<span>${u.trim()}</span>`:""}`:`<b class="su-v">${q.h}</b><span>${q.n}${u}</span>`}</span>`; };
    return `<div class="su-top">${w?"":`<div class="su-f">${F.html()}</div>`}<div class="su-l">${F.all.map(row).join("")}</div></div>`; }
  /* a box to type in. key = its symbol, shown inside until something is typed */
  const inp=(k,o2={})=>`<span class="su-i${o2.wide?" wide":/^[a-z ]{9,}$/i.test(o2.ph||"")?" word":""}"><input data-b="${k}" type="text" ${o2.wide?'inputmode="text"':'inputmode="decimal"'} autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-nofmt data-nomath aria-label="${esc(o2.a||"Answer")}">${o2.ph?`<span class="su-ph${/^[a-z ]{7,}$/i.test(o2.ph)?" sm":""}" aria-hidden="true">${o2.ph}</span>`:""}</span>`;
  /* a box for a number with its unit. It formats itself, so it is a small AS.MATHLINE */
  const qbox=(k,a,ph)=>`<span class="su-qh" data-q="${k}" data-a="${esc(a)}">${ph?`<span class="su-ph${/^[a-z ]{7,}$/i.test(plain(ph))?" sm":""}" aria-hidden="true">${ph}</span>`:""}</span>`;
  const boxes=()=>{ const all=chain?knownQ():[...F.all.map(k=>F.vars[k]),...F.extra], rd=A.MATHLINE.reader({chain:true,units:[...new Set(all.map(q=>q.u).filter(Boolean))],subs:[...new Set(all.map(q=>q.s&&flat(q.s)).filter(Boolean))]}); box.querySelectorAll(".su-qh").forEach(h=>{ const L=A.MATHLINE.line(h,{label:h.dataset.a,read:rd,max:60,cls:"su-qb",onEnter:()=>act&&act()}); L.input.dataset.b=h.dataset.q; const ph=h.querySelector(".su-ph"); if(ph) L.el.append(ph); }); };
  const I=k=>box.querySelector(`input[data-b="${k}"]`), inputs=()=>[...box.querySelectorAll("input[data-b]")], mark=(e,ok)=>{ e.parentNode.classList.toggle("no",ok===false); e.parentNode.classList.toggle("ok",ok===true); };
  box.addEventListener("input",e=>{ if(!e.target.matches("input")) return; e.target.parentNode.classList.toggle("has",!!e.target.value); fit(e.target); mark(e.target,null); if($("m").className!=="su-m") say("",""); const k=e.target.dataset.b; if(k==="z") st.ans=e.target.value; else if(k){ (st.boxes=st.boxes||{})[k]=e.target.value; } if(k) tell(); });
  /* a power of ten is shown as one when the student leaves the box */
  const over=(e,h)=>{ const w=e.parentNode; let v=w.querySelector(".su-ov"); if(!v){ v=el("su-ov","","span"); v.setAttribute("aria-hidden","true"); w.append(v); } v.innerHTML=h||""; w.classList.toggle("nice",!!h&&document.activeElement!==e); };
  const pretty=t=>t.parentNode.matches(".su-qb")||over(t,/\d\s*[eE×x*^]/.test(t.value)&&read(t.value)!=null?`<span class="su-n">${numH(t.value)}</span>`:"");
  box.addEventListener("focusin",e=>{ if(e.target.matches(".su-i input")) e.target.parentNode.classList.remove("nice"); });
  box.addEventListener("focusout",e=>{ const t=e.target; if(t.matches(".su-i:not(.wide) input")) setTimeout(()=>pretty(t),0); });
  /* a box for a number with its unit grows with what is typed */
  const fit=e=>{ if(e.parentNode.classList.contains("wide")) e.parentNode.style.width=e.value.length>13?Math.min(230,142+(e.value.length-13)*9)+"px":""; };
  const fail=(t,show,soft)=>{ if(!soft) st.miss=++miss; say("ask",t); if(show) shower=show; if(!soft){ help3(); tell(); if(o.onMiss&&!busy) o.onMiss(miss,t); } }, help3=()=>{ if(miss>=TRIES&&shower){ const d=$("show"); d.className="su-sh"; d.innerHTML=shower(miss); } };
  const clear=()=>{ st.miss=miss=0; shower=null; const d=$("show"); d.className=""; d.innerHTML=""; };
  let act=null; $("go").addEventListener("click",()=>act&&act()); box.addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target.matches("input")){ e.preventDefault(); act&&act(); } });
  const focus=e=>{ if(e&&box.contains(document.activeElement)&&window.matchMedia("(pointer:fine)").matches) e.focus({preventScroll:true}); };

  /* a finished setup with long units gets smaller letters when one part is wider than the screen */
  const snug=()=>box.querySelectorAll(".su-w>.su-line").forEach(l=>{ l.style.fontSize=""; for(let i=0;i<4;i++){ const w=l.clientWidth, m=Math.max(0,...[...l.querySelectorAll(".su-g,.su-q")].map(e=>e.offsetWidth)); if(!w||m<=w) return; const f=parseFloat(getComputedStyle(l).fontSize); if(f<=12) return; l.style.fontSize=Math.max(12,Math.min(f-.5,Math.floor(f*w/m*2)/2))+"px"; } });
  if(window.ResizeObserver){ let w0=0; new ResizeObserver(()=>{ const w=box.clientWidth; if(w!==w0){ w0=w; snug(); } }).observe(box); }
  /* ---- the answer opens when the setup is right, and the setup stays ---- */
  function answer(line,vals,txt,typedAns){ const typing=box.contains(document.activeElement)&&document.activeElement.matches("input"); /* the box that had the cursor goes away now, so the cursor moves to the answer */ clear(); st.set=true; $("tray").innerHTML=""; $("tray").className=""; const W=$("w"), alone=chain||F.leftAlone, q=chain?F.want:F.vars[F.find]; W.innerHTML=`<div class="su-line">${line}${alone?"":`</div><div class="su-line"><span class="su-lone">${q.h}</span>`}<span class="su-an">${op("=")}${asks?qbox("z","Answer with its unit"+(q.n?", "+plain(q.n):"")):inp("z",{a:"Answer"+(q.n?", "+plain(q.n):"")})+unitOf()}</span></div>`; if(asks) boxes(); box.classList.add("set"); snug();
    const sf=o.ans&&o.ans.sf; const okT=o.ok||(chain?"The setup is right. The units that cancel are crossed out.":"The setup is right."); say("",""); dir(`<b class="su-yes">${okT}</b> `+((o.ans&&o.ans.say)||(alone?"Now calculate the answer.":`Now solve for ${q.h}.`))+(asks?` Write its unit${chain&&q.s?" and substance":""} too.`:"")+(sf?` Round to <b>${sf} significant figure${sf>1?"s":""}</b>.`:""));
    const c={tree:F.sol,Q:F.vars,vals:[...(vals?[vals]:[]),F.val],chain,sf,hint:(o.ans&&o.ans.hint)||F.hint}; const calc=n=>`<span>On a calculator:</span> <span class="su-line sm">${keys(F.sol,txt||F.vars)}${n>=TRIES+2?` = ${numH(shortest(val(F.sol,vals||F.val)))}`:""}</span>`; act=()=>{ const e=I("z"), all=e.value.trim(), qa=asks?split(all):null; let raw=asks?(qa?qa.t:""):all; if(!all) return say("ask","Type your answer first."); if(asks&&!qa) return say("ask","Start with a number, and then write its unit."); /* heat that is released can be written with or without the minus sign */ const w0=val(F.sol,vals||F.val), p0=read(raw), txt0=raw; if(o.ans&&o.ans.abs&&p0!=null&&p0*w0<0) raw=p0<0?raw.replace(/^\s*[-−–]\s*/,""):"-"+raw; const h=S.checkAnswer(raw,c)||(asks?ansUnit(qa):""); raw=txt0; mark(e,h?(h.soft||h.mild?null:false):true); if(h) return fail(h.t,calc,h.soft);
      const a=W.querySelector(".su-an"); a.innerHTML=op("=")+`<b class="su-r">${numH(raw)}${unitOf()}</b>`; clear(); finished=true; value=read(raw); st.ans=all; st.done=true; act=null; box.classList.add("ok"); $("go").remove(); $("do").remove(); if(o.good) say("good",o.good); else say("good","Correct."); snug(); W.setAttribute("role","group"); tell(); if(!busy&&o.done) o.done(value,{text:raw,setup:W.innerHTML,used:used(txt)}); }; if(!busy&&(typing||window.matchMedia("(pointer:fine)").matches)) I("z").focus({preventScroll:true}); shower=calc; tell(); if(typedAns){ const e=I("z"); e.value=asks?`${typedAns.t} ${typedAns.r||""}`.trim():typedAns.t; e.dispatchEvent(new Event("input",{bubbles:true})); if(typedAns.wrong) return say("ask",typedAns.wrong); act(); if(!finished) over(e,/[eE×x*^]/.test(e.value)&&read(e.value)!=null?`<span class="su-n">${numH(e.value)}</span>`:""); } }
  /* the student's own numbers: {symbol:text}, or t0, t1 … for the tops and b0, b1 … for the bottoms of dimensional analysis */
  const used=T=>{ const Q=T||F.vars, r={}; Object.keys(Q).forEach(k=>{ if(Q[k].t!=null) r[k]=String(Q[k].t); }); return r; };
  const shortest=v=>{ const n=Math.min(6,Math.max(sig(F.sol,F.vars).sf+(o.ans&&o.ans.sf?0:0),1)); const x=+v.toPrecision(n); return Math.abs(x)>=1e6||Math.abs(x)<1e-4&&x?x.toExponential(Math.max(0,n-1)).replace("+",""):n>12?String(+v.toPrecision(8)):String(Math.abs(x)>=Math.pow(10,n-1)?x:v.toPrecision(n)); };
  const unitOf=()=>{ const w=chain?F.want:F.vars[F.find]; return w.per?`<span class="su-u">${unitH(w.u)}${w.s?`<span class="su-s">${chem(w.s)}</span>`:""}/${unitH(w.per.u)}${w.per.s?`<span class="su-s">${chem(w.per.s)}</span>`:""}</span>`:un(w,C); };

  /* ================= with a formula ================= */
  const bare=x=>x.v===F.find, brief=t=>t.k==="v"&&plain(F.vars[t.v].h).length<7, eqLine=(l,r,leaf)=>{ const d={nums:true,neg:F.keys.some(k=>F.vars[k].v<0),bare}; return eqH(draw(l,leaf,d),draw(r,leaf,d),brief(l)); };
  const own=(l,r,T)=>eqLine(l,r,x=>bare(x)?`<span class="su-v">${F.vars[x.v].h}</span>`:qty(F.vars[x.v],{t:T?T[x.i??x.v]:undefined}));
  /* students type numbers into the formula l = r (the given one, or the one that they wrote) */
  function numbers(l,r){ F.leftAlone=l.k==="v"&&bare(l); let n=0; const L=[...leaves(l),...leaves(r)].filter(x=>!bare(x)); L.forEach(x=>{ x.i="b"+n++; }); $("w").innerHTML=`<div class="su-line">${eqLine(l,r,x=>bare(x)?`<span class="su-v">${F.vars[x.v].h}</span>`:`<span class="su-q">${inp(x.i,{a:F.vars[x.v].n,ph:F.vars[x.v].h})}${un(F.vars[x.v])}</span>`)}</div>`;
    dir("Type each number into its box."); act=()=>{ const P={}, T={}; let empty=false; L.forEach(x=>{ T[x.i]=I(x.i).value.trim(); P[x.i]=read(T[x.i]); if(!T[x.i]) empty=true; }); const bad=L.filter(x=>T[x.i]&&!fits(F.vars[x.v],P[x.i]));
      if(bad.length&&!empty){ /* the same kind of value in another order can be just as right */ const M=match(l,r,L,x=>F.keys.filter(k=>F.vars[k].u===F.vars[x.v].u&&fits(F.vars[k],P[x.i]))); if(M) return right(l,r,L,P,T,M); }
      L.forEach(x=>mark(I(x.i),T[x.i]?fits(F.vars[x.v],P[x.i]):null)); if(bad.length) return fail(wrongNumber(F.vars[bad[0].v],P[bad[0].i],bad[0].v),()=>`<span>The setup is:</span> <span class="su-line sm">${own(l,r)}</span>`); if(empty) return say("ask","Fill in every box."); right(l,r,L,P,T); }; focus(I("b0")); }
  /* does this unit fit the quantity? 1 = yes, another number = the same kind of unit, such as L for mL, 0 = no, null = there is no unit */
  const unitWord=w=>!!(NAME[w]||Object.values(NAME).includes(w)||F.all.some(k=>F.vars[k].u===w)), fitsUnit=(q,r,k)=>{ if(!q.u) return 1; if(!r) return null; const w=r.split(/\s+/), dK=/^Δ/.test(k)||/\/.*K/.test(q.u); for(let n=w.length;n;n--){ const u=w.slice(0,n).join(" "), z=w.slice(n).filter(x=>!/^of$/i.test(x)); if(z.some(unitWord)) continue; if(unitOk(q,u,k)||canon(u,dK)===canon(q.u,dK)) return 1; const a=NAME[u]||NAME[u.toLowerCase()]||u, m=MET.find(t=>t[a]&&t[q.u]); if(m) return m[a]/m[q.u]; } return 0; };
  /* students type every number with its unit into the formula */
  function fBlanks(){ const l=F.l, r=F.r; F.leftAlone=l.k==="v"&&bare(l); const L=[...leaves(l),...leaves(r)].filter(x=>!bare(x)); L.forEach((x,i)=>{ x.i="b"+i; }); const sym=`<span class="su-v">${F.vars[F.find].h}</span>`; $("w").innerHTML=`<div class="su-line">${eqLine(l,r,x=>bare(x)?sym:qbox(x.i,F.vars[x.v].n,F.vars[x.v].h))}</div>`; boxes(); dir("Type each number with its unit.");
    act=()=>{ const T={}, raw=x=>I(x.i).value.trim(); let empty=false; L.forEach(x=>{ T[x.i]=split(raw(x)); if(!raw(x)) empty=true; });
      /* every symbol that the typed quantity can stand for, the one of its own box first */
      const can=x=>{ const t=T[x.i]; return t?[x.v,...F.keys.filter(k=>k!==x.v)].flatMap(k=>{ const m=fitsUnit(F.vars[k],t.r,k); return m&&fits(F.vars[k],m===1?t.v:t.v*m)?[{k,m}]:[]; }):[]; }, C=L.map(can);
      let hit=null, unlike=null, n=0; if(!empty&&C.every(c=>c.length)) (function go(i,M){ if(hit||++n>4000) return; if(i<L.length) return C[i].forEach(c=>go(i+1,{...M,[L[i].i]:c})); const K=Object.fromEntries(Object.entries(M).map(([a,c])=>[a,c.k])); if(!same(F,swap(l,K),swap(r,K))) return; /* mL can be L in the whole setup when the answer stays the same */ const V={...F.val}; L.forEach(x=>{ V[M[x.i].k]=T[x.i].v; }); if(near(val(F.sol,V),val(F.sol,F.val),.01)) hit={M,V}; else unlike=unlike||M; })(0,{});
      if(hit){ const Tx=Object.fromEntries(F.keys.map(k=>[k,F.vars[k]])); const own1={}; L.forEach(x=>{ const {k,m}=hit.M[x.i], t=T[x.i], u=m===1?F.vars[k].u:(w=>NAME[w]||NAME[w.toLowerCase()]||w)(t.r.split(/\s+/)[0]); own1[x.i]={...F.vars[k],t:t.t,u}; Tx[k]=own1[x.i]; }); return answer(eqLine(l,r,x=>bare(x)?sym:qty(own1[x.i])),hit.V,Tx); }
      const hint=x=>{ const t=T[x.i], q=F.vars[x.v]; if(!raw(x)) return ""; if(!t) return `Start with a number, and then write its unit. This box needs the ${q.n}.`; const u=fitsUnit(q,t.r,x.v); if(u&&u!==1&&fits(q,t.v*u)) return ""; if(u&&u!==1) return wrongNumber(q,t.v*u,x.v);
        if(q.u==="K"&&!/^Δ/.test(x.v)&&canon(t.r)==="°c1") return `Use kelvins for the ${q.n}, not °C.`; if(!fits(q,t.v)) return wrongNumber(q,t.v,x.v); if(u===null) return `Write the unit after ${numH(t.t)}.`; if(!u) return `${unitH(t.r)} is not the right unit for the ${q.n}.`; return ""; };
      const H=L.map(hint); L.forEach((x,i)=>mark(I(x.i),raw(x)?!H[i]:null)); const h=H.find(Boolean), show=()=>`<span>The setup is:</span> <span class="su-line sm">${own(l,r)}</span>`; if(h) return fail(h,show); if(empty) return say("ask","Fill in every box.");
      const x=L.find(x=>fitsUnit(F.vars[x.v],T[x.i].r,x.v)!==1); if(x) mark(I(x.i),false); fail(x?`${numH(T[x.i].t)} ${unitH(T[x.i].r)} is the right amount, but the units in this setup do not match. Use ${unitH(F.vars[x.v].u)} for the ${F.vars[x.v].n}.`:"Check what you multiply and what you divide.",show); }; focus(I("b0")); }
  const right=(l,r,L,P,T,M)=>{ const V={...F.val}, Tx=Object.fromEntries(F.keys.map(k=>[k,F.vars[k]])); L.forEach(x=>{ const k=M?M[x.i]:x.v; V[k]=P[x.i]; Tx[k]={...F.vars[k],t:T[x.i]}; }); answer(own(l,r,T),V,Tx); };
  const swap=(t,M)=>t.k==="v"?(bare(t)?t:{k:"v",v:M[t.i]}):t.k==="n"?t:{...t,a:swap(t.a,M),b:t.b&&swap(t.b,M)};
  /* two quantities can have the same value, such as 1 proton and 1 neutron. can(x) = the symbols that box x can stand for. The first choice that makes a right setup, or null */
  const match=(l,r,L,can)=>{ const C=L.map(can); let hit=null, n=0; if(C.every(c=>c.length)) (function go(i,M){ if(hit||++n>4000) return; if(i<L.length) return C[i].forEach(k=>go(i+1,{...M,[L[i].i]:k})); if(same(F,swap(l,M),swap(r,M))) hit=M; })(0,{}); return hit; };
  function wrongNumber(q,p,key){ if(p==null) return `Type only the number for the ${q.n}. The unit is already there.`; if(near(-p,q.v)) return `Check the sign of the ${q.n}.`; const w=[...F.keys.map(k=>[k,F.vars[k]]),...F.extra.map(e=>["",e])].find(([k,x])=>k!==key&&fits(x,p)); if(w) return w[1].miss&&!w[0]?w[1].miss:`${numH(w[1].t)} ${unitH(w[1].u||"")} is the ${w[1].n}. This box needs the ${q.n}.`; if(q.miss) return q.miss; const l=Math.log10(Math.abs(p/q.v)); return p&&Math.abs(l)>.5&&near(l,Math.round(l),1e-6)?`Check the decimal point in the ${q.n}.`:`Look for the ${q.n} again.`; }
  function fCards(){ const L=[...leaves(F.l),...leaves(F.r)].filter(x=>!bare(x)); L.forEach((x,i)=>{ x.i="b"+i; }); const K={}; L.forEach((x,i)=>{ K["v"+i]={q:F.vars[x.v],k:x.v}; }); /* a value that is used twice has two cards */ F.extra.forEach((e,i)=>{ K["e"+i]={q:e}; });
    dir(`Drag the cards into the boxes.${F.extra.length?" You won’t need every card.":""}`); cards(eqLine(F.l,F.r,x=>bare(x)?`<span class="su-v">${F.vars[x.v].h}</span>`:zone(x.i)),K,Z=>{ const M={}; for(const x of L){ const c=K[Z[x.i]]; if(!c.k) return c.q.miss||`You don’t need the ${c.q.n}.`; M[x.i]=qtyKey(c.q)===qtyKey(F.vars[x.v])?x.v:c.k; }
      if(!same(F,swap(F.l,M),swap(F.r,M))&&!match(F.l,F.r,L,x=>F.keys.filter(k=>k===M[x.i]||qtyKey(F.vars[k])===qtyKey(F.vars[M[x.i]])))){ const x=L.find(y=>M[y.i]!==y.v), c=F.vars[M[x.i]]; return `The ${c.n} is not in the right place. Find ${c.h} in the equation.`; } return ""; },()=>own(F.l,F.r),Z=>answer(eqLine(F.l,F.r,x=>bare(x)?`<span class="su-v">${F.vars[x.v].h}</span>`:qty(K[Z[x.i]].q)))); }
  const qtyKey=q=>q.v+"|"+(q.u||"")+"|"+(q.s||"");
  /* ---- one empty line for the whole setup ----
     Students type the equation with symbols, with numbers, or both with equal signs between them. The answer can be on the same line */
  const tip=(...a)=>`<p class="su-tip">${a.filter(Boolean).join(" ")}</p>`;
  function typeLine(label,reader,tips){ const w=$("w"); w.innerHTML='<div data-u="ty"></div>'+tip(...tips); return phase.line=A.MATHLINE.line($("ty"),{label,read:reader,onInput:()=>{ if($("m").className!=="su-m") say("",""); st.line=phase.line.value; tell(); },onEnter:()=>act&&act()}); }
  const nu=u=>String(u||"").toLowerCase().replace(/[\s·•⋅*()^]/g,"").replace(/⁻/g,"-").replace(/[²³]/g,c=>SUP[c]).replace(/\/(.*)$/,(m,x)=>"/"+x.replace(/\//g,""));
  /* is this unit right for this quantity? A change in temperature is the same number in K and °C */
  const unitOk=(q,r,k)=>{ if(!r) return true; if(/^[Mm]$/.test(q.u)&&/^[Mm]$/.test(r)) return q.u===r; /* M is molarity and m is molality */ const a=nu(q.u), b=nu(NAME[r]||NAME[r.toLowerCase()]||r); return a===b||(/^Δ/.test(k)||/\/.*k$/.test(a))&&/(°c|°|c)$/.test(b)&&a.replace(/k$/,"")===b.replace(/(°c|°|c)$/,""); };
  /* the typed numbers as symbols of the formula. A number can be the same as two symbols, so every way is tried */
  const swapQ=(t,W)=>t.k==="q"?W.get(t.q):t.k==="v"||t.k==="n"?t:{...t,a:swapQ(t.a,W),b:t.b&&swapQ(t.b,W)}, leavesQ=(t,o=[])=>{ if(t.k==="q"||t.k==="v") o.push(t); else if(t.k!=="n"){ leavesQ(t.a,o); t.b&&leavesQ(t.b,o); } return o; };
  function write(){ const names={}; F.all.forEach(k=>{ const q=F.vars[k]; names[k]={h:q.h,names:[q.h,...[].concat(q.type||[]),...(plain(q.n).length>3?[plain(q.n)]:[]),...(!o.vars[k].h?[k]:[])]}; });
    const rd=A.MATHLINE.reader({vars:names,units:[...new Set([...F.all.map(k=>F.vars[k].u),...F.extra.map(e=>e.u)])].filter(Boolean)}), big=F.all.map(k=>F.vars[k].h).find(h=>/^Δ/.test(h)); const kinds=(f=>f(F.l)+f(F.r))(function f(t){ return /^[vn]$/.test(t.k)?"":t.k+f(t.a)+(t.b?f(t.b):""); }); let wrote=!!o.eqGiven, line;
    const start=()=>{ line=typeLine("Your equation",rd,[big&&`Type <b>delta ${plain(big)[1]}</b> for Δ${plain(big)[1]}.`,/[*/]/.test(kinds)&&"Type <b>/</b> to make a fraction.",/root/.test(kinds)&&"Type <b>sqrt</b> for √."]); dir(wrote?(o.eqGiven?"Type the equation with the numbers and units.":'<b class="su-yes">Your equation is right.</b> Now type it with the numbers and units.'):"Type the equation that uses all of these symbols."); line.focus(); };
    const shown=()=>wrote?`<span>The setup is:</span> <span class="su-line sm">${own(F.l,F.r)}</span>`:`<span>The equation can be:</span> <span class="su-line sm">${F.html()}</span>`;
    act=()=>{ const raw=line.value, R=rd(raw), no=(t,at,soft)=>{ line.wrong(at||null); fail(t,shown,soft); }; if(!raw.trim()) return say("ask",wrote?"Type the setup with the numbers first.":"Type your equation first.");
      /* |a − b| is a − b or b − a, whichever is positive with the numbers of this problem */
      const num1=t=>t.k==="q"?read(t.q.t):t.k==="v"?(F.vars[t.v]||{}).v:t.k==="n"?t.n:t.k==="f"?NaN:val({...t,a:{k:"n",n:num1(t.a)},b:t.b&&{k:"n",n:num1(t.b)}},{}), noAbs=t=>{ if(!t||t.err||/^[qvnw]$/.test(t.k)) return t; if(t.k==="f"&&t.f==="sqrt"&&/root/.test(kinds)) return {...t,k:"root",n:2,a:noAbs(t.a)}; if(t.k!=="f"||t.f!=="abs") return t.b?{...t,a:noAbs(t.a),b:noAbs(t.b)}:{...t,a:noAbs(t.a)}; const u=noAbs(t.a); return num1(u)<0?(u.k==="-"?{...u,a:u.b,b:u.a}:{k:"-",a:{k:"n",n:0,t:""},b:u}):u; }, func=t=>t&&(t.k==="f"||t.a&&func(t.a)||t.b&&func(t.b));
      const T=R.trees().map(noAbs), e=T.find(t=>t.err); if(!e&&T.some(func)) return no("This problem does not need a log or a square root.",null,1); if(e){ const w=raw.slice(e.s,e.e).trim(), x=e.err==="word"&&(o.wrong||[]).find(x=>x[0].test(w)); if(x) return no(x[1],[e.s,e.e]); if(e.err==="word") return no(`“${esc(w)}” is not one of the symbols in the list.`,[e.s,e.e]); return no(e.err==="bracket"?"Check your parentheses.":"Something is missing. Check your signs, fractions and parentheses.",[e.s,e.e],1); }
      const isQ=t=>t.k==="q", lone=t=>t.k==="v"&&t.v===F.find, end=T[T.length-1], left=T.slice(0,-1), hasFind=t=>leavesQ(t).some(x=>x.k==="v"&&x.v===F.find), nums=t=>leavesQ(t).some(isQ)&&!(t.k==="q");
      /* "= −2470 J" at the end is the answer */ const isAns=isQ(end)&&left.length>0&&(left.length>1?left.some(lone)||!left.some(hasFind):!hasFind(left[0]));
      const body=isAns?left:T; if(isQ(end)&&T.length===2&&lone(T[0])) return no("Type the setup too, not only the answer.",null,1);
      if(body.length===1&&(!nums(body[0])||hasFind(body[0]))) return no("An equation needs an equal sign.",null,1);
      const pairs=body.length===1?[[{k:"v",v:F.find},body[0]]]:body.slice(1).map(t=>[body[0],t]); let got=null, eq=null;
      for(const [l,r] of pairs){ const Lv=[...leavesQ(l),...leavesQ(r)], qs=Lv.filter(isQ), vs=Lv.filter(x=>x.k==="v").map(x=>x.v), consts=x=>!x.q.r&&!F.keys.some(k=>fits(F.vars[k],read(x.q.t)));
        if(!qs.some(x=>!consts(x))&&vs.filter(v=>v!==F.find).length){ const s=t=>t.k==="q"?{k:"n",n:read(t.q.t),t:t.q.t}:t.k==="v"||t.k==="n"?t:{...t,a:s(t.a),b:t.b&&s(t.b)}, L2=s(l), R2=s(r), m=[F.find,...F.keys].find(k=>!vs.includes(k)); if(m) return no(`Your equation does not have the ${F.vars[m].n}, ${F.vars[m].h}.`); if(!same(F,L2,R2)) return no(o.pair||"All of the symbols are there, but the equation is not true. Check what you multiply and what you divide."); eq=[L2,R2]; continue; }
        if(!vs.includes(F.find)) return no(`Your setup needs ${F.vars[F.find].h}, because that is what you are finding.`); const sym=vs.find(v=>v!==F.find); if(sym) return no(`Type the number for the ${F.vars[sym].n} in place of ${F.vars[sym].h}.`,(x=>[x.s,x.e])(Lv.find(x=>x.v===sym)),1);
        const C=[]; for(const x of qs){ const p=read(x.q.t), at=[x.q.s,x.q.e], c=F.keys.filter(k=>fits(F.vars[k],p)).map(k=>({k,s:1})).concat(F.keys.filter(k=>p&&fits(F.vars[k],-p)).map(k=>({k,s:-1}))); if(!x.q.r&&leaves(F.l).length+leaves(F.r).length&&hasConst(p)) c.push({n:p});
          if(!c.length){ const ex=F.extra.find(z=>fits(z,p)); if(ex) return no(ex.miss||`You don’t need the ${ex.n}.`,at); const same1=F.keys.filter(k=>x.q.r&&unitOk(F.vars[k],x.q.r,k)), z=same1.length===1?same1[0]:F.keys.filter(k=>!qs.some(y=>fits(F.vars[k],read(y.q.t)))).length===1?F.keys.find(k=>!qs.some(y=>fits(F.vars[k],read(y.q.t)))):null; return no(z?wrongNumber(F.vars[z],p,z):`${numH(x.q.t)} is not one of the numbers in this problem.`,at); }
          const okU=c.filter(z=>z.n!=null||unitOk(F.vars[z.k],x.q.r,z.k)); if(!okU.length) return no(`Check the unit after ${numH(x.q.t)}. The ${F.vars[c[0].k].n} is in ${unitH(F.vars[c[0].k].u||"")}.`,at); C.push(okU); }
        const miss1=F.keys.find(k=>!C.some(c=>c.some(z=>z.k===k))); if(miss1) return no(`Your setup does not have the ${F.vars[miss1].n}.`);
        let hit=null, n=0; const go=(i,W)=>{ if(hit||++n>4000) return; if(i<qs.length) return C[i].forEach(z=>{ const lf={k:"v",v:z.k,t:qs[i].q.t}; W.set(qs[i].q,z.n!=null?{k:"n",n:z.n,t:qs[i].q.t}:z.s<0?{k:"-",a:{k:"n",n:0,t:""},b:{k:"v",v:z.k}}:lf); go(i+1,W); }); if(same(F,swapQ(l,W),swapQ(r,W))) hit=new Map(W); }; go(0,new Map());
        if(!hit){ const flip=qs.find(x=>{ const p=read(x.q.t); return !F.keys.some(k=>fits(F.vars[k],p))&&F.keys.some(k=>fits(F.vars[k],-p)); }); return no(flip?`Check the sign of the ${F.vars[F.keys.find(k=>fits(F.vars[k],-read(flip.q.t)))].n}.`:o.pair||"All of the numbers are there, but the setup is not right. Check what you multiply and what you divide.",flip&&[flip.q.s,flip.q.e]); }
        got={l,r,hit}; }
      if(!got&&isAns) return no("Type the setup with the numbers too, not only the answer.",null,1);
      if(eq&&!got||eq&&!wrote){ if(!wrote){ wrote=true; st.eq=raw; st.line=""; const leaf=x=>`<span class="su-v">${F.vars[x.v].h}</span>`; box.querySelector(".su-top").insertAdjacentHTML("afterbegin",`<div class="su-f">${eqH(draw(eq[0],leaf),draw(eq[1],leaf),brief(eq[0]))}</div>`); } if(!got){ clear(); say("",""); start(); tell(); return; } st.line=raw; }
      /* the setup in the student’s own numbers and order */
      const V={...F.val}, Tx=Object.fromEntries(F.keys.map(k=>[k,F.vars[k]])), W=new Map(); got.hit.forEach((x,q)=>{ if(x.k==="n") return W.set(q,x); const neg=x.k==="-", k=neg?x.b.v:x.v; V[k]=read(q.t)*(neg?-1:1); Tx[k]={...F.vars[k],t:neg?String(-read(q.t)):q.t}; W.set(q,{k:"v",v:k,t:q.t}); });
      const l=swapQ(got.l,W), r=swapQ(got.r,W); F.leftAlone=l.k==="v"&&bare(l); const q=isAns?end.q:null, wu=q&&q.r&&!unitOk(F.vars[F.find],q.r,F.find);
      answer(eqLine(l,r,x=>bare(x)?`<span class="su-v">${F.vars[x.v].h}</span>`:qty(F.vars[x.v],{t:x.t})),V,Tx,q&&{t:q.t,r:q.r,wrong:wu?`The setup is right. Check the unit of your answer. The ${F.vars[F.find].n} is in ${unitH(F.vars[F.find].u)}.`:""}); };
    start(); }
  /* a number that belongs to the formula itself, such as 100 in a percent */
  const hasConst=p=>{ const f=t=>t.k==="n"?near(t.n,p):t.k==="v"?false:t.k==="^"?f(t.a):f(t.a)||f(t.b); return f(F.l)||f(F.r); };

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
  const uw=q=>`${unitH(q.u==="day"&&q.t!=null&&read(q.t)!==1?"days":q.u||"")}${q.s?" "+chem(q.s):""}`;
  /* the setup is right. The student's own numbers go into the answer */
  function finish(st,fs,typedAns){ const V={}, T={}; const tops=[st[0],...fs.map(f=>f[0])], bots=[...(st[1]?[st[1]]:[]),...fs.map(f=>f[1])]; F.sol=F.build(tops,bots,F.vars,V); Object.assign(F.val,V); answer(chainLine(st,fs),V,F.vars,typedAns); }
  function cCards(){ const K={}, add=(k,q,x)=>{ K[k]={q,x}; }; F.start.forEach((q,i)=>add("s"+i,q)); F.factors.forEach((f,i)=>{ add("t"+i,f[0]); add("b"+i,f[1]); }); F.extra.forEach((q,i)=>add("e"+i,q,1)); dir(`Drag the cards into the boxes so that only <b>${wantW()}</b> is left.${F.extra.length?" You won’t need every card.":""}`);
    cards(group(F.start[1]?frac(zone("s0"),zone("s1")):zone("s0"))+F.factors.map((f,i)=>group(factorH(zone("t"+i),zone("b"+i)))).join("")+ask(),K,Z=>{ const top=["s0",...F.factors.map((f,i)=>"t"+i)].map(k=>K[Z[k]]), bot=[...(F.start[1]?["s1"]:[]),...F.factors.map((f,i)=>"b"+i)].map(k=>K[Z[k]]), x=[...top,...bot].find(c=>c.x); if(x) return x.q.miss||`You don’t need ${numH(x.q.t)} ${uw(x.q)} here.`;
      const key=a=>a.map(qtyKey).sort().join(";"), T0=[F.start[0],...F.factors.map(f=>f[0])], B0=[...(F.start[1]?[F.start[1]]:[]),...F.factors.map(f=>f[1])]; if(key(top.map(c=>c.q))===key(T0)&&key(bot.map(c=>c.q))===key(B0)) return ""; if(bot.some(c=>qtyKey(c.q)===qtyKey(F.start[0]))) return `Start with ${numH(F.start[0].t)} ${uw(F.start[0])} on top.`; return unitHint(top.map(c=>c.q),bot.map(c=>c.q)); },model,Z=>{ const q=k=>K[Z[k]].q; finish(F.start.map((x,i)=>q("s"+i)),F.factors.map((f,i)=>[q("t"+i),q("b"+i)])); }); }
  const ask=()=>`<span class="su-an">${op("=")}<span class="su-n su-qm">?</span>${unitOf()}</span>`, wantW=()=>uw(F.want)+(F.want.per?`/${uw(F.want.per)}`:"");
  function unitHint(t,b){ const {left}=cancel(t,b), W=F.want, P=W.per, lt=left.t.filter(q=>id(q)!==id(W)), lb=left.b.filter(q=>!P||id(q)!==id(P)), twice=(a,where,other)=>{ const q=a.find((x,i)=>a.findIndex(y=>id(y)===id(x))!==i); return q?`${uw(q)} is on the ${where} twice, so it does not cancel. Put one of them on the ${other}.`:""; };
    return twice(lt,"top","bottom")||(left.b.some(q=>id(q)===id(W))?`The answer is in ${wantW()}, so ${uw(W)} must be on the top.`:"")||(P&&left.t.some(q=>id(q)===id(P))?`The answer is in ${wantW()}, so ${uw(P)} must be on the bottom.`:"")||twice(lb,"bottom","top")||(lt[0]?`${uw(lt[0])} does not cancel. It must also be on the bottom.`:lb[0]?`${uw(lb[0])} does not cancel. It must also be on the top.`:left.t.length!==1?`The answer is in ${wantW()}. ${uw(W)} must be on the top once.`:"Check each conversion factor. Its top and bottom must be equal amounts."); }
  /* ---- what students write themselves, on the line or in the boxes ---- */
  const knownQ=()=>[...F.start,...F.factors.flat(),...F.facts.flat(),...F.extra,F.want,...(F.want.per?[F.want.per]:[])], span=q=>[q.at0,q.at1];
  /* is the unit there, and is it one of this problem? at0 and at1 are the place of the quantity */
  const fixQ=(x,part,known,halt)=>{ const at=[x.s,x.e], q=part; q.at0=x.s; q.at1=x.e; if(q.odd){ halt(at,q.s?`“${esc(q.s)}” is not a unit that this problem uses.`:`Write a unit after ${numH(x.t)}.`,!q.s); return q; } if(q.odds){ halt(at,`“${esc(q.s)}” is not in this problem. Check the substance.`); return q; } const pos=[...new Set(known.filter(k=>k.u===q.u&&k.s).map(k=>k.s))]; if(!q.s&&pos.length&&!known.some(k=>k.u===q.u&&!k.s)){ if(pos.length>1) halt(at,`Write the substance too: ${pos.slice(0,2).map(s=>`${unitH(q.u)} ${chem(s)}`).join(" or ")}.`,1); else q.s=pos[0]; } return q; };
  /* the tops, the bottoms and the fractions, in any order. no(place, hint) says what is wrong */
  function judge(tops,bots,pairs,no,known,ans){
      /* what the student starts with */
      const st1=F.start.map((q,i)=>(i?bots:tops).find(g=>id(q)===id(g)&&fits(q,g.v))); for(let i=0;i<st1.length;i++) if(!st1[i]){ const q=F.start[i], g=(i?bots:tops).find(g=>id(g)===id(q)&&!pairs.some(p=>p.includes(g)))||(i?null:tops[0]), other=(i?tops:bots).find(g=>id(q)===id(g)&&fits(q,g.v)); return no(other?span(other):g?span(g):null,other?`Put ${numH(q.t)} ${uw(q)} on the ${i?"bottom":"top"}.`:q.miss||(g&&id(g)===id(q)?`Check the number that you start with, in ${uw(q)}.`:`Start with the ${q.n||"amount that you know"}, in ${uw(q)}.`)); }
      const rT=tops.filter(q=>!st1.includes(q)), rB=bots.filter(q=>!st1.includes(q)); if(!rT.length&&!rB.length) return no(null,"Now multiply by a conversion factor. Type it as a fraction.",1);
      const metric=(a,b)=>a.s.toLowerCase()===b.s.toLowerCase()&&a.u!==b.u&&MET.find(t=>t[a.u]&&t[b.u]), factOf=(a,b)=>[...F.factors,...F.facts].map(f=>id(f[0])===id(a)&&id(f[1])===id(b)?f:id(f[1])===id(a)&&id(f[0])===id(b)?[f[1],f[0]]:null).find(Boolean), okPair=(a,b)=>{ const f=factOf(a,b), m=!f&&metric(a,b); return f?truth(f,a.v/b.v):m?near(a.v*m[a.u],b.v*m[b.u],1e-6):false; };
      /* the tops and bottoms can stand in any order */
      const join=(i,free)=>{ if(i===rT.length) return []; for(const b of free) if(okPair(rT[i],b)){ const more=join(i+1,free.filter(x=>x!==b)); if(more) return [[rT[i],b],...more]; } return null; }, fx=rT.length===rB.length&&rT.length<8?join(0,rB):null;
      if(!fx){ const P=pairs.filter(p=>!p.some(q=>st1.includes(q))), lost=[...rT,...rB].filter(q=>!P.some(p=>p.includes(q))), all=[...P,...(lost.length===2&&rT.includes(lost[0])&&rB.includes(lost[1])?[lost]:[])];
        for(const [a,b] of all){ if(okPair(a,b)) continue; const at=[Math.min(a.at0,b.at0),Math.max(a.at1,b.at1)]; if(id(a)===id(b)) return no(at,`The top and bottom are both in ${uw(a)}. A conversion factor changes one unit into another.`); const f=factOf(a,b), m=!f&&metric(a,b), w=!f&&!m&&F.extra.find(x=>[a,b].some(q=>id(q)===id(x)&&fits(x,q.v))); if(w&&w.miss) return no(at,w.miss); if(!f&&!m) return no(at,`You can’t go from ${uw(b)} to ${uw(a)} in one step here. Look for a unit between them.`); const mi=f&&!truth(f,b.v/a.v)&&(f[0].miss||f[1].miss); if(mi) return no(at,mi); return no(at,`${numH(a.t)} ${uw(a)} is not equal to ${numH(b.t)} ${uw(b)}. Check the numbers.`); }
        const q=lost.find(q=>!st1.includes(q)); return no(q?span(q):null,q?`What is ${numH(q.t)} ${uw(q)} equal to? Write that amount on the ${rT.includes(q)?"bottom":"top"} of the fraction.`:unitHint(tops,bots)); }
      const {left}=cancel(tops,bots), W2=F.want, P2=W2.per, good=left.t.length===1&&id(left.t[0])===id(W2)&&(P2?left.b.length===1&&id(left.b[0])===id(P2):!left.b.length); if(!good) return no(null,unitHint(tops,bots));
      const known2=q=>known.find(k=>id(k)===id(q)&&near(k.v,q.v)); finish(st1.map((q,i)=>({...F.start[i],t:q.t,v:q.v})),fx.map(f=>f.map(q=>({...norm({t:q.t,u:q.u,s:q.s},1),...(known2(q)?{exact:known2(q).exact}:{})}))),ans); }
  /* the unit of the answer, or "" when it is right */
  function chainUnit(q,known){ const W2=F.want, P2=W2.per; if(!q.r) return `Write the unit after ${numH(q.t)}.`; const c=q.r.indexOf("/"), a=typed(q.t+" "+(c<0?q.r:q.r.slice(0,c)),known), b=c<0?null:typed("1 "+q.r.slice(c+1),known); return !a||a.u!==W2.u||a.s&&W2.s&&id(a)!==id(W2)||!!b!==!!P2||b&&b.u!==P2.u?`Check the unit of your answer. It should be in ${wantW()}.`:""; }
  const ansUnit=q=>{ if(chain){ const t=chainUnit(q,knownQ()); return t&&{t}; } const w=F.vars[F.find], u=fitsUnit(w,q.r,F.find); return u===1?"":{t:u===null?`Write the unit after ${numH(q.t)}.`:`Check the unit of your answer. The ${w.n} is in ${unitH(w.u)}.`}; };
  /* every number with its unit, in the outline */
  function cBlanks(){ const known=knownQ(), nm=(i,w)=>`${w} of conversion factor ${i+1}`, ks=["s0",...(F.start[1]?["s1"]:[]),...F.factors.flatMap((f,i)=>["t"+i,"b"+i])], subst=known.some(q=>q.s); $("w").innerHTML=`<div class="su-line">${group(F.start[1]?frac(qbox("s0","Top of the amount that you start with"),qbox("s1","Bottom of the amount that you start with")):qbox("s0","Amount that you start with"))}${F.factors.map((f,i)=>group(factorH(qbox("t"+i,nm(i,"Top")),qbox("b"+i,nm(i,"Bottom"))))).join("")}<span class="su-an">${op("=")}<span class="su-n su-qm">?</span></span></div>`; boxes(); dir(`Type a number with its unit${subst?" and substance":""} in every box so that only <b>${wantW()}</b> is left.`);
    act=()=>{ const E=ks.map(I), no=(at,t,soft)=>{ E.forEach((e,i)=>mark(e,at&&i>=at[0]&&i<=at[1]?false:null)); fail(t,showSetup,soft); }, Q={}; let stop=null; const halt=(at,t)=>{ stop=stop||[at,t]; };
      ks.forEach((k,i)=>{ const raw=E[i].value.trim(), at=[i,i], q=split(raw); if(!raw) return; if(!q) return halt(at,"Start with a number, and then write its unit."); if(/\//.test(q.r)&&!known.some(x=>nu(x.u)===nu(q.r))) return halt(at,"Write one number with one unit in each box. The line of the fraction takes the place of the /."); Q[k]=fixQ({s:i,e:i,t:q.t},typed(q.t+" "+q.r,known),known,halt); }); if(stop) return no(...stop); if(E.some(e=>!e.value.trim())) return say("ask","Fill in every box.");
      judge([Q.s0,...F.factors.map((f,i)=>Q["t"+i])],[...(F.start[1]?[Q.s1]:[]),...F.factors.map((f,i)=>Q["b"+i])],F.factors.map((f,i)=>[Q["t"+i],Q["b"+i]]),no,known); }; focus(I("s0")); }
  /* from scratch: the whole setup on one line, such as 5.40 g Al x (1 mol Al/26.98 g Al). The answer can follow an equal sign */
  function cWrite(){ const known=knownQ(), subst=new Set(known.map(q=>q.s).filter(Boolean)), rd=A.MATHLINE.reader({chain:true}), line=typeLine("Your setup",rd,["Type <b>/</b> to make a fraction."]);
    dir(`Type the whole setup so that only <b>${wantW()}</b> is left. Write the unit${subst.size?" and substance":""} after every number.`); line.focus();
    act=()=>{ const raw=line.value, R=rd(raw), no=(at,t,soft)=>{ line.wrong(at); fail(t,showSetup,soft); }; if(!raw.trim()) return say("ask","Type your setup first."); const T=R.trees(), e=T.find(t=>t.err);
      if(e){ const w=raw.slice(e.s,e.e).trim(); return no([e.s,e.e],e.err==="word"?`Start each part with a number, such as ${numH(F.start[0].t)} ${uw(F.start[0])}.`:e.err==="bracket"?"Check your parentheses.":"Something is missing. Check your fractions and parentheses.",e.err!=="word"); } if(T.length>2) return no(null,"Use only one equal sign.",1); if(T[1]&&T[1].k!=="q") return no(null,"Only the answer goes after the equal sign.",1);
      const tops=[], bots=[], pairs=[]; let stop=null; const halt=(at,t,soft)=>{ stop=stop||[at,t,soft]; };
      /* a number with its unit. 26.98 g/mol is 26.98 g on the top and 1 mol on the bottom */
      const quant=(t,r)=>{ const q=typed(t+" "+r,known); return q; };
      const leaf=x=>{ const cut=x.r.indexOf("/"), whole=cut<0||known.some(k=>nu(k.u)===nu(x.r)); return whole?[fixQ(x,quant(x.t,x.r),known,halt)]:[fixQ(x,quant(x.t,x.r.slice(0,cut)),known,halt),fixQ(x,quant("1",x.r.slice(cut+1).replace(/[()]/g,"")),known,halt)]; };
      const walk=(t,up)=>{ if(stop) return; if(t.k==="q"){ const [a,b]=leaf(t.q); (up?tops:bots).push(a); if(b){ (up?bots:tops).push(b); pairs.push(up?[a,b]:[b,a]); } return; } if(t.k==="*"){ walk(t.a,up); walk(t.b,up); return; } if(t.k==="/"){ const n=[tops.length,bots.length]; walk(t.a,up); walk(t.b,!up); if(t.a.k==="q"&&t.b.k==="q"&&tops.length===n[0]+1&&bots.length===n[1]+1) pairs.push([tops[n[0]],bots[n[1]]]); return; } halt(null,"This setup only needs multiplying and dividing."); };
      walk(T[0],true); if(stop) return no(...stop); const first=T[0].k==="q"&&tops.length===1&&!bots.length;
      const z=T[1]&&T[1].q; let ans=null; if(z){ ans={t:z.t,r:z.r}; const t=z.r&&chainUnit(z,known); if(t) ans.wrong="The setup is right. "+t; }
      judge(tops,bots,pairs,no,known,ans); }; }

  /* ================= cards =================
     drag with a mouse or a finger, or click a card and then a box, or use Tab and Enter. The boxes are never highlighted for the student */
  const zone=k=>`<span class="su-z" data-z="${k}"></span>`;
  function cards(line,K,check,show,done){ const Z={}; let pick=null, g=null; const W=$("w"), tray=$("tray"), order=mix(Object.keys(K),o.title||F.seed); tray.className="su-tray"; tray.dataset.z="_"; tray.setAttribute("aria-label","Cards"); W.innerHTML=`<div class="su-line">${line}</div>`; W.querySelectorAll("[data-z]").forEach(z=>{ Z[z.dataset.z]=null; z.tabIndex=0; z.setAttribute("role","button"); });
    const card=k=>`<button type="button" class="su-c${pick===k?" sel":""}" data-cd="${k}" aria-pressed="${pick===k}">${qty(K[k].q,C)}</button>`;
    const paint=f=>{ W.querySelectorAll("[data-z]").forEach((z,i)=>{ const k=Z[z.dataset.z]; z.innerHTML=k?card(k):""; z.classList.toggle("full",!!k); z.setAttribute("aria-label",`Box ${i+1}${k?": "+plain(qty(K[k].q)):", empty"}`); }); const used=Object.values(Z); tray.innerHTML=order.filter(k=>!used.includes(k)).map(card).join("")||'<span class="su-none">All of the cards are in the setup.</span>'; if(f){ const e=box.querySelector(f); e&&e.focus({preventScroll:true}); } };
    const keep=()=>{ st.cards=Object.fromEntries(Object.entries(Z).filter(([,k])=>k)); tell(); }; phase.cards=m=>{ Object.entries(m).forEach(([z,k])=>{ if(own2(Z,z)&&own2(K,k)&&!Object.values(Z).includes(k)) Z[z]=k; }); paint(); keep(); };
    /* a card that lands on a full box trades places with the card there */
    const put=(k,z,f)=>{ const from=Object.keys(Z).find(n=>Z[n]===k); if(from) Z[from]=null; if(z!=="_"){ if(Z[z]&&from&&from!==z) Z[from]=Z[z]; Z[z]=k; } pick=null; say("",""); paint(f); keep(); };
    const at=(x,y)=>{ const e=document.elementFromPoint(x,y), z=e&&e.closest("[data-z]"); if(z&&box.contains(z)&&z.dataset.z!=="_") return z; let best=null, d0=24; W.querySelectorAll("[data-z]").forEach(q=>{ const r=q.getBoundingClientRect(), d=Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom)); if(d<d0){ d0=d; best=q; } }); return best||(z&&box.contains(z)?z:null); };
    const hot=z=>W.querySelectorAll(".su-z").forEach(e=>e.classList.toggle("over",e===z)), stop=()=>{ removeEventListener("pointermove",move); removeEventListener("pointerup",up); removeEventListener("pointercancel",up); };
    const move=e=>{ if(!g||e.pointerId!==g.id) return; if(!g.gh){ if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<6) return; g.gh=g.c.cloneNode(true); g.gh.className="su-c su-gh"; g.gh.removeAttribute("data-cd"); g.gh.style.width=g.w+"px"; const hold=el("su su-hold"); hold.append(g.gh); if(o.colors) hold.classList.add("col"); (box.closest("dialog,.lab-b")||document.body).append(hold); g.hold=hold; g.c.classList.add("away"); } g.gh.style.left=e.clientX-g.dx+"px"; g.gh.style.top=e.clientY-g.dy+"px"; const z=at(e.clientX,e.clientY); hot(z); };
    const up=e=>{ if(!g||e.pointerId!==g.id) return; const q=g; g=null; stop(); if(q.hold) q.hold.remove(); q.c.classList.remove("away"); hot(null); if(e.type==="pointercancel") return; if(q.gh){ const z=at(e.clientX,e.clientY); put(q.k,z?z.dataset.z:"_"); skip=true; setTimeout(()=>{ skip=false; },0); } }; let skip=false;
    const down=e=>{ const c=e.target.closest("[data-cd]"); if(!c||g||e.button>0) return; const r=c.getBoundingClientRect(); g={k:c.dataset.cd,id:e.pointerId,x:e.clientX,y:e.clientY,dx:e.clientX-r.left,dy:e.clientY-r.top,w:r.width,c}; if(e.pointerType==="mouse") e.preventDefault(); addEventListener("pointermove",move); addEventListener("pointerup",up); addEventListener("pointercancel",up); };
    const click=e=>{ if(skip) return; const c=e.target.closest("[data-cd]"), z=e.target.closest("[data-z]"); if(c){ const k=c.dataset.cd; if(pick&&pick!==k&&z&&z.dataset.z!=="_") return put(pick,z.dataset.z); pick=pick===k?null:k; return paint(`[data-cd="${k}"]`); } if(z&&pick) put(pick,z.dataset.z,z.dataset.z==="_"?null:`[data-z="${z.dataset.z}"]`); };
    const key=e=>{ if((e.key==="Enter"||e.key===" ")&&e.target.matches(".su-z")&&pick){ e.preventDefault(); put(pick,e.target.dataset.z,`[data-z="${e.target.dataset.z}"]`); } else if((e.key==="Delete"||e.key==="Backspace"||e.key==="Escape")&&e.target.closest("[data-cd]")){ const k=e.target.closest("[data-cd]").dataset.cd; e.preventDefault(); pick=null; if(e.key==="Escape") paint(`[data-cd="${k}"]`); else put(k,"_",`[data-cd="${k}"]`); } };
    const H=[["pointerdown",down],["click",click],["keydown",key]]; H.forEach(([t,f])=>box.addEventListener(t,f)); paint();
    act=()=>{ const n=Object.values(Z).filter(Boolean).length; if(!n) return say("ask","Drag the cards into the boxes first."); if(n<Object.keys(Z).length) return say("ask","Put a card in every box."); const h=check(Z); if(h) return fail(h,()=>`<span>The setup can be:</span> <span class="su-line sm">${show()}</span>`); H.forEach(([t,f])=>box.removeEventListener(t,f)); stop(); done(Z); }; }

  if(chain) ({numbers:cNumbers,blanks:cBlanks,cards:cCards,write:cWrite})[help](); else if(help==="numbers") numbers(F.l,F.r); else if(blanks) fBlanks(); else if(help==="cards") fCards(); else write();
  /* work from before: the same steps are taken again, without calling done or onChange. Anything that doesn't fit this calculation is left out */
  const back=q=>{ const str=x=>typeof x==="string"?x:"", put=(k,t)=>{ const e=/^\w+$/.test(k)&&I(k); if(e&&str(t)){ e.value=t; e.dispatchEvent(new Event("input",{bubbles:true})); pretty(e); } }, go=()=>act&&act(), type=t=>{ phase.line.set(t); st.line=t; };
    if(help==="write"){ if(str(q.eq)){ type(q.eq); go(); } if(!box.classList.contains("set")) type(st.eq||!q.eq?str(q.line):q.eq); } else if(help==="cards") phase.cards(q.cards||{}); else Object.entries(q.boxes||{}).forEach(([k,t])=>k!=="z"&&put(k,t));
    if(q.set&&!box.classList.contains("set")) go(); const open=box.classList.contains("set"); if(open&&!finished){ I("z").value=""; put("z",q.ans); if(q.done) go(); }
    if(!finished){ say("",""); $("show").className=""; $("show").innerHTML=""; inputs().forEach(e=>mark(e,null)); st.miss=miss=!!q.set===open&&q.miss>0?Math.min(99,Math.floor(q.miss)):0; help3(); } };
  if(o.state&&typeof o.state==="object"&&o.state.help===help){ busy=true; try{ back(copyOf(o.state)); } finally{ busy=false; } }
  return {el:box,get done(){ return finished; },get value(){ return value; },get state(){ return copyOf(st); }}; };
/* the cards are in the same mixed order every time */
const mix=(a,seed)=>{ let h=7; for(const c of String(seed)) h=(h*31+c.charCodeAt(0))>>>0; return a.map(k=>{ h=(h*1103515245+12345)>>>0; return [h>>>8,k]; }).sort((x,y)=>x[0]-y[0]).map(x=>x[1]); };

function formulaOf(o){ const vars={}; Object.keys(o.vars).forEach(k=>{ const q=o.vars[k]; vars[k]={n:k,...(q.t!=null?norm(q):q),h:q.h||symH(k)}; }); const p=S.parse(o.formula,vars); if(!p.l||!p.r) throw new Error("AS.SETUP can't read the formula "+o.formula); const keys=[...new Set([...leaves(p.l),...leaves(p.r)].map(x=>x.v))].filter(k=>k!==o.find), F={vars,all:[...new Set([...leaves(p.l),...leaves(p.r)].map(x=>x.v))],l:p.l,r:p.r,keys,find:o.find,seed:o.formula,ops:o.formula,extra:(o.extra||[]).map(e=>norm(e))}; keys.forEach(k=>{ if(vars[k].v==null) throw new Error("AS.SETUP needs a number for "+k); }); F.sol=solve(p.l,p.r,o.find); F.val=Object.fromEntries(keys.map(k=>[k,vars[k].v])); F.alone=F.leftAlone=p.l.k==="v"&&p.l.v===o.find; F.html=()=>{ const leaf=x=>`<span class="su-v">${vars[x.v].h}</span>`; return eqH(draw(p.l,leaf),draw(p.r,leaf),p.l.k==="v"&&plain(vars[p.l.v].h).length<7); };
  const t=parts(F.sol); F.hint=F.alone?(t.t.length+t.b.length===1?"Add and subtract again. Check each sign.":t.b.length?t.t.length+t.b.length===2&&[...t.t,...t.b].every(x=>x.k==="v")?"Divide the number on the top by the number on the bottom.":"Do the top and the bottom first. Then divide.":"Multiply the numbers again. Keep the sign."):`Get ${vars[o.find].h} alone first. Then use your calculator.`; return F; }
function chainOf(o){ const start=[].concat(o.start).map((q,i)=>norm(q,i===1)), factors=o.factors.map(f=>f.map(q=>norm(q,1))), F={start,factors,facts:(o.facts||[]).map(f=>f.map(q=>norm(q,1))),extra:(o.extra||[]).map(q=>norm(q,1)),want:o.want,vars:{},val:{},seed:o.start.t||o.want.u};
  /* the line as a tree, so that the answer is checked the same way as a formula */
  F.build=(tops,bots,Q,V)=>{ const mk=(a,p)=>a.map((q,i)=>{ const k=p+i; Q[k]=q; V[k]=q.v; return {k:"v",v:k}; }), t=mk(tops,"t"), b=mk(bots,"b"), m=a=>a.reduce((x,y)=>({k:"*",a:x,b:y})); return b.length?{k:"/",a:m(t),b:m(b)}:m(t); };
  F.sol=F.build([start[0],...factors.map(f=>f[0])],[...(start[1]?[start[1]]:[]),...factors.map(f=>f[1])],F.vars,F.val); const ones=[...(start[1]?[start[1]]:[]),...factors.map(f=>f[1])].every(q=>q.v===1); F.hint=ones?"Multiply the numbers on the top.":"Multiply by the numbers on the top. Then divide by the numbers on the bottom."; return F; }

/* a finished line of dimensional analysis, to show and not to solve: S.line({start, factors, ans:{t,u,s}}). Units that cancel are crossed out */
S.line=o=>{ const st=[].concat(o.start), T=[st[0],...o.factors.map(f=>f[0])], B=o.factors.map(f=>f[1]), {X}=cancel(T,B), d=(q,k)=>qty(q,{x:X.has(k)}); return `<div class="su su-show" data-nofmt><div class="su-line"><span class="su-g">${d(st[0],"t0")}</span>${o.factors.map((f,i)=>`<span class="su-g">${op("×")}${par(frac(d(f[0],"t"+(i+1)),d(f[1],"b"+i)))}</span>`).join("")}<span class="su-an">${op("=")}<b class="su-r">${qty(o.ans)}</b></span></div></div>`; };

/* several calculations, one below the other. An item can be a function of the answers so far: {id:answer} */
S.run=(host,list,done)=>{ const v={}; let i=-1; const next=()=>{ if(++i>=list.length) return done&&done(v); const s=typeof list[i]==="function"?list[i](v):list[i], f=s.done, id0=s.id??i, n=i; const m=S.mount(host,{...s,done:(x,d)=>{ v[id0]=x; f&&f(x,d); next(); }}); if(n&&m.el.scrollIntoView) m.el.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth",block:"nearest"}); /* finished before */ if(m.done&&!(id0 in v)){ v[id0]=m.value; next(); } }; next(); return v; };
S._={val,solve,parts,reach,typed,same,sig,formulaOf,chainOf,keys};
})();
