/* Organic Molecule Builder. Load after site.js and lewis-builder.js, with lewis-builder.css and organic-builder.css.
   AS.ORG.Builder(host, options) puts a drawing board for organic molecules in host. It replaces the grid builder of site.js and takes the same options:
     mode "free" | "target" | "collect", style "struct" | "skel", palette, start, targets, collect, hManual, onChange, onWin, onLose, onNext, onReveal, explain
     quiz: a name for the saved work. A target board then has numbered molecules, Free draw and one Check, and keeps every drawing. more: () => a new list of targets
     a target with all: [[SMILES, name], …] is right when every one of these molecules is on the board, in any place. hint(target, molecule) names the mistake in a wrong one, and missing(target, name) helps with one that is not there yet
     pieces: show the ring and functional group tiles (default: in free drawing)   examples: [[name, SMILES], …] buttons that open a molecule
   Returns {mol, load, setTarget, check, reset}. AS.ORG.figure(molecule or SMILES, {style, w, h, k}) gives the same drawing as a picture. */
(function(){ const AS=window.AS, O=AS&&AS.ORG, DOT=AS&&AS.DOT; if(!O||!DOT) return;
const INK="#1b2328", GRAY="#5f6b72", RAD=Math.PI/180;
const VAL={C:4,N:3,O:2,H:1,F:1,Cl:1,Br:1,I:1};
const NAME={C:"carbon",H:"hydrogen",O:"oxygen",N:"nitrogen",F:"fluorine",Cl:"chlorine",Br:"bromine",I:"iodine"};
const cap=s=>s[0].toUpperCase()+s.slice(1), F=n=>+n.toFixed(1), clone=x=>JSON.parse(JSON.stringify(x)), dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
const norm=t=>((t%360)+360)%360, adiff=(a,b)=>{ const d=Math.abs(norm(a-b)); return d>180?360-d:d; }, ang=(a,b)=>norm(Math.atan2(b.y-a.y,b.x-a.x)/RAD);
const colorOf=el=>el==="C"||el==="H"?INK:(typeof ELTX==="function"?ELTX(el):INK), ARM=36;

/* ---------- the drawing: S = {n, skel, hm, atoms:[{id,el,x,y}], bonds:[{a,b,o}]} ---------- */
const empty=(skel,hm)=>({n:1,skel:!!skel,hm:!!hm,atoms:[],bonds:[]});
const at=(S,id)=>S.atoms.find(a=>a.id===id), bondsOf=(S,id)=>S.bonds.filter(b=>b.a===id||b.b===id), mate=(b,id)=>b.a===id?b.b:b.a;
const between=(S,i,j)=>S.bonds.find(b=>b.a===i&&b.b===j||b.a===j&&b.b===i), used=(S,a)=>bondsOf(S,a.id).reduce((s,b)=>s+b.o,0), room=(S,a)=>VAL[a.el]-used(S,a);
const angs=(S,a)=>bondsOf(S,a.id).map(b=>ang(a,at(S,mate(b,a.id))));
const hidden=(S,a)=>a.el==="H"||S.hm&&!S.skel?0:Math.max(0,room(S,a));   /* hydrogens the board fills in */
const len=(S,t)=>S.skel?52:60+10*Math.abs(Math.sin(t*RAD)), step=(S,a,t,L)=>({x:a.x+(L||len(S,t))*Math.cos(t*RAD),y:a.y+(L||len(S,t))*Math.sin(t*RAD)});
function group(S,id,not){ const seen=new Set([id]), st=[id]; while(st.length){ const u=st.pop(); bondsOf(S,u).forEach(b=>{ if(b===not) return; const v=mate(b,u); if(!seen.has(v)){ seen.add(v); st.push(v); } }); } return [...seen]; }
function groups(S){ const out=[], seen=new Set(); S.atoms.forEach(a=>{ if(!seen.has(a.id)){ const g=group(S,a.id); g.forEach(i=>seen.add(i)); out.push(g); } }); return out; }
const shift=(S,ids,dx,dy)=>ids.forEach(i=>{ const a=at(S,i); a.x+=dx; a.y+=dy; });
const spin=(S,ids,c,deg)=>{ const k=Math.cos(deg*RAD), s=Math.sin(deg*RAD); ids.forEach(i=>{ const a=at(S,i), x=a.x-c.x, y=a.y-c.y; a.x=c.x+x*k-y*s; a.y=c.y+x*s+y*k; }); };
const add=(S,el,p)=>{ const a={id:S.n++,el,x:p.x,y:p.y}; S.atoms.push(a); return a; };
function remove(S,ids){ S.atoms=S.atoms.filter(a=>!ids.includes(a.id)); S.bonds=S.bonds.filter(b=>!ids.includes(b.a)&&!ids.includes(b.b)); }

/* the smallest rings, each as a list of atom ids in order */
function rings(S){ const out=[], keys=new Set(); S.bonds.forEach(b=>{ const par=new Map([[b.a,null]]), q=[b.a]; while(q.length&&!par.has(b.b)){ const u=q.shift(); bondsOf(S,u).forEach(e=>{ if(e===b) return; const v=mate(e,u); if(!par.has(v)){ par.set(v,u); q.push(v); } }); }
    if(!par.has(b.b)) return; const r=[]; for(let u=b.b;u!=null;u=par.get(u)) r.push(u); const k=r.slice().sort((x,y)=>x-y).join(); if(!keys.has(k)){ keys.add(k); out.push(r); } }); return out.sort((x,y)=>x.length-y.length); }
const middle=(S,r)=>r.reduce((c,i)=>{ const a=at(S,i); return {x:c.x+a.x/r.length,y:c.y+a.y/r.length}; },{x:0,y:0});

/* directions around an atom */
const square=T=>T.every(t=>adiff(t,Math.round(t/90)*90)<6);
const straight=(S,a,o)=>{ const B=bondsOf(S,a.id); return o===3||B.some(b=>b.o===3)||o===2&&B.some(b=>b.o===2); };
function gaps(T){ const s=T.map(norm).sort((x,y)=>x-y); return s.map((t,i)=>({t,g:norm((s[(i+1)%s.length])-t)||360})).sort((x,y)=>y.g-x.g); }
/* open directions for a new bond, best first */
function open(S,a,o=1){ const T=angs(S,a); let L;
  if(!S.skel&&square(T)){ const up=T.length===1&&o===2; L=T.length===1?(up?[T[0]-90,T[0]+90,T[0]+180]:[T[0]+180,T[0]+90,T[0]-90]):[0,180,270,90]; if(T.length===1&&(up||1)) L=L.map(norm).sort((x,y)=>{ const r=t=>(adiff(t,T[0]+180)<5?(up?9:0):0)+(adiff(t,270)<5?1:adiff(t,90)<5?2:up?3:1); return r(x)-r(y); }); L=L.filter(t=>T.every(u=>adiff(t,u)>40)); }
  else if(!T.length) L=[330,30,90,270,210,150];
  else if(T.length===1) L=straight(S,a,o)?[T[0]+180]:[T[0]+120,T[0]-120,T[0]+180].map(norm).sort((x,y)=>(adiff(x,T[0]+180)<5?9:0)-(adiff(y,T[0]+180)<5?9:0)||Math.abs(Math.sin(x*RAD))-Math.abs(Math.sin(y*RAD))||(Math.cos(y*RAD)-Math.cos(x*RAD)));
  else L=gaps(T).filter(g=>g.g>50).map(g=>g.t+g.g/2);
  L=L.map(norm); const free=t=>{ const p=step(S,a,t); return Math.min(99,...S.atoms.filter(b=>b!==a).map(b=>dist(p,b))); }; const far=L.map(t=>[free(t)<34?1:0,t]); return far.sort((x,y)=>x[0]-y[0]).map(x=>x[1]); }
/* the open direction closest to where the pointer is */
function aim(S,a,t,o=1){ const T=angs(S,a), L=!S.skel&&square(T)?[0,90,180,270]:open(S,a,o).concat([...Array(12)].map((_,i)=>i*30)); const best=L.filter(x=>T.every(u=>adiff(x,u)>42)).map(x=>[adiff(x,t)+(dist2near(S,a,x)?200:0),x]).sort((x,y)=>x[0]-y[0])[0]; return best?best[1]:open(S,a,o)[0]; }
const dist2near=(S,a,t)=>{ const p=step(S,a,t); return S.atoms.some(b=>b!==a&&dist(p,b)<30); };
function join(S,a,b,o=1){ const x=between(S,a.id,b.id); if(x) return x; const n={a:a.id,b:b.id,o}; S.bonds.push(n); return n; }
/* grow a new atom from a, in direction t or the best open one */
function grow(S,a,el,o=1,t){ if(t==null) t=open(S,a,o)[0]; if(t==null) t=0; const b=add(S,el,step(S,a,t,el==="H"?ARM:0)); join(S,a,b,o); return b; }

/* pieces: [elements], [[from,to,order]…]; the first atom is the one that joins */
const FR={OH:[["O"],[]],CO:[["C","O"],[[0,1,2]]],COOH:[["C","O","O"],[[0,1,2],[0,2,1]]],COO:[["C","O","O","C"],[[0,1,2],[0,2,1],[2,3,1]]],NH2:[["N"],[]],CONH2:[["C","O","N"],[[0,1,2],[0,2,1]]]};
const fillH=(S,a)=>{ if(!S.hm||S.skel) return; let k=room(S,a); hDirs(S,a,k).forEach(t=>grow(S,a,"H",1,t)); };
function frag(S,k,a){ const [E,B]=FR[k], id=[a]; B.forEach(([i,j,o])=>{ id[j]=grow(S,id[i],E[j],o); }); if(k==="OH"||k==="NH2") fillH(S,a); return id; }
function polygon(S,n,c,t0,arom,L){ const R=(L||(S.skel?52:60))/2/Math.sin(Math.PI/n), id=[...Array(n)].map((_,i)=>add(S,"C",{x:c.x+R*Math.cos((t0+360/n*i)*RAD),y:c.y+R*Math.sin((t0+360/n*i)*RAD)})); id.forEach((a,i)=>join(S,a,id[(i+1)%n],arom&&i%2===0?2:1)); return id; }
const radius=(S,n)=>(S.skel?52:60)/2/Math.sin(Math.PI/n);
const RINGS={r3:3,r4:4,r5:5,r6:6,bz:6};
/* a ring that shares the side b with the ring it is dropped on */
function fuse(S,k,b,p){ const n=RINGS[k], a=at(S,b.a), z=at(S,b.b), L=dist(a,z), R=L/2/Math.sin(Math.PI/n), h=R*Math.cos(Math.PI/n), m={x:(a.x+z.x)/2,y:(a.y+z.y)/2}; let nx=-(z.y-a.y)/L, ny=(z.x-a.x)/L;
  if(room(S,a)<1||room(S,z)<1) return null; const side=v=>S.atoms.filter(q=>q!==a&&q!==z&&(q.x-m.x)*nx*v+(q.y-m.y)*ny*v>4&&dist(q,m)<R*2).length; let v=side(1)-side(-1); v=v?(v>0?-1:1):((p.x-m.x)*nx+(p.y-m.y)*ny>=0?1:-1);
  const c={x:m.x+nx*h*v,y:m.y+ny*h*v}, t0=ang(c,z), t1=ang(c,a), dir=adiff(t0+360/n*1,t1)<8?-1:1, id=[]; for(let i=1;i<=n-2;i++) id.push(add(S,"C",{x:c.x+R*Math.cos((t0+dir*360/n*i)*RAD),y:c.y+R*Math.sin((t0+dir*360/n*i)*RAD)}));
  const ch=[z,...id,a]; ch.slice(1).forEach((q,i)=>join(S,ch[i],q)); if(k==="bz"){ if(b.o===1&&room(S,a)>0&&room(S,z)>0) b.o=2; between(S,id[0].id,id[1].id).o=2; between(S,id[2].id,id[3].id).o=2; } return id; }

/* ---------- hydrogens and labels ---------- */
function hDirs(S,a,k){ if(k<1) return []; const T=angs(S,a); if(square(T)){ const L=[270,90,0,180].filter(t=>T.every(u=>adiff(t,u)>40)); if(T.length===1||a.el!=="C"){ const back=T.length===1?norm(T[0]+180):null; if(back!=null) L.sort((x,y)=>(adiff(x,back)<5?0:1)-(adiff(y,back)<5?0:1)); } return L.slice(0,k); }
  const g=gaps(T)[0], sp=Math.min(g.g/(k+1),T.length>1&&k===2?56:90), m=g.t+g.g/2; return [...Array(k)].map((_,i)=>norm(m+(i-(k-1)/2)*sp)); }
function segDist(p,a,b){ const L2=(b.x-a.x)**2+(b.y-a.y)**2||1, t=Math.max(0,Math.min(1,((p.x-a.x)*(b.x-a.x)+(p.y-a.y)*(b.y-a.y))/L2)); return Math.hypot(p.x-a.x-t*(b.x-a.x),p.y-a.y-t*(b.y-a.y)); }
/* where the hydrogens go: H = letters with their own bond, L = hydrogens written in the label of the atom (OH, NH2, a crowded CH3) */
function hydro(S){ const H=[], L={}; S.atoms.forEach(a=>{ const k=hidden(S,a); if(!k) return; const one=!bondsOf(S,a.id).length; if(S.skel){ if(a.el!=="C"||one) L[a.id]=k; return; }
    const pts=hDirs(S,a,k).map(t=>step(S,a,t,ARM)), bad=p=>S.atoms.some(b=>b!==a&&dist(b,p)<24)||H.some(h=>dist(h,p)<20)||S.bonds.some(b=>b.a!==a.id&&b.b!==a.id&&segDist(p,at(S,b.a),at(S,b.b))<11);
    if(pts.length<k||pts.some(bad)) L[a.id]=k; else pts.forEach(p=>H.push({x:p.x,y:p.y,a:a.id})); }); return {H,L}; }
const shown=(S,a,Y)=>!S.skel||a.el!=="C"||Y.L[a.id]!=null&&!bondsOf(S,a.id).length;
const txt=(x,y,t,fs,c,w=700)=>`<text x="${F(x)}" y="${F(y)}" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-size="${fs}" font-weight="${w}" fill="${c}">${t}</text>`;
/* a letter and, beside it, its hydrogens on the side away from the bonds */
function side(S,a){ const T=angs(S,a), s=t=>Math.min(75,...T.map(u=>adiff(t,u))); return [[0,3],[180,2],[90,1],[270,1]].map(([t,b])=>[s(t)+b,t]).sort((x,y)=>y[0]-x[0])[0][1]; }
function label(S,a,h){ const c=colorOf(a.el), fs=a.el==="H"?17:20, w=a.el.length>1?22:15; let s=txt(a.x,a.y+7,a.el,fs,c); if(!h) return s; const d=side(S,a), sub=h>1?9:0;
  let hx,hy=a.y; if(d===0) hx=a.x+w/2+7.5; else if(d===180) hx=a.x-w/2-7.5-sub; else { hx=a.x; hy=a.y+(d===90?19:-19); } s+=txt(hx,hy+7,"H",20,c); if(h>1) s+=txt(hx+11.5,hy+12,h,14,c); return s; }

/* the lines of a bond. A double bond inside a ring or a chain has its second line on the inner side */
function bondLines(S,b,Y,R){ const a=at(S,b.a), z=at(S,b.b), L=dist(a,z)||1, ux=(z.x-a.x)/L, uy=(z.y-a.y)/L, nx=-uy, ny=ux, g=q=>shown(S,q,Y)?(q.el.length>1?17:q.el==="H"?11:13):0, ga=g(a), gz=g(z);
  const ln=(k,i,j)=>[{x:a.x+ux*i+nx*k,y:a.y+uy*i+ny*k},{x:z.x-ux*j+nx*k,y:z.y-uy*j+ny*k}]; if(b.o===1) return [ln(0,ga,gz)]; if(b.o===3) return [-6,0,6].map(k=>ln(k,k&&!ga?6:ga,k&&!gz?6:gz));
  const mine=R.filter(r=>r.includes(b.a)&&r.includes(b.b)); let v=0; if(mine.length){ const dbl=r=>S.bonds.filter(q=>q.o===2&&r.includes(q.a)&&r.includes(q.b)).length, r=mine.sort((p,q)=>dbl(q)-dbl(p)||p.length-q.length)[0], c=middle(S,r); v=(c.x-a.x)*nx+(c.y-a.y)*ny>0?1:-1; }
  else if(S.skel&&bondsOf(S,a.id).length>1&&bondsOf(S,z.id).length>1){ let n=0; [a,z].forEach(q=>bondsOf(S,q.id).forEach(e=>{ if(e===b) return; const m=at(S,mate(e,q.id)); n+=Math.sign(F((m.x-a.x)*nx+(m.y-a.y)*ny)); })); v=n<0?-1:1; }
  return v?[ln(0,ga,gz),ln(v*7,Math.max(ga,S.skel&&!ga?8:13),Math.max(gz,S.skel&&!gz?8:13))]:[ln(-3.8,ga,gz),ln(3.8,ga,gz)]; }

function draw(S,U={}){ const Y=hydro(S), R=rings(S), lit=new Set(U.lit||[]); let s="";
  [U.box,U.set].forEach(b=>{ if(b) s+=`<rect x="${F(b.x0)}" y="${F(b.y0)}" width="${F(b.x1-b.x0)}" height="${F(b.y1-b.y0)}" rx="8" fill="#eaf7fa" stroke="#40BAD2" stroke-width="1.8" stroke-dasharray="6 4"/>`; });
  if(U.show) { const w='stroke="#ffe9a8" stroke-width="34" stroke-linecap="round"'; U.show.forEach(i=>{ const a=at(S,i); if(a) s+=`<circle cx="${F(a.x)}" cy="${F(a.y)}" r="17" fill="#ffe9a8"/>`; }); S.bonds.forEach(b=>{ if(U.show.includes(b.a)&&U.show.includes(b.b)){ const a=at(S,b.a), z=at(S,b.b); s+=`<line x1="${F(a.x)}" y1="${F(a.y)}" x2="${F(z.x)}" y2="${F(z.y)}" ${w}/>`; } }); }
  S.atoms.forEach(a=>{ const m=U.marks&&U.marks[a.id]; if(m) s+=`<circle cx="${F(a.x)}" cy="${F(a.y)}" r="17" fill="${m==="bad"?"#fde8e8":"#e3f6ea"}" stroke="${m==="bad"?"#c40000":"#00843c"}" stroke-width="2.2"/>`; else if(U.sel===a.id||lit.has(a.id)) s+=`<circle cx="${F(a.x)}" cy="${F(a.y)}" r="17" fill="#d9f1f6" stroke="#40BAD2" stroke-width="2.2"/>`; else if(U.atom===a.id) s+=`<circle cx="${F(a.x)}" cy="${F(a.y)}" r="15" fill="#e6f6fa"/>`; });
  S.bonds.forEach(b=>{ if(U.bond&&U.bond.a===b.a&&U.bond.b===b.b){ const a=at(S,b.a), z=at(S,b.b), m=t=>({x:a.x+(z.x-a.x)*t,y:a.y+(z.y-a.y)*t}), p=m(.32), q=m(.68); s+=`<line x1="${F(p.x)}" y1="${F(p.y)}" x2="${F(q.x)}" y2="${F(q.y)}" stroke="#cdeaf3" stroke-width="22" stroke-linecap="round"/>`; }
    bondLines(S,b,Y,R).forEach(([p,q])=>s+=`<line x1="${F(p.x)}" y1="${F(p.y)}" x2="${F(q.x)}" y2="${F(q.y)}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`); });
  Y.H.forEach(h=>{ const a=at(S,h.a), t=ang(a,h)*RAD, g=a.el.length>1?17:13; s+=`<line x1="${F(a.x+g*Math.cos(t))}" y1="${F(a.y+g*Math.sin(t))}" x2="${F(h.x-10*Math.cos(t))}" y2="${F(h.y-10*Math.sin(t))}" stroke="${U.live?GRAY:INK}" stroke-width="2.2" stroke-linecap="round"/>`+txt(h.x,h.y+6,"H",17,U.live?GRAY:INK,600); });
  S.atoms.forEach(a=>{ if(shown(S,a,Y)) s+=label(S,a,Y.L[a.id]); });
  return s; }
function box(S,ids,pad=14){ const Y=hydro(S), b={x0:1e9,y0:1e9,x1:-1e9,y1:-1e9}, put=(x,y,r)=>{ b.x0=Math.min(b.x0,x-r); b.x1=Math.max(b.x1,x+r); b.y0=Math.min(b.y0,y-r); b.y1=Math.max(b.y1,y+r); }; const I=new Set(ids);
  S.atoms.forEach(a=>{ if(!I.has(a.id)) return; put(a.x,a.y,pad); if(Y.L[a.id]!=null){ const d=side(S,a); put(a.x+(d===0?24:d===180?-28:0),a.y+(d===90?18:d===270?-18:0),pad); } }); Y.H.forEach(h=>{ if(I.has(h.a)) put(h.x,h.y,pad-2); }); return b; }
const ids=S=>S.atoms.map(a=>a.id);
function svgOf(S,o={}){ if(!S.atoms.length) return ""; const b=box(S,ids(S),18), w=b.x1-b.x0, h=b.y1-b.y0, k=Math.min(o.k||1,(o.w||1e9)/w,(o.h||1e9)/h); return `<svg viewBox="${F(b.x0)} ${F(b.y0)} ${F(w)} ${F(h)}" width="${F(w*k)}" height="${F(h*k)}" role="img" aria-label="${o.label||(S.skel?"Skeletal formula":"Structural formula")}">${draw(S)}</svg>`; }

/* ---------- neat positions for a whole molecule ---------- */
function crowd(S,G){ let m=1e9; const A=G.map(i=>at(S,i)).filter(a=>a.el!=="H"); A.forEach((a,i)=>A.slice(i+1).forEach(b=>{ m=Math.min(m,dist(a,b)); })); return m; }
function tidy(S,G){ const c0=mid(box(S,G)), hs=G.filter(i=>at(S,i).el==="H"&&bondsOf(S,i).length&&G.length>1), keepH=hs.map(i=>[i,mate(bondsOf(S,i)[0],i)]).filter(([,p])=>at(S,p).el!=="H"), hset=new Set(keepH.map(x=>x[0])), heavy=G.filter(i=>!hset.has(i));
  const off=keepH.map(([i])=>at(S,i)), offB=S.bonds.filter(b=>hset.has(b.a)||hset.has(b.b)); S.atoms=S.atoms.filter(a=>!hset.has(a.id)); S.bonds=S.bonds.filter(b=>!offB.includes(b));
  const T={skel:S.skel,hm:0,n:S.n,atoms:heavy.map(i=>at(S,i)),bonds:S.bonds.filter(b=>heavy.includes(b.a))}; place(T);
  S.atoms.push(...off); const by=new Map(); keepH.forEach(([i,p])=>by.set(p,(by.get(p)||[]).concat(i))); by.forEach((L,p)=>{ const a=at(S,p), D=hDirs(S,a,L.length); L.forEach((i,j)=>{ Object.assign(at(S,i),step(S,a,D[j]??j*90,ARM)); }); }); S.bonds.push(...offB);
  const c1=mid(box(S,G)); shift(S,G,c0.x-c1.x,c0.y-c1.y); }
const mid=b=>({x:(b.x0+b.x1)/2,y:(b.y0+b.y1)/2});
function place(T){ if(T.atoms.length<2) return; const R=rings(T), idx=new Map(T.atoms.map((a,i)=>[a.id,i]));
  if(!R.length&&T.atoms.some(a=>a.el==="C")){ try{ const m=O.mol(T.atoms,T.bonds.map(b=>({a:idx.get(b.a),b:idx.get(b.b),o:b.o}))), P=(T.skel?O.layoutSkel(m):O.layoutGrid(m,true)).pos, ok=T.atoms.every((a,i)=>P[i]&&isFinite(P[i][0]+P[i][1]));
      if(ok){ const L=T.skel?52:60; T.atoms.forEach((a,i)=>{ a.x=P[i][0]*L; a.y=P[i][1]*L*(T.skel?1:70/60/1.3); }); if(crowd(T,ids(T))>(T.skel?34:50)) return; } }catch(e){} }
  /* rings, or a very branched molecule: build it up atom by atom, always into the most open space */
  const all=T.atoms.slice(), B=T.bonds.slice(), done=new Set(); T.atoms=[]; T.bonds=[]; const nb=i=>B.filter(b=>b.a===i||b.b===i), get=i=>all.find(a=>a.id===i);
  const settle=(i,p)=>{ const a=get(i); a.x=p.x; a.y=p.y; if(!done.has(i)){ done.add(i); T.atoms.push(a); } nb(i).forEach(b=>{ if(done.has(mate(b,i))&&!T.bonds.includes(b)) T.bonds.push(b); }); };
  const ringPoly=(r,c,t0,dir)=>{ const n=r.length, Q=radius(T,n); r.forEach((i,k)=>{ if(!done.has(i)) settle(i,{x:c.x+Q*Math.cos((t0+dir*360/n*k)*RAD),y:c.y+Q*Math.sin((t0+dir*360/n*k)*RAD)}); }); };
  const todo=new Set(R); const rest=()=>{ let go=true; while(go){ go=false; for(const r of todo){ const on=r.filter(i=>done.has(i)); if(on.length===r.length){ todo.delete(r); go=true; break; } if(on.length<2) continue;
        const n=r.length; let k=r.findIndex((i,j)=>done.has(i)&&!done.has(r[(j+1)%n])); const q=r.slice(k).concat(r.slice(0,k)); /* q[0] placed, then the missing ones, then a placed one */ let e=q.findIndex((i,j)=>j>0&&done.has(i)); const a=get(q[0]), z=get(q[e]), miss=q.slice(1,e), L=dist(a,z)||1, m={x:(a.x+z.x)/2,y:(a.y+z.y)/2}; let nx=-(z.y-a.y)/L, ny=(z.x-a.x)/L;
        const load=v=>T.atoms.reduce((s,p)=>{ const d=(p.x-m.x)*nx*v+(p.y-m.y)*ny*v; return p===a||p===z||d<3?s:s+1/(20+dist(p,m)); },0); const v=load(1)<=load(-1)?1:-1;
        if(on.length===2&&e===n-1){ const Q=L/2/Math.sin(Math.PI/n), h=Q*Math.cos(Math.PI/n), c={x:m.x+nx*h*v,y:m.y+ny*h*v}, t0=ang(c,a), d=adiff(t0+360/n,ang(c,z))<8?-1:1; miss.forEach((i,j)=>settle(i,{x:c.x+Q*Math.cos((t0+d*360/n*(j+1))*RAD),y:c.y+Q*Math.sin((t0+d*360/n*(j+1))*RAD)})); }
        else miss.forEach((i,j)=>{ const f=(j+1)/(miss.length+1), b=Math.sin(f*Math.PI)*(24+18*miss.length)*v; settle(i,{x:a.x+(z.x-a.x)*f+nx*b,y:a.y+(z.y-a.y)*f+ny*b}); });
        todo.delete(r); go=true; break; } } };
  const share=r=>R.filter(q=>q!==r&&q.filter(i=>r.includes(i)).length>1).length; const first=R.slice().sort((x,y)=>share(y)-share(x))[0]; if(first){ ringPoly(first,{x:0,y:0},first.length===4?-135:-90,1); rest(); } else settle(all.find(a=>nb(a.id).length===1).id,{x:0,y:0});
  const size=(i,from)=>{ const s=new Set([from,i]), st=[i]; while(st.length){ const u=st.pop(); nb(u).forEach(b=>{ const v=mate(b,u); if(!s.has(v)){ s.add(v); st.push(v); } }); } return s.size; };
  const q=T.atoms.map(a=>a.id); while(q.length){ const i=q.shift(), a=get(i); nb(i).filter(b=>!done.has(mate(b,i))).sort((x,y)=>size(mate(y,i),i)-size(mate(x,i),i)).forEach(b=>{ const j=mate(b,i); if(done.has(j)) return; const t=room4(T,a,b.o), p=step(T,a,t), r=[...todo].filter(r=>r.includes(j)).sort((x,y)=>share(y)-share(x))[0]; const n0=new Set(done);
      if(r&&!r.some(k=>done.has(k))){ const k=r.indexOf(j), rr=r.slice(k).concat(r.slice(0,k)); settle(j,p); ringPoly(rr,step(T,p,t,radius(T,r.length)),t+180,1); rest(); } else settle(j,p); done.forEach(k=>{ if(!n0.has(k)) q.push(k); }); });
    /* a ring that hangs on one atom (spiro) */ const r=[...todo].find(r=>r.includes(i)&&r.filter(k=>done.has(k)).length===1); if(r){ const n0=new Set(done), k=r.indexOf(i), t=open(T,a)[0]; ringPoly(r.slice(k).concat(r.slice(0,k)),step(T,a,t,radius(T,r.length)),t+180,1); rest(); done.forEach(k=>{ if(!n0.has(k)) q.push(k); }); } }
  T.atoms.sort((x,y)=>x.id-y.id); }
/* the open direction with the most space ahead of it */
function room4(T,a,o){ const L=open(T,a,o), f=t=>{ let m=0; [1,1.9].forEach((k,i)=>{ const p=step(T,a,t,len(T,t)*k); m+=Math.min(i?70:60,...T.atoms.filter(b=>b!==a).map(b=>dist(p,b)))/(i+1); }); return m; }; return L.map((t,i)=>[f(t)-i*3,t]).sort((x,y)=>y[0]-x[0]).map(x=>x[1])[0]??0; }

/* ---------- to and from the organic engine of the site ---------- */
function fromMol(x,skel,hm){ const m=O.from(x), S=empty(skel,hm); m.atoms.forEach(a=>add(S,a.el,{x:0,y:0})); m.bonds.forEach(b=>S.bonds.push({a:b.a+1,b:b.b+1,o:b.o})); groups(S).forEach(g=>tidy(S,g)); if(hm&&!skel) S.atoms.slice().forEach(a=>{ if(a.el!=="H") fillH(S,a); }); return S; }
function toMol(S,G){ const A=S.atoms.filter(a=>a.el!=="H"&&(!G||G.includes(a.id))), k=new Map(A.map((a,i)=>[a.id,i])); return A.length?O.mol(A.map(a=>({el:a.el})),S.bonds.filter(b=>k.has(b.a)&&k.has(b.b)).map(b=>({a:k.get(b.a),b:k.get(b.b),o:b.o}))):null; }
/* are two molecules the same? The two ways to draw the double bonds of a benzene ring count as one */
function same(m,n){ if(m.atoms.length!==n.atoms.length||m.bonds.length!==n.bonds.length||O.formula(m,false)!==O.formula(n,false)) return false; const X=[m,n].map(q=>{ const S={atoms:q.atoms.map(a=>({id:a.i,el:a.el})),bonds:q.bonds.map(b=>Object.assign({},b))}, R=rings(S), inR=new Set(R.flat()); const db=i=>S.bonds.some(b=>b.o===2&&(b.a===i&&inR.has(b.b)||b.b===i&&inR.has(b.a)));
      const ar=R.filter(r=>r.length===6&&r.every(db)); S.bonds.forEach(b=>{ if(ar.some(r=>r.includes(b.a)&&r.includes(b.b))) b.o=1.5; }); let c=S.atoms.map(a=>a.el+q.atoms[a.id].h*0); for(let k=0;k<8;k++) c=c.map((x,i)=>hash(x+"|"+bondsOf(S,i).map(b=>b.o+c[mate(b,i)]).sort().join())); return {S,c}; });
  const [A,B]=X; if(A.c.slice().sort().join()!==B.c.slice().sort().join()) return false; const map=[], usedB=new Set(), order=[]; const seen=new Set(); A.S.atoms.forEach(a=>{ if(seen.has(a.id)) return; const st=[a.id]; seen.add(a.id); while(st.length){ const u=st.shift(); order.push(u); bondsOf(A.S,u).forEach(b=>{ const v=mate(b,u); if(!seen.has(v)){ seen.add(v); st.push(v); } }); } }); let n0=0;
  const go=k=>{ if(k===order.length) return true; if(++n0>20000) return true; const i=order[k]; for(let j=0;j<B.c.length;j++){ if(usedB.has(j)||A.c[i]!==B.c[j]) continue; if(bondsOf(A.S,i).some(b=>{ const v=map[mate(b,i)]; if(v==null) return false; const e=between(B.S,j,v); return !e||e.o!==b.o; })) continue; map[i]=j; usedB.add(j); if(go(k+1)) return true; map[i]=undefined; usedB.delete(j); } return false; }; return go(0); }
function hash(s){ let h=5381; for(let i=0;i<s.length;i++) h=(h*33^s.charCodeAt(i))>>>0; return h.toString(36); }
/* molecules students may know by another name */
const KNOWN=[["aspirin","CC(=O)OC1=CC=CC=C1C(=O)O"],["ibuprofen","CC(C)CC1=CC=C(C=C1)C(C)C(=O)O"],["acetaminophen","CC(=O)NC1=CC=C(C=C1)O"],["caffeine","CN1C=NC2=C1C(=O)N(C(=O)N2C)C"],["vanillin","COC1=C(C=CC(=C1)C=O)O"],["glucose","C(C1C(C(C(C(O1)O)O)O)O)O"],["cholesterol","CC(C)CCCC(C)C1CCC2C1(CCC3C2CC=C4C3(CCC(C4)O)C)C"],["menthol","CC1CCC(C(C1)O)C(C)C"],["limonene","CC1=CCC(CC1)C(=C)C"],["nicotine","CN1CCCC1C2=CN=CC=C2"],["dopamine","NCCC1=CC(=C(C=C1)O)O"],["citric acid","C(C(=O)O)C(CC(=O)O)(C(=O)O)O"],["lactic acid","CC(O)C(=O)O"],["glycine","NCC(=O)O"],["alanine","CC(N)C(=O)O"],["urea","NC(=O)N"],["glycerol","OCC(O)CO"],["ethylene glycol","OCCO"],["naphthalene","C1=CC=C2C=CC=CC2=C1"],["anthracene","C1=CC=C2C=C3C=CC=CC3=CC2=C1"],["benzene","C1=CC=CC=C1"],["toluene","CC1=CC=CC=C1"],["phenol","OC1=CC=CC=C1"],["aniline","NC1=CC=CC=C1"],["styrene","C=CC1=CC=CC=C1"],["benzoic acid","OC(=O)C1=CC=CC=C1"],["benzaldehyde","O=CC1=CC=CC=C1"],["cinnamaldehyde","O=CC=CC1=CC=CC=C1"],["salicylic acid","OC(=O)C1=CC=CC=C1O"],["acetone","CC(=O)C"],["formaldehyde","C=O"],["formic acid","OC=O"],["acetic acid","CC(=O)O"],["ethylene","C=C"],["acetylene","C#C"],["chloroform","ClC(Cl)Cl"],["isopropyl alcohol","CC(O)C"]]; let KM=null;
function known(m){ KM=KM||KNOWN.map(([n,s])=>[n,O.parse(s)]); const k=KM.find(([,q])=>same(m,q)); return k?k[0]:null; }
/* The site's name for a molecule, kept only when the name accounts for every atom that was drawn. Otherwise null */
const ketene=m=>m.atoms.some((a,i)=>a.el==="C"&&m.adj[i].some(e=>e.o===2&&m.atoms[e.n].el==="O")&&m.adj[i].some(e=>e.o===2&&m.atoms[e.n].el==="C"));
/* the condensed formula, left out where it would hide a double bond */
function condensed(m){ const bb=O.rings(m).length?null:O.backbone(m), ok=!!bb&&m.bonds.every(b=>b.o===1||m.atoms[b.a].el==="O"||m.atoms[b.b].el==="O"||Math.abs(bb.indexOf(b.a)-bb.indexOf(b.b))===1&&bb.includes(b.a)&&bb.includes(b.b)&&m.atoms[b.a].el==="C"&&m.atoms[b.b].el==="C"); return ok&&!ketene(m)?O.condensed(m):null; }
/* small molecules that the naming rules do not cover */
const SMALL=[["carbon dioxide","O=C=O"],["carbonic acid","OC(=O)O"],["water","O"],["ammonia","N"],["hydrogen peroxide","OO"],["oxygen","O=O"],["nitrogen","N#N"],["hydrogen fluoride","F"],["hydrogen chloride","Cl"],["hydrogen bromide","Br"],["hydrogen iodide","I"],["chlorine","ClCl"],["bromine","BrBr"],["fluorine","FF"],["iodine","II"]]; let SM=null;
function small(m){ SM=SM||SMALL.map(([n,x])=>[n,O.parse(x)]); const k=SM.find(([,q])=>same(m,q)); return k?k[0]:null; }
/* one group on a ring with one double bond needs a number: 3-methylcyclohexene. The double bond is C1=C2 */
function ringNumber(m,nm){ const R=O.rings(m); if(R.length!==1||O.isAromatic(m,R[0])||!/^[a-z(].+cyclo[a-z]+ene$/.test(nm)) return nm; const r=R[0], n=r.length, d=r.map((u,i)=>O.bo(m,u,r[(i+1)%n])===2?i:-1).filter(i=>i>=0), g=r.findIndex(u=>m.adj[u].some(e=>!r.includes(e.n))); if(d.length!==1||g<0) return nm; return Math.min((g-d[0]+n)%n,(d[0]+1-g+n)%n)+1+"-"+nm; }
function named(m){ const sm=small(m); if(sm) return sm; const nm=O.name(m); if(!nm||ketene(m)) return null; const c=countName(nm), f=O.count(m); return c&&Object.keys(Object.assign({},c,f)).every(k=>(c[k]||0)===(f[k]||0))?ringNumber(m,nm).replace(/^1-([a-z]+ethene)$/,"$1").replace(/^1-ethen-1-ol$/,"ethenol"):null; }
function countName(nm){ const c={C:0,H:0}, put=(el,n)=>{ c[el]=(c[el]||0)+n; }, MU={di:2,tri:3,tetra:4,penta:5,hexa:6}, X={fluoro:"F",chloro:"Cl",bromo:"Br",iodo:"I"}, ST=O.PRE.slice(1).map((p,i)=>[p,i+1]); let bad=false;
  const ether=/ ether$/.test(nm), s0=nm.replace(/ ether$/,""); /* one substituent: n carbons with one bond open */
  const subs=(t,k)=>{ while(t&&!bad){ t=t.replace(/^[\d,N\- ]+/,""); if(!t) return; let n=k, m=t.match(/^(di|tri|tetra|penta|hexa)(?=\(|fluoro|chloro|bromo|iodo|hydroxy|oxo|amino|meth|eth|prop|but|pent|hex|hept|oct|non|dec)/); if(m&&!/^(pent|hex)[^a]/.test(t)){ n*=MU[m[1]]; t=t.slice(m[1].length); }
      if(t[0]==="("){ let d=0, i=0; for(;i<t.length;i++){ if(t[i]==="(") d++; if(t[i]===")"&&!--d) break; } subs(t.slice(1,i),n); t=t.slice(i+1); continue; }
      if((m=t.match(/^(fluoro|chloro|bromo|iodo)/))){ put(X[m[1]],n); put("H",-n); } else if((m=t.match(/^hydroxy/))) put("O",n); else if((m=t.match(/^oxo/))){ put("O",n); put("H",-2*n); } else if((m=t.match(/^amino/))){ put("N",n); put("H",n); }
      else if((m=t.match(/^(meth|eth|prop|but|pent|hex|hept|oct|non|dec)(yl|oxy)/))){ const q=ST.find(x=>x[0]===m[1])[1]; put("C",n*q); put("H",2*n*q); if(m[2]==="oxy") put("O",n); } else { bad=true; return; } t=t.slice(m[0].length); } };
  if(ether){ const k=/^di/.test(s0)?2:1; put("O",1); put("H",2); if(k===2) subs(s0.slice(2),2); else s0.split(/ (?=\(|[a-z])/).forEach(x=>subs(x,1)); return bad?null:c; }
  let head=s0; if(/oate$/.test(head)){ const i=head.indexOf(" "); subs(head.slice(0,i),1); head=head.slice(i+1); }
  if(/phenol$/.test(head)){ c.C+=6; c.H+=6; put("O",1); subs(head.replace(/phenol$/,""),1); return bad?null:c; } if(/benzene$/.test(head)){ c.C+=6; c.H+=6; subs(head.replace(/benzene$/,""),1); return bad?null:c; }
  const M=head.match(/(cyclo)?(meth|eth|prop|but|pent|hex|hept|oct|non|dec)(?!yl|oxy)(a?[\d,\-]*(?:an|di|tri|en|yn|a)[a-z\d,\- ]*)$/); if(!M) return null; const n=ST.find(x=>x[0]===M[2])[1]; c.C+=n; c.H+=2*n+2-(M[1]?2:0); let t=M[3].replace(/[\d,\-]/g,""), k=x=>MU[x]||1, m;
  if((m=t.match(/(di)?(oic acid|oate|amide|amine|al|one|ol)$|(tri|di|tetra)(ol|one|amine)$/))){ const w=m[2]||m[4], q=k(m[1]||m[3]); if(w==="oic acid"||w==="oate"){ put("O",2*q); c.H-=2*q; } else if(w==="amide"){ put("O",q); put("N",q); c.H-=q; } else if(w==="amine"){ put("N",q); c.H+=q; } else { put("O",q); if(w!=="ol") c.H-=2*q; } t=t.slice(0,-m[0].length); }
  const e=t.match(/(di|tri|tetra)?en/), y=t.match(/(di|tri|tetra)?yn/); if(e) c.H-=2*k(e[1]); if(y) c.H-=4*k(y[1]); subs(head.slice(0,M.index),1); return bad?null:c; }
O.figure=(x,o={})=>svgOf(fromMol(x,o.style==="skel",false),o); O.sameMolecule=(a,b)=>same(O.from(a),O.from(b)); O.commonName=x=>known(O.from(x)); O.BOARD={named,countName,fromMol,toMol,tidy,open,draw,svgOf,rings,crowd,hydro,groups,box,KNOWN};

/* ---------- the board ---------- */
const IC={undo:'<path d="M8 5 4 9l4 4"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',redo:'<path d="m16 5 4 4-4 4"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',bin:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',box:'<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M11 4h2M11 20h2M4 11v2M20 11v2"/>',save:'<path d="M12 3v12M7 10l5 5 5-5M4 17v3h16v-3"/>',move:'<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',turn:'<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 3v5h-5"/>',tidy:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16v5M16.5 18.5h5"/>'};
const ib=(k,t)=>`<button type="button" data-tok class="ldb-ib${k==="move"?" mv":""}" data-act="${k}" aria-label="${t}" title="${t}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg></button>`;
const poly=(n,ar)=>{ const p=[...Array(n)].map((_,i)=>{ const t=((n===4?-135:-90)+360/n*i)*RAD; return [18+14*Math.cos(t),18+14*Math.sin(t)+(n===3?2.5:0)]; }); let s=`<path d="M${p.map(q=>q.map(F).join(" ")).join("L")}Z" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`; if(ar) for(let i=0;i<6;i+=2){ const k=(q,o)=>{ const x=18+(q[0]-18)*.72, y=18+(q[1]-18)*.72, X=18+(o[0]-18)*.72, Y=18+(o[1]-18)*.72; return [x+(X-x)*.1,y+(Y-y)*.1]; }, a=k(p[i],p[i+1]), b=k(p[i+1],p[i]); s+=`<path d="M${a.map(F).join(" ")}L${b.map(F).join(" ")}" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`; } return `<svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">${s}</svg>`; };
const PC={r3:["Ring of 3 carbons",poly(3)],r4:["Ring of 4 carbons",poly(4)],r5:["Ring of 5 carbons",poly(5)],r6:["Ring of 6 carbons",poly(6)],bz:["Benzene ring",poly(6,1)],
  OH:["OH group","OH"],CO:["Carbon double bonded to oxygen","C=O"],COOH:["COOH group","COOH"],COO:["COOC group","COOC"],NH2:["NH2 group","NH<sub>2</sub>"],CONH2:["CONH2 group","CONH<sub>2</sub>"]};
const GN={acid:"organic acid",ester:"ester",amide:"amide",ald:"aldehyde",ketone:"ketone",alcohol:"alcohol",amine:"amine",ether:"ether",halide:"halide"};

O.Builder=function(host,o={}){
  const mode=o.mode||"free", free=mode==="free", start=o.style||"struct", pal0=o.palette||["C","H","O","N","F","Cl","Br","I"], pal=start==="skel"&&!free&&!o.quiz?pal0.filter(e=>e!=="H"):pal0.includes("H")?pal0:pal0.slice(0,1).concat("H",pal0.slice(1));
  const hasRing=(o.targets||[]).some(t=>/\d/.test(typeof t.smi==="string"?t.smi:"")), rs=o.pieces!==false&&(free||hasRing||o.pieces), fg=o.pieces!==false&&(free||o.pieces);
  const tile=(k,n,h,c="")=>`<button type="button" data-tok class="ldb-tile ${c}" data-p="${k}" aria-label="${n}" title="${n}">${h}</button>`;
  const before=host.previousElementSibling; if(before&&before.classList.contains("ob-task")) before.innerHTML=before.innerHTML.replace("on the grid","on the board");
  const quiz=mode==="target"&&!!o.quiz, isFree=()=>free||quiz&&cur==="free"; let mem=null; if(quiz){ try{ mem=JSON.parse(localStorage.getItem(o.quiz)); }catch(e){} if(!mem||!Array.isArray(mem.list)||!mem.list.length) mem={list:o.targets}; o.targets=mem.list; ["d","ok","t","w"].forEach(k=>mem[k]=mem[k]||{}); }
  host.innerHTML=`<div class="lab-b ob">${o.how?`<p class="how">${o.how}</p>`:""}<div class="ldb orb">${quiz?`<nav class="ldb-nav" aria-label="Molecules" data-r="nav"></nav>`:""}<div class="ldb-q" data-r="top"${free?" hidden":""}><p data-r="task"></p><span class="orb-btns" data-r="btns"></span></div>
   <div class="ldb-main${rs||fg?"":" few"}"><div class="ldb-tray"><div class="orb-els" data-r="els">${pal.map(e=>tile(e,cap(NAME[e])+": "+VAL[e]+" bond"+(VAL[e]>1?"s":""),`<b style="color:${colorOf(e)}">${e}</b><small>${VAL[e]} bond${VAL[e]>1?"s":""}</small>`)).join("")}</div>
    ${rs?`<div class="orb-rings">${["r3","r4","r5","r6","bz"].map(k=>tile(k,PC[k][0],PC[k][1])).join("")}</div>`:""}${fg?`<div class="orb-fg">${["OH","CO","COOH","COO","NH2","CONH2"].map(k=>tile(k,PC[k][0],PC[k][1])).join("")}</div>`:""}</div>
   <div class="ldb-board"><div class="orb-view" data-r="view">${free||quiz?`<div class="seg" role="group" aria-label="How the molecule is drawn"><button type="button" data-v="struct">Structural</button><button type="button" data-v="skel">Skeletal</button></div>`:""}<label class="chk"><input type="checkbox" data-r="hm"> Add hydrogens for me</label></div>
    <svg class="ldb-svg" tabindex="0" role="application" aria-label="Drawing board"></svg><div class="ldb-pill" hidden></div><div class="ldb-ring" role="menu" aria-label="Quick menu" hidden></div><div class="ldb-bar"><div class="ldb-foot" role="status" aria-live="polite"></div><div class="ldb-tools">${ib("box","Select with a box")}${ib("tidy","Straighten the drawing")}${ib("undo","Undo")}${ib("redo","Redo")}${ib("bin","Clear the board")}${ib("save","Save drawing")}</div></div></div></div>
   <div class="orb-read" data-r="read"></div>${o.examples?`<div class="orb-ex"><span>Open a molecule:</span>${o.examples.map(([n],i)=>`<button type="button" class="btn ghost sm" data-x="${i}">${n}</button>`).join("")}</div>`:""}<div class="ldb-model" data-r="model" hidden></div><div class="ldb-saved" hidden></div><div class="orb-found" data-r="found" hidden></div></div></div>`;
  const root=host.querySelector(".orb"), q$=q=>root.querySelector(q), $=k=>root.querySelector(`[data-r="${k}"]`), svg=q$(".ldb-svg"), foot=q$(".ldb-foot"), pill=q$(".ldb-pill"), ring=q$(".ldb-ring");
  let S=empty(start==="skel",!!o.hManual), past=[], next=[], U={live:true}, sel=null, armed=null, drag=null, note=null, marks={}, done=false, show=null, touch=!!(window.matchMedia&&matchMedia("(hover:none)").matches);
  let W=700,H=400,K=1;
  const ROOM=66; /* there is always space for one more bond on every side */
  const size=()=>{ const r=svg.getBoundingClientRect(); if(!r.width||drag) return; const b=S.atoms.length?box(S,ids(S),ROOM):{x0:0,x1:0,y0:0,y1:0}, w=Math.max(r.width/(r.width>700?1.2:1),320,b.x1-b.x0,(b.y1-b.y0)*r.width/r.height); K=r.width/w; W=w; H=r.height/K; svg.setAttribute("viewBox",`0 0 ${F(W)} ${F(H)}`); };
  /* keep everything on the board */
  const inside=()=>{ if(!S.atoms.length) return; const b=box(S,ids(S),ROOM), f=(lo,hi,max)=>hi-lo>max?(max-lo-hi)/2:lo<0?-lo:hi>max?max-hi:0; shift(S,ids(S),f(b.x0,b.x1,W),f(b.y0,b.y1,H)); };
  const center=()=>{ size(); const b=box(S,ids(S)), c=mid(b); if(S.atoms.length) shift(S,ids(S),W/2-c.x,H/2-c.y); };
  /* molecules move out of the way of the one that is being drawn (G) */
  function apart(G){ G=G.filter(i=>at(S,i)); if(!G.length) return; const own=group(S,G[0]); if(own.length>2&&packed(own)) tidy(S,own); const hold=groups(S).find(g=>g.some(i=>G.includes(i)))||G; for(let k=0;k<6;k++){ let hit=false; const L=groups(S), fix=L.find(g=>g.includes(hold[0])), O2=[fix,...L.filter(g=>g!==fix)]; O2.forEach((g,i)=>O2.slice(i+1).forEach(h=>{ const a=box(S,g,12), b=box(S,h,12), ox=Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0), oy=Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0); if(ox<=0||oy<=0) return; hit=true; if(ox<oy) shift(S,h,(b.x0+b.x1>=a.x0+a.x1?1:-1)*(ox+4),0); else shift(S,h,0,(b.y0+b.y1>=a.y0+a.y1?1:-1)*(oy+4)); })); if(!hit) break; } }
  /* is part of the molecule on top of another part? Then the drawing is straightened */
  const packed=g=>{ const A=g.map(i=>at(S,i)); return A.some((a,i)=>A.slice(i+1).some(b=>dist(a,b)<(a.el==="H"||b.el==="H"?17:27))); };
  const topOf=()=>svg.getBoundingClientRect().top-svg.parentNode.getBoundingClientRect().top;
  const pt=e=>{ const r=svg.getBoundingClientRect(); return {x:(e.clientX-r.left)/K,y:(e.clientY-r.top)/K}; }, over=e=>{ const r=svg.getBoundingClientRect(); return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom; };
  const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  function save(b){ past.push(b); if(past.length>120) past.shift(); next=[]; marks={}; show=null; done=quiz&&!!mem.ok[cur]; }
  function edit(f){ if(!drag) note=null; const b=clone(S); f(); if(!eq(b,S)){ size(); inside(); save(b); render(); fire(); } else render(); }
  const fire=()=>{ if(o.onChange) o.onChange(api.mol()); };
  const say=(c,t)=>{ note={c,t}; }, grade=(ok,t)=>say(ok?"good":"bad",AS.FB?AS.FB.words(ok,t):t);
  const full=a=>`This ${NAME[a.el]} atom already has ${used(S,a)} bond${used(S,a)>1?"s":""}. ${cap(NAME[a.el])} forms ${VAL[a.el]}.`;
  function help(){ if(armed==="box") return "Drag a box around the atoms you want to move."; if(!S.atoms.length){ const w=`Drag ${quiz&&rs?"a ring or an atom":"carbon"} onto the board to start`; return w+(touch?".":", or right-click for a quick menu."); }
    if(sel&&sel.k==="set") return "Drag the box to move everything in it."; if(sel) return `${touch?"Tap":"Click"} a tile to join it to this ${NAME[at(S,sel.id).el]}. ${loose(at(S,sel.id))?"Drag the atom to move it.":"Drag from the atom to draw a chain."}`;
    if(target&&target.all&&S.bonds.length&&S.atoms.every(a=>a.el!=="H"||bondsOf(S,a.id).length)) return "Draw every product. Then press Check."; if(S.atoms.length>1&&groups(S).length>1){ const a=S.atoms.find(a=>!bondsOf(S,a.id).length); if(a) return `Drag the single ${NAME[a.el]} close to another atom to join them.`; return `There are ${groups(S).length} separate pieces. Drag from an atom in one to an atom in another to join them.`; }
    if(!S.bonds.length) return "Drag from the atom to draw a bond. Drag farther for a longer chain."; if(S.bonds.every(b=>b.o===1)&&S.bonds.length<4) return (touch?"Tap":"Click")+" a bond to make it double or triple. Drop an element on an atom to change it.";
    return "Drag a bond to move the molecule. Drag it off the board to remove it."; }
  function render(){ if(sel&&sel.k==="set"){ sel.ids=sel.ids.filter(i=>at(S,i)); if(!sel.ids.length) sel=null; } if(sel&&sel.k==="atom"&&!at(S,sel.id)) sel=null; if(U.atom!=null&&!at(S,U.atom)) U.atom=null;
    U.sel=sel&&sel.k==="atom"?sel.id:null; U.set=sel&&sel.k==="set"&&!U.box?box(S,sel.ids,20):null; U.marks=marks; U.show=show; size(); svg.innerHTML=draw(S,U); svg.classList.toggle("armed",!!armed);
    foot.parentNode.className="ldb-bar"+(note?" "+(window.AS&&AS.FB?AS.FB.tone(note.c,note.t):note.c):""); const t=note?note.t:help(); if(foot.innerHTML!==t) foot.innerHTML=t;
    const none=!S.atoms.length, B=k=>q$(`.ldb-tools [data-act="${k}"]`); ["box","tidy","bin","save"].forEach(k=>B(k).disabled=none); B("undo").disabled=!past.length; B("redo").disabled=!next.length; B("box").classList.toggle("on",armed==="box"); B("box").setAttribute("aria-pressed",armed==="box");
    root.querySelectorAll("[data-v]").forEach(b=>b.setAttribute("aria-pressed",String((b.dataset.v==="skel")===S.skel))); $("hm").checked=!S.hm; $("hm").closest("label").hidden=S.skel; const fr=isFree(), sg=q$(".orb-view .seg"); if(sg) sg.hidden=!fr; $("view").hidden=!fr&&S.skel; const ht=q$('[data-p="H"]'); if(ht){ ht.disabled=S.skel; ht.hidden=!free&&!fr&&S.skel; } pillAt(); if(!drag){ readout(); keepWork(); } }
  const endOf=i=>bondsOf(S,i).length===1;
  function pillAt(){ if(!sel||!sel.pill||drag){ pill.hidden=true; return; } const set=sel.k==="set", g=set?sel.ids:group(S,sel.id), b=box(S,g,16), k=set?"set":g.length>1?"mol":"one", kk=k+(!set&&endOf(sel.id)?"1":""); if(pill.dataset.k!==kk){ pill.dataset.k=kk; pill.innerHTML=ib("move",kk==="mol1"?"Move this atom (drag)":"Move (drag)")+(k==="mol"?ib("turn","Turn (drag to turn freely)"):"")+ib("copy","Copy")+ib("bin",set?"Remove":"Remove this atom"); }
    pill.hidden=false; const w=pill.offsetWidth, h=pill.offsetHeight, top=topOf(), bw=W*K, bh=H*K, a=set?null:at(S,sel.id), X=x=>Math.max(6,Math.min(bw-w-6,x)), Y=y=>Math.max(6,Math.min(bh-h-6,y)), c=mid(b);
    const P=[[X(c.x*K-w/2),b.y1*K+10],[X(c.x*K-w/2),b.y0*K-h-10],[b.x1*K+10,Y(c.y*K-h/2)],[b.x0*K-w-10,Y(c.y*K-h/2)]]; for(let x=6;x<=bw-w-6;x+=40) for(let y=6;y<=bh-h-6;y+=30) P.push([x,y]); const A=S.atoms.map(q=>({x:q.x*K,y:q.y*K})).concat(hydro(S).H.map(q=>({x:q.x*K,y:q.y*K})));
    const bad=([x,y],i)=>x<4||y<4||x+w>bw-4||y+h>bh-4?1e6:A.filter(q=>q.x>x-16&&q.x<x+w+16&&q.y>y-16&&q.y<y+h+16).length*1000+(a?Math.hypot(x+w/2-a.x*K,y+h/2-a.y*K):Math.hypot(x+w/2-c.x*K,y+h/2-c.y*K))+(i<4?-60:0); const best=P.map((p,i)=>[bad(p,i),p]).sort((p,q)=>p[0]-q[0])[0][1]; pill.style.left=best[0]+"px"; pill.style.top=best[1]+top+"px"; }

  function hit(p){ const m=touch?8:0; for(const b of S.bonds){ const a=at(S,b.a), z=at(S,b.b), L2=(z.x-a.x)**2+(z.y-a.y)**2, t=((p.x-a.x)*(z.x-a.x)+(p.y-a.y)*(z.y-a.y))/L2; if(t>.28&&t<.72&&segDist(p,a,z)<13+m) return {k:"bond",b}; }
    const a=S.atoms.map(a=>[dist(p,a),a]).sort((x,y)=>x[0]-y[0])[0]; return a&&a[0]<20+m?{k:"atom",a:a[1]}:{k:""}; }
  const near=(p,r,f=()=>1)=>S.atoms.filter(a=>f(a)).map(a=>[dist(p,a),a]).filter(x=>x[0]<r).sort((x,y)=>x[0]-y[0]).map(x=>x[1])[0];
  /* join two atoms that are both on the board */
  function link(a,b){ if(a===b) return false; const e=between(S,a.id,b.id); if(e) return cycle(e); const f=room(S,a)<1?a:room(S,b)<1?b:null; if(f){ say("bad",full(f)); marks={[f.id]:"bad"}; return false; } const g=group(S,b.id); if(g.includes(a.id)){ join(S,a,b); const L=dist(a,b); if(L>len(S,0)*1.35||L<len(S,0)*.7) tidy(S,g); return true; }
    /* two molecules: the smaller one moves over */ const ga=group(S,a.id); if(g.length>ga.length) return link(b,a); let best=null; const S0=clone(S); open(S,a).slice(0,4).forEach((t,i)=>{ (S.skel?[0,60,-60,120,-120,180]:[0,90,-90,180]).forEach(r=>{ const T=clone(S0), A=at(T,a.id), B=at(T,b.id); spin(T,g,{x:B.x,y:B.y},r); const p=step(T,A,t,b.el==="H"||a.el==="H"?ARM:0); shift(T,g,p.x-B.x,p.y-B.y); const back=norm(t+180); const own=bondsOf(T,b.id).map(e=>ang(B,at(T,mate(e,b.id)))); let sc=Math.min(80,...g.flatMap(x=>ga.filter(y=>!(x===b.id&&y===a.id)).map(y=>dist(at(T,x),at(T,y))))); const want=T.skel?110:88; own.forEach(u=>{ if(adiff(u,back)<want) sc-=want-adiff(u,back); }); sc-=i*2+Math.abs(r)/60; if(!best||sc>best.sc) best={sc,T}; }); });
    S.atoms=best.T.atoms; S.bonds=best.T.bonds; join(S,at(S,a.id),at(S,b.id)); return true; }
  function cycle(e){ const a=at(S,e.a), z=at(S,e.b), fits=k=>used(S,a)-e.o+k<=VAL[a.el]&&used(S,z)-e.o+k<=VAL[z.el]; let n=e.o%3+1; while(n!==e.o&&!fits(n)) n=n%3+1; if(n===e.o){ if(a.el==="H"||z.el==="H"||VAL[a.el]===1||VAL[z.el]===1) say("bad",`${cap(NAME[VAL[a.el]===1?a.el:z.el])} forms only 1 bond, so this bond stays single.`); else { const f=fits2(a,e)?z:a; say("bad",`A double bond needs a free bond on both atoms, and this ${NAME[f.el]} already has ${used(S,f)}. ${S.atoms.some(q=>q.el==="H")?"Remove a hydrogen first.":""}`); } return false; }
    e.o=n; if(S.skel) [a,z].forEach(bendAt); return true; }
  const fits2=(a,e)=>used(S,a)-e.o+2<=VAL[a.el];
  /* in a skeletal formula the bonds beside a triple bond are straight, and the others make a zigzag */
  function bendAt(a){ const B=bondsOf(S,a.id); if(B.length!==2) return; const [p,q]=B.map(b=>at(S,mate(b,a.id))), gp=group(S,p.id,B[0]), gq=group(S,q.id,B[1]); if(gp.includes(q.id)) return; const want=B.some(b=>b.o===3)||B.every(b=>b.o===2)?180:120, now=norm(ang(a,q)-ang(a,p)), cur=now>180?360-now:now; if(Math.abs(cur-want)<4) return; const goal=now>180?360-want:want, small=gq.filter(i=>i!==a.id).length<=gp.filter(i=>i!==a.id).length; const keep=clone(S.atoms), run=g=>{ spin(S,small?gq.filter(i=>i!==a.id):gp.filter(i=>i!==a.id),a,small?g-now:now-g); return crowd(S,group(S,a.id)); };
    if(run(goal)<30&&want!==180){ S.atoms.forEach((x,i)=>{ x.x=keep[i].x; x.y=keep[i].y; }); run(360-goal); } }
  function change(a,el){ if(a.el===el) return true; if(used(S,a)>VAL[el]){ say("bad",`${cap(NAME[el])} forms only ${VAL[el]} bond${VAL[el]>1?"s":""}, and this atom already has ${used(S,a)}.`); marks={[a.id]:"bad"}; return false; } a.el=el; return true; }
  /* put a tile on the board at p, or join it to atom a. Returns the atom to go on from */
  function put(k,p,a){ const ringN=RINGS[k], el=VAL[k]?k:null;
    if(!a&&p){ const on=near(p,18); if(on){ if(el&&el!=="H"){ return change(on,el)?on:null; } if(FR[k]&&FR[k][0][0]==="C"&&on.el==="C"&&room(S,on)>=FR[k][1].filter(b=>!b[0]).reduce((s,b)=>s+b[2],0)){ frag(S,k,on); return on; } a=on; p=null; }
      if(ringN&&!a){ const h=hit(p); if(h.k==="bond"){ const r=fuse(S,k,h.b,p); if(r){ const g=group(S,h.b.a); if(crowd(S,g)<30) tidy(S,g); return r[0]; } say("bad","Both atoms of the bond need a free bond to share a side with a ring."); } }
      if(!a){ const reach=(ringN?radius(S,ringN):0)+len(S,0)+55, R0=ringN?radius(S,ringN):0; /* the atom whose open spot is closest to the pointer */ const c=S.atoms.filter(x=>x.el!=="H"&&room(S,x)>0&&dist(p,x)<reach).map(x=>{ const t=aim(S,x,ang(x,p)); return t==null?null:[dist(p,step(S,x,t,len(S,t)+R0))+dist(p,x)/20+adiff(t,ang(x,p))/3,x]; }).filter(Boolean).sort((x,y)=>x[0]-y[0])[0]; if(c) a=c[1]; } }
    if(a){ if(room(S,a)<1){ say("bad",full(a)); marks={[a.id]:"bad"}; return null; } const t=p?aim(S,a,ang(a,p)):open(S,a)[0]; if(t==null){ say("bad",full(a)); return null; }
      if(ringN){ const r=addRing(k,step(S,a,t),t); join(S,a,r[0]); return r[Math.floor(ringN/2)]; } const b=grow(S,a,el||FR[k][0][0],1,t); let last=b; if(!el){ const f=frag(S,k,b); last=f[f.length-1]; } return room(S,last)>0?last:a; }
    if(ringN) return addRing(k,null,null,p)[0]; const b=add(S,el||FR[k][0][0],p); if(!el) frag(S,k,b); return b; }
  /* Dragging a single atom, or an O, N, halogen or H at the end of a molecule, moves it. Close to another atom it joins. Dragging any other atom draws a chain */
  const loose=a=>{ const n=bondsOf(S,a.id).length; return n?n===1&&a.el!=="C":S.atoms.length>1; };
  function carry(id,p){ const a=at(S,id), el=a.el, o=(bondsOf(S,id)[0]||{o:1}).o; remove(S,[id]); const on=near(p,22), n=S.n; if(on&&(on.el==="H"||room(S,on)<1)){ if(on.el!=="H") { say("bad",full(on)); marks={[on.id]:"bad"}; } return null; }
    const x=on?put(el,null,on):put(el,p), b=at(S,n), e=b&&bondsOf(S,n)[0]; if(!x||!b) return null; if(e){ const m=at(S,mate(e,n)); e.o=Math.max(1,Math.min(o,room(S,b)+1,room(S,m)+1)); U.lit=[n]; if(S.skel) bendAt(m); } apart(group(S,n)); return b; }
  function addRing(k,j,t,c){ const n=RINGS[k]; return j?polygon(S,n,step(S,j,t,radius(S,n)),t+180,k==="bz"):polygon(S,n,c,n===4?-135:-90,k==="bz"); }
  function chain(a,p){ const T=ang(a,p), d=dist(a,p), L=S.skel?52*.87:60; /* a carbon appears once the pointer is almost at its place, so a short or shaky drag adds none */ if(d<L*.6) return []; let n=Math.max(1,Math.min(20,Math.floor(d/L+.2))), t=aim(S,a,T); const made=[]; let c=a;
    if(!S.skel||n===1||straight(S,a,1)&&0){ for(let i=0;i<n;i++){ const q=step(S,c,t); if(S.atoms.some(x=>x!==c&&dist(x,q)<26)) break; c=grow(S,c,"C",1,t); made.push(c.id); } return made; }
    const ax=adiff(t+30,T)<adiff(t-30,T)?t+30:t-30, other=norm(2*ax-t); for(let i=0;i<n;i++){ const u=i%2?other:t, q=step(S,c,u); if(S.atoms.some(x=>x!==c&&dist(x,q)<26)) break; c=grow(S,c,"C",1,u); made.push(c.id); } return made; }

  /* ---- pointer: every move starts again from the drawing as it was, so what students see is what they get ---- */
  function go(e,d){ drag=Object.assign({x:e.clientX,y:e.clientY,S0:clone(S),sel0:sel,on:false},d); drag.id=e.pointerId; window.addEventListener("pointermove",move); window.addEventListener("pointerup",up); window.addEventListener("pointercancel",cancel); if(touch&&!drag.tray&&e.target.closest&&e.target.closest(".ldb-svg")) drag.hold=setTimeout(()=>{ if(drag&&!drag.on){ const p=pt({clientX:drag.x,clientY:drag.y}); S=drag.S0; stop(); openRing(p); /* lifting the finger is not a click on the menu */ svg.addEventListener("touchend",e=>e.preventDefault(),{once:true,passive:false}); } },480); }
  const lift=(a,p)=>({k:"atom",a:a.id,ids:[a.id],dx:a.x-p.x,dy:a.y-p.y});
  function stop(){ window.removeEventListener("pointermove",move); window.removeEventListener("pointerup",up); window.removeEventListener("pointercancel",cancel); if(drag){ clearTimeout(drag.hold); if(drag.g) drag.g.remove(); } U.lit=null; U.box=null; U.rub=null; drag=null; }
  function cancel(){ S=drag.S0; stop(); render(); }
  function move(e){ if(!drag||e.pointerId!==drag.id) return; const D=drag; if(!D.on&&Math.hypot(e.clientX-D.x,e.clientY-D.y)<6) return; if(!D.on){ D.on=true; armed=null; } if(e.preventDefault) e.preventDefault(); note=null; marks={}; const p=pt(e), inB=over(e); S=clone(D.S0); sel=D.sel0; U.atom=U.bond=null; U.lit=null; D.out=false; let g=false;
    if(D.k==="piece"){ if(inB){ const n=S.atoms.length, r=put(D.p,p); if(r){ sel=null; const fresh=S.atoms.slice(n).map(a=>a.id); if(!fresh.length) U.lit=[r.id]; apart(group(S,r.id)); D.last=r.id; } else { g=true; D.last=null; } } else { g=true; D.last=null; } }
    else if(D.k==="chain"){ const a=at(S,D.a), b=near(p,20,x=>x!==a); sel=null; if(b){ link(a,b); U.lit=note?null:[D.a,b.id]; } else if(room(S,a)<1){ say("bad",full(a)); marks={[a.id]:"bad"}; } else if(dist(p,a)>20){ const m=chain(a,p); if(m.length) say("",`Adding ${m.length} carbon${m.length>1?"s":""}. Drag back to the atom to cancel.`); D.last=m[m.length-1]; } apart(group(S,D.a)); }
    else if(D.k==="atom"){ sel=null; if(inB){ if(!carry(D.a,{x:p.x+D.dx,y:p.y+D.dy})) S=clone(D.S0); } else { D.out=true; remove(S,D.ids); say("","Let go to remove this atom."); } }
    else if(D.k==="mol"){ sel=null; if(inB){ shift(S,D.ids,p.x-D.px,p.y-D.py); apart(D.ids); } else { D.out=true; shift(S,D.ids,p.x-D.px,p.y-D.py); } }
    else if(D.k==="set"){ const q=D.q.ids; if(inB) shift(S,q,p.x-D.px,p.y-D.py); else D.out=true; sel=D.q; }
    else if(D.k==="turn"){ spin(S,D.ids,D.c,Math.round((ang(D.c,p)-D.a0)/15)*15); apart(D.ids); }
    else if(D.k==="box"){ const b=U.box={x0:Math.min(D.px,p.x),y0:Math.min(D.py,p.y),x1:Math.max(D.px,p.x),y1:Math.max(D.py,p.y)}; const L=S.atoms.filter(a=>a.x>b.x0&&a.x<b.x1&&a.y>b.y0&&a.y<b.y1).map(a=>a.id); U.lit=L; sel=L.length?{k:"set",ids:L,pill:true}:null; }
    if(D.g){ D.g.style.left=e.clientX+"px"; D.g.style.top=e.clientY+"px"; D.g.style.display=g?"":"none"; } render(); }
  function up(e){ if(!drag||e.pointerId!==drag.id) return; const D=drag; if(!D.on){ stop(); if(D.click) D.click(e); else render(); return; }
    if(D.out){ S=clone(D.S0); remove(S,D.k==="set"?D.q.ids:D.ids); sel=null; } if((D.k==="chain"||D.k==="atom")&&note&&note.c==="") note=null; stop(); size(); inside(); if(!eq(D.S0,S)){ const n=note; save(D.S0); note=n; render(); fire(); } else render(); }
  function hover(e){ U.atom=U.bond=null; if(e.pointerType==="touch"||!over(e)) return; const p=pt(e), h=hit(p); if(h.k==="atom") U.atom=h.a.id; if(h.k==="bond") U.bond={a:h.b.a,b:h.b.b}; svg.style.cursor=armed?"":U.set&&p.x>U.set.x0&&p.x<U.set.x1&&p.y>U.set.y0&&p.y<U.set.y1?"grab":h.k==="atom"?(loose(h.a)?"grab":"crosshair"):h.k==="bond"?"pointer":""; }
  svg.addEventListener("touchstart",e=>{ touch=true; if(armed||sel&&sel.k==="set"||hit(pt(e.touches[0])).k) e.preventDefault(); },{passive:false});
  /* with words on the page selected, the browser would start its own drag of them and stop ours */
  ["mousedown","dragstart"].forEach(t=>host.querySelector(".ldb-board").addEventListener(t,e=>e.preventDefault()));
  svg.addEventListener("pointerdown",e=>{ if(e.button||e.ctrlKey||drag) return; touch=e.pointerType==="touch"; svg.style.outline="none"; svg.focus({preventScroll:true}); const p=pt(e), h=hit(p); if(note&&note.c==="bad"){ note=null; marks={}; }
    if(armed==="box"){ sel=null; return go(e,{k:"box",px:p.x,py:p.y,click:()=>{ armed=null; render(); }}); }
    if(sel&&sel.k==="set"){ const b=box(S,sel.ids,20); if(p.x>=b.x0&&p.x<=b.x1&&p.y>=b.y0&&p.y<=b.y1) return go(e,{k:"set",q:sel,px:p.x,py:p.y,click:()=>{ sel=null; render(); }}); }
    if(h.k==="atom") return go(e,{...(loose(h.a)?lift(h.a,p):{k:"chain",a:h.a.id}),click:()=>{ sel=sel&&sel.id===h.a.id?null:{k:"atom",id:h.a.id,pill:true}; render(); }});
    if(h.k==="bond") return go(e,{k:"mol",ids:group(S,h.b.a),px:p.x,py:p.y,click:()=>{ sel=null; edit(()=>cycle(between(S,h.b.a,h.b.b))); }});
    sel=null; render(); go(e,touch?{k:"none"}:{k:"box",px:p.x,py:p.y}); });
  svg.addEventListener("pointermove",e=>{ if(drag) return; const a=U.atom, b=U.bond; hover(e); if(a!==U.atom||JSON.stringify(b)!==JSON.stringify(U.bond)) render(); });
  svg.addEventListener("pointerleave",()=>{ if(!drag&&(U.atom!=null||U.bond)){ U.atom=U.bond=null; render(); } });

  /* ---- quick menu: right-click, or press and hold ---- */
  const RO=["C","H","O","N","F","Cl","Br","I"].filter(e=>pal.includes(e)), RI=(rs?["r6","bz"]:[]).concat(fg?["OH","COOH","NH2","CO"]:[]); let spotAt=null;
  function openRing(p){ const h=hit(p); spotAt={p,h}; armed=null; note=null; sel=h.k==="atom"?{k:"atom",id:h.a.id}:null; render(); const out=RO.filter(e=>!(e==="H"&&S.skel)); const b=(k,i,n,r,html,name,c="")=>{ const t=(-90+360*i/n)*RAD; return `<button type="button" data-tok role="menuitem" data-p="${k}" aria-label="${name}" title="${name}" class="pc${c}" style="left:${F(Math.cos(t)*r)}px;top:${F(Math.sin(t)*r)}px">${html}</button>`; }, thing=h.k;
    ring.innerHTML=(h.k==="bond"?[]:out).map((e,i,L)=>b(e,i,L.length,RI.length?109:82,`<span style="color:${colorOf(e)}">${e}</span>`,cap(NAME[e]))).join("")+(h.k==="bond"?RI.filter(k=>RINGS[k]):RI).map((k,i,L)=>b(k,i,L.length,60,RINGS[k]?PC[k][1]:`<span class="s">${PC[k][1]}</span>`,PC[k][0],RINGS[k]?"":" wd")).join("")+`<button type="button" data-tok role="menuitem" data-p="${thing?"bin":"x"}" class="mid" style="left:0;top:0${thing?"":";color:#a3b5bc"}" aria-label="${thing?"Remove":"Nothing to remove here"}" title="${thing?"Remove":"Nothing to remove here"}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC.bin}</svg></button>`;
    ring.hidden=false; const m=134, w=W*K, hh=H*K; ring.style.left=Math.max(Math.min(m,w/2),Math.min(w-m,p.x*K))+"px"; ring.style.top=topOf()+Math.max(m,Math.min(hh-m,p.y*K))+"px"; }
  const closeRing=()=>{ if(!ring.hidden){ ring.hidden=true; ring.innerHTML=""; } };
  ring.addEventListener("click",e=>{ const b=e.target.closest("[data-p]"); if(!b) return; const k=b.dataset.p, {p,h}=spotAt; closeRing(); sel=null; if(k==="x"){ render(); return; }
    edit(()=>{ if(k==="bin"){ if(h.k==="atom") remove(S,[h.a.id]); else S.bonds=S.bonds.filter(x=>!(x.a===h.b.a&&x.b===h.b.b)); groups(S).slice(0,1).forEach(apart); return; } let r; if(h.k==="atom"&&VAL[k]&&k!=="H") r=change(at(S,h.a.id),k); else if(h.k==="atom") r=put(k,null,at(S,h.a.id)); else r=put(k,p); if(r&&r.id) apart(group(S,r.id)); }); });
  ring.addEventListener("contextmenu",e=>e.preventDefault());
  svg.addEventListener("contextmenu",e=>{ e.preventDefault(); if(drag||!ring.hidden) return; openRing(e.clientX||e.clientY?pt(e):{x:W/2,y:H/2}); });
  document.addEventListener("pointerdown",e=>{ if(!ring.hidden&&!ring.contains(e.target)) closeRing(); },true);

  /* tray: drag a tile, or click it to join it to the atom that is selected */
  root.querySelectorAll(".ldb-tray [data-p]").forEach(b=>{ const k=b.dataset.p; const press=()=>{ edit(()=>{ let a=sel&&sel.k==="atom"?at(S,sel.id):null; if(!a&&S.atoms.length===1) a=S.atoms[0]; const r=put(k,a?null:spot(k),a); if(r){ apart(group(S,r.id)); sel={k:"atom",id:r.id}; } }); };
    b.addEventListener("pointerdown",e=>{ if(e.button||drag||b.disabled) return; e.preventDefault(); touch=e.pointerType==="touch"; const g=document.createElement("div"); g.className="ldb-ghost"; g.innerHTML=VAL[k]?`<span style="color:${colorOf(k)}">${k}</span>`:PC[k][1]; g.style.display="none"; document.body.appendChild(g); note=null; go(e,{k:"piece",p:k,tray:1,g,click:press}); }); b.addEventListener("click",e=>{ if(e.detail===0) press(); }); });
  function spot(){ if(!S.atoms.length) return {x:W/2,y:H/2}; let best={x:W/2,y:H/2}, bd=-1e9; for(let x=60;x<=W-60;x+=24) for(let y=60;y<=H-60;y+=24){ const d=Math.min(150,...S.atoms.map(a=>dist(a,{x,y})))-Math.hypot(x-W/2,y-H/2)/8; if(d>bd){ bd=d; best={x,y}; } } return best; }

  function act(k,inPill){ if(k==="undo"||k==="redo"){ const [A,B]=k==="undo"?[past,next]:[next,past]; if(!A.length) return; B.push(clone(S)); S=A.pop(); sel=null; note=null; marks={}; show=null; done=quiz&&!!mem.ok[cur]; render(); fire(); return; }
    if(k==="box"){ armed=armed==="box"?null:"box"; sel=null; note=null; render(); return; } if(k==="tidy"){ sel=null; edit(()=>{ groups(S).forEach(g=>{ tidy(S,g); apart(g); }); }); return; } if(k==="bin"&&!inPill){ edit(()=>{ S=Object.assign(empty(S.skel,S.hm),{n:S.n}); sel=null; }); return; } if(!sel) return;
    const g=sel.k==="set"?sel.ids:group(S,sel.id); if(k==="bin") edit(()=>{ remove(S,sel.k==="set"?g:[sel.id]); sel=null; const L=groups(S); if(L.length) apart(L[0]); });
    if(k==="turn") edit(()=>{ spin(S,g,mid(box(S,g)),S.skel?60:90); apart(g); });
    if(k==="copy") edit(()=>{ const M={}, b=box(S,g); g.forEach(i=>{ const a=at(S,i); M[i]=add(S,a.el,a).id; }); S.bonds.slice().forEach(x=>{ if(M[x.a]&&M[x.b]) S.bonds.push({a:M[x.a],b:M[x.b],o:x.o}); }); const N=Object.values(M), w=b.x1-b.x0, h=b.y1-b.y0; const right=b.x1+w+20<W||W-b.x1>H-b.y1; shift(S,N,right?w+20:0,right?0:h+20); sel={k:"set",ids:N,pill:true}; apart(N); }); }
  DOT.saver(q$('[data-act="save"]'),q$(".ldb-saved"),{svg:()=>svgOf(S),get:()=>clone(S),open:s=>{ closeRing(); edit(()=>{ const f=S.skel; S=clone(s); if(!free&&S.skel!==f) S=fromMol(toMol(S)||[],f,false); sel=null; center(); }); },thumb:s=>svgOf(s,{w:120,h:64}),key:"organic-saved-drawings",book:"organic",name:"organic-molecule",say:(c,t)=>{ say(c,t); render(); }});
  q$(".ldb-tools").addEventListener("click",e=>{ const b=e.target.closest("[data-act]"); if(b&&b.dataset.act!=="save") act(b.dataset.act); });
  pill.addEventListener("click",e=>{ const b=e.target.closest("[data-act]"); if(b&&b.dataset.act!=="move"&&!(b.dataset.act==="turn"&&e.detail)) act(b.dataset.act,true); });
  pill.addEventListener("pointerdown",e=>{ if(!sel) return; const t=e.target.closest('[data-act="turn"]'), p=pt(e); if(t){ e.preventDefault(); const g=group(S,sel.id), c=mid(box(S,g)); go(e,{k:"turn",ids:g,c,a0:ang(c,p),click:()=>act("turn",true)}); return; } if(!e.target.closest(".mv")) return; e.preventDefault(); go(e,sel.k==="set"?{k:"set",q:sel,px:p.x,py:p.y}:endOf(sel.id)?lift(at(S,sel.id),p):{k:"mol",ids:group(S,sel.id),px:p.x,py:p.y}); });
  svg.addEventListener("keydown",e=>{ const z=(e.ctrlKey||e.metaKey)&&e.key.toLowerCase(); if(z==="z"||z==="y"){ e.preventDefault(); act(z==="y"||e.shiftKey?"redo":"undo"); return; } if(z==="a"&&S.atoms.length){ e.preventDefault(); sel={k:"set",ids:ids(S),pill:true}; render(); return; } if(z) return; if(e.key==="Escape"){ if(drag){ cancel(); return; } closeRing(); armed=null; sel=null; render(); return; }
    const id=sel&&sel.k==="atom"?sel.id:U.atom; if((e.key==="Delete"||e.key==="Backspace")&&(sel||id!=null)){ e.preventDefault(); if(!sel) sel={k:"atom",id}; act("bin",true); return; }
    const el={c:"C",o:"O",n:"N",f:"F",l:"Cl",b:"Br",i:"I"}[e.key.toLowerCase()]; if(el&&id!=null&&pal.includes(el)){ e.preventDefault(); edit(()=>change(at(S,id),el)); return; }
    if(/^Arrow/.test(e.key)&&S.atoms.length){ e.preventDefault(); const a=sel&&sel.k==="atom"?at(S,sel.id):null, t={ArrowRight:0,ArrowDown:90,ArrowLeft:180,ArrowUp:270}[e.key], b=a?S.atoms.filter(q=>q!==a&&adiff(ang(a,q),t)<60).sort((x,y)=>dist(a,x)-dist(a,y))[0]:S.atoms[0]; if(b){ sel={k:"atom",id:b.id,pill:true}; render(); } } });
  /* structural or skeletal, and who draws the hydrogens */
  root.querySelectorAll("[data-v]").forEach(b=>b.addEventListener("click",()=>{ const k=b.dataset.v==="skel"; if(k===S.skel) return; sel=null; edit(()=>view(k)); }));
  function view(k){ if(k) remove(S,S.atoms.filter(a=>a.el==="H"&&bondsOf(S,a.id).some(b=>at(S,mate(b,a.id)).el!=="H")).map(a=>a.id)); S.skel=k; const L=groups(S); L.forEach(g=>tidy(S,g)); if(!k&&S.hm) S.atoms.slice().forEach(a=>{ if(a.el!=="H") fillH(S,a); }); L.forEach(g=>apart(g)); }
  $("hm").addEventListener("change",e=>{ const on=e.target.checked; edit(()=>{ S.hm=!on; if(on) remove(S,S.atoms.filter(a=>a.el==="H"&&bondsOf(S,a.id).length).map(a=>a.id)); }); });
  root.querySelectorAll("[data-x]").forEach(b=>b.addEventListener("click",()=>load(o.examples[+b.dataset.x][1])));

  /* ---------- reading the drawing ---------- */
  function analyze(){ const heavy=S.atoms.filter(a=>a.el!=="H"), errs=[]; S.atoms.forEach(h=>{ if(h.el!=="H") return; const nb=bondsOf(S,h.id); if(!nb.length) errs.push({id:h.id,t:"This hydrogen is not bonded to anything."}); else if(at(S,mate(nb[0],h.id)).el==="H") errs.push({id:h.id,t:"Hydrogen atoms bond to the carbon chain, not to each other."}); });
    let miss=false; heavy.forEach(a=>{ const u=used(S,a); if(S.hm&&!S.skel&&u<VAL[a.el]){ miss=true; errs.push({id:a.id,t:`This ${NAME[a.el]} has only ${u} bond${u===1?"":"s"}. ${cap(NAME[a.el])} forms ${VAL[a.el]}: add ${VAL[a.el]-u} more (hydrogen or another bond).`}); } });
    const conn=groups(S).length<2; if(!conn) errs.push({id:null,t:"Some atoms are not connected to the rest. Every atom must be joined into one molecule."}); return {m:heavy.length&&!miss&&conn?toMol(S):null,errs,heavy}; }
  const TYPE={alkane:"alkane (saturated)",alkene:"alkene (unsaturated)",alkyne:"alkyne (unsaturated)",aromatic:"aromatic hydrocarbon"};
  function readout(){ const R=$("read"), showName=quiz?cur==="free":free&&o.showName!==false, cell=(t,v)=>`<div><small>${t}</small><b>${v}</b></div>`; if(!S.atoms.length){ R.innerHTML=showName?cell("Name","—")+cell("Molecular formula","—"):cell("Molecular formula","—"); return; }
    const miss=S.hm&&!S.skel&&S.atoms.some(a=>a.el!=="H"&&room(S,a)>0); let L=groups(S).filter(g=>g.some(i=>at(S,i).el!=="H")); const many=L.length>1; if(sel&&sel.k==="atom") L=L.filter(g=>g.includes(sel.id)); let h="";
    L.slice(0,4).forEach(g=>{ const m=toMol(S,g); if(!m) return; const f=miss?"—":O.formula(m); if(!showName){ h+=cell("Molecular formula",f); return; } if(miss){ h+=cell("Name","—")+cell("Molecular formula","—")+`<p>${analyze().errs[0].t}</p>`; return; }
      const nm=named(m), tiny=!!small(m), also=known(m), cn=tiny?"":condensed(m), G=tiny?[]:O.groups(m).filter(x=>x.t!=="amine"||m.adj[x.atoms[1]].every(e=>e.o===1)), c=O.classify(m), A=S.atoms.filter(a=>a.el!=="H"&&g.includes(a.id)), by={}; G.forEach(x=>{ (by[x.t]=by[x.t]||[]).push(x.atoms.map(i=>A[i]&&A[i].id)); });
      h+=`<div class="orb-mol">`+cell("Name",nm?nm+(also&&also!==nm?` <i>(${also})</i>`:""):also||"<i>Too complex to name here</i>")+cell("Molecular formula",nm==="ammonia"?"NH<sub>3</sub>":f)+(cn&&cn.replace(/<[^>]*>/g,"").length<30?cell("Condensed formula",cn):"")+(G.length?`<div><small>Functional groups</small><span class="orb-gs">${Object.entries(by).map(([t,x])=>`<button type="button" class="orb-g" data-g="${x.flat().join()}" aria-pressed="${!!show&&show.join()===x.flat().join()}">${GN[t]}${x.length>1?" × "+x.length:""}</button>`).join("")}</span></div>`:tiny||!O.count(m).C?"":cell("Type",TYPE[c]||c))+`</div>`; });
    if(!h) h=cell("Molecular formula","—"); if(!showName&&many&&!(target&&target.all)) h=cell("Molecular formula","—"); R.innerHTML=h; }
  $("read").addEventListener("click",e=>{ const b=e.target.closest("[data-g]"); if(!b) return; const L=b.dataset.g.split(",").map(Number); show=show&&show.join()===L.join()?null:L; render(); });
  function load(x){ sel=null; edit(()=>{ const f=S.skel, h=S.hm; S=fromMol(x,f,h); center(); }); }
  const api={mol:()=>analyze().m,load,setTarget,check,reset:()=>{ sel=null; note=null; edit(()=>{ S=Object.assign(empty(S.skel,S.hm),{n:S.n}); }); },get:()=>clone(S),set:s=>{ S=clone(s); render(); },screen:p=>{ const r=svg.getBoundingClientRect(); return {x:r.left+p.x*K,y:r.top+p.y*K}; },root};

  /* ---------- games: draw a named molecule, or find every isomer ---------- */
  let target=null, misses=0, missSig=null, ti=0, ansBtn=null; const found=[], btns=$("btns"), mk=(t,c,f)=>{ const b=AS.h("button",{type:"button",class:c},t); b.addEventListener("click",f); btns.appendChild(b); return b; };
  function setTarget(t){ target=Object.assign({},t); misses=0; missSig=null; done=false; marks={}; note=null; target.m=O.from(t.smi); target.name=t.name||O.name(target.m); if(ansBtn) ansBtn.hidden=true; if(quiz){ misses=mem.t[cur]||0; missSig=mem.w[cur]||null; done=!!mem.ok[cur]; } $("top").hidden=false; $("task").innerHTML=t.prompt?t.prompt:`Draw <b>${target.name}</b>`+(t.show==="formula"?` (${O.formula(target.m)})`:"")+(t.show==="condensed"?`: ${O.condensed(target.m)}`:"")+"."; render(); }
  /* a set of molecules: numbers, Free draw, and the drawing of each one, all saved in the browser */
  let cur=quiz?mem.at??0:0, kept=""; if(quiz&&cur!=="free"&&!o.targets[cur]) cur=0;
  let quiet=false, hist={}; function store(){ if(quiet) return; try{ localStorage.setItem(o.quiz,JSON.stringify(mem)); }catch(e){} }
  function keepWork(){ if(!quiz||!kept) return; const j=JSON.stringify(S); if(j===kept) return; kept=j; mem.d[cur]=clone(S); store(); }  /* a molecule that was right once keeps its credit, whatever happens to the drawing later */
  function nav(){ const all=o.targets.every((_,i)=>mem.ok[i]), more=all&&o.more; $("nav").innerHTML=o.targets.map((_,i)=>`<button type="button" data-tok data-i="${i}" class="${mem.ok[i]?"done":""}" aria-current="${cur===i}" aria-label="Molecule ${i+1}${mem.ok[i]?", correct":""}">${i+1}</button>`).join("")+(more?`<button type="button" data-tok class="more" data-i="more">New set</button>`:"")+`<button type="button" data-tok class="free" data-i="free" aria-current="${cur==="free"}" aria-label="Free draw">Free<span> draw</span></button>`; }
  /* after three different wrong drawings, a correct one appears below. The student's own drawing stays */
  function model(){ const m=$("model"); if(cur==="free"||!target||misses<3){ m.hidden=true; return; } m.innerHTML=`<b>One correct drawing</b>${(target.all||[[target.smi,target.name]]).map(([x,n])=>svgOf(fromMol(x,S.skel,!!target.all&&!S.skel),{label:"A correct drawing of "+n})).join('<b aria-hidden="true">+</b>')}`; m.classList.toggle("many",!!target.all); m.hidden=false; }
  function go2(i){ hist[cur]=[past,next]; cur=mem.at=i; kept=""; sel=armed=null; [past,next]=hist[i]||[[],[]]; S=mem.d[i]?clone(mem.d[i]):empty(start==="skel",!!o.hManual); if(i==="free"){ target=null; misses=0; done=false; marks={}; note=null; show=null; $("top").hidden=false; $("task").innerHTML="Draw any molecule."; } else setTarget(o.targets[i]); size(); inside(); nav(); model(); render(); kept=JSON.stringify(S); store(); }
  function longest(m){ const cs=new Set(m.atoms.filter(a=>a.el==="C").map(a=>a.i)); let best=0; cs.forEach(i=>{ const D=new Map([[i,1]]), st=[i]; while(st.length){ const u=st.shift(); m.adj[u].forEach(e=>{ if(cs.has(e.n)&&!D.has(e.n)){ D.set(e.n,D.get(u)+1); st.push(e.n); } }); } best=Math.max(best,...D.values()); }); return best; }
  const an=s=>(/^[aeiou]/.test(s)?"an ":"a ")+s;
  /* what is different between two isomers of the same kind: the rings, the two sides of the O, the N, or the chain */
  function where(m,tm,a,b,tn){ const cs=n=>`${n} carbon${n===1?"":"s"}`, R=O.rings(m).map(r=>r.length).sort(), T=O.rings(tm).map(r=>r.length).sort(), t=O.classify(tm), side=(q,from,o)=>{ const seen=new Set([o]); let n=0; (function f(u){ if(seen.has(u)) return; seen.add(u); if(q.atoms[u].el==="C") n++; q.adj[u].forEach(e=>f(e.n)); })(from); return n; };
    if(R.join()!==T.join()){ if(!T.length) return `Your molecule has a ring, but ${tn} does not.`; if(!R.length) return `Your molecule has no ring, but ${tn} has one.`; return R.length===1&&T.length===1?`Your ring has ${cs(R[0])}, but ${tn} has ${cs(T[0])} in its ring.`:`The rings are different from the rings in ${tn}.`; }
    if(t==="ester"||t==="ether"){ const S2=q=>{ const g=O.groups(q).find(x=>x.t===t), n=q.adj[g.o].map(e=>e.n); if(t==="ether") return n.map(x=>side(q,x,g.o)).sort(); return [side(q,n.find(x=>x!==g.c),g.o),side(q,g.c,g.o)]; }, x=S2(m), y=S2(tm);
      if(x.join()===y.join()) return "Each side of the O has the right number of carbons, so check how the carbons are arranged."; if(t==="ether") return `The two sides of your O have ${x[0]} and ${cs(x[1])}, but ${tn} needs ${y[0]} and ${y[1]}.`;
      return `The first word of the name is the group on the single-bonded O. It has ${cs(y[0])}, but yours has ${x[0]}.`; }
    if(t==="amine"){ const k=q=>q.adj[q.atoms.findIndex(z=>z.el==="N")].length, x=k(m), y=k(tm); if(x!==y) return `Your nitrogen is bonded to ${cs(x)}, but in ${tn} it is bonded to ${y}.`; }
    if(T.length) return "The ring is right, so look at what is attached to it"+(/\d/.test(tn)?" and at the numbers in the name.":".");
    if(a!==b) return `Its longest carbon chain has ${cs(a)}, but ${tn} needs a longest chain of ${b} (${O.PRE[b]}-).`;
    return /\d/.test(tn)?"The longest chain is right, so look at the numbers in the name. Count from the end of the chain that gives the lowest numbers.":"The longest chain is right, so check where the other atoms are attached."; }
  function diagnose(m,tm){ const f1=O.count(m), f2=O.count(tm), out=[], tn=target.name; if((f1.C||0)!==(f2.C||0)) out.push(`Your molecule has ${f1.C||0} carbon atom${f1.C===1?"":"s"}, but ${tn} has ${f2.C}.${O.rings(tm).length||misses<2||/ester|ether/.test(O.classify(tm))?"":` The prefix “${O.PRE[longest(tm)]}-” names the longest chain.`}`);
    const c1=O.classify(m), c2=O.classify(tm); if(c1!==c2) out.push(`You drew ${an(O.CLASSNAME[c1]||c1)}, but ${tn} is ${an(O.CLASSNAME[c2]||c2)}. ${c2==="halide"?"Look for fluoro-, chloro-, bromo- or iodo- in the name.":"Check the ending of the name."}`);
    for(const el of ["O","N","F","Cl","Br","I"]) if((f1[el]||0)!==(f2[el]||0)) out.push(`Your molecule has ${f1[el]||0} ${NAME[el]} atom${f1[el]===1?"":"s"}, but the name calls for ${f2[el]||0}.`);
    if(!out.length&&(f1.H||0)!==(f2.H||0)) out.push("The atoms are right, but the multiple bonds are different. Check whether each carbon–carbon bond should be single, double or triple.");
    if(!out.length){ const nm=named(m), a=longest(m), b=longest(tm); out.push((nm?`You drew <b>${nm}</b>, an isomer of ${tn}. `:"The atoms are right, but they are connected differently. ")+where(m,tm,a,b,tn)); } return out; }
  /* every product of a reaction: each molecule on the board is compared with the ones that are still missing */
  function checkAll(){ const L=groups(S).filter(g=>g.some(i=>at(S,i).el!=="H")).map(g=>({g,m:toMol(S,g)})), need=target.all.map(([x,n])=>({m:O.from(x),n})), wrong=[]; L.forEach(x=>{ const j=need.findIndex(y=>same(x.m,y.m)); if(j<0) wrong.push(x); else { need.splice(j,1); x.g.forEach(i=>marks[i]="good"); } });
    if(!wrong.length&&!need.length){ const first=!done; done=true; grade(1,o.explain?o.explain(target):`These are ${target.all.map(x=>x[1]).join(" and ")}.`); if(quiz){ mem.ok[cur]=1; store(); nav(); } render(); if(first&&o.onWin) o.onWin(); return true; }
    const sig=L.map(x=>O.formula(x.m,false)+":"+x.m.bonds.map(b=>[x.m.atoms[b.a].el,x.m.atoms[b.b].el].sort().join("")+x.m.adj[b.a].length*x.m.adj[b.b].length).sort()).sort().join("|"), again=missSig===sig; missSig=sig; if(!again){ misses++; if(quiz){ mem.t[cur]=misses; mem.w[cur]=sig; store(); } }
    if(wrong.length){ wrong[0].g.forEach(i=>marks[i]="bad"); grade(0,target.all.some(([x])=>same(wrong[0].m,O.from(x)))?"You drew this product twice. Draw each product once.":o.hint?o.hint(target,wrong[0].m):diagnose(wrong[0].m,target.m)[0]); } else say("warn",AS.FB?`Not yet. ${L.length>1?"These products are":"This product is"} right, but ${need.length>1?need.length+" more products form":"one more product forms"}. ${o.missing?o.missing(target,need[0].n):""}`:"One more product forms."); if(quiz) model(); render(); if(!again&&wrong.length&&o.onLose) o.onLose(); return false; }
  function check(){ let {m,errs}=analyze(); if(target&&target.all) errs=errs.filter(e=>e.id); marks={}; show=null; sel=null; if(!S.atoms.length){ grade(0,"Draw a molecule first."); render(); return false; }
    if(errs.length){ /* one mistake at a time */ const E=errs.filter(e=>e.t===errs[0].t); E.forEach(e=>{ if(e.id) marks[e.id]="bad"; }); grade(0,(E[0].id?`Fix the circled atom${E.length>1?"s":""}. `:"")+E[0].t); render(); return false; }
    if(target&&target.all) return checkAll(); if(mode==="collect") return collect(m); if(!target){ if(quiz){ const nm=named(m)||known(m); S.atoms.forEach(a=>marks[a.id]="good"); say("good",nm?`This is ${nm}.`:"Every atom has the right number of bonds."); render(); } return true; }
    if(same(m,target.m)){ const first=!done; S.atoms.forEach(a=>marks[a.id]="good"); done=true; grade(1,`This is ${target.name}${o.explain?". "+o.explain(target):""}.`); if(quiz){ mem.ok[cur]=1; store(); nav(); } render(); if(first&&o.onWin) o.onWin(); return true; }
    const again=!!missSig&&!!missSig.atoms&&same(m,missSig); missSig=m; if(!again){ misses++; if(quiz){ mem.t[cur]=misses; mem.w[cur]=m; store(); } }  /* the same wrong molecule counts once, even when it is moved or drawn again */
    grade(0,diagnose(m,target.m)[0]); if(quiz) model(); else if(misses>=3){ if(!ansBtn) ansBtn=mk("Show the answer","btn ghost sm",()=>{ const mm=target.m; load(mm); done=true; S.atoms.forEach(a=>marks[a.id]="good"); say("good",`Here is ${target.name}. Compare it with your drawing. Undo brings yours back.`); render(); if(o.onReveal) o.onReveal(); }); ansBtn.hidden=false; } render(); if(!again&&o.onLose) o.onLose(); return false; }
  function collect(m){ const want=o.collect.formula, bad=t=>{ grade(0,t); render(); return false; }; if(O.formula(m,false)!==want) return bad(`This molecule is ${O.formula(m)}. Every isomer must have the formula ${want.replace(/(\d+)/g,"<sub>$1</sub>")}: the same atoms in a new arrangement.`);
    const nm=Object.keys(o.collect.smiles).find(k=>same(m,O.parse(o.collect.smiles[k]))); if(!nm) return bad("That arrangement is not one of the isomers in this set."+(O.rings(m).length?" Keep the atoms in an open chain.":" Try another arrangement."));
    if(found.includes(nm)) return bad(`You already found <b>${nm}</b>. Flipping, bending or turning a chain does not make a new molecule.`); found.push(nm); S.atoms.forEach(a=>marks[a.id]="good"); paintFound(); grade(1,`New isomer: ${nm}.`+(found.length===o.collect.total?` That is all ${o.collect.total}!`:"")); render(); if(o.onWin) o.onWin(nm); return true; }
  function paintFound(){ const E=$("found"); E.hidden=false; E.innerHTML=`<b>Isomers found: ${found.length} of ${o.collect.total}</b>`+(found.length?`<div>${found.map(n=>`<figure>${svgOf(fromMol(o.collect.smiles[n],S.skel),{w:190,h:120,k:.7})}<figcaption>${n}</figcaption></figure>`).join("")}</div>`:""); }
  if(quiz){ const b=mk("Check","ldb-check",check); b.dataset.tok=""; $("nav").addEventListener("click",e=>{ const b=e.target.closest("[data-i]"); if(!b) return; const k=b.dataset.i; if(k==="more"){ mem={list:o.targets=o.more(),d:{},ok:{},t:{},w:{}}; past=[]; next=[]; go2(0); hist={}; } else go2(k==="free"?k:+k); $("nav").querySelector("[aria-current=true]").focus({preventScroll:true}); }); }
  else if(!free) mk("Check","btn",check);
  if(mode==="target"&&!quiz&&(o.targets||[]).length){ mk("Next","btn ghost sm",()=>{ o.onNext&&o.onNext(); ti=(ti+1)%o.targets.length; api.reset(); past=[]; setTarget(o.targets[ti]); }); setTarget(o.targets[0]); }
  if(mode==="collect"){ $("task").innerHTML=o.collect.prompt; paintFound(); mk("New drawing","btn ghost sm",()=>{ api.reset(); }); }
  /* the same page open in two tabs: work from the other tab shows up here, so neither tab writes over the other */
  if(quiz) window.addEventListener("storage",e=>{ if(e.key!==o.quiz||!e.newValue||drag) return; let x=null; try{ x=JSON.parse(e.newValue); }catch(_){} if(!x||!Array.isArray(x.list)||!x.list.length) return; ["d","ok","t","w"].forEach(k=>x[k]=x[k]||{}); mem=x; o.targets=x.list; past=[]; next=[]; quiet=true; go2(cur==="free"||x.list[cur]?cur:0); quiet=false; hist={}; });
  size(); if(o.start){ S=fromMol(o.start,S.skel,S.hm); center(); } if(quiz) go2(cur); else render();
  if(window.ResizeObserver){ let w0=svg.getBoundingClientRect().width; new ResizeObserver(()=>{ const w=svg.getBoundingClientRect().width; if(drag||!w||Math.abs(w-w0)<2) return; const first=!w0; w0=w; size(); if(first&&!past.length) center(); else inside(); render(); }).observe(svg); }
  if(quiz&&AS.NEXT) AS.NEXT(host); return api; };

/* a set of molecules to draw from their names. The set and the drawings are kept until every molecule is right and the student asks for a new set */
O.DrawGame=function(host,o={}){ const pool=[].concat(...(o.pools||["alkane"]).map(p=>O.POOLS[p])), pick=()=>{ const L=[...new Set(pool)]; for(let i=L.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [L[i],L[j]]=[L[j],L[i]]; } return L.slice(0,o.n||12).map(s=>({smi:s,show:o.showAs})); };
  return O.Builder(host,{mode:"target",targets:pick(),more:pick,quiz:`organic-${location.pathname.split("/").pop().replace(/\.html$/,"")}-${host.id||"draw"}-${o.style||"struct"}`,style:o.style||"struct",showName:false,hManual:o.hManual,palette:o.palette}); };
})();
