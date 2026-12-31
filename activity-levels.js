/* activity-levels.js: AS.LV, one activity with levels. Load after site.js, with activity-levels.css.
   LV.shell(host, [[name, make(pane, api)], ...])   the level buttons. A level is made the first time it opens, and its work stays. api.go(i) opens a level
   LV.rounds(pane, {how, n, draw(i, R)})            numbered questions. R = {g, stage, i, msg(html, kind), win(html), miss([hint1, hint2], help), next}
     Each question keeps its work, and Next appears when it is right
   LV.hold(button, fn, ms)                          a button that repeats while it is held down
   LV.val(input, units)                             the number in a box, or null. NaN when it has a unit that is not in the list
   LV.near(a, b, part)                              a is within part of b, such as .01 for 1%
   LV.predict(host, {...})                          students predict before a simulation opens, and then explain what they saw
     ask: [{q, opts:[[words or picture, id]]}]      the predictions. The simulation in the host opens when every one is chosen
     test   what to do with the simulation          ready() true when there is enough evidence, or a message about what is missing
     hide   a selector for parts of the simulation that would give the answer away
     then: [{q, opts:[[words, ok, hint]], pick:n, good, about, is}]   questions after the test. pick is how many answers to choose. about and is compare the answer with a prediction
   LV.tools(root, {from, to, can(k,d), on(k,d), every, grab(k,dx,dy,end), ghost})   things that students drag onto other things
     from, to  selectors. The value of data-k names the thing, and the value of data-d names the place
     on(k, d)  the thing was let go over the place. every(k) = milliseconds: it repeats for as long as the thing is held over the place
     grab      a thing that moves in its own way, such as a flask that is swirled. It returns true when it takes the drag
     A click works too: with one place it goes there, and with more places the student clicks the place next. Enter does the same as a click
   LV.tool(k, picture, words)                       the card of a thing that can be dragged
   LV.cards(R, {boxes, cards, label, btn, check(P, D)})   cards into boxes. boxes = a selector for elements with data-s, cards = [{id, html}], P = {box: card}
   LV.note(box, R)                                  a say(html, kind) for a lab bench. Put LV.noteBox in the HTML of the box, between the picture and the tools
   LV.redraw(host, fix)                             runs fix(host) now, and again each time something in the host is drawn
   LV.sf(x, n)                                      x with n significant figures, never in e-notation */
(function(){ "use strict"; const A=window.AS; if(!A||A.LV) return;
const el=(t,c,h)=>{ const e=document.createElement(t); if(c) e.className=c; if(h!=null) e.innerHTML=h; return e; };
const shell=(host,L)=>{ const bar=el("div","lv-bar"), panes=L.map(()=>el("div","lv-p")), made=[]; let at=-1; bar.style.setProperty("--n",L.length); bar.setAttribute("role","group"); bar.setAttribute("aria-label","Level");
  const btns=L.map(([n],i)=>{ const b=el("button","",`<small>Level ${i+1}</small>${n}`); b.type="button"; b.onclick=()=>go(i); bar.append(b); return b; }); host.innerHTML=""; host.append(bar,...panes);
  const api={go};
  function go(i,look){ if(i===at||!L[i]) return; at=i; btns.forEach((b,k)=>b.setAttribute("aria-pressed",String(k===i))); panes.forEach((p,k)=>{ p.hidden=k!==i; }); if(!made[i]){ made[i]=1; L[i][1](panes[i],api); } dispatchEvent(new Event("resize")); if(look) bar.scrollIntoView({behavior:"smooth",block:"center"}); }
  go(0); return api; };
const rounds=(pane,o)=>{ const g=A.Game(pane,{how:o.how,score:false}), nav=el("div","lv-nav"), boxes=[], state=[]; let at=-1;
  const B=[...Array(o.n)].map((_,i)=>{ const b=el("button","",String(i+1)); b.type="button"; b.setAttribute("aria-label","Question "+(i+1)); b.onclick=()=>show(i); nav.append(b); return b; }); if(o.n>1) g.stage.append(nav);
  const say=i=>{ const s=state[i]; g.msg(s.m||"",s.k||""); };
  function show(i){ at=i; B.forEach((b,k)=>{ b.classList.toggle("on",k===i); b.setAttribute("aria-current",String(k===i)); }); boxes.forEach((b,k)=>{ if(b) b.hidden=k!==i; });
    if(!boxes[i]){ const box=boxes[i]=el("div"), foot=el("div","lv-foot"), st=el("div"); box.append(st,foot); g.stage.append(box); state[i]={tries:0}; const s=state[i];
      const R={g,stage:st,i,get tries(){ return s.tries; },get done(){ return !!s.ok; },
        msg(m,k=""){ s.m=m; s.k=k; if(at===i) say(i); },
        win(m){ s.ok=true; B[i].classList.add("done"); foot.querySelectorAll(".lv-help").forEach(x=>x.remove()); R.msg("Correct. "+m,"good"); if(!foot.querySelector(".lv-next")){ const last=i===o.n-1, r=el("div","lv-row"), b=el("button","btn lv-next",last?(o.after?o.after[0]:"Try the first one again"):"Next"); b.type="button"; b.onclick=()=>{ if(!last){ show(i+1); nav.scrollIntoView({behavior:"smooth",block:"nearest"}); } else if(o.after) o.after[1](); }; if(!last||o.after){ r.append(b); foot.append(r); } } },
        miss(H,help){ H=[].concat(H); s.tries++; R.msg("Not quite. "+H[Math.min(s.tries,H.length)-1],"bad"); if(s.tries>=3&&help&&!foot.querySelector(".lv-help")) foot.prepend(el("div","lv-help",help)); },
        reset(){ s.tries=0; foot.querySelectorAll(".lv-help").forEach(x=>x.remove()); } };
      o.draw(i,R); }
    say(i); }
  show(0); return {show,g}; };
const hold=(b,fn,ms=130)=>{ let t=0,d=0; const off=()=>{ clearTimeout(d); clearInterval(t); t=0; }; b.classList.add("lv-hold"); b.addEventListener("pointerdown",e=>{ if(b.disabled||e.button>0) return; off(); d=setTimeout(()=>{ b._held=true; t=setInterval(()=>{ if(b.disabled||!b.isConnected) return off(); fn(); },ms); },350); }); ["pointerup","pointerleave","pointercancel","blur"].forEach(k=>b.addEventListener(k,off)); b.addEventListener("contextmenu",e=>e.preventDefault());
  b.addEventListener("click",()=>{ if(b._held){ b._held=false; return; } fn(); }); };
/* units: the ones that are right after this box, such as ["g","grams"]. A number with another unit gives NaN, so that 30 kg is not read as 30 g */
const val=(i,units)=>{ const t=String(i.value||"").trim(), n=x=>{ const p=A.parseTyped(x.replace(/,(?=\d{3}(?:\D|$))/g,"")); return p&&isFinite(p.v)?p.v:null; }, a=n(t); if(a!=null) return a; const m=/^(.*?\d\.?)\s*((?![eE]\s*[-−+]?\d)(?:%|[A-Za-zµμ°][^×^]*))$/.exec(t); if(!m||/\s[\d.]/.test(m[2])) return null; const v=n(m[1]); return v!=null&&units&&!units.some(u=>m[2].trim().split(/\s/)[0].toLowerCase()===u.toLowerCase()&&(u.length>2||m[2].trim().split(/\s/)[0]===u||u==="g"))?NaN:v; };
const near=(a,b,p=.02)=>a!=null&&Math.abs(a-b)<=Math.abs(b)*p+1e-12;
const sf=(x,n=3)=>{ if(!x) return "0"; const d=Math.max(0,n-1-Math.floor(Math.log10(Math.abs(+x.toPrecision(n))))); const t=(+x.toPrecision(n)).toFixed(d); return d===0&&/0$/.test(t)&&t.replace(/^0+/,"").length===n&&n>1?t+".":t; };
const fr=(a,b)=>`<span class="lv-fr"><span>${a}</span><span>${b}</span></span>`;
const predict=(host,o)=>{ const sim=el("div","lv-sim"), top=el("div","lv-pred"), foot=el("div","lv-pred"); while(host.firstChild) sim.append(host.firstChild); host.append(top,sim,foot); if(o.hide) sim.querySelectorAll(o.hide).forEach(x=>{ x.style.display="none"; }); sim.hidden=true;
  const got=[], strip=h=>{ const d=el("div","",h); return d.textContent.trim(); };
  const start=()=>{ sim.hidden=false; if(!top.querySelector(".lv-test")) top.append(el("p","lv-test",o.test)); dispatchEvent(new Event("resize")); if(foot.childElementCount) return; next(0); };
  o.ask.forEach((a,i)=>{ const b=el("div","lv-pq",`<p class="g-ask">${a.q}</p>`), row=el("div","lv-row"); a.opts.forEach(([t,id])=>{ const x=el("button","lv-opt"+(/<svg/.test(t)?" pic":""),t); x.type="button"; x.setAttribute("aria-pressed","false"); x.onclick=()=>{ if(!sim.hidden) return; got[i]=[id,strip(a.name?a.name[id]:t)]; row.querySelectorAll("button").forEach(y=>y.setAttribute("aria-pressed",String(y===x))); if(o.ask.every((_,k)=>got[k])){ top.querySelectorAll("button").forEach(y=>{ y.disabled=true; }); start(); } }; row.append(x); }); b.append(row); top.append(b); });
  function next(i){ const q=(o.then||[])[i]; if(!q) return; const b=el("div","lv-pq",`<p class="g-ask">${q.q}</p>`), row=el("div","lv-row lv-col"), m=el("div","status g-msg fbk-bar"); m.setAttribute("role","status"); m.hidden=true; const n=q.pick||1, on=new Set(); let done=false;
    const say=(t,k)=>{ m.hidden=false; m.className="status g-msg fbk-bar "+k; m.innerHTML=t; };
    const grade=(S,X)=>{ if(done) return; const r=o.ready?o.ready():true; if(r!==true) return say("Not yet. "+r,"ask"); const bad=S.find(k=>!q.opts[k][1]); if(bad!=null){ X[bad].classList.add("bad"); return say("Not quite. "+(q.opts[bad][2]||q.hint||"Look at your results again."),"bad"); } done=true; [...row.querySelectorAll(".lv-opt")].forEach(x=>{ x.disabled=true; }); S.forEach(k=>X[k].classList.add("good")); const p=q.about!=null&&got[q.about]; say("Correct. "+(q.good||"")+(p?(p[0]===q.is?" Your prediction matches the results.":` You predicted “${p[1]}”, so the results are different from your prediction.`):""),"good"); next(i+1); };
    const X=q.opts.map(([t],k)=>{ const x=el("button","lv-opt",t); x.type="button"; x.setAttribute("aria-pressed","false"); x.onclick=()=>{ if(done) return; x.classList.remove("bad"); if(n===1){ X.forEach(y=>y.classList.remove("bad")); return grade([k],X); } on.has(k)?on.delete(k):on.add(k); x.setAttribute("aria-pressed",String(on.has(k))); }; row.append(x); return x; }); b.append(row);
    if(n>1){ const r=el("div","lv-row"), c=el("button","btn","Check"); c.type="button"; c.onclick=()=>{ if(done) return; if(on.size!==n) return say(`Not yet. Choose ${n===2?"two":n} answers.`,"ask"); grade([...on],X); }; r.append(c); b.append(r); }
    b.append(m); foot.append(b); if(i) b.scrollIntoView({behavior:"smooth",block:"nearest"}); }
  return {sim,top,foot,get got(){ return got; }}; };
/* ---------- things to drag ---------- */
const tools=(root,o)=>{ let armed=null, busy=false; const from=o.from||"[data-k]", to=o.to||"[data-d]", can=o.can||(()=>true), every=k=>o.every?o.every(k):0, vis=e=>e.getClientRects().length>0;
  const places=k=>[...root.querySelectorAll(to)].filter(e=>vis(e)&&can(k,e.dataset.d)), off=e=>e.getAttribute("aria-disabled")==="true";
  const arm=k=>{ armed=k; root.querySelectorAll(from).forEach(e=>e.classList.toggle("lv-armed",k!=null&&e.dataset.k===k)); root.querySelectorAll(to).forEach(e=>e.classList.toggle("lv-can",k!=null&&can(k,e.dataset.d))); };
  const tap=(k,e)=>{ if(off(e)) return o.no&&o.no(k); if(o.grab&&o.grab(k,0,0,"tap")) return; const P=places(k), D=new Set(P.map(x=>x.dataset.d)); if(D.size===1){ arm(null); return o.on(k,[...D][0]); } arm(armed===k?null:k); };
  root.addEventListener("pointerdown",ev=>{ if(busy||ev.button>0) return; const e=ev.target.closest(from); if(!e||!root.contains(e)) return; const k=e.dataset.k; if(armed!=null&&armed!==k&&e.closest(to)) return; if(!off(e)) ev.preventDefault(); const x0=ev.clientX, y0=ev.clientY, hold=e.closest(to); let moved=false, g=null, hot=null, t=0, w=0, own=false; busy=true;
    const stop=()=>{ clearInterval(t); t=0; }, at=(x,y)=>{ const h=document.elementFromPoint(x,y), d=h&&h.closest(to); return d&&root.contains(d)&&can(k,d.dataset.d)&&d!==hold?d:null; }, light=d=>root.querySelectorAll(to).forEach(x=>x.classList.toggle("lv-over",d!=null&&x.dataset.d===d));
    /* pressing without moving also repeats, when there is only one place */
    if(every(k)&&!off(e)) w=setTimeout(()=>{ const D=new Set(places(k).map(x=>x.dataset.d)); if(!moved&&D.size===1){ own=true; const d=[...D][0]; o.on(k,d); t=setInterval(()=>o.on(k,d),every(k)); } },380);
    const mv=m=>{ if(!moved&&Math.hypot(m.clientX-x0,m.clientY-y0)>5){ if(off(e)) return; moved=true; clearTimeout(w); if(!own&&o.grab&&o.grab(k,m.clientX-x0,m.clientY-y0,"start")) own=true; else if(!own){ arm(null); g=el("div","lv-ghost",o.ghost?o.ghost(k,e):(e.querySelector("svg")||e).outerHTML); document.body.append(g); e.classList.add("lv-away"); root.querySelectorAll(to).forEach(x=>x.classList.toggle("lv-can",can(k,x.dataset.d)&&x!==hold)); } }
      if(!moved) return; m.preventDefault&&m.cancelable&&m.preventDefault(); if(own){ if(o.grab&&!t) o.grab(k,m.clientX-x0,m.clientY-y0,"move"); return; } g.style.left=m.clientX+"px"; g.style.top=m.clientY+"px"; const d=at(m.clientX,m.clientY), n=d?d.dataset.d:null; if(n!==hot){ stop(); hot=n; light(hot); if(hot!=null&&every(k)){ const h=hot; o.on(k,h); t=setInterval(()=>o.on(k,h),every(k)); } } };
    const up=u=>{ clearTimeout(w); stop(); busy=false; document.removeEventListener("pointermove",mv); ["pointerup","pointercancel"].forEach(q=>document.removeEventListener(q,up)); if(g) g.remove(); root.querySelectorAll(".lv-away").forEach(x=>x.classList.remove("lv-away")); light(null); root.querySelectorAll(".lv-can").forEach(x=>x.classList.remove("lv-can")); if(u.type==="pointercancel"){ if(own&&o.grab) o.grab(k,0,0,"end"); return; } if(!moved){ if(!own) tap(k,e); return; } if(own){ if(o.grab) o.grab(k,u.clientX-x0,u.clientY-y0,"end"); return; } if(hot!=null&&!every(k)) o.on(k,hot); else if(hot==null&&o.miss) o.miss(k); };
    document.addEventListener("pointermove",mv,{passive:false}); ["pointerup","pointercancel"].forEach(q=>document.addEventListener(q,up)); });
  root.addEventListener("click",ev=>{ if(armed==null) return; const d=ev.target.closest(to); if(!d||!can(armed,d.dataset.d)||d.dataset.k===armed) return; const k=armed; arm(null); o.on(k,d.dataset.d); });
  root.addEventListener("keydown",ev=>{ if(ev.key!=="Enter"&&ev.key!==" ") return; const d=ev.target.closest(to), e=ev.target.closest(from); if(armed!=null&&d&&can(armed,d.dataset.d)&&d.dataset.k!==armed){ ev.preventDefault(); const k=armed; arm(null); return o.on(k,d.dataset.d); } if(e){ ev.preventDefault(); tap(e.dataset.k,e); } });
  return {arm}; };
const tool=(k,pic,words,x="")=>`<div class="lv-tool" data-k="${k}" role="button" tabindex="0" ${x}>${pic}<span>${words}</span></div>`;
/* cards into boxes, with one Check button. check gets the card in each box */
const cards=(R,o)=>{ const st=o.root||R.stage, pool=el("div","lv-row lv-pool"), row=el("div","lv-row"), b=el("button","btn",o.btn||"Check"), S=[...st.querySelectorAll(o.boxes||"[data-s]")]; b.type="button"; row.append(b); (o.into||st).append(pool,row); let gone=false;
  const D=A.TextDrag({root:st,pool,poolLabel:o.label||"Cards:",targets:S.map(e=>({el:e,id:(o.pre||"s")+e.dataset.s})),sources:[],extras:(o.sorted?o.cards:A.shuffle(o.cards)).map(c=>({id:c.id,html:c.html})),onChange:()=>{ S.forEach(x=>x.classList.remove("bad","good")); o.change&&o.change(read()); }});
  const read=()=>{ const P=D.placement(), M={}; Object.keys(P).forEach(c=>{ if(P[c]) M[P[c].slice((o.pre||"s").length)]=c; }); return M; };
  b.onclick=()=>{ if(gone) return; const P=read(); if(!o.some&&S.some(e=>!P[e.dataset.s])) return R.msg("Not yet. "+(o.empty||"Put a card in every box."),"ask"); const ok=o.check(P); if(ok===true){ gone=true; D.lock(); b.remove(); pool.hidden=true; } else if(ok) S.forEach(e=>{ if(ok[e.dataset.s]!=null) e.classList.toggle("bad",!ok[e.dataset.s]); }); };
  return {D,read,button:b,pool,lock(){ gone=true; D.lock(); b.remove(); pool.hidden=true; }}; };
/* a drawing made by another file is adjusted each time it is drawn again. phone() is true on a narrow screen */
const phone=()=>matchMedia("(max-width:560px)").matches;
const redraw=(host,fix)=>{ let ob; const run=()=>{ ob.disconnect(); fix(host); ob.observe(host,{childList:true,subtree:true}); }; ob=new MutationObserver(run); run(); };
/* a message right under the picture, so that the bar at the bottom of a phone never covers the tools */
const noteBox='<div class="status g-msg fbk-bar lv-note" role="status" hidden></div>';
const note=(box,R)=>(t,k)=>{ const n=box.querySelector(".lv-note"); R.msg(""); n.hidden=!t; n.className="status g-msg fbk-bar lv-note "+(k||""); n.innerHTML=t||""; };
A.LV={noteBox,note,phone,tools,tool,cards,redraw,shell,rounds,hold,val,near,sf,fr,el,predict}; })();
