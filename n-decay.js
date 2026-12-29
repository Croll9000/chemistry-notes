/* n-decay.js: the pictures and activities of "Radiation and Radioactive Decay" (n-decay.html). Also used by n-halflife.html and n-uses.html. Load after site.js.
   AS.DECAY.figHero(), figKinds(), Play(el), figNucleus(), figDose(el), figTouch()   pictures in the notes
   AS.DECAY.Plates(host)    Becquerel's photographic plates: wrap a plate, add crystals or a copper cross, leave it in sunlight or a drawer, develop it
   AS.DECAY.Magnet(host)    radium, a magnet and a photographic plate: part of the radiation bends and part goes straight
   AS.DECAY.Curie(host)     Marie Curie's readings of 1898: put samples between two metal plates, predict a mineral, explain the difference
   AS.DECAY.Rays(host)      (used on n-uses.html) light of any wavelength, or fast electrons from a nucleus, reaches hydrogen atoms; a magnet can be put in the path
   AS.DECAY.Stop(host)      a Geiger counter beside a tube of cesium chloride: cool, melt, dissolve, react, double or remove the sample
   AS.DECAY.grab(svg,W,H,o) things in a drawing that are dragged by hand, clicked or moved with the Enter key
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
.nd-read b{font-size:16px}
.nd-read{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 20px;font-size:20px;justify-content:center;margin:8px 0}
.nd-full{width:100%;max-width:900px;margin:10px auto}.nd-full svg{display:block;width:100%;height:auto;touch-action:pan-y;border-radius:8px}.nd-sld{cursor:ew-resize;touch-action:none}.nd-sld:focus-visible{outline:3px solid #1b2328}[data-h]{touch-action:none}
.nd-play{text-align:center}.nd-play .btn{margin:4px 0 8px}
.nd-tb td,.nd-tb th{white-space:normal}.nd-wrap{overflow-x:auto;margin-top:12px}
@media(max-width:560px){.nd-q>p{font-size:18px}.nd-read{justify-content:center;text-align:center}.nd-read>span{white-space:nowrap}.nd-read b{display:block}.nd-opts{grid-template-columns:repeat(2,minmax(0,1fr))}.nd-card{width:calc(50% - 6px);box-sizing:border-box}.nd-tests button,.nd-ch button{min-height:44px}.nd-pics button{width:calc(33.3% - 6px);touch-action:manipulation}.nd-tb th,.nd-tb td{padding:7px 5px!important}.lab table.nt.nd-tb th,.lab table.nt.nd-tb td{font-size:14px}}`;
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
D.Play=el=>{ el.innerHTML=`<div class="nd-play"><div data-r="p">${decayPic()}</div><div class="nd-sl"><input type="range" min="0" max="100" step="0.5" value="0" aria-label="Time, from before the decay to after the decay"><div class="ends"><span>before the decay</span><span>after the decay</span></div></div><p class="nd-note" style="margin:2px auto 0;text-align:center">Drag the slider to make the nucleus decay.</p></div>`; const p=q$(el,"p"), i=el.querySelector("input");
  i.addEventListener("input",()=>{ const u=i.value/100; p.innerHTML=decayPic(u>=1?null:u); i.setAttribute("aria-valuetext",u<.42?"beryllium-10":"boron-10 and an electron"); }); };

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

/* title picture for Radiation Exposure and Risks: radiation reaching a person from four places */
D.figAround=()=>{ const W=640,H=300,p=EQ.person({h:230}),R=(x1,y1,x2,y2)=>T.arrow(x1,y1,x2,y2,HIGH,3.4,13);
  const g=EQ.at(p,320-p.w/2,46)+R(214,66,272,92)+R(214,216,272,190)+R(426,66,368,92)+R(426,216,368,190)
    +t(204,64,"space",{a:"end",fs:19,w:700})+t(204,224,"rocks and soil",{a:"end",fs:19,w:700})+t(436,64,"radon in the air",{a:"start",fs:19,w:700})+t(436,224,"medical X-rays",{a:"start",fs:19,w:700});
  return T.svg(W,H,g,"Radiation reaches a person from space, rocks and soil, radon in the air and medical X-rays",{w:W}); };

/* exposed: radiation passes through. Contaminated: radioactive material is on or in the body */
D.figTouch=()=>{ const W=640,H=322+(SMALL?6:0), p=EQ.person({h:214}), p2=EQ.person({h:214}); let g=`<line x1="320" y1="14" x2="320" y2="300" stroke="${LINE}" stroke-width="1.5"/>`;
  g+=t(160,28,"Exposed",{fs:18,w:700})+t(480,28,"Contaminated",{fs:18,w:700});
  const px=160-p.w/2, py=48; [108,146,184].forEach(y=>{ g+=A.WAVE.beam(14,300,y,{w:22,c:HIGH,amp:7}); }); g+=EQ.at(p,px,py)+[108,146,184].map(y=>T.arrow(286,y,306,y,HIGH,3,12)).join("");
  g+=EQ.at(p2,480-p2.w/2,py); const cx=480, dots=[[-20,70],[-8,90],[12,76],[-28,112],[28,100],[4,108],[-11,140],[13,150],[-12,178],[13,186],[-14,58],[16,58]];
  g+=dots.map(([x,y])=>`<circle cx="${cx+x}" cy="${py+y*.97}" r="4.2" fill="#ffd43b" stroke="${INK}" stroke-width="1.3"/>`).join("");
  g+=lines(160,286,["Radiation reaches the body.","No radioactive atoms stay behind."],{fs:14})+lines(480,286,["Radioactive atoms are on or in","the body and keep decaying."],{fs:14});
  return T.svg(W,H,g,"A person who is exposed has radiation passing through. A person who is contaminated has radioactive material on the body",{w:W}); };

/* ===================== moving things by hand ===================== */
/* things in a drawing that students drag. Each one is a <g data-d="name">. at(k) = where it is now, move(k,x,y) redraws it, drop(k,x,y) lets it go, tap(k) = a click or the Enter key */
D.grab=(svg,W,H,o)=>{ let hold=null; const pt=e=>{ const r=svg.getBoundingClientRect(); return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]; }, lim=(v,m)=>Math.max(24,Math.min(m-24,v));
  svg.addEventListener("pointerdown",e=>{ const p=e.target.closest("[data-d]"); if(!p||e.button||hold) return; const k=p.dataset.d; e.preventDefault(); if(o.busy&&o.busy()) return; const [x,y]=pt(e), h=o.at(k); hold={k,id:e.pointerId,dx:h[0]-x,dy:h[1]-y,x0:e.clientX,y0:e.clientY,on:false}; try{ svg.setPointerCapture(e.pointerId); }catch(_){} });
  svg.addEventListener("pointermove",e=>{ if(!hold||e.pointerId!==hold.id) return; if(Math.hypot(e.clientX-hold.x0,e.clientY-hold.y0)>5) hold.on=true; if(hold.on){ const [x,y]=pt(e); o.move(hold.k,lim(x+hold.dx,W),lim(y+hold.dy,H)); } });
  svg.addEventListener("pointerup",e=>{ if(!hold||e.pointerId!==hold.id) return; const h=hold; hold=null; if(!h.on) return o.tap(h.k); const [x,y]=pt(e); o.drop(h.k,lim(x+h.dx,W),lim(y+h.dy,H)); });
  svg.addEventListener("pointercancel",()=>{ if(!hold) return; hold=null; o.cancel(); });
  svg.addEventListener("keydown",e=>{ const p=e.target.closest("[data-d]"); if(!p||(e.key!=="Enter"&&e.key!==" ")||(o.busy&&o.busy())) return; e.preventDefault(); const k=p.dataset.d; o.tap(k); const n=svg.querySelector(`[data-d="${k}"]`); if(n) n.focus(); }); };
const near=(x,y,c,r)=>Math.hypot(x-c[0],y-c[1])<r;
/* words that are the same size on a phone, where the drawing has its own layout */
const z=(x,y,s,o={})=>T.t(x,y,s,Object.assign({math:false,w:600,fs:SMALL?17:14},o));
const zz=(x,y,a,o={})=>a.map((s,i)=>z(x,y+i*((o.fs||(SMALL?17:14))+3),s,o)).join("");
const anim=(host,ms,step,end)=>{ const t0=performance.now(); (function f(){ if(!host.isConnected) return; const u=(performance.now()-t0)/ms; if(u>=1) return end(); step(Math.max(0,u)); requestAnimationFrame(f); })(); };

/* ===================== light and particles ===================== */
/* wavelength limits of each kind of light in log10(m), the same as AS.EMREG. Energy of a photon = hc/wavelength. A hydrogen atom needs 13.598 eV = 2.18 x 10^-18 J (CRC Handbook) */
const LIM=[[3,-1],[-1,-2.95],[-2.95,-6.155],[-6.155,-6.398],[-6.398,-8],[-8,-11],[-11,-13]], NEED_J=2.1787e-18, HC=1.98645e-25;
const LNAME=["Radio waves","Microwaves","Infrared","Visible light","Ultraviolet","X-rays","Gamma rays"], LSHORT=[["radio","waves"],["micro-","waves"],["infra-","red"],["visible","light"],["ultra-","violet"],["X-rays"],["gamma","rays"]];
const sci=v=>{ let e=Math.floor(Math.log10(v)), m=(v/Math.pow(10,e)).toFixed(1); if(m==="10.0"){ m="1.0"; e++; } return `${m} × 10<sup>${String(e).replace("-","−")}</sup>`; };
D.Rays=host=>{ let part=false, pos=350, mag=false, held=null, asked=0, start=0, base=0, seen=false; const R=LNAME.map(()=>new Set()), F={la:null,lm:null,ea:null,em:null};
  const W=SMALL?440:760, H=SMALL?440:400, FL=SMALL?286:270, CY=132, SX=SMALL?56:92, MX=SMALL?172:300, end=W+40, AT=SMALL?[[318,70],[374,134],[318,206]]:[[500,58],[610,132],[500,206]], AR=SMALL?31:36;
  const HOME=SMALL?{src:[84,358],mag:[312,358]}:{src:[230,334],mag:[520,334]}, HOLD=[SX,CY], SLOT=[MX,CY], SW=W, SH=SMALL?190:168;
  host.innerHTML=`<div class="lab-b"><p class="lab-purpose"><b>Purpose:</b> Find out which radiation can remove an electron from an atom, and how particles are different from light.</p><div data-r="task"></div>
   <div class="nd-full"><svg data-r="s" viewBox="0 0 ${W} ${H}" role="group" aria-label="A source sends radiation at three hydrogen atoms. The source and a magnet can be moved"></svg></div>
   <div class="nd-full"><svg data-r="e" viewBox="0 0 ${SW} ${SH}" role="group" aria-label="The electromagnetic spectrum"></svg></div>
   <div class="nd-read" data-r="n"></div><div class="nd-m tip" data-r="m" aria-live="polite"></div>
   <div class="nd-wrap"><table class="nt nd-tb" style="margin:0 auto"><thead><tr><th>Radiation</th><th>Hydrogen atoms</th><th>Magnet</th></tr></thead><tbody data-r="b"></tbody></table></div><div data-r="q"></div>
   <p class="nd-note">Wavelengths on the screen are not to scale, and the electron is not really on a path around the nucleus. Real beams usually miss an atom. Here every photon and electron reaches one unless a magnet bends its path, and each ion is soon replaced by a new atom. Seven of the many atoms in the beryllium-10 sample are drawn. Each nucleus gives off one electron when it decays. The atom is then boron-10, and a new beryllium-10 atom later takes its place. A gamma ray that removes an electron usually keeps some of its energy and continues in a new direction, which is not shown.</p></div>`;
  const $=k=>q$(host,k), svg=$("s"), strip=$("e"), say=bar($("m")), task=A.TASK($("task"));
  const reg=()=>Math.min(6,Math.floor(pos/100)), lam=()=>{ const i=reg(), u=(pos-i*100)/100; return Math.pow(10,LIM[i][0]+(LIM[i][1]-LIM[i][0])*u); }, E=()=>HC/lam(), works=()=>part||E()>=NEED_J;
  const col=()=>{ const i=reg(); return i<2?"#adb5bd":i===2?A.WAVE.IR:i===3?A.WAVE.color(lam()*1e9):A.WAVE.HIGH; }, wv=()=>A.WAVE.px(1-pos/700)*.62+4;
  const lamp=(x,y,c)=>`<g transform="translate(${x} ${y})"><rect x="-44" y="-50" width="66" height="100" rx="8" fill="#495057" stroke="${DARK}" stroke-width="2"/><path d="M-32 -34H8M-32 -22H8M-32 -10H8" stroke="#868e96" stroke-width="2.4" stroke-linecap="round"/><rect x="22" y="-44" width="11" height="88" rx="2" fill="${c}" stroke="${DARK}" stroke-width="1.8"/></g>`;
  const magnet=(x,y)=>`<circle cx="${x}" cy="${y}" r="46" fill="#c92a2a" stroke="${DARK}" stroke-width="2.2"/><circle cx="${x}" cy="${y}" r="37" fill="#e03131"/><path d="M${x-26} ${y-18}A32 32 0 0 1 ${x-4} ${y-31}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>`+T.t(x,y+9,"N",{math:false,fs:26,w:700,c:"#fff"});
  /* a dish with seven of the atoms in the sample. Each nucleus gives off one electron when it decays, and the atom stays boron for a while, then a new beryllium atom takes its place.
     m = how many decays there have been, e = the number of a decay, NEXT = which atom decays */
  const NUC=[[0,0],[30,0],[15,26],[-15,26],[-30,0],[-15,-26],[15,-26]], NEXT=[2,6,0,3,1,5,4], spot=e=>NUC[NEXT[e%7]];
  const sample=(x,y,m=0,f=1)=>`<circle cx="${x}" cy="${y}" r="52" fill="#eef4f7" stroke="${DARK}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="47" fill="none" stroke="#b9c9d1" stroke-width="1.6"/>`+NEXT.map((j,q)=>{ const last=m-1-((m-1-q)%7+7)%7, age=last>=0?m-1-last:99, [a,b]=NUC[j]; return (age===0?`<circle cx="${x+a}" cy="${y+b}" r="20" fill="#ffd43b" opacity="${Math.max(0,.9-f*2).toFixed(2)}"/>`:"")+A.STD.atomC(x+a,y+b,14,age<5?"B":"Be"); }).join("");
  const PERIOD=2700, X0=SX+(SMALL?30:42);
  function scene(now){ const clear=mag&&part; let g=`<rect width="${W}" height="${FL}" fill="#fbfcfd"/><rect y="${FL}" width="${W}" height="${H-FL}" fill="#e7d3b1"/><path d="M0 ${FL}H${W}" stroke="${DARK}" stroke-width="1.8"/>`, front="", rays="";
    const src=held&&held.k==="src"?[held.x,held.y]:null, mg=held&&held.k==="mag"?[held.x,held.y]:mag?SLOT:HOME.mag;
    g+=`<path d="M${SX-46} ${CY+52}H${SX+38}L${SX+30} ${FL}H${SX-38}Z" fill="#d2a56d" stroke="${DARK}" stroke-width="2"/>`;
    if(held&&held.k==="mag") g+=`<circle cx="${MX}" cy="${CY}" r="46" fill="none" stroke="${LINE}" stroke-width="2" stroke-dasharray="7 6"/>`;
    const on=!held||held.k!=="src";
    if(mag&&!(held&&held.k==="mag")) g+=`<g class="nd-drag" data-d="mag" tabindex="0" role="button" aria-label="Magnet, in the path. Take it away">${magnet(...SLOT)}</g>`;
    const T0=(now-start)/PERIOD; let made=0, since=1; AT.forEach((_,i)=>{ const u=T0-i*.3; if(u>=0){ const e=Math.floor(u)*3+i+1; if(e>made){ made=e; since=u-Math.floor(u); } } });
    AT.forEach(([ax,ay],i)=>{ const u=T0-i*.3, cyc=Math.floor(u), f=u-cyc, at=part&&u>=0?spot(cyc*3+i):[0,0], sx=part?SX+at[0]:X0, sy=part?CY+at[1]:ay, ex=ax-AR, dist=ex-sx, spd=(end-sx)/.78, hit=dist/spd; let out=false, v=0;
      const live=on&&u>=0; let x=sx+f*spd, y=sy;
      if(live&&!clear&&works()&&f>hit){ out=true; v=(f-hit)/(1-hit); }
      if(live&&f<.8){ let k=(x-sx)/dist; if(part){ y=sy+(ay-sy)*Math.min(1,k); if(mag){ const c=x-(MX-46); if(c>0){ const r=106, m=Math.min(c,92), q=Math.asin(m/r); y-=r*(1-Math.cos(q))+(c>92?(c-92)*Math.tan(q):0); } } else if(k>1) y+=(x-ex)*[-.42,.42,.42][i]; if(y>10&&y<FL-10&&x<W+10) rays+=A.P.electron(x,y,9); }
        else if(!out&&x<W+30){ const s0=CY+(ay-CY)*.42, m=(ay-s0)/dist; rays+=A.WAVE.photon(x,s0+(x-sx)*m,Math.atan(m)*180/Math.PI,{c:col(),w:wv(),sc:SMALL?.8:.95}); } }
      const fade=live&&works()&&!clear&&cyc>0?Math.min(1,f/.12):1;
      front+=`<circle cx="${ax}" cy="${ay}" r="${AR}" fill="none" stroke="${LINE}" stroke-width="1.8" stroke-dasharray="5 5"/>`+A.P.proton(ax,ay,12);
      if(!out) front+=`<g opacity="${fade.toFixed(2)}">${A.P.electron(ex,ay,9)}</g>`; else { const X=ex+v*[70,40,80][i], Y=ay+v*[-90,-150,96][i]; if(Y>10&&Y<FL-10&&X<W-10) front+=A.P.electron(X,Y,9); }
      if(live&&f>=hit&&base) note(clear); });
    g+=rays+(on?(part?sample(SX,CY,made,since):lamp(SX,CY,col())):"")+front;
    if(on) g+=z(SMALL?6:SX,CY-62,part?"beryllium-10":"light source",{a:SMALL?"start":"middle"});
    g+=z(SMALL?W-8:(AT[0][0]+AT[1][0])/2,FL-12,"hydrogen atoms",{a:SMALL?"end":"middle"});
    if(!mag&&!(held&&held.k==="mag")) g+=`<g class="nd-drag" data-d="mag" tabindex="0" role="button" aria-label="Magnet. Put it in the path"><rect x="${HOME.mag[0]-50}" y="${HOME.mag[1]-50}" width="100" height="100" fill="transparent"/>${magnet(...HOME.mag)}</g>`+z(HOME.mag[0]+(SMALL?0:62),HOME.mag[1]+(SMALL?68:5),"magnet",{a:SMALL?"middle":"start"});
    /* the source that is not in use waits on the table */
    if(!src) g+=`<g class="nd-drag" data-d="src" tabindex="0" role="button" aria-label="${part?"Light source":"Beryllium-10 sample"}. Put it on the stand"><rect x="${HOME.src[0]-54}" y="${HOME.src[1]-52}" width="108" height="104" fill="transparent"/>${part?lamp(HOME.src[0]+6,HOME.src[1],"#ffffff"):sample(...HOME.src)}</g>`+z(HOME.src[0]+(SMALL?0:62),HOME.src[1]+(SMALL?68:5),part?"light source":"beryllium-10",{a:SMALL?"middle":"start"});
    else g+=`<rect x="${SX-56}" y="${CY-58}" width="112" height="112" rx="8" fill="none" stroke="#0E5F72" stroke-width="2.4" stroke-dasharray="7 6"/>`+(part?lamp(src[0],src[1],"#ffffff"):sample(src[0],src[1]));
    if(held&&held.k==="mag") g+=magnet(...mg);
    svg.innerHTML=g; }
  /* a result is written down when the radiation has reached the atoms or passed the magnet */
  function note(){ const key=(part?"e":"l")+(mag?"m":"a"), ok=works(); let ch=false; base=0;
    if(!mag&&!part){ const v=ok?"yes":"no"; if(!R[reg()].has(v)){ R[reg()].add(v); ch=true; } }
    const val=mag?(part?"path bends":"path stays straight"):part?"electrons removed":null; if(val&&F[key]!==val){ F[key]=val; ch=true; }
    say("tip",mag?(part?"The fast electrons follow a curved path and miss the atoms. A magnet pushes on moving particles that have a charge.":"The light goes straight past the magnet. Light has no charge."):part?"The fast electrons knock electrons off the atoms and leave hydrogen ions behind.":ok?`One photon of ${low()} has enough energy to remove an electron. A hydrogen ion is left behind.`:`The electrons stay. One photon of ${low()} does not have enough energy to remove an electron.`);
    if(ch||true) paint(); }
  const low=()=>LNAME[reg()].toLowerCase().replace("x-","X-").replace("infrared","infrared light").replace("ultraviolet","ultraviolet light").replace(/s$/,"").replace("radio wave","radio waves").replace("microwave","microwaves").replace("X-ray","X-rays").replace("gamma ray","gamma rays");
  const PX=SMALL?6:16, CW=(SW-2*PX)/7;
  function spectrum(){ const y0=SMALL?54:46, h=44, x=PX+pos/700*7*CW, dim=part; let g=`<defs><linearGradient id="ndvis">${[700,620,580,530,480,420].map((n,i)=>`<stop offset="${i/5}" stop-color="${A.WAVE.color(n)}"/>`).join("")}</linearGradient></defs>`;
    g+=z(PX,SMALL?20:18,"longer wavelength",{a:"start",c:GRAY,fs:SMALL?16:14})+z(SW-PX,SMALL?20:18,"shorter wavelength",{a:"end",c:GRAY,fs:SMALL?16:14});
    g+=`<g opacity="${dim?.35:1}">`; LNAME.forEach((n,i)=>{ const X=PX+i*CW; g+=`<rect x="${X}" y="${y0}" width="${CW}" height="${h}" fill="${i===3?"url(#ndvis)":["#eef1f3","#e3e8eb","#fde3d3","","#e9e2fb","#d9cdf8","#c7b5f5"][i]}" stroke="${DARK}" stroke-width="1.4"/>`; });
    /* the wave gets shorter from left to right */
    let d="", ph=0; for(let X=PX+4;X<SW-PX-4;X+=1.2){ const u=(X-PX)/(7*CW), w=70*Math.pow(.11,u)*(SMALL?.75:1); ph+=1.2/w*2*Math.PI; d+=(d?"L":"M")+X.toFixed(1)+" "+(y0+h/2+Math.sin(ph)*13).toFixed(1); } g+=`<path d="${d}" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>`;
    LNAME.forEach((n,i)=>{ const X=PX+(i+.5)*CW, r=R[i], s=!r.size?"":r.size>1?"some":r.has("yes")?"yes":"no"; g+=SMALL?zz(X,y0+h+20,LSHORT[i],{fs:15}):z(X,y0+h+20,LNAME[i].toLowerCase().replace("x-","X-"),{fs:14}); const Y=y0+h+(SMALL?62:46); if(s) g+=z(X,Y,s,{fs:SMALL?17:16,w:700,c:s==="no"?"#C40000":"#00843C"}); });
    g+=`</g>`+z(SW/2,SH-6,dim?"Fast electrons are not on this spectrum.":"Does it remove the electron?",{fs:SMALL?17:15});
    if(!dim) g+=`<g class="nd-sld" data-h="1" tabindex="0" role="slider" aria-label="Wavelength of the light" aria-valuemin="0" aria-valuemax="700" aria-valuenow="${Math.round(pos)}" aria-valuetext="${LNAME[reg()]}"><path d="M${x} ${y0-5}V${y0+h+5}" stroke="${INK}" stroke-width="7"/><path d="M${x} ${y0-5}V${y0+h+5}" stroke="#fff" stroke-width="3"/><path d="M${x-13} ${y0-20}H${x+13}V${y0-9}L${x} ${y0+3}L${x-13} ${y0-9}Z" fill="#0E5F72" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/></g>`;
    const f=strip.contains(document.activeElement); strip.innerHTML=g; if(f){ const n=strip.querySelector("[data-h]"); if(n) n.focus({preventScroll:true}); } }
  function paint(){ spectrum(); $("n").innerHTML=part?`<span><b>Energy of each electron:</b> up to 8.9 × 10<sup>−14</sup> J</span><span><b>Needed to remove an electron:</b> 2.2 × 10<sup>−18</sup> J</span>`:`<span><b>Wavelength:</b> ${sci(lam())} m</span><span><b>Energy of each photon:</b> ${sci(E())} J</span><span><b>Needed to remove an electron:</b> 2.2 × 10<sup>−18</sup> J</span>`;
    const y=lo()&&hi()?"electrons removed only at short wavelengths":hi()?"electrons removed":lo()?"electrons stay":"–"; $("b").innerHTML=`<tr><td class="l"><b>Light</b></td><td>${y}</td><td>${F.lm||"–"}</td></tr><tr><td class="l"><b>Fast electrons</b></td><td>${F.ea||"–"}</td><td>${F.em||"–"}</td></tr>`;
    if(!asked&&lo()&&hi()&&F.lm&&F.ea&&F.em) ask(); guide(); }
  const lo=()=>R.some(r=>r.has("no")), hi=()=>R.some(r=>r.has("yes"));
  function guide(){ if(asked===3) return task.set({tag:"Last step",do:"Read on. You can keep testing other wavelengths."}); if(asked) return task.set({do:"Answer the question below the table."});
    if(!lo()||!hi()) return task.set(part?{do:"Drag the <b>light source</b> back to the stand."}:mag?{do:"Drag the <b>magnet</b> out of the path first."}:!lo()?{do:pos<470?"Watch the light reach the atoms.":"Drag the <b>marker</b> on the spectrum to a <b>longer</b> wavelength.",look:"Does the light remove an electron?"}:{do:"Drag the <b>marker</b> along the spectrum until the light removes electrons.",look:"Watch the hydrogen atoms."});
    if(!F.ea) return task.set(!part?{do:"Drag the <b>beryllium-10</b> to the stand.",look:"Each nucleus gives off one fast electron when it decays."}:mag?{do:"Drag the <b>magnet</b> out of the path."}:{do:"Watch the fast electrons reach the atoms."});
    if(!F.em) return task.set(!part?{do:"Drag the <b>beryllium-10</b> to the stand."}:!mag?{do:"Drag the <b>magnet</b> into the path of the electrons.",look:"Watch the path."}:{do:"Watch the path of the electrons."});
    task.set(!mag?{do:"Drag the <b>magnet</b> into the path."}:part?{do:"Leave the magnet there, and drag the <b>light source</b> back to the stand.",look:"Does the magnet bend light?"}:{do:"Watch the path of the light."}); }
  const fresh=()=>{ start=performance.now(); base=1; say("tip","Watch what happens."); paint(); scene(start); }, still=()=>{ base=1; paint(); };
  const swap=()=>{ part=!part; fresh(); }, setMag=v=>{ if(mag!==v){ mag=v; fresh(); } else scene(performance.now()); };
  D.grab(svg,W,H,{at:k=>k==="mag"?(mag?SLOT:HOME.mag):HOME.src,move(k,x,y){ held={k,x,y}; scene(performance.now()); },drop(k,x,y){ held=null; if(k==="src"){ if(near(x,y,HOLD,96)) swap(); else fresh(); } else setMag(y<FL-6&&near(x,y,SLOT,110)); },tap(k){ k==="src"?swap():setMag(!mag); },cancel(){ held=null; fresh(); }});
  const to=e=>{ const r=strip.getBoundingClientRect(); pos=Math.max(1,Math.min(699,((e.clientX-r.left)*SW/r.width-PX)/CW*100)); still(); }; let dn=false;
  strip.addEventListener("pointerdown",e=>{ if(part||e.button) return; const r=strip.getBoundingClientRect(), y=(e.clientY-r.top)*SH/r.height; if(y>150) return; e.preventDefault(); dn=true; try{ strip.setPointerCapture(e.pointerId); }catch(_){} to(e); });
  strip.addEventListener("pointermove",e=>{ if(dn) to(e); }); ["pointerup","pointercancel"].forEach(n=>strip.addEventListener(n,()=>{ if(dn){ dn=false; start=performance.now(); still(); } }));
  strip.addEventListener("keydown",e=>{ const s={ArrowLeft:-10,ArrowDown:-10,ArrowRight:10,ArrowUp:10,PageUp:100,PageDown:-100}[e.key]; if(!s||part) return; e.preventDefault(); pos=Math.max(1,Math.min(699,pos+s)); still(); });
  function ask(){ asked=1; D.choose($("q"),{q:"What decides whether light can remove an electron?",ch:[["how long the light shines",false,"Leave visible light on the atoms as long as you like. Is an electron ever removed?"],["how much energy each photon has",true,"One photon must have enough energy by itself. More photons with too little energy do not help."],["how fast the photons move",false,"All light travels at the same speed in a vacuum. What is different about an X-ray photon?"]],done(){ asked=2; guide();
      D.choose($("q"),{q:"What is evidence that the fast electrons are not a type of light?",ch:[["They removed electrons from the atoms.",false,"Some types of light did this too. Which result was different for every type of light?"],["They came from a nucleus.",false,"Gamma rays can come from a nucleus as well, and they are light. Look at the magnet column."],["Their path was bent by the magnet.",true,"The magnet bends the path of the electrons because they have a charge. Light has no charge, so it goes straight."]],done(){ asked=3; guide(); }}); }}); }
  say("tip","Watch what happens."); start=performance.now(); base=1; paint(); scene(start);
  /* the picture moves only while it is on the screen */
  let on=false, off=0; new IntersectionObserver(v=>{ const w=v[v.length-1].isIntersecting; if(w&&!on){ on=true; if(off) start+=performance.now()-off; else start=performance.now(); (function f(){ if(!on||!host.isConnected) return; scene(performance.now()); requestAnimationFrame(f); })(); } else if(!w&&on){ on=false; off=performance.now(); } }).observe(svg); };

/* ===================== Becquerel's plates ===================== */
let uid=0;
/* a developed plate, 100 x 100. kind: none, patch, cross, all, allcross */
const plate=(kind,id)=>{ const b=`<rect x="2" y="2" width="96" height="96" rx="3" fill="#dcdad5" stroke="${DARK}" stroke-width="2"/>`+(/^all/.test(kind)?`<g class="dk"><rect x="3" y="3" width="94" height="94" rx="2" fill="#565656"/>${kind==="allcross"?`<path d="M44 30H56V44H70V56H56V70H44V56H30V44H44Z" fill="#c4c2bd"/>`:""}</g>`:"");
  if(kind==="none"||/^all/.test(kind)) return b;
  return `<defs><filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter></defs>`+b+`<g class="dk" filter="url(#${id})"><path d="M24 34Q30 22 50 23Q72 22 77 36Q83 54 74 70Q62 80 46 77Q26 77 23 62Q18 48 24 34Z" fill="#4d4d4d"/>${kind==="cross"?`<path d="M44 30H56V44H70V56H56V70H44V56H30V44H44Z" fill="#c4c2bd"/>`:""}</g>`; };
const plateSVG=kind=>`<svg viewBox="0 0 100 100" aria-hidden="true">${plate(kind,"ndp"+(++uid))}</svg>`;
const KIND={none:"no image",patch:"dark patch",cross:"dark patch with a pale cross",all:"dark all over",allcross:"dark all over except a cross"};
const CRYSTALS=[[-46,-22,30],[-14,-34,34],[24,-26,32],[48,2,26],[-50,14,28],[-18,8,36],[18,18,34],[-30,38,28],[6,42,30],[40,34,24]].map(([x,y,s],i)=>`<path d="M${x-s*.5} ${y+s*.16}L${x-s*.2} ${y-s*.42}L${x+s*.32} ${y-s*.36}L${x+s*.52} ${y+s*.1}L${x+s*.14} ${y+s*.44}L${x-s*.32} ${y+s*.4}Z" fill="${["#dbe65a","#cfdc49","#e6ee7d"][i%3]}" stroke="${DARK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${x-s*.2} ${y-s*.42}L${x} ${y}L${x+s*.52} ${y+s*.1}M${x} ${y}L${x-s*.32} ${y+s*.4}" fill="none" stroke="#fff" stroke-width="1.6" opacity=".75"/>`).join("");
const CROSS="M-12 -40H12V-12H40V12H12V40H-12V12H-40V-12H-12Z";

D.Plates=host=>{ const S={salt:false,cross:false,paper:false}, seen=[]; let loc="desk", light=null, busy=false, held=null, fx=null, asked=false, solved=false;
  const W=SMALL?440:760, H=SMALL?650:466, C=SMALL?{sun:[116,124],drawer:[116,356],desk:[324,124],tray:[324,356]}:{sun:[128,122],drawer:[128,336],desk:[380,122],tray:[632,122]}, HOME=SMALL?{salt:[78,556],cross:[218,556],paper:[356,556]}:{salt:[330,336],cross:[478,336],paper:[630,336]}, PL=SMALL?132:140;
  host.innerHTML=`<div class="lab-b"><p class="lab-purpose"><b>Purpose:</b> Find out what darkened Becquerel’s photographic plates.</p><div data-r="task"></div>
   <div class="nd-full"><svg data-r="s" viewBox="0 0 ${W} ${H}" role="group" aria-label="Becquerel’s table, seen from above, with a photographic plate, black paper, a copper cross and uranium salt crystals"></svg></div>
   <div class="nd-m tip" data-r="m" aria-live="polite"></div><div class="nd-done" data-r="d"></div><div data-r="q"></div>
   <p class="nd-note">Simulated from Becquerel’s reports of February 24 and March 2, 1896. The plates without crystals or without paper are added here for comparison. Real plates were handled in a darkroom, so the light in the room is left out.</p></div>`;
  const $=k=>q$(host,k), svg=$("s"), say=bar($("m")), task=A.TASK($("task"));
  const kind=()=>!S.paper&&light==="sun"?(S.cross?"allcross":"all"):S.salt?(S.cross?"cross":"patch"):"none", had=f=>seen.some(f);
  const at=k=>k==="plate"?C[loc]:S[k]?C[loc]:HOME[k];
  /* one thing on the table. on = it is on the plate */
  const art={salt:on=>`<g transform="scale(${on?.66:.8})"><circle r="70" fill="transparent"/>${CRYSTALS}</g>`,cross:on=>`<g transform="scale(${on?.7:.95})"><path d="${CROSS}" fill="#c9764a" stroke="${DARK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-7 -34V-8H-34" fill="none" stroke="#fff" stroke-width="2.4" opacity=".55"/></g>`,
    paper:on=>{ const a=on?PL/2:50; return `<rect x="${-a}" y="${-a}" width="${2*a}" height="${2*a}" rx="3" fill="#26262a" stroke="${loc==="drawer"&&on?"#8a7a6a":DARK}" stroke-width="2.2"/><path d="M${-a} ${-a+26}L${-a+26} ${-a}M${a} ${-a+26}L${a-26} ${-a}M${-a} ${a-26}L${-a+26} ${a}M${a} ${a-26}L${a-26} ${a}" stroke="#66666e" stroke-width="1.8"/>`; }};
  const LAB={salt:"Uranium salt crystals",cross:"Copper cross",paper:"Black paper"};
  function draw(){ const wood=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`; let g=wood(0,0,W,H,"#d9b27c"); for(let y=34;y<H;y+=62) g+=`<path d="M0 ${y}H${W}" stroke="#b98a55" stroke-width="1.4" opacity=".55"/>`;
    /* sunlight through a window: two bright panes with the shadow of the frame between them */
    const [sx,sy]=C.sun, sh=fx&&fx.t==="sun"?(fx.u-.5)*34:0, a=light==="sun"&&loc==="sun"&&!fx?.35:1; g+=`<g opacity="${a}" transform="translate(${sh} 0)"><path d="M${sx-86} ${sy-96}H${sx+66}L${sx+96} ${sy+96}H${sx-56}Z" fill="#fff6c9"/><path d="M${sx-10} ${sy-96}L${sx+20} ${sy+96}M${sx-71} ${sy}H${sx+81}" stroke="#d9b27c" stroke-width="7"/></g>`;
    const [dx,dy]=C.drawer; g+=`<rect x="${dx-100}" y="${dy-92}" width="200" height="184" rx="6" fill="#6b4a2f" stroke="${DARK}" stroke-width="2.4"/><rect x="${dx-86}" y="${dy-80}" width="172" height="160" rx="3" fill="#2c2119"/>`;
    const [tx,ty]=C.tray; g+=`<rect x="${tx-98}" y="${ty-94}" width="196" height="188" rx="14" fill="#f1f3f5" stroke="${DARK}" stroke-width="2.4"/><rect x="${tx-84}" y="${ty-80}" width="168" height="160" rx="9" fill="#bfe3ee" stroke="#7fa9b6" stroke-width="1.8"/><path d="M${tx-70} ${ty-64}q14 -8 28 0t28 0" fill="none" stroke="#fff" stroke-width="2.6" opacity=".8"/>`;
    const [bx,by]=C.desk; if(loc!=="desk"||(held&&held.k==="plate")) g+=`<rect x="${bx-PL/2}" y="${by-PL/2}" width="${PL}" height="${PL}" rx="3" fill="none" stroke="#8a6236" stroke-width="2" stroke-dasharray="7 6"/>`;
    const cap=(c,s,o)=>z(c[0],c[1]+(SMALL?114:112),s,o); g+=cap(C.sun,"sunlight")+cap(C.drawer,SMALL?"dark drawer":"dark drawer",{})+cap(C.desk,"photographic plate")+cap(C.tray,"developer");
    ["salt","cross","paper"].forEach(k=>{ if(!S[k]&&!(held&&held.k===k)) g+=`<g class="nd-drag" data-d="${k}" tabindex="0" role="button" aria-label="${LAB[k]}. Put on the plate" transform="translate(${HOME[k]})"><rect x="-56" y="-50" width="112" height="100" fill="transparent"/>${art[k](false)}</g>`; });
    const nm=(k,q)=>`<g opacity="${S[k]?.45:1}">${q}</g>`; g+=nm("salt",zz(HOME.salt[0],HOME.salt[1]+(SMALL?66:70),["uranium salt","crystals"]))+nm("cross",z(HOME.cross[0],HOME.cross[1]+(SMALL?66:70),"copper cross"))+nm("paper",z(HOME.paper[0],HOME.paper[1]+(SMALL?72:70),"black paper"));
    /* the plate with everything that is on it */
    const [px,py]=held&&held.k==="plate"?[held.x,held.y]:C[loc], half=PL/2, off=held&&held.k!=="plate"?held.k:null; let p=`<rect x="${-half}" y="${-half}" width="${PL}" height="${PL}" rx="3" fill="#efece2" stroke="${loc==="drawer"?"#8a7a6a":DARK}" stroke-width="2.2"/><path d="M${-half+12} ${-half+34}L${-half+34} ${-half+12}M${-half+12} ${-half+50}L${-half+50} ${-half+12}" stroke="#fff" stroke-width="3" opacity=".8"/>`;
    g+=`<g class="nd-drag" data-d="plate" tabindex="0" role="button" aria-label="Photographic plate, ${{desk:"on the table",sun:"in the sunlight",drawer:"in the drawer",tray:"in the developer"}[loc]}. Move it to the next place" transform="translate(${px} ${py})">`;
    if(fx&&fx.t==="dev") g+=`<g transform="translate(${-half} ${-half}) scale(${PL/100})">${plate("none")}<g opacity="${Math.min(1,fx.u*1.25).toFixed(2)}">${plate(fx.k,"nddv")}</g></g>`; else g+=p; g+="</g>";
    if(!(fx&&fx.t==="dev")) ["paper","cross","salt"].forEach(k=>{ if(S[k]&&off!==k) g+=k==="paper"?`<g class="nd-drag" data-d="plate" transform="translate(${px} ${py})">${art.paper(true)}</g>`:`<g class="nd-drag" data-d="${k}" tabindex="0" role="button" aria-label="${LAB[k]}, on the plate. Take it off" transform="translate(${px} ${py})">${art[k](true)}</g>`; });
    if(S.salt&&S.cross&&!off&&!(fx&&fx.t==="dev")) g+=`<path transform="translate(${px} ${py}) scale(.7)" d="${CROSS}" fill="none" stroke="#a4481f" stroke-width="3" stroke-dasharray="7 5" pointer-events="none"/>`;
    /* a corner of the paper to pull it off by */
    if(S.paper&&off!=="paper"&&!(fx&&fx.t==="dev")&&loc==="desk"&&!(held&&held.k==="plate")) g+=`<g class="nd-drag" data-d="paper" tabindex="0" role="button" aria-label="Black paper, on the plate. Take it off" transform="translate(${px} ${py})"><rect x="${half-44}" y="${-half-6}" width="52" height="50" fill="transparent"/><path d="M${half-30} ${-half-2}L${half+2} ${-half+30}L${half-28} ${-half+28}Z" fill="#77777f" stroke="${DARK}" stroke-width="2" stroke-linejoin="round"/></g>`;
    if(fx&&fx.t==="drawer"){ const c=Math.min(1,Math.min(fx.u,1-fx.u)*5); g+=`<rect x="${dx-100}" y="${dy-92}" width="200" height="${184*c}" rx="6" fill="#c0925a" stroke="${DARK}" stroke-width="2.4"/>`+(c>.9?`<rect x="${dx-30}" y="${dy+52}" width="60" height="14" rx="7" fill="#f0c36d" stroke="${DARK}" stroke-width="2"/>`+z(dx,dy+4,"several days",{fs:18,w:700}):""); }
    if(fx&&fx.t==="sun") g+=`<rect x="${sx-74}" y="${sy-92}" width="148" height="30" rx="8" fill="#fff" stroke="${DARK}" stroke-width="1.8"/>`+z(sx,sy-71,"several hours",{fs:18,w:700});
    if(held&&held.k!=="plate") g+=`<g transform="translate(${held.x} ${held.y})">${art[held.k](false)}</g>`;
    svg.innerHTML=g; }
  /* the order of the tests: a bare plate, a wrapped plate, crystals on a wrapped plate, crystals in the dark */
  const NEED=[r=>!r.paper&&r.sun,r=>!r.salt&&r.paper&&r.sun,r=>r.salt&&r.sun&&r.paper,r=>r.salt&&!r.sun];
  function guide(){ if(busy) return task.set({tag:"Watch",do:fx&&fx.t==="dev"?"The image appears in the developer.":"The plate is left alone."}); const [s,d,n,u]=NEED.map(had), on=S.salt, w=S.paper;
    if(light) return task.set({do:"Drag the plate into the <b>developer</b>.",look:"What do you expect to see?"});
    if(solved) return task.set({tag:"Last step",do:"Read on to see what Becquerel concluded. You can also test the <b>copper cross</b>."});
    if(asked) return task.set({do:"Answer the question below the plates."});
    const SUN={do:"Drag the plate into the <b>sunlight</b>."};
    if(!s) return task.set(w?{do:"Pull the <b>black paper</b> off by its corner."}:{do:"Drag the <b>photographic plate</b> into the <b>sunlight</b>.",look:"What does sunlight do to a plate?"});
    if(!d) return task.set(on?{do:"Take the <b>crystals</b> off the plate."}:!w?{do:"Drag the <b>black paper</b> onto the new plate to wrap it.",look:"Can the paper keep sunlight out?"}:SUN);
    if(!n) return task.set(!w?{do:"Drag the <b>black paper</b> onto the plate."}:!on?{do:"Drag the <b>crystals</b> onto the wrapped plate."}:SUN);
    task.set(!on?{do:"Drag the <b>crystals</b> onto the plate."}:{do:"Drag the plate with crystals into the <b>dark drawer</b>.",look:"There is no sunlight in the drawer."}); }
  const rest=()=>{ held=null; draw(); guide(); };
  function put(k,v){ held=null; if(S[k]!==v){ if(light||loc!=="desk"){ say("yet","<b>Not yet.</b> This plate has been used. Drag it into the developer first."); return rest(); } S[k]=v; say("tip",v?`The ${LAB[k].toLowerCase()} ${k==="salt"?"are":"is"} on the plate.`:`The ${LAB[k].toLowerCase()} ${k==="salt"?"are":"is"} off the plate.`); } rest(); }
  function go(to){ held=null; if(to===loc||to==="desk") return rest(); if(to!=="tray"&&light){ say("yet","<b>Not yet.</b> Drag this plate into the developer before you test another."); return rest(); }
    if(to==="tray"){ if(!light){ say("yet","<b>Not yet.</b> Leave the plate in the sunlight or in the dark drawer first."); return rest(); } const k=kind(), row={salt:S.salt,cross:S.cross,paper:S.paper,sun:light==="sun",k}; loc="tray"; busy=true; fx={t:"dev",k,u:0}; say("tip","The plate is in the developer."); guide();
      return anim(host,2600,u=>{ fx.u=u; draw(); },()=>{ busy=false; fx=null; loc="desk"; light=null; let i=seen.findIndex(r=>r.salt===row.salt&&r.cross===row.cross&&r.sun===row.sun&&r.paper===row.paper); const nw=i<0; if(nw){ seen.push(row); i=seen.length-1; }
        say("good",`<b>Plate ${i+1}</b> ${/^all/.test(k)?"is":"shows"} ${k==="none"||/^all/.test(k)?KIND[k]:"a "+KIND[k]}.${nw?"":" You got the same result as before."} A new plate is on the table.`);
        $("d").innerHTML=seen.map((r,j)=>`<div class="nd-card">${plateSVG(r.k)}<b>Plate ${j+1}: ${KIND[r.k]}</b>${r.salt?"crystals":"no crystals"}${r.cross?", copper cross":""}<br>${r.sun?"sunlight":"dark drawer"}, ${r.paper?"black paper":"no paper"}</div>`).join(""); draw();
        if(!asked&&NEED.every(had)){ asked=true; D.choose($("q"),{q:"What darkened the wrapped plates under the crystals?",ch:[["sunlight that passed through the black paper",false,"Sunlight darkens a plate with no paper. What happened to the wrapped plate in sunlight without crystals?"],["the crystals, but only while sunlight shines on them",false,"Look at the plate with crystals from the drawer. Was there any sunlight there?"],["something given off by the crystals, even in the dark",true,"The crystals made an image in sunlight and in the dark. The wrapped plate without crystals had none, so the paper does keep sunlight out."],["the black paper",false,"The wrapped plate without crystals had black paper too. Did it have an image?"]],done(){ solved=true; guide(); }}); }
        guide(); }); }
    loc=to; busy=true; fx={t:to==="sun"?"sun":"drawer",u:0}; say("tip",to==="sun"?"The plate is left in the sunlight.":"The drawer is closed."); guide(); anim(host,2300,u=>{ fx.u=u; draw(); },()=>{ busy=false; fx=null; light=to==="sun"?"sun":"dark"; say("tip","The plate still looks the same. Its image appears only in the developer."); rest(); }); }
  D.grab(svg,W,H,{busy:()=>busy,at,move(k,x,y){ held={k,x,y}; draw(); },
    drop(k,x,y){ const to=["sun","drawer","tray","desk"].find(n=>Math.abs(x-C[n][0])<100&&Math.abs(y-C[n][1])<104); if(k==="plate"||(S[k]&&to&&to!==loc&&to!=="desk")) return to?go(to):rest(); /* what is on the plate brings the plate along */ put(k,near(x,y,C[loc],88)); },
    tap(k){ if(k!=="plate") return put(k,!S[k]); if(light) return go("tray"); go(S.salt&&had(NEED[2])?"drawer":"sun"); },cancel:rest});
  say("tip","Drag things onto the plate, or click them."); rest(); };

/* ===================== radium, a magnet and a photographic plate ===================== */
/* Paul Villard's experiment of 1900: radium in a lead box with a small opening, a thin sheet of lead that stops the alpha particles, and a wrapped plate.
   With a magnet, the beta particles bend and make a second mark. The gamma rays go straight. The rays are drawn only after students have explained the marks */
D.Magnet=host=>{ const W=SMALL?440:760, H=SMALL?580:410, CY=SMALL?124:138, BX=SMALL?60:92, MS=[SMALL?186:290,CY], PS=[SMALL?344:486,CY], TR=SMALL?[326,392]:[654,CY], MH=SMALL?[110,392]:[250,330], PH=SMALL?[200,392]:[486,332], FL=SMALL?288:266;
  let mag=false, loc="home", used=false, busy=false, held=null, fx=null, asked=0; const seen=[];
  host.innerHTML=`<div class="lab-b"><p class="lab-purpose"><b>Purpose:</b> Find out whether all of the radiation from radium is the same.</p><div data-r="task"></div>
   <div class="nd-full"><svg data-r="s" viewBox="0 0 ${W} ${H}" role="group" aria-label="Radium in a lead box with a small opening, a place for a photographic plate, a magnet and a tray of developer"></svg></div>
   <div class="nd-m tip" data-r="m" aria-live="polite"></div><div class="nd-done" data-r="d"></div><div data-r="q"></div>
   <p class="nd-note">Based on an experiment by Paul Villard in 1900, with simplified steps. The plate is wrapped in black paper. A radium sample also holds the radioactive elements that radium decays into, and most of the radiation seen here comes from them. A thin sheet of lead over the opening stops a third kind of radiation, which is on the next page.</p></div>`;
  const $=k=>q$(host,k), svg=$("s"), say=bar($("m")), task=A.TASK($("task")), had=m=>seen.includes(m);
  const magnet=(x,y)=>`<circle cx="${x}" cy="${y}" r="46" fill="#c92a2a" stroke="${DARK}" stroke-width="2.2"/><circle cx="${x}" cy="${y}" r="37" fill="#e03131"/><path d="M${x-26} ${y-18}A32 32 0 0 1 ${x-4} ${y-31}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>`+T.t(x,y+(SMALL?30:31),"N",{math:false,fs:22,w:700,c:"#fff"});
  const edge=(x,y)=>`<rect x="${x-24}" y="${y-86}" width="48" height="172" fill="transparent"/><rect x="${x-9}" y="${y-84}" width="18" height="168" rx="3" fill="#26262a" stroke="${DARK}" stroke-width="2.2"/><path d="M${x-4} ${y-74}V${y+74}" stroke="#66666e" stroke-width="2"/>`;
  const face=(m,op,id)=>`<rect x="-46" y="-66" width="92" height="132" rx="3" fill="#dcdad5" stroke="${DARK}" stroke-width="2"/><defs><filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.4"/></filter></defs><g class="dk" opacity="${op}" filter="url(#${id})"><circle r="11" cy="20" fill="${m?"#858585":"#3f3f3f"}"/>${m?`<ellipse cy="-34" rx="11" ry="20" fill="#6b6b6b"/>`:""}</g>`;
  /* the bent path: straight to the magnet, a curve over it, then straight to the plate */
  const X0=BX+(SMALL?44:52), bend=(x,R)=>{ const k=x-(MS[0]-46); if(k<=0) return CY; const m=Math.min(k,92), q=Math.asin(m/R); return CY-R*(1-Math.cos(q))-(k>92?(k-92)*Math.tan(q):0); };
  function draw(now){ let g=`<rect width="${W}" height="${FL}" fill="#fbfcfd"/><rect y="${FL}" width="${W}" height="${H-FL}" fill="#e7d3b1"/><path d="M0 ${FL}H${W}" stroke="${DARK}" stroke-width="1.8"/>`;
    const hk=held&&held.k, inTray=loc==="tray";
    g+=`<path d="M${BX-40} ${CY+48}H${BX+40}L${BX+32} ${FL}H${BX-32}Z" fill="#d2a56d" stroke="${DARK}" stroke-width="2"/><rect x="${PS[0]-26}" y="${CY+84}" width="52" height="${FL-CY-84}" fill="#d2a56d" stroke="${DARK}" stroke-width="2"/>`;
    g+=`<rect x="${TR[0]-(SMALL?78:84)}" y="${TR[1]-90}" width="${SMALL?156:168}" height="180" rx="14" fill="#f1f3f5" stroke="${DARK}" stroke-width="2.4"/><rect x="${TR[0]-(SMALL?65:71)}" y="${TR[1]-77}" width="${SMALL?130:142}" height="154" rx="9" fill="#bfe3ee" stroke="#7fa9b6" stroke-width="1.8"/>`+z(TR[0],TR[1]+(SMALL?114:112),"developer");
    if(!mag&&hk==="mag") g+=`<circle cx="${MS[0]}" cy="${MS[1]}" r="46" fill="none" stroke="${GRAY}" stroke-width="2" stroke-dasharray="7 6"/>`;
    if(loc!=="stand"||hk==="plate") g+=`<rect x="${PS[0]-9}" y="${CY-84}" width="18" height="168" rx="3" fill="none" stroke="${GRAY}" stroke-width="2" stroke-dasharray="6 5"/>`;
    if(mag&&hk!=="mag") g+=`<g class="nd-drag" data-d="mag" tabindex="0" role="button" aria-label="Magnet, beside the opening. Take it away">${magnet(...MS)}</g>`;
    /* after the question, the radiation can be seen */
    if(asked===2&&!hk){ const end=PS[0]-12, T0=(now||0)/2100; for(let j=0;j<4;j++){ const u=(T0+j/4)%1, x=X0+u*(end-X0); if(j%2) g+=A.WAVE.photon(Math.max(x,X0+46),CY,0,{c:HIGH,w:14,sc:.62}); else g+=A.P.electron(x,mag?bend(x,j?250:190):CY,8); } }
    /* the lead box, cut open */
    g+=`<path d="M${BX-44} ${CY-46}H${BX+44}V${CY-9}H${BX+16}V${CY-20}H${BX-22}V${CY+20}H${BX+16}V${CY+9}H${BX+44}V${CY+46}H${BX-44}Z" fill="#868e96" stroke="${DARK}" stroke-width="2.2" stroke-linejoin="round"/><g transform="translate(${BX-4} ${CY+6})">${EQ.pile({w:30,h:13,c:"#e9ecef"}).at(0,13)}</g><rect x="${BX+44}" y="${CY-16}" width="5" height="32" fill="#495057" stroke="${DARK}" stroke-width="1.2"/>`;
    g+=z(SMALL?6:BX,CY-58,"radium in lead",{a:SMALL?"start":"middle"})+z(PS[0],CY-98,SMALL?"plate":"photographic plate");
    if(!mag&&hk!=="mag") g+=`<g class="nd-drag" data-d="mag" tabindex="0" role="button" aria-label="Magnet. Put it beside the opening">${magnet(...MH)}</g>`;
    if(!mag&&hk!=="mag") g+=z(MH[0]+(SMALL?0:62),MH[1]+(SMALL?70:5),"magnet",{a:SMALL?"middle":"start"});
    const P=hk==="plate"?[held.x,held.y]:loc==="stand"?PS:loc==="tray"?null:PH;
    if(P){ const flat=loc==="home"&&hk!=="plate"&&!SMALL; g+=`<g class="nd-drag" data-d="plate" tabindex="0" role="button" aria-label="Photographic plate, ${loc==="stand"?"on the stand. Move it to the developer":"not used yet. Put it on the stand"}">${flat?`<g transform="translate(${P[0]} ${P[1]}) rotate(90)">${edge(0,0)}</g>`:edge(...P)}</g>`; if(loc==="home"&&hk!=="plate") g+=z(P[0],P[1]+(SMALL?106:32),"new plate"); }
    if(inTray&&fx) g+=`<g transform="translate(${TR[0]} ${TR[1]})">${face(fx.m,Math.min(1,fx.u*1.25).toFixed(2),"ndmg")}</g>`;
    if(fx&&fx.t==="wait") g+=`<rect x="${(MS[0]+PS[0])/2-62}" y="${CY+62}" width="124" height="28" rx="8" fill="#fff" stroke="${DARK}" stroke-width="1.8"/>`+z((MS[0]+PS[0])/2,CY+82,"several hours",{fs:16,w:700});
    if(hk==="mag") g+=magnet(held.x,held.y);
    svg.innerHTML=g; }
  function guide(){ if(busy) return task.set({tag:"Watch",do:fx&&fx.t==="dev"?"The marks appear in the developer.":"The plate is left on the stand."});
    if(used) return task.set({do:"Drag the plate into the <b>developer</b>.",look:mag?"Will the mark be in the same place?":"What do you expect to see?"});
    if(asked===2) return task.set({tag:"Last step",do:"Watch the two kinds of radiation, then read on."}); if(asked) return task.set({do:"Answer the question below the plates."});
    if(!had(false)) return task.set(mag?{do:"Take the <b>magnet</b> away for the first plate."}:{do:"Drag the <b>new plate</b> onto the stand.",look:"The radiation leaves through the small opening in the lead."});
    task.set(!mag?{do:"Drag the <b>magnet</b> into the path of the radiation."}:{do:"Drag a <b>new plate</b> onto the stand."}); }
  const rest=()=>{ held=null; draw(performance.now()); guide(); };
  function setMag(v){ held=null; if(v!==mag){ if(used){ say("yet","<b>Not yet.</b> Drag this plate into the developer first."); return rest(); } mag=v; say("tip",v?"The magnet is in the path of the radiation.":"The magnet is away from the path."); } rest(); }
  function go(to){ held=null; if(to==="stand"){ if(loc==="stand") return rest(); loc="stand"; busy=true; fx={t:"wait",u:0}; say("tip","The radiation can’t be seen, but it reaches the plate."); guide(); return anim(host,2000,()=>draw(performance.now()),()=>{ busy=false; fx=null; used=true; rest(); }); }
    if(!used){ say("yet","<b>Not yet.</b> Put the plate on the stand first, so that the radiation reaches it."); return rest(); }
    loc="tray"; busy=true; fx={t:"dev",m:mag,u:0}; say("tip","The plate is in the developer."); guide(); anim(host,2500,u=>{ fx.u=u; draw(performance.now()); },()=>{ busy=false; fx=null; used=false; loc="home"; const nw=!had(mag); if(nw) seen.push(mag);
      say("good",`${mag?"With the magnet, the plate has <b>two marks</b>.":"Without the magnet, the plate has <b>one mark</b>."}${nw?"":" You got the same result as before."}`);
      $("d").innerHTML=seen.map((m,i)=>`<div class="nd-card"><svg viewBox="-50 -70 100 140" aria-hidden="true">${face(m,1,"ndmc"+(++uid))}</svg><b>Plate ${i+1}: ${m?"two marks":"one mark"}</b>${m?"with the magnet":"no magnet"}</div>`).join("");
      if(!asked&&had(true)&&had(false)){ asked=1; D.choose($("q"),{q:"What do the two marks show about the radiation from radium?",ch:[["The magnet gives off radiation of its own.",false,"A magnet alone does not darken a plate. What could the magnet do to the radiation from the radium?"],["Some of the radiation is bent by the magnet, and some is not.",true,"The part that goes straight is light. The part that bends is made of fast-moving particles with a charge. Watch the picture above."],["All of the radiation is bent by the magnet.",false,"Compare the two plates. Is there still a mark in the same place as before?"]],done(){ asked=2; guide(); }}); }
      rest(); }); }
  D.grab(svg,W,H,{busy:()=>busy,at:k=>k==="mag"?(mag?MS:MH):loc==="stand"?PS:PH,move(k,x,y){ held={k,x,y}; draw(performance.now()); },
    drop(k,x,y){ if(k==="mag") return setMag(y<FL-10&&Math.abs(x-MS[0])<110); if(Math.abs(x-TR[0])<(loc==="stand"?100:60)&&Math.abs(y-TR[1])<110) return go("tray"); if(Math.abs(x-PS[0])<130&&y<FL) return go("stand"); rest(); },
    tap(k){ k==="mag"?setMag(!mag):go(used?"tray":"stand"); },cancel:rest});
  say("tip","Drag a plate onto the stand, or click it."); rest();
  let on=false; new IntersectionObserver(v=>{ const w=v[v.length-1].isIntersecting; if(w&&!on){ on=true; (function f(){ if(!on||!host.isConnected) return; if(asked===2&&!busy&&!held) draw(performance.now()); requestAnimationFrame(f); })(); } else if(!w) on=false; }).observe(svg); };

/* ===================== Marie Curie's readings ===================== */
/* percent of uranium by mass, worked out from the formulas U2O5 (black oxide), U3O8 (green oxide), Na2UO4 and Cu(UO2)2(PO4)2·8H2O; readings in 10^-12 A from Curie, April 1898 */
const SUB=[["uranium metal",100,24,"#9aa3ab"],["black uranium oxide",85.6,27,"#2f3337"],["green uranium oxide",84.8,18,"#56703a"],["sodium uranate",68.4,12,"#f2b233"],["lab-made chalcolite",50.8,9,"#4fae6a"],["natural chalcolite",50.8,52,"#2b8a4b"],["pitchblende",null,83,"#3d3a3a"]];
D.Curie=host=>{ const W=SMALL?440:760, H=SMALL?640:400, PX=SMALL?130:200, PY=SMALL?112:120, MX=SMALL?340:560, MY=SMALL?128:128, n=SUB.length, O="#E8590C", HOME=SUB.map((_,i)=>SMALL?[i<4?60+i*107:114+(i-4)*107,i<4?356:512]:[58+i*107,318]);
  let on=null, held=null, val=0, u=0, guess=null, step=0, raf=0; const got=new Set(), s=A.h("div",{class:"lab-b"}); host.appendChild(s);
  s.innerHTML=`<p class="lab-purpose"><b>Purpose:</b> Use Marie Curie’s measurements from 1898 to find out where the radiation from uranium minerals comes from.</p><div data-r="task"></div>
   <p class="how">The rays from uranium knock electrons off the particles in air, so the air between two metal plates can carry a small electric current. A larger reading means more rays.</p>
   <div class="nd-full"><svg data-r="s" viewBox="0 0 ${W} ${H}" role="group" aria-label="Two metal plates connected to a meter, and samples to put between the plates"></svg></div><div class="nd-m tip" data-r="m" aria-live="polite"></div>
   <div class="nd-row"><div data-r="g" style="flex:1 1 440px;max-width:640px;min-width:0"></div><div class="nd-side"><div class="nd-wrap" style="margin-top:0"><table class="nt nd-tb"><thead><tr><th>Substance</th><th>Uranium by mass (%)</th><th>Reading (10<sup>−12</sup> A)</th></tr></thead><tbody data-r="b"></tbody></table></div><p class="nd-note">These are seven of the substances that Curie tested. A modern meter is drawn here. She measured the current by balancing it with a quartz crystal.</p></div></div><div data-r="q"></div>`;
  const $=k=>q$(s,k), svg=$("s"), say=bar($("m")), task=A.TASK($("task")), Q=$("q"), open=i=>i<5||(i===5&&step>=2)||(i===6&&step>=3);
  const sample=(i,k=1)=>{ if(i<5){ const p=EQ.pile({w:66*k,h:26*k,c:SUB[i][3]}); return p.at(0,14); } return `<g transform="scale(${k})"><path d="M-34 14L-28 -10L-10 -22L14 -19L32 -4L36 14Z" fill="${SUB[i][3]}" stroke="${DARK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M-28 -10L-6 -4L14 -19M-6 -4L-10 14M-6 -4L32 -4" fill="none" stroke="#fff" stroke-width="1.8" opacity=".4"/></g>`; };
  function draw(){ let g=`<rect width="${W}" height="${H}" fill="#fbfcfd"/><rect y="${SMALL?276:252}" width="${W}" height="${H}" fill="#e7d3b1"/><path d="M0 ${SMALL?276:252}H${W}" stroke="${DARK}" stroke-width="1.8"/>`; const pw=SMALL?100:140, top=PY-62, bot=PY+48, floor=SMALL?276:252;
    /* the two plates, their stands and the wires to the meter */
    g+=EQ.wire(`M${PX+pw} ${top}H${MX}V${MY-60}`,"#c92a2a",3)+EQ.wire(`M${PX+pw} ${bot+4}H${MX}V${MY+58}`,"#343a40",3);
    g+=`<rect x="${PX-6}" y="${bot+6}" width="12" height="${floor-bot-6}" fill="#adb5bd" stroke="${DARK}" stroke-width="1.8"/><rect x="${PX-40}" y="${floor-9}" width="80" height="9" rx="2" fill="#868e96" stroke="${DARK}" stroke-width="1.8"/>`;
    [top,bot].forEach(y=>{ g+=`<rect x="${PX-pw}" y="${y-5}" width="${2*pw}" height="11" rx="3" fill="#ced4da" stroke="${DARK}" stroke-width="2"/>`; });
    if(on!=null) g+=`<g class="nd-drag" data-d="${on}" tabindex="0" role="button" aria-label="${SUB[on][0]}, between the plates. Take it off">${held&&held.k===on?"":`<g transform="translate(${PX} ${bot-20})">${sample(on,1.1)}</g>`}</g>`; else g+=`<rect x="${PX-46}" y="${bot-42}" width="92" height="34" rx="6" fill="none" stroke="${GRAY}" stroke-width="2" stroke-dasharray="6 5"/>`;
    /* ions made in the air: more rays, more ions. Positive ions drift to one plate and electrons to the other */
    if(on!=null){ const N=Math.round(val/83*(SMALL?22:30)); for(let i=0;i<N;i++){ const f=(u*(.5+(i%4)*.09)+i*.381)%1, side=i%2?1:-1, x=PX+side*(52+((i*.618+.13*(i%3))%1)*(pw-64)), pos=(i>>1)%2, y0=PY-6, y=pos?y0+f*36:y0-f*42; g+=pos?`<circle cx="${x}" cy="${y}" r="7" fill="#a5d8ff" stroke="${INK}" stroke-width="1.4"/><path d="M${x-3.4} ${y}h6.8M${x} ${y-3.4}v6.8" stroke="${INK}" stroke-width="1.7"/>`:A.P.electron(x,y,5); } }
    /* the meter */
    const R=62, ang=v=>Math.PI*(1-Math.min(90,v)/90), a=ang(val); g+=`<rect x="${MX-84}" y="${MY-78}" width="168" height="148" rx="10" fill="#7a5230" stroke="${DARK}" stroke-width="2.4"/><rect x="${MX-74}" y="${MY-68}" width="148" height="92" rx="6" fill="#fffdf5" stroke="${DARK}" stroke-width="1.8"/>`;
    const by=MY+16; for(let v=0;v<=90;v+=10){ const q=ang(v), c=Math.cos(q), d=Math.sin(q), L=v%30?6:11; g+=`<path d="M${MX+c*R} ${by-d*R}L${MX+c*(R-L)} ${by-d*(R-L)}" stroke="${INK}" stroke-width="${v%30?1.5:2.2}"/>`; }
    [0,30,60,90].forEach(v=>{ const q=ang(v); g+=T.t(MX+Math.cos(q)*40,by-Math.sin(q)*40+(v%90?6:-1),String(v),{math:false,fs:12,w:600}); });
    g+=`<path d="M${MX} ${by}L${MX+Math.cos(a)*(R-6)} ${by-Math.sin(a)*(R-6)}" stroke="#c92a2a" stroke-width="3" stroke-linecap="round"/><circle cx="${MX}" cy="${by}" r="6" fill="${INK}"/>`;
    g+=T.t(MX,MY+54,on==null?"0":String(Math.round(val)),{math:false,fs:24,w:700,c:"#fff"});
    g+=z(MX,MY+(SMALL?92:90),"current (10⁻¹² A)")+(SMALL?z(PX,28,"metal plates"):z(PX,34,"metal plates"));
    SUB.forEach((r,i)=>{ const [x,y]=HOME[i], w=r[0].split(" "), two=w.length>2?(SMALL?w:[w.slice(0,2).join(" "),w[2]]):w.length>1?w:[r[0]], lock=!open(i); if(on!==i&&!(held&&held.k===i)) g+=`<g ${lock?'opacity=".35"':`class="nd-drag" data-d="${i}" tabindex="0" role="button" aria-label="${r[0]}. Put between the plates"`} transform="translate(${x} ${y})"><rect x="-50" y="-30" width="100" height="56" fill="transparent"/>${sample(i)}</g>`; else g+=`<ellipse cx="${x}" cy="${y+14}" rx="32" ry="6" fill="none" stroke="#8a6236" stroke-width="1.8" stroke-dasharray="5 4"/>`; g+=`<g${lock?' opacity=".6"':""}>${zz(x,y+(SMALL?46:42),two,{fs:SMALL?16:14})}</g>`; });
    if(held) g+=`<g transform="translate(${held.x} ${held.y})">${sample(held.k,1.1)}</g>`;
    const f=svg.contains(document.activeElement)?document.activeElement.getAttribute("data-d"):null; svg.innerHTML=g; if(f!=null){ const e=svg.querySelector(`[data-d="${f}"]`); if(e) e.focus({preventScroll:true}); } }
  function loop(){ cancelAnimationFrame(raf); let p=performance.now(), t0=p; (function f(){ if(!s.isConnected||on==null) return; const q=performance.now(), goal=SUB[on][2]; u+=(q-p)/1000; p=q; val+=(goal-val)*.09; if(q-t0>1300) val=goal; if(!held) draw(); if(val===goal&&!got.has(on)){ got.add(on); read(on); } const r=svg.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight||matchMedia("(prefers-reduced-motion:reduce)").matches&&val===goal) return void(raf=setTimeout(()=>{ if(on!=null) loop(); },400)); raf=requestAnimationFrame(f); })(); }
  function read(i){ const r=SUB[i]; say("tip",`The reading for ${r[0]} is <b>${r[2]} × 10<sup>−12</sup> A</b>.${i===5?` You predicted ${guess}. This is more than twice the reading of pure uranium metal.`:i===6?" Pitchblende is a mineral that is mostly uranium oxide.":""}`); table();
    if(step===0&&[0,1,2,3,4].every(k=>got.has(k))){ step=1; pattern(); } if(i===5&&step===2) step=3; if(i===6&&step===3){ step=4; explain(); } guide(); }
  function table(){ $("b").innerHTML=SUB.map((r,i)=>`<tr><td class="l"><b>${r[0]}</b></td><td>${r[1]==null?"varies":r[1].toFixed(r[1]===100?0:1)}</td><td>${got.has(i)?r[2]:i===5&&guess!=null?`? <small>(I predict ${guess})</small>`:"–"}</td></tr>`).join("");
    const L=SUB.slice(0,5).filter((_,i)=>got.has(i)), pts=[{pts:L.map(r=>[r[1],r[2]]),c:"#2E75D6",r:6}]; if(step>=2||moving) pts.unshift({pts:[[50.8,guess==null?45:guess]],c:"#0E5F72",r:11,hollow:true,names:(guess==null?45:guess)>82?[]:["my prediction"]}); if(got.has(5)) pts.push({pts:[[50.8,52]],c:O,r:7,names:["natural chalcolite"]});
    A.PLOT.mount($("g"),{W:560,H:370,aria:"Graph of the reading against the percent of uranium by mass. "+L.map(r=>`${r[0]}: ${r[1]}%, ${r[2]}`).join("; "),x:{min:40,max:100,step:10,title:"Uranium by mass (%)",break:true},y:{min:0,max:90,step:10,title:"Reading (10⁻¹² A)"},points:pts,guides:got.has(6)?[{y:83,name:"pitchblende: 83",c:O}]:[]}); }
  let moving=false;
  function guide(){ const left=[0,1,2,3,4].filter(i=>!got.has(i)).length;
    if(step===0) return task.set(on!=null&&!got.has(on)?{do:"Watch the meter."}:{do:`Drag ${left===5?"a <b>sample</b>":"another <b>sample</b>"} between the metal plates.`,look:left<5?`${left} of the first 5 samples ${left===1?"is":"are"} left.`:"Each reading is added to the graph."});
    if(step===1) return task.set(moving?{do:"Drag the <b>open circle</b> on the graph to your prediction."}:{do:"Use the graph to answer the question below it."});
    if(step===2) return task.set({do:"Test your prediction. Drag the <b>natural chalcolite</b> between the plates."}); if(step===3) return task.set({do:"Now test the <b>pitchblende</b>."}); if(step===4) return task.set({do:"Explain the difference below the graph."});
    task.set({tag:"Last step",do:"Compare your answer with the sample answer, then read on."}); }
  function set(i){ held=null; if(i===on) return draw(); on=i; if(i==null){ val=0; cancelAnimationFrame(raf); clearTimeout(raf); draw(); return guide(); } loop(); guide(); }
  D.grab(svg,W,H,{at:k=>+k===on?[PX,PY+28]:HOME[+k],move(k,x,y){ held={k:+k,x,y}; draw(); },drop(k,x,y){ k=+k; const hit=Math.abs(x-PX)<(SMALL?120:160)&&y>PY-90&&y<PY+90; if(hit) set(k); else if(k===on) set(null); else { held=null; draw(); } },tap(k){ k=+k; set(k===on?null:k); },cancel(){ held=null; draw(); }});
  function pattern(){ D.choose(Q,{q:"In general, how does the reading change as the percent of uranium increases?",ch:[["It increases.",true,"In general, the more uranium a substance contains, the more rays it gives off. The black oxide does not fit exactly, since its reading was slightly higher than that of the metal."],["It decreases.",false,"Compare uranium metal, 100%, with lab-made chalcolite, 50.8%. Which reading is larger?"],["It remains constant.",false,"Read the points from left to right. Are they at the same height?"]],done:predict}); }
  function predict(){ moving=true; table(); const b=A.h("div",{class:"nd-q"}); b.innerHTML=`<p>Curie made chalcolite in the lab from pure substances. Natural chalcolite, a mineral from the ground, has the same formula. What reading do you predict for it?</p><p class="nd-n">Drag the open circle on the graph up or down.</p><div class="nd-in"><span>My prediction: <b data-r="pv">not chosen</b></span><button type="button" class="btn" disabled>Use this prediction</button></div>`; Q.appendChild(b); const G=$("g"), go=b.querySelector("button"); G.tabIndex=0; G.setAttribute("role","slider"); G.setAttribute("aria-label","Predicted reading for natural chalcolite"); G.setAttribute("aria-valuemin","0"); G.setAttribute("aria-valuemax","90"); G.setAttribute("aria-valuenow","45"); G.style.touchAction="pan-x"; G.style.cursor="ns-resize"; let dn=false;
    const v=x=>{ guess=Math.max(0,Math.min(90,Math.round(x))); b.querySelector("[data-r=pv]").innerHTML=`${guess} × 10<sup>−12</sup> A`; G.setAttribute("aria-valuenow",guess); go.disabled=false; table(); }, mv=e=>{ if(!moving) return; const q=A.PLOT.at(G,e,60); if(q) v(q[1]); };
    G.addEventListener("pointerdown",e=>{ if(!moving||e.button) return; e.preventDefault(); dn=true; mv(e); }); addEventListener("pointermove",e=>{ if(dn) mv(e); }); ["pointerup","pointercancel"].forEach(n=>addEventListener(n,()=>{ dn=false; }));
    G.addEventListener("keydown",e=>{ const d={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1,PageUp:10,PageDown:-10}[e.key]; if(!d||!moving) return; e.preventDefault(); v((guess==null?45:guess)+d); });
    go.addEventListener("click",()=>{ moving=false; step=2; go.disabled=true; G.removeAttribute("role"); G.removeAttribute("tabindex"); G.style.cursor=""; G.style.touchAction=""; say("tip",`You predicted ${guess} × 10<sup>−12</sup> A. Now test the mineral.`); table(); draw(); guide(); svg.scrollIntoView({block:"center",behavior:"smooth"}); }); guide(); }
  function explain(){ D.write(Q,{q:"Natural chalcolite and lab-made chalcolite contain the same percent of uranium. What could explain their different readings?",ask:"Use Curie’s readings as evidence.",
      model:()=>"Lab-made chalcolite had a reading of 9 × 10<sup>−12</sup> A, and natural chalcolite had a reading of 52 × 10<sup>−12</sup> A. Since both contain 50.8% uranium, the extra rays can’t come from the uranium. The mineral must also contain a small amount of another element that gives off much more radiation than uranium.",
      has:["the readings 9 and 52, or two other readings that show the difference","the amount of uranium is the same, so uranium can’t explain the difference","another radioactive element or substance is in the mineral"],
      done(){ if(step===5) return; step=5; const b=A.h("div",{class:"nd-q"}); b.innerHTML=`<p class="nd-n">Curie reached the same conclusion. She and Pierre Curie separated pitchblende into its parts and followed the rays. In 1898, they announced two new elements, polonium and radium.</p>`; Q.appendChild(b); guide(); }}); }
  say("tip","Drag a sample between the plates, or click it."); table(); draw(); guide(); };

/* ===================== the rate of radioactive decay (used on n-halflife.html) ===================== */
const TESTS=[["asis","Leave it alone"],["ice","Cool it in ice"],["heat","Heat it until it melts"],["dis","Dissolve it in water"],["rx","React it with silver nitrate"],["dbl","Use twice as much"],["none","Take the sample away"]];
const NAME=Object.fromEntries(TESTS), MEAN={asis:144,ice:144,heat:144,dis:144,rx:144,dbl:264,none:24};
const PRE=[["up","Higher"],["same","About the same"],["down","Lower"]];
/* one count: decay is random, so counts of the same sample differ by about the square root of the count */
const count=(m,r)=>{ let z=9; for(let j=0;j<40&&Math.abs(z)>1.4;j++){ z=-6; for(let i=0;i<12;i++) z+=r(); } z=Math.max(-1.4,Math.min(1.4,z)); return Math.max(0,Math.round(m+z*Math.sqrt(m))); };
D.count=count;
/* three counts of the untouched sample that show the usual spread, so that students can see how much counts differ when nothing changes */
const trio=(m,r)=>{ let a; for(let i=0;i<300;i++){ a=[0,1,2].map(()=>count(m,r)); const d=Math.max(...a)-Math.min(...a); if(d>=18&&Math.min(...a)<m-5&&Math.max(...a)>m+5&&Math.abs(a[0]+a[1]+a[2]-3*m)<=9) break; } return a; };
/* three counts of any other sample. Three real counts can average well above or below the expected value, so sets like that are drawn again */
const three=(m,r)=>{ let a; for(let i=0;i<300;i++){ a=[0,1,2].map(()=>count(m,r)); if(Math.abs(a[0]+a[1]+a[2]-3*m)<=12) break; } return a; };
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

D.Stop=(host,o={})=>{ const rnd=o.rnd||Math.random; let k="asis", busy=false, asked=0; const R={}, DRAW={}; TESTS.forEach(([x])=>{ R[x]=[]; DRAW[x]=(x==="asis"?trio:three)(MEAN[x],rnd); });
  host.innerHTML=`<div class="lab-b"><p class="lab-purpose"><b>Purpose:</b> Find out what changes how often the nuclei in a sample decay. The cesium chloride contains a trace of cesium-137, which is radioactive. Each count is radiation from one decay.</p>
   <div data-r="task"></div>
   <div class="nd-tests nd-pics" data-r="t" role="group" aria-label="Sample">${TESTS.map(([x,n])=>`<button type="button" data-t="${x}">${PIC[x]()}<span>${n}</span></button>`).join("")}</div>
   <div class="nd-row"><div class="nd-pic" style="flex-basis:430px"><svg data-r="s" viewBox="0 0 640 380" role="img" aria-label="A Geiger counter beside a test tube of cesium chloride"></svg></div>
   <div class="nd-pic" style="flex-basis:430px"><svg data-r="p" role="img"></svg></div></div><div class="nd-m tip" data-r="m" aria-live="polite"></div>
   <div class="nd-wrap"><table class="nt nd-tb" style="margin:0 auto"><thead><tr><th rowspan="2">Sample</th><th colspan="3">Counts in 1 minute</th><th rowspan="2">Average</th></tr><tr><th>1</th><th>2</th><th>3</th></tr></thead><tbody data-r="b"></tbody></table></div>
   <div data-r="q"></div>
   <p class="nd-note">The counts are simulated, with averages kept close to the expected value. Each minute is shortened to about 1 second. The counter is set to count gamma rays, a type of radiation. Only some of the rays are drawn. Glass, ice and water stop only a few of them, and that small effect is left out. Cesium-137 is dangerous, so this experiment is not done in a classroom.</p></div>`;
  const $=x=>q$(host,x), say=bar($("m")), task=A.TASK($("task")), avg=x=>R[x].length===3?Math.round(R[x].reduce((a,b)=>a+b,0)/3):null, left=()=>TESTS.filter(([x])=>avg(x)==null);
  /* every count is a dot and every average is a bar on one scale that starts at zero */
  function plot(){ const W=SMALL?440:560, L=SMALL?150:188, X=v=>L+v*(W-L-54)/320, y0=SMALL?66:58, dy=SMALL?46:40, H=y0+dy*7+(SMALL?50:44), a=avg("asis"), f=SMALL?17:14; let g=`<rect width="${W}" height="${H}" fill="#fff"/>`+z((L+W-54)/2,24,"Average counts in 1 minute",{fs:SMALL?18:16,w:700});
    for(let v=0;v<=300;v+=100) g+=`<path d="M${X(v)} ${y0-16}V${y0+dy*7-14}" stroke="${LINE}" stroke-width="1.4"/>`+z(X(v),y0+dy*7+6,String(v),{c:GRAY,fs:f});
    if(a!=null) g+=`<path d="M${X(a)} ${y0-16}V${y0+dy*7-14}" stroke="#0E5F72" stroke-width="2.2" stroke-dasharray="7 5"/>`;
    TESTS.forEach(([x,n],i)=>{ const y=y0+i*dy+4, m=avg(x), s={asis:"untouched",ice:"cooled in ice",heat:"melted",dis:"dissolved",rx:"reacted",dbl:"twice as much",none:"no sample"}[x]; g+=z(L-10,y+5,s,{a:"end",fs:f,w:x===k?700:600}); if(m!=null) g+=`<rect x="${X(0)}" y="${y-11}" width="${X(m)-X(0)}" height="22" fill="${x==="asis"?"#7cc6d8":"#a5c8f0"}" stroke="${DARK}" stroke-width="1.5"/>`+z(X(Math.max(m,...R[x]))+12,y+6,String(m),{a:"start",fs:f+2,w:700}); R[x].forEach(v=>{ g+=`<circle cx="${X(v)}" cy="${y}" r="4.6" fill="#2E75D6" stroke="${INK}" stroke-width="1.2"/>`; }); });
    g+=z((L+W-54)/2,H-10,"Each dot is one count.",{c:GRAY,fs:f}); const s=$("p"); s.setAttribute("viewBox",`0 0 ${W} ${H}`); s.setAttribute("aria-label","Bar graph of the average counts in 1 minute. "+TESTS.filter(([x])=>avg(x)!=null).map(([x,n])=>`${n}: ${avg(x)}`).join("; ")); s.innerHTML=g; }
  const show=(c,f,u)=>{ $("s").innerHTML=D.bench(k,c==null?"0":c,f,u); };
  function paint(){ host.querySelectorAll("[data-t]").forEach(b=>{ b.setAttribute("aria-pressed",String(b.dataset.t===k)); b.classList.toggle("did",avg(b.dataset.t)!=null); b.disabled=busy; }); plot();
    $("b").innerHTML=TESTS.map(([x,n])=>`<tr><td class="l"><b>${n}</b></td>${[0,1,2].map(i=>`<td>${R[x][i]==null?"–":R[x][i]}</td>`).join("")}<td><b>${avg(x)==null?"–":avg(x)}</b></td></tr>`).join(""); guide(); }
  function guide(){ if(busy) return task.set({tag:"Watch",do:`Count ${R[k].length+1} of 3.`,look:"Each dot on the graph is one count."});
    if(asked===3) return task.set({tag:"Last step",do:"You have finished this lab. Your counts stay in the table."}); if(asked) return task.set({do:asked===1?"Answer the question below the table.":"Write your explanation below the table."});
    if(avg("asis")==null) return task.set({do:"Drag <b>Leave it alone</b> onto the bench, or click it.",look:"You will compare the other samples with this one."});
    task.set({do:"Drag another <b>card</b> onto the bench.",look:"Is its bar about as long as the bar for the untouched sample?"}); }
  function run(x){ if(busy) return; k=x; if(R[x].length===3){ show(R[x][2]); say("tip",`${NAME[x]}: the average is <b>${avg(x)}</b> counts in 1 minute.`); return paint(); }
    busy=true; say("tip","Counting…"); (function one(){ const end=DRAW[x][R[x].length]; let last=-1; paint(); anim(host,o.ms||1100,u=>{ const c=Math.round(end*u); show(c,c>last&&Math.floor(u*8)%2===0,u); last=c; },()=>{ R[x].push(end); show(end); if(R[x].length<3) return one(); busy=false;
      const a=avg("asis"), m=avg(x); say("tip",x==="asis"?`The counts were ${R.asis.join(", ")}, and the average is <b>${m}</b>. Counts vary by this much even when nothing changes, because decay is random.`:`${NAME[x]}: the average is <b>${m}</b>.${a!=null?` The untouched sample averaged ${a}.`:""}`); paint(); if(!asked&&!left().length) ask(); }); })(); }
  host.querySelectorAll("[data-t]").forEach(b=>{ b.addEventListener("click",()=>run(b.dataset.t));
    b.addEventListener("pointerdown",e=>{ if(busy||b.disabled||e.button) return; const x0=e.clientX, y0=e.clientY, S=$("s"); let gh=null; const over=v=>{ const q=S.getBoundingClientRect(); return v.clientX>q.left&&v.clientX<q.right&&v.clientY>q.top&&v.clientY<q.bottom; };
      const mv=v=>{ if(!gh&&Math.hypot(v.clientX-x0,v.clientY-y0)>7){ gh=A.h("div",{class:"nd-ghost"}); gh.innerHTML=PIC[b.dataset.t](); document.body.appendChild(gh); } if(gh){ gh.style.left=v.clientX-34+"px"; gh.style.top=v.clientY-34+"px"; S.classList.toggle("nd-over",over(v)); } };
      const end=v=>{ removeEventListener("pointermove",mv); removeEventListener("pointerup",end); removeEventListener("pointercancel",end); S.classList.remove("nd-over"); if(gh){ gh.remove(); if(v.type==="pointerup"&&over(v)) run(b.dataset.t); } };
      addEventListener("pointermove",mv); addEventListener("pointerup",end); addEventListener("pointercancel",end); }); });
  function ask(){ asked=1; const b=A.h("div",{class:"nd-q"}), right=["dbl","none"]; let tries=0, was=""; b.innerHTML=`<p>Which changes gave an average that is very different from the untouched sample?</p><p class="nd-n">Choose all that fit.</p><div class="nd-ch">${TESTS.slice(1).map(([x,n])=>`<button type="button" data-c="${x}" aria-pressed="false">${n}</button>`).join("")}</div><div><button type="button" class="btn">Check</button></div><div class="nd-m tip" aria-live="polite">Use the bars on the graph.</div>`;
    $("q").appendChild(b); const say2=bar(b.querySelector(".nd-m")), C=[...b.querySelectorAll("[data-c]")]; C.forEach(x=>x.addEventListener("click",()=>{ x.classList.remove("no","ok"); x.setAttribute("aria-pressed",String(x.getAttribute("aria-pressed")!=="true")); }));
    const chk=b.querySelector(".btn"); chk.addEventListener("click",()=>{ const on=C.filter(x=>x.getAttribute("aria-pressed")==="true").map(x=>x.dataset.c); if(!on.length) return say2("yet","<b>Not yet.</b> Choose at least one sample.");
      const extra=on.filter(x=>!right.includes(x)), miss=right.filter(x=>!on.includes(x)); if(!extra.length&&!miss.length){ C.forEach(x=>{ x.disabled=true; x.classList.remove("no"); if(right.includes(x.dataset.c)) x.classList.add("ok"); }); chk.disabled=true; say2("good","<b>Correct.</b> Only changing the amount of the radioactive sample changed the average. The other averages differ a little because decay is random."); asked=2; why(); return paint(); }
      if(on.join()!==was) tries++; was=on.join(); C.forEach(x=>x.classList.toggle("no",extra.includes(x.dataset.c)));
      say2("bad","<b>Not quite.</b> "+(tries>=3?`The untouched sample averaged ${avg("asis")}. Twice as much averaged ${avg("dbl")}, and no sample averaged ${avg("none")}. The others are close to ${avg("asis")}.`:extra.length?`“${NAME[extra[0]]}” averaged ${avg(extra[0])}, and the untouched sample averaged ${avg("asis")}. Single counts of the untouched sample went from ${Math.min(...R.asis)} to ${Math.max(...R.asis)}. Is this a big difference?`:"Another bar is much longer or shorter than the bar for the untouched sample.")); });
    paint(); }
  function why(){ D.write($("q"),{q:"Heating makes most chemical reactions faster. Why did melting the cesium chloride not make its nuclei decay faster?",ask:"Use averages from your table as evidence. Include which part of the atom changes.",
     model:()=>`The untouched sample averaged ${avg("asis")} counts per minute, and the melted sample averaged ${avg("heat")}. These are about the same, so heating did not change how often the nuclei decay. Heating makes particles move faster and collide harder. This can change how electrons are transferred or shared, but it does not change the nucleus. Radioactive decay happens inside the nucleus.`,
     has:["values for both the untouched sample and the melted sample","chemical reactions involve the electrons, or collisions between particles","radioactive decay happens in the nucleus, and heating does not change the nucleus"],done(){ if(asked!==3){ asked=3; guide(); } }}); }
  show(); say("tip","Each card counts for 1 minute, three times."); paint(); };
})();
