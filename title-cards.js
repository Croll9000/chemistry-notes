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
const sym=(x,y,o,fs=64)=>{ const w=A.symW(o.s)*fs*1.04, k=fs*.42, t=(X,Y,v,a)=>`<text x="${f(X)}" y="${f(Y)}" font-family="InterSupSub,Inter,Arial" font-weight="700" font-size="${f(k)}" text-anchor="${a}" fill="${INK}">${v}</text>`;
  return `<text x="${x}" y="${f(y+fs*.36)}" font-family="InterSupSub,Inter,Arial" font-weight="700" font-size="${fs}" text-anchor="middle" fill="${INK}">${o.s}</text>`+(o.A?t(x-w/2-4,y-fs*.12,o.A,"end"):"")+(o.Z?t(x-w/2-4,y+fs*.48,o.Z,"end"):"")+(o.q?t(x+w/2+4,y-fs*.12,o.q,"start"):""); };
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
  art:t=>["n","ℓ","m","m"].map((q,i)=>show(go(t,.3+i*.5,.8+i*.5),box(20+i*82,56,72,72,"#efe8f8")+`<text x="${56+i*82}" y="${103}" font-family="InterSupSub,Inter,Arial" font-size="32" font-style="italic" text-anchor="middle" fill="${INK}">${q}${i>1?`<tspan font-size="18" dy="8">${i===2?"ℓ":"s"}</tspan>`:""}</text>`+words(56+i*82,154,["Level","Sublevel","Orbital","Spin"][i],{fs:15}))).join("")};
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
const cancel=(a,top,bot)=>t=>{ const q=(x,y,[n,u],c,off)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="InterSupSub,Inter,Arial,sans-serif" font-size="21" font-weight="600" fill="${INK}">${n} <tspan fill="${c}"${off?' text-decoration="line-through"':""}>${u}</tspan></text>`, c=t>1.8, d=t>2.4;
  return show(go(t,.1,.5),q(72,117,a,"#c40000",c))+show(go(t,.7,1.3),`<text x="150" y="118" text-anchor="middle" font-family="InterSupSub,Inter,Arial,sans-serif" font-size="24" fill="${INK}">×</text><path d="M168 110H348" stroke="${INK}" stroke-width="2.5"/>`+q(258,98,top,"#00843c")+q(258,136,bot,"#c40000",d)); };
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
/* ---- Units 0 and 1 ---- */
/* labeled boxes, with a blank card that moves over them */
const bins=(L,o={})=>t=>{ const n=L.length, w=(336-(n-1)*12)/n, x=i=>12+i*(w+12), u=(1-Math.cos(t*1.1))/2*(n-1); return L.map((l,i)=>show(go(t,.2+i*.3,.6+i*.3),box(x(i),104,w,92,"#e2f4f8")+String(l).split("|").map((q,k,a)=>words(x(i)+w/2,155+(k-(a.length-1)/2)*20,q,{fs:o.fs||17,math:false})).join(""))).join("")+show(go(t,.6,1),`<rect x="${f(x(u)+w/2-46)}" y="34" width="92" height="46" rx="4" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M${f(x(u)+w/2-32)} 51H${f(x(u)+w/2+32)}M${f(x(u)+w/2-32)} 63H${f(x(u)+w/2+14)}" stroke="#7a868d" stroke-width="3.5"/>`); };
/* one line that is shown, then another */
const lines=L=>t=>L.map((l,i)=>show(go(t,.3+i*.7,.8+i*.7),words(180,(l[2]||(220/(L.length+1))*(i+1))+8,l[0],{fs:l[1]||28,math:false,c:l[3]}))).join("");
const big=(x,y,s,fs=40,o={})=>words(x,y,s,Object.assign({fs,math:false},o));
const target=(x,y,r,P)=>[[1,"#e2f4f8"],[.68,"#fff"],[.36,"#f7b9b4"]].map(q=>`<circle cx="${x}" cy="${y}" r="${f(r*q[0])}" fill="${q[1]}" stroke="${INK}" stroke-width="2"/>`).join("")+P.map(q=>`<circle cx="${f(x+q[0])}" cy="${f(y+q[1])}" r="5.5" fill="${INK}"/>`).join("");
const XY=(a,b)=>`<path d="M56 24V172H330" fill="none" stroke="${INK}" stroke-width="2.5"/>`+words(193,199,a,{fs:16,math:false})+`<g transform="translate(40 98) rotate(-90)">${words(0,0,b,{fs:16,math:false})}</g>`;
const dots=(P,t,d=.35)=>P.map((q,i)=>show(go(t,.4+i*d,.7+i*d),`<circle cx="${q[0]}" cy="${q[1]}" r="7" fill="#2E75D6" stroke="${INK}" stroke-width="2"/>`)).join("");
const ruler=(x,y,w,n,m)=>{ let s=`<rect x="${x}" y="${y}" width="${w}" height="46" fill="#ffe9a8" stroke="${INK}" stroke-width="2.5"/>`; for(let i=0;i<=n*m;i++){ const X=x+12+i*(w-24)/(n*m); s+=`<path d="M${f(X)} ${y}v${i%m?9:17}" stroke="${INK}" stroke-width="2"/>`+(i%m?"":words(f(X),y+36,i/m,{fs:15,math:false})); } return s; };
const mol=(x,y,L)=>L.map(q=>q[3]?`<path d="M${x+q[0]} ${y+q[1]}L${x+q[3][0]} ${y+q[3][1]}" stroke="${INK}" stroke-width="5"/>`:"").join("")+L.map(q=>atom(x+q[0],y+q[1],q[4]||18,q[2])).join("");
const cylinder=(x,y,w,h,v,inside="")=>`<rect x="${x}" y="${y+h*(1-v)}" width="${w}" height="${h*v}" fill="#cbe6f8"/>${inside}<path d="M${x} ${y}V${y+h}H${x+w}V${y}" fill="none" stroke="${INK}" stroke-width="3"/>`+[1,2,3,4,5,6,7].map(i=>`<path d="M${x} ${f(y+h*i/8)}h${i%2?8:14}" stroke="${INK}" stroke-width="2"/>`).join("");
const balance=(x,y,v)=>`<path d="M${x} ${y}H${x+130}V${y+42}H${x}Z" fill="#dfe5e9" stroke="${INK}" stroke-width="2.5"/><rect x="${x+28}" y="${y+9}" width="74" height="24" fill="#16323a"/><text x="${x+65}" y="${y+27}" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-weight="700" font-size="16" fill="#9df0c2">${v}</text><rect x="${x+14}" y="${y-9}" width="102" height="9" fill="#aeb8bf" stroke="${INK}" stroke-width="2"/>`;
/* a formula with its numbers below the line */
const fm=s=>String(s).replace(/([A-Za-z)])(\d+)/g,(m,a,b)=>a+[...b].map(d=>"₀₁₂₃₄₅₆₇₈₉"[d]).join(""));

C["l-accuracy#darts"]={p:"Tell accuracy and precision apart from sets of measurements.",
  say:"A balance that always reads 2 g too high gives you the same wrong answer every time. Throw darts with wind and with shaky hands, and see how each problem changes where the darts land.",
  art:t=>{ const A1=[[-6,4],[7,-3],[2,9]], B1=[[26,-24],[34,-18],[27,-12]], n=i=>Math.max(0,Math.min(3,Math.floor((t-.5-i*1.8)/.5)+1)); return target(94,104,70,A1.slice(0,n(0)))+target(266,104,70,B1.slice(0,n(1))); }};
C["l-accuracy#classify"]={p:"Decide whether a set of measurements is accurate, precise, both or neither.",
  say:"You will see three trials from a student and the accepted value. Check how close the trials are to each other, and then check how close they are to the accepted value.",
  art:t=>`<path d="M30 110H330" stroke="${INK}" stroke-width="3"/><path d="M180 66V154" stroke="#00853b" stroke-width="4"/>`+words(180,186,"Accepted value",{fs:17})+[236,254,268].map((x,i)=>show(go(t,.6+i*.5,.9+i*.5),`<circle cx="${x}" cy="110" r="9" fill="#2E75D6" stroke="${INK}" stroke-width="2"/>`)).join("")};
C["l-accuracy#place"]={p:"Make a data set that is accurate, precise, both or neither.",
  say:"This time you will make the data. Place three trials on the number line so that they fit the description, such as precise but not accurate.",
  art:t=>`<path d="M30 124H330" stroke="${INK}" stroke-width="3"/><path d="M180 84V164" stroke="#00853b" stroke-width="4"/>`+[90,150,300].map((x,i)=>{ const u=go(t,.4+i*.8,1.1+i*.8); return show(u*3,`<circle cx="${x}" cy="${f(40+u*84)}" r="9" fill="#2E75D6" stroke="${INK}" stroke-width="2"/>`); }).join("")};
C["l-accuracy#calib"]={p:"Check whether an instrument is accurate by comparing its readings with a known value.",
  say:"A 50.00 g standard should read 50.00 g on a balance. If it doesn’t, every mass you measure on that balance will be off. Test the equipment and calculate its percent error.",
  art:t=>{ const u=go(t,.4,1.3), y=20+u*62; return balance(115,138,u<1?"0.00":"50.62")+`<path d="M158 ${f(y+46)}V${f(y+12)}Q158 ${f(y+8)} 166 ${f(y+8)}V${f(y)}H194V${f(y+8)}Q202 ${f(y+8)} 202 ${f(y+12)}V${f(y+46)}Z" fill="#c9ced6" stroke="${INK}" stroke-width="2.5"/>`+words(180,f(y+34),"50 g",{fs:15,math:false}); }};
C["l-accuracy#pepr"]={p:"Calculate the percent error of a measurement.",
  say:"Being off by 1 g is a big mistake for a paper clip and a tiny one for a car. Percent error compares the size of the mistake with the accepted value. Find the difference first, and then divide.",
  art:t=>show(go(t,.2,.7),big(180,58,"measured − accepted",22)+`<path d="M58 74H282" stroke="${INK}" stroke-width="3"/>`+big(170,104,"accepted",22)+big(320,82,"× 100",22))+show(go(t,1.4,1.9),big(180,170,"= ? %",32))};

C["l-analyze#dp"]={p:"Describe the pattern that a graph shows, and use it to answer a question.",
  say:"A graph is useful when you can put its pattern into words. Look at what happens to the y-values as the x-values increase, describe it, and then use the graph to answer the next question.",
  art:t=>XY("x","y")+dots([[84,56],[124,92],[164,116],[204,132],[244,143],[284,150]],t)+show(go(t,2.7,3.2),big(270,80,"Pattern?",22))};
C["l-analyze#so"]={p:"Find the trial that does not fit, and decide what to do with it.",
  say:"One of the trials is very different from the rest. Before you throw it out, read the lab notebook to see if there is a reason, because an unusual result is not always a mistake.",
  art:t=>[["Trial 1","4.1 min"],["Trial 2","4.2 min"],["Trial 3","7.8 min"],["Trial 4","4.0 min"]].map((r,i)=>show(go(t,.3+i*.4,.7+i*.4),box(70,20+i*44,110,44,"#e2f4f8")+box(180,20+i*44,110,44,"#fff")+big(125,48+i*44,r[0],18)+big(235,48+i*44,r[1],18))).join("")};

C["l-cer#sh"]={p:"Choose evidence that includes actual data from the table.",
  say:"“The blue mug was better” would not earn credit on the Regents, because it doesn’t have any data. Read the vague evidence and choose the sentence that uses the numbers from the table.",
  art:t=>cards(t,[[30,34,300,52,"“It stayed a lot hotter.”","#fff",19],[30,124,300,52,"“It cooled by only 6 °C.”","#fff",19]],{gap:1})};
const CER=(t,g=.6)=>cards(t,[[60,20,240,48,"Claim","#e2f4f8",20],[60,84,240,48,"Evidence","#fff3df",20],[60,148,240,48,"Reasoning","#efe8f8",20]],{gap:g});
C["l-cer#cb"]={p:"Build a complete answer from a claim, evidence and reasoning.",
  say:"The claim answers the question, the evidence comes from the data, and the reasoning explains why the evidence supports the claim. Put together an answer that has all three parts.",
  art:t=>CER(t)};
C["l-cer#ra"]={p:"Score student answers the way a Regents rater would.",
  say:"Raters use a guide to decide whether an answer earns credit. Read each student’s answer, give it 1 point or 0, and choose the reason. Then look for the same mistakes in your own writing.",
  art:t=>box(40,26,170,150,"#fff")+[52,74,96,118,140].map((y,i)=>show(go(t,.2+i*.2,.4+i*.2),`<path d="M58 ${y}H${i===4?130:192}" stroke="#7a868d" stroke-width="4"/>`)).join("")+show(go(t,1.5,2),big(276,94,"1 or 0?",26))};
C["l-cer#cw"]={p:"Write your own claim, evidence and reasoning for an investigation.",
  say:"You will write all three parts yourself this time. Read the investigation and its data, start with a claim that answers the question, and use the checklists to see what is still missing.",
  art:t=>CER(t,1)};
C["l-cer#sb"]={p:"Plan an experiment, run it, and write a conclusion from your own data.",
  say:"Choose a question about melting ice and change only one variable. Run three trials for each condition, and use the results to write a claim, evidence and reasoning.",
  art:t=>["#c8753d","#c9ced6","#f3dc9a"].map((c,i)=>{ const u=clamp(t*[.22,.16,.05][i]), s=44*(1-.6*u); return box(28+i*108,132,88,40,c)+`<rect x="${f(72+i*108-s/2)}" y="${f(131-s)}" width="${f(s)}" height="${f(s)}" fill="#eef8ff" stroke="${INK}" stroke-width="2.5"/>`; }).join("")};

C["l-convert#builder"]={p:"Convert a measurement by setting up conversion factors so that the units cancel.",
  say:"A conversion factor has the same amount on the top and the bottom, just in different units. Drag the cards so that the unit you don’t want is on the top once and on the bottom once.",
  art:t=>show(go(t,.2,.7),big(72,112,"5.0 km",26)+big(134,112,"×",26))+show(go(t,1,1.5),big(222,88,"1000 m",26)+`<path d="M168 102H276" stroke="${INK}" stroke-width="3"/>`+big(222,134,"1 km",26))+show(go(t,2,2.4),`<path d="M78 118L112 88M212 140L250 110" stroke="#c40000" stroke-width="4"/>`)+show(go(t,2.6,3),big(318,112,"= ?",26))};
C["l-convert#which"]={p:"Choose the conversion factor that cancels the given unit.",
  say:"The same two numbers can be written with either one on top, but only one way cancels the unit you start with. Look at the units before you look at the numbers.",
  art:t=>[["60 min","1 h"],["1 h","60 min"]].map((q,i)=>show(go(t,.4+i*.7,.9+i*.7),box(36+i*156,42,132,104,"#e2f4f8")+big(102+i*156,82,q[0],23)+`<path d="M${54+i*156} 95H${150+i*156}" stroke="${INK}" stroke-width="3"/>`+big(102+i*156,126,q[1],23))).join("")+show(go(t,1.9,2.4),big(180,190,"Which one?",22))};

C["l-design#vars"]={p:"Decide whether each variable is independent, dependent or controlled.",
  say:"Suppose you test whether more sunlight makes a plant grow taller. You change the sunlight, measure the height, and keep the water the same. Identify the job of each variable in the experiments.",
  art:bins(["Independent","Dependent","Controlled"],{fs:16})};
C["l-design#fair"]={p:"Design an experiment that changes only one variable at a time.",
  say:"If you change two things at once, you can’t tell which one caused the result. Fix this plan so that only the temperature of the water is different from one trial to the next.",
  art:t=>[0,1,2,3].map(i=>show(go(t,.2+i*.35,.6+i*.35),`<rect x="${26+i*82}" y="${f(152-[40,62,40,70][i])}" width="58" height="${[40,62,40,70][i]}" fill="#cbe6f8"/><path d="M${26+i*82} 56V152H${84+i*82}V56" fill="none" stroke="${INK}" stroke-width="3"/>`+big(55+i*82,182,["20 °C","40 °C","60 °C","80 °C"][i],17))).join("")};
C["l-design#flaws"]={p:"Find the problem in the design of each experiment.",
  say:"An ad might say that a face cream worked for one person. That is a result with one trial and no control group. Read each experiment and decide what is wrong with it, or whether it is a good design.",
  art:t=>box(110,18,140,176,"#fff")+[48,82,116,150].map((y,i)=>show(go(t,.3+i*.5,.6+i*.5),`<rect x="126" y="${y-9}" width="18" height="18" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M156 ${y}H234" stroke="#7a868d" stroke-width="4"/>`+(i===2?"":`<path d="M130 ${y}L134 ${y+5}L142 ${y-7}" fill="none" stroke="#00853b" stroke-width="3.5"/>`))).join("")+show(go(t,2.3,2.7),big(135,123,"?",18,{c:"#c40000"}))};
C["l-design#plan"]={p:"Plan an experiment that answers a question.",
  say:"You will be given a question, and the rest is up to you. Decide what you will change, what you will measure, what you will keep the same, and how many trials you need.",
  art:t=>cards(t,[[24,28,150,70,"Change","#e2f4f8",19],[186,28,150,70,"Measure","#fff3df",19],[24,112,150,70,"Keep the same","#efe8f8",19],[186,112,150,70,"Trials","#fff",19]],{gap:.5})};

C["l-graphs#build"]={p:"Make a complete graph from a table of data.",
  say:"A graph needs the right variable on each axis, an even scale, labels with units, and carefully placed points. Build a graph from the table one part at a time.",
  art:t=>show(go(t,.2,.6),XY("Independent variable","Dependent variable"))+dots([[90,146],[140,124],[190,98],[240,76],[290,50]],t-.5)};
C["l-graphs#slope"]={p:"Calculate the slope of a line, including its unit.",
  say:"The slope tells you how much y changes for each step in x. On a graph of distance and time, that is the speed. Choose two points that are far apart, and divide the change in y by the change in x.",
  art:t=>XY("x","y")+`<path d="M70 160L310 40" stroke="#c40000" stroke-width="4"/>`+show(go(t,.8,1.3),`<path d="M110 140H270" stroke="${INK}" stroke-width="2.5" stroke-dasharray="6 5"/>`+big(190,160,"Δx",19))+show(go(t,1.6,2.1),`<path d="M270 140V60" stroke="${INK}" stroke-width="2.5" stroke-dasharray="6 5"/>`+big(292,106,"Δy",19))};
C["l-graphs#rel"]={p:"Compare direct and inverse relationships in a table and on a graph.",
  say:"If you drive faster, you go farther in an hour, but a trip takes less time. The first is a direct relationship and the second is inverse. Compare the numbers and graphs for both kinds.",
  art:t=>[0,1].map(i=>{ const x=26+i*170, u=go(t,.4+i*1.2,1.5+i*1.2); let d=""; for(let k=0;k<=30*u;k++){ const X=8+k*4; d+=(k?"L":"M")+f(x+X)+" "+f(i?166-1040/(X+2):164-X*.95); } return `<path d="M${x} 32V166H${x+142}" fill="none" stroke="${INK}" stroke-width="2.5"/>`+(u>.03?`<path d="${d}" fill="none" stroke="#c40000" stroke-width="4"/>`:"")+big(x+70,196,["Direct","Inverse"][i],18); }).join("")};
C["l-graphs#shape"]={p:"Match a data table or description to the correct graph.",
  say:"You can tell what a graph will look like before you draw it. Check whether y divided by x stays the same, or whether x times y stays the same, and choose the graph.",
  art:t=>[0,1,2].map(i=>show(go(t,.3+i*.5,.8+i*.5),`<path d="M${20+i*114} 50V150H${114+i*114}" fill="none" stroke="${INK}" stroke-width="2.5"/><path d="${["M20 150L104 62","M142 58Q148 136 222 140","M248 100H336"][i]}" fill="none" stroke="#c40000" stroke-width="4"/>`)).join("")+show(go(t,1.9,2.4),big(180,192,"Which graph?",21))};

C["l-hypothesis#hb"]={p:"Write a hypothesis that answers a question and can be tested.",
  say:"A hypothesis is more than a guess, because it includes a reason. Put together what you would change, what you expect to happen, and why you expect it.",
  art:lines([["If …",30],["then …",30],["because …",30]])};
C["l-hypothesis#ro"]={p:"Use test results to decide between two hypotheses about the Lake Nyos disaster.",
  say:"In 1986, a cloud of gas from Lake Nyos in Cameroon killed about 1,700 people in one night. Two hypotheses could explain it. Predict what each one says you would find, and then see what scientists found.",
  art:t=>`<path d="M0 126Q60 60 110 124H250Q300 54 360 122V220H0Z" fill="#9dbb7c"/><path d="M96 126H262Q236 186 180 190Q122 186 96 126Z" fill="#4f93c9" stroke="${INK}" stroke-width="2.5"/>`+[0,1,2,3,4,5].map(i=>{ const q=((t*.3+i/6)%1); return `<circle cx="${f(180+(i%3-1)*26+Math.sin(q*5+i)*8)}" cy="${f(176-q*130)}" r="${f(4+q*7)}" fill="#fff" stroke="${INK}" stroke-width="1.5" opacity="${f(Math.min(1,(1-q)*3))}"/>`; }).join("")};
C["l-hypothesis#tn"]={p:"Decide whether a statement can be tested.",
  say:"“Blue is the best color” can’t be tested, but “more people choose blue than red” can. Read each statement and decide whether a measurement or observation could show that it is wrong.",
  art:bins(["Testable","Not testable"],{fs:20})};

C["l-laws#ww"]={p:"Decide whether a statement tells what happens or why it happens.",
  say:"“Objects fall when you drop them” tells you what happens. It doesn’t tell you why. Sort each statement by which of these questions it answers.",
  art:bins(["What happens?","Why does it|happen?"],{fs:19})};
C["l-laws#lt"]={p:"Decide whether each example is a scientific law or a theory.",
  say:"A theory doesn’t turn into a law when it gets enough evidence, because they do two different jobs. Decide whether each example describes a pattern or explains it.",
  art:bins(["Law","Theory"],{fs:24})};
C["l-laws#pj"]={p:"Follow a scientific paper from the lab to publication.",
  say:"Before a study is published, other scientists read it and look for mistakes. Follow one paper through each step, and see what happens after it is published too.",
  art:t=>{ const u=Math.min(3,t*.8), X=60+u*80; return `<path d="M60 142H300" stroke="${INK}" stroke-width="4"/>`+["Lab","Review","Journal","Repeat"].map((w,i)=>`<circle cx="${60+i*80}" cy="142" r="9" fill="${u>=i?"#1f8aa0":"#fff"}" stroke="${INK}" stroke-width="2.5"/>`+big(60+i*80,176,w,16)).join("")+`<rect x="${f(X-19)}" y="70" width="38" height="50" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M${f(X-11)} 84H${f(X+11)}M${f(X-11)} 95H${f(X+11)}M${f(X-11)} 106H${f(X+3)}" stroke="#7a868d" stroke-width="3"/>`; }};
C["l-laws#tr"]={p:"Decide how much to trust a scientific claim.",
  say:"You see scientific claims in ads and on social media every day. For each one, check how many samples were tested, whether other scientists reviewed it, and whether anyone repeated it.",
  art:t=>cards(t,[[60,24,240,46,"How many samples?","#e2f4f8",18],[60,84,240,46,"Peer reviewed?","#e2f4f8",18],[60,144,240,46,"Repeated by others?","#e2f4f8",18]],{gap:.6})};
C["l-linearize#lin"]={p:"Turn a curved graph into a straight line, and use the slope to find the constant in the relationship.",
  say:"It is hard to tell one curve from another by looking, but anyone can recognize a straight line. Change what is plotted on the x-axis until the points line up, and then find the slope.",
  art:t=>{ const u=go(t,1.2,3.2); return XY("?","y")+[0,1,2,3,4,5].map(i=>{ const v=1+i*.75, Y=170-132/v, x0=80+i*42, x1=74+224*(1/v); return `<circle cx="${f(x0+(x1-x0)*u)}" cy="${f(Y)}" r="7" fill="#2E75D6" stroke="${INK}" stroke-width="2"/>`; }).join(""); }};

C["l-measure#station"]={p:"Read measuring instruments to the correct number of decimal places.",
  say:"When a measurement falls between two marks, you estimate one more digit. Measure objects with different tools, zoom in on the scale, and record every digit that you can read.",
  art:t=>{ const u=go(t,.4,1.4); return ruler(24,110,312,4,5)+`<rect x="36" y="${f(20+u*62)}" width="169" height="28" fill="#2E75D6" stroke="${INK}" stroke-width="2.5"/>`+show(go(t,1.7,2.2),`<path d="M205 78V126" stroke="#c40000" stroke-width="3"/>`+big(250,70,"2.3_ cm",22)); }};
C["l-measure#record"]={p:"Choose the reading that is written to the correct decimal place.",
  say:"The marks on an instrument decide how many digits you can record. Find the value of the smallest mark, go one decimal place past it, and choose the reading that matches.",
  art:t=>cylinder(60,22,66,164,.56)+cards(t,[[190,30,130,44,"28 mL","#fff",19],[190,88,130,44,"28.0 mL","#fff",19],[190,146,130,44,"28.00 mL","#fff",19]],{gap:.5})};

C["l-method#lp"]={p:"Match events from the discovery of the ozone hole to the steps of an investigation.",
  say:"Real investigations don’t go straight from step 1 to step 6. Scientists studying the ozone layer went back and tested new ideas more than once. Match each event to the step it shows.",
  art:t=>{ const P=[[180,40,"Question"],[288,92,"Test"],[246,178,"Data"],[114,178,"Conclusion"],[72,92,"New idea"]], k=Math.floor(t*1.1)%5; return `<ellipse cx="180" cy="112" rx="104" ry="72" fill="none" stroke="#7a868d" stroke-width="3"/>`+P.map((q,i)=>`<rect x="${q[0]-55}" y="${q[1]-19}" width="110" height="38" rx="4" fill="${i===k?"#ffe28a":"#fff"}" stroke="${INK}" stroke-width="2.5"/>`+big(q[0],q[1]+6,q[2],16)).join(""); }};
C["l-method#pte"]={p:"Predict the result of an experiment, and then explain what happened.",
  say:"Pepper floats on water until you touch it with a drop of dish soap. Predict what will happen in each experiment before you see it. It is fine to be wrong, as long as you can explain the result.",
  art:t=>`<ellipse cx="180" cy="116" rx="136" ry="66" fill="#fff" stroke="${INK}" stroke-width="3"/><ellipse cx="180" cy="116" rx="122" ry="55" fill="#cbe6f8"/>`+Array.from({length:34},(_,i)=>{ const a=i*2.4, r=Math.sqrt((i+.5)/34); return `<circle cx="${f(180+Math.cos(a)*r*104)}" cy="${f(116+Math.sin(a)*r*44)}" r="2.6" fill="${INK}"/>`; }).join("")+show(go(t,1.2,1.7),big(180,36,"What happens next?",20))};

C["l-metric#zoom"]={p:"Compare the sizes represented by metric prefixes.",
  say:"A kilometer is about a 10-minute walk, and a few nanometers is the width of a strand of DNA. Zoom from one to the other, and see how many times smaller each step is.",
  art:t=>{ const L=["1 km","1 m","1 mm","1 µm","1 nm"], k=Math.min(4,Math.floor(t/.9)), u=(t/.9)%1; return big(180,60,L[k],36)+[0,1,2,3].map(i=>{ const s=(i+(k<4?u:0))/4; return `<rect x="${f(180-100*s)}" y="${f(140-55*s)}" width="${f(200*s)}" height="${f(110*s)}" fill="none" stroke="#1f8aa0" stroke-width="3"/>`; }).join(""); }};
C["l-metric#match"]={p:"Match each metric unit to the same amount of the base unit.",
  say:"The prefix tells you the size of the unit. Kilo- means 1000, so 1 kilogram is 1000 grams. Match each unit to its amount in meters, grams or liters.",
  art:t=>cards(t,[[24,30,140,44,"1 kg","#e2f4f8",20],[24,88,140,44,"1 mL","#e2f4f8",20],[24,146,140,44,"1 cm","#e2f4f8",20],[196,30,140,44,"0.01 m","#fff",20],[196,88,140,44,"1000 g","#fff",20],[196,146,140,44,"0.001 L","#fff",20]],{gap:.3})};
C["l-metric#mconv"]={p:"Convert between metric units.",
  say:"A 2 L bottle holds 2000 mL, because it takes more of the smaller unit to make the same amount. Decide which unit is larger, and then decide whether to multiply or divide.",
  art:lines([["2.5 kg = ? g",36],["× 1000 or ÷ 1000?",24]])};

C["l-observe#see"]={p:"Tell the difference between an observation and an inference.",
  say:"“The street is wet” is an observation, and “it rained last night” is an inference. Look at each photo and decide whether the statement is something you can see or something you figured out.",
  art:bins(["Observation","Inference"],{fs:20})};
C["l-observe#box"]={p:"Choose the model that explains all of the observations.",
  say:"You can shake a wrapped present and get a good idea of what is inside. Scientists do this with things they can’t see, like atoms. Read the observations and choose the model that fits every one.",
  art:t=>{ const a=Math.sin(t*9)*(t%2<1?5:0); return `<g transform="rotate(${f(a)} 180 116)"><rect x="110" y="62" width="140" height="112" fill="#7048e8" stroke="${INK}" stroke-width="3"/><path d="M180 62V174M110 104H250" stroke="#ffd200" stroke-width="12"/><path d="M180 62Q140 18 150 44T180 62Q220 18 210 44T180 62" fill="#ffd200" stroke="${INK}" stroke-width="2"/></g>`+big(296,120,"?",50); }};

C["l-quantities#sort"]={p:"Match units and tools to the quantity they measure.",
  say:"A graduated cylinder and a milliliter go together, because they both have to do with volume. Sort each unit and each tool by the quantity it measures.",
  art:t=>balance(20,120,"g")+cylinder(182,46,38,116,.5)+thermo(292,34,104,.5)+show(go(t,1,1.5),big(85,188,"?",26)+big(201,192,"?",26)+big(292,194,"?",26))};
C["l-quantities#pick"]={p:"Choose the unit that makes sense for a measurement.",
  say:"You wouldn’t measure the distance to school in centimeters. Look at each picture and choose the unit that gives a number that is easy to use.",
  art:t=>`<path d="M40 74H300L336 88L300 102H40Z" fill="#ffd200" stroke="${INK}" stroke-width="2.5"/><path d="M300 74L336 88L300 102Z" fill="#f3dcb8" stroke="${INK}" stroke-width="2.5"/><rect x="24" y="74" width="24" height="28" fill="#ff8fa3" stroke="${INK}" stroke-width="2.5"/>`+["19 mm?","19 cm?","19 km?"].map((w,i)=>show(go(t,.6+i*.5,1+i*.5),big(66+i*114,162,w,22))).join("")};

C["l-scinot#hopper"]={p:"See how moving the decimal point changes the exponent.",
  say:"The Sun is about 150,000,000 km away, which is a lot of zeros to write. Move the decimal point one place at a time, and watch how the exponent changes to keep the value the same.",
  art:t=>{ const n=Math.min(4,Math.floor(t/.8)), D="4500".split(""); let s=D.map((d,i)=>big(112+i*46,116,d,50)).join(""); const X=112+(4-Math.min(n,3))*46-23, P=Math.min(n,3); for(let i=0;i<P;i++){ const x=112+(4-i)*46-23; s+=`<path d="M${x} 130Q${x-23} 158 ${x-46} 130" fill="none" stroke="#c40000" stroke-width="3"/>`; } return s+`<circle cx="${X}" cy="117" r="5.5" fill="#c40000"/>`+big(180,196,P?"exponent: "+P:"",22); }};
C["l-scinot#conv"]={p:"Convert numbers to and from scientific notation.",
  say:"Your calculator might show 0.00032 as 3.2E−4. Practice changing numbers into scientific notation and back, and check the sign of the exponent each time.",
  art:lines([["0.00032",40],["3.2 × 10⁻⁴",40]])};
C["l-scinot#cmp"]={p:"Compare the sizes of numbers in scientific notation.",
  say:"With numbers in scientific notation, look at the exponents first. A larger exponent means a larger number, and the coefficient only matters when the exponents are the same.",
  art:t=>cards(t,[[20,66,150,72,"9 × 10³","#e2f4f8",28],[190,66,150,72,"2 × 10⁵","#e2f4f8",28]],{gap:.8})};

C["l-sigcalc#round"]={p:"Round a calculator’s answer to the correct place.",
  say:"A calculator will give you 10 digits even if your measurements only had 3. Round each answer the way you are asked to, and be careful with zeros at the end.",
  art:lines([["12.345678",40],["12.3",40]])};
C["l-sigcalc#sgcalc"]={p:"Calculate an answer and round it to the correct number of significant figures.",
  say:"An answer can’t be more precise than the measurements it came from. Work through one calculation at a time: check each measurement, find the limit, calculate, and then round.",
  art:t=>show(go(t,.3,.8),big(180,70,"4.52 × 2.1",34))+show(go(t,1.2,1.7),big(180,122,"= 9.492",32,{c:"#7a868d"}))+show(go(t,2.2,2.7),big(180,178,"= ?",34))};
C["l-sigfigs#hl"]={p:"See how the Atlantic-Pacific Rule counts the significant figures in a measurement.",
  say:"Type in any measurement and look at which digits are highlighted. Try numbers with and without a decimal point, and with zeros in different places.",
  art:t=>"0.00450".split("").map((d,i)=>{ const X=[66,96,126,167,208,249,290][i], h=i>=4&&t>1+(i-4)*.6; return (h?`<rect x="${X-19}" y="66" width="38" height="72" rx="4" fill="#ffe28a"/>`:"")+big(X,122,d,56); }).join("")};
C["l-sigfigs#tap"]={p:"Find the significant digits in a measurement.",
  say:"Every digit from 1 to 9 is significant, but zeros depend on where they are. Click the significant digits in each measurement, and then check your work.",
  art:t=>"30.20".split("").map((d,i)=>{ const h=t>.8+i*.5&&i!==2; return `<rect x="${64+i*47}" y="60" width="42" height="78" rx="4" fill="${h?"#bfe8cc":"#fff"}" stroke="${i===2?"none":INK}" stroke-width="2.5"/>`+big(85+i*47,118,d,48); }).join("")};
C["l-sigfigs#count"]={p:"Count the significant figures in a measurement.",
  say:"A volume of 25 mL and a volume of 25.0 mL don’t mean the same thing, because the zero shows a more careful measurement. Count the significant figures in each one.",
  art:lines([["25 mL",38],["25.0 mL",38],["How many?",24]])};

C["l-temp#motion"]={p:"Compare the motion of particles at different temperatures.",
  say:"Food coloring spreads faster in hot water than in cold water, even if you don’t stir. Change the temperature and watch the particles to see why.",
  art:t=>box(24,36,142,130,"#e3effb")+gas(25,37,140,128,7,t,{v:.25,r:9})+box(194,36,142,130,"#fbe3df")+gas(195,37,140,128,7,t,{v:1,r:9,c:["#E00000"]})+big(95,196,"Cold",19)+big(265,196,"Hot",19)};
C["l-temp#dual"]={p:"Compare the Celsius and Kelvin temperature scales.",
  say:"These two thermometers are in the same place, but they show different numbers. Change the temperature and look for the relationship between the two readings.",
  art:t=>{ const u=.45+.28*Math.sin(t*1.2); return thermo(120,26,116,u)+thermo(240,26,116,u)+big(120,200,"°C",22)+big(240,200,"K",22); }};
C["l-temp#tconv"]=C["t-temp#conv"];

[["g-st","l-measure#station"],["g-sn","l-scinot#conv"],["g-mc","l-metric#mconv"],["g-cnt","l-sigfigs#count"],["g-rd","l-sigcalc#round"],["g-sg","l-sigcalc#sgcalc"],["g-ap","l-accuracy#classify"],["g-pt","l-accuracy#place"],["g-pe","l-accuracy#pepr"],["g-k","l-temp#tconv"],["g-da","l-convert#builder"]].forEach(q=>same("l-practice#"+q[0],q[1]));
C["l-practice#g-reg"]=Object.assign({},C["practice#g-reg"],{p:"Answer Regents questions about measurement and lab skills."});
C["l-practice#a-ccc"]=Object.assign({},C["practice#a-ccc"],{p:"Use data to answer questions about real experiments.",say:"Each question describes a real situation and gives you data about it. Look for problems in the experiments, patterns in the data, and what the results can and can’t tell you."});

C["m-atoms#zoom"]={p:"Zoom from an everyday object down to its atoms.",
  say:"If you could keep zooming in on a penny, you would eventually see rows of atoms. Choose an object, zoom in one step at a time, and see how small atoms are.",
  art:t=>{ const u=go(t,.6,2.4); return `<circle cx="112" cy="110" r="76" fill="#c8753d" stroke="${INK}" stroke-width="3"/><circle cx="112" cy="110" r="62" fill="none" stroke="#8c4d22" stroke-width="2"/>`+show(u,`<path d="M124 100L212 44M124 120L212 176" stroke="${INK}" stroke-width="2"/><circle cx="262" cy="110" r="72" fill="#fff" stroke="${INK}" stroke-width="3"/>`+[[-36,-22],[0,-22],[36,-22],[-18,10],[18,10],[-36,42],[0,42],[36,42]].map(q=>atom(262+q[0],100+q[1],17,"Cu")).join("")); }};
C["m-atoms#ptlab"]={p:"Look up the protons, phase and type of any element.",
  say:"Gold, oxygen and neon are all elements, but they have very different properties. Click on elements around the periodic table and compare their protons, phases and uses.",
  art:t=>{ const k=Math.floor(t*2)%21; let s=""; for(let r=0;r<3;r++) for(let c=0;c<7;c++){ const i=r*7+c; s+=`<rect x="${26+c*44}" y="${40+r*44}" width="44" height="44" fill="${i===k*5%21?"#ffe28a":"#e2f4f8"}" stroke="${INK}" stroke-width="2"/>`; } return s+["Na","Mg","Al","Si","P","S","Cl"].map((e,c)=>big(48+c*44,113,e,18)).join("")+["Li","Be","B","C","N","O","F"].map((e,c)=>big(48+c*44,69,e,18)).join("")+["K","Ca","Ga","Ge","As","Se","Br"].map((e,c)=>big(48+c*44,157,e,18)).join(""); }};
C["m-atoms#symgame"]={p:"Write the symbols of the elements.",
  say:"Co is cobalt, but CO is carbon monoxide, so capital letters matter. Write the symbol for each element with the first letter capitalized and the second letter lowercase.",
  art:t=>show(go(t,.3,.8),big(180,78,"Magnesium",34))+show(go(t,1.3,1.8),box(130,108,100,66,"#fff")+big(180,154,"?",38))};

C["m-bonds#break"]={p:"Find out whether breaking a bond absorbs or releases energy.",
  say:"Two magnets that are stuck together won’t come apart by themselves. Add energy to a hydrogen molecule until its bond breaks, and then let the atoms bond again. Keep track of the energy each time.",
  art:C["b-bonds#breaker"].art};
C["m-bonds#builder"]={p:"Bond atoms together, and decide whether you made only a molecule or also a compound.",
  say:"Hydrogen and oxygen can make water, and with one more oxygen atom they make hydrogen peroxide. Combine different atoms, and decide what kind of particle you made.",
  art:t=>{ const u=go(t,.6,2); return atom(180,112,34,"O")+atom(180-46-90*(1-u),112+32+20*(1-u),23,"H")+atom(180+46+90*(1-u),112+32+20*(1-u),23,"H"); }};
C["m-bonds#mcsort"]={p:"Decide whether each particle is a molecule of an element, a compound or a single atom.",
  say:"Oxygen gas is a molecule, but it isn’t a compound, because both of its atoms are oxygen. Look at the atoms in each particle before you sort it.",
  art:t=>show(go(t,.3,.7),atom(70,96,28,"O")+atom(112,96,28,"O"))+show(go(t,1,1.4),mol(206,86,[[0,0,"O",0,26],[-30,26,"H",[0,0],17],[30,26,"H",[0,0],17]]))+show(go(t,1.7,2.1),atom(308,96,28,"He"))+show(go(t,2.4,2.8),big(180,186,"Which one is a compound?",20))};
C["m-bonds#counter"]={p:"Count the atoms of each element in a formula.",
  say:"In Ca(OH)₂, the small 2 applies to everything inside the parentheses. Read each formula carefully, and count the atoms of every element in it.",
  art:t=>show(go(t,.3,.8),big(180,92,"C₆H₁₂O₆",52))+["C: ?","H: ?","O: ?"].map((w,i)=>show(go(t,1.2+i*.4,1.6+i*.4),big(90+i*90,162,w,26))).join("")};

C["m-changes#rxlab"]={p:"Predict whether a change is physical or chemical, and check it at the particle level.",
  say:"When water boils, the bubbles are still water. In other changes, the atoms rearrange and make something new. Make a prediction, and then compare the particles before and after.",
  art:t=>box(20,46,138,112,"#fff")+box(202,46,138,112,"#fff")+[[52,78],[112,96],[72,130]].map(q=>mol(q[0],q[1],[[0,0,"O",0,12],[-13,10,"H",[0,0],8],[13,10,"H",[0,0],8]])).join("")+`<path d="M164 102H194M186 94L196 102L186 110" fill="none" stroke="${INK}" stroke-width="3"/>`+show(go(t,1,1.5),big(271,122,"?",56))+big(89,188,"Before",19)+big(271,188,"After",19)};
C["m-changes#station"]={p:"Decide whether each change is a physical change or a chemical change from the evidence.",
  say:"You have samples and a set of tools, and you can cut, heat, burn or stir. After each one, look for evidence of a new substance, such as a gas, a new color or a change in temperature.",
  art:t=>{ const u=go(t,.8,2); return `<rect x="${f(82-u*14)}" y="56" width="66" height="96" fill="#fff" stroke="${INK}" stroke-width="2.5"/><rect x="${f(148+u*14)}" y="56" width="66" height="96" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M262 154Q240 122 262 96Q264 112 276 116Q282 92 270 70Q304 92 300 128Q300 146 288 154Z" fill="${HEAT}" stroke="${INK}" stroke-width="2.5"/>`+big(148,190,"Cut",19)+big(276,190,"Burn",19); }};
C["m-changes#sort"]={p:"Classify everyday changes as physical or chemical.",
  say:"Melting butter and burning toast both happen in the kitchen, but only one of them makes a new substance. Sort each change by whether something new is formed.",
  art:bins(["Physical","Chemical"],{fs:22})};
C["m-chemistry#sort"]={p:"Decide whether something is matter.",
  say:"Air is matter even though you can’t see it, because it has mass and takes up space. Use those two questions to sort each card.",
  art:bins(["Matter","Not matter"],{fs:22})};
C["m-chemistry#chain-lab"]={p:"Follow how energy changes form in a series of everyday events.",
  say:"The energy in your phone’s battery might have started as sunlight or natural gas. Choose something that uses energy, and follow the energy back and forth between its forms.",
  art:t=>["Chemical","Electrical","Light"].map((w,i)=>show(go(t,.3+i*.8,.8+i*.8),box(14+i*118,76,96,56,["#ffe9a8","#e2f4f8","#fff3df"][i])+big(62+i*118,110,w,17)+(i?arrow(12+i*118,104,0,20,20):""))).join("")};

C["m-classify#fes"]={p:"Compare a mixture of iron and sulfur with the compound iron sulfide.",
  say:"A magnet can pull iron out of a mixture of iron and sulfur. Test the mixture with the magnet, heat it, and then try the magnet again on the compound that forms.",
  art:t=>{ const u=go(t,.8,2.4), P=[[-52,8],[-30,16],[-8,6],[14,14],[36,8],[54,16],[-40,24],[2,24],[42,26]]; return `<path d="M96 176H264L250 194H110Z" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`+P.map((q,i)=>i%2?`<circle cx="${180+q[0]}" cy="${150+q[1]}" r="8" fill="#ffd200" stroke="${INK}" stroke-width="1.5"/>`:`<circle cx="${f(180+q[0]*(1-u*.35))}" cy="${f(150+q[1]-u*(78+q[1]*.6))}" r="8" fill="#8a929a" stroke="${INK}" stroke-width="1.5"/>`).join("")+`<path d="M134 22H226V62H198V44H162V62H134Z" fill="#c40000" stroke="${INK}" stroke-width="2.5"/><path d="M134 50H162V62H134ZM198 50H226V62H198Z" fill="#dfe5e9" stroke="${INK}" stroke-width="2.5"/>`; }};
C["m-classify#quiz"]={p:"Classify the matter shown in a particle diagram.",
  say:"In a particle diagram, look at what is touching and what is different. Use the key to decide whether each box shows an element, a compound or a mixture.",
  art:t=>box(24,34,146,134,"#fff")+[[62,66],[122,78],[76,128],[132,138]].map((q,i)=>i%2?atom(q[0],q[1],15,"O"):mol(q[0],q[1],[[-11,0,"H",0,12],[11,0,"H",0,12]])).join("")+show(go(t,.9,1.4),["Element?","Compound?","Mixture?"].map((w,i)=>big(266,70+i*42,w,21)).join(""))};
C["m-classify#maker"]={p:"Draw particle diagrams of elements, compounds and mixtures.",
  say:"Regents questions often ask you to draw particles in a box. Place atoms anywhere you like, and put two of them next to each other when you want them to bond.",
  art:t=>box(100,24,160,160,"#fff")+[[140,64,"O"],[166,64,"H"],[214,100,"O"],[240,100,"H"],[144,146,"O"],[170,146,"H"]].map((q,i)=>show(go(t,.3+i*.45,.6+i*.45),atom(q[0],q[1],14,q[2]))).join("")};
C["m-classify#mixer"]={p:"Build mixtures and look at them at the particle level.",
  say:"Salt water looks the same in every spoonful, but trail mix does not. Mix two ingredients, move the magnifying glass around, and check whether the particles are spread out evenly.",
  art:t=>{ const x=180+62*Math.sin(t*1.1); return `<path d="M84 74H276V184H84Z" fill="#cbe6f8"/><path d="M82 34V186H278V34" fill="none" stroke="${INK}" stroke-width="3"/>`+Array.from({length:16},(_,i)=>`<circle cx="${100+(i*53)%164}" cy="${92+(i*37)%82}" r="5" fill="${i%3?"#2E75D6":"#ffd200"}" stroke="${INK}" stroke-width="1.2"/>`).join("")+`<circle cx="${f(x)}" cy="118" r="34" fill="rgba(255,255,255,.35)" stroke="${INK}" stroke-width="5"/><path d="M${f(x+25)} 143L${f(x+52)} 172" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`; }};
C["m-classify#walker"]={p:"Use a flowchart to classify a sample of matter.",
  say:"A flowchart breaks a hard question into a few easy ones. Start at the top with your sample, answer each question, and follow the arrows until you find out what it is.",
  art:t=>show(go(t,.2,.6),box(110,16,140,40,"#ffe9a8")+big(180,42,"Matter",19))+show(go(t,.9,1.3),`<path d="M150 56L94 88M210 56L266 88" stroke="${INK}" stroke-width="3"/>`+box(24,88,140,40,"#e2f4f8")+big(94,114,"Pure substance",16)+box(196,88,140,40,"#e2f4f8")+big(266,114,"Mixture",18))+show(go(t,1.8,2.2),[54,134,226,306].map((x,i)=>`<path d="M${i<2?94:266} 128L${x} 158" stroke="${INK}" stroke-width="3"/>`+box(x-32,158,64,40,"#fff")+big(x,186,"?",22)).join(""))};
C["m-classify#sorter"]={p:"Classify samples as elements, compounds or mixtures.",
  say:"Aluminum foil, table salt and soda each belong in a different box. Think about what is in each sample and whether its parts are bonded together.",
  art:bins(["Element","Compound","Mixture"],{fs:18})};
["m-practice#g-cls"].forEach(k=>{ C[k]=Object.assign({},C["m-classify#sorter"],{say:"Drag the red ring over each sample to see its particles. Look at whether they are all the same and whether the atoms are bonded, and then classify the sample."}); });

C["m-density#explore"]={p:"Find out how the mass and volume of a sample are related to its density.",
  say:"A bowling ball and a beach ball can be about the same size, but only one of them floats. Change the mass and the volume of a sample, and see when it sinks and when it floats.",
  art:t=>[[8,"Low"],[24,"High"]].map((q,i)=>show(go(t,.3+i*.6,.8+i*.6),box(36+i*164,38,124,124,"#fff")+Array.from({length:q[0]},(_,k)=>{ const c=i?6:4, r=i?4:2; return `<circle cx="${f(36+i*164+124/c*(k%c+.5))}" cy="${f(38+124/r*(Math.floor(k/c)+.5))}" r="8" fill="#2E75D6" stroke="${INK}" stroke-width="1.5"/>`; }).join("")+big(98+i*164,192,q[1]+" density",18))).join("")};
C["m-density#dlab"]={p:"Measure the mass and volume of samples and calculate their densities.",
  say:"You can’t measure a rock’s volume with a ruler, but you can see how much water it pushes up. Find the mass of each sample on the balance and its volume in water, and then calculate the density.",
  art:t=>{ const u=go(t,.8,2.2), y=30+u*106, k=clamp((y-92)/40); return balance(20,140,"24.0 g")+cylinder(226,40,72,150,.5+.12*k,`<path d="M240 ${f(y+30)}L246 ${f(y+6)}L262 ${f(y)}L280 ${f(y+8)}L284 ${f(y+30)}Z" fill="#8a929a" stroke="${INK}" stroke-width="2.5"/>`); }};
C["m-density#calc"]={p:"Use the density equation to find density, mass or volume.",
  say:"One equation lets you find all three. Put the values you are given into D = m/V, and then solve for the one that is missing.",
  art:t=>show(go(t,.2,.7),math(142,86,"D =",44)+frac(222,72,"m","V"))+["27.0 g","10.0 cm³","? g/cm³"].map((g,i)=>show(go(t,1.1+i*.45,1.5+i*.45),box(18+i*112,144,100,42,"#e2f4f8")+big(68+i*112,171,g,17))).join("")};
C["m-density#calcpad"]={p:"Set up a density calculation and show your work.",
  say:"The Space Shuttle was covered with tiles so light that a large one weighed very little. Use the mass and volume of a piece of tile to find its density.",
  art:t=>{ let s=""; for(let r=0;r<3;r++) for(let c=0;c<5;c++) s+=show(go(t,.2+(r+c)*.2,.5+(r+c)*.2),`<rect x="${70+c*44}" y="${40+r*44}" width="42" height="42" fill="${INK}" stroke="#aeb8bf" stroke-width="2"/>`); return s; }};
C["m-density#detective"]={p:"Measure the density of an unknown metal, and use it to identify the metal.",
  say:"Aluminum and silver look a lot alike, but silver is almost four times as dense. Measure the mass and volume of the sample, calculate its density, and compare it with the densities of known metals.",
  art:t=>`<path d="M40 130L78 106H168L130 130ZM130 130L168 106V150L130 176ZM40 130H130V176H40Z" fill="#c9ced6" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`+big(100,80,"?",44)+cards(t,[[206,26,134,40,"Al  2.70 g/cm³","#fff",15],[206,74,134,40,"Fe  7.87 g/cm³","#fff",15],[206,122,134,40,"Ag  10.5 g/cm³","#fff",15]],{gap:.5})};
C["m-density#mystery"]={p:"Use melting and boiling points to identify an unknown substance.",
  say:"Many liquids are clear and look like water, but each one melts and boils at its own temperatures. Heat the unknown, record when its temperature stops changing, and compare those values with the table.",
  art:t=>axes("Time","Temperature")+curve(clamp((t-.3)/3.2))+show(go(t,3.2,3.6),big(114,132,"?",24)+big(240,78,"?",24))};
C["m-phases#particles"]={p:"Draw the particles of a solid, a liquid and a gas.",
  say:"Molecules stay the same size when a substance melts or boils. What changes is how close together they are. Place the particles in each box to show the phase.",
  art:t=>["Solid","Liquid","Gas"].map((w,i)=>show(go(t,.3+i*.6,.8+i*.6),box(18+i*116,46,92,92,"#fff")+big(64+i*116,170,w,18)+(i?"":solid(33,77,4,3,20.6,9.5,"#2E75D6",t,.4))+(i?big(64+i*116,104,"?",36):""))).join("")};
C["m-phases#thermo"]={p:"Connect the temperature of a gas to the motion of its particles.",
  say:"A thermometer measures how fast particles are moving on average. Change the temperature and compare what the thermometer shows with what the particles are doing.",
  art:t=>box(40,34,170,140,"#f3f9fd")+gas(41,35,168,138,8,t,{v:.7,r:9})+thermo(284,34,110,.5+.2*Math.sin(t))};
C["m-phases#forecast"]=C["t-phases#pquiz"];
C["m-phases#heat"]={p:"Watch the particles of a substance as it is heated through its phase changes.",
  say:"If you heat ice at a steady rate, its temperature does not go up at a steady rate. Watch the particles, the phase and the temperature together, and find where the temperature stops rising.",
  art:C["t-curves#hc"].art};
C["m-phases#sort"]=C["t-phases#sort"];
C["m-props#propsort"]={p:"Decide whether each property is physical or chemical.",
  say:"You can see that iron is gray without changing it, but you can only find out that it rusts by letting it rust. Sort each property by whether you need to make a new substance to observe it.",
  art:bins(["Physical","Chemical"],{fs:22})};
C["m-props#slicer"]={p:"Find out which properties change when the size of the sample changes.",
  say:"If you cut a gold bar in half, is each half still worth the same per gram? Record the properties of large and small samples of one substance, and see which ones stay the same.",
  art:t=>{ const u=go(t,.9,2)*22; return `<rect x="${f(70-u)}" y="70" width="110" height="70" fill="#f2c230" stroke="${INK}" stroke-width="3"/><rect x="${f(180+u)}" y="70" width="110" height="70" fill="#f2c230" stroke="${INK}" stroke-width="3"/><path d="M180 44V166" stroke="#c40000" stroke-width="3" stroke-dasharray="7 5"/>`+show(go(t,2.2,2.6),big(180,196,"What changed?",20)); }};

C["m-separate#lf"]={p:"Label the parts of a filtration setup.",
  say:"A coffee filter holds back the grounds and lets the coffee through. Filtration in the lab works the same way. Label each part of the setup, including where the sand and water end up.",
  art:t=>`<path d="M110 36H250L190 112V150H170V112Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M132 64H228L188 112H172Z" fill="#e8c98a"/><path d="M120 150V198H240V150" fill="none" stroke="${INK}" stroke-width="3"/><rect x="121.5" y="176" width="117" height="20.5" fill="#cbe6f8"/>`+[0,1].map(i=>{ const q=(t*.8+i*.5)%1; return `<ellipse cx="180" cy="${f(152+q*22)}" rx="4" ry="6" fill="#4f93c9"/>`; }).join("")+show(go(t,1,1.5),`<path d="M232 84H286M240 186H286" stroke="${INK}" stroke-width="2.5"/>`+big(302,92,"?",24)+big(302,194,"?",24))};
C["m-separate#ld"]={p:"Label the parts of a distillation setup.",
  say:"Distillation uses heat to turn one liquid into a gas and cold water to turn it back into a liquid. Label each part, and decide where the cooling water should go in and out.",
  art:t=>`<circle cx="92" cy="136" r="40" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M54 144A40 40 0 0 0 130 144Z" fill="#cbe6f8"/><path d="M82 98V52H102V98" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M102 60L262 124" stroke="${INK}" stroke-width="16"/><path d="M102 60L262 124" stroke="#fff" stroke-width="10"/><path d="M140 62L236 100L226 124L130 86Z" fill="#cbe6f8" stroke="${INK}" stroke-width="2.5"/><path d="M240 140V196H300V140" fill="none" stroke="${INK}" stroke-width="3"/><rect x="241.5" y="${f(194-8-go(t,.5,4)*20)}" width="57" height="${f(8+go(t,.5,4)*20)}" fill="#cbe6f8"/>`+(()=>{ const q=(t*.9)%1; return `<ellipse cx="264" cy="${f(132+q*36)}" rx="4" ry="6" fill="#4f93c9"/>`; })()+show(go(t,1,1.5),big(200,52,"?",26)+big(200,152,"?",26))};
C["m-separate#still"]={p:"Separate a mixture of liquids by distillation, using their different boiling points.",
  say:"Methanol boils at 65 °C and water boils at 100 °C. Heat a mixture of the two, watch the thermometer, and change the beaker at the right time to collect them separately.",
  art:C["m-separate#ld"].art};
C["m-separate#chrom"]={p:"Separate the colors in an ink mixture by chromatography.",
  say:"Black ink is often a mixture of several colors. Let a solvent climb up the paper and carry the ink with it, and find out which inks are mixtures and what is in them.",
  art:t=>{ const u=go(t,.5,4); return box(120,16,120,150,"#fff")+`<path d="M121.5 ${f(152-u*118)}H238.5V165H121.5Z" fill="#e3effb"/><path d="M122 144H238" stroke="#7a868d" stroke-width="2"/>`+[["#2E75D6",100],["#E00000",66],["#ffd200",34]].map(q=>`<ellipse cx="180" cy="${f(144-u*q[1])}" rx="12" ry="8" fill="${u<.08?INK:q[0]}"/>`).join("")+`<path d="M96 146V198H264V146" fill="none" stroke="${INK}" stroke-width="3"/><rect x="97.5" y="156" width="165" height="40.5" fill="#cbe6f8" opacity=".7"/>`; }};
C["m-separate#pick"]={p:"Choose the best way to separate each mixture.",
  say:"You would not use a magnet to get salt out of seawater. Think about how the parts of each mixture are different, such as their size or boiling point, and choose a method that uses that difference.",
  art:t=>cards(t,[[24,34,150,60,"Filtration","#e2f4f8",18],[186,34,150,60,"Distillation","#e2f4f8",18],[24,114,150,60,"Magnet","#e2f4f8",18],[186,114,150,60,"Chromatography","#e2f4f8",16]],{gap:.4})};
[["g-pd","m-classify#quiz"],["g-ac","m-bonds#counter"],["g-sep","m-separate#pick"]].forEach(q=>same("m-practice#"+q[0],q[1]));
C["m-practice#g-sep"]=Object.assign({},C["m-separate#pick"],{say:"Try different tools on each mixture and watch what happens. Think about how the parts are different, such as their size or boiling point, and find the method that works best."});
C["m-practice#g-pc"]={p:"Watch a change and decide whether it is physical or chemical.",say:"Watch each change closely, and play it again if you need to. Then decide whether a new substance was formed.",art:C["m-changes#sort"].art};
C["m-practice#g-ph"]={p:"Name each phase change, and decide whether it absorbs or releases energy.",say:"Dry ice turns straight into a gas without melting first, and that change has its own name. Name the phase change you see, and then decide which way the energy is going.",art:C["t-phases#explore"].art};
C["m-practice#g-d"]={p:"Calculate the density of a sample, and use it to identify the metal.",say:"You are given the mass and volume of each sample. Calculate its density, and then find the metal that has the same density.",art:C["m-density#detective"].art};
C["m-practice#a-ccc"]=Object.assign({},C["practice#a-ccc"],{say:"Each question describes a real situation and gives you data about it. Use the data and what you know about matter to explain what is happening."});
C["s-practice#a-ccc"]=Object.assign({},C["practice#a-ccc"],{p:"Use data to answer questions about real situations.",say:"Each question describes a real situation. Use the data and what you know about moles and reactions to explain what is happening."});
/* ---- Units 3 to 5 ---- */
const ptab=(x,y,s,col)=>{ let o=""; for(let r=1;r<8;r++) for(let c=1;c<19;c++){ if(r===1?(c>1&&c<18):r<4?(c>2&&c<13):false) continue; o+=`<rect x="${f(x+(c-1)*s)}" y="${f(y+(r-1)*s)}" width="${s}" height="${s}" fill="${col(r,c)||"#fff"}" stroke="${INK}" stroke-width="1.2"/>`; } return o; };
/* three element tiles with an empty box or a sign between them */
const tiles=(L,q)=>t=>L.map((s,i)=>show(go(t,.3+i*.5,.8+i*.5),box(38+i*102,54,80,80,"#e2f4f8")+big(78+i*102,107,s,34))).join("")+show(go(t,1.9,2.4),big(180,182,q,22));
const el=(x,y)=>`<circle cx="${f(x)}" cy="${f(y)}" r="5" fill="#ffd200" stroke="${INK}" stroke-width="1.5"/>`;
/* a symbol with dots: sides 0 top, 1 right, 2 bottom, 3 left */
const lew=(x,y,s,d,fs=44)=>big(x,y+fs*.36,s,fs)+d.map((n,i)=>{ const w=fs*.42+s.length*fs*.18, v=i%2?w:fs*.62, X=[0,1,0,-1][i]*v, Y=[-1,0,1,0][i]*v, a=i%2?0:7, b=i%2?7:0; return n===0?"":n===1?`<circle cx="${f(x+X)}" cy="${f(y+Y)}" r="4" fill="${INK}"/>`:`<circle cx="${f(x+X-a)}" cy="${f(y+Y-b)}" r="4" fill="${INK}"/><circle cx="${f(x+X+a)}" cy="${f(y+Y+b)}" r="4" fill="${INK}"/>`; }).join("");
const ball2=(x,y,r,c,s,fs)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="2"/>`+(s?words(x,y+(fs||r)*.36,s,{fs:fs||r,math:false}):"");
const layers=(t,far,ion)=>{ const u=go(t,.8,2.4)*far; let s=""; for(let r=0;r<4;r++) for(let c=0;c<6;c++){ const e=(r+c)%2, x=88+c*34+(r<2?u:0), y=50+r*34; s+=ion?ball2(x,y,16,e?"#bfe3f5":"#f6c3cc",e?"−":"+",20):ball2(x,y,16,"#c9ced6","+",18); } return s+`<path d="M22 67H58M48 57L60 67L48 77" fill="none" stroke="#00853b" stroke-width="5"/>`; };
const eq=(s,fs=26,y=70)=>big(180,y,s,fs);
const water=(x,y,k=1)=>mol(x,y,[[0,0,"O",0,20*k],[-22*k,17*k,"H",[0,0],13*k],[22*k,17*k,"H",[0,0],13*k]]);
const fire=(x,y,k=1)=>`<path transform="translate(${x} ${y}) scale(${k})" d="M0 0Q-22 -32 0 -58Q2 -42 14 -38Q20 -62 8 -84Q42 -62 38 -26Q38 -8 26 0Z" fill="${HEAT}" stroke="${INK}" stroke-width="2.5"/>`;

C["p-building#predict"]={p:"Arrange the elements the way Mendeleev did, and predict the missing ones.",
  say:"In 1869, Mendeleev left empty spaces in his table for elements that nobody had discovered yet. Put the cards in order of atomic mass, keep similar elements in the same column, and predict what belongs in the gaps.",
  art:t=>[["Al","27"],["Si","28"],["P","31"],["?","?"],["?","?"],["As","75"]].map((e,i)=>show(go(t,.3+i*.35,.7+i*.35),box(54+(i%3)*88,24+(i>2?88:0),80,80,e[0]==="?"?"#ffe28a":"#fff")+big(94+(i%3)*88,68+(i>2?88:0),e[0],30)+(e[0]==="?"?"":big(94+(i%3)*88,94+(i>2?88:0),e[1],16)))).join("")};
const PTL=(p,say,hl)=>({p,say,art:t=>{ const k=Math.floor(t*1.4); return ptab(18,46,18,(r,c)=>hl(r,c,k)); }});
C["p-building#explore"]=PTL("Look up the Bohr model and the particles of any element.","Every element on the table has one more proton than the element before it. Click through a few elements in order, and compare their Bohr models and their numbers of particles.",(r,c,k)=>{ const n=k%8; return r===3&&c===(n<2?n+1:n+11)?"#ffe28a":"#e2f4f8"; });
C["p-organize#explore"]=PTL("Compare the electron arrangements of elements in the same group and in the same period.","Lithium, sodium and potassium all react with water, and they are all in the same column. Click elements in one column and then in one row, and look for what their electron arrangements have in common.",(r,c,k)=>k%6<3?(c===1&&r>1?"#ffe28a":"#e2f4f8"):(r===3?"#ffe28a":"#e2f4f8"));
C["p-metals#explore"]=PTL("Find the type, phase and family of any element.","Most of the elements are metals, but almost all of your body is made of nonmetals. Click elements on both sides of the staircase line, and see how their types change.",(r,c,k)=>["#e2f4f8","#ffe28a"][(r*5+c*3+k*7)%23===0?1:0]);
C["p-families#explore"]=PTL("Look up the family of any element.","A family is a group of elements with similar properties, such as the noble gases. Click elements around the table and see which family each one belongs to.",(r,c,k)=>({1:r>1&&"#f6c3cc",2:"#ffe0b0",17:"#cfe9b8",18:"#d9ccf3"})[c]||((c>2&&c<13)?"#dfe5e9":"#fff"));
const SHADE=(r,c,up)=>`hsl(190 60% ${f(94-up*46)}%)`;
C["p-radius#explore"]=PTL("Look up the atomic radius of any element.","You don’t have to guess how large an atom is, because its radius has been measured. Click different elements and compare their atomic radii.",(r,c)=>SHADE(r,c,((r-1)/6+(18-c)/17)/2));
C["p-ionization#explore"]=PTL("Look up the first ionization energy of any element.","Table S in your Reference Tables lists the first ionization energy of most elements. Click elements on the table and compare their values.",(r,c)=>SHADE(r,c,((7-r)/6+(c-1)/17)/2));
C["p-electroneg#explore"]=PTL("Look up the electronegativity of any element.","Fluorine has an electronegativity of 4.0, the highest of any element. Click other elements, and see how their values change as you move away from fluorine.",(r,c)=>c===18?"#fff":SHADE(r,c,((7-r)/6+(c-1)/16)/2));
C["p-organize#octet"]={p:"Decide how many electrons an atom loses or gains to have a full outer shell.",
  say:"Sodium has 1 valence electron, so losing 1 is much easier than gaining 7. Use the group number to find the valence electrons of each atom, and decide what it will do.",
  art:t=>show(go(t,.2,.7),lew(110,96,"Na",[0,1,0,0]))+show(go(t,.8,1.3),lew(250,96,"Cl",[2,2,2,1]))+show(go(t,1.8,2.3),big(110,178,"Lose or gain?",19)+big(250,178,"Lose or gain?",19))};
C["p-metals#propsort"]={p:"Connect each property to the region of the periodic table that it describes.",
  say:"Copper bends and carries electricity, and sulfur breaks and doesn’t. Read each property, and click an element in the part of the table that has it.",
  art:t=>["Shiny?","Brittle?","Malleable?"].map((w,i)=>show(go(t,.3+i*.5,.8+i*.5),big(68+i*112,30,w,19))).join("")+ptab(27,50,17,(r,c)=>"#e2f4f8")};
C["p-metals#classify"]={p:"Classify elements as metals, nonmetals or metalloids from their locations.",
  say:"You can tell whether an element is a metal without memorizing it. Find the element on the table, and check which side of the staircase line it is on.",
  art:t=>ptab(18,34,18,()=>"#fff")+show(go(t,.5,1.4),`<path d="M234 52V70H252V88H270V106H288V124H306V142" fill="none" stroke="#c40000" stroke-width="5"/>`)+show(go(t,1.5,2),big(100,196,"Metal?",19)+big(270,196,"Nonmetal?",19))};
C["p-metals#phase"]={p:"Classify elements as solids, liquids or gases at STP.",
  say:"Most elements are solids at STP. Only two of them are liquids, and one of those was used in old thermometers. Decide the phase of each element.",
  art:t=>phase("s",18,54,t)+phase("l",134,54,t)+phase("g",250,54,t)+["Solid","Liquid","Gas"].map((w,i)=>big(64+i*116,178,w,18)).join("")};
C["p-families#famgame"]={p:"Name the family of an element from its position on the periodic table.",
  say:"The halogens are always in Group 17, no matter which row you look at. Find the highlighted element, and use its column to name its family.",
  art:t=>{ const F=[[3,1],[4,2],[4,7],[4,17],[3,18]], q=F[Math.floor(t)%5]; return ptab(18,40,18,(r,c)=>r===q[0]&&c===q[1]?"#ffe28a":"#fff")+big(180,196,"Which family?",20); }};
C["p-families#match"]={p:"Match each family to a description of it.",
  say:"Neon is used in signs because it does not react easily, and that is true for its whole family. Match each family with the description that fits it.",
  art:t=>cards(t,[[20,26,150,42,"Alkali metals","#e2f4f8",18],[20,86,150,42,"Halogens","#e2f4f8",18],[20,146,150,42,"Noble gases","#e2f4f8",18],[196,26,144,42,"Unreactive","#fff",18],[196,86,144,42,"1 valence e⁻","#fff",18],[196,146,144,42,"7 valence e⁻","#fff",18]],{gap:.3})};
const PER=(a,b)=>t=>{ const k=Math.floor(t/1.3)%2; return bohr(10,26,160,{p:a[0],n:a[0]+1,shells:a[1]})+arrow(200,106,0,30,24)+show(go(t,.9,1.5),bohr(200,26,160,{p:b[0],n:b[0]+1,shells:b[1]})); };
const ACR=PER([3,[2,1]],[7,[2,5]]), DWN=PER([3,[2,1]],[11,[2,8,1]]);
const PULLA="Lithium and nitrogen have the same number of energy levels, but nitrogen has four more protons.", PULLD="Lithium and sodium both have 1 valence electron, but sodium’s is in the third energy level instead of the second.";
C["p-forces#pull"]={p:"Compare the pull of the nucleus on the valence electrons across a period.",say:PULLA+" Add protons and electrons to move across the period, and watch what happens to the pull on the valence electrons.",art:ACR};
C["p-forces#pull2"]={p:"Compare the pull of the nucleus on the valence electrons down a group.",say:PULLD+" Add energy levels to move down the group, and compare how far away the valence electrons are.",art:DWN};
C["p-radius#across"]={p:"Find out how adding protons across a period changes the size of an atom.",say:"You might expect an atom to get larger when you add more protons, neutrons and electrons to it. Move across a period one element at a time, and check whether that is true.",art:ACR};
C["p-radius#down"]={p:"Find out how adding energy levels down a group changes the size of an atom.",say:PULLD+" Move down the group one element at a time, and measure how the size of the atom changes.",art:DWN};
C["p-ionization#sim"]={p:"Find out how ionization energy changes across a period.",say:PULLA+" Move across the period, and see how that changes the energy needed to remove an electron.",art:ACR};
C["p-ionization#sim-g"]={p:"Find out how ionization energy changes down a group.",say:PULLD+" Move down the group, and see how that changes the energy needed to remove the electron.",art:DWN};
C["p-electroneg#sim"]={p:"Find out how electronegativity changes across a period.",say:PULLA+" Move across the period, and see how that changes the atom’s attraction for the electrons in a bond.",art:ACR};
C["p-electroneg#sim-g"]={p:"Find out how electronegativity changes down a group.",say:"In a larger atom, the electrons in a bond are farther from the nucleus. Move down a group, and see how that changes the atom’s attraction for those electrons.",art:DWN};
const GR=(lab,V)=>t=>{ const n=Math.min(V.length,1+Math.floor(t*4)), X=i=>70+i*14.5, Y=v=>168-v*1.3; return XY("Atomic number",lab)+`<path d="${V.slice(0,n).map((v,i)=>(i?"L":"M")+f(X(i))+" "+f(Y(v))).join("")}" fill="none" stroke="#2E75D6" stroke-width="2.5"/>`+V.slice(0,n).map((v,i)=>`<circle cx="${f(X(i))}" cy="${f(Y(v))}" r="4.5" fill="#2E75D6" stroke="${INK}" stroke-width="1.5"/>`).join(""); };
C["p-radius#graph"]={p:"Find the pattern in a graph of atomic radius and atomic number.",say:"“Periodic” means that something repeats. Look at how the atomic radius changes from one element to the next, and find the point where the pattern starts over.",art:GR("Atomic radius",[62,43,37,33,31,29,27,28,75,66,60,55,52,50,48,49,94])};
C["p-ionization#graph"]={p:"Find the pattern in a graph of ionization energy and atomic number.",say:"“Periodic” means that something repeats. Look at how the first ionization energy changes from one element to the next, and find where the high points and low points are.",art:GR("Ionization energy",[22,38,34,46,60,56,72,90,21,32,25,34,44,43,54,66,18])};
C["p-electroneg#graph"]={p:"Find the pattern in a graph of electronegativity and atomic number.",say:"“Periodic” means that something repeats. Look at how the electronegativity changes across each period, and compare the same groups in different periods.",art:t=>{ const V=[25,39,50,64,76,85,100,23,33,40,48,55,65,79], n=Math.min(14,1+Math.floor(t*4)); return XY("Atomic number","Electronegativity")+V.slice(0,n).map((v,i)=>`<circle cx="${f(74+i*17+(i>6?12:0))}" cy="${f(168-v*1.3)}" r="5" fill="#2E75D6" stroke="${INK}" stroke-width="1.5"/>`).join(""); }};
C["p-radius#order"]={p:"Put elements in order of atomic radius.",say:"You can put atoms in order of size without looking up a single number. Find the elements on the periodic table, and use the trends across a period and down a group.",art:tiles(["K","Na","Li"],"Smallest to largest?")};
C["p-ionization#order"]={p:"Put elements in order of ionization energy.",say:"Francium and fluorine are at opposite corners of the table, and their ionization energies are very different. Use the trends to put each set of elements in order from lowest to highest.",art:tiles(["F","O","N"],"Lowest to highest?")};
C["p-electroneg#order"]={p:"Put elements in order of electronegativity.",say:"Elements that are closer to fluorine usually have a stronger attraction for electrons in a bond. Use the trends to put each set of elements in order from weakest to strongest.",art:tiles(["F","Br","Cl"],"Weakest to strongest?")};
C["p-practice#g-order"]={p:"Put elements in order using the trends on the periodic table.",say:"Check which property you are being asked about first, because some trends go in opposite directions. Then find the elements on the table and put them in order.",art:tiles(["K","Ca","Br"],"What order?")};
C["p-ionization#ionize"]={p:"Remove electrons from atoms and compare the energy needed.",
  say:"The nucleus attracts its electrons, so it takes energy to pull one away. Remove electrons from an atom one at a time, and compare the energy needed for each one.",
  art:t=>{ const u=go(t,1.4,3); return bohr(16,10,196,{p:11,n:12,shells:t>1.4?[2,8]:[2,8,1]})+(t>1.4?el(212+u*90,108-u*30):"")+show(go(t,.5,1),arrow(228,158,215,44,24)+big(300,206,"Energy",18)); }};
C["p-ionic#iongame"]={p:"Add or remove electrons to form ions, and compare the size of each ion with its atom.",
  say:"An atom and its ion have the same nucleus, but they can be very different in size. Remove electrons from the metals, add electrons to the nonmetals, and compare each ion with the atom it came from.",
  art:t=>bohr(12,22,164,{p:11,n:12,shells:[2,8,1]})+arrow(204,104,0,28,22)+show(go(t,1,1.5),`<circle cx="276" cy="104" r="60" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-dasharray="8 6"/>`+big(276,116,"Na⁺ ?",30))};
C["p-electroneg#tug"]=C["b-bondpol#tug"]={p:"Compare the electronegativities of two bonded atoms, and decide where the shared electrons spend more time.",
  say:"In a tug of war, the rope moves toward the stronger side. Two bonded atoms can also attract the same electrons by different amounts. Choose two elements, and see where the shared electrons spend most of their time.",
  art:t=>{ const u=.5+.42*Math.sin(t*1.3); return `<ellipse cx="180" cy="104" rx="128" ry="62" fill="#d8ecfb" stroke="#4f93c9" stroke-width="2"/>`+atom(106,104,34,"H")+atom(254,104,34,"F")+el(162+u*36,97)+el(162+u*36,111)+big(180,200,"Where are the electrons?",19); }};
[["g-fam","p-families#famgame"],["g-mn","p-metals#classify"],["g-ph","p-metals#phase"],["g-ion","p-ionic#iongame"]].forEach(q=>same("p-practice#"+q[0],q[1]));
const VOC=(U,L)=>({p:`Match the vocabulary words from ${U} to their definitions.`,say:"Some of these words sound alike but mean very different things. Read each definition, and match it with the correct word.",art:t=>cards(t,L.flatMap((w,i)=>[[20,26+i*60,150,42,w,"#e2f4f8",17],[190,26+i*60,150,42,"","#fff",17]]),{gap:.3})+L.map((w,i)=>show(go(t,.6+i*.6,1+i*.6),`<path d="M204 ${41+i*60}H326M204 ${53+i*60}H290" stroke="#7a868d" stroke-width="3.5"/>`)).join("")});
C["p-practice#g-vocab"]=VOC("this unit",["Period","Group","Valence electron"]);
C["b-practice#g-vocab"]=VOC("this unit",["Polar","Dipole","Lattice"]);
["p","b","r"].forEach((k,i)=>{ C[k+"-practice#a-ccc"]=Object.assign({},C["practice#a-ccc"],{say:"Each question describes a real situation and gives you data about it. Use the data and what you know about "+["the periodic table","bonding","chemical reactions"][i]+" to explain what is happening."}); C[k+"-practice#g-reg"]=Object.assign({},C["practice#g-reg"],{p:"Answer Regents questions about "+["the periodic table","bonding","chemical reactions"][i]+"."}); });

C["b-bondpol#classify"]={p:"Use electronegativity to classify a bond as nonpolar covalent, polar covalent or ionic.",
  say:"The difference between two electronegativities tells you how unevenly the electrons are shared. Subtract the values for each pair of atoms, and find the answer on the scale.",
  art:t=>show(go(t,.2,.7),big(180,60,"3.2 − 2.2 = ?",32))+show(go(t,1.2,1.7),["#e2f4f8","#fff3df","#f6c3cc"].map((c,i)=>box(24+[0,60,190][i],96,[60,130,122][i],34,c)).join("")+big(54,156,"Nonpolar",15)+big(149,156,"Polar",15)+big(275,156,"Ionic",15))};
C["b-bondpol#draw-delta"]={p:"Draw a molecule and label the partial charge on each atom.",
  say:"In HCl, one end of the molecule is slightly negative and the other end is slightly positive. Compare the electronegativities, and label each atom with δ+ or δ−.",
  art:t=>`<path d="M130 116H230" stroke="${INK}" stroke-width="6"/>`+atom(118,116,30,"H")+atom(242,116,42,"Cl")+show(go(t,.9,1.4),big(118,60,"δ ?",30)+big(242,54,"δ ?",30))};
C["b-compare#plab"]={p:"Use lab tests to identify the type of a solid.",
  say:"Salt, quartz and wax are all solids, but they don’t act the same way when you hit them or heat them. Test each sample, compare the results, and then use the same tests to identify a mystery solid.",
  art:t=>{ const a=-34*Math.abs(Math.sin(t*2)); return `<path d="M54 156L70 118H130L146 156Z" fill="#eef3f6" stroke="${INK}" stroke-width="2.5"/>`+`<g transform="rotate(${f(a)} 190 96)"><rect x="110" y="88" width="90" height="12" fill="#b9854f" stroke="${INK}" stroke-width="2"/><rect x="86" y="72" width="30" height="44" fill="#7a868d" stroke="${INK}" stroke-width="2.5"/></g>`+fire(268,158,.9)+big(100,190,"Brittle?",19)+big(282,190,"Melts easily?",19); }};
C["b-compare#materials"]={p:"Use property data to choose the best material for a design.",
  say:"Pots are made of metal, but their handles usually aren’t. Read what each design needs, and choose the material with properties that meet every requirement.",
  art:t=>`<path d="M60 82H210V132Q210 156 186 156H84Q60 156 60 132Z" fill="#c9ced6" stroke="${INK}" stroke-width="3"/><rect x="210" y="90" width="112" height="18" rx="6" fill="${INK}"/>`+show(go(t,.6,1.1),big(135,126,"Metal",20))+show(go(t,1.4,1.9),big(268,144,"Metal?",20))};
C["b-covalent#share"]={p:"Draw covalent bonds by sharing electrons until each atom has a full outer shell.",
  say:"Two chlorine atoms each have 7 valence electrons, and each one needs 1 more. Move the atoms together so that they share electrons, and then redraw each shared pair as a line.",
  art:t=>{ const g=70-go(t,.7,2)*36; return lew(180-g,104,"Cl",[2,1,2,2],50)+lew(180+g,104,"Cl",[2,2,2,1],50); }};
C["b-covalent#nbonds"]={p:"Predict how many covalent bonds a nonmetal atom forms.",
  say:"Oxygen needs 2 more electrons to fill its outer shell, and it usually forms 2 bonds. Draw the dot diagram for each nonmetal, and use it to predict the number of bonds.",
  art:t=>show(go(t,.2,.7),lew(112,104,"N",[2,1,1,1],64))+show(go(t,1.1,1.6),big(262,112,"? bonds",30))};
const bondsN=(x,y,n,g)=>Array.from({length:n},(_,i)=>`<path d="M${x-g} ${y+(i-(n-1)/2)*10}H${x+g}" stroke="${INK}" stroke-width="4"/>`).join("")+atom(x-g,y,20,"C")+atom(x+g,y,20,"C");
C["b-covalent#ble"]={p:"Find out how the length of a covalent bond is related to its strength.",
  say:"Two carbon atoms can share 2, 4 or 6 electrons. Compare a single, double and triple bond, and record how long each one is and how much energy it takes to break.",
  art:t=>[1,2,3].map((n,i)=>show(go(t,.3+i*.6,.8+i*.6),bondsN(116,46+i*58,n,46)+big(264,53+i*58,["Single","Double","Triple"][i],20))).join("")};
C["b-covname#cname"]={p:"Use prefixes to name covalent compounds and write their formulas.",
  say:"Carbon monoxide has one oxygen atom, and carbon dioxide has two. The prefix tells you how many atoms there are. Use the prefix table to change formulas into names and names into formulas.",
  art:t=>cards(t,[[44,34,120,60,"CO","#e2f4f8",28],[196,34,120,60,"CO₂","#e2f4f8",28]],{gap:.5})+show(go(t,1.6,2.1),big(104,146,"__oxide",24)+big(256,146,"__oxide",24))};
C["b-covname#which"]={p:"Decide which naming rules a compound follows.",
  say:"N₂O₄ needs prefixes in its name, but Na₂O doesn’t. Look for a metal in each formula, and choose the ionic rules or the covalent rules.",
  art:bins(["Ionic rules","Covalent rules"],{fs:19})};
C["b-geometry#octets"]={p:"Draw molecules that don’t follow the octet rule.",
  say:"Boron is often stable with only 6 electrons around it, and sulfur can have 12. Count the valence electrons, place them, and check how many the central atom has.",
  art:t=>{ const F6=[[0,-1],[.87,-.5],[.87,.5],[0,1],[-.87,.5],[-.87,-.5]]; return F6.map((q,i)=>show(go(t,.3+i*.3,.6+i*.3),`<path d="M${f(180+q[0]*24)} ${f(108+q[1]*24)}L${f(180+q[0]*56)} ${f(108+q[1]*56)}" stroke="${INK}" stroke-width="4"/>`+big(180+q[0]*76,117+q[1]*76,"F",28))).join("")+big(180,120,"S",34); }};
C["b-geometry#repel"]={p:"Find out why electron pairs spread out around an atom.",
  say:"If you tie several balloons together, they push each other into a shape. Electron pairs also push each other apart. Try to hold them close together, and see where they end up.",
  art:t=>{ const u=go(t,.8,2.4); return [-90,-90+40+u*80,-90-40-u*80].map(a=>{ const r=a*Math.PI/180, x=180+Math.cos(r)*68, y=118+Math.sin(r)*68; return `<path d="M180 118L${f(x)} ${f(y)}" stroke="#7a868d" stroke-width="9"/>`+atom(x,y,20,"F"); }).join("")+atom(180,118,25,"B"); }};
C["b-geometry#vsepr"]={p:"Predict the shape of a molecule from the bonds and lone pairs around its central atom.",
  say:"Carbon dioxide and water both have three atoms, but one molecule is straight and the other is bent. Change the number of atoms and lone pairs, and turn the model to see its shape from every side.",
  art:t=>show(go(t,.3,.8),mol(96,98,[[0,0,"C",0,24],[-50,0,"O",[0,0],20],[50,0,"O",[0,0],20]])+big(96,170,"Straight",19))+show(go(t,1.1,1.6),water(268,88,1.25)+big(268,170,"Bent",19))};
C["b-geometry#shape"]={p:"Name the shape of a molecule from its Lewis structure.",
  say:"A Lewis structure is flat on the page, but the molecule usually isn’t flat. Count the atoms and the lone pairs around the central atom, and use both numbers to name the shape.",
  art:t=>big(180,112,"N",42)+`<path d="M150 98H112M210 98H248M180 122V152" stroke="${INK}" stroke-width="4"/><circle cx="173" cy="62" r="4.5" fill="${INK}"/><circle cx="187" cy="62" r="4.5" fill="${INK}"/>`+big(94,111,"H",36)+big(266,111,"H",36)+big(180,186,"H",36)+show(go(t,1,1.5),big(306,186,"Shape?",22))};
C["b-imf#name"]={p:"Identify the strongest attraction between the particles of a substance.",
  say:"Water, table salt and gasoline are held together in different ways. Zoom in on each substance, look at its particles, and name the strongest attraction between them.",
  art:t=>water(100,82,1.2)+water(246,122,1.2)+show(go(t,.8,1.3),`<path d="M131 103L219 120" stroke="#c40000" stroke-width="4" stroke-dasharray="3 8" stroke-linecap="round"/>`+big(178,186,"Which attraction?",21))};
C["b-imf#rank"]={p:"Put the intermolecular forces in order of strength.",
  say:"All four of these forces can hold particles next to each other, but some are much stronger than others. Put them in order, with the strongest one first.",
  art:t=>cards(t,[[20,40,154,48,"Dipole–dipole","#e2f4f8",17],[186,40,154,48,"Hydrogen bonding","#e2f4f8",15.5],[20,108,154,48,"London dispersion","#e2f4f8",15.5],[186,108,154,48,"Ion–dipole","#e2f4f8",17]],{gap:.4})};
C["b-imf#orient"]={p:"Turn water molecules so that the correct end faces an ion.",
  say:"When salt dissolves, water molecules surround each ion. Look at the charge on the ion and the partial charges in water, and turn each molecule so that opposite charges face each other.",
  art:t=>{ const a=t*70; return `<g>${atom(180,108,28,"Na")}<circle cx="203" cy="85" r="11" fill="#fff" stroke="${INK}" stroke-width="1.6"/>${big(203,90,"+",15)}</g>`+[[74,108],[286,108]].map((q,i)=>`<g transform="rotate(${f(i?-a:a)} ${q[0]} ${q[1]})">${water(q[0],q[1]-6,1)}</g>`).join(""); }};
C["b-imf#draw-imf"]={p:"Draw two molecules and show the attraction between them.",
  say:"The slightly positive end of one HCl molecule is attracted to the slightly negative end of another. Draw two molecules, label the partial charges, and use a dotted line for the attraction.",
  art:t=>[[64,1],[250,1]].map((q,i)=>show(go(t,.3+i*.6,.8+i*.6),mol(q[0]-8,104,[[0,0,"H",0,18],[52,0,"Cl",[0,0],27]]))).join("")+show(go(t,1.6,2.1),`<path d="M142 104H218" stroke="#c40000" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/>`)};
C["b-imfprops#pl"]={p:"See how the potential energy changes when molecules are pulled apart.",
  say:"It takes energy to separate two objects that attract each other, such as two magnets. Pull one molecule away from the other, and watch the blocks of potential energy as the distance changes.",
  art:t=>{ const g=go(t,.8,3)*96; return water(82,104,1.15)+water(158+g,104,1.15)+`<path d="M${f(138+g)} 172H${f(178+g)}M${f(168+g)} 162L${f(180+g)} 172L${f(168+g)} 182" fill="none" stroke="#00853b" stroke-width="5"/>`; }};
C["b-imfprops#boil"]={p:"Find out how intermolecular forces affect boiling point.",
  say:"Butane boils below room temperature, but water has to be heated to 100 °C. Compare the molecules first and predict which liquid will boil first, and then heat them to check.",
  art:t=>[60,180,300].map((x,i)=>cup3(x,100,[.7,.4,.12][i],t)+fire(x-10,190,.32)).join("")};
const cup3=(x,y,b,t)=>`<rect x="${x-36}" y="${y-28}" width="72" height="70" fill="#cbe6f8"/>`+[0,1,2,3,4,5].map(i=>{ const q=(t*.6+i/6)%1; return i/6<b+.05?`<circle cx="${f(x-24+(i*37)%50)}" cy="${f(y+36-q*58)}" r="4.5" fill="#fff" stroke="${INK}" stroke-width="1.2"/>`:""; }).join("")+`<path d="M${x-36} ${y-58}V${y+42}H${x+36}V${y-58}" fill="none" stroke="${INK}" stroke-width="3"/>`;
C["b-imfprops#penny"]={p:"Find out how intermolecular forces affect the number of drops that fit on a penny.",
  say:"A penny can hold a surprising number of water drops before any of it spills. Make a prediction, add drops of each liquid, and compare how well their molecules hold on to each other.",
  art:t=>{ const u=Math.min(1,t/3.5), h=8+u*28, q=(t*1.2)%1; return `<path d="M94 144A86 ${f(h)} 0 0 1 266 144Z" fill="#9fd0f2" stroke="#4f93c9" stroke-width="2.5"/><path d="M84 144H276V158H84Z" fill="#c8753d" stroke="${INK}" stroke-width="2.5"/><ellipse cx="180" cy="${f(26+q*(110-h))}" rx="7" ry="10" fill="#4f93c9"/>`; }};
C["b-imfprops#visc"]={p:"Compare how quickly liquids with different intermolecular forces flow.",
  say:"Water pours quickly and honey pours slowly. Drop a marble into three liquids at the same time, see which one slows it down the most, and look at the molecules to find out why.",
  art:t=>[1.5,.7,.25].map((v,i)=>{ const x=66+i*114; return `<rect x="${x-26}" y="48" width="52" height="126" fill="${["#e3f2fb","#cbe6f8","#ffe28a"][i]}"/><path d="M${x-26} 30V174H${x+26}V30" fill="none" stroke="${INK}" stroke-width="3"/><circle cx="${x}" cy="${f(Math.min(161,56+Math.max(0,t-.5)*v*60))}" r="11" fill="#7048e8" stroke="${INK}" stroke-width="2"/>`; }).join("")};
C["b-imfprops#dissolve"]={p:"Predict whether one substance will dissolve in another.",
  say:"Water won’t wash grease off your hands very well without soap. Look at the particles of each pair, decide whether they are polar or nonpolar, and predict whether they will mix.",
  art:t=>`<rect x="91.5" y="96" width="177" height="86.5" fill="#9fd0f2"/><rect x="91.5" y="60" width="177" height="36" fill="#ffe28a"/><path d="M90 30V184H270V30" fill="none" stroke="${INK}" stroke-width="3"/>`+big(180,86,"Oil",20)+big(180,146,"Water",20)+show(go(t,.9,1.4),big(312,108,"Mix?",22))};
C["b-ionic#drawer"]={p:"Draw the Lewis structure of an ionic compound.",
  say:"In table salt, each sodium atom gives an electron to a chlorine atom. Place the valence electrons, use arrows to transfer them, and redraw the ions with brackets and charges.",
  art:t=>{ const u=go(t,.9,2.2); return lew(104,112,"Na",[0,0,0,0],50)+lew(250,112,"Cl",[2,2,2,0],50)+`<circle cx="${f(145+u*60)}" cy="${f(112-Math.sin(u*Math.PI)*46)}" r="4.5" fill="#c40000"/><circle cx="207" cy="${f(112-0)}" r="4" fill="${INK}" opacity="0"/>`+`<path d="M146 98Q174 48 202 98" fill="none" stroke="#c40000" stroke-width="2.5" stroke-dasharray="5 5"/>`; }};
const piece=(x,y,s,n,c,plus)=>`<rect x="${x}" y="${y}" width="${n*52}" height="54" rx="3" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`+big(x+n*26,y+36,s,24);
C["b-ionname#snap"]={p:"Use the charges of ions to write the formula of an ionic compound.",
  say:"A magnesium ion has a charge of 2+, and a chloride ion has a charge of 1−, so they can’t combine one to one. Fit the ion pieces together until the charges cancel, and write the formula.",
  art:t=>{ const a=go(t,.5,1.2), b=go(t,1.4,2.1); return piece(128,46,"Mg²⁺",2,"#f6c3cc")+`<g transform="translate(${f(-90*(1-a))} ${f(40*(1-a))})">${piece(128,102,"Cl⁻",1,"#bfe3f5")}</g><g transform="translate(${f(90*(1-b))} ${f(40*(1-b))})">${piece(180,102,"Cl⁻",1,"#bfe3f5")}</g>`; }};
C["b-ionname#nameit1"]={p:"Name Type I ionic compounds and write their formulas.",
  say:"In NaCl, the metal keeps its name and the nonmetal’s name ends in -ide, so it is sodium chloride. Use the same rules to name each compound or to write its formula.",
  art:t=>show(go(t,.2,.7),big(180,84,"MgBr₂",50))+show(go(t,1.2,1.7),big(180,156,"magnesium ______ide",25))};
C["b-ionname#charge"]={p:"Find the charge of a metal that can form more than one ion.",
  say:"Rust contains iron(III), but iron can also be iron(II). The nonmetal’s charge tells you which one you have. Use the total negative charge to work out the charge of each metal ion.",
  art:t=>show(go(t,.2,.7),big(180,84,"Fe₂O₃",54))+show(go(t,1.1,1.6),big(118,160,"Fe: ?+",26))+show(go(t,1.7,2.2),big(242,160,"O: 2−",26))};
C["b-ionname#nameit"]={p:"Name Type I and Type II ionic compounds, and write their formulas.",
  say:"Zinc chloride doesn’t need a Roman numeral, but copper(II) chloride does. Check whether the metal has more than one possible charge before you write the name.",
  art:t=>cards(t,[[34,40,136,60,"ZnCl₂","#e2f4f8",27],[190,40,136,60,"CuCl₂","#e2f4f8",27]],{gap:.5})+show(go(t,1.6,2.1),big(180,158,"Roman numeral?",24))};
C["b-ionprops#push"]={p:"Find out why ionic crystals are brittle.",
  say:"A grain of salt shatters if you hit it with a hammer. Push the top layers of the crystal sideways, and look at which charges end up next to each other.",
  art:t=>layers(t,17,1)};
C["b-ionprops#tester"]={p:"Find out which substances conduct electricity as solids, as liquids and when dissolved.",
  say:"Salt is made of charged particles, but a dry pile of it won’t light a bulb. Dissolve or melt each sample, close the circuit, and look at what the particles are free to do.",
  art:t=>`<path d="M90 108V186H270V108" fill="none" stroke="${INK}" stroke-width="3"/><rect x="91.5" y="130" width="177" height="54.5" fill="#cbe6f8"/><path d="M130 164V58H162M230 164V58H198" fill="none" stroke="${INK}" stroke-width="4"/><circle cx="180" cy="50" r="22" fill="${t>1.4?"#ffe28a":"#fff"}" stroke="${INK}" stroke-width="2.5"/><path d="M170 60L175 46L180 56L185 46L190 60" fill="none" stroke="${INK}" stroke-width="2"/>`+[[152,150,"+"],[180,166,"−"],[206,148,"+"],[110,160,"−"],[250,164,"+"]].map((q,i)=>ball2(q[0]+Math.sin(t*2+i)*4,q[1],9,q[2]==="+"?"#f6c3cc":"#bfe3f5",q[2],13)).join("")};
C["b-ionprops#conduct"]={p:"Decide whether each sample will conduct electricity.",
  say:"A sample conducts only when charged particles can move through it. Look at the phase of each sample, and decide whether its ions are free to move.",
  art:bins(["Conducts","Does not|conduct"],{fs:20})};
C["b-lewis-adv#counting"]={p:"Draw Lewis structures by counting valence electrons.",
  say:"For large molecules, it is easier to count all of the valence electrons before you draw anything. Find the total, connect the atoms, and place the electrons that are left.",
  art:t=>show(go(t,.2,.7),big(180,72,"NH₄⁺",48))+show(go(t,1.1,1.6),big(180,140,"5 + 4(1) − 1 = ? e⁻",27))};
const no3=(d,x=180,y=108)=>[[0,-1],[-.87,.5],[.87,.5]].map((q,i)=>{ const a=[x+q[0]*22,y+q[1]*22], b=[x+q[0]*52,y+q[1]*52], n=[-q[1]*5,q[0]*5]; return (i===d?[1,-1]:[0]).map(k=>`<path d="M${f(a[0]+n[0]*k)} ${f(a[1]+n[1]*k)}L${f(b[0]+n[0]*k)} ${f(b[1]+n[1]*k)}" stroke="${INK}" stroke-width="4"/>`).join("")+big(x+q[0]*70,y+q[1]*70+11,"O",32); }).join("")+big(x,y+12,"N",34);
C["b-lewis-adv#resonance"]={p:"Compare the resonance structures of an ion with the real ion.",
  say:"You can draw the double bond in nitrate in three different places, but the real ion never switches between them. Compare the three drawings, and then look at the real ion.",
  art:t=>no3(Math.floor(t/1.1)%3)};
C["b-lewis-adv#resdraw"]={p:"Draw every resonance structure of a molecule or ion.",
  say:"If a double bond could go in more than one place, draw each possibility. Move the double bond, check that every atom has 8 electrons, and save each structure that you find.",
  art:t=>no3(-1,104)+show(go(t,.9,1.4),big(270,118,"How many?",25))};
C["b-lewis#drawer"]={p:"Draw the Lewis structure of a molecule one step at a time.",
  say:"The dots around each atom show the electrons it can share. Place the atoms, circle the pairs that they share, and then redraw the molecule with lines for the bonds.",
  art:t=>{ const g=go(t,.6,1.6); return lew(180,100,"O",[2,1,2,1],54)+lew(80+g*42,100,"H",[0,g>.9?1:1,0,0],46)+lew(280-g*42,100,"H",[0,0,0,1],46)+show(go(t,1.9,2.4),`<ellipse cx="146" cy="100" rx="13" ry="20" fill="none" stroke="#c40000" stroke-width="3"/><ellipse cx="214" cy="100" rx="13" ry="20" fill="none" stroke="#c40000" stroke-width="3"/>`); }};
C["b-lewis#builder"]={p:"Draw a complete Lewis structure on your own.",
  say:"Now you will draw the whole structure without steps. Place the atoms, bonds and lone pairs, and check that every atom has a full outer shell before you submit it.",
  art:t=>box(70,26,220,150,"#fff")+show(go(t,.4,.9),big(180,118,"H₂O = ?",36))};
C["b-metallic#push"]={p:"Find out why metals bend instead of shattering.",
  say:"You can hammer copper into a thin sheet, but salt breaks into pieces. Push the layers of a metal, and watch what the mobile electrons do as the atoms move.",
  art:t=>{ let s=layers(t,34,0); return s+Array.from({length:11},(_,i)=>{ const x=105+(i*71)%170, y=67+(i%3)*34; return `<circle cx="${f(x+Math.sin(t*2+i*2)*8)}" cy="${f(y+Math.cos(t*2.3+i)*2)}" r="4" fill="#ffd200" stroke="${INK}" stroke-width="1"/>`; }).join(""); }};
C["b-metallic#alloy"]={p:"Find out why mixing in atoms of a different size makes a metal harder.",
  say:"Pure iron is softer than steel, which is iron with a small amount of carbon. Add atoms of a second element to a metal, and test how easily its layers slide.",
  art:t=>{ let s=""; for(let r=0;r<4;r++) for(let c=0;c<6;c++) s+=ball2(82+c*39,48+r*39,19,"#c9ced6",""); return s+[[1,0],[3,1],[4,2],[0,2],[2,1]].map((q,i)=>show(go(t,.5+i*.4,.8+i*.4),ball2(101.5+q[0]*39,67.5+q[1]*39,7.5,"#3a3f44",""))).join(""); }};
C["b-molpol#field"]={p:"Find out which molecules line up in an electric field.",
  say:"A thin stream of water bends toward a charged balloon, because its molecules are polar. Turn on the electric field, and see which molecules line up and which ones don’t.",
  art:t=>{ const u=go(t,1,2.2); return `<rect x="28" y="26" width="16" height="158" fill="#f6c3cc" stroke="${INK}" stroke-width="2.5"/><rect x="316" y="26" width="16" height="158" fill="#bfe3f5" stroke="${INK}" stroke-width="2.5"/>`+show(u,[50,105,160].map(y=>big(36,y+6,"+",17)+big(324,y+6,"−",17)).join(""))+[[112,66,200],[232,62,60],[108,146,300],[236,146,130]].map(q=>`<g transform="rotate(${f(-90+(1-u)*q[2])} ${q[0]} ${q[1]})">${water(q[0],q[1]-6,.85)}</g>`).join(""); }};
C["b-molpol#hydrate"]=Object.assign({},C["b-imf#orient"],{p:"Arrange water molecules around an ion.",say:"Salt disappears into water because the water molecules pull its ions apart and surround them. Place the molecules around the ion, and turn each one so that the correct end faces it."});
C["b-molpol#predict"]={p:"Decide whether a molecule is polar or nonpolar.",
  say:"Carbon dioxide has polar bonds, but the whole molecule is nonpolar. Check the bonds first, and then check whether the molecule is symmetrical.",
  art:t=>show(go(t,.3,.8),mol(96,92,[[0,0,"C",0,24],[-50,0,"O",[0,0],20],[50,0,"O",[0,0],20]]))+show(go(t,1,1.5),water(268,82,1.25))+show(go(t,1.8,2.3),big(180,180,"Is it symmetrical?",22))};
C["b-naming#namer"]={p:"Use a flowchart to name ionic and covalent compounds.",
  say:"CaCl₂ is calcium chloride, but SCl₂ is sulfur dichloride. The rules depend on the type of compound. Start at the top of the flowchart, and follow it to the name.",
  art:t=>show(go(t,.2,.6),box(110,20,140,46,"#ffe9a8")+big(180,49,"CaCl₂",22))+show(go(t,1,1.4),`<path d="M150 66L98 104M210 66L262 104" stroke="${INK}" stroke-width="3"/>`+box(36,104,124,46,"#e2f4f8")+big(98,133,"Ionic?",20)+box(200,104,124,46,"#e2f4f8")+big(262,133,"Covalent?",20))+show(go(t,1.9,2.3),big(180,192,"Name: ?",22))};
C["b-naming#formulas"]={p:"Use a flowchart to write the formulas of compounds.",
  say:"You need charges to write the formula of aluminum oxide, but the formula of carbon dioxide is already in its name. Decide which kind of compound it is, and follow the flowchart.",
  art:t=>show(go(t,.2,.6),box(80,20,200,46,"#ffe9a8")+big(180,49,"aluminum oxide",20))+show(go(t,1,1.4),`<path d="M150 66L98 104M210 66L262 104" stroke="${INK}" stroke-width="3"/>`+box(36,104,124,46,"#e2f4f8")+big(98,133,"Ionic?",20)+box(200,104,124,46,"#e2f4f8")+big(262,133,"Covalent?",20))+show(go(t,1.9,2.3),big(180,192,"Formula: ?",22))};
C["b-network#heat"]={p:"Compare how a molecular solid and a network solid melt.",
  say:"Iodine turns to a gas with a little heat, but quartz has to be heated to about 1700 °C before it melts. Raise the temperature, and see what has to come apart in each solid.",
  art:t=>{ const j=Math.min(5,t*1.4); return [0,1,2,3,4,5].map(i=>{ const x=42+(i%2)*62, y=48+Math.floor(i/2)*40, w=Math.sin(t*9+i)*j; return mol(f(x+w)*1,y,[[0,0,"I",0,13],[24,0,"I",[0,0],13]]); }).join("")+(()=>{ let s=""; for(let r=0;r<3;r++) for(let c=0;c<4;c++){ const x=222+c*34,y=48+r*40; s+=(c<3?`<path d="M${x} ${y}h34" stroke="${INK}" stroke-width="4"/>`:"")+(r<2?`<path d="M${x} ${y}v40" stroke="${INK}" stroke-width="4"/>`:""); } for(let r=0;r<3;r++) for(let c=0;c<4;c++) s+=atom(222+c*34,48+r*40,12,(r+c)%2?"O":"Si"); return s; })()+big(86,186,"Molecular",18)+big(273,186,"Network",18); }};
C["b-network#sortnet"]={p:"Decide whether a covalent substance is made of molecules or a network.",
  say:"Sugar and diamond are both held together by covalent bonds, but you can melt sugar on a stove. Use the picture and the properties to sort each substance.",
  art:bins(["Molecules","Network"],{fs:21})};
C["b-poly#spot"]={p:"Find and name the polyatomic ion in a compound.",
  say:"Baking soda is NaHCO₃, and everything after the Na is one ion. Look for a polyatomic ion from the list in each formula, and name it.",
  art:t=>show(go(t,.2,.7),big(180,116,"NaHCO₃",56))+show(go(t,1.4,1.9),`<rect x="146" y="60" width="164" height="86" rx="6" fill="none" stroke="#c40000" stroke-width="4"/>`+big(228,180,"Name?",22))};
C["b-poly#draw-ion"]={p:"Draw the Lewis structure of a polyatomic ion.",
  say:"The hydroxide ion has one more electron than its atoms bring with them, and that is where its negative charge comes from. Draw the ion, and put brackets and the charge around it.",
  art:t=>`<path d="M118 46H102V160H118M242 46H258V160H242" fill="none" stroke="${INK}" stroke-width="4"/>`+lew(152,103,"O",[2,0,2,2],46)+`<path d="M174 103H200" stroke="${INK}" stroke-width="4"/>`+big(220,119,"H",44)+show(go(t,.9,1.4),big(278,62,"?",30))};
C["b-poly#psnap"]={p:"Combine polyatomic ions to write formulas and names.",
  say:"A calcium ion needs two hydroxide ions, so the formula is Ca(OH)₂. Fit the ion pieces together, and keep each polyatomic ion as one piece.",
  art:t=>{ const a=go(t,.5,1.2), b=go(t,1.4,2.1); return piece(128,46,"Ca²⁺",2,"#f6c3cc")+`<g transform="translate(${f(-90*(1-a))} ${f(40*(1-a))})">${piece(128,102,"",1,"#bfe3f5")+big(154,136,"OH⁻",20)}</g><g transform="translate(${f(90*(1-b))} ${f(40*(1-b))})">${piece(180,102,"",1,"#bfe3f5")+big(206,136,"OH⁻",20)}</g>`; }};
C["b-strength#series"]={p:"Compare the length and strength of different bonds.",
  say:"The two atoms in an H–F bond are close together, and the atoms in an H–I bond are farther apart. Measure how much energy it takes to break each bond, and look for a pattern.",
  art:t=>["F","Cl","Br","I"].map((s,i)=>show(go(t,.3+i*.45,.7+i*.45),mol(70+(i%2)*160,64+(i>1?88:0),[[0,0,"H",0,17],[42+i*6,0,s,[0,0],20+i*4]]))).join("")};
C["b-strength#stronger"]={p:"Decide which of two bonds is stronger, and explain why.",
  say:"You can compare two bonds without looking up their energies. Look at the number of shared pairs and the sizes of the atoms, choose the stronger bond, and choose the reason.",
  art:t=>show(go(t,.3,.8),bondsN(96,96,1,42))+show(go(t,1,1.5),bondsN(264,96,3,34))+show(go(t,1.8,2.3),big(180,178,"Which is stronger?",22))};
[["g-maker","b-bonds#maker"],["g-pol","b-molpol#predict"],["g-cond","b-ionprops#conduct"],["g-imf","b-imf#name"]].forEach(q=>same("b-practice#"+q[0],q[1]));
C["b-practice#g-mys"]=Object.assign({},C["b-compare#plab"],{say:"Test a solid and use the results to decide what type of substance it is. Choose Mystery mode when you are ready, and identify a sample without seeing its name."});
C["b-practice#g-sprint"]={p:"Name compounds and write formulas for 60 seconds.",
  say:"You have 60 seconds to name as many compounds and write as many formulas as you can. Look for a metal first, so that you know which rules to use.",
  art:t=>`<circle cx="100" cy="108" r="58" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M100 108L${f(100+Math.sin(t*1.2)*44)} ${f(108-Math.cos(t*1.2)*44)}" stroke="#c40000" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="108" r="6" fill="${INK}"/>`+cards(t,[[196,44,130,46,"K₂S","#e2f4f8",24],[196,118,130,46,"N₂O₅","#e2f4f8",24]])};

C["r-balancing#balance"]={p:"Balance a chemical equation by changing its coefficients.",
  say:"Atoms can’t appear or disappear in a reaction, so both sides need the same number of each one. Change the coefficients, and use the table to check each element.",
  art:t=>show(go(t,.2,.7),big(180,86,"_ H₂ + _ O₂ → _ H₂O",28))+show(go(t,1.1,1.6),big(180,156,"H: 2 = 2     O: 2 ≠ 1",23))};
C["r-balancing#build-reaction"]={p:"Write a balanced equation from a description of a reaction.",
  say:"Magnesium burns with a white light so bright that it was once used for camera flashes. Read the description, write the formulas of the reactants and products, and balance the equation.",
  art:t=>show(go(t,.3,.9),`<path d="M180 20L194 70L244 44L212 90L268 104L212 118L244 164L194 138L180 188L166 138L116 164L148 118L92 104L148 90L116 44L166 70Z" fill="#fff6c9" stroke="#e0b400" stroke-width="3" stroke-linejoin="round"/>`)+big(180,113,"Mg",28)};
C["r-bonds#breakmake"]={p:"Follow the energy of a reaction as bonds break and new bonds form.",
  say:"Before two molecules can become something new, their old bonds have to break. Pull the atoms apart, put them together as the products, and compare the energy of each step.",
  art:t=>{ const u=go(t,.8,2.4)*18; return atom(82-u,72,22,"H")+atom(118+u,72,22,"H")+atom(82-u,142,28,"Cl")+atom(126+u,142,28,"Cl")+(u<4?`<path d="M100 72H100" stroke="${INK}"/>`:"")+arrow(218,108,0,30,24)+show(go(t,2.6,3),big(284,120,"?",52)); }};
const PE=(d,q)=>t=>{ const u=go(t,.8,2); return `<path d="M52 24V188H336" fill="none" stroke="${INK}" stroke-width="2.5"/><g transform="translate(34 106) rotate(-90)">${big(0,0,"Potential energy",16)}</g><path d="M74 100H164" stroke="${INK}" stroke-width="5"/>`+big(119,90,"Reactants",16)+`<path d="M222 ${f(100+d*u)}H318" stroke="#c40000" stroke-width="5"/>`+big(270,90+d*u,"Products",16)+show(go(t,2.1,2.6),big(193,Math.abs(d)>1?100+d/2+34*Math.sign(-d)*0+6:100,q,20)); };
C["r-bonds#pebuild"]={p:"Draw a potential energy diagram from an equation and its ΔH.",
  say:"If a reaction releases heat, the products end up with less potential energy than the reactants had. Read the equation, and place the products line where it belongs.",
  art:t=>`<path d="M52 24V188H336" fill="none" stroke="${INK}" stroke-width="2.5"/><g transform="translate(34 106) rotate(-90)">${big(0,0,"Potential energy",16)}</g><path d="M74 108H164" stroke="${INK}" stroke-width="5"/>`+big(119,98,"Reactants",16)+(()=>{ const y=108+Math.sin(t*1.2)*52; return `<path d="M222 ${f(y)}H318" stroke="#c40000" stroke-width="5"/>`+big(270,y-10,"Products?",16); })()};
C["r-bonds#dh"]={p:"Find the new ΔH when a chemical equation is changed.",
  say:"Burning two candles releases twice as much heat as burning one. If you double or reverse an equation, its ΔH changes too. Find out what was done to the equation, and work out the new ΔH.",
  art:t=>show(go(t,.2,.7),big(180,62,"A + B → C",26)+big(180,96,"ΔH = −50 kJ",21))+show(go(t,1.4,1.9),big(180,152,"2A + 2B → 2C",26)+big(180,186,"ΔH = ?",21))};
C["r-bonds#wells"]={p:"Compare how far the potential energy falls when different molecules form.",
  say:"It takes more energy to climb out of a deep hole than a shallow one. Form the bonds in two molecules, and compare how far their potential energy falls.",
  art:t=>{ const u=go(t,.6,2.2); return `<path d="M24 50H336" stroke="#7a868d" stroke-width="2.5" stroke-dasharray="8 6"/><path d="M30 50H66Q88 50 92 90Q96 116 104 116Q112 116 116 90Q120 50 142 50H176M184 50H220Q242 50 246 110Q250 176 258 176Q266 176 270 110Q274 50 296 50H330" fill="none" stroke="${INK}" stroke-width="3.5"/>`+ball2(104,38+u*65,11,"#2E75D6","")+ball2(258,38+u*125,11,"#E00000",""); }};
C["r-bonds#tf"]={p:"Decide whether statements about bond energy and potential energy are true or false.",
  say:"Many people think that breaking a bond releases energy. Read each statement carefully, and compare it with what you saw when bonds broke and formed.",
  art:bins(["True","False"],{fs:24})};
const bott=(x,cap)=>`<path d="M${x-14} 46V68L${x-34} 90V152H${x+34}V90L${x+14} 68V46" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${x-32.5} 118H${x+32.5}V150.5H${x-32.5}Z" fill="#cbe6f8"/>`+(cap?`<rect x="${x-18}" y="32" width="36" height="15" fill="#c40000" stroke="${INK}" stroke-width="2.5"/>`:"");
C["r-conservation#flask"]={p:"Compare the mass of a reaction in an open bottle and in a closed bottle.",
  say:"When you drop a tablet in water, it fizzes and seems to disappear. Predict what the balance will read, and then run the reaction in an open bottle and in a closed one.",
  art:t=>bott(100,0)+bott(260,1)+[0,1,2,3].map(i=>{ const q=(t*.5+i/4)%1; return `<circle cx="${f(100+Math.sin(i*9+q*4)*8)}" cy="${f(140-q*120)}" r="5" fill="#fff" stroke="${INK}" stroke-width="1.5"/><circle cx="${f(260+Math.sin(i*9+q*4)*8)}" cy="${f(140-q*82)}" r="5" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`; }).join("")+box(52,152,96,14,"#aeb8bf")+box(212,152,96,14,"#aeb8bf")+big(100,194,"Open",19)+big(260,194,"Closed",19)};
C["r-conservation#missing"]={p:"Find the mass of one substance in a reaction from the masses of the others.",
  say:"If you know the total mass of the reactants, you also know the total mass of the products. Put each mass where it belongs, and solve for the one that is missing.",
  art:t=>cards(t,[[16,70,86,60,"4.0 g","#e2f4f8",22],[136,70,86,60,"32.0 g","#e2f4f8",22],[258,70,86,60,"? g","#ffe28a",22]],{gap:.5})+big(119,109,"+",26)+big(240,109,"→",26)};
C["r-conservation#particles"]={p:"Draw the particles before and after a reaction.",
  say:"Some rocket engines burn hydrogen with oxygen, and what comes out is water. Draw the molecules after the reaction, and make sure that every atom from before is still there.",
  art:t=>box(20,36,140,128,"#fff")+box(200,36,140,128,"#fff")+[[48,66],[48,132]].map(q=>mol(q[0],q[1],[[0,0,"H",0,12],[21,0,"H",[0,0],12]])).join("")+mol(108,98,[[0,0,"O",0,15],[27,0,"O",[0,0],15]])+`<path d="M166 100H194M186 92L196 100L186 108" fill="none" stroke="${INK}" stroke-width="3"/>`+show(go(t,.9,1.4),big(270,120,"?",54))+big(90,192,"Before",18)+big(270,192,"After",18)};
C["r-conservation#ebal"]={p:"Show where the energy is before and after a reaction.",
  say:"A burning candle gives off energy, but that energy was already stored before you lit it. Place each part of the reaction in a bar, and check that the total energy stays the same.",
  art:t=>{ const u=go(t,.6,2); return `<path d="M46 180H314" stroke="${INK}" stroke-width="3"/>`+`<rect x="80" y="${f(180-130)}" width="72" height="130" fill="#2E75D6" stroke="${INK}" stroke-width="2.5"/><rect x="208" y="${f(180-76)}" width="72" height="76" fill="#2E75D6" stroke="${INK}" stroke-width="2.5"/><rect x="208" y="${f(104-54*u)}" width="72" height="${f(54*u)}" fill="${HEAT}" stroke="${INK}" stroke-width="2.5"/>`+big(116,202,"Before",17)+big(244,202,"After",17); }};
C["r-conservation#chg"]={p:"Decide whether an equation conserves charge.",
  say:"The atoms in an equation can match even when the charges don’t. Add up the charge on each side, and decide whether the two totals are equal.",
  art:t=>show(go(t,.2,.7),big(180,86,"Zn + Cu²⁺ → Zn²⁺ + Cu",26))+show(go(t,1.2,1.7),big(100,154,"Total: ?",23)+big(260,154,"Total: ?",23))};
C["r-reactions#count"]=C["r-practice#g-count"]={p:"Count the atoms of each element in a chemical equation.",
  say:"3H₂O means three water molecules, so there are six hydrogen atoms. Work out the atoms in one molecule first, and then multiply by the coefficient.",
  art:t=>show(go(t,.2,.7),big(180,58,"3H₂O",40))+[0,1,2].map(i=>show(go(t,.9+i*.4,1.3+i*.4),water(72+i*108,112,1))).join("")+show(go(t,2.2,2.7),big(180,186,"H: ?     O: ?",24))};
C["r-reactions#parts"]={p:"Identify the parts of a chemical equation.",
  say:"An equation is a short way to write what happens in a reaction. Find the reactants, the products, the coefficients and the subscripts, and learn what each one tells you.",
  art:t=>show(go(t,.2,.7),big(180,100,"2H₂ + O₂ → 2H₂O",36))+show(go(t,1.1,1.6),`<path d="M36 118V132H190V118" fill="none" stroke="#c40000" stroke-width="3"/>`+big(113,164,"?",28))+show(go(t,1.8,2.3),`<path d="M236 118V132H326V118" fill="none" stroke="#c40000" stroke-width="3"/>`+big(281,164,"?",28))};
C["r-reactions#match"]={p:"Tell the difference between a coefficient and a subscript.",
  say:"2O and O₂ both have two oxygen atoms, but they don’t mean the same thing. Look at which atoms are bonded in each picture, and choose the formula that matches.",
  art:t=>box(24,40,140,100,"#fff")+box(196,40,140,100,"#fff")+atom(62,72,17,"O")+atom(124,108,17,"O")+mol(250,90,[[0,0,"O",0,17],[31,0,"O",[0,0],17]])+show(go(t,1,1.5),big(94,178,"2O or O₂?",21)+big(266,178,"2O or O₂?",21))};
C["r-predict-comb#tests"]={p:"Use the products of combustion to find out which elements are in a fuel.",
  say:"If you hold a cold glass over a candle flame, it fogs up. The products of burning are gases that you can’t see, so collect them, test them, and work out what was in the fuel.",
  art:t=>`<path d="M130 24V104M230 24V104M130 24H230" stroke="${INK}" stroke-width="3" fill="none"/>`+fire(174,152,.42)+`<rect x="160" y="152" width="40" height="46" fill="#fff3df" stroke="${INK}" stroke-width="2.5"/>`+[[142,50],[158,38],[204,40],[218,58],[144,78],[217,84],[182,36]].map((q,i)=>show(go(t,.6+i*.35,1+i*.35),`<circle cx="${q[0]}" cy="${q[1]}" r="5" fill="#4f93c9"/>`)).join("")+show(go(t,2,2.5),big(292,72,"?",44))};
C["r-predict-comb#burn"]={p:"Write and balance equations for combustion reactions.",
  say:"A gas stove burns methane, CH₄, and a car burns gasoline. Complete combustion of either one makes the same two products. Write them, and then balance the equation.",
  art:t=>show(go(t,.2,.7),big(180,72,"CH₄ + O₂ → ? + ?",32))+fire(170,192,1)};
C["r-predict-rep#srgame"]={p:"Predict whether a single replacement reaction happens.",
  say:"Zinc can replace copper in a solution, but copper can’t replace zinc. Find both elements on the activity series, decide whether a reaction happens, and write the products.",
  art:t=>cards(t,[[36,20,96,38,"Mg","#fff",20],[36,60,96,38,"Zn","#ffe28a",20],[36,100,96,38,"Pb","#fff",20],[36,140,96,38,"Cu","#ffe28a",20]],{gap:.3})+show(go(t,1.6,2.1),big(244,92,"Zn + CuSO₄",25)+big(244,132,"→ ?",27))};
const ionb=(x,y,r,s,q)=>atom(x,y,r,s)+`<circle cx="${f(x+r*.82)}" cy="${f(y-r*.82)}" r="11" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`+big(x+r*.82,y-r*.82+5,q,15);
C["r-predict-rep#drgame"]={p:"Predict the products of a double replacement reaction.",
  say:"When two solutions mix, their ions can trade partners. Label the charges, combine the ions into new compounds, and use Table F to find out whether one of them is a solid.",
  art:t=>{ const u=go(t,.9,2.2); return ionb(82,66,28,"Ag","+")+ionb(278,66,28,"Na","+")+ionb(82+u*196,150,28,"Br","−")+ionb(278-u*196,150,28,"Cl","−"); }};
C["r-predict-rep#build-reaction"]={p:"Write a balanced equation for a double replacement reaction.",
  say:"Two clear solutions can form a white solid as soon as you mix them. Read what happens, write the formulas with their states of matter, and balance the equation.",
  art:t=>`<path d="M100 40V184H260V40" fill="none" stroke="${INK}" stroke-width="3"/><rect x="101.5" y="78" width="157" height="104.5" fill="#e3f2fb"/>`+Array.from({length:22},(_,i)=>{ const q=Math.min(1,Math.max(0,(t-.5-i*.1)*.5)); return t>.5+i*.1?`<circle cx="${112+(i*41)%138}" cy="${f(92+q*(82-(i%3)*7))}" r="5.5" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`:""; }).join("")};
C["r-predict-sd#predict"]={p:"Predict the products of synthesis and decomposition reactions.",
  say:"In a synthesis reaction, two or more substances combine into one. In a decomposition reaction, one breaks down into more than one. Count the reactants first, and then predict the products.",
  art:t=>show(go(t,.3,.8),big(180,82,"Na + Cl₂ → ?",34))+show(go(t,1.3,1.8),big(180,152,"H₂O → ? + ?",34))};
C["r-predict-sd2#predict2"]={p:"Predict the products when oxides, chlorates and carbonates form or break down.",
  say:"Limestone is heated to make lime for cement, and carbon dioxide escapes as a gas. Find the row of the table that fits each reaction, and use it to predict the products.",
  art:t=>show(go(t,.3,.8),big(180,92,"CaCO₃ → ? + ?",34))+[-60,0,60].map((x,i)=>fire(172+x,186,.55)).join("")};
C["r-soltable#drgame2"]={p:"Use a solubility table to predict whether a solid forms.",
  say:"Milk of magnesia is cloudy because magnesium hydroxide doesn’t dissolve in water. Swap the ions to write the possible products, and check each one on the solubility table.",
  art:t=>bins(["Dissolves","Forms a solid"],{fs:19})(t)};
C["r-systems#boundary"]={p:"Find out what can enter or leave open, closed and isolated systems.",
  say:"Hot coffee cools faster in an open mug than in a covered travel mug. Add a lid and insulation to the container, and watch what happens to its mass and its temperature.",
  art:t=>`<path d="M112 66L122 184H222L232 66Z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M115.5 90L122.5 182.5H221.5L228.5 90Z" fill="#b98552"/><path d="M230 90Q270 92 262 124Q256 146 226 148" fill="none" stroke="${INK}" stroke-width="7"/>`+[140,172,204].map((x,i)=>{ const q=(t*.5+i*.3)%1; return `<path d="M${x} ${f(60-q*24)}q8 -8 0 -16q-8 -8 0 -16" fill="none" stroke="#7a868d" stroke-width="3" opacity="${f(1-q)}"/>`; }).join("")};
C["r-systems#classify"]={p:"Classify systems as open, closed or isolated.",
  say:"A sealed water bottle keeps the water in, but it can still warm up in the sun. For each system, decide whether matter can get out and whether energy can get out.",
  art:bins(["Open","Closed","Isolated"],{fs:20})};
C["r-systems#flow"]={p:"Decide which way energy or matter moves between a system and its surroundings.",
  say:"An instant cold pack feels cold because of the direction that heat is moving. Read each situation, and draw an arrow into the system or out of it.",
  art:t=>`<rect x="110" y="52" width="140" height="104" fill="#fdecea" stroke="${INK}" stroke-width="2.5" stroke-dasharray="8 6"/>`+big(180,110,"System",22)+show(go(t,.7,1.2),arrow(106,104,0,56,26)+big(52,84,"In?",19))+show(go(t,1.4,1.9),arrow(316,104,0,56,26)+big(290,84,"Out?",19))+big(180,190,"Surroundings",18)};
C["r-systems#sort"]=C["r-systems#sort"]={p:"Decide whether a reaction is endothermic or exothermic.",
  say:"A hand warmer gets hot, and a cold pack gets cold. Read each reaction or description, and decide whether the system is absorbing heat or releasing it.",
  art:bins(["Endothermic","Exothermic"],{fs:20})};
C["r-types#classify"]={p:"Identify the type of reaction from its equation.",
  say:"You can recognize most reactions by their patterns, such as two reactants becoming one product. Look at how many substances are on each side, and choose the type of reaction.",
  art:t=>show(go(t,.3,.8),big(180,70,"A + B → AB",28))+show(go(t,1,1.5),big(180,118,"AB → A + B",28))+show(go(t,1.7,2.2),big(180,166,"A + BC → AC + B",28))};
C["r-practice#g-bal"]=C["r-balancing#balance"];
/* ---- Units 9 to 12 ---- */
const beak=(x,y,w,h,v,s="",c="#cbe6f8")=>`<rect x="${f(x)}" y="${f(y+h*(1-v))}" width="${w}" height="${f(h*v)}" fill="${c}"/>${s}<path d="M${x} ${y}V${y+h}H${x+w}V${y}" fill="none" stroke="${INK}" stroke-width="3"/>`;
const spots=(x,y,w,h,n,c,t,r=6)=>Array.from({length:n},(_,i)=>{ const a=Math.ceil(Math.sqrt(n*w/h)), b=Math.ceil(n/a); return `<circle cx="${f(x+w*((i%a)+.5)/a+Math.sin(t*1.3+i*2)*3)}" cy="${f(y+h*(Math.floor(i/a)+.5)/b+Math.cos(t*1.1+i*3)*3)}" r="${r}" fill="${Array.isArray(c)?c[i%c.length]:c}" stroke="${INK}" stroke-width="1.5"/>`; }).join("");
const ionC=(x,y,r,s,q)=>atom(x,y,r,s)+`<circle cx="${f(x+r*.8)}" cy="${f(y-r*.8)}" r="${f(Math.max(9,r*.42))}" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`+big(x+r*.8,y-r*.8+5,q,14);
const LN="#2E75D6", scurve=(k,c)=>{ let d=""; for(let i=0;i<=40;i++) d+=(i?"L":"M")+f(56+i*6.6)+" "+f(158-k*Math.pow(i/40,1.8)*110-8); return `<path d="${d}" fill="none" stroke="${c}" stroke-width="3.5"/>`; };
/* a potential energy curve: reactants, top, products */
const pec=(a,b,c,u=1)=>{ let d=""; const N=Math.round(70*u); for(let i=0;i<=N;i++){ const q=i/70, s=q<.2?a:q>.8?c:q<.5?a+(b-a)*(1-Math.cos((q-.2)/.3*Math.PI))/2:b+(c-b)*(1-Math.cos((q-.5)/.3*Math.PI))/2; d+=(i?"L":"M")+f(62+q*262)+" "+f(s); } return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="3.5"/>`; };
const pe2=(u,A=[116,60,96,72,150])=>{ let d=""; const N=Math.round(90*u), K=[[0,A[0]],[.12,A[0]],[.32,A[1]],[.5,A[2]],[.68,A[3]],[.88,A[4]],[1,A[4]]]; for(let i=0;i<=N;i++){ const q=i/90; let j=0; while(j<5&&q>K[j+1][0]) j++; const w=(q-K[j][0])/(K[j+1][0]-K[j][0]); d+=(i?"L":"M")+f(62+q*262)+" "+f(K[j][1]+(K[j+1][1]-K[j][1])*(1-Math.cos(w*Math.PI))/2); } return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="3.5"/>`; };
const PEA=XY("Reaction coordinate","Potential energy");
const watch=(x,y,t)=>`<rect x="${x-6}" y="${y-46}" width="12" height="12" fill="${INK}"/><circle cx="${x}" cy="${y}" r="35" fill="#fff" stroke="${INK}" stroke-width="3.5"/><path d="M${x} ${y}L${f(x+Math.sin(t*1.6)*25)} ${f(y-Math.cos(t*1.6)*25)}" stroke="#c40000" stroke-width="4" stroke-linecap="round"/>`;
const AB=(x,y)=>ball2(x,y,15,"#2E75D6","A",16)+ball2(x+28,y,15,"#E00000","B",16);
const eqb=(a,b,o={})=>t=>show(go(t,.2,.7),big(180,o.y||78,a,o.fs||30))+show(go(t,1.1,1.6),big(180,o.y2||150,b,o.fs2||24));
const probs=(e,g,fs)=>problem(e,g,fs);
const CALC=(p,say,e,g,fs)=>({p,say,art:probs(e,g,fs)});
const FR=(l,a,b)=>math(82,88,l+" =",36)+math(226,64,a,28)+`<path d="M140 76H312" stroke="${INK}" stroke-width="3"/>`+math(226,104,b,28), prob2=(l,a,b,g)=>t=>show(go(t,.2,.7),FR(l,a,b))+g.map((q,i)=>show(go(t,1.1+i*.45,1.5+i*.45),box(18+i*112,148,100,42,"#e2f4f8")+big(68+i*112,175,q,16.5))).join("");

C["sol-solutions#ssg"]={p:"Identify the solute and the solvent in a solution.",
  say:"In sweet tea, the sugar is dissolved in the water. Read about each solution, look at its particles, and decide which substance is dissolved and which one is doing the dissolving.",
  art:t=>beak(100,34,160,150,.75,spots(108,80,144,96,9,"#ffb000",t,8))+show(go(t,1,1.5),big(310,110,"?",40))};
C["sol-solutions#zm"]={p:"Test mixtures to find out whether each one is a solution, a colloid or a suspension.",
  say:"Milk and salt water both look the same all the way through, but only one of them is a solution. Shine a light through each mixture, let it sit, and filter it to find out what kind it is.",
  art:t=>`<path d="M20 98H78V122H20Z" fill="#7a868d" stroke="${INK}" stroke-width="2.5"/><path d="M78 88H92V132H78Z" fill="#7a868d" stroke="${INK}" stroke-width="2.5"/>`+show(go(t,.6,1.1),`<path d="M93 96L336 82V138L93 124Z" fill="#ffe28a" opacity=".75"/>`)+beak(148,50,110,130,.85,"","rgba(203,230,248,.7)")+show(go(t,1.2,1.7),big(180,24,"Can you see the beam?",18))};
C["sol-solutions#mixg"]={p:"Classify a mixture as a solution, a colloid or a suspension.",
  say:"The size of the particles decides what kind of mixture it is. Muddy water settles if you leave it alone, and salt water never does. Use clues like that to sort each mixture.",
  art:bins(["Solution","Colloid","Suspension"],{fs:17})};
C["sol-dissolve#particles"]={p:"Draw water molecules around dissolved ions.",
  say:"Water pulls salt apart because one end of the molecule is slightly positive and the other end is slightly negative. Turn each water molecule so that the correct end faces the ion.",
  art:t=>ionC(180,108,30,"Cl","−")+[[78,108],[282,108]].map((q,i)=>`<g transform="rotate(${f(t*60*(i?-1:1))} ${q[0]} ${q[1]})">${water(q[0],q[1]-6,1)}</g>`).join("")};
C["sol-dissolve#tw"]={p:"Compare how an ionic substance and a molecular substance dissolve.",
  say:"Salt and sugar both disappear in water, but their particles don’t come apart in the same way. Move water molecules to each solid, and compare what ends up in the water.",
  art:t=>beak(24,44,140,130,.8)+beak(196,44,140,130,.8)+show(go(t,.4,.9),ionC(66,128,16,"Na","+")+ionC(120,106,19,"Cl","−"))+show(go(t,1,1.5),`<path d="M246 108L266 96L286 108V130L266 142L246 130Z" fill="#fff" stroke="${INK}" stroke-width="3"/>`)+big(94,200,"Salt",19)+big(266,200,"Sugar",19)};
C["sol-dissolve#bk"]={p:"Choose the picture that shows a dissolved substance correctly.",
  say:"When CaCl₂ dissolves, it makes one calcium ion and two chloride ions. For each substance, decide whether it separates into ions, and count how many of each particle you should see.",
  art:t=>[0,1].map(i=>show(go(t,.3+i*.6,.8+i*.6),beak(30+i*160,40,140,130,.85,i?ionC(224,92,16,"Ca","2+")+ionC(290,118,19,"Cl","−")+ionC(232,146,19,"Cl","−"):atom(66,120,19,"Cl")+atom(134,120,19,"Cl")+atom(100,120,17,"Ca")))).join("")+show(go(t,1.6,2.1),big(180,202,"Which one is CaCl₂(aq)?",19))};
C["sol-factors#lk"]={p:"Find out which solutes dissolve in polar and in nonpolar solvents.",
  say:"Oil paint won’t wash off a brush with water, but it comes off with paint thinner. Predict which solvent will dissolve each solute, mix them, and look for a pattern.",
  art:C["b-imfprops#dissolve"].art};
C["sol-factors#ts"]={p:"Find out how temperature affects the amount of a solid that dissolves.",
  say:"You can dissolve more sugar in hot tea than in iced tea. Change the temperature of the water, record how much of each solid dissolves, and see whether every solid acts the same way.",
  art:t=>{ const u=go(t,.8,2.6); return beak(70,46,130,134,.85,spots(80,74,110,60,3+Math.round(u*7),"#7048e8",t,6)+solid(92,170,Math.max(1,Math.round(6-u*4)),1,16,7,"#7048e8",t,.3))+thermo(276,34,106,.2+u*.6); }};
C["sol-factors#gs"]={p:"Find out how pressure and temperature affect the amount of a gas that dissolves.",
  say:"A warm bottle of soda fizzes over more than a cold one. Change the pressure of the gas and the temperature of the water, and count how many carbon dioxide molecules stay dissolved.",
  art:t=>{ const h=30+go(t,1,2.6)*34; return `<rect x="106" y="110" width="148" height="74" fill="#cbe6f8"/>`+gas(108,h+10,144,96-h,5,t,{r:6})+[0,1,2,3,4].map(i=>t>1+i*.35||i<2?`<circle cx="${f(126+i*27+Math.sin(t+i)*4)}" cy="${140+(i%2)*22}" r="6" fill="#2E75D6" stroke="${INK}" stroke-width="1.5"/>`:"").join("")+`<path d="M104 22V186H256V22" fill="none" stroke="${INK}" stroke-width="3"/><rect x="106" y="${f(h-4)}" width="148" height="12" fill="#7a868d" stroke="${INK}" stroke-width="2"/><path d="M180 ${f(h-4)}V6" stroke="${INK}" stroke-width="5"/>`; }};
C["sol-factors#dw"]={p:"See what happens to dissolved carbon dioxide when deep water comes to the surface.",
  say:"The water at the bottom of Lake Nyos is under a lot of pressure from the water above it. Bring a sample up to the surface, and watch what happens to its dissolved gas as the pressure drops.",
  art:t=>{ const u=go(t,.8,3), y=158-u*104; return `<rect x="60" y="34" width="240" height="160" fill="#4f93c9"/><path d="M60 34H300" stroke="${INK}" stroke-width="2.5"/><rect x="150" y="${f(y-22)}" width="60" height="48" rx="6" fill="#e3f2fb" stroke="${INK}" stroke-width="2.5"/>`+[0,1,2,3,4,5].map(i=>i/6<u?`<circle cx="${161+(i%3)*18}" cy="${f(y-10+Math.floor(i/3)*20)}" r="${f(2.5+u*4)}" fill="#fff" stroke="${INK}" stroke-width="1.3"/>`:"").join("")+big(180,24,"Surface",16); }};
C["sol-rate#race"]={p:"Find out what makes a solid dissolve faster.",
  say:"A sugar cube takes a while to dissolve in cold water. Change the temperature, the stirring or the size of the pieces, but only one at a time, and compare how long the sugar takes to dissolve.",
  art:t=>{ const u=Math.min(1,t/4), s=30*(1-u*.35), g=[0,1,2,3,4,5,6,7,8]; return beak(34,60,110,120,.8,`<rect x="${f(89-s/2)}" y="${f(178-s)}" width="${f(s)}" height="${f(s)}" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`)+beak(164,60,110,120,.8,g.map(i=>{ const q=9*Math.max(0,1-u*1.3); return q>1?`<rect x="${f(174+i*10)}" y="${f(178-q)}" width="${f(q)}" height="${f(q)}" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`:""; }).join(""))+watch(318,112,t)+big(89,202,"Cube",17)+big(219,202,"Crystals",17); }};
C["sol-rules#sg"]=C["sol-practice#a3"]={p:"Use the Reference Tables to decide whether an ionic compound dissolves in water.",
  say:"Table salt dissolves in water, but chalk doesn’t. You don’t have to memorize which compounds are soluble. Find the ions in each formula on Table F, and check for exceptions.",
  art:bins(["Soluble","Not soluble"],{fs:21})};
C["sol-srules#sr"]={p:"Use the solubility rules to decide whether a compound dissolves in water.",
  say:"Every compound with sodium in it is soluble, so that rule comes before the others. Start at the top of the list, and stop at the first rule that fits the compound.",
  art:bins(["Soluble","Insoluble"],{fs:21})};
C["sol-saturation#ss"]={p:"Make a supersaturated solution, and see what happens when a crystal is added.",
  say:"A reusable hand warmer is full of liquid until you click the metal disk, and then it turns solid and heats up. Follow the steps to make the solution inside, and predict what each step will do.",
  art:t=>{ const u=go(t,1.2,3.4); return beak(100,40,160,144,.8,`<circle cx="180" cy="128" r="${f(u*84)}" fill="#fff" opacity=".85" clip-path="inset(0)"/>`.replace(/<circle.*$/,"")+Array.from({length:Math.round(u*26)},(_,i)=>{ const a=i*2.4, r=Math.sqrt(i)*13; const x=180+Math.cos(a)*r, y=126+Math.sin(a)*r*.75; return `<path d="M${f(x-7)} ${f(y)}L${f(x)} ${f(y-7)}L${f(x+7)} ${f(y)}L${f(x)} ${f(y+7)}Z" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`; }).join(""))+(u<.02?`<path d="M173 ${f(20+t*70)}l7 -7l7 7l-7 7Z" fill="#fff" stroke="${INK}" stroke-width="2"/>`:""); }};
const SAT={p:"Decide whether a solution is unsaturated, saturated or supersaturated.",
  say:"If you keep adding sugar to a glass of water, some of it will finally stay on the bottom. Compare the mass that is dissolved with the most that can dissolve, and classify each solution.",
  art:t=>[2,6,6].map((n,i)=>show(go(t,.3+i*.5,.8+i*.5),beak(18+i*116,44,92,116,.8,spots(24+i*116,72,80,56,[3,8,14][i],"#7048e8",t,5)+(i===1?solid(34+i*116,150,4,1,16,6,"#7048e8",t,.3):"")))).join("")+show(go(t,1.9,2.4),big(180,196,"Which one is it?",20))};
C["sol-saturation#satg"]=C["sol-practice#a2"]=SAT;
C["sol-curves#cg"]=C["sol-practice#a1"]={p:"Use solubility curves to answer questions about solutions.",
  say:"Table G shows how many grams of a substance will dissolve in 100 grams of water. Find the temperature at the bottom, go up to the curve for that substance, and read across.",
  art:t=>{ const u=go(t,.7,1.7), v=go(t,1.9,2.8), y=150-Math.pow(.62,1.8)*110; return XY("Temperature","Solubility")+scurve(1,"#2E75D6")+scurve(.42,"#c40000")+`<path d="M219.7 172V${f(172-(172-y)*u)}" stroke="#E8590C" stroke-width="3" stroke-dasharray="7 5"/>`+(v>0?`<path d="M219.7 ${f(y)}H${f(219.7-163.7*v)}" stroke="#E8590C" stroke-width="3" stroke-dasharray="7 5"/>`:""); }};
C["sol-curves#sl"]={p:"Connect a point on a solubility curve to what you would see in the beaker.",
  say:"When a hot saturated solution cools, some of the solid comes back out. Move the point above and below the curve, and compare what is dissolved with what is on the bottom of the beaker.",
  art:t=>{ const u=.5+.36*Math.sin(t*1.1); return XY("Temperature","Solubility")+scurve(1,"#2E75D6")+`<circle cx="190" cy="${f(40+u*110)}" r="9" fill="#E8590C" stroke="${INK}" stroke-width="2"/>`; }};
C["sol-molarity#mg"]=CALC("Use n = MV to solve problems about molarity.","A 2.0 M solution has 2.0 moles of solute in every liter. Find the values in each problem, check that the volume is in liters, and solve for the one that is missing.","n = MV",["2.0 M","0.50 L","n = ?"]);
C["sol-dilution#dlab"]={p:"Dilute a solution, and find out what happens to its concentration.",
  say:"If you add water to a cup of juice, you still have the same amount of juice in it. Measure out some of a concentrated solution, add water, and compare the particles before and after.",
  art:t=>show(go(t,.2,.7),beak(40,98,96,86,.86,spots(46,114,84,64,8,"#7048e8",t,6),"#cdbdf0"))+arrow2(158,130,196)+show(go(t,1.2,1.7),beak(214,38,112,146,.9,spots(220,62,100,114,8,"#7048e8",t,6),"#ece5fa"))};
C["sol-dilution#dgame"]=CALC("Use M₁V₁ = M₂V₂ to solve dilution problems.","The number of moles of solute doesn’t change when you add water. Decide which values go with the solution before it is diluted and which go with it afterward, and then solve.","M"+sb("1")+"V"+sb("1")+" = M"+sb("2")+"V"+sb("2"),["6.0 M","0.10 M","? mL"]);
C["sol-ppm#pzoom"]={p:"See how small one part per million is.",
  say:"One part per million is about one minute in two years. Zoom into a tank of water until you can see single grams, and look for the few that are lead.",
  art:t=>{ const u=(t*.5)%1; return Array.from({length:100},(_,i)=>`<rect x="${100+(i%10)*16}" y="${26+Math.floor(i/10)*16}" width="16" height="16" fill="${i===47?"#E8590C":"#e2f4f8"}" stroke="#7a868d" stroke-width="1"/>`).join("")+`<rect x="${f(212-u*0-u*8)}" y="${f(90-u*8)}" width="${f(16+u*16)}" height="${f(16+u*16)}" fill="none" stroke="#c40000" stroke-width="3.5"/>`; }};
const pctf=k=>t=>show(go(t,.2,.7),big(180,46,"mass of solute",20)+`<path d="M92 58H268" stroke="${INK}" stroke-width="3"/>`+big(180,82,"mass of solution",20)+big(180,122,k,21))+show(go(t,1.2,1.7),big(180,180,"= ?",32));
C["sol-ppm#pg"]={p:"Calculate very small concentrations in parts per million.",
  say:"Lead in drinking water is dangerous even at a few parts per billion, so percent isn’t a useful unit for it. Find the mass of the solute and the mass of the whole solution, and calculate ppm.",art:pctf("× 1,000,000")};
C["sol-percent#pcg"]={p:"Calculate the percent concentration of a solution.",
  say:"If you mix 5 g of salt with 95 g of water, the solution has a mass of 100 g. Divide by the mass of the whole solution, and not just the water, in each problem.",art:pctf("× 100")};
C["sol-percent#pcg"].say="If you mix 5.0 g of salt with 95.0 g of water, the solution has a mass of 100.0 g. In each problem, divide by the mass of the whole solution, and not just the mass of the water.";
C["sol-molality#mlg"]={p:"Use the molality equation to solve problems.",
  say:"Molality uses the kilograms of solvent, and molarity uses the liters of solution. Check which one a problem is asking for, find the values, and solve for the one that is missing.",art:prob2("m","mol solute","kg solvent",["0.50 mol","2.0 kg","m = ?"])};
C["sol-fpbp#fpg"]=CALC("Calculate how much a solute changes a freezing point or boiling point.","Antifreeze keeps the water in a car’s engine from freezing in the winter. Use the molality and the number of particles to find how many degrees the freezing point or boiling point changes.","ΔT = iKm",["i = 2","m = 1.0","ΔT = ?"]);
C["sol-colligative#cl"]={p:"Find out how a dissolved solute changes the freezing point and boiling point of water.",
  say:"Trucks spread salt on icy roads in the winter. Dissolve a solute in water, change the temperature slowly, and compare when the solution freezes and boils with pure water.",
  art:t=>[0,1].map(i=>show(go(t,.3+i*.6,.8+i*.6),beak(30+i*168,44,132,130,.82,i?spots(204,80,120,86,8,"#7048e8",t,6):"")+big(96+i*168,200,["Pure water","Solution"][i],18))).join("")};
C["sol-colligative#ig"]={p:"Count the particles that a solute forms in water.",
  say:"One formula unit of NaCl makes two ions, but one molecule of sugar stays as one molecule. Find how many particles each solute makes, and use the number to compare freezing points.",
  art:t=>cards(t,[[24,34,140,48,"NaCl","#e2f4f8",22],[24,92,140,48,"CaCl₂","#e2f4f8",22],[24,150,140,48,"C₆H₁₂O₆","#e2f4f8",22]],{gap:.4})+[66,124,182].map((y,i)=>show(go(t,.8+i*.4,1.2+i*.4),big(256,y,"? particles",21))).join("")};
C["sol-colligative#fc"]=C["sol-practice#a5"]={p:"Decide which solution has the lowest freezing point.",
  say:"The freezing point depends on how many particles are dissolved, and not on what they are. Count the particles in each beaker, and choose the solution that freezes at the lowest temperature.",
  art:t=>[3,6,9].map((n,i)=>show(go(t,.3+i*.5,.8+i*.5),beak(18+i*116,44,92,116,.8,spots(24+i*116,72,80,84,n,"#2E75D6",t,6)))).join("")+show(go(t,1.9,2.4),big(180,196,"Which one freezes last?",20))};
C["sol-practice#a4"]={p:"Solve problems about molarity, ppm, percent and other concentrations.",
  say:"There are several ways to describe the concentration of a solution. Look at the units you are given, choose the equation that uses them, and solve the problem.",
  art:t=>cards(t,[[36,30,132,52,"M","#e2f4f8",22],[192,30,132,52,"ppm","#e2f4f8",22],[36,110,132,52,"%","#e2f4f8",22],[192,110,132,52,"m","#e2f4f8",22]],{gap:.4})};
const arrow2=(x,y,X)=>`<path d="M${x} ${y}H${X}M${X-11} ${y-9}L${X} ${y}L${X-11} ${y+9}" fill="none" stroke="${INK}" stroke-width="3"/>`;

C["k-anatomy#sg"]={p:"Follow two molecules through a collision that makes new products.",
  say:"Nitrogen dioxide and carbon monoxide can trade an oxygen atom, but only if they hit each other in the right way. Move through one collision a stage at a time, and look at which bonds are breaking and forming.",
  art:t=>{ const g=40*(1-go(t,.5,2)); return mol(118-g,104,[[0,0,"N",0,24],[-34,-28,"O",[0,0],21],[40,14,"O",[0,0],21]])+mol(224+g,122,[[0,0,"C",0,22],[42,10,"O",[0,0],21]]); }};
C["k-anatomy#od"]={p:"Put the stages of a reaction in order.",
  say:"Ozone and nitrogen monoxide react in polluted air. The pictures of their reaction are out of order, and one of them doesn’t belong. Choose the pictures in the order that they happen.",
  art:t=>[0,1,2].map(i=>show(go(t,.3+i*.5,.8+i*.5),box(16+i*114,54,100,92,"#fff")+big(66+i*114,114,["2?","1?","3?"][i],32))).join("")};
C["k-catalyst#iod"]={p:"Find out how iodide ions speed up the breakdown of hydrogen peroxide.",
  say:"A bottle of hydrogen peroxide breaks down slowly on its own, but it foams if you add a little potassium iodide. Send molecules past an iodide ion, and keep track of what happens to the ion.",
  art:t=>ionC(180,112,36,"I","−")+mol(70,92,[[0,0,"O",0,18],[36,0,"O",[0,0],18],[-20,-18,"H",[0,0],12],[56,18,"H",[36,0],12]])+show(go(t,1,1.5),big(286,122,"?",48))};
C["k-catalyst#fc"]={p:"Find the catalyst in a reaction with more than one step.",
  say:"A catalyst goes into a reaction and comes back out at the end. Read both steps of the reaction, and look for the substance that is used in one step and made again in the other.",
  art:eqb("Step 1:  A + X → AX","Step 2:  AX + B → AB + X",{fs:25})};
C["k-catalyst#pd"]=C["k-mechanism#pd"]={p:"Draw a potential energy diagram for a reaction with two steps.",
  say:"Each step of a reaction has its own activation energy, so the curve has two hills. Draw both hills, put the intermediate between them, and end at the correct energy for the products.",
  art:t=>PEA+pe2(go(t,.5,3))};
C["k-catalyst#pd"]=Object.assign({},C["k-mechanism#pd"],{p:"Add the path with a catalyst to a potential energy diagram.",say:"A catalyst gives the reaction a different path with a lower activation energy. The start and the end stay the same. Draw the new path for hydrogen peroxide, which has two steps when iodide ions are there.",art:t=>PEA+pec(104,38,150)+show(go(t,1.4,1.9),big(292,60,"Catalyst?",17))});
C["k-catalyst#sf"]={p:"Find out how a platinum surface speeds up a reaction.",
  say:"The catalytic converter in a car changes carbon monoxide into carbon dioxide before it leaves the exhaust. Drop molecules onto the platinum, and find out what the surface does to each one.",
  art:t=>{ const u=go(t,.5,1.8); return [0,1,2,3,4,5,6].map(i=>atom(48+i*44,176,22,"Pt")).join("")+mol(104,40+u*62,[[0,24,"C",0,18],[0,-8,"O",[0,24],18]])+mol(216,60+u*14,[[0,0,"O",0,18],[36,0,"O",[0,0],18]]); }};
C["k-catalyst#ez"]={p:"Find out why an enzyme works on only one kind of molecule.",
  say:"People who are lactose intolerant don’t make enough of the enzyme lactase. Try different sugars on the enzyme to see which one reacts, and then find out what heat does to it.",
  art:t=>{ const u=go(t,.7,2); return `<path d="M96 96Q92 190 180 190T264 96H216V122H200V104H160V122H144V96Z" fill="#cfe9b8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M147 ${f(28+u*66)}H213V${f(52+u*66)}H197V${f(34+u*66)}H163V${f(52+u*66)}H147Z" fill="#ffb000" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`; }};
C["k-collision#or"]=C["k-practice#a4"]={p:"Find out what makes a collision turn reactants into products.",
  say:"Two molecules can hit each other and simply bounce apart. Turn the molecule, set the speed, and fire the atom at it to find out which collisions make a product.",
  art:t=>{ const u=(t*.55)%1, a=t*22; return ball2(38+u*96,108,18,"#00B050","C",19)+`<g transform="rotate(${f(a%360)} 256 108)"><path d="M234 108H278" stroke="${INK}" stroke-width="6"/>${ball2(232,108,21,"#2E75D6","")}${ball2(280,108,21,"#E00000","")}</g>`; }};
C["k-collision#coll2"]={p:"Predict whether a collision will make a product.",
  say:"A collision needs enough energy, and the particles have to hit in the right direction. Check both of these before each collision happens, and then watch to see whether you were right.",
  art:t=>ball2(76,96,21,"#2E75D6","A",20)+arrow2(106,96,152)+`<path d="M196 96H246" stroke="${INK}" stroke-width="6"/>`+ball2(190,96,21,"#E00000","B",20)+ball2(250,96,21,"#00B050","C",20)+show(go(t,1,1.5),big(180,172,"Effective or not?",22))};
C["k-complex#hill"]={p:"Find out what can happen to an activated complex.",
  say:"If you push a ball up a hill and let go right at the top, it could roll down either side. Push two molecules together, let go at different points on the curve, and see which way the reaction goes.",
  art:t=>{ const u=.5-.36*Math.cos(t*.9), q=u, s=q<.2?120:q>.8?152:q<.5?120+(44-120)*(1-Math.cos((q-.2)/.3*Math.PI))/2:44+(152-44)*(1-Math.cos((q-.5)/.3*Math.PI))/2; return PEA+pec(120,44,152)+`<circle cx="${f(62+q*262)}" cy="${f(s-9)}" r="9" fill="#E00000" stroke="${INK}" stroke-width="2"/>`; }};
const RATE=(p,say,a,b)=>({p,say,art:t=>show(go(t,.2,.7),box(20,40,122,122,"#f3f9fd")+a(t))+show(go(t,.9,1.4),box(156,40,122,122,"#f3f9fd")+b(t))+watch(320,108,t)});
const two=["#2E75D6","#E00000"], gb=(x,n,v)=>t=>gas(x+1,41,120,120,n,t,{v,r:7,c:two});
C["k-factors#nat"]=RATE("Compare how quickly ions and molecules react.","Two clear solutions can make a solid the moment they touch, but iron takes days to rust. Time a reaction between ions and one between molecules, and look at which bonds have to break.",t=>ionC(52,82,16,"Ag","+")+ionC(104,128,18,"Cl","−"),t=>mol(180,84,[[0,0,"H",0,14],[25,0,"H",[0,0],14]])+mol(214,130,[[0,0,"O",0,16],[30,0,"O",[0,0],16]]));
C["k-factors#conc"]=RATE("Find out how the concentration of the reactants affects the rate of a reaction.","It is easier to bump into someone in a crowded hallway than in an empty one. Change the number of particles in the container, and time how long it takes to make the product.",gb(20,4,.6),gb(156,11,.6));
C["k-factors#surf"]=RATE("Find out how the surface area of a solid affects the rate of a reaction.","A log burns for hours, but sawdust can burn in a flash. Use one large piece of a solid and then small pieces, and time how long each one takes to react.",t=>solid(52,72,4,4,19,9,"#E00000",t,.3),t=>[[182,66],[240,70],[186,124],[238,126]].map(q=>solid(q[0]-9,q[1]-4,2,2,19,9,"#E00000",t,.3)).join(""));
C["k-factors#temp"]=RATE("Find out how temperature affects the rate of a reaction.","Milk lasts for days in the refrigerator, but it spoils quickly on the counter. Change the temperature of the particles, and time how long it takes to make the product.",gb(20,6,.3),gb(156,6,1.3));
C["k-factors#pres"]=RATE("Find out how pressure affects the rate of a reaction between gases.","When you push a piston down on a gas, the particles have less space. Change the pressure on two gases, and find out whether it affects how quickly they react.",gb(20,8,.6),t=>spots(162,100,110,56,8,two,t,7)+`<rect x="157" y="82" width="120" height="12" fill="#7a868d" stroke="${INK}" stroke-width="2"/><path d="M217 82V42" stroke="${INK}" stroke-width="5"/>`);
C["k-factors#cat"]=RATE("Find out how a catalyst affects the rate of a reaction.","Your body breaks down food at 37 °C because enzymes act as catalysts. Run the same reaction with and without a catalyst, and compare how long each one takes.",gb(20,6,.6),t=>gas(157,41,120,86,6,t,{v:.6,r:7,c:two})+`<rect x="158" y="142" width="118" height="19" fill="#ffd200" stroke="${INK}" stroke-width="2"/>`);
C["k-factors#edist"]={p:"See how temperature changes the number of collisions that have enough energy.",
  say:"Raising the temperature by only 10 °C can make some reactions go about twice as fast. Change the temperature on the graph, and compare the number of collisions with at least the activation energy.",
  art:t=>{ const L=k=>{ let d=""; for(let i=0;i<=50;i++){ const x=i/50*5; d+=(i?"L":"M")+f(58+i*5.2)+" "+f(170-245*Math.sqrt(x)*Math.exp(-x/k)/Math.pow(k,1.5)*.62); } return d; }; return XY("Energy","Collisions")+`<path d="${L(.8)}" fill="none" stroke="#2E75D6" stroke-width="3.5"/><path d="${L(1.25)}" fill="none" stroke="#c40000" stroke-width="3.5"/><path d="M236 40V172" stroke="${INK}" stroke-width="2.5" stroke-dasharray="7 5"/>`+big(262,58,"Eₐ",20); }};
C["k-factors#food"]={p:"Design an experiment to find out what affects how quickly a cut apple turns brown.",
  say:"A slice of apple turns brown because it reacts with oxygen in the air. Choose one condition to change, keep the others the same, and collect data to find out what slows the reaction down.",
  art:t=>{ const u=go(t,.6,3.4), k=(a,b)=>Math.round(a+(b-a)*u); return [0,1].map(i=>{ const c=i?`rgb(${k(255,190)},${k(246,140)},${k(214,86)})`:"#fff6d6", x=100+i*160; return `<path d="M${x-54} 84Q${x} 60 ${x+54} 84Q${x+50} 160 ${x} 164Q${x-50} 160 ${x-54} 84Z" fill="${c}" stroke="#c40000" stroke-width="6" stroke-linejoin="round"/><path d="M${x-7} 112q7 -14 0 18M${x+9} 112q-7 -14 0 18" stroke="${INK}" stroke-width="3" fill="none"/>`; }).join("")+show(go(t,1.8,2.3),big(180,204,"What slows it down?",19)); }};
C["k-factors#race"]=C["k-practice#a2"]={p:"Predict which of two reactions will finish first.",
  say:"Two containers have the same reaction with one difference between them. Decide which one will make its product first, choose the reason, and then run them side by side.",
  art:t=>[0,1].map(i=>box(26+i*164,36,144,112,"#f3f9fd")+gas(27+i*164,37,142,110,i?11:5,t,{v:.7,r:7,c:two})+big(98+i*164,178,"AB"[i],24)).join("")};
C["k-mechanism#ad"]={p:"Add the steps of a mechanism to find the overall reaction.",
  say:"If something is made in one step and used up in the next, it doesn’t appear in the overall equation. Cancel the substances that are on both sides, and add what is left.",
  art:t=>show(go(t,.2,.7),big(180,56,"A + A → B + C",25)+big(180,98,"C + D → A + E",25)+`<path d="M84 116H276" stroke="${INK}" stroke-width="3"/>`)+show(go(t,1.4,1.9),`<path d="M252 66L276 38M88 108L112 80" stroke="#c40000" stroke-width="4"/>`+big(180,154,"?",32))};
C["k-mechanism#pa"]={p:"Connect each part of a two-step energy diagram to the bonds that are breaking and forming.",
  say:"The diagram for this reaction has two hills with a low spot between them. Move along the curve slowly, and watch the molecules to find out what is happening at each point.",
  art:t=>{ const u=.5-.5*Math.cos(t*.7); return PEA+pe2(1)+`<path d="M${f(62+u*262)} 30V172" stroke="#E8590C" stroke-width="3" stroke-dasharray="7 5"/>`; }};
C["k-mechanism#rl"]={p:"Find out which step controls the rate of a reaction.",
  say:"If one checkout line is slow, it doesn’t matter how fast people are walking to it. Change the activation energy of each step, run the reaction, and see which step decides how fast the product is made.",
  art:t=>["A","I","B"].map((w,i)=>ball2(64+i*116,96,28,["#2E75D6","#00B050","#E00000"][i],w,26)).join("")+arrow2(102,96,142)+arrow2(218,96,258)+show(go(t,1,1.5),big(122,160,"Fast?",20)+big(238,160,"Slow?",20))};
C["k-pe#pe1"]={p:"Learn what each part of a potential energy diagram shows.",
  say:"A potential energy diagram has all of the energy changes in a reaction on one graph. Click each arrow and the top of the curve, and read what it measures and how large it is.",
  art:t=>PEA+pec(120,44,152)+show(go(t,.8,1.3),thin(193,50,-90,70,UPE)+big(212,104,"?",24))+show(go(t,1.6,2.1),thin(296,152,90,32,DNE)+big(316,140,"?",24))};
C["k-pe#pe2"]={p:"See how a potential energy diagram matches what the molecules are doing.",
  say:"The curve goes up while the molecules are being pushed together and their bonds are stretching. Move the reaction forward, and watch the graph and the molecules at the same time.",
  art:t=>PEA+pec(120,44,152,go(t,.4,3.4))};
C["k-pe#pe3"]=C["k-practice#a3"]={p:"Find the part of a potential energy diagram that matches a description.",
  say:"Regents questions often ask which arrow shows the heat of reaction or the activation energy. Read each description, and find the arrow or point that it belongs to.",
  art:t=>PEA+pec(120,44,152)+show(go(t,.8,1.3),big(98,142,"1",20)+big(193,38,"2",20)+big(298,140,"3",20))};
C["k-practice#a3"]=Object.assign({},C["k-pe#pe3"],{p:"Read values from a potential energy diagram.",say:"Each value on the diagram is the difference between two energies. Find where the change starts and where it ends, and use the numbers on the axis to answer the question."});
C["k-pe#pe4"]={p:"Draw and label a potential energy diagram.",
  say:"Burning methane releases heat, so the products have less energy than the reactants. Draw the curve for the reaction, and label the reactants, the products and the activated complex.",
  art:t=>PEA+pec(104,44,150,go(t,.5,2.6))+show(go(t,2.8,3.3),big(92,94,"?",20)+big(193,38,"?",20)+big(300,142,"?",20))};
C["k-practice#a1"]={p:"Decide how a change affects the rate of a reaction.",
  say:"Crushing an antacid tablet makes it work faster. Read each change, decide whether the reaction gets faster, slower or stays the same, and choose the reason.",
  art:bins(["Faster","Slower","No change"],{fs:17.5})};
const ORD=[["Zero",()=>.5],["First",u=>u*.62],["Second",u=>u*u*.62]];
C["k-ratelaw#kog"]={p:"Compare how the rate changes for reactions of different orders.",
  say:"Doubling the concentration doesn’t always double the rate. Change the concentration of A, and compare what happens to the rate on the graphs for zero, first and second order.",
  art:t=>ORD.map((q,i)=>show(go(t,.3+i*.5,.8+i*.5),`<path d="M${22+i*114} 46V148H${120+i*114}" fill="none" stroke="${INK}" stroke-width="2.5"/><path d="${Array.from({length:21},(_,k)=>(k?"L":"M")+f(22+i*114+k*4.4)+" "+f(148-q[1](k/20)*130)).join("")}" fill="none" stroke="#2E75D6" stroke-width="3.5"/>`+big(70+i*114,178,q[0],18))).join("")};
C["k-ratelaw#rll"]={p:"Use rate data to find the rate law of an unknown reaction.",
  say:"You can’t find a rate law by looking at the balanced equation, because it has to come from an experiment. Change one concentration at a time, measure the rate, and work out each order.",
  art:t=>show(go(t,.2,.7),math(180,100,"rate = k[A]<tspan dy=\"-.5em\" font-size=\"62%\">?</tspan><tspan dy=\".31em\">[B]</tspan><tspan dy=\"-.5em\" font-size=\"62%\">?</tspan>",40))};
C["k-ratelaw#og"]={p:"Find the order of a reactant from a table of data.",
  say:"Look for two experiments where only one concentration changed. If the concentration doubled and the rate became four times as large, you can tell the order of that reactant.",
  art:t=>[["[X]","[Y]","Rate"],["0.10","0.10","2.0"],["0.20","0.10","8.0"],["0.10","0.20","4.0"]].map((r,i)=>show(go(t,.2+i*.4,.6+i*.4),r.map((c,j)=>box(39+j*94,20+i*44,94,44,i?"#fff":"#e2f4f8")+big(86+j*94,49+i*44,c,19)).join(""))).join("")};
const dec=(u=1)=>{ let d=""; for(let i=0;i<=60*u;i++) d+=(i?"L":"M")+f(60+i*4.3)+" "+f(168-132*Math.exp(-i/22)); return `<path d="${d}" fill="none" stroke="#2E75D6" stroke-width="3.5"/>`; };
C["k-rates#slow"]={p:"Find out how the rate changes as the reactants are used up.",
  say:"A reaction is usually fastest at the beginning. Run the reaction, watch the particles and the graph together, and compare the rate near the start with the rate near the end.",
  art:t=>XY("Time","[A]")+dec(go(t,.4,3.4))};
C["k-rates#rr"]={p:"Use a balanced equation to compare the rates of different substances.",
  say:"If a car factory uses 4 tires for every car, it uses up tires four times as fast as it makes cars. Use the coefficients in each equation to compare the rates in the same way.",
  art:eqb("2N₂O₅ → 4NO₂ + O₂","Rate of NO₂ = ?")};
C["k-rates#rg"]={p:"Find the average rate and the instantaneous rate from a graph.",
  say:"Your average speed on a trip isn’t the same as the speed on your speedometer. Draw a line between two times to find the average rate, and a line at one point to find the instantaneous rate.",
  art:t=>XY("Time","[A]")+dec()+show(go(t,.6,1.1),`<path d="M80 50L240 160" stroke="#c40000" stroke-width="3"/>`.replace("M80 50L240 160",`M${f(60+6*4.3)} ${f(168-132*Math.exp(-6/22))}L${f(60+44*4.3)} ${f(168-132*Math.exp(-2))}`))+show(go(t,1.6,2.1),(()=>{ const i=20, x=60+i*4.3, y=168-132*Math.exp(-i/22), m=132*Math.exp(-i/22)/22/4.3; return `<path d="M${f(x-52)} ${f(y-52*m)}L${f(x+52)} ${f(y+52*m)}" stroke="#E8590C" stroke-width="3"/><circle cx="${f(x)}" cy="${f(y)}" r="6" fill="#E8590C" stroke="${INK}" stroke-width="1.5"/>`; })())};

const pairs=(t,l,r,cl,cr)=>`<path d="M180 30V190" stroke="#7a868d" stroke-width="0"/>`+gas(29,37,302,130,l+r,t,{v:.6,r:9,c:[...Array(l).fill(cl),...Array(r).fill(cr)]});
const revA=(x,y,w=62)=>`<path d="M${x} ${y-6}H${x+w}L${x+w-12} ${y-16}M${x+w} ${y+6}H${x}L${x+12} ${y+16}" fill="none" stroke="${INK}" stroke-width="3.5"/>`;
const rates=(t,o={})=>{ let a="",b=""; const N=Math.round(60*Math.min(1,t/3.2)); for(let i=0;i<=N;i++){ const e=Math.exp(-i/13); a+=(i?"L":"M")+f(60+i*4.3)+" "+f(104-66*e); b+=(i?"L":"M")+f(60+i*4.3)+" "+f((o.gap?122:104)+(o.gap?44:62)*e); } return `<path d="${a}" fill="none" stroke="#2E75D6" stroke-width="3.5"/><path d="${b}" fill="none" stroke="#c40000" stroke-width="3.5"/>`; };
C["e-chemeq#re"]={p:"Watch a reaction reach equilibrium in a closed container.",
  say:"Brown nitrogen dioxide turns into a colorless gas, and the colorless gas turns back. Start with only one of them, and watch the two rates until the amounts stop changing.",
  art:t=>XY("Time","Rate")+rates(t)};
C["e-chemeq#ec"]=C["e-practice#a1"]={p:"Use a graph to decide whether a reaction is at equilibrium.",
  say:"At equilibrium, the concentrations stay constant, but they don’t have to be equal. Look at the marked time on each graph, and decide whether the amounts are still changing.",
  art:t=>XY("Time","Concentration")+rates(t,{gap:1})+show(go(t,2,2.5),`<path d="M190 30V172" stroke="${INK}" stroke-width="2.5" stroke-dasharray="7 5"/>`+big(206,44,"?",24))};
C["e-types#pe"]={p:"Compare the rates of vaporization and condensation in a closed container.",
  say:"A puddle dries up, but the water in a closed bottle doesn’t. Compare an open container with a closed one, and find out when the amounts of liquid and gas stop changing.",
  art:t=>beak(100,40,160,144,.42,"","#cbe6f8")+`<rect x="92" y="28" width="176" height="13" fill="#7a868d" stroke="${INK}" stroke-width="2"/>`+gas(103,42,154,78,5,t,{r:6,v:.5,c:["#E00000"]})};
C["e-types#se"]={p:"Compare the rates of dissolving and crystallizing as a solution becomes saturated.",
  say:"The salt at the bottom of a saturated solution looks like it isn’t doing anything. Watch the ions leave the solid and return to it, and compare the two rates over time.",
  art:t=>beak(90,40,180,144,.82,spots(98,72,164,70,6,["#82C5FF","#FF8BBB"],t,8)+Array.from({length:16},(_,i)=>`<circle cx="${124+(i%8)*16}" cy="${156+Math.floor(i/8)*16}" r="8" fill="${(i+Math.floor(i/8))%2?"#82C5FF":"#FF8BBB"}" stroke="${INK}" stroke-width="1.5"/>`).join(""))};
C["e-ice#strat"]={p:"Choose the best way to start an equilibrium problem.",
  say:"Some problems give you every concentration at equilibrium, and others only give you the starting amounts. Read what each problem gives you, and choose a strategy before you calculate anything.",
  art:t=>cards(t,[[40,24,280,46,"Solve for K","#e2f4f8",19],[40,84,280,46,"Use an ICE table","#e2f4f8",19],[40,144,280,46,"Compare Q and K","#e2f4f8",19]],{gap:.5})};
const ICE=t=>["I","C","E"].map((r,i)=>show(go(t,.2+i*.45,.6+i*.45),box(48,34+i*50,48,50,"#e2f4f8")+big(72,67+i*50,r,24)+[0,1,2].map(j=>box(96+j*72,34+i*50,72,50,"#fff")+big(132+j*72,66+i*50,[["0.40","0.30","0"],["−x","−x","+2x"],["?","?","?"]][i][j],20)).join(""))).join("");
C["e-ice#ice"]={p:"Set up an ICE table and use it to solve an equilibrium problem.",
  say:"ICE stands for initial, change and equilibrium. Fill in what you start with, use the coefficients to write how each amount changes, and add them to get the amounts at equilibrium.",art:ICE};
C["e-ice#build-ice"]={p:"Fill in an ICE table on your own.",
  say:"This table has nothing filled in for you. Start with the values in the problem, use x for the change, and check that each change matches its coefficient and its direction.",art:ICE};
C["e-keq#kx"]={p:"Write the equilibrium expression for a reaction.",
  say:"In an equilibrium expression, the products go on the top and the reactants go on the bottom, and pure solids and liquids are left out. Put each substance in its place, and set the exponents.",
  art:t=>show(go(t,.2,.7),FR("K","[products]","[reactants]"))+show(go(t,1.3,1.8),big(180,176,"What is left out?",21))};
C["e-keq#qk"]={p:"Compare Q with K to predict which way a reaction will shift.",
  say:"You can use Q to check whether a mixture is already at equilibrium. Calculate it from the concentrations you have, compare it with K, and predict the shift before you run the reaction.",
  art:t=>{ const u=go(t,1,3); return `<path d="M40 130H320" stroke="${INK}" stroke-width="4"/><path d="M220 100V160" stroke="#c40000" stroke-width="5"/>`+big(220,190,"K",24)+`<circle cx="${f(90+u*70)}" cy="130" r="13" fill="#2E75D6" stroke="${INK}" stroke-width="2.5"/>`+big(90+u*70,104,"Q",24); }};
C["e-ksp#fc"]={p:"Find a calculation that gives the same value for every saturated solution of one compound.",
  say:"Lead(II) iodide dissolves less when one of its ions is already in the water. Measure the ions in several saturated solutions, and try different calculations until one gives the same number every time.",
  art:t=>[0,1,2].map(i=>show(go(t,.3+i*.5,.8+i*.5),beak(18+i*116,44,92,116,.8,spots(24+i*116,72,80,56,[4,6,8][i],["#003602","#FFD4E3"],t,7)+solid(30+i*116,152,4,1,16,6,"#ffd200",t,.2)))).join("")+show(go(t,2,2.5),big(180,196,"What stays the same?",20))};
C["e-ksp#eb"]={p:"Write the dissolving equation and the Ksp expression for a compound.",
  say:"When one unit of PbI₂ dissolves, it makes one lead ion and two iodide ions. Write the equation for each compound, and use its coefficients as the exponents in the expression.",
  art:eqb("PbI₂(s) ⇌ Pb²⁺ + 2I⁻","Ksp = ?",{fs:29,fs2:30})};
C["e-ksp#cs"]={p:"Decide which of two compounds is more soluble.",
  say:"A larger Ksp usually means that a compound is more soluble, but only if both compounds make the same number of ions. Count the ions first, and then compare the values.",
  art:t=>cards(t,[[28,44,144,86,"Ksp = 10⁻¹⁰","#e2f4f8",20],[188,44,144,86,"Ksp = 10⁻¹²","#e2f4f8",20]],{gap:.6})+show(go(t,1.7,2.2),big(180,178,"Can you compare them?",20))};
C["e-ksp#kc"]=CALC("Solve problems with Ksp one step at a time.","If you know how much of a solid dissolves, you can find its Ksp, and you can also go the other way. Write the ion concentrations first, and then put them into the expression.","K"+sb("sp")+" = [A][B]",["[A] = ?","[B] = ?","Ksp = ?"]);
C["e-ksp#mp"]={p:"Predict whether a solid forms when two solutions are mixed.",
  say:"When you mix two solutions, each one gets diluted by the other. Find the new concentrations of the ions, calculate Q, and compare it with Ksp to predict whether you will see a solid.",
  art:t=>beak(24,46,92,96,.7,spots(30,78,80,56,4,"#E5C169",t,7))+beak(244,46,92,96,.7,spots(250,78,80,56,4,"#FF8BBB",t,7))+show(go(t,1,1.5),big(180,108,"Solid?",24))+big(180,190,"Q or Ksp: which is larger?",19)};
C["e-ksp#cc"]={p:"Calculate how much of a solid dissolves when one of its ions is already in the solution.",
  say:"Silver chloride dissolves less in salt water than in pure water, because salt water already has chloride ions in it. Work out how much dissolves in each one, and compare them.",
  art:t=>[0,1].map(i=>show(go(t,.3+i*.6,.8+i*.6),beak(30+i*168,44,132,130,.82,i?spots(204,80,120,80,8,"#FF8BBB",t,8):spots(36,80,120,80,2,["#E5C169","#FF8BBB"],t,8))+big(96+i*168,200,["Pure water","Salt water"][i],18))).join("")};
const SHIFT=(p,say,tag)=>({p,say,art:t=>{ const u=go(t,1.2,2.4); return big(82,110,"2NO₂",32)+revA(146,102)+big(278,110,"N₂O₄",32)+show(u,big(180,44,tag,22))+show(go(t,2.4,2.9),big(180,176,"Which way?",22)); }});
C["e-lechat#s1"]=SHIFT("Find out which way an equilibrium shifts when more of a substance is added.","Adding more of one gas upsets the balance between the two reactions. Predict which way the equilibrium will shift, add the gas, and watch the amounts change.","Add NO₂");
C["e-lechat#s2"]=SHIFT("Find out which way an equilibrium shifts when a substance is removed.","If you keep taking away a product, the reaction keeps making more of it. Predict the shift for each substance that you remove, and then check it with the container.","Remove N₂O₄");
C["e-lechat#s3"]=SHIFT("Find out which way an equilibrium shifts when the temperature changes.","A tube of these two gases is dark brown in hot water and much lighter in ice water. Treat heat as part of the equation, predict the shift, and then heat or cool the container.","Heat it or cool it");
C["e-lechat#s4"]=SHIFT("Find out which way a gas equilibrium shifts when the pressure changes.","Two moles of gas on one side make one mole on the other. Count the moles of gas on each side, predict the shift, and then push the piston down.","Raise the pressure");
C["e-lechat#s5"]=SHIFT("Find out whether a catalyst shifts an equilibrium.","A catalyst makes reactions faster, but there are two reactions going on here. Predict what a catalyst will do to the amounts of the two gases, and then add it.","Add a catalyst");
C["e-lechat#ci"]=C["e-practice#a4"]={p:"Find out how adding an ion that is already in the solution affects a dissolving equilibrium.",
  say:"This solution is already full of dissolved lead(II) iodide. Add a different salt that has lead ions or iodide ions in it, and watch what happens to the yellow solid on the bottom.",
  art:t=>{ const u=go(t,1.4,3); return beak(90,40,180,144,.82,spots(98,74,164,60,7,["#003602","#FFD4E3","#FFD4E3"],t,8)+solid(118,170,Math.round(5+u*3),1,18,8,"#ffd200",t,.2)+(u>.3?solid(136,154,Math.round(u*5),1,18,8,"#ffd200",t,.2):"")); }};
C["e-lechat#hp"]=C["e-practice#a5"]={p:"Choose the best temperature and pressure for making ammonia.",
  say:"Ammonia is used to make the fertilizer that grows much of the world’s food. The conditions that make the most ammonia aren’t the fastest or the cheapest, so test different settings and decide what is worth it.",
  art:t=>show(go(t,.2,.7),big(180,66,"N₂ + 3H₂ ⇌ 2NH₃",30))+["Yield","Rate","Cost"].map((w,i)=>{ const h=[.75,.45,.6][i]*70*go(t,.8+i*.3,1.6+i*.3)+4*Math.sin(t*1.5+i*2); return `<rect x="${64+i*92}" y="${f(180-h)}" width="48" height="${f(Math.max(1,h))}" fill="${["#2E75D6","#c40000","#00843C"][i]}" stroke="${INK}" stroke-width="2"/>`+big(88+i*92,204,w,17); }).join("")};
C["e-lechat#hb"]={p:"Follow the molecules in the ammonia equilibrium as you change the conditions.",
  say:"This container has nitrogen, hydrogen and ammonia in it at the same time. Add a stress, predict the shift, and count the molecules before and after to see whether you were right.",
  art:t=>box(60,26,240,150,"#f3f9fd")+mol(100,66,[[0,0,"N",0,16],[30,0,"N",[0,0],16]])+[[196,58],[96,136],[236,148]].map(q=>mol(q[0],q[1],[[0,0,"H",0,12],[21,0,"H",[0,0],12]])).join("")+mol(252,92,[[0,0,"N",0,17],[-24,14,"H",[0,0],11],[24,14,"H",[0,0],11],[0,-26,"H",[0,0],11]])+big(180,200,"Which way will it shift?",18)};
C["e-lechat#sg"]=C["e-practice#a2"]={p:"Predict how an equilibrium shifts when it is disturbed.",
  say:"An equilibrium shifts in the direction that partly undoes the change. Read the equation and the stress, choose the direction, and decide whether the substance increases or decreases.",
  art:t=>show(go(t,.2,.7),big(76,108,"A + B",32)+revA(150,99)+big(280,108,"C",32))+show(go(t,1.2,1.7),big(120,176,"Left?",22)+big(240,176,"Right?",22))};
C["e-practice#a3"]=Object.assign(SHIFT("Predict and test how an equilibrium responds to each kind of stress.","You can change the amount of a gas, the temperature or the pressure in this container. Predict what each change will do, and then try it to check your prediction.","Choose a stress"),{});
C["e-soleq#tr"]={p:"Find out whether a saturated solution is still dissolving at equilibrium.",
  say:"The solid at the bottom of a saturated solution never seems to change. Add a crystal with radioactive ions in it, and use a detector to find out whether any of its ions get into the water.",
  art:t=>{ const u=go(t,1,3.4); return beak(70,48,150,136,.82,solid(92,168,7,1,18,8,"#ffd200",t,.2)+[0,1,2].map(i=>`<circle cx="${100+i*42}" cy="${f(160-u*(30+i*20))}" r="8" fill="#ffd200" stroke="#7300C3" stroke-width="3.5"/>`).join(""))+box(256,84,80,58,"#dfe5e9")+`<rect x="266" y="94" width="60" height="26" fill="#16323a"/>`+`<text x="296" y="113" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-weight="700" font-size="16" fill="#9df0c2">?</text>`+big(296,166,"Detector",16); }};
C["e-soleq#eb"]={p:"Write the equation for an ionic solid dissolving in water.",
  say:"A solid that barely dissolves still sends a few ions into the water. Split each compound into its ions, and use coefficients to show how many of each one it makes.",
  art:eqb("BaSO₄(s) ⇌ ? + ?","Which ions does it make?",{fs:31})};
C["e-soleq#st"]={p:"Find out how a saturated solution responds when it is disturbed.",
  say:"Le Châtelier’s principle works for dissolving too. Choose a change, predict what will happen to the solid and the ions, and use the bars to compare the amounts before and after.",
  art:t=>beak(34,46,140,136,.82,spots(42,80,124,58,6,["#00647D","#E00000","#E00000"],t,8)+solid(56,172,6,1,18,8,"#fff",t,.2))+["Ca²⁺","OH⁻"].map((w,i)=>`<rect x="${226+i*58}" y="${f(122-i*34+12*Math.sin(t*1.4+i))}" width="34" height="${f(48+i*34-12*Math.sin(t*1.4+i))}" fill="${["#00647D","#E00000"][i]}" stroke="${INK}" stroke-width="2"/>`+big(243+i*58,196,w,17)).join("")};
C["e-soleq#sg"]={p:"Decide whether a change makes more solid or less solid in a saturated solution.",
  say:"If ions are added to a saturated solution, some of them have to go somewhere. Read each change, decide which way the equilibrium shifts, and choose what happens to the solid.",
  art:bins(["More solid","Less solid"],{fs:20})};

C["th-why#dir"]={p:"Put pictures in the order that things happen on their own.",
  say:"You would know right away if a video of a glass breaking was playing backward. Look at the two pictures for each event, and put them in the order that happens without any help.",
  art:t=>[0,1].map(i=>show(go(t,.3+i*.6,.8+i*.6),box(28+i*164,40,140,120,"#fff")+`<path d="M${36+i*164} 78Q${78+i*164} 80 ${98+i*164} 116T${160+i*164} 150" fill="none" stroke="#00843C" stroke-width="4"/>`+ball2(i?316:52,i?130:66,11,"#2E75D6",""))).join("")+show(go(t,1.7,2.2),big(180,196,"Which comes first?",20))};
C["th-why#val"]={p:"See what happens to the energy of a ball as it settles at the bottom of a valley.",
  say:"A ball in a bowl rolls back and forth and finally stops at the bottom. Let the ball go, and follow where its energy has gone by the time it stops moving.",
  art:t=>{ const a=Math.cos(t*2.6)*Math.exp(-t*.28), x=180+a*118; return `<path d="${Array.from({length:41},(_,i)=>(i?"L":"M")+(40+i*7)+" "+f(60+116*(1-Math.pow((i-20)/20,2)))).join("")}" fill="none" stroke="${INK}" stroke-width="4"/>`+ball2(x,60+116*(1-Math.pow((x-180)/140,2))-15,13,"#2E75D6",""); }};
C["th-why#mix"]={p:"Find out whether a reaction that absorbs heat can happen on its own.",
  say:"When these two solids are stirred together, the beaker gets cold enough to freeze to a wet piece of wood. Make a prediction, mix them, and find out why the reaction happens anyway.",
  art:t=>beak(84,40,130,128,.55,spots(92,104,114,58,14,["#fff","#dfe5e9"],t,8),"#eef3f6")+`<rect x="60" y="169" width="178" height="16" fill="#b9854f" stroke="${INK}" stroke-width="2.5"/>`+thermo(292,34,106,.62-go(t,.8,3)*.5)};
C["th-why#rnd"]={p:"Find out where random motion takes a particle.",
  say:"If someone opens a bottle of perfume, you can soon smell it across the room, even though no particle is trying to get to you. Let the particle move at random, and keep track of where it goes.",
  art:t=>{ let x=180,y=104,d=`M${x} ${y}`; const N=Math.min(34,Math.floor(t*8)); for(let i=0;i<N;i++){ const k=[0,1,3,0,2,1,1,0,3,2,2,1,0,0,3,1,2,3,3,0,1,1,0,2,3,0,0,1,2,2,1,0,3,3][i]; x+=[22,0,-22,0][k]; y+=[0,20,0,-20][k]; x=Math.max(80,Math.min(280,x)); y=Math.max(44,Math.min(164,y)); d+=`L${x} ${y}`; } return box(60,26,240,156,"#f3f9fd")+`<path d="${d}" fill="none" stroke="#7a868d" stroke-width="2.5"/>`+ball2(x,y,10,"#E8590C",""); }};
C["th-why#frc"]={p:"Identify the driving force that favors a change.",
  say:"A fire releases energy, and a melting ice cube spreads its particles out. Each of these changes has something that favors it. Decide which driving force is at work in each example.",
  art:bins(["Lower energy","More disorder"],{fs:19})};
C["th-laws#z"]={p:"Find out what happens to the temperatures of two objects that are touching.",
  say:"A cold spoon and a hot cup of tea end up at the same temperature if you leave them together. Set the temperatures of two blocks, predict where they will end up, and put them in contact.",
  art:C["t-heat#equil"].art};
C["th-laws#f"]={p:"Keep track of the heat and the work that go into and out of a gas.",
  say:"You can warm up a gas by heating it, and you can also warm it up by squeezing it. Add heat or do work, and use the signs to find the change in the energy of the gas.",
  art:t=>{ const u=.5-.5*Math.cos(t*1.2), y=54+u*30; return `<path d="M120 30V170H240V30" fill="#fdecea" stroke="${INK}" stroke-width="3"/>`+gas(123,y+14,114,154-y,7,t,{r:7,v:.7})+`<rect x="121.5" y="${f(y)}" width="117" height="13" fill="#7a868d" stroke="${INK}" stroke-width="2"/><path d="M180 ${f(y)}V14" stroke="${INK}" stroke-width="6"/>`+arrow(116,140,0,56,28)+big(66,182,"Heat",18)+big(290,60,"Work",18); }};
C["th-laws#s"]={p:"Find out how likely it is that spread-out particles will go back where they started.",
  say:"Air never collects on one side of a room by itself, but no law of motion says it can’t. Open the valve, and count how often every particle is back on the left side.",
  art:t=>{ const u=t>1.4; return `<rect x="28" y="40" width="304" height="124" fill="#f3f9fd" stroke="${INK}" stroke-width="3"/>`+(u?gas(30,42,300,120,9,t-1.4,{r:8,v:.8}):gas(30,42,146,120,9,t,{r:8,v:.8}))+`<path d="M180 40V${u?78:164}M180 126V164" stroke="${INK}" stroke-width="5"/>`+big(180,196,u?"Open":"Closed",18); }};
C["th-enthalpy#ss"]=C["th-practice#a4"]={p:"Decide whether a process is endothermic or exothermic from the temperature of the surroundings.",
  say:"An athlete’s instant cold pack is at room temperature until someone squeezes it. Choose a pack, squeeze it, and use the thermometer to decide which way the heat is moving.",
  art:t=>{ const b=Math.sin(t*5)*(t>1&&t<2.2?4:0); return `<path d="M50 ${f(60+b)}Q130 ${f(46-b)} 210 ${f(60+b)}V${f(150-b)}Q130 ${f(164+b)} 50 ${f(150-b)}Z" fill="#a8cdf0" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="130" cy="106" rx="40" ry="24" fill="#e3f2fb" stroke="${INK}" stroke-width="2.5"/>`+big(130,112,"Water",16)+thermo(276,32,108,.5)+show(go(t,2,2.5),big(318,96,"?",34)); }};
C["th-enthalpy#heat2"]={p:"Decide which way heat moves between a system and its surroundings.",
  say:"Your hand feels cold when you hold an ice cube, because heat is leaving your hand. Read about each process, choose the direction of the heat, and decide whether it is endothermic or exothermic.",
  art:C["r-systems#flow"].art};
C["th-entropy#eg"]=C["th-practice#a1"]={p:"Decide whether entropy increases or decreases.",
  say:"A gas has more entropy than a liquid, because its particles can be arranged in many more ways. Compare each pair, and decide what happens to the system and to its surroundings.",
  art:t=>phase("s",60,48,t)+phase("g",208,48,t)+show(go(t,1,1.5),big(180,190,"Which has more entropy?",20))};
C["th-geq#gc"]={p:"Find out where a reaction stops changing on a graph of free energy.",
  say:"A ball rolls downhill until it reaches the lowest point, and a reaction mixture does something similar. Set ΔG°, start the reaction from different places, and find where it settles.",
  art:t=>{ const q=.1+.52*go(t,.6,2.8), Y=v=>150-Math.pow((v-.62)/.62,2)*96; return `<path d="M52 24V176H336" fill="none" stroke="${INK}" stroke-width="2.5"/><g transform="translate(34 100) rotate(-90)">${big(0,0,"Free energy",16)}</g><path d="${Array.from({length:41},(_,i)=>(i?"L":"M")+f(66+i*6.4)+" "+f(Y(i/40))).join("")}" fill="none" stroke="${INK}" stroke-width="3.5"/>`+ball2(66+q*256,Y(q)-11,10,"#E8590C","")+big(98,200,"Reactants",16)+big(292,200,"Products",16); }};
C["th-gibbs#gl"]=C["th-practice#a3"]={p:"Find out how enthalpy, entropy and temperature decide whether a reaction happens on its own.",
  say:"Ice melts on its own at room temperature but not in the freezer. Change ΔH, ΔS and the temperature, and look for the combinations that make ΔG negative.",
  art:probs("ΔG = ΔH − TΔS",["ΔH","T","ΔS"],38)};
C["th-spont#sg"]=C["th-practice#a2"]={p:"Use the signs of ΔH and ΔS to decide whether a process is spontaneous.",
  say:"Water freezes on its own at −10 °C but not at 10 °C. For each process, decide whether heat is absorbed or released and whether entropy goes up or down, and then use the temperature.",
  art:t=>cards(t,[[36,30,132,56,"ΔH: + or −?","#e2f4f8",18],[192,30,132,56,"ΔS: + or −?","#e2f4f8",18]],{gap:.6})+show(go(t,1.6,2.1),big(180,152,"Spontaneous?",27))};
C["th-spont#sp2"]={p:"Sort processes by the signs of ΔH and ΔS, and see which ones depend on temperature.",
  say:"Some processes happen at any temperature, and others only happen when it is hot or cold enough. Put each process in its box, and then change the temperature to see which ones are spontaneous.",
  art:t=>[0,1,2,3].map(i=>show(go(t,.2+i*.4,.6+i*.4),box(48+(i%2)*134,24+(i>1?84:0),130,80,["#e2f4f8","#fff3df","#efe8f8","#fff"][i])+big(113+(i%2)*134,58+(i>1?84:0),"ΔH "+(i>1?"+":"−"),18)+big(113+(i%2)*134,84+(i>1?84:0),"ΔS "+(i%2?"−":"+"),18))).join("")};
C["th-soln#side"]={p:"Predict why some solids dissolve in water and others don’t.",
  say:"Potassium chloride absorbs heat when it dissolves, but it still dissolves. Choose the side you agree with, and then use the evidence on this page to decide whether to change your mind.",
  art:bins(["Agree","Disagree"],{fs:22})};
C["th-soln#calc"]=CALC("Calculate ΔG for different solids dissolving in water.","ΔH is measured in kilojoules, but ΔS is measured in joules, so change one of them before you subtract. Calculate ΔG for each solid, and use its sign to decide whether it dissolves well.","ΔG = ΔH − TΔS",["ΔH in kJ","298 K","ΔS in J"],38);
C["th-soln#heat"]={p:"Find out how temperature changes ΔG for a solid dissolving in water.",
  say:"More of some solids will dissolve if you heat the water. Move each mixture between the ice bath and the hot plate, and watch how the −TΔS part of the equation changes.",
  art:t=>{ const u=.5+.36*Math.sin(t*1.1); return beak(60,46,130,130,.82,spots(68,82,114,60,Math.round(4+u*6),["#004D9A","#FF8BBB"],t,8)+solid(84,164,Math.round(7-u*4),1,18,8,"#fff",t,.2))+thermo(274,32,108,u); }};
C["sol-lattice#pull"]={p:"Find out what makes the ions of a solid hard to pull apart.",
  say:"Table salt melts at about 800 °C, but magnesium oxide doesn’t melt until about 2,850 °C. Pull different pairs of ions apart, and compare how their charges and sizes change the energy it takes.",
  art:t=>{ const g=26+go(t,.8,3)*62; return ionC(180-g,106,24,"Na","+")+ionC(180+g+6,106,32,"Cl","−")+thin(180-g-66,106,180,0.01,"#fff").replace(/.*/,"")+arrow2(180+g+46,106,180+g+82)+`<path d="M${f(180-g-32)} 106H${f(180-g-68)}M${f(180-g-57)} 97L${f(180-g-68)} 106L${f(180-g-57)} 115" fill="none" stroke="${INK}" stroke-width="3"/>`; }};
C["sol-lattice#rank"]={p:"Put ionic solids in order of lattice energy.",
  say:"Ions with larger charges attract each other more strongly, and so do ions that are closer together. Check the charges first, then the sizes, and put the solids in order.",
  art:tiles(["NaCl","MgO","KBr"],"Least to greatest?")};
C["sol-lattice#rank"].art=t=>["NaCl","MgO","KBr"].map((s,i)=>show(go(t,.3+i*.5,.8+i*.5),box(26+i*106,54,96,76,"#e2f4f8")+big(74+i*106,102,s,28))).join("")+show(go(t,1.9,2.4),big(180,180,"Least to greatest?",21));
C["sol-hydration#cu"]={p:"Find out what happens when water is removed from blue crystals and added back.",
  say:"These copper(II) sulfate crystals are blue because water is trapped inside them. Heat the crystals to drive the water off, add water again, and pay attention to the temperature each time.",
  art:t=>{ const u=go(t,.8,3), k=(a,b)=>Math.round(a+(b-a)*u); return `<path d="M96 128H264L244 160H116Z" fill="#fff" stroke="${INK}" stroke-width="3"/>`+[0,1,2,3,4,5,6,7].map(i=>`<path d="M${122+i*15} 127l9 -${16+(i%3)*8}l9 ${16+(i%3)*8}Z" fill="rgb(${k(30,240)},${k(120,244)},${k(220,248)})" stroke="${INK}" stroke-width="2"/>`).join("")+[0,1,2].map(i=>{ const q=(t*.6+i/3)%1; return `<path d="M${150+i*30} ${f(88-q*34)}q7 -7 0 -14t0 -14" fill="none" stroke="#7a868d" stroke-width="3" opacity="${f((1-q)*u)}"/>`; }).join("")+fire(172,212,.55); }};
C["sol-hydration#sur"]={p:"Compare how strongly water is attracted to different ions.",
  say:"Water molecules move in around an ion as soon as it enters the water, and energy is released. Compare two ions at a time, and find out how size and charge change the amount of energy.",
  art:C["b-imf#orient"].art};
C["sol-hydration#match"]={p:"Match ions to their hydration energies.",
  say:"A small ion with a large charge attracts water very strongly. Compare the charge and the radius of each ion, and use them to decide which hydration energy belongs to it.",
  art:t=>show(go(t,.3,.8),ionC(70,96,19,"Mg","2+")+ionC(176,96,28,"Na","+")+ionC(284,96,36,"K","+"))+show(go(t,1.3,1.8),big(180,180,"Which releases the most energy?",19))};
C["sol-enthalpy#pred"]={p:"Use lattice energy and hydration energy to predict whether water gets warmer or colder.",
  say:"It takes energy to pull a solid’s ions apart, and energy is released when water surrounds them. Compare the two amounts for each solid, and predict what the thermometer will do.",
  art:t=>show(go(t,.3,.8),thin(96,46,-90,104,UPE)+big(96,184,"Pull apart",17))+show(go(t,1,1.5),thin(196,150,90,104,DNE)+big(196,184,"Surround",17))+show(go(t,1.8,2.3),thermo(284,40,96,.5)+big(326,100,"?",32))};
C["sol-enthalpy#lb"]={p:"Measure the heat of dissolving, and compare it with your calculation.",
  say:"You predicted an enthalpy of solution from two other values. Dissolve the solid in a calorimeter, measure the temperature change, and find out how close the prediction was.",
  art:C["t-calorimetry#lab"].art};
C["sol-enthalpy#calcpad"]={p:"Set up a calculation for the enthalpy of solution.",
  say:"Lattice energy is positive because it is absorbed, and hydration energy is negative because it is released. Add them for lithium chloride, and keep track of the signs.",
  art:t=>show(go(t,.2,.7),big(180,66,"848 + (−884)",30))+show(go(t,1.1,1.6),big(180,140,"= ? kJ/mol",30))};
["sol","k","e","th"].forEach((k,i)=>{ const u=["solutions","reaction rates","equilibrium","energy and entropy"][i]; C[k+"-practice#a"+(k==="sol"?"-ccc":"0")]=Object.assign({},C["practice#a-ccc"],{p:k==="sol"?"Use real data to answer questions about solutions.":C["practice#a-ccc"].p,say:k==="sol"?"The U.S. Geological Survey measures oxygen in rivers and salt in the ocean. Read values from the graphs and tables, and use them to answer each question.":"Each question describes a real situation. Use the data and what you know about "+u+" to explain what is happening."}); });
/* ---- Units 13 to 15 ---- */
const ncl=(x,y,p,n,R)=>A.nucleusSVG(x,y,p,n,{maxDraw:300,maxR:R}), alph=(x,y)=>ncl(x,y,2,2,19), beta=(x,y,r=11)=>ball(x,y,r,"electron"), neu=(x,y,r=11)=>ball(x,y,r,"neutron"), pro=(x,y,r=11)=>ball(x,y,r,"proton");
const wavy=(x,y,L,t=0)=>{ let d=""; for(let i=0;i<=L;i+=2) d+=(i?"L":"M")+f(x+i)+" "+f(y+Math.sin((i-t*30)/7)*8); return `<path d="${d}" fill="none" stroke="#7048e8" stroke-width="3.5"/>`; };
const iso=(x,y,a,z,s,k=44)=>{ const T=(X,Y,S,F,A)=>`<text x="${f(X)}" y="${f(Y)}" text-anchor="${A}" font-family="InterSupSub,Inter,Arial,sans-serif" font-weight="700" font-size="${F}" fill="${INK}">${S}</text>`; return T(x,y,s,k,"start")+T(x-3,y-k*.45,a,k*.5,"end")+T(x-3,y+k*.16,z,k*.5,"end"); };
const drop=(x,y,t,k,g)=>show(go(t,.2,.7),big(180,y||80,k,g||28));
/* a pH scale with 0, 7 and 14 marked */
const scale=(x,y,w,m)=>{ const col=["#c40000","#e8590c","#ffb000","#ffe066","#8bc34a","#2f9e44","#2E75D6","#5b3fc0"], k=w/8; return col.map((c,i)=>`<rect x="${f(x+i*k)}" y="${y}" width="${f(k+.5)}" height="30" fill="${c}"/>`).join("")+`<rect x="${x}" y="${y}" width="${w}" height="30" fill="none" stroke="${INK}" stroke-width="2.5"/>`+[[0,"0"],[.5,"7"],[1,"14"]].map(q=>big(x+w*q[0],y+52,q[1],18)).join("")+(m==null?"":`<path d="M${f(x+w*m/14)} ${y-4}l-10 -18h20Z" fill="${INK}"/>`); };
const tube=(x,y,c,h=100)=>`<path d="M${x} ${y+30}V${y+h-15}A15 15 0 0 0 ${x+30} ${y+h-15}V${y+30}Z" fill="${c}"/><path d="M${x} ${y}V${y+h-15}A15 15 0 0 0 ${x+30} ${y+h-15}V${y}" fill="none" stroke="${INK}" stroke-width="3"/>`;
const hyd=(x,y,k=1)=>mol(x,y,[[0,0,"O",0,17*k],[-19*k,12*k,"H",[0,0],11*k],[19*k,12*k,"H",[0,0],11*k],[0,-22*k,"H",[0,0],11*k]])+`<circle cx="${f(x+22*k)}" cy="${f(y-20*k)}" r="9" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`+big(x+22*k,y-20*k+5,"+",14);
const hox=(x,y,k=1)=>mol(x,y,[[0,0,"O",0,17*k],[23*k,0,"H",[0,0],11*k]])+`<circle cx="${f(x-12*k)}" cy="${f(y-22*k)}" r="9" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`+big(x-12*k,y-22*k+5,"−",14);
const bulb=(x,y,on)=>(on?`<circle cx="${x}" cy="${y}" r="30" fill="#ffe28a" opacity=".6"/>`:"")+`<path d="M${x-8} ${y+16}Q${x-20} ${y+4} ${x-17} ${y-6}A18 18 0 0 1 ${x+17} ${y-6}Q${x+20} ${y+4} ${x+8} ${y+16}Z" fill="${on?"#ffd200":"#fff"}" stroke="${INK}" stroke-width="2.5"/><rect x="${x-8}" y="${y+16}" width="16" height="12" fill="#7a868d" stroke="${INK}" stroke-width="2"/>`;
const flask=(x,y,c)=>`<path d="M${x-29} ${y+34}L${x-45} ${y+72}H${x+45}L${x+29} ${y+34}Z" fill="${c}"/><path d="M${x-12} ${y}V${y+18}L${x-45} ${y+72}H${x+45}L${x+12} ${y+18}V${y}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
const buret=(x,u,t,c="#cbe6f8")=>`<rect x="${x-9}" y="${f(14+u*60)}" width="18" height="${f(76-u*60)}" fill="${c}"/><path d="M${x-9} 10V90L${x-3} 100V112M${x+9} 10V90L${x+3} 100V112" fill="none" stroke="${INK}" stroke-width="2.5"/><rect x="${x-13}" y="98" width="26" height="6" fill="${INK}"/>`+[0,1,2,3,4].map(i=>`<path d="M${x+2} ${20+i*15}H${x+9}" stroke="${INK}" stroke-width="1.5"/>`).join("")+(u>0&&u<1?`<circle cx="${x}" cy="${f(114+(t*60)%16)}" r="3" fill="#4f93c9"/>`:"");
const cell=(o={})=>beak(50,92,104,92,.72,"",o.a||"#e3f2fb")+beak(206,92,104,92,.72,"",o.b||"#a8cdf0")+`<rect x="92" y="56" width="20" height="104" fill="${o.c||"#7a868d"}" stroke="${INK}" stroke-width="2.5"/><rect x="248" y="56" width="20" height="104" fill="${o.d||"#d98a4a"}" stroke="${INK}" stroke-width="2.5"/><path d="M102 56V24H258V56" fill="none" stroke="${INK}" stroke-width="3"/>`+(o.nob?"":`<path d="M138 136V78Q138 70 146 70H214Q222 70 222 78V136" fill="none" stroke="${INK}" stroke-width="16"/><path d="M138 135V78Q138 70 146 70H214Q222 70 222 78V135" fill="none" stroke="#fff3df" stroke-width="11"/>`);
const flowE=t=>[0,1,2].map(i=>{ const q=((t*.35+i/3)%1); return beta(112+q*136,24,7); }).join("");
const LBL="Read what each part does, and put its name where it belongs. This drawing is on the Regents exam often, so practice until you can label it without the notes.";
const eq2=(a,b,fs=26)=>eqb(a,b,{fs,fs2:22});

C["ab-arrhenius#arr-anim"]={p:"See which ions an acid and a base add to water.",
  say:"Hydrogen chloride is a gas, and sodium hydroxide is a solid, but both make ions when they dissolve in water. Watch the particles of each one, and compare the ions that end up in the solution.",
  art:t=>{ const g=50*(1-go(t,.5,2.2)); return mol(96-g*.4,104,[[0,0,"Cl",0,27],[34,0,"H",[0,0],14]])+water(238+g*.4,98,1.25); }};
C["ab-arrhenius#arr-sort"]=C["ab-practice#a1"]={p:"Decide whether a substance is an Arrhenius acid, an Arrhenius base or neither.",
  say:"Not every formula with an H in it is an acid, and not every OH makes a base. Decide which ion each substance would release in water, and then put it in the correct group.",
  art:bins(["Acid","Base","Neither"],{fs:19})};
C["ab-props#hl"]={p:"Test four household solutions to find out which ones are acids and which are bases.",
  say:"Lemon juice, soap and vinegar are all found in a kitchen, but they don’t all react the same way. Run every test on each clear liquid, record the results, and sort the solutions.",
  art:t=>[0,1,2,3].map(i=>show(go(t,.2+i*.3,.6+i*.3),tube(58+i*72,40,"#e3f2fb",112)+big(73+i*72,182,"ABCD"[i],22))).join("")};
C["ab-props#ab-sort"]={p:"Use properties to decide whether something describes an acid or a base.",
  say:"Lemons taste sour, and soap feels slippery. Each of those properties belongs to one group. Read each description, and decide whether it fits an acid or a base.",art:bins(["Acid","Base"],{fs:24})};
C["ab-bronsted#bl-anim"]={p:"Follow a hydrogen ion as it moves from one particle to another.",
  say:"In these reactions, an acid and a base are really just trading an H⁺. Pick one hydrogen ion, follow it through the reaction, and find out which particle gives it away and which one takes it.",
  art:t=>{ const u=go(t,1,2.6); return atom(96,108,34,"Cl")+water(268,100,1.3)+atom(134+u*78,108-Math.sin(u*Math.PI)*34,14,"H"); }};
C["ab-bronsted#eqa"]={p:"Find the acid and the base in an equation.",
  say:"Compare each reactant with the product it turns into. If it lost an H⁺, it was the acid, and if it gained one, it was the base. Click the acid first and then the base.",
  art:eq2("NH₃ + H₂O ⇌ NH₄⁺ + OH⁻","Which one gave away an H⁺?",24)};
C["ab-lewis#ma"]={p:"Follow a pair of electrons as it forms a new bond.",
  say:"Ammonia can react with something that has no H⁺ to give it. Watch the unshared pair of electrons on nitrogen, and find out which particle gives the pair and which one accepts it.",
  art:t=>{ const g=34*(1-go(t,.7,2.4)); return mol(110-g*.6,108,[[0,0,"N",0,24],[-20,-32,"H",[0,0],13],[-37,6,"H",[0,0],13],[-14,34,"H",[0,0],13]])+beta(144-g*.4,101,5)+beta(144-g*.4,115,5)+mol(196+g,108,[[0,0,"B",0,21],[16,-38,"F",[0,0],17],[42,6,"F",[0,0],17],[12,42,"F",[0,0],17]]); }};
C["ab-lewis#lws"]={p:"Decide whether a particle is a Lewis acid or a Lewis base.",
  say:"Picture the Lewis structure of each particle. If it has an unshared pair that it can give, it can be a base, and if it has room for a pair, it can be an acid.",art:bins(["Lewis acid","Lewis base"],{fs:21})};
C["ab-strength#sl"]={p:"Find out what makes one acid strong and another acid weak.",
  say:"Vinegar and stomach acid are both acids, but you can safely put only one of them on a salad. Test four acids with the same concentration, and compare their particles, pH and conductivity.",
  art:t=>beak(34,58,120,122,.8,spots(42,92,104,80,7,["#E00000","#FF8BBB"],t,7))+beak(206,58,120,122,.8,spots(214,92,104,80,7,"#7a868d",t,7))+bulb(94,34,t>1)+bulb(266,34,false)};
C["ab-strength#sw-anim"]={p:"Compare what happens to the particles of a strong acid and a weak acid in water.",
  say:"HCl and HF look almost the same on paper, but one of them is a strong acid and the other is weak. Step through both of them, and look closely at which particles are left at the end.",
  art:t=>mol(74,104,[[0,0,"Cl",0,27],[34,0,"H",[0,0],14]])+mol(236,104,[[0,0,"F",0,24],[31,0,"H",[0,0],14]])+show(go(t,1,1.5),big(92,170,"Strong?",20)+big(252,170,"Weak?",20))};
C["ab-strength#sd"]={p:"Test two solutions to find out which one is the strong acid or base.",
  say:"These two solutions have the same concentration and look exactly the same. Run at least two tests on them, and use the results to decide which one ionizes completely.",
  art:t=>beak(44,48,116,120,.75)+beak(200,48,116,120,.75)+big(102,126,"A",34)+big(258,126,"B",34)+show(go(t,1,1.5),big(180,202,"Which one is strong?",20))};
C["ab-strength#ps"]={p:"Use a particle diagram to identify the substance that was dissolved.",
  say:"A strong acid, a weak acid and sugar all leave different particles in the water. Look for molecules that are still whole and for ions, and use them to decide what was dissolved.",
  art:t=>beak(90,34,180,150,.86,ionC(136,96,18,"Cl","−")+hyd(220,92,.8)+hyd(140,150,.8)+ionC(218,148,18,"Cl","−"))};
C["ab-strength#swg"]={p:"Classify substances as strong electrolytes, weak electrolytes or nonelectrolytes.",
  say:"Sports drinks conduct electricity, but sugar water doesn’t. Decide whether each substance makes a lot of ions in water, only a few, or none at all.",art:bins(["Strong","Weak","None"],{fs:20})};
C["ab-neutral#neu-anim"]={p:"See what the ions from an acid and a base do when they meet.",
  say:"An acid and a base can both be dangerous, but together they can make salt water. Step through one collision between a hydronium ion and a hydroxide ion, and watch where the H⁺ goes.",
  art:t=>{ const g=46*(1-go(t,.5,2.2)); return hyd(118-g*.7,110,1.35)+hox(222+g*.7,110,1.35); }};
C["ab-neutral#mix"]={p:"Find out what is left when an acid and a base are mixed.",
  say:"Choose any acid and any base from the shelf, and pour them together. Then evaporate the water to see what stays behind, and use the ions to write its formula and balance the equation.",
  art:t=>[["Acid","#fdecea",76],["Base","#e3f2fb",284]].map(q=>flask(q[2],30,q[1])+big(q[2],128,q[0],19)).join("")+show(go(t,.8,1.3),flask(180,104,"#ece5fa")+big(180,204,"What is left?",18))};
C["ab-neutral#sg"]=C["ab-practice#a3"]={p:"Choose the formula of the salt that an acid and a base make.",
  say:"The salt is made from the positive ion of the base and the negative ion of the acid. Find both ions, and choose the formula in which their charges add up to zero.",
  art:eq2("2HBr + Ca(OH)₂ → 2H₂O + ?","Which salt forms?",25)};
C["ab-neutral#nig"]={p:"Write the net ionic equation for a reaction between an acid and a base.",
  say:"Some ions are in the beaker but never react. Split the dissolved substances into ions, cross out the ions that are the same on both sides, and write what is left.",
  art:t=>show(go(t,.2,.7),big(180,70,"H⁺ + Cl⁻ + Na⁺ + OH⁻",27)+big(180,124,"→ Na⁺ + Cl⁻ + H₂O",27))+show(go(t,1.3,1.8),big(180,184,"What can you cross out?",20))};
C["ab-conjugate#cjg"]=C["ab-practice#a2"]={p:"Label the acid, the base and their conjugates in an equation.",
  say:"After an acid gives away its H⁺, what is left could take an H⁺ back. Find the two pairs in each equation that differ by only one H⁺, and label all four substances.",
  art:t=>show(go(t,.2,.7),big(180,92,"HF + H₂O ⇌ F⁻ + H₃O⁺",26))+show(go(t,1.1,1.7),`<path d="M48 104V130H222V104M130 62V38H296V62" fill="none" stroke="#E8590C" stroke-width="3.5"/>`)};
C["ab-ph#php"]={p:"Compare the numbers of hydronium and hydroxide ions at each pH.",
  say:"Every water solution has both of these ions in it, even pure water. Click different pH values, and compare how many of each ion there are as you move along the scale.",
  art:t=>scale(50,146,260,3+4*(1+Math.sin(t))) +hyd(120,70,1.1)+hox(230,74,1.1)};
C["ab-ph#fg"]=C["ab-practice#a4"]={p:"Compare the hydronium ion concentrations of two solutions from their pH.",
  say:"A solution with a pH of 3 isn’t just a little more acidic than one with a pH of 5. Find how many steps apart they are on the scale, and work out how many times larger or smaller the concentration is.",
  art:t=>scale(50,84,260)+show(go(t,.7,1.2),`<path d="M106 78V56H143V78" fill="none" stroke="${INK}" stroke-width="3"/>`+big(124,44,"pH 3 and pH 5",18))+show(go(t,1.4,1.9),big(180,186,"How many times more H⁺?",21))};
C["ab-ph#oa"]={p:"Find out what carbon dioxide does to the pH of seawater.",
  say:"The ocean takes in some of the carbon dioxide that people release into the air. Predict what this does to the pH, add carbon dioxide to the seawater, and compare the results with your prediction.",
  art:t=>beak(70,46,150,136,.76,[0,1,2,3].map(i=>{ const q=(t*.35+i/4)%1; return `<circle cx="${100+i*30}" cy="${f(172-q*82)}" r="${4+i%2*2}" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`; }).join(""),"#a8cdf0")+big(145,208,"Seawater",18)+box(250,78,84,50,"#dfe5e9")+big(292,110,"pH ?",20)};
C["ab-indicators#ig"]=C["ab-practice#a5"]={p:"Use indicators to narrow down the pH of a solution.",
  say:"One indicator can’t tell you the exact pH, but it can tell you that the pH is above or below a certain number. Test the solution with more than one indicator, and mark the range that fits every color.",
  art:t=>[["#ffd200",.3],["#2E75D6",.8],["#f7a8c8",1.3]].map((q,i)=>show(go(t,q[1],q[1]+.5),tube(76+i*90,22,q[0],104))).join("")+scale(50,144,260)};
C["ab-indicators#strip"]={p:"Use indicator strips to find the pH range of a mystery solution.",
  say:"Each strip changes color over a different part of the pH scale. Dip a strip, compare it with its color range, and then choose the next strip so that it tells you something new.",
  art:t=>{ const u=go(t,.7,1.8); return beak(90,62,180,122,.62,"","#f3f9fd")+[["#ffd200","#2E75D6"],["#ffd200","#c40000"],["#fff","#d6409f"]].map((q,i)=>`<rect x="${126+i*44}" y="${f(6+u*70)}" width="20" height="84" fill="#fff" stroke="${INK}" stroke-width="2"/><rect x="${126+i*44}" y="${f(56+u*70)}" width="20" height="34" fill="${u>=1?q[1]:q[0]}" stroke="${INK}" stroke-width="2"/>`).join(""); }};
C["ab-calcph#pc"]={p:"Calculate pH and hydronium ion concentration.",
  say:"If a solution has an H⁺ concentration of 1 × 10⁻³ M, its pH is 3. Use the log button for concentrations that aren’t as simple, and use 10 to a power to go from pH back to the concentration.",
  art:probs("pH = −log[H"+`<tspan dy="-.4em" font-size="65%">+</tspan><tspan dy=".26em">]</tspan>`,["0.0032 M","pH = ?"],36)};
C["ab-calcph#pc"].art=t=>show(go(t,.2,.7),math(180,88,`pH = −log[H<tspan dy="-.4em" font-size="65%">+</tspan><tspan dy=".26em">]</tspan>`,38))+["0.0032 M","pH = ?"].map((q,i)=>show(go(t,1.1+i*.5,1.5+i*.5),box(54+i*132,140,120,46,"#e2f4f8")+big(114+i*132,170,q,19))).join("");
C["ab-poh#pc"]={p:"Use pOH and Kw to find the pH or an ion concentration.",
  say:"At 25 °C, the pH and the pOH of a solution always add up to 14.00. Decide what you know and what you need, and choose the shortest path between them.",
  art:t=>show(go(t,.2,.7),big(180,84,"pH + pOH = 14.00",32))+["pOH = 4.20","pH = ?"].map((q,i)=>show(go(t,1.1+i*.5,1.5+i*.5),box(54+i*132,136,120,46,"#e2f4f8")+big(114+i*132,166,q,18))).join("")};
C["ab-titration#lt"]={p:"Label the parts of a titration.",say:"In a titration, a solution that you know is added to one that you don’t know. "+LBL,
  art:t=>buret(150,.25,0)+flask(150,122,"#fdecea")+[[172,50],[204,164]].map((q,i)=>show(go(t,.7+i*.6,1.2+i*.6),`<path d="M${q[0]} ${q[1]}H238" stroke="${INK}" stroke-width="2"/>`+box(238,q[1]-17,80,34,"#fff")+big(278,q[1]+7,"?",20))).join("")};
C["ab-titration#tl"]={p:"Use a titration to find the concentration of an unknown solution.",
  say:"You know the concentration of one solution but not the other. Set up the buret and the flask, add the base slowly, and stop when the indicator changes. Then use the volumes to calculate the unknown.",
  art:t=>{ const u=go(t,.6,3.2); return buret(180,u*.7,t)+flask(180,126,u>=1?"#f7c6dc":"#e3f2fb"); }};
C["ab-titration#tg"]=C["ab-practice#a6"]={p:"Solve for an unknown concentration or volume in a titration.",
  say:"At the end of a titration, the moles of H⁺ equal the moles of OH⁻. Match each value in the problem with the acid or the base, put it into the equation, and solve for the one that is missing.",
  art:probs("M"+sb("a")+"V"+sb("a")+" = M"+sb("b")+"V"+sb("b"),["0.100 M","25.0 mL","? M"])};
C["ab-titration#calcpad"]={p:"Set up a titration calculation from the beginning.",
  say:"An inspector tests a vinegar to make sure that it has enough acetic acid in it. Write the equation, put in the values with their units, and solve for the molarity of the acid.",
  art:C["ab-titration#tg"].art};
const TC=(w,u=1)=>{ let d=""; const N=Math.round(80*u); for(let i=0;i<=N;i++){ const x=i/80; let y=w?(x<.5?.2+.16*Math.pow(x/.5,.35)+.05*x:.0):.07+.1*x; if(w){ y=x<.5?.21+.13*Math.pow(x/.5,.4):.9; } else y=x<.5?.07+.07*Math.pow(x/.5,3):.9; const k=1/(1+Math.exp(-(x-.5)*70)); const a=w?.21+.13*Math.pow(Math.min(x,.5)/.5,.4):.07+.07*Math.pow(Math.min(x,.5)/.5,3), b=.8+.1*Math.max(0,(x-.5)/.5); y=a*(1-k)+b*k; d+=(i?"L":"M")+f(60+i*3.3)+" "+f(170-y*140); } return `<path d="${d}" fill="none" stroke="${w?"#c40000":"#2E75D6"}" stroke-width="3.5"/>`; };
C["ab-titration#tc"]={p:"Find out how the pH changes during a titration.",
  say:"The first 20 mL of base changes the pH of this acid by less than one unit, but near the end, a few drops can change it by several units. Add the base slowly, and find where the curve gets steep and why.",art:t=>XY("Base added (mL)","pH")+TC(0,go(t,.4,3.4))};
C["ab-titration#lt-curve"]={p:"Label the important points on a titration curve.",
  say:"Each part of the curve tells you what is in the flask at that moment. Decide where there is extra acid, where there is extra base, and where the two are equal, and label each point.",
  art:t=>XY("Base added (mL)","pH")+TC(0)+[[90,158],[192,100],[290,52]].map((q,i)=>show(go(t,.6+i*.5,1+i*.5),`<circle cx="${q[0]}" cy="${q[1]}" r="6" fill="#E8590C" stroke="${INK}" stroke-width="2"/>`+big(q[0]+(i===1?24:0),q[1]+(i===2?34:i===0?-14:6),"?",22))).join("")};
C["ab-titration#tc2"]={p:"Compare the titration curves of a strong acid and a weak acid.",
  say:"Both acids have the same concentration and volume, so they need the same amount of base. Compare where the curves start, how they rise, and what the pH is at the equivalence point.",
  art:t=>XY("Base added (mL)","pH")+TC(0,go(t,.3,2))+TC(1,go(t,1.6,3.4))};
C["ab-kakb#kal"]={p:"Find out how the value of Ka is related to the number of molecules that ionize.",
  say:"In vinegar, fewer than 1 out of every 100 acetic acid molecules have ionized. Change the Ka of the acid, and compare the number of ions, the number of whole molecules and the pH.",
  art:t=>{ const u=.5+.5*Math.sin(t*1.1-1.5), n=1+Math.round(u*6); return beak(76,40,208,144,.86,Array.from({length:12},(_,i)=>{ const x=106+(i%4)*50, y=84+Math.floor(i/4)*38; return i*7%12<n?ball2(x-11,y,10,"#7a868d","")+ball2(x+13,y,6,"#0070C0",""):ball2(x,y,10,"#7a868d","")+ball2(x+13,y,6,"#0070C0",""); }).join("")); }};
C["ab-kakb#kq"]={p:"Use Ka and Kb values to decide which acid or base is stronger.",
  say:"These numbers are very small, so look at the exponents first. An exponent of −4 is larger than an exponent of −10. Compare the two values in each question, and choose the stronger substance.",
  art:t=>cards(t,[[28,50,144,82,"Ka = 10⁻⁴","#e2f4f8",22],[188,50,144,82,"Ka = 10⁻¹⁰","#e2f4f8",22]],{gap:.6})+show(go(t,1.7,2.2),big(180,180,"Which is stronger?",21))};
C["ab-kakb#ice-ab"]={p:"Use an ICE table to find the pH of a weak acid or a weak base.",
  say:"A weak acid doesn’t ionize completely, so you can’t get the pH straight from its molarity. Fill in the table, use Ka to solve for x, and then use x to find the pH.",art:ICE};
C["ab-buffers#bl"]={p:"Compare how pure water and a buffer respond when acid or base is added.",
  say:"Your blood has to stay at a pH of about 7.4, even after you exercise or eat something sour. Add the same amount of acid or base to both beakers, and compare how much the pH changes.",
  art:t=>["Water","Buffer"].map((w,i)=>show(go(t,.2+i*.5,.7+i*.5),beak(44+i*156,52,116,120,.75,"",i?"#ece5fa":"#cbe6f8")+big(102+i*156,122,"pH ?",24)+big(102+i*156,202,w,19))).join("")};

C["ec-redox#tr"]={p:"Follow the electrons as they move from one particle to another.",
  say:"When sodium reacts with chlorine, one electron moves from sodium to chlorine. Choose a reaction, follow the electrons, and keep track of how the charge of each particle changes.",
  art:t=>{ const u=go(t,.8,2.4); return atom(92,108,36,"Na")+atom(268,108,44,"Cl")+beta(134+u*82,108-Math.sin(u*Math.PI)*34,9); }};
C["ec-redox#or"]={p:"Decide whether a particle is oxidized or reduced.",
  say:"When iron rusts, its charge goes from 0 to +3. Look at how the charge changes in each example, decide whether electrons were lost or gained, and choose the word for it.",art:bins(["Oxidation","Reduction"],{fs:21})};
C["ec-oxnum#onb"]={p:"Learn how to assign oxidation numbers one step at a time.",
  say:"Oxygen is almost always −2 in a compound, so you can use it to find the number of the element next to it. Watch each rule being used, and check that the numbers add up to the charge.",
  art:t=>mol(180,84,[[0,0,"S",0,30],[-44,30,"O",[0,0],24],[44,30,"O",[0,0],24]])+show(go(t,.7,1.2),big(136,166,"−2",24)+big(224,166,"−2",24))+show(go(t,1.6,2.1),big(180,40,"?",30))};
C["ec-oxnum#on"]=C["ec-practice#a1"]={p:"Find the oxidation number of an element in a compound or ion.",
  say:"Start with the elements that have a rule, such as hydrogen and oxygen. Multiply each number by the number of atoms, and find the value that makes the total equal the charge.",
  art:t=>show(go(t,.2,.7),big(180,112,"KMnO₄",58))+show(go(t,1.1,1.6),big(166,46,"?",32)+big(180,178,"Mn = ?",24))};
C["ec-oxnum#rr"]={p:"Decide whether a reaction is a redox reaction.",
  say:"A reaction is only redox if electrons move, and oxidation numbers can show you that. Check each element on both sides of the equation, and look for a number that changes.",art:bins(["Redox","Not redox"],{fs:22})};
C["ec-half#hs"]={p:"Choose the half-reaction that is written correctly.",
  say:"In an oxidation half-reaction, the electrons are lost, so they are written with the products. Check where the electrons are, and make sure that the total charge is the same on both sides.",
  art:t=>cards(t,[[50,28,260,58,"Zn → Zn²⁺ + 2e⁻","#e2f4f8",22],[50,104,260,58,"Zn + 2e⁻ → Zn²⁺","#e2f4f8",22]],{gap:.6})+show(go(t,1.6,2.1),big(180,196,"Which one is correct?",20))};
const HG={p:"Write half-reactions and combine them into a balanced equation.",
  say:"The number of electrons lost has to equal the number gained. Put the electrons on the correct side of each half-reaction, and multiply if you need to before you add them together.",
  art:t=>show(go(t,.2,.7),big(180,70,"Al → Al³⁺ + ? e⁻",28))+show(go(t,1,1.5),big(180,136,"Cu²⁺ + ? e⁻ → Cu",28))};
C["ec-half#hg"]=C["ec-practice#a3"]=HG;
C["ec-balance#hg"]=Object.assign({},HG,{p:"Balance a redox equation so that the electrons lost equal the electrons gained.",say:"Aluminum loses three electrons, but a copper ion gains only two. Balance the electrons in each reaction, and then watch them move to check that none are left over."});
C["ec-half#build-half"]={p:"Write a half-reaction on your own.",
  say:"When zinc is put into copper(II) sulfate, the zinc slowly disappears into the solution. Write what happens to one zinc atom, and include the electrons that it loses.",
  art:t=>show(go(t,.2,.7),big(180,112,"Zn → ? + ?",40))};
C["ec-agents#rd"]=C["ec-practice#a2"]={p:"Find what was oxidized, what was reduced, and which substance is each agent.",
  say:"The oxidizing agent is the substance that gets reduced, so it takes the electrons. Use the oxidation numbers to find which reactant lost electrons and which one gained them, and then name the agents.",
  art:t=>show(go(t,.2,.7),big(180,94,"Mg + 2Ag⁺ → Mg²⁺ + 2Ag",26))+show(go(t,1.1,1.6),big(180,164,"Which one lost electrons?",21))};
C["ec-balance#bc"]={p:"Check whether a redox equation is balanced.",
  say:"An equation can have the same atoms on both sides and still not be balanced. Count the atoms first, then add up the charge on each side, and decide whether both of them match.",
  art:t=>show(go(t,.2,.7),big(180,76,"Cu + Ag⁺ → Cu²⁺ + Ag",27))+show(go(t,1.1,1.6),big(180,132,"Atoms?   Charge?",24))};
C["ec-balance#build-half"]={p:"Combine two half-reactions into one balanced equation.",
  say:"Aluminum loses three electrons, and each silver ion gains one. Multiply so that the electrons cancel, and write the overall equation without any electrons in it.",
  art:t=>show(go(t,.2,.7),big(180,62,"Al → Al³⁺ + 3e⁻",28)+big(180,112,"Ag⁺ + e⁻ → Ag",28)+`<path d="M60 130H300" stroke="${INK}" stroke-width="3"/>`)+show(go(t,1.2,1.7),big(180,178,"?",36))};
C["ec-balance-ab#build-acid"]={p:"Write balanced equations for redox reactions in an acidic solution.",
  say:"In an acidic solution, there is plenty of water and H⁺. Balance oxygen with water, balance hydrogen with H⁺, and then add electrons so that the charge matches.",
  art:t=>show(go(t,.2,.7),big(180,72,"NO₃⁻ → NO₂",32))+["H₂O","H⁺","e⁻"].map((q,i)=>show(go(t,1+i*.4,1.4+i*.4),box(42+i*96,122,84,48,"#e2f4f8")+big(84+i*96,154,q,22))).join("")};
C["ec-balance-ab#build-base"]={p:"Write balanced equations for redox reactions in a basic solution.",
  say:"In a basic solution, there is plenty of water and OH⁻. Balance oxygen with water, balance hydrogen with water and OH⁻, and then add electrons so that the charge matches.",
  art:t=>show(go(t,.2,.7),big(180,72,"NO₃⁻ → NO₂⁻",32))+["H₂O","OH⁻","e⁻"].map((q,i)=>show(go(t,1+i*.4,1.4+i*.4),box(42+i*96,122,84,48,"#e2f4f8")+big(84+i*96,154,q,22))).join("")};
C["ec-activity#act"]=C["ec-practice#a4"]={p:"Use the activity series to predict whether a metal will react with a solution.",
  say:"If you leave a copper wire in silver nitrate, silver crystals grow on it, but nothing happens if you put silver in copper(II) nitrate. Find both elements on Table J, make a prediction, and then test it.",
  art:t=>{ const u=go(t,1.2,3.2); return beak(100,56,160,126,.78,"","#e3f2fb")+`<rect x="168" y="20" width="24" height="140" fill="#d98a4a" stroke="${INK}" stroke-width="2.5"/>`+Array.from({length:Math.round(u*14)},(_,i)=>`<circle cx="${i%2?197:163}" cy="${96+Math.floor(i/2)*9}" r="6" fill="#dfe5e9" stroke="${INK}" stroke-width="1.5"/>`).join(""); }};
C["ec-battery#bb"]={p:"Find out how a reaction can be used to light a bulb.",
  say:"Zinc and copper(II) ions react as soon as they touch, and all you get is heat. Try the reaction in one beaker, then separate it into two beakers, and find out what is needed to light the bulb.",
  art:t=>cell({nob:t<1.4})+`<rect x="150" y="6" width="60" height="42" fill="#fff"/>`+bulb(180,22,t>2.2)};
C["ec-battery#ei"]={p:"Decide whether electrons or ions are moving in each part of a cell.",
  say:"Electrons can’t swim through a solution, and ions can’t move through a wire. Read about each part of the cell, and decide which kind of particle carries the charge there.",art:bins(["Electrons","Ions"],{fs:22})};
C["ec-voltaic#vl"]={p:"Build a voltaic cell and find out how each part of it works.",
  say:"Choose two metals, and use Table J to decide which one will lose electrons. Then show which way the electrons and ions move, and watch the cell run to see if you were right.",
  art:t=>cell()+show(go(t,.8,1.2),flowE(t))};
C["ec-voltaic#lv"]={p:"Label the parts of a voltaic cell.",say:LBL,
  art:t=>cell()+[[102,38],[258,38],[180,70]].map((q,i)=>show(go(t,.5+i*.5,.9+i*.5),box(q[0]-20,q[1]-15,40,30,"#fff")+big(q[0],q[1]+7,"?",20))).join("")};
C["ec-voltaic#vq"]={p:"Decide whether a description fits the anode or the cathode.",
  say:"One electrode in a voltaic cell gets smaller while the other one gets larger. Read each description, think about where the electrons are lost, and choose the electrode.",art:bins(["Anode","Cathode"],{fs:22})};
const ELC=t=>beak(90,70,180,112,.78,"","#e3f2fb")+`<rect x="126" y="54" width="20" height="100" fill="#7a868d" stroke="${INK}" stroke-width="2.5"/><rect x="214" y="54" width="20" height="100" fill="#7a868d" stroke="${INK}" stroke-width="2.5"/><path d="M136 54V24H168M224 54V24H192" fill="none" stroke="${INK}" stroke-width="3"/><path d="M170 10V38" stroke="${INK}" stroke-width="3.5"/><path d="M190 16V32" stroke="${INK}" stroke-width="6"/>`+[0,1,2,3,4,5,6,7,8].map(i=>{ const q=(t*.5+i/9)%1; return `<circle cx="${i%3?242:118}" cy="${f(150-q*52)}" r="2.6" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`; }).join("");
C["ec-electrolytic#el"]={p:"Use a battery to force a reaction that would not happen by itself.",
  say:"Gold-plated jewelry has a thin layer of gold on top of a cheaper metal. Connect the battery, predict what will form at each electrode, and find out which side the object has to be on to get coated.",
  art:t=>{ const u=go(t,1,3); return beak(90,70,180,112,.78,"","#e3f2fb")+`<rect x="126" y="54" width="20" height="100" fill="#dfe5e9" stroke="${INK}" stroke-width="2.5"/><path d="M136 54V24H168M224 54V24H192" fill="none" stroke="${INK}" stroke-width="3"/><path d="M170 10V38" stroke="${INK}" stroke-width="3.5"/><path d="M190 16V32" stroke="${INK}" stroke-width="6"/><circle cx="224" cy="102" r="15" fill="none" stroke="${INK}" stroke-width="11"/><path d="M224 60V88M224 116V160M224 148H238M224 158H236" stroke="${INK}" stroke-width="11"/><circle cx="224" cy="102" r="15" fill="none" stroke="${u>.5?"#dfe5e9":"#d98a4a"}" stroke-width="6"/><path d="M224 58V88M224 116V160M222 148H236M222 158H234" stroke="${u>.5?"#dfe5e9":"#d98a4a"}" stroke-width="6"/>`; }};
C["ec-electrolytic#le"]={p:"Label the parts of an electrolytic cell.",
  say:"An electrolytic cell has a battery in it, so energy is being put in. Label each part, and draw which way the battery pushes the electrons. Compare your labels with a voltaic cell.",
  art:t=>ELC(t)+[[100,42],[262,42],[180,130]].map((q,i)=>show(go(t,.5+i*.5,.9+i*.5),box(q[0]-18,q[1]-15,36,30,"#fff")+big(q[0],q[1]+7,"?",20))).join("")};
C["ec-electrolytic#ve"]=C["ec-practice#a5"]={p:"Decide whether a statement describes a voltaic cell, an electrolytic cell or both.",
  say:"A flashlight battery and a machine that plates silver both have an anode and a cathode. Ask whether each cell makes electricity or uses it, and decide where the statement belongs.",art:bins(["Voltaic","Electrolytic","Both"],{fs:16.5})};
C["ec-potentials#lad"]={p:"Find out how the voltage of a cell is related to the two half-reactions in it.",
  say:"A zinc and copper cell makes about 1.10 volts, but other pairs of metals make more or less. Join two half-cells, predict which one is reduced, and look for a pattern in the voltages.",
  art:t=>`<path d="M110 20V196M250 20V196" stroke="${INK}" stroke-width="4"/>`+[["Ag",36],["Cu",74],["Zn",138],["Mg",180]].map((q,i)=>show(go(t,.2+i*.3,.6+i*.3),`<path d="M110 ${q[1]}H250" stroke="${INK}" stroke-width="3"/>`+box(152,q[1]-14,56,28,"#e2f4f8")+big(180,q[1]+7,q[0],19))).join("")+show(go(t,1.8,2.3),A.U3&&A.U3.measure?"":"" )+show(go(t,1.8,2.3),big(302,112,"? V",26))};
C["ec-potentials#pg"]={p:"Calculate the standard potential of a cell.",
  say:"Look up both half-reactions in the table of standard reduction potentials. Reverse the one that happens at the anode, change its sign, and add the two values together.",
  art:t=>show(go(t,.2,.7),math(180,88,"E° = E°"+sb("red")+" + E°"+sb("ox"),35))+["0.34 V","0.76 V","? V"].map((q,i)=>show(go(t,1.1+i*.45,1.5+i*.45),box(18+i*112,148,100,42,"#e2f4f8")+big(68+i*112,175,q,17))).join("")};
C["ec-nernst#bat"]={p:"Find out why a battery runs down.",
  say:"A flashlight gets dimmer before the battery finally dies. Run this cell, watch the ion concentrations change, and find out what happens to the voltage as the copper(II) ions are used up.",
  art:t=>{ let d=""; const u=go(t,.4,3.4); for(let i=0;i<=100*u;i++){ const x=i/100; d+=(i?"L":"M")+f(60+i*2.6)+" "+f(44+13*Math.log((1+x*.9995)/(1-x*.9995))); } return XY("Time","Voltage")+`<path d="${d}" fill="none" stroke="#2E75D6" stroke-width="3.5"/>`; }};

C["n-reactions#rx"]={p:"Find out which nuclear changes turn one element into another.",
  say:"In 1919, Ernest Rutherford turned nitrogen into oxygen by hitting it with alpha particles. Add and remove particles from a nucleus, and find out which changes make a different element.",
  art:t=>{ const u=go(t,.6,2.4); return ncl(222,108,7,7,44)+alph(40+u*110,108); }};
C["n-reactions#nat"]={p:"Decide whether a nuclear reaction is natural or artificial.",
  say:"Uranium in the ground decays by itself, but new elements are made by firing particles at a nucleus. Look at what is on the left side of each equation, and decide which kind it is.",art:bins(["Natural","Artificial"],{fs:22})};
const NEQ=(A1,s,q)=>t=>show(go(t,.2,.7),iso(66,122,A1[0],A1[1],s,46)+arrow2(144,106,196)+big(258,120,"? + ?",38))+show(go(t,1.2,1.7),big(180,186,q,20));
C["n-reactions#build-nuclear"]={p:"Write the equation for the reaction that makes carbon-14.",
  say:"There is a little carbon-14 in every living thing, and it is made high in the atmosphere. Write each particle with its mass number and atomic number, and check that both totals match.",
  art:t=>show(go(t,.2,.7),iso(48,122,14,7,"N",42)+big(108,118,"+",32)+iso(142,122,1,0,"n",42)+arrow2(184,106,228)+big(290,120,"? + ?",34))};
C["n-equations#build-nuclear"]={p:"Write the equation for an alpha decay.",
  say:"Uranium-238 gives off an alpha particle, which has a mass number of 4 and a charge of 2. Take those away from uranium to find what is left, and write the complete equation.",art:NEQ([238,92],"U","Alpha decay")};
C["n-fission#build-nuclear"]={p:"Write the equation for a fission reaction.",
  say:"When uranium-235 absorbs a neutron and splits, a few extra neutrons are left over. Write the nuclei on each side, and use the mass numbers to find how many neutrons come out.",
  art:t=>show(go(t,.2,.7),iso(98,86,235,92,"U",40)+big(152,82,"+",30)+iso(190,86,1,0,"n",40)+arrow2(232,72,282))+show(go(t,1,1.5),big(180,162,"Ba + Kr + ? n",32))};
C["n-nucleus#nb"]={p:"Find out what holds a nucleus together and what pushes it apart.",
  say:"Protons repel one another because they are all positive, but most nuclei don’t fly apart. Add protons and neutrons, and compare the strong force with the repulsion between the protons.",
  art:t=>{ const g=5*Math.sin(t*2); return pro(144-g,106,30)+pro(216+g,106,30)+neu(180,142,30)+arrow2(256,106,300)+`<path d="M104 106H60M71 97L60 106L71 115" fill="none" stroke="${INK}" stroke-width="3"/>`; }};
C["n-stability#nb"]={p:"Find out which combinations of protons and neutrons are stable.",
  say:"Oxygen-16 has been here since before Earth formed, but oxygen-15 is half gone in about two minutes. Build nuclei with different numbers of neutrons, and see where each one lands on the graph.",
  art:t=>XY("Protons","Neutrons")+Array.from({length:Math.round(go(t,.3,2.6)*26)},(_,i)=>`<rect x="${62+i*9}" y="${f(160-i*3.4-i*i*.057)}" width="8" height="8" fill="${INK}"/>`).join("")+show(go(t,2.4,2.8),`<rect x="150" y="66" width="11" height="11" fill="#E8590C" stroke="${INK}" stroke-width="1.5"/>`+big(170,62,"?",22))};
C["n-decay#bq"]={p:"Repeat the experiment that led to the discovery of radioactivity.",
  say:"In 1896, Henri Becquerel put uranium salts on a photographic plate that was wrapped in black paper. Expose the plates in different ways, develop them, and find out what made the marks.",
  art:t=>{ const u=go(t,1,3); return `<rect x="96" y="40" width="168" height="136" fill="#2b3338" stroke="${INK}" stroke-width="3"/><path d="M130 84Q150 60 184 74T234 96Q230 140 190 142T134 128Z" fill="#fff" opacity="${f(u*.85)}"/>`+big(180,204,"What made this mark?",19); }};
C["n-decay#mc"]={p:"Use Marie Curie’s measurements to find out what affects the radiation from uranium.",
  say:"Marie Curie measured the radiation from many uranium compounds. Put each sample between the plates, add its reading to the graph, and look for what the readings depend on.",
  art:t=>`<rect x="40" y="70" width="110" height="10" fill="#7a868d" stroke="${INK}" stroke-width="2"/><rect x="40" y="134" width="110" height="10" fill="#7a868d" stroke="${INK}" stroke-width="2"/><rect x="66" y="122" width="58" height="12" fill="#ffd200" stroke="${INK}" stroke-width="2"/>`+big(95,176,"Uranium",17)+`<path d="M200 40V160H332" fill="none" stroke="${INK}" stroke-width="2.5"/>`+[[222,140],[246,122],[270,104],[294,84],[316,62]].map((q,i)=>show(go(t,.5+i*.4,.8+i*.4),`<circle cx="${q[0]}" cy="${q[1]}" r="6" fill="#2E75D6" stroke="${INK}" stroke-width="1.5"/>`)).join("")+big(266,184,"% uranium",17)};
C["n-decay#mg"]={p:"Find out whether radium gives off more than one kind of radiation.",
  say:"Radium sits in a block of lead with one small opening, so its radiation comes out in a narrow beam. Put a magnet around the beam, develop the plate, and find out what the beam was made of.",
  art:t=>`<path d="M120 196V128H168V168H192V128H240V196Z" fill="#7a868d" stroke="${INK}" stroke-width="3"/><rect x="170" y="156" width="20" height="12" fill="#ffd200" stroke="${INK}" stroke-width="2"/><rect x="66" y="64" width="42" height="48" fill="#c40000" stroke="${INK}" stroke-width="2.5"/><rect x="252" y="64" width="42" height="48" fill="#2E75D6" stroke="${INK}" stroke-width="2.5"/><text x="87" y="96" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-weight="700" font-size="22" fill="#fff">N</text><text x="273" y="96" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-weight="700" font-size="22" fill="#fff">S</text><path d="M180 154V${f(154-go(t,.6,2)*110)}" stroke="#E8590C" stroke-width="4" stroke-dasharray="8 5"/>`+show(go(t,2,2.4),big(180,34,"?",28))};
const SRC=t=>`<path d="M20 78H78V98H56V118H78V138H20Z" fill="#7a868d" stroke="${INK}" stroke-width="2.5"/><circle cx="50" cy="108" r="6" fill="#ffd200" stroke="${INK}" stroke-width="1.5"/>`;
C["n-properties#fd"]={p:"Find out which types of radiation have a charge.",
  say:"A charged particle is pulled toward the plate with the opposite charge. Send alpha, beta and gamma radiation between the plates, and use the path of each one to find its charge.",
  art:t=>{ const u=go(t,.5,2.4); return SRC(t)+`<rect x="120" y="36" width="170" height="16" fill="#c40000" stroke="${INK}" stroke-width="2"/><rect x="120" y="164" width="170" height="16" fill="#2E75D6" stroke="${INK}" stroke-width="2"/>`+["+","+","+"].map((q,i)=>`<text x="${150+i*56}" y="50" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-weight="700" font-size="17" fill="#fff">+</text><text x="${150+i*56}" y="177" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-weight="700" font-size="17" fill="#fff">−</text>`).join("")+`<path d="M80 108H${f(80+u*220)}" stroke="#E8590C" stroke-width="4" stroke-dasharray="8 5"/>`+show(go(t,2.3,2.7),big(324,116,"?",28)); }};
C["n-properties#bn"]={p:"Find out which materials stop each type of radiation.",
  say:"The X-ray technician stands behind a wall, but a sheet of paper is enough to stop some kinds of radiation. Put paper, aluminum and lead in front of each source, and compare what gets through.",
  art:t=>{ const u=go(t,.4,2.2); return SRC(t)+[["#fff",5,"Paper"],["#c9d1d6",14,"Aluminum"],["#7a868d",30,"Lead"]].map((q,i)=>`<rect x="${132+i*76-q[1]/2}" y="50" width="${q[1]}" height="116" fill="${q[0]}" stroke="${INK}" stroke-width="2"/>`+big(132+i*76,194,q[2],15)).join("")+`<path d="M80 108H${f(80+u*46)}" stroke="#E8590C" stroke-width="4" stroke-dasharray="8 5"/>`+show(go(t,2,2.4),big(170,116,"?",26)); }};
C["n-properties#cl"]={p:"Compare how strongly each type of radiation ionizes the air.",
  say:"Radiation is invisible, but in a cloud chamber you can see the trail that it leaves behind. Put each source into the chamber, and compare how thick, long and straight the tracks are.",
  art:t=>`<rect x="50" y="30" width="260" height="150" fill="#2b3338" stroke="${INK}" stroke-width="3"/><rect x="56" y="98" width="26" height="14" fill="#7a868d" stroke="#fff" stroke-width="1.5"/>`+[[-.35,120],[.05,150],[.3,130]].map((q,i)=>{ const u=go(t,.5+i*.6,1.1+i*.6); return Array.from({length:Math.round(u*q[1]/6)},(_,k)=>`<circle cx="${f(88+k*6)}" cy="${f(105+k*6*q[0]+Math.sin(k*3)*2)}" r="${3+k%2}" fill="#fff" opacity=".85"/>`).join(""); }).join("")};
C["n-radiation#cp"]={p:"Compare alpha, beta and gamma radiation in one table.",
  say:"One of these is the nucleus of a helium atom, one is an electron, and one isn’t a particle with mass at all. Put each card in the row where it belongs, and use the table to compare them.",
  art:t=>show(go(t,.2,.7),alph(80,58)+big(210,66,"Alpha",24))+show(go(t,.8,1.3),beta(80,112,14)+big(210,120,"Beta",24))+show(go(t,1.4,1.9),wavy(50,166,64,t)+big(210,174,"Gamma",24))};
C["n-radiation#un"]={p:"Identify the radiation from three unknown sources.",
  say:"Three sources have lost their labels. Test each one with paper, aluminum and lead, compare how much radiation gets through, and decide what each source gives off. One source could give off more than one kind.",
  art:t=>[1,2,3].map((n,i)=>show(go(t,.2+i*.5,.7+i*.5),`<path d="M${30+i*110} 74H${110+i*110}V150H${30+i*110}Z" fill="#7a868d" stroke="${INK}" stroke-width="3"/>`+`<text x="${70+i*110}" y="124" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-weight="700" font-size="32" fill="#fff">${n}</text>`+big(70+i*110,58,"?",26))).join("")};
C["n-equations#ds"]={p:"Predict what a radioactive isotope will turn into when it decays.",
  say:"Smoke detectors use americium-241, which gives off alpha particles and slowly turns into another element. Choose an isotope, predict its product and its radiation, and then watch it decay.",
  art:t=>{ const u=go(t,.8,2.6); return ncl(130,106,20,24,52)+alph(150+u*160,106-u*40); }};
C["n-equations#eq"]=C["n-practice#a1"]={p:"Find the missing particle in a decay equation.",
  say:"Nothing is lost when a nucleus decays, so the numbers on the top and the numbers on the bottom have to add up. Work out the missing mass number and atomic number, and then find the symbol.",
  art:t=>show(go(t,.2,.7),iso(62,122,14,6,"C",44)+arrow2(112,106,158)+iso(204,122,14,7,"N",44)+big(262,118,"+",32)+big(310,122,"?",44))};
C["n-fission#fb"]=C["n-practice#a4"]={p:"Find the missing particle in a fission, fusion or decay equation.",
  say:"These equations follow the same rule as decay equations. Add the mass numbers on each side, add the atomic numbers on each side, and work out what the missing particle has to be.",
  art:t=>show(go(t,.2,.7),iso(36,122,2,1,"H",36)+big(82,118,"+",28)+iso(114,122,3,1,"H",36)+arrow2(152,106,190)+iso(214,122,4,2,"He",36)+big(302,118,"+  ?",30))};
C["n-series#se"]=C["n-practice#a2"]={p:"Follow a radioactive nucleus through many decays until it is stable.",
  say:"Uranium-238 doesn’t become stable in one step. It turns into thorium, then protactinium, and keeps going until it is lead. Use each decay to find the next nucleus, and click its place on the chart.",
  art:t=>`<path d="M50 24V180H330" fill="none" stroke="${INK}" stroke-width="2.5"/>`+big(190,204,"Atomic number",16)+[[290,36],[236,66],[263,66],[290,66],[236,96],[182,126],[128,156]].map((q,i,a)=>show(go(t,.2+i*.35,.5+i*.35),`<rect x="${q[0]-12}" y="${q[1]-12}" width="24" height="24" fill="${i===a.length-1?"#fff":"#e2f4f8"}" stroke="${INK}" stroke-width="2.5"/>`+(i===a.length-1?big(q[0],q[1]+7,"?",18):""))).join("")};
C["n-series#da"]=C["n-practice#a0"]={p:"Use a picture of a decay to write its product.",
  say:"You can tell which particle a nucleus gives off by what it looks like. Watch the decay, count what the nucleus lost or changed, and write the symbol of the new nucleus.",
  art:t=>{ const u=go(t,.8,2.4); return ncl(140,106,6,8,44)+beta(170+u*140,106-u*50,11)+big(284,168,"?",34); }};
C["n-fission#ff"]={p:"Find out what happens when a particle hits a nucleus.",
  say:"The same uranium nucleus can split in many different ways. Choose a nucleus and a particle, fire it more than once, and compare the pieces and the neutrons that come out each time.",
  art:t=>{ const u=go(t,.6,1.8), g=go(t,2,3)*56; return g?ncl(206-g,106,18,22,40)+ncl(206+g,106,16,20,38)+neu(206,70-g*.5,10)+neu(212,142+g*.5,10):ncl(206,106,30,42,60)+neu(40+u*90,106,11); }};
C["n-fission#co"]={p:"Find out how control rods change the speed of a chain reaction.",
  say:"One fission sends out neutrons that can split more nuclei, and those can split even more. Slide the control rods in and out, start the reaction, and watch how fast it grows on the graph.",
  art:t=>{ const r=[[60,106],[156,60],[156,152],[262,34],[262,82],[262,130],[262,178]]; return r.map((q,i)=>show(go(t,[.2,1,1,2,2,2,2][i],[.6,1.4,1.4,2.4,2.4,2.4,2.4][i]),(i?`<path d="M${r[Math.floor((i-1)/2)][0]+20} ${r[Math.floor((i-1)/2)][1]}L${q[0]-18} ${q[1]}" stroke="#00B050" stroke-width="3" stroke-dasharray="6 4"/>`:"")+ball2(q[0],q[1],17,"#7a868d","U",16))).join(""); }};
C["n-massenergy#mb"]={p:"Compare the masses before and after a nuclear reaction.",
  say:"The mass number and the charge always balance, but if you measure the mass very carefully, a little of it is missing. Build the products, balance the reaction, and find out how much.",
  art:t=>balance(100,56,"Before").replace(/^/,"")+""};
C["n-massenergy#mb"].art=t=>[["Before",26,"5.0302 u"],["After",190,"? u"]].map((q,i)=>show(go(t,.3+i*.6,.8+i*.6),`<path d="M${q[1]+6} 130H${q[1]+138}L${q[1]+144} 168H${q[1]}Z" fill="#dfe5e9" stroke="${INK}" stroke-width="3"/><rect x="${q[1]+28}" y="138" width="88" height="24" fill="#16323a"/><text x="${q[1]+72}" y="156" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-weight="700" font-size="16" fill="#9df0c2">${q[2]}</text><rect x="${q[1]+16}" y="122" width="112" height="8" fill="#7a868d" stroke="${INK}" stroke-width="2"/>`+(i?ncl(q[1]+58,98,2,2,21)+neu(q[1]+102,109,11):ncl(q[1]+46,100,1,1,19)+ncl(q[1]+98,100,1,2,20))+big(q[1]+72,196,q[0],19))).join("");
C["n-halflife#hg"]={p:"Find out whether you can predict when one nucleus will decay.",
  say:"If you flip a coin, you can’t be sure about one flip, but you can predict about how many heads you get in 100. Bet on one nucleus, run several half-lives, and compare one nucleus with the whole group.",
  art:t=>{ const h=Math.min(3,Math.floor(t/1.1)); return Array.from({length:32},(_,i)=>`<circle cx="${75+(i%8)*30}" cy="${54+Math.floor(i/8)*34}" r="12" fill="${(i*13%32)<32/Math.pow(2,h)?"#E8590C":"#dfe5e9"}" stroke="${INK}" stroke-width="2"/>`).join(""); }};
C["n-halflife#st"]={p:"Find out whether anything can change how fast a sample decays.",
  say:"Heating a chemical reaction makes it go faster. Predict whether the same thing works for radioactive decay, and then heat the sample, cool it, squeeze it and compare the results.",
  art:t=>`<rect x="126" y="70" width="60" height="50" fill="#ffd200" stroke="${INK}" stroke-width="3"/>`+fire(140,200,.8)+thermo(60,36,106,.3+go(t,.5,2.5)*.5)+watch(280,104,t)};
const HL=(x,n)=>{ let d=""; for(let i=0;i<=60;i++) d+=(i?"L":"M")+f(60+i*4.4)+" "+f(172-132*Math.pow(.5,i/15)); return d; };
C["n-halflife#hp"]=C["n-practice#a5"]={p:"Solve problems about half-life.",
  say:"After one half-life, 80.0 g of a sample becomes 40.0 g, and then 20.0 g, and then 10.0 g. Find how many half-lives have passed in each problem, and count the halves forward or backward.",
  art:t=>["80.0 g","40.0 g","?"].map((q,i)=>show(go(t,.2+i*.6,.7+i*.6),box(20+i*118,74,84,56,"#e2f4f8")+big(62+i*118,110,q,20)+(i?arrow2(-12+i*118,102,16+i*118):""))).join("")+show(go(t,1.6,2),big(180,174,"1 half-life for each arrow",18))};
C["n-halflife#calcpad"]={p:"Set up a half-life calculation.",
  say:"Doctors use technetium-99m because most of it decays in about a day. Find the number of half-lives in 24.0 hours, and use it to find how much of the sample is left.",
  art:t=>show(go(t,.2,.7),math(180,92,`N = N<tspan dy=".28em" font-size="68%">0</tspan><tspan dy="-.19em">(½)</tspan><tspan dy="-.5em" font-size="62%">n</tspan>`,44))+["20.0 mg","n = ?","N = ?"].map((q,i)=>show(go(t,1.1+i*.45,1.5+i*.45),box(18+i*112,148,100,42,"#e2f4f8")+big(68+i*112,175,q,16.5))).join("")};
C["n-halflife#gr"]=C["n-practice#a6"]={p:"Read a half-life from a decay graph.",
  say:"The half-life is the time it takes for half of the sample to decay. Find half of the starting amount on the graph, go across to the curve, and read the time straight down.",
  art:t=>{ const u=go(t,.8,1.6), v=go(t,1.8,2.6); return XY("Time","Amount left")+`<path d="${HL()}" fill="none" stroke="#2E75D6" stroke-width="3.5"/><path d="M58 106H${f(58+u*68)}" stroke="#E8590C" stroke-width="3" stroke-dasharray="7 5"/>`+(v>0?`<path d="M126 106V${f(106+v*66)}" stroke="#E8590C" stroke-width="3" stroke-dasharray="7 5"/>`:"")+show(go(t,2.6,3),big(144,164,"?",22)); }};
C["n-halflife#it"]={p:"Look up common radioisotopes and what they are used for.",
  say:"Some radioisotopes last for billions of years, and others are gone in minutes. Click any row to see how that isotope is used, and sort by half-life to compare them.",
  art:t=>[["Isotope","Half-life"],["C-14","5,730 y"],["I-131","8.02 d"],["Tc-99m","6.0 h"]].map((r,i)=>show(go(t,.2+i*.4,.6+i*.4),r.map((c,j)=>box(50+j*130,20+i*44,130,44,i?"#fff":"#e2f4f8")+big(115+j*130,49+i*44,c,19)).join(""))).join("")};
C["n-background#yr"]={p:"See how much radiation a person gets in a year and where it comes from.",
  say:"You are exposed to a little radiation every day, from the ground, the air, space and even bananas. Add different sources to the bar, and compare how much each one adds to the total.",
  art:t=>{ let y=176; return `<path d="M130 24V178H230V24" fill="none" stroke="${INK}" stroke-width="2.5"/>`+[[58,"#7048e8"],[34,"#2E75D6"],[20,"#00843C"],[12,"#E8590C"]].map((q,i)=>{ const h=q[0]*go(t,.3+i*.6,.8+i*.6); y-=h; return h>1?`<rect x="131.5" y="${f(y)}" width="97" height="${f(h)}" fill="${q[1]}" stroke="${INK}" stroke-width="1.5"/>`:""; }).join("")+big(180,204,"One year",18); }};
C["n-background#ex"]={p:"Decide whether someone was exposed to radiation or contaminated by it.",
  say:"A chest X-ray doesn’t make you radioactive. If radioactive dust is on your clothes, though, it goes wherever you go. Ask whether any radioactive atoms were left behind in each example.",art:bins(["Exposed","Contaminated"],{fs:18.5})};
C["n-binding#bc"]={p:"Compare how tightly different nuclei are held together.",
  say:"Joining small nuclei releases energy, and so does splitting very large ones. Click points across the graph, find which nuclei are held the most tightly, and use that to explain why.",
  art:t=>{ let d=""; const N=Math.round(80*go(t,.3,2.8)); for(let i=0;i<=N;i++){ const m=2+i*2.95, b=15.8-18.3*Math.pow(m,-1/3)-.178*m*m*.21*Math.pow(m,-4/3)*1.0*Math.pow(m,0)-0; const v=m<6?1.1+(m-2)*1.2:Math.min(8.8,5.5+3.3*(1-Math.exp(-(m-6)/12)))-(m>60?(m-60)*.0068:0); d+=(i?"L":"M")+f(60+i*3.3)+" "+f(168-v*14.6); } return XY("Mass number","Binding energy")+`<path d="${d}" fill="none" stroke="#2E75D6" stroke-width="3.5"/>`; }};
C["n-capture#ec"]={p:"Find out what happens when a nucleus captures one of its own electrons.",
  say:"Beryllium-7 has an unusual way of decaying. It pulls in one of the electrons closest to the nucleus. Watch what happens to a proton, and then work out the new atomic number and mass number.",
  art:t=>{ const u=go(t,1,2.6); return `<circle cx="180" cy="108" r="82" fill="none" stroke="#56616a" stroke-width="2.5"/>`+ncl(180,108,u>=1?3:4,u>=1?4:3,34)+beta(180,190,10)+(u<1?beta(180,26+u*56,10):""); }};
C["n-power#pp"]={p:"Find out how a nuclear power plant turns fission into electricity.",
  say:"A nuclear power plant boils water to spin a turbine, just like a coal plant does. Click each part to learn what it does, and then use the control rods to run the reactor safely.",
  art:t=>`<path d="M60 186Q92 120 78 54H154Q140 120 172 186Z" fill="#dfe5e9" stroke="${INK}" stroke-width="3"/>`+[0,1,2].map(i=>{ const q=(t*.4+i/3)%1; return `<circle cx="${f(100+i*16+q*14)}" cy="${f(46-q*34)}" r="${f(8+q*8)}" fill="#eef3f6" stroke="#7a868d" stroke-width="1.5" opacity="${f(1-q)}"/>`; }).join("")+`<path d="M206 186V120A46 46 0 0 1 298 120V186Z" fill="#fff" stroke="${INK}" stroke-width="3"/><rect x="226" y="124" width="52" height="54" fill="#cbe6f8" stroke="${INK}" stroke-width="2.5"/>`+[0,1,2].map(i=>`<rect x="${234+i*15}" y="136" width="7" height="38" fill="#7a868d" stroke="${INK}" stroke-width="1.5"/>`).join("")+`<path d="M30 187H330" stroke="${INK}" stroke-width="3"/>`};
C["n-power#pl"]={p:"Label the parts of a nuclear power plant.",
  say:"Each part of the plant has one job, such as slowing neutrons down or absorbing them. Use the job of each part to work out its name, and put the name where it belongs.",
  art:t=>C["n-power#pp"].art(0).replace(/<circle[^>]*\/>/g,"")+[[116,110],[252,104],[252,160]].map((q,i)=>show(go(t,.5+i*.5,.9+i*.5),box(q[0]-18,q[1]-14,36,28,"#fff")+big(q[0],q[1]+7,"?",19))).join("")};
C["n-power#eo"]={p:"Put the energy changes in a nuclear power plant in order.",
  say:"The energy in your phone charger could have started inside a uranium nucleus. Put the steps in order, from fission in the core to the electricity that leaves the plant.",
  art:t=>[0,1,2,3].map(i=>show(go(t,.2+i*.4,.6+i*.4),box(14+i*86,82,62,52,"#e2f4f8")+big(45+i*86,116,i===0?"1":"?",24)+(i?arrow2(-8+i*86,108,12+i*86):""))).join("")};
C["n-practice#a3"]={p:"Decide whether an equation shows fission, fusion or decay.",
  say:"The sun joins small nuclei, and a power plant splits large ones. Look at the number and the size of the nuclei on each side of the equation, and decide which kind of reaction it is.",art:bins(["Fission","Fusion","Decay"],{fs:19})};
C["n-uses#ic"]=C["n-practice#a7"]={p:"Choose the best radioisotope for a job.",
  say:"Carbon-14 can tell you the age of a wooden tool but not the age of a rock. Compare the half-life and the radiation of each isotope, and choose the one that fits the job.",
  art:t=>cards(t,[[20,40,98,70,"C-14","#e2f4f8",22],[131,40,98,70,"I-131","#e2f4f8",22],[242,40,98,70,"U-238","#e2f4f8",22]],{gap:.45})+show(go(t,1.7,2.2),big(180,164,"How old is this rock?",21))};
[["ab","acids and bases"],["ec","oxidation and reduction"]].forEach(q=>{ C[q[0]+"-practice#a0"]=Object.assign({},C["practice#a-ccc"],{say:"Each question describes a real situation. Use the data and what you know about "+q[1]+" to explain what is happening."}); });
/* ---- Unit 16 ---- */
/* a molecule drawn by the site's own structural (st) or skeletal (sk) drawing, inside a box */
const OM={}, om=(how,smi,x,y,w,h)=>{ const O=A.ORG; if(!O||!O.structSVG) return ""; const k=how+smi, r=OM[k]||(OM[k]=O[how==="sk"?"skelSVG":"structSVG"](O.from(smi),how==="sk"?{L:46,fs:17}:{L:54,fs:20})); const z=Math.min(1.35,w/r.W,h/r.H); return `<g transform="translate(${f(x+(w-r.W*z)/2)} ${f(y+(h-r.H*z)/2)}) scale(${z.toFixed(3)})">${r.svg}</g>`; };
const one=(how,smi,q,fs)=>t=>show(go(t,.2,.7),om(how,smi,30,14,300,142))+(q?show(go(t,1,1.5),big(180,194,q,fs||22)):"");
/* reactants, an arrow and a question mark */
const rxn=(a,b,q)=>t=>{ const two=b&&/^C[^l]/.test(b), Y=q?150:170; return show(go(t,.2,.7),two?om("st",a,6,8,186,112)+big(200,72,"+",28)+om("st",b,214,8,140,112):om("st",a,16,8,328,112)+(b?big(134,Y+9,"+ "+b,27):""))+show(go(t,.9,1.4),arrow2(b&&!two?188:140,Y,b&&!two?234:186)+big(b&&!two?258:212,Y+11,"?",36))+(q?show(go(t,1.5,2),big(180,207,q,18.5)):""); };
const CLS={
  halides:["halide","halides","CCCl","CC(Cl)C","Chloroethane is sprayed on sports injuries because it cools and numbs the skin."],
  alcohols:["alcohol","alcohols","CCO","CC(O)C","Methanol can cause blindness, but glycerol, which has three –OH groups, is used in toothpaste."],
  ethers:["ether","ethers","COC","CCOCC","In the 1840s, doctors began using diethyl ether to put patients to sleep during surgery."],
  aldket:["aldehyde or ketone","aldehydes and ketones","CCC=O","CC(=O)C","The smell of cinnamon comes from an aldehyde, and many nail polish removers are made with a ketone."],
  acids:["organic acid","organic acids","CC(=O)O","CCC(=O)O","The sour taste of vinegar and the sting of some ants both come from organic acids."],
  esters:["ester","esters","CC(=O)OC","CC(=O)OCC","Bananas and pineapples get much of their smell from esters."],
  amines:["amine or amide","amines and amides","CCN","CC(=O)N","The smell of old fish comes from amines, and nylon is held together by amide groups."]};
const NMS={
  halides:"A halogen is named as a branch, so bonding Cl to ethane makes chloroethane. Find the longest chain, number it, and put the halogen’s name in front.",
  alcohols:"The ending -ol tells you that a molecule is an alcohol, as in ethanol. Find the chain with the –OH group, number it, and build the name one part at a time.",
  ethers:"The oxygen in an ether splits the molecule into two chains. Name each chain, and put the two names in front of the word ether.",
  aldket:"The endings -al and -one look for the same C=O group in two different places. Check whether it is at the end of the chain or in the middle, and then build the name.",
  acids:"Ethanoic acid is the chemical name for the acid in vinegar. Count the carbon atoms, including the one in the –COOH group, and add the ending for an acid.",
  esters:"An ester has a two-part name, as in methyl ethanoate. Find the C=O group first, because the chain that has it gives you the second part of the name.",
  amines:"Look at the carbon next to the nitrogen. If it has a C=O group, the molecule is an amide, and if it doesn’t, it is an amine. Choose the ending, and build the name."};
Object.keys(CLS).forEach(k=>{ const [n,N,a,b,fact]=CLS[k], an=/^[aeo]/.test(n)?"an":"a", P="oc-"+k+"#";
  C[P+"gf"]={p:"Find the functional group in a molecule.",say:`Most of a molecule is usually plain carbon and hydrogen, so look for the part that is different. Find the O, N or halogen, look at what is bonded to it, and choose the class.`,art:one("st",b,"Which part is the functional group?",19)};
  C[P+"sg"]={p:`Name ${an} ${n} one step at a time.`,say:NMS[k],art:one("st",b,"First: which carbon is number 1?",19)};
  C[P+"ng"]={p:`Write the names of ${N}.`,say:`This time, you write the whole name yourself. Find the parent chain, check which end is closer to the functional group, and include a number if the name needs one.`,art:one("sk",b,"Name: ?",26)};
  C[P+"fw"]={p:`Write molecular and condensed formulas for ${N}.`,say:`A molecular formula only counts the atoms, but a condensed formula also shows the order they are in. Read the drawing from left to right, and count the hydrogen atoms on each carbon.`,art:one("st",a,"Formula: ?",26)};
  C[P+"ds"]={p:`Draw structural formulas for ${N}.`,say:`The name tells you everything you need to draw the molecule. Draw the carbon chain first, add the functional group on the correct carbon, and check that every carbon has four bonds.`,art:t=>show(go(t,.2,.7),box(80,18,200,46,"#e2f4f8")+big(180,49,({halides:"2-chloropropane",alcohols:"2-propanol",ethers:"diethyl ether",aldket:"propanone",acids:"propanoic acid",esters:"ethyl ethanoate",amines:"ethanamide"})[k],20))+show(go(t,1,1.5),`<path d="M70 136H290" stroke="${INK}" stroke-width="3" stroke-dasharray="18 26"/>`+[92,136,180,224,268].map(x=>"").join("")+["C","C","C"].map((c,i)=>`<circle cx="${100+i*80}" cy="136" r="20" fill="#fff"/>`+big(100+i*80,145,c,28)).join("")).replace(/^$/,"")};
  C[P+"ds"].art=t=>show(go(t,.2,.7),box(70,16,220,48,"#e2f4f8")+big(180,48,({halides:"2-chloropropane",alcohols:"2-propanol",ethers:"diethyl ether",aldket:"propanone",acids:"propanoic acid",esters:"ethyl ethanoate",amines:"ethanamide"})[k],21))+show(go(t,.9,1.4),box(70,84,220,116,"#fff")+big(180,156,"?",44));
  C[P+"dk"]={p:`Draw skeletal formulas for ${N}.`,say:`In a skeletal formula, each corner and each end of the zigzag is a carbon atom, and the hydrogen atoms on carbon are left out. Draw the zigzag, and then add the functional group.`,art:one("sk",b,"Where are the carbon atoms?",20)};
  C[P+"meet"]={p:`Learn about some common ${N} and what they are used for.`,say:fact+" Click each molecule to see its structure, its properties and where it is used.",art:t=>show(go(t,.2,.7),om("sk",a,16,40,150,120))+show(go(t,.9,1.4),om("sk",b,194,40,150,120))}; });
C["oc-ethers#sg"].art=one("st","CCOCC","First: which two chains?",20); C["oc-esters#sg"].art=one("st","CC(=O)OCC","First: which chain has the C=O?",19);
C["oc-ethers#ng"].say="This time, you write the whole name yourself. Find the oxygen, name the carbon chain on each side of it, and finish with the word ether.";
C["oc-esters#ng"].say="This time, you write the whole name yourself. Name the chain that is bonded to the single-bonded oxygen first, and then name the chain that has the C=O group.";
C["oc-aldket#gf"].say="An aldehyde and a ketone both have a C=O group, so finding it isn’t enough. Look at whether the C=O is at the end of the chain or between two other carbons, and choose the class.";
C["oc-acids#gf"].say="A –COOH group has a C=O and an –OH on the same carbon, so it isn’t an alcohol or a ketone. Look at everything that is bonded to that carbon before you choose the class.";
C["oc-esters#gf"].say="An ester looks a lot like an organic acid, but the hydrogen on the –COOH group is replaced by a carbon chain. Look at both sides of the oxygen before you choose the class.";

C["oc-intro#bc"]={p:"Build molecules, and find out how many bonds each element makes.",
  say:"Carbon makes four bonds in every molecule that you will draw in this unit. Add atoms to the board, watch the formula and the name change, and count the bonds on each kind of atom.",
  art:t=>{ const u=go(t,.4,2.6)*4, L=[[0,-52],[52,0],[0,52],[-52,0]]; return L.map((q,i)=>u>i?`<path d="M${180+q[0]*.36} ${100+q[1]*.36}L${180+q[0]*.78} ${100+q[1]*.78}" stroke="${INK}" stroke-width="3.5"/>`+big(180+q[0]*1.08,109+q[1]*1.08,"H",26):"").join("")+big(180,111,"C",34)+show(go(t,2.6,3),big(180,204,"4 bonds",22)); }};
C["oc-intro#ps"]={p:"Decide which properties belong to organic compounds.",
  say:"Candle wax is an organic compound. It melts easily, floats on water and doesn’t conduct electricity. Think about the forces between its molecules, and decide which properties fit.",art:bins(["Organic","Not organic"],{fs:20})};
C["oc-formulas#dm"]={p:"Compare the structural and skeletal drawings of the same molecule.",
  say:"Chemists leave out most of the letters when they draw large molecules. Draw a molecule, switch between the two views, and find where each carbon atom is in the skeletal formula.",
  art:t=>show(go(t,.2,.7),om("st","CCCC",14,36,190,120))+show(go(t,1,1.5),om("sk","CCCC",222,56,124,80))+big(110,190,"Structural",18)+big(284,190,"Skeletal",18)};
C["oc-formulas#ft"]={p:"Name four ways to write the formula of a molecule.",
  say:"C₄H₁₀ and CH₃CH₂CH₂CH₃ are the same molecule, but one of them tells you a lot more. Look at what each formula shows and what it leaves out, and choose its name.",
  art:t=>cards(t,[[92,18,176,42,"C₃H₈","#e2f4f8",22],[92,68,176,42,"CH₃CH₂CH₃","#e2f4f8",20]],{gap:.6})+show(go(t,1.4,1.9),om("st","CCC",20,122,170,88))+show(go(t,2,2.5),om("sk","CCC",220,136,110,60))};
const FW=smi=>({p:"Write molecular and condensed formulas from a drawing.",say:"Start at the left end of the drawing, and write each carbon with the hydrogen atoms that are bonded to it. For the molecular formula, add up all of the atoms of each element.",art:one("st",smi,"C?H?",28)});
C["oc-formulas#fw"]=FW("CCC"); C["oc-practice#a3"]=FW("CC=C");
C["oc-hydrocarbons#sf"]={p:"Decide whether a hydrocarbon is an alkane, an alkene or an alkyne.",
  say:"Propane has 8 hydrogen atoms, propene has 6, and propyne has only 4. Compare the number of hydrogen atoms with the number of carbon atoms, and use the general formulas to choose the series.",art:bins(["Alkane","Alkene","Alkyne"],{fs:19})};
C["oc-hydrocarbons#dh"]={p:"Draw hydrocarbons from their names.",
  say:"The beginning of the name tells you how many carbon atoms to draw, and the ending tells you whether there is a double or triple bond. Draw the carbons first, and then add the hydrogens.",
  art:t=>show(go(t,.2,.7),box(110,16,140,48,"#e2f4f8")+big(180,48,"ethene",24))+show(go(t,.9,1.4),box(70,84,220,116,"#fff")+big(180,156,"?",44))};
const BP={p:"Decide which of two substances has the higher boiling point.",
  say:"Butane in a lighter turns into a gas as soon as it gets out, but the octane in gasoline is a liquid. Compare the sizes of the molecules and the forces between them, and choose the one that boils at a higher temperature.",
  art:t=>show(go(t,.2,.7),om("sk","CCCC",20,50,120,70)+big(80,166,"Butane",20))+show(go(t,.9,1.4),om("sk","CCCCCCCC",164,50,184,70)+big(256,166,"Octane",20))};
C["oc-series#wh"]=C["oc-practice#a8"]=BP;
C["oc-naming#sg"]={p:"Name a hydrocarbon one step at a time.",
  say:"In 2-pentene, pent- means five carbons, -ene means a double bond, and 2 tells you where the double bond starts. Work out each part of the name in order.",art:one("st","CC=CC","First: how many carbons?",20)};
C["oc-naming#nh"]={p:"Name straight-chain hydrocarbons.",
  say:"Count the carbon atoms, look for a double or triple bond, and number the chain from the end that is closer to it. Then type the whole name.",art:one("sk","C=CCC","Name: ?",26)};
C["oc-naming#dw"]={p:"Draw a hydrocarbon as a structural formula and as a skeletal formula.",
  say:"The same name can be drawn both ways. Draw every atom for the structural formula, but only the bonds between carbon atoms for the skeletal formula.",
  art:t=>show(go(t,.2,.7),box(110,14,140,46,"#e2f4f8")+big(180,45,"1-butene",22))+show(go(t,.9,1.4),box(20,78,152,96,"#fff")+big(96,138,"?",38)+box(188,78,152,96,"#fff")+big(264,138,"?",38)+big(96,200,"Structural",17)+big(264,200,"Skeletal",17))};
C["oc-branched#sg"]={p:"Name a branched hydrocarbon one step at a time.",
  say:"The longest chain isn’t always drawn in a straight line. Find it first, number it from the end that is closer to a branch, and then name the branches.",art:one("st","CC(C)CC","Which chain is the longest?",20)};
C["oc-branched#nb"]={p:"Name branched hydrocarbons.",
  say:"In 2-methylbutane, a –CH₃ branch is on the second carbon of a chain of four. Name each molecule in the same way, and use di- or tri- when a branch appears more than once.",art:one("sk","CC(C)CC(C)C","Name: ?",26)};
C["oc-branched#db"]={p:"Draw branched hydrocarbons from their names.",
  say:"Read the name backward. The end of the name gives you the parent chain, and the numbers in front tell you where to put each branch. Draw the chain first.",
  art:t=>show(go(t,.2,.7),box(70,16,220,48,"#e2f4f8")+big(180,48,"2-methylbutane",22))+show(go(t,.9,1.4),box(70,84,220,116,"#fff")+big(180,156,"?",44))};
C["oc-rings#meet"]={p:"Learn about some common ring molecules and what they are used for.",
  say:"The smell of mothballs comes from a ring molecule, and so does the smell of vanilla. Click each molecule to see its structure, its properties and where it is used.",art:t=>show(go(t,.2,.7),om("sk","C1CCCCC1",24,40,140,120))+show(go(t,.9,1.4),om("sk","C1=CC=CC=C1",196,40,140,120))};
C["oc-rings#dr"]={p:"Draw ring molecules from their names.",
  say:"Cyclo- means that the carbon chain is closed into a ring. Count the carbons in the name to choose the ring, and then add the groups that are bonded to it.",
  art:t=>show(go(t,.2,.7),box(90,16,180,48,"#e2f4f8")+big(180,48,"cyclohexanol",22))+show(go(t,.9,1.4),box(70,84,220,116,"#fff")+big(180,156,"?",44))};
C["oc-rings#nr"]={p:"Name ring molecules.",
  say:"Count the corners of the ring to find the number of carbon atoms, and look for the circle or the three double bonds that mean benzene. Then name any group that is bonded to the ring.",art:one("sk","CC1CCCCC1","Name: ?",26)};
C["oc-fg#cy"]={p:"Decide whether a molecule has a carbonyl group.",
  say:"Five of the classes in this unit have a carbon with a double bond to oxygen, and the others don’t. Look for the C=O, even when a condensed formula hides it.",art:bins(["Carbonyl","No carbonyl"],{fs:20})};
C["oc-fg#bg"]={p:"See how adding a functional group changes the name of a molecule.",
  say:"Replacing one hydrogen atom in ethane with –OH turns a gas into the alcohol in hand sanitizer. Put different groups on the chain, and watch which part of the name changes.",
  art:t=>{ const i=Math.floor(t/1.3)%4; return om("st",["CC","CCO","CCCl","CCN"][i],40,20,280,120)+big(180,192,["ethane","ethanol","chloroethane","ethanamine"][i],24); }};
C["oc-isomers#ik"]={p:"Decide how two isomers are different from each other.",
  say:"Ethanol and dimethyl ether have the same formula, C₂H₆O, but one of them is the liquid in hand sanitizer and the other is a gas. Compare the two molecules in each pair, and choose the kind of isomer.",
  art:t=>show(go(t,.2,.7),om("st","CCO",10,34,164,120))+show(go(t,.9,1.4),om("st","COC",186,34,164,120))+show(go(t,1.6,2.1),big(180,194,"What is different?",21))};
const IH=(f,n)=>({p:"Find every isomer of a molecular formula.",
  say:"Turning a molecule around or bending its chain doesn’t make a new isomer. Start with the longest chain, make it one carbon shorter each time, and move the branches to find the others.",
  art:t=>show(go(t,.2,.7),big(180,62,f,46))+[0,1,2].slice(0,n).map(i=>show(go(t,.9+i*.4,1.3+i*.4),box(180-n*52+i*104+4,96,96,84,"#fff")+big(180-n*52+i*104+52,150,"?",34))).join("")});
C["oc-isomers#ih"]=IH("C₄H₁₀",2); C["oc-practice#a5"]=IH("C₅H₁₂",3);
C["oc-practice#a9"]={p:"Name any molecule in the unit one step at a time.",
  say:"These molecules could be hydrocarbons, or they could have a functional group. Decide which kind of molecule it is before you look for the parent chain.",art:one("st","CC(O)CC","What kind of molecule is it?",20)};
C["oc-practice#a1"]={p:"Name molecules from the whole unit.",
  say:"Look for a functional group first, because it decides the ending of the name. Then find the parent chain, number it, and add any branches.",art:one("sk","CC(C)CC(=O)C","Name: ?",26)};
C["oc-practice#a2"]={p:"Draw molecules from their names.",
  say:"Every part of a name is an instruction. Draw the parent chain first, then add the functional group and the branches, and count the bonds on each carbon to check your work.",
  art:t=>show(go(t,.2,.7),box(60,16,240,48,"#e2f4f8")+big(180,48,"2,2-dimethylpropane",21))+show(go(t,.9,1.4),box(70,84,220,116,"#fff")+big(180,156,"?",44))};
C["oc-practice#a4"]={p:"Find the functional group in molecules from the whole unit.",
  say:"An acid, an ester and an amide all have a C=O group, so you have to look at what is next to it. Find the group, and choose the class that it belongs to.",art:one("st","CC(=O)N","Which class is it?",21)};

const TK=smi=>({p:"Show which bonds break and which bonds form in a reaction.",
  say:"In every reaction on this page, only a few bonds change, and the rest of the molecule stays the same. Break the bonds that have to go, and then join the pieces to make the products.",
  art:t=>show(go(t,.2,.7),om("st",smi,40,18,280,130))+show(go(t,1,1.5),big(180,194,"Which bonds break?",21))});
[["oc-cracking","CCCCCC"],["oc-eadd","CC=C"],["oc-elim","CCO"],["oc-lg","CCBr"],["oc-mech","CBr"],["oc-oxid","CCO"],["oc-polymer","C=C"],["oc-saponify","CC(=O)OC"],["oc-sn","CCBr"],["oc-reactions","C=C"]].forEach(q=>{ C[q[0]+"#tk"]=TK(q[1]); });
C["oc-eas#tk"]=Object.assign(TK("CCO"),{art:t=>show(go(t,.2,.7),om("sk","C1=CC=CC=C1",100,18,160,130))+show(go(t,1,1.5),big(180,194,"Which bonds break?",21))});
C["oc-reactions#tk"].say="The bonds that break depend on the kind of reaction. Decide what kind it is first, break the bonds that change, and then join the pieces to make the products.";
C["oc-saponify#tk"].say="A fat is broken apart at its ester groups when it reacts with a strong base. Break the bonds that change, and join the pieces to make the soap and the glycerol.";
const PP=(smi,b,say)=>({p:"Predict the product of an organic reaction.",say,art:rxn(smi,b,"What will it make?")});
C["oc-practice#a6"]=PP("CC=C","H₂O","You don’t have to memorize every reaction. Look at the reactants and the conditions, decide which family the reaction belongs to, and build the product.");
C["oc-eadd#pp"]=PP("C=CCC","HCl","There are two carbons that the hydrogen could go to, but one product forms much more than the other. Use Markovnikov’s rule to decide where the H goes, and build the main product.");
C["oc-eas#pp"]={p:"Predict the product when a group is added to a benzene ring.",say:"Benzene keeps its ring of shared electrons, so the new group replaces a hydrogen instead of adding across a double bond. Read the conditions, and build the product.",
  art:t=>show(go(t,.2,.7),om("sk","C1=CC=CC=C1",14,34,110,110)+big(150,98,"+",30)+big(206,99,"Br₂",26))+show(go(t,.9,1.4),arrow2(248,90,294)+big(328,102,"?",36))+show(go(t,1.5,2),big(180,194,"What will it make?",20))};
C["oc-elim#pp"]=PP("CC(Br)CC","KOH","When this molecule loses an H and a Br, the double bond could form in more than one place. Use Zaitsev’s rule to decide which alkene is the main product, and draw it.");
C["oc-oxid#pp"]=PP("CC(O)CC","[O]","What an alcohol turns into depends on the carbon that holds the –OH. Decide whether it is primary, secondary or tertiary, and then build the product.");
const LV=(p,say,a,b)=>({p,say,art:rxn(a,b,"What will it make?")});
C["oc-addition#lv"]=LV("Predict the products of addition reactions.","Watch a few reactions first, and look at what happens to the double bond each time. Then join the pieces yourself, and finally draw the product without any help.","C=C","Br₂");
C["oc-substitution#lv"]=LV("Predict the products of substitution reactions.","Watch which atom leaves the chain and which one takes its place. Then do the swap yourself, and don’t forget that there is a second product.","CC","Cl₂");
C["oc-condense#lv"]=LV("Predict the products of condensation reactions.","Two molecules join, and a small piece comes off each one. Watch the examples to see which atoms leave, and then join the larger pieces yourself.","CC(=O)O","CN");
C["oc-esterify#lv"]=LV("Predict the ester that an acid and an alcohol make.","If you warm ethanoic acid with the right alcohol, the mixture starts to smell like fruit. Watch which atoms leave as water, and then join the other two pieces to make the ester.","CC(=O)O","CO");
C["oc-etherify#lv"]=LV("Predict the ether that two alcohols make.","Two alcohols can join end to end and lose a molecule of water. Watch which atoms leave, and then work out what holds the two chains together.","CO","CO");
const SM=(p,say,smi,b)=>({p,say,art:rxn(smi,b,"Try different molecules")});
C["oc-combustion#sim"]=SM("Burn different molecules, and compare the products.","Propane burns in a grill, and butane burns in a lighter. Choose a fuel, change how much oxygen it gets, and compare the products that form.","CCC","O₂");
C["oc-cracking#sim"]=SM("Break large alkanes into smaller molecules.","Oil has more large molecules in it than we need, so refineries break them into gasoline and other smaller molecules. Choose an alkane, and compare the pieces with the molecule you started with.","CCCCCC","");
C["oc-ferment#sim"]={p:"Find out what sugar turns into during fermentation.",say:"Bread rises because yeast makes a gas as it uses up sugar. Add the yeast, run the reaction, and count the carbon atoms to see where they all go.",
  art:t=>beak(110,44,140,140,.75,[0,1,2,3,4].map(i=>{ const q=(t*.35+i/5)%1; return `<circle cx="${132+i*24}" cy="${f(174-q*88)}" r="${4+i%2*2}" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`; }).join(""),"#f1dca0")+big(180,206,"Sugar, water and yeast",17)};
C["oc-oxid#sim"]=SM("Compare how different alcohols react with an oxidizing agent.","Wine left open slowly turns into vinegar because its ethanol is oxidized. Try primary, secondary and tertiary alcohols, and find out which ones react and what they become.","CCO","[O]");
C["oc-polymer#sim"]=SM("Link small molecules into a long chain.","The plastic in a milk jug starts out as a gas called ethene. Choose a monomer, run the reaction, and find the part of the chain that repeats.","C=C","");
C["oc-saponify#sim"]={p:"Make soap from a fat and a strong base.",say:"People made soap from animal fat and wood ashes for hundreds of years. Combine a fat with a strong base, and find out which product is the soap.",
  art:t=>show(go(t,.2,.7),box(24,66,110,60,"#fff3df")+big(79,104,"Fat",24)+big(156,106,"+",30)+box(178,66,84,60,"#e2f4f8")+big(220,104,"NaOH",20))+show(go(t,.9,1.4),arrow2(272,96,306)+big(333,108,"?",36))+show(go(t,1.6,2.1),big(180,186,"Which product is the soap?",20))};
const RL=(p,say)=>({p,say,art:rxn("CC=C","Cl₂","Build it, then react it")});
C["oc-reactions#rl"]=RL("Build your own molecule, and find out how it reacts.","You choose both the molecule and what to mix it with. Make a prediction, run the reaction, and then change one thing to see whether you get a different kind of reaction.");
C["oc-practice#a0"]=RL("Test your predictions for reactions from the whole unit.","Build any molecule, choose what to add to it, and predict the product before you press React. If nothing happens, work out what the molecule is missing.");
C["oc-sn#rl"]={p:"See the steps of substitution reactions with different molecules.",say:"The same swap can happen in one step or in two. Build a molecule, run the reaction with the curved arrows turned on, and find out how the carbon chain changes the steps.",art:rxn("CCBr","OH⁻","One step or two?")};
C["oc-combustion#fe"]={p:"Predict the products of combustion, and balance the equation.",say:"Complete combustion of a hydrocarbon always makes the same two products. Write them in, balance the carbon first and then the hydrogen, and leave the oxygen for last.",art:eq2("C₃H₈ + ? O₂ → ? + ?","How much oxygen does it need?",28)};
C["oc-combustion#ci"]={p:"Decide whether combustion is complete or incomplete.",say:"A yellow, smoky flame isn’t getting enough oxygen, and it can make poisonous carbon monoxide. Look at the products in each example, and decide which kind of combustion it is.",art:bins(["Complete","Incomplete"],{fs:20})};
C["oc-cracking#fe"]={p:"Use the number of atoms to find a missing product.",say:"Cracking doesn’t create or destroy any atoms. Add up the carbon and hydrogen atoms on each side, and find the formula that makes both sides equal.",art:eq2("C₈H₁₈ → C₆H₁₄ + ?","What is missing?",31)};
C["oc-ferment#fe"]={p:"Complete the equation for fermentation.",say:"One molecule of glucose has 6 carbon atoms, and all of them have to be in the products. Fill in what is missing, and count each kind of atom on both sides.",art:eq2("C₆H₁₂O₆ → 2? + 2?","Where do the 6 carbons go?",30)};
C["oc-ferment#sf"]={p:"Tell apart saponification, fermentation and esterification.",say:"Soap, bread dough and banana flavoring are made by three different reactions. Look at what each reaction starts with, and use it to choose the name.",
  art:t=>cards(t,[[60,20,240,46,"Saponification","#e2f4f8",20],[60,80,240,46,"Fermentation","#e2f4f8",20],[60,140,240,46,"Esterification","#e2f4f8",20]],{gap:.45})};
C["oc-saponify#fe"]={p:"Balance the equation for making soap.",say:"One fat molecule has three ester groups, and each one reacts with the base. Use that to find how much base is needed and how many units of soap form.",art:eq2("Fat + ? NaOH → glycerol + ? soap","How many of each?",21)};
C["oc-addition#sa"]={p:"Decide whether a reaction is a substitution or an addition.",say:"Ethane and ethene both react with chlorine, but in different ways. Check whether the molecule has a double or triple bond, count the products, and choose the kind of reaction.",art:bins(["Substitution","Addition"],{fs:20})};
C["oc-polymer#pt"]={p:"Decide whether a polymer is made by addition or by condensation.",say:"The plastic in a milk jug forms without making anything else, but nylon gives off a small molecule at every link. Look at the monomer, and decide which way it joins.",art:bins(["Addition","Condensation"],{fs:19})};
const RS={p:"Decide which family an organic reaction belongs to.",say:"Look at what happens to the molecule. It can burn, trade an atom, gain atoms, join with another molecule or break apart. Read each example, and choose the family.",
  art:t=>cards(t,[[24,30,150,50,"Combustion","#e2f4f8",18],[186,30,150,50,"Substitution","#e2f4f8",18],[24,96,150,50,"Addition","#e2f4f8",18],[186,96,150,50,"Condensation","#e2f4f8",18]],{gap:.35})+show(go(t,1.8,2.3),big(180,192,"Which family is it?",21))};
C["oc-reactions#rs"]=C["oc-practice#a7"]=RS;
C["oc-oxid#pt"]={p:"Classify an alcohol as primary, secondary or tertiary.",say:"Count how many carbon atoms are bonded to the carbon that holds the –OH, and not how many are in the whole molecule. That number tells you what the alcohol can turn into.",art:bins(["Primary","Secondary","Tertiary"],{fs:17.5})};
const AG=(smi,q)=>({p:"Draw curved arrows to show where electrons move.",say:"A curved arrow starts at a pair of electrons and points to where the pair goes. It never starts at a positive charge or at a hydrogen atom. Find the pair first, and then decide where it moves.",
  art:t=>{ const u=go(t,.8,2.2); return big(70,120,"HO⁻",30)+big(268,120,"CH₃–Br",30)+`<circle cx="50" cy="86" r="4" fill="${INK}"/><circle cx="62" cy="86" r="4" fill="${INK}"/><path d="M60 74Q130 0 ${218} 84" fill="none" stroke="#c40000" stroke-width="4" stroke-dasharray="${f(220*u)} 400"/>`+show(u>=1?1:0,`<path d="M223 92L207 84L219 72Z" fill="#c40000"/>`)+big(180,204,"Where does the pair go?",20); }});
["oc-eadd","oc-elim","oc-lg","oc-mech","oc-sn"].forEach(k=>{ C[k+"#ag"]=AG("CBr"); });
C["oc-eadd#ag"]=Object.assign({},C["oc-eadd#ag"],{art:t=>show(go(t,.2,.7),om("st","C=C",20,34,170,120)+big(222,102,"+",30)+big(286,102,"H–Br",28))+show(go(t,1,1.5),big(180,194,"Which electrons move first?",20))});
C["oc-lg#gp"]={p:"Decide whether a group is a good leaving group or a poor one.",say:"A group leaves easily if it is stable by itself with the extra pair of electrons. Add an H⁺ to the group, decide whether the acid you get is strong, and use that to choose.",art:bins(["Good","Poor"],{fs:23})};
C["oc-lg#wl"]={p:"Predict whether a substitution or elimination will happen.",say:"Hydroxide is a poor leaving group, so an alcohol often won’t react until an acid is added. Find the group that would have to leave in each example, and decide whether it can.",art:bins(["Reacts","No reaction"],{fs:20})};
C["oc-mech#ne"]={p:"Decide whether a particle is a nucleophile or an electrophile.",say:"A nucleophile has a pair of electrons to give, and an electrophile has room to accept one. Look for lone pairs, double bonds and charges to decide which one each particle is.",art:bins(["Nucleophile","Electrophile"],{fs:19})};
C["oc-mech#sg"]={p:"Find the atoms that give and accept electrons in a reaction.",say:"In a polar bond, one atom is slightly positive, and that is where a nucleophile attacks. Click the atom or bond that gives the electrons, and then click the atom that accepts them.",art:rxn("CBr","OH⁻","Which atom gives the electrons?")};
C["oc-sn#sw"]={p:"Decide whether a molecule reacts by SN1 or SN2.",say:"If the carbon that holds the leaving group is crowded, a nucleophile can’t get to it until the group is gone. Count the carbons bonded to it, and choose the mechanism.",art:bins(["SN1","SN2"],{fs:24})};

/* the animations and simple models show a copy of their own first picture */
const SAY=(k,p,say)=>{ C[k]={p,say}; };
SAY("oc-addition#bm","See what happens to a double bond in an addition reaction.","Orange bromine water turns colorless when it is shaken with ethene. Play the model, and find out where the two bromine atoms go and which bond has to open.");
SAY("oc-substitution#bm","See how one atom takes the place of another.","Methane has no room for more atoms, because its carbon already has four bonds. Play the model, and find out what has to happen before chlorine can bond to it.");
SAY("oc-combustion#bm","See how the atoms in a fuel are rearranged when it burns.","A gas stove turns methane and oxygen into two gases that you can’t see. Play the model, follow the carbon and hydrogen atoms, and find out what they end up bonded to.");
SAY("oc-combustion#ma","Follow every atom through a combustion reaction.","The atoms in the fuel don’t disappear when it burns. Step through the reaction, and watch where each carbon, hydrogen and oxygen atom goes.");
SAY("oc-condense#bm","See how two molecules join and make water.","Esters, ethers, amides and starch are all made in the same way. Choose a pair of molecules, play the model, and look for the atoms that leave each time.");
SAY("oc-esterify#bm","See how an acid and an alcohol make an ester.","Banana flavoring can be made in a lab from an acid and an alcohol. Play the model, and find out which atoms leave and which ones hold the ester together.");
SAY("oc-etherify#bm","See how two alcohols make an ether.","Two molecules of the same alcohol can react with each other. Play the model, watch which atoms leave, and count how many oxygen atoms are left in the larger product.");
SAY("oc-polymer#bm","See how small molecules link into a polymer.","A plastic bag is made of chains that are thousands of units long. Play the model, and find out what has to happen to each double bond before the molecules can link.");
SAY("oc-polymer#mp","Follow the bonds as a polymer forms.","Each new molecule is added in the same way as the one before it. Step through the reaction, and look for the part of the chain that repeats.");
SAY("oc-cracking#bm","See how a long alkane breaks into two smaller molecules.","There aren’t enough hydrogen atoms for both pieces to be alkanes. Play the model, and find out what the two carbons do when the bond between them breaks.");
SAY("oc-cracking#mk","Follow the atoms as an alkane is cracked.","The octane in this example breaks into two smaller molecules. Step through the reaction, and compare the bonds in each product with the bonds in the molecule you started with.");
SAY("oc-saponify#bm","See how a base breaks a fat into soap and glycerol.","A fat has three long chains held together by ester groups. Play the model, and find out which bond breaks and what the pieces turn into.");
SAY("oc-saponify#ms","Follow the atoms as soap is made.","Soap has a long carbon chain and an end with a charge. Step through the reaction, and find out how the charged end forms.");
SAY("oc-ferment#bm","See where the carbon atoms in sugar go during fermentation.","Glucose has a chain of 6 carbon atoms. Play the model, count how many end up in ethanol, and count how many end up in carbon dioxide.");
SAY("oc-mech#bm","See how a nucleophile bonds to an electrophile.","Ammonia has a pair of electrons that it isn’t sharing, and H⁺ has no electrons at all. Play the model, and watch where the new bond comes from.");
SAY("oc-mech#ma","Learn how to read a reaction mechanism.","An equation only shows what you start and end with, but a mechanism shows each step in between. Follow each curved arrow from the electrons to the place where they go.");
SAY("oc-lg#bm","See what a leaving group takes with it.","When a bond breaks, both electrons can go with one of the atoms. Compare the two leaving groups in the model, and watch what happens to the pair of electrons in the bond.");
SAY("oc-lg#ma","See when the leaving group leaves in a mechanism.","In some reactions, the leaving group goes first, and in others it is pushed out. Step through each mechanism, and find the arrow that shows the leaving group taking its electrons.");
SAY("oc-sn#bm","See how a nucleophile takes the place of a leaving group.","The carbon in this molecule can’t have five bonds, so one group has to go as another one arrives. Play the model, and compare the molecule before and after.");
SAY("oc-sn#ma","Compare the SN1 and SN2 mechanisms.","Both mechanisms trade one group for another, but the order of the steps is different. Step through each one, and look at when the old bond breaks and when the new one forms.");
SAY("oc-elim#bm","See how a double bond forms in an elimination.","An elimination is the opposite of an addition. Play the model, and find out which two atoms or groups leave and what the carbons do with the electrons that are left.");
SAY("oc-elim#ma","Compare the E1 and E2 mechanisms.","Both mechanisms end with an alkene, but one of them has a carbocation in the middle and the other doesn’t. Step through each one, and find out what the base does.");
SAY("oc-eadd#bm","See the two steps of an electrophilic addition.","HBr doesn’t add to both carbons at the same time. Play the model one step at a time, and look at the charge on the carbon after the first step.");
SAY("oc-eadd#ma","Follow the electrons in an electrophilic addition.","The electrons in a double bond are easy to reach, so they start the reaction. Step through each mechanism, and find out what forms before the final product.");
SAY("oc-eas#bm","See how a group replaces a hydrogen on benzene.","Benzene reacts with bromine more slowly than an alkene does, and it keeps its ring at the end. Play the model, and find out which atom leaves the ring.");
SAY("oc-eas#mb","Follow the electrons in an aromatic substitution.","The ring gives up a pair of electrons and then gets it back. Step through the mechanism, and find out why the ring loses a hydrogen instead of keeping both groups.");
SAY("oc-oxid#bm","See what an oxidizing agent takes from an alcohol.","The oxygen atom in this model takes two hydrogen atoms from methanol. Play it, and find out what the carbon and oxygen do after their hydrogen atoms are gone.");
SAY("oc-oxid#ma","Compare the oxidation of different alcohols.","A primary alcohol and a secondary alcohol don’t make the same product. Step through each reaction, and watch the carbon that holds the –OH.");
SAY("oc-reactions#bm","Compare the main kinds of organic reactions.","Millions of organic reactions fit into just a few families. Choose each one, play the model, and compare what happens to the molecules.");
C["oc-ferment#bm"].art=t=>show(go(t,.2,.7),[0,1,2,3,4,5].map(i=>(i?`<path d="M${40+i*56-42} 84H${40+i*56-14}" stroke="${INK}" stroke-width="5"/>`:"")).join("")+[0,1,2,3,4,5].map(i=>atom(40+i*56,84,19,"C")).join("")+big(180,136,"The carbon atoms in glucose",18))+show(go(t,1.2,1.7),big(180,188,"Where do they go?",22));
})();
