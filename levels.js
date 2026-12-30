/* levels.js: AS.LV, one activity with levels. Load after site.js, with levels.css.
   LV.shell(host, [[name, make(pane, api)], ...])   the level buttons. A level is made the first time it opens, and its work stays. api.go(i) opens a level
   LV.rounds(pane, {how, n, draw(i, R)})            numbered questions. R = {g, stage, i, msg(html, kind), win(html), miss([hint1, hint2], help), next}
     Each question keeps its work, and Next appears when it is right
   LV.hold(button, fn, ms)                          a button that repeats while it is held down
   LV.val(input)                                    the number in a box, or null
   LV.near(a, b, part)                              a is within part of b, such as .01 for 1%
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
const val=i=>{ const s=String(i.value||"").trim().replace(/\s*(?:%|[A-Za-zµμ°][^×^]*)$/,""); if(!s) return null; const p=A.parseTyped(s.replace(/,/g,"")); return p&&isFinite(p.v)?p.v:null; };
const near=(a,b,p=.02)=>a!=null&&Math.abs(a-b)<=Math.abs(b)*p+1e-12;
const sf=(x,n=3)=>{ if(!x) return "0"; const d=Math.max(0,n-1-Math.floor(Math.log10(Math.abs(+x.toPrecision(n))))); const t=(+x.toPrecision(n)).toFixed(d); return d===0&&/0$/.test(t)&&t.replace(/^0+/,"").length===n&&n>1?t+".":t; };
const fr=(a,b)=>`<span class="lv-fr"><span>${a}</span><span>${b}</span></span>`;
A.LV={shell,rounds,hold,val,near,sf,fr,el}; })();
