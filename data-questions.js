/* data-questions.js: AS.DATAQ, questions that students answer with values from a real table or graph.
   Load after site.js, with data-questions.css.

   AS.DATAQ.mount(host, sets)
     set: {name, title, intro, plot (options of AS.PLOT) or table (options of AS.TABLE), src, qs:[question, ...]}
     question: {ask, u, ans, calc, lo, hi, tol, traps:[[value, hint], ...], miss, how, good}
         ans = the right value        lo, hi = the range that counts, when students read a graph        calc = the working, as in AS.CALC.grade: the answers that come from rounding its steps count, and one that was rounded too much gets a prompt
         tol = how far off counts, as a fraction. It is only for an answer that has no working (0.02)
         traps = values that come from a known mistake, each with a hint that names the mistake
         miss = the hint for any other wrong value        how = the setup, shown after three tries
     evidence question: {ask, pair:{x:"temperature", xu:"°C", y:"solubility", yu:"mg/L", f:x=>value, min, max, abs}, miss, how, good}
         students pick any two places in the data and write both values for each */
(function(){
"use strict";
const A=window.AS=window.AS||{}, D=A.DATAQ={};
const el=(t,c,h)=>{ const e=document.createElement(t); if(c) e.className=c; if(h!=null) e.innerHTML=h; return e; };
const num=s=>{ const p=A.parseTyped?A.parseTyped(String(s).replace(/[−–]/g,"-")):{v:parseFloat(s)}; return p&&isFinite(p.v)?p.v:null; };
const near=(v,w,t)=>Math.abs(v-w)<=Math.abs(w)*(t||.02)+1e-9;
const box=(label,w)=>{ const i=el("input","dq-i"); i.type="text"; i.autocomplete="off"; i.dataset.nofmt=""; i.dataset.nomath=""; i.setAttribute("aria-label",label); if(w) i.style.width=w+"px"; return i; };
D.near=near;

function question(q,n,onRight){ const c=el("div","dq-q"), row=el("div","dq-r"), msg=el("div","dq-m"), btn=el("button","btn","Check"); btn.type="button"; msg.setAttribute("role","status"); c.append(el("p","dq-a",`<b>${n}.</b> ${q.ask}`)); let tries=0, seen="", I=[];
  if(q.pair){ const P=q.pair; [0,1].forEach(k=>{ const r=el("div","dq-p"), a=box(`${P.x} ${k+1}`,90), b=box(`${P.y} ${k+1}`,90); r.append(k?"and at ":"At ",a,` ${P.xu}, the ${P.y} is `,b,` ${P.yu}`); I.push(a,b); row.append(r); }); row.classList.add("pair"); }
  else { const i=box("Answer to question "+n); I=[i]; row.append(i,el("span","dq-u",q.u||"")); }
  row.append(btn); c.append(row,msg); const say=(k,t)=>{ msg.className="dq-m "+k; msg.innerHTML=t; };
  I.forEach((i,k)=>{ i.addEventListener("input",()=>{ I.forEach(x=>x.classList.remove("no")); if(!/how/.test(msg.className)) say("",""); }); i.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); const nx=I.slice(k+1).find(x=>!x.value.trim()); nx?nx.focus():check(); } }); });
  const wrong=(hint,b)=>{ const key=I.map(i=>i.value.trim()).join("|"); if(key!==seen){ seen=key; tries++; } b.forEach(i=>i.classList.add("no")); say(tries>=3?"bad how":"bad","Not yet. "+hint+(tries>=3?`<div class="dq-how">${q.how}</div>`:"")); b[0].focus(); };
  function check(){ const V=I.map(i=>num(i.value)), k=I.findIndex((i,j)=>V[j]==null); if(k>=0){ say("warn",I[k].value.trim()?"Type a number.":q.pair?"Fill in all four values.":"Type your answer first."); I[k].focus(); return; }
    if(q.pair){ const P=q.pair, out=[0,2].find(j=>V[j]<P.min||V[j]>P.max); if(out!=null) return wrong(`The data go from ${P.min} to ${P.max} ${P.xu}. Choose a ${P.x} in that range.`,[I[out]]); if(near(V[0],V[2],.001)) return wrong(`Evidence compares two different ${P.x}s.`,[I[2]]);
      const off=[0,2].find(j=>Math.abs(V[j+1]-P.f(V[j]))>P.abs); if(off!=null) return wrong(`Read the ${P.y} at ${I[off].value.trim()} ${P.xu} again.`,[I[off+1]]); if(near(V[1],V[3],.001)) return wrong(`Those two values are almost the same. Choose ${P.x}s that are farther apart.`,[I[2]]); }
    else { const v=V[0], r=q.calc&&A.CALC?A.CALC.grade(I[0].value,q.calc):null; if(r&&r.ask){ say("warn",r.ask); return; } const ok=r?r.ok:q.lo!=null?v>=q.lo-1e-9&&v<=q.hi+1e-9:near(v,q.ans,q.tol); if(!ok){ const t=(q.traps||[]).find(t=>near(v,t[0],.03)), z=v>0&&Math.log10(v/q.ans), p=z!==false&&Math.abs(z)>.5&&Math.abs(z-Math.round(z))<.012; return wrong(t?t[1]:p?"The digits are right, but the decimal point is in the wrong place. Check the units.":q.miss,I); } }
    I.forEach(i=>{ i.readOnly=true; i.classList.add("ok"); }); btn.remove(); c.classList.add("done"); say("good","Correct. "+q.good); onRight(); }
  btn.onclick=check; return c; }

D.mount=(host,sets)=>{ host.innerHTML=""; const b=el("div","lab-b dq"), bar=el("div","seg"), panes=[]; bar.setAttribute("role","group"); bar.setAttribute("aria-label","Data"); b.append(el("p","how","Use the data to answer each question."),bar); host.append(b);
  const go=i=>{ [...bar.children].forEach((x,k)=>x.setAttribute("aria-pressed",String(k===i))); panes.forEach((p,k)=>{ p.hidden=k!==i; }); if(!panes[i].dataset.on) fill(i); };
  function fill(i){ const s=sets[i], p=panes[i]; p.dataset.on=1; if(s.intro) p.append(el("p","dq-in",s.intro)); const f=el("div","dq-fig"); p.append(f); if(s.plot) A.PLOT.mount(f,s.plot); else A.TABLE.mount(f,s.table); p.append(el("p","dq-src",s.src));
    const score=el("p","dq-s"); let right=0; const paint=()=>{ score.innerHTML=right<s.qs.length?`${right} of ${s.qs.length} correct`:`All ${s.qs.length} correct.${i+1<sets.length?` Next, try ${sets[i+1].name}.`:""}`; }; s.qs.forEach((q,n)=>p.append(question(q,n+1,()=>{ right++; paint(); }))); p.append(score); paint(); }
  sets.forEach((s,i)=>{ const x=el("button","",s.name); x.type="button"; x.onclick=()=>go(i); bar.append(x); const p=el("div","dq-set"); panes.push(p); b.append(p); }); go(0); };

/* ---------- the data ---------- */
const O2T=[[0,14.62],[5,12.77],[10,11.29],[15,10.08],[20,9.09],[25,8.26],[30,7.56],[35,6.95]];
const line=pts=>x=>{ for(let i=1;i<pts.length;i++) if(x<=pts[i][0]){ const [a,b]=[pts[i-1],pts[i]]; return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]); } return pts[pts.length-1][1]; };
const USGS='Source: U.S. Geological Survey, <a href="https://pubs.usgs.gov/tm/09/a6.2/tm9a6.2.pdf" target="_blank" rel="noopener">National Field Manual, Chapter A6.2, Dissolved Oxygen</a>, Table 6.2–2';
D.U9=[
 {name:"Oxygen and Temperature",intro:"Fish breathe the oxygen gas that is dissolved in water. The graph shows how much oxygen can dissolve in fresh water at a pressure of 760 mm Hg.",src:USGS+".",
  plot:{W:620,H:380,aria:"Solubility of oxygen in fresh water from 0 to 35 degrees Celsius. It falls from 14.6 to 7.0 milligrams per liter.",x:{min:0,max:35,step:5,minor:1,title:"Temperature (°C)"},y:{min:0,max:16,step:2,minor:.5,title:"Solubility of O<sub>2</sub> (mg/L)"},lines:[{pts:O2T,smooth:true,dots:true}]},
  qs:[{ask:"What is the solubility of oxygen at 10. °C?",u:"mg/L",ans:11.29,lo:10.9,hi:11.7,miss:"Find 10 °C on the bottom axis. Go up to the line, and then go left to the other axis.",how:"At 10 °C, the line is a little above 11 mg/L.",good:"The point is a little above 11 mg/L."},
   {ask:"A fish tank holds 40.0 L of water at 25 °C. What is the greatest mass of oxygen that can dissolve in the water?",u:"mg",ans:330,lo:314,hi:346,traps:[[8.26,"That is the mass in 1 L. The tank holds 40.0 L."],[4.84,"Dividing gives the wrong unit. Every liter holds the same mass of oxygen, so multiply."]],miss:"Read the solubility at 25 °C. That is the mass of oxygen in each liter.",how:"8.3 mg/L × 40.0 L = ?",good:"Each liter holds about 8.3 mg, and there are 40.0 L."},
   {ask:"Give evidence from the graph that oxygen is less soluble in warm water than in cold water. Choose any two temperatures.",pair:{x:"temperature",xu:"°C",y:"solubility",yu:"mg/L",f:line(O2T),min:0,max:35,abs:.45},miss:"Read the graph again.",how:"Choose a temperature on the bottom axis, go up to the line, and then go left to read the solubility. Do this twice.",good:"The solubility is lower at the higher temperature. Your values show it."}]},
 {name:"Oxygen and Pressure",intro:"Air pressure is lower on a mountain than at sea level. The table shows how much oxygen can dissolve in fresh water at 20.0 °C.",src:USGS+".",
  table:{head:false,cols:[{t:"Air pressure",u:"mm Hg"},{t:"Solubility of O<sub>2</sub>",u:"mg/L"}],rows:[["700.","8.36"],["720.","8.60"],["740.","8.85"],["760.","9.09"],["780.","9.34"]]},
  qs:[{ask:"Estimate the solubility of oxygen at 730. mm Hg.",u:"mg/L",ans:8.73,lo:8.66,hi:8.79,traps:[[8.6,"That is the value at 720. mm Hg. The answer is between two rows of the table."],[8.85,"That is the value at 740. mm Hg. The answer is between two rows of the table."]],miss:"730. mm Hg is halfway between two rows of the table. The solubility is about halfway between their values.",how:"(8.60 mg/L + 8.85 mg/L) ÷ 2 = ?",good:"It is halfway between 8.60 and 8.85 mg/L."},
   {ask:"A 10.0 L sample of water is saturated with oxygen at 780. mm Hg. The pressure drops to 700. mm Hg, and the temperature stays at 20.0 °C. What mass of oxygen leaves the water?",u:"mg",ans:9.8,calc:{v:[9.8],N:2},traps:[[.98,"That is the mass that leaves 1 L. The sample is 10.0 L."],[93.4,"That is the mass of oxygen at the start. How much is still dissolved at 700. mm Hg?"],[83.6,"That is the mass of oxygen that stays in the water. How much was there at the start?"]],miss:"Find how much oxygen each liter can hold at both pressures. The difference has to leave.",how:"(9.34 mg/L − 8.36 mg/L) × 10.0 L = ?",good:"At lower pressure, less gas can stay dissolved. This is also why soda fizzes when the bottle is opened."}]},
 {name:"Ions in Seawater",intro:"Seawater is a solution of many ions. The table shows the six with the greatest concentrations.",src:'Source: U.S. Geological Survey, <a href="https://pubs.water.usgs.gov/wsp2254/pdf/intro.pdf" target="_blank" rel="noopener">Study and Interpretation of the Chemical Characteristics of Natural Water, Water-Supply Paper 2254</a>, Table 2.',
  table:{cols:[{t:"Ion"},{t:"Concentration",u:"mg/L"}],rows:[["Chloride, Cl<sup>−</sup>","19,000"],["Sodium, Na<sup>+</sup>","10,500"],["Sulfate, SO<sub>4</sub><sup>2−</sup>","2,700"],["Magnesium, Mg<sup>2+</sup>","1,350"],["Calcium, Ca<sup>2+</sup>","410"],["Potassium, K<sup>+</sup>","390"]]},
  qs:[{ask:"Magnesium metal can be made from seawater. How many grams of Mg<sup>2+</sup> are in 5.00 L of seawater?",u:"g",ans:6.75,calc:{t:[1350,5],b:[1000],N:3},traps:[[6750,"That is the mass in milligrams. The question asks for grams."],[1.35,"That is the mass in 1 L. The sample is 5.00 L."],[.27,"Dividing gives the wrong unit. Every liter holds the same mass, so multiply."]],miss:"Use the concentration of Mg<sup>2+</sup> to find the mass in 5.00 L. Then change milligrams to grams.",how:"1,350 mg/L × 5.00 L × (1 g / 1,000 mg) = ?",good:"There are 1,350 mg in each liter, so 5.00 L holds 6,750 mg, or 6.75 g."},
   {ask:"What volume of seawater contains 1.00 g of Ca<sup>2+</sup>?",u:"L",ans:2.44,calc:{t:[1000],b:[410],N:2},traps:[[.41,"That is the mass of Ca<sup>2+</sup> in 1 L. Turn the division around."],[410,"That is the concentration in the table. How many liters hold 1,000 mg?"],[.00244,"Change 1.00 g to milligrams first, because the table is in mg/L."]],miss:"Change 1.00 g to milligrams. Each liter holds 410 mg.",how:"1,000 mg ÷ 410 mg/L = ?",good:"One liter holds only 410 mg, so more than 2 L is needed."},
   {ask:"What is the molarity of Na<sup>+</sup> in seawater?",u:"M",ans:.457,calc:{t:[10.5],b:[22.99],N:3},traps:[[457,"Change the mass of Na<sup>+</sup> from milligrams to grams first."],[10.5,"That is the mass of Na<sup>+</sup> in grams per liter. Molarity uses moles."],[241,"Divide the mass by the molar mass to find moles."]],miss:"Find the grams of Na<sup>+</sup> in 1 L. Then change grams to moles with the molar mass of sodium, 22.99 g/mol.",how:"10.5 g ÷ 22.99 g/mol = ? mol of Na<sup>+</sup> in 1 L",good:"There are 10.5 g of Na<sup>+</sup> in each liter, which is 0.457 mol."}]}];
})();
