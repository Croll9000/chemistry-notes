/* sort-modes.js: AS.U3.SortModes, a sorting game with an easy and a hard mode. Load after site.js, with sort-modes.css.

   P.SortModes(host,{easy, hard})     Students can change modes at any time, and their place in each mode stays.
   easy: the options of P.TapSort. The rule (how) is on the screen.
   hard: {how, rule, prompt, choices:[[key, words], ...], hint:{key: hint}, items:[{q, k, ask, ans, u, traps:[[value, hint]], help, good}]}
     The rule is not on the screen. It appears after a wrong choice. After the right choice, students give evidence:
     ask = the question, ans = a whole number that they type, help = the hint after three tries. A card with a mistake comes back later. */
(function(){
"use strict";
const A=window.AS, P=A&&A.U3; if(!P) return;
const el=(t,c,h)=>{ const e=document.createElement(t); if(c) e.className=c; if(h!=null) e.innerHTML=h; return e; };
P.SortModes=function(host,o){ const bar=el("div","sm-bar"), seg=el("div","seg"), panes=[0,1].map(()=>el("div","sm-p")), made=[]; seg.setAttribute("role","group"); seg.setAttribute("aria-label","Difficulty"); bar.append(seg); host.innerHTML=""; host.append(bar,...panes);
  const go=i=>{ [...seg.children].forEach((b,k)=>b.setAttribute("aria-pressed",String(k===i))); panes.forEach((p,k)=>{ p.hidden=k!==i; }); if(!made[i]){ made[i]=1; i?hard(panes[1],o.hard):P.TapSort(panes[0],o.easy); } };
  ["Easy","Hard"].forEach((t,i)=>{ const b=el("button","",t); b.type="button"; b.onclick=()=>go(i); seg.append(b); }); go(0); };

function hard(host,o){ const g=A.Game(host,{how:o.how}); let deck=A.shuffle(o.items.slice()), left=deck.length, cur=null, slip=false; const total=left;
  const skip=g.button("Skip",()=>{ deck.push(cur); next(); },"ghost"), box=el("div","sm-card"); g.stage.append(box);
  function next(){ g.fresh(); if(!deck.length){ box.innerHTML=""; box.append(el("p","sm-ask",`You finished all ${total} cards.`)); const b=el("button","btn","Play again"); b.type="button"; b.onclick=()=>{ deck=A.shuffle(o.items.slice()); left=total; skip.style.display=""; next(); }; box.append(b); skip.style.display="none"; g.msg(""); return; }
    cur=deck.shift(); slip=false; let tries=0, picked=false; g.msg(`${left} ${left===1?"card":"cards"} left.`); box.innerHTML="";
    const row=el("div","sm-ch"); box.append(el("p","sm-ask",o.prompt),el("div","sm-q",cur.q),row);
    o.choices.forEach(([k,w])=>{ const b=el("button","btn ghost",w); b.type="button"; b.onclick=()=>{ if(picked) return; if(k!==cur.k){ if(!slip){ slip=true; g.lose(); } b.classList.add("bad"); b.disabled=true; g.msg(o.hint[k],"bad"); if(!box.querySelector(".sm-rule")) row.after(el("div","sm-rule",o.rule)); return; } picked=true; b.classList.add("good"); [...row.children].forEach(x=>{ x.disabled=true; }); evidence(); }; row.append(b); });
    function evidence(){ const r=el("div","sm-ev"), i=el("input","sm-i"), c=el("button","btn","Check"); i.type="text"; i.inputMode="numeric"; i.autocomplete="off"; i.dataset.nofmt=""; i.setAttribute("aria-label",cur.ask.replace(/<[^>]+>/g,"")); c.type="button"; r.append(i,el("span","",cur.u||""),c); box.append(el("p","sm-ask2",cur.ask),r); g.msg("That is the right type. Now give the evidence.","good"); i.focus({preventScroll:true});
      const check=()=>{ if(!i.value.trim()){ g.msg("Type a number first.","warn"); return i.focus(); } const v=A.parseTyped(i.value.replace(/[−–]/g,"-")); if(!v||!isFinite(v.v)){ g.msg("Type a number.","warn"); return i.focus(); }
        if(v.v===cur.ans){ i.readOnly=true; i.classList.add("ok"); c.remove(); skip.style.display="none"; if(!slip) g.win(); if(slip) deck.push(cur); else left--; g.msg(`Correct. ${cur.good}${slip?" This card will come back.":""}`,"good"); const n=el("button","btn","Next card"); n.type="button"; n.onclick=()=>{ skip.style.display=""; next(); }; r.append(n); n.focus({preventScroll:true}); return; }
        tries++; if(!slip){ slip=true; g.lose(); } const t=(cur.traps||[]).find(t=>t[0]===v.v); g.msg("Not yet. "+(tries>=3?cur.help:v.v===-cur.ans?"A number of electrons is never negative.":t?t[1]:o.miss),"bad"); i.select(); }; c.onclick=check; i.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); check(); } }); i.addEventListener("input",()=>i.classList.remove("no")); } }
  next(); }

/* cards for oxidation and reduction, made from the charges: [equation, name of one particle, charge before, charge after] */
P.redoxCards=L=>L.map(([q,n,a,b])=>{ const d=Math.abs(b-a), ox=b>a, s=c=>c===0?"0":(c>0?"+":"−")+Math.abs(c), e=d===1?"electron":"electrons";
  return {q,k:ox?"o":"r",ask:`How many electrons does each ${n} ${ox?"lose":"gain"}?`,ans:d,u:"",traps:[[Math.abs(b),"That is the size of the charge at the end. How much did the charge change?"],[Math.abs(a),"That is the size of the charge at the start. How much did the charge change?"]].filter(t=>t[0]!==d),help:`The charge changes from ${s(a)} to ${s(b)}. Each electron changes it by 1.`,good:`The charge changes from ${s(a)} to ${s(b)}, so each ${n} ${ox?"loses":"gains"} ${d} ${e}.`}; });
})();
