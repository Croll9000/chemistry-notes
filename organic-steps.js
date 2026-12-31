/* organic-steps.js: predicting the products of organic reactions, one step at a time. Load after site.js (and work.js for the worked examples),
   with organic-steps.css. Everything is added to AS.ORG.

   A reaction is {k, r:[SMILES or "H2", "OH-", "[O]"], cond, n}. k is what happens to the atoms:
     sub (one H is replaced)   add (atoms add across a C=C or C≡C)   join (an –OH and an H leave as water; the first molecule loses the –OH)
     elim (an H and –OH or –X leave neighboring carbons)   swap (OH− replaces a halogen)   water (H2O replaces a halogen on a tertiary carbon)   hx (Br of HBr replaces the –OH of an alcohol, and water leaves)   base (OH− splits an ester)   oxid ([O] takes 2 H)
     crack (a chain breaks into an alkane and an alkene)   poly (three monomers link)
   O.takeApart(host, {items:[reaction], how, enr})   students click the bonds that break, join the pieces, then write the formulas
                                                     drag:true = whole pieces follow the pointer, and join when they are close        formulas:false = leaves out the last step
   O.workRx(host, [{label, ask, rx, steps:[[words, "START" or "END" or "=equation" or math], …]}], {enr})   worked examples with pictures drawn from the reaction
   O.fillEq(host, {items:[{q, eq:["C3H8 + ", {n:5}, " O2 → ", {f:"CO2"}], tally:true, hint, why}]})   students type coefficients and formulas into an equation
   O.arrowGame(host, {items:[{label, a, b, R}]})   students drag each curved arrow of a mechanism
   O.siteGame(host, {items:[…]})   students click what gives the electron pair and what accepts it
   O.mechFig(species, arrows, {tags})   a still picture of a step, with lone pairs and arrows
   O.cite([html, …])   the Data Sources box above the Learning Check */
(function(){ const A=window.AS, O=A&&A.ORG, RX=O&&O.RX; if(!RX) return;
const INK="#1b2328", RED="#C40000", BRK="#0070C0", FRM="#E00000", GRAY="#5f6b72", TEAL="#0e5f72", ORG="#b26a00", VAL={C:4,N:3,O:2,H:1,F:1,Cl:1,Br:1,I:1};
const F=n=>(+n).toFixed(1), key=(a,b)=>a<b?a+"_"+b:b+"_"+a, subs=s=>String(s).replace(/([A-Za-z)\]])(\d+)/g,"$1<sub>$2</sub>");
const el=(t,c,h)=>{ const e=document.createElement(t); if(c) e.className=c; if(h!=null) e.innerHTML=h; return e; };

/* ---------- species and reactions ---------- */
function species(s,g){ const x=RX.X();
  if(s==="H2"){ const a=RX.add(x,"H",{g}), b=RX.add(x,"H",{g}); RX.bond(x,a,b); return x; }
  if(s==="H+"){ RX.add(x,"H",{g,ch:1}); return x; }
  if(s==="[O]"){ RX.add(x,"O",{g}); x.loose=1; return x; }
  let m=s.match(/^(Br|Cl|I|Na|K)([+-])$/); if(m){ RX.add(x,m[1],{g,ch:m[2]==="+"?1:-1}); return x; }
  if(s==="OH-"){ const o=RX.add(x,"O",{g,ch:-1}), h=RX.add(x,"H",{g}); RX.bond(x,o,h); return x; }
  /* a carbocation: "CC(C)C +1" is a carbocation at atom 1 of the chain, which has lost one H */
  if((m=s.match(/^(\S+) \+(\d+)$/))){ const y=RX.smi(m[1],g), id=y.map[+m[2]], h=RX.Hs(y,id)[0]; y.atoms=y.atoms.filter(a=>a.id!==h); RX.unbond(y,id,h); RX.at(y,id).ch=1; return y; }
  /* an alcohol that took an H+ from an acid: "CO +H" */
  if((m=s.match(/^(\S+) \+H$/))){ const y=RX.smi(m[1],g), o=y.atoms.find(a=>a.el==="O").id, h=RX.add(y,"H",{g}); RX.bond(y,o,h); RX.at(y,o).ch=1; return y; }
  return RX.smi(s,g); }
const cat=(g,t)=>O.groups(g).find(x=>x.t===t), nbC=(g,i)=>RX.nb(g,i).filter(v=>RX.el(g,v)==="C"), H1=(g,i)=>RX.Hs(g,i)[0];
/* builds the starting graph G, the bonds that break, the bonds that form, and the graph of the products P */
function build(q){ const xs=q.r.map((s,i)=>species(s,i+1)), G=RX.merge(...xs), m=q.r.map(s=>{ try{ return /^(H2|OH-|\[O\])$/.test(s)?null:O.parse(s); }catch(e){ return null; } }), brk=[], frm=[], ch={}; const id=(i,a)=>xs[i].map[a];
  const CC=x=>x.bonds.find(b=>b.o>1&&RX.el(x,b.a)==="C"&&RX.el(x,b.b)==="C");
  const ends=x=>{ const b=x.bonds[0]; return RX.el(x,b.a)==="H"?[b.a,b.b]:RX.el(x,b.b)==="H"?[b.b,b.a]:[b.a,b.b]; };
  if(q.k==="sub"){ const g=xs[0], c=q.on!=null?g.map[q.on]:g.atoms.find(a=>a.el==="C"&&H1(g,a.id)).id, [x,y]=ends(xs[1]), h=H1(g,c); brk.push([c,h],[x,y]); frm.push([c,x],[h,y]); }
  if(q.k==="add"){ const g=xs[0], b=CC(g); let x, y; if(q.r[1]==="O"){ y=xs[1].map[0]; x=H1(xs[1],y); } else [x,y]=ends(xs[1]); const more=RX.Hs(g,b.a).length>=RX.Hs(g,b.b).length; const [cH,cX]=more?[b.a,b.b]:[b.b,b.a]; brk.push([b.a,b.b],[x,y]); frm.push([cH,x],[cX,y]); }
  if(q.k==="join"){ const ga=cat(m[0],"acid")||cat(m[0],"alcohol"), acid=ga.t==="acid", c=id(0,ga.c), o=id(0,ga.atoms[acid?2:1]), gb=cat(m[1],"alcohol")||cat(m[1],"amine"), n=id(1,gb.atoms[1]), h=H1(xs[1],n); brk.push([c,o],[n,h]); frm.push([c,n],[o,h]); }
  if(q.k==="elim"){ const g=xs[0], z=cat(m[0],"alcohol")||cat(m[0],"halide"), c=id(0,z.c), x=id(0,z.atoms[1]), be=nbC(g,c).filter(v=>H1(g,v)).sort((a,b)=>RX.Hs(g,a).length-RX.Hs(g,b).length)[0], h=H1(g,be); brk.push([c,x],[be,h]); frm.push([c,be],[x,h]); }
  if(q.k==="swap"){ const z=cat(m[0],"halide"), c=id(0,z.c), x=id(0,z.atoms[1]), o=xs[1].atoms.find(a=>a.el==="O").id; brk.push([c,x]); frm.push([c,o]); ch[o]=0; ch[x]=-1; }
  if(q.k==="water"){ const z=cat(m[0],"halide"), c=id(0,z.c), x=id(0,z.atoms[1]), o=xs[1].map[0], h=H1(xs[1],o); brk.push([c,x],[o,h]); frm.push([c,o],[x,h]); }
  if(q.k==="hx"){ const z=cat(m[0],"alcohol"), c=id(0,z.c), o=id(0,z.atoms[1]), [h,x]=ends(xs[1]); brk.push([c,o],[h,x]); frm.push([c,x],[o,h]); }
  if(q.k==="base"){ const z=cat(m[0],"ester"), c=id(0,z.c), o=id(0,z.o), u=xs[1].atoms.find(a=>a.el==="O").id, h=H1(xs[1],u); brk.push([c,o],[u,h]); frm.push([c,u],[o,h]); }
  if(q.k==="oxid"){ const g=xs[0], z=cat(m[0],"alcohol"), c=id(0,z.c), o=id(0,z.atoms[1]), w=xs[1].atoms[0].id, h1=H1(g,c), h2=H1(g,o); brk.push([c,h1],[o,h2]); frm.push([c,o],[w,h1],[w,h2]); }
  if(q.k==="crack"){ const g=xs[0], b=g.bonds.filter(b=>RX.el(g,b.a)==="C"&&RX.el(g,b.b)==="C")[q.at||1], c=b.b, d=nbC(g,c).find(v=>v!==b.a), h=H1(g,d); brk.push([b.a,c],[d,h]); frm.push([b.a,h],[c,d]); }
  if(q.k==="poly"){ const B=xs.map(x=>{ const b=CC(x); return RX.Hs(x,b.a).length>=RX.Hs(x,b.b).length?[b.a,b.b]:[b.b,b.a]; }); B.forEach(b=>brk.push(b)); for(let i=0;i<B.length-1;i++) frm.push([B[i][1],B[i+1][0]]); }
  const cut=RX.clone(G); brk.forEach(([a,b])=>{ const o=RX.bo(cut,a,b); o>1?RX.bond(cut,a,b,o-1):RX.unbond(cut,a,b); }); Object.keys(ch).forEach(i=>RX.at(cut,+i).ch=ch[i]);
  const P=RX.clone(cut); frm.forEach(([a,b])=>RX.bond(P,a,b,RX.bo(P,a,b)+1)); P.atoms.forEach(a=>{ a.g=0; }); return {q,G,cut,P,brk,frm}; }

/* the same atom or bond in a symmetrical molecule has the same color */
function colors(g,skip){ let c=new Map(g.atoms.map(a=>[a.id,a.el+a.ch])); const hs=s=>{ let h=5381; for(let i=0;i<s.length;i++) h=(h*33^s.charCodeAt(i))>>>0; return h.toString(36); };
  for(let k=0;k<12;k++) c=new Map(g.atoms.map(a=>[a.id,hs(c.get(a.id)+"|"+g.bonds.filter(b=>b.a===a.id||b.b===a.id).map(b=>b.o+c.get(b.a===a.id?b.b:b.a)).sort().join())])); return c; }
const print=g=>[...colors(g).values()].sort().join();
const bkey=(c,p)=>[c.get(p[0]),c.get(p[1])].sort().join("~");
const free=(g,i)=>{ const a=RX.at(g,i); if(!VAL[a.el]) return 0; const used=g.bonds.filter(b=>b.a===i||b.b===i).reduce((s,b)=>s+b.o,0); return Math.max(0,VAL[a.el]+(a.el==="C"||a.el==="H"?-Math.abs(a.ch):a.ch)-used); };
const counts=f=>{ const c={}; f.atoms.forEach(a=>c[a.el]=(c[a.el]||0)+1); return c; }, sameC=(a,b)=>Object.keys({...a,...b}).every(k=>(a[k]||0)===(b[k]||0));

/* ---------- which reaction happens ----------
   A tertiary haloalkane reacts with water by SN1. A strong base takes an H from it instead (elimination), because the base can't reach the crowded carbon.
   Bromine replaces an H on the carbon that has the fewest H atoms. */
/* benzene: while the catalyst holds the halogen, that halogen is + and the iron is −. In the last step the Br–Fe bond's electrons take the H+ */
const easFix=rx=>{ if(!rx||!rx.states||rx.type!=="Electrophilic aromatic substitution") return rx; const [a,b]=rx.states, G=a.g, fe=G.atoms.find(z=>z.el==="Fe"), B=RX.nb(G,fe.id)[0]; RX.at(G,B).ch=1; RX.at(G,fe.id).ch=-1; const H=b.arrows[0].from.bond.find(z=>RX.el(b.g,z)==="H"); b.arrows.push({from:{bond:[B,fe.id]},to:{atom:H}}); return rx; };
/* the ring keeps its shared electrons, so it doesn't add HX or water */ const ringAdd=(inp,rx)=>rx&&/^Addition/.test(rx.type||"")&&inp.m1&&O.classify(inp.m1)==="aromatic"&&(t=>!inp.m1.bonds.some(b=>b.o>1&&!t.has(b.a)&&!t.has(b.b)))(new Set(O.rings(inp.m1).filter(r=>O.isAromatic(inp.m1,r)).flat()))?{none:"Benzene doesn't add this reagent the way an alkene does. Its ring of shared electrons is unusually stable.",hint:"Try Br<sub>2</sub> or Cl<sub>2</sub> with the iron (III) catalyst."}:rx;
const react0=inp=>ringAdd(inp,easFix(reactS(inp))), reactS=RX.react; RX.react=function(inp){ const m=inp.m1, R=inp.R; if(m&&!inp.m2){ const hal=O.groups(m).filter(x=>x.t==="halide");
    if(hal.length===1&&!O.rings(m).length){ const g=RX.fromMol(m,1), C=g.map[hal[0].c], X=g.map[hal[0].atoms[1]];
      if(nbC(g,C).length===3&&RX.el(g,X)!=="F"){ if(R.has("NaOH")) return {none:"The three carbon groups keep the hydroxide ion from reaching this carbon. A strong base like NaOH takes an H from a neighboring carbon instead, so the main reaction is elimination.",hint:"Use KOH to see the elimination, or use H<sub>2</sub>O to see the substitution (SN1)."};
        if(R.has("H2O")&&!R.has("KOH")) return sn1(m,g,C,X); } }
    if(R.has("Br2")&&R.has("UV")&&!(inp.pick&&inp.pick.c!=null)&&O.saturated(m)&&!hal.length){ const g=RX.fromMol(m,1), L=m.atoms.map((a,i)=>i).filter(i=>g.map[i]!=null&&RX.el(g,g.map[i])==="C"&&H1(g,g.map[i])).sort((a,b)=>RX.Hs(g,g.map[a]).length-RX.Hs(g,g.map[b]).length); if(L.length) return react0({...inp,pick:{c:L[0]}}); } }
  /* HBr turns the –OH of an alcohol into water, which leaves */
  if(m&&!inp.m2&&R.has("HBr")&&!R.has("Cr")&&!R.has("H2SO4")&&O.saturated(m)){ const al=O.groups(m).filter(x=>x.t==="alcohol"); if(al.length===1&&O.groups(m).length===1){ const g=RX.fromMol(m,1); return hx(m,g,g.map[al[0].c],g.map[al[0].atoms[1]]); } }
  /* a secondary or tertiary alcohol loses water below 180 °C, so it makes the alkene at 140 °C too */
  if(m&&!inp.m2&&R.has("H2SO4")&&R.has("heat")&&!R.has("Cr")){ const al=O.groups(m).filter(x=>x.t==="alcohol"); if(al.length===1&&O.groups(m).length===1){ const g=RX.fromMol(m,1); if(nbC(g,g.map[al[0].c]).length>1){ const Q=new Set(R); Q.delete("heat"); Q.add("heat2"); return react0({...inp,R:Q}); } } }
  return react0(inp); };
function hx(m,g,C,o){ const w=RX.smi("O",2), u=w.map[0], h=RX.add(w,"H",{g:2}), Y=RX.X(), x=RX.add(Y,"Br",{g:3,ch:-1}), one=nbC(g,C).length<2, st=(g,text,arrows)=>({g,text,arrows}); RX.bond(w,u,h); RX.at(w,u).ch=1; const G=RX.merge(g,w,Y);
  const a=RX.clone(G); RX.unbond(a,u,h); RX.at(a,u).ch=0; RX.bond(a,o,h); RX.at(a,o).ch=1; RX.at(a,h).g=1; const b=RX.clone(a); RX.unbond(b,C,o); RX.at(b,o).ch=0; b.atoms.forEach(z=>{ if(z.id===o||RX.nb(b,o).includes(z.id)) z.g=1.5; });
  const p=RX.clone(b); RX.bond(p,C,x); RX.at(p,C).ch=0; RX.at(p,x).ch=0; RX.at(p,x).g=1; if(!one) RX.at(b,C).ch=1; const prod=RX.sub(p,RX.frags(p).find(ids=>ids.includes(C)));
  const S=[st(G,"",[{from:{atom:o},to:{atom:h}},{from:{bond:[u,h]},to:{atom:u}}])], add={from:{atom:x},to:{atom:C}}, off={from:{bond:[C,o]},to:{atom:o}};
  if(one) S.push(st(a,"Step 1: the oxygen of the alcohol takes an H<sup>+</sup> from the acid. The –OH becomes –OH<sub>2</sub><sup>+</sup>.",[add,off]),st(p,"Step 2: Br<sup>−</sup> bonds to the carbon, and a water molecule leaves.",[]));
  else S.push(st(a,"Step 1: the oxygen of the alcohol takes an H<sup>+</sup> from the acid. The –OH becomes –OH<sub>2</sub><sup>+</sup>.",[off]),st(b,"Step 2 (slow): a water molecule leaves, and a carbocation is left.",[add]),st(p,"Step 3 (fast): Br<sup>−</sup> bonds to the positive carbon.",[]));
  return {type:`Substitution (${one?"SN2":"SN1"})`,family:"swap",mech:true,main:O.name(RX.toMol(prod)),eq:`${O.condensed(m)} + HBr → ${RX.label(prod)} + H<sub>2</sub>O`,note:"OH<sup>−</sup> is a poor leaving group, so Br<sup>−</sup> can’t replace it directly. The acid turns the –OH into –OH<sub>2</sub><sup>+</sup>, and then water, a good leaving group, leaves.",states:S}; }
function sn1(m,g,C,X){ const w=RX.smi("O",2), v=RX.smi("O",3), o=w.map[0], u=v.map[0], h=H1(w,o), G=RX.merge(w,g,v), x=RX.el(g,X), st=(g,text,arrows,more)=>Object.assign({g,text,arrows},more||{});
  const a=RX.clone(G); RX.unbond(a,C,X); RX.at(a,C).ch=1; RX.at(a,X).ch=-1; RX.at(a,X).g=2.5; const b=RX.clone(a); RX.bond(b,C,o); RX.at(b,C).ch=0; RX.at(b,o).ch=1; b.atoms.forEach(z=>{ if(z.g===2) z.g=1; });
  const p=RX.clone(b); RX.unbond(p,o,h); RX.bond(p,u,h); RX.at(p,u).ch=1; RX.at(p,o).ch=0; RX.at(p,h).g=3; const prod=RX.sub(p,RX.frags(p).find(ids=>ids.includes(C)));
  return {type:"Substitution (SN1)",family:"swap",mech:true,main:O.name(RX.toMol(prod)),eq:`${O.condensed(m)} + H<sub>2</sub>O → ${RX.label(prod)} + H${x}`,
    note:`Three carbon groups crowd this carbon, so nothing can reach it from behind. The ${x} leaves first and makes a carbocation, which the three carbon groups stabilize. Then water bonds to it. The slow first step has only one particle in it, the haloalkane, so this is SN1. The H<sup>+</sup> and ${x}<sup>−</sup> stay in the water as H${x}(aq).`,
    states:[st(G,"",[{from:{bond:[C,X]},to:{atom:X,dy:14},bend:-1}]),st(a,`Step 1 (slow): the C–${x} bond breaks. ${x} leaves with both electrons as ${x}<sup>−</sup>, and a carbocation is left.`,[{from:{atom:o,dy:-14},to:{atom:C,dy:-12}}],{lp:[o]}),
      st(b,"Step 2 (fast): a lone pair on the oxygen of water bonds to the positive carbon.",[{from:{atom:u,dy:-14},to:{atom:h,dy:-10}},{from:{bond:[o,h]},to:{atom:o,dy:12},bend:-1}],{lp:[u]}),st(p,"Step 3 (fast): another water molecule takes the extra H<sup>+</sup>, and the alcohol is left.",[])]}; }

/* ---------- pictures ---------- */
/* the molecules in rows that fit the width W. extra: atoms that come first in reading order keep their place */
function flow(g,W,o={}){ const pos={}, plus=[], fr=RX.frags(g).map(ids=>{ const f=RX.sub(g,ids), l=RX.layout(f), ys=ids.map(i=>l.pos[i][1]), wide=i=>{ const a=RX.at(g,i); return a.lab?Math.max(0,a.lab.replace(/<[^>]+>/g,"").length*4.8-12):0; }, y0=Math.min(...ys), x0=Math.min(...ids.map(i=>l.pos[i][0]-wide(i))); return {ids,p:l.pos,x0,y0,w:Math.max(...ids.map(i=>l.pos[i][0]+wide(i)))-x0,h:Math.max(...ys)-y0}; });
  /* far: more room between particles, so an arrow that starts at a lone pair doesn't cross the plus sign */ const gap=o.plus===false?44:o.far?86:62, pad=o.pad||30, rows=[]; let row=null; fr.forEach(f=>{ if(!row||row.w+gap+f.w>W-2*pad){ row={w:f.w,h:f.h,L:[f]}; rows.push(row); } else { row.w+=gap+f.w; row.h=Math.max(row.h,f.h); row.L.push(f); } });
  const w=Math.max(o.min||0,...rows.map((r,i)=>r.w+(o.plus!==false&&i<rows.length-1?46:0)))+2*pad; let y=pad+(o.top||0); rows.forEach((r,ri)=>{ let x=(w-r.w)/2; r.L.forEach((f,i)=>{ if(i&&o.plus!==false) plus.push([x-(o.far?33:gap/2),y+r.h/2]); f.ids.forEach(id=>{ pos[id]=[f.p[id][0]-f.x0+x,f.p[id][1]-f.y0+y+(r.h-f.h)/2]; }); x+=f.w+gap; }); if(ri<rows.length-1&&o.plus!==false) plus.push([Math.min(w-14,x-gap/2),y+r.h/2]); y+=r.h+52; });
  return {pos,plus,W:w,H:y-52+pad+(o.bot||0)}; }
const plusSVG=L=>L.plus.map(([x,y])=>`<text x="${F(x)}" y="${F(y+7)}" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-weight="700" font-size="22" fill="${GRAY}">+</text>`).join("");
const svg=(L,s,o={})=>`<svg viewBox="0 0 ${F(L.W)} ${F(L.H)}" width="${F(L.W*(o.k||1.2))}" style="max-width:100%;height:auto;overflow:visible;display:block;margin:0 auto;touch-action:${o.touch||"auto"}" role="img" aria-label="${o.aria||"Structural formulas"}">${s}</svg>`;
/* ---------- lone pairs, charges and curved arrows ----------
   The lone pairs of an atom share the open space around it evenly, so they are never bunched on one side. The charge goes in a gap between them. */
const TAU=2*Math.PI, wrap=a=>{ a=(a%TAU+TAU)%TAU; return a>Math.PI?a-TAU:a; }, sep=(a,b)=>Math.abs(wrap(a-b));
const nbAng=(P,g,id)=>[...new Set(g.bonds.filter(b=>b.a===id||b.b===id).map(b=>b.a===id?b.b:b.a))].filter(v=>P[v]).map(v=>Math.atan2(P[v][1]-P[id][1],P[v][0]-P[id][0]));
function lpAngles(P,g,id){ const n=RX.lpCount(g,id); if(!n) return []; const B=nbAng(P,g,id).sort((a,b)=>a-b); if(!B.length) return [...Array(n)].map((_,k)=>-Math.PI/2+k*TAU/Math.max(4,n));
  const G=B.map((a,k)=>({a,w:k+1<B.length?B[k+1]-a:B[0]+TAU-a,n:0})); for(let k=0;k<n;k++){ let b=G[0]; G.forEach(x=>{ if(x.w/(x.n+1)>b.w/(b.n+1)+1e-6) b=x; }); b.n++; }
  /* the second-best split when two atoms leave two equal gaps */ return G.flatMap(x=>[...Array(x.n)].map((_,k)=>wrap(x.a+x.w*(k+1)/(x.n+1)))); }
const LPR=15, chR=a=>a.lab?26:22;
function chAngle(P,g,id,L){ const D=nbAng(P,g,id).concat(L||lpAngles(P,g,id)); let best=-Math.PI/4, bs=1e9; for(let k=0;k<24;k++){ const a=-Math.PI/4+k*Math.PI/12, near=D.length?Math.min(...D.map(d=>sep(a,d))):9, c=Math.max(0,.72-near)*20+sep(a,-Math.PI/4); if(c<bs-1e-6){ bs=c; best=a; } } return wrap(best); }
const dotPair=(A1,B1,r=2.3,op=1,c=INK)=>[A1,B1].map(q=>`<circle cx="${(+q[0]).toFixed(2)}" cy="${(+q[1]).toFixed(2)}" r="${(+r).toFixed(2)}" fill="${c}" opacity="${(+op).toFixed(2)}"/>`).join("");
const pairAt=([x,y],a)=>{ const u=x+Math.cos(a)*LPR, v=y+Math.sin(a)*LPR, k=[-Math.sin(a)*3.5,Math.cos(a)*3.5]; return [[u+k[0],v+k[1]],[u-k[0],v-k[1]]]; };
const bubble=(a,[x,y],ang,op=1)=>{ const c=a.ch>0?"#005EA3":RED, u=x+Math.cos(ang)*chR(a), v=y+Math.sin(ang)*chR(a); return `<g opacity="${(+op).toFixed(2)}"><circle cx="${u.toFixed(2)}" cy="${v.toFixed(2)}" r="7" fill="#fff" stroke="${c}" stroke-width="1.5"/><path d="M${(u-3.6).toFixed(2)} ${v.toFixed(2)}h7.2${a.ch>0?`M${u.toFixed(2)} ${(v-3.6).toFixed(2)}v7.2`:""}" stroke="${c}" stroke-width="1.8" fill="none"/></g>`; };
const ARROW="#c2255c", q2=(s,c,e,t)=>{ const u=1-t; return [u*u*s[0]+2*u*t*c[0]+t*t*e[0],u*u*s[1]+2*u*t*c[1]+t*t*e[1]]; };
const near5=(P,b)=>[(P[b[0]][0]+P[b[1]][0])/2,(P[b[0]][1]+P[b[1]][1])/2];
/* the shape of an arrow: it stays clear of the other atoms, lone pairs and charges. {s,c,e} are the ends and the middle of the curve */
function arrowShape(P,g,r,L,CH,more=[]){ const at=r.to.atom!=null, to=at?P[r.to.atom]:near5(P,r.to.bond), short=!!(r.from.bond&&at&&r.from.bond.includes(r.to.atom)); let list; let pick=-1;
  if(r.from.atom!=null){ const o=P[r.from.atom], dir=Math.atan2(to[1]-o[1],to[0]-o[0]), A1=L[r.from.atom]||[]; list=A1.map((a,k)=>({p:[o[0]+Math.cos(a)*(LPR+6),o[1]+Math.sin(a)*(LPR+6)],k,f:sep(a,dir)*9})); if(!list.length) list=[{p:o,k:-1,f:0}]; } else { /* the middle of the line that shows, next to a long label such as FeBr3 */ const [u,v]=r.from.bond, w=z=>(g.atoms.find(q=>q.id===z)||{}).lab?8:0, d=Math.hypot(P[v][0]-P[u][0],P[v][1]-P[u][1])||1, k=(w(u)-w(v))/d, m=near5(P,r.from.bond); list=[{p:[m[0]+(P[v][0]-P[u][0])*k,m[1]+(P[v][1]-P[u][1])*k],k:-1,f:0}]; }
  const ends=new Set([r.from.atom,r.to.atom,...(r.from.bond||[]),...(r.to.bond||[])].filter(v=>v!=null)), ob=more.slice(); g.atoms.forEach(a=>{ const q=P[a.id]; if(!q) return; if(!ends.has(a.id)) ob.push([q,13]); (L[a.id]||[]).forEach((z,k)=>{ if(!(a.id===r.from.atom)) ob.push([[q[0]+Math.cos(z)*LPR,q[1]+Math.sin(z)*LPR],8]); }); if(a.ch) ob.push([[q[0]+Math.cos(CH[a.id])*chR(a),q[1]+Math.sin(CH[a.id])*chR(a)],11]); });
  g.bonds.forEach(b=>{ const p=P[b.a], q=P[b.b]; if(!p||!q||r.from.bond&&r.from.bond.includes(b.a)&&r.from.bond.includes(b.b)) return; for(let k=.2;k<.85;k+=.15) ob.push([[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k],5]); });
  let best=null; list.forEach(z=>{ const dx=to[0]-z.p[0], dy=to[1]-z.p[1], d=Math.hypot(dx,dy)||1, n=[-dy/d,dx/d], m=[(z.p[0]+to[0])/2,(z.p[1]+to[1])/2], base=Math.max(20,Math.min(60,d*.42)), sh=short||d<34;
    [1,-1].forEach(sg=>(sh?[1]:[.7,1,1.5,2.1,2.8]).forEach(f=>{ let q; if(sh) q={s:[z.p[0]+n[0]*sg*7,z.p[1]+n[1]*sg*7],c:[m[0]+n[0]*sg*26,m[1]+n[1]*sg*26],e:[to[0]+n[0]*sg*13-dx/d*3,to[1]+n[1]*sg*13-dy/d*3]}; else { const c=[m[0]+n[0]*base*f*sg,m[1]+n[1]*base*f*sg], v=Math.hypot(c[0]-to[0],c[1]-to[1])||1; q={s:z.p,c,e:at?[to[0]+(c[0]-to[0])/v*14,to[1]+(c[1]-to[1])/v*14]:to}; }
      let hit=0; for(let t=.08;t<=1;t+=.04){ const u=q2(q.s,q.c,q.e,t); ob.forEach(([w,R])=>{ const dd=Math.hypot(u[0]-w[0],u[1]-w[1]); if(dd<R) hit+=(R-dd)*(R<6?.6:1); }); } q.score=hit*3+f*4+z.f+(q.c[1]>Math.min(q.s[1],q.e[1])+2?2:0); q.k=z.k; q.sh=sh; if(!best||q.score<best.score) best=q; })); });
  return best; }
/* all the arrows of one picture. The long ones choose first, and the short ones stay clear of them. plus = where the plus signs are */
function arrowShapes(P,g,A1,L,CH,plus=[]){ const more=plus.map(z=>[z,11]), S=A1.map(r=>({r,own:!!(r.from.bond&&r.to.atom!=null&&r.from.bond.includes(r.to.atom))})); S.slice().sort((a,b)=>a.own-b.own).forEach(z=>{ z.q=arrowShape(P,g,z.r,L,CH,more); for(let t=0;t<=1;t+=.08) more.push([q2(z.q.s,z.q.c,z.q.e,t),9]); }); return S.map(z=>z.q); }
function arrowDraw(q,op=1,head=1,c=ARROW,w=2.4){ const tx=q.e[0]-q.c[0], ty=q.e[1]-q.c[1], l=Math.hypot(tx,ty)||1, u=[tx/l,ty/l], HL=(q.sh?9:11)*head, HW=(q.sh?4:4.6)*head, b=[q.e[0]-u[0]*HL*.8,q.e[1]-u[1]*HL*.8], f=v=>v.toFixed(2), d=`M${f(q.s[0])} ${f(q.s[1])}Q${f(q.c[0]+(b[0]-q.e[0])*.5)} ${f(q.c[1]+(b[1]-q.e[1])*.5)} ${f(b[0])} ${f(b[1])}`;
  return `<g opacity="${(+op).toFixed(2)}"><path d="${d}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>${head>.02?`<path d="M${f(q.e[0])} ${f(q.e[1])}L${f(q.e[0]-u[0]*HL-u[1]*HW)} ${f(q.e[1]-u[1]*HL+u[0]*HW)}L${f(q.e[0]-u[0]*HL+u[1]*HW)} ${f(q.e[1]-u[1]*HL-u[0]*HW)}Z" fill="${c}"/>`:""}</g>`; }
function drawRX(g,P,o={}){ const full=o.full||g, L={}, CH={}, bare={atoms:g.atoms.map(a=>a.ch?{...a,ch:0}:a),bonds:g.bonds}; g.atoms.forEach(a=>{ if(!P[a.id]) return; L[a.id]=o.allLP?lpAngles(P,full,a.id):[]; if(a.ch) CH[a.id]=chAngle(P,full,a.id,L[a.id]); });
  let s=RX.render(bare,P,{op:o.op,hl:o.hl,bcol:o.bcol}); g.atoms.forEach(a=>{ if(!P[a.id]) return; L[a.id].forEach(z=>{ s+=dotPair(...pairAt(P[a.id],z)); }); if(a.ch) s+=bubble(a,P[a.id],CH[a.id]); });
  arrowShapes(P,g,o.arrows||[],L,CH,o.plus).forEach(q=>{ s+=arrowDraw(q); }); return s; }
/* where the letters stop */
const gapA=a=>a.lab?Math.max(14,a.lab.replace(/<[^>]+>/g,"").length*5.2):a.el==="H"?9:a.el.length>1?14:11;
/* lines of one bond, the k-th of them blue and dashed (it breaks) or red (it is new) */
function bondSVG(P,g,b,o={}){ const p=P[b.a], q=P[b.b], dx=q[0]-p[0], dy=q[1]-p[1], d=Math.hypot(dx,dy)||1, ux=dx/d, uy=dy/d, ga=gapA(RX.at(g,b.a)), gb=gapA(RX.at(g,b.b)), off=b.o===1?[0]:b.o===2?[-3.8,3.8]:[-6,0,6];
  return off.map((k,i)=>{ const sp=i<(o.n||0), c=sp?o.c:INK; return `<line x1="${F(p[0]+ux*ga-uy*k)}" y1="${F(p[1]+uy*ga+ux*k)}" x2="${F(q[0]-ux*gb-uy*k)}" y2="${F(q[1]-uy*gb+ux*k)}" stroke="${c}" stroke-width="${sp?3.2:2.4}" stroke-linecap="round"${sp&&o.dash?' stroke-dasharray="5 5"':""}/>`; }).join(""); }
function atoms(g,P,o={}){ return drawRX({atoms:g.atoms,bonds:[]},P,{hl:o.hl,full:g}); }
function picture(g,W,mark={},o={}){ const L=flow(g,W,o); return svg(L,plusSVG(L)+g.bonds.map(b=>bondSVG(L.pos,g,b,mark[key(b.a,b.b)]||{})).join("")+atoms(g,L.pos,o),o); }
const markOf=(list,c,dash)=>{ const m={}; list.forEach(([a,b])=>{ const k=key(a,b); m[k]=m[k]||{n:0,c,dash}; m[k].n++; }); return m; };
/* the ends of a polymer chain keep going: three dots on each open bond */
function openEnds(g){ const x=RX.clone(g); g.atoms.forEach(a=>{ if(a.el==="C"&&free(g,a.id)===1){ const i=RX.add(x,"···",{g:0}); RX.bond(x,a.id,i); } }); return x; }
O.rxStart=(q,W=560)=>{ const B=build(q); return picture(B.G,W,markOf(B.brk,BRK,1),{aria:"The reactants. The bonds that break are blue and dashed"}); };
O.rxEnd=(q,W=560,c=FRM)=>{ const B=build(q); return picture(q.k==="poly"?openEnds(B.P):B.P,W,markOf(B.frm,c),{aria:c===FRM?"The products. The new bonds are red":"The products. The bonds that break in the reverse reaction are blue"}); };

/* ---------- worked examples ---------- */
/* a typed equation: "C2H4 + Br2 → C2H4Br2", ^- for a charge */
O.fx=t=>subs(t.replace(/<[^>]+>/g,m=>m)).replace(/\^(\d?[+−-])/g,(m,c)=>`<sup>${c.replace("-","−")}</sup>`);
O.workRx=function(host,list,o={}){ const vw=Math.min(560,Math.max(250,host.clientWidth-(host.clientWidth<620?70:330)));
  list.forEach(x=>{ const l=x.steps[x.steps.length-1]; if(typeof l[1]==="string"&&l[1][0]!=="<"&&!/mol\b/.test(l[1])) l.end=1; });
  const T=list.map(x=>({label:x.label,title:x.ask,enr:o.enr,ask:x.ask,steps:x.steps.map(st=>{ const [w,m]=st; return [w,m==="START"?O.rxStart(x.rx,vw):m==="END"?O.rxEnd(x.rx,vw):typeof m==="function"?m(vw):m[0]==="="?`<div class="os-eqn">${O.fx(m.slice(1))}</div>`:/[a-z]{4}/.test(m.replace(/<[^>]+>/g,""))&&!/frac|\bmol\b/.test(m)?`<div class="os-eqn">${m}</div>`:m].map((v,i)=>i&&st.end&&typeof v==="string"?v.replace('class="os-eqn"','class="os-eqn end"'):v); })}));
  if(T.length>1) A.WORK.tabs(host,T); else A.WORK.mount(host,{ask:T[0].ask,steps:T[0].steps,enr:o.enr}); };

/* ---------- numbered questions at the top ---------- */
function rounds(host,n,go){ const nav=el("div","os-nav"); nav.setAttribute("role","group"); nav.setAttribute("aria-label","Questions"); for(let i=0;i<n;i++){ const b=el("button","",String(i+1)); b.type="button"; b.setAttribute("aria-label","Question "+(i+1)); b.onclick=()=>go(i); nav.append(b); } host.append(nav);
  return {on(i){ [...nav.children].forEach((b,j)=>{ b.classList.toggle("on",j===i); b.setAttribute("aria-current",j===i?"true":"false"); }); },done(i){ nav.children[i].classList.add("done"); nav.children[i].setAttribute("aria-label",`Question ${i+1}, done`); }}; }
const stepBox=(n,t)=>{ const d=el("section","os-step",`<h4><i>${n}</i><span>${t}</span></h4><div class="os-b"></div>`); d.body=d.querySelector(".os-b"); return d; };
const lineOf=B=>B.q.lab?O.fx(B.q.lab):B.q.r.map((s,i)=>s==="[O]"?"[O]":RX.label(RX.sub(B.G,B.G.atoms.filter(a=>a.g===i+1).map(a=>a.id)))).reduce((L,x)=>{ const l=L[L.length-1]; if(l&&l[0]===x) l[1]++; else L.push([x,1]); return L; },[]).map(([x,n])=>(n>1?n+" ":"")+x).join(" + ");
/* the equation of a question: the conditions are over the arrow */
const ASK=(eq,cond)=>`<span class="os-ask"><span>${eq}</span> <span class="os-yl"><span class="os-arw"><small>${cond||""}</small><svg width="78" height="14" viewBox="0 0 78 14" aria-label="yields"><path d="M1 7H70" stroke="#1b2328" stroke-width="2.4"/><path d="M66 1.5 76 7 66 12.5Z" fill="#1b2328"/></svg></span> ?</span></span>`;
const COND=q=>q.cond?` <small>(${q.cond})</small>`:"";

/* hints for each kind of reaction: [bonds, joining] */
const TIP={
 sub:["Only one C–H bond breaks, and the bond between the two halogen atoms breaks. The C–C bonds stay.","One halogen atom takes the place of the H. The H leaves with the other halogen atom."],
 add:["One bond of the C=C (or C≡C) opens, and the bond in the small molecule breaks. No C–H bond breaks.","Both pieces of the small molecule bond to the two carbons that had the multiple bond. Nothing is left over."],
 join:["The first molecule loses its whole –OH, so its C–OH bond breaks. The second molecule loses only an H from its O or N.","The –OH and the H make water. The two larger pieces join where those atoms were."],
 elim:["The C–OH (or C–halogen) bond breaks, and a C–H bond on a neighboring carbon breaks.","The two carbons that each lost something bond to each other a second time. The two small pieces join."],
 swap:["Only the bond between carbon and the halogen breaks. The O–H bond of hydroxide stays.","The oxygen of the hydroxide bonds to the carbon that lost the halogen."],
 water:["The bond between carbon and the halogen breaks, and one O–H bond of water breaks.","The oxygen of the water bonds to the carbon that lost the halogen. The H goes to the halogen."],
 hx:["The bond between carbon and the –OH breaks, and the H–Br bond breaks. The O–H bond of the alcohol stays.","The Br bonds to the carbon that held the –OH. The H of HBr bonds to the –OH and makes water."],
 base:["The single bond between the C=O carbon and the other oxygen breaks. The O–H bond of the hydroxide breaks too.","The oxygen that came with the hydroxide bonds to the C=O carbon. Its H goes to the oxygen of the alcohol piece."],
 oxid:["Two H atoms leave: the H of the –OH, and one H on the same carbon.","The carbon and its oxygen bond a second time. The two H atoms join the [O] to make water."],
 crack:["One C–C bond breaks. Then one C–H bond breaks on the carbon next to a cut end.","One cut end takes the H and becomes an alkane. The other piece makes a C=C between the two carbons with open bonds."],
 poly:["One bond of every C=C opens. No other bond breaks.","Join each monomer to the next one with a new C–C bond. The two ends of the chain stay open, because the real chain keeps going."]};

/* ---------- 1. Break and form bonds ---------- */
O.takeApart=function(host,o){ const items=o.items.map(build), g=A.Game(host,{how:o.how||"Take the reactants apart and rebuild them as the products. Click bonds to break them. Drag from one atom to another to join them, or click one atom and then the other."}); g.root.classList.add("os-game");
  const nav=(g.root._os=items,rounds(g.stage,items.length,i=>{ if(i!==at) load(i); })), q=el("div","os-q"), work=el("div","os-work"); g.stage.append(q,work); let at=-1; const done=new Set();
  g.button("Next question",()=>load((at+1)%items.length),"ghost");
  function load(i){ at=i; g.fresh(); g.msg("Start with step 1."); nav.on(i); const B=items[i]; work.innerHTML=""; q.innerHTML=o.drag?ASK(lineOf(B),B.q.cond):`<b>${lineOf(B)}</b>${COND(B.q)} <b>→ ?</b>`; one(B,i); }
  const tries=()=>{ let n=0; const seen=new Set(); return s=>{ if(!seen.has(s)){ seen.add(s); n++; } return n; }; };
  const help=(box,title,html)=>{ if(box.querySelector(".os-help")) return; box.append(el("div","os-help",`<b>${title}</b>${html}`)); };
  const W=()=>Math.max(300,Math.min(720,work.clientWidth-30));

  /* step 1: click the bonds that break */
  function one(B,round){ const s=stepBox(1,"Click each bond that breaks."); work.append(s); const pic=el("div","os-pic"), row=el("div","os-row"), ck=el("button","btn","Check bonds"); ck.type="button"; row.append(ck); s.body.append(pic,row); const sel=new Set(), C=colors(B.G), L=flow(B.G,W()), miss=tries(); let ok=false;
    const need=B.brk.map(p=>bkey(C,p)).sort();
    /* cracking: any C–C bond, and then a C–H bond on the carbon next to either cut end */
    const crackOK=ps=>{ if(ps.length!==2) return false; const cc=ps.find(p=>p.every(i=>RX.el(B.G,i)==="C")), chb=ps.find(p=>p.some(i=>RX.el(B.G,i)==="H")); if(!cc||!chb) return false; const c=chb.find(i=>RX.el(B.G,i)==="C"); return cc.some(e=>{ const other=cc.find(x=>x!==e); return c!==other&&c!==e&&nbC(B.G,e).includes(c); }); };
    const subOK=ps=>{ const e=ps.map(p=>p.map(i=>RX.el(B.G,i)).sort().join()); return ps.length===2&&e.includes("C,H")&&e.some(x=>!/C,|H/.test(x)||/^(Cl,Cl)$/.test(x)); };
    function draw(){ const f=document.activeElement&&pic.contains(document.activeElement)?document.activeElement.dataset.k:null; pic.innerHTML=svg(L,plusSVG(L)+B.G.bonds.map(b=>{ const k=key(b.a,b.b), on=sel.has(k), p=L.pos[b.a], t=L.pos[b.b], nm=`${RX.el(B.G,b.a)} to ${RX.el(B.G,b.b)} bond`; return `<g class="os-bond${ok?" lock":""}" data-k="${k}" ${ok?"":`tabindex="0" role="button" aria-pressed="${on}"`} aria-label="${nm}"><line x1="${F(p[0])}" y1="${F(p[1])}" x2="${F(t[0])}" y2="${F(t[1])}" class="hit"/>${bondSVG(L.pos,B.G,b,on?{n:1,c:BRK,dash:1}:{})}</g>`; }).join("")+`<g pointer-events="none">${atoms(B.G,L.pos)}</g>`,{aria:"Reactants. Click a bond to break it"}); if(f){ const e=pic.querySelector(`[data-k="${f}"]`); if(e) e.focus(); } }
    const flip=e=>{ const b=e.target.closest(".os-bond"); if(!b||ok) return; const k=b.dataset.k; sel.has(k)?sel.delete(k):sel.add(k); g.msg("Click each bond that breaks. Click it again to undo it. Then press Check bonds."); draw(); };
    pic.addEventListener("click",flip); pic.addEventListener("keydown",e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); flip(e); } }); draw();
    ck.onclick=()=>{ if(ok) return; const ps=[...sel].map(k=>k.split("_").map(Number)); if(!ps.length) return g.msg("Not yet. Click a bond in the picture first.","warn");
      const have=ps.map(p=>bkey(C,p)).sort(); let right=B.q.k==="crack"?crackOK(ps):B.q.k==="sub"?subOK(ps):have.join()===need.join(); const rest=need.slice(); let extra=0; have.forEach(h=>{ const j=rest.indexOf(h); j<0?extra++:rest.splice(j,1); });
      if(right){ /* the student's own choice of equal atoms is used from here on */ ok=true; draw(); ck.remove(); s.classList.add("done"); g.msg("Correct. Those bonds break. Now join the pieces.","good"); two(B,ps,round); return; }
      if(!extra&&!["crack"].includes(B.q.k)&&ps.length<B.brk.length||B.q.k==="sub"&&ps.length===1&&!/^C,C$/.test(ps[0].map(i=>RX.el(B.G,i)).sort().join())) return g.msg(`Not yet. ${ps.length===1?"That bond breaks":"Those bonds break"}, but ${B.brk.length-ps.length===1?"one more bond breaks":"more bonds break"} too.`,"warn");
      g.lose(); const n=miss(have.join()); g.msg(n<2?wrongBond(B,ps,C,need):TIP[B.q.k][0],"bad"); if(n>=3) help(s.body,"The bonds that break are blue.",O.rxStart(B.q,W()-30)); }; }
  function wrongBond(B,ps,C,need){ const bad=ps.find(p=>!need.includes(bkey(C,p)))||ps[0], e=bad.map(i=>RX.el(B.G,i)).sort().join("–"), dbl=RX.bo(B.G,...bad)>1, k=B.q.k;
    if(ps.length>B.brk.length&&ps.every(p=>need.includes(bkey(C,p)))) return "Too many bonds are broken. How many of each kind does one molecule need to break?";
    if(k==="join"&&(e==="C–O"||e==="H–O")) return e==="H–O"?"Look at which molecule keeps its oxygen. The first molecule loses its whole –OH, not only the H.":"Look at which molecule keeps its oxygen. The second molecule keeps its O (or N) and loses only an H.";
    if(k==="elim"&&e==="C–H") return "The H has to come from a carbon next to the one that loses its group. If there is a choice, use the neighbor with fewer H atoms.";
    if(k==="crack") return "Break one C–C bond and one C–H bond. The C–H bond is on the carbon next to a cut end.";
    if(e==="C–C"&&!dbl) return "That C–C single bond stays. The carbon chain is not cut in this reaction.";
    if(e==="C–O"&&dbl) return "The C=O double bond stays. Look for a single bond.";
    if(e==="C–H") return k==="sub"?"Only one H is replaced for each molecule of halogen.":"That C–H bond stays. Look at the functional group or the multiple bond.";
    return `That ${e} bond stays. Ask which atoms have to leave to make room for new bonds.`; }

  /* step 2: join the pieces */
  function two(B,ps,round){ const s=stepBox(2,o.drag?"Drag the pieces together to make the products. A dashed circle marks an atom that needs a bond.":"Join the pieces. A dashed circle marks an atom that needs a bond."); work.append(s); const pic=el("div","os-pic"), row=el("div","os-row"), ck=el("button","btn","Check products"), cl=el("button","btn ghost","Clear"); ck.type=cl.type="button"; row.append(ck,cl); s.body.append(pic,row);
    const cut=RX.clone(B.G); ps.forEach(([a,b])=>{ const n=RX.bo(cut,a,b); n>1?RX.bond(cut,a,b,n-1):RX.unbond(cut,a,b); }); const ch0=B.cut.atoms.map(a=>a.ch).join()!==B.G.atoms.map(a=>a.ch).join(); if(ch0) B.cut.atoms.forEach(a=>{ RX.at(cut,a.id).ch=a.ch; });
    let G=RX.clone(cut), made=[], pick=null, ok=false, L=null, pos=null, raf=0, open=B.q.k==="poly"?2:0; const goal=print(strip(B.P)), start=print(strip(B.G)), miss=tries(); pic.style.touchAction="pan-y";
    const lay=()=>{ L=flow(G,W(),o.drag?{plus:false,min:Math.min(W(),420),top:62,bot:62}:{plus:false,min:Math.min(W(),300)}); };
    function draw(drag){ const m=markOf(made,FRM), P=pos; const fr=G.atoms.map(a=>[a,free(G,a.id)]);
      pic.innerHTML=svg(L,G.bonds.map(b=>{ const k=key(b.a,b.b), mk=m[k]; return `<g ${mk&&!ok?`class="os-new" data-k="${k}"`:""}>${mk&&!ok?`<line x1="${F(P[b.a][0])}" y1="${F(P[b.a][1])}" x2="${F(P[b.b][0])}" y2="${F(P[b.b][1])}" class="hit"/>`:""}${bondSVG(P,G,b,mk||{})}</g>`; }).join("")+
        fr.map(([a,n])=>n&&!ok?`<circle cx="${F(P[a.id][0])}" cy="${F(P[a.id][1])}" r="15" fill="${pick===a.id?"#CDEAF3":"#fff"}" stroke="${pick===a.id?TEAL:"#7D8A92"}" stroke-width="2"${pick===a.id?"":' stroke-dasharray="4 3"'}/>`:"").join("")+
        `<g pointer-events="none">${atoms(G,P)}</g>`+(ok||!o.drag?"":fr.filter(x=>!x[1]).map(([a])=>`<circle cx="${F(P[a.id][0])}" cy="${F(P[a.id][1])}" r="18" fill="transparent" class="os-grab" data-a="${a.id}"/>`).join(""))+(ok?"":fr.filter(x=>x[1]).map(([a])=>`<circle cx="${F(P[a.id][0])}" cy="${F(P[a.id][1])}" r="20" fill="transparent" class="os-atom" data-a="${a.id}" tabindex="0" role="button" aria-label="${a.el}, needs a bond"/>`).join(""))+
        (drag&&drag.b!=null?`<line x1="${F(P[drag.a][0])}" y1="${F(P[drag.a][1])}" x2="${F(P[drag.b][0])}" y2="${F(P[drag.b][1])}" stroke="${FRM}" stroke-width="4" stroke-dasharray="6 5" pointer-events="none"/>`:drag?`<line x1="${F(P[drag.a][0])}" y1="${F(P[drag.a][1])}" x2="${F(drag.x)}" y2="${F(drag.y)}" stroke="${FRM}" stroke-width="3" stroke-dasharray="6 5" pointer-events="none"/>`:""),{aria:"Pieces. Join atoms that need a bond"}); }
    /* the pieces slide to their new places */
    function move(){ const from=pos; lay(); const to=L.pos; if(!from||matchMedia("(prefers-reduced-motion:reduce)").matches){ pos=to; draw(); return; } cancelAnimationFrame(raf); const t0=performance.now(); const tick=t=>{ const u=Math.min(1,(t-t0)/450), e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2; pos={}; Object.keys(to).forEach(i=>{ pos[i]=[from[i][0]+(to[i][0]-from[i][0])*e,from[i][1]+(to[i][1]-from[i][1])*e]; }); draw(); if(u<1&&pic.isConnected) raf=requestAnimationFrame(tick); else { pos=to; draw(); } }; raf=requestAnimationFrame(tick); }
    const redo=()=>{ G=RX.clone(cut); made.forEach(([a,b])=>RX.bond(G,a,b,RX.bo(G,a,b)+1)); G.atoms.forEach(a=>{ a.g=0; }); };
    function join(a,b){ if(a===b||ok) return; if(!free(G,a)||!free(G,b)) return g.msg("Not yet. That atom already has all of its bonds. Click a red bond to take it off.","warn"); if(RX.bo(G,a,b)>=3) return; made.push([a,b]); pick=null; redo(); move(); const left=G.atoms.reduce((n,x)=>n+free(G,x.id),0); g.msg(left>open?"Join the other pieces. Click a red bond to undo it.":"Every piece has a place. Press Check products."); }
    const xy=e=>{ const v=pic.querySelector("svg"), r=v.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*L.W,(e.clientY-r.top)/r.height*L.H]; };
    const near=(x,y,not)=>{ let bi=null, bd=27; G.atoms.forEach(a=>{ if(a.id===not) return; const d=Math.hypot(pos[a.id][0]-x,pos[a.id][1]-y); if(d<bd){ bd=d; bi=a.id; } }); return bi; };
    let dr=null;
    pic.addEventListener("pointerdown",e=>{ if(ok) return; const t=e.target.closest(".os-atom,.os-grab"); if(!t) return; e.preventDefault(); const a=+t.dataset.a; cancelAnimationFrame(raf); dr={p0:pos,own:o.drag?RX.frags(G).find(f=>f.includes(a)):null,s0:xy(e),a,x0:e.clientX,y0:e.clientY,far:false,id:e.pointerId}; try{ pic.setPointerCapture(e.pointerId); }catch(x){} });
    pic.addEventListener("touchstart",e=>{ if(e.target.closest(".os-atom,.os-grab")) e.preventDefault(); },{passive:false});
    /* a whole piece follows the pointer. When an open atom of it is close to an open atom of another piece, they are ready to join */
    const pull=e=>{ const [x,y]=xy(e); let dx=x-dr.s0[0], dy=y-dr.s0[1]; const X=dr.own.map(i=>dr.p0[i][0]), Y=dr.own.map(i=>dr.p0[i][1]), cl=(v,a,b)=>Math.max(Math.min(a,b),Math.min(Math.max(a,b),v)); dx=cl(dx,16-Math.min(...X),L.W-16-Math.max(...X)); dy=cl(dy,16-Math.min(...Y),L.H-16-Math.max(...Y)); pos={...dr.p0}; dr.own.forEach(i=>{ pos[i]=[dr.p0[i][0]+dx,dr.p0[i][1]+dy]; });
      let best=null; dr.own.filter(i=>free(G,i)).forEach(i=>G.atoms.forEach(a=>{ if(dr.own.includes(a.id)||!free(G,a.id)) return; const d=Math.hypot(pos[i][0]-pos[a.id][0],pos[i][1]-pos[a.id][1]), w=i===dr.a?d-40:d; /* the atom being held comes first */ if(d<58&&(!best||w<best.w)) best={a:i,b:a.id,w}; })); dr.hit=best; draw(best); };
    pic.addEventListener("pointermove",e=>{ if(!dr) return; if(dr.own){ if(Math.hypot(e.clientX-dr.x0,e.clientY-dr.y0)>5) dr.far=true; if(dr.far) pull(e); return; } if(Math.hypot(e.clientX-dr.x0,e.clientY-dr.y0)>6) dr.far=true; if(dr.far){ const [x,y]=xy(e); draw({a:dr.a,x,y}); } });
    const START=o.drag?"Drag one piece to another to join them.":"Drag from one atom to another to join them.", tap=a=>{ if(pick==null||pick===a){ pick=pick===a?null:a; draw(); g.msg(pick==null?START:"Now click the atom that it joins."); } else join(pick,a); };
    pic.addEventListener("pointerup",e=>{ if(!dr) return; const d=dr; if(d.own){ if(d.far){ pull(e); dr=null; if(d.hit) join(d.hit.a,d.hit.b); else { draw(); g.msg("Move the piece closer to an atom with a dashed circle.","warn"); } } else { dr=null; free(G,d.a)?tap(d.a):g.msg("Drag this piece to an atom with a dashed circle."); } return; } dr=null; if(d.far){ const [x,y]=xy(e), b=near(x,y,d.a); draw(); if(b!=null) join(d.a,b); } else tap(d.a); }); pic.addEventListener("pointercancel",()=>{ if(dr&&dr.own) pos=dr.p0; dr=null; draw(); });
    pic.addEventListener("keydown",e=>{ const t=e.target.closest(".os-atom"); if(t&&(e.key==="Enter"||e.key===" ")){ e.preventDefault(); const a=+t.dataset.a; tap(a); const n=pic.querySelector(`[data-a="${a}"]`)||pic.querySelector(".os-atom"); if(n) n.focus(); } });
    pic.addEventListener("click",e=>{ const n=e.target.closest(".os-new"); if(!n||ok) return; const j=made.map(p=>key(...p)).lastIndexOf(n.dataset.k); if(j>=0){ made.splice(j,1); pick=null; redo(); move(); g.msg("That bond is off again. Join the pieces a different way."); } });
    cl.onclick=()=>{ if(ok) return; made=[]; pick=null; redo(); move(); g.msg(START); };
    redo(); lay(); pos=L.pos; draw(); s.scrollIntoView({behavior:"smooth",block:"nearest"});
    ck.onclick=()=>{ if(ok) return; const left=G.atoms.reduce((n,x)=>n+free(G,x.id),0), now=print(strip(G)); let right=now===goal, P=B.P;
      if(B.q.k==="crack"&&!left) right=crackDone(G); if(B.q.k==="sub"&&!left) right=subDone(G,B); if(B.q.any&&!left) right=RX.frags(G).length===1&&print(strip(G))!==start; if(B.q.k==="poly") right=polyDone(G,B);
      if(!right&&left>open) return g.msg(`Not yet. ${left-open===1?"One atom still needs":"Some atoms still need"} a bond.`,"warn");
      if(right){ ok=true; if(B.q.k==="poly"){ const G0=G; G=openEnds(G); lay(); pos=L.pos; draw(); G=G0; } else draw(); row.remove(); s.classList.add("done"); if(o.formulas===false){ done.add(round); nav.done(round); g.win(); const pr=RX.frags(G).map(i=>RX.label(RX.sub(G,i)).replace(/^CHOO/,"HCOO")); g.msg(`Correct. The ${pr.length>1?"products are":"product is"} ${pr.join(" and ")}. ${B.q.why||""}`,"good"); return; } g.msg("Correct. "+(B.q.k==="poly"?"The two ends keep adding monomers. Now name the polymer.":"Every atom has all of its bonds. Now write the formulas."),"good"); three(B,G,round); return; }
      g.lose(); const n=miss(now), k=B.q.k; let t=TIP[k][1]; if(now===start) t="These are the reactants again. Join the pieces to different partners."; else if(k==="add"&&n<2&&RX.frags(G).length===1) t="Both pieces are on the right two carbons, but look at which carbon gets the H. It goes to the carbon that already has more H atoms."; else if(k==="sub"&&n<2&&RX.frags(G).some(f=>f.length===2&&f.every(i=>RX.el(G,i)==="H"))) t="Two H atoms joined, but only one H left the chain.";
      g.msg(t,"bad"); if(n>=3) help(s.body,"The new bonds are red.",O.rxEnd(B.q,W()-30)); }; }
  const strip=g=>({atoms:g.atoms.map(a=>({...a,lab:0})),bonds:g.bonds});
  const crackDone=G=>{ const f=RX.frags(G); if(f.length!==2) return false; const c=f.map(i=>counts(RX.sub(G,i))); return c.every(x=>x.C)&&c.some(x=>x.H===2*x.C+2)&&c.some(x=>x.H===2*x.C&&x.C>1); };
  /* a halogen can take the place of any H on the chain */
  const subDone=(G,B)=>{ const f=RX.frags(G); if(f.length!==2) return false; const c=f.map(i=>counts(RX.sub(G,i))), n=counts(B.G); return c.some(x=>x.C===n.C&&Object.keys(x).length===3)&&c.some(x=>!x.C&&x.H===1); };
  const polyDone=(G,B)=>{ const f=RX.frags(G); if(f.length!==1) return false; return !G.bonds.some(b=>b.o>1)&&G.atoms.reduce((n,a)=>n+free(G,a.id),0)===2; };

  /* step 3: write the formulas */
  function three(B,G,round){ const s=stepBox(3,B.q.k==="poly"?"Name the polymer.":"Write the formula of each product."); work.append(s); s.body.classList.add("os-eqb"); const end=()=>{ s.classList.add("done"); done.add(round); nav.done(round); g.win(); };
    const nm=RX.frags(G).map(i=>{ const f=RX.sub(G,i); if(f.atoms.some(a=>a.ch)) return null; const m=RX.toMol(f); return m&&f.atoms.some(a=>a.el==="C")?O.name(m):null; }).filter(Boolean);
    if(B.q.k==="poly"){ const w=el("div","os-eq",`<span>${B.q.mono||"The monomer"} → </span>`), i=el("input"); i.type="text"; i.autocomplete="off"; i.spellcheck=false; i.className="os-in wide"; i.setAttribute("aria-label","Name of the polymer"); w.append(i); const ck=el("button","btn","Check name"); ck.type="button"; const row=el("div","os-row"); row.append(ck); s.body.append(w,row); const miss=tries();
      ck.onclick=()=>{ const v=i.value.toLowerCase().replace(/[^a-z]/g,""); if(!v) return g.msg("Not yet. Type the name of the polymer.","warn"); if([].concat(B.q.name).map(x=>x.toLowerCase().replace(/[^a-z]/g,"")).includes(v)){ i.readOnly=true; i.classList.add("good"); row.remove(); end(); g.msg(`Correct. ${B.q.why||""}`,"good"); } else { g.lose(); miss(v); g.msg("Put poly- in front of the name of the monomer.","bad"); } }; i.onkeydown=e=>{ if(e.key==="Enter") ck.click(); }; s.scrollIntoView({behavior:"smooth",block:"nearest"}); return; }
    const goal=RX.frags(G).map(i=>{ const f=RX.sub(G,i); return {c:counts(f),ch:f.atoms.reduce((n,a)=>n+a.ch,0),lab:RX.label(f)}; });
    const w=el("div","os-eq",`<span>${lineOf(B)} → </span>`), ins=goal.map((_,j)=>{ if(j) w.append(el("span","","+")); const i=el("input","os-in"); i.type="text"; i.autocomplete="off"; i.spellcheck=false; i.setAttribute("autocapitalize","off"); i.setAttribute("aria-label",`Formula of product ${j+1}`); w.append(i); if(A.FMT) A.FMT.attach(i); return i; });
    const ck=el("button","btn","Check formulas"), row=el("div","os-row"); ck.type="button"; row.append(ck); s.body.append(w,el("p","os-note","Any kind of formula works, such as C<sub>2</sub>H<sub>6</sub>O or CH<sub>3</sub>CH<sub>2</sub>OH."),row); const miss=tries(); ins.forEach(i=>{ i.oninput=()=>i.classList.remove("bad"); i.onkeydown=e=>{ if(e.key==="Enter") ck.click(); }; });
    ck.onclick=()=>{ if(ins.some(i=>!i.value.trim())) return g.msg("Not yet. Fill in every box.","warn"); const got=ins.map(i=>parse(i.value)), pool=goal.slice(); const hit=got.map((x,j)=>{ if(ins[j].readOnly){ pool.splice(pool.findIndex(p=>sameC(p.c,x.c)),1); return true; } return null; });
      got.forEach((x,j)=>{ if(hit[j]||!x) return; const p=pool.findIndex(y=>sameC(y.c,x.c)); if(p>=0){ hit[j]=pool[p]; pool.splice(p,1); } });
      let chg=null; got.forEach((x,j)=>{ if(hit[j]&&hit[j].ch!=null&&(x.ch||0)!==hit[j].ch) { chg=hit[j]; hit[j]="c"; } });
      hit.forEach((h,j)=>{ if(h&&h!=="c"){ ins[j].readOnly=true; ins[j].classList.remove("bad"); ins[j].classList.add("good"); } else if(h!=="c") ins[j].classList.add("bad"); });
      if(hit.every(h=>h&&h!=="c")){ row.remove(); end(); g.msg(`Correct. ${nm.length?`${nm.length>1||goal.some(x=>x.ch)?"The products include":"The organic product is"} ${nm.map(x=>`<b>${x}</b>`).join(" and ")}. `:""}${B.q.why||""}`,"good"); return; }
      if(hit.every(h=>h)) return g.msg(chg.ch?"Almost. The atoms are right, but one product is an ion. Add its charge.":"Almost. The atoms are right, but check the charge.","warn");
      g.lose(); const n=miss(ins.map(i=>i.value).join()), bad=got.findIndex((x,j)=>!hit[j]); g.msg(!got[bad]?"One box doesn't have a formula in it. Use symbols and numbers, such as H2O.":"Count each kind of atom in the red box again. Use the picture in step 2.","bad"); if(n>=3) help(s.body,"The products are:",`<p class="os-ans">${goal.map(x=>x.lab).join(" + ")}</p>`); };
    s.scrollIntoView({behavior:"smooth",block:"nearest"}); }
  load(0); };

/* a typed formula: counts of its atoms and its charge, or null */
function parse(t){ let s=A.FMT?A.FMT.plain(t):t; s=s.replace(/[₀-₉]/g,c=>"₀₁₂₃₄₅₆₇₈₉".indexOf(c)).replace(/\((aq|g|l|ℓ|s)\)\s*$/i,"").replace(/\s+/g,""); let ch=0; const m=s.match(/(?:\^)?(\d?)([+−⁻⁺-])$/); if(m&&!/[A-Za-z)]\d[+−-]$/.test(s)||m&&/[A-Za-z)][+−⁻⁺-]$/.test(s)){ ch=(+m[1]||1)*(/[+⁺]/.test(m[2])?1:-1); s=s.slice(0,m.index); } else if(m){ ch=/[+⁺]/.test(m[2])?1:-1; s=s.slice(0,-1); } s=s.replace(/[-–—=≡#·\^]/g,""); if(!s) return null; let i=0;
  const go=()=>{ const c={}; while(i<s.length&&s[i]!==")"){ let q; if(s[i]==="("){ i++; q=go(); if(!q||s[i]!==")") return null; i++; } else { const e=s.slice(i).match(/^(Cl|Br|Na|C|H|O|N|F|I|K)/); if(!e) return null; i+=e[0].length; q={[e[0]]:1}; } const n=s.slice(i).match(/^\d+/); if(n) i+=n[0].length; Object.keys(q).forEach(k=>c[k]=(c[k]||0)+q[k]*(n?+n[0]:1)); } return c; }; const c=go(); return c&&i===s.length?{c,ch}:null; }
O.readFormula=parse;

/* ---------- 2. an equation with boxes to type in ---------- */
O.fillEq=function(host,o){ const g=A.Game(host,{how:o.how||"Type the missing numbers and formulas in the equation."}); g.root.classList.add("os-game"); const nav=rounds(g.stage,o.items.length,i=>{ if(i!==at) load(i); }), q=el("div","os-qs"), w=el("div","os-eq big"), tl=el("div","os-tally"), hp=el("div"); g.stage.append(q,w,tl,hp); let at=-1, ins=[], n=0, seen=new Set();
  g.button("Check",check); g.button("Next question",()=>load((at+1)%o.items.length),"ghost");
  function load(i){ at=i; n=0; seen=new Set(); nav.on(i); g.fresh(); const x=o.items[i]; q.innerHTML=x.q; w.innerHTML=""; hp.innerHTML=""; ins=[]; g.msg(x.start||"Type in the boxes, then press Check."); let hold=null;
    x.eq.forEach(p=>{ if(typeof p==="string"){ (hold||w).append(el("span","",subs(p).replace(/ → /," <b>→</b> "))); hold=null; } else { const b=el("input","os-in"+(p.n!=null?" num":"")); b.type="text"; b.autocomplete="off"; b.spellcheck=false; b.setAttribute("autocapitalize","off"); if(p.n!=null){ b.inputMode="decimal"; b.setAttribute("aria-label","Coefficient"); b.setAttribute("data-nofmt",""); } else { b.setAttribute("aria-label","Formula"); if(A.FMT) A.FMT.attach(b); } b.p=p; b.addEventListener("input",()=>{ b.classList.remove("bad"); tally(); }); b.addEventListener("keydown",e=>{ if(e.key==="Enter"){ const nx=ins.find(y=>!y.value.trim()); nx?nx.focus():check(); } }); ins.push(b);
        /* a coefficient stays on the same line as its formula */ if(p.n!=null){ hold=el("span","os-nb"); hold.append(b); w.append(hold); } else { (hold||w).append(b); hold=null; } } }); tally(); }
  const num=v=>{ v=v.trim(); if(/^\d+$/.test(v)) return +v; let m=v.match(/^(\d*)\s*(½|1\/2|\.5)$/); if(m) return (+m[1]||0)+.5; m=v.match(/^(\d+)\/(\d+)$/); if(m) return m[1]/m[2]; m=v.match(/^\d*\.\d+$/); return m?+v:NaN; };
  /* atoms on each side, from what is typed so far */
  function sides(){ const x=o.items[at]; let k=0, t=""; x.eq.forEach(p=>{ if(typeof p==="string") t+=p; else { const v=ins[k++].value.trim(); t+=p.n!=null?` {${v===""?"?":num(v)}} `:v||"?"; } }); return t.split("→").map(s=>{ const c={}; let bad=false; s.split(" + ").forEach(u=>{ u=u.trim(); let a=1; const m=u.match(/^\{([^}]*)\}\s*/)||u.match(/^(\d+)\s+/); if(m){ a=+m[1]; u=u.slice(m[0].length); } const f=parse(u); if(!f||isNaN(a)){ bad=true; return; } Object.keys(f.c).forEach(e=>c[e]=(c[e]||0)+a*f.c[e]); }); return {c,bad}; }); }
  function tally(){ const x=o.items[at]; tl.innerHTML=""; if(!x.tally) return; const S=sides(), E=x.tally===true?["C","H","O"]:x.tally; tl.innerHTML=`<table class="cmp os-tt"><tr><th>Atoms</th>${E.map(e=>`<th>${e}</th>`).join("")}</tr>${["Reactants","Products"].map((n,i)=>`<tr><th>${n}</th>${E.map(e=>`<td>${S[i].bad&&!S[i].c[e]?"–":+(S[i].c[e]||0).toFixed(2)}${S[i].bad&&S[i].c[e]?"…":""}</td>`).join("")}</tr>`).join("")}</table>`; }
  function check(){ const x=o.items[at]; if(g.won) return; if(ins.some(b=>!b.value.trim())) return g.msg("Not yet. Fill in every box.","warn"); const V=ins.map(b=>b.p.n!=null?num(b.value):parse(b.value)); const nums=ins.map((b,j)=>b.p.n!=null?j:-1).filter(j=>j>=0), forms=ins.map((b,j)=>b.p.f!=null?j:-1).filter(j=>j>=0);
    const pool=forms.map(j=>parse(ins[j].p.f)); const okF=forms.map(j=>V[j]&&sameC(V[j].c,parse(ins[j].p.f).c)); const k=nums.length?V[nums[0]]/ins[nums[0]].p.n:1, okN=nums.map(j=>V[j]===ins[j].p.n), prop=nums.length>1&&k>0&&k!==1&&nums.every(j=>Math.abs(V[j]/ins[j].p.n-k)<1e-6);
    /* products can be written in either order when the coefficients move with them */
    if(okF.includes(false)&&x.swap){ const [a,b]=x.swap.map(i=>[ins[i[0]],ins[i[1]]]), P=y=>y&&parse(y.value), T=(p,q)=>num(p[0].value)===q[0].p.n&&P(p[1])&&sameC(P(p[1]).c,parse(q[1].p.f).c); if(T(a,b)&&T(b,a)&&nums.concat(forms).every(j=>[a,b].flat().includes(ins[j])||(ins[j].p.n!=null?V[j]===ins[j].p.n:sameC((V[j]||{c:{}}).c,parse(ins[j].p.f).c)))) return win(x); }
    if(okF.every(Boolean)&&okN.every(Boolean)) return win(x);
    if(okF.every(Boolean)&&prop) return g.msg(Number.isInteger(k)?"Almost. It is balanced, but every coefficient can be divided by the same number.":"Almost. It is balanced, but use whole numbers. Double every coefficient.","warn","Almost");
    g.lose(); const id=ins.map(b=>b.value).join(); if(!seen.has(id)){ seen.add(id); n++; } ins.forEach((b,j)=>{ const r=b.p.n!=null?okN[nums.indexOf(j)]:okF[forms.indexOf(j)]; b.classList.toggle("bad",!r); });
    const L=[].concat(x.hint); g.msg(L[Math.min(n,L.length)-1],"bad"); if(n>=3&&!hp.innerHTML) hp.innerHTML=`<div class="os-help"><b>The setup</b><p class="os-ans">${x.help||x.eq.map(p=>typeof p==="string"?subs(p):p.n!=null?`<b>${p.n}</b>`:`<b>${subs(p.f)}</b>`).join("")}</p></div>`; }
  function win(x){ ins.forEach(b=>{ b.readOnly=true; b.classList.remove("bad"); b.classList.add("good"); }); nav.done(at); g.win(); g.msg(`Correct. ${x.why}`,"good"); }
  load(0); };

/* ---------- pictures of mechanisms ---------- */
const near4=(P,a,b)=>[(P[a][0]+P[b][0])/2,(P[a][1]+P[b][1])/2];
function charges(g,P,tags){ return (tags||[]).map(t=>{ const [x,y]=P[t[0]], dx=t[2]==null?0:t[2], dy=t[3]==null?-19:t[3]; return `<text x="${F(x+dx)}" y="${F(y+dy)}" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-weight="700" font-size="${t[4]||15}" fill="${t[1][1]==="+"||t[1]==="+"?"#005EA3":t[1][1]==="−"?RED:t[5]||INK}">${t[1]}</text>`; }).join(""); }
/* where: [species, "el"] or [species, n] for the n-th atom, or [species, i, j] for a bond */
const spot=(xs,w)=>{ const x=xs[w[0]], id=v=>typeof v==="string"?x.atoms.find(a=>a.el===v).id:(x.map?x.map[v]:x.atoms[v].id); return w.length>2?{bond:[id(w[1]),id(w[2])]}:{atom:id(w[1])}; };
O.mechFig=function(list,arrows,o={}){ const xs=list.map((s,i)=>species(s,i+1)), G=RX.merge(...xs), L=flow(G,o.W||560,{top:14,bot:8,plus:o.plus,far:(arrows||[]).length>0}), ar=(arrows||[]).map(a=>({from:spot(xs,a.from),to:spot(xs,a.to),bend:a.bend})); ar.forEach(a=>{ if(a.from.bond) a.from.dy=a.dy; });
  const tg=(o.tags||[]).map(t=>[spot(xs,t[0]).atom,t[1],t[2],t[3]]), hl={}; (o.hl||[]).forEach(([w,c])=>{ const s=spot(xs,w); (s.bond||[s.atom]).forEach(i=>hl[i]=c); });
  return svg(L,plusSVG(L)+drawRX(G,L.pos,{arrows:ar,allLP:true,hl,plus:L.plus})+charges(G,L.pos,tg),{aria:o.aria,k:o.k}); };

/* ---------- 3. Draw the curved arrows ---------- */
const lonePair=(g,i)=>RX.lpCount(g,i)>0;
function arrowBoard(pic,G,o){ /* o: arrows (the answers), W, done(), msg, tags */ const L=flow(G,o.W,{top:26,bot:16,far:true}), P=L.pos, C=colors(G), got=[], left=o.arrows.slice(); let lock=false, dr=null, pick=null;
  const kf=e=>e.atom!=null?"a"+C.get(e.atom):"b"+bkey(C,e.bond), mid=e=>e.atom!=null?P[e.atom]:near4(P,...e.bond), srcs=G.atoms.filter(a=>lonePair(G,a.id)).map(a=>({atom:a.id})).concat(G.bonds.map(b=>({bond:[b.a,b.b]}))), ends=G.atoms.map(a=>({atom:a.id})).concat(G.bonds.map(b=>({bond:[b.a,b.b]})));
  const same=(e,f)=>e&&f&&(e.atom!=null?e.atom===f.atom:f.bond&&key(...e.bond)===key(...f.bond));
  function draw(d){ const p=dr?dr.s:pick, m=p&&mid(p); pic.innerHTML=svg(L,(p?p.atom!=null?`<circle cx="${F(m[0])}" cy="${F(m[1])}" r="20" fill="#CDEAF3" stroke="${TEAL}" stroke-width="2"/>`:`<line x1="${F(P[p.bond[0]][0])}" y1="${F(P[p.bond[0]][1])}" x2="${F(P[p.bond[1]][0])}" y2="${F(P[p.bond[1]][1])}" stroke="#CDEAF3" stroke-width="22" stroke-linecap="round"/>`:"")+plusSVG(L)+drawRX(G,P,{arrows:got,allLP:true,plus:L.plus})+charges(G,P,o.tags)+(lock?"":ends.map((e,i)=>{ const q=mid(e); return e.atom!=null?`<circle cx="${F(q[0])}" cy="${F(q[1])}" r="${RX.el(G,e.atom)==="H"?14:20}" fill="transparent" class="os-atom" tabindex="0" role="button" data-i="${i}" aria-label="${RX.el(G,e.atom)}${lonePair(G,e.atom)?" with a lone pair":""}"/>`:`<circle cx="${F(q[0])}" cy="${F(q[1])}" r="10" fill="transparent" class="os-atom" tabindex="0" role="button" data-i="${i}" aria-label="${RX.el(G,e.bond[0])} to ${RX.el(G,e.bond[1])} bond"/>`; }).join(""))+
      (d?`<path d="M${F(m[0])} ${F(m[1])}Q${F((m[0]+d[0])/2)} ${F((m[1]+d[1])/2-34)} ${F(d[0])} ${F(d[1])}" fill="none" stroke="#c2255c" stroke-width="2.6" stroke-dasharray="6 5" pointer-events="none"/>`:""),{aria:"Drag from a pair of electrons to where it goes"}); }
  function put(s,t){ pick=null; const isSrc=s.bond||lonePair(G,s.atom); const j=left.findIndex(a=>kf(a.from)===kf(s)&&kf(a.to)===kf(t)&&(a.from.bond&&a.to.atom!=null&&a.from.bond.includes(a.to.atom)?s.bond.includes(t.atom):true));
    if(j>=0){ const a=left.splice(j,1)[0]; got.push({...a,from:{...a.from,...s},to:{...a.to,...t}}); if(!left.length) lock=true; draw(); o.hit(left.length); if(lock) o.done(); return; }
    draw(); if(got.some(a=>same(a.from,s)&&same(a.to,t))) return o.msg("That arrow is already there. Look for another pair of electrons that moves.","warn");
    if(left.some(a=>kf(a.from)===kf(t)&&kf(a.to)===kf(s))) return o.miss("That arrow is backward. Start at the electrons and end at the atom that accepts them.",s,t);
    if(!isSrc) return o.miss(`${RX.at(G,s.atom).ch>0?"A positive atom":"That atom"} has no lone pair to give. An arrow starts at a lone pair or a bond.`,s,t);
    if(left.some(a=>kf(a.from)===kf(s))) return o.miss("Those electrons do move, but they go somewhere else. Look for an atom that is short of electrons, or for the more electronegative end of the bond.",s,t);
    if(left.some(a=>kf(a.to)===kf(t))) return o.miss("Electrons do go there, but they come from somewhere else. Look for a negative ion, a lone pair or a double bond.",s,t);
    o.miss("Those electrons stay in place. Find the electron-rich particle first.",s,t); }
  const xy=e=>{ const r=pic.querySelector("svg").getBoundingClientRect(); return [(e.clientX-r.left)/r.width*L.W,(e.clientY-r.top)/r.height*L.H]; };
  const hit=(x,y,not)=>{ let b=null, bd=26; ends.forEach(e=>{ if(not&&same(e,not)) return; const m=mid(e), d=Math.hypot(m[0]-x,m[1]-y)+(e.bond?4:0); if(d<bd){ bd=d; b=e; } }); return b; };
  const tap=e=>{ if(pick&&!same(pick,e)) return put(pick,e); pick=pick?null:e; draw(); o.msg(pick?"Now click where these electrons go.":"Drag from a pair of electrons to where it goes."); };
  pic.addEventListener("pointerdown",e=>{ if(lock||!e.target.closest(".os-atom")) return; const [x,y]=xy(e), s=hit(x,y); if(!s) return; e.preventDefault(); dr={s,x0:e.clientX,y0:e.clientY}; try{ pic.setPointerCapture(e.pointerId); }catch(x){} });
  pic.addEventListener("touchstart",e=>{ if(!lock&&e.target.closest(".os-atom")) e.preventDefault(); },{passive:false});
  pic.addEventListener("pointermove",e=>{ if(!dr) return; if(Math.hypot(e.clientX-dr.x0,e.clientY-dr.y0)>6) dr.far=1; if(dr.far) draw(xy(e)); });
  pic.addEventListener("pointerup",e=>{ if(!dr) return; const d=dr; dr=null; if(!d.far) return tap(d.s); const [x,y]=xy(e), t=hit(x,y,d.s); if(t) put(d.s,t); else draw(); }); pic.addEventListener("pointercancel",()=>{ dr=null; draw(); });
  pic.addEventListener("keydown",e=>{ const t=e.target.closest(".os-atom"); if(t&&!lock&&(e.key==="Enter"||e.key===" ")){ e.preventDefault(); const i=t.dataset.i; tap(ends[+i]); const n=pic.querySelector(`[data-i="${i}"]`); if(n) n.focus(); } });
  draw(); return {show(){ return svg(L,plusSVG(L)+drawRX(G,P,{arrows:o.arrows,allLP:true,plus:L.plus}),{}); }}; }

O.arrowGame=function(host,o){ const g=A.Game(host,{how:o.how||"Drag from a pair of electrons to the place where it goes. An arrow starts at a lone pair or at the middle of a bond. You can also click the electrons and then click where they go."}); g.root.classList.add("os-game");
  const items=o.items.map(x=>({x,res:RX.react({m1:O.parse(x.a),m2:x.b?O.parse(x.b):null,R:new Set(x.R)})})); const nav=(g.root._os=items,rounds(g.stage,items.length,i=>{ if(i!==at) load(i); })), q=el("div","os-q"), work=el("div","os-work"); g.stage.append(q,work); let at=-1; g.button("Next question",()=>load((at+1)%items.length),"ghost");
  function load(i){ at=i; g.fresh(); nav.on(i); work.innerHTML=""; q.innerHTML=`<b>${items[i].x.label}</b>`; stage(items[i],i,0); }
  function stage(it,round,k){ const S=it.res.states, st=S[k], n=S.length-1, w=Math.max(300,Math.min(720,work.clientWidth-30));
    if(k===n){ const s=stepBox("✓","The products"); s.classList.add("done"); const L=flow(st.g,w,{top:10}); s.body.append(el("div","os-pic",svg(L,plusSVG(L)+drawRX(st.g,L.pos,{allLP:true}),{aria:"The products"}))); s.body.append(el("p","os-note",st.text||"")); work.append(s); nav.done(round); g.win(); g.msg(`Correct. ${it.x.why||"The mechanism is complete."}`,"good"); return; }
    const c=st.arrows.length, s=stepBox(k+1,`${n>1?`Stage ${k+1} of ${n}: draw`:"Draw"} ${c===1?"1 arrow":c+" arrows"}.`); work.append(s); if(k&&st.text) s.body.append(el("p","os-note",st.text)); const pic=el("div","os-pic"); s.body.append(pic); let miss=0; const seen=new Set();
    const B=arrowBoard(pic,st.g,{arrows:st.arrows,W:w,msg:(t,c)=>g.msg(c==="warn"?"Not yet. "+t:t,c),hit:l=>{ if(l) g.msg(`Correct. That arrow is right. ${l===1?"One more pair of electrons moves":l+" more pairs of electrons move"}.`,"good"); },
      miss:(t,a,b)=>{ g.lose(); const id=JSON.stringify([a,b]); if(!seen.has(id)){ seen.add(id); miss++; } g.msg(t,"bad"); if(miss>=3&&!s.body.querySelector(".os-help")) s.body.append(el("div","os-help","<b>The arrows for this stage</b>"+B.show())); },
      done:()=>{ s.classList.add("done"); g.msg("Correct. Now look at what those arrows made.","good"); stage(it,round,k+1); if(k+1<n) work.lastElementChild.scrollIntoView({behavior:"smooth",block:"nearest"}); }}); if(!k) g.msg("Find the electron-rich particle. Its electrons move first."); }
  load(0); };

/* ---------- 4. Which one gives the electrons? ---------- */
/* items: {r:[species], nu:[species, atom] or [species, i, j], el:[species, atom], tags:[[where,"δ+"]], why, nuHint, elHint} */
O.siteGame=function(host,o){ const g=A.Game(host,{how:o.how||"First click the atom or bond that gives a pair of electrons. Then click the atom that accepts the pair."}); g.root.classList.add("os-game"); const nav=rounds(g.stage,o.items.length,i=>{ if(i!==at) load(i); }), q=el("div","os-q"), pic=el("div","os-pic"), leg=el("div","os-legend"); g.stage.append(q,pic,leg); let at=-1, S=null; g.button("Next question",()=>load((at+1)%o.items.length),"ghost");
  function load(i){ at=i; g.fresh(); nav.on(i); const x=o.items[i], xs=x.r.map((s,j)=>species(s,j+1)), G=RX.merge(...xs), w=Math.max(300,Math.min(640,g.stage.clientWidth-20)); S={x,G,L:flow(G,w,{top:40,bot:30,far:true}),C:colors(G),nu:spot(xs,x.nu),el:spot(xs,x.el),step:0,tags:(x.tags||[]).map(t=>[spot(xs,t[0]).atom,t[1],t[2],t[3]]),n:0,hs:{}}; g.msg("Click the atom or bond that gives a pair of electrons."); draw(); }
  const k=e=>e.atom!=null?"a"+S.C.get(e.atom):"b"+bkey(S.C,e.bond);
  function draw(){ const {G,L,x}=S, P=L.pos, ends=G.atoms.map(a=>({atom:a.id})).concat(G.bonds.map(b=>({bond:[b.a,b.b]}))); S.ends=ends; const say=["What gives the electron pair (the nucleophile)?","What accepts the electron pair (the electrophile)?","The electron pair moves from the nucleophile to the electrophile."]; q.innerHTML=`<b>${say[S.step]}</b>`;
    const ring=(e,c)=>{ const L=e.bond?e.bond:[e.atom]; return L.length>1?`<line x1="${F(P[L[0]][0])}" y1="${F(P[L[0]][1])}" x2="${F(P[L[1]][0])}" y2="${F(P[L[1]][1])}" stroke="${c}" stroke-width="30" stroke-linecap="round"/>`:`<circle cx="${F(P[L[0]][0])}" cy="${F(P[L[0]][1])}" r="22" fill="${c}"/>`; };
    pic.innerHTML=svg(L,(S.step>0?ring(S.gn,"#fde3e3"):"")+(S.step>1?ring(S.ge,"#dcebfa"):"")+plusSVG(L)+drawRX(G,P,{allLP:true,arrows:S.step>1?[{from:S.gn,to:S.ge}]:[]})+charges(G,P,S.tags)+(S.step<2?ends.map((e,i)=>{ const m=e.atom!=null?P[e.atom]:near4(P,...e.bond); return `<circle cx="${F(m[0])}" cy="${F(m[1])}" r="${e.bond?10:RX.el(G,e.atom)==="H"?14:20}" fill="transparent" class="os-atom" tabindex="0" role="button" data-i="${i}" aria-label="${e.atom!=null?RX.el(G,e.atom)+(RX.at(G,e.atom).ch?RX.at(G,e.atom).ch>0?" plus":" minus":""):`${RX.el(G,e.bond[0])} to ${RX.el(G,e.bond[1])} bond`}"/>`; }).join(""):""),{aria:"Two particles that react. Lone pairs are drawn as dots"});
    leg.innerHTML=`<span${S.step>0?"":' class="off"'}><i style="background:#fde3e3"></i>nucleophile</span><span${S.step>1?"":' class="off"'}><i style="background:#dcebfa"></i>electrophile</span>`; }
  const act=e=>{ const t=e.target.closest(".os-atom"); if(!t||S.step>1) return; const s=S.ends[+t.dataset.i], x=S.x, a=s.atom!=null?RX.at(S.G,s.atom):null; const lose=h=>{ g.lose(); S.n++; g.msg(S.n>2?`${h} ${S.step?`Here the electrophile is ${x.elName}.`:`Here the nucleophile is ${x.nuName}.`}`:h,"bad"); };
    if(S.step===0){ if(k(s)===k(S.nu)){ S.gn=s; S.step=1; S.n=0; draw(); g.msg(`Correct. ${x.nuWhy} Now click the atom that accepts the pair.`,"good"); return; }
      if(k(s)===k(S.el)) return lose("That one is short of electrons, so it accepts a pair. Which one has a pair to give?"); return lose(s.bond?"The electrons in that bond stay in place here. Look for a lone pair, a negative charge or a double bond.":lonePair(S.G,a.id)?"That atom has lone pairs, but it is not the one that reacts here. Which particle has the extra electrons?":`This ${a.el} has no lone pair. Look for dots, a negative charge or a double bond.`); }
    if(k(s)===k(S.el)){ S.ge=s; S.step=2; draw(); nav.done(at); g.win(); g.msg(`Correct. ${x.elWhy} ${x.why||""}`,"good"); return; }
    if(k(s)===k(S.nu)) return lose("That one gives the pair. Which atom takes it?"); lose(s.bond?"Click the atom that accepts the pair, not a bond.":x.elHint||"That atom is not short of electrons. Look for a positive charge or a δ+ atom."); };
  pic.addEventListener("click",act); pic.addEventListener("keydown",e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); act(e); } }); load(0); };

/* hints for Level 3 of O.RxLevels. from: the reactants of the question as SMILES
   add = a molecule adds across a C=C or C≡C        join = two molecules join and water leaves. link is what the two pieces share, such as "The O of the alcohol bonds to the carbon with the C=O." */
O.rxHints={ add:()=>({explain:t=>t.all.length>1?`The products are ${t.all.map(x=>x[1]).join(" and ")}.`:`The product is ${t.all[0][1]}. Nothing is left over.`, missing:(t,n)=>n===t.all[0][1]?"Draw the product with the carbon chain.":"This hydrocarbon has only single bonds, so an H has to leave. Draw the small molecule that leaves too.",
  hint:(t,m)=>{ const c=O.count(m), w=O.count(O.from(t.all[0][0])), f=O.formula(m,false), dbl=m.bonds.some(b=>b.o>1), add=t.from.length>1&&t.all.length===1; if(t.from.some(x=>O.formula(O.from(x),false)===f)&&(dbl||!add||!c.C)) return "That is one of the reactants. Draw what is made when they react.";
   if(!c.C) return add?"Nothing is left over in an addition. Every atom goes into one product.":"That molecule does not form in this reaction."; if(c.C!==w.C) return "The carbon chain does not get longer or shorter. Count the carbon atoms in the reactant."; if(add&&dbl) return "The double bond is still there. One of its bonds opens so that new atoms can join."; if(["O","N","F","Cl","Br","I"].some(e=>(c[e]||0)>(w[e]||0))) return add?"Your drawing has more atoms than the reactants have.":"Only one of those atoms joins the chain. The other one leaves with an H."; if(f===O.formula(O.from(t.all[0][0]),false)) return add?"The atoms are right, but one is in the wrong place. The new atoms go on the two carbons that shared the double bond.":"Draw each product only once."; return "One piece of the small molecule is missing. Each carbon of the double bond gets one piece."; }}),
 join:link=>({explain:t=>`The products are ${t.all.map(x=>x[1]).join(" and ")}.`, missing:(t,n)=>n==="water"?"Look for the OH and the H that left.":"Join the two larger pieces that are left after the water leaves.",
  hint:(t,m)=>{ const c=O.count(m), w=O.count(O.from(t.all[0][0])), f=O.formula(m,false); if(t.from.some(x=>O.formula(O.from(x),false)===f)&&f!==O.formula(O.from(t.all[0][0]),false)) return "That is one of the reactants. An OH leaves one molecule, and an H leaves the other."; if(!c.C) return f===O.formula(O.from("O"),false)?"Draw water only once.":"That molecule does not form in this reaction."; if(c.C!==w.C) return "Every carbon atom of both reactants ends up in the larger product. Count them again.";
   if((c.O||0)>(w.O||0)) return "Your drawing has too many O atoms. The O of the OH that leaves goes into the water."; if((c.O||0)<(w.O||0)||(c.N||0)!==(w.N||0)) return "An atom from the reactants is missing. Only an OH and an H leave."; return f===O.formula(O.from(t.all[0][0]),false)?"The atoms are right, but they are joined in a different order. "+link:"Check the double bonds. The bonds that do not break stay the same."; }}) };

/* ---------- one reaction in three levels: see examples, break and form bonds, predict the products ---------- */
/* O.RxLevels(host,{see, join, make})   Students can change levels at any time, and their work in each level stays.
   see:  {how, list:[{a, b, R}], point}   an animation of each example, and the main point under it. There is nothing to answer
   join: the options of O.takeApart        make: {key, items:[{eq, cond, all:[[SMILES, name], ...]}], explain, hint, missing}, drawn on the molecule builder */
O.RxLevels=function(host,o){ const NM=["See Examples","Break and Form Bonds","Predict the Products"], root=el("div","os-lv"), bar=el("div","os-lvbar"), panes=NM.map(()=>el("div","os-lvp")), made=[]; let at=-1;
  bar.setAttribute("role","group"); bar.setAttribute("aria-label","Level"); const btns=NM.map((n,i)=>{ const b=el("button","",`<small>Level ${i+1}</small>${n}`); b.type="button"; b.onclick=()=>go(i); bar.append(b); return b; });
  root.append(bar,...panes); host.innerHTML=""; host.append(root);
  function go(i,look){ if(i===at) return; at=i; btns.forEach((b,k)=>b.setAttribute("aria-pressed",String(k===i))); panes.forEach((p,k)=>{ p.hidden=k!==i; }); if(!made[i]){ made[i]=1; [see,p=>O.takeApart(p,o.join),make][i](panes[i]); } if(look) root.scrollIntoView({behavior:"smooth",block:"start"}); }
  function make(p){ const M=o.make; O.Builder(p,{mode:"target",quiz:M.key,showName:false,how:M.how,hint:M.hint,missing:M.missing,explain:M.explain,targets:M.items.map(x=>({smi:x.all[0][0],name:x.all[0][1],all:x.all,from:x.from,prompt:`Draw every product of this reaction.${ASK(x.eq,x.cond)}`}))}); }
  function see(pane){ const S=o.see, b=el("div","lab-b"), nav=el("div"), eq=el("div","rx-eq"), pic=el("div"), next=el("button","btn"), row=el("div","os-row"); let player=null, i=0; next.type="button"; row.append(next); b.append(el("p","how",S.how),nav,eq,pic,el("p","os-main",S.point),row); pane.append(b); const N=rounds(nav,S.list.length,show);
    pic.addEventListener("click",e=>{ if(e.target.closest("button")) N.done(i); });
    next.onclick=()=>{ if(i===S.list.length-1) go(1,true); else { show(i+1); nav.scrollIntoView({behavior:"smooth",block:"nearest"}); } };
    function show(k){ i=k; const x=S.list[i], r=RX.react({m1:O.parse(x.a),m2:x.b?O.parse(x.b):null,R:new Set(x.R)}); if(player){ try{ player.stop(); }catch(e){} } N.on(i); eq.innerHTML=r.eq; pic.innerHTML=""; player=RX.Player(pic,r,{noArrows:true}); next.textContent=i===S.list.length-1?"Go to Level 2":"Next example"; }
    show(0); }
  go(0); };

/* ---------- sources: added after the ones that the page already has ---------- */
O.cite=list=>document.addEventListener("DOMContentLoaded",()=>{ const w=document.querySelector(".wrap"); if(!w) return; let b=w.querySelector(".sources"); if(!b){ b=A.h("section",{class:"sources"}); b.innerHTML="<h3>Data Sources</h3><ol></ol>"; const lc=w.querySelector(".part.lc"); lc?w.insertBefore(b,lc):w.append(b); } list.forEach(x=>b.querySelector("ol").append(el("li","",x))); });
O.STEPS={build,flow,print,colors,parse};
O.draw={flow,drawRX,plusSVG,gapA,lpAngles,chAngle,dotPair,pairAt,bubble,arrowShapes,arrowDraw,wrap};
})();

/* On a wide screen, shrink a reaction picture or equation just enough to keep it on one row. */
(function(){
  function rows(el){
    var mids=[].map.call(el.children,function(c){var r=c.getBoundingClientRect();return r.height?[r.top,r.bottom]:null;}).filter(Boolean);
    var top=Math.max.apply(null,mids.map(function(m){return m[0];})),bot=Math.min.apply(null,mids.map(function(m){return m[1];}));
    return mids.length>1&&top>=bot?2:1;
  }
  function fitRows(){
    var wide=window.innerWidth>=900;
    document.querySelectorAll('.note .rxf').forEach(function(f){
      f.style.zoom='';
      if(!wide||!f.offsetWidth) return;
      var z=parseFloat(getComputedStyle(f).zoom)||1;
      while(rows(f)>1&&z>.86){z-=.05;f.style.zoom=z;}
      if(rows(f)>1) f.style.zoom='';
    });
    document.querySelectorAll('.note .rx-eq').forEach(function(e){
      e.style.removeProperty('font-size');
      if(!wide||!e.offsetWidth) return;
      var s=27;
      while(rows(e)>1&&s>21){s-=1;e.style.setProperty('font-size',s+'px','important');}
      if(rows(e)>1) e.style.removeProperty('font-size');
    });
  }
  var t;
  function later(){clearTimeout(t);t=setTimeout(fitRows,120);}
  window.addEventListener('load',later);
  window.addEventListener('resize',later);
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(later);
})();
