/* gibbs-lab.js: the temperature lab on th-gibbs. Load after site.js and activity-levels.js.
   AS.GIBBSLAB(host)   drag a thermometer, and see how the entropy part of ΔG = ΔH - TΔS grows
   ΔH and ΔS are kept the same at every temperature. Gases: NIST Chemistry WebBook (Chase, 1998). Hydrogen peroxide: OpenStax Chemistry 2e, Appendix G. */
(function(){ "use strict"; const A=window.AS, V=A&&A.LV, Q=A&&A.LABEQ; if(!V||!Q||A.GIBBSLAB) return;
const {el}=V, INK="#1b2328", FT="InterSupSub,Inter,Arial", GO="#0a7d33", NO="#c40000";
const tx=(x,y,s,z=16,w=600,a="middle",c=INK)=>`<text x="${x}" y="${y}" font-family="${FT}" font-size="${z}" font-weight="${w}" text-anchor="${a}" fill="${c}">${A.numL(s,z)}</text>`;
const num=(v,d)=>(v<0?"−":"+")+Math.abs(v).toFixed(d), clean=(v,d)=>{ const s=num(v,d); return /^[−+]0(\.0+)?$/.test(s)?s.slice(1):s; };
/* H in kJ, S in J/K, d: decimal places of H, lo and hi: the ends of the thermometer, t: where it starts */
const RX={ice:{q:"H<sub>2</sub>O(s) → H<sub>2</sub>O(ℓ)",H:6.01,S:22,Ss:"22.0",d:2,lo:200,hi:350,t:225},
 nh3:{q:"N<sub>2</sub>(g) + 3H<sub>2</sub>(g) → 2NH<sub>3</sub>(g)",H:-91.8,S:-198.1,Ss:"198.1",d:1,lo:0,hi:900,t:800},
 h2o2:{q:"2H<sub>2</sub>O<sub>2</sub>(ℓ) → 2H<sub>2</sub>O(ℓ) + O<sub>2</sub>(g)",H:-196.1,S:125.9,Ss:"125.9",d:1,lo:0,hi:900,t:298},
 o3:{q:"3O<sub>2</sub>(g) → 2O<sub>3</sub>(g)",H:285.3,S:-137.6,Ss:"137.6",d:1,lo:0,hi:900,t:298}};
const zero=r=>r.H*1000/r.S, dG=(r,T)=>r.H-T*r.S/1000;

/* ---------- the thermometer and the bars ---------- */
function bench(box,r,o={}){ const ph=V.phone(), W=ph?372:720, H=ph?330:340, TH=270, tw=ph?18:22, th=v=>Q.thermometer({level:"scene",min:r.lo,max:r.hi,value:v,h:TH,tw,minor:(r.hi-r.lo)/20,major:(r.hi-r.lo)/4}), D=th(r.t), TX=ph?6:36, TY=36, at0=zero(r), real=at0>r.lo&&at0<r.hi; let T=r.t, lock=!!o.lock;
  const Y0=ph?176:180, MX=Math.max(...[r.lo,r.hi].flatMap(t=>[Math.abs(r.H),Math.abs(t*r.S/1000),Math.abs(dG(r,t))])), K=(ph?92:104)/MX, BX=ph?[162,240,322]:[300,430,590], BW=ph?48:72;
  box.innerHTML=`<div class="lv-pic"><svg data-r="s" viewBox="0 0 ${W} ${H}" width="${W}" style="touch-action:pan-y"></svg></div><p class="gb-eq" data-r="e" aria-live="polite"></p>${V.noteBox}`;
  const svg=box.querySelector("svg"), e=box.querySelector('[data-r="e"]'), note=V.note(box,o.R);
  const yAt=v=>TY+(D.yAt?D.yAt(v):TH-60-(v-r.lo)/(r.hi-r.lo)*(TH-90));
  const bar=(x,v,n,w,d)=>{ const h=Math.abs(v)*K, up=v>0, c=Math.abs(v)<MX*.004?INK:up?NO:GO; return `<rect x="${x-w/2}" y="${up?Y0-h:Y0}" width="${w}" height="${Math.max(h,1.5)}" fill="${c}" fill-opacity=".82" stroke="${INK}" stroke-width="1.6"/>${tx(x,up?Y0-h-8:Y0+h+20,`${clean(v,d)} kJ`,ph?15:17,700)}${tx(x,H-10,n,ph?17:19,700)}`; };
  function draw(){ const g=dG(r,T), eq=real&&Math.abs(T-at0)<.5, L=th(T), y=yAt(T), word=eq?"ΔG is 0: equilibrium":g<0?"Spontaneous":"Nonspontaneous", c=eq?INK:g<0?GO:NO, cx=TX+D.w/2;
    svg.innerHTML=`${tx(ph?242:445,24,word,ph?19:23,700,"middle",c)}<g>${Q.at(L,TX,TY)}</g>${[r.lo,r.hi].map(v=>tx(TX+D.w+4,yAt(v)+5,`${v} K`,14,400,"start")).join("")}<g data-t role="slider" tabindex="${lock?-1:0}" aria-label="Temperature in kelvins" aria-valuemin="${r.lo}" aria-valuemax="${r.hi}" aria-valuenow="${Math.round(T)}" style="cursor:${lock?"default":"ns-resize"}"><rect x="${TX-8}" y="${TY}" width="${D.w+90}" height="${TH}" fill="#fff" fill-opacity="0"/>${lock?"":`<path d="M${cx-9} ${y}H${TX+D.w+8}" stroke="${INK}" stroke-width="2"/>`}<rect x="${TX+D.w+6}" y="${y-15}" width="74" height="30" rx="8" fill="${lock?"#eef2f4":"#fff3c4"}" stroke="${INK}" stroke-width="2"/>${tx(TX+D.w+43,y+6,`${Math.round(T)} K`,17,700)}</g>
     <path d="M${BX[0]-BW/2-14} ${Y0}H${BX[2]+BW/2+14}" stroke="${INK}" stroke-width="2.2"/>${bar(BX[0],r.H,"ΔH",BW,r.d)}${bar(BX[1],-T*r.S/1000,"−TΔS",BW,r.d)}${tx((BX[1]+BX[2])/2,H-10,"=",20,700)}${tx((BX[0]+BX[1])/2,H-10,"+",20,700)}${bar(BX[2],eq?0:g,"ΔG",BW+(ph?6:20),r.d)}`;
    svg.setAttribute("role","group"); svg.setAttribute("aria-label",`At ${Math.round(T)} K, ΔG is ${clean(g,r.d)} kJ. ${word}`);
    e.innerHTML=`ΔG = ΔH − TΔS = ${num(r.H,r.d).replace("+","")} kJ − (${Math.round(T)} K)(${r.S<0?"−":""}${(Math.abs(r.S)/1000).toFixed((r.Ss.split(".")[1]||"").length+3)} kJ/K) = <b>${clean(eq?0:g,r.d)} kJ</b>`; }
  const set=t=>{ T=Math.max(r.lo,Math.min(r.hi,t)); if(real&&Math.abs(T-at0)<(r.hi-r.lo)*.008) T=at0; draw(); };
  let dn=false; const from=ev=>{ const b=svg.getBoundingClientRect(), y=(ev.clientY-b.top)*H/b.height, a=yAt(r.lo), z=yAt(r.hi); set(r.lo+(a-y)/(a-z)*(r.hi-r.lo)); };
  svg.addEventListener("pointerdown",ev=>{ if(lock||!ev.target.closest("[data-t]")) return; ev.preventDefault(); dn=true; try{ svg.setPointerCapture(ev.pointerId); }catch(x){} from(ev); note(""); }); svg.addEventListener("pointermove",ev=>{ if(dn) from(ev); }); ["pointerup","pointercancel"].forEach(n=>svg.addEventListener(n,()=>{ if(!dn) return; dn=false; o.stop&&o.stop(T); }));
  svg.addEventListener("touchstart",ev=>{ if(!lock&&ev.target.closest("[data-t]")) ev.preventDefault(); },{passive:false});
  svg.addEventListener("keydown",ev=>{ const d={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[ev.key]; if(!d||lock) return; ev.preventDefault(); set(T+d*(r.hi-r.lo)/100); svg.querySelector("[data-t]").focus(); o.stop&&o.stop(T); });
  draw(); return {set,note,get T(){ return T; },lock(v){ lock=v; draw(); },run(t,then){ const a=T, b=Math.max(r.lo,Math.min(r.hi,t)); let s=0; const f=n=>{ if(!box.isConnected) return; s=s||n; const u=Math.min(1,(n-s)/900); T=a+(b-a)*u*u*(3-2*u); if(u===1) set(b); else draw(); if(u<1) requestAnimationFrame(f); else then(); }; requestAnimationFrame(f); }}; }
/* one reaction for each pair of signs */
const L=[["Ice melts","ice","ΔH and ΔS are both positive, so the change is spontaneous only above 273 K. At a higher temperature, TΔS is larger."],["Ammonia forms","nh3","ΔH and ΔS are both negative, so the reaction is spontaneous only below 463 K. At a lower temperature, TΔS is smaller."],["Hydrogen peroxide breaks down","h2o2","ΔH is negative and ΔS is positive, so ΔG is negative at every temperature."],["Ozone forms","o3","ΔH is positive and ΔS is negative, so ΔG is positive at every temperature."]];
A.GIBBSLAB=host=>{ const b=el("div"), s=el("p","rl-src",`Values for the gases are from the <a href="https://webbook.nist.gov/chemistry/" target="_blank" rel="noopener">NIST Chemistry WebBook</a>, and values for hydrogen peroxide are from <a href="https://openstax.org/books/chemistry-2e/pages/g-standard-thermodynamic-properties-for-selected-substances" target="_blank" rel="noopener">OpenStax, Chemistry 2e, Appendix G</a>. In this simulation, ΔH and ΔS stay the same at every temperature. In real reactions, they change a little.`); host.innerHTML=""; host.append(b,s); V.open(b,{how:"Choose a change, and drag the thermometer up or down. A green bar is negative and favors the change. A red bar is positive and works against it."},(d,R)=>{ const q=el("div"); V.choose(d,"Change",L.map(([w,k,y])=>[w,[k,y]]),([k,y])=>{ q.innerHTML=""; const x=el("div"); q.append(el("p","lab-eq rl-eq",RX[k].q),x,el("p","lv-card rl-do",y)); bench(x,RX[k],{R}); }); d.append(q); }); };
(A.CARDS=A.CARDS||{})["th-gibbs#gl"]={...(A.CARDS||{})["th-gibbs#gl"],p:"Change the temperature, and watch ΔG change sign."};
})();
