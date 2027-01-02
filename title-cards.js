/* title-cards.js: the objective and the small moving picture on the title card of each activity. Used by folds.js, which explains the format.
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
  art:t=>{ const u=go(t,1.4,3.6), gap=78+u*92, x=180-gap/2, X=180+gap/2, whole=u<.55;
    return (whole?`<path d="M${f(x)} 92H${f(X)}" stroke="${INK}" stroke-width="5"/>`:"")+atom(x,92,34,"H")+atom(X,92,34,"H")+show(go(t,.7,1.3),arrow(180,140,-90)+words(180,212,"Energy")); }};

C["b-bonds#maker"]={p:"Determine which type of bond two elements form.",
  art:t=>{ const u=go(t,.4,1.5), tile=(x,n,s,name,c)=>`<rect x="${f(x)}" y="28" width="92" height="100" rx="4" fill="${c}" stroke="${INK}" stroke-width="2"/>`+words(x+46,49,n,{fs:14})+words(x+46,90,s,{fs:36,w:700,math:false})+words(x+46,116,name,{fs:14});
    return tile(-100+u*150,"11","Na","Sodium","#f6c3cc")+tile(368-u*150,"17","Cl","Chlorine","#bfe3f5")+show(go(t,1.5,1.9),words(180,90,"+",{fs:32,math:false}))
      +["Ionic?","Covalent?","Metallic?"].map((w,i)=>show(go(t,2+i*.5,2.5+i*.5),words(64+i*116,182,w,{fs:18}))).join(""); }};

C["t-heat#transfer"]={p:"Observe how heat moves by conduction, convection and radiation.",
  art:t=>{ const a=go(t,.4,.9), b=go(t,1.4,1.9), c=go(t,2.4,2.9);
    const k=solid(26,74,2,4,20,8,"#E00000",t,1.7)+solid(70,74,2,4,20,8,"#2E75D6",t,.6), loop=[0,1,2,3,4,5,6,7,8,9].map(i=>{ const q=(i/10+t*.09)*2*Math.PI; return `<circle cx="${f(180+Math.cos(q)*24)}" cy="${f(104+Math.sin(q)*28)}" r="6" fill="${Math.cos(q)<0?"#E00000":"#2E75D6"}" stroke="${INK}" stroke-width="1.5"/>`; }).join("");
    const w=`<path d="M136 56V146H224V56" fill="none" stroke="${INK}" stroke-width="3"/><path d="M138 64H222V144H138Z" fill="#cbe6f8"/><path d="M138 64H222" stroke="#4f93c9" stroke-width="2"/>`+loop;
    const ray=[0,1].map(i=>A.WAVE.photon(284+((t*26+i*34)%34)+22,84+i*40,0,{t,w:16,L:40,amp:6,c:A.WAVE.IR})).join("");
    return show(a,`<path d="M58 60V148" stroke="${INK}" stroke-width="2"/><rect x="12" y="60" width="92" height="88" fill="none" stroke="${INK}" stroke-width="2.5"/>`+k+words(58,186,"Conduction"))+show(b,w+words(180,186,"Convection"))+show(c,ray+words(302,186,"Radiation")); }};

C["t-heat#label"]={p:"Identify the type of heat transfer in everyday examples."};

C["greenhouse#gh"]={p:"Determine which gases in the air absorb visible light and infrared radiation, and what happens to the energy they absorb.",
  art:t=>{ const x=96+((t*34)%110), v=A.WAVE.photon(x,72,0,{t,w:16,L:60,c:"#00A651"}), i=A.WAVE.photon(x,140,0,{t,w:26,L:72,c:A.WAVE.IR});
    const m=A.GREEN.mol("CO2",286,106,1.7,0);
    return show(go(t,.3,.8),m)+show(Math.min(go(t,.8,1.2),clamp((206-x)/14)),v+i)+show(go(t,.8,1.3),words(90,38,"Visible light")+words(90,186,"Infrared radiation")); }};

C["t-heat#equil"]={p:"Measure how the temperatures of a hot block and a cold block change when they touch.",
  art:t=>{ const u=go(t,1.4,3), g=(1-u)*46, L=52-g/2, R=180+g/2;
    return box(L,56,128,96,"#fbe3df")+solid(L+19,72,5,4,22.5,9,"#E00000",t,2)+box(R,56,128,96,"#e3effb")+solid(R+19,72,5,4,22.5,9,"#2E75D6",t,.7)+words(L+64,40,"Hot",{c:"#c40000"})+words(R+64,40,"Cool",{c:"#005ea3"})+show(go(t,3,3.6),words(180,190,"What happens to the particles?")); }};

C["t-heat#race"]={p:"Compare how quickly heat travels through metal, glass and plastic.",
  art:t=>{ const c=["#c8753d","#c9ced6","#9aa3ab","#cdeaf6","#f3dc9a"]; let s=`<path d="M36 138H324V196H36Z" fill="#f7c9c5"/><path d="M36 138H324" stroke="#c40000" stroke-width="2"/><path d="M36 118V197H324V118" fill="none" stroke="${INK}" stroke-width="3"/>`;
    c.forEach((k,i)=>{ const x=76+i*52, u=go(t,.3+i*.25,.9+i*.25), y=-150*(1-u); s+=`<g transform="translate(0 ${f(y)})"><rect x="${x-8}" y="52" width="16" height="134" fill="${k}" stroke="${INK}" stroke-width="2"/><rect x="${x-13}" y="40" width="26" height="12" rx="2" fill="#ffe28a" stroke="${INK}" stroke-width="2"/></g>`; });
    return s+show(go(t,2.4,2.9),words(180,22,"Butter on top, hot water below",{fs:14})); }};

C["t-heat#rate"]={p:"Determine what makes heat flow through a material faster or slower.",
  art:t=>{ const w=60+Math.sin(clamp(t-1,0,3.14)*2)*26, h=72+(t>4.14?Math.sin(clamp(t-4.14,0,3.14)*2)*28:0), L=180-w/2, R=180+w/2, s=((t*22)%14);
    return box(L-104,42,104,130,HOT)+box(R,42,104,130,COLD)+box(L,107-h/2,w,h,"#cb8a45")+arrow(180+17+s-7,107,0,34,24)+words(L-52,30,"Hot",{c:"#c40000"})+words(R+52,30,"Cold",{c:"#005ea3"})
      +show(go(t,1,1.4)*(1-go(t,4,4.3)),words(180,202,"Thickness"))+show(go(t,4.3,4.6),words(180,202,"Area")); }};
C["light#wave"]={p:"Determine how the wavelength and frequency of a light wave are related.",
  art:t=>{ const L=95-60*(.5-.5*Math.cos(t*.9)), n=300; let d=""; for(let x=0;x<=n;x+=2) d+=(x?"L":"M")+f(30+x)+" "+f(100-38*Math.sin((x/L-t*40/L)*2*Math.PI)); return `<path d="M30 100H330" stroke="#cfdde1" stroke-width="1.5"/><path d="${d}" fill="none" stroke="#c40000" stroke-width="3.5" stroke-linejoin="round"/>`+words(180,190,"Wavelength is changing"); }};
C["emspectrum#emgame"]={p:"Use a wavelength or frequency to identify the type of light."};
C["emspectrum#rank"]={p:"Rank four photons from highest to lowest energy.",
  art:t=>{ const w=[18,30,46,70]; return w.map((l,i)=>show(go(t,.3+i*.35,.8+i*.35),A.WAVE.photon(326,[142,46,190,94][i],0,{t,w:l,L:285,amp:11,c:["#7A3FD0","#00A651","#c40000","#EE7008"][i]}))).join(""); }};
C["greenhouse#sort"]={p:"Sort eight statements by whether they describe the ozone layer or the greenhouse effect.",
  art:t=>{ const u=go(t,.4,1), v=go(t,1.4,2), bin=(x,w)=>box(x,40,150,120,"#fff")+words(x+75,190,w); return show(u,bin(20,"Ozone layer")+A.SIMK.draw({atoms:[["O",0,-8,10],["O",-24,8,10],["O",24,8,10]],bonds:[[0,1,1],[0,2,2]]},95,102,0,1.6))+show(v,bin(190,"Greenhouse effect")+A.GREEN.mol("CO2",265,100,1.6,0)); }};
/* ---- Unit 2 ---- */
/* a symbol with its mass number, atomic number and charge, centered at x,y */
const sym=(x,y,o,fs=64)=>{ const w=A.symW(o.s)*fs*1.04, k=fs*.42, t=(X,Y,v,a)=>`<text x="${f(X)}" y="${f(Y)}" font-family="InterSupSub,Inter,Arial" font-weight="700" font-size="${f(k)}" text-anchor="${a}" fill="${INK}">${v}</text>`;
  return `<text x="${x}" y="${f(y+fs*.36)}" font-family="InterSupSub,Inter,Arial" font-weight="700" font-size="${fs}" text-anchor="middle" fill="${INK}">${o.s}</text>`+(o.A?t(x-w/2-4,y-fs*.12,o.A,"end"):"")+(o.Z?t(x-w/2-4,y+fs*.48,o.Z,"end"):"")+(o.q?t(x+w/2+4,y-fs*.12,o.q,"start"):""); };
/* a Bohr Model with its corner at x,y */
const bohr=(x,y,size,o)=>A.bohrSVG(Object.assign({size},o)).replace(/<svg [^>]*>/,`<svg x="${f(x)}" y="${f(y)}" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`);
const ball=(x,y,r,k)=>A.P[k](x,y,r);
/* cards that arrive one after another: [x,y,w,h,words] */
const cards=(t,L,o={})=>L.map((c,i)=>show(go(t,.3+i*(o.gap||.4),.7+i*(o.gap||.4)),box(c[0],c[1],c[2],c[3],c[5]||"#fff")+words(c[0]+c[2]/2,c[1]+c[3]/2+6,c[4],{fs:c[6]||16,math:false}))).join("");
const same=(to,from)=>{ C[to]=C[from]; };

C["overview#lab-atom"]={p:"Identify the location, mass and charge of each particle in an atom.",
  art:t=>bohr(80,10,200,{p:3,n:4,shells:[2,1]})+show(go(t,1,1.5)*(.6+.4*Math.sin(t*4)),`<circle cx="180" cy="110" r="42" fill="none" stroke="#c40000" stroke-width="3"/>`)};
C["overview#lab-sort"]={p:"Sort properties by whether they describe protons, neutrons or electrons.",
  art:t=>["proton","neutron","electron"].map((k,i)=>show(go(t,.3+i*.5,.8+i*.5),box(18+i*112,40,100,112,"#fff")+ball(68+i*112,96,k==="electron"?16:30,k)+words(68+i*112,184,["Protons","Neutrons","Electrons"][i]))).join("")};

C["history#go-keep-cutting-the-gold"]={p:"Determine how many times a piece of gold can be cut in half before one atom is left.",
  art:t=>{ const n=Math.min(5,Math.floor(t/.8)), w=240/2**n; return box(180-w/2,64,w,80,"#f2c230")+`<path d="M180 44V164" stroke="#c40000" stroke-width="3" stroke-dasharray="7 5"/>`+words(180,200,n===1?"1 cut":n+" cuts",{fs:18}); }};
C["history#crt"]={p:"Determine what a cathode ray is made of.",
  art:t=>{ const u=go(t,.3,1.4), x=30+u*290, on=go(t,2,2.4); return box(110,42,120,14,"#e9eef0")+box(110,150,120,14,"#e9eef0")+show(on,words(170,34,"+",{fs:26,math:false})+words(170,192,"−",{fs:26,math:false}))+`<path d="M30 103H${f(x)}" stroke="#2fae5b" stroke-width="5" opacity="${f(1-on)}"/>`+show(on,words(292,109,"?",{fs:44,math:false})+`<path d="M30 103H150" stroke="#2fae5b" stroke-width="5"/>`); }};
C["history#foil"]={p:"Compare the results of the gold foil experiment with what the Plum Pudding Model predicted.",
  art:t=>{ let s=box(206,26,12,150,"#f2c230"); for(let i=0;i<4;i++){ const x=30+((t*70+i*43)%166); s+=`<g opacity="${f(Math.min(1,(196-x)/20))}">`+ball(x,56+i*30,9,"proton")+`</g>`; } return s+words(110,204,"Alpha particles")+words(270,204,"Gold foil")+show(go(t,1.6,2.1),words(292,114,"?",{fs:48,math:false})); }};
C["history#go-where-is-the-electron"]={p:"Compare the Bohr Model and the Electron Cloud Model of the atom.",
  art:t=>{ let s=`<circle cx="180" cy="110" r="78" fill="none" stroke="#56616a" stroke-width="2" stroke-dasharray="6 5"/>`+ball(180,110,13,"proton"); const k=[[60,20],[200,52],[310,74],[130,64],[20,88],[255,40],[95,58]], i=Math.floor(t/.7)%k.length, a=k[i][0]*Math.PI/180; return s+ball(180+Math.cos(a)*k[i][1],110+Math.sin(a)*k[i][1],7,"electron")+words(180,212,"Look "+(Math.floor(t/.7)+1),{fs:15}); }};
C["history#match-lab"]={p:"Match each piece of evidence to the atomic model that it supports.",
  art:t=>cards(t,[[20,30,140,64,"Evidence","#fff3df"],[20,116,140,64,"Evidence","#fff3df"],[200,30,140,64,"Atomic model","#e2f4f8"],[200,116,140,64,"Atomic model","#e2f4f8"]])+show(go(t,2.2,2.7),`<path d="M160 62L200 148M160 148L200 62" stroke="#c40000" stroke-width="3" stroke-dasharray="6 5"/>`)};

C["coulomb#netgame"]={p:"Count the charges in each object and calculate its net charge.",
  art:t=>{ let s=""; for(let i=0;i<4;i++) s+=show(go(t,.2+i*.2,.5+i*.2),ball(66+i*76,66,24,"proton")); for(let i=0;i<3;i++) s+=show(go(t,1.1+i*.2,1.4+i*.2),ball(66+i*76,132,16,"electron")); return s+show(go(t,2,2.5),words(180,196,"Net charge = ?",{fs:20,math:false})); }};
C["coulomb#lab-force"]={p:"Determine how the size of the charges and the distance between them change the force of attraction.",
  art:t=>{ const g=95+30*Math.cos(t*1.1), x=180-g, X=180+g; return ball(x,96,28,"proton")+ball(X,96,20,"electron")+A.U3.measure(x,X,142,"Distance",{below:true,d:14,w:2.5,fs:16}); }};

C["counting#counter"]={p:"Determine the number of protons, neutrons and electrons in different atoms.",
  art:t=>show(go(t,.2,.7),sym(92,100,{s:"Na",A:23,Z:11},66))+["proton","neutron","electron"].map((k,i)=>show(go(t,1.1+i*.4,1.5+i*.4),ball(224,48+i*56,k==="electron"?12:20,k)+words(292,54+i*56,"= ?",{fs:22,math:false}))).join("")};
C["counting#writer"]={p:"Write the isotope symbol of an atom from its particles.",
  art:t=>bohr(12,22,168,{p:5,n:6,shells:[2,3]})+show(go(t,1,1.5),`<path d="M192 106H232M222 96L234 106L222 116" fill="none" stroke="${INK}" stroke-width="3.5"/>`)+show(go(t,1.6,2.1),sym(302,106,{s:"?",A:"?",Z:"?"},66))};
C["isotopes#iso-writer"]={p:"Write the isotope symbol of an atom from its particles.",
  art:C["counting#writer"].art};

C["ions#ionlab"]={p:"Determine what happens to the charge of an atom when it loses or gains electrons.",
  art:t=>{ const u=go(t,1.2,2.8); return bohr(20,12,196,{p:11,n:12,shells:u>0?[2,8]:[2,8,1]})+(u>0?ball(118+u*180,24+u*70,7,"electron"):"")+show(go(t,2.8,3.2),words(290,150,"Charge = ?",{fs:18,math:false})); }};
C["ions#ion-game"]={p:"Write the symbol of an ion from its protons, neutrons and electrons.",
  art:t=>["proton","neutron","electron"].map((k,i)=>show(go(t,.3+i*.4,.7+i*.4),ball(48,48+i*56,k==="electron"?12:20,k)+words(112,54+i*56,["12","12","10"][i],{fs:24,math:false}))).join("")+show(go(t,1.7,2.2),sym(268,104,{s:"?",A:"?",Z:"?",q:"?"},66))};
["ions","bohr","excited"].forEach((p,i)=>{ C[p+"#build-bohr"]={p:["Draw the Bohr Model of an ion.","Draw the Bohr Model of a neutral atom.","Draw the Bohr Model of an atom in an excited state."][i],
  art:t=>`<g fill="none" stroke="#56616a" stroke-width="2"><circle cx="180" cy="110" r="52"/><circle cx="180" cy="110" r="88"/></g><circle cx="180" cy="110" r="24" fill="#eef6fb" stroke="${INK}" stroke-width="2"/>`+[[-150,62,"proton",0],[-128,150,"neutron",0],[150,96,"electron",1]].map((q,k)=>{ const u=go(t,.4+k*.8,1.3+k*.8), tx=q[3]?180+52*Math.cos(-.9):180+(k?10:-10), ty=q[3]?110+52*Math.sin(-.9):110, x0=180+q[0]; return ball(x0+(tx-x0)*u,q[1]+(ty-q[1])*u,q[3]?8:10,q[2]); }).join("")}; });

C["isotopes#explorer"]={p:"Build isotopes and determine what changes when the number of neutrons changes.",
  art:t=>{ const u=go(t,1,2.2); return A.nucleusSVG(150,108,6,u>=1?7:6,{maxDraw:20,maxR:52})+(u<1?ball(318-u*110,60+u*30,13,"neutron"):"")+words(150,200,"Carbon")+show(go(t,2.4,2.9),words(280,116,"What changed?",{fs:18})); }};
C["isotopes#sorter"]={p:"Determine whether two atoms are isotopes of each other.",
  art:t=>show(go(t,.3,.8),sym(100,92,{s:"Cl",A:35,Z:17},62))+show(go(t,.9,1.4),sym(282,92,{s:"Cl",A:37,Z:17},62))+show(go(t,1.8,2.3),words(180,192,"Isotopes?",{fs:22}))};

C["avgmass#calc"]={p:"Calculate an average atomic mass one step at a time.",
  art:t=>["35","35","37","35"].map((m,i)=>show(go(t,.3+i*.35,.7+i*.35),atom(54+i*84,78,32,"Cl")+words(54+i*84,138,m+" u",{fs:17,math:false}))).join("")+show(go(t,2,2.5),words(180,190,"Average mass = ?",{fs:20,math:false}))};
C["avgmass#practice"]={p:"Calculate the average atomic mass of an element from its isotopes.",
  art:t=>{ const rows=[["Isotope","Mass (u)","Abundance"],["Cu-63","62.93","69.15%"],["Cu-65","64.93","30.85%"]]; return rows.map((r,i)=>show(go(t,.2+i*.5,.6+i*.5),r.map((c,j)=>box(22+j*106,26+i*40,106,40,i?"#fff":"#e2f4f8")+words(75+j*106,52+i*40,c,{fs:16,w:i?500:700,math:false})).join(""))).join("")+show(go(t,1.9,2.4),words(180,190,"Average mass = ?",{fs:20,math:false})); }};
C["avgmass-ms#ms"]={p:"Use a mass spectrum to calculate an average atomic mass and identify the element.",
  art:t=>`<path d="M60 26V166H330" fill="none" stroke="${INK}" stroke-width="2.5"/>`+[[110,112],[190,46],[270,78]].map((b,i)=>{ const u=go(t,.4+i*.5,1+i*.5); return `<path d="M${b[0]} 165V${f(165-b[1]*u)}" stroke="#c40000" stroke-width="7"/>`; }).join("")+words(195,196,"Mass (u)",{math:false})+`<g transform="translate(36 98) rotate(-90)">${words(0,0,"Abundance")}</g>`};

C["bohr#fill"]={p:"Determine how electrons are arranged in energy levels.",
  art:t=>{ const n=Math.min(6,1+Math.floor(t/.7)); return bohr(75,5,210,{p:6,n:6,shells:n>2?[2,n-2]:[n],minShells:2}); }};
C["bohr#sprint"]={p:"Write the shell notation of different atoms and ions.",
  art:t=>bohr(12,16,184,{p:8,n:8,shells:[2,6]})+show(go(t,1,1.5),words(280,100,"O: ? - ?",{fs:28,math:false}))};
C["bohr#builder"]={p:"Build atoms and ions by placing protons, neutrons and electrons.",
  art:C["bohr#build-bohr"].art};
C["bohr#gp"]={p:"Compare the electron arrangements of elements in the same group and in the same period.",
  art:t=>[[3,[2,1],4,"Li"],[11,[2,8,1],12,"Na"]].map((e,i)=>show(go(t,.3+i*.6,.9+i*.6),bohr(14+i*172,8,160,{p:e[0],n:e[2],shells:e[1]})+words(94+i*172,192,e[3],{fs:20,math:false}))).join("")};
C["lewis#gp"]=Object.assign({},C["bohr#gp"],{});
C["lewis#draw"]={p:"Draw the Lewis dot diagram of an element.",
  art:t=>{ const n=Math.min(5,Math.floor(t/.6)); return A.lewisSVG("N",Math.max(1,n),150).replace(/<svg ([^>]*)>/,(m,a)=>{ const v=(a.match(/viewBox="([^"]*)"/)||[])[1].split(/\s+/).map(Number), k=2.6, w=v[2]*k, h=v[3]*k; return `<svg x="${f(180+v[0]*k)}" y="${f(110+v[1]*k)}" width="${f(w)}" height="${f(h)}" viewBox="${v.join(" ")}">`; }); }};
C["valence#detective"]={p:"Use clues about electrons and the periodic table to identify an element.",
  art:t=>cards(t,[[30,22,220,40,"Clue 1","#e2f4f8"],[30,74,220,40,"Clue 2","#e2f4f8"],[30,126,220,40,"Clue 3","#e2f4f8"]],{gap:.8})+words(304,118,"?",{fs:72,math:false})};

C["excited#goe"]={p:"Classify an electron configuration as a ground state, an excited state or impossible.",
  art:t=>show(go(t,.2,.6),words(180,70,"2-7-1",{fs:46,math:false}))+["Ground?","Excited?","Impossible?"].map((w,i)=>show(go(t,1+i*.5,1.5+i*.5),words(62+i*120,160,w,{fs:18}))).join("")};
C["excited#excite"]={p:"Determine how much energy an electron needs to move to a higher energy level.",
  art:t=>{ const q=t%4.2, up=go(q,1.1,1.6)-go(q,2.6,3.1), r=30+up*46, w=o=>A.WAVE.photon(o.x,o.y,o.a,{t,w:16,L:52,c:"#00A651"}); return `<circle cx="180" cy="110" r="30" fill="none" stroke="#56616a" stroke-width="2"/><circle cx="180" cy="110" r="76" fill="none" stroke="#56616a" stroke-width="2"/>`+ball(180,110,11,"proton")+ball(180,110-r,8,"electron")+(q<1.1?w({x:60+q*82,y:78,a:0}):"")+(q>3?show(1-go(q,3.9,4.2),w({x:200+(q-3)*100,y:80,a:0})):""); }};
C["spectra#scope"]={p:"Observe how electrons that fall to lower energy levels produce the lines in an emission spectrum.",
  art:t=>{ const L=[656.3,486.1,434.0,410.2], X=v=>30+(v-380)/340*300; let s=`<rect x="30" y="70" width="300" height="70" fill="#000"/>`; L.forEach((v,i)=>{ s+=show(go(t,.6+i*.7,.9+i*.7),`<rect x="${f(X(v)-2)}" y="70" width="4" height="70" fill="${A.wl2rgb(v)}"/>`); }); return s+words(180,48,"Hydrogen",{fs:18})+words(180,176,"400 nm to 700 nm",{fs:15,math:false}); }};
C["spectra#idgame"]={p:"Identify an unknown element by matching its emission spectrum with known spectra.",
  art:t=>{ const band=(y,k,n,u)=>show(u,words(180,y-9,n,{fs:15})+`<rect x="30" y="${y}" width="300" height="42" fill="#000"/>`+A.SPECTRA[k].lines.map(l=>`<rect x="${f(30+(l[0]-380)/340*300-1.6)}" y="${y}" width="3.2" height="42" fill="${A.wl2rgb(l[0])}"/>`).join("")); return band(30,"He","Unknown",go(t,.2,.7))+band(98,"Na","Sodium",go(t,1,1.5))+band(166,"He","Helium",go(t,1.8,2.3)); }};

C["orb-q-quantum#qexp"]={p:"Identify what each of the four quantum numbers describes.",
  art:t=>["n","ℓ","m","m"].map((q,i)=>show(go(t,.3+i*.5,.8+i*.5),box(20+i*82,56,72,72,"#efe8f8")+`<text x="${56+i*82}" y="${103}" font-family="InterSupSub,Inter,Arial" font-size="32" font-style="italic" text-anchor="middle" fill="${INK}">${q}${i>1?`<tspan font-size="18" dy="8">${i===2?"ℓ":"s"}</tspan>`:""}</text>`+words(56+i*82,154,["Level","Subshell","Orbital","Spin"][i],{fs:15}))).join("")};
C["orb-q-quantum#qgame"]={p:"Use quantum numbers to describe electrons.",
  art:t=>show(go(t,.3,.8),words(180,96,"(2, 1, 0, +½)",{fs:34,math:false}))+show(go(t,1.4,1.9),words(180,160,"Is this set allowed?",{fs:20}))};

[["g-shell","bohr#sprint"],["g-iso","counting#writer"],["g-ion","ions#ion-game"],["g-det","valence#detective"]].forEach(q=>same("practice#"+q[0],q[1]));
C["practice#g-iso"]=C["isotopes#iso-writer"];
C["practice#g-free"]={p:"Check the number of protons, neutrons and electrons in any isotope or ion.",
  art:t=>show(go(t,.3,.8),sym(110,104,{s:"S",A:32,Z:16,q:"2−"},76))+["proton","neutron","electron"].map((k,i)=>show(go(t,1.2+i*.4,1.6+i*.4),ball(238,48+i*56,k==="electron"?12:20,k)+words(302,54+i*56,"= ?",{fs:22,math:false}))).join("")};
C["practice#g-reg"]={p:"Answer Regents questions about atomic structure.",
  art:t=>cards(t,[[24,30,140,140,"Passage","#e2f4f8"],[196,30,140,38,"Question 1"],[196,81,140,38,"Question 2"],[196,132,140,38,"Question 3"]],{gap:.5})};
C["practice#a-ccc"]={p:"Use particles to explain data from real situations.",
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
/* the same shape and colors as the diagrams on the page */
const PD=(()=>{ const S=A.U7&&A.U7.PD; if(!S) return ""; const X=x=>f(36+x*300), Y=y=>f(186-y*160), {xt,yt,xc,yc}=S.P0, L=a=>a.map(([x,y])=>`L${X(x)} ${Y(y)}`).join(""), top=X(S.fus(1)), line=`fill="none" stroke="${INK}" stroke-width="3"`, dot=(x,y)=>`<circle cx="${X(x)}" cy="${Y(y)}" r="5.5" fill="#F2B705" stroke="${INK}" stroke-width="2"/>`;
  return `<path d="M36 26H336V186H36Z" fill="#f5c9c9"/><path d="M${top} 26H${X(xc)}${L([[xc,yc]])}${L(S.vp.slice().reverse())}Z" fill="#bcd8f4"/><path d="M36 26H${top}${L([[xt,yt]])}${L(S.sb.slice().reverse())}V186Z" fill="#c4ebd2"/><path d="M${X(xc)} 26H336V${Y(yc)}H${X(xc)}Z" fill="#ddd0ee"/><path d="M${X(xc)} 26V${Y(yc)}H336" fill="none" stroke="#7030a0" stroke-width="1.5" stroke-dasharray="5 4"/><path d="M${L(S.sb).slice(1)}" ${line}/><path d="M${L(S.vp).slice(1)}" ${line}/><path d="M${X(xt)} ${Y(yt)}L${top} 26" ${line}/>${dot(xt,yt)}${dot(xc,yc)}<path d="M36 26V186H336" fill="none" stroke="${INK}" stroke-width="2.5"/>`; })();

C["t-energy#spring"]={p:"Observe how the potential energy of two particles changes as they are pulled apart.",
  art:t=>{ const g=64+44*(.5-.5*Math.cos(t*1.5)), x=180-g, X=180+g, n=9; let d=`M${f(x+22)} 100`; for(let i=1;i<n*2;i++) d+=`L${f(x+22+(X-x-44)*i/(n*2))} ${i%2?84:116}`; return `<path d="${d}L${f(X-22)} 100" fill="none" stroke="#7a868d" stroke-width="3.5" stroke-linejoin="round"/>`+atom(x,100,26,"H")+atom(X,100,26,"H"); }};
C["t-energy#ke"]={p:"Determine how the speed of particles affects their kinetic energy.",
  art:t=>[[60,1.1,"Slow"],[136,2.9,"Fast"]].map(r=>{ const u=(t*r[1]*.25)%1, k=u<.5?u*2:2-u*2; return words(48,r[0]+6,r[2],{fs:18})+`<path d="M92 ${r[0]+24}H336" stroke="#cfdde1" stroke-width="2"/><circle cx="${f(110+k*208)}" cy="${r[0]}" r="17" fill="#2E75D6" stroke="${INK}" stroke-width="2"/>`; }).join("")};
C["t-energy#coaster"]={p:"Observe how potential energy and kinetic energy change on a roller coaster.",
  art:t=>{ const y=x=>112-62*Math.cos((x-40)/280*3*Math.PI)*(1-(x-40)/700), u=.5-.5*Math.cos(Math.min(t*.75,Math.PI)); let d=""; for(let x=40;x<=320;x+=4) d+=(d?"L":"M")+x+" "+f(y(x)); const x=44+u*200, a=Math.atan2(y(x+2)-y(x-2),4)*180/Math.PI; return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="5"/><g transform="translate(${f(x)} ${f(y(x))}) rotate(${f(a)})"><rect x="-16" y="-24" width="32" height="16" rx="3" fill="#c40000" stroke="${INK}" stroke-width="2"/><circle cx="-9" cy="-6" r="5" fill="${INK}"/><circle cx="9" cy="-6" r="5" fill="${INK}"/></g>`; }};

C["t-temp#hvt"]={p:"Determine whether each statement describes heat or temperature.",
  art:t=>show(go(t,.3,.8),arrow(136,96,0,92,46)+words(92,176,"Heat",{fs:20}))+show(go(t,1.1,1.6),thermo(268,28,96,.55)+words(268,176,"Temperature",{fs:20}))};
C["t-temp#conv"]={p:"Convert temperatures between degrees Celsius and kelvins.",
  art:problem("K = °C + 273",["25 °C","? K"],40)};
C["t-temp#tri"]={p:"Compare the same temperature on the Celsius, Kelvin and Fahrenheit scales.",
  art:t=>{ const u=.45+.3*Math.sin(t*1.2); return ["°C","K","°F"].map((k,i)=>thermo(80+i*100,24,120,u)+words(80+i*100,200,k,{fs:20,math:false})).join(""); }};

C["t-diagrams#pdclick"]={p:"Identify what each region, line and point on a phase diagram represents.",
  art:t=>axes("Temperature","Pressure")+PD+[[84,92,"?"],[206,72,"?"],[262,142,"?"]].map((q,i)=>show(go(t,.6+i*.6,1+i*.6),words(q[0],q[1]+10,q[2],{fs:32,math:false}))).join("")};
C["t-diagrams#pd"]={p:"Determine how changing the temperature or the pressure changes the phase of a substance.",
  art:t=>{ const u=.5-.5*Math.cos(t*.9); return axes("Temperature","Pressure")+PD+`<path d="M80 82H300" stroke="#7a868d" stroke-width="2" stroke-dasharray="6 5"/><circle cx="${f(80+u*220)}" cy="82" r="10" fill="#1f8aa0" stroke="${INK}" stroke-width="2"/>`; }};
C["t-diagrams#read"]={p:"Use a phase diagram to identify phases, points and phase changes.",
  art:t=>axes("Temperature","Pressure")+PD+show(go(t,.6,1.1),`<path d="M196 84H288M276 74L290 84L276 94" fill="none" stroke="${INK}" stroke-width="4"/>`)+show(go(t,1.6,2.1),words(232,72,"?",{fs:32,math:false}))};

C["t-phases#explore"]={p:"Observe what happens to the particles during each of the six phase changes.",
  art:t=>["s","l","g"].map((k,i)=>show(go(t,.3+i*.6,.8+i*.6),phase(k,18+i*116,46,t)+words(64+i*116,174,["Solid","Liquid","Gas"][i],{fs:18}))).join("")};
C["t-phases#sort"]={p:"Determine whether each phase change is endothermic or exothermic.",
  art:t=>show(go(t,.3,.8),phase("l",42,54,t)+arrow(66,34,55,34,24)+words(88,182,"Absorbs heat?"))+show(go(t,1.1,1.6),phase("l",226,54,t)+arrow(344,40,-45,34,24)+words(272,182,"Releases heat?"))};
C["t-phases#equil"]={p:"Observe how a liquid and its gas reach equilibrium in a closed container.",
  art:t=>{ let s=box(100,24,160,160,"#fff")+`<rect x="101.5" y="126" width="157" height="56.5" fill="#cbe6f8"/><path d="M101 126H259" stroke="#4f93c9" stroke-width="2"/>`; for(let i=0;i<4;i++){ const u=((t*.35+i*.25)%1), up=i%2===0, y=up?120-u*78:42+u*78; s+=`<circle cx="${124+i*37}" cy="${f(y)}" r="7" fill="${"#E00000"}" stroke="${INK}" stroke-width="1.5"/><path d="M${124+i*37} ${f(up?y+12:y-12)}V${f(up?y+26:y-26)}" stroke="#7a868d" stroke-width="2.5"/>`; } return s; }};
C["t-phases#pquiz"]={p:"Use melting and boiling points to determine the phase of a substance.",
  art:t=>{ const u=go(t,.4,2.4); return thermo(96,22,140,.15+u*.35)+`<path d="M112 62H150M112 130H150" stroke="${INK}" stroke-width="2.5"/>`+words(158,68,"Boiling point",{a:"start",fs:17})+words(158,136,"Melting point",{a:"start",fs:17})+show(go(t,2.4,2.9),words(214,102,"Phase = ?",{fs:20,math:false})); }};

C["t-curves#fh"]={p:"Determine what happens to the heat that a substance absorbs.",
  art:t=>arrow(112,110,0,78,40)+box(130,62,100,96,"#cbe6f8")+solid(158,92,3,2,22,10,"#eef8ff",t,1.6)+thermo(286,34,104,.38)+show(go(t,1.4,1.9),words(64,60,"Heat"))};
C["t-curves#hc"]={p:"Construct a heating curve by adding heat to ice.",
  art:t=>axes("Heat added","Temperature")+curve(clamp((t-.3)/3.6))};
C["t-curves#cc"]={p:"Construct a cooling curve by removing heat from steam.",
  art:t=>axes("Heat removed","Temperature")+curve(clamp((t-.3)/3.6),HC.map(q=>[362-q[0],q[1]]).reverse())};
C["t-curves#match"]={p:"Label the phase or phase change in each part of a heating curve.",
  art:t=>axes("Heat added","Temperature")+curve(1)+[[88,176],[114,128],[196,132],[240,74],[322,84]].map((q,i)=>show(go(t,.4+i*.4,.8+i*.4),words(q[0],q[1],"?",{fs:24,math:false}))).join("")};
C["t-curves#draw"]={p:"Draw a heating curve from the starting and ending temperatures.",
  art:t=>axes("Heat added","Temperature")+HC.map((q,i)=>show(go(t,.3+i*.5,.6+i*.5),`<circle cx="${q[0]}" cy="${q[1]}" r="7" fill="#c40000" stroke="${INK}" stroke-width="2"/>`)).join("")};

/* solid going into the water of a foam cup */
const cup=(t,c,n)=>`<path d="M122 78L136 190H224L238 78Z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M128 108L137 187H223L232 108Z" fill="#cbe6f8"/><path d="M127 108H233" stroke="#4f93c9" stroke-width="2"/>`+[0,1,2,3].slice(0,n).map(i=>{ const u=go(t,.4+i*.35,1.3+i*.35); return `<rect x="${f(152+i*14-n)}" y="${f(20+u*110+i%2*6)}" width="${n>3?11:26}" height="${n>3?11:26}" fill="${c}" stroke="${INK}" stroke-width="2"/>`; }).join("");
C["t-calorimetry#lab"]={p:"Use the temperature of water to measure the heat released or absorbed when a solid dissolves.",
  art:t=>cup(t,"#fff",4)+thermo(306,40,104,.4)+show(go(t,2.4,2.9),words(62,120,"ΔT = ?",{fs:22,math:false}))};
C["t-calorimetry#lab-ice"]={p:"Measure the heat needed to melt 1 gram of ice.",
  art:t=>cup(t,"#eef8ff",2)+thermo(306,40,104,.7-.3*go(t,1.6,3.6))};

C["t-calc#heatanim"]={p:"Observe how adding heat changes the temperature and the particles of water.",
  art:t=>{ const u=go(t,.8,3.6); return arrow(108,110,0,70,38)+phase("l",134,58,t*(1+u))+thermo(292,34,110,.25+u*.45); }};
C["t-calc#cap"]={p:"Compare how much the temperature of different substances rises when they absorb the same heat.",
  art:t=>["#c8753d","#c9ced6","#a8cdf0"].map((c,i)=>show(go(t,.2+i*.3,.6+i*.3),box(26+i*112,66,84,64,c)+words(68+i*112,48,"10.0 g",{fs:16,math:false}))+show(go(t,1.4,1.9),arrow(68+i*112,140,-90,46,32))).join("")};
C["t-calc#kc"]={p:"Compare thermal conductivity with specific heat capacity.",
  art:t=>show(go(t,.3,.8),box(40,60,18,100,"#c8753d")+box(100,60,18,100,"#f3dc9a")+`<path d="M24 118H134" stroke="#c40000" stroke-width="3"/>`+words(79,190,"How fast?",{fs:18}))+show(go(t,1.2,1.7),thermo(226,48,88,.35)+thermo(300,48,88,.7)+words(263,190,"How much?",{fs:18}))};
C["t-calc#game"]={p:"Use q = mcΔT to solve problems about heat and temperature.",
  art:problem("q = mcΔT",["50.0 g","25.0 °C","q = ?"],50)};
C["t-calcpc#latent"]={p:"Compare the heat needed to melt ice with the heat needed to boil water.",
  art:t=>show(go(t,.3,.8),phase("s",52,40,t)+arrow(98,144,-90,36,30)+words(98,204,"Melting",{fs:18}))+show(go(t,1,1.5),phase("l",216,40,t)+arrow(262,144,-90,36,30)+words(262,204,"Boiling",{fs:18}))};
C["t-calcpc#game"]={p:"Calculate the heat absorbed or released during a phase change.",
  art:t=>show(go(t,.2,.7),math(96,82,"q = mH"+sb("f"),40))+show(go(t,.9,1.4),math(264,82,"q = mH"+sb("v"),40))+show(go(t,1.7,2.2),words(180,158,"Which one?",{fs:22}))};
C["t-calcsolve#which"]={p:"Choose the correct heat equation for each situation.",
  art:t=>["q = mcΔT","q = mH"+sb("f"),"q = mH"+sb("v")].map((e,i)=>show(go(t,.3+i*.5,.7+i*.5),box(84,22+i*62,192,50,"#fff")+math(180,56+i*62,e,30))).join("")};
C["t-calcsolve#game"]={p:"Solve heat problems by choosing the equation and using it.",
  art:t=>["q = mcΔT","q = mH"+sb("f"),"q = mH"+sb("v")].map((e,i)=>show(go(t,.3+i*.4,.7+i*.4),math(100,58+i*56,e,30))).join("")+show(go(t,1.7,2.2),words(272,122,"q = ? J",{fs:28,math:false}))};
C["t-calcsolve#curvecalc"]={p:"Calculate the heat needed to move water from one point on its heating curve to another.",
  art:t=>{ const u=go(t,.6,3); return axes("Heat added","Temperature")+curve(1)+[HC[1],[HC[1][0]+(HC[2][0]-HC[1][0])*clamp(u*2)+(HC[3][0]-HC[2][0])*clamp(u*2-1),142-54*clamp(u*2-1)]].map(q=>`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="10" fill="#1f8aa0" stroke="${INK}" stroke-width="2"/>`).join(""); }};
C["t-calcsolve#scale"]={p:"Calculate the heat for each part of a heating curve, and draw the parts to scale.",
  art:t=>{ const k=26*Math.sin(t*1.3); return axes("Heat added","Temperature")+curve(1,[[44,150],[150+k,150],[318,60]])+`<circle cx="${f(150+k)}" cy="150" r="10" fill="#1f8aa0" stroke="${INK}" stroke-width="2"/><path d="M${f(122+k)} 172H${f(178+k)}M${f(130+k)} 166L${f(121+k)} 172L${f(130+k)} 178M${f(170+k)} 166L${f(179+k)} 172L${f(170+k)} 178" fill="none" stroke="${INK}" stroke-width="2.5"/>`; }};

C["t-enthalpy#bondpe"]={p:"Determine how the potential energy of two atoms changes with the distance between them.",
  art:t=>{ const g=42+38*(.5+.5*Math.cos(t*1.2)); return atom(180-g,84,30,"H")+atom(180+g,84,30,"H")+A.U3.measure(180-g,180+g,132,"Distance",{below:true,d:14,w:2.5,fs:16}); }};
C["t-enthalpy#wells"]={p:"Compare the strength of two bonds using the decrease in potential energy when each one forms.",
  art:t=>[[36,70],[200,124]].map((q,i)=>{ let d=""; for(let n=0;n<=310;n++){ const r=n*.4, e=Math.exp(-(r-30)/16), y=48+q[1]*(1-(1-e)*(1-e)); if(y>20) d+=(d?"L":"M")+f(q[0]+r)+" "+f(y); } return show(go(t,.3+i*.7,.8+i*.7),`<path d="M${q[0]} 48H${q[0]+124}" stroke="#7a868d" stroke-width="2" stroke-dasharray="6 5"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="3.5"/>`); }).join("")};
C["t-enthalpy#steps"]={p:"Observe how energy changes as old bonds break and new bonds form in a reaction.",
  art:t=>{ const L=(x,y,w)=>`<path d="M${x} ${y}H${x+90}" stroke="${INK}" stroke-width="4"/>`+words(x+45,y-12,w,{fs:15}); return show(go(t,.2,.6),L(20,126,"Reactants"))+show(go(t,.9,1.4),L(136,50,"Atoms")+thin(118,54,-90,66,UPE))+show(go(t,1.9,2.4),L(252,150,"Products")+thin(238,146,90,90,DNE)); }};
C["t-enthalpy#arrows"]={p:"Add bond energies and compare the energy absorbed with the energy released.",
  art:t=>show(go(t,.3,.8),arrow(104,44,-90,96,56)+words(104,176,"Breaking bonds"))+show(go(t,1.1,1.6),arrow(260,142,90,96,56)+words(260,176,"Forming bonds"))+show(go(t,2,2.5),words(180,102,"?",{fs:44,math:false}))};
C["t-enthalpy#dissolve"]={p:"Determine whether a salt absorbs or releases heat when it dissolves.",
  art:t=>cup(t,"#fff",4)+thermo(306,40,104,.45)+show(go(t,2.4,2.9),words(62,104,"Hotter?",{fs:20})+words(62,140,"Colder?",{fs:20}))};
C["t-enthalpy#stations"]={p:"Predict whether a reaction will make its surroundings warmer or colder.",
  art:t=>cards(t,[[22,30,142,46,"2A + B → C + energy","#e2f4f8",13],[22,90,142,46,"ΔH = −120 kJ","#e2f4f8",16],[22,150,142,46,"Energy diagram","#e2f4f8",16]],{gap:.5})+thermo(238,34,110,.45)+show(go(t,1.9,2.4),words(308,112,"?",{fs:48,math:false}))};
C["t-enthalpy#dh"]={p:"Determine the new ΔH when an equation is reversed or multiplied.",
  art:t=>show(go(t,.3,.8),words(120,70,"A + B → C",{fs:24,math:false})+words(290,70,"−50 kJ",{fs:22,math:false}))+show(go(t,1.2,1.7),words(120,140,"C → A + B",{fs:24,math:false})+words(290,140,"? kJ",{fs:22,math:false}))};
C["t-hess#hgame"]=Object.assign({},C["t-enthalpy#dh"],{});
C["t-hess#hbuild"]={p:"Use Hess’s Law to determine the ΔH of a reaction.",
  art:t=>["A → B","B → C"].map((e,i)=>show(go(t,.3+i*.6,.8+i*.6),words(180,58+i*44,e,{fs:26,math:false}))).join("")+show(go(t,1.7,2.1),`<path d="M96 122H264" stroke="${INK}" stroke-width="3"/>`+words(84,102,"+",{fs:28,math:false}))+show(go(t,2.3,2.8),words(180,162,"A → C",{fs:28,math:false}))};
[["g-heat","t-calcsolve#game"],["g-curve","t-curves#match"],["g-temp","t-temp#conv"],["g-dh","t-enthalpy#dh"],["g-lab","t-calorimetry#lab"],["g-ice","t-calorimetry#lab-ice"]].forEach(q=>same("t-practice#"+q[0],q[1]));
C["t-practice#a-ccc"]=Object.assign({},C["practice#a-ccc"],{});
/* ---- Unit 8 ---- */
const gasCyl=(x,by,w,g,o={})=>A.STD.cyl(x,by,w,g,o.tall||130,o.top||"handle");
const law=(p,q,given)=>problem(p,given,q);
const TWO=(a,b)=>`${a}${sb("1")}${b}${sb("1")} = ${a}${sb("2")}${b}${sb("2")}`;
/* X1/Y1 = X2/Y2 as stacked fractions */
const frac=(cx,cy,a,b)=>math(cx,cy-12,a,36)+`<path d="M${cx-30} ${cy}H${cx+30}" stroke="${INK}" stroke-width="2.5"/>`+math(cx,cy+34,b,36);
const ratio=(a,b,given)=>t=>show(go(t,.2,.7),frac(110,72,a+sb("1"),b+sb("1"))+math(180,82,"=",36)+frac(250,72,a+sb("2"),b+sb("2")))+given.map((g,i)=>show(go(t,1.1+i*.45,1.5+i*.45),box(180-given.length*56+i*112+6,144,100,42,"#e2f4f8")+words(180-given.length*56+i*112+56,171,g,{fs:17,math:false}))).join("");
const balloon=(x,y,R,c="#c40000")=>A.balloonSVG(x,y,R,c);

C["g-variables#vsort"]={p:"Match units and instruments to the variable of a gas that they measure.",
  art:t=>["Pressure","Volume","Temperature","Moles"].map((w,i)=>show(go(t,.3+i*.4,.7+i*.4),box(26+(i%2)*160,32+Math.floor(i/2)*84,148,68,"#e2f4f8")+words(100+(i%2)*160,72+Math.floor(i/2)*84,w,{fs:18}))).join("")};
C["g-variables#sexp"]={p:"Determine how changing one variable of a gas affects another variable.",
  art:t=>{ const g=74+24*Math.cos(t*1.3); return gasCyl(28,200,120,g)+gas(40,200-g-4,96,g-8,7,t)+`<path d="M210 40V176H336" fill="none" stroke="${INK}" stroke-width="2.5"/>`+words(273,200,"Volume",{fs:15})+`<g transform="translate(198 108) rotate(-90)">${words(0,0,"Pressure",{fs:15})}</g>`+show(go(t,.8,1.3),words(274,116,"?",{fs:44,math:false})); }};
C["g-pressure#psim"]={p:"Determine how collisions between particles and the walls cause gas pressure.",
  art:t=>box(104,30,152,152,"#f3f9fd")+gas(105,31,150,150,8,t,{v:.75,r:9})};
C["g-pressure#baro"]={p:"Observe how a barometer uses a column of liquid to measure air pressure.",
  art:t=>{ const h=100+16*Math.sin(t*1.1); return `<path d="M168 24V168M192 24V168M168 24Q180 12 192 24" fill="none" stroke="${INK}" stroke-width="3"/><rect x="169.5" y="${f(168-h)}" width="21" height="${f(h)}" fill="#aeb6bd"/><path d="M102 156H258V188H102Z" fill="#aeb6bd"/><path d="M100 138V190H260V138" fill="none" stroke="${INK}" stroke-width="3"/>`+[126,234].map(x=>thin(x,151,90,54,PRESS)).join("")+words(66,96,"Air",{fs:18}); }};
C["g-pressure#pconv"]={p:"Convert pressures between atmospheres, kilopascals and millimeters of mercury.",
  art:t=>cards(t,[[24,38,140,48,"101.3 kPa","#e2f4f8",18],[196,38,140,48,"1 atm","#e2f4f8",18],[24,118,140,48,"760. mmHg","#e2f4f8",18],[196,118,140,48,"? kPa","#fff3df",18]])};
C["g-kmt#kmtg"]={p:"Identify the postulate of the Kinetic Molecular Theory that a gas does not follow.",
  art:t=>box(36,38,130,130,"#f3f9fd")+gas(37,39,128,128,6,t,{r:8})+box(194,38,130,130,"#f3f9fd")+gas(195,39,128,128,7,t,{r:17})+words(180,200,"Are both of these ideal?",{fs:18})};
C["g-kmt#irsim"]={p:"Determine when a real gas behaves differently from an ideal gas.",
  art:t=>{ const g=76+22*Math.cos(t*1.2); return gasCyl(110,200,140,g)+gas(122,200-g-4,116,g-8,9,t,{r:8}); }};
C["g-kmt#irgame"]={p:"Determine which of two gases behaves more like an ideal gas, and explain why.",
  art:t=>box(36,38,130,130,"#f3f9fd")+gas(37,39,128,128,4,t,{r:7})+box(194,38,130,130,"#f3f9fd")+gas(195,39,128,128,13,t,{r:10,v:.25})+words(180,112,"?",{fs:36,math:false})};

C["g-boyle#bl"]={p:"Observe how pressure changes the volume of a balloon.",
  art:t=>{ const R=38+13*Math.sin(t*1.3); return `<rect x="96" y="20" width="168" height="176" rx="22" fill="#f3f9fd" stroke="${INK}" stroke-width="3"/>`+balloon(180,102,R); }};
C["g-boyle#sim"]={p:"Determine how the volume of a gas depends on its pressure when the temperature stays the same.",
  art:t=>{ const g=70+30*Math.cos(t*1.2); return gasCyl(48,200,120,g)+gas(60,200-g-4,96,g-8,8,t)+A.STD.gauge(268,100,46,101.3*78/g,300).g; }};
C["g-boyle#game"]={p:"Use Boyle’s Law to calculate a missing pressure or volume.",
  art:law(TWO("P","V"),46,["2.0 L","4.0 atm","? L"])};
C["g-charles#bl"]={p:"Observe how temperature changes the volume of a balloon.",
  art:t=>{ const s=Math.sin(t*1.2); return balloon(150,96,44+12*s)+thermo(286,34,110,.5+.3*s); }};
C["g-charles#sim"]={p:"Determine how the volume of a gas depends on its temperature when the pressure stays the same.",
  art:t=>{ const s=Math.sin(t*1.2), g=74+18*s; return gasCyl(70,200,120,g,{top:"weight"})+gas(82,200-g-4,96,g-8,8,t)+thermo(286,40,110,.5+.3*s); }};
C["g-charles#game"]={p:"Use Charles’s Law to calculate a missing volume or temperature.",
  art:ratio("V","T",["3.0 L","300. K","? L"])};
C["g-charles#mission"]={p:"Calculate the air temperature that a hot-air balloon needs to lift its load, and test it.",
  art:t=>{ const y=(1-go(t,1,3.6))*44; return `<g transform="translate(0 ${f(y)})"><path d="M160 118C112 82 124 14 180 14S248 82 200 118Z" fill="#c40000" stroke="${INK}" stroke-width="2.5"/><path d="M172 118C158 80 162 24 180 14C198 24 202 80 188 118Z" fill="#ffd200" stroke="${INK}" stroke-width="2"/><path d="M163 118L168 138M197 118L192 138" stroke="${INK}" stroke-width="2"/><rect x="164" y="138" width="32" height="22" fill="#a86b32" stroke="${INK}" stroke-width="2.5"/></g><path d="M20 206H340" stroke="#6aa84f" stroke-width="6"/>`; }};
C["g-gaylussac#sim"]={p:"Determine how the pressure of a gas depends on its temperature when the volume stays the same.",
  art:t=>{ const s=Math.sin(t*1.2); return gasCyl(48,200,120,84,{top:"pins"})+gas(60,112,96,76,8,t)+A.STD.gauge(268,100,46,130+50*s,300).g; }};
C["g-gaylussac#game"]={p:"Use Gay-Lussac’s Law to calculate a missing pressure or temperature.",
  art:ratio("P","T",["2.0 atm","300. K","? atm"])};
C["g-combined#sim"]={p:"Determine how pressure, volume and temperature are related when all three can change.",
  art:t=>{ const g=76+22*Math.cos(t*1.2); return gasCyl(24,200,112,g)+gas(35,200-g-4,90,g-8,7,t)+A.STD.gauge(212,90,38,101.3*82/g,300).g+thermo(314,34,110,.5+.25*Math.sin(t*.8)); }};
C["g-combined#game"]={p:"Use the Combined Gas Law to calculate a missing pressure, volume or temperature.",
  art:t=>show(go(t,.2,.7),frac(100,84,"P"+sb("1")+"V"+sb("1"),"T"+sb("1"))+math(180,94,"=",38)+frac(260,84,"P"+sb("2")+"V"+sb("2"),"T"+sb("2")))+show(go(t,1.3,1.8),words(180,176,"Does anything stay the same?",{fs:18}))};
C["g-combined#calcpad"]={p:"Set up a Combined Gas Law calculation and show your work.",
  art:t=>{ const u=go(t,.6,3.6); return balloon(180,150-u*62,18+u*34,"#ffffff")+`<path d="M20 206H340" stroke="#6aa84f" stroke-width="6"/>`; }};
C["g-avogadro#bl"]={p:"Observe how the amount of gas changes the volume of a balloon.",
  art:t=>{ const R=24+30*go(t,.4,3.4); return balloon(180,92,R); }};
C["g-avogadro#sim"]={p:"Determine how the volume of a gas depends on the amount of gas when the temperature and pressure stay the same.",
  art:t=>{ const u=go(t,.6,3.4), g=46+u*44; return gasCyl(110,200,140,g,{top:"weight"})+gas(122,200-g-4,116,g-8,4+Math.round(u*5),t); }};
C["g-avogadro#game"]={p:"Use Avogadro’s Law to calculate a missing volume or number of moles.",
  art:ratio("V","n",["5.0 L","2.0 mol","? L"])};
C["g-ideal#rsim"]={p:"Determine the value of the ideal gas constant, R, from three different states of a gas.",
  art:t=>{ const g=70+20*Math.cos(t*1.2); return gasCyl(34,200,120,g)+gas(46,200-g-4,96,g-8,7,t)+show(go(t,.8,1.3),frac(238,96,"PV","nT")+words(306,106,"= ?",{fs:26,math:false})); }};
C["g-ideal#igame"]={p:"Use PV = nRT to calculate a missing pressure, volume, amount or temperature.",
  art:law("PV = nRT",50,["1.0 mol","273 K","P = ?"])};

C["g-dalton#dsum"]={p:"Use partial pressures to calculate the total pressure of a mixture of gases, or a missing part of it.",
  art:law(`P${sb("total")} = P${sb("1")} + P${sb("2")} + …`,32,["75 kPa","20. kPa","? kPa"])};
C["g-dalton#dsim"]={p:"Determine how each gas in a mixture contributes to the total pressure.",
  art:t=>box(104,30,152,152,"#f3f9fd")+gas(105,31,150,150,Math.min(9,2+Math.floor(t*1.6)),t,{r:9,v:.6,c:["#2E75D6","#E00000","#ffd200"]})};
C["g-dalton#gcol"]={p:"Collect hydrogen over water and calculate the number of moles produced.",
  art:t=>{ const u=go(t,.8,4), y=52+u*62; let s=`<path d="M60 128V196H300V128" fill="none" stroke="${INK}" stroke-width="3"/><rect x="61.5" y="144" width="237" height="50.5" fill="#cbe6f8"/><rect x="150" y="26" width="60" height="146" fill="#fff"/><rect x="151" y="${f(y)}" width="58" height="${f(172-y)}" fill="#cbe6f8"/><path d="M149 174V26Q180 10 211 26V174" fill="none" stroke="${INK}" stroke-width="3"/>`; for(let i=0;i<3;i++){ const q=((t*.5+i/3)%1), Y=172-q*(172-y); if(Y>y+8) s+=`<circle cx="${172+i*8}" cy="${f(Y)}" r="5" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`; } return s+words(258,80,"Hydrogen",{fs:17}); }};
C["g-dalton#dgame"]={p:"Use mole fractions to calculate the partial pressure of one gas in a mixture.",
  art:t=>box(36,40,130,130,"#f3f9fd")+gas(37,41,128,128,8,t,{r:9,c:["#2E75D6","#E00000","#2E75D6","#2E75D6"]})+show(go(t,.8,1.3),`<circle cx="258" cy="66" r="13" fill="#E00000" stroke="${INK}" stroke-width="2"/><path d="M214 92H302" stroke="${INK}" stroke-width="3"/>`+words(258,122,"All particles",{fs:18}))};
C["g-graham#gsim"]={p:"Compare how fast two gases effuse at the same temperature, and test the ratio that Graham’s Law predicts.",
  art:t=>`<path d="M180 36V96M180 116V180" stroke="${INK}" stroke-width="5"/><path d="M36 36H324V180H36Z" fill="none" stroke="${INK}" stroke-width="3"/>`+gas(37,37,140,142,8,t,{r:8,v:.7,c:["#2E75D6","#E00000"],rs:[6,11]})+(()=>{ const q=(t*.5)%1.4; return q<1?`<circle cx="${f(150+q*140)}" cy="106" r="6" fill="#2E75D6" stroke="${INK}" stroke-width="1.5"/>`:""; })()};
C["g-graham#ggame"]={p:"Use Graham’s Law to compare the rates of effusion of two gases.",
  art:t=>show(go(t,.2,.7),math(98,86,"rate"+sb("1"),32)+`<path d="M52 100H146" stroke="${INK}" stroke-width="2.5"/>`+math(98,134,"rate"+sb("2"),32)+math(176,110,"=",34)+`<path d="M204 112L214 108L226 150L238 52H318" fill="none" stroke="${INK}" stroke-width="2.5"/>`+math(278,90,"M"+sb("2"),32)+`<path d="M246 100H310" stroke="${INK}" stroke-width="2.5"/>`+math(278,134,"M"+sb("1"),32))};
C["g-maxwell#sim"]={p:"Observe how temperature changes the range of kinetic energies in a gas.",
  art:t=>{ const T=1+.8*go(t,1,3.4), P=k=>{ let d=""; for(let x=0;x<=280;x+=5){ const e=x/42; d+=(x?"L":"M")+(44+x)+" "+f(174-230*Math.sqrt(e)*Math.exp(-e/k)/Math.pow(k,1.5)); } return d; }; return `<path d="M44 26V175H334" fill="none" stroke="${INK}" stroke-width="2.5"/>`+words(188,200,"Kinetic energy",{fs:15})+`<g transform="translate(30 102) rotate(-90)">${words(0,0,"Number of particles",{fs:14})}</g><path d="${P(1)}" fill="none" stroke="#2E75D6" stroke-width="3.5"/>`+(T>1.01?`<path d="${P(T)}" fill="none" stroke="#c40000" stroke-width="3.5"/>`:""); }};

const VP=(k)=>{ let d=""; for(let x=0;x<=276;x+=6){ const y=176-7*Math.exp((x-k)/52); if(y<30) break; d+=(d?"L":"M")+(50+x)+" "+f(y); } return `<path d="${d}" fill="none" stroke="#c40000" stroke-width="3.5"/>`; };
const vax=`<path d="M50 26V176H334" fill="none" stroke="${INK}" stroke-width="2.5"/>`+words(192,201,"Temperature",{fs:15})+`<g transform="translate(36 102) rotate(-90)">${words(0,0,"Vapor pressure",{fs:15})}</g>`;
C["g-vapor#flask"]={p:"Measure the vapor pressure of four liquids and compare them at the same temperature.",
  art:t=>{ let s=`<path d="M164 24V62L104 176Q100 190 114 190H246Q260 190 256 176L196 62V24" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="158" y="14" width="44" height="16" fill="#7a868d" stroke="${INK}" stroke-width="2"/><path d="M121 146H239L255 177Q258 188 246 188.5H114Q102 188 105 177Z" fill="#cbe6f8"/><path d="M121 146H239" stroke="#4f93c9" stroke-width="2"/>`; for(let i=0;i<Math.min(6,1+Math.floor(t*1.3));i++) { const y=134-i*13+2*Math.cos(t*1.3+i), w=16+(y-62)*.526-9; s+=`<circle cx="${f(180+w*Math.sin(t*(.9+i*.13)+i*2))}" cy="${f(y)}" r="5" fill="#2E75D6" stroke="${INK}" stroke-width="1.5"/>`; } return s; }};
C["g-vapor#vpc"]={p:"Use vapor pressure curves to compare liquids at any temperature or pressure.",
  art:t=>vax+VP(60)+VP(110)+VP(150)+`<path d="M${f(190+60*Math.sin(t*1.1))} 28V176" stroke="#1f8aa0" stroke-width="3" stroke-dasharray="7 5"/>`};
C["g-vapor#vpq"]={p:"Read vapor pressures and temperatures from vapor pressure curves.",
  art:t=>{ const u=go(t,.6,1.8), v=go(t,2,3); return vax+VP(110)+`<path d="M266 176V${f(176-53.7*u)}" stroke="#1f8aa0" stroke-width="3.5"/>`+(v>0?`<path d="M266 122.3H${f(266-216*v)}" stroke="#1f8aa0" stroke-width="3.5"/>`:""); }};
C["g-vapor#bpq"]={p:"Use vapor pressure curves to determine the boiling point of a liquid at different pressures.",
  art:t=>{ const y=100+42*Math.sin(t*1), x=50+110+52*Math.log((176-y)/7); return vax+VP(110)+`<path d="M50 ${f(y)}H334" stroke="#1f8aa0" stroke-width="3" stroke-dasharray="7 5"/><circle cx="${f(x)}" cy="${f(y)}" r="8" fill="#1f8aa0" stroke="${INK}" stroke-width="2"/>`; }};
const pot=(t,on)=>{ let s=`<rect x="112" y="96" width="136" height="86" fill="#cbe6f8"/><path d="M112 96H248" stroke="#4f93c9" stroke-width="2"/><path d="M110 60V184H250V60" fill="none" stroke="${INK}" stroke-width="3"/>`; for(let i=0;i<6;i++){ const q=((t*.6+i*.17)%1); s+=on>i/6?`<circle cx="${128+i*21}" cy="${f(174-q*68)}" r="${f(4+q*5)}" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`:""; } return s; };
C["g-vapor#boil"]={p:"Determine the condition that must be met for water to boil at any pressure.",
  art:t=>pot(t,go(t,1,3))+[144,216].map(x=>thin(x,92,90,56,PRESS)).join("")+words(180,26,"Pressure",{fs:17})};
C["g-vapor#vac"]={p:"Determine how the pressure on water affects the temperature at which it boils.",
  art:t=>`<path d="M84 196V84Q84 14 180 14T276 84V196" fill="#f7fbfd" stroke="#7a868d" stroke-width="3"/><path d="M60 197H300" stroke="${INK}" stroke-width="5"/><g transform="translate(36 40) scale(.8)">${pot(t,go(t,1.4,3.4))}</g>`};
[["a1","g-combined#game"],["a3","g-pressure#pconv"],["a4","g-vapor#vpq"],["a5","g-kmt#irgame"]].forEach(q=>same("g-practice#"+q[0],q[1]));
C["g-practice#a5"]=Object.assign({},C["g-kmt#irgame"],{p:"Determine which conditions make a gas behave more like an ideal gas."});
C["g-practice#a2"]={p:"Determine which variable stays the same and which ones change.",
  art:t=>["P","V","T"].map((q,i)=>show(go(t,.3+i*.4,.7+i*.4),box(42+i*100,44,76,76,"#e2f4f8")+math(80+i*100,97,q,44))).join("")+show(go(t,1.8,2.3),words(180,172,"Which one stays the same?",{fs:19}))};
C["g-practice#a-ccc"]=Object.assign({},C["practice#a-ccc"],{});

/* Unit 6. cancel: a quantity times a conversion factor. The unit that cancels is crossed out. [number, unit] for the start, the top and the bottom */
const cancel=(a,top,bot)=>t=>{ const q=(x,y,[n,u],c,off)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="InterSupSub,Inter,Arial,sans-serif" font-size="21" font-weight="600" fill="${INK}">${n} <tspan fill="${c}"${off?' text-decoration="line-through"':""}>${u}</tspan></text>`, c=t>1.8, d=t>2.4;
  return show(go(t,.1,.5),q(72,117,a,"#c40000",c))+show(go(t,.7,1.3),`<text x="150" y="118" text-anchor="middle" font-family="InterSupSub,Inter,Arial,sans-serif" font-size="24" fill="${INK}">×</text><path d="M168 110H348" stroke="${INK}" stroke-width="2.5"/>`+q(258,98,top,"#00843c")+q(258,136,bot,"#c40000",d)); };
const CP="Set up a complete calculation and show your work.", V6="Use the vocabulary from the notes to complete each sentence.";
["s-moles","s-molarmass","s-molvolume","s-ratios","s-multistep","s-percent","s-empirical","s-pct-empirical","s-limiting","s-yield"].forEach(p=>{ C[p+"#vocab"]={p:V6}; });
C["s-moles#da"]={p:"Choose conversion factors that change one unit into another.",art:cancel(["15","mg"],["5.0","mL"],["10","mg"])};
C["s-moles#mag"]={p:"Compare 1 mole samples of different substances."};
C["s-moles#conv"]={p:"Convert between moles and numbers of particles.",art:cancel(["2.0","mol"],["6.02 × 10²³","atoms"],["1","mol"])};
C["s-molarmass#mscale"]={p:"Measure the mass of 1 mole of different substances."};
C["s-molarmass#mmcalc"]={p:"Calculate the molar mass of a compound from its formula."};
C["s-molarmass#conv"]={p:"Convert between grams and moles.",art:cancel(["36.0","g"],["1","mol"],["18.02","g"])};
C["s-molarmass#wool"]={p:"Determine how many moles of oxygen react with steel wool."};
C["s-molvolume#balloons"]={p:"Determine what affects the volume of a gas when the temperature and pressure stay the same."};
C["s-molvolume#conv"]={p:"Convert between moles and liters of a gas at STP.",art:cancel(["5.6","L"],["1","mol"],["22.4","L"])};
C["s-molvolume#particles"]={p:"Draw the particles in two gases that have the same volume."};
C["s-ratios#pick"]={p:"Use a balanced equation to determine a mole ratio."};
C["s-ratios#conv"]={p:"Use a mole ratio to convert moles of one substance to moles of another.",art:cancel(["6.0","mol H₂"],["2","mol NH₃"],["3","mol H₂"])};
C["s-ratios#particles"]={p:"Draw the particles after a reaction, using the mole ratio."};
C["s-multistep#tri"]={p:"Convert between grams, liters and particles of one substance."};
C["s-multistep#stoich"]={p:"Convert an amount of one substance to an amount of another."};
C["s-multistep#soda"]={p:"Predict the mass of sodium carbonate that forms when baking soda is heated, then test your prediction."};
C["s-percent#pct"]={p:"Calculate the percent by mass of an element in a compound."};
C["s-percent#calcpad"]={p:CP};
C["s-percent#hname"]={p:"Name hydrates and write their formulas."};
C["s-percent#hlab"]={p:"Heat a hydrate to remove its water, then calculate the percent of water by mass."};
C["s-empirical#emp"]={p:"Convert between molecular formulas and empirical formulas."};
C["s-pct-empirical#pemp"]={p:"Use percent composition to calculate an empirical formula."};
C["s-limiting#beakers"]={p:"Determine which reactant will be used up first."};
C["s-limiting#lim"]={p:"Calculate which reactant is the limiting reactant."};
C["s-limiting#particles"]={p:"Draw the products and the reactant that is left over."};
C["s-yield#copper"]={p:"Determine how your choices in the lab change the percent yield of copper."};
C["s-yield#yld"]={p:"Calculate the theoretical yield and the percent yield of a reaction."};
C["s-yield#calcpad"]={p:CP};
C["s-practice#g-conv"]={p:"Use conversion factors to convert between moles and other units."};
C["s-practice#g-mm"]={p:"Calculate the molar mass of a compound from its formula."};
C["s-practice#g-pct"]={p:"Calculate the percent by mass of an element in a compound."};
C["s-practice#g-emp"]={p:"Convert between molecular formulas and empirical formulas."};
C["s-practice#calcpad"]={p:"Write out calculations from the whole unit."};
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

C["l-accuracy#darts"]={p:"Distinguish between accuracy and precision.",
  art:t=>{ const A1=[[-.07,-.05],[.09,-.03],[0,.1]], B1=[[.38,-.5],[.53,-.42],[.41,-.33]], n=i=>Math.max(0,Math.min(3,Math.floor((t-.5-i*1.8)/.5)+1)); const D=(x,P)=>{ const Q=AS.LABEQ, g=P.length?Q.dartTarget({show:"holes",darts:P}).g:Q.dartboard().g; return `<g transform="translate(${x} 30) scale(.76)">${g}</g>`; }; return D(18,A1.slice(0,n(0)))+D(190,B1.slice(0,n(1))); }};
C["l-accuracy#classify"]={p:"Determine whether a set of measurements is accurate, precise, both or neither.",
  art:t=>`<path d="M30 110H330" stroke="${INK}" stroke-width="3"/><path d="M180 66V154" stroke="#00853b" stroke-width="4"/>`+words(180,186,"Accepted value",{fs:17})+[236,254,268].map((x,i)=>show(go(t,.6+i*.5,.9+i*.5),`<circle cx="${x}" cy="110" r="9" fill="#2E75D6" stroke="${INK}" stroke-width="2"/>`)).join("")};
C["l-accuracy#place"]={p:"Make a data set that is accurate, precise, both or neither.",
  art:t=>`<path d="M30 124H330" stroke="${INK}" stroke-width="3"/><path d="M180 84V164" stroke="#00853b" stroke-width="4"/>`+[90,150,300].map((x,i)=>{ const u=go(t,.4+i*.8,1.1+i*.8); return show(u*3,`<circle cx="${x}" cy="${f(40+u*84)}" r="9" fill="#2E75D6" stroke="${INK}" stroke-width="2"/>`); }).join("")};
C["l-accuracy#calib"]={p:"Check whether an instrument is accurate by comparing its readings with a known value.",
  art:t=>{ const u=go(t,.4,1.3), Q=AS.LABEQ, B=Q.balance({value:u<1?"0.00":"50.62"}), M=Q.standardMass({mass:"50 g"}); return `<g transform="translate(60 78)">${B.g}<g transform="translate(${B.pan.x-30} ${f(B.rest[1]-69.5-(1-u)*62)})">${M.g}</g></g>`; }};
C["l-accuracy#pepr"]={p:"Calculate the percent error of a measurement.",
  art:t=>show(go(t,.2,.7),big(180,58,"measured − accepted",22)+`<path d="M58 74H282" stroke="${INK}" stroke-width="3"/>`+big(170,104,"accepted",22)+big(320,82,"× 100",22))+show(go(t,1.4,1.9),big(180,170,"= ? %",32))};

C["l-analyze#dp"]={p:"Describe the pattern that a graph shows, and use it to answer a question.",
  art:t=>XY("x","y")+dots([[84,56],[124,92],[164,116],[204,132],[244,143],[284,150]],t)+show(go(t,2.7,3.2),big(270,80,"Pattern?",22))};
C["l-analyze#so"]={p:"Identify an outlier in a set of data and determine whether to keep it.",
  art:t=>[["Trial 1","4.1 min"],["Trial 2","4.2 min"],["Trial 3","7.8 min"],["Trial 4","4.0 min"]].map((r,i)=>show(go(t,.3+i*.4,.7+i*.4),box(70,20+i*44,110,44,"#e2f4f8")+box(180,20+i*44,110,44,"#fff")+big(125,48+i*44,r[0],18)+big(235,48+i*44,r[1],18))).join("")};

C["l-cer#sh"]={p:"Choose evidence that includes actual data from the table.",
  art:t=>cards(t,[[30,34,300,52,"“It stayed a lot hotter.”","#fff",19],[30,124,300,52,"“It cooled by only 6 °C.”","#fff",19]],{gap:1})};
const CER=(t,g=.6)=>cards(t,[[60,20,240,48,"Claim","#e2f4f8",20],[60,84,240,48,"Evidence","#fff3df",20],[60,148,240,48,"Reasoning","#efe8f8",20]],{gap:g});
C["l-cer#cb"]={p:"Build a complete answer from a claim, evidence and reasoning.",
  art:t=>CER(t)};
C["l-cer#ra"]={p:"Score student answers using a Regents rating guide.",
  art:t=>box(40,26,170,150,"#fff")+[52,74,96,118,140].map((y,i)=>show(go(t,.2+i*.2,.4+i*.2),`<path d="M58 ${y}H${i===4?130:192}" stroke="#7a868d" stroke-width="4"/>`)).join("")+show(go(t,1.5,2),big(276,94,"1 or 0?",26))};
C["l-cer#cw"]={p:"Write your own claim, evidence and reasoning for an investigation.",
  art:t=>CER(t,1)};
C["l-cer#sb"]={p:"Plan an experiment, run it, and write a conclusion from your own data.",
  art:t=>["#c8753d","#c9ced6","#f3dc9a"].map((c,i)=>{ const u=clamp(t*[.22,.16,.05][i]), s=44*(1-.6*u); return box(28+i*108,132,88,40,c)+`<rect x="${f(72+i*108-s/2)}" y="${f(131-s)}" width="${f(s)}" height="${f(s)}" fill="#eef8ff" stroke="${INK}" stroke-width="2.5"/>`; }).join("")};

C["l-convert#builder"]={p:"Convert a measurement by setting up conversion factors so that the units cancel.",
  art:t=>show(go(t,.2,.7),big(72,112,"5.0 km",26)+big(134,112,"×",26))+show(go(t,1,1.5),big(222,88,"1,000 m",26)+`<path d="M168 102H276" stroke="${INK}" stroke-width="3"/>`+big(222,134,"1 km",26))+show(go(t,2,2.4),`<path d="M78 118L112 88M212 140L250 110" stroke="#c40000" stroke-width="4"/>`)+show(go(t,2.6,3),big(318,112,"= ?",26))};
C["l-convert#which"]={p:"Choose the conversion factor that cancels the given unit.",
  art:t=>[["60 min","1 h"],["1 h","60 min"]].map((q,i)=>show(go(t,.4+i*.7,.9+i*.7),box(36+i*156,42,132,104,"#e2f4f8")+big(102+i*156,82,q[0],23)+`<path d="M${54+i*156} 95H${150+i*156}" stroke="${INK}" stroke-width="3"/>`+big(102+i*156,126,q[1],23))).join("")+show(go(t,1.9,2.4),big(180,190,"Which one?",22))};

C["l-design#vars"]={p:"Determine whether each variable is independent, dependent or controlled.",
  art:bins(["Independent","Dependent","Controlled"],{fs:16})};
C["l-design#fair"]={p:"Design an experiment that changes only one variable at a time.",
  art:t=>[0,1,2,3].map(i=>show(go(t,.2+i*.35,.6+i*.35),`<rect x="${26+i*82}" y="${f(152-[40,62,40,70][i])}" width="58" height="${[40,62,40,70][i]}" fill="#cbe6f8"/><path d="M${26+i*82} 56V152H${84+i*82}V56" fill="none" stroke="${INK}" stroke-width="3"/>`+big(55+i*82,182,["20 °C","40 °C","60 °C","80 °C"][i],17))).join("")};
C["l-design#flaws"]={p:"Identify errors in the design of an experiment.",
  art:t=>box(110,18,140,176,"#fff")+[48,82,116,150].map((y,i)=>show(go(t,.3+i*.5,.6+i*.5),`<rect x="126" y="${y-9}" width="18" height="18" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M156 ${y}H234" stroke="#7a868d" stroke-width="4"/>`+(i===2?"":`<path d="M130 ${y}L134 ${y+5}L142 ${y-7}" fill="none" stroke="#00853b" stroke-width="3.5"/>`))).join("")+show(go(t,2.3,2.7),big(135,123,"?",18,{c:"#c40000"}))};
C["l-design#plan"]={p:"Plan an experiment that answers a question.",
  art:t=>cards(t,[[24,28,150,70,"Change","#e2f4f8",19],[186,28,150,70,"Measure","#fff3df",19],[24,112,150,70,"Keep the same","#efe8f8",19],[186,112,150,70,"Trials","#fff",19]],{gap:.5})};

C["l-graphs#build"]={p:"Make a complete graph from a table of data.",
  art:t=>show(go(t,.2,.6),XY("Independent variable","Dependent variable"))+dots([[90,146],[140,124],[190,98],[240,76],[290,50]],t-.5)};
C["l-graphs#slope"]={p:"Calculate the slope of a line, including its unit.",
  art:t=>XY("x","y")+`<path d="M70 160L310 40" stroke="#c40000" stroke-width="4"/>`+show(go(t,.8,1.3),`<path d="M110 140H270" stroke="${INK}" stroke-width="2.5" stroke-dasharray="6 5"/>`+big(190,160,"Δx",19))+show(go(t,1.6,2.1),`<path d="M270 140V60" stroke="${INK}" stroke-width="2.5" stroke-dasharray="6 5"/>`+big(292,106,"Δy",19))};
C["l-relationships#rel"]={p:"Compare direct and inverse relationships in a table and on a graph.",
  art:t=>[0,1].map(i=>{ const x=26+i*170, u=go(t,.4+i*1.2,1.5+i*1.2); let d=""; for(let k=0;k<=30*u;k++){ const X=8+k*4; d+=(k?"L":"M")+f(x+X)+" "+f(i?166-1040/(X+2):164-X*.95); } return `<path d="M${x} 32V166H${x+142}" fill="none" stroke="${INK}" stroke-width="2.5"/>`+(u>.03?`<path d="${d}" fill="none" stroke="#c40000" stroke-width="4"/>`:"")+big(x+70,196,["Direct","Inverse"][i],18); }).join("")};
C["l-relationships#shape"]={p:"Match a data table or description to the correct graph.",
  art:t=>[0,1,2].map(i=>show(go(t,.3+i*.5,.8+i*.5),`<path d="M${20+i*114} 50V150H${114+i*114}" fill="none" stroke="${INK}" stroke-width="2.5"/><path d="${["M20 150L104 62","M142 58Q148 136 222 140","M248 100H336"][i]}" fill="none" stroke="#c40000" stroke-width="4"/>`)).join("")+show(go(t,1.9,2.4),big(180,192,"Which graph?",21))};

C["l-hypothesis#hb"]={p:"Write a testable hypothesis that answers a question.",
  art:lines([["If …",30],["then …",30],["because …",30]])};
C["l-hypothesis#ro"]={p:"Use test results to evaluate two hypotheses about the Lake Nyos disaster.",
  art:t=>`<path d="M0 126Q60 60 110 124H250Q300 54 360 122V220H0Z" fill="#9dbb7c"/><path d="M96 126H262Q236 186 180 190Q122 186 96 126Z" fill="#4f93c9" stroke="${INK}" stroke-width="2.5"/>`+[0,1,2,3,4,5].map(i=>{ const q=((t*.3+i/6)%1); return `<circle cx="${f(180+(i%3-1)*26+Math.sin(q*5+i)*8)}" cy="${f(176-q*130)}" r="${f(4+q*7)}" fill="#fff" stroke="${INK}" stroke-width="1.5" opacity="${f(Math.min(1,(1-q)*3))}"/>`; }).join("")};
C["l-hypothesis#tn"]={p:"Determine whether a statement can be tested.",
  art:bins(["Testable","Not testable"],{fs:20})};

C["l-laws#ww"]={p:"Determine whether a statement describes what happens or explains why it happens.",
  art:bins(["What happens?","Why does it|happen?"],{fs:19})};
C["l-laws#lt"]={p:"Classify each example as a scientific law or a theory.",
  art:bins(["Law","Theory"],{fs:24})};
C["l-laws#pj"]={p:"Describe the steps of peer review.",
  art:t=>{ const u=Math.min(3,t*.8), X=60+u*80; return `<path d="M60 142H300" stroke="${INK}" stroke-width="4"/>`+["Lab","Review","Journal","Repeat"].map((w,i)=>`<circle cx="${60+i*80}" cy="142" r="9" fill="${u>=i?"#1f8aa0":"#fff"}" stroke="${INK}" stroke-width="2.5"/>`+big(60+i*80,176,w,16)).join("")+`<rect x="${f(X-19)}" y="70" width="38" height="50" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M${f(X-11)} 84H${f(X+11)}M${f(X-11)} 95H${f(X+11)}M${f(X-11)} 106H${f(X+3)}" stroke="#7a868d" stroke-width="3"/>`; }};
C["l-laws#tr"]={p:"Evaluate how reliable a scientific claim is.",
  art:t=>cards(t,[[60,24,240,46,"How many samples?","#e2f4f8",18],[60,84,240,46,"Peer reviewed?","#e2f4f8",18],[60,144,240,46,"Repeated by others?","#e2f4f8",18]],{gap:.6})};
C["l-linearize#lin"]={p:"Linearize a graph, and use the slope to determine the constant in the relationship.",
  art:t=>{ const u=go(t,1.2,3.2); return XY("?","y")+[0,1,2,3,4,5].map(i=>{ const v=1+i*.75, Y=170-132/v, x0=80+i*42, x1=74+224*(1/v); return `<circle cx="${f(x0+(x1-x0)*u)}" cy="${f(Y)}" r="7" fill="#2E75D6" stroke="${INK}" stroke-width="2"/>`; }).join(""); }};

C["l-measure#station"]={p:"Read measuring instruments to the correct number of decimal places.",
  art:t=>{ const u=go(t,.4,1.4); const Q=AS.LABEQ.ruler({from:0,to:4,pxu:70,fs:17,face:54}), a=17+Q.xAt(0), b=17+Q.xAt(2.34); return `<g transform="translate(17 108)">${Q.g}</g><rect x="${f(a+1.25)}" y="${f(20+u*61)}" width="${f(b-a-2.5)}" height="26" fill="#5aa9e6" stroke="${INK}" stroke-width="2.5"/>`+show(go(t,1.7,2.2),`<path d="M${f(b)} 74V126" stroke="#c40000" stroke-width="3"/>`+big(250,70,"2.3_ cm",22)); }};
C["l-measure#record"]={p:"Choose the reading that is written to the correct decimal place.",
  art:t=>(()=>{ const C=AS.LABEQ.cylinder({max:50,value:28,h:184,tw:46,nfs:13}); return `<g transform="translate(34 8)">${C.g}</g>`; })()+cards(t,[[190,30,130,44,"28 mL","#fff",19],[190,88,130,44,"28.0 mL","#fff",19],[190,146,130,44,"28.00 mL","#fff",19]],{gap:.5})};

C["l-method#lp"]={p:"Match events from the discovery of the ozone hole to the steps of an investigation.",
  art:t=>{ const P=[[180,40,"Question"],[288,92,"Test"],[246,178,"Data"],[114,178,"Conclusion"],[72,92,"New idea"]], k=Math.floor(t*1.1)%5; return `<ellipse cx="180" cy="112" rx="104" ry="72" fill="none" stroke="#7a868d" stroke-width="3"/>`+P.map((q,i)=>`<rect x="${q[0]-55}" y="${q[1]-19}" width="110" height="38" rx="4" fill="${i===k?"#ffe28a":"#fff"}" stroke="${INK}" stroke-width="2.5"/>`+big(q[0],q[1]+6,q[2],16)).join(""); }};
C["l-method#pte"]={p:"Predict the result of an experiment, and then explain what happened.",
  art:t=>`<ellipse cx="180" cy="116" rx="136" ry="66" fill="#fff" stroke="${INK}" stroke-width="3"/><ellipse cx="180" cy="116" rx="122" ry="55" fill="#cbe6f8"/>`+Array.from({length:34},(_,i)=>{ const a=i*2.4, r=Math.sqrt((i+.5)/34); return `<circle cx="${f(180+Math.cos(a)*r*104)}" cy="${f(116+Math.sin(a)*r*44)}" r="2.6" fill="${INK}"/>`; }).join("")+show(go(t,1.2,1.7),big(180,36,"What happens next?",20))};

C["l-metric#zoom"]={p:"Compare the sizes represented by metric prefixes.",
  art:t=>{ const L=["1 km","1 m","1 mm","1 µm","1 nm"], k=Math.min(4,Math.floor(t/.9)), u=(t/.9)%1; return big(180,60,L[k],36)+[0,1,2,3].map(i=>{ const s=(i+(k<4?u:0))/4; return `<rect x="${f(180-100*s)}" y="${f(140-55*s)}" width="${f(200*s)}" height="${f(110*s)}" fill="none" stroke="#1f8aa0" stroke-width="3"/>`; }).join(""); }};
C["l-metric#match"]={p:"Match each metric unit to the same amount of the base unit.",
  art:t=>cards(t,[[24,30,140,44,"1 kg","#e2f4f8",20],[24,88,140,44,"1 mL","#e2f4f8",20],[24,146,140,44,"1 cm","#e2f4f8",20],[196,30,140,44,"0.01 m","#fff",20],[196,88,140,44,"1,000 g","#fff",20],[196,146,140,44,"0.001 L","#fff",20]],{gap:.3})};
C["l-metric#mconv"]={p:"Convert between metric units.",
  art:lines([["2.5 kg = ? g",36],["× 1,000 or ÷ 1,000?",24]])};

C["l-observe#see"]={p:"Distinguish between observations and inferences.",
  art:bins(["Observation","Inference"],{fs:20})};
C["l-observe#box"]={p:"Choose the model that explains all of the observations.",
  art:t=>{ const a=Math.sin(t*9)*(t%2<1?5:0); return `<g transform="rotate(${f(a)} 180 116)"><rect x="110" y="62" width="140" height="112" fill="#7048e8" stroke="${INK}" stroke-width="3"/><path d="M180 62V174M110 104H250" stroke="#ffd200" stroke-width="12"/><path d="M180 62Q140 18 150 44T180 62Q220 18 210 44T180 62" fill="#ffd200" stroke="${INK}" stroke-width="2"/></g>`+big(296,120,"?",50); }};

C["l-quantities#sort"]={p:"Match units and tools to the quantity they measure.",
  art:t=>balance(20,120,"g")+cylinder(182,46,38,116,.5)+thermo(292,34,104,.5)+show(go(t,1,1.5),big(85,188,"?",26)+big(201,192,"?",26)+big(292,194,"?",26))};
C["l-quantities#pick"]={p:"Choose the most appropriate unit for a measurement.",
  art:t=>`<path d="M40 74H300L336 88L300 102H40Z" fill="#ffd200" stroke="${INK}" stroke-width="2.5"/><path d="M300 74L336 88L300 102Z" fill="#f3dcb8" stroke="${INK}" stroke-width="2.5"/><rect x="24" y="74" width="24" height="28" fill="#ff8fa3" stroke="${INK}" stroke-width="2.5"/>`+["19 mm?","19 cm?","19 km?"].map((w,i)=>show(go(t,.6+i*.5,1+i*.5),big(66+i*114,162,w,22))).join("")};

C["l-scinot#hopper"]={p:"Determine how moving the decimal point changes the exponent.",
  art:t=>{ const n=Math.min(4,Math.floor(t/.8)), D="4500".split(""); let s=D.map((d,i)=>big(112+i*46,116,d,50)).join(""); const X=112+(4-Math.min(n,3))*46-23, P=Math.min(n,3); for(let i=0;i<P;i++){ const x=112+(4-i)*46-23; s+=`<path d="M${x} 130Q${x-23} 158 ${x-46} 130" fill="none" stroke="#c40000" stroke-width="3"/>`; } return s+`<circle cx="${X}" cy="117" r="5.5" fill="#c40000"/>`+big(180,196,P?"exponent: "+P:"",22); }};
C["l-scinot#conv"]={p:"Convert numbers to and from scientific notation.",
  art:lines([["0.00032",40],["3.2 × 10⁻⁴",40]])};
C["l-scinot#cmp"]={p:"Compare the sizes of numbers in scientific notation.",
  art:t=>cards(t,[[20,66,150,72,"9 × 10³","#e2f4f8",28],[190,66,150,72,"2 × 10⁵","#e2f4f8",28]],{gap:.8})};

C["l-sigcalc#round"]={p:"Round a calculator’s answer to the correct place.",
  art:lines([["12.345678",40],["12.3",40]])};
C["l-sigcalc#sgcalc"]={p:"Calculate an answer and round it to the correct number of significant figures.",
  art:t=>show(go(t,.3,.8),big(180,70,"4.52 × 2.1",34))+show(go(t,1.2,1.7),big(180,122,"= 9.492",32,{c:"#7a868d"}))+show(go(t,2.2,2.7),big(180,178,"= ?",34))};
C["l-sigfigs#hl"]={p:"Use the Atlantic-Pacific Rule to count the significant figures in a measurement.",
  art:t=>`<g transform="translate(9 11) scale(.855)">${AS.LABEQ.usaMap().g}</g>`+"0.00450".split("").map((d,i)=>{ const X=80.5+i*31, h=i>=4&&t>1+(i-4)*.6; return (d==="."?"":`<rect x="${X-14.500}" y="87" width="29" height="46" rx="5" fill="${h?"#ffe28a":"#fff"}" stroke="${h?"#b98a00":"#c8d3d8"}" stroke-width="2"/>`)+big(X,120,d,29); }).join("")};
C["l-sigfigs#tap"]={p:"Identify the significant digits in a measurement.",
  art:t=>"30.20".split("").map((d,i)=>{ const h=t>.8+i*.5&&i!==2; return `<rect x="${64+i*47}" y="60" width="42" height="78" rx="4" fill="${h?"#ffe28a":"#fff"}" stroke="${i===2?"none":INK}" stroke-width="2.5"/>`+big(85+i*47,118,d,48); }).join("")};
C["l-sigfigs#count"]={p:"Count the significant figures in a measurement.",
  art:lines([["25 mL",38],["25.0 mL",38],["How many?",24]])};

C["l-temp#motion"]={p:"Compare the motion of particles at different temperatures.",
  art:t=>box(24,36,142,130,"#e3effb")+gas(25,37,140,128,7,t,{v:.25,r:9,c:["#7300C3"]})+box(194,36,142,130,"#fbe3df")+gas(195,37,140,128,7,t,{v:1,r:9,c:["#7300C3"]})+big(95,196,"Cold",19)+big(265,196,"Hot",19)};
C["l-temp#dual"]={p:"Compare the Celsius and Kelvin temperature scales.",
  art:t=>{ const u=.45+.28*Math.sin(t*1.2); return thermo(120,26,116,u)+thermo(240,26,116,u)+big(120,200,"°C",22)+big(240,200,"K",22); }};
C["l-temp#tconv"]=Object.assign({},C["t-temp#conv"],{art:problem("K = °C + 273.15",["25 °C","? K"],34)});

[["g-st","l-measure#station"],["g-sn","l-scinot#conv"],["g-mc","l-metric#mconv"],["g-cnt","l-sigfigs#count"],["g-rd","l-sigcalc#round"],["g-sg","l-sigcalc#sgcalc"],["g-ap","l-accuracy#classify"],["g-pt","l-accuracy#place"],["g-pe","l-accuracy#pepr"],["g-k","l-temp#tconv"],["g-da","l-convert#builder"]].forEach(q=>same("l-practice#"+q[0],q[1]));
C["l-practice#g-reg"]=Object.assign({},C["practice#g-reg"],{p:"Answer Regents questions about measurement and lab skills."});
C["l-practice#a-ccc"]=Object.assign({},C["practice#a-ccc"],{p:"Use data to answer questions about real experiments."});

C["m-atoms#zoom"]={p:"Compare the size of an everyday object with the size of its atoms.",
  art:t=>{ const u=go(t,.6,2.4); return `<circle cx="112" cy="110" r="76" fill="#c8753d" stroke="${INK}" stroke-width="3"/><circle cx="112" cy="110" r="62" fill="none" stroke="#8c4d22" stroke-width="2"/>`+show(u,`<path d="M124 100L212 44M124 120L212 176" stroke="${INK}" stroke-width="2"/><circle cx="262" cy="110" r="72" fill="#fff" stroke="${INK}" stroke-width="3"/>`+[[-36,-22],[0,-22],[36,-22],[-18,10],[18,10],[-36,42],[0,42],[36,42]].map(q=>atom(262+q[0],100+q[1],17,"Cu")).join("")); }};
C["m-atoms#ptlab"]={p:"Look up the protons, phase and type of any element.",
  art:t=>{ const k=Math.floor(t*2)%21; let s=""; for(let r=0;r<3;r++) for(let c=0;c<7;c++){ const i=r*7+c; s+=`<rect x="${26+c*44}" y="${40+r*44}" width="44" height="44" fill="${i===k*5%21?"#ffe28a":"#e2f4f8"}" stroke="${INK}" stroke-width="2"/>`; } return s+["Na","Mg","Al","Si","P","S","Cl"].map((e,c)=>big(48+c*44,113,e,18)).join("")+["Li","Be","B","C","N","O","F"].map((e,c)=>big(48+c*44,69,e,18)).join("")+["K","Ca","Ga","Ge","As","Se","Br"].map((e,c)=>big(48+c*44,157,e,18)).join(""); }};
C["m-atoms#symgame"]={p:"Write the symbols of the elements.",
  art:t=>show(go(t,.3,.8),big(180,78,"Magnesium",34))+show(go(t,1.3,1.8),box(130,108,100,66,"#fff")+big(180,154,"?",38))};

C["m-bonds#break"]={p:"Determine whether breaking a bond absorbs or releases energy.",
  art:C["b-bonds#breaker"].art};
C["m-bonds#builder"]={p:"Bond atoms together, and decide whether you made only a molecule or also a compound.",
  art:t=>{ const u=go(t,.6,2); return atom(180,112,34,"O")+atom(180-46-90*(1-u),112+32+20*(1-u),23,"H")+atom(180+46+90*(1-u),112+32+20*(1-u),23,"H"); }};
C["m-bonds#mcsort"]={p:"Classify each particle as a molecule of an element, a compound or a single atom.",
  art:t=>show(go(t,.3,.7),atom(70,96,28,"O")+atom(112,96,28,"O"))+show(go(t,1,1.4),mol(206,86,[[0,0,"O",0,26],[-30,26,"H",[0,0],17],[30,26,"H",[0,0],17]]))+show(go(t,1.7,2.1),atom(308,96,28,"He"))+show(go(t,2.4,2.8),big(180,186,"Which one is a compound?",20))};
C["m-bonds#counter"]={p:"Count the atoms of each element in a formula.",
  art:t=>show(go(t,.3,.8),big(180,92,"C₆H₁₂O₆",52))+["C: ?","H: ?","O: ?"].map((w,i)=>show(go(t,1.2+i*.4,1.6+i*.4),big(90+i*90,162,w,26))).join("")};

C["m-changes#rxlab"]={p:"Predict whether a change is physical or chemical, and check it at the particle level.",
  art:t=>box(20,46,138,112,"#fff")+box(202,46,138,112,"#fff")+[[52,78],[112,96],[72,130]].map(q=>mol(q[0],q[1],[[0,0,"O",0,12],[-13,10,"H",[0,0],8],[13,10,"H",[0,0],8]])).join("")+`<path d="M164 102H194M186 94L196 102L186 110" fill="none" stroke="${INK}" stroke-width="3"/>`+show(go(t,1,1.5),big(271,122,"?",56))+big(89,188,"Before",19)+big(271,188,"After",19)};
C["m-changes#station"]={p:"Use evidence to classify each change as physical or chemical.",
  art:t=>{ const u=go(t,.8,2); return `<rect x="${f(82-u*14)}" y="56" width="66" height="96" fill="#fff" stroke="${INK}" stroke-width="2.5"/><rect x="${f(148+u*14)}" y="56" width="66" height="96" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M262 154Q240 122 262 96Q264 112 276 116Q282 92 270 70Q304 92 300 128Q300 146 288 154Z" fill="${HEAT}" stroke="${INK}" stroke-width="2.5"/>`+big(148,190,"Cut",19)+big(276,190,"Burn",19); }};
C["m-changes#sort"]={p:"Classify everyday changes as physical or chemical.",
  art:bins(["Physical","Chemical"],{fs:22})};
C["m-chemistry#sort"]={p:"Determine whether each example is matter.",
  art:bins(["Matter","Not matter"],{fs:22})};
C["m-chemistry#chain-lab"]={p:"Identify how energy changes form in a series of everyday events.",
  art:t=>["Chemical","Electrical","Light"].map((w,i)=>show(go(t,.3+i*.8,.8+i*.8),box(14+i*118,76,96,56,["#ffe9a8","#e2f4f8","#fff3df"][i])+big(62+i*118,110,w,17)+(i?arrow(12+i*118,104,0,20,20):""))).join("")};

C["m-classify#fes"]={p:"Compare a mixture of iron and sulfur with the compound iron sulfide.",
  art:t=>{ const u=go(t,.8,2.4), P=[[-52,8],[-30,16],[-8,6],[14,14],[36,8],[54,16],[-40,24],[2,24],[42,26]]; return `<path d="M96 176H264L250 194H110Z" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`+P.map((q,i)=>i%2?`<circle cx="${180+q[0]}" cy="${150+q[1]}" r="8" fill="#ffd200" stroke="${INK}" stroke-width="1.5"/>`:`<circle cx="${f(180+q[0]*(1-u*.35))}" cy="${f(150+q[1]-u*(78+q[1]*.6))}" r="8" fill="#8a929a" stroke="${INK}" stroke-width="1.5"/>`).join("")+`<path d="M134 22H226V62H198V44H162V62H134Z" fill="#c40000" stroke="${INK}" stroke-width="2.5"/><path d="M134 50H162V62H134ZM198 50H226V62H198Z" fill="#dfe5e9" stroke="${INK}" stroke-width="2.5"/>`; }};
C["m-classify#quiz"]={p:"Classify the matter shown in a particle diagram.",
  art:t=>box(24,34,146,134,"#fff")+[[62,66],[122,78],[76,128],[132,138]].map((q,i)=>i%2?atom(q[0],q[1],15,"O"):mol(q[0],q[1],[[-11,0,"H",0,12],[11,0,"H",0,12]])).join("")+show(go(t,.9,1.4),["Element?","Compound?","Mixture?"].map((w,i)=>big(266,70+i*42,w,21)).join(""))};
C["m-classify#maker"]={p:"Draw particle diagrams of elements, compounds and mixtures.",
  art:t=>box(100,24,160,160,"#fff")+[[140,64,"O"],[166,64,"H"],[214,100,"O"],[240,100,"H"],[144,146,"O"],[170,146,"H"]].map((q,i)=>show(go(t,.3+i*.45,.6+i*.45),atom(q[0],q[1],14,q[2]))).join("")};
C["m-classify#mixer"]={p:"Build mixtures and observe them at the particle level.",
  art:t=>{ const x=180+62*Math.sin(t*1.1); return `<path d="M84 74H276V184H84Z" fill="#cbe6f8"/><path d="M82 34V186H278V34" fill="none" stroke="${INK}" stroke-width="3"/>`+Array.from({length:16},(_,i)=>`<circle cx="${100+(i*53)%164}" cy="${92+(i*37)%82}" r="5" fill="${i%3?"#2E75D6":"#ffd200"}" stroke="${INK}" stroke-width="1.2"/>`).join("")+`<circle cx="${f(x)}" cy="118" r="34" fill="rgba(255,255,255,.35)" stroke="${INK}" stroke-width="5"/><path d="M${f(x+25)} 143L${f(x+52)} 172" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`; }};
C["m-classify#walker"]={p:"Use a flowchart to classify a sample of matter.",
  art:t=>show(go(t,.2,.6),box(110,16,140,40,"#ffe9a8")+big(180,42,"Matter",19))+show(go(t,.9,1.3),`<path d="M150 56L94 88M210 56L266 88" stroke="${INK}" stroke-width="3"/>`+box(24,88,140,40,"#e2f4f8")+big(94,114,"Pure substance",16)+box(196,88,140,40,"#e2f4f8")+big(266,114,"Mixture",18))+show(go(t,1.8,2.2),[54,134,226,306].map((x,i)=>`<path d="M${i<2?94:266} 128L${x} 158" stroke="${INK}" stroke-width="3"/>`+box(x-32,158,64,40,"#fff")+big(x,186,"?",22)).join(""))};
C["m-classify#sorter"]={p:"Classify samples as elements, compounds or mixtures.",
  art:bins(["Element","Compound","Mixture"],{fs:18})};
["m-practice#g-cls"].forEach(k=>{ C[k]=Object.assign({},C["m-classify#sorter"],{}); });

C["m-density#explore"]={p:"Determine how the mass and volume of a sample are related to its density.",
  art:t=>[[8,"Low"],[24,"High"]].map((q,i)=>show(go(t,.3+i*.6,.8+i*.6),box(36+i*164,38,124,124,"#fff")+Array.from({length:q[0]},(_,k)=>{ const c=i?6:4, r=i?4:2; return `<circle cx="${f(36+i*164+124/c*(k%c+.5))}" cy="${f(38+124/r*(Math.floor(k/c)+.5))}" r="8" fill="#2E75D6" stroke="${INK}" stroke-width="1.5"/>`; }).join("")+big(98+i*164,192,q[1]+" density",18))).join("")};
C["m-density#dlab"]={p:"Measure the mass and volume of samples and calculate their densities.",
  art:t=>{ const u=go(t,.8,2.2), y=30+u*106, k=clamp((y-92)/40); return balance(20,140,"24.0 g")+cylinder(226,40,72,150,.5+.12*k,`<path d="M240 ${f(y+30)}L246 ${f(y+6)}L262 ${f(y)}L280 ${f(y+8)}L284 ${f(y+30)}Z" fill="#8a929a" stroke="${INK}" stroke-width="2.5"/>`); }};
C["m-density#calc"]={p:"Use the density equation to calculate density, mass or volume.",
  art:t=>show(go(t,.2,.7),math(142,86,"D =",44)+frac(222,72,"m","V"))+["27.0 g","10.0 cm³","? g/cm³"].map((g,i)=>show(go(t,1.1+i*.45,1.5+i*.45),box(18+i*112,144,100,42,"#e2f4f8")+big(68+i*112,171,g,17))).join("")};
C["m-density#calcpad"]={p:"Set up a density calculation and show your work.",
  art:t=>{ let s=""; for(let r=0;r<3;r++) for(let c=0;c<5;c++) s+=show(go(t,.2+(r+c)*.2,.5+(r+c)*.2),`<rect x="${70+c*44}" y="${40+r*44}" width="42" height="42" fill="${INK}" stroke="#aeb8bf" stroke-width="2"/>`); return s; }};
C["m-density#detective"]={p:"Measure the density of an unknown metal, and use it to identify the metal.",
  art:t=>`<path d="M40 130L78 106H168L130 130ZM130 130L168 106V150L130 176ZM40 130H130V176H40Z" fill="#c9ced6" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`+big(100,80,"?",44)+cards(t,[[206,26,134,40,"Al  2.70 g/cm³","#fff",15],[206,74,134,40,"Fe  7.87 g/cm³","#fff",15],[206,122,134,40,"Ag  10.5 g/cm³","#fff",15]],{gap:.5})};
C["m-density#mystery"]={p:"Use melting and boiling points to identify an unknown substance.",
  art:t=>axes("Time","Temperature")+curve(clamp((t-.3)/3.2))+show(go(t,3.2,3.6),big(114,132,"?",24)+big(240,78,"?",24))};
C["m-phases#particles"]={p:"Draw the particles of a solid, a liquid and a gas.",
  art:t=>["Solid","Liquid","Gas"].map((w,i)=>show(go(t,.3+i*.6,.8+i*.6),box(18+i*116,46,92,92,"#fff")+big(64+i*116,170,w,18)+(i?"":solid(33,77,4,3,20.6,9.5,"#2E75D6",t,.4))+(i?big(64+i*116,104,"?",36):""))).join("")};
C["m-phases#thermo"]={p:"Determine how the temperature of a gas is related to the motion of its particles.",
  art:t=>box(40,34,170,140,"#f3f9fd")+gas(41,35,168,138,8,t,{v:.7,r:9})+thermo(284,34,110,.5+.2*Math.sin(t))};
C["m-phases#forecast"]=C["t-phases#pquiz"];
C["m-phases#heat"]={p:"Observe the particles of a substance as it is heated through its phase changes.",
  art:C["t-curves#hc"].art};
C["m-phases#sort"]=C["t-phases#sort"];
C["m-props#propsort"]={p:"Classify each property as physical or chemical.",
  art:bins(["Physical","Chemical"],{fs:22})};
C["m-props#slicer"]={p:"Determine which properties change when the size of the sample changes.",
  art:t=>{ const u=go(t,.9,2)*22; return `<rect x="${f(70-u)}" y="70" width="110" height="70" fill="#f2c230" stroke="${INK}" stroke-width="3"/><rect x="${f(180+u)}" y="70" width="110" height="70" fill="#f2c230" stroke="${INK}" stroke-width="3"/><path d="M180 44V166" stroke="#c40000" stroke-width="3" stroke-dasharray="7 5"/>`+show(go(t,2.2,2.6),big(180,196,"What changed?",20)); }};

C["m-separate#lf"]={p:"Label the parts of a filtration setup.",
  art:t=>`<path d="M110 36H250L190 112V150H170V112Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M132 64H228L188 112H172Z" fill="#e8c98a"/><path d="M120 150V198H240V150" fill="none" stroke="${INK}" stroke-width="3"/><rect x="121.5" y="176" width="117" height="20.5" fill="#cbe6f8"/>`+[0,1].map(i=>{ const q=(t*.8+i*.5)%1; return `<ellipse cx="180" cy="${f(152+q*22)}" rx="4" ry="6" fill="#4f93c9"/>`; }).join("")+show(go(t,1,1.5),`<path d="M232 84H286M240 186H286" stroke="${INK}" stroke-width="2.5"/>`+big(302,92,"?",24)+big(302,194,"?",24))};
C["m-separate#ld"]={p:"Label the parts of a distillation setup.",
  art:t=>`<circle cx="92" cy="136" r="40" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M54 144A40 40 0 0 0 130 144Z" fill="#cbe6f8"/><path d="M82 98V52H102V98" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M102 60L262 124" stroke="${INK}" stroke-width="16"/><path d="M102 60L262 124" stroke="#fff" stroke-width="10"/><path d="M140 62L236 100L226 124L130 86Z" fill="#cbe6f8" stroke="${INK}" stroke-width="2.5"/><path d="M240 140V196H300V140" fill="none" stroke="${INK}" stroke-width="3"/><rect x="241.5" y="${f(194-8-go(t,.5,4)*20)}" width="57" height="${f(8+go(t,.5,4)*20)}" fill="#cbe6f8"/>`+(()=>{ const q=(t*.9)%1; return `<ellipse cx="264" cy="${f(132+q*36)}" rx="4" ry="6" fill="#4f93c9"/>`; })()+show(go(t,1,1.5),big(200,52,"?",26)+big(200,152,"?",26))};
C["m-separate#still"]={p:"Separate a mixture of liquids by distillation, using their different boiling points.",
  art:C["m-separate#ld"].art};
C["m-separate#chrom"]={p:"Separate the colors in an ink mixture by chromatography.",
  art:t=>{ const u=go(t,.5,4); return box(120,16,120,150,"#fff")+`<path d="M121.5 ${f(152-u*118)}H238.5V165H121.5Z" fill="#e3effb"/><path d="M122 144H238" stroke="#7a868d" stroke-width="2"/>`+[["#2E75D6",100],["#E00000",66],["#ffd200",34]].map(q=>`<ellipse cx="180" cy="${f(144-u*q[1])}" rx="12" ry="8" fill="${u<.08?INK:q[0]}"/>`).join("")+`<path d="M96 146V198H264V146" fill="none" stroke="${INK}" stroke-width="3"/><rect x="97.5" y="156" width="165" height="40.5" fill="#cbe6f8" opacity=".7"/>`; }};
C["m-separate#pick"]={p:"Choose the best way to separate each mixture.",
  art:t=>cards(t,[[24,34,150,60,"Filtration","#e2f4f8",18],[186,34,150,60,"Distillation","#e2f4f8",18],[24,114,150,60,"Magnet","#e2f4f8",18],[186,114,150,60,"Chromatography","#e2f4f8",16]],{gap:.4})};
[["g-pd","m-classify#quiz"],["g-ac","m-bonds#counter"],["g-sep","m-separate#pick"]].forEach(q=>same("m-practice#"+q[0],q[1]));
C["m-practice#g-sep"]=Object.assign({},C["m-separate#pick"],{});
C["m-practice#g-pc"]={p:"Observe a change and classify it as physical or chemical.",art:C["m-changes#sort"].art};
C["m-practice#g-ph"]={p:"Name each phase change, and determine whether it absorbs or releases energy.",art:C["t-phases#explore"].art};
C["m-practice#g-d"]={p:"Calculate the density of a sample, and use it to identify the metal.",art:C["m-density#detective"].art};
C["m-practice#a-ccc"]=Object.assign({},C["practice#a-ccc"],{});
C["s-practice#a-ccc"]=Object.assign({},C["practice#a-ccc"],{p:"Use data to answer questions about real situations."});
/* ---- Units 3 to 5 ---- */
const ptab=(x,y,s,col)=>{ let o=""; for(let r=1;r<8;r++) for(let c=1;c<19;c++){ if(r===1?(c>1&&c<18):r<4?(c>2&&c<13):false) continue; o+=`<rect x="${f(x+(c-1)*s)}" y="${f(y+(r-1)*s)}" width="${s}" height="${s}" fill="${col(r,c)||"#fff"}" stroke="${INK}" stroke-width="1.2"/>`; } return o; };
/* three element tiles with an empty box or a sign between them */
const tiles=(L,q)=>t=>L.map((s,i)=>show(go(t,.3+i*.5,.8+i*.5),box(38+i*102,54,80,80,"#e2f4f8")+big(78+i*102,107,s,34))).join("")+show(go(t,1.9,2.4),big(180,182,q,22));
const el=(x,y)=>`<circle cx="${f(x)}" cy="${f(y)}" r="5" fill="#ffd200" stroke="${INK}" stroke-width="1.5"/>`;
/* a symbol with dots: sides 0 top, 1 right, 2 bottom, 3 left */
const lew=(x,y,s,d,fs=44)=>big(x,y+fs*.36,s,fs)+d.map((n,i)=>{ const w=fs*.42+s.length*fs*.18, v=i%2?w:fs*.62, X=[0,1,0,-1][i]*v, Y=[-1,0,1,0][i]*v, a=i%2?0:7, b=i%2?7:0; return n===0?"":n===1?`<circle cx="${f(x+X)}" cy="${f(y+Y)}" r="4" fill="${INK}"/>`:`<circle cx="${f(x+X-a)}" cy="${f(y+Y-b)}" r="4" fill="${INK}"/><circle cx="${f(x+X+a)}" cy="${f(y+Y+b)}" r="4" fill="${INK}"/>`; }).join("");
const ball2=(x,y,r,c,s,fs)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="2"/>`+(s?[...s].every(c=>A.STD.GL[c])?A.STD.letter(x-({B:1.25,D:.8,E:.45}[s]||0)*(fs||r)/100,y+(fs||r)*.364,fs||r,s):words(x,y+(fs||r)*.36,s,{fs:fs||r,math:false}):"");
const layers=(t,far,ion)=>{ const u=go(t,.8,2.4)*far; let s=""; for(let r=0;r<4;r++) for(let c=0;c<6;c++){ const e=(r+c)%2, x=88+c*34+(r<2?u:0), y=50+r*34; s+=ion?ball2(x,y,16,e?"#bfe3f5":"#f6c3cc",e?"−":"+",20):ball2(x,y,16,"#c9ced6","+",18); } return s+`<path d="M22 67H58M48 57L60 67L48 77" fill="none" stroke="#00853b" stroke-width="5"/>`; };
const eq=(s,fs=26,y=70)=>big(180,y,s,fs);
const water=(x,y,k=1)=>mol(x,y,[[0,0,"O",0,20*k],[-22*k,17*k,"H",[0,0],13*k],[22*k,17*k,"H",[0,0],13*k]]);
const fire=(x,y,k=1)=>`<path transform="translate(${x} ${y}) scale(${k})" d="M0 0Q-22 -32 0 -58Q2 -42 14 -38Q20 -62 8 -84Q42 -62 38 -26Q38 -8 26 0Z" fill="${HEAT}" stroke="${INK}" stroke-width="2.5"/>`;

C["p-building#predict"]={p:"Arrange the elements the way Mendeleev did, and predict the missing ones.",
  art:t=>[["Al","27"],["Si","28"],["P","31"],["?","?"],["?","?"],["As","75"]].map((e,i)=>show(go(t,.3+i*.35,.7+i*.35),box(54+(i%3)*88,24+(i>2?88:0),80,80,e[0]==="?"?"#ffe28a":"#fff")+big(94+(i%3)*88,68+(i>2?88:0),e[0],30)+(e[0]==="?"?"":big(94+(i%3)*88,94+(i>2?88:0),e[1],16)))).join("")};
const PTL=(p,hl)=>({p,art:t=>{ const k=Math.floor(t*1.4); return ptab(18,46,18,(r,c)=>hl(r,c,k)); }});
C["p-building#explore"]=PTL("Look up the Bohr Model and the particles of any element.",(r,c,k)=>{ const n=k%8; return r===3&&c===(n<2?n+1:n+11)?"#ffe28a":"#e2f4f8"; });
C["p-organize#explore"]=PTL("Compare the electron arrangements of elements in the same group and in the same period.",(r,c,k)=>k%6<3?(c===1&&r>1?"#ffe28a":"#e2f4f8"):(r===3?"#ffe28a":"#e2f4f8"));
C["p-metals#explore"]=PTL("Identify the type, phase and family of any element.",(r,c,k)=>["#e2f4f8","#ffe28a"][(r*5+c*3+k*7)%23===0?1:0]);
C["p-families#explore"]=PTL("Look up the family of any element.",(r,c,k)=>({1:r>1&&"#f6c3cc",2:"#ffe0b0",17:"#cfe9b8",18:"#d9ccf3"})[c]||((c>2&&c<13)?"#dfe5e9":"#fff"));
const SHADE=(r,c,up)=>`hsl(190 60% ${f(94-up*46)}%)`;
C["p-radius#explore"]=PTL("Look up the atomic radius of any element.",(r,c)=>SHADE(r,c,((r-1)/6+(18-c)/17)/2));
C["p-ionization#explore"]=PTL("Look up the first ionization energy of any element.",(r,c)=>SHADE(r,c,((7-r)/6+(c-1)/17)/2));
C["p-electroneg#explore"]=PTL("Look up the electronegativity of any element.",(r,c)=>c===18?"#fff":SHADE(r,c,((7-r)/6+(c-1)/16)/2));
C["p-organize#octet"]={p:"Determine how many electrons an atom loses or gains to have a full outer energy level.",
  art:t=>show(go(t,.2,.7),lew(110,96,"Na",[0,1,0,0]))+show(go(t,.8,1.3),lew(250,96,"Cl",[2,2,2,1]))+show(go(t,1.8,2.3),big(110,178,"Lose or gain?",19)+big(250,178,"Lose or gain?",19))};
C["p-metals#propsort"]={p:"Match each property to the region of the periodic table that it describes.",
  art:t=>["Shiny?","Brittle?","Malleable?"].map((w,i)=>show(go(t,.3+i*.5,.8+i*.5),big(68+i*112,30,w,19))).join("")+ptab(27,50,17,(r,c)=>"#e2f4f8")};
C["p-metals#classify"]={p:"Classify elements as metals, nonmetals or metalloids from their locations.",
  art:t=>ptab(18,34,18,()=>"#fff")+show(go(t,.5,1.4),`<path d="M234 52V70H252V88H270V106H288V124H306V142" fill="none" stroke="#c40000" stroke-width="5"/>`)+show(go(t,1.5,2),big(100,196,"Metal?",19)+big(270,196,"Nonmetal?",19))};
C["p-metals#phase"]={p:"Classify elements as solids, liquids or gases at STP.",
  art:t=>phase("s",18,54,t)+phase("l",134,54,t)+phase("g",250,54,t)+["Solid","Liquid","Gas"].map((w,i)=>big(64+i*116,178,w,18)).join("")};
C["p-families#famgame"]={p:"Name the family of an element from its position on the periodic table.",
  art:t=>{ const F=[[3,1],[4,2],[4,7],[4,17],[3,18]], q=F[Math.floor(t)%5]; return ptab(18,40,18,(r,c)=>r===q[0]&&c===q[1]?"#ffe28a":"#fff")+big(180,196,"Which family?",20); }};
C["p-families#match"]={p:"Match each family to a description of it.",
  art:t=>cards(t,[[20,26,150,42,"Alkali metals","#e2f4f8",18],[20,86,150,42,"Halogens","#e2f4f8",18],[20,146,150,42,"Noble gases","#e2f4f8",18],[196,26,144,42,"Unreactive","#fff",18],[196,86,144,42,"1 valence e⁻","#fff",18],[196,146,144,42,"7 valence e⁻","#fff",18]],{gap:.3})};
const PER=(a,b)=>t=>{ const k=Math.floor(t/1.3)%2; return bohr(10,26,160,{p:a[0],n:a[0]+1,shells:a[1]})+arrow(200,106,0,30,24)+show(go(t,.9,1.5),bohr(200,26,160,{p:b[0],n:b[0]+1,shells:b[1]})); };
const ACR=PER([3,[2,1]],[7,[2,5]]), DWN=PER([3,[2,1]],[11,[2,8,1]]);
C["p-forces#pull"]={p:"Compare the pull of the nucleus on the valence electrons across a period.",art:ACR};
C["p-forces#pull2"]={p:"Compare the pull of the nucleus on the valence electrons down a group.",art:DWN};
C["p-radius#across"]={p:"Determine how adding protons across a period changes the size of an atom.",art:ACR};
C["p-radius#down"]={p:"Determine how adding energy levels down a group changes the size of an atom.",art:DWN};
C["p-ionization#sim"]={p:"Determine how ionization energy changes across a period.",art:ACR};
C["p-ionization#sim-g"]={p:"Determine how ionization energy changes down a group.",art:DWN};
C["p-electroneg#sim"]={p:"Determine how electronegativity changes across a period.",art:ACR};
C["p-electroneg#sim-g"]={p:"Determine how electronegativity changes down a group.",art:DWN};
const GR=(lab,V)=>t=>{ const n=Math.min(V.length,1+Math.floor(t*4)), X=i=>70+i*14.5, Y=v=>168-v*1.3; return XY("Atomic number",lab)+`<path d="${V.slice(0,n).map((v,i)=>(i?"L":"M")+f(X(i))+" "+f(Y(v))).join("")}" fill="none" stroke="#2E75D6" stroke-width="2.5"/>`+V.slice(0,n).map((v,i)=>`<circle cx="${f(X(i))}" cy="${f(Y(v))}" r="4.5" fill="#2E75D6" stroke="${INK}" stroke-width="1.5"/>`).join(""); };
C["p-radius#graph"]={p:"Describe the trend in a graph of atomic radius and atomic number.",art:GR("Atomic radius",[62,43,37,33,31,29,27,28,75,66,60,55,52,50,48,49,94])};
C["p-ionization#graph"]={p:"Describe the trend in a graph of ionization energy and atomic number.",art:GR("Ionization energy",[22,38,34,46,60,56,72,90,21,32,25,34,44,43,54,66,18])};
C["p-electroneg#graph"]={p:"Describe the trend in a graph of electronegativity and atomic number.",art:t=>{ const V=[25,39,50,64,76,85,100,23,33,40,48,55,65,79], n=Math.min(14,1+Math.floor(t*4)); return XY("Atomic number","Electronegativity")+V.slice(0,n).map((v,i)=>`<circle cx="${f(74+i*17+(i>6?12:0))}" cy="${f(168-v*1.3)}" r="5" fill="#2E75D6" stroke="${INK}" stroke-width="1.5"/>`).join(""); }};
C["p-radius#order"]={p:"Rank elements by atomic radius.",art:tiles(["K","Na","Li"],"Smallest to largest?")};
C["p-ionization#order"]={p:"Rank elements by ionization energy.",art:tiles(["F","O","N"],"Lowest to highest?")};
C["p-electroneg#order"]={p:"Rank elements by electronegativity.",art:tiles(["F","Br","Cl"],"Weakest to strongest?")};
C["p-practice#g-order"]={p:"Use the trends on the periodic table to rank elements.",art:tiles(["K","Ca","Br"],"What order?")};
C["p-ionization#ionize"]={p:"Remove electrons from atoms and compare the energy needed.",
  art:t=>{ const u=go(t,1.4,3); return bohr(16,10,196,{p:11,n:12,shells:t>1.4?[2,8]:[2,8,1]})+(t>1.4?el(212+u*90,108-u*30):"")+show(go(t,.5,1),arrow(228,158,215,44,24)+big(300,206,"Energy",18)); }};
C["p-ionic#iongame"]={p:"Add or remove electrons to form ions, and compare the size of each ion with its atom.",
  art:t=>bohr(12,22,164,{p:11,n:12,shells:[2,8,1]})+arrow(204,104,0,28,22)+show(go(t,1,1.5),`<circle cx="276" cy="104" r="60" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-dasharray="8 6"/>`+big(276,116,"Na⁺ ?",30))};
C["p-electroneg#tug"]=C["b-bondpol#tug"]={p:"Use the electronegativities of two bonded atoms to determine where the shared electrons spend more time.",
  art:t=>{ const u=.5+.42*Math.sin(t*1.3); return `<ellipse cx="180" cy="104" rx="128" ry="62" fill="#d8ecfb" stroke="#4f93c9" stroke-width="2"/>`+atom(106,104,34,"H")+atom(254,104,34,"F")+el(162+u*36,97)+el(162+u*36,111)+big(180,200,"Where are the electrons?",19); }};
[["g-fam","p-families#famgame"],["g-mn","p-metals#classify"],["g-ph","p-metals#phase"],["g-ion","p-ionic#iongame"]].forEach(q=>same("p-practice#"+q[0],q[1]));
const VOC=(U,L)=>({p:`Match the vocabulary words from ${U} to their definitions.`,art:t=>cards(t,L.flatMap((w,i)=>[[20,26+i*60,150,42,w,"#e2f4f8",17],[190,26+i*60,150,42,"","#fff",17]]),{gap:.3})+L.map((w,i)=>show(go(t,.6+i*.6,1+i*.6),`<path d="M204 ${41+i*60}H326M204 ${53+i*60}H290" stroke="#7a868d" stroke-width="3.5"/>`)).join("")});
C["p-practice#g-vocab"]=VOC("this unit",["Period","Group","Valence electron"]);
C["b-practice#g-vocab"]=VOC("this unit",["Polar","Dipole","Lattice"]);
["p","b","r"].forEach((k,i)=>{ C[k+"-practice#a-ccc"]=Object.assign({},C["practice#a-ccc"],{}); C[k+"-practice#g-reg"]=Object.assign({},C["practice#g-reg"],{p:"Answer Regents questions about "+["the periodic table","bonding","chemical reactions"][i]+"."}); });

C["b-bondpol#classify"]={p:"Use electronegativity to classify a bond as nonpolar covalent, polar covalent or ionic.",
  art:t=>show(go(t,.2,.7),big(180,60,"3.2 − 2.2 = ?",32))+show(go(t,1.2,1.7),["#e2f4f8","#fff3df","#f6c3cc"].map((c,i)=>box(24+[0,60,190][i],96,[60,130,122][i],34,c)).join("")+big(54,156,"Nonpolar",15)+big(149,156,"Polar",15)+big(275,156,"Ionic",15))};
C["b-bondpol#draw-delta"]={p:"Draw a molecule and label the partial charge on each atom.",
  art:t=>`<path d="M130 116H230" stroke="${INK}" stroke-width="6"/>`+atom(118,116,30,"H")+atom(242,116,42,"Cl")+show(go(t,.9,1.4),big(118,60,"δ ?",30)+big(242,54,"δ ?",30))};
C["b-compare#plab"]={p:"Use lab tests to identify the type of a solid.",
  art:t=>{ const a=-34*Math.abs(Math.sin(t*2)); return `<path d="M54 156L70 118H130L146 156Z" fill="#eef3f6" stroke="${INK}" stroke-width="2.5"/>`+`<g transform="rotate(${f(a)} 190 96)"><rect x="110" y="88" width="90" height="12" fill="#b9854f" stroke="${INK}" stroke-width="2"/><rect x="86" y="72" width="30" height="44" fill="#7a868d" stroke="${INK}" stroke-width="2.5"/></g>`+fire(268,158,.9)+big(100,190,"Brittle?",19)+big(282,190,"Melts easily?",19); }};
C["b-compare#materials"]={p:"Use property data to choose the best material for a design.",
  art:t=>`<path d="M60 82H210V132Q210 156 186 156H84Q60 156 60 132Z" fill="#c9ced6" stroke="${INK}" stroke-width="3"/><rect x="210" y="90" width="112" height="18" rx="6" fill="${INK}"/>`+show(go(t,.6,1.1),big(135,126,"Metal",20))+show(go(t,1.4,1.9),big(268,144,"Metal?",20))};
C["b-covalent#share"]={p:"Draw covalent bonds by sharing electrons until each atom has a full outer energy level.",
  art:t=>{ const g=70-go(t,.7,2)*36; return lew(180-g,104,"Cl",[2,1,2,2],50)+lew(180+g,104,"Cl",[2,2,2,1],50); }};
C["b-covalent#nbonds"]={p:"Predict how many covalent bonds a nonmetal atom forms.",
  art:t=>show(go(t,.2,.7),lew(112,104,"N",[2,1,1,1],64))+show(go(t,1.1,1.6),big(262,112,"? bonds",30))};
const bondsN=(x,y,n,g)=>Array.from({length:n},(_,i)=>`<path d="M${x-g} ${y+(i-(n-1)/2)*10}H${x+g}" stroke="${INK}" stroke-width="4"/>`).join("")+atom(x-g,y,20,"C")+atom(x+g,y,20,"C");
C["b-covalent#ble"]={p:"Determine how the length of a covalent bond is related to its strength.",
  art:t=>[1,2,3].map((n,i)=>show(go(t,.3+i*.6,.8+i*.6),bondsN(116,46+i*58,n,46)+big(264,53+i*58,["Single","Double","Triple"][i],20))).join("")};
C["b-covname#cname"]={p:"Use prefixes to name covalent compounds and write their formulas.",
  art:t=>cards(t,[[44,34,120,60,"CO","#e2f4f8",28],[196,34,120,60,"CO₂","#e2f4f8",28]],{gap:.5})+show(go(t,1.6,2.1),big(104,146,"__oxide",24)+big(256,146,"__oxide",24))};
C["b-covname#which"]={p:"Determine which naming rules apply to a compound.",
  art:bins(["Ionic rules","Covalent rules"],{fs:19})};
C["b-geometry#octets"]={p:"Draw molecules that do not follow the octet rule.",
  art:t=>{ const F6=[[0,-1],[.87,-.5],[.87,.5],[0,1],[-.87,.5],[-.87,-.5]]; return F6.map((q,i)=>show(go(t,.3+i*.3,.6+i*.3),`<path d="M${f(180+q[0]*24)} ${f(108+q[1]*24)}L${f(180+q[0]*56)} ${f(108+q[1]*56)}" stroke="${INK}" stroke-width="4"/>`+big(180+q[0]*76,117+q[1]*76,"F",28))).join("")+big(180,120,"S",34); }};
C["b-geometry#repel"]={p:"Explain why electron pairs spread out around an atom.",
  art:t=>{ const u=go(t,.8,2.4); return [-90,-90+40+u*80,-90-40-u*80].map(a=>{ const r=a*Math.PI/180, x=180+Math.cos(r)*68, y=118+Math.sin(r)*68; return `<path d="M180 118L${f(x)} ${f(y)}" stroke="#7a868d" stroke-width="9"/>`+atom(x,y,20,"F"); }).join("")+atom(180,118,25,"B"); }};
C["b-geometry#vsepr"]={p:"Predict the shape of a molecule from the bonds and lone pairs around its central atom.",
  art:t=>show(go(t,.3,.8),mol(96,98,[[0,0,"C",0,24],[-50,0,"O",[0,0],20],[50,0,"O",[0,0],20]])+big(96,170,"Straight",19))+show(go(t,1.1,1.6),water(268,88,1.25)+big(268,170,"Bent",19))};
C["b-geometry#shape"]={p:"Name the shape of a molecule from its Lewis structure.",
  art:t=>big(180,112,"N",42)+`<path d="M150 98H112M210 98H248M180 122V152" stroke="${INK}" stroke-width="4"/><circle cx="173" cy="62" r="4.5" fill="${INK}"/><circle cx="187" cy="62" r="4.5" fill="${INK}"/>`+big(94,111,"H",36)+big(266,111,"H",36)+big(180,186,"H",36)+show(go(t,1,1.5),big(306,186,"Shape?",22))};
C["b-imf#name"]={p:"Identify the strongest attraction between the particles of a substance.",
  art:t=>water(100,82,1.2)+water(246,122,1.2)+show(go(t,.8,1.3),`<path d="M131 103L219 120" stroke="#c40000" stroke-width="4" stroke-dasharray="3 8" stroke-linecap="round"/>`+big(178,186,"Which attraction?",21))};
C["b-imf#rank"]={p:"Rank the intermolecular forces by strength.",
  art:t=>cards(t,[[20,40,154,48,"Dipole–dipole","#e2f4f8",17],[186,40,154,48,"Hydrogen bonding","#e2f4f8",15.5],[20,108,154,48,"London dispersion","#e2f4f8",15.5],[186,108,154,48,"Ion–dipole","#e2f4f8",17]],{gap:.4})};
C["b-imf#orient"]={p:"Determine which end of a water molecule is attracted to an ion.",
  art:t=>{ const a=t*70; return `<g>${atom(180,108,28,"Na")}<circle cx="203" cy="85" r="11" fill="#fff" stroke="${INK}" stroke-width="1.6"/>${big(203,90,"+",15)}</g>`+[[74,108],[286,108]].map((q,i)=>`<g transform="rotate(${f(i?-a:a)} ${q[0]} ${q[1]})">${water(q[0],q[1]-6,1)}</g>`).join(""); }};
C["b-imf#draw-imf"]={p:"Draw two molecules and show the attraction between them.",
  art:t=>[[64,1],[250,1]].map((q,i)=>show(go(t,.3+i*.6,.8+i*.6),mol(q[0]-8,104,[[0,0,"H",0,18],[52,0,"Cl",[0,0],27]]))).join("")+show(go(t,1.6,2.1),`<path d="M142 104H218" stroke="#c40000" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/>`)};
C["b-imfprops#pl"]={p:"Observe how the potential energy changes when molecules are pulled apart.",
  art:t=>{ const g=go(t,.8,3)*96; return water(82,104,1.15)+water(158+g,104,1.15)+`<path d="M${f(138+g)} 172H${f(178+g)}M${f(168+g)} 162L${f(180+g)} 172L${f(168+g)} 182" fill="none" stroke="#00853b" stroke-width="5"/>`; }};
C["b-imfprops#boil"]={p:"Determine how intermolecular forces affect boiling point.",
  art:t=>[60,180,300].map((x,i)=>cup3(x,100,[.7,.4,.12][i],t)+fire(x-10,190,.32)).join("")};
const cup3=(x,y,b,t)=>`<rect x="${x-36}" y="${y-28}" width="72" height="70" fill="#cbe6f8"/>`+[0,1,2,3,4,5].map(i=>{ const q=(t*.6+i/6)%1; return i/6<b+.05?`<circle cx="${f(x-24+(i*37)%50)}" cy="${f(y+36-q*58)}" r="4.5" fill="#fff" stroke="${INK}" stroke-width="1.2"/>`:""; }).join("")+`<path d="M${x-36} ${y-58}V${y+42}H${x+36}V${y-58}" fill="none" stroke="${INK}" stroke-width="3"/>`;
C["b-imfprops#penny"]={p:"Determine how intermolecular forces affect the number of drops that fit on a penny.",
  art:t=>{ const u=Math.min(1,t/3.5), h=8+u*28, q=(t*1.2)%1; return `<path d="M94 144A86 ${f(h)} 0 0 1 266 144Z" fill="#9fd0f2" stroke="#4f93c9" stroke-width="2.5"/><path d="M84 144H276V158H84Z" fill="#c8753d" stroke="${INK}" stroke-width="2.5"/><ellipse cx="180" cy="${f(26+q*(110-h))}" rx="7" ry="10" fill="#4f93c9"/>`; }};
C["b-imfprops#visc"]={p:"Compare how quickly liquids with different intermolecular forces flow.",
  art:t=>[1.5,.7,.25].map((v,i)=>{ const x=66+i*114; return `<rect x="${x-26}" y="48" width="52" height="126" fill="${["#e3f2fb","#cbe6f8","#ffe28a"][i]}"/><path d="M${x-26} 30V174H${x+26}V30" fill="none" stroke="${INK}" stroke-width="3"/><circle cx="${x}" cy="${f(Math.min(161,56+Math.max(0,t-.5)*v*60))}" r="11" fill="#7048e8" stroke="${INK}" stroke-width="2"/>`; }).join("")};
C["b-imfprops#dissolve"]={p:"Predict whether one substance will dissolve in another.",
  art:t=>`<rect x="91.5" y="96" width="177" height="86.5" fill="#9fd0f2"/><rect x="91.5" y="60" width="177" height="36" fill="#ffe28a"/><path d="M90 30V184H270V30" fill="none" stroke="${INK}" stroke-width="3"/>`+big(180,86,"Oil",20)+big(180,146,"Water",20)+show(go(t,.9,1.4),big(312,108,"Mix?",22))};
C["b-ionic#drawer"]={p:"Draw the Lewis structure of an ionic compound.",
  art:t=>{ const u=go(t,.9,2.2); return lew(104,112,"Na",[0,0,0,0],50)+lew(250,112,"Cl",[2,2,2,0],50)+`<circle cx="${f(145+u*60)}" cy="${f(112-Math.sin(u*Math.PI)*46)}" r="4.5" fill="#c40000"/><circle cx="207" cy="${f(112-0)}" r="4" fill="${INK}" opacity="0"/>`+`<path d="M146 98Q174 48 202 98" fill="none" stroke="#c40000" stroke-width="2.5" stroke-dasharray="5 5"/>`; }};
const piece=(x,y,s,n,c,plus)=>`<rect x="${x}" y="${y}" width="${n*52}" height="54" rx="3" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`+big(x+n*26,y+36,s,24);
C["b-ionname#snap"]={p:"Use the charges of ions to write the formula of an ionic compound.",
  art:t=>{ const a=go(t,.5,1.2), b=go(t,1.4,2.1); return piece(128,46,"Mg²⁺",2,"#f6c3cc")+`<g transform="translate(${f(-90*(1-a))} ${f(40*(1-a))})">${piece(128,102,"Cl⁻",1,"#bfe3f5")}</g><g transform="translate(${f(90*(1-b))} ${f(40*(1-b))})">${piece(180,102,"Cl⁻",1,"#bfe3f5")}</g>`; }};
C["b-ionname#nameit1"]={p:"Name Type I ionic compounds and write their formulas.",
  art:t=>show(go(t,.2,.7),big(180,84,"MgBr₂",50))+show(go(t,1.2,1.7),big(180,156,"magnesium ______ide",25))};
C["b-ionname#charge"]={p:"Determine the charge of a metal that can form more than one ion.",
  art:t=>show(go(t,.2,.7),big(180,84,"Fe₂O₃",54))+show(go(t,1.1,1.6),big(118,160,"Fe: ?+",26))+show(go(t,1.7,2.2),big(242,160,"O: 2−",26))};
C["b-ionname#nameit"]={p:"Name Type I and Type II ionic compounds, and write their formulas.",
  art:t=>cards(t,[[34,40,136,60,"ZnCl₂","#e2f4f8",27],[190,40,136,60,"CuCl₂","#e2f4f8",27]],{gap:.5})+show(go(t,1.6,2.1),big(180,158,"Roman numeral?",24))};
C["b-ionprops#push"]={p:"Explain why ionic crystals are brittle.",
  art:t=>layers(t,17,1)};
C["b-ionprops#tester"]={p:"Determine which substances conduct electricity as solids, as liquids and when dissolved.",
  art:t=>`<path d="M90 108V186H270V108" fill="none" stroke="${INK}" stroke-width="3"/><rect x="91.5" y="130" width="177" height="54.5" fill="#cbe6f8"/><path d="M130 164V58H162M230 164V58H198" fill="none" stroke="${INK}" stroke-width="4"/><circle cx="180" cy="50" r="22" fill="${t>1.4?"#ffe28a":"#fff"}" stroke="${INK}" stroke-width="2.5"/><path d="M170 60L175 46L180 56L185 46L190 60" fill="none" stroke="${INK}" stroke-width="2"/>`+[[152,150,"+"],[180,166,"−"],[206,148,"+"],[110,160,"−"],[250,164,"+"]].map((q,i)=>ball2(q[0]+Math.sin(t*2+i)*4,q[1],9,q[2]==="+"?"#f6c3cc":"#bfe3f5",q[2],13)).join("")};
C["b-ionprops#conduct"]={p:"Determine whether each sample will conduct electricity.",
  art:bins(["Conducts","Does not|conduct"],{fs:20})};
C["b-lewis-adv#counting"]={p:"Draw Lewis structures by counting valence electrons.",
  art:t=>show(go(t,.2,.7),big(180,72,"NH₄⁺",48))+show(go(t,1.1,1.6),big(180,140,"5 + 4(1) − 1 = ? e⁻",27))};
const no3=(d,x=180,y=108)=>[[0,-1],[-.87,.5],[.87,.5]].map((q,i)=>{ const a=[x+q[0]*22,y+q[1]*22], b=[x+q[0]*52,y+q[1]*52], n=[-q[1]*5,q[0]*5]; return (i===d?[1,-1]:[0]).map(k=>`<path d="M${f(a[0]+n[0]*k)} ${f(a[1]+n[1]*k)}L${f(b[0]+n[0]*k)} ${f(b[1]+n[1]*k)}" stroke="${INK}" stroke-width="4"/>`).join("")+big(x+q[0]*70,y+q[1]*70+11,"O",32); }).join("")+big(x,y+12,"N",34);
C["b-lewis-adv#resonance"]={p:"Compare the resonance structures of an ion with its actual structure.",
  art:t=>no3(Math.floor(t/1.1)%3)};
C["b-lewis-adv#resdraw"]={p:"Draw every resonance structure of a molecule or ion.",
  art:t=>no3(-1,104)+show(go(t,.9,1.4),big(270,118,"How many?",25))};
C["b-lewis#drawer"]={p:"Draw the Lewis structure of a molecule one step at a time.",
  art:t=>{ const g=go(t,.6,1.6); return lew(180,100,"O",[2,1,2,1],54)+lew(80+g*42,100,"H",[0,g>.9?1:1,0,0],46)+lew(280-g*42,100,"H",[0,0,0,1],46)+show(go(t,1.9,2.4),`<ellipse cx="146" cy="100" rx="13" ry="20" fill="none" stroke="#c40000" stroke-width="3"/><ellipse cx="214" cy="100" rx="13" ry="20" fill="none" stroke="#c40000" stroke-width="3"/>`); }};
C["b-lewis#builder"]={p:"Draw a complete Lewis structure.",
  art:t=>box(70,26,220,150,"#fff")+show(go(t,.4,.9),big(180,118,"H₂O = ?",36))};
C["b-metallic#push"]={p:"Explain why metals bend instead of shattering.",
  art:t=>{ let s=layers(t,34,0); return s+Array.from({length:11},(_,i)=>{ const x=105+(i*71)%170, y=67+(i%3)*34; return `<circle cx="${f(x+Math.sin(t*2+i*2)*8)}" cy="${f(y+Math.cos(t*2.3+i)*2)}" r="4" fill="#ffd200" stroke="${INK}" stroke-width="1"/>`; }).join(""); }};
C["b-metallic#alloy"]={p:"Explain why adding atoms of a different size makes a metal harder.",
  art:t=>{ let s=""; for(let r=0;r<4;r++) for(let c=0;c<6;c++) s+=ball2(82+c*39,48+r*39,19,"#c9ced6",""); return s+[[1,0],[3,1],[4,2],[0,2],[2,1]].map((q,i)=>show(go(t,.5+i*.4,.8+i*.4),ball2(101.5+q[0]*39,67.5+q[1]*39,7.5,"#3a3f44",""))).join(""); }};
C["b-molpol#field"]={p:"Determine which molecules line up in an electric field.",
  art:t=>{ const u=go(t,1,2.2); return `<rect x="28" y="26" width="16" height="158" fill="#f6c3cc" stroke="${INK}" stroke-width="2.5"/><rect x="316" y="26" width="16" height="158" fill="#bfe3f5" stroke="${INK}" stroke-width="2.5"/>`+show(u,[50,105,160].map(y=>big(36,y+6,"+",17)+big(324,y+6,"−",17)).join(""))+[[112,66,200],[232,62,60],[108,146,300],[236,146,130]].map(q=>`<g transform="rotate(${f(-90+(1-u)*q[2])} ${q[0]} ${q[1]})">${water(q[0],q[1]-6,.85)}</g>`).join(""); }};
C["b-molpol#hydrate"]=Object.assign({},C["b-imf#orient"],{p:"Arrange water molecules around an ion."});
C["b-molpol#predict"]={p:"Classify a molecule as polar or nonpolar.",
  art:t=>show(go(t,.3,.8),mol(96,92,[[0,0,"C",0,24],[-50,0,"O",[0,0],20],[50,0,"O",[0,0],20]]))+show(go(t,1,1.5),water(268,82,1.25))+show(go(t,1.8,2.3),big(180,180,"Is it symmetrical?",22))};
C["b-naming#namer"]={p:"Use a flowchart to name ionic and covalent compounds.",
  art:t=>show(go(t,.2,.6),box(110,20,140,46,"#ffe9a8")+big(180,49,"CaCl₂",22))+show(go(t,1,1.4),`<path d="M150 66L98 104M210 66L262 104" stroke="${INK}" stroke-width="3"/>`+box(36,104,124,46,"#e2f4f8")+big(98,133,"Ionic?",20)+box(200,104,124,46,"#e2f4f8")+big(262,133,"Covalent?",20))+show(go(t,1.9,2.3),big(180,192,"Name: ?",22))};
C["b-naming#formulas"]={p:"Use a flowchart to write the formulas of compounds.",
  art:t=>show(go(t,.2,.6),box(80,20,200,46,"#ffe9a8")+big(180,49,"aluminum oxide",20))+show(go(t,1,1.4),`<path d="M150 66L98 104M210 66L262 104" stroke="${INK}" stroke-width="3"/>`+box(36,104,124,46,"#e2f4f8")+big(98,133,"Ionic?",20)+box(200,104,124,46,"#e2f4f8")+big(262,133,"Covalent?",20))+show(go(t,1.9,2.3),big(180,192,"Formula: ?",22))};
C["b-network#heat"]={p:"Compare how a molecular solid and a network solid melt.",
  art:t=>{ const j=Math.min(5,t*1.4); return [0,1,2,3,4,5].map(i=>{ const x=42+(i%2)*62, y=48+Math.floor(i/2)*40, w=Math.sin(t*9+i)*j; return mol(f(x+w)*1,y,[[0,0,"I",0,13],[24,0,"I",[0,0],13]]); }).join("")+(()=>{ let s=""; for(let r=0;r<3;r++) for(let c=0;c<4;c++){ const x=222+c*34,y=48+r*40; s+=(c<3?`<path d="M${x} ${y}h34" stroke="${INK}" stroke-width="4"/>`:"")+(r<2?`<path d="M${x} ${y}v40" stroke="${INK}" stroke-width="4"/>`:""); } for(let r=0;r<3;r++) for(let c=0;c<4;c++) s+=atom(222+c*34,48+r*40,12,(r+c)%2?"O":"Si"); return s; })()+big(86,186,"Molecular",18)+big(273,186,"Network",18); }};
C["b-network#sortnet"]={p:"Classify a covalent substance as molecular or network.",
  art:bins(["Molecules","Network"],{fs:21})};
C["b-poly#spot"]={p:"Identify and name the polyatomic ion in a compound.",
  art:t=>show(go(t,.2,.7),big(180,116,"NaHCO₃",56))+show(go(t,1.4,1.9),`<rect x="146" y="60" width="164" height="86" rx="6" fill="none" stroke="#c40000" stroke-width="4"/>`+big(228,180,"Name?",22))};
C["b-poly#draw-ion"]={p:"Draw the Lewis structure of a polyatomic ion.",
  art:t=>`<path d="M118 46H102V160H118M242 46H258V160H242" fill="none" stroke="${INK}" stroke-width="4"/>`+lew(152,103,"O",[2,0,2,2],46)+`<path d="M174 103H200" stroke="${INK}" stroke-width="4"/>`+big(220,119,"H",44)+show(go(t,.9,1.4),big(278,62,"?",30))};
C["b-poly#psnap"]={p:"Combine polyatomic ions to write formulas and names.",
  art:t=>{ const a=go(t,.5,1.2), b=go(t,1.4,2.1); return piece(128,46,"Ca²⁺",2,"#f6c3cc")+`<g transform="translate(${f(-90*(1-a))} ${f(40*(1-a))})">${piece(128,102,"",1,"#bfe3f5")+big(154,136,"OH⁻",20)}</g><g transform="translate(${f(90*(1-b))} ${f(40*(1-b))})">${piece(180,102,"",1,"#bfe3f5")+big(206,136,"OH⁻",20)}</g>`; }};
C["b-strength#series"]={p:"Compare the length and strength of different bonds.",
  art:t=>["F","Cl","Br","I"].map((s,i)=>show(go(t,.3+i*.45,.7+i*.45),mol(70+(i%2)*160,64+(i>1?88:0),[[0,0,"H",0,17],[42+i*6,0,s,[0,0],20+i*4]]))).join("")};
C["b-strength#stronger"]={p:"Determine which of two bonds is stronger, and explain why.",
  art:t=>show(go(t,.3,.8),bondsN(96,96,1,42))+show(go(t,1,1.5),bondsN(264,96,3,34))+show(go(t,1.8,2.3),big(180,178,"Which is stronger?",22))};
[["g-maker","b-bonds#maker"],["g-pol","b-molpol#predict"],["g-cond","b-ionprops#conduct"],["g-imf","b-imf#name"]].forEach(q=>same("b-practice#"+q[0],q[1]));
C["b-practice#g-mys"]=Object.assign({},C["b-compare#plab"],{});
C["b-practice#g-sprint"]={p:"Name compounds and write formulas for 60 seconds.",
  art:t=>`<circle cx="100" cy="108" r="58" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M100 108L${f(100+Math.sin(t*1.2)*44)} ${f(108-Math.cos(t*1.2)*44)}" stroke="#c40000" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="108" r="6" fill="${INK}"/>`+cards(t,[[196,44,130,46,"K₂S","#e2f4f8",24],[196,118,130,46,"N₂O₅","#e2f4f8",24]])};

C["r-balancing#balance"]={p:"Balance a chemical equation by changing its coefficients.",
  art:t=>show(go(t,.2,.7),big(180,86,"_ H₂ + _ O₂ → _ H₂O",28))+show(go(t,1.1,1.6),big(180,156,"H: 2 = 2     O: 2 ≠ 1",23))};
C["r-balancing#build-reaction"]={p:"Write a balanced equation from a description of a reaction.",
  art:t=>show(go(t,.3,.9),`<path d="M180 20L194 70L244 44L212 90L268 104L212 118L244 164L194 138L180 188L166 138L116 164L148 118L92 104L148 90L116 44L166 70Z" fill="#fff6c9" stroke="#e0b400" stroke-width="3" stroke-linejoin="round"/>`)+big(180,113,"Mg",28)};
C["r-bonds#breakmake"]={p:"Observe how energy changes as bonds break and new bonds form in a reaction.",
  art:t=>{ const u=go(t,.8,2.4)*18; return atom(82-u,72,22,"H")+atom(118+u,72,22,"H")+atom(82-u,142,28,"Cl")+atom(126+u,142,28,"Cl")+(u<4?`<path d="M100 72H100" stroke="${INK}"/>`:"")+arrow(218,108,0,30,24)+show(go(t,2.6,3),big(284,120,"?",52)); }};
const PE=(d,q)=>t=>{ const u=go(t,.8,2); return `<path d="M52 24V188H336" fill="none" stroke="${INK}" stroke-width="2.5"/><g transform="translate(34 106) rotate(-90)">${big(0,0,"Potential energy",16)}</g><path d="M74 100H164" stroke="${INK}" stroke-width="5"/>`+big(119,90,"Reactants",16)+`<path d="M222 ${f(100+d*u)}H318" stroke="#c40000" stroke-width="5"/>`+big(270,90+d*u,"Products",16)+show(go(t,2.1,2.6),big(193,Math.abs(d)>1?100+d/2+34*Math.sign(-d)*0+6:100,q,20)); };
C["r-bonds#pebuild"]={p:"Draw a potential energy diagram from an equation and its ΔH.",
  art:t=>`<path d="M52 24V188H336" fill="none" stroke="${INK}" stroke-width="2.5"/><g transform="translate(34 106) rotate(-90)">${big(0,0,"Potential energy",16)}</g><path d="M74 108H164" stroke="${INK}" stroke-width="5"/>`+big(119,98,"Reactants",16)+(()=>{ const y=108+Math.sin(t*1.2)*52; return `<path d="M222 ${f(y)}H318" stroke="#c40000" stroke-width="5"/>`+big(270,y-10,"Products?",16); })()};
C["r-bonds#dh"]={p:"Determine the new ΔH when a chemical equation is changed.",
  art:t=>show(go(t,.2,.7),big(180,62,"A + B → C",26)+big(180,96,"ΔH = −50 kJ",21))+show(go(t,1.4,1.9),big(180,152,"2A + 2B → 2C",26)+big(180,186,"ΔH = ?",21))};
C["r-bonds#wells"]={p:"Compare the decrease in potential energy when different molecules form.",
  art:t=>{ const u=go(t,.6,2.2); return `<path d="M24 50H336" stroke="#7a868d" stroke-width="2.5" stroke-dasharray="8 6"/><path d="M30 50H66Q88 50 92 90Q96 116 104 116Q112 116 116 90Q120 50 142 50H176M184 50H220Q242 50 246 110Q250 176 258 176Q266 176 270 110Q274 50 296 50H330" fill="none" stroke="${INK}" stroke-width="3.5"/>`+ball2(104,38+u*65,11,"#2E75D6","")+ball2(258,38+u*125,11,"#E00000",""); }};
C["r-bonds#tf"]={p:"Determine whether statements about bond energy and potential energy are true or false.",
  art:bins(["True","False"],{fs:24})};
const bott=(x,cap)=>`<path d="M${x-14} 46V68L${x-34} 90V152H${x+34}V90L${x+14} 68V46" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${x-32.5} 118H${x+32.5}V150.5H${x-32.5}Z" fill="#cbe6f8"/>`+(cap?`<rect x="${x-18}" y="32" width="36" height="15" fill="#c40000" stroke="${INK}" stroke-width="2.5"/>`:"");
C["r-conservation#flask"]={p:"Compare the mass of a reaction in an open bottle and in a closed bottle.",
  art:t=>bott(100,0)+bott(260,1)+[0,1,2,3].map(i=>{ const q=(t*.5+i/4)%1; return `<circle cx="${f(100+Math.sin(i*9+q*4)*8)}" cy="${f(140-q*120)}" r="5" fill="#fff" stroke="${INK}" stroke-width="1.5"/><circle cx="${f(260+Math.sin(i*9+q*4)*8)}" cy="${f(140-q*82)}" r="5" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`; }).join("")+box(52,152,96,14,"#aeb8bf")+box(212,152,96,14,"#aeb8bf")+big(100,194,"Open",19)+big(260,194,"Closed",19)};
C["r-conservation#missing"]={p:"Calculate the mass of one substance in a reaction from the masses of the others.",
  art:t=>cards(t,[[16,70,86,60,"4.0 g","#e2f4f8",22],[136,70,86,60,"32.0 g","#e2f4f8",22],[258,70,86,60,"? g","#ffe28a",22]],{gap:.5})+big(119,109,"+",26)+big(240,109,"→",26)};
C["r-conservation#particles"]={p:"Draw the particles before and after a reaction.",
  art:t=>box(20,36,140,128,"#fff")+box(200,36,140,128,"#fff")+[[48,66],[48,132]].map(q=>mol(q[0],q[1],[[0,0,"H",0,12],[21,0,"H",[0,0],12]])).join("")+mol(108,98,[[0,0,"O",0,15],[27,0,"O",[0,0],15]])+`<path d="M166 100H194M186 92L196 100L186 108" fill="none" stroke="${INK}" stroke-width="3"/>`+show(go(t,.9,1.4),big(270,120,"?",54))+big(90,192,"Before",18)+big(270,192,"After",18)};
C["r-conservation#ebal"]={p:"Compare the energy before and after a reaction.",
  art:t=>{ const u=go(t,.6,2); return `<path d="M46 180H314" stroke="${INK}" stroke-width="3"/>`+`<rect x="80" y="${f(180-130)}" width="72" height="130" fill="#2E75D6" stroke="${INK}" stroke-width="2.5"/><rect x="208" y="${f(180-76)}" width="72" height="76" fill="#2E75D6" stroke="${INK}" stroke-width="2.5"/><rect x="208" y="${f(104-54*u)}" width="72" height="${f(54*u)}" fill="${HEAT}" stroke="${INK}" stroke-width="2.5"/>`+big(116,202,"Before",17)+big(244,202,"After",17); }};
C["r-conservation#chg"]={p:"Determine whether an equation conserves charge.",
  art:t=>show(go(t,.2,.7),big(180,86,"Zn + Cu²⁺ → Zn²⁺ + Cu",26))+show(go(t,1.2,1.7),big(100,154,"Total: ?",23)+big(260,154,"Total: ?",23))};
C["r-reactions#count"]=C["r-practice#g-count"]={p:"Count the atoms of each element in a chemical equation.",
  art:t=>show(go(t,.2,.7),big(180,58,"3H₂O",40))+[0,1,2].map(i=>show(go(t,.9+i*.4,1.3+i*.4),water(72+i*108,112,1))).join("")+show(go(t,2.2,2.7),big(180,186,"H: ?     O: ?",24))};
C["r-reactions#parts"]={p:"Identify the parts of a chemical equation.",
  art:t=>show(go(t,.2,.7),big(180,100,"2H₂ + O₂ → 2H₂O",36))+show(go(t,1.1,1.6),`<path d="M36 118V132H190V118" fill="none" stroke="#c40000" stroke-width="3"/>`+big(113,164,"?",28))+show(go(t,1.8,2.3),`<path d="M236 118V132H326V118" fill="none" stroke="#c40000" stroke-width="3"/>`+big(281,164,"?",28))};
C["r-reactions#match"]={p:"Distinguish between coefficients and subscripts.",
  art:t=>box(24,40,140,100,"#fff")+box(196,40,140,100,"#fff")+atom(62,72,17,"O")+atom(124,108,17,"O")+mol(250,90,[[0,0,"O",0,17],[31,0,"O",[0,0],17]])+show(go(t,1,1.5),big(94,178,"2O or O₂?",21)+big(266,178,"2O or O₂?",21))};
C["r-predict-comb#tests"]={p:"Use the products of combustion to determine which elements are in a fuel.",
  art:t=>`<path d="M130 24V104M230 24V104M130 24H230" stroke="${INK}" stroke-width="3" fill="none"/>`+fire(174,152,.42)+`<rect x="160" y="152" width="40" height="46" fill="#fff3df" stroke="${INK}" stroke-width="2.5"/>`+[[142,50],[158,38],[204,40],[218,58],[144,78],[217,84],[182,36]].map((q,i)=>show(go(t,.6+i*.35,1+i*.35),`<circle cx="${q[0]}" cy="${q[1]}" r="5" fill="#4f93c9"/>`)).join("")+show(go(t,2,2.5),big(292,72,"?",44))};
C["r-predict-comb#burn"]={p:"Write and balance equations for combustion reactions.",
  art:t=>show(go(t,.2,.7),big(180,72,"CH₄ + O₂ → ? + ?",32))+fire(170,192,1)};
C["r-predict-rep#srgame"]={p:"Predict whether a single replacement reaction happens.",
  art:t=>cards(t,[[36,20,96,38,"Mg","#fff",20],[36,60,96,38,"Zn","#ffe28a",20],[36,100,96,38,"Pb","#fff",20],[36,140,96,38,"Cu","#ffe28a",20]],{gap:.3})+show(go(t,1.6,2.1),big(244,92,"Zn + CuSO₄",25)+big(244,132,"→ ?",27))};
const ionb=(x,y,r,s,q)=>atom(x,y,r,s)+`<circle cx="${f(x+r*.82)}" cy="${f(y-r*.82)}" r="11" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`+big(x+r*.82,y-r*.82+5,q,15);
C["r-predict-rep#drgame"]={p:"Predict the products of a double replacement reaction.",
  art:t=>{ const u=go(t,.9,2.2); return ionb(82,66,28,"Ag","+")+ionb(278,66,28,"Na","+")+ionb(82+u*196,150,28,"Br","−")+ionb(278-u*196,150,28,"Cl","−"); }};
C["r-predict-rep#build-reaction"]={p:"Write a balanced equation for a double replacement reaction.",
  art:t=>`<path d="M100 40V184H260V40" fill="none" stroke="${INK}" stroke-width="3"/><rect x="101.5" y="78" width="157" height="104.5" fill="#e3f2fb"/>`+Array.from({length:22},(_,i)=>{ const q=Math.min(1,Math.max(0,(t-.5-i*.1)*.5)); return t>.5+i*.1?`<circle cx="${112+(i*41)%138}" cy="${f(92+q*(82-(i%3)*7))}" r="5.5" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`:""; }).join("")};
C["r-predict-sd#predict"]={p:"Predict the products of synthesis and decomposition reactions.",
  art:t=>show(go(t,.3,.8),big(180,82,"Na + Cl₂ → ?",34))+show(go(t,1.3,1.8),big(180,152,"H₂O → ? + ?",34))};
C["r-predict-sd2#predict2"]={p:"Predict the products when oxides, chlorates and carbonates form or break down.",
  art:t=>show(go(t,.3,.8),big(180,92,"CaCO₃ → ? + ?",34))+[-60,0,60].map((x,i)=>fire(172+x,186,.55)).join("")};
C["r-soltable#drgame2"]={p:"Use a solubility table to predict whether a solid forms.",
  art:t=>bins(["Dissolves","Forms a solid"],{fs:19})(t)};
C["r-systems#boundary"]={p:"Determine what can enter or leave open, closed and isolated systems.",
  art:t=>`<path d="M112 66L122 184H222L232 66Z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M115.5 90L122.5 182.5H221.5L228.5 90Z" fill="#b98552"/><path d="M230 90Q270 92 262 124Q256 146 226 148" fill="none" stroke="${INK}" stroke-width="7"/>`+[140,172,204].map((x,i)=>{ const q=(t*.5+i*.3)%1; return `<path d="M${x} ${f(60-q*24)}q8 -8 0 -16q-8 -8 0 -16" fill="none" stroke="#7a868d" stroke-width="3" opacity="${f(1-q)}"/>`; }).join("")};
C["r-systems#classify"]={p:"Classify systems as open, closed or isolated.",
  art:bins(["Open","Closed","Isolated"],{fs:20})};
C["r-systems#flow"]={p:"Determine the direction that energy or matter moves between a system and its surroundings.",
  art:t=>`<rect x="110" y="52" width="140" height="104" fill="#fdecea" stroke="${INK}" stroke-width="2.5" stroke-dasharray="8 6"/>`+big(180,110,"System",22)+show(go(t,.7,1.2),arrow(106,104,0,56,26)+big(52,84,"In?",19))+show(go(t,1.4,1.9),arrow(316,104,0,56,26)+big(290,84,"Out?",19))+big(180,190,"Surroundings",18)};
C["r-systems#sort"]=C["r-systems#sort"]={p:"Classify a reaction as endothermic or exothermic.",
  art:bins(["Endothermic","Exothermic"],{fs:20})};
C["r-types#classify"]={p:"Identify the type of reaction from its equation.",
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
const CALC=(p,e,g,fs)=>({p,art:probs(e,g,fs)});
const FR=(l,a,b)=>math(82,88,l+" =",36)+math(226,64,a,28)+`<path d="M140 76H312" stroke="${INK}" stroke-width="3"/>`+math(226,104,b,28), prob2=(l,a,b,g)=>t=>show(go(t,.2,.7),FR(l,a,b))+g.map((q,i)=>show(go(t,1.1+i*.45,1.5+i*.45),box(18+i*112,148,100,42,"#e2f4f8")+big(68+i*112,175,q,16.5))).join("");

C["sol-solutions#ssg"]={p:"Identify the solute and the solvent in a solution.",
  art:t=>beak(100,34,160,150,.75,spots(108,80,144,96,9,"#ffb000",t,8))+show(go(t,1,1.5),big(310,110,"?",40))};
C["sol-solutions#zm"]={p:"Test mixtures and classify each one as a solution, a colloid or a suspension.",
  art:t=>`<path d="M20 98H78V122H20Z" fill="#7a868d" stroke="${INK}" stroke-width="2.5"/><path d="M78 88H92V132H78Z" fill="#7a868d" stroke="${INK}" stroke-width="2.5"/>`+show(go(t,.6,1.1),`<path d="M93 96L336 82V138L93 124Z" fill="#ffe28a" opacity=".75"/>`)+beak(148,50,110,130,.85,"","rgba(203,230,248,.7)")+show(go(t,1.2,1.7),big(180,24,"Can you see the beam?",18))};
C["sol-solutions#mixg"]={p:"Classify a mixture as a solution, a colloid or a suspension.",
  art:bins(["Solution","Colloid","Suspension"],{fs:17})};
C["sol-dissolve#particles"]={p:"Draw water molecules around dissolved ions.",
  art:t=>ionC(180,108,30,"Cl","−")+[[78,108],[282,108]].map((q,i)=>`<g transform="rotate(${f(t*60*(i?-1:1))} ${q[0]} ${q[1]})">${water(q[0],q[1]-6,1)}</g>`).join("")};
C["sol-dissolve#tw"]={p:"Compare how an ionic substance and a molecular substance dissolve.",
  art:t=>beak(24,44,140,130,.8)+beak(196,44,140,130,.8)+show(go(t,.4,.9),ionC(66,128,16,"Na","+")+ionC(120,106,19,"Cl","−"))+show(go(t,1,1.5),`<path d="M246 108L266 96L286 108V130L266 142L246 130Z" fill="#fff" stroke="${INK}" stroke-width="3"/>`)+big(94,200,"Salt",19)+big(266,200,"Sugar",19)};
C["sol-dissolve#bk"]={p:"Choose the picture that shows a dissolved substance correctly.",
  art:t=>[0,1].map(i=>show(go(t,.3+i*.6,.8+i*.6),beak(30+i*160,40,140,130,.85,i?ionC(224,92,16,"Ca","2+")+ionC(290,118,19,"Cl","−")+ionC(232,146,19,"Cl","−"):atom(66,120,19,"Cl")+atom(134,120,19,"Cl")+atom(100,120,17,"Ca")))).join("")+show(go(t,1.6,2.1),big(180,202,"Which one is CaCl₂(aq)?",19))};
C["sol-factors#lk"]={p:"Determine which solutes dissolve in polar and in nonpolar solvents.",
  art:C["b-imfprops#dissolve"].art};
C["sol-factors#ts"]={p:"Determine how temperature affects the amount of a solid that dissolves.",
  art:t=>{ const u=go(t,.8,2.6); return beak(70,46,130,134,.85,spots(80,74,110,60,3+Math.round(u*7),"#7048e8",t,6)+solid(92,170,Math.max(1,Math.round(6-u*4)),1,16,7,"#7048e8",t,.3))+thermo(276,34,106,.2+u*.6); }};
C["sol-factors#gs"]={p:"Determine how pressure and temperature affect the amount of a gas that dissolves.",
  art:t=>{ const h=30+go(t,1,2.6)*34; return `<rect x="106" y="110" width="148" height="74" fill="#cbe6f8"/>`+gas(108,h+10,144,96-h,5,t,{r:6})+[0,1,2,3,4].map(i=>t>1+i*.35||i<2?`<circle cx="${f(126+i*27+Math.sin(t+i)*4)}" cy="${140+(i%2)*22}" r="6" fill="#2E75D6" stroke="${INK}" stroke-width="1.5"/>`:"").join("")+`<path d="M104 22V186H256V22" fill="none" stroke="${INK}" stroke-width="3"/><rect x="106" y="${f(h-4)}" width="148" height="12" fill="#7a868d" stroke="${INK}" stroke-width="2"/><path d="M180 ${f(h-4)}V6" stroke="${INK}" stroke-width="5"/>`; }};
C["sol-factors#dw"]={p:"Observe what happens to dissolved carbon dioxide when deep water moves to the surface.",
  art:t=>{ const u=go(t,.8,3), y=158-u*104; return `<rect x="60" y="34" width="240" height="160" fill="#4f93c9"/><path d="M60 34H300" stroke="${INK}" stroke-width="2.5"/><rect x="150" y="${f(y-22)}" width="60" height="48" rx="6" fill="#e3f2fb" stroke="${INK}" stroke-width="2.5"/>`+[0,1,2,3,4,5].map(i=>i/6<u?`<circle cx="${161+(i%3)*18}" cy="${f(y-10+Math.floor(i/3)*20)}" r="${f(2.5+u*4)}" fill="#fff" stroke="${INK}" stroke-width="1.3"/>`:"").join("")+big(180,24,"Surface",16); }};
C["sol-rate#race"]={p:"Determine what makes a solid dissolve faster.",
  art:t=>{ const u=Math.min(1,t/4), s=30*(1-u*.35), g=[0,1,2,3,4,5,6,7,8]; return beak(34,60,110,120,.8,`<rect x="${f(89-s/2)}" y="${f(178-s)}" width="${f(s)}" height="${f(s)}" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`)+beak(164,60,110,120,.8,g.map(i=>{ const q=9*Math.max(0,1-u*1.3); return q>1?`<rect x="${f(174+i*10)}" y="${f(178-q)}" width="${f(q)}" height="${f(q)}" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`:""; }).join(""))+watch(318,112,t)+big(89,202,"Cube",17)+big(219,202,"Crystals",17); }};
C["sol-rules#sg"]=C["sol-practice#a3"]={p:"Use the Reference Tables to determine whether an ionic compound dissolves in water.",
  art:bins(["Soluble","Not soluble"],{fs:21})};
C["sol-srules#sr"]={p:"Use the solubility rules to determine whether a compound dissolves in water.",
  art:bins(["Soluble","Insoluble"],{fs:21})};
C["sol-saturation#ss"]={p:"Make a supersaturated solution, and observe what happens when a crystal is added.",
  art:t=>{ const u=go(t,1.2,3.4); return beak(100,40,160,144,.8,`<circle cx="180" cy="128" r="${f(u*84)}" fill="#fff" opacity=".85" clip-path="inset(0)"/>`.replace(/<circle.*$/,"")+Array.from({length:Math.round(u*26)},(_,i)=>{ const a=i*2.4, r=Math.sqrt(i)*13; const x=180+Math.cos(a)*r, y=126+Math.sin(a)*r*.75; return `<path d="M${f(x-7)} ${f(y)}L${f(x)} ${f(y-7)}L${f(x+7)} ${f(y)}L${f(x)} ${f(y+7)}Z" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`; }).join(""))+(u<.02?`<path d="M173 ${f(20+t*70)}l7 -7l7 7l-7 7Z" fill="#fff" stroke="${INK}" stroke-width="2"/>`:""); }};
const SAT={p:"Classify a solution as unsaturated, saturated or supersaturated.",
  art:t=>[2,6,6].map((n,i)=>show(go(t,.3+i*.5,.8+i*.5),beak(18+i*116,44,92,116,.8,spots(24+i*116,72,80,56,[3,8,14][i],"#7048e8",t,5)+(i===1?solid(34+i*116,150,4,1,16,6,"#7048e8",t,.3):"")))).join("")+show(go(t,1.9,2.4),big(180,196,"Which one is it?",20))};
C["sol-saturation#satg"]=C["sol-practice#a2"]=SAT;
C["sol-curves#cg"]=C["sol-practice#a1"]={p:"Use solubility curves to answer questions about solutions.",
  art:t=>{ const u=go(t,.7,1.7), v=go(t,1.9,2.8), y=150-Math.pow(.62,1.8)*110; return XY("Temperature","Solubility")+scurve(1,"#2E75D6")+scurve(.42,"#c40000")+`<path d="M219.7 172V${f(172-(172-y)*u)}" stroke="#E8590C" stroke-width="3" stroke-dasharray="7 5"/>`+(v>0?`<path d="M219.7 ${f(y)}H${f(219.7-163.7*v)}" stroke="#E8590C" stroke-width="3" stroke-dasharray="7 5"/>`:""); }};
C["sol-curves#sl"]={p:"Match a point on a solubility curve to the solution that it represents.",
  art:t=>{ const u=.5+.36*Math.sin(t*1.1); return XY("Temperature","Solubility")+scurve(1,"#2E75D6")+`<circle cx="190" cy="${f(40+u*110)}" r="9" fill="#E8590C" stroke="${INK}" stroke-width="2"/>`; }};
C["sol-molarity#mg"]=CALC("Use n = MV to solve problems about molarity.","n = MV",["2.0 M","0.50 L","n = ?"]);
C["sol-dilution#dlab"]={p:"Dilute a solution, and determine what happens to its concentration.",
  art:t=>show(go(t,.2,.7),beak(40,98,96,86,.86,spots(46,114,84,64,8,"#7048e8",t,6),"#cdbdf0"))+arrow2(158,130,196)+show(go(t,1.2,1.7),beak(214,38,112,146,.9,spots(220,62,100,114,8,"#7048e8",t,6),"#ece5fa"))};
C["sol-dilution#dgame"]=CALC("Use M₁V₁ = M₂V₂ to solve dilution problems.","M"+sb("1")+"V"+sb("1")+" = M"+sb("2")+"V"+sb("2"),["6.0 M","0.10 M","? mL"]);
C["sol-ppm#pzoom"]={p:"Compare the size of one part per million with the whole.",
  art:t=>{ const u=(t*.5)%1; return Array.from({length:100},(_,i)=>`<rect x="${100+(i%10)*16}" y="${26+Math.floor(i/10)*16}" width="16" height="16" fill="${i===47?"#E8590C":"#e2f4f8"}" stroke="#7a868d" stroke-width="1"/>`).join("")+`<rect x="${f(212-u*0-u*8)}" y="${f(90-u*8)}" width="${f(16+u*16)}" height="${f(16+u*16)}" fill="none" stroke="#c40000" stroke-width="3.5"/>`; }};
const pctf=k=>t=>show(go(t,.2,.7),big(180,46,"mass of solute",20)+`<path d="M92 58H268" stroke="${INK}" stroke-width="3"/>`+big(180,82,"mass of solution",20)+big(180,122,k,21))+show(go(t,1.2,1.7),big(180,180,"= ?",32));
C["sol-ppm#pg"]={p:"Calculate very small concentrations in parts per million.",art:pctf("× 1,000,000")};
C["sol-percent#ht"]={p:"Observe what happens to the mass and the volume of a liquid when its temperature changes."};
C["sol-percent#pcg"]={p:"Calculate the percent concentration of a solution.",art:pctf("× 100")};
C["sol-molality#mlg"]={p:"Use the molality equation to solve problems.",art:prob2("m","mol solute","kg solvent",["0.50 mol","2.0 kg","m = ?"])};
C["sol-fpbp#fpg"]=CALC("Calculate the change in freezing point or boiling point caused by a solute.","ΔT = iKm",["i = 2","m = 1.0","ΔT = ?"]);
C["sol-colligative#cl"]={p:"Determine how a dissolved solute changes the freezing point and boiling point of water.",
  art:t=>[0,1].map(i=>show(go(t,.3+i*.6,.8+i*.6),beak(30+i*168,44,132,130,.82,i?spots(204,80,120,86,8,"#7048e8",t,6):"")+big(96+i*168,200,["Pure water","Solution"][i],18))).join("")};
C["sol-colligative#ig"]={p:"Count the particles that a solute forms in water.",
  art:t=>cards(t,[[24,34,140,48,"NaCl","#e2f4f8",22],[24,92,140,48,"CaCl₂","#e2f4f8",22],[24,150,140,48,"C₆H₁₂O₆","#e2f4f8",22]],{gap:.4})+[66,124,182].map((y,i)=>show(go(t,.8+i*.4,1.2+i*.4),big(256,y,"? particles",21))).join("")};
C["sol-colligative#fc"]=C["sol-practice#a5"]={p:"Determine which solution has the lowest freezing point.",
  art:t=>[3,6,9].map((n,i)=>show(go(t,.3+i*.5,.8+i*.5),beak(18+i*116,44,92,116,.8,spots(24+i*116,72,80,84,n,"#2E75D6",t,6)))).join("")+show(go(t,1.9,2.4),big(180,196,"Which one freezes last?",20))};
C["sol-practice#a4"]={p:"Solve problems about molarity, ppm, percent and other concentrations.",
  art:t=>cards(t,[[36,30,132,52,"M","#e2f4f8",22],[192,30,132,52,"ppm","#e2f4f8",22],[36,110,132,52,"%","#e2f4f8",22],[192,110,132,52,"m","#e2f4f8",22]],{gap:.4})};
const arrow2=(x,y,X)=>`<path d="M${x} ${y}H${X}M${X-11} ${y-9}L${X} ${y}L${X-11} ${y+9}" fill="none" stroke="${INK}" stroke-width="3"/>`;

C["k-anatomy#sg"]={p:"Observe two molecules during a collision that forms new products.",
  art:t=>{ const g=40*(1-go(t,.5,2)); return mol(118-g,104,[[0,0,"N",0,24],[-34,-28,"O",[0,0],21],[40,14,"O",[0,0],21]])+mol(224+g,122,[[0,0,"C",0,22],[42,10,"O",[0,0],21]]); }};
C["k-anatomy#od"]={p:"Order the stages of a reaction.",
  art:t=>[0,1,2].map(i=>show(go(t,.3+i*.5,.8+i*.5),box(16+i*114,54,100,92,"#fff")+big(66+i*114,114,["2?","1?","3?"][i],32))).join("")};
C["k-mechpe#pd"]={p:"Draw a potential energy diagram for a reaction with two steps.",
  art:t=>PEA+pe2(go(t,.5,3))};
C["k-catalyst#pd"]=Object.assign({},C["k-mechpe#pd"],{p:"Add the path with a catalyst to a potential energy diagram.",art:t=>PEA+pec(104,38,150)+show(go(t,1.4,1.9),big(292,60,"Catalyst?",17))});
C["k-catalyst#sf"]={p:"Determine how a platinum surface speeds up a reaction.",
  art:t=>{ const u=go(t,.5,1.8); return [0,1,2,3,4,5,6].map(i=>atom(48+i*44,176,22,"Pt")).join("")+mol(104,40+u*62,[[0,24,"C",0,18],[0,-8,"O",[0,24],18]])+mol(216,60+u*14,[[0,0,"O",0,18],[36,0,"O",[0,0],18]]); }};
C["k-catalyst#ez"]={p:"Explain why an enzyme works on only one kind of molecule.",
  art:t=>{ const u=go(t,.7,2); return `<path d="M96 96Q92 190 180 190T264 96H216V122H200V104H160V122H144V96Z" fill="#cfe9b8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M147 ${f(28+u*66)}H213V${f(52+u*66)}H197V${f(34+u*66)}H163V${f(52+u*66)}H147Z" fill="#ffb000" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`; }};
C["k-collision#or"]=C["k-practice#a4"]={p:"Determine the conditions needed for a collision to form products.",
  art:t=>{ const u=(t*.55)%1, a=t*22; return ball2(38+u*96,108,18,"#00B050","C",19)+`<g transform="rotate(${f(a%360)} 256 108)"><path d="M234 108H278" stroke="${INK}" stroke-width="6"/>${ball2(232,108,21,"#2E75D6","")}${ball2(280,108,21,"#E00000","")}</g>`; }};
C["k-collision#coll2"]={p:"Predict whether a collision will form a product.",
  art:t=>ball2(76,96,21,"#2E75D6","A",20)+arrow2(106,96,152)+`<path d="M196 96H246" stroke="${INK}" stroke-width="6"/>`+ball2(190,96,21,"#E00000","B",20)+ball2(250,96,21,"#00B050","C",20)+show(go(t,1,1.5),big(180,172,"Effective or not?",22))};
C["k-complex#hill"]={p:"Determine what can happen to an activated complex.",
  art:t=>{ const u=.5-.36*Math.cos(t*.9), q=u, s=q<.2?120:q>.8?152:q<.5?120+(44-120)*(1-Math.cos((q-.2)/.3*Math.PI))/2:44+(152-44)*(1-Math.cos((q-.5)/.3*Math.PI))/2; return PEA+pec(120,44,152)+`<circle cx="${f(62+q*262)}" cy="${f(s-9)}" r="9" fill="#E00000" stroke="${INK}" stroke-width="2"/>`; }};
const RATE=(p,a,b)=>({p,art:t=>show(go(t,.2,.7),box(20,40,122,122,"#f3f9fd")+a(t))+show(go(t,.9,1.4),box(156,40,122,122,"#f3f9fd")+b(t))+watch(320,108,t)});
const two=["#2E75D6","#E00000"], gb=(x,n,v)=>t=>gas(x+1,41,120,120,n,t,{v,r:7,c:two});
C["k-factors#nat"]=RATE("Compare how quickly ions and molecules react.",t=>ionC(52,82,16,"Ag","+")+ionC(104,128,18,"Cl","−"),t=>mol(180,84,[[0,0,"H",0,14],[25,0,"H",[0,0],14]])+mol(214,130,[[0,0,"O",0,16],[30,0,"O",[0,0],16]]));
C["k-factors#conc"]=RATE("Determine how the concentration of the reactants affects the rate of a reaction.",gb(20,4,.6),gb(156,11,.6));
C["k-factors#surf"]=RATE("Determine how the surface area of a solid affects the rate of a reaction.",t=>solid(52,72,4,4,19,9,"#E00000",t,.3),t=>[[182,66],[240,70],[186,124],[238,126]].map(q=>solid(q[0]-9,q[1]-4,2,2,19,9,"#E00000",t,.3)).join(""));
C["k-factors#temp"]=RATE("Determine how temperature affects the rate of a reaction.",gb(20,6,.3),gb(156,6,1.3));
C["k-factors#pres"]=RATE("Determine how pressure affects the rate of a reaction between gases.",gb(20,8,.6),t=>spots(162,100,110,56,8,two,t,7)+`<rect x="157" y="82" width="120" height="12" fill="#7a868d" stroke="${INK}" stroke-width="2"/><path d="M217 82V42" stroke="${INK}" stroke-width="5"/>`);
C["k-factors#cat"]=RATE("Determine how a catalyst affects the rate of a reaction.",gb(20,6,.6),t=>gas(157,41,120,86,6,t,{v:.6,r:7,c:two})+`<rect x="158" y="142" width="118" height="19" fill="#ffd200" stroke="${INK}" stroke-width="2"/>`);
C["k-factors#edist"]={p:"Observe how temperature changes the number of collisions that have enough energy.",
  art:t=>{ const L=k=>{ let d=""; for(let i=0;i<=50;i++){ const x=i/50*5; d+=(i?"L":"M")+f(58+i*5.2)+" "+f(170-245*Math.sqrt(x)*Math.exp(-x/k)/Math.pow(k,1.5)*.62); } return d; }; return XY("Energy","Collisions")+`<path d="${L(.8)}" fill="none" stroke="#2E75D6" stroke-width="3.5"/><path d="${L(1.25)}" fill="none" stroke="#c40000" stroke-width="3.5"/><path d="M236 40V172" stroke="${INK}" stroke-width="2.5" stroke-dasharray="7 5"/>`+big(262,58,"Eₐ",20); }};
C["k-factors#food"]={p:"Design an experiment to determine what affects how quickly a cut apple turns brown.",
  art:t=>{ const u=go(t,.6,3.4), k=(a,b)=>Math.round(a+(b-a)*u); return [0,1].map(i=>{ const c=i?`rgb(${k(255,190)},${k(246,140)},${k(214,86)})`:"#fff6d6", x=100+i*160; return `<path d="M${x-54} 84Q${x} 60 ${x+54} 84Q${x+50} 160 ${x} 164Q${x-50} 160 ${x-54} 84Z" fill="${c}" stroke="#c40000" stroke-width="6" stroke-linejoin="round"/><path d="M${x-7} 112q7 -14 0 18M${x+9} 112q-7 -14 0 18" stroke="${INK}" stroke-width="3" fill="none"/>`; }).join("")+show(go(t,1.8,2.3),big(180,204,"What slows it down?",19)); }};
C["k-factors#race"]=C["k-practice#a2"]={p:"Predict which of two reactions will finish first.",
  art:t=>[0,1].map(i=>box(26+i*164,36,144,112,"#f3f9fd")+gas(27+i*164,37,142,110,i?11:5,t,{v:.7,r:7,c:two})+big(98+i*164,178,"AB"[i],24)).join("")};
C["k-ratestep#pd"]=Object.assign({},C["k-mechpe#pd"],{p:"Draw a potential energy diagram that shows the rate-determining step."});
C["k-mechanism#ca"]={p:"Observe a catalyst as it is used up and formed again."};
C["k-mechanism#fo"]={p:"Observe a substance that forms and is used up during a reaction."};
C["k-evidence#tm"]={p:"Determine which of two mechanisms agrees with the results of an experiment.",
  art:t=>{ const q=8*Math.sin(t*1.3), no2=(x,y)=>mol(x,y,[[0,0,"N",0,12],[-30,15,"O",[0,0],12],[30,15,"O",[0,0],12]]); return box(20,40,122,122,"#f3f9fd")+no2(80,68+q*.6)+mol(64,140-q*.6,[[0,0,"C",0,12],[34,0,"O",[0,0],12]])+box(156,40,122,122,"#f3f9fd")+no2(216,62+q*.6)+no2(216,126-q*.6)+show(go(t,.9,1.4),big(318,116,"?",44)); }};
C["k-mechanism#ad"]={p:"Add the steps of a mechanism to determine the overall reaction.",
  art:t=>show(go(t,.2,.7),big(180,56,"A + A → B + C",25)+big(180,98,"C + D → A + E",25)+`<path d="M84 116H276" stroke="${INK}" stroke-width="3"/>`)+show(go(t,1.4,1.9),`<path d="M252 66L276 38M88 108L112 80" stroke="#c40000" stroke-width="4"/>`+big(180,154,"?",32))};
C["k-mechpe#pa"]={p:"Match each part of a two-step energy diagram to the bonds that are breaking and forming.",
  art:t=>{ const u=.5-.5*Math.cos(t*.7); return PEA+pe2(1)+`<path d="M${f(62+u*262)} 30V172" stroke="#E8590C" stroke-width="3" stroke-dasharray="7 5"/>`; }};
C["k-ratestep#rl"]={p:"Determine which step controls the rate of a reaction.",
  art:t=>["A","I","B"].map((w,i)=>ball2(64+i*116,96,28,["#2E75D6","#7030A0","#E00000"][i],w,26)).join("")+arrow2(102,96,142)+arrow2(218,96,258)+show(go(t,1,1.5),big(122,160,"Fast?",20)+big(238,160,"Slow?",20))};
C["k-pe#pe1"]={p:"Identify what each part of a potential energy diagram represents.",
  art:t=>PEA+pec(120,44,152)+show(go(t,.8,1.3),thin(193,50,-90,70,UPE)+big(212,104,"?",24))+show(go(t,1.6,2.1),thin(296,146,90,26,DNE)+big(316,140,"?",24))};
C["k-pe#pe2"]={p:"Compare a potential energy diagram with the motion of the molecules.",
  art:t=>PEA+pec(120,44,152,go(t,.4,3.4))};
C["k-pe#pe3"]=C["k-practice#a3"]={p:"Match each description to a part of a potential energy diagram.",
  art:t=>PEA+pec(120,44,152)+show(go(t,.8,1.3),big(98,142,"1",20)+big(193,38,"2",20)+big(298,140,"3",20))};
C["k-practice#a3"]=Object.assign({},C["k-pe#pe3"],{p:"Read values from a potential energy diagram."});
C["k-pe#pe4"]={p:"Draw and label a potential energy diagram.",
  art:t=>PEA+pec(104,44,150,go(t,.5,2.6))+show(go(t,2.8,3.3),big(92,94,"?",20)+big(193,38,"?",20)+big(300,142,"?",20))};
C["k-practice#a1"]={p:"Determine how a change affects the rate of a reaction.",
  art:bins(["Faster","Slower","No change"],{fs:17.5})};
const ORD=[["Zero",()=>.5],["First",u=>u*.62],["Second",u=>u*u*.62]];
C["k-ratelaw#kog"]={p:"Compare how the rate changes for reactions of different orders.",
  art:t=>ORD.map((q,i)=>show(go(t,.3+i*.5,.8+i*.5),`<path d="M${22+i*114} 46V148H${120+i*114}" fill="none" stroke="${INK}" stroke-width="2.5"/><path d="${Array.from({length:21},(_,k)=>(k?"L":"M")+f(22+i*114+k*4.4)+" "+f(148-q[1](k/20)*130)).join("")}" fill="none" stroke="#2E75D6" stroke-width="3.5"/>`+big(70+i*114,178,q[0],18))).join("")};
C["k-ratelaw#rll"]={p:"Use rate data to determine the rate law of an unknown reaction.",
  art:t=>show(go(t,.2,.7),math(180,100,"rate = k[A]<tspan dy=\"-.5em\" font-size=\"62%\">?</tspan><tspan dy=\".31em\">[B]</tspan><tspan dy=\"-.5em\" font-size=\"62%\">?</tspan>",40))};
C["k-ratelaw#og"]={p:"Use a table of data to determine the order of a reactant.",
  art:t=>[["[X]","[Y]","Rate"],["0.10","0.10","2.0"],["0.20","0.10","8.0"],["0.10","0.20","4.0"]].map((r,i)=>show(go(t,.2+i*.4,.6+i*.4),r.map((c,j)=>box(39+j*94,20+i*44,94,44,i?"#fff":"#e2f4f8")+big(86+j*94,49+i*44,c,19)).join(""))).join("")};
const dec=(u=1)=>{ let d=""; for(let i=0;i<=60*u;i++) d+=(i?"L":"M")+f(60+i*4.3)+" "+f(168-132*Math.exp(-i/22)); return `<path d="${d}" fill="none" stroke="#2E75D6" stroke-width="3.5"/>`; };
C["k-rates#slow"]={p:"Determine how the rate changes as the reactants are used up.",
  art:t=>XY("Time","[A]")+dec(go(t,.4,3.4))};
C["k-rates#rr"]={p:"Use a balanced equation to compare the rates of different substances.",
  art:eqb("2N₂O₅ → 4NO₂ + O₂","Rate of NO₂ = ?")};
C["k-rates#rg"]={p:"Use a graph to determine the average rate and the instantaneous rate.",
  art:t=>XY("Time","[A]")+dec()+show(go(t,.6,1.1),`<path d="M80 50L240 160" stroke="#c40000" stroke-width="3"/>`.replace("M80 50L240 160",`M${f(60+6*4.3)} ${f(168-132*Math.exp(-6/22))}L${f(60+44*4.3)} ${f(168-132*Math.exp(-2))}`))+show(go(t,1.6,2.1),(()=>{ const i=20, x=60+i*4.3, y=168-132*Math.exp(-i/22), m=132*Math.exp(-i/22)/22/4.3; return `<path d="M${f(x-52)} ${f(y-52*m)}L${f(x+52)} ${f(y+52*m)}" stroke="#E8590C" stroke-width="3"/><circle cx="${f(x)}" cy="${f(y)}" r="6" fill="#E8590C" stroke="${INK}" stroke-width="1.5"/>`; })())};

const pairs=(t,l,r,cl,cr)=>`<path d="M180 30V190" stroke="#7a868d" stroke-width="0"/>`+gas(29,37,302,130,l+r,t,{v:.6,r:9,c:[...Array(l).fill(cl),...Array(r).fill(cr)]});
const revA=(x,y,w=62)=>`<path d="M${x} ${y-6}H${x+w}L${x+w-12} ${y-16}M${x+w} ${y+6}H${x}L${x+12} ${y+16}" fill="none" stroke="${INK}" stroke-width="3.5"/>`;
const rates=(t,o={})=>{ let a="",b=""; const N=Math.round(60*Math.min(1,t/3.2)); for(let i=0;i<=N;i++){ const e=Math.exp(-i/13); a+=(i?"L":"M")+f(60+i*4.3)+" "+f(104-66*e); b+=(i?"L":"M")+f(60+i*4.3)+" "+f((o.gap?122:104)+(o.gap?44:62)*e); } return `<path d="${a}" fill="none" stroke="#2E75D6" stroke-width="3.5"/><path d="${b}" fill="none" stroke="#c40000" stroke-width="3.5"/>`; };
C["e-chemeq#re"]={p:"Observe a reaction reaching equilibrium in a closed container.",
  art:t=>XY("Time","Rate")+rates(t)};
C["e-chemeq#ec"]=C["e-practice#a1"]={p:"Use a graph to determine whether a reaction is at equilibrium.",
  art:t=>XY("Time","Concentration")+rates(t,{gap:1})+show(go(t,2,2.5),`<path d="M190 30V172" stroke="${INK}" stroke-width="2.5" stroke-dasharray="7 5"/>`+big(206,44,"?",24))};
C["e-types#pe"]={p:"Compare the rates of vaporization and condensation in a closed container.",
  art:t=>beak(100,40,160,144,.42,"","#cbe6f8")+`<rect x="92" y="28" width="176" height="13" fill="#7a868d" stroke="${INK}" stroke-width="2"/>`+gas(103,42,154,78,5,t,{r:6,v:.5,c:["#E00000"]})};
C["e-types#se"]={p:"Compare the rates of dissolving and crystallizing as a solution becomes saturated.",
  art:t=>beak(90,40,180,144,.82,spots(98,72,164,70,6,["#82C5FF","#FF8BBB"],t,8)+Array.from({length:16},(_,i)=>`<circle cx="${124+(i%8)*16}" cy="${156+Math.floor(i/8)*16}" r="8" fill="${(i+Math.floor(i/8))%2?"#82C5FF":"#FF8BBB"}" stroke="${INK}" stroke-width="1.5"/>`).join(""))};
C["e-ice#strat"]={p:"Choose the best way to start an equilibrium problem.",
  art:t=>cards(t,[[40,24,280,46,"Solve for K","#e2f4f8",19],[40,84,280,46,"Use an ICE table","#e2f4f8",19],[40,144,280,46,"Compare Q and K","#e2f4f8",19]],{gap:.5})};
const ICE=t=>["I","C","E"].map((r,i)=>show(go(t,.2+i*.45,.6+i*.45),box(48,34+i*50,48,50,"#e2f4f8")+big(72,67+i*50,r,24)+[0,1,2].map(j=>box(96+j*72,34+i*50,72,50,"#fff")+big(132+j*72,66+i*50,[["0.40","0.30","0"],["−x","−x","+2x"],["?","?","?"]][i][j],20)).join(""))).join("");
C["e-ice#ice"]={p:"Set up an ICE table and use it to solve an equilibrium problem.",art:ICE};
C["e-ice#build-ice"]={p:"Complete an ICE table.",art:ICE};
C["e-keq#kx"]={p:"Write the equilibrium expression for a reaction.",
  art:t=>show(go(t,.2,.7),FR("K","[products]","[reactants]"))+show(go(t,1.3,1.8),big(180,176,"What is left out?",21))};
C["e-keq#qk"]={p:"Compare Q with K<sub>eq</sub> to predict which way a reaction will shift.",
  art:t=>{ const u=go(t,1,3); return `<path d="M40 130H320" stroke="${INK}" stroke-width="4"/><path d="M220 100V160" stroke="#c40000" stroke-width="5"/>`+big(220,190,"K",24)+`<circle cx="${f(90+u*70)}" cy="130" r="13" fill="#2E75D6" stroke="${INK}" stroke-width="2.5"/>`+big(90+u*70,104,"Q",24); }};
C["e-ksp#fc"]={p:"Determine which calculation gives the same value for every saturated solution of one compound.",
  art:t=>[0,1,2].map(i=>show(go(t,.3+i*.5,.8+i*.5),beak(18+i*116,44,92,116,.8,spots(24+i*116,72,80,56,[4,6,8][i],["#003602","#FFD4E3"],t,7)+solid(30+i*116,152,4,1,16,6,"#ffd200",t,.2)))).join("")+show(go(t,2,2.5),big(180,196,"What stays the same?",20))};
C["e-ksp#eb"]={p:"Write the dissolving equation and the Ksp expression for a compound.",
  art:eqb("PbI₂(s) ⇌ Pb²⁺ + 2I⁻","Ksp = ?",{fs:29,fs2:30})};
C["e-ksp#cs"]={p:"Determine which of two compounds is more soluble.",
  art:t=>cards(t,[[28,44,144,86,"Ksp = 10⁻¹⁰","#e2f4f8",20],[188,44,144,86,"Ksp = 10⁻¹²","#e2f4f8",20]],{gap:.6})+show(go(t,1.7,2.2),big(180,178,"Can you compare them?",20))};
C["e-ksp#kc"]=CALC("Solve problems with Ksp one step at a time.","K"+sb("sp")+" = [A][B]",["[A] = ?","[B] = ?","Ksp = ?"]);
C["e-ksp#mp"]={p:"Predict whether a solid forms when two solutions are mixed.",
  art:t=>beak(24,46,92,96,.7,spots(30,78,80,56,4,"#E5C169",t,7))+beak(244,46,92,96,.7,spots(250,78,80,56,4,"#FF8BBB",t,7))+show(go(t,1,1.5),big(180,108,"Solid?",24))+big(180,190,"Q or Ksp: which is larger?",19)};
C["e-ksp#cc"]={p:"Calculate how much of a solid dissolves when one of its ions is already in the solution.",
  art:t=>[0,1].map(i=>show(go(t,.3+i*.6,.8+i*.6),beak(30+i*168,44,132,130,.82,i?spots(204,80,120,80,8,"#FF8BBB",t,8):spots(36,80,120,80,2,["#E5C169","#FF8BBB"],t,8))+big(96+i*168,200,["Pure water","Salt water"][i],18))).join("")};
const SHIFT=(p,tag)=>({p,art:t=>{ const u=go(t,1.2,2.4); return big(82,110,"2NO₂",32)+revA(146,102)+big(278,110,"N₂O₄",32)+show(u,big(180,44,tag,22))+show(go(t,2.4,2.9),big(180,176,"Which way?",22)); }});
C["e-lechat#s1"]=SHIFT("Determine which way an equilibrium shifts when more of a substance is added.","Add NO₂");
C["e-lechat#s2"]=SHIFT("Determine which way an equilibrium shifts when a substance is removed.","Remove N₂O₄");
C["e-lechat#s3"]=SHIFT("Determine which way an equilibrium shifts when the temperature changes.","Heat it or cool it");
C["e-lechat#s4"]=SHIFT("Determine which way a gas equilibrium shifts when the pressure changes.","Raise the pressure");
C["e-lechat#s5"]=SHIFT("Determine whether a catalyst shifts an equilibrium.","Add a catalyst");
C["e-lechat#ci"]=C["e-practice#a4"]={p:"Determine how adding an ion that is already in the solution affects a dissolving equilibrium.",
  art:t=>{ const u=go(t,1.4,3); return beak(90,40,180,144,.82,spots(98,74,164,60,7,["#003602","#FFD4E3","#FFD4E3"],t,8)+solid(118,170,Math.round(5+u*3),1,18,8,"#ffd200",t,.2)+(u>.3?solid(136,154,Math.round(u*5),1,18,8,"#ffd200",t,.2):"")); }};
C["e-lechat#hp"]=C["e-practice#a5"]={p:"Choose the best temperature and pressure for making ammonia.",
  art:t=>show(go(t,.2,.7),big(180,66,"N₂ + 3H₂ ⇌ 2NH₃",30))+["Yield","Rate","Cost"].map((w,i)=>{ const h=[.75,.45,.6][i]*70*go(t,.8+i*.3,1.6+i*.3)+4*Math.sin(t*1.5+i*2); return `<rect x="${64+i*92}" y="${f(180-h)}" width="48" height="${f(Math.max(1,h))}" fill="${["#2E75D6","#c40000","#00843C"][i]}" stroke="${INK}" stroke-width="2"/>`+big(88+i*92,204,w,17); }).join("")};
C["e-lechat#hb"]={p:"Observe how changing the conditions affects the molecules in the ammonia equilibrium.",
  art:t=>box(60,26,240,150,"#f3f9fd")+mol(100,66,[[0,0,"N",0,16],[30,0,"N",[0,0],16]])+[[196,58],[96,136],[236,148]].map(q=>mol(q[0],q[1],[[0,0,"H",0,12],[21,0,"H",[0,0],12]])).join("")+mol(252,92,[[0,0,"N",0,17],[-24,14,"H",[0,0],11],[24,14,"H",[0,0],11],[0,-26,"H",[0,0],11]])+big(180,200,"Which way will it shift?",18)};
C["e-lechat#sg"]=C["e-practice#a2"]={p:"Predict how an equilibrium shifts when it is disturbed.",
  art:t=>show(go(t,.2,.7),big(76,108,"A + B",32)+revA(150,99)+big(280,108,"C",32))+show(go(t,1.2,1.7),big(120,176,"Left?",22)+big(240,176,"Right?",22))};
C["e-practice#a3"]=Object.assign(SHIFT("Predict and test how an equilibrium responds to each kind of stress.","Choose a stress"),{});
C["e-soleq#tr"]={p:"Determine whether a saturated solution is still dissolving at equilibrium.",
  art:t=>{ const u=go(t,1,3.4); return beak(70,48,150,136,.82,solid(92,168,7,1,18,8,"#ffd200",t,.2)+[0,1,2].map(i=>`<circle cx="${100+i*42}" cy="${f(160-u*(30+i*20))}" r="8" fill="#ffd200" stroke="#7300C3" stroke-width="3.5"/>`).join(""))+box(256,84,80,58,"#dfe5e9")+`<rect x="266" y="94" width="60" height="26" fill="#16323a"/>`+`<text x="296" y="113" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-weight="700" font-size="16" fill="#9df0c2">?</text>`+big(296,166,"Detector",16); }};
C["e-soleq#eb"]={p:"Write the equation for an ionic solid dissolving in water.",
  art:eqb("BaSO₄(s) ⇌ ? + ?","Which ions does it make?",{fs:31})};
C["e-soleq#st"]={p:"Determine how a saturated solution responds when it is disturbed.",
  art:t=>beak(34,46,140,136,.82,spots(42,80,124,58,6,["#00647D","#E00000","#E00000"],t,8)+solid(56,172,6,1,18,8,"#fff",t,.2))+["Ca²⁺","OH⁻"].map((w,i)=>`<rect x="${226+i*58}" y="${f(122-i*34+12*Math.sin(t*1.4+i))}" width="34" height="${f(48+i*34-12*Math.sin(t*1.4+i))}" fill="${["#00647D","#E00000"][i]}" stroke="${INK}" stroke-width="2"/>`+big(243+i*58,196,w,17)).join("")};
C["e-soleq#sg"]={p:"Determine whether a change increases or decreases the amount of solid in a saturated solution.",
  art:bins(["More solid","Less solid"],{fs:20})};

C["th-why#dir"]={p:"Order pictures of a process that happens on its own.",
  art:t=>[0,1].map(i=>show(go(t,.3+i*.6,.8+i*.6),box(28+i*164,40,140,120,"#fff")+`<path d="M${36+i*164} 78Q${78+i*164} 80 ${98+i*164} 116T${160+i*164} 150" fill="none" stroke="#00843C" stroke-width="4"/>`+ball2(i?316:52,i?130:66,11,"#2E75D6",""))).join("")+show(go(t,1.7,2.2),big(180,196,"Which comes first?",20))};
C["th-why#val"]={p:"Observe how the energy of a ball changes as it settles at the bottom of a valley.",
  art:t=>{ const a=Math.cos(t*2.6)*Math.exp(-t*.28), x=180+a*118; return `<path d="${Array.from({length:41},(_,i)=>(i?"L":"M")+(40+i*7)+" "+f(60+116*(1-Math.pow((i-20)/20,2)))).join("")}" fill="none" stroke="${INK}" stroke-width="4"/>`+ball2(x,60+116*(1-Math.pow((x-180)/140,2))-15,13,"#2E75D6",""); }};
C["th-why#mix"]={p:"Determine whether a reaction that absorbs heat can happen on its own.",
  art:t=>beak(84,40,130,128,.55,spots(92,104,114,58,14,["#fff","#dfe5e9"],t,8),"#eef3f6")+`<rect x="60" y="169" width="178" height="16" fill="#b9854f" stroke="${INK}" stroke-width="2.5"/>`+thermo(292,34,106,.62-go(t,.8,3)*.5)};
C["th-why#rnd"]={p:"Observe the random motion of a particle.",
  art:t=>{ let x=180,y=104,d=`M${x} ${y}`; const N=Math.min(34,Math.floor(t*8)); for(let i=0;i<N;i++){ const k=[0,1,3,0,2,1,1,0,3,2,2,1,0,0,3,1,2,3,3,0,1,1,0,2,3,0,0,1,2,2,1,0,3,3][i]; x+=[22,0,-22,0][k]; y+=[0,20,0,-20][k]; x=Math.max(80,Math.min(280,x)); y=Math.max(44,Math.min(164,y)); d+=`L${x} ${y}`; } return box(60,26,240,156,"#f3f9fd")+`<path d="${d}" fill="none" stroke="#7a868d" stroke-width="2.5"/>`+ball2(x,y,10,"#E8590C",""); }};
C["th-why#frc"]={p:"Identify the driving force that favors a change.",
  art:bins(["Lower energy","More disorder"],{fs:19})};
C["th-laws#z"]={p:"Determine what happens to the temperatures of two objects that are touching.",
  art:C["t-heat#equil"].art};
C["th-laws#f"]={p:"Determine the change in energy of a gas from heat and work.",
  art:t=>{ const u=.5-.5*Math.cos(t*1.2), y=54+u*30; return `<path d="M120 30V170H240V30" fill="#fdecea" stroke="${INK}" stroke-width="3"/>`+gas(123,y+14,114,154-y,7,t,{r:7,v:.7})+`<rect x="121.5" y="${f(y)}" width="117" height="13" fill="#7a868d" stroke="${INK}" stroke-width="2"/><path d="M180 ${f(y)}V14" stroke="${INK}" stroke-width="6"/>`+arrow(116,140,0,56,28)+big(66,182,"Heat",18)+big(290,60,"Work",18); }};
C["th-laws#s"]={p:"Determine how likely it is that spread-out particles return to where they started.",
  art:t=>{ const u=t>1.4; return `<rect x="28" y="40" width="304" height="124" fill="#f3f9fd" stroke="${INK}" stroke-width="3"/>`+(u?gas(30,42,300,120,9,t-1.4,{r:8,v:.8}):gas(30,42,146,120,9,t,{r:8,v:.8}))+`<path d="M180 40V${u?78:164}M180 126V164" stroke="${INK}" stroke-width="5"/>`+big(180,196,u?"Open":"Closed",18); }};
C["th-enthalpy#ss"]=C["th-practice#a4"]={p:"Use the temperature of the surroundings to classify a process as endothermic or exothermic.",
  art:t=>{ const b=Math.sin(t*5)*(t>1&&t<2.2?4:0); return `<path d="M50 ${f(60+b)}Q130 ${f(46-b)} 210 ${f(60+b)}V${f(150-b)}Q130 ${f(164+b)} 50 ${f(150-b)}Z" fill="#a8cdf0" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="130" cy="106" rx="40" ry="24" fill="#e3f2fb" stroke="${INK}" stroke-width="2.5"/>`+big(130,112,"Water",16)+thermo(276,32,108,.5)+show(go(t,2,2.5),big(318,96,"?",34)); }};
C["th-enthalpy#heat2"]={p:"Determine the direction of heat flow between a system and its surroundings.",
  art:C["r-systems#flow"].art};
C["th-entropy#eg"]=C["th-practice#a1"]={p:"Determine whether entropy increases or decreases.",
  art:t=>phase("s",60,48,t)+phase("g",208,48,t)+show(go(t,1,1.5),big(180,190,"Which has more entropy?",20))};
C["th-geq#gc"]={p:"Use a graph of free energy to determine where a reaction reaches equilibrium.",
  art:t=>{ const q=.1+.52*go(t,.6,2.8), Y=v=>150-Math.pow((v-.62)/.62,2)*96; return `<path d="M52 24V176H336" fill="none" stroke="${INK}" stroke-width="2.5"/><g transform="translate(34 100) rotate(-90)">${big(0,0,"Free energy",16)}</g><path d="${Array.from({length:41},(_,i)=>(i?"L":"M")+f(66+i*6.4)+" "+f(Y(i/40))).join("")}" fill="none" stroke="${INK}" stroke-width="3.5"/>`+ball2(66+q*256,Y(q)-11,10,"#E8590C","")+big(98,200,"Reactants",16)+big(292,200,"Products",16); }};
C["th-gibbs#gl"]=C["th-practice#a3"]={p:"Determine how enthalpy, entropy and temperature affect whether a reaction is spontaneous.",
  art:probs("ΔG = ΔH − TΔS",["ΔH","T","ΔS"],38)};
C["th-spont#sg"]=C["th-practice#a2"]={p:"Use the signs of ΔH and ΔS to determine whether a process is spontaneous.",
  art:t=>cards(t,[[36,30,132,56,"ΔH: + or −?","#e2f4f8",18],[192,30,132,56,"ΔS: + or −?","#e2f4f8",18]],{gap:.6})+show(go(t,1.6,2.1),big(180,152,"Spontaneous?",27))};
C["th-spont#sp2"]={p:"Sort processes by the signs of ΔH and ΔS, and identify which ones depend on temperature.",
  art:t=>[0,1,2,3].map(i=>show(go(t,.2+i*.4,.6+i*.4),box(48+(i%2)*134,24+(i>1?84:0),130,80,["#e2f4f8","#fff3df","#efe8f8","#fff"][i])+big(113+(i%2)*134,58+(i>1?84:0),"ΔH "+(i>1?"+":"−"),18)+big(113+(i%2)*134,84+(i>1?84:0),"ΔS "+(i%2?"−":"+"),18))).join("")};
C["th-soln#side"]={p:"Explain why some solids dissolve in water and others do not.",
  art:bins(["Agree","Disagree"],{fs:22})};
C["th-soln#calc"]=CALC("Calculate ΔG for different solids dissolving in water.","ΔG = ΔH − TΔS",["ΔH in kJ","298 K","ΔS in J"],38);
C["th-soln#heat"]={p:"Determine how temperature changes ΔG for a solid dissolving in water.",
  art:t=>{ const u=.5+.36*Math.sin(t*1.1); return beak(60,46,130,130,.82,spots(68,82,114,60,Math.round(4+u*6),["#004D9A","#FF8BBB"],t,8)+solid(84,164,Math.round(7-u*4),1,18,8,"#fff",t,.2))+thermo(274,32,108,u); }};
C["sol-lattice#pull"]={p:"Determine what affects the energy needed to separate the ions of a solid.",
  art:t=>{ const g=26+go(t,.8,3)*62; return ionC(180-g,106,24,"Na","+")+ionC(180+g+6,106,32,"Cl","−")+thin(180-g-66,106,180,0.01,"#fff").replace(/.*/,"")+arrow2(180+g+46,106,180+g+82)+`<path d="M${f(180-g-32)} 106H${f(180-g-68)}M${f(180-g-57)} 97L${f(180-g-68)} 106L${f(180-g-57)} 115" fill="none" stroke="${INK}" stroke-width="3"/>`; }};
C["sol-lattice#rank"]={p:"Rank ionic solids by lattice energy.",
  art:tiles(["NaCl","MgO","KBr"],"Least to greatest?")};
C["sol-lattice#rank"].art=t=>["NaCl","MgO","KBr"].map((s,i)=>show(go(t,.3+i*.5,.8+i*.5),box(26+i*106,54,96,76,"#e2f4f8")+big(74+i*106,102,s,28))).join("")+show(go(t,1.9,2.4),big(180,180,"Least to greatest?",21));
C["sol-hydration#cu"]={p:"Determine what happens when water is removed from blue crystals and added back.",
  art:t=>{ const u=go(t,.8,3), k=(a,b)=>Math.round(a+(b-a)*u); return `<path d="M96 128H264L244 160H116Z" fill="#fff" stroke="${INK}" stroke-width="3"/>`+[0,1,2,3,4,5,6,7].map(i=>`<path d="M${122+i*15} 127l9 -${16+(i%3)*8}l9 ${16+(i%3)*8}Z" fill="rgb(${k(30,240)},${k(120,244)},${k(220,248)})" stroke="${INK}" stroke-width="2"/>`).join("")+[0,1,2].map(i=>{ const q=(t*.6+i/3)%1; return `<path d="M${150+i*30} ${f(88-q*34)}q7 -7 0 -14t0 -14" fill="none" stroke="#7a868d" stroke-width="3" opacity="${f((1-q)*u)}"/>`; }).join("")+fire(172,212,.55); }};
C["sol-hydration#sur"]={p:"Compare how strongly water is attracted to different ions.",
  art:C["b-imf#orient"].art};
C["sol-hydration#match"]={p:"Match ions to their hydration energies.",
  art:t=>show(go(t,.3,.8),ionC(70,96,19,"Mg","2+")+ionC(176,96,28,"Na","+")+ionC(284,96,36,"K","+"))+show(go(t,1.3,1.8),big(180,180,"Which releases the most energy?",19))};
C["sol-enthalpy#pred"]={p:"Use lattice energy and hydration energy to predict whether water gets warmer or colder.",
  art:t=>show(go(t,.3,.8),thin(96,46,-90,104,UPE)+big(96,184,"Pull apart",17))+show(go(t,1,1.5),thin(196,150,90,104,DNE)+big(196,184,"Surround",17))+show(go(t,1.8,2.3),thermo(284,40,96,.5)+big(326,100,"?",32))};
C["sol-enthalpy#lb"]={p:"Measure the heat of dissolving, and compare it with your calculation.",
  art:C["t-calorimetry#lab"].art};
C["sol-enthalpy#calcpad"]={p:"Set up a calculation for the enthalpy of solution.",
  art:t=>show(go(t,.2,.7),big(180,66,"848 + (−884)",30))+show(go(t,1.1,1.6),big(180,140,"= ? kJ/mol",30))};
["sol","k","e","th"].forEach((k,i)=>{ const u=["solutions","reaction rates","equilibrium","energy and entropy"][i]; C[k+"-practice#a"+(k==="sol"?"-ccc":"0")]=Object.assign({},C["practice#a-ccc"],{p:k==="sol"?"Use real data to answer questions about solutions.":C["practice#a-ccc"].p}); });
/* ---- Units 13 to 15 ---- */
const ncl=(x,y,p,n,R)=>A.nucleusSVG(x,y,p,n,{maxDraw:300,maxR:R}), alph=(x,y)=>ncl(x,y,2,2,19), beta=(x,y,r=11)=>ball(x,y,r,"electron"), neu=(x,y,r=11)=>ball(x,y,r,"neutron"), pro=(x,y,r=11)=>ball(x,y,r,"proton");
const wavy=(x,y,L,t=0)=>{ let d=""; for(let i=0;i<=L;i+=2) d+=(i?"L":"M")+f(x+i)+" "+f(y+Math.sin((i-t*30)/7)*8); return `<path d="${d}" fill="none" stroke="#00843C" stroke-width="3.5"/>`; };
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
const eq2=(a,b,fs=26)=>eqb(a,b,{fs,fs2:22});

C["ab-arrhenius#arr-anim"]={p:"Observe which ions an acid and a base produce in water.",
  art:t=>{ const g=50*(1-go(t,.5,2.2)); return mol(96-g*.4,104,[[0,0,"Cl",0,27],[34,0,"H",[0,0],14]])+water(238+g*.4,98,1.25); }};
C["ab-arrhenius#arr-sort"]=C["ab-practice#a1"]={p:"Classify a substance as an Arrhenius acid, an Arrhenius base or neither.",
  art:bins(["Acid","Base","Neither"],{fs:19})};
C["ab-props#hl"]={p:"Test four household solutions and classify each one as an acid or a base.",
  art:t=>[0,1,2,3].map(i=>show(go(t,.2+i*.3,.6+i*.3),tube(58+i*72,40,"#e3f2fb",112)+big(73+i*72,182,"ABCD"[i],22))).join("")};
C["ab-props#ab-sort"]={p:"Match properties to acids or bases.",art:bins(["Acid","Base"],{fs:24})};
C["ab-bronsted#bl-anim"]={p:"Observe the transfer of a hydrogen ion from one particle to another.",
  art:t=>{ const u=go(t,1,2.6); return atom(96,108,34,"Cl")+water(268,100,1.3)+atom(134+u*78,108-Math.sin(u*Math.PI)*34,14,"H"); }};
C["ab-bronsted#eqa"]={p:"Identify the acid and the base in an equation.",
  art:eq2("NH₃ + H₂O ⇌ NH₄⁺ + OH⁻","Which one gave away an H⁺?",24)};
C["ab-lewis#ma"]={p:"Observe how a pair of electrons forms a new bond.",
  art:t=>{ const g=34*(1-go(t,.7,2.4)); return mol(110-g*.6,108,[[0,0,"N",0,24],[-20,-32,"H",[0,0],13],[-37,6,"H",[0,0],13],[-14,34,"H",[0,0],13]])+beta(144-g*.4,101,5)+beta(144-g*.4,115,5)+mol(196+g,108,[[0,0,"B",0,21],[16,-38,"F",[0,0],17],[42,6,"F",[0,0],17],[12,42,"F",[0,0],17]]); }};
C["ab-lewis#lws"]={p:"Classify a particle as a Lewis acid or a Lewis base.",art:bins(["Lewis acid","Lewis base"],{fs:21})};
C["ab-strength#sl"]={p:"Determine the difference between a strong acid and a weak acid.",
  art:t=>beak(34,58,120,122,.8,spots(42,92,104,80,7,["#E00000","#FF8BBB"],t,7))+beak(206,58,120,122,.8,spots(214,92,104,80,7,"#7a868d",t,7))+bulb(94,34,t>1)+bulb(266,34,false)};
C["ab-strength#sw-anim"]={p:"Compare the particles of a strong acid and a weak acid in water.",
  art:t=>mol(74,104,[[0,0,"Cl",0,27],[34,0,"H",[0,0],14]])+mol(236,104,[[0,0,"F",0,24],[31,0,"H",[0,0],14]])+show(go(t,1,1.5),big(92,170,"Strong?",20)+big(252,170,"Weak?",20))};
C["ab-strength#sd"]={p:"Test two solutions to determine which one is the strong acid or base.",
  art:t=>beak(44,48,116,120,.75)+beak(200,48,116,120,.75)+big(102,126,"A",34)+big(258,126,"B",34)+show(go(t,1,1.5),big(180,202,"Which one is strong?",20))};
C["ab-strength#ps"]={p:"Use a particle diagram to identify the substance that was dissolved.",
  art:t=>beak(90,34,180,150,.86,ionC(136,96,18,"Cl","−")+hyd(220,92,.8)+hyd(140,150,.8)+ionC(218,148,18,"Cl","−"))};
C["ab-strength#swg"]={p:"Classify substances as strong electrolytes, weak electrolytes or nonelectrolytes.",art:bins(["Strong","Weak","None"],{fs:20})};
C["ab-neutral#neu-anim"]={p:"Observe how the ions from an acid and a base react.",
  art:t=>{ const g=46*(1-go(t,.5,2.2)); return hyd(118-g*.7,110,1.35)+hox(222+g*.7,110,1.35); }};
C["ab-neutral#mix"]={p:"Determine what is left when an acid and a base are mixed.",
  art:t=>[["Acid","#fdecea",76],["Base","#e3f2fb",284]].map(q=>flask(q[2],30,q[1])+big(q[2],128,q[0],19)).join("")+show(go(t,.8,1.3),flask(180,104,"#ece5fa")+big(180,204,"What is left?",18))};
C["ab-neutral#sg"]=C["ab-practice#a3"]={p:"Identify the salt that forms when an acid and a base react.",
  art:eq2("2HBr + Ca(OH)₂ → 2H₂O + ?","Which salt forms?",25)};
C["ab-neutral#nig"]={p:"Write the net ionic equation for a reaction between an acid and a base.",
  art:t=>show(go(t,.2,.7),big(180,70,"H⁺ + Cl⁻ + Na⁺ + OH⁻",27)+big(180,124,"→ Na⁺ + Cl⁻ + H₂O",27))+show(go(t,1.3,1.8),big(180,184,"What can you cross out?",20))};
C["ab-conjugate#cjg"]=C["ab-practice#a2"]={p:"Label the acid, the base and their conjugates in an equation.",
  art:t=>show(go(t,.2,.7),big(180,92,"HF + H₂O ⇌ F⁻ + H₃O⁺",26))+show(go(t,1.1,1.7),`<path d="M48 104V130H222V104M130 62V38H296V62" fill="none" stroke="#E8590C" stroke-width="3.5"/>`)};
C["ab-ph#php"]={p:"Compare the numbers of hydronium and hydroxide ions at each pH.",
  art:t=>scale(50,146,260,3+4*(1+Math.sin(t))) +hyd(120,70,1.1)+hox(230,74,1.1)};
C["ab-ph#fg"]=C["ab-practice#a4"]={p:"Compare the hydronium ion concentrations of two solutions from their pH.",
  art:t=>scale(50,84,260)+show(go(t,.7,1.2),`<path d="M106 78V56H143V78" fill="none" stroke="${INK}" stroke-width="3"/>`+big(124,44,"pH 3 and pH 5",18))+show(go(t,1.4,1.9),big(180,186,"How many times more H⁺?",21))};
C["ab-ph#oa"]={p:"Determine how carbon dioxide affects the pH of seawater.",
  art:t=>beak(70,46,150,136,.76,[0,1,2,3].map(i=>{ const q=(t*.35+i/4)%1; return `<circle cx="${100+i*30}" cy="${f(172-q*82)}" r="${4+i%2*2}" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`; }).join(""),"#a8cdf0")+big(145,208,"Seawater",18)+box(250,78,84,50,"#dfe5e9")+big(292,110,"pH ?",20)};
C["ab-indicators#ig"]=C["ab-practice#a5"]={p:"Use indicators to estimate the pH of a solution.",
  art:t=>[["#ffd200",.3],["#2E75D6",.8],["#f7a8c8",1.3]].map((q,i)=>show(go(t,q[1],q[1]+.5),tube(76+i*90,22,q[0],104))).join("")+scale(50,144,260)};
C["ab-indicators#strip"]={p:"Use indicator strips to determine the pH range of an unknown solution.",
  art:t=>{ const u=go(t,.7,1.8); return beak(90,62,180,122,.62,"","#f3f9fd")+[["#ffd200","#2E75D6"],["#ffd200","#c40000"],["#fff","#d6409f"]].map((q,i)=>`<rect x="${126+i*44}" y="${f(6+u*70)}" width="20" height="84" fill="#fff" stroke="${INK}" stroke-width="2"/><rect x="${126+i*44}" y="${f(56+u*70)}" width="20" height="34" fill="${u>=1?q[1]:q[0]}" stroke="${INK}" stroke-width="2"/>`).join(""); }};
C["ab-calcph#pc"]={p:"Calculate pH and hydronium ion concentration.",
  art:probs("pH = −log[H"+`<tspan dy="-.4em" font-size="65%">+</tspan><tspan dy=".26em">]</tspan>`,["0.0032 M","pH = ?"],36)};
C["ab-calcph#pc"].art=t=>show(go(t,.2,.7),math(180,88,`pH = −log[H<tspan dy="-.4em" font-size="65%">+</tspan><tspan dy=".26em">]</tspan>`,38))+["0.0032 M","pH = ?"].map((q,i)=>show(go(t,1.1+i*.5,1.5+i*.5),box(54+i*132,140,120,46,"#e2f4f8")+big(114+i*132,170,q,19))).join("");
C["ab-poh#pc"]={p:"Use pOH and Kw to calculate the pH or an ion concentration.",
  art:t=>show(go(t,.2,.7),big(180,84,"pH + pOH = 14.00",32))+["pOH = 4.20","pH = ?"].map((q,i)=>show(go(t,1.1+i*.5,1.5+i*.5),box(54+i*132,136,120,46,"#e2f4f8")+big(114+i*132,166,q,18))).join("")};
C["ab-titration#lt"]={p:"Label the parts of a titration.",
  art:t=>buret(150,.25,0)+flask(150,122,"#fdecea")+[[172,50],[204,164]].map((q,i)=>show(go(t,.7+i*.6,1.2+i*.6),`<path d="M${q[0]} ${q[1]}H238" stroke="${INK}" stroke-width="2"/>`+box(238,q[1]-17,80,34,"#fff")+big(278,q[1]+7,"?",20))).join("")};
C["ab-titration#tl"]={p:"Use a titration to determine the concentration of an unknown solution.",
  art:t=>{ const u=go(t,.6,3.2); return buret(180,u*.7,t)+flask(180,126,u>=1?"#f7c6dc":"#e3f2fb"); }};
C["ab-titration#tg"]=C["ab-practice#a6"]={p:"Solve for an unknown concentration or volume in a titration.",
  art:probs("M"+sb("a")+"V"+sb("a")+" = M"+sb("b")+"V"+sb("b"),["0.100 M","25.0 mL","? M"])};
C["ab-titration#calcpad"]={p:"Set up a titration calculation and show your work.",
  art:C["ab-titration#tg"].art};
const TC=(w,u=1)=>{ let d=""; const N=Math.round(80*u); for(let i=0;i<=N;i++){ const x=i/80; let y=w?(x<.5?.2+.16*Math.pow(x/.5,.35)+.05*x:.0):.07+.1*x; if(w){ y=x<.5?.21+.13*Math.pow(x/.5,.4):.9; } else y=x<.5?.07+.07*Math.pow(x/.5,3):.9; const k=1/(1+Math.exp(-(x-.5)*70)); const a=w?.21+.13*Math.pow(Math.min(x,.5)/.5,.4):.07+.07*Math.pow(Math.min(x,.5)/.5,3), b=.8+.1*Math.max(0,(x-.5)/.5); y=a*(1-k)+b*k; d+=(i?"L":"M")+f(60+i*3.3)+" "+f(170-y*140); } return `<path d="${d}" fill="none" stroke="${w?"#c40000":"#2E75D6"}" stroke-width="3.5"/>`; };
C["ab-titration#tc"]={p:"Determine how the pH changes during a titration.",art:t=>XY("Base added (mL)","pH")+TC(0,go(t,.4,3.4))};
C["ab-titration#lt-curve"]={p:"Label the important points on a titration curve.",
  art:t=>XY("Base added (mL)","pH")+TC(0)+[[90,158],[192,100],[290,52]].map((q,i)=>show(go(t,.6+i*.5,1+i*.5),`<circle cx="${q[0]}" cy="${q[1]}" r="6" fill="#E8590C" stroke="${INK}" stroke-width="2"/>`+big(q[0]+(i===1?24:0),q[1]+(i===2?34:i===0?-14:6),"?",22))).join("")};
C["ab-titration#tc2"]={p:"Compare the titration curves of a strong acid and a weak acid.",
  art:t=>XY("Base added (mL)","pH")+TC(0,go(t,.3,2))+TC(1,go(t,1.6,3.4))};
C["ab-kakb#kal"]={p:"Determine how the value of Ka is related to the number of molecules that ionize.",
  art:t=>{ const u=.5+.5*Math.sin(t*1.1-1.5), n=1+Math.round(u*6); return beak(76,40,208,144,.86,Array.from({length:12},(_,i)=>{ const x=106+(i%4)*50, y=84+Math.floor(i/4)*38; return i*7%12<n?ball2(x-11,y,10,"#7a868d","")+ball2(x+13,y,6,"#0070C0",""):ball2(x,y,10,"#7a868d","")+ball2(x+13,y,6,"#0070C0",""); }).join("")); }};
C["ab-kakb#kq"]={p:"Use Ka and Kb values to determine which acid or base is stronger.",
  art:t=>cards(t,[[28,50,144,82,"Ka = 10⁻⁴","#e2f4f8",22],[188,50,144,82,"Ka = 10⁻¹⁰","#e2f4f8",22]],{gap:.6})+show(go(t,1.7,2.2),big(180,180,"Which is stronger?",21))};
C["ab-kakb#ice-ab"]={p:"Use an ICE table to calculate the pH of a weak acid or a weak base.",art:ICE};
C["ab-buffers#bl"]={p:"Compare how pure water and a buffer respond when acid or base is added.",
  art:t=>["Water","Buffer"].map((w,i)=>show(go(t,.2+i*.5,.7+i*.5),beak(44+i*156,52,116,120,.75,"",i?"#ece5fa":"#cbe6f8")+big(102+i*156,122,"pH ?",24)+big(102+i*156,202,w,19))).join("")};

C["ec-redox#tr"]={p:"Observe the transfer of electrons from one particle to another.",
  art:t=>{ const u=go(t,.8,2.4); return atom(92,108,36,"Na")+atom(268,108,44,"Cl")+beta(134+u*82,108-Math.sin(u*Math.PI)*34,9); }};
C["ec-redox#or"]={p:"Determine whether a particle is oxidized or reduced.",art:bins(["Oxidation","Reduction"],{fs:21})};
C["ec-oxnum#onb"]={p:"Assign oxidation states one step at a time.",
  art:t=>mol(180,84,[[0,0,"S",0,30],[-44,30,"O",[0,0],24],[44,30,"O",[0,0],24]])+show(go(t,.7,1.2),big(136,166,"−2",24)+big(224,166,"−2",24))+show(go(t,1.6,2.1),big(180,40,"?",30))};
C["ec-oxnum#on"]=C["ec-practice#a1"]={p:"Determine the oxidation state of an element in a compound or ion.",
  art:t=>show(go(t,.2,.7),big(180,112,"KMnO₄",58))+show(go(t,1.1,1.6),big(166,46,"?",32)+big(180,178,"Mn = ?",24))};
C["ec-half#hs"]={p:"Choose the half-reaction that is written correctly.",
  art:t=>cards(t,[[50,28,260,58,"Zn → Zn²⁺ + 2e⁻","#e2f4f8",22],[50,104,260,58,"Zn + 2e⁻ → Zn²⁺","#e2f4f8",22]],{gap:.6})+show(go(t,1.6,2.1),big(180,196,"Which one is correct?",20))};
const HG={p:"Write half-reactions and combine them into a balanced equation.",
  art:t=>show(go(t,.2,.7),big(180,70,"Al → Al³⁺ + ? e⁻",28))+show(go(t,1,1.5),big(180,136,"Cu²⁺ + ? e⁻ → Cu",28))};
C["ec-practice#a3"]=HG;
C["ec-balance#hg"]=Object.assign({},HG,{p:"Balance a redox equation so that the electrons lost equal the electrons gained."});
C["ec-half#build-half"]={p:"Write a half-reaction.",
  art:t=>show(go(t,.2,.7),big(180,112,"Zn → ? + ?",40))};
C["ec-agents#rd"]=C["ec-practice#a2"]={p:"Identify what was oxidized, what was reduced, and which substance is each agent.",
  art:t=>show(go(t,.2,.7),big(180,94,"Mg + 2Ag⁺ → Mg²⁺ + 2Ag",26))+show(go(t,1.1,1.6),big(180,164,"Which one lost electrons?",21))};
C["ec-balance#bc"]={p:"Check whether a redox equation is balanced.",
  art:t=>show(go(t,.2,.7),big(180,76,"Cu + Ag⁺ → Cu²⁺ + Ag",27))+show(go(t,1.1,1.6),big(180,132,"Atoms?   Charge?",24))};
C["ec-balance#build-half"]={p:"Combine two half-reactions into one balanced equation.",
  art:t=>show(go(t,.2,.7),big(180,62,"Al → Al³⁺ + 3e⁻",28)+big(180,112,"Ag⁺ + e⁻ → Ag",28)+`<path d="M60 130H300" stroke="${INK}" stroke-width="3"/>`)+show(go(t,1.2,1.7),big(180,178,"?",36))};
C["ec-balance-ab#build-acid"]={p:"Write balanced equations for redox reactions in an acidic solution.",
  art:t=>show(go(t,.2,.7),big(180,72,"NO₃⁻ → NO₂",32))+["H₂O","H⁺","e⁻"].map((q,i)=>show(go(t,1+i*.4,1.4+i*.4),box(42+i*96,122,84,48,"#e2f4f8")+big(84+i*96,154,q,22))).join("")};
C["ec-balance-ab#build-base"]={p:"Write balanced equations for redox reactions in a basic solution.",
  art:t=>show(go(t,.2,.7),big(180,72,"NO₃⁻ → NO₂⁻",32))+["H₂O","OH⁻","e⁻"].map((q,i)=>show(go(t,1+i*.4,1.4+i*.4),box(42+i*96,122,84,48,"#e2f4f8")+big(84+i*96,154,q,22))).join("")};
C["ec-activity#ms"]={p:"Find out which metals give up electrons most easily.",
  art:t=>{ const u=go(t,1,3); return ["Zn","Cu"].map((m,i)=>{ const x=40+i*156; return beak(x,70,124,112,.78,"",i?"#e3f2fb":"#7fc0f5")+`<rect x="${x+50}" y="24" width="24" height="136" fill="${i?"#ec7a43":"#9fa9b0"}" stroke="${INK}" stroke-width="2.5"/>`+(i?"":`<rect x="${x+48}" y="96" width="28" height="64" fill="#c8743a" stroke="${INK}" stroke-width="1.5" opacity="${u.toFixed(2)}"/>`)+big(x+62,204,m+" in "+(i?"Zn²⁺":"Cu²⁺"),18); }).join(""); }};
C["ec-activity#mr"]={p:"Use the activity series to decide whether a reaction happens.",
  art:bins(["Reaction","No reaction"],{fs:21})};
C["ec-activity#act"]=C["ec-practice#a4"]={p:"Use the activity series to predict whether a metal will react with a solution.",
  art:t=>{ const u=go(t,1.2,3.2); return beak(100,56,160,126,.78,"","#e3f2fb")+`<rect x="168" y="20" width="24" height="140" fill="#d98a4a" stroke="${INK}" stroke-width="2.5"/>`+Array.from({length:Math.round(u*14)},(_,i)=>`<circle cx="${i%2?197:163}" cy="${96+Math.floor(i/2)*9}" r="6" fill="#dfe5e9" stroke="${INK}" stroke-width="1.5"/>`).join(""); }};
C["ec-battery#bb"]={p:"Determine how a reaction can be used to light a bulb.",
  art:t=>cell({nob:t<1.4})+`<rect x="150" y="6" width="60" height="42" fill="#fff"/>`+bulb(180,22,t>2.2)};
C["ec-battery#ei"]={p:"Determine whether electrons or ions are moving in each part of a cell.",art:bins(["Electrons","Ions"],{fs:22})};
C["ec-voltaic#vl"]={p:"Build a voltaic cell and determine how each part of it works.",
  art:t=>cell()+show(go(t,.8,1.2),flowE(t))};
C["ec-voltaic#lv"]={p:"Label the parts of a voltaic cell.",
  art:t=>cell()+[[102,38],[258,38],[180,70]].map((q,i)=>show(go(t,.5+i*.5,.9+i*.5),box(q[0]-20,q[1]-15,40,30,"#fff")+big(q[0],q[1]+7,"?",20))).join("")};
C["ec-voltaic#vq"]={p:"Match each description to the anode or the cathode.",art:bins(["Anode","Cathode"],{fs:22})};
const ELC=t=>beak(90,70,180,112,.78,"","#e3f2fb")+`<rect x="126" y="54" width="20" height="100" fill="#7a868d" stroke="${INK}" stroke-width="2.5"/><rect x="214" y="54" width="20" height="100" fill="#7a868d" stroke="${INK}" stroke-width="2.5"/><path d="M136 54V24H168M224 54V24H192" fill="none" stroke="${INK}" stroke-width="3"/><path d="M170 10V38" stroke="${INK}" stroke-width="3.5"/><path d="M190 16V32" stroke="${INK}" stroke-width="6"/>`+[0,1,2,3,4,5,6,7,8].map(i=>{ const q=(t*.5+i/9)%1; return `<circle cx="${i%3?242:118}" cy="${f(150-q*52)}" r="2.6" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`; }).join("");
C["ec-electrolytic#el"]={p:"Use a battery to cause a reaction that does not happen on its own.",
  art:t=>{ const u=go(t,1,3); return beak(90,70,180,112,.78,"","#e3f2fb")+`<rect x="126" y="54" width="20" height="100" fill="#dfe5e9" stroke="${INK}" stroke-width="2.5"/><path d="M136 54V24H168M224 54V24H192" fill="none" stroke="${INK}" stroke-width="3"/><path d="M170 10V38" stroke="${INK}" stroke-width="3.5"/><path d="M190 16V32" stroke="${INK}" stroke-width="6"/><circle cx="224" cy="102" r="15" fill="none" stroke="${INK}" stroke-width="11"/><path d="M224 60V88M224 116V160M224 148H238M224 158H236" stroke="${INK}" stroke-width="11"/><circle cx="224" cy="102" r="15" fill="none" stroke="${u>.5?"#dfe5e9":"#d98a4a"}" stroke-width="6"/><path d="M224 58V88M224 116V160M222 148H236M222 158H234" stroke="${u>.5?"#dfe5e9":"#d98a4a"}" stroke-width="6"/>`; }};
C["ec-electrolytic#le"]={p:"Label the parts of an electrolytic cell.",
  art:t=>ELC(t)+[[100,42],[262,42],[180,130]].map((q,i)=>show(go(t,.5+i*.5,.9+i*.5),box(q[0]-18,q[1]-15,36,30,"#fff")+big(q[0],q[1]+7,"?",20))).join("")};
C["ec-electrolytic#ve"]=C["ec-practice#a5"]={p:"Determine whether a statement describes a voltaic cell, an electrolytic cell or both.",art:bins(["Voltaic","Electrolytic","Both"],{fs:16.5})};
C["ec-potentials#lad"]={p:"Determine how the voltage of a cell is related to the two half-reactions in it.",
  art:t=>`<path d="M110 20V196M250 20V196" stroke="${INK}" stroke-width="4"/>`+[["Ag",36],["Cu",74],["Zn",138],["Mg",180]].map((q,i)=>show(go(t,.2+i*.3,.6+i*.3),`<path d="M110 ${q[1]}H250" stroke="${INK}" stroke-width="3"/>`+box(152,q[1]-14,56,28,"#e2f4f8")+big(180,q[1]+7,q[0],19))).join("")+show(go(t,1.8,2.3),A.U3&&A.U3.measure?"":"" )+show(go(t,1.8,2.3),big(302,112,"? V",26))};
C["ec-potentials#pg"]={p:"Calculate the standard potential of a cell.",
  art:t=>show(go(t,.2,.7),math(180,88,"E° = E°"+sb("red")+" + E°"+sb("ox"),35))+["0.34 V","0.76 V","? V"].map((q,i)=>show(go(t,1.1+i*.45,1.5+i*.45),box(18+i*112,148,100,42,"#e2f4f8")+big(68+i*112,175,q,17))).join("")};
C["ec-nernst#bat"]={p:"Explain why the voltage of a battery decreases as it is used.",
  art:t=>{ let d=""; const u=go(t,.4,3.4); for(let i=0;i<=100*u;i++){ const x=i/100; d+=(i?"L":"M")+f(60+i*2.6)+" "+f(44+13*Math.log((1+x*.9995)/(1-x*.9995))); } return XY("Time","Voltage")+`<path d="${d}" fill="none" stroke="#2E75D6" stroke-width="3.5"/>`; }};

C["n-reactions#rx"]={p:"Determine which nuclear changes turn one element into another.",
  art:t=>{ const u=go(t,.6,2.4); return ncl(222,108,7,7,44)+alph(40+u*110,108); }};
C["n-reactions#nat"]={p:"Determine whether a nuclear reaction is natural or artificial.",art:bins(["Natural","Artificial"],{fs:22})};
const NEQ=(A1,s,q)=>t=>show(go(t,.2,.7),iso(66,122,A1[0],A1[1],s,46)+arrow2(144,106,196)+big(258,120,"? + ?",38))+show(go(t,1.2,1.7),big(180,186,q,20));
C["n-reactions#build-nuclear"]={p:"Write the equation for the reaction that makes carbon-14.",
  art:t=>show(go(t,.2,.7),iso(48,122,14,7,"N",42)+big(108,118,"+",32)+iso(142,122,1,0,"n",42)+arrow2(184,106,228)+big(290,120,"? + ?",34))};
C["n-equations#build-nuclear"]={p:"Write the equation for an alpha decay.",art:NEQ([238,92],"U","Alpha decay")};
C["n-fission#build-nuclear"]={p:"Write the equation for a fission reaction.",
  art:t=>show(go(t,.2,.7),iso(98,86,235,92,"U",40)+big(152,82,"+",30)+iso(190,86,1,0,"n",40)+arrow2(232,72,282))+show(go(t,1,1.5),big(180,162,"Ba + Kr + ? n",32))};
C["n-nucleus#nb"]={p:"Identify the forces that hold a nucleus together and push it apart.",
  art:t=>{ const g=5*Math.sin(t*2); return pro(144-g,106,30)+pro(216+g,106,30)+neu(180,142,30)+arrow2(256,106,300)+`<path d="M104 106H60M71 97L60 106L71 115" fill="none" stroke="${INK}" stroke-width="3"/>`; }};
C["n-stability#nb"]={p:"Determine which combinations of protons and neutrons are stable.",
  art:t=>XY("Protons","Neutrons")+Array.from({length:Math.round(go(t,.3,2.6)*26)},(_,i)=>`<rect x="${62+i*9}" y="${f(160-i*3.4-i*i*.057)}" width="8" height="8" fill="${INK}"/>`).join("")+show(go(t,2.4,2.8),`<rect x="150" y="66" width="11" height="11" fill="#E8590C" stroke="${INK}" stroke-width="1.5"/>`+big(170,62,"?",22))};
C["n-decay#bq"]={p:"Repeat the experiment that led to the discovery of radioactivity.",
  art:t=>{ const u=go(t,1,3); return `<rect x="96" y="40" width="168" height="136" fill="#2b3338" stroke="${INK}" stroke-width="3"/><path d="M130 84Q150 60 184 74T234 96Q230 140 190 142T134 128Z" fill="#fff" opacity="${f(u*.85)}"/>`+big(180,204,"What made this mark?",19); }};
C["n-decay#mc"]={p:"Use Marie Curie’s measurements to determine what affects the radiation from uranium.",
  art:t=>`<rect x="40" y="70" width="110" height="10" fill="#7a868d" stroke="${INK}" stroke-width="2"/><rect x="40" y="134" width="110" height="10" fill="#7a868d" stroke="${INK}" stroke-width="2"/><rect x="66" y="122" width="58" height="12" fill="#ffd200" stroke="${INK}" stroke-width="2"/>`+big(95,176,"Uranium",17)+`<path d="M200 40V160H332" fill="none" stroke="${INK}" stroke-width="2.5"/>`+[[222,140],[246,122],[270,104],[294,84],[316,62]].map((q,i)=>show(go(t,.5+i*.4,.8+i*.4),`<circle cx="${q[0]}" cy="${q[1]}" r="6" fill="#2E75D6" stroke="${INK}" stroke-width="1.5"/>`)).join("")+big(266,184,"% uranium",17)};
C["n-decay#mg"]={p:"Determine whether radium gives off more than one kind of radiation.",
  art:t=>`<path d="M120 196V128H168V168H192V128H240V196Z" fill="#7a868d" stroke="${INK}" stroke-width="3"/><rect x="170" y="156" width="20" height="12" fill="#ffd200" stroke="${INK}" stroke-width="2"/><rect x="66" y="64" width="42" height="48" fill="#c40000" stroke="${INK}" stroke-width="2.5"/><rect x="252" y="64" width="42" height="48" fill="#2E75D6" stroke="${INK}" stroke-width="2.5"/><text x="87" y="96" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-weight="700" font-size="22" fill="#fff">N</text><text x="273" y="96" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-weight="700" font-size="22" fill="#fff">S</text><path d="M180 154V${f(154-go(t,.6,2)*110)}" stroke="#E8590C" stroke-width="4" stroke-dasharray="8 5"/>`+show(go(t,2,2.4),big(180,34,"?",28))};
const SRC=t=>`<path d="M20 78H78V98H56V118H78V138H20Z" fill="#7a868d" stroke="${INK}" stroke-width="2.5"/><circle cx="50" cy="108" r="6" fill="#ffd200" stroke="${INK}" stroke-width="1.5"/>`;
C["n-properties#fd"]={p:"Determine which types of radiation have a charge.",
  art:t=>{ const u=go(t,.5,2.4); return SRC(t)+`<rect x="120" y="36" width="170" height="16" fill="#c40000" stroke="${INK}" stroke-width="2"/><rect x="120" y="164" width="170" height="16" fill="#2E75D6" stroke="${INK}" stroke-width="2"/>`+["+","+","+"].map((q,i)=>`<text x="${150+i*56}" y="50" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-weight="700" font-size="17" fill="#fff">+</text><text x="${150+i*56}" y="177" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-weight="700" font-size="17" fill="#fff">−</text>`).join("")+`<path d="M80 108H${f(80+u*220)}" stroke="#E8590C" stroke-width="4" stroke-dasharray="8 5"/>`+show(go(t,2.3,2.7),big(324,116,"?",28)); }};
C["n-properties#bn"]={p:"Determine which materials stop each type of radiation.",
  art:t=>{ const u=go(t,.4,2.2); return SRC(t)+[["#fff",5,"Paper"],["#c9d1d6",14,"Aluminum"],["#7a868d",30,"Lead"]].map((q,i)=>`<rect x="${132+i*76-q[1]/2}" y="50" width="${q[1]}" height="116" fill="${q[0]}" stroke="${INK}" stroke-width="2"/>`+big(132+i*76,194,q[2],15)).join("")+`<path d="M80 108H${f(80+u*46)}" stroke="#E8590C" stroke-width="4" stroke-dasharray="8 5"/>`+show(go(t,2,2.4),big(170,116,"?",26)); }};
C["n-properties#cl"]={p:"Compare how strongly each type of radiation ionizes the air.",
  art:t=>`<rect x="50" y="30" width="260" height="150" fill="#2b3338" stroke="${INK}" stroke-width="3"/><rect x="56" y="98" width="26" height="14" fill="#7a868d" stroke="#fff" stroke-width="1.5"/>`+[[-.35,120],[.05,150],[.3,130]].map((q,i)=>{ const u=go(t,.5+i*.6,1.1+i*.6); return Array.from({length:Math.round(u*q[1]/6)},(_,k)=>`<circle cx="${f(88+k*6)}" cy="${f(105+k*6*q[0]+Math.sin(k*3)*2)}" r="${3+k%2}" fill="#fff" opacity=".85"/>`).join(""); }).join("")};
C["n-radiation#cp"]={p:"Compare alpha, beta and gamma radiation in one table.",
  art:t=>show(go(t,.2,.7),alph(80,58)+big(210,66,"Alpha",24))+show(go(t,.8,1.3),beta(80,112,14)+big(210,120,"Beta",24))+show(go(t,1.4,1.9),wavy(50,166,64,t)+big(210,174,"Gamma",24))};
C["n-radiation#un"]={p:"Identify the radiation from three unknown sources.",
  art:t=>[1,2,3].map((n,i)=>show(go(t,.2+i*.5,.7+i*.5),`<path d="M${30+i*110} 74H${110+i*110}V150H${30+i*110}Z" fill="#7a868d" stroke="${INK}" stroke-width="3"/>`+`<text x="${70+i*110}" y="124" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-weight="700" font-size="32" fill="#fff">${n}</text>`+big(70+i*110,58,"?",26))).join("")};
C["n-equations#ds"]={p:"Predict the product when a radioisotope decays.",
  art:t=>{ const u=go(t,.8,2.6); return ncl(130,106,20,24,52)+alph(150+u*160,106-u*40); }};
C["n-equations#eq"]=C["n-practice#a1"]={p:"Identify the missing particle in a decay equation.",
  art:t=>show(go(t,.2,.7),iso(62,122,14,6,"C",44)+arrow2(112,106,158)+iso(204,122,14,7,"N",44)+big(262,118,"+",32)+big(310,122,"?",44))};
C["n-fission#fb"]=C["n-practice#a4"]={p:"Identify the missing particle in a fission, fusion or decay equation.",
  art:t=>show(go(t,.2,.7),iso(36,122,2,1,"H",36)+big(82,118,"+",28)+iso(114,122,3,1,"H",36)+arrow2(152,106,190)+iso(214,122,4,2,"He",36)+big(302,118,"+  ?",30))};
C["n-series#se"]=C["n-practice#a2"]={p:"Trace the decays of a radioactive nucleus until it is stable.",
  art:t=>`<path d="M50 24V180H330" fill="none" stroke="${INK}" stroke-width="2.5"/>`+big(190,204,"Atomic number",16)+[[290,36],[236,66],[263,66],[290,66],[236,96],[182,126],[128,156]].map((q,i,a)=>show(go(t,.2+i*.35,.5+i*.35),`<rect x="${q[0]-12}" y="${q[1]-12}" width="24" height="24" fill="${i===a.length-1?"#fff":"#e2f4f8"}" stroke="${INK}" stroke-width="2.5"/>`+(i===a.length-1?big(q[0],q[1]+7,"?",18):""))).join("")};
C["n-series#da"]=C["n-practice#a0"]={p:"Use a picture of a decay to write its product.",
  art:t=>{ const u=go(t,.8,2.4); return ncl(140,106,6,8,44)+beta(170+u*140,106-u*50,11)+big(284,168,"?",34); }};
C["n-fission#ff"]={p:"Determine what happens when a particle hits a nucleus.",
  art:t=>{ const u=go(t,.6,1.8), g=go(t,2,3)*56; return g?ncl(206-g,106,18,22,40)+ncl(206+g,106,16,20,38)+neu(206,70-g*.5,10)+neu(212,142+g*.5,10):ncl(206,106,30,42,60)+neu(40+u*90,106,11); }};
C["n-fission#co"]={p:"Determine how control rods change the speed of a chain reaction.",
  art:t=>{ const r=[[60,106],[156,60],[156,152],[262,34],[262,82],[262,130],[262,178]]; return r.map((q,i)=>show(go(t,[.2,1,1,2,2,2,2][i],[.6,1.4,1.4,2.4,2.4,2.4,2.4][i]),(i?`<path d="M${r[Math.floor((i-1)/2)][0]+20} ${r[Math.floor((i-1)/2)][1]}L${q[0]-18} ${q[1]}" stroke="#00B050" stroke-width="3" stroke-dasharray="6 4"/>`:"")+ball2(q[0],q[1],17,"#7a868d","U",16))).join(""); }};
C["n-massenergy#mb"]={p:"Compare the masses before and after a nuclear reaction.",
  art:t=>balance(100,56,"Before").replace(/^/,"")+""};
C["n-massenergy#mb"].art=t=>[["Before",26,"5.0302 u"],["After",190,"? u"]].map((q,i)=>show(go(t,.3+i*.6,.8+i*.6),`<path d="M${q[1]+6} 130H${q[1]+138}L${q[1]+144} 168H${q[1]}Z" fill="#dfe5e9" stroke="${INK}" stroke-width="3"/><rect x="${q[1]+28}" y="138" width="88" height="24" fill="#16323a"/><text x="${q[1]+72}" y="156" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-weight="700" font-size="16" fill="#9df0c2">${q[2]}</text><rect x="${q[1]+16}" y="122" width="112" height="8" fill="#7a868d" stroke="${INK}" stroke-width="2"/>`+(i?ncl(q[1]+58,98,2,2,21)+neu(q[1]+102,109,11):ncl(q[1]+46,100,1,1,19)+ncl(q[1]+98,100,1,2,20))+big(q[1]+72,196,q[0],19))).join("");
C["n-halflife#hg"]={p:"Determine whether it is possible to predict when one nucleus will decay.",
  art:t=>{ const h=Math.min(3,Math.floor(t/1.1)); return Array.from({length:32},(_,i)=>`<circle cx="${75+(i%8)*30}" cy="${54+Math.floor(i/8)*34}" r="12" fill="${(i*13%32)<32/Math.pow(2,h)?"#E8590C":"#dfe5e9"}" stroke="${INK}" stroke-width="2"/>`).join(""); }};
C["n-halflife#st"]={p:"Determine whether anything can change how fast a sample decays.",
  art:t=>`<rect x="126" y="70" width="60" height="50" fill="#ffd200" stroke="${INK}" stroke-width="3"/>`+fire(140,200,.8)+thermo(60,36,106,.3+go(t,.5,2.5)*.5)+watch(280,104,t)};
const HL=(x,n)=>{ let d=""; for(let i=0;i<=60;i++) d+=(i?"L":"M")+f(60+i*4.4)+" "+f(172-132*Math.pow(.5,i/15)); return d; };
C["n-halflife#hp"]=C["n-practice#a5"]={p:"Solve problems about half-life.",
  art:t=>["80.0 g","40.0 g","?"].map((q,i)=>show(go(t,.2+i*.6,.7+i*.6),box(20+i*118,74,84,56,"#e2f4f8")+big(62+i*118,110,q,20)+(i?arrow2(-12+i*118,102,16+i*118):""))).join("")+show(go(t,1.6,2),big(180,174,"1 half-life for each arrow",18))};
C["n-halflife#calcpad"]={p:"Set up a half-life calculation.",
  art:t=>show(go(t,.2,.7),math(180,92,`N = N<tspan dy=".28em" font-size="68%">0</tspan><tspan dy="-.19em">(½)</tspan><tspan dy="-.5em" font-size="62%">n</tspan>`,44))+["20.0 mg","n = ?","N = ?"].map((q,i)=>show(go(t,1.1+i*.45,1.5+i*.45),box(18+i*112,148,100,42,"#e2f4f8")+big(68+i*112,175,q,16.5))).join("")};
C["n-halflife#gr"]=C["n-practice#a6"]={p:"Read a half-life from a decay graph.",
  art:t=>{ const u=go(t,.8,1.6), v=go(t,1.8,2.6); return XY("Time","Amount left")+`<path d="${HL()}" fill="none" stroke="#2E75D6" stroke-width="3.5"/><path d="M58 106H${f(58+u*68)}" stroke="#E8590C" stroke-width="3" stroke-dasharray="7 5"/>`+(v>0?`<path d="M126 106V${f(106+v*66)}" stroke="#E8590C" stroke-width="3" stroke-dasharray="7 5"/>`:"")+show(go(t,2.6,3),big(144,164,"?",22)); }};
C["n-halflife#it"]={p:"Look up common radioisotopes and what they are used for.",
  art:t=>[["Isotope","Half-life"],["C-14","5,715 y"],["I-131","8.02 d"],["Tc-99m","6.0 h"]].map((r,i)=>show(go(t,.2+i*.4,.6+i*.4),r.map((c,j)=>box(50+j*130,20+i*44,130,44,i?"#fff":"#e2f4f8")+big(115+j*130,49+i*44,c,19)).join(""))).join("")};
C["n-background#yr"]={p:"Identify the sources of the radiation that a person is exposed to in a year.",
  art:t=>{ let y=176; return `<path d="M130 24V178H230V24" fill="none" stroke="${INK}" stroke-width="2.5"/>`+[[58,"#7048e8"],[34,"#2E75D6"],[20,"#00843C"],[12,"#E8590C"]].map((q,i)=>{ const h=q[0]*go(t,.3+i*.6,.8+i*.6); y-=h; return h>1?`<rect x="131.5" y="${f(y)}" width="97" height="${f(h)}" fill="${q[1]}" stroke="${INK}" stroke-width="1.5"/>`:""; }).join("")+big(180,204,"One year",18); }};
C["n-background#ex"]={p:"Distinguish between exposure and contamination.",art:bins(["Exposed","Contaminated"],{fs:18.5})};
C["n-binding#bc"]={p:"Compare the binding energies of different nuclei.",
  art:t=>{ let d=""; const N=Math.round(80*go(t,.3,2.8)); for(let i=0;i<=N;i++){ const m=2+i*2.95, b=15.8-18.3*Math.pow(m,-1/3)-.178*m*m*.21*Math.pow(m,-4/3)*1.0*Math.pow(m,0)-0; const v=m<6?1.1+(m-2)*1.2:Math.min(8.8,5.5+3.3*(1-Math.exp(-(m-6)/12)))-(m>60?(m-60)*.0068:0); d+=(i?"L":"M")+f(60+i*3.3)+" "+f(168-v*14.6); } return XY("Mass number","Binding energy")+`<path d="${d}" fill="none" stroke="#2E75D6" stroke-width="3.5"/>`; }};
C["n-capture#ec"]={p:"Determine what happens when a nucleus captures one of its own electrons.",
  art:t=>{ const u=go(t,1,2.6); return `<circle cx="180" cy="108" r="82" fill="none" stroke="#56616a" stroke-width="2.5"/>`+ncl(180,108,u>=1?3:4,u>=1?4:3,34)+beta(180,190,10)+(u<1?beta(180,26+u*56,10):""); }};
C["n-power#pp"]={p:"Determine how a nuclear power plant uses fission to produce electricity.",
  art:t=>`<path d="M60 186Q92 120 78 54H154Q140 120 172 186Z" fill="#dfe5e9" stroke="${INK}" stroke-width="3"/>`+[0,1,2].map(i=>{ const q=(t*.4+i/3)%1; return `<circle cx="${f(100+i*16+q*14)}" cy="${f(46-q*34)}" r="${f(8+q*8)}" fill="#eef3f6" stroke="#7a868d" stroke-width="1.5" opacity="${f(1-q)}"/>`; }).join("")+`<path d="M206 186V120A46 46 0 0 1 298 120V186Z" fill="#fff" stroke="${INK}" stroke-width="3"/><rect x="226" y="124" width="52" height="54" fill="#cbe6f8" stroke="${INK}" stroke-width="2.5"/>`+[0,1,2].map(i=>`<rect x="${234+i*15}" y="136" width="7" height="38" fill="#7a868d" stroke="${INK}" stroke-width="1.5"/>`).join("")+`<path d="M30 187H330" stroke="${INK}" stroke-width="3"/>`};
C["n-power#pl"]={p:"Label the parts of a nuclear power plant.",
  art:t=>C["n-power#pp"].art(0).replace(/<circle[^>]*\/>/g,"")+[[116,110],[252,104],[252,160]].map((q,i)=>show(go(t,.5+i*.5,.9+i*.5),box(q[0]-18,q[1]-14,36,28,"#fff")+big(q[0],q[1]+7,"?",19))).join("")};
C["n-power#eo"]={p:"Order the energy changes in a nuclear power plant.",
  art:t=>[0,1,2,3].map(i=>show(go(t,.2+i*.4,.6+i*.4),box(14+i*86,82,62,52,"#e2f4f8")+big(45+i*86,116,i===0?"1":"?",24)+(i?arrow2(-8+i*86,108,12+i*86):""))).join("")};
C["n-practice#a3"]={p:"Classify a nuclear equation as fission, fusion or decay.",art:bins(["Fission","Fusion","Decay"],{fs:19})};
C["n-uses#ic"]=C["n-practice#a7"]={p:"Choose the best radioisotope for a job.",
  art:t=>cards(t,[[20,40,98,70,"C-14","#e2f4f8",22],[131,40,98,70,"I-131","#e2f4f8",22],[242,40,98,70,"U-238","#e2f4f8",22]],{gap:.45})+show(go(t,1.7,2.2),big(180,164,"How old is this rock?",21))};
[["ab","acids and bases"],["ec","oxidation and reduction"]].forEach(q=>{ C[q[0]+"-practice#a0"]=Object.assign({},C["practice#a-ccc"],{}); });
/* ---- Unit 16 ---- */
/* a molecule drawn by the site's own structural (st) or skeletal (sk) drawing, inside a box */
const OM={}, om=(how,smi,x,y,w,h)=>{ const O=A.ORG; if(!O||!O.structSVG) return ""; const k=how+smi, r=OM[k]||(OM[k]=O[how==="sk"?"skelSVG":"structSVG"](O.from(smi),how==="sk"?{L:46,fs:17}:{L:54,fs:20})); const z=Math.min(1.35,w/r.W,h/r.H); return `<g transform="translate(${f(x+(w-r.W*z)/2)} ${f(y+(h-r.H*z)/2)}) scale(${z.toFixed(3)})">${r.svg}</g>`; };
const one=(how,smi,q,fs)=>t=>show(go(t,.2,.7),om(how,smi,30,14,300,142))+(q?show(go(t,1,1.5),big(180,194,q,fs||22)):"");
/* reactants, an arrow and a question mark */
const rxn=(a,b,q)=>t=>{ const two=b&&/^C[^l]/.test(b), Y=q?150:170; return show(go(t,.2,.7),two?om("st",a,6,8,186,112)+big(200,72,"+",28)+om("st",b,214,8,140,112):om("st",a,16,8,328,112)+(b?big(134,Y+9,"+ "+b,27):""))+show(go(t,.9,1.4),arrow2(b&&!two?188:140,Y,b&&!two?234:186)+big(b&&!two?258:212,Y+11,"?",36))+(q?show(go(t,1.5,2),big(180,207,q,18.5)):""); };
const CLS={
  halides:["halide","halides","CCCl","CC(Cl)C"],
  alcohols:["alcohol","alcohols","CCO","CC(O)C"],
  ethers:["ether","ethers","COC","CCOCC"],
  aldket:["aldehyde or ketone","aldehydes and ketones","CCC=O","CC(=O)C"],
  acids:["organic acid","organic acids","CC(=O)O","CCC(=O)O"],
  esters:["ester","esters","CC(=O)OC","CC(=O)OCC"],
  amines:["amine or amide","amines and amides","CCN","CC(=O)N"]};
Object.keys(CLS).forEach(k=>{ const [n,N,a,b]=CLS[k], an=/^[aeo]/.test(n)?"an":"a", P="oc-"+k+"#";
  C[P+"gf"]={p:"Identify the functional group in a molecule.",art:one("st",b,"Which part is the functional group?",19)};
  C[P+"sg"]={p:`Name ${an} ${n} one step at a time.`,art:one("st",b,"First: which carbon is number 1?",19)};
  C[P+"ng"]={p:`Write the names of ${N}.`,art:one("sk",b,"Name: ?",26)};
  C[P+"fw"]={p:`Write molecular and condensed formulas for ${N}.`,art:one("st",a,"Formula: ?",26)};
  C[P+"ds"]={p:`Draw structural formulas for ${N}.`,art:t=>show(go(t,.2,.7),box(80,18,200,46,"#e2f4f8")+big(180,49,({halides:"2-chloropropane",alcohols:"2-propanol",ethers:"diethyl ether",aldket:"propanone",acids:"propanoic acid",esters:"ethyl ethanoate",amines:"ethanamide"})[k],20))+show(go(t,1,1.5),`<path d="M70 136H290" stroke="${INK}" stroke-width="3" stroke-dasharray="18 26"/>`+[92,136,180,224,268].map(x=>"").join("")+["C","C","C"].map((c,i)=>`<circle cx="${100+i*80}" cy="136" r="20" fill="#fff"/>`+big(100+i*80,145,c,28)).join("")).replace(/^$/,"")};
  C[P+"ds"].art=t=>show(go(t,.2,.7),box(70,16,220,48,"#e2f4f8")+big(180,48,({halides:"2-chloropropane",alcohols:"2-propanol",ethers:"diethyl ether",aldket:"propanone",acids:"propanoic acid",esters:"ethyl ethanoate",amines:"ethanamide"})[k],21))+show(go(t,.9,1.4),box(70,84,220,116,"#fff")+big(180,156,"?",44));
  C[P+"dk"]={p:`Draw skeletal formulas for ${N}.`,art:one("sk",b,"Where are the carbon atoms?",20)};
  C[P+"meet"]={p:`Identify some common ${N} and their uses.`,art:t=>show(go(t,.2,.7),om("sk",a,16,40,150,120))+show(go(t,.9,1.4),om("sk",b,194,40,150,120))}; });
C["oc-ethers#sg"].art=one("st","CCOCC","First: which two chains?",20); C["oc-esters#sg"].art=one("st","CC(=O)OCC","First: which chain has the C=O?",19);

C["oc-intro#bc"]={p:"Build molecules, and determine how many bonds each element forms.",
  art:t=>{ const u=go(t,.4,2.6)*4, L=[[0,-52],[52,0],[0,52],[-52,0]]; return L.map((q,i)=>u>i?`<path d="M${180+q[0]*.36} ${100+q[1]*.36}L${180+q[0]*.78} ${100+q[1]*.78}" stroke="${INK}" stroke-width="3.5"/>`+big(180+q[0]*1.08,109+q[1]*1.08,"H",26):"").join("")+big(180,111,"C",34)+show(go(t,2.6,3),big(180,204,"4 bonds",22)); }};
C["oc-intro#ps"]={p:"Identify the properties of organic compounds.",art:bins(["Organic","Not organic"],{fs:20})};
C["oc-formulas#dm"]={p:"Compare the structural and skeletal drawings of the same molecule.",
  art:t=>show(go(t,.2,.7),om("st","CCCC",14,36,190,120))+show(go(t,1,1.5),om("sk","CCCC",222,56,124,80))+big(110,190,"Structural",18)+big(284,190,"Skeletal",18)};
C["oc-formulas#ft"]={p:"Identify four types of formulas for a molecule.",
  art:t=>cards(t,[[92,18,176,42,"C₃H₈","#e2f4f8",22],[92,68,176,42,"CH₃CH₂CH₃","#e2f4f8",20]],{gap:.6})+show(go(t,1.4,1.9),om("st","CCC",20,122,170,88))+show(go(t,2,2.5),om("sk","CCC",220,136,110,60))};
const FW=smi=>({p:"Write molecular and condensed formulas from a drawing.",art:one("st",smi,"C?H?",28)});
C["oc-formulas#fw"]=FW("CCC"); C["oc-practice#a3"]=FW("CC=C");
C["oc-hydrocarbons#sf"]={p:"Classify a hydrocarbon as an alkane, an alkene or an alkyne.",art:bins(["Alkane","Alkene","Alkyne"],{fs:19})};
C["oc-hydrocarbons#dh"]={p:"Draw hydrocarbons from their names.",
  art:t=>show(go(t,.2,.7),box(110,16,140,48,"#e2f4f8")+big(180,48,"ethene",24))+show(go(t,.9,1.4),box(70,84,220,116,"#fff")+big(180,156,"?",44))};
const BP={p:"Determine which of two substances has the higher boiling point.",
  art:t=>show(go(t,.2,.7),om("sk","CCCC",20,50,120,70)+big(80,166,"Butane",20))+show(go(t,.9,1.4),om("sk","CCCCCCCC",164,50,184,70)+big(256,166,"Octane",20))};
C["oc-series#wh"]=C["oc-practice#a8"]=BP;
C["oc-naming#sg"]={p:"Name a hydrocarbon one step at a time.",art:one("st","CC=CC","First: how many carbons?",20)};
C["oc-naming#nh"]={p:"Name straight-chain hydrocarbons.",art:one("sk","C=CCC","Name: ?",26)};
C["oc-naming#dw"]={p:"Draw a hydrocarbon as a structural formula and as a skeletal formula.",
  art:t=>show(go(t,.2,.7),box(110,14,140,46,"#e2f4f8")+big(180,45,"1-butene",22))+show(go(t,.9,1.4),box(20,78,152,96,"#fff")+big(96,138,"?",38)+box(188,78,152,96,"#fff")+big(264,138,"?",38)+big(96,200,"Structural",17)+big(264,200,"Skeletal",17))};
C["oc-branched#sg"]={p:"Name a branched hydrocarbon one step at a time.",art:one("st","CC(C)CC","Which chain is the longest?",20)};
C["oc-branched#nb"]={p:"Name branched hydrocarbons.",art:one("sk","CC(C)CC(C)C","Name: ?",26)};
C["oc-branched#db"]={p:"Draw branched hydrocarbons from their names.",
  art:t=>show(go(t,.2,.7),box(70,16,220,48,"#e2f4f8")+big(180,48,"2-methylbutane",22))+show(go(t,.9,1.4),box(70,84,220,116,"#fff")+big(180,156,"?",44))};
C["oc-rings#meet"]={p:"Identify some common ring molecules and their uses.",art:t=>show(go(t,.2,.7),om("sk","C1CCCCC1",24,40,140,120))+show(go(t,.9,1.4),om("sk","C1=CC=CC=C1",196,40,140,120))};
C["oc-rings#dr"]={p:"Draw ring molecules from their names.",
  art:t=>show(go(t,.2,.7),box(90,16,180,48,"#e2f4f8")+big(180,48,"cyclohexanol",22))+show(go(t,.9,1.4),box(70,84,220,116,"#fff")+big(180,156,"?",44))};
C["oc-rings#nr"]={p:"Name ring molecules.",art:one("sk","CC1CCCCC1","Name: ?",26)};
C["oc-fg#cy"]={p:"Determine whether a molecule has a carbonyl group.",art:bins(["Carbonyl","No carbonyl"],{fs:20})};
C["oc-fg#bg"]={p:"Observe how adding a functional group changes the name of a molecule.",
  art:t=>{ const i=Math.floor(t/1.3)%4; return om("st",["CC","CCO","CCCl","CCN"][i],40,20,280,120)+big(180,192,["ethane","ethanol","chloroethane","ethanamine"][i],24); }};
C["oc-isomers#ik"]={p:"Identify the difference between two isomers.",
  art:t=>show(go(t,.2,.7),om("st","CCO",10,34,164,120))+show(go(t,.9,1.4),om("st","COC",186,34,164,120))+show(go(t,1.6,2.1),big(180,194,"What is different?",21))};
const IH=(f,n)=>({p:"Draw every isomer of a molecular formula.",
  art:t=>show(go(t,.2,.7),big(180,62,f,46))+[0,1,2].slice(0,n).map(i=>show(go(t,.9+i*.4,1.3+i*.4),box(180-n*52+i*104+4,96,96,84,"#fff")+big(180-n*52+i*104+52,150,"?",34))).join("")});
C["oc-isomers#ih"]=IH("C₄H₁₀",2); C["oc-practice#a5"]=IH("C₅H₁₂",3);
C["oc-practice#a9"]={p:"Name an organic molecule one step at a time.",art:one("st","CC(O)CC","What kind of molecule is it?",20)};
C["oc-practice#a1"]={p:"Name organic molecules.",art:one("sk","CC(C)CC(=O)C","Name: ?",26)};
C["oc-practice#a2"]={p:"Draw molecules from their names.",
  art:t=>show(go(t,.2,.7),box(60,16,240,48,"#e2f4f8")+big(180,48,"2,2-dimethylpropane",21))+show(go(t,.9,1.4),box(70,84,220,116,"#fff")+big(180,156,"?",44))};
C["oc-practice#a4"]={p:"Identify the functional group in a molecule.",art:one("st","CC(=O)N","Which class is it?",21)};

const TK=smi=>({p:"Identify which bonds break and which bonds form in a reaction.",
  art:t=>show(go(t,.2,.7),om("st",smi,40,18,280,130))+show(go(t,1,1.5),big(180,194,"Which bonds break?",21))});
[["oc-cracking","CCCCCC"],["oc-eadd","CC=C"],["oc-elim","CCO"],["oc-lg","CCBr"],["oc-mech","CBr"],["oc-oxid","CCO"],["oc-polymer","C=C"],["oc-saponify","CC(=O)OC"],["oc-sn","CCBr"],["oc-reactions","C=C"]].forEach(q=>{ C[q[0]+"#tk"]=TK(q[1]); });
C["oc-eas#tk"]=Object.assign(TK("CCO"),{art:t=>show(go(t,.2,.7),om("sk","C1=CC=CC=C1",100,18,160,130))+show(go(t,1,1.5),big(180,194,"Which bonds break?",21))});
const PP=(smi,b)=>({p:"Predict the product of an organic reaction.",art:rxn(smi,b,"What will it make?")});
C["oc-practice#a6"]=PP("CC=C","H₂O");
C["oc-eadd#pp"]=PP("C=CCC","HCl");
C["oc-eas#pp"]={p:"Predict the product when a group is added to a benzene ring.",
  art:t=>show(go(t,.2,.7),om("sk","C1=CC=CC=C1",14,34,110,110)+big(150,98,"+",30)+big(206,99,"Br₂",26))+show(go(t,.9,1.4),arrow2(248,90,294)+big(328,102,"?",36))+show(go(t,1.5,2),big(180,194,"What will it make?",20))};
C["oc-elim#pp"]=PP("CC(Br)CC","KOH");
C["oc-oxid#pp"]=PP("CC(O)CC","[O]");
const LV=(p,a,b)=>({p,art:rxn(a,b,"What will it make?")});
C["oc-addition#lv"]=LV("Predict the products of addition reactions.","C=C","Br₂");
C["oc-substitution#lv"]=LV("Predict the products of substitution reactions.","CC","Cl₂");
C["oc-condense#lv"]=LV("Predict the products of condensation reactions.","CC(=O)O","CN");
C["oc-esterify#lv"]=LV("Predict the ester that forms from an acid and an alcohol.","CC(=O)O","CO");
C["oc-etherify#lv"]=LV("Predict the ether that forms from two alcohols.","CO","CO");
const SM=(p,smi,b)=>({p,art:rxn(smi,b,"Try different molecules")});
C["oc-combustion#sim"]=SM("Burn different molecules, and compare the products.","CCC","O₂");
C["oc-cracking#sim"]=SM("Break large alkanes into smaller molecules.","CCCCCC","");
C["oc-ferment#sim"]={p:"Determine the products of fermentation.",
  art:t=>beak(110,44,140,140,.75,[0,1,2,3,4].map(i=>{ const q=(t*.35+i/5)%1; return `<circle cx="${132+i*24}" cy="${f(174-q*88)}" r="${4+i%2*2}" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`; }).join(""),"#f1dca0")+big(180,206,"Sugar, water and yeast",17)};
C["oc-oxid#sim"]=SM("Compare how different alcohols react with an oxidizing agent.","CCO","[O]");
C["oc-polymer#sim"]=SM("Form a polymer from small molecules.","C=C","");
C["oc-saponify#sim"]={p:"Make soap from a fat and a strong base.",
  art:t=>show(go(t,.2,.7),box(24,66,110,60,"#fff3df")+big(79,104,"Fat",24)+big(156,106,"+",30)+box(178,66,84,60,"#e2f4f8")+big(220,104,"NaOH",20))+show(go(t,.9,1.4),arrow2(272,96,306)+big(333,108,"?",36))+show(go(t,1.6,2.1),big(180,186,"Which product is the soap?",20))};
const RL=(p)=>({p,art:rxn("CC=C","Cl₂","Build it, then react it")});
C["oc-reactions#rl"]=RL("Build a molecule, and determine how it reacts.");
C["oc-practice#a0"]=RL("Predict the products of organic reactions, and test each prediction.");
C["oc-sn#rl"]={p:"Compare the steps of substitution reactions with different molecules.",art:rxn("CCBr","OH⁻","One step or two?")};
C["oc-combustion#fe"]={p:"Predict the products of combustion, and balance the equation.",art:eq2("C₃H₈ + ? O₂ → ? + ?","How much oxygen does it need?",28)};
C["oc-combustion#ci"]={p:"Classify combustion as complete or incomplete.",art:bins(["Complete","Incomplete"],{fs:20})};
C["oc-cracking#fe"]={p:"Use conservation of atoms to determine a missing product.",art:eq2("C₈H₁₈ → C₆H₁₄ + ?","What is missing?",31)};
C["oc-ferment#fe"]={p:"Complete the equation for fermentation.",art:eq2("C₆H₁₂O₆ → 2? + 2?","Where do the 6 carbons go?",30)};
C["oc-ferment#sf"]={p:"Distinguish between saponification, fermentation and esterification.",
  art:t=>cards(t,[[60,20,240,46,"Saponification","#e2f4f8",20],[60,80,240,46,"Fermentation","#e2f4f8",20],[60,140,240,46,"Esterification","#e2f4f8",20]],{gap:.45})};
C["oc-saponify#fe"]={p:"Balance the equation for making soap.",art:eq2("Fat + ? NaOH → glycerol + ? soap","How many of each?",21)};
C["oc-addition#sa"]={p:"Classify a reaction as substitution or addition.",art:bins(["Substitution","Addition"],{fs:20})};
C["oc-polymer#pt"]={p:"Classify a polymer as an addition polymer or a condensation polymer.",art:bins(["Addition","Condensation"],{fs:19})};
const RS={p:"Classify organic reactions by family.",
  art:t=>cards(t,[[24,30,150,50,"Combustion","#e2f4f8",18],[186,30,150,50,"Substitution","#e2f4f8",18],[24,96,150,50,"Addition","#e2f4f8",18],[186,96,150,50,"Condensation","#e2f4f8",18]],{gap:.35})+show(go(t,1.8,2.3),big(180,192,"Which family is it?",21))};
C["oc-reactions#rs"]=C["oc-practice#a7"]=RS;
C["oc-oxid#pt"]={p:"Classify an alcohol as primary, secondary or tertiary.",art:bins(["Primary","Secondary","Tertiary"],{fs:17.5})};
const AG=(smi,q)=>({p:"Draw curved arrows to show where electrons move.",
  art:t=>{ const u=go(t,.8,2.2); return big(70,120,"HO⁻",30)+big(268,120,"CH₃–Br",30)+`<circle cx="50" cy="86" r="4" fill="${INK}"/><circle cx="62" cy="86" r="4" fill="${INK}"/><path d="M60 74Q130 0 ${218} 84" fill="none" stroke="#c40000" stroke-width="4" stroke-dasharray="${f(220*u)} 400"/>`+show(u>=1?1:0,`<path d="M223 92L207 84L219 72Z" fill="#c40000"/>`)+big(180,204,"Where does the pair go?",20); }});
["oc-eadd","oc-elim","oc-lg","oc-mech","oc-sn"].forEach(k=>{ C[k+"#ag"]=AG("CBr"); });
C["oc-eadd#ag"]=Object.assign({},C["oc-eadd#ag"],{art:t=>show(go(t,.2,.7),om("st","C=C",20,34,170,120)+big(222,102,"+",30)+big(286,102,"H–Br",28))+show(go(t,1,1.5),big(180,194,"Which electrons move first?",20))});
C["oc-lg#gp"]={p:"Classify a group as a good or poor leaving group.",art:bins(["Good","Poor"],{fs:23})};
C["oc-lg#wl"]={p:"Predict whether a substitution or elimination will happen.",art:bins(["Reacts","No reaction"],{fs:20})};
C["oc-mech#ne"]={p:"Classify a particle as a nucleophile or an electrophile.",art:bins(["Nucleophile","Electrophile"],{fs:19})};
C["oc-mech#sg"]={p:"Identify the atoms that donate and accept electrons in a reaction.",art:rxn("CBr","OH⁻","Which atom gives the electrons?")};
C["oc-sn#sw"]={p:"Determine whether a molecule reacts by SN1 or SN2.",art:bins(["SN1","SN2"],{fs:24})};

/* the animations and simple models show a copy of their own first picture */
const SAY=(k,p)=>{ C[k]={p}; };
SAY("oc-addition#bm","Observe how a double bond changes in an addition reaction.");
SAY("oc-substitution#bm","Observe how one atom replaces another in a substitution reaction.");
SAY("oc-combustion#bm","Observe how the atoms in a fuel are rearranged when it burns.");
SAY("oc-combustion#ma","Trace each atom through a combustion reaction.");
SAY("oc-condense#bm","Observe how two molecules join and produce water.");
SAY("oc-esterify#bm","Observe how an acid and an alcohol form an ester.");
SAY("oc-etherify#bm","Observe how two alcohols form an ether.");
SAY("oc-polymer#bm","Observe how small molecules link into a polymer.");
SAY("oc-polymer#mp","Observe which bonds change as a polymer forms.");
SAY("oc-cracking#bm","Observe how a long alkane breaks into two smaller molecules.");
SAY("oc-cracking#mk","Trace the atoms as an alkane is cracked.");
SAY("oc-saponify#bm","Observe how a base breaks a fat into soap and glycerol.");
SAY("oc-saponify#ms","Trace the atoms as soap forms.");
SAY("oc-ferment#bm","Trace the carbon atoms in sugar during fermentation.");
SAY("oc-mech#bm","Observe how a nucleophile bonds to an electrophile.");
SAY("oc-mech#ma","Interpret the steps of a reaction mechanism.");
SAY("oc-lg#bm","Observe the electrons that a leaving group takes with it.");
SAY("oc-lg#ma","Identify when the leaving group leaves in a mechanism.");
SAY("oc-sn#bm","Observe how a nucleophile replaces a leaving group.");
SAY("oc-sn#ma","Compare the SN1 and SN2 mechanisms.");
SAY("oc-elim#bm","Observe how a double bond forms in an elimination.");
SAY("oc-elim#ma","Compare the E1 and E2 mechanisms.");
SAY("oc-eadd#bm","Observe the two steps of an electrophilic addition.");
SAY("oc-eadd#ma","Trace the electrons in an electrophilic addition.");
SAY("oc-eas#bm","Observe how a group replaces a hydrogen on benzene.");
SAY("oc-eas#mb","Trace the electrons in an aromatic substitution.");
SAY("oc-oxid#bm","Observe what an oxidizing agent takes from an alcohol.");
SAY("oc-oxid#ma","Compare the oxidation of different alcohols.");
SAY("oc-reactions#bm","Compare the main types of organic reactions.");
C["oc-ferment#bm"].art=t=>show(go(t,.2,.7),[0,1,2,3,4,5].map(i=>(i?`<path d="M${40+i*56-42} 84H${40+i*56-14}" stroke="${INK}" stroke-width="5"/>`:"")).join("")+[0,1,2,3,4,5].map(i=>atom(40+i*56,84,19,"C")).join("")+big(180,136,"The carbon atoms in glucose",18))+show(go(t,1.2,1.7),big(180,188,"Where do they go?",22));
C["ec-redox#give"]={p:"Balance the electrons lost and gained in a redox reaction.",
  art:t=>{ const u=go(t,.8,2.4); return atom(84,108,34,"Zn")+atom(276,60,30,"Ag")+show(go(t,2.4,2.9),atom(276,154,30,"Ag"))+beta(128+u*104,92-u*28,9)+beta(128,126,9); }};
C["ec-nernst#nx"]={p:"Calculate the voltage of a cell when the ions are not at 1 M.",
  art:t=>show(go(t,.2,.7),big(180,84,"E = E° − (RT/nF) ln Q",28))+["Q = ?","n = ?","T = ?"].map((q,i)=>show(go(t,1.1+i*.45,1.5+i*.45),box(18+i*112,140,100,44,"#e2f4f8")+big(68+i*112,169,q,19))).join("")};
/* these cards show a copy of the activity's own picture */
C["ab-ph#phx"]={p:"Determine how the concentrations of hydronium and hydroxide ions change with pH."};
C["ab-poh#pohs"]={p:"Determine how the concentrations of hydronium and hydroxide ions change with pOH."};
C["ab-neutral#nq"]={p:"Identify neutralization reactions from their equations."};
C["e-ice#ice2"]={p:"Complete an ICE table and use it to solve an equilibrium problem."};
C["ec-activity#mr"]={p:"Use the activity series to predict whether a reaction will happen."};
C["k-collision#cs"]={p:"Determine how temperature, concentration and a catalyst affect the rate of a reaction."};
C["n-uses#ue"]={p:"Identify radioisotopes that are used in everyday objects."};
C["sol-dissolve#dis"]={p:"Compare the particles of salt, sugar and ink as they dissolve in water."};
C["sol-molarity#ml"]={p:"Prepare a solution of a given molarity."};
C["sol-molarity#calcpad"]={p:"Set up a molarity calculation and show your work."};
C["sol-percent#pgrid"]={p:"Determine how the size of a sample affects its percent concentration."};
C["th-enthalpy#dh"]={p:"Determine the new ΔH when an equation is reversed or multiplied."};
C["th-entropy#el"]={p:"Determine how phase, temperature and the number of particles affect entropy."};
C["th-laws#t"]={p:"Determine the entropy of a perfect crystal at absolute zero."};
})();
