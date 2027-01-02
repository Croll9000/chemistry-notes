/* What the newer builders share: one way to write a question, the numbered questions, the three levels, checking, the correct answer after 3 tries, and a board with a tray.
   Load lewis-builder.css, then this file, then the builders that the page uses.

   Every question is {type, ask, level, src, ...}. The type picks the builder, so one list can mix them:
     ions (ion-builder.js)   sort, rank (sort-builder.js)   model (model-builder.js)
     lewis (lewis-builder.js)   particles (particle-builder.js)   and every type of answer-builders.js, such as reaction or bohr
   In ask, {CaCl2} is written as a formula. ask3 replaces ask on Hard.

   AS.SHELL.quiz(host, questions, {key, levels, level, free, onCheck})   questions with checking. levels:false hides the level buttons. free: a question for a board without checking against an answer
   AS.SHELL.pad(host, {q, state, level, onChange, onEnter})   one board. Returns {get, set, say}
   AS.SHELL.grade(q, state, level)   {ok, msg, bad, look, wait, almost}. wait and almost do not use up a try, and look is added from the second try on
   AS.SHELL.build(q, level)   one correct answer      AS.SHELL.figure(state, q, level)   its picture
   AS.SHELL.add(type, {pad, grade, build, figure, sig})   adds a builder */
(function(){
"use strict";
const AS=window.AS=window.AS||{}; if(AS.SHELL) return;
const X=AS.SHELL={}, TYPES={}, LEVELS=X.LEVELS=["Easy","Medium","Hard"], clone=X.clone=o=>JSON.parse(JSON.stringify(o)), cap=X.cap=s=>s[0].toUpperCase()+s.slice(1);
X.fm=f=>{ const m=/^(.*?)(?:\^(\d*[+-])|([+-]))?$/.exec(f), q=m[2]||m[3]; return `<span class="bs-f">${m[1].replace(/(?<![\d ]|^)\d+/g,"<sub>$&</sub>").replace(/->/g,"→")}${q?`<sup>${q.replace("-","−")}</sup>`:""}</span>`; };
X.rich=s=>String(s==null?"":s).replace(/\{([^}]+)\}/g,(_,f)=>X.fm(f));
X.text=s=>String(s).replace(/<[^>]+>/g,"").replace(/[{}^]/g,"");

/* ---------- words that students type ---------- */
const tidy=X.tidy=s=>String(s||"").toLowerCase().replace(/[‐-―−]/g,"-").replace(/[.,;:!?]/g,"").replace(/\s+/g," ").trim();
const dist=X.dist=(a,b)=>{ const p=Array.from({length:b.length+1},(_,j)=>j); for(let i=1;i<=a.length;i++){ let l=i-1; p[0]=i; for(let j=1;j<=b.length;j++){ const x=Math.min(p[j]+1,p[j-1]+1,l+(a[i-1]===b[j-1]?0:1)); l=p[j]; p[j]=x; } } return p[b.length]; };
/* 2 = the same words, 1 = a spelling mistake, 0 = different. An s at the end does not matter */
X.said=(v,list)=>{ const one=s=>tidy(s).replace(/^(an?|the) /,"").split(" ").map(w=>w.length>3?w.replace(/(?<!s)s$/,""):w).join(" "), t=one(v); let r=0; if(!t) return 0; [].concat(list).forEach(x=>{ const w=one(x); if(w===t) r=2; else if(r<1&&w.length>4&&dist(w,t)<=(w.length>8?2:1)&&(w.slice(0,3)===t.slice(0,3)||w.slice(-4)===t.slice(-4))&&!/^(non|un|in|en|ex)/.test(w.length>t.length?w.replace(t,""):t.replace(w,""))) r=1; }); return r; };

/* ---------- styles that lewis-builder.css does not have ---------- */
const CSS=`.bs-f{white-space:nowrap}.bs-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px 16px}.bs-top .ldb-nav{flex:1 1 420px}.bs-lv{display:inline-flex;gap:2px;padding:2px;border:1.5px solid var(--line);border-radius:10px;background:#fff}.bs-lv button{height:32px;padding:0 14px;border:2px solid transparent;border-radius:7px;background:transparent;color:var(--ink);font-weight:600}.bs-lv button:hover{background:#e7f6f9}.bs-lv button[aria-pressed=true]{background:#cdeaf3;border-color:#0e5f72}
.ldb-q small{display:block;margin-top:6px;font-size:14px;font-weight:400;color:#5f6b72}.ldb-q small a{color:#0e5f72}.ldb-bar.ask{background:#fff4d6;color:#8a4b00;font-weight:600}
.ldb .bs-ans{display:flex;flex-wrap:wrap;justify-content:center;gap:10px 26px;padding:12px;border-top:1.5px solid var(--line)}.ldb .bs-ans[hidden]{display:none}.ldb .bs-ans label{display:flex;align-items:center;gap:10px;margin:0;font:600 16px/1.3 "InterSupSub","Inter",Arial,sans-serif;color:var(--ink);min-width:0}
.ldb input.bs-in{height:44px;width:170px;min-width:0;margin:0;padding:0 10px;border:2px solid #7d8a92;border-radius:8px;background:#fff;color:var(--ink);text-align:center;font:600 20px/1.2 "InterSupSub","Inter",Arial,sans-serif;box-shadow:none}.ldb input.bs-in.long{width:270px;font-size:18px;font-weight:500}.ldb input.bs-in:focus{outline:3px solid #a9dfea;outline-offset:0;border-color:#0b4c5b}.ldb input.bs-in.no{border-color:#c40000;background:#fde8e8}.ldb input.bs-in:disabled{opacity:1;background:#f5fafb}
.ldb-board>.bs-stage~.ldb-bar{flex:none}.bs-stage{flex:1 0 auto;grid-template-columns:minmax(0,1fr);display:grid;align-content:center;min-height:300px;padding:18px;min-width:0;color:var(--ink)}.ldb-main.solo{grid-template-columns:minmax(0,1fr)}.ldb-board>.bs-stage+.ldb-bar{flex:none}
.bs-fig{display:grid;justify-items:center;gap:6px;color:var(--ink);font-size:18px;font-weight:600;min-width:0;width:100%}.bs-fig p{margin:0}.bs-fig svg{max-width:100%;height:auto}
.bs-ghost{position:fixed;z-index:9999;pointer-events:none;transform:translate(-50%,-50%) rotate(-1.5deg);filter:drop-shadow(0 7px 10px rgba(0,0,0,.24))}
@media (max-width:600px){.ldb .bs-ans{padding:10px}.ldb .bs-ans label{width:100%;justify-content:center}.ldb .bs-ans input.bs-in{flex:1;width:auto;max-width:280px}.bs-stage{padding:12px 8px}.bs-top .ldb-nav{flex-basis:100%;flex-wrap:wrap}.bs-top .ldb-nav button{flex:0 0 38px;height:38px}.bs-top .ldb-nav .free{flex:0 0 auto;margin-left:auto;padding:0 14px}.bs-top .ldb-nav .free span{display:inline}}`;
X.css=(id,css)=>{ if(document.getElementById(id)) return; const s=document.createElement("style"); s.id=id; s.textContent=css; document.head.appendChild(s); };
const styles=X.styles=()=>X.css("bs-css",CSS);
/* drawing-ok: small icons for the buttons */
const IC=X.IC={undo:'<path d="M8 5 4 9l4 4"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',redo:'<path d="m16 5 4 4-4 4"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',bin:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',box:'<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M11 4h2M11 20h2M4 11v2M20 11v2"/>',save:'<path d="M12 3v12M7 10l5 5 5-5M4 17v3h16v-3"/>',move:'<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',plus:'<path d="M12 5v14M5 12h14"/>'};
X.icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`; X.ib=(k,l,h)=>`<button type="button" data-tok class="ldb-ib" data-act="${k}" aria-label="${l}" title="${l}">${h||X.icon(k)}</button>`;
const tone=(c,t)=>c==="ask"?c:AS.FB&&AS.FB.tone?AS.FB.tone(c,t):c;

/* ---------- a board made of parts of the page: a tray (optional), a stage, and the bar with undo, redo and clear ----------
   o: {tray, stage (html), after (html), state, empty(), draw(S, frame), help(S), onChange}. Returns {$, get, set, say, edit, render, S()} */
X.frame=function(host,o){ styles(); let S=clone(o.state||o.empty()), past=[], next=[], note=null, bad=[];
  host.innerHTML=`<div class="ldb-main${o.tray==null?" solo":""}">${o.tray==null?"":`<div class="ldb-tray">${o.tray}</div>`}<div class="ldb-board"><div class="bs-stage">${o.stage||""}</div>${o.after||""}<div class="ldb-bar"><div class="ldb-foot" role="status" aria-live="polite"></div><div class="ldb-tools">${X.ib("undo","Undo")}${X.ib("redo","Redo")}${X.ib("bin","Start over")}</div></div></div></div>`;
  const $=s=>host.querySelector(s), foot=$(".ldb-foot"), T=[...$(".ldb-tools").children], same=(a,b)=>JSON.stringify(a)===JSON.stringify(b), fire=()=>o.onChange&&o.onChange(clone(S));
  const quiet=()=>{ note=null; bad=[]; };
  function render(){ o.draw(S,fr); const t=note?note.t:o.help(S); foot.parentNode.className="ldb-bar"+(note?" "+tone(note.c,note.t):""); if(foot.innerHTML!==t) foot.innerHTML=t; T[0].disabled=!past.length; T[1].disabled=!next.length; T[2].disabled=same(S,o.empty()); }
  /* typed words are saved without redrawing, and undo goes back to before the typing started */
  let typed=null; const fr={$,host,S:()=>S,bad:()=>bad,get:()=>clone(S),render,edit(f){ const b=clone(S); f(S); typed=null; if(!same(b,S)){ past.push(b); if(past.length>120) past.shift(); next=[]; quiet(); render(); fire(); } else render(); },
    type(el,f){ if(typed!==el){ past.push(clone(S)); next=[]; typed=el; } f(S); const had=note; quiet(); if(had){ foot.parentNode.className="ldb-bar"; foot.innerHTML=o.help(S); el.classList.remove("no"); } T[0].disabled=false; T[1].disabled=true; T[2].disabled=same(S,o.empty()); fire(); },
    set(s){ S=clone(s||o.empty()); past=[]; next=[]; typed=null; quiet(); render(); }, /* after Check, undo cannot go back to before it */ forget(){ past=[]; next=[]; }, say(c,t,b){ note={c,t}; bad=b||[]; typed=null; render(); }, quiet };
  $(".ldb-tools").addEventListener("click",e=>{ const b=e.target.closest("[data-act]"); if(!b) return; const k=b.dataset.act; if(k==="bin"){ fr.edit(()=>{ S=o.empty(); }); return; } const [a,c]=k==="undo"?[past,next]:[next,past]; if(!a.length) return; c.push(clone(S)); S=a.pop(); typed=null; quiet(); render(); fire(); });
  return fr; };
/* drag something with a mouse, a finger or a pen. o: {ghost: html, move(x, y, element under it), drop(x, y, element or null), click(), end()} */
X.drag=function(e,o){ if(e.button) return; const x0=e.clientX, y0=e.clientY, id=e.pointerId; let g=null; const under=(x,y)=>document.elementFromPoint(x,y);
  const move=v=>{ if(v.pointerId!==id) return; if(!g&&Math.hypot(v.clientX-x0,v.clientY-y0)<6) return; if(!g){ g=document.createElement("div"); g.className="ldb bs-ghost"; g.innerHTML=o.ghost; document.body.appendChild(g); if(o.start) o.start(); } g.style.left=v.clientX+"px"; g.style.top=v.clientY+"px"; if(o.move) o.move(v.clientX,v.clientY,under(v.clientX,v.clientY));
      /* near the top or bottom of the window, the page scrolls */ if(v.clientY<50) scrollBy(0,-12); else if(v.clientY>innerHeight-50) scrollBy(0,12); };
  const done=()=>{ removeEventListener("pointermove",move); removeEventListener("pointerup",up); removeEventListener("pointercancel",stop); if(g) g.remove(); if(o.end) o.end(); }, up=v=>{ if(v.pointerId!==id) return; const was=g; done(); if(was) o.drop(v.clientX,v.clientY,under(v.clientX,v.clientY)); else if(o.click) o.click(v); }, stop=v=>{ if(v.pointerId===id) done(); };
  addEventListener("pointermove",move); addEventListener("pointerup",up); addEventListener("pointercancel",stop); };

/* ---------- the types of questions ---------- */
X.add=(t,E)=>{ TYPES[t]=E; };
const E=X.engine=q=>{ const t=q.type||"ions"; if(TYPES[t]) return TYPES[t]; if(t==="lewis"&&AS.DOT) return TYPES.lewis={level:false,css:"ldb",pad:(h,o)=>AS.DOT.pad(h,{state:o.state,onChange:o.onChange}),grade:(q,S)=>S&&S.atoms&&S.atoms.length?AS.DOT.check(S,q):{wait:1,msg:"Draw your answer on the board first."},build:q=>q.model?q.model():AS.DOT.build(q.want,q.at,q.delta),figure:S=>AS.DOT.figure(S,{w:560}),sig:S=>AS.DOT.sig(S)};
  if(t==="particles"&&AS.PBOX) return TYPES.particles={level:false,pad:(h,o)=>AS.PBOX.pad(h,{q:o.q,state:o.state,onChange:o.onChange}),grade:(q,S)=>AS.PBOX.grade(q,S||AS.PBOX.startOf(q)),build:q=>AS.PBOX.build(q),figure:(S,q)=>AS.PBOX.figure(S,q,{w:820})};
  if(AS.BUILD&&AS.BUILD.types[t]) return TYPES[t]={pad:(h,o)=>{ h.classList.add("bld"); return AS.BUILD.pad(h,o); },grade:(q,S,l)=>S?AS.BUILD.grade(q,S,l):{wait:1,msg:"Write your answer first."},build:(q,l)=>AS.BUILD.build(q,l),figure:(S,q,l)=>`<div class="bld">${AS.BUILD.figure(S,q,l)}</div>`};
  throw new Error("AS.SHELL: load the builder for questions of type "+t); };
X.pad=(h,o)=>E(o.q).pad(h,o); X.grade=(q,S,l)=>Object.assign({bad:[],look:""},E(q).grade(q,S,l||q.level||2)); X.build=(q,l)=>E(q).build(q,l||q.level||2); X.figure=(S,q,l)=>E(q).figure(S,q,l||q.level||2);
/* a wrong answer, for the checks in builder-checks */ X.wrong=(q,l)=>E(q).wrong(q,l||q.level||2);
X.sig=(q,S)=>E(q).sig?E(q).sig(S,q):JSON.stringify(S);

/* ---------- a set of questions ---------- */
X.quiz=function(host,Qs,o={}){ styles(); const key=o.key||"builder-questions", free=o.free||null, pick=o.levels!==false&&Qs.some(q=>E(q).level!==false); let mem={}; const PARTS=["d","ok","t","w","f"], /* each saved answer has a mark of its question, so that an answer never opens on a question that has changed */ print=q=>{ let h=7; for(const c of JSON.stringify(q)) h=(h*31+c.charCodeAt(0))%2147483647; return h; }, load=()=>{ let m={}; try{ m=JSON.parse(localStorage.getItem(key))||{}; }catch(e){} PARTS.forEach(k=>m[k]=m[k]||{}); Object.keys(m.f).forEach(k=>{ const q=k==="free"?free:Qs[+k.split("-")[1]]; if(!q||print(q)!==m.f[k]) PARTS.forEach(p=>delete m[p][k]); }); return m; }; mem=load();
  let full=false, cur=mem.at??0, lv=pick?(LEVELS[mem.lv-1]?mem.lv:o.level||1):0, board=null, was=null; if(!(cur==="free"&&free)&&!Qs[cur]) cur=0;
  const Q=()=>cur==="free"?free:Qs[cur], at=()=>lv||Q().level||2, id=()=>cur==="free"?"free":(E(Q()).level===false?0:at())+"-"+cur;
  /* another tab may have saved other questions since, so only this question is written over what is stored. When storage is full or turned off, everything stays in this tab */
  const keep=(k=id())=>{ if(!full){ const m=load(); PARTS.forEach(p=>{ if(mem[p][k]!==undefined) m[p][k]=mem[p][k]; else delete m[p][k]; }); m.at=cur; m.lv=lv; mem=m; } try{ localStorage.setItem(key,JSON.stringify(mem)); full=false; }catch(e){ full=true; } };
  host.classList.add("ldb"); host.innerHTML=`${Qs.length>1||free||pick?`<div class="bs-top">${Qs.length>1||free?`<nav class="ldb-nav" aria-label="Questions">${Qs.map((q,i)=>`<button type="button" data-tok data-i="${i}" aria-label="Question ${i+1}">${i+1}</button>`).join("")}${free?`<button type="button" data-tok class="free" data-i="free">${o.freeName||"Free build"}</button>`:""}</nav>`:""}${pick?`<div class="bs-lv" role="group" aria-label="Level">${LEVELS.map((n,i)=>`<button type="button" data-tok data-l="${i+1}">${n}</button>`).join("")}</div>`:""}</div>`:""}<div class="ldb-q"><div><p></p><small hidden></small></div><button type="button" data-tok class="ldb-check">Check</button></div><div class="ldb-pad"></div><div class="ldb-model" hidden></div>`;
  const $=s=>host.querySelector(s), nav=()=>host.querySelectorAll(".ldb-nav button").forEach(b=>{ const i=b.dataset.i, q=Qs[i]; b.setAttribute("aria-current",String(cur)===i); b.classList.toggle("done",!!q&&!!mem.ok[(E(q).level===false?0:lv||q.level||2)+"-"+i]); });
  function model(){ const m=$(".ldb-model"); m.hidden=cur==="free"||(mem.t[id()]||0)<3; m.innerHTML=m.hidden?"":`<b>One correct answer</b>${X.figure(X.build(Q(),at()),Q(),at())}`; }
  function open(){ const q=Q(), box=$(".ldb-pad"), k=id(), change=s=>{ mem.d[k]=s; mem.f[k]=print(q); if(mem.ok[k]&&mem.ok[k]!==X.sig(q,s)){ delete mem.ok[k]; nav(); } keep(k); }; if(board&&board.close) board.close(); const n=document.createElement("div"); n.className="ldb-pad"; box.replaceWith(n); board=X.pad(n,{q,level:at(),state:mem.d[id()],onChange:change,onEnter:()=>check()});
    $(".ldb-q p").innerHTML=X.rich(at()>2&&q.ask3||q.ask); const s=$(".ldb-q small"); s.hidden=!q.src; s.innerHTML=q.src||""; nav(); model(); host.querySelectorAll(".bs-lv [data-l]").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.l===at()))); }
  const go=i=>{ if(!full) mem=load(); cur=i; keep(); open(); }, level=l=>{ if(!full) mem=load(); lv=l; keep(); open(); };
  host.addEventListener("click",e=>{ const b=e.target.closest(".ldb-nav [data-i],.bs-lv [data-l]"); if(!b||!host.contains(b)) return; if(b.dataset.l){ if(+b.dataset.l!==at()) level(+b.dataset.l); } else go(b.dataset.i==="free"?"free":+b.dataset.i); });
  /* the same wrong answer again is not a new try */
  function check(){ const S=board.get(), q=Q(), k=id(), r=X.grade(q,S,at()); let t=r.msg||""; if(cur!=="free"){ if(r.ok) mem.ok[k]=X.sig(q,S); else { delete mem.ok[k]; if(!r.wait&&!r.almost){ const w=X.sig(q,S); if(mem.w[k]!==w){ mem.w[k]=w; mem.t[k]=(mem.t[k]||0)+1; } if(mem.t[k]>1&&r.look) t+=" "+r.look; } } mem.d[k]=S; mem.f[k]=print(q); } keep();
    board.say(r.ok?"good":r.wait||r.almost?"ask":"bad",`<span>${r.note?"":r.ok?"Correct. ":r.almost?"Almost. ":r.wait?"Not yet. ":"Not quite. "}${X.rich(t)}</span>`,r.bad,r.field||r.ok); nav(); model();
    /* on a small screen the message can be below the window */ const bar=$(".ldb-bar"), b=bar&&bar.getBoundingClientRect(); if(b&&(b.bottom>innerHeight-4||b.top<70)) scrollBy({top:b.bottom>innerHeight-4?b.bottom-innerHeight+16:b.top-90,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"}); if(o.onCheck) o.onCheck(r,mem.t[k]||0); }
  $(".ldb-check").addEventListener("click",()=>check()); open(); if(AS.NEXT) AS.NEXT(host); return {get pad(){ return board; },go,level,check}; };
})();
