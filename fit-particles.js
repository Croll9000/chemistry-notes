/* fit-particles.js: checks that the shared atoms, molecules and solids (particle-kit.js) go together with the lab equipment.
   Load after fit-check.js. It adds its rows only when particle-kit.js is there too. Every check is measured from the finished picture. */
(()=>{
if(!window.FIT||!window.AS||!AS.MODELS) return;
const M=AS.MODELS, INK="#3b332e", G1="Particles inside a container", G2="Zoom circles on equipment", G3="Particles in every state", r1=v=>Math.round(v*10)/10;
const at=(svg,e,x,y)=>new DOMPoint(x,y).matrixTransform(svg.getScreenCTM()).matrixTransform(e.getScreenCTM().inverse());
const ring=(x,y,r,n=16)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*6.2832)*r,y+Math.sin(i/n*6.2832)*r]);
/* is a point on something that is drawn, and not only on an outline or a clear shape? */
const drawn=(svg,sel,x,y)=>[...svg.querySelectorAll(`${sel} :is(path,rect,circle,ellipse,polygon)`)].some(e=>{ const f=e.getAttribute("fill"); return f!=="none"&&!e.closest("defs,clipPath")&&+(e.getAttribute("fill-opacity")??1)>.1&&e.isPointInFill(at(svg,e,x,y)); });
/* the edges of two particles overlap by this much */
const worst=L=>{ let w=-1e9; for(let i=0;i<L.length;i++) for(let j=0;j<i;j++) w=Math.max(w,L[i].r+L[j].r-Math.hypot(L[i].x-L[j].x,L[i].y-L[j].y)); return w; };
const art=W=>W.L.map(q=>M.svg(q.f,q.x,q.y,{s:W.s,a:q.a})).join("");

/* fills any shape evenly with the particles of a liquid, at one size. mix = the parts of the mixture, such as {H2O:8, "ion:Na":1, "ion:Cl":1}. ok(x, y, r) says if a particle fits there */
const fillShape=M.fillShape||((mix,{x0,x1,y0,y1,s,ok,seed=5})=>{ let a=seed; const R=()=>(a=a*16807%2147483647)/2147483647, bag=Object.entries(mix).flatMap(([f,n])=>Array(n).fill(f)), L=[]; for(let miss=0,i=0;miss<2500;){ const f=bag[i%bag.length], r=M.size(f,{s}).r+1, x=x0+R()*(x1-x0), y=y0+R()*(y1-y0); if(ok(x,y,r)&&L.every(q=>Math.hypot(q.x-x,q.y-y)>=q.r+r)){ L.push({f,x,y,r,a:R()*360}); i++; miss=0; } else miss++; } return L; });
/* ---------- particles drawn in the liquid of a vessel ---------- */
const inLiquid=(v,mix,name)=>FIT.add(G1,`${name} in: ${v}`,c=>{ const it=AS.LABEQ.real(v,26,{level:"scene",liquid:"#a5d8ff",fill:.7}); c.put({g:`${it.back}<g data-p="1"></g>${it.front}`,w:it.w,h:it.h});
  const clip=c.svg.querySelector('clipPath[id^="lq"] path'), wave=c.svg.querySelector('[clip-path^="url(#lq"] path'); if(!clip||!wave) return c.test(false,"the liquid can be measured");
  const I=it.inner, ok=(x,y,r)=>ring(x,y,r+1.5).every(q=>clip.isPointInFill(at(c.svg,clip,...q))&&wave.isPointInFill(at(c.svg,wave,...q))), W={s:.5,L:fillShape(mix,{x0:I.x0,x1:I.x1,y0:I.top,y1:it.floor[1]+2,s:.5,ok,seed:5})}, P=c.svg.querySelector('[data-p]'), top=wave.getBBox().y, h=it.floor[1]-top;
  P.innerHTML=art(W);
  const T=W.L.map(q=>({x:q.x,y:q.y,r:q.r-1})), E=T.flatMap(q=>ring(q.x,q.y,q.r));
  c.test(E.every(p=>clip.isPointInFill(at(c.svg,clip,...p))),"every particle is between the walls and above the bottom, also at the round corners"); c.test(E.every(p=>wave.isPointInFill(at(c.svg,wave,...p))),"every particle is under the surface"); c.test(worst(T)<1,"no particle covers another one"); c.test(Math.min(...T.map(q=>q.y-q.r))-top<h*.2,"the particles reach up to the surface, because a liquid has no empty space at the top"); });
/* ---------- gas under a piston, while the particles move ---------- */
const inGas=(mix,name)=>FIT.add(G1,`${name} under a piston, for 10 seconds`,c=>{ const it=AS.LABEQ.pistonCylinder({level:"scene",w:190,h:210,n:0}), g=it.gas; c.put(it); if(!g) return c.test(false,"the space for the gas can be measured");
  const x=g.x0??g.x, y=g.y0??g.top??g.y, w=(g.x1??x+g.w)-x, h=(g.y1??g.bottom??y+g.h)-y, W=M.world({mix,state:"gas",w,h,s:.55,seed:3}); let out=0, over=-9; for(let k=0;k<600;k++){ W.step(1/60); W.L.forEach(q=>{ const r=q.r-1; if(q.x-r<0||q.x+r>w||q.y-r<0||q.y+r>h) out++; }); over=Math.max(over,worst(W.L.map(q=>({x:q.x,y:q.y,r:q.r-1})))); }
  c.svg.insertAdjacentHTML("beforeend",`<g transform="translate(${x} ${y})">${art(W)}</g>`); c.test(!out,"no particle goes through a wall or the piston"); c.test(over<3,`no particle goes into another one (the most is ${r1(Math.max(0,over))} px)`); });

/* ---------- a zoom circle on a piece of equipment ---------- */
const zoom=(name,make,spot,inner,label,solid)=>FIT.add(G2,name,c=>{ const it=make(AS.LABEQ), R=92, k=9, H=Math.max(it.h,2*R+34), Y=(H-it.h)/2, p=spot(it), cx=it.w+44+R, cy=Math.min(H-R-26,Math.max(R+4,Y+p[1])), w=cx+R+4;
  c.put({g:`<g data-o="1" transform="translate(0 ${Y})">${it.g}</g>${M.zoomInset({from:[p[0],Y+p[1],k],cx,cy,r:R,inner:inner(),label})}`,w,h:H});
  c.test(drawn(c.svg,"[data-o]",p[0],Y+p[1]),"the middle of the small ring is on the object"); c.test(ring(p[0],Y+p[1],k-2,8).filter(q=>drawn(c.svg,"[data-o]",...q)).length>=5,"most of the small ring is on the object");
  const o=FIT.box(c.svg,"[data-o]"); c.test(cx-R>o.x1+4,"the circle does not cover the object"); const L=c.svg.querySelectorAll(".zoom > line"); c.test(L.length===2,"two dashed lines join the ring and the circle"); L.forEach((l,i)=>c.near([+l.getAttribute("x2"),+l.getAttribute("y2")],[cx+(l.getAttribute("x2")-cx),cy+(l.getAttribute("y2")-cy)],.1,`dashed line ${i+1} ends on the circle`));
  const t=FIT.box(c.svg,".zoom > text"); c.test(t.x0>=0&&t.x1<=w&&t.y1<=H+4,"the label is inside the picture"); c.test(t.y0>cy+R,"the label does not cover the circle");
  if(solid){ const near=i=>[.72,.8,.88,.95].some(k=>[-9,-3,3,9].some(d=>{ const a=(i*30+d)/57.2958; return drawn(c.svg,".zoom > g",cx+Math.cos(a)*R*k,cy+Math.sin(a)*R*k); })), E=Array.from({length:12},(_,i)=>near(i)).filter(Boolean).length; c.test(E>=(solid===2?9:11),`the particles go on to the edge of the circle, so it does not look like a small piece (${E} of 12 directions)`); } });
const flat=(f,at0)=>()=>{ const L=M.levels({solid:f}); return L[0].svg; }, liquid=(mix,f)=>()=>M.levels({mix,f})[0].svg;

/* ---------- the same particles as a solid, a liquid and a gas ---------- */
const states=(mix,name)=>FIT.add(G3,name,c=>{ const w=210, h=190, S=["solid","liquid","gas"], out=[], W=M.world({mix,state:"solid",w,h,s:.62,seed:4}), n=W.L.length; let g="";
  S.forEach((st,i)=>{ W.go(st); for(let k=0;k<900;k++) W.step(1/60); g+=`<g transform="translate(${i*(w+14)} 0)"><rect width="${w}" height="${h}" fill="#fff" stroke="${INK}" stroke-width="2"/>${art(W)}<text x="${w/2}" y="${h+20}" text-anchor="middle" font-family="Inter,Arial" font-size="14" font-weight="600">${st}</text></g>`; out.push(W.L.map(q=>({x:q.x,y:q.y,r:q.r-1}))); }); c.put({g,w:3*w+28,h:h+26});
  const top=L=>Math.min(...L.map(q=>q.y-q.r)), low=L=>Math.max(...L.map(q=>q.y+q.r)); S.forEach((st,i)=>{ const L=out[i]; c.test(L.length===n,`${st}: all ${n} particles are there`); c.test(L.every(q=>q.x-q.r>=0&&q.x+q.r<=w&&q.y-q.r>=0&&q.y+q.r<=h),`${st}: they are inside the box`); c.test(worst(L)<2,`${st}: they do not cover each other`); });
  c.test(h-low(out[0])<9,"the solid stands on the bottom"); c.test(h-low(out[1])<9&&top(out[1])>top(out[2]),"the liquid lies at the bottom, and the gas goes higher"); });

const rows=()=>{
inLiquid("beaker",{H2O:26},"Water"); inLiquid("beaker",{H2O:8,"ion:Na":1,"ion:Cl":1},"Salt water"); inLiquid("testTube",{H2O:16},"Water"); inLiquid("flask",{H2O:22},"Water");
inGas({N2:10,O2:3},"Air"); inGas({CO2:9},"Carbon dioxide");
const E=(n,o)=>q=>q[n](o||{}), mid=t=>[t.w/2,t.h/2], wet=t=>[t.floor[0],t.floor[1]-t.wd*.28], V=n=>q=>q.real(n,20,{level:"scene",liquid:"#a5d8ff",fill:.6});
[["beaker","Water in a beaker"],["flask","Water in a flask"],["testTube","Water in a test tube"]].forEach(([v,n])=>zoom(n,V(v),wet,liquid({H2O:26},"H2O"),"Water molecules",1));
[["Ice cube","iceCube",{s:90},"ice","Ice"],["Iron nail","nail",{},"Fe","Iron atoms"],["Copper shot","cuShot",{},"Cu","Copper atoms"],["Magnesium ribbon","mgRibbon",{},"Mg","Magnesium atoms"]].forEach(([n,k,o,f,l])=>zoom(n,E(k,o),t=>k==="mgRibbon"?[t.w*.74,t.h*.8]:mid(t),flat(f),l,f==="ice"?2:1)) /* ice has holes in it */;
zoom("Copper strip",q=>({g:q.bar(25,4,42,120,"Cu"),w:50,h:128}),mid,flat("Cu"),"Copper atoms",1);
states({H2O:16},"Water"); states({"ion:Na":8,"ion:Cl":8},"Sodium and chloride ions"); states({Ar:18},"Argon"); states({CO2:14},"Carbon dioxide"); states({N2:9,O2:5},"Nitrogen and oxygen"); states({C8H18:7},"Octane");
};
addEventListener("load",()=>setTimeout(rows,200));
})();
