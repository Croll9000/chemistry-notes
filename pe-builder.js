/* Potential Energy Diagram Builder. One file: it adds its own styles and needs no other script.
   AS.PE.pad(host, {state, onChange, scale, lock, axes, start})   a drawing board
   AS.PE.quiz(host, questions, {key, free})                       a set of drawing questions plus a free-draw board
   AS.PE.grade(question, state)   returns {ok, score, of, msg, bad, rows:[{k, ok, say}]}. Works in Node too
   AS.PE.build(question)          one correct drawing for a question
   AS.PE.figure(state, {w, h, scale})   a finished picture (SVG)

   A question:
     ask    the words. {H2O} is written with subscripts
     type   "exo" or "endo"
     v      {R, P, Pr, C}: potential energies in kJ, when the heights matter (C is the peak with a catalyst). Needs scale
            With two hills also I and P2 (intermediate, second peak), and CI and C2 for the curve with a catalyst
     cat    true when a curve with a catalyst is asked for
     two    true lets students draw curves with two hills. Give it to every question of a set, so it does not give the answer away
     hills, catHills   2 when the curve, or the curve with a catalyst, needs two hills
     given  true when the question tells the heights of the intermediate and the products, so the hints point to the axis
     slow, catSlow     1 or 2: the step that must have the greater activation energy
     names  labels asked for: "R" reactants, "Pr" products, "I" intermediate, "AC" activated complex (one for each hill)
     arrows arrows asked for: "ea", "ear" (reverse), "eac" (catalyst), "dh", "per" and "pep" (PE of the reactants and products)
            With two hills: "ea1", "ea2" (step 1, step 2), "eac1", "eac2" (the same with a catalyst)
     axes   true when students also name the axes
     scale  {max, major, minor}: numbers on the axis, in kJ. Without it the axis has no numbers
     start  a drawing to begin from. lock: ["main"] keeps its curve from being changed
     good   what to say when it is right. src: where the data come from

   Drawing state: {main:[R,P,Pr], cat:[R,P,Pr] (or [R,P,I,P2,Pr] for a curve with two hills), L:[{t, at} or {t, x, v}], A:[{t, x, p:[end, end]}]}
     Heights are values on the axis (0 to 400 when it has no numbers), and x runs from 0 to 1.
     A new arrow or label has no name yet (t: "?1", "?2" …) and shows a question mark until the student names it.
     A label is attached to a part of the curve (at: "R", "P", "I", "P2", "Pr", "C", "CI", "C2") or an axis ("x", "y"). An arrow end is {l: level} or {v: height}. */
(function(){
"use strict";
const root=typeof window!=="undefined"?window:globalThis, AS=root.AS=root.AS||{};
const INK="#1b2328", GRAY="#5f6b72", BLUE="#005ea3", RED="#c40000", TEAL="#40BAD2";
const FONT='"InterSupSub","Inter",Arial,sans-serif';
const NAMES={R:"Reactants",AC:"Activated complex",AC2:"Activated complex",I:"Intermediate",Pr:"Products"};
const AXES={pe:"Potential energy",rc:"Reaction coordinate",tm:"Temperature"};
const ARROWS={
  ea:{n:"Activation energy",t:["Activation","energy"],of:"the activation energy",s:["R","P"]},
  ear:{n:"Activation energy (reverse)",t:["Activation energy","(reverse)"],of:"the activation energy of the reverse reaction",s:["Pr","P"]},
  eac:{n:"Activation energy (catalyst)",t:["Activation energy","(catalyst)"],of:"the activation energy with a catalyst",s:["R","C"]},
  ea1:{n:"Activation energy (step 1)",t:["Activation energy","(step 1)"],of:"the activation energy of step 1",s:["R","P"]},
  ea2:{n:"Activation energy (step 2)",t:["Activation energy","(step 2)"],of:"the activation energy of step 2",s:["I","P2"]},
  eac1:{n:"Activation energy (catalyst, step 1)",t:["Activation energy","(catalyst, step 1)"],of:"the activation energy of step 1 with a catalyst",s:["R","C"]},
  eac2:{n:"Activation energy (catalyst, step 2)",t:["Activation energy","(catalyst, step 2)"],of:"the activation energy of step 2 with a catalyst",s:["CI","C2"]},
  dh:{n:"Heat of reaction (ΔH)",t:["Heat of","reaction (ΔH)"],of:"the heat of reaction (ΔH)",s:["R","Pr"]},
  per:{n:"PE of reactants",t:["PE of","reactants"],of:"the potential energy of the reactants",s:["Z","R"]},
  pep:{n:"PE of products",t:["PE of","products"],of:"the potential energy of the products",s:["Z","Pr"]}};
const wordOf=t=>NAMES[t]||AXES[t]||(ARROWS[t]?ARROWS[t].n:"?"), blank=t=>t[0]==="?";
const clone=o=>JSON.parse(JSON.stringify(o)), same=(a,b)=>JSON.stringify(a)===JSON.stringify(b), F=v=>(+v).toFixed(1);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const empty=()=>({main:null,cat:null,L:[],A:[]});
const full=s=>oneAC(Object.assign(empty(),s?clone(s):{}));
/* the second activated complex is the only one left after the first is removed */
function oneAC(S){ if(!S.L.some(l=>l.t==="AC")) S.L.forEach(l=>{ if(l.t==="AC2") l.t="AC"; }); return S; }
const isEmpty=S=>!S.main&&!S.cat&&!S.L.length&&!S.A.length;
const maxOf=o=>o&&o.scale?o.scale.max:400;

/* ---------- geometry ---------- */
/* where the curve is flat, peaks and is flat again, and where its handles are. A curve has one hill (3 heights) or two (5 heights) */
const XF={3:[.02,.27,.5,.73,.98],5:[.02,.22,.36,.5,.64,.78,.98]}, HF={3:[.145,.5,.855],5:[.12,.36,.5,.64,.88]};
const last=c=>c[c.length-1], isEnd=(c,i)=>i===0||i===c.length-1, two=c=>!!c&&c.length===5, topOf=c=>Math.max(...c.slice(1,-1));
const SPOTS=["R","P","I","P2","Pr","C","CI","C2"], MID={P:1,I:2,P2:3,C:1,CI:2,C2:3}, PEAK=["P","P2","C","C2"];
function frame(W,H,o={}){ const small=W<520, nums=!!o.scale, x0=nums?(small?62:78):(small?36:46), x1=W-(small?10:18), top=58, bot=H-(small?44:48), max=maxOf(o);
  return {W,H,small,nums,scale:o.scale,x0,x1,top,bot,max,fs:small?14:16,X:f=>x0+f*(x1-x0),Y:v=>bot-v/max*(bot-top),fx:x=>(x-x0)/(x1-x0),vy:y=>(bot-y)/(bot-top)*max}; }
/* a smooth path through the flat parts and the peak that never overshoots them */
function bez(G,c){ const x=XF[c.length].map(G.X), y=[c[0],...c,last(c)].map(G.Y), n=x.length-1, d=y.slice(1).map((v,i)=>(v-y[i])/(x[i+1]-x[i])), m=y.map((v,i)=>i&&i<n&&d[i-1]*d[i]>0?2*d[i-1]*d[i]/(d[i-1]+d[i]):0);
  return d.map((v,i)=>{ const w=(x[i+1]-x[i])/3; return [x[i],y[i],x[i]+w,y[i]+m[i]*w,x[i+1]-w,y[i+1]-m[i+1]*w,x[i+1],y[i+1]]; }); }
const pathOf=(G,c)=>{ const b=bez(G,c); return `M${F(b[0][0])} ${F(b[0][1])}`+b.map(s=>`C${s.slice(2).map(F).join(" ")}`).join(""); };
function samples(G,c){ const out=[]; bez(G,c).forEach(s=>{ for(let i=0;i<=16;i++){ const t=i/16,u=1-t,a=u*u*u,b=3*u*u*t,d=3*u*t*t,e=t*t*t; out.push({x:a*s[0]+b*s[2]+d*s[4]+e*s[6],y:a*s[1]+b*s[3]+d*s[5]+e*s[7]}); } }); return out; }
/* every height that an arrow can reach */
function levels(S){ const o={Z:0}, m=S.main, c=S.cat; if(m){ o.R=m[0]; o.P=m[1]; if(two(m)){ o.I=m[2]; o.P2=m[3]; } o.Pr=last(m); } if(c){ o.C=c[1]; if(two(c)){ o.CI=c[2]; o.C2=c[3]; } if(!m||c[0]!==m[0]) o.cR=c[0]; if(!m||last(c)!==last(m)) o.cPr=last(c); } return o; }
const endV=(S,e)=>{ const v=e.l?levels(S)[e.l]:e.v; return v==null?(e.v||0):v; };
/* before a curve goes away, arrows and labels that are attached to it stay where they are */
function loosen(S,G,keep){ const L=levels(keep); S.A.forEach(a=>a.p=a.p.map(e=>e.l&&L[e.l]==null?{v:endV(S,e)}:e)); S.L.forEach(l=>{ if(SPOTS.includes(l.at)&&!spotOf(keep,l.at)){ const p=spotOf(S,l.at); if(p){ delete l.at; l.x=p.f; l.v=p.v; } } }); }
/* the parts of the curve that a label can name */
function spotOf(S,k){ const m=S.main||S.cat; if(!m) return null; const X=XF[m.length], H=HF[m.length]; if(k==="R") return {f:H[0],v:m[0],a:X[0],b:X[1]}; if(k==="Pr") return {f:last(H),v:last(m),a:X[X.length-2],b:last(X)};
  const c=k[0]==="C"?S.cat:S.main, i=MID[k]; if(!c||!i||i>1&&!two(c)) return null; const f=HF[c.length][i]; return {f,v:c[i],a:f,b:f}; }
/* the part of the curve that is at the height of a level */
function spanOf(S,l){ const c=S.cat; if(l==="cR"&&c) return [XF[c.length][0],XF[c.length][1]]; if(l==="cPr"&&c) return XF[c.length].slice(-2); const s=spotOf(S,l); return s?[s.a,s.b]:[.5,.5]; }
function nearSpot(S,G,p,reach){ let best=null; SPOTS.forEach(k=>{ const s=spotOf(S,k); if(!s) return; const d=Math.hypot(p.x-clamp(p.x,G.X(s.a),G.X(s.b)),p.y-G.Y(s.v)); if(d<reach&&(!best||d<best.d)) best={k,d}; }); return best&&best.k; }
function nearLevel(S,G,y,reach){ let best=null; Object.entries(levels(S)).forEach(([l,v])=>{ const d=Math.abs(G.Y(v)-y); if(d<reach&&(!best||d<best.d)) best={l,d}; }); return best&&best.l; }

/* ---------- where the words go: each one takes the clearest place beside the thing it names ---------- */
let ruler=null;
function wide(t,fs){ if(ruler===null) ruler=typeof document!=="undefined"&&document.createElement?document.createElement("canvas").getContext("2d"):0; if(!ruler) return t.length*fs*.58; ruler.font=`700 ${fs}px ${FONT}`; return ruler.measureText(t).width; }
const hitBox=(a,b,g=0)=>Math.max(0,Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0)+g)*Math.max(0,Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0)+g);
function guides(S,G){ /* dashed lines that carry a height across to an arrow */
  const out={}; S.A.forEach(a=>a.p.forEach(e=>{ if(!e.l||e.l==="Z") return; const v=endV(S,e), s=spanOf(S,e.l), g=out[e.l]=out[e.l]||{v,a:s[0],b:s[1],s}; g.a=Math.min(g.a,a.x-.02); g.b=Math.max(g.b,a.x+.02); }));
  return Object.values(out).flatMap(g=>[[g.a,g.s[0]],[g.s[1],g.b]].filter(q=>q[1]-q[0]>.022).map(q=>({x0:G.X(Math.max(0,q[0])),x1:G.X(Math.min(1,q[1])),y:G.Y(g.v)}))); }
/* where every word goes. Arrow names are placed in a few orders, and the order with the fewest overlaps is used */
function layout(S,G){ const n=S.A.length, id=[...Array(n).keys()], orders=n>1?[id,[...id].reverse(),...id.slice(1).map(i=>[i,...id.filter(k=>k!==i)])]:[id]; let best=null; for(const o of orders){ const r=layoutIn(S,G,o); if(!best||r.cost<best.cost-1) best=r; if(best.cost<100) break; } return best.out; }
function layoutIn(S,G,order){ let total=0; const fs=G.fs, lh=fs*1.2, placed=[], out={}, gl=guides(S,G), pts=[S.main,S.cat].filter(Boolean).flatMap(c=>{ const q=samples(G,c); return q.slice(1).flatMap((p,i)=>[0,1,2,3].map(k=>({x:q[i].x+(p.x-q[i].x)*k/4,y:q[i].y+(p.y-q[i].y)*k/4}))); });
  const shafts=S.A.map(a=>{ const y=a.p.map(e=>G.Y(endV(S,e))); return {t:a.t,x0:G.X(a.x)-7,x1:G.X(a.x)+7,y0:Math.min(...y),y1:Math.max(...y)}; });
  const cost=(b,own)=>{ let n=0; const o=Math.max(0,G.x0+8-b.x0)+Math.max(0,b.x1-G.W+3)+Math.max(0,28-b.y0)+Math.max(0,b.y1-G.bot+3); n+=o*400; placed.forEach(q=>n+=hitBox(b,q,5)*30); shafts.forEach(q=>{ if(q.t!==own&&hitBox(b,q)) n+=1500+hitBox(b,q); }); if(own){ /* a name stays closer to its own arrow than to any other */ const gap=q=>Math.hypot(Math.max(0,q.x0-b.x1,b.x0-q.x1),Math.max(0,q.y0-b.y1,b.y0-q.y1)), me=gap(shafts.find(q=>q.t===own)); n+=me*1.5; shafts.forEach(q=>{ if(q.t!==own&&gap(q)<me+6) n+=1000; }); } pts.forEach(p=>{ if(p.x>b.x0-4&&p.x<b.x1+4&&p.y>b.y0-3&&p.y<b.y1+3) n+=150; }); gl.forEach(q=>{ const w=Math.min(b.x1,q.x1)-Math.max(b.x0,q.x0); if(w>0&&q.y>b.y0-1&&q.y<b.y1+1) n+=90+w; }); return n; };
  const place=(k,lines,C,own)=>{ const q=lines[0]==="?", V=[lines]; if(own&&!q){ const m=lines.flatMap(t=>t[0]==="("?t.split(/(?<=,) /):/^reaction \(/.test(t)?[t]:t.split(" ")); if(m.length>lines.length) V.push(m); } let best=null; V.forEach((ls,v)=>{ const w=q?24:Math.max(...ls.map(t=>wide(t,fs))), h=q?24:ls.length*lh; C(w,h).forEach(([cx,cy],i)=>{ const b={x0:cx-w/2,x1:cx+w/2,y0:cy-h/2,y1:cy+h/2}, c=cost(b,own)+Math.min(i,20)*4+v*30; if(!best||c<best.c) best={c,b,cx,cy,ls}; }); }); total+=best.c; const r=Object.assign(best.b,{lines:best.ls,cx:best.cx,cy:best.cy}); placed.push(r); out[k]=r; };
  S.L.forEach(l=>{ if(l.at==="x"||l.at==="y"){ const t=[wordOf(l.t)], q=blank(l.t), w=q?22:wide(t[0],fs), m=(G.top+G.bot)/2; out["L:"+l.t]=l.at==="x"?{x0:(G.x0+G.x1)/2-w/2,x1:(G.x0+G.x1)/2+w/2,y0:G.bot+22-lh/2,y1:G.bot+22+lh/2,cx:(G.x0+G.x1)/2,cy:G.bot+22,lines:t}:{x0:4,x1:26,y0:m-w/2,y1:m+w/2,cx:G.small?13:17,cy:m,rot:q?0:1,lines:t}; return; }
    const s=l.at&&spotOf(S,l.at); if(!s){ const t=[wordOf(l.t)], w=wide(t[0],fs), cx=clamp(G.X(l.x),(l.t in AXES?4:G.x0+6)+w/2,G.W-w/2-4), cy=clamp(G.Y(l.v),lh/2+(S.cat?26:2),(l.t in AXES?G.H:G.bot)-lh/2-3), r={x0:cx-w/2,x1:cx+w/2,y0:cy-lh/2,y1:cy+lh/2,cx,cy,lines:t}; placed.push(r); out["L:"+l.t]=r; return; }
    const y=G.Y(s.v), peak=s.a===s.b, x=G.X(s.f), low=l.at==="I"||l.at==="CI", split=/^AC/.test(l.t)&&(two(S.main)||two(S.cat))&&G.small;
    place("L:"+l.t,split?["Activated","complex"]:[wordOf(l.t)],(w,h)=>peak?(low?[[x,y+h/2+11],[x,y+h/2+26],[x,y-h/2-12],[x+w/2+22,y+h/2+4],[x-w/2-22,y+h/2+4],[x,y+h/2+64],[x,y+h/2+50]]:[[x,y-h/2-9],[x,y+h/2+11],[x+w/2+26,y-h/2-2],[x-w/2-26,y-h/2-2],[x,y-h/2-20],[x+w/3,y-h/2-9],[x-w/3,y-h/2-9],[x+w/3,y-h/2-24],[x-w/3,y-h/2-24]]):[1,-1].flatMap(d=>[0,1,-1,2,-2,3,-3,4,-4].map(k=>[clamp(G.X(s.f)+k*20,Math.min(G.X(s.a)+w/2-4,s.a>.5?G.X(s.a)-w/2:1e9),s.a>.5?G.x1-w/2:G.X(s.b)+w/2+8),y+d*(h/2+8)]))); });
  order.map(i=>S.A[i]).forEach(a=>{ const x=G.X(a.x), y=a.p.map(e=>G.Y(endV(S,e))), lo=Math.min(...y), hi=Math.max(...y); place("A:"+a.t,blank(a.t)?["?"]:ARROWS[a.t].t,(w,h)=>[.5,.35,.65,.2,.8,.05,.95].flatMap(t=>[1,-1].map(d=>[x+d*(w/2+11),lo+(hi-lo)*t])).concat([[x,lo-h/2-6],[x,hi+h/2+6],[x+w/2+11,lo-h/2],[x-w/2-11,lo-h/2],[x+w/2+11,hi+h/2],[x-w/2-11,hi+h/2],[x,hi+h/2+28],[x+20,hi+h/2+28],[x-14,hi+h/2+28],[x,lo-h/2-24]],[14,28,-14,-28].flatMap(d=>[[x+d,lo-h/2-6],[x+d,hi+h/2+6]]),[0,22].flatMap(d=>{ const X=clamp(x,G.x0+9+w/2,G.x1-w/2); return [[X,hi+h/2+6+d],[X,lo-h/2-6-d]]; })),a.t); });
  return {out,cost:total}; }

/* ---------- the drawing ---------- */
const text=(b,fs,c,x="")=>(b.lines[0]==="?"?`<circle cx="${F(b.cx)}" cy="${F(b.cy)}" r="12" fill="${c===RED?RED:"#1f8fa8"}"/>`:"")+b.lines.map((t,i)=>{ const y=b.cy+(i-(b.lines.length-1)/2)*fs*1.2+fs*.35; return `<text x="${F(b.cx)}" y="${F(b.rot?b.cy+fs*.35:y)}" text-anchor="middle" font-family='${FONT}' font-size="${fs}" font-weight="700" fill="${t==="?"?"#fff":c}"${b.rot?` transform="rotate(-90 ${F(b.cx)} ${F(b.cy)})"`:""}${x}>${t}</text>`; }).join("");
/* an arrow never covers a curve. T: the curves, as sampled points. near: how far a point is from the closest curve. inset: how far an end of an arrow has to stay back so that its whole tip is clear */
const nearT=(x,y,T)=>{ let m=1e9; T.forEach(c=>{ for(let i=1;i<c.length;i++){ const p=c[i-1], q=c[i], dx=q.x-p.x, dy=q.y-p.y, f=clamp(((x-p.x)*dx+(y-p.y)*dy)/(dx*dx+dy*dy||1),0,1); m=Math.min(m,Math.hypot(x-p.x-f*dx,y-p.y-f*dy)); } }); return m; };
const inset=(x,y,d,k,T)=>{ if(!T.length) return 0; const free=i=>[[0,0],[k*.25,k*.5],[-k*.25,k*.5],[k*.5,k],[-k*.5,k]].every(q=>nearT(x+q[0],y+d*(i+q[1]),T)>=3); for(let i=0;i<=12;i++) if(free(i)) return i; return 4; };
function arrowSVG(x,y0,y1,c,w=2.2,T=[]){ let a=Math.min(y0,y1), b=Math.max(y0,y1), k=Math.min(11,(b-a)*.42); if(b-a>12){ const i=inset(x,a,1,k,T), j=inset(x,b,-1,k,T), m=b-a-10; if(i+j<m){ a+=i; b-=j; k=Math.min(11,(b-a)*.42); } } const h=k*.5; return `<path d="M${F(x)} ${F(a+k*.8)}V${F(b-k*.8)}" stroke="${c}" stroke-width="${w}"/><path d="M${F(x)} ${F(a)}l${F(h)} ${F(k)}h${F(-2*h)}zM${F(x)} ${F(b)}l${F(h)} ${F(-k)}h${F(-2*h)}z" fill="${c}"/>`; }
function axisSVG(G,axes){ let s=""; const {x0,x1,top,bot,scale,fs}=G, mid=(top+bot)/2, small=G.small?12:14;
  if(scale){ const n=Math.round(scale.max/scale.minor), e=Math.round(scale.major/scale.minor); for(let i=1;i<=n;i++){ const y=G.Y(i*scale.minor), M=i%e===0; s+=`<path d="M${F(x0)} ${F(y)}H${F(x1)}" stroke="${M?"#c5d2d8":"#edf2f4"}" stroke-width="1"/>`; } for(let v=0;v<=scale.max;v+=scale.major) s+=`<text x="${F(x0-7)}" y="${F(G.Y(v)+small*.36)}" text-anchor="end" font-family='${FONT}' font-size="${small}" font-weight="500" fill="${GRAY}">${v}</text>`; }
  s+=`<path d="M${F(x0)} ${F(top-8)}V${F(bot)}H${F(x1)}" fill="none" stroke="${INK}" stroke-width="1.5"/>`;
  if(axes){ const slot=(x,y,w,h)=>`<rect x="${F(x-w/2)}" y="${F(y-h/2)}" width="${F(w)}" height="${F(h)}" rx="6" fill="none" stroke="#a9b8bf" stroke-width="1.3" stroke-dasharray="5 4"/>`; if(!axes.includes("y")) s+=slot(G.small?13:17,mid,24,176); if(!axes.includes("x")) s+=slot((x0+x1)/2,bot+22,190,26); }
  else s+=text({lines:[scale?"Potential energy (kJ)":"Potential energy"],cx:G.small?13:17,cy:mid,rot:1},fs,INK)+text({lines:["Reaction coordinate"],cx:(x0+x1)/2,cy:bot+22},fs,INK);
  return s; }
/* U (optional): what the pointer is over, what is selected and what is wrong */
function draw(S,G,U={}){ const L=layout(S,G), bad=U.bad||[], on=k=>U.sel&&U.sel.includes(k), hov=k=>U.hov===k; let s=axisSVG(G,U.axes&&S.L.map(l=>l.at));
  if(U.box) s+=`<rect x="${F(U.box.x0)}" y="${F(U.box.y0)}" width="${F(U.box.x1-U.box.x0)}" height="${F(U.box.y1-U.box.y0)}" rx="8" fill="#eaf7fa" stroke="${TEAL}" stroke-width="1.8" stroke-dasharray="6 4"/>`;
  if(U.guide!=null) s+=`<path d="M${F(G.x0)} ${F(G.Y(U.guide))}H${F(G.X(U.gx))}" stroke="#1f8fa8" stroke-width="1.6" stroke-dasharray="3 4"/>`;
  if(U.lines) U.lines.forEach(y=>s+=`<path d="M${F(G.x0)} ${F(y)}H${F(G.x1)}" stroke="#9fd8e4" stroke-width="1.6" stroke-dasharray="3 5"/>`); if(U.dot) s+=`<circle cx="${F(U.dot.x)}" cy="${F(U.dot.y)}" r="7" fill="#fff" stroke="#1f8fa8" stroke-width="2.4"/>`;
  if(U.spot) s+=`<rect x="${F(U.spot.x-42)}" y="${F(U.spot.y-13)}" width="84" height="26" rx="6" fill="#eef9fb" stroke="#1f8fa8" stroke-width="1.5" stroke-dasharray="5 4"/><path d="M${F(U.spot.x-6)} ${F(U.spot.y)}h12M${F(U.spot.x)} ${F(U.spot.y-6)}v12" stroke="#1f8fa8" stroke-width="2" stroke-linecap="round"/>`;
  guides(S,G).forEach(g=>s+=`<path d="M${F(g.x0)} ${F(g.y)}H${F(g.x1)}" stroke="${GRAY}" stroke-width="1.3" stroke-dasharray="5 4"/>`);
  [["cat",S.cat],["main",S.main]].forEach(([k,c])=>{ if(!c) return; const d=pathOf(G,c); if(on(k)||hov(k)) s+=`<path d="${d}" fill="none" stroke="#bfe7f0" stroke-width="11" stroke-linecap="round"/>`; s+=`<path d="${d}" fill="none" stroke="${bad.includes(k)?RED:INK}" stroke-width="3"${k==="cat"?' stroke-dasharray="9 6"':' stroke-linecap="round"'}/>`; });
  const T=[S.main,S.cat].filter(Boolean).map(c=>samples(G,c));
  S.A.forEach(a=>{ const k="A:"+a.t, x=G.X(a.x), y=a.p.map(e=>G.Y(endV(S,e))), c=bad.includes(k)?RED:BLUE; if(on(k)||hov(k)) s+=`<path d="M${F(x)} ${F(y[0])}V${F(y[1])}" stroke="#bfe7f0" stroke-width="14" stroke-linecap="round"/>`; s+=arrowSVG(x,y[0],y[1],c,2.2,T)+text(L[k],G.fs,c);
    if(on(k)&&U.ends) y.forEach((q,i)=>s+=`<circle cx="${F(x)}" cy="${F(q)}" r="8" fill="${U.end===i?"#cdeaf3":"#fff"}" fill-opacity=".9" stroke="#1f8fa8" stroke-width="2.2"/>`); });
  S.L.forEach(l=>{ const k="L:"+l.t, b=L[k], c=bad.includes(k)?RED:INK; if(on(k)||hov(k)) s+=`<rect x="${F(b.x0-6)}" y="${F(b.y0-3)}" width="${F(b.x1-b.x0+12)}" height="${F(b.y1-b.y0+6)}" rx="7" fill="#d9f1f6"/>`; s+=text(b,G.fs,c); const q=MID[l.at]&&spotOf(S,l.at); if(q){ s+=`<circle cx="${F(G.X(q.f))}" cy="${F(G.Y(q.v))}" r="4.6" fill="${c}"/>`; } });
  if(S.cat){ const fs=G.small?12:14, a=["Without a catalyst","With a catalyst"], w=a.map(t=>wide(t,fs)+44), x=G.x1-w[0]-w[1]; a.forEach((t,i)=>{ const X=x+(i?w[0]+4:0); s+=`<path d="M${F(X)} 13h28" stroke="${INK}" stroke-width="3"${i?' stroke-dasharray="8 4"':""}/><text x="${F(X+34)}" y="${F(13+fs*.36)}" font-family='${FONT}' font-size="${fs}" font-weight="600" fill="${GRAY}">${t}</text>`; }); }
  (U.handles||[]).forEach(k=>{ const c=S[k]; if(c) HF[c.length].forEach((f,i)=>{ if(k==="cat"&&S.main&&isEnd(c,i)&&c[i]===(i?last(S.main):S.main[0])&&!on("cat")) return; s+=`<circle cx="${F(G.X(f))}" cy="${F(G.Y(c[i]))}" r="9" fill="${U.grip===k+i?"#cdeaf3":"#fff"}" stroke="#1f8fa8" stroke-width="2.4"/>`; }); });
  if(U.pen&&U.pen.length>1) s+=`<path d="M${U.pen.map(p=>F(p.x)+" "+F(p.y)).join("L")}" fill="none" stroke="#1f8fa8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"${U.penCat?' stroke-dasharray="9 7"':""}/>`;
  return s; }
function figure(S,o={}){ S=full(S); const G=frame(o.w||620,o.h||400,o); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${G.W} ${G.H}" width="${G.W}" height="${G.H}" role="img" aria-label="${o.label||"Potential energy diagram"}">${draw(S,G,{axes:o.axes})}</svg>`; }
/* a picture file. The letters are drawn one by one, because an SVG picture cannot use the fonts of the page */
async function picture(svg,k=3){ const d=new DOMParser().parseFromString(svg,"image/svg+xml").documentElement, w=+d.getAttribute("width"), h=+d.getAttribute("height"), T=[...d.querySelectorAll("text")]; T.forEach(t=>t.remove()); d.setAttribute("width",w*k); d.setAttribute("height",h*k);
  const c=document.createElement("canvas"); c.width=w*k; c.height=h*k; const g=c.getContext("2d"); g.fillStyle="#fff"; g.fillRect(0,0,c.width,c.height); const im=new Image(); im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(d)); await im.decode(); g.drawImage(im,0,0,c.width,c.height);
  T.forEach(t=>{ const n=(a,e)=>t.getAttribute(a)||e, r=/rotate\((\S+) (\S+) (\S+)\)/.exec(n("transform","")); g.setTransform(k,0,0,k,0,0); if(r){ g.translate(+r[2],+r[3]); g.rotate(r[1]*Math.PI/180); g.translate(-r[2],-r[3]); } g.font=`${n("font-weight","400")} ${n("font-size")}px ${FONT}`; g.fillStyle=n("fill","#000"); g.textAlign={middle:"center",end:"right"}[n("text-anchor")]||"left"; g.fillText(t.textContent,+n("x"),+n("y")); });
  return new Promise(r=>c.toBlob(r,"image/png")); }

/* ---------- the checker: compares the chemistry of a drawing with a question, never the exact look ---------- */
function build(q){ const s=q.start?full(q.start):empty(), k=maxOf(q)/400, v=q.v, ex=q.type!=="endo", h2=q.hills===2; const K=q.lock||[];
  if(!s.main||!K.includes("main")) s.main=v&&v.P!=null?(h2?[v.R,v.P,v.I,v.P2,v.Pr]:[v.R,v.P,v.Pr]):(h2?(q.slow===2?(ex?[190,270,215,345,80]:[90,190,140,345,230]):(ex?[190,345,240,300,80]:[90,335,200,295,230])):(ex?[210,350,80]:[110,350,240])).map(x=>x*k);
  const m=s.main, a=m[0], z=last(m), hi=Math.max(a,z), C=hi+(topOf(m)-hi)*.45; if(q.cat&&!(s.cat&&K.includes("cat"))){ const f=(topOf(m)-hi), c1=v&&v.C!=null?v.C:q.catHills===2?hi+f*(q.catSlow===2?.35:.6):C, ci=v&&v.CI!=null?v.CI:a+(c1-a)*.3; s.cat=q.catHills===2?[a,c1,ci,v&&v.C2!=null?v.C2:q.catSlow===2?hi+f*.75:Math.max(z,ci)+(c1-Math.max(z,ci))*.6,z]:[a,c1,z]; }
 
  s.L=(q.names||[]).flatMap(t=>t==="AC"?(two(m)?[{t,at:"P"},{t:"AC2",at:"P2"}]:q.catHills===2&&q.acCat?[{t,at:"C"},{t:"AC2",at:"C2"}]:[{t,at:"P"}]):t==="I"?[{t,at:two(m)?"I":"CI"}]:[{t,at:t}]); if(q.axes) s.L.push({t:"pe",at:"y"},{t:"rc",at:"x"});
  const A=q.arrows||[], both=A.includes("ea"), X={per:.055,ea:.2,eac:both?.33:.2,ear:.74,dh:.86,pep:.95,ea1:.13,ea2:two(m)&&last(m)>m[2]?.5:.78,eac1:both?.08:.16,eac2:.72}; if(both&&A.includes("eac1")) X.ea=.24; if(A.includes("ea2")) X.dh=.93; s.A=A.map(t=>({t,x:X[t],p:ARROWS[t].s.map(l=>({l}))}));
  /* each arrow moves to the nearest place where it doesn't cross a curve or crowd another arrow */
  const G=frame(620,400), T=[s.main,s.cat].filter(Boolean).map(c=>samples(G,c)), done=[]; s.A.forEach(a=>{ const y=a.p.map(e=>G.Y(endV(s,e))), lo=Math.min(...y)+9, hi=Math.max(...y)-9, ok=x=>{ if(x<.04||x>.96||done.some(o=>Math.abs(o-x)<.07)) return false; for(let v=lo;v<=hi;v+=3) if(nearT(G.X(x),v,T)<8) return false; return true; };
    for(let i=0;i<=30;i++){ const x=[a.x-i*.01,a.x+i*.01].find(ok); if(x!=null){ a.x=Math.round(x*1000)/1000; break; } } done.push(a.x); }); return s; }
function grade(q,state){ q=q||{}; const S=full(state), M=maxOf(q), rows=[], bad=[], m=S.main, c=S.cat, tol=q.tol||(q.scale?q.scale.minor*1.01:0), near=(a,b,t)=>Math.abs(a-b)<=t;
  const add=(k,ok,say,mark)=>{ rows.push({k,ok:!!ok,say:ok?"":say}); if(!ok&&mark) bad.push(mark); return ok; }, need=!!(q.type||q.v||(q.start&&q.start.main));
  const done=()=>{ const f=rows.find(r=>!r.ok), n=rows.filter(r=>r.ok).length; return {ok:!f&&rows.length>0,score:n,of:rows.length,msg:f?f.say:q.good||"Correct.",bad,rows}; };
  if(need&&!m){ add("curve",false,c?"That curve was drawn with the catalyst tool. Draw the curve without a catalyst too.":"Draw the curve first. Click Curve, then drag across the board."); 
    ["names","arrows"].forEach(g=>(q[g]||[]).forEach(t=>add(g+":"+t,false,`Add ${wordOf(t)}.`))); if(q.cat) add("cat",false,"Add the curve with a catalyst."); if(q.axes) add("axes",false,"Name both axes."); return done(); }
  const locked=(q.lock||[]).includes("main"), AXIS="is at the value of the activation energy. Activation energy is measured from the reactants, not from the bottom of the graph.", FROMI="The activation energy of step 2 is measured from the intermediate, not from the reactants.";
  if(m&&!locked){ const R=m[0], Pr=last(m), P=m[1], T=two(m), h=q.hills||(need?1:0);
    if(h&&!add("hills",h===(T?2:1),T?"This reaction takes place in one step. How many hills should its curve have?":"This reaction takes place in two steps. How many hills should its curve have?","main")) { /* the heights of the wrong number of hills can't be compared */ }
    else { const v=q.v||{}, dv=v.P!=null?v.P-v.R:null;
      if(!T) add("peak",P-Math.max(R,Pr)>=.045*M,dv!=null&&near(P,dv,tol)?"The peak "+AXIS:P<Math.min(R,Pr)-.02*M?"The curve dips in the middle. The reactants must gain energy before they can become products.":"The curve needs a peak. The reactants must gain energy before they can become products.","main");
      else { const [,p1,I,p2]=m, a=p1-Math.max(R,I)>=.03*M, b=p2-Math.max(I,Pr)>=.03*M; add("peak",a&&b,v.P2!=null&&a&&near(p2,v.R+v.P2-v.I,tol)?FROMI:a||b?`The ${a?"second":"first"} hill is missing its peak. Each step needs its own activation energy.`:"The curve needs two hills with a low point between them.","main");
        if(q.slow&&a&&b){ const d=(p1-R)-(p2-I), w=q.slow===1?d:-d; add("slow",w>=.04*M,`Compare the activation energies of the two steps. What does it mean that step ${q.slow} is the slower one?`,"main"); } } }
    if(q.type){ const d=(Pr-R)*(q.type==="exo"?-1:1); add("type",d>=.035*M,Math.abs(d)<.035*M?"The reactants and products are at almost the same height. Make the difference between them easy to see.":q.type==="exo"?"This reaction releases energy, but your products have more potential energy than your reactants.":"This reaction absorbs energy, but your products have less potential energy than your reactants.","main"); }
    if(q.v&&q.v.P!=null&&(q.hills===2)===T){ const v=q.v, ea=v.P-v.R, dh=v.Pr-v.R; add("R",near(R,v.R,tol),"Check the height of the reactants on the axis.","main");
      add("P",near(P,v.P,tol),near(P,ea,tol)?`The ${T?"first ":""}peak ${AXIS}`:`Check the height of the ${T?"first ":""}peak. How far above the reactants should it be?`,"main");
      if(T){ const e2=v.P2-v.I, d1=v.I-v.R; add("I",near(m[2],v.I,tol),q.given?"Check the height of the intermediate on the axis.":near(m[2],Math.abs(d1),tol)?"The intermediate is at the value of ΔH for step 1. ΔH is measured from the reactants, not from the bottom of the graph.":near(m[2],v.R-d1,tol)?"The intermediate moved the wrong way. Check the sign of ΔH for step 1.":"Check the height of the intermediate. How far from the reactants should it be?","main");
        add("P2",near(m[3],v.P2,tol),near(m[3],v.R+e2,tol)?FROMI:near(m[3],e2,tol)?"The second peak is at the value of the activation energy. Measure it from the intermediate, not from the bottom of the graph.":"Check the height of the second peak. How far above the intermediate should it be?","main"); }
      const from=T?v.I:v.R, g=v.Pr-from; add("Pr",near(Pr,v.Pr,tol),q.given?"Check the height of the products on the axis.":near(Pr,from-g,tol)?`The products moved the wrong way. Check the sign of ΔH${T?" for step 2":""}.`:T&&near(Pr,v.R+g,tol)?"ΔH for step 2 is measured from the intermediate, not from the reactants.":near(Pr,Math.abs(g),tol)||near(Pr,Math.abs(dh),tol)?"The products are at the value of ΔH. ΔH is a difference between two heights, not a height on the axis.":`Check the height of the products. How far from the ${T?"intermediate":"reactants"} should they be?`,"main"); } }
  if(q.cat&&!c) add("cat",false,"Add the curve with a catalyst.");
  if(c&&m&&!(q.lock||[]).includes("cat")){ const e=q.scale?tol:.025*M, T=two(c), z=last(c), Z=last(m), V=q.v||{}; const same0=near(c[0],m[0],e); if(add("catEnds",same0&&near(z,Z,e),`A catalyst does not change the potential energy of the ${same0?"products":"reactants"}. Both curves should ${same0?"end":"start"} at the same height.`,"cat")
      &&(!q.cat||add("catHills",(q.catHills||(q.two?1:T?2:1))===(T?2:1),T?"With the catalyst, this reaction is drawn as one step. How many hills should its curve have?":"With the catalyst, this reaction takes place in two steps. How many hills should its curve have?","cat"))){
      const P=T?[c[1],c[3]]:[c[1]], ground=T?[Math.max(c[0],c[2]),Math.max(c[2],z)]:[Math.max(c[0],z)], hi=Math.max(...P)<=topOf(m)-.03*M, up=P.every((p,i)=>p>=ground[i]+.02*M);
      add("catPeak",hi&&up,!hi?`Compare the ${T||two(m)?"":"two "}peaks${T||two(m)?" of the two curves":""}. What does a catalyst do to the activation energy?`:T?"Each step still needs some activation energy, so this curve needs two peaks with a low point between them.":"The reaction still needs some activation energy with a catalyst, so this curve needs a peak too.","cat");
      if(T&&q.catSlow&&hi&&up){ const d=(c[1]-c[0])-(c[3]-c[2]); add("catSlow",(q.catSlow===1?d:-d)>=.04*M,`Compare the activation energies of the two steps with a catalyst. What does it mean that step ${q.catSlow} is the slower one?`,"cat"); }
      if(V.C!=null) add("C",near(c[1],V.C,tol),near(c[1],V.C-V.R,tol)?`The ${T?"first ":""}peak ${AXIS}`:`Check the height of the ${T?"first ":""}peak with a catalyst. How far above the reactants should it be?`,"cat"); } }
  /* labels: the ones asked for, and any others that were added */
  const hint={R:"Reactants are what the reaction starts with. Check where that label is.",Pr:"Products are what the reaction ends with. Check where that label is.",AC:"An activated complex is at the highest point of a hill. Check where that label is.",I:"An intermediate forms in step 1 and is used in step 2. Check where that label is."}; hint.AC2=hint.AC;
  if(!two(m)&&!two(c)) hint.AC="The activated complex has the most potential energy. Check where that label is.";
  Object.keys(NAMES).forEach(t=>{ const l=S.L.find(x=>x.t===t), W=q.names||[], want=t==="AC2"?W.includes("AC")&&two(m):W.includes(t); if(!l){ if(want) add("names:"+t,false,t==="AC2"?"Each step has its own activated complex. Label the other one too.":`Add the label ${NAMES[t]}.`); return; }
    const twin=/^AC/.test(t)&&S.L.some(x=>x!==l&&/^AC/.test(x.t)&&x.at===l.at&&t==="AC2"), right=/^AC/.test(t)?PEAK.includes(l.at)&&!twin:t==="I"?l.at==="I"||l.at==="CI":l.at===t; add("names:"+t,right,l.at?hint[t]:`Move the label ${NAMES[t]} closer to the part of the curve that it names.`,"L:"+t); });
  S.A.concat(S.L).filter(x=>blank(x.t)).forEach(x=>{ const a=!!x.p; add("blank",false,a?"One arrow has no name. Click its question mark to name it, or remove it.":"One label has no name. Click its question mark to name it, or remove it.",(a?"A:":"L:")+x.t); });
  const V=levels(S), span=t=>{ if(/^ea[12r]?$/.test(t)&&(/\d/.test(t)?!two(m):two(m))||/^eac/.test(t)&&(/\d/.test(t)?!two(c):two(c))) return null; const p=ARROWS[t].s.map(l=>V[l]); return p.every(x=>x!=null)?p.sort((x,y)=>x-y):null; };
  Object.keys(ARROWS).forEach(t=>{ const a=S.A.find(x=>x.t===t), want=(q.arrows||[]).includes(t), W=ARROWS[t]; if(!a){ if(want) add("arrows:"+t,false,`Add an arrow for ${W.of}.`); return; }
    const w=span(t), p=a.p.map(e=>endV(S,e)).sort((x,y)=>x-y), e=.02*M; if(!w){ add("arrows:"+t,false,m&&/^ea[12r]?$/.test(t)?(two(m)?`This curve has two steps, so say which step the arrow “${W.n}” belongs to.`:`The arrow “${W.n}” needs a curve with two hills.`):c&&/^eac/.test(t)?(two(c)?`The curve with a catalyst has two steps, so say which step the arrow “${W.n}” belongs to.`:`The arrow “${W.n}” needs a catalyst curve with two hills.`):/^eac/.test(t)&&!c?"The arrow for the activation energy with a catalyst needs a catalyst curve.":"Draw the curve first, then its arrows.","A:"+t); return; }
    const lo=near(p[0],w[0],e), hi=near(p[1],w[1],e); if(lo&&hi){ add("arrows:"+t,true); return; }
    const o=Object.keys(ARROWS).find(k=>{ const z=k!==t&&span(k); return z&&z[1]-z[0]>e&&near(p[0],z[0],e)&&near(p[1],z[1],e); });
    add("arrows:"+t,false,o?`The arrow labeled “${W.n}” shows ${ARROWS[o].of}.`:lo||hi?`One end of the arrow for ${W.of} is right. Check the ${lo?"top":"bottom"} end.`:`Check the arrow for ${W.of}. Which two heights should it connect?`,"A:"+t); });
  if(q.axes||S.L.some(l=>AXES[l.t]&&l.at)){ const at=k=>S.L.find(l=>l.at===k), y=at("y"), x=at("x"), mk=l=>l&&"L:"+l.t; 
    if(y&&x&&y.t==="rc"&&x.t==="pe") add("axes",false,"The two axis names are switched.","L:rc"); else { add("axisY",y&&y.t==="pe",y?"Check the name of the vertical axis. What does the height of the curve show?":"Name the vertical axis.",mk(y)); add("axisX",x&&x.t==="rc",x?"Check the name of the horizontal axis. It shows the reaction going from start to finish.":"Name the horizontal axis.",mk(x)); } }
  if(!rows.length) return {ok:false,score:0,of:0,msg:"Draw a curve first.",bad:[],rows}; return done(); }
/* a free drawing has no right answer, so this says what it shows */
function read(S,o){ if(!S.main&&!S.cat) return {ok:false,msg:"Draw a curve first.",bad:[]}; const r=grade({scale:o&&o.scale},S); if(!r.ok) return r; const m=S.main||S.cat, u=o&&o.scale, d=Math.round(last(m)-m[0]), e=Math.round(m[1]-m[0]), e2=two(m)?Math.round(m[3]-m[2]):0, kind=Math.abs(d)<.02*maxOf(o)?"The reactants and products have about the same potential energy":d<0?"This is an exothermic reaction":"This is an endothermic reaction";
  if(two(m)) return {ok:true,bad:[],msg:kind+` with two steps.${u?` The activation energies are ${e} kJ for step 1 and ${e2} kJ for step 2.`:""}${Math.abs(e-e2)<.03*maxOf(o)?"":` Step ${e>e2?1:2} has the greater activation energy, so it is usually the slower step.`}`};
  return {ok:true,bad:[],msg:kind+(u?`. The activation energy is ${e} kJ${S.main&&S.cat?two(S.cat)?`. With a catalyst, it is ${Math.round(S.cat[1]-S.cat[0])} kJ for step 1 and ${Math.round(S.cat[3]-S.cat[2])} kJ for step 2`:`, or ${Math.round(S.cat[1]-S.cat[0])} kJ with a catalyst`:""}, and ΔH is ${d>0?"+":d<0?"−":""}${Math.abs(d)} kJ.`:".")}; }
AS.PE={grade,read,build,figure,picture,draw,frame,empty};
if(typeof document==="undefined"){ if(typeof module!=="undefined") module.exports=AS.PE; return; }

/* ---------- styles: the same look as the Lewis and organic builders ---------- */
const CSS=`
.peb{--peb-ink:#1b2328;--peb-body:#4a5257;--peb-line:#cfdde1;--peb-teal:#0E5F72;--peb-deep:#0b4c5b;color:var(--peb-body);font:400 16px/1.45 "InterSupSub","Inter",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;display:grid;gap:14px}
.enr-page .peb,.enr .peb{--peb-teal:var(--teal,#0E5F72);--peb-deep:var(--teal-deep,#0b4c5b)}
.peb *{box-sizing:border-box}.peb button{font:inherit;color:inherit;cursor:pointer}.peb :focus-visible{outline:3px solid #e07b00;outline-offset:2px}.peb [hidden]{display:none!important}.peb sub,.peb sup{font-size:.72em;line-height:0}
.peb-nav{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.peb-nav button{min-width:38px;height:38px;padding:0 10px;border:1.5px solid var(--peb-line);border-radius:19px;background:#fff;color:var(--peb-deep);font-weight:600}
.peb-nav button:hover{border-color:var(--peb-teal)}.peb-nav button.done{background:#e3f6ea;border-color:#00843c;color:#00843c}.peb-nav button[aria-current=true]{background:var(--peb-teal);border-color:var(--peb-teal);color:#fff}.peb-nav button.done[aria-current=true]{background:#00843c;border-color:#00843c}.peb-nav .free{margin-left:auto;padding:0 16px}
.peb-q{display:flex;gap:16px;align-items:center;justify-content:space-between}.peb-q p{margin:0;font-size:20px;line-height:1.35;font-weight:600;color:var(--peb-ink);max-width:44em;text-wrap:pretty}.peb-q small{display:block;margin-top:6px;font-size:14px;font-weight:400;color:#5f6b72}
.peb-check{flex:none;height:38px;padding:0 20px;border:0;border-radius:8px;background:var(--peb-teal);color:#fff!important;font-weight:600!important}.peb-check:hover{filter:brightness(.95)}
.peb-main{display:grid;grid-template-columns:128px minmax(0,1fr);border:1.5px solid var(--peb-line);border-radius:12px;background:#fff;overflow:hidden}
.peb-tray{padding:14px;border-right:1.5px solid var(--peb-line);background:#f5fafb;display:flex;flex-direction:column;gap:6px;user-select:none;-webkit-user-select:none}
.peb-tile{touch-action:none;height:58px;padding:3px 4px;display:grid;justify-items:center;align-content:center;gap:2px;line-height:1.1;border:1.5px solid var(--peb-line);border-radius:7px;background:#fff;color:var(--peb-ink)!important;font-weight:500!important;cursor:grab!important}
.peb-tile:hover{border-color:var(--peb-teal);box-shadow:0 2px 6px rgba(14,95,114,.2)}.peb-tile.on{border-color:var(--peb-teal);background:#cdeaf3!important;box-shadow:inset 0 0 0 1px var(--peb-teal)}.peb-tile:disabled{opacity:.35;cursor:default!important;box-shadow:none;border-color:var(--peb-line)}
.peb-tile svg{height:28px}
.peb-board{position:relative;display:flex;flex-direction:column;min-width:0}
.peb-svg{display:block;width:100%;height:470px;background:#fff;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;outline-offset:-3px!important}.peb-svg:focus:not(:focus-visible){outline:none}.peb-svg.armed{cursor:crosshair;touch-action:none}
.peb-tools{position:relative;flex:none;display:flex;gap:6px}
.peb-ib{width:38px;height:38px;display:grid;place-items:center;border:1.5px solid var(--peb-line);border-radius:8px;background:#fff;color:var(--peb-deep)!important;padding:0}.peb-ib:hover{border-color:var(--peb-teal);background:#eef9fb}.peb-ib.on{border-color:var(--peb-teal);background:#d9f1f6}.peb-ib:disabled{opacity:.35;cursor:default}
.peb-ib svg,.peb-ring .mid svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.peb-pill{position:absolute;display:flex;gap:2px;padding:3px;border-radius:10px;background:#fff;border:1.5px solid var(--peb-line);box-shadow:0 4px 14px rgba(14,95,114,.18)}.peb-pill .peb-ib{border:0}
.peb-bar{flex:1;min-height:58px;padding:9px 10px 9px 16px;border-top:1.5px solid var(--peb-line);display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:16px;color:var(--peb-body)}
.peb-bar.good{background:#e3f6ea;color:#00843c;font-weight:600}.peb-bar.bad{background:#fde8e8;color:#c40000;font-weight:600}.peb-bar.ask{background:#fff4d6;color:#8a4b00;font-weight:600}
.peb-ghost{position:fixed;z-index:99;pointer-events:none;transform:translate(-50%,-50%);font:700 16px "InterSupSub","Inter",Arial,sans-serif;color:#1b2328;white-space:nowrap}
.peb-ring{position:absolute;width:0;height:0;z-index:5}
.peb-ring::before{content:"";position:absolute;left:-106px;top:-106px;width:212px;height:212px;border-radius:50%;background:rgba(245,250,251,.97);border:1.5px solid var(--peb-line);box-shadow:0 8px 28px rgba(14,95,114,.24)}
.peb-ring button{position:absolute;transform:translate(-50%,-50%);width:54px;height:54px;padding:0;border-radius:50%;display:grid;place-items:center;border:1.5px solid var(--peb-line);background:#fff;font-weight:600;font-size:12px;line-height:1.1;color:var(--peb-ink)}
.peb-ring button svg{width:34px;height:26px}.peb-ring button:hover,.peb-ring button:focus-visible{border-color:var(--peb-teal);background:#cdeaf3}.peb-ring button:disabled{opacity:.35}.peb-ring .mid{width:40px;height:40px;color:var(--peb-deep)}.peb-ring .mid svg{width:20px;height:20px}
.peb-pill.names{display:grid;gap:1px;padding:5px;min-width:200px}.peb-pill.names button{width:100%;height:36px;padding:0 12px;border:0;border-radius:7px;background:none;text-align:left;white-space:nowrap;font-weight:600;color:var(--peb-ink)}.peb-pill.names button:hover,.peb-pill.names button:focus-visible{background:#e6f6fa}.peb-pill.names button[aria-checked=true]{background:#cdeaf3}.peb-pill.names .rm{display:flex;align-items:center;gap:8px;color:var(--peb-body);font-weight:500;border-top:1.5px solid var(--peb-line);border-radius:0 0 7px 7px}.peb-pill.names .rm svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.peb-model{border:1.5px solid var(--peb-line);border-radius:12px;padding:12px 16px;display:grid;gap:6px;justify-items:center;background:#fff}.peb-model b{color:var(--peb-ink);justify-self:start}.peb-model svg{max-width:100%;height:auto}
.peb-savepop{position:absolute;right:0;bottom:46px;z-index:6;display:grid;gap:2px;padding:6px;border-radius:10px;background:#fff;border:1.5px solid var(--peb-line);box-shadow:0 8px 28px rgba(14,95,114,.24)}.peb-savepop button{height:38px;padding:0 14px;border:0;border-radius:7px;background:none;text-align:left;white-space:nowrap;font-weight:500;color:var(--peb-ink)}.peb-savepop button:hover{background:#e6f6fa}
.peb-saved{margin-top:12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:14px}.peb-sv{position:relative;display:inline-block}.peb-sv [data-open]{padding:4px;border:1.5px solid var(--peb-line);border-radius:8px;background:#fff}.peb-sv [data-open]:hover{border-color:var(--peb-teal)}.peb-sv svg{display:block}.peb-sv [data-open] svg{width:132px;height:88px}
.peb-sv .x{position:absolute;right:-7px;top:-7px;width:24px;height:24px;padding:0;display:grid;place-items:center;border:1.5px solid var(--peb-line);border-radius:50%;background:#fff}.peb-sv .x:hover{border-color:#c40000;color:#c40000}.peb-sv .x svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round}
@media (max-width:820px){.peb{gap:10px}.peb-main{grid-template-columns:minmax(0,1fr)}.peb-tray{border-right:0;border-bottom:1.5px solid var(--peb-line);padding:8px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.peb-tile{font-size:14px!important}.peb-svg{height:360px}.peb-bar{padding-left:12px;min-height:76px}.peb-q{align-items:flex-start}.peb-q p{font-size:16px}}
@media (max-width:600px){.peb-bar{flex-direction:column;align-items:stretch;gap:8px}.peb-tools{justify-content:flex-end}.game:has(.peb),.lab-b:has(.peb){padding-left:6px;padding-right:6px}}
@media (max-width:480px){.peb-nav{gap:4px;flex-wrap:nowrap}.peb-nav button{min-width:0;flex:1 1 30px;padding:0;height:36px}.peb-nav .free{flex:0 0 58px;margin:0;padding:0}.peb-nav .free span{display:none}}`;
function styles(){ if(document.getElementById("peb-css")) return; const s=document.createElement("style"); s.id="peb-css"; s.textContent=CSS; document.head.appendChild(s); }

/* ---------- the drawing board ---------- */
const IC={hill2:'<path d="M2 18c3.5 0 3.5-12 6.200-12s2.200 8 4 8 1.800-5 4-5 2.800 9 5.800 9"/>',hill1:'<path d="M2 18c5.500 0 5-12 10-12s4.500 12 10 12"/>',undo:'<path d="M8 5 4 9l4 4"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',redo:'<path d="m16 5 4 4-4 4"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',bin:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',box:'<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M11 4h2M11 20h2M4 11v2M20 11v2"/>',save:'<path d="M12 3v12M7 10l5 5 5-5M4 17v3h16v-3"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>'};
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`, ib=(k,l)=>`<button type="button" data-tok class="peb-ib" data-act="${k}" aria-label="${l}" title="${l}">${icon(k)}</button>`;
const WAVE='<path d="M4 23C10 5 17 5 22 16S33 27 40 9" fill="none" stroke="#1b2328" stroke-width="3"', art=d=>`<svg width="44" height="32" viewBox="0 0 44 32" aria-hidden="true">${d}</svg>`;
const TOOL={main:{n:"Curve",g:art(WAVE+' stroke-linecap="round"/>')},cat:{n:"Catalyst",long:"Curve with a catalyst",g:art(WAVE+' stroke-dasharray="7 4"/>')},
  arrow:{n:"Arrow",g:art(`<path d="M22 8V24" stroke="${BLUE}" stroke-width="3"/><path d="M22 1l6 10H16zM22 31l6-10H16z" fill="${BLUE}"/>`)},
  label:{n:"Label",g:art('<path d="M12 5h26a3 3 0 0 1 3 3v16a3 3 0 0 1-3 3H12L3 16z" fill="#fff" stroke="#1b2328" stroke-width="2.4" stroke-linejoin="round"/><circle cx="11.5" cy="16" r="2" fill="#1b2328"/><path d="M19 12.5h15M19 19.5h10" stroke="#1b2328" stroke-width="2.4" stroke-linecap="round"/>')}};
const LINES={main:1,cat:1}, kindOf=k=>k==="main"||k==="cat"?"curve":k;

AS.PE.pad=function(host,o={}){ styles(); host.classList.add("peb");
  host.innerHTML=`<div class="peb-main"><div class="peb-tray"></div><div class="peb-board"><svg class="peb-svg" tabindex="0" role="application" aria-label="Drawing board. With a keyboard, choose a piece and press Enter to place it. The arrow keys move it, and Enter opens its list of names. Shift and an arrow key switches to the other end of an arrow."></svg><div class="peb-pill" hidden></div><div class="peb-ring" role="menu" aria-label="Quick menu" hidden></div><div class="peb-bar"><div class="peb-foot" role="status" aria-live="polite"></div><div class="peb-tools">${ib("box","Select with a box")}${ib("undo","Undo")}${ib("redo","Redo")}${ib("bin","Start over")}${ib("save","Save drawing")}</div></div></div></div><div class="peb-saved" hidden></div>`;
  const $=q=>host.querySelector(q), svg=$(".peb-svg"), foot=$(".peb-foot"), pill=$(".peb-pill"), ring=$(".peb-ring"), tray=$(".peb-tray");
  let opt=Object.assign({},o), S=full(o.state||o.start), past=[], next=[], sel=null, armed=null, drag=null, rubber=null, note=null, bad=null, hov=null, grip=null, guide=null, dot=null, spot=null, touch=!!(window.matchMedia&&matchMedia("(hover:none)").matches), G=frame(700,500,opt);
  /* a curve with two hills becomes one hill, and the other way around. Labels and arrows of the same part stay with it */
  function hills(c){ const o=S[c], k=c==="cat"?["C","CI","C2"]:["P","I","P2"], K=c==="cat"?["eac","eac1"]:["ea","ea1"]; if(two(o)){ loosen(S,G,Object.assign(clone(S),{[c]:[o[0],topOf(o),last(o)]})); S[c]=[o[0],topOf(o),last(o)]; }
    else { const [a,p,z]=o, g=Math.max(a,z), q=p>g+.1*G.max?g+(p-g)*.35:p>g?p:Math.min(g+.12*G.max,G.max*.8), hi=p>g+.05*G.max?p:Math.min(q+.15*G.max,G.max); S[c]=[a,hi,q,hi,z].map(round); }
    const n=two(S[c]); if(c==="main"&&n) S.A=S.A.filter(x=>x.t!=="ear"); S.A.forEach(x=>{ if(x.t===K[n?0:1]&&!S.A.some(y=>y.t===K[n?1:0])) x.t=K[n?1:0]; }); if(!n) S.A=S.A.filter(x=>x.t!==K[0]+"2"); if(!n) S.L=S.L.filter(l=>l.t!=="AC2"||l.at); reattach(); }
  /* a board that has one hill only shows a kept drawing with one hill */
  function flat(n){ if(!opt.two) ["main","cat"].forEach(c=>{ if(two(n[c])) n[c]=[n[c][0],topOf(n[c]),last(n[c])]; }); const L=levels(n); if(!opt.two){ n.L=n.L.filter(l=>l.t!=="I"&&l.t!=="AC2"&&(!SPOTS.includes(l.at)||spotOf(n,l.at))); n.A=n.A.filter(a=>!/\d$/.test(a.t)||blank(a.t)); } n.A=n.A.filter(a=>a.p.every(e=>!e.l||L[e.l]!=null)); return n; }
  const locked=k=>(opt.lock||[]).includes(k), step=()=>opt.scale?opt.scale.minor:0, round=v=>{ v=clamp(v,0,G.max); return step()?Math.round(v/step())*step():Math.round(v*10)/10; };
  /* sel: {ids:["main","cat","L:R","A:ea",…], pill, end, grip} */
  const one=()=>sel&&sel.ids.length===1?sel.ids[0]:null, has=k=>k==="main"||k==="cat"?!!S[k]:k[0]==="L"?S.L.some(l=>"L:"+l.t===k):S.A.some(a=>"A:"+a.t===k), lab=k=>S.L.find(l=>"L:"+l.t===k), arr=k=>S.A.find(a=>"A:"+a.t===k);
  const pt=e=>{ const r=svg.getBoundingClientRect(); return {x:e.clientX-r.left,y:e.clientY-r.top}; }, over=e=>{ const r=svg.getBoundingClientRect(); return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom; };
  const fire=()=>o.onChange&&o.onChange(clone(S)), save=b=>{ past.push(b); if(past.length>120) past.shift(); next=[]; note=null; bad=null; };
  function edit(f){ const b=clone(S); f(); oneAC(S); if(!same(b,S)) save(b); render(); if(!same(b,S)) fire(); }

  function trayHTML(){ tray.innerHTML=Object.entries(TOOL).map(([k,t])=>`<button type="button" data-tok class="peb-tile" data-p="${k}" aria-label="${t.long||t.n}" title="${t.long||t.n}" aria-pressed="false"${locked(k)?" disabled":""}>${t.g}<span>${t.n}</span></button>`).join(""); }
  function help(){ const k=one();
    if(rubber) return "Click where the arrow should end."; if(armed==="box") return "Drag a box around the things you want to move.";
    if(armed){ const t=kindOf(armed); return t==="curve"?`Drag across the board, from left to right, to draw the curve.`:t==="arrow"?"Drag from one height to another, then name the arrow.":"Click the part of the diagram that you want to name."; }
    if(!S.main&&!S.cat) return `Drag a curve onto the board, or ${touch?"tap":"click"} Curve and draw it.`;
    if(sel&&sel.ids.length>1) return "Drag the box to move everything in it.";
    if(k&&k in LINES) return locked(k)?"This curve is given. Drag from it to draw an arrow.":opt.two?`Drag a circle up or down. The hill button makes ${two(S[k])?"one hill":"two hills"}.`:"Drag a circle up or down to change that height."; if(sel&&sel.names) return "Choose what it shows."; if(k&&k[0]==="A") return "Drag the circles so that each end is at the right height."; if(k&&k[0]==="L") return lab(k).at?"Drag the label to move it.":"Drag the label to the thing that it names.";
    if(opt.axes&&!["x","y"].every(a=>S.L.some(l=>l.at===a))) return "Click a dashed box to name that axis."; if(locked("main")) return opt.cat&&!S.cat?`Drag Catalyst onto the board, or ${touch?"tap":"click"} it and draw the curve.`:"Drag from one height of the curve to another to draw an arrow."; if(!SPOTS.some(a=>S.L.some(l=>l.at===a))) return `${touch?"Tap":"Click"} beside the curve to name that part.`;
    return `Drag something off the board to remove it, or ${touch?"press and hold":"right-click"} for a quick menu.`; }
  function grips(){ const s=[]; ["main","cat"].forEach(k=>{ if(S[k]&&!locked(k)&&(sel&&sel.ids.includes(k)&&sel.ids.length===1||hov===k||grip&&grip.startsWith(k)||drag&&drag.k==="lev"&&drag.c===k)) s.push(k); }); return s; }
  function bounds(ids){ const L=layout(S,G), B=[]; ids.forEach(k=>{ if(k in LINES){ if(S[k]) samples(G,S[k]).forEach(p=>B.push({x0:p.x,x1:p.x,y0:p.y,y1:p.y})); } else { if(L[k]) B.push(L[k]); if(k[0]==="A"&&arr(k)){ const a=arr(k); a.p.forEach(e=>B.push({x0:G.X(a.x)-8,x1:G.X(a.x)+8,y0:G.Y(endV(S,e)),y1:G.Y(endV(S,e))})); } } }); return {x0:Math.max(2,Math.min(...B.map(b=>b.x0))-10),y0:Math.max(2,Math.min(...B.map(b=>b.y0))-10),x1:Math.min(G.W-2,Math.max(...B.map(b=>b.x1))+10),y1:Math.min(G.H-2,Math.max(...B.map(b=>b.y1))+10)}; }
  function render(){ const r=svg.getBoundingClientRect(); if(r.width){ G=frame(r.width,r.height,opt); svg.setAttribute("viewBox",`0 0 ${F(G.W)} ${F(G.H)}`); }
    if(sel){ sel.ids=sel.ids.filter(has); if(!sel.ids.length) sel=null; } if(hov&&!has(hov)) hov=null; const k=one();
    svg.innerHTML=draw(S,G,{axes:opt.axes,sel:sel&&sel.ids,ends:k&&k[0]==="A",end:sel&&sel.end,bad,hov:drag?null:hov,handles:grips(),grip:grip||(sel&&sel.grip!=null&&k?k+sel.grip:null),guide:guide&&guide.v,gx:guide&&guide.f,box:drag&&drag.box||(sel&&sel.ids.length>1?bounds(sel.ids):null),pen:drag&&drag.pen,penCat:drag&&drag.c==="cat",lines:armed==="arrow"||rubber||drag&&drag.on&&(drag.k==="end"||drag.k==="new"||drag.k==="piece"&&drag.p==="arrow")?heights().filter(h=>h.l!=="Z").map(h=>h.y):null,dot:armed==="arrow"&&!drag?dot:null,spot:drag||armed||rubber?null:spot});
    svg.classList.toggle("armed",!!armed||!!rubber); tray.querySelectorAll("[data-p]").forEach(b=>{ const on=armed===b.dataset.p; b.classList.toggle("on",on); b.setAttribute("aria-pressed",on); });
    foot.parentNode.className="peb-bar"+(note?" "+(window.AS&&AS.FB?AS.FB.tone(note.c,note.t):note.c):""); const t=note?note.t:help(); if(foot.innerHTML!==t) foot.innerHTML=t;
    const T=$(".peb-tools").children, none=isEmpty(S); T[0].disabled=none; T[0].classList.toggle("on",armed==="box"); T[0].setAttribute("aria-pressed",armed==="box"); T[1].disabled=!past.length; T[2].disabled=!next.length; T[3].disabled=same(S,full(opt.start)); T[4].disabled=none; placePill(); }
  const arrowNames=()=>[...(two(S.main)?["ea1","ea2"]:["ea","ear"]),...(!opt.two||S.cat?two(S.cat)?["eac1","eac2"]:["eac"]:[]),"dh","per","pep"];
  function placePill(){ if(!sel||!(sel.pill||sel.names)||drag||rubber||sel.ids.every(locked)){ pill.hidden=true; pill.dataset.k=""; return; }
    const id=one(), it=sel.names&&id&&(arr(id)||lab(id)), hb=id in LINES&&opt.two&&!locked(id), key=it?id+(it.at||"")+(S.main||"").length+(S.cat||"").length:"bin"+(hb?S[id].length:""); if(pill.dataset.k!==key){ pill.dataset.k=key; pill.classList.toggle("names",!!it); if(it){ const N=id[0]==="A"?arrowNames():it.at==="x"||it.at==="y"||it.t in AXES?["rc","tm","pe"]:opt.two?["R","AC","I","Pr"]:["R","AC","Pr"]; pill.setAttribute("role","menu"); pill.innerHTML=N.map(t=>`<button type="button" data-tok role="menuitemradio" data-name="${t}" aria-checked="${t===it.t||t==="AC"&&it.t==="AC2"}">${wordOf(t)}</button>`).join("")+`<button type="button" data-tok role="menuitem" class="rm">${icon("bin")}Remove</button>`; } else { pill.removeAttribute("role"); pill.innerHTML=(hb?ib(two(S[id])?"hill1":"hill2",two(S[id])?"Make it one hill":"Make it two hills"):"")+ib("bin","Remove"); } }
    pill.hidden=false; const b=bounds(sel.ids), w=pill.offsetWidth, h=pill.offsetHeight, k=one(), X=x=>clamp(x,6,G.W-w-6), Y=y=>clamp(y,6,G.H-h-6), L=Object.values(layout(S,G)), cx=(b.x0+b.x1)/2-w/2, cy=(b.y0+b.y1)/2-h/2;
    const pts=[S.main,S.cat].filter(Boolean).flatMap(c=>samples(G,c)), C=k in LINES?[[G.X(.62),G.Y(topOf(S[k]))-h],[G.X(.32),G.Y(topOf(S[k]))-h],[G.X(.62),G.top],[G.X(.3),G.top],[G.X(.9),G.top]]:[[b.x1+4,cy],[b.x0-w-4,cy],[cx,b.y0-h-4],[cx,b.y1+4],[b.x1+4,b.y0],[b.x0-w-4,b.y0]]; let best=null;
    if(it) C.push([b.x1+4,G.H],[b.x0-w-4,G.H],[b.x1+4,0],[b.x0-w-4,0],[6,6],[G.W,6],[6,G.H],[G.W,G.H]);
    C.forEach(([x,y],i)=>{ const p={x0:X(x),y0:Y(y)}; p.x1=p.x0+w; p.y1=p.y0+h; let n=i*6+(it?hitBox(p,b)*4:0); if(it) n+=60*Math.max(0,p.x0-b.x1,b.x0-p.x1,p.y0-b.y1,b.y0-p.y1); L.forEach(q=>n+=hitBox(p,q)*(it?.3:1)); S.A.forEach(a=>{ const e=a.p.map(q=>G.Y(endV(S,q))); n+=hitBox(p,{x0:G.X(a.x)-9,x1:G.X(a.x)+9,y0:Math.min(...e),y1:Math.max(...e)}); }); pts.forEach(q=>{ if(q.x>p.x0-4&&q.x<p.x1+4&&q.y>p.y0-4&&q.y<p.y1+4) n+=it?10:60; }); if(!best||n<best.n) best={n,p}; }); pill.style.left=best.p.x0+"px"; pill.style.top=best.p.y0+"px"; }

  /* what is under the pointer */
  function hit(p){ const s=touch?7:0, k=one(); if(k&&k[0]==="A"){ const a=arr(k), d=a.p.map((e,i)=>[Math.hypot(p.x-G.X(a.x),p.y-G.Y(endV(S,e))),i]).sort((x,y)=>x[0]-y[0])[0]; if(d[0]<13+s) return {k:"end",id:k,i:d[1]}; }
    const L=layout(S,G), inB=(b,g)=>p.x>b.x0-g&&p.x<b.x1+g&&p.y>b.y0-g&&p.y<b.y1+g;
    const cs=["main","cat"].filter(c=>S[c]&&!locked(c)); if(k==="cat") cs.reverse(); for(const c of cs) for(let i=0;i<S[c].length;i++) if(Math.hypot(p.x-G.X(HF[S[c].length][i]),p.y-G.Y(S[c][i]))<11+s) return {k:"lev",c,i};
    for(const a of S.A){ const y=a.p.map(e=>G.Y(endV(S,e))), x=G.X(a.x), lo=Math.min(...y), hi=Math.max(...y); if(Math.abs(p.x-x)<9+s&&p.y>lo-6&&p.y<hi+6){ const i=Math.abs(p.y-y[0])<Math.min(12,(hi-lo)/3)?0:Math.abs(p.y-y[1])<Math.min(12,(hi-lo)/3)?1:null; return i==null?{k:"arrow",id:"A:"+a.t}:{k:"end",id:"A:"+a.t,i}; } }
    for(const l of S.L) if(inB(L["L:"+l.t],4+s/2)) return {k:"label",id:"L:"+l.t}; for(const a of S.A) if(inB(L["A:"+a.t],3)) return {k:"arrow",id:"A:"+a.t};
    let best=null; (k==="cat"?["cat","main"]:["main","cat"]).forEach(c=>{ if(!S[c]) return; const d=Math.min(...samples(G,S[c]).map(q=>dist(q,p))); if(d<11+s&&(!best||d<best.d-3)) best={k:"curve",c,d}; }); if(best){ const f=G.fx(p.x); const n=S[best.c].length; best.i=n===5?(f<.26?0:f<.43?1:f<.57?2:f<.74?3:4):f<.36?0:f>.64?2:1; return best; }
    if(opt.axes&&axisAt(p)) return {k:"slot",at:axisAt(p)}; const q=spots().find(q=>Math.abs(p.x-q.x)<46&&Math.abs(p.y-q.y)<17); return q?{k:"spot",at:q.at,q}:{k:""}; }
  /* the open places for a name: beside each part of a curve that has no label yet */
  const spots=()=>SPOTS.filter(k=>spotOf(S,k)&&!S.L.some(l=>l.at===k)).map(at=>{ const n=clone(S); n.L.push({t:"?0",at}); const b=layout(n,G)["L:?0"]; return {at,x:b.cx,y:b.cy}; });
  const axisAt=p=>p.x<G.x0-(G.nums?34:2)?"y":p.y>G.bot+4&&p.x>G.x0?"x":null;
  const fresh=()=>{ let n=1; while(S.A.concat(S.L).some(x=>x.t==="?"+n)) n++; return "?"+n; };

  /* ---- changes to the drawing ---- */
  const X=x=>clamp(Math.round(G.fx(x)*1000)/1000,.02,.98);
  function setLevel(c,i,y){ const m=S.main, z=S.cat, was=S[c][i]; let v=round(G.vy(y)); const end=isEnd(S[c],i), e=x=>i?x.length-1:0; if(c==="cat"&&m&&end&&Math.abs(G.Y(m[e(m)])-y)<11) v=m[e(m)]; S[c][i]=v; if(c==="main"&&z&&end&&z[e(z)]===was) z[e(z)]=v; guide={v,f:HF[S[c].length][i]}; return v; }
  /* attach a label to the nearest part of the curve, or leave it where it is */
  function putLabel(t,p,q){ const at=(opt.axes&&!(t in NAMES)&&axisAt(p))||(t in AXES?null:nearSpot(S,G,p,touch?52:44)), free=q||p; S.L=S.L.filter(l=>l.t!==t&&!(at==="x"&&l.at==="x"||at==="y"&&l.at==="y")); S.L.push(at?{t,at}:{t,x:X(free.x),v:Math.round(G.vy(clamp(free.y,14,G.H-14))*10)/10}); return "L:"+t; }
  /* the ends of an arrow always lock onto a height of the curve or the bottom of the graph: the nearest one, on the side of the other end that the pointer is on. Without a curve they stay where they are put */
  const heights=()=>{ const out=[]; Object.entries(levels(S)).sort((a,b)=>a[1]-b[1]).forEach(([l,v])=>{ const y=G.Y(v); if(!out.some(q=>Math.abs(q.y-y)<8)) out.push({l,y}); }); return S.main||S.cat?out:[]; };
  function endAt(y,other){ let H=heights(); if(!H.length) return {v:Math.round(clamp(G.vy(y),0,G.max*1.02)*10)/10}; if(other){ const o=G.Y(endV(S,other)); H=H.filter(h=>Math.abs(h.y-o)>=8); const side=H.filter(h=>(h.y-o)*(y-o)>0); if(side.length) H=side; } return H.length?{l:H.reduce((a,b)=>Math.abs(b.y-y)<Math.abs(a.y-y)?b:a).l}:{l:"Z"}; }
  /* one arrow or label for each name. A new one with a name that is already used takes the place of the older one. Placing and naming are undone together */
  /* a curve with two hills has two activated complexes, so that name can be used on each peak */
  function rename(id,t){ edit(()=>{ const L=id[0]==="A"?S.A:S.L, me=L.find(x=>x.t===id.slice(2)); if(me&&t==="AC"){ if(/^AC/.test(me.t)) t=me.t; else if(opt.two&&(two(S.main)||two(S.cat))){ const u=L.filter(x=>x!==me&&/^AC/.test(x.t)), same=u.find(x=>x.at&&x.at===me.at); t=same?same.t:!u.length?"AC":u.length===1?(u[0].t==="AC"?"AC2":"AC"):"AC2"; } } const o=L.find(x=>x.t===t&&x!==me); if(!me) return; if(o) L.splice(L.indexOf(o),1); me.t=t; sel=null; }); const B=past[past.length-2]; if(blank(id.slice(2))&&B&&!B.A.concat(B.L).some(x=>x.t===id.slice(2))) past.pop(); svg.focus({preventScroll:true}); }
  function putArrow(t,x,p){ S.A=S.A.filter(a=>a.t!==t); S.A.push({t,x:X(x),p}); return "A:"+t; }
  const short=a=>Math.abs(G.Y(endV(S,a.p[0]))-G.Y(endV(S,a.p[1])))<12;
  /* an arrow that is placed, not drawn, fills the gap between two heights that the pointer is in */
  const plain=y=>{ const H=heights(); if(H.length>1){ const i=clamp(H.findIndex(h=>h.y<=y),1,H.length-1), k=H.some(h=>h.y<=y)?i:H.length-1; return [{l:H[k-1].l},{l:H[k].l}]; } const c=clamp(y,G.top+45,G.bot-45); return [{v:G.vy(c+45)},{v:G.vy(c-45)}]; };
  /* a curve that is placed, not drawn, starts and ends at one height, with its peak at the pointer */
  function putCurve(c,y){ const m=c==="cat"&&S.main, R=m?m[0]:round(G.max*.4), Pr=m?last(m):round(G.max*.4); S[c]=[R,round(Math.max(G.vy(y),Math.max(R,Pr)+G.max*.05)),Pr]; reattach(); return c; }
  function reattach(){ S.L.forEach(l=>{ if(l.at||l.t in AXES) return; const at=nearSpot(S,G,{x:G.X(l.x),y:G.Y(l.v)},34); if(at){ l.at=at; delete l.x; delete l.v; } }); S.A.forEach(a=>{ a.p=a.p.map(e=>{ const l=e.l?null:nearLevel(S,G,G.Y(e.v),30); return l?{l}:e; }); if(short(a)) a.p=plain((G.Y(endV(S,a.p[0]))+G.Y(endV(S,a.p[1])))/2); }); }
  /* what a student draws by hand becomes a smooth curve with the same three heights */
  function penCurve(c,pts){ const P=pts.slice().sort((a,b)=>a.x-b.x), w=P[P.length-1].x-P[0].x; if(w<(G.x1-G.x0)*.45) return false; const mid=L=>L.map(p=>p.y).sort((a,b)=>a-b)[L.length>>1], x0=P[0].x, seg=(a,b)=>P.filter(p=>p.x>=x0+w*a&&p.x<=x0+w*b);
    let y0=mid(seg(0,.12)), y2=mid(seg(.88,1)); const M=seg(.1,.9).map(p=>p.y), top=Math.min(...M), low=Math.max(...M), up=Math.min(y0,y2)-top, dn=low-Math.max(y0,y2); let y1=up>12?top:dn>24?low:(y0+y2)/2;
    /* two hills: a low point with a higher part on each side that is also above that end of the curve */
    if(opt.two){ const Q=seg(.04,.96), Y=Q.map((p,i)=>mid(Q.slice(Math.max(0,i-1),i+2))); let b=null, l=Y.map(()=>0), a=1e9; Y.forEach((y,i)=>{ a=Math.min(a,y); l[i]=a; }); a=1e9; for(let i=Y.length-1;i>=0;i--){ a=Math.min(a,Y[i]); const g=Math.min(Y[i]-l[i],Y[i]-a); if(l[i]<y0-9&&a<y2-9&&(!b||g>b.g)) b={g,v:[y0,l[i],Y[i],a,y2]}; }
      if(b&&b.g>14){ const m=c==="cat"&&S.main, v=b.v.map(y=>round(G.vy(y))); if(m){ if(Math.abs(G.Y(m[0])-y0)<20) v[0]=m[0]; if(Math.abs(G.Y(last(m))-y2)<20) v[4]=last(m); } put(c,v); return true; } }
    const m=c==="cat"&&S.main; let v=[y0,y1,y2].map(y=>round(G.vy(y))); if(m){ if(Math.abs(G.Y(m[0])-y0)<20) v[0]=m[0]; if(Math.abs(G.Y(last(m))-y2)<20) v[2]=last(m); } if(up<=12&&dn<=24) v[1]=(v[0]+v[2])/2; put(c,v); return true; }
  /* a curve that is drawn again in place of one with the other number of hills */
  function put(c,v){ if(S[c]&&S[c].length!==v.length) hills(c); loosenFor(c,v); S[c]=v; reattach(); }
  const loosenFor=(c,v)=>{ if(!S[c]) return; const K=clone(S); K[c]=v; loosen(S,G,K); };
  function remove(ids){ ids=ids.filter(k=>!locked(k)); const K=clone(S); ids.forEach(k=>{ if(k in LINES) K[k]=null; }); loosen(S,G,K); ids.forEach(k=>{ if(k in LINES) S[k]=null; else if(k[0]==="L") S.L=S.L.filter(l=>"L:"+l.t!==k); else S.A=S.A.filter(a=>"A:"+a.t!==k); }); }
  function moveSet(ids,dx,dy){ const dv=G.vy(0)-G.vy(dy), C=["main","cat"].filter(c=>ids.includes(c)&&S[c]&&!locked(c)), all=C.flatMap(c=>S[c]); let sv=-dv; if(all.length) { sv=clamp(-dv,-Math.min(...all),G.max-Math.max(...all)); const k=step()||.1; sv=Math.round(sv/k)*k; } const was=clone(S), L0=layout(was,G);
    C.forEach(c=>S[c]=S[c].map(v=>clamp(v+sv,0,G.max))); if(C.includes("main")&&S.cat&&!C.includes("cat")) { const n=S.cat.length-1; if(was.cat[0]===was.main[0]) S.cat[0]=S.main[0]; if(last(was.cat)===last(was.main)) S.cat[n]=last(S.main); }
    ids.forEach(k=>{ if(k[0]==="A"&&arr(k)){ const a=arr(k); a.x=X(G.X(a.x)+dx); if(!C.length&&Math.abs(dy)>=18||!C.length&&a.p.some(e=>!e.l)){ const y=a.p.map(e=>G.Y(endV(was,e))+dy), f=endAt(y[0]); a.p=[f,endAt(y[1],f)]; } } else if(k[0]==="L"&&lab(k)&&!C.length&&Math.hypot(dx,dy)>18){ const b=L0[k]; if(b) putLabel(k.slice(2),{x:b.cx+dx,y:b.cy+dy}); } else if(k[0]==="L"&&lab(k)&&!lab(k).at){ const b=L0[k]; putLabel(k.slice(2),{x:b.cx+dx,y:b.cy+dy}); } }); }
  function inBox(b){ const L=layout(S,G), has=(x,y)=>x>=b.x0&&x<=b.x1&&y>=b.y0&&y<=b.y1; return ["main","cat"].filter(c=>S[c]&&!locked(c)&&samples(G,S[c]).filter(p=>has(p.x,p.y)).length>24).concat(S.L.filter(l=>{ const q=L["L:"+l.t]; return has(q.cx,q.cy); }).map(l=>"L:"+l.t),S.A.filter(a=>has(G.X(a.x),(G.Y(endV(S,a.p[0]))+G.Y(endV(S,a.p[1])))/2)).map(a=>"A:"+a.t)); }

  /* ---- pointer: every move starts again from the drawing as it was, so what students see is what they get ---- */
  function ghost(html){ const g=document.createElement("div"); g.className="peb-ghost"; g.innerHTML=html; g.style.display="none"; document.body.appendChild(g); return g; }
  function start(e,d){ drag=Object.assign({x:e.clientX,y:e.clientY,S0:clone(S),sel0:sel,on:false,id:e.pointerId},d); addEventListener("pointermove",move); addEventListener("pointerup",up); addEventListener("pointercancel",cancel); if(touch&&!drag.tray&&!armed) drag.hold=setTimeout(()=>{ if(drag&&!drag.on){ const p=pt({clientX:drag.x,clientY:drag.y}); S=drag.S0; stop(); openRing(p); /* lifting the finger is not a click on the menu */ svg.addEventListener("touchend",e=>e.preventDefault(),{once:true,passive:false}); } },480); }
  function stop(){ removeEventListener("pointermove",move); removeEventListener("pointerup",up); removeEventListener("pointercancel",cancel); if(drag){ clearTimeout(drag.hold); if(drag.g) drag.g.remove(); } guide=null; grip=null; drag=null; }
  function cancel(e){ if(!drag||e&&e.pointerId!==drag.id) return; S=drag.S0; sel=drag.sel0; stop(); render(); }
  function move(e){ if(!drag||e.pointerId!==drag.id) return; const D=drag, p=pt(e); if(!D.on&&Math.hypot(e.clientX-D.x,e.clientY-D.y)<5) return; if(!D.on){ D.on=true; note=null; bad=null; clearTimeout(D.hold); if(D.k!=="pen"&&D.k!=="new") armed=null; if(D.k!=="pen"&&D.k!=="new"&&D.k!=="box"&&sel) sel=Object.assign({},sel,{pill:false,names:false}); }
    if(e.cancelable) e.preventDefault(); const inB=over(e), y=p.y; if(D.k==="pen"){ D.pen.push({x:clamp(p.x,G.x0,G.x1),y:clamp(y,G.top,G.bot)}); render(); return; }
    S=clone(D.S0); guide=null; D.out=false; let g=false; const dx=e.clientX-D.x, dy=e.clientY-D.y;
    if(D.k==="piece"){ g=!inB; if(inB) sel={ids:[drop(D.p,p)]}; else sel=null; }
    else if(D.k==="lev"){ setLevel(D.c,D.i,y+(D.dy||0)); grip=D.c+D.i; sel={ids:[D.c],grip:D.i}; }
    else if(D.k==="end"){ const a=arr(D.a); a.p[D.i]=endAt(y,a.p[1-D.i]); a.x=Math.abs(dx)>24?X(p.x):a.x; sel={ids:[D.a],end:D.i}; }
    else if(D.k==="new"){ const a=putArrow(fresh(),D.px,[D.from,endAt(y,D.from)]); sel={ids:[a],end:1}; }
    else if(D.k==="label"){ if(inB) putLabel(D.a.slice(2),p,{x:p.x+D.ox,y:p.y+D.oy}); else D.out=true; sel={ids:[D.a]}; }
    else if(D.k==="set"){ if(inB) moveSet(D.ids,dx,dy); else D.out=true; sel={ids:D.ids}; }
    else if(D.k==="box"){ D.box={x0:Math.min(D.px,p.x),y0:Math.min(D.py,y),x1:Math.max(D.px,p.x),y1:Math.max(D.py,y)}; const ids=inBox(D.box); sel=ids.length?{ids,pill:true}:null; }
    if(D.out) remove(D.ids||[D.a]); if(D.g){ D.g.style.left=e.clientX+"px"; D.g.style.top=e.clientY+"px"; D.g.style.display=g?"":"none"; } render(); }
  function up(e){ if(!drag||e.pointerId!==drag.id) return; const D=drag; if(!D.on){ stop(); if(D.click) D.click(e); else render(); return; }
    let msg=null; if(D.k==="pen"){ S=clone(D.S0); if(penCurve(D.c,D.pen)){ sel={ids:[D.c],pill:true}; armed=null; } else msg="Draw the curve all the way across, from the left side to the right side."; }
    else if(D.k==="new"){ const a=arr(sel.ids[0]); if(a&&short(a)) a.p=plain(D.py); armed=null; sel=ask(sel.ids[0]); }
    else if(D.k==="end"){ const a=arr(D.a); if(a&&short(a)){ S=clone(D.S0); msg="An arrow has to connect two different heights."; } if(sel) sel=ask(D.a); }
    else if(D.k==="piece"&&!over(e)) S=clone(D.S0); else if(sel&&D.k!=="lev"&&one()) sel=ask(one()); else if(sel&&D.k!=="lev") sel.pill=true;
    const b=D.S0, ch=!same(b,S); stop(); if(ch) save(b); if(msg) note={c:"bad",t:msg}; hover(e); render(); if(ch) fire(); }
  function hover(e){ hov=null; grip=null; dot=null; spot=null; if(armed==="arrow"&&e.pointerType!=="touch"&&over(e)){ const q=pt(e), l=endAt(q.y); dot=l.l?{x:G.X(X(q.x)),y:G.Y(endV(S,l))}:null; } if(e.pointerType==="touch"||!over(e)||armed||rubber){ svg.style.cursor=""; return; } const p=pt(e), h=hit(p), inSel=sel&&sel.ids.length>1&&(b=>p.x>b.x0&&p.x<b.x1&&p.y>b.y0&&p.y<b.y1)(bounds(sel.ids)); spot=h.q||null; hov=h.k==="lev"||h.k==="curve"?h.c:h.id||null; if(hov&&locked(hov)) hov=null; if(!locked(h.c)&&(h.k==="lev"||h.k==="curve")) grip=h.c+h.i; svg.style.cursor=inSel?"grab":h.k==="lev"||h.k==="end"||h.k==="curve"&&hov?"ns-resize":h.id?"grab":h.k==="slot"||h.k==="spot"?"pointer":""; }

  /* put a piece from the tray at p */
  function drop(k,p){ const t=kindOf(k); if(t==="curve"){ if(two(S[k])) hills(k); return putCurve(k,p.y); } return t==="arrow"?putArrow(fresh(),p.x,plain(p.y)):putLabel(fresh(),p); }
  /* what is selected after something is placed: a new arrow or label asks for its name */
  const ask=id=>({ids:[id],names:!(id in LINES)&&blank(id.slice(2)),pill:true});
  svg.addEventListener("touchstart",e=>{ touch=true; const r=e.touches[0]; if(armed||sel&&sel.ids.length>1||!["","spot"].includes(hit(pt(r)).k)) e.preventDefault(); },{passive:false});
  svg.addEventListener("pointerdown",e=>{ svg.style.outline="none"; if(e.button||e.ctrlKey||drag) return; touch=e.pointerType==="touch"; svg.focus({preventScroll:true}); const p=pt(e); if(rubber){ endRubber(p); return; }
    if(armed==="box"){ sel=null; return start(e,{k:"box",px:p.x,py:p.y,click:()=>{ armed=null; render(); }}); }
    if(armed){ const P=armed, t=kindOf(P); if(t==="curve") return start(e,{k:"pen",c:P,pen:[{x:clamp(p.x,G.x0,G.x1),y:clamp(p.y,G.top,G.bot)}],click:()=>{ note={c:"",t:"Hold the button down and drag across the board to draw the curve."}; if(touch) note.t="Keep your finger down and drag across the board to draw the curve."; render(); }});
      if(t==="arrow") return start(e,{k:"new",p:P,px:p.x,py:p.y,from:endAt(p.y),click:()=>{ armed=null; edit(()=>{ sel=ask(drop(P,p)); }); }}); armed=null; const at=opt.axes&&axisAt(p)||nearSpot(S,G,p,touch?52:44), had=at&&S.L.find(l=>l.at===at); if(had){ sel={ids:["L:"+had.t],names:true}; render(); return; } edit(()=>{ sel=ask(drop(P,p)); }); return; }
    if(sel&&sel.ids.length>1){ const b=bounds(sel.ids); if(p.x>=b.x0&&p.x<=b.x1&&p.y>=b.y0&&p.y<=b.y1) return start(e,{k:"set",ids:sel.ids,click:()=>{ sel=null; render(); }}); }
    const h=hit(p), pick=(id,x)=>()=>{ const open=one()===id&&(sel.pill||sel.names); sel=open&&!(x&&x.grip!=null)?null:Object.assign({ids:[id],pill:true,names:!(id in LINES)},x); render(); };
    if(h.k==="slot"){ edit(()=>{ const t=fresh(); S.L.push({t,at:h.at}); sel=ask("L:"+t); }); return; }
    if((h.k==="lev"||h.k==="curve")&&!locked(h.c)) return start(e,{k:"lev",c:h.c,i:h.i,dy:h.k==="lev"||h.i!==1?G.Y(S[h.c][h.i])-p.y:0,click:pick(h.c,{grip:h.i})}); if(h.k==="curve") return start(e,{k:"new",px:p.x,py:p.y,from:endAt(p.y),click:pick(h.c)});
    if(h.k==="end") return start(e,{k:"end",a:h.id,i:h.i,click:pick(h.id,{end:h.i})}); if(h.k==="arrow") return start(e,{k:"set",ids:[h.id],click:pick(h.id)});
    if(h.k==="label"){ const b=layout(S,G)[h.id]; return start(e,{k:"label",a:h.id,ox:b.cx-p.x,oy:b.cy-p.y,click:pick(h.id)}); }
    sel=null; spot=null; render(); start(e,Object.assign(touch?{k:"none"}:{k:"box",px:p.x,py:p.y},h.k==="spot"?{click:()=>edit(()=>{ const t=fresh(); S.L.push({t,at:h.at}); sel=ask("L:"+t); })}:{})); });
  svg.addEventListener("pointermove",e=>{ if(drag) return; if(rubber){ stretch(pt(e)); render(); return; } const K=()=>hov+"|"+grip+"|"+(spot&&spot.at), a=K(), d=dot; hover(e); if(a!==K()||d||dot) render(); });
  /* when words on the page are selected, a browser can start its own drag-and-drop and end ours */
  host.addEventListener("dragstart",e=>e.preventDefault()); svg.addEventListener("mousedown",e=>e.preventDefault());
  svg.addEventListener("pointerleave",()=>{ if(drag||rubber) return; hov=null; grip=null; dot=null; spot=null; render(); });

  /* ---- quick menu: right-click, or press and hold. Everything is always in the same place ---- */
  const SEAT=[["main",0,-66],["arrow",66,0],["cat",0,66],["label",-66,0]]; let seat=null;
  function openRing(p){ const h=hit(p), id=h.k==="lev"||h.k==="curve"?h.c:h.id, on=id&&!locked(id)?id:null; armed=null; seat={p,on}; sel=on?{ids:[on]}:null; note=null; render();
    ring.innerHTML=SEAT.map(([k,x,y])=>`<button type="button" data-tok role="menuitem" data-p="${k}" style="left:${x}px;top:${y}px"${locked(k)?" disabled":""} aria-label="${TOOL[k].long||TOOL[k].n}" title="${TOOL[k].long||TOOL[k].n}">${TOOL[k].g}</button>`).join("")+`<button type="button" data-tok role="menuitem" class="mid" data-p="${on?"bin":"x"}" style="left:0;top:0${on?"":";color:#a3b5bc"}" aria-label="${on?"Remove":"Nothing to remove here"}" title="${on?"Remove":"Nothing to remove here"}">${icon("bin")}</button>`;
    ring.hidden=false; const m=108; ring.style.left=(G.W<2*m?G.W/2:clamp(p.x,m,G.W-m))+"px"; ring.style.top=clamp(p.y,m,Math.max(m,G.H-m))+"px"; }
  const closeRing=()=>{ if(!ring.hidden){ ring.hidden=true; ring.innerHTML=""; } };
  function choose(k){ const {p,on}=seat; closeRing(); if(k==="x"){ render(); return; } if(k==="bin"){ edit(()=>{ remove([on]); sel=null; }); return; } const t=kindOf(k); sel=null;
    if(t==="curve"){ armed=k; render(); return; } if(t==="arrow"){ if(touch){ armed=k; render(); return; } rubber={p,from:endAt(p.y),S0:clone(S)}; render(); return; } const near=nearSpot(S,G,p,44), had=near&&S.L.find(l=>l.at===near); if(had){ sel={ids:["L:"+had.t],names:true}; render(); return; } edit(()=>{ sel=ask(drop(k,p)); }); }
  /* after an arrow is picked with a mouse, it follows the pointer until the next click */
  function stretch(p){ S=clone(rubber.S0); const id=putArrow(fresh(),rubber.p.x,[rubber.from,endAt(p.y,rubber.from)]); if(short(arr(id))) S=clone(rubber.S0); else sel={ids:[id],end:1}; return id; }
  function endRubber(p){ const B=rubber.S0, y=rubber.p.y; if(p){ const id=stretch(p); if(!arr(id)||same(S,B)) putArrow(id.slice(2),rubber.p.x,plain(y)); sel=ask(id); } else { S=B; sel=null; } rubber=null; const ch=!same(B,S); if(ch) save(B); render(); if(ch) fire(); }
  ring.addEventListener("click",e=>{ const b=e.target.closest("[data-p]"); if(b) choose(b.dataset.p); }); ring.addEventListener("contextmenu",e=>e.preventDefault());
  svg.addEventListener("contextmenu",e=>{ e.preventDefault(); if(drag||rubber||!ring.hidden) return; touch=touch&&e.pointerType!=="mouse"; openRing(e.clientX||e.clientY?pt(e):{x:G.W/2,y:G.H/2}); if(!e.clientX&&!e.clientY) ring.querySelector("button:not(:disabled)").focus(); });
  document.addEventListener("pointerdown",e=>{ if(!ring.hidden&&!ring.contains(e.target)) closeRing(); if(rubber&&!svg.contains(e.target)&&host.isConnected) endRubber(null); },true);
  ring.addEventListener("keydown",e=>{ if(e.key==="Escape"){ closeRing(); svg.focus(); render(); } });

  /* ---- tray: drag a piece onto the board, or click it and then the board. With the keyboard, Enter places it and the arrow keys move it ---- */
  tray.addEventListener("pointerdown",e=>{ const b=e.target.closest("[data-p]"); if(!b||b.disabled||e.button||drag) return; if(rubber) endRubber(null); e.preventDefault(); closeRing(); touch=e.pointerType==="touch"; const k=b.dataset.p; start(e,{k:"piece",p:k,tray:1,g:ghost(TOOL[k].g),click:()=>{ armed=armed===k?null:k; sel=null; note=null; render(); }}); });
  tray.addEventListener("click",e=>{ const b=e.target.closest("[data-p]"); if(!b||e.detail||b.disabled) return; const k=b.dataset.p; armed=null; edit(()=>{ sel={ids:[drop(k,k in LINES?{x:G.X(.5),y:G.Y(G.max*.8)}:{x:G.X(.62),y:G.top+60})],pill:true}; if(k==="arrow") sel.end=0; if(k in LINES) sel.grip=0; }); svg.focus(); });
  function act(k){ if(k==="undo"&&past.length||k==="redo"&&next.length){ const [a,b]=k==="undo"?[past,next]:[next,past]; b.push(clone(S)); S=a.pop(); sel=null; armed=null; note=null; bad=null; render(); fire(); return; } if(k==="box"){ armed=armed==="box"?null:"box"; sel=null; note=null; render(); return; } if(k==="bin") edit(()=>{ S=full(opt.start); sel=null; armed=null; }); }
  $(".peb-tools").addEventListener("click",e=>{ const b=e.target.closest("[data-act]"); if(!b) return; closeRing(); if(b.dataset.act!=="save") act(b.dataset.act); });
  /* the list can open under a finger that is still on the board. Only a press that starts on the list counts */
  let held=false; document.addEventListener("pointerdown",e=>{ held=pill.contains(e.target); },true);
  pill.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b||!sel||e.detail&&!held) return; if(b.dataset.name) rename(one(),b.dataset.name); else if(/^hill/.test(b.dataset.act)){ const k=one(); edit(()=>{ hills(k); sel={ids:[k],pill:true}; }); } else edit(()=>{ remove(sel.ids); sel=null; }); });
  pill.addEventListener("keydown",e=>{ const L=[...pill.querySelectorAll("button")], i=L.indexOf(document.activeElement), d={ArrowDown:1,ArrowUp:-1}[e.key]; if(d){ e.preventDefault(); L[(i+d+L.length)%L.length].focus(); } else if(e.key==="Escape"){ sel=null; render(); svg.focus(); } });
  svg.addEventListener("keydown",e=>{ const z=(e.ctrlKey||e.metaKey)&&e.key.toLowerCase(); if(z==="z"||z==="y"){ e.preventDefault(); if(rubber) endRubber(null); else act(z==="y"||e.shiftKey?"redo":"undo"); return; } if(z==="a"){ e.preventDefault(); const ids=["main","cat"].filter(c=>S[c]&&!locked(c)).concat(S.L.map(l=>"L:"+l.t),S.A.map(a=>"A:"+a.t)); armed=null; sel=ids.length?{ids,pill:true}:null; render(); return; }
    if(e.key==="Escape"){ closeRing(); if(rubber){ endRubber(null); return; } armed=null; sel=null; render(); return; } if(e.key==="Enter"&&one()&&!(one() in LINES)){ e.preventDefault(); sel=Object.assign({},sel,{names:true}); render(); const f=pill.querySelector("[aria-checked=true],button"); if(f) f.focus(); return; } if(!sel) return; if(e.key==="Delete"||e.key==="Backspace"){ e.preventDefault(); edit(()=>{ remove(sel.ids); sel=null; }); return; }
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key], k=one(); if(!d) return; e.preventDefault(); if(!k){ edit(()=>moveSet(sel.ids,d[0]*10,d[1]*10)); return; }
    if(k in LINES){ if(locked(k)) return; if(d[0]){ sel.grip=clamp((sel.grip??1)+d[0],0,S[k].length-1); render(); return; } edit(()=>{ const i=Math.min(sel.grip??1,S[k].length-1), st=step()||G.max/50, v=clamp(S[k][i]-d[1]*st,0,G.max), was=S[k][i]; S[k][i]=round(v); const z=S.cat, j=z&&(i?z.length-1:0); if(k==="main"&&z&&isEnd(S[k],i)&&z[j]===was) z[j]=S[k][i]; }); return; }
    if(k[0]==="A"){ if(d[0]&&!e.shiftKey){ edit(()=>{ const a=arr(k); a.x=clamp(a.x+d[0]*.02,.02,.98); }); return; } if(d[0]){ sel.end=sel.end?0:1; render(); return; } edit(()=>{ const a=arr(k), i=sel.end||0, V=Object.entries(levels(S)).sort((x,y)=>x[1]-y[1]), v=endV(S,a.p[i]), o=endV(S,a.p[1-i]), L=(d[1]<0?V:V.reverse()).find(([,x])=>(d[1]<0?x>v+.01:x<v-.01)&&Math.abs(x-o)>.01); if(L) a.p[i]={l:L[0]}; }); return; }
    const l=lab(k), K=l.t in AXES?["y","x"]:SPOTS.filter(a=>spotOf(S,a)).sort((a,b)=>spotOf(S,a).f-spotOf(S,b).f).concat(opt.axes&&blank(l.t)?["y","x"]:[]); if(K.length) edit(()=>{ const i=K.indexOf(l.at), n=i<0?0:clamp(i+(d[0]||-d[1]),0,K.length-1); S.L=S.L.filter(x=>x!==l&&!(["x","y"].includes(K[n])&&x.at===K[n])); S.L.push({t:l.t,at:K[n]}); }); });
  svg.addEventListener("blur",()=>{ svg.style.outline=""; });
  saver();
  /* ---- save: a picture file, a copy to paste, or a drawing kept in this browser ---- */
  function saver(){ const btn=$('[data-act="save"]'), strip=$(".peb-saved"), key="pe-saved-drawings", say=(c,t)=>{ note={c,t}; render(); }; let pop=null;
    const readAll=()=>{ try{ return JSON.parse(localStorage.getItem(key))||[]; }catch(e){ return []; } }, write=L=>{ try{ localStorage.setItem(key,JSON.stringify(L)); return true; }catch(e){ return false; } }, pic=s=>figure(s.s,{scale:s.scale,w:620,h:413});
    const paint=()=>{ const L=opt.keep===false?[]:readAll(); strip.hidden=!L.length; strip.innerHTML=L.length?"<b>Saved drawings</b>"+L.map((s,i)=>`<span class="peb-sv"><button type="button" data-tok data-open="${i}" aria-label="Open saved drawing ${i+1}" title="Open this drawing">${pic(s).replace("<svg ",'<svg aria-hidden="true" ')}</button><button type="button" data-tok class="x" data-del="${i}" aria-label="Remove saved drawing ${i+1}" title="Remove">${icon("x")}</button></span>`).join(""):""; };
    const close=()=>{ if(pop){ pop.remove(); pop=null; btn.setAttribute("aria-expanded","false"); } }, told=()=>document.dispatchEvent(new CustomEvent("peb-saved"));
    btn.setAttribute("aria-haspopup","menu"); btn.addEventListener("click",()=>{ if(pop){ close(); return; } pop=document.createElement("div"); pop.className="peb-savepop"; pop.setAttribute("role","menu"); pop.innerHTML=[...(window.AS&&AS.Notebook&&AS.Notebook.keep?[["book","Add to my notebook"]]:[]),["file","Download picture"],["copy","Copy picture"],["keep","Keep for later"]].map(([k,t])=>`<button type="button" data-tok role="menuitem" data-k="${k}">${t}</button>`).join(""); btn.parentNode.appendChild(pop); btn.setAttribute("aria-expanded","true"); pop.addEventListener("click",e=>{ const b=e.target.closest("[data-k]"); if(b){ e.stopPropagation(); close(); go(b.dataset.k); } }); });
    document.addEventListener("pointerdown",e=>{ if(pop&&!pop.contains(e.target)&&!btn.contains(e.target)) close(); }); btn.parentNode.addEventListener("keydown",e=>{ if(e.key==="Escape"&&pop){ close(); btn.focus(); } });
    async function go(k){ const now=()=>figure(S,{scale:opt.scale,axes:opt.axes,w:720,h:480}); if(k==="book"){ if(!S.main&&!S.cat) return say("bad","Draw a curve first."); return AS.Notebook.keep("pe",S,{scale:opt.scale||null,axes:!!opt.axes,two:true})?say("good","Added to your notebook."):say("bad","This browser has no room left for new notes."); } if(k==="keep"){ const L=readAll(), s={s:clone(S),scale:opt.scale}; if(L.some(x=>same(x,s))) return say("good","This drawing is already saved."); if(L.length>=24) return say("bad","There is room for 24 saved drawings. Remove one first."); L.push(s); if(write(L)){ told(); say("good","Saved in this browser. Click a saved drawing to open it again."); } else say("bad","This browser is not keeping data. Download the picture instead."); return; }
      try{ if(k==="copy"){ await navigator.clipboard.write([new ClipboardItem({"image/png":picture(now())})]); return say("good","Copied. Paste the picture into a document or slide."); } const u=URL.createObjectURL(await picture(now())), a=document.createElement("a"); a.href=u; a.download="potential-energy-diagram.png"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); say("good","The picture is in your downloads."); }
      catch(e){ say("bad",k==="copy"?"This browser does not allow copying here. Download the picture instead.":"The picture could not be made. Try again."); } }
    /* a saved drawing opens on the numbers of the board that is showing. A curve that is given stays as it is */
    strip.addEventListener("click",e=>{ const d=e.target.closest("[data-del]"), b=e.target.closest("[data-open]"); if(d){ const L=readAll(); L.splice(+d.dataset.del,1); write(L); told(); } else if(b){ const s=readAll()[+b.dataset.open]; if(s) edit(()=>{ const n=full(s.s), k=G.max/maxOf({scale:s.scale}); ["main","cat"].forEach(c=>{ if(locked(c)) n[c]=S[c]&&S[c].slice(); else if(n[c]) n[c]=n[c].map(v=>round(v*k)); }); n.L.forEach(l=>{ if(l.v!=null) l.v*=k; }); n.L=n.L.filter(l=>opt.axes||!(l.t in AXES||l.at==="x"||l.at==="y")); n.A.forEach(a=>a.p.forEach(p=>{ if(p.v!=null) p.v*=k; })); S=flat(n); sel=null; armed=null; }); } });
    document.addEventListener("peb-saved",()=>{ if(strip.isConnected) paint(); }); paint(); }
  trayHTML(); new ResizeObserver(()=>{ if(!drag) render(); }).observe(svg); render();
  return {host,redraw:render,get:()=>clone(S),set(s,q){ if(q) opt=Object.assign({},q); closeRing(); rubber=null; if(drag) stop(); S=full(s||opt.start); past=[]; next=[]; sel=null; armed=null; note=null; bad=null; hov=null; trayHTML(); render(); },say(c,t,b){ note=c?{c,t}:null; bad=b&&b.length?b:null; sel=null; armed=null; render(); }}; };

/* ---------- a set of questions, plus a free board ---------- */
/* data-tok on the buttons: site.js leaves such buttons alone instead of marking the last one clicked as selected */
const form=f=>f.replace(/(\d*[+−])$/,m=>/[A-Za-z\])]/.test(f[f.length-m.length-1]||"")||m.length>1?`<sup>${m}</sup>`:m).replace(/([A-Za-z)\]])(\d+)/g,"$1<sub>$2</sub>");
const rich=s=>s.replace(/(\d) (?=kJ)/g,"$1\u00a0").replace(/\{([^}]+)\}/g,(_,f)=>`<span style="white-space:nowrap">${form(f)}</span>`);
const FREE0={scale:{max:400,major:50,minor:10}};
/* something is missing, but nothing is wrong yet */
const UNDONE=/^(?:Add |Name |Draw (?:a|the) curve first|One (?:arrow|label) has no name|Each step has its own activated complex)/;
AS.PE.quiz=function(host,Qs,o={}){ styles(); const seen={}, key=o.key||"pe-builder-v1"; let mem={}; try{ mem=JSON.parse(localStorage.getItem(key))||{}; }catch(e){} mem.d=mem.d||{}; mem.ok=mem.ok||{}; mem.t=mem.t||{}; const keep=()=>{ try{ localStorage.setItem(key,JSON.stringify(mem)); }catch(e){} };
  host.classList.add("peb"); host.innerHTML=`<nav class="peb-nav" aria-label="Questions">${Qs.map((q,i)=>`<button type="button" data-tok data-i="${i}" aria-label="Question ${i+1}">${i+1}</button>`).join("")}${o.free===false?"":`<button type="button" data-tok class="free" data-i="free" aria-label="Free draw">Free<span> draw</span></button>`}</nav><div class="peb-q"><p></p><button type="button" data-tok class="peb-check">Check</button></div><div class="peb-pad"></div><div class="peb-model" hidden></div>`;
  const $=q=>host.querySelector(q); let cur=mem.at??0; if(cur!=="free"&&!Qs[cur]||cur==="free"&&o.free===false) cur=0; const FREE=Object.assign({two:Qs.some(q=>q.two)},FREE0), Q=()=>cur==="free"?FREE:Qs[cur];
  const pad=AS.PE.pad($(".peb-pad"),Object.assign({},Q(),{state:mem.d[cur],onChange:s=>{ mem.d[cur]=s; if(mem.ok[cur]){ delete mem.ok[cur]; nav(); } keep(); }})); $(".peb-pad").classList.remove("peb");
  const nav=()=>host.querySelectorAll(".peb-nav button").forEach(b=>{ const i=b.dataset.i; b.setAttribute("aria-current",String(cur)===i); b.classList.toggle("done",!!mem.ok[i]); });
  function model(){ const m=$(".peb-model"), q=Q(); if(cur==="free"||(mem.t[cur]||0)<3){ m.hidden=true; return; } m.hidden=false; const w=Math.min(620,Math.max(300,host.clientWidth-36)); m.innerHTML=`<b>One correct drawing</b>${figure(build(q),{scale:q.scale,axes:q.axes,w,h:w<520?340:400,label:"A correct drawing"})}`; }
  function show(){ const q=Q(); $(".peb-q p").innerHTML=cur==="free"?"Draw any potential energy diagram.":rich(q.ask)+(q.src?`<small>${rich(q.src)}</small>`:""); nav(); model(); }
  const go=i=>{ cur=i; mem.at=i; keep(); pad.set(mem.d[i],Q()); show(); };
  $(".peb-nav").addEventListener("click",e=>{ const b=e.target.closest("[data-i]"); if(b) go(b.dataset.i==="free"?"free":+b.dataset.i); });
  $(".peb-check").addEventListener("click",()=>{ const S=pad.get(), q=Q(), r=cur==="free"?read(S,q):grade(q,S), miss=!r.ok&&UNDONE.test(r.msg); if(cur!=="free"){ if(r.ok) mem.ok[cur]=1; else { delete mem.ok[cur]; const w=JSON.stringify(S); if(!same(S,full(q.start))&&w!==seen[cur]&&!miss&&!(AS.FB&&AS.FB.tone("bad",r.msg)==="ask")) mem.t[cur]=(mem.t[cur]||0)+1; seen[cur]=w; } } keep(); pad.say(r.ok?"good":miss?"ask":"bad",`<span>${miss?"Not yet. "+r.msg:AS.FB?AS.FB.words(r.ok,r.msg):r.msg}</span>`,r.bad); nav(); model(); });
  show(); if(AS.NEXT) AS.NEXT(host); return {pad,go,grade:()=>cur==="free"?null:grade(Q(),pad.get())}; };
})();
