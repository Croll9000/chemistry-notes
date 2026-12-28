/* particle-redox.js: burning methane with enough and with too little oxygen, and where oxidation numbers come from. Load after particle-organic-more.js.

   AS.MODELS.combustion("complete")   2CH4 + 4O2 -> 2CO2 + 4H2O
   AS.MODELS.combustion("CO")         2CH4 + 3O2 -> 2CO + 4H2O
   AS.MODELS.combustion("soot")       2CH4 + 2O2 -> 2C + 4H2O
   AS.MODELS.oxNumber("H2O" | "CO2" | "H2O2" | "CH4")   the shared electrons are counted for the more electronegative atom
   All give a plan {w, h, n, svg(u, t), say(step), label} for AS.MODELS.bohrView or a lab. {w:300} for phones. */
(function(){
"use strict";
const A=window.AS, M=A&&A.MODELS; if(!M||!M.organic||!M.organic.build||M.combustion) return;
const {word}=M.paths, INK="#1b2328", RAD=Math.PI/180, OH=19.8, n2=v=>(+v).toFixed(2), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ease=t=>{ t=clamp(t,0,1); return t*t*(3-2*t); }, mix=(a,b,t)=>a+(b-a)*t, tm=(t,p,q)=>clamp((t-p)/(q-p),0,1);
const at=(p,a,d)=>[p[0]+Math.cos(a*RAD)*d,p[1]+Math.sin(a*RAD)*d];
const table=(head,rows,small)=>`<table class="gas-table"${small?' style="font-size:13px"':""}><thead><tr>${head.map(h=>`<th${small?' style="padding:6px 4px"':""}>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td${small?' style="padding:6px 4px"':""}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;

/* ---------- combustion: always 2 CH4, with less and less O2 ----------
   The left half is written out. The right half is its mirror image */
const UW=290, Y=76, twin=q=>Object.fromEntries(Object.entries(q).flatMap(([n,p])=>[[n,p],[n+"r",[UW-p[0],p[1]]]])), both=b=>b.trim().split(/\s+/).flatMap(q=>[q,q.replace(/(\w+)([-=#])(\w+)/,"$1r$2$3r")]).join(" ");
const C=[75,Y], CH4={C,Hl:at(C,180,19.2),Hr:at(C,0,19.2),Hu:at(C,-90,19.2),Hd:at(C,90,19.2)}, HB="C-Hl C-Hr C-Hu C-Hd", w1=[38,126], w2=[112,26];
const FIRE={
  complete:{o2:4,start:{O1:[22,Y-12.5],O2:[22,Y+12.5],O3:[122,Y-12.5],O4:[122,Y+12.5]},b:"O1=O2 O3=O4",cut:{O1:[25,52],O2:[25,104],O3:[124,48],O4:[122,102],Hl:[47,92],Hd:[66,108],Hr:[103,60],Hu:[84,42]},
    end:{O1:at(C,180,27),O4:at(C,0,27),O2:w1,Hl:at(w1,-102,OH),Hd:at(w1,2,OH),O3:w2,Hr:at(w2,78,OH),Hu:at(w2,182,OH)},made:"C=O1 C=O4 O2-Hl O2-Hd O3-Hr O3-Hu"},
  CO:{o2:3,start:{O1:[22,Y-12.5],O2:[22,Y+12.5],O3:[132.5,Y]},b:"O1=O2",mid:"O3=O3r",cut:{O1:[25,52],O2:[25,104],O3:[126,48],Hl:[47,92],Hd:[66,108],Hr:[103,60],Hu:[84,42]},
    end:{O1:at(C,180,25),O2:w1,Hl:at(w1,-102,OH),Hd:at(w1,2,OH),O3:w2,Hr:at(w2,78,OH),Hu:at(w2,182,OH)},made:"C#O1 O2-Hl O2-Hd O3-Hr O3-Hu"},
  soot:{o2:2,start:{O1:[22,Y-12.5],O2:[22,Y+12.5]},b:"O1=O2",cut:{O1:[25,50],O2:[25,102],Hl:[46,58],Hu:[70,42],Hd:[62,104],Hr:[94,102]},
    end:{C:[131.5,Y],O1:[40,26],O2:[40,126],Hu:at([40,26],-2,OH),Hl:at([40,26],102,OH),Hr:at([40,126],2,OH),Hd:at([40,126],-102,OH)},made:"O1-Hu O1-Hl O2-Hr O2-Hd",mid2:"C=Cr",open:[["C",120],["C",-120],["Cr",60],["Cr",-60]]}};
const sub=f=>f.replace(/([A-Z])(\d)/g,"$1<sub>$2</sub>"), EQ={complete:"CH4 + 2O2 → CO2 + 2H2O",CO:"2CH4 + 3O2 → 2CO + 4H2O",soot:"CH4 + O2 → C + 2H2O"}, GOT={complete:"2 CO2, 4 H2O",CO:"2 CO, 4 H2O",soot:"2 C, 4 H2O"};
M.combustion=(kind="complete",o={})=>{ const F=FIRE[kind]; if(!F) throw new Error("AS.MODELS.combustion doesn't know "+kind); const join=(a,b)=>[both(a),b||""].join(" ");
  const X=M.organic.build(twin({...CH4,...F.start}),join(HB+" "+F.b,F.mid),[[[1,twin(F.cut),""]],[[1,twin(F.end),join(F.made,F.mid2),0,F.open]]],{uw:UW,h:152,time:3.4,label:{complete:"Complete combustion of methane",CO:"Incomplete combustion of methane: carbon monoxide forms",soot:"Incomplete combustion of methane: carbon forms"}[kind],
    head:["","CH<sub>4</sub>","O<sub>2</sub>","Products"],rows:[["Start",2,F.o2,"none yet"],["All bonds broken",0,0,"none yet"],["After the reaction",0,0,sub(GOT[kind])]],
    doing:["Energy is absorbed to break the bonds.","New bonds form, and energy is released."],
    say:[`Equation: <b>${sub(EQ[kind])}</b></p><p>${{complete:"Two methane molecules and four oxygen molecules. The reaction in the equation happens twice. This is enough oxygen for complete combustion.",CO:"The same two methane molecules, but only three oxygen molecules. This is not enough for complete combustion.",soot:"The same two methane molecules, but only two oxygen molecules. This is even less oxygen. The reaction in the equation happens twice."}[kind]}`,
      "All of the bonds in the methane and oxygen molecules broke. Breaking bonds absorbs energy. The picture is simplified. In a real flame, the bonds break and form in many smaller steps.",
      {complete:"Every C atom became part of CO<sub>2</sub>, and every H atom became part of H<sub>2</sub>O. This is <b>complete combustion</b>. More energy was released than absorbed, so it is exothermic.</p><p>A Bunsen burner with its air hole open burns this way, with a hot blue flame.",
       CO:"Each C atom bonded to only one O atom and formed <b>carbon monoxide</b>, CO. The C and O atoms share a triple bond. This is <b>incomplete combustion</b>. It is still exothermic, but it releases less energy than complete combustion.</p><p>CO is toxic, and it has no color or odor. This is why homes have carbon monoxide detectors.",
       soot:"In this picture, all of the O atoms bonded to H atoms, and the C atoms formed solid carbon, called <b>soot</b>. A real flame with too little oxygen makes a mixture of CO<sub>2</sub>, CO and soot. The gray lines are bonds to other C atoms. Each C atom in soot is bonded to 3 others, as in graphite.</p><p>This is <b>incomplete combustion</b>. It is still exothermic, but it releases less energy than complete combustion. A Bunsen burner with its air hole closed burns this way, with a yellow, sooty flame."}[kind]]});
  return M.atomSteps(X,o); };

/* ---------- oxidation numbers ----------
   atoms: [element, x, y, place of the number (direction)]. bonds: [atom, atom, pairs]. lone: [atom, directions of its lone pairs]. Places are in units of the distance between two atoms */
const OX={
  H2O:{a:[["O",0,-.3,-90],["H",-.79,.32,180],["H",.79,.32,0]],b:[[0,1,1],[0,2,1]],lone:[[0,[-150,-30]]],h:2.0,name:"water",sum:"2(+1) + (−2) = 0"},
  CO2:{a:[["C",0,0,-90],["O",-1,0,-90],["O",1,0,-90]],b:[[0,1,2],[0,2,2]],lone:[[1,[130,-130]],[2,[50,-50]]],h:1.6,name:"carbon dioxide",sum:"(+4) + 2(−2) = 0"},
  H2O2:{a:[["O",-.5,-.3,-90],["O",.5,-.3,-90],["H",-.95,.6,180],["H",.95,.6,0]],b:[[0,1,1],[0,2,1],[1,3,1]],lone:[[0,[-105,-165]],[1,[-75,-15]]],h:2.1,name:"hydrogen peroxide",sum:"2(+1) + 2(−1) = 0"},
  CH4:{a:[["C",0,0,-45],["H",0,-1,0],["H",1,0,0],["H",0,1,0],["H",-1,0,180]],b:[[0,1,1],[0,2,1],[0,3,1],[0,4,1]],lone:[],h:2.9,name:"methane",sum:"(−4) + 4(+1) = 0"}};
const EN={H:2.2,C:2.6,O:3.4}, VAL={H:1,C:4,O:6}, sg=v=>v>0?"+"+v:v<0?"−"+-v:"0";
M.oxNumber=(f="H2O",o={})=>{ const Q=OX[f]; if(!Q) throw new Error("AS.MODELS.oxNumber doesn't know "+f); const W=o.w||460, small=W<430, D=small?(f==="CH4"?74:82):f==="CH4"?84:104, R={O:small?17:21,C:small?17:21,H:small?13:15}, H=Math.round(Q.h*D), dr=small?4:4.6, midY=(Math.min(...Q.a.map(a=>a[2]))+Math.max(...Q.a.map(a=>a[2])))/2, P=Q.a.map(a=>[W/2+a[1]*D,H/2+(a[2]-midY)*D+(small?6:8)]);
  const own=Q.a.map(()=>0), dots=[]; Q.lone.forEach(([i,L])=>L.forEach(g=>{ own[i]+=2; [-1,1].forEach(k=>{ const p=at(P[i],g+k*(small?17:16),R[Q.a[i][0]]+dr+3); dots.push([p,p,false]); }); }));
  Q.b.forEach(([i,j,m])=>{ const e=Q.a[i][0], g=Q.a[j][0], p=P[i], q=P[j], l=Math.hypot(q[0]-p[0],q[1]-p[1]), ux=(q[0]-p[0])/l, uy=(q[1]-p[1])/l, s=dr*1.35, mid=(R[e]+l-R[g])/2, equal=EN[e]===EN[g], toI=EN[e]>EN[g]; if(equal){ own[i]+=m; own[j]+=m; } else own[toI?i:j]+=2*m;
    for(let k=0;k<m;k++) [-1,1].forEach(z=>{ /* the two electrons of a pair sit across the bond. In a double bond, the pairs are above and below its middle */ const off=m===1?z*s:(k?1:-1)*(s+1.5), along=m===1?0:z*s, put=d=>[p[0]+ux*d-uy*off,p[1]+uy*d+ux*off]; const from=put(mid+along), to=equal?put(z<0?R[e]+dr+2:l-R[g]-dr-2):put(toI?R[e]+dr+2.5+(m>1?along+s:0):l-R[g]-dr-2.5+(m>1?along-s:0)); dots.push([from,to,true]); }); });
  const ox=Q.a.map((a,i)=>VAL[a[0]]-own[i]);
  const svg=u=>{ const g=ease(tm(u,.08,.95)), n=tm(u,1.05,1.6); let z=`<rect x="1" y="1" width="${W-2}" height="${H-2}" fill="#fff"/>`; z+=Q.a.map((a,i)=>M.ball(a[0],P[i][0],P[i][1],R[a[0]],{letters:true})).join("");
    z+=dots.map(([p,q,shared])=>`<circle class="e" cx="${n2(mix(p[0],q[0],g))}" cy="${n2(mix(p[1],q[1],g))}" r="${dr}" fill="${shared?"#FF0000":"#fff"}" stroke="${shared?INK:"#c40000"}" stroke-width="${shared?1.3:2}"/>`).join("");
    if(n>0) z+=`<g opacity="${n2(n)}">${Q.a.map((a,i)=>{ const c=at(P[i],a[3],R[a[0]]+(a[3]===180||a[3]===0?20:a[3]===-45?(small?28:32):small?22:25)), fs=small?18:21; return word(c[0],c[1]+fs*.35,sg(ox[i]),{fs}); }).join("")}</g>`; return z+`<rect x="1" y="1" width="${W-2}" height="${H-2}" fill="none" stroke="${INK}" stroke-width="2"/>`; };
  const uniq=Q.a.map((a,i)=>[a[0],i]).filter(([e],k,L)=>L.findIndex(q=>q[0]===e)===k), nm=sub(f).replace(/<sub>/g,"<sub>"), els=uniq.map(q=>q[0]), top=els.slice().sort((a,b)=>EN[b]-EN[a]), word1={H:"hydrogen",C:"carbon",O:"oxygen"};
  const tell=j=>table(["Atom","Valence electrons in a free atom",...(j>0?["Electrons counted for it"]:[]),...(j>1?["Oxidation number"]:[])],uniq.map(([e,i])=>["Each "+e,VAL[e],...(j>0?[own[i]]:[]),...(j>1?[`${VAL[e]} − ${own[i]} = <b>${sg(ox[i])}</b>`]:[])]),small);
  const say=j=>`<p>${[`The valence electrons in ${Q.name}, ${nm}. Red dots: shared electrons, in the bonds.${Q.lone.length?" White dots: electrons that aren’t shared.":""} Electronegativity: ${top.map(e=>`${e} ${EN[e].toFixed(1)}`).join(", ")}.`,
    `Pretend that each shared pair belongs to the <b>more electronegative</b> atom, ${word1[top[0]]}.${f==="H2O2"?" The two O atoms are equal, so they split the pair between them: one electron each.":""} This treats the compound as if it were made of ions. It is only a way to count. In the real molecule, the electrons are still shared.`,
    `<b>Oxidation number</b> = valence electrons in a free atom − electrons counted for it. Extra electrons give a negative number. Missing electrons give a positive number.</p><p>Check: the numbers in a neutral compound add up to 0. <b>${Q.sum}</b>${f==="H2O2"?"</p><p>O is usually −2. It is −1 in peroxides, because the O–O pair is split evenly.":f==="CH4"?"</p><p>When methane burns, C goes from −4 in CH<sub>4</sub> to +4 in CO<sub>2</sub>. The number goes up, so C is oxidized. O goes from 0 in O<sub>2</sub> to −2, so O is reduced.":""}`][j]}</p>${tell(j)}`;
  return {w:W,h:H,n:2,svg,say,ox,own,doing:j=>`<p>${j===1?"Each shared pair moves to the more electronegative atom.":"Compare the electrons with those of a free atom."}</p>${tell(j-1)}`,time:j=>j===1?2.6:1.6,label:`Oxidation numbers in ${Q.name}`}; };
})();
