/* graph-builder.js: AS.GRAPH, "Graph Builder". Students build a whole graph by hand, and it is graded like a graph on the Regents.
   AS.GRAPH.build(host, q) puts one in any element. AS.GRAPH.quiz(host, [q, q, ...], {key}) puts in a set with numbered buttons. Load after site.js. It needs no other setup.
   q = { x:{name,unit}, y:{name,unit}   x is the independent variable
         data:[[x,y],...]               the rows of the table. text:[["2,000","97.8"],...] sets how the numbers are written
         fit:"line"|"inverse"|"exp"|"vapor"|"quad"     the true relationship. Each one is a linear regression on the table (see FITS)
         hideTable:true   leaves the data table out, for a question where students work out the values. It needs typed or given labels
         given:["axes","scale","points","fit"]         parts that are not graded. The first three are drawn already. "fit" takes away Line and Curve
         labels:"type"                  students type the axis labels. Without it they drag the column headings
         readAxis(text, q)              reads a typed label: "x", "y", {unit:"x"|"y"} for a wrong unit, or null. The default is AS.GRAPH.readAxis. x.also and y.also = more words for a variable, such as "co2|ppm"
         check:false                    no Check button or results, for a page that has its own
         onChange(value)                called after every change
         scale:{x:[first,second],y:[first,second]}     the first two labeled lines, needed when the scale is given
         per:{n:1000,say:"1,000 ft"}    states the slope for n units of x (for slopes with many zeros)
         accept:{pt:.3,line:1,fill:.4}  acceptable error, in grid squares. fill = the least part of each axis that the data must cover (40 to 50%). Below half there is credit and a tip
         autoFit:"line"                 draws the regression as soon as every point is plotted. Use it with given:["fit"]
         done:"..."                     what the finished graph shows
         onCheck(result) }              called at every check: {score, of, first, rows}
   build() returns api. api.value() = the graph as plain data that survives JSON. api.set(value) draws it again. api.grade(show) grades it now, and show=true also marks the wrong points.
   AS.GRAPH.grade(q, value) grades a saved graph and needs no page, so it also runs in Node: {score, of, rows:[{k:"axes"|"scale"|"points"|"fit", name, ok, say}], marks, miss, gap}.
   q.free = true is Free draw: students type their own table and labels, and the graph is checked against that table. AS.GRAPH.quiz(host, [...], {key, free:true}) adds the button.
   q.curve = "heat", "cool" or "titration" makes a curve question. Those need curve-builder.js too, and its options are described there.
   No network, no storage.
   Acceptable error for points: 0.3 of a grid square, from the New York State chemistry rating guides ("plotting all seven points correctly ± 0.3 grid space", June 2008, question 54).
   Line or curve: every part must be within 1 square of the regression for the table, or of the regression for the points that the student plotted, so one plotting mistake does not cost two credits.
   1 square is 5% of an axis. State guides usually credit readings from a graph within 1 to 2% of the axis, and up to 5 or 6% (August 2022, question 58; January 2023, question 80). The usual range would reject about half of careful lines drawn by eye. */
(function(){
"use strict";
const A=globalThis.AS=globalThis.AS||{}, G=A.GRAPH={ACCEPT:{pt:.3,line:1,fill:.4}};
/* The blue of the first Maxwell-Boltzmann graph, and a dark outline on points like the one on atoms.
   Red marks what is wrong, so the regression stays orange */
const N=20, EV=5, INK="#1b2328", MINE="#2E75D6", TRUE="#E8590C", ACT="#0e5f72", GOOD="#00843c", BAD="#c40000";
const esc=t=>String(t||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
/* an SVG as a PNG. The words are drawn by the canvas, because an SVG in an image cannot use the page's font */
async function picture(svg,k=3){ const d=new DOMParser().parseFromString(svg,"image/svg+xml").documentElement, [,,w,h]=d.getAttribute("viewBox").split(" ").map(Number), T=[...d.querySelectorAll("text")]; T.forEach(t=>t.remove()); d.setAttribute("width",w*k); d.setAttribute("height",h*k);
  const c=document.createElement("canvas"); c.width=Math.ceil(w*k); c.height=Math.ceil(h*k); const g=c.getContext("2d"); g.fillStyle="#fff"; g.fillRect(0,0,c.width,c.height); const im=new Image(); im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(d)); await im.decode(); g.drawImage(im,0,0,c.width,c.height);
  T.forEach(t=>{ const n=a=>t.getAttribute(a); g.setTransform(k,0,0,k,+n("x")*k,+n("y")*k); if(n("transform")) g.rotate(-Math.PI/2); g.textAlign={middle:"center",end:"right"}[n("text-anchor")]||"left"; g.font=`${n("font-weight")} ${n("font-size")}px InterSupSub,Inter,Arial,sans-serif`; g.fillStyle=n("fill"); g.fillText(t.textContent,0,0); }); return new Promise(r=>c.toBlob(r,"image/png")); }
/* a scale that fits the data and uses at least half of the axis, for the correct graph */
const autoScale=G.autoScale=v=>{ let a=Math.min(...v), b=Math.max(...v); if(!(b>a)){ if(a>=0){ a=0; b=b||1; } else b=0; } for(let e=Math.floor(Math.log10((b-a)/40));;e++) for(const m of [1,2,2.5,5]){ const t=m*10**e, lo=Math.floor(a/t+1e-9)*t; if(lo+N/EV*t>=b-1e-9*t) return [+lo.toPrecision(10),+(lo+t).toPrecision(10)]; } };
const f1=v=>(+v).toFixed(1), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), hyp=Math.hypot;
const num=s=>{ const t=String(s).replace(/[,\s]/g,"").replace(/[−–]/g,"-"); return /^-?(\d+\.?\d*|\.\d+)$/.test(t)?parseFloat(t):NaN; };
const fmt=v=>{ const r=+v.toPrecision(8); return (Math.abs(r)>=1000?r.toLocaleString("en-US",{maximumFractionDigits:6}):String(r)).replace("-","−"); };
/* a year has no comma */
const fa=(v,o)=>o&&/^years?$/i.test(o.name)?fmt(v).replace(/,/g,""):fmt(v);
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
/* which variable a typed label names. The unit can be left out, but a wrong unit is a mistake. One wrong letter in a long word is fine */
const words=t=>String(t||"").toLowerCase().replace(/[₀-₉]/g,c=>"₀₁₂₃₄₅₆₇₈₉".indexOf(c)).replace(/[^a-z0-9%°/. ]+/g," ").split(/ +/).filter(Boolean);
const alike=(a,b)=>{ if(a===b||a===b+"s"||a.length>3&&b.startsWith(a)) return true; if(a.length<5||b.length<5||Math.abs(a.length-b.length)>1) return false; let i=0; while(a[i]===b[i]&&i<a.length) i++; let j=0; while(j<Math.min(a.length,b.length)-i&&a[a.length-1-j]===b[b.length-1-j]) j++; const x=a.slice(i,a.length-j), y=b.slice(i,b.length-j); return x.length<2&&y.length<2||x.length===2&&x===y[1]+y[0]; };
const UNITS={"°c":"°c|c|celsius","°f":"°f|f|fahrenheit",k:"k|kelvin|kelvins",s:"s|sec|secs|second|seconds",min:"min|mins|minute|minutes",h:"h|hr|hrs|hour|hours",days:"d|day|days",years:"y|yr|yrs|year|years",g:"g|gram|grams",kg:"kg|kilograms",ml:"ml|milliliter|milliliters",l:"l|liter|liters",ft:"ft|foot|feet",m:"m|meter|meters",kpa:"kpa|kilopascals",atm:"atm|atmospheres",torr:"torr",ppm:"ppm",ppb:"ppb","%":"%|percent|percentage",mol:"mol|mole|moles"}, unitOf=w=>{ for(const k in UNITS) if(UNITS[k].split("|").includes(w)) return k; return ""; };
G.readAxis=(text,q)=>{ const m=String(text||"").match(/^([^(,]*)[(,]?([^)]*)/), W=words(m[1]), U=words(m[2]), sc=["x","y"].map(k=>{ const o=q[k], N=words(o.name).filter(w=>w.length>2&&!/^(the|and|for|per)$/.test(w)), also=o.also?new RegExp("\\b("+o.also+")\\b","i").test(words(text).join(" ")):false; return N.filter(n=>W.some(w=>alike(w,n))).length+(also?1:0); });
  if(sc[0]===sc[1]) return null; const k=sc[0]>sc[1]?"x":"y", names=words(q[k].name), want=unitOf(words(q[k].unit).join(" ")), got=U.concat(W.filter(w=>w.length>1||w==="%").filter(w=>!names.some(n=>alike(w,n)))).map(unitOf).filter(Boolean); return want&&got.length&&!got.includes(want)?{unit:k}:k; };
/* which of several headings a typed heading names, for a table that students make: {i, unit:"ok"|"none"|"wrong"} or null. cols = [{name, unit, also}] */
G.which=(text,cols)=>{ const m=String(text||"").match(/^([^(,]*)[(,]?([^)]*)/), W=words(m[1]), U=words(m[2]), all=words(text).join(" "), sc=cols.map(o=>{ const N=words(o.name).filter(w=>w.length>2&&!/^(the|and|for|per)$/.test(w)), hit=N.filter(n=>W.some(w=>alike(w,n))).length, more=W.filter(w=>w.length>2&&!/^(the|and|for|per)$/.test(w)&&!N.some(n=>alike(w,n))).length; return o.also&&new RegExp("\\b("+o.also+")\\b","i").test(all)?30+hit*10-more:hit&&hit*10-more; }), top=Math.max(...sc);
  if(!(top>0)||sc.filter(x=>x===top).length>1) return null; const i=sc.indexOf(top), o=cols[i], want=unitOf(words(o.unit).join(" ")), got=U.concat(W.filter(w=>w.length>1||w==="%").filter(w=>!words(o.name).some(n=>alike(w,n)))).map(unitOf).filter(Boolean); return {i,unit:!o.unit?"ok":got.length?(want?got.includes(want):words(m[2]).join()===words(o.unit).join())?"ok":"wrong":m[2].trim()?(want?"wrong":words(m[2]).join()===words(o.unit).join()?"ok":"wrong"):"none"}; };
const toPath=(p,L)=>{ let d=1e9; for(let i=1;i<L.length;i++) d=Math.min(d,seg(p,L[i-1],L[i])); return d; };
const sample=(f,a,b,n=120)=>Array.from({length:n+1},(_,i)=>{ const x=a+(b-a)*i/n; return [x,f(x)]; });
/* points a fixed distance apart along a path */
const even=(L,n)=>{ const s=[0]; for(let i=1;i<L.length;i++) s[i]=s[i-1]+hyp(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]); const T=s[s.length-1], o=[]; let j=1; for(let k=0;k<n;k++){ const t=T*k/(n-1); while(j<L.length-1&&s[j]<t) j++; const u=clamp((t-s[j-1])/(s[j]-s[j-1]||1),0,1); o.push([L[j-1][0]+(L[j][0]-L[j-1][0])*u,L[j-1][1]+(L[j][1]-L[j-1][1])*u]); } return o; };
/* how far a path bends away from the straight line between its ends */
const bend=L=>Math.max(...L.map(p=>seg(p,L[0],L[L.length-1])));

/* ---------- grading. Everything is measured in grid squares, so it is the same on every screen ----------
   s = {ax:{x,y}, sc:{x:[first,second],y:[...]}, pts:[[x,y]], fit:{t:"line"|"curve",p:[[x,y]]}} in the units of the data */
G.scaleOf=a=>{ const d=a?a[1]-a[0]:NaN; return a&&Number.isFinite(a[0])&&Number.isFinite(a[1])&&d>0?{lo:a[0],hi:a[0]+d*N/EV,sq:d/EV,step:d}:null; };
const axes=(q,s)=>{ if(q.labels!=="type"||(q.given||[]).includes("axes")) return s.ax||{}; const t=s.lab||{}, f=v=>v&&String(v).trim()?(q.readAxis||G.readAxis)(v,q):null; return {x:f(t.x),y:f(t.y)}; };
/* CO2 becomes CO₂ in a label that a student typed */
const chem=t=>t.replace(/(?:[A-Z][a-z]?\d*|\((?:[A-Z][a-z]?\d*)+\)\d*)+/g,w=>/^(H|N|O|F|Cl|Br|I)2$/.test(w)||(w.match(/[A-Z]/g)||[]).length>1?w.replace(/([A-Za-z)])(\d+)/g,(_,a,d)=>a+[...d].map(c=>"₀₁₂₃₄₅₆₇₈₉"[c]).join("")):w);
/* Free draw: the table and the variables come from what the student typed */
const freeData=s=>{ const v=k=>{ const m=String((s.lab||{})[k]||"").replace(/[<>&"]/g,"").match(/^([^(,]*)[(,]?([^)]*)/); return {name:m[1].trim()||(k==="x"?"x":"y"),unit:m[2].trim()}; }; return {x:v("x"),y:v("y"),data:(s.tab||[]).map(r=>r.map(num)).filter(r=>r.every(Number.isFinite))}; };
/* A student's own data has no known pattern. Every relationship that follows the points about as well as the best one is accepted. rms is in grid squares */
const freeFits=(D,sq)=>{ const n=D.length, m=D.reduce((t,p)=>t+p[0],0)/n, L=[["line",FITS.line(D)]]; if(n>4) L.push(["quad",(f=>({f:x=>f(x-m)}))(FITS.quad(D.map(p=>[p[0]-m,p[1]])).f)]); if(n>3) L.push(["exp",FITS.exp(D)],["inverse",FITS.inverse(D)]);
  const O=L.filter(([,F])=>F&&D.every(p=>Number.isFinite(F.f(p[0])))).map(([k,F])=>({k,F,rms:Math.sqrt(D.reduce((t,p)=>t+((p[1]-F.f(p[0]))/sq)**2,0)/n)})).sort((a,b)=>a.rms-b.rms); return O.filter(o=>o.rms<=Math.max(.35,1.6*O[0].rms)); };
function gradeFree(q,s,min){ const d=freeData(s), lab=s.lab||{}, on=k=>String(lab[k]||"").trim()?k:null, s2=Object.assign({},s,{pts:d.data,ax:{x:on("x"),y:on("y")}}), base=Object.assign({},q,d,{free:false,own:true,labels:"",given:s.fit&&s.fit.p.length>1?["points"]:["points","fit"]}), Y=G.scaleOf((s.sc||{}).y);
  if(d.data.length<3||new Set(d.data.map(p=>p[0])).size<2) return {rows:[{k:"data",name:"Data",ok:false,say:"Type at least 3 rows of data with different x values."}],marks:(s.pts||[]).map(()=>null),miss:[],best:null,score:0,of:1};
  const C=Y&&!base.given.includes("fit")?freeFits(d.data,Y.sq):[{k:"line"}]; if(s.fit) C.sort((a,b)=>(b.k==="line"===(s.fit.t==="line"))-(a.k==="line"===(s.fit.t==="line"))); let out=null;
  for(const c of C){ const o=G.grade(Object.assign({},base,{fit:c.k,known:c.F}),s2,min); o.fit=c.k; if(!out||o.score>out.score) out=o; if(o.rows.every(x=>x.k!=="fit"||x.ok)) break; }
  const ax=out.rows.find(x=>x.k==="axes"); ax.say=!ax.ok?`Label the ${on("x")?"y":"x"}-axis.`:d.x.unit&&d.y.unit?"Both axes have a label and a unit.":`Add the unit of the ${d.x.unit?"y":"x"}-axis if the variable has one.`; return out; }
G.grade=function(q,s,min=0){ if(q.free) return gradeFree(q,s,min); min=Math.max(min,s.min||0); s=Object.assign({},s,{ax:axes(q,s),pts:s.pts||[],sc:s.sc||{}}); const typed=q.labels==="type", D=q.data, tol=Object.assign({},G.ACCEPT,q.accept), given=q.given||[], rows=[], X=G.scaleOf(s.sc.x), Y=G.scaleOf(s.sc.y);
  const u=(x,y)=>[(x-X.lo)/X.sq,(y-Y.lo)/Y.sq], ut=o=>o.unit?" "+o.unit:"", low=o=>q.own?o.name.replace(/^[A-Z][a-z]{2,}(?= |$)/,w=>w.toLowerCase()):o.name.toLowerCase();
  const out={rows,marks:s.pts.map(()=>null),miss:[],best:null}, add=(k,name,ok,say)=>rows.push({k,name,ok,say});
  if(!given.includes("axes")){ const ok=s.ax.x==="x"&&s.ax.y==="y"; add("axes","Axes",ok,ok?`The independent variable, ${low(q.x)}, is on the x-axis.`:typed&&(s.ax.x&&s.ax.x.unit||s.ax.y&&s.ax.y.unit)?(k=>`Check the unit on the ${k}-axis. The table uses ${q[s.ax[k].unit].unit}.`)(s.ax.x&&s.ax.x.unit?"x":"y"):typed&&(!s.ax.x||!s.ax.y)?(k=>s.lab&&s.lab[k]&&s.lab[k].trim()?`The ${k}-axis label does not name a variable from the table.`:`Label the ${k}-axis with a variable from the table.`)(s.ax.x?"y":"x"):!s.ax.x||!s.ax.y?"Drag each variable from the table to an axis.":s.ax.x===s.ax.y?"Both axes have the same variable. Put each variable from the table on its own axis.":"The variables are on the wrong axes. The independent variable goes on the x-axis."); }
  if(!given.includes("scale")){ const bad=[], tip=[]; [["x",X,0],["y",Y,1]].forEach(([k,S,i])=>{ if(!S){ bad.push(`Type the first two numbers on the ${k}-axis. The second must be larger.`); return; }
      const v=D.map(r=>r[i]), a=Math.min(...v), b=Math.max(...v), e=S.step*1e-6; if(b>S.hi+e) bad.push(`The ${k}-axis ends at ${fa(S.hi,q[k])}${ut(q[k])}, but the largest value is ${fa(b,q[k])}${ut(q[k])}.`); else if(a<S.lo-e) bad.push(`The ${k}-axis starts at ${fa(S.lo,q[k])}${ut(q[k])}, but the smallest value is ${fa(a,q[k])}${ut(q[k])}.`);
      else if(q.own&&b===a) ; else if((b-a)/(S.hi-S.lo)<tol.fill-1e-9) bad.push(`The data cover only a small part of the ${k}-axis, so the trend is hard to see. ${a-S.lo>(S.hi-S.lo)*.3?"An axis does not have to start at 0.":"Count by a smaller number."}`);
      else { if((b-a)/(S.hi-S.lo)<.5-1e-9) tip.push(`The data cover less than half of the ${k}-axis. Try to use at least half.`);
        const m=S.step/10**Math.floor(Math.log10(S.step)+1e-9); if(![1,2,2.5,5].some(t=>Math.abs(m-t)<1e-6)) tip.push(`One square on the ${k}-axis is ${fmt(S.sq)}${ut(q[k])}. Counting by 1, 2, 5 or 10 makes the squares easier to read.`); } });
    add("scale","Scale",!bad.length,bad.length?bad.join(" "):(/less than half/.test(tip.join())?"All of the data fit.":"All of the data fit, and they are spread across the graph.")+(tip.length?" "+(tip.find(t=>/less than half/.test(t))||tip[0]):"")); }
  if(!X||!Y) { if(!given.includes("points")) add("points","Points",false,"The graph needs a scale before points can be plotted."); if(!given.includes("fit")) add("fit","Best fit",false,"The graph needs a scale and points first."); return finish(); }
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
      else if(w>=0){ const t=T[pi[w]], r=D[pi[w]], dx=P[w][0]-t[0], dy=P[w][1]-t[1], at=`${fa(r[0],q.x)}${ut(q.x)}`;
        if(Math.abs(dx)>3&&Math.abs(dy)>3) say+=`One red point does not match any row. Go across to the ${low(q.x)}, then up to the ${low(q.y)}.`;
        else if(Math.abs(dy)>lim&&Math.abs(dx)<=lim) say+=`The point at ${at} is too ${dy>0?"high":"low"}. One square on the y-axis is ${fmt(Y.sq)}${ut(q.y)}.`;
        else say+=`The point for ${at} is too far to the ${dx>0?"right":"left"}. One square on the x-axis is ${fmt(X.sq)}${ut(q.x)}.`; }
      if(left>0&&P.length&&!swapped) say=say.trimEnd()+` ${left===1?"1 row is":left+" rows are"} not plotted yet.`; }
    add("points","Points",ok,say); }
  /* the line or curve */
  if(given.includes("fit")) return finish();
  const F=FITS[q.fit||"line"], best=out.best=q.known||F(D), a=Math.min(...D.map(r=>r[0])), b=Math.max(...D.map(r=>r[0])), sq=(f,c,d)=>sample(f,c,d).map(p=>u(...p));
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
const CSS=`.gb{--gi:#1b2328;--gl:var(--line,#cfdde1);--gt:var(--teal,#40BAD2);--gd:var(--teal-deep,#1f8fa8);color:var(--gi);font-size:16px;line-height:1.45}
.gb,.gb *{box-sizing:border-box}.gb p{margin:0}.gb [hidden]{display:none!important}.gb button{font:inherit;cursor:pointer}
/* the look of the Lewis builder, which is the standard for every builder */
.gb-nav{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0}.gb-nav button{min-width:38px;height:38px;padding:0 10px;border:1.5px solid var(--gl);border-radius:19px;background:#fff;color:var(--gd);font-weight:600}
.gb-nav button:hover{border-color:var(--gt)}.gb-nav button.done{background:#e3f6ea;border-color:#00843c;color:#00843c}.gb-nav button[aria-current=true]{background:var(--gt);border-color:var(--gt);color:#fff}.gb-nav button.done[aria-current=true]{background:#00843c;border-color:#00843c}
.gb-nav .free{margin-left:auto;padding:0 16px}
/* the table that students fill in for Free draw */
.gb-own{max-height:430px;overflow:auto;border:1.5px solid var(--gl);border-radius:10px;background:#fff}.gb-tray .gb-own table{border:0;border-radius:0}.gb-tray .gb-own td,.gb-tray .gb-own th{padding:0}.gb-own thead th{position:sticky;top:0;z-index:1}
.gb .gb-own input{display:block;width:100%;min-width:0;height:34px;margin:0;padding:0 8px;border:0;border-radius:0;background:none;color:var(--gi);font:400 16px "InterSupSub","Inter",Arial,sans-serif;text-align:center}.gb .gb-own textarea{display:block;width:100%;min-width:0;height:48px;margin:0;padding:0 4px;border:0;border-radius:0;background:none;color:var(--gi);font:600 16px/20px "InterSupSub","Inter",Arial,sans-serif;text-align:center;resize:none;overflow:hidden}.gb .gb-own textarea::placeholder{color:#5f6b72;font-weight:400;font-size:14px;opacity:1}.gb .gb-own :is(input,textarea):focus{outline:none;background:#eef9fb;box-shadow:inset 0 0 0 2px var(--gd)}.gb .gb-own input.gb-nan{background:#fff4d6;box-shadow:inset 0 0 0 2px #b26a00}
.gb-top{display:flex;gap:16px;align-items:center;justify-content:space-between;margin-bottom:12px}.gb-top p{font-size:20px;line-height:1.35;font-weight:600;max-width:44em;text-wrap:pretty}.gb-top small{display:block;margin-top:6px;font-size:14px;line-height:1.4;font-weight:400;color:#5f6b72}
.gb-check{flex:none;height:38px;padding:0 20px;border:0;border-radius:8px;background:var(--gt);color:#fff;font-weight:600!important;margin-left:auto}.gb-check:hover{filter:brightness(.95)}
/* one card: the table and hints on the left, the graph on the right */
.gb-main{display:grid;grid-template-columns:304px minmax(0,1fr);grid-template-rows:auto 1fr;grid-template-areas:"tray board" "res board";border:1.5px solid var(--gl);border-radius:12px;background:#f5fafb}
.gb-tray{grid-area:tray;padding:14px;display:grid;gap:14px;align-content:start}
.gb-tray table{border-collapse:separate;border-spacing:0;width:100%;background:#fff;border:1.5px solid var(--gl);border-radius:10px;overflow:hidden;font-size:16px;font-variant-numeric:tabular-nums}
.gb-tray th,.gb-tray td{width:50%;padding:5px 8px;text-align:center;vertical-align:middle;border:0;border-top:1px solid #e4edf0}.gb-tray th{padding:7px;border:0;background:#e6f4f7;color:var(--gi);font-weight:600;line-height:1.25}.gb-tray td+td,.gb-tray th+th{border-left:1px solid #e4edf0}
.gb-chip{display:grid;place-items:center;width:100%;min-height:52px;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab!important;font-weight:600!important;line-height:1.25!important;color:${ACT};background:#fff;border:1.5px solid var(--gd);border-radius:8px;padding:4px 5px;box-shadow:0 2px 0 rgba(14,95,114,.18);transition:transform .12s,box-shadow .12s}
.gb-chip:hover{transform:translateY(-1px);box-shadow:0 4px 9px rgba(14,95,114,.22)}.gb-chip[aria-pressed=true]{background:#cdeaf3}.gb-chip.gone{color:var(--gi);background:none;border-color:transparent;box-shadow:none;transform:none}
.gb-chip.fly{position:fixed;z-index:99;width:auto;min-height:38px;padding:4px 14px;pointer-events:none;background:#fff;border-color:var(--gd);box-shadow:0 10px 24px rgba(14,95,114,.3);transform:translate(-50%,-50%) rotate(-2deg);transition:none}
.gb-tools{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px}
.gb-tools button{touch-action:none;height:58px;display:grid;place-items:center;align-content:center;gap:2px;padding:0;border:1.5px solid var(--gl);border-radius:7px;background:#fff;color:var(--gi);font-weight:500}
.gb-tools button:hover{box-shadow:0 2px 6px rgba(14,95,114,.2)}.gb-tools button[aria-pressed=true]{border-color:var(--gt);background:#cdeaf3;box-shadow:inset 0 0 0 1px var(--gt)}
.gb-tools svg,.gb-ring svg,.gb-ib svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.gb-tools svg{width:26px;height:26px;color:var(--gi)}.gb-ghost{position:fixed;z-index:99;pointer-events:none;transform:translate(-50%,-50%);color:var(--gi)}.gb-ghost svg{display:block;width:40px;height:40px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.gb-board{grid-area:board;display:flex;flex-direction:column;min-width:0;background:#fff;border-left:1.5px solid var(--gl);border-radius:0 11px 11px 0}
.gb-paper{position:relative;flex:1;padding:0;outline:none}.gb-paper svg.gb-g{display:block;width:100%;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overflow:visible}.gb-paper.draw svg.gb-g{cursor:crosshair}
.gb-g:focus:not(:focus-visible){outline:none}.gb-paper:focus-visible{box-shadow:inset 0 0 0 3px #e07b00}
.gb-paper text{font-family:"InterSupSub","Inter",Arial,sans-serif}
.gb .gb-in,.gb .gb-lab{position:absolute;min-width:0;margin:0;padding:0;border:1.5px solid #9fbcc5;border-radius:7px;background:#fff;color:var(--gi);font:600 16px "InterSupSub","Inter",Arial,sans-serif;text-align:center;transition:border-color .12s,box-shadow .12s}
.gb .gb-in:hover,.gb .gb-lab:hover{border-color:var(--gd)}.gb .gb-in:focus,.gb .gb-lab:focus{outline:none;border-color:var(--gd);box-shadow:0 0 0 3px rgba(64,186,210,.3)}
.gb .gb-lab{padding:0 6px;font-weight:700}.gb .gb-lab::placeholder{color:#5f6b72;font-weight:400;opacity:1}
.gb-drop{position:absolute;display:flex;align-items:center;justify-content:center;border:1.5px dashed #8fa5ad;border-radius:8px;background:#f8fbfc;color:#4a5257;padding:0 6px;line-height:1.2!important;white-space:nowrap;transition:background .12s,border-color .12s}
.gb-drop:hover{background:#eef9fb;border-color:var(--gd)}.gb.drag .gb-drop.over{background:#cdeaf3;border-style:solid}.gb-drop.gb-on{border-color:transparent;background:none;color:var(--gi);font-weight:700!important;cursor:grab!important;touch-action:none}
.gb-drop span{display:inline-flex;align-items:center;gap:6px;border-radius:7px;padding:4px 8px;transition:background .12s}.gb-drop svg{width:14px;height:14px;fill:none;stroke:var(--gd);stroke-width:3;stroke-linecap:round;opacity:0;margin-right:-20px;transition:opacity .12s,margin .12s}.gb-drop.gb-on:hover span,.gb-drop.gb-on:focus-visible span{background:#cdeaf3}.gb-drop.gb-on:hover svg,.gb-drop.gb-on:focus-visible svg{opacity:1;margin-right:0}
@media(hover:none){.gb-drop svg{opacity:1;margin-right:0}}
/* a number that is typed in looks like the rest of the axis. The underline shows that it can still be changed */
.gb .gb-in{border-color:var(--gd);background:#eef9fb}
.gb .gb-in.gb-set:not(:focus){border-color:transparent;background:linear-gradient(var(--gt),var(--gt)) 50% 100%/30px 2px no-repeat}.gb .gb-in.gb-set:not(:focus):hover{background-color:#eef9fb;border-color:var(--gd)}
.gb .gb-in:focus{background:#fff}.gb .gb-in.gb-no:not(:focus){border-color:${BAD};background:#fde8e8}
.gb-turn{transform:rotate(-90deg)}
.gb-tick{animation:gb-in .3s both}@keyframes gb-in{from{opacity:0;transform:translateY(5px)}}
.gb-pop{animation:gb-pop .45s ease-out both;transform-box:fill-box;transform-origin:center}@keyframes gb-pop{from{opacity:.8;transform:scale(.4)}to{opacity:0;transform:scale(1.6)}}
.gb-bar{min-height:58px;padding:9px 10px 9px 16px;border-top:1.5px solid var(--gl);border-radius:0 0 11px 0;display:flex;align-items:center;justify-content:space-between;gap:12px;color:#4a5257}
.gb-bar.good{background:#e3f6ea;color:${GOOD};font-weight:600}.gb-bar.bad{background:#fde8e8;color:${BAD};font-weight:600}
.gb-acts{display:flex;gap:6px;flex:none}.gb-ib{width:38px;height:38px;display:grid;place-items:center;border:1.5px solid var(--gl);border-radius:8px;background:#fff;color:var(--gd);padding:0}.gb-ib:hover{border-color:var(--gt);background:#eef9fb}.gb-ib:disabled{opacity:.35;cursor:default!important}.gb-ib svg{width:20px;height:20px}.gb-acts{position:relative}.gb-bar p{display:grid;align-content:center}.gb-bar:is(.good,.bad,.ask) p{background-position:left center!important}
.gb-save{position:absolute;right:0;bottom:46px;z-index:6;display:grid;gap:2px;padding:6px;border-radius:10px;background:#fff;border:1.5px solid var(--gl);box-shadow:0 8px 28px rgba(14,95,114,.24)}.gb-save button{height:38px;padding:0 14px;border:0;border-radius:7px;background:none;text-align:left;white-space:nowrap;font-weight:500;color:var(--gi)}.gb-save button:hover{background:#e6f6fa}
.gb-drop.gb-bad{color:${BAD}}.gb .gb-lab.gb-bad{border-color:${BAD};background:#fde8e8}
.gb-model{margin-top:14px;border:1.5px solid var(--gl);border-radius:12px;padding:12px 16px;background:#fff}.gb-model .gb-main{display:block;border:0}.gb-model .gb-tray,.gb-model .gb-bar,.gb-model .gb-res{display:none}.gb-model .gb-board{border:0}.gb-auto .gb-main{display:block;border:0;background:none}.gb-auto .gb-tray,.gb-auto .gb-bar,.gb-auto .gb-res{display:none}.gb-auto .gb-board{border:0}.gb-model .gb-paper{max-width:560px;width:100%;margin:0 auto}
/* the quick menu, with the look of the Lewis builder's */
.gb-ring{position:absolute;width:0;height:0;z-index:5}.gb-ring::before{content:"";position:absolute;left:-106px;top:-106px;width:212px;height:212px;border-radius:50%;background:rgba(245,250,251,.97);border:1.5px solid var(--gl);box-shadow:0 8px 28px rgba(14,95,114,.24)}
.gb-ring button{position:absolute;transform:translate(-50%,-50%);width:52px;height:52px;padding:0;border-radius:50%;display:grid;place-items:center;border:1.5px solid var(--gl);background:#fff;color:var(--gi);font-size:14px;line-height:1.2;font-weight:600}.gb-ring button svg{color:var(--gi);width:26px;height:26px}
.gb-ring button:hover,.gb-ring button:focus-visible{border-color:var(--gt);background:#cdeaf3}.gb-ring button:disabled{opacity:.4;background:#fff;border-color:var(--gl);cursor:default}.gb-ring .mid{width:40px;height:40px}.gb-ring .mid svg{color:var(--gd);width:20px;height:20px}.gb-ring .mid.none svg{color:#a3b5bc}
/* results */
.gb-res{grid-area:res;padding:0 14px 14px;display:grid;gap:10px;align-content:start}
.gb-score{display:flex;align-items:center;gap:10px;padding-top:12px;border-top:1.5px solid var(--gl)}.gb-score b{font-size:20px;white-space:nowrap}.gb-score span{display:flex;gap:4px;flex:1}.gb-score i{height:8px;flex:1;border-radius:4px;background:#d6e1e5}.gb-score i.on{background:${GOOD}}
.gb-row{display:grid;grid-template-columns:22px minmax(0,1fr);gap:0 8px}.gb-row svg{width:20px;height:20px;margin-top:2px}.gb-row p{grid-column:2;color:#4a5257}.gb-res.old .gb-row{opacity:.65}
.gb-more{display:grid;gap:12px;margin-top:14px;justify-items:start}.gb-key{display:flex;flex-wrap:wrap;gap:4px 18px}.gb-key span{display:inline-flex;gap:8px;align-items:center}.gb-key i{width:26px;height:0;border-top:4px solid}
.gb-cmp{border-collapse:collapse;background:#fff}.gb-cmp td,.gb-cmp th{padding:6px 14px;border:1px solid var(--gl);text-align:center;font-weight:600}.gb-cmp td{font-weight:400}.gb-done{background:#f3fafc;border:1.5px solid var(--gl);border-radius:10px;padding:10px 14px}
.gb-src{font-size:14px;color:#5f6b72;margin-top:12px!important}
@media(max-width:820px){.gb-main{grid-template-columns:minmax(0,1fr);grid-template-rows:none;grid-template-areas:"tray" "board" "res"}.gb-board{border-left:0;border-top:1.5px solid var(--gl);border-radius:0}.gb-bar{border-radius:0 0 11px 11px}.gb-tray{padding:10px;gap:10px}.gb-tray td{padding:1px 6px}.gb-tray th{padding:4px}.gb-chip{min-height:38px}.gb-tools button{height:42px;grid-auto-flow:column;justify-content:center;gap:7px}.gb-tools svg{width:22px}}
@media(max-width:370px){.gb-tools button{gap:4px}.gb-tools svg{width:16px}}@media(max-width:600px){.gb-top{align-items:flex-start}.gb-top p{font-size:16px;line-height:1.45}.gb-bar{flex-direction:column;align-items:stretch;gap:8px;padding:9px 10px 9px 12px;min-height:106px}.gb-acts{justify-content:flex-end}}@media(max-width:480px){.gb-nav{gap:4px;flex-wrap:nowrap}.gb-nav button{min-width:0;flex:1 1 30px;padding:0;height:36px}.gb-nav .free{flex:0 0 58px;margin:0;padding:0}.gb-nav .free span{display:none}.gb-own{max-height:250px}}
@media(prefers-reduced-motion:reduce){.gb *{animation:none!important;transition:none!important}.gb-pop{display:none}}`;
const ICON={save:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M4 17v3h16v-3"/></svg>',undo:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5 4 9l4 4"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',redo:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m16 5 4 4-4 4"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/></svg>',bin:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>',x:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',chk:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>',
  pts:`<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><circle cx="5" cy="18" r="2"/><circle cx="12" cy="11" r="2"/><circle cx="19" cy="6" r="2"/></g></svg>`,line:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19L20 5"/></svg>`,curve:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4C5 15 9 19 20 20"/></svg>`,
  yes:`<svg viewBox="0 0 24 24" role="img" aria-label="Correct"><path d="M4 13l5 5L20 6" fill="none" stroke="${GOOD}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,no:`<svg viewBox="0 0 24 24" role="img" aria-label="Needs work"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="${BAD}" stroke-width="3.4" stroke-linecap="round"/></svg>`};
/* the save button makes a picture */
function saver(btn,fig,say,name,book){ let pop=null; const close=()=>{ if(pop){ pop.remove(); pop=null; btn.setAttribute("aria-expanded","false"); } };
  btn.setAttribute("aria-haspopup","menu"); btn.addEventListener("click",()=>{ if(pop) return close(); pop=document.createElement("div"); pop.className="gb-save"; pop.setAttribute("role","menu"); pop.innerHTML=[...(book&&A.Notebook&&A.Notebook.keep?[["book","Add to my notebook"]]:[]),["file","Download picture"],["copy","Copy picture"]].map(([k,t])=>`<button type="button" data-tok role="menuitem" data-k="${k}">${t}</button>`).join(""); btn.parentNode.append(pop); btn.setAttribute("aria-expanded","true");
    pop.addEventListener("click",async e=>{ const b=e.target.closest("[data-k]"); if(!b) return; const k=b.dataset.k; close(); if(k==="book") return book()?say("Added to your notebook.","good"):say("This browser has no room left for new notes.","bad"); try{ if(k==="copy"){ await navigator.clipboard.write([new ClipboardItem({"image/png":picture(fig())})]); return say("Copied. Paste the picture into a document or slide.","good"); }
      const u=URL.createObjectURL(await picture(fig())), a=document.createElement("a"); a.href=u; a.download=name; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); say("The picture is in your downloads.","good"); }
      catch(_){ say(k==="copy"?"This browser does not allow copying here. Download the picture instead.":"The picture could not be made. Try again.","bad"); } }); });
  document.addEventListener("pointerdown",e=>{ if(pop&&!pop.contains(e.target)&&!btn.contains(e.target)) close(); }); btn.parentNode.addEventListener("keydown",e=>{ if(e.key==="Escape"&&pop){ close(); btn.focus(); } }); }
/* the part of a question that a saved graph needs */ const keepQ=(q,K)=>K.reduce((o,k)=>{ if(q[k]!=null) o[k]=q[k]; return o; },{});
let uid=0;

/* ---------- the builder ---------- */
const style=()=>{ if(!document.getElementById("gb-css")){ const st=document.createElement("style"); st.id="gb-css"; st.textContent=CSS; document.head.append(st); } };
G.build=function(host,q){ if(q.curve) return G.curve(host,q); style(); if(q.free) q=Object.assign({},q,{labels:"type",x:{name:"x",unit:""},y:{name:"y",unit:""},data:[]});
  const id="gb"+(++uid), given=q.given||[], has=k=>given.includes(k), ttl=o=>o.name+(o.unit?` (${o.unit})`:""), txt=(i,j)=>q.text?q.text[i][j]:fa(q.data[i][j],j?q.y:q.x), table=!has("points");
  const type=q.labels==="type"&&!has("axes"), start=()=>({...(q.free?{tab:[]}:{}),lab:{x:"",y:""},ax:has("axes")?{x:"x",y:"y"}:{x:null,y:null},sc:has("scale")?{x:q.scale.x.slice(),y:q.scale.y.slice()}:{x:[0,NaN],y:[0,NaN]},pts:has("points")?q.data.map(r=>r.slice()):[],fit:null});
  let s=start(), past=[], next=[], over=null, fresh=0, pop=null, rubber=null, still="", tool=q.model?"":has("points")?"line":"pts", R=null, tries=q.tries||0, first=null, fig=null, hold=null, cur=null, g=null, stroke=null, pick=null, foc=null;
  const TOOLS=[["pts","Points"],["line","Line"],["curve","Curve"]].filter(t=>t[0]==="pts"?table:!has("fit"));
  host.innerHTML=`<div class="${q.bare?"":"lab-b "}gb">${q.task?`<div data-r="task"></div>`:""}${q.story||q.check!==false?`<div class="gb-top">${q.story?`<p>${q.story}${q.source?`<small>${q.source}</small>`:""}</p>`:""}${q.check===false?"":`<button type="button" data-tok class="gb-check" data-r="chk">Check</button>`}</div>`:""}
   <div class="gb-main"><div class="gb-tray">${q.free?`<div class="gb-own"><table><thead><tr>${["x","y"].map(k=>`<th><textarea data-h="${k}" rows="1" class="nofmt" data-nofmt autocomplete="off" maxlength="60" placeholder="${k}: name (unit)" aria-label="Name and unit of the ${k}-axis variable"></textarea></th>`).join("")}</tr></thead><tbody data-r="own"></tbody></table></div>`:table&&!(q.hideTable&&(type||has("axes")))?`<table><thead><tr>${["x","y"].map(k=>`<th>${has("axes")||type?ttl(q[k]):`<button type="button" data-tok class="gb-chip" data-v="${k}">${ttl(q[k])}</button>`}</th>`).join("")}</tr></thead><tbody>${q.data.map((_,i)=>`<tr><td>${txt(i,0)}</td><td>${txt(i,1)}</td></tr>`).join("")}</tbody></table>`:""}
     <div class="gb-tools" role="group" aria-label="What to draw"${has("fit")?" hidden":""}>${TOOLS.map(t=>`<button type="button" data-tok data-t="${t[0]}">${ICON[t[0]]}<span>${t[1]}</span></button>`).join("")}</div></div>
    <div class="gb-board"><div class="gb-paper" data-r="paper" tabindex="0" role="group" aria-label="Graph paper. Use the arrow keys to move, Enter to place, and Delete to remove a point. Shift and F10 opens a quick menu."><svg class="gb-g" data-r="svg"></svg>${has("axes")?"":["x","y"].map(k=>type?`<input class="gb-lab nofmt" data-nofmt data-ov="ok" data-l="${k}" type="text" autocomplete="off" spellcheck="true" maxlength="60" placeholder="Type a label" aria-label="Label for the ${k}-axis">`:`<button type="button" data-tok class="gb-drop" data-ov="ok" data-d="${k}"></button>`).join("")}${has("scale")?"":["x0","x1","y0","y1"].map(k=>`<input class="gb-in nofmt" data-nofmt data-ov="ok" data-s="${k}" inputmode="decimal" autocomplete="off" aria-label="${k[0]}-axis, ${k[1]==="0"?"first":"second"} number">`).join("")}<div class="gb-ring" data-r="ring" data-ov="ok" role="menu" aria-label="Quick menu" hidden></div></div>
     <div class="gb-bar" data-r="bar"><p data-r="msg" role="status" aria-live="polite"></p><div class="gb-acts">${[["undo","Undo"],["redo","Redo"],["bin","Clear the graph"],["save","Save picture"]].map(t=>`<button type="button" data-tok class="gb-ib" data-r="${t[0]}" aria-label="${t[1]}" title="${t[1]}">${ICON[t[0]]}</button>`).join("")}</div></div></div>
    <div class="gb-res" data-r="res" aria-live="polite" hidden></div></div>
   <div class="gb-more" data-r="more" hidden></div><div class="gb-model" data-r="model" hidden></div>${q.source&&!q.story?`<p class="gb-src">${q.source}</p>`:""}</div>`;
  const $=k=>host.querySelector(`[data-r="${k}"]`), $$=k=>[...host.querySelectorAll(k)], paper=$("paper"), svg=$("svg"), tk=q.task&&A.TASK?A.TASK($("task")):null; if(A.LOOK&&A.LOOK.on) A.LOOK.on(host);
  /* The bar keeps one height, or the graph would move under the pointer when a message changes. It has room for the longest direction at this width,
     and it never gets shorter after a longer hint */
  let room=0, roomW=0; const tall=()=>{ const m=$("msg"), w=paper.clientWidth; if(!w) return; if(w!==roomW){ roomW=w; room=0; m.style.minHeight=""; const t=m.textContent, c=$("bar").className, u=k=>q[k]&&q[k].unit||""; $("bar").className="gb-bar good";
      ["Label each axis with a variable from the table and its unit.",SWAP,"The independent variable is on the x-axis. "+SCALE("each axis"),...["x","y"].map(k=>`On the ${k}-axis, one square is 0.000 ${u(k)}. ${SCALE("the y-axis")}`),`On the y-axis, one square is 0.000 ${u("y")}. ${PLOT}`,PLOT+QUICK,FIT+QUICK,"Click where the other end of the line goes. Press Escape to stop."].forEach(x=>{ m.textContent=x; room=Math.max(room,Math.ceil(m.getBoundingClientRect().height)); }); m.textContent=t; $("bar").className=c; }
    room=Math.max(room,Math.ceil(m.getBoundingClientRect().height)); m.style.minHeight=room+"px"; };
  const SCALE=a=>`Type the first two numbers on ${a}. The rest fill in.`, PLOT="Click the graph to plot each row of the table.", FIT="Choose Line or Curve, then draw your best fit across the graph.", QUICK=" Right-click for a quick menu.", SWAP="Which variable did the experimenter choose? It goes on the x-axis. Drag a label to the other axis to switch them.";
  /* the bar always says what to do next */
  const say=(t,c="")=>{ $("bar").className="gb-bar "+(A.FB?A.FB.tone(c,t):c); still=t; $("msg").textContent=t||idle(); tall(); }, then=(t,c)=>say(t+" "+step(),c), idle=()=>step()+(ready()&&!R&&!touchy&&$("paper").clientWidth>=460?QUICK:""), touchy=!!(globalThis.matchMedia&&matchMedia("(hover:none)").matches);
  const X=()=>G.scaleOf(s.sc.x), Y=()=>G.scaleOf(s.sc.y), sync=()=>{ if(q.free){ Object.assign(q,freeData(s)); s.pts=q.data.map(p=>p.slice()); s.ax={x:s.lab.x.trim()?"x":null,y:s.lab.y.trim()?"y":null}; } else if(type) s.ax=axes(q,s); }, swapped=()=>s.ax.x==="y"&&s.ax.y==="x", ready=()=>!!((q.free||(type?s.lab.x.trim()&&s.lab.y.trim()&&!swapped():s.ax.x==="x"&&s.ax.y==="y"))&&X()&&Y());
  /* units of the data <-> pixels */
  const px=p=>[g.x0+(p[0]-X().lo)/X().sq*g.c,g.y0-(p[1]-Y().lo)/Y().sq*g.c], un=p=>[X().lo+(p[0]-g.x0)/g.c*X().sq,Y().lo+(g.y0-p[1])/g.c*Y().sq], inside=(p,m=0)=>p[0]>=g.x0-m&&p[0]<=g.x0+N*g.c+m&&p[1]<=g.y0+m&&p[1]>=g.y0-N*g.c-m, lim=p=>[clamp(p[0],g.x0,g.x0+N*g.c),clamp(p[1],g.y0-N*g.c,g.y0)];
  const snap=()=>JSON.stringify(s,(k,v)=>Number.isNaN(v)?"":v), keep=w=>{ past.push(w); next=[]; if(past.length>200) past.shift(); }, save=()=>keep(snap());
  /* a change clears the marks on the graph. The hints stay, so students can read them while they fix it, and so the page does not jump during a drag */
  const changed=()=>{ if(R){ R=null; $("res").classList.add("old");  } };
  /* Free draw: the first row that is not finished, and whether there is enough to plot */
  const half=()=>s.tab.findIndex(r=>r.some(v=>v.trim())&&!r.every(v=>Number.isFinite(num(v)))), data=()=>!q.free||q.data.length>=3&&half()<0&&new Set(q.data.map(p=>p[0])).size>1, DATA=()=>half()>=0?`Row ${half()+1} of your table needs two numbers.`:q.data.length>=3?"All of your x values are the same. Change the table.":ready()?"Click the graph to add points, or type them in the table. You need at least 3.":"Type your data in the table. To add points by clicking the graph, set the scale of each axis first.", full=()=>ready()&&(!q.free||!!(s.lab.x.trim()&&s.lab.y.trim())&&data());
  const step=()=>{ if(q.free&&!(s.lab.x.trim()&&s.lab.y.trim())) return "Name the variables in your table, with their units. The one that you changed goes on the x-axis."; if(!data()) return DATA(); if(type&&!(s.lab.x.trim()&&s.lab.y.trim())) return "Label each axis with a variable from the table and its unit."; if(!type&&(!s.ax.x||!s.ax.y)) return "Drag each variable from the table to its axis."; if(!X()||!Y()) return SCALE(!X()&&!Y()?"each axis":X()?"the y-axis":"the x-axis"); if(table&&s.pts.length<q.data.length) return PLOT; if(!has("fit")&&(!s.fit||s.fit.p.length<2)) return q.free&&R?"You can add a line or curve of best fit.":FIT; if(R&&R.score===R.of) return "Your graph is complete."; if(R) return "Fix the part marked red, then check again."; return q.check===false?"Your graph is ready. You can still drag any part of it.":"Drag any part to adjust it, or click Check."; };
  /* min = 3.5 screen pixels in grid squares, so a small screen is not graded more strictly than a finger can point */
  let told=null; const value=()=>JSON.parse(JSON.stringify({tab:s.tab,lab:s.lab,ax:type?undefined:s.ax,sc:s.sc,pts:s.pts,fit:s.fit,min:g?+(3.5/g.c).toFixed(3):0}));
  const T=(x,y,t,o={})=>`<text x="${f1(x)}" y="${f1(y)}" text-anchor="${o.a||"middle"}" font-size="${o.fs||14}" font-weight="${o.w||600}" fill="${o.c||"#5f6b72"}"${o.r?` transform="rotate(-90 ${f1(x)} ${f1(y)})"`:""}>${t}</text>`;
  const dstr=L=>L.map((p,i)=>(i?"L":"M")+f1(p[0])+" "+f1(p[1])).join("");
  const mine=()=>{ if(!s.fit) return null; const K=s.fit.p.map(px); return K.length<2?K:s.fit.t==="line"?K:sample(spline(K),K[0][0],K[K.length-1][0],160); };
  const near=(p,L,r)=>{ let b=-1, d=r; L.forEach((k,i)=>{ const e=hyp(p[0]-k[0],p[1]-k[1]); if(e<d){ d=e; b=i; } }); return b; };

  function draw(){ const W=paper.clientWidth; if(!W) return; const sm=W<460, noS=has("scale"), iw=sm?50:62, lh=sm?34:30, top0=sm?52:22, x0=sm?iw+10:lh+iw+24, foot=noS?has("axes")?66:80:has("axes")?91:103, c=clamp((innerHeight-250-top0-foot)/N,sm?1:20,28), cc=Math.min(c,(W-x0-(sm?24:34))/N); return paint(W,sm,noS,iw,lh,top0,sm?x0:x0+Math.max(0,(W-x0-34-N*cc)/2),cc,foot); }
  function paint(W,sm,noS,iw,lh,top0,x0,c,foot){ const y0=top0+N*c, H=y0+foot; g={W,H,x0,y0,c,sm}; svg.setAttribute("viewBox",`0 0 ${W} ${f1(H)}`); svg.style.height=f1(H)+"px";
    const S={x:X(),y:Y()}, w=N*c, fs=14, wide=t=>[...t].reduce((w,ch)=>w+(/[.,]/.test(ch)?4:8.9),0), xt=S.x?[0,1,2,3,4].map(n=>fa(S.x.lo+n*S.x.step,q[s.ax.x])):[], soon=(x,y)=>`<rect x="${f1(x)}" y="${f1(y)}" width="30" height="8" rx="4" fill="#e3ecef"/>`;
    /* on a small phone, an x-axis number that would touch the next one is left out */
    for(let n=3, k=4;xt.length&&n>=(has("scale")?1:2);n--){ if((wide(xt[n])+wide(xt[k]))/2>(k-n)*EV*c-5||n===2&&!has("scale")&&(wide(xt[2])+wide(xt[1]))/2>EV*c-5) xt[n]=""; else k=n; } let grid=`<rect x="${x0}" y="${f1(y0-w)}" width="${f1(w)}" height="${f1(w)}" fill="#fff"/>`, lab="";
    for(let i=0;i<=N;i++){ const m=i%EV===0, a=`stroke="${m?"#a9bac1":"#dfe7eb"}" stroke-width="${m?1.4:1}"`; grid+=`<path d="M${f1(x0+i*c)} ${f1(y0)}v${f1(-w)}M${x0} ${f1(y0-i*c)}h${f1(w)}" ${a}/>`;
      if(m){ const n=i/EV; if(has("scale")||n>1){ lab+=`<g${fresh?` class="gb-tick" style="animation-delay:${(n-2)*90}ms"`:""}>`+T(x0+i*c,y0+(noS?26:39),S.x?xt[n]:"",{fs})+T(x0-6-iw/2,y0-i*c+5,S.y?fa(S.y.lo+n*S.y.step,q[s.ax.y]):"",{fs})+"</g>"; if(!noS&&!S.x) lab+=soon(x0+i*c-15,y0+30); if(!noS&&!S.y) lab+=soon(x0-21-iw/2,y0-i*c-4); if(!has("scale")) lab+=`<path d="M${f1(x0+i*c)} ${f1(y0)}v8" stroke="${INK}" stroke-width="1.6"/>`; } else lab+=`<path d="M${f1(x0+i*c)} ${f1(y0)}v${n||has("scale")?10:0}" stroke="${INK}" stroke-width="1.6"/>`; } }
    if(has("axes")) lab+=T(x0+w/2,H-16,ttl(q.x),{fs:16,w:700,c:INK})+(sm?T(8,30,ttl(q.y),{fs:16,w:700,c:INK,a:"start"}):T(x0-iw-26,y0-w/2,ttl(q.y),{fs:16,w:700,c:INK,r:1}));
    /* the grid line of the number that is being typed */
    if(foc){ const z=foc[1]*EV*c; grid+=`<path d="${foc[0]==="x"?`M${f1(x0+z)} ${f1(y0+12)}V${f1(y0-w)}`:`M${x0-5} ${f1(y0-z)}H${f1(x0+w)}`}" stroke="#40BAD2" stroke-width="3"/>`; }
    let b="", top="";
    if(ready()){ const row=k=>R&&R.rows.find(r=>r.k===k)||{ok:true}, show=R&&R.rows.some(r=>r.k==="fit"&&r.ok); let L=mine();
      if(show&&R.best){ const v=q.data.map(r=>r[0]); b+=`<path d="${dstr(sample(R.best.f,Math.min(...v),Math.max(...v)).map(px))}" fill="none" stroke="${TRUE}" stroke-width="3" stroke-linecap="round"/>`; }
      if(q.autoFit&&s.pts.length>=Math.max(2,q.data.length)){ const F=G.fitOf(q.autoFit,s.pts), v=s.pts.map(r=>r[0]); if(F) b+=`<path d="${dstr(sample(F.f,Math.min(...v),Math.max(...v)).map(px))}" fill="none" stroke="${TRUE}" stroke-width="3" stroke-linecap="round"/>`; }
      if(L&&L.length>1) b+=`<path d="${dstr(L)}" fill="none" stroke="${row("fit").ok?MINE:BAD}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
      const pr=sm?5:6; s.pts.forEach((p,i)=>{ const z=px(p); if(!inside(z,1)&&!(hold&&hold.k==="pt"&&hold.i===i)) return; const off=hold&&hold.k==="pt"&&hold.i===i&&hold.off, m=R&&!has("points")?R.marks[i]:null, col=m===false?BAD:MINE; b+=m===false?`<circle cx="${f1(z[0])}" cy="${f1(z[1])}" r="${pr+4}" fill="none" stroke="${BAD}" stroke-width="2.4"/>`:""; b+=`<circle cx="${f1(z[0])}" cy="${f1(z[1])}" r="${pr}" fill="${off?"#fff":col}" stroke="${off?col:INK}" stroke-width="1.5"${off?` stroke-dasharray="3 3"`:""}/>`; });
      if(s.fit&&tool===s.fit.t) s.fit.p.map(px).forEach(z=>top+=`<circle cx="${f1(z[0])}" cy="${f1(z[1])}" r="${sm?7:8}" fill="#fff" fill-opacity=".85" stroke="${row("fit").ok?MINE:BAD}" stroke-width="3"/>`);
      if(pop) top+=`<circle class="gb-pop" cx="${f1(pop[0])}" cy="${f1(pop[1])}" r="16" fill="none" stroke="${MINE}" stroke-width="2.5"/>`;
      if(stroke) b+=`<path d="${dstr(stroke)}" fill="none" stroke="${MINE}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
      const h=hold&&hold.at&&!hold.off?hold.at:cur||(tool==="pts"&&!hold&&!rubber?over:null); if(over&&!cur&&!hold&&!rubber&&tool==="pts"&&near(over,s.pts.map(px),13)<0) top+=`<circle cx="${f1(over[0])}" cy="${f1(over[1])}" r="${pr}" fill="${MINE}" fill-opacity=".35" stroke="${MINE}" stroke-width="1.2"/>`; if(h&&(!hold||hold.k!=="ink")) top=`<path d="M${x0} ${f1(h[1])}H${f1(h[0])}V${f1(y0)}" fill="none" stroke="${ACT}" stroke-width="1.6" stroke-dasharray="5 4"/>`+top+(cur&&!hold?`<circle cx="${f1(h[0])}" cy="${f1(h[1])}" r="9" fill="none" stroke="${ACT}" stroke-width="2"/>`:""); }
    const axes=`<path d="M${x0} ${f1(y0-w)}V${f1(y0)}H${f1(x0+w)}" fill="none" stroke="${INK}" stroke-width="1.75"/>`;
    /* on a touch screen a finger hides the point, so a magnifier shows it */
    let mag=""; if(hold&&hold.touch&&hold.at&&!hold.off&&hold.k!=="ink"){ const [hx,hy]=hold.at, r=48, z=2.4, mx=clamp(hx,r+4,W-r-4), my=hy-r-52>-30?hy-r-52:hy+r+60; mag=`<clipPath id="${id}c"><circle cx="${f1(mx)}" cy="${f1(my)}" r="${r}"/></clipPath><circle cx="${f1(mx)}" cy="${f1(my)}" r="${r}" fill="#fff"/><g clip-path="url(#${id}c)"><use href="#${id}g" transform="translate(${f1(mx-hx*z)} ${f1(my-hy*z)}) scale(${z})"/></g><circle cx="${f1(mx)}" cy="${f1(my)}" r="${r}" fill="none" stroke="${INK}" stroke-width="2.4"/>`; }
    svg.innerHTML=`<clipPath id="${id}p"><rect x="${x0-12}" y="${f1(y0-w-12)}" width="${f1(w+24)}" height="${f1(w+24)}"/></clipPath><g id="${id}g">${grid}${axes}<g${hold&&hold.off?"":` clip-path="url(#${id}p)"`}>${b}${top}</g></g>${lab}<g data-ov="ok" pointer-events="none">${mag}</g>`;
    fig=()=>{ const S2=[], v=k=>k==="x"?S.x:S.y; if(!noS) ["x","y"].forEach(k=>[0,1].forEach(n=>{ const a=s.sc[k][n], z=n*EV*c; if(Number.isFinite(a)) S2.push(k==="x"?T(x0+z,y0+39,fa(a,q[s.ax.x]),{c:INK}):T(x0-12,y0-z+5,fa(a,q[s.ax.y]),{a:"end",c:INK})); }));
      if(!has("axes")){ const t=k=>type?esc(s.lab[k]):s.ax[k]?ttl(q[s.ax[k]]):""; S2.push(T(x0+w/2,y0+78,t("x"),{fs:16,w:700,c:INK}),sm?T(8,30,t("y"),{fs:16,w:700,c:INK,a:"start"}):T(x0-iw-10-lh/2,y0-w/2,t("y"),{fs:16,w:700,c:INK,r:1})); }
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${f1(H)}"><clipPath id="p"><rect x="${x0-12}" y="${f1(y0-w-12)}" width="${f1(w+24)}" height="${f1(w+24)}"/></clipPath>${grid}${axes}<g clip-path="url(#p)">${b}</g>${lab}${S2.join("")}</svg>`; };
    /* boxes on the axes */
    const place=(e,l,t,w2,h2)=>{ e.style.cssText=`left:${f1(l)}px;top:${f1(t)}px;width:${f1(w2)}px;height:${f1(h2)}px`; };
    $$("[data-s]").forEach(e=>{ const k=e.dataset.s[0], n=+e.dataset.s[1], z=n*EV*c, a=s.sc[k], set=!!G.scaleOf(a), xw=sm?Math.max(Math.min(54,EV*c-8),set?wide(e.value)+8:0):66; k==="x"?place(e,x0+z-xw/2,y0+20,xw,27):place(e,x0-iw-6,y0-z-13.5,iw,27); const on=document.activeElement===e; e.style.setProperty("font-size",on?"16px":"14px","important"); if(set&&!on){ const u=Math.min(iw-10,e.value.length*8); e.style.backgroundSize=`${u}px 2px`; }
      /* both numbers on an axis keep their boxes until the scale works */ const no=R&&R.rows.find(r=>r.k==="scale"&&!r.ok&&r.say.includes(k+"-axis")); e.classList.toggle("gb-set",set&&!no); e.classList.toggle("gb-no",!!no||n===1&&Number.isFinite(a[0])&&Number.isFinite(a[1])&&!G.scaleOf(a)); });
    /* the y-axis label is turned beside the graph. On a phone it sits above the graph, where it is easier to read and reach */
    const LW=Math.min(w-20,300); $$("[data-d],[data-l]").forEach(e=>{ const k=e.dataset.d||e.dataset.l; e.classList.toggle("gb-turn",k==="y"&&!sm); e.classList.toggle("gb-bad",!!R&&R.rows.some(r=>r.k==="axes"&&!r.ok)); k==="x"?place(e,x0+w/2-LW/2,y0+56,LW,34):sm?place(e,8,8,Math.min(W-16,260),32):place(e,x0-iw-16-lh/2-LW/2,y0-w/2-lh/2,LW,lh);
      if(e.dataset.d){ const v=s.ax[k]; e.classList.toggle("gb-on",!!v); const h=v?`<span>${ttl(q[v])}${ICON.x}</span>`:"Drag a variable here"; if(e._h!==h) e.innerHTML=e._h=h; e.title=v?"Click to take this label off":""; e.setAttribute("aria-label",v?`${ttl(q[v])}, on the ${k}-axis. Click to take it off.`:`Drag a variable here, to the ${k}-axis`); } else if(document.activeElement!==e) e.value=s.lab[k]; });
    $$(".gb-chip").forEach(e=>{ e.classList.toggle("gone",s.ax.x===e.dataset.v||s.ax.y===e.dataset.v); e.setAttribute("aria-pressed",pick===e.dataset.v); });
    $$("[data-t]").forEach(e=>e.setAttribute("aria-pressed",e.dataset.t===tool)); $("undo").disabled=!past.length; $("redo").disabled=!next.length; $("bin").disabled=!(table&&s.pts.length||s.fit||q.free&&(s.tab.length||s.lab.x||s.lab.y)); $("save").disabled=!ready(); if(!still) $("msg").textContent=idle(); tall(); paper.classList.toggle("draw",ready());
    if(q.onChange&&!hold){ const w=value(), v=JSON.stringify(Object.assign({},w,{min:0})); if(v!==told){ const go=told!==null; told=v; if(go) q.onChange(w); } }
    if(tk&&!rubber){ const d=step(); tk.set({do:d}); } }
  /* the table of Free draw always has an empty row at the end */
  const rowsOwn=()=>{ if(!q.free) return; const B=$("own"), n=Math.min(40,Math.max(6,s.tab.length+1)); while(B.children.length<n){ const i=B.children.length, tr=document.createElement("tr"); tr.innerHTML=[0,1].map(j=>`<td><input data-v="${i},${j}" class="nofmt" data-nofmt type="text" inputmode="decimal" autocomplete="off" aria-label="Row ${i+1}, ${j?"y":"x"} value"></td>`).join(""); B.append(tr); } while(B.children.length>n) B.lastChild.remove();
    B.querySelectorAll("input").forEach(e=>{ const [i,j]=e.dataset.v.split(","), v=(s.tab[i]||["",""])[j]; if(document.activeElement!==e) e.value=v; e.classList.toggle("gb-nan",!!v.trim()&&!Number.isFinite(num(v))&&document.activeElement!==e); }); $$("[data-h]").forEach(e=>{ if(document.activeElement!==e) e.value=s.lab[e.dataset.h]; e.style.paddingTop="0"; e.style.height="20px"; const h=e.scrollHeight; e.style.height="48px"; e.style.paddingTop=h>24?"4px":"14px"; }); };
  const fill=()=>{ rowsOwn(); $$("[data-s]").forEach(e=>{ if(document.activeElement!==e) e.style.fontSize="14px"; const v=s.sc[e.dataset.s[0]][+e.dataset.s[1]]; if(document.activeElement!==e) e.value=Number.isFinite(v)?fa(v,q[s.ax[e.dataset.s[0]]]):""; }); };

  /* ---- axis labels: drag a column heading to an axis, or click it and then the axis ---- */
  const label=(k,v)=>{ if(s.ax[k]===v) return; save(); changed(); const o=k==="x"?"y":"x"; if(s.ax[o]===v) s.ax[o]=s.ax[k]; s.ax[k]=v; pick=null; if(s.ax.x&&s.ax.y){ if(s.ax.x==="x") then("The independent variable is on the x-axis.","good"); else { say(SWAP,"bad"); if(first===null) first=-1; } } else say(""); draw(); };
  const peel=k=>{ save(); changed(); s.ax[k]=null; pick=null; draw(); say(`The ${k}-axis label is off. Drag a column heading to this axis.`); };
  $$(".gb-chip,[data-d]").forEach(e=>{ const axis=e.dataset.d, name=()=>axis?s.ax[axis]:e.dataset.v; let fly=null, from=null; const over=ev=>$$("[data-d]").find(d=>{ const r=d.getBoundingClientRect(), m=26; return ev.clientX>r.left-m&&ev.clientX<r.right+m&&ev.clientY>r.top-m&&ev.clientY<r.bottom+m; }), end=()=>{ if(fly) fly.remove(); fly=from=null; host.querySelector(".gb").classList.remove("drag"); $$("[data-d]").forEach(d=>d.classList.remove("over")); };
    e.addEventListener("pointerdown",ev=>{ if(ev.button||ev.ctrlKey||!name()) return; from=[ev.clientX,ev.clientY]; try{ e.setPointerCapture(ev.pointerId); }catch(_){} });
    e.addEventListener("pointermove",ev=>{ if(!from) return; if(!fly&&hyp(ev.clientX-from[0],ev.clientY-from[1])>6){ fly=document.createElement("div"); fly.className="gb-chip fly"; fly.textContent=ttl(q[name()]); host.querySelector(".gb").append(fly); host.querySelector(".gb").classList.add("drag"); } if(fly){ fly.style.left=ev.clientX+"px"; fly.style.top=ev.clientY+"px"; const o=over(ev); $$("[data-d]").forEach(d=>d.classList.toggle("over",d===o)); const b=$$("[data-d]").map(d=>d.getBoundingClientRect()); if(ev.clientY>innerHeight-60&&b.some(z=>z.bottom>innerHeight)) scrollBy(0,12); else if(ev.clientY<90&&b.some(z=>z.top<60)) scrollBy(0,-12); } });
    e.addEventListener("pointerup",ev=>{ const was=fly, d=fly&&over(ev); end(); if(was){ e._drag=1; setTimeout(()=>e._drag=0,0); if(d) label(d.dataset.d,name()); else if(axis) peel(axis); } }); e.addEventListener("pointercancel",end);
    if(!axis) e.addEventListener("click",()=>{ if(e._drag) return; pick=pick===e.dataset.v?null:e.dataset.v; say(pick?"Now click an axis.":""); draw(); }); });
  $$("[data-d]").forEach(e=>e.addEventListener("click",()=>{ if(e._drag) return; if(pick) label(e.dataset.d,pick); else if(s.ax[e.dataset.d]) peel(e.dataset.d); else say("Drag a column heading from the table to this axis."); }));

  /* ---- Free draw: typing or pasting a table ---- */
  if(q.free){ const T=host.querySelector(".gb-own"), cell=e=>e.dataset.v.split(",").map(Number), trim=()=>{ while(s.tab.length&&s.tab[s.tab.length-1].every(v=>!v.trim())) s.tab.pop(); }, put1=(i,j,v)=>{ while(s.tab.length<=i) s.tab.push(["",""]); s.tab[i][j]=v; };
    T.addEventListener("focusin",e=>{ e.target._was=snap(); }); T.addEventListener("input",e=>{ const i=e.target; changed(); if(i.dataset.h) s.lab[i.dataset.h]=i.value; else { put1(...cell(i),i.value); trim(); } sync(); rowsOwn(); still=""; draw(); });
    T.addEventListener("change",e=>{ const w=e.target._was, k=e.target.dataset.h; if(k){ s.lab[k]=e.target.value=chem(e.target.value.replace(/\s+/g," ").trim()); sync(); } if(w&&w!==snap()) keep(w); e.target._was=snap(); setTimeout(()=>{ rowsOwn(); fill(); say(""); draw(); },0); });
    T.addEventListener("keydown",e=>{ const i=e.target; if(i.dataset.h&&e.key==="Enter"){ e.preventDefault(); return i.blur(); } if(!i.dataset.v||!/^(Enter|ArrowDown|ArrowUp)$/.test(e.key)) return; e.preventDefault(); const [a,b]=cell(i), n=T.querySelector(`[data-v="${a+(e.key==="ArrowUp"?-1:1)},${b}"]`); if(n) n.focus(); });
    T.addEventListener("paste",e=>{ const i=e.target, x=(e.clipboardData||{getData:()=>""}).getData("text"); if(!i.dataset.v||!/[\t\n]/.test(x.trim())) return; e.preventDefault(); const w=snap(), [a,b]=cell(i), L=x.trim().split(/\r?\n/).map(l=>l.split("\t")); let k=0; 
      /* a row of headings names the variables */
      if(!b&&L[0].length>1&&!L[0].some(v=>Number.isFinite(num(v)))){ const h=L.shift(); ["x","y"].forEach((c,n)=>{ if(!s.lab[c].trim()) s.lab[c]=chem(h[n].trim()); }); }
      L.forEach(l=>{ if(a+k<40) l.slice(0,2-b).forEach((v,n)=>put1(a+k,b+n,v.trim())); k++; }); trim(); changed(); keep(w); i._was=snap(); i.blur(); sync(); fill(); say(""); draw(); }); }

  /* ---- typed labels ---- */
  $$("[data-l]").forEach(e=>{ const k=e.dataset.l; e.addEventListener("focus",()=>e._was=snap()); e.addEventListener("input",()=>{ changed(); s.lab[k]=e.value; sync(); rowsOwn(); draw(); });
    e.addEventListener("change",()=>{ if(q.free) s.lab[k]=e.value=chem(e.value.trim()); if(e._was&&e._was!==snap()) keep(e._was); e._was=snap(); sync(); fill(); if(swapped()){ say("Which variable did the experimenter choose, and which one was measured? The independent variable goes on the x-axis.","bad"); if(first===null) first=-1; } else say(""); draw(); }); e.addEventListener("keydown",ev=>{ if(ev.key==="Enter") e.blur(); }); });

  /* ---- the scale: two numbers on each axis ---- */
  $$("[data-s]").forEach(e=>{ const k=e.dataset.s[0], n=+e.dataset.s[1]; e.addEventListener("focus",()=>{ e._was=snap(); foc=[k,n]; draw(); e.select(); });
    e.addEventListener("input",()=>{ changed(); const was=!!G.scaleOf(s.sc[k]); s.sc[k][n]=num(e.value); fresh=!was&&!!G.scaleOf(s.sc[k]); draw(); fresh=0; });
    e.addEventListener("change",()=>{ if(e._was&&e._was!==snap()) keep(e._was); e._was=snap(); const a=s.sc[k], S=G.scaleOf(a); if(e.value.trim()&&!Number.isFinite(a[n])) say("Type a number without its unit.","bad"); else if(Number.isFinite(a[0])&&Number.isFinite(a[1])&&!S) say("The second number must be larger than the first.","bad"); else if(S) then(`On the ${k}-axis, one square is ${fmt(S.sq)}${s.ax[k]&&q[s.ax[k]]&&q[s.ax[k]].unit?" "+q[s.ax[k]].unit:""}.`); draw(); });
    e.addEventListener("keydown",ev=>{ if(ev.key==="Enter") e.blur(); }); e.addEventListener("blur",()=>{ if(foc&&foc[0]===k&&foc[1]===n){ foc=null; if(!hold) draw(); } }); e.addEventListener("blur",()=>setTimeout(()=>{ if(Number.isFinite(s.sc[k][n])) fill(); },0)); });

  /* ---- points. In Free draw each point is a row of the table, so a change to one changes the other ----
     A clicked value is rounded to what can be read from the grid, and it snaps to a grid line that is very close */
  const places=v=>(String(+v.toPrecision(6)).split(".")[1]||"").length, read1=(v,S)=>{ const k=(v-S.lo)/S.sq, e=Math.floor(Math.log10(S.sq/5)+1e-9), d=Math.max(0,-e); return Math.abs(k-Math.round(k))<.15?(S.lo+Math.round(k)*S.sq).toFixed(Math.max(d,places(S.sq))):(Math.round(v/10**e)*10**e).toFixed(d); }, rowOf=i=>{ let n=-1; return s.tab.findIndex(r=>r.every(v=>Number.isFinite(num(v)))&&++n===i); }, typed=u=>[read1(u[0],X()),read1(u[1],Y())], linked=()=>{ sync(); rowsOwn(); };
  const ptAdd=u=>{ if(!q.free) return s.pts.push(u); s.tab.push(typed(u)); linked(); }, ptSet=(i,u)=>{ if(!q.free) return s.pts[i]=u; const k=rowOf(i); if(k>=0) s.tab[k]=typed(u); linked(); if(hold&&hold.off) s.pts[i]=u; }, ptDel=i=>{ if(!q.free) return s.pts.splice(i,1); const k=rowOf(i); if(k>=0) s.tab.splice(k,1); linked(); };

  /* ---- drawing ---- */
  const why=()=>q.free?"First, type the first two numbers on each axis. Then click the graph to add points.":type&&!(s.lab.x.trim()&&s.lab.y.trim())?"First, type a label for each axis.":type&&!swapped()?"First, type the first two numbers on each axis.":!s.ax.x||!s.ax.y?"First, drag each variable from the table to its axis.":s.ax.x!=="x"?"First, switch the variables. The independent variable goes on the x-axis.":"First, type the first two numbers on each axis.";
  const count=()=>say(s.pts.length>q.data.length?`${s.pts.length} points plotted. The table has ${q.data.length} rows.`:s.pts.length&&s.pts.length<q.data.length?`${s.pts.length} of ${q.data.length} points plotted. Drag a point to move it.`:"");
  /* a click with Line or Curve adds a handle, so two clicks make a line */
  function knot(p){ const u=un(p); if(!s.fit||s.fit.t!==tool||(tool==="line"&&s.fit.p.length>1)) s.fit={t:tool,p:[u]}; else { const K=s.fit.p; if(K.some(k=>Math.abs(px(k)[0]-p[0])<6)) return say("Choose a place farther to the left or right.","bad"); if(K.length>9) return say("Drag a handle to adjust your curve."); K.push(u); K.sort((a,b)=>a[0]-b[0]); } say(s.fit.p.length<2?"Click where the other end goes.":""); }
  /* a freehand stroke becomes a smooth curve with 7 handles */
  function ink(L){ if(L[L.length-1][0]<L[0][0]) L=L.slice().reverse(); const w=L[L.length-1][0]-L[0][0]; let hi=-1e9, back=0; L.forEach(p=>{ hi=Math.max(hi,p[0]); back=Math.max(back,hi-p[0]); }); if(w<2.5*g.c) return "Draw across the graph, from one end of the data to the other."; if(back>1.5*g.c) return "A best-fit curve goes across the graph once. Draw it in one direction."; 
    const E=even(L,121), S=E.map((p,i)=>{ const r=Math.min(3,i,120-i), Q=E.slice(i-r,i+r+1); return [Q.reduce((t,v)=>t+v[0],0)/Q.length,Q.reduce((t,v)=>t+v[1],0)/Q.length]; }), K=[]; even(S,7).forEach(p=>{ if(!K.length||p[0]-K[K.length-1][0]>5) K.push(p); }); if(K.length<2) return "Draw across the graph, from one end of the data to the other."; save(); s.fit={t:"curve",p:K.map(un)}; return ""; }
  const at=e=>{ const r=svg.getBoundingClientRect(); return [(e.clientX-r.left)*g.W/r.width,(e.clientY-r.top)*g.H/r.height]; };
  svg.addEventListener("pointerdown",e=>{ if(e.button||e.ctrlKey||hold||!g) return; const p=at(e), touch=e.pointerType!=="mouse", r=touch?22:13; if(rubber) return stretch(p); if(!inside(p,r)) return; over=null; paper.focus({preventScroll:true}); cur=null; e.preventDefault(); if(!ready()) return say(why(),"ask"); try{ svg.setPointerCapture(e.pointerId); }catch(_){}
    const q0=lim(p); changed(); hold={touch,was:snap(),from:p,at:q0};
    if(tool==="pts"){ const i=near(p,s.pts.map(px),r); if(i>=0){ const z=px(s.pts[i]); Object.assign(hold,{k:"pt",i,d:[z[0]-p[0],z[1]-p[1]],at:z}); } else { ptAdd(un(q0)); Object.assign(hold,{k:"pt",i:s.pts.length-1,d:[0,0],add:1}); } }
    else { const K=s.fit&&s.fit.t===tool?s.fit.p.map(px):[], i=near(p,K,r+2), L=mine(); if(i>=0) Object.assign(hold,{k:"knot",i,d:[K[i][0]-p[0],K[i][1]-p[1]],at:K[i]});
      else if(L&&K.length&&L.length>1&&toPath(p,L)<(touch?14:8)){ if(tool==="line") Object.assign(hold,{k:"all",K,at:null}); else if(K.length<10&&p[0]>K[0][0]&&p[0]<K[K.length-1][0]&&!K.some(k=>Math.abs(k[0]-p[0])<8)){ const z=[p[0],spline(K)(p[0])]; s.fit.p.push(un(z)); s.fit.p.sort((a,b)=>a[0]-b[0]); Object.assign(hold,{k:"knot",i:K.filter(k=>k[0]<p[0]).length,d:[z[0]-p[0],z[1]-p[1]],at:z}); } else hold.k="ink"; }
      else hold.k="ink"; if(hold.k==="ink") hold.L=[q0]; }
    draw(); });
  svg.addEventListener("pointerleave",()=>{ if(over){ over=null; draw(); } });
  svg.addEventListener("pointermove",e=>{ if(!hold&&e.pointerType==="mouse"&&g&&ring.hidden){ const p=at(e); if(rubber){ stroke=[rubber.a,lim(p)]; draw(); return; } const o=ready()&&inside(p,6)?lim(p):null; if(o||over){ over=o; draw(); } return; } if(!hold) return; const p=at(e), h=hold;
    if(h.k==="pt"){ const z=[p[0]+h.d[0],p[1]+h.d[1]]; h.off=!inside(p,h.touch?26:20); h.at=h.off?z:lim(z); ptSet(h.i,un(h.at)); say(h.off?"Let go to remove this point.":""); }
    else if(h.k==="knot"){ const K=s.fit.p.map(px), z=lim([p[0]+h.d[0],p[1]+h.d[1]]); if(s.fit.t==="curve"){ if(h.i>0) z[0]=Math.max(z[0],K[h.i-1][0]+6); if(h.i<K.length-1) z[0]=Math.min(z[0],K[h.i+1][0]-6); } else { const o=K[1-h.i]; if(o&&Math.abs(z[0]-o[0])<2) z[0]=o[0]+(z[0]<o[0]?-2:2); } h.at=z; s.fit.p[h.i]=un(z); if(s.fit.t==="line"&&s.fit.p.length>1&&s.fit.p[0][0]>s.fit.p[1][0]){ s.fit.p.reverse(); h.i=1-h.i; } }
    else if(h.k==="all"){ const lo=[Math.min(...h.K.map(k=>k[0])),Math.min(...h.K.map(k=>k[1]))], hi=[Math.max(...h.K.map(k=>k[0])),Math.max(...h.K.map(k=>k[1]))], dx=clamp(p[0]-h.from[0],g.x0-lo[0],g.x0+N*g.c-hi[0]), dy=clamp(p[1]-h.from[1],g.y0-N*g.c-lo[1],g.y0-hi[1]); s.fit.p=h.K.map(k=>un([k[0]+dx,k[1]+dy])); }
    else { const z=lim(p), l=h.L[h.L.length-1]; if(hyp(z[0]-l[0],z[1]-l[1])>2) h.L.push(z); if(h.L.length>1) stroke=tool==="line"?[h.L[0],z]:h.L; h.at=z; }
    draw(); });
  const drop=()=>{ if(!hold) return; const h=hold; hold=null; stroke=null;
    if(h.k==="pt"){ if(h.off) ptDel(h.i); else if(h.add) flash(px(s.pts[h.i])); count(); }
    else if(h.k==="ink"){ const a=h.L[0], b=h.at; if(hyp(b[0]-a[0],b[1]-a[1])<8&&h.L.length<6) knot(a); else if(tool==="line"){ if(Math.abs(b[0]-a[0])<2.5*g.c) say("Draw across the graph, from one end of the data to the other.","bad"); else { s.fit={t:"line",p:[un(a),un(b)].sort((u,v)=>u[0]-v[0])}; say(""); } } else { const n=past.length, m=ink(h.L); past.length=n; say(m,m?"bad":""); } }
    if(snap()!==h.was) keep(h.was); draw(); };
  svg.addEventListener("pointerup",drop); svg.addEventListener("pointercancel",()=>{ if(hold){ const w=hold.was; hold=null; stroke=null; load(w); } });
  const load=w=>{ s=Object.assign(start(),typeof w==="string"?JSON.parse(w):JSON.parse(JSON.stringify(w))); ["x","y"].forEach(k=>s.sc[k]=s.sc[k].map(v=>v===""||v===null?NaN:v)); sync(); if(host.contains(document.activeElement)&&document.activeElement.matches("[data-s],[data-l]")) document.activeElement.blur(); fill(); draw(); };
  paper.addEventListener("keydown",e=>{ if(e.target!==paper) return; const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key], del=e.key==="Delete"||e.key==="Backspace"; if(!m&&!del&&e.key!=="Enter"&&e.key!==" ") return; e.preventDefault(); if(!ready()) return say(why(),"ask");
    if(m){ const d=e.shiftKey?g.c:g.c/5; cur=lim(cur?[cur[0]+m[0]*d,cur[1]+m[1]*d]:[g.x0+N/2*g.c,g.y0-N/2*g.c]); } else if(cur){ const i=near(cur,s.pts.map(px),g.c*.8); if(del){ if(i>=0&&table){ save(); changed(); ptDel(i); count(); } } else { save(); changed(); if(tool==="pts"){ if(i>=0) ptSet(i,un(cur)); else ptAdd(un(cur)); count(); } else knot(cur); } } draw(); });
  paper.addEventListener("blur",()=>{ if(cur){ cur=null; draw(); } });
  host.addEventListener("keydown",e=>{ if((e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key)&&!e.target.matches("input,textarea")){ e.preventDefault(); $(e.key.toLowerCase()==="y"||e.shiftKey?"redo":"undo").click(); } });
  $$("[data-t]").forEach(e=>e.addEventListener("click",()=>{ if(e._drag) return; tool=e.dataset.t; cur=null; rubber=null; stroke=null; say(""); draw(); }));
  const back=(a,b)=>{ if(!a.length) return; b.push(snap()); changed(); load(a.pop()); say(""); };
  $("undo").addEventListener("click",()=>back(past,next)); $("redo").addEventListener("click",()=>back(next,past));
  /* clearing takes away the drawing but keeps the axes */
  const drawn=()=>!!(table&&s.pts.length||s.fit);
  $("bin").addEventListener("click",()=>{ if(!drawn()&&q.free){ save(); changed(); s=start(); sync(); fill(); $("res").hidden=$("more").hidden=true; draw(); return say("The graph is blank again. Use Undo to bring it back."); } if(!drawn()) return; save(); changed(); if(table) s.pts=[]; if(q.free){ s.tab=[]; linked(); } s.fit=null; draw(); say("The points and the best fit are gone. Use Undo to bring them back."); });

  const flash=z=>{ pop=z; setTimeout(()=>{ if(pop===z){ pop=null; if(!hold) draw(); } },450); };
  /* ---- quick menu: right-click, or Shift and F10. The same choices are always in the same places. The middle removes what was clicked. It is gray when there is nothing to remove, and then it closes the menu ----
     A touch screen has no quick menu, because pressing and holding shows the magnifier */
  const ring=$("ring"), shut=()=>{ if(!ring.hidden){ ring.hidden=true; ring.innerHTML=""; } }, MENU=TOOLS.concat([["redo","Redo"],["undo","Undo"]],q.check===false?[]:[["chk","Check"]]); let spot=null;
  function openRing(p,keys){ if(rubber){ rubber=null; stroke=null; } over=null; const z=ready(), i=z&&table?near(p,s.pts.map(px),14):-1, L=z&&mine(), fit=!!L&&(L.length>1?toPath(p,L)<10:hyp(L[0][0]-p[0],L[0][1]-p[1])<14), on=i>=0||fit; spot={p,i,fit};
    ring.innerHTML=MENU.map(([k,n],j)=>{ const t=(-90+360*j/MENU.length)*Math.PI/180; return `<button type="button" data-tok role="menuitem" data-q="${k}" style="left:${f1(Math.cos(t)*70)}px;top:${f1(Math.sin(t)*70)}px"${k==="undo"&&!past.length||k==="redo"&&!next.length?" disabled":""} aria-label="${n}" title="${n}">${ICON[k]}</button>`; }).join("")+`<button type="button" data-tok role="menuitem" class="mid${on?"":" none"}" data-q="${on?"bin":"x"}" style="left:0;top:0" aria-label="${i>=0?"Remove this point":fit?"Remove the best fit":"Nothing to remove here"}" title="${i>=0?"Remove this point":fit?"Remove the best fit":"Nothing to remove here"}">${ICON.bin}</button>`;
    ring.hidden=false; ring.style.left=clamp(p[0],Math.min(110,g.W/2),Math.max(g.W/2,g.W-110))+"px"; ring.style.top=clamp(p[1],110,Math.max(110,g.H-110))+"px"; draw(); if(keys) ring.querySelector("button:not(:disabled)").focus(); }
  ring.addEventListener("click",e=>{ const b=e.target.closest("[data-q]"); if(!b) return; const k=b.dataset.q, {p,i,fit}=spot; shut(); paper.focus({preventScroll:true});
    if(k==="undo"||k==="redo"||k==="chk") return $(k).click(); if(k==="x") return draw();
    if(k==="bin"){ save(); changed(); if(i>=0){ ptDel(i); draw(); count(); } else if(fit){ s.fit=null; draw(); say(""); } return; }
    put(k,p,i,!!e.detail); });
  function put(k,p,i=-1,mouse=true){ tool=k; rubber=null; stroke=null; say(""); if(!ready()){ say(why(),"ask"); draw(); return; } const a=lim(p), inn=inside(p,8);
    if(k==="pts"&&inn&&i<0){ save(); changed(); ptAdd(un(a)); flash(a); count(); }
    else if(k==="line"&&inn&&mouse){ rubber={a}; stroke=[a,a]; say("Click where the other end of the line goes. Press Escape to stop."); }
    else if(k==="curve") say("Drag across the graph to draw your curve.");
    draw(); }
  /* a tile can be dragged onto the graph, like the pieces of the Lewis builder */
  $$("[data-t]").forEach(e=>{ let from=null, fly=null; const end=()=>{ if(fly) fly.remove(); from=fly=null; };
    e.addEventListener("pointerdown",v=>{ if(v.button||v.ctrlKey) return; from=[v.clientX,v.clientY]; try{ e.setPointerCapture(v.pointerId); }catch(_){} });
    e.addEventListener("pointermove",v=>{ if(!from) return; if(!fly&&hyp(v.clientX-from[0],v.clientY-from[1])>6){ fly=document.createElement("div"); fly.className="gb-ghost"; fly.innerHTML=ICON[e.dataset.t]; host.querySelector(".gb").append(fly); } if(fly){ fly.style.left=v.clientX+"px"; fly.style.top=v.clientY+"px"; } });
    e.addEventListener("pointerup",v=>{ const was=fly; end(); if(!was) return; e._drag=1; setTimeout(()=>e._drag=0,0); const b=svg.getBoundingClientRect(); if(g&&v.clientX>=b.left&&v.clientX<=b.right&&v.clientY>=b.top&&v.clientY<=b.bottom) put(e.dataset.t,at(v)); }); e.addEventListener("pointercancel",end); });
  saver($("save"),()=>fig(),say,"graph.png",()=>A.Notebook.keep("graph",value(),q.free?null:keepQ(q,["x","y","data","text","labels","given","scale","hideTable"])));
  /* after Line is picked, the line follows the mouse until the next click */
  function stretch(p){ const a=rubber.a, b=lim(p); rubber=null; stroke=null; if(Math.abs(b[0]-a[0])<2.5*g.c) say("Make the line longer. It goes across the graph, from one end of the data to the other.","bad"); else { save(); changed(); s.fit={t:"line",p:[un(a),un(b)].sort((u,v)=>u[0]-v[0])}; say(""); } draw(); }
  paper.addEventListener("contextmenu",e=>{ if(e.target.matches("input")) return; e.preventDefault(); if(hold||e.pointerType==="touch"||e.pointerType==="pen"||!g) return; if(ring.contains(e.target)||e.button!==2&&!ring.hidden) return; openRing(at(e)); });
  paper.addEventListener("keydown",e=>{ if(e.target===paper&&g&&!hold&&(e.key==="ContextMenu"||e.key==="F10"&&e.shiftKey)){ e.preventDefault(); openRing(cur||[g.x0+N/2*g.c,g.y0-N/2*g.c],1); } });
  document.addEventListener("pointerdown",e=>{ if(!ring.hidden&&!ring.contains(e.target)) shut(); if(rubber&&!svg.contains(e.target)){ rubber=null; stroke=null; draw(); say(""); } },true);
  host.addEventListener("keydown",e=>{ if(e.key==="Escape"&&(!ring.hidden||rubber)){ shut(); rubber=null; stroke=null; draw(); say(""); paper.focus({preventScroll:true}); } });

  /* ---- checking ---- */
  let tried=null; const gap=(a,b)=>a.length===b.length&&a.every((p,i)=>hyp(p[0]-b[i][0],p[1]-b[i][1])<.5);
  if($("chk")) $("chk").addEventListener("click",()=>{ const r=G.grade(q,s,3.5/g.c), all=r.score===r.of;
    if(q.free&&!full()){ say("Not yet. "+step(),"ask"); return draw(); }
    /* parts that are only missing are not mistakes. The same graph checked twice is one try */
    const missing=x=>x.k==="axes"?(type?!s.lab.x.trim()||!s.lab.y.trim():!s.ax.x||!s.ax.y):x.k==="scale"?!X()||!Y():x.k==="points"?s.pts.length<q.data.length&&r.marks.every(m=>m):!s.fit||s.fit.p.length<2;
    if(!all&&r.rows.every(x=>x.ok||missing(x))){ say("Not yet. "+step(),"ask"); return draw(); }
    /* the same mistake after a tiny move (under half a square) is still the same try */
    const pxs=l=>X()&&Y()?l.map(p=>{ const z=px(p); return [(z[0]-g.x0)/g.c,(g.y0-z[1])/g.c]; }):[], now={bad:r.rows.filter(x=>!x.ok).map(x=>x.k).join(),set:JSON.stringify([s.tab,s.lab,s.ax,s.sc,s.fit&&s.fit.t]),pts:pxs(s.pts),fit:s.fit?pxs(s.fit.p):[]};
    const again=!!tried&&!all&&tried.bad===now.bad&&tried.set===now.set&&gap(now.pts,tried.pts)&&gap(now.fit,tried.fit); if(!all&&!again){ tries++; tried=now; }
    R=r; if(first===null) first=r.score; else if(first===-1) first=r.score-1; const cr=`${r.score} of ${r.of} ${r.of===1?"credit":"credits"}.`, no=r.rows.find(x=>!x.ok); say(no?`${cr} ${no.say}`:`${cr} ${table||!has("fit")?"Every part of your graph is correct."+(q.free&&!s.fit?" You can add a line or curve of best fit.":""):""}`,no?"bad":"good"); result(); draw(); if(q.onCheck) q.onCheck({score:r.score,of:r.of,first,rows:r.rows,again}); });
  function result(){ const r=R, e=$("res"), all=r.score===r.of, fit=r.rows.find(x=>x.k==="fit"), show=fit&&fit.ok&&ready(), straight=(r.fit||q.fit||"line")==="line", w=straight?"line":"curve"; let h="", list=`<div class="gb-score"><b>${r.score} of ${r.of}</b><span role="img" aria-label="${r.score} of ${r.of} credits">${r.rows.map((_,i)=>`<i${i<r.score?' class="on"':""}></i>`).join("")}</span></div>`+r.rows.map(x=>`<div class="gb-row">${x.ok?ICON.yes:ICON.no}<b>${x.name}</b>${!x.ok||/Try to|easier to|even though|Add the unit/.test(x.say)?`<p>${x.say}</p>`:""}</div>`).join("");
    if(show){ h+=`<div class="gb-key">${fit?`<span><i style="color:${MINE}"></i>Your ${s.fit&&s.fit.p.length>1?s.fit.t:"best fit"}</span><span><i style="color:${TRUE}"></i>Regression ${w}</span>`:""}</div>`;
      if(fit&&straight&&s.fit&&s.fit.t==="line"&&s.fit.p.length>1){ const [a,b]=s.fit.p, m=(b[1]-a[1])/(b[0]-a[0]), n=q.per?q.per.n:1, un2=q.per?`${q.y.unit} for every ${q.per.say}`:q.y.unit&&q.x.unit?`${q.y.unit}/${q.x.unit}`:q.x.unit?`per ${q.x.unit}`:q.y.unit; h+=`<table class="gb-cmp"><tr><th></th><th>Slope</th></tr><tr><th>Your line</th><td>${sig(m*n,3)} ${un2}</td></tr><tr><th>Regression line</th><td>${sig(r.best.m*n,3)} ${un2}</td></tr></table>`; }
      }
    if(all&&q.done) h+=`<p class="gb-done">${q.done}</p>`;
    if(!all) answer();
    e.innerHTML=list; e.hidden=false; e.classList.remove("old"); $("more").innerHTML=h; $("more").hidden=!h; }
  /* after three tries, the correct graph appears below, also after a reload. The student's own graph stays */
  function answer(){ if(q.model||q.free||tries<3||!$("model").hidden) return; const m=$("model"), F=FITS[q.fit||"line"](q.data).f, v=q.data.map(z=>z[0]), a=Math.min(...v), b=Math.max(...v), d=document.createElement("div"); m.innerHTML="<b>One correct graph</b>"; m.append(d); m.hidden=false; d.inert=true;
      G.build(d,Object.assign({},q,{model:true,bare:true,story:"",source:"",task:0,labels:"",check:false,tries:0,onChange:null,given:["axes","scale","points","fit"],scale:q.scale||{x:autoScale(v),y:autoScale(q.data.map(z=>z[1]))}})).set({ax:{x:"x",y:"y"},pts:q.data,sc:q.scale||{x:autoScale(v),y:autoScale(q.data.map(z=>z[1]))},fit:(q.fit||"line")==="line"?{t:"line",p:[[a,F(a)],[b,F(b)]]}:{t:"curve",p:sample(F,a,b,24)}}); }
  new ResizeObserver(()=>{ if(!hold&&g&&g.W===paper.clientWidth) return; shut(); draw(); }).observe(paper); fill(); draw(); answer();
  return { get state(){ return s; }, value, svg:()=>fig?fig():"", set:v=>{ past=[]; changed(); load(v); }, grade:show=>{ const r=G.grade(q,value()); if(show){ R=r; draw(); } return r; }, at:(x,y)=>{ const r=svg.getBoundingClientRect(), z=px([x,y]); return [r.left+z[0]*r.width/g.W,r.top+z[1]*r.height/g.H]; }, get result(){ return R; } }; };

/* ---------- a graph that is drawn automatically, such as from a table ----------
   G.fitOf(kind, points) = the regression {f, eq, r2, ...}, or null when these points cannot have one
   G.plot(host) draws into an element. Its set({x, y, data, fit}) draws again. fit = a name in FITS, or "" for points only.
   room = points that the scale has room for, so that it stays the same while a table is filled in
   G.picture({x, y, data, fit}, width) = the same graph as an SVG string */
const plus=v=>v<0?` − ${sig(-v,3)}`:` + ${sig(v,3)}`;
G.fitOf=(k,P)=>{ if(!FITS[k]||P.length<(k==="quad"?3:2)||new Set(P.map(p=>p[0])).size<(k==="quad"?3:2)) return null; const F=FITS[k](P); if(!F||P.some(p=>!Number.isFinite(F.f(p[0])))) return null; const m=P.reduce((t,p)=>t+p[1],0)/P.length, tot=P.reduce((t,p)=>t+(p[1]-m)**2,0), res=P.reduce((t,p)=>t+(p[1]-F.f(p[0]))**2,0);
  const size=Math.max(...P.map(p=>Math.abs(p[1]))), eq=k==="line"?Math.abs(F.b)<size*1e-9?`y = ${sig(F.m,3)}x`:`y = ${sig(F.m,3)}x${plus(F.b)}`:k==="exp"?(r=>`y = ${sig(F.f(0),3)} × ${sig(r,3)}<sup>x</sup>`)(F.f(1)/F.f(0)):k==="inverse"?F.eq:""; return Object.assign({},F,{eq,r2:tot>0?1-res/tot:null}); };
const auto=o=>{ const R=o.data.concat(o.room||[]), X=autoScale(R.map(p=>p[0])), Y=autoScale(R.map(p=>p[1])), F=o.fit?G.fitOf(o.fit,o.data):null; return {q:{x:o.x,y:o.y,data:o.data,scale:{x:X,y:Y},autoFit:F?o.fit:""},s:{ax:{x:"x",y:"y"},pts:o.data.map(p=>p.slice()),sc:{x:X,y:Y},fit:null},F}; };
G.plot=function(host){ let api=null, q=null; const box=document.createElement("div"); box.className="gb-auto"; host.append(box); return { set(o){ if(!o||!o.data.length){ box.hidden=true; return null; } box.hidden=false; const A0=auto(o); if(!api){ q=Object.assign({bare:true,model:true,check:false,given:["axes","scale","points","fit"]},A0.q); api=G.build(box,q); box.firstElementChild.inert=true; } else Object.assign(q,A0.q); api.set(A0.s); return A0.F; }, svg:()=>api?api.svg():"" }; };
G.picture=function(o,w=560){ const d=document.createElement("div"); d.style.cssText=`position:fixed;left:-9999px;top:0;width:${w}px`; document.body.append(d); const p=G.plot(d); p.set(o); const t=p.svg(); d.remove(); return t; };

/* the parts that curve-builder.js shares */
G.KIT={ICON,style,saver,esc,clamp,hyp,f1,fmt,seg,spline,sample,toPath,INK,MINE,TRUE,ACT,GOOD,BAD};

/* a set of graphs with numbered buttons. A number turns green when its graph is right, and stays green. Each one keeps its drawing, and the browser remembers them. o.key names the saved copy */
G.quiz=function(host,Qs,o={}){ const free=o.free?Qs.length:-1, id=i=>i===free?"free":i; if(o.free) Qs=Qs.concat({free:true,story:"Graph your own data."}); const key=o.key||"graph-builder"; let mem={d:{},ok:{},t:{}}, lost=false, quiet=false;
  /* the browser's copy is read again before every save, and only one graph changes in it, so two open tabs do not erase each other */
  const read=()=>{ let m=null; if(!lost) try{ m=JSON.parse(localStorage.getItem(key)); }catch(e){} m=m||mem; ["d","ok","t"].forEach(n=>m[n]=m[n]||{}); return m; }; mem=read();
  const keep=k=>{ const m=read(), at=mem.at; if(k!==undefined){ if(mem.d[k]) m.d[k]=mem.d[k]; if(mem.ok[k]) m.ok[k]=1; m.t[k]=Math.max(m.t[k]||0,mem.t[k]||0); } m.at=at; mem=m; try{ localStorage.setItem(key,JSON.stringify(mem)); }catch(e){ lost=true; } };
  host.innerHTML=`<div class="lab-b gb"><nav class="gb-nav" aria-label="Graphs"${Qs.length<2?" hidden":""}>${Qs.map((_,i)=>i===free?`<button type="button" data-tok class="free" data-i="${i}" aria-label="Free draw">Free<span> draw</span></button>`:`<button type="button" data-tok data-i="${i}" aria-label="Graph ${i+1}">${i+1}</button>`).join("")}</nav>${Qs.map(()=>`<div data-pane hidden></div>`).join("")}</div>`;
  const P=[...host.querySelectorAll("[data-pane]")], B=[...host.querySelectorAll(".gb-nav button")], pads=[]; let cur=mem.at==="free"&&o.free?free:Qs[mem.at]?mem.at:0;
  const nav=()=>B.forEach((b,i)=>{ b.setAttribute("aria-current",String(i===cur)); b.classList.toggle("done",!!mem.ok[i]); if(i!==free) b.setAttribute("aria-label",`Graph ${i+1}${mem.ok[i]?", correct":""}`); });
  /* the saved copy keeps Free draw under its own name, so adding a question does not move it */
  const go=i=>{ const k=id(i); cur=i; mem.at=k; P.forEach((p,n)=>p.hidden=n!==i); nav(); keep(); if(!pads[i]){ const q=Qs[i]; pads[i]=G.build(P[i],Object.assign({},q,{bare:true,tries:mem.t[k]||0,onChange:v=>{ if(quiet) return; mem.d[k]=v; keep(k); if(q.onChange) q.onChange(v); },onCheck:r=>{ if(i!==free){ if(r.score===r.of) mem.ok[k]=1; else if(!r.again) mem.t[k]=(mem.t[k]||0)+1; } keep(k); nav(); if(q.onCheck) q.onCheck(r); }})); if(mem.d[k]) pads[i].set(mem.d[k]); } };
  /* work done in another tab shows up here too */
  addEventListener("storage",e=>{ if(e.key!==key||!e.newValue) return; const old=mem, same=(a,b)=>JSON.stringify(Object.assign({},a,{min:0}))===JSON.stringify(Object.assign({},b,{min:0})); mem=read(); mem.at=old.at; nav(); quiet=true; pads.forEach((p,i)=>{ const v=mem.d[id(i)]; if(v&&!same(v,old.d[id(i)])) p.set(v); }); quiet=false; });
  B.forEach((b,i)=>b.addEventListener("click",()=>go(i))); go(cur); return {pads,go}; };
})();
