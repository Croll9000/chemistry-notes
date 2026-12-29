/* particle-rust.js: iron rusts under a drop of water, atom by atom. Load after particle-organic.js.

   AS.MODELS.rust()   4Fe + 3O2 -> 2Fe2O3 in three steps: iron is oxidized, oxygen is reduced, rust forms.
   Gives a plan {w, h, n, svg(u, t), say(step), label} for AS.MODELS.bohrView or a lab. {w:300} for phones.
   Every atom is followed: 4 Fe, 3 O2 and 4 H2O at the start, and 2 Fe2O3 and 4 H2O at the end. The charges balance at every step. */
(function(){
"use strict";
const A=window.AS, M=A&&A.MODELS; if(!M||!M.atomSteps||M.rust) return;
const {word,electron}=M.paths, INK="#1b2328", WATER="#eef7fd", RAD=Math.PI/180, OH=19.8, n2=v=>(+v).toFixed(2), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ease=t=>{ t=clamp(t,0,1); return t*t*(3-2*t); }, mix=(a,b,t)=>a+(b-a)*t, tm=(t,p,q)=>clamp((t-p)/(q-p),0,1);
const at=(p,a,d)=>[p[0]+Math.cos(a*RAD)*d,p[1]+Math.sin(a*RAD)*d];

M.rust=(o={})=>{ const UW=280, h=305, D=23, RF=11, top=h-3*D-2, X0=2+D/2, col=i=>X0+i*D, rowY=[top+D/2,top+D*1.5,top+D*2.5], PIT=[0,1,2,3];
  /* atoms: 0-3 Fe, 4-9 O of the three O2, then four H2O (O, H, H) from 10 */
  const el=["Fe","Fe","Fe","Fe","O","O","O","O","O","O"], W0=10; for(let i=0;i<4;i++) el.push("O","H","H"); const r=el.map(e=>e==="Fe"?RF:M.R[e]), d2=(L=>Math.hypot(L[0].x-L[1].x,L[0].y-L[1].y)/2)(M.atoms("O2",0,0,{s:1}));
  const oxy=([x,y],a)=>[at([x,y],a,-d2),at([x,y],a,d2)], wat=(c,a,b)=>[c,at(c,a,OH),at(c,b,OH)], flat=L=>L.reduce((t,q)=>t.concat(q),[]);
  const feTop=PIT.map(i=>[col(i),rowY[0]]), feUp=[[18,206],[40,166],[64,206],[83,166]], o3=[[46,46],0];
  /* oxygen and water before they meet, then two groups. In each one, O2 lies on the iron, so electrons go straight from the iron to it, and a water molecule is above each O atom */
  const o2a=[[[146,192],40],[[226,186],-30]], w0=[[[118,118],70,104],[[250,54],110,-104],[[166,86],120,-104],[[212,122],60,104]], sy=top-r[4]-1, wy=sy-r[4]-3-M.R.H-OH, G=[150,232].map(cx=>({o:oxy([cx,sy],0),l:[cx-d2,wy],r:[cx+d2,wy]}));
  const water=j=>[wat(G[j].l,90,194),wat(G[j].r,90,-14)]; /* H atom 1 points at the O2 */
  const water0=w0.map(([c,a,turn])=>wat(c,a,a+turn)), who=[[0,2],[3,1]]; /* the two waters of each group: left, right */
  const wIdx=k=>W0+3*k, bw=[0,1,2,3].flatMap(k=>[[wIdx(k),wIdx(k)+1,1],[wIdx(k),wIdx(k)+2,1]]), bo=[[4,5,2],[6,7,2],[8,9,2]];
  const pic=(t,F,O,W,b,q,lin)=>({t,p:[...F,...flat(O),...flat(W)],b,q:q||[],lin}), startO=[oxy(...o2a[0]),oxy(...o2a[1]),oxy(...o3)];
  const put=L=>{ const W=[]; who.forEach((p,j)=>p.forEach((k,s)=>{ W[k]=L[j][s]; })); return W; }, met=put([water(0),water(1)]), metO=[G[0].o,G[1].o,oxy(...o3)];
  /* after the electrons arrive: each O of the O2 takes the nearest H. Eight OH- */
  const OHs=who.flatMap((p,j)=>p.flatMap((k,s)=>[[4+2*j+s,wIdx(k)+1],[wIdx(k),wIdx(k)+2]])), bOH=[...OHs.map(([a,b])=>[a,b,1]),bo[2]];
  const made=((O,W)=>{ G.forEach((g,j)=>who[j].forEach((k,z)=>{ const c=at(z?g.r:g.l,-90,8); W[k]=[c,at(g.o[z],-90,OH),at(c,z?-14:194,OH)]; O[j]=g.o; })); return [O,W]; })([null,null,oxy(...o3)],[]);
  /* pictures of the eight OH-: a place for O and a direction for H */
  const ohPic=(t,F,O3,spots,bonds)=>{ const p=[...F,...Array(18).fill([0,0])]; p[8]=O3[0]; p[9]=O3[1]; OHs.forEach(([a,b],i)=>{ p[a]=spots[i][0]; p[b]=at(spots[i][0],spots[i][1],OH); }); return {t,p,b:bonds,q:OHs.map(([a],i)=>[a,-1,spots[i][2]])}; };
  /* each one: place, direction of its H atom, direction of its charge sign */
  const CX=[106,146,206,246], yA=48, yD=88, low=[204,210,206,202], high=[134,146,140,130], S1=[], S2=[], S3=[], pairs=[0,1,2,3].map(i=>[2*i,2*i+1]); /* four columns. An H atom moves up from each lower OH- (donor) to the upper one (acceptor) */
  pairs.forEach(([d,a],i)=>{ const side=i%2?-14:194; S1[d]=[[CX[i],low[i]],-90,90]; S1[a]=[[CX[i],high[i]],side,-90]; S2[d]=S1[d]; S2[a]=S3[a]=[[CX[i],yA],side,-90]; S3[d]=[[CX[i],yD],-90,90]; });
  const g=27.5, xs=k=>104+15+k*g, y1=top-16, y2=y1-29, oS=[[xs(0),y1],[xs(2),y1],[xs(4),y1],[xs(1),y2],[xs(3),y2],[xs(5),y2]], fS=[[xs(1),y1],[xs(3),y1],[xs(2),y2],[xs(4),y2]];
  const F1=[feUp[0],feUp[1],fS[0],fS[1]], donors=pairs.map(([a])=>OHs[a][0]), gone=pairs.map(([a])=>OHs[a][1]), acc=pairs.map(([,b])=>OHs[b]), bEnd=[...acc.map(([a,b])=>[a,b,1]),...acc.map(([a],i)=>[a,gone[i],1])];
  const swap=(t,F,O3,spotO)=>{ const p=ohPic(t,F,O3,S3,[]).p; acc.forEach(([a],i)=>{ p[gone[i]]=at(p[a],90,OH); }); donors.forEach((a,i)=>{ p[a]=spotO&&spotO[i]||[CX[i],yD+7]; }); return {t,p,b:bEnd,q:[],cut:.5}; }; /* halfway between pictures 3 and 4 (u = 2.43) the H atoms move and all charges change together */
  const O3a=oxy(...o3), Fz=[fS[2],fS[3],fS[0],fS[1]];
  const X={el,r,h,uw:UW,bg:WATER,time:k=>k===3?9:k===2?6:3.6,key:pic(0,feTop,startO,water0,[...bo,...bw]),steps:[
    [pic(.4,feTop,startO,water0,[...bo,...bw]),pic(1,feUp,startO,water0,[...bo,...bw])],
    [pic(.36,feUp,metO,met,[...bo,...bw]),pic(.46,feUp,metO,met,[...bo,...bw]),pic(.62,feUp,made[0],made[1],bOH,OHs.map(([a],i)=>[a,-1,i%2?-90:i%4?0:180])),ohPic(1,feUp,O3a,S1,bOH)],
    [ohPic(.12,feUp,O3a,S2,bOH),ohPic(.24,feUp,O3a,S3,bOH),ohPic(.36,F1,O3a,S3,bOH),swap(.5,F1,[[28,46],[64,46]]),swap(.58,F1,[[28,84],[70,116]]),swap(.68,F1,[[44,116],oS[0]],[null,oS[1],null,oS[2]])]],
    label:"Iron, oxygen and water react and rust forms",head:["","Fe<sup>2+</sup>","e<sup>−</sup>","O<sub>2</sub>","H<sub>2</sub>O","OH<sup>−</sup>","Fe<sub>2</sub>O<sub>3</sub>"],rows:[["Start",0,0,3,4,0,0],["Iron oxidized",4,8,3,4,0,0],["Oxygen reduced",4,0,1,0,8,0],["Rust formed",0,0,0,4,0,2]],
    doing:["Four Fe atoms lose electrons and leave the metal as ions. The electrons stay in the metal.","The electrons move through the iron to the O<sub>2</sub> molecules on its surface.","The ions and the last O<sub>2</sub> molecule react."],
    say:["This is a close-up of iron under a drop of water. O<sub>2</sub> from the air has dissolved in the water. Most of the water molecules are not drawn.",
      "Oxidation: <b>4Fe(s) → 4Fe<sup>2+</sup>(aq) + 8e<sup>−</sup></b></p><p>Each Fe atom lost two electrons and left the metal as an Fe<sup>2+</sup> ion. A small pit is left behind. The electrons can move through the iron.",
      "Reduction: <b>2O<sub>2</sub>(aq) + 4H<sub>2</sub>O(l) + 8e<sup>−</sup> → 8OH<sup>−</sup>(aq)</b></p><p>O<sub>2</sub> gained the electrons at another place on the iron. Electrons can’t travel through the water, so O<sub>2</sub> has to touch the iron. The circled minus signs show the charge of each OH<sup>−</sup> ion.",
      "<b>4Fe<sup>2+</sup>(aq) + O<sub>2</sub>(aq) + 8OH<sup>−</sup>(aq) → 2Fe<sub>2</sub>O<sub>3</sub>(s) + 4H<sub>2</sub>O(l)</b></p><p>Each Fe<sup>2+</sup> ion lost one more electron and became Fe<sup>3+</sup>. The last O<sub>2</sub> gained these four electrons. The Fe<sup>3+</sup> and O<sup>2−</sup> ions formed rust.</p><p>Overall: <b>4Fe(s) + 3O<sub>2</sub>(g) → 2Fe<sub>2</sub>O<sub>3</sub>(s)</b></p><p>Water is needed because the ions move through it. It also reacts in step 2 and forms again in step 3, so it isn’t in the overall equation.</p><p>Real rust also has water in it, Fe<sub>2</sub>O<sub>3</sub>·<i>x</i>H<sub>2</sub>O, and it forms in more steps."]};
  /* the end of step 3: the second row of the rust */
  { const L=X.steps[2], last=L[5]; const b=JSON.parse(JSON.stringify(last)); const a=JSON.parse(JSON.stringify(last)); a.t=.76; a.p[0]=[100,168]; a.p[1]=[150,150]; b.t=.84; b.p[0]=Fz[0]; b.p[1]=Fz[1]; const c=JSON.parse(JSON.stringify(b)); c.t=1; c.p[8]=oS[3]; c.p[donors[0]]=oS[4]; c.p[donors[2]]=oS[5]; const over=JSON.parse(JSON.stringify(c)); over.t=.93; [8,donors[0],donors[2]].forEach(i=>{ over.p[i][1]=142; }); L.push(a,b,over,c); }
  const inRust=[8,9,...donors], corner=k=>[2+D*k,rowY[1]+D/2], er=s=>Math.min(6.5,5.2*s);
  X.under=(u,s,t)=>{ let z=""; const shake=i=>t==null?[0,0]:[.5*Math.sin(17*t+i*2.1),.5*Math.sin(14.3*t+i*3.7)]; for(let j=0;j<3;j++) for(let i=0;i<12;i++){ if(!j&&PIT.includes(i)) continue; const q=shake(i+12*j); z+=M.particleAtom("Fe",col(i)*s+q[0],rowY[j]*s+q[1],RF*s); } return z; };
  X.part=(i,u,x,y,s)=>{ if(i<4){ if(u<.2) return M.particleAtom("Fe",x,y,RF*s); return M.particle("Fe",u>=2.43?3:2,x,y,{s}); } const w=inRust.includes(i)?tm(u,2.43,2.5):0; if(u<2.43||!inRust.includes(i)) return null; const R=mix(M.R.O,15,w); return M.particle("O",-2,x,y,{s:s*R/15}); };
  /* two electrons for each Fe atom. They go through the iron, then four go to each O2 */
  X.over=(u,s)=>{ let z=""; if(u>.05&&u<2) for(let i=0;i<8;i++){ const f=Math.floor(i/2), a=[col(f)+(i%2?5.5:-5.5),rowY[0]-6], k1=corner(1+i), k2=corner(4+i), O=G[i<4?0:1].o[i%4<2?0:1], to=[O[0]+(i%2?6:-6),O[1]+9.5], v1=ease(tm(u,.16,.38)), v2=ease(tm(u,1,1.34)), v3=ease(tm(u,1.36+.012*(i%4),1.46+.012*(i%4))); let p=[mix(a[0],k1[0],v1),mix(a[1],k1[1],v1)]; p=[mix(p[0],k2[0],v2),mix(p[1],k2[1],v2)]; p=[mix(p[0],to[0],v3),mix(p[1],to[1],v3)]; const op=Math.min(tm(u,.05,.14),1-tm(u,1.51,1.58)); if(op>0) z+=`<g opacity="${n2(op)}">${electron(p[0]*s,p[1]*s,er(s))}</g>`; }
    return z; };
  return M.atomSteps(X,o); };
})();
