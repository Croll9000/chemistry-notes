/* title-cards.js: the purpose and the small moving picture on the title card of each activity. Used by folds.js, which explains the format.
   A picture shows what the activity is about, but not what students find out in it. It is drawn with the site's own atoms, light and arrows. */
(function(){
"use strict";
const A=window.AS; if(!A) return;
const C=A.CARDS=A.CARDS||{}, INK="#1b2328", HEAT="#EE7008", HOT="#e57a66", COLD="#a8cdf0";
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), go=(t,a,b)=>{ const u=clamp((t-a)/(b-a)); return u*u*(3-2*u); }, f=v=>(+v).toFixed(1);
const atom=(x,y,r,s)=>A.STD.atomC(x,y,r,s), words=(x,y,s,o={})=>A.U7.t(x,y,s,Object.assign({fs:16,w:600},o));
const show=(u,s)=>`<g opacity="${f(clamp(u)*100)/100}">${s}</g>`;
/* energy: the orange block arrow, with its tip at x,y */
const arrow=(x,y,deg,L=52,h=26)=>`<path transform="translate(${f(x)} ${f(y)}) rotate(${deg})" d="M${-L} ${-h*.26}H${-h*.7}V${-h*.55}L0 0L${-h*.7} ${h*.55}V${h*.26}H${-L}Z" fill="${HEAT}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
const box=(x,y,w,h,c)=>`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`;
/* particles of a solid that vibrate in place; more = a higher temperature */
const solid=(x,y,nx,ny,d,r,c,t,more)=>{ let s=""; for(let i=0;i<nx;i++) for(let j=0;j<ny;j++){ const k=i*7.3+j*3.1; s+=`<circle cx="${f(x+i*d+Math.sin(t*(9+k%3)+k)*more)}" cy="${f(y+j*d+Math.cos(t*(8+k%4)+k*2)*more)}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="1.5"/>`; } return s; };

C["b-bonds#breaker"]={p:"Measure the energy needed to break different bonds, and compare it with the energy released when they form.",
  say:"Pull two bonded atoms apart and read the energy on the meter. As you test each molecule, look for a connection between the number of bonds and the energy needed to break them.",
  art:t=>{ const u=go(t,1.4,3.6), gap=78+u*92, x=180-gap/2, X=180+gap/2, whole=u<.55;
    return (whole?`<path d="M${f(x)} 92H${f(X)}" stroke="${INK}" stroke-width="5"/>`:"")+atom(x,92,34,"H")+atom(X,92,34,"H")+show(go(t,.7,1.3),arrow(180,140,-90)+words(180,212,"Energy")); }};

C["b-bonds#maker"]={p:"Choose two elements and find out which type of bond they form.",
  say:"Sodium and chlorine form an ionic bond, but two chlorine atoms form a covalent bond. Try different pairs of elements until you can predict the type of bond before you see it.",
  art:t=>{ const u=go(t,.4,1.5), tile=(x,n,s,name,c)=>`<rect x="${f(x)}" y="28" width="92" height="100" rx="4" fill="${c}" stroke="${INK}" stroke-width="2"/>`+words(x+46,49,n,{fs:14})+words(x+46,90,s,{fs:36,w:700,math:false})+words(x+46,116,name,{fs:14});
    return tile(-100+u*150,"11","Na","Sodium","#f6c3cc")+tile(368-u*150,"17","Cl","Chlorine","#bfe3f5")+show(go(t,1.5,1.9),words(180,90,"+",{fs:32,math:false}))
      +["Ionic?","Covalent?","Metallic?"].map((w,i)=>show(go(t,2+i*.5,2.5+i*.5),words(64+i*116,182,w,{fs:18}))).join(""); }};

C["t-heat#transfer"]={p:"See how heat moves by conduction, convection and radiation.",
  say:"Heat can move from one place to another by conduction, convection or radiation. Compare what the particles are doing in each one, and notice which one doesn’t need particles.",
  art:t=>{ const a=go(t,.4,.9), b=go(t,1.4,1.9), c=go(t,2.4,2.9);
    const k=solid(26,74,2,4,20,8,"#E00000",t,1.7)+solid(70,74,2,4,20,8,"#2E75D6",t,.6), loop=[0,1,2,3,4,5,6,7,8,9].map(i=>{ const q=(i/10+t*.09)*2*Math.PI; return `<circle cx="${f(180+Math.cos(q)*24)}" cy="${f(104+Math.sin(q)*28)}" r="6" fill="${Math.cos(q)<0?"#E00000":"#2E75D6"}" stroke="${INK}" stroke-width="1.5"/>`; }).join("");
    const w=`<path d="M136 56V146H224V56" fill="none" stroke="${INK}" stroke-width="3"/><path d="M138 64H222V144H138Z" fill="#cbe6f8"/><path d="M138 64H222" stroke="#4f93c9" stroke-width="2"/>`+loop;
    const ray=[0,1].map(i=>A.WAVE.photon(284+((t*26+i*34)%34)+22,84+i*40,0,{t,w:16,L:40,amp:6,c:A.WAVE.IR})).join("");
    return show(a,`<path d="M58 60V148" stroke="${INK}" stroke-width="2"/><rect x="12" y="60" width="92" height="88" fill="none" stroke="${INK}" stroke-width="2.5"/>`+k+words(58,186,"Conduction"))+show(b,w+words(180,186,"Convection"))+show(c,ray+words(302,186,"Radiation")); }};

C["t-heat#label"]={p:"Identify the type of heat transfer in everyday examples.",
  say:"A campfire heats the food above it and the people sitting around it in different ways. Decide whether the heat in each picture is being transferred by conduction, convection or radiation."};

C["greenhouse#gh"]={p:"Find out which gases in the air absorb visible light and infrared radiation, and what happens to the energy they absorb.",
  say:"Sunlight passes through the air on its way to the ground, but some of the infrared radiation that leaves the ground does not get back out. Shine both types of light at four gases to find out which ones absorb it.",
  art:t=>{ const x=96+((t*34)%110), v=A.WAVE.photon(x,72,0,{t,w:16,L:60,c:"#00A651"}), i=A.WAVE.photon(x,140,0,{t,w:26,L:72,c:A.WAVE.IR});
    const m=A.GREEN.mol("CO2",286,106,1.7,0);
    return show(go(t,.3,.8),m)+show(Math.min(go(t,.8,1.2),clamp((206-x)/14)),v+i)+show(go(t,.8,1.3),words(90,38,"Visible light")+words(90,186,"Infrared radiation")); }};

C["t-heat#equil"]={p:"Bring a hot block and a cold block together, and follow the temperature of each one.",
  say:"When you put a hot block against a cold one, both temperatures change. Predict the temperature where they will stop, then watch the particles collide to see how the energy is transferred.",
  art:t=>{ const u=go(t,1.4,3), g=(1-u)*46, L=52-g/2, R=180+g/2;
    return box(L,56,128,96,"#fbe3df")+solid(L+19,72,5,4,22.5,9,"#E00000",t,2)+box(R,56,128,96,"#e3effb")+solid(R+19,72,5,4,22.5,9,"#2E75D6",t,.7)+words(L+64,40,"Hot",{c:"#c40000"})+words(R+64,40,"Cool",{c:"#005ea3"})+show(go(t,3,3.6),words(180,190,"What happens to the particles?")); }};

C["t-heat#race"]={p:"Compare how quickly heat travels through metal, glass and plastic.",
  say:"A metal spoon in hot soup burns your fingers long before a plastic one does. Place five different rods in hot water and see how long each one takes to melt the butter on top.",
  art:t=>{ const c=["#c8753d","#c9ced6","#9aa3ab","#cdeaf6","#f3dc9a"]; let s=`<path d="M36 138H324V196H36Z" fill="#f7c9c5"/><path d="M36 138H324" stroke="#c40000" stroke-width="2"/><path d="M36 118V197H324V118" fill="none" stroke="${INK}" stroke-width="3"/>`;
    c.forEach((k,i)=>{ const x=76+i*52, u=go(t,.3+i*.25,.9+i*.25), y=-150*(1-u); s+=`<g transform="translate(0 ${f(y)})"><rect x="${x-8}" y="52" width="16" height="134" fill="${k}" stroke="${INK}" stroke-width="2"/><rect x="${x-13}" y="40" width="26" height="12" rx="2" fill="#ffe28a" stroke="${INK}" stroke-width="2"/></g>`; });
    return s+show(go(t,2.4,2.9),words(180,22,"Butter on top, hot water below",{fs:14})); }};

C["t-heat#rate"]={p:"Find out what makes heat flow through a material faster or slower.",
  say:"Homes lose heat through their walls in the winter. Treat the block in this simulation as a wall, and find out which changes slow down the heat transfer.",
  art:t=>{ const w=60+Math.sin(clamp(t-1,0,3.14)*2)*26, h=72+(t>4.14?Math.sin(clamp(t-4.14,0,3.14)*2)*28:0), L=180-w/2, R=180+w/2, s=((t*22)%14);
    return box(L-104,42,104,130,HOT)+box(R,42,104,130,COLD)+box(L,107-h/2,w,h,"#cb8a45")+arrow(180+17+s-7,107,0,34,24)+words(L-52,30,"Hot",{c:"#c40000"})+words(R+52,30,"Cold",{c:"#005ea3"})
      +show(go(t,1,1.4)*(1-go(t,4,4.3)),words(180,202,"Thickness"))+show(go(t,4.3,4.6),words(180,202,"Area")); }};
C["light#wave"]={p:"Find out how the wavelength and frequency of a light wave are related.",
  say:"An FM radio wave is about 3 meters long, and an X-ray is about as small as an atom. Change the wavelength and watch what happens to the frequency.",
  art:t=>{ const L=95-60*(.5-.5*Math.cos(t*.9)), n=300; let d=""; for(let x=0;x<=n;x+=2) d+=(x?"L":"M")+f(30+x)+" "+f(100-38*Math.sin((x/L-t*40/L)*2*Math.PI)); return `<path d="M30 100H330" stroke="#cfdde1" stroke-width="1.5"/><path d="${d}" fill="none" stroke="#c40000" stroke-width="3.5" stroke-linejoin="round"/>`+words(180,190,"Wavelength is changing"); }};
C["emspectrum#emgame"]={p:"Use a wavelength or frequency to identify the type of light.",
  say:"You will be given the wavelength or frequency of a light wave. Use the electromagnetic spectrum to find out whether it is visible light, an X-ray or another type of light."};
C["emspectrum#rank"]={p:"Put four photons in order from highest to lowest energy.",
  say:"Gamma rays can damage living cells, but radio waves pass through your body without harming you. Use wavelength to put four photons in order, with the highest energy at the top.",
  art:t=>{ const w=[18,30,46,70]; return w.map((l,i)=>show(go(t,.3+i*.35,.8+i*.35),A.WAVE.photon(326,[142,46,190,94][i],0,{t,w:l,L:285,amp:11,c:["#7A3FD0","#00A651","#c40000","#EE7008"][i]}))).join(""); }};
C["greenhouse#sort"]={p:"Sort eight statements by whether they describe the ozone layer or the greenhouse effect.",
  say:"The ozone layer and the greenhouse effect both involve gases that absorb light, so they are easy to mix up. Sort each statement by which one it describes.",
  art:t=>{ const u=go(t,.4,1), v=go(t,1.4,2), bin=(x,w)=>box(x,40,150,120,"#fff")+words(x+75,190,w); return show(u,bin(20,"Ozone layer")+A.SIMK.draw({atoms:[["O",0,-8,10],["O",-24,8,10],["O",24,8,10]],bonds:[[0,1,1],[0,2,2]]},95,102,0,1.6))+show(v,bin(190,"Greenhouse effect")+A.GREEN.mol("CO2",265,100,1.6,0)); }};

/* Unit 6. cancel: a quantity times a conversion factor. The unit that cancels is crossed out. [number, unit] for the start, the top and the bottom */
const cancel=(a,top,bot)=>t=>{ const q=(x,y,[n,u],c,off)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="21" font-weight="600" fill="${INK}">${n} <tspan fill="${c}"${off?' text-decoration="line-through"':""}>${u}</tspan></text>`, c=t>1.8, d=t>2.4;
  return show(go(t,.1,.5),q(72,117,a,"#c40000",c))+show(go(t,.7,1.3),`<text x="150" y="118" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="24" fill="${INK}">×</text><path d="M168 110H348" stroke="${INK}" stroke-width="2.5"/>`+q(258,98,top,"#00843c")+q(258,136,bot,"#c40000",d)); };
const CP="Write the whole calculation yourself, one line at a time.", VP="Fill in the words from the notes.";
["s-moles","s-molarmass","s-molvolume","s-ratios","s-multistep","s-percent","s-empirical","s-pct-empirical","s-limiting","s-yield"].forEach(p=>{ C[p+"#vocab"]={p:VP,say:"Read each sentence and type the word that is missing. You can go back to the notes if you forget one."}; });
C["s-moles#da"]={p:"Choose conversion factors that change one unit into another.",say:"A nurse often has to change milligrams of medicine into milliliters. Pick conversion factors that cancel the unit you start with and leave the unit you want.",art:cancel(["15","mg"],["5.0","mL"],["10","mg"])};
C["s-moles#mag"]={p:"Compare 1 mole of different substances.",say:"One mole of copper and one mole of water both have 6.02 × 10²³ particles. Look closely at each sample to see what is the same and what is different."};
C["s-moles#conv"]={p:"Convert between moles and numbers of particles.",say:"Nobody can count the atoms in a sample one at a time. Use Avogadro’s number as a conversion factor, and make sure that the unit you start with cancels.",art:cancel(["2.0","mol"],["6.02 × 10²³","atoms"],["1","mol"])};
C["s-moles#calcpad"]={p:CP,say:"Scientists have measured the atoms in a ball of silicon, and astronauts measure the oxygen they breathe. Convert each amount between moles and particles, and show your work."};
C["s-molarmass#mscale"]={p:"Find the mass of 1 mole of different substances.",say:"You could never count out 1 mole of carbon atoms, but you can weigh it. Put each sample on the balance and compare its mass with the periodic table."};
C["s-molarmass#mmcalc"]={p:"Calculate the molar mass of a compound from its formula.",say:"A formula tells you how many atoms of each element to count. Look up the mass of each one, and watch for subscripts outside parentheses."};
C["s-molarmass#conv"]={p:"Convert between grams and moles.",say:"A balance measures grams, but a chemical equation counts moles. Use the molar mass to change one into the other.",art:cancel(["36.0","g"],["1","mol"],["18.02","g"])};
C["s-molarmass#wool"]={p:"Find out how many moles of oxygen react with steel wool.",say:"Steel wool is thin enough to burn. Weigh it before and after, and use the change in mass to find the moles of oxygen that reacted with it."};
C["s-molarmass#calcpad"]={p:CP,say:"The label on a medicine gives its mass, but the number of moles tells you how many particles are in it. Use the periodic table to find each molar mass, and show your work."};
C["s-molvolume#balloons"]={p:"Find out what determines the volume of a gas when the temperature and pressure stay the same.",say:"A carbon dioxide molecule has 11 times the mass of a helium atom. Fill two balloons with different gases and see whether the heavier gas takes up more space."};
C["s-molvolume#conv"]={p:"Convert between moles and liters of a gas at STP.",say:"It is hard to weigh a gas, but it is easy to measure its volume. Use 22.4 liters as a conversion factor to find how many moles are in a sample.",art:cancel(["5.6","L"],["1","mol"],["22.4","L"])};
C["s-molvolume#particles"]={p:"Draw the particles in two gases that have the same volume.",say:"These containers have the same volume, temperature and pressure, but they hold different gases. Use Avogadro’s law to decide how many molecules to draw."};
C["s-molvolume#calcpad"]={p:CP,say:"On the space station, a machine removes the carbon dioxide that astronauts breathe out. Convert between liters and moles of gas, and show your work."};
C["s-ratios#pick"]={p:"Read mole ratios from balanced equations.",say:"The coefficients in an equation work like a recipe. Find the two substances in the question and choose the ratio that compares them in the right order."};
C["s-ratios#conv"]={p:"Use a mole ratio to convert moles of one substance to moles of another.",say:"A factory that makes ammonia has to know how much hydrogen to buy. Build the mole ratio from the coefficients, with the substance you are given on the bottom.",art:cancel(["6.0","mol H₂"],["2","mol NH₃"],["3","mol H₂"])};
C["s-ratios#particles"]={p:"Draw the particles after a reaction, using the mole ratio.",say:"The Before box shows more molecules than the equation does. Use the mole ratio to decide how many molecules of each product to draw."};
C["s-ratios#calcpad"]={p:CP,say:"Astronauts depend on chemical reactions to clean the air and to make water. Use each equation to find how many moles are needed, and show your work."};
C["s-multistep#tri"]={p:"Convert between grams, liters and particles of one substance.",say:"There is no direct way to change grams into liters or molecules. Go to moles first, then from moles to the unit you want."};
C["s-multistep#stoich"]={p:"Convert an amount of one substance to an amount of another.",say:"These problems start with one substance in a reaction and end with a different one. Put the mole ratio in the middle, and check that every other unit cancels."};
C["s-multistep#soda"]={p:"Predict the mass of sodium carbonate that forms when baking soda is heated, then test your prediction.",say:"Baking soda loses mass in a hot oven because two of its products are gases. Calculate how much solid should be left, then heat a sample and weigh it."};
C["s-multistep#calcpad"]={p:CP,say:"Burning one gallon of gasoline makes almost 9 kilograms of carbon dioxide. Work out what that much gas means in liters, along with two other conversions, and show your work."};
C["s-percent#pct"]={p:"Calculate the percent by mass of an element in a compound.",say:"Fertilizers are compared by how much nitrogen they contain. Find the mass of one element, divide it by the molar mass of the compound, and change it to a percent."};
C["s-percent#calcpad"]={p:CP,say:"Iron companies want ore that contains a lot of iron, and farmers want fertilizer that contains a lot of nitrogen. Calculate each percent by mass, and show your work."};
C["s-percent#hname"]={p:"Name hydrates and write their formulas.",say:"Epsom salt has 7 water molecules for each formula unit of magnesium sulfate. Use the Greek prefixes to turn a name into a formula, or a formula into a name."};
C["s-percent#hlab"]={p:"Heat a hydrate to remove its water, then calculate the percent of water by mass.",say:"Blue copper(II) sulfate turns white when its water is driven off. Weigh the sample before and after heating to find out how much of it was water."};
C["s-empirical#emp"]={p:"Convert between molecular formulas and empirical formulas.",say:"Glucose has 24 atoms in each molecule, but its empirical formula has only 4. Simplify the subscripts, or use the molar mass to go the other way."};
C["s-pct-empirical#pemp"]={p:"Use percent composition to find an empirical formula.",say:"A lab can measure the percent of each element in an unknown substance. Change those percents to moles, then find the simplest whole-number ratio."};
C["s-limiting#beakers"]={p:"Find out how to tell which reactant will be used up first.",say:"Aluminum foil disappears in copper(II) sulfate solution, but sometimes the solution runs out first. Change the amount of foil and record what is left over each time."};
C["s-limiting#lim"]={p:"Calculate which reactant is the limiting reagent.",say:"Find how much product each reactant could make if it had plenty of the other one. The reactant that makes less product runs out first."};
C["s-limiting#particles"]={p:"Draw the products and the reactant that is left over.",say:"The Before box does not have the exact ratio in the equation. React as many molecules as you can, then draw everything that is in the container at the end."};
C["s-yield#copper"]={p:"Find out how your choices in the lab change the percent yield of copper.",say:"The copper you make can stick to the beaker or stay wet. Decide what to do at each step, then compare the mass you collect with the mass you calculated."};
C["s-yield#yld"]={p:"Calculate the theoretical yield and the percent yield of a reaction.",say:"Percent yield compares what you collected with the most you could have made. Find the limiting reagent first, because it sets the theoretical yield."};
C["s-yield#calcpad"]={p:CP,say:"Factories heat limestone to make lime for cement. Calculate how much could form, and compare it with the amount that was collected."};
C["s-practice#g-conv"]={p:"Practice every type of conversion in the unit.",say:"Choose one type of conversion, or mix them together. Before you pick a conversion factor, decide which unit has to cancel."};
C["s-practice#g-mm"]={p:"Calculate the molar mass of a compound from its formula.",say:"You need a molar mass for almost every problem in this unit. Count the atoms of each element, then add their masses."};
C["s-practice#g-pct"]={p:"Calculate the percent by mass of an element in a compound.",say:"Percent composition compares one part with the whole. Find the mass of the element, then divide by the molar mass."};
C["s-practice#g-emp"]={p:"Convert between molecular formulas and empirical formulas.",say:"Some different compounds have the same empirical formula. Simplify the subscripts, or use the molar mass to find the molecular formula."};
C["s-practice#calcpad"]={p:"Write out calculations from the whole unit.",say:"These questions come from every page of the unit. Decide which quantity you are given and which one you need before you start writing."};
})();
