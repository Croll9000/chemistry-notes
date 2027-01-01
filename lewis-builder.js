/* Lewis Dot Diagram Builder
   AS.DOT.pad(host, {state, onChange})      a free drawing board: elements, dots, bonds, arrows, charges, brackets, partial charges, dotted lines
   AS.DOT.board(host, {state, onChange, free}) the same board with a switch, Dots or Ions. Ions is the board of ion-builder.js: whole ions, transition metals, polyatomic ions, formulas and names
     Without ion-builder.js there is no switch. The state is a drawing state with two more parts: ion (the state of the Ions side) and m: 1 when that side is open
     In AS.DOT.quiz, a question of type "ions" opens the Ions side, and free draw has the switch. Load particle-kit.js, builder-shell.js and ion-builder.js for them
   AS.DOT.check(state, question)            compares the chemistry of a drawing with a question (never the positions), returns {ok, msg, bad:[atom ids]}
   AS.DOT.quiz(host, questions, {key})      a set of drawing questions plus a free-draw board
   A question: {ask:"Draw … {H2O}.", want:["H2O"], delta:{O:"-",H:"+"}, imf:["O","H"], arrow:["Na","Cl"], model:()=>state}
   Drawing state: {n, atoms:[{id,s,x,y,e:{"270":2,…},q,d}], bonds:[{a,b,l,e}], cons:[{id,k,p:[end,end],c}], br:[{a,q}]}
     e: dots around the atom, by angle in degrees (0 right, 90 down, 180 left, 270 up); bonds: l = lines, e = dots between the atoms; cons: arrows, dotted lines and loose bond lines; br: brackets around the group that holds atom a. */
(function(){
"use strict";
const AS=window.AS=window.AS||{};
const COL=Object.assign({Sn:"#B5B5AD",Be:"#C7D9A7",Xe:"#7FD3E8",Sr:"#D8C9A8",Kr:"#7A7A7A",Rb:"#C9B6E4"},
  {H:"#0070C0",O:"#E00000",C:"#00B050",N:"#7030A0",S:"#FAEE03",P:"#8E2323",F:"#CCFF00",Cl:"#05DB04",Br:"#7B3F00",I:"#AC00A0",He:"#6BD3FE",Ne:"#E1043B",Ar:"#FF00EC",Li:"#FF007A",Na:"#FF7800",K:"#0ED6D6",Mg:"#AFB3A4",Ca:"#CECECE",Al:"#64727B",Si:"#828282",B:"#00C78F"},AS.ELCOL||{});
const colOf=s=>COL[s]||"#9aa7ad";
/* the main-group elements, laid out as they are on the periodic table */
const PT=[["H",0,0,0,0,0,0,"He"],["Li","Be","B","C","N","O","F","Ne"],["Na","Mg","Al","Si","P","S","Cl","Ar"],["K","Ca","Ga","Ge","As","Se","Br","Kr"],["Rb","Sr","In","Sn","Sb","Te","I","Xe"]];
/* negative ions of one atom end in -ide */ const ION=s=>({H:"hydride",N:"nitride",P:"phosphide",O:"oxide",S:"sulfide",Se:"selenide",F:"fluoride",Cl:"chloride",Br:"bromide",I:"iodide"})[s]||NAME[s];
const VAL={}, NAME={H:"hydrogen",He:"helium",Li:"lithium",Be:"beryllium",B:"boron",C:"carbon",N:"nitrogen",O:"oxygen",F:"fluorine",Ne:"neon",Na:"sodium",Mg:"magnesium",Al:"aluminum",Si:"silicon",P:"phosphorus",S:"sulfur",Cl:"chlorine",Ar:"argon",K:"potassium",Ca:"calcium",Ga:"gallium",Ge:"germanium",As:"arsenic",Se:"selenium",Br:"bromine",Kr:"krypton",Rb:"rubidium",Sr:"strontium",In:"indium",Sn:"tin",Sb:"antimony",Te:"tellurium",I:"iodine",Xe:"xenon"};
PT.forEach(r=>r.forEach((s,i)=>{ if(s) VAL[s]=s==="He"?2:i+1; }));
const isMetal=s=>["Li","Be","Na","Mg","Al","K","Ca","Ga","Rb","Sr","In","Sn"].includes(s);
const BIG=["Si","P","S","Cl","Ge","As","Se","Br","Kr","Sn","Sb","Te","I","Xe"];

/* ---------- geometry ---------- */
const INK="#1b2328", R=22, L0=86, DOT=4.6, PAIR=6.8, RAD=Math.PI/180;
const CARD=["270","0","90","180"];
const two=s=>s.length>1;
const norm=t=>((t%360)+360)%360, keyOf=t=>String(Math.round(norm(t)*10)/10%360);
/* bonded atoms sit far enough apart for what is between them and for the next pair, so an open spot never touches an atom */
const bondLen=(S,b)=>(b.l?80:[L0,L0,100,104][Math.ceil(b.e/2)])+([b.a,b.b].some(i=>bondsOf(S,i).length>4)?18:0);
const angOf=(a,b)=>norm(Math.atan2(b.y-a.y,b.x-a.x)/RAD), adiff=(p,q)=>{ const d=Math.abs(p-q)%360; return d>180?360-d:d; };
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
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
/* Where dots go. A lone atom has four sides. Around a bonded atom, bonds and unshared electrons spread out:
   layout() shares n places among the gaps between the bonds, as evenly as the gaps allow. */
function layout(T,n){ if(!T.length) return CARD.map(Number); const t=T.map(norm).sort((p,q)=>p-q), G=t.map((x,i)=>({x,w:i+1<t.length?t[i+1]-x:t[0]+360-x,c:0})); for(;n>0;n--) G.reduce((p,q)=>q.w/(q.c+2)>p.w/(p.c+2)+.01?q:p).c++; return G.flatMap(g=>Array.from({length:g.c},(_,i)=>norm(g.x+g.w*(i+1)/(g.c+1)))); }
const lone=a=>Object.keys(a.e).filter(k=>a.e[k]);
function places(S,a){ const b=bondsOf(S,a.id).length, k=lone(a), n=Math.max(4-b,k.length); return BIG.includes(a.s)&&b>1&&k.length===n&&k.every(x=>a.e[x]===2)&&360/(b+n+1)>=44?n+1:n; }
/* the places on an atom that hold dots, or could */
function sides(S,a){ const T=angs(S,a), k=lone(a); if(!T.length) return [...new Set(CARD.concat(k))]; const n=places(S,a), out=k.slice(), far=t=>out.every(x=>adiff(+x,t)>44)&&T.every(x=>adiff(x,t)>38);
  layout(T,n).forEach(t=>{ if(out.length<n&&far(t)) out.push(keyOf(t)); }); while(out.length<n){ const t=layout(T.concat(out.map(Number)),1)[0]; if(!far(t)) break; out.push(keyOf(t)); } return out; }
function rekey(S,a,from,to){ const e={}, m={}; from.forEach((k,i)=>{ const t=keyOf(to[i]); m[k]=t; e[t]=a.e[k]; }); a.e=e; S.cons.forEach(c=>c.p.forEach(p=>{ if(p.a===a.id&&p.s!=null&&m[p.s]) p.s=m[p.s]; })); }
/* unshared electrons move to the open places around the bonds, each taking the nearest one. A student who slides a pair somewhere else keeps it there (pin) until the bonds change */
function tidy(S,a){ const T=angs(S,a), k=lone(a).sort((p,q)=>p-q); if(!T.length) delete a.pin; if(!k.length) return; if(a.pin&&k.every(x=>T.every(t=>adiff(+x,t)>34))) return; delete a.pin;
  const pairs=k.every(x=>a.e[x]===2), ord=bondsOf(S,a.id).reduce((x,b)=>x+Math.ceil((b.l*2+b.e)/2),0), n=T.length&&pairs&&k.length===4-ord?k.length:places(S,a), L=layout(T,n); if(L.length<k.length) return;
  let best=null; const go=(i,used,sum)=>{ if(best&&sum>=best[0]) return; if(i===k.length){ best=[sum,used.slice()]; return; } L.forEach((t,j)=>{ if(!used.includes(j)) go(i+1,used.concat(j),sum+adiff(+k[i],t)); }); }; go(0,[],0); rekey(S,a,k,best[1].map(j=>L[j])); }
/* after any change: bond lengths first, then the unshared electrons */
function arrange(S,W,H){ S.bonds.forEach(b=>{ const p=byId(S,b.a), q=byId(S,b.b), d=dist(p,q), L=bondLen(S,b); if(Math.abs(d-L)<.5) return; const T=Object.assign({},S,{bonds:S.bonds.filter(x=>x!==b)}), g=group(T,b.b); if(g.includes(b.a)) return; const h=group(T,b.a), k=(L-d)/(d||1), mv=g.length<=h.length?[g,k]:[h,-k]; shift(S,mv[0],(q.x-p.x)*mv[1],(q.y-p.y)*mv[1]); if(W) apart(S,group(S,b.a),W,H); }); S.atoms.forEach(a=>tidy(S,a)); }
function sidePos(a,s,extra=0){ const t=+s*RAD, ux=Math.cos(t), uy=Math.sin(t), r=R+8.4+extra; return {x:a.x+ux*r,y:a.y+uy*r,ux,uy}; }
function sideDots(a,s,n){ const p=sidePos(a,s); return Array.from({length:n},(_,i)=>{ const t=(i-(n-1)/2)*2*PAIR; return {x:p.x-p.uy*t,y:p.y+p.ux*t}; }); }
/* where the shared dots and lines sit between two bonded atoms */
function bondGeo(S,b,e=b.e){ const p=byId(S,b.a), q=byId(S,b.b), L=dist(p,q)||1, ux=(q.x-p.x)/L, uy=(q.y-p.y)/L, s0=R+4, s1=L-R-4, m=(s0+s1)/2;
  const at=(u,v)=>({x:p.x+ux*u-uy*v,y:p.y+uy*u+ux*v}), dots=[], lines=[];
  if(!b.l){ const c=Math.ceil(e/2); for(let i=0;i<e;i++){ const k=i>>1, alone=k===c-1&&e%2; dots.push(at(m+(k-(c-1)/2)*14,alone?0:(i%2?1:-1)*PAIR)); } }
  else { const rows=b.l+Math.ceil(e/2), v=i=>(i-(rows-1)/2)*9; for(let i=0;i<b.l;i++) lines.push([at(s0,v(i)),at(s1,v(i))]); for(let i=0;i<e;i++){ const r=b.l+(i>>1), alone=i===e-1&&e%2; dots.push(at(m+(alone?0:(i%2?1:-1)*PAIR),v(r))); } }
  return {dots,lines,at,s0,s1,m,ang:Math.atan2(uy,ux)/RAD}; }

/* ---------- editing the drawing ---------- */
function put(S,a,n,ang){ /* give an atom n dots, nearest the angle first, one to a side before pairing */
  while(n>0){ const f=sides(S,a).sort((p,q)=>adiff(+p,ang)-adiff(+q,ang)); const s=f.find(s=>!a.e[s])||f.find(s=>a.e[s]<2); if(!s) return; a.e[s]=(a.e[s]||0)+1; n--; } }
/* what an atom brings to a new bond: a single dot that faces the partner (or its only dot), or a lone pair when the partner brings nothing */
function offer(S,a,ang){ const k=lone(a).sort((p,q)=>adiff(+p,ang)-adiff(+q,ang)), one=k.filter(x=>a.e[x]===1), pair=k.find(x=>a.e[x]===2&&adiff(+x,ang)<=45), near=one.find(x=>adiff(+x,ang)<=60)||(k.length===1&&!bondsOf(S,a.id).length?one[0]:null); return {near,pair,swap:pair&&one[0],n:near||pair?1:0}; }
function face(S,a,ang,partnerHas){ const o=offer(S,a,ang); if(o.near){ delete a.e[o.near]; return 1; } if(!o.pair) return 0; if(partnerHas&&o.swap){ delete a.e[o.swap]; return 1; } if(partnerHas&&lone(a).length<=3-bondsOf(S,a.id).length) return 0; delete a.e[o.pair]; return 2; }
function connect(S,i,j){ if(between(S,i,j)) return between(S,i,j); const a=byId(S,i), b=byId(S,j), t=angOf(a,b);
  delete a.pin; delete b.pin; const ha=offer(S,a,t).n, hb=offer(S,b,t+180).n, n=face(S,a,t,hb)+face(S,b,t+180,ha), bd={a:i,b:j,l:0,e:Math.min(6,n)}; S.bonds.push(bd);
  const B=S.br.filter(x=>group(S,i).includes(x.a)); if(B.length>1) S.br=S.br.filter(x=>x!==B[1]);
  S.cons=S.cons.filter(c=>!(c.k==="imf"&&c.p.every(p=>p.a===i||p.a===j))); return bd; }
function unbond(S,b){ delete byId(S,b.a).pin; delete byId(S,b.b).pin; S.bonds=S.bonds.filter(x=>x!==b); const p=byId(S,b.a), q=byId(S,b.b), n=b.l*2+b.e, t=angOf(p,q); put(S,p,Math.ceil(n/2),t); put(S,q,Math.floor(n/2),t+180); 
  const B=S.br.find(x=>x.a===b.a||x.a===b.b); if(B){ const g=[group(S,b.a),group(S,b.b)].sort((x,y)=>y.length-x.length)[0]; if(!g.includes(B.a)) B.a=g[0]; } }
function removeAtoms(S,ids){ S.bonds=S.bonds.filter(b=>!ids.includes(b.a)&&!ids.includes(b.b)); const rest=S.br.filter(b=>!ids.includes(b.a)); S.br=rest; S.atoms=S.atoms.filter(a=>!ids.includes(a.id)); S.cons=S.cons.filter(c=>!c.p.some(p=>ids.includes(p.a))); }
const ionic=(S,g)=>!!brOf(S,g)||g.some(i=>byId(S,i).q);
/* the nearest open angle around an atom, in steps that students use on paper */
const BENT=[37.5,142.5,217.5,322.5], STEPS=[0,90,180,270].flatMap(q=>[0,15,30,45,60,75].map(t=>q+t)).concat(BENT);
function openAng(S,c,s,want,moving,lead,keep,L=L0){ const taken=bondsOf(S,c.id).map(b=>byId(S,other(b,c.id))).filter(a=>!moving.includes(a.id)).map(a=>angOf(c,a));
  const near=taken.flatMap(u=>[180-u,-u,u+180,u+120,u-120,u+105,u-105]).map(norm), score=t=>adiff(t,want)-(CARD.some(k=>adiff(+k,t)<1)?7:near.some(u=>adiff(u,t)<1)?6:BENT.includes(t)?4:0), list=STEPS.concat(near,keep==null?[]:[keep]).sort((p,q)=>score(p)-score(q));
  return list.find(t=>{ if(taken.some(u=>adiff(u,t)<44)) return false; const p={x:c.x+L*Math.cos(t*RAD),y:c.y+L*Math.sin(t*RAD)}; const M=moving.map(i=>byId(S,i)).map(m=>({x:m.x+p.x-lead.x,y:m.y+p.y-lead.y})); return S.atoms.every(a=>moving.includes(a.id)||M.every(m=>dist(a,m)>(a===c?R*2:49))); }) ?? null; }
function join(S,ids,reach){ /* a dragged atom or group snaps onto the nearest atom in reach */
  let best=null; ids.forEach(i=>{ const a=byId(S,i); S.atoms.forEach(b=>{ if(ids.includes(b.id)) return; const d=dist(a,b), t=angOf(b,a), full=x=>{ const k=bondsOf(S,x.id); return k.length&&(["H","F"].includes(x.s)||["Cl","Br","I"].includes(x.s)&&k.length===1&&!["O","F","Cl"].includes(byId(S,other(k[0],x.id)).s))?45:0; }, w=d+full(a)+full(b); /* an atom that already has its one bond is less likely to be the target */ if(d<reach*66&&(!best||w<best.w)) best={w,a,b,t}; }); });
  if(!best) return false; const g=group(S,best.b.id); if(ionic(S,ids)&&ionic(S,g)) return false; if(S.cons.some(c=>c.k==="imf"&&c.p.some(p=>ids.includes(p.a))&&c.p.some(p=>g.includes(p.a)))) return false;
  const {a,b,t}=best, u=openAng(S,b,a.s,t,ids,a); if(u==null) return false; const L=L0, dx=b.x+L*Math.cos(u*RAD)-a.x, dy=b.y+L*Math.sin(u*RAD)-a.y; ids.forEach(i=>{ const m=byId(S,i); m.x+=dx; m.y+=dy; }); connect(S,b.id,a.id); return true; }
function bbox(S,ids,full){ let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; const pt=(x,y,r,s=r)=>{ x0=Math.min(x0,x-r); x1=Math.max(x1,x+r); y0=Math.min(y0,y-s); y1=Math.max(y1,y+s); };
  ids.forEach(i=>{ const a=byId(S,i); pt(a.x,a.y,R); Object.keys(a.e).forEach(s=>a.e[s]&&sideDots(a,s,a.e[s]).forEach(p=>pt(p.x,p.y,DOT))); marks(S,a).forEach(m=>pt(m.x,m.y,m.r||15,m.r||11)); });
  if(full&&brOf(S,ids)){ x0-=12; y0-=10; x1+=50; y1+=10; } return {x0,y0,x1,y1}; }
/* keep separate groups from landing on top of one another */
function apart(S,ids,W,H){ inside(S,ids,W,H); for(let k=0;k<30;k++){ let hit=false; groups(S).forEach(g=>{ if(g[0]===ids[0]||ids.includes(g[0])) return;
      const far=!brOf(S,g)&&!brOf(S,ids); let dx=0,dy=0;
      if(far){ ids.forEach(i=>g.forEach(j=>{ const a=byId(S,i), b=byId(S,j), d=dist(a,b), m=84; if(d<m&&!hit){ const t=d<1?0:angOf(b,a)*RAD; dx=(m-d+1)*Math.cos(t); dy=(m-d+1)*Math.sin(t); hit=true; } })); }
      else { const p=bbox(S,ids,1), q=bbox(S,g,1), ox=Math.min(p.x1,q.x1)-Math.max(p.x0,q.x0)+8, oy=Math.min(p.y1,q.y1)-Math.max(p.y0,q.y0)+8; if(ox>0&&oy>0){ hit=true; const cx=p.x0+p.x1-q.x0-q.x1, cy=p.y0+p.y1-q.y0-q.y1; if(ox<oy) dx=(cx<0?-1:1)*ox; else dy=(cy<0?-1:1)*oy; } }
      if(dx||dy) shift(S,ids,dx,dy); }); inside(S,ids,W,H); if(!hit) return; }
  /* nudging did not find room, as on a crowded phone screen: take the nearest open place on the board */
  const rest=groups(S).filter(g=>!ids.includes(g[0])), box=bbox(S,ids,1), mine=ids.map(i=>byId(S,i)), br=!!brOf(S,ids), clear=(dx,dy)=>rest.every(g=>{ if(br||brOf(S,g)){ const q=bbox(S,g,1); return q.x0>box.x1+dx||q.x1<box.x0+dx||q.y0>box.y1+dy||q.y1<box.y0+dy; } return g.every(j=>{ const b=byId(S,j); return mine.every(a=>Math.hypot(a.x+dx-b.x,a.y+dy-b.y)>=72); }); });
  if(clear(0,0)) return; let best=null; /* a full board grows, and the view zooms out to fit it */
  for(const k of [1,1.3,1.8]){ if(best) break; for(let x=6-box.x0;x<=W*k-6-box.x1;x+=14) for(let y=6-box.y0;y<=H*k-6-box.y1;y+=14){ const d=Math.hypot(x,y); if((!best||d<best[0])&&clear(x,y)) best=[d,x,y]; } } if(best) shift(S,ids,best[1],best[2]); }
function shift(S,ids,dx,dy){ ids.forEach(i=>{ const a=byId(S,i); a.x+=dx; a.y+=dy; }); }
function inside(S,ids,W,H){ const b=bbox(S,ids,1), m=6; let dx=0,dy=0; if(b.x1>W-m) dx=W-m-b.x1; if(b.x0+dx<m) dx=m-b.x0; if(b.y1>H-m) dy=H-m-b.y1; if(b.y0+dy<m) dy=m-b.y0; if(dx||dy) shift(S,ids,dx,dy); }
function moveAtom(S,id,p,W,H){ const a=byId(S,id), bs=bondsOf(S,id);
  if(bs.length>1){ const g=group(S,id); shift(S,g,p.x-a.x,p.y-a.y); join(S,g,1.12); apart(S,group(S,id),W,H); return; }
  if(bs.length===1){ const c=byId(S,other(bs[0],id)); if(dist(p,c)<1.6*L0){ const was=angOf(c,a), L=bondLen(S,bs[0]), t=openAng(S,c,a.s,angOf(c,p),[id],a,was,L)??was; if(adiff(t,was)>1){ delete c.pin; delete a.pin; a.x=c.x+L*Math.cos(t*RAD); a.y=c.y+L*Math.sin(t*RAD);
        inside(S,group(S,id),W,H); } return; } unbond(S,bs[0]); }
  a.x=p.x; a.y=p.y; join(S,[id],1.55); apart(S,group(S,id),W,H); }
function addLine(b){ if(b.l>=3) return false; if(b.e>=2) b.e-=2; else if(b.l*2+b.e>=5) return false; else b.e=0; b.l++; return true; }

function turn(S,g,deg){ const c=g.reduce((p,i)=>{ const a=byId(S,i); return {x:p.x+a.x/g.length,y:p.y+a.y/g.length}; },{x:0,y:0}), C=Math.cos(deg*RAD), N=Math.sin(deg*RAD); g.forEach(i=>{ const a=byId(S,i), dx=a.x-c.x, dy=a.y-c.y, k=lone(a); a.x=c.x+dx*C-dy*N; a.y=c.y+dx*N+dy*C; rekey(S,a,k,k.map(x=>+x+deg)); }); }

/* ---------- marks, brackets, lines ---------- */
const fmtQ=q=>(Math.abs(q)>1?Math.abs(q):"")+(q<0?"−":"+");
function marks(S,a){ if(!a.q&&!a.d) return []; const T=angs(S,a); S.cons.forEach(c=>c.p.forEach((p,i)=>{ if(p.a===a.id) T.push(angOf(a,endXY(S,c.p[1-i]))); }));
  const E=lone(a).map(Number), C=[315,225,45,135,270,0,180,90,337.5,202.5,22.5,157.5,292.5,247.5,67.5,112.5], room=c=>Math.min(45,...T.map(t=>adiff(t,c)),...E.map(t=>adiff(t,c)));
  const used=[], out=[]; [["q",a.q],["d",a.d]].forEach(([k,v])=>{ if(!v) return; const c=C.filter(x=>used.every(u=>adiff(u,x)>50)).sort((p,q)=>room(q)-room(p))[0]; used.push(c); const pop=k==="q", d=pop?R+3:R+20;
    out.push({k,id:a.id,x:a.x+Math.cos(c*RAD)*d,y:a.y+Math.sin(c*RAD)*d,r:pop?10.5:0,t:k==="q"?fmtQ(a.q):"δ"+(a.d==="+"?"+":"−"),c:k==="q"?INK:a.d==="+"?"#005ea3":"#c40000"}); }); return out; }
const endXY=(S,p)=>{ if(p.a==null) return p; const a=byId(S,p.a); return p.s!=null?sidePos(a,p.s,10):a; };
/* the two drawn ends of an arrow, dotted line or loose line; an end on an atom stops outside its dots */
function conGeo(S,c){ const [P,Q]=c.p.map(p=>endXY(S,p)); const L=dist(P,Q)||1, ux=(Q.x-P.x)/L, uy=(Q.y-P.y)/L, trim=(p,x,y)=>{ if(p.a==null||p.s!=null) return 0; const a=byId(S,p.a), t=Math.atan2(y,x)/RAD; return R+(Object.keys(a.e).some(s=>a.e[s]&&adiff(+s,t)<34)?19:6); };
  const m0={x:(P.x+Q.x)/2-uy*c.c,y:(P.y+Q.y)/2+ux*c.c}; const cut=(p,X)=>{ const d=dist(X,m0)||1, vx=(m0.x-X.x)/d, vy=(m0.y-X.y)/d, t=Math.min(trim(p,vx,vy),L*.42); return {x:X.x+vx*t,y:X.y+vy*t}; };
  const a=cut(c.p[0],P), b=cut(c.p[1],Q), mid=c.c?m0:{x:(a.x+b.x)/2,y:(a.y+b.y)/2}; return {a,b,mid,ctl:{x:2*mid.x-(a.x+b.x)/2,y:2*mid.y-(a.y+b.y)/2}}; }
const F=v=>v.toFixed(1);
function conSVG(S,c){ const {a,b,ctl}=conGeo(S,c); if(c.k==="line") return `<path d="M${F(a.x)} ${F(a.y)}L${F(b.x)} ${F(b.y)}" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`;
  if(c.k==="imf") return `<path d="M${F(a.x)} ${F(a.y)}L${F(b.x)} ${F(b.y)}" stroke="#1f8fa8" stroke-width="4.4" stroke-linecap="round" stroke-dasharray="0 9.5"/>`;
  const t=Math.atan2(b.y-ctl.y,b.x-ctl.x), hx=Math.cos(t), hy=Math.sin(t), k=12; return `<path d="M${F(a.x)} ${F(a.y)}Q${F(ctl.x)} ${F(ctl.y)} ${F(b.x-hx*8)} ${F(b.y-hy*8)}" fill="none" stroke="${INK}" stroke-width="2.2"/><path d="M${F(b.x)} ${F(b.y)}L${F(b.x-hx*k-hy*5.5)} ${F(b.y-hy*k+hx*5.5)}L${F(b.x-hx*k+hy*5.5)} ${F(b.y-hy*k-hx*5.5)}Z" fill="${INK}"/>`; }
/* an atom in the site's style: element color, white symbol with a dark outline */
const ball=(x,y,s,r=R)=>{ const fs=r*(two(s)?.95:1.12); return `<circle cx="${F(x)}" cy="${F(y)}" r="${r}" fill="${colOf(s)}" stroke="${INK}" stroke-width="${F(r*.075)}"/><text x="${F(x)}" y="${F(y+fs*.364)}" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-size="${F(fs)}" font-weight="800" fill="#fff" stroke="${INK}" stroke-width="${F(fs*.2)}" stroke-linejoin="round" paint-order="stroke">${s}</text>`; };
const ballIcon=s=>`<svg viewBox="-24 -24 48 48" aria-hidden="true">${ball(0,0,s)}</svg>`;
const dotSVG=(p,out)=>`<circle cx="${F(p.x)}" cy="${F(p.y)}" r="${DOT}" fill="${out?"#c40000":"#000"}"/>`, ghostSVG=p=>`<circle cx="${F(p.x)}" cy="${F(p.y)}" r="${DOT-.6}" fill="#e2f1f6" stroke="#40BAD2" stroke-width="1.4"/>`;
const brBox=(S,g)=>{ const b=bbox(S,g); return {x0:b.x0-9,y0:b.y0-7,x1:b.x1+9,y1:b.y1+7}; };
/* while the mouse is near a bond or beside an atom, the electrons there move aside, away from the pointer, and leave an open spot under it.
   Result: {dots, ghost: the open spot, kill: the electron under the pointer, which a click removes}. stick: "add" or "cut" right after a click, so that quick clicks repeat the same thing */
const ON=7;
function onlyDot(dots,p,r=ON){ const i=dots.map((q,i)=>[dist(p,q),i]).sort((x,y)=>x[0]-y[0])[0]; return i&&i[0]<r?i[1]:null; }
function bondView(S,b,p,was,stick){ const g=bondGeo(S,b), key=b.a+"-"+b.b+":"+b.l+":"+b.e, e=b.e, n=e>>1, plain={key,dots:g.dots,ghost:null,kill:null}, a=byId(S,b.a), t=g.ang*RAD, du=(p.x-a.x)*Math.cos(t)+(p.y-a.y)*Math.sin(t)-g.m, v=-(p.x-a.x)*Math.sin(t)+(p.y-a.y)*Math.cos(t);
  if(stick==="cut"){ plain.kill=e?onlyDot(g.dots,p,99):null; return plain; } if(b.l*2+e>5){ if(stick!=="add") plain.kill=onlyDot(g.dots,p,9); return plain; }
  if(b.l){ if(e){ const h=bondGeo(S,b,e+1).dots; plain.kill=stick==="add"?null:onlyDot(g.dots,p,6); if(plain.kill==null){ plain.ghost=h.pop(); plain.dots=h; } } return plain; }
  const lay=(x,y)=>{ const dots=[], put=u=>dots.push(g.at(g.m+u,-PAIR),g.at(g.m+u,PAIR)), o=n===2?8.5:n?5:0; /* the open spot stays closer to the other electrons than to the atom */ if(n===1) put(-x*13.5); if(n===2){ put(-x*20.5); put(-x*7); } if(e%2) dots.push(g.at(g.m+x*o,-y*9)); return {key,x,y,dots,ghost:g.at(g.m+x*o,e%2?y*9:0),kill:null}; };
  /* over the middle of the bond the electrons stay still, so they are easy to click. Near an edge they move aside */
  const cur=was&&was.key===key&&was.dots?was:plain; if(stick!=="add"){ const mid=cur.x==null&&Math.abs(du)<(e>2?13:8), k=onlyDot(cur.dots,p,mid?10:ON); if(k!=null) return Object.assign({},cur,{ghost:null,kill:k}); if(mid&&e) return plain; }
  const x=Math.abs(du)<3?(cur.x||1):du<0?-1:1, y=Math.abs(v)<3?(cur.y||1):v<0?-1:1; return lay(x,y); }
function sideView(a,s,p,was,stick){ const n=a.e[s]||0, key=a.id+":"+s+":"+n, d=sideDots(a,s,n), plain={key,s,dots:d,ghost:null,kill:null}; if(!n) return Object.assign(plain,{ghost:sideDots(a,s,1)[0]}); if(n>1){ if(stick!=="add") plain.kill=onlyDot(d,p,99); return plain; }
  if(stick==="cut") return Object.assign(plain,{kill:0}); const cur=was&&was.key===key?was:plain; if(stick!=="add"&&onlyDot(cur.dots,p)!=null) return Object.assign({},cur,{ghost:null,kill:0});
  const c=d[0], q=sidePos(a,s), v=-(p.x-c.x)*q.uy+(p.y-c.y)*q.ux, y=Math.abs(v)<2?(cur.y||1):v<0?-1:1, k=z=>({x:c.x-q.uy*z,y:c.y+q.ux*z}); return {key,s,y,dots:[k(-y*10)],ghost:k(y*10),kill:null}; }
/* a selection made with a box: whole molecules, plus loose arrows and lines */
function setBox(S,q,free){ const L=q.ids.length?[bbox(S,q.ids)]:[]; S.br.forEach(b=>{ if(q.ids.includes(b.a)){ const k=brBox(S,group(S,b.a)); L.push({x0:k.x0,y0:k.y0,x1:k.x1+(b.q?30:34),y1:k.y1}); } }); S.cons.forEach(c=>{ if(q.cons.includes(c.id)){ const g=conGeo(S,c); [g.a,g.b,g.mid].forEach(p=>L.push({x0:p.x,y0:p.y,x1:p.x,y1:p.y})); } });
  const edge=free?-1e9:2; return {x0:Math.max(edge,Math.min(...L.map(b=>b.x0))-10),y0:Math.max(edge,Math.min(...L.map(b=>b.y0))-10),x1:Math.max(...L.map(b=>b.x1))+10,y1:Math.max(...L.map(b=>b.y1))+10}; }
function inBox(S,r){ const has=p=>p.x>=r.x0&&p.x<=r.x1&&p.y>=r.y0&&p.y<=r.y1, ids=groups(S).filter(g=>g.some(i=>has(byId(S,i)))).flat(); return {k:"set",ids,cons:S.cons.filter(c=>{ const g=conGeo(S,c), at=c.p.filter(p=>p.a!=null); return at.length?at.every(p=>ids.includes(p.a)):[g.a,g.b,g.mid].some(has); }).map(c=>c.id),pill:true}; }
function shiftSet(S,q,dx,dy){ shift(S,q.ids,dx,dy); S.cons.forEach(c=>{ if(q.cons.includes(c.id)) c.p.forEach(p=>{ if(p.a==null){ p.x+=dx; p.y+=dy; } }); }); }
function moveSet(S,q,dx,dy,W,H){ const b=setBox(S,q), fit=(d,lo,hi,m)=>lo+d<0?-lo:hi+d>m?Math.max(-lo,m-hi):d; dx=fit(dx,b.x0,b.x1,W); dy=fit(dy,b.y0,b.y1,H); shiftSet(S,q,dx,dy); if(!q.ids.length) return; const a=byId(S,q.ids[0]), x=a.x, y=a.y; apart(S,q.ids,W,H); const ex=a.x-x, ey=a.y-y; if(ex||ey) shiftSet(S,{ids:[],cons:q.cons},ex,ey); }
/* the whole drawing. U (optional): what the pointer is over, so open spots can show */
function draw(S,U={}){ let s=""; const lit=new Set(U.lit||[]);
  [U.box,U.set].forEach(b=>{ if(b) s+=`<rect x="${F(b.x0)}" y="${F(b.y0)}" width="${F(b.x1-b.x0)}" height="${F(b.y1-b.y0)}" rx="8" fill="#eaf7fa" stroke="#40BAD2" stroke-width="1.8" stroke-dasharray="6 4"/>`; });
  S.bonds.forEach(b=>{ const hov=U.bond&&U.bond.a===b.a&&U.bond.b===b.b, g=bondGeo(S,b);
    if(U.target===b||!b.l&&!b.e){ const w=g.s1-g.s0-6; s+=`<rect x="${F(g.at(g.m,0).x-w/2)}" y="${F(g.at(g.m,0).y-13)}" width="${F(w)}" height="26" rx="13" transform="rotate(${F(g.ang)} ${F(g.at(g.m,0).x)} ${F(g.at(g.m,0).y)})" fill="${U.target===b?"#cdeaf3":"#f5fafb"}" stroke="#9fc4d6" stroke-width="1.4" stroke-dasharray="4 4"/>`; }
    g.lines.forEach(([p,q])=>s+=`<line x1="${F(p.x)}" y1="${F(p.y)}" x2="${F(q.x)}" y2="${F(q.y)}" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`);
    if(hov&&U.view){ U.view.dots.forEach((p,i)=>s+=dotSVG(p,i===U.view.kill)); if(U.view.ghost) s+=ghostSVG(U.view.ghost); } else g.dots.forEach(p=>s+=dotSVG(p)); });
  S.atoms.forEach(a=>{ const off=U.leaving===a.id?' opacity=".35"':"", show=U.atom===a.id||U.sel===a.id; s+=`<g${off}>`;
    if(U.bad&&U.bad.includes(a.id)) s+=`<ellipse cx="${F(a.x)}" cy="${F(a.y)}" rx="27" ry="27" fill="none" stroke="#c40000" stroke-width="2.4" stroke-dasharray="6 4"/>`;
    else if(U.sel===a.id||lit.has(a.id)) s+=`<ellipse cx="${F(a.x)}" cy="${F(a.y)}" rx="25" ry="25" fill="none" stroke="#40BAD2" stroke-width="2.4"/>`;
    s+=ball(a.x,a.y,a.s);
    (show?sides(S,a):Object.keys(a.e)).forEach(d=>{ const n=a.e[d]||0; if(U.view&&U.view.s===d&&U.atom===a.id){ U.view.dots.forEach((p,i)=>s+=dotSVG(p,i===U.view.kill)); if(U.view.ghost) s+=ghostSVG(U.view.ghost); } else if(show&&n<2){ const L=sideDots(a,d,n+1), gi=n; L.forEach((p,i)=>s+=i===gi?ghostSVG(p):dotSVG(p)); } else if(n) sideDots(a,d,n).forEach(p=>s+=dotSVG(p)); });
    marks(S,a).forEach(m=>s+=(m.r?`<circle cx="${F(m.x)}" cy="${F(m.y)}" r="${m.r}" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`:"")+`<text x="${F(m.x)}" y="${F(m.y+(m.r?m.t.length>1?4.2:5:7))}" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-size="${m.r?m.t.length>1?11.5:15:20}" font-weight="${m.r?800:700}" fill="${m.c}">${m.t}</text>`); s+="</g>"; });
  S.br.forEach(b=>{ const g=group(S,b.a), k=brBox(S,g), on=U.selBr===b.a; s+=`<path d="M${F(k.x0+8)} ${F(k.y0)}H${F(k.x0)}V${F(k.y1)}H${F(k.x0+8)}M${F(k.x1-8)} ${F(k.y0)}H${F(k.x1)}V${F(k.y1)}H${F(k.x1-8)}" fill="none" stroke="${on?"#1f8fa8":INK}" stroke-width="2.4"/>`;
    if(b.q) s+=`<text x="${F(k.x1+6)}" y="${F(k.y0+13)}" font-family="InterSupSub,Inter,Arial" font-size="20" font-weight="700" fill="${INK}">${fmtQ(b.q)}</text>`;
    if(U.live&&(!b.q||g.includes(U.atom)||g.includes(U.sel)||on||U.br===b.a)) brBtns(S,b).forEach(h=>s+=`<g data-hit="1"><circle cx="${F(h.x)}" cy="${F(h.y)}" r="12" fill="#fff" stroke="#40BAD2" stroke-width="1.6"/><path d="M${F(h.x-5)} ${F(h.y)}h10${h.v>0?`M${F(h.x)} ${F(h.y-5)}v10`:""}" stroke="#1f8fa8" stroke-width="2.4" stroke-linecap="round"/></g>`); });
  S.cons.forEach(c=>{ s+=`<g fill="none">${conSVG(S,c)}</g>`; if(U.con===c.id){ const g=conGeo(S,c); [g.a,g.b].concat(c.k==="arrow"?[g.mid]:[]).forEach((p,i)=>s+=`<circle cx="${F(p.x)}" cy="${F(p.y)}" r="7.5" fill="#fff" stroke="#40BAD2" stroke-width="2.4"${i===2?' stroke-dasharray="3 2.4"':""}/>`); } });
  return s; }
const brBtns=(S,b)=>{ const k=brBox(S,group(S,b.a)), y=k.y0+(b.q?32:12); return [{x:k.x1+19,y,v:1},{x:k.x1+19,y:y+28,v:-1}]; };
/* everything on the board, with room around it: for pictures, saved drawings and finished steps */
function whole(S){ return setBox(S,{ids:S.atoms.map(a=>a.id),cons:S.cons.map(c=>c.id)},1); }
function figure(S,o={}){ if(!S.atoms.length&&!S.cons.length) return ""; const b=whole(S), w=b.x1-b.x0, h=b.y1-b.y0, k=Math.min(o.k||1,(o.w||1e9)/w,(o.h||1e9)/h); return `<svg viewBox="${F(b.x0)} ${F(b.y0)} ${F(w)} ${F(h)}" width="${F(w*k)}" height="${F(h*k)}" role="img" aria-label="${o.label||"Drawing"}">${draw(S)}</svg>`; }
/* a picture file from an SVG drawing. The letters are drawn one by one, because an SVG picture cannot use the fonts of the page */
async function picture(svg,k=3){ const d=new DOMParser().parseFromString(svg,"image/svg+xml").documentElement, [x,y,w,h]=d.getAttribute("viewBox").split(/[ ,]+/).map(Number), T=[...d.querySelectorAll("text")]; T.forEach(t=>t.remove()); d.setAttribute("xmlns","http://www.w3.org/2000/svg"); d.setAttribute("width",w*k); d.setAttribute("height",h*k);
  const c=document.createElement("canvas"); c.width=Math.ceil(w*k); c.height=Math.ceil(h*k); const g=c.getContext("2d"); g.fillStyle="#fff"; g.fillRect(0,0,c.width,c.height); const im=new Image(); im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(d)); await im.decode(); g.drawImage(im,0,0,c.width,c.height); g.setTransform(k,0,0,k,-x*k,-y*k); g.lineJoin="round";
  const put=(t,X,Y,fs)=>{ const n=(a,e)=>t.getAttribute(a)||e, sw=+n("stroke-width",0); g.font=`${n("font-weight","400")} ${fs}px InterSupSub,Inter,Arial,sans-serif`; if(n("stroke")&&sw){ g.strokeStyle=n("stroke"); g.lineWidth=sw; g.strokeText(t.textContent,X,Y); } g.fillStyle=n("fill","#000"); g.fillText(t.textContent,X,Y); };
  T.forEach(t=>{ g.textAlign={middle:"center",end:"right"}[t.getAttribute("text-anchor")]||"left"; put(t,+t.getAttribute("x"),+t.getAttribute("y"),+t.getAttribute("font-size")); }); return new Promise(r=>c.toBlob(r,"image/png")); }
/* the Save button of a drawing board: a picture file, a copy to paste, or a saved drawing that can be opened again.
   o: {svg:()=>the drawing as SVG, get:()=>state, open:state=>…, thumb:state=>SVG, key: where the saved drawings are kept, name: file name, say:(kind,text)=>…} */
function saver(btn,strip,o){ const read=()=>{ try{ return JSON.parse(localStorage.getItem(o.key))||[]; }catch(e){ return []; } }, write=L=>{ try{ localStorage.setItem(o.key,JSON.stringify(L)); return true; }catch(e){ return false; } }; let pop=null;
  const paint=()=>{ const L=read(); strip.hidden=!L.length; strip.innerHTML=L.length?`<b>Saved drawings</b>`+L.map((s,i)=>`<span class="ldb-sv"><button type="button" data-tok data-open="${i}" aria-label="Open saved drawing ${i+1}" title="Open this drawing">${o.thumb(s)}</button><button type="button" data-tok class="x" data-del="${i}" aria-label="Remove saved drawing ${i+1}" title="Remove"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></span>`).join(""):""; };
  const close=()=>{ if(pop){ pop.remove(); pop=null; btn.setAttribute("aria-expanded","false"); } };
  btn.setAttribute("aria-haspopup","menu"); btn.addEventListener("click",()=>{ if(pop){ close(); return; } pop=document.createElement("div"); pop.className="ldb-savepop"; pop.setAttribute("role","menu"); pop.innerHTML=[...(window.AS&&AS.Notebook&&AS.Notebook.keep?[["book","Add to my notebook"]]:[]),["file","Download picture"],["copy","Copy picture"],["keep","Keep for later"]].map(([k,t])=>`<button type="button" data-tok role="menuitem" data-k="${k}">${t}</button>`).join(""); btn.parentNode.appendChild(pop); btn.setAttribute("aria-expanded","true"); pop.addEventListener("click",e=>{ const b=e.target.closest("[data-k]"); if(b){ close(); go(b.dataset.k); } }); });
  document.addEventListener("pointerdown",e=>{ if(pop&&!pop.contains(e.target)&&!btn.contains(e.target)) close(); }); btn.parentNode.addEventListener("keydown",e=>{ if(e.key==="Escape"&&pop){ close(); btn.focus(); } });
  async function go(k){ if(k==="book"){ const s=(o.note||o.get)(); if(AS.DOT.blank(s)) return o.say("bad","The board is empty."); if(AS.Notebook.keep(o.book||"lewis",s)) o.say("good","Added to your notebook."); else o.say("bad","This browser has no room left for new notes."); return; } if(k==="keep"){ const L=read(), s=o.get(); if(L.some(x=>JSON.stringify(x)===JSON.stringify(s))){ o.say("good","This drawing is already saved."); return; } if(L.length>=24){ o.say("bad","There is room for 24 saved drawings. Remove one first."); return; } L.push(s); if(write(L)){ document.dispatchEvent(new CustomEvent("ldb-saved",{detail:o.key})); o.say("good","Saved in this browser. Click a saved drawing to open it again."); } else o.say("bad","This browser is not keeping data. Download the picture instead."); return; }
    try{ if(k==="copy"){ await navigator.clipboard.write([new ClipboardItem({"image/png":picture(o.svg())})]); o.say("good","Copied. Paste the picture into a document or slide."); return; }
      const u=URL.createObjectURL(await picture(o.svg())), a=document.createElement("a"); a.href=u; a.download=o.name+".png"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); o.say("good","The picture is in your downloads."); }
    catch(e){ o.say("bad",k==="copy"?"This browser does not allow copying here. Download the picture instead.":"The picture could not be made. Try again."); } }
  strip.addEventListener("click",e=>{ const d=e.target.closest("[data-del]"), b=e.target.closest("[data-open]"); if(d){ const L=read(); L.splice(+d.dataset.del,1); write(L); document.dispatchEvent(new CustomEvent("ldb-saved",{detail:o.key})); } else if(b){ const s=read()[+b.dataset.open]; if(s) o.open(s); } });
  document.addEventListener("ldb-saved",e=>{ if(e.detail===o.key&&strip.isConnected) paint(); }); paint(); }
AS.DOT={draw,figure,picture,saver,ball:ballIcon,places:(S,id)=>sides(S,byId(S,id))};

/* ---------- the drawing board ---------- */
const IC={undo:'<path d="M8 5 4 9l4 4"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',redo:'<path d="m16 5 4 4-4 4"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',bin:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',box:'<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M11 4h2M11 20h2M4 11v2M20 11v2"/>',save:'<path d="M12 3v12M7 10l5 5 5-5M4 17v3h16v-3"/>',move:'<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',turn:'<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 3v5h-5"/>'};
const ib=(k,label)=>`<button type="button" data-tok class="ldb-ib${k==="move"?" mv":""}" data-act="${k}" aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg></button>`;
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
  host.innerHTML=`<div class="ldb-main"><div class="ldb-tray"><div class="ldb-pt"><i></i>${[1,2,13,14,15,16,17,18].map(g=>`<span aria-hidden="true">${g}</span>`).join("")}${PT.flatMap((r,i)=>[`<span class="per" aria-hidden="true">${i+1}</span>`].concat(r.map((s,j)=>s?`<button type="button" data-tok class="ldb-tile" data-p="el:${s}" aria-label="${NAME[s]}" title="${NAME[s]}" >${ballIcon(s)}</button>`:`<i></i>`))).join("")}</div>
   <div class="ldb-pcs">${Object.entries(PIECE).map(([k,p])=>`<button type="button" data-tok class="ldb-tile${p.w?" w":""}" data-p="${k}" aria-label="${p.n}" title="${p.n}" aria-pressed="false">${p.g}${p.w?`<span>${p.n}</span>`:""}</button>`).join("")}</div></div>
   <div class="ldb-board"><svg class="ldb-svg" tabindex="0" role="application" aria-label="Drawing board"></svg><div class="ldb-pill" hidden></div><div class="ldb-ring" role="menu" aria-label="Quick menu" hidden></div><div class="ldb-bar"><div class="ldb-foot" role="status" aria-live="polite"></div><div class="ldb-tools">${ib("box","Select with a box")}${ib("undo","Undo")}${ib("redo","Redo")}${ib("bin","Clear the board")}${ib("save","Save drawing")}</div></div></div></div><div class="ldb-saved" hidden></div>`;
  const $=q=>host.querySelector(q), svg=$(".ldb-svg"), foot=$(".ldb-foot"), pill=$(".ldb-pill"), ring=$(".ldb-ring");
  let S=o.state?clone(o.state):empty(), past=[], next=[], U={live:true}, sel=null, armed=null, drag=null, note=null, touch=!!(window.matchMedia&&matchMedia("(hover:none)").matches);
  let W=700,H=470,K=1;
  const size=()=>{ const r=svg.getBoundingClientRect(); if(!r.width) return; const all=S.atoms.length?bbox(S,S.atoms.map(a=>a.id),1):{x1:0,y1:0}; S.cons.forEach(c=>c.p.forEach(p=>{ if(p.a==null){ all.x1=Math.max(all.x1,p.x+4); all.y1=Math.max(all.y1,p.y+4); } })); const need=Math.max(all.x1+6,(all.y1+6)*r.width/r.height); const w=drag?W:Math.max(r.width/(r.width>700?1.25:1),320,need); K=r.width/w; W=w; H=r.height/K; svg.setAttribute("viewBox",`0 0 ${F(W)} ${F(H)}`); };
  const pt=e=>{ const r=svg.getBoundingClientRect(); return {x:(e.clientX-r.left)/K,y:(e.clientY-r.top)/K}; }, over=e=>{ const r=svg.getBoundingClientRect(); return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom; };
  const save=before=>{ past.push(before); if(past.length>120) past.shift(); next=[]; note=null; U.bad=null; };
  const same=(p,q)=>JSON.stringify(p)===JSON.stringify(q);
  function edit(f){ const b=clone(S); f(); arrange(S,W,H); if(!same(b,S)) save(b); render(); fire(); }
  const fire=()=>o.onChange&&o.onChange(clone(S));
  function help(){ if(rubber) return "Click where the line should end."; if(armed==="box") return "Drag a box around the things you want to move."; if(armed) return PIECE[armed]?PIECE[armed].how:""; if(!S.atoms.length&&!S.cons.length) return touch?"Drag an element onto the board, or press and hold here for a quick menu.":"Drag an element onto the board, or right-click here for a quick menu.";
    if(sel&&sel.k==="set") return "Drag the box to move everything in it.";
    if(sel&&sel.k==="con") return "Drag the circles to move the ends."; if(sel&&sel.k==="br") return "Click + or − to set the charge.";
    if(S.bonds.some(b=>!b.l&&!b.e)) return "Click between the atoms to add shared electrons, or drag a bond there."; if(S.atoms.every(a=>!ne(a))) return "Click beside an atom to add a dot. Click a dot to remove it."; if(S.atoms.length===1) return "Drag another atom close to this one to join them.";
    if(S.bonds.length&&!drag) return `${touch?"Tap the dashed square, then drag":"Drag"} a box around things to move them together. Drag an outside atom to pull it off.`;
    return "Drag something off the board to remove it, or "+(touch?"press and hold":"right-click")+" for a quick menu."; }
  function render(){ if(sel&&sel.k==="set"){ sel.ids=sel.ids.filter(i=>byId(S,i)); sel.cons=sel.cons.filter(i=>S.cons.some(c=>c.id===i)); if(!sel.ids.length&&!sel.cons.length) sel=null; }
    if(sel&&sel.k!=="set"&&(sel.k==="con"?!S.cons.some(c=>c.id===sel.id):sel.k==="br"?!S.br.some(b=>b.a===sel.id):!byId(S,sel.id))) sel=null;
    if(U.atom!=null&&!byId(S,U.atom)) U.atom=null;
    U.sel=sel&&sel.k==="atom"?sel.id:null; U.con=sel&&sel.k==="con"?sel.id:null; U.selBr=sel&&sel.k==="br"?sel.id:null; U.set=sel&&sel.k==="set"&&!U.box?setBox(S,sel):null; size();
    svg.innerHTML=draw(S,U); svg.classList.toggle("armed",!!armed);
    host.querySelectorAll(".ldb-pcs [data-p]").forEach(b=>{ const on=armed===b.dataset.p; b.classList.toggle("on",on); b.setAttribute("aria-pressed",on); });
    foot.parentNode.className="ldb-bar"+(note?" "+(window.AS&&AS.FB?AS.FB.tone(note.c,note.t):note.c):""); const t=note?note.t:help(); if(foot.innerHTML!==t) foot.innerHTML=t;
    const T=$(".ldb-tools").children, none=!S.atoms.length&&!S.cons.length; T[0].disabled=none; T[0].classList.toggle("on",armed==="box"); T[0].setAttribute("aria-pressed",armed==="box"); T[1].disabled=!past.length; T[2].disabled=!next.length; T[3].disabled=none; T[4].disabled=none; placePill(); }
  function placePill(){ if(!sel||!sel.pill||drag){ pill.hidden=true; pill.dataset.k=""; return; }
    let b, k; if(sel.k==="set"){ b=setBox(S,sel); k="set"; }
    else if(sel.k==="con"){ const g=conGeo(S,S.cons.find(c=>c.id===sel.id)); b={x0:Math.min(g.a.x,g.b.x,g.mid.x)-8,x1:Math.max(g.a.x,g.b.x,g.mid.x)+8,y0:Math.min(g.a.y,g.b.y,g.mid.y)-8,y1:Math.max(g.a.y,g.b.y,g.mid.y)+8}; k="con"; }
    else { const g=group(S,sel.id); b=brOf(S,g)?Object.assign(brBox(S,g),{x1:brBox(S,g).x1+34}):bbox(S,g); k=sel.k==="br"?"br":"at"; }
    if(pill.dataset.k!==k){ pill.dataset.k=k; pill.innerHTML=k==="set"?ib("move","Move")+ib("copy","Copy")+ib("bin","Remove"):k==="at"?ib("move","Move")+ib("turn","Turn (drag to turn freely)")+ib("copy","Copy")+ib("bin","Remove"):ib("bin",k==="br"?"Remove brackets":"Remove"); }
    pill.hidden=false; const w=pill.offsetWidth, h=pill.offsetHeight, bw=W*K, bh=H*K, cx=(b.x0+b.x1)/2*K, cy=(b.y0+b.y1)/2*K, X=x=>Math.max(6,Math.min(bw-w-6,x)), Y=y=>Math.max(6,Math.min(bh-h-6,y));
    const spots=[[X(cx-w/2),b.y1*K+12],[X(cx-w/2),b.y0*K-h-12],[b.x1*K+14,Y(cy-h/2)],[b.x0*K-w-14,Y(cy-h/2)],[X(cx-w/2),bh-h-6],[X(cx-w/2),6]];
    const bad=([x,y])=>{ if(x<4||y<4||x+w>bw-4||y+h>bh-4) return 1e6; let n=0; const hit=q=>{ const ox=Math.min(x+w,q.x1*K)-Math.max(x,q.x0*K), oy=Math.min(y+h,q.y1*K)-Math.max(y,q.y0*K); if(ox>0&&oy>0) n+=ox*oy; }; groups(S).forEach(g=>g.forEach(i=>hit(bbox(S,[i])))); S.cons.forEach(c=>{ const g=conGeo(S,c); for(let t=0;t<=1;t+=.1){ const px=g.a.x+(g.b.x-g.a.x)*t, py=g.a.y+(g.b.y-g.a.y)*t; hit({x0:px-6,x1:px+6,y0:py-6,y1:py+6}); } }); return n; };
    const best=spots.map((p,i)=>[bad(p)+i,p]).sort((p,q)=>p[0]-q[0])[0][1]; pill.style.left=best[0]+"px"; pill.style.top=best[1]+"px"; }

  /* what is under the pointer */
  function hit(p){ const slop=touch?6:0;
    for(const b of S.br) for(const h of brBtns(S,b)) if(dist(p,h)<13+slop) return {k:"pm",b,v:h.v};
    if(sel&&sel.k==="con"){ const c=S.cons.find(c=>c.id===sel.id); if(c){ const g=conGeo(S,c), E=[g.a,g.b].concat(c.k==="arrow"?[g.mid]:[]), i=E.map((q,i)=>[dist(p,q),i]).sort((x,y)=>x[0]-y[0])[0]; if(i[0]<13+slop) return {k:"end",c,i:i[1]}; } }
    for(const a of S.atoms) for(const m of marks(S,a)) if(Math.abs(p.x-m.x)<14&&Math.abs(p.y-m.y)<11) return {k:"mark",a,m};
    /* the space between two bonded atoms comes first, and it reaches a little over the edge of each atom */
    for(const b of S.bonds){ const g=bondGeo(S,b), q=byId(S,b.a), t=g.ang*RAD, u=(p.x-q.x)*Math.cos(t)+(p.y-q.y)*Math.sin(t), v=-(p.x-q.x)*Math.sin(t)+(p.y-q.y)*Math.cos(t); if(u>g.s0-10&&u<g.s1+10&&Math.abs(v)<(u>g.s0-4&&u<g.s1+4?Math.max(15,Math.min(28,.78*Math.min(u,g.s1+g.s0-u))):12)&&(Math.abs(v)<10||![b.a,b.b].some(i=>{ const a=byId(S,i); return sides(S,a).some(x=>dist(p,sidePos(a,x))<12); }))) return {k:"bond",b}; }
    for(const a of S.atoms) if(dist(p,a)<=R) return {k:"atom",a};
    let best=null; for(const a of S.atoms){ const d=dist(p,a); if(d<48+slop){ const t=angOf(a,p); sides(S,a).forEach(s=>{ const q=adiff(+s,t); if(q<46&&(!best||d+q/9<best.d)) best={d:d+q/9,k:"side",a,s}; }); } }
    const con=S.cons.find(c=>{ const g=conGeo(S,c); for(let t=0;t<=1;t+=.04){ const u=1-t, x=u*u*g.a.x+2*u*t*g.ctl.x+t*t*g.b.x, y=u*u*g.a.y+2*u*t*g.ctl.y+t*t*g.b.y; if(Math.hypot(p.x-x,p.y-y)<9+slop) return true; } });
    if(con&&!(best&&best.d<40)) return {k:"con",c:con}; if(best) return best;
    for(const b of S.br){ const k=brBox(S,group(S,b.a)); if(p.x>k.x0-8&&p.x<k.x1+8&&p.y>k.y0-8&&p.y<k.y1+8) return {k:"br",b}; }
    return {k:""}; }
  const nearAtom=(p,r=50)=>S.atoms.map(a=>[dist(p,a),a]).filter(x=>x[0]<r).sort((x,y)=>x[0]-y[0]).map(x=>x[1])[0];
  const anchor=(p,k)=>{ const a=nearAtom(p,k==="arrow"?48:46); if(!a) return {x:p.x,y:p.y}; if(k==="arrow"&&dist(p,a)>R){ const t=angOf(a,p); const s=sides(S,a).sort((x,y)=>adiff(+x,t)-adiff(+y,t))[0]; if(s!=null) return {a:a.id,s}; } return {a:a.id}; };
  function settle(c){ /* a line with both ends on atoms becomes a bond */
    if(c.p.every(p=>p.a!=null)&&c.p[0].a===c.p[1].a){ if(c.k==="arrow"&&c.p[0].s!==c.p[1].s) return c; const e=endXY(S,c.p[0]), t=c.p[0].s!=null?0:26; c.p[1]={x:e.x+t+80>W-10?e.x-t-80:e.x+t+80,y:e.y}; }
    if(c.k!=="line"||c.p.some(p=>p.a==null)) return c; S.cons=S.cons.filter(x=>x!==c); const [i,j]=c.p.map(p=>p.a); let b=between(S,i,j);
    if(!b){ const g=group(S,j), a=byId(S,i), z=byId(S,j); if(!g.includes(i)){ const mv=g.length<=group(S,i).length?[g,a,z]:[group(S,i),z,a], w=angOf(mv[1],mv[2]), t=openAng(S,mv[1],mv[2].s,w,mv[0],mv[2])??w, L=L0; shift(S,mv[0],mv[1].x+L*Math.cos(t*RAD)-mv[2].x,mv[1].y+L*Math.sin(t*RAD)-mv[2].y); } b=connect(S,i,j); apart(S,group(S,i),W,H); }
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
    const P=k==="arrow"?anchor(p,k):p, e=endXY(S,P), c={id:S.n++,k,p:P.a!=null?[P,{x:Math.min(W-12,e.x+95),y:Math.max(12,e.y-(P.s==="270"?30:0))}]:[{x:p.x-42,y:p.y},{x:p.x+42,y:p.y}],c:0}; S.cons.push(c); sel={k:"con",id:c.id}; return true; }

  /* ---- pointer: every move starts again from the drawing as it was, so what students see is what they get ---- */
  function start(e,d){ drag=Object.assign({x:e.clientX,y:e.clientY,S0:clone(S),sel0:sel,on:false},d); drag.id=e.pointerId; window.addEventListener("pointermove",move); window.addEventListener("pointerup",up); window.addEventListener("pointercancel",cancel); if(touch&&!drag.tray&&e.target.closest&&e.target.closest(".ldb-svg")) drag.hold=setTimeout(()=>{ if(drag&&!drag.on){ const p=pt({clientX:drag.x,clientY:drag.y}); S=drag.S0; stop(); openRing(p); /* lifting the finger is not a click on the menu */ svg.addEventListener("touchend",e=>e.preventDefault(),{once:true,passive:false}); } },480); }
  function stop(){ window.removeEventListener("pointermove",move); window.removeEventListener("pointerup",up); window.removeEventListener("pointercancel",cancel); if(drag){ clearTimeout(drag.hold); if(drag.g) drag.g.remove(); } U.leaving=null; U.lit=null; U.target=null; U.box=null; drag=null; }
  function cancel(){ S=drag.S0; stop(); render(); }
  function ghost(html,cls,bg){ const g=document.createElement("div"); g.className="ldb-ghost "+(cls||""); g.innerHTML=html; if(bg) g.style.background=bg; document.body.appendChild(g); return g; }
  function move(e){ if(!drag||e.pointerId!==drag.id) return; const D=drag; if(!D.on&&Math.hypot(e.clientX-D.x,e.clientY-D.y)<(D.tray?5:D.sloppy?11:6)) return; if(!D.on){ D.on=true; note=null; U.bad=null; armed=null; }
    e.preventDefault&&e.preventDefault(); const p=pt(e), inB=over(e); S=clone(D.S0); sel=D.sel0; U.atom=null; U.bond=null; U.leaving=null; U.target=null; D.out=false; let g=false;
    if(D.k==="piece"){ g=!(inB&&drop(D.p,p)); }
    else if(D.k==="atom"){ const q={x:p.x-D.dx,y:p.y-D.dy}; if(inB) moveAtom(S,D.a,q,W,H); else { const b=bondsOf(S,D.a); if(b.length>1){ D.ids=group(S,D.a); } else { b.forEach(x=>unbond(S,x)); D.ids=[D.a]; const a=byId(S,D.a); a.x=q.x; a.y=q.y; } D.out=true; U.leaving=D.ids.length===1?D.a:null; } sel={k:"atom",id:D.a}; }
    else if(D.k==="group"){ const a=byId(S,D.ids[0]); if(inB){ shift(S,D.ids,p.x-D.px,p.y-D.py); join(S,D.ids,.95); apart(S,group(S,D.ids[0]),W,H); } else D.out=true; }
    else if(D.k==="box"){ U.box={x0:Math.min(D.px,p.x),y0:Math.min(D.py,p.y),x1:Math.max(D.px,p.x),y1:Math.max(D.py,p.y)}; sel=inBox(S,U.box); U.lit=sel.ids; }
    else if(D.k==="set"){ if(inB) moveSet(S,D.q,p.x-D.px,p.y-D.py,W,H); else D.out=true; sel=D.q; }
    else if(D.k==="e"){ const src=D.b!=null?S.bonds[D.b]:byId(S,D.a), T=D.b==null?angs(S,src):[], ring=T.length&&inB?dist(p,src):0;
      if(ring>10&&ring<56&&hit(p).k!=="bond"){ /* around the atom the dot slides; over a bond it becomes a shared electron */ const o=lone(src).filter(x=>x!==D.s).map(Number), t=Math.round(angOf(src,p)/7.5)*7.5; if(o.concat(T).every(u=>adiff(u,t)>=40)){ rekey(S,src,lone(src),lone(src).map(x=>x===D.s?t:+x)); src.pin=1; } if(D.g) D.g.style.display="none"; arrange(S,W,H); render(); return; }
      if(D.b!=null) src.e--; else { src.e[D.s]--; if(!src.e[D.s]) delete src.e[D.s]; } g=true; const h=inB?hit(p):{k:""};
      const a=h.k==="side"?h.a:h.k==="atom"?h.a:null; if(h.k==="bond"&&h.b.l*2+h.b.e<6){ h.b.e++; g=false; } else if(a){ const t=angOf(a,p), s=h.k==="side"&&(a.e[h.s]||0)<2?h.s:sides(S,a).filter(s=>(a.e[s]||0)<2).sort((x,y)=>adiff(+x,t)-adiff(+y,t))[0]; if(s){ a.e[s]=(a.e[s]||0)+1; g=false; } } }
    else if(D.k==="turn"){ const u=D.ids.length>1?15:90; turn(S,D.ids,Math.round((angOf(D.c,p)-D.a0)/u)*u); apart(S,D.ids,W,H); }
    else if(D.k==="end"){ const c=S.cons.find(c=>c.id===D.c); if(D.i===2){ const G=conGeo(S,Object.assign({},c,{c:0})), L=dist(G.a,G.b)||1, ux=(G.b.x-G.a.x)/L, uy=(G.b.y-G.a.y)/L; let v=-(p.x-G.a.x)*uy+(p.y-G.a.y)*ux; c.c=Math.abs(v)<7?0:Math.max(-160,Math.min(160,v)); } else { c.p[D.i]=anchor(p,c.k); if(c.p[0].a!=null) U.lit=c.p.map(q=>q.a); if(c.p[D.i].a==null) c.p[D.i]={x:Math.max(8,Math.min(W-8,p.x)),y:Math.max(8,Math.min(H-8,p.y))}; bend(c); D.last=c.id; } }
    else if(D.k==="con"){ const c=S.cons.find(c=>c.id===D.c), G=conGeo(S,c); if(!inB) D.out=true; const dx=p.x-D.px, dy=p.y-D.py; c.p=[G.a,G.b].map(q=>({x:q.x+dx,y:q.y+dy})); }
    else if(D.k==="new"){ const c={id:S.n++,k:D.p,p:[D.from,anchor(p,D.p)],c:0}; S.cons.push(c); bend(c); U.lit=c.p.map(q=>q.a).filter(x=>x!=null); D.last=c.id; sel={k:"con",id:c.id}; }
    arrange(S,W,H);
    if(D.g){ D.g.style.left=e.clientX+"px"; D.g.style.top=e.clientY+"px"; D.g.style.display=g?"":"none"; }
    render(); }
  /* an arrow that starts at a dot curves, the way electron-transfer arrows are drawn */
  function bend(c){ if(c.k!=="arrow") return; const a=endXY(S,c.p[0]), b=endXY(S,c.p[1]); c.c=c.p[0].s!=null||c.p[1].s!=null?(b.x>=a.x?-1:1)*(+c.p[0].s>45&&+c.p[0].s<135?-1:1)*Math.min(46,dist(a,b)*.32):0; }
  const removeSet=q=>{ removeAtoms(S,q.ids); S.cons=S.cons.filter(c=>!q.cons.includes(c.id)); };
  function up(e){ if(!drag||e.pointerId!==drag.id) return; const D=drag, moved=D.on; if(moved){ if(D.out){ S=clone(D.S0); if(D.k==="con") S.cons=S.cons.filter(c=>c.id!==D.c); else if(D.k==="set") removeSet(D.q); else removeAtoms(S,D.ids); sel=null; }
      else if(D.last){ const c=S.cons.find(c=>c.id===D.last); if(c&&!settle(c)) sel=null; arrange(S,W,H); }
      const b=D.S0; if(D.k==="con"||D.k==="end"||D.k==="new"||D.p&&!D.p.startsWith("el:")){ if(sel&&sel.k!=="atom") sel.pill=true; } stop(); if(!same(b,S)) save(b); hover(e); render(); fire(); return; }
    stop(); if(D.click) D.click(e); else render(); }
  function hover(e){ if(e.pointerType==="touch"){ U.atom=U.bond=U.p=U.br=null; return; } if(!over(e)){ U.atom=U.bond=U.p=U.br=null; return; } const p=pt(e), h=hit(p); U.p=p; U.atom=h.k==="atom"||h.k==="side"?h.a.id:null; U.bond=h.k==="bond"?{a:h.b.a,b:h.b.b}:null; U.br=h.b&&h.k!=="bond"?h.b.a:null; look(h); svg.style.cursor=armed?"":sel&&sel.k==="set"&&U.set&&p.x>=U.set.x0&&p.x<=U.set.x1&&p.y>=U.set.y0&&p.y<=U.set.y1?"grab":h.k==="atom"||h.k==="br"||h.k==="con"||h.k==="end"?"grab":h.k?"pointer":""; }
  /* what the electrons under the mouse look like now. Just after a click, another click does the same thing again until the mouse moves away */
  let stick=null; function look(h){ const p=U.p; if(stick&&(dist(p,stick.p)>6||Date.now()-stick.t>700)) stick=null; const m=stick&&stick.m; U.view=h.k==="bond"?bondView(S,h.b,p,U.view,m):h.k==="side"?sideView(h.a,h.s,p,U.view,m):null; }
  const again=(p,m)=>{ stick={p,m,t:Date.now()}; if(!touch){ const h=hit(p); U.p=p; U.view=null; look(h); render(); } };
  function clickSide(a,s,p){ const n=a.e[s]||0, w=!touch&&sideView(a,s,p,U.view,stick&&stick.m); if(w&&n>1&&w.kill==null) return again(p,"add"); const cut=touch?n>1:w.kill!=null; edit(()=>{ a=byId(S,a.id); if(cut){ if(touch||n<2) delete a.e[s]; else a.e[s]=n-1; } else a.e[s]=n+1; }); again(p,cut?"cut":"add"); }
  function clickBond(b,p){ const n=b.l*2+b.e, w=!touch&&bondView(S,b,p,U.view,stick&&stick.m); if(w&&n>5&&w.kill==null&&!(b.l&&!b.e)) return again(p,"add"); const cut=touch?n>5:w.kill!=null; edit(()=>{ if(b.l&&!b.e) b.l--; else if(cut) b.e--; else b.e++; }); again(p,cut?"cut":"add"); }
  /* dragging a bond, or the space around an atom, moves the whole molecule. Dragging a dot moves that dot */
  const wholeMol=(id,p,click)=>({k:"group",sloppy:1,ids:group(S,id),px:p.x,py:p.y,click}), onDot=(L,p)=>L.some(q=>dist(p,q)<(touch?16:9));
  const shownDot=(h,p)=>{ const w=h.k==="bond"?bondView(S,h.b,p,U.view,stick&&stick.m):sideView(h.a,h.s,p,U.view,stick&&stick.m); return onlyDot(w.dots,p,9)!=null; };
  svg.addEventListener("touchstart",e=>{ touch=true; const r=e.touches[0]; if(armed||sel&&sel.k==="set"||hit(pt(r)).k) e.preventDefault(); },{passive:false});
  /* with words on the page selected, the browser would start its own drag of them and stop ours */
  ["mousedown","dragstart"].forEach(t=>host.querySelector(".ldb-board").addEventListener(t,e=>e.preventDefault()));
  svg.addEventListener("pointerdown",e=>{ svg.style.outline="none"; if(e.button||e.ctrlKey||drag) return; touch=e.pointerType==="touch"; svg.focus({preventScroll:true}); if(rubber){ endRubber(pt(e)); return; } const p=pt(e), h=hit(p), P=armed;
    if(P==="box"){ sel=null; return start(e,{k:"box",px:p.x,py:p.y,click:()=>{ armed=null; render(); }}); }
    if(!P&&sel&&sel.k==="set"){ const b=setBox(S,sel); if(p.x>=b.x0&&p.x<=b.x1&&p.y>=b.y0&&p.y<=b.y1) return start(e,{k:"set",q:sel,px:p.x,py:p.y,click:()=>{ sel=null; render(); }}); }
    if(P&&h.k!=="pm"){ if(P==="line"&&h.k==="bond"){ edit(()=>addLine(h.b)); return; }
      if(P==="line"||P==="arrow"||P==="imf"){ start(e,{k:"new",p:P,from:anchor(p,P),click:()=>{ armed=null; edit(()=>{ drop(P,p); if(sel) sel.pill=true; }); }}); return; }
      edit(()=>{ if(drop(P,p)){ if(P==="br"){ armed=null; } } else if(!h.k) armed=null; }); return; }
    if(h.k==="pm"){ edit(()=>{ h.b.q=Math.max(-4,Math.min(4,h.b.q+h.v)); }); return; }
    if(h.k==="end") return start(e,{k:"end",c:h.c.id,i:h.i});
    if(h.k==="mark") return start(e,{k:"none",click:()=>edit(()=>{ if(h.m.k==="q") h.a.q=0; else h.a.d=""; })});
    if(h.k==="atom") return start(e,{k:"atom",a:h.a.id,dx:p.x-h.a.x,dy:p.y-h.a.y,click:()=>{ sel=sel&&sel.k==="atom"&&sel.id===h.a.id&&sel.pill?null:{k:"atom",id:h.a.id,pill:true}; render(); }});
    if(h.k==="bond"){ const i=S.bonds.indexOf(h.b), g=()=>ghost(`<svg width="12" height="12"><circle cx="6" cy="6" r="4.6"/></svg>`); return start(e,h.b.e&&(touch?onDot(bondGeo(S,h.b).dots,p):shownDot(h,p))?{k:"e",sloppy:1,b:i,g:Object.assign(g(),{style:"display:none"}),click:()=>clickBond(h.b,p)}:wholeMol(h.b.a,p,()=>clickBond(h.b,p))); }
    if(h.k==="side"){ const n=h.a.e[h.s]; return start(e,n&&(touch?onDot(sideDots(h.a,h.s,n),p):shownDot(h,p))?{k:"e",sloppy:1,a:h.a.id,s:h.s,g:Object.assign(ghost(`<svg width="12" height="12"><circle cx="6" cy="6" r="4.6"/></svg>`),{style:"display:none"}),click:()=>{ if(touch) sel={k:"atom",id:h.a.id}; clickSide(h.a,h.s,p); }}:wholeMol(h.a.id,p,()=>{ if(touch) sel={k:"atom",id:h.a.id}; clickSide(h.a,h.s,p); })); }
    if(h.k==="con") return start(e,{k:"con",c:h.c.id,px:p.x,py:p.y,click:()=>{ sel={k:"con",id:h.c.id,pill:true}; render(); }});
    if(h.k==="br") return start(e,{k:"group",ids:group(S,h.b.a),px:p.x,py:p.y,click:()=>{ sel={k:"br",id:h.b.a,pill:true}; render(); }});
    sel=null; render(); start(e,touch?{k:"none"}:{k:"box",px:p.x,py:p.y}); });
  svg.addEventListener("pointermove",e=>{ if(drag) return; if(rubber){ stretch(pt(e)); render(); return; } hover(e); render(); });
  svg.addEventListener("pointerleave",()=>{ if(drag) return; U.atom=U.bond=U.p=U.br=null; render(); });
  /* ---- quick menu: right-click, or press and hold. Pieces are on the inner ring and common elements on the outer ring, always in the same places ---- */
  const OUT=["H","C","N","O","F","Cl","Br","I","S","P","Na","Mg","K","Ca"], INN=["line","arrow","imf","br","+","-","d+","d-"]; let spotAt=null;
  function openRing(p){ const h=hit(p), on=h.k==="atom"||h.k==="side"||h.k==="mark"?h.a:null; armed=null; spotAt={p,on:on&&on.id,h}; sel=on?{k:"atom",id:on.id}:h.k==="con"?{k:"con",id:h.c.id}:h.k==="br"?{k:"br",id:h.b.a}:null; note=null; render();
    const btn=(k,i,n,r,html,name)=>{ const t=(-90+360*i/n)*RAD; return `<button type="button" data-tok role="menuitem" data-p="${k}" aria-label="${name}" title="${name}" class="${k.startsWith("el:")?"el":"pc"}" style="left:${F(Math.cos(t)*r)}px;top:${F(Math.sin(t)*r)}px">${html}</button>`; };
    const thing=on||h.k==="con"||h.k==="br"||h.k==="bond"; ring.innerHTML=INN.map((k,i)=>btn(k,i,INN.length,62,PIECE[k].g,PIECE[k].n)).join("")+OUT.map((s,i)=>btn("el:"+s,i,OUT.length,111,ballIcon(s),cap(NAME[s]))).join("")+`<button type="button" data-tok role="menuitem" data-p="${thing?"bin":"x"}" class="mid" style="left:0;top:0${thing?"":";color:#a3b5bc"}" aria-label="${thing?"Remove":"Nothing to remove here"}" title="${thing?"Remove":"Nothing to remove here"}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC.bin}</svg></button>`;
    ring.hidden=false; const m=134, w=W*K, hh=H*K; ring.style.left=Math.max(Math.min(m,w/2),Math.min(w-m,p.x*K))+"px"; ring.style.top=Math.max(m,Math.min(hh+(hh<2*m?20:0)-m,p.y*K))+"px"; }
  const closeRing=()=>{ if(!ring.hidden){ ring.hidden=true; ring.innerHTML=""; } };
  function pick(k){ const {p,on,h}=spotAt; closeRing(); const a=on!=null?byId(S,on):null;
    if(k==="x"){ render(); return; }
    if(k==="bin"){ edit(()=>{ if(a){ bondsOf(S,a.id).forEach(b=>unbond(S,b)); removeAtoms(S,[a.id]); } else if(h.k==="bond"){ const b=between(S,h.b.a,h.b.b); if(b){ b.l=0; b.e=0; } } else if(h.k==="con") S.cons=S.cons.filter(c=>c.id!==h.c.id); else S.br=S.br.filter(b=>b.a!==h.b.a); sel=null; }); return; }
    if(k.startsWith("el:")){ edit(()=>{ if(a){ /* a new atom beside this one joins it at the next open angle */ const T=angs(S,a), one=lone(a).find(x=>a.e[x]===1), t=one!=null?+one:sides(S,a).filter(x=>!a.e[x]).map(Number).sort((x,y)=>adiff(x,0)-adiff(y,0))[0]??(T.length?layout(T,1)[0]:0); drop(k,{x:a.x+L0*Math.cos(t*RAD),y:a.y+L0*Math.sin(t*RAD)}); } else drop(k,p); }); return; }
    const b=h.k==="bond"?between(S,h.b.a,h.b.b):null; if(k==="line"&&b){ edit(()=>addLine(b)); return; }
    if(k==="line"||k==="arrow"||k==="imf"){ sel=null; armed=k; if(!touch){ rubber={k,from:anchor(p,k),S0:clone(S)}; } render(); return; }
    let ok=false; edit(()=>{ ok=drop(k,a?{x:a.x,y:a.y}:p); }); if(!ok) armed=k; if(sel&&sel.k==="br") sel.pill=true; render(); }
  /* after Bond, Arrow or Dotted line is picked with a mouse, the line follows the pointer until the next click */
  let rubber=null; function stretch(p){ S=clone(rubber.S0); const c={id:S.n++,k:rubber.k,p:[rubber.from,anchor(p,rubber.k)],c:0}; S.cons.push(c); bend(c); U.lit=c.p.map(q=>q.a).filter(x=>x!=null); return c; }
  function endRubber(p){ const B=rubber.S0; if(p){ const c=stretch(p); if(dist(endXY(S,c.p[0]),endXY(S,c.p[1]))<14){ S=B; } else { sel=settle(c)?{k:"con",id:c.id,pill:true}:null; arrange(S,W,H); } } else S=B; rubber=null; armed=null; U.lit=null; if(!same(B,S)) save(B); render(); fire(); }
  ring.addEventListener("click",e=>{ const b=e.target.closest("[data-p]"); if(b) pick(b.dataset.p); });
  ring.addEventListener("contextmenu",e=>e.preventDefault());
  svg.addEventListener("contextmenu",e=>{ e.preventDefault(); if(drag||rubber||!ring.hidden&&touch) return; touch=touch&&e.pointerType!=="mouse"; openRing(e.clientX||e.clientY?pt(e):{x:W/2,y:H/2}); });
  document.addEventListener("pointerdown",e=>{ if(!ring.hidden&&!ring.contains(e.target)) closeRing(); },true);
  /* tray */
  host.querySelectorAll(".ldb-tray [data-p]").forEach(b=>{ const k=b.dataset.p, el=k.startsWith("el:");
    const press=()=>{ if(el){ edit(()=>{ sel=null; drop(k,spot()); }); armed=null; render(); } else { armed=armed===k?null:k; sel=null; note=null; render(); } };
    b.addEventListener("pointerdown",e=>{ if(e.button||drag) return; e.preventDefault(); touch=e.pointerType==="touch"; const g=el?ghost(ballIcon(k.slice(3)),"el"):ghost(PIECE[k].g); g.style.display="none"; start(e,{k:"piece",p:k,tray:1,g,click:press}); });
    b.addEventListener("click",e=>{ if(e.detail===0) press(); }); });
  function spot(){ const c={x:W/2,y:H/2}; let best=c, bd=1e9; for(let x=70;x<=W-70;x+=20) for(let y=70;y<=H-80;y+=20){ const p={x,y}; if(S.atoms.some(a=>dist(a,p)<150)||S.br.some(b=>{ const k=brBox(S,group(S,b.a)); return x>k.x0-60&&x<k.x1+90&&y>k.y0-60&&y<k.y1+60; })) continue; const d=dist(p,c)+Math.abs(y-c.y); if(d<bd){ bd=d; best=p; } } return best; }
  /* small buttons */
  function act(k,inPill){ if(k==="undo"&&past.length){ next.push(clone(S)); S=past.pop(); sel=null; note=null; U.bad=null; render(); fire(); return; } if(k==="redo"&&next.length){ past.push(clone(S)); S=next.pop(); sel=null; note=null; U.bad=null; render(); fire(); return; }
    if(k==="box"){ closeRing(); armed=armed==="box"?null:"box"; sel=null; note=null; render(); return; } if(k==="bin"&&!inPill){ edit(()=>{ S=Object.assign(empty(),{n:S.n}); sel=null; }); return; }
    if(!sel) return; if(k==="bin"){ edit(()=>{ if(sel.k==="set") removeSet(sel); else if(sel.k==="con") S.cons=S.cons.filter(c=>c.id!==sel.id); else if(sel.k==="br"){ S.br=S.br.filter(b=>b.a!==sel.id); } else removeAtoms(S,group(S,sel.id)); sel=null; }); return; }
    const many=sel.k==="set", g=many?sel.ids:group(S,sel.id);
    if(k==="turn") edit(()=>{ turn(S,g,g.length>1?45:90); apart(S,g,W,H); });
    if(k==="copy") edit(()=>{ const map={}, b=many?setBox(S,sel):bbox(S,g,1), w=b.x1-b.x0, h=b.y1-b.y0; g.forEach(i=>{ const a=clone(byId(S,i)); map[i]=a.id=S.n++; S.atoms.push(a); }); S.bonds.filter(x=>g.includes(x.a)).forEach(x=>S.bonds.push({a:map[x.a],b:map[x.b],l:x.l,e:x.e})); S.br.filter(x=>g.includes(x.a)).forEach(x=>S.br.push({a:map[x.a],q:x.q})); const N=Object.values(map), C=many?S.cons.filter(c=>sel.cons.includes(c.id)).map(c=>{ const d=clone(c); d.id=S.n++; d.p.forEach(p=>{ if(p.a!=null) p.a=map[p.a]; }); S.cons.push(d); return d.id; }):[], Q={k:"set",ids:N,cons:C,pill:true};
      const at=[[w+50,0],[-w-50,0],[0,h+30],[0,-h-30],[w+50,h+30],[-w-50,-h-30],[w+50,-h-30],[-w-50,h+30]].find(([dx,dy])=>{ const x=b.x0+dx, y=b.y0+dy; return x>4&&y>4&&x+w<W-4&&y+h<H-4&&groups(S).every(q=>q.some(i=>N.includes(i))||(()=>{ const z=bbox(S,q,1); return z.x0>x+w||z.x1<x||z.y0>y+h||z.y1<y; })()); })||[w*.7,h*.7]; if(many){ shiftSet(S,Q,...at); moveSet(S,Q,0,0,W,H); sel=Q; } else { shift(S,N,...at); apart(S,N,W,H); sel={k:"atom",id:map[sel.id],pill:true}; } }); }
  saver($('[data-act="save"]'),$(".ldb-saved"),{svg:()=>figure(S),get:()=>clone(S),open:s=>{ closeRing(); edit(()=>{ S=clone(s); sel=null; }); },thumb:s=>figure(s,{w:110,h:64}),key:"lewis-saved-drawings",name:"lewis-drawing",say:(c,t)=>{ note={c,t}; render(); }});
  $(".ldb-tools").addEventListener("click",e=>{ const b=e.target.closest("[data-act]"); if(b&&b.dataset.act!=="save") act(b.dataset.act); });
  pill.addEventListener("click",e=>{ const b=e.target.closest("[data-act]"); if(b&&b.dataset.act!=="move"&&!(b.dataset.act==="turn"&&e.detail)) act(b.dataset.act,true); });
  pill.addEventListener("pointerdown",e=>{ const T=e.target.closest('[data-act="turn"]'); if(T&&sel){ const g=group(S,sel.id), b=bbox(S,g), c={x:(b.x0+b.x1)/2,y:(b.y0+b.y1)/2}; e.preventDefault(); start(e,{k:"turn",ids:g,c,a0:angOf(c,pt(e)),click:()=>act("turn",true)}); return; }
    if(!e.target.closest(".mv")||!sel) return; e.preventDefault(); const p=pt(e); start(e,sel.k==="set"?{k:"set",q:sel,px:p.x,py:p.y}:{k:"group",ids:group(S,sel.id),px:p.x,py:p.y}); });
  svg.addEventListener("keydown",e=>{ const z=(e.ctrlKey||e.metaKey)&&e.key.toLowerCase(); if(z==="z"||z==="y"){ e.preventDefault(); act(z==="y"||e.shiftKey?"redo":"undo"); return; } if(z==="a"&&(S.atoms.length||S.cons.length)){ e.preventDefault(); armed=null; sel={k:"set",ids:S.atoms.map(a=>a.id),cons:S.cons.map(c=>c.id),pill:true}; render(); return; } if(e.key==="Escape"){ closeRing(); if(rubber){ endRubber(null); return; } armed=null; sel=null; render(); return; }
    if(!sel) return; if(e.key==="Delete"||e.key==="Backspace"){ e.preventDefault(); if(sel.k==="atom") edit(()=>{ const id=sel.id; bondsOf(S,id).forEach(b=>unbond(S,b)); removeAtoms(S,[id]); sel=null; }); else act("bin",true); return; }
    if(sel.k!=="atom"&&sel.k!=="set") return; const v={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-8],ArrowDown:[0,8]}[e.key]; if(v){ e.preventDefault(); edit(()=>{ if(sel.k==="set"){ moveSet(S,sel,...v,W,H); return; } const g=group(S,sel.id); shift(S,g,...v); join(S,g,1.12); apart(S,group(S,sel.id),W,H); }); } else if(e.key==="."&&sel.k==="atom"){ e.preventDefault(); edit(()=>put(S,byId(S,sel.id),1,-90)); } });
  svg.addEventListener("blur",()=>{ svg.style.outline=""; });
  new ResizeObserver(()=>{ if(!drag) render(); }).observe(svg);
  render();
  return {host,redraw:render,get:()=>clone(S), set(s){ closeRing(); rubber=null; S=s?clone(s):empty(); past=[]; next=[]; sel=null; armed=null; note=null; U.bad=null; W=0; render(); }, say(c,t,bad){ note=c?{c,t}:null; U.bad=bad&&bad.length?bad:null; sel=null; armed=null; render(); }, size:()=>({W,H})}; };

/* ---------- one board with two sides ---------- */
AS.DOT.board=function(host,o={}){ const I=AS.IONS, dots=s=>{ if(!s) return empty(); const d=clone(s); delete d.ion; delete d.m; return d; }; let D=dots(o.state), N=o.state&&o.state.ion||null, m=o.state&&o.state.m&&I?1:0, q=null, lv=2, on=null;
  if(I&&!document.getElementById("ldb-sw")){ const c=document.createElement("style"); c.id="ldb-sw"; c.textContent=`.ldb-side{display:grid;grid-template-columns:1fr 1fr;gap:3px;padding:3px;border:1.5px solid var(--line);border-radius:10px;background:#fff}.ldb .ldb-side button{height:34px;border:2px solid transparent;border-radius:7px;background:none;color:var(--ink);font-weight:600}.ldb .ldb-side button:hover{background:#e7f6f9}.ldb .ldb-side button[aria-pressed=true]{background:#cdeaf3;border-color:#0e5f72}`; document.head.appendChild(c); }
  const get=()=>{ const s=clone(D); if(N&&(N.ions.length||N.formula||N.name)) s.ion=clone(N); if(m) s.m=1; return s; }, fire=()=>o.onChange&&o.onChange(get());
  function open(){ const box=document.createElement("div"); host.innerHTML=""; host.append(box); on=m?I.pad(box,{q,level:q?lv:2,state:N,onChange:s=>{ N=s; fire(); },onEnter:o.onEnter}):AS.DOT.pad(box,{state:D,onChange:s=>{ D=s; fire(); }});
    if(I&&!q&&o.free!==false){ const b=document.createElement("div"); b.className="ldb-side"; b.setAttribute("role","group"); b.setAttribute("aria-label","What to draw with"); b.innerHTML=["Dots","Ions"].map((n,i)=>`<button type="button" data-tok data-side="${i}" aria-pressed="${i===m}">${n}</button>`).join(""); box.querySelector(".ldb-tray").prepend(b); b.addEventListener("click",e=>{ const t=e.target.closest("[data-side]"); if(!t||+t.dataset.side===m) return; m=+t.dataset.side; open(); fire(); host.querySelector(`[data-side="${m}"]`).focus({preventScroll:true}); }); } }
  open(); return {host,get,side:()=>m?"ions":"dots",redraw:()=>on.redraw(),set(s,nq,free){ q=nq&&nq.type==="ions"?nq:null; lv=q&&q.level||2; o.free=free; D=dots(s); N=s&&s.ion||null; m=I&&(q||free!==false&&s&&s.m)?1:0; open(); },say:(...a)=>on.say(...a)}; };
/* what a board shows: [check it, draw it] */
AS.DOT.blank=s=>!s||(s.m?!s.ion||!s.ion.ions.length&&!s.ion.formula&&!s.ion.name:!((s.atoms||[]).length||(s.cons||[]).length));

/* ---------- targets: the chemistry a question asks for ---------- */
/* a: atoms with a place to draw them (in bond lengths); b: [i, j, shared pairs]; n: unshared electrons on each atom; q: charge.
   star(center, charge, [symbol, shared pairs, angle in degrees], …) describes a central atom with atoms around it. The outer atoms get full
   valence shells and the center gets the electrons that are left. Single atoms and ions, such as "Mg" or "Mg2+", need no entry. */
function star(c,q,...out){ const a=[[c,0,0]], b=[], n=[0]; let left=VAL[c]-q; out.forEach(([s,o,t],i)=>{ a.push([s,Math.cos(t*RAD),Math.sin(t*RAD)]); b.push([0,i+1,o]); const k=(s==="H"?2:8)-2*o; n.push(k); left+=VAL[s]-2*o-k; }); n[0]=left; return {a,b,n,q}; }
const all4=(s,o=1)=>[180,0,270,90].map(t=>[s,o,t]), tri=(s,...o)=>[270,150,30].map((t,i)=>[s,o[i],t]), bent=(s,...o)=>[142.5,37.5].map((t,i)=>[s,o[i],t]), pyr=(s,...o)=>[180,0,90].map((t,i)=>[s,o[i]||1,t]), duo=(s,z,o,q=0)=>star(s,q,[z,o,0]), six=(s,k)=>[270,330,30,90,150,210].slice(0,k).map(t=>[s,1,t]);
const T=AS.DOT.targets={ H2:duo("H","H",1),F2:duo("F","F",1),Cl2:duo("Cl","Cl",1),Br2:duo("Br","Br",1),I2:duo("I","I",1),N2:duo("N","N",3),O2:duo("O","O",2),HF:duo("F","H",1),HCl:duo("Cl","H",1),HBr:duo("Br","H",1),HI:duo("I","H",1),CO:duo("C","O",3),
  H2O:star("O",0,...bent("H",1,1)),H2S:star("S",0,...bent("H",1,1)),OF2:star("O",0,...bent("F",1,1)),SCl2:star("S",0,...bent("Cl",1,1)),NH3:star("N",0,...pyr("H")),PH3:star("P",0,...pyr("H")),NF3:star("N",0,...pyr("F")),NCl3:star("N",0,...pyr("Cl")),PCl3:star("P",0,...pyr("Cl")),PF3:star("P",0,...pyr("F")),
  CH4:star("C",0,...all4("H")),CCl4:star("C",0,...all4("Cl")),CF4:star("C",0,...all4("F")),SiH4:star("Si",0,...all4("H")),SiCl4:star("Si",0,...all4("Cl")),CH3Cl:star("C",0,["Cl",1,270],["H",1,180],["H",1,0],["H",1,90]),CHCl3:star("C",0,["H",1,270],["Cl",1,180],["Cl",1,0],["Cl",1,90]),
  CO2:star("C",0,["O",2,180],["O",2,0]),CS2:star("C",0,["S",2,180],["S",2,0]),HCN:star("C",0,["H",1,180],["N",3,0]),CH2O:star("C",0,["O",2,270],["H",1,150],["H",1,30]),COCl2:star("C",0,["O",2,270],["Cl",1,150],["Cl",1,30]),HOCl:star("O",0,["H",1,142.5],["Cl",1,37.5]),
  O3:star("O",0,...bent("O",2,1)),SO2:star("S",0,...bent("O",2,1)),SO3:star("S",0,...tri("O",2,1,1)),N2O:star("N",0,["N",3,180],["O",1,0]),NOCl:star("N",0,["O",2,142.5],["Cl",1,37.5]),
  BF3:star("B",0,...tri("F",1,1,1)),BCl3:star("B",0,...tri("Cl",1,1,1)),BH3:star("B",0,...tri("H",1,1,1)),AlCl3:star("Al",0,...tri("Cl",1,1,1)),BeCl2:star("Be",0,["Cl",1,180],["Cl",1,0]),BeH2:star("Be",0,["H",1,180],["H",1,0]),
  PCl5:star("P",0,...[270,342,54,126,198].map(t=>["Cl",1,t])),PF5:star("P",0,...[270,342,54,126,198].map(t=>["F",1,t])),SF6:star("S",0,...six("F",6)),SF4:star("S",0,...all4("F")),ClF3:star("Cl",0,...pyr("F")),BrF3:star("Br",0,...pyr("F")),BrF5:star("Br",0,...six("F",5)),IF5:star("I",0,...six("F",5)),XeF2:star("Xe",0,["F",1,180],["F",1,0]),XeF4:star("Xe",0,...all4("F")),
  "OH-":duo("O","H",1,-1),"CN-":duo("C","N",3,-1),"ClO-":duo("Cl","O",1,-1),"NH4+":star("N",1,...all4("H")),"H3O+":star("O",1,...pyr("H")),"NO2-":star("N",-1,...bent("O",2,1)),"NO3-":star("N",-1,...tri("O",2,1,1)),"CO32-":star("C",-2,...tri("O",2,1,1)),"SO32-":star("S",-2,...pyr("O")),"SO42-":star("S",-2,...all4("O")),"PO43-":star("P",-3,...all4("O")),"ClO2-":star("Cl",-1,...bent("O",1,1)),"ClO3-":star("Cl",-1,...pyr("O")),"ClO4-":star("Cl",-1,...all4("O")),"BF4-":star("B",-1,...all4("F")),"BH4-":star("B",-1,...all4("H")),"AlCl4-":star("Al",-1,...all4("Cl")),
  "O22-":duo("O","O",1,-2),"SCN-":star("C",-1,["S",2,180],["N",2,0]),"OCN-":star("C",-1,["O",1,180],["N",3,0]),
  C2H6:{a:[["C",0,0],["C",1,0],["H",-1,0],["H",0,-1],["H",0,1],["H",2,0],["H",1,-1],["H",1,1]],b:[[0,1,1],[0,2,1],[0,3,1],[0,4,1],[1,5,1],[1,6,1],[1,7,1]]},
  C2H4:{a:[["C",0,0],["C",1,0],["H",-.5,-.87],["H",-.5,.87],["H",1.5,-.87],["H",1.5,.87]],b:[[0,1,2],[0,2,1],[0,3,1],[1,4,1],[1,5,1]]},
  C2H2:{a:[["C",0,0],["C",1,0],["H",-1,0],["H",2,0]],b:[[0,1,3],[0,2,1],[1,3,1]]},
  CH3OH:{a:[["C",0,0],["O",1,0],["H",-1,0],["H",0,-1],["H",0,1],["H",1.6,.8]],b:[[0,1,1],[0,2,1],[0,3,1],[0,4,1],[1,5,1]]},
  CH3NH2:{a:[["C",0,0],["N",1,0],["H",-1,0],["H",0,-1],["H",0,1],["H",2,0],["H",1,1]],b:[[0,1,1],[0,2,1],[0,3,1],[0,4,1],[1,5,1],[1,6,1]]},
  N2H4:{a:[["N",0,0],["N",1,0],["H",-1,0],["H",0,1],["H",2,0],["H",1,1]],b:[[0,1,1],[0,2,1],[0,3,1],[1,4,1],[1,5,1]]},
  H2O2:{a:[["O",0,0],["O",1,0],["H",-.6,.8],["H",1.6,.8]],b:[[0,1,1],[0,2,1],[1,3,1]]},
  NH3BF3:{a:[["N",0,0],["B",1,0],["H",-1,0],["H",0,-1],["H",0,1],["F",2,0],["F",1,-1],["F",1,1]],b:[[0,1,1],[0,2,1],[0,3,1],[0,4,1],[1,5,1],[1,6,1],[1,7,1]],n:[0,0,0,0,0,6,6,6]}};
const targetOf=f=>{ f=f.replace("^",""); if(T[f]) return T[f]; const m=f.match(/^([A-Z][a-z]?)(?:(\d?)([+-]))?$/); if(!m||!VAL[m[1]]) throw new Error("No Lewis target for "+f); const q=m[3]?(+m[2]||1)*(m[3]==="+"?1:-1):0; return {a:[[m[1],0,0]],n:[q>0?0:VAL[m[1]]-q],q}; };
/* formal charge: valence electrons − unshared electrons − bonds. The sum of their sizes is lowest for the structures that chemists draw */
const fcSum=(els,n,ord)=>els.reduce((x,s,i)=>x+Math.abs(VAL[s]-n[i]-ord[i]),0);
function info(t){ const b=t.b||[], els=t.a.map(a=>a[0]), ord=els.map((_,i)=>b.filter(x=>x[0]===i||x[1]===i).reduce((s,x)=>s+x[2],0)); const n=t.n||els.map((s,i)=>VAL[s]-ord[i]); return {els,b,ord,n,q:t.q||0,fc:fcSum(els,n,ord),star:b.every(x=>x[0]===0),total:n.reduce((x,y)=>x+y,0)+2*b.reduce((x,y)=>x+y[2],0)}; }
const counts=L=>L.reduce((c,s)=>(c[s]=(c[s]||0)+1,c),{}), sameCount=(p,q)=>{ p=counts(p); q=counts(q); return Object.keys({...p,...q}).every(k=>p[k]===q[k]); };
/* a tidy drawing of targets, for the model answer. at: where each one goes */
AS.DOT.build=function(names,at,delta){ const S=empty(); names.forEach((f,k)=>{ const t=targetOf(f), I=info(t), o=at?at[k]:[k*200,0], ids=t.a.map(a=>{ S.atoms.push({id:S.n,s:a[0],x:a[1]*80+o[0],y:a[2]*80+o[1],e:{},q:0,d:delta&&delta[a[0]]||""}); return S.n++; });
    I.b.forEach(([i,j,l])=>S.bonds.push({a:ids[i],b:ids[j],l,e:0})); ids.forEach((id,i)=>{ const a=byId(S,id); if(I.b.length) for(let n=I.n[i];n>0;n-=2) a.e[sides(S,a).find(s=>!a.e[s])]=2; else put(S,a,I.n[i],-90); });
    if(I.q){ if(I.total) S.br.push({a:ids[0],q:I.q}); else byId(S,ids[0]).q=I.q; } }); arrange(S); return S; };
/* match a drawn group to a target by which atoms are joined. Number of neighbors first, so that a wrong isomer fails fast */
function match(S,ids,I){ if(ids.length!==I.els.length) return null; const deg=I.els.map((_,i)=>I.b.filter(b=>b[0]===i||b[1]===i).length), D=new Map(ids.map(id=>[id,bondsOf(S,id).length])), map=[];
  if(ids.map(id=>byId(S,id).s+D.get(id)).sort().join()!==I.els.map((s,i)=>s+deg[i]).sort().join()) return null;
  const ok=(i,id)=>{ if(byId(S,id).s!==I.els[i]||D.get(id)!==deg[i]||map.includes(id)) return false; for(let j=0;j<i;j++){ const w=I.b.some(b=>b[0]===i&&b[1]===j||b[0]===j&&b[1]===i); if(w!==!!between(S,id,map[j])) return false; } return true; };
  const go=i=>{ if(i===I.els.length) return true; for(const id of ids){ if(ok(i,id)){ map[i]=id; if(go(i+1)) return true; map.length=i; } } return false; }; return go(0)?map.slice():null; }
/* "CO3^2-" → CO₃²⁻. The ^ is needed only when a subscript comes right before the charge */
const fm=f=>{ if(f.includes("^")){ const [p,q]=f.split("^"); return p.replace(/\d+/g,"<sub>$&</sub>")+`<sup>${q.replace("-","−")}</sup>`; } const m=f.match(/^(.*?)(\d*[+-])?$/), body=m[2]&&/[a-zA-Z)]\d?$/.test(m[1])?m[1]:f.replace(/[+-]$/,""); const q=f.endsWith("+")||f.endsWith("-")?(body==="NH"?"+":f.slice(body.length)):""; return (body==="NH"?"NH4":body).replace(/\d+/g,"<sub>$&</sub>")+(q?`<sup>${q.replace("-","−")}</sup>`:""); };
AS.DOT.fm=fm;
const cap=s=>s[0].toUpperCase()+s.slice(1), plural=(n,s)=>`${n} ${s}${n===1?"":"s"}`;
const around=(S,id)=>ne(byId(S,id))+bondsOf(S,id).reduce((x,b)=>x+b.l*2+b.e,0), /* the charge outside the brackets is the charge of the whole ion. Charges on the atoms inside are formal charges, so they are not counted again */
  chargeOf=(S,g)=>{ const b=brOf(S,g); return b&&b.q?b.q:g.reduce((x,i)=>x+byId(S,i).q,0); }, formal=(S,id)=>{ const a=byId(S,id); return VAL[a.s]-ne(a)-bondsOf(S,id).reduce((x,b)=>x+b.l+b.e/2,0); };
/* boron, beryllium and aluminum can be stable with fewer than 8 valence electrons. Atoms in Period 3 and below can hold more than 8 */
const LOW={Be:4,B:6,Al:6,Ga:6,In:6,Sn:6}, HIGH={H:2,He:2,Li:2,Be:8,B:8,C:8,N:8,O:8,F:8,Ne:8};
function shells(S,g){ const low=[], odd=g.reduce((x,i)=>x+VAL[byId(S,i).s],0)-chargeOf(S,g);
  for(const id of g){ const s=byId(S,id).s, n=around(S,id); if(n>(HIGH[s]||99)) return {ok:false,over:1,bad:[id],msg:`${cap(NAME[s])} has ${n} electrons around it. That is more than its valence shell can hold.`}; if(n<(LOW[s]||(s==="H"||s==="He"?2:8))) low.push([id,s,n]); }
  if(!low.length||odd%2&&low.length===1&&low[0][2]===7) return null; const [id,s,n]=low[0]; return {ok:false,bad:[id],msg:`${cap(NAME[s])} has ${plural(n,"electron")} around it, so its valence shell is not full. Shared electrons count for both atoms.`}; }
/* charges written on single atoms of a molecule or a bracketed ion are formal charges */
function formalCheck(S,g){ if(g.length<2) return null; const w=g.filter(i=>byId(S,i).q&&byId(S,i).q!==formal(S,i)); if(!w.length) return null; const a=byId(S,w[0]), f=formal(S,a.id); if(!brOf(S,g)) return {ok:false,bad:[a.id],msg:"Put the whole ion in brackets, with its charge outside."};
  return {ok:false,bad:w,msg:`Check the formal charge on ${NAME[a.s]}. Subtract its unshared electrons and its bonds from its ${VAL[a.s]} valence electrons.`}; }
const loose=S=>S.cons.some(c=>c.k==="line")?{ok:false,bad:[],msg:"One bond line is not attached to two atoms. Drag each end onto an atom, or remove the line."}:null;
const ACTIVE=["Li","Na","K","Rb","Mg","Ca","Sr"];

AS.DOT.check=function(S,Q){ const no=(msg,bad=[])=>({ok:false,msg,bad}); if(!S.atoms.length) return no("The board is empty. Drag the elements onto it first.");
  const lo=loose(S); if(!Q.want) return lo||freeCheck(S);
  const need=Q.want.map(f=>({f,I:info(targetOf(f))})), all=need.flatMap(t=>t.I.els), have=S.atoms.map(a=>a.s), cw=counts(all), ch=counts(have);
  for(const s of have) if(!cw[s]) return no(`${cap(NAME[s])} is not part of this drawing.`,S.atoms.filter(a=>a.s===s).map(a=>a.id));
  for(const s of Object.keys(cw)) if((ch[s]||0)!==cw[s]) return no(`Count the ${NAME[s]} atoms. Your drawing has ${ch[s]||0}.`);
  if(lo) return lo;
  const G=groups(S), covalent=need.some(t=>t.I.b.length), used=new Set();
  if(G.length>need.length){ const lone=G.slice().sort((p,q)=>p.length-q.length)[0]; return no("Some atoms are not joined yet. Drag the atoms close together until they join.",lone); }
  if(!covalent&&S.bonds.length) return no(Q.arrow?"Keep the two atoms separate. The arrow shows the electron that moves from one atom to the other.":"These atoms are joined. Ions in an ionic compound do not share electrons, so pull them apart.",G.find(g=>g.length>1));
  if(G.length<need.length) return no("Two molecules are joined with a covalent bond. Pull them apart so that each molecule is separate.");
  const pairs=[];
  for(const t of need){ const g=G.find((g,i)=>!used.has(i)&&sameCount(g.map(i=>byId(S,i).s),t.I.els)&&(match(S,g,t.I)||!G.some((h,j)=>j!==i&&!used.has(j)&&sameCount(h.map(k=>byId(S,k).s),t.I.els)&&match(S,h,t.I)))); if(!g) return no("Count the atoms in each molecule. One molecule has too many and another has too few."); used.add(G.indexOf(g)); pairs.push([t,g]); }
  for(const [t,g] of pairs){ const I=t.I, one=g.length===1, tot=g.reduce((x,i)=>x+ne(byId(S,i)),0)+S.bonds.filter(b=>g.includes(b.a)).reduce((x,b)=>x+b.l*2+b.e,0), br=brOf(S,g), q=chargeOf(S,g);
    if(one){ const a=byId(S,g[0]), n=ne(a); if(!I.q){ if(n!==I.n[0]) return no(`This ${NAME[a.s]} atom shows ${plural(n,"valence electron")}. Use its group on the periodic table to check that number.`,g); if(q) return no("A neutral atom has no charge.",g); }
      else { if(I.q>0&&n!==0&&n!==(["Li","Be"].includes(a.s)?2:8)) return no(`The ${ION(a.s)} ion still shows ${plural(n,"dot")}. A metal atom loses all of its valence electrons when it forms an ion.`,g); if(I.q<0&&n!==I.n[0]) return no(`The ${ION(a.s)} ion shows ${plural(n,"dot")}. A nonmetal atom gains electrons until its valence shell is full.`,g);
        if(I.q<0&&!br) return no(`Put the ${ION(a.s)} ion in brackets, with its charge outside.`,g); if(q!==I.q) return no(q===0?`The ${ION(a.s)} ion needs a charge.`:Math.sign(q)!==Math.sign(I.q)?`Check the sign of the charge on ${NAME[a.s]}. Losing electrons leaves an ion positive, and gaining electrons makes it negative.`:`Check the size of the charge on ${NAME[a.s]}. Compare it with the number of electrons lost or gained.`,g); }
      continue; }
    if(!match(S,g,I)){ const h=g.find(i=>byId(S,i).s==="H"&&bondsOf(S,i).length>1); if(h!=null) return no("Hydrogen can form only one bond, so it cannot be in the middle.",[h]); return no(I.star&&g.length>2?"Check which atom is in the center. The atom that can form the most bonds goes there.":"Check which atoms are joined to each other."); }
    for(const b of S.bonds.filter(b=>g.includes(b.a))){ const n=b.l*2+b.e, A=[b.a,b.b], nm=A.map(i=>NAME[byId(S,i).s]).join(" and "); if(!n) return no(`There are no shared electrons between ${nm} yet.`,A); if(n%2) return no(`There ${n===1?"is 1 electron":`are ${n} electrons`} between ${nm}. A covalent bond is a shared pair of electrons.`,A); }
    const sh=shells(S,g); if(tot!==I.total){ const less=tot<I.total; if(less&&sh) return no(sh.msg,sh.bad); return no(`Your drawing${pairs.length>1?" of one molecule":""} shows ${tot} valence electrons. Add up the valence electrons that the atoms bring${I.q?", and account for the charge":""}. You have too ${less?"few":"many"}.`,sh?sh.bad:[]); }
    if(sh) return no(sh.msg,sh.bad);
    /* any arrangement as good as the target's is correct, such as another resonance structure or an expanded octet in sulfate */
    const F=g.map(i=>formal(S,i)), over=g.find((id,i)=>F[i]<0&&around(S,id)>8&&bondsOf(S,id).some(b=>b.l+b.e/2>1)); if(over!=null) return no(`There are too many double bonds on ${NAME[byId(S,over).s]}. Change one back to a single bond, and count its formal charge again.`,[over]); if(F.reduce((x,f)=>x+Math.abs(f),0)>I.fc){ const m=match(S,g,I), w=g.filter((id,i)=>F[i]&&I.ord[m.indexOf(id)]!==VAL[byId(S,id).s]-ne(byId(S,id))-F[i]); return no(`Every valence shell is full, but check the bonds on ${NAME[byId(S,w[0]??g[0]).s]}. How many bonds does each atom usually form?`,w.slice(0,1)); }
    if(Q.lines&&S.bonds.some(b=>g.includes(b.a)&&b.e)) return no("Redraw each shared pair of electrons as a line. Drag a bond onto the shared pair.",S.bonds.filter(b=>g.includes(b.a)&&b.e).slice(0,1).flatMap(b=>[b.a,b.b]));
    const fw=br?formalCheck(S,g):null; if(fw) return no(fw.msg,fw.bad);
    if(I.q){ if(!br) return no(`${fm(t.f)} is an ion. Put brackets around the whole ion, with the charge outside.`,g); if(q!==I.q) return no(q?"Check the charge on the ion.":"The ion needs its charge outside the brackets."); } else if(br||q) return no("This molecule is neutral, so it has no brackets or charge."); }
  if(Q.arrow){ const A=S.cons.filter(c=>c.k==="arrow"), N=Q.arrows||1, el=p=>{ if(p.a!=null) return byId(S,p.a); const a=S.atoms.map(a=>[dist(a,p),a]).sort((x,y)=>x[0]-y[0])[0]; return a[0]<75?a[1]:null; }, E=A.map(c=>c.p.map(el)); if(!A.length) return no(N>1?"Add an arrow for each electron that moves.":"Add an arrow that shows which electron moves.");
    if(E.some(([p,q])=>p&&q&&p.s===Q.arrow[1]&&q.s===Q.arrow[0])) return no("Check the direction of your arrow. It points from the atom that loses the electron to the atom that gains it."); if(E.some(([p,q])=>!p||!q||p.s!==Q.arrow[0]||q.s!==Q.arrow[1])) return no("Start the arrow at the electron that moves, and end it at the atom that gains the electron.");
    if(A.length!==N) return no(`Use one arrow for each electron that moves. Your drawing has ${plural(A.length,"arrow")}.`);
    for(const a of S.atoms){ const k=E.filter(([p,q])=>p===a||q===a).length, need=a.s===Q.arrow[0]?VAL[a.s]:8-VAL[a.s]; if(k!==need) return no(a.s===Q.arrow[0]?`Each ${NAME[a.s]} atom gives away ${plural(need,"electron")}. Check the arrows that start here.`:`Each ${NAME[a.s]} atom needs ${plural(need,"more electron")}. Check the arrows that end here.`,[a.id]); } }
  if(Q.delta){ const miss=S.atoms.filter(a=>Q.delta[a.s]&&!a.d); if(miss.length) return no("Label the partial charge on every atom.",miss.map(a=>a.id)); const wrong=S.atoms.filter(a=>Q.delta[a.s]&&a.d!==Q.delta[a.s]); if(wrong.length) return no("Check the partial charges. The atom with the higher electronegativity pulls the shared electrons closer to itself.",wrong.map(a=>a.id)); }
  if(Q.imf){ const D=S.cons.filter(c=>c.k==="imf"); if(!D.length) return no("Add a dotted line for the attraction between the two molecules."); for(const c of D){ const A=c.p.map(p=>p.a!=null?byId(S,p.a):S.atoms.map(a=>[dist(a,p),a]).filter(x=>x[0]<60).sort((x,y)=>x[0]-y[0]).map(x=>x[1])[0]); if(!A[0]||!A[1]) return no("Each end of the dotted line should reach an atom."); if(group(S,A[0].id).includes(A[1].id)) return no("The dotted line is inside one molecule. This attraction is between two separate molecules."); if(A.map(a=>a.s).sort().join()!==Q.imf.slice().sort().join()) return no(`Your dotted line joins ${NAME[A[0].s]} to ${NAME[A[1].s]}. Opposite partial charges attract, so check which atoms those are.`,A.map(a=>a.id)); } }
  let msg=Q.good||"Correct."; if(Q.want.length===1&&S.atoms.length===1){ const a=S.atoms[0], n=ne(a); if(CARD.filter(s=>a.e[s]).length<Math.min(4,n)) msg="Correct number of dots. Most diagrams put one dot on each side before making any pairs."; }
  return {ok:true,msg,bad:[]}; };
/* free draw: any molecule or ion, checked with electron counts and valence shells */
function freeCheck(S){ const notes=[]; for(const g of groups(S)){ const els=g.map(i=>byId(S,i).s), B=S.bonds.filter(b=>g.includes(b.a)), br=brOf(S,g), q=chargeOf(S,g), tot=g.reduce((x,i)=>x+ne(byId(S,i)),0)+B.reduce((x,b)=>x+b.l*2+b.e,0), val=els.reduce((x,s)=>x+VAL[s],0)-q, s=els[0], bad=(msg,b=g)=>({ok:false,bad:b,msg});
    if(g.length===1){ if(q>0&&isMetal(s)&&(tot===0||tot===(["Li","Be"].includes(s)?2:8))){ if(q!==VAL[s]&&s!=="Sn"&&s!=="In"&&s!=="Ga") return bad(`Check the size of the charge on ${NAME[s]}. Compare it with the number of valence electrons that it loses.`); continue; }
      if(tot!==val) return bad(br&&!br.q?`The ${ION(s)} ion needs a charge outside its brackets.`:`This ${q?ION(s):NAME[s]} ${q?"ion":"atom"} shows ${plural(tot,"valence electron")}. Check its group${q?" and its charge":""}.`);
      if(q&&s!=="H"&&!(s==="Sn"&&q===2)&&!["In","Ga"].includes(s)&&tot!==8) return bad(isMetal(s)?`This ${ION(s)} ion still has ${plural(tot,"valence electron")}. A metal atom loses all of its valence electrons when it forms an ion.`:`This ${ION(s)} ion has ${plural(tot,"valence electron")}. A nonmetal atom gains electrons until its valence shell is full.`); continue; }
    const m=B.find(b=>[b.a,b.b].some(i=>ACTIVE.includes(byId(S,i).s))&&[b.a,b.b].some(i=>!isMetal(byId(S,i).s))); if(m){ const [x,y]=[m.a,m.b].map(i=>byId(S,i).s).sort((p,r)=>ACTIVE.includes(r)-ACTIVE.includes(p)); return bad(`${cap(NAME[x])} is a metal and ${NAME[y]} is a nonmetal, so electrons are transferred instead of shared. Pull the atoms apart and draw them as ions.`,[m.a,m.b]); }
    const h=g.find(i=>byId(S,i).s==="H"&&bondsOf(S,i).length>1); if(h!=null) return bad("Hydrogen can form only one bond.",[h]);
    const none=B.find(b=>!b.l&&!b.e); if(none) return bad(`There are no shared electrons between ${[none.a,none.b].map(i=>NAME[byId(S,i).s]).join(" and ")} yet.`,[none.a,none.b]);
    const odd=B.find(b=>b.e%2); if(odd) return bad("A covalent bond is a shared pair of electrons. One bond here has an electron without a partner.",[odd.a,odd.b]);
    if(br&&!br.q&&!g.some(i=>byId(S,i).q)) return bad(tot===val?"This molecule is neutral, so it does not need brackets.":"Set the charge outside the brackets. Use the + and − beside them.");
    if(tot!==val){ const sh=shells(S,g); if(sh&&(tot<val||sh.over)) return sh; return bad(`This drawing shows ${tot} valence electrons. The atoms bring ${val}${q?", counting the charge":""}.${!q&&!sh?" If this is an ion, put it in brackets and set its charge.":""}`,sh?sh.bad:g); }
    const sh=shells(S,g)||formalCheck(S,g); if(sh) return sh;
    if(val%2) notes.push(`This molecule has an odd number of valence electrons (${val}), so one atom cannot have a full valence shell.`);
    g.forEach(i=>{ const a=byId(S,i), n=around(S,i), t=n<8&&LOW[a.s]?`${cap(NAME[a.s])} is an exception to the octet rule. It has ${n} valence electrons here.`:n>8?`${cap(NAME[a.s])} has ${n} electrons around it, which is an expanded octet.`:""; if(t&&!notes.includes(t)) notes.push(t); }); }
  return {ok:true,bad:[],msg:"The electron count is right"+(!S.bonds.length?".":notes.length?". "+notes.slice(0,2).join(" "):", and every valence shell is full.")}; }

/* ---------- a set of questions, plus a free board ---------- */
/* data-tok on the buttons: site.js leaves such buttons alone instead of marking the last one clicked as selected */
/* what a drawing says, without where things sit on the board. Checking the same drawing again is not a new try */
AS.DOT.sig=S=>{ const at=id=>S.atoms.findIndex(a=>a.id===id); return JSON.stringify([S.atoms.map(a=>[a.s,a.q,a.d,Object.values(a.e).filter(n=>n).sort()]),S.bonds.map(b=>[at(b.a),at(b.b),b.l,b.e]),S.br.map(b=>[at(b.a),b.q]),S.cons.map(c=>[c.k,c.p.map(p=>at(p.a))])]); };
AS.DOT.quiz=function(host,Qs,o={}){ const key=o.key||"lewis-builder-v2"; let mem={}; try{ mem=JSON.parse(localStorage.getItem(key))||{}; }catch(e){} mem.d=mem.d||{}; mem.ok=mem.ok||{}; mem.t=mem.t||{}; mem.w=mem.w||{}; const keep=()=>{ try{ localStorage.setItem(key,JSON.stringify(mem)); }catch(e){} };
  host.classList.add("ldb"); host.innerHTML=`<nav class="ldb-nav" aria-label="Questions">${Qs.map((q,i)=>`<button type="button" data-tok data-i="${i}" aria-label="Question ${i+1}">${i+1}</button>`).join("")}<button type="button" data-tok class="free" data-i="free" aria-label="Free draw">Free<span> draw</span></button></nav><div class="ldb-q"><p></p><button type="button" data-tok class="ldb-check">Check</button></div><div class="ldb-pad"></div><div class="ldb-model" hidden></div>`;
  const $=q=>host.querySelector(q), rich=s=>s.replace(/\{([^}]+)\}/g,(_,f)=>fm(f)); let cur=mem.at??0; if(cur!=="free"&&!Qs[cur]) cur=0;
  const isIon=i=>i!=="free"&&Qs[i]&&Qs[i].type==="ions", pad=AS.DOT.board($(".ldb-pad"),{state:mem.d[cur],free:false,onEnter:()=>$(".ldb-check").click(),onChange:s=>{ mem.d[cur]=s; if(mem.ok[cur]){ delete mem.ok[cur]; nav(); } keep(); }});
  const nav=()=>host.querySelectorAll(".ldb-nav button").forEach(b=>{ const i=b.dataset.i; b.setAttribute("aria-current",String(cur)===i); b.classList.toggle("done",!!mem.ok[i]); });
  function model(){ const m=$(".ldb-model"), q=Qs[cur]; if(cur==="free"||(mem.t[cur]||0)<3){ m.hidden=true; return; } if(isIon(cur)){ m.innerHTML=`<b>One correct answer</b>${AS.IONS.figure(AS.IONS.build(q),q)}`; m.hidden=false; return; } const S=q.model?q.model():AS.DOT.build(q.want,null,q.delta), ids=S.atoms.map(a=>a.id), b=bbox(S,ids,1), x=b.x0-14,y=b.y0-14,w=b.x1-b.x0+28,h=b.y1-b.y0+28; m.innerHTML=`<b>One correct drawing</b><svg viewBox="${F(x)} ${F(y)} ${F(w)} ${F(h)}" width="${F(w)}" role="img" aria-label="A correct drawing">${draw(S)}</svg>`; m.hidden=false; }
  function show(){ $(".ldb-q p").innerHTML=cur==="free"?AS.IONS?"Draw any atom, ion, molecule or ionic compound.":"Draw any atom, ion or molecule.":rich(Qs[cur].ask); nav(); model(); }
  $(".ldb-nav").addEventListener("click",e=>{ const b=e.target.closest("[data-i]"); if(!b) return; cur=b.dataset.i==="free"?"free":+b.dataset.i; mem.at=cur; keep(); pad.set(mem.d[cur],Qs[cur],cur==="free"); show(); });
  $(".ldb-check").addEventListener("click",()=>{ const ion=pad.side()==="ions", st=pad.get(), r=ion?AS.IONS.grade(cur==="free"?{type:"ions"}:Qs[cur],st.ion||{ions:[],formula:"",name:""},2):AS.DOT.check(st,cur==="free"?{}:Qs[cur]); if(cur!=="free"){ if(r.ok) mem.ok[cur]=1; else { delete mem.ok[cur]; const w=ion?JSON.stringify(st.ion||0):AS.DOT.sig(st); if((ion?!r.wait&&!r.almost:st.atoms.length)&&mem.w[cur]!==w){ mem.w[cur]=w; mem.t[cur]=(mem.t[cur]||0)+1; } } } keep(); pad.say(r.ok?"good":r.wait||r.almost?"ask":"bad",`<span>${ion&&r.wait?"Not yet. "+r.msg:AS.FB?AS.FB.words(r.ok,r.msg):r.msg}</span>`,r.bad,r.field); nav(); model(); });
  pad.set(mem.d[cur],Qs[cur],cur==="free"); show(); const recolor=map=>{ Object.assign(COL,map); host.querySelectorAll(".ldb-pt [data-p]").forEach(b=>b.innerHTML=ballIcon(b.dataset.p.slice(3))); pad.redraw(); model(); };
  return {pad,recolor,go:i=>{ cur=i; pad.set(mem.d[cur],Qs[cur],cur==="free"); show(); }}; };
})();
