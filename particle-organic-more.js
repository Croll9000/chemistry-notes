/* particle-organic-more.js: more reactions of organic molecules, one step at a time. Load after particle-organic.js.

   AS.MODELS.organic("amide")          CH3COOH + C2H5NH2 -> CH3CONHC2H5 + H2O
   AS.MODELS.organic("etherification") 2 C2H5OH -> C2H5OC2H5 + H2O
   AS.MODELS.organic("dehydration")    C2H5OH -> C2H4 + H2O
   AS.MODELS.organic("cracking")       C8H18 -> C6H14 + C2H4
   AS.MODELS.organic("oxidation")      C2H5OH -> CH3CHO -> CH3COOH
   AS.MODELS.organic("fermentation")   C6H12O6 -> 2 C2H5OH + 2 CO2
   The molecules are the same as on the lesson pages. The order of the changes is simplified. */
(function(){
"use strict";
const A=window.AS, M=A&&A.MODELS; if(!M||!M.organic||!M.organic.RX||M.organic.RX.amide) return;
const RX=M.organic.RX, RAD=Math.PI/180, CH=19.2, OH=19.8, CC=27.1, CO=27.5;
const at=(p,a,d)=>[p[0]+Math.cos(a*RAD)*d,p[1]+Math.sin(a*RAD)*d], go=(p,dx,dy=0)=>[p[0]+dx,p[1]+dy];

/* A reaction is written with names: C1, O2, Ha. The letters before the last sign give the element.
   A picture = [t, places that change, bonds, 1 for a steady speed, bonds to atoms that are not drawn: [name, direction]]. "C1#O1" is a triple bond. Bonds are text: "C1-C2 C1=O1". Places and bonds that are left out stay as they were */
const build=(start,bonds,steps,rest)=>{ const names=Object.keys(start), el=names.map(n=>n[0]), id=n=>{ const i=names.indexOf(n); if(i<0) throw new Error("no atom "+n); return i; };
  const read=b=>b.trim().split(/\s+/).filter(Boolean).map(q=>{ const [,x,k,y]=q.match(/^(\w+)([-=#])(\w+)$/), i=id(x), j=id(y); return [Math.min(i,j),Math.max(i,j),k==="#"?3:k==="="?2:1]; });
  let P={...start}, B=read(bonds); const list=()=>names.map(n=>P[n]), key={p:list(),b:B};
  return {el,key,steps:steps.map(S=>S.map(([t,q,b,lin,open])=>{ Object.keys(q).forEach(id); P={...P,...q}; if(b!=null) B=read(b); return {t,p:list(),b:B,lin,open:open&&open.map(([n,a])=>[id(n),a])}; })),...rest}; };
M.organic.build=build; /* also used by particle-redox.js */
/* CH3 at the left end of a chain, CH2CH3 to the right of an N or O atom */
const methyl=(p,n)=>({["H"+n+"a"]:at(p,180,CH),["H"+n+"b"]:at(p,-90,CH),["H"+n+"c"]:at(p,90,CH)});
const ethyl=(p,d)=>{ const c=go(p,d), e=go(c,CC); return {C3:c,C4:e,H3a:at(c,-90,CH),H3b:at(c,90,CH),H4a:at(e,-90,CH),H4b:at(e,90,CH),H4c:at(e,0,CH)}; }, ETHYL=" C3-C4 C3-H3a C3-H3b C4-H4a C4-H4b C4-H4c";

RX.amide=()=>{ const c=[62.1,66], m=go(c,-CC), o=at(c,60,CO), y=o[1], amine=x=>({N:[x,y],Hk:at([x,y],120,OH),...ethyl([x,y],27.4)}), w=(x,y2)=>({O2:[x,y2],Hn:at([x,y2],-52,OH),Ho:at([x,y2],52,OH)});
  const keep="C1-C2 C1-H1a C1-H1b C1-H1c C2=O1 N-C3 N-Hk"+ETHYL, wet=keep+" O2-Ho O2-Hn";
  return build({C1:m,C2:c,O1:at(c,-60,CO),O2:o,Ho:go(o,OH),...methyl(m,1),...amine(160),Hn:at([160,y],-120,OH)},keep+" C2-O2 O2-Ho N-Hn",[
    [[1,{...amine(131),Hn:at([131,y],-120,OH)}]],[[.45,w(84,146),wet],[1,{...w(170,146),...amine(o[0])},wet+" C2-N"]]],
    {uw:250,h:182,time:k=>k===2?4.5:2,label:"Ethanoic acid and ethanamine form an amide and water",rows:[["Start","none","none"],["Molecules meet","none","none"],["After the reaction","C–O of the acid, N–H of the amine","C–N of the amide, O–H of water"]],
    doing:["The amine moves toward the –COOH group of the acid.","The –OH group of the acid and an H atom of the amine leave as water."],
    say:["Equation: <b>CH<sub>3</sub>COOH + CH<sub>3</sub>CH<sub>2</sub>NH<sub>2</sub> → CH<sub>3</sub>CONHCH<sub>2</sub>CH<sub>3</sub> + H<sub>2</sub>O</b></p><p>Left: ethanoic acid, an organic acid (<span style=\"white-space:nowrap\">–COOH</span>). Right: ethanamine, an amine (<span style=\"white-space:nowrap\">–NH<sub>2</sub></span>).","The –NH<sub>2</sub> group of the amine is next to the –COOH group of the acid.","The –OH group of the acid and one H atom of the –NH<sub>2</sub> group formed water. The C atom bonded to the N atom, so the product is an <b>amide</b>, N-ethylethanamide. This is a <b>condensation reaction</b>: two molecules join, and a small molecule, such as water, is released.</p><p>Amino acids join the same way to make proteins. The mixture must be heated, and the real reaction happens in several smaller steps."]}); };

RX.etherification=()=>{ const c=[62.1,60], m=go(c,-CC), o=at(c,60,CO), y=o[1], alc=x=>({O2:[x,y],...ethyl([x,y],CO)}), w=(x,y2)=>({O1:[x,y2],H5:at([x,y2],-52,OH),H6:at([x,y2],52,OH)});
  const keep="C1-C2 C1-H1a C1-H1b C1-H1c C2-H2a C2-H2b O2-C3"+ETHYL, wet=keep+" O1-H5 O1-H6";
  return build({C1:m,C2:c,...methyl(m,1),H2a:at(c,-60,CH),H2b:at(c,120,CH),O1:o,H5:go(o,OH),...alc(160),H6:at([160,y],115,OH)},keep+" C2-O1 O1-H5 O2-H6",[
    [[1,{...alc(128),H6:at([128,y],115,OH)}]],[[.45,w(84,140),wet],[1,{...w(170,140),...alc(o[0])},wet+" C2-O2"]]],
    {uw:250,h:176,time:k=>k===2?4.5:2,label:"Two ethanol molecules form diethyl ether and water",rows:[["Start","none","none"],["Molecules meet","none","none"],["After the reaction","C–O of one alcohol, O–H of the other","C–O of the ether, O–H of water"]],
    doing:["The two alcohol molecules move together.","The –OH group of one alcohol and the H atom of the other –OH group leave as water."],
    say:["Equation: <b>2CH<sub>3</sub>CH<sub>2</sub>OH → CH<sub>3</sub>CH<sub>2</sub>OCH<sub>2</sub>CH<sub>3</sub> + H<sub>2</sub>O</b></p><p>Both molecules are ethanol, an alcohol (<span style=\"white-space:nowrap\">–OH</span>).","The two –OH groups are next to each other.","One –OH group and the H atom of the other –OH group formed water. The O atom that stayed joins the two chains. The product is diethyl ether, an <b>ether</b>. This is <b>etherification</b>, a condensation reaction: alcohol + alcohol → ether + water.</p><p>Concentrated H<sub>2</sub>SO<sub>4</sub> is the catalyst, at about 140 °C. The real reaction happens in several smaller steps."]}); };

RX.dehydration=()=>{ const c=[121-CC/2,54], d=[121+CC/2,54], o=at(d,75,CO), w=[121,122];
  const keep="C1-H1 C1-H2 C2-H4 C2-H5 O-Ho";
  return build({C1:c,C2:d,H1:at(c,180,CH),H2:at(c,-97,CH),H3:at(c,97,CH),H4:at(d,0,CH),H5:at(d,-83,CH),O:o,Ho:at(o,15,OH)},keep+" C1-C2 C1-H3 C2-O",[
    [[1,{O:w,H3:at(w,-142,OH),Ho:at(w,-38,OH),H1:at(c,120,CH),H2:at(c,-120,CH),H4:at(d,60,CH),H5:at(d,-60,CH)},keep+" C1=C2 O-H3"]]],
    {h:152,time:3.4,label:"Ethanol forms ethene and water",rows:[["Start","none","none"],["After the reaction","C–O and C–H","second bond of C=C, O–H of water"]],
    doing:["The –OH group and an H atom from the next C atom leave and form water."],
    say:["Equation: <b>CH<sub>3</sub>CH<sub>2</sub>OH → C<sub>2</sub>H<sub>4</sub> + H<sub>2</sub>O</b></p><p>One molecule of ethanol. It has only single bonds.","The –OH group left one C atom, and an H atom left the C atom beside it. They formed water. The two C atoms now share a double bond, so the product is ethene, an alkene. This is <b>elimination</b>, the reverse of addition.</p><p>Concentrated H<sub>2</sub>SO<sub>4</sub> is the catalyst, at about 180 °C. At about 140 °C, two ethanol molecules join to make an ether instead. The real reaction happens in several smaller steps."]}); };

RX.cracking=()=>{ const y=48, x=i=>36+(i-1)*CC, S={}, B=[]; for(let i=1;i<=8;i++) S["C"+i]=[x(i),y]; for(let i=1;i<=8;i++){ S["Hu"+i]=[x(i),y-CH]; S["Hd"+i]=[x(i),y+CH]; } S.Hl=[x(1)-CH,y]; S.Hr=[x(8)+CH,y];
  const keep=[1,2,3,4,5,6,7,8].map(i=>(i>1?`C${i}-Hu${i} `:"")+`C${i}-Hd${i}`).join(" ")+" C1-Hl C8-Hr "+[3,4,5,6,7].map(i=>`C${i}-C${i+1}`).join(" "), dy=66, two=(q)=>Object.fromEntries(["C1","C2","Hu1","Hu2","Hd1","Hd2","Hl"].map(n=>[n,go(S[n],0,q)])), c=[131-CC/2,y+dy], d=[131+CC/2,y+dy];
  return build(S,keep+" C1-C2 C2-C3 C1-Hu1",[[[1,two(dy),keep+" C1-C2 C1-Hu1"]],[[.5,{Hu1:[x(3)-CH,y]},keep+" C1=C2 C3-Hu1"],[1,{C1:c,C2:d,Hl:at(c,-120,CH),Hd1:at(c,120,CH),Hu2:at(d,-60,CH),Hd2:at(d,60,CH)}]]],
    {uw:262,h:146,time:3.2,label:"Octane cracks into hexane and ethene",head:["","C atoms in the chains","Molecules"],rows:[["Start","8","1 octane"],["A C–C bond breaks","2 and 6","pieces, not finished"],["After the reaction","2 and 6","1 ethene, 1 hexane"]],
    doing:["Heat breaks a C–C bond of the long chain.","An H atom moves to the longer piece, and the short piece forms a double bond."],
    say:["Equation: <b>C<sub>8</sub>H<sub>18</sub> → C<sub>6</sub>H<sub>14</sub> + C<sub>2</sub>H<sub>4</sub></b></p><p>Octane, an alkane with 8 C atoms. The chain is drawn straight here, but a real one bends.","One C–C bond broke. Both C atoms of that bond need another bond.","An H atom moved from the short piece to the long piece. The products are hexane, a shorter <b>alkane</b>, and ethene, an <b>alkene</b>. This is <b>cracking</b>: a large molecule is broken into smaller ones, usually with heat and a catalyst.</p><p>Count the atoms: 6 + 2 = 8 C and 14 + 4 = 18 H. A chain can break at other places too, so real cracking makes a mixture."]}); };

RX.oxidation=()=>{ const c=[87,68], m=go(c,-CC), o=at(c,-60,CO), w=p=>({O2:p,Ho:at(p,-128,OH),Hx:at(p,128,OH)}), oa=at(c,60,CO);
  const keep="C1-C2 C1-H1a C1-H1b C1-H1c";
  return build({C1:m,C2:c,...methyl(m,1),O1:o,Ho:go(o,OH),Hk:at(c,120,CH),Hx:at(c,42,CH),O2:[186,68],O3:[206,26]},keep+" C2-O1 O1-Ho C2-Hk C2-Hx",[
    [[.4,{O2:[142,68]}],[.7,{...w([142,68]),Hk:at(c,60,CH)},keep+" C2=O1 C2-Hk O2-Ho O2-Hx"],[1,w([208,106])]],
    [[.4,{O3:[146,70]}],[.65,{Hk:at(oa,85,OH)},keep+" C2=O1 O2-Ho O2-Hx"],[1,{O3:oa},keep+" C2=O1 C2-O3 O3-Hk O2-Ho O2-Hx"]]],
    {h:150,time:3.8,over:(u,s)=>[[u<.12,198,72],[u<1.12,218,30]].map(([on,x,y])=>on?`<text x="${(x*s).toFixed(1)}" y="${(y*s).toFixed(1)}" font-family="Inter,Arial,sans-serif" font-size="${s<1.5?14:18}" font-weight="700" fill="#1b2328">[O]</text>`:"").join(""),label:"Ethanol is oxidized to ethanal and then to ethanoic acid",head:["","Bonds from the C atom to O","The molecule is"],rows:[["Start","1 (C–O)","ethanol, an alcohol"],["Step 1","2 (C=O)","ethanal, an aldehyde"],["Step 2","3 (C=O and C–O)","ethanoic acid, an organic acid"]],
    doing:["The –OH group and its C atom each lose an H atom.","An O atom bonds to the C atom, and the H atom moves onto the O atom."],
    say:["Equation: <b>CH<sub>3</sub>CH<sub>2</sub>OH + 2[O] → CH<sub>3</sub>COOH + H<sub>2</sub>O</b></p><p>Ethanol is a primary alcohol. Each [O] stands for one O atom from the oxidizing agent, such as acidified K<sub>2</sub>Cr<sub>2</sub>O<sub>7</sub>. There are no free O atoms in the real flask.","Two H atoms left and bonded to an O atom from the oxidizing agent, forming water. The C–O bond became C=O. The molecule is now ethanal, an <b>aldehyde</b>. In organic chemistry, <b>oxidation</b> means that a C atom gains bonds to O or loses bonds to H.","Ethanal that stays in the hot mixture is oxidized again: its C–H bond became C–O–H. The product is ethanoic acid, an <b>organic acid</b>. In both steps, orange Cr<sub>2</sub>O<sub>7</sub><sup>2−</sup> ions become green Cr<sup>3+</sup> ions.</p><p>The real reaction happens in several smaller steps."]}); };

RX.fermentation=()=>{ const y=62, S={}, C=i=>[79+(i-1)*CC,y]; for(let i=1;i<=6;i++) S["C"+i]=C(i); S.O1=at(C(1),-120,CO); S.H1=at(C(1),120,CH);
  for(let i=2;i<=6;i++){ S["O"+i]=at(C(i),-90,CO); S["Ho"+i]=at(S["O"+i],-60,OH); S["H"+i]=at(C(i),90,CH); } S.O6=go(C(6),CO); S.Ho6=at(S.O6,60,OH); S.H7=at(C(6),-90,CH);
  const L=[52,134], R=[204,134], move=(ns,dx,dy)=>Object.fromEntries(ns.map(n=>[n,go(S[n],dx,dy)])), c2=go(L,CC), a=[87,42], b=[207,42], o3=go(a,CO), o4=go(b,CO), o5=at(R,-120,CO);
  const oh="O2-Ho2 O6-Ho6", keep="C1-C2 C5-C6 C1-H1 C2-H2 C2-O2 C5-H5 C6-H6 C6-H7 C6-O6 "+oh, mid=keep+" C1=O1 C3-O3 O3-Ho3 C3-H3 C4-O4 O4-Ho4 C4-H4 C5-O5 O5-Ho5", co2=keep+" C3=O3 C3=O1 C4=O4 C4=O5";
  return build(S,mid+" C2-C3 C3-C4 C4-C5",[
    [[.5,{...move(["C1","O1","H1","C2","O2","Ho2","H2"],L[0]-79,L[1]-y),...move(["C5","O5","Ho5","H5","C6","O6","Ho6","H6","H7"],R[0]-C(5)[0],R[1]-y)},mid],
     ...[1,2,3,4,5,6].map(i=>i/6).map(q=>{ const mv=(p,w)=>[p[0]+(w[0]-p[0])*q,p[1]+(w[1]-p[1])*q], arm=(c,f0,f1,h0,h1,O,H)=>{ const o=at(c,f0+(f1-f0)*q,CO); return {[O]:o,[H]:at(o,h0+(h1-h0)*q,OH)}; }, c3=mv(C(3),a), c4=mv(C(4),b);
       /* each –OH swings around its C atom, so that it never crosses a bond */
       return [.5+q/2,{C3:c3,H3:at(c3,90,CH),...arm(c3,-90,0,-60,60,"O3","Ho3"),C4:c4,H4:at(c4,90,CH),...arm(c4,-90,0,-60,60,"O4","Ho4"),...arm(c2,-90,0,-60,60,"O2","Ho2"),...arm(R,-90,-120,-60,-210,"O5","Ho5")},null,1]; })],
    [[.4,{O1:go(a,-CO),O5:go(b,-CO),H1:at(L,90,CH),Ho5:at(R,180,CH)},co2+" C5-Ho5"],[1,{H3:at(L,180,CH),Ho3:at(L,-90,CH),H4:at(c2,-90,CH),Ho4:at(R,-90,CH)},co2+" C5-Ho5 C1-H3 C1-Ho3 C2-H4 C5-Ho4"]]],
    {uw:290,h:168,time:5,label:"Glucose forms ethanol and carbon dioxide",head:["","C atoms in each piece","Products"],rows:[["Start","6","none"],["The chain breaks","2, 2, 1, 1","not finished"],["After the reaction","2, 2, 1, 1","2 ethanol, 2 CO<sub>2</sub>"]],
    doing:["Three C–C bonds break.","The O atoms and then the H atoms move to their new places."],
    say:["Equation: <b>C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> → 2C<sub>2</sub>H<sub>5</sub>OH + 2CO<sub>2</sub></b></p><p>One glucose molecule. It is drawn as an open chain, so that all 6 C atoms are easy to follow. Most glucose molecules in water are rings.","The chain broke into four pieces: two with 2 C atoms and two with 1 C atom. These pieces are not real substances. Four of the C atoms still need more bonds.","Each piece with 1 C atom gained an O atom and lost its H atoms, so it became CO<sub>2</sub>. The H atoms went to the pieces with 2 C atoms, which became ethanol, C<sub>2</sub>H<sub>5</sub>OH. This is <b>fermentation</b>: a sugar is broken down into ethanol and carbon dioxide.</p><p>Enzymes from yeast are the catalyst, and no oxygen is needed. This picture shows where the C atoms end up. In a yeast cell the change takes about a dozen smaller steps, and some H atoms are exchanged with water."]}); };
})();
