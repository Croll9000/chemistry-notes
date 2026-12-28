/* scale.js: AS.SCALE, one look for pH scales and number lines. It needs plot.js (the same words, numbers and colors).

   AS.SCALE.mount(element, options)   draws at the real width of the element, so words are 14 to 16 px on a phone too. Returns {set(changes)}
   AS.SCALE.svg(options, width)       the same picture as text
   AS.SCALE.color(pH)                 the color of a pH, the same on every page

   Options
     kind      "pH", "pOH", "both" (one scale with pH above it and pOH under it, and link: a pH that is marked on both) or "line" (a number line)
               "thermo" (thermometers side by side), "phase" (a thermometer beside solid, liquid and gas) or "qk" (Q and K in a valley). See their own lists below
     W         largest width in px (760)          aria   what the picture shows, in a sentence (needed)
     min, max, step, title                        the numbers of a number line. ticks:false = no numbers
     stops     [[value, 0 to 1], ...]             places on a number line that is not to scale
     marks     [{v, name, note, c, pick:()=>}]    things with a value. Their names find places above that cover nothing.
                                                  With dots on the line, a mark is a line and not a point
     pointers  [{v, name, c}]                     arrowheads that point at the scale
     dots      [{v, c, name}]                     points on the line. Dots with the same value stand on top of one another
     bands     [{a, b, name, c}]                  colored parts of a number line, with their names inside
     explore   true                               only dots on the scale, with a list under it. A tap on a dot or a name shows that one
                                                  (a long list of marks does this by itself when the names don't fit). sel = the one that shows first
     zones     true (pH: acidic, neutral, basic) or [{v, name, c}]    words above the scale, or under it when things are marked above
     conc      "H" or "OH"                        the concentration under every second number
     hops      {a, b, name, of}                   an arc for each step from a to b, with the name under each one. of = what is multiplied
     spans     [{a, b, name, c}]                  a bracket with a name, for a difference
     strips    [{name, lo, hi, a, b, mid}]        the colors of an indicator below, between and above lo and hi
     drag      {v, step, on:v=>, name, label:v=>} a handle that students move with a finger, a mouse or the arrow keys.
               Two of them in a list mark a range, and the range is shaded
     place     {max, step, on:values=>, c}        students tap the line to add dots (dots:[{v}]) and tap a dot to remove it */
/* AS.SCALE.mount(element, {kind:"thermo", ...})   temperatures on the thermometer of the asset library (it needs site.js)
     min, max, step, unit ("°C")      one scale at the left, with a line across all of the thermometers
     items     [{v, name, note, parts:["Na","Cl"]}]   one thermometer for each. parts = the particles from one formula unit, drawn in element colors ("" = a molecule)
     from      a value with a dashed line, such as the freezing point of water. Each thermometer gets an arrow from it, with ΔT
   {kind:"phase", ...}     min, max, step, mp, bp, v, name, drag:{step, on:v=>}   the phases beside one thermometer, to scale, with their particles
   {kind:"qk", ...}        Q, K, drag:{on:Q=>}, words:["reactants","products"]   the mixture is a ball in a valley, and K is the lowest point. The ball rolls toward K,
                           to the right when Q < K and to the left when Q > K, the same way as the reaction. set({Q}) moves it */
(function(){
"use strict";
const A=window.AS=window.AS||{}, U=A.PLOT._, {text,wide,tall,f1,clamp,num,range,C}=U;
const RAMP=["#d7191c","#e6332a","#f05a28","#f7941d","#fbb040","#f9d71c","#cfe23c","#4bb648","#1fa36f","#1b8c9e","#1c75bc","#2b4ea2","#4b3a96","#5e2a84","#6a1b76"];
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), mix=(a,b,t)=>"#"+hex(a).map((v,i)=>Math.round(v+(hex(b)[i]-v)*t).toString(16).padStart(2,"0")).join("");
const color=p=>{ p=clamp(p,0,14); const i=Math.min(13,Math.floor(p)); return mix(RAMP[i],RAMP[i+1],p-i); };
/* the scale itself is a little lighter than the dots on it, so the words and the dots stand out */
const BAR=RAMP.map(c=>mix(c,"#ffffff",.24));
const S=A.SCALE={color}; let uid=0;
const  EDGE=`stroke="${C.edge}" stroke-width="1.5"`, TH=26;
const pow=p=>p===0?"10<sup>0</sup>":`10<sup>−${p}</sup>`;

/* ---------- places for names above the scale: each has a line straight down, and no line may cross another name ----------
   Many orders are tried, and the one with the fewest rows wins */
const memo=new Map();
function settle(it,W,maxRows,gap=5){ const key=W+"|"+gap+"|"+maxRows+"|"+it.map(m=>f1(m.x)+","+f1(m.w)).join(";"); if(memo.has(key)) return memo.get(key);
  let best=null, seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647, n=it.length, asc=it.map((_,i)=>i).sort((a,b)=>it[a].x-it[b].x);
  for(let t=0;t<(n<3?5:n<8?160:900);t++){ const ord=t===0?asc:t===1||t===5||t===6?[...asc].reverse():asc.map(i=>[rnd(),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]), P=[]; let ok=true, cost=0;
    for(const i of ord){ const m=it[i]; let got=null; for(let r=0;r<maxRows&&!got;r++) for(const k of [[0,1,2,3,4],[3,1,0,2,4],[4,2,0,1,3],[1,3,0,2,4],[2,4,0,1,3],[3,4],[3]][t%7]){ const l=[m.x-m.w/2,m.x-10,m.x-m.w+10,m.x-2,m.x-m.w+2][k], a=clamp(l,2,W-m.w-2), b=a+m.w; if(m.x<a||m.x>b) continue;
          if(P.every(q=>q.r===r?(b+gap+4<q.a||a-gap-4>q.b):q.r>r?(q.x<a-gap||q.x>b+gap):(m.x<q.a-gap||m.x>q.b+gap))){ got={i,r,a,b,x:m.x}; cost+=k?1.5:0; break; } }
      if(!got){ ok=false; break; } P.push(got); }
    if(ok){ cost+=20*(1+Math.max(...P.map(q=>q.r)))+P.reduce((s,q)=>s+q.r,0)*.6; if(!best||cost<best.cost) best={cost,P}; } }
  if(memo.size>200) memo.clear(); memo.set(key,best&&best.P); return best&&best.P; }
/* names side by side: pushed apart until they don't touch */
const spread=(L,W)=>{ const q=[...L].sort((a,b)=>a.x-b.x); q.forEach(k=>k.c=clamp(k.x,k.w/2+2,W-k.w/2-2)); for(let n=0;n<60;n++){ let mv=0; for(let i=1;i<q.length;i++){ const g=(q[i].w+q[i-1].w)/2+10-(q[i].c-q[i-1].c); if(g>.2){ q[i-1].c-=g/2; q[i].c+=g/2; mv=1; } } q.forEach(k=>k.c=clamp(k.c,k.w/2+2,W-k.w/2-2)); if(!mv) break; } return L; };

/* ---------- thermometers ---------- */
const tube=q=>{ const it=A.LABEQ.thermometer({level:"read",compact:true,labelEvery:1e6,...q}); return {...it,g:it.g.replace(/<text[^>]*>[^<]*<\/text>/g,"")}; };
const down=(x,a,b,c)=>{ const d=b>a?1:-1; return `<path d="M${f1(x)} ${f1(a)}V${f1(b-d*8)}" stroke="${c}" stroke-width="2.5"/><path d="M${f1(x)} ${f1(b)}l-5.5 ${-9*d}h11z" fill="${c}"/>`; };
const frame=(o,W,H,s,live)=>`<svg viewBox="0 0 ${f1(W)} ${f1(H)}" width="${f1(W)}" height="${f1(H)}" style="display:block;max-width:100%;height:auto;margin:0 auto;background:#fff" role="${live?"group":"img"}" aria-label="${U.attr(o.aria||"Scale")}">${s}</svg>`;
const mn=v=>String(+(+v).toFixed(2)).replace(/^-/,"−"), deg=(v,u="°C")=>mn(v)+" "+u;
const EC={Na:"#82C5FF",Cl:"#FF8BBB",Ca:"#00647D",Mg:"#86D9EE",K:"#004D9A"};
function thermos(o,W){ const I=o.items, u=o.unit||"°C", st=o.step||1, h=o.h||300, axis=Math.max(...range(o.min,o.max,st).map(v=>wide("num",num(v,st))))+14, cw=(W-axis-4)/I.length, T=I.map(q=>tube({min:o.min,max:o.max,major:st,minor:o.minor||st,mid:st,value:q.v,h})), y0=2, Y=T[0].yAt, s=[], top=[], tight=cw<120;
  range(o.min,o.max,st).forEach(v=>{ s.push(`<path d="M${f1(axis-6)} ${f1(y0+Y(v))}H${f1(W-2)}" stroke="${C.grid}" stroke-width="1.25"/>`); top.push(text("num",axis-10,y0+Y(v),num(v,st),{a:"end",c:C.gray})); });
  if(o.from!=null) s.push(`<path d="M${f1(axis-6)} ${f1(y0+Y(o.from))}H${f1(W-2)}" stroke="${C.edge}" stroke-width="1.75" stroke-dasharray="6 4"/>`);
  I.forEach((q,i)=>{ const x=axis+cw*i, cx=x+(tight?17:cw*.27), ly=y0+Y(q.v), moved=o.from!=null&&Math.abs(q.v-o.from)>1e-9; s.push(`<g transform="translate(${f1(cx-T[i].col)} ${y0})">${T[i].g}</g>`);
    const tx=cx+(tight?11:17), val=deg(q.v,u), lab=`<i>ΔT</i> = ${deg(Math.abs(q.v-o.from),u)}`, put=(y,k,t,c)=>top.push(`<rect x="${f1(tx-1)}" y="${f1(y-10)}" width="${f1(wide(k,t)+4)}" height="20" fill="#fff"/>`+text(k,tx+1,y,t,{a:"start",c}));
    if(moved){ s.push(down(tx+7,y0+Y(o.from),ly,"#005EA3")); const room=Math.abs(ly-y0-Y(o.from)); if(!tight) top.push(`<rect x="${f1(tx+17)}" y="${f1((ly+y0+Y(o.from))/2-10)}" width="${f1(wide("name",lab)+4)}" height="20" fill="#fff"/>`+text("name",tx+19,(ly+y0+Y(o.from))/2,lab,{a:"start",c:"#005EA3"})); put(ly+13,"name",tight?mn(q.v)+"°":val); } else put(ly-13,"name",tight?mn(q.v)+"°":val);
    const mx=tight?x+cw/2:cx+34, ny=y0+h+14, nm=U.fold("name",q.name,cw-4); top.push(text("name",mx,ny+tall("name",nm)/2-9,nm)); let yy=ny+tall("name",nm)-2; if(q.parts){ const r=8, n=q.parts.length, g=20; q.parts.forEach((e,j)=>{ const px=mx+(j-(n-1)/2)*g; s.push(`<circle cx="${f1(px)}" cy="${f1(yy+8)}" r="${r}" fill="${EC[e]||"#fff"}" ${EDGE}/>`); }); yy+=24; } if(q.note) top.push(text("note",mx,yy+6,q.note)); });
  const lines=Math.max(...I.map(q=>tall("name",U.fold("name",q.name,cw-4)))); if(tight) top.push(text("note",W/2,y0+h+14+lines+(I.some(q=>q.parts)?24:0)+(I.some(q=>q.note)?22:8),`Temperatures are in ${u}`)); return {html:frame(o,W,y0+h+14+lines+(I.some(q=>q.parts)?24:0)+(I.some(q=>q.note)?16:4)+(tight?20:0),s.join("")+top.join("")),W,H:0,lo:o.min,hi:o.max}; }

const PHASES=[["solid","#cdeeda"],["liquid","#cfe3f7"],["gas","#fbd3d3"]];
function phase(o,W){ const st=o.step||20, h=o.h||340, T=tube({min:o.min,max:o.max,major:st,minor:st/2,mid:st,value:o.v,h}), y0=2, Y=v=>y0+T.yAt(v), at=o.v<o.mp?0:o.v<o.bp?1:2, s=[], top=[], small=W<480, bw=Math.min(small?150:230,W-190), tot=small?W:Math.min(W,560), x0=(W-tot)/2, axis=x0+wide("num",num(o.min,1))+12, cx=axis+24, bx=cx+(small?44:58), wB=Math.min(small?W-bx-4:300,W-bx-4), Z=[[o.min,o.mp],[o.mp,o.bp],[o.bp,o.max]];
  range(Math.ceil(o.min/st)*st,o.max,st).forEach(v=>top.push(text("num",axis-4,Y(v),num(v,st),{a:"end",c:C.gray})));
  Z.forEach(([a,b],i)=>{ const ya=Y(b), yb=Y(a), on=i===at, H=yb-ya; s.push(`<rect x="${f1(bx)}" y="${f1(ya)}" width="${f1(wB)}" height="${f1(H)}" fill="${on?PHASES[i][1]:"#fff"}" ${EDGE}/>`); if(H<34) return; const px=bx+wB-(small?66:96), pw=small?56:80, ph=Math.min(H-12,small?46:58), py=(ya+yb)/2-ph/2; top.push(text("name",bx+14,(ya+yb)/2,PHASES[i][0],{a:"start",c:on?C.ink:C.gray}));
    const r=small?4.2:5.5, P=[]; if(i===0) for(let k=0;k<4;k++) for(let j=0;j<2+(ph>40?1:0);j++) P.push([px+pw/2+(k-1.5)*r*2.15,py+ph-r-1-j*r*2.1]); if(i===1) [[-3,0],[-1.8,.35],[-.7,0],[.5,.2],[1.7,0],[2.9,.3],[-2.3,1.1],[-.1,1.1],[1.1,1.15],[2.3,1.2]].forEach(([a,b])=>P.push([px+pw/2+a*r*1.95,py+ph-r-1-b*r*1.8])); if(i===2) [[.12,.2],[.55,.05],[.9,.4],[.35,.62],[.72,.85],[.06,.9]].forEach(([a,b])=>P.push([px+a*pw,py+r+b*(ph-2*r)])); s.push(`<g opacity="${on?1:.35}">${P.map(([a,b])=>`<circle cx="${f1(a)}" cy="${f1(b)}" r="${r}" fill="#2E75D6" stroke="${C.edge}" stroke-width="1.5"/>`).join("")}</g>`); });
  [["melting point",o.mp],["boiling point",o.bp]].forEach(([n,v])=>{ const t=`${n}: ${deg(v)}`, tw=wide("name",t); s.push(`<path d="M${f1(cx-11)} ${f1(Y(v))}H${f1(bx+wB)}" stroke="${C.edge}" stroke-width="1.75" stroke-dasharray="6 4"/>`); const lx=bx+8; top.push(`<rect x="${f1(lx-4)}" y="${f1(Y(v)-11)}" width="${f1(tw+8)}" height="22" rx="6" fill="#fff" ${EDGE}/>`+text("name",lx,Y(v),t,{a:"start"})); });
  s.push(`<g transform="translate(${f1(cx-T.col)} ${y0})">${T.g}</g>`); const ly=Y(o.v), hk=o.drag?`<g data-drag="0" role="slider" tabindex="0" aria-label="Temperature" aria-valuemin="${o.min}" aria-valuemax="${o.max}" aria-valuenow="${o.v}" aria-valuetext="${deg(o.v)}, ${PHASES[at][0]}" style="cursor:grab"><circle cx="${f1(cx)}" cy="${f1(ly)}" r="22" fill="transparent"/><circle class="sc-k" cx="${f1(cx)}" cy="${f1(ly)}" r="10" fill="#fff" stroke="${C.edge}" stroke-width="1.5"/><circle cx="${f1(cx)}" cy="${f1(ly)}" r="4" fill="#e03131"/></g>`:"";
  const cap=`${o.name?o.name+" at ":""}${deg(o.v)}: ${PHASES[at][0]}`; top.push(text("name",x0+tot/2,y0+h+16,cap)); const cat=o.drag?`<rect data-line="1" x="${f1(cx-20)}" y="${f1(Y(o.max)-8)}" width="40" height="${f1(Y(o.min)-Y(o.max)+16)}" fill="transparent" style="cursor:pointer"/>`:"";
  return {html:frame(o,W,y0+h+30,s.join("")+top.join("")+cat+hk,o.drag),W,lo:o.min,hi:o.max,pick:(x,y)=>o.max-(y-Y(o.max))/(Y(o.min)-Y(o.max))*(o.max-o.min)}; }

/* ---------- Q and K: a ball in a valley ---------- */
const DEC=2.2;
function valley(o,W){ const w=Math.min(W,620), x0=(W-w)/2, mid=W/2, half=w/2-26, hv=small=>small?104:120, small=W<480, H=hv(small), y0=64, X=q=>mid+clamp(Math.log10(q/o.K)/DEC,-1,1)*half, F=x=>{ const u=(x-mid)/half; return y0+H*(1-Math.pow(Math.abs(u),1.7)); }, s=[], top=[], qx=X(o.Q), near=Math.abs(Math.log10(o.Q/o.K))<.012, d=near?0:o.Q<o.K?1:-1, R=15, words=o.words||["reactants","products"];
  const pts=[]; for(let i=0;i<=80;i++){ const x=mid-half-16+(2*half+32)*i/80; pts.push([x,F(clamp(x,mid-half-16,mid+half+16))]); } const line=pts.map(([a,b],i)=>`${i?"L":"M"}${f1(a)} ${f1(b)}`).join(""), yb=y0+H+34, cut=pts.filter(p=>p[0]<=mid), cutR=pts.filter(p=>p[0]>=mid), area=(L,c)=>`<path d="M${f1(L[0][0])} ${f1(yb)}${L.map(p=>`L${f1(p[0])} ${f1(p[1])}`).join("")}L${f1(L[L.length-1][0])} ${f1(yb)}Z" fill="${c}"/>`;
  s.push(area(cut,"#cfe3f7"),area(cutR,"#fbd3d3"),`<path d="${line}" fill="none" stroke="${C.edge}" stroke-width="2.5" stroke-linejoin="round"/>`);
  /* the ball rests on the slope */
  const e=1, sl=(F(qx+e)-F(qx-e))/(2*e), nl=Math.hypot(1,sl), bx=qx+sl/nl*R, by=F(qx)-R/nl-1.2;
  /* the way it rolls: an arrow along the slope, down to K */
  if(d){ const a=qx+d*(R+10), b=mid-d*8; if((b-a)*d>26){ const L=[]; for(let i=0;i<=20;i++){ const x=a+(b-a)*i/20; L.push([x,F(x)-13]); } const z=L[20], p=L[18], an=Math.atan2(z[1]-p[1],z[0]-p[0])*180/Math.PI; s.push(`<path d="${L.slice(0,20).map((q,i)=>`${i?"L":"M"}${f1(q[0])} ${f1(q[1])}`).join("")}" fill="none" stroke="#E07B00" stroke-width="4" stroke-linecap="round"/><path d="M0 0l-13 -7.5v15z" transform="translate(${f1(z[0])} ${f1(z[1])}) rotate(${f1(an)})" fill="#E07B00"/>`); } }
  const kt=`<i>K</i> = ${o.kt||U.sci&&(o.K<.001||o.K>=1e5)&&U.sci(o.K)||num(o.K,Math.pow(10,Math.floor(Math.log10(o.K))-1))}`, qt=`<i>Q</i> = ${o.qt||num(+o.Q.toPrecision(2),Math.pow(10,Math.floor(Math.log10(o.Q))-1))}`;
  s.push(`<path d="M${f1(mid)} ${f1(y0+H+2)}v9" stroke="${C.edge}" stroke-width="2.5"/>`); top.push(text("name",mid,y0+H+22,kt));
  const qw=wide("name",qt), lx=clamp(bx,x0+qw/2+4,x0+w-qw/2-4); top.push(text("name",lx,by-R-12,qt)); const ball=`<circle class="sc-k" cx="${f1(bx)}" cy="${f1(by)}" r="${R}" fill="${o.ball||"#7030A0"}" ${EDGE}/><text x="${f1(bx)}" y="${f1(by+5.5)}" text-anchor="middle" font-family="LippOps,Cambria,serif" font-style="italic" font-weight="700" font-size="17" fill="#fff" pointer-events="none">Q</text>`;
  /* too many of one kind */
  const n=y0+H+12; if(!small||true){ top.push(text("name",x0+14,n+4,`too many ${small?"\n":""}${words[0]}`,{a:"start"}),text("name",x0+w-14,n+4,`too many ${small?"\n":""}${words[1]}`,{a:"end"})); }
  const say=d>0?`<i>Q</i> < <i>K</i>: shifts right, toward ${words[1]}`.replace(" < "," &lt; "):d<0?`<i>Q</i> &gt; <i>K</i>: shifts left, toward ${words[0]}`:`<i>Q</i> = <i>K</i>: equilibrium`; const sy=yb+20; top.push(text("name",W/2,sy,say)); const sw=wide("name",say), ax=d>0?W/2+sw/2+12:W/2-sw/2-12; if(d&&sw+90<W) s.push(`<path d="M${f1(ax)} ${f1(sy)}h${d*20}" stroke="#E07B00" stroke-width="4"/><path d="M${f1(ax+d*31)} ${f1(sy)}l${-d*13} -7.5v15z" fill="#E07B00"/>`);
  const hk=o.drag?`<g data-drag="0" role="slider" tabindex="0" aria-label="Q" aria-valuemin="0" aria-valuemax="1000000" aria-valuenow="${+o.Q.toPrecision(2)}" style="cursor:grab"><circle cx="${f1(bx)}" cy="${f1(by)}" r="24" fill="transparent"/>${ball}</g>`:ball, cat=o.drag?`<rect data-line="1" x="${f1(x0)}" y="${f1(y0-20)}" width="${f1(w)}" height="${f1(H+30)}" fill="transparent" style="cursor:pointer"/>`:"";
  return {html:frame(o,W,sy+16,s.join("")+top.join("")+cat+hk,o.drag),W,lo:-DEC,hi:DEC,pick:x=>(x-mid)/half*DEC}; }

function draw(o,W){ if(o.kind==="thermo") return thermos(o,W); if(o.kind==="phase") return phase(o,W); if(o.kind==="qk") return valley(o,W); const kind=o.kind||"line", ph=kind!=="line", lo=ph?0:o.stops?o.stops[0][0]:o.min, hi=ph?14:o.stops?o.stops[o.stops.length-1][0]:o.max, st=ph?1:o.step||1, id="sc"+(++uid), s=[], top=[], defs=[];
  const drags=o.drag?[].concat(o.drag):[], live=drags.length||o.place||o.explore||(o.marks||[]).some(m=>m.pick), strips=o.strips||[], side=strips.length&&W>=560, both=kind==="both";
  const L=side?Math.max(...strips.map(k=>wide("name",k.name)))+16:both?wide("name","pOH")+20:18, x0=Math.max(L,ph?(o.conc?20:16):Math.max(18,wide("num",num(lo,st))/2+4)), x1=W-Math.max(16,ph?(o.conc?23:16):wide("num",num(hi,st))/2+4), w=x1-x0;
  const F=o.stops?v=>{ const p=o.stops; let i=0; while(i<p.length-2&&v>p[i+1][0]) i++; return clamp(p[i][1]+(v-p[i][0])/(p[i+1][0]-p[i][0])*(p[i+1][1]-p[i][1]),0,1); }:v=>(v-lo)/(hi-lo), X=v=>x0+F(v)*w;
  const iX=o.stops?null:px=>lo+(px-x0)/w*(hi-lo), solid=ph||(o.bands||[]).length, fill=v=>kind==="pOH"?color(14-v):color(v);
  let y=2, list=null;
  const Z=o.zones===true?["acidic","neutral","basic"].map((n,i)=>({v:[2.5,7,11.5][i],name:(kind==="pOH"?["← basic","neutral","acidic →"]:["← acidic","neutral","basic →"])[i]})):o.zones||[], zoneH=Math.max(0,...Z.map(k=>tall("name",k.name)))+6;
  const zones=()=>{ spread(Z.map(k=>({name:k.name,col:k.c||C.ink,x:X(k.v),w:wide("name",k.name)})),W).forEach(k=>top.push(text("name",k.c,y+zoneH/2,k.name,{c:k.col}))); y+=zoneH; }, above=ph&&Z.length&&!(o.marks||[]).length&&!(o.pointers||[]).length&&!drags.length&&!both; if(above) zones();

  /* names above */
  const M=(o.marks||[]).map(m=>({...m,x:X(m.v),h:m.note?37:20,w:Math.max(wide("name",m.name),m.note?wide("note",m.note):0)})), ptr=[...(o.pointers||[]),...drags.filter(d=>d.label).map(d=>({v:d.v,name:d.label(d.v),c:C.act,knob:1}))];
  const rh=M.some(m=>m.note)?42:23, settled=!M.length?[]:o.explore?null:settle(M,W,o.rows||(ph?3:8)), P=settled||null, said=(m,b)=>m.note?b+m.note:ph?b+num(m.v,.1):"", levels=(()=>{ const q=[]; return (o.dots||[]).map(d=>{ const x=X(d.v); let n=0; while(q.some(t=>t.n===n&&Math.abs(t.x-x)<15)) n++; q.push({x,n}); return n; }); })(), lift=ph||solid?0:o.place?15*o.place.max:o.dots?12+15*Math.max(0,...levels):0, sel=P?-1:o.sel!=null?o.sel:Math.max(0,M.reduce((b,m,i)=>Math.abs(m.x-(x0+x1)/2)<Math.abs(M[b].x-(x0+x1)/2)?i:b,0)); if(!P) ptr.push({v:M[sel].v,name:M[sel].name+said(M[sel],": "),w0:wide("name",M[sel].name+said(M[sel],": "))}); const ptH=(ptr.length?34:0)+lift; let yT;
  if(P){ const rows=P.length?1+Math.max(...P.map(q=>q.r)):0; yT=y+rows*rh+(rows?12:0)+ptH; P.forEach(q=>{ const m=M[q.i], cy=yT-ptH-12-(q.r+.5)*rh, c=C.ink; s.push(`<path d="M${f1(q.x)} ${f1(cy+(m.note||rh<30?rh/2-1:5))}V${f1(yT)}" stroke="${C.soft}" stroke-width="1.5"/>`);
      const tx=(q.a+q.b)/2, body=text("name",tx,m.note||rh>30?cy-8:cy,m.name,{c})+(m.note?text("note",tx,cy+10,m.note):""); top.push(m.pick?`<g data-mark="${q.i}" role="button" tabindex="0" aria-label="${U.attr(m.name)}" style="cursor:pointer"><rect class="sc-fo" x="${f1(q.a-4)}" y="${f1(cy-rh/2)}" width="${f1(m.w+8)}" height="${f1(rh-1)}" rx="5" fill="transparent"/>${body}</g>`:body); }); }
  /* too many names for this width: dots on the scale, one name above it, and a list below it */
  else { list=[...M.keys()].sort((a,b)=>M[a].x-M[b].x); yT=y+ptH; }
  if(ptr.length){ const q=spread(ptr.map(p=>({...p,x:X(p.v),w:p.w0||wide("name",p.name)})),W); q.forEach(p=>{ const py=yT-3-(p.knob?0:0); top.push(`<rect x="${f1(p.c-p.w/2-4)}" y="${f1(yT-34)}" width="${f1(p.w+8)}" height="20" rx="5" fill="#fff"/>`+text("name",p.c,yT-24,p.name,{c:p.c0||C.ink})+(p.knob?"":`<path d="M${f1(p.x)} ${f1(py)}l-7 -10h14z" fill="${((o.pointers||[]).find(z=>z.name===p.name&&z.v===p.v)||{}).c||C.ink}" stroke="${C.edge}" stroke-width="1" stroke-linejoin="round"/>`)); }); }

  /* the scale itself */
  const grad=(gid,rev)=>defs.push(`<linearGradient id="${gid}">${RAMP.map((_,i)=>`<stop offset="${f1(i/14*100)}%" stop-color="${BAR[rev?14-i:i]}"/>`).join("")}</linearGradient>`), numbers=(yy,f)=>{ const all=ph?range(0,14,1):o.stops?[]:range(lo,hi,st), mw=Math.max(0,...all.map(v=>wide("num",num(f(v),st)))); let e=1; while(all.length>1&&w/(all.length-1)*e<mw+(ph?3:9)) e++; const z=Math.max(0,all.findIndex(v=>Math.abs(v)<1e-9)); all.forEach((v,i)=>{ const on=(((i-z)%e)+e)%e===0; if(!ph) s.push(`<path d="M${f1(X(v))} ${f1(yy)}v${on?7:5}" ${EDGE}/>`); if(on) top.push(text("num",X(v),yy+(ph?12:17),num(f(v),st),{c:C.gray})); }); };
  const track=yy=>`<rect x="${f1(x0)}" y="${f1(yy)}" width="${f1(w)}" height="${TH}" rx="5"`; y=yT;
  if(both){ const g=o.link, x=g!=null&&X(g), pw=clamp(w/14*2-wide("num","14")-3,21,30); y+=24; yT=y; grad(id,false); s.push(track(y)+` fill="url(#${id})" ${EDGE}/>`); if(g!=null) s.push(`<path d="M${f1(x)} ${f1(y-1)}v${TH+2}" stroke="${C.edge}" stroke-width="2.5"/>`,...[y-13,y+TH+12].map(q=>`<rect x="${f1(x-pw/2)}" y="${f1(q-11)}" width="${f1(pw)}" height="21" rx="10.5" fill="#fff" stroke="${C.edge}" stroke-width="1.5"/>`)); numbers(y-25,v=>v); numbers(y+TH,v=>14-v); top.push(text("name",x0-16,y-13,"pH",{a:"end"}),text("name",x0-16,y+TH+12,"pOH",{a:"end"})); y+=TH+28; }
  else if(ph){ grad(id,kind==="pOH"); s.push(track(y)+` fill="url(#${id})" ${EDGE}/>`); numbers(y+TH,v=>v); y+=TH+24; }
  else if(solid){ o.bands.forEach((b,i)=>{ const a=X(b.a), c=X(b.b); s.push(`<rect x="${f1(a)}" y="${f1(y)}" width="${f1(c-a)}" height="${TH}" fill="${b.c}"/>`); if(i) s.push(`<path d="M${f1(a)} ${f1(y)}v${TH}" ${EDGE}/>`); if(b.name&&wide("name",b.name)<c-a-6) top.push(text("name",(a+c)/2,y+TH/2,b.name,{c:b.tc||"#fff"})); }); s.push(track(y).replace('rx="5"','rx="1"')+` fill="none" ${EDGE}/>`); if(o.ticks!==false&&!o.stops){ numbers(y+TH,v=>v); y+=28; } y+=TH; }
  else { s.push(`<path d="M${f1(x0)} ${f1(y)}H${f1(x1)}" stroke="${C.axis}" stroke-width="1.75"/>`); if(o.ticks!==false){ numbers(y-4,v=>v); y+=24; } else y+=8; }
  M.forEach(m=>{ const c=m.c||(ph?fill(m.v):C.line[0]); s.push(o.dots?`<path d="M${f1(m.x)} ${f1(yT-lift-10)}V${f1(yT+4)}" stroke="${c}" stroke-width="3"/>`:`<circle cx="${f1(m.x)}" cy="${f1(yT)}" r="${list?(m===M[sel]?7:4.5):solid?5:6}" fill="${c}" ${EDGE}/>`); });
  if(o.dots){ o.dots.forEach((d,i)=>{ const x=X(d.v), cy=solid?yT+TH/2:yT-levels[i]*15; top.push(`<circle data-dot="${i}" cx="${f1(x)}" cy="${f1(cy)}" r="7" fill="${d.c||C.line[0]}" ${EDGE}${o.place?` style="cursor:pointer" role="button" tabindex="0" aria-label="${num(d.v,(o.place.step||1))}. Remove"`:""}/>`); }); }
  /* handles */
  if(drags.length===2){ const a=X(Math.min(drags[0].v,drags[1].v)), b=X(Math.max(drags[0].v,drags[1].v)); [[x0,a],[b,x1]].forEach(([p,q])=>{ if(q-p>1) s.push(`<rect x="${f1(p+.75)}" y="${f1(yT+.75)}" width="${f1(q-p-1.5)}" height="${TH-1.5}" fill="#fff" opacity=".78"/>`); }); s.push(track(yT)+` fill="none" ${EDGE}/>`); }
  drags.forEach((d,i)=>{ const x=X(d.v), cy=solid?yT+TH/2:yT; top.push(`<g data-drag="${i}" role="slider" tabindex="0" aria-label="${U.attr(d.name||(ph?kind:"value"))}" aria-valuemin="${lo}" aria-valuemax="${hi}" aria-valuenow="${d.v}" style="cursor:grab"><circle cx="${f1(x)}" cy="${f1(cy)}" r="22" fill="transparent"/><circle class="sc-k" cx="${f1(x)}" cy="${f1(cy)}" r="11" fill="#fff" stroke="${C.edge}" stroke-width="1.5"/><circle cx="${f1(x)}" cy="${f1(cy)}" r="4" fill="${ph?fill(d.v):C.act}"/></g>`); });

  if(both&&o.link!=null){ const x=X(o.link), n=v=>+v.toFixed(1), q=`pH ${n(o.link)} + pOH ${n(14-o.link)} = 14`, tw=wide("name",q); top.push(text("name",clamp(x,tw/2+2,W-tw/2-2),y+8,q)); y+=26; }
  if(o.title){ const t=U.fold("axis",o.title,W-8); top.push(text("axis",x0+w/2,y+tall("axis",t)/2,t)); y+=tall("axis",t)+6; }
  if(o.conc){ const f=v=>o.conc==="OH"?(kind==="pOH"?v:14-v):(kind==="pOH"?14-v:v), all=range(0,14,1), mw=wide("num","10<sup>−14</sup>"), e=w/7>=mw+7?2:4; all.forEach(v=>{ if(v%e===(e===2?0:1)) top.push(text("num",X(v),y+11,pow(f(v)))); }); y+=22; }
  if(o.hops){ const a=Math.min(o.hops.a,o.hops.b), b=Math.max(o.hops.a,o.hops.b), back=o.hops.b<o.hops.a, nm=o.hops.name||"", each=w/(hi-lo)*st, fit=wide("num",nm)<each-2; y+=2; range(a,b-st,st).forEach(v=>{ const p=X(v)+3, q=X(v+st)-3, z=back?p:q, d=back?1:-1; s.push(`<path d="M${f1(p)} ${f1(y)}Q${f1((p+q)/2)} ${f1(y+17)} ${f1(q)} ${f1(y)}" fill="none" stroke="${C.edge}" stroke-width="1.75"/><path d="M${f1(z)} ${f1(y-1)}${each<26?`l${f1(d*.7)} 5l${f1(d*3.8)} -3.2z`:`l${f1(d*1)} 8l${f1(d*6)} -5z`}" fill="${C.edge}"/>`); if(nm&&fit) top.push(text("num",(p+q)/2,y+20,nm,{c:C.ink})); }); if(nm&&fit&&o.hops.of){ const tw=wide("num",o.hops.of), l=X(a)-8-tw>2; top.push(text("num",l?X(a)-8:X(b)+8,y+20,o.hops.of,{a:l?"end":"start",c:C.ink})); } if(nm&&!fit){ const t=`${o.hops.of?o.hops.of+" ":""}${nm} for each ${ph?(kind==="pOH"?"pOH":"pH")+" unit":"step"}`, tw=wide("num",t); top.push(text("num",clamp((X(a)+X(b))/2,tw/2+2,W-tw/2-2),y+22,t,{c:C.ink})); } y+=nm?32:16; }
  if(o.conc){ top.push(text("note",x0+w/2,y+11,`[${o.conc==="OH"?"OH<sup>−</sup>":"H<sup>+</sup>"}] (mol/L)`)); y+=24; }
  if(Z.length&&!above) zones();
  (o.spans||[]).forEach(k=>{ const a=X(Math.min(k.a,k.b)), b=X(Math.max(k.a,k.b)), c=k.c||C.ink, tw=wide("name",k.name); s.push(`<path d="M${f1(a)} ${f1(y+3)}v9H${f1(b)}v-9" fill="none" stroke="${c}" stroke-width="2"/>`); top.push(text("name",clamp((a+b)/2,tw/2+2,W-tw/2-2),y+24,k.name,{c})); y+=36; });
  if(strips.length){ y+=4; strips.forEach((k,i)=>{ if(!side){ top.push(text("name",x0,y+9,k.name,{a:"start"})); y+=21; } const g=id+"s"+i, pc=v=>f1(X(v)-x0)/w*100; defs.push(`<linearGradient id="${g}"><stop offset="${f1(pc(k.lo))}%" stop-color="${k.a}"/>${k.mid?`<stop offset="${f1(pc((k.lo+k.hi)/2))}%" stop-color="${k.mid}"/>`:""}<stop offset="${f1(pc(k.hi))}%" stop-color="${k.b}"/></linearGradient>`); s.push(`<rect x="${f1(x0)}" y="${f1(y)}" width="${f1(w)}" height="20" rx="4" fill="url(#${g})" ${EDGE}/>`); if(side) top.push(text("name",x0-10,y+10,k.name,{a:"end"})); y+=side?30:28; }); }
  if(o.stops){ top.push(text("note",x0+w/2,y+12,"not to scale")); y+=24; }
  const H=y+4, cat=list&&!o.stops?`<rect data-line="1" data-near="1" x="${f1(x0-6)}" y="${f1(yT-8)}" width="${f1(w+12)}" height="${f1((solid?TH:0)+22)}" fill="transparent" style="cursor:pointer"/>`:o.place?`<rect data-line="1" x="0" y="${f1(yT-46)}" width="${f1(W)}" height="${f1(78)}" fill="transparent" style="cursor:crosshair"/>`:drags.length?`<rect data-line="1" x="${f1(x0-10)}" y="${f1(yT-4)}" width="${f1(w+20)}" height="${f1((solid?TH:0)+30)}" fill="transparent" style="cursor:pointer"/>`:"";
  const svg=`<svg viewBox="0 0 ${f1(W)} ${f1(H)}" width="${f1(W)}" height="${f1(H)}" style="display:block;max-width:100%;height:auto;margin:0 auto;background:#fff" role="${live?"group":"img"}" aria-label="${U.attr(o.aria||"Scale")}">${defs.length?`<defs>${defs.join("")}</defs>`:""}${s.join("")}${cat}${top.join("")}</svg>`;
  return {html:svg+(list?`<ul class="sc-list">${list.map(i=>`<li data-mark="${i}" role="button" tabindex="0" aria-pressed="${i===sel}"><i style="background:${ph?fill(M[i].v):M[i].c||C.line[0]}"></i>${M[i].name}<span>${said(M[i],"")}</span></li>`).join("")}</ul>`:""),W,H,iX,lo,hi,X}; }
S.svg=(o,W)=>draw(o,W||o.W||760).html;

/* ---------- on a page ---------- */
const CSS=`.sc-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:2px 10px;max-width:720px;margin:10px auto 0;padding:0;list-style:none;font:400 15px/1.3 Inter,Arial,sans-serif;color:#1b2328}.sc-list li{display:flex;align-items:center;gap:8px;min-height:34px;margin:0;padding:3px 8px;border-radius:7px}.sc-list i{flex:none;width:12px;height:12px;border-radius:50%;border:1.5px solid #1b2328}.sc-list span{margin-left:auto;color:#5f6b72;font-variant-numeric:tabular-nums}.sc-list li:hover{background:#e7f6f9}.sc-list li[aria-pressed=true]{background:#e7f6f9;font-weight:600}.sc-list [data-mark]{cursor:pointer}[data-scale] text{pointer-events:none}[data-scale] [data-mark] text{pointer-events:auto}[data-scale] [data-drag]:focus,[data-scale] [data-dot]:focus,[data-scale] [data-mark]:focus{outline:none}[data-scale] [data-drag]:focus-visible .sc-k{stroke:#0e5f72;stroke-width:4.5}[data-scale] [data-dot]:focus-visible{stroke:#0e5f72;stroke-width:4}[data-scale] [data-mark]:focus-visible .sc-fo,[data-scale] [data-mark]:hover .sc-fo{fill:#e7f6f9}[data-scale] li:focus-visible{outline:2px solid #0e5f72}`;
const seen=new Map(), RO=window.ResizeObserver?new ResizeObserver(es=>es.forEach(e=>{ const m=seen.get(e.target); if(m&&Math.abs(e.contentRect.width-m.w)>1) m.paint(); })):null;
S.mount=(el,opt)=>{ const old=seen.get(el); if(old) return old.api.set(opt,true); if(!document.getElementById("sc-css")){ const t=document.createElement("style"); t.id="sc-css"; t.textContent=CSS; document.head.append(t); }
  let o={...opt}, G=null, held=null, q=0; const m={w:0,paint};
  const kept=["drag","dot","mark"];
  function paint(){ m.w=el.clientWidth; const W=Math.min(o.W||760,m.w||760); if(W<140) return; const a=el.contains(document.activeElement)?document.activeElement.dataset:null, k=a&&kept.find(n=>a[n]!=null), id=k&&a[k]; G=draw(o,W); el.innerHTML=G.html; if(k){ const n=el.querySelector(`[data-${k}="${id}"]`); if(n) n.focus({preventScroll:true}); } }
  const api={ get o(){ return o; }, set(ch,all){ o=all?{...ch}:{...o,...ch}; if(held!=null){ if(!q) q=requestAnimationFrame(()=>{ q=0; paint(); }); } else paint(); return api; } }; m.api=api;
  /* the thermometer and the valley have one handle, and its value is v or Q */
  const one=()=>o.kind==="phase"||o.kind==="qk", D=()=>one()?(o.drag?[{v:o.kind==="qk"?Math.log10(o.Q/o.K):o.v,step:o.kind==="qk"?.05:o.drag.step||1}]:[]):[].concat(o.drag||[]), snap=(v,st)=>+(Math.round(clamp(v,G.lo,G.hi)/st)*st).toPrecision(10);
  const move=(i,v)=>{ const L=D(), d=L[i], n0=snap(v,d.step||1), n=L.length===2?(i?Math.max(n0,L[0].v):Math.min(n0,L[1].v)):n0; if(n===d.v) return; if(one()){ const z=o.kind==="qk"?{Q:Math.abs(n)<.03?o.K:o.K*Math.pow(10,n)}:{v:n}; api.set(z); if(o.drag.on) o.drag.on(z.v!=null?z.v:z.Q); return; } d.v=n; d.on&&d.on(n,i); api.set({}); };
  const at=e=>{ const b=el.querySelector("svg").getBoundingClientRect(); const k=G.W/b.width; return G.pick?G.pick((e.clientX-b.left)*k,(e.clientY-b.top)*k):G.iX((e.clientX-b.left)*k); };
  el.addEventListener("pointerdown",e=>{ const h=e.target.closest("[data-drag]"), line=e.target.closest("[data-line]"); if(!h&&!(line&&o.drag)) return; const L=D(), v=at(e); let i=h?+h.dataset.drag:0;
    if(L.length===2&&(!h||L[0].v===L[1].v)) i=v>(L[0].v+L[1].v)/2?1:0; held=i; e.preventDefault(); if(!h) move(i,v); let free=L.length===2&&L[0].v===L[1].v; const on=ev=>{ const u=at(ev); if(free&&Math.abs(u-L[0].v)>=(L[0].step||1)/2){ held=i=u>L[0].v?1:0; free=false; } move(i,u); }, off=()=>{ held=null; ["pointermove","pointerup","pointercancel"].forEach((n,j)=>window.removeEventListener(n,j?off:on)); paint(); const n=el.querySelector(`[data-drag="${i}"]`); if(n) n.focus({preventScroll:true}); }; window.addEventListener("pointermove",on); window.addEventListener("pointerup",off); window.addEventListener("pointercancel",off); });
  const drop=i=>{ o.dots=o.dots.filter((_,j)=>j!==i); api.set({}); o.place.on&&o.place.on(o.dots.map(d=>d.v)); }, tap=i=>{ const k=o.marks[i]; if(el.querySelector(".sc-list")) api.set({sel:i}); if(k.pick) k.pick(k); };
  el.addEventListener("click",e=>{ const t=e.target.closest("[data-dot],[data-mark],[data-line]"); if(!t) return; if(t.dataset.mark!=null) return tap(+t.dataset.mark); if(t.dataset.near!=null){ const v=at(e); return tap(o.marks.reduce((b,k,i)=>Math.abs(k.v-v)<Math.abs(o.marks[b].v-v)?i:b,0)); } if(!o.place) return; if(t.dataset.dot!=null) return drop(+t.dataset.dot); if((o.dots||[]).length>=o.place.max) return; const v=snap(at(e),o.place.step||1); o.dots=[...(o.dots||[]),{v,c:o.place.c}]; api.set({}); o.place.on&&o.place.on(o.dots.map(d=>d.v)); });
  /* the arrow keys move a handle, or a dot that is selected. Delete removes a dot, and Enter on the line adds one in the middle */
  el.addEventListener("keydown",e=>{ const t=e.target.closest("[data-drag],[data-dot],[data-mark]"), k={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:10,PageDown:-10}[e.key], go=e.key==="Enter"||e.key===" ";
    if(t&&t.dataset.drag!=null){ const i=+t.dataset.drag, d=D()[i]; if(k) move(i,d.v+k*(d.step||1)); else if(e.key==="Home") move(i,G.lo); else if(e.key==="End") move(i,G.hi); else return; e.preventDefault(); }
    else if(t&&t.dataset.mark!=null&&go){ e.preventDefault(); tap(+t.dataset.mark); }
    else if(t&&t.dataset.dot!=null&&o.place){ const i=+t.dataset.dot; if(k){ o.dots=o.dots.map((d,j)=>j===i?{...d,v:snap(d.v+k*(o.place.step||1),o.place.step||1)}:d); api.set({}); o.place.on&&o.place.on(o.dots.map(d=>d.v)); } else if(go||e.key==="Delete"||e.key==="Backspace") drop(i); else return; e.preventDefault(); }
    else if(e.target===el&&o.place&&go&&(o.dots||[]).length<o.place.max){ e.preventDefault(); o.dots=[...(o.dots||[]),{v:snap((G.lo+G.hi)/2,o.place.step||1),c:o.place.c}]; api.set({}); o.place.on&&o.place.on(o.dots.map(d=>d.v)); el.querySelector(`[data-dot="${o.dots.length-1}"]`).focus({preventScroll:true}); } });
  el.dataset.scale="1"; if(o.place){ el.tabIndex=0; el.setAttribute("aria-label","Number line. Press Enter to add a point, then move it with the arrow keys."); el.setAttribute("role","group"); } if(o.drag) el.style.touchAction=o.kind==="phase"?"pan-x":"pan-y"; seen.set(el,m); if(RO) RO.observe(el); paint(); if(document.fonts&&document.fonts.status!=="loaded") document.fonts.ready.then(()=>{ memo.clear(); paint(); }); return api; };
})();
