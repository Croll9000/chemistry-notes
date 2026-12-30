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
/* ---- Unit 2 ---- */
/* a symbol with its mass number, atomic number and charge, centered at x,y */
const sym=(x,y,o,fs=64)=>{ const w=A.symW(o.s)*fs*1.04, k=fs*.42, t=(X,Y,v,a)=>`<text x="${f(X)}" y="${f(Y)}" font-family="Inter,Arial" font-weight="700" font-size="${f(k)}" text-anchor="${a}" fill="${INK}">${v}</text>`;
  return `<text x="${x}" y="${f(y+fs*.36)}" font-family="Inter,Arial" font-weight="700" font-size="${fs}" text-anchor="middle" fill="${INK}">${o.s}</text>`+(o.A?t(x-w/2-4,y-fs*.12,o.A,"end"):"")+(o.Z?t(x-w/2-4,y+fs*.48,o.Z,"end"):"")+(o.q?t(x+w/2+4,y-fs*.12,o.q,"start"):""); };
/* a Bohr model with its corner at x,y */
const bohr=(x,y,size,o)=>A.bohrSVG(Object.assign({size},o)).replace(/<svg [^>]*>/,`<svg x="${f(x)}" y="${f(y)}" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`);
const ball=(x,y,r,k)=>A.P[k](x,y,r);
/* cards that arrive one after another: [x,y,w,h,words] */
const cards=(t,L,o={})=>L.map((c,i)=>show(go(t,.3+i*(o.gap||.4),.7+i*(o.gap||.4)),box(c[0],c[1],c[2],c[3],c[5]||"#fff")+words(c[0]+c[2]/2,c[1]+c[3]/2+6,c[4],{fs:c[6]||16,math:false}))).join("");
const same=(to,from)=>{ C[to]=C[from]; };

C["overview#lab-atom"]={p:"Find each type of particle in an atom, where it is, and its mass and charge.",
  say:"Every atom is made of protons, neutrons and electrons. Click on a particle to see where it is found in the atom, its mass and its charge.",
  art:t=>bohr(80,10,200,{p:3,n:4,shells:[2,1]})+show(go(t,1,1.5)*(.6+.4*Math.sin(t*4)),`<circle cx="180" cy="110" r="42" fill="none" stroke="#c40000" stroke-width="3"/>`)};
C["overview#lab-sort"]={p:"Sort properties by whether they describe protons, neutrons or electrons.",
  say:"Each card gives a location, a mass, a charge or another fact about a particle in the atom. Some cards are true for two of the particles, so they go in two boxes.",
  art:t=>["proton","neutron","electron"].map((k,i)=>show(go(t,.3+i*.5,.8+i*.5),box(18+i*112,40,100,112,"#fff")+ball(68+i*112,96,k==="electron"?16:30,k)+words(68+i*112,184,["Protons","Neutrons","Electrons"][i]))).join("")};

C["history#go-keep-cutting-the-gold"]={p:"Follow Democritus’s thought experiment to the idea of the atom.",
  say:"Democritus asked what would happen if you kept cutting a piece of matter in half. Start with a piece of gold that is 1 cm wide, and count how many cuts it takes to get down to a single atom.",
  art:t=>{ const n=Math.min(5,Math.floor(t/.8)), w=240/2**n; return box(180-w/2,64,w,80,"#f2c230")+`<path d="M180 44V164" stroke="#c40000" stroke-width="3" stroke-dasharray="7 5"/>`+words(180,200,n===1?"1 cut":n+" cuts",{fs:18}); }};
C["history#crt"]={p:"Find out what a cathode ray is made of.",
  say:"In 1897, J. J. Thomson sent a beam between two charged plates. Charge the plates and watch which way the beam bends. Then change the metal in the cathode and see whether the beam changes.",
  art:t=>{ const u=go(t,.3,1.4), x=30+u*290, on=go(t,2,2.4); return box(110,42,120,14,"#e9eef0")+box(110,150,120,14,"#e9eef0")+show(on,words(170,34,"+",{fs:26,math:false})+words(170,192,"−",{fs:26,math:false}))+`<path d="M30 103H${f(x)}" stroke="#2fae5b" stroke-width="5" opacity="${f(1-on)}"/>`+show(on,words(292,109,"?",{fs:44,math:false})+`<path d="M30 103H150" stroke="#2fae5b" stroke-width="5"/>`); }};
C["history#foil"]={p:"Compare the results of the gold foil experiment with what the plum pudding model predicted.",
  say:"Rutherford’s team fired positively charged alpha particles at a very thin sheet of gold. Before you begin, think about what should happen if the plum pudding model were correct.",
  art:t=>{ let s=box(206,26,12,150,"#f2c230"); for(let i=0;i<4;i++){ const x=30+((t*70+i*43)%166); s+=`<g opacity="${f(Math.min(1,(196-x)/20))}">`+ball(x,56+i*30,9,"proton")+`</g>`; } return s+words(110,204,"Alpha particles")+words(270,204,"Gold foil")+show(go(t,1.6,2.1),words(292,114,"?",{fs:48,math:false})); }};
C["history#go-where-is-the-electron"]={p:"Compare the Bohr model and the electron cloud model of the atom.",
  say:"The Bohr model shows an electron moving in a circle, but scientists can’t say exactly where an electron is. Look for hydrogen’s electron many times and see what shape its locations make.",
  art:t=>{ let s=`<circle cx="180" cy="110" r="78" fill="none" stroke="#56616a" stroke-width="2" stroke-dasharray="6 5"/>`+ball(180,110,13,"proton"); const k=[[60,20],[200,52],[310,74],[130,64],[20,88],[255,40],[95,58]], i=Math.floor(t/.7)%k.length, a=k[i][0]*Math.PI/180; return s+ball(180+Math.cos(a)*k[i][1],110+Math.sin(a)*k[i][1],7,"electron")+words(180,212,"Look "+(Math.floor(t/.7)+1),{fs:15}); }};
C["history#match-lab"]={p:"Match each piece of evidence to the atomic model it led to.",
  say:"Scientists changed their model of the atom each time new evidence didn’t fit the old one. Match the results of each experiment to the model that came from it.",
  art:t=>cards(t,[[20,30,140,64,"Evidence","#fff3df"],[20,116,140,64,"Evidence","#fff3df"],[200,30,140,64,"Atomic model","#e2f4f8"],[200,116,140,64,"Atomic model","#e2f4f8"]])+show(go(t,2.2,2.7),`<path d="M160 62L200 148M160 148L200 62" stroke="#c40000" stroke-width="3" stroke-dasharray="6 5"/>`)};

C["coulomb#netgame"]={p:"Count the charges in each object and calculate its net charge.",
  say:"An object with 5 positive charges and 3 negative charges has a net charge of +2. Count the charges in each new object and write its net charge.",
  art:t=>{ let s=""; for(let i=0;i<4;i++) s+=show(go(t,.2+i*.2,.5+i*.2),ball(66+i*76,66,24,"proton")); for(let i=0;i<3;i++) s+=show(go(t,1.1+i*.2,1.4+i*.2),ball(66+i*76,132,16,"electron")); return s+show(go(t,2,2.5),words(180,196,"Net charge = ?",{fs:20,math:false})); }};
C["coulomb#lab-force"]={p:"Find out how the size of the charges and the distance between them change the force of attraction.",
  say:"Opposite charges attract each other, and the force between them can be strong or weak. Change one thing at a time, first the charges and then the distance, and watch the size of the arrows.",
  art:t=>{ const g=95+30*Math.cos(t*1.1), x=180-g, X=180+g; return ball(x,96,28,"proton")+ball(X,96,20,"electron")+A.U3.measure(x,X,142,"Distance",{below:true,d:14,w:2.5,fs:16}); }};

C["counting#counter"]={p:"Find the number of protons, neutrons and electrons in different atoms.",
  say:"The atomic number and mass number tell you how many particles are in an atom. You will be given an isotope symbol, hyphen notation or a periodic table box, and you will find all three numbers.",
  art:t=>show(go(t,.2,.7),sym(92,100,{s:"Na",A:23,Z:11},66))+["proton","neutron","electron"].map((k,i)=>show(go(t,1.1+i*.4,1.5+i*.4),ball(224,48+i*56,k==="electron"?12:20,k)+words(292,54+i*56,"= ?",{fs:22,math:false}))).join("")};
C["counting#writer"]={p:"Write the isotope symbol of an atom from its particles.",
  say:"In the last activity you started with a symbol and found the particles. Now you will do the opposite. Count the particles in the atom and write its isotope symbol.",
  art:t=>bohr(12,22,168,{p:5,n:6,shells:[2,3]})+show(go(t,1,1.5),`<path d="M192 106H232M222 96L234 106L222 116" fill="none" stroke="${INK}" stroke-width="3.5"/>`)+show(go(t,1.6,2.1),sym(302,106,{s:"?",A:"?",Z:"?"},66))};
C["isotopes#iso-writer"]={p:"Write the isotope symbol of an atom from its particles.",
  say:"Two isotopes of an element have the same atomic number, so the mass number is what tells them apart. Count the protons and neutrons in each atom, and write its isotope symbol.",
  art:C["counting#writer"].art};

C["ions#ionlab"]={p:"Find out what happens to the charge of an atom when it loses or gains electrons.",
  say:"Atoms become ions when they lose or gain electrons. Drag electrons off an atom or add new ones, and compare the number of protons with the number of electrons each time.",
  art:t=>{ const u=go(t,1.2,2.8); return bohr(20,12,196,{p:11,n:12,shells:u>0?[2,8]:[2,8,1]})+(u>0?ball(118+u*180,24+u*70,7,"electron"):"")+show(go(t,2.8,3.2),words(290,150,"Charge = ?",{fs:18,math:false})); }};
C["ions#ion-game"]={p:"Write the symbol of an ion from its protons, neutrons and electrons.",
  say:"The symbol of an ion shows its mass number, its atomic number and its charge. Count the particles in each ion and write the full symbol.",
  art:t=>["proton","neutron","electron"].map((k,i)=>show(go(t,.3+i*.4,.7+i*.4),ball(48,48+i*56,k==="electron"?12:20,k)+words(112,54+i*56,["12","12","10"][i],{fs:24,math:false}))).join("")+show(go(t,1.7,2.2),sym(268,104,{s:"?",A:"?",Z:"?",q:"?"},66))};
["ions","bohr","excited"].forEach((p,i)=>{ C[p+"#build-bohr"]={p:["Draw the Bohr model of an ion.","Draw the Bohr model of a neutral atom.","Draw the Bohr model of an atom in an excited state."][i],
  say:["Start with the number of protons, and use the charge to find the number of electrons. Then place the particles where they belong in the Bohr model.",
    "Use the atomic number and mass number to find how many of each particle the atom has. Then place the particles where they belong in the Bohr model.",
    "In an excited atom, at least one electron is in a higher energy level than it is in the ground state. Place the particles in the atom so that it is in an excited state."][i],
  art:t=>`<g fill="none" stroke="#56616a" stroke-width="2"><circle cx="180" cy="110" r="52"/><circle cx="180" cy="110" r="88"/></g><circle cx="180" cy="110" r="24" fill="#eef6fb" stroke="${INK}" stroke-width="2"/>`+[[-150,62,"proton",0],[-128,150,"neutron",0],[150,96,"electron",1]].map((q,k)=>{ const u=go(t,.4+k*.8,1.3+k*.8), tx=q[3]?180+52*Math.cos(-.9):180+(k?10:-10), ty=q[3]?110+52*Math.sin(-.9):110, x0=180+q[0]; return ball(x0+(tx-x0)*u,q[1]+(ty-q[1])*u,q[3]?8:10,q[2]); }).join("")}; });

C["isotopes#explorer"]={p:"Build isotopes and find out what changes when the number of neutrons changes.",
  say:"Most carbon atoms have 6 neutrons, but a few have 7 or 8. Add and remove neutrons, and keep track of which numbers in the isotope symbol change and which ones stay the same.",
  art:t=>{ const u=go(t,1,2.2); return A.nucleusSVG(150,108,6,u>=1?7:6,{maxDraw:20,maxR:52})+(u<1?ball(318-u*110,60+u*30,13,"neutron"):"")+words(150,200,"Carbon")+show(go(t,2.4,2.9),words(280,116,"What changed?",{fs:18})); }};
C["isotopes#sorter"]={p:"Decide whether two atoms are isotopes of each other.",
  say:"Two atoms can look very similar in symbols and still be different elements. Compare the atomic numbers first and the mass numbers second to decide whether each pair is a pair of isotopes.",
  art:t=>show(go(t,.3,.8),sym(100,92,{s:"Cl",A:35,Z:17},62))+show(go(t,.9,1.4),sym(282,92,{s:"Cl",A:37,Z:17},62))+show(go(t,1.8,2.3),words(180,192,"Isotopes?",{fs:22}))};

C["avgmass#calc"]={p:"Work through an average atomic mass calculation one step at a time.",
  say:"Chlorine’s mass on the periodic table is 35.45 u, but no single chlorine atom has that mass. Use the mass and percent abundance of each isotope to see where numbers like this come from.",
  art:t=>["35","35","37","35"].map((m,i)=>show(go(t,.3+i*.35,.7+i*.35),atom(54+i*84,78,32,"Cl")+words(54+i*84,138,m+" u",{fs:17,math:false}))).join("")+show(go(t,2,2.5),words(180,190,"Average mass = ?",{fs:20,math:false}))};
C["avgmass#practice"]={p:"Calculate the average atomic mass of an element from its isotopes.",
  say:"You will be given the mass and percent abundance of each isotope of an element. Calculate the average atomic mass, and then check it against the mass on the periodic table.",
  art:t=>{ const rows=[["Isotope","Mass (u)","Abundance"],["Cu-63","62.93","69.15%"],["Cu-65","64.93","30.85%"]]; return rows.map((r,i)=>show(go(t,.2+i*.5,.6+i*.5),r.map((c,j)=>box(22+j*106,26+i*40,106,40,i?"#fff":"#e2f4f8")+words(75+j*106,52+i*40,c,{fs:16,w:i?500:700,math:false})).join(""))).join("")+show(go(t,1.9,2.4),words(180,190,"Average mass = ?",{fs:20,math:false})); }};
C["avgmass-ms#ms"]={p:"Use a mass spectrum to calculate an average atomic mass and identify the element.",
  say:"A mass spectrometer separates the isotopes in a sample by mass. Each peak shows the mass of one isotope and how common it is. Use the peaks to find the average atomic mass and the element.",
  art:t=>`<path d="M60 26V166H330" fill="none" stroke="${INK}" stroke-width="2.5"/>`+[[110,112],[190,46],[270,78]].map((b,i)=>{ const u=go(t,.4+i*.5,1+i*.5); return `<path d="M${b[0]} 165V${f(165-b[1]*u)}" stroke="#c40000" stroke-width="7"/>`; }).join("")+words(195,196,"Mass (u)",{math:false})+`<g transform="translate(36 98) rotate(-90)">${words(0,0,"Abundance")}</g>`};

C["bohr#fill"]={p:"Place electrons in energy levels and find the pattern in the electron arrangements.",
  say:"Each energy level can only hold so many electrons. Add them one at a time, and look for the point when a level is full and the next electron has to go somewhere else.",
  art:t=>{ const n=Math.min(6,1+Math.floor(t/.7)); return bohr(75,5,210,{p:6,n:6,shells:n>2?[2,n-2]:[n],minShells:2}); }};
C["bohr#sprint"]={p:"Write the shell notation of different atoms and ions.",
  say:"Shell notation is a short way to write a Bohr model. It lists the number of electrons in each energy level, starting with the level closest to the nucleus. Write it for each atom or ion you are given.",
  art:t=>bohr(12,16,184,{p:8,n:8,shells:[2,6]})+show(go(t,1,1.5),words(280,100,"O: ? - ?",{fs:28,math:false}))};
C["bohr#builder"]={p:"Build atoms and ions by placing protons, neutrons and electrons.",
  say:"Drag particles into the nucleus and onto the energy levels. Watch what the atom’s symbol does when you add a proton, and compare that with adding a neutron or an electron.",
  art:C["bohr#build-bohr"].art};
C["bohr#gp"]={p:"Compare the electron arrangements of elements in the same group and in the same period.",
  say:"Elements in the same column of the periodic table have something in common in their Bohr models, and so do elements in the same row. Choose a group or a period and look for what stays the same.",
  art:t=>[[3,[2,1],4,"Li"],[11,[2,8,1],12,"Na"]].map((e,i)=>show(go(t,.3+i*.6,.9+i*.6),bohr(14+i*172,8,160,{p:e[0],n:e[2],shells:e[1]})+words(94+i*172,192,e[3],{fs:20,math:false}))).join("")};
C["lewis#gp"]=Object.assign({},C["bohr#gp"],{say:"The Bohr models and Lewis dot diagrams of an element show its valence electrons in two different ways. Choose a group or a period and compare the number of dots from one element to the next."});
C["lewis#draw"]={p:"Draw the Lewis dot diagram of an element.",
  say:"A Lewis dot diagram shows only the valence electrons of an atom. Find the number of valence electrons for each element, and place that many dots around its symbol.",
  art:t=>{ const n=Math.min(5,Math.floor(t/.6)); return A.lewisSVG("N",Math.max(1,n),150).replace(/<svg ([^>]*)>/,(m,a)=>{ const v=(a.match(/viewBox="([^"]*)"/)||[])[1].split(/\s+/).map(Number), k=2.6, w=v[2]*k, h=v[3]*k; return `<svg x="${f(180+v[0]*k)}" y="${f(110+v[1]*k)}" width="${f(w)}" height="${f(h)}" viewBox="${v.join(" ")}">`; }); }};
C["valence#detective"]={p:"Use clues about electrons and the periodic table to identify an element.",
  say:"An element with 2 valence electrons in its third energy level can only be magnesium. The clues appear one at a time, and you earn more points when you need fewer of them.",
  art:t=>cards(t,[[30,22,220,40,"Clue 1","#e2f4f8"],[30,74,220,40,"Clue 2","#e2f4f8"],[30,126,220,40,"Clue 3","#e2f4f8"]],{gap:.8})+words(304,118,"?",{fs:72,math:false})};

C["excited#goe"]={p:"Decide whether an electron configuration is a ground state, an excited state or impossible.",
  say:"In the ground state, electrons fill the lowest energy levels first. Count the electrons in each configuration, check that no level holds too many, and then decide which state it shows.",
  art:t=>show(go(t,.2,.6),words(180,70,"2-7-1",{fs:46,math:false}))+["Ground?","Excited?","Impossible?"].map((w,i)=>show(go(t,1+i*.5,1.5+i*.5),words(62+i*120,160,w,{fs:18}))).join("")};
C["excited#excite"]={p:"Find out how much energy an electron needs to move to a higher energy level.",
  say:"An electron can only absorb certain amounts of energy. Send different amounts into an atom and see which ones move the electron. Then watch what the atom gives off when the electron falls back.",
  art:t=>{ const q=t%4.2, up=go(q,1.1,1.6)-go(q,2.6,3.1), r=30+up*46, w=o=>A.WAVE.photon(o.x,o.y,o.a,{t,w:16,L:52,c:"#00A651"}); return `<circle cx="180" cy="110" r="30" fill="none" stroke="#56616a" stroke-width="2"/><circle cx="180" cy="110" r="76" fill="none" stroke="#56616a" stroke-width="2"/>`+ball(180,110,11,"proton")+ball(180,110-r,8,"electron")+(q<1.1?w({x:60+q*82,y:78,a:0}):"")+(q>3?show(1-go(q,3.9,4.2),w({x:200+(q-3)*100,y:80,a:0})):""); }};
C["spectra#scope"]={p:"See how electrons falling between energy levels make the lines in an emission spectrum.",
  say:"A neon sign glows because its atoms release energy as light. Turn on the energy source for an element, and match each falling electron with the line that it adds to the spectrum.",
  art:t=>{ const L=[656.3,486.1,434.0,410.2], X=v=>30+(v-380)/340*300; let s=`<rect x="30" y="70" width="300" height="70" fill="#000"/>`; L.forEach((v,i)=>{ s+=show(go(t,.6+i*.7,.9+i*.7),`<rect x="${f(X(v)-2)}" y="70" width="4" height="70" fill="${A.wl2rgb(v)}"/>`); }); return s+words(180,48,"Hydrogen",{fs:18})+words(180,176,"400 nm to 700 nm",{fs:15,math:false}); }};
C["spectra#idgame"]={p:"Identify an unknown element by matching its emission spectrum with known spectra.",
  say:"Scientists found out which elements are in the Sun by studying the lines in its spectrum. Compare the unknown spectrum with the known ones. Every line has to match, not only the brightest one.",
  art:t=>{ const band=(y,k,n,u)=>show(u,words(180,y-9,n,{fs:15})+`<rect x="30" y="${y}" width="300" height="42" fill="#000"/>`+A.SPECTRA[k].lines.map(l=>`<rect x="${f(30+(l[0]-380)/340*300-1.6)}" y="${y}" width="3.2" height="42" fill="${A.wl2rgb(l[0])}"/>`).join("")); return band(30,"He","Unknown",go(t,.2,.7))+band(98,"Na","Sodium",go(t,1,1.5))+band(166,"He","Helium",go(t,1.8,2.3)); }};

C["orb-q-quantum#qexp"]={p:"See what each of the four quantum numbers tells you about an electron.",
  say:"The four quantum numbers work like an address. They give the energy level, sublevel, orbital and spin of one electron. Change one number at a time and see which part of the picture changes.",
  art:t=>["n","ℓ","m","m"].map((q,i)=>show(go(t,.3+i*.5,.8+i*.5),box(20+i*82,56,72,72,"#efe8f8")+`<text x="${56+i*82}" y="${103}" font-family="Inter,Arial" font-size="32" font-style="italic" text-anchor="middle" fill="${INK}">${q}${i>1?`<tspan font-size="18" dy="8">${i===2?"ℓ":"s"}</tspan>`:""}</text>`+words(56+i*82,154,["Level","Sublevel","Orbital","Spin"][i],{fs:15}))).join("")};
C["orb-q-quantum#qgame"]={p:"Practice using quantum numbers to describe electrons.",
  say:"Some sets of quantum numbers can’t describe any electron, because each number limits the ones that come after it. You will check whether sets are allowed, name sublevels, and write the numbers for an electron.",
  art:t=>show(go(t,.3,.8),words(180,96,"(2, 1, 0, +½)",{fs:34,math:false}))+show(go(t,1.4,1.9),words(180,160,"Is this set allowed?",{fs:20}))};

[["g-shell","bohr#sprint"],["g-iso","counting#writer"],["g-ion","ions#ion-game"],["g-det","valence#detective"]].forEach(q=>same("practice#"+q[0],q[1]));
C["practice#g-iso"]=C["isotopes#iso-writer"];
C["practice#g-free"]={p:"Type any isotope or ion symbol and check its protons, neutrons and electrons.",
  say:"Use this to check your own work. Type a symbol from your homework or make up a new one, count its particles yourself, and then compare your count with the answer.",
  art:t=>show(go(t,.3,.8),sym(110,104,{s:"S",A:32,Z:16,q:"2−"},76))+["proton","neutron","electron"].map((k,i)=>show(go(t,1.2+i*.4,1.6+i*.4),ball(238,48+i*56,k==="electron"?12:20,k)+words(302,54+i*56,"= ?",{fs:22,math:false}))).join("")};
C["practice#g-reg"]={p:"Answer Regents questions about atomic structure.",
  say:"These questions are grouped the way they are on the Regents exam. Read each passage and look at its figure or table before you answer the questions below it.",
  art:t=>cards(t,[[24,30,140,140,"Passage","#e2f4f8"],[196,30,140,38,"Question 1"],[196,81,140,38,"Question 2"],[196,132,140,38,"Question 3"]],{gap:.5})};
C["practice#a-ccc"]={p:"Explain data from real situations using what you know about particles.",
  say:"Each question describes a real object or experiment and gives you data about it. Use the data and what you know about atoms to explain what is happening.",
  art:t=>`<path d="M70 30V166H310" fill="none" stroke="${INK}" stroke-width="2.5"/>`+[[95,60],[140,92],[185,116],[230,132],[275,143]].map((q,i)=>show(go(t,.3+i*.4,.6+i*.4),`<circle cx="${q[0]}" cy="${q[1]}" r="7" fill="#2E75D6" stroke="${INK}" stroke-width="2"/>`)).join("")+words(190,196,"Data")};
})();
