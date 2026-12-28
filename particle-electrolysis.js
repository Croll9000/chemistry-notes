/* particle-electrolysis.js: a battery drives a reaction that isn't spontaneous. Load after particle-organic.js.

   AS.MODELS.electrolysis("NaCl")    melted NaCl: Na at the cathode, Cl2 at the anode
   AS.MODELS.electrolysis("plate")   silver from the anode covers a copper object, the cathode
   Both give a plan {w, h, n, svg(u, t), say(step), label} for AS.MODELS.bohrView or a lab. {w:300} for phones.
   Every electron that leaves the anode goes through the wire and the battery to the cathode. */
(function(){
"use strict";
const A=window.AS, M=A&&A.MODELS; if(!M||!M.atomSteps||M.electrolysis) return;
const {word,electron}=M.paths, INK="#1b2328", n2=v=>(+v).toFixed(2), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ease=t=>{ t=clamp(t,0,1); return t*t*(3-2*t); }, tm=(t,p,q)=>clamp((t-p)/(q-p),0,1), WY=34, TOP=102, H=262, LOW=H-26, KIND={};
/* the same battery as in every circuit on the site */
const battery=(x,y,k)=>`<g transform="translate(${n2(x)} ${n2(y)}) scale(${n2(k)})"><rect x="-32" y="-13" width="56" height="26" rx="5" fill="#2c3438" stroke="#111" stroke-width="1.5"/><rect x="22" y="-10" width="10" height="20" rx="2" fill="#c8743f" stroke="#6b3618" stroke-width="1.2"/><path d="M-26 0h11M5 0h11M10.500 -5.500v11" stroke="#fff" stroke-width="2.6"/></g>`;
/* a point on a path, at a part 0 to 1 of its length */
const along=(L,k)=>{ const D=L.slice(1).map((p,i)=>Math.hypot(p[0]-L[i][0],p[1]-L[i][1])); let r=clamp(k,0,1)*D.reduce((a,b)=>a+b,0); for(let i=0;i<D.length;i++){ if(r<=D[i]) return L[i].map((v,j)=>v+(L[i+1][j]-v)*(D[i]?r/D[i]:0)); r-=D[i]; } return L[L.length-1]; };
/* xc, xa: where the wire meets the cathode and the anode. top: the top of the electrodes */
const scene=(xc,xa,top,fill)=>s=>`<path d="M${n2(xc*s)} ${n2(top*s)}V${n2(WY*s)}H${n2(xa*s)}V${n2(top*s)}" fill="none" stroke="#7a8790" stroke-width="${n2(4.4*s)}" stroke-linejoin="round"/><rect x="${n2(12*s)}" y="${n2(TOP*s)}" width="${n2(276*s)}" height="${n2((LOW-TOP)*s)}" fill="${fill}"/><path d="M${n2(12*s)} ${n2((TOP-10)*s)}V${n2(LOW*s)}H${n2(288*s)}V${n2((TOP-10)*s)}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
const signs=(s,small,c="cathode (−)",a="anode (+)")=>word(8*s,(H-9)*s,c,{a:"start",fs:small?13:16})+word(292*s,(H-9)*s,a,{a:"end",fs:small?13:16});

KIND.NaCl=()=>{ /* 0-3 Na, 4-7 Cl. 0, 1 and 4, 5 react */ const el=["Na","Na","Na","Na","Cl","Cl","Cl","Cl"], r=[12.5,12.5,12.5,12.5,16,16,16,16], rest=[[172,212],[174,124]], cl=[[126,180],[164,164]], y=[150,190], face=50, faceA=250;
  const p0=[[124,134],[92,208],...rest,[216,136],[212,190],...cl], near=[[face+13,y[0]],[face+13,y[1]],...rest,[faceA-16.5,152],[faceA-16.5,188],...cl], made=[[face+16,y[0]],[face+16,y[1]],...near.slice(2,4),[faceA-14,154.1],[faceA-14,185.9],...cl], out=[[face+48,119],[face+16,119],...rest,[196,82],[227.8,82],...cl];
  const way=i=>[[faceA+4,[152,188][i]],[260,[152,188][i]],[260,WY],[40,WY],[40,y[i]],[face+1,y[i]]], go=[.16,.06], v2=u=>u-1, gone=(i,u)=>v2(u)>=go[i], came=(i,u)=>v2(u)>=go[i]+.72, bar=(x,s)=>`<rect x="${n2(x*s)}" y="${n2(80*s)}" width="${n2(20*s)}" height="${n2(142*s)}" rx="2" fill="#6d7880" stroke="${INK}" stroke-width="1.8"/>`, base=scene(40,260,82,"#fdf0d8");
  const part=(i,u,x,y,s)=>i<2?(came(i,u)?M.particleAtom("Na",x,y,15.5*s):null):i===4||i===5?(gone(i-4,u)?M.particleAtom("Cl",x,y,12*s):M.particle("Cl",-1,x,y,{s})):M.particle(el[i],i<4?1:-1,x,y,{s});
  return {uw:300,h:H,el,r,part:(i,u,x,y,s)=>part(i,u,x,y,s)??M.particle("Na",1,x,y,{s}),drift:p=>p[0]<face+14||p[0]>faceA-18?.3:1.2,under:(u,s)=>base(s)+bar(30,s)+bar(250,s),
    over:(u,s)=>{ let z=""; [0,1].forEach(i=>{ const k=(v2(u)-go[i])/.72; if(k>0&&k<1){ const [x,yy]=along(way(i),k); z+=electron(x*s,yy*s,5.5*s); } }); return z+battery(150*s,WY*s,s)+signs(s,s<1.3); },
    key:{p:p0,b:[]},steps:[[{t:1,p:near,b:[]}],[{t:.3,p:near,b:[]},{t:.6,p:made,b:[[4,5,1]]},{t:1,p:made,b:[[4,5,1]]}],[{t:.5,p:[out[0],...made.slice(1,4),[212.800,110.8],[235.2,133.2],...cl],b:[[4,5,1]]},{t:1,p:out,b:[[4,5,1]]}]],time:k=>k===2?6:3,
    label:"Electrolysis of melted sodium chloride",head:["","Na<sup>+</sup>","Cl<sup>−</sup>","Na","Cl<sub>2</sub>"],rows:[["Start",4,4,0,0],["Ions move",4,4,0,0],["Electrons move",2,2,2,1],["Products leave",2,2,2,1]],
    doing:["The ions move to the electrode with the opposite charge.","The battery moves electrons from the anode to the cathode.","The products move away from the electrodes."],
    say:["Equation: <b>2NaCl(ℓ) → 2Na(ℓ) + Cl<sub>2</sub>(g)</b></p><p>The NaCl is melted, so its ions can move. The reaction is <b>nonspontaneous</b>: it needs energy from the battery.","Na<sup>+</sup> ions moved to the negative electrode, the <b>cathode</b>. Cl<sup>−</sup> ions moved to the positive electrode, the <b>anode</b>.","Oxidation at the anode: <b>2Cl<sup>−</sup> → Cl<sub>2</sub> + 2e<sup>−</sup></b></p><p>Reduction at the cathode: <b>2Na<sup>+</sup> + 2e<sup>−</sup> → 2Na</b></p><p>The two electrons went through the wire and the battery.","Chlorine gas bubbles out. The sodium is a liquid that is less dense than the melted salt, so it floats up. A real cell keeps the two products apart, because they would react and form NaCl again.</p><p>An <b>electrolytic cell</b> turns electrical energy into chemical energy."]}; };

KIND.plate=()=>{ /* 0-11 Cu, 12-23 Ag of the anode, 24-25 Ag+ in the solution, 26-27 NO3- */ const el=[], p=[], r=[], S=.8, R=10.8, D=22, y=i=>TOP+5+D*i /* the metal ends just above the bottom */, add=(e,q,rr)=>{ el.push(e); p.push(q); r.push(rr); return el.length-1; };
  for(let i=0;i<6;i++) for(const x of [26,48]) add("Cu",[x,y(i)],R); for(let i=0;i<6;i++) for(const x of [252,274]) add("Ag",[x,y(i)],R); const ions=[add("Ag",[100,134],R),add("Ag",[104,210],R)], front=[12+2*1,12+2*3], no=[add("NO3",[152,150],24),add("NO3",[162,206],24)], row=[1,3], stick=48+D;
  let cur=p; const go=(t,m)=>{ cur=cur.map((q,i)=>m[i]||q); return {t,p:cur,b:[]}; }, steps=[0,1].map(j=>[go(.3,{[ions[j]]:[stick+4,y(row[j])]}),go(.45,{[front[j]]:[252-R-14,y(row[j])]}),go(1,{[front[j]]:[[208,132],[212,190]][j],[ions[j]]:[stick,y(row[j])]})]);
  const way=j=>[[252,y(row[j])],[263,y(row[j])],[263,WY],[37,WY],[37,y(row[j])],[60,y(row[j])]], base=scene(37,263,TOP-4,"#eef7fd"), G0=.3, G1=.92, plus=(i,u)=>{ const j=front.indexOf(i), k=ions.indexOf(i); return j>=0?u-j>=G0:k>=0?u-k<G1:false; };
  return {uw:300,h:H,el,r,drift:q=>q[0]<80||q[0]>240?.12:1.2,under:(u,s)=>base(s),part:(i,u,x,yy,s)=>el[i]==="NO3"?M.particle("NO3",-1,x,yy,{s:s*24/37.4}):plus(i,u)?M.particle("Ag",1,x,yy,{s:s*.67}):M.particleAtom(el[i],x,yy,R*s),
    over:(u,s)=>{ let z=""; [0,1].forEach(j=>{ const k=(u-j-G0)/(G1-G0); if(k>0&&k<1){ const [x,yy]=along(way(j),k); z+=electron(x*s,yy*s,5.5*s); } }); return z+battery(150*s,WY*s,s)+signs(s,s<1.3,"copper cathode (−)","silver anode (+)"); },
    key:{p,b:[]},steps,time:6,label:"Silver from the anode covers a copper object",head:["","Ag on the object","Ag in the anode","Ag<sup>+</sup> in the solution"],rows:[["Start",0,12,2],["First atom",1,11,2],["Second atom",2,10,2]],
    doing:["An Ag atom at the anode loses an electron and goes into the solution as Ag<sup>+</sup>. The electron goes to the cathode, where an Ag<sup>+</sup> ion gains it.","The same thing happens again."],
    say:["The copper object is connected to the negative side of the battery, so it is the <b>cathode</b>. The silver bar is the <b>anode</b>. The solution has Ag<sup>+</sup> and NO<sub>3</sub><sup>−</sup> ions.","Oxidation at the anode: <b>Ag(s) → Ag<sup>+</sup>(aq) + e<sup>−</sup></b></p><p>Reduction at the cathode: <b>Ag<sup>+</sup>(aq) + e<sup>−</sup> → Ag(s)</b></p><p>One Ag atom is now on the copper.","A second Ag atom covers more of the copper. The anode gets smaller, and the number of Ag<sup>+</sup> ions in the solution stays the same. This is <b>electroplating</b>.</p><p>Only two atoms are shown. A real coating has thousands of layers of atoms."]}; };

M.electrolysis=(kind="NaCl",o={})=>{ if(!KIND[kind]) throw new Error("AS.MODELS.electrolysis doesn't know "+kind); return M.atomSteps(KIND[kind](),o); };
})();
