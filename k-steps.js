/* Figures and activities for the reaction mechanism pages (k-mechanism, k-evidence). Namespace AS.KSTEP. Loads after site.js (uses AS.CATX).
   figFlow: a reaction written as a series of steps. Follow: H+ + HCO3- -> H2CO3 -> H2O + CO2, with and without the intermediate in view.
   Test: guided questions and runs that count CO2 molecules for a one-step and a two-step model of NO2 + CO at different concentrations. */
(function(){ const A=window.AS, T=A&&A.U7, X=A&&A.CATX; if(!T||!X) return;
const K=A.KSTEP={}, t=T.t, {atom,bond,draw}=X.engine, {Q,scene,play,ask,ez,f1,INK,GRAY,RED,BLUE,GREEN,ORG}=X.kit;
const AC="#2E75D6", BC="#E00000", CC="#00843c";

/* ---------- the whole reaction, what we observe, and each step, lined up in columns ---------- */
K.figFlow=()=>{ const W=760, x=[262,312,362,498,616,666,716]; let s="";
  const L=(i,l,y,c)=>t(x[i],y+11,l,{fs:32,w:800,c}), P=(i,y)=>t(x[i],y+9,"+",{fs:26}), ar=(a,b,y)=>T.arrow(a,y,b,y,INK,3,11);
  const row=(k,y,l,bg)=>{ s+=`<rect x="6" y="${y-33}" width="748" height="66" rx="12" fill="${bg}" stroke="#cfdde1" stroke-width="1.5"/>`+t(24,y+6,l,{fs:16,w:800,a:"start"}); };
  row(0,40,"The whole reaction","#fff"); s+=L(0,"A",40,AC)+P(1,40)+L(2,"B",40,BC)+ar(388,464,40)+`<circle cx="498" cy="40" r="25" fill="#eefaf1" stroke="${CC}" stroke-width="2.5" stroke-dasharray="6 4"/>`+L(3,"C",40,CC)+ar(532,590,40)+L(4,"D",40)+P(5,40)+L(6,"E",40);
  row(1,116,"What we observe","#eef6fc"); s+=L(0,"A",116,AC)+P(1,116)+L(2,"B",116,BC)+ar(388,590,116)+L(4,"D",116)+P(5,116)+L(6,"E",116);
  row(2,192,"Elementary step 1","#fff"); s+=L(0,"A",192,AC)+P(1,192)+L(2,"B",192,BC)+ar(388,464,192)+L(3,"C",192,CC);
  row(3,268,"Elementary step 2","#fff"); s+=L(3,"C",268,CC)+ar(532,590,268)+L(4,"D",268)+P(5,268)+L(6,"E",268);
  return T.svg(W,308,s,"The whole reaction is A plus B yields C, and C yields D plus E. What we observe is only A plus B yields D plus E. Elementary step 1 is A plus B yields C. Elementary step 2 is C yields D plus E."); };
K.figHero=()=>T.svg(420,170,t(210,64,"A + B → C → D + E",{fs:34,w:800})+t(210,112,"Step 1: A + B → C",{fs:18})+t(210,142,"Step 2: C → D + E",{fs:18}),"A plus B yields C, and C yields D plus E.");

/* ---------- carbonic acid ---------- */
const S1={at:{H1:["H",[92,130],[176,126],[170,116]],Ol:["O",[300,132],[232,132],[208,132]],C:["C",[340,106],[270,106],[248,106]],Od:["O",[340,60],[270,60],[248,60]],Or:["O",[380,132],[310,132],[288,132]],Hr:["H",[416,114],[346,116],[326,116]]},
  bs:[["Ol","C",1],["C","Od",2],["C","Or",1],["Or","Hr",1]],be:[["H1","Ol",1],["Ol","C",1],["C","Od",2],["C","Or",1],["Or","Hr",1]]};
const S2={at:{H1:["H",[170,116],[164,122],[82,136]],Ol:["O",[208,132],[202,130],[116,112]],C:["C",[248,106],[256,100],[362,110]],Od:["O",[248,60],[240,57],[318,110]],Or:["O",[288,132],[292,130],[406,110]],Hr:["H",[326,116],[246,152],[150,136]]},
  bs:[["H1","Ol",1],["Ol","C",1],["C","Od",2],["C","Or",1],["Or","Hr",1]],be:[["H1","Ol",1],["Ol","Hr",1],["C","Od",2],["C","Or",2]]};
const chg=(x,y,s)=>`<circle cx="${f1(x)}" cy="${f1(y)}" r="8" fill="#fff" stroke="#000" stroke-width="1.3"/><path d="M${f1(x-4)} ${f1(y)}h8${s==="+"?`M${f1(x)} ${f1(y-4)}v8`:""}" stroke="#000" stroke-width="1.8"/>`;
K.S={S1,S2};
K.Follow=function(host){ let u=0, busy=false, all=true;
  host.innerHTML=`<div class="lab-b"><p class="how">Press <b>Play</b> to watch an H<sup>+</sup> ion react with a hydrogen carbonate ion. Then choose <b>What we observe</b> and play it again.</p>
   <div class="controls"><div class="seg" role="group" aria-label="View"><button type="button" data-v="1" aria-pressed="true">The whole reaction</button><button type="button" data-v="0" aria-pressed="false">What we observe</button></div><button type="button" class="btn" data-r="go">Play</button></div>
   ${scene(500,236,"An H+ ion and a hydrogen carbonate ion form carbonic acid, which breaks apart into water and carbon dioxide",620)}<div class="kcat-cap" data-r="cap" aria-live="polite"></div><div class="kstep-eq" data-r="eq"></div></div>`;
  /* 0 to .4 step 1, to .56 carbonic acid, to .96 step 2 */
  const st=()=>u<.04?0:u<.4?1:u<.56?2:u<.94?3:4;
  function dr(){ const k=st(); let g="";
    if(!all&&k>0&&k<4) g=`<rect x="70" y="48" width="360" height="130" rx="14" fill="#e9eef1" stroke="#9fb2bb" stroke-width="2"/>`+t(250,108,"The steps happen too quickly",{fs:18,w:700})+t(250,134,"for us to see them.",{fs:18,w:700});
    else if(u<.48){ const v=Math.min(1,u/.4), P=X.engine.pos(S1,v); g=draw(S1,v); if(v<.5) g+=chg(P.H1[0]+13,P.H1[1]-14,"+")+chg(P.Ol[0]-15,P.Ol[1]-17,"-"); }
    else g=draw(S2,Math.max(0,Math.min(1,(u-.56)/.4)));
    const n=(x,a,b,c)=>t(x,204,a,{fs:19,w:800,math:false})+(c?t(x,226,b,{fs:14,c,w:700}):"");
    if(k===0) g+=n(92,"H⁺","A",AC)+n(340,"HCO₃⁻","B",BC); else if(k===2&&all) g+=n(248,"H₂CO₃","C, the intermediate",CC); else if(k===4) g+=n(116,"H₂O","D",INK)+n(362,"CO₂","E",INK);
    Q(host,"fig").innerHTML=g;
    Q(host,"cap").innerHTML=all?["<b>Before the reaction:</b> an H<sup>+</sup> ion and a hydrogen carbonate ion.","<b>Elementary step 1:</b> the two ions collide and a bond forms between them.","<b>Intermediate:</b> carbonic acid has formed. It lasts for only a fraction of a second.","<b>Elementary step 2:</b> carbonic acid breaks apart.","<b>After the reaction:</b> a water molecule and a carbon dioxide molecule."][k]:["<b>Before the reaction:</b> an H<sup>+</sup> ion and a hydrogen carbonate ion.","","","","<b>After the reaction:</b> a water molecule and a carbon dioxide molecule. Carbonic acid was never seen."][k];
    const on=(b,h)=>`<span class="${b?"on":""}">${h}</span>`; Q(host,"eq").innerHTML=all?on(k<2,"H<sup>+</sup> + HCO<sub>3</sub><sup>−</sup>")+"<i>→</i>"+on(k===2||k===3,"H<sub>2</sub>CO<sub>3</sub>")+"<i>→</i>"+on(k===4,"H<sub>2</sub>O + CO<sub>2</sub>"):on(k===0,"H<sup>+</sup> + HCO<sub>3</sub><sup>−</sup>")+"<i>→</i>"+on(k===4,"H<sub>2</sub>O + CO<sub>2</sub>");
    host.querySelectorAll("button").forEach(b=>b.disabled=busy); Q(host,"go").textContent=u>=1?"Play again":"Play"; }
  Q(host,"go").onclick=()=>{ if(busy) return; busy=true; u=0; play(host,all?9000:3600,v=>{ u=Math.min(.999,v); dr(); },()=>{ busy=false; u=1; dr(); }); };
  host.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{ if(busy) return; all=b.dataset.v==="1"; u=0; host.querySelectorAll("[data-v]").forEach(z=>z.setAttribute("aria-pressed",String(z===b))); dr(); });
  dr(); host._t={set:v=>{ u=v; dr(); },state:()=>({u,busy,all})}; };

/* ---------- two models of NO2 + CO ---------- */
const W=560, H=300, SEC=8, M={NO2:{r:21,c:"NO₂"},CO:{r:18,c:"CO"},NO3:{r:22,c:"NO₃"},NO:{r:18,c:"NO"},CO2:{r:23,c:"CO₂"}};
const O="O", N="N", C="C", SH={NO2:[[N,0,-4],[O,-12,5],[O,12,5]],CO:[[C,-7.5,0],[O,7.5,0]],NO:[[N,-7.5,0],[O,7.5,0]],NO3:[[N,0,0],[O,0,-13],[O,-11.5,7],[O,11.5,7]],CO2:[[C,0,0],[O,-14,0],[O,14,0]]};
const EL=A.ELCOL||{}, col=e=>EL[e]||{N:"#3050F8",O:"#E00000",C:"#555"}[e];
const pic=(k,x,y,a=0,op=1)=>`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)})" opacity="${f1(op)}">${SH[k].slice().sort((p,q)=>(p[0]==="O"?0:1)-(q[0]==="O"?0:1)).map(([e,p,q])=>`<circle cx="${p}" cy="${q}" r="8" fill="${col(e)}" stroke="#000" stroke-width="1.2"/>`).join("")}</g>`;
/* CO2 molecules formed in 8 seconds. One step: the rate depends on NO2 and CO. Two steps: the slow step is NO2 + NO2, so the rate depends on NO2 twice and not on CO. */
const COND=[["Starting amounts",6,6],["Twice as much NO₂",12,6],["Twice as much CO",6,12]], WANT={1:[3,6,6],2:[3,12,3]};
K.WANT=WANT;
/* guided: one card at a time, and every earlier card stays on the page. A card is a question (q) or a run (run: "mechanism-condition"). */
const E1="NO₂ + CO → NO + CO₂", E2=["NO₂ + NO₂ → NO₃ + NO","NO₃ + CO → NO₂ + CO₂"];
const CARDS=[
 {h:"Mechanism 1: one step",eq:E1,q:"In Mechanism 1, which molecules must collide in order to react?",c:["2 NO₂ molecules","1 NO₂ molecule and 1 CO molecule","2 CO molecules"],a:1,y:"Every reaction needs one of each molecule.",n:["This mechanism has only one step. Look at the left side of its equation.",0,"This mechanism has only one step. Look at the left side of its equation."]},
 {run:"1-0",l:"Run with the starting amounts",d:"Count how many CO₂ molecules form in 8 seconds. This is the starting rate.",y:"3 molecules of CO₂ formed in 8 seconds. We will compare the other runs with this one."},
 {q:"Next, the amount of CO is doubled. NO₂ now has twice as many CO molecules to collide with. What should happen to the rate in Mechanism 1?",c:["It should increase.","It should stay the same.","It should decrease."],a:0,y:"More CO means more collisions between NO₂ and CO.",n:[0,"CO is one of the molecules that must collide. What happens to the number of collisions when there is more of it?","More molecules cause more collisions. Do more collisions make a reaction slower?"]},
 {run:"1-2",l:"Run with twice as much CO",d:"Test the prediction.",y:"6 molecules of CO₂ formed instead of 3. The rate doubled, so the prediction was correct."},
 {run:"1-1",l:"Run with twice as much NO₂",d:"Now test the other reactant.",y:"6 molecules of CO₂ formed again. In Mechanism 1, doubling either reactant doubles the rate."},
 {h:"Mechanism 2: two steps",eq:"Slow step: "+E2[0]+"<br>Fast step: "+E2[1],q:"In Mechanism 2, which molecules collide in the rate-determining step?",c:["NO₂ and CO","NO₃ and CO","2 NO₂ molecules"],a:2,y:"Two NO₂ molecules collide and form NO₃. CO is not used until the fast step.",n:["That is the collision in Mechanism 1. The rate-determining step is the step marked slow.","That is the fast step. The rate-determining step is the step marked slow.",0]},
 {run:"2-0",l:"Run with the starting amounts",d:"An orange ring shows the rate-determining step, and a green ring shows the fast step.",y:"3 molecules of CO₂ formed, which is the same as the starting rate in Mechanism 1."},
 {q:"The amount of CO is doubled again. CO is only used in the fast step, and it has to wait for the rate-determining step to produce NO₃. What should happen to the rate in Mechanism 2?",c:["It should increase.","It should stay about the same.","It should decrease."],a:1,y:"The rate-determining step limits the rate, and CO does not take part in it.",n:["CO is not part of the rate-determining step. Can the reaction go faster than this step?",0,"The rate-determining step still happens as often as before. Does extra CO slow it down?"]},
 {run:"2-2",l:"Run with twice as much CO",d:"Test the prediction.",y:"3 molecules of CO₂ formed, just like before. The extra CO had nothing to react with until NO₃ formed."},
 {q:"Now the amount of NO₂ is doubled. Two NO₂ molecules collide in the rate-determining step. What should happen to the rate in Mechanism 2?",c:["It should increase.","It should stay about the same.","It should decrease."],a:0,y:"More NO₂ makes the rate-determining step happen more often.",n:[0,"That was true for CO, which is not in the rate-determining step. Is NO₂?","More NO₂ molecules collide more often. Does that make this step slower?"]},
 {run:"2-1",l:"Run with twice as much NO₂",d:"Test the prediction.",y:"12 molecules of CO₂ formed, which is 4 times as many as before. There are twice as many NO₂ molecules, and each one has twice as many others to collide with: 2 × 2 = 4."},
 {h:"The real experiment",ex:1,q:"The results of the real experiment are now in the table. Doubling the CO did not change the rate. Which mechanism agrees with this result?",c:["Mechanism 1","Mechanism 2","Both mechanisms"],a:1,y:"In Mechanism 1, doubling the CO doubled the rate.",n:["Look at the row for twice as much CO in the table. Did the rate stay the same in Mechanism 1?",0,"Look at the row for twice as much CO. The two mechanisms had different results."]},
 {q:"In the experiment, doubling the NO₂ made the reaction 4 times as fast. Which mechanism agrees with this result?",c:["Mechanism 1","Mechanism 2","Both mechanisms"],a:1,y:"Mechanism 2 agrees with both results of the experiment, and Mechanism 1 does not agree with either one. This is evidence that the reaction takes place in two steps below 225 °C.",n:["In Mechanism 1, the number of CO₂ molecules went from 3 to 6. Is that 4 times as many?",0,"Look at the row for twice as much NO₂. The two mechanisms had different results."]}];
K.CARDS=CARDS;
K.Test=function(host){ let P=[], n=0, cur=null, tm=0, busy=false, res={}, at=-1;
  const sub=s=>s.replace(/₂/g,"<sub>2</sub>").replace(/₃/g,"<sub>3</sub>");
  host.innerHTML=`<div class="lab-b"><p class="how">Chemists proposed two mechanisms for the reaction between NO<sub>2</sub> and CO. Answer the questions and run the reaction to find out what each mechanism predicts.</p>
   <div class="kstep-key">${[["NO2","NO<sub>2</sub>"],["CO","CO"],["NO3","NO<sub>3</sub>"],["NO","NO"],["CO2","CO<sub>2</sub>"]].map(([k,l])=>`<span><svg viewBox="-24 -24 48 48" width="38" height="38" aria-hidden="true">${pic(k,0,0)}</svg><b>${l}</b></span>`).join("")}</div>
   <div class="kstep-r" data-r="cards"></div></div>`;
  const EXP=["starting rate","4 times the rate","no change"];
  const table=x=>`<div class="tbl-wrap"><table class="nt kstep-tb"><tr><th rowspan="2">Condition</th><th colspan="2">CO<sub>2</sub> formed in 8 s</th>${x?`<th rowspan="2">Real experi&shy;ment</th>`:""}</tr><tr><th>Mecha&shy;nism 1</th><th>Mecha&shy;nism 2</th></tr>${[0,2,1].map(i=>`<tr><td><b>${sub(COND[i][0])}</b></td>${[1,2].map(m=>`<td>${res[m+"-"+i]}</td>`).join("")}${x?`<td>${EXP[i]}</td>`:""}</tr>`).join("")}</table></div>`;
  const btns=()=>host.querySelectorAll("[data-run]").forEach(b=>{ b.disabled=busy; b.textContent=busy&&cur.k===b.dataset.run?"Running":res[b.dataset.run]!=null?"Run again":"Run"; });
  function next(){ if(at>=CARDS.length-1) return; at++; const c=CARDS[at], box=Q(host,"cards"), num=CARDS.slice(0,at+1).filter(z=>z.q).length; 
    if(c.h){ box.appendChild(A.h("h4",{class:"kstep-h"})).innerHTML=c.h; if(c.eq) box.appendChild(A.h("div",{class:"kstep-mech"})).innerHTML=sub(c.eq); if(c.ex) box.appendChild(A.h("div",{})).innerHTML=table(1); }
    const el=box.appendChild(A.h("div",{class:"kstep-c"})); el.dataset.i=at;
    if(c.q){ el.innerHTML=`<p class="g-ask kstep-q">${num}. ${sub(c.q)}</p><div class="kcat-ch">${c.c.map((t,k)=>`<button type="button" data-k="${k}">${sub(t)}</button>`).join("")}</div><div class="kcat-fb" aria-live="polite"></div>`;
      const fb=el.querySelector(".kcat-fb"); el.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{ const k=+b.dataset.k, ok=k===c.a; el.querySelectorAll("[data-k]").forEach(z=>z.classList.remove("no")); b.classList.add(ok?"ok":"no"); fb.className="kcat-fb "+(ok?"good":"bad"); fb.innerHTML=sub(ok?"Correct. "+c.y:c.n[k]); if(ok){ el.querySelectorAll("[data-k]").forEach(z=>z.disabled=true); next(); show(at); } }); }
    else { el.innerHTML=`<p class="kstep-t"><b>${sub(c.l)}</b><br>${sub(c.d)}</p><div class="kstep-run">${scene(W,H,"A box of NO2 and CO molecules that move and collide",600)}<div class="kcat-cap" data-r="cap"></div><button type="button" class="btn" data-run="${c.run}">Run</button></div><div class="kcat-fb" aria-live="polite"></div>`; el.querySelector("[data-run]").onclick=()=>run(c.run,el,c); setup(c.run,el); dr(); }
    btns(); }
  const setup=(k,el)=>{ const [m,i]=k.split("-").map(Number); cur={k,m,i,want:WANT[m][i],el}; n=0; tm=0; began=0; owed=0; fill(COND[i][1],COND[i][2]); };
  const show=i=>{ const e=host.querySelector(`.kstep-c[data-i="${i}"]`); if(!e) return; const r=e.getBoundingClientRect(); if(r.height&&(r.bottom>innerHeight||r.top<0)) e.scrollIntoView({behavior:"smooth",block:"center"}); };
  /* molecules start in open places, so none of them touch */
  function fill(a,b){ P=[]; const cs=[]; for(let r=0;r<5;r++) for(let c=0;c<9;c++) cs.push([36+c*61,32+r*59]); for(let i=cs.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [cs[i],cs[j]]=[cs[j],cs[i]]; }
    for(let i=0;i<a+b;i++){ const q=Math.random()*6.283; P.push({k:i<a?"NO2":"CO",x:cs[i][0],y:cs[i][1],vx:Math.cos(q)*85,vy:Math.sin(q)*85,a:Math.random()*360,w:(Math.random()-.5)*90,op:1}); } }
  const R=p=>M[p.k].r, aim=(p,q,v)=>{ const dx=q.x-p.x, dy=q.y-p.y, L=Math.hypot(dx,dy)||1; p.vx=dx/L*v; p.vy=dy/L*v; };
  const near=(as,bs)=>{ let b=null, d=1e9; as.forEach(p=>bs.forEach(q=>{ if(p===q) return; const e=Math.hypot(p.x-q.x,p.y-q.y); if(e<d){ d=e; b=[p,q]; } })); return b; };
  let owed=0, made=0, began=0;
  function react(p,q){ const m=cur.m, s=[p.k,q.k].sort().join();
    if(s==="CO,NO3"){ const c=p.k==="CO"?p:q, o=c===p?q:p; c.k="CO2"; o.k="NO2"; [c,o].forEach(z=>{ z.fl=.7; z.fc=GREEN; }); c.t=1; n++; }
    else if(owed>began&&m===2&&s==="NO2,NO2"){ p.k="NO3"; q.k="NO"; [p,q].forEach(z=>{ z.fl=.7; z.fc=ORG; }); q.t=1; began++; }
    else if(owed>began&&m===1&&s==="CO,NO2"){ const c=p.k==="CO"?p:q, o=c===p?q:p; c.k="CO2"; o.k="NO"; [c,o].forEach(z=>{ z.fl=.7; z.fc=GREEN; z.t=1; }); began++; n++; } }
  function step(dt){ const want=cur.want; owed=Math.min(want,Math.floor(tm/((SEC-.9)/want)+.55)); const go=owed>began, ok=k=>P.filter(p=>p.k===k&&p.op>.95);
    if(go){ const pr=cur.m===2?near(ok("NO2"),ok("NO2")):near(ok("NO2"),ok("CO")); if(pr){ aim(pr[0],pr[1],120); aim(pr[1],pr[0],120); } }
    P.filter(p=>p.k==="NO3").forEach(p=>{ const c=near([p],ok("CO")); if(c){ aim(p,c[1],150); aim(c[1],p,110); } });
    P.forEach(p=>{ const v=Math.hypot(p.vx,p.vy)||1; if(v>86){ p.vx*=.99; p.vy*=.99; } if(v<70){ p.vx*=75/v; p.vy*=75/v; } p.x+=p.vx*dt; p.y+=p.vy*dt; p.a+=p.w*dt; p.fl=Math.max(0,(p.fl||0)-dt);
      /* a product fades and a new reactant molecule takes its place, so the concentrations stay the same */
      if(p.t!=null){ p.t-=dt; if(p.t<0){ p.op-=dt*3; if(p.op<=0){ p.op=0; p.k=p.k==="NO"?"NO2":"CO"; p.t=null; p.up=1; } } } else if(p.up){ p.op+=dt*3; if(p.op>=1){ p.op=1; p.up=0; } } });
    for(let z=0;z<3;z++){ for(let i=0;i<P.length;i++) for(let j=i+1;j<P.length;j++){ const p=P[i], q=P[j], dx=q.x-p.x, dy=q.y-p.y, D=R(p)+R(q)+2, L=Math.hypot(dx,dy)||.01; if(L>=D) continue; const ux=dx/L, uy=dy/L, o=(D-L)/2; p.x-=ux*o; p.y-=uy*o; q.x+=ux*o; q.y+=uy*o; const a=p.vx*ux+p.vy*uy, b=q.vx*ux+q.vy*uy; if(a>b){ p.vx+=(b-a)*ux; p.vy+=(b-a)*uy; q.vx+=(a-b)*ux; q.vy+=(a-b)*uy; } if(!z&&p.op>.95&&q.op>.95) react(p,q); }
      P.forEach(p=>{ const r=R(p)+3; if(p.x<r){ p.x=r; p.vx=Math.abs(p.vx); } if(p.x>W-r){ p.x=W-r; p.vx=-Math.abs(p.vx); } if(p.y<r){ p.y=r; p.vy=Math.abs(p.vy); } if(p.y>H-r){ p.y=H-r; p.vy=-Math.abs(p.vy); } }); } }
  function dr(){ Q(cur.el,"fig").innerHTML=P.map(p=>(p.fl>0?`<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="${R(p)+1}" fill="none" stroke="${p.fc}" stroke-width="3"/>`:"")+pic(p.k,p.x,p.y,p.a,p.op)).join("");
    Q(cur.el,"cap").innerHTML=`<span>Time: ${Math.min(SEC,tm).toFixed(1)} s</span> <span>CO<sub>2</sub> formed: <b>${n}</b></span>`; }
  function run(k,el,c){ if(busy) return; busy=true; setup(k,el); btns(); dr();
    let last=0; const end=()=>{ busy=false; res[k]=n; const fb=el.querySelector(".kcat-fb"); fb.className="kcat-fb good"; fb.innerHTML=sub(c.y); dr(); if(+el.dataset.i===at){ next(); show(at); } btns(); };
    const fr=now=>{ if(!host.isConnected) return; if(!last) last=now; let d=Math.min(.05,(now-last)/1000)*(X.fast?20:1); last=now; while(d>0){ const q=Math.min(.017,d); tm+=q; step(q); d-=q; if(tm>=SEC&&n>=cur.want||tm>SEC+6) return end(); } dr(); requestAnimationFrame(fr); }; requestAnimationFrame(fr); }
  next(); host._t={state:()=>({busy,res,n,tm,P,at})}; };

/* data sources */
const SRC={"k-mechanism":["Lifetime of carbonic acid in water: Garg and Maren, Biochimica et Biophysica Acta, 1972.","Mechanisms of NO<sub>2</sub> + CO and H<sub>2</sub> + ICl: General Chemistry for Gee-Gees, University of Ottawa, section 7.7; UC Davis Chem 2C, LibreTexts, section 5.9.","Collisions of three particles, and NO<sub>2</sub> + CO at high temperatures: OpenStax, Chemistry 2e, section 12.6."],
 "k-mechpe":["Mechanism of NO<sub>2</sub> + CO: General Chemistry for Gee-Gees, University of Ottawa, section 7.7; UC Davis Chem 2C, LibreTexts, section 5.9."],
 "k-ratestep":["Mechanism of NO<sub>2</sub> + CO: General Chemistry for Gee-Gees, University of Ottawa, section 7.7; UC Davis Chem 2C, LibreTexts, section 5.9.","Rate-limiting step of cholesterol synthesis and statins: StatPearls, National Library of Medicine."],
 "k-evidence":["Mechanism and rate data of NO<sub>2</sub> + CO: General Chemistry for Gee-Gees, University of Ottawa, section 7.7; UC Davis Chem 2C, LibreTexts, section 5.9."],
 "k-mechcat":["Activation energies for hydrogen peroxide: Royal Society of Chemistry, Education in Chemistry; Purdue University, Chemical Education Demonstrations."]};
K.sources=slug=>{ const wrap=document.querySelector(".wrap"); if(!SRC[slug]||!wrap||wrap.querySelector(".sources")) return; const box=A.h("section",{class:"sources"}); box.innerHTML=`<h3>Data Sources</h3><ol>${SRC[slug].map(x=>`<li>${x}</li>`).join("")}</ol>`; const lc=wrap.querySelector(".part.lc"); lc?wrap.insertBefore(box,lc):wrap.appendChild(box); };
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`.kstep-eq{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:center;font-size:21px;font-weight:600;margin:4px 0 8px}.kstep-eq span{padding:4px 12px;border-radius:9px;border:2px solid transparent}.kstep-eq span.on{border-color:#1F8FA8;background:#e6f5f8}.kstep-eq i{font-style:normal}
.kstep-key{display:flex;flex-wrap:wrap;gap:6px 18px;justify-content:center;margin:8px 0;font-weight:700}.kstep-key span{display:flex;align-items:center;gap:5px}.kstep-tb{max-width:640px;margin:8px auto 14px}.kstep-r{max-width:760px;margin:0 auto}.kstep-mech{width:fit-content;max-width:100%;box-sizing:border-box;margin:0 auto 14px;border:1.5px solid #cdb6e3;border-radius:12px;background:#fff;padding:10px 20px;line-height:1.6;font-size:24px;font-weight:600}.kstep-h{margin:26px 0 10px;font-size:20px;text-align:center}.kstep-h:first-child{margin-top:8px}.kstep-c{border:1.5px solid #cfdde1;border-radius:12px;background:#fff;padding:14px 16px;margin:0 0 14px}.kstep-c .kstep-q.g-ask{margin-top:0;text-align:left!important;max-width:none!important;text-wrap:wrap}.kstep-c .kcat-ch{flex-direction:column;align-items:flex-start}.kstep-c .kcat-ch button{text-align:left}.kstep-t{margin:0 0 10px;line-height:1.5}.kstep-run{text-align:center}.kstep-hr{display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 10px;font-size:21px;font-weight:600;color:#1b2328}.kstep-hr b{font-size:17px;color:#7030A0}.kstep-hr span+b{margin-top:14px}.kstep-run .kcat-cap{font-size:20px}.kstep-run .kcat-cap span{white-space:nowrap;margin:0 8px}.kstep-run .btn{margin:6px 0 8px}@media(max-width:560px){.kstep-mech{font-size:16px;padding:8px 10px}.kstep-run .kcat-cap{font-size:18px}.kstep-run .kcat-cap span{margin:0 4px}.kstep-tb th,.kstep-tb td{padding:7px 3px!important;font-size:14px}}`}));
})();
