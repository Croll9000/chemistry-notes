/* Figures and activities for the reaction mechanism pages (k-mechanism, k-mechpe, k-ratestep, k-evidence). Namespace AS.KSTEP. Loads after site.js (uses AS.CATX and AS.MECH).
   ltr: a letter in a colored circle. lanes: bars that show when each substance is there. figFlow: a reaction written as a series of steps.
   Chain: A + B -> C -> D + E as an animation. Follow: H+ + HCO3- -> H2CO3 -> H2O + CO2, with and without the intermediate in view.
   Cat: H2O2 with I-, a catalyst that is used up in step 1 and formed again in step 2.
   PEMech: a diagram with two hills whose parts can be clicked, with the particles at that place enlarged; the second mode asks for each part.
   Laundry: a washer and a dryer, for the rate-determining step. RateSim: particles that climb two hills whose heights can be dragged.
   How: the collisions of the one-step and the two-step model of NO2 + CO, large. Test: guided questions and runs that count CO2 molecules for both models. */
(function(){ const A=window.AS, T=A&&A.U7, X=A&&A.CATX; if(!T||!X) return;
const K=A.KSTEP={}, t=T.t, {atom,bond,draw}=X.engine, {Q,scene,play,ez,f1,mix,clamp,INK,GRAY,RED,BLUE,GREEN,ORG}=X.kit, MX=A.MECH;
const AC="#2E75D6", BC="#E00000", CC="#7030A0", GOLD="#F2B705";
const HI="#FFEB3B", HIE="#C99700"; /* the yellow highlight and its edge */
const LT={A:[AC],B:[BC],C:[CC],D:[GOLD],E:["#40BAD2"],I:[CC]};
/* the letter in a circle: white with a dark outline, as in the atoms. It is a shape whose middle is at x, y. OFF moves a letter that is heavier on one side */
const OFF={B:1.25,D:.8,E:.45}, sym=(l,x,y,fs)=>A.STD.letter(x-(OFF[l]||0)*fs/100,y+fs*.364,fs,l).replace('stroke-width="20"',`stroke-width="${f1(Math.min(20,320/fs))}"`);
const ltr=(l,x,y,r=20,o={})=>`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${LT[l][0]}" stroke="#000" stroke-width="${r>14?1.8:1.3}"/>`+(o.bare?"":sym(l,x,y,r*1.05));
K.ltr=ltr;
/* words in a drawing are larger on a phone, where the drawing is smaller */
const fz=(v,p)=>innerWidth<620?p||v*1.24:v;
const glow=(x,y,r)=>`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r+6)}" fill="${HI}" stroke="${HIE}" stroke-width="2"/>`;
/* the choices above a picture */
const seg=(name,list,on)=>`<div class="seg" role="group" aria-label="${name}">${list.map(([k,l])=>`<button type="button" data-v="${k}" aria-pressed="${k===on}">${l}</button>`).join("")}</div>`;
const press=(box,k)=>box.querySelectorAll("[data-v]").forEach(z=>z.setAttribute("aria-pressed",String(z.dataset.v===k)));
const box=(W,H,lab,mw)=>`<svg data-r="fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="${lab}" style="display:block;width:100%;height:auto;max-width:${mw}px;margin:0 auto"></svg>`;

/* ---------- when each substance is there: one row for each arrow in the reaction ---------- */
/* rows: [[letters, words, bars]]. bars: [[start, end, color]] for a substance that is there more than once. T1 and T2: when each step happens, L: the whole time, hid: the middle row was not seen */
const LX=172, LE=508;
const lanes=(y0,now,{rows,T1,T2,L,hid})=>{ const x=v=>LX+(LE-LX)*v/L, h=36, yb=y0+22+rows.length*h; let s="";
  if(hid) s+=`<rect x="${f1(x(T1))}" y="${y0+18}" width="${f1(x(T2)-x(T1))}" height="${yb-y0-14}" fill="#e9eef1"/>`;
  rows.forEach(([ls,w,iv],i)=>{ const y=y0+22+i*h+h/2, a=[0,T1,T2][i], b=[T1,T2,L][i]; if(i) s+=`<path d="M8 ${y-h/2}H${LE}" stroke="#dbe5ea" stroke-width="1.2"/>`;
    if(w) s+=t(158,y+6,w,{fs:fz(18),a:"end",math:false}); else ls.split("").forEach((l,j,q)=>{ const xx=q.length===1?122:80+j*66; s+=ltr(l,xx,y,14)+(j?t(xx-33,y+6,"+",{fs:fz(19),w:700}):""); });
    if(iv){ iv.forEach(([a,b,c])=>{ const e=Math.min(b,now); if(e>a) s+=`<rect x="${f1(x(a))}" y="${f1(y-10)}" width="${f1(x(e)-x(a))}" height="20" rx="3" fill="${c}" stroke="#000" stroke-width="1.2"/>`; }); return; }
    if(hid&&i===1){ s+=t(f1((x(T1)+x(T2))/2),y+6,now>=T2?"not seen":"",{fs:fz(18),c:GRAY,math:false}); return; }
    const e=Math.min(b,now); if(e>a) ls.split("").forEach((l,j,q)=>{ const hh=q.length===1?20:10; s+=`<rect x="${f1(x(a))}" y="${f1(y-(q.length===1?10:11)+j*12)}" width="${f1(x(e)-x(a))}" height="${hh}" rx="3" fill="${LT[l][0]}" stroke="#000" stroke-width="1.2"/>`; }); });
  if(!hid) [[T1,"Step 1"],[T2,"Step 2"]].forEach(([v,l])=>{ const on=now>=v-.45&&now<=v+.55; s+=`<path d="M${f1(x(v))} ${y0+19}V${yb+4}" stroke="${GRAY}" stroke-width="1.6" stroke-dasharray="5 4"/>`+t(f1(x(v)),y0+13,l,{fs:fz(18),w:800,c:on?ORG:INK}); });
  s+=`<path d="M${LX} ${yb+4}H${LE}" stroke="${INK}" stroke-width="2"/>`+t((LX+LE)/2,yb+fz(26,29),"Time",{fs:fz(18)})+T.arrow((LX+LE)/2+34,yb+20,(LX+LE)/2+80,yb+20,INK,2,9);
  s+=`<path d="M${f1(x(now))} ${y0+19}V${yb+4}" stroke="${INK}" stroke-width="2.6"/><circle cx="${f1(x(now))}" cy="${yb+4}" r="6" fill="${INK}"/>`; return s; };

/* ---------- the whole reaction, what we observe, and each step, lined up in columns ---------- */
K.figFlow=()=>{ const W=760, x=[262,316,370,498,612,666,720]; let s="";
  const L=(i,l,y)=>ltr(l,x[i],y,21), P=(i,y)=>t(x[i],y+9,"+",{fs:26}), ar=(a,b,y)=>T.arrow(a,y,b,y,INK,3,11);
  const row=(k,y,l,bg)=>{ s+=`<rect x="6" y="${y-33}" width="748" height="66" rx="12" fill="${bg}" stroke="#cfdde1" stroke-width="1.5"/>`+t(24,y+6,l,{fs:18,w:800,a:"start"}); };
  row(0,40,"The whole reaction","#fff"); s+=L(0,"A",40)+P(1,40)+L(2,"B",40)+ar(402,462,40)+L(3,"C",40)+ar(526,580,40)+L(4,"D",40)+P(5,40)+L(6,"E",40);
  row(1,116,"Elementary step 1","#fff"); s+=L(0,"A",116)+P(1,116)+L(2,"B",116)+ar(402,462,116)+L(3,"C",116);
  row(2,192,"Elementary step 2","#fff"); s+=L(3,"C",192)+ar(526,580,192)+L(4,"D",192)+P(5,192)+L(6,"E",192);
  row(3,268,"What we observe","#eef6fc"); s+=L(0,"A",268)+P(1,268)+L(2,"B",268)+ar(402,580,268)+L(4,"D",268)+P(5,268)+L(6,"E",268);
  return T.svg(W,308,s,"The whole reaction is A plus B yields C, and C yields D plus E. Elementary step 1 is A plus B yields C. Elementary step 2 is C yields D plus E. What we observe is only A plus B yields D plus E."); };
K.figHero=()=>{ const y=56, s=ltr("A",44,y,24)+t(86,y+9,"+",{fs:26})+ltr("B",128,y,24)+T.arrow(160,y,190,y,INK,3,10)+ltr("C",222,y,24)+T.arrow(254,y,284,y,INK,3,10)+ltr("D",316,y,24)+t(358,y+9,"+",{fs:26})+ltr("E",400,y,24); return T.svg(444,150,s+t(175,112,"Step 1",{fs:18})+t(269,112,"Step 2",{fs:18})+`<path d="M175 92V68M269 92V68" stroke="${GRAY}" stroke-width="1.6" stroke-dasharray="4 4"/>`,"A plus B yields C, and C yields D plus E."); };
/* the steps added together, with C crossed out on both sides */
K.figAdd=()=>{ const W=620, x=[150,196,242,288,334,410,456,502,548,594], y=36; const L=(i,l)=>ltr(l,x[i],y,19), P=i=>t(x[i],y+8,"+",{fs:24}), cut=i=>`<path d="M${x[i]-24} ${y+22}L${x[i]+24} ${y-22}" stroke="#fff" stroke-width="7"/><path d="M${x[i]-24} ${y+22}L${x[i]+24} ${y-22}" stroke="${RED}" stroke-width="3.5"/>`; const o=-90;
  return T.svg(W-60,72,`<g transform="translate(${o} 0)">${L(0,"A")+P(1)+L(2,"B")+P(3)+L(4,"C")+T.arrow(358,y,390,y,INK,3,10)+`<g transform="translate(8 0)">${L(5,"C")+P(6)+L(7,"D")+P(8)+L(9,"E")+cut(5)}</g>`+cut(4)}</g>`,"A plus B plus C yields C plus D plus E. C is crossed out on both sides."); };

/* ---------- A + B -> C -> D + E ---------- */
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)), blend=(a,b,u)=>{ const p=hex(a), q=hex(b); return `rgb(${p.map((v,i)=>Math.round(mix(v,q[i],clamp(u,0,1)))).join(",")})`; };
K.Chain=function(host){ const L=11, R=30, RC=40, CX=260, CY=142, T1=3.6, T2=7.1;
  host.innerHTML=`<div class="lab-b"><div class="mv-join"><div class="mv-top">${box(520,372,"A and B collide and form C. Then C breaks apart into D and E. Below, bars show when each substance is there.",620)}</div><div data-r="bar"></div></div><div class="kcat-cap" data-r="cap" aria-live="polite"></div></div>`;
  let was=""; const show=v=>{ const k=v<3?0:v<4.1?1:v<6.6?2:v<7.6?3:4; let g="";
    /* the reaction on top. The substances that are there now have a glow */
    const y=34, on=[k<2,k<2,k===2||k===3&&v<T2,k===4||k===3&&v>=T2]; if(on[0]) g+=glow(66,y,18)+glow(146,y,18); if(on[2]) g+=glow(260,y,18); if(on[3]) g+=glow(374,y,18)+glow(454,y,18);
    g+=ltr("A",66,y,18)+t(106,y+8,"+",{fs:24})+ltr("B",146,y,18)+T.arrow(180,y,226,y,k===1?ORG:INK,k===1?5:3,12)+ltr("C",260,y,18)+T.arrow(294,y,340,y,k===3?ORG:INK,k===3?5:3,12)+ltr("D",374,y,18)+t(414,y+8,"+",{fs:24})+ltr("E",454,y,18);
    const two=(la,lb,d,r,m)=>{ /* two circles that join into one, or one that pulls apart. m = 0 separate, 1 joined */ const xa=CX-d, xb=CX+d, ca=blend(LT[la][0],CC,m), cb=blend(LT[lb][0],CC,m); let s=""; [xa,xb].forEach(q=>s+=`<circle cx="${f1(q)}" cy="${CY}" r="${f1(r+1)}" fill="#000"/>`); s+=`<circle cx="${f1(xa)}" cy="${CY}" r="${f1(r-1)}" fill="${ca}"/><circle cx="${f1(xb)}" cy="${CY}" r="${f1(r-1)}" fill="${cb}"/>`;
      if(m<.5) s+=sym(la,xa,CY,31)+sym(lb,xb,CY,31); else s+=sym("C",CX,CY,38); return s; };
    const lines=(x,s)=>[-14,0,14].map(q=>`<path d="M${f1(x+s*42)} ${CY+q}H${f1(x+s*(q?60:68))}" stroke="#8b989e" stroke-width="2.4" stroke-linecap="round"/>`).join("");
    if(v<T2-.5+1e-9&&v<4.1){ const d=v<3?mix(170,R,clamp((v-.7)/2.3,0,1)):mix(R,0,ez((v-3.05)/1.05)), m=clamp((v-3.2)/.9,0,1); if(v>.75&&v<2.95) g+=lines(CX-d,-1)+lines(CX+d,1); if(v>=2.9&&v<4.1) g+=`<circle cx="${CX}" cy="${CY}" r="${f1(v<3.1?62*ez((v-2.9)/.2):62)}" fill="#FFF3C4" stroke="${GOLD}" stroke-width="3"/>`; g+=two("A","B",d,mix(R,RC,m),m); }
    else if(v<6.6){ const w=v>5.9?Math.sin((v-5.9)*28)*2.2*clamp((v-5.9)/.4,0,1):0; g+=`<circle cx="${f1(CX+w)}" cy="${CY}" r="${RC}" fill="${CC}" stroke="#000" stroke-width="2"/>`+sym("C",CX+w,CY,38); }
    else { const d=v<7.6?mix(0,R,ez((v-6.6)/1)):mix(R,170,clamp((v-7.6)/2.4,0,1)), m=1-clamp((v-6.6)/.9,0,1); if(v>7.7&&v<9.95) g+=lines(CX-d,1)+lines(CX+d,-1); g+=two("D","E",d,mix(R,RC,m),m); }
    Q(host,"fig").innerHTML=g+lanes(208,v,{rows:[["AB"],["C"],["DE"]],T1,T2,L});
    if(was!==k){ was=k; Q(host,"cap").innerHTML=["<b>Before the reaction:</b> only A and B are there.","<b>Step 1:</b> A and B collide and form C.","<b>Between the steps:</b> A and B have been used up. C is there, but D and E have not formed yet.","<b>Step 2:</b> C breaks apart into D and E.","<b>After the reaction:</b> only D and E are there."][k]; } };
  const P=A.BTN.strip(Q(host,"bar"),{length:L,stages:[[0,"A and B"],[2.9,"Step 1"],[4.2,"C"],[6.6,"Step 2"],[7.8,"D and E"]],begin:true,look:Q(host,"fig"),show}); Q(host,"fig").style.cursor="pointer"; Q(host,"fig").onclick=()=>P.toggle();
  host._t={seek:v=>P.seek(v),L}; };

/* ---------- carbonic acid ---------- */
const S1={at:{H1:["H",[92,130],[176,126],[170,116]],Ol:["O",[300,132],[232,132],[208,132]],C:["C",[340,106],[270,106],[248,106]],Od:["O",[340,60],[270,60],[248,60]],Or:["O",[380,132],[310,132],[288,132]],Hr:["H",[416,114],[346,116],[326,116]]},
  bs:[["Ol","C",1],["C","Od",2],["C","Or",1],["Or","Hr",1]],be:[["H1","Ol",1],["Ol","C",1],["C","Od",2],["C","Or",1],["Or","Hr",1]]};
const S2={at:{H1:["H",[170,116],[164,122],[82,136]],Ol:["O",[208,132],[202,130],[116,112]],C:["C",[248,106],[256,100],[362,110]],Od:["O",[248,60],[240,57],[318,110]],Or:["O",[288,132],[292,130],[406,110]],Hr:["H",[326,116],[246,152],[150,136]]},
  bs:[["H1","Ol",1],["Ol","C",1],["C","Od",2],["C","Or",1],["Or","Hr",1]],be:[["H1","Ol",1],["Ol","Hr",1],["C","Od",2],["C","Or",2]]};
const chg=(x,y,s)=>`<circle cx="${f1(x)}" cy="${f1(y)}" r="8" fill="#fff" stroke="#000" stroke-width="1.3"/><path d="M${f1(x-4)} ${f1(y)}h8${s==="+"?`M${f1(x)} ${f1(y-4)}v8`:""}" stroke="#000" stroke-width="1.8"/>`;
K.S={S1,S2};
K.Follow=function(host){ const L=12, T1=4, T2=9; let all=true, P=null, now=0, was="";
  host.innerHTML=`<div class="lab-b"><p class="how">Watch an H<sup>+</sup> ion react with a hydrogen carbonate ion. Then choose <b>What we observe</b> and watch it again.</p>
   <div class="controls" data-r="view">${seg("View",[["1","The whole reaction"],["0","What we observe"]],"1")}</div>
   <div class="mv-join"><div class="mv-top">${box(520,372,"An H+ ion and a hydrogen carbonate ion form carbonic acid, which breaks apart into water and carbon dioxide. Below, bars show when each substance is there.",620)}</div><div data-r="bar"></div></div><div class="kcat-cap" data-r="cap" aria-live="polite"></div></div>`;
  const show=v=>{ now=v; const k=v<1?0:v<5.2?1:v<7?2:v<11?3:4; let g="";
    if(!all&&k>0&&k<4) g=`<rect x="60" y="28" width="400" height="130" rx="14" fill="#e9eef1" stroke="#9fb2bb" stroke-width="2"/>`+t(260,88,"The steps happen too quickly",{fs:fz(20),w:700})+t(260,116,"for us to see them.",{fs:fz(20),w:700});
    else { let q; if(k<3){ const u=clamp((v-1)/4.2,0,1), p=X.engine.pos(S1,u); q=draw(S1,u); if(u<.5) q+=chg(p.H1[0]+13,p.H1[1]-14,"+")+chg(p.Ol[0]-15,p.Ol[1]-17,"-"); } else q=draw(S2,clamp((v-7)/4,0,1)); g=`<g transform="translate(10 -30)">${q}</g>`; }
    const n=(x,a,l,w)=>t(x+10+(l?10:0),178,a,{fs:fz(20),w:800,math:false})+(l?ltr(l,x+10-w,171,13):"");
    if(k===0) g+=n(92,"H⁺","A",18)+n(340,"HCO₃⁻","B",44); else if(k===2&&all) g+=n(248,"H₂CO₃","C",44); else if(k===4) g+=n(116,"H₂O","D",26)+n(362,"CO₂","E",26);
    Q(host,"fig").innerHTML=g+lanes(208,v,{rows:[["AB","H⁺ + HCO₃⁻"],["C","H₂CO₃"],["DE","H₂O + CO₂"]],T1,T2,L,hid:!all});
    if(was!==k+"-"+all){ was=k+"-"+all; Q(host,"cap").innerHTML=all?["<b>Before the reaction:</b> an H<sup>+</sup> ion and a hydrogen carbonate ion.","<b>Elementary step 1:</b> the two ions collide, and a bond forms between them.","<b>Intermediate:</b> carbonic acid has formed. In a real mixture, it lasts for only a fraction of a second.","<b>Elementary step 2:</b> carbonic acid breaks apart.","<b>After the reaction:</b> a water molecule and a carbon dioxide molecule."][k]:["<b>Before the reaction:</b> an H<sup>+</sup> ion and a hydrogen carbonate ion.","","","","<b>After the reaction:</b> a water molecule and a carbon dioxide molecule. Carbonic acid was never seen."][k]; } };
  const make=first=>{ was=""; P=A.BTN.strip(Q(host,"bar"),{length:L,stages:all?[[0,"Ions"],[1,"Step 1"],[5.2,"Between"],[7,"Step 2"],[11,"Products"]]:[[0,"Before"],[11,"After"]],begin:first,look:Q(host,"fig"),show}); if(!first) P.play(); };
  Q(host,"fig").style.cursor="pointer"; Q(host,"fig").onclick=()=>P.toggle();
  host.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{ all=b.dataset.v==="1"; press(Q(host,"view"),b.dataset.v); make(false); });
  make(true); host._t={seek:v=>P.seek(v),L}; };

/* ---------- a catalyst in a mechanism: H2O2 + I- -> H2O + IO-, then H2O2 + IO- -> H2O + O2 + I- ---------- */
K.Cat=function(host){ const L=15, A1=1.2, B1=5.4, A2=8, B2=12.4, T1=3.7, T2=10.6, R1=X.rx.S1, R2=X.rx.S2; let was="";
  host.innerHTML=`<div class="lab-b"><div class="mv-join"><div class="mv-top">${box(520,372,"An iodide ion takes an oxygen atom from hydrogen peroxide and becomes a hypoiodite ion. The hypoiodite ion reacts with another hydrogen peroxide molecule, and the iodide ion forms again. Below, bars show when each ion is there.",620)}</div><div data-r="bar"></div></div><div class="kcat-cap" data-r="cap" aria-live="polite"></div></div>`;
  const still=(R,i,ks,bs,dx)=>{ const q=k=>[R.at[k][i][0]+dx,R.at[k][i][1]]; return bs.map(([a,b])=>bond(q(a),q(b),1)).join("")+ks.map(k=>atom(R.at[k][0],...q(k))).join(""); };
  const io=()=>bond([300,150],[256,128])+atom("I",300,150)+atom("O",256,128,1,"⁻");
  const show=v=>{ const k=v<A1?0:v<B1?1:v<A2?2:v<B2?3:4; let g;
    if(k<2) g=draw(R1,clamp((v-A1)/(B1-A1),0,1)); else if(k>2) g=draw(R2,clamp((v-A2)/(B2-A2),0,1));
    else { const w=ez((v-B1-.5)/.9), m=ez((v-A2+1.1)/1.1); g=(w<1?still(R1,3,["O2","H1","H2"],[["O2","H1"],["O2","H2"]],-230*w):"")+(m>0?still(R2,1,["O3","O4","H3","H4"],[["O3","O4"],["O3","H3"],["O4","H4"]],-230*(1-m)):"")+io(); }
    const n=(x,y,a,o)=>t(x,y,a,Object.assign({fs:fz(20),w:800,math:false},o));
    g=`<g transform="translate(60 -62)">${g}</g>`; if(k===0) g+=n(136,152,"H₂O₂")+n(360,142,"I⁻"); else if(k===2) g+=n(360,142,"IO⁻")+(v<B1+.5?n(148,142,"H₂O"):v>A2-.05?n(136,152,"H₂O₂"):""); else if(k===4) g+=n(130,72,"O₂")+n(306,182,"H₂O")+n(360,142,"I⁻");
    Q(host,"fig").innerHTML=g+lanes(222,v,{rows:[["","I⁻",[[0,T1,GREEN],[T2,L,GREEN]]],["","IO⁻",[[T1,T2,CC]]]],T1,T2,L});
    if(was!==k){ was=k; Q(host,"cap").innerHTML=["<b>Before the reaction:</b> the iodide ion, I<sup>−</sup>, is already there. It is the catalyst.","<b>Step 1:</b> the iodide ion takes an oxygen atom from H<sub>2</sub>O<sub>2</sub>. The iodide ion is used up.","<b>Between the steps:</b> IO<sup>−</sup> is there, and I<sup>−</sup> is not. IO<sup>−</sup> is the intermediate. Another H<sub>2</sub>O<sub>2</sub> molecule moves in.","<b>Step 2:</b> IO<sup>−</sup> gives up its oxygen atom to the second H<sub>2</sub>O<sub>2</sub> molecule.","<b>After the reaction:</b> the iodide ion is there again, and it can react with more H<sub>2</sub>O<sub>2</sub>."][k]; } };
  const P=A.BTN.strip(Q(host,"bar"),{length:L,stages:[[0,"I⁻"],[A1,"Step 1"],[B1,"IO⁻"],[A2,"Step 2"],[B2,"I⁻ again"]],begin:true,look:Q(host,"fig"),show}); Q(host,"fig").style.cursor="pointer"; Q(host,"fig").onclick=()=>P.toggle();
  host._t={seek:v=>P.seek(v),L}; };

/* ---------- a diagram with two hills, and the particles at each place ---------- */
/* NO2 + NO2 -> NO3 + NO, then NO3 + CO -> NO2 + CO2. u goes from 0 to 1: step 1, the low point (NO moves away and CO moves in), step 2 */
const YW=208, pair=(a,b,n)=>(x,y)=>bond([x,y],[x+44,y],n)+atom(a,x,y)+atom(b,x+44,y), CO=pair("O","C",3), NO=pair("O","N",2);
const ph=u=>u<.44?[1,u/.44]:u<=.56?[0,(u-.44)/.12]:[2,(u-.56)/.44];
const no3=()=>{ const m=MX.rx.M1.at; return [["N2","Om",1],["N2","Oc",2],["N2","Od",1]].map(b=>bond(m[b[0]][3],m[b[1]][3],b[2])).join("")+["Om","N2","Oc","Od"].map(k=>atom(m[k][0],...m[k][3])).join(""); };
const inside=u=>{ const [k,v]=ph(u), g=(x,s)=>t(x,YW+6,s,{fs:fz(20,23),a:"start",c:GRAY}); if(k===1) return draw(MX.rx.M1,v)+CO(110,YW)+g(182,"not used yet"); if(k===2) return draw(MX.rx.M2,v)+NO(236,YW)+t(208,YW+6,"from step 1",{fs:fz(20,23),a:"end",c:GRAY}); const a=ez(v/.55), b=ez((v-.45)/.55); return no3()+NO(mix(40,236,a),mix(110,YW,a))+CO(mix(110,40,b),mix(YW,110,b)); };
const YR=212, Y1=66, YI=160, Y2=112, YP=272, X1=[66,300], X2=[330,545];
const rise=(v,a,top,b)=>v<.5?mix(a,top,ez((v-.18)/.32)):mix(top,b,ez((v-.5)/.32));
const at=u=>{ const [k,v]=ph(u); return k===1?[mix(...X1,v),rise(v,YR,Y1,YI)]:k===0?[mix(X1[1],X2[0],v),YI]:[mix(...X2,v),rise(v,YI,Y2,YP)]; };
const uAt=x=>x<X1[1]?clamp((x-X1[0])/(X1[1]-X1[0]),0,1)*.44:x<X2[0]?.44+.12*(x-X1[1])/(X2[0]-X1[1]):.56+.44*clamp((x-X2[0])/(X2[1]-X2[0]),0,1);
/* k: [name, words, u, what to say when it was clicked by mistake] */
const PART={r:["Reactants","2 NO₂ molecules and 1 CO molecule are the reactants. All of their bonds are full bonds, and the molecules have not collided yet.",0,"That point shows the reactants. They are there before the reaction begins."],
 a1:["Activated complex of step 1","This is the highest point of the first hill. The oxygen atom is partly bonded to both nitrogen atoms. One bond is breaking as the other forms.",.22,"That point is the highest point of the first hill. It shows the activated complex of step 1."],
 i:["Intermediate","This is the low point between the hills. Step 1 is finished, so NO₃ has formed and all of its bonds are full bonds. NO moves away, and CO moves in for step 2.",.5,"That point is the low point between the hills. It shows the intermediate."],
 a2:["Activated complex of step 2","This is the highest point of the second hill. The oxygen atom is partly bonded to both the nitrogen atom and the carbon atom.",.78,"That point is the highest point of the second hill. It shows the activated complex of step 2."],
 p:["Products","The reaction is finished. NO and CO₂ are the products. One NO₂ molecule has formed again, so only 1 NO₂ molecule was used up overall.",1,"That point shows the products. They are there after the last step."],
 e1:["Activation energy of step 1","This is the energy that 2 NO₂ molecules need in order to react. It is measured from the reactants to the top of the first hill.",.22,"That arrow goes to the top of the first hill. It shows the activation energy of step 1."],
 e2:["Activation energy of step 2","This is the energy that NO₃ and CO need in order to react. It is measured from the low point between the hills to the top of the second hill.",.78,"That arrow goes to the top of the second hill. It shows the activation energy of step 2."],
 dh:["Heat of reaction (ΔH)","This is the difference between the potential energy of the products and the reactants. The products have less potential energy, so the reaction releases energy. The number of hills does not change ΔH.",1,"That arrow compares the reactants with the products. It shows the heat of reaction."]};
const WAY=[[.02,"r"],[.2,0,"Climbing the first hill","2 NO₂ molecules collide. A bond between N and O stretches, so the potential energy increases."],[.24,"a1"],[.43,0,"Falling from the first hill","The oxygen atom bonds to the other nitrogen atom, so the potential energy decreases. NO₃ and NO form."],[.58,"i"],[.76,0,"Climbing the second hill","NO₃ collides with CO. A bond between N and O stretches, so the potential energy increases again."],[.8,"a2"],[.98,0,"Falling from the second hill","The oxygen atom bonds to the carbon atom, so the potential energy decreases. CO₂ and NO₂ form."],[2,"p"]];
const FIND=[["r","the reactants"],["i","the intermediate"],["a1","the activated complex of step 1"],["p","the products"],["a2","the activated complex of step 2"],["e1","the activation energy of step 1"],["dh","the heat of reaction (ΔH)"],["e2","the activation energy of step 2"]];
const HINT={r:"The reactants are there before any bonds change. Look for the start of the curve.",i:"The intermediate forms after step 1 and is used up in step 2. Look between the hills.",a1:"An activated complex has the most potential energy in its step. Look at the first hill.",p:"The products are there after the last step. Look for the end of the curve.",a2:"An activated complex has the most potential energy in its step. Look at the second hill.",e1:"The activation energy is the climb from the start of a step to the top of its hill. Step 1 starts at the reactants.",e2:"The activation energy is the climb from the start of a step to the top of its hill. Step 2 starts at the low point.",dh:"The heat of reaction compares only the products with the reactants."};
const curve=(()=>{ let d=""; for(let i=0;i<=240;i++){ const p=at(i/240); d+=(i?"L":"M")+f1(p[0])+" "+f1(p[1]); } return d; })();
/* o: sel = the part with a glow, u = where the dot is, bad = the part that was clicked by mistake */
const wideF=(o,w)=>w*(o.fs||18)/18;
const twoHills=o=>{ const dash=(x1,x2,y)=>`<path d="M${x1} ${y}H${x2}" stroke="${GRAY}" stroke-width="1.4" stroke-dasharray="5 4"/>`, ea=(x,a,b)=>T.arrow(x,(a+b)/2,x,a-5,BLUE,2.2,10)+T.arrow(x,(a+b)/2,x,b,BLUE,2.2,10); let s="";
  const hot={e1:[88,Y1,YR-5],e2:[348,Y2,YI-5],dh:[530,YR,YP-5]}, spot=k=>{ const y=o.sel===k, q=y?HI:o.bad===k?RED:0, e=y?HIE:q, op=y?1:.45; if(!q) return ""; if(hot[k]){ const [x,a,b]=hot[k]; return (y?`<path d="M${x} ${a+3}V${b-3}" stroke="${e}" stroke-width="21" stroke-linecap="round"/>`:"")+`<path d="M${x} ${a+3}V${b-3}" stroke="${q}" stroke-opacity="${op}" stroke-width="18" stroke-linecap="round"/>`; } const p=at(PART[k][2]); return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="16" fill="${q}" fill-opacity="${op}" stroke="${e}" stroke-width="2.5"/>`; };
  s+=`<path d="M46 16V312H556" fill="none" stroke="${INK}" stroke-width="2.2"/><text transform="translate(26 164) rotate(-90)" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-size="${o.fs||18}" font-weight="700" fill="${INK}">Potential energy</text>`+t(301,338,"Reaction coordinate",{fs:o.fs||18});
  s+=dash(66,545,YR)+dash(78,183,Y1)+dash(338,437,Y2)+[[56,222,wideF(o,100)],[wideF(o,126)>126?235:252,173,wideF(o,126)],[470-wideF(o,130)/2,281,wideF(o,130)],[152,27,62],[406,73,62]].map(([x,y,w])=>`<rect x="${x}" y="${y}" width="${w}" height="25" fill="#fff"/>`).join("")+Object.keys(PART).map(spot).join("")+`<path d="${curve}" fill="none" stroke="${INK}" stroke-width="3.4"/>`+ea(88,YR,Y1)+ea(348,YI,Y2)+T.arrow(530,YR,530,YP-4,RED,2.6,11);
  s+=t(60,YR+25,"2NO₂ + CO",{fs:o.fs||18,a:"start",math:false})+t(315,YI+28,"NO₃ + NO + CO",{fs:o.fs||18,math:false})+t(o.fs>20?464:470,YP+(o.fs>20?27:22),"NO + NO₂ + CO₂",{fs:o.fs||18,math:false})+t(183,Y1-22,"Step 1",{fs:o.fs||18,w:800})+t(437,Y2-22,"Step 2",{fs:o.fs||18,w:800});
  ["r","a1","i","a2","p"].forEach(k=>{ const p=at(k==="r"?.045:k==="p"?.955:PART[k][2]), q=k==="r"?[66,YR]:k==="p"?[545,YP]:p; s+=`<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="7" fill="#fff" stroke="${INK}" stroke-width="2.6"/>`; });
  if(o.u!=null){ const p=at(o.u); s+=`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="10" fill="${RED}" stroke="#000" stroke-width="1.8"/>`; }
  /* places that can be clicked, over everything else */
  ["e1","e2","dh"].forEach(k=>{ const [x,a,b]=hot[k]; s+=`<rect class="kstep-hit" data-k="${k}" tabindex="0" role="button" aria-label="${o.quiz?"arrow":PART[k][0]}" x="${x-13}" y="${a+(k==="dh"?6:-2)}" width="26" height="${b-a-(k==="dh"?12:16)}" rx="8"/>`; });
  ["r","a1","i","a2","p"].forEach(k=>{ const p=at(PART[k][2]); s+=`<circle class="kstep-hit" data-k="${k}" tabindex="0" role="button" aria-label="${o.quiz?"point on the curve":PART[k][0]}" cx="${f1(p[0])}" cy="${f1(p[1])}" r="17"/>`; });
  return s; };
K.figHills=(o={})=>T.svg(566,350,twoHills(o),"Potential energy diagram with two hills, one for each step. The first hill is higher. The low point between the hills is the intermediate. The diagram is not drawn to scale.");
K.PEMech=function(host){ let mode="x", u=0, P=null, sel=null, wide=null, qi=0, first=true, right=0, bad=null, open=true, tries=0;
  const L=17, uT=v=>v<1?0:v<4?.22*(v-1)/3:v<5.2?.22:v<8?mix(.22,.44,(v-5.2)/2.8):v<10?mix(.44,.56,(v-8)/2):v<12.4?mix(.56,.78,(v-10)/2.4):v<13.6?.78:v<16?mix(.78,1,(v-13.6)/2.4):1, tU=w=>{ let a=0, b=L; for(let i=0;i<30;i++){ const m=(a+b)/2; uT(m)<w-1e-6?a=m:b=m; } return Math.min(L,b+.02); };
  host.innerHTML=`<div class="lab-b"><p class="how" data-r="how"></p><div class="controls" data-r="mode">${seg("Mode",[["x","Explore"],["f","Find the part"]],"x")}</div><p class="kstep-ask" data-r="ask" hidden></p>
   <div class="mv-join"><div class="mv-top"><svg data-r="fig" class="kstep-pe" role="group" aria-label="Potential energy diagram with two hills. A circle shows the particles at the chosen place."></svg></div><div data-r="bar"></div></div><div class="kstep-card" data-r="card" aria-live="polite"></div><div class="controls" data-r="more" hidden><button type="button" class="btn" data-r="again">Start over</button></div></div>`;
  const svg=Q(host,"fig"); let card="";
  const say=(h,c)=>{ if(h!==card){ card=h; const e=Q(host,"card"); e.innerHTML=h; } Q(host,"card").className="kstep-card"+(c?" "+c:""); };
  const info=()=>{ if(sel) return `<b>${PART[sel][0]}</b><span>${PART[sel][1]}</span>`; const w=WAY.find(z=>u<=z[0]); return w[1]?`<b>${PART[w[1]][0]}</b><span>${PART[w[1]][1]}</span>`:`<b>${w[2]}</b><span>${w[3]}</span>`; };
  function dr(){ const W=wide?930:440, H=wide?350:700, dx=wide?0:-6, dy=wide?0:352, k=wide?1:.79, C=wide?[752,176,166]:[220,172,166], s=.8; svg.setAttribute("viewBox",`0 0 ${W} ${wide?H:640}`);
    const p=at(u), px=dx+p[0]*k, py=dy+p[1]*k; let g="";
    if(open) g+=wide?`<path d="M${f1(px)} ${f1(py)}L${C[0]-60} ${C[1]-C[2]+11}M${f1(px)} ${f1(py)}L${C[0]-60} ${C[1]+C[2]-11}" stroke="#8b989e" stroke-width="1.8" stroke-dasharray="6 5"/>`:`<path d="M${f1(px)} ${f1(py)}L${C[0]-128} ${C[1]+106}M${f1(px)} ${f1(py)}L${C[0]+128} ${C[1]+106}" stroke="#8b989e" stroke-width="1.8" stroke-dasharray="6 5"/>`;
    g+=`<g transform="translate(${dx} ${dy}) scale(${k})">${twoHills({sel,fs:wide?18:fz(20,23),bad,u:open?u:null,quiz:mode==="f"})}</g><circle cx="${C[0]}" cy="${C[1]}" r="${C[2]}" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`;
    if(open){ const [q,v]=ph(u); g+=`<g transform="translate(${C[0]} ${C[1]}) scale(${s}) translate(-201 -140)">${q&&v>.42&&v<.58?`<rect x="92" y="54" width="246" height="108" rx="10" fill="#fff5ec" stroke="${ORG}" stroke-width="2.5"/>`:""}${inside(u)}${q&&v>.3&&v<.7?t(201,24,"dashed = partial bond",{fs:fz(20,23)}):""}</g>`; } else g+=t(C[0],C[1]+28,"?",{fs:80,w:800,c:GRAY,math:false});
    svg.innerHTML=g; }
  function strip(){ P=A.BTN.strip(Q(host,"bar"),{name:"Place in the reaction",length:L,stages:[[0,"Reactants"],[4,"Peak 1"],[8,"Intermediate"],[12.4,"Peak 2"],[16,"Products"]],begin:false,show:v=>{ const w=uT(v); if(mode!=="x") return; if(Math.abs(w-u)>1e-4&&sel&&Math.abs(w-PART[sel][2])>.004&&!run) sel=null; u=w; dr(); say(info()); }}); }
  let run=0;
  /* clicking a part: the dot goes there. An activation energy plays its climb */
  function pick(k){ if(mode==="f") return find(k); sel=k; const to=PART[k][2], id=++run; if(P.p) P.p.pause(); const from=k==="e1"?0:k==="e2"?.56:k==="dh"?0:to; say(info());
    if(from===to){ P.seek(tU(to)); run=0; sel=k; u=to; dr(); say(info()); return; }
    play(host,2400,v=>{ if(run!==id) return; u=mix(from,to,v); dr(); },()=>{ if(run!==id) return; P.seek(tU(to)); run=0; sel=k; dr(); say(info()); }); }
  const ask=()=>{ const e=Q(host,"ask"); e.hidden=mode==="x"; Q(host,"more").hidden=mode==="x"||qi<FIND.length; if(mode==="f") e.innerHTML=qi<FIND.length?`${qi+1} of ${FIND.length}: Click <b>${FIND[qi][1]}</b>.`:"You found every part of the diagram."; };
  function find(k){ if(qi>=FIND.length) return; const w=FIND[qi][0]; if(k===w){ bad=null; sel=k; open=true; u=PART[k][2]; if(first) right++; first=true; tries=0; qi++; say(`<b>Correct: ${PART[k][0]}</b><span>${PART[k][1]}</span>`+(qi===FIND.length?`<span>You found ${right} of ${FIND.length} on the first try.</span>`:""),"good"); ask(); dr(); }
    else { first=false; tries++; bad=k; sel=tries>2?w:null; open=false; say(`<span>${PART[k][3]} ${HINT[w]}${tries>2?" The part you need has a glow around it.":""}</span>`,"bad"); dr(); } }
  function start(m){ mode=m; run++; sel=null; bad=null; qi=0; right=0; first=true; tries=0; press(Q(host,"mode"),m); Q(host,"bar").hidden=m==="f"; Q(host,"how").innerHTML=m==="x"?"Click the points and arrows on the diagram, drag the red dot along the curve or press <b>Play</b>. The circle shows the particles at that place.":"Click the part of the diagram that each question asks for. There are 5 points and 3 arrows."; open=m==="x"; u=0;
    if(m==="x"){ run=0; P.seek(0); dr(); say(info()); } else { if(P.p) P.p.pause(); say("<span>The circle shows the particles after you find the part.</span>"); dr(); } ask(); }
  let drag=false; const loc=e=>{ const m=svg.getScreenCTM(), x=(e.clientX-m.e)/m.a, y=(e.clientY-m.f)/m.d; return wide?[x,y]:[(x+6)/.79,(y-352)/.79]; };
  const hitOf=e=>{ const k=e.target.closest&&e.target.closest("[data-k]"); return k&&k.dataset.k; };
  svg.addEventListener("pointerdown",e=>{ if(e.button) return; const k=hitOf(e), [x,y]=loc(e), p=at(u); if(mode==="f"){ if(k) pick(k); return; }
    const near=Math.hypot(x-p[0],y-p[1])<24, on=x>54&&x<556&&y>30&&y<305; if(near||(!k&&on)){ e.preventDefault(); run=0; drag={k,x,moved:false}; svg.setPointerCapture(e.pointerId); if(!k){ sel=null; P.seek(tU(uAt(x))); } } else if(k) pick(k); });
  svg.addEventListener("pointermove",e=>{ if(!drag) return; const [x]=loc(e); if(!drag.moved&&Math.abs(x-drag.x)<4) return; drag.moved=true; sel=null; P.seek(tU(uAt(x))); });
  ["pointerup","pointercancel"].forEach(n=>svg.addEventListener(n,()=>{ if(drag&&!drag.moved&&drag.k) pick(drag.k); drag=false; }));
  svg.addEventListener("keydown",e=>{ const k=hitOf(e); if(k&&(e.key==="Enter"||e.key===" ")){ e.preventDefault(); pick(k); const z=svg.querySelector(`[data-k="${k}"]`); if(z) z.focus({preventScroll:true}); } });
  host.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>start(b.dataset.v)); Q(host,"again").onclick=()=>start("f");
  const fit=()=>{ const w=svg.parentElement.clientWidth>600; if(w!==wide){ wide=w; svg.classList.toggle("tall",!w); dr(); } }; fit(); if(window.ResizeObserver) new ResizeObserver(fit).observe(svg.parentElement);
  strip(); start("x"); host._t={seek:v=>P.seek(v),pick,start,L,state:()=>({mode,qi,right,sel,u}),want:()=>FIND[qi]&&FIND[qi][0]}; };

/* ---------- laundry: the dryer is the slowest step ---------- */
/* hours for one load in the washer and in the dryer */
const WASH={a:["Original machines",.5,1],b:["Faster washer",.25,1],c:["Faster dryer",.5,.5]}, NL=6, MV=.2;
const hm=h=>{ const m=Math.round(h*60), a=Math.floor(m/60), b=m%60; return a?`${a} h${b?` ${b} min`:""}`:`${b} min`; };
const loads=(w,d)=>{ let free=0; return [...Array(NL)].map((_,k)=>{ const a=k*w, b=a+w, c=Math.max(b,free); free=c+d; return {a,b,c,e:free}; }); };
K.loads=loads;
const CLOTH=["#9CC9F0","#F5B8A0","#BFE3B4","#F7DC8A","#D7BDE8","#A9DDE0"];
const bundle=(k,x,y,wet,a=0)=>`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)})"><path d="M-23 11Q-27 -2 -17 -9Q-6 -15 3 -11Q15 -15 21 -6Q27 3 23 11Z" fill="${CLOTH[k]}" stroke="#000" stroke-width="1.6"/><path d="M-15 -4Q-8 1 -11 8M15 -5Q10 0 14 8" fill="none" stroke="#000" stroke-width="1.1" stroke-opacity=".55"/>${t(0,7,String(k+1),{fs:17,w:800,math:false})}${wet?`<path d="M31 -6q6 8 0 11q-6 -3 0 -11z" fill="#4a90d9" stroke="#000" stroke-width="1"/>`:""}</g>`;
const machine=(x,on,hot)=>`<rect x="${x-52}" y="142" width="104" height="120" rx="8" fill="#eef2f4" stroke="${hot?ORG:"#000"}" stroke-width="${hot?4:2}"/><path d="M${x-52} 166H${x+52}" stroke="#000" stroke-width="1.4"/><circle cx="${x-36}" cy="154" r="5" fill="${on?"#2ea84a":"#fff"}" stroke="#000" stroke-width="1.2"/><rect x="${x-2}" y="149" width="44" height="10" rx="3" fill="#cfd8dc" stroke="#000" stroke-width="1"/><circle cx="${x}" cy="215" r="39" fill="#cfd8dc" stroke="#000" stroke-width="2"/><circle cx="${x}" cy="215" r="32" fill="#eaf6fb" stroke="#000" stroke-width="1.6"/>`;
K.Laundry=function(host){ let c="a", P=null, res={}, was="";
  host.innerHTML=`<div class="lab-b"><p class="how">Six loads of laundry go through a washer and then a dryer. Find out which change finishes them sooner.</p><div class="controls" data-r="pick">${seg("Machines",Object.keys(WASH).map(k=>[k,WASH[k][0]]),"a")}</div>
   <div class="mv-join"><div class="mv-top">${box(560,326,"Six loads of laundry move from a pile of dirty clothes to a washer, to a pile of wet clothes that wait, to a dryer and to a pile of finished clothes.",660)}</div><div data-r="bar"></div></div><div class="kcat-cap" data-r="cap" aria-live="polite"></div>
   <div class="tbl-wrap"><table class="nt kstep-lt" data-r="tb"></table></div></div>`;
  const X0=[48,164,280,396,512], FL=262, col=i=>X0[i];
  const table=()=>{ Q(host,"tb").innerHTML=`<tr><th></th><th>Washer, each load</th><th>Dryer, each load</th><th>Time for 6 loads</th></tr>`+Object.keys(WASH).map(k=>`<tr${k===c?' class="now"':""}><td><b>${WASH[k][0]}</b></td><td>${WASH[k][1]*60} min</td><td>${WASH[k][2]*60} min</td><td><b>${res[k]?hm(res[k]):"?"}</b></td></tr>`).join(""); };
  const show=v=>{ const h=v/2, [,w,d]=WASH[c], LD=loads(w,d), end=LD[NL-1].e, done=h>=end-1e-6; let g=""; const go=(a)=>ez((h-a)/Math.min(MV,.8*w)); /* how far a move that began at a has come */
    const inW=LD.findIndex(q=>h>=q.a&&h<q.b), inD=LD.findIndex(q=>h>=q.c&&h<q.e), wait=LD.filter(q=>h>=q.b&&h<q.c).length, fin=LD.filter(q=>h>=q.e-1e-6).length, slow=h>=end+.3&&d>w;
    g+=t(280,34,"Time: "+hm(Math.min(h,end)),{fs:fz(25,30),w:800,math:false})+`<path d="M4 ${FL}H556" stroke="${INK}" stroke-width="2.4"/>`+machine(X0[1],inW>=0,false)+machine(X0[3],inD>=0,slow);
    if(slow) g+=t(X0[3],128,"slowest step",{fs:fz(19,23),w:800,c:ORG});
    ["Dirty","Washer","Waiting","Dryer","Finished"].forEach((l,i)=>{ g+=t(X0[i],288,l,{fs:fz(20,23),w:800})+t(X0[i],313,i===1?w*60+" min":i===3?d*60+" min":String(i===0?NL-LD.filter(q=>h>=q.a).length:i===2?wait:fin),{fs:fz(19,23),w:500,math:false}); });
    const pileY=n=>FL-13-n*27;
    LD.forEach((q,k)=>{ const s0=[X0[0],pileY(NL-1-k)], s1=[X0[1],216], ahead=LD.slice(0,k).reduce((n,z)=>n+(h>=z.b?1-go(z.c):0),0), s2=[X0[2],pileY(ahead)], s3=[X0[3],216], s4=[X0[4],pileY(k)]; const mv=(p,r,u,up)=>{ const top=Math.min(p[1],r[1],110)-6; if(u>=1) return r; const z=u*u*(3-2*u); return [mix(p[0],r[0],z),mix(p[1],r[1],z)-Math.sin(Math.PI*z)*up]; };
      let p=s0, a=0, wet=false; if(h>=q.a){ const u=k===0?1:go(q.a); p=mv(s0,s1,u,24); if(u>=1&&h<q.b) a=Math.sin(h*40)*14; } if(h>=q.b){ if(q.c>q.b){ p=mv(s1,s2,go(q.b),40); wet=go(q.b)>=1; } } if(h>=q.c){ p=q.c>q.b?mv([X0[2],pileY(0)],s3,go(q.c),40):mv(s1,s3,go(q.c),110); a=go(q.c)>=1&&h<q.e?Math.sin(h*34)*14:0; wet=false; } if(h>=q.e){ p=mv(s3,s4,go(q.e),40); a=0; }
      g+=bundle(k,p[0],p[1],wet,a); });
    Q(host,"fig").innerHTML=g; if(done&&!res[c]){ res[c]=end; table(); }
    const cap=done?{a:"The 6 loads are finished after <b>6 h 30 min</b>. The dryer takes the most time, so wet loads had to wait for it.",b:"The 6 loads are finished after <b>6 h 15 min</b>, only 15 minutes sooner. The wet loads just waited longer for the dryer.",c:"The 6 loads are finished after <b>3 h 30 min</b>, which is 3 hours sooner. The dryer was the slowest step, so making it faster made a large difference."}[c]:wait?`The dryer is not empty yet, so ${wait===1?"1 wet load has":wait+" wet loads have"} to wait.`:"Each load goes into the washer first and then into the dryer. (1 second here = 30 minutes)";
    if(cap!==was){ was=cap; Q(host,"cap").innerHTML=cap; } };
  const make=first=>{ was=""; const end=loads(WASH[c][1],WASH[c][2])[NL-1].e, L=end*2+1; P=A.BTN.strip(Q(host,"bar"),{length:L,speeds:{Normal:1,Fast:2},stages:[...Array(Math.floor(end)+1)].map((_,i)=>[i*2,i+" h"]),begin:first,look:Q(host,"fig"),show}); P.L=L; if(!first) P.play(); };
  Q(host,"fig").style.cursor="pointer"; Q(host,"fig").onclick=()=>P.toggle();
  host.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{ c=b.dataset.v; press(Q(host,"pick"),c); table(); make(false); });
  table(); make(true); host._t={seek:v=>P.seek(v),len:()=>P.L,res:()=>res}; };

/* ---------- two hills whose heights can be dragged ---------- */
const LV={low:["Low",3,42,.6],med:["Medium",1,84,.5],high:["High",.5,126,.7]}, NA=30, RUN=10; /* name, particles per second, height, seconds to climb over */
K.RateSim=function(host){ const lv={1:"high",2:"low"}; let s=0, busy=false, log=[], ev=null, done=false;
  const yA=208, yI=188, yB=238, R=8, HL={1:[170,270,yA,yI],2:[360,460,yI,yB]};
  host.innerHTML=`<div class="lab-b"><p class="how">Drag each hill up or down to change the activation energy of that step. Then press <b>Run for 10 seconds</b> to see how much product forms.</p>
   <div class="kstep-two2"><div class="controls"><span class="ctl-label">Step 1: A → I</span><div data-s="1">${seg("Activation energy of step 1",Object.keys(LV).map(k=>[k,LV[k][0]]),"high")}</div></div><div class="controls"><span class="ctl-label">Step 2: I → B</span><div data-s="2">${seg("Activation energy of step 2",Object.keys(LV).map(k=>[k,LV[k][0]]),"low")}</div></div></div>
   <div class="kstep-pic">${box(580,322,"A potential energy diagram with two hills. Particles of the reactant A climb the first hill and become the intermediate I. Particles of I climb the second hill and become the product B.",760)}</div><div class="controls kstep-go"><button type="button" class="btn" data-r="go">Run for 10 seconds</button></div><div class="kcat-cap" data-r="cap" aria-live="polite"></div>
   <div class="tbl-wrap"><table class="nt"><thead><tr><th>Hill of step 1</th><th>Hill of step 2</th><th>A left</th><th>I left</th><th>B formed in 10 s</th></tr></thead><tbody data-r="tb"><tr><td colspan="5">Your results will appear here.</td></tr></tbody></table></div></div>`;
  const svg=Q(host,"fig"), hill=(n,q)=>{ const [,,a,b]=HL[n], top=a-LV[lv[n]][2]; return q<.5?mix(a,top,ez(q/.5)):mix(top,b,ez((q-.5)/.5)); };
  /* when each particle crosses. In the time between, others climb part of the way and fall back */
  function plan(){ const r1=LV[lv[1]][1], r2=LV[lv[2]][1], a=[], b=[]; let free=0; for(let k=1;k<=NA;k++){ const e=k/r1; if(e>RUN+1e-9) break; a.push([Math.max(0,e-LV[lv[1]][3]),e]); const st=Math.max(free,e); free=st+1/r2; if(free<=RUN+1e-9) b.push([Math.max(st,free-LV[lv[2]][3]),free]); }
    const fails=(E,n)=>{ const F=[], D=.46; let x=n===1?.05:.3, i=0; const G=E.concat([[RUN,RUN]]); G.forEach(([p,q])=>{ while(x+D<=p-.02){ F.push([x,x+D,.35+.45*Math.abs(Math.sin(++i*2.7+n))]); x+=D+.04; } x=Math.max(x,q+.02); }); return F; };
    ev={1:a,2:b,f1:fails(a,1),f2:fails(b,2)}; }
  const cnt=(E,x)=>E.filter(q=>q[1]<=x+1e-9).length, off=(E,x)=>E.filter(q=>q[0]<x&&q[1]>x+1e-9);
  const slotA=i=>[36+(i%8)*17.4,yA-R-2-Math.floor(i/8)*17], slotI=i=>[281+(i%5)*17.4,yI-R-2-Math.floor(i/5)*17], slotB=i=>[475+(i%6)*17.4,yB-R-2-Math.floor(i/6)*17];
  const ball=(x,y,l)=>`<circle cx="${f1(x)}" cy="${f1(y)}" r="${R}" fill="${LT[l][0]}" stroke="#000" stroke-width="1.2"/>`+sym(l,x,y,R*1.15);
  function dr(){ const n1=cnt(ev[1],s), n2=cnt(ev[2],s), h1=off(ev[1],s), h2=off(ev[2],s); let nA=NA-n1-h1.length, nI=n1-n2-h2.length, g="";
    const F=(n,c)=>{ if(done||!busy) return null; const q=ev["f"+n].find(z=>z[0]<=s&&z[1]>s); return q&&c>0?q:null; }, fa=F(1,nA), fi=F(2,nI); if(fa) nA--; if(fi) nI--;
    let d=`M24 ${yA}H170`; [1,2].forEach(n=>{ const [x0,x1]=HL[n]; for(let i=1;i<=40;i++) d+=`L${f1(mix(x0,x1,i/40))} ${f1(hill(n,i/40))}`; d+=n===1?`H360`:`H568`; });
    g+=`<path d="M22 24V254H572" fill="none" stroke="${INK}" stroke-width="2"/><text transform="translate(${fz(15,10)} 139) rotate(-90)" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-size="${fz(17,22)}" font-weight="700" fill="${INK}">Potential energy</text><path d="${d}" fill="none" stroke="${INK}" stroke-width="3.2"/>`;
    for(let i=0;i<nA;i++) g+=ball(...slotA(i),"A"); for(let i=0;i<nI;i++) g+=ball(...slotI(i),"I"); for(let i=0;i<n2;i++) g+=ball(...slotB(i),"B");
    const over=(n,q,from,to,la,lb)=>{ const u=(s-q[0])/(q[1]-q[0]), [x0,x1]=HL[n]; let x,y; if(u<.15){ x=mix(from[0],x0,u/.15); y=mix(from[1],HL[n][2]-R-2,u/.15); } else if(u>.88){ x=mix(x1,to[0],(u-.88)/.12); y=mix(HL[n][3]-R-2,to[1],(u-.88)/.12); } else { const w=(u-.15)/.73; x=mix(x0,x1,w); y=hill(n,w)-R-2; } g+=ball(x,y,u<.5?la:lb); };
    h1.forEach((q,j)=>over(1,q,slotA(Math.max(0,nA+j)),slotI(Math.max(0,nI+j)),"A","I")); h2.forEach((q,j)=>over(2,q,slotI(Math.max(0,nI)),slotB(n2+j),"I","B"));
    const back=(n,q,l)=>{ const u=(s-q[0])/(q[1]-q[0]), w=Math.sin(Math.PI*u)*q[2]*.42, [x0,x1]=HL[n]; g+=ball(mix(x0,x1,w)-6,hill(n,w)-R-3,l); }; if(fa) back(1,fa,"A"); if(fi) back(2,fi,"I");
    [["Reactant (A)",97,NA-n1],["Intermediate (I)",315,n1-n2],["Product (B)",508,n2]].forEach(([l,x,n])=>g+=t(x,fz(280,282),l,{fs:fz(18,26),w:700,math:false})+t(x,fz(308,313),String(n),{fs:fz(23,28),w:800,math:false}));
    const slow=done&&lv[1]!==lv[2]?(LV[lv[1]][1]<LV[lv[2]][1]?1:2):0;
    [1,2].forEach(n=>{ const x=n===1?220:410, y=HL[n][2]-LV[lv[n]][2]-30, e=n===1?"end":"start", tx=x+(n===1?-22:22), c=busy?"#9fb2bb":"#1F8FA8"; g+=`<g class="kstep-grab${busy?" off":""}" data-h="${n}"><circle cx="${x}" cy="${y}" r="15" fill="#fff" stroke="${c}" stroke-width="2.6"/><path d="M${x-5} ${y-3}L${x} ${y-9}L${x+5} ${y-3}M${x-5} ${y+3}L${x} ${y+9}L${x+5} ${y+3}" fill="none" stroke="${c}" stroke-width="2.6"/></g>`+t(tx,y+(slow===n?-1:6),LV[lv[n]][0],{fs:fz(18,26),a:e,w:700,math:false})+(slow===n?t(tx,y+fz(19,26),"slower step",{fs:fz(18,26),a:e,w:800,c:ORG,math:false}):""); });
    svg.setAttribute("viewBox",innerWidth<620?"-10 0 590 322":"0 0 580 322"); svg.innerHTML=g; host.querySelectorAll("[data-s] button").forEach(b=>b.disabled=busy); Q(host,"go").disabled=busy; return [NA-n1,n1-n2,n2]; }
  const cap=h=>{ Q(host,"cap").innerHTML=h; }, READY="Press <b>Run for 10 seconds</b>.";
  function set(n,k){ if(busy||lv[n]===k&&!done) return; if(lv[n]===k) return; lv[n]=k; press(host.querySelector(`[data-s="${n}"]`),k); s=0; done=false; plan(); cap(READY); dr(); }
  host.querySelectorAll("[data-s]").forEach(z=>z.querySelectorAll("button").forEach(b=>b.onclick=()=>set(+z.dataset.s,b.dataset.v)));
  let drag=0; const lvl=e=>{ const m=svg.getScreenCTM(), y=(e.clientY-m.f)/m.d+30, h=HL[drag][2]-y; return h<63?"low":h<105?"med":"high"; };
  svg.addEventListener("pointerdown",e=>{ const g=e.target.closest("[data-h]"); if(!g||busy||e.button) return; e.preventDefault(); drag=+g.dataset.h; svg.setPointerCapture(e.pointerId); }); svg.addEventListener("pointermove",e=>{ if(drag) set(drag,lvl(e)); }); ["pointerup","pointercancel"].forEach(k=>svg.addEventListener(k,()=>drag=0));
  Q(host,"go").onclick=()=>{ if(busy) return; busy=true; done=false; s=0; plan(); play(host,RUN*1000,u=>{ s=u*RUN; cap(`Time: <b>${s.toFixed(1)} s</b>`); dr(); },()=>{ busy=false; done=true; s=RUN; const [a,i,b]=dr(), r1=LV[lv[1]][1], r2=LV[lv[2]][1], key=lv[1]+lv[2];
      cap(r1<r2?`<b>Step 1 is the slower step.</b> Step 2 uses up each particle of I soon after it forms, so I does not build up. ${b} particles of B formed.`:r1>r2?`<b>Step 2 is the slower step.</b> I forms faster than step 2 can use it, so I builds up before the second hill. ${b} particles of B formed.`:`Both steps have the same activation energy, so neither one is slower. ${b} particles of B formed.`);
      log=log.filter(q=>q[0]!==key); log.push([key,LV[lv[1]][0],LV[lv[2]][0],a,i,`<b>${b}</b>`]); Q(host,"tb").innerHTML=log.map((q,k)=>`<tr${k===log.length-1?' class="now"':""}>${q.slice(1).map(z=>`<td>${z}</td>`).join("")}</tr>`).join(""); }); };
  plan(); cap(READY); dr(); host._t={set,go:()=>Q(host,"go").click(),state:()=>({busy,log,done,lv}),at:x=>{ busy=true; s=x; dr(); busy=false; },rest(){ s=0; done=false; dr(); }}; };

/* ---------- two models of NO2 + CO ---------- */
const W=560, H=300, SEC=8, M={NO2:{r:21,c:"NO₂"},CO:{r:18,c:"CO"},NO3:{r:22,c:"NO₃"},NO:{r:18,c:"NO"},CO2:{r:23,c:"CO₂"}};
const O="O", N="N", C="C", SH={NO2:[[N,0,-4],[O,-12,5],[O,12,5]],CO:[[C,-7.5,0],[O,7.5,0]],NO:[[N,-7.5,0],[O,7.5,0]],NO3:[[N,0,0],[O,0,-13],[O,-11.5,7],[O,11.5,7]],CO2:[[C,0,0],[O,-14,0],[O,14,0]]};
const EL=A.ELCOL||{}, col=e=>EL[e]||{N:"#3050F8",O:"#E00000",C:"#555"}[e];
const pic=(k,x,y,a=0,op=1,z=1)=>`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)}) scale(${z})" opacity="${(+op).toFixed(2)}">${SH[k].slice().sort((p,q)=>(p[0]==="O"?0:1)-(q[0]==="O"?0:1)).map(([e,p,q])=>`<circle cx="${p}" cy="${q}" r="8" fill="${col(e)}" stroke="#000" stroke-width="1.2"/><g transform="translate(${p} ${q}) rotate(${f1(-a)})">${sym(e,0,0,9)}</g>`).join("")}</g>`;
const E1="NO₂ + CO → NO + CO₂", E2=["NO₂ + NO₂ → NO₃ + NO","NO₃ + CO → NO₂ + CO₂"];
const sub=s=>s.replace(/₂/g,"<sub>2</sub>").replace(/₃/g,"<sub>3</sub>");

/* the collisions of each mechanism, large */
K.How=function(host){ let m="1", P=null, was="";
  host.innerHTML=`<div class="lab-b"><div class="controls" data-r="pick">${seg("Mechanism",[["1","Mechanism 1"],["2","Mechanism 2"]],"1")}</div>
   <div class="mv-join"><div class="mv-top">${box(440,300,"The molecules that collide in the chosen mechanism",560)}</div><div data-r="bar"></div></div><div class="kcat-cap" data-r="cap" aria-live="polite"></div></div>`;
  const show=v=>{ let g="", k, tag, eq; const lab=(x,y,s,c)=>t(x,y,s,{fs:19,w:800,c:c||INK,math:false});
    if(m==="1"){ const u=clamp((v-1.2)/4,0,1); k=v<1.2?0:v<5.2?1:2; tag=["Before the reaction","One step","After the reaction"][k]; eq=E1; g+=`<g transform="translate(-11 0)">${draw(X.rx.NOCO,u)}</g>`+(k===0?lab(85,168,"NO₂")+lab(342,168,"CO"):k===2?lab(87,154,"NO")+lab(353,154,"CO₂"):""); }
    else { const u=v<1.2?0:v<5.2?.44*(v-1.2)/4:v<7.2?.44+.12*(v-5.2)/2:.56+.44*clamp((v-7.2)/4,0,1); k=v<1.2?0:v<5.2?1:v<7.2?2:v<11.2?3:4; tag=["Before the reaction","Step 1 (slow)","Between the steps","Step 2 (fast)","After the reaction"][k]; eq=k<3?E2[0]:E2[1]; g+=`<g transform="translate(20 8)">${inside(u)}</g>`+(k===0?lab(94,68,"NO₂")+lab(342,68,"NO₂"):""); }
    Q(host,"fig").innerHTML=t(220,32,tag,{fs:22,w:800,math:false,c:/slow/.test(tag)?ORG:/fast/.test(tag)?GREEN:INK})+`<g transform="translate(0 ${m==="1"?12:14})">${g}</g>`+t(220,282,eq,{fs:22,w:700,math:false});
    if(was!==m+k){ was=m+k; Q(host,"cap").innerHTML=(m==="1"?["1 NO<sub>2</sub> molecule and 1 CO molecule move toward each other.","The two molecules collide, and an oxygen atom moves from NO<sub>2</sub> to CO.","The reaction is finished after one collision. <b>It needed both NO<sub>2</sub> and CO.</b>"]:["2 NO<sub>2</sub> molecules move toward each other. The CO molecule has nothing to react with yet.","The 2 NO<sub>2</sub> molecules collide and form NO<sub>3</sub> and NO. This is the rate-determining step. <b>It does not need CO.</b>","NO<sub>3</sub> has formed. Now CO has something to react with.","NO<sub>3</sub> collides with CO and gives it an oxygen atom. This step is fast.","CO<sub>2</sub> has formed. <b>The slow step needed 2 NO<sub>2</sub> molecules, and CO was only used in the fast step.</b>"])[k]; } };
  const make=first=>{ was=""; P=A.BTN.strip(Q(host,"bar"),{length:m==="1"?6.4:12.4,stages:m==="1"?[[0,"Before"],[1.2,"Collision"],[5.2,"After"]]:[[0,"Before"],[1.2,"Step 1"],[5.2,"NO₃"],[7.2,"Step 2"],[11.2,"After"]],begin:first,look:Q(host,"fig"),show}); if(!first) P.play(); };
  Q(host,"fig").style.cursor="pointer"; Q(host,"fig").onclick=()=>P.toggle();
  host.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{ m=b.dataset.v; press(Q(host,"pick"),m); make(false); }); make(true); host._t={seek:v=>P.seek(v)}; };

/* CO2 molecules formed in 8 seconds. One step: the rate depends on NO2 and CO. Two steps: the slow step is NO2 + NO2, so the rate depends on NO2 twice and not on CO. */
const COND=[["Starting amounts",6,6],["Twice the NO₂",12,6],["Twice the CO",6,12]], WANT={1:[3,6,6],2:[3,12,3]};
K.WANT=WANT;
/* guided: one card at a time, and every earlier card stays on the page. A card is a question (q) or a run (run: "mechanism-condition"). */
const CARDS=[
 {h:"Mechanism 1: one step",eq:E1,q:"In Mechanism 1, which molecules must collide in order to react?",c:["2 NO₂ molecules","1 NO₂ molecule and 1 CO molecule","2 CO molecules"],a:1,y:"Every reaction needs one of each molecule.",n:["This mechanism has only one step. Look at the left side of its equation.",0,"This mechanism has only one step. Look at the left side of its equation."]},
 {run:"1-0",l:"Run with the starting amounts",d:"There are 6 NO₂ molecules and 6 CO molecules in the box. Watch for the two molecules that glow. The large circle shows what happens when they collide.",y:"3 molecules of CO₂ formed in 8 seconds. This is the starting rate, and we will compare the other runs with it."},
 {q:"Next, the amount of CO is doubled. NO₂ now has twice as many CO molecules to collide with. What should happen to the rate in Mechanism 1?",c:["It should increase.","It should stay the same.","It should decrease."],a:0,y:"More CO means more collisions between NO₂ and CO.",n:[0,"CO is one of the molecules that must collide. What happens to the number of collisions when there is more of it?","More molecules cause more collisions. Do more collisions make a reaction slower?"]},
 {run:"1-2",l:"Run with twice the CO",d:"There are now 12 CO molecules. Watch how quickly the row of CO₂ molecules under the box fills up compared with the row above it.",y:"6 molecules of CO₂ formed instead of 3. The rate doubled, so the prediction was correct."},
 {run:"1-1",l:"Run with twice the NO₂",d:"The CO is back to 6 molecules, and there are now 12 NO₂ molecules. Compare the two rows again.",y:"6 molecules of CO₂ formed again. In Mechanism 1, doubling either reactant doubles the rate."},
 {h:"Mechanism 2: two steps",eq:"Step 1 (slow): "+E2[0]+"<br>Step 2 (fast): "+E2[1],q:"In Mechanism 2, which molecules collide in the rate-determining step?",c:["NO₂ and CO","NO₃ and CO","2 NO₂ molecules"],a:2,y:"Two NO₂ molecules collide and form NO₃. CO is not used until the fast step.",n:["That is the collision in Mechanism 1. The rate-determining step is the step marked slow.","That is the fast step. The rate-determining step is the step marked slow.",0]},
 {run:"2-0",l:"Run with the starting amounts",d:"There are 6 molecules of each reactant again. Watch for 2 NO₂ molecules that glow. Then follow the NO₃ molecule until it finds a CO molecule.",y:"3 molecules of CO₂ formed, which is the same as the starting rate in Mechanism 1."},
 {q:"The amount of CO is doubled again. CO is only used in the fast step, and it has to wait for the rate-determining step to produce NO₃. What should happen to the rate in Mechanism 2?",c:["It should increase.","It should stay about the same.","It should decrease."],a:1,y:"The rate-determining step limits the rate, and CO does not take part in it.",n:["CO is not part of the rate-determining step. Can the reaction go faster than this step?",0,"The rate-determining step still happens as often as before. Does extra CO slow it down?"]},
 {run:"2-2",l:"Run with twice the CO",d:"There are now 12 CO molecules. Watch what most of them are doing while the NO₂ molecules collide.",y:"3 molecules of CO₂ formed, just like before. The extra CO had nothing to react with until NO₃ formed."},
 {q:"Now the amount of NO₂ is doubled. Two NO₂ molecules collide in the rate-determining step. What should happen to the rate in Mechanism 2?",c:["It should increase.","It should stay about the same.","It should decrease."],a:0,y:"More NO₂ makes the rate-determining step happen more often.",n:[0,"That was true for CO, which is not in the rate-determining step. Is NO₂?","More NO₂ molecules collide more often. Does that make this step slower?"]},
 {run:"2-1",l:"Run with twice the NO₂",d:"The CO is back to 6 molecules, and there are now 12 NO₂ molecules. Compare the two rows of CO₂.",y:"12 molecules of CO₂ formed, which is 4 times as many as before. There are twice as many NO₂ molecules, and each one has twice as many others to collide with: 2 × 2 = 4."},
 {h:"The real experiment",ex:1,q:"The results of the real experiment are now in the last row of the table. Doubling the CO did not change the rate. Which mechanism agrees with this result?",c:["Mechanism 1","Mechanism 2","Both mechanisms"],a:1,y:"In Mechanism 1, doubling the CO doubled the rate.",n:["Look at the column for twice the CO. Did the rate stay the same in Mechanism 1?",0,"Look at the column for twice the CO. The two mechanisms had different results."]},
 {q:"In the experiment, doubling the NO₂ made the reaction 4 times as fast. Which mechanism agrees with this result?",c:["Mechanism 1","Mechanism 2","Both mechanisms"],a:1,y:"Mechanism 2 agrees with both results of the experiment, and Mechanism 1 does not agree with either one. This is evidence that the reaction takes place in two steps below 225 °C.",n:["In Mechanism 1, the number of CO₂ molecules went from 3 to 6. Is that 4 times as many?",0,"Look at the column for twice the NO₂. The two mechanisms had different results."]}];
K.CARDS=CARDS;
K.Test=function(host){ let P=[], n=0, cur=null, tm=0, busy=false, res={}, at=-1, zoom=null, seen=0, real=false, fresh="", flash=[];
  host.innerHTML=`<div class="lab-b"><p class="how">Answer the questions and run the reaction to find out what each mechanism predicts. The results stay in the table.</p>
   <div class="kstep-key">${[["NO2","NO<sub>2</sub>"],["CO","CO"],["NO3","NO<sub>3</sub>"],["NO","NO"],["CO2","CO<sub>2</sub>"]].map(([k,l])=>`<span><svg viewBox="-24 -24 48 48" width="38" height="38" aria-hidden="true">${pic(k,0,0)}</svg><b>${l}</b></span>`).join("")}</div>
   <div class="kstep-all"><div class="kstep-stick" data-r="tbx"><table class="nt kstep-tb" data-r="tb"></table></div><div class="kstep-r" data-r="cards"></div></div></div>`;
  const times=(m,i)=>{ const v=res[m+"-"+i]; if(v==null) return "?"; const q=v/WANT[m][0]; return i===0?`<b>${v}</b>`:`<b>${v}</b> <span>(${q===1?"no change":q+" times"})</span>`; };
  const table=()=>{ Q(host,"tb").innerHTML=`<tr><th>CO<sub>2</sub> formed in 8 s</th>${[0,2,1].map(i=>`<th>${sub(COND[i][0])}</th>`).join("")}</tr>`+[1,2].map(m=>`<tr><td><b>Mechanism ${m}</b></td>${[0,2,1].map(i=>`<td${fresh===m+"-"+i?' class="now"':""}>${times(m,i)}</td>`).join("")}</tr>`).join("")+`<tr${real?' class="now"':""}><td><b>Real experiment</b></td>${(real?["starting rate","no change","4 times"]:["?","?","?"]).map(z=>`<td>${z}</td>`).join("")}</tr>`; };
  /* a wide screen keeps the table in view at the top. On a phone it moves down the page with the newest result */
  const wide=matchMedia("(min-width:700px) and (min-height:640px)"), place=()=>{ const b=Q(host,"tbx"), all=host.querySelector(".kstep-all"); if(wide.matches){ if(b.parentNode!==all) all.prepend(b); } else { const L=[...host.querySelectorAll(".kstep-c[data-done]")].pop(), ex=real&&host.querySelector(".kstep-ex"); if(ex) ex.after(b); else if(L) L.after(b); } };
  wide.addEventListener("change",place);
  const btns=()=>host.querySelectorAll("[data-run]").forEach(b=>{ b.disabled=busy; b.textContent=busy&&cur.k===b.dataset.run?"Running":res[b.dataset.run]!=null?"Run again":"Run"; });
  function next(){ if(at>=CARDS.length-1) return; at++; const c=CARDS[at], bx=Q(host,"cards"), num=CARDS.slice(0,at+1).filter(z=>z.q).length;
    if(c.h){ const h=bx.appendChild(A.h("h4",{class:"kstep-h"+(c.ex?" kstep-ex":"")})); h.innerHTML=c.h; if(c.eq) bx.appendChild(A.h("div",{class:"kstep-mech"})).innerHTML=sub(c.eq); if(c.ex){ real=true; fresh=""; table(); place(); } }
    const el=bx.appendChild(A.h("div",{class:"kstep-c"})); el.dataset.i=at;
    if(c.q){ el.innerHTML=`<p class="g-ask kstep-q">${num}. ${sub(c.q)}</p><div class="kcat-ch">${c.c.map((t,k)=>`<button type="button" data-k="${k}">${sub(t)}</button>`).join("")}</div><div class="kcat-fb" aria-live="polite"></div>`;
      const fb=el.querySelector(".kcat-fb"); el.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{ const k=+b.dataset.k, ok=k===c.a; el.querySelectorAll("[data-k]").forEach(z=>z.classList.remove("no")); b.classList.add(ok?"ok":"no"); fb.className="kcat-fb "+(ok?"good":"bad"); fb.innerHTML=sub(ok?"Correct. "+c.y:c.n[k]); if(ok){ el.querySelectorAll("[data-k]").forEach(z=>z.disabled=true); next(); show(at); } }); }
    else { const i=+c.run[2]; el.innerHTML=`<p class="kstep-t"><b>${sub(c.l)}</b><br>${sub(c.d)}</p><div class="kstep-run">${box(W,H+(i?104:58),"A box of NO2 and CO molecules that move and collide. The CO2 molecules that form line up under the box.",640)}<div class="kcat-cap" data-r="cap"></div><button type="button" class="btn" data-run="${c.run}">Run</button></div><div class="kcat-fb" aria-live="polite"></div>`; el.querySelector("[data-run]").onclick=()=>run(c.run,el,c); setup(c.run,el); dr(); }
    btns(); }
  const setup=(k,el)=>{ const [m,i]=k.split("-").map(Number); cur={k,m,i,want:WANT[m][i],el}; n=0; tm=0; began=0; owed=0; zoom=null; seen=0; flash=[]; fill(COND[i][1],COND[i][2]); };
  const show=i=>{ const e=host.querySelector(`.kstep-c[data-i="${i}"]`); if(!e) return; const r=e.getBoundingClientRect(), top=wide.matches?Q(host,"tbx").getBoundingClientRect().height+80:0; if(r.height&&(r.bottom>innerHeight||r.top<top)) window.scrollBy({top:r.height>innerHeight-top?r.top-top-10:r.bottom-innerHeight+16,behavior:"smooth"}); };
  /* molecules start in open places, so none of them touch */
  function fill(a,b){ P=[]; const cs=[]; for(let r=0;r<5;r++) for(let c=0;c<9;c++) cs.push([36+c*61,32+r*59]); for(let i=cs.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [cs[i],cs[j]]=[cs[j],cs[i]]; }
    for(let i=0;i<a+b;i++){ const q=Math.random()*6.283; P.push({k:i<a?"NO2":"CO",x:cs[i][0],y:cs[i][1],vx:Math.cos(q)*70,vy:Math.sin(q)*70,a:Math.random()*360,w:(Math.random()-.5)*90,op:1}); } }
  const R=p=>M[p.k].r, aim=(p,q,v)=>{ const dx=q.x-p.x, dy=q.y-p.y, L=Math.hypot(dx,dy)||1; p.vx=dx/L*v; p.vy=dy/L*v; };
  const near=(as,bs)=>{ let b=null, d=1e9; as.forEach(p=>bs.forEach(q=>{ if(p===q) return; const e=Math.hypot(p.x-q.x,p.y-q.y); if(e<d){ d=e; b=[p,q]; } })); return b; };
  let owed=0, began=0; const free=p=>!p.out&&!p.in&&p.t==null, slot=j=>[194+j*30,H+(cur.i?78:32)];
  function react(p,q){ const m=cur.m, s=[p.k,q.k].sort().join(), hit=(st)=>{ flash.push({x:(p.x+q.x)/2,y:(p.y+q.y)/2,t:cur.i?.25:.5}); if(cur.i===0){ zoom={st,t:0,d:seen<m?2.8:1.8,x:(p.x+q.x)/2,y:(p.y+q.y)/2}; seen++; } };
    if(s==="CO,NO3"){ const c=p.k==="CO"?p:q, o=c===p?q:p; hit(2); c.k="CO2"; o.k="NO2"; c.t=.5; c.n=n; n++; }
    else if(owed>began&&m===2&&s==="NO2,NO2"){ hit(1); p.k="NO3"; q.k="NO"; q.t=.7; began++; }
    else if(owed>began&&m===1&&s==="CO,NO2"){ const c=p.k==="CO"?p:q, o=c===p?q:p; hit(0); c.k="CO2"; o.k="NO"; c.t=o.t=.5; c.n=n; began++; n++; } }
  function step(dt){ const want=cur.want; owed=Math.min(want,Math.floor(tm/((SEC-.9)/want)+.55)); const go=owed>began, ok=k=>P.filter(p=>p.k===k&&free(p)); P.forEach(p=>p.hot=0); const mark=(a,b)=>{ a.hot=b.hot=1; };
    if(go||cur.i===0&&began<want){ const pr=cur.m===2?near(ok("NO2"),ok("NO2")):near(ok("NO2"),ok("CO")); if(pr&&go){ aim(pr[0],pr[1],105); aim(pr[1],pr[0],105); mark(...pr); } }
    P.filter(p=>p.k==="NO3").forEach(p=>{ const c=near([p],ok("CO")); if(c){ aim(p,c[1],125); aim(c[1],p,100); mark(...c); } });
    const any=P.some(p=>p.hot);
    P.forEach(p=>{ const to=p.hot||p.t!=null||p.out||p.k==="NO3"||!any?1:.4; p.op+=(to-p.op)*Math.min(1,dt*7);
      /* a product leaves: CO2 goes to its row, and NO goes out at the right. A new reactant molecule comes in at the left, so the amounts stay the same */
      if(p.out){ const o=p.out; o.t+=dt; const u=ez(o.t/o.d); p.x=mix(o.x0,o.x1,u); p.y=mix(o.y0,o.y1,u); p.a=mix(o.a,o.a1,u); if(o.t>=o.d){ if(p.k==="CO2") p.shelf=Math.max(p.shelf||0,p.n+1), cur.shelf=Math.max(cur.shelf||0,p.n+1); p.k=p.k==="NO"?"NO2":"CO"; p.out=null; p.t=null; p.in=1; p.x=-26; let best=60, bd=-1; for(let y=34;y<H-30;y+=22){ const d=Math.min(...P.filter(q=>q!==p&&!q.out).map(q=>Math.hypot(q.x-40,q.y-y))); if(d>bd){ bd=d; best=y; } } p.y=best; p.vx=80; p.vy=0; p.op=1; } return; }
      if(p.t!=null){ p.t-=dt; if(p.t<0){ const c=p.k==="CO2", [sx,sy]=c?slot(p.n):[W+30,p.y]; p.out={x0:p.x,y0:p.y,x1:sx,y1:sy,t:0,d:.75,a:((p.a%360)+540)%360-180,a1:0}; } }
      const v=Math.hypot(p.vx,p.vy)||1; if(!p.hot){ if(v>72){ p.vx*=.985; p.vy*=.985; } if(v<58){ p.vx*=62/v; p.vy*=62/v; } } p.x+=p.vx*dt; p.y+=p.vy*dt; p.a+=p.w*dt; if(p.in&&p.x>R(p)+4) p.in=0; });
    flash=flash.filter(f=>(f.t-=dt)>0);
    for(let z=0;z<3;z++){ for(let i=0;i<P.length;i++) for(let j=i+1;j<P.length;j++){ const p=P[i], q=P[j]; if(p.out||q.out) continue; const dx=q.x-p.x, dy=q.y-p.y, D=R(p)+R(q)+2, L=Math.hypot(dx,dy)||.01; if(L>=D) continue; const ux=dx/L, uy=dy/L, o=(D-L)/2; p.x-=ux*o; p.y-=uy*o; q.x+=ux*o; q.y+=uy*o; const a=p.vx*ux+p.vy*uy, b=q.vx*ux+q.vy*uy; if(a>b){ p.vx+=(b-a)*ux; p.vy+=(b-a)*uy; q.vx+=(a-b)*ux; q.vy+=(a-b)*uy; } if(!z&&!zoom&&free(p)&&free(q)) react(p,q); }
      P.forEach(p=>{ if(p.out) return; const r=R(p)+3; if(p.x<r&&!p.in){ p.x=r; p.vx=Math.abs(p.vx); } if(p.x>W-r){ p.x=W-r; p.vx=-Math.abs(p.vx); } if(p.y<r){ p.y=r; p.vy=Math.abs(p.vy); } if(p.y>H-r){ p.y=H-r; p.vy=-Math.abs(p.vy); } }); } }
  /* the collision, large, while the rest of the box waits */
  function big(){ const z=zoom, cx=z.x<W/2?W-154:154, cy=150, r=146, u=clamp((z.t/z.d-.12)/.76,0,1); const e=X.fast?1:ez(z.t/.25), q=[["One step",INK,E1],["Step 1 (slow)",ORG,E2[0]],["Step 2 (fast)",GREEN,E2[1]]][z.st], g=z.st===0?`scale(.7) translate(-231 -134)`:`scale(.78) translate(-201 -110)`;
    const s=cx>z.x?-1:1; return `<path d="M${f1(z.x)} ${f1(z.y)}L${cx+s*70} ${cy-128}M${f1(z.x)} ${f1(z.y)}L${cx+s*70} ${cy+128}" stroke="#5f6b72" stroke-width="2" stroke-dasharray="6 5"/><g transform="translate(${cx} ${cy}) scale(${f1(Math.max(.1,e))})"><circle r="${r}" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${t(0,-86,q[0],{fs:fz(21,24),w:800,c:q[1],math:false})}<g transform="${g}">${draw([X.rx.NOCO,MX.rx.M1,MX.rx.M2][z.st],u)}</g>${t(0,fz(92,86),q[2],{fs:fz(18,20),w:700,math:false})}</g>`; }
  function dr(){ const id="kb"+cur.k; let g=`<defs><clipPath id="${id}"><rect x="2" y="2" width="${W-4}" height="${H-4}" rx="11"/></clipPath></defs><rect x="1.5" y="1.5" width="${W-3}" height="${H-3}" rx="12" fill="#f7fbfc" stroke="#5f6b72" stroke-width="2"/>`;
    const on=P.filter(p=>!p.out||p.k==="NO"); g+=`<g clip-path="url(#${id})">`+flash.map(f=>`<circle cx="${f1(f.x)}" cy="${f1(f.y)}" r="36" fill="#FFF3C4" stroke="${GOLD}" stroke-width="3"/>`).join("")+on.map(p=>(p.hot?glow(p.x,p.y,R(p)-2):"")+pic(p.k,p.x,p.y,p.a,p.op)).join("")+(zoom?big():"")+"</g>";
    const row=(l,y,c,f)=>{ g+=t(8,y+7,l,{fs:fz(19,23),a:"start",w:700,math:false}); for(let j=0;j<c;j++) g+=pic("CO2",194+j*30,y,0,f,.56); };
    if(cur.i){ row(fz(0,1)?"Start":"Starting amounts",H+32,WANT[cur.m][0],1); row(COND[cur.i][0],H+78,cur.shelf||0,1); } else row("CO₂ formed",H+32,cur.shelf||0,1);
    g+=P.filter(p=>p.out&&p.k==="CO2").map(p=>pic("CO2",p.x,p.y,p.a,1,mix(1,.56,ez(p.out.t/p.out.d)))).join("");
    Q(cur.el,"fig").innerHTML=g; Q(cur.el,"cap").innerHTML=`<span>Time: ${Math.min(SEC,tm).toFixed(1)} s</span> <span>CO<sub>2</sub> formed: <b>${n}</b></span>`; }
  function run(k,el,c){ if(busy) return; busy=true; setup(k,el); btns(); dr();
    let last=0; const seenEl=A.onScreen(el), end=()=>{ busy=false; res[k]=n; fresh=k; el.dataset.done=1; table(); place(); const fb=el.querySelector(".kcat-fb"); fb.className="kcat-fb good"; fb.innerHTML=sub(c.y); P.forEach(p=>{ p.op=1; p.hot=0; }); dr(); if(+el.dataset.i===at){ next(); if(!CARDS[at].run) show(at); else dr0(); } btns(); };
    const dr0=()=>show(at);
    const fr=now=>{ if(!host.isConnected) return; if(!last) last=now; let d=Math.min(.05,(now-last)/1000)*(X.fast?20:1); last=now; if(!seenEl()&&!X.fast) return requestAnimationFrame(fr);
      while(d>0){ const q=Math.min(.017,d); d-=q; if(zoom){ zoom.t+=q; if(zoom.t>=zoom.d) zoom=null; continue; } tm+=q; step(q); if(tm>=SEC&&n>=cur.want&&!P.some(p=>p.out||p.k==="CO2")&&!zoom||tm>SEC+6) return end(); } dr(); requestAnimationFrame(fr); }; requestAnimationFrame(fr); }
  table(); next(); host._t={state:()=>({busy,res,n,tm,P,at,zoom})}; };

/* data sources */
const SRC={"k-mechanism":["Lifetime of carbonic acid in water: Garg and Maren, Biochimica et Biophysica Acta, 1972.","Mechanisms of NO<sub>2</sub> + CO and H<sub>2</sub> + ICl: General Chemistry for Gee-Gees, University of Ottawa, section 7.7; UC Davis Chem 2C, LibreTexts, section 5.9.","Collisions of three particles, and NO<sub>2</sub> + CO at high temperatures: OpenStax, Chemistry 2e, section 12.6.","Mechanism of H<sub>2</sub>O<sub>2</sub> with iodide ions: UC Davis Chem 2C, LibreTexts, section 5.9."],
 "k-mechpe":["Mechanism of NO<sub>2</sub> + CO: General Chemistry for Gee-Gees, University of Ottawa, section 7.7; UC Davis Chem 2C, LibreTexts, section 5.9."],
 "k-ratestep":["Mechanism of NO<sub>2</sub> + CO: General Chemistry for Gee-Gees, University of Ottawa, section 7.7; UC Davis Chem 2C, LibreTexts, section 5.9.","Rate-limiting step of cholesterol synthesis and statins: StatPearls, National Library of Medicine."],
 "k-evidence":["Mechanism and rate data of NO<sub>2</sub> + CO: General Chemistry for Gee-Gees, University of Ottawa, section 7.7; UC Davis Chem 2C, LibreTexts, section 5.9."]};
K.sources=slug=>{ const wrap=document.querySelector(".wrap"); if(!SRC[slug]||!wrap||wrap.querySelector(".sources")) return; const box=A.h("section",{class:"sources"}); box.innerHTML=`<h3>Data Sources</h3><ol>${SRC[slug].map(x=>`<li>${x}</li>`).join("")}</ol>`; const lc=wrap.querySelector(".part.lc"); lc?wrap.insertBefore(box,lc):wrap.appendChild(box); };
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`.kstep-eq{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:center;font-size:21px;font-weight:600;margin:4px 0 8px}.kstep-eq span{padding:4px 12px;border-radius:9px;border:2px solid transparent}.kstep-eq span.on{border-color:#0b4c5b;background:#e6f5f8}.kstep-eq i{font-style:normal}
.kstep-key{display:flex;flex-wrap:wrap;gap:6px 18px;justify-content:center;margin:8px 0;font-weight:700}.kstep-key span{display:flex;align-items:center;gap:5px}.kstep-tb{max-width:760px;margin:8px auto 14px}@media(min-width:561px){.kstep-tb td span{white-space:nowrap}}.kstep-r{max-width:760px;margin:0 auto}.kstep-mech{width:fit-content;max-width:100%;box-sizing:border-box;margin:0 auto 14px;border:1.5px solid #cdb6e3;border-radius:12px;background:#fff;padding:10px 20px;line-height:1.6;font-size:24px;font-weight:600}.kstep-h{margin:26px 0 10px;font-size:20px;text-align:center}.kstep-h:first-child{margin-top:8px}.kstep-c{border:1.5px solid #cfdde1;border-radius:12px;background:#fff;padding:14px 16px;margin:0 0 14px}.kstep-c .kstep-q.g-ask{margin-top:0;text-align:left!important;max-width:none!important;text-wrap:wrap}.kstep-c .kcat-ch{flex-direction:column;align-items:flex-start}.kstep-c .kcat-ch button{text-align:left}.kstep-t{margin:0 0 10px;line-height:1.5}.kstep-run{text-align:center}.kstep-hr{display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 10px;font-size:21px;font-weight:600;color:#1b2328}.kstep-hr b{font-size:17px;color:#7030A0}.kstep-hr span+b{margin-top:14px}.kstep-run .kcat-cap{font-size:20px}.kstep-run .kcat-cap span{white-space:nowrap;margin:0 8px}.kstep-run .btn{margin:6px 0 8px}@media(max-width:560px){.kstep-mech{font-size:16px;padding:8px 10px}.kstep-run .kcat-cap{font-size:18px}.kstep-run .kcat-cap span{margin:0 4px}.kstep-tb th,.kstep-tb td{padding:7px 3px!important;font-size:14px}}
.lt{display:inline-flex;min-width:0;align-items:center;justify-content:center;width:1.5em;height:1.5em;box-sizing:border-box;border-radius:50%;border:1.5px solid #000;font-style:normal;font-weight:800;line-height:1;text-indent:0;color:#fff;-webkit-text-stroke:.2em #1b2328;paint-order:stroke fill}.lt.a{background:#2E75D6}.lt.b{background:#E00000}.lt.c{background:#7030A0}.lt.d{background:#F2B705}.lt.e{background:#40BAD2}.eq-main:has(.lt){line-height:2.1}
.kstep-hit{fill:transparent;cursor:pointer;stroke:transparent;stroke-width:3}.kstep-hit:hover{stroke:#40BAD2}.kstep-hit:focus{outline:none}.kstep-hit:focus-visible{stroke:#1b2328}.kstep-pe{display:block;width:100%;height:auto;max-width:930px;margin:0 auto;touch-action:pan-y}.kstep-pe.tall{max-width:480px}@media(max-width:620px){.lab-in .mv-join .mv-top:has([data-r=fig]){padding:8px 2px}}.kstep-card+.controls[hidden]{display:none}.kstep-ask{font-size:20px;text-align:center;margin:8px 0 10px}.kstep-card{border:1.5px solid #cfdde1;border-radius:12px;background:#f7fbfc;padding:12px 16px;margin:12px auto 4px;font-size:17px;line-height:1.5;min-height:104px;box-sizing:border-box;max-width:860px}.kstep-card b{display:block;font-size:19px}.kstep-card span{display:block}.kstep-card.good{background:var(--good-bg);border-color:#00843c}.kstep-card.bad{background:var(--bad-bg);border-color:var(--bad)}
.kstep-grab{cursor:ns-resize;touch-action:none}.kstep-grab.off{cursor:default}.kstep-pic{border:1.5px solid #cfdde1;border-radius:12px;background:#fff;padding:8px}.kstep-go{justify-content:center;margin-top:12px}.kstep-two2{display:flex;flex-wrap:wrap;gap:4px 28px;justify-content:center}.nt tr.now>td,.nt td.now{background:#e6f5f8}.kstep-lt{max-width:680px;margin:8px auto}
.kstep-stick{margin:0 auto 10px}@media(min-width:700px) and (min-height:640px){.kstep-stick{position:sticky;top:calc(var(--bar,0px));z-index:20;width:fit-content;max-width:100%;box-sizing:border-box;padding:8px 12px;background:#fff;border:1.5px solid #cfdde1;border-top:0;border-radius:0 0 12px 12px;box-shadow:0 4px 12px rgba(14,95,114,.14)}.kstep-stick .kstep-tb{margin:0 auto}.kstep-stick .kstep-tb :is(th,td){padding:6px 12px!important}}.lab:has(.kstep-stick){overflow:clip}`}));
})();
