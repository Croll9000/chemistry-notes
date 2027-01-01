/* curve-builder.js: heating curves, cooling curves and titration curves in the Graph Builder. Load after graph-builder.js.
   AS.GRAPH.build(host, q) and AS.GRAPH.quiz(host, [q, ...]) use it by themselves when a question has q.curve.
   q = { curve: "heat" | "cool" | "titration"
         x:{name,unit,lo,step,n,every}   the axis starts at lo, has n squares, and a number on every "every"th line. step = the change from one number to the next.
         y:{...}                          Leave out lo and step for an axis without numbers, where only the order of the parts matters
         know:[["Melting point","0 °C"],...]     what students are told, in the tray
         cards:["Solid","Melting",...]           names to drag onto the curve. many:true lets each card be used again
     heat and cool:
         path:[[x,T],...]   the corners of the correct curve. Without numbers on the x-axis, x is in grid squares
         lengths:true        also grades the lengths of a sketch: vaporization has to be longer than melting. Without it, a short part only gets a tip
         start:[[x,T],...]   a curve that is already drawn
         only:"lengths"      students only make the parts of the start curve longer or shorter, and only the lengths are graded
         only:"names"        the start curve stays as it is, and only the names are graded
         names:["Solid",["Melting","Fusion"],...]   the right card for each part, in order
     titration:
         ve:25.0  eq:7.00  f: v=>pH          the equivalence point and the true curve
         marks:{"Equivalence point":[25,7,[6,8]]}    where each card goes: [volume, pH, [lowest and highest pH that count]]
         strong:true        a strong acid and a strong base, for the hints
         story, source, done, check:false, onChange, onCheck, bare, tries   the same as in graph-builder.js }
   AS.GRAPH.gradeCurve(q, value) grades a saved curve and needs no page: {score, of, rows:[{k,name,ok,todo,say,look}], bad:[parts], wrong:[labels], ok}.
   todo = something is only missing, which is never counted as a try. look = the second hint.
   Acceptable error: 0.5 of a grid square for temperatures, 1 square for heat, and 1 to 1.3 squares for a titration curve that is drawn by hand. */
(function(){
"use strict";
const A=globalThis.AS=globalThis.AS||{}, G=A.GRAPH, K=G.KIT, {ICON,clamp,hyp,f1,esc,seg,spline,sample,fmt,toPath,INK,MINE,TRUE,ACT,BAD}=K;
/* the colors of AS.CURVE: solid green, liquid blue, gas red. They show only when the whole curve is right */
const COL={s:"#00843C",l:"#2E75D6",g:"#C40000"}, FLAT=.35;
const axis=a=>{ const n=a.n||20, ev=a.every||5, num=a.step!==undefined; return {n,ev,num,lo:num?a.lo:0,sq:num?a.step/ev:1,hi:num?a.lo+a.step/ev*n:n}; };
const NUMS=["no","one","two","three","four"], ORD=["first","second","third","fourth"];
const phase=w=>/^(solid|liquid|gas)$/i.test(w), change=w=>/^(melting|freezing|vaporization|condensation|fusion|boiling|evaporation)$/i.test(w), takes=w=>/^(melting|vaporization|fusion|boiling|evaporation)$/i.test(w);

/* ---------- grading. Everything is measured in grid squares ---------- */
/* an amount of heat in words: 3.3 kJ, or 3,340 J to the nearest 10 */
const amount=(v,X,q)=>(X.sq<100?v.toFixed(1):fmt(Math.round(v/10)*10))+" "+(q.x.unit||"");
G.gradeCurve=function(q,s,min=0){ min=Math.max(min,s.min||0); const X=axis(q.x), Y=axis(q.y), u=p=>[(p[0]-X.lo)/X.sq,(p[1]-Y.lo)/Y.sq], P=(s.p||[]).map(u), L=s.lab||[], rows=[], out={rows,bad:[],wrong:[]}, tol=Math.max(.5,min)+1e-6, tolX=Math.max(1,min)+1e-6;
  const add=(k,name,ok,say,look="",todo=false)=>rows.push({k,name,ok:!!ok,say,look,todo}), end=()=>{ if(q.only){ const k=q.only==="names"?"labels":"len", keep=rows.filter(r=>r.k===k); rows.splice(0,rows.length,...keep); if(q.only==="lengths"&&q.start&&JSON.stringify(s.p)===JSON.stringify(q.start)) Object.assign(rows[0],{ok:false,todo:true,say:"Drag the corners to change the lengths first."}); } out.score=rows.filter(r=>r.ok).length; out.of=rows.length; out.ok=out.score===out.of; return out; }, yu=q.y.unit?" "+q.y.unit:"", at=v=>fmt(Math.round((Y.lo+v*Y.sq)/(Y.sq/2))*(Y.sq/2))+yu;
  const none=P.length<2; return q.curve==="titration"?titrate():heat();
  function heat(){ const cool=q.curve==="cool", way=cool?-1:1, T=q.path.map(u), dir=d=>Math.abs(d)<=FLAT?0:Math.sign(d);
    const rows3=()=>{ add("shape","Shape",false,"Draw the curve first.","",true); add("temps","Temperatures",false,"Draw the curve first.","",true); if(X.num||q.lengths) add("len",X.num?"Heat for each part":"Part lengths",false,"Draw the curve first.","",true); if(q.names) add("labels","Names",false,"Draw the curve first.","",true); return end(); };
    if(none) return rows3();
    /* neighbors that go the same way are one part */
    const S=[]; for(let i=0;i<P.length-1;i++){ const d=dir(P[i+1][1]-P[i][1]), l=S[S.length-1]; if(l&&l.d===d){ l.b=P[i+1]; l.of.push(i); } else S.push({d,a:P[i],b:P[i+1],of:[i]}); }
    const E=T.slice(1).map((b,i)=>({d:dir(b[1]-T[i][1]),a:T[i],b})), F=S.filter(p=>!p.d), EF=E.filter(p=>!p.d), red=(...a)=>a.forEach(p=>p&&out.bad.push(...p.of)); let say="", look="";
    const back=S.find(p=>p.d===-way), word=cool?"falls":"rises", heatWord=cool?"removed":"added";
    if(back){ red(back); say=back.d>0?`Part of your curve goes up, but heat is being removed.`:`Part of your curve goes down, but heat is being added.`; look=`The temperature ${word} or stays the same. It never ${cool?"rises":"falls"} here.`; }
    else if(!F.length){ red(...S); say=`Your curve ${word} the whole time.`; look="During a phase change, the temperature stays the same until all of the sample has changed. That makes a flat part."; }
    else if(F.length!==EF.length){ red(...F); say=`Your curve has ${NUMS[F.length]||F.length} flat part${F.length===1?"":"s"}. Each phase change needs one.`; look=`Count the phase changes between the start and the end of this sample. ${cool?"Gas condenses to liquid, and liquid freezes to solid.":"Solid melts to liquid, and liquid vaporizes to gas."}`; }
    else if(S.length!==E.length||S.some((p,i)=>p.d!==E[i].d)){ const st=S[0].d!==E[0].d; red(st?S[0]:S[S.length-1]); say=st?(E[0].d?"Your curve starts with a flat part.":"Your curve starts with a sloped part."):(E[E.length-1].d?"Your curve ends with a flat part.":"Your curve ends with a sloped part."); look=st?`Compare the starting temperature with the temperature of the first phase change. What happens in between?`:`Compare the final temperature with the temperature of the last phase change.`; }
    const shape=!say; add("shape","Shape",shape,shape?`The temperature ${word} on the sloped parts and stays the same on the flat parts.`:say,look);
    /* temperatures */
    say=look=""; const p0=P[0], pn=P[P.length-1], t0=T[0], tn=T[T.length-1], off=(a,b)=>Math.abs(a-b)>tol, back2="Read the temperature on the y-axis, then drag the corner to that line.";
    if(off(p0[1],t0[1])){ red(S[0]); say=`Your curve starts at ${at(p0[1])}. The sample starts at a different temperature.`; look=back2; }
    else if(F.length===EF.length){ const j=F.findIndex((p,i)=>off((p.a[1]+p.b[1])/2,EF[i].a[1])); if(j>=0){ red(F[j]); const m=(F[j].a[1]+F[j].b[1])/2, low=(cool?EF.length-1-j:j)===0; say=`Your ${EF.length>1?ORD[j]+" ":""}flat part is at ${at(m)}. ${low?(cool?"The liquid does not freeze at that temperature.":"The solid does not melt at that temperature."):(cool?"The gas does not condense at that temperature.":"The liquid does not boil at that temperature.")}`; look=low?`${cool?"Freezing happens at the freezing point, which is the same temperature as the melting point.":"Melting happens at the melting point."}`:`${cool?"Condensation happens at the same temperature as boiling.":"Vaporization happens at the boiling point."}`; } }
    else { const m=EF.find(e=>!F.some(p=>!off((p.a[1]+p.b[1])/2,e.a[1]))); if(m){ say="A phase change is missing from your curve, so its temperature is missing too."; look="Look for the melting point and the boiling point in the table."; } }
    if(!say&&off(pn[1],tn[1])){ red(S[S.length-1]); say=`Your curve ends at ${at(pn[1])}. The sample ends at a different temperature.`; look=back2; }
    add("temps","Temperatures",!say,say||"The curve starts, changes phase and ends at the right temperatures.",look);
    /* lengths */
    say=look=""; const len=p=>p.b[0]-p.a[0];
    const ln=X.num||q.lengths, pair=F.length>1?(cool?[F[1],F[0]]:[F[0],F[1]]):null, short=shape&&pair&&len(pair[1])<=len(pair[0])*1.1;
    if(!ln) ; else if(!X.num){ if(!shape) say="Fix the shape first. Then compare the lengths of the flat parts."; else if(short){ red(pair[1]); say=`Your ${cool?"condensation":"vaporization"} part is not longer than your ${cool?"freezing":"melting"} part.`; look="Compare the heat of fusion with the heat of vaporization. The larger one takes longer."; } }
    else if(!shape) say="Fix the shape first. Then check the heat for each part.";
    else { const start=Math.abs(P[0][0]-T[0][0])>tolX; const j=start?0:S.findIndex((p,i)=>Math.abs(len(p)-len(E[i]))>tolX&&(Math.abs(p.b[0]-E[i].b[0])>tolX||Math.abs(p.a[0]-E[i].a[0])>tolX)); if(j>=0){ red(S[j]); const more=len(S[j])>len(E[j]), v=len(S[j])*X.sq; say=start?`Your curve does not start at 0 ${q.x.unit}.`:`Your ${ORD[j]} part takes ${amount(v,X,q)} of heat. That is too ${more?"much":"little"}.`; look=start?"No heat has been added yet at the start.":E[j].d?"The temperature changes here, so use <i>q = mcΔT</i> with the specific heat of the phase that is present.":"The temperature stays the same here, so use <i>q = mH<sub>f</sub></i>."; } }
    if(ln) add("len",X.num?"Heat for each part":"Part lengths",!say,say||(X.num?"Each part is as long as the heat it takes.":"The part with the larger heat is longer."),look);
    /* Without numbers on the x-axis, the lengths are free. A curve with a short vaporization part gets a tip, not a mistake */
    else if(short) out.tip=`On a real graph, the ${cool?"condensation":"vaporization"} part is longer than the ${cool?"freezing":"melting"} part, because the heat of vaporization is larger than the heat of fusion.`;
    if(q.names){ say=look=""; let todo=false; const on=S.map(p=>L.filter(l=>p.of.includes(l.i))), acc=i=>[].concat(q.names[i]||[]);
      for(let i=0;i<S.length;i++) for(const l of on[i]){ const w=q.cards[l.c], f=!S[i].d, right=shape?acc(i).includes(w):null; let h="", k="";
          if(phase(w)&&f){ h=`“${w}” is on a flat part.`; k="Flat parts are phase changes, so two phases are present."; }
          else if(change(w)&&!f){ h=`“${w}” is on a sloped part.`; k="A phase change happens at a constant temperature, which makes a flat part."; }
          else if(change(w)&&takes(w)===cool){ h=`“${w}” ${takes(w)?"absorbs":"releases"} heat, but heat is being ${heatWord} here.`; k=`Choose the change that happens when a sample is ${cool?"cooled":"heated"}.`; }
          else if(/^KE/.test(w)&&f){ h=`“${w}” is on a flat part.`; k="Kinetic energy depends on temperature, and the temperature stays the same here."; }
          else if(/^PE/.test(w)&&!f){ h=`“${w}” is on a sloped part.`; k="The temperature changes here, so the kinetic energy changes. Potential energy changes during a phase change."; }
          else if(right===false){ h=`“${w}” is on the wrong ${f?"flat":"sloped"} part.`; k=`Follow the curve from the left. The sample starts as a ${cool?"gas":"solid"}.`; }
          if(h){ out.wrong.push(L.indexOf(l)); if(!say){ say=h; look=k; } } }
      const blank=on.filter(o=>!o.length).length; if(!say&&blank){ todo=true; say=blank===S.length?"Drag a name onto each part of your curve.":`${blank===1?"One part has":NUMS[blank]?NUMS[blank][0].toUpperCase()+NUMS[blank].slice(1)+" parts have":blank+" parts have"} no name yet.`; }
      if(!say&&!shape) say="Fix the shape first. Then check the names again.";
      add("labels","Names",!say,say||"Every part has the right name.",look,todo); }
    return end(); }

  function titrate(){ const M=q.marks||{}, names=Object.keys(M);
    if(none){ ["Start and end","Steep part","Shape"].forEach((n,i)=>add(["ends","steep","shape"][i],n,false,"Draw the curve first.","",true)); names.forEach((n,i)=>add("mark"+i,n,false,"Draw the curve first.","",true)); return end(); }
    const f=spline(P), a=P[0], b=P[P.length-1], tru=sample(q.f,X.lo,X.hi,1000).map(u), t0=tru[0], tn=tru[tru.length-1], xu=" "+q.x.unit, ve=(q.ve-X.lo)/X.sq, ph=v=>(Y.lo+v*Y.sq).toFixed(1), vol=v=>fmt(Math.round(X.lo+v*X.sq))+xu; let say="", look="";
    const t1=Math.max(.7,min);
    if(a[0]>1){ say=`Your curve starts at ${vol(a[0])}.`; look="The pH is measured before any base is added, so the curve starts at 0 mL."; }
    else if(Math.abs(a[1]-t0[1])>t1){ say=`Your curve starts at pH ${ph(a[1])}, which is too ${a[1]>t0[1]?"high":"low"}.`; look="At 0 mL, the flask holds only the acid. Look for its pH in the table."; }
    else if(b[0]<X.n-1.5){ say=`Your curve stops at ${vol(b[0])}.`; look="Draw it all the way to the last volume in the table."; }
    else if(Math.abs(b[1]-tn[1])>t1){ say=`Your curve ends at pH ${ph(b[1])}, which is too ${b[1]>tn[1]?"high":"low"}.`; look="Look for the pH after the last drop of base in the table."; }
    add("ends","Start and end",!say,say||"The curve starts and ends at the right pH.",look);
    /* the steep part: where the pH rises the most within 2 squares */
    say=look=""; let best=[-9,0]; const W=2; for(let x=a[0];x<=b[0]-W;x+=.05){ const r=f(x+W)-f(x); if(r>best[0]+1e-3) best=[r,x]; } const r=best[0]; let mid=best[1]+W/2; { let lo=best[1], hi=best[1]+W; const h=(f(lo)+f(hi))/2; for(let i=0;i<30;i++){ const m=(lo+hi)/2; f(m)<h?lo=m:hi=m; } mid=(lo+hi)/2; }
    const jump=Math.max(...tru.map((p,i)=>{ const o=tru[i+Math.round(1000*W/X.n)]; return o?o[1]-p[1]:0; })), drop=P.some((p,i)=>i&&p[1]<P[i-1][1]-.4);
    if(drop){ say="Part of your curve goes down, but base is being added."; look="Adding base raises the pH. The curve never falls."; }
    else if(r<jump*.6){ say="The pH rises too slowly in your curve."; look="Near the equivalence point, a few drops of base change the pH by several units. That part is almost straight up."; }
    else if(Math.abs(mid-ve)>1.05){ say=`The steep part of your curve is at ${vol(mid)}.`; look="How much base neutralizes all of the acid? Compare the moles of acid with the moles of base."; }
    add("steep","Steep part",!say,say||"The pH jumps where the acid has just been neutralized.",look);
    say=look=""; const mine=sample(f,a[0],b[0],600), gap=(A,B)=>Math.max(...A.map(p=>toPath(p,B))), T2=tru.filter((_,i)=>i%5===0||Math.abs(tru[i][0]-ve)<1), before=x=>x<ve-1.2, lim=Math.max(1.3,min), H=[1,2,3,4,5,6,7].map(k=>k*ve/8).filter(x=>x>=a[0]&&x<=b[0]), D=H.map(x=>f(x)-u([0,q.f(X.lo+x*X.sq)])[1]), g=Math.max(gap(mine.filter((_,i)=>i%3===0),tru),gap(T2.filter(p=>p[0]>=a[0]&&p[0]<=b[0]),mine));
    if(g>lim){ const w=D.reduce((m,d)=>Math.abs(d)>Math.abs(m)?d:m,0), e=[ve+2,ve+4,X.n-2].filter(x=>x<=b[0]).map(x=>f(x)-u([0,q.f(X.lo+x*X.sq)])[1]), z=e.reduce((m,d)=>Math.abs(d)>Math.abs(m)?d:m,0);
      if(Math.abs(w)>1){ say=`Your curve is too ${w>0?"high":"low"} before the steep part.`; look=q.strong?"Most of the acid is still there, so the pH rises slowly at first.":"The acid and its conjugate base form a buffer, so this part is almost level."; }
      else if(Math.abs(z)>1){ say=`Your curve is too ${z>0?"high":"low"} after the steep part.`; look="Extra base is in the flask now. The pH levels off below the pH of the base itself."; }
      else { say="Part of your curve is too far from the pattern."; look="The curve is almost level, then steep, then almost level again."; } }
    add("shape","Shape",!say,say||"The curve rises slowly, then steeply, and then levels off.",look);
    names.forEach((n,i)=>{ const c=q.cards.indexOf(n), l=L.find(l=>l.c===c), [v,,[lo,hi]]=M[n], eq=/^Equiv/.test(n); say=look=""; let todo=false;
      if(!l){ todo=true; say=`Drag “${n}” onto your curve.`; }
      else { const z=u(l.at), x=(v-X.lo)/X.sq, y=l.at[1]; if(Math.abs(z[0]-x)>1.05){ say=`“${n}” is at ${vol(z[0])}.`; look=eq?"At the equivalence point, the moles of OH<sup>−</sup> added equal the moles of acid at the start.":"Find half of the volume that reaches the equivalence point."; }
        else if(y<lo-min*Y.sq||y>hi+min*Y.sq){ say=`“${n}” is at pH ${y.toFixed(1)}, which is too ${y>hi?"high":"low"}.`; look=eq?(q.strong?"A strong acid and a strong base leave only water and a neutral salt. What is the pH of a neutral solution?":"The flask now holds the conjugate base of the weak acid. Is a solution of a weak base neutral?"):"Halfway to the equivalence point, pH = p<i>K</i><sub>a</sub>."; }
        if(say) out.wrong.push(L.indexOf(l)); }
      add("mark"+i,n,!say,say||(eq?(q.strong?"The solution is neutral here, so the pH is 7.":"Only the conjugate base is left here, so the pH is above 7."):"Half of the acid is neutralized here, so pH = p<i>K</i><sub>a</sub>."),look,todo); });
    return end(); } };
/* the pH in a titration of an acid with a strong base, both in mol/L. Without Ka the acid is strong. Solved from the charge balance */
G.titrationCurve=({ca,va,cb,Ka})=>v=>{ const V=va+v, Na=cb*v/V, C=ca*va/V; let lo=0, hi=14; for(let i=0;i<50;i++){ const m=(lo+hi)/2, h=10**-m; (h+Na-1e-14/h-(Ka?C*Ka/(Ka+h):C))>0?lo=m:hi=m; } return (lo+hi)/2; };

/* ---------- drawing by hand ---------- */
/* a stroke never goes back to the left */
const forward=(L,d)=>{ const o=[L[0]]; for(const p of L.slice(1)) if(p[0]>=o[o.length-1][0]+d) o.push(p); const e=L[L.length-1], l=o[o.length-1]; if(e!==l&&Math.abs(e[1]-l[1])>.4) o.push([Math.max(e[0],l[0]+d),e[1]]); return o; };
const thin=(L,eps)=>{ if(L.length<3) return L.slice(); let k=0, m=0; const a=L[0], b=L[L.length-1]; for(let i=1;i<L.length-1;i++){ const d=seg(L[i],a,b); if(d>m){ m=d; k=i; } } return m<=eps?[a,b]:thin(L.slice(0,k+1),eps).slice(0,-1).concat(thin(L.slice(k),eps)); };
/* a height close to a grid line goes to the line */
const line1=y=>Math.abs(y-Math.round(y))<.12?Math.round(y):y;
/* a freehand stroke becomes straight parts, and nearly level parts become level */
const parts=L=>{ const Q=thin(forward(L,.02),1), o=[Q[0].slice()]; Q.slice(1).forEach((p,i)=>{ const l=o[o.length-1], last=i===Q.length-2, dx=p[0]-l[0], dy=p[1]-l[1]; if(hyp(dx,dy)<(last&&o.length>1?.9:.5)) return; const x=Math.max(p[0],l[0]+.3); o.push([x,Math.abs(dy)<.7&&Math.abs(dy)<.3*dx?l[1]:line1(p[1])]); }); return o; };
G.curveParts=parts;

const CSS=`/* the message bar stays directly under the graph, even when the list of results is longer */
.gb-curve>.gb-main>.gb-board>.gb-paper{flex:none}.gb-curve>.gb-main>.gb-board>.gb-bar{border-radius:0}.gb-curve>.gb-main>.gb-board{overflow:clip;box-shadow:none}.gb-curve>.gb-main>.gb-board>.gb-bar:not(.good,.bad,.ask){border-bottom:1.5px solid var(--gl);margin-bottom:-1.5px}
.gb-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.gb-cards.one{grid-template-columns:minmax(0,1fr)}.gb-cards .gb-chip{min-height:42px}.gb-cards .gb-chip.gone{border:1.5px dashed var(--gl);color:transparent;cursor:default!important}
.gb-tray .gb-know td{padding:6px 8px;width:auto;line-height:1.3}.gb-tray .gb-know td:first-child{text-align:left}.gb-tray .gb-know td:last-child{font-weight:600}.gb-tray .gb-know tr:first-child td{border-top:0}
.gb-tag{position:absolute;display:block;height:28px;padding:0 6px!important;border:1.5px solid transparent;border-radius:7px;background:rgba(255,255,255,.93);color:var(--gi);font-weight:600!important;line-height:1!important;white-space:nowrap;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab!important}
.gb .gb-tag{font-size:16px}.gb-tag:hover,.gb-tag:focus-visible{border-color:var(--gd);background:#eef9fb}.gb-tag.gb-bad{border-color:${BAD};background:#fde8e8;color:${BAD}}.gb.drag .gb-tag{pointer-events:none}.gb-tag.up{opacity:0}
.gb-pill{position:absolute;z-index:4;display:flex;gap:2px;padding:3px;border:1.5px solid var(--gl);border-radius:10px;background:#fff;box-shadow:0 6px 18px rgba(14,95,114,.22)}.gb-pill button{width:38px;height:38px;padding:0;display:grid;place-items:center;border:0;border-radius:7px;background:none;color:var(--gd)}.gb-pill button:hover{background:#cdeaf3}.gb-pill svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.gb-pill [data-a=chk]{background:#e3f6ea;color:#00843c}.gb-pill [data-a=chk] svg{stroke-width:3}
.gb-paper.byhand:focus-visible{box-shadow:none}
@media(max-width:820px){.gb-cards{display:flex;flex-wrap:wrap}.gb-cards .gb-chip{width:auto;padding:4px 12px}.gb-tray .gb-know td{padding:3px 8px}}@media(max-width:370px){.gb-tray .gb-know{font-size:14px}.gb-tray .gb-know td{padding:3px 5px}}@media(max-width:460px){.gb .gb-tag{font-size:14px;height:24px;padding:0 4px!important}}`;
const PLUS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
let uid=0;

/* ---------- the builder ---------- */
G.curve=function(host,q){ K.style(); if(!document.getElementById("gc-css")){ const st=document.createElement("style"); st.id="gc-css"; st.textContent=CSS; document.head.append(st); }
  const id="gc"+(++uid), ti=q.curve==="titration", X=axis(q.x), Y=axis(q.y), cards=q.cards||[], ttl=o=>o.name+(o.unit?` (${o.unit})`:""), touchy=!!(globalThis.matchMedia&&matchMedia("(hover:none)").matches), I=ICON;
  const start=()=>({p:(q.start||[]).map(c=>c.slice()),lab:[]}), only=q.only||"", fresh=()=>!only&&s.p.length<2; let s=start(), past=[], next=[], R=null, tries=q.tries||0, first=null, still="", hold=null, over=null, hover=null, cur=null, sel=null, aim=-1, pen=!q.start, pick=null, g=null, fly=null, fig=null, told=null, tried=null, Tags=[];
  host.innerHTML=`<div class="${q.bare?"":"lab-b "}gb gb-curve">${q.story||q.check!==false?`<div class="gb-top">${q.story?`<p>${q.story}${q.source?`<small>${q.source}</small>`:""}</p>`:""}${q.check===false?"":`<button type="button" data-tok class="gb-check" data-r="chk">Check</button>`}</div>`:""}
   <div class="gb-main"><div class="gb-tray">${q.know?`<table class="gb-know"><tbody>${q.know.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join("")}</tbody></table>`:""}
     ${cards.length?`<div class="gb-cards${ti?" one":""}" role="group" aria-label="Names">${cards.map((c,i)=>`<button type="button" data-tok class="gb-chip" data-c="${i}">${c}</button>`).join("")}</div>`:""}</div>
    <div class="gb-board"><div class="gb-paper" data-r="paper" tabindex="0" role="group" aria-label="Graph paper. ${only==="lengths"?"Use the left and right arrow keys to change the length of a part, and Enter to go to the next one.":only?"Choose a name, then use the arrow keys to move to a part, and press Enter.":`Use the arrow keys to move, Enter to place a ${ti?"point of the curve":"corner"}, and Delete to remove one.`} Shift and F10 opens a quick menu."><svg class="gb-g" data-r="svg"></svg><div data-r="tags"></div><div class="gb-pill" data-r="pill" data-ov="ok" hidden></div><div class="gb-ring" data-r="ring" data-ov="ok" role="menu" aria-label="Quick menu" hidden></div></div>
     <div class="gb-bar" data-r="bar"><p data-r="msg" role="status" aria-live="polite"></p><div class="gb-acts">${[["undo","Undo"],["redo","Redo"],["bin","Clear the graph"],["save","Save picture"]].map(t=>`<button type="button" data-tok class="gb-ib" data-r="${t[0]}" aria-label="${t[1]}" title="${t[1]}">${I[t[0]]}</button>`).join("")}</div></div></div>
    <div class="gb-res" data-r="res" aria-live="polite" hidden></div></div>
   <div class="gb-more" data-r="more" hidden></div><div class="gb-model" data-r="model" hidden></div></div>`;
  const $=k=>host.querySelector(`[data-r="${k}"]`), $$=k=>[...host.querySelectorAll(k)], box=host.querySelector(".gb"), paper=$("paper"), svg=$("svg"), tags=$("tags"); if(A.LOOK&&A.LOOK.on) A.LOOK.on(host);

  /* ---- directions. The bar always says what to do next, and it keeps one height ---- */
  const D0=ti?"Drag across the graph to draw the whole curve.":"Click where the curve starts. Then click where each part ends.", D1=ti?"Click farther right, or drag across the graph to draw the whole curve.":"Click where the first part ends.", D2="Click where the next part ends. When the curve is finished, click the check mark next to it.", D3=ti?"Drag each card onto your curve.":"Drag a name onto each part.", D4=`Drag any ${ti?"point":"corner or part"} to adjust it, or click it to remove it. Click Check when you are ready.`, QUICK=" Right-click for a quick menu.";
  const named=()=>ti?new Set(s.lab.map(l=>l.c)).size>=cards.length:s.lab.length>=s.p.length-1;
  const step=()=>{ if(R&&R.ok) return "Your curve is complete."; if(!s.p.length) return D0; if(s.p.length<2) return D1; if(only==="lengths"&&!R) return "Drag a corner left or right until the part before it is as long as the heat it takes."; if(!ti&&pen) return D2; if(cards.length&&!named()) return ti?(cards.length===1?`Drag “${cards[0]}” onto your curve.`:D3):D3+(only?"":" Click a corner or a part to remove it."); if(R) return "Fix the part marked red, then check again."; return q.check===false?`Your curve is ready. You can still drag any ${ti?"point":"corner or part"}.`:only?"Click Check when every part has a name.":D4; };
  const tapped=t=>touchy?t.replace(/\bClick\b/g,"Tap").replace(/\bclick\b/g,"tap"):t;
  const idle=()=>step()+(!R&&!touchy&&paper.clientWidth>=460?QUICK:""), say=(t,c="")=>{ $("bar").className="gb-bar "+c; still=t; $("msg").innerHTML=tapped(t||idle()); tall(); };
  let room=0, roomW=0; const tall=()=>{ const m=$("msg"), w=paper.clientWidth; if(!w) return; if(w!==roomW){ roomW=w; room=0; m.style.minHeight=""; const h=m.innerHTML, c=$("bar").className; $("bar").className="gb-bar good"; [D0+QUICK,D1+QUICK,D2+QUICK,D4+QUICK,"0 of 4 credits. Your vaporization part is not longer than your melting part."].forEach(x=>{ m.innerHTML=x; room=Math.max(room,Math.ceil(m.getBoundingClientRect().height)); }); m.innerHTML=h; $("bar").className=c; } room=Math.max(room,Math.ceil(m.getBoundingClientRect().height)); m.style.minHeight=room+"px"; };

  /* ---- state ---- */
  const snap=()=>JSON.stringify(s), keep=w=>{ past.push(w); next=[]; if(past.length>200) past.shift(); }, save=()=>keep(snap()), changed=()=>{ if(R){ R=null; $("res").classList.add("old"); } }, value=()=>Object.assign(JSON.parse(snap()),{min:g?+(3.5/g.c).toFixed(3):0}), load=w=>{ s=Object.assign(start(),typeof w==="string"?JSON.parse(w):JSON.parse(JSON.stringify(w))); delete s.min; sel=null; if(fresh()) pen=true; draw(); };
  /* grid squares are used for all drawing; the saved curve is in the units of the axes */
  const u=p=>[(p[0]-X.lo)/X.sq,(p[1]-Y.lo)/Y.sq], un=p=>[+(X.lo+p[0]*X.sq).toPrecision(7),+(Y.lo+p[1]*Y.sq).toPrecision(7)], px=p=>[g.x0+p[0]*g.c,g.y0-p[1]*g.c], sqr=p=>[(p[0]-g.x0)/g.c,(g.y0-p[1])/g.c], lim=p=>[clamp(p[0],0,X.n),clamp(p[1],0,Y.n)], inside=(p,m=0)=>p[0]>=-m&&p[0]<=X.n+m&&p[1]>=-m&&p[1]<=Y.n+m;
  const P=()=>s.p.map(u), line=(Q=P())=>!ti||Q.length<3?Q:sample(spline(Q),Q[0][0],Q[Q.length-1][0],400), nearC=(p,r)=>{ let b=-1, d=r/g.c; P().forEach((k,i)=>{ const e=hyp(p[0]-k[0],p[1]-k[1]); if(e<d){ d=e; b=i; } }); return b; }, nearS=(p,r)=>{ let b=-1, d=r/g.c; const Q=P(); for(let i=1;i<Q.length;i++){ const e=seg(p,Q[i-1],Q[i]); if(e<d){ d=e; b=i-1; } } return b; };
  /* the closest place on the curve */
  const onto=p=>{ const L=line(); let b=null, d=1e9; for(let i=1;i<L.length;i++){ const [a,c]=[L[i-1],L[i]], dx=c[0]-a[0], dy=c[1]-a[1], t=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1),0,1), z=[a[0]+t*dx,a[1]+t*dy], e=hyp(z[0]-p[0],z[1]-p[1]); if(e<d){ d=e; b=z; } } return b&&{z:b,d}; };
  /* marks stay on the curve when it changes */
  const stay=()=>{ if(!ti) s.lab=s.lab.filter((l,k)=>l.i<s.p.length-1&&s.lab.findIndex(m=>m.i===l.i)===k); else if(s.p.length<2) s.lab=[]; else s.lab.forEach(l=>{ const o=onto(u(l.at)); if(o) l.at=un(o.z); }); };
  const setP=Q=>{ s.p=Q.map(un); }, cut=i=>{ s.p.splice(i,1); if(!ti) s.lab=s.lab.map(l=>l.i>=Math.max(1,i)?{c:l.c,i:l.i-1}:l); stay(); };

  /* A part that goes away takes its name with it. The rest of the curve slides over to close the gap */
  const cutPart=k=>{ const Q=P(), n=Q.length; if(n<3){ s.p=[]; s.lab=[]; pen=true; return; } const flat=Math.abs(Q[k][1]-Q[k+1][1])<.02, d=Q[k+1][0]-Q[k][0], first=k===0; if(first) Q.shift(); else Q.splice(k+1,1); if(first||flat) for(let i=k+(first?0:1);i<Q.length;i++) Q[i][0]-=d; setP(Q); s.lab=s.lab.filter(l=>l.i!==k).map(l=>l.i>k?{c:l.c,i:l.i-1}:l); stay(); };

  /* ---- drawing ---- */
  const cv=document.createElement("canvas").getContext("2d");
  const T=(x,y,t,o={})=>`<text x="${f1(x)}" y="${f1(y)}" text-anchor="${o.a||"middle"}" font-size="${o.fs||14}" font-weight="${o.w||600}" fill="${o.c||"#5f6b72"}"${o.r?` transform="rotate(-90 ${f1(x)} ${f1(y)})"`:""}>${t}</text>`, dstr=L=>L.map((p,i)=>(i?"L":"M")+f1(p[0])+" "+f1(p[1])).join("");
  function draw(){ const W=paper.clientWidth; if(!W) return; const sm=W<460, top=sm?44:20, yw=Y.num?(sm?44:88):(sm?16:52), foot=X.num?64:50, lw=X.num?(cv.font="600 14px Inter,Arial,sans-serif",cv.measureText(fmt(X.lo+Math.floor(X.n/X.ev)*X.ev*X.sq)).width):0, rm=sm?Math.max(14,lw/2+3):30, c0=clamp((innerHeight-250-top-foot)/Y.n,sm?1:18,28), c=Math.min(c0,(W-yw-rm)/X.n), x0=yw+Math.max(0,(W-yw-rm-X.n*c)/2), y0=top+Y.n*c, H=y0+foot, w=X.n*c, h=Y.n*c; g={W,H,x0,y0,c,sm}; stay();
    svg.setAttribute("viewBox",`0 0 ${W} ${f1(H)}`); svg.style.height=f1(H)+"px";
    let grid=`<rect x="${f1(x0)}" y="${top}" width="${f1(w)}" height="${f1(h)}" fill="#fff"/>`, lab="", b="", under="";
    const ln=(d,m)=>`<path d="${d}" stroke="${m?"#a9bac1":"#dfe7eb"}" stroke-width="${m?1.4:1}"/>`;
    /* long numbers on a small screen: label every second line */ const ev2=lw&&X.ev*c<lw+6?X.ev*2:X.ev;
    for(let i=0;i<=X.n;i++){ const m=X.num&&i%X.ev===0; grid+=ln(`M${f1(x0+i*c)} ${f1(y0)}v${f1(-h)}`,m); if(m) lab+=`<path d="M${f1(x0+i*c)} ${f1(y0)}v7" stroke="${INK}" stroke-width="1.6"/>`+(i%ev2===0?T(x0+i*c,y0+24,fmt(X.lo+i*X.sq)):""); }
    for(let i=0;i<=Y.n;i++){ const m=Y.num&&i%Y.ev===0; grid+=ln(`M${f1(x0)} ${f1(y0-i*c)}h${f1(w)}`,m); if(m) lab+=T(x0-10,y0-i*c+5,fmt(Y.lo+i*Y.sq),{a:"end"}); }
    cv.font="700 16px InterSupSub,Inter,Arial,sans-serif"; const tw=cv.measureText(ttl(q.x)).width/2+5; lab+=T(clamp(x0+w/2,Math.min(tw,W/2),Math.max(W/2,W-tw)),H-14,ttl(q.x),{fs:16,w:700,c:INK})+(sm?T(8,24,ttl(q.y),{fs:16,w:700,c:INK,a:"start"}):T(x0-(Y.num?62:20),y0-h/2,ttl(q.y),{fs:16,w:700,c:INK,r:1}));
    const Q=P(), good=R&&R.ok||q.model, L=line(Q).map(px), row=k=>R&&R.rows.find(r=>r.k===k);
    if(ti&&R&&!q.model&&row("shape").ok&&row("steep").ok) under=`<path d="${dstr(sample(q.f,X.lo,X.hi,1000).map(z=>px(u(z))))}" fill="none" stroke="${TRUE}" stroke-width="3" stroke-linejoin="round"/>`;
    const attr='fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
    if(L.length>1){ if(ti){ const no=R&&R.rows.some(r=>/ends|steep|shape/.test(r.k)&&!r.ok); b+=`<path d="${dstr(L)}" ${attr} stroke="${no?BAD:MINE}"/>`; }
      else { const E=good&&q.names&&only!=="names"?phases(Q):null; b+=E?E.map(([z,k],i)=>{ const [a,e]=z.map(px); if(k.length<2) return `<path d="${dstr([a,e])}" ${attr} stroke="${COL[k]}"/>`; return `<linearGradient id="${id}h${i}" gradientUnits="userSpaceOnUse" x1="${f1(a[0])}" y1="0" x2="${f1(e[0])}" y2="0"><stop offset="0" stop-color="${COL[k[0]]}"/><stop offset="1" stop-color="${COL[k[1]]}"/></linearGradient><path d="${dstr([a,e])}" ${attr} stroke="url(#${id}h${i})"/>`; }).join(""):`<path d="${dstr(L)}" ${attr} stroke="${MINE}"/>`+(R?[...new Set(R.bad)].map(i=>`<path d="${dstr([L[i],L[i+1]])}" ${attr} stroke="${BAD}"/>`).join(""):""); } }
    if(hold&&hold.k==="ink"&&hold.Q&&hold.Q.length>1) b+=`<path d="${dstr((ti?hold.Q:hold.Q).map(px))}" ${attr} stroke="${MINE}"/>`;
    const hot=hold&&hold.moved&&/corner|part/.test(hold.k)?hold:aim>=0?{k:"part",i:aim}:hover||sel; if(hot&&!(R&&R.ok&&ti)&&hot.i<Q.length){ if(hot.k==="corner"){ const z=px(Q[hot.i]); b+=`<circle cx="${f1(z[0])}" cy="${f1(z[1])}" r="13" fill="#40bad2" fill-opacity=".35"/>`; } else if(Q[hot.i+1]) b=`<path d="${dstr([Q[hot.i],Q[hot.i+1]].map(px))}" fill="none" stroke="#40bad2" stroke-opacity=".4" stroke-width="16" stroke-linecap="round"/>`+b; }
    /* the next part follows the mouse */
    const h0=cur||(over&&!hold&&!pick?over:null), last=Q[Q.length-1]; let top2="";
    if(h0&&!ti&&pen&&last&&h0[0]>last[0]+.3&&nearC(h0,18)<0&&nearS(h0,12)<0) top2+=`<path d="${dstr([last,endAt(last,h0)].map(px))}" fill="none" stroke="${MINE}" stroke-opacity=".45" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 8"/>`;
    if(!q.model&&!(R&&R.ok)) Q.concat(hold&&hold.k==="ink"&&hold.Q&&!ti?hold.Q:[]).forEach(z=>{ const [x,y]=px(z); top2+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="${ti?5:6}" fill="${ti?"#fff":MINE}" stroke="${ti?MINE:INK}" stroke-width="${ti?2:1.5}"/>`; });
    if(h0&&(ti||pen||cur)&&nearC(h0,13)<0&&!(ti&&Q.length>1&&!cur)){ const [x,y]=px(h0); top2=`<path d="M${f1(x0)} ${f1(y)}H${f1(x)}V${f1(y0)}" fill="none" stroke="${ACT}" stroke-width="1.6" stroke-dasharray="5 4"/>`+top2+(Q.length>1&&ti&&!cur?"":`<circle cx="${f1(x)}" cy="${f1(y)}" r="6" fill="${MINE}" fill-opacity="${cur?0:.35}" stroke="${MINE}" stroke-width="${cur?2.5:1.2}"/>`); }
    if(hold&&hold.at){ const [x,y]=px(hold.at); top2=`<path d="M${f1(x0)} ${f1(y)}H${f1(x)}V${f1(y0)}" fill="none" stroke="${ACT}" stroke-width="1.6" stroke-dasharray="5 4"/>`+top2; }
    if(hold&&hold.at&&!ti&&hold.moved){ const v=un(hold.at), rd=(o,z)=>(Math.round(z/(o.sq/10))*(o.sq/10)).toFixed(o.sq<1?1:0).replace("-","−"), j=hold.i2||hold.i, tx=only?`This part: ${amount(v[0]-s.p[j-1][0],X,q)}`:`${X.num?rd(X,v[0])+" "+q.x.unit+", ":""}${rd(Y,v[1])} ${q.y.unit}`, [x,y]=px(hold.at); cv.font="600 14px InterSupSub,Inter,Arial,sans-serif"; const w=cv.measureText(tx).width+12, lx=clamp(x-w-12,x0+2,W-w-2), ly=clamp(y-34,2,y0-26); top2+=`<rect x="${f1(lx)}" y="${f1(ly)}" width="${f1(w)}" height="24" rx="6" fill="${ACT}"/>`+T(lx+w/2,ly+17,tx,{c:"#fff"}); }
    /* names and marks */
    let lead="", ties="", words=""; Tags=place(L);
    Tags.forEach(t=>{ if(t.dot) top2+=`<circle cx="${f1(t.dot[0])}" cy="${f1(t.dot[1])}" r="6" fill="${R&&R.wrong.includes(t.k)?BAD:MINE}" stroke="${INK}" stroke-width="1.5"/>`; if(t.line) lead+=`<path d="${dstr(t.line)}" stroke="${INK}" stroke-width="1.5" fill="none"/>`; if(t.tie) ties+=`<circle cx="${f1(t.tie[0])}" cy="${f1(t.tie[1])}" r="4" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`; words+=T(t.x+t.w/2,t.y+t.h/2+5,cards[t.c],{fs:sm?14:16,c:INK}); });
    const axes=`<path d="M${f1(x0)} ${top}V${f1(y0)}H${f1(x0+w)}" fill="none" stroke="${INK}" stroke-width="1.75"/>`;
    let mag=""; if(hold&&hold.touch&&hold.at&&hold.k!=="ink"){ const [hx,hy]=px(hold.at), r=48, z=2.4, mx=clamp(hx,r+4,W-r-4), my=hy-r-52>-30?hy-r-52:hy+r+60; mag=`<clipPath id="${id}c"><circle cx="${f1(mx)}" cy="${f1(my)}" r="${r}"/></clipPath><circle cx="${f1(mx)}" cy="${f1(my)}" r="${r}" fill="#fff"/><g clip-path="url(#${id}c)"><use href="#${id}g" transform="translate(${f1(mx-hx*z)} ${f1(my-hy*z)}) scale(${z})"/></g><circle cx="${f1(mx)}" cy="${f1(my)}" r="${r}" fill="none" stroke="${INK}" stroke-width="2.4"/>`; }
    svg.innerHTML=`<g id="${id}g">${grid}${axes}${under}${lead}${b}${ties}${top2}</g>${lab}<g data-ov="ok" pointer-events="none">${mag}</g>`;
    fig=()=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${f1(H)}">${grid}${axes}${under}${lead}${b}${ties}${Tags.filter(t=>t.dot).map(t=>`<circle cx="${f1(t.dot[0])}" cy="${f1(t.dot[1])}" r="6" fill="${MINE}" stroke="${INK}" stroke-width="1.5"/>`).join("")}${lab}${words}</svg>`;
    if(!fly){ const E=[...tags.children]; Tags.forEach((t,k)=>{ let e=E[k]; if(!e){ e=document.createElement("button"); e.type="button"; e.dataset.tok=""; e.className="gb-tag"; tags.append(e); } e.dataset.k=t.k; e.textContent=cards[t.c]; e.style.left=f1(t.x)+"px"; e.style.top=f1(t.y)+"px"; e.classList.toggle("gb-bad",!!R&&R.wrong.includes(t.k)); e.setAttribute("aria-label",`${cards[t.c]}. ${ti?"On your curve":"On part "+(t.i+1)}. Press Delete to take it off.`); if(q.model) e.tabIndex=-1; }); E.slice(Tags.length).forEach(e=>e.remove()); }
    $$("[data-c]").forEach(e=>{ const c=+e.dataset.c, gone=!q.many&&s.lab.some(l=>l.c===c); e.classList.toggle("gone",gone); e.disabled=gone; e.setAttribute("aria-pressed",pick===c); });
    $("undo").disabled=!past.length; $("redo").disabled=!next.length; $("bin").disabled=snap()===JSON.stringify(start()); $("save").disabled=s.p.length<2; paper.classList.toggle("draw",!q.model&&(ti||pen)); pill(); if(!still) $("msg").innerHTML=tapped(idle()); tall();
    if(q.onChange&&!hold){ const w=value(), v=JSON.stringify(Object.assign({},w,{min:0})); if(v!==told){ const go=told!==null; told=v; if(go) q.onChange(w); } } }
  /* which phase each part has, once the curve is right */
  function phases(Q){ const cool=q.curve==="cool", o=[]; let F=cool?"g":"s"; const nx=cool?{g:"l",l:"s"}:{s:"l",l:"g"}, dn=(a,b)=>Math.abs(b[1]-a[1])<=FLAT; for(let i=1;i<Q.length;i++){ const l=o[o.length-1], fl=dn(Q[i-1],Q[i]); if(l&&l[2]===fl){ l[0][1]=Q[i]; continue; } if(l&&l[2]) F=nx[F]; o.push([[Q[i-1],Q[i]],fl?F+nx[F]:F,fl]); } if(cool||o[0][2]===false) return o; return o; }
  /* a free place for every name, next to its part and off the curve */
  function place(L){ const {W,x0,y0,c,sm}=g, th=sm?24:28, LEAD=sm?14:18, pad=sm?11:15; let out=[], sum=0; cv.font=`600 ${sm?14:16}px InterSupSub,Inter,Arial,sans-serif`; if(L.length<2) return out; const top=y0-Y.n*c, right=x0+X.n*c, D=[]; for(let i=1;i<L.length;i++){ const n=Math.ceil(hyp(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1])/5)||1; for(let k=0;k<=n;k++) D.push([L[i-1][0]+(L[i][0]-L[i-1][0])*k/n,L[i-1][1]+(L[i][1]-L[i-1][1])*k/n,i-1]); }
    const dots=ti?s.lab.map(l=>px(u(l.at))):[], cost=(x,y,w,own)=>{ let v=0, d0=1e9, d1=1e9; if(!ti){ D.forEach(p=>{ const d=hyp(Math.max(x-p[0],0,p[0]-x-w),Math.max(y-p[1],0,p[1]-y-th)); if(p[2]===own) d0=Math.min(d0,d); else d1=Math.min(d1,d); }); if(d1<d0+10) v+=(d0+10-d1)*4; } if(x<x0+2) v+=(x0+2-x)*8; if(x+w>right+(sm?10:24)) v+=(x+w-right-(sm?10:24))*8; if(y<top-6) v+=(top-6-y)*8; if(y+th>y0-3) v+=(y+th-y0+3)*8; D.forEach(p=>{ if(p[0]>x-4&&p[0]<x+w+4&&p[1]>y-3&&p[1]<y+th+3) v+=60; }); dots.forEach(p=>{ if(p[0]>x-9&&p[0]<x+w+9&&p[1]>y-9&&p[1]<y+th+9) v+=80; }); out.forEach(o=>{ if(x<o.x+o.w+3&&x+w+3>o.x&&y<o.y+th+3&&y+th+3>o.y) v+=400; if(!ti&&hits(o.line,x,y,w)) v+=200; }); return v; };
    const hits=(l,x,y,w)=>!!l&&[0,.25,.5,.75,1].some(f=>{ const X1=l[0][0]+(l[1][0]-l[0][0])*f, Y1=l[0][1]+(l[1][1]-l[0][1])*f; return X1>x-2&&X1<x+w+2&&Y1>y-2&&Y1<y+th+2; });
    /* a line from a name should not run over another part of the curve or another name */
    const over=(a,z,i)=>(D.some(p=>p[2]!==i&&seg(p,a,z)<5)?45:0)+(out.some(o=>hits([a,z],o.x,o.y,o.w))?200:0);
    const all=L2=>{ out=[]; sum=0; L2.forEach(([l,k])=>{ const w=cv.measureText(cards[l.c]).width+pad, A=ti?[px(u(l.at))]:[.5,.4,.6,.3,.7,.2,.8].map(t=>[L[l.i][0]+(L[l.i+1][0]-L[l.i][0])*t,L[l.i][1]+(L[l.i+1][1]-L[l.i][1])*t]); let b=null;
      if(!ti) A.forEach((a,ai)=>{ /* every line from a name is the same length, unless there is no room for it */
        for(let r=LEAD;r<130;r+=6) for(let d=0;d<8;d++){ const t=[-90,180,0,90,-135,-45,45,135][d]*Math.PI/180, co=Math.cos(t), si=Math.sin(t), side=(v,s)=>Math.abs(v)<.01?-s/2:v>0?0:-s, x=a[0]+co*r+side(co,w), y=a[1]+si*r+side(si,th), base=(r-LEAD)*3+ai*2+d*.8; if(b&&base>=b.v) continue; let v=base+cost(x,y,w,l.i); if(!b||v<b.v){ v+=over(a,[a[0]+co*(r+4),a[1]+si*(r+4)],l.i); if(!b||v<b.v) b={v,x,y,a,r}; } } });
      else A.forEach((a,ai)=>{ for(let r=12;r<130;r+=9) for(let d=0;d<8;d++){ const t=[-90,180,0,90,-135,-45,45,135][d]*Math.PI/180, co=Math.cos(t), si=Math.sin(t), x=a[0]+co*(r+w/2*Math.min(1,Math.abs(co)*1.3))-w/2, y=a[1]+si*(r+th/2)-th/2, v=cost(x,y,w,l.i)+r*1.4+ai*4+d*.8; if(!b||v<b.v) b={v,x,y,a,r}; } });
      const o={k,c:l.c,i:l.i,x:b.x,y:b.y,w,h:th}; if(ti) o.dot=A[0]; if(!ti||b.r>24){ const e=[clamp(b.a[0],b.x+4,b.x+w-4),clamp(b.a[1],b.y+2,b.y+th-2)]; o.line=[b.a,e]; if(!ti) o.tie=b.a; } sum+=b.v; out.push(o); }); return {out,sum}; };
    /* the names are placed in a few different orders, and the clearest result is used */
    const S=s.lab.map((l,k)=>[l,k]), up=S.slice().sort((a,b)=>a[0].i-b[0].i), flat=([l])=>Math.abs(L[l.i][1]-L[l.i+1][1])<1;
    return (ti?[S]:[up,up.slice().reverse(),up.filter(flat).concat(up.filter(q=>!flat(q)))]).map(all).sort((a,b)=>a.sum-b.sum)[0].out.sort((a,b)=>a.k-b.k); }

  /* ---- drawing and moving ---- */
  const reach=touch=>touch?28:ti?13:22, level=(a,b)=>Math.abs(a[1]-b[1])<.02;
  /* One corner goes to z, and the others stay. A corner that reaches the next one pushes it along, so a part can always be made longer */
  /* only the length of the part before corner i changes. The rest of the curve moves along */
  const slide=(Q0,i,x)=>{ const n=Q0.length, d=clamp(x,Q0[i-1][0]+.3,X.n-(Q0[n-1][0]-Q0[i][0]))-Q0[i][0]; return Q0.map((c,k)=>k<i?c.slice():[c[0]+d,c[1]]); };
  const shift=(Q0,i,z)=>{ const Q=Q0.map(c=>c.slice()), n=Q.length, m=.3; let [x,y]=z; const v=[Q[i-1],Q[i+1]].filter(Boolean).sort((a,b)=>Math.abs(a[1]-y)-Math.abs(b[1]-y))[0]; y=v&&Math.abs(v[1]-y)<.3?v[1]:line1(y);
    x=clamp(x,i?Q[i-1][0]+m:0,X.n-m*(n-1-i)); if(!i&&x<.8) x=0; Q[i]=[x,y]; for(let k=i+1;k<n;k++) if(Q[k][0]<Q[k-1][0]+m) Q[k][0]=Q[k-1][0]+m; return Q; };
  const at=e=>{ const r=svg.getBoundingClientRect(); return sqr([(e.clientX-r.left)*g.W/r.width,(e.clientY-r.top)*g.H/r.height]); };
  /* the first corner snaps to the axis, and a corner that is almost level with its neighbor snaps level */
  const edge=p=>{ p=lim(p); return [p[0]<.8?0:ti&&p[0]>X.n-.8?X.n:p[0],p[1]]; }, FAR="Each part starts where the last one ended. Click farther to the right.";
  const addC=p=>{ const Q=P(), l=Q[Q.length-1]; p=lim(p); if(!l) return setP([edge(p)]),""; if(!ti&&hyp(p[0]-l[0],p[1]-l[1])<1) return ""; if(ti){ if(Q.some(k=>Math.abs(k[0]-p[0])<.3)) return "Choose a place farther to the left or right."; Q.push(edge(p)); Q.sort((a,b)=>a[0]-b[0]); setP(Q); return ""; } if(p[0]<l[0]+.3) return FAR; if(Q.length>11) return "The curve has too many parts. Click a part to remove it."; join(Q,endAt(l,p)); return ""; };
  const join=(Q,z)=>{ const n=Q.length, a=Q[n-2], l=Q[n-1], w=(b,c)=>Math.abs(c[1]-b[1])<.02?0:Math.sign(c[1]-b[1]); if(a&&!w(a,l)&&!w(l,z)) Q=Q.slice(0,-1); setP(Q.concat([z])); };
  /* A part is one straight line that ends at the pointer. The only help is a small pull to level (about 8 pixels) and to a grid line (3 pixels) */
  const endAt=(a,p)=>{ p=lim(p); return [clamp(Math.max(p[0],a[0]+.3),0,X.n),Math.abs(p[1]-a[1])<.3?a[1]:line1(p[1])]; };
  const inkOf=h=>{ if(ti){ const F=forward(h.L,.12); F[0]=edge(F[0]); let e=.1, Q=thin(F,e); while(Q.length>10&&e<1) Q=thin(F,e*=1.25); Q[Q.length-1]=edge(Q[Q.length-1]); return Q; } return h.from?[h.from,endAt(h.from,h.end2||h.L[0])]:[edge(h.L[0]),endAt(edge(h.L[0]),h.end2||h.L[0])]; };
  svg.addEventListener("pointerdown",e=>{ if(e.button||e.ctrlKey||hold||!g||q.model) return; const p=at(e), touch=e.pointerType!=="mouse", r=reach(touch); if(!inside(p,r/g.c)) return; e.preventDefault(); paper.classList.add("byhand"); paper.focus({preventScroll:true}); over=null; cur=null; if(pick!==null) return drop(pick,p,null);
    try{ svg.setPointerCapture(e.pointerId); }catch(_){} hold={touch,was:snap(),p0:p}; const Q=P(), i0=nearC(p,ti?18:22), i=i0<0&&touch&&!ti&&nearS(p,12)>=0?-1:i0<0||ti?nearC(p,r):i0, n=Q.length, end=!ti&&n===1&&!i, k=i<0&&!ti?nearS(p,touch?18:12):-1; hover=null; if(only&&(only==="names"||i<1&&(k<1||Math.abs(Q[k][1]-Q[k+1][1])<.02))){ hold=null; return draw(); }
    if(i>=0&&!end) Object.assign(hold,{k:"corner",i,Q,d:[Q[i][0]-p[0],Q[i][1]-p[1]],at:Q[i]});
    else if(k>=0) Object.assign(hold,{k:"part",i:k,Q,at:null});
    else if(ti&&n>1&&toPath(p,line())<(touch?14:9)/g.c&&n<14){ const z=onto(p).z; if(Q.every(m=>Math.abs(m[0]-z[0])>.25)){ Q.push(z); Q.sort((a,b)=>a[0]-b[0]); setP(Q); Object.assign(hold,{k:"corner",i:Q.indexOf(z),d:[z[0]-p[0],z[1]-p[1]],at:z}); } else hold.k="none"; }
    else if(!ti&&!pen){ hold.k="none"; hold.sel=!!sel; } else Object.assign(hold,{k:"ink",from:!ti&&n?Q[n-1]:null,L:[lim(p)],end}); if(hold.k!=="none") sel=null; draw(); });
  svg.addEventListener("pointermove",e=>{ if(!g) return; const p=at(e); if(!hold){ if(e.pointerType==="mouse"&&ring.hidden&&!q.model){ const o=inside(p,.2)?lim(p):null, i=pick===null&&inside(p,.6)?nearC(p,reach(false)):-1, k=i<0&&!ti&&pick===null&&inside(p,.4)?nearS(p,12):-1, v=only==="names"||only&&(i===0||i<0&&(k<1||level(P()[k],P()[k+1])))?null:i>=0?{k:"corner",i}:k>=0?{k:"part",i:k}:null, was=JSON.stringify(hover); hover=v; svg.style.cursor=!v?"":only?"ew-resize":v.k==="corner"?(!ti&&s.p.length===1?"crosshair":"grab"):level(P()[k],P()[k+1])?"ns-resize":"ew-resize"; if(o||over||JSON.stringify(v)!==was){ over=v?null:o; draw(); } } return; }
    const h=hold, Q=P(); if(!h.moved&&hyp(p[0]-h.p0[0],p[1]-h.p0[1])*g.c>(h.touch?7:4)){ h.moved=1; if(h.k!=="none") changed(); } if(!h.moved) return;
    if(h.k==="corner"){ h.off=!only&&!inside(p,(h.touch?40:34)/g.c); const z=lim([p[0]+h.d[0],p[1]+h.d[1]]);
      if(ti){ if(h.i>0) z[0]=Math.max(z[0],Q[h.i-1][0]+.15); if(h.i<Q.length-1) z[0]=Math.min(z[0],Q[h.i+1][0]-.15); if(h.i===0&&z[0]<.8) z[0]=0; s.p[h.i]=un(z); h.at=z; }
      else { setP(only?slide(h.Q,h.i,z[0]):shift(h.Q,h.i,z)); h.at=P()[h.i]; } say(h.off?`Let go to remove this ${ti?"point":"corner"}.`:""); }
    else if(h.k==="part"){ const i=h.i, a=h.Q[i], b=h.Q[i+1];
      if(level(a,b)){ const y=line1(clamp(a[1]+p[1]-h.p0[1],0,Y.n)); setP(h.Q.map((c,k)=>k===i||k===i+1?[c[0],y]:c)); h.at=[b[0],y]; }
      else if(only){ setP(slide(h.Q,i,a[0]+p[0]-h.p0[0])); h.at=P()[i]; h.i2=i; }
      else { let d=p[0]-h.p0[0]; const lo=i?h.Q[i-1][0]+.5:0, w=b[0]-a[0]; if(i){ const x=clamp(a[0]+d,lo,X.n-.5*(h.Q.length-2-i)-w); setP(shift(h.Q.map((c,k)=>k===i?[x,c[1]]:c),i+1,[x+w,b[1]])); } else setP(shift(h.Q,1,[b[0]+d,b[1]])); h.at=P()[i+1]; } }
    else if(h.k==="ink"){ const l=h.L[h.L.length-1], z=lim(p); if(hyp(z[0]-l[0],z[1]-l[1])*g.c>2) h.L.push(z); h.end2=z; h.Q=ti?forward(h.L,.02):inkOf(h); h.at=z; }
    draw(); });
  svg.addEventListener("pointerleave",()=>{ if(over||hover){ over=hover=null; draw(); } });
  const up=()=>{ if(!hold) return; const h=hold; hold=null; let m="", c=""; if(h.k==="corner"&&h.off) cut(h.i);
    else if(!ti&&!h.moved&&(h.k==="corner"||h.k==="part")){ if(only) return draw(); if(pen&&h.k==="corner"&&h.i===s.p.length-1) finish(); else choose(h.k,h.i); return; }
    else if(h.k==="none"){ sel=null; say(!ti&&(h.moved||!h.sel)&&!pen&&!(R&&R.ok)?"The curve is finished. To add a part, click its last corner and then the plus.":""); draw(); return; }
    else if(h.k==="ink"){ if(!h.moved){ changed(); if(!h.end){ m=addC(h.L[0]); c=m?"bad":""; } } else { const Q=inkOf(h), old=P(); if(ti){ if(Q[Q.length-1][0]-Q[0][0]<4){ m="Draw from left to right, across the whole graph."; c="bad"; } else setP(Q); } else if(!h.from) setP(hyp(Q[1][0]-Q[0][0],Q[1][1]-Q[0][1])<.5?Q.slice(0,1):Q); else join(old,Q[1]); } }
    if(snap()!==h.was){ stay(); keep(h.was); } say(m,c); draw(); };
  /* A click chooses a corner or a part and shows what can be done with it. The check mark ends the drawing, so later clicks add nothing */
  const choose=(k,i)=>{ const same=sel&&sel.k===k&&sel.i===i; sel=same?null:{k,i}; say(same?"":k==="part"?"Remove this part, or add a corner to split it.":"Remove this corner, or drag it to another place."); draw(); };
  const finish=()=>{ pen=false; sel=null; over=null; say(""); draw(); };
  const act={ bin:()=>{ const {k,i}=sel; save(); changed(); sel=null; k==="part"?cutPart(i):cut(i); if(fresh()) pen=true; say(""); draw(); },
    split:()=>{ const i=sel.i, Q=P(), z=[(Q[i][0]+Q[i+1][0])/2,(Q[i][1]+Q[i+1][1])/2]; save(); changed(); s.p.splice(i+1,0,un(z)); s.lab=s.lab.map(l=>l.i>i?{c:l.c,i:l.i+1}:l); sel=null; say("This part has a new corner. Drag it into place."); draw(); },
    more:()=>{ sel=null; pen=true; say(""); draw(); }, chk:finish };
  function pill(){ const e=$("pill"), n=s.p.length, end=!ti&&pen&&n>1&&!hold, i=sel?sel.i:n-1; if(sel&&(sel.k==="part"?i>n-2:i>n-1)) sel=null; if(q.model||only||hold||fly||!sel&&!end||ti){ e.hidden=true; e.dataset.k=""; return; }
    const B=!sel?[["chk","Finish the curve","chk"]]:sel.k==="part"?[["bin","Remove this part","bin"],["split","Add a corner","plus"]]:[["bin","Remove this corner","bin"]].concat(i===n-1&&!pen?[["more","Add another part","plus"]]:[]), key=JSON.stringify(B);
    if(e.dataset.k!==key){ e.dataset.k=key; e.innerHTML=B.map(([k,n,c])=>`<button type="button" data-tok data-a="${k}" aria-label="${n}" title="${n}">${c==="plus"?PLUS:ICON[c]}</button>`).join(""); }
    const Q=P(), z=px(sel&&sel.k==="part"?[(Q[i][0]+Q[i+1][0])/2,(Q[i][1]+Q[i+1][1])/2]:Q[i]), w=B.length*40+8, up=q.curve!=="cool"; e.hidden=false; let x, y; { const C=line(Q).map(px), W2=w+4, H2=46, spots=[]; for(const d of [22,40,62]) for(const [a,b] of up?[[-1,-1],[0,-1],[1,1],[0,1],[1,-1],[-1,1]]:[[1,-1],[0,-1],[-1,1],[0,1],[-1,-1],[1,1]]) spots.push([clamp(z[0]+a*d+(a-1)*w/2,2,g.W-w-2),clamp(z[1]+b*d+(b-1)*23,2,g.H-50)]);
      const bad=([a,b])=>{ let v=0; C.forEach(c=>{ if(c[0]>a-24&&c[0]<a+W2+24&&c[1]>b-24&&c[1]<b+H2+24) v+=5; }); for(let k=1;k<C.length;k++) for(let f=0;f<=1;f+=.05){ const X1=C[k-1][0]+(C[k][0]-C[k-1][0])*f, Y1=C[k-1][1]+(C[k][1]-C[k-1][1])*f; if(X1>a-4&&X1<a+W2&&Y1>b-4&&Y1<b+H2) v++; } Tags.forEach(q=>{ if(q.x<a+w&&q.x+q.w>a&&q.y<b+H2&&q.y+q.h>b) v+=4; }); return v; };
      [x,y]=spots.map((c,k)=>[c,bad(c)+k*.01]).sort((a,b)=>a[1]-b[1])[0][0]; } e.style.left=f1(clamp(x,2,g.W-w-2))+"px"; e.style.top=f1(clamp(y,2,g.H-50))+"px"; }
  $("pill").addEventListener("click",e=>{ const b=e.target.closest("[data-a]"); if(!b) return; act[b.dataset.a](); paper.focus({preventScroll:true}); });
  svg.addEventListener("pointerup",up); svg.addEventListener("pointercancel",()=>{ if(hold){ const w=hold.was; hold=null; load(w); } });

  /* ---- names: drag a card onto the curve, or click it and then click the curve ---- */
  const where=p=>{ if(s.p.length<2) return null; if(ti){ const o=onto(p); return o&&o.d*g.c<70?{at:un(o.z)}:null; } const i=nearS(p,90); return i<0?null:{i}; };
  function drop(c,p,k){ const w=where(p); pick=null; if(!w){ if(k!==null){ save(); changed(); s.lab.splice(k,1); say(""); } else say(s.p.length<2?"Draw the curve first. Then drag the names onto it.":"Let go of the card on your curve.",s.p.length<2?"ask":""); return draw(); }
    save(); changed(); pen=false; sel=null; if(k!==null) s.lab.splice(k,1); if(!ti) s.lab=s.lab.filter(l=>l.i!==w.i&&(q.many||l.c!==c)); else s.lab=s.lab.filter(l=>l.c!==c); s.lab.push(Object.assign({c},w)); say(""); draw(); }
  const lift=(e,c,k,ev)=>{ if(ev.button||q.model||hold||fly) return; ev.preventDefault(); const from=[ev.clientX,ev.clientY]; let moved=false; try{ e.setPointerCapture(ev.pointerId); }catch(_){}
    const mv=v=>{ if(!moved&&hyp(v.clientX-from[0],v.clientY-from[1])>6){ moved=true; pick=null; fly=document.createElement("div"); fly.className="gb-chip fly"; fly.textContent=cards[c]; box.append(fly); box.classList.add("drag"); if(k!==null) e.classList.add("up"); } if(!moved) return; fly.style.left=v.clientX+"px"; fly.style.top=v.clientY+"px"; if(!ti){ const p=at(v), w=inside(p,2)?where(p):null, a=w?w.i:-1; if(a!==aim){ aim=a; draw(); } } const b=svg.getBoundingClientRect(); if(v.clientY>innerHeight-60&&b.bottom>innerHeight) scrollBy(0,12); else if(v.clientY<90&&b.top<60) scrollBy(0,-12); };
    const off=()=>{ e.removeEventListener("pointermove",mv); e.removeEventListener("pointerup",done); e.removeEventListener("pointercancel",stop); aim=-1; if(fly) fly.remove(); fly=null; box.classList.remove("drag"); e.classList.remove("up"); }, stop=()=>{ off(); draw(); }, done=v=>{ off(); if(moved){ e._drag=1; setTimeout(()=>e._drag=0,0); const p=at(v); drop(c,inside(p,2)?p:[-99,-99],k); } else if(k!==null&&!q.many&&!ti){ pick=c; /* a tap on a placed name picks it up, like a card in the tray */ say("Now click a part of your curve."); draw(); } };
    e.addEventListener("pointermove",mv); e.addEventListener("pointerup",done); e.addEventListener("pointercancel",stop); };
  $$("[data-c]").forEach(e=>{ const c=+e.dataset.c; e.addEventListener("pointerdown",ev=>{ if(!e.disabled) lift(e,c,null,ev); }); e.addEventListener("click",()=>{ if(e._drag) return; if(s.p.length<2) return say("Draw the curve first. Then drag the names onto it.","ask"); pick=pick===c?null:c; say(pick===null?"":ti?"Now click a place on your curve.":"Now click a part of your curve."); draw(); }); });
  tags.addEventListener("pointerdown",ev=>{ const e=ev.target.closest(".gb-tag"); if(!e) return; const k=+e.dataset.k; if(pick!==null){ ev.preventDefault(); return drop(pick,at(ev),null); } lift(e,s.lab[k].c,k,ev); });
  const off=k=>{ save(); changed(); const n=cards[s.lab[k].c]; s.lab.splice(k,1); draw(); say(`“${n}” is off the curve.`); };
  tags.addEventListener("keydown",e=>{ const t=e.target.closest(".gb-tag"); if(t&&(e.key==="Delete"||e.key==="Backspace")){ e.preventDefault(); off(+t.dataset.k); paper.focus({preventScroll:true}); } });

  /* ---- keys, undo and clear ---- */
  paper.addEventListener("keydown",e=>{ paper.classList.remove("byhand"); if(e.target!==paper||q.model) return; if(!only&&sel&&(e.key==="Delete"||e.key==="Backspace")){ e.preventDefault(); return act.bin(); } if(e.key==="ContextMenu"||e.key==="F10"&&e.shiftKey){ e.preventDefault(); return openRing(cur||[X.n/2,Y.n/2],1); } if(only==="lengths"&&/^(ArrowLeft|ArrowRight|Enter)$/.test(e.key)){ e.preventDefault(); let i=sel?sel.i:1; if(e.key==="Enter") i=sel?i%(s.p.length-1)+1:1; else { save(); changed(); const Q=P(); setP(slide(Q,i,Q[i][0]+(e.key==="ArrowLeft"?-1:1)*(e.shiftKey?1:.2))); } sel={k:"corner",i}; say(`Part ${i} is ${amount(s.p[i][0]-s.p[i-1][0],X,q)} long. Press Enter for the next part.`); return draw(); } if(only&&(pick===null||e.key==="Delete"||e.key==="Backspace")) return;
    const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key], del=e.key==="Delete"||e.key==="Backspace"; if(!m&&!del&&e.key!=="Enter"&&e.key!==" ") return; e.preventDefault();
    if(m){ const d=e.shiftKey?1:.25; cur=lim(cur?[cur[0]+m[0]*d,cur[1]+m[1]*d]:[0,Y.n/2]); if(!pick&&pick!==0) say(""); } else if(cur&&pick!==null) return drop(pick,cur,null); else if(cur){ const i=nearC(cur,g.c*.8), w=snap(); if(del){ if(i>=0) cut(i); if(fresh()) pen=true; } else if(i<0){ const m2=addC(cur); if(m2){ say(m2,"bad"); return draw(); } } if(snap()!==w){ stay(); keep(w); changed(); say(""); } } draw(); });
  paper.addEventListener("blur",()=>{ if(cur&&pick===null){ cur=null; draw(); } });
  host.addEventListener("keydown",e=>{ if((e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key)){ e.preventDefault(); $(e.key.toLowerCase()==="y"||e.shiftKey?"redo":"undo").click(); } if(e.key==="Escape"){ if(!ring.hidden) shut(); else if(sel) sel=null; else if(pen&&s.p.length>1&&!ti) pen=false; if(pick!==null){ pick=null; say(""); } draw(); } });
  const back=(a,b)=>{ if(!a.length) return; sel=null; b.push(snap()); changed(); pick=null; still=""; $("bar").className="gb-bar "; load(a.pop()); say(""); };
  $("undo").addEventListener("click",()=>back(past,next)); $("redo").addEventListener("click",()=>back(next,past));
  $("bin").addEventListener("click",()=>{ if(snap()===JSON.stringify(start())) return; save(); changed(); s=start(); pick=null; sel=null; pen=!q.start; draw(); say(q.start?"This is the curve you started with. Use Undo to bring your work back.":"The curve is gone. Use Undo to bring it back."); });

  /* ---- quick menu ---- */
  const ring=$("ring"), shut=()=>{ ring.hidden=true; ring.innerHTML=""; }, MENU=[["redo","Redo"],["undo","Undo"]].concat(q.check===false?[]:[["chk","Check"]]); let spot=null;
  function openRing(p,keys){ over=null; pick=null; sel=null; const i=nearC(p,14), k2=i<0&&!ti&&!only?nearS(p,12):-1, n=only?"Nothing to remove here":i>=0?`Remove this ${ti?"point":"corner"}`:k2>=0?"Remove this part":"Nothing to remove here"; spot=only?null:i>=0?{k:"corner",i}:k2>=0?{k:"part",i:k2}:null; ring.innerHTML=MENU.map(([k,t],j)=>{ const a=(-90+360*j/MENU.length)*Math.PI/180; return `<button type="button" data-tok role="menuitem" data-q="${k}" style="left:${f1(Math.cos(a)*70)}px;top:${f1(Math.sin(a)*70)}px"${k==="undo"&&!past.length||k==="redo"&&!next.length?" disabled":""} aria-label="${t}" title="${t}">${I[k]}</button>`; }).join("")+`<button type="button" data-tok role="menuitem" class="mid" data-q="${spot?"bin":"x"}" style="left:0;top:0" aria-label="${n}" title="${n}">${spot?I.bin:I.bin.replace("<svg",'<svg style="color:#a3b5bc"')}</button>`;
    const z=px(p); ring.hidden=false; ring.style.left=clamp(z[0],Math.min(110,g.W/2),Math.max(g.W/2,g.W-110))+"px"; ring.style.top=clamp(z[1],110,Math.max(110,g.H-110))+"px"; draw(); if(keys) ring.querySelector("button:not(:disabled)").focus(); }
  ring.addEventListener("click",e=>{ const b=e.target.closest("[data-q]"); if(!b) return; const k=b.dataset.q; shut(); paper.focus({preventScroll:true}); if(k==="bin"){ sel=spot; act.bin(); } else if(k==="x") draw(); else $(k).click(); });
  paper.addEventListener("contextmenu",e=>{ if(q.model) return; e.preventDefault(); if(hold||e.pointerType==="touch"||e.pointerType==="pen"||!g||ring.contains(e.target)||e.button!==2&&!ring.hidden) return; openRing(lim(at(e))); });
  document.addEventListener("pointerdown",e=>{ if(!ring.hidden&&!ring.contains(e.target)) shut(); if((pick!==null||sel)&&!box.contains(e.target)){ sel=null; pick=null; say(""); draw(); } },true);
  K.saver($("save"),()=>fig(),say,"curve.png",()=>A.Notebook.keep("curve",value(),["curve","x","y","know","cards","many","start","only"].reduce((o,k)=>{ if(q[k]!=null) o[k]=q[k]; return o; },{})));

  /* ---- checking ---- */
  if($("chk")) $("chk").addEventListener("click",()=>{ pick=null; sel=null; if(s.p.length>1) pen=false; const r=G.gradeCurve(q,s,3.5/g.c), wrong=r.rows.filter(x=>!x.ok&&!x.todo), todo=r.rows.find(x=>x.todo), now={bad:wrong.map(x=>x.k).join(),lab:s.lab.map(l=>l.c+":"+(l.i===undefined?l.at:l.i)).sort().join(),p:P()};
    /* something is only missing: not a mistake, and not a try */
    if(!wrong.length&&todo){ say(`${A.FB?"Not yet. ":""}${todo.say}`,"ask"); return draw(); }
    R=r; /* the same mistake after a tiny move (under half a square) is still the same try */
    const again=!!tried&&!r.ok&&tried.bad===now.bad&&tried.lab===now.lab&&tried.p.length===now.p.length&&now.p.every((c,i)=>hyp(c[0]-tried.p[i][0],c[1]-tried.p[i][1])<.5); if(!r.ok&&!again){ tries++; tried=now; } if(first===null) first=r.score; const no=wrong[0], cr=`${r.score} of ${r.of} ${r.of===1?"credit":"credits"}.`; say(no?`${cr} ${no.say}${tries>1&&no.look?" "+no.look:""}`:`${cr} ${only==="names"?"Every name is on the right part.":only?"Every part is the right length.":"Every part of your curve is correct."}`,no?"bad":"good"); result(); draw(); if(q.onCheck) q.onCheck({score:r.score,of:r.of,first,rows:r.rows,again}); });
  function result(){ const r=R, e=$("res"), lines=ti&&["shape","steep"].every(k=>r.rows.find(x=>x.k===k).ok); let h=""; e.innerHTML=`<div class="gb-score"><b>${r.score} of ${r.of}</b><span role="img" aria-label="${r.score} of ${r.of} credits">${r.rows.map((_,i)=>`<i${i<r.score?' class="on"':""}></i>`).join("")}</span></div>`+r.rows.map(x=>`<div class="gb-row">${x.ok?ICON.yes:x.todo?`<svg viewBox="0 0 24 24" role="img" aria-label="Not done yet"><circle cx="12" cy="12" r="8" fill="none" stroke="#b26a00" stroke-width="3" stroke-dasharray="4 4"/></svg>`:ICON.no}<b>${x.name}</b>${x.ok?"":`<p>${x.say}</p>`}</div>`).join(""); e.hidden=false; e.classList.remove("old");
    if(lines) h+=`<div class="gb-key"><span><i style="color:${MINE}"></i>Your curve</span><span><i style="color:${TRUE}"></i>Calculated curve</span></div>`; if(r.ok&&r.tip) h+=`<p class="gb-done"><b>Tip:</b> ${r.tip}</p>`; if(r.ok&&q.done) h+=`<p class="gb-done">${q.done}</p>`; $("more").innerHTML=h; $("more").hidden=!h;
    if(!r.ok) answer(); }
  /* after three tries, one correct curve appears below, also after a reload. The student's own curve stays */
  function answer(){ if(q.model||tries<3||!$("model").hidden) return; const m=$("model"), d=document.createElement("div"); m.innerHTML="<b>One correct curve</b>"; m.append(d); m.hidden=false; d.inert=true; G.curve(d,Object.assign({},q,{model:true,bare:true,story:"",check:false,tries:0,onChange:null,onCheck:null})).set(G.curveAnswer(q)); }
  new ResizeObserver(()=>{ if(!hold&&g&&g.W===paper.clientWidth) return; shut(); draw(); }).observe(paper); draw(); answer(); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>{ if(!hold&&!fly) draw(); });
  return { get state(){ return s; }, value, svg:()=>fig?fig():"", set:v=>{ past=[]; next=[]; changed(); still=""; pen=!only&&(v.p||[]).length<2; load(v); }, grade:show=>{ const r=G.gradeCurve(q,value()); if(show){ R=r; draw(); } return r; }, at:(x,y)=>{ const r=svg.getBoundingClientRect(), z=px(u([x,y])); return [r.left+z[0]*r.width/g.W,r.top+z[1]*r.height/g.H]; }, get result(){ return R; } }; };
/* a correct drawing, as plain data */
G.curveAnswer=q=>{ const cards=q.cards||[]; if(q.curve!=="titration") return {p:q.path,lab:(q.names||[]).map((n,i)=>({c:cards.indexOf([].concat(n)[0]),i}))}; const X=axis(q.x), v=[0,.1,.4,.7,.88,.96,.992,1,1.008,1.04,1.12,1.4].map(t=>t*q.ve).concat(X.hi).filter((x,i,a)=>x<=X.hi&&a.indexOf(x)===i); return {p:v.map(x=>[x,q.f(x)]),lab:Object.keys(q.marks||{}).map(n=>({c:cards.indexOf(n),at:q.marks[n].slice(0,2)}))}; };
})();
