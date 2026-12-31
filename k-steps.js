/* Figures and activities for the reaction mechanism pages (k-mechanism, k-evidence). Namespace AS.KSTEP. Loads after site.js (uses AS.CATX).
   figFlow: a reaction written as a series of steps. Follow: H+ + HCO3- -> H2CO3 -> H2O + CO2, with and without the intermediate in view.
   Test: counts CO2 molecules for a one-step and a two-step model of NO2 + CO at different concentrations. */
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
K.Test=function(host){ let P=[], n=0, cur=null, tm=0, busy=false, res={}, raf=0;
  host.innerHTML=`<div class="lab-b"><p class="how"><b>Investigate:</b> The columns <b>One step</b> and <b>Two steps</b> are two different ideas about how NO<sub>2</sub> and CO react. Press <b>Run</b> in each box of the table and count how many CO<sub>2</sub> molecules form. Each run lasts 8 seconds. Then compare each column with the experiment.</p>
   <div class="kcat-cap" data-r="cap" aria-live="polite"></div>${scene(W,H,"A box of NO2 and CO molecules that move and collide",640)}
   <div class="kstep-key">${[["NO2","NO<sub>2</sub>"],["CO","CO"],["NO3","NO<sub>3</sub>"],["NO","NO"],["CO2","CO<sub>2</sub>"]].map(([k,l])=>`<span><svg viewBox="-24 -24 48 48" width="40" height="40" aria-hidden="true">${pic(k,0,0)}</svg><b>${l}</b></span>`).join("")}</div>
   <div class="kstep-mech"><div><b>One step</b><br>NO<sub>2</sub> + CO → NO + CO<sub>2</sub></div><div><b>Two steps</b><br>Slow: NO<sub>2</sub> + NO<sub>2</sub> → NO<sub>3</sub> + NO<br>Fast: NO<sub>3</sub> + CO → NO<sub>2</sub> + CO<sub>2</sub></div></div>
   <div class="tbl-wrap"><table class="nt kstep-tb" data-r="tb"></table></div><div class="kcat-q" data-r="q" hidden></div></div>`;
  const HD=`<tr><th></th><th>One step</th><th>Two steps</th><th>Experi&shy;ment</th></tr>`, EXP=["starting rate","4 times the rate","no change"];
  const sub=s=>s.replace(/₂/g,"<sub>2</sub>");
  function tb(){ Q(host,"tb").innerHTML=HD+COND.map((c,i)=>`<tr><th>${sub(c[0])}</th>${[1,2].map(m=>{ const k=m+"-"+i, on=cur&&cur.k===k; return `<td>${res[k]!=null?`<b>${res[k]} CO<sub>2</sub></b><br>`:""}<button type="button" class="btn sm${res[k]!=null?" ghost":""}" data-k="${k}"${busy?" disabled":""}>${on&&busy?"Running":"Run"}</button></td>`; }).join("")}<td>${EXP[i]}</td></tr>`).join("");
    host.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>run(b.dataset.k)); }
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
  function dr(){ Q(host,"fig").innerHTML=P.map(p=>(p.fl>0?`<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="${R(p)+1}" fill="none" stroke="${p.fc}" stroke-width="3"/>`:"")+pic(p.k,p.x,p.y,p.a,p.op)).join("");
    Q(host,"cap").innerHTML=cur?`<b>${cur.m===1?"One step":"Two steps"}, ${sub(COND[cur.i][0].replace(/^[ST](?=[a-z])/,z=>z.toLowerCase()))}.</b> Time: ${Math.min(SEC,tm).toFixed(1)} s. CO<sub>2</sub> formed: <b>${n}</b>${cur.m===2?`<br><span style="color:${ORG}">Orange ring</span>: slow step. <span style="color:${GREEN}">Green ring</span>: fast step.`:`<br><span style="color:${GREEN}">Green ring</span>: the one step of the reaction.`}`:"Press Run in any box of the table to begin."; }
  function run(k){ if(busy) return; const [m,i]=k.split("-").map(Number); cur={k,m,i,want:WANT[m][i]}; busy=true; n=0; tm=0; began=0; owed=0; fill(COND[i][1],COND[i][2]); tb(); dr();
    if(host.getBoundingClientRect().height&&Q(host,"fig").getBoundingClientRect().top<0) Q(host,"cap").scrollIntoView({behavior:"smooth",block:"center"});
    let last=0; const end=()=>{ busy=false; res[k]=n; tb(); dr(); if(Object.keys(res).length===6&&Q(host,"q").hidden) ask(Q(host,"q"),QS); };
    const fr=now=>{ if(!host.isConnected) return; if(!last) last=now; let d=Math.min(.05,(now-last)/1000)*(X.fast?20:1); last=now; while(d>0){ const q=Math.min(.017,d); tm+=q; step(q); d-=q; if(tm>=SEC&&n>=cur.want||tm>SEC+6) return end(); } dr(); requestAnimationFrame(fr); }; requestAnimationFrame(fr); }
  fill(6,6); tb(); dr(); host._t={run,state:()=>({busy,res,n,tm,P})}; };
const QS=[{q:"Which column has the same pattern as the experiment?",c:["One step","Two steps"],a:1,y:"With twice as much NO<sub>2</sub>, the reaction was 4 times as fast. With twice as much CO, the rate did not change. Both match the experiment.",n:"Look at the row with twice as much CO. Did the rate change in this column? Did it change in the experiment?"},
 {q:"In the two-step reaction, why did extra CO have no effect on the rate?",c:["CO does not take part in the reaction.","CO reacts only in the fast step, so it has to wait for the slow step.","The extra CO molecules moved more slowly."],a:1,y:"The slow step produces NO<sub>3</sub> at the same rate as before, and the CO has nothing to react with until NO<sub>3</sub> forms.",n:"Watch a two-step run again. Which molecules meet in the slow step (orange), and which meet in the fast step (green)?"}];

/* data sources */
const SRC={"k-mechanism":["Lifetime of carbonic acid in water: Garg and Maren, Biochimica et Biophysica Acta, 1972.","Mechanisms of NO<sub>2</sub> + CO and H<sub>2</sub> + ICl: General Chemistry for Gee-Gees, University of Ottawa, section 7.7; UC Davis Chem 2C, LibreTexts, section 5.9."],
 "k-mechpe":["Mechanism of NO<sub>2</sub> + CO: General Chemistry for Gee-Gees, University of Ottawa, section 7.7; UC Davis Chem 2C, LibreTexts, section 5.9."],
 "k-ratestep":["Mechanism of NO<sub>2</sub> + CO: General Chemistry for Gee-Gees, University of Ottawa, section 7.7; UC Davis Chem 2C, LibreTexts, section 5.9.","Rate-limiting step of cholesterol synthesis and statins: StatPearls, National Library of Medicine."],
 "k-evidence":["Mechanism and rate data of NO<sub>2</sub> + CO: General Chemistry for Gee-Gees, University of Ottawa, section 7.7; UC Davis Chem 2C, LibreTexts, section 5.9."],
 "k-mechcat":["Activation energies for hydrogen peroxide: Royal Society of Chemistry, Education in Chemistry; Purdue University, Chemical Education Demonstrations."]};
K.sources=slug=>{ const wrap=document.querySelector(".wrap"); if(!SRC[slug]||!wrap||wrap.querySelector(".sources")) return; const box=A.h("section",{class:"sources"}); box.innerHTML=`<h3>Data Sources</h3><ol>${SRC[slug].map(x=>`<li>${x}</li>`).join("")}</ol>`; const lc=wrap.querySelector(".part.lc"); lc?wrap.insertBefore(box,lc):wrap.appendChild(box); };
document.head.appendChild(Object.assign(document.createElement("style"),{textContent:`.kstep-eq{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:center;font-size:21px;font-weight:600;margin:4px 0 8px}.kstep-eq span{padding:4px 12px;border-radius:9px;border:2px solid transparent}.kstep-eq span.on{border-color:#1F8FA8;background:#e6f5f8}.kstep-eq i{font-style:normal}
.kstep-key{display:flex;flex-wrap:wrap;gap:6px 18px;justify-content:center;margin:8px 0;font-weight:700}.kstep-key span{display:flex;align-items:center;gap:5px}.kstep-tb{max-width:820px;margin:8px auto}.kstep-mech{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:10px 0}.kstep-mech>div{border:1.5px solid #cfdde1;border-radius:10px;background:#fff;padding:8px 14px;line-height:1.55}@media(max-width:560px){.kstep-tb th,.kstep-tb td{padding:7px 3px!important;font-size:14px}.kstep-tb .btn{padding-left:8px!important;padding-right:8px!important}}.kstep-tb td .btn{margin:4px 0}`}));
})();
