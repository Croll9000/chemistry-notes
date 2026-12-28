/* particle-mechanisms.js: a reaction one elementary step at a time. Load after particle-organic.js.

   AS.MODELS.mechanism("iodide")    2H2O2 -> 2H2O + O2 with the catalyst I-, in two steps
   AS.MODELS.mechanism("NO3")       NO2 + CO -> NO + CO2 below 225 °C, in two steps with an intermediate
   AS.MODELS.mechanism("complex")   the same reaction in one collision, with the activated complex on a potential energy diagram
   All give a plan {w, h, n, svg(u, t), say(step), label} for AS.MODELS.bohrView or a lab. {w:300} for phones. */
(function(){
"use strict";
const A=window.AS, M=A&&A.MODELS; if(!M||!M.stepWords||M.mechanism) return;
const INK="#1b2328", RAD=Math.PI/180, OH=19.6, n2=v=>(+v).toFixed(2), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ease=t=>{ t=clamp(t,0,1); return t*t*(3-2*t); }, mix=(a,b,t)=>a+(b-a)*t, tm=(t,p,q)=>clamp((t-p)/(q-p),0,1);
const at=(p,a,d)=>[p[0]+Math.cos(a*RAD)*d,p[1]+Math.sin(a*RAD)*d], Y=60, KIND={};

/* the mechanism on the catalyst page of the site */
KIND.iodide=()=>{ /* 0 Ob, 1 Hb, 2 Oa, 3 Ha: the first H2O2. 4 I. 5 Oc, 6 Hc, 7 Od, 8 Hd: the second H2O2 */
  const two=()=>{ const c=[206,Y], d=[234,Y]; return [c,at(c,-105,OH),d,at(d,75,OH)]; }, h1=[[0,1,1],[2,3,1],[0,2,1]], h2=[[5,6,1],[7,8,1],[5,7,1]], ob=[34,Y], oa=[62,Y], w1=[[0,1,1],[0,3,1]];
  const wat=o=>[o,at(o,52,OH),at(o,-52,OH)], put=(o,hb,a,ha,i,R)=>[o,hb,a,ha,i,...R], W=wat([34,Y]), done=(i,a,c,d,hc,hd)=>[W[0],W[1],a,W[2],i,c,hc,d,hd];
  const b1=[...w1,[2,4,1],...h2], iq=[[4,-1,-45]], oq=a=>[[2,-1,a]], last=[166,Y], up=at(last,-52,OH), dn=at(last,52,OH), b2=[...w1,[2,6,1],[2,8,1],[5,7,2]];
  return {uw:270,h:152,el:["O","H","O","H","I","O","H","O","H"],key:{p:put(ob,at(ob,105,OH),oa,at(oa,-75,OH),[132,Y],two()),b:[...h1,...h2],q:iq},steps:[
    [{t:.35,p:put(ob,at(ob,105,OH),oa,at(oa,-75,OH),[100,Y],two()),b:[...h1,...h2],q:iq},{t:.6,p:put([30,Y],at([30,Y],80,OH),[66,Y],at([30,Y],-52,OH),[95,Y],two()),b:b1,q:oq(-90),cut:.5},{t:1,p:put(W[0],W[1],[103,Y],W[2],[132,Y],two()),b:b1,q:oq(-90)}],
    [...[-155,-130,-105,-80,-55,-30].map((g,i)=>({t:.045*(i+1),lin:1,p:put(W[0],W[1],at([133+i,Y+5],g,29),W[2],[133+i,Y+5],two()),b:b1,q:oq(-90)})),{t:.36,p:put(W[0],W[1],[168,Y],W[2],[139,Y],two()),b:b1,q:oq(-90)},{t:.68,p:done([132,Y],last,[213,Y],[243,Y],up,dn),b:b2,q:iq,cut:.5},{t:1,p:done([104,Y],last,[216,Y],[246,Y],up,dn),b:b2,q:iq}]],
    words:[[[48,"H_2O_2",""],[132,"I^−","catalyst"],[220,"H_2O_2",""]],[[38,"H_2O",""],[118,"IO^−","intermediate"],[220,"H_2O_2",""]],[[38,"H_2O",""],[104,"I^−","catalyst"],[170,"H_2O",""],[231,"O_2",""]]],time:4,
    label:"An iodide ion takes part in the decomposition of hydrogen peroxide and forms again",head:["","Equation"],rows:[["Overall","2H<sub>2</sub>O<sub>2</sub> → 2H<sub>2</sub>O + O<sub>2</sub>"],["Step 1","H<sub>2</sub>O<sub>2</sub> + I<sup>−</sup> → H<sub>2</sub>O + IO<sup>−</sup>"],["Step 2","H<sub>2</sub>O<sub>2</sub> + IO<sup>−</sup> → H<sub>2</sub>O + O<sub>2</sub> + I<sup>−</sup>"]],
    doing:["The I<sup>−</sup> ion takes an O atom from the first H<sub>2</sub>O<sub>2</sub> molecule.","The IO<sup>−</sup> ion reacts with the second H<sub>2</sub>O<sub>2</sub> molecule."],
    say:["Hydrogen peroxide decomposes very slowly on its own. The I<sup>−</sup> ion is a <b>catalyst</b>. The next steps show what it does.","The I<sup>−</sup> ion bonded to one of the O atoms and formed IO<sup>−</sup>. The rest of the molecule became water. IO<sup>−</sup> is an <b>intermediate</b>: it forms in one step and is used up in a later step.","The IO<sup>−</sup> was used up. Water, O<sub>2</sub> and an I<sup>−</sup> ion formed. The I<sup>−</sup> is back, so it can react again. <b>A catalyst is used in one step and formed again in a later step.</b></p><p>Add the two steps, and I<sup>−</sup> and IO<sup>−</sup> cancel. That leaves the overall equation."]}; };

const NO=27.7, NO3=24.9, CO=27.5;
/* the two elementary steps on the reaction mechanisms page of the site */
KIND.NO3=()=>{ /* 0 N1, 1 O1 (moves to N2), 2 O2. 3 N2, 4 O3, 5 O4 (moves to C). 6 C, 7 O5 */
  const a=x=>[[x,Y],[x+NO,Y],at([x,Y],134,NO)], b=(x,g=67)=>[[x,Y],at([x,Y],-g,NO),at([x,Y],g,NO)], c=x=>[[x,Y],[x+CO,Y]], no=x=>[[x,Y],[x-NO,Y]], co=[6,7,3], b0=[[0,1,1],[0,2,2],[3,4,2],[3,5,1],co], b1=[[0,2,2],[1,3,1],[3,4,2],[3,5,1],co], b2=[[0,2,2],[1,3,1],[3,4,2],[5,6,2],[6,7,2]];
  const tri=(x,r)=>{ const n=[x,Y]; return {n,o1:at(n,180-r,NO3),o3:at(n,-60-r,NO3),o4:at(n,60-r,NO3)}; }, S=(N,o1,o2,T,C)=>[N,o1,o2,T.n,T.o3,T.o4,...C], A0=a(42), B0=b(128), R=(x,r,C)=>{ const T=tri(x,r), q=no(56); return S(q[0],T.o1,q[1],T,C); };
  const A1=a(62), B1=b(121), T1=tri(118,0), last=[122,Y];
  return {uw:290,h:152,el:["N","O","O","N","O","O","C","O"],key:{p:[...A0,...B0,...c(226)],b:b0},steps:[
    [{t:.4,p:[...A1,...B1,...c(230)],b:b0},{t:.62,p:S([60,Y],T1.o1,at([60,Y],160,NO),T1,c(230)),b:b1},{t:1,p:R(128,0,c(230)),b:b1}],
    [{t:.25,p:R(140,60,c(230)),b:b1},{t:.4,p:R(160,60,c(222)),b:b1},{t:.65,p:(T=>S([56,Y],T.o1,[56-NO,Y],{...T,o4:[190,Y]},c(190+CO)))(tri(150,60)),b:b2},{t:1,p:[[56,Y],at(last,113,NO),[56-NO,Y],last,at(last,-113,NO),[204,Y],[204+CO,Y],[204+2*CO,Y]],b:b2}]],
    words:[[[42,"NO_2",""],[132,"NO_2",""],[240,"CO",""]],[[42,"NO",""],[128,"NO_3","intermediate"],[244,"CO",""]],[[42,"NO",""],[118,"NO_2",""],[232,"CO_2",""]]],time:4,
    label:"Nitrogen dioxide and carbon monoxide react in two steps",head:["","Equation"],rows:[["Overall","NO<sub>2</sub> + CO → NO + CO<sub>2</sub>"],["Step 1","NO<sub>2</sub> + NO<sub>2</sub> → NO<sub>3</sub> + NO"],["Step 2","NO<sub>3</sub> + CO → NO<sub>2</sub> + CO<sub>2</sub>"]],
    doing:["Two NO<sub>2</sub> molecules collide. An O atom moves from one to the other.","The NO<sub>3</sub> molecule collides with CO. An O atom moves to the C atom."],
    say:["Below 225&nbsp;°C, this reaction happens in two <b>elementary steps</b>. Each step is one collision between two molecules.","The first step made NO and NO<sub>3</sub>. NO<sub>3</sub> isn’t in the overall equation. It is an <b>intermediate</b>: it forms in one step and is used up in a later step.</p><p>Step 1 is the slow step, so it determines the rate of the whole reaction.","NO<sub>3</sub> gave an O atom to CO, which became CO<sub>2</sub>. The NO<sub>3</sub> became NO<sub>2</sub> again.</p><p>Add the two steps. NO<sub>3</sub> and one NO<sub>2</sub> are on both sides, so they cancel. That leaves the overall equation."]}; };

/* Activation energy 132 kJ/mol, as on the activated complex page. Heat of reaction -226 kJ/mol, from standard heats of formation (kJ/mol): NO 90.3, CO2 -393.5, NO2 33.2, CO -110.5 */
KIND.complex=()=>{ const y=46, a=(x,d=NO)=>[[x,y],[x+d,y],at([x,y],134,NO)], G={x0:34,x1:258,r:176,top:132,p:251}, gy=p=>p<.2?G.r:p<.5?mix(G.r,G.top,ease(tm(p,.2,.5))):p<.72?mix(G.top,G.p,ease(tm(p,.5,.72))):G.p, gx=p=>mix(G.x0,G.x1,p), prog=u=>u<=1?mix(.05,.5,u):mix(.5,.95,u-1);
  let d=null; const seg=(p,q,m,op,dash,s)=>{ if(op<.02) return ""; const L=M.lineSizes(s), dx=q[0]-p[0], dy=q[1]-p[1], l=Math.hypot(dx,dy)||1; let z=""; for(let i=0;i<m;i++){ const k=(i-(m-1)/2)*L.gap; z+=`M${n2(p[0]*s-dy/l*k)} ${n2(p[1]*s+dx/l*k)}L${n2(q[0]*s-dy/l*k)} ${n2(q[1]*s+dx/l*k)}`; } return `<path d="${z}" stroke="${INK}" stroke-width="${n2(L.bond)}"${dash?' stroke-dasharray="4 3"':""} opacity="${n2(op)}"/>`; };
  const under=(u,s,t)=>{ const P=d.place(u,t), small=s<1.3, old=1-tm(u,.7,.88), part=Math.min(tm(u,.7,.88),1-tm(u,1.12,1.3)), made=tm(u,1.12,1.3); let z=seg(P[0],P[1],1,old,0,s)+seg(P[0],P[1],1,part,1,s)+seg(P[1],P[3],1,part,1,s)+seg(P[1],P[3],2,made,0,s)+seg(P[3],P[4],3,1-made,0,s)+seg(P[3],P[4],2,made,0,s);
    let c=""; for(let i=0;i<=80;i++) c+=`${i?"L":"M"}${n2(gx(i/80)*s)} ${n2(gy(i/80)*s)}`; const p=prog(u), fs=small?13:15, tx=(x,yy,w,an="middle")=>`<text x="${n2(x*s)}" y="${n2(yy*s)}" text-anchor="${an}" font-family="InterSupSub,Inter,Arial,sans-serif" font-size="${fs}" font-weight="700" fill="${INK}">${w}</text>`;
    z+=`<path d="M${n2(26*s)} ${n2(98*s)}V${n2(264*s)}H${n2(264*s)}" fill="none" stroke="${INK}" stroke-width="2"/><path d="${c}" fill="none" stroke="#0e5f72" stroke-width="${small?3:3.6}" stroke-linecap="round"/><g transform="translate(${n2(17*s)} ${n2(181*s)}) rotate(-90)">${tx(0,0,"Potential energy")}</g>`+tx(145,279,"Reaction progress")+M.chemText(60*s,(G.r-9)*s,"NO_2 + CO",fs)+M.chemText(237*s,(G.p-9)*s,"NO + CO_2",fs);
    /* the two energies, drawn to the same scale. Each one stays once it is reached */
    const E1=tm(u,.93,1), E2=tm(u,1.93,2), arrow=(x,a,b)=>{ const g=Math.sign(b-a); return `<path d="M${n2(x*s)} ${n2(a*s)}V${n2((b-g*5)*s)}" stroke="#E8590C" stroke-width="2.4"/><path d="M${n2(x*s)} ${n2(b*s)}l${n2(-3.6*s)} ${n2(-g*7*s)}h${n2(7.2*s)}Z" fill="#E8590C"/>`; };
    if(E1>.02) z+=`<g opacity="${n2(E1)}"><path d="M${n2(gx(.2)*s)} ${n2(G.r*s)}H${n2(258*s)}" stroke="#5f6b72" stroke-width="1.5" stroke-dasharray="4 4"/>${arrow(143,G.r-1,G.top+6)}${tx(112,G.r+16,"132 kJ/mol")}</g>`; if(E2>.02) z+=`<g opacity="${n2(E2)}">${arrow(199,G.r+1,G.p-3)}${tx(small?266:206,G.r+30,"226 kJ/mol",small?"end":"start")}</g>`;
    if(u>.9) z+=`<g opacity="${n2(tm(u,.9,1))}">${tx(146,G.top-13,"activated complex")}</g>`; return z+`<circle class="lp" cx="${n2(gx(p)*s)}" cy="${n2(gy(p)*s)}" r="${small?6:7.5}" fill="#E8590C" stroke="${INK}" stroke-width="1.6"/>`; };
  const X={uw:270,h:286,el:["N","O","O","C","O"],drift:()=>.5,under,key:{p:[...a(52),[200,y],[200+CO,y]],b:[[0,2,2]]},steps:[[{t:1,p:[...a(84,33),[150,y],[150+CO,y]],b:[[0,2,2]]}],[{t:1,p:[[62,y],[186,y],[62-NO,y],[186+CO,y],[186+2*CO,y]],b:[[0,2,2]]}]],time:4,
    label:"The activated complex of nitrogen dioxide and carbon monoxide, on a potential energy diagram",head:["","N–O bond","C–O bond"],rows:[["Before the collision","whole","none"],["Activated complex","partly broken","partly formed"],["After the reaction","broken","formed"]],
    doing:["The molecules move closer. Potential energy goes up as the N–O bond stretches.","The N–O bond breaks and the C–O bond forms. Potential energy goes down."],
    say:["Equation: <b>NO<sub>2</sub> + CO → NO + CO<sub>2</sub></b></p><p>At high temperatures, this reaction happens in one collision. The orange dot shows the potential energy of the molecules.","This is the <b>activated complex</b>, at the top of the curve. One bond is partly broken and another is partly formed (dashed lines). The molecules needed 132 kJ/mol to get here. That is the <b>activation energy</b> (arrow pointing up).","The O atom moved from N to C. The products have 226 kJ/mol <b>less</b> potential energy than the reactants, so the reaction is <b>exothermic</b> (arrow pointing down)."]};
  X.ready=q=>{ d=q; }; return X; };

M.mechanism=(kind="iodide",o={})=>{ if(!KIND[kind]) throw new Error("AS.MODELS.mechanism doesn't know "+kind); const X=KIND[kind](), small=(o.w||460)<430; if(X.words){ if(small) X.h+=10; X.over=(u,s)=>M.stepWords(X,u,s,small); } const d=M.atomSteps(X,o); if(X.ready) X.ready(d); return d; };
M.MECHANISMS=Object.keys(KIND);
})();
