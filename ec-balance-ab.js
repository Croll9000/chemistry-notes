/* ec-balance-ab.js: pictures, practice questions and Learning Check for Balancing Redox in Acid and Base.
   Load after site.js, particle-kit.js, answer-builders.js and work.js. */
(function(){
"use strict";
const A=window.AS, T=A.U7, S=A.U6, M=A.MODELS, $=s=>document.querySelector(s), INK="#1b2328";
/* "MnO4^- + 8H+" as HTML */
const f=t=>String(t).split(/(\s+)/).map(w=>{ const m=/^(\d*)([A-Z(e].*)$/.exec(w); if(!m||w==="e") return w; const k=m[2]; return m[1]+(A.BUILD.fm(k)); }).join("");
const rich=t=>t.replace(/\[([^\]]+)\]/g,(m,x)=>f(x));

/* ---------- pictures ---------- */
const plus=(x,y)=>T.t(x,y+9,"+",{fs:26,math:false}), arrow=(x,y,l=44)=>T.arrow(x,y,x+l,y,INK,3,11), lab=(x,y,t)=>T.t(x,y,t,{fs:17,math:false});
const grid=(k,n,cols,x,y,dx,dy,o)=>Array.from({length:n},(_,i)=>M.svg(k,x+(i%cols)*dx,y+Math.floor(i/cols)*dy,o)).join("");
/* each picture has a wide version, and a version for phones with the products below the reactants */
const down=(x,y)=>T.arrow(x,y,x,y+30,INK,3,11), both=(wide,tall)=>`<div class="ab-wide">${wide}</div><div class="ab-tall">${tall}</div>`;
const AL="One permanganate ion with four oxygen atoms and eight hydrogen ions change into one manganese (II) ion and four water molecules. Electrons are not shown.", BL="One hypochlorite ion and one water molecule change into one chloride ion and two hydroxide ions. Electrons are not shown.";
const left=()=>M.svg("MnO4^-",70,92,{s:1.15})+lab(70,196,"MnO₄⁻")+plus(142,92)+grid("H+",8,2,186,38,46,36,{s:1.5})+lab(209,196,"8H⁺"), right=(x,y)=>`<g transform="translate(${x} ${y})">`+M.svg("Mn2+",40,92,{s:1.9})+lab(40,196,"Mn²⁺")+plus(94,92)+grid("H2O",4,2,152,52,88,78,{s:1.25})+lab(196,196,"4H₂O")+"</g>";
$("#fig-acid").innerHTML=`<div>`+both(T.svg(620,214,left()+arrow(270,92)+right(326,0),AL),T.svg(300,450,left()+down(150,208)+right(16,234),AL))+`<p class="fig-cap">The four O atoms of the permanganate ion are in the four water molecules after the reaction. The electrons are not shown.</p></div>`;
const bl=()=>M.svg("ClO-",60,68,{s:1.5})+lab(60,142,"ClO⁻")+plus(124,68)+M.svg("H2O",190,64,{s:1.5})+lab(190,142,"H₂O"), br=(x,y)=>`<g transform="translate(${x} ${y})">`+M.svg("Cl-",40,68,{s:1.3})+lab(40,142,"Cl⁻")+plus(104,68)+grid("OH-",2,1,166,40,0,56,{s:.95})+lab(166,142,"2OH⁻")+"</g>";
$("#fig-base").innerHTML=`<div>`+both(T.svg(560,150,bl()+arrow(250,68,50)+br(330,0),BL),T.svg(260,340,bl()+down(125,158)+br(22,196),BL))+`<p class="fig-cap">The O atom of the hypochlorite ion is in one of the two hydroxide ions after the reaction. The electrons are not shown.</p></div>`;
/* the same oxide ion in each solution */
const WA="An oxide ion combines with two hydrogen ions to form one water molecule.", WB="An oxide ion takes a hydrogen ion from a water molecule, and two hydroxide ions form.";
const row=(k,ks,n,nl,ys,p,pn,pl,pos,ps)=>M.svg("O^2-",50,64,{s:1.35})+lab(50,132,"O²⁻")+plus(100,64)+ys.map(y=>M.svg(k,152,y,{s:ks})).join("")+lab(152,132,nl)+arrow(200,64,46)+pos.map(([x,y])=>M.svg(p,x,y,{s:ps})).join("")+lab(300,132,pl);
const wa=T.svg(360,146,row("H+",1.6,2,"2H⁺",[40,88],"H2O",1,"H₂O",[[300,64]],1.6),WA), wb=T.svg(360,146,row("H2O",1.5,1,"H₂O",[64],"OH-",2,"2OH⁻",[[300,36],[300,92]],1.05),WB);
$("#fig-why").innerHTML=`<div class="ab-two"><figure><figcaption>Acidic solution</figcaption>${wa}</figure><figure><figcaption>Basic solution</figcaption>${wb}</figure></div>`;
$("#hero").innerHTML=`<div class="ab-hero"><small>Acidic solution</small><div>${f("O2 + 4H+ + 4e- → 2H2O")}</div><small>Basic solution</small><div>${f("O2 + 2H2O + 4e- → 4OH-")}</div></div>`;

/* ---------- worked examples ---------- */
const wk=(label,title,steps)=>({label,...S.wk(rich(title),steps.map(s=>s.map(rich)))});
/* each card starts with the same bold words as the step in the list above it */
S.workedTabs($("#ex-acid"),[
 wk("Iron tablets","Example 1: Balance [MnO4^- + Fe2+ → Mn2+ + Fe3+] in an acidic solution.",[
  ["<b>Write the two half-reactions.</b>","[MnO4^- → Mn2+]<br>[Fe2+ → Fe3+]"],
  ["<b>Balance every element except O and H.</b>","Mn: 1 on each side<br>Fe: 1 on each side"],
  ["<b>Balance O.</b> There are 4 O on the left, so add 4 [H2O] to the right.","[MnO4^- → Mn2+ + 4H2O]<br>[Fe2+ → Fe3+]"],
  ["<b>Balance H.</b> The 4 [H2O] contain 8 H, so add 8 [H+] to the left.","[MnO4^- + 8H+ → Mn2+ + 4H2O]<br>[Fe2+ → Fe3+]"],
  ["<b>Balance the charge.</b> For manganese, the left side is (−1) + 8(+1) = +7 and the right side is +2, so add 5 [e-] to the left.","[MnO4^- + 8H+ + 5e- → Mn2+ + 4H2O]<br>[Fe2+ → Fe3+ + e-]"],
  ["<b>Multiply the half-reactions.</b> Manganese gains 5 [e-] and iron loses 1, so multiply the iron half-reaction by 5.","[MnO4^- + 8H+ + 5e- → Mn2+ + 4H2O]<br>[5Fe2+ → 5Fe3+ + 5e-]"],
  ["<b>Add the half-reactions.</b> Cancel the 5 [e-]. The total charge is +17 on both sides.","<b>[MnO4^- + 8H+ + 5Fe2+ → Mn2+ + 4H2O + 5Fe3+]</b>"]]),
 wk("Hydrogen peroxide","Example 2: Balance [MnO4^- + H2O2 → Mn2+ + O2] in an acidic solution.",[
  ["<b>Write the two half-reactions.</b>","[MnO4^- → Mn2+]<br>[H2O2 → O2]"],
  ["<b>Balance every element except O and H.</b>","Mn: 1 on each side"],
  ["<b>Balance O.</b> The second half-reaction already has 2 O on each side.","[MnO4^- → Mn2+ + 4H2O]<br>[H2O2 → O2]"],
  ["<b>Balance H.</b>","[MnO4^- + 8H+ → Mn2+ + 4H2O]<br>[H2O2 → O2 + 2H+]"],
  ["<b>Balance the charge.</b>","[MnO4^- + 8H+ + 5e- → Mn2+ + 4H2O]<br>[H2O2 → O2 + 2H+ + 2e-]"],
  ["<b>Multiply the half-reactions.</b> The lowest common multiple of 5 and 2 is 10.","[2MnO4^- + 16H+ + 10e- → 2Mn2+ + 8H2O]<br>[5H2O2 → 5O2 + 10H+ + 10e-]"],
  ["<b>Add the half-reactions.</b> Cancel 10 [e-] and 10 [H+] from each side. The total charge is +4 on both sides.","<b>[2MnO4^- + 6H+ + 5H2O2 → 2Mn2+ + 8H2O + 5O2]</b>"]])]);

S.workedTabs($("#ex-base"),[
 wk("Bleach and chromium","Example 1: Balance [ClO- + Cr(OH)3 → Cl- + CrO4^2-] in a basic solution.",[
  ["<b>Write the two half-reactions.</b>","[ClO- → Cl-]<br>[Cr(OH)3 → CrO4^2-]"],
  ["<b>Balance every element except O and H.</b>","Cl: 1 on each side<br>Cr: 1 on each side"],
  ["<b>Balance O.</b> The first needs 1 O on the right, and the second needs 1 O on the left, so add 1 [H2O] to each of those sides.","[ClO- → Cl- + H2O]<br>[Cr(OH)3 + H2O → CrO4^2-]"],
  ["<b>Balance H.</b> The first needs 2 H on the left, so add 2 [H2O] to the left and 2 [OH-] to the right. The second needs 5 H on the right, so add 5 [H2O] to the right and 5 [OH-] to the left.","[ClO- + 2H2O → Cl- + H2O + 2OH-]<br>[Cr(OH)3 + H2O + 5OH- → CrO4^2- + 5H2O]<br>Cancel [H2O]:<br>[ClO- + H2O → Cl- + 2OH-]<br>[Cr(OH)3 + 5OH- → CrO4^2- + 4H2O]"],
  ["<b>Balance the charge.</b> For chlorine, the left side is −1 and the right side is (−1) + 2(−1) = −3, so add 2 [e-] to the left.","[ClO- + H2O + 2e- → Cl- + 2OH-]<br>[Cr(OH)3 + 5OH- → CrO4^2- + 4H2O + 3e-]"],
  ["<b>Multiply the half-reactions.</b> The lowest common multiple of 2 and 3 is 6.","[3ClO- + 3H2O + 6e- → 3Cl- + 6OH-]<br>[2Cr(OH)3 + 10OH- → 2CrO4^2- + 8H2O + 6e-]"],
  ["<b>Add the half-reactions.</b> Cancel 6 [e-], 3 [H2O] and 6 [OH-] from each side. The total charge is −7 on both sides.","<b>[3ClO- + 2Cr(OH)3 + 4OH- → 3Cl- + 2CrO4^2- + 5H2O]</b>"]]),
 wk("Hydrogen peroxide","Example 2: Balance [ClO- + H2O2 → Cl- + O2] in a basic solution.",[
  ["<b>Write the two half-reactions.</b>","[ClO- → Cl-]<br>[H2O2 → O2]"],
  ["<b>Balance every element except O and H.</b>","Cl: 1 on each side"],
  ["<b>Balance O.</b> The second half-reaction already has 2 O on each side.","[ClO- → Cl- + H2O]<br>[H2O2 → O2]"],
  ["<b>Balance H.</b> Cancel the [H2O] that is on both sides of the first half-reaction.","[ClO- + H2O → Cl- + 2OH-]<br>[H2O2 + 2OH- → O2 + 2H2O]"],
  ["<b>Balance the charge.</b>","[ClO- + H2O + 2e- → Cl- + 2OH-]<br>[H2O2 + 2OH- → O2 + 2H2O + 2e-]"],
  ["<b>Multiply the half-reactions.</b>","2 [e-] gained and 2 [e-] lost, so nothing changes"],
  ["<b>Add the half-reactions.</b> Cancel 2 [e-], 2 [OH-] and 1 [H2O] from each side. The total charge is −1 on both sides.","<b>[ClO- + H2O2 → Cl- + O2 + H2O]</b>"]])]);

/* ---------- practice ---------- */
const src=(u,t)=>`Source: <a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const WISC=src("https://www2.chem.wisc.edu/deptfiles/genchem/demonstrations/Gen_Chem_Pages/04chemrxnpage/nitric_acid_acts_on_copper.htm","University of Wisconsin–Madison, Nitric Acid Acts on Copper"), EPA=src("https://www.epa.gov/acidrain/what-acid-rain","U.S. Environmental Protection Agency, What Is Acid Rain?"),
 NASA=src("https://www.nasa.gov/wp-content/uploads/static/history/SP-368/s6ch4.htm","NASA, Biomedical Results of Apollo, Chapter 4"), JMU=src("https://sites.lib.jmu.edu/chemdemos/?p=62","James Madison University, Chemistry Demonstrations");
/* two mistakes need their own hint here: the wrong ion for the solution, and the same substance on both sides */
const BT=A.BUILD.types.half, old=BT.grade; if(!BT._med){ BT._med=true; BT.grade=function(q,s){ if(q.medium){ const T=(s.T||[]).map(t=>({id:t.id,d:t.d,k:t.k==="OH^-"?"OH-":t.k==="H^+"?"H+":t.k})), ids=k=>T.filter(t=>t.k===k).map(t=>t.id), has=(k,d)=>T.some(t=>t.k===k&&(!d||t.d===d)), no=(msg,look,k)=>({ok:false,msg,look,bad:ids(k)});
   if(q.medium==="base"&&has("H+")) return no(`${f("H+")} is in the answer, but the solution is basic.`,`The hydrogen comes from ${f("H2O")}. For each H that is needed, add one ${f("H2O")} to that side and one ${f("OH-")} to the other side.`,"H+");
   if(q.medium==="acid"&&has("OH-")) return no(`${f("OH-")} is in the answer, but the solution is acidic.`,`Balance the hydrogen with ${f("H+")}.`,"OH-");
   const k=["H2O","H+","OH-","e-"].find(k=>has(k,"L")&&has(k,"R")); if(k) return no(k==="e-"?"There are electrons on both sides.":`${f(k)} is on both sides.`,"Cancel the same number from each side.",k); }
  return old.call(this,q,s); }; }
const half=(medium,kind,ask,tray,L,R,good,from)=>({type:"half",medium,kind,ask,tray,want:{L,R},good,src:from});
const acid=[
 half("acid","red","When copper metal reacts with concentrated nitric acid, nitrate ions, {NO3^-}, change into nitrogen dioxide, {NO2}, a red-brown gas. Write the reduction half-reaction in an acidic solution.",["NO3^-","NO2","H2O","H+","e-"],{"NO3^-":1,"H+":2,"e-":1},{NO2:1,H2O:1},"The total charge is 0 on both sides, and nitrogen goes from +5 to +4.",WISC),
 half("acid","ox","When coal is burned, sulfur dioxide gas, {SO2}, can enter the air. It reacts there to form the sulfuric acid in acid rain, which contains sulfate ions, {SO4^2-}. Write the oxidation half-reaction that changes {SO2} into {SO4^2-} in an acidic solution.",["SO2","SO4^2-","H2O","H+","e-"],{SO2:1,H2O:2},{"SO4^2-":1,"H+":4,"e-":2},"The water supplies the 2 oxygen atoms that {SO2} needs, so {H+} forms on the right.".replace(/\{([^}]+)\}/g,(m,x)=>f(x)),EPA),
 half("acid",undefined,"The half-reactions for copper and concentrated nitric acid are {Cu} -> {Cu2+} + 2{e-} and {NO3^-} + 2{H+} + {e-} -> {NO2} + {H2O}. Combine them to write the balanced overall equation.",["Cu","Cu2+","NO3^-","NO2","H2O","H+"],{Cu:1,"NO3^-":2,"H+":4},{"Cu2+":1,NO2:2,H2O:2},"One copper atom loses 2 electrons, and two nitrate ions gain 1 electron each.",WISC)];
const base=[
 half("base","red","In a basic solution, nitrate ions, {NO3^-}, can gain electrons and change into nitrite ions, {NO2^-}. Write the reduction half-reaction in a basic solution.",["NO3^-","NO2^-","H2O","OH-","H+","e-"],{"NO3^-":1,H2O:1,"e-":2},{"NO2^-":1,"OH-":2},"The total charge is −3 on both sides, and nitrogen goes from +5 to +3."),
 half("base","ox","The Apollo spacecraft made electricity from hydrogen and oxygen gas in fuel cells that contained concentrated potassium hydroxide, KOH. In these fuel cells, hydrogen gas, {H2}, changes into water. Write the oxidation half-reaction in a basic solution.",["H2","H2O","OH-","H+","e-"],{H2:1,"OH-":2},{H2O:2,"e-":2},"Each hydrogen atom loses 1 electron, and the total charge is −2 on both sides.",NASA),
 half("base",undefined,"Some drain cleaners contain aluminum pieces and sodium hydroxide. When water is added, they form hydrogen gas, which helps to push a clog out. The half-reactions are {Al} + 4{OH-} -> {Al(OH)4^-} + 3{e-} and 2{H2O} + 2{e-} -> {H2} + 2{OH-}. Combine them to write the balanced overall equation.",["Al","Al(OH)4^-","H2O","H2","OH-"],{Al:2,"OH-":2,H2O:6},{"Al(OH)4^-":2,H2:3},"The 8 OH⁻ on the left and the 6 OH⁻ on the right cancel to leave 2 OH⁻ on the left.",JMU)];
A.BUILD.quiz($("#acid-host"),acid,{key:"build-ab-acid",levels:true});
A.BUILD.quiz($("#base-host"),base,{key:"build-ab-base",levels:true});

/* ---------- Learning Check ---------- */
const q=o=>{ ["stem","explain","noCredit"].forEach(k=>{ if(o[k]) o[k]=rich(o[k]); }); ["choices","why","model"].forEach(k=>{ if(o[k]) o[k]=o[k].map(rich); }); return o; };
A.QSet($("#qs"),[
 q({type:"mc",stem:"When [O2] gains electrons in a basic solution, [OH-] forms instead of [H2O]. Which statement explains this?",choices:["[O2] gains more electrons in a basic solution.","The oxygen atoms bond with the [OH-] ions in the solution.","There is almost no [H+], so the oxygen atoms take [H+] from [H2O].","There is no [H2O] in a basic solution."],ans:3,explain:"Each [H2O] that gives up an [H+] becomes [OH-], and each oxygen atom that takes an [H+] becomes [OH-].",
  why:["Each oxygen atom goes from 0 to −2 in both solutions. How many electrons is that?","The oxygen atoms need [H+], and the [OH-] ions are already in the solution. What else in the solution contains hydrogen?","","A basic solution is mostly [H2O]. What does it have very little of?"]}),
 q({type:"mc",stem:"When a half-reaction is balanced in an acidic solution, which substance is added to the side that needs oxygen atoms?",choices:["[O2]","[OH-]","[H+]","[H2O]"],ans:4,explain:"Water is in every aqueous solution, and each molecule supplies one oxygen atom.",
  why:["The reaction takes place in water, not in oxygen gas. Which substance in the solution contains oxygen?","An acidic solution has very few [OH-] ions. Which other substance contains oxygen?","[H+] balances the hydrogen atoms. Which substance contains oxygen?",""]}),
 q({type:"mc",stem:"How many electrons are needed to balance the half-reaction [ClO3^- + 6H+] + ___[e- → Cl- + 3H2O]?",choices:["1","5","6","7"],ans:3,explain:"The left side has a charge of (−1) + 6(+1) = +5, and the right side has a charge of −1. Adding 6 electrons to the left makes both sides −1.",
  why:["The right side has a charge of −1. What is the total charge of the left side without the electrons?","+5 is the total charge of the left side. It has to become −1, not 0.","","Check the charge of the left side. Add the charge of [ClO3^-] to the charge of the 6 [H+] ions."]}),
 q({type:"mc",stem:"Which half-reaction shows [NO2^-] changing into [NO3^-] in a basic solution?",choices:["[NO2^- + H2O → NO3^- + 2H+ + 2e-]","[NO2^- + 2OH- → NO3^- + H2O + 2e-]","[NO2^- + 2OH- → NO3^- + 2H2O + 2e-]","[NO2^- + H2O + 2OH- → NO3^- + 2H2O + 2e-]"],ans:2,explain:"The left side needs 1 O and the right side then needs 2 H. After [H2O] is canceled, both sides have 4 O, 2 H and a total charge of −3.",
  why:["This one is balanced for an acidic solution. Which ion does a basic solution have almost none of?","","One [H2O] should cancel from both sides, not only from the left. Count the oxygen atoms.","[H2O] is on both sides. What can be canceled?"]}),
 q({type:"build",stem:"Dichromate ions, [Cr2O7^2-], change into chromium (III) ions, [Cr3+], in an acidic solution. Write the balanced reduction half-reaction.",build:{type:"half",medium:"acid",kind:"red",tray:["Cr2O7^2-","Cr3+","H2O","H+","e-"],want:{L:{"Cr2O7^2-":1,"H+":14,"e-":6},R:{"Cr3+":2,H2O:7}},good:"Two chromium atoms each go from +6 to +3, so 6 electrons are gained."}}),
 q({type:"cr",stem:"A student writes this half-reaction: [H2O2 + 2H+ + e- → 2H2O].",parts:["Use the total charge of each side to show that the half-reaction is not balanced","Write the balanced half-reaction"],
  model:["The total charge is 2(+1) + (−1) = +1 on the left and 0 on the right. <i>Also accept any response that gives both values and states or shows that they are not equal.</i>","[H2O2 + 2H+ + 2e- → 2H2O]. <i>Accept the substances on each side in any order.</i>"],noCredit:"“The charges are not equal” with no values, or an answer that changes the formula of a substance."}),
 q({type:"cr",stem:"In the fuel cells of the Apollo spacecraft, the half-reactions were [O2 + 2H2O + 4e- → 4OH-] and [H2 + 2OH- → 2H2O + 2e-].",parts:["Write the balanced overall equation",rich("Explain why [OH-] is not in the overall equation, even though the fuel cells contained potassium hydroxide")],
  model:["[2H2 + O2 → 2H2O]","After the second half-reaction is multiplied by 2, it uses 4 [OH-], and the first half-reaction forms 4 [OH-], so they cancel. <i>Also accept: the same number of [OH-] ions is on both sides, or the [OH-] ions that are used are replaced.</i>"],noCredit:"“It cancels” without stating that [OH-] is on both sides, or that it is used and formed in equal amounts."})
]);
})();
