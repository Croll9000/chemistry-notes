/* solution-lab.js: Molarity Problems (sol-molarity). Load after activity-levels.js and calc-builder.js.
   AS.SOLN.practice(host)   three levels: drag the setup, fill in the blanks, empty sheet. Every problem finds the molarity with M = n / V. */
(function(){ "use strict"; const A=window.AS, V=A&&A.LV; if(!V||A.SOLN) return; const {el}=V;
const link=(u,t)=>`Source: <a href="${u}" target="_blank" rel="noopener">${t}</a>`, ORS=link("https://supply.unicef.org/s1561120.html","UNICEF Supply Division, Oral Rehydration Salts"), BAG=link("https://labeling.pfizer.com/ShowLabeling.aspx?id=4609","Pfizer, Sodium Chloride Injection, USP (label)"), VIN=link("https://www.fda.gov/regulatory-information/search-fda-guidance-documents/cpg-sec-525825-vinegar-definitions-adulteration-vinegar-eels","U.S. FDA, Compliance Policy Guide, Sec. 525.825, Vinegar");
const u=(t,u,s,x)=>({t,u,s,...x}), mm=(t,s,h,or)=>u(t,"g",s,{n:"molar mass of "+h,look:true,or,miss:`Check the molar mass of ${h}.`});
const GLU=mm("180.18","C6H12O6","glucose",[180,180.2,180.16,180.156]), NACL=mm("58.44","NaCl","NaCl",[58.4,58.5,58.44,58.443]), KCL=mm("74.55","KCl","KCl",[74.5,74.6,74.55,74.551]), ACE=mm("60.05","HC2H3O2","HC<sub>2</sub>H<sub>3</sub>O<sub>2</sub>",[60,60.1,60.05,60.052,60.06]);
/* the steps: grams to moles (g), milliliters to liters (mL), and then M = n / V */
const make=o=>{ const steps=[], v={M:{n:"molarity",u:"M",type:["molarity"]},n:{t:o.n,u:"mol",n:"moles of solute",type:["mol","moles"]},V:{t:o.L,u:"L",n:"volume of the solution",type:["L","liters"]}};
  if(o.g){ v.n={from:steps.length,u:"mol",n:"moles of solute",type:["mol","moles"]}; steps.push({title:"Change grams to moles",start:u(o.g,"g",o.is[0],{n:"mass of solute"}),factors:[[u("1","mol",o.is[0]),o.mm]],want:{u:"mol",s:o.is[0]}}); }
  if(o.mL){ v.V={from:steps.length,u:"L",n:"volume of the solution",type:["L","liters"]}; steps.push({title:"Change milliliters to liters",start:{t:o.mL,u:"mL",n:"volume of the solution"},factors:[[{t:"1",u:"L"},{t:"1000",u:"mL"}]],want:{u:"L"}}); }
  steps.push({title:steps.length?"Find the molarity":"",formula:"M = n / V",find:"M",vars:v}); return {is:o.is,ask:o.ask,src:o.src||"",good:o.good,steps}; };
const salt=["NaCl","sodium chloride","salt"];
const L1=[
 {is:salt,ask:"A solution has 0.60 mol of {NaCl} in 2.0 L. What is its molarity?",n:"0.60",L:"2.0",good:"Every liter has 0.30 mol of NaCl."},
 {is:salt,ask:"A solution has 1.5 mol of {NaCl} in 0.50 L. What is its molarity?",n:"1.5",L:"0.50",good:"Half a liter has 1.5 mol, so a whole liter would have 3.0 mol."},
 {is:["KCl","potassium chloride"],ask:"A solution has 0.20 mol of {KCl} in 4.0 L. What is its molarity?",n:"0.20",L:"4.0",good:"The 0.20 mol is spread through 4.0 L, so each liter has only 0.050 mol."}].map(make);
const L2=[
 {is:["KNO3","potassium nitrate"],ask:"A student dissolves 0.0250 mol of {KNO3} in water to make 125 mL of solution. What is the molarity?",n:"0.0250",mL:"125",good:"125 mL is one eighth of a liter, so a whole liter would have 8 times as many moles."},
 {is:["C6H12O6","glucose","sugar"],ask:"Doctors treat dehydration with a drink that has 13.5 g of glucose, {C6H12O6}, in 1.00 L of solution. What is the molarity of the glucose?",g:"13.5",mm:GLU,L:"1.00",src:ORS,good:"This is the same as 75 millimoles in each liter."},
 {is:["KCl","potassium chloride"],ask:"The same drink has 1.50 g of potassium chloride, {KCl}, in 1.00 L of solution. What is the molarity of the {KCl}?",g:"1.50",mm:KCL,L:"1.00",src:ORS,good:"The body also loses potassium ions when a person is dehydrated."}].map(make);
const L3=[
 {is:salt,ask:"Hospitals give patients salt water through an IV. A 250. mL bag has 2.25 g of {NaCl} in it. What is the molarity of the {NaCl}?",g:"2.25",mm:NACL,mL:"250.",src:BAG,good:"The label gives the same answer in other units: 154 millimoles of Na<sup>+</sup> in each liter."},
 {is:["HC2H3O2","acetic acid","CH3COOH","C2H4O2","acid"],ask:"Most vinegar has more than 4.00 g of acetic acid, {HC2H3O2}, in every 100. mL. What is the molarity of a vinegar that has exactly 4.00 g in 100. mL?",g:"4.00",mm:ACE,mL:"100.",src:VIN,good:"Many bottles in stores are a little more concentrated than this."},
 {is:salt,ask:"The drink for dehydration has 2.60 g of table salt, {NaCl}, in 1.00 L of solution. What is the molarity of the {NaCl}?",g:"2.60",mm:NACL,L:"1.00",src:ORS,good:"This is less than one third as concentrated as the salt water in an IV bag."}].map(make);
const set=(Q,k)=>p=>{ const b=el("div"); b.style.padding="6px 16px 16px"; p.append(b); A.CALCPAD.quiz(b,Q,{key:"sol-molarity-p"+k,levels:false,level:k}); };
const practice=host=>V.shell(host,[["Drag cards",set(L1,1)],["Fill in",set(L2,2)],["Write it all",set(L3,3)]]);
const C=A.CARDS=A.CARDS||{}; C["sol-molarity#mg"]={...C["sol-molarity#mg"],p:"Calculate the molarity of a solution.",
 art:t=>{ const c=(x,y,q,z,w=700,f="InterSupSub,Inter,Arial")=>`<text x="${x}" y="${y}" font-family="${f}" font-size="${z}" font-weight="${w}" text-anchor="middle" fill="#1b2328">${q}</text>`; return `${c(128,88,"M =",38)}${c(214,64,"n",34)}<path d="M178 76H250" stroke="#1b2328" stroke-width="3"/>${c(214,108,"V",34)}${["0.500 mol","2.00 L","? M"].map((q,i)=>`<g opacity="${Math.max(0,Math.min(1,(t-.6-i*.4)*3)).toFixed(2)}"><rect x="${18+i*112}" y="138" width="100" height="42" rx="8" fill="#e2f4f8" stroke="#1b2328" stroke-width="2"/>${c(68+i*112,165,q,17)}</g>`).join("")}`; }};
A.SOLN={practice}; })();
