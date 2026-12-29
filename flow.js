/* flow.js: AS.FLOW, one look for flowcharts. It needs plot.js (the same words and colors).

   AS.FLOW.mount(element, options)   finds a place for every box by itself, at the real width of the element. Branches stand side by side,
                                     and on a phone they go down the page, so the words stay 15 to 16 px. Returns {pick(i), undo(), reset(), set(changes)}

   Options
     steps    [step, ...]   from top to bottom. A step is
                "words"                                       a box
                {id, t:"words", c, end:true}                  a box. c = blue, red, purple, green or orange. end = a final answer (a deeper shade). note:"Part 1" goes under it
                {id, ask:"question", to:[["Yes",[steps]], ["No",[steps]]]}   a question and its branches. Branches that don't end come together again.
                                                              Without words on a branch ("") its first box is the choice
     path     [id, ...]     lights a path, for a worked example
     now      id            the step of the path that a student is on, filled with light orange
     walk     {check:(id, i, words)=>true or false, on:(id, i, words, finished)=>}   students choose the branches. check stops a wrong choice
     W        largest width in px (760)       aria   what the chart shows, in a sentence (needed) */
(function(){
"use strict";
const A=window.AS=window.AS||{}, U=A.PLOT._, {text,wide,tall,f1,C}=U, F=A.FLOW={};
/* the colors of the site (site.css): a light color for a step, a deeper shade of the same color for a final answer, light teal for a question, and a deeper light teal for the first box. All the words are dark */
const TINT={blue:["#e6f1f9","#BFDDF1"],red:["#fde8e8","#F8CACA"],purple:["#f4edfb","#DDCBEE"],green:["#e3f6ea","#BDE6CC"],orange:["#fff1d6","#FFDDA3"],"":["#fff","#BBE6EF"]}, ASK="#E7F6F9", LIT="#E07B00", GAP=14, PADX=13, PADY=11;
let uid=0;

/* words on as few lines as fit, with lines of about the same length */
const words=s=>s.split(/ (?![^<]*>)/), pack=(k,W,w)=>{ const L=[]; let c=""; W.forEach(x=>{ const t=c?c+" "+x:x; if(c&&wide(k,t)>w){ L.push(c); c=x; } else c=t; }); L.push(c); return L; };
const wrap=(k,s,w)=>{ const W=words(s); let L=pack(k,W,w); if(L.length<2) return s; let lo=w*.45, hi=w; for(let i=0;i<8;i++){ const m=(lo+hi)/2, T=pack(k,W,m); if(T.length===L.length&&wide(k,T.join("\n"))<=w+.1) hi=m; else lo=m; } return pack(k,W,hi).join("\n"); };
const kindOf=s=>s.ask||s.end||s.first?"name":"step", said=s=>s.ask||s.t;
const most=s=>s.ask?3:5, least=s=>s._m||(s._m=(()=>{ const k=kindOf(s), W=words(said(s)); let w=Math.max(...W.map(x=>wide(k,x))); while(pack(k,W,w).length>most(s)) w+=4; return w+2*PADX; })()), likes=s=>Math.max(s._w||0,like(s)), like=s=>{ const n=wide(kindOf(s),said(s)); return Math.max(least(s),Math.min(n+2*PADX+1,s.ask?330:n>420?230:n>190?190:n+2*PADX+1)); };
const sum=(L,f)=>L.reduce((t,x)=>t+f(x),0)+GAP*(L.length-1), lw=q=>q[0]?wide("name",q[0])+32:0, minB=b=>Math.max(...b.map(minS)), minS=s=>s.ask?Math.max(least(s),sum(s.to,q=>Math.max(lw(q),minB(q[1])))):least(s), likB=b=>Math.max(...b.map(likS)), likS=s=>s.ask?Math.max(likes(s),sum(s.to,q=>Math.max(lw(q),likB(q[1])))):likes(s);

/* the options, tidied: every step gets an id */
const tidy=(L,pre,top)=>L.map((s,i)=>{ const o=typeof s==="string"?{t:s}:{...s}; o.id=o.id||pre+i; if(top&&i===0&&!o.ask) o.first=true; if(o.ask) o.to=o.to.map(([w,b],j)=>[w,tidy(b,o.id+"."+j+".")]); return o; });

/* each part knows how far it reaches to the left and right of its middle line, how tall it is, and how to draw itself */
const boxPart=(s,W,full,mh)=>{ const k=kindOf(s), w=full?W:Math.min(W,likes(s)), t=wrap(k,said(s),w-2*PADX), bw=full?w:Math.max(s.ask?0:96,Math.min(w,Math.max(s._w||0,wide(k,t)+2*PADX+2))), h=Math.max(40,mh||0,tall(k,t)+2*PADY); return {L:bw/2,R:bw/2,H:h+(s.note?24:0),box:h,draw(g,x,y){ g.box(s,x,y,bw,h,t,k); if(s.note) g.note(x,y+h+14,s.note); return s.end?[]:[[x,y+h,s.id]]; }}; };
const askPart=(s,W,full,o,mh,more)=>{ const m=s.to.map(q=>Math.max(lw(q),minB(q[1]))), room=W-GAP*(m.length-1), M=m.reduce((a,b)=>a+b,0), drop=s.to.some(q=>q[0])?(o.walk?76:56):34;
  if(M<=room){ const p=s.to.map(q=>Math.max(minB(q[1]),likB(q[1]))), P=p.reduce((a,b)=>a+b,0), even=room/m.length, sym=m.every(v=>v<=even+.5), k=P<=room?1:(room-M)/(P-M||1), wd=i=>sym?even:m[i]+(p[i]-m[i])*k, hs=rows(s.to.map((q,i)=>bodyPart(q[1],wd(i),false,o).heads)), B=s.to.map((q,i)=>{ const b=bodyPart(q[1],wd(i),false,o,hs), h=lw(q)/2; return {...b,L:Math.max(b.L,h),R:Math.max(b.R,h)}; }); /* every branch gets the same room, so the chart is symmetrical */ if(sym){ const c=Math.max(...B.map(b=>Math.max(b.L,b.R))); if(c<=even/2+.5) B.forEach(b=>{ b.L=b.R=c; }); } let x=0; const X=B.map(b=>{ const c=x+b.L; x+=b.L+b.R+GAP; return c; }), all=x-GAP, mid=(X[0]+X[X.length-1])/2, q=boxPart(s,full?W:Math.min(W,Math.max(least(s),Math.min(likes(s),2*Math.min(mid,all-mid)+80))),full,mh), L=Math.max(mid,q.L), R=Math.max(all-mid,q.R);
    if(L+R<=W+1) return {L,R,H:q.H+drop+Math.max(...B.map(b=>b.H)),draw(g,cx,y){ q.draw(g,cx,y); const y0=y+q.H, bus=y0+(drop>40?12:10), out=[]; B.forEach((b,i)=>{ const bx=cx-mid+X[i], first=s.to[i][1][0]; g.line(s.id,first.id,`M${f1(cx)} ${f1(y0)}V${f1(bus)}H${f1(bx)}V${f1(y0+drop-1)}`,bx,y0+drop); g.word(s,i,bx,bus+(drop-(bus-y0)-9)/2,"middle"); out.push(...b.draw(g,bx,y0+drop)); }); return out; }}; }
  /* too narrow: the branches go down the page, along a line on the left */
  const IN=30, OUT=more&&s.to.some((z,i)=>i<s.to.length-1&&!closed(z[1]))?14:0, q=boxPart(s,W,true,mh), B=s.to.map(z=>bodyPart(z[1],W-IN-OUT,true,o)), hw=s.to.map(z=>z[0]?(o.walk?50:30):14); return {L:W/2,R:W/2,H:q.H+B.reduce((t,b,i)=>t+hw[i]+b.H,0)+8*(B.length-1),draw(g,cx,y){ const l=cx-W/2, r=l+11; q.draw(g,cx,y); let yy=y+q.H; const out=[]; B.forEach((b,i)=>{ const t=yy+hw[i], m=t+b.heads[0][1]/2, last=i===B.length-1; g.line(s.id,s.to[i][1][0].id,`M${f1(r)} ${f1(y+q.H-6)}V${f1(m)}H${f1(l+IN-1)}`,l+IN,m,"r"); g.word(s,i,l+IN+2,yy+hw[i]/2+1,"start"); const e=b.draw(g,l+IN+b.L,t), low=t+b.H; out.push(...e.map(v=>last||v[3]?v:[v[0],v[1],v[2],`V${f1(low+7)}H${f1(cx+W/2-1)}`])); yy=low+8; }); return out; }}; };
/* a branch that ends in a final answer doesn't go on to the next step */
const closed=L=>{ const z=L[L.length-1]; return z.end||z.ask&&z.to.every(q=>closed(q[1])); };
const rows=H=>{ const o=[]; for(let i=0;;i++){ const a=H.map(h=>h[i]); if(a.some(x=>!x||x[0]!==a[0][0])) break; o.push(Math.max(...a.map(x=>x[1]))); if(a[0][0]) break; } return o; };
const bodyPart=(L,W,full,o,hs=[])=>{ const P=L.map((s,i)=>s.ask?askPart(s,W,full,o,hs[i],i<L.length-1):boxPart(s,W,full,hs[i])), gap=P.map((p,i)=>!i?0:L[i-1].ask?44:28); return {L:Math.max(...P.map(p=>p.L)),R:Math.max(...P.map(p=>p.R)),H:P.reduce((t,p,i)=>t+p.H+gap[i],0),heads:L.map((s,i)=>[!!s.ask,s.ask?(q=>q.H)(boxPart(s,W,full,hs[i])):P[i].box]),
  draw(g,x,y){ let out=[]; P.forEach((p,i)=>{ const top=y+gap[i]; if(i){ const bus=y+16, side=out.some(e=>e[3]), near=out.filter(e=>!e[3]), tx=side&&near.length===1?near[0][0]:x; out.forEach(([ex,ey,id,way])=>g.line(id,L[i].id,`M${f1(ex)} ${f1(ey)}`+(way?`${way}V${f1(bus)}H${f1(tx)}`:ex===tx?"":`V${f1(bus)}H${f1(tx)}`)+`V${f1(top-1)}`,tx,top)); } out=p.draw(g,x,top); y=top+p.H; }); return out; }}; };

/* the order in which the steps are met, when these branches are chosen */
const follow=(steps,picks)=>{ const st=[[steps,0]], path=[]; let n=0; while(st.length){ const q=st[st.length-1], s=q[0][q[1]]; if(!s){ st.pop(); continue; } q[1]++; path.push(s.id); if(s.end) return {path,done:true}; if(s.ask){ if(n>=picks.length) return {path,ask:s}; st.push([s.to[picks[n++]][1],0]); } } return {path,done:true}; };

/* boxes that belong together are the same width: the final answers, and the steps under one question. The widest one sets it */
const ends=L=>L.flatMap(s=>s.ask?s.to.flatMap(q=>ends(q[1])):s.end?[s]:[]), same=L=>{ const w=Math.max(0,...L.map(like)); L.forEach(s=>s._w=w); return w; };
const level=(steps,W)=>{ const go=L=>L.forEach(s=>{ if(!s.ask) return; const K=s.to.flatMap(q=>q[1]).filter(x=>!x.ask); same(K.filter(x=>!x.end)); same(K.filter(x=>x.end)); s.to.forEach(q=>go(q[1])); }); go(steps); const E=ends(steps), w=Math.max(0,...E.map(like)); if(E.length*(w+GAP)-GAP<=W) same(E); };

function draw(o,W){ level(o._s,W-6); const steps=o._s, now=o.walk?follow(steps,o.picks||[]):{path:o.path||[]}, P=now.path, lit=new Set(P), pairs=new Set(P.slice(1).map((b,i)=>P[i]+">"+b)), some=P.length>0, b=bodyPart(steps,W-6,false,o), lines=[], hot=[], boxes=[], top=[], ask=now.ask;
  const g={
    box(s,x,y,w,h,t,k){ const on=!some||lit.has(s.id), cur=ask&&ask.id===s.id, [soft,full]=TINT[s.c||""], solid=(s.end||s.first)&&on, fill=!on?"#fff":s.id===o.now?"#fff1d6":solid?full:s.ask?ASK:soft, ink=on?C.ink:C.gray, pk=pick(s); boxes.push(`<g${pk!=null?` data-pick="${pk}" role="button" tabindex="0" aria-label="${U.attr(said(s))}" style="cursor:pointer"`:""}><rect x="${f1(x-w/2)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${s.ask?18:7}" fill="${pk!=null?"#fff":fill}" stroke="${cur||some&&on?LIT:on?C.edge:pk!=null?"#40BAD2":"#9aa7ad"}" stroke-width="${cur||s.id===o.now?4:some&&on?3:pk!=null?2.5:1.5}"/>${text(k,x,y+h/2,t,{c:pk!=null?"#0e5f72":ink})}</g>`); },
    line(a,c,d,x,y,side){ const on=pairs.has(a+">"+c), col=on?LIT:some?"#9aa7ad":C.edge; (on?hot:lines).push(`<path d="${d}" fill="none" stroke="${col}" stroke-width="${on?3.5:1.75}" stroke-linejoin="round"/><path d="${side?`M${f1(x)} ${f1(y)}l-9 -5.5v11z`:`M${f1(x)} ${f1(y)}l-5.5 -9h11z`}" fill="${col}"/>`); },
    word(s,i,x,y,a){ const t=s.to[i][0]; if(!t) return; const on=pairs.has(s.id+">"+s.to[i][1][0].id), w=wide("name",t), live=ask&&ask.id===s.id; if(live){ const bw=Math.max(56,w+24), cx=a==="start"?x+bw/2:x; top.push(`<g data-pick="${i}" role="button" tabindex="0" aria-label="${U.attr(t)}" style="cursor:pointer"><rect x="${f1(cx-bw/2-4)}" y="${f1(y-21)}" width="${f1(bw+8)}" height="42" fill="transparent"/><rect class="fl-b" x="${f1(cx-bw/2)}" y="${f1(y-16)}" width="${f1(bw)}" height="32" rx="8" fill="#fff" stroke="#40BAD2" stroke-width="2.5"/>${text("name",cx,y,t,{c:"#0e5f72"})}</g>`); return; }
      const cx=a==="start"?x+w/2:x; top.push(`<rect x="${f1(cx-w/2-4)}" y="${f1(y-10)}" width="${f1(w+8)}" height="20" fill="#fff"/>`+text("name",cx,y,t,{c:some&&!on?C.gray:C.ink})); }};
  g.note=(x,y,t)=>top.push(text("note",x,y,t));
  const pick=s=>{ if(!ask) return null; const i=ask.to.findIndex(q=>!q[0]&&q[1][0].id===s.id); return i<0?null:i; };
  const w=b.L+b.R+6; b.draw(g,b.L+3,3); const H=b.H+6;
  return `<svg viewBox="0 0 ${f1(w)} ${f1(H)}" width="${f1(w)}" height="${f1(H)}" style="display:block;max-width:100%;height:auto;margin:0 auto" role="${o.walk?"group":"img"}" aria-label="${U.attr(o.aria||"Flowchart")}">${lines.join("")}${hot.join("")}${boxes.join("")}${top.join("")}</svg>`; }
F.svg=(o,W)=>draw({...o,_s:tidy(o.steps,"n",true)},W||o.W||760);

/* ---------- on a page ---------- */
const CSS=`[data-flow] [data-pick]:focus{outline:none}[data-flow] [data-pick]:hover rect:last-of-type,[data-flow] [data-pick]:focus-visible rect:last-of-type{stroke:#E07B00;stroke-width:4}.fl-side{position:sticky;top:70px;background:#fff;border:1px solid var(--line,#cfdde1);border-radius:12px;padding:12px;min-width:0}@media(max-width:860px){.fl-side{position:static}}`;
const seen=new Map(), RO=window.ResizeObserver?new ResizeObserver(es=>es.forEach(e=>{ const m=seen.get(e.target); if(m&&Math.abs(e.contentRect.width-m.w)>1) m.paint(); })):null;
F.mount=(el,opt)=>{ if(!document.getElementById("fl-css")){ const t=document.createElement("style"); t.id="fl-css"; t.textContent=CSS; document.head.append(t); }
  const old=seen.get(el); if(old) return old.api.set({picks:[],path:undefined,now:undefined,walk:undefined,...opt});
  let o={picks:[],...opt}; o._s=tidy(o.steps,"n",true); const m={w:0,paint(){ const cs=getComputedStyle(el); m.w=el.clientWidth-(parseFloat(cs.paddingLeft)||0)-(parseFloat(cs.paddingRight)||0); const W=Math.min(o.W||760,m.w||760); if(W<160) return; const f=el.contains(document.activeElement); el.innerHTML=draw(o,W); if(f){ const n=el.querySelector("[data-pick]"); if(n) n.focus({preventScroll:true}); else { el.tabIndex=-1; el.focus({preventScroll:true}); } } }};
  const api=m.api={ get now(){ const f=follow(o._s,o.picks); return {ask:f.ask&&f.ask.id,path:f.path,done:!!f.done}; },
    pick(i){ const f=follow(o._s,o.picks); if(!f.ask||!f.ask.to[i]) return false; const a=f.ask, t=a.to[i][0]||said(a.to[i][1][0]); if(o.walk&&o.walk.check&&o.walk.check(a.id,i,t)!==true) return false; o.picks=[...o.picks,i]; m.paint(); const d=!!follow(o._s,o.picks).done; if(o.walk&&o.walk.on) o.walk.on(a.id,i,t,d); return true; },
    undo(){ o.picks=o.picks.slice(0,-1); m.paint(); return api; }, reset(){ o.picks=[]; m.paint(); return api; },
    set(ch){ o={...o,...ch}; o._s=tidy(o.steps,"n",true); m.paint(); return api; } };
  el.addEventListener("click",e=>{ const t=e.target.closest("[data-pick]"); if(t) api.pick(+t.dataset.pick); });
  el.addEventListener("keydown",e=>{ const t=e.target.closest("[data-pick]"); if(t&&(e.key==="Enter"||e.key===" ")){ e.preventDefault(); api.pick(+t.dataset.pick); } });
  el.dataset.flow="1"; seen.set(el,m); if(RO) RO.observe(el); m.paint(); if(document.fonts&&document.fonts.status!=="loaded") document.fonts.ready.then(m.paint); return api; };
})();
