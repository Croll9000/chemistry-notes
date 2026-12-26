/* Lewis Dot Diagram Builder
   AS.DOT.pad(host, {state, onChange})      a free drawing board: elements, dots, bonds, arrows, charges, brackets, partial charges, dotted lines
   AS.DOT.check(state, question)            compares the chemistry of a drawing with a question (never the positions), returns {ok, msg, bad:[atom ids]}
   AS.DOT.quiz(host, questions, {key})      a set of drawing questions plus a free-draw board
   A question: {ask:"Draw … {H2O}.", want:["H2O"], delta:{O:"-",H:"+"}, imf:["O","H"], arrow:["Na","Cl"], model:()=>state}
   Drawing state: {n, atoms:[{id,s,x,y,e:{t:2,…},q,d}], bonds:[{a,b,l,e}], cons:[{id,k,p:[end,end],c}], br:[{a,q}]}
     e: dots on each side; bonds: l = lines, e = dots between the atoms; cons: arrows, dotted lines and loose bond lines; br: brackets around the group that holds atom a. */
(function(){
"use strict";
const AS=window.AS=window.AS||{};
const COL=Object.assign({Sn:"#B5B5AD",Be:"#C7D9A7",Xe:"#7FD3E8",Sr:"#D8C9A8",Kr:"#7A7A7A",Rb:"#C9B6E4"},
  {H:"#0070C0",O:"#E00000",C:"#00B050",N:"#7030A0",S:"#FAEE03",P:"#8E2323",F:"#CCFF00",Cl:"#05DB04",Br:"#7B3F00",I:"#AC00A0",He:"#6BD3FE",Ne:"#E1043B",Ar:"#FF00EC",Li:"#FF007A",Na:"#FF7800",K:"#0ED6D6",Mg:"#AFB3A4",Ca:"#CECECE",Al:"#64727B",Si:"#828282",B:"#00C78F"},AS.ELCOL||{});
const colOf=s=>COL[s]||"#9aa7ad";
/* the main-group elements, laid out as they are on the periodic table */
const PT=[["H",0,0,0,0,0,0,"He"],["Li","Be","B","C","N","O","F","Ne"],["Na","Mg","Al","Si","P","S","Cl","Ar"],["K","Ca","Ga","Ge","As","Se","Br","Kr"],["Rb","Sr","In","Sn","Sb","Te","I","Xe"]];
const VAL={}, NAME={H:"hydrogen",He:"helium",Li:"lithium",Be:"beryllium",B:"boron",C:"carbon",N:"nitrogen",O:"oxygen",F:"fluorine",Ne:"neon",Na:"sodium",Mg:"magnesium",Al:"aluminum",Si:"silicon",P:"phosphorus",S:"sulfur",Cl:"chlorine",Ar:"argon",K:"potassium",Ca:"calcium",Ga:"gallium",Ge:"germanium",As:"arsenic",Se:"selenium",Br:"bromine",Kr:"krypton",Rb:"rubidium",Sr:"strontium",In:"indium",Sn:"tin",Sb:"antimony",Te:"tellurium",I:"iodine",Xe:"xenon"};
PT.forEach(r=>r.forEach((s,i)=>{ if(s) VAL[s]=s==="He"?2:i+1; }));
const isMetal=s=>["Li","Be","Na","Mg","Al","K","Ca","Ga","Rb","Sr","In","Sn"].includes(s);
const BIG=["Si","P","S","Cl","Ge","As","Se","Br","Kr","Sn","Sb","Te","I","Xe"];
const fullShell=s=>s==="H"||s==="He"?2:s==="Be"?4:s==="B"?6:8;

/* ---------- geometry ---------- */
const INK="#1b2328", L0=88, DOT=4.6, PAIR=6.8, RAD=Math.PI/180;
const SIDE={t:-90,tr:-45,r:0,br:45,b:90,bl:135,l:180,tl:-135}, CARD=["t","r","b","l"], DIAG=["tr","br","bl","tl"];
const two=s=>s.length>1, half=s=>two(s)?25:20;
const angOf=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)/RAD, adiff=(p,q)=>{ const d=Math.abs(p-q)%360; return d>180?360-d:d; };
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const bondLen=(s,t,ang)=>L0+(two(s)+two(t))*6*Math.abs(Math.cos(ang*RAD));
const clone=o=>JSON.parse(JSON.stringify(o));
const empty=()=>({n:1,atoms:[],bonds:[],cons:[],br:[]});
const byId=(S,id)=>S.atoms.find(a=>a.id===id);
const bondsOf=(S,id)=>S.bonds.filter(b=>b.a===id||b.b===id);
const other=(b,id)=>b.a===id?b.b:b.a;
const between=(S,i,j)=>S.bonds.find(b=>b.a===i&&b.b===j||b.a===j&&b.b===i);
const angs=(S,a)=>bondsOf(S,a.id).map(b=>angOf(a,byId(S,other(b,a.id))));
const ne=a=>Object.values(a.e).reduce((x,y)=>x+y,0);
function group(S,id){ const seen=new Set([id]), q=[id]; while(q.length){ const i=q.pop(); bondsOf(S,i).forEach(b=>{ const j=other(b,i); if(!seen.has(j)){ seen.add(j); q.push(j); } }); } return [...seen]; }
function groups(S){ const out=[], seen=new Set(); S.atoms.forEach(a=>{ if(!seen.has(a.id)){ const g=group(S,a.id); g.forEach(i=>seen.add(i)); out.push(g); } }); return out; }
const brOf=(S,ids)=>S.br.find(b=>ids.includes(b.a));
/* the sides of an atom where dots can go: the four sides that no bond covers, then, for elements that can hold more than 8 electrons, the corners once those are used up */
function sides(S,a){ const A=angs(S,a), open=s=>A.every(t=>adiff(t,SIDE[s])>40); const c=CARD.filter(open);
  const out=c.slice(); if(BIG.includes(a.s)&&A.length&&c.every(s=>(a.e[s]||0)>=2)) out.push(...DIAG.filter(s=>open(s))); Object.keys(a.e).forEach(s=>{ if(a.e[s]&&!out.includes(s)) out.push(s); }); return out; }
function sidePos(a,s,extra=0){ const t=SIDE[s]*RAD, ux=Math.cos(t), uy=Math.sin(t), rx=(two(a.s)?34:28)+extra, ry=28+extra, r=1/Math.hypot(ux/rx,uy/ry); return {x:a.x+ux*r,y:a.y+uy*r,ux,uy}; }
function sideDots(a,s,n){ const p=sidePos(a,s); return Array.from({length:n},(_,i)=>{ const t=(i-(n-1)/2)*2*PAIR; return {x:p.x-p.uy*t,y:p.y+p.ux*t}; }); }
/* where the shared dots and lines sit between two bonded atoms */
function bondGeo(S,b,e=b.e){ const p=byId(S,b.a), q=byId(S,b.b), L=dist(p,q)||1, ux=(q.x-p.x)/L, uy=(q.y-p.y)/L, ed=a=>1/Math.hypot(ux/half(a.s),uy/20), s0=ed(p)+4, s1=L-ed(q)-4, m=(s0+s1)/2;
  const at=(u,v)=>({x:p.x+ux*u-uy*v,y:p.y+uy*u+ux*v}), dots=[], lines=[];
  if(!b.l){ const c=Math.ceil(e/2); for(let i=0;i<e;i++){ const k=i>>1, alone=k===c-1&&e%2; dots.push(at(m+(k-(c-1)/2)*14,alone?0:(i%2?1:-1)*PAIR)); } }
  else { const rows=b.l+Math.ceil(e/2), v=i=>(i-(rows-1)/2)*9; for(let i=0;i<b.l;i++) lines.push([at(s0,v(i)),at(s1,v(i))]); for(let i=0;i<e;i++){ const r=b.l+(i>>1), alone=i===e-1&&e%2; dots.push(at(m+(alone?0:(i%2?1:-1)*PAIR),v(r))); } }
  return {dots,lines,at,s0,s1,m,ang:Math.atan2(uy,ux)/RAD}; }

/* ---------- editing the drawing ---------- */
function put(S,a,n,ang){ /* give an atom n dots, nearest the angle first, one to a side before pairing */
  while(n>0){ const f=sides(S,a).sort((p,q)=>adiff(SIDE[p],ang)-adiff(SIDE[q],ang)); const s=f.find(s=>!a.e[s])||f.find(s=>a.e[s]<2); if(!s) return; a.e[s]=(a.e[s]||0)+1; n--; } }
/* an atom turns a side toward its new partner: one dot there is shared; a lone pair trades places with a single dot if it can */
function face(S,a,ang,partnerHas){ const near=Object.keys(a.e).filter(s=>a.e[s]&&(adiff(SIDE[s],ang)<=40||a.e[s]===1&&adiff(SIDE[s],ang)<=50)).sort((p,q)=>adiff(SIDE[p],ang)-adiff(SIDE[q],ang)); let give=0;
  near.forEach(s=>{ const n=a.e[s]; delete a.e[s]; if(n===1&&!give){ give=1; return; } if(n===2&&!partnerHas&&!give){ give=2; return; }
    const o=sides(S,a).filter(t=>t!==s&&adiff(SIDE[t],ang)>40), one=o.find(t=>a.e[t]===1), none=o.find(t=>!a.e[t]);
    if(n===2&&!give&&one){ a.e[one]=2; give=1; } else if(none) a.e[none]=n; else give+=n; }); return give; }
function connect(S,i,j){ if(between(S,i,j)) return between(S,i,j); const a=byId(S,i), b=byId(S,j), t=angOf(a,b), has=(x,g)=>Object.keys(x.e).some(s=>x.e[s]&&adiff(SIDE[s],g)<=50);
  const ha=has(a,t), hb=has(b,t+180), n=face(S,a,t,hb)+face(S,b,t+180,ha), bd={a:i,b:j,l:0,e:Math.min(6,n)}; S.bonds.push(bd);
  const B=S.br.filter(x=>group(S,i).includes(x.a)); if(B.length>1) S.br=S.br.filter(x=>x!==B[1]);
  S.cons=S.cons.filter(c=>!(c.k==="imf"&&c.p.every(p=>p.a===i||p.a===j))); return bd; }
function unbond(S,b){ S.bonds=S.bonds.filter(x=>x!==b); const p=byId(S,b.a), q=byId(S,b.b), n=b.l*2+b.e, t=angOf(p,q); put(S,p,Math.ceil(n/2),t); put(S,q,Math.floor(n/2),t+180); 
  const B=S.br.find(x=>x.a===b.a||x.a===b.b); if(B){ const g=[group(S,b.a),group(S,b.b)].sort((x,y)=>y.length-x.length)[0]; if(!g.includes(B.a)) B.a=g[0]; } }
function removeAtoms(S,ids){ S.bonds=S.bonds.filter(b=>!ids.includes(b.a)&&!ids.includes(b.b)); const rest=S.br.filter(b=>!ids.includes(b.a)); S.br=rest; S.atoms=S.atoms.filter(a=>!ids.includes(a.id)); S.cons=S.cons.filter(c=>!c.p.some(p=>ids.includes(p.a))); }
const ionic=(S,g)=>!!brOf(S,g)||g.some(i=>byId(S,i).q);
/* the nearest open angle around an atom, in steps that students use on paper */
const STEPS=[...new Set([...Array(12).keys()].map(i=>i*30).concat([45,135,225,315]))];
function openAng(S,c,s,want,moving,lead,keep){ const taken=bondsOf(S,c.id).map(b=>byId(S,other(b,c.id))).filter(a=>!moving.includes(a.id)).map(a=>angOf(c,a));
  const list=(keep==null?STEPS:STEPS.concat(keep)).slice().sort((p,q)=>adiff(p,want)-(CARD.some(k=>adiff(SIDE[k],p)<1)?8:0)-adiff(q,want)+(CARD.some(k=>adiff(SIDE[k],q)<1)?8:0));
  return list.find(t=>{ if(taken.some(u=>adiff(u,t)<44)) return false; const L=bondLen(c.s,s,t), p={x:c.x+L*Math.cos(t*RAD),y:c.y+L*Math.sin(t*RAD)}; const M=moving.map(i=>byId(S,i)).map(m=>({x:m.x+p.x-lead.x,y:m.y+p.y-lead.y})); return S.atoms.every(a=>moving.includes(a.id)||M.every(m=>dist(a,m)>62)); }) ?? null; }
function join(S,ids,reach){ /* a dragged atom or group snaps onto the nearest atom in reach */
  let best=null; ids.forEach(i=>{ const a=byId(S,i); S.atoms.forEach(b=>{ if(ids.includes(b.id)) return; const d=dist(a,b), t=angOf(b,a); if(d<reach*bondLen(a.s,b.s,t)&&(!best||d<best.d)) best={d,a,b,t}; }); });
  if(!best) return false; const g=group(S,best.b.id); if(ionic(S,ids)&&ionic(S,g)) return false; if(S.cons.some(c=>c.k==="imf"&&c.p.some(p=>ids.includes(p.a))&&c.p.some(p=>g.includes(p.a)))) return false;
  const {a,b,t}=best, u=openAng(S,b,a.s,t,ids,a); if(u==null) return false; const L=bondLen(a.s,b.s,u), dx=b.x+L*Math.cos(u*RAD)-a.x, dy=b.y+L*Math.sin(u*RAD)-a.y; ids.forEach(i=>{ const m=byId(S,i); m.x+=dx; m.y+=dy; }); connect(S,b.id,a.id); return true; }
function bbox(S,ids,full){ let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; const pt=(x,y,r,s=r)=>{ x0=Math.min(x0,x-r); x1=Math.max(x1,x+r); y0=Math.min(y0,y-s); y1=Math.max(y1,y+s); };
  ids.forEach(i=>{ const a=byId(S,i); pt(a.x,a.y,half(a.s),20); Object.keys(a.e).forEach(s=>a.e[s]&&sideDots(a,s,a.e[s]).forEach(p=>pt(p.x,p.y,DOT))); marks(S,a).forEach(m=>pt(m.x,m.y,15,11)); });
  if(full&&brOf(S,ids)){ x0-=12; y0-=10; x1+=50; y1+=10; } return {x0,y0,x1,y1}; }
/* keep separate groups from landing on top of one another */
function apart(S,ids,W,H){ for(let k=0;k<30;k++){ let hit=false; groups(S).forEach(g=>{ if(g[0]===ids[0]||ids.includes(g[0])) return;
      const far=!brOf(S,g)&&!brOf(S,ids); let dx=0,dy=0;
      if(far){ ids.forEach(i=>g.forEach(j=>{ const a=byId(S,i), b=byId(S,j), d=dist(a,b), m=86; if(d<m&&!hit){ const t=d<1?0:angOf(b,a)*RAD; dx=(m-d+1)*Math.cos(t); dy=(m-d+1)*Math.sin(t); hit=true; } })); }
      else { const p=bbox(S,ids,1), q=bbox(S,g,1), ox=Math.min(p.x1,q.x1)-Math.max(p.x0,q.x0)+8, oy=Math.min(p.y1,q.y1)-Math.max(p.y0,q.y0)+8; if(ox>0&&oy>0){ hit=true; const cx=p.x0+p.x1-q.x0-q.x1, cy=p.y0+p.y1-q.y0-q.y1; if(ox<oy) dx=(cx<0?-1:1)*ox; else dy=(cy<0?-1:1)*oy; } }
      if(dx||dy) shift(S,ids,dx,dy); }); inside(S,ids,W,H); if(!hit) return; }
  /* nudging did not find room, as on a crowded phone screen: take the nearest open place on the board */
  const rest=groups(S).filter(g=>!ids.includes(g[0])), box=bbox(S,ids,1), mine=ids.map(i=>byId(S,i)), br=!!brOf(S,ids), clear=(dx,dy)=>rest.every(g=>{ if(br||brOf(S,g)){ const q=bbox(S,g,1); return q.x0>box.x1+dx||q.x1<box.x0+dx||q.y0>box.y1+dy||q.y1<box.y0+dy; } return g.every(j=>{ const b=byId(S,j); return mine.every(a=>Math.hypot(a.x+dx-b.x,a.y+dy-b.y)>=66); }); });
  if(clear(0,0)) return; let best=null; /* a full board grows, and the view zooms out to fit it */
  for(const k of [1,1.3,1.8]){ if(best) break; for(let x=6-box.x0;x<=W*k-6-box.x1;x+=14) for(let y=6-box.y0;y<=H*k-6-box.y1;y+=14){ const d=Math.hypot(x,y); if((!best||d<best[0])&&clear(x,y)) best=[d,x,y]; } } if(best) shift(S,ids,best[1],best[2]); }
function shift(S,ids,dx,dy){ ids.forEach(i=>{ const a=byId(S,i); a.x+=dx; a.y+=dy; }); }
function inside(S,ids,W,H){ const b=bbox(S,ids,1), m=6; let dx=0,dy=0; if(b.x1>W-m) dx=W-m-b.x1; if(b.x0+dx<m) dx=m-b.x0; if(b.y1>H-m) dy=H-m-b.y1; if(b.y0+dy<m) dy=m-b.y0; if(dx||dy) shift(S,ids,dx,dy); }
function moveAtom(S,id,p,W,H){ const a=byId(S,id), bs=bondsOf(S,id);
  if(bs.length>1){ const g=group(S,id); shift(S,g,p.x-a.x,p.y-a.y); join(S,g,.98); apart(S,group(S,id),W,H); return; }
  if(bs.length===1){ const c=byId(S,other(bs[0],id)); if(dist(p,c)<1.6*L0){ const was=angOf(c,a), t=openAng(S,c,a.s,angOf(c,p),[id],a,was)??was, L=bondLen(c.s,a.s,t); if(adiff(t,was)>1){ a.x=c.x+L*Math.cos(t*RAD); a.y=c.y+L*Math.sin(t*RAD);
        [[c,t],[a,t+180]].forEach(([m,g])=>Object.keys(m.e).forEach(s=>{ if(m.e[s]&&adiff(SIDE[s],g)<=40){ const n=m.e[s]; delete m.e[s]; put(S,m,n,g+180); } })); inside(S,group(S,id),W,H); } return; } unbond(S,bs[0]); }
  a.x=p.x; a.y=p.y; join(S,[id],1.35); apart(S,group(S,id),W,H); }
function addLine(b){ if(b.l>=3) return false; if(b.e>=2) b.e-=2; else if(b.l*2+b.e>=5) return false; else b.e=0; b.l++; return true; }

/* ---------- marks, brackets, lines ---------- */
const fmtQ=q=>(Math.abs(q)>1?Math.abs(q):"")+(q<0?"−":"+");
function marks(S,a){ if(!a.q&&!a.d) return []; const T=angs(S,a); S.cons.forEach(c=>c.p.forEach((p,i)=>{ if(p.a===a.id) T.push(angOf(a,endXY(S,c.p[1-i]))); }));
  const room=c=>Math.min(90,...T.map(t=>adiff(t,SIDE[c]))), order=["tr","tl","br","bl"].filter(c=>!a.e[c]).sort((p,q)=>room(q)-room(p)).concat("tr","tl");
  const out=[]; [["q",a.q],["d",a.d]].forEach(([k,v])=>{ if(!v) return; const s=order.shift(); const h=s[1]==="r"?1:-1, y=s[0]==="t"?-1:1; out.push({k,id:a.id,x:a.x+h*((two(a.s)?37:32)-(k==="q"&&Math.abs(a.q)<2?6:0)),y:a.y+y*27,t:k==="q"?fmtQ(a.q):"δ"+(a.d==="+"?"+":"−"),c:k==="q"?INK:a.d==="+"?"#005ea3":"#c40000"}); }); return out; }
const endXY=(S,p)=>{ if(p.a==null) return p; const a=byId(S,p.a); return p.s?sidePos(a,p.s,10):a; };
/* the two drawn ends of an arrow, dotted line or loose line; an end on an atom stops outside its dots */
function conGeo(S,c){ const [P,Q]=c.p.map(p=>endXY(S,p)); const L=dist(P,Q)||1, ux=(Q.x-P.x)/L, uy=(Q.y-P.y)/L, trim=(p,x,y)=>{ if(p.a==null||p.s) return 0; const a=byId(S,p.a), t=Math.atan2(y,x)/RAD; return half(a.s)+(Object.keys(a.e).some(s=>a.e[s]&&adiff(SIDE[s],t)<38)?20:6); };
  const m0={x:(P.x+Q.x)/2-uy*c.c,y:(P.y+Q.y)/2+ux*c.c}; const cut=(p,X)=>{ const d=dist(X,m0)||1, vx=(m0.x-X.x)/d, vy=(m0.y-X.y)/d, t=Math.min(trim(p,vx,vy),L*.42); return {x:X.x+vx*t,y:X.y+vy*t}; };
  const a=cut(c.p[0],P), b=cut(c.p[1],Q), mid=c.c?m0:{x:(a.x+b.x)/2,y:(a.y+b.y)/2}; return {a,b,mid,ctl:{x:2*mid.x-(a.x+b.x)/2,y:2*mid.y-(a.y+b.y)/2}}; }
const F=v=>v.toFixed(1);
function conSVG(S,c){ const {a,b,ctl}=conGeo(S,c); if(c.k==="line") return `<path d="M${F(a.x)} ${F(a.y)}L${F(b.x)} ${F(b.y)}" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`;
  if(c.k==="imf") return `<path d="M${F(a.x)} ${F(a.y)}L${F(b.x)} ${F(b.y)}" stroke="#1f8fa8" stroke-width="4.4" stroke-linecap="round" stroke-dasharray="0 9.5"/>`;
  const t=Math.atan2(b.y-ctl.y,b.x-ctl.x), hx=Math.cos(t), hy=Math.sin(t), k=12; return `<path d="M${F(a.x)} ${F(a.y)}Q${F(ctl.x)} ${F(ctl.y)} ${F(b.x-hx*8)} ${F(b.y-hy*8)}" fill="none" stroke="${INK}" stroke-width="2.2"/><path d="M${F(b.x)} ${F(b.y)}L${F(b.x-hx*k-hy*5.5)} ${F(b.y-hy*k+hx*5.5)}L${F(b.x-hx*k+hy*5.5)} ${F(b.y-hy*k-hx*5.5)}Z" fill="${INK}"/>`; }
const tint=(c,t)=>{ const n=parseInt(c.slice(1),16); return "#"+[n>>16,n>>8&255,n&255].map(v=>Math.round(v+(255-v)*t).toString(16).padStart(2,"0")).join(""); };
const dotSVG=(p,x="")=>`<circle cx="${F(p.x)}" cy="${F(p.y)}" r="${DOT}" fill="#000"${x}/>`, ghostSVG=p=>`<circle cx="${F(p.x)}" cy="${F(p.y)}" r="${DOT-.6}" fill="#e2f1f6" stroke="#40BAD2" stroke-width="1.4"/>`;
const brBox=(S,g)=>{ const b=bbox(S,g); return {x0:b.x0-9,y0:b.y0-7,x1:b.x1+9,y1:b.y1+7}; };
/* a lone dot moves over to show an open spot beside it. The open spot starts under the pointer and then stays put, so the dot can be clicked too */
function open2(U,key,L,i){ if(!U.p) return i+1; U.slot=U.slot||{}; if(U.slot[key]==null){ if(Math.min(dist(U.p,L[i]),dist(U.p,L[i+1]))>22) return i+1; U.slot[key]=dist(U.p,L[i])<dist(U.p,L[i+1])?i:i+1; } return U.slot[key]; }
/* the whole drawing. U (optional): what the pointer is over, so open spots can show */
function draw(S,U={}){ let s=""; const lit=new Set(U.lit||[]);
  S.bonds.forEach(b=>{ const hov=U.bond&&U.bond.a===b.a&&U.bond.b===b.b, room=!b.l&&b.e<6||b.l&&b.e, g=bondGeo(S,b);
    if(U.target===b||!b.l&&!b.e){ const w=g.s1-g.s0-6; s+=`<rect x="${F(g.at(g.m,0).x-w/2)}" y="${F(g.at(g.m,0).y-13)}" width="${F(w)}" height="26" rx="13" transform="rotate(${F(g.ang)} ${F(g.at(g.m,0).x)} ${F(g.at(g.m,0).y)})" fill="${U.target===b?"#cdeaf3":"#f5fafb"}" stroke="#9fc4d6" stroke-width="1.4" stroke-dasharray="4 4"/>`; }
    g.lines.forEach(([p,q])=>s+=`<line x1="${F(p.x)}" y1="${F(p.y)}" x2="${F(q.x)}" y2="${F(q.y)}" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`);
    if(hov&&room&&b.l*2+b.e<6){ const h=bondGeo(S,b,b.e+1).dots; const gi=b.e%2?open2(U,`b${b.a}-${b.b}:${b.e}`,h,h.length-2):h.length-1; h.forEach((p,i)=>s+=i===gi?ghostSVG(p):dotSVG(p)); } else g.dots.forEach(p=>s+=dotSVG(p)); });
  S.atoms.forEach(a=>{ const c=colOf(a.s), off=U.leaving===a.id?' opacity=".35"':"", show=U.atom===a.id||U.sel===a.id; s+=`<g${off}>`;
    if(U.bad&&U.bad.includes(a.id)) s+=`<ellipse cx="${F(a.x)}" cy="${F(a.y)}" rx="${half(a.s)+5}" ry="25" fill="none" stroke="#c40000" stroke-width="2.4" stroke-dasharray="6 4"/>`;
    else if(U.sel===a.id||lit.has(a.id)) s+=`<ellipse cx="${F(a.x)}" cy="${F(a.y)}" rx="${half(a.s)+3.5}" ry="23.5" fill="none" stroke="#40BAD2" stroke-width="2.4"/>`;
    s+=`<ellipse cx="${F(a.x)}" cy="${F(a.y)}" rx="${half(a.s)}" ry="20" fill="${tint(c,.76)}" stroke="${tint(c,.25)}" stroke-width="1.8"/><text x="${F(a.x)}" y="${F(a.y+10.2)}" text-anchor="middle" font-family="Inter,Arial" font-size="28" font-weight="800" fill="${INK}">${a.s}</text>`;
    (show?sides(S,a):Object.keys(a.e)).forEach(d=>{ const n=a.e[d]||0; if(show&&n<2){ const L=sideDots(a,d,n+1); const gi=n&&U.atom===a.id?open2(U,`a${a.id}${d}`,L,0):n; L.forEach((p,i)=>s+=i===gi?ghostSVG(p):dotSVG(p)); } else if(n) sideDots(a,d,n).forEach(p=>s+=dotSVG(p)); });
    marks(S,a).forEach(m=>s+=`<text x="${F(m.x)}" y="${F(m.y+7)}" text-anchor="middle" font-family="Inter,Arial" font-size="20" font-weight="700" fill="${m.c}">${m.t}</text>`); s+="</g>"; });
  S.br.forEach(b=>{ const g=group(S,b.a), k=brBox(S,g), on=U.selBr===b.a; s+=`<path d="M${F(k.x0+8)} ${F(k.y0)}H${F(k.x0)}V${F(k.y1)}H${F(k.x0+8)}M${F(k.x1-8)} ${F(k.y0)}H${F(k.x1)}V${F(k.y1)}H${F(k.x1-8)}" fill="none" stroke="${on?"#1f8fa8":INK}" stroke-width="2.4"/>`;
    if(b.q) s+=`<text x="${F(k.x1+6)}" y="${F(k.y0+13)}" font-family="Inter,Arial" font-size="20" font-weight="700" fill="${INK}">${fmtQ(b.q)}</text>`;
    if(U.live&&(!b.q||g.includes(U.atom)||g.includes(U.sel)||on||U.br===b.a)) brBtns(S,b).forEach(h=>s+=`<g data-hit="1"><circle cx="${F(h.x)}" cy="${F(h.y)}" r="12" fill="#fff" stroke="#40BAD2" stroke-width="1.6"/><path d="M${F(h.x-5)} ${F(h.y)}h10${h.v>0?`M${F(h.x)} ${F(h.y-5)}v10`:""}" stroke="#1f8fa8" stroke-width="2.4" stroke-linecap="round"/></g>`); });
  S.cons.forEach(c=>{ s+=`<g fill="none">${conSVG(S,c)}</g>`; if(U.con===c.id){ const g=conGeo(S,c); [g.a,g.b].concat(c.k==="arrow"?[g.mid]:[]).forEach((p,i)=>s+=`<circle cx="${F(p.x)}" cy="${F(p.y)}" r="7.5" fill="#fff" stroke="#40BAD2" stroke-width="2.4"${i===2?' stroke-dasharray="3 2.4"':""}/>`); } });
  return s; }
const brBtns=(S,b)=>{ const k=brBox(S,group(S,b.a)), y=k.y0+(b.q?32:12); return [{x:k.x1+19,y,v:1},{x:k.x1+19,y:y+28,v:-1}]; };
AS.DOT={draw};

/* ---------- the drawing board ---------- */
const IC={undo:'<path d="M8 5 4 9l4 4"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',redo:'<path d="m16 5 4 4-4 4"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',bin:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',move:'<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',turn:'<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 3v5h-5"/>'};
const ib=(k,label)=>`<button type="button" class="ldb-ib${k==="move"?" mv":""}" data-act="${k}" aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg></button>`;
const PIECE={
  line:{w:1,n:"Bond",g:'<svg width="48" height="16" viewBox="0 0 48 16" aria-hidden="true"><path d="M4 8h40" stroke="#1b2328" stroke-width="2.8" stroke-linecap="round"/></svg>',how:"Drag from one atom to another to draw a bond."},
  arrow:{w:1,n:"Arrow",g:'<svg width="48" height="16" viewBox="0 0 48 16" aria-hidden="true"><path d="M3 8h34" stroke="#1b2328" stroke-width="2.2"/><path d="M46 8 34 2.5v11z" fill="#1b2328"/></svg>',how:"Drag on the board to draw an arrow. It can start at a dot."},
  imf:{w:1,n:"Dotted line",g:'<svg width="48" height="16" viewBox="0 0 48 16" aria-hidden="true"><path d="M5 8h40" stroke="#1f8fa8" stroke-width="4.4" stroke-linecap="round" stroke-dasharray="0 9.5"/></svg>',how:"Drag from an atom in one molecule to an atom in another."},
  br:{w:1,n:"Brackets",g:'<svg width="48" height="16" viewBox="0 0 48 16" aria-hidden="true"><path d="M15 1h-6v14h6M33 1h6v14h-6" fill="none" stroke="#1b2328" stroke-width="2.4"/></svg>',how:"Click an atom or a molecule to put it in brackets."},
  "+":{g:"+",n:"Positive charge",how:"Click an atom to add a positive charge. Click again to add more."},
  "-":{g:"−",n:"Negative charge",how:"Click an atom to add a negative charge. Click again to add more."},
  "d+":{g:'<span style="color:#005ea3">δ+</span>',n:"Partial positive charge",how:"Click each atom that is partially positive."},
  "d-":{g:'<span style="color:#c40000">δ−</span>',n:"Partial negative charge",how:"Click each atom that is partially negative."}};
AS.DOT.pad=function(host,o={}){
  host.innerHTML=`<div class="ldb-main"><div class="ldb-tray"><div class="ldb-pt">${[1,2,13,14,15,16,17,18].map(g=>`<span aria-hidden="true">${g}</span>`).join("")}${PT.flatMap((r,i)=>r.map((s,j)=>s?`<button type="button" class="ldb-tile" data-p="el:${s}" aria-label="${NAME[s]}" title="${NAME[s]}" style="background:${tint(colOf(s),.84)};border-color:${tint(colOf(s),.45)}">${s}</button>`:`<i></i>`)).join("")}</div>
   <div class="ldb-pcs">${Object.entries(PIECE).map(([k,p])=>`<button type="button" class="ldb-tile${p.w?" w":""}" data-p="${k}" aria-label="${p.n}" title="${p.n}" aria-pressed="false">${p.g}${p.w?`<span>${p.n}</span>`:""}</button>`).join("")}</div></div>
   <div class="ldb-board"><svg class="ldb-svg" tabindex="0" role="application" aria-label="Drawing board"></svg><div class="ldb-pill" hidden></div><div class="ldb-bar"><div class="ldb-foot" role="status" aria-live="polite"></div><div class="ldb-tools">${ib("undo","Undo")}${ib("redo","Redo")}${ib("bin","Clear the board")}</div></div></div></div>`;
  const $=q=>host.querySelector(q), svg=$(".ldb-svg"), foot=$(".ldb-foot"), pill=$(".ldb-pill");
  let S=o.state?clone(o.state):empty(), past=[], next=[], U={live:true}, sel=null, armed=null, drag=null, note=null, touch=false;
  let W=700,H=470,K=1;
  const size=()=>{ const r=svg.getBoundingClientRect(); if(!r.width) return; const all=S.atoms.length?bbox(S,S.atoms.map(a=>a.id),1):{x1:0,y1:0}, need=Math.max(all.x1+6,(all.y1+6)*r.width/r.height); const w=drag?W:Math.max(r.width/(r.width>700?1.25:1),need); K=r.width/w; W=w; H=r.height/K; svg.setAttribute("viewBox",`0 0 ${F(W)} ${F(H)}`); };
  const pt=e=>{ const r=svg.getBoundingClientRect(); return {x:(e.clientX-r.left)/K,y:(e.clientY-r.top)/K}; }, over=e=>{ const r=svg.getBoundingClientRect(); return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom; };
  const save=before=>{ past.push(before); if(past.length>120) past.shift(); next=[]; note=null; U.bad=null; };
  const same=(p,q)=>JSON.stringify(p)===JSON.stringify(q);
  function edit(f){ const b=clone(S); f(); if(!same(b,S)) save(b); render(); fire(); }
  const fire=()=>o.onChange&&o.onChange(clone(S));
  function help(){ if(armed) return PIECE[armed]?PIECE[armed].how:""; if(!S.atoms.length&&!S.cons.length) return "Drag an element onto the board.";
    if(sel&&sel.k==="con") return "Drag the circles to move the ends."; if(sel&&sel.k==="br") return "Click + or − to set the charge.";
    if(S.bonds.some(b=>!b.l&&!b.e)) return "Click between the atoms to add shared electrons, or drag a bond there."; if(S.atoms.every(a=>!ne(a))) return "Click beside an atom to add a dot. Click a dot to remove it."; if(S.atoms.length===1) return "Drag another atom close to this one to join them.";
    return "Drag something off the board to remove it."; }
  function render(){ if(sel&&(sel.k==="con"?!S.cons.some(c=>c.id===sel.id):sel.k==="br"?!S.br.some(b=>b.a===sel.id):!byId(S,sel.id))) sel=null;
    if(U.atom!=null&&!byId(S,U.atom)) U.atom=null;
    U.sel=sel&&sel.k==="atom"?sel.id:null; U.con=sel&&sel.k==="con"?sel.id:null; U.selBr=sel&&sel.k==="br"?sel.id:null; size();
    svg.innerHTML=draw(S,U); svg.classList.toggle("armed",!!armed);
    host.querySelectorAll(".ldb-pcs [data-p]").forEach(b=>{ const on=armed===b.dataset.p; b.classList.toggle("on",on); b.setAttribute("aria-pressed",on); });
    foot.parentNode.className="ldb-bar"+(note?" "+note.c:""); const t=note?note.t:help(); if(foot.innerHTML!==t) foot.innerHTML=t;
    const T=$(".ldb-tools").children; T[0].disabled=!past.length; T[1].disabled=!next.length; T[2].disabled=!S.atoms.length&&!S.cons.length; placePill(); }
  function placePill(){ if(!sel||!sel.pill||drag){ pill.hidden=true; pill.dataset.k=""; return; }
    let b, k; if(sel.k==="con"){ const g=conGeo(S,S.cons.find(c=>c.id===sel.id)); b={x0:Math.min(g.a.x,g.b.x,g.mid.x)-8,x1:Math.max(g.a.x,g.b.x,g.mid.x)+8,y0:Math.min(g.a.y,g.b.y,g.mid.y)-8,y1:Math.max(g.a.y,g.b.y,g.mid.y)+8}; k="con"; }
    else { const g=group(S,sel.id); b=brOf(S,g)?Object.assign(brBox(S,g),{x1:brBox(S,g).x1+34}):bbox(S,g); k=sel.k==="br"?"br":"at"; }
    if(pill.dataset.k!==k){ pill.dataset.k=k; pill.innerHTML=k==="at"?ib("move","Move")+ib("turn","Turn")+ib("copy","Copy")+ib("bin","Remove"):ib("bin",k==="br"?"Remove brackets":"Remove"); }
    pill.hidden=false; const w=pill.offsetWidth, h=pill.offsetHeight, bw=W*K, bh=H*K, cx=(b.x0+b.x1)/2*K, cy=(b.y0+b.y1)/2*K, X=x=>Math.max(6,Math.min(bw-w-6,x)), Y=y=>Math.max(6,Math.min(bh-h-6,y));
    const spots=[[X(cx-w/2),b.y1*K+12],[X(cx-w/2),b.y0*K-h-12],[b.x1*K+14,Y(cy-h/2)],[b.x0*K-w-14,Y(cy-h/2)],[X(cx-w/2),bh-h-6],[X(cx-w/2),6]];
    const bad=([x,y])=>{ if(x<4||y<4||x+w>bw-4||y+h>bh-4) return 1e6; let n=0; const hit=q=>{ const ox=Math.min(x+w,q.x1*K)-Math.max(x,q.x0*K), oy=Math.min(y+h,q.y1*K)-Math.max(y,q.y0*K); if(ox>0&&oy>0) n+=ox*oy; }; groups(S).forEach(g=>g.forEach(i=>hit(bbox(S,[i])))); S.cons.forEach(c=>{ const g=conGeo(S,c); for(let t=0;t<=1;t+=.1){ const px=g.a.x+(g.b.x-g.a.x)*t, py=g.a.y+(g.b.y-g.a.y)*t; hit({x0:px-6,x1:px+6,y0:py-6,y1:py+6}); } }); return n; };
    const best=spots.map((p,i)=>[bad(p)+i,p]).sort((p,q)=>p[0]-q[0])[0][1]; pill.style.left=best[0]+"px"; pill.style.top=best[1]+"px"; }

  /* what is under the pointer */
  function hit(p){ const slop=touch?6:0;
    for(const b of S.br) for(const h of brBtns(S,b)) if(dist(p,h)<13+slop) return {k:"pm",b,v:h.v};
    if(sel&&sel.k==="con"){ const c=S.cons.find(c=>c.id===sel.id); if(c){ const g=conGeo(S,c), E=[g.a,g.b].concat(c.k==="arrow"?[g.mid]:[]), i=E.map((q,i)=>[dist(p,q),i]).sort((x,y)=>x[0]-y[0])[0]; if(i[0]<13+slop) return {k:"end",c,i:i[1]}; } }
    for(const a of S.atoms) for(const m of marks(S,a)) if(Math.abs(p.x-m.x)<14&&Math.abs(p.y-m.y)<11) return {k:"mark",a,m};
    for(const a of S.atoms) if(Math.hypot((p.x-a.x)/half(a.s),(p.y-a.y)/20)<=1) return {k:"atom",a};
    for(const b of S.bonds){ const g=bondGeo(S,b), q=byId(S,b.a), t=g.ang*RAD, u=(p.x-q.x)*Math.cos(t)+(p.y-q.y)*Math.sin(t), v=-(p.x-q.x)*Math.sin(t)+(p.y-q.y)*Math.cos(t); if(u>g.s0-4&&u<g.s1+4&&Math.abs(v)<15+slop) return {k:"bond",b}; }
    let best=null; for(const a of S.atoms){ const d=dist(p,a); if(d<48+slop){ const t=angOf(a,p); sides(S,a).forEach(s=>{ const q=adiff(SIDE[s],t); if(q<46&&(!best||d+q/9<best.d)) best={d:d+q/9,k:"side",a,s}; }); } }
    const con=S.cons.find(c=>{ const g=conGeo(S,c); for(let t=0;t<=1;t+=.04){ const u=1-t, x=u*u*g.a.x+2*u*t*g.ctl.x+t*t*g.b.x, y=u*u*g.a.y+2*u*t*g.ctl.y+t*t*g.b.y; if(Math.hypot(p.x-x,p.y-y)<9+slop) return true; } });
    if(con&&!(best&&best.d<40)) return {k:"con",c:con}; if(best) return best;
    for(const b of S.br){ const k=brBox(S,group(S,b.a)); if(p.x>k.x0-8&&p.x<k.x1+8&&p.y>k.y0-8&&p.y<k.y1+8) return {k:"br",b}; }
    return {k:""}; }
  const nearAtom=(p,r=50)=>S.atoms.map(a=>[dist(p,a),a]).filter(x=>x[0]<r).sort((x,y)=>x[0]-y[0]).map(x=>x[1])[0];
  const anchor=(p,k)=>{ const a=nearAtom(p,k==="arrow"?48:46); if(!a) return {x:p.x,y:p.y}; if(k==="arrow"&&dist(p,a)>21){ const t=angOf(a,p); const s=sides(S,a).sort((x,y)=>adiff(SIDE[x],t)-adiff(SIDE[y],t))[0]; if(s) return {a:a.id,s}; } return {a:a.id}; };
  function settle(c){ /* a line with both ends on atoms becomes a bond */
    if(c.p.every(p=>p.a!=null)&&c.p[0].a===c.p[1].a){ if(c.k==="arrow"&&c.p[0].s!==c.p[1].s) return c; const e=endXY(S,c.p[0]), t=c.p[0].s?0:26; c.p[1]={x:e.x+t+80>W-10?e.x-t-80:e.x+t+80,y:e.y}; }
    if(c.k!=="line"||c.p.some(p=>p.a==null)) return c; S.cons=S.cons.filter(x=>x!==c); const [i,j]=c.p.map(p=>p.a); let b=between(S,i,j);
    if(!b){ const g=group(S,j), a=byId(S,i), z=byId(S,j); if(!g.includes(i)){ const mv=g.length<=group(S,i).length?[g,a,z]:[group(S,i),z,a], w=angOf(mv[1],mv[2]), t=openAng(S,mv[1],mv[2].s,w,mv[0],mv[2])??w, L=bondLen(a.s,z.s,t); shift(S,mv[0],mv[1].x+L*Math.cos(t*RAD)-mv[2].x,mv[1].y+L*Math.sin(t*RAD)-mv[2].y); } b=connect(S,i,j); apart(S,group(S,i),W,H); }
    addLine(b); return null; }
  const bondNear=(p,r=30)=>S.bonds.map(b=>{ const g=bondGeo(S,b); return [dist(p,g.at(g.m,0)),b]; }).filter(x=>x[0]<r).sort((x,y)=>x[0]-y[0]).map(x=>x[1])[0];
  function charge(p,v){ const br=S.br.find(b=>{ const k=brBox(S,group(S,b.a)); return p.x>k.x0-6&&p.x<k.x1+34&&p.y>k.y0-6&&p.y<k.y1+6; }); if(br){ br.q=Math.max(-4,Math.min(4,br.q+v)); return true; } const a=nearAtom(p); if(!a) return false; a.q=Math.max(-4,Math.min(4,a.q+v)); return true; }
  /* put a piece from the tray at p. Returns false if it has nowhere to go */
  function drop(k,p){ if(k.startsWith("el:")){ const id=S.n++; S.atoms.push({id,s:k.slice(3),x:p.x,y:p.y,e:{},q:0,d:""}); moveAtom(S,id,p,W,H); sel={k:"atom",id}; return true; }
    if(k==="+"||k==="-") return charge(p,k==="+"?1:-1);
    if(k==="d+"||k==="d-"){ const a=nearAtom(p); if(!a) return false; a.d=k[1]; return true; }
    if(k==="br"){ const a=nearAtom(p,60); const g=a?group(S,a.id):groups(S).find(g=>{ const b=bbox(S,g); return p.x>b.x0&&p.x<b.x1&&p.y>b.y0&&p.y<b.y1; }); if(!g||brOf(S,g)) return false; const id=g[0]; S.br.push({a:id,q:g.reduce((x,i)=>x+byId(S,i).q,0)}); g.forEach(i=>byId(S,i).q=0); inside(S,g,W,H); sel={k:"br",id}; return true; }
    if(k==="line"){ const b=bondNear(p); if(b) return addLine(b); }
    if(k!=="arrow"){ let best=null; S.atoms.forEach((a,i)=>S.atoms.slice(i+1).forEach(b=>{ const L=dist(a,b); if(L>300||between(S,a.id,b.id)||k==="imf"&&group(S,a.id).includes(b.id)) return; const t=((p.x-a.x)*(b.x-a.x)+(p.y-a.y)*(b.y-a.y))/L/L; if(t<.2||t>.8) return; const d=Math.hypot(p.x-a.x-t*(b.x-a.x),p.y-a.y-t*(b.y-a.y)); if(d<30&&(!best||L<best.L)) best={L,a,b}; }));
      if(best){ const c={id:S.n++,k,p:[{a:best.a.id},{a:best.b.id}],c:0}; S.cons.push(c); if(settle(c)) sel={k:"con",id:c.id}; return true; } }
    const P=k==="arrow"?anchor(p,k):p, e=endXY(S,P), c={id:S.n++,k,p:P.a!=null?[P,{x:Math.min(W-12,e.x+95),y:Math.max(12,e.y-(P.s==="t"?30:0))}]:[{x:p.x-42,y:p.y},{x:p.x+42,y:p.y}],c:0}; S.cons.push(c); sel={k:"con",id:c.id}; return true; }

  /* ---- pointer: every move starts again from the drawing as it was, so what students see is what they get ---- */
  function start(e,d){ drag=Object.assign({x:e.clientX,y:e.clientY,S0:clone(S),sel0:sel,on:false},d); drag.id=e.pointerId; window.addEventListener("pointermove",move); window.addEventListener("pointerup",up); window.addEventListener("pointercancel",cancel); }
  function stop(){ window.removeEventListener("pointermove",move); window.removeEventListener("pointerup",up); window.removeEventListener("pointercancel",cancel); if(drag&&drag.g) drag.g.remove(); U.leaving=null; U.lit=null; U.target=null; drag=null; }
  function cancel(){ S=drag.S0; stop(); render(); }
  function ghost(html,cls,bg){ const g=document.createElement("div"); g.className="ldb-ghost "+(cls||""); g.innerHTML=html; if(bg) g.style.background=bg; document.body.appendChild(g); return g; }
  function move(e){ if(!drag||e.pointerId!==drag.id) return; const D=drag; if(!D.on&&Math.hypot(e.clientX-D.x,e.clientY-D.y)<(D.tray?5:6)) return; if(!D.on){ D.on=true; note=null; U.bad=null; armed=null; }
    e.preventDefault&&e.preventDefault(); const p=pt(e), inB=over(e); S=clone(D.S0); sel=D.sel0; U.atom=null; U.bond=null; U.leaving=null; U.target=null; D.out=false; let g=false;
    if(D.k==="piece"){ g=!(inB&&drop(D.p,p)); }
    else if(D.k==="atom"){ const q={x:p.x-D.dx,y:p.y-D.dy}; if(inB) moveAtom(S,D.a,q,W,H); else { const b=bondsOf(S,D.a); if(b.length>1){ D.ids=group(S,D.a); } else { b.forEach(x=>unbond(S,x)); D.ids=[D.a]; const a=byId(S,D.a); a.x=q.x; a.y=q.y; } D.out=true; U.leaving=D.ids.length===1?D.a:null; } sel={k:"atom",id:D.a}; }
    else if(D.k==="group"){ const a=byId(S,D.ids[0]); if(inB){ shift(S,D.ids,p.x-D.px,p.y-D.py); join(S,D.ids,.8); apart(S,group(S,D.ids[0]),W,H); } else D.out=true; }
    else if(D.k==="e"){ const src=D.b!=null?S.bonds[D.b]:byId(S,D.a); if(D.b!=null) src.e--; else { src.e[D.s]--; if(!src.e[D.s]) delete src.e[D.s]; } g=true; const h=inB?hit(p):{k:""};
      const a=h.k==="side"?h.a:h.k==="atom"?h.a:null; if(h.k==="bond"&&h.b.l*2+h.b.e<6){ h.b.e++; g=false; } else if(a){ const t=angOf(a,p), s=h.k==="side"&&(a.e[h.s]||0)<2?h.s:sides(S,a).filter(s=>(a.e[s]||0)<2).sort((x,y)=>adiff(SIDE[x],t)-adiff(SIDE[y],t))[0]; if(s){ a.e[s]=(a.e[s]||0)+1; g=false; } } }
    else if(D.k==="ln"){ S.bonds[D.b].l--; g=true; if(inB){ const b=bondNear(p); if(b){ addLine(b); g=false; } } }
    else if(D.k==="end"){ const c=S.cons.find(c=>c.id===D.c); if(D.i===2){ const G=conGeo(S,Object.assign({},c,{c:0})), L=dist(G.a,G.b)||1, ux=(G.b.x-G.a.x)/L, uy=(G.b.y-G.a.y)/L; let v=-(p.x-G.a.x)*uy+(p.y-G.a.y)*ux; c.c=Math.abs(v)<7?0:Math.max(-160,Math.min(160,v)); } else { c.p[D.i]=anchor(p,c.k); if(c.p[0].a!=null) U.lit=c.p.map(q=>q.a); if(c.p[D.i].a==null) c.p[D.i]={x:Math.max(8,Math.min(W-8,p.x)),y:Math.max(8,Math.min(H-8,p.y))}; bend(c); D.last=c.id; } }
    else if(D.k==="con"){ const c=S.cons.find(c=>c.id===D.c), G=conGeo(S,c); if(!inB) D.out=true; const dx=p.x-D.px, dy=p.y-D.py; c.p=[G.a,G.b].map(q=>({x:q.x+dx,y:q.y+dy})); }
    else if(D.k==="new"){ const c={id:S.n++,k:D.p,p:[D.from,anchor(p,D.p)],c:0}; S.cons.push(c); bend(c); U.lit=c.p.map(q=>q.a).filter(x=>x!=null); D.last=c.id; sel={k:"con",id:c.id}; }
    if(D.g){ D.g.style.left=e.clientX+"px"; D.g.style.top=e.clientY+"px"; D.g.style.display=g?"":"none"; }
    render(); }
  /* an arrow that starts at a dot curves, the way electron-transfer arrows are drawn */
  function bend(c){ if(c.k!=="arrow") return; const a=endXY(S,c.p[0]), b=endXY(S,c.p[1]); c.c=c.p[0].s||c.p[1].s?(b.x>=a.x?-1:1)*(c.p[0].s==="b"?-1:1)*Math.min(46,dist(a,b)*.32):0; }
  function up(e){ if(!drag||e.pointerId!==drag.id) return; const D=drag, moved=D.on; if(moved){ if(D.out){ S=clone(D.S0); if(D.k==="con") S.cons=S.cons.filter(c=>c.id!==D.c); else removeAtoms(S,D.ids); sel=null; }
      else if(D.last){ const c=S.cons.find(c=>c.id===D.last); if(c&&!settle(c)) sel=null; }
      const b=D.S0; if(D.k==="con"||D.k==="end"||D.k==="new"||D.p&&!D.p.startsWith("el:")){ if(sel&&sel.k!=="atom") sel.pill=true; } stop(); if(!same(b,S)) save(b); hover(e); render(); fire(); return; }
    stop(); if(D.click) D.click(e); else render(); }
  function hover(e){ if(e.pointerType==="touch"){ U.atom=U.bond=U.p=U.br=null; return; } if(!over(e)){ U.atom=U.bond=U.p=U.br=null; return; } const p=pt(e), h=hit(p); U.p=p; U.atom=h.k==="atom"||h.k==="side"?h.a.id:null; U.bond=h.k==="bond"?{a:h.b.a,b:h.b.b}:null; U.br=h.b&&h.k!=="bond"?h.b.a:null; const on=h.k==="side"?"a"+h.a.id+h.s:h.k==="bond"?"b"+h.b.a:""; if(on!==U.on){ U.on=on; U.slot=null; } svg.style.cursor=armed?"":h.k==="atom"||h.k==="br"||h.k==="con"||h.k==="end"?"grab":h.k?"pointer":""; }
  const nearest=(L,p)=>L.map((q,i)=>[dist(p,q),i]).sort((x,y)=>x[0]-y[0])[0]||[99,-1];
  /* with a mouse, one dot moves over to make room: clicking that dot removes it, clicking the open spot adds one */
  function clickSide(a,s,p){ edit(()=>{ a=byId(S,a.id); const n=a.e[s]||0; if(!n) a.e[s]=1; else if(touch){ if(n===1) a.e[s]=2; else delete a.e[s]; }
    else if(n===2) a.e[s]=1; else { const L=sideDots(a,s,2), g=open2(U,`a${a.id}${s}`,L,0); if(dist(p,L[1-g])<5.8) delete a.e[s]; else a.e[s]=2; } U.slot=null; }); }
  function clickBond(b,p){ edit(()=>{ const n=b.l*2+b.e; if(b.l&&!b.e){ b.l--; return; } const G=bondGeo(S,b), H=bondGeo(S,b,b.e+1).dots, g=b.e%2&&!touch?open2(U,`b${b.a}-${b.b}:${b.e}`,H,H.length-2):-1, near=nearest(g<0?G.dots:H.filter((_,i)=>i!==g),p); if(!touch&&b.e&&near[0]<6||n>=6) b.e--; else b.e++; U.slot=null; }); }
  svg.addEventListener("touchstart",e=>{ touch=true; const r=e.touches[0]; if(armed||hit(pt(r)).k) e.preventDefault(); },{passive:false});
  svg.addEventListener("pointerdown",e=>{ if(e.button||drag) return; touch=e.pointerType==="touch"; svg.focus({preventScroll:true}); svg.style.outline="none"; const p=pt(e), h=hit(p), P=armed;
    if(P&&h.k!=="pm"){ if(P==="line"&&h.k==="bond"){ edit(()=>addLine(h.b)); return; }
      if(P==="line"||P==="arrow"||P==="imf"){ start(e,{k:"new",p:P,from:anchor(p,P),click:()=>{ armed=null; edit(()=>{ drop(P,p); if(sel) sel.pill=true; }); }}); return; }
      edit(()=>{ if(drop(P,p)){ if(P==="br"){ armed=null; } } else if(!h.k) armed=null; }); return; }
    if(h.k==="pm"){ edit(()=>{ h.b.q=Math.max(-4,Math.min(4,h.b.q+h.v)); }); return; }
    if(h.k==="end") return start(e,{k:"end",c:h.c.id,i:h.i});
    if(h.k==="mark") return start(e,{k:"none",click:()=>edit(()=>{ if(h.m.k==="q") h.a.q=0; else h.a.d=""; })});
    if(h.k==="atom") return start(e,{k:"atom",a:h.a.id,dx:p.x-h.a.x,dy:p.y-h.a.y,click:()=>{ sel=sel&&sel.k==="atom"&&sel.id===h.a.id&&sel.pill?null:{k:"atom",id:h.a.id,pill:true}; render(); }});
    if(h.k==="bond"){ const i=S.bonds.indexOf(h.b), g=()=>ghost(`<svg width="12" height="12"><circle cx="6" cy="6" r="4.6"/></svg>`); return start(e,h.b.e?{k:"e",b:i,g:Object.assign(g(),{style:"display:none"}),click:()=>clickBond(h.b,p)}:h.b.l?{k:"ln",b:i,g:Object.assign(ghost(PIECE.line.g),{style:"display:none"}),click:()=>clickBond(h.b,p)}:{k:"none",click:()=>clickBond(h.b,p)}); }
    if(h.k==="side"){ const n=h.a.e[h.s]; return start(e,n?{k:"e",a:h.a.id,s:h.s,g:Object.assign(ghost(`<svg width="12" height="12"><circle cx="6" cy="6" r="4.6"/></svg>`),{style:"display:none"}),click:()=>{ if(touch) sel={k:"atom",id:h.a.id}; clickSide(h.a,h.s,p); }}:{k:"none",click:()=>{ if(touch) sel={k:"atom",id:h.a.id}; clickSide(h.a,h.s,p); }}); }
    if(h.k==="con") return start(e,{k:"con",c:h.c.id,px:p.x,py:p.y,click:()=>{ sel={k:"con",id:h.c.id,pill:true}; render(); }});
    if(h.k==="br") return start(e,{k:"group",ids:group(S,h.b.a),px:p.x,py:p.y,click:()=>{ sel={k:"br",id:h.b.a,pill:true}; render(); }});
    sel=null; render(); });
  svg.addEventListener("pointermove",e=>{ if(drag) return; hover(e); render(); });
  svg.addEventListener("pointerleave",()=>{ if(drag) return; U.atom=U.bond=U.p=U.br=null; render(); });
  /* tray */
  host.querySelectorAll(".ldb-tray [data-p]").forEach(b=>{ const k=b.dataset.p, el=k.startsWith("el:");
    const press=()=>{ if(el){ edit(()=>{ sel=null; drop(k,spot()); }); armed=null; render(); } else { armed=armed===k?null:k; sel=null; note=null; render(); } };
    b.addEventListener("pointerdown",e=>{ if(e.button||drag) return; e.preventDefault(); touch=e.pointerType==="touch"; const g=el?ghost(k.slice(3),"el",tint(colOf(k.slice(3)),.76)):ghost(PIECE[k].g); g.style.display="none"; start(e,{k:"piece",p:k,tray:1,g,click:press}); });
    b.addEventListener("click",e=>{ if(e.detail===0) press(); }); });
  function spot(){ const c={x:W/2,y:H/2}; let best=c, bd=1e9; for(let x=70;x<=W-70;x+=20) for(let y=70;y<=H-80;y+=20){ const p={x,y}; if(S.atoms.some(a=>dist(a,p)<150)||S.br.some(b=>{ const k=brBox(S,group(S,b.a)); return x>k.x0-60&&x<k.x1+90&&y>k.y0-60&&y<k.y1+60; })) continue; const d=dist(p,c)+Math.abs(y-c.y); if(d<bd){ bd=d; best=p; } } return best; }
  /* small buttons */
  function act(k,inPill){ if(k==="undo"&&past.length){ next.push(clone(S)); S=past.pop(); sel=null; note=null; U.bad=null; render(); fire(); return; } if(k==="redo"&&next.length){ past.push(clone(S)); S=next.pop(); sel=null; note=null; U.bad=null; render(); fire(); return; }
    if(k==="bin"&&!inPill){ edit(()=>{ S=Object.assign(empty(),{n:S.n}); sel=null; }); return; }
    if(!sel) return; if(k==="bin"){ edit(()=>{ if(sel.k==="con") S.cons=S.cons.filter(c=>c.id!==sel.id); else if(sel.k==="br"){ S.br=S.br.filter(b=>b.a!==sel.id); } else removeAtoms(S,group(S,sel.id)); sel=null; }); return; }
    const g=group(S,sel.id);
    if(k==="turn") edit(()=>{ const c=g.reduce((p,i)=>{ const a=byId(S,i); return {x:p.x+a.x/g.length,y:p.y+a.y/g.length}; },{x:0,y:0}), R={t:"r",r:"b",b:"l",l:"t",tr:"br",br:"bl",bl:"tl",tl:"tr"}; g.forEach(i=>{ const a=byId(S,i), dx=a.x-c.x, dy=a.y-c.y; a.x=c.x-dy; a.y=c.y+dx; a.e=Object.fromEntries(Object.entries(a.e).map(([s,n])=>[R[s],n])); });
      S.cons.forEach(c=>c.p.forEach(p=>{ if(g.includes(p.a)&&p.s) p.s=R[p.s]; })); apart(S,g,W,H); });
    if(k==="copy") edit(()=>{ const map={}, b=bbox(S,g,1), w=b.x1-b.x0, h=b.y1-b.y0; g.forEach(i=>{ const a=clone(byId(S,i)); map[i]=a.id=S.n++; S.atoms.push(a); }); S.bonds.filter(x=>g.includes(x.a)).forEach(x=>S.bonds.push({a:map[x.a],b:map[x.b],l:x.l,e:x.e})); const B=brOf(S,g); if(B) S.br.push({a:map[B.a],q:B.q}); const N=Object.values(map);
      const at=[[w+50,0],[-w-50,0],[0,h+30],[0,-h-30],[w+50,h+30],[-w-50,-h-30],[w+50,-h-30],[-w-50,h+30]].find(([dx,dy])=>{ const x=b.x0+dx, y=b.y0+dy; return x>4&&y>4&&x+w<W-4&&y+h<H-4&&groups(S).every(q=>q.some(i=>N.includes(i))||(()=>{ const z=bbox(S,q,1); return z.x0>x+w||z.x1<x||z.y0>y+h||z.y1<y; })()); })||[w*.7,h*.7]; shift(S,N,...at); apart(S,N,W,H); sel={k:"atom",id:map[sel.id],pill:true}; }); }
  $(".ldb-tools").addEventListener("click",e=>{ const b=e.target.closest("[data-act]"); if(b) act(b.dataset.act); });
  pill.addEventListener("click",e=>{ const b=e.target.closest("[data-act]"); if(b&&b.dataset.act!=="move") act(b.dataset.act,true); });
  pill.addEventListener("pointerdown",e=>{ if(!e.target.closest(".mv")||!sel) return; e.preventDefault(); const p=pt(e); start(e,{k:"group",ids:group(S,sel.id),px:p.x,py:p.y}); });
  svg.addEventListener("keydown",e=>{ const z=(e.ctrlKey||e.metaKey)&&e.key.toLowerCase(); if(z==="z"||z==="y"){ e.preventDefault(); act(z==="y"||e.shiftKey?"redo":"undo"); return; } if(e.key==="Escape"){ armed=null; sel=null; render(); return; }
    if(!sel) return; if(e.key==="Delete"||e.key==="Backspace"){ e.preventDefault(); if(sel.k==="atom") edit(()=>{ const id=sel.id; bondsOf(S,id).forEach(b=>unbond(S,b)); removeAtoms(S,[id]); sel=null; }); else act("bin",true); return; }
    if(sel.k!=="atom") return; const v={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-8],ArrowDown:[0,8]}[e.key]; if(v){ e.preventDefault(); edit(()=>{ const g=group(S,sel.id); shift(S,g,...v); join(S,g,.98); apart(S,group(S,sel.id),W,H); }); } else if(e.key==="."){ e.preventDefault(); edit(()=>put(S,byId(S,sel.id),1,-90)); } });
  svg.addEventListener("blur",()=>{ svg.style.outline=""; });
  new ResizeObserver(()=>{ if(!drag) render(); }).observe(svg);
  render();
  return {get:()=>clone(S), set(s){ S=s?clone(s):empty(); past=[]; next=[]; sel=null; armed=null; note=null; U.bad=null; W=0; render(); }, say(c,t,bad){ note=c?{c,t}:null; U.bad=bad&&bad.length?bad:null; sel=null; armed=null; render(); }, size:()=>({W,H})}; };

/* ---------- targets: the chemistry a question asks for ---------- */
/* a: atoms with a place to draw them (in bond lengths); b: [i, j, shared pairs]; n: unshared electrons on each atom (worked out when left out); q: charge */
const T=AS.DOT.targets={
  H:{a:[["H",0,0]]},O:{a:[["O",0,0]]},Na:{a:[["Na",0,0]]},Cl:{a:[["Cl",0,0]]},
  "Na+":{a:[["Na",0,0]],n:[0],q:1},"Cl-":{a:[["Cl",0,0]],n:[8],q:-1},"Mg2+":{a:[["Mg",0,0]],n:[0],q:2},"Ca2+":{a:[["Ca",0,0]],n:[0],q:2},"O2-":{a:[["O",0,0]],n:[8],q:-2},
  N2:{a:[["N",0,0],["N",1,0]],b:[[0,1,3]]},O2:{a:[["O",0,0],["O",1,0]],b:[[0,1,2]]},HCl:{a:[["H",0,0],["Cl",1,0]],b:[[0,1,1]]},
  H2O:{a:[["O",0,0],["H",1,0],["H",0,1]],b:[[0,1,1],[0,2,1]]},NH3:{a:[["N",0,0],["H",-1,0],["H",1,0],["H",0,1]],b:[[0,1,1],[0,2,1],[0,3,1]]},CH4:{a:[["C",0,0],["H",-1,0],["H",1,0],["H",0,-1],["H",0,1]],b:[[0,1,1],[0,2,1],[0,3,1],[0,4,1]]},
  CO2:{a:[["C",0,0],["O",-1,0],["O",1,0]],b:[[0,1,2],[0,2,2]]},
  "NH4+":{a:[["N",0,0],["H",-1,0],["H",1,0],["H",0,-1],["H",0,1]],b:[[0,1,1],[0,2,1],[0,3,1],[0,4,1]],n:[0,0,0,0,0],q:1},
  "OH-":{a:[["O",0,0],["H",1,0]],b:[[0,1,1]],n:[6,0],q:-1}};
function info(t){ const b=t.b||[], ord=t.a.map((_,i)=>b.filter(x=>x[0]===i||x[1]===i).reduce((s,x)=>s+x[2],0)); const n=t.n||t.a.map((a,i)=>VAL[a[0]]-ord[i]); return {els:t.a.map(a=>a[0]),b,ord,n,q:t.q||0,total:n.reduce((x,y)=>x+y,0)+2*b.reduce((x,y)=>x+y[2],0)}; }
const counts=L=>L.reduce((c,s)=>(c[s]=(c[s]||0)+1,c),{}), sameCount=(p,q)=>{ p=counts(p); q=counts(q); return Object.keys({...p,...q}).every(k=>p[k]===q[k]); };
/* a tidy drawing of targets, for the model answer. at: where each one goes, in bond lengths */
AS.DOT.build=function(names,at,delta){ const S=empty(); names.forEach((f,k)=>{ const t=T[f], I=info(t), o=at?at[k]:[k*2.2,0], ids=t.a.map(a=>{ S.atoms.push({id:S.n,s:a[0],x:(a[1]+o[0])*(L0+2),y:(a[2]+o[1])*(L0+2),e:{},q:0,d:delta&&delta[a[0]]||""}); return S.n++; });
    I.b.forEach(([i,j,l])=>S.bonds.push({a:ids[i],b:ids[j],l,e:0})); ids.forEach((id,i)=>{ const a=byId(S,id); if(I.b.length) for(let n=I.n[i];n>0;n-=2){ const s=["t","b","l","r"].filter(s=>sides(S,a).includes(s)&&!a.e[s])[0]; a.e[s]=2; } else put(S,a,I.n[i],-90); });
    if(I.q){ if(I.total) S.br.push({a:ids[0],q:I.q}); else byId(S,ids[0]).q=I.q; } }); return S; };
/* every way to match a drawn group to a target. need(kind) picks how strict: atoms and joins only, or the bonds too */
function match(S,ids,I,order,dots){ const map=[]; const ok=(i,id)=>{ const a=byId(S,id); if(a.s!==I.els[i]||map.includes(id)) return false; if(dots&&ne(a)!==I.n[i]) return false; for(let j=0;j<i;j++){ const w=I.b.find(b=>b[0]===i&&b[1]===j||b[0]===j&&b[1]===i), h=between(S,id,map[j]); if(!w!==!h) return false; if(w&&order&&h.l*2+h.e!==w[2]*2) return false; } return true; };
  const go=i=>{ if(i===I.els.length) return true; for(const id of ids){ if(ok(i,id)){ map[i]=id; if(go(i+1)) return true; map.length=i; } } return false; }; return ids.length===I.els.length&&go(0)?map.slice():null; }
const fm=f=>{ const m=f.match(/^(.*?)(\d*[+-])?$/), body=m[2]&&/[a-zA-Z)]\d?$/.test(m[1])?m[1]:f.replace(/[+-]$/,""); const q=f.endsWith("+")||f.endsWith("-")?(body==="NH"?"+":f.slice(body.length)):""; return (body==="NH"?"NH4":body).replace(/\d+/g,"<sub>$&</sub>")+(q?`<sup>${q.replace("-","−")}</sup>`:""); };
AS.DOT.fm=fm;
const cap=s=>s[0].toUpperCase()+s.slice(1), plural=(n,s)=>`${n} ${s}${n===1?"":"s"}`;
const around=(S,id)=>ne(byId(S,id))+bondsOf(S,id).reduce((x,b)=>x+b.l*2+b.e,0), chargeOf=(S,g)=>{ const b=brOf(S,g); return (b?b.q:0)+g.reduce((x,i)=>x+byId(S,i).q,0); };
function shells(S,g,skip){ for(const id of g){ const s=byId(S,id).s, n=around(S,id), f=fullShell(s); if(skip&&skip(id)) continue; if(n<f) return {ok:false,bad:[id],msg:`${cap(NAME[s])} has ${plural(n,"electron")} around it, so its valence shell is not full. Shared electrons count for both atoms.`}; if(n>f&&(f===2||["C","N","O","F","B","Be"].includes(s))) return {ok:false,bad:[id],msg:`${cap(NAME[s])} has ${n} electrons around it. That is more than its valence shell can hold.`}; } return null; }

AS.DOT.check=function(S,Q){ const no=(msg,bad=[])=>({ok:false,msg,bad}); if(!S.atoms.length) return no("The board is empty. Drag the elements onto it first.");
  if(!Q.want) return freeCheck(S);
  const need=Q.want.map(f=>({f,I:info(T[f])})), all=need.flatMap(t=>t.I.els), have=S.atoms.map(a=>a.s), cw=counts(all), ch=counts(have);
  for(const s of have) if(!cw[s]) return no(`${cap(NAME[s])} is not part of this drawing.`,S.atoms.filter(a=>a.s===s).map(a=>a.id));
  for(const s of Object.keys(cw)) if((ch[s]||0)!==cw[s]) return no(`Count the ${NAME[s]} atoms. Your drawing has ${ch[s]||0}.`);
  const G=groups(S), covalent=need.some(t=>t.I.b.length), used=new Set();
  if(G.length>need.length){ const lone=G.slice().sort((p,q)=>p.length-q.length)[0]; return no("Some atoms are not joined yet. Drag the atoms close together until they join.",lone); }
  if(!covalent&&S.bonds.length) return no(Q.arrow?"Keep the two atoms separate. The arrow shows the electron that moves from one atom to the other.":"These atoms are joined. Ions in an ionic compound do not share electrons, so pull them apart.",G.find(g=>g.length>1));
  if(G.length<need.length) return no("Two molecules are joined with a covalent bond. Pull them apart so that each molecule is separate.");
  const pairs=[];
  for(const t of need){ const g=G.find((g,i)=>!used.has(i)&&sameCount(g.map(i=>byId(S,i).s),t.I.els)&&(match(S,g,t.I)||!G.some((h,j)=>j!==i&&!used.has(j)&&sameCount(h.map(k=>byId(S,k).s),t.I.els)&&match(S,h,t.I)))); if(!g) return no("Count the atoms in each molecule. One molecule has too many and another has too few."); used.add(G.indexOf(g)); pairs.push([t,g]); }
  for(const [t,g] of pairs){ const I=t.I, one=g.length===1, tot=g.reduce((x,i)=>x+ne(byId(S,i)),0)+S.bonds.filter(b=>g.includes(b.a)).reduce((x,b)=>x+b.l*2+b.e,0), br=brOf(S,g), q=chargeOf(S,g);
    if(one){ const a=byId(S,g[0]), n=ne(a); if(!I.q){ if(n!==I.n[0]) return no(`This ${NAME[a.s]} atom shows ${plural(n,"valence electron")}. Use its group on the periodic table to check that number.`,g); if(q) return no("A neutral atom has no charge.",g); }
      else { if(I.q>0&&n!==0&&n!==8) return no(`The ${NAME[a.s]} ion still shows ${plural(n,"dot")}. A metal atom loses all of its valence electrons when it forms an ion.`,g); if(I.q<0&&n!==I.n[0]) return no(`The ${NAME[a.s]} ion shows ${plural(n,"dot")}. A nonmetal atom gains electrons until its valence shell is full.`,g);
        if(I.q<0&&!br) return no(`Put the ${NAME[a.s]} ion in brackets, with its charge outside.`,g); if(q!==I.q) return no(q===0?`The ${NAME[a.s]} ion needs a charge.`:Math.sign(q)!==Math.sign(I.q)?`Check the sign of the charge on ${NAME[a.s]}. Losing electrons leaves an ion positive, and gaining electrons makes it negative.`:`Check the size of the charge on ${NAME[a.s]}. Compare it with the number of electrons lost or gained.`,g); }
      continue; }
    if(!match(S,g,I)){ const h=g.find(i=>byId(S,i).s==="H"&&bondsOf(S,i).length>1); if(h!=null) return no("Hydrogen can form only one bond, so it cannot be in the middle.",[h]); return no("Check which atom is in the center. The atom that can form the most bonds goes there."); }
    for(const b of S.bonds.filter(b=>g.includes(b.a))){ const n=b.l*2+b.e, A=[b.a,b.b], nm=A.map(i=>NAME[byId(S,i).s]).join(" and "); if(!n) return no(`There are no shared electrons between ${nm} yet.`,A); if(n%2) return no(`There ${n===1?"is 1 electron":`are ${n} electrons`} between ${nm}. A covalent bond is a shared pair of electrons.`,A); }
    if(match(S,g,I,true,true)==null){ const sh=shells(S,g); if(tot!==I.total){ const less=tot<I.total; if(less&&sh) return no(sh.msg,sh.bad); return no(`Your drawing${pairs.length>1?" of one molecule":""} shows ${tot} valence electrons. Add up the valence electrons that the atoms bring${I.q?", and account for the charge":""}. You have too ${less?"few":"many"}.`,sh?sh.bad:[]); }
      if(sh) return no(sh.msg,sh.bad); const m=match(S,g,I); const w=m.findIndex((id,i)=>bondsOf(S,id).reduce((x,b)=>x+b.l*2+b.e,0)/2!==I.ord[i]); return no(`Every valence shell is full, but check the bonds on ${NAME[I.els[Math.max(0,w)]]}. How many bonds does each atom usually form?`,w>=0?[m[w]]:[]); }
    if(I.q){ if(!br) return no(`${fm(t.f)} is an ion. Put brackets around the whole ion, with the charge outside.`,g); if(q!==I.q) return no(q?"Check the charge on the ion.":"The ion needs its charge outside the brackets."); } else if(br||q) return no("This molecule is neutral, so it has no brackets or charge."); }
  if(Q.arrow){ const A=S.cons.filter(c=>c.k==="arrow"), el=p=>{ if(p.a!=null) return byId(S,p.a).s; const a=S.atoms.map(a=>[dist(a,p),a]).sort((x,y)=>x[0]-y[0])[0]; return a[0]<75?a[1].s:null; }; if(!A.length) return no("Add an arrow that shows which electron moves."); if(A.length>1) return no("Use one arrow for each electron that moves."); if(el(A[0].p[0])===Q.arrow[1]&&el(A[0].p[1])===Q.arrow[0]) return no("Check the direction of your arrow. It points from the atom that loses the electron to the atom that gains it."); if(el(A[0].p[0])!==Q.arrow[0]||el(A[0].p[1])!==Q.arrow[1]) return no("Start the arrow at the electron that moves, and end it at the atom that gains the electron."); }
  if(Q.delta){ const miss=S.atoms.filter(a=>Q.delta[a.s]&&!a.d); if(miss.length) return no("Label the partial charge on every atom.",miss.map(a=>a.id)); const wrong=S.atoms.filter(a=>Q.delta[a.s]&&a.d!==Q.delta[a.s]); if(wrong.length) return no("Check the partial charges. The atom with the higher electronegativity pulls the shared electrons closer to itself.",wrong.map(a=>a.id)); }
  if(Q.imf){ const D=S.cons.filter(c=>c.k==="imf"); if(!D.length) return no("Add a dotted line for the attraction between the two molecules."); for(const c of D){ const A=c.p.map(p=>p.a!=null?byId(S,p.a):S.atoms.map(a=>[dist(a,p),a]).filter(x=>x[0]<60).sort((x,y)=>x[0]-y[0]).map(x=>x[1])[0]); if(!A[0]||!A[1]) return no("Each end of the dotted line should reach an atom."); if(group(S,A[0].id).includes(A[1].id)) return no("The dotted line is inside one molecule. This attraction is between two separate molecules."); if(A.map(a=>a.s).sort().join()!==Q.imf.slice().sort().join()) return no(`Your dotted line joins ${NAME[A[0].s]} to ${NAME[A[1].s]}. Opposite partial charges attract, so check which atoms those are.`,A.map(a=>a.id)); } }
  let msg=Q.good||"Correct."; if(Q.want.length===1&&S.atoms.length===1){ const a=S.atoms[0], n=ne(a); if(CARD.filter(s=>a.e[s]).length<Math.min(4,n)) msg="Correct number of dots. Most diagrams put one dot on each side before making any pairs."; }
  return {ok:true,msg,bad:[]}; };
/* free draw: any molecule or ion, checked with electron counts and valence shells */
function freeCheck(S){ for(const g of groups(S)){ const els=g.map(i=>byId(S,i).s), q=chargeOf(S,g), tot=g.reduce((x,i)=>x+ne(byId(S,i)),0)+S.bonds.filter(b=>g.includes(b.a)).reduce((x,b)=>x+b.l*2+b.e,0), val=els.reduce((x,s)=>x+VAL[s],0)-q, name=g.length===1?NAME[els[0]]:"this molecule";
    const odd=S.bonds.find(b=>g.includes(b.a)&&(b.l*2+b.e)%2); if(odd) return {ok:false,bad:[odd.a,odd.b],msg:"A covalent bond is a shared pair of electrons. One bond here has an electron without a partner."};
    if(tot!==val&&!(g.length===1&&isMetal(els[0])&&q>0&&tot===8)) return {ok:false,bad:g,msg:g.length===1?`This ${name} ${q?"ion":"atom"} shows ${plural(tot,"valence electron")}. Check its group${q?" and its charge":""}.`:`This drawing shows ${tot} valence electrons. The atoms bring ${val}${q?", counting the charge":""}.`};
    if(g.length>1){ const sh=shells(S,g); if(sh) return sh; } }
  return {ok:true,bad:[],msg:"The electron count is right"+(S.bonds.length?", and every valence shell is full.":".")}; }

/* ---------- a set of questions, plus a free board ---------- */
AS.DOT.quiz=function(host,Qs,o={}){ const key=o.key||"lewis-builder-v1"; let mem={}; try{ mem=JSON.parse(localStorage.getItem(key))||{}; }catch(e){} mem.d=mem.d||{}; mem.ok=mem.ok||{}; mem.t=mem.t||{}; const keep=()=>{ try{ localStorage.setItem(key,JSON.stringify(mem)); }catch(e){} };
  host.classList.add("ldb"); host.innerHTML=`<nav class="ldb-nav" aria-label="Questions">${Qs.map((q,i)=>`<button type="button" data-i="${i}" aria-label="Question ${i+1}">${i+1}</button>`).join("")}<button type="button" class="free" data-i="free" aria-label="Free draw">Free<span> draw</span></button></nav><div class="ldb-q"><p></p><button type="button" class="ldb-check">Check</button></div><div class="ldb-pad"></div><div class="ldb-model" hidden></div>`;
  const $=q=>host.querySelector(q), rich=s=>s.replace(/\{([^}]+)\}/g,(_,f)=>fm(f)); let cur=mem.at??0; if(cur!=="free"&&!Qs[cur]) cur=0;
  const pad=AS.DOT.pad($(".ldb-pad"),{state:mem.d[cur],onChange:s=>{ mem.d[cur]=s; if(mem.ok[cur]){ delete mem.ok[cur]; nav(); } keep(); }});
  const nav=()=>host.querySelectorAll(".ldb-nav button").forEach(b=>{ const i=b.dataset.i; b.setAttribute("aria-current",String(cur)===i); b.classList.toggle("done",!!mem.ok[i]); });
  function model(){ const m=$(".ldb-model"), q=Qs[cur]; if(cur==="free"||(mem.t[cur]||0)<3){ m.hidden=true; return; } const S=q.model?q.model():AS.DOT.build(q.want,null,q.delta), ids=S.atoms.map(a=>a.id), b=bbox(S,ids,1), x=b.x0-14,y=b.y0-14,w=b.x1-b.x0+28,h=b.y1-b.y0+28; m.innerHTML=`<b>One correct drawing</b><svg viewBox="${F(x)} ${F(y)} ${F(w)} ${F(h)}" width="${F(w)}" role="img" aria-label="A correct drawing">${draw(S)}</svg>`; m.hidden=false; }
  function show(){ $(".ldb-q p").innerHTML=cur==="free"?"Draw any atom, ion or molecule.":rich(Qs[cur].ask); nav(); model(); }
  $(".ldb-nav").addEventListener("click",e=>{ const b=e.target.closest("[data-i]"); if(!b) return; cur=b.dataset.i==="free"?"free":+b.dataset.i; mem.at=cur; keep(); pad.set(mem.d[cur]); show(); });
  $(".ldb-check").addEventListener("click",()=>{ const r=AS.DOT.check(pad.get(),cur==="free"?{}:Qs[cur]); if(cur!=="free"){ if(r.ok) mem.ok[cur]=1; else { delete mem.ok[cur]; if(pad.get().atoms.length) mem.t[cur]=(mem.t[cur]||0)+1; } } keep(); pad.say(r.ok?"good":"bad",`<span>${r.msg}</span>`,r.bad); nav(); model(); });
  show(); return {pad,go:i=>{ cur=i; pad.set(mem.d[cur]); show(); }}; };
})();
