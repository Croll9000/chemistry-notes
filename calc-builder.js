/* calc-builder.js: AS.CALCPAD, the calculation builder. Students write a whole calculation the way they would on paper, and it is checked line by line.
   Load after site.js, math-line.js and setup.js, with math-line.css, setup.css and boxes.css. This file adds its own styles.

   AS.CALCPAD.quiz(host, questions, {key})             a numbered set of questions with Easy, Medium and Hard
   AS.CALCPAD.ask(host, question, {key, level, onCheck}) one question, for a lab or a Learning Check
   AS.CALCPAD.grade(question, lines)                   {ok, wait, msg, line, at, step}. wait: nothing is wrong yet, so it is not a try
   AS.CALCPAD.build(question)                          one correct answer, as lines of text

   Three levels
     1 Easy    the setup is given, and students type the numbers into it (AS.SETUP, help "numbers")
     2 Medium  students drag cards into the setup (AS.SETUP, help "cards")
     3 Hard    an empty sheet. Students write as many or as few lines as they like, in any order that works

   A question
     ask    the question        src  where its facts come from        good  what to say when it is right
     page   the lesson page that teaches what it needs
     steps  [calculation, ...]  each one is written the way AS.SETUP describes it, with a title. One calculation can stand in the question itself
     Numbers from an earlier step: {from:0, u:"J", n:"heat"} in place of t. k multiplies it, such as k:-1 for the opposite sign
     A number that students work out from two others: {t:"298", u:"K", of:[{t:"25",u:"°C"}, "+", {t:"273"}]}
     look:true on a number that students find themselves, such as a molar mass. Any work that gives it is accepted
     halve:true  a half-life question. "40.0 g -> 20.0 g -> 10.0 g" is work too
     ans:{sf:3}  on a step asks for significant figures in that answer
     traps:[[/20\.?0*(mg)?\/4/, "hint"]]  a common mistake that looks like a step on the way. Spaces are taken out of the line first
     labels: students can name anything, such as "moles of Al = ..." or "x = ..."

   How a line is checked. Every number is matched with a number of the question, a constant, or something that the student already worked out. Then the
   line is tried with several sets of made-up values. If it gives the same as the solution every time, the setup is right, whatever its form and order.
   Each written result is compared with the student's own numbers, so rounding at every step is fine and one mistake is counted once. */
(function(){
"use strict";
const A=window.AS=window.AS||{}; if(A.CALCPAD||!A.SETUP||!A.MATHLINE) return;
const S=A.SETUP, X=S._, MINUS="−", N_W=4, esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const near=(a,b,t=1e-6)=>Math.abs(a-b)<=t*Math.max(Math.abs(a),Math.abs(b),1e-300), num=t=>{ const p=A.parseTyped(String(t).replace(/[−–]/g,"-").replace(/,/g,"")); return p&&isFinite(p.v)?p.v:null; };
const sfOf=t=>Math.max(1,String(t).replace(/[−–-]/g,"").replace(/\s*(?:e|x|×|\*|·).*$/i,"").replace(/[^\d]/g,"").replace(/^0+/,"").length), cut=(v,n)=>+v.toPrecision(Math.min(12,Math.max(1,n)));
const plain=h=>String(h).replace(/<[^>]*>/g,"").replace(/&nbsp;/g," "), all4=f=>[0,1,2,3].map(f), eqv=(a,b)=>a.every((x,i)=>isFinite(x)&&near(x,b[i]));

/* ================= units ================= */
const MET=[{kg:1000,g:1,mg:.001},{km:1000,m:1,cm:.01,mm:.001,nm:1e-9},{L:1,mL:.001,cm3:.001,dm3:1},{kJ:1000,J:1},{h:3600,min:60,s:1},{"%":.01,"":1}], TEN=MET.slice(0,1).concat(MET.slice(2,4)), rowOf=(a,b)=>MET.find(m=>m[a]!=null&&m[b]!=null);
const WORDS=["g","kg","mg","mol","mole","moles","mols","L","mL","l","ml","liters","liter","milliliters","J","kJ","joules","joule","kilojoules","K","kelvin","kelvins","°C","C","M","kPa","atm","mmHg","s","min","h","hours","hour","days","day","years","year","yr","minutes","seconds","m","cm","km","mm","cm3","dm3","atoms","atom","molecules","molecule","ions","particles","grams","gram","kilograms","ppm","%","percent","V","g/mol","mol/L","kJ/mol","J/g·K","g/mL","g/cm3","g/L","half-lives"];
const LONG={mole:"mol",moles:"mol",mols:"mol",gram:"g",grams:"g",kilogram:"kg",kilograms:"kg",liter:"L",liters:"L",l:"L",ml:"mL",milliliter:"mL",milliliters:"mL",joule:"J",joules:"J",j:"J",kj:"kJ",kilojoule:"kJ",kilojoules:"kJ",kelvin:"K",kelvins:"K",hour:"h",hours:"h",hr:"h",hrs:"h",minute:"min",minutes:"min",seconds:"s",second:"s",sec:"s",day:"days",year:"years",yr:"years",yrs:"years",atom:"atoms",molecule:"molecules",ion:"ions",percent:"%",kpa:"kPa",molar:"M","mol/l":"M"};
const nu=u=>{ u=String(u||"").replace(/[₀-₉]/g,c=>"₀₁₂₃₄₅₆₇₈₉".indexOf(c)).replace(/[²³]/g,c=>c==="²"?"2":"3").replace(/[\s·•⋅*()^]/g,"").replace(/º/g,"°"); return u; };
/* "g Al" -> {u:"g", s:"Al"}. s is only kept when the question has that substance */
const unitOf=(r,M)=>{ r=String(r||"").trim(); if(!r) return {u:"",s:""}; const n=nu(r), hit=M.units.find(u=>nu(u)===n)||M.units.find(u=>nu(u).toLowerCase()===n.toLowerCase()); if(hit) return {u:hit,s:""}; const m=/^(°?\s*[A-Za-z%°μ-]+\d?(?:\s*\/\s*\(?[A-Za-z°·*⋅ ]+\)?(?=$))?|%)\s*(?:of\s+)?(.*)$/.exec(r); if(!m) return {u:"",s:"",odd:r};
  const w=nu(m[1]), u=LONG[w]||LONG[w.toLowerCase()]||M.units.concat(WORDS).find(x=>nu(x)===w)||(M.units.concat(WORDS).find(x=>x&&w.startsWith(nu(x))&&nu(x).length>0&&M.subs.some(s=>s.toLowerCase()===w.slice(nu(x).length).toLowerCase()))||null), t=nu(m[2]);
  if(!u) return {u:"",s:"",odd:r}; const s=M.subs.find(s=>s===t)||M.subs.find(s=>s.toLowerCase()===t.toLowerCase())||(nu(u)!==w&&!LONG[w]&&!LONG[w.toLowerCase()]?M.subs.find(s=>s.toLowerCase()===w.slice(nu(u).length).toLowerCase()):"")||""; return {u,s,x:t&&!s?t:""}; };
/* can a number with the unit a (as typed) be the quantity k? */
const sameUnit=(a,k)=>{ if(!a.u||k.u==null) return true; if(a.s&&k.s&&a.s!==k.s) return false; const mL=z=>z.replace(/cm3/g,"mL"), x=mL(nu(a.u)), y=mL(nu(k.u)); if(x===y) return true; if(k.per&&x===y+"/"+nu(k.per)) return true; const c=z=>z.replace(/°C|°c/,"K").replace(/\/gC$/,"/gK"); if((k.delta||/\/.*K$/.test(y))&&c(x)===c(y)) return true; return /^(M|mol\/L)$/.test(x)&&/^(M|mol\/L)$/.test(y)||/^(ppm|mg\/L)$/.test(x)&&/^(ppm|mg\/L)$/.test(y); };
const uw=q=>`${S.unitH(q.u||"")}${q.s?" "+S.chem(q.s):""}`, uText=q=>(q.u||"")+(q.s?" "+q.s:"");

/* ================= the question, as something to check against ================= */
const cache=new WeakMap();
const show=(v,n)=>{ const a=Math.abs(v); if(a&&(a>=1e6||a<1e-3)) return v.toExponential(Math.max(0,n-1)).replace("e+","e").replace("-",v<0?MINUS:"-"); let t=a>=Math.pow(10,n)?String(cut(v,n)):v.toPrecision(n); return t.replace(/^-/,MINUS); };
/* fills in the numbers that come from an earlier step. got = the student's own answers, or nothing */
const fill=(d,T)=>{ const f=q=>q&&q.from!=null?{...q,t:T(q)}:q; if(d.formula) return {...d,vars:Object.fromEntries(Object.keys(d.vars).map(k=>[k,f(d.vars[k])]))}; const st=[].concat(d.start).map(f); return {...d,start:Array.isArray(d.start)?st:st[0],factors:d.factors.map(p=>p.map(f))}; };
const stepsOf=q=>q.steps||[q];
function model(q){ if(cache.has(q)) return cache.get(q); const M={q,K:[],goals:[],imp:[],steps:[],sym:{},units:[],subs:[],vars:{}}; let seed=17; const rnd=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; };
  const know=(k,o={})=>{ const v=num(k.t), it=M.K.find(x=>x.v===v&&(x.u||"")===(k.u||"")&&(x.s||"")===(k.s||"")&&!!x.extra===!!o.extra); if(it){ if(k.n&&!it.n) it.n=k.n; if(k.miss&&!it.miss) it.miss=k.miss; return it; }
    const e={id:"k"+M.K.length,v,t:String(k.t),u:k.u||"",s:k.s||"",n:k.n||"",or:[].concat(k.or||[]).map(Number),miss:k.miss,look:!!k.look,...o}; e.sf=e.fixed||k.exact?9:sfOf(k.t); e.vec=o.vec||(e.fixed?all4(()=>v):all4(i=>i?v*(.55+1.3*rnd()):v)); M.K.push(e); return e; };
  const leafOf=k=>{ if(k.of){ const [a,op,b]=k.of, x=know(a), y=know(b,{fixed:!!b.fixed||!b.u}); return know(k,{of:[x,op,y],vec:all4(i=>op==="+"?x.vec[i]+y.vec[i]:op==="×"?x.vec[i]*y.vec[i]:op==="/"?x.vec[i]/y.vec[i]:x.vec[i]-y.vec[i]),delta:k.delta}); } return know(k,{delta:k.delta}); };
  const ev=(t,V)=>all4(i=>X.val(t,Object.fromEntries(Object.keys(V).map(k=>[k,V[k][i]]))));
  const steps=stepsOf(q), N0=()=>Math.min(6,...M.K.filter(k=>!k.fixed&&!k.extra&&k.sf<9).map(k=>k.sf)); steps.forEach((d0,si)=>{
    const d=fill(d0,r=>{ const g=M.steps[r.from].goal; return show(g.vec[0]*(r.k||1),9); }), F=d.formula?X.formulaOf(d):X.chainOf(d), V={}, id={}, st={d,F,i:si,chain:!d.formula,id}; M.steps.push(st);
    const link=(k,raw,o)=>{ if(raw&&raw.from!=null){ const g=M.steps[raw.from].goal; V[k]=all4(i=>g.vec[i]*(raw.k||1)); id[k]={goal:g,k:raw.k||1}; if(raw.n&&!g.n) g.n=raw.n; return; } const e=raw&&raw.of?leafOf(raw):know(F.vars[k],o); id[k]={known:e}; V[k]=e.vec; if(/^Δ/.test(plain(F.vars[k].h||""))) e.delta=true; };
    if(st.chain){ const S0=[].concat(d0.start), tops=[S0[0],...d0.factors.map(f=>f[0])], bots=[...(S0[1]?[S0[1]]:[]),...d0.factors.map(f=>f[1])], q1=(raw,k,j,free)=>link(k,raw,{fixed:!free&&!!F.vars[k].exact&&!raw.vary});
      tops.forEach((r,j)=>q1(r,"t"+j,j,j===0)); bots.forEach((r,j)=>q1(r,"b"+j,j,!!S0[1]&&j===0)); const nb=S0[1]?1:0; let run=S0[1]?all4(i=>V.t0[i]/V.b0[i]):V.t0; st.pairs=[]; const n=d0.factors.length;
      d0.factors.forEach((f,j)=>{ const t="t"+(j+1), b="b"+(j+nb); run=all4(i=>run[i]*V[t][i]/V[b][i]); const kt=id[t].known, kb=id[b].known; if(kt&&kb){ st.pairs.push([kt,kb]); if(kb.v===1) kt.per=kb.u; if(kt.v===1) kb.per=kt.u; } const last=j===n-1, w=d.want, g={vec:run,u:last?w.u+(w.per?"/"+w.per.u:""):f[0].u,s:(last?w.s:f[0].s)||"",step:si,final:last,n:last?d.n||"":""}; M.goals.push(g); if(last) st.goal=g; });
      F.val=Object.fromEntries(Object.keys(V).map(k=>[k,V[k][0]])); }
    else { F.keys.forEach(k=>link(k,d0.vars[k],{fixed:!!d0.vars[k].fixed})); const w=F.vars[d.find], g={vec:ev(F.sol,V),u:w.u||"",s:w.s||"",step:si,final:true,n:w.n}; M.goals.push(g); st.goal=g;
      F.all.forEach(k=>{ const h=F.vars[k].h, p=plain(h), key=p, vec=k===d.find?g.vec:V[k], c={vec,goal:k===d.find?g:id[k].goal,known:k===d.find?null:id[k].known,k:id[k]&&id[k].k,step:si,h}; (M.sym[key]=M.sym[key]||[]).push(c); const v=M.vars[key]=M.vars[key]||{h,names:[]}; [p,...[].concat(F.vars[k].type||[]),...(d0.vars[k].h?[]:[k]),...(plain(F.vars[k].n).length>4?[plain(F.vars[k].n)]:[])].forEach(n=>{ if(!v.names.includes(n)) v.names.push(n); }); }); }
    st.V=V; F.extra.forEach(e=>know(e,{extra:true})); (d0.facts||[]).forEach(f=>{ const a=know(f[0],{fixed:true}), b=know(f[1],{fixed:true}); (st.pairs=st.pairs||[]).push([a,b]); });
    /* parts of the solution that a student may calculate without writing where they come from, such as 0.100 × 18.4 */
    const add=(vec,use)=>{ if(vec.every(isFinite)&&!M.goals.some(x=>eqv(x.vec,vec))&&!M.imp.some(x=>eqv(x.vec,vec))) M.imp.push({vec,use}); }, sub=t=>{ if(t.k==="n"||t.k==="v") return; add(ev(t,V)); const p=X.parts(t), L=[...p.t.map(x=>[x,1]),...p.b.map(x=>[x,-1])].slice(0,8); if(L.length>1){ for(let m=1;m<1<<L.length;m++){ let v=[1,1,1,1], c=0; L.forEach(([x,e],i)=>{ if(m>>i&1){ const y=ev(x,V); if(y.every(z=>z===1)) return; c++; v=v.map((z,j)=>e>0?z*y[j]:z/y[j]); } }); if(c>1) add(v); } L.forEach(([x])=>sub(x)); } else if(t.a){ sub(t.a); t.b&&sub(t.b); } }; sub(F.sol); });
  /* heat lost by one thing is heat gained by another, so students may leave the sign out until the answer */
  M.alt=[]; steps.forEach(d=>[...Object.values(d.vars||{}),...[].concat(d.start||[])].forEach(z=>{ if(z.k===-1&&z.from!=null){ const g=M.steps[z.from].goal; M.alt.push({vec:g.vec.map(y=>-y),alt:g,u:g.u,s:g.s}); M.K.filter(k=>k.of&&k.of[1]!=="+"&&k.delta).forEach(k=>M.alt.push({vec:k.vec.map(y=>-y),u:k.u,s:k.s})); } }));
  if(q.halve){ const v=M.goals[M.goals.length-1].vec; for(let j=1;j<8;j++) M.imp.push({vec:v.map(z=>z*2**j)}); }
  M.final=M.goals[M.goals.length-1]; M.N=Math.max(1,N0()); M.goals.forEach((g,i)=>{ g.i=i; });
  const U=new Set(); [...M.K,...M.goals].forEach(k=>{ if(k.u) U.add(k.u); if(k.per) U.add(k.u+"/"+k.per); if(k.s) M.subs.includes(k.s)||M.subs.push(k.s); }); M.units=[...U];
  /* a name that belongs to two symbols is only kept for the first */ const seen=new Set(); Object.values(M.vars).forEach(v=>{ v.names=v.names.filter(n=>{ const p=A.MATHLINE.plain(n); if(seen.has(p)) return false; seen.add(p); return true; }); });
  M.read=A.MATHLINE.reader({vars:M.vars,units:[...U,...WORDS],free:true}); M.mono=t=>mono(t,M); cache.set(q,M); return M; }

/* ---------- what a line multiplies and divides: a map from each number to its power. null when it also adds or subtracts ---------- */
const put=(m,id,e)=>{ const v=(m.get(id)||0)+e; if(v) m.set(id,v); else m.delete(id); return m; }, join=(m,n,e)=>{ if(!m||!n) return null; n.forEach((v,k)=>put(m,k,v*e)); return m; };
const numId=v=>Math.abs(v)===1?null:"#"+Math.abs(v);
function goalMono(g,M){ if(g.mono!==undefined) return g.mono; const st=M.steps[g.step], m=new Map(); let ok=true; const F=st.F; const one=(k,e)=>{ const d=st.id[k]; if(!d) return; if(d.goal){ const n=goalMono(d.goal,M); if(!n) ok=false; else join(m,n,e); } else if(d.known) { if(d.known.fixed){ const n=numId(d.known.v); n&&put(m,n,e); } else put(m,d.known.id,e); } };
  if(st.chain){ const L=M.goals.filter(x=>x.step===g.step), c=L.indexOf(g)+1, nb=[].concat(st.d.start)[1]?1:0; one("t0",1); if(nb) one("b0",-1); for(let j=1;j<=c;j++){ one("t"+j,1); one("b"+(j-1+nb),-1); } }
  else { const p=X.parts(F.sol), f=(x,e)=>x.k==="v"?one(x.v,e):x.k==="n"?(n=>n&&put(m,n,e))(numId(x.n)):ok=false; p.t.forEach(x=>f(x,1)); p.b.forEach(x=>f(x,-1)); } return g.mono=ok?m:null; }
function mono(t,M){ const m=new Map(), go=(t,e)=>{ if(t.k==="*") return go(t.a,e)&&go(t.b,e); if(t.k==="/") return go(t.a,e)&&go(t.b,-e); if(t.k==="n") { const n=numId(t.n); n&&put(m,n,e); return true; } if(t.k==="-"&&t.a.k==="n"&&t.a.n===0) return go(t.b,e); const c=t.c; if(!c) return false; if(c.sc){ const n=numId(c.sc>1?c.sc:1/c.sc); n&&put(m,n,c.sc>1?e:-e); } if(c.known){ if(c.known.fixed){ const n=numId(c.known.v); n&&put(m,n,e); } else if(c.known.of&&false) return false; else put(m,c.known.id,e); return true; } if(c.goal){ const g=goalMono(c.goal,M); if(!g) return false; if(Math.abs(c.k||1)!==1) put(m,numId(c.k),e); join(m,g,e); return true; } if(c.m){ join(m,c.m,e); return true; } if(c.m===null) return false; const n=numId(c.vec[0]); n&&put(m,n,e); return true; }; return go(t,1)?m:null; }

/* ================= trees with numbers in them ================= */
const FN={log:Math.log10,ln:Math.log,sqrt:Math.sqrt}, calc=(t,f)=>t.k==="n"?t.n:t.k==="f"?FN[t.f](calc(t.a,f)):t.k==="^"?Math.pow(calc(t.a,f),t.n):t.k==="*"?calc(t.a,f)*calc(t.b,f):t.k==="/"?calc(t.a,f)/calc(t.b,f):t.k==="+"?calc(t.a,f)+calc(t.b,f):t.k==="-"?calc(t.a,f)-calc(t.b,f):f(t);
const leaves=(t,o=[])=>{ if(/^[qvw]$/.test(t.k)) o.push(t); else if(t.k!=="n"){ leaves(t.a,o); t.b&&leaves(t.b,o); } return o; }, isNeg=t=>t.k==="-"&&t.a.k==="n"&&t.a.t===""&&t.a.n===0;
/* one number, maybe with a minus sign in front of it */
const single=t=>t.k==="q"?t:isNeg(t)&&t.b.k==="q"?t.b:null, valOf=t=>{ const q=single(t); return num(q.q.t)*(t===q?1:-1); }, posOf=t=>{ const L=leaves(t), s=L.map(x=>x.q||x); return s.length?[Math.min(...s.map(x=>x.s)),Math.max(...s.map(x=>x.e))]:null; };
const subs=(t,o=[])=>{ if(t.a&&!isNeg(t)){ o.push(t); subs(t.a,o); t.b&&subs(t.b,o); } else if(isNeg(t)) subs(t.b,o); return o; };

/* ================= checking ================= */
/* is p the number v, written with at least n significant figures? */
const rounds=(p,v,n)=>{ if(near(p,v,1e-9)) return true; for(let i=Math.max(1,n);i<=9;i++) if(near(p,cut(v,i),1e-7)) return true; return false; };
function grade(q,raws){ const M=model(q), N=M.N, shown=[], names={}, setup=new Set(), seen=new Set(), info=raws.map(()=>({})), flags=[]; let final=null, lastE=null, ready=false, wrote=false, usedNums=false;
  const flag=(line,msg,at,o={})=>flags.push({line,msg,at:at||null,...o});
  const tell=id=>{ const v=id[0]==="#"?+id.slice(1):null; return v==null?M.K.find(k=>k.id===id):M.K.find(k=>k.fixed&&k.v===v)||{t:String(v),v}; }, nameIt=k=>k.n?`the ${k.n}`:`${S.numH(k.t)} ${uw(k)}`.trim();
  const factorOf=(ids,g)=>{ const st=M.steps[g.step]; return st&&st.pairs&&st.pairs.find(P=>ids.some(id=>P.some(k=>k.fixed?numId(k.v)===id:k.id===id))); };
  /* everything that one typed number can be */
  function cands(x){ if(x.k==="v"){ const L=(M.sym[x.v]||[]).map(c=>({...c,sym:x.v})); return names[x.v]?[{...names[x.v],sym:x.v},...L]:L; }
    if(x.k==="w"){ const n=key(x.name); if(names[n]) return [names[n]]; return M.goals.slice().reverse().map(g=>({vec:g.vec,goal:g,unknown:n})); }
    const raw=x.q, v=num(raw.t), L=[], un=unitOf(raw.r,M); x.un=un; let near1=null; if(v==null) return []; const add=o=>{ if(!L.some(y=>y.known===o.known&&y.sc===o.sc&&eqv(y.vec,o.vec)&&y.goal===o.goal)) L.push(o); };
    M.K.forEach(k=>{ const n=Math.min(N,k.sf), hit=s=>[k.v,...k.or].some(w=>k.fixed||k.extra?near(v*s,w,1e-9):rounds(v*s,w,k.sf>=9?3:Math.min(3,n)||n)); for(const s of [1,-1]) if(hit(s)){ if(!sameUnit(un,k)){ near1=near1||k; continue; } add({vec:s>0?k.vec:k.vec.map(z=>-z),known:k,neg:s<0}); }
      const T=un.u?[rowOf(un.u,k.u)].filter(Boolean).filter(()=>un.u!==k.u):TEN.filter(m=>m[k.u]!=null); T.forEach(m=>(un.u?[m[k.u]/m[un.u]]:[1000,.001]).forEach(f=>{ if(!k.fixed&&rounds(v,k.v*f,n)) add({vec:k.vec.map(z=>z*f),known:k,sc:f}); })); });
    for(const r of shown.slice().reverse()) if(rounds(v,r.val,N)||near(v,r.val,.0005)) add({vec:r.vec,goal:r.goal,m:r.m,val:r.val}); else if(rounds(-v,r.val,N)) add({vec:r.vec.map(z=>-z),goal:r.goal,m:r.m,k:-1,neg:true});
    const plainN=[0,1,2,3,4,5,6,7,8,9,10,100,1000,1e6,273,273.15].includes(v); const c={vec:all4(()=>v),free:true,odd:!plainN}; if(plainN) add(c); M.imp.forEach(p=>{ if(rounds(v,p.vec[0],N)) add({vec:p.vec,hid:true}); });
    M.goals.forEach(g=>{ if(!shown.some(r=>r.goal===g)&&rounds(v,g.vec[0],N)) add({vec:g.vec,goal:g,early:g}); }); if(!plainN) add(c); if(near1&&!L.some(y=>y.known&&sameUnit(un,y.known))) x.unitBad=near1; return L.slice(0,9); }
  const key=t=>A.MATHLINE.plain(t).toLowerCase().replace(/:$/,"");
  /* tries what the numbers can be until the test is true */
  function search(L,test){ let n=0, hit=false; const go=i=>{ if(hit||n>6000) return; if(i===L.length){ n++; if(test()) hit=true; return; } for(const c of L[i].cs){ L[i].c=c; go(i+1); if(hit) return; } }; go(0); return hit; }
  const vecOf=t=>all4(i=>calc(t,x=>x.c?x.c.vec[i]:NaN)), typed=t=>calc(t,x=>x.k==="q"?num(x.q.t):x.c?x.c.val??x.c.vec[0]:NaN);
  const prep=t=>{ const L=leaves(t); L.forEach(x=>{ x.cs=cands(x); x.c=x.cs[0]; }); return L; };
  const first=L=>L.forEach(x=>{ x.c=x.cs[0]; });

  /* a line of numbers that is worked out: what does it give? */
  function expr(t,want){ const L=prep(t); if(L.some(x=>!x.cs.length)) return null; const G=[...(want||[]).map(w=>w.goal&&(w.k||1)===1?w.goal:w.known||w),...M.goals.slice().reverse(),...M.K.filter(k=>k.of),...M.alt]; let hit=null, imp=false;
    for(const g of G){ if(search(L,()=>eqv(vecOf(t),g.vec))){ hit=g; break; } } if(!hit) for(const g of M.imp){ if(search(L,()=>eqv(vecOf(t),g.vec))){ hit=g; imp=true; break; } }
    let look=false; if(!hit){ first(L); const v=typed(t); const k=M.K.find(k=>(k.look||k.of)&&[k.v,...k.or].some(w=>rounds(v,w,3)||near(v,w,.002))); if(k){ hit=k; look=true; } }
    const val=typed(t), vec=hit?hit.vec:vecOf(t), goal=hit&&hit.step!=null&&hit.final!=null?hit:null, known=hit&&hit.id?hit:null; return {t,L,hit,imp,look,goal,known,val,vec,m:look?null:mono(t,M)}; }
  const keep=(E,skipSelf)=>subs(E.t).forEach(s=>{ if(skipSelf&&s===E.t||leaves(s).some(x=>!x.c)) return; const v=typed(s); if(isFinite(v)) shown.push({val:v,vec:s===E.t?E.vec:vecOf(s),m:mono(s,M),part:s!==E.t}); });

  /* the student wrote a number after "=" */
  function result(i,E,t){ if(!isFinite(E.val)){ flag(i,"You can’t divide by 0.",null,{soft:1}); return null; } const s=single(t), p=valOf(t), un=unitOf(s.q.r,M), at=[s.q.s,s.q.e], what=E.goal||E.known||(E.hit&&E.hit.alt)||{}; let sc=1; const u0=what.u;
    if(un.u&&u0!=null&&un.u!==u0){ const m=rowOf(un.u,u0); if(m) sc=m[u0]/m[un.u]; } let tr=E.t, okNum;
    const T={}, Q={}, V={}; let n=0; const conv=t=>{ if(t.k==="q"||t.k==="v"||t.k==="w"){ const k="a"+n++, x=t.k==="q"?num(t.q.t):typed(t); Q[k]={t:t.k==="q"?t.q.t:String(x),v:x,exact:!!(t.c&&(t.c.free&&!t.c.odd||t.c.known&&t.c.known.sf>=9))}; V[k]=x; return {k:"v",v:k}; } return t.a?{...t,a:conv(t.a),b:t.b&&conv(t.b)}:t; };
    const hasFn=(function f(t){ return t.k==="f"||t.k==="^"&&(t.n<0||t.n%1)||(t.a?f(t.a):false)||(t.b?f(t.b):false); })(tr), sf=what===M.final&&M.steps[M.final.step].d.ans&&M.steps[M.final.step].d.ans.sf; let h="";
    if(hasFn){ okNum=near(p,E.val*sc,.01)||Math.abs(p-E.val*sc)<=.0051; if(!okNum) h={t:near(-p,E.val*sc,.01)?"The number is right, but check the sign.":"Calculate this line again."}; }
    else { const c=conv(tr); h=S.checkAnswer(s.q.t.replace(/^-/,"")&&(t===s?s.q.t:MINUS+s.q.t),{tree:sc===1?c:{k:"*",a:c,b:{k:"n",n:sc,t:String(sc)}},Q,vals:[V],sf,hint:"Calculate this line again."}); }
    if(h&&!h.soft&&!h.mild&&rounds(p,E.val*sc,1)) h={t:A.CALC.roundTip(Math.max(2,N)),soft:true};
    /* 2466 J written as 2.466: the unit may be missing on purpose */ if(h&&!un.u&&u0&&TEN.some(m=>m[u0]!=null&&Object.keys(m).some(z=>z!==u0&&near(p,E.val*m[u0]/m[z],.004)))) h={t:"Write the unit after this number.",soft:true};
    if(un.u&&u0!=null&&u0!==""&&sc===1&&!sameUnit(un,what)&&!h){ const k=un.s&&what.s&&un.s!==what.s&&nu(un.u)===nu(u0); flag(i,k?`The number is right. Check the substance after it.`:`The number is right, but it is not in ${S.unitH(un.u)}. Look at which units cancel.`,at,{unit:1}); }
    else if(h) flag(i,h.t,at,{soft:h.soft||h.mild,num:1}); else if(E.goal===M.final){ if(!un.u&&M.final.u) flag(i,"The number is right. Add its unit.",at,{soft:1,need:1}); else if(sc!==1&&!(nu(un.u)===nu(M.final.u))) flag(i,`The number is right. Now change it to ${S.unitH(M.final.u)}, because that is what the question asks for.`,at,{soft:1}); else final={line:i,t:s.q.t,u:un}; }
    const ok=!h; shown.push({val:p,vec:E.vec.map(z=>z*sc),goal:sc===1?E.goal:null,m:sc===1?E.m:null,u:un.u,own:1}); return {ok,val:p,vec:E.vec.map(z=>z*sc),goal:sc===1?E.goal:null,m:E.m&&sc!==1?put(new Map(E.m),numId(sc>1?sc:1/sc),sc>1?1:-1):E.m,un}; }

  /* a number with nothing in front of it that gives it: "moles = 0.200" */
  function state(i,t,want,arrow,prev){ const s=single(t), p=valOf(t), un=unitOf(s.q.r,M), at=[s.q.s,s.q.e]; s.cs=cands(s); const fits=c=>!want||want.some(w=>eqv(w.vec,c.vec));
    if(arrow&&q.halve&&prev){ if(!rounds(p,prev.val/2,Math.min(N,2))&&!near(p,prev.val/2,.01)){ flag(i,"After one half-life, half of the sample remains. Check this step.",at); return null; } const v={val:p,vec:prev.vec.map(z=>z/2),half:(prev.half||0)+1}; const g=M.goals.find(g=>eqv(g.vec,v.vec)); v.goal=g||null; shown.push(v); if(g===M.final) final={line:i,t:s.q.t,u:un}; return v; }
    const byId=c=>c.known&&!c.known.extra, k=s.cs.find(c=>byId(c)&&fits(c))||(!want&&s.cs.find(byId)), done=s.cs.find(c=>!c.known&&!c.early&&!c.free&&!c.hid&&fits(c));
    if(done){ const g=done.goal; if(g===M.final&&!un.u&&M.final.u) flag(i,"The number is right. Add its unit.",at,{soft:1}); else if(g===M.final&&!sameUnit(un,g)) flag(i,"The number is right. Check its unit.",at,{unit:1}); else if(g===M.final) final={line:i,t:s.q.t,u:un}; return {val:p,...done}; }
    /* the equation with the numbers in it was already right, so this is its answer */
    const G=(want||[]).map(w=>w.goal).filter(Boolean).concat(want?[]:M.goals).filter(g=>setup.has(g)); if(G.length&&!(k&&!want)){ const g=G[G.length-1], st=M.steps[g.step], F=st.F, V=Object.fromEntries(F.keys?F.keys.map(z=>[z,st.id[z].goal?(shown.slice().reverse().find(r=>r.goal===st.id[z].goal)||{val:st.V[z][0]}).val*(shown.some(r=>r.goal===st.id[z].goal)?st.id[z].k||1:1):st.V[z][0]]):Object.entries(F.val)); const h=S.checkAnswer(t===s?s.q.t:MINUS+s.q.t,{tree:F.sol,Q:F.vars,vals:[V,F.val],sf:st.d.ans&&st.d.ans.sf,hint:F.hint});
      if(h){ flag(i,h.t,at,{soft:h.soft||h.mild,num:1}); } else if(!sameUnit(un,g)) flag(i,"The number is right. Check its unit.",at,{unit:1}); else if(g===M.final){ if(!un.u&&g.u) flag(i,"The number is right. Add its unit.",at,{soft:1}); else final={line:i,t:s.q.t,u:un}; } const r={val:p,vec:g.vec,goal:g,m:goalMono(g,M)}; shown.push(r); return r; }
    if(k&&fits(k)) { names._n=1; return {val:p,...k}; }
    if(s.unitBad&&!want){ flag(i,unitMsg(s),at,{unit:1}); return null; }
    const e=s.cs.find(c=>c.early||c.hid); if(e){ flag(i,`Show how you got ${S.numH(s.q.t)}. Write the calculation in front of it.`,at,{soft:1,show:1}); return {val:p,...e}; }
    const x=s.cs.find(c=>c.known&&c.known.extra); if(x&&!want) return {val:p,...x}; if(k&&want){ flag(i,`Check this value. ${S.numH(k.known.t)} ${uw(k.known)} is the ${k.known.n||"wrong number for this symbol"}.`.replace("is the wrong number","is not the number"),at); return null; }
    if(want&&want[0].known){ const w=want[0].known; flag(i,x&&x.known.miss||w.miss||`Check the ${w.n||"number"} in the question.`,at); return null; }
    flag(i,`Show how you got ${S.numH(s.q.t)}. Write the calculation in front of it.`,at,{soft:1,show:1}); return {val:p,vec:all4(()=>p),m:null}; }
  const unitMsg=x=>`Check the unit after ${S.numH(x.q.t)}.${x.unitBad.n?` The ${x.unitBad.n} is in ${uw(x.unitBad)}.`:""}`;

  raws.forEach((raw0,i)=>{ if(!String(raw0).trim()) return; let raw=String(raw0); const c=/^[^:=\d]*(?:\d+\s*)?:\s*(?=\S)/.exec(raw); if(c&&/[A-Za-z]/.test(c[0])) raw=" ".repeat(c[0].length)+raw.slice(c[0].length);
    if(!/[\d=]/.test(raw)&&!M.read(raw).tokens.some(t=>t.k==="v"||/^[/o]$/.test(t.k))){ info[i].note=1; return; } const R=M.read(raw), eq=R.eq; let T=R.trees(); if(T.length>1&&T[T.length-1].err==="empty"&&eq[eq.length-1].k==="=") T=T.slice(0,-1);
    if(T.length&&T[0].err==="empty"&&T.length>1) T=T.slice(1).map((t,j)=>(t.j=j+1,t)); else T.forEach((t,j)=>{ t.j=j; });
    /* words in front of the first equal sign are a name */
    const sides=T.map(t=>{ const L=R.sides[t.j].filter(x=>x.k!=="sp"), txt=L.length?raw.slice(L[0].s,L[L.length-1].e):"", w=L.some(function f(x){ return x.k==="w"||x.body&&x.body.some(f)||x.k==="/"&&[...x.a,...x.b].some(f); }), qn=L.some(function f(x){ return x.k==="q"||x.body&&x.body.some(f)||x.k==="/"&&[...x.a,...x.b].some(f); }), ops=L.some(x=>x.k==="/"||x.k==="o"&&x.o!=="+"&&x!==L[L.length-1]); return {t,txt,j:t.j,at:L.length?[L[0].s,L[L.length-1].e]:null,ar:t.j>0&&eq[t.j-1]&&eq[t.j-1].ar,kind:!t.err&&t.k==="v"?"sym":w&&!qn&&!ops&&(T.length>1)?"label":t.err?"err":single(t)?"lit":leaves(t).every(x=>x.k==="q")?"num":"alg"}; });
    const e=sides.find(s=>s.kind==="err"); if(e){ const t=e.t, w=raw.slice(t.s,t.e).trim(); flag(i,t.err==="word"?`“${esc(w)}” can’t be read here.`:t.err==="bracket"?"Check your parentheses.":"Something is missing here. Check your signs, fractions and parentheses.",[t.s,t.e],{soft:1}); return; }
    const lone=sides.filter(s=>s.kind==="sym"||s.kind==="label"), alg=sides.filter(s=>s.kind==="alg"), nums=sides.filter(s=>s.kind==="num"||s.kind==="lit"), used=new Set(); let want=null; const sy=lone.find(s=>s.kind==="sym"); if(sy) want=M.sym[sy.t.v].slice(); if(nums.some(s=>s.kind==="num")) usedNums=true;
    /* ---- equations with symbols in them ---- */
    for(const a of alg){ const b=lone[0]||alg.find(x=>x!==a&&!used.has(x))||nums.find(x=>!used.has(x)); if(!b){ const E=expr(a.t); if(E&&E.hit) wrote=true; else if(!E||leaves(a.t).some(x=>x.k==="w")) flag(i,"An equation needs an equal sign.",a.at,{soft:1}); else flag(i,wrongEq(a.t,null),null,{diag:1}); continue; } if(used.has(a)) continue;
      used.add(a); const bt=b.kind==="label"?{k:"w",name:b.txt,s:b.at[0],e:b.at[1]}:b.t, La=prep(a.t), Lb=prep(bt), L=[...La,...Lb], hasQ=L.some(x=>x.k==="q"); if(nums.includes(b)) used.add(b); if(hasQ) usedNums=true; const bad=L.find(x=>x.unitBad);
      /* the same symbol means the same thing on both sides. A guess is only right when another value would be wrong */
      const agree=()=>{ const m={}; return L.every(x=>{ const k=x.k==="v"?"v"+x.v:x.k==="w"?"w"+key(x.name):""; if(!k) return true; if(m[k]&&!eqv(m[k],x.c.vec)) return false; m[k]=x.c.vec; return true; }); }, un=L.filter(x=>x.k!=="q");
      const truth=()=>agree()&&eqv(vecOf(a.t),vecOf(bt))&&un.some(x=>{ const k=x.v||key(x.name||""), c=x.c, S1=un.filter(y=>(y.v||key(y.name||""))===k); S1.forEach(y=>{ y.c={...c,vec:c.vec.map(z=>z*1.37)}; }); const still=eqv(vecOf(a.t),vecOf(bt)); S1.forEach(y=>{ y.c=c; }); return !still; });
      if(L.every(x=>x.cs.length)&&search(L,truth)){ if(bad){ flag(i,unitMsg(bad),[bad.q.s,bad.q.e],{unit:1}); } wrote=true; /* numbers that were listed above, such as m = 18.0 g, count as numbers in the equation */ const listed=un.length>1&&un.filter(x=>!x.c.goal).every(x=>x.k==="v"&&names[x.v])&&un.some(x=>!x.c.goal); if(hasQ||listed) L.filter(x=>x.k!=="q"&&x.c.goal).forEach(x=>setup.add(x.c.goal)); un.forEach(x=>{ if(x.k==="w") names[key(x.name)]=x.c; }); [a.t,bt].forEach(t=>subs(t).forEach(s=>{ if(leaves(s).every(x=>x.k==="q")) shown.push({val:typed(s),vec:vecOf(s),m:mono(s,M)}); })); }
      else { first(L); if(bad){ flag(i,unitMsg(bad),[bad.q.s,bad.q.e],{unit:1}); continue; } flag(i,wrongEq(a.t,bt),strange(L)&&[strange(L).q.s,strange(L).q.e],{diag:1}); } }
    /* ---- numbers that are worked out, from left to right ---- */
    let prev=null; nums.filter(s=>!used.has(s)).forEach(s=>{ if(s.kind==="lit"){ if(prev&&prev.t){ prev=result(i,prev,s.t); return; }
        if(prev&&!s.ar){ /* 1 mol Al = 26.98 g Al, 2466 J = 2.466 kJ, or a restated answer */ const p=valOf(s.t), z=single(s.t), un=unitOf(z.q.r,M); const cs=cands(z), m=prev.un&&un.u&&rowOf(prev.un.u,un.u); if(m&&(rounds(p,prev.val*m[prev.un.u]/m[un.u],N)||near(p,prev.val*m[prev.un.u]/m[un.u],1e-4))){ const f=m[prev.un.u]/m[un.u], vec=prev.vec.map(y=>y*f), g=M.goals.find(g=>eqv(g.vec,vec)); const r={val:p,vec,goal:g,m:prev.m&&put(new Map(prev.m),numId(f>1?f:1/f),f>1?1:-1),un}; shown.push(r); if(g===M.final) final={line:i,t:z.q.t,u:un}; prev=r; return; }
          if(prev.known&&cs.some(c=>c.known&&M.steps.some(st=>(st.pairs||[]).some(P=>P.includes(prev.known)&&P.includes(c.known))))) { prev={val:p,...cs.find(c=>c.known),un}; return; } if(rounds(p,prev.val,1)&&near(p,prev.val,.06)&&(!un.u||!prev.un||!prev.un.u||un.u===prev.un.u)){ prev={...prev,val:p,un}; if(prev.goal===M.final&&(un.u||!M.final.u)) final={line:i,t:z.q.t,u:un}; return; } }
        const r=state(i,s.t,prev?null:want,s.ar,prev); prev=r?{...r,un:unitOf(single(s.t).q.r,M)}:null; return; }
      const E=expr(s.t,want); if(!E){ flag(i,"This line can’t be read. Check it for a missing number.",s.at,{soft:1}); prev=null; return; }
      if(prev&&prev.val!=null&&!prev.t||prev&&prev.t){ const same=near(E.val,prev.val,.012)||E.L.some(x=>x.k==="q"&&(rounds(num(x.q.t),prev.val,Math.min(N,2))||near(num(x.q.t),prev.val,.01))); if(!same&&!(prev.m&&!prev.t&&prev.known)) flag(i,"The two sides of this equal sign are not equal. Calculate them again.",s.at,{num:1}); }
      const bad=E.L.find(x=>x.unitBad); const nx=nums[nums.indexOf(s)+1], nu1=nx&&nx.kind==="lit"?unitOf(single(nx.t).q.r,M):null; E.gap=E.imp&&!q.halve&&nu1&&nu1.u&&M.goals.some(g=>sameUnit(nu1,g))&&M.steps[0].chain?explain(E.m||new Map(),M.goals):""; lastE=E; if(bad) flag(i,unitMsg(bad),[bad.q.s,bad.q.e],{unit:1}); else if(E.gap) flag(i,E.gap,null,{diag:1}); else if(!E.hit){ const st=strange(E.L); flag(i,diagnose(E),st&&[st.q.s,st.q.e],{diag:1}); } else { const early=E.L.find(x=>x.c.early); if(early) flag(i,`Show how you got ${S.numH(early.q.t)}. Write that calculation on a line above.`,[early.q.s,early.q.e],{soft:1,show:1}); }
      if(E.goal) { setup.add(E.goal); if(E.goal===M.final) ready=true; } keep(E,true); if(!shown.some(r=>r.vec===E.vec)) shown.push({val:E.val,vec:E.vec,goal:E.goal,m:E.m}); info[i].good=!!E.hit; info[i].cut=(info[i].cut||[]).concat(cancels(s.t)); prev=E; });
    /* a name keeps its value for the next lines */
    if(prev&&lone.length) lone.forEach(s=>{ const c={vec:prev.vec,goal:prev.goal,known:prev.known,m:prev.m,val:prev.val}; if(s.kind==="label") names[key(s.txt)]=c; else if(prev.vec) names[s.t.v]=c; });
    if(prev&&prev.goal) seen.add(prev.goal); });
  M.sym&&0;

  /* ---------- naming the mistake ---------- */
  function strange(L){ return L.find(x=>x.k==="q"&&x.c&&x.c.odd&&x.cs.every(c=>c.odd)); }
  function odd(x){ const p=num(x.q.t), un=x.un||{}, K=M.K.filter(k=>!k.fixed&&!k.extra), z=K.find(k=>k.v&&(l=>Math.abs(l)>.5&&near(l,Math.round(l),1e-4))(Math.log10(Math.abs(p/k.v))))||null; if(z) return `Check the decimal point in ${S.numH(x.q.t)}.`; const same=un.u?K.filter(k=>nu(k.u)===nu(un.u)&&(!un.s||!k.s||un.s===k.s)):[]; if(same.length===1) return same[0].miss||`Check the ${same[0].n||"number in "+uw(same[0])} again.`; const c=K.find(k=>near(p,k.v,.06)&&k.look)||K.find(k=>k.look&&[k.v/p,p/k.v].some(z=>z>1.9&&z<9.1&&near(z,Math.round(z),.01))); if(c) return c.miss||`Check the ${c.n||"number in "+uw(c)} again.`; return `${S.numH(x.q.t)} is not in the question or in your work. Where does it come from?`; }
  /* own and goal are maps. What is left out, upside down or not needed? */
  function compare(m,pool){ let best=null; pool.forEach(g=>{ const w=goalMono(g,M); if(!w) return; let d=0; const ids=new Set([...m.keys(),...w.keys()]); ids.forEach(k=>{ d+=Math.abs((m.get(k)||0)-(w.get(k)||0)); }); if(!best||d<best.d||d===best.d&&g.final) best={g,w,d,ids:[...ids]}; }); return best; }
  function explain(m,pool,sym){ const ex=[...m.keys()].map(tell).find(k=>k&&k.extra); if(ex) return ex.miss||`You don’t need ${nameIt(ex)}.`; const b=compare(m,pool); if(!b||!b.d) return ""; let {w,g}=b; /* one number too many can also be the next number, upside down */ const x1=b.ids.filter(k=>m.get(k)&&!w.get(k)); if(x1.length===1&&!b.ids.some(k=>w.get(k)&&!m.get(k))){ const n=pool.find(h=>h!==g&&(goalMono(h,M)||new Map()).get(x1[0])===-m.get(x1[0])); if(n){ g=n; w=goalMono(n,M); const P=M.steps[g.step].chain&&factorOf(x1,g), k=tell(x1[0]); return P&&(P.find(k=>k.miss&&k.fixed)||{}).miss||`Check where ${nameIt(k)} goes. Should you multiply or divide by it?`; } } const flip=b.ids.filter(k=>w.get(k)&&m.get(k)===-w.get(k)), miss=b.ids.filter(k=>w.get(k)&&!m.get(k)), more=b.ids.filter(k=>m.get(k)&&!w.get(k)), st=M.steps[g.step];
    if(flip.length){ if(flip.length>=w.size&&w.size>1) return "Your fraction is upside down. Check what goes on the top."; const P=st.chain&&factorOf(flip,g); if(P){ const k=P.find(k=>k.miss&&k.fixed); if(k) return k.miss; const z=P.find(k=>k.v!==1)||P[0]; return `Check where ${S.numH(z.t)} goes. ${uw(P[1])} has to cancel, so should you multiply or divide by it?`; } if(flip.length===1){ const k=tell(flip[0]); return `Check where ${nameIt(k)} goes. Should you multiply or divide by it?`; } if(flip.length===2&&flip.every(f=>f[0]!=="#")) return st.d.pair||`Check where ${nameIt(tell(flip[0]))} and ${nameIt(tell(flip[1]))} go.`; return st.d.pair||"All of the parts are there. Check what you multiply and what you divide."; }
    if(more.length&&!miss.length){ const k=tell(more[0]); return k&&k.v===1000?"Check your unit conversion with 1000.":`You don’t need ${nameIt(k)} in this step. Or is it in your work twice?`.replace(m.get(more[0])?" Or is it in your work twice?":"",""); }
    if(miss.length){ const P=st.chain&&factorOf(miss,g); if(P&&(miss.length>1||!tell(miss[0]).n)) return (P.find(k=>k.miss&&k.fixed)||{}).miss||`Your setup is missing the step that changes ${uw(P[1])} to ${uw(P[0])}.`; const k=tell(miss[0]); if(k&&k.of&&k.miss&&k.of.some(p=>p.id&&m.has(p.id))) return k.miss; if(k&&k.v===1000) return "Check the units. One of them has to be changed first."; return `Your ${sym?"equation":"setup"} does not have ${nameIt(k)}.`; }
    return "One of the numbers is in your setup more than once."; }
  function diagnose(E){ const z=strange(E.L); if(z) return odd(z); const x=E.L.find(x=>x.c.known&&x.c.known.extra); if(x) return x.c.known.miss||`You don’t need ${nameIt(x.c.known)}.`; if(E.m){ const t=explain(E.m,M.goals); if(t) return t; } return sums(E); }
  /* adding and subtracting: a wrong sign, or the wrong order */
  function sums(E){ const goals=M.goals.concat(M.K.filter(k=>k.of)), v=vecOf(E.t); if(goals.some(g=>eqv(v.map(z=>-z),g.vec))) return "The sign is the opposite of what it should be. Check the order that you subtract in."; for(const x of E.L){ const c=x.c; if(!c) continue; x.c={...c,vec:c.vec.map(z=>-z)}; const ok=goals.some(g=>eqv(vecOf(E.t),g.vec)); x.c=c; if(ok) return `Check the sign of ${c.known?nameIt(c.known):S.numH(x.q.t)}.`; } const miss=M.steps[0].F.keys&&M.steps[0].F.keys.map(k=>M.steps[0].id[k].known).filter(k=>k&&!E.L.some(x=>x.c.known===k)); if(miss&&miss.length===1&&M.steps.length===1) return `Your setup does not use ${nameIt(miss[0])}.`; return "This setup does not lead to the answer yet. Check what you add, subtract, multiply and divide."; }
  function wrongEq(a,b){ const L=[...leaves(a),...(b?leaves(b):[])], z=strange(L); if(z) return odd(z); const x=L.find(x=>x.k==="q"&&x.c&&x.c.known&&x.c.known.extra); if(x) return x.c.known.miss||`You don’t need ${nameIt(x.c.known)}.`;
    /* get the unknown alone: its power on this side minus the other */
    const syms=[...new Set(L.filter(x=>x.k==="v").map(x=>x.v))]; const st=M.steps.find(s=>!s.chain&&syms.includes(plain(s.F.vars[s.d.find].h)))||null; if(st){ const f=plain(st.F.vars[st.d.find].h), hold=L.filter(x=>x.k==="v"&&x.v===f), old=hold.map(x=>x.c); hold.forEach(x=>{ x.c={vec:[1,1,1,1],m:new Map([["@",1]])}; }); L.filter(x=>x.k==="v"&&x.v!==f).forEach(x=>{ x.c=(M.sym[x.v]||[]).find(c=>c.step===st.i)||x.c; }); const p=mono(a,M), r=b?mono(b,M):new Map(), m=p&&r&&join(new Map(p),r,-1); hold.forEach((x,i)=>{ x.c=old[i]; });
      const need=st.F.keys.find(k=>!syms.includes(plain(st.F.vars[k].h))); if(!L.some(x=>x.k==="q")&&need) return `Your equation does not have the ${st.F.vars[need].n}, ${st.F.vars[need].h}.`;
      if(m&&Math.abs(m.get("@"))===1){ const e=m.get("@"); m.delete("@"); const o=new Map([...m].map(([k,v])=>[k,-v*e])), t=explain(o,[st.goal],true); if(t) return t; } return st.d.pair||(goalMono(st.goal,M)?"All of the parts are there, but the equation is not true. Check what you multiply and what you divide.":"All of the parts are there, but the equation is not true. Check what you add, subtract, multiply and divide."); }
    return "This equation is not true. Check what you multiply and what you divide."; }
  /* units that cancel: the same unit and substance on the top and on the bottom */
  function cancels(t){ const up=[], dn=[], go=(t,e)=>{ if(t.k==="*"){ go(t.a,e); go(t.b,e); } else if(t.k==="/"){ go(t.a,e); go(t.b,-e); } else if(t.k==="q"&&t.q.r&&!/\//.test(t.q.r)) (e>0?up:dn).push(t.q); }; go(t,1); const id=x=>{ const u=unitOf(x.r,M); return u.u+"|"+(u.s||u.x||""); }, out=[]; up.forEach(x=>{ const j=dn.findIndex(y=>id(y)===id(x)); if(j>=0){ const y=dn.splice(j,1)[0]; [x,y].forEach(z=>{ const g=/^\s*/.exec(raw_(z))[0].length; out.push([z.n+g,z.e]); }); } }); return out; }
  function raw_(z){ return " ".repeat(Math.max(0,z.e-z.n-z.r.length))+z.r; }

  /* ---------- the verdict ---------- */
  const out=(o)=>({ok:false,wait:false,info,step:stepNow(),...o}); function stepNow(){ const i=M.steps.findIndex(s=>!seen.has(s.goal)&&!setup.has(s.goal)); return i<0?M.steps.length-1:i; }
  if(!raws.some(r=>String(r).trim())) return out({wait:true,msg:"Write your work first."});
  /* a right answer with right work wins, also when an earlier try is still on the page. Arithmetic that is wrong is still pointed out */
  if(final){ const f=flags.find(f=>f.num&&!f.soft||f.unit)||flags.find(f=>f.show); if(!f) return {ok:true,info,msg:q.good||"",final,step:M.steps.length-1}; }
  const f=flags.sort((a,b)=>a.line-b.line)[0]; if(f) return out({wait:!!f.soft,msg:f.msg,line:f.line,at:f.at});
  const L1=raws.map((t,i)=>[String(t).replace(/\s+/g,""),i]).filter(x=>x[0]), trap=(q.traps||[]).map(([re,m])=>[L1.find(x=>re.test(x[0])),m]).find(x=>x[0]); if(trap) return out({msg:trap[1],line:trap[0][1]});
  if(ready) return out({wait:true,right:true,msg:"Your setup is right. Now calculate the answer and write it after an equal sign."});
  const skip=!q.halve&&lastE&&lastE.imp&&lastE.m&&M.steps[M.steps.length-1].chain?explain(lastE.m,M.goals):""; if(skip) return out({wait:true,msg:skip});
  if(setup.size){ const w=M.final; return out({wait:true,right:true,msg:`Your work is right so far. The question asks for ${w.n?`the ${w.n}${w.u?` in ${uw(w)}`:""}`:uw(w)}.`}); }
  if(info.some(f=>f.good)) return out({wait:true,right:true,msg:`Your work is right so far. The question asks for ${M.final.n?`the ${M.final.n}${M.final.u?` in ${uw(M.final)}`:""}`:uw(M.final)}.`});
  if(wrote&&!usedNums) return out({wait:true,right:true,msg:"Your equation is right. Now write it with the numbers."});
  return out({wait:true,msg:"Write a calculation with the numbers from the question."}); }

/* ================= one correct answer, as typed lines ================= */
const textOf=(t,f,o={})=>{ const D=(x,c)=>{ if(x.k==="v") return f(x); if(x.k==="n") return x.t===""?"":String(x.t??x.n); if(x.k==="/") return `${/^[*/]$/.test(x.a.k)&&!o.nums?`(${D(x.a)})`:x.a.k==="v"||x.a.k==="n"?D(x.a):`(${D(x.a)})`}/${x.b.k==="v"||x.b.k==="n"?D(x.b):`(${D(x.b)})`}`; if(x.k==="^") return `(${D(x.a)})^${x.n}`; if(x.k==="+"||x.k==="-"){ const h=(D(x.a)?D(x.a)+" ":"")+(x.k==="-"?MINUS:"+")+" "+D(x.b); return c==="*"?`(${h})`:h; } const l=D(x.a,"*"), r=D(x.b,"*"); return x.x?`${l} × ${r}`:`${l}${o.nums?"":" "}${r}`; }; return D(t); };
function build(q,only,noAns){ const M=model(q), out=[]; M.steps.forEach((s,i)=>{ if(only!=null&&only!==i) return; const F=s.F, d=s.d, sf=d.ans&&d.ans.sf||Math.max(3,Math.min(5,M.N)), ansv=M.N>5&&!(d.ans&&d.ans.sf)?String(cut(s.goal.vec[0],6)).replace(/^-/,MINUS):show(s.goal.vec[0],sf), w=s.chain?d.want:F.vars[d.find], unit=uText(w)+(w.per?"/"+uText(w.per):""), end=`${ansv}${unit==="%"?"":" "}${unit}`.trim(); const tx=(k,x)=>{ const r=s.id[k], y=r&&r.goal?show(r.goal.vec[0]*r.k,sf):x.t; return `${y}${x.u==="%"?"":" "}${uText(x)}`.trim(); };
    if(s.chain){ const st=[].concat(d.start), nb=st[1]?1:0; out.push((st[1]?`(${tx("t0",st[0])}/${tx("b0",st[1])})`:tx("t0",st[0]))+d.factors.map((f,j)=>` × (${tx("t"+(j+1),f[0])}/${tx("b"+(j+nb),f[1])})`).join("")+(noAns?"":" = "+end)); return; }
    const h=x=>plain(F.vars[x.v].h).replace(/⁺/g,"+").replace(/⁻/g,"-"), nums=x=>x.v===d.find?h(x):`(${tx(x.v,F.vars[x.v])})`, line=(f,o)=>`${textOf(F.l,f,o)} = ${textOf(F.r,f,o)}`; out.push(line(h),line(nums,{nums:1})+(F.alone&&!noAns?" = "+end:"")); if(!F.alone&&!noAns) out.push(`${h({v:d.find})} = ${end}`); }); return out; }

/* ================= the look ================= */
const CSS=`
.cb{--b-ink:#1b2328;--b-body:#4a5257;--b-line:#cfdde1;--cb-edge:2px;--b-teal:#40BAD2;--b-deep:#1f8fa8;color:var(--b-body);font:400 16px/1.45 "InterSupSub","Inter",system-ui,Arial,sans-serif;display:grid;grid-template-columns:minmax(0,1fr);gap:14px}
.enr-page .cb,.enr .cb{--b-teal:var(--teal,#40BAD2);--b-deep:var(--teal-deep,#1f8fa8)}
.cb *{box-sizing:border-box}.cb button{font:inherit;color:inherit;cursor:pointer}.cb :focus-visible{outline:3px solid #1b2328;outline-offset:2px}.cb [hidden]{display:none!important}.cb-msg sub,.cb-msg sup,.cb-q sub,.cb-q sup{font-size:.72em;line-height:0}
.cb-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px 16px}.cb-nav{display:flex;flex-wrap:wrap;gap:6px}.cb-nav button{min-width:38px;height:38px;padding:0 10px;border:var(--cb-edge) solid var(--b-line);border-radius:19px;background:#fff;color:var(--b-deep);font-weight:600}.cb-nav button:hover{border-color:var(--b-teal)}.cb-nav button.done{background:#e3f6ea;border-color:#00843c;color:#00843c}.cb-nav button[aria-current=true]{background:var(--b-teal);border-color:var(--b-teal);color:#fff}.cb-nav button.done[aria-current=true]{background:#00843c;border-color:#00843c}
.cb-lv{display:inline-flex;gap:2px;padding:2px;border:1.5px solid var(--b-line);border-radius:10px;background:#fff}.cb-lv button{height:32px;padding:0 14px;border:2px solid transparent;border-radius:7px;background:transparent;color:var(--b-ink);font-weight:600}.cb-lv button:hover{background:#e7f6f9}.cb-lv button[aria-pressed=true]{background:#cdeaf3;border-color:#0e5f72}
.cb-q{display:flex;gap:16px;align-items:center;justify-content:space-between}.cb-q>div{min-width:0}.cb-q p{margin:0;font-size:20px;line-height:1.4;font-weight:600;color:var(--b-ink);max-width:44em;text-wrap:pretty}.cb-q small{display:block;margin-top:6px;font-size:14px;font-weight:400;color:#5f6b72}.cb-q small a{color:#0e5f72}
.cb .cb-check{flex:none;height:38px;padding:0 20px;border:0;border-radius:8px;background:var(--b-teal);color:#fff;font-weight:600}.cb .cb-check:hover{background:#2fa6be}
.cb-sheet{border:1.5px solid var(--b-line);border-radius:12px;background:#fff;overflow:hidden}.cb-lines{padding:10px 16px 6px;cursor:text;min-height:190px}
.cb-row{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 30px;align-items:center;gap:4px;border-bottom:1.5px solid var(--b-line)}.cb-row:has(.ml.on){border-color:var(--b-deep)}
.cb .cb-row .ml{min-height:58px;padding:6px 4px;border:0;border-radius:0;box-shadow:none;background:none}.cb .cb-row .ml-view{font-size:22px;line-height:1.9}
.cb-hint{position:absolute;left:4px;top:0;height:58px;display:flex;align-items:center;font-size:18px;color:#5f6b72;pointer-events:none}.cb-row:has(.ml.on) .cb-hint,.cb-row.full .cb-hint{display:none}
.cb-m{width:22px;height:22px;background:center/contain no-repeat}.cb-row.ok .cb-m{background-image:var(--bx-yes)}.cb-row.no .cb-m{background-image:var(--bx-x)}
.cb-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:56px;padding:8px 10px 8px 18px;border-top:1.5px solid var(--b-line)}.cb-msg{flex:1 1 auto;min-width:0;font-size:16px}.cb-bar.good{background:#e3f6ea}.cb-bar.good .cb-msg{color:#00692f;font-weight:600}.cb-bar.bad{background:#fde8e8}.cb-bar.bad .cb-msg{color:#8f0000;font-weight:600}.cb-bar.ask{background:#fdf5ef}.cb-bar.ask .cb-msg{color:#8a4b00;font-weight:600}.cb-msg b{color:var(--b-ink)}
.cb-acts{display:flex;gap:6px;flex:none}.cb .cb-acts button{height:38px;min-width:38px;padding:0 9px;display:flex;align-items:center;gap:6px;border:var(--cb-edge) solid var(--b-line);border-radius:8px;background:#fff;color:var(--b-deep);font-weight:600}.cb .cb-acts button:hover{border-color:var(--b-teal);background:#e7f6f9}.cb .cb-acts button:disabled{opacity:.35;cursor:default}.cb-acts svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.cb-model{border:1.5px solid var(--b-line);border-radius:12px;padding:12px 16px;background:#fff}.cb-model>b{color:var(--b-ink)}.cb-model .ml-view{font-size:20px;color:var(--b-ink);margin-top:4px}
.cb-steps:empty{display:none}.cb-steps .su:last-child{margin-bottom:0}.cb-end{padding:12px 18px;border-radius:10px;background:#e3f6ea;color:#00692f;font-weight:600}
@media (max-width:820px){.cb{gap:10px}.cb-q{align-items:flex-start}.cb-q p{font-size:18px}}
@media (max-width:560px){.cb-lines{padding:6px 10px}.cb .cb-row .ml-view{font-size:19px}.cb-row{grid-template-columns:minmax(0,1fr) 22px;gap:2px}.cb-hint{font-size:16px}.cb-bar{flex-wrap:wrap;padding:8px 10px}.cb-msg{flex-basis:100%}.cb-acts{margin-left:auto}.cb-q{flex-wrap:wrap}.cb-q>div{flex:1 1 100%}.cb .cb-check{margin-left:auto}.cb-lv button{padding:0 10px}}`;
const styles=()=>{ if(document.getElementById("cb-css")) return; const s=document.createElement("style"); s.id="cb-css"; s.textContent=CSS; document.head.append(s); };
const ICON={line:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',bin:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>'};

/* ================= the empty sheet ================= */
function sheet(host,o){ const M=model(o.q); let rows=[]; host.innerHTML=`<div class="cb-sheet"><div class="cb-lines"></div><div class="cb-bar"><div class="cb-msg" role="status"></div><div class="cb-acts"><button type="button" data-tok data-a="line">${ICON.line}New line</button><button type="button" data-tok data-a="bin" aria-label="Clear all of your work" title="Clear all of your work">${ICON.bin}</button></div></div></div>`;
  const box=host.querySelector(".cb-lines"), bar=host.querySelector(".cb-bar"), msg=host.querySelector(".cb-msg"), get=()=>rows.map(r=>r.L.value), big=Object.values(M.vars).map(v=>plain(v.h)).find(h=>/^Δ/.test(h)), frac=M.steps.some(s=>s.chain||(function f(t){ return t.k==="/"||t.a&&f(t.a)||t.b&&f(t.b); })(s.F.sol));
  const foot=()=>{ const L=get().filter(t=>t.trim()); if(!L.length) return "Write your work the way you would on paper. Press Enter for a new line."; if(L.length<2&&frac&&!L.some(t=>/[/÷]/.test(t))) return "Type <b>/</b> to make a fraction and <b>x</b> to multiply."; if(big&&!L.some(t=>/delta|Δ|d[A-Z]/i.test(t))) return `Type <b>delta ${big[1]}</b> for Δ${big[1]}. Press Enter for a new line.`; return "Press Enter for a new line. Units and names are up to you, but the answer needs its unit."; };
  const quiet=()=>{ bar.className="cb-bar"; const t=foot(); if(msg.innerHTML!==t) msg.innerHTML=t; rows.forEach(r=>{ r.el.className="cb-row"+(r.L.value?" full":""); }); host.querySelector('[data-a="bin"]').disabled=!get().some(t=>t); }, hints=()=>rows.forEach((r,i)=>{ r.h.hidden=!(i===0&&rows.length===1); r.L.input.setAttribute("aria-label",`Line ${i+1} of your work`); }), fire=()=>{ quiet(); hints(); o.onChange&&o.onChange(get()); };
  function add(at,text=""){ const el=document.createElement("div"); el.className="cb-row"; el.innerHTML='<div class="cb-w"></div><span class="cb-m" aria-hidden="true"></span><span class="cb-hint">Type your work here</span>'; box.insertBefore(el,rows[at]?rows[at].el:null); const r={el,h:el.querySelector(".cb-hint")};
    r.L=A.MATHLINE.line(el.firstChild,{label:"Your work",read:M.read,value:text,max:300,onInput:fire,onLeave:d=>{ const n=rows[rows.indexOf(r)+d]; if(n){ n.L.focus(); const e=n.L.input.value.length; n.L.input.setSelectionRange(e,e); n.L.paint(); } },onEnter:()=>{ const i=rows.indexOf(r), a=r.L.input.selectionStart, t=r.L.value; if(!t.trim()&&i===rows.length-1) return; /* like in a text editor: what comes after the cursor moves down */ if(a<t.length&&a>0){ r.L.set(t.slice(0,a).trimEnd()); add(i+1,t.slice(a).trimStart()); rows[i+1].L.input.setSelectionRange(0,0); } else add(a===0&&t?i:i+1); fire(); (a===0&&t?rows[i]:rows[i+1]).L.focus(); }});
    r.L.input.addEventListener("keydown",e=>{ const i=rows.indexOf(r); if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){ e.stopImmediatePropagation(); e.preventDefault(); o.onEnter&&o.onEnter(); return; } if(e.key==="Backspace"&&r.L.input.selectionStart===0&&r.L.input.selectionEnd===0&&rows.length>1&&i>0){ e.preventDefault(); const p=rows[i-1], n=p.L.value.length, t=r.L.value; drop(i); p.L.set(p.L.value+t); p.L.focus(); p.L.input.setSelectionRange(n,n); p.L.paint(); fire(); } },true);
    r.L.input.addEventListener("paste",e=>{ const t=(e.clipboardData&&e.clipboardData.getData("text")||"").replace(/\r/g,""); if(!/\n/.test(t.trim())) return; e.preventDefault(); const L=t.split("\n").filter(x=>x.trim()), i=rows.indexOf(r); r.L.set(r.L.value+L[0]); L.slice(1,20).forEach((x,j)=>add(i+1+j,x)); fire(); rows[Math.min(i+L.length,rows.length)-1].L.focus(); });
    rows.splice(at,0,r); return r; }
  const drop=i=>{ rows[i].el.remove(); rows.splice(i,1); };
  const set=L=>{ rows.forEach(r=>r.el.remove()); rows=[]; (L&&L.length?L:[""]).forEach((t,i)=>add(i,t)); quiet(); hints(); };
  box.addEventListener("pointerdown",e=>{ if(e.target===box){ e.preventDefault(); const last=rows[rows.length-1]; if(last.L.value.trim()&&e.clientY>last.el.getBoundingClientRect().bottom){ add(rows.length); fire(); } rows[rows.length-1].L.focus(); } });
  host.querySelector(".cb-acts").addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b) return; if(b.dataset.a==="line"){ if(rows[rows.length-1].L.value.trim()) add(rows.length); fire(); rows[rows.length-1].L.focus(); } else { set([]); fire(); rows[0].L.focus(); } });
  set(o.state);
  return {get,set,say(c,t,r){ quiet(); bar.className="cb-bar "+c; msg.innerHTML=t; rows.forEach((x,i)=>{ const f=r&&r.info&&r.info[i], bad=r&&r.line===i; x.el.classList.toggle("no",!!bad&&c==="bad"); x.L.wrong(bad&&r.at||null); if(f&&f.cut&&f.good&&!bad) x.L.cut(f.cut); x.el.classList.toggle("ok",!!x.L.value.trim()&&(r&&r.ok?i===r.final.line||!!f&&!!f.good:!!f&&!!f.good&&!bad&&!!r&&(r.line==null||i<r.line))); }); }}; }

/* ================= Easy and Medium: the setups, one step below the other ================= */
function guided(host,o){ const q=o.q, D=stepsOf(q), help=o.level===1?"numbers":"cards", got=(o.state||[]).slice(); host.innerHTML='<div class="cb-steps"></div>'; const box=host.firstChild; let gone=false;
  const text=r=>{ const v=got[r.from], x=num(v)*(r.k||1); return r.k===-1?(/^[−-]/.test(v)?v.replace(/^[−-]/,""):MINUS+v):r.k&&r.k!==1?show(x,Math.max(3,sfOf(v))):v; };
  const end=()=>{ const e=document.createElement("div"); e.className="cb-end"; e.setAttribute("role","status"); e.innerHTML=(D.length>1?"Every step is right. ":"")+(q.good||(D.length>1?"":"Correct.")); if(e.innerHTML) box.append(e); };
  function step(i,first){ if(gone||i>=D.length){ end(); return; } const d=fill(D[i],text), m=S.mount(box,{...d,title:D.length>1?`Step ${i+1}. ${d.title||""}`:"",say:d.say&&D.length>1?d.say:"",good:i===D.length-1?"Correct.":d.good||"Correct.",help,done:(v,x)=>{ if(gone) return; got[i]=x.text; o.onChange&&o.onChange(got); if(i===D.length-1) o.onDone&&o.onDone(); step(i+1); }}); if(!first&&i&&m.el.scrollIntoView) m.el.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth",block:"nearest"}); }
  /* steps that were finished on an earlier visit */
  const old=got.slice(0,D.length); got.length=0; let n=0; old.forEach((t,i)=>{ const L=build(q,i,true), d=D[i], M=model(q), w=M.steps[i].goal; got[i]=t; n++; const e=document.createElement("div"); e.className="su ok"; e.innerHTML=`${D.length>1?`<h4 class="su-t">Step ${i+1}. ${d.title||""}</h4>`:""}<div class="ml-view">${M.read(L[L.length-1]).html()}</div><div class="su-line"><b class="su-r">${S.numH(t)} ${uw(w)}</b></div>`; box.append(e); });
  step(n,true); return {end(){ gone=true; }}; }

/* ================= questions with checking ================= */
const LEVELS=["Easy","Medium","Hard"];
function quiz(host,Qs,o={}){ styles(); const pick=o.levels!==false, key=o.key||"calc-builder", PARTS=["d","ok","t","w"], load=()=>{ let m={}; try{ m=JSON.parse(localStorage.getItem(key))||{}; }catch(e){} PARTS.forEach(k=>m[k]=m[k]||{}); return m; }; let mem=load(), full=false, cur=0, pad=null, G=null;
  const keep=()=>{ if(!full){ const m=load(); PARTS.forEach(k=>{ if(mem[k][id()]!==undefined) m[k][id()]=mem[k][id()]; }); m.at=cur; if(pick) m.lv=lv; mem=m; } try{ localStorage.setItem(key,JSON.stringify(mem)); full=false; }catch(e){ full=true; } };
  host.classList.add("cb"); host.dataset.nofmt=""; host.innerHTML=`${Qs.length>1||pick?`<div class="cb-top">${Qs.length>1?`<nav class="cb-nav" aria-label="Questions">${Qs.map((q,i)=>`<button type="button" data-tok data-i="${i}" aria-label="Question ${i+1}">${i+1}</button>`).join("")}</nav>`:"<span></span>"}${pick?`<div class="cb-lv" role="group" aria-label="Level">${LEVELS.map((n,i)=>`<button type="button" data-tok data-l="${i+1}">${n}</button>`).join("")}</div>`:""}</div>`:""}<div class="cb-q"><div></div><button type="button" data-tok class="cb-check">Check</button></div><div class="cb-pad"></div><div class="cb-model" hidden></div>`;
  const $=s=>host.querySelector(s); cur=Qs[mem.at]?mem.at:0; const Q=()=>Qs[cur]; let lv=pick&&LEVELS[mem.lv-1]?mem.lv:o.level||0; const at=()=>lv||Q().level||3, id=()=>at()+"-"+cur;
  const nav=()=>host.querySelectorAll(".cb-nav button").forEach(b=>{ b.setAttribute("aria-current",String(+b.dataset.i===cur)); b.classList.toggle("done",!!mem.ok[at()+"-"+b.dataset.i]); });
  /* after three tries: the setup of the step that needs help. After five: with its answer */
  function modelBox(step){ const m=$(".cb-model"), n=mem.t[id()]||0; m.hidden=at()!==3||n<3||!!mem.ok[id()]; if(m.hidden) return; const M=model(Q()), D=stepsOf(Q()), i=step??0; m.innerHTML=`<b>${D.length>1?`Step ${i+1}. ${D[i].title||""} `:""}The setup can be:</b>${build(Q(),i,n<5).slice(-(n<5?1:2)).map(t=>`<div class="ml-view">${M.read(t).html()}</div>`).join("")}`; }
  function show1(){ const q=Q(); $(".cb-q>div").innerHTML=o.bare?"":`<p>${rich(q.ask)}</p>${q.src?`<small>${q.src}</small>`:""}`; $(".cb-check").hidden=at()!==3; nav(); host.querySelectorAll(".cb-lv button").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.l===at()))); if(G) G.end(); G=pad=null; const h=$(".cb-pad"), k=id();
    if(at()===3) pad=sheet(h,{q,state:mem.d[k],onChange:s=>{ mem.d[k]=s; keep(); },onEnter:check}); else G=guided(h,{q,level:at(),state:mem.d[k],onChange:s=>{ mem.d[k]=s.slice(); keep(); },onDone:()=>{ mem.ok[k]=1; keep(); nav(); o.onCheck&&o.onCheck({ok:true},0); }}); modelBox(0); }
  const go=i=>{ if(!full) mem=load(); cur=i; keep(); show1(); }, toLevel=l=>{ if(!full) mem=load(); lv=l; keep(); show1(); };
  if($(".cb-nav")) $(".cb-nav").addEventListener("click",e=>{ const b=e.target.closest("[data-i]"); if(b&&+b.dataset.i!==cur) go(+b.dataset.i); }); if(pick) $(".cb-lv").addEventListener("click",e=>{ const b=e.target.closest("[data-l]"); if(b&&+b.dataset.l!==at()) toLevel(+b.dataset.l); });
  /* the same wrong answer again is not a new try */
  function check(){ if(!pad) return; const L=pad.get(), r=grade(Q(),L), k=id(); if(r.ok) mem.ok[k]=1; else if(!r.wait){ const now=JSON.stringify(L.map(t=>t.replace(/\s+/g,"")).filter(Boolean)); if(mem.w[k]!==now){ mem.w[k]=now; mem.t[k]=(mem.t[k]||0)+1; } } keep(); pad.say(r.ok?"good":r.wait?r.right?"good":"ask":"bad",(r.ok?"Correct. ":"")+r.msg,r); nav(); modelBox(r.step); if(o.onCheck) o.onCheck(r,mem.t[k]||0); return r; }
  $(".cb-check").addEventListener("click",check); show1(); return {go,level:toLevel,check,get pad(){ return pad; }}; }
const rich=t=>String(t).replace(/(\d\.?) (?=(?:[a-zA-Zμ°]{1,3}|kPa|J\/g·K|g\/cm|days)(?![a-zA-Z]))/g,"$1\u00a0").replace(/\{([^}]+)\}/g,(_,f)=>`<span style="white-space:nowrap">${S.chem(f)}</span>`).replace(/->/g,"→");
const ask=(host,q,o={})=>quiz(host,[q],{levels:false,level:q.level||3,...o});
A.CALCPAD={quiz,ask,grade,build,model,rich};
})();
