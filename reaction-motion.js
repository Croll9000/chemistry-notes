/* reaction-motion.js: animations of organic reactions. Load after organic-steps.js.
   The groups of atoms that stay together move as one piece. First the old bonds turn red and fade, then the pieces travel around one another, then the new
   bonds grow in green. No bond is ever stretched across the picture.
   O.RX.Player(host, rx, {noArrows})   the player in Watch …, the simulators and the Reaction Lab
   O.blocks(host, {pieces:{id:{t:"acid", c:"teal"}}, states:[{m:[{p:["acid","-","oh"], cap:"organic acid"}], text}], how})
     a simple model of a reaction, in which each group is a block. "-", "=" and "≡" are the bonds between blocks, and "." puts two ions next to each other. at:"C" draws an atom as a ball.
     A molecule of balls can also have a shape: {xy:{c:[0,0],h1:[-60,0]}, ln:[["c","h1",1]], cap} */
(function(){ const A=window.AS, O=A&&A.ORG, RX=O&&O.RX; if(!RX||!O.draw) return;
const {flow,drawRX,plusSVG,gapA}=O.draw, INK="#1b2328", RED="#C40000", GREEN="#00843C", GRAY="#5f6b72";
const F=n=>(+n).toFixed(1), key=(a,b)=>a<b?a+"_"+b:b+"_"+a, cl=x=>Math.max(0,Math.min(1,x)), ez=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2, OFF={1:[0],2:[-3.8,3.8],3:[-6,0,6]}, mix=(a,b,u)=>a+(b-a)*u;
/* when each thing happens, as parts of one step: bonds turn red, fade, pieces travel, new bonds grow */
const when=t=>({red:cl(t/.12),gone:cl((t-.14)/.13),go:cl((t-.27)/.47),grow:cl((t-.76)/.17)});

/* ---------- how the pieces travel ----------
   Each piece = {a:[[x,y]] at the start, b:[[x,y]] at the end, r}. A piece can go straight, or over or under the others, and early or late. The choice keeps the pieces apart. */
const WIN=[[0,1],[0,.62],[.38,1]], HOP=[0,46,-46,84,-84,124,-124];
/* a piece that ends up turned around rotates on the way, so it keeps its shape. m, n = its middle at the start and at the end, th = the turn */
const mid=L=>[0,1].map(k=>L.reduce((s,q)=>s+q[k],0)/L.length), turn=([x,y],c,s)=>[x*c-y*s,x*s+y*c];
const angle=(a,b)=>{ const m=mid(a), n=mid(b); let c=0, s=0; a.forEach((q,i)=>{ const x=q[0]-m[0], y=q[1]-m[1], X=b[i][0]-n[0], Y=b[i][1]-n[1]; c+=x*X+y*Y; s+=x*Y-y*X; }); const t=Math.hypot(c,s)<1?0:Math.atan2(s,c); return Math.abs(t)<.12?0:t; };
const spot=(p,u,w,h)=>{ const v=cl((u-w[0])/(w[1]-w[0])), e=ez(v), y=h*Math.pow(Math.sin(Math.PI*v),.6)||0;
  if(!p.th) return p.a.map((q,i)=>[mix(q[0],p.b[i][0],e),mix(q[1],p.b[i][1],e)+y]);
  const m=p.m=p.m||mid(p.a), n=p.n=p.n||mid(p.b), c1=Math.cos(p.th*e), s1=Math.sin(p.th*e), C=Math.cos(p.th), S=Math.sin(p.th), X=mix(m[0],n[0],e), Y=mix(m[1],n[1],e)+y;
  return p.a.map((q,i)=>{ const d=[q[0]-m[0],q[1]-m[1]], f=turn(d,C,S), k=[p.b[i][0]-n[0]-f[0],p.b[i][1]-n[1]-f[1]], g=turn([d[0],d[1]],c1,s1), r=turn(k,Math.cos(p.th*(e-1)),Math.sin(p.th*(e-1))); return [X+g[0]+r[0]*e,Y+g[1]+r[1]*e]; }); };
function plan(P){ const T=[...Array(13)].map((_,i)=>(i+1)/14), still=p=>p.a.every((q,i)=>Math.hypot(q[0]-p.b[i][0],q[1]-p.b[i][1])<3);
  P.forEach(p=>{ p.w=WIN[0]; p.h=0; p.still=still(p); p.path=T.map(u=>spot(p,u,p.w,p.h)); });
  const need=(p,q)=>p.a.map((x,i)=>q.a.map((y,j)=>Math.min(p.r+q.r,.92*Math.hypot(x[0]-y[0],x[1]-y[1]),.92*Math.hypot(p.b[i][0]-q.b[j][0],p.b[i][1]-q.b[j][1])))), N=P.map(p=>P.map(q=>p===q?null:need(p,q)));
  const cost=(i,path,h,w)=>{ let c=Math.abs(h)*.12+(w?2:0); P.forEach((q,j)=>{ if(j===i) return; const n=N[i][j]; path.forEach((pt,k)=>pt.forEach((x,m)=>{ const Q=q.path[k]; for(let z=0;z<Q.length;z++){ const d=n[m][z]-Math.hypot(x[0]-Q[z][0],x[1]-Q[z][1]); if(d>0) c+=d; } })); }); return c; };
  const order=P.map((p,i)=>i).filter(i=>!P[i].still).sort((i,j)=>P[i].a.length-P[j].a.length);
  for(let r=0;r<3;r++) order.forEach(i=>{ const p=P[i]; let best=1e9, B=null; HOP.forEach(h=>WIN.forEach((w,wi)=>{ const path=T.map(u=>spot(p,u,w,h)), c=cost(i,path,h,wi); if(c<best-.01){ best=c; B=[h,w,path]; } })); [p.h,p.w,p.path]=B; });
  return P; }

/* ---------- the strip and the list of steps under a picture ---------- */
const REST=1.4;
function strip(host,N,SEG,texts,o,show){ let P=null, said=""; const $=q=>host.querySelector(`[data-r="${q}"]`), L=$("dots");
  L.innerHTML=texts.map((x,i)=>`<li data-k="${i+1}"><button type="button">${N>1||!o.plain?`<b>Step ${i+1}${N>1?" of "+N:""}.</b> `:""}${(x||(i+1===N?"The products form.":"")).replace(/^Step \d+\s*\(([^)]*)\):\s*/,"($1) ")}</button></li>`).join(""); A.$$("li",L).forEach(li=>li.querySelector("button").addEventListener("click",()=>{ if(P) P.seek((+li.dataset.k-1)*SEG); }));
  const at=T=>{ const k=Math.min(N,Math.floor(T/SEG+1e-6)), r=T-k*SEG, t=k>=N||r<=REST?0:Math.min(.9999,(r-REST)/(SEG-REST)); show(k,t); const act=k>=N?N+1:k+1; A.$$("li",L).forEach(li=>{ const i=+li.dataset.k; li.className=i===act?"now":i<act?"done":""; });
    const h=act>N?"<b>Done:</b> these are the products.":t>0?`<b>Step ${act} of ${N}</b> is playing.`:`<b>Step ${act} of ${N} is next.</b>${o.arrows?" The curved arrows show what will happen.":""}`; if(h!==said){ said=h; $("where").innerHTML=h; } };
  const stage=host.querySelector(".rx-stage"); stage.style.cursor="pointer"; stage.addEventListener("click",()=>P&&P.el.querySelector(".mv-play").click());
  A.BTN.player({host:$("bar"),length:N*SEG+2,rest:REST,stages:[...Array(N)].map((_,i)=>[i*SEG,"Step "+(i+1)]).concat([[N*SEG,"Products"]]),speeds:{Slow:.6,Normal:1,Fast:2},show:at,begin:!!o.begin,look:stage},p=>{ P=p; });
  at(0); return {stop(){ if(P) P.pause(); }}; }
const shell=(W,H,k,label)=>`<div class="rx-stage rm-stage"><svg viewBox="0 0 ${F(W)} ${F(H)}" width="${Math.round(W*k)}" style="max-width:100%;height:auto;display:block" role="img" aria-label="${label}"></svg></div><div data-r="bar"></div><div class="rx-where" data-r="where"></div><ol class="rx-steplist" data-r="dots"></ol>`;

/* ---------- structural formulas ---------- */
const TINT=["#D3EDF4","#FCE3AE","#E3D8F5","#D8EED9","#FAD9D3","#E3E7EA"], ATOM={C:"#D2F0DC",O:"#FBD3D3",H:"#D8E9F7"};
const seg=(p,q,a,b,k,c,w,op,g=1)=>{ const dx=q[0]-p[0], dy=q[1]-p[1], d=Math.hypot(dx,dy)||1, ux=dx/d, uy=dy/d; let x1=p[0]+ux*a-uy*k, y1=p[1]+uy*a+ux*k, x2=q[0]-ux*b-uy*k, y2=q[1]-uy*b+ux*k; if(g<1){ const mx=(x1+x2)/2, my=(y1+y2)/2; x1=mix(mx,x1,g); y1=mix(my,y1,g); x2=mix(mx,x2,g); y2=mix(my,y2,g); } return `<line x1="${F(x1)}" y1="${F(y1)}" x2="${F(x2)}" y2="${F(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${F(op*10)/10}"/>`; };
const bondsOf=g=>new Map(g.bonds.map(b=>[key(b.a,b.b),b]));
/* what changes between two states, and the pieces that stay whole */
function change(g0,g1){ const b0=bondsOf(g0), b1=bondsOf(g1), L=[...new Set([...b0.keys(),...b1.keys()])].map(k=>{ const b=b0.get(k)||b1.get(k); return {a:b.a,b:b.b,o0:(b0.get(k)||{o:0}).o,o1:(b1.get(k)||{o:0}).o}; });
  const own=new Map(g0.atoms.map(a=>[a.id,a.id])), root=i=>own.get(i)===i?i:root(own.get(i)); L.forEach(b=>{ if(b.o0&&b.o1&&own.has(b.a)&&own.has(b.b)) own.set(root(b.a),root(b.b)); });
  const M=new Map(); g0.atoms.forEach(a=>{ const r=root(a.id); if(!M.has(r)) M.set(r,[]); M.get(r).push(a.id); }); const moved=new Set(L.filter(b=>b.o0!==b.o1).flatMap(b=>[b.a,b.b])), P=[...M.values()].map(ids=>({ids,on:ids.some(i=>moved.has(i))})).sort((x,y)=>y.ids.length-x.ids.length);
  const act=P.filter(p=>p.on), each=act.length>6; let n=0; act.forEach(p=>{ p.c=each&&p.ids.length===1?ATOM[RX.el(g0,p.ids[0])]||"#EFE3F7":TINT[n++%TINT.length]; }); return {L,P}; }
/* SN2: the nucleophile comes in on the side opposite the leaving group, and the other three groups swing over to the far side */
function back(st,lays){ const g0=st[0].g, g1=st[1].g, C=change(g0,g1).L, br=C.find(b=>b.o0&&!b.o1), fm=C.find(b=>!b.o0&&b.o1); if(!br||!fm) return false; const c=[br.a,br.b].find(i=>i===fm.a||i===fm.b), x=br.a===c?br.b:br.a, n=fm.a===c?fm.b:fm.a; if(c==null||RX.el(g0,c)!=="C") return false;
  const r=RX.nb(g0,c).filter(i=>i!==x), R=r.find(i=>RX.el(g0,i)==="C"), hs=r.filter(i=>i!==R); if(!R||hs.length!==2) return false; const U=46, P0=lays[0].pos, side=new Set([R]), go=[R]; while(go.length) RX.nb(g0,go.pop()).forEach(i=>{ if(i!==c&&!side.has(i)){ side.add(i); go.push(i); } });
  /* the carbon chain points up */ const q=P0[c], away=Math.atan2(P0[R][1]-q[1],P0[R][0]-q[0]), up=[...side].map(i=>[i,turn([P0[i][0]-q[0],P0[i][1]-q[1]],Math.cos(-Math.PI/2-away),Math.sin(-Math.PI/2-away))]), hiY=Math.min(...up.map(z=>z[1][1])), cx=200, cy=34-hiY, nh=RX.nb(g0,n)[0], loose=g0.atoms.map(a=>a.id).filter(i=>![c,x,n,nh,...hs].includes(i)&&!side.has(i));
  const put=(l,m,O,X,plus)=>{ l.pos={[c]:[cx,cy],[x]:X,[n]:O}; if(nh!=null) l.pos[nh]=[O[0]-34,O[1]]; up.forEach(([i,z])=>{ l.pos[i]=[cx+z[0]+m*11*(-z[1]/U),cy+z[1]]; }); l.pos[hs[0]]=[cx+m*30,cy+24]; l.pos[hs[1]]=[cx+m*6,cy+38]; loose.forEach((i,k)=>{ l.pos[i]=[410+k*60,cy]; }); l.plus=plus.concat(loose.map((_,k)=>[380+k*60,cy])); l.W=loose.length?440:380; l.H=cy+66; };
  put(lays[0],-1,[cx-140,cy],[cx+U,cy],[[cx-84,cy]]); put(lays[1],1,[cx-U,cy],[cx+126,cy],[[cx+84,cy]]); return true; }
RX.Player=function(host,rx,o={}){ const st=rx.states, N=st.length-1, cw=Math.max(270,(host.clientWidth||760)-6), lim=cw/(cw<560?1:1.45), arrows=!o.noArrows;
  const lays=st.map(s=>flow(s.g,lim,{far:arrows,pad:cw<560?22:34,top:arrows?22:4,bot:arrows?22:4})), sn2=/SN2/.test(rx.type||"")&&N===1&&back(st,lays), W=Math.max(...lays.map(l=>l.W),sn2?0:Math.min(lim,360)), H0=Math.max(...lays.map(l=>l.H));
  if(!sn2) lays.forEach(l=>{ const dx=(W-l.W)/2, dy=(H0-l.H)/2; Object.keys(l.pos).forEach(i=>{ l.pos[i]=[l.pos[i][0]+dx,l.pos[i][1]+dy]; }); l.plus=l.plus.map(([x,y])=>[x+dx,y+dy]); });
  const CH=[]; for(let i=0;i<N;i++){ const g1=st[i+1].g, p0=lays[i].pos, p1=lays[i+1].pos, C=change(st[i].g,g1); CH.push(C);
    /* turn a product around when its pieces then keep the direction they had */
    const mean=(P,ids)=>[0,1].map(k=>ids.reduce((s,q)=>s+P[q][k],0)/ids.length);
    if(!sn2) RX.frags(g1).forEach(ids=>{ const xs=ids.map(q=>p1[q][0]), ys=ids.map(q=>p1[q][1]), cx=Math.min(...xs)+Math.max(...xs), cy=Math.min(...ys)+Math.max(...ys), parts=C.P.map(p=>p.ids.filter(q=>ids.includes(q)&&p0[q])).filter(p=>p.length>1); if(!parts.length) return;
      const err=(fx,fy)=>parts.reduce((s,p)=>{ const Q={}; p.forEach(q=>{ Q[q]=[fx?cx-p1[q][0]:p1[q][0],fy?cy-p1[q][1]:p1[q][1]]; }); const a=mean(p0,p), b=mean(Q,p); return s+p.reduce((t,q)=>t+Math.hypot(p0[q][0]-a[0]-Q[q][0]+b[0],p0[q][1]-a[1]-Q[q][1]+b[1]),0); },0), e0=err(0,0); let best=[e0,0,0]; [[1,0],[0,1],[1,1]].forEach(([x,y])=>{ const e=err(x,y); if(e<best[0]-1&&e<.6*e0) best=[e,x,y]; });
      if(best[1]||best[2]) ids.forEach(q=>{ p1[q]=[best[1]?cx-p1[q][0]:p1[q][0],best[2]?cy-p1[q][1]:p1[q][1]]; }); });
    /* the turn of each piece, from its heavier atoms. The hydrogens of one atom then trade places when that shortens their way */
    C.P.forEach(p=>{ const hv=p.ids.filter(q=>p1[q]&&RX.el(st[i].g,q)!=="H"); p.th=!sn2&&hv.length>1?angle(hv.map(q=>p0[q]),hv.map(q=>p1[q])):0; p.ids.forEach(q=>{ const a=RX.at(g1,q); if(!a||a.el==="H") return; const hs=RX.Hs(g1,q).filter(h=>p.ids.includes(h)&&p0[h]); if(!hs.length) return;
      if(hs.length>1&&!sn2){ const c=Math.cos(p.th), s=Math.sin(p.th), to=hs.map(h=>p1[h]), pairs=[]; hs.forEach(h=>{ const d=turn([p0[h][0]-p0[q][0],p0[h][1]-p0[q][1]],c,s); to.forEach((z,k)=>pairs.push([Math.hypot(p1[q][0]+d[0]-z[0],p1[q][1]+d[1]-z[1]),h,k])); }); pairs.sort((x,y)=>x[0]-y[0]); const uh=new Set(), us=new Set(); pairs.forEach(([,h,k])=>{ if(!uh.has(h)&&!us.has(k)){ uh.add(h); us.add(k); p1[h]=to[k]; } }); } });
      if(!sn2&&hv.length===1&&p.ids.length===2) p.th=angle(p.ids.map(q=>p0[q]),p.ids.map(q=>p1[q]||p0[q])); });
    C.P.forEach(p=>{ p.a=p.ids.map(q=>p0[q]); p.b=p.ids.map(q=>p1[q]||p0[q]); p.r=15; }); plan(C.P); }
  /* room for the pieces that go over or under */
  let up=14, dn=H0-14; CH.forEach(C=>C.P.forEach(p=>p.path.forEach(q=>q.forEach(([,y])=>{ up=Math.min(up,y-22); dn=Math.max(dn,y+22); })))); const y0=Math.min(0,up), H=Math.max(H0,dn)-y0, k=Math.min(1.75,cw/W,430/H>1?430/H:1);
  host.innerHTML=shell(W,H,k,"Animated reaction"); const svg=host.querySelector("svg"); svg.setAttribute("viewBox",`0 ${F(y0)} ${F(W)} ${F(H)}`);
  function show(i,t){ const end=i>=N, C=CH[end?N-1:i], s0=st[i], s1=st[Math.min(N,i+1)], w=when(end?0:t), P={}, still=!end&&t<=0;
    if(!C){ svg.innerHTML=drawRX(s0.g,lays[i].pos,{allLP:arrows})+plusSVG(lays[i]); return; }
    if(end||still) Object.assign(P,lays[i].pos); else C.P.forEach(p=>spot(p,w.go,p.w,p.h).forEach((q,j)=>{ P[p.ids[j]]=q; }));
    let s=""; const own=new Map(); C.P.forEach(p=>p.ids.forEach(q=>own.set(q,p)));
    C.P.filter(p=>p.on).forEach(p=>{ C.L.forEach(b=>{ if(b.o0&&b.o1&&own.get(b.a)===p&&P[b.a]&&P[b.b]) s+=`<line x1="${F(P[b.a][0])}" y1="${F(P[b.a][1])}" x2="${F(P[b.b][0])}" y2="${F(P[b.b][1])}" stroke="${p.c}" stroke-width="29" stroke-linecap="round"/>`; }); p.ids.forEach(q=>{ if(P[q]) s+=`<circle cx="${F(P[q][0])}" cy="${F(P[q][1])}" r="15.5" fill="${p.c}"/>`; }); });
    const g=end||still?s0.g:w.grow>.5?s1.g:w.gone<1?s0.g:C.half=C.half||(()=>{ /* the bonds are gone: an atom that only loses a bond already has its new charge and lone pair */ const f=new Set(C.L.filter(b=>b.o1>b.o0).flatMap(b=>[b.a,b.b])), l=new Set(C.L.filter(b=>b.o1<b.o0).flatMap(b=>[b.a,b.b]).filter(i=>!f.has(i))); return {atoms:s0.g.atoms.map(a=>l.has(a.id)&&s1.g.atoms.find(z=>z.id===a.id)||a),bonds:C.L.map(b=>({a:b.a,b:b.b,o:Math.min(b.o0,b.o1)})).filter(b=>b.o)}; })(), prev=i>0?CH[i-1]:null, fresh=new Set(prev&&(still||end)?prev.L.filter(b=>b.o1>b.o0).map(b=>key(b.a,b.b)):[]), hide={};
    C.L.forEach(b=>{ const p=P[b.a], q=P[b.b]; if(!p||!q) return; const ga=gapA(RX.at(s0.g,b.a)||{}), gb=gapA(RX.at(s0.g,b.b)||{}), o0=b.o0, o1=b.o1, line=(k,c,op,gr)=>{ s+=seg(p,q,ga,gb,k,c,c===INK?2.4:3.2,op,gr); };
      if(end||still||o0===o1){ const n=end?o1:o0, f=end?(b.o1>b.o0?n-b.o0:0):0; for(let j=0;j<n;j++) line(OFF[n][j],j<f||(!end&&fresh.has(key(b.a,b.b))&&j===0)?GREEN:INK,1); return; }
      if(o0>o1) for(let j=0;j<o0;j++) j<o0-o1?(w.gone<1&&line(OFF[o0][j],w.red>.3?RED:INK,1-w.gone)):line(mix(OFF[o0][j],OFF[o1][j-o0+o1],w.gone),INK,1);
      else { for(let j=0;j<o1;j++) j<o1-o0?(w.grow>0&&line(OFF[o1][j],GREEN,1,w.grow)):line(mix(OFF[o0][j-o1+o0],OFF[o1][j],w.grow),INK,1); } });
    const op={}; g.bonds.forEach(b=>{ op[key(b.a,b.b)]=0; }); s+=drawRX(g,P,{op,allLP:arrows,lpG:g,arrows:arrows&&still?(s0.arrows||[]):[]});
    const pl=(l,a)=>a>0?`<g opacity="${F(a)}">${plusSVG(l)}</g>`:""; s+=end||still?plusSVG(lays[i]):pl(lays[i],1-w.gone)+pl(lays[i+1],w.grow); svg.innerHTML=s; }
  host.insertAdjacentHTML("beforeend",`<p class="rm-note">${arrows?"In many real steps, bonds break and form at the same time.":"This is a model."} Here, the old bonds break first and the new bonds form last, so each change is easier to see.</p>`);
  return strip(host,N,REST+(o.dur||5.2),st.slice(1).map(x=>x.text),{arrows},show); };

/* ---------- a simple model made of blocks ---------- */
const COL={teal:["#BDE6EF","#1f8fa8"],gold:["#FCDD98","#B7791F"],violet:["#DCCDF3","#7030A0"],green:["#C3E6C8","#00843C"],red:["#F8C6BF","#C40000"],gray:["#DDE2E6","#5f6b72"],white:["#FFFFFF","#5f6b72"]};
/* the color of each element in the style guide */ const BALL={C:["#00B050","#fff"],O:["#E00000","#fff"],H:["#0070C0","#fff"],N:["#FFC400",INK],Cl:["#FF8BBB",INK],Br:["#8E0049","#fff"]};
const tsp=t=>t.replace(/<sub>(.*?)<\/sub>/g,'<tspan font-size=".72em" dy=".28em">$1</tspan><tspan dy="-.2em">\u200b</tspan>').replace(/<sup>(.*?)<\/sup>/g,'<tspan font-size=".72em" dy="-.4em">$1</tspan><tspan dy=".29em">\u200b</tspan>'), len=t=>t.replace(/<[^>]+>/g,"").length;
O.blocks=function(host,o){ const Q=o.pieces, ids=Object.keys(Q), N=o.states.length-1; ids.forEach(i=>{ const q=Q[i]; q.t=q.t==null?(q.at||i):q.t; q.w=q.w||(q.at?50:Math.max(54,len(q.t)*10.4+26)); q.hh=q.at?50:q.hh||54; });
  host.innerHTML=o.bare?`<div data-r="pl"></div>`:`<div class="lab-b">${o.how?`<p class="how">${o.how}</p>`:""}<div data-r="pl"></div></div>`; const box=host.querySelector('[data-r="pl"]'), cw=Math.max(270,(box.clientWidth||host.clientWidth||760)-6), lim=cw/(cw<560?1:1.3), GAP=20, PL=58;
  const lay=S=>{ const rows=[]; let row=null; S.m.forEach(m=>{ const seq=[], ln=[]; if(m.xy) seq.push(...Object.keys(m.xy)); else m.p.forEach(x=>{ if(/^[-=≡.]$/.test(x)) ln[seq.length-1]=x==="-"?1:x==="="?2:x==="."?0:3; else seq.push(x); }); const xs=m.xy&&seq.map(q=>m.xy[q][0]), w=m.xy?Math.max(...xs)-Math.min(...xs)+50:seq.reduce((s,x)=>s+Q[x].w,0)+GAP*(seq.length-1), cw1=m.cap?len(m.cap)*7.9:0, W=Math.max(w,cw1); const it={m,seq,ln,w,W}; if(!row||row.w+PL+W>lim-24){ row={w:W,L:[it]}; rows.push(row); } else { row.w+=PL+W; row.L.push(it); } });
    const at={}, bonds=[], caps=[], plus=[]; let y=18; const HH=Math.max(...S.m.map(m=>{ if(!m.xy) return Math.max(...m.p.filter(x=>Q[x]).map(x=>Q[x].hh)); const v=Object.values(m.xy).map(z=>z[1]); return Math.max(...v)-Math.min(...v)+50; })); const Wd=Math.max(...rows.map((r,i)=>r.w+(i<rows.length-1?44:0)))+24;
    rows.forEach((r,ri)=>{ let x=(Wd-r.w)/2; r.L.forEach((it,i)=>{ if(i) plus.push([x-PL/2,y+HH/2]); let z=x+(it.W-it.w)/2; if(it.m.xy){ const V=Object.values(it.m.xy), x0=Math.min(...V.map(v=>v[0])), y0=(Math.min(...V.map(v=>v[1]))+Math.max(...V.map(v=>v[1])))/2; it.seq.forEach(id=>{ const [u,v]=it.m.xy[id]; at[id]=[z+25+u-x0,y+HH/2+v-y0]; }); (it.m.ln||[]).forEach(b=>bonds.push(b)); } else it.seq.forEach((id,j)=>{ at[id]=[z+Q[id].w/2,y+HH/2]; if(j&&it.ln[j-1]) bonds.push([it.seq[j-1],id,it.ln[j-1]]); z+=Q[id].w+GAP; }); if(it.m.cap) caps.push([x+it.W/2,y+HH+24,it.m.cap]); x+=it.W+PL; }); if(ri<rows.length-1) plus.push([Math.min(Wd-10,x-PL+22),y+HH/2]); y+=HH+52; });
    return {at,bonds,caps,plus,W:Wd,H:y-8}; };
  const L=o.states.map(lay), W=Math.max(...L.map(l=>l.W)), H0=Math.max(...L.map(l=>l.H)); L.forEach(l=>{ const dx=(W-l.W)/2, dy=(H0-l.H)/2, mv=p=>{ p[0]+=dx; p[1]+=dy; }; Object.values(l.at).forEach(mv); l.caps.forEach(mv); l.plus.forEach(mv); });
  const pts=(id,c)=>{ const w=Q[id].w, n=Math.max(1,Math.round(w/36)); return [...Array(n)].map((_,j)=>[c[0]-w/2+w*(j+.5)/n,c[1]]); };
  const ST=[]; for(let i=0;i<N;i++){ const A0=L[i], A1=L[i+1], K=l=>new Map(l.bonds.map(([a,b,n])=>[key(a,b),{a,b,n}])), k0=K(A0), k1=K(A1); const ch=[...new Set([...k0.keys(),...k1.keys()])].map(k=>{ const b=k0.get(k)||k1.get(k); return {a:b.a,b:b.b,o0:(k0.get(k)||{n:0}).n,o1:(k1.get(k)||{n:0}).n}; });
    /* blocks that stay bonded travel together */ const own={}; ids.forEach(q=>own[q]=q); const root=q=>own[q]===q?q:root(own[q]); ch.forEach(b=>{ if(b.o0&&b.o1) own[root(b.a)]=root(b.b); }); const G={}; ids.filter(q=>A0.at[q]&&A1.at[q]).forEach(q=>(G[root(q)]=G[root(q)]||[]).push(q));
    const P=Object.values(G).map(g=>({g,a:g.flatMap(q=>pts(q,A0.at[q])),b:g.flatMap(q=>pts(q,A1.at[q])),r:33})); plan(P); ST.push({ch,P}); }
  let up=0, dn=H0; ST.forEach(s=>s.P.forEach(p=>p.path.forEach(q=>q.forEach(([,y])=>{ up=Math.min(up,y-36); dn=Math.max(dn,y+36); })))); const H=dn-up, k=Math.min(1.35,cw/W);
  box.innerHTML=shell(W,H,k,o.label||"A simple model of the reaction"); const svg=box.querySelector("svg"); svg.setAttribute("viewBox",`0 ${F(up)} ${F(W)} ${F(H)}`);
  const text=(x,y,t,fs,w,c,op=1)=>`<text x="${F(x)}" y="${F(y)}" text-anchor="middle" font-family="Inter,Arial" font-size="${fs}" font-weight="${w}" fill="${c}" opacity="${F(op)}">${tsp(t)}</text>`;
  const block=(id,[x,y])=>{ const q=Q[id]; if(q.at){ const [c,t]=BALL[q.at]||["#ddd",INK]; return `<circle cx="${F(x)}" cy="${F(y)}" r="25" fill="${c}" stroke="${INK}" stroke-width="1.5"/>`+text(x,y+6.5,q.t,19,700,t); } const [f,s]=COL[q.c||"teal"]; return `<rect x="${F(x-q.w/2)}" y="${F(y-q.hh/2)}" width="${F(q.w)}" height="${q.hh}" rx="13" fill="${f}" stroke="${s}" stroke-width="2"/>`+text(x,y+6.5,q.t,18,700,INK); };
  function show(i,t){ const end=i>=N, l=L[i], S=ST[end?N-1:i], w=when(end?0:t), P={}, still=end||t<=0; if(still) Object.assign(P,l.at); else S.P.forEach(p=>{ let n=0; const v=spot(p,w.go,p.w,p.h); p.g.forEach(q=>{ const c=pts(q,[0,0]).length, g=v.slice(n,n+c); n+=c; P[q]=[g.reduce((s,z)=>s+z[0],0)/c,g[0][1]]; }); });
    let s=""; const ln=(b,k,c,op,gr=1)=>{ const [p,q]=P[b.a][0]<P[b.b][0]?[b.a,b.b]:[b.b,b.a]; if(Q[p].at&&Q[q].at){ s+=seg(P[p],P[q],25,25,k,c,5,op,gr); return; } const x1=P[p][0]+Q[p].w/2, x2=P[q][0]-Q[q].w/2, m=(x1+x2)/2; s+=`<line x1="${F(mix(m,x1,gr))}" y1="${F(P[p][1]+k)}" x2="${F(mix(m,x2,gr))}" y2="${F(P[q][1]+k)}" stroke="${c}" stroke-width="5" opacity="${F(op)}"/>`; }, O2={1:[0],2:[-6,6],3:[-10,0,10]};
    if(still){ const nw=i>0?new Map(ST[i-1].ch.filter(b=>b.o1>b.o0).map(b=>[key(b.a,b.b),b.o1-b.o0])):new Map(); l.bonds.forEach(([a,b,n])=>{ const f=nw.get(key(a,b))||0; for(let j=0;j<n;j++) ln({a,b},O2[n][j],j<f?GREEN:INK,1); }); }
    else S.ch.forEach(b=>{ if(!P[b.a]||!P[b.b]) return; if(b.o0===b.o1) for(let j=0;j<b.o0;j++) ln(b,O2[b.o0][j],INK,1); else if(b.o0>b.o1) for(let j=0;j<b.o0;j++) j<b.o0-b.o1?(w.gone<1&&ln(b,O2[b.o0][j],w.red>.3?RED:INK,1-w.gone)):ln(b,mix(O2[b.o0][j],O2[b.o1][j-b.o0+b.o1],w.gone),INK,1); else for(let j=0;j<b.o1;j++) j<b.o1-b.o0?(w.grow>0&&ln(b,O2[b.o1][j],GREEN,1,w.grow)):ln(b,mix(O2[b.o0][j-b.o1+b.o0],O2[b.o1][j],w.grow),INK,1); });
    ids.forEach(q=>{ if(P[q]) s+=block(q,P[q]); }); const chg=(n,op)=>{ const C=o.states[n].ch||{}; return op>0?Object.keys(C).filter(q=>P[q]).map(q=>{ const c=C[q]==="+"?"#0a66c2":"#d11f1f", x=P[q][0]+(Q[q].at?20:Q[q].w/2-2), y=P[q][1]-(Q[q].at?20:Q[q].hh/2-2); return `<g opacity="${F(op)}"><circle cx="${F(x)}" cy="${F(y)}" r="10" fill="#fff" stroke="${c}" stroke-width="2"/><path d="M${F(x-5)} ${F(y)}h10${C[q]==="+"?`M${F(x)} ${F(y-5)}v10`:""}" stroke="${c}" stroke-width="2.4" fill="none"/></g>`; }).join(""):""; };
    s+=still?chg(end?N:i,1):chg(i,1-w.gone)+chg(i+1,w.grow); const deco=(l,op)=>op>0?l.caps.map(([x,y,t])=>text(x,y,t,15,600,INK,op)).join("")+l.plus.map(([x,y])=>text(x,y+9,"+",28,700,GRAY,op)).join(""):""; s+=still?deco(l,1):deco(l,1-w.gone)+deco(L[i+1],w.grow); svg.innerHTML=s; }
  box.insertAdjacentHTML("beforeend",`<p class="rm-note">This model is simplified. It shows which pieces join, but not the real shapes or how the molecules move.</p>`);
  return strip(box,N,REST+(o.dur||4.2),o.states.slice(1).map(x=>x.text),{plain:1,begin:o.begin!==false},show); };
/* several simple models, with a button for each one: O.blockSet(host,{how, list:[{label, pieces, states}]}) */
O.blockSet=function(host,o){ const L=o.list; let now=null; host.innerHTML=`<div class="lab-b">${o.how?`<p class="how">${o.how}</p>`:""}<div class="seg" role="group" aria-label="Model">${L.map((x,k)=>`<button type="button" data-k="${k}" aria-pressed="${k===0}">${x.label}</button>`).join("")}</div><div data-r="one"></div></div>`;
  const one=host.querySelector('[data-r="one"]'), go=(k,begin)=>{ if(now) now.stop(); now=O.blocks(one,Object.assign({},L[k],{begin,bare:1})); };
  A.$$("[data-k]",host).forEach(b=>b.addEventListener("click",()=>{ A.$$("[data-k]",host).forEach(q=>q.setAttribute("aria-pressed",String(q===b))); go(+b.dataset.k,true); })); go(0,true); };
})();
