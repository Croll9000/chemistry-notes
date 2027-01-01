/* What every set of questions in a builder shares after an answer is checked: Next, the Enter key, and undo from anywhere.
   Load after site.js and before the builders. Each quiz calls AS.NEXT(host) once.

   Next: when the answer is right, the Check button becomes Next, in the same place. It opens the next question that is not done yet. A change to the answer brings Check back.
   Enter: goes on when Next is showing. When nothing is being typed or chosen, it checks the answer.
     A box, card or board that uses Enter for something else keeps it, such as the lines of the calculation builder, where Control and Enter goes on.
   Control and Z, Control and Y: undo and redo, also when the board was not clicked last.

   It reads the quiz by its class names, so a new builder needs the same parts: a nav that ends in -nav with [data-i] buttons (aria-current, and the class done),
   a button whose class ends in -check, and a message bar whose class ends in -bar and that is good after a right answer.

   AS.NEXT(host, {next, keys})
     next   () => {label, go} or null, to decide what Next opens. Return undefined to keep the usual choice
     keys   false leaves Enter alone inside text boxes */
(function(){
"use strict";
const AS=window.AS=window.AS||{}; if(AS.NEXT) return;
const CSS=`[data-bx]:has(nav [data-i]) button[class$="-check"],button.bx-next[class][class]{min-width:102px}button.bx-next[class][class]{display:inline-flex!important;visibility:visible!important;align-items:center;justify-content:center;gap:7px}button.bx-next svg,.bx-low svg{flex:none;width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
button.bx-low[class]{display:inline-flex;align-items:center;justify-content:center;gap:7px;flex:none;height:38px;padding:0 18px;border:0;border-radius:8px;background:#1f8fa8;color:#fff!important;font:600 16px/1.2 "Inter",Arial,sans-serif}`;
/* drawing-ok: a small arrow on a button */
const ARROW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const named=(e,end)=>[...e.classList].some(c=>c.endsWith(end)), shown=e=>!!e&&e.getClientRects().length>0;
let last=null;  /* the quiz that the student used last */
const ALL=new Set(), alive=()=>{ ALL.forEach(q=>{ if(!q.host.isConnected) ALL.delete(q); }); return last&&last.host.isConnected?last:null; };

AS.NEXT=function(host,o={}){
  if(!document.getElementById("bx-css")){ const s=document.createElement("style"); s.id="bx-css"; s.textContent=CSS; document.head.appendChild(s); }
  let on=null, btn=null, low=null, since=0, touch=false, typed=false, due=0;
  const mine=e=>{ const n=e.closest("[data-bx]"); return !n||n===host; }; host.dataset.bx="";
  const nav=()=>[...host.querySelectorAll("nav")].find(n=>named(n,"-nav")), check=()=>{ const L=[...host.querySelectorAll("button")].filter(b=>mine(b)&&named(b,"-check")&&!b.closest("[data-pane][hidden]")); return L[0]||null; };
  const right=()=>[...host.querySelectorAll(".good,.cb-end")].find(e=>(e.classList.contains("cb-end")||named(e,"-bar"))&&shown(e))||null;
  /* the next question that is not done, from this one on and then from the start */
  function usual(){ const n=nav(); if(!n) return null; const B=[...n.querySelectorAll("[data-i]")], Q=B.filter(b=>/^\d+$/.test(b.dataset.i)&&!b.classList.contains("free")), at=Q.findIndex(b=>b.getAttribute("aria-current")==="true"); if(at<0||!Q[at].classList.contains("done")) return null;
    for(let i=1;i<Q.length;i++){ const b=Q[(at+i)%Q.length]; if(!b.classList.contains("done")) return {label:"Next",go:()=>{ const n=nav(); n.querySelector(`[data-i="${b.dataset.i}"]`).click(); }}; } const more=B.find(b=>b.dataset.i==="more"); return more?{label:"New Set",go:()=>more.click()}:null; }
  function find(){ if(!right()) return null; const u=o.next?o.next():undefined; return u===undefined?usual():u; }
  const off=()=>{ if(btn&&btn.classList.contains("bx-next")){ btn.classList.remove("bx-next"); btn.textContent="Check"; btn.style.minWidth=""; } if(low){ low.remove(); low=null; } on=null; };
  function look(){ due=0; if(!host.isConnected) return; const n=find(), b=check(); if(!n||!b){ if(on) off(); return; } if(btn!==b) off(); if(!on) since=performance.now(); btn=b;
    if(!on||on.label!==n.label||!b.classList.contains("bx-next")){ const w=b.offsetWidth; b.classList.add("bx-next"); if(w) b.style.minWidth=w+"px"; b.innerHTML=`${n.label}${ARROW}`; } on=n; below(); }
  /* when the button at the top is off the screen, such as on a phone, the message has one too */
  function below(){ if(!on||!btn){ if(low){ low.remove(); low=null; } return; } const r=btn.getBoundingClientRect(), out=r.bottom<8||r.top>innerHeight-8, bar=right(); if(!out||!bar){ if(low&&document.activeElement!==low){ low.remove(); low=null; } return; } if(low&&low.parentNode===bar) return; if(low) low.remove();
    low=document.createElement("button"); low.type="button"; low.className="bx-low"; low.dataset.tok=""; low.innerHTML=`${on.label}${ARROW}`; low.addEventListener("click",()=>{ if(ready()) go(); }); const tools=bar.querySelector('[class$="-tools"]'); if(tools&&tools.parentNode===bar) bar.insertBefore(low,tools); else bar.appendChild(low);
    /* the message just got taller, so all of it comes into the window */ if(performance.now()-since<1200){ const d=Math.ceil(bar.getBoundingClientRect().bottom-innerHeight+12); if(d>0) scrollBy({top:d,behavior:"auto"}); } }
  /* a fast second click on Check does not skip the message */
  const ready=()=>on&&performance.now()-since>450;
  function go(){ const n=on, top=host.getBoundingClientRect().top; off(); n.go(); look(); const b=check(); if(top<0||b&&b.getBoundingClientRect().top<0){ const t=host.getBoundingClientRect().top; scrollBy({top:t-16,behavior:"auto"}); }
    /* students who type go on typing. A finger does not open the keyboard of a phone */
    if(!touch&&typed){ const i=[...host.querySelectorAll('input[type="text"],input:not([type]),[contenteditable="true"]')].filter(e=>shown(e)&&!e.disabled&&!e.readOnly&&mine(e)); const k=i.find(e=>e.dataset.main!=null)||i[0]; if(k){ k.focus({preventScroll:true}); return; } } if(!touch&&shown(b)) b.focus({preventScroll:true}); }
  const Q={host,o,get on(){ return on; },ready,go,look,check,key:e=>{ touch=false; if(ready()) go(); }}; ALL.add(Q);
  const text=t=>t.matches&&t.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]),textarea,[contenteditable="true"]');
  host.addEventListener("pointerdown",e=>{ last=Q; touch=e.pointerType==="touch"; if(text(e.target)) typed=true; else if(!e.target.closest("button")) typed=false; },true);
  host.addEventListener("focusin",e=>{ last=Q; if(text(e.target)) typed=true; });
  host.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("button"); if(!b||b!==btn||!on) return; e.preventDefault(); e.stopImmediatePropagation(); if(ready()) go(); },true);
  /* after Check in a builder with text boxes, the cursor goes back to the work, so students can fix it without another click */
  let box=null; host.addEventListener("focusin",e=>{ if(text(e.target)) box=e.target; });
  host.addEventListener("click",e=>{ const b=check(); if(!b||!b.contains(e.target)||touch||!typed) return; setTimeout(()=>{ look(); if(!on&&box&&box.isConnected&&shown(box)&&!box.disabled&&document.activeElement===b) box.focus({preventScroll:true}); },0); });
  host.addEventListener("keydown",e=>{ if(e.key!=="Enter") return; if(e.target===btn||e.target===low){ if(e.repeat) e.preventDefault(); return; } if(!look2()||e.isComposing||e.altKey||e.shiftKey) return; const t=e.target, ctl=e.ctrlKey||e.metaKey; if(!text(t)||!mine(t)) return; if(!ctl&&(o.keys===false||t.matches("textarea"))) return; e.preventDefault(); e.stopImmediatePropagation(); if(!e.repeat) Q.key(e); },true);
  const look2=()=>{ look(); return on; };
  new MutationObserver(()=>{ if(!due) due=requestAnimationFrame(look); }).observe(host,{subtree:true,childList:true,attributes:true,attributeFilter:["class","aria-current","hidden"]});
  const scroll=()=>{ if(!host.isConnected){ removeEventListener("scroll",scroll); removeEventListener("resize",scroll); return; } if(on) below(); }; addEventListener("scroll",scroll,{passive:true}); addEventListener("resize",scroll);
  look(); return Q; };

/* keys that no box, card or board has used */
document.addEventListener("keydown",e=>{ const q=alive(); if(!q||e.defaultPrevented||e.isComposing) return; const t=e.target, body=t===document.body||t===document.documentElement; if(!body&&!q.host.contains(t)) return;
  const k=e.key.toLowerCase(); if((e.ctrlKey||e.metaKey)&&!e.altKey&&(k==="z"||k==="y")){ if(t.matches("input,textarea,select,[contenteditable=true]")) return; const a=k==="y"||e.shiftKey?"redo":"undo", b=[...q.host.querySelectorAll(`[data-act="${a}"],[data-r="${a}"]`)].find(b=>shown(b)&&!b.disabled); if(b){ e.preventDefault(); b.click(); } return; }
  if(e.key!=="Enter"||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.repeat||t.closest("button,a,select,textarea,input,summary,[contenteditable=true],[role=button],[role=dialog]")) return; q.look(); if(q.on){ e.preventDefault(); q.key(e); return; }
  const c=q.check(); if(body&&shown(c)&&!c.disabled&&getComputedStyle(c).visibility!=="hidden"){ e.preventDefault(); c.click(); } });
})();
