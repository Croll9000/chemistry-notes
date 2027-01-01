/* ec-battery.js: Unit 14 page "How Does a Battery Work?" (ec-battery). Namespace AS.BKB. Load after site.js.
   Drawings: AS.LABEQ (cell2, beaker, electrode, crust, lamp, motor, digital thermometer), AS.PARTICLE (atoms, ions), AS.P.electron.
   Figures: figHero, and two that move: animDirect, animBridge. Interactive: Bench (drag the parts into place one at a time). */
(function(){ "use strict";
const A=window.AS, T=A.U7, Q=A.LABEQ, P=A.PARTICLE, B=A.BKB={}, t=T.t, INK="#1b2328", GRAY="#5f6b72", ZL="#cdeefe", CL="#339af0", MET={Zn:[ELC.Zn,"#868e96"],Cu:[ELC.Cu,"#c27417"]};
const f1=v=>(+v).toFixed(1), mix=(a,b,u)=>a+(b-a)*u, cl=u=>Math.max(0,Math.min(1,u)), ease=u=>{ u=cl(u); return u*u*(3-2*u); }, seg=(u,a,b)=>ease((u-a)/(b-a)); let ID=0;
const chg=(x,y,c,r=10)=>`<g data-ov="ok"><circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="1.4"/>`+t(x,y+r*.36,c,{fs:r*1.05,w:800,math:false})+`</g>`;
const at=(x,y,k,s,o=1)=>`<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})"${o<1?` opacity="${o.toFixed(2)}"`:""}>${s}</g>`;

/* the parts of the running cell that students can zoom into: [part, x, y, size of the ring] in the picture of the cell */
const SPOTS=[["zn",Q.cell2.G.xl,338,25],["wire",178,Q.cell2.G.wy,20],["dev",Q.cell2.G.W/2,42,38],["bridge",Q.cell2.G.W/2+46,Q.cell2.G.sy,20],["cu",Q.cell2.G.xr,338,25]];
/* ---------- the glassware ----------
   o: two, zn, cu (strips in place), dev ("lamp" or "motor"), bridge, u (0 to 1, how far the reaction has gone), ms (clock), run (electrons are moving), nq (0 to 3 charges that have built up in each beaker) */
const G=Q.cell2.G, W=G.W, H=G.H;
const lerpHex=(a,b,u)=>"#"+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),u)).toString(16).padStart(2,"0")).join("");
const along=(P,f)=>{ const L=P.slice(1).map((p,i)=>Math.hypot(p[0]-P[i][0],p[1]-P[i][1])); let d=f*L.reduce((a,b)=>a+b,0), i=0; while(i<L.length-1&&d>L[i]) d-=L[i++]; const u=cl(d/L[i]); return [mix(P[i][0],P[i+1][0],u),mix(P[i][1],P[i+1][1],u)]; };
B.temp=u=>(22+24*u).toFixed(1);
B.bench=(o={},lab="")=>{ const u=o.u||0; let s="";
  if(!o.two){ const bx=55, by=92, bk={level:"scene",w:190,h:222,fill:.68,liquid:lerpHex(CL,ZL,u*.75),marks:false}, sx=bx+55, bot=by+214, ly=by+Q.beaker(bk).liquidY; let inn=Q.at(Q.digitalThermometer({level:"scene",value:B.temp(u),h:296}),bx+111,bot-293);
    if(o.zn){ inn+=Q.electrode(sx,48,22-5*u,bot-54,"Zn"); if(u>0) inn+=Q.crust(sx,22-5*u,ly+4,bot-10,"Cu",u); }
    s+=Q.inside(bk,bx,by,inn)+(o.zn?t(sx-32,68,"Zn",{fs:18,w:800}):"")+t(bx+95,by+244,"Copper (II) nitrate solution",{fs:16,w:700});
    return T.svg(300,344,s,lab||"Lab setup"); }
  const run=!!o.run; s+=Q.cell2({left:o.zn?"Zn":null,right:o.cu?"Cu":null,wl:24-6*u,coatR:u>0?{m:"Cu",u}:null,cL:ZL,cR:lerpHex(CL,"#8ecbfa",u),dev:o.dev||null,on:run,turn:run&&o.dev==="motor"?(o.ms||0)*.35:20,bridge:o.bridge}).g;
  const big=innerWidth<=560; if(o.zn) s+=t(G.xl-(big?38:32),G.top+18,"Zn",{fs:big?26:18,w:800}); if(o.cu) s+=t(G.xr+(big?40:34),G.top+18,"Cu",{fs:big?26:18,w:800});
  if(o.bridge) s+=big?t(W/2,G.sy+44,"Salt",{fs:25,w:700})+t(W/2,G.sy+71,"bridge",{fs:25,w:700}):t(W/2,G.sy+38,"Salt bridge",{fs:16,w:700});
  /* on a phone the picture shrinks, so the words are drawn larger and the names of the solutions take two lines */
  const nm=(x,a)=>big?t(x,H,a,{fs:25,w:700})+t(x,H+27,"solution",{fs:25,w:700}):t(x,H-8,a+" solution",{fs:16,w:700});
  s+=nm(G.lx+G.bw/2,"Zinc nitrate")+nm(G.rx+G.bw/2,"Copper (II) nitrate");
  if(run){ const pt=Q.cell2.path(o.dev); for(let k=0;k<9;k++){ const [x,y]=along(pt.p,((o.ms||0)/4000+k/9)%1); if(Math.abs(x-W/2)<pt.hide+8) continue; s+=A.P.electron(+f1(x),+f1(y),7); }
    /* ions in the salt bridge start in the middle and go to opposite sides */
    if(o.bridge){ const a=(G.sr-G.sl)/2, dn=G.sb-24-G.sy, P2=d=>[[W/2,G.sy],[W/2+d*a,G.sy],[W/2+d*a,G.sy+dn]]; [["K",1],["NO3",-1]].forEach(([e,d])=>{ for(let k=0;k<3;k++){ const z=((o.ms||0)/6200+k/3)%1, p=along(P2(d),.07+.93*z); s+=at(p[0],p[1],e==="K"?.3:.25,P.ion(e,0,0),cl(z*8)*cl((1-z)*8)); } }); } }
  [[G.xl+44,306],[G.xl+84,336],[G.xl+44,366]].slice(0,o.nq||0).forEach(p=>s+=chg(p[0],p[1],"+",13)); [[G.xr-44,306],[G.xr-84,336],[G.xr-44,366]].slice(0,o.nq||0).forEach(p=>s+=chg(p[0],p[1],"−",13));
  if(o.spots) s+=SPOTS.filter(k=>o.spots[k[0]]).map(([k,x,y,r])=>{ const on=o.zoom===k, q=r*.71; return `<g data-zm="${k}" data-ov="ok" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="${r}" fill="${on?"#40BAD2":"#fff"}" fill-opacity="${on?.22:.01}" stroke="#fff" stroke-width="6"/><path d="M${f1(x+q)} ${f1(y+q)}l11 11" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M${f1(x+q)} ${f1(y+q)}l11 11" stroke="#0E5F72" stroke-width="6" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#0E5F72" stroke-width="${on?4.4:2.6}"/></g>`; }).join("");
  return T.svg(W,H+(big?36:0),s,lab||"Lab setup"); };

/* ---------- the particles at the metal surface ----------
   The metal is a slab with one row of surface atoms. Electrons move through the slab behind the atoms. */
const ZH=236, R=17, PIT=50, Y0=43, row=i=>Y0+i*PIT, GY=row(1)+PIT/2;
const zn2=(x,y)=>P.atom(x,y,R,"Zn")+chg(x+15,y-15,"2+"), cu2=(x,y,d=1)=>P.atom(x,y,R,"Cu")+chg(x+15*d,y-15,"2+");
const pane=(w,liq,metal,right,g,name)=>{ const id="bkp"+(++ID), sx=right?w-94:0; return `<clipPath id="${id}"><rect x="2" y="2" width="${w-4}" height="${ZH-4}" rx="14"/></clipPath><g clip-path="url(#${id})"><rect width="${w}" height="${ZH}" fill="${liq}"/><rect x="${sx}" width="94" height="${ZH}" fill="${metal==="Zn"?"#dbe4ec":"#ffcdac"}"/>${g}</g><rect x="2" y="2" width="${w-4}" height="${ZH-4}" rx="14" fill="none" stroke="${INK}" stroke-width="2.4"/>`+t(w/2,ZH+20,innerWidth<=560?name.replace(/^Surface of the (.)/,(m,c)=>c.toUpperCase()):name,{fs:innerWidth<=560?22:15,w:700}); };
const el=(x,y)=>A.P.electron(+f1(x),+f1(y),6.5), ZXP=70;
const surf=(x,e,skip)=>[0,1,2,3].filter(i=>i!==skip).map(i=>P.atom(x,row(i),R,e)).join("");
B.oneZoom=(u,w=360)=>{ /* 0–.3 the copper ion arrives, .35–.55 two electrons cross, .55–.9 the zinc ion leaves */
  const a=seg(u,0,.3), e=seg(u,.35,.55), go=seg(u,.58,.9), cx=go>0?mix(ZXP+44,ZXP+31,go):mix(w-60,ZXP+44,a), cy=mix(GY+30,GY,a), zx=mix(ZXP,w-70,go), zy=mix(row(1),row(1)-34,Math.min(1,go*2.2)); let g=surf(ZXP,"Zn",1);
  g+=e<1?P.atom(zx,zy,R,"Zn"):zn2(zx,zy); g+=e<1?cu2(cx,cy):P.atom(cx,cy,R,"Cu"); if(e>0&&e<1) [-1,1].forEach(k=>{ const d=mix(17,34,e); g+=el(ZXP+.87*d+k*.49*9,row(1)+.49*d-k*.87*9); });
  return T.svg(w,ZH+28,pane(w,"#c7e3ff","Zn",false,g,"Surface of the zinc strip"),"A copper (II) ion touches the zinc strip, takes two electrons from a zinc atom and becomes a copper atom. The zinc atom becomes a zinc ion."); };
B.twoZoom=(u,run)=>{ const w=268, gap=24, e=seg(u,.08,.42), go=seg(u,.42,.9), top=-14; let l=surf(ZXP,"Zn",1), r=surf(w-ZXP,"Cu");
  if(run){ l+=e<1?P.atom(ZXP,row(1),R,"Zn"):zn2(mix(ZXP,w-50,go),row(1)-30*Math.min(1,go*2.2)); if(e>0&&e<1) [0,1].forEach(k=>{ const q=cl(e*1.25-k*.25), y1=row(1); l+=q<.3?el(mix(ZXP-10,26,q/.3),y1):el(26,mix(y1,top,(q-.3)/.7)); });
    const a=seg(u,0,.4), d=seg(u,.45,.85), x1=w-ZXP-31, cx=mix(50,x1,a), cy=mix(GY+34,GY,a); r+=d<1?cu2(cx,cy,-1):P.atom(cx,cy,R,"Cu"); if(d>0&&d<1) [0,1].forEach(k=>{ const q=cl(d*1.25-k*.25); r+=q<.6?el(w-26,mix(top,GY,q/.6)):el(mix(w-26,x1+8,(q-.6)/.4),GY); }); }
  else { l+=P.atom(ZXP,row(1),R,"Zn")+zn2(200,80)+zn2(160,176); r+=cu2(56,84)+cu2(112,170); }
  return T.svg(2*w+gap,ZH+28,pane(w,"#e4f6ff","Zn",false,l,"Surface of the zinc strip")+`<g transform="translate(${w+gap} 0)">${pane(w,"#c7e3ff","Cu",true,r,"Surface of the copper strip")}</g>`,run?"Zinc atoms lose electrons into the strip and become zinc ions. Copper (II) ions gain electrons from the other strip and become copper atoms.":"No electrons are being transferred."); };

/* one part of the cell, close up. k = zn, cu, wire, dev or bridge; run = electrons are moving; ms = clock; motor = the device is a motor */
const ZW=560, frame=(liq,g,name)=>{ const id="bkp"+(++ID); return `<clipPath id="${id}"><rect x="2" y="2" width="${ZW-4}" height="${ZH-4}" rx="14"/></clipPath><g clip-path="url(#${id})"><rect width="${ZW}" height="${ZH}" fill="${liq}"/>${g}</g><rect x="2" y="2" width="${ZW-4}" height="${ZH-4}" rx="14" fill="none" stroke="${INK}" stroke-width="2.4"/>`+t(ZW/2,ZH+20,name,{fs:innerWidth<=560?22:15,w:700}); };
const rnd=i=>((i*7919+37)%101)/101, wig=(ms,i,a)=>a*Math.sin(ms/260+i*2.1);
/* electrons move between the rows of metal atoms, toward the right */
const flow=(run,ms,rows,n)=>rows.map((y,r)=>[...Array(n)].map((_,i)=>{ const z=((run?ms/5200:0)+i/n+r*.37)%1; return el(-14+(ZW+28)*z,y+wig(run?ms:0,i+r*3,5)); }).join("")).join("");
B.partZoom=(k,run,ms,motor)=>{ let g="";
  if(k==="zn"||k==="cu"){ const zn=k==="zn", c=(ms/4200)%1, L=[]; /* two places on the strip, half a cycle apart */
    g+=`<rect width="150" height="${ZH}" fill="${zn?"#dbe4ec":"#ffcdac"}"/>`; for(let i=0;i<4;i++){ g+=P.atom(54,row(i)+4,R,zn?"Zn":"Cu"); if(!zn||!run||i!==1&&i!==2) g+=P.atom(114,row(i)-10,R,zn?"Zn":"Cu"); }
    const ions=zn?[["Zn",300,52],["NO3",404,86],["Zn",470,190],["NO3",330,186]]:[["Cu",470,60],["NO3",372,58],["NO3",500,150]]; ions.forEach(([e,x,y],i)=>L.push(e==="NO3"?at(x+wig(ms,i,4),y+wig(ms,i+5,4),.8,P.ion("NO3",0,0)):zn?zn2(x+wig(ms,i,4),y+wig(ms,i+5,4)):cu2(x+wig(ms,i,4),y+wig(ms,i+5,4))));
    if(run) [0,1].forEach(j=>{ const u=(c+j*.5)%1, y=row(1+j)-10, up=cl(u*10)*cl((1-u)*10);
      if(zn){ const e=seg(u,.08,.42), go=seg(u,.42,.95); L.push(`<g opacity="${cl((1-u)*9).toFixed(2)}">${e<1?P.atom(114,y,R,"Zn"):zn2(mix(114,236,go),y+(j?14:-6)*go)}</g>`); if(e>0&&e<1) [0,1].forEach(n=>{ const q=cl(e*1.25-n*.25); L.push(q<.3?el(mix(100,84,q/.3),y):el(84,mix(y,-14,(q-.3)/.7))); }); }
      else { const a=seg(u,0,.42), d=seg(u,.45,.8); L.push(`<g opacity="${up.toFixed(2)}">${d<1?cu2(mix(300,149,a),y+25+(j?16:-6)*(1-a)):P.atom(149,y+25,R,"Cu")}</g>`); if(d>0&&d<1) [0,1].forEach(n=>{ const q=cl(d*1.25-n*.25); L.push(q<.6?el(84,mix(-14,y+25,q/.6)):el(mix(84,140,(q-.6)/.4),y+25)); }); } });
    return T.svg(ZW,ZH+28,frame(zn?"#e4f6ff":"#c7e3ff",g+L.join(""),zn?"Zinc strip and zinc nitrate solution":"Copper strip and copper (II) nitrate solution"),zn?"Zinc atoms on the strip lose two electrons and enter the solution as zinc ions.":"Copper ions reach the strip, gain two electrons and become copper atoms."); }
  if(k==="bridge"){ g+=`<rect y="22" width="${ZW}" height="${ZH-44}" fill="#fff1d0"/><path d="M0 14H${ZW}M0 ${ZH-14}H${ZW}" stroke="#e3f0f7" stroke-width="16"/><path d="M0 22H${ZW}M0 ${ZH-22}H${ZW}M0 5H${ZW}M0 ${ZH-5}H${ZW}" stroke="${INK}" stroke-width="1.6"/>`;
    [64,ZH-66].forEach((y,r)=>{ const e=r?"NO3":"K"; for(let i=0;i<4;i++){ const z=((run?ms/9000:0)+i/4+.12)%1, x=r?ZW+50-(ZW+100)*z:-50+(ZW+100)*z; g+=at(x,y+wig(ms,i+r*4,4),1,P.ion(e,0,0)); } });
    if(run) g+=T.arrow(ZW/2-40,ZH/2-6,ZW/2+40,ZH/2-6,INK,2,9)+T.arrow(ZW/2+40,ZH/2+6,ZW/2-40,ZH/2+6,INK,2,9);
    return T.svg(ZW,ZH+28,frame("#fff",g+t(14,ZH/2+5,"Zinc side",{fs:14,w:700,a:"start"})+t(ZW-14,ZH/2+5,"Copper side",{fs:14,w:700,a:"end"}),"Inside the salt bridge"),run?"Potassium ions move toward the copper side and nitrate ions move toward the zinc side.":"Potassium ions and nitrate ions in the salt bridge."); }
  const lamp=k==="dev"&&!motor, hot=lamp&&run, e=lamp?"W":"Cu", r0=lamp?25:26; g+=`<rect width="${ZW}" height="${ZH}" fill="${lamp?hot?"#ffe8a3":"#e3e6e9":"#ffcdac"}"/>`;
  [44,118,192].forEach((y,r)=>{ for(let i=0;i<8;i++){ const a=hot?3.4:.7, x=36+i*74+(r%2?-30:0); g+=P.atom(x+a*Math.sin(ms/(hot?45:200)+i*2.3+r),y+a*Math.cos(ms/(hot?52:230)+i*1.7+r*2),r0,e); } });
  g+=flow(run,ms,[81,155],7);
  return T.svg(ZW,ZH+28,frame("#fff",g,lamp?"Inside the wire of the bulb":motor?"Inside the coil of the motor":"Inside the copper wire"),run?"Electrons move past the metal atoms, from the zinc side to the copper side.":"The electrons are not flowing in one direction."); };
B.SAY={zn:[`Zinc atoms lose electrons to the strip and enter the solution as Zn<sup>2+</sup> ions. As a result, the strip loses mass over time.`,"No electrons are leaving the strip, so the zinc atoms stay in place."],
 cu:[`Cu<sup>2+</sup> ions gain electrons at the surface of the strip and become copper atoms. As a result, the strip gains mass over time.`,`No electrons are arriving at the strip, so the Cu<sup>2+</sup> ions stay in the solution.`],
 wire:["The copper atoms stay in place while electrons move past them, from the zinc strip toward the copper strip.","The electrons are not moving toward either strip."],
 bridge:["Potassium ions (K<sup>+</sup>) move toward the copper side, where positive ions are being used up. Nitrate ions (NO<sub>3</sub><sup>−</sup>) move toward the zinc side, where positive ions are being added.","The ions in the salt bridge are not moving toward either beaker."],
 lamp:["Electrons collide with the tungsten atoms in the thin wire of the bulb and transfer energy to them. The atoms vibrate faster, and the wire becomes hot enough to give off light.","No electrons are passing through, so the wire of the bulb is not hot enough to give off light."],
 motor:["Electrons pass through a coil of copper wire in the motor. This turns the coil into a magnet, and the motor spins.","No electrons are passing through the coil, so the motor does not turn."]};

/* ---------- figures ---------- */
B.figHero=()=>B.bench({two:1,zn:1,cu:1,dev:"lamp",bridge:1,run:1,u:.3,ms:500},"Zinc and copper in separate beakers, joined by a wire and a salt bridge. The bulb is lit.");
/* a picture in the notes that moves: it plays only while it is on the screen, and it has a Pause and a Replay button. LEN = the length in ms before it starts again */
const movie=(host,html,LEN,frame)=>{ host.classList.add("bkb-m"); host.innerHTML=html+`<div class="controls bkb-pl"><button type="button" class="btn ghost" data-m="p">Pause</button><button type="button" class="btn ghost" data-m="r">Replay</button></div>`; const b=k=>host.querySelector(`[data-m="${k}"]`); let ms=0, on=true;
  const say=()=>{ b("p").textContent=on?"Pause":"Play"; }; b("p").onclick=()=>{ on=!on; say(); }; b("r").onclick=()=>{ ms=0; on=true; say(); frame(0); }; frame(0); T.loop(host,dt=>{ if(!on) return; ms=(ms+dt*1000)%LEN; frame(ms); }); host._t={at:m=>{ on=false; say(); ms=m; frame(m); }}; };
const LAB1="A zinc strip in one beaker of copper (II) nitrate solution. Copper coats the strip and the temperature on the thermometer increases.";
B.animDirect=host=>movie(host,`<div class="bkb-2"><div data-m="a"></div><div data-m="b"></div></div>`,12600,ms=>{ host.querySelector('[data-m="a"]').innerHTML=B.bench({zn:1,u:cl(ms/11000)},LAB1); host.querySelector('[data-m="b"]').innerHTML=B.oneZoom((ms/4200)%1); });
/* how a cell with no salt bridge behaves after the wire is connected: electrons move for a moment while charge builds up */
const STOP=2600, noBridge=ms=>({run:ms<STOP,nq:Math.min(3,Math.floor(ms/800))});
B.animBridge=host=>movie(host,`<div class="bkb-2"><div><h4>Without a salt bridge</h4><div data-m="a"></div><p>Charge builds up in each beaker, and the electrons stop.</p></div><div><h4>With a salt bridge</h4><div data-m="b"></div><p>Ions balance the charge, and the electrons keep moving.</p></div></div>`,12000,ms=>{ const c={two:1,zn:1,cu:1,dev:"lamp",ms};
  host.querySelector('[data-m="a"]').innerHTML=B.bench({...c,...noBridge(ms)},"Two beakers joined only by a wire. Positive charge builds up on the zinc side and negative charge on the copper side. The bulb goes dark."); host.querySelector('[data-m="b"]').innerHTML=B.bench({...c,bridge:1,run:1,u:.25*ms/12000},"Two beakers joined by a wire and a salt bridge. Electrons move through the wire and ions move through the bridge. The bulb stays lit."); });

/* ---------- questions that stay on the page: a hint for each wrong answer, the reason after three tries ---------- */
const ask=(host,L)=>{ const open=i=>{ const q=L[i]; if(!q) return; let n=0; const d=document.createElement("div"); d.className="kcat-q"; d.innerHTML=`<p class="g-ask">${i+1}. ${q.q}</p><div class="kcat-ch">${q.c.map((c,k)=>`<button type="button" data-k="${k}">${c}</button>`).join("")}</div><div class="kcat-fb" aria-live="polite"></div>`; host.append(d);
    const fb=d.querySelector(".kcat-fb"), all=[...d.querySelectorAll("button")]; all.forEach(b=>b.onclick=()=>{ const k=+b.dataset.k; if(k===q.a){ b.classList.add("ok"); all.forEach(x=>x.disabled=true); fb.className="kcat-fb good"; fb.innerHTML="Correct. "+q.y; open(i+1); return; } n++; b.classList.add("no"); b.disabled=true; fb.className="kcat-fb bad"; fb.innerHTML=n>=3?q.y+" Select the answer that matches.":q.h[k]; }); }; open(0); };
const C2="Cu<sup>2+</sup>", QS=[
 {q:`In one beaker, how did electrons get from the zinc atoms to the ${C2} ions?`,c:["They moved through a wire.","They moved through the thermometer.",`They moved directly, when ${C2} ions touched the zinc.`],a:2,y:`The ${C2} ions touched the zinc strip and took electrons from the zinc atoms.`,h:["The setup with one beaker had no wire in it.","The thermometer only measures the temperature. Look at the particle animation in Part 1 again and watch the surface of the zinc.",""]},
 {q:"Two beakers with no wire gave no reaction. What was missing?",c:["A metal that loses electrons easily","A path for the electrons","Ions that can gain electrons"],a:1,y:`The zinc atoms and the ${C2} ions were in different beakers, so the electrons had no way to reach the ions.`,h:["The zinc strip is still there. Compare this setup with the ones where copper formed.","",`The copper (II) nitrate solution still contains ${C2} ions. Look at where the zinc is.`]},
 {q:"With a wire but no salt bridge, the bulb stayed dark. What happened in the beakers?",c:["Charge built up and stopped the electrons.",`The ${C2} ions ran out.`,"The zinc strip was used up."],a:0,y:`New Zn<sup>2+</sup> ions made the zinc side positive, and the loss of ${C2} ions made the copper side negative. Electrons stopped moving toward the negative side.`,h:["","The solution was still blue. Take the salt bridge out and look at the charges in the two beakers.","The zinc strip was still there. Take the salt bridge out and look at the charges in the two beakers."]},
 {q:"Compare one beaker with the setup that lit the bulb. What was the same in both?",c:["The path the electrons took","The overall reaction","The form of energy that was released"],a:1,y:`In both setups, Zn + ${C2} → Zn<sup>2+</sup> + Cu. The path of the electrons and the form of the energy were different.`,h:["Follow the electrons in each particle view. One setup has a wire, and the other does not.","","Compare the bulb and the energy in the two rows of your table."]}];

/* ---------- Build a Battery: drag the parts into place, one at a time ----------
   Steps: 0 one beaker, 1 two beakers and two strips, 2 wire and bulb, 3 salt bridge, 4 free (swap the bulb for a motor, take parts out).
   Everything the student finds stays on the page: the names of the solutions and strips, the thermometer, the predictions and the table. */
const PARTS={zn:["Zinc strip",()=>Q.svg({g:Q.electrode(16,3,22,70,"Zn"),w:32,h:76})],cu:["Copper strip",()=>Q.svg({g:Q.electrode(16,3,22,70,"Cu"),w:32,h:76})],
 lamp:["Wire and bulb",()=>Q.svg(Q.lamp({}))],bridge:["Salt bridge",()=>Q.svg({g:Q.saltBridge(16,104,16,68,18),w:120,h:76})],motor:["Wire and motor",()=>Q.svg(Q.motor({turn:20}))]};
const ROW={one:["One beaker","Yes","None","Heat (22.0 °C to 46.0 °C)","Copper (II) ions touch the zinc and take electrons directly from its atoms. The energy is released as heat."],
 two:["Two beakers","No","None","None",`The zinc atoms and the ${C2} ions are in different beakers, so the electrons have no path to the ions.`],
 wire:["Two beakers, wire","No","Bulb goes dark","Almost none","The bulb lit for a moment. As electrons left the zinc, positive charge built up in one beaker and negative charge in the other, and the electrons stopped."],
 all:["Two beakers, wire, salt bridge","Yes","Bulb stays lit","Electrical energy","Electrons move through the wire from the zinc to the copper. Ions move through the salt bridge, so the solutions stay neutral."],
 motor:["Two beakers, wire, salt bridge","Yes","Motor turns","Electrical energy","The motor turns because the electrons now pass through it on their way to the copper strip."]};
const PRE=[{q:"Predict what will happen to the bulb when a wire connects the two strips.",c:["It will light and stay lit.","It will light for a moment and then go dark.","It will not light at all."],a:1,end:"The bulb lit for a moment and then went dark."},
 {q:"Predict what the salt bridge will do.",c:["It will give the electrons a second path.","It will let ions move between the beakers.","It will mix the two solutions together."],a:1,end:"Ions moved out of the salt bridge into the beakers. The electrons only moved through the wire."}];
B.Bench=function(host){ let S, st, ms, u0, live, done, asked, fast, zm="both"; const quick=()=>A.CATX&&A.CATX.fast;
  host.innerHTML=`<div class="lab-b"><div data-r="task"></div><p class="how">Build a battery by dragging each part onto the setup. You can also click a part to put it in place. When the setup has a ring on it, click the ring to zoom into that part.</p>
   <div class="controls"><button type="button" class="btn" data-r="next">Set up two beakers</button><button type="button" class="btn ghost" data-r="re">Start over</button></div>
   <div class="bkb-w"><div class="bkb-s" data-r="sc"></div><div class="bkb-tray" data-r="tr" role="group" aria-label="Parts"></div></div>
   <p class="bkb-c" data-r="c" aria-live="polite"></p><div class="seg bkb-zs" data-r="zs" role="group" aria-label="Zoom into a part" hidden></div><div class="bkb-z" data-r="z"></div><p class="bkb-c" data-r="zc" aria-live="polite"></p><p class="bkb-n" data-r="zn">Particle view. Water molecules are not shown, and the particles are not drawn to scale.</p><div data-r="pr"></div>
   <div class="bkb-t"><table class="cmp"><thead><tr><th>Setup</th><th>Did copper form?</th><th>Bulb or motor</th><th>Energy released</th></tr></thead><tbody data-r="tb"></tbody></table></div><div data-r="q"></div></div>`;
  const $=k=>host.querySelector(`[data-r="${k}"]`), task=A.TASK($("task")), card=k=>$("tr").querySelector(`[data-p="${k}"]`), dev=()=>S.lamp?"lamp":S.motor?"motor":null;
  const works=()=>!!(S.zn&&S.cu&&dev()&&S.bridge), U=()=>S.two?cl(u0+(works()?ms/40000:0)):cl(S.zn?ms/(quick()?60:8000):0);
  const draw=()=>{ const wk=works(), u=U(), nb=dev()&&!S.bridge?noBridge(ms):{}, run=!!(wk||nb.run), sp=S.two&&S.zn&&S.cu?{zn:1,cu:1,wire:dev(),dev:dev(),bridge:S.bridge}:null; if(zm!=="both"&&!(sp&&sp[zm])) zm="both"; zoomBar(sp); $("sc").innerHTML=B.bench({two:S.two,zn:S.zn,cu:S.cu,dev:dev(),bridge:S.bridge,u,ms,run,nq:nb.nq,spots:sp,zoom:zm},"Your setup"); $("sc").style.maxWidth=S.two?"600px":"330px";
    const zv=S.two?S.zn&&S.cu:true; $("z").style.display=$("zn").style.display=zv?"":"none"; if(zv){ $("z").innerHTML=S.two&&zm!=="both"?B.partZoom(zm,run,ms,dev()==="motor"):S.two?B.twoZoom(nb.run?ms/STOP:(ms/4200)%1,run):B.oneZoom(S.zn?(ms/4200)%1:0); $("z").style.maxWidth=S.two?"600px":"380px"; } };
  /* the buttons do the same as the rings on the setup */
  let zk=""; const zoomBar=sp=>{ const key=sp?["zn","cu","wire","dev","bridge"].filter(k=>sp[k]).join()+dev()+zm:"", b=$("zs"); if(key!==zk){ zk=key; b.hidden=!sp||!dev(); b.innerHTML=[["both","Both strips"],["zn","Zinc strip"],["wire","Wire"],["dev",dev()==="motor"?"Motor":"Bulb"],["bridge","Salt bridge"],["cu","Copper strip"]].filter(([k])=>k==="both"||sp&&sp[k]).map(([k,n])=>`<button type="button" data-z="${k}" aria-pressed="${k===zm}">${n}</button>`).join(""); }
    const s=!sp||zm==="both"?"":B.SAY[zm==="dev"?dev():zm][works()||noBridge(ms).run&&dev()&&!S.bridge?0:1]; if($("zc")._s!==s){ $("zc")._s=s; $("zc").innerHTML=s; } };
  const zoomTo=k=>{ zm=k; draw(); };
  $("zs").onclick=e=>{ const b=e.target.closest("[data-z]"); if(b){ const k=b.dataset.z; zoomTo(k); const n=$("zs").querySelector(`[data-z="${k}"]`); if(n) n.focus({preventScroll:true}); } };
  $("sc").addEventListener("pointerdown",e=>{ const g=e.target.closest("[data-zm]"); if(g) zoomTo(zm===g.dataset.zm?"both":g.dataset.zm); });
  const say=(h,bad)=>{ $("c").innerHTML=h; $("c").classList.toggle("bad",!!bad); };
  const record=k=>{ if(done[k]) return; done[k]=1; $("tb").insertAdjacentHTML("beforeend",`<tr>${ROW[k].slice(0,4).map(c=>`<td>${c}</td>`).join("")}</tr>`); };
  const step=()=>{ const on=k=>card(k); /* the direction box and the parts tray for this step */
    const show={0:["zn"],1:["zn","cu"],2:["lamp"],3:["lamp","bridge"],4:["lamp","motor","bridge"]}[st], wait=(st===2&&!S.p0)||(st===3&&!S.p1);
    $("tr").innerHTML=show.map(k=>`<button type="button" class="bkb-card" data-p="${k}"${S[k]&&st<4||wait&&!S[k]?" disabled":""}><span class="bkb-pic">${PARTS[k][1]()}</span><span>${PARTS[k][0]}</span><small>${S[k]?st<4?"In place":"Take out":st===4&&k!=="bridge"&&dev()?"Swap in":"Drag or click"}</small></button>`).join("");
    $("next").disabled=!(st===0&&done.one); $("next").style.display=st===0?"":"none";
    const T0=st===0?!S.zn?{do:"Drag the <b>zinc strip</b> into the beaker.",look:"Look at the thermometer and the color of the solution.",at:[on("zn")]}:!done.one?{tag:"Watch",do:"Watch the surface of the zinc in the particle view."}:{do:"Click <b>Set up two beakers</b>.",at:[$("next")]}
     :st===1?{do:`Drag the <b>${S.zn?"copper":S.cu?"zinc":"zinc and copper"} strip${S.zn||S.cu?"":"s"}</b> into the solution that contains the same metal.`,look:"See whether a reaction begins.",at:[S.zn?0:on("zn"),S.cu?0:on("cu")]}
     :st===2?!S.p0?{do:"Select a <b>prediction</b> for the bulb."}:!S.lamp?{do:"Drag the <b>wire and bulb</b> onto the two strips.",look:"Look at the bulb and the charges in each beaker.",at:[on("lamp")]}:{tag:"Watch",do:"Watch what happens to the bulb."}
     :st===3?!S.p1?{do:"Select a <b>prediction</b> for the salt bridge."}:!S.bridge?{do:"Drag the <b>salt bridge</b> into the two beakers.",look:"Look at the ions in the salt bridge.",at:[on("bridge")]}:{tag:"Watch",do:"Watch the electrons in the wire and the ions in the salt bridge."}
     :{tag:"Last step",do:done.motor?"Answer the <b>questions</b> below your table.":"Swap the bulb for the <b>motor</b>, or take out a part, then answer the questions below.",look:done.motor?"Click a ring on the setup to zoom into that part.":"Find which parts the electrons need to keep moving."};
    task.set(T0); };
  const predict=i=>{ const q=PRE[i], d=document.createElement("div"); d.className="kcat-q bkb-p"; d.innerHTML=`<p class="g-ask">${q.q}</p><div class="kcat-ch">${q.c.map((c,k)=>`<button type="button" data-k="${k}">${c}</button>`).join("")}</div><div class="kcat-fb" aria-live="polite"></div>`; $("pr").append(d);
    const all=[...d.querySelectorAll("button")]; all.forEach(b=>b.onclick=()=>{ all.forEach(x=>x.disabled=true); b.classList.add("pick"); S["p"+i]=1; S["pk"+i]=+b.dataset.k; d.querySelector(".kcat-fb").textContent="Your prediction is saved."; step(); }); d._end=()=>{ const f=d.querySelector(".kcat-fb"), ok=S["pk"+i]===q.a; f.className="kcat-fb "+(ok?"good":"bkb-no"); f.innerHTML=(ok?"Your prediction matched. ":"Your prediction did not match. ")+q.end; }; S["pd"+i]=d; };
  const go=()=>{ ms=0; live=true; step(); draw(); };
  /* called on every frame: what happens after the parts are in place */
  const tick=dt=>{ if(!live) return; ms+=dt*1000; draw(); const t1=(a)=>quick()?60:a;
    if(st===0&&S.zn&&!done.one&&ms>=t1(8000)){ record("one"); say(ROW.one[4]); step(); }
    else if(st===2&&S.lamp&&ms>=t1(STOP+900)){ record("wire"); say(ROW.wire[4]); S.pd0._end(); st=3; predict(1); step(); }
    else if(st===3&&S.bridge&&ms>=t1(5000)){ record("all"); say(ROW.all[4]); S.pd1._end(); st=4; step(); if(!asked){ asked=true; ask($("q"),QS); } }
    else if(st===4&&S.motor&&S.bridge&&!done.motor&&ms>=t1(1500)){ record("motor"); say(ROW.motor[4]); step(); } };
  const put=(k,x)=>{ const c=card(k); if(!c||c.disabled) return; const over=x!=null;
    if(st===4){ u0=U(); if(S[k]) S[k]=0; else { if(k==="lamp"||k==="motor") S.lamp=S.motor=0; S[k]=1; } go(); say(works()?S.motor?ROW.motor[4]:ROW.all[4]:!dev()?"Without the wire, the electrons have no path between the strips.":"Without the salt bridge, charge builds up in the beakers and the electrons stop."); return; }
    if(st===1&&over){ if(k==="zn"&&x>W/2) return say(`The ${C2} ions in this beaker would take electrons directly from the zinc again. Place the zinc strip in the zinc nitrate solution.`,1); if(k==="cu"&&x<W/2) return say("This beaker contains zinc nitrate. Place the copper strip in the copper (II) nitrate solution.",1); }
    S[k]=1; say(st===0?"Copper forms on the zinc strip as the reaction takes place.":""); go(); if(st===1&&S.zn&&S.cu){ record("two"); say(ROW.two[4]); st=2; predict(0); step(); } };
  /* drag a card, or click it */
  $("tr").addEventListener("pointerdown",e=>{ const c=e.target.closest(".bkb-card"); if(!c||c.disabled||e.button) return; e.preventDefault(); const k=c.dataset.p, x0=e.clientX, y0=e.clientY; let gh=null;
    const mv=v=>{ if(!gh&&Math.hypot(v.clientX-x0,v.clientY-y0)>6){ gh=document.createElement("div"); gh.className="bkb-ghost"; gh.innerHTML=PARTS[k][1](); document.body.append(gh); } if(gh){ gh.style.left=v.clientX+"px"; gh.style.top=v.clientY+"px"; } };
    const end=v=>{ removeEventListener("pointermove",mv); removeEventListener("pointerup",end); removeEventListener("pointercancel",end); if(gh) gh.remove(); if(v.type==="pointercancel") return; if(!gh) return put(k); const svg=$("sc").querySelector("svg"), r=svg.getBoundingClientRect(); if(v.clientX>r.left-20&&v.clientX<r.right+20&&v.clientY>r.top-20&&v.clientY<r.bottom+20){ if(st===4&&S[k]) return; put(k,(v.clientX-r.left)/r.width*W); } else say("Drop the part on the setup.",1); };
    addEventListener("pointermove",mv); addEventListener("pointerup",end); addEventListener("pointercancel",end); });
  $("tr").addEventListener("click",e=>{ const c=e.target.closest(".bkb-card"); if(c&&e.detail===0) put(c.dataset.p); }); /* the keyboard */
  $("next").onclick=()=>{ if(st!==0||!done.one) return; S={two:1}; st=1; u0=0; ms=0; go(); say("The solutions are now in separate beakers, so the copper (II) ions cannot reach the zinc."); };
  const reset=()=>{ S={two:0}; st=0; ms=0; u0=0; live=false; done={}; asked=false; $("tb").innerHTML=$("pr").innerHTML=$("q").innerHTML=""; say("The solution contains blue copper (II) ions, and its temperature is 22.0 °C."); step(); draw(); }; $("re").onclick=reset;
  reset(); T.loop(host,tick); host._t={put,st:()=>st,S:()=>S,at:(s,m)=>{ live=false; S={...S,...s}; ms=m; draw(); }}; };

/* sources */
const old=A.U3.addSources; A.U3.addSources=slug=>{ if(slug!=="ec-battery") return old(slug); const wrap=document.querySelector(".wrap"); if(!wrap||wrap.querySelector(".sources")) return; const b=A.h("section",{class:"sources"});
  b.innerHTML=`<h3>Data Sources</h3><ol><li>Daniell’s battery and the Atlantic telegraph cables: <a href="https://www.lindahall.org/john-frederic-daniell/" target="_blank" rel="noopener">John Frederic Daniell, Linda Hall Library</a>.</li><li>Separated half-reactions and the salt bridge: <a href="https://openstax.org/books/chemistry-2e/pages/17-2-galvanic-cells" target="_blank" rel="noopener">OpenStax, Chemistry 2e, Section 17.2</a>.</li></ol>`; const lc=wrap.querySelector(".part.lc"); lc?wrap.insertBefore(b,lc):wrap.appendChild(b); };
})();
