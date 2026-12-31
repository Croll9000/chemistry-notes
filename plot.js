/* plot.js: AS.PLOT, one look for every graph that students read (notes, questions, labs, simulations and games).
   Graphs that students draw themselves are in graph-builder.js (AS.GRAPH). Potential energy diagrams are in pe-builder.js (AS.PE).

   AS.PLOT.mount(element, options)   draws the graph at the real width of the element and draws it again when the width changes,
                                     so words are always 16 and 14 px, also on a phone. Returns {set(changes), X, Y, iX, iY}.
   AS.PLOT.html(options)             the same as text, for code that builds a page from strings. It becomes a graph with true-size words
                                     as soon as it is on the page. AS.PLOT.of(element) finds the graph in an element.
   AS.PLOT.svg(options)              only the picture as text, at one size.
   AS.PLOT.at(element, event)        the place of a click on the graph in an element, as [x, y] in the units of the axes, or null outside the axes.
   AS.PLOT.bars(options), AS.PLOT.pie(options) are options for mount and svg: AS.PLOT.mount(el, AS.PLOT.bars({...})).

   Options of a graph
     W, H        largest size in px (520 x 340)
     aria        what the graph shows, in a sentence (needed)
     x, y        {min, max, step, title, minor, fmt, log, break}   minor = step of the pale lines for reading practice; log = powers of ten;
                 break = 0 at the foot of the axis, then a zigzag up to min
     place       c=>[{x,y,a}]  own places for the names of the lines, in px (curve.js uses it)
                 hide:true leaves out the numbers of one axis, such as a time axis that keeps moving
     top         room above the graph in px, or W=>px, for a picture that over draws there
     under, over f=>svg text, drawn under the lines or over everything; f has X, Y, x0, x1, y0, y1 in px. Only for what the options can't draw
     bandsAbove  true: the names of shaded ranges stand in one row above the graph
     keyUnder    on a screen narrower than this many px, the names of the lines move to a key
     sketch      true: no numbers and no grid, and an arrowhead on each axis, for the shape of a relationship. y.names:[[v,"Melting\npoint"]] names heights
     lines       [{pts:[[x,y]] or f:x=>y, from, to, smooth, name, note, c, dash, w, dots, end, at, soft}]
                 name is written at the end of the line, or at x = at; note = a second line under the name; end = dot on the last point;
                 soft = thinner and paler, behind the others;
                 c2 = the color changes from c to c2 along the line; tag:true = the name is one letter or number in a circle; o = opacity
     points      [{pts:[[x,y]], c, r, hollow, names:[...], pick:i=>}]
     bands       [{x:[a,b] or y:[a,b], name, c, at:"left"|"right"|"center"}]    a shaded range
     areas       [{f or pts, base, from, to, c}]      a shaded part under a line, or between two lines when base is a function
     guides      [{x or y, name, c, to, drag:v=>, min, max, step}]   dashed line; to = stop at this value; drag = students can move it
     marks       [{x, y, name, c, dot, lead:[x,y]}]   a word beside a place on the graph, set where it covers nothing;
                 with dot:false the words stand at x, y, and lead draws a thin line from them to a place
     hits        [{x:[a,b], label, on}] with onHit:i=>   parts that students can tap
     slope       {a:[x,y], b:[x,y], run, rise, short}  the triangle for a slope, in orange, with one-line words. short = the words for run on a narrow screen
     key         [{c, name, dash, kind:"line"|"dot"|"area"}]   only when names can't stand beside the lines
   Words may hold <sub>, <sup> and <i> (a quantity in the math font). "\n" starts a new line.

   Options of a pie: parts [{name, v, val:"16.00 g", c, hi, skip}], title, tot, digits, noPct. The key at the side says "O: 88.8% (16.00 g)", and the percent stands in the slice.
                 noPct:true gives only val, when students still have to find the percent; skip = a part that is not known yet ("?"); hi = an orange outline
   One shade each of blue, red, green, purple and orange on every graph: near shades are changed to these. own:true keeps them, for colors that match atoms or particles.
   Orange (C.mark) is for words and dotted lines that point something out, such as a slope.
   Words: titles 18 px bold; titles of the axes, names of lines, dashed lines and bars, keys and values 16 px bold; numbers 14 px gray; names of points and shaded ranges 14 px.
   A word that names a line, a dashed line or an orange point has its color. Everything else is black. Words on a slice or a stacked bar are black too, and a dark color under them is made lighter.

   Colors without c: blue, red, green, purple, orange (the blue and red of the old Maxwell-Boltzmann graph). This is
   the set order. Red and green look alike to some color-blind students, so every line carries its name. Use c only when the color means something, such as an element (AS.ELCOL) or a substance on the solubility curves. Name each line at its end.
   Points, bars and the parts of a pie graph have a thin black outline, like the atoms. */
(function(){
"use strict";
const A=window.AS=window.AS||{};
const C={ink:"#1b2328",gray:"#5f6b72",axis:"#1b2328",grid:"#dfe7eb",minor:"#e6edf0",major:"#c9d6dc",act:"#0e5f72",edge:"#1b2328",mark:"#E8590C",line:["#2E75D6","#C40000","#00843C","#7030A0","#E8590C"],soft:"#9aa7ad"};
const FONT='InterSupSub,Inter,Arial,sans-serif', MATH='var(--f-math,"Cambria Math",Cambria,serif)';
const KIND={axis:[16,700,C.ink],num:[14,600,C.gray],name:[16,700,C.ink],note:[14,600,C.gray],title:[18,700,C.ink],value:[16,700,C.ink],tag:[16,700,C.ink],step:[15,600,C.ink]};
const f1=v=>(Math.round(v*10)/10).toString(), clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), esc=s=>String(s).replace(/&(?!#?\w+;)/g,"&amp;").replace(/</g,"&lt;"), attr=s=>String(s||"").replace(/<[^>]+>/g,"").replace(/"/g,"&quot;");

/* ---------- words ---------- */
const cv=document.createElement("canvas").getContext("2d");
const small=fs=>fs<16?.8:.74; /* subscripts are never smaller than 11 px */
const segs=s=>{ const out=[]; let sub=0, sup=0, it=0; String(s).split(/(<\/?(?:sub|sup|i)>)/).forEach(p=>{ const m=p.match(/^<(\/?)(sub|sup|i)>$/); if(m){ const v=m[1]?0:1; if(m[2]==="sub") sub=v; else if(m[2]==="sup") sup=v; else it=v; } else if(p) out.push({t:p,l:sub?-1:sup?1:0,it}); }); return out; };
const wide=(kind,s)=>{ if(kind==="tag") return 28; const [fs,w]=KIND[kind]; return Math.max(...String(s).split("\n").map(ln=>segs(ln).reduce((t,g)=>{ cv.font=`${g.it?"italic 400":w} ${(g.l?small(fs):1)*(g.it?1.12:1)*fs}px ${g.it?"Cambria,serif":FONT}`; return t+cv.measureText(g.t).width; },0))); };
const tall=(kind,s)=>kind==="tag"?28:String(s).split("\n").length*KIND[kind][0]*1.2;
/* y is the middle of the block of words */
const text=(kind,x,y,s,o={})=>{ const [fs,w,ink]=KIND[kind], lines=String(s).split("\n"), y0=y-(lines.length-1)*fs*.6+fs*.36;
  const body=lines.map((ln,i)=>{ let up=0; return segs(ln).map((g,j)=>{ const to=g.l*fs*(g.l>0?.36:.2), dy=(j?0:i?fs*1.2:0)+(up-to); up=to; return `<tspan${j?"":` x="${f1(x)}"`}${Math.abs(dy)>.01?` dy="${f1(dy)}"`:""}${g.l&&g.it?` style="font:italic 400 ${f1(fs*1.12*small(fs))}px ${MATH.replace(/"/g,"'")}"`:g.l?` style="font-size:${f1(fs*small(fs))}px"`:g.it?` style="font:italic 400 ${f1(fs*1.12)}px ${MATH.replace(/"/g,"'")}"`:""}>${esc(g.t)}</tspan>`; }).join(""); }).join("");
  return `<text x="${f1(x)}" y="${f1(y0)}" text-anchor="${o.a||"middle"}"${o.rot?` transform="rotate(-90 ${f1(x)} ${f1(y)})"`:""} style="font:${w} ${fs}px ${FONT};fill:${o.c||ink}">${body}</text>`; };
/* the box that words take up: [left, top, right, bottom] */
const boxOf=(kind,x,y,s,a)=>{ const w=wide(kind,s), h=tall(kind,s), l=a==="start"?x:a==="end"?x-w:x-w/2; return [l,y-h/2,l+w,y+h/2]; };
/* an axis title that is too long is broken near its middle, before the unit if it can be */
const fold=(kind,s,room)=>{ if(wide(kind,s)<=room||/\n/.test(s)) return s; const u=/\)$/.test(s)?s.lastIndexOf(" ("):-1; let best=null; for(let i=s.indexOf(" ");i>0;i=s.indexOf(" ",i+1)){ if(/<[^>]*$/.test(s.slice(0,i))) continue; const t=s.slice(0,i)+"\n"+s.slice(i+1), v=wide(kind,t)+(u>0&&i>u?999:0)-(i===u?6:0); if(!best||v<best[0]) best=[v,t]; } return best?best[1]:s; };

/* ---------- numbers ---------- */
const places=step=>{ const m=String(+(+step).toPrecision(6)).match(/\.(\d+)/); return m?m[1].length:0; };
const num=(v,step)=>{ const n=Math.abs(v)<1e-9?0:v, d=n===0?0:places(step), t=Math.abs(n).toFixed(d); return (n<0?"−":"")+(Math.abs(n)>=10000?t.replace(/\B(?=(\d{3})+(?!\d))/g,","):t); };
const pow=p=>p===0?"1":`10<sup>${String(p).replace("-","−")}</sup>`;
const nice=(span,n)=>{ const r=span/n, e=Math.pow(10,Math.floor(Math.log10(r))); return [1,2,5,10].find(k=>k*e>=r-1e-12)*e; };
const range=(a,b,s)=>{ const o=[]; for(let i=Math.ceil(a/s-1e-9);i*s<=b+s*1e-6;i++) o.push(+(i*s).toPrecision(12)); return o; };
/* a smooth curve through points that never overshoots them */
const curve=P=>{ const n=P.length; if(n<3) return x=>P[0][1]+(P[n-1][1]-P[0][1])*(x-P[0][0])/(P[n-1][0]-P[0][0]||1); const d=P.slice(1).map((p,j)=>(p[1]-P[j][1])/(p[0]-P[j][0])), m=P.map((p,j)=>j===0?d[0]:j===n-1?d[n-2]:d[j-1]*d[j]<=0?0:2*d[j-1]*d[j]/(d[j-1]+d[j]));
  return x=>{ let i=0; while(i<n-2&&x>P[i+1][0]) i++; const h=P[i+1][0]-P[i][0], t=(x-P[i][0])/h, a=t*t, b=a*t; return (2*b-3*a+1)*P[i][1]+(b-2*a+t)*h*m[i]+(3*a-2*b)*P[i+1][1]+(b-a)*h*m[i+1]; }; };
const roundTop=(x,y,w,h,r,up)=>{ r=Math.min(r,w/2,h); return up?`M${f1(x)} ${f1(y+h)}V${f1(y+r)}q0 ${-r} ${r} ${-r}H${f1(x+w-r)}q${r} 0 ${r} ${r}V${f1(y+h)}Z`:`M${f1(x)} ${f1(y)}V${f1(y+h-r)}q0 ${r} ${r} ${r}H${f1(x+w-r)}q${r} 0 ${r} ${-r}V${f1(y)}Z`; };

/* ---------- places for words: the first place in the list that covers nothing wins ---------- */
const placer=(W,H)=>{ const pts=[], boxes=[]; const hit=(b,q)=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1];
  const cost=b=>{ let c=0; if(b[0]<2||b[2]>W-2||b[1]<2||b[3]>H-2) c+=500; const g=[b[0]-4,b[1]-1,b[2]+4,b[3]+1]; for(const p of pts) if(p[0]>g[0]&&p[0]<g[2]&&p[1]>g[1]&&p[1]<g[3]) c+=p[2]||1; for(const q of boxes) if(hit(g,q)) c+=60; return c; };
  return {pts,boxes,put(kind,s,list){ let best=null; list.forEach((q,i)=>{ const b=boxOf(kind,q.x,q.y,s,q.a), c=cost(b)+(q.cost||0)+i*.15; if(!best||c<best.c) best={c,q,b}; }); boxes.push(best.b); return best.q; }}; };
const around=(x,y,w,h,r,top=0)=>{ const o=[]; [r,r+5].forEach(d=>{ o.push({x:x+d,y,a:"start"},{x,y:y-d-h/2},{x:x-d,y,a:"end"},{x,y:y+d+h/2},{x:x+d*.7,y:y-d*.7-h/2,a:"start"},{x:x-d*.7,y:y-d*.7-h/2,a:"end"},{x:x+d*.7,y:y+d*.7+h/2,a:"start"},{x:x-d*.7,y:y+d*.7+h/2,a:"end"}); }); [30,40,50,62,76].forEach(d=>o.push({x:x-3,y:y-d-h/2,a:"start",lead:1},{x:x+3,y:y-d-h/2,a:"end",lead:1},{x:x-3,y:y+d+h/2,a:"start",lead:-1},{x:x+3,y:y+d+h/2,a:"end",lead:-1})); o.forEach(q=>{ if(q.y-h/2<top-(q.lead?0:8)) q.cost=30; }); return o; };
/* the thin line from a word to its place, when the word had to stand farther away */
const leadLine=(q,x,y,h,c)=>q.lead?`<path d="M${f1(x)} ${f1(y-q.lead*9)}V${f1(q.y+q.lead*(h/2+1))}" stroke="${c}" stroke-width="1.5"/>`:"";
const svgTag=(W,H,s,o,live)=>`<svg viewBox="0 0 ${f1(W)} ${f1(H)}" width="${f1(Math.max(W,o.W||W))}" style="display:block;max-width:min(100%,${f1(Math.max(W,o.W||W))}px)!important;height:auto!important;margin:0 auto;background:#fff" role="${live?"group":"img"}" aria-label="${attr(o.aria||o.title||"Graph")}">${s}</svg>`;
const heightFor=(o,W)=>{ const H=o.H||340, full=o.W||520; return Math.round(clamp(H*W/full,Math.min(H,Math.max(230,H*.8)),H)); };
/* the row of keys above a graph; returns its height */
const keyRow=(key,x0,W,y,out)=>{ let x=x0, row=0; key.forEach(k=>{ const w=30+wide("name",k.name)+18; if(x+w-18>W-4&&x>x0){ x=x0; row++; } const yy=y+row*22; const kd=k.kind||"line";
    const nm=x===x0?fold("name",k.name,W-x-34):k.name; if(/\n/.test(nm)) row+=.8; out.push(kd==="line"?`<path d="M${f1(x)} ${yy}h22" stroke="${k.c}" stroke-width="3" stroke-linecap="${k.dash?"butt":"round"}"${k.dash?' stroke-dasharray="6 4"':""}/>`:kd==="dot"?`<circle cx="${f1(x+11)}" cy="${yy}" r="5.5" fill="${k.c}" stroke="${C.edge}" stroke-width="1.5"/>`:`<rect x="${f1(x+3)}" y="${yy-7}" width="16" height="14" rx="3" fill="${k.c}"${k.o?` fill-opacity="${k.o}" stroke="${k.c}" stroke-opacity=".5"`:` stroke="${C.edge}" stroke-width="1.5"`}/>`, text("name",x+30,yy+(/\n/.test(nm)?8:0),nm,{a:"start",c:C.ink})); x+=w; }); return (row+1)*22; };

/* ================= lines and points ================= */
let uid=0;
function graph(o,W){
  /* on a narrow screen the names of the lines can move to a key, so the graph keeps its width */
  if(o.keyUnder&&W<o.keyUnder&&!o.key) o={...o,key:o.lines.filter(l=>l.name).map(l=>({c:l.c,dash:l.dash,name:l.name.replace("\n"," ")})),lines:o.lines.map(l=>({...l,name:null}))};
  const H=heightFor(o,W), s=[], top=[], live=!!o.hits||(o.guides||[]).some(g=>g.drag)||(o.points||[]).some(p=>p.pick), id="plot"+(++uid);
  const ax={x:{...o.x},y:{...o.y}}, lg={x:!!ax.x.log,y:!!ax.y.log};
  const u=(k,v)=>lg[k]?Math.log10(v):v, lo={x:u("x",ax.x.min??0),y:u("y",ax.y.min??0)}, hi={x:u("x",ax.x.max),y:u("y",ax.y.max)};
  /* margins, from the real width of the words */
  const yStep=ax.y.step||(lg.y?1:nice(hi.y-lo.y,5)), yTicks=o.sketch||ax.y.hide?[]:range(lo.y,hi.y,yStep), yLab=v=>ax.y.fmt?ax.y.fmt(lg.y?Math.pow(10,v):v):lg.y?pow(v):num(v,yStep);
  const lines=(o.lines||[]).map((l,i)=>({w:l.soft?2:3,...l,c:l.c||(l.soft?C.soft:C.line[i%5])}));
  const xStep=ax.x.step||(lg.x?1:nice(hi.x-lo.x,6)), xs=o.sketch||ax.x.hide?[]:ax.x.ticks||range(lo.x,hi.x,xStep), xLab=v=>ax.x.fmt?ax.x.fmt(lg.x?Math.pow(10,v):v):lg.x?pow(v):num(v,xStep);
  let x0=12, y1=12, bottom, right=o.sketch?16:Math.max(16,xs.length?wide("num",xLab(xs[xs.length-1]))/2+4:0);
  const yn=ax.y.names||[], yw=Math.max(yTicks.length?Math.max(...yTicks.map(v=>wide("num",yLab(v))))+9:4,...yn.map(n=>wide("note",n[1])+9));
  const ttl=o.title?fold("title",o.title,W-16):""; if(ttl) y1+=tall("title",ttl)+5; const keyY=y1+8, keyOut=[]; if(o.key) y1+=keyRow(o.key,12,W,keyY,keyOut)+6;
  /* where each line ends: at the right edge, at the top edge or inside */
  if(o.bandsAbove) y1+=20;
  if(o.top) y1+=typeof o.top==="function"?o.top(W):o.top;
  const span=hi.y-lo.y, near=.004;
  lines.forEach(l=>{ const P=l.pts, from=l.from??(P&&P.length?P[0][0]:ax.x.min??0), to=l.to??(P&&P.length?P[P.length-1][0]:ax.x.max); let q=[];
    if(l.f||(l.smooth&&P.length>2)){ const f=l.f||curve(P), n=l.n||320, a=u("x",from), b=u("x",to); for(let i=0;i<=n;i++){ const x=a+(b-a)*i/n; q.push([x,u("y",f(lg.x?Math.pow(10,x):x))]); } } else q=(P||[]).map(p=>[u("x",p[0]),u("y",p[1])]);
    /* cut the line where it leaves the graph */
    const parts=[]; let cur=[]; const inside=v=>v>=lo.y-1e-9&&v<=hi.y+1e-9; q=q.filter(p=>isFinite(p[1]));
    q.forEach((p,i)=>{ const b=q[i-1]; if(b&&inside(b[1])!==inside(p[1])){ const e=(inside(b[1])?p:b)[1]>hi.y?hi.y:lo.y, t=(e-b[1])/(p[1]-b[1]), m=[b[0]+(p[0]-b[0])*t,e]; if(inside(b[1])){ cur.push(m); parts.push(cur); cur=[]; } else cur=[m]; } if(inside(p[1])) cur.push(p); }); if(cur.length) parts.push(cur);
    l.parts=parts; const last=parts.length?parts[parts.length-1]:null, e=last&&last[last.length-1]; l.e=e; l.where=!e?"none":l.at!=null?"in":e[0]>=hi.x-(hi.x-lo.x)*near?"right":e[1]>=hi.y-span*near?"top":"in"; if(l.name) l.words=l.name+(l.note?"\n":""); });
  const nameW=l=>l.tag?28:Math.max(wide("name",l.name),l.note?wide("note",l.note):0), nameH=l=>l.tag?28:19+(l.note?21:0);
  const rl=lines.filter(l=>l.name&&l.where==="right"), need=rl.length?Math.max(...rl.map(nameW))+16:0;
  if(need&&need<=W*(rl.length>4||rl.some(l=>l.note)?.37:.28)) right=Math.max(right,need+4); else rl.forEach(l=>l.where="in");
  const tl=lines.filter(l=>l.name&&l.where==="top"); if(tl.length) y1+=24;
  const gt=(o.guides||[]).filter(g=>g.x!=null&&g.name); if(gt.length&&!tl.length) y1+=22;
  if(o.sketch) y1+=6;
  let low; const xRoom=W-right-x0-yw-22; const xt=ax.x.title?fold("axis",ax.x.title,xRoom+10):""; low=o.sketch||ax.x.hide?8:24; bottom=low+(xt?tall("axis",xt)+8:4)+4;
  const y0=H-bottom, h=y0-y1; const yt=ax.y.title?fold("axis",ax.y.title,h+(o.key?4:Math.min(24,bottom*.4))):""; const ytw=yt?tall("axis",yt):0; x0+=ytw+(yt?6:0)+yw; /* room at the right for the words beside the triangle of a slope */ if(o.slope&&o.slope.rise){ const fr=(hi.x-Math.max(u("x",o.slope.a[0]),u("x",o.slope.b[0])))/(hi.x-lo.x); right=Math.max(right,Math.min(W*.3,(wide("name",o.slope.rise)+16-fr*(W-x0))/(1-fr))); } const w=W-x0-right;
  const gap=ax.y.break?30:0, yb=y0-gap, Xu=v=>x0+(v-lo.x)/(hi.x-lo.x)*w, Yu=v=>yb-(v-lo.y)/(hi.y-lo.y)*(h-gap), X=v=>Xu(u("x",v)), Y=v=>Yu(u("y",v));
  const iX=p=>{ const v=lo.x+(p-x0)/w*(hi.x-lo.x); return lg.x?Math.pow(10,v):v; }, iY=p=>{ const v=lo.y+(yb-p)/(h-gap)*(hi.y-lo.y); return lg.y?Math.pow(10,v):v; };
  const place=placer(W,H);
  if(ttl) top.push(text("title",W/2,4+tall("title",ttl)/2,ttl));
  top.push(...keyOut); if(o.key) for(let y=keyY-10,end=y1-(tl.length?24:0)-6;y<end;y+=22) place.boxes.push([0,y,W,Math.min(y+20,end)]);
  /* shaded ranges, then the grid over them */
  (o.bands||[]).forEach((b,i)=>{ const a=b.x?[X(b.x[0]),y1,X(b.x[1])-X(b.x[0]),h]:[x0,Y(b.y[1]),w,Y(b.y[0])-Y(b.y[1])]; b._=a; s.push(`<rect x="${f1(a[0])}" y="${f1(a[1])}" width="${f1(a[2])}" height="${f1(a[3])}" fill="${b.c||C.line[i%5]}" fill-opacity="${b.o||.12}"/>`); });
    if(!o.sketch){ 
    /* on a narrow screen, every second or third number is left out until they fit; the lines of the grid stay */
    const minorY=ax.y.minor, minorX=ax.x.minor, GR=minorX||minorY?C.major:C.grid; if(minorX) range(lo.x,hi.x,minorX).forEach(v=>s.push(`<path d="M${f1(Xu(v))} ${f1(y1)}V${f1(y0)}" stroke="${C.minor}"/>`)); if(minorY) range(lo.y,hi.y,minorY).forEach(v=>s.push(`<path d="M${f1(x0)} ${f1(Yu(v))}H${f1(x0+w)}" stroke="${C.minor}"/>`));
    let every=1; const wmax=Math.max(0,...xs.map(v=>wide("num",xLab(v)))); while(every<xs.length&&w/((xs.length-1)||1)*every<wmax+10) every++;
    if(every>1&&xs.length>3) while((xs.length-1)%every&&every<5&&ax.x.ends) every++;
    let ye=1; while(ye<yTicks.length&&(h-gap)/((yTicks.length-1)||1)*ye<19) ye++; if(gap) top.push(text("num",x0-8,y0,"0",{a:"end"}));
    const zx=xs.findIndex(v=>Math.abs(v)<1e-9), zy=yTicks.findIndex(v=>Math.abs(v)<1e-9), off=(i,z,e)=>((i-(z<0?0:z))%e+e)%e;
    xs.forEach((v,i)=>{ if(!ax.x.nogrid) s.push(`<path d="M${f1(Xu(v))} ${f1(y1)}V${f1(y0)}" stroke="${GR}"/>`); if(off(i,zx,every)===0) { top.push(text("num",Xu(v),y0+15,xLab(v))); place.boxes.push(boxOf("num",Xu(v),y0+15,xLab(v))); } });
    yTicks.forEach((v,i)=>{ s.push(`<path d="M${f1(x0)} ${f1(Yu(v))}H${f1(x0+w)}" stroke="${GR}"/>`); if(off(i,zy,ye)===0) { top.push(text("num",x0-8,Yu(v),yLab(v),{a:"end"})); place.boxes.push(boxOf("num",x0-8,Yu(v),yLab(v),"end")); } });
    if(!lg.y&&lo.y<0&&hi.y>0) s.push(`<path d="M${f1(x0)} ${f1(Yu(0))}H${f1(x0+w)}" stroke="${C.gray}" stroke-width="1.5"/>`); if(!lg.y&&lo.y<0&&hi.y>0) for(let k=0;k<=w;k+=5) place.pts.push([x0+k,Yu(0),1]); }
  (o.areas||[]).forEach(a=>{ const n=120, fa=a.f||curve(a.pts), from=a.from??ax.x.min??0, to=a.to??ax.x.max, base=typeof a.base==="function"?a.base:()=>a.base??ax.y.min??0; let d="", e=""; for(let i=0;i<=n;i++){ const x=from+(to-from)*i/n, c=v=>clamp(v,ax.y.min??0,ax.y.max); d+=(i?"L":"M")+f1(X(x))+" "+f1(Y(c(fa(x)))); e="L"+f1(X(x))+" "+f1(Y(c(base(x))))+e; } s.push(`<path d="${d+e}Z" fill="${a.c||C.line[0]}" fill-opacity="${a.o||.2}"/>`); });
  const box={X,Y,x0,x1:x0+w,y0,y1,W,H}; if(o.under) s.push(o.under(box));
  /* guides */
  (o.guides||[]).forEach((g,i)=>{ const v=g.x!=null, c=g.c||(g.drag?C.act:C.gray), p=v?X(g.x):Y(g.y), end=g.to!=null?(v?Y(g.to):X(g.to)):(v?y1:x0+w); g._={v,c,p};
    s.push(`<path d="${v?`M${f1(p)} ${f1(y0)}V${f1(end)}`:`M${f1(x0)} ${f1(p)}H${f1(end)}`}" stroke="${c}" stroke-width="${g.drag?2.5:1.75}" stroke-dasharray="6 5" fill="none"/>`);
    const L=Math.abs(v?y0-end:end-x0); for(let k=0;k<=L;k+=5) place.pts.push(v?[p,y0-k,.6]:[x0+k,p,.6]); });
  yn.forEach(([v,n])=>{ const y=Y(v); s.push(`<path d="M${f1(x0)} ${f1(y)}H${f1(x0+w)}" stroke="${C.soft}" stroke-width="1.5" stroke-dasharray="6 5"/>`); const nx=x0-8-wide("note",n)/2; top.push(text("note",nx,y,n,{c:C.ink})); place.boxes.push(boxOf("note",nx,y,n)); for(let k=0;k<=w;k+=5) place.pts.push([x0+k,y,.5]); });
  /* axes */
  const head=(x,y,d)=>`<path d="${d==="x"?`M${f1(x)} ${f1(y)}l-10 -5v10Z`:`M${f1(x)} ${f1(y)}l-5 10h10Z`}" fill="${C.axis}"/>`;
  if(o.sketch) s.push(`<path d="M${f1(x0)} ${f1(y1-2)}V${f1(y0)}H${f1(x0+w+2)}" fill="none" stroke="${C.axis}" stroke-width="1.75" stroke-linejoin="round"/>`,head(x0+w+8,y0,"x"),head(x0,y1-8,"y"));
  else { s.push(`<path d="M${f1(x0)} ${f1(y1)}V${f1(y0)}H${f1(x0+w)}" fill="none" stroke="${C.axis}" stroke-width="1.75" stroke-linejoin="round"/>`); if(gap) s.push(`<path d="M${f1(x0)} ${f1(y0-10)}v-9" stroke="#fff" stroke-width="5"/><path d="M${f1(x0)} ${f1(y0-9)}l-5 -3l10 -5l-5 -3" fill="none" stroke="${C.axis}" stroke-width="1.75" stroke-linejoin="round"/>`); }
  if(xt) top.push(text("axis",x0+w/2,y0+low+tall("axis",xt)/2+5,xt)); if(xt) place.boxes.push(boxOf("axis",x0+w/2,y0+low+tall("axis",xt)/2+5,xt)); if(yt){ top.push(text("axis",10+ytw/2,(y1+y0)/2,yt,{rot:1})); place.boxes.push([10,(y1+y0-wide("axis",yt))/2,10+ytw,(y1+y0+wide("axis",yt))/2]); }
  for(let k=0;k<=w;k+=5) place.pts.push([x0+k,y0,4]); for(let k=0;k<=h;k+=5) place.pts.push([x0,y0-k,4]);
  /* the triangle of a slope */
  if(o.slope){ const a=[X(o.slope.a[0]),Y(o.slope.a[1])], b=[X(o.slope.b[0]),Y(o.slope.b[1])]; s.push(`<path d="M${f1(a[0])} ${f1(a[1])}H${f1(b[0])}V${f1(b[1])}" fill="none" stroke="${C.mark}" stroke-width="2.25" stroke-dasharray="6 5"/>`); const dn=b[1]<a[1]; for(let k=0;k<=20;k++) place.pts.push([a[0]+(b[0]-a[0])*k/20,a[1]],[b[0],a[1]+(b[1]-a[1])*k/20]); o._sl=[a,b,dn]; }
  /* lines */
  let gid=0;
  [...lines].sort((a,b)=>(b.soft?1:0)-(a.soft?1:0)).forEach(l=>{ l.parts.forEach(P=>{ const q=P.map(p=>[Xu(p[0]),Yu(p[1])]); let d="", px=null; const fine=[]; q.forEach((p,i)=>{ if(i===0||i===q.length-1||Math.hypot(p[0]-px[0],p[1]-px[1])>.8){ d+=(d?"L":"M")+f1(p[0])+" "+f1(p[1]); px=p; } if(i){ const b=q[i-1], n=Math.ceil(Math.hypot(p[0]-b[0],p[1]-b[1])/4); for(let k=0;k<n;k++){ const m=[b[0]+(p[0]-b[0])*k/n,b[1]+(p[1]-b[1])*k/n,2]; place.pts.push(m); fine.push(m); } if(i===q.length-1) fine.push(p); } });
      let ink=l.c; if(l.c2){ ink=`url(#${id}g${gid})`; const a=q[0], b=q[q.length-1]; s.push(`<linearGradient id="${id}g${gid++}" gradientUnits="userSpaceOnUse" x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}"><stop offset=".12" stop-color="${l.c}"/><stop offset=".88" stop-color="${l.c2}"/></linearGradient>`); }
      s.push(`<path d="${d}" fill="none" stroke="${ink}"${l.o?` stroke-opacity="${l.o}"`:""} stroke-width="${l.w}" stroke-linejoin="round" stroke-linecap="${l.dash?"butt":"round"}"${l.dash?' stroke-dasharray="8 5"':""}/>`); l.px=(l.px||[]).concat(fine); });
    const dot=(x,y,r)=>{ s.push(`<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${l.c}" stroke="${C.edge}" stroke-width="1.5"/>`); place.pts.push([x,y,4],[x-r,y,4],[x+r,y,4],[x,y-r,4],[x,y+r,4]); };
    if(l.dots) l.pts.forEach(p=>dot(X(p[0]),Y(p[1]),5)); if(l.end&&l.e) dot(Xu(l.e[0]),Yu(l.e[1]),6); });
  (o.points||[]).forEach((g,gi)=>{ const c=g.c||C.line[gi%5], r=g.r||5.5; g.pts.forEach((p,i)=>{ const x=X(p[0]), y=Y(p[1]), col=typeof c==="function"?c(p,i):c; const on=g.on===i; s.push(`<circle cx="${f1(x)}" cy="${f1(y)}" r="${on?r+2.5:r}" fill="${g.hollow?"#fff":col}" stroke="${g.hollow?col:C.edge}" stroke-width="${g.hollow||on?2:1.5}"/>`); place.pts.push([x,y,4],[x-r,y,4],[x+r,y,4],[x,y-r,4],[x,y+r,4]);
      if(g.pick) s.push(`<circle cx="${f1(x)}" cy="${f1(y)}" r="${Math.max(12,r+4)}" fill="transparent" style="cursor:pointer" tabindex="0" role="button" aria-label="${attr(g.names&&g.names[i]||`${p[0]}, ${p[1]}`)}" data-pick="${gi},${i}"/>`); }); });
  /* names at the right edge, moved apart when the lines end close together */
  const RL=lines.filter(l=>l.name&&l.where==="right").map(l=>({l,y:Yu(l.e[1]),e:Yu(l.e[1]),h:nameH(l)})).sort((a,b)=>a.y-b.y);
  const keep=()=>RL.forEach(q=>{ q.y=clamp(q.y,Math.max(y1+4,q.h/2+3),y0-q.h/2+4); }); keep(); for(let r=0;r<60;r++){ let moved=0; for(let i=1;i<RL.length;i++){ const a=RL[i-1], b=RL[i], gap=(a.h+b.h)/2-(b.y-a.y); if(gap>.2){ a.y-=gap/2; b.y+=gap/2; moved=1; } } keep(); if(!moved) break; }
  const name=(l,x,y,a)=>{ if(l.tag){ const cx=a==="start"?x+14:a==="end"?x-14:x; top.push(`<circle cx="${f1(cx)}" cy="${f1(y)}" r="13" fill="#fff" stroke="${C.ink}" stroke-width="1.75"/>`,text("tag",cx,y,l.name)); return; } const n=l.note; top.push(text("name",x,n?y-8:y,l.name,{a,c:l.tc||(l.soft?C.gray:l.c)})); if(n) top.push(text("note",x,y+10,n,{a,c:l.nc})); };
  RL.forEach(q=>{ const x=x0+w, lx=x+10; name(q.l,lx,q.y,"start"); place.boxes.push([lx,q.y-q.h/2,lx+nameW(q.l),q.y+q.h/2]); });
  /* names above the top edge */
  const TL=lines.filter(l=>l.name&&l.where==="top").map(l=>({l,x:Xu(l.e[0]),e:Xu(l.e[0]),w:wide("name",l.name)+10})).sort((a,b)=>a.x-b.x);
  for(let r=0;r<60;r++){ let moved=0; for(let i=1;i<TL.length;i++){ const a=TL[i-1], b=TL[i], gap=(a.w+b.w)/2-(b.x-a.x); if(gap>.2){ a.x-=gap/2; b.x+=gap/2; moved=1; } } TL.forEach(q=>q.x=clamp(q.x,x0+q.w/2-6,W-q.w/2)); if(!moved) break; }
  TL.forEach(q=>{ top.push(text("name",q.x,y1-15,q.l.name,{c:q.l.tc||(q.l.soft?C.gray:q.l.c)})); place.boxes.push([q.x-q.w/2,y1-25,q.x+q.w/2,y1-4]); });
  /* words of the guides */
  (o.guides||[]).forEach(g=>{ if(!g.name) return; const {v,p,c}=g._; if(v&&TL.length){ const list=[]; for(let y=y1+14;y<y0-14;y+=12) list.push({x:p+8,y,a:"start"},{x:p-8,y,a:"end"}); const q=place.put("name",g.name,list); top.push(text("name",q.x,q.y,g.name,{a:q.a,c})); } else if(v){ const ww=wide("name",g.name)/2; const x=clamp(p,ww+2,W-ww-2), y=y1-11; top.push(text("name",x,y,g.name,{c})); place.boxes.push([x-ww,y-10,x+ww,y+10]); }
    else { const nm=wide("name",g.name)>w*.5?fold("name",g.name,w*.45):g.name, u=tall("name",nm)/2+4, q=place.put("name",nm,[{x:x0+8,y:p-u,a:"start"},{x:x0+w-6,y:p-u,a:"end"},{x:x0+8,y:p+u,a:"start"},{x:x0+w-6,y:p+u,a:"end"},{x:x0+w/2,y:p-u}]); top.push(text("name",q.x,q.y,nm,{a:q.a,c})); } });
  (o.bands||[]).forEach((b,i)=>{ if(!b.name) return; const a=b._, c=b.tc||b.c||C.line[i%5], hh=tall("note",b.name); const list=b.x&&o.bandsAbove?[{x:a[0]+a[2]/2,y:y1-10}]:b.x?[{x:a[0]+a[2]/2,y:y1+hh/2+6},{x:a[0]+a[2]/2,y:y0-hh/2-6},{x:a[0]+a[2]/2,y:(y0+y1)/2}]:[]; if(!b.x) (b.at==="left"?["start","end","middle"]:b.at==="center"?["middle","end","start"]:["end","start","middle"]).forEach(an=>list.push({x:an==="end"?x0+w-6:an==="start"?x0+6:x0+w/2,y:a[1]+a[3]/2,a:an})); const q=place.put("note",b.name,list); top.push(text("note",q.x,q.y,b.name,{a:q.a,c})); });
  if(o.slope){ const [a,b,dn]=o._sl; if(o.slope.run){ const run=o.slope.short&&wide("name",o.slope.run)>Math.abs(b[0]-a[0])+20?o.slope.short:o.slope.run, hh=tall("name",run), m=(a[0]+b[0])/2, q=place.put("name",run,[{x:m,y:a[1]+(dn?1:-1)*(hh/2+5)},{x:a[0]+wide("name",run)/2+10,y:a[1]+(dn?1:-1)*(hh/2+5)},{x:m,y:a[1]+(dn?1:-1)*(hh/2+1)},{x:Math.max(a[0],b[0])-8,y:a[1]+(dn?1:-1)*(hh/2+1),a:"end"},{x:m,y:a[1]-(dn?1:-1)*(hh/2+5)}]); top.push(text("name",q.x,q.y,run,{a:q.a,c:C.mark})); } if(o.slope.rise){ const m=(a[1]+b[1])/2, q=place.put("name",o.slope.rise,[{x:b[0]+8,y:m,a:"start"},{x:b[0]-8,y:m,a:"end"}]); top.push(text("name",q.x,q.y,o.slope.rise,{a:q.a,c:C.mark})); } }
  const own=o.place?o.place({X,Y,x0,x1:x0+w,y0,y1,size:l=>l.name?[nameW(l),nameH(l)]:[0,0],lines}):[]; own.forEach((q,i)=>{ if(q&&lines[i].name){ const l=lines[i], ww=nameW(l), a=q.a||"middle"; name(l,q.x,q.y,a); place.boxes.push([a==="start"?q.x:a==="end"?q.x-ww:q.x-ww/2,q.y-nameH(l)/2,a==="start"?q.x+ww:a==="end"?q.x:q.x+ww/2,q.y+nameH(l)/2]); } });
  if(!o.sketch) place.boxes.push([0,y1,x0-6,y0]);
  const all=(o.points||[]).flatMap(g=>g.pts); (o.points||[]).forEach(g=>{ if(!g.names||g.pick&&!g.show) return; g.pts.forEach((p,i)=>{ if(!g.names[i]) return; const px=X(p[0]), py=Y(p[1]), spots=around(px,py,0,17,(g.r||5.5)+5,y1);
      /* a name that would stand closer to another point than to its own moves away and gets a thin line */
      const gapTo=(b,x,y)=>Math.hypot(Math.max(b[0]-x,0,x-b[2]),Math.max(b[1]-y,0,y-b[3])); spots.forEach(q=>{ const b=boxOf("note",q.x,q.y,g.names[i],q.a); if(b[3]>y0+2) q.cost=(q.cost||0)+30; if(q.lead) return; const own=gapTo(b,px,py); if(all.some(r=>r!==p&&gapTo(b,X(r[0]),Y(r[1]))<own+(g.names.length>8?2:10))) q.cost=(q.cost||0)+9; });
      const q=place.put("note",g.names[i],spots); s.push(leadLine(q,X(p[0]),Y(p[1]),17,C.gray)); top.push(text("note",q.x,q.y,g.names[i],{a:q.a,c:g.tc?g.tc(p,i):g.c===C.mark?C.mark:C.ink})); }); });
  const inside=(k,m,x,y)=>{ const b=boxOf(k,x,y,m.name,m.a); return {x:x+Math.max(0,4-b[0])-Math.max(0,b[2]-W+4),y,a:m.a}; };
  (o.marks||[]).forEach(m=>{ const x=X(m.x), y=Y(m.y), k=m.kind||"note", hh=tall(k,m.name||""); if(m.dot!==false){ s.push(`<circle cx="${f1(x)}" cy="${f1(y)}" r="6" fill="${m.c||C.ink}" stroke="${C.edge}" stroke-width="1.5"/>`); place.pts.push([x,y,6]); } if(!m.name) return; const q=place.put(k,m.name,m.dot===false?[inside(k,m,x,y)]:around(x,y,0,hh,11,y1)); s.push(leadLine(q,x,y,hh,m.c||C.ink)); if(m.lead){ const b=boxOf(k,q.x,q.y,m.name,q.a), tx=X(m.lead[0]), ty=Y(m.lead[1]), beside=ty>=b[1]&&ty<=b[3], sx=beside?(tx<b[0]?b[0]-3:b[2]+3):clamp(tx,b[0]+8,b[2]-8), sy=ty>b[3]?b[3]+2:ty<b[1]?b[1]-2:q.y; s.push(`<path d="M${f1(sx)} ${f1(sy)}L${f1(tx)} ${f1(ty)}" stroke="${m.c||C.ink}" stroke-width="1.5"/><circle cx="${f1(tx)}" cy="${f1(ty)}" r="3" fill="${m.c||C.ink}"/>`); } top.push(text(k,q.x,q.y,m.name,{a:q.a,c:m.tc||m.c||C.ink})); });
  /* names inside the graph: along the line, on the side with more room */
  lines.forEach((l,li)=>{ if(own[li]||!l.name||l.where!=="in"||!l.px||!l.px.length) return; const K=l.tag?"tag":"name", ww=nameW(l), hh=nameH(l), P=l.px, list=[]; const e=P[P.length-1], box=l.note?l.name+"\n"+l.note:l.name; const spots=[1,.9,.8,.7,.6,.5,.4,.3,.2].map(t=>P[0][0]+(e[0]-P[0][0])*t), tries=l.at!=null?[X(l.at),...spots]:spots;
    tries.forEach((x,k)=>{ let j=0; P.forEach((p,i)=>{ if(Math.abs(p[0]-x)<Math.abs(P[j][0]-x)) j=i; }); const kc=l.at==null?k*.5:k?6+k*.1:0, p=P[j], i2=Math.min(P.length-1,j+3), i1=Math.max(0,j-3), sl=(P[i2][1]-P[i1][1])/((P[i2][0]-P[i1][0])||1), g=6, side=l.side; [-1,1].forEach(d=>{ if(side&&(side==="above"?-1:1)!==d) return; [0,8,18].forEach(ex=>{ list.push({x:p[0]+(sl*d<0?-1:1)*(Math.abs(sl)>.15?-6:0)*-1,y:p[1]+d*(hh/2+g+ex),a:Math.abs(sl)<=.15?"middle":sl*d>0?"end":"start",cost:kc+ex*.12+(d>0?.4:0)}); }); }); if(!side){ list.push({x:p[0]+12,y:p[1],a:"start",cost:kc+.6},{x:p[0]-12,y:p[1],a:"end",cost:kc+.8}); } });
    list.forEach(q=>{ let b=boxOf(K,q.x,q.y,box,q.a); const mv=Math.max(0,x0+8-b[0])-Math.max(0,b[2]-(x0+w-3)); if(mv&&Math.abs(mv)<b[2]-b[0]){ q.x+=mv; q.cost=(q.cost||0)+Math.abs(mv)*.02; b=boxOf(K,q.x,q.y,box,q.a); } if(b[0]<x0+4||b[2]>x0+w||b[1]<y1-4||b[3]>y0-3) q.cost=(q.cost||0)+80; }); const q=place.put(K,box,list); name(l,q.x,q.y,q.a); });
  /* handles that students can move */
  (o.guides||[]).forEach((g,i)=>{ if(!g.drag) return; const {v,p}=g._, a=v?ax.x:ax.y, mn=g.min??a.min??0, mx=g.max??a.max, hx=v?p:x0+w, hy=v?y0:p; s.push(`<path d="${v?`M${f1(p)} ${f1(y0)}V${f1(y1)}`:`M${f1(x0)} ${f1(p)}H${f1(x0+w)}`}" stroke="transparent" stroke-width="26" data-drag="${i}" style="cursor:${v?"ew":"ns"}-resize"/>`,
      `<g data-drag="${i}" tabindex="0" role="slider" aria-label="${attr(g.label||a.title)}" aria-orientation="${v?"horizontal":"vertical"}" aria-valuemin="${mn}" aria-valuemax="${mx}" aria-valuenow="${v?g.x:g.y}" style="cursor:${v?"ew":"ns"}-resize"><circle cx="${f1(hx)}" cy="${f1(hy)}" r="16" fill="transparent"/><circle cx="${f1(hx)}" cy="${f1(hy)}" r="10" fill="#40BAD2" stroke="${C.edge}" stroke-width="1.5"/><path d="${v?`M${f1(hx-4)} ${f1(hy)}l3 -3v6ZM${f1(hx+4)} ${f1(hy)}l-3 -3v6Z`:`M${f1(hx)} ${f1(hy-4)}l-3 3h6ZM${f1(hx)} ${f1(hy+4)}l-3 -3h6Z`}" fill="${C.edge}"/></g>`); });
  /* parts of the graph that students can tap */
  (o.hits||[]).forEach((t,i)=>top.push(`<rect x="${f1(X(t.x[0]))}" y="${f1(y1)}" width="${f1(X(t.x[1])-X(t.x[0]))}" height="${f1(h)}" fill="transparent" style="cursor:pointer;outline-color:${C.act}" tabindex="0" role="button" aria-pressed="${!!t.on}" aria-label="${attr(t.label)}" data-hit="${i}"/>`));
  if(o.over) top.push(o.over(box));
  return {html:svgTag(W,H,s.join("")+top.join(""),o,live),W,H,X,Y,iX,iY,x0,x1:x0+w,y0,y1}; }

/* words inside a slice or a stacked bar look exactly like the words outside: same size, weight and black, with no outline. A color that is too dark for black words
   is made lighter, only as far as it needs (contrast 4.5 to 1). Keys use the same lighter color */
const lum=n=>{ const f=v=>{ v/=255; return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4); }; return .2126*f(n[0])+.7152*f(n[1])+.0722*f(n[2]); };
const lite=c=>{ if(!/^#[0-9a-f]{6}$/i.test(c)) return c; const n=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)), mix=t=>n.map(v=>Math.round(v+(255-v)*t)); let t=0; while(t<1&&lum(mix(t))<.247) t+=.02; return "#"+mix(t).map(v=>v.toString(16).padStart(2,"0")).join(""); };
/* ================= bars =================
   bars({cats:[{name, v, c, note} or {name, parts:[{v, c, name}] from the bottom up}], y:{max, min, step, title}, unit, across, values:false, hideAxis, guide:{y, name, c}})   guide = a dashed line, such as a mean;   across = names on the left */
function bars(o,W){ const cats=o.cats.some(c=>c.parts)?o.cats.map(c=>c.c?{...c,c:lite(c.c)}:c):o.cats, s=[], top=[], y={...o.y}, tot=c=>c.parts?c.parts.reduce((t,p)=>t+p.v,0):c.v, vs=cats.map(tot), mn=y.min??Math.min(0,...vs), st=y.step||nice(Math.max(...vs,0)-mn,5), mx=y.max??Math.ceil(Math.max(...vs,0)/st-1e-9)*st, val=c=>c.label||(num(tot(c),o.digits??(String(tot(c)).includes(".")?Math.pow(10,-String(tot(c)).split(".")[1].length):1))+(o.unit||""));
  /* many bars on a narrow screen: the bars lie down, so the values stay apart */
  if(!o.across&&o.values!==false&&!cats.some(c=>c.parts)&&(W-110)/cats.length<Math.max(...cats.map(c=>wide("value",val(c))))+3) o={...o,across:1,row:32,guide:null};
  const ti=o.title?fold("title",o.title,W-16):""; let y1=(ti?18+tall("title",ti):14)+(o.guide&&o.guide.name?28:0); if(o.key) y1+=keyRow(cats.some(c=>c.parts)?o.key.map(k=>({...k,c:lite(k.c)})):o.key,12,W,y1+4,top)+4; if(ti) top.push(text("title",W/2,4+tall("title",ti)/2,ti));
  const tk=v=>y.fmt?y.fmt(v):num(v,st), ticks=range(mn,mx,st), showV=o.values!==false, base=y.title||"";
  if(o.across){ const rh=o.row||40, lw=Math.min(W*.47,Math.max(...cats.map(c=>wide("name",c.name)))+4), vw=showV?Math.max(...cats.map(c=>wide("value",val(c))))+12:10, l=lw+16, neg=mn<0, r=vw, H=y1+cats.length*rh+(o.hideAxis?8:26)+(base?28:0), w=W-l-r-(neg&&showV?0:0), X=v=>l+(v-mn)/(mx-mn)*w, yb=y1+cats.length*rh;
    if(!o.hideAxis){ let e=1; const mw=Math.max(...ticks.map(v=>wide("num",tk(v)))); while(w/(ticks.length-1)*e<mw+10) e++; const z=Math.max(0,ticks.findIndex(v=>Math.abs(v)<1e-9)); ticks.forEach((v,i)=>{ s.push(`<path d="M${f1(X(v))} ${y1}V${yb}" stroke="${C.grid}"/>`); if((((i-z)%e)+e)%e===0) top.push(text("num",X(v),yb+15,tk(v))); }); }
    cats.forEach((c,i)=>{ const cy=y1+rh*(i+.5), bh=Math.min(26,rh*.65), v=tot(c), a=X(Math.min(0,v)), b=X(Math.max(0,v)); top.push(text("name",l-10,cy,c.name,{a:"end"})); const R=Math.min(4,b-a); s.push(v<0?`<path d="M${f1(b)} ${f1(cy-bh/2)}H${f1(a+R)}q${-R} 0 ${-R} ${R}V${f1(cy+bh/2-R)}q0 ${R} ${R} ${R}H${f1(b)}Z" fill="${c.c||C.line[0]}" stroke="${C.edge}" stroke-width="1.5" stroke-linejoin="round"/>`:`<path d="M${f1(a)} ${f1(cy-bh/2)}H${f1(b-R)}q${R} 0 ${R} ${R}V${f1(cy+bh/2-R)}q0 ${R} ${-R} ${R}H${f1(a)}Z" fill="${c.c||C.line[0]}" stroke="${C.edge}" stroke-width="1.5" stroke-linejoin="round"/>`); if(showV) top.push(text("value",(v<0?X(0):b)+8,cy,val(c),{a:"start"})); });
    s.push(`<path d="M${f1(X(0))} ${y1}V${yb}" stroke="${C.axis}" stroke-width="1.75"/>`); if(base) top.push(text("axis",l+w/2,yb+(o.hideAxis?16:40),fold("axis",base,w+l)));
    return {html:svgTag(W,H,s.join("")+top.join(""),o),W,H,X}; }
  const H=heightFor(o,W), yw=o.hideAxis?0:Math.max(...ticks.map(v=>wide("num",tk(v))))+9; if(showV) y1+=mx-Math.max(...vs)<(mx-mn)*.08?14:0; const slot0=(W-40-yw)/cats.length, names=cats.map(c=>fold("name",c.name,slot0-8)), nh=Math.max(...names.map(n=>tall("name",n)))+(cats.some(c=>c.note)?18:0), xt=o.x&&o.x.title;
  const y0=H-nh-12-(xt?26:0), h=y0-y1, yt=base?fold("axis",base,h+20):"", l=(yt?tall("axis",yt)+18:12)+yw, w=W-l-12, Y=v=>y0-(v-mn)/(mx-mn)*h, slot=w/cats.length, NK=names.some(n=>wide("name",n)>slot-5)?"note":"name", bw=Math.min(o.bar||64,slot*.62);
  if(!o.hideAxis) ticks.forEach(v=>{ s.push(`<path d="M${f1(l)} ${f1(Y(v))}H${f1(l+w)}" stroke="${C.grid}"/>`); top.push(text("num",l-8,Y(v),tk(v),{a:"end"})); });
  cats.forEach((c,i)=>{ const cx=l+slot*(i+.5), x=cx-bw/2, v=tot(c);
    if(c.parts){ let a=0; c.parts.forEach((p,j)=>{ const t=Y(a+p.v), b=Y(a), last=j===c.parts.length-1; s.push(`<path d="${last?roundTop(x,t,bw,b-t,4,true):`M${f1(x)} ${f1(t)}h${f1(bw)}V${f1(b)}h${f1(-bw)}Z`}" fill="${lite(p.c||C.line[j%5])}" stroke="${C.edge}" stroke-width="1.5" stroke-linejoin="round"/>`); if(p.name&&b-t>17) top.push(text("note",cx,(t+b)/2,p.name,{c:C.ink})); a+=p.v; }); }
    else s.push(`<path d="${v>=0?roundTop(x,Y(v),bw,Y(0)-Y(v),4,true):roundTop(x,Y(0),bw,Y(v)-Y(0),4,false)}" fill="${c.c||C.line[0]}" stroke="${C.edge}" stroke-width="1.5" stroke-linejoin="round"/>`);
    if(showV){ let vy=Y(v)+(v<0?13:-12); if(o.guide){ const gy=Y(o.guide.y); if(Math.abs(vy-gy)<11) vy=gy-11; } top.push(text("value",cx,vy,val(c))); } const nm=names[i]; top.push(text(NK,cx,y0+8+tall("name",nm)/2,nm,{c:c.tc||C.ink})); if(c.note) top.push(text("note",cx,y0+8+tall("name",nm)+9,c.note)); });
  if(o.guide){ const gy=Y(o.guide.y), c=o.guide.c||"#00843C"; s.push(`<path d="M${f1(l)} ${f1(gy)}H${f1(l+w)}" stroke="${c}" stroke-width="2" stroke-dasharray="6 5"/>`); if(o.guide.name) top.push(text("name",l+w,y1-16,o.guide.name,{a:"end",c})); }
  s.push(`<path d="${o.hideAxis?"":`M${f1(l)} ${f1(y1-(showV?0:0))}V${f1(y0)}`}M${f1(l)} ${f1(Y(Math.max(mn,Math.min(0,mx))))}H${f1(l+w)}" fill="none" stroke="${C.axis}" stroke-width="1.75"/>`);
  if(yt) top.push(text("axis",10+tall("axis",yt)/2,(y1+y0)/2,yt,{rot:1})); if(xt) top.push(text("axis",l+w/2,H-14,xt));
  return {html:svgTag(W,H,s.join("")+top.join(""),o),W,H,Y}; }

/* ================= pie graphs =================
   pie({parts:[{name, v, c, tc, note, k, hi, skip, plain}], digits:1, tot})   the name and percent of each part stand beside it, so no key is needed;
   k = letters on the part; hi = marked; skip = a part that students still have to find; plain = the name already has the percent; tot = the whole */
function pie(o,W){ const parts=o.parts.map(p=>({...p,val:p.val??p.note})), sum=o.tot||parts.reduce((t,p)=>t+p.v,0), s=[], top=[], ti=o.title?fold("title",o.title,W-16):"", y1=ti?12+tall("title",ti):6, pc=p=>(p.v/sum*100).toFixed(o.digits??1)+"%";
  /* the key: "O: 88.8% (16.00 g)". When students still have to find the percent, only the value is given */
  const say=p=>p.ask?p.ask:o.noPct?p.val:pc(p)+(p.val?` (${p.val})`:""), inside=p=>p.ask?"?":o.noPct?p.val:pc(p);
  const words=room=>parts.map(p=>{ const t=`${p.name}: ${say(p)}`; return wide("name",t)<=room?t:`${p.name}:\n${say(p)}`; });
  const kw=room=>Math.max(...words(room).map(t=>wide("name",t)))+26, tight=kw(999), one=W-tight-28>=165, side=one||W-kw(0)-28>=215, ks=words(one?999:side?0:W-46), keyW=Math.max(...ks.map(t=>wide("name",t)))+26, keyH=ks.reduce((t,k)=>t+tall("name",k)+9,-9);
  const PH=Math.max((o.H||230)-20,190); let R=Math.min((PH-28)/2,((side?W-keyW-28:W)-28)/2);
  /* the place of each value inside its slice, or null when the slice is too thin */
  const spot=()=>{ let a=-Math.PI/2; return parts.map(p=>{ const b=a+p.v/sum*2*Math.PI, a0=a, m=(a+b)/2, t=inside(p); a=b; if(p.skip) return null; if(b-a0>2*Math.PI-.001) return ["name",0,0]; const fits=(k,x,y)=>{ const w=wide(k,t)/2+1.5, h=KIND[k][0]*.42; return [[-w,-h],[w,-h],[-w,h],[w,h]].every(([u,v])=>{ const X=x+u, Y=y+v, r=Math.hypot(X,Y); if(r>R-3) return false; let g=Math.atan2(Y,X); while(g<a0) g+=2*Math.PI; return g<=b; }); };
    for(const k of ["name","note"]) for(const r of [.6,.64,.68,.72,.76,.8,.84,.88,.55,.5,.45,.4]) if(fits(k,R*r*Math.cos(m),R*r*Math.sin(m))) return [k,R*r*Math.cos(m),R*r*Math.sin(m)]; return null; }); };
  /* a value outside at the right needs room before the key */
  const reach=S=>{ let a=-Math.PI/2, x=0; parts.forEach((p,i)=>{ const b=a+p.v/sum*2*Math.PI, m=(a+b)/2; a=b; if(!S[i]&&!p.skip&&Math.cos(m)>-.3) x=Math.max(x,(R+9)*Math.cos(m)+wide("name",inside(p))*(Math.cos(m)>.3?1:.5)-R-14+4); }); return side?x:0; };
  let S=spot(), more=reach(S); const extra=2*R+28+14+more+keyW-W; if(side&&extra>0){ R-=extra/2; S=spot(); more=reach(S); }
  const D=2*R+28, H=y1+(side?Math.max(D,keyH+8):D+keyH+14)+(side&&S.some((q,i)=>!q&&!parts[i].skip)?8:0), gap=side?14+more:0, x0=side?(W-D-gap-keyW)/2:0, cx=side?x0+D/2:W/2, cy=y1+(side?(H-y1-(S.some((q,i)=>!q&&!parts[i].skip)?8:0))/2:D/2); let a=-Math.PI/2; const words1=[];
  if(parts.some(p=>p.skip)) s.push(`<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(R)}" fill="#f3f6f7" stroke="${C.soft}" stroke-width="1.5" stroke-dasharray="5 4"/>`);
  parts.forEach((p,i)=>{ const b=a+p.v/sum*2*Math.PI, m=(a+b)/2, big=b-a>Math.PI?1:0, P=(t,r=R)=>`${f1(cx+r*Math.cos(t))} ${f1(cy+r*Math.sin(t))}`, c=lite(p.c||C.line[i%5]), all=b-a>2*Math.PI-.001;
    if(!p.skip) s.push(all?`<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(R)}" fill="${c}" stroke="${C.edge}" stroke-width="1.5"/>`:`<path d="M${f1(cx)} ${f1(cy)}L${P(a)}A${f1(R)} ${f1(R)} 0 ${big} 1 ${P(b)}Z" fill="${c}" stroke="${C.edge}" stroke-width="1.5" stroke-linejoin="round"${p.cls?` class="${p.cls}"`:""}/>`);
    if(p.hi&&!all) top.push(`<path d="M${P(a,R+4)}A${f1(R+4)} ${f1(R+4)} 0 ${big} 1 ${P(b,R+4)}" fill="none" stroke="${C.mark}" stroke-width="4" stroke-linecap="round"/>`);
    words1.push([inside(p),a,b,m,all,c,p]); a=b; });
  /* the value stands in its slice. In a slice that is too thin for it, it stands just outside */
  /* every value in one pie has the same size */ const size=S.some(q=>q&&q[0]==="note")?"note":"name";
  words1.forEach(([t,a,b,m,all,c,p],i)=>{ if(p.skip) return; const q=S[i];
    if(q) top.push(text(size,cx+q[1],cy+q[2],t,{c:C.ink})); else { const ex=cx+(R+9)*Math.cos(m), ey=cy+(R+12)*Math.sin(m), an=Math.cos(m)>.3?"start":Math.cos(m)<-.3?"end":"middle"; top.push(text(size,ex,ey,t,{a:an,c:C.ink})); } });
  let y=side?cy-keyH/2:y1+D+6; const kx=side?x0+D+gap:Math.max(8,(W-keyW)/2); ks.forEach((t,i)=>{ const p=parts[i], hh=tall("name",t), yy=y+9.6; s.push(`<rect x="${f1(kx)}" y="${f1(yy-8)}" width="16" height="16" rx="3" fill="${p.skip?"#f3f6f7":lite(p.c||C.line[i%5])}" stroke="${p.skip?C.soft:C.edge}" stroke-width="1.5"/>`); top.push(text("name",kx+26,y+hh/2,t,{a:"start"})); y+=hh+9; });
  if(ti) top.push(text("title",W/2,4+tall("title",ti)/2,ti)); return {html:svgTag(W,H,s.join("")+top.join(""),o),W,H}; }

/* one shade of blue, red, orange, purple and green on every graph. own:true keeps other shades, for colors that match the atoms or particles beside the graph */
const SAME={"#0070c0":0,"#1c6dd0":0,"#2f6fb5":0,"#e00000":1,"#c92a2a":1,"#e03131":1,"#7048e8":3,"#7048a8":3,"#6b3fa0":3,"#00b050":2,"#f28c28":4,"#e07b00":4,"#c05600":4,"#c55a11":4,"#d9480f":4,"#a85500":4,"#a04a00":4};
const shade=c=>{ if(typeof c!=="string") return c; const k=SAME[c.slice(0,7).toLowerCase()]; return k!=null&&/^#(\w{6}|\w{8})$/.test(c)?C.line[k]+c.slice(7):c; };
const tidy=v=>Array.isArray(v)?v.map(x=>x&&typeof x==="object"&&!Array.isArray(x)?tidy(x):x):Object.fromEntries(Object.entries(v).map(([k,x])=>[k,/^(c|c2|tc|nc)$/.test(k)?typeof x==="function"?(...a)=>shade(x(...a)):shade(x):x]));
const same=o=>{ if(o.own) return o; const n={...o}; ["lines","points","bands","areas","guides","marks","key","cats"].forEach(k=>{ if(Array.isArray(o[k])) n[k]=tidy(o[k]); }); if(o.guide) n.guide=tidy(o.guide); return n; };
const draw=(o,W)=>o._pie?pie(o,W):o._bars?bars(same(o),W):graph(same(o),W);
const P=A.PLOT={ C, bars:o=>({W:460,H:300,...o,_bars:1}), pie:o=>({W:440,H:230,...o,_pie:1}), svg:(o,W)=>draw(o,W||o.W||520).html, nice, num, pow };

/* the same words and numbers for scale.js */
P._={text,wide,tall,boxOf,f1,clamp,attr,esc,num,range,places,fold,C,FONT};

/* ---------- on a page: true size at every width, handles, points to pick ---------- */
const seen=new WeakMap(), RO=window.ResizeObserver?new ResizeObserver(es=>es.forEach(e=>{ const m=seen.get(e.target); if(m&&Math.abs(e.contentRect.width-m.w)>1) m.paint(); })):null;
P.mount=(el,opt)=>{ const old=seen.get(el); if(old) return old.api.set(opt,true); let o={...opt}, G=null, held=null, queued=0; const m={w:0,paint};
  function paint(){ m.w=el.clientWidth; const W=Math.min(o.W||520,m.w||o.W||520); if(W<120) return; const f=el.contains(document.activeElement)?document.activeElement.getAttribute("data-drag")||null:null, pk=el.contains(document.activeElement)?document.activeElement.getAttribute("data-pick"):null; G=draw(o,W); el.innerHTML=G.html; api.X=G.X; api.Y=G.Y; api.iX=G.iX; api.iY=G.iY; api.G=G; const n=f!=null?el.querySelector(`g[data-drag="${f}"]`):pk!=null?el.querySelector(`[data-pick="${pk}"]`):null; if(n) n.focus({preventScroll:true}); }
  const api={ get o(){ return o; }, set(ch,all){ o=all?{...ch}:{...o,...ch}; if(held){ if(!queued) queued=requestAnimationFrame(()=>{ queued=0; paint(); }); } else paint(); return api; } }; m.api=api;
  const move=(i,v)=>{ const g=o.guides[i], k=g.x!=null?"x":"y", a=o[k], st=g.step||1, n=+(Math.round(clamp(v,g.min??a.min??0,g.max??a.max)/st)*st).toPrecision(10); if(n===g[k]) return; g[k]=n; g.drag(n); api.set({}); };
  el.addEventListener("pointerdown",e=>{ const t=e.target.closest("[data-drag]"); if(!t) return; held=+t.dataset.drag; e.preventDefault(); const g=o.guides[held], on=ev=>{ const b=el.querySelector("svg").getBoundingClientRect(), r=G.W/b.width; move(held,g.x!=null?G.iX((ev.clientX-b.left)*r):G.iY((ev.clientY-b.top)*r)); }, off=()=>{ held=null; window.removeEventListener("pointermove",on); window.removeEventListener("pointerup",off); window.removeEventListener("pointercancel",off); }; window.addEventListener("pointermove",on); window.addEventListener("pointerup",off); window.addEventListener("pointercancel",off); const h=el.querySelector(`g[data-drag="${held}"]`); if(h) h.focus({preventScroll:true}); });
  el.addEventListener("keydown",e=>{ const t=e.target.closest&&e.target.closest("[data-drag]"); if(t){ const i=+t.dataset.drag, g=o.guides[i], k=g.x!=null?"x":"y", d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:10,PageDown:-10}[e.key]; if(d){ e.preventDefault(); move(i,g[k]+d*(g.step||1)); } } else if((e.key==="Enter"||e.key===" ")&&e.target.dataset&&e.target.dataset.pick){ e.preventDefault(); pick(e.target); } });
  const pick=(t,e)=>{ const [g,i]=e&&P.near(el,e)||t.dataset.pick.split(",").map(Number); o.points[g].on=i; o.points[g].pick(i); api.set({}); };
  const tap=(t,key)=>{ const i=+t.dataset.hit; o.onHit&&o.onHit(i); const n=el.querySelector(`[data-hit="${i}"]`); if(n){ /* the ring is only for the keyboard */ if(!key) n.style.outline="none"; n.focus({preventScroll:true}); } };
  el.addEventListener("click",e=>{ const d=e.target.dataset||{}; if(d.pick) pick(e.target,e); else if(d.hit) tap(e.target); });
  el.addEventListener("keydown",e=>{ if((e.key==="Enter"||e.key===" ")&&e.target.dataset&&e.target.dataset.hit){ e.preventDefault(); tap(e.target,true); } });
  el.style.touchAction=(o.guides||[]).some(g=>g.drag)?"pan-y":""; seen.set(el,m); if(RO) RO.observe(el); paint(); if(document.fonts&&document.fonts.status!=="loaded") document.fonts.ready.then(paint); return api; };
/* graphs in text: <as-plot data-n="7"> mounts itself when it reaches the page */
const wait=new Map(); let count=0;
P.html=o=>{ const n=++count; wait.set(n,o); if(wait.size>300) wait.delete(wait.keys().next().value); return `<as-plot data-n="${n}" style="display:block;width:100%">${draw(o,o.W||520).html}</as-plot>`; };
if(window.customElements&&!customElements.get("as-plot")) customElements.define("as-plot",class extends HTMLElement{ connectedCallback(){ const n=+this.dataset.n, o=wait.get(n); if(o&&!this.plot){ wait.delete(n); this.plot=P.mount(this,o); } } });
P.of=el=>{ const m=seen.get(el); if(m) return m.api; const n=el.querySelector("as-plot"); return n&&n.plot||null; };
/* [group, point] of the point nearest to the pointer: the areas that react to a tap overlap where points are crowded */
P.near=(el,e)=>{ let best=null; el.querySelectorAll("[data-pick]").forEach(c=>{ const b=c.getBoundingClientRect(), d=Math.hypot(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2); if(!best||d<best.d-.01) best={d,k:c.dataset.pick}; }); return best&&best.k.split(",").map(Number); };
P.at=(el,e,room=6)=>{ const a=P.of(el), v=el.querySelector("svg"); if(!a||!a.G||!v) return null; const b=v.getBoundingClientRect(), g=a.G, k=g.W/b.width, x=(e.clientX-b.left)*k, y=(e.clientY-b.top)*k; if(x<g.x0-room||x>g.x1+room||y<g.y1-room||y>g.y0+room) return null; return [g.iX(clamp(x,g.x0,g.x1)),g.iY(clamp(y,g.y1,g.y0))]; };
})();
