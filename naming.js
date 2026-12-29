/* naming.js: AS.NAMING, step-by-step naming of organic molecules. Load after site.js, with work.css and naming.css.
   Blue = parent chain, red = ending (functional group or multiple bond), green = branches, in every picture and every name.

   AS.NAMING.rules(element, [[step, how], ...])           numbered steps with how to do each one
   AS.NAMING.anatomy(element, [[part, meaning, "b"|"c"|"e"], ...])   a name cut into its parts
   AS.NAMING.tabs(element, [{smi, ask, across, note}, ...])   worked examples, from a drawing to a name. The steps, pictures and numbers come from the molecule.
        across: atoms (numbers in the SMILES) drawn from left to right, to show a parent chain that turns a corner.  note: {step number: extra words}
   AS.NAMING.draw(element, [{smi, ask}, ...])              worked examples, from a name to a drawing
   AS.NAMING.Game(element, {list:[SMILES or [SMILES, across], ...], classes:["alcohol", ...]})   students do each step on the molecule
   AS.NAMING.look(SMILES)                                  what the steps are made from: parent chain, numbers, branches, name */
(function(){ "use strict"; const A=window.AS, O=A&&A.ORG, T=A&&A.U7; if(!O||!T) return; const N=A.NAMING={};
const HALO={F:"fluoro",Cl:"chloro",Br:"bromo",I:"iodo"}, CO=["acid","ald","amide"], BLUE="#cfe5f7", RED="#ffd0d0", GREEN="#c9efd6";
const WORD=["","one","two","three","four","five","six","seven","eight","nine","ten"], an=w=>/^[aeiou]/.test(w)?"an":"a", list=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a[a.length-1];
const cmp=(x,y)=>{ for(let i=0;i<Math.max(x.length,y.length);i++){ const a=x[i]??99, b=y[i]??99; if(Array.isArray(a)||Array.isArray(b)){ const c=cmp(a===99?[]:a,b===99?[]:b); if(c) return c; } else if(a!==b) return a-b; } return 0; };
const isC=(m,k)=>m.atoms[k].el==="C";

/* the carbon chain from a to b, or null when another atom is in the way */
const between=(m,a,b)=>{ const go=(u,p)=>{ if(u===b) return p; for(const e of m.adj[u]) if(isC(m,e.n)&&!p.includes(e.n)){ const r=go(e.n,p.concat(e.n)); if(r) return r; } return null; }; return isC(m,a)&&isC(m,b)?go(a,[a]):null; };
/* everything on the far side of the bond from u to v */
const side=(m,u,v)=>{ const s=[v]; for(let i=0;i<s.length;i++) m.adj[s[i]].forEach(e=>{ if(!(s[i]===v&&e.n===u)&&!s.includes(e.n)) s.push(e.n); }); return s; };
const subsOf=(m,p,skip)=>p.flatMap((u,i)=>m.adj[u].filter(e=>!p.includes(e.n)&&!skip.includes(e.n)).map(e=>{ const at=side(m,u,e.n), el=m.atoms[e.n].el; return {n:i+1,at,name:HALO[el]||(el==="C"?O.PRE[at.length]+"yl":el)}; }));

N.look=x=>{ const m=O.from(x), cls=O.classify(m), G=O.groups(m).filter(g=>g.t===cls), Q={m,cls,name:O.name(m),groups:G,rings:O.rings(m)};
  if(Q.rings.length){ Q.ring=Q.rings[0]; Q.arom=O.isAromatic(m,Q.ring); const r=Q.ring, n=r.length, all=[]; for(let s=0;s<n;s++) for(const d of [1,-1]){ const p=r.map((_,k)=>r[(s+d*k+2*n)%n]); all.push([p,subsOf(m,p,[])]); }
    const key=([p,S])=>[S.map(s=>s.n).sort((a,b)=>a-b),S.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(s=>s.n)]; all.sort((a,b)=>cmp(key(a),key(b))); [Q.path,Q.subs]=all[0]; return Q; }
  if(cls==="ether"){ const o=G[0].o; Q.sides=m.adj[o].map(e=>{ const at=side(m,o,e.n); return {at,name:O.PRE[at.length]+"yl"}; }); Q.path=[]; Q.subs=[]; Q.loc=[]; Q.multi=[]; Q.many=[]; return Q; }
  if(cls==="ester"){ const g=G[0], k=m.adj[g.o].find(e=>e.n!==g.c).n, at=side(m,g.o,k); Q.alk={at,name:O.PRE[at.length]+"yl"}; Q.cs=m.atoms.filter(a=>a.el==="C"&&!at.includes(a.i)).map(a=>a.i); }
  else Q.cs=m.atoms.filter(a=>a.el==="C").map(a=>a.i);
  /* atoms that belong to the ending, not to a branch */
  const own=cls==="halide"?[]:G.flatMap(g=>g.atoms).filter(k=>!isC(m,k)); Q.own=own; Q.must=cls==="halide"?[]:G.map(g=>g.c);
  const bonds=p=>p.slice(1).map((u,i)=>O.bo(m,p[i],u)), many=p=>bonds(p).flatMap((o,i)=>o>1?[i+1]:[]);
  Q.multi=m.bonds.filter(b=>b.o>1&&isC(m,b.a)&&isC(m,b.b));
  Q.score=p=>[-Q.must.filter(k=>p.includes(k)).length,-many(p).length,-p.length,-subsOf(m,p,own).length];
  Q.key=p=>{ const S=subsOf(m,p,own); return [Q.must.map(k=>p.indexOf(k)+1).sort((a,b)=>a-b),many(p),S.map(s=>s.n).sort((a,b)=>a-b),S.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(s=>s.n)]; };
  const P=[]; Q.cs.forEach(a=>Q.cs.forEach(b=>{ const p=between(m,a,b); if(p) P.push(p); }));
  P.sort((a,b)=>cmp(Q.score(a),Q.score(b))||cmp(Q.key(a),Q.key(b))); Q.set=p=>{ Q.path=p; Q.subs=subsOf(m,p,own); Q.many=many(p); Q.loc=Q.must.map(k=>p.indexOf(k)+1).sort((a,b)=>a-b); return Q; };
  Q.goodChain=p=>cmp(Q.score(p),Q.score(P[0]))===0; Q.goodStart=p=>cmp(Q.key(p),Q.key(P[0]))===0;
  Q.set(P[0]); const n=Q.path.length, un=Q.many.length?(O.bo(m,Q.path[Q.many[0]-1],Q.path[Q.many[0]])===3?"yn":"en"):"an", k=Q.loc.length>1&&cls!=="halide"?O.MULT[Q.loc.length]:"";
  const suf={acid:"oic acid",ester:"oate",amide:"amide",ald:"al",ketone:"one",alcohol:"ol",amine:"amine"}[cls]||"e";
  Q.stem=O.PRE[n]; Q.un=un; Q.end=suf; Q.parent=Q.stem+un+(k?"e"+k:"")+suf; Q.alkane=Q.stem+un+"e";
  Q.useNum=new RegExp("\\d-"+Q.stem+un).test(Q.name); return Q; };

/* the name in colors: branches green, chain blue, ending and its number red */
N.colors=Q=>{ const nm=Q.name, i=(c,s)=>s?`<i class="nm-${c}">${s}</i>`:""; let h;
  if(Q.cls==="ether") h=i("b",nm.replace(/ ether$/,""))+i("e"," ether");
  else if(Q.ring){ const b=Q.arom?"benzene":(nm.match(/cyclo\w+$/)||[nm])[0]; h=nm==="phenol"?i("c",nm):i("b",nm.slice(0,nm.length-b.length))+i("c",b); }
  else { const at=nm.lastIndexOf(Q.stem+Q.un), pre=nm.slice(0,at), num=(pre.match(/[\d,]+-$/)||[""])[0], end=nm.slice(at+Q.stem.length); let b=pre.slice(0,pre.length-num.length), dash=""; if(num&&b.endsWith("-")){ b=b.slice(0,-1); dash="-"; }
    const cut=Q.un!=="an"?0:Q.end!=="e"?2:Q.subs.length?3:0; h=i("b",b)+dash+i("e",num)+i("c",Q.stem+end.slice(0,cut))+i("e",end.slice(cut)); }
  return `<span class="nm-n">${h}</span>`; };

/* ---------- pictures ---------- */
const across=(bb,f)=>{ if(!bb) return f(); const old=O.backbone; O.backbone=()=>bb; try{ return f(); } finally{ O.backbone=old; } };
/* o: {across, skel, L, chain:[atoms], ends:[[atoms],...] red, green:[[atoms],...], nums:[atoms in order], noH, hit:[atoms], on:[atoms]} */
N.pic=(m,o={})=>across(o.across,()=>{ const L=o.L||(o.skel?48:46), fs=o.fs||17, r=o.skel?O.skelSVG(m,{L,fs}):O.structSVG(m,{L,fs,noH:o.noH}), P=(o.skel?O.layoutSkel(m):O.layoutGrid(m)).pos, pad=o.skel?6:2;
  const xs=m.atoms.map(a=>P[a.i][0]*L), ys=m.atoms.map(a=>P[a.i][1]*L), x0=o.skel?Math.min(...xs)-24:r.minx, y0=o.skel?Math.min(...ys)-20:r.miny, at=k=>[P[k][0]*L-x0,P[k][1]*L-y0], f=v=>v.toFixed(1);
  /* where the hydrogens are, so that a color covers the whole group */
  const H=[...r.svg.matchAll(/<text x="([\d.-]+)" y="([\d.-]+)"[^>]*>H<\/text>/g)].map(q=>[+q[1],+q[2]-fs*.92*.36]), near=k=>o.skel?[]:H.filter(h=>Math.hypot(h[0]-at(k)[0],h[1]-at(k)[1])<L*.72+3);
  const line=(a,b,c,w)=>`<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const blob=(ids,c,hs)=>{ let s=""; ids.forEach(k=>{ const p=at(k), t=o.skel&&m.atoms[k].el!=="C"&&m.atoms[k].h?[p[0]+15,p[1]]:p; s+=line(p,t,c,o.skel?26:28); if(hs) near(k).forEach(h=>{ s+=line(p,h,c,24); }); }); m.bonds.forEach(b=>{ if(ids.includes(b.a)&&ids.includes(b.b)) s+=line(at(b.a),at(b.b),c,o.skel?26:28); }); return s; };
  let s=""; if(o.chain) s+=blob(o.chain,BLUE); (o.green||[]).forEach(g=>{ s+=blob(g,GREEN,true); }); (o.ends||[]).forEach(g=>{ s+=blob(g,RED,!isC(m,g[g.length-1])); }); s+=r.svg;
  if(o.nums){ const c=o.ringC?o.nums.reduce((q,k)=>[q[0]+at(k)[0]/o.nums.length,q[1]+at(k)[1]/o.nums.length],[0,0]):null;
    o.nums.forEach((k,i)=>{ const p=at(k); let d=[12,-13]; if(c){ const v=[c[0]-p[0],c[1]-p[1]], l=Math.hypot(...v); d=[v[0]/l*19,v[1]/l*19]; }
      else if(!o.skel){ const by=[...m.adj[k].map(e=>at(e.n)),...(o.noH?[]:near(k))].map(z=>[z[0]-p[0],z[1]-p[1]]), free=s=>!by.some(v=>v[1]*s>15&&Math.abs(v[0])<15); if(free(-1)) d=[0,-18]; else if(o.noH&&free(1)) d=[0,18]; }
      else if(o.skel){ const v=m.adj[k].reduce((q,e)=>{ const z=at(e.n), l=Math.hypot(z[0]-p[0],z[1]-p[1]); return [q[0]-(z[0]-p[0])/l,q[1]-(z[1]-p[1])/l]; },[0,0]), l=Math.hypot(...v); d=l<.2?[0,-17]:[v[0]/l*17,v[1]/l*17];
        /* a carbon with three bonds has no free side opposite them: put the number between the two that are farthest apart */
        if(m.adj[k].length>2){ const g=m.adj[k].map(e=>{ const z=at(e.n); return Math.atan2(z[1]-p[1],z[0]-p[0]); }).sort((a,b)=>a-b); let best=0, t=0; g.forEach((a,j)=>{ const w=(j?a-g[j-1]:a-g[g.length-1]+2*Math.PI); if(w>best+.01){ best=w; t=a-w/2; } }); d=[Math.cos(t)*18,Math.sin(t)*18]; } }
      s+=T.t(f(p[0]+d[0]),f(p[1]+d[1]+4.6),i+1,{fs:13,w:800,c:"#005ea3",math:false}); }); }
  (o.hit||[]).forEach(k=>{ const p=at(k), on=(o.on||[]).includes(k); s+=`<g class="nm-g${on?" nm-on":""}" data-k="${k}" tabindex="0" role="button" aria-pressed="${on}" aria-label="carbon ${o.hit.indexOf(k)+1} of ${o.hit.length} in the drawing"><circle class="nm-hit" cx="${f(p[0])}" cy="${f(p[1])}" r="${o.skel?17:18}"/></g>`; });
  const W=Math.ceil(r.W)+2*pad, h=Math.ceil(r.H)+2*pad; return T.svg(W,h,`<g transform="translate(${pad} ${pad})">${s}</g>`,o.aria||"Drawing of the molecule",{w:W,bg:false}); });

const MK={ok:'<svg class="nm-mk" viewBox="0 0 18 18" role="img" aria-label="right"><path d="M3 9.5l4 4L15 4.5" fill="none" stroke="#00843c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',no:'<svg class="nm-mk" viewBox="0 0 18 18" role="img" aria-label="wrong"><path d="M4 4l10 10M14 4L4 14" fill="none" stroke="#c40000" stroke-width="2.6" stroke-linecap="round"/></svg>'};
const t=h=>`<div class="nm-t">${h}</div>`, C=(c,s)=>`<b class="nm-${c}">${s}</b>`, bondEnds=Q=>Q.multi.map(b=>[b.a,b.b]), grpEnds=Q=>Q.groups.map(g=>g.atoms.filter(k=>k!=null&&(!isC(Q.m,k)||CO.includes(Q.cls)||Q.cls==="ketone"||Q.cls==="ester")));
const KIND={alcohol:["an –OH on a carbon with no C=O","-ol"],ketone:["a C=O between two carbons","-one"],ald:["a C=O on the end carbon","-al"],acid:["a C=O and an –OH on the same carbon","-oic acid"],amide:["an N on the C=O carbon","-amide"],amine:["an N on a carbon with no C=O","-amine"]};
const WHO={alcohol:"–OH",ketone:"C=O",amine:"N",halide:"halogen",ald:"C=O",acid:"–COOH",amide:"C=O"};
const by=S=>{ const g={}; S.forEach(s=>(g[s.name]=g[s.name]||[]).push(s.n)); return Object.keys(g).sort().map(k=>{ const L=g[k].sort((a,b)=>a-b); return {name:k,L,txt:L.join(",")+"-"+O.MULT[L.length]+k}; }); };
const bn=o=>o===3?"triple bond":"double bond";

/* both ways to number a chain, with what each one gives */
const both=(Q,o,what)=>{ const p=Q.path, q=p.slice().reverse(), val=z=>what==="multi"?z.slice(1).flatMap((u,i)=>O.bo(Q.m,z[i],u)>1?[i+1]:[]):what==="must"?Q.must.map(k=>z.indexOf(k)+1).sort((a,b)=>a-b):subsOf(Q.m,z,Q.own).map(s=>s.n).sort((a,b)=>a-b);
  const a=val(p), b=val(q), same=!cmp(a,b), say=v=>what==="multi"?`starts on carbon <b>${v[0]}</b>`:`${v.length>1?"carbons":"carbon"} <b>${list(v)}</b>`, one=(z,v,ok)=>`<figure>${N.pic(Q.m,{...o,nums:z})}<figcaption>${same?"":MK[ok?"ok":"no"]}${say(v)}</figcaption></figure>`;
  return {same,html:same?N.pic(Q.m,{...o,nums:p}):`<div class="nm-two">${one(p,a,true)}${one(q,b,false)}</div>`,a,b}; };

/* the steps of one worked example: [[words, picture and result], ...] */
N.steps=o=>{ const Q=N.look(o.smi), m=Q.m, B={across:o.across,skel:o.skel}, S=[], add=(w,h)=>S.push([w,h]), n=Q.path&&Q.path.length, fin=t(`<span class="wo-end">${N.colors(Q)}</span>`), G=by(Q.subs||[]), green=(Q.subs||[]).map(s=>s.at);
  if(Q.ring){ add(Q.arom?"Identify the ring.":"Count the carbons in the ring.",N.pic(m,{...B,chain:Q.ring})+t(Q.arom?`Six carbons with alternating double bonds → ${C("c","benzene")}`:`${n} carbons, single bonds → ${C("c","cyclo"+O.PRE[n]+"ane")}`));
    add("Name each group on the ring.",N.pic(m,{...B,chain:Q.ring,green})+t(G.map(g=>C("b",O.MULT[g.L.length]+g.name)).join(" and ")));
    add("Number the ring only if it has two or more groups.",Q.subs.length>1?N.pic(m,{...B,chain:Q.ring,green,nums:Q.path,ringC:true})+t(`Start at one group and go around the shorter way to the other: <b>${list(Q.subs.map(s=>s.n).sort((a,b)=>a-b))}</b>`):t("There is one group, so no number is needed. Every position on the ring is the same."));
    add("Write the groups in front of the name of the ring.",fin); return S; }
  if(Q.cls==="ether"){ const [a,b]=Q.sides, same=a.name===b.name; add("Find the O between two carbons.",N.pic(m,{...B,ends:[[Q.groups[0].o]]})+t(`No C=O next to it, so this is an ${C("e","ether")}`));
    add("Name the chain on each side of the O with -yl.",N.pic(m,{...B,ends:[[Q.groups[0].o]],green:[a.at,b.at]})+t([a,b].map(s=>`${s.at.length} carbon${s.at.length>1?"s":""} → ${C("b",s.name)}`).join("&emsp;")));
    add(same?"Use di- when the two chains are the same.":"Put the two names in alphabetical order.",t(same?`Two ${a.name} groups → ${C("b","di"+a.name)}`:`${[a.name,b.name].sort().map(s=>C("b",s)).join(" comes before ")}`)); add("End with the word ether.",fin); return S; }
  if(Q.cls==="ester"){ const cap=k=>k+" carbon"+(k>1?"s":""); add("Find the –COO– group.",N.pic(m,{...B,ends:grpEnds(Q)})+t(`A C=O next to an –O– that leads to another carbon: an ${C("e","ester")}`));
    add("Name the chain that has the C=O. Count the C=O carbon, and use -oate.",N.pic(m,{...B,chain:Q.path,nums:Q.path})+t(`${cap(n)} → ${C("c",Q.stem+"an")}${C("e","oate")}`));
    add("Name the chain on the other side of the –O– with -yl.",N.pic(m,{...B,chain:Q.path,green:[Q.alk.at]})+t(`${cap(Q.alk.at.length)} → ${C("b",Q.alk.name)}`)); add("Write the -yl name first, then a space, then the -oate name.",fin); return S; }
  const kind=KIND[Q.cls], hal=Q.cls==="halide", mb=Q.multi[0], ends=kind?grpEnds(Q):bondEnds(Q), chainPic=N.pic(m,{...B,chain:Q.path,ends:kind?ends:[]}), num=what=>both(Q,{...B,chain:Q.path,ends,green:kind||!Q.subs.length?[]:green},what);
  const numbering=()=>{ const what=kind?"must":mb?"multi":"subs", r=num(what), w=kind?`The ${WHO[Q.cls]}${Q.cls==="amine"||Q.cls==="alcohol"?" is on":" is"}`:mb?`The ${bn(mb.o)}`:hal?"The halogens are":"The branches are"; return r.html+(r.same?t(what==="multi"?`Both ends give the same number: the ${bn(mb.o)} starts on carbon <b>${r.a[0]}</b>`:Q.path.length===1?"":!cmp(Q.key(Q.path),Q.key(Q.path.slice().reverse()))?`Both ends give the same numbers: <b>${list(r.a)}</b>`:`Both ends give ${list(r.a)}, so ${what==="subs"?"the group that comes first in the alphabet":"the branch"} gets the lower number`):""); };
  if(kind){ add("Find the functional group. It tells you the ending.",N.pic(m,{...B,ends})+t(`${kind[0][0].toUpperCase()+kind[0].slice(1)}: ${an(O.CLASSNAME[Q.cls])} ${C("e",O.CLASSNAME[Q.cls])}, so the name ends in ${C("e",kind[1])}`));
    const multi=Q.loc.length>1; add(CO.includes(Q.cls)?"Find the longest chain that includes the C=O carbon. Count that carbon too.":`Find the longest chain that includes the carbon${multi?"s":""} with the ${WHO[Q.cls]}.`,chainPic+t(`${n} carbon${n>1?"s":""} → ${Q.stem+Q.un}<s>e</s> → ${C("c",Q.stem+Q.un)}${C("e",Q.end)}`.replace(multi?/<s>e<\/s> → .*$/:/$^/,`e → ${C("c",Q.stem+Q.un+"e")}${C("e",O.MULT[Q.loc.length]+Q.end)}`)));
    if(CO.includes(Q.cls)){ if(Q.subs.length) add("Number the chain. The C=O carbon is always carbon 1.",N.pic(m,{...B,chain:Q.path,ends,nums:Q.path})+t("The name doesn’t show this 1, because it is always the same.")); else add("Check whether a number is needed.",t(`The C=O carbon is always carbon 1, so the name has no number.`)); }
    else if(!Q.useNum) add("Check whether a number is needed.",t(n<3?`${n===1?"There is only one carbon":"Both carbons are the same"}, so the name has no number.`:`In a chain of ${n} carbons, the C=O of a ketone can only be on carbon 2. No number is needed.`));
    else add(`Number the chain from the end closer to the ${WHO[Q.cls]}.`,numbering());
    if(Q.subs.length) add("Name each branch with -yl and give its carbon number.",N.pic(m,{...B,chain:Q.path,ends,green,nums:Q.path})+t(G.map(g=>C("b",g.txt)).join(", ")));
    add("Put the parts together.",fin); return S; }
  if(!Q.subs.length){ /* the four rules for simple hydrocarbons */ add("Identify the longest carbon chain.",chainPic+t(`${n} carbon${n>1?"s":""}`)); add("Use a prefix to show the number of carbons in the chain.",t(`${n} carbon${n>1?"s":""} → ${C("c",Q.stem+"-")}`));
    add("Use the ending that fits the bonds.",(mb?N.pic(m,{...B,chain:Q.path,ends}):"")+t(mb?`One ${bn(mb.o)} → ${C("e",mb.o===3?"-yne":"-ene")}`:`Only single bonds between the carbons → ${C("e","-ane")}`));
    add("If needed, use a number to show which carbon the double or triple bond starts on.",!mb?t("There is no double or triple bond, so no number is needed."):!Q.useNum?t(`With ${n} carbons, the ${bn(mb.o)} can only be in one place${n===3?", because both ends give 1":""}. No number is needed.`):numbering()); add("Put the parts together.",fin); return S; }
  add("Find the parent chain and name it.",chainPic+t(`${n} carbon${n>1?"s":""}, ${mb?"one "+bn(mb.o):"only single bonds"} → ${C("c",Q.stem)}${C(mb?"e":"c",Q.un+"e")}`));
  add(mb?"Number the chain. The multiple bond gets the lowest number, before any branch.":`Number the chain from the end closer to the first ${hal?"halogen or branch":"branch"}.`,n===1?t("There is only one carbon, so no numbers are needed."):hal&&n===2&&Q.subs.length===1?t("Both carbons are the same until the halogen is on one of them. No number is needed."):numbering());
  const rep=G.filter(g=>g.L.length>1), bare=!/\d/.test(Q.name);
  add(hal?"Name each halogen with its prefix (fluoro-, chloro-, bromo- or iodo-) and each branch with -yl, and give the carbon numbers.":"Name each branch with -yl and give its carbon number.",N.pic(m,{...B,chain:Q.path,green,nums:n>1?Q.path:null})+t(G.map(g=>g.L.map(l=>C("b",(bare?"":l+"-")+g.name)).join(", ")).join(", ")));
  if(rep.length) add("Use di-, tri- or tetra- when the same group repeats.",t(rep.map(g=>`${WORD[g.L.length][0].toUpperCase()+WORD[g.L.length].slice(1)} ${g.name} groups → ${C("b",bare?O.MULT[g.L.length]+g.name:g.txt)}`).join("<br>")));
  if(G.length>1) add("Put different groups in alphabetical order. Ignore di-, tri- and tetra-.",t(G.map(g=>`<b>${g.name[0]}</b>${g.name.slice(1)}`).join(" comes before ")));
  add("Write the branches in front of the name of the parent chain.".replace("branches",hal?"groups":"branches"),fin); return S; };

/* keeps -ol, -oate and other endings on one line with their hyphen */
const keep=h=>String(h).replace(/(^|[\s>(])([-–][A-Za-z]{2,5})(?![\w-])/g,"$1<span class=\"nm-nb\">$2</span>");
const card=(ask,S,o={})=>`<div class="wo">${ask?`<div class="wo-ask"><span class="wo-tag">Example</span>${ask}</div>`:""}<ol class="wo-s">${S.map(([w,h],i)=>`<li><span class="wo-i" aria-hidden="true">${i+1}</span><div class="wo-say">${keep(w)}</div><div class="wo-do nm-do">${h}</div></li>`).join("")}</ol></div>`;
const tabs=(host,L,make)=>{ host.innerHTML=`${L.length>1?`<div class="wo-tabs"><span class="wo-tl">Worked examples</span><div class="wo-tb" role="group" aria-label="Worked examples">${L.map((x,i)=>`<button type="button" data-i="${i}">${x.label||N.look(x.smi).name}</button>`).join("")}</div></div>`:""}<div data-r="w"></div>`;
  const w=host.querySelector('[data-r="w"]'), B=[...host.querySelectorAll(".wo-tb button")], show=i=>{ w.innerHTML=make(L[i]); B.forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j))); }; B.forEach((b,i)=>b.addEventListener("click",()=>show(i))); show(0); };
const key=L=>{ const Q=L.map(x=>N.look(x.smi)), ring=Q[0].ring; return `<div class="nm-key">${Q.every(q=>q.cls==="ether")?"":`<span style="--k:#9cc8ec">${ring?"ring":"parent chain"}</span>`}${Q.some(q=>!q.ring&&q.cls!=="halide"&&(q.multi.length||q.groups.length))?`<span style="--k:#f7a3a3">${Q.some(q=>q.multi.length)?"multiple bond":"functional group"}</span>`:""}${Q.some(q=>q.subs.length||q.alk||q.sides)?`<span style="--k:#8fdcab">${ring||Q[0].cls==="halide"?"other group":Q[0].alk||Q[0].sides?"-yl chain":"branch"}</span>`:""}</div>`; };
N.tabs=(host,L)=>{ if(!host) return; tabs(host,L.map((x,i)=>({...x,label:x.label||"Example "+(i+1)})),x=>{ const c=O.condensed(O.from(x.smi)); let S=N.steps(x); Object.entries(x.note||{}).forEach(([k,v])=>{ S[k-1]=[S[k-1][0],S[k-1][1]+t(v)]; }); return card((x.ask||(c&&!x.plain?"Name the molecule:":"Name the molecule."))+(c&&!x.plain?` ${O.cond(O.from(x.smi))}`:""),S); }); host.insertAdjacentHTML("beforeend",key(L)); };
N.rules=(host,L)=>{ if(host) host.innerHTML=`<div class="nm-rules">${card("",L.map(([w,h])=>[w,[].concat(h).map(p=>`<p>${p}</p>`).join("")]))}</div>`; };
N.anatomy=(host,L)=>{ if(host) host.innerHTML=`<div class="nm-ana">${L.map(([p,d,c])=>`<div><b class="nm-${c}">${p}</b><span>${d}</span></div>`).join("")}</div>`; };

/* from a name to a drawing. The chain is drawn first, and each later step adds one thing to it */
N.draw=(host,L)=>{ if(!host) return; tabs(host,L.map((x,i)=>({...x,label:N.look(x.smi).name})),x=>{ const Q=N.look(x.smi), n=Q.path.length, row=O.parse("C".repeat(n)), id=row.atoms.map(a=>a.i), S=[], G=by(Q.subs), kind=KIND[Q.cls];
  const mid=O.parse("C".repeat(n)); Q.many.forEach(k=>{ mid.bonds[k-1].o=O.bo(Q.m,Q.path[k-1],Q.path[k]); }); O.fill(mid); const mb=Q.multi[0];
  S.push(["Split the name into its parts.",t(N.colors(Q))+t([`${C("c",Q.stem+"-")} ${n} carbons in the parent chain`,mb?`${C("e",(Q.useNum?Q.many[0]+"-…":"")+(mb.o===3?"-yne":"-ene"))} a ${bn(mb.o)}${Q.useNum?` that starts on carbon ${Q.many[0]}`:""}`:`${C("c","-ane")} only single bonds in the chain`,...G.map(g=>`${C("b",g.txt)} ${g.L.length>1?WORD[g.L.length]+" "+g.name+" groups, on carbons "+list(g.L):an(g.name)+" "+g.name+" group on carbon "+g.L[0]}`)].join("<br>"))]);
  S.push(["Draw the carbons of the parent chain and number them.",N.pic(row,{noH:true,chain:id,nums:id})]);
  if(mb) S.push([`Draw the ${bn(mb.o)}.`,N.pic(mid,{noH:true,chain:id,nums:id,ends:Q.many.map(k=>[k-1,k])})]);
  if(G.length) S.push(["Add each branch to its numbered carbon.",N.pic(Q.m,{noH:true,across:x.across||Q.path,chain:Q.path,nums:Q.path,ends:bondEnds(Q),green:Q.subs.map(s=>s.at)})]);
  S.push(["Add hydrogens until every carbon has 4 bonds.",N.pic(Q.m,{across:x.across||Q.path})+t(`Condensed formula: ${O.cond(Q.m)}`)]);
  return card(`Draw ${Q.name}.`,S); }); };

/* ---------- the game ---------- */
const tidy=s=>String(s).toLowerCase().replace(/[‐-―−]/g,"-").replace(/\s*,\s*/g,",").replace(/\s*-\s*/g,"-").replace(/\s+/g," ").trim();
const GRP=/(\d+(?:,\d+)*)?-?(di|tri|tetra)?(methyl|ethyl|propyl|butyl|fluoro|chloro|bromo|iodo)/g;
/* "2,3-dimethyl" → ["2 methyl","3 methyl"]. bad: a number is missing or doesn't go with di- or tri- */
const groups=s=>{ const L=[]; let bad=""; const rest=tidy(s).replace(GRP,(q,n,k,g)=>{ const num=n?n.split(","):[], c=k?O.MULT.indexOf(k):1; if(num.length&&num.length!==c) bad=bad||(num.length>c?`<b>${n}</b> gives ${WORD[num.length]||num.length} places, so the name needs <b>${O.MULT[num.length]}-</b>.`:`<b>${k}</b>- means ${WORD[c]} groups, and each one needs its own number.`); for(let i=0;i<Math.max(c,num.length);i++) L.push((num[i]||"")+" "+g); return ""; }).replace(/[\s,;-]|and/g,""); return {L:L.sort(),bad,rest}; };
const FREE=["2-methylpropane","2-methylbutane","2,2-dimethylpropane","2-methylpropene","2-methylpropanoic acid","2-methylpropanal"];
N.same=(v,name,cls)=>{ const a=tidy(v), b=tidy(name); if(a===b||a===tidy(O.altName(name))||a.replace(/\b[12]-/,"")===b) return true; if(FREE.includes(b)&&a===b.replace(/^[\d,]+-/,"")) return true;
  if(cls==="ether"){ const f=z=>z.split(" ").sort().join(" "); return / ether$/.test(a)&&f(a)===f(b); } return false; };

N.Game=(host,o)=>{ if(!host) return; const g=A.Game(host,{how:o.how||"Name the molecule one step at a time. Do each step on the drawing or type in the box, then press Check."});
  let how="struct", cur=null, last=-1; g.seg("Show as",[["struct","Structural"],["skel","Skeletal"]],how,v=>{ how=v; if(cur) paint(); }); g.button("Check",()=>check()); g.button("Next molecule",()=>next(),"ghost");
  const pic=A.h("div",{class:"nm-pic"}), ol=A.h("ol",{class:"nm-st"}); g.stage.append(pic,ol);
  const plan=Q=>{ const S=[]; if((o.classes||[]).length>1) S.push("cls"); if(Q.cls==="ether") return S.concat("sides","name"); S.push("chain"); if(Q.cls==="ester") return S.concat("parent","alk","name"); const ring=Q.path.length>1&&(Q.useNum||Q.subs.length); if(ring) S.push("start"); S.push("parent"); if(Q.subs.length) S.push("subs"); if(Q.useNum||Q.subs.length) S.push("name"); return S; };
  function next(){ g.fresh(); let i; do{ i=Math.floor(Math.random()*o.list.length); }while(o.list.length>1&&i===last); last=i; const it=[].concat(o.list[i]), Q=N.look(it[0]); cur={Q,across:Array.isArray(o.list[i])?o.list[i][1]:null,S:plan(Q),k:0,tries:0,sel:[],done:[],seen:new Set(),help:false}; ol.innerHTML=""; step(); }
  const now=()=>cur.S[cur.k], has=s=>cur.S.indexOf(s)>=0&&cur.S.indexOf(s)<cur.k;
  const Qtxt=()=>{ const Q=cur.Q, who=WHO[Q.cls]; return {cls:["What kind of molecule is this?","Look for atoms other than C and H, then for a C=O."],
    chain:[Q.cls==="ester"?"Click the two ends of the chain that has the C=O.":Q.path.length===1?"Click the carbon of the parent chain.":"Click the two ends of the parent chain.",Q.path.length===1?"This chain is one carbon long.":KIND[Q.cls]?`The parent chain must include the carbon${Q.loc.length>1?"s":""} with the ${who}.`:Q.multi.length?`The parent chain must include the ${bn(Q.multi[0].o)}.`:"Trace every path. The chain may turn a corner."],
    start:["Click the end where the numbering starts.","This carbon becomes carbon 1."],parent:[Q.cls==="ester"?"Name this chain, with its ending.":"Name the parent chain, with its ending.",Q.cls==="halide"||!KIND[Q.cls]&&Q.cls!=="ester"?"Leave out the numbers and the branches for now.":"Leave out the numbers for now."],
    subs:[Q.cls==="halide"?"Name the groups on the chain, with their numbers.":"Name the branches, with their numbers.","Any order is fine here."],alk:["Name the chain on the other side of the –O–.","This chain has no C=O."],sides:["Name the two chains on the O.","Any order is fine here."],name:["Write the whole name.","Put the parts together."]}[now()]; };
  const typed=()=>["parent","subs","alk","sides","name"].includes(now());
  function step(){ const [q,sub]=Qtxt(), li=A.h("li",{class:"now"}); li.innerHTML=`<span class="nm-no">${cur.k+1}</span><div><div class="nm-q">${q}</div><div class="nm-a">${sub}</div></div>`; ol.append(li); cur.li=li; cur.tries=0; cur.seen.clear(); cur.sel=[]; const box=li.lastElementChild;
    if(typed()){ const i=A.h("input",{class:"nm-in",type:"text",autocomplete:"off",autocapitalize:"off",spellcheck:"false","aria-label":q}); i.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); check(); } }); i.addEventListener("input",()=>i.classList.remove("no")); box.append(i); cur.inp=i; if(cur.k) i.focus({preventScroll:true}); }
    if(now()==="cls"){ const d=A.h("div",{class:"nm-cl",role:"group","aria-label":q}); o.classes.forEach(c=>{ const b=A.h("button",{type:"button","aria-pressed":"false"},O.CLASSNAME[c]||c); b.addEventListener("click",()=>{ cur.sel=[c]; [...d.children].forEach(x=>x.setAttribute("aria-pressed",String(x===b))); }); d.append(b); }); box.append(d); }
    paint(); g.msg(""); }
  function paint(focus){ const Q=cur.Q, s=now(), over=cur.k>=cur.S.length, chain=has("chain")||over&&Q.path, hit=s==="chain"?Q.m.atoms.filter(a=>a.el==="C").map(a=>a.i):s==="start"?[Q.path[0],Q.path[Q.path.length-1]]:null, all=s==="chain"&&cur.sel.length===2?between(Q.m,...cur.sel):null;
    pic.innerHTML=N.pic(Q.m,{skel:how==="skel",across:cur.across,L:how==="skel"?54:50,fs:18,chain:all||(chain?Q.path:null),ends:chain||has("cls")?(KIND[Q.cls]||Q.cls==="ester"?grpEnds(Q).map(x=>chain?x.filter(k=>!isC(Q.m,k)):x):Q.cls==="ether"?[[Q.groups[0].o]]:chain?bondEnds(Q):[]):[],green:Q.sides?(s==="cls"?[]:Q.sides.map(x=>x.at)):chain&&(has("start")||over||s==="subs"||s==="alk")?(Q.alk?[Q.alk.at]:Q.subs.map(x=>x.at)):[],nums:has("start")?Q.path:s==="start"&&cur.sel.length?(cur.sel[0]===Q.path[0]?Q.path:Q.path.slice().reverse()):null,hit,on:cur.sel,aria:"The molecule to name"});
    pic.querySelectorAll(".nm-g").forEach(e=>{ const k=+e.dataset.k, go=()=>{ const i=cur.sel.indexOf(k), one=s==="start"||Q.path.length===1; if(i>=0) cur.sel.splice(i,1); else if(one||cur.sel.length>1) cur.sel=[k]; else cur.sel.push(k); paint(k); };
      e.addEventListener("click",go); e.addEventListener("keydown",v=>{ if(v.key==="Enter"||v.key===" "){ v.preventDefault(); go(); } }); });
    if(focus!=null){ const e=pic.querySelector(`[data-k="${focus}"]`); if(e) e.focus({preventScroll:true}); } }
  /* what each step should give, for its finished row */
  const result=()=>{ const Q=cur.Q; return {cls:()=>`${an(O.CLASSNAME[Q.cls]||Q.cls)} <b class="nm-e">${O.CLASSNAME[Q.cls]||Q.cls}</b>`,chain:()=>`<b class="nm-c">${Q.path.length} carbon${Q.path.length>1?"s":""}</b>`,start:()=>KIND[Q.cls]?`The ${WHO[Q.cls]} is on carbon <b>${list(Q.loc)}</b>.`:Q.many.length?`The ${bn(Q.multi[0].o)} starts on carbon <b>${Q.many[0]}</b>.`:`${Q.cls==="halide"?"Groups":"Branches"} on carbon${Q.subs.length>1?"s":""} <b>${list(Q.subs.map(x=>x.n))}</b>`,
    parent:()=>`<b class="nm-c">${Q.parent}</b>`,subs:()=>`<b class="nm-b">${by(Q.subs).map(x=>x.txt).join(", ")}</b>`,alk:()=>`<b class="nm-b">${Q.alk.name}</b>`,sides:()=>`<b class="nm-b">${Q.sides.map(x=>x.name).join(" and ")}</b>`,name:()=>N.colors(Q)}[now()](); };
  function advance(shown){ const Q=cur.Q, s=now(); if(s==="chain"&&!shown) { const p=between(Q.m,cur.sel[0],cur.sel[cur.sel.length-1]); Q.set(Q.goodStart(p)?p:p.slice().reverse()); } if(s==="start"&&!shown&&cur.sel[0]!==Q.path[0]) Q.set(Q.path.slice().reverse());
    cur.li.classList.remove("now"); if(!shown) cur.li.classList.add("nm-ok"); cur.li.lastElementChild.innerHTML=`<div class="nm-q">${Qtxt()[0]}</div><div class="nm-a">${shown?"Shown: ":""}${result()}</div>`; if(shown) cur.help=true; cur.k++; cur.sel=[];
    if(cur.k<cur.S.length){ step(); g.msg(shown?`${shown} Now do the next step.`:"Right. Go on to the next step.",shown?"tip":"good"); return; }
    paint(); cur.help?g.helped():g.win(); g.msg(`${shown?shown+" ":""}The name is <b>${Q.name}</b>.`,shown?"tip":"good"); g.later(next,1800); }
  const wait=h=>g.msg(h,"ask");
  /* first try: the mistake. Second: what to look at. Third: the step is shown, and the next one starts */
  function wrong(v,first,second,shown){ if(cur.inp&&typed()) cur.inp.classList.add("no"); if(!cur.seen.has(v)){ cur.seen.add(v); cur.tries++; } g.lose(); if(cur.tries>=3){ advance(shown); return; } g.msg(first+(cur.tries>1?" "+second:""),"bad"); }
  function check(){ if(!cur||cur.k>=cur.S.length) return; const Q=cur.Q, s=now(), v=typed()?cur.inp.value.trim():"", who=WHO[Q.cls], n=Q.path&&Q.path.length;
    if(typed()&&!v) return wait("Type your answer in the box first.");
    if(s==="cls"){ if(!cur.sel.length) return wait("Choose one first."); if(cur.sel[0]===Q.cls) return advance(); const no={alcohol:"An alcohol has an –OH, and no C=O on that carbon.",ald:"An aldehyde has a C=O on the end carbon, which also holds an H.",ketone:"A ketone has a C=O between two carbons.",acid:"An organic acid has a C=O and an –OH on the same carbon.",ester:"An ester has a C=O next to an –O– that leads to another carbon.",ether:"An ether has an –O– between two carbons, and no C=O.",amine:"An amine has an N on a carbon with no C=O.",amide:"An amide has an N on a C=O carbon.",halide:"A halide has F, Cl, Br or I on a carbon."};
      return wrong(cur.sel[0],no[cur.sel[0]]||"Look at the bonds between the carbons again.","Find the atoms that are not C or H, and see what is bonded to the same carbon.",`This molecule is ${an(O.CLASSNAME[Q.cls])} ${O.CLASSNAME[Q.cls]}. ${no[Q.cls]}`); }
    if(s==="chain"){ if(!cur.sel.length) return wait("Click a carbon first."); if(n>1&&cur.sel.length<2) return wait("Click the carbon at the other end too."); const p=between(Q.m,cur.sel[0],cur.sel[cur.sel.length-1]), id=cur.sel.slice().sort().join("-"), show=`The parent chain has ${n} carbon${n>1?"s":""}. It is blue in the drawing.`;
      if(!p) return wrong(id,"There is an atom that isn’t carbon between these two ends. A parent chain has only carbons in it.",Q.cls==="ester"?"Start at the C=O carbon and go away from the –O–.":"Stay on carbons that are bonded to each other.",show);
      if(!p.every(k=>Q.cs.includes(k))) return wrong(id,"This chain has no C=O. The C=O is on the other side of the –O–.","Click the C=O carbon and the carbon at the far end of its chain.",show);
      if(Q.goodChain(p)) return advance(); const miss=Q.must.filter(k=>!p.includes(k)).length, mb=Q.multi.some(b=>!(p.includes(b.a)&&p.includes(b.b)));
      return wrong(id,miss?`This chain leaves out ${Q.must.length>1?"a carbon":"the carbon"} with the ${who||"C=O"}.`:mb?`This chain leaves out a carbon of the ${bn(Q.multi[0].o)}.`:p.length<n?`This chain has ${p.length} carbon${p.length>1?"s":""}, but there is a longer one.`:"Another chain fits better.",`The parent chain has ${n} carbons. ${miss||mb?"":"It can turn a corner in the drawing."}`,show); }
    if(s==="start"){ if(!cur.sel.length) return wait("Click one of the two ends first."); const p=cur.sel[0]===Q.path[0]?Q.path:Q.path.slice().reverse(); if(Q.goodStart(p)) return advance(); const bad=Q.key(p), k=KIND[Q.cls]?0:Q.many.length&&cmp(bad[1],Q.many)?1:2, tie=!cmp(bad[k],Q.key(Q.path)[k]);
      return wrong("e"+cur.tries,tie?"Both ends give the same numbers here, so look at the names.":k===0?`From this end, the ${who} is on carbon ${list(bad[0])}.`:k===1?`From this end, the ${bn(Q.multi[0].o)} starts on carbon ${bad[1][0]}.`:`From this end, the ${Q.cls==="halide"?"group":"branch"}${bad[2].length>1?Q.cls==="halide"?"s are":"es are":" is"} on carbon${bad[2].length>1?"s":""} ${list(bad[2])}.`,tie?"The one that comes first in the alphabet gets the lower number.":"Count from the other end and compare.","The other end gives the lower numbers."); }
    if(s==="parent"){ const a=tidy(v), nn=a.replace(/\b[\d,]+-/g,"").replace(/-(\d,?)+-/g,""); if(a===Q.parent||nn===Q.parent) return advance(); const st=(nn.match(/meth(?!yl)|eth(?!yl)|prop(?!yl)|but(?!yl)|pent|hex|hept|oct|non|dec/)||[])[0]; const end=Q.end==="e"?Q.un+"e":Q.end, show=`${n} carbon${n>1?"s":""} and the ending -${Q.loc.length>1?O.MULT[Q.loc.length]:""}${end} give ${Q.parent}.`;
      return wrong(a,groups(nn).L.length&&nn.endsWith(Q.parent)?"This includes a branch. Write only the name of the parent chain here.":st!==Q.stem?st?`<b>${st}-</b> means ${WORD[O.PRE.indexOf(st)]} carbon${st==="meth"?"":"s"}, but the blue chain has ${WORD[n]}.`:"Start with the prefix for the number of carbons in the blue chain.":Q.loc.length>1&&!nn.includes(O.MULT[Q.loc.length])?`There ${"are "+WORD[Q.loc.length]} ${who} groups. The ending has to show how many.`:nn.endsWith(end)?"The prefix and the ending are right. Check the letters between them.":"The prefix is right, but the ending doesn’t fit this molecule.",Q.end==="e"?"Use -ane for only single bonds, -ene for a double bond and -yne for a triple bond.":`${an(O.CLASSNAME[Q.cls])==="an"?"An":"A"} ${O.CLASSNAME[Q.cls]} ends in <b>-${Q.end}</b>.`,show); }
    if(s==="alk"){ const a=tidy(v).replace(/^-|-$/g,""), w=Q.alk.name, c=Q.alk.at.length; return a===w?advance():wrong(a,!/yl$/.test(a)?"A chain with no C=O ends in <b>-yl</b>.":"Count the carbons in the green chain again.",`It has ${WORD[c]} carbon${c>1?"s":""}.`,`${c} carbon${c>1?"s":""} with -yl gives ${w}.`); }
    if(s==="sides"){ const want=Q.sides.map(x=>x.name).sort().join(), G=groups(v), got=G.L.map(x=>x.trim()).sort().join(); if(got===want&&!G.rest) return advance(); return wrong(tidy(v),!G.L.length?"Each chain on the O ends in <b>-yl</b>.":G.L.length<2?"Name both chains, even if they are the same.":G.rest?"Write only the names of the two chains here.":"Count the carbons on each side of the O again.",`One side has ${WORD[Q.sides[0].at.length]} carbon${Q.sides[0].at.length>1?"s":""} and the other has ${WORD[Q.sides[1].at.length]}.`,`The two chains are ${Q.sides.map(x=>x.name).join(" and ")}.`); }
    if(s==="subs"){ const want=Q.subs.map(x=>x.n+" "+x.name).sort(), G=groups(v), nm=a=>a.map(x=>x.replace(/^\d*\s/,"")).sort().join(); if(G.L.join()===want.join()&&!G.bad&&!G.rest) return advance(); const show=`The groups are ${by(Q.subs).map(x=>x.txt).join(" and ")}.`;
      return wrong(tidy(v),!G.L.length?(Q.cls==="halide"?"Use fluoro-, chloro-, bromo- or iodo- for a halogen, and -yl for a carbon branch.":"A branch ends in <b>-yl</b>, such as methyl."):G.bad?G.bad:G.L.length!==want.length&&nm([...new Set(G.L)])!==nm(want)?`You named ${WORD[G.L.length]||G.L.length} group${G.L.length>1?"s":""}, but the chain has ${WORD[want.length]}.`:nm(G.L)!==nm(want)?"Count the carbons in each green branch, and check which halogen it is.".replace(Q.cls==="halide"?"$":", and check which halogen it is",""):G.L.some(x=>x[0]===" ")?"Each group needs the number of the carbon that it is on.":G.rest?"Write only the groups and their numbers here.":"The words are right, but a number isn’t.",`Look at the green parts, and read the number next to the chain carbon that holds each one.`,show); }
    /* the whole name */ if(N.same(v,Q.name,Q.cls)) return advance(); const a=tidy(v), b=tidy(Q.name), let1=x=>x.replace(/[^a-z]/g,""), G=groups(a), W=groups(b), show="Put the parts from your steps together."; const nums=x=>(x.match(/\d+/g)||[]).sort().join();
    const parts=G.L.map(x=>x.replace(/^\d*\s/,"")).sort().join()===W.L.map(x=>x.replace(/^\d*\s/,"")).sort().join(), order=x=>[...x.matchAll(GRP)].map(q=>q[3]).join();
    return wrong(a,Q.cls==="ester"?(let1(a)===let1(b)?"Leave a space between the two words.":a.includes(Q.parent)&&a.includes(Q.alk.name)?"Both parts are here, but the order is wrong.":"One of the parts from your steps is missing or changed."):Q.cls==="ether"?(!/ether$/.test(a)?"The last word tells what kind of molecule it is.":Q.sides[0].name===Q.sides[1].name?"The two chains are the same, so use <b>di-</b>.":"Use the two chain names from your last step."):!a.includes(Q.parent)&&!tidy(O.altName(a)).includes(Q.parent)&&!let1(a).endsWith(let1(Q.parent))?`The name of the parent chain, ${Q.parent}, isn’t at the end.`:!parts?"A branch is missing or changed. Use every group from your steps.":order(a)!==order(b)?"The groups aren’t in alphabetical order. Ignore di- and tri-.":nums(a)!==nums(b)?"The words are right, but a number is missing or wrong.":let1(a)!==let1(b)?"Check the spelling, and use di- or tri- for groups that repeat.":"The words and numbers are right. Check the commas and hyphens.",
      Q.cls==="ester"?"The -yl name comes first, then the -oate name.":Q.cls==="ether"?"Write the chain names first, then the word ether.":"Commas go between numbers. Hyphens go between a number and a word.",show); }
  next(); return {get cur(){ return cur; },next,check}; };
})();
/* the sources of a page, in the site's own box above the Learning Check */
AS.NAMING&&(AS.NAMING.sources=L=>{ const w=document.querySelector(".wrap"), lc=w&&w.querySelector(".part.lc"); if(!w||w.querySelector(".sources")) return; const b=document.createElement("section"); b.className="sources"; b.innerHTML=`<h3>Data Sources</h3><ol>${L.map(x=>`<li>${x}</li>`).join("")}</ol>`; lc?w.insertBefore(b,lc):w.append(b); });
