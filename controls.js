/* controls.js: AS.UI, one look for sliders, animation buttons, readings, energy bars and keys. It needs no other file.
   Each tool is AS.UI.name(element, options) and draws inside the element. The accent color is the page's --teal (purple on enrichment pages).

   slider(el, {name, min, max, step, value, unit, on})      on(value, el) runs while it moves. Returns {value, set(value), off(true)}
       show:v=>"words"       words beside the slider in place of the number and unit
       digits:2              decimals (the default is the number of decimals in step)
       log:true              min and max are real values, and the handle moves by powers of ten. step is the number of steps per power of ten, and digits the significant figures
       ends:["low","high"]   words under the ends          stops:["Start","Step 1","End"]   named positions (values 0, 1, 2...). Give glide:true to stop between them too
       from:0                the color starts at 0, for values that can be negative
       nudge:true            − and + buttons, for exact values on a phone
   player(el, {seconds, on, loop, start, stops})            Play or Pause, Replay, and a slider for the place in an animation. on(place 0 to 1). start:false waits for Play
                                                            Returns {place, set(place), play(), pause()}. With reduced motion it waits for Play
   readings(el, [{id, name, v, unit, note}])                values that students read. set({id:value or {v, note}}) changes them
   bars(el, {items:[{id, name, v, c, words}], max, unit})   upright bars, such as energy. set({id:value}). words:true hides the number
   key(el, [{dot|square|line|dash|arrow:color, name} or {svg, name} or {ramp:[c1,c2], name:[low, high]}], {note, title})   w = thickness of a dash. What the colors and shapes mean */
(function(){
"use strict";
const A=window.AS=window.AS||{}, F=A.UI={};
const CSS=`.ui{--uc:var(--teal,#0E5F72);--ud:var(--teal-ink,#0e5f72);font:16px/1.3 InterSupSub,Inter,Arial,sans-serif;color:#1b2328;box-sizing:border-box;min-width:0;width:100%}.ui *{box-sizing:border-box}
.ui i:not([style]){font-family:var(--f-math,Cambria,serif);font-size:1.08em}.ui sub,.ui sup{font-size:.74em;line-height:0}.ui-sl{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;column-gap:14px;max-width:760px;margin:0 auto}.ui-sl .n{display:block;margin:0;padding:0;font:inherit;font-weight:700;color:inherit}.ui-sl .v{display:block;margin:0;padding:0;font-weight:700;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.ui-sl .t{display:flex;align-items:center;gap:8px;min-width:0}.ui-sl .r{position:relative;flex:1;min-width:0}
.ui-sl:not(.s)>.n,.ui-sl:not(.s)>.v{align-self:start;line-height:38px}.ui-sl.s{grid-template-columns:minmax(0,1fr) auto}.ui-sl.s .n{grid-row:1;grid-column:1}.ui-sl.s .v{grid-row:1;grid-column:2}.ui-sl.s .t{grid-row:2;grid-column:1/-1}
.ui input[type=range]{-webkit-appearance:none;appearance:none;display:block;width:100%;height:38px;margin:0;background:none;cursor:pointer;touch-action:pan-y;--a:calc(var(--g,0)*(12px + (100% - 24px)*var(--q,0)));--b:calc(12px + (100% - 24px)*var(--p,0));--w:linear-gradient(90deg,#d5e0e4 var(--a),var(--uc) var(--a),var(--uc) var(--b),#d5e0e4 var(--b))}
.ui input[type=range]::-webkit-slider-runnable-track{height:12px;border-radius:6px;background:var(--w);box-shadow:inset 0 0 0 2px #1b2328}
.ui input[type=range]::-moz-range-track{height:12px;border-radius:6px;background:var(--w);box-shadow:inset 0 0 0 2px #1b2328}
.ui input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;margin-top:-6px;border-radius:50%;background:var(--uc);border:2px solid #1b2328}
.ui input[type=range]::-moz-range-thumb{width:24px;height:24px;border-radius:50%;background:var(--uc);border:2px solid #1b2328}
.ui input[type=range]:focus{outline:none}.ui input[type=range]:focus-visible::-webkit-slider-thumb{box-shadow:0 0 0 3px #fff,0 0 0 6px var(--ud)}.ui input[type=range]:focus-visible::-moz-range-thumb{box-shadow:0 0 0 3px #fff,0 0 0 6px var(--ud)}
.ui input[type=range]:disabled{cursor:default;filter:grayscale(1);opacity:.55}
.ui-sl .e{position:relative;font-size:14px;line-height:1.2;color:#4a5257;margin-top:-4px}.ui-sl .e.two{display:flex;justify-content:space-between;gap:16px}.ui-sl .e.many{display:grid;margin:-4px 12px 0}.ui-sl .r i{position:absolute;top:8px;width:2px;height:22px;margin-left:-1px;background:#5f6b72;left:calc(12px + (100% - 24px)*var(--x))}.ui-sl .r input{position:relative}.ui-sl.s .t.nu{margin-top:8px}
.ui-sl .e button{font:inherit;color:inherit;background:none;border:0;padding:5px 2px 8px;margin:0;cursor:pointer;min-height:38px;display:flex;justify-content:center;text-align:center}.ui-sl .e button:not(:first-child):not(:last-child){padding-left:13%;padding-right:13%}.ui-sl .e button:first-child{margin-left:-12px;justify-content:flex-start;text-align:left}.ui-sl .e button:last-child{margin-right:-12px;justify-content:flex-end;text-align:right}.ui-sl .e button[aria-current=true]{color:#1b2328;font-weight:700}
.ui button.b{font:600 16px/1.2 InterSupSub,Inter,Arial,sans-serif;min-height:38px;min-width:38px;padding:0 14px;border-radius:8px;border:2px solid var(--uc);background:#fff;color:var(--ud);cursor:pointer;white-space:nowrap}.ui button.b.on{background:var(--uc);color:#fff}.ui button.b.q{padding:0;width:38px;display:grid;place-items:center;line-height:1}.ui button.b.q svg{display:block}.ui button.b:disabled{opacity:.45;cursor:default}
.ui button:focus{outline:none}.ui button:focus-visible{outline:3px solid var(--ud);outline-offset:2px;border-radius:8px}
.ui-pl{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;max-width:760px;margin:0 auto}.ui-pl .ui-sl{flex:1 1 220px;margin:0}.ui-pl .g{min-width:84px}
.ui-rd{display:grid;gap:8px;max-width:760px;margin:0 auto}.ui-rd>div{background:#fff;border:1.5px solid var(--line,#cfdde1);border-radius:10px;padding:8px 8px 9px;text-align:center;min-width:0}.ui-rd .n{display:block;font-size:14px;font-weight:600;color:#4a5257}.ui-rd .v{display:block;font-size:20px;font-weight:700;margin-top:2px;font-variant-numeric:tabular-nums;overflow-wrap:break-word}.ui-rd [hidden]{display:none!important}.ui-rd .o{display:block;font-size:14px;color:#4a5257;margin-top:1px}
.ui-br{display:flex;justify-content:center;gap:12px;margin:0 auto}.ui-br>div{flex:0 1 118px;min-width:0;display:flex;flex-direction:column;align-items:center;text-align:center}.ui-br .v{font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap;margin-bottom:5px}.ui-br .k{width:40px;border:2px solid #1b2328;border-radius:6px;background:#fff;position:relative;overflow:hidden}.ui-br .k i{position:absolute;left:0;right:0;bottom:0;border-top:2px solid #1b2328}.ui-br .n{font-size:14px;font-weight:600;line-height:1.25;margin-top:6px}
.ui-ky{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px 20px;font-size:15px}.ui-ky b.h{font-weight:700}.ui-ky span{display:inline-flex;align-items:center;gap:7px;min-width:0}.ui-ky span>span{display:inline}.ui-ky .rp>span:first-child{text-align:right}.ui-ky .rp>span{width:min-content;min-width:min(16ch,24vw)}.ui-ky svg{flex:none;display:block}.ui-ky p{flex:1 1 100%;margin:0;text-align:center;font-size:14px;color:#4a5257}`;
const css=()=>{ if(document.getElementById("ui-css")) return; const t=document.createElement("style"); t.id="ui-css"; t.textContent=CSS; document.head.append(t); };
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), minus=s=>String(s).replace(/(^|[^a-z0-9])-(?=\d)/gi,"$1−"), dec=s=>(String(s).split(".")[1]||"").length, plain=h=>String(h).replace(/<sup>/g,"^").replace(/<[^>]*>/g,"");
const mk=(tag,cls,html)=>{ const e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; };
const box=(el,cls)=>{ css(); if(el._ro){ el._ro.disconnect(); el._ro=null; } if(el._stop) el._stop(); el.replaceChildren(); const b=mk("div","ui "+cls); el.append(b); return b; };
const wideAs=(el,f)=>{ f(el.clientWidth); if(window.ResizeObserver){ let w=el.clientWidth; el._ro=new ResizeObserver(()=>{ if(Math.abs(el.clientWidth-w)>1){ w=el.clientWidth; f(w); } }); el._ro.observe(el); } };
let uid=0;
/* 0.00012 becomes 1.2 × 10⁻⁴ */
const sci=(v,n)=>{ if(v>=.001&&v<1000){ return Number(v.toPrecision(n)).toFixed(Math.max(0,n-1-Math.floor(Math.log10(v)+1e-9))); } const [m,e]=v.toExponential(n-1).split("e"); return `${m} × 10<sup>${minus(+e)}</sup>`; };

F.slider=(el,o)=>{ const b=box(el,"ui-sl"), id="ui"+(++uid), many=o.stops, L=o.log, lo=L?0:many?0:o.min, per=o.step||10, span=L?Math.round(Math.log10(o.max/o.min)*per):0, hi=L?span:many?many.length-1:o.max, st=L?1:many?(o.glide?.01:1):o.step||1, D=o.digits!=null?o.digits:L?2:Math.max(dec(st),dec(o.min));
  const val=x=>L?o.min*10**(x/per):x, inv=v=>L?Math.log10(v/o.min)*per:v, say=v=>o.show?o.show(v):many?"":(L?sci(v,D):minus(v.toFixed(D)))+(o.unit?(o.unit==="%"||o.unit==="°"?"":" ")+o.unit:"");
  const n=o.name?mk("label","n",o.name):null, t=mk("div","t"), r=mk("div","r"), i=mk("input"), v=mk("output","v"); if(n){ n.htmlFor=id; b.append(n); } i.type="range"; i.id=id; i.min=lo; i.max=hi; i.step=st; if(!n) i.setAttribute("aria-label",o.aria||"Slider"); else if(o.aria) i.setAttribute("aria-label",o.aria); v.htmlFor=id; v.setAttribute("aria-live","off"); 
  const mark=x=>{ const m=mk("i"); m.style.setProperty("--x",x); r.append(m); }; if(many) many.forEach((w,j)=>mark(j/(many.length-1))); if(o.from!=null) mark((inv(o.from)-lo)/(hi-lo)); r.append(i);
  let ends=null, minusB, plusB;
  if(many){ ends=mk("div","e many"); const k=many.length-1; ends.style.gridTemplateColumns=[.5,...Array(Math.max(0,k-1)).fill(1),.5].map(x=>`minmax(0,${x}fr)`).join(" "); many.forEach((w,j)=>{ const q=mk("button","",w); q.type="button"; q.onclick=()=>go(j); ends.append(q); }); r.append(ends); }
  else if(o.ends){ ends=mk("div","e two"); o.ends.forEach(w=>ends.append(mk("span","",w))); r.append(ends); }
  if(o.nudge){ const q=(w,d,a)=>{ const z=mk("button","b q",`<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8H14${w==="+"?"M8 2V14":""}" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`); z.type="button"; z.setAttribute("aria-label",a+(o.name?" "+plain(o.name):"")); z.onclick=()=>go(+(+i.value+d*st).toFixed(8)); return z; }; minusB=q("−",-1,"Lower"); plusB=q("+",1,"Raise"); t.append(minusB,r,plusB); t.classList.add("nu"); } else t.append(r);
  b.append(t); const none=!o.show&&many; if(!none) b.append(v); const cols=()=>{ b.style.gridTemplateColumns=b.classList.contains("s")&&n?"":n?none?"auto minmax(0,1fr)":"":none?"minmax(0,1fr)":"minmax(0,1fr) auto"; };
  let dead=false; const paint=()=>{ const x=+i.value, w=say(val(x)); const P=(x-lo)/(hi-lo||1), Q=o.from!=null?(inv(o.from)-lo)/(hi-lo):0; i.style.setProperty("--g",o.from!=null?1:0); i.style.setProperty("--q",Math.min(P,Q)); i.style.setProperty("--p",o.from!=null?Math.max(P,Q):P); v.innerHTML=w; const near=many&&Math.round(x); i.setAttribute("aria-valuetext",many?plain(many[near]):plain(w)); if(many) [...ends.children].forEach((q,j)=>q.setAttribute("aria-current",Math.abs(j-x)<.02)); if(minusB){ minusB.disabled=dead||x<=lo; plusB.disabled=dead||x>=hi; } };
  const go=x=>{ if(dead) return; i.value=x; paint(); if(o.on) o.on(val(+i.value),el); }; i.addEventListener("input",()=>{ paint(); if(o.on) o.on(val(+i.value),el); });
  i.value=inv(o.value!=null?o.value:val(lo)); paint();
  /* the slider keeps its length while the number changes */
  const fix=()=>{ if(none) return; const now=v.innerHTML; v.style.minWidth=""; let m=0; [lo,(lo+hi)/2,+i.value,hi].forEach(x=>{ v.innerHTML=say(val(x)); m=Math.max(m,v.getBoundingClientRect().width); }); v.innerHTML=now; if(m) v.style.minWidth=Math.ceil(m)+"px"; };
  wideAs(el,w=>{ b.classList.toggle("s",!!n&&(w<480||!!many&&w<620)); cols(); fix(); }); if(document.fonts&&document.fonts.status!=="loaded") document.fonts.ready.then(fix);
  return {input:i,get value(){ return val(+i.value); },set(x){ i.value=inv(x); paint(); return this; },off(y){ dead=!!y; i.disabled=dead; if(ends) ends.querySelectorAll("button").forEach(q=>q.disabled=dead); paint(); return this; }}; };

F.player=(el,o)=>{ const b=box(el,"ui-pl"), T=(o.seconds||4)*1000, g=mk("button","b on g","Play"), a=mk("button","b","Replay"), h=mk("div"); g.type=a.type="button"; h.style.cssText="flex:1 1 220px;min-width:0"; b.append(g,a,h); let p=0, run=0, last=0;
  const k=(o.stops||[]).length-1, S=F.slider(h,o.stops?{stops:o.stops,glide:true,aria:o.aria||"Place in the animation",on:x=>jump(x/k)}:{min:0,max:1,step:.001,show:()=>"",aria:o.aria||"Place in the animation",on:x=>jump(x)}); const out=h.querySelector(".v"); if(out){ out.remove(); h.firstChild.style.gridTemplateColumns="minmax(0,1fr)"; } S.input.removeAttribute("aria-valuetext");
  const show=()=>{ S.set(o.stops?p*k:p); S.input.setAttribute("aria-valuetext",Math.round(p*100)+"%"); const w=run?"Pause":"Play"; if(g.textContent!==w) g.textContent=w; /* Safari drops a press when the words change during it */ if(o.on) o.on(p); };
  const tick=t=>{ if(!run) return; if(!el.isConnected){ run=0; return; } p+=Math.min(100,t-last)/T; last=t; if(p>=1){ if(o.loop) p%=1; else { p=1; run=0; } } show(); if(run) run=requestAnimationFrame(tick); };
  const play=()=>{ if(run) return; if(p>=1) p=0; last=performance.now(); run=requestAnimationFrame(tick); show(); }, pause=()=>{ cancelAnimationFrame(run); run=0; show(); }, jump=x=>{ cancelAnimationFrame(run); run=0; p=clamp(x,0,1); show(); };
  g.onclick=()=>run?pause():play(); a.onclick=()=>{ cancelAnimationFrame(run); run=0; p=0; play(); }; el._stop=()=>{ cancelAnimationFrame(run); run=0; el._stop=null; };
  show(); if(o.start!==false&&!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)) play();
  return {get place(){ return p; },get playing(){ return !!run; },set(x){ jump(x); return this; },play,pause}; };

F.readings=(el,items)=>{ const b=box(el,"ui-rd"), I=items.map(x=>({...x})), D=I.map(x=>{ const d=mk("div"); d.append(mk("span","n",x.name),mk("span","v"),mk("span","o")); b.append(d); return d; });
  const paint=()=>I.forEach((x,i)=>{ D[i].children[1].innerHTML=(x.v==null||x.v===""?'<span style="color:#5f6b72;font-weight:400">—</span>':minus(x.v))+(x.unit&&x.v!=null&&x.v!==""?(x.unit==="%"?"":" ")+x.unit:""); D[i].children[2].innerHTML=x.note||""; D[i].children[2].hidden=!I.some(y=>y.note); if(!x.note) D[i].children[2].innerHTML="&nbsp;"; });
  /* as many in a row as fit, and never one alone at the end of three or more */
  const span=document.createRange(), wd=e=>{ span.selectNodeContents(e); return span.getBoundingClientRect().width; }; 
  const need=()=>{ b.style.gridTemplateColumns=`repeat(${I.length},2000px)`; b.style.maxWidth="none"; const m=Math.max(...D.map((d,i)=>Math.max(wd(d.children[1]),...plain(I[i].name).split(" ").map(t=>t.length*7.8)))); return Math.max(96,m+22); };
  const lay=()=>{ const n=I.length, W=Math.min(el.clientWidth,760); if(!W) return; const m=need(); let c=Math.min(n,Math.max(1,Math.floor((W+8)/(m+8)))); if(n===4&&c===3) c=2; while(c>2&&n>c&&n%c===1) c--; D.forEach(d=>d.style.gridColumn=""); if(c===2&&n%2) D[n-1].style.gridColumn="1/-1"; b.style.gridTemplateColumns=`repeat(${c},minmax(0,1fr))`; b.style.maxWidth=Math.min(760,Math.max(c*190+(c-1)*8,c*m))+"px"; };
  paint(); wideAs(el,lay); if(document.fonts&&document.fonts.status!=="loaded") document.fonts.ready.then(lay);
  return {set(ch){ I.forEach(x=>{ if(x.id in ch){ const y=ch[x.id]; if(y&&typeof y==="object") Object.assign(x,y); else x.v=y; } }); paint(); if(D.some(d=>wd(d.children[1])>d.clientWidth-14)) lay(); return this; }}; };

F.bars=(el,o)=>{ const b=box(el,"ui-br"), H=o.height||150, I=o.items.map(x=>({...x})), D=I.map(x=>{ const d=mk("div"), k=mk("div","k"), f=mk("i"); k.style.height=H+"px"; f.style.background=x.c; k.append(f); d.setAttribute("role","img"); if(!I.every(y=>y.words)) d.append(mk("span","v")); d.append(k,mk("span","n",x.name)); b.append(d); return d; });
  const paint=()=>I.forEach((x,i)=>{ const d=D[i], v=d.querySelector(".v"), f=d.querySelector("i"), p=clamp(x.v/o.max,0,1), t=minus(o.digits!=null?(+x.v).toFixed(o.digits):x.v)+(o.unit?" "+o.unit:""); if(v) v.innerHTML=x.words?"&nbsp;":t; f.style.height=f1(p*100)+"%"; f.style.borderTopWidth=p>0&&p<1?"":"0"; d.setAttribute("aria-label",plain(x.name)+": "+(x.words?Math.round(p*100)+"% of the bar":plain(t))); }); const f1=n=>+n.toFixed(2);
  paint(); return {set(ch){ I.forEach(x=>{ if(x.id in ch) x.v=ch[x.id]; }); paint(); return this; }}; };

const S=(w,h,s)=>`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg>`, INK=`stroke="#1b2328" stroke-width="1.5"`;
F.mark=x=>x.svg||(x.dot?S(18,18,`<circle cx="9" cy="9" r="7.5" fill="${x.dot}" ${INK}/>`):x.square?S(18,18,`<rect x="1.5" y="1.5" width="15" height="15" rx="3" fill="${x.square}" ${INK}/>`):x.line?S(30,18,`<path d="M2 9H28" stroke="${x.line}" stroke-width="4" stroke-linecap="round"/>`):x.dash?S(34,18,`<path d="M2 9H32" stroke="${x.dash}" stroke-width="${x.w||3.5}" stroke-dasharray="7 4.5"/>`):x.arrow?S(34,18,`<path d="M2 9H23" stroke="${x.arrow}" stroke-width="3.5"/><path d="M33 9L21 2.5V15.5Z" fill="${x.arrow}"/>`):"");
/* a range of colors is drawn a little lighter than the full colors. A drawing that uses the range gets the same shades from AS.UI.light(color) */
F.light=c=>"#"+[1,3,5].map(i=>{ const v=parseInt(c.slice(i,i+2),16); return Math.round(v+(255-v)*.3).toString(16).padStart(2,"0"); }).join("");
F.key=(el,items,o={})=>{ const b=box(el,"ui-ky"); if(o.title) b.append(mk("b","h",o.title)); items.forEach(x=>{ if(x.ramp){ const g="uig"+(++uid); b.append(mk("span","rp",`<span>${x.name[0]}</span>${S(110,18,`<defs><linearGradient id="${g}">${x.ramp.map((c,i)=>`<stop offset="${i/(x.ramp.length-1)}" stop-color="${F.light(c)}"/>`).join("")}</linearGradient></defs><rect x="1" y="3" width="108" height="12" rx="6" fill="url(#${g})" ${INK}/>`)}<span>${x.name[1]}</span>`)); } else b.append(mk("span","",F.mark(x)+`<span>${x.name}</span>`)); }); if(o.note) b.append(mk("p","",o.note)); return b; };
})();
