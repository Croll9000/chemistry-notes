/* title-cards.js: the purpose and the small moving picture on the title card of each activity. Used by folds.js, which explains the format.
   A picture shows what the activity is about, but not what students find out in it. It is drawn with the site's own atoms, light and arrows. */
(function(){
"use strict";
const A=window.AS; if(!A) return;
const C=A.CARDS=A.CARDS||{}, INK="#1b2328", HEAT="#EE7008", HOT="#e57a66", COLD="#a8cdf0";
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), go=(t,a,b)=>{ const u=clamp((t-a)/(b-a)); return u*u*(3-2*u); }, f=v=>(+v).toFixed(1);
const atom=(x,y,r,s)=>A.STD.atomC(x,y,r,s), words=(x,y,s,o={})=>A.U7.t(x,y,s,Object.assign({fs:16,w:600},o));
const show=(u,s)=>`<g opacity="${f(clamp(u)*100)/100}">${s}</g>`;
/* a thin line arrow with its tip at x,y: green for pressure; on a graph, blue for energy absorbed and red for energy released */
const PRESS="#00843C", UPE="#2E75D6", DNE="#c40000", thin=(x,y,deg,L,c)=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${deg})"><path d="M${-L} 0H-9" stroke="${c}" stroke-width="4"/><path d="M0 0L-14 -8V8Z" fill="${c}"/></g>`;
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
/* ---- Unit 7 ---- */
const math=(x,y,s,fs=34)=>`<text x="${x}" y="${y}" text-anchor="middle" style="font-family:var(--f-math);font-style:italic" font-size="${fs}" fill="${INK}">${s}</text>`;
const sb=v=>`<tspan font-size="62%" dy=".32em">${v}</tspan><tspan font-size="62%" dy="-.32em">&#8203;</tspan>`;
/* a thermometer whose liquid is u of the way up, 0 to 1 */
const thermo=(x,y,h,u,c="#E00000")=>`<rect x="${x-8}" y="${y}" width="16" height="${h}" rx="8" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="${x}" cy="${y+h+6}" r="15" fill="${c}" stroke="${INK}" stroke-width="2.5"/><rect x="${x-4}" y="${f(y+8+(h-8)*(1-u))}" width="8" height="${f((h-8)*u+8)}" fill="${c}"/>`;
/* the equation of a problem set, then the values that students are given */
const problem=(e,given,fs)=>t=>show(go(t,.2,.7),math(180,82,e,fs||42))+given.map((g,i)=>show(go(t,1.1+i*.45,1.5+i*.45),box(180-given.length*56+i*112+6,128,100,42,"#e2f4f8")+words(180-given.length*56+i*112+56,155,g,{fs:17,math:false}))).join("");
/* gas particles that move and collide in a w by h box at x,y: o.r radius (o.rs one for each), o.v speed, o.c colors */
const GAS={}, gas=(x,y,w,h,n,t,o={})=>{ const k=[x,o.r,o.v,o.rs].join(), v=(o.v||.5)*90, R=i=>o.rs?o.rs[i%o.rs.length]:o.r||7; let G=GAS[k]; if(!G||t<G.t) G=GAS[k]={t:0,p:[]};
  const cols=Math.max(1,Math.floor(w/(2.4*Math.max(...(o.rs||[R(0)]))))); while(G.p.length<n){ const i=G.p.length, a=1+i*2.4, m=w/cols; let q={x:m*(i%cols+.5),y:0,r:R(i),a:Math.cos(a)*v,b:Math.sin(a)*v}; let best=-1; for(let Y=q.r+1;Y<=h-q.r-1;Y+=6) for(let X=q.r+1;X<=w-q.r-1;X+=6){ const d=Math.min(200,...G.p.map(z=>Math.hypot(z.x-X,z.y-Y)-z.r-q.r)); if(d>best+.5+((i*7+X)%3)){ best=d; q.x=X; q.y=Y; } } G.p.push(q); }
  while(G.t<t){ const d=Math.min(.02,t-G.t); G.t+=d; if(d<1e-6) break; G.p.forEach(q=>{ q.x+=q.a*d; q.y+=q.b*d; }); 
    for(let K=0;K<3;K++){ G.p.forEach((q,i)=>G.p.slice(i+1).forEach(z=>{ const X=z.x-q.x, Y=z.y-q.y, L=Math.hypot(X,Y)||1, over=q.r+z.r+1-L; if(over<=0) return; const nx=X/L, ny=Y/L, c=(q.a-z.a)*nx+(q.b-z.b)*ny; if(c>0){ const e=q.r**2, g=z.r**2, j=2*c/(e+g); q.a-=j*g*nx; q.b-=j*g*ny; z.a+=j*e*nx; z.b+=j*e*ny; } q.x-=nx*over/2; q.y-=ny*over/2; z.x+=nx*over/2; z.y+=ny*over/2; }));
    G.p.forEach(q=>{ const m=q.r+1; if(q.x<m){ q.x=m; q.a=Math.abs(q.a); } if(q.x>w-m){ q.x=w-m; q.a=-Math.abs(q.a); } if(q.y<m){ q.y=m; q.b=Math.abs(q.b); } if(q.y>h-m){ q.y=h-m; q.b=-Math.abs(q.b); } }); } }
  return G.p.slice(0,n).map((q,i)=>`<circle cx="${f(x+q.x)}" cy="${f(y+q.y)}" r="${q.r}" fill="${o.c?o.c[i%o.c.length]:"#2E75D6"}" stroke="${INK}" stroke-width="1.5"/>`).join(""); };
/* particles of the three phases in a box at x,y */
const phase=(k,x,y,t)=>{ const c="#2E75D6", B=box(x,y,92,92,"#fff"); if(k==="s") return B+solid(x+15,y+31,4,3,20.6,9.5,c,t,1.2);
  if(k==="g") return B+gas(x+1,y+1,90,90,5,t,{r:9.5,v:.7});
  let s=""; for(let i=0;i<11;i++){ const X=13+(i%4)*21.8+(i>7?8:0)+Math.sin(t*1.7+i)*.9, Y=80-Math.floor(i/4)*21.5+Math.cos(t*1.9+i*2)*.9; s+=`<circle cx="${f(x+X)}" cy="${f(y+Y)}" r="9.5" fill="${c}" stroke="${INK}" stroke-width="1.5"/>`; } return B+s; };
/* a heating curve drawn as far as u, 0 to 1 */
const HC=[[44,176],[84,142],[142,142],[196,88],[282,88],[318,52]], curve=(u,P=HC)=>{ let L=0, S=[]; for(let i=1;i<P.length;i++){ const d=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]); S.push(d); L+=d; } let r=u*L, d=`M${P[0]}`; for(let i=1;i<P.length&&r>0;i++){ const k=Math.min(1,r/S[i-1]); d+=`L${f(P[i-1][0]+(P[i][0]-P[i-1][0])*k)} ${f(P[i-1][1]+(P[i][1]-P[i-1][1])*k)}`; r-=S[i-1]; } return `<path d="${d}" fill="none" stroke="#c40000" stroke-width="4" stroke-linejoin="round"/>`; };
const axes=(x,y)=>`<path d="M36 26V186H336" fill="none" stroke="${INK}" stroke-width="2.5"/>`+words(186,209,x,{fs:15,math:false})+`<g transform="translate(24 106) rotate(-90)">${words(0,0,y,{fs:15,math:false})}</g>`;
const PD=`<path d="M36 186Q100 170 140 138" fill="none" stroke="#c40000" stroke-width="3.5"/><path d="M140 138Q240 112 300 52" fill="none" stroke="#c40000" stroke-width="3.5"/><path d="M140 138Q158 90 168 30" fill="none" stroke="#c40000" stroke-width="3.5"/>`;

C["t-energy#spring"]={p:"See how the potential energy of two particles changes as they are pulled apart.",
  say:"When you stretch a spring and hold it, it stores energy. The attraction between two particles works in a similar way. Pull the particles apart, let go, and watch what happens to their energy.",
  art:t=>{ const g=64+44*(.5-.5*Math.cos(t*1.5)), x=180-g, X=180+g, n=9; let d=`M${f(x+22)} 100`; for(let i=1;i<n*2;i++) d+=`L${f(x+22+(X-x-44)*i/(n*2))} ${i%2?84:116}`; return `<path d="${d}L${f(X-22)} 100" fill="none" stroke="#7a868d" stroke-width="3.5" stroke-linejoin="round"/>`+atom(x,100,26,"H")+atom(X,100,26,"H"); }};
C["t-energy#ke"]={p:"Find out how the speed of particles affects their kinetic energy.",
  say:"A baseball thrown at 90 miles per hour hurts more than one that is tossed gently, because it has more kinetic energy. Change the speed of the particles and compare their kinetic energy.",
  art:t=>[[60,1.1,"Slow"],[136,2.9,"Fast"]].map(r=>{ const u=(t*r[1]*.25)%1, k=u<.5?u*2:2-u*2; return words(48,r[0]+6,r[2],{fs:18})+`<path d="M92 ${r[0]+24}H336" stroke="#cfdde1" stroke-width="2"/><circle cx="${f(110+k*208)}" cy="${r[0]}" r="17" fill="#2E75D6" stroke="${INK}" stroke-width="2"/>`; }).join("")};
C["t-energy#coaster"]={p:"Follow how potential energy and kinetic energy change on a roller coaster.",
  say:"A roller coaster has no engine pushing it once it leaves the top of the first hill. Choose where the cart starts, let it go, and watch the potential and kinetic energy bars as it rises and falls.",
  art:t=>{ const y=x=>112-62*Math.cos((x-40)/280*3*Math.PI)*(1-(x-40)/700), u=.5-.5*Math.cos(Math.min(t*.75,Math.PI)); let d=""; for(let x=40;x<=320;x+=4) d+=(d?"L":"M")+x+" "+f(y(x)); const x=44+u*200, a=Math.atan2(y(x+2)-y(x-2),4)*180/Math.PI; return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="5"/><g transform="translate(${f(x)} ${f(y(x))}) rotate(${f(a)})"><rect x="-16" y="-24" width="32" height="16" rx="3" fill="#c40000" stroke="${INK}" stroke-width="2"/><circle cx="-9" cy="-6" r="5" fill="${INK}"/><circle cx="9" cy="-6" r="5" fill="${INK}"/></g>`; }};

C["t-temp#hvt"]={p:"Decide whether each statement describes heat or temperature.",
  say:"People often say heat and temperature as if they mean the same thing, but they are measured in different units. Read each card and decide which one it describes.",
  art:t=>show(go(t,.3,.8),arrow(136,96,0,92,46)+words(92,176,"Heat",{fs:20}))+show(go(t,1.1,1.6),thermo(268,28,96,.55)+words(268,176,"Temperature",{fs:20}))};
C["t-temp#conv"]={p:"Convert temperatures between degrees Celsius and kelvins.",
  say:"Many equations in chemistry only work when the temperature is in kelvins. Put the temperature you are given into the equation, and calculate the one that is missing.",
  art:problem("K = °C + 273",["25 °C","? K"],40)};
C["t-temp#tri"]={p:"Compare the same temperature on the Celsius, Kelvin and Fahrenheit scales.",
  say:"Water freezes at 0 °C, which is also 32 °F and 273 K. Choose other temperatures and compare how they look on the three scales.",
  art:t=>{ const u=.45+.3*Math.sin(t*1.2); return ["°C","K","°F"].map((k,i)=>thermo(80+i*100,24,120,u)+words(80+i*100,200,k,{fs:20,math:false})).join(""); }};

C["t-diagrams#pdclick"]={p:"Learn what each region, line and point on a phase diagram means.",
  say:"A phase diagram shows whether a substance is a solid, liquid or gas at any temperature and pressure. Click on the different parts, and look at what the particles are doing at each one.",
  art:t=>axes("Temperature","Pressure")+PD+[[92,92,"?"],[222,64,"?"],[258,146,"?"]].map((q,i)=>show(go(t,.6+i*.6,1+i*.6),words(q[0],q[1]+10,q[2],{fs:32,math:false}))).join("")};
C["t-diagrams#pd"]={p:"Find out how changing the temperature or the pressure changes the phase of a substance.",
  say:"Heating is one way to melt or boil a substance, but changing the pressure can do it too. Move the point around the phase diagram and watch the particles when it crosses a line.",
  art:t=>{ const u=.5-.5*Math.cos(t*.9); return axes("Temperature","Pressure")+PD+`<path d="M80 82H300" stroke="#7a868d" stroke-width="2" stroke-dasharray="6 5"/><circle cx="${f(80+u*220)}" cy="82" r="10" fill="#1f8aa0" stroke="${INK}" stroke-width="2"/>`; }};
C["t-diagrams#read"]={p:"Use a phase diagram to find phases, points and phase changes.",
  say:"Now you will use the phase diagram to answer questions. Some ask you to click a place on the diagram, and others show an arrow and ask which phase change is happening.",
  art:t=>axes("Temperature","Pressure")+PD+show(go(t,.6,1.1),`<path d="M196 84H288M276 74L290 84L276 94" fill="none" stroke="${INK}" stroke-width="4"/>`)+show(go(t,1.6,2.1),words(250,66,"?",{fs:32,math:false}))};

C["t-phases#explore"]={p:"See what happens to the particles during each of the six phase changes.",
  say:"When ice melts, the water molecules don’t change into something new. Choose a phase change and watch how the distance between the particles and their motion change.",
  art:t=>["s","l","g"].map((k,i)=>show(go(t,.3+i*.6,.8+i*.6),phase(k,18+i*116,46,t)+words(64+i*116,174,["Solid","Liquid","Gas"][i],{fs:18}))).join("")};
C["t-phases#sort"]={p:"Decide whether each phase change is endothermic or exothermic.",
  say:"Sweat cools you down because water absorbs heat from your skin when it evaporates. For each phase change, decide whether the substance absorbs heat or releases it.",
  art:t=>show(go(t,.3,.8),phase("l",42,54,t)+arrow(66,34,55,34,24)+words(88,182,"Absorbs heat?"))+show(go(t,1.1,1.6),phase("l",226,54,t)+arrow(344,40,-45,34,24)+words(272,182,"Releases heat?"))};
C["t-phases#equil"]={p:"See how a liquid and its gas reach equilibrium in a closed container.",
  say:"Molecules leave the surface of the water while others return to it. Compare how quickly each one is happening, and look for the time when the amounts of liquid and gas stop changing.",
  art:t=>{ let s=box(100,24,160,160,"#fff")+`<rect x="101.5" y="126" width="157" height="56.5" fill="#cbe6f8"/><path d="M101 126H259" stroke="#4f93c9" stroke-width="2"/>`; for(let i=0;i<4;i++){ const u=((t*.35+i*.25)%1), up=i%2===0, y=up?120-u*78:42+u*78; s+=`<circle cx="${124+i*37}" cy="${f(y)}" r="7" fill="${"#E00000"}" stroke="${INK}" stroke-width="1.5"/><path d="M${124+i*37} ${f(up?y+12:y-12)}V${f(up?y+26:y-26)}" stroke="#7a868d" stroke-width="2.5"/>`; } return s; }};
C["t-phases#pquiz"]={p:"Use melting and boiling points to find the phase of a substance.",
  say:"Mercury melts at −39 °C and boils at 357 °C, so it is a liquid at room temperature. Compare each temperature with the melting point and boiling point to find the phase.",
  art:t=>{ const u=go(t,.4,2.4); return thermo(96,22,140,.15+u*.35)+`<path d="M112 62H150M112 130H150" stroke="${INK}" stroke-width="2.5"/>`+words(158,68,"Boiling point",{a:"start",fs:17})+words(158,136,"Melting point",{a:"start",fs:17})+show(go(t,2.4,2.9),words(214,102,"Phase = ?",{fs:20,math:false})); }};

C["t-curves#fh"]={p:"Find out what happens to the heat that a substance absorbs.",
  say:"Ice water in a glass stays at 0 °C for as long as there is ice in it, even though it is absorbing heat from the room. Make a prediction about where that heat goes, and then test it.",
  art:t=>arrow(112,110,0,78,40)+box(130,62,100,96,"#cbe6f8")+solid(158,92,3,2,22,10,"#eef8ff",t,1.6)+thermo(286,34,104,.38)+show(go(t,1.4,1.9),words(64,60,"Heat"))};
C["t-curves#hc"]={p:"Add heat to ice and see how a heating curve is made.",
  say:"A heating curve has slopes and flat parts, and something different happens to the particles in each one. Add heat to a sample of ice, and compare the curve with the particles as you go.",
  art:t=>axes("Heat added","Temperature")+curve(clamp((t-.3)/3.6))};
C["t-curves#cc"]={p:"Remove heat from steam and see how a cooling curve is made.",
  say:"Now you will go in the other direction. Remove heat from steam until it is ice, and compare the shape of this curve with the heating curve.",
  art:t=>axes("Heat removed","Temperature")+curve(clamp((t-.3)/3.6),HC.map(q=>[362-q[0],q[1]]).reverse())};
C["t-curves#match"]={p:"Label the phase or phase change in each part of a heating curve.",
  say:"Ice is heated until it is steam. Decide which parts of the curve show a single phase and which parts show a phase change, and then label all five.",
  art:t=>axes("Heat added","Temperature")+curve(1)+[[88,176],[114,128],[196,132],[240,74],[322,84]].map((q,i)=>show(go(t,.4+i*.4,.8+i*.4),words(q[0],q[1],"?",{fs:24,math:false}))).join("")};
C["t-curves#draw"]={p:"Draw a heating curve from the starting and ending temperatures.",
  say:"You will be given the temperature of a sample of ice and the temperature it is heated to. Use the melting point and boiling point of water to decide where the flat parts belong.",
  art:t=>axes("Heat added","Temperature")+HC.map((q,i)=>show(go(t,.3+i*.5,.6+i*.5),`<circle cx="${q[0]}" cy="${q[1]}" r="7" fill="#c40000" stroke="${INK}" stroke-width="2"/>`)).join("")};

/* solid going into the water of a foam cup */
const cup=(t,c,n)=>`<path d="M122 78L136 190H224L238 78Z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M128 108L137 187H223L232 108Z" fill="#cbe6f8"/><path d="M127 108H233" stroke="#4f93c9" stroke-width="2"/>`+[0,1,2,3].slice(0,n).map(i=>{ const u=go(t,.4+i*.35,1.3+i*.35); return `<rect x="${f(152+i*14-n)}" y="${f(20+u*110+i%2*6)}" width="${n>3?11:26}" height="${n>3?11:26}" fill="${c}" stroke="${INK}" stroke-width="2"/>`; }).join("");
C["t-calorimetry#lab"]={p:"Use the temperature of water to measure the heat released or absorbed when a solid dissolves.",
  say:"You can’t measure heat directly, but you can measure what it does to the temperature of water. Dissolve a solid in a foam cup calorimeter, and use the change in temperature to calculate the heat.",
  art:t=>cup(t,"#fff",4)+thermo(306,40,104,.4)+show(go(t,2.4,2.9),words(62,120,"ΔT = ?",{fs:22,math:false}))};
C["t-calorimetry#lab-ice"]={p:"Measure how much heat it takes to melt 1 gram of ice.",
  say:"Ice absorbs heat from the warm water around it as it melts. Measure the mass and temperature of the water before and after, and use them to calculate the heat of fusion of ice.",
  art:t=>cup(t,"#eef8ff",2)+thermo(306,40,104,.7-.3*go(t,1.6,3.6))};

C["t-calc#heatanim"]={p:"See how adding heat changes the temperature and the particles of water.",
  say:"Add heat to 50.0 g of water a little at a time. Watch the thermometer and the speed of the particles, and see whether the same amount of heat always gives the same change in temperature.",
  art:t=>{ const u=go(t,.8,3.6); return arrow(108,110,0,70,38)+phase("l",134,58,t*(1+u))+thermo(292,34,110,.25+u*.45); }};
C["t-calc#cap"]={p:"Compare how much the temperature of different substances rises when they absorb the same heat.",
  say:"On a sunny day, the sand at the beach gets much hotter than the ocean. Give the same amount of heat to blocks with the same mass, and compare their final temperatures.",
  art:t=>["#c8753d","#c9ced6","#a8cdf0"].map((c,i)=>show(go(t,.2+i*.3,.6+i*.3),box(26+i*112,66,84,64,c)+words(68+i*112,48,"10.0 g",{fs:16,math:false}))+show(go(t,1.4,1.9),arrow(68+i*112,140,-90,46,32))).join("")};
C["t-calc#kc"]={p:"Compare thermal conductivity with specific heat capacity.",
  say:"One of these properties tells you how fast heat moves through a material, and the other tells you how much heat it takes to warm it up. Watch both experiments and decide which is which.",
  art:t=>show(go(t,.3,.8),box(40,60,18,100,"#c8753d")+box(100,60,18,100,"#f3dc9a")+`<path d="M24 118H134" stroke="#c40000" stroke-width="3"/>`+words(79,190,"How fast?",{fs:18}))+show(go(t,1.2,1.7),thermo(226,48,88,.35)+thermo(300,48,88,.7)+words(263,190,"How much?",{fs:18}))};
C["t-calc#game"]={p:"Use q = mcΔT to solve problems about heat and temperature.",
  say:"In these problems, a substance is heated or cooled without changing phase. Find the values in the problem, substitute them into the equation with their units, and solve for the one that is missing.",
  art:problem("q = mcΔT",["50.0 g","25.0 °C","q = ?"],50)};
C["t-calcpc#latent"]={p:"Compare the heat needed to melt ice with the heat needed to boil water.",
  say:"Both beakers are on hot plates that give them 100 J of heat every second. Predict which one will finish first, the ice melting or the water boiling away, and then press Start.",
  art:t=>show(go(t,.3,.8),phase("s",52,40,t)+arrow(98,144,-90,36,30)+words(98,204,"Melting",{fs:18}))+show(go(t,1,1.5),phase("l",216,40,t)+arrow(262,144,-90,36,30)+words(262,204,"Boiling",{fs:18}))};
C["t-calcpc#game"]={p:"Calculate the heat absorbed or released during a phase change.",
  say:"The temperature stays the same during a phase change, so q = mcΔT won’t work here. Decide whether the substance is melting, freezing, boiling or condensing, and use the heat of fusion or the heat of vaporization.",
  art:t=>show(go(t,.2,.7),math(96,82,"q = mH"+sb("f"),40))+show(go(t,.9,1.4),math(264,82,"q = mH"+sb("v"),40))+show(go(t,1.7,2.2),words(180,158,"Which one?",{fs:22}))};
C["t-calcsolve#which"]={p:"Choose the correct heat equation for each situation.",
  say:"Table T has three equations for heat. Look for clues in each problem, such as a change in temperature or a phase change, and choose the equation that fits.",
  art:t=>["q = mcΔT","q = mH"+sb("f"),"q = mH"+sb("v")].map((e,i)=>show(go(t,.3+i*.5,.7+i*.5),box(84,22+i*62,192,50,"#fff")+math(180,56+i*62,e,30))).join("")};
C["t-calcsolve#game"]={p:"Solve heat problems by choosing the equation and using it.",
  say:"These problems mix temperature changes and phase changes together. Decide which equation from Table T you need first, and then substitute the values with their units.",
  art:t=>["q = mcΔT","q = mH"+sb("f"),"q = mH"+sb("v")].map((e,i)=>show(go(t,.3+i*.4,.7+i*.4),math(100,58+i*56,e,30))).join("")+show(go(t,1.7,2.2),words(272,122,"q = ? J",{fs:28,math:false}))};
C["t-calcsolve#curvecalc"]={p:"Find the heat needed to move water from one point on its heating curve to another.",
  say:"Heating ice until it is steam takes more than one calculation. Choose where the sample starts and ends on the curve, and see how much heat each part of the trip needs.",
  art:t=>{ const u=go(t,.6,3); return axes("Heat added","Temperature")+curve(1)+[HC[1],[HC[1][0]+(HC[2][0]-HC[1][0])*clamp(u*2)+(HC[3][0]-HC[2][0])*clamp(u*2-1),142-54*clamp(u*2-1)]].map(q=>`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="10" fill="#1f8aa0" stroke="${INK}" stroke-width="2"/>`).join(""); }};
C["t-calcsolve#scale"]={p:"Calculate the heat for each part of a heating curve, and draw the parts to scale.",
  say:"Most heating curves are only sketches, so their parts are not the right length. Calculate the heat for each part, and then drag the corners until the curve shows how the amounts compare.",
  art:t=>{ const k=26*Math.sin(t*1.3); return axes("Heat added","Temperature")+curve(1,[[44,150],[150+k,150],[318,60]])+`<circle cx="${f(150+k)}" cy="150" r="10" fill="#1f8aa0" stroke="${INK}" stroke-width="2"/><path d="M${f(122+k)} 172H${f(178+k)}M${f(130+k)} 166L${f(121+k)} 172L${f(130+k)} 178M${f(170+k)} 166L${f(179+k)} 172L${f(170+k)} 178" fill="none" stroke="${INK}" stroke-width="2.5"/>`; }};

C["t-enthalpy#bondpe"]={p:"Find out how the potential energy of two atoms changes with the distance between them.",
  say:"Two hydrogen atoms attract each other when they are far apart, but they repel each other when they get too close. Move the atoms and find the distance where their potential energy is lowest.",
  art:t=>{ const g=42+38*(.5+.5*Math.cos(t*1.2)); return atom(180-g,84,30,"H")+atom(180+g,84,30,"H")+A.U3.measure(180-g,180+g,132,"Distance",{below:true,d:14,w:2.5,fs:16}); }};
C["t-enthalpy#wells"]={p:"Compare the strength of two bonds by how far their potential energy falls.",
  say:"When two atoms form a bond, their potential energy falls. Form the bonds in two different molecules, and compare how far the energy falls with the energy it takes to pull the atoms apart.",
  art:t=>[[36,70],[200,124]].map((q,i)=>{ let d=""; for(let n=0;n<=310;n++){ const r=n*.4, e=Math.exp(-(r-30)/16), y=48+q[1]*(1-(1-e)*(1-e)); if(y>20) d+=(d?"L":"M")+f(q[0]+r)+" "+f(y); } return show(go(t,.3+i*.7,.8+i*.7),`<path d="M${q[0]} 48H${q[0]+124}" stroke="#7a868d" stroke-width="2" stroke-dasharray="6 5"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="3.5"/>`); }).join("")};
C["t-enthalpy#steps"]={p:"Follow the energy of a reaction as old bonds break and new bonds form.",
  say:"In a chemical reaction, some bonds break and new ones form. Go through a reaction one step at a time, and see how the two steps decide whether the reaction absorbs or releases energy overall.",
  art:t=>{ const L=(x,y,w)=>`<path d="M${x} ${y}H${x+90}" stroke="${INK}" stroke-width="4"/>`+words(x+45,y-12,w,{fs:15}); return show(go(t,.2,.6),L(20,126,"Reactants"))+show(go(t,.9,1.4),L(136,50,"Atoms")+thin(118,54,-90,66,UPE))+show(go(t,1.9,2.4),L(252,150,"Products")+thin(238,146,90,90,DNE)); }};
C["t-enthalpy#arrows"]={p:"Add bond energies and compare the energy absorbed with the energy released.",
  say:"Breaking bonds absorbs energy and forming bonds releases it. Add up the bond energies on each side of the reaction, and choose the arrows that show which amount is larger.",
  art:t=>show(go(t,.3,.8),arrow(104,44,-90,96,56)+words(104,176,"Breaking bonds"))+show(go(t,1.1,1.6),arrow(260,142,90,96,56)+words(260,176,"Forming bonds"))+show(go(t,2,2.5),words(180,102,"?",{fs:44,math:false}))};
C["t-enthalpy#dissolve"]={p:"Find out whether a salt absorbs or releases heat when it dissolves.",
  say:"Instant cold packs and instant hot packs both work by dissolving a salt in water. Dissolve two different salts, record the temperature of the water, and decide which one is endothermic.",
  art:t=>cup(t,"#fff",4)+thermo(306,40,104,.45)+show(go(t,2.4,2.9),words(62,104,"Hotter?",{fs:20})+words(62,140,"Colder?",{fs:20}))};
C["t-enthalpy#stations"]={p:"Predict whether a reaction will make its surroundings warmer or colder.",
  say:"A thermochemical equation, the sign of ΔH and a potential energy diagram all tell you the same thing in different ways. Use each one to make a prediction, and then run the reaction to check it.",
  art:t=>cards(t,[[22,30,142,46,"2A + B → C + energy","#e2f4f8",13],[22,90,142,46,"ΔH = −120 kJ","#e2f4f8",16],[22,150,142,46,"Energy diagram","#e2f4f8",16]],{gap:.5})+thermo(238,34,110,.45)+show(go(t,1.9,2.4),words(308,112,"?",{fs:48,math:false}))};
C["t-enthalpy#dh"]={p:"Find the new ΔH when an equation is reversed or multiplied.",
  say:"If you double a recipe, you need double the ingredients. Compare the two equations to see what was done to the first one, and decide what has to happen to its ΔH.",
  art:t=>show(go(t,.3,.8),words(120,70,"A + B → C",{fs:24,math:false})+words(290,70,"−50 kJ",{fs:22,math:false}))+show(go(t,1.2,1.7),words(120,140,"C → A + B",{fs:24,math:false})+words(290,140,"? kJ",{fs:22,math:false}))};
C["t-hess#hgame"]=Object.assign({},C["t-enthalpy#dh"],{say:"To use Hess’s law, you need to reverse equations and multiply them. Compare the two equations to see what was done to the first one, and then find the new ΔH."});
C["t-hess#hbuild"]={p:"Combine equations to find the ΔH of a reaction that is hard to measure.",
  say:"Some reactions are too slow or too messy to measure in a calorimeter. Change the equations you are given until they add up to the target equation, and then add their ΔH values.",
  art:t=>["A → B","B → C"].map((e,i)=>show(go(t,.3+i*.6,.8+i*.6),words(180,58+i*44,e,{fs:26,math:false}))).join("")+show(go(t,1.7,2.1),`<path d="M96 122H264" stroke="${INK}" stroke-width="3"/>`+words(84,102,"+",{fs:28,math:false}))+show(go(t,2.3,2.8),words(180,162,"A → C",{fs:28,math:false}))};
[["g-heat","t-calcsolve#game"],["g-curve","t-curves#match"],["g-temp","t-temp#conv"],["g-dh","t-enthalpy#dh"],["g-lab","t-calorimetry#lab"],["g-ice","t-calorimetry#lab-ice"]].forEach(q=>same("t-practice#"+q[0],q[1]));
C["t-practice#a-ccc"]=Object.assign({},C["practice#a-ccc"],{say:"Each question describes a real situation that involves heat and gives you data about it. Use the data and what you know about particles to explain what is happening."});
/* ---- Unit 8 ---- */
const gasCyl=(x,by,w,g,o={})=>A.STD.cyl(x,by,w,g,o.tall||130,o.top||"handle");
const law=(p,q,given)=>problem(p,given,q);
const TWO=(a,b)=>`${a}${sb("1")}${b}${sb("1")} = ${a}${sb("2")}${b}${sb("2")}`;
/* X1/Y1 = X2/Y2 as stacked fractions */
const frac=(cx,cy,a,b)=>math(cx,cy-12,a,36)+`<path d="M${cx-30} ${cy}H${cx+30}" stroke="${INK}" stroke-width="2.5"/>`+math(cx,cy+34,b,36);
const ratio=(a,b,given)=>t=>show(go(t,.2,.7),frac(110,72,a+sb("1"),b+sb("1"))+math(180,82,"=",36)+frac(250,72,a+sb("2"),b+sb("2")))+given.map((g,i)=>show(go(t,1.1+i*.45,1.5+i*.45),box(180-given.length*56+i*112+6,144,100,42,"#e2f4f8")+words(180-given.length*56+i*112+56,171,g,{fs:17,math:false}))).join("");
const balloon=(x,y,R,c="#c40000")=>A.balloonSVG(x,y,R,c);

C["g-variables#vsort"]={p:"Match units and instruments to the variable of a gas that they measure.",
  say:"Four variables describe a gas, and each one has its own units and measuring instruments. Sort the cards by whether they go with pressure, volume, temperature or amount.",
  art:t=>["Pressure","Volume","Temperature","Moles"].map((w,i)=>show(go(t,.3+i*.4,.7+i*.4),box(26+(i%2)*160,32+Math.floor(i/2)*84,148,68,"#e2f4f8")+words(100+(i%2)*160,72+Math.floor(i/2)*84,w,{fs:18}))).join("")};
C["g-variables#sexp"]={p:"Change one variable of a gas and see how another one responds.",
  say:"When you change one variable of a gas, at least one other variable has to change too. Choose which variable you will change and which one responds, and watch the particles and the graph.",
  art:t=>{ const g=74+24*Math.cos(t*1.3); return gasCyl(28,200,120,g)+gas(40,200-g-4,96,g-8,7,t)+`<path d="M210 40V176H336" fill="none" stroke="${INK}" stroke-width="2.5"/>`+words(273,200,"Volume",{fs:15})+`<g transform="translate(198 108) rotate(-90)">${words(0,0,"Pressure",{fs:15})}</g>`+show(go(t,.8,1.3),words(274,116,"?",{fs:44,math:false})); }};
C["g-pressure#psim"]={p:"Find out how collisions between particles and the walls make gas pressure.",
  say:"A gas pushes on its container because its particles keep hitting the walls. Count the collisions, then change the gas and count again to see what happens to the pressure.",
  art:t=>box(104,30,152,152,"#f3f9fd")+gas(105,31,150,150,8,t,{v:.75,r:9})};
C["g-pressure#baro"]={p:"See how a barometer uses a column of liquid to measure air pressure.",
  say:"The air around us pushes down on everything, including the liquid in this dish. Change the altitude and watch the height of the mercury in the tube, and then try the same thing with water.",
  art:t=>{ const h=100+16*Math.sin(t*1.1); return `<path d="M168 24V168M192 24V168M168 24Q180 12 192 24" fill="none" stroke="${INK}" stroke-width="3"/><rect x="169.5" y="${f(168-h)}" width="21" height="${f(h)}" fill="#aeb6bd"/><path d="M102 156H258V188H102Z" fill="#aeb6bd"/><path d="M100 138V190H260V138" fill="none" stroke="${INK}" stroke-width="3"/>`+[126,234].map(x=>thin(x,151,90,54,PRESS)).join("")+words(66,96,"Air",{fs:18}); }};
C["g-pressure#pconv"]={p:"Convert pressures between atmospheres, kilopascals and millimeters of mercury.",
  say:"Pressure can be written in atm, kPa or mmHg. Set up the conversion factors so that the unit you don’t want cancels, and then calculate the pressure in the new unit.",
  art:t=>cards(t,[[24,38,140,48,"101.3 kPa","#e2f4f8",18],[196,38,140,48,"1 atm","#e2f4f8",18],[24,118,140,48,"760. mmHg","#e2f4f8",18],[196,118,140,48,"? kPa","#fff3df",18]])};
C["g-kmt#kmtg"]={p:"Find the postulate of the kinetic molecular theory that a gas is not following.",
  say:"The kinetic molecular theory describes how the particles of an ideal gas behave. Watch the particles in each box closely, because some of them do things that an ideal gas would never do.",
  art:t=>box(36,38,130,130,"#f3f9fd")+gas(37,39,128,128,6,t,{r:8})+box(194,38,130,130,"#f3f9fd")+gas(195,39,128,128,7,t,{r:17})+words(180,200,"Are both of these ideal?",{fs:18})};
C["g-kmt#irsim"]={p:"Find out when a real gas behaves differently from an ideal gas.",
  say:"Real gas particles take up space and attract each other, but the ideal gas law ignores both. Change the temperature and pressure, and compare the gas with the line that shows an ideal gas.",
  art:t=>{ const g=76+22*Math.cos(t*1.2); return gasCyl(110,200,140,g)+gas(122,200-g-4,116,g-8,9,t,{r:8}); }};
C["g-kmt#irgame"]={p:"Decide which of two gases behaves more like an ideal gas, and explain why.",
  say:"No real gas is perfectly ideal, but some come very close. Compare the temperature, pressure and particles of the two samples, and choose the one that is closer to ideal.",
  art:t=>box(36,38,130,130,"#f3f9fd")+gas(37,39,128,128,4,t,{r:7})+box(194,38,130,130,"#f3f9fd")+gas(195,39,128,128,13,t,{r:10,v:.25})+words(180,112,"?",{fs:36,math:false})};

C["g-boyle#bl"]={p:"See how pressure changes the volume of a balloon.",
  say:"This balloon is sealed inside a jar, so no air can get in or out of it. Pump air into the jar or out of it, and watch the size of the balloon.",
  art:t=>{ const R=38+13*Math.sin(t*1.3); return `<rect x="96" y="20" width="168" height="176" rx="22" fill="#f3f9fd" stroke="${INK}" stroke-width="3"/>`+balloon(180,102,R); }};
C["g-boyle#sim"]={p:"Find out how the volume of a gas depends on its pressure when the temperature stays the same.",
  say:"If you cover the end of a syringe and push the plunger, you can feel the air push back. Change the volume of a gas, record the pressure each time, and look for the pattern in your graph.",
  art:t=>{ const g=70+30*Math.cos(t*1.2); return gasCyl(48,200,120,g)+gas(60,200-g-4,96,g-8,8,t)+A.STD.gauge(268,100,46,101.3*78/g,300).g; }};
C["g-boyle#game"]={p:"Use Boyle’s law to find a missing pressure or volume.",
  say:"In these problems, the temperature and the amount of gas stay the same. Before you calculate, decide whether your answer should be larger or smaller than the value you started with.",
  art:law(TWO("P","V"),46,["2.0 L","4.0 atm","? L"])};
C["g-charles#bl"]={p:"See how temperature changes the volume of a balloon.",
  say:"A balloon that you bring outside on a cold day looks smaller than it did indoors. Heat or cool the air around this one, and compare its particles and its size.",
  art:t=>{ const s=Math.sin(t*1.2); return balloon(150,96,44+12*s)+thermo(286,34,110,.5+.3*s); }};
C["g-charles#sim"]={p:"Find out how the volume of a gas depends on its temperature when the pressure stays the same.",
  say:"The piston in this lab is free to move, so the pressure of the gas stays constant. Change the temperature, record the volume each time, and look for the pattern in your graph.",
  art:t=>{ const s=Math.sin(t*1.2), g=74+18*s; return gasCyl(70,200,120,g,{top:"weight"})+gas(82,200-g-4,96,g-8,8,t)+thermo(286,40,110,.5+.3*s); }};
C["g-charles#game"]={p:"Use Charles’s law to find a missing volume or temperature.",
  say:"In these problems, the pressure and the amount of gas stay the same. Change every temperature to kelvins before you use the equation.",
  art:ratio("V","T",["3.0 L","300. K","? L"])};
C["g-charles#mission"]={p:"Calculate the air temperature that a hot-air balloon needs to lift its load, and then fly it.",
  say:"A hot-air balloon rises when the air inside it weighs less than the cooler air outside. Use Charles’s law to find the right temperature, and then fly the balloon to test your answer.",
  art:t=>{ const y=(1-go(t,1,3.6))*44; return `<g transform="translate(0 ${f(y)})"><path d="M160 118C112 82 124 14 180 14S248 82 200 118Z" fill="#c40000" stroke="${INK}" stroke-width="2.5"/><path d="M172 118C158 80 162 24 180 14C198 24 202 80 188 118Z" fill="#ffd200" stroke="${INK}" stroke-width="2"/><path d="M163 118L168 138M197 118L192 138" stroke="${INK}" stroke-width="2"/><rect x="164" y="138" width="32" height="22" fill="#a86b32" stroke="${INK}" stroke-width="2.5"/></g><path d="M20 206H340" stroke="#6aa84f" stroke-width="6"/>`; }};
C["g-gaylussac#sim"]={p:"Find out how the pressure of a gas depends on its temperature when the volume stays the same.",
  say:"The pressure in a car’s tires is higher after a long drive than it was before. Heat a gas in a container that can’t expand, record the pressure each time, and look for the pattern in your graph.",
  art:t=>{ const s=Math.sin(t*1.2); return gasCyl(48,200,120,84,{top:"pins"})+gas(60,112,96,76,8,t)+A.STD.gauge(268,100,46,130+50*s,300).g; }};
C["g-gaylussac#game"]={p:"Use Gay-Lussac’s law to find a missing pressure or temperature.",
  say:"In these problems, the volume and the amount of gas stay the same. Change every temperature to kelvins before you use the equation.",
  art:ratio("P","T",["2.0 atm","300. K","? atm"])};
C["g-combined#sim"]={p:"Find out how pressure, volume and temperature are related when all three can change.",
  say:"In the earlier labs, one variable always stayed the same. This time you will change both the volume and the temperature, record three states of the gas, and compare PV/T for each one.",
  art:t=>{ const g=76+22*Math.cos(t*1.2); return gasCyl(24,200,112,g)+gas(35,200-g-4,90,g-8,7,t)+A.STD.gauge(212,90,38,101.3*82/g,300).g+thermo(314,34,110,.5+.25*Math.sin(t*.8)); }};
C["g-combined#game"]={p:"Use the combined gas law to find a missing pressure, volume or temperature.",
  say:"The combined gas law works for all of these problems. Look for a variable that stays the same, because you can cancel it from both sides of the equation before you solve.",
  art:t=>show(go(t,.2,.7),frac(100,84,"P"+sb("1")+"V"+sb("1"),"T"+sb("1"))+math(180,94,"=",38)+frac(260,84,"P"+sb("2")+"V"+sb("2"),"T"+sb("2")))+show(go(t,1.3,1.8),words(180,176,"Does anything stay the same?",{fs:18}))};
C["g-combined#calcpad"]={p:"Set up a combined gas law calculation and show your work.",
  say:"A weather balloon is much larger high in the atmosphere than it is on the ground. Use the pressure and temperature at each height to calculate how large the balloon gets.",
  art:t=>{ const u=go(t,.6,3.6); return balloon(180,150-u*62,18+u*34,"#ffffff")+`<path d="M20 206H340" stroke="#6aa84f" stroke-width="6"/>`; }};
C["g-avogadro#bl"]={p:"See how the amount of gas changes the volume of a balloon.",
  say:"When you blow up a balloon, you are adding particles to it. Add helium or let some out, and compare the number of particles with the size of the balloon.",
  art:t=>{ const R=24+30*go(t,.4,3.4); return balloon(180,92,R); }};
C["g-avogadro#sim"]={p:"Find out how the volume of a gas depends on the amount of gas when the temperature and pressure stay the same.",
  say:"Add gas to this cylinder and the piston will move until the pressure is back to where it started. Record the volume for each amount of gas, and look for the pattern in your graph.",
  art:t=>{ const u=go(t,.6,3.4), g=46+u*44; return gasCyl(110,200,140,g,{top:"weight"})+gas(122,200-g-4,116,g-8,4+Math.round(u*5),t); }};
C["g-avogadro#game"]={p:"Use Avogadro’s law to find a missing volume or number of moles.",
  say:"In these problems, the temperature and the pressure stay the same. Before you calculate, decide whether the volume should go up or down when the amount of gas changes.",
  art:ratio("V","n",["5.0 L","2.0 mol","? L"])};
C["g-ideal#rsim"]={p:"Find the value of the ideal gas constant, R, from three different states of a gas.",
  say:"Pressure, volume, amount and temperature can all change, but one number connects them for every ideal gas. Record three very different states of a gas, and calculate PV divided by nT for each one.",
  art:t=>{ const g=70+20*Math.cos(t*1.2); return gasCyl(34,200,120,g)+gas(46,200-g-4,96,g-8,7,t)+show(go(t,.8,1.3),frac(238,96,"PV","nT")+words(306,106,"= ?",{fs:26,math:false})); }};
C["g-ideal#igame"]={p:"Use PV = nRT to find a missing pressure, volume, amount or temperature.",
  say:"Unlike the other gas laws, this one describes a gas at a single moment, so nothing has to change. Choose the value of R that matches your pressure unit, and check that all of the other units match too.",
  art:law("PV = nRT",50,["1.0 mol","273 K","P = ?"])};

C["g-dalton#dsum"]={p:"Use partial pressures to find the total pressure of a mixture of gases, or a missing part of it.",
  say:"The air in this room is mostly nitrogen and oxygen, and each gas adds its own share to the air pressure. Use the pressures you are given to find the one that is missing.",
  art:law(`P${sb("total")} = P${sb("1")} + P${sb("2")} + …`,32,["75 kPa","20. kPa","? kPa"])};
C["g-dalton#dsim"]={p:"See how each gas in a mixture adds to the total pressure.",
  say:"Gas particles are so far apart that each gas in a mixture acts as if it were alone. Add particles of different gases, and compare the pressure of each one with the total.",
  art:t=>box(104,30,152,152,"#f3f9fd")+gas(105,31,150,150,Math.min(9,2+Math.floor(t*1.6)),t,{r:9,v:.6,c:["#2E75D6","#E00000","#ffd200"]})};
C["g-dalton#gcol"]={p:"Collect hydrogen over water and find how many moles were produced.",
  say:"Hydrogen has no color and is hard to weigh, so chemists trap it in a tube filled with water. Magnesium reacts with acid to make the gas. Measure it, and compare the moles of hydrogen with the moles of magnesium.",
  art:t=>{ const u=go(t,.8,4), y=52+u*62; let s=`<path d="M60 128V196H300V128" fill="none" stroke="${INK}" stroke-width="3"/><rect x="61.5" y="144" width="237" height="50.5" fill="#cbe6f8"/><rect x="150" y="26" width="60" height="146" fill="#fff"/><rect x="151" y="${f(y)}" width="58" height="${f(172-y)}" fill="#cbe6f8"/><path d="M149 174V26Q180 10 211 26V174" fill="none" stroke="${INK}" stroke-width="3"/>`; for(let i=0;i<3;i++){ const q=((t*.5+i/3)%1), Y=172-q*(172-y); if(Y>y+8) s+=`<circle cx="${172+i*8}" cy="${f(Y)}" r="5" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`; } return s+words(258,80,"Hydrogen",{fs:17}); }};
C["g-dalton#dgame"]={p:"Use mole fractions to find the partial pressure of one gas in a mixture.",
  say:"If half of the particles in a mixture are helium, then helium causes half of the pressure. Find the fraction of the moles that belongs to one gas, and use it to calculate the partial pressure.",
  art:t=>box(36,40,130,130,"#f3f9fd")+gas(37,41,128,128,8,t,{r:9,c:["#2E75D6","#E00000","#2E75D6","#2E75D6"]})+show(go(t,.8,1.3),`<circle cx="258" cy="66" r="13" fill="#E00000" stroke="${INK}" stroke-width="2"/><path d="M214 92H302" stroke="${INK}" stroke-width="3"/>`+words(258,122,"All particles",{fs:18}))};
C["g-graham#gsim"]={p:"Compare how fast two gases effuse at the same temperature, and test the ratio that Graham’s law predicts.",
  say:"A helium balloon goes flat overnight because helium atoms escape through tiny holes in the rubber. Let two gases escape through a pinhole, and see how their molar masses affect their speed.",
  art:t=>`<path d="M180 36V96M180 116V180" stroke="${INK}" stroke-width="5"/><path d="M36 36H324V180H36Z" fill="none" stroke="${INK}" stroke-width="3"/>`+gas(37,37,140,142,8,t,{r:8,v:.7,c:["#2E75D6","#E00000"],rs:[6,11]})+(()=>{ const q=(t*.5)%1.4; return q<1?`<circle cx="${f(150+q*140)}" cy="106" r="6" fill="#2E75D6" stroke="${INK}" stroke-width="1.5"/>`:""; })()};
C["g-graham#ggame"]={p:"Use Graham’s law to compare the rates of effusion of two gases.",
  say:"You will be given two gases, or one gas and how fast it effuses compared with another. Find the molar masses, and use Graham’s law to compare the rates or identify the gas.",
  art:t=>show(go(t,.2,.7),math(98,86,"rate"+sb("1"),32)+`<path d="M52 100H146" stroke="${INK}" stroke-width="2.5"/>`+math(98,134,"rate"+sb("2"),32)+math(176,110,"=",34)+`<path d="M204 112L214 108L226 150L238 52H318" fill="none" stroke="${INK}" stroke-width="2.5"/>`+math(278,90,"M"+sb("2"),32)+`<path d="M246 100H310" stroke="${INK}" stroke-width="2.5"/>`+math(278,134,"M"+sb("1"),32))};
C["g-maxwell#sim"]={p:"See how temperature changes the range of kinetic energies in a gas.",
  say:"Temperature measures the average kinetic energy of particles, but the particles in a gas are not all moving at the same speed. Change the temperature, and compare the shape of the two curves.",
  art:t=>{ const T=1+.8*go(t,1,3.4), P=k=>{ let d=""; for(let x=0;x<=280;x+=5){ const e=x/42; d+=(x?"L":"M")+(44+x)+" "+f(174-230*Math.sqrt(e)*Math.exp(-e/k)/Math.pow(k,1.5)); } return d; }; return `<path d="M44 26V175H334" fill="none" stroke="${INK}" stroke-width="2.5"/>`+words(188,200,"Kinetic energy",{fs:15})+`<g transform="translate(30 102) rotate(-90)">${words(0,0,"Number of particles",{fs:14})}</g><path d="${P(1)}" fill="none" stroke="#2E75D6" stroke-width="3.5"/>`+(T>1.01?`<path d="${P(T)}" fill="none" stroke="#c40000" stroke-width="3.5"/>`:""); }};

const VP=(k)=>{ let d=""; for(let x=0;x<=276;x+=6){ const y=176-7*Math.exp((x-k)/52); if(y<30) break; d+=(d?"L":"M")+(50+x)+" "+f(y); } return `<path d="${d}" fill="none" stroke="#c40000" stroke-width="3.5"/>`; };
const vax=`<path d="M50 26V176H334" fill="none" stroke="${INK}" stroke-width="2.5"/>`+words(192,201,"Temperature",{fs:15})+`<g transform="translate(36 102) rotate(-90)">${words(0,0,"Vapor pressure",{fs:15})}</g>`;
C["g-vapor#flask"]={p:"Measure the vapor pressure of four liquids and compare them at the same temperature.",
  say:"Nail polish remover dries much faster than water does. Put different liquids in a sealed flask, wait until the pressure stops changing, and compare how much vapor each one makes.",
  art:t=>{ let s=`<path d="M164 24V62L104 176Q100 190 114 190H246Q260 190 256 176L196 62V24" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="158" y="14" width="44" height="16" fill="#7a868d" stroke="${INK}" stroke-width="2"/><path d="M121 146H239L255 177Q258 188 246 188.5H114Q102 188 105 177Z" fill="#cbe6f8"/><path d="M121 146H239" stroke="#4f93c9" stroke-width="2"/>`; for(let i=0;i<Math.min(6,1+Math.floor(t*1.3));i++) { const y=134-i*13+2*Math.cos(t*1.3+i), w=16+(y-62)*.526-9; s+=`<circle cx="${f(180+w*Math.sin(t*(.9+i*.13)+i*2))}" cy="${f(y)}" r="5" fill="#2E75D6" stroke="${INK}" stroke-width="1.5"/>`; } return s; }};
C["g-vapor#vpc"]={p:"Use vapor pressure curves to compare liquids at any temperature or pressure.",
  say:"This is Table H from the Reference Tables, but you can move the lines. Choose a temperature to read each liquid’s vapor pressure, or choose a pressure to see where each liquid boils.",
  art:t=>vax+VP(60)+VP(110)+VP(150)+`<path d="M${f(190+60*Math.sin(t*1.1))} 28V176" stroke="#1f8aa0" stroke-width="3" stroke-dasharray="7 5"/>`};
C["g-vapor#vpq"]={p:"Read vapor pressures and temperatures from vapor pressure curves.",
  say:"Find the temperature on the horizontal axis, go up to the liquid’s curve, and then go across to read its vapor pressure. Some questions start from the pressure, and you will go in the other direction.",
  art:t=>{ const u=go(t,.6,1.8), v=go(t,2,3); return vax+VP(110)+`<path d="M266 176V${f(176-53.7*u)}" stroke="#1f8aa0" stroke-width="3.5"/>`+(v>0?`<path d="M266 122.3H${f(266-216*v)}" stroke="#1f8aa0" stroke-width="3.5"/>`:""); }};
C["g-vapor#bpq"]={p:"Use vapor pressure curves to find the boiling point of a liquid at different pressures.",
  say:"Water boils at 100 °C at sea level but at about 70 °C at the top of Mount Everest. Use the pressure on the liquid and its curve to find the temperature where it boils.",
  art:t=>{ const y=100+42*Math.sin(t*1), x=50+110+52*Math.log((176-y)/7); return vax+VP(110)+`<path d="M50 ${f(y)}H334" stroke="#1f8aa0" stroke-width="3" stroke-dasharray="7 5"/><circle cx="${f(x)}" cy="${f(y)}" r="8" fill="#1f8aa0" stroke="${INK}" stroke-width="2"/>`; }};
const pot=(t,on)=>{ let s=`<rect x="112" y="96" width="136" height="86" fill="#cbe6f8"/><path d="M112 96H248" stroke="#4f93c9" stroke-width="2"/><path d="M110 60V184H250V60" fill="none" stroke="${INK}" stroke-width="3"/>`; for(let i=0;i<6;i++){ const q=((t*.6+i*.17)%1); s+=on>i/6?`<circle cx="${128+i*21}" cy="${f(174-q*68)}" r="${f(4+q*5)}" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`:""; } return s; };
C["g-vapor#boil"]={p:"Find out what has to be true for water to boil at any pressure.",
  say:"Bubbles only form in water when the vapor inside them can push back as hard as the pressure on the surface. Change the temperature and the pressure, and find what is the same every time it boils.",
  art:t=>pot(t,go(t,1,3))+[144,216].map(x=>thin(x,92,90,56,PRESS)).join("")+words(180,26,"Pressure",{fs:17})};
C["g-vapor#vac"]={p:"Find out how the pressure on water affects the temperature at which it boils.",
  say:"A vacuum pump removes the air above a beaker of water. Predict what will happen to the water as the pressure falls, and then turn on the pump.",
  art:t=>`<path d="M84 196V84Q84 14 180 14T276 84V196" fill="#f7fbfd" stroke="#7a868d" stroke-width="3"/><path d="M60 197H300" stroke="${INK}" stroke-width="5"/><g transform="translate(36 40) scale(.8)">${pot(t,go(t,1.4,3.4))}</g>`};
[["a1","g-combined#game"],["a3","g-pressure#pconv"],["a4","g-vapor#vpq"],["a5","g-kmt#irgame"]].forEach(q=>same("g-practice#"+q[0],q[1]));
C["g-practice#a5"]=Object.assign({},C["g-kmt#irgame"],{p:"Decide which conditions make a gas behave more like an ideal gas.",say:"No real gas is perfectly ideal, but some come very close. Look at the temperature, the pressure or the particles on each card, and decide whether they make a gas more ideal or less ideal."});
C["g-practice#a2"]={p:"Decide which variable stays the same and which ones change.",
  say:"Before you can solve a gas law problem, you have to know which law it is about. Read each situation, find the variable that is held constant, and then choose the two that change.",
  art:t=>["P","V","T"].map((q,i)=>show(go(t,.3+i*.4,.7+i*.4),box(42+i*100,44,76,76,"#e2f4f8")+math(80+i*100,97,q,44))).join("")+show(go(t,1.8,2.3),words(180,172,"Which one stays the same?",{fs:19}))};
C["g-practice#a-ccc"]=Object.assign({},C["practice#a-ccc"],{say:"Each question describes a real situation that involves a gas and gives you data about it. Use the data and what you know about particles to explain what is happening."});

/* Unit 6. cancel: a quantity times a conversion factor. The unit that cancels is crossed out. [number, unit] for the start, the top and the bottom */
const cancel=(a,top,bot)=>t=>{ const q=(x,y,[n,u],c,off)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="21" font-weight="600" fill="${INK}">${n} <tspan fill="${c}"${off?' text-decoration="line-through"':""}>${u}</tspan></text>`, c=t>1.8, d=t>2.4;
  return show(go(t,.1,.5),q(72,117,a,"#c40000",c))+show(go(t,.7,1.3),`<text x="150" y="118" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="24" fill="${INK}">×</text><path d="M168 110H348" stroke="${INK}" stroke-width="2.5"/>`+q(258,98,top,"#00843c")+q(258,136,bot,"#c40000",d)); };
const CP="Write the whole calculation yourself, one line at a time.", V6="Fill in the words from the notes.";
["s-moles","s-molarmass","s-molvolume","s-ratios","s-multistep","s-percent","s-empirical","s-pct-empirical","s-limiting","s-yield"].forEach(p=>{ C[p+"#vocab"]={p:V6,say:"Read each sentence and type the word that is missing. You can go back to the notes if you forget one."}; });
C["s-moles#da"]={p:"Choose conversion factors that change one unit into another.",say:"A nurse often has to change milligrams of medicine into milliliters. Pick conversion factors that cancel the unit you start with and leave the unit you want.",art:cancel(["15","mg"],["5.0","mL"],["10","mg"])};
C["s-moles#mag"]={p:"Compare 1 mole of different substances.",say:"One mole of copper and one mole of water both have 6.02 × 10²³ particles. Look closely at each sample to see what is the same and what is different."};
C["s-moles#conv"]={p:"Convert between moles and numbers of particles.",say:"Nobody can count the atoms in a sample one at a time. Use Avogadro’s number as a conversion factor, and make sure that the unit you start with cancels.",art:cancel(["2.0","mol"],["6.02 × 10²³","atoms"],["1","mol"])};
C["s-molarmass#mscale"]={p:"Find the mass of 1 mole of different substances.",say:"You could never count out 1 mole of carbon atoms, but you can weigh it. Put each sample on the balance and compare its mass with the periodic table."};
C["s-molarmass#mmcalc"]={p:"Calculate the molar mass of a compound from its formula.",say:"A formula tells you how many atoms of each element to count. Look up the mass of each one, and watch for subscripts outside parentheses."};
C["s-molarmass#conv"]={p:"Convert between grams and moles.",say:"A balance measures grams, but a chemical equation counts moles. Use the molar mass to change one into the other.",art:cancel(["36.0","g"],["1","mol"],["18.02","g"])};
C["s-molarmass#wool"]={p:"Find out how many moles of oxygen react with steel wool.",say:"Steel wool is thin enough to burn. Weigh it before and after, and use the change in mass to find the moles of oxygen that reacted with it."};
C["s-molvolume#balloons"]={p:"Find out what determines the volume of a gas when the temperature and pressure stay the same.",say:"A carbon dioxide molecule has 11 times the mass of a helium atom. Fill two balloons with different gases and see whether the heavier gas takes up more space."};
C["s-molvolume#conv"]={p:"Convert between moles and liters of a gas at STP.",say:"It is hard to weigh a gas, but it is easy to measure its volume. Use 22.4 liters as a conversion factor to find how many moles are in a sample.",art:cancel(["5.6","L"],["1","mol"],["22.4","L"])};
C["s-molvolume#particles"]={p:"Draw the particles in two gases that have the same volume.",say:"These containers have the same volume, temperature and pressure, but they hold different gases. Use Avogadro’s law to decide how many molecules to draw."};
C["s-ratios#pick"]={p:"Read mole ratios from balanced equations.",say:"The coefficients in an equation work like a recipe. Find the two substances in the question and choose the ratio that compares them in the right order."};
C["s-ratios#conv"]={p:"Use a mole ratio to convert moles of one substance to moles of another.",say:"A factory that makes ammonia has to know how much hydrogen to buy. Build the mole ratio from the coefficients, with the substance you are given on the bottom.",art:cancel(["6.0","mol H₂"],["2","mol NH₃"],["3","mol H₂"])};
C["s-ratios#particles"]={p:"Draw the particles after a reaction, using the mole ratio.",say:"The Before box shows more molecules than the equation does. Use the mole ratio to decide how many molecules of each product to draw."};
C["s-multistep#tri"]={p:"Convert between grams, liters and particles of one substance.",say:"There is no direct way to change grams into liters or molecules. Go to moles first, then from moles to the unit you want."};
C["s-multistep#stoich"]={p:"Convert an amount of one substance to an amount of another.",say:"These problems start with one substance in a reaction and end with a different one. Put the mole ratio in the middle, and check that every other unit cancels."};
C["s-multistep#soda"]={p:"Predict the mass of sodium carbonate that forms when baking soda is heated, then test your prediction.",say:"Baking soda loses mass in a hot oven because two of its products are gases. Calculate how much solid should be left, then heat a sample and weigh it."};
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
