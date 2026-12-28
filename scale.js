/* scale.js: AS.SCALE, one look for pH scales and number lines. It needs plot.js (the same words, numbers and colors).

   AS.SCALE.mount(element, options)   draws at the real width of the element, so words are 14 to 16 px on a phone too. Returns {set(changes)}
   AS.SCALE.svg(options, width)       the same picture as text
   AS.SCALE.color(pH)                 the color of a pH, the same on every page

   Options
     kind      "pH", "pOH", "both" (one scale with pH above it and pOH under it, and link: a pH that is marked on both) or "line" (a number line)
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

function draw(o,W){ const kind=o.kind||"line", ph=kind!=="line", lo=ph?0:o.stops?o.stops[0][0]:o.min, hi=ph?14:o.stops?o.stops[o.stops.length-1][0]:o.max, st=ph?1:o.step||1, id="sc"+(++uid), s=[], top=[], defs=[];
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
  const D=()=>[].concat(o.drag||[]), snap=(v,st)=>+(Math.round(clamp(v,G.lo,G.hi)/st)*st).toPrecision(10);
  const move=(i,v)=>{ const L=D(), d=L[i], n0=snap(v,d.step||1), n=L.length===2?(i?Math.max(n0,L[0].v):Math.min(n0,L[1].v)):n0; if(n===d.v) return; d.v=n; d.on&&d.on(n,i); api.set({}); };
  const at=e=>{ const b=el.querySelector("svg").getBoundingClientRect(); return G.iX((e.clientX-b.left)*G.W/b.width); };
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
  el.dataset.scale="1"; if(o.place){ el.tabIndex=0; el.setAttribute("aria-label","Number line. Press Enter to add a point, then move it with the arrow keys."); el.setAttribute("role","group"); } if(o.drag) el.style.touchAction="pan-y"; seen.set(el,m); if(RO) RO.observe(el); paint(); if(document.fonts&&document.fonts.status!=="loaded") document.fonts.ready.then(()=>{ memo.clear(); paint(); }); return api; };
})();
