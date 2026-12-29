/* particle-organic.js: reactions of organic molecules, one step at a time. Load after particle-kit.js and particle-reactions.js.

   AS.MODELS.organic("substitution")     CH4 + Cl2 -> CH3Cl + HCl
   AS.MODELS.organic("addition")         C2H4 + Br2 -> C2H4Br2
   AS.MODELS.organic("polymerization")   four C2H4 molecules join, the start of polyethylene
   AS.MODELS.organic("esterification")   CH3COOH + CH3OH -> CH3COOCH3 + H2O
   AS.MODELS.organic("saponification")   a fat + 3NaOH -> glycerol + 3 soap
   All give a plan {w, h, n, svg(u, t), say(step), label} for AS.MODELS.bohrView or a lab. {w:300} for phones.
   Only the bonds that change break. The rest of each molecule stays together. The order of the changes is simplified. */
(function(){
"use strict";
const A=window.AS, M=A&&A.MODELS; if(!M||!M.paths||M.organic) return;
const INK="#1b2328", RAD=Math.PI/180, UW=242, n2=v=>(+v).toFixed(2), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ease=t=>{ t=clamp(t,0,1); return t*t*(3-2*t); }, mix=(a,b,t)=>a+(b-a)*t, tm=(t,p,q)=>clamp((t-p)/(q-p),0,1);
const table=(head,rows,small)=>`<table class="gas-table"${small?' style="font-size:13.5px"':""}><thead><tr>${head.map(h=>`<th${small?' style="padding:6px 5px"':""}>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td style="${i===0&&String(c).length<9?"white-space:nowrap;":""}${small?"padding:6px 5px":""}">${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
/* the point at distance d from p, in a direction in degrees (0 = right, 90 = down) */
const at=(p,a,d)=>[p[0]+Math.cos(a*RAD)*d,p[1]+Math.sin(a*RAD)*d], CH=19.2, OH=19.8, CC=27.1, CO=27.5;

/* Each reaction: el = the atoms. key = the starting picture. steps = lists of pictures, {t: when it is reached (0 to 1), p: places, b: bonds [i, j, pairs]}.
   Places are in units. The picture is 242 units wide on every screen */
const RX={};

RX.substitution=()=>{ const el=["C","H","H","H","H","Cl","Cl"], me=(x,y)=>[[x,y],[x,y-CH],[x,y+CH],[x-CH,y]], b0=[[0,1,1],[0,2,1],[0,3,1],[0,4,1],[5,6,1]], b1=[[0,1,1],[0,2,1],[0,3,1],[0,5,1],[4,6,1]];
  return {h:140,el,key:{p:[...me(60,70),[60+CH,70],[186,86],[186,54]],b:b0},steps:[
    [{t:1,p:[...me(92,74),[92+CH,74],[136,88],[140,56.3]],b:b0}],
    [{t:.5,p:[...me(92,74),[131,40],[92+29.5,74],[153.2,40]],b:b1},{t:1,p:[...me(52,82),[166,56],[81.5,82],[188.2,56]],b:b1}]],
    label:"Methane and chlorine form chloromethane and hydrogen chloride",rows:[["Start","none","none"],["Molecules meet","none","none"],["After the reaction","C–H and Cl–Cl","C–Cl and H–Cl"]],
    doing:["The two molecules move together.","The Cl atoms move apart. One takes the place of an H atom."],
    say:["Equation: <b>CH<sub>4</sub> + Cl<sub>2</sub> → CH<sub>3</sub>Cl + HCl</b></p><p>Methane has only single bonds, so it is saturated. Chlorine reacts with it in ultraviolet light.","The molecules have met. One C–H bond and the Cl–Cl bond are about to break.","A Cl atom took the place of an H atom. The H atom bonded to the other Cl atom. This is <b>substitution</b>: an atom of a saturated hydrocarbon is replaced, and there are <b>two products</b>.</p><p>Real substitution happens in several smaller steps."]}; };

RX.addition=()=>{ const el=["C","C","H","H","H","H","Br","Br"], c=[121-CC/2,84], d=[121+CC/2,84], flat=[c,d,at(c,-120,CH),at(c,120,CH),at(d,-60,CH),at(d,60,CH)], bh=[[0,2,1],[0,3,1],[1,4,1],[1,5,1]], b0=[[0,1,2],...bh,[6,7,1]], bA=[[0,1,1],...bh,[0,6,1]], b1=[...bA,[1,7,1]], CB=30.7;
  /* one Br atom bonds above. The other goes around the end of the molecule and bonds below, so the two end on opposite sides. g = 0 to 1 on the way around */
  const full=[at(c,180,CH),at(c,97,CH)], way=g=>[c,d,...full,at(d,mix(-60,-83,g),CH),at(d,mix(60,0,ease(g/.7)),CH),at(c,-108,CB),at(d,mix(-42,72,g),mix(47,CB,tm(g,.5,1)**2))], STOP=[.15,.3,.45,.6,.72,.84,1];
  return {h:140,time:k=>k===2?3.8:2.6,el,key:{p:[...flat,[121-17.2,19],[121+17.2,19]],b:b0},steps:[[{t:1,p:[...flat,[121-17.2,41],[121+17.2,41]],b:b0}],[{t:.35,p:way(0),b:bA},...STOP.map(q=>({t:.35+.65*q,p:way(ease(q)),b:q<1?bA:b1,lin:true}))]],
    label:"Ethene and bromine form 1,2-dibromoethane",rows:[["Start","none","none"],["Molecules meet","none","none"],["After the reaction","one bond of C=C, and Br–Br","two C–Br"]],
    doing:["The Br<sub>2</sub> molecule moves toward the double bond.","The double bond becomes a single bond, and each C atom bonds to a Br atom."],
    say:["Equation: <b>C<sub>2</sub>H<sub>4</sub> + Br<sub>2</sub> → C<sub>2</sub>H<sub>4</sub>Br<sub>2</sub></b></p><p>Ethene has a C=C double bond, so it is unsaturated.","The Br<sub>2</sub> molecule has reached the double bond.","The double bond became a single bond, so each C atom could bond to one Br atom. No atoms were removed. This is <b>addition</b>: atoms are added at a double or triple bond, and there is <b>one product</b>: 1,2-dibromoethane. It is saturated.</p><p>Real addition happens in several smaller steps."]}; };

RX.polymerization=()=>{ const el=[], b0=[], x0=26.1, y=76, mono=(cx,cy)=>{ const c=[cx-CC/2,cy], d=[cx+CC/2,cy]; return [c,d,at(c,-120,CH),at(c,120,CH),at(d,-60,CH),at(d,60,CH)]; }, unit=j=>{ const c=[x0+2*j*CC,y], d=[x0+(2*j+1)*CC,y]; return [c,d,at(c,-90,CH),at(c,90,CH),at(d,-90,CH),at(d,90,CH)]; };
  const S=[mono(x0+CC/2+4,76),mono(110,38),mono(160,112),mono(209,42)], bonds=(j,m)=>{ const q=6*j; return [[q,q+1,m],[q,q+2,1],[q,q+3,1],[q+1,q+4,1],[q+1,q+5,1]]; };
  for(let j=0;j<4;j++) el.push("C","C","H","H","H","H"); const pic=k=>({t:1,p:[0,1,2,3].flatMap(j=>k&&j<=k?unit(j):S[j]),b:[0,1,2,3].flatMap(j=>[...bonds(j,k&&j<=k?1:2),...(j&&j<=k?[[6*j-5,6*j,1]]:[])]),open:k?[[0,180],[6*k+1,0]]:[]});
  return {h:150,el,key:pic(0),steps:[[pic(1)],[pic(2)],[pic(3)]],label:"Ethene molecules join to form a chain of polyethylene",head:["","Ethene molecules left","C atoms in the chain"],rows:[["Start",4,0],["Step 1",2,4],["Step 2",1,6],["Step 3",0,8]],
    doing:["Two ethene molecules join.","A third molecule joins the end of the chain.","A fourth molecule joins the end of the chain."],
    say:["Equation: <b><i>n</i> C<sub>2</sub>H<sub>4</sub> → (C<sub>2</sub>H<sub>4</sub>)<sub><i>n</i></sub></b></p><p>Ethene is the <b>monomer</b>, the small molecule that repeats. Four are shown.","The double bonds became single bonds. Each C atom could then bond to a C atom of the next molecule. The gray lines are bonds to the next part of the chain, which isn’t drawn yet.","Another ethene molecule joined the end.","Four monomers have joined. This is <b>addition polymerization</b>: many small unsaturated molecules join to form one long molecule, a <b>polymer</b>. Real polyethylene chains have thousands of C atoms. The chain is drawn straight here, but a real one bends."]}; };

RX.esterification=()=>{ const el=["C","C","O","O","H","H","H","H","O","C","H","H","H","H"], c=[62,66], m=[62-CC,66], acid=[m,c,at(c,-60,CO)], mH=[at(m,-90,CH),at(m,90,CH),at(m,180,CH)], o3=at(c,60,CO), alc=(o,h)=>[o,[o[0]+CO,o[1]],h||at(o,115,OH),at([o[0]+CO,o[1]],-90,CH),at([o[0]+CO,o[1]],90,CH),at([o[0]+CO,o[1]],0,CH)];
  const pic=(t,o,h4,A2,b)=>({t,p:[...acid,o,h4,...mH,...A2],b}), keep=[[0,1,1],[1,2,2],[0,5,1],[0,6,1],[0,7,1],[8,9,1],[9,11,1],[9,12,1],[9,13,1]], b0=[...keep,[1,3,1],[3,4,1],[8,10,1]], bw=[...keep,[3,4,1],[3,10,1]], b1=[...bw,[1,8,1]], wat=(x,y)=>[[x,y],at([x,y],-52,OH),at([x,y],52,OH)], w1=wat(84,146), w2=wat(166,146), h0=[o3[0]+OH,o3[1]];
  return {h:182,el,key:pic(0,o3,h0,alc([160,o3[1]]),b0),steps:[[pic(1,o3,h0,alc([128,o3[1]]),b0)],[pic(.45,w1[0],w1[1],alc([128,o3[1]],w1[2]),bw),pic(1,w2[0],w2[1],alc(o3,w2[2]),b1)]],
    label:"Ethanoic acid and methanol form methyl ethanoate and water",rows:[["Start","none","none"],["Molecules meet","none","none"],["After the reaction","C–O of the acid, O–H of the alcohol","C–O of the ester, O–H of water"]],
    doing:["The alcohol moves toward the –COOH group of the acid.","The –OH group of the acid and the H atom of the alcohol’s –OH group leave as water."],
    say:["Equation: <b>CH<sub>3</sub>COOH + CH<sub>3</sub>OH ⇌ CH<sub>3</sub>COOCH<sub>3</sub> + H<sub>2</sub>O</b></p><p>Left: ethanoic acid, an organic acid (<span style=\"white-space:nowrap\">–COOH</span>). Right: methanol, an alcohol (<span style=\"white-space:nowrap\">–OH</span>).","The –OH group of the alcohol is next to the –COOH group of the acid.","The –OH group of the acid and the H atom from the alcohol’s –OH group formed water. The rest joined to form methyl ethanoate, an <b>ester</b>. This is <b>esterification</b>: acid + alcohol → ester + water. Many esters have a sweet or fruity smell.</p><p>A strong acid, such as H<sub>2</sub>SO<sub>4</sub>, is the catalyst. Real esterification happens in several smaller steps."]}; };

RX.saponification=()=>{ const el=["C","C","C","H","H","H","H","H"], Y=[42,120,198], X=28, B=[[0,1,1],[1,2,1],[0,3,1],[0,4,1],[1,5,1],[2,6,1],[2,7,1]], back=[[X,Y[0]],[X,Y[1]],[X,Y[2]],at([X,Y[0]],180,CH),at([X,Y[0]],-90,CH),at([X,Y[1]],180,CH),at([X,Y[2]],180,CH),at([X,Y[2]],90,CH)];
  /* each row: O of the ester, C, O of C=O, the long tail, then O and H of OH-, and Na+ */
  for(let j=0;j<3;j++) el.push("O","C","O","tail","O","H","Na"); const row=(j,k)=>{ const y=Y[j], o=[X+CO,y], s=k===3?[24,58,24][j]:0 /* the soap ions are staggered, so that they do not look like one long molecule */, c=[X+2*CO+s,y], h=[c[0]+9.4,y+25.8]; return [o,c,[c[0]+9.4,y-25.8],[c[0]+50,y],k?h:[201.5,y+27],k===0?[201.5-OH,y+27]:k===1?[h[0]-OH,h[1]]:at(o,75,OH),k===3?[h[0]+25,y+27]:[225.5,y+27]]; };
  const bonds=(j,k)=>{ const q=8+7*j; return [[j,q,1],[q+1,q+2,2],[q+1,q+3,1],...(k<2?[[q,q+1,1],[q+4,q+5,1]]:[[q+1,q+4,1],[q,q+5,1]])]; }, pic=(t,K)=>({t,p:[...back,...K.flatMap((k,j)=>row(j,k))],b:[...B,...K.flatMap((k,j)=>bonds(j,k))]}), go=(j,k)=>[0,1,2].map(i=>i<j?3:i===j?k:0), step=j=>[pic(.42,go(j,1)),pic(.7,go(j,2)),pic(1,go(j,3))];
  return {h:247,el,ion:[12,19,26],key:pic(0,[0,0,0]),steps:[step(0),step(1),step(2)],label:"A fat and sodium hydroxide form glycerol and soap",head:["","NaOH left","Soap formed"],rows:[["Start",3,0],["Step 1",2,1],["Step 2",1,2],["Step 3",0,3]],
    doing:["An OH<sup>−</sup> ion moves to the first ester group.","An OH<sup>−</sup> ion moves to the second ester group.","An OH<sup>−</sup> ion moves to the third ester group."],
    say:["Equation: <b>fat + 3NaOH → glycerol + 3 soap</b></p><p>A fat molecule has three ester groups. Each C<sub>17</sub>H<sub>35</sub> box is a long chain of C and H atoms. Right: Na<sup>+</sup> and OH<sup>−</sup> ions. The mixture is heated. The C–C bonds on the left are drawn long to make room.","The first ester group broke apart. The C atom bonded to the O of the OH<sup>−</sup>, and the H went to the glycerol part. The long chain left as a C<sub>17</sub>H<sub>35</sub>COO<sup>−</sup> ion. With an Na<sup>+</sup> ion, it is <b>soap</b>, C<sub>17</sub>H<sub>35</sub>COONa.","The second ester group did the same.","All three chains are free. The part on the left is now <b>glycerol</b>, C<sub>3</sub>H<sub>5</sub>(OH)<sub>3</sub>. This is <b>saponification</b>: a fat reacts with a strong base to form glycerol and soap.</p><p>The charged end of the C<sub>17</sub>H<sub>35</sub>COO<sup>−</sup> ion is attracted to water, and the long chain is attracted to grease. The steps are simplified."]}; };

M.organic=(kind="substitution",o={})=>{ if(!RX[kind]) throw new Error("AS.MODELS.organic doesn't know "+kind); const X=RX[kind](); return M.atomSteps(X,{time:X.time||(kind==="saponification"?4.5:kind==="esterification"?k=>k===2?4.5:2:2.6),...o}); };
M.organic.RX=RX; /* particle-organic-more.js adds more reactions here */
/* a formula with its charge, as SVG text: "NH_4^+" */
const chem=(x,y,f,fs)=>`<text x="${n2(x)}" y="${n2(y)}" text-anchor="middle" font-family="InterSupSub,Inter,Arial,sans-serif" font-size="${fs}" font-weight="700" fill="${INK}">${f.replace(/_(\d)/g,'<tspan dy=".28em" font-size=".7em">$1</tspan><tspan dy="-.2em">\u200b</tspan>').replace(/\^(\S+)/g,'<tspan dy="-.42em" font-size=".72em">$1</tspan>')}</text>`;
/* the formula and the role under each particle while a step rests. words = one list for each step, [x, formula, role] */
/* the names under the particles. They move with the particles and stay on the screen. A name that changes fades out in the middle of the step, and the new one takes its place */
M.stepWords=(X,u,s,small)=>{ const k=Math.min(Math.floor(u+1e-6),X.words.length-1), v=clamp(u-k,0,1), W=X.words[k], N=v>1e-6?X.words[k+1]:null, y=q=>(X.h-q)*s; let z="";
  const put=([,f,role],x,op,part)=>{ if(op<.02) return; z+=`<g${op<.99?` opacity="${n2(op)}"`:""}>${part!==2?chem(x*s,y(small?28:23),f,small?15:18):""}${part!==1&&role?chem(x*s,y(small?11:9),role,small?13:15):""}</g>`; };
  if(!N){ W.forEach(w=>put(w,w[0],1)); return z; }
  const out=1-tm(v,.38,.5), into=tm(v,.5,.62), pair=W.length===N.length, e=ease(v);
  if(!pair){ W.forEach(w=>put(w,w[0],out)); N.forEach(w=>put(w,w[0],into)); return z; }
  /* X.nameAtoms = the atom that each name stays under */ const at=X.nameAtoms&&X.placeOf, P=at&&X.placeOf(u), P0=at&&X.placeOf(k), P1=at&&X.placeOf(k+1);
  /* names that would touch while the particles are close move apart a little */
  const wide=w=>Math.max(w[1].replace(/[_^]/g,"").length*(small?15:18)*.62,(w[2]||"").length*(small?13:15)*.56)/s, apart=(L,V)=>{ const o=[...L]; for(let n=0;n<3;n++) for(let i=1;i<o.length;i++){ const g=(wide(V[i-1])+wide(V[i]))/2+6/s-(o[i]-o[i-1]); if(g>0){ o[i-1]-=g/2; o[i]+=g/2; } } return o; };
  const xs=W.map((w,i)=>{ const q=N[i], j=at&&X.nameAtoms[i]; return at?P[j][0]+(w[0]-P0[j][0])*(1-e)+(q[0]-P1[j][0])*e:w[0]+(q[0]-w[0])*e; }), xw=apart(xs,W), xn=apart(xs,N);
  W.forEach((w,i)=>{ const q=N[i], x=xw[i]+(xn[i]-xw[i])*e; [1,2].forEach(part=>{ if(w[part]===q[part]) put(w,x,1,part); else { put(w,xw[i],out,part); put(q,xn[i],into,part); } }); });
  return z; };
M.chemText=chem;
/* the same for any reaction: {el, h, uw, key, steps, say, doing, rows, head, label}, as in RX above. uw = width in units.
   A picture can have q: charges in small circles, [atom, 1 or -1, direction]. cut = the moment (0 to 1) when the old charges go away.
   drift(place) = how far an atom drifts at rest, in units (.9 if left out). Ions packed in a crystal need less */
M.atomSteps=(X,o={})=>{ const W=o.w||460, small=W<430, s=W/(X.uw||UW), H=Math.round(X.h*s), LS=M.lineSizes(s), R=X.el.map((e,i)=>X.r&&X.r[i]?X.r[i]:e==="tail"?0:e==="Na"?M.particleR("Na",1):M.R[e]), N=X.steps.length, F=[]; let prev={t:0,...X.key};
  X.steps.forEach(S=>{ let a={...prev,t:0}; F.push(S.map(q=>{ const g=[a,q]; a=q; return g; })); prev=a; });
  const find=u=>{ const k=clamp(Math.ceil(u)-1,0,N-1), v=clamp(u-k,0,1), S=F[k], g=S.find(q=>v<=q[1].t)||S[S.length-1]; return [g[0],g[1],tm(v,g[0].t,g[1].t)]; };
  /* which atoms belong together, so that each molecule drifts as one piece */
  const groups=b=>{ const g=X.el.map((_,i)=>i), top=i=>g[i]===i?i:top(g[i]); b.forEach(([i,j])=>{ g[top(i)]=top(j); }); return X.el.map((_,i)=>top(i)); };
  const place=(u,t)=>{ const [a,b,v]=find(u), e=b.lin?v:ease(v), f=t==null?0:clamp(1-Math.abs(u-Math.round(u))*12,0,1), G=f?groups((u-Math.floor(u)>.5||v>=1?b:a).b):null; return a.p.map((p,i)=>[mix(p[0],b.p[i][0],e)+(f?Math.sin(t*1.3+G[i]*1.9)*f*(X.drift?X.drift(v>.5?b.p[i]:p):.9):0),mix(p[1],b.p[i][1],e)+(f?Math.cos(t*1.1+G[i]*2.3)*f*(X.drift?X.drift(v>.5?b.p[i]:p):.9):0)]); };
  const line=(p,q,m,op,c=INK,wide=1)=>{ const dx=q[0]-p[0], dy=q[1]-p[1], l=Math.hypot(dx,dy)||1; let d=""; for(let i=0;i<m;i++){ const k=(i-(m-1)/2)*LS.gap*wide; d+=`M${n2(p[0]*s-dy/l*k)} ${n2(p[1]*s+dx/l*k)}L${n2(q[0]*s-dy/l*k)} ${n2(q[1]*s+dx/l*k)}`; } return op<.02?"":`<path d="${d}" stroke="${c}" stroke-width="${n2(LS.bond)}"${op<.99?` opacity="${n2(op)}"`:""}/>`; };
  const svg=(u,t)=>{ const [a,b,v]=find(u), P=place(u,t), key=q=>q[0]*99+q[1]; let z=`<rect x="1" y="1" width="${W-2}" height="${H-2}" fill="${X.bg||"#fff"}"/>`+(X.under?X.under(u,s,t):""); const B0=new Map(a.b.map(q=>[key(q),q])), B1=new Map(b.b.map(q=>[key(q),q]));
    [...(a.open||[]).map(q=>[q,b.open&&b.open.some(r=>r[0]===q[0])?1:1-tm(v,0,.3)]),...(b.open||[]).filter(q=>!(a.open||[]).some(r=>r[0]===q[0])).map(q=>[q,tm(v,.7,1)])].forEach(([[i,g],op])=>{ z+=line(P[i],at(P[i],g,20),1,op,"#8a979d"); });
    B0.forEach((q,k)=>{ const r=B1.get(k), p=P[q[0]], w=P[q[1]]; if(!r) z+=line(p,w,q[2],1-tm(v,.02,.35)); else if(r[2]===q[2]) z+=line(p,w,q[2],1); else if(Math.min(q[2],r[2])>1){ /* triple to double, or back */ const k=ease(tm(v,.1,.7)); z+=line(p,w,q[2],1-k)+line(p,w,r[2],k); } else { const q2=ease(tm(v,.1,.7)), many=Math.max(q[2],r[2]), open=q[2]>r[2]?1-q2:q2; /* the two lines of a double bond close into one */ z+=open<.03?line(p,w,1,1):line(p,w,many,1,INK,open); } });
    B1.forEach((q,k)=>{ if(!B0.has(k)) z+=line(P[q[0]],P[q[1]],q[2],tm(v,.6,1)); });
    X.el.map((e,i)=>[e,i]).sort((p,q)=>R[p[1]]-R[q[1]]).forEach(([e,i])=>{ const [x,y]=[P[i][0]*s,P[i][1]*s]; const own=X.part&&X.part(i,u,x,y,s,t); z+=own!=null&&own!==false?own:e==="tail"?`<g data-el="tail"><rect x="${n2(x-33*s)}" y="${n2(y-10*s)}" width="${n2(66*s)}" height="${n2(20*s)}" rx="${n2(6*s)}" fill="#d9f2e3" stroke="${INK}" stroke-width="${n2(LS.out)}"/><text x="${n2(x)}" y="${n2(y+5*s)}" text-anchor="middle" font-family="Inter,Arial" font-size="${n2(small?14:19)}" font-weight="700" fill="${INK}">C<tspan dy=".28em" font-size=".7em">17</tspan><tspan dy="-.2em">H</tspan><tspan dy=".28em" font-size=".7em">35</tspan></text></g>`:e==="Na"?M.particle("Na",1,x,y,{s}):M.ball(e,x,y,R[i]*s,{letters:true}); });
    const sign=([i,g,dir],op)=>{ const c=at(P[i],dir,R[i]+5.5), r=4.3*s, x=c[0]*s, y=c[1]*s; if(op>.02) z+=`<g opacity="${n2(op)}"><circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}" fill="#fff" stroke="${INK}" stroke-width="1.3"/><path d="M${n2(x-r*.55)} ${n2(y)}h${n2(r*1.1)}${g>0?`M${n2(x)} ${n2(y-r*.55)}v${n2(r*1.1)}`:""}" stroke="${INK}" stroke-width="1.8"/></g>`; }, same=(L,q)=>(L||[]).find(w=>w[0]===q[0]&&w[1]===q[1]);
    (X.ion||[]).forEach(i=>sign([i,-1,138],1)); (a.q||[]).forEach(q=>{ const w=same(b.q,q); sign(w?[q[0],q[1],mix(q[2],w[2],ease(v))]:q,w?1:b.cut?+(v<b.cut):1-tm(v,.25,.55)); }); (b.q||[]).forEach(q=>{ if(!same(a.q,q)) sign(q,tm(v,.45,.75)); });
    return z+(X.over?X.over(u,s,t):"")+`<rect x="1" y="1" width="${W-2}" height="${H-2}" fill="none" stroke="${INK}" stroke-width="2"/>`; };
  const tell=k=>table(X.head||["","Bonds broken","Bonds formed"],X.rows.slice(0,k+1),small);
  return {w:W,h:H,n:N,svg,place,R,el:X.el,s,find,say:k=>`<p>${X.say[k]}</p>${tell(k)}`,doing:k=>`<p>${X.doing[k-1]}</p>${tell(k-1)}`,live:true,time:o.time||X.time||2.6,label:X.label}; };
})();
