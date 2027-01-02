/* collision-lab.js: the collision activity on k-collision. Load after site.js and activity-levels.js.
   AS.COLLAB(host)   which collisions between CO and NO2 make products: CO + NO2 -> CO2 + NO
   An oxygen atom moves from NO2 to the carbon atom of CO, so C has to hit O. The activation energy is 31.6 kcal/mol = 132 kJ/mol
   (Dickerson, Gray and Haight, Chemical Principles, on the Virtual Chemistry site of the University of Oxford). */
(function(){ "use strict"; const A=window.AS, V=A&&A.LV; if(!V||!A.PARTICLE||A.COLLAB) return;
const {el}=V, P=A.PARTICLE, INK="#1b2328", FT="InterSupSub,Inter,Arial", EA=132, MAX=240, CO="CO", NO2="NO<sub>2</sub>", CO2="CO<sub>2</sub>";
const EQ=`CO(g) + NO<sub>2</sub>(g) → CO<sub>2</sub>(g) + NO(g)`, NAME={C:"carbon",O:"oxygen",N:"nitrogen"};
const tx=(x,y,s,z=16,w=600,a="middle",c=INK)=>`<text x="${x}" y="${y}" font-family="${FT}" font-size="${z}" font-weight="${w}" text-anchor="${a}" fill="${c}">${A.numL(s,z)}</text>`;
const rad=d=>d*Math.PI/180, mod=d=>((d%360)+360)%360, gap=(a,b)=>Math.abs(mod(a-b+180)-180);
/* the ways that each molecule can face. CO: the direction of C. NO2: the direction of its first O atom (the bond angle is 134 degrees) */
const PCO=[0,90,180,270], PNO=[180,46,293], face={co:p=>p===0?"C":p===180?"O":"side",no:p=>p===293?"N":"O"};
const right=s=>face.co(s.co)==="C"&&face.no(s.no)==="O";
const words=s=>{ const a=face.co(s.co), b=face.no(s.no); return a==="side"?`Side of CO hit ${b}`:`${a} hit ${b}`; };

/* ---------- the molecules ----------
   o = {R, co, no: how they face at the start, E: a given energy, turn: "co", "both" or "", pull: true, min: the pull must reach the activation energy, onHit(run)} */
let N=0;
function bench(box,o){ const ph=V.phone(), W=ph?380:760, H=ph?342:376, Y=ph?118:132, r=ph?20:28, HX=ph?146:300, LX=ph?50:80, TX0=ph?282:540, KR=ph?62:82, BX=ph?20:120, BW=ph?340:520, BY=H-58, id="cl"+(++N);
  let S, raf=0, last=0, runs=[];
  box.innerHTML=`<p class="lv-card rl-do" data-r="do" role="status"></p><div class="lv-pic"><svg viewBox="0 0 ${W} ${H}" width="${W}" role="group" aria-label="A carbon monoxide molecule and a nitrogen dioxide molecule"></svg></div>${V.noteBox}<div class="lv-row" data-r="a"></div><div class="lv-wrap" data-r="tb"></div>`;
  const $=q=>box.querySelector(`[data-r="${q}"]`), svg=box.querySelector("svg"), say=V.note(box,o.R);
  const X=E=>BX+E/MAX*BW, pullX=E=>HX-(E/MAX)*(HX-LX), at=(x,y,s)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${s}</g>`;
  const bond=(a,b,d)=>`<path d="M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}" stroke="${INK}" stroke-width="${d?3:7}" ${d?'stroke-dasharray="4 5"':""}/>`, ball=a=>at(a.x,a.y,P.atom(0,0,r,a.e));
  /* where the five atoms are */
  const place=()=>{ const c=rad(S.coA), n1=rad(S.noA), n2=rad(S.noA+134), l=r*.72, L=r*1.42, x=S.x, m=S.nx; return {C:{e:"C",x:x+Math.cos(c)*l,y:Y+Math.sin(c)*l},O:{e:"O",x:x-Math.cos(c)*l,y:Y-Math.sin(c)*l},N:{e:"N",x:m,y:Y},Oa:{e:"O",x:m+Math.cos(n1)*L,y:Y+Math.sin(n1)*L},Ob:{e:"O",x:m+Math.cos(n2)*L,y:Y+Math.sin(n2)*L}}; };
  const knob=(k,x,deg,on)=>{ if(!on) return ""; const q=rad(deg), kx=x+Math.cos(q)*KR, ky=Y+Math.sin(q)*KR; return `<circle cx="${x}" cy="${Y}" r="${KR}" fill="none" stroke="#7d8a92" stroke-width="1.6" stroke-dasharray="4 6"/><g data-turn="${k}" role="button" tabindex="0" aria-label="Turn ${k==="co"?"CO":"NO2"}" style="cursor:grab;touch-action:none"><circle cx="${kx}" cy="${ky}" r="24" fill="#fff" fill-opacity="0"/><circle cx="${kx}" cy="${ky}" r="14" fill="#e7f6f9" stroke="#0e5f72" stroke-width="2.4"/><path d="M${kx-6.5} ${ky+2}a6.8 6.8 0 1 1 3.4 4.4M${kx-6.8} ${ky-4.5}l.2 6.6 6.2 -1.6" fill="none" stroke="#0e5f72" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>`; };
  function draw(){ const m=S.st==="made"||S.st==="join", a=m?S.a:place(), idle=S.st==="idle"; let s=""; const z=S.st==="made"&&ph?1-.2*Math.min(1,S.t/1.3):1;
    if(o.pull&&idle) s+=`<path d="M${LX} ${Y}H${TX0-r*3}" stroke="#b6c2c8" stroke-width="2" stroke-dasharray="6 7"/>`;
    s+=knob("co",S.x,S.coA-90,idle&&o.turn&&S.E===(o.E||0))+knob("no",S.nx,S.noA+67-(ph?0:0),idle&&o.turn==="both"&&S.E===(o.E||0));
    if(m){ if(S.st==="made") s+=ghosts(Math.min(1,S.t/1.1)); s+=S.st==="join"?bond(a.C,a.O)+bond(a.N,a.K)+bond(a.C,a.T,1)+bond(a.N,a.T,1):bond(a.C,a.O)+bond(a.C,a.T)+bond(a.N,a.K); s+=[a.O,a.C,a.T,a.N,a.K].map(q=>at(q.x,q.y,`<g transform="scale(${z})">${P.atom(0,0,r,q.e)}</g>`)).join(""); }
    else s+=`<g>${bond(a.N,a.Oa)}${bond(a.N,a.Ob)}${[a.N,a.Oa,a.Ob].map(ball).join("")}</g><g data-co ${o.pull&&idle?`role="slider" tabindex="0" aria-label="CO. Pull it back to give it energy" aria-valuemin="0" aria-valuemax="${MAX}" aria-valuenow="${Math.round(S.E)}" style="cursor:grab;touch-action:none"`:""}>${bond(a.C,a.O)}${ball(a.O)}${ball(a.C)}${o.pull&&idle?`<circle cx="${S.x}" cy="${Y}" r="${r*2}" fill="#fff" fill-opacity="0"/>`:""}</g>`;
     if(!m) s+=S.st==="idle"?tx(S.x,Y+KR+(ph?35:36),"CO",18)+tx(S.nx,Y+KR+(ph?35:36),"NO₂",18):"";
    /* the energy bar */ const E=S.E; s+=`<rect x="${BX}" y="${BY}" width="${BW}" height="18" rx="9" fill="#fff" stroke="${INK}" stroke-width="1.8"/>${E>0?`<rect x="${BX+2}" y="${BY+2}" width="${Math.max(10,E/MAX*BW-4)}" height="14" rx="7" fill="${E>=EA?"#0a7d33":"#e08a00"}"/>`:""}<path d="M${X(EA)} ${BY-9}V${BY+23}" stroke="${INK}" stroke-width="2.4"/>${tx(X(EA),BY-15,"activation energy, 132 kJ/mol",ph?15:16)}${tx(BX,BY+45,"Energy of the collision:",16,400,"start")}${tx(BX+(ph?180:184),BY+45,`${Math.round(E)} kJ/mol`,17,700,"start")}`;
    svg.innerHTML=s; }
  /* CO + NO2 -> CO2 + NO, with faint reactants, so that both sides can be compared */
  const EQX=ph?[38,130,249,342]:[110,270,490,660];
  function ghosts(u){ const g=ph?.8:1, l=r*.72*g, L=r*1.42*g, b=(x,y,e)=>({e,x,y}), n1=rad(180), n2=rad(314), mol=(A0,B0)=>B0.map(([i,j])=>bond(A0[i],A0[j])).join("")+A0.map(q=>at(q.x,q.y,`<g transform="scale(${g})">${P.atom(0,0,r,q.e)}</g>`)).join(""), y=Y+r*3.3, S2=ph?[84,190,300]:[182,372,588];
    return `<g opacity="${(.38*u).toFixed(2)}">${mol([b(EQX[0]-l,Y,"O"),b(EQX[0]+l,Y,"C")],[[0,1]])}${mol([b(EQX[1],Y,"N"),b(EQX[1]+Math.cos(n1)*L,Y,"O"),b(EQX[1]+Math.cos(n2)*L,Y+Math.sin(n2)*L,"O")],[[0,1],[0,2]])}</g><g opacity="${u.toFixed(2)}">${["CO","NO₂","CO₂","NO"].map((t,i)=>tx(EQX[i],y,t,18)).join("")}${tx(S2[0],Y+7,"+",24)}${tx(S2[2],Y+7,"+",24)}<path d="M${S2[1]-(ph?11:24)} ${Y}H${S2[1]+(ph?8:20)}m-7 -6l8 6l-8 6" fill="none" stroke="#000" stroke-width="2.4"/></g>`; }
  function table(){ $("tb").innerHTML=runs.length&&!o.plain?`<table class="lv-t"><thead><tr><th>Try</th><th>What hit</th><th>${ph?"Energy":"Energy of the collision"}</th><th>Result</th></tr></thead><tbody>${runs.map((q,i)=>`<tr><th scope="row">${i+1}</th><td>${q.hit}</td><td>${q.E} kJ/mol</td><td>${q.ok?"products":"no reaction"}</td></tr>`).join("")}</tbody></table>`:""; }
  const reset=()=>{ const k=S||{}; S={st:"idle",x:HX,nx:TX0,co:k.co==null?o.co:k.co,no:k.no==null?o.no:k.no,E:o.E||0}; S.coA=S.co; S.noA=S.no; if(o.E) S.x=pullX(o.E); $("a").innerHTML=""; draw(); tell(); };
  function tell(){ const t=o.next&&o.next(S,runs); $("do").innerHTML=t||""; $("do").hidden=!t; }
  const launch=E=>{ S.E=E; S.x=pullX(E); S.st="fly"; S.v=(ph?170:330)*(.5+1.1*Math.sqrt(E/MAX)); last=0; raf=requestAnimationFrame(loop); };
  function hitAt(){ const a=place(); let d=1e9; ["C","O"].forEach(i=>["N","Oa","Ob"].forEach(j=>{ d=Math.min(d,Math.hypot(a[i].x-a[j].x,a[i].y-a[j].y)); })); return d<=r*1.72; }
  function loop(now){ if(!box.isConnected) return; const dt=Math.min(.04,last?(now-last)/1000:0); last=now; S.t=(S.t||0)+dt;
    if(S.st==="fly"){ S.x+=S.v*dt; if(hitAt()){ S.ok=right(S)&&S.E>=EA; S.t=0; if(S.ok){ const a=place(), T=Math.abs(a.Oa.x-a.C.x)<Math.abs(a.Ob.x-a.C.x)?"Oa":"Ob"; S.a={C:a.C,O:a.O,N:a.N,T:a[T],K:a[T==="Oa"?"Ob":"Oa"]}; S.b=JSON.parse(JSON.stringify(S.a)); S.st="join"; } else S.st="back"; } }
    else if(S.st==="join"){ if(S.t>.75){ S.st="made"; S.t=0; } }
    else if(S.st==="made"){ const u=1-Math.pow(1-Math.min(1,S.t/1.3),2), b=S.b, cx=EQX[2], nx=EQX[3], L=r*1.42*(ph?.8:1), to={O:[cx-L,Y],C:[cx,Y],T:[cx+L,Y],N:[nx-L/2,Y],K:[nx+L/2,Y]}; Object.keys(to).forEach(k=>{ S.a[k].x=b[k].x+(to[k][0]-b[k].x)*u; S.a[k].y=b[k].y+(to[k][1]-b[k].y)*u; }); if(S.t>1.35) return over(); }
    else if(S.st==="back"){ S.x-=S.v*.55*dt; S.coA=S.co+Math.sin(S.t*9)*16*Math.exp(-S.t*1.5); S.noA=S.no+Math.sin(S.t*8)*10*Math.exp(-S.t*1.5); S.nx=TX0+Math.sin(Math.min(1,S.t/1.1)*Math.PI)*(ph?20:46); if(S.t>1.15) return over(); }
    draw(); raf=requestAnimationFrame(loop); }
  function over(){ const q={hit:words(S),E:Math.round(S.E),ok:S.ok,good:right(S),co:S.co,no:S.no}; runs.push(q); table(); const fin=S.ok; S.st=fin?"made":"idle"; if(!fin){ S.coA=S.co; S.noA=S.no; S.nx=TX0; if(o.pull){ S.x=HX; S.E=0; } else S.x=pullX(S.E); } draw(); if(o.onHit) o.onHit(q,runs); tell(); if(fin&&o.again&&o.again(runs)){ const b=el("button","btn ghost","New collision"); b.type="button"; b.onclick=()=>{ say(""); reset(); }; $("a").append(b); } }
  const go=E=>{ if(E<4) return say("Not yet. Pull CO back farther to give it some energy.","ask"), S.E=0, S.x=HX, draw(); if(o.min&&E<EA){ S.E=0; S.x=HX; draw(); return say("Not yet. Pull CO back until the bar passes the activation energy. You will test less energy in question 2.","ask"); } say(""); launch(E); };
  const turn=(k,d)=>{ const L=k==="co"?PCO:PNO, c=S[k]; S[k]=d==null?L[(L.indexOf(c)+1)%L.length]:L.reduce((a,b)=>gap(b,d)<gap(a,d)?b:a); S.coA=S.co; S.noA=S.no; say(""); draw(); tell(); };
  svg.addEventListener("pointerdown",ev=>{ if(S.st!=="idle"||ev.button>0) return; const h=ev.target.closest("[data-turn]"), c=ev.target.closest("[data-co]"); if(!h&&!(c&&o.pull)) return; ev.preventDefault(); const f=()=>W/svg.getBoundingClientRect().width, p=e=>{ const q=svg.getBoundingClientRect(); return [(e.clientX-q.left)*f(),(e.clientY-q.top)*f()]; }, [x0,y0]=p(ev); let moved=false; const k=h&&h.dataset.turn, cx=k==="no"?S.nx:S.x, ang=(x,y)=>Math.atan2(y-Y,x-cx)*180/Math.PI, a0=ang(x0,y0), s0=k&&S[k];
    const mv=e=>{ const [x,y]=p(e); if(Math.hypot(x-x0,y-y0)>4) moved=true; if(!moved) return; if(k){ S[k+"A"]=s0+ang(x,y)-a0; } else { S.E=Math.max(0,Math.min(MAX,(x0-x)/(HX-LX)*MAX)); S.x=pullX(S.E); } draw(); };
    const up=e=>{ document.removeEventListener("pointermove",mv); ["pointerup","pointercancel"].forEach(q=>document.removeEventListener(q,up)); if(k) return turn(k,moved?mod(S[k+"A"]):null); if(e.type==="pointercancel"){ S.E=0; S.x=HX; return draw(); } if(!moved) return say("Pull CO to the left, and let go.","ask"); go(S.E); };
    document.addEventListener("pointermove",mv); ["pointerup","pointercancel"].forEach(q=>document.addEventListener(q,up)); });
  svg.addEventListener("keydown",e=>{ if(S.st!=="idle") return; const h=e.target.closest("[data-turn]"), c=e.target.closest("[data-co]"), en=e.key==="Enter"||e.key===" "; if(h&&en){ e.preventDefault(); const k=h.dataset.turn; turn(k); const n=svg.querySelector(`[data-turn="${k}"]`); if(n) n.focus(); } if(c&&o.pull){ if(en){ e.preventDefault(); go(S.E); } const d={ArrowLeft:12,ArrowRight:-12}[e.key]; if(d){ e.preventDefault(); S.E=Math.max(0,Math.min(MAX,S.E+d)); S.x=pullX(S.E); draw(); svg.querySelector("[data-co]").focus(); } } });
  reset(); return {reset,say,get runs(){ return runs; },play(){ if(S.st==="idle") launch(o.E); }}; }

/* the result of the last collision, or what is lined up for the next one */
const cap=t=>t[0].toUpperCase()+t.slice(1);
const now=()=>{ let n=0; return (S,T)=>{ const q=T[T.length-1]; if(T.length>n){ n=T.length; const a=cap(q.hit.replace(/^Side of CO/,"the side of CO").replace(/\b([CNO])\b(?!O)/g,(m,x)=>NAME[x])); return q.ok?`Products formed. ${a}, and ${q.E} kJ/mol is more than the activation energy.`:!q.good&&q.E<EA?`No reaction. ${a}, and ${q.E} kJ/mol is less than the activation energy.`:!q.good?`No reaction. There was enough energy, but ${a[0].toLowerCase()+a.slice(1)}. The carbon atom of CO has to hit an oxygen atom.`:`No reaction. ${a}, but ${q.E} kJ/mol is less than the activation energy.`; }
  const x=face.co(S.co), y=NAME[face.no(S.no)]; return `${x==="side"?"The side of CO faces":cap(NAME[x])+" faces"} ${y}. Pull CO to the left, and let go.`; }; };

(A.CARDS=A.CARDS||{})["k-collision#or"]={...(A.CARDS["k-collision#or"]||{}),p:"Aim two molecules, choose the energy, and see which collisions make products."};
A.COLLAB=host=>{ const b=el("div"), s=el("p","rl-src",`Activation energy of 132 kJ/mol (31.6 kcal/mol): Dickerson, Gray and Haight, <i>Chemical Principles</i>, on the <a href="https://vrchemistry.chem.ox.ac.uk/chapter15/html/page28.htm" target="_blank" rel="noopener">University of Oxford Virtual Chemistry site</a>. Real molecules move and turn in every direction. Here NO<sub>2</sub> stays in one place, so that you can control the collision.`); host.innerHTML=""; host.append(b,s); V.open(b,{how:"Drag a round handle to turn a molecule. Pull CO back farther to give the collision more energy.",eq:EQ},(d,R)=>bench(d,{R,co:180,no:180,turn:"both",pull:true,plain:1,again:()=>true,next:now()})); };
})();
