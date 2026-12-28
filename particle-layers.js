/* particle-layers.js: a force pushes the top layer of a solid. Load after particle-organic.js.

   AS.MODELS.strike("metal")   silver: the layer slides, and the mobile electrons still hold the ions together (malleable)
   AS.MODELS.strike("ionic")   NaCl: ions with the same charge line up and repel, and the crystal breaks (brittle)
   AS.MODELS.strike("alloy")   steel: C atoms between the Fe atoms keep the layer from sliding (harder)
   All give a plan {w, h, n, svg(u, t), say(step), label} for AS.MODELS.bohrView or a lab. {w:300} for phones. */
(function(){
"use strict";
const A=window.AS, M=A&&A.MODELS; if(!M||!M.atomSteps||M.strike) return;
const {word,electron}=M.paths, INK="#1b2328", RED="#c92a2a", n2=v=>(+v).toFixed(2), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ease=t=>{ t=clamp(t,0,1); return t*t*(3-2*t); }, mix=(a,b,t)=>a+(b-a)*t, tm=(t,p,q)=>clamp((t-p)/(q-p),0,1), UW=300;
/* the arrow that shows the force. Its tip is at x, y */
const force=(x,y,len,op=1)=>op<.02?"":`<g opacity="${n2(op)}"><path d="M${n2(x-len)} ${n2(y-4)}H${n2(x-13)}V${n2(y-10)}L${n2(x)} ${n2(y)}L${n2(x-13)} ${n2(y+10)}V${n2(y+4)}H${n2(x-len)}Z" fill="${INK}"/></g>`;
const KIND={};
KIND.metal=()=>{ const C=5, D=36, V=42, X0=58, Y0=48, r=14.5, x=j=>X0+D*j, y=i=>Y0+V*i, el=Array(3*C).fill("Ag"), p=(a,b)=>[0,1,2].flatMap(i=>Array.from({length:C},(_,j)=>[x(j)+D*[a,b,0][i],y(i)]));
  /* the electrons stay in the lanes above, between and below the layers. Each lane moves with the layer above it, and the lane at the top with the first layer */
  const lanes=[[y(0)-V/2+1,4,0],[y(0)+V/2,4,0],[y(1)+V/2,4,1],[y(2)+V/2-1,3,2]], over=(u,s,t)=>{ const q=[ease(tm(u,0,1))+ease(tm(u,1,2)),ease(tm(u,1,2)),0]; return lanes.map(([yy,n,row],k)=>Array.from({length:n},(_,i)=>{ const w=C*D/n, xx=X0-D/2+w*(i+.5)+D*(k===0?q[0]:k===3?0:(q[row]+q[row+1])/2)+Math.sin((t||0)*(1.1+.17*i)+i*2.4+k*1.7)*(w/2-7); return electron(xx*s,yy*s,5*s); }).join("")).join(""); };
  const under=(u,s)=>{ const a=ease(tm(u,0,1))+ease(tm(u,1,2)), b=ease(tm(u,1,2)), l=X0-D/2-4, w=C*D+8, m0=y(0)+V/2, m1=y(1)+V/2, S=(dx,y0,y1)=>`<rect x="${n2((l+D*dx)*s)}" y="${n2(y0*s)}" width="${n2(w*s)}" height="${n2((y1-y0)*s)}" fill="#fff4e8"/>`; return S(a,y(0)-V/2-6,m0+6)+S(b,m0-6,m1+6)+S(0,m1-6,y(2)+V/2+6); };
  return {wy:33,h:182,el,r:el.map(()=>r),ch:()=>["Ag",1],under,over,arrow:u=>[(X0-D/2-7+D*(ease(tm(u,0,1))+ease(tm(u,1,2)))),y(0),25],key:{p:p(0,0),b:[]},steps:[[{t:1,p:p(1,0),b:[]}],[{t:1,p:p(2,1),b:[]}]],time:2.6,
    label:"Layers of silver ions slide past one another",head:["","What moved","Still held together?"],rows:[["Start","nothing","yes"],["First push","top layer","yes"],["Second push","top two layers","yes"]],
    doing:["The top layer slides over by one ion.","The top two layers slide over by one ion."],
    say:["Silver is made of Ag<sup>+</sup> ions in a sea of <b>mobile valence electrons</b> (red). The force pushes on the top layer.","The top layer slid over. Every ion is still surrounded by mobile electrons, so the metal did not break.","The layers slid again. The piece of silver has a new shape, but it is still one piece. This is why metals are <b>malleable</b> (can be hammered into sheets) and <b>ductile</b> (can be pulled into wires)."]}; };
KIND.ionic=()=>{ const C=6, D=29, X0=62, Y0=62, el=[], ch=[]; for(let i=0;i<3;i++) for(let j=0;j<C;j++){ const na=(i+j)%2===0; el.push(na?"Na":"Cl"); ch.push(na?1:-1); }
  const x=j=>X0+D*j, p=(dx,dy)=>[0,1,2].flatMap(i=>Array.from({length:C},(_,j)=>[x(j)+(i?0:dx),Y0+D*i-(i?0:dy)]));
  /* red arrows between ions with the same charge, once they line up */
  const over=(u,s)=>{ const op=tm(u,.93,1)*(1-tm(u,1.02,1.2)); if(op<.02) return ""; const mid=j=>{ const ra=el[j-1]==="Na"?12.5:16, rb=el[C+j]==="Na"?12.5:16; return [x(j),Y0-LIFT+ra,Y0+D-rb]; }; return `<g opacity="${n2(op)}">${[1,2,3,4,5].map(mid).map(([X,a,b])=>{ const c=(a+b)/2, h=(b-a)/2-1; return `<path d="M${n2(X*s)} ${n2((c-h)*s)}V${n2((c+h)*s)}M${n2((X-3.2)*s)} ${n2((c-h+3.4)*s)}L${n2(X*s)} ${n2((c-h)*s)}L${n2((X+3.2)*s)} ${n2((c-h+3.4)*s)}M${n2((X-3.2)*s)} ${n2((c+h-3.4)*s)}L${n2(X*s)} ${n2((c+h)*s)}L${n2((X+3.2)*s)} ${n2((c+h-3.4)*s)}" fill="none" stroke="${RED}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`; }).join("")}</g>`; }, LIFT=18;
  return {h:166,drift:()=>.25,el,r:el.map(e=>e==="Na"?12.5:16),ch:i=>[el[i],ch[i]],over,arrow:u=>[X0-19+3*ease(tm(u,0,.15))+(D-3)*ease(tm(u,.15,.75)),Y0-4*ease(tm(u,0,.15))-(LIFT-4)*ease(tm(u,.75,1)),34],key:{p:p(0,0),b:[]},steps:[[{t:.15,p:p(3,4),b:[]},{t:.75,p:p(D,4),b:[]},{t:1,p:p(D,LIFT),b:[]}],[{t:1,p:p(D+14,42),b:[]}]],time:2.8,
    label:"A layer of a sodium chloride crystal shifts, and the crystal breaks",head:["","What each ion is next to","Still held together?"],rows:[["Start","ions with the opposite charge","yes"],["After the push","ions with the same charge","no, they repel"],["After the ions repel","an empty space","no, the crystal broke"]],
    doing:["The force shifts the top layer by one ion. Then ions with the same charge are next to each other.","The layers repel and move apart."],
    say:["In a crystal of NaCl, each Na<sup>+</sup> ion is next to Cl<sup>−</sup> ions, and opposite charges attract. The force pushes on the top layer.","The top layer shifted by one ion. Now Na<sup>+</sup> is above Na<sup>+</sup> and Cl<sup>−</sup> is above Cl<sup>−</sup>. Like charges <b>repel</b> (red arrows).","The repulsion pushed the layers apart, so the crystal cracked. This is why ionic compounds are <b>brittle</b>: they break when they are hit."]}; };
KIND.alloy=()=>{ const C=6, D=37, V=37, X0=62, Y0=42, r=17, el=[], R=[], x=j=>X0+D*j, y=i=>Y0+V*i; for(let i=0;i<3*C;i++){ el.push("Fe"); R.push(r); } const hole=[[0,1],[0,3],[1,0],[1,2],[1,4]]; hole.forEach(()=>{ el.push("C"); R.push(8); });
  const p=dx=>[...[0,1,2].flatMap(i=>Array.from({length:C},(_,j)=>[x(j)+(i?0:dx),y(i)])),...hole.map(([i,j])=>[x(j)+D/2+(i?0:dx/2),y(i)+V/2])];
  return {h:158,drift:()=>.4,el,r:R,arrow:u=>[X0-r-2+.8*Math.sin(Math.PI*tm(u,.1,.9)),y(0),34],key:{p:p(0),b:[]},steps:[[{t:.4,p:p(1),b:[]},{t:.6,p:p(1),b:[]},{t:1,p:p(0),b:[]}]],time:2.6,
    label:"Carbon atoms in steel keep a layer of iron atoms from sliding",head:["","Did the layer slide?"],rows:[["Start","no push yet"],["After the push","no, C atoms are in the way"]],
    doing:["The same kind of push as in the silver drawing."],
    say:["Steel is an <b>alloy</b>, a mixture of iron and a little carbon. The small C atoms fit in the spaces between the Fe atoms. Each Fe is really a positive ion in a sea of mobile electrons, which aren’t drawn here. The force pushes on the top layer.","The top layer did not slide. The C atoms are in the way. This is why steel is <b>harder and less malleable</b> than pure iron.</p><p>Real steel has fewer C atoms than this, and a larger force can still bend it."]}; };

M.strike=(kind="metal",o={})=>{ if(!KIND[kind]) throw new Error("AS.MODELS.strike doesn't know "+kind); const X=KIND[kind](), over=X.over; X.uw=UW;
  X.over=(u,s,t)=>{ const [x,y,len]=X.arrow(u), op=u<=1||kind==="metal"?1:1-tm(u,1,1.2), k=Math.round(u); return (over?over(u,s,t):"")+`<g transform="scale(${n2(s)})">${force(x,y,len,op)}</g>`+(u<.03?word(Math.max(s>1.2?28:24,(x-len/2)*s),(y-(X.wy||15))*s,"force",{fs:s>1.2?16:13}):""); };
  if(X.ch) X.part=(i,u,x,y,s)=>{ const [e,q]=X.ch(i), k=X.r[i]/M.particleR(e,q); return M.particle(e,q,x,y,{s:s*k}); };
  return M.atomSteps(X,o); };
M.LAYERS=Object.keys(KIND);
})();
