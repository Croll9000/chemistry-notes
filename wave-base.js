/* The light waves of site.js, for pages that do not load site.js (the homework). This is a copy, so change both.
   AS.WAVE, one way to draw light in every simulation (Dec 26, 2026), slow enough that high-frequency waves are easy to look at.
   Two forms:
     AS.WAVE.beam(x0,x1,y,{w,t,c,amp})   a continuous wave from x0 to x1 (SVG). t = the clock in seconds. Use it to show wavelength.
     AS.WAVE.photon(x,y,deg,{c,w,sc,h,t})   one photon or one unit of radiation: a short wave with an arrowhead at (x,y), pointing along deg. h = a different color for the arrowhead. Move it by moving x and y. With t (the clock in seconds) its waves also ripple forward, very slowly.
     AS.WAVE.line(ctx,x0,x1,y,o)         the same beam on a canvas.
   Rules, all built in:
     w = wavelength on the screen in picture units. Never less than 22 for a beam or 14 for a photon. AS.WAVE.px(u) spreads a scale from 0 (shortest) to 1 (longest) over 22 to 72.
     Every wave moves at the same speed, SPEED, because all light does. The speed is very slow: the shortest wave passes fewer than 1 crest a second, so nothing flickers.
     The height is the same for every wavelength, because height shows brightness and not energy.
     Color: visible light has its own color (AS.WAVE.color(nm)); infrared is the orange of heat; ultraviolet, X-rays and gamma rays are violet. A thin dark edge keeps yellow readable. */
(function(){
"use strict";
const A=window.AS=window.AS||{}; if(A.WAVE) return; const INK="#1b2328", f1=v=>(+v).toFixed(1), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const W=A.WAVE={SPEED:16,MIN:22,MAX:72,IR:"#EE7008",HIGH:"#7048e8"};
W.px=u=>W.MIN+(W.MAX-W.MIN)*clamp(u,0,1);
const VC=[[400,112,60,196],[460,34,96,224],[500,18,165,184],[540,38,160,62],[580,240,205,20],[620,255,138,0],[700,214,40,40]];
W.color=nm=>{ if(nm<380) return W.HIGH; if(nm>750) return W.IR; nm=clamp(nm,400,700); let i=0; while(i<VC.length-2&&nm>VC[i+1][0]) i++; const a=VC[i], b=VC[i+1], u=(nm-a[0])/(b[0]-a[0]); return `rgb(${[1,2,3].map(k=>Math.round(a[k]+(b[k]-a[k])*u)).join(",")})`; };
/* the ends taper so that the wave starts and stops on its line */
const pts=(x0,x1,y,o)=>{ const w=Math.max(W.MIN,o.w||40), a=o.amp==null?10:o.amp, s=(o.t||0)*W.SPEED, p=[]; for(let x=x0;;x=Math.min(x1,x+2)){ p.push([x,y+Math.sin((x-s)/w*2*Math.PI)*a*clamp((x-x0)/18,0,1)*clamp((x1-x)/18,0,1)]); if(x>=x1) break; } return p; };
W.beam=(x0,x1,y,o={})=>{ if(o.amp!=null&&o.amp<.5) return ""; const d=pts(x0,x1,y,o).map((q,i)=>(i?"L":"M")+f1(q[0])+" "+f1(q[1])).join(""), k=o.k||1, p=(c,z)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(z*k)}" stroke-linecap="round" stroke-linejoin="round"/>`; return p(INK,5.4)+p(o.c||W.IR,3.4); };
W.line=(c,x0,x1,y,o={})=>{ const P=pts(x0,x1,y,o); c.save(); c.lineCap=c.lineJoin="round"; [[INK,5.4],[o.c||W.IR,3.4]].forEach(([s,z])=>{ c.strokeStyle=s; c.lineWidth=z*(o.k||1); c.beginPath(); P.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])); c.stroke(); }); c.restore(); };
W.photon=(x,y,deg,o={})=>{ const w=Math.max(14,o.w||18), L=o.L||clamp(3.5*w,52,84), a=o.amp||6.5; let d=""; for(let u=0;u<=L;u+=1.5) d+=(u?"L":"M")+f1(u-L-10)+" "+f1(Math.sin((u-L-(o.t||0)*W.SPEED)/w*2*Math.PI)*a*Math.min(1,u/9,(L-u)/7)); const c=o.c||W.IR;
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(deg||0)}) scale(${o.sc||1})"><path d="${d}" fill="none" stroke="${INK}" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 0L-11 -7V7Z" fill="${o.h||c}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/></g>`; };
})();
