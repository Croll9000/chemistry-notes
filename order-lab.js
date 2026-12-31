/* order-lab.js: the first activity on k-ratelaw (enrichment). Load after site.js, plot.js and activity-levels.js.
   AS.ORDERLAB(host)   how the rate changes with [A] when the order is 0, 1 or 2
   One concentration moves the points on all three graphs. */
(function(){ "use strict"; const A=window.AS, V=A&&A.LV; if(!V||!A.PLOT||A.ORDERLAB) return;
const {el}=V, C0=.1, R0=.01, COL=A.PLOT.C.line, ORD=[["Zero order","rate = <i>k</i>"],["First order","rate = <i>k</i>[A]"],["Second order","rate = <i>k</i>[A]<sup>2</sup>"]];
const F=x=>{ const t=x.toPrecision(2); return String(+t); }, rt=y=>y<.0095?y.toFixed(4):y.toFixed(3);
/* one concentration for all three reactions. The three points move together */
A.ORDERLAB=host=>V.open(host,{how:"Drag any point left or right to change [A]. All three reactions start at 0.10 M with a rate of 0.010 M/s."},d=>{ let c=C0;
  d.innerHTML=`<p class="lv-card rl-do" role="status"></p><div class="kog lv-kog">${ORD.map(([n,l],m)=>`<div class="kog-c"><b style="color:${COL[m]}">${n}</b><div class="mth">${l}</div><div data-g="${m}" class="ol-g" tabindex="0" role="slider" aria-label="[A] in the ${n.toLowerCase()} reaction" aria-valuemin="0.02" aria-valuemax="0.3"></div><div class="ol-f" data-v="${m}"></div></div>`).join("")}</div><div class="lv-row"></div>`;
  const draw=()=>{ const f=c/C0; d.querySelector(".rl-do").innerHTML=f===1?"[A] is 0.10 M. Drag a point to change it.":`[A] is ${c.toFixed(c<.1?3:2)} M. That is <b>${F(f)}</b> times the starting concentration.`;
   ORD.forEach(([n],m)=>{ const r=R0*Math.pow(f,m), g=d.querySelector(`[data-g="${m}"]`), k=Math.pow(f,m); g.setAttribute("aria-valuenow",c.toFixed(2)); g.innerHTML=A.PLOT.html({W:270,H:innerWidth<700?166:236,aria:`Rate against concentration for the ${n.toLowerCase()} reaction. The point is at ${c.toFixed(2)} M and ${rt(r)} M/s.`,x:{min:0,max:.3,step:.1,title:"[A] (M)"},y:{min:0,max:.1,step:.02,title:"Rate (M/s)"},lines:[{f:x=>R0*Math.pow(x/C0,m),from:0,to:.3,c:COL[m]}],guides:[{x:c,to:r,c:COL[m]},{y:r,to:c,c:COL[m]}],points:[{pts:[[C0,R0]],c:"#5f6b72",r:4.5,hollow:1},{pts:[[c,r]],c:COL[m],r:9}]}); d.querySelector(`[data-v="${m}"]`).innerHTML=`<b style="color:${COL[m]}">rate × ${F(k)}</b><span>${rt(r)} M/s</span>`; }); };
  const set=x=>{ c=Math.max(.02,Math.min(.3,Math.round(x*100)/100)); draw(); };
  d.querySelectorAll(".ol-g").forEach(h=>{ h.addEventListener("pointerdown",e=>{ if(e.button>0) return; const q=A.PLOT.at(h,e,30); if(!q) return; e.preventDefault(); set(q[0]); const mv=n=>{ const z=A.PLOT.at(h,n,400); if(z) set(z[0]); }, up=()=>{ document.removeEventListener("pointermove",mv); ["pointerup","pointercancel"].forEach(k=>document.removeEventListener(k,up)); }; document.addEventListener("pointermove",mv); ["pointerup","pointercancel"].forEach(k=>document.addEventListener(k,up)); });
   h.addEventListener("keydown",e=>{ const v={ArrowLeft:-.01,ArrowRight:.01,ArrowDown:-.01,ArrowUp:.01}[e.key]; if(v){ e.preventDefault(); set(c+v); } }); });
  draw(); V.again(d.querySelector(".lv-row"),()=>set(C0)); });
(A.CARDS=A.CARDS||{})["k-ratelaw#kog"]={...(A.CARDS["k-ratelaw#kog"]||{}),p:"Change a concentration, and see what it does to the rate in each order."};
})();
