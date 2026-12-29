/* particle-gas.js: close-ups of a gas in a closed container, for the gas law labs. Load after particle-kit.js and particle-bohr.js.

   const g=AS.MODELS.gas("syringe", {w,h,seed})   the volume gets smaller and the pressure goes up (Boyle)          u = 0 to 3: 60, 50, 40, 30 mL
           AS.MODELS.gas("balloon")               the gas is heated and the balloon expands (Charles)                 u = 0 to 2: 240, 300, 360 K
           AS.MODELS.gas("fill")                  helium is added and the balloon expands (Avogadro)                  u = 0 to 2: 0.100, 0.150, 0.200 mol
           AS.MODELS.gas("can")                   the gas is heated in a container that keeps its size (Gay-Lussac)   u = 0 to 2: 300, 450, 600 K

           AS.MODELS.gas("mix")                   O2, then He, are added to N2 in the same can (Dalton)               u = 0 to 2: total 50.0, 80.0, 100. kPa
           AS.MODELS.effuse()                     He and CH4 escape through a small hole (Graham). A plan of its own at the end of this file

   g.svg(u, t)   the picture. t = the clock in seconds. The particles move by themselves while t goes on, so u can stay anywhere.
   g.at(u)       {V, P, T, n}: volume, pressure in kPa, temperature in K, and moles, for a gauge or a graph beside it
   AS.MODELS.bohrView(host, g, {w}) shows it with the Back, Next, Play and Start over buttons.
   Use one plan for each picture on a page, because the plan remembers where its particles are. A phone uses {w:300}.

   The speeds follow the square root of the Kelvin temperature, and collisions are elastic. The number of particles changes only in "fill" and "mix".
   The size of the balloon in the picture follows the square root of the volume, so the picture looks as crowded as the gas is. */
(function(){
"use strict";
const A=window.AS, M=A&&A.MODELS; if(!M||M.gas) return;
const INK="#1b2328", EDGE="#3b332e", HIT="#E8590C", n2=v=>(+v).toFixed(2), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rng=s=>()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; };
/* three significant figures, with the decimal point that shows them: 100. */
const sf=v=>v>=99.95?Math.round(v)+".":v>=9.995?v.toFixed(1):v>=.9995?v.toFixed(2):v.toFixed(3);
const words=(x,y,s,o={})=>`<text x="${n2(x)}" y="${n2(y)}" font-size="${o.fs||15}" font-weight="${o.w||700}" text-anchor="${o.a||"start"}" fill="${o.c||INK}">${s}</text>`;

const C=window.ELC||{};
const LAWS={
 syringe:{n:3,air:true,at:u=>{ const V=60-10*u; return {V,P:6000/V,T:298,n:null}; },
  label:"Molecules of air in a syringe as the plunger is pushed in",
  top:s=>[`Volume: ${sf(s.V)} mL`,`Pressure: ${sf(s.P)} kPa`],
  head:["Volume (mL)","Pressure (kPa)","P × V (kPa·mL)"],row:s=>[sf(s.V),sf(s.P),"6.00 × 10<sup>3</sup>"],
  same:"The temperature and the number of molecules stay the same.",
  start:"The tip of the syringe is closed, so the air cannot get out. The molecules move in straight lines until they hit a wall or one another. Each orange ring marks a hit on a wall. The line behind a molecule is longer when the molecule is faster.",
  go:"The plunger moves in. The molecules have less space.",
  mid:"The molecules move at the same average speed as at the start. They have a shorter distance to travel between hits, so they hit the walls more often than at the start. The pressure is higher than at the start.",
  end:"<b>Boyle’s law:</b> The volume is half of the starting volume, and the pressure is twice as high. P × V stays the same."},
 balloon:{n:2,at:u=>{ const T=240+60*u; return {V:T/100,P:101.3,T,n:null}; },
  label:"Helium atoms in a balloon as the gas is heated",
  top:s=>[`Temperature: ${sf(s.T)} K`,`Volume: ${sf(s.V)} L`],
  head:["Temperature (K)","Volume (L)","V ÷ T (L/K)"],row:s=>[sf(s.T),sf(s.V),(s.V/s.T).toFixed(4)],
  same:"The outside pressure and the number of atoms stay the same.",
  start:"The balloon is cold, 240. K (−33 °C). The helium atoms hit the inside of the balloon. Each orange ring marks a hit. The line behind an atom is longer when the atom is faster.",
  go:"The gas is heated. The atoms move faster and hit harder, and the balloon expands.",
  mid:"The atoms move faster than at the start, so each hit pushes harder on the balloon. The balloon is larger than at the start. It changed size until the pressure inside was equal to the pressure outside again.",
  end:"<b>Charles’s law:</b> The Kelvin temperature is 1.5 times the starting temperature, and so is the volume. V ÷ T stays the same."},
 fill:{n:2,at:u=>{ const n=.1+.05*u; return {V:24.5*n,P:101.3,T:298,n}; },
  label:"Helium atoms in a balloon as more helium is added",
  top:s=>[`Helium: ${s.n.toFixed(3)} mol`,`Volume: ${sf(s.V)} L`],
  head:["Helium (mol)","Volume (L)","V ÷ n (L/mol)"],row:s=>[s.n.toFixed(3),sf(s.V),"24.5"],
  same:"The temperature and the pressure stay the same.",
  start:"Each atom in the picture stands for 0.0100 mol of helium, so there are 10. Each orange ring marks a hit on the balloon. The line behind an atom is longer when the atom is faster.",
  go:"More helium goes in, and the balloon expands.",
  mid:"The atoms move at the same average speed as at the start, but there are more of them, so the balloon is larger. It changed size until the pressure inside was equal to the pressure outside again.",
  end:"<b>Avogadro’s law:</b> The number of moles is twice the starting amount, and so is the volume. V ÷ n stays the same."},
 can:{n:2,air:true,at:u=>{ const T=300+150*u; return {V:1,P:T/3,T,n:null}; },
  label:"Molecules of air in a sealed can as the gas is heated",
  top:s=>[`Temperature: ${sf(s.T)} K`,`Pressure: ${sf(s.P)} kPa`],
  head:["Temperature (K)","Pressure (kPa)","P ÷ T (kPa/K)"],row:s=>[sf(s.T),sf(s.P),(s.P/s.T).toFixed(3)],
  same:"The volume and the number of molecules stay the same.",
  start:"The can is sealed and cannot change its size. Each orange ring marks a hit on a wall. The line behind a molecule is longer when the molecule is faster.",
  go:"The gas is heated. The molecules move faster.",
  mid:"The molecules move faster than at the start. They hit the walls more often, and each hit pushes harder. The pressure is higher than at the start.",
  end:"<b>Gay-Lussac’s law:</b> The Kelvin temperature is twice the starting temperature, and so is the pressure. P ÷ T stays the same.</p><p>Never heat a sealed can. The pressure can make it burst."},
 mix:{n:2,air:true,list:["N2","N2","N2","N2","N2","O2","O2","O2","He","He"],at:u=>{ const n=Math.round((u<=1?5+3*u:8+2*(u-1))+1e-6), q=(a,b)=>Math.max(0,Math.min(b,n-a))*10; return {V:1,P:10*n,T:298,n,p:[q(0,5),q(5,3),q(8,2)]}; },
  label:"Three gases are added to the same can, one after another",
  top:(s,small)=>[small?"298 K":"Temperature: 298 K",`Total pressure: ${sf(s.P)} kPa`],
  head:["N<sub>2</sub> (kPa)","O<sub>2</sub> (kPa)","He (kPa)","Total (kPa)"],row:s=>[...s.p.map(v=>v?sf(v):"0"),sf(s.P)],
  bars:s=>M.valueBars([["N₂",s.p[0],C.N],["O₂",s.p[1],C.O],["He",s.p[2],C.He],["Total",s.P,"#c9d1d6"]].filter(q=>q[1]>0).map(([name,v,color])=>({name,v,color,label:sf(v)})),{values:true,w:300,h:150,label:`Partial pressures in kPa: nitrogen ${sf(s.p[0])}, oxygen ${s.p[1]?sf(s.p[1]):0}, helium ${s.p[2]?sf(s.p[2]):0}. Total ${sf(s.P)}`}),
  same:"The volume and the temperature stay the same.",
  start:"The can has only N<sub>2</sub>. Each molecule in the picture stands for 10.0 kPa, so the pressure is 50.0 kPa.",
  go:k=>k===1?"O<sub>2</sub> is added to the same can.":"He is added to the same can.",
  mid:"O<sub>2</sub> was added. The N<sub>2</sub> molecules hit the walls as often as they did before, so their pressure is still 50.0 kPa. The O<sub>2</sub> molecules add 30.0 kPa.",
  end:"He was added last. The He atoms add 20.0 kPa.</p><p><b>Dalton’s law:</b> the total pressure is the sum of the partial pressures. 50.0 kPa + 30.0 kPa + 20.0 kPa = 100. kPa.</p><p>The kind of gas doesn’t matter, only the number of particles. Half of the particles are N<sub>2</sub> (a mole fraction of 0.500), so N<sub>2</sub> has half of the total pressure."}
};
M.GASLAWS=Object.keys(LAWS);

M.gas=(kind="syringe",o={})=>{
  const K=LAWS[kind]; if(!K) throw new Error("AS.MODELS has no gas picture "+kind);
  const W=o.w||460, small=W<430, H=o.h||(small?320:340), rnd=rng(o.seed||7), round=kind==="balloon"||kind==="fill", s=small?.42:.54, v300=o.speed||(small?85:105);
  const he=small?8.5:9.5, P=[], hits=[], cap=40, keyY=H-14, base=H-(kind==="fill"?46:52);
  /* the container for a value of u: a box, or an oval that fits inside the balloon */
  const Rmax=Math.min(W/2-16,(base-cap)/2.12), bigV=K.at(K.n).V;
  const bx0=small?26:38, len=W-bx0-(small?42:64), by0=cap+22, by1=H-(kind==="syringe"?74:48);
  const room=u=>{ const q=K.at(u); if(!round) return kind==="can"||kind==="mix"?{x0:bx0,x1:W-bx0,y0:by0,y1:by1}:{x0:bx0,x1:bx0+len*q.V/60,y0:by0,y1:by1};
    const R=Rmax*Math.sqrt(q.V/bigV), cy=kind==="fill"?base-1.08*R:cap+6+Rmax; return {cx:W/2,cy,R,ex:W/2,ey:cy-.05*R,a:.94*R,b:.92*R}; };
  const TUBE=150 /* speed in the tube */, make=f=>f==="He"?{f,r:he,m:4,va:0}:{f,r:M.size(f,{s}).r+1,m:f==="O2"?32:28,va:(rnd()-.5)*5};
  const want=u=>kind==="fill"?Math.round(K.at(u).n*100+1e-6):kind==="mix"?Math.round(K.at(u).n+1e-6):0, list=K.list||(K.air?["N2","N2","N2","N2","O2","N2","N2","N2","N2","O2"]:Array(10).fill("He")), kindAt=i=>K.list?K.list[i]:"He";
  const free=(p,B,g)=>{ if(round){ const a=B.a-p.r-g, b=B.b-p.r-g; return ((p.x-B.ex)/a)**2+((p.y-B.ey)/b)**2<=1; } return p.x>=B.x0+p.r+g&&p.x<=B.x1-p.r-g&&p.y>=B.y0+p.r+g&&p.y<=B.y1-p.r-g; };
  const spot=(p,B)=>{ for(let k=0;k<3000;k++){ if(round){ p.x=B.ex+(2*rnd()-1)*B.a; p.y=B.ey+(2*rnd()-1)*B.b; } else { p.x=B.x0+rnd()*(B.x1-B.x0); p.y=B.y0+rnd()*(B.y1-B.y0); } if(free(p,B,3)&&P.every(q=>q===p||q.x==null||Math.hypot(q.x-p.x,q.y-p.y)>q.r+p.r+(k<1500?6:1))) return; } };
  const kick=(p,u)=>{ const v=v300*Math.sqrt(K.at(u).T/300)*(p.f==="He"&&!K.air?1:Math.sqrt(28/p.m))*(.6+.8*rnd()), a=rnd()*6.283; p.vx=Math.cos(a)*v; p.vy=Math.sin(a)*v; p.a=rnd()*360; };
  const reset=u=>{ hits.length=0; P.length=0; const L=K.list?list.slice(0,want(u)):[...list]; while(kind==="fill"&&L.length<want(u)) L.push("He"); L.forEach(f=>{ const p=make(f); P.push(p); }); P.forEach(p=>{ spot(p,room(u)); kick(p,u); }); };
  let clock=0, cur=0, last=null, count=0, push=0, lag={u:-9}; reset(0);
  const hit=(x,y,vn,p)=>{ /* one ring for each particle at a time, so that rings do not pile up */ if(!(clock-p.ring<.3)){ p.ring=clock; hits.push({x,y,v:vn,t:0}); } count++; push+=2*p.m*vn; };
  const wall=(p,B)=>{ if(p.way) return; if(round){ const a=B.a-p.r, b=B.b-p.r, ex=(p.x-B.ex)/a, ey=(p.y-B.ey)/b, m=Math.hypot(ex,ey); if(m<=1) return; p.x=B.ex+ex/m*a; p.y=B.ey+ey/m*b; let nx=ex/a, ny=ey/b; const l=Math.hypot(nx,ny); nx/=l; ny/=l; const d=p.vx*nx+p.vy*ny; if(d>0){ p.vx-=2*d*nx; p.vy-=2*d*ny; hit(p.x+nx*p.r,p.y+ny*p.r,d,p); } return; }
    if(p.x<B.x0+p.r){ p.x=B.x0+p.r; if(p.vx<0){ hit(B.x0,p.y,-p.vx,p); p.vx=-p.vx; } } if(p.x>B.x1-p.r){ p.x=B.x1-p.r; if(p.vx>0){ hit(B.x1,p.y,p.vx,p); p.vx=-p.vx; } }
    if(p.y<B.y0+p.r){ p.y=B.y0+p.r; if(p.vy<0){ hit(p.x,B.y0,-p.vy,p); p.vy=-p.vy; } } if(p.y>B.y1-p.r){ p.y=B.y1-p.r; if(p.vy>0){ hit(p.x,B.y1,p.vy,p); p.vy=-p.vy; } } };
  const step=(dt,u)=>{ clock+=dt; cur=u; const B=room(u);
    if(kind==="mix"){ /* particles come in, and go back out, through the tube on the left */ const inside=P.filter(p=>!p.out), n=want(u), gx=B.x0, gy=(B.y0+B.y1)/2, f=kindAt(inside.length);
      if(inside.length<n&&!P.some(q=>q.way&&q.x<gx-2)){ const p=make(f), a=(rnd()-.5)*1.2; p.x=-p.r; p.y=gy; p.a=0; p.va=0; p.way=[Math.cos(a),Math.sin(a)]; p.vx=TUBE; p.vy=0; P.push(p); }
      P.forEach(p=>{ if(!p.way) return; if(p.x>=gx+p.r+1){ const v=v300*Math.sqrt(28/p.m); p.vx=p.way[0]*v; p.vy=p.way[1]*v; p.va=(rnd()-.5)*5; p.way=null; return; } P.forEach(q=>{ /* room at the end of the tube */ if(q!==p&&!q.out&&!q.way&&Math.hypot(q.x-gx-p.r,q.y-gy)<q.r+p.r+22){ q.vx+=700*dt; q.vy+=(q.y<gy?-1:1)*300*dt; } }); });
      if(inside.length>n){ const f2=kindAt(inside.length-1); inside.filter(p=>p.f===f2).sort((a,b)=>Math.hypot(a.x-gx,a.y-gy)-Math.hypot(b.x-gx,b.y-gy))[0].out=true; }
      P.forEach(p=>{ if(!p.out) return; const dx=gx+p.r-p.x, dy=gy-p.y, l=Math.hypot(dx,dy); if(l<6){ p.gone=true; return; } p.way=null; p.vx=dx/l*v300*3; p.vy=dy/l*v300*3; }); for(let i=P.length-1;i>=0;i--) if(P[i].gone) P.splice(i,1); }
    if(kind==="fill"){ const inside=P.filter(p=>!p.out), n=want(u), neck=B.cy+.8*B.R;
      if(inside.length<n&&!P.some(q=>q.way&&q.y>H-2*he-6)){ const p=make("He"), a=-Math.PI/2+(rnd()-.5)*1.4; p.x=B.cx; p.y=H+he; p.a=0; p.way=[Math.cos(a),Math.sin(a)]; p.vx=0; p.vy=-TUBE; P.push(p); }
      P.forEach(p=>{ if(!p.way) return; if(p.y<=neck){ p.vx=p.way[0]*v300; p.vy=p.way[1]*v300; p.way=null; return; } P.forEach(q=>{ /* room at the end of the tube */ if(q!==p&&!q.out&&!q.way&&Math.hypot(q.x-B.cx,q.y-neck)<2*he+22){ q.vy-=700*dt; q.vx+=(q.x<B.cx?-1:1)*300*dt; } }); });
      if(inside.length>n) inside.sort((a,b)=>Math.hypot(a.x-B.cx,a.y-neck)-Math.hypot(b.x-B.cx,b.y-neck))[0].out=true;
      P.forEach(p=>{ if(!p.out) return; const dx=B.cx-p.x, dy=neck-p.y, d=Math.hypot(dx,dy); if(d<6){ p.gone=true; return; } p.way=null; p.vx=dx/d*v300*2.4; p.vy=dy/d*v300*2.4; }); for(let i=P.length-1;i>=0;i--) if(P[i].gone) P.splice(i,1); }
    P.forEach(p=>{ p.x+=p.vx*dt; p.y+=p.vy*dt; p.a+=p.va*dt*57; });
    for(let k=0;k<3;k++){ for(let i=0;i<P.length;i++) for(let j=i+1;j<P.length;j++){ const a=P[i], b=P[j]; if(a.out||b.out) continue; const dx=b.x-a.x, dy=b.y-a.y, m=a.r+b.r, d=Math.hypot(dx,dy)||.01; if(d>=m) continue; const nx=dx/d, ny=dy/d, e=m-d, fa=a.way?0:b.way?1:.5; a.x-=nx*e*fa; a.y-=ny*e*fa; b.x+=nx*e*(1-fa); b.y+=ny*e*(1-fa); if(a.way||b.way){ const q=a.way?b:a, z=a.way?1:-1, w=(q.vx*nx+q.vy*ny)*z; if(!q.way&&w<TUBE){ q.vx+=nx*z*(TUBE-w); q.vy+=ny*z*(TUBE-w); } continue; } const v=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny; if(v>0){ const j2=2*v/(1/a.m+1/b.m); a.vx-=j2/a.m*nx; a.vy-=j2/a.m*ny; b.vx+=j2/b.m*nx; b.vy+=j2/b.m*ny; } } P.forEach(p=>wall(p,B)); }
    /* the temperature sets the average kinetic energy */
    const E=P.reduce((q,p)=>q+p.m*(p.vx**2+p.vy**2),0)/P.length, E0=(K.air?28:4)*v300**2*K.at(u).T/300, f=1+(Math.sqrt(E0/E)-1)*Math.min(1,dt*5); P.forEach(p=>{ if(!p.way){ p.vx*=f; p.vy*=f; } });
    hits.forEach(h=>h.t+=dt); while(hits.length&&hits[0].t>.45) hits.shift(); };
  /* a big jump, such as Start over: the particles are placed again */
  const move=(dt,u)=>{ const d=u-cur; if(Math.abs(d)>.45){ reset(u); cur=u; } const k=Math.max(1,Math.ceil(dt*60)), c=cur; for(let i=1;i<=k;i++) step(dt/k,c+(u-c)*i/k); };
  const picture=(u,P,hits)=>{ const B=room(u), q=K.at(u), [l,r]=K.top(q,small); let t=`<rect x="1" y="1" width="${W-2}" height="${H-2}" fill="#fff" stroke="${INK}" stroke-width="2"/>`+words(14,27,l,{fs:small?13.5:16})+words(W-14,27,r,{a:"end",fs:small?13.5:16}), top="";
    if(kind==="syringe"){ const cy=(B.y0+B.y1)/2, end=bx0+len+8, sh=16;
      t+=`<path d="M${bx0} ${cy-13}L${bx0-13} ${cy-8}V${cy+8}L${bx0} ${cy+13}Z" fill="#d5dee3" stroke="${EDGE}" stroke-width="2.2"/><rect x="${bx0-22}" y="${cy-12}" width="10" height="24" rx="3" fill="#3a4147" stroke="${EDGE}" stroke-width="1.6"/><rect x="${bx0}" y="${B.y0}" width="${end-bx0}" height="${B.y1-B.y0}" fill="#f4fafd"/>`;
      top=`<rect x="${n2(B.x1+sh)}" y="${cy-17}" width="${n2(W-6-B.x1-sh)}" height="34" fill="#e9eef1" stroke="${EDGE}" stroke-width="2"/><rect x="${W-13}" y="${cy-42}" width="9" height="84" rx="4" fill="#d5dee3" stroke="${EDGE}" stroke-width="2"/><rect x="${n2(B.x1)}" y="${B.y0+1}" width="${sh}" height="${B.y1-B.y0-2}" rx="2" fill="#3a4147"/><path d="M${end} ${B.y0-9}V${B.y0}H${bx0+8}Q${bx0} ${B.y0} ${bx0} ${B.y0+8}V${B.y1-8}Q${bx0} ${B.y1} ${bx0+8} ${B.y1}H${end}V${B.y1+9}" fill="none" stroke="${EDGE}" stroke-width="2.6" stroke-linejoin="round"/>`;
      for(let v=0;v<=60;v+=5){ const x=bx0+len*v/60, big=v%10===0; top+=`<path d="M${n2(x)} ${B.y1+2}v${big?9:5}" stroke="${EDGE}" stroke-width="1.6"/>`+(big&&(!small||v%20===0)?words(x,B.y1+24,v===60?"60 mL":v,{fs:12.5,w:600,a:"middle"}):""); } }
    else if(kind==="can"||kind==="mix"){ t+=`<rect x="${B.x0-9}" y="${B.y0-9}" width="${B.x1-B.x0+18}" height="${B.y1-B.y0+18}" rx="8" fill="#c9d1d6" stroke="${EDGE}" stroke-width="2.4"/><rect x="${B.x0}" y="${B.y0}" width="${B.x1-B.x0}" height="${B.y1-B.y0}" fill="#fff" stroke="${EDGE}" stroke-width="1.6"/>`; if(kind==="mix"){ /* the tube, with an opening in the wall */ const cy=(B.y0+B.y1)/2, g=he+3; t+=`<rect x="2" y="${n2(cy-g)}" width="${B.x0+1}" height="${n2(2*g)}" fill="#fff"/><path d="M1 ${n2(cy-g)}H${B.x0}M1 ${n2(cy+g)}H${B.x0}" stroke="${EDGE}" stroke-width="2.2"/>`; } }
    else { const col=kind==="fill"?"#E8A33D":"#E00000", ny=B.cy+1.08*B.R;
      t+=A.balloonSVG?A.balloonSVG(B.cx,B.cy,B.R,col,{alpha:.16,string:kind==="fill"?0:Math.max(0,H-ny-34),sheen:false}):`<ellipse cx="${n2(B.ex)}" cy="${n2(B.ey)}" rx="${n2(B.a+4)}" ry="${n2(B.b+4)}" fill="${col}" fill-opacity=".14" stroke="${col}" stroke-width="2.4"/>`; if(kind==="fill"){ /* the tube reaches a little way into the balloon, and a clip holds the balloon on it */ const g=he+3, y=n2(B.cy+.9*B.R); t+=`<rect x="${n2(W/2-g)}" y="${y}" width="${n2(2*g)}" height="${n2(H-2-y)}" fill="#fff"/><path d="M${n2(W/2-g)} ${y}V${H-2}M${n2(W/2+g)} ${y}V${H-2}" stroke="${EDGE}" stroke-width="2.2"/>${[-g-6,g].map(x=>`<rect x="${n2(W/2+x)}" y="${n2(ny-2)}" width="6" height="12" rx="2" fill="#495057" stroke="${EDGE}" stroke-width="1.6"/>`).join("")}`; } }
    t+=P.map(p=>{ if(p.way||p.out) return ""; const v=Math.hypot(p.vx,p.vy)||1, L=v*.17, c=p.vx/v, d=p.vy/v; let x=p.x-c*(p.r+L), y=p.y-d*(p.r+L); if(round){ const m=Math.hypot((x-B.ex)/B.a,(y-B.ey)/B.b); if(m>1){ x=B.ex+(x-B.ex)/m; y=B.ey+(y-B.ey)/m; } } else { x=clamp(x,B.x0+2,B.x1-2); y=clamp(y,B.y0+2,B.y1-2); } return `<path d="M${n2(p.x)} ${n2(p.y)}L${n2(x)} ${n2(y)}" stroke="#7b8a93" stroke-width="2.4" stroke-linecap="round"/>`; }).join("");
    if(kind==="mix"||kind==="fill"){ /* a valve: it is open only while particles go through the tube */ const shut=!P.some(p=>p.way||p.out), g=he+3, mix=kind==="mix", vx=mix?B.x0/2-3:W/2, vy=mix?(B.y0+B.y1)/2:H-20, bar=(x,y,w,h)=>`<rect x="${n2(x)}" y="${n2(y)}" width="${w}" height="${h}" rx="2" fill="#3a4147"/>`; top+=mix?(shut?bar(vx-3,vy-g,6,2*g)+bar(vx-7,vy-g-7,14,7):bar(vx-3,vy-g-20,6,14)+bar(vx-7,vy-g-7,14,7)):(shut?bar(vx-g,vy-3,2*g,6)+bar(vx+g,vy-7,7,14):bar(vx+g+6,vy-3,14,6)+bar(vx+g,vy-7,7,14)); }
    t+=P.map(p=>p.f==="He"?M.ball("He",p.x,p.y,p.r,{sw:1.5}):M.svg(p.f,p.x,p.y,{s,a:p.a})).join("")+top;
    t+=hits.map(h=>{ const k=h.t/.45; return `<circle cx="${n2(h.x)}" cy="${n2(h.y)}" r="${n2(4+Math.min(11,h.v*.055)*k)}" fill="none" stroke="${HIT}" stroke-width="2.4" stroke-opacity="${n2(1-k)}"/>`; }).join("");
    if(K.air) t+=`<g${K.list?` transform="translate(-34 0)"`:""}>${M.svg("N2",W/2-62,keyY-5,{s})}${words(W/2-47,keyY,"N<tspan baseline-shift=\"sub\" font-size=\"10\">2</tspan>",{fs:14})}${M.svg("O2",W/2+22,keyY-5,{s})}${words(W/2+37,keyY,"O<tspan baseline-shift=\"sub\" font-size=\"10\">2</tspan>",{fs:14})}${K.list?M.ball("He",W/2+100,keyY-5,he*.8,{sw:1.5})+words(W/2+113,keyY,"He",{fs:14}):""}</g>`;
    return t; };
  const svg=(u,t)=>{ if(t==null){ if(last!==u){ if(Math.abs(u-cur)>.001) reset(u); for(let k=0;k<90;k++) step(1/60,u); } last=u; } else { const dt=typeof last==="number"&&last>=1e6?clamp(t+1e6-last,0,.1):0; last=t+1e6; move(dt,u); /* everything is drawn a moment later, so the walls and the hit marks are too */ const [q]=M.smooth([Math.abs(u-lag.u)>.45?lag={u}:Object.assign(lag,{u})],t,["u"]); return picture(q.u,M.smooth(P,t,["x","y","vx","vy","a"]),hits.filter(h=>h.t>=4/60).map(h=>({...h,t:h.t-4/60}))); } return picture(u,P,hits); };
  /* every value so far stays in the table */
  const table=k=>`<table class="gas-table"><thead><tr>${K.head.map(h=>`<th>${h.replace(/([PVnT]) ([×÷]) ([PVnT])/,"$1&nbsp;$2&nbsp;$3")}</th>`).join("")}</tr></thead><tbody>${Array.from({length:k+1},(_,i)=>`<tr>${K.row(K.at(i)).map(c=>`<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const nb=t=>t.replace(/([PVnT]) ([×÷]) ([PVnT])/g,"$1&nbsp;$2&nbsp;$3"); const say=k=>nb(`<p>${k===0?K.start:k<K.n?K.mid:K.mid+"</p><p>"+K.end}</p><p>${K.same}</p>`)+table(k)+(K.bars?`<div style="max-width:300px">${K.bars(K.at(k))}</div>`:"");
  const doing=k=>`<p>${typeof K.go==="function"?K.go(k):K.go}</p><p>${K.same}</p>`+table(k-1)+(K.bars?`<div style="max-width:300px">${K.bars(K.at(k-1))}</div>`:"");
  return {w:W,h:H,n:K.n,svg,say,doing,at:K.at,live:true,time:2.4,label:K.label,step,room,parts:P,hits,reset,tally:()=>({count,push}),clear:()=>{ count=push=0; }}; };
/* ---------- effusion: helium and methane escape through a small hole ----------
   The whole motion is worked out first, with elastic collisions, so every step can go forward and back. The seeds were picked so that the numbers of
   escaped particles are the ones that Graham's law predicts. With so few particles, another try would give slightly different numbers. */
const SEED={460:1541,300:7887};
M.effuse=(o={})=>{ const W=o.w||460, small=W<430, H=o.h||(small?300:300), s=small?.4:.52, N=small?6:8, r=M.size("CH4",{s}).r+1, he=small?8.5:9.5, vC=small?70:95, T=6, FPS=60, top=36, low=H-34, mid=W/2, wall=8, hole=r+(small?9:12), cy=(top+low)/2, F=T*FPS*2;
  const run=seed=>{ const rnd=rng(seed), P=[]; for(let i=0;i<2*N;i++){ const f=i%2?"CH4":"He", p={f,r:f==="He"?he:r,m:f==="He"?4:16,side:0}; for(let k=0;k<4000;k++){ p.x=8+p.r+rnd()*(mid-wall/2-16-2*p.r); p.y=top+6+p.r+rnd()*(low-top-12-2*p.r); if(P.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>q.r+p.r+3)) break; } const v=vC*(f==="He"?2:1)*(.85+.3*rnd()), a=rnd()*6.283; p.vx=Math.cos(a)*v; p.vy=Math.sin(a)*v; P.push(p); }
    const film=[], order=[], shot=()=>film.push(P.map(p=>[p.x,p.y,p.vx,p.vy])), marks=[]; let back=0; shot();
    for(let k=1;k<=F;k++){ const S=2, dt=1/FPS/S; for(let q=0;q<S;q++){ P.forEach(p=>{ p.x+=p.vx*dt; p.y+=p.vy*dt; if(p.x<3+p.r&&p.vx<0) p.vx=-p.vx; if(p.x>W-3-p.r&&p.vx>0) p.vx=-p.vx; if(p.y<top+p.r&&p.vy<0) p.vy=-p.vy; if(p.y>low-p.r&&p.vy>0) p.vy=-p.vy;
          const L=mid-wall/2, R=mid+wall/2; if(p.x+p.r>L&&p.x-p.r<R){ if(Math.abs(p.y-cy)>hole){ /* the flat part of the wall */ if(p.side===0&&p.vx>0&&p.x<L) p.vx=-p.vx; if(p.side===1&&p.vx<0&&p.x>R) p.vx=-p.vx; } else [[L,-1],[R,-1],[L,1],[R,1]].forEach(([ex,g])=>{ /* the corners of the hole */ const ey=cy+g*hole, dx=p.x-ex, dy=p.y-ey, d=Math.hypot(dx,dy); if(d<p.r){ const c=(p.vx*dx+p.vy*dy)/d; if(c<0){ p.vx-=2*c*dx/d; p.vy-=2*c*dy/d; } p.x=ex+dx/d*p.r; p.y=ey+dy/d*p.r; } }); if(p.x>L&&p.x<R){ if(p.y-p.r<cy-hole&&p.vy<0) p.vy=-p.vy; if(p.y+p.r>cy+hole&&p.vy>0) p.vy=-p.vy; } }
          if(p.side===0&&p.x-p.r>R) { p.side=1; order.push(p.f); } else if(p.side===1&&p.x+p.r<L){ p.side=0; back++; } });
        for(let i=0;i<P.length;i++) for(let j=i+1;j<P.length;j++){ const a=P[i], b=P[j], dx=b.x-a.x, dy=b.y-a.y, d=Math.hypot(dx,dy)||.01, m=a.r+b.r; if(d>=m) continue; const nx=dx/d, ny=dy/d, e=(m-d)/2, v=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny; a.x-=nx*e; a.y-=ny*e; b.x+=nx*e; b.y+=ny*e; if(v>0){ const J=2*v/(1/a.m+1/b.m); a.vx-=J/a.m*nx; a.vy-=J/a.m*ny; b.vx+=J/b.m*nx; b.vy+=J/b.m*ny; } } }
      shot(); if(k%(F/2)===0) marks.push(["He","CH4"].map(f=>P.filter(p=>p.f===f&&p.side).length).concat(P.some(p=>Math.abs(p.x-mid)<p.r+wall/2+2)?1:0)); }
    /* every turn is drawn round, so that quick hits don't look like a stutter. The counts come from the exact motion */
    for(let z=0;z<4;z++) for(let i=0;i<P.length;i++){ let a=film[0][i]; for(let k=1;k<film.length-1;k++){ const b=film[k][i], c=film[k+1][i], now=b.slice(); b.forEach((v,j)=>{ b[j]=(a[j]+2*v+c[j])/4; }); a=now; } }
    return {film,marks,back,order,P}; };
  const seed=o.seed||SEED[small?300:460], q=run(seed), at=u=>{ const x=clamp(u/2,0,1)*F, i=Math.min(F-1,Math.floor(x)), k=x-i; return q.film[i].map((a,j)=>a.map((v,z)=>v+(q.film[i+1][j][z]-v)*k)); };
  const svg=(u,t)=>{ const L=at(u), rest=t==null?0:clamp(1-Math.abs(u-Math.round(u))*12,0,1); let z=`<rect x="1" y="1" width="${W-2}" height="${H-2}" fill="#fff"/><rect x="${mid+wall/2}" y="${top}" width="${W/2-wall/2-2}" height="${low-top}" fill="#f4f6f7"/>`;
    L.forEach(([x,y,vx,vy],i)=>{ const p=q.P[i], v=Math.hypot(vx,vy)||1, tail=Math.min(34,v*.13), tx=clamp(x-vx/v*(p.r+tail),5,W-5), ty=clamp(y-vy/v*(p.r+tail),top+2,low-2); if((x-mid)*(tx-mid)>0) z+=`<path d="M${n2(x)} ${n2(y)}L${n2(tx)} ${n2(ty)}" stroke="#7b8a93" stroke-width="2.4" stroke-linecap="round"/>`; });
    L.forEach(([x,y],i)=>{ const p=q.P[i], X=x+(rest?Math.sin(t*1.3+i*2)*rest*.6:0), Y=y+(rest?Math.cos(t*1.1+i*3)*rest*.6:0); z+=p.f==="He"?M.ball("He",X,Y,he,{sw:1.5}):M.svg("CH4",X,Y,{s,a:(i*37+(u*F/2)*.8)%360}); });
    const plug=1-tmm(u,0,.03); z+=`<path d="M${mid-wall/2} ${top}h${wall}V${n2(cy-hole)}h${-wall}ZM${mid-wall/2} ${n2(cy+hole)}h${wall}V${low}h${-wall}Z" fill="#3a4147"/>`+(plug>.02?`<rect x="${mid-wall/2-2}" y="${n2(cy-hole-2)}" width="${wall+4}" height="${n2(2*hole+4)}" rx="3" fill="#E8A33D" stroke="${EDGE}" stroke-width="1.6" opacity="${n2(plug)}"/>`:"");
    return z+`<rect x="2" y="${top}" width="${W-4}" height="${low-top}" fill="none" stroke="${EDGE}" stroke-width="2.4"/>`+words(W/4,25,"gas",{a:"middle",fs:small?14:16})+words(W*3/4,25,"empty at first",{a:"middle",fs:small?14:16})+`<g>${M.ball("He",W/2-86,H-16,he*.8,{sw:1.5})}${words(W/2-72,H-11,"He",{fs:14})}${M.svg("CH4",W/2+18,H-17,{s:.4})}${words(W/2+34,H-11,'CH<tspan baseline-shift="sub" font-size="10">4</tspan>',{fs:14})}</g><rect x="1" y="1" width="${W-2}" height="${H-2}" fill="none" stroke="${INK}" stroke-width="2"/>`; };
  const m=[[0,0],...q.marks], table=k=>`<table class="gas-table"><thead><tr><th></th><th>He escaped</th><th>CH<sub>4</sub> escaped</th></tr></thead><tbody>${m.slice(0,k+1).map((c,i)=>`<tr><td>${["Start","Later","Later still"][i]}</td><td>${c[0]}</td><td>${c[1]}</td></tr>`).join("")}</tbody></table>`;
  const WORD=["no","one","two","three","four","five","six","seven","eight"], say=k=>`<p>${[`The left side has ${WORD[N]} He atoms and ${WORD[N]} CH<sub>4</sub> molecules at the same temperature. The hole in the wall is closed. The line behind a particle is longer when the particle is faster.`,`The hole is open. More He atoms than CH<sub>4</sub> molecules went through. Both gases have the same average kinetic energy, so the lighter He atoms move faster and reach the hole more often.`,`<b>Graham’s law:</b> the rate of effusion is inversely proportional to the square root of the molar mass.</p><p>Rate of He ÷ rate of CH<sub>4</sub> = √(16.0 g/mol ÷ 4.00 g/mol) = 2.00</p><p>In the picture, ${WORD[q.marks[1][0]]} He atoms and ${WORD[q.marks[1][1]]} CH<sub>4</sub> molecules escaped, which is also 2 to 1.`][k]}</p>${table(k)}${k?"<p>The picture shows only a few particles. The motion is paused so that you can count them. With so few, the numbers can be a little different each time. A real sample has far more, and a real hole is much smaller.</p>":""}`;
  return {w:W,h:H,n:2,svg,say,doing:k=>`<p>${k===1?"The hole opens. Particles that reach it go through.":"More particles go through."}</p>${table(k-1)}`,live:true,time:T,label:"Helium atoms and methane molecules escape through a small hole",marks:q.marks,back:q.back,run}; };
const tmm=(t,p,q)=>clamp((t-p)/(q-p),0,1);
})();
