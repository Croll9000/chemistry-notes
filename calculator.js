/* Calculator. One file that adds its own styles and needs no other script.
   AS.CALCULATOR.mount(host, {target, onAdd})   puts a calculator in host. Returns {focus, paste, value}
     target()     the box that an answer can go in, or null. Without it the "Put in my answer" button is left out
     onAdd(html, text)   adds the last calculation somewhere else, such as the notebook. Returns true when it worked
   AS.CALCULATOR.run(text)     works out typed math: {ok, v} or {ok:false, say}. It needs no page, so it also runs in Node
   AS.CALCULATOR.show(v, sci)  a number the way the calculator writes it (HTML)

   What is typed is a list of pieces, one for each key: digits, ".", "+", "-", "*", "/", "neg", "(", ")", "^", "sq", "E" (× 10 to the), "sqrt(", "log(", "ln(", "ans", "e", "%"
   The number after E or ^ is written raised. 6.02 E 23 is one number, so 1 ÷ 6.02 E 23 needs no parentheses. The saved calculations are kept in localStorage "chemCalc". */
(function(){
"use strict";
const W=typeof window==="undefined"?globalThis:window, AS=W.AS=W.AS||{}, C=AS.CALCULATOR={}, MINUS="−";

/* ================= the math ================= */
const OPS={"+":"+","-":MINUS,"*":"×","/":"÷"}, FN={"sqrt(":"√","log(":"log","ln(":"ln"}, isOp=t=>t in OPS, isDig=t=>/^[\d.]$/.test(t||"");
const oops=say=>{ const e=new Error(say); e.say=say; return e; };
C.work=(L,ans)=>{ let i=0; const more=()=>i<L.length;
  const signed=()=>{ let s=1, t=""; while(L[i]==="neg"||L[i]==="-"&&!t){ s=-s; i++; } while(isDig(L[i])) t+=L[i++]; if(!t) return null; if(!/^(\d+\.?\d*|\.\d+)$/.test(t)) throw oops("One number has two decimal points."); return s*parseFloat(t); };
  const number=()=>{ let t=""; while(isDig(L[i])) t+=L[i++]; if(!/^(\d+\.?\d*|\.\d+)$/.test(t)) throw oops(t==="."?"A decimal point needs a number.":"One number has two decimal points."); if(L[i]==="E"){ i++; const x=signed(); if(x==null) throw oops("Type the exponent after × 10."); if(x%1) throw oops("The exponent after × 10 has to be a whole number."); return parseFloat(t+"e"+x); } return parseFloat(t); };
  const atom=()=>{ const t=L[i]; let v;
    if(isDig(t)) v=number(); else if(t==="ans"){ i++; if(ans==null) throw oops("There is no earlier answer yet."); v=ans; } else if(t==="e"){ i++; v=Math.E; }
    else if(t==="("||t in FN){ i++; if(!more()||L[i]===")") throw oops(t==="("?"There is nothing in the parentheses.":`Type a number after ${FN[t]}.`); v=sum(); if(L[i]===")") i++;
      if(t==="sqrt("){ if(v<0) throw oops("A negative number has no square root here."); v=Math.sqrt(v); } else if(t!=="("){ if(v<=0) throw oops(`${FN[t]} only works for numbers above 0.`); v=t==="log("?Math.log10(v):Math.log(v); } }
    else throw oops(!more()?`Type a number after ${i&&OPS[L[i-1]]||"the last key"}.`:t===")"?(L.slice(0,i).filter(x=>x==="("||x in FN).length<=L.slice(0,i).filter(x=>x===")").length?"There is an extra ).":`Type a number before the ).`):`Type a number before ${OPS[t]||(t==="E"?"× 10":t==="%"?"%":"the exponent")}.`);
    if(L[i]==="E"){ i++; const x=signed(); if(x==null) throw oops("Type the exponent after × 10."); v=parseFloat(v+"e0")*Math.pow(10,x); } return v; };
  const power=()=>{ let v=atom(); while(L[i]==="sq"||L[i]==="^"||L[i]==="%"){ const t=L[i++]; if(t==="sq") v=v*v; else if(t==="%") v=v/100; else { let x; if(L[i]==="neg"||L[i]==="-"||isDig(L[i])) x=signed(); else if(more()) x=atom(); if(x==null) throw oops("Type the exponent."); if(v===0&&x<0) throw oops("Dividing by zero is not possible."); v=Math.pow(v,x); if(Number.isNaN(v)) throw oops("That power is not a real number."); } } return v; };
  const sign=()=>{ if(L[i]==="neg"||L[i]==="-"){ i++; return -sign(); } if(L[i]==="+"){ i++; return sign(); } return power(); };
  const product=()=>{ let v=sign(); while(more()){ const t=L[i]; if(t==="*"){ i++; v*=sign(); } else if(t==="/"){ i++; const d=sign(); if(d===0) throw oops("Dividing by zero is not possible."); v/=d; } else if(isDig(t)||t==="("||t in FN||t==="ans"||t==="e") v*=power(); else break; } return v; };
  function sum(){ let v=product(); while(L[i]==="+"||L[i]==="-"){ const t=L[i++], r=product(), s=t==="+"?v+r:v-r; /* 0.3 − 0.1 − 0.2 is 0 and not 5.6 × 10⁻¹⁷ */ v=Math.abs(s)<1e-14*Math.max(Math.abs(v),Math.abs(r))?0:s; } return v; }
  if(!L.length) throw oops("Type a calculation first."); const v=sum(); if(more()) throw oops(L[i]===")"?"There is an extra ).":"Check the calculation."); if(!isFinite(v)) throw oops("That answer is too large."); return v; };
/* typed or pasted math, as pieces */
C.read=s=>{ const SUP="⁰¹²³⁴⁵⁶⁷⁸⁹"; let t=String(s).replace(/[⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,m=>"^"+m.replace(/⁻/g,"-").replace(/⁺/g,"").replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,c=>SUP.indexOf(c))).replace(/(\d),(?=\d{3}(?!\d))/g,"$1").replace(/[−–]/g,"-").replace(/[×·•⋅]/g,"*").replace(/÷/g,"/").replace(/([\d.)])\s*[x*]\s*10\s*\^\s*\(?\s*([-+]?)\s*(\d+)\)?/gi,(m,a,g,e)=>`${a}E${g}${e}`).replace(/√\(?/g,"sqrt(").replace(/\s+/g,""); const L=[];
  while(t){ const m=/^(sqrt\(|log\(|ln\(|ans|\d|[.+\-*/()^%=]|[eE](?=[-+]?\d)|e|x)/i.exec(t); if(!m) return null; let k=m[0].toLowerCase(); t=t.slice(m[0].length); if(k==="=") break; const p=L[L.length-1]; if(m[0]==="E"&&isDig(p)) k="E"; if(k==="e"&&(isDig(p)||p===")")&&/^[-+]?\d/.test(t)) k="E"; if(k==="x") k="*"; if(k==="-"&&(!L.length||isOp(p)||p==="("||p in FN||p==="E"||p==="^"||p==="neg")) k="neg"; if(k==="+"&&(p==="E"||p==="^")) continue; L.push(k); } return L; };
C.run=(s,ans)=>{ const L=C.read(s); if(!L) return {ok:false,say:"Check the calculation."}; try{ return {ok:true,v:C.work(L,ans)}; }catch(e){ return {ok:false,say:e.say||"Check the calculation."}; } };
/* a number: {m, e} with e for scientific notation */
C.parts=(v,sci)=>{ if(v===0) return {m:"0"}; const a=Math.abs(v); let e=Math.floor(Math.log10(a)); if(!sci&&a<1e10&&a>=1e-4) return {m:String(+v.toPrecision(10))}; const x=(+v.toPrecision(10)).toExponential().split("e"); e=+x[1]; return {m:x[0],e}; };
C.show=(v,sci)=>{ const p=C.parts(v,sci), n=x=>String(x).replace("-",MINUS); return p.e==null?n(p.m):`${n(p.m)} × 10<sup>${n(p.e)}</sup>`; };
C.text=(v,sci)=>{ const p=C.parts(v,sci); return p.e==null?String(p.m):`${p.m} x 10^${p.e}`; };
/* the pieces of a number, to put an answer in a new calculation */
C.pieces=v=>{ const p=C.parts(v), L=[]; const put=s=>[...String(s)].forEach(c=>L.push(c==="-"?"neg":c)); put(p.m); if(p.e!=null){ L.push("E"); put(p.e); } return L; };
/* the calculation as it is written on paper. at = where the cursor is */
C.html=(L,at)=>{ let h="", i=0, up=false, open=0; const cur=j=>{ if(at===j) h+='<i class="cl-cur"></i>'; }, put=(t,j,c)=>{ h+=`<span data-i="${j}"${c?` class="${c}"`:""}>${t}</span>`; };
  const end=()=>{ if(up){ h+="</sup>"; up=false; } };
  for(;i<L.length;i++){ const t=L[i], raised=up&&(isDig(t)||t==="neg"&&(L[i-1]==="^"||L[i-1]==="E"||L[i-1]==="neg")); if(up&&!raised) { if(at===i&&!/^(E|\^)$/.test(L[i-1])){ cur(i); end(); } else { if(at===i) cur(i); else if(/^(E|\^)$/.test(L[i-1])) h+='<em class="cl-hole"></em>'; end(); } } else cur(i);
    if(t==="E"){ put("&thinsp;×&thinsp;10",i); h+="<sup>"; up=true; } else if(t==="^"){ h+="<sup>"; up=true; h+=`<span data-i="${i}"></span>`; } else if(t==="sq") put("<sup>2</sup>",i); else if(isOp(t)) put(` ${OPS[t]} `,i,"cl-op"); else if(t==="neg") put(MINUS,i); else if(t in FN){ put(FN[t]+"(",i); open++; } else if(t==="("){ put("(",i); open++; } else if(t===")"){ put(")",i); open--; } else if(t==="ans") put("Ans",i,"cl-ans"); else if(t==="e") put("<em>e</em>",i); else put(t,i); }
  cur(L.length); if(up&&/^(E|\^)$/.test(L[L.length-1])) h+='<em class="cl-hole"></em>'; end(); if(open>0) h+=`<span class="cl-soft">${")".repeat(open)}</span>`; return h; };
/* a saved calculation as a typed line, such as "6.02 x 10^23 ÷ 2 = 3.01 x 10^23" */
C.line=(r,sci)=>{ let t=""; r.L.forEach((k,i)=>{ const p=r.L[i-1]; t+=isOp(k)?` ${k==="*"?"x":OPS[k]} `:k==="E"?" x 10^":k==="neg"?"-":k==="sq"?"^2":k==="ans"?"Ans":k; }); return `${t} = ${C.text(r.v,sci)}`; };
C.closed=L=>{ const n=L.filter(t=>t==="("||t in FN).length-L.filter(t=>t===")").length; return n>0?L.concat(Array(n).fill(")")):L; };
if(typeof document==="undefined"){ if(typeof module!=="undefined") module.exports=C; return; }

/* ================= the look ================= */
const CSS=`
.cl{--l:#cfdde1;--ink:#1b2328;width:100%;max-width:420px;outline:0;color:var(--ink);font:400 16px/1.4 "InterSupSub","Inter",system-ui,Arial,sans-serif;font-feature-settings:"lnum" 1,"tnum" 1;container-type:inline-size}
.cl *{box-sizing:border-box}.cl .fm{font:inherit}.cl button{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}.cl [hidden]{display:none!important}
.cl-d{border:2px solid var(--l);border-radius:10px;background:#fff;overflow:hidden}.cl:focus .cl-d,.cl:focus-within .cl-d{border-color:#0e5f72}
.cl-h{max-height:104px;overflow-y:auto;overscroll-behavior:contain;background:#f5fafb;border-bottom:1.5px solid var(--l)}.cl-h>div{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 4px;min-height:34px}.cl-h>div+div{border-top:1px solid #e1eaed}
.cl-h button{border:0;background:none;border-radius:6px;padding:4px 6px;min-width:0;text-align:left;font-size:15px;line-height:1.35;overflow-wrap:anywhere}.cl-h button:last-child{flex:none;max-width:60%;text-align:right;font-weight:600;color:#0e5f72}.cl-h button:hover,.cl-h button:focus-visible{background:#d9f0f5;outline:0}
.cl-e{display:block;width:100%;min-height:46px;padding:10px 12px 2px;border:0;background:none;text-align:left;font-size:20px;line-height:1.5;overflow-wrap:anywhere;cursor:text}.cl-op{white-space:pre-wrap}.cl-soft{color:#93a1a8}.cl-ans{font-weight:600;color:#0e5f72}.cl em{font-style:italic}
.cl sup{font-size:.7em;line-height:0;vertical-align:.5em}.cl-cur{display:inline-block;width:0;height:1.15em;border-left:2px solid #0e5f72;margin:0 -1px;vertical-align:-.2em;visibility:hidden}.cl:focus .cl-cur{visibility:visible;animation:cl-b 1.1s steps(1) infinite}@keyframes cl-b{55%{opacity:0}}
.cl .cl-hole{display:inline-block;width:.8em;height:1em;border:1.5px dashed #5f6b72;border-radius:3px;vertical-align:-.15em}
.cl-v{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:46px;padding:0 8px 8px 12px}.cl-a{flex:1;min-width:0;text-align:right;font-size:26px;font-weight:600;line-height:1.25;overflow-wrap:anywhere}.cl-a.soft{color:#5f6b72;font-weight:400;font-size:20px}.cl-a:not(.bad){white-space:nowrap}.cl-a.long{font-size:18px}.cl-a.bad{color:#c40000;font-size:16px;font-weight:600}
.cl .cl-s{flex:none;height:32px;padding:0 10px;border:1.5px solid var(--l);border-radius:8px;background:#fff;color:#0e5f72;font-size:14px;font-weight:600;white-space:nowrap}.cl .cl-s:hover{background:#e6f5f9}.cl .cl-s[aria-pressed=true]{background:#cdeaf3;border-color:#0e5f72;color:var(--ink)}
.cl-k{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin-top:8px}
.cl-k button{height:44px;padding:0;border:1.5px solid var(--l);border-radius:8px;background:#fff;font-size:18px;font-weight:600}.cl-k button:hover{border-color:#40bad2;background:#f2fafc}.cl-k button:active{transform:translateY(1px)}
.cl-k .f{height:38px;background:#f1f5f7;font-size:16px;font-weight:500}.cl-k .o{background:#e7f6f9;border-color:#bbe6ef;color:#0e5f72;font-size:20px}.cl-k .eq{background:#40bad2;border-color:#40bad2;color:#fff;font-size:22px}.cl-k .eq:hover{background:#2fa6be;border-color:#2fa6be}.cl-k .x{color:#c40000}
.cl button:focus-visible{outline:3px solid #1b2328;outline-offset:1px}
.cl-b{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.cl-b button{flex:1 1 150px;min-height:38px;padding:4px 10px;border:2px solid #40bad2;border-radius:8px;background:#fff;color:#0e5f72;font-weight:600;line-height:1.2}.cl-b button:hover:not(:disabled){background:#e6f5f9}.cl-b button:disabled{border-color:#dbe3e7;background:#eef2f4;color:#5f6b72;cursor:default}
.cl-m{margin:8px 0 0;font-size:14px;color:#5f6b72;min-height:20px}.cl-m.good{color:#00692f;font-weight:600}.cl-m.bad{color:#c40000;font-weight:600}
@media print{.cl{display:none}}`;
const styles=()=>{ if(document.getElementById("cl-css")) return; const s=document.createElement("style"); s.id="cl-css"; s.textContent=CSS; document.head.append(s); };
const KEYS=[["log","log(","f","log, base 10"],["ln","ln(","f","natural log"],["√","sqrt(","f","square root"],["x²","sq","f","squared"],["x<sup>y</sup>","^","f","exponent"],
 ["10<sup>x</sup>","ten","f","10 to a power"],["<em>e</em><sup>x</sup>","exp","f","e to a power"],["(","(","f","open parenthesis"],[")",")","f","close parenthesis"],["⌫","back","f x","erase the last key"],
 ["7","7"],["8","8"],["9","9"],["÷","/","o","divide"],["C","clear","x","clear"],["4","4"],["5","5"],["6","6"],["×","*","o","times"],["×10<sup>n</sup>","E","","times 10 to a power"],["1","1"],["2","2"],["3","3"],[MINUS,"-","o","minus"],["Ans","ans","","last answer"],["0","0"],[".",".","","decimal point"],["(−)","neg","","negative"],["+","+","o","plus"],["=","=","eq","equals"]];

/* ================= saved calculations: they follow the student from page to page ================= */
const KEY="chemCalc", keep=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(mem)); }catch(e){} };
let mem={h:[],sci:false}; try{ const m=JSON.parse(localStorage.getItem(KEY)||"null"); if(m&&Array.isArray(m.h)) mem={sci:!!m.sci,h:m.h.filter(r=>Array.isArray(r.L)&&r.L.every(t=>typeof t==="string"&&(isDig(t)||isOp(t)||t in FN||/^(neg|\(|\)|\^|sq|E|ans|e|%)$/.test(t)))&&typeof r.v==="number"&&isFinite(r.v)).slice(-30)}; }catch(e){}

C.mount=(host,o={})=>{ styles(); const el=document.createElement("div"); el.className="cl"; el.tabIndex=0; el.setAttribute("role","group"); el.setAttribute("aria-label","Calculator. Type a calculation and press Enter.");
  el.innerHTML=`<div class="cl-d"><div class="cl-h" hidden></div><div class="cl-e" aria-label="Your calculation"></div><div class="cl-v"><button type="button" class="cl-s" data-tok aria-pressed="false" title="Write every answer in scientific notation">Scientific</button><div class="cl-a soft" aria-live="polite"></div></div></div>
   <div class="cl-k">${KEYS.map(([t,k,c,n])=>`<button type="button" data-tok tabindex="-1" data-k="${k}" class="${c||""}"${n?` aria-label="${n}" title="${n[0].toUpperCase()+n.slice(1)}"`:""}>${t}</button>`).join("")}</div>
   <div class="cl-b"${o.target||o.onAdd?"":" hidden"}>${o.target?'<button type="button" data-tok data-b="put" title="Puts the answer in the box on the page that you clicked last">Put in my answer</button>':""}${o.onAdd?'<button type="button" data-tok data-b="add">Add to notebook</button>':""}</div><p class="cl-m" role="status"></p>`; host.append(el);
  const $=s=>el.querySelector(s), H=$(".cl-h"), E=$(".cl-e"), V=$(".cl-a"), M=$(".cl-m"), S=$(".cl-s"); let L=[], at=0, done=null, bad=null; const last=()=>mem.h.length?mem.h[mem.h.length-1].v:null;
  const say=(t,c)=>{ M.className="cl-m"+(c?" "+c:""); M.innerHTML=t||""; };
  const paint=()=>{ E.innerHTML=C.html(L,at)||""; S.setAttribute("aria-pressed",mem.sci); el.querySelectorAll(".cl-b button").forEach(b=>{ b.disabled=done==null&&live()==null; });
    if(bad){ V.className="cl-a bad"; V.textContent=bad; return; } if(done!=null){ V.className="cl-a"; V.innerHTML="= "+C.show(done,mem.sci); V.classList.toggle("long",V.textContent.length>13); return; } const v=live(); V.className="cl-a soft"; V.innerHTML=v==null?"":"= "+C.show(v,mem.sci); V.classList.toggle("long",V.textContent.length>13); };
  const live=()=>{ if(!L.length) return null; try{ return C.work(L,last()); }catch(e){ return null; } };
  const past=()=>{ H.hidden=!mem.h.length; H.innerHTML=mem.h.map((r,i)=>`<div><button type="button" data-tok data-l="${i}" title="Use this calculation again">${C.html(r.L)}</button><button type="button" data-tok data-v="${i}" title="Use this answer">= ${C.show(r.v,mem.sci)}</button></div>`).join(""); H.scrollTop=H.scrollHeight; };
  const put=(...T)=>{ L.splice(at,0,...T); at+=T.length; };
  function press(k){ say(""); bad=null; const p=()=>L[at-1];
    if(done!=null&&!/^(back|=|left|right|home|end|del)$/.test(k)){ const old=done; done=null; if(k!=="clear"){ L=[]; at=0; if(isOp(k)||/^(sq|\^|E|%)$/.test(k)&&old!=null) put("ans"); } }
    if(k==="clear"){ L=[]; at=0; } else if(k==="back"){ done=null; if(at){ L.splice(--at,1); } } else if(k==="del"){ done=null; if(at<L.length) L.splice(at,1); }
    else if(k==="left"||k==="right"||k==="home"||k==="end"){ done=null; at=k==="home"?0:k==="end"?L.length:Math.max(0,Math.min(L.length,at+(k==="left"?-1:1))); }
    else if(k==="="){ if(done!=null||!L.length) { paint(); return; } try{ const full=at===L.length||true?C.closed(L):L, v=C.work(full,last()); /* Ans is written as its number in the list, so an old line still means the same */ const old=last(), R=[]; full.forEach(t=>{ if(t==="ans"){ const n=C.pieces(old); if(old<0||n.includes("E")) R.push("(",...n,")"); else R.push(...n); } else R.push(t); }); mem.h.push({L:R,v}); mem.h=mem.h.slice(-30); keep(); L=full; at=L.length; done=v; past(); }catch(e){ bad=e.say||"Check the calculation."; } }
    else if(k==="ten") put(...(isDig(p())?["*"]:[]),"1","0","^"); else if(k==="exp") put("e","^");
    else if(k==="E"){ if(p()==="E") return paint(); put(...(isDig(p())||p()===")"||p()==="ans"?[]:["1"]),"E"); }
    else if(k==="-"){ const q=p(); if(q==null||q==="("||q in FN||q==="E"||q==="^"||q==="*"||q==="/") put("neg"); else if(q==="+"||q==="-") L[at-1]="-"; else put("-"); }
    else if(isOp(k)){ const q=p(); /* a second operation takes the place of the first */ if(isOp(q)) L[at-1]=k; else if(q==="neg"&&isOp(L[at-2])){ L.splice(at-2,2,k); at--; } else if(q==null) { if(last()!=null) put("ans",k); } else put(k); }
    else if(k==="."){ let i=at-1; while(isDig(L[i])&&L[i]!==".") i--; if(L[i]!==".") put("."); }
    else if(k==="^"||k==="sq"||k==="%"){ const q=p(); if(q==null&&last()!=null) put("ans",k); else if(q!=null&&q!=="^"&&q!=="E"&&!isOp(q)) put(k); }
    else if(k==="neg"&&p()==="neg") L.splice(--at,1);
    else put(k);
    if(L.length>200){ L.length=200; at=Math.min(at,200); } paint(); }
  const value=()=>done!=null?done:live();
  el.addEventListener("pointerdown",e=>{ if(e.target.closest(".cl-k,.cl-s,.cl-b,.cl-e")){ e.preventDefault(); el.focus({preventScroll:true}); } });
  E.addEventListener("click",e=>{ if(!L.length) return; done=null; bad=null; let b=null; E.querySelectorAll("[data-i]").forEach(c=>{ const r=c.getBoundingClientRect(), dy=Math.max(r.top-e.clientY,0,e.clientY-r.bottom), dx=e.clientX-(r.left+r.width/2), d=Math.abs(dx)+dy*4; if(!b||d<b.d) b={d,i:+c.dataset.i+(dx>0?1:0)}; }); if(b) at=b.i; paint(); });
  el.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b||!el.contains(b)) return; if(b.dataset.k) return press(b.dataset.k); if(b===S){ mem.sci=!mem.sci; keep(); past(); paint(); return; }
    if(b.dataset.l!=null){ L=mem.h[b.dataset.l].L.slice(); at=L.length; done=bad=null; say(""); paint(); el.focus({preventScroll:true}); return; }
    if(b.dataset.v!=null){ if(done!=null){ L=[]; at=0; } done=bad=null; const n=C.pieces(mem.h[b.dataset.v].v), q=L[at-1]; if(isDig(q)||q===")") put("*"); put(...n); say(""); paint(); el.focus({preventScroll:true}); return; }
    if(b.dataset.b){ if(done==null) press("="); if(done==null) return; const v=done; if(b.dataset.b==="add"){ const r=mem.h[mem.h.length-1]; if(o.onAdd(`${C.html(r.L)} = ${C.show(v,mem.sci)}`,r,mem.sci)) say("Added to your notebook.","good"); else say("The notebook could not be opened. Try again.","bad"); return; }
      const t=o.target(); if(!t){ say("Click the box on the page first. Then press this button.","bad"); return; } C.type(t,v,mem.sci); say("The answer is in your box.","good"); } });
  el.addEventListener("keydown",e=>{ if(e.target!==el&&e.target.closest("button")&&(e.key==="Enter"||e.key===" ")) return; if((e.ctrlKey||e.metaKey)&&!e.altKey){ if(e.key==="c"&&!String(getSelection())&&value()!=null&&navigator.clipboard){ e.preventDefault(); navigator.clipboard.writeText(C.text(value(),mem.sci)).then(()=>say("The answer was copied.","good"),()=>{}); } return; } if(e.altKey) return;
    const k={Enter:"=","=":"=",Backspace:"back",Delete:"del",Escape:"clear",ArrowLeft:"left",ArrowRight:"right",Home:"home",End:"end","*":"*",x:"*",X:"*","/":"/","-":"-","+":"+","(":"(",")":")",".":".",",":null,"^":"^","%":"%",e:"E",E:"E",l:"log(",n:"ln(",r:"sqrt(",s:"sq",a:"ans"}[e.key]||(/^\d$/.test(e.key)?e.key:null); if(k){ e.preventDefault(); e.stopPropagation(); press(k); } });
  el.addEventListener("paste",e=>{ const R=C.read((e.clipboardData&&e.clipboardData.getData("text")||"").slice(0,200)); if(!R||!R.length) return; e.preventDefault(); if(done!=null){ L=[]; at=0; done=null; } bad=null; put(...R); paint(); });
  addEventListener("storage",function f(e){ if(!el.isConnected){ removeEventListener("storage",f); return; } if(e.key===KEY){ try{ const m=JSON.parse(e.newValue); if(m&&Array.isArray(m.h)){ mem=m; past(); paint(); } }catch(x){} } });
  past(); paint(); H.scrollTop=H.scrollHeight; return {el,focus:()=>{ el.focus({preventScroll:true}); H.scrollTop=H.scrollHeight; },press,value}; };
/* types an answer in a box of the page, so that the box formats and saves it as if the student typed it */
C.type=(t,v,sci)=>{ const p=C.parts(v,sci), up=n=>String(n).replace(/-/g,"⁻").replace(/\d/g,d=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[d]), s=t.closest(".ml")||t.type==="number"?(t.type==="number"?String(+(+v).toPrecision(10)):C.text(v,sci)):p.e==null?String(p.m):`${p.m} × 10${up(p.e)}`;
  t.focus({preventScroll:true}); let ok=false; try{ ok=document.execCommand("insertText",false,s); }catch(e){} if(!ok){ const a=t.selectionStart??t.value.length, b=t.selectionEnd??a; t.value=t.value.slice(0,a)+s+t.value.slice(b); t.dispatchEvent(new Event("input",{bubbles:true})); } };
})();
