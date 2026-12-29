/* particle-bohr.js: what the shared Bohr model (AS.MODELS.bohr in particle-kit.js) can do. Needs site.js and particle-kit.js.
   Every drawing uses the sizes of the models on the periodic tables: the same nucleus, the same space between energy levels and the same electrons.

   AS.MODELS.bohrIcon("Na",{w:88,charge:1})      a small model for cards and rows of atoms (under 130 px). The nucleus only shows its charge, such as 11+
   AS.MODELS.ionize("Na",1)                      an atom loses or gains electrons one at a time: {w, h, n, svg(u), say(step)}, u from 0 to n
   AS.MODELS.transfer("Mg","Cl")                 electrons move from a metal to a nonmetal, then the ions attract each other. Up to 3 atoms
   AS.MODELS.jump("Na",{from:3,to:4})            an electron absorbs energy, moves to a higher energy level, then falls back and releases it
   AS.MODELS.bohrView(host, plan, {w,time})      any of the three with Back, Next, Play and Start over */
(function(){
const A=window.AS, M=A.MODELS, INK="#1b2328", NR=26, STEP=22, ER=6.5, ring=i=>NR+4+STEP*(i+1), TAU=Math.PI*2, n1=v=>(+v).toFixed(1);
const el=x=>typeof x==="number"?A.EL[x]:A.bySym[String(x).toLowerCase()], ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t), mix=(a,b,t)=>a+(b-a)*t, turn=(a,b,t)=>{ let d=(b-a)%TAU; if(d>Math.PI) d-=TAU; if(d<-Math.PI) d+=TAU; return a+d*t; };
const text=(x,y,t,o={})=>`<text x="${n1(x)}" y="${n1(y)}" text-anchor="${o.a||"middle"}" font-family="Inter,Arial,sans-serif" font-size="${o.fs||16}" font-weight="${o.w||700}" fill="${o.c||INK}">${t}</text>`;
const sup=c=>c?`<tspan dy="-.42em" font-size=".68em">${A.fmtCharge(c)}</tspan>`:"";
const nucleus=(x,y,e)=>`<g class="nucleus">${M.nucleusAt(x,y,e.Z,e.A-e.Z,{maxR:e.A<=20?37:NR})}</g>`;
const rings=(x,y,L)=>L.map((op,i)=>op<=0?"":`<circle class="ring" cx="${n1(x)}" cy="${n1(y)}" r="${ring(i)}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-dasharray="5 4"${op<1?` opacity="${op.toFixed(2)}"`:""}/>`).join("");
const electron=(x,y)=>`<g class="e">${A.P.electron(x,y,ER)}</g>`;
/* where every electron is for one arrangement: [level, x, y] */
const spots=sh=>sh.flatMap((k,i)=>Array.from({length:k},(_,j)=>({i,j,a:A.eAngle(i,j,k)})));
const at=(cx,cy,s)=>[cx+Math.cos(s.a)*ring(s.i),cy+Math.sin(s.a)*ring(s.i)];
const many=n=>`${n} electron${n===1?"":"s"}`, words=["zero","one","two","three","four"];
const inner=S=>S.length>4;                /* more than 4 energy levels: only the outer level has electrons, as on the tables */

/* one atom whose electrons go from arrangement S0 to S1 while one of them comes or goes. t from 0 to 1.
   The others make room before an electron arrives, and spread out after one has left, so electrons never touch */
const move=(cx,cy,S0,S1,t,hide)=>{ const a=spots(S0), key=q=>q.i+","+q.j, B=new Map(spots(S1).map(q=>[key(q),q])), k=S1.reduce((x,y)=>x+y,0)>S0.reduce((x,y)=>x+y,0)?ease(t/.4):ease((t-.6)/.4), gone=S1.length<S0.length; let s=""; a.forEach(q=>{ const z=B.get(key(q)); if(!z) return; const under=hide&&q.i<S0.length-1; if(under&&!(gone&&q.i===S1.length-1)) return; const e=electron(...at(cx,cy,{i:q.i,a:turn(q.a,z.a,k)})); s+=under?`<g opacity="${k.toFixed(2)}">${e}</g>`:e; }); return s; };
/* the way out of an atom: straight out past the outer level, around the outside to the angle b. Points for along() */
const OUT=17, exit=(cx,cy,q,R,b)=>{ const P=[at(cx,cy,q)], d=turn(q.a,b,1)-q.a; for(let i=0;i<=16;i++){ const a=q.a+d*i/16; P.push([cx+Math.cos(a)*(R+OUT),cy+Math.sin(a)*(R+OUT)]); } return P; };
const along=(P,t)=>{ const L=[0]; for(let i=1;i<P.length;i++) L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])); const d=t*L[L.length-1]; let i=1; while(i<P.length-1&&L[i]<d) i++; const q=L[i]>L[i-1]?(d-L[i-1])/(L[i]-L[i-1]):0; return [mix(P[i-1][0],P[i][0],q),mix(P[i-1][1],P[i][1],q)]; };
const last=S=>{ const i=S.length-1; return spots(S).filter(q=>q.i===i).pop(); };
const lose=S=>{ const T=S.slice(); T[T.length-1]--; if(!T[T.length-1]) T.pop(); return T; }, gain=S=>{ const T=S.slice(); T[T.length-1]++; return T; };

M.ionize=(x,c,o={})=>{ const e=el(x), n=Math.abs(c), S=[A.shells(e.Z)]; for(let i=0;i<n;i++) S.push(c>0?lose(S[i]):gain(S[i])); const L=S[0].length, Ro=ring(L-1), R=Ro+OUT+ER+3, W=2*R+108, H=Math.max(2*R,n*44+50), cx=R, cy=H/2, park=i=>[2*R+54,H/2+(i-(n-1)/2)*44];
  const svg=u=>{ const k=Math.min(n-1,Math.floor(u)), t=u-k, A0=S[k], A1=S[k+1], hide=inner(A0), g=ease(c>0?t/.75:(t-.25)/.75), op=A0.map((_,i)=>i<A1.length?1:1-ease((t-.35)/.65)); let s=rings(cx,cy,op)+nucleus(cx,cy,e)+move(cx,cy,A0,A1,t,hide);
    for(let i=0;i<n;i++){ const p=park(i); if(i!==k){ const out=c>0?i<k:i>k; if(out) s+=electron(...p); continue; } const P=[...exit(cx,cy,c>0?last(A0):last(A1),Ro,0),p]; s+=electron(...along(c>0?P:P.reverse(),g)); }
    s+=text(2*R+54,park(0)[1]-22,c>0?(u>0?"Lost":""):(u<n?"Free electrons".slice(0,n>1?14:13):""),{fs:14,w:600,c:"#4a5257"}); return s; };
  const say=k=>{ const q=c>0?k:-k, E=e.Z-q; return `<p>${k?`${e.name} ${c>0?"loses":"gains"} ${many(k)}${k===n&&A.nobleFor(E)&&A.shells(E).join()===S[k].join()?` and now has the same electron arrangement as ${A.nobleFor(E).name.toLowerCase()}`:""}.`:`The atom has the same number of protons and electrons, so it is neutral.`}</p><p><b>${e.sym}${q?`<sup>${A.fmtCharge(q)}</sup>`:""}</b> &nbsp; ${e.Z} protons, ${many(E)} &nbsp; Shell notation: <b>${S[k].join("-")}</b></p>${inner(S[0])&&!k?"<p>Only the valence electrons are shown.</p>":""}`; };
  const doing=k=>say(k-1).replace(/^<p>.*?<\/p>/,`<p>${k>1?"Another":"An"} electron is ${c>0?"leaving":"joining"} the ${e.name.toLowerCase()} ${k>1?"ion":"atom"}.</p>`);
  return {w:Math.round(W),h:Math.round(H),n,svg,say,doing,label:`${e.name} atom becoming an ion with a charge of ${A.chargeLabel(c)}`,time:2.6}; };

M.transfer=(m,x,o={})=>{ const a=el(m), b=el(x), qa=A.commonCharges(a.Z)[0], qb=-A.commonCharges(b.Z)[0]; if(!(qa>0&&qb>0)) throw new Error("AS.MODELS.transfer needs a metal and a nonmetal"); const g=(p,q)=>q?g(q,p%q):p, k=g(qa,qb), na=qb/k, nb=qa/k; if(na+nb>3) throw new Error("AS.MODELS.transfer draws up to 3 atoms");
  const row=nb===2?[b,a,b]:na===2?[a,b,a]:[a,b], isM=e=>e===a, R=row.map(e=>ring(A.shells(e.Z).length-1)+ER), after=row.map(e=>isM(e)?ring(A.ionShells(e.Z,qa).length-1)+ER:ring(A.shells(e.Z).length-1)+ER);
  const place=(r,gap)=>{ let X=0; const L=r.map((v,i)=>{ X+=v; const p=X; X+=v+gap; return p; }); return [L,X-gap]; }, [X0,W0]=place(R,2*OUT-2*ER+8), [X1,W1]=place(after,6), W=W0+12, Rm=Math.max(...R), H=2*Rm+66, cy=Rm+OUT;
  const T=[]; { const need=row.map(e=>isM(e)?qa:qb), has=need.slice(); for(let guard=0;guard<9&&has.some((v,i)=>v&&isM(row[i]));guard++) row.forEach((e,i)=>{ if(!isM(e)||!has[i]) return; const js=row.map((_,j)=>j).filter(j=>!isM(row[j])&&has[j]).sort((p,q)=>has[q]-has[p]); if(js.length){ has[i]--; has[js[0]]--; T.push([i,js[0]]); } }); }
  const n=T.length+1, states=[row.map(e=>A.shells(e.Z))]; T.forEach(([i,j])=>{ const S=states[states.length-1].slice(); S[i]=lose(S[i]); S[j]=gain(S[j]); states.push(S); });
  const svg=u=>{ const f=Math.min(n-1,Math.floor(u)), t=u-f, join=f===n-1?ease(t):0, off=6+(W0-W1)/2, X=row.map((_,i)=>mix(X0[i]+6,X1[i]+off,join)), S0=states[f>=T.length?T.length:f], S1=f>=T.length?S0:states[f+1]; let s="";
    row.forEach((e,i)=>{ const op=S0[i].map((_,q)=>q<S1[i].length?1:1-ease((t-.35)/.65)); s+=rings(X[i],cy,op)+nucleus(X[i],cy,e)+move(X[i],cy,S0[i],S1[i],t,inner(S0[i])); });
    if(f<T.length){ const [i,j]=T[f], side=j>i?0:Math.PI, P=[...exit(X[i],cy,last(S0[i]),R[i]-ER,side),...exit(X[j],cy,last(S1[j]),R[j]-ER,Math.PI-side).reverse()]; s+=electron(...along(P,ease((t-.08)/.7))); }
    /* when the electron has arrived, the old symbol fades out and then the one with the new charge fades in */
    const chargeAt=(i,m)=>T.slice(0,Math.min(m,T.length)).reduce((v,[p,q])=>v+(p===i?1:0)-(q===i?1:0),0); row.forEach((e,i)=>{ const c0=chargeAt(i,f), c1=chargeAt(i,f+1), out=ease((t-.8)/.09), back=ease((t-.91)/.09); s+=c0===c1||t<.8?text(X[i],H-12,e.sym+sup(c0),{fs:22,w:800}):`<g opacity="${(back?back:1-out).toFixed(2)}">${text(X[i],H-12,e.sym+sup(back?c1:c0),{fs:22,w:800})}</g>`; }); return s; };
  const f=a.sym+(na>1?na:"")+b.sym+(nb>1?nb:""), fh=f.replace(/(\d)/g,"<sub>$1</sub>"), each=(k2,q)=>k2>1?`Each ${q.name.toLowerCase()} atom`:`The ${q.name.toLowerCase()} atom`;
  const say=k2=>`<p>${!k2?`${each(na,a)} has ${words[qa]} valence electron${qa>1?"s":""} to lose. ${each(nb,b)} needs ${words[qb]} more for a full valence shell.`:k2<=T.length?`${words[k2][0].toUpperCase()+words[k2].slice(1)} electron${k2>1?"s have":" has"} moved from ${a.name.toLowerCase()} to ${b.name.toLowerCase()}.`:`The positive and negative ions attract each other. This attraction is the ionic bond in ${fh}.`}</p><p>Electrons transferred: <b>${Math.min(k2,T.length)} of ${T.length}</b></p>`;
  const doing=k2=>`<p>${k2<=T.length?`${k2>1?"Another":"An"} electron is moving from ${a.name.toLowerCase()} to ${b.name.toLowerCase()}.`:"The ions have opposite charges, so they pull each other closer."}</p><p>Electrons transferred: <b>${Math.min(k2-1,T.length)} of ${T.length}</b></p>`;
  return {w:Math.round(W),h:Math.round(H),n,svg,say,doing,label:`Electrons moving from ${a.name} to ${b.name}`,time:2.8,row:T}; };

M.jump=(x,o={})=>{ const e=el(x), S=A.shells(e.Z), from=(o.from||S.length)-1, to=(o.to||from+2)-1, top=Math.max(S.length,to+1), Z=S.concat(Array(top-S.length).fill(0)), X=Z.slice(); X[from]--; X[to]++; const R=ring(top-1)+ER+4, W=2*R+150, H=2*R+4, cx=R, cy=H/2, hide=inner(S), str=L=>{ const q=L.slice(); while(q.length&&!q[q.length-1]) q.pop(); return q.join("-"); };
  const wave=(x0,x1,y,c)=>{ let d="", x=x0; for(;;){ d+=(d?"L":"M")+n1(x)+" "+n1(y+Math.sin((x-x0)/33*TAU)*7*Math.min(1,(x-x0)/8,(x1-x)/8)); if(x>=x1) break; x=Math.min(x1,x+2.5); } return `<path d="${d}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`; };
  const head=(x0,y,d,c)=>`<path d="M${n1(x0+d*13)} ${y}L${n1(x0)} ${y-7}V${y+7}Z" fill="${c}"/>`;
  const svg=u=>{ const up=u<=1, t=up?u:u-1, P=up?Z:X, Q=up?X:Z, a=spots(P), b=spots(Q), kb=(i,j)=>b.find(q=>q.i===i&&q.j===j), f=up?from:to, g=up?to:from, g2=ease((t-.3)/.45), room=ease((t-.05)/.25), after=ease((t-.75)/.25), mover=a.filter(q=>q.i===f).pop(), dest=b.filter(q=>q.i===g).pop(); let s=rings(cx,cy,Z.map(()=>1))+nucleus(cx,cy,e);
    const show=i=>!hide||i>=from; a.forEach(q=>{ if(q===mover||!show(q.i)) return; const z=kb(q.i,q.j)||q; s+=electron(...at(cx,cy,{i:q.i,a:turn(q.a,z.a,q.i===g?room:after)})); });
    const r=mix(ring(f),ring(g),g2), an=turn(mover.a,dest.a,g2), mx=cx+Math.cos(an)*r, my=cy+Math.sin(an)*r; s+=`<circle cx="${n1(mx)}" cy="${n1(my)}" r="${ER+3.5}" fill="none" stroke="#e0a400" stroke-width="2.6"/>`+electron(mx,my);
    /* energy comes in from the right, or leaves to the right. The finished arrow stays so that it can be read */
    const c=up?"#005ea3":"#c40000", x0=2*R+14, x1=2*R+128; if(u>0){ const q=up?ease(t/.4):ease((t-.55)/.45), y=cy; if(q>0){ const len=Math.max(18,(x1-x0-13)*q); s+=(up?wave(x1-len,x1,y,c)+head(x1-len,y,-1,c):wave(x0,x0+len,y,c)+head(x0+len,y,1,c))+text((x0+x1)/2,y+34,up?"Energy absorbed":"Energy released",{fs:14,c}); } }
    return s; };
  const say=k=>`<p>${k===1?`The electron absorbs energy and moves to a higher energy level. The atom is in an excited state.`:k===2?`The electron falls back to a lower energy level and releases energy as light. The atom is in the ground state again.`:`Every electron is in the lowest energy level it can be in. The atom is in the ground state.`}</p><p>Shell notation: <b>${str(k===1?X:Z)}</b></p>${hide&&!k?"<p>Only the electrons in the outer energy levels are shown.</p>":""}`;
  const doing=k=>`<p>${k===1?"The electron is absorbing energy.":"The electron is falling to a lower energy level."}</p><p>Shell notation: <b>${str(k===1?Z:X)}</b></p>`;
  return {w:Math.round(W),h:Math.round(H),n:2,svg,say,doing,label:`${e.name} atom: an electron changes energy levels`,time:3.2}; };

M.bohrView=(host,p,o={})=>{ const d=document.createElement("div"); d.className="bohr-view"; d.innerHTML=`<svg viewBox="0 0 ${p.w} ${p.h}" width="${o.w||p.w}" style="max-width:100%;height:auto;display:block" role="img" aria-label="${p.label}"></svg><div class="step-text" aria-live="polite"></div>`; host.appendChild(d); const s=d.firstChild, t=d.lastChild; return M.stepper(d,p.n,{time:o.time||p.time,rest:.5,live:p.live,paint:(u,t)=>{ s.innerHTML=p.svg(u,t); const z=p.now&&d.querySelector("[data-now]"); if(z){ const v=p.now(u); if(z.textContent!==v) z.textContent=v; } /* a value that changes during a step */ },say:(k,moving,back)=>{ /* plan.doing(k) = the words while a step is moving, if the result should wait for the picture */ t.innerHTML=moving&&!back&&p.doing?p.doing(k):p.say(k); }}); };

M.bohrIcon=(x,o={})=>{ const e=el(x), c=o.charge||0, S=c?A.ionShells(e.Z,c):A.shells(e.Z), W=o.w||88, n=S.length, er=Math.max(2.4,Math.min(4.6,W*.042)), nr=Math.max(9,Math.min(16,W*(n>4?.13:.17))), out=W/2-er-1.2, st=n?(out-nr)/n:0, hide=n>4; let s=S.map((_,i)=>`<circle cx="${W/2}" cy="${W/2}" r="${n1(nr+st*(i+1))}" fill="none" stroke="${INK}" stroke-width="${st<6?.8:1}" stroke-dasharray="${st<6?"2.4 1.8":"3 2.4"}"/>`).join("");
  S.forEach((k,i)=>{ if(hide&&i<n-1) return; const r=nr+st*(i+1), q=Math.min(er,Math.PI*r/k*.8,st*.42); for(let j=0;j<k;j++){ const a=A.eAngle(i,j,k); s+=A.P.electron(+n1(W/2+Math.cos(a)*r),+n1(W/2+Math.sin(a)*r),+n1(q)); } });
  const fs=Math.min(12,nr*(e.Z>99?.72:.9)); return `<svg viewBox="0 0 ${W} ${W}" width="${W}" height="${W}" role="img" aria-label="Small Bohr model of ${e.name}${c?" ion":""}: ${S.join("-")}">${s}<circle cx="${W/2}" cy="${W/2}" r="${n1(nr-1)}" fill="#e6f1fa" stroke="${INK}" stroke-width="1.2"/>${text(W/2,W/2+fs*.36,e.Z+"+",{fs:n1(fs),w:800,c:"#005ea3"})}</svg>`; };

/* ---------- atoms and ions drawn to scale, for atomic radius, ions and trends ----------
   AS.MODELS.sizes(["Li","Na",["Na",1]],{w:600})   a row of atoms, or of ions as [symbol, charge], all to one scale, with the radius under each
     k: px for each pm (by default as large as fits, at most .45). On a phone the row breaks into more rows, with one scale
     trend:"Atomic radius decreases" an arrow under the row   arrows:true an arrow from each atom to its ion   shade: true colors the space of the inner electrons   valence: true makes the outer level gold
     The outer energy level is at the atom's radius. The nucleus keeps one size and shows its charge */
const TINT={metal:"#fdeceb",nonmetal:"#e8f1fb",metalloid:"#eaf6e3"}, pmOf=(e,c)=>c?(A.IONR[e.sym]||[])[1]:e.radius;
M.sized=(x,cx,cy,k,o={})=>{ const e=el(x), c=o.charge||0, S=c?A.ionShells(e.Z,c):A.shells(e.Z), R=pmOf(e,c)*k, n=S.length, nr=o.nr||Math.min(13,R*.42), st=(R-nr)/n, r=i=>nr+st*(i+1), er=Math.min(5.5,Math.max(1.5,st*.42),R*.16), hide=n>4;
  let s=`<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(R)}" fill="${TINT[e.cat]||"#f2f4f5"}"/>`; if(o.shade&&n>1) s+=`<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(r(n-2))}" fill="#d9cdee"/>`;
  s+=S.map((_,i)=>{ const v=o.valence&&i===n-1; return `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(r(i))}" fill="none" stroke="${v?"#e0a400":INK}" stroke-width="${v?2.4:i===n-1?1.6:1.1}" stroke-dasharray="${st<7?"3 2.6":"5 4"}"/>`; }).join("");
  S.forEach((m,i)=>{ if(hide&&i<n-1) return; const q=Math.min(er,Math.PI*r(i)/m*.8); for(let j=0;j<m;j++){ const a=A.eAngle(i,j,m); s+=A.P.electron(+n1(cx+Math.cos(a)*r(i)),+n1(cy+Math.sin(a)*r(i)),+n1(q)); } });
  const fs=Math.min(12,nr*(e.Z>99?.7:.86)); return `<g data-atom="${e.sym}">${s}${e.Z===1&&nr<9?A.P.proton(+n1(cx),+n1(cy),+n1(nr)):`<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(nr)}" fill="#e6f1fa" stroke="${INK}" stroke-width="1.2"/>${text(cx,cy+fs*.36,e.Z+"+",{fs:n1(fs),w:800,c:"#005ea3"})}`}</g>`; };
M.sizes=(L,o={})=>{ const I=L.map(x=>Array.isArray(x)?x:[x,0]).map(([x,c])=>({e:el(x),c,pm:pmOf(el(x),c)})).filter(q=>q.pm), W=o.w||600, pad=8, from=J=>J.map((q,i)=>o.arrows&&i&&q.e===J[i-1].e&&q.c?46:o.gap||(o.arrows?34:22)), gaps=J=>from(J).slice(1).reduce((a,b)=>a+b,0), fit=J=>(W-2*pad-gaps(J)-J.length*4)/J.reduce((a,q)=>a+2*q.pm,0), big=o.k||.45;
  if(!o.fixed){ /* on a phone the row breaks into more rows, all to one scale */ let R=[I], k=Math.min(big,fit(I)); for(let n=2;k<.26&&n<I.length;n++){ const m=Math.ceil(I.length/n); R=Array.from({length:Math.ceil(I.length/m)},(_,i)=>I.slice(i*m,i*m+m)); k=Math.min(big,...R.map(fit)); } if(R.length>1){ /* no row has only one atom left over */ const N=R.length; let p=0; R=R.map((_,i)=>{ const c=Math.floor(I.length/N)+(i<I.length%N?1:0); p+=c; return I.slice(p-c,p); }); k=Math.min(big,...R.map(fit)); } const far=o.trend&&R.length>1?`${I[0].e.sym} to ${I[I.length-1].e.sym}: ${o.trend[0].toLowerCase()+o.trend.slice(1)}`:o.trend; return R.map((J,i)=>M.sizes(J.map(q=>[q.e.Z,q.c]),{...o,fixed:k,full:R.length>1,trend:i===R.length-1?far:""})).join(""); }
  const k=o.fixed, top=Math.max(...I.map(q=>q.pm))*k, hide=I.some(q=>(q.c?A.ionShells(q.e.Z,q.c):A.shells(q.e.Z)).length>4), note=!hide?[]:W<480?["Atoms with more than 4 energy levels","show only their valence electrons."]:["Atoms with more than 4 energy levels show only their valence electrons."], H=2*top+pad*2+46+(o.trend?46:0)+note.length*18+(hide?6:0), wide=I.map(q=>Math.max(2*q.pm*k,52)), F=from(I), used=wide.reduce((a,b)=>a+b,0)+gaps(I), W2=Math.max(W,used+2*pad); let x=(W2-used)/2, s="";
  const arrow=(x1,x2,y)=>`<path d="M${n1(x1)} ${n1(y)}H${n1(x2-9)}" stroke="${INK}" stroke-width="2.6"/><path d="M${n1(x2)} ${n1(y)}l-11 -6.5v13z" fill="${INK}"/>`;
  I.forEach((q,i)=>{ if(i){ if(F[i]===46) s+=arrow(x+9,x+37,pad+top); x+=F[i]; } const cx=x+wide[i]/2; s+=M.sized(q.e.Z,cx,pad+top,k,{...o,charge:q.c})+text(cx,2*top+pad+24,q.e.sym+sup(q.c),{fs:17,w:800})+text(cx,2*top+pad+42,q.pm+" pm",{fs:14,w:600,c:"#4a5257"}); x+=wide[i]; });
  let y=2*top+pad+46; if(o.trend){ const a=o.full?pad:Math.max(pad,(W2-used)/2); y+=6; s+=M.trendArrow(a,y,W2-2*a,o.trend,{fs:15}); y+=38; } note.forEach((t,i)=>{ s+=text(W2/2,y+20+i*18,t,{fs:14,w:500,c:"#4a5257"}); });
  return `<svg viewBox="0 0 ${n1(W2)} ${n1(H)}" width="${n1(W2)}" style="display:block;max-width:100%;height:auto" role="img" aria-label="Drawn to scale: ${I.map(q=>`${q.e.name}${q.c?` ion (${A.fmtCharge(q.c)})`:""} ${q.pm} pm`).join(", ")}">${s}</svg>`; };
})();
