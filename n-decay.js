/* n-decay.js: the pictures and activities of "Radiation and Radioactive Decay" (n-decay.html). Load after site.js.
   AS.DECAY.figHero(), figKinds(), Play(el), figNucleus(), figDose(el), figTouch()   pictures in the notes
   AS.DECAY.Rays(host)      light of any wavelength, or fast electrons from a nucleus, sent at a hydrogen atom or past a magnet
   AS.DECAY.Plates(host)    Becquerel's wrapped photographic plates: put crystals and a copper cross on a plate, predict, develop
   AS.DECAY.Stop(host)      a Geiger counter beside a tube of cesium chloride: cool, melt, dissolve, react, double or remove the sample
   AS.DECAY.Curie(host)     Marie Curie's readings of 1898: find the pattern, predict a mineral, explain the difference
   Equipment is from AS.LABEQ, particles from AS.P, graphs from AS.PLOT, directions from AS.TASK. */
(function(){
"use strict";
const A=window.AS; if(!A||!A.U7||!A.NUC||!A.LABEQ) return;
const T=A.U7, N=A.NUC, EQ=A.LABEQ, D=A.DECAY={};
const INK="#1b2328", GRAY="#5f6b72", BETA="#FF0000", HIGH="#7048e8", LINE="#c9d1d6", DARK="#3b332e";
/* on a phone the pictures are drawn smaller, so their words are made larger */
const SMALL=innerWidth<600, K=SMALL?1.3:1;
const t=(x,y,s,o={})=>T.t(x,y,s,Object.assign({math:false,w:600},o,{fs:(o.fs||16)*K}));
const lines=(x,y,a,o={})=>a.map((s,i)=>t(x,y+i*(o.gap||19)*K,s,o)).join("");
const q$=(h,k)=>h.querySelector(`[data-r="${k}"]`);

const css=document.createElement("style"); css.textContent=`
.nd-row{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start;justify-content:center;margin:10px 0}
.nd-pic{flex:1 1 380px;max-width:640px;min-width:0}.nd-pic svg{display:block;width:100%;height:auto;touch-action:pan-y}
.nd-side{flex:1 1 280px;min-width:0;display:flex;flex-direction:column;gap:12px}
.nd-side h4,.nd-q h4{margin:0;font-size:16px}
.nd-drag{cursor:grab;touch-action:none}.nd-drag:focus-visible{outline:3px solid #1b2328;outline-offset:2px}
.nd-opts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.nd-opts button{background:#fff;border:2px solid var(--teal);border-radius:8px;padding:6px 6px 8px;font:600 14px/1.25 var(--f-body);color:var(--ink);cursor:pointer;display:flex;flex-direction:column;gap:6px;align-items:center}
.nd-opts button:hover:not(:disabled){background:#E7F6F9}.nd-opts button[aria-pressed=true]{background:#CDEAF3;border-color:#0E5F72;box-shadow:0 0 0 1.5px #0E5F72}
.nd-opts button:disabled{cursor:default}.nd-opts svg{width:100%;max-width:92px;height:auto}
.nd-done{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin:6px 0 0}.nd-done:empty{display:none}
.nd-card{border:1.5px solid var(--line);border-radius:8px;background:#fff;padding:10px;width:176px;font-size:14px;line-height:1.35;text-align:center;color:var(--ink)}
.nd-card svg{display:block;width:104px;height:auto;margin:0 auto 8px}.nd-card b{display:block}
.nd-q{border:1.5px solid var(--line);border-left:5px solid var(--teal);border-radius:8px;background:#fff;padding:14px 16px;margin:16px 0 0;display:flex;flex-direction:column;gap:12px;color:var(--ink)}
.nd-q>p{margin:0;font-size:20px;line-height:1.35;font-weight:600;max-width:1050px}.nd-q>.nd-n{font-size:16px;font-weight:400}
.nd-ch{display:flex;flex-wrap:wrap;gap:8px}.nd-ch button{background:#fff;border:2px solid var(--teal);border-radius:8px;min-height:40px;padding:8px 14px;font:500 16px/1.3 var(--f-body);color:var(--ink);cursor:pointer;text-align:left}
.nd-ch button:hover:not(:disabled){background:#E7F6F9}.nd-ch button[aria-pressed=true]{background:#CDEAF3;border-color:#0E5F72}
.nd-ch button.ok{background:#E3F6EA;border-color:#00843C}.nd-ch button.no{background:#FDE8E8;border-color:#C40000}.nd-ch button:disabled{cursor:default}
.nd-q textarea{font:400 16px/1.45 var(--f-body);color:var(--ink);border:2px solid #7D8A92;border-radius:8px;padding:9px 11px;width:100%;min-height:92px;resize:vertical;box-sizing:border-box}
.nd-q input{font:400 18px/1.2 var(--f-body);width:92px;border:2px solid #7D8A92;border-radius:8px;padding:7px 9px;text-align:center}
.nd-in{display:flex;flex-wrap:wrap;align-items:center;gap:12px;font-size:16px}
.nd-m{border:1.5px solid;border-radius:8px;padding:9px 13px;font-size:16px;line-height:1.4}.nd-m:empty{display:none}
.nd-m.tip{color:var(--ink);background:#F5FAFB;border-color:#CFDDE1}.nd-m.good{color:#00843C;background:#E3F6EA;border-color:#00843C}.nd-m.bad{color:#C40000;background:#FDE8E8;border-color:#C40000}.nd-m.yet{color:#8A4B00;background:#FFF4D6;border-color:#B26A00}
.nd-key{border:1.5px solid var(--line);border-radius:8px;background:#F5FAFB;padding:11px 14px;font-size:16px;line-height:1.45}.nd-key p{margin:0 0 6px;max-width:none}.nd-key ul{margin:0;padding-left:20px}
.nd-note{font-size:14px;color:var(--gray,#5f6b72);margin:8px 0 0;max-width:1050px}
.nd-tests{display:flex;flex-wrap:wrap;gap:8px}.nd-tests button{background:#fff;border:2px solid var(--teal);border-radius:8px;min-height:40px;padding:6px 13px;font:500 16px/1.25 var(--f-body);color:var(--ink);cursor:pointer}
.nd-tests button:hover:not(:disabled){background:#E7F6F9}.nd-tests button[aria-pressed=true]{background:#CDEAF3;border-color:#0E5F72;box-shadow:0 0 0 1.5px #0E5F72}.nd-tests button.did::after{content:" ✓";color:#00843C;font-weight:700}
.nd-tests button:disabled{cursor:default;opacity:.6}
.nd-pics{justify-content:center}.nd-pics button{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:5px;width:118px;min-height:104px;padding:7px 6px;font-size:14px;touch-action:none;cursor:grab}.nd-pics svg{height:50px;width:auto;max-width:92px;display:block;pointer-events:none}
.nd-ghost{position:fixed;z-index:60;pointer-events:none;opacity:.92;background:#fff;border:2px solid #0E5F72;border-radius:8px;padding:6px}.nd-ghost svg{height:60px;width:auto;display:block}.nd-over{outline:3px dashed #0E5F72;outline-offset:3px;border-radius:4px}
@keyframes nd-dev{from{opacity:0}}.nd-card.new svg .dk{animation:nd-dev 1.8s ease-out}@media(prefers-reduced-motion:reduce){.nd-card.new svg .dk{animation:none}}
.nd-sl{display:flex;flex-direction:column;gap:6px;margin:8px 0}.nd-sl input[type=range]{width:100%;height:30px;margin:0;accent-color:#0E5F72;cursor:pointer}.nd-sl .ends{display:flex;justify-content:space-between;font-size:14px;color:#5f6b72}
.nd-read{display:flex;flex-wrap:wrap;gap:6px 28px;font-size:16px;justify-content:center;margin:8px 0}
.nd-play{text-align:center}.nd-play .btn{margin:4px 0 8px}
.nd-tb td,.nd-tb th{white-space:normal}.nd-wrap{overflow-x:auto;margin-top:12px}
@media(max-width:560px){.nd-opts{grid-template-columns:repeat(2,minmax(0,1fr))}.nd-card{width:calc(50% - 6px);box-sizing:border-box}.nd-tests button,.nd-ch button{min-height:44px}.nd-pics button{width:calc(33.3% - 6px);touch-action:manipulation}.nd-tb th,.nd-tb td{padding:7px 5px!important}.lab table.nt.nd-tb th,.lab table.nt.nd-tb td{font-size:14px}}`;
document.head.appendChild(css);

/* one message bar: say(kind, html) with kind tip, good, bad or yet */
const bar=el=>(k,h)=>{ el.className="nd-m "+k; el.innerHTML=h; };

/* a written question: students write first, then compare with a sample answer and its key points */
D.write=(host,o)=>{ const b=A.h("div",{class:"nd-q"}); b.innerHTML=`<p>${o.q}</p>${o.ask?`<p class="nd-n">${o.ask}</p>`:""}<textarea aria-label="Your answer"></textarea><div><button type="button" class="btn">Compare with a sample answer</button></div><div class="nd-m" aria-live="polite"></div><div class="nd-key" hidden></div>`;
  host.appendChild(b); const ta=b.querySelector("textarea"), say=bar(b.querySelector(".nd-m")), key=b.querySelector(".nd-key");
  b.querySelector("button").addEventListener("click",()=>{ if(ta.value.trim().split(/\s+/).length<6){ say("yet","<b>Not yet.</b> Write your own explanation first, in a sentence or two."); return; }
    b.querySelector(".nd-m").textContent=""; key.hidden=false; key.innerHTML=`<p><b>Sample answer:</b> ${o.model()}</p><p><b>Check that your answer includes:</b></p><ul>${o.has.map(x=>`<li>${x}</li>`).join("")}</ul>`; if(o.done) o.done(); });
  return b; };
/* a question with choices. o.ch: [[words, right?, hint]] */
D.choose=(host,o)=>{ const b=A.h("div",{class:"nd-q"}); b.innerHTML=`<p>${o.q}</p><div class="nd-ch">${o.ch.map((c,i)=>`<button type="button" data-i="${i}">${c[0]}</button>`).join("")}</div><div class="nd-m tip" aria-live="polite">Choose the best answer.</div>`;
  host.appendChild(b); const say=bar(b.querySelector(".nd-m")), B=[...b.querySelectorAll("[data-i]")];
  B.forEach((x,i)=>x.addEventListener("click",()=>{ const c=o.ch[i]; if(c[1]){ B.forEach(y=>{ y.disabled=true; y.classList.remove("no"); }); x.classList.add("ok"); say("good",`<b>Correct.</b> ${c[2]}`); if(o.done) o.done(); } else { x.classList.add("no"); say("bad",`<b>Not quite.</b> ${c[2]}`); } }));
  return b; };

/* ===================== pictures in the notes ===================== */
/* ten particles of one nucleus, always in the same places, so that one of them can be seen to change. k: 0 neutron, 1 proton */
const SPOT=[[-14,-40],[6,-25],[32,-22],[-32,-8],[-41,16],[-10,14],[13,-2],[20,22],[41,10],[-4,37]], BE=[0,0,0,1,0,0,1,1,1,0];
const ten=(cx,cy,first,R=15)=>SPOT.map(([x,y],i)=>i===1?"":(BE[i]?A.P.proton:A.P.neutron)(cx+x*R/15,cy+y*R/15,R)).join("")+(first?A.P.proton:A.P.neutron)(cx+SPOT[1][0]*R/15,cy+SPOT[1][1]*R/15,R);
/* the decay of beryllium-10. u: null = before and after; 0 to 1 = playing */
const decayPic=u=>{ const W=640,H=286+(SMALL?14:0), ky=SMALL?284:270, done=u==null||u>=.42, sh=u!=null&&u<.42?Math.sin(u*90)*2.2*(u/.42):0; let g=ten(118,122,0)+ten(398+sh,122,done);
  g+=T.arrow(208,122,300,122,INK,3.4,13)+t(254,106,"decay",{fs:16})+t(118,30,"unstable nucleus",{fs:16,w:700})+t(398,30,done?"new nucleus":"unstable nucleus",{fs:16,w:700});
  if(u==null) g+=T.arrow(505,82,600,46,BETA,3,12)+A.P.electron(492,88,10); else if(done){ const v=Math.min(1,(u-.42)/.58); g+=A.P.electron(404+v*250,97-v*66,10); }
  if(done) g+=t(562,100,"radiation",{fs:16,w:700})+t(562,SMALL?126:120,"(an electron)",{fs:14});
  g+=lines(118,222,["beryllium-10","4 protons, 6 neutrons"],{fs:14})+lines(398,222,done?["boron-10","5 protons, 5 neutrons"]:["beryllium-10","4 protons, 6 neutrons"],{fs:14});
  g+=A.P.proton(SMALL?218:232,ky,8)+t(SMALL?232:246,ky+5,"proton",{fs:14,a:"start"})+A.P.neutron(338,ky,8)+t(352,ky+5,"neutron",{fs:14,a:"start"});
  return T.svg(W,H,g,"An unstable beryllium-10 nucleus decays. One neutron becomes a proton, a boron-10 nucleus is left, and an electron leaves as radiation",{w:W}); };
D.Play=el=>{ el.innerHTML=`<div class="nd-play"><div data-r="p">${decayPic()}</div><button type="button" class="btn sm">Watch the nucleus decay</button></div>`; const p=q$(el,"p"), b=el.querySelector("button"); let on=false;
  b.addEventListener("click",()=>{ if(on) return; on=true; b.disabled=true; const t0=performance.now(); (function f(){ const u=(performance.now()-t0)/3200; if(!el.isConnected) return; if(u>=1){ on=false; b.disabled=false; b.textContent="Watch again"; p.innerHTML=decayPic(); return; } p.innerHTML=decayPic(Math.max(0,u)); requestAnimationFrame(f); })(); }); };

/* a nucleus that gives off both kinds of radiation */
D.figHero=()=>{ const W=640,H=300,V=A.WAVE; let g=N.nucleus(150,150,9,12,17,"nd1");
  g+=V.photon(372,88,-12,{c:V.HIGH,w:24,L:128,amp:10})+A.P.electron(262,190,12)+T.arrow(282,195,376,218,BETA,3.6,14);
  g+=t(512,72,"waves",{fs:22,w:700})+t(512,98,"such as gamma rays",{fs:16})+t(512,222,"particles",{fs:22,w:700})+t(512,248,"such as fast electrons",{fs:16})+t(150,270,"unstable nucleus",{fs:16,w:700});
  return T.svg(W,H,g,"An unstable nucleus gives off radiation. Some of it is waves, such as gamma rays, and some is particles, such as fast electrons",{w:W}); };

/* two kinds of radiation: light, in order of energy, and particles */
const BAND=[["radio waves",72,"#adb5bd"],["microwaves",60,"#adb5bd"],["infrared light",50,A.WAVE.IR],["visible light",38,A.WAVE.color(530)],["ultraviolet light",30,A.WAVE.HIGH],["X-rays",26,A.WAVE.HIGH],["gamma rays",22,A.WAVE.HIGH]];
D.figKinds=()=>{ const st=SMALL, W=st?330:660, H=st?600:346, V=A.WAVE, z=(x,y,w,o={})=>T.t(x,y,w,Object.assign({math:false,w:600,fs:16},o)), box=(x,y,h)=>`<rect x="${x}" y="${y}" width="314" height="${h}" rx="10" fill="#F5FAFB" stroke="#CFDDE1" stroke-width="1.5"/>`; let g=box(8,8,330);
  g+=z(165,36,"Light",{fs:18,w:700})+z(165,58,"electromagnetic radiation",{fs:14});
  BAND.forEach(([n,w,c],i)=>{ const y=90+i*36; g+=V.beam(26,138,y,{w,c,amp:9})+z(152,y+5,n,{a:"start"}); });
  g+=T.arrow(302,84,302,312,GRAY,2,9)+`<g transform="translate(294 198) rotate(-90)">${z(0,0,"more energy per photon",{fs:12,c:GRAY})}</g>`;
  const ox=st?8:338, oy=st?346:8, cx=ox+157, h=st?246:330, k=st?0:34; g+=box(ox,oy,h)+z(cx,oy+28,"Particles",{fs:18,w:700})+z(cx,oy+50,"matter moving at high speed",{fs:14});
  const y1=oy+98+k, y2=oy+178+k*1.6; g+=A.P.electron(ox+42,y1,10)+T.arrow(ox+58,y1,ox+124,y1,BETA,3,11)+z(ox+138,y1-3,"fast electron",{a:"start"})+z(ox+138,y1+15,"from beryllium-10",{fs:14,a:"start"});
  g+=A.P.proton(ox+34,y2-8,10)+A.P.neutron(ox+50,y2-9,10)+A.P.neutron(ox+33,y2+8,10)+A.P.proton(ox+49,y2+8,10)+T.arrow(ox+68,y2,ox+124,y2,"#e8590c",3,11)+z(ox+138,y2-3,"fast helium nucleus",{a:"start"})+z(ox+138,y2+15,"from uranium-238",{fs:14,a:"start"});
  return T.svg(W,H,g,"Radiation can be light, from radio waves with the least energy per photon to gamma rays with the most, or particles, such as fast electrons and fast helium nuclei",{w:W}); };

/* where each kind of change happens: the electrons or the nucleus */
D.figNucleus=()=>{ const W=SMALL?440:640,H=SMALL?372:270, cx=W/2, cy=SMALL?186:132; let g="";
  [46,96].forEach(r=>{ g+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${LINE}" stroke-width="1.6"/>`; });
  g+=N.nucleus(cx,cy,4,6,8,"nd3"); [[46,200],[46,20],[96,150],[96,330]].forEach(([r,a])=>{ const q=a*Math.PI/180; g+=A.P.electron(cx+r*Math.cos(q),cy+r*Math.sin(q),8); });
  const say=SMALL?(x,y,s,o)=>T.t(x,y,s,Object.assign({math:false,w:600},o)):t;
  if(SMALL) g+=say(cx,24,"Chemical reactions change the electrons",{fs:18,w:700})+say(cx,48,"Heating or dissolving moves whole atoms",{fs:16})+`<path d="M104 60L${cx-96*Math.cos(.52)-6} ${cy-96*Math.sin(.52)-6}M322 306L${cx+18} ${cy+24}" stroke="${GRAY}" stroke-width="1.6" fill="none"/>`+say(cx,326,"Radioactive decay changes the nucleus",{fs:18,w:700})+say(cx,358,"The nucleus is drawn much larger than it really is.",{fs:14,c:GRAY,w:500});
  else {
  g+=`<path d="M196 92L${cx-96*Math.cos(.52)-13} ${cy+96*Math.sin(.52)-14}" stroke="${GRAY}" stroke-width="1.6" fill="none"/>`;
  g+=lines(102,48,["Chemical reactions","change the electrons"],{fs:16,w:700})+lines(102,92,["Heating or dissolving","moves whole atoms"],{fs:14});
  g+=`<path d="M446 146L${cx+30} ${cy+4}" stroke="${GRAY}" stroke-width="1.6" fill="none"/>`;
  g+=lines(540,140,["Radioactive decay","changes the nucleus"],{fs:16,w:700});
  g+=t(320,258,"The nucleus is drawn much larger than it really is.",{fs:14,c:GRAY,w:500});
  }
  return T.svg(W,H,g,"In an atom, chemical reactions change the electrons and radioactive decay changes the nucleus",{w:W}); };

/* average dose for a person in the United States (NCRP Report 160 and Health Physics Society) */
D.figDose=el=>A.PLOT.mount(el,A.PLOT.pie({W:600,H:300,title:"Average radiation dose in the United States",aria:"Pie graph of the average radiation dose in the United States: medical procedures 48%, radon and other gases breathed in 37%, space 5%, food and water 5%, rocks, soil and other sources 5%",digits:0,
  parts:[["medical procedures",48],["gases breathed in, mostly radon",37],["space",5],["food and water",5],["rocks, soil and other",5]].map(([name,v])=>({name,v}))}));

/* exposed: radiation passes through. Contaminated: radioactive material is on or in the body */
D.figTouch=()=>{ const W=640,H=322+(SMALL?6:0), p=EQ.person({h:214}), p2=EQ.person({h:214}); let g=`<line x1="320" y1="14" x2="320" y2="300" stroke="${LINE}" stroke-width="1.5"/>`;
  g+=t(160,28,"Exposed",{fs:18,w:700})+t(480,28,"Contaminated",{fs:18,w:700});
  const px=160-p.w/2, py=48; [108,146,184].forEach(y=>{ g+=A.WAVE.beam(14,300,y,{w:22,c:HIGH,amp:7}); }); g+=EQ.at(p,px,py)+[108,146,184].map(y=>T.arrow(286,y,306,y,HIGH,3,12)).join("");
  g+=EQ.at(p2,480-p2.w/2,py); const cx=480, dots=[[-20,70],[-8,90],[12,76],[-28,112],[28,100],[4,108],[-11,140],[13,150],[-12,178],[13,186],[-14,58],[16,58]];
  g+=dots.map(([x,y])=>`<circle cx="${cx+x}" cy="${py+y*.97}" r="4.2" fill="#ffd43b" stroke="${INK}" stroke-width="1.3"/>`).join("");
  g+=lines(160,286,["Radiation reaches the body.","No radioactive atoms stay behind."],{fs:14})+lines(480,286,["Radioactive atoms are on or in","the body and keep decaying."],{fs:14});
  return T.svg(W,H,g,"A person who is exposed has radiation passing through. A person who is contaminated has radioactive material on the body",{w:W}); };

/* ===================== light and particles, sent at an atom or past a magnet ===================== */
/* wavelength limits of each kind of light in log10(m), the same as AS.EMREG. Energy of a photon = hc/wavelength. A hydrogen atom needs 13.598 eV = 2.18 x 10^-18 J (CRC Handbook) */
const LIM=[[3,-1],[-1,-2.95],[-2.95,-6.155],[-6.155,-6.398],[-6.398,-8],[-8,-11],[-11,-13]], NEED_J=2.1787e-18, HC=1.98645e-25;
const LNAME=["Radio waves","Microwaves","Infrared","Visible light","Ultraviolet","X-rays","Gamma rays"];
const sci=v=>{ let e=Math.floor(Math.log10(v)), m=(v/Math.pow(10,e)).toFixed(1); if(m==="10.0"){ m="1.0"; e++; } return `${m} × 10<sup>${String(e).replace("-","−")}</sup>`; };
D.Rays=host=>{ let part=false, pos=350, many=false, mag=false, busy=false, asked=0; const L=[...LNAME.map(()=>({a:null,m:null})),{a:null,m:null}];
  host.innerHTML=`<div class="lab-b"><p class="lab-purpose"><b>Purpose:</b> Find out which radiation can remove an electron from an atom, and how particles are different from light.</p><div data-r="task"></div>
   <div class="controls"><span class="ctl-label">Radiation</span><div class="seg" role="group" aria-label="Radiation"><button type="button" data-k="0">Light</button><button type="button" data-k="1">Fast electrons from beryllium-10</button></div></div>
   <div data-r="li"><div class="nd-tests" role="group" aria-label="Type of light">${LNAME.map((n,i)=>`<button type="button" data-l="${i}">${n}</button>`).join("")}</div>
    <div class="nd-sl"><input type="range" min="0" max="700" step="1" aria-label="Wavelength of the light"><div class="ends"><span>longer wavelength</span><span>shorter wavelength</span></div></div></div>
   <div class="controls"><span class="ctl-label">Send it</span><div class="seg" role="group" aria-label="Target"><button type="button" data-g="0">At a hydrogen atom</button><button type="button" data-g="1">Past a magnet</button></div><span class="ctl-label">Number</span><div class="seg" role="group" aria-label="Number"><button type="button" data-n="0">1</button><button type="button" data-n="1">6</button></div><button type="button" class="btn" data-r="go">Send</button></div>
   <div class="nd-read" data-r="e" aria-live="polite"></div>
   <div class="nd-pic" style="flex:none;width:100%;max-width:760px;margin:0 auto"><svg data-r="s" role="img" aria-label="Radiation is sent from the left"></svg></div>
   <div class="nd-m tip" data-r="m" aria-live="polite" style="margin-top:10px"></div>
   <div class="nd-wrap"><table class="nt nd-tb" style="margin:0 auto"><thead><tr><th>Radiation</th><th>Hydrogen atom</th><th>Magnet</th></tr></thead><tbody data-r="b"></tbody></table></div><div data-r="q"></div>
   <p class="nd-note">Wavelengths on the screen are not to scale, and the electron is not really on a path around the nucleus. Real beams of light and electrons usually miss an atom. Here every one reaches it. A gamma ray that removes an electron usually keeps some of its energy and continues in a new direction, which is not shown.</p></div>`;
  const $=k=>q$(host,k), svg=$("s"), say=bar($("m")), task=A.TASK($("task")), sl=host.querySelector("input"), W=SMALL?440:760, H=250, CX=SMALL?300:480, CY=125, SX=SMALL?46:80; svg.setAttribute("viewBox",`0 0 ${W} ${H}`);
  const reg=()=>Math.min(6,Math.floor(pos/100)), lam=()=>{ const i=reg(), u=(pos-i*100)/100; return Math.pow(10,LIM[i][0]+(LIM[i][1]-LIM[i][0])*u); }, E=()=>HC/lam(), works=()=>part||E()>=NEED_J;
  const col=()=>{ const i=reg(); return i<2?"#adb5bd":i===2?A.WAVE.IR:i===3?A.WAVE.color(lam()*1e9):A.WAVE.HIGH; }, wv=()=>A.WAVE.px(1-pos/700)*.62+4;
  /* u: null at rest, 0 to 1 while the radiation moves. out = the electron has been removed */
  function draw(u,out){ const n=many?6:1, ys=many?[-46,-24,0,20,38,56]:[0], end=W+90; let g=`<rect width="${W}" height="${H}" fill="#fbfcfd"/>`, el="";
    if(part) g+=ten(SX,CY,0,12)+t(SMALL?6:SX,CY+76,"beryllium-10",{fs:14,a:SMALL?"start":"middle"}); else g+=`<rect x="${SX-44}" y="${CY-64}" width="62" height="128" rx="8" fill="#495057" stroke="${DARK}" stroke-width="2"/><rect x="${SX+18}" y="${CY-58}" width="9" height="116" fill="${col()}" stroke="${DARK}" stroke-width="1.6"/>`+t(SMALL?4:SX-10,CY+88,"light source",{fs:14,a:SMALL?"start":"middle"});
    if(mag) g+=`<circle cx="${CX}" cy="${CY}" r="74" fill="#c92a2a" stroke="${DARK}" stroke-width="2"/><circle cx="${CX}" cy="${CY}" r="62" fill="#e8a0a0" opacity=".55"/>`+T.t(CX,CY+62,"N",{math:false,fs:18,w:700,c:"#fff"})+T.t(CX,CY+94,SMALL?"north pole of a magnet":"north pole of a magnet, behind the path",{math:false,fs:SMALL?16:14,w:600});
    /* the electron waits where the first photon or electron arrives. The proton and the electron are drawn in front of the light that passes */
    const X0=SX+34, hx=CX-62, J=many?2:0, hit=((hx-X0)/(end-X0)+J*(many?.05:0))/1.25;
    if(!mag){ const gone=out&&(u==null||u>hit), v=u==null?1:Math.max(0,(u-hit)/(1-hit)); g+=`<circle cx="${CX}" cy="${CY}" r="62" fill="none" stroke="${LINE}" stroke-width="1.8" stroke-dasharray="5 5"/>`;
      el=A.P.proton(CX,CY,14)+(gone?A.P.electron(hx+v*118,CY-v*(CY-22),10):A.P.electron(hx,CY,10));
      g+=T.t(CX,CY+94,gone?(SMALL?"hydrogen ion":"hydrogen ion: the electron is removed"):"hydrogen atom",{math:false,fs:SMALL?16:14,w:600}); }
    if(u!=null) ys.forEach((dy,j)=>{ const w=u*1.25-j*(many?.05:0); if(w<=0||w>=1) return; const x=X0+w*(end-X0); let y=CY+dy*(mag?.8:1);
      if(part){ if(mag){ const k=x-(CX-74); if(k>0){ const R=170, m=Math.min(k,148), q=Math.asin(m/R); y-=R*(1-Math.cos(q))+(k>148?(k-148)*Math.tan(q):0); } } else if(x>hx) y+=(x-hx)*(dy<=0&&j<J?-.3:.5); if(y>8&&y<H-8) g+=A.P.electron(x,y,8); }
      else if(!(out&&j===J&&x>=hx)) g+=A.WAVE.photon(x,y,0,{c:col(),w:wv(),sc:.9}); });
    svg.innerHTML=g+el; }
  const put=(r,key,v)=>{ r[key]=r[key]&&r[key]!==v?"both, depending on the wavelength":v; };
  function paint(){ host.querySelectorAll("[data-k]").forEach(b=>b.setAttribute("aria-pressed",String((b.dataset.k==="1")===part))); host.querySelectorAll("[data-g]").forEach(b=>b.setAttribute("aria-pressed",String((b.dataset.g==="1")===mag))); host.querySelectorAll("[data-n]").forEach(b=>b.setAttribute("aria-pressed",String((b.dataset.n==="1")===many))); host.querySelectorAll("[data-l]").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.l===reg())));
    host.querySelectorAll("[data-k],[data-g],[data-n],[data-l],input").forEach(b=>{ b.disabled=busy; }); $("go").disabled=busy; $("li").hidden=part; sl.value=pos;
    $("e").innerHTML=part?`<span><b>Energy of each electron:</b> up to 8.9 × 10<sup>−14</sup> J</span><span><b>Needed to remove the electron:</b> 2.2 × 10<sup>−18</sup> J</span>`:`<span><b>Wavelength:</b> ${sci(lam())} m</span><span><b>Energy of each photon:</b> ${sci(E())} J</span><span><b>Needed to remove the electron:</b> 2.2 × 10<sup>−18</sup> J</span>`;
    $("b").innerHTML=L.map((r,i)=>`<tr><td class="l"><b>${i<7?LNAME[i]:"Fast electrons"}</b></td><td>${r.a||"–"}</td><td>${r.m||"–"}</td></tr>`).join(""); guide(); }
  const REM="electron removed", STAY="electron stays";
  const lo=()=>L.slice(0,7).some(r=>r.a&&r.a!==REM), hi=()=>L.slice(0,7).some(r=>r.a&&r.a!==STAY), ml=()=>L.slice(0,7).some(r=>r.m);
  function guide(){ if(busy) return task.set({tag:"Watch",do:"Watch what happens to the "+(mag?"path of the radiation.":"electron in the atom.")});
    if(asked===3) return task.set({tag:"Last step",do:"Read on. You can still test other wavelengths."}); if(asked) return task.set({do:"Answer the question below the table."});
    const go=[$("go")];
    if(!lo()&&!hi()) return task.set(mag||part?{do:"Start with <b>light</b> sent at a <b>hydrogen atom</b>."}:{do:"Press <b>Send</b> to send visible light at the atom.".replace("visible light",LNAME[reg()].toLowerCase().replace("x-","X-")),look:"The electron may stay or be removed.",at:go});
    if(!hi()) return task.set({do:part||mag?"Go back to <b>light</b> and a <b>hydrogen atom</b>.":"Find light that <b>removes the electron</b>.",look:"Compare the energy of each photon with the energy needed."});
    if(!lo()) return task.set({do:part||mag?"Go back to <b>light</b> and a <b>hydrogen atom</b>.":"Find light that <b>does not</b> remove the electron."});
    if(!L[7].a) return task.set(part&&!mag?{do:"Press <b>Send</b>.",at:go}:{do:"Now send <b>fast electrons</b> at the hydrogen atom."});
    if(!L[7].m) return task.set(part&&mag?{do:"Press <b>Send</b>.",look:"Watch the path of the electron.",at:go}:{do:"Send the fast electrons <b>past a magnet</b>."});
    if(!ml()) return task.set(!part&&mag?{do:"Press <b>Send</b>.",at:go}:{do:"Send any kind of <b>light</b> past the magnet."}); }
  const re=f=>()=>{ if(busy) return; f(); say("tip","Press Send."); draw(null,false); paint(); };
  host.querySelectorAll("[data-k]").forEach(b=>b.addEventListener("click",re(()=>{ part=b.dataset.k==="1"; }))); host.querySelectorAll("[data-g]").forEach(b=>b.addEventListener("click",re(()=>{ mag=b.dataset.g==="1"; }))); host.querySelectorAll("[data-n]").forEach(b=>b.addEventListener("click",re(()=>{ many=b.dataset.n==="1"; }))); host.querySelectorAll("[data-l]").forEach(b=>b.addEventListener("click",re(()=>{ pos=+b.dataset.l*100+50; })));
  sl.addEventListener("input",re(()=>{ pos=+sl.value; }));
  $("go").addEventListener("click",()=>{ if(busy) return; busy=true; const ok=!mag&&works(), t0=performance.now(); say("tip","Watch the radiation move from left to right."); paint();
    (function f(){ if(!host.isConnected) return; const u=Math.max(0,(performance.now()-t0)/2200); if(u<1){ draw(u,ok); return requestAnimationFrame(f); }
      busy=false; draw(null,ok); const r=L[part?7:reg()], who=part?(many?"The electrons":"The fast electron"):(many?"The photons":"The photon");
      if(mag){ put(r,"m",part?"path bends":"path stays straight"); say("tip",part?`${who} followed a curved path. A magnet pushes on moving particles that have a charge.`:`${who} went straight past the magnet. Light has no charge.`); }
      else { put(r,"a",ok?REM:STAY); say("tip",part?`${who} knocked the electron off the atom. A hydrogen ion is left.`:ok?`One photon had enough energy to remove the electron. A hydrogen ion is left.`:many?"The electron stays. Six photons were sent, but no single photon had enough energy.":"The electron stays. The photon did not have enough energy to remove it."); }
      paint(); if(!asked&&lo()&&hi()&&L[7].a&&L[7].m&&ml()) ask(); })(); });
  function ask(){ asked=1; guide(); D.choose($("q"),{q:"What decides whether light can remove the electron?",ch:[["how many photons are sent",false,"Send 6 photons of visible light at the atom. Is the electron removed?"],["how much energy each photon has",true,"One photon must have enough energy by itself. Sending more photons with too little energy does not help."],["how fast the photons move",false,"All light travels at the same speed in a vacuum. What is different about an X-ray photon?"]],done(){ asked=2; guide();
      D.choose($("q"),{q:"What is evidence that the fast electrons are not a type of light?",ch:[["They removed an electron from the atom.",false,"Some types of light did this too. Which result was different for every type of light?"],["They came from a nucleus.",false,"Gamma rays can come from a nucleus as well, and they are light. Look at the magnet column."],["Their path was bent by the magnet.",true,"The magnet bends the path of the electrons because they have a charge. Light has no charge, so it goes straight."]],done(){ asked=3; guide(); }}); }}); }
  say("tip","Choose the radiation, then press Send."); draw(null,false); paint(); };

/* ===================== 1. Becquerel's plates ===================== */
let uid=0;
/* a developed plate, 100 x 100. kind: none, patch, cross, all */
const plate=(kind,id)=>{ const b=`<rect x="2" y="2" width="96" height="96" rx="3" fill="#dcdad5" stroke="${DARK}" stroke-width="2"/>`+(/^all/.test(kind)?`<g class="dk"><rect x="3" y="3" width="94" height="94" rx="2" fill="#565656"/>${kind==="allcross"?`<path d="M44 30H56V44H70V56H56V70H44V56H30V44H44Z" fill="#c4c2bd"/>`:""}</g>`:"");
  if(kind==="none"||/^all/.test(kind)) return b;
  const f=`<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>`;
  return `<defs>${f}</defs>`+b+`<g class="dk" filter="url(#${id})"><path d="M24 34Q30 22 50 23Q72 22 77 36Q83 54 74 70Q62 80 46 77Q26 77 23 62Q18 48 24 34Z" fill="#4d4d4d"/>${kind==="cross"?`<path d="M44 30H56V44H70V56H56V70H44V56H30V44H44Z" fill="#c4c2bd"/>`:""}</g>`; };
const plateSVG=kind=>`<svg viewBox="0 0 100 100" aria-hidden="true">${plate(kind,"ndp"+(++uid))}</svg>`;
const KIND={none:"no image",patch:"dark patch",cross:"dark patch with a pale cross",all:"dark all over",allcross:"dark all over except a cross"};

D.Plates=host=>{ let salt=false, cross=false, sun=true, wrap=true, pred=null, busy=false; const seen=[];
  host.innerHTML=`<div class="lab-b"><p class="lab-purpose"><b>Purpose:</b> Find out what darkened Becquerel’s photographic plates.</p>
   <div data-r="task"></div>
   <div class="controls"><span class="ctl-label">Place</span><div class="seg" role="group" aria-label="Place"><button type="button" data-p="1">In the sunlight</button><button type="button" data-p="0">In a dark drawer</button></div><span class="ctl-label">Black paper</span><div class="seg" role="group" aria-label="Black paper"><button type="button" data-w="1">On</button><button type="button" data-w="0">Off</button></div></div>
   <div class="nd-row"><div class="nd-pic"><svg data-r="s" viewBox="0 0 560 330" role="group" aria-label="A photographic plate, seen from above, with uranium salt crystals and a copper cross to put on it"></svg></div>
   <div class="nd-side"><h4>What will the plate look like?</h4><div class="nd-opts" data-r="o"></div><div><button type="button" class="btn" data-r="go">Develop the plate</button></div><div class="nd-m tip" data-r="m" aria-live="polite"></div></div></div>
   <div class="nd-done" data-r="d"></div><div data-r="q"></div>
   <p class="nd-note">Simulated from Becquerel’s reports of February 24 and March 2, 1896. The plates without crystals or without paper are added here for comparison.</p></div>`;
  const $=k=>q$(host,k), svg=$("s"), say=bar($("m")), task=A.TASK($("task")); let asked=false, solved=false;
  const kind=()=>!wrap&&sun?(cross?"allcross":"all"):salt?(cross?"cross":"patch"):"none", had=f=>seen.some(f);
  $("o").innerHTML=["none","patch","cross","all","allcross"].map(k=>`<button type="button" data-k="${k}" aria-pressed="false">${plateSVG(k)}<span>${KIND[k]}</span></button>`).join("");
  const HOME={salt:[490,82],cross:[490,232]}, ON=[232,163];
  const crystals=`<g>${[[-46,-22,30],[-14,-34,34],[24,-26,32],[48,2,26],[-50,14,28],[-18,8,36],[18,18,34],[-30,38,28],[6,42,30],[40,34,24]].map(([x,y,s],i)=>`<path d="M${x-s*.5} ${y+s*.16}L${x-s*.2} ${y-s*.42}L${x+s*.32} ${y-s*.36}L${x+s*.52} ${y+s*.1}L${x+s*.14} ${y+s*.44}L${x-s*.32} ${y+s*.4}Z" fill="${["#dbe65a","#cfdc49","#e6ee7d"][i%3]}" stroke="${DARK}" stroke-width="1.6" stroke-linejoin="round"/><path d="M${x-s*.2} ${y-s*.42}L${x} ${y}L${x+s*.52} ${y+s*.1}M${x} ${y}L${x-s*.32} ${y+s*.4}" fill="none" stroke="#fff" stroke-width="1.3" opacity=".75"/>`).join("")}</g>`;
  const crossG=`<path d="M-12 -40H12V-12H40V12H12V40H-12V12H-40V-12H-12Z" fill="#c9764a" stroke="${DARK}" stroke-width="2" stroke-linejoin="round"/><path d="M-7 -34V-8H-34" fill="none" stroke="#fff" stroke-width="2" opacity=".55"/>`;
  function draw(at){ const pos=k=>at&&at.k===k?[at.x,at.y]:(k==="salt"?salt:cross)?ON:HOME[k];
    let g=sun?`<rect width="560" height="330" fill="#e9c896"/><path d="M0 0H250L390 330H60Z" fill="#fff3bf" opacity=".75"/>`:`<rect width="560" height="330" fill="#b98a55"/><rect x="46" y="28" width="372" height="272" rx="6" fill="#4a3626" stroke="${DARK}" stroke-width="2.4"/><rect x="60" y="42" width="344" height="244" rx="3" fill="#30241b"/>`;
    g+=t(20,26,sun?"sunlight":"",{fs:16,a:"start"});
    g+=`<g><rect x="132" y="66" width="200" height="200" rx="3" fill="${wrap?"#26262a":"#e9e5da"}" stroke="${sun?DARK:"#8a7a6a"}" stroke-width="2.2"/><path d="M132 98L156 66M332 98L308 66M132 234L156 266M332 234L308 266" stroke="${wrap?"#55555c":"none"}" stroke-width="1.8"/></g>`;
    g+=t(232,318,wrap?"plate wrapped in black paper":"plate without the paper",{fs:14,c:sun?INK:"#1b2328"});
    if(!salt||at) g+=(at&&at.k==="salt")||!salt?lines(490,SMALL?162:164,["uranium salt","crystals"],{fs:14,gap:17}):"";
    if(!cross) g+=t(490,294,"copper cross",{fs:14});
    const P=(k,inner,n)=>{ const [x,y]=pos(k); return `<g class="nd-drag" data-d="${k}" tabindex="0" role="button" aria-pressed="${k==="salt"?salt:cross}" aria-label="${n}, ${(k==="salt"?salt:cross)?"on the plate":"beside the plate"}" transform="translate(${x} ${y})"><circle r="60" fill="transparent"/>${inner}</g>`; };
    /* the cross goes under the crystals, as in 1896; its shape shows through where it is covered */
    g+=P("cross",crossG,"Copper cross")+P("salt",crystals,"Uranium salt crystals");
    if(salt&&cross&&!at) g+=`<path transform="translate(${ON[0]} ${ON[1]})" d="M-12 -40H12V-12H40V12H12V40H-12V12H-40V-12H-12Z" fill="none" stroke="#a4481f" stroke-width="2.4" stroke-dasharray="6 4" pointer-events="none"/>`;
    svg.innerHTML=g; }
  function paint(){ host.querySelectorAll("[data-p]").forEach(b=>b.setAttribute("aria-pressed",String((b.dataset.p==="1")===sun))); host.querySelectorAll("[data-w]").forEach(b=>b.setAttribute("aria-pressed",String((b.dataset.w==="1")===wrap))); $("o").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.k===pred))); draw(); guide(); }
  /* crystals in the sun, crystals in the dark, no crystals, and a plate with no paper */
  const NEED=[r=>r.salt&&r.sun&&r.wrap,r=>r.salt&&!r.sun,r=>!r.salt&&r.wrap&&r.sun,r=>!r.wrap&&r.sun];
  function guide(){ const [s,d,n,u]=NEED.map(had);
    if(solved) return task.set({tag:"Last step",do:"Read on to see what Becquerel concluded. You can also test the <b>copper cross</b>."});
    if(asked) return task.set({do:"Answer the question below the plates."});
    if(!pred) { if(!seen.length) return task.set({do:salt?"Choose what the plate will look like.":"Drag the <b>crystals</b> onto the wrapped plate, then choose what the plate will look like.",look:"The plate can be in sunlight or in a dark drawer."});
      return task.set({do:!s?"Test the <b>crystals</b> on a wrapped plate in the <b>sunlight</b>.":!d?"Test the crystals in the <b>dark drawer</b>.":!n?"Test a wrapped plate in the sunlight <b>without the crystals</b>.":"Take the <b>black paper</b> off and test the plate in the sunlight.",look:"Compare the plates you have developed."}); }
    task.set({do:"Press <b>Develop the plate</b>.",at:[$("go")]}); }
  const changed=()=>{ pred=null; say("tip","Choose a picture, then develop the plate."); paint(); };
  const put=(k,v)=>{ if(k==="salt"){ if(salt===v) return draw(); salt=v; } else { if(cross===v) return draw(); cross=v; } changed(); };
  host.querySelectorAll("[data-p]").forEach(b=>b.addEventListener("click",()=>{ const v=b.dataset.p==="1"; if(v===sun) return; sun=v; changed(); }));
  host.querySelectorAll("[data-w]").forEach(b=>b.addEventListener("click",()=>{ const v=b.dataset.w==="1"; if(v===wrap) return; wrap=v; changed(); }));
  $("o").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{ pred=b.dataset.k; say("tip",`Your prediction: <b>${KIND[pred]}</b>. Develop the plate to check it.`); paint(); }));
  const pt=e=>{ const r=svg.getBoundingClientRect(); return [(e.clientX-r.left)*560/r.width,(e.clientY-r.top)*330/r.height]; };
  let hold=null;
  svg.addEventListener("pointerdown",e=>{ const p=e.target.closest("[data-d]"); if(!p||e.button) return; e.preventDefault(); const k=p.dataset.d, on=k==="salt"?salt:cross, [x,y]=pt(e), h=on?ON:HOME[k]; hold={k,dx:h[0]-x,dy:h[1]-y,x0:e.clientX,y0:e.clientY,moved:false}; try{ svg.setPointerCapture(e.pointerId); }catch(_){} });
  svg.addEventListener("pointermove",e=>{ if(!hold) return; if(Math.hypot(e.clientX-hold.x0,e.clientY-hold.y0)>6) hold.moved=true; if(hold.moved){ const [x,y]=pt(e); draw({k:hold.k,x:Math.max(40,Math.min(520,x+hold.dx)),y:Math.max(40,Math.min(290,y+hold.dy))}); } });
  svg.addEventListener("pointerup",e=>{ if(!hold) return; const h=hold; hold=null; const [x,y]=pt(e), on=h.k==="salt"?salt:cross; if(!h.moved) return put(h.k,!on); const X=x+h.dx, Y=y+h.dy; put(h.k,X>112&&X<352&&Y>46&&Y<286); });
  svg.addEventListener("pointercancel",()=>{ hold=null; draw(); });
  svg.addEventListener("keydown",e=>{ const p=e.target.closest("[data-d]"); if(!p||(e.key!=="Enter"&&e.key!==" ")) return; e.preventDefault(); const k=p.dataset.d; put(k,!(k==="salt"?salt:cross)); const n=svg.querySelector(`[data-d="${k}"]`); if(n) n.focus(); });
  $("go").addEventListener("click",()=>{ if(!pred) return say("yet","<b>Not yet.</b> Choose what you think the plate will look like first.");
    const k=kind(), i=seen.findIndex(r=>r.salt===salt&&r.cross===cross&&r.sun===sun&&r.wrap===wrap), row={salt,cross,sun,wrap,k}; if(i<0) seen.push(row);
    say(pred===k?"good":"tip",(pred===k?"<b>Your prediction matches.</b> ":`You predicted: ${KIND[pred]}. `)+`The plate ${/^all/.test(k)?"is":"shows"} <b>${k==="none"?"no image":/^all/.test(k)?KIND[k]:"a "+KIND[k]}</b>.`);
    $("d").innerHTML=seen.map((r,j)=>`<div class="nd-card${i<0&&j===seen.length-1?" new":""}">${plateSVG(r.k)}<b>Plate ${j+1}: ${KIND[r.k]}</b>${r.salt?"crystals":"no crystals"}${r.cross?", copper cross":""}<br>${r.sun?"sunlight":"dark drawer"}, ${r.wrap?"black paper":"no paper"}</div>`).join("");
    pred=null; $("o").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed","false"));
    if(!asked&&NEED.every(had)){ asked=true;
      D.choose($("q"),{q:"What darkened the wrapped plates under the crystals?",ch:[["sunlight that passed through the black paper",false,"Sunlight darkens a plate with no paper. What happened to the wrapped plate in sunlight without crystals?"],["the crystals, but only while sunlight shines on them",false,"Look at the plate with crystals from the drawer. Was there any sunlight there?"],["something given off by the crystals, even in the dark",true,"The crystals made an image in sunlight and in the dark. The wrapped plate without crystals had none, so the paper does keep sunlight out."],["the black paper",false,"Every plate was wrapped in black paper. Did every plate have an image?"]],done(){ solved=true; guide(); }}); }
    guide(); });
  say("tip","Set up the plate, choose a picture, then develop the plate."); paint(); };

/* ===================== 2. Can you stop radioactive decay? ===================== */
const TESTS=[["asis","Leave it alone"],["ice","Cool it in ice"],["heat","Heat it until it melts"],["dis","Dissolve it in water"],["rx","React it with silver nitrate"],["dbl","Use twice as much"],["none","Take the sample away"]];
const NAME=Object.fromEntries(TESTS), MEAN={asis:144,ice:144,heat:144,dis:144,rx:144,dbl:264,none:24};
const PRE=[["up","Higher"],["same","About the same"],["down","Lower"]];
/* one count: decay is random, so counts of the same sample differ by about the square root of the count */
const count=(m,r)=>{ let z=9; for(let j=0;j<40&&Math.abs(z)>1.4;j++){ z=-6; for(let i=0;i<12;i++) z+=r(); } z=Math.max(-1.4,Math.min(1.4,z)); return Math.max(0,Math.round(m+z*Math.sqrt(m))); };
D.count=count;
/* three counts of the untouched sample that show the usual spread, so that students can see how much counts differ when nothing changes */
const trio=(m,r)=>{ let a; for(let i=0;i<300;i++){ a=[0,1,2].map(()=>count(m,r)); const d=Math.max(...a)-Math.min(...a); if(d>=18&&Math.min(...a)<m-5&&Math.max(...a)>m+5) break; } return a; };
/* the picture on each card */
const pic=(it,g)=>`<svg viewBox="0 0 ${it.w} ${it.h}" aria-hidden="true">${g||it.g}</svg>`, SALT="#ffffff";
const PIC={asis:()=>pic(EQ.testTube({h:110,tw:34,fill:0,ppt:SALT,pptH:2})),ice:()=>{ const o={w:84,h:84,fill:.74,marks:false}, b=EQ.beaker(o); return pic(b,EQ.inside(o,0,0,[[14,30],[42,26],[28,50]].map(([x,y],i)=>EQ.at(EQ.iceCube({s:20,rot:[-10,12,4][i]}),x,y)).join(""))); },heat:()=>pic(EQ.burner({h:100})),dis:()=>pic(EQ.beaker({w:84,h:84,fill:.6,marks:false})),rx:()=>pic(EQ.dropperBottle({w:54})),
  dbl:()=>{ const p=EQ.pile({w:52,h:26,c:"#fff"}); return `<svg viewBox="0 0 122 48" aria-hidden="true">${EQ.at(p,2,8)}${EQ.at(p,62,8)}</svg>`; },none:()=>pic(EQ.testTube({h:110,tw:34,fill:0}))};
/* gamma rays while the counter is counting. u: 0 to 1. Only some of the rays are drawn: one reaches the probe on each pass, and the others leave in every direction */
const rays=(k,u,x,y)=>{ const V=A.WAVE, o={c:V.HIGH,w:14,sc:.62}, n=k==="dbl"?10:5; let g=""; if(k==="none"){ const v=u*1.6-.3; return v>0&&v<1?V.photon(560-v*232,40+v*132,150,o):""; }
  for(let j=0;j<n;j++){ const c=u*5+j*.31, i=Math.floor(c), f=c-i, aim=j===0||(k==="dbl"&&j===5), a=aim?180:(j*137+i*83)%300-150, d=aim?34+f*48:34+f*128, q=a*Math.PI/180, X=x+Math.cos(q)*d, Y=y+Math.sin(q)*d; if(c>=5||Y<34||Y>318||X>628) continue; g+=`<g opacity="${(1-f*.45).toFixed(2)}">${V.photon(X,Y,a,o)}</g>`; } return g; };
/* the bench. st: test, cpm = what the counter shows, on = counting, tick */
const BENCH=330;
D.bench=(k,cpm,flash,u)=>{ let g=`<rect width="640" height="380" fill="#fbfcfd"/><rect x="0" y="${BENCH}" width="640" height="50" fill="#e7d3b1"/><line x1="0" y1="${BENCH}" x2="640" y2="${BENCH}" stroke="${DARK}" stroke-width="1.8"/>`;
  const G=EQ.geiger({w:300,cpm,labels:false}), s=300/250, probeY=176, sw=2, P=sw+3, gy=probeY-(P+18*s+84*s+20*s), gx=22;
  /* two wooden blocks hold the meter and the probe at the height of the sample */
  const block=(x,y,w)=>`<rect x="${x}" y="${y}" width="${w}" height="${BENCH-y+10}" rx="3" fill="#d2a56d" stroke="${DARK}" stroke-width="2"/><path d="M${x+10} ${y+16}H${x+w-14}M${x+10} ${y+38}H${x+w-26}M${x+18} ${y+62}H${x+w-12}" stroke="#a87b46" stroke-width="1.6" opacity=".7" fill="none"/>`;
  g+=block(gx-2,gy+P+102*s-1,152)+block(gx+186,probeY+14*s,108)+EQ.at(G,gx,gy);
  const TX=432, tube=k==="none"?null:EQ.testTube({h:150,tw:42,fill:k==="dis"||k==="rx"?.5:k==="heat"?.2:0,liquid:k==="heat"?"#eef1f3":undefined,ppt:k==="asis"||k==="ice"||k==="dbl"||k==="rx"?"#ffffff":undefined,pptH:k==="dbl"?20:k==="rx"?3:2});
  const ty=46, stand=EQ.ringStand({h:300,w:222,clampY:.16}), sx=TX+20+stand.clamp.x;
  /* the stand is behind the tube, turned so that its arm reaches in from the right */
  g+=`<g transform="translate(${sx} ${BENCH+8-stand.h}) scale(-1 1)">${stand.g}</g>`;
  /* a burner or a block of wood stands on the base of the stand, under the tube */
  const grip=BENCH+8-stand.h+stand.clamp.y, floor=BENCH+8-stand.h+stand.base-4;
  const at=tube?EQ.at(tube,TX-tube.cx,ty):"";
  if(k==="ice"){ const o={w:128,h:122,fill:.74,marks:false}, bx=TX-64, by=94; g+=`<rect x="${TX-58}" y="${by+118}" width="116" height="${floor-by-118}" rx="3" fill="#d2a56d" stroke="${DARK}" stroke-width="2"/>`;
    g+=EQ.inside(o,bx,by,[[10,40],[12,74],[88,42],[86,76],[36,86],[62,88]].map(([x,y],i)=>EQ.at(EQ.iceCube({s:22,rot:[-12,8,14,-6,4,-14][i]}),bx+x-3,by+y-8)).join("")+at); }
  else g+=at;
  if(k==="heat"){ const b=EQ.burner({h:100}); g+=EQ.at(b,TX-(5+32*100/150),floor+4-100); }
  if(tube) g+=`<path d="M${TX-24} ${grip}h46" stroke="${DARK}" stroke-width="9" stroke-linecap="round"/><path d="M${TX-24} ${grip}h46" stroke="#868e96" stroke-width="5.4" stroke-linecap="round"/>`;
  const lab={asis:["1.0 g of cesium","chloride (solid)"],ice:["1.0 g of cesium","chloride (0 °C)"],heat:["1.0 g of cesium","chloride (melted)"],dis:["1.0 g of cesium","chloride in water"],rx:["1.0 g of cesium chloride","+ silver nitrate"],dbl:["2.0 g of cesium","chloride (solid)"],none:["no sample"]}[k];
  g+=lines(SMALL?412:TX-4,20,lab.length>1?[lab.join(" ")]:lab,{fs:16,w:700});
  if(u!=null) g+=rays(k,u,TX,176);
  if(flash) g+=`<circle cx="${gx+300-4}" cy="${probeY}" r="9" fill="#ffd43b" stroke="${INK}" stroke-width="1.4"/>`;
  g+=t(98,370,"Geiger counter",{fs:14})+t(260,370,"probe",{fs:14});
  return g; };

D.Stop=(host,o={})=>{ const rnd=o.rnd||Math.random; let k="asis", busy=false, asked=0; const R={}, first=trio(MEAN.asis,rnd); TESTS.forEach(([x])=>R[x]={pre:null,n:[]});
  host.innerHTML=`<div class="lab-b"><p class="lab-purpose"><b>Purpose:</b> Find out what changes how often the nuclei in a sample decay. The cesium chloride contains a trace of cesium-137, which is radioactive. Each count is radiation from one decay.</p>
   <div data-r="task"></div>
   <div class="nd-tests nd-pics" data-r="t" role="group" aria-label="Sample">${TESTS.map(([x,n])=>`<button type="button" data-t="${x}">${PIC[x]()}<span>${n}</span></button>`).join("")}</div>
   <div class="nd-row"><div class="nd-pic" style="flex-basis:440px"><svg data-r="s" viewBox="0 0 640 380" role="img" aria-label="A Geiger counter beside a test tube of cesium chloride"></svg></div>
   <div class="nd-side"><div data-r="pw"><h4>Compared with the untouched sample, the count will be</h4><div class="seg" role="group" aria-label="Prediction" style="margin-top:8px">${PRE.map(([x,n])=>`<button type="button" data-pre="${x}">${n}</button>`).join("")}</div></div><div><button type="button" class="btn" data-r="go">Count for 1 minute</button></div><div class="nd-m tip" data-r="m" aria-live="polite"></div></div></div>
   <div class="nd-wrap"><table class="nt nd-tb"><thead><tr><th rowspan="2">Sample</th><th rowspan="2">My prediction</th><th colspan="3">Counts in 1 minute</th></tr><tr><th>1</th><th>2</th><th>3</th></tr></thead><tbody data-r="b"></tbody></table></div>
   <div data-r="q"></div>
   <p class="nd-note">The counts are simulated, and each minute is shortened to 2 seconds. The counter is set to count gamma rays, a type of radiation. Only some of the rays are drawn. Glass, ice and water stop only a few of them, and that small effect is left out. Cesium-137 is dangerous, so this experiment is not done in a classroom.</p></div>`;
  const $=x=>q$(host,x), say=bar($("m")), task=A.TASK($("task")), base=()=>R.asis.n, full=()=>base().length===3, did=x=>x==="asis"?full():R[x].n.length>0, left=()=>TESTS.filter(([x])=>!did(x));
  const range=()=>`${Math.min(...base())} to ${Math.max(...base())}`;
  const show=(c,f,u)=>{ $("s").innerHTML=D.bench(k,c==null?"0":c,f,u); };
  function paint(){ const row=R[k]; host.querySelectorAll("[data-t]").forEach(b=>{ b.setAttribute("aria-pressed",String(b.dataset.t===k)); b.classList.toggle("did",did(b.dataset.t)); b.disabled=busy; });
    $("pw").hidden=k==="asis"; host.querySelectorAll("[data-pre]").forEach(b=>{ b.setAttribute("aria-pressed",String(b.dataset.pre===row.pre)); b.disabled=busy||row.n.length>0; });
    $("go").disabled=busy||row.n.length>=3;
    $("b").innerHTML=TESTS.map(([x,n])=>`<tr><td class="l"><b>${n}</b></td><td>${x==="asis"?"(compare with this)":R[x].pre?PRE.find(p=>p[0]===R[x].pre)[1]:"–"}</td>${[0,1,2].map(i=>`<td>${R[x].n[i]==null?"–":R[x].n[i]}</td>`).join("")}</tr>`).join(""); guide(); }
  function guide(){ if(busy) return task.set({tag:"Watch",do:"The Geiger counter is counting."});
    if(asked===3) return task.set({tag:"Last step",do:"You have finished this lab. Your counts stay in the table."});
    if(asked) return task.set({do:asked===1?"Choose the samples that answer the question below the table.":"Write your explanation below the table."});
    if(!full()) return task.set(k!=="asis"?{do:"Go back to <b>Leave it alone</b> and count it three times."}:{do:`Press <b>Count for 1 minute</b>. This is count ${base().length+1} of 3.`,look:"Compare the counts when nothing is changed.",at:[$("go")]});
    if(did(k)) return task.set({do:"Drag another <b>card</b> onto the bench, or click it."});
    task.set(R[k].pre?{do:"Press <b>Count for 1 minute</b>.",at:[$("go")]}:{do:"Predict how the count will compare."}); }
  function tell(){ const n=R[k].n; if(k==="asis") return say("tip",n.length<3?"Count the untouched sample three times first.":`The untouched sample gave ${range()} counts. Compare the other samples with this range.`);
    if(!full()) return say("yet","<b>Not yet.</b> Count the untouched sample three times first, so that you have something to compare with.");
    say("tip",n.length?`This sample gave ${n.join(", ")}. The untouched sample gave ${range()}.${n.length<3?" You can count again.":""}`:"Choose a prediction, then count."); }
  host.querySelectorAll("[data-t]").forEach(b=>b.addEventListener("click",()=>{ if(busy) return; k=b.dataset.t; const n=R[k].n; show(n[n.length-1]); tell(); paint(); }));
  host.querySelectorAll("[data-pre]").forEach(b=>b.addEventListener("click",()=>{ if(busy||R[k].n.length) return; R[k].pre=b.dataset.pre; if(full()) say("tip","Now count for 1 minute."); else tell(); paint(); }));
  /* a card can also be dragged onto the bench */
  host.querySelectorAll("[data-t]").forEach(b=>b.addEventListener("pointerdown",e=>{ if(busy||b.disabled||e.button) return; const x0=e.clientX, y0=e.clientY, S=$("s"); let gh=null;
    const over=v=>{ const q=S.getBoundingClientRect(); return v.clientX>q.left&&v.clientX<q.right&&v.clientY>q.top&&v.clientY<q.bottom; };
    const mv=v=>{ if(!gh&&Math.hypot(v.clientX-x0,v.clientY-y0)>7){ gh=A.h("div",{class:"nd-ghost"}); gh.innerHTML=PIC[b.dataset.t](); document.body.appendChild(gh); } if(gh){ gh.style.left=v.clientX-34+"px"; gh.style.top=v.clientY-34+"px"; S.classList.toggle("nd-over",over(v)); } };
    const end=v=>{ removeEventListener("pointermove",mv); removeEventListener("pointerup",end); removeEventListener("pointercancel",end); S.classList.remove("nd-over"); if(gh){ gh.remove(); if(v.type==="pointerup"&&over(v)) b.click(); } };
    addEventListener("pointermove",mv); addEventListener("pointerup",end); addEventListener("pointercancel",end); }));
  $("go").addEventListener("click",()=>{ if(busy) return; if(k!=="asis"&&!full()) return tell(); if(k!=="asis"&&!R[k].pre) return say("yet","<b>Not yet.</b> Choose a prediction first."); if(R[k].n.length>=3) return;
    const end=k==="asis"?first[R[k].n.length]:count(MEAN[k],rnd), t0=performance.now(), L=o.ms||2000; busy=true; say("tip","Counting…"); paint(); let last=-1;
    const id=setInterval(()=>{ const u=Math.min(1,(performance.now()-t0)/L), c=Math.round(end*u); if(u<1){ show(c,c>last&&Math.floor(u*12)%2===0,u); last=c; return; }
      clearInterval(id); busy=false; R[k].n.push(end); show(end); tell(); paint(); if(!asked&&!left().length) ask(); },60); });
  function ask(){ asked=1; const b=A.h("div",{class:"nd-q"}), right=["dbl","none"]; let tries=0, was=""; b.innerHTML=`<p>For which samples was the count far outside the range of the untouched sample?</p><p class="nd-n">Choose all that fit.</p><div class="nd-ch">${TESTS.slice(1).map(([x,n])=>`<button type="button" data-c="${x}" aria-pressed="false">${n}</button>`).join("")}</div><div><button type="button" class="btn">Check</button></div><div class="nd-m tip" aria-live="polite">The untouched sample gave ${range()} counts.</div>`;
    $("q").appendChild(b); const say2=bar(b.querySelector(".nd-m")), C=[...b.querySelectorAll("[data-c]")]; C.forEach(x=>x.addEventListener("click",()=>{ x.classList.remove("no","ok"); x.setAttribute("aria-pressed",String(x.getAttribute("aria-pressed")!=="true")); }));
    const chk=b.querySelector(".btn"); chk.addEventListener("click",()=>{ const on=C.filter(x=>x.getAttribute("aria-pressed")==="true").map(x=>x.dataset.c); if(!on.length) return say2("yet","<b>Not yet.</b> Choose at least one sample.");
      const extra=on.filter(x=>!right.includes(x)), miss=right.filter(x=>!on.includes(x)); if(!extra.length&&!miss.length){ C.forEach(x=>{ x.disabled=true; x.classList.remove("no"); if(right.includes(x.dataset.c)) x.classList.add("ok"); }); chk.disabled=true; say2("good","<b>Correct.</b> Only changing the amount of the radioactive sample changed the count. The other counts vary by about as much as the untouched sample does."); asked=2; why(); return paint(); }
      if(on.join()!==was) tries++; was=on.join(); C.forEach(x=>x.classList.toggle("no",extra.includes(x.dataset.c)));
      say2("bad","<b>Not quite.</b> "+(tries>=3?`Compare each count with ${range()}. Twice as much gave ${R.dbl.n[0]}, and no sample gave ${R.none.n[0]}. The others are close to the range.`:extra.length?`“${NAME[extra[0]]}” gave ${R[extra[0]].n[0]}. Counts vary a little even when nothing changes. Is that far from ${range()}?`:"Another count is far outside the range. Look at every row of the table.")); });
    paint(); }
  function why(){ D.write($("q"),{q:"Heating makes most chemical reactions faster. Why did melting the cesium chloride not make its nuclei decay faster?",ask:"Use counts from your table as evidence. Include which part of the atom changes.",
     model:()=>`The untouched sample gave ${range()} counts per minute, and the melted sample gave ${R.heat.n[0]}. This is about the same, so heating did not change how often the nuclei decay. Heating makes particles move faster and collide harder. This can change how electrons are transferred or shared, but it does not change the nucleus. Radioactive decay happens inside the nucleus.`,
     has:["counts from both the untouched sample and the melted sample","chemical reactions involve the electrons, or collisions between particles","radioactive decay happens in the nucleus, and heating does not change the nucleus"],done(){ if(asked!==3){ asked=3; guide(); } }}); }
  show(); tell(); paint(); };

/* ===================== 3. Marie Curie's readings ===================== */
/* percent of uranium by mass, worked out from the formulas U2O5 (black oxide), U3O8 (green oxide), Na2UO4 and Cu(UO2)2(PO4)2·8H2O; readings in 10^-12 A from Curie, April 1898 */
const KNOWN=[["uranium metal",100,24],["black uranium oxide",85.6,27],["green uranium oxide",84.8,18],["sodium uranate",68.4,12],["lab-made chalcolite",50.8,9]];
D.Curie=host=>{ let guess=null, step=0; const s=A.h("div",{class:"lab-b"}); host.appendChild(s);
  s.innerHTML=`<p class="lab-purpose"><b>Purpose:</b> Use Marie Curie’s measurements from 1898 to find out where the radiation from uranium minerals comes from.</p><div data-r="task"></div>
   <p class="how">Radiation knocks electrons off the particles in air, so the air can carry a small electric current. Curie measured this current. A larger reading means more radiation.</p>
   <div class="nd-row"><div data-r="g" style="flex:1 1 440px;max-width:640px;min-width:0"></div>
   <div class="nd-side"><div class="nd-wrap" style="margin-top:0"><table class="nt nd-tb"><thead><tr><th>Substance</th><th>Uranium by mass (%)</th><th>Reading (10<sup>−12</sup> A)</th></tr></thead><tbody data-r="b"></tbody></table></div><p class="nd-note">Curie also tested other uranium compounds. Five of her uranium substances are shown at first.</p></div></div><div data-r="q"></div>`;
  const $=k=>q$(s,k), task=A.TASK($("task")), Q=$("q"), O="#E8590C";
  function paint(){ const row=(a,b,c)=>`<tr><td class="l"><b>${a}</b></td><td>${b}</td><td>${c}</td></tr>`;
    $("b").innerHTML=KNOWN.map(r=>row(r[0],r[1].toFixed(r[1]===100?0:1),r[2])).join("")+(step>=1?row("natural chalcolite",50.8,step>=2?52:guess==null?"?":`? <small>(I predict ${guess})</small>`):"")+(step>=2?row("pitchblende (a mineral)","varies",83):"");
    const pts=[{pts:KNOWN.map(r=>[r[1],r[2]]),c:"#2E75D6",r:6}]; if(guess!=null) pts.unshift({pts:[[50.8,guess]],c:"#2E75D6",r:10,hollow:true,names:guess>85?[]:["my prediction"]}); if(step>=2) pts.push({pts:[[50.8,52]],c:O,r:7,names:["natural chalcolite"]});
    $("g").innerHTML=""; A.PLOT.mount($("g"),{W:560,H:380,aria:"Graph of Curie’s reading against the percent of uranium by mass for "+KNOWN.map(r=>`${r[0]} (${r[1]}%, ${r[2]})`).join(", ")+(step>=2?", natural chalcolite (50.8%, 52) and pitchblende (83)":""),x:{min:40,max:100,step:10,title:"Uranium by mass (%)",break:true},y:{min:0,max:90,step:10,title:"Reading (10⁻¹² A)"},points:pts,guides:step>=2?[{y:83,name:"pitchblende: 83",c:O}]:[]}); }
  D.choose(Q,{q:"In general, how does the reading change as the percent of uranium increases?",ch:[["It increases.",true,"In general, the more uranium a substance contains, the more radiation it gives off. The black oxide does not fit exactly, since its reading was slightly higher than that of the metal."],["It decreases.",false,"Compare uranium metal, 100%, with lab-made chalcolite, 50.8%. Which reading is larger?"],["It remains constant.",false,"Read the points from left to right. Are they at the same height?"]],done:predict});
  function predict(){ step=1; paint(); const b=A.h("div",{class:"nd-q"}); b.innerHTML=`<p>Curie made chalcolite in the lab from pure substances. Natural chalcolite, a mineral from the ground, has the same formula. Predict its reading.</p><div class="nd-in"><label for="nd-g">Predicted reading</label><input id="nd-g" type="text" inputmode="decimal" autocomplete="off"><span>× 10<sup>−12</sup> A</span><button type="button" class="btn">Show Curie’s reading</button></div><div class="nd-m tip" aria-live="polite">Use the pattern on the graph.</div>`; Q.appendChild(b);
    const say=bar(b.querySelector(".nd-m")), i=b.querySelector("input"), go=b.querySelector("button"), run=()=>{ if(i.readOnly) return; const v=parseFloat(i.value.replace(",",".")); if(!/\d/.test(i.value)||!isFinite(v)||v<0) return say("yet","<b>Not yet.</b> Type a number, such as the height of a point on the graph.");
      guess=v; i.readOnly=true; go.disabled=true; step=2; paint(); say("tip",`You predicted ${v}. Curie measured <b>52</b>, more than twice the reading of pure uranium metal. She also measured pitchblende, a mineral that is mostly uranium oxide, and read <b>83</b>.`); explain(); };
    go.addEventListener("click",run); i.addEventListener("keydown",e=>{ if(e.key==="Enter") run(); });
    task.set({do:"Predict the reading for <b>natural chalcolite</b>, then show Curie’s reading."}); }
  function explain(){ task.set({do:"Explain the difference below the prediction."});
    D.write(Q,{q:"Natural chalcolite and lab-made chalcolite contain the same percent of uranium. What could explain their different readings?",ask:"Use Curie’s readings as evidence.",
      model:()=>"Lab-made chalcolite had a reading of 9 × 10<sup>−12</sup> A, and natural chalcolite had a reading of 52 × 10<sup>−12</sup> A. Since both contain 50.8% uranium, the extra radiation can’t come from the uranium. The mineral must also contain a small amount of another element that gives off much more radiation than uranium.",
      has:["the readings 9 and 52, or two other readings that show the difference","the amount of uranium is the same, so uranium can’t explain the difference","another radioactive element or substance is in the mineral"],
      done(){ if(step===3) return; step=3; const b=A.h("div",{class:"nd-q"}); b.innerHTML=`<p class="nd-n">Curie reached the same conclusion. She and Pierre Curie separated pitchblende into its parts and followed the radiation. In 1898, they announced two new elements, polonium and radium.</p>`; Q.appendChild(b); task.set({tag:"Last step",do:"Compare your answer with the sample answer, then read on."}); }}); }
  paint(); task.set({do:"Use the graph to answer the question below it.",look:"Each point is one substance from the table."}); };
})();
