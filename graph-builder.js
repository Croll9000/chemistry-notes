/* graph-builder.js: AS.GRAPH, "Graph Builder". Students build a whole graph by hand, and it is graded like a graph on the Regents.
   AS.GRAPH.build(host, q) puts one in any element. Load after site.js. It needs no other setup.
   q = { x:{name,unit}, y:{name,unit}   x is the independent variable
         data:[[x,y],...]               the rows of the table. text:[["2,000","97.8"],...] sets how the numbers are written
         fit:"line"|"inverse"|"exp"|"vapor"|"quad"     the true relationship. Each one is a linear regression on the table (see FITS)
         given:["axes","scale","points"]               parts that are drawn already. They are not graded
         scale:{x:[first,second],y:[first,second]}     the first two labeled lines, needed when the scale is given
         per:{n:1000,say:"1,000 ft"}    states the slope for n units of x (for slopes with many zeros)
         accept:{pt:.3,line:1,fill:.4}  acceptable error, in grid squares. fill = the least part of each axis that the data must cover
         done:"..."                     what the finished graph shows
         onCheck(result) }              called at every check: {score, of, first, rows}
   Acceptable error for points: 0.3 of a grid square, from the New York State chemistry rating guides ("plotting all seven points correctly ± 0.3 grid space", June 2008, question 54).
   Line or curve: every part must be within 1 square of the regression for the table, or of the regression for the points that the student plotted, so one plotting mistake does not cost two credits. */
(function(){
"use strict";
const A=window.AS=window.AS||{}, G=A.GRAPH={ACCEPT:{pt:.3,line:1,fill:.4}};
const N=20, EV=5, INK="#1b2328", MINE="#0070C0", TRUE="#C05600", ACT="#0e5f72", GOOD="#00843c", BAD="#c40000";
const f1=v=>(+v).toFixed(1), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), hyp=Math.hypot;
const num=s=>{ const t=String(s).replace(/[,\s]/g,"").replace(/[−–]/g,"-"); return /^-?(\d+\.?\d*|\.\d+)$/.test(t)?parseFloat(t):NaN; };
const fmt=v=>{ const r=+v.toPrecision(8); return (Math.abs(r)>=1000?r.toLocaleString("en-US",{maximumFractionDigits:6}):String(r)).replace("-","−"); };
const sig=(v,n)=>{ const a=Math.abs(v); if(!a) return "0"; if(a>=1e6||a<.001){ const e=Math.floor(Math.log10(a)); return `${(v/10**e).toFixed(n-1)} × 10<sup>${String(e).replace("-","−")}</sup>`.replace(/^-/,"−"); } const d=Math.max(0,n-1-Math.floor(Math.log10(a))); return (+v.toPrecision(n)).toFixed(d).replace("-","−"); };

/* ---------- regression ---------- */
/* each row is [x, y, weight]. A fit to ln y uses the weight y², so that it is the best fit for y itself and small values do not pull the curve */
const lsq=P=>{ const W=p=>p[2]===undefined?1:p[2], S=f=>P.reduce((t,p)=>t+W(p)*f(p),0), n=S(()=>1), mx=S(p=>p[0])/n, my=S(p=>p[1])/n, m=S(p=>(p[0]-mx)*(p[1]-my))/S(p=>(p[0]-mx)**2); return [m,my-m*mx]; };
const pos=P=>P.every(p=>p[1]>0);
const FITS=G.FITS={
  line:P=>{ const [m,b]=lsq(P); return {m,b,f:x=>m*x+b}; },
  inverse:P=>{ if(P.some(p=>p[0]<=0)) return null; const k=P.reduce((t,p)=>t+p[1]/p[0],0)/P.reduce((t,p)=>t+1/p[0]**2,0); return {k,f:x=>k/x,eq:`y = ${sig(k,3)} ÷ x`}; },
  exp:P=>{ if(!pos(P)) return null; const [m,b]=lsq(P.map(p=>[p[0],Math.log(p[1]),p[1]**2])); return {f:x=>Math.exp(m*x+b)}; },
  /* vapor pressure: ln P is a straight line against 1/T in kelvins */
  vapor:P=>{ if(!pos(P)) return null; const [m,b]=lsq(P.map(p=>[1/(p[0]+273.15),Math.log(p[1]),p[1]**2])); return {f:x=>Math.exp(m/(x+273.15)+b)}; },
  quad:P=>{ const S=k=>P.reduce((t,p)=>t+p[0]**k,0), R=k=>P.reduce((t,p)=>t+p[1]*p[0]**k,0), M=[[S(4),S(3),S(2),R(2)],[S(3),S(2),S(1),R(1)],[S(2),S(1),P.length,R(0)]];
    for(let i=0;i<3;i++){ let p=i; for(let r=i+1;r<3;r++) if(Math.abs(M[r][i])>Math.abs(M[p][i])) p=r; [M[i],M[p]]=[M[p],M[i]]; for(let r=0;r<3;r++) if(r!==i){ const u=M[r][i]/M[i][i]; for(let c=i;c<4;c++) M[r][c]-=u*M[i][c]; } }
    const [a,b,c]=M.map((r,i)=>r[3]/r[i]); return {f:x=>a*x*x+b*x+c}; } };
/* a smooth curve through the handles that never swings past them (monotone cubic) */
const spline=K=>{ const n=K.length; if(n<2) return null; const h=[], d=[], m=[]; for(let i=0;i<n-1;i++){ h[i]=K[i+1][0]-K[i][0]; d[i]=(K[i+1][1]-K[i][1])/h[i]; }
  const end=(h0,h1,d0,d1)=>{ let v=((2*h0+h1)*d0-h0*d1)/(h0+h1); if(v*d0<=0) v=0; else if(d0*d1<=0&&Math.abs(v)>3*Math.abs(d0)) v=3*d0; return v; };
  if(n===2) m[0]=m[1]=d[0]; else { for(let i=1;i<n-1;i++) m[i]=d[i-1]*d[i]<=0?0:(3*(h[i-1]+h[i]))/((2*h[i]+h[i-1])/d[i-1]+(h[i]+2*h[i-1])/d[i]); m[0]=end(h[0],h[1],d[0],d[1]); m[n-1]=end(h[n-2],h[n-3],d[n-2],d[n-3]); }
  return x=>{ let i=0; while(i<n-2&&x>K[i+1][0]) i++; const t=(x-K[i][0])/h[i], u=1-t; return K[i][1]*(1+2*t)*u*u+m[i]*h[i]*t*u*u+K[i+1][1]*t*t*(3-2*t)-m[i+1]*h[i]*t*t*u; }; };
G.spline=spline;
const seg=(p,a,b)=>{ const dx=b[0]-a[0], dy=b[1]-a[1], t=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1),0,1); return hyp(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy); };
const toPath=(p,L)=>{ let d=1e9; for(let i=1;i<L.length;i++) d=Math.min(d,seg(p,L[i-1],L[i])); return d; };
const sample=(f,a,b,n=120)=>Array.from({length:n+1},(_,i)=>{ const x=a+(b-a)*i/n; return [x,f(x)]; });
/* points a fixed distance apart along a path */
const even=(L,n)=>{ const s=[0]; for(let i=1;i<L.length;i++) s[i]=s[i-1]+hyp(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]); const T=s[s.length-1], o=[]; let j=1; for(let k=0;k<n;k++){ const t=T*k/(n-1); while(j<L.length-1&&s[j]<t) j++; const u=clamp((t-s[j-1])/(s[j]-s[j-1]||1),0,1); o.push([L[j-1][0]+(L[j][0]-L[j-1][0])*u,L[j-1][1]+(L[j][1]-L[j-1][1])*u]); } return o; };
/* how far a path bends away from the straight line between its ends */
const bend=L=>Math.max(...L.map(p=>seg(p,L[0],L[L.length-1])));

/* ---------- grading. Everything is measured in grid squares, so it is the same on every screen ----------
   s = {ax:{x,y}, sc:{x:[first,second],y:[...]}, pts:[[x,y]], fit:{t:"line"|"curve",p:[[x,y]]}} in the units of the data */
G.scaleOf=a=>{ const d=a?a[1]-a[0]:NaN; return a&&isFinite(d)&&d>0?{lo:a[0],hi:a[0]+d*N/EV,sq:d/EV,step:d}:null; };
G.grade=function(q,s,min=0){ const D=q.data, tol=Object.assign({},G.ACCEPT,q.accept), given=q.given||[], rows=[], X=G.scaleOf(s.sc.x), Y=G.scaleOf(s.sc.y);
  const u=(x,y)=>[(x-X.lo)/X.sq,(y-Y.lo)/Y.sq], ut=o=>o.unit?" "+o.unit:"", low=o=>o.name.toLowerCase();
  const out={rows,marks:s.pts.map(()=>null),miss:[],best:null}, add=(k,name,ok,say)=>rows.push({k,name,ok,say});
  if(!given.includes("axes")){ const ok=s.ax.x==="x"&&s.ax.y==="y"; add("axes","Axes",ok,ok?`The independent variable, ${low(q.x)}, is on the x-axis.`:!s.ax.x||!s.ax.y?"Drag each variable from the table to an axis.":"The variables are on the wrong axes. The independent variable goes on the x-axis."); }
  if(!given.includes("scale")){ const bad=[], tip=[]; [["x",X,0],["y",Y,1]].forEach(([k,S,i])=>{ if(!S){ bad.push(`Type the first two numbers on the ${k}-axis. The second must be larger.`); return; }
      const v=D.map(r=>r[i]), a=Math.min(...v), b=Math.max(...v), e=S.step*1e-6; if(b>S.hi+e) bad.push(`The ${k}-axis ends at ${fmt(S.hi)}${ut(q[k])}, but the largest value is ${fmt(b)}${ut(q[k])}.`); else if(a<S.lo-e) bad.push(`The ${k}-axis starts at ${fmt(S.lo)}${ut(q[k])}, but the smallest value is ${fmt(a)}${ut(q[k])}.`);
      else if((b-a)/(S.hi-S.lo)<tol.fill-1e-9) bad.push(`The data cover only a small part of the ${k}-axis, so the trend is hard to see. ${a-S.lo>(S.hi-S.lo)*.3?"An axis does not have to start at 0.":"Count by a smaller number."}`);
      else { const m=S.step/10**Math.floor(Math.log10(S.step)+1e-9); if(![1,2,2.5,5].some(t=>Math.abs(m-t)<1e-6)) tip.push(`One square on the ${k}-axis is ${fmt(S.sq)}${ut(q[k])}. Counting by 1, 2, 5 or 10 makes the squares easier to read.`); } });
    add("scale","Scale",!bad.length,bad.length?bad.join(" "):"All of the data fit, and they are spread across the graph."+(tip.length?" "+tip[0]:"")); }
  if(!X||!Y) { if(!given.includes("points")) add("points","Points",false,"The graph needs a scale before points can be plotted."); add("fit","Best fit",false,"The graph needs a scale and points first."); return finish(); }
  /* points: pair each plotted point with a row of the table, closest pairs first */
  const T=D.map(r=>u(...r)), P=s.pts.map(p=>u(...p)), lim=Math.max(tol.pt,min)+1e-6, pairs=[]; P.forEach((p,i)=>T.forEach((t,j)=>pairs.push([Math.max(Math.abs(p[0]-t[0]),Math.abs(p[1]-t[1])),i,j])));
  pairs.sort((a,b)=>a[0]-b[0]); const pi={}, tj={}; pairs.forEach(([d,i,j])=>{ if(i in pi||j in tj) return; pi[i]=j; tj[j]=i; if(d<=lim) out.marks[i]=true; }); const right=out.marks.filter(m=>m).length;
  P.forEach((p,i)=>{ if(!out.marks[i]) out.marks[i]=false; }); out.miss=D.map((_,j)=>j).filter(j=>!(j in tj)||!out.marks[tj[j]]);
  if(!given.includes("points")){ const ok=right===D.length&&P.length===D.length; let say=`All ${D.length} points are within ${tol.pt} of a grid square.`;
    if(!ok){ say=P.length?`${right} of ${D.length} points are correct. `:"";
      const w=out.marks.findIndex(m=>m===false), left=D.length-P.length; const swapped=w>=0&&s.pts.filter((p,i)=>!out.marks[i]&&D.some(r=>Math.abs(p[0]-r[1])<=lim*X.sq&&Math.abs(p[1]-r[0])<=lim*Y.sq)).length>1;
      if(!P.length) say="Plot each row of the table.";
      else if(swapped) say+="Some points have x and y switched. Go across for x first, then up for y.";
      else if(w>=0&&!(w in pi)) say+=`There ${P.length-D.length===1?"is 1 extra point":`are ${P.length-D.length} extra points`}. Plot one point for each row.`;
      else if(w>=0){ const t=T[pi[w]], r=D[pi[w]], dx=P[w][0]-t[0], dy=P[w][1]-t[1], at=`${fmt(r[0])}${ut(q.x)}`;
        if(Math.abs(dx)>3&&Math.abs(dy)>3) say+=`One red point does not match any row. Go across to the ${low(q.x)}, then up to the ${low(q.y)}.`;
        else if(Math.abs(dy)>lim&&Math.abs(dx)<=lim) say+=`The point at ${at} is too ${dy>0?"high":"low"}. One square on the y-axis is ${fmt(Y.sq)}${ut(q.y)}.`;
        else say+=`The point for ${at} is too far to the ${dx>0?"right":"left"}. One square on the x-axis is ${fmt(X.sq)}${ut(q.x)}.`; }
      if(left>0&&P.length&&!swapped) say=say.trimEnd()+` ${left===1?"1 row is":left+" rows are"} not plotted yet.`; }
    add("points","Points",ok,say); }
  /* the line or curve */
  const F=FITS[q.fit||"line"], best=out.best=F(D), a=Math.min(...D.map(r=>r[0])), b=Math.max(...D.map(r=>r[0])), sq=(f,c,d)=>sample(f,c,d).map(p=>u(...p));
  const straight=(q.fit||"line")==="line", word=straight?"line":"curve"; if(!s.fit||s.fit.p.length<2){ add("fit","Best fit",false,"Draw a line or curve of best fit through the points."); return finish(); }
  const K=s.fit.p.map(p=>u(...p)), g=s.fit.t==="line"?(x=>K[0][1]+(K[1][1]-K[0][1])*(x-K[0][0])/(K[1][0]-K[0][0]||1e-9)):spline(K), k0=K[0][0], k1=K[K.length-1][0];
  const judge=f=>{ const B=even(sq(f,a,b),121), ua=u(a,0)[0], ub=u(b,0)[0], x0=Math.max(ua,k0), x1=Math.min(ub,k1); if(x1-x0<.5) return {cover:0,gap:99}; const M=sample(g,x0,x1), In=B.filter(p=>p[0]>=x0-.01&&p[0]<=x1+.01), dd=x=>g(x)-u(0,f(X.lo+x*X.sq))[1];
    return {cover:In.length/B.length,gap:Math.max(...In.map(p=>toPath(p,M)),...M.map(p=>toPath(p,B))),l:dd(x0+(x1-x0)*.05),r:dd(x1-(x1-x0)*.05),bb:bend(B),mb:bend(M),up:B[120][1]-B[0][1]}; };
  let J=judge(best.f), own=null; out.gap=J.gap; const inv=s.pts.length>=Math.max(3,D.length*.7)&&!given.includes("points")&&right<D.length?F(s.pts):null; if(inv){ const j=judge(inv.f); if(j.cover&&j.gap<J.gap){ own=true; J=j; } } out.own=own&&J.gap<=tol.line;
  /* dot to dot: the drawing touches every point even though the points scatter around the trend */
  const off=T.map((t,j)=>Math.abs(u(D[j][0],best.f(D[j][0]))[1]-t[1])), M=sample(g,k0,k1,240), dots=s.fit.t==="curve"&&Math.max(...off)>.4&&P.length>2&&P.every(p=>toPath(p,M)<.25);
  const ok=J.cover>=.85&&J.gap<=tol.line&&!dots; let say;
  if(ok) say=out.own?`Your ${word} follows the points that you plotted. It earns credit even though some points need to be fixed.`:`Your ${word} follows the trend. It stays within ${Math.max(.1,Math.ceil(J.gap*10-1e-6)/10)} of a grid square of the regression ${word}.`;
  else if(J.cover<.85&&(J.gap<=tol.line||!J.cover)) say=`Your ${s.fit.t} is too short. Draw it across the whole range of the data.`;
  else if(dots) say="Your curve goes from dot to dot. A best fit shows the overall trend, so some points can be above it and some below it.";
  else if(!straight&&J.mb<J.bb*.35&&J.bb>1) say="The points bend, so a straight line does not follow them.";
  else if(straight&&J.mb>1) say="The points follow a straight trend. A best-fit line does not go from dot to dot.";
  else if(!straight&&J.mb>J.bb*1.8+1) say="Your curve bends more than the points do. A best-fit curve is smooth and does not go from dot to dot.";
  else if(J.l>0&&J.r>0&&Math.min(J.l,J.r)>.35*Math.max(J.l,J.r)) say=`Your ${s.fit.t} is too high. Most of the points are below it.`;
  else if(J.l<0&&J.r<0&&Math.max(J.l,J.r)<.35*Math.min(J.l,J.r)) say=`Your ${s.fit.t} is too low. Most of the points are above it.`;
  else if(straight) say=`Your line is ${(J.r-J.l)*(J.up<0?-1:1)>0?"too steep":"not steep enough"}. Aim for about the same number of points on each side.`;
  else say="Part of your curve is too far from the points. Drag a handle to bend it toward them.";
  add("fit","Best fit",ok,say); return finish();
  function finish(){ out.score=rows.filter(r=>r.ok).length; out.of=rows.length; return out; } };

/* ---------- styles ---------- */
const CSS=`.gb{--gi:#1b2328;color:var(--gi);font-size:16px;line-height:1.45}
.gb p{margin:0}.gb-story{margin-bottom:12px!important}
.gb-bar{display:flex;flex-wrap:wrap;gap:10px 12px;align-items:center;margin:0 0 12px}.gb-bar .gb-end{margin-left:auto;display:flex;gap:10px}
.gb-seg{display:inline-flex;border:1.5px solid var(--teal-deep,#1f8fa8);border-radius:9px;overflow:hidden}
.gb-seg button{display:inline-flex;gap:8px;align-items:center;min-height:38px;padding:0 14px;border:0;border-left:1.5px solid var(--teal-deep,#1f8fa8);background:#fff;color:${ACT};font-weight:600;font-size:16px;cursor:pointer}
.gb-seg button:first-child{border-left:0}.gb-seg button[aria-pressed=true]{background:var(--teal-deep,#1f8fa8);color:#fff}.gb-seg button:focus-visible{outline-offset:-4px}
.gb-seg svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
.gb-two{display:grid;grid-template-columns:minmax(200px,250px) minmax(0,1fr);gap:18px;align-items:start}
.gb-two.nt{grid-template-columns:minmax(0,1fr)}
.gb table{border-collapse:collapse;width:100%;background:#fff;font-size:16px}.gb th,.gb td{border:1px solid var(--line,#cfdde1);padding:6px 8px;text-align:center;vertical-align:middle}.gb th{background:#eef6f8;color:var(--gi);font-weight:600;line-height:1.25}
.gb-chip{display:block;width:100%;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;font-size:16px;font-weight:600;line-height:1.25;color:${ACT};background:#fff;border:1.5px solid var(--teal-deep,#1f8fa8);border-radius:8px;padding:7px 6px;box-shadow:0 2px 0 rgba(14,95,114,.18)}
.gb-chip[aria-pressed=true]{background:#d5f0f6}.gb-chip.gone{color:var(--gi);background:none;border-color:transparent;box-shadow:none}.gb-chip.fly{position:fixed;z-index:99;width:auto;pointer-events:none;box-shadow:0 8px 20px rgba(0,0,0,.25);transform:translate(-50%,-50%) rotate(-2deg)}
.gb-paper{position:relative;max-width:660px;margin:0 auto;outline-offset:3px}.gb-paper svg.gb-g{display:block;width:100%;touch-action:none;user-select:none;-webkit-user-select:none;overflow:visible}.gb-paper.draw svg.gb-g{cursor:crosshair}
.gb-paper text{font-family:"InterSupSub","Inter",Arial,sans-serif}
.gb .gb-in{position:absolute;height:30px;min-width:0;padding:0;border:1.5px solid #7fa9b5;border-radius:6px;background:#fff;color:var(--gi);font-size:16px;font-weight:600;text-align:center}
.gb-drop{position:absolute;display:flex;align-items:center;justify-content:center;border:1.5px dashed #7b8f97;border-radius:8px;background:#fff;color:#4a5257;font-size:16px;padding:0 6px;cursor:pointer;font-weight:400;line-height:1.2}
.gb-drop.gb-on{border:1.5px solid transparent;background:none;color:var(--gi);font-weight:700}.gb-drop:hover{background:#eef9fb}.gb-drop.gb-on:hover{background:none;border-color:transparent}.gb-drop.y{writing-mode:vertical-rl;transform:rotate(180deg);padding:6px 0}
/* site.js marks clicked buttons with .sel. These buttons show their own state */
.gb .gb-drop.gb-drop.gb-drop.gb-drop.gb-drop.gb-drop.sel{background:#fff!important;border-color:#7b8f97!important;box-shadow:none!important}.gb .gb-drop.gb-drop.gb-drop.gb-drop.gb-drop.gb-drop.gb-on.sel{background:none!important;border-color:transparent!important}.gb .gb-chip.gb-chip.gb-chip.gb-chip.gb-chip.gb-chip.sel{background:#fff!important;border-color:var(--teal-deep,#1f8fa8)!important;box-shadow:0 2px 0 rgba(14,95,114,.18)!important}.gb .gb-chip.gb-chip.gb-chip.gb-chip.gb-chip.gb-chip[aria-pressed=true].sel{background:#d5f0f6!important}.gb .gb-chip.gb-chip.gb-chip.gb-chip.gb-chip.gb-chip.gone.sel{background:none!important;border-color:transparent!important;box-shadow:none!important}
.gb-msg{min-height:24px;margin-top:8px!important}.gb-msg.bad{color:${BAD}}.gb-msg.good{color:${GOOD}}
.gb-res{margin-top:14px;border-top:1px solid var(--line,#cfdde1);padding-top:12px;display:grid;gap:8px}.gb-res[hidden]{display:none}.gb-res.old .gb-row{color:#5f6b72}.gb-res.old .gb-key,.gb-res.old .btn{visibility:hidden}
.gb-row{display:grid;grid-template-columns:24px 74px minmax(0,1fr);gap:10px;align-items:start}.gb-row svg{width:22px;height:22px;margin-top:1px}.gb-row b{font-weight:700}
.gb-key{display:flex;flex-wrap:wrap;gap:4px 18px;margin-top:4px}.gb-key span{display:inline-flex;gap:8px;align-items:center}.gb-key i{width:26px;height:0;border-top:4px solid}
.gb-res .btn{justify-self:start}.gb-cmp{width:auto!important;justify-self:start}.gb-cmp td,.gb-cmp th{padding:6px 14px!important}.gb-done{background:#f3fafc;border-radius:9px;padding:10px 14px}
.gb-src{font-size:14px;color:#5f6b72;margin-top:10px!important}
.gb .btn{min-height:38px;font-size:16px}.gb .btn:disabled{opacity:.45;cursor:default}
@media(max-width:760px){.gb-two{grid-template-columns:minmax(0,1fr);gap:12px}.gb th{padding:3px 5px}.gb td{padding:1px 6px}.gb-chip{padding:5px}.gb-bar .gb-end{margin-left:0}.gb-row{grid-template-columns:24px minmax(0,1fr);row-gap:0}.gb-row p{grid-column:2}.gb-seg button{padding:0 11px}}`;
const ICON={pts:`<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><circle cx="5" cy="18" r="2"/><circle cx="12" cy="11" r="2"/><circle cx="19" cy="6" r="2"/></g></svg>`,line:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19L20 5"/></svg>`,curve:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4C5 15 9 19 20 20"/></svg>`,
  yes:`<svg viewBox="0 0 24 24" role="img" aria-label="Correct"><path d="M4 13l5 5L20 6" fill="none" stroke="${GOOD}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,no:`<svg viewBox="0 0 24 24" role="img" aria-label="Needs work"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="${BAD}" stroke-width="3.4" stroke-linecap="round"/></svg>`};
let uid=0;

/* ---------- the builder ---------- */
G.build=function(host,q){ if(!document.getElementById("gb-css")){ const st=document.createElement("style"); st.id="gb-css"; st.textContent=CSS; document.head.append(st); }
  const id="gb"+(++uid), given=q.given||[], has=k=>given.includes(k), ttl=o=>o.name+(o.unit?` (${o.unit})`:""), txt=(i,j)=>q.text?q.text[i][j]:fmt(q.data[i][j]), table=!has("points");
  const start=()=>({ax:has("axes")?{x:"x",y:"y"}:{x:null,y:null},sc:has("scale")?{x:q.scale.x.slice(),y:q.scale.y.slice()}:{x:[0,NaN],y:[0,NaN]},pts:has("points")?q.data.map(r=>r.slice()):[],fit:null});
  let s=start(), past=[], tool=has("points")?"line":"pts", R=null, tries=0, first=null, shown=false, hold=null, cur=null, g=null, stroke=null, pick=null;
  host.innerHTML=`<div class="lab-b gb">${q.task?`<div data-r="task"></div>`:""}${q.story?`<p class="gb-story">${q.story}</p>`:""}
   <div class="gb-bar"><div class="gb-seg" role="group" aria-label="What to draw">${[["pts","Points"],["line","Line"],["curve","Curve"]].filter(t=>table||t[0]!=="pts").map(t=>`<button type="button" data-t="${t[0]}">${ICON[t[0]]}${t[1]}</button>`).join("")}</div><div class="gb-end"><button type="button" class="btn ghost" data-r="undo">Undo</button><button type="button" class="btn" data-r="chk">Check graph</button></div></div>
   <div class="gb-two${table?"":" nt"}">${table?`<table><thead><tr>${["x","y"].map(k=>`<th>${has("axes")?ttl(q[k]):`<button type="button" class="gb-chip" data-v="${k}">${ttl(q[k])}</button>`}</th>`).join("")}</tr></thead><tbody>${q.data.map((_,i)=>`<tr><td>${txt(i,0)}</td><td>${txt(i,1)}</td></tr>`).join("")}</tbody></table>`:""}
    <div><div class="gb-paper" data-r="paper" tabindex="0" role="group" aria-label="Graph paper. Use the arrow keys to move, Enter to place, and Delete to remove a point."><svg class="gb-g" data-r="svg"></svg>${has("axes")?"":["x","y"].map(k=>`<button type="button" class="gb-drop ${k}" data-ov="ok" data-d="${k}"></button>`).join("")}${has("scale")?"":["x0","x1","y0","y1"].map(k=>`<input class="gb-in nofmt" data-nofmt data-ov="ok" data-s="${k}" inputmode="decimal" autocomplete="off" aria-label="${k[0]}-axis, ${k[1]==="0"?"first":"second"} number">`).join("")}</div>
    <p class="gb-msg" data-r="msg" aria-live="polite"></p></div></div>
   <div class="gb-res" data-r="res" aria-live="polite" hidden></div>${q.source?`<p class="gb-src">${q.source}</p>`:""}</div>`;
  const $=k=>host.querySelector(`[data-r="${k}"]`), $$=k=>[...host.querySelectorAll(k)], paper=$("paper"), svg=$("svg"), tk=q.task&&A.TASK?A.TASK($("task")):null; if(A.LOOK&&A.LOOK.on) A.LOOK.on(host);
  const say=(t,c="")=>{ $("msg").className="gb-msg "+c; $("msg").textContent=t; };
  const X=()=>G.scaleOf(s.sc.x), Y=()=>G.scaleOf(s.sc.y), ready=()=>!!(s.ax.x==="x"&&s.ax.y==="y"&&X()&&Y());
  /* units of the data <-> pixels */
  const px=p=>[g.x0+(p[0]-X().lo)/X().sq*g.c,g.y0-(p[1]-Y().lo)/Y().sq*g.c], un=p=>[X().lo+(p[0]-g.x0)/g.c*X().sq,Y().lo+(g.y0-p[1])/g.c*Y().sq], inside=(p,m=0)=>p[0]>=g.x0-m&&p[0]<=g.x0+N*g.c+m&&p[1]<=g.y0+m&&p[1]>=g.y0-N*g.c-m, lim=p=>[clamp(p[0],g.x0,g.x0+N*g.c),clamp(p[1],g.y0-N*g.c,g.y0)];
  const snap=()=>JSON.stringify(s,(k,v)=>Number.isNaN(v)?"":v), save=()=>{ past.push(snap()); if(past.length>200) past.shift(); };
  /* a change clears the marks on the graph. The hints stay, so students can read them while they fix it, and so the page does not jump during a drag */
  const changed=()=>{ if(R){ R=null; $("res").classList.add("old"); const h=$("rh"); if(h) h.innerHTML="<b>Your graph has changed.</b> Check it again when you are ready."; } };
  const step=()=>{ if(!s.ax.x||!s.ax.y) return ["Drag each variable from the table to its axis.",""]; if(!X()||!Y()) return ["Set the scale. Type the first two numbers on each axis.","The other numbers fill in to match."]; if(table&&s.pts.length<q.data.length) return ["Plot each row. Click the graph to place a point.","Drag a point to move it. Drag it off the graph to remove it."]; if(!s.fit||s.fit.p.length<2) return ["Choose Line or Curve. Then drag across the graph to draw your best fit.","Drag a handle to adjust it."]; if(R&&R.score===R.of) return ["Compare your best fit with the regression.",""]; if(R) return ["Fix the parts marked with a red ✘. Then check again.",""]; return ["Click Check graph.",""]; };
  const T=(x,y,t,o={})=>`<text x="${f1(x)}" y="${f1(y)}" text-anchor="${o.a||"middle"}" font-size="${o.fs||14}" font-weight="${o.w||600}" fill="${o.c||"#5f6b72"}"${o.r?` transform="rotate(-90 ${f1(x)} ${f1(y)})"`:""}>${t}</text>`;
  const dstr=L=>L.map((p,i)=>(i?"L":"M")+f1(p[0])+" "+f1(p[1])).join("");
  const mine=()=>{ if(!s.fit) return null; const K=s.fit.p.map(px); return K.length<2?K:s.fit.t==="line"?K:sample(spline(K),K[0][0],K[K.length-1][0],160); };
  const near=(p,L,r)=>{ let b=-1, d=r; L.forEach((k,i)=>{ const e=hyp(p[0]-k[0],p[1]-k[1]); if(e<d){ d=e; b=i; } }); return b; };

  function draw(){ const W=paper.clientWidth; if(!W) return; const sm=W<460, x0=sm?74:88, c=Math.min(27,(W-x0-(sm?25:30))/N), y0=14+N*c, H=y0+(has("scale")&&has("axes")?64:sm?88:92); g={W,H,x0,y0,c,sm}; svg.setAttribute("viewBox",`0 0 ${W} ${f1(H)}`); svg.style.height=f1(H)+"px";
    const S={x:X(),y:Y()}, w=N*c; let grid=`<rect x="${x0}" y="${f1(y0-w)}" width="${f1(w)}" height="${f1(w)}" fill="#fff"/>`, lab="";
    for(let i=0;i<=N;i++){ const m=i%EV===0, a=`stroke="${m?"#a9bac1":"#dfe7eb"}" stroke-width="${m?1.4:1}"`; grid+=`<path d="M${f1(x0+i*c)} ${f1(y0)}v${f1(-w)}M${x0} ${f1(y0-i*c)}h${f1(w)}" ${a}/>`;
      if(m){ const n=i/EV; if(has("scale")||n>1){ lab+=T(x0+i*c,y0+(has("scale")?26:34),S.x?fmt(S.x.lo+n*S.x.step):"")+T(x0-11,y0-i*c+5,S.y?fmt(S.y.lo+n*S.y.step):"",{a:"end"}); if(!has("scale")) lab+=`<path d="M${f1(x0+i*c)} ${f1(y0)}v8" stroke="${INK}" stroke-width="1.6"/>`; } else lab+=`<path d="M${f1(x0+i*c)} ${f1(y0)}v${n||has("scale")?10:0}" stroke="${INK}" stroke-width="1.6"/>`; } }
    if(has("axes")) lab+=T(x0+w/2,H-(has("scale")?8:14),ttl(q.x),{fs:16,w:700,c:INK})+T(18,y0-w/2,ttl(q.y),{fs:16,w:700,c:INK,r:1});
    let b="", top="";
    if(ready()){ const show=R&&(shown||R.rows.find(r=>r.k==="fit").ok); let L=mine();
      if(show&&R.best){ const v=q.data.map(r=>r[0]); b+=`<path d="${dstr(sample(R.best.f,Math.min(...v),Math.max(...v)).map(px))}" fill="none" stroke="${TRUE}" stroke-width="3" stroke-linecap="round"/>`; }
      if(L&&L.length>1) b+=`<path d="${dstr(L)}" fill="none" stroke="${MINE}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
      if(shown&&R) R.miss.forEach(j=>b+=`<circle cx="${f1(px(q.data[j])[0])}" cy="${f1(px(q.data[j])[1])}" r="8" fill="none" stroke="${TRUE}" stroke-width="2.6"/>`);
      const pr=sm?4:5.5; s.pts.forEach((p,i)=>{ const z=px(p); if(!inside(z,1)&&!(hold&&hold.k==="pt"&&hold.i===i)) return; const off=hold&&hold.k==="pt"&&hold.i===i&&hold.off, m=R&&!has("points")?R.marks[i]:null, col=m===false?BAD:INK; b+=m===false?`<circle cx="${f1(z[0])}" cy="${f1(z[1])}" r="${pr+4}" fill="none" stroke="${BAD}" stroke-width="2.4"/>`:""; b+=`<circle cx="${f1(z[0])}" cy="${f1(z[1])}" r="${pr}" fill="${off?"#fff":col}" stroke="${col}" stroke-width="1.6"${off?` stroke-dasharray="3 3"`:""}/>`; });
      if(s.fit&&tool===s.fit.t) s.fit.p.map(px).forEach(z=>top+=`<circle cx="${f1(z[0])}" cy="${f1(z[1])}" r="${sm?7:8}" fill="#fff" fill-opacity=".85" stroke="${MINE}" stroke-width="3"/>`);
      if(stroke) b+=`<path d="${dstr(stroke)}" fill="none" stroke="${MINE}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
      const h=hold&&hold.at&&!hold.off?hold.at:cur; if(h&&(!hold||hold.k!=="ink")) top=`<path d="M${x0} ${f1(h[1])}H${f1(h[0])}V${f1(y0)}" fill="none" stroke="${ACT}" stroke-width="1.6" stroke-dasharray="5 4"/>`+top+(cur&&!hold?`<circle cx="${f1(h[0])}" cy="${f1(h[1])}" r="9" fill="none" stroke="${ACT}" stroke-width="2"/>`:""); }
    const axes=`<path d="M${x0} ${f1(y0-w)}V${f1(y0)}H${f1(x0+w)}" fill="none" stroke="${INK}" stroke-width="2.4"/>`;
    /* on a touch screen a finger hides the point, so a magnifier shows it */
    let mag=""; if(hold&&hold.touch&&hold.at&&!hold.off&&hold.k!=="ink"){ const [hx,hy]=hold.at, r=48, z=2.4, mx=clamp(hx,r+4,W-r-4), my=hy-r-52>-30?hy-r-52:hy+r+60; mag=`<clipPath id="${id}c"><circle cx="${f1(mx)}" cy="${f1(my)}" r="${r}"/></clipPath><circle cx="${f1(mx)}" cy="${f1(my)}" r="${r}" fill="#fff"/><g clip-path="url(#${id}c)"><use href="#${id}g" transform="translate(${f1(mx-hx*z)} ${f1(my-hy*z)}) scale(${z})"/></g><circle cx="${f1(mx)}" cy="${f1(my)}" r="${r}" fill="none" stroke="${INK}" stroke-width="2.4"/>`; }
    svg.innerHTML=`<clipPath id="${id}p"><rect x="${x0-12}" y="${f1(y0-w-12)}" width="${f1(w+24)}" height="${f1(w+24)}"/></clipPath><g id="${id}g">${grid}${axes}<g${hold&&hold.off?"":` clip-path="url(#${id}p)"`}>${b}${top}</g></g>${lab}<g data-ov="ok" pointer-events="none">${mag}</g>`;
    /* boxes on the axes */
    const place=(e,l,t,w2,h2)=>{ e.style.cssText=`left:${f1(l)}px;top:${f1(t)}px;width:${f1(w2)}px;height:${f1(h2)}px`; }, iw=sm?44:54;
    $$("[data-s]").forEach(e=>{ const n=+e.dataset.s[1], z=n*EV*c, xw=sm?Math.min(54,EV*c-3):iw; e.dataset.s[0]==="x"?place(e,x0+z-xw/2,y0+17,xw,30):place(e,x0-iw-8,y0-z-15,iw,30); });
    $$("[data-d]").forEach(e=>{ const k=e.dataset.d, v=s.ax[k]; k==="x"?place(e,x0+w/2-Math.min(w,300)/2,y0+52,Math.min(w,300),34):place(e,0,y0-w/2-Math.min(w,300)/2,sm?21:25,Math.min(w,300)); e.classList.toggle("gb-on",!!v); e.textContent=v?ttl(q[v]):"Drag a variable here"; });
    $$(".gb-chip").forEach(e=>{ e.classList.toggle("gone",s.ax.x===e.dataset.v||s.ax.y===e.dataset.v); e.setAttribute("aria-pressed",pick===e.dataset.v); });
    $$("[data-t]").forEach(e=>e.setAttribute("aria-pressed",e.dataset.t===tool)); $("undo").disabled=!past.length; paper.classList.toggle("draw",ready());
    if(tk){ const [d,l]=step(); tk.set({do:d,look:l}); } }
  const fill=()=>$$("[data-s]").forEach(e=>{ const v=s.sc[e.dataset.s[0]][+e.dataset.s[1]]; if(document.activeElement!==e) e.value=Number.isFinite(v)?fmt(v):""; });

  /* ---- axis labels: drag a column heading to an axis, or click it and then the axis ---- */
  const label=(k,v)=>{ if(s.ax[k]===v) return; save(); changed(); const o=k==="x"?"y":"x"; if(s.ax[o]===v) s.ax[o]=s.ax[k]; s.ax[k]=v; pick=null; if(s.ax.x&&s.ax.y){ if(s.ax.x==="x") say("The independent variable is on the x-axis.","good"); else { say("Which variable did the experimenter choose, and which one was measured? The independent variable goes on the x-axis. Drag to switch them.","bad"); if(first===null) first=-1; } } else say(""); draw(); };
  $$(".gb-chip").forEach(e=>{ let fly=null, from=null; const over=ev=>$$("[data-d]").find(d=>{ const r=d.getBoundingClientRect(), m=26; return ev.clientX>r.left-m&&ev.clientX<r.right+m&&ev.clientY>r.top-m&&ev.clientY<r.bottom+m; }), end=()=>{ if(fly) fly.remove(); fly=from=null; };
    e.addEventListener("pointerdown",ev=>{ from=[ev.clientX,ev.clientY]; try{ e.setPointerCapture(ev.pointerId); }catch(_){} });
    e.addEventListener("pointermove",ev=>{ if(!from) return; if(!fly&&hyp(ev.clientX-from[0],ev.clientY-from[1])>6){ fly=e.cloneNode(true); fly.classList.add("fly"); fly.removeAttribute("data-v"); host.querySelector(".gb").append(fly); } if(fly){ fly.style.left=ev.clientX+"px"; fly.style.top=ev.clientY+"px"; const b=$$("[data-d]").map(d=>d.getBoundingClientRect()); if(ev.clientY>innerHeight-60&&b.some(z=>z.bottom>innerHeight)) scrollBy(0,12); else if(ev.clientY<90&&b.some(z=>z.top<60)) scrollBy(0,-12); } });
    e.addEventListener("pointerup",ev=>{ const was=fly, d=fly&&over(ev); end(); if(was){ e._drag=1; setTimeout(()=>e._drag=0,0); if(d) label(d.dataset.d,e.dataset.v); } }); e.addEventListener("pointercancel",end);
    e.addEventListener("click",()=>{ if(e._drag) return; pick=pick===e.dataset.v?null:e.dataset.v; say(pick?"Now click an axis.":""); draw(); }); });
  $$("[data-d]").forEach(e=>e.addEventListener("click",()=>{ if(pick) label(e.dataset.d,pick); else say("Drag a column heading from the table to this axis."); }));

  /* ---- the scale: two numbers on each axis ---- */
  $$("[data-s]").forEach(e=>{ const k=e.dataset.s[0], n=+e.dataset.s[1]; e.addEventListener("focus",()=>{ e._was=snap(); e.select(); });
    e.addEventListener("input",()=>{ changed(); s.sc[k][n]=num(e.value); draw(); });
    e.addEventListener("change",()=>{ if(e._was&&e._was!==snap()) past.push(e._was); e._was=snap(); const a=s.sc[k], S=G.scaleOf(a); if(e.value.trim()&&!Number.isFinite(a[n])) say("Type a number without its unit.","bad"); else if(Number.isFinite(a[0])&&Number.isFinite(a[1])&&!S) say("The second number must be larger than the first.","bad"); else if(S) say(`On the ${k}-axis, one square is ${fmt(S.sq)}${s.ax[k]&&q[s.ax[k]].unit?" "+q[s.ax[k]].unit:""}.`); draw(); });
    e.addEventListener("keydown",ev=>{ if(ev.key==="Enter") e.blur(); }); e.addEventListener("blur",()=>setTimeout(()=>{ if(Number.isFinite(s.sc[k][n])) fill(); },0)); });

  /* ---- drawing ---- */
  const why=()=>!s.ax.x||!s.ax.y?"First, drag each variable from the table to its axis.":s.ax.x!=="x"?"First, switch the variables. The independent variable goes on the x-axis.":"First, type the first two numbers on each axis.";
  const count=()=>say(s.pts.length>q.data.length?`${s.pts.length} points plotted. The table has ${q.data.length} rows.`:s.pts.length?`${s.pts.length} of ${q.data.length} points plotted.`:"");
  /* a click with Line or Curve adds a handle, so two clicks make a line */
  function knot(p){ const u=un(p); if(!s.fit||s.fit.t!==tool||(tool==="line"&&s.fit.p.length>1)) s.fit={t:tool,p:[u]}; else { const K=s.fit.p; if(K.some(k=>Math.abs(px(k)[0]-p[0])<6)) return say("Choose a place farther to the left or right.","bad"); if(K.length>9) return say("Drag a handle to adjust your curve."); K.push(u); K.sort((a,b)=>a[0]-b[0]); } say(s.fit.p.length<2?"Click where the other end goes.":""); }
  /* a freehand stroke becomes a smooth curve with 7 handles */
  function ink(L){ if(L[L.length-1][0]<L[0][0]) L=L.slice().reverse(); const w=L[L.length-1][0]-L[0][0]; let hi=-1e9, back=0; L.forEach(p=>{ hi=Math.max(hi,p[0]); back=Math.max(back,hi-p[0]); }); if(w<2.5*g.c) return "Draw across the graph, from one end of the data to the other."; if(back>1.5*g.c) return "A best-fit curve goes across the graph once. Draw it in one direction."; 
    const E=even(L,121), S=E.map((p,i)=>{ const r=Math.min(3,i,120-i), Q=E.slice(i-r,i+r+1); return [Q.reduce((t,v)=>t+v[0],0)/Q.length,Q.reduce((t,v)=>t+v[1],0)/Q.length]; }), K=[]; even(S,7).forEach(p=>{ if(!K.length||p[0]-K[K.length-1][0]>5) K.push(p); }); if(K.length<2) return "Draw across the graph, from one end of the data to the other."; save(); s.fit={t:"curve",p:K.map(un)}; return ""; }
  const at=e=>{ const r=svg.getBoundingClientRect(); return [(e.clientX-r.left)*g.W/r.width,(e.clientY-r.top)*g.H/r.height]; };
  svg.addEventListener("pointerdown",e=>{ if(e.button||hold) return; const p=at(e), touch=e.pointerType!=="mouse", r=touch?22:13; if(!inside(p,r)) return; paper.focus({preventScroll:true}); cur=null; e.preventDefault(); if(!ready()) return say(why(),"bad"); try{ svg.setPointerCapture(e.pointerId); }catch(_){}
    const q0=lim(p); changed(); hold={touch,was:snap(),from:p,at:q0};
    if(tool==="pts"){ const i=near(p,s.pts.map(px),r); if(i>=0){ const z=px(s.pts[i]); Object.assign(hold,{k:"pt",i,d:[z[0]-p[0],z[1]-p[1]],at:z}); } else { s.pts.push(un(q0)); Object.assign(hold,{k:"pt",i:s.pts.length-1,d:[0,0],add:1}); } }
    else { const K=s.fit&&s.fit.t===tool?s.fit.p.map(px):[], i=near(p,K,r+2), L=mine(); if(i>=0) Object.assign(hold,{k:"knot",i,d:[K[i][0]-p[0],K[i][1]-p[1]],at:K[i]});
      else if(L&&K.length&&L.length>1&&toPath(p,L)<(touch?14:8)){ if(tool==="line") Object.assign(hold,{k:"all",K,at:null}); else if(K.length<10&&p[0]>K[0][0]&&p[0]<K[K.length-1][0]&&!K.some(k=>Math.abs(k[0]-p[0])<8)){ const z=[p[0],spline(K)(p[0])]; s.fit.p.push(un(z)); s.fit.p.sort((a,b)=>a[0]-b[0]); Object.assign(hold,{k:"knot",i:K.filter(k=>k[0]<p[0]).length,d:[z[0]-p[0],z[1]-p[1]],at:z}); } else hold.k="ink"; }
      else hold.k="ink"; if(hold.k==="ink") hold.L=[q0]; }
    draw(); });
  svg.addEventListener("pointermove",e=>{ if(!hold) return; const p=at(e), h=hold;
    if(h.k==="pt"){ const z=[p[0]+h.d[0],p[1]+h.d[1]]; h.off=!inside(p,h.touch?26:20); h.at=h.off?z:lim(z); s.pts[h.i]=un(h.at); say(h.off?"Let go to remove this point.":""); }
    else if(h.k==="knot"){ const K=s.fit.p.map(px), z=lim([p[0]+h.d[0],p[1]+h.d[1]]); if(s.fit.t==="curve"){ if(h.i>0) z[0]=Math.max(z[0],K[h.i-1][0]+6); if(h.i<K.length-1) z[0]=Math.min(z[0],K[h.i+1][0]-6); } else { const o=K[1-h.i]; if(o&&Math.abs(z[0]-o[0])<2) z[0]=o[0]+(z[0]<o[0]?-2:2); } h.at=z; s.fit.p[h.i]=un(z); if(s.fit.t==="line"&&s.fit.p.length>1&&s.fit.p[0][0]>s.fit.p[1][0]){ s.fit.p.reverse(); h.i=1-h.i; } }
    else if(h.k==="all"){ const lo=[Math.min(...h.K.map(k=>k[0])),Math.min(...h.K.map(k=>k[1]))], hi=[Math.max(...h.K.map(k=>k[0])),Math.max(...h.K.map(k=>k[1]))], dx=clamp(p[0]-h.from[0],g.x0-lo[0],g.x0+N*g.c-hi[0]), dy=clamp(p[1]-h.from[1],g.y0-N*g.c-lo[1],g.y0-hi[1]); s.fit.p=h.K.map(k=>un([k[0]+dx,k[1]+dy])); }
    else { const z=lim(p), l=h.L[h.L.length-1]; if(hyp(z[0]-l[0],z[1]-l[1])>2) h.L.push(z); if(h.L.length>1) stroke=tool==="line"?[h.L[0],z]:h.L; h.at=z; }
    draw(); });
  const drop=()=>{ if(!hold) return; const h=hold; hold=null; stroke=null;
    if(h.k==="pt"){ if(h.off) s.pts.splice(h.i,1); count(); }
    else if(h.k==="ink"){ const a=h.L[0], b=h.at; if(hyp(b[0]-a[0],b[1]-a[1])<8&&h.L.length<6) knot(a); else if(tool==="line"){ if(Math.abs(b[0]-a[0])<2.5*g.c) say("Draw across the graph, from one end of the data to the other.","bad"); else { s.fit={t:"line",p:[un(a),un(b)].sort((u,v)=>u[0]-v[0])}; say(""); } } else { const n=past.length, m=ink(h.L); past.length=n; say(m,m?"bad":""); } }
    if(snap()!==h.was) past.push(h.was); draw(); };
  svg.addEventListener("pointerup",drop); svg.addEventListener("pointercancel",()=>{ if(hold){ const w=hold.was; hold=null; stroke=null; load(w); } });
  const load=w=>{ s=JSON.parse(w); ["x","y"].forEach(k=>s.sc[k]=s.sc[k].map(v=>v===""?NaN:v)); if(host.contains(document.activeElement)&&document.activeElement.matches("[data-s]")) document.activeElement.blur(); fill(); draw(); };
  paper.addEventListener("keydown",e=>{ if(e.target!==paper) return; const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key], del=e.key==="Delete"||e.key==="Backspace"; if(!m&&!del&&e.key!=="Enter"&&e.key!==" ") return; e.preventDefault(); if(!ready()) return say(why(),"bad");
    if(m){ const d=e.shiftKey?g.c:g.c/5; cur=lim(cur?[cur[0]+m[0]*d,cur[1]+m[1]*d]:[g.x0+N/2*g.c,g.y0-N/2*g.c]); } else if(cur){ const i=near(cur,s.pts.map(px),g.c*.8); if(del){ if(i>=0&&table){ save(); changed(); s.pts.splice(i,1); count(); } } else { save(); changed(); if(tool==="pts"){ if(i>=0) s.pts[i]=un(cur); else s.pts.push(un(cur)); count(); } else knot(cur); } } draw(); });
  paper.addEventListener("blur",()=>{ if(cur){ cur=null; draw(); } });
  host.addEventListener("keydown",e=>{ if((e.ctrlKey||e.metaKey)&&e.key==="z"&&!e.target.matches("input,textarea")){ e.preventDefault(); $("undo").click(); } });
  $$("[data-t]").forEach(e=>e.addEventListener("click",()=>{ tool=e.dataset.t; cur=null; say(""); draw(); }));
  $("undo").addEventListener("click",()=>{ if(!past.length) return; changed(); say(""); load(past.pop()); });

  /* ---- checking ---- */
  $("chk").addEventListener("click",()=>{ const r=R=G.grade(q,s,3.5/g.c); if(shown) shown=false; const all=r.score===r.of; if(!all) tries++; if(first===null) first=r.score; else if(first===-1) first=r.score-1; say(""); result(); draw(); if(q.onCheck) q.onCheck({score:r.score,of:r.of,first,rows:r.rows}); });
  function result(){ const r=R, e=$("res"), all=r.score===r.of, fit=r.rows.find(x=>x.k==="fit"), show=(shown||fit.ok)&&r.best&&ready(), straight=(q.fit||"line")==="line", w=straight?"line":"curve"; let h=`<p data-r="rh"><b>${r.score} of ${r.of} credits</b>${all?"":". Fix your graph, then check it again."}</p>`+r.rows.map(x=>`<div class="gb-row">${x.ok?ICON.yes:ICON.no}<b>${x.name}</b><p>${x.say}</p></div>`).join("");
    if(show){ h+=`<div class="gb-key"><span><i style="color:${MINE}"></i>Your ${s.fit&&s.fit.p.length>1?s.fit.t:"best fit"}</span><span><i style="color:${TRUE}"></i>Regression ${w}</span>${shown&&r.miss.length?`<span><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7" fill="none" stroke="${TRUE}" stroke-width="2.6"/></svg>Correct place for a point</span>`:""}</div>`;
      if(straight&&s.fit&&s.fit.t==="line"&&s.fit.p.length>1){ const [a,b]=s.fit.p, m=(b[1]-a[1])/(b[0]-a[0]), n=q.per?q.per.n:1, un2=q.per?`${q.y.unit} for every ${q.per.say}`:`${q.y.unit}/${q.x.unit}`; h+=`<table class="gb-cmp"><tr><th></th><th>Slope</th></tr><tr><th>Your line</th><td>${sig(m*n,3)} ${un2}</td></tr><tr><th>Regression line</th><td>${sig(r.best.m*n,3)} ${un2}</td></tr></table>`; }
      if(all&&q.done) h+=`<p class="gb-done">${q.done}</p>`; }
    if(!all&&tries>=3&&!shown&&ready()) h+=`<button type="button" class="btn ghost" data-r="show">Show the correct graph</button>`;
    e.innerHTML=h; e.hidden=false; e.classList.remove("old"); const b=$("show"); if(b) b.addEventListener("click",()=>{ shown=true; result(); draw(); }); }
  new ResizeObserver(()=>{ if(!hold&&g&&g.W===paper.clientWidth) return; draw(); }).observe(paper); fill(); draw();
  return { get state(){ return s; }, set:v=>{ s=Object.assign(start(),v); changed(); fill(); draw(); }, at:(x,y)=>{ const r=svg.getBoundingClientRect(), z=px([x,y]); return [r.left+z[0]*r.width/g.W,r.top+z[1]*r.height/g.H]; }, get result(){ return R; } }; };
})();
