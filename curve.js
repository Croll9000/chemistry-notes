/* curve.js: AS.CURVE, the heating and cooling curves of the whole site. Load after plot.js (AS.PLOT draws it).

   AS.CURVE.mount(element, options)   draws the curve. Returns {set(changes), at(x), total}
     cool     true: a cooling curve. It is the mirror image of the heating curve, with the same lengths
     names    "change"  Solid, Melting, Liquid, Vaporization, Gas (the usual one)
              "phase"   Solid, Solid and liquid, Liquid, Liquid and gas, Gas        "none"        or a list of five names
     notes    a second line under each name: "formula" (q = mcΔT, q = mHf, q = mHv), "energy" (KE increases, PE increases), or a list of five
     tags     "ABCDE" or "12345": a circle with one letter or number on each part, for questions (a list with "" leaves a part out). The curve is then one color, so the colors give nothing away
     plain    true: one color. false: phase colors, also with tags
     temps    "names" (Melting point, Boiling point; the usual one)   "values" (0 °C, 100 °C)   "none"
     real     true, or a sample (see WATER): the axes have numbers, and each part is as long as the heat it takes
     x        "both" (Heat added or time)   "heat"   "time"        title of the horizontal axis when real is off
     at       a place on the curve, from 0 to total: a dot there. The part before it is bright and the rest is pale
     drag     x=>  students can move that place
     show     [a, b]  temperatures (real curves only): the part between them is bright, with a dot at each end
     move     (k, T)=>  students can move the two ends of show (k = 0 the first, 1 the second), in steps of 5 °C. The first may be the warmer one
     max      where the heat axis ends (real curves only), to show the first part larger, such as 10000
     pick     i=>  students can tap a part (0 to 4, from the left)       on = the part that is chosen
   AS.CURVE.html(options)    the same curve as text, for a question or a figure. It draws itself when it reaches the page. The box around it needs a width, such as 100%
   AS.CURVE.at(options, x)   {T, i, f, phase, change, ke, pe}   the state at a place on the curve; ke and pe are "increases", "decreases" or "stays the same"

   Colors: solid green, liquid blue, gas red, the same as before in Unit 7. During a phase change the line goes from one color to the other. */
(function(){
"use strict";
const A=window.AS=window.AS||{}, P=A.PLOT, V=A.CURVE={}, COL=V.COL={s:"#00843C",l:"#2E75D6",g:"#C40000"};
/* 10.0 g of water from −40 °C to 140 °C (the values on the Unit 7 pages) */
V.WATER={m:10,T0:-40,T1:140,mp:0,bp:100,cs:2.09,cl:4.18,cg:2.01,Hf:334,Hv:2260};
const PAIR=[["s","s"],["s","l"],["l","l"],["l","g"],["g","g"]];
/* lengths and heights of the sketch. Vaporization takes more heat than melting */
const LEN=[120,170,135,265,120], HT=[24,122,122,262,262,366], TOP=392;
const model=o=>{ let len=LEN, ht=HT; const S=o.real===true?V.WATER:o.real; if(S){ len=[(S.mp-S.T0)*S.cs*S.m,S.Hf*S.m,(S.bp-S.mp)*S.cl*S.m,S.Hv*S.m,(S.T1-S.bp)*S.cg*S.m]; ht=[S.T0,S.mp,S.mp,S.bp,S.bp,S.T1]; }
  if(o.cool){ len=[...len].reverse(); ht=[...ht].reverse(); } const xs=[0]; len.forEach(v=>xs.push(xs[xs.length-1]+v)); return {S,xs,ht,total:xs[5],k:i=>o.cool?4-i:i}; };
const CH=["Solid","Melting","Liquid","Vaporization","Gas"], CC=["Solid","Freezing","Liquid","Condensation","Gas"], PHN=["Solid","Solid and liquid","Liquid","Liquid and gas","Gas"];
const yAt=(M,x)=>{ let i=0; while(i<4&&x>M.xs[i+1]) i++; const f=(x-M.xs[i])/(M.xs[i+1]-M.xs[i]); return {i,f,T:M.ht[i]+(M.ht[i+1]-M.ht[i])*f}; };
V.at=(o,x)=>{ const M=model(o), r=yAt(M,Math.min(M.total,Math.max(0,x))), k=M.k(r.i), flat=k%2===1, way=o.cool?"decreases":"increases"; return {...r,T:M.S?r.T:null,phase:PHN[k],change:flat?(o.cool?CC:CH)[k]:"",ke:flat?"stays the same":way,pe:flat?way:"stays the same"}; };
V.total=o=>model(o).total;
/* places for the five names, as [middle of the block, its side]. Worked out for a heating curve; a cooling curve is the mirror image.
   Solid and liquid stand to the right of their slopes, gas to the left, and the changes stand over their flat parts, or under them if there is no room.
   ROOM is the least space, in px, between the rows of two names that are next to each other */
const ROOM=12;
const names5=(o,M,at5)=>c=>{ const m=o.cool?-1:1, tag=!!o.tags, pt=j=>{ const i=o.cool?5-j:j; return [m*c.X(M.xs[i]),c.Y(M.ht[i])]; }, Q=[0,1,2,3,4,5].map(pt), size=k=>at5[k]==null?[0,0]:c.size(c.lines[at5[k]]), left=o.cool?-c.x1:c.x0, right=o.cool?-c.x0:c.x1, out=[], gx=o.drag&&o.at!=null?m*c.X(o.at):null;
  const put=(k,l,y)=>{ if(at5[k]==null) return [0,1e9,0,1e9]; const w=size(k)[0]; if(gx!=null&&(k===0||k===2||k!==4&&y>Q[k][1])&&gx>l-6&&gx<l+w+6) l=gx+9; if(tag&&k===1&&y>Q[1][1]) l+=20; out[at5[k]]=tag?{x:m*(l+w/2),y}:k===1||k===3?{x:m*(l+w/2),y}:(k===4)!==!!o.cool?{x:m*(k===4?l+w:l),y,a:"end"}:{x:m*(k===4?l+w:l),y,a:"start"}; return [l,y-size(k)[1]/2,l+w,y+size(k)[1]/2]; };
  const slope=j=>(Q[j][1]-Q[j+1][1])/(Q[j+1][0]-Q[j][0]), xOn=(j,y)=>Q[j][0]+(Q[j][1]-y)/slope(j), gap=tag?5:7;
  /* over a flat part: middle, moved left when the next slope is in the way */
  const flat=k=>{ const [w,h]=size(k), [a,y]=Q[k], b=Q[k+1][0], l=Math.min((a+b)/2-w/2,b-4-w); return l>=(o.cool&&M.S?left-19:left+3)?put(k,l,y-gap-h/2):put(k,Math.max(a+4,Math.min((a+b)/2-w/2,right-w-2)),y+gap+h/2); };
  const beside=(k,y)=>{ const [w,h]=size(k), d=(h/2)/slope(k)*(tag?.6:1)+9; return put(k,k===4?xOn(k,y)-d-w:xOn(k,y)+d,y); };
  const B1=flat(1), B3=flat(3), mid=k=>{ if(o.show&&M.S){ const T=[M.ht[k],M.ht[k+1]], a=Math.max(Math.min(...T),Math.min(...o.show)), b=Math.min(Math.max(...T),Math.max(...o.show)); if(b>a&&!o.cool) return c.Y((a+b)/2); } return (Q[k][1]+Q[k+1][1])/2; }, h0=size(0)[1], h4=size(4)[1];
  beside(0,Math.max(tag&&at5[1]!=null&&M.S?Q[1][1]+h0/2+4:0,Math.min(mid(0),c.y0-5-h0/2),Math.min(c.y0-4-h0/2,B1[1]>Q[1][1]?B1[3]+(tag?2:ROOM)+h0/2:0))); beside(2,mid(2)); beside(4,Math.max(c.y1+h4/2-4,Math.min(mid(4),B3[1]<Q[3][1]?B3[1]-(tag?5:ROOM)-h4/2:1e9))); return out; };
/* the options of the graph */
V.plot=o=>{ const M=model(o), {S,xs,ht}=M, tags=o.tags?[...o.tags]:null, plain=o.plain??!!tags, names=Array.isArray(o.names)?o.names:tags||o.names==="none"?[]:[0,1,2,3,4].map(i=>(o.names==="phase"?PHN:o.cool?CC:CH)[M.k(i)]);
  const way=o.cool?"decreases":"increases", notes=Array.isArray(o.notes)?o.notes:o.notes==="formula"?[0,1,2,3,4].map(i=>["<i>q = mcΔT</i>","<i>q = mH<sub>f</sub></i>","<i>q = mcΔT</i>","<i>q = mH<sub>v</sub></i>","<i>q = mcΔT</i>"][M.k(i)]):o.notes==="energy"?[0,1,2,3,4].map(i=>M.k(i)%2?`PE ${way}`:`KE ${way}`):[];
  const back=o.show&&o.show[0]>o.show[1], cut=o.at!=null?[0,o.at]:o.show&&S?(()=>{ const [a,b]=back?[o.show[1],o.show[0]]:o.show, find=(t,last)=>{ const L=[]; for(let i=0;i<5;i++){ const lo=ht[i], hi=ht[i+1]; if(lo!==hi&&(t-lo)*(t-hi)<=0) L.push(xs[i]+(t-lo)/(hi-lo)*(xs[i+1]-xs[i])); } return last?L[L.length-1]:L[0]; }; return [find(a,o.showFrom==="end"),find(b,o.showTo!=="start")]; })():null;
  const lines=[], W=o.W||620, at5=[], end=S&&o.max?o.max:M.total;
  for(let i=0;i<5;i++){ if(xs[i]<end) at5[M.k(i)]=lines.length; const k=M.k(i), pr=o.cool?[...PAIR[k]].reverse():PAIR[k], c=plain?P.C.line[0]:COL[pr[0]], c2=!plain&&pr[0]!==pr[1]?COL[pr[1]]:null, a=xs[i], b=xs[i+1], on=o.on===i, w=on?8:5, y=x=>yAt(M,x).T, Y=x=>x<=a?ht[i]:x>=b?ht[i+1]:y(x);
    const label={name:tags?tags[i]:names[i],note:tags?"":notes[i],tag:!!tags,at:(a+b)/2,tc:k%2||plain?P.C.ink:c,nc:P.C.ink};
    if(a>=end) continue; const e=Math.min(b,end);
    if(!cut){ lines.push({pts:[[a,ht[i]],[e,Y(e)]],c,c2,w,...label}); continue; }
    lines.push({pts:[[a,ht[i]],[e,Y(e)]],c,c2,w,o:.3,...label}); const p=Math.max(a,cut[0]), q=Math.min(e,cut[1]); if(q>p) lines.push({pts:[[p,Y(p)],[q,Y(q)]],c,c2:c2&&q-p>(b-a)*.98?c2:null,w}); }
  const pts=[]; if(o.at!=null){ const r=yAt(M,o.at); pts.push({pts:[[o.at,r.T]],c:"#FFC000",r:8}); } if(cut&&o.at==null) pts.push({pts:cut.map(x=>[x,yAt(M,x).T]),c:"#FFC000",r:6,names:back?[...(o.ends||["start","end"])].reverse():o.ends||["start","end"]});
  const T=o.temps||"names", added=o.cool?"Heat removed":"Heat added", yn=T==="none"||S?[]:T==="values"?[[HT[1],o.mp??"0 °C"],[HT[3],o.bp??"100 °C"]]:[[HT[1],o.cool?"Freezing\npoint":"Melting\npoint"],[HT[3],"Boiling\npoint"]];
  const step=S?P.nice(end,6):0;
  return {W,H:o.H||(S?400:notes.length?400:360),aria:o.aria||`${o.cool?"Cooling":"Heating"} curve. The temperature ${o.cool?"falls":"rises"} on three sloped parts and stays the same on two flat parts${tags?`, with parts ${tags.filter(Boolean).join(", ")}`:o.cool?", condensation and then freezing":", melting and then vaporization"}.`,
    sketch:!S, place:tags||names.length?names5(o,M,at5):null, x:{min:0,max:S?Math.ceil(end/step*2)/2*step:M.total,step:S?step:null,title:S?`${added} (J)`:o.x==="heat"?added:o.x==="time"?"Time":`${added} or time`}, y:S?{min:S.T0,max:S.T1,step:20,title:"Temperature (°C)"}:{min:0,max:TOP,title:T==="values"?"Temperature (°C)":"Temperature",names:yn.map(([v,n])=>[v,T==="values"?String(n).replace(/ ?°C$/,""):n])},
    lines,points:pts,bands:o.on!=null&&o.on>=0?[{x:[xs[o.on],xs[o.on+1]],c:"#40BAD2",o:.14}]:[],
    guides:o.move&&cut?[0,1].map(k=>{ const x=cut[back?1-k:k]; return {x,to:yAt(M,x).T,drag:v=>o.move(k,Math.round(yAt(M,v).T/5)*5),min:0,max:end,step:M.total/400,label:k?"End temperature":"Start temperature"}; }):o.drag?[{x:o.at,to:yAt(M,o.at).T,drag:o.drag,min:0,max:M.total,step:M.total/200,label:added}]:[], hits:o.pick?[0,1,2,3,4].map(i=>({x:[xs[i],xs[i+1]],label:tags?`Part ${tags[i]}`:names[i]||`Part ${i+1}`,on:o.on===i})):null,onHit:o.pick}; };
/* The curve is as wide as the box it is in, up to WIDE px, so it never pushes text beside it. W or H in the options turns this off.
   On a phone the curve is taller, so the names have room. Names with a second line, long names, names on a curve with real numbers (some parts are
   very short), and names on a very narrow screen don't fit there: numbers stand on the curve, and a list below it has the words */
const WIDE=900;
V.mount=(el,opt)=>{ let o={...opt}, g=null, size=null; const width=()=>{ const w=el.clientWidth; return w>=480?0:w>=330?1:2; }, G=document.createElement("div"), L=document.createElement("ol"), full=()=>Math.round(Math.min(WIDE,Math.max(620,el.clientWidth))); let wide=0; L.style.cssText="margin:6px auto 10px;padding:0;list-style:none;width:fit-content;max-width:100%;font:600 16px/1.5 InterSupSub,Inter,Arial,sans-serif;color:#1b2328"; el.append(G,L);
  const plot=()=>{ const q={...o}; if(!o.W&&!o.H){ q.W=wide; if(wide>620) q.H=Math.round((o.real||o.notes?400:360)+(wide-620)*.15); } if(o.pick) q.pick=i=>{ o.on=i; paint(); opt.pick(i); }; if(o.drag) q.drag=x=>{ o.at=x; opt.drag(x); g.set(plot(),true); };
    L.hidden=true; if(size&&!o.H) q.H=o.real?460:430; if(size&&!o.tags&&o.names!=="none"&&(o.notes||o.real||size===2||o.names&&o.names!=="change")){ const p=V.plot(q).lines.filter(l=>l.name); L.innerHTML=p.map((l,i)=>`<li>${i+1}. ${l.name}${l.note?": ":""}<span style="font-weight:400">${(l.note||"").replace(/<i>/g,'<i style="font-family:var(--f-math,Cambria,serif)">')}</span></li>`).join(""); L.hidden=false; Object.assign(q,{tags:"12345",plain:o.plain??false}); } return V.plot(q); };
  const paint=()=>{ size=width(); wide=full(); if(g) g.set(plot(),true); else g=P.mount(G,plot()); }; paint();
  /* the arrow keys go through the temperatures, so a flat part takes one press */
  if(o.move) G.addEventListener("keydown",e=>{ const t=e.target.closest("[data-drag]"), d={ArrowRight:5,ArrowUp:5,ArrowLeft:-5,ArrowDown:-5}[e.key]; if(!t||!d) return; e.preventDefault(); e.stopPropagation(); const k=+t.dataset.drag, S=o.real===true?V.WATER:o.real; o.move(k,Math.min(S.T1,Math.max(S.T0,o.show[k]+d))); },true);
  if(window.ResizeObserver) new ResizeObserver(()=>{ if(el.clientWidth&&(width()!==size||!o.W&&!o.H&&full()!==wide)) paint(); }).observe(el);
  return {set(ch){ o={...o,...ch}; paint(); return this; },at:x=>V.at(o,x??o.at),get total(){ return V.total(o); },get o(){ return o; }}; };
const wait=new Map(); let count=0;
V.html=o=>{ wait.set(++count,o); return `<as-curve data-n="${count}" style="display:block;width:100%"></as-curve>`; };
if(window.customElements&&!customElements.get("as-curve")) customElements.define("as-curve",class extends HTMLElement{ connectedCallback(){ const o=wait.get(+this.dataset.n); if(o&&!this.plot) this.plot=V.mount(this,o); } });
})();
