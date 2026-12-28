/* math-line.js: AS.MATHLINE, a line of math that formats itself while students type. No buttons are needed.
   It uses math-line.css. setup.js needs it. Other tools can use the line with a reader of their own.

   const L=AS.MATHLINE.line(host,{label, read, value, max, cls, onInput, onEnter})
     read(text) returns {html(caret, selection, wrong)}. AS.MATHLINE.reader(options) makes one for calculations
     L.value  L.input  L.focus()  L.set(text)  L.wrong([start,end]) marks a part that needs another look, until the next change
     L.cut([[start,end], ...]) crosses out units that cancel      onLeave(-1 or 1)  the up or down arrow was pressed and there is no other row in this line
   The text in the input is never changed, so undo, paste and a phone's keyboard work as usual. The formatted view lies under a clear input.

   AS.MATHLINE.reader({vars, units, chain, free})   reads a calculation. calc-builder.js uses it with free
     vars   {key:{h:"ΔH<sub>lattice</sub>", names:["ΔH lattice", ...]}}  the symbols. Spaces, _ and capital letters don't matter in a name
     units  the units that can follow a number, such as ["g","J/g·K"]
     chain  true for dimensional analysis: numbers with units and substances, and no symbols
     free   true when students may use names of their own, such as x. In a tree they are {k:"w", name}
   What students can type:
     delta H lattice, dH lattice, ΔHlattice     Δ, and what follows the letter is a subscript       M1, M_1    subscripts
     (1 mol Al/26.98 g Al)   a / makes a fraction. A / inside a unit, such as g/cm3, stays          x * ×      times
     6.02e23, 6.02 x 10^23   powers of ten       cm3, T^2   superscripts       CuSO4 after a unit   subscripts
     log, ln, sqrt or √       10^-3.5   any power       ->   an arrow, for amounts that change step by step       ≈   works like = */
(function(){
"use strict";
const A=globalThis.AS=globalThis.AS||{}, M=A.MATHLINE={}, MINUS="−";
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const LOW="₀₁₂₃₄₅₆₇₈₉", HIGH="⁰¹²³⁴⁵⁶⁷⁸⁹", low=c=>{ const i=LOW.indexOf(c); return i<0?c:String(i); }, skip=c=>/[\s_{}^]/.test(c);
/* a symbol as the plain letters that are compared: Δ, letters, digits and the sign of an ion */
M.plain=t=>String(t).replace(/<[^>]*>/g,"").replace(/delta\s*/gi,"Δ").replace(/[∆△]/g,"Δ").replace(/[₀-₉]/g,low).replace(/[⁰¹²³⁴-⁹]/g,c=>String(HIGH.indexOf(c))).replace(/ₐ/g,"a").replace(/⁺/g,"+").replace(/[⁻−–]/g,"-").replace(/[\s_{}^]/g,"");
const plainChar=c=>c==="⁺"?"+":/[⁻−–]/.test(c)?"-":/[∆△]/.test(c)?"Δ":HIGH.includes(c)?String(HIGH.indexOf(c)):c==="ₐ"?"a":low(c);
/* how far a name goes in the text from i. null when it does not match */
const match=(raw,i,name)=>{ let r=i, exact=true; for(let n=0;n<name.length;n++){ if(n) while(r<raw.length&&skip(raw[r])) r++; if(r>=raw.length) return null; const w=name[n];
    if(w==="Δ"){ const d=/^delta/i.exec(raw.slice(r,r+5)); if(d){ r+=5; continue; } if(raw[r]==="d"){ r++; continue; } }
    const c=plainChar(raw[r]); if(c!==w){ if(c.toLowerCase()!==w.toLowerCase()) return null; exact=false; } r++; } if(raw[r]==="}") r++; return {e:r,exact}; };
const NUM=/(?:\d[\d,]*\.?\d*|\.\d+)(?:\s*[x×*·]\s*10\s*(?:\^\s*[-+−–]?\d*|[⁰¹²³⁴-⁹⁻]+)|[eE][-+−]?\d+)?/y, TIMES=/^\s*[xX×*·•⋅](?=\s*(?:[-−–(\d.]|$))/, OP={"×":"×","*":"×","·":"×","•":"×","⋅":"×","+":"+","-":"-","−":"-","–":"-"};

/* ---------- the text as pieces, each with its place in the text ---------- */
function lex(raw,o){ const L=[], V=o.vars||{}, names=[]; Object.keys(V).forEach(k=>(V[k].names||[k]).forEach(n=>{ n=M.plain(n); if(n) names.push([n,k]); })); names.sort((a,b)=>b[0].length-a[0].length); let i=0; const N=raw.length;
  const last=()=>{ for(let j=L.length-1;j>=0;j--) if(L[j].k!=="sp") return L[j]; return null; }, first=()=>{ const p=last(); return !p||/^[(=/o]$/.test(p.k); };
  const nameAt=i=>{ let best=null, two=false; for(const [n,k] of names){ if(best&&n.length<best.n) break; const m=match(raw,i,n); if(!m) continue; /* Na+ is a name only when nothing but an operator comes next, so Na+Cl is a sum */ if(/[+-]$/.test(n)&&/^\s*[A-Za-z\d(Δ∆]/.test(raw.slice(m.e))) continue; if(!best||m.exact&&!best.exact) { best={...m,v:k,n:n.length}; two=false; } else if(best.v!==k&&best.exact===m.exact) two=true; } return best&&!two?best:null; };
  const isTimes=i=>TIMES.test(raw.slice(i))||/[×*•⋅]/.test(raw[i])||/^[xX·](?![A-Za-z])/.test(raw.slice(i));
  while(i<N){ const c=raw[i]; if(/\s/.test(c)){ let j=i; while(j<N&&/\s/.test(raw[j])) j++; L.push({k:"sp",s:i,e:j}); i=j; continue; }
    if(c==="["&&!o.chain){ const v=nameAt(i); if(v){ L.push({k:"v",v:v.v,s:i,e:v.e}); i=v.e; continue; } } if("([".includes(c)){ L.push({k:"(",s:i,e:++i}); continue; } if(")]".includes(c)){ L.push({k:")",s:i,e:++i}); continue; } if(c==="="||c==="≈"){ L.push({k:"=",s:i,e:++i}); continue; } { const a=/^(?:[-–—]+>|→)/.exec(raw.slice(i)); if(a){ L.push({k:"=",ar:1,s:i,e:i+=a[0].length}); continue; } } if(c==="/"||c==="÷"){ L.push({k:"/",s:i,e:++i}); continue; }
    if(c==="^"||/[⁰¹²³⁴-⁹⁻]/.test(c)){ const m=/^(?:\^\s*[-+−–]?\s*(?:\d+\.?\d*|\.\d+)?|[⁰¹²³⁴-⁹⁻]+)/.exec(raw.slice(i)); L.push({k:"^",s:i,e:i+=m[0].length,n:parseFloat(M.plain(m[0]))}); continue; }
    const neg=/[-−–]/.test(c)&&first()&&/^[-−–]\s*[\d.]/.test(raw.slice(i)), at=neg?i+/^[-−–]\s*/.exec(raw.slice(i))[0].length:i;
    if(/\d/.test(raw[at])||raw[at]==="."&&/\d/.test(raw[at+1]||"")){ NUM.lastIndex=at; const m=NUM.exec(raw), e=at+m[0].length, q={k:"q",s:i,n:e,at,t:raw.slice(i,e).replace(/,/g,"").replace(/^[−–]\s*/,"-")}; let j=e, seen=false;
      while(j<N){ const x=raw[j], nx=raw.slice(j+1).replace(/^\s+/,""); if(/[=≈→√()[\]×,+]/.test(x)||TIMES.test(raw.slice(j))&&/[xX*·•⋅]/.test(raw.slice(j).trim()[0])&&(!/[*·•⋅]/.test(raw.slice(j).trim()[0])||!/^[A-Za-z]/.test(raw.slice(j).trim().slice(1)))) break; if(/[*·•⋅]/.test(x)&&!(seen&&/^[A-Za-z°]/.test(nx))) break; if(x==="-"&&/half$/i.test(raw.slice(0,j))&&/^li/i.test(raw.slice(j+1))){ j++; continue; } if(/[-−–]/.test(x)&&!(seen&&/\d/.test(raw[j+1]||"")&&/[A-Za-z^]/.test(raw[j-1]))) break; if(x==="÷") break;
        if(x==="/"){ const u=/^\(\s*[A-Za-z°][A-Za-z°·*\s⋅]*\)/.exec(nx); if(!seen||!(u||/^[A-Za-z°μ]/.test(nx))) break; if(u){ j=raw.indexOf(")",j)+1; continue; } }
        if(/[\d.]/.test(x)&&(!seen||/\s/.test(raw[j-1]))) break; if(!seen&&!/\s/.test(x)){ if(!/[A-Za-z°%μΔ∆]/.test(x)) break; if(!o.chain){ const v=nameAt(j), w=/^[A-Za-z°%μ]+/.exec(raw.slice(j)), un=w&&(o.units||[]).some(u=>u.toLowerCase().startsWith(w[0].toLowerCase())||w[0].toLowerCase()===u.toLowerCase().split(/[/·]/)[0]); if(v&&!un||!w) break; } seen=true; } j++; }
      while(j>e&&/\s/.test(raw[j-1])) j--; q.e=seen?j:e; q.r=raw.slice(e,q.e).trim(); L.push(q); i=q.e; continue; }
    { const f=/^(?:(log|ln|sqrt)(?![A-Za-z])|√)/i.exec(raw.slice(i)); if(f){ L.push({k:"f",f:f[1]?f[1].toLowerCase():"sqrt",s:i,e:i+=f[0].length}); continue; } }
    const v=o.chain?null:nameAt(i); /* x is a name when there is nothing in front of it to multiply */ if(!v&&/[xX]/.test(c)&&first()&&!/[A-Za-z]/.test(raw[i+1]||"")){ L.push({k:"w",s:i,e:++i}); continue; }
    if(!v&&isTimes(i)&&!(o.chain&&/^[xX][a-z]/.test(raw.slice(i)))){ L.push({k:"o",o:"×",s:i,e:++i}); continue; } if(!v&&/[-+−–]/.test(c)){ L.push({k:"o",o:OP[c],s:i,e:++i}); continue; }
    /* letters go on after the name: it is another word, such as "mass" when m is a symbol */
    if(v){ const g=/^\s*/.exec(raw.slice(v.e))[0].length, j=v.e+g; if(!(j<N&&(/[a-z]/.test(raw[j])&&!g||/[A-Za-z]/.test(raw[j])&&/^Δ/.test((o.vars[v.v]||{}).h||v.v))&&!nameAt(j)&&!isTimes(j))){ L.push({k:"v",v:v.v,s:i,e:v.e}); i=v.e; continue; } }
    { const D=/^(?:delta\s*|[Δ∆△]\s*|d(?=[A-Z]))/i.exec(raw.slice(i)), isD=!!D&&!/^D[A-Z]/.test(raw.slice(i)); let j=i+1; if(isD) j=i+D[0].length; const st=j; while(j<N&&!/[=()[\]/÷×*]/.test(raw[j])){ if(/\s/.test(raw[j])){ let z=j; while(z<N&&/\s/.test(raw[z])) z++; if(z>=N||!/[A-Za-z]/.test(raw[z])||isTimes(z)||!isD||nameAt(z)&&j>st+1&&!/^\s*$/.test(raw.slice(st,j))) break; j=z; continue; } if(/[-+−–]/.test(raw[j])&&!(isD&&/^[-+−–](?=\s*(?:[-+−–=)]|$))/.test(raw.slice(j))&&/[A-Za-z\d]/.test(raw[j-1])&&!/\s/.test(raw[j-1])&&/[a-z]/.test(raw[j-1]))) break; if(!/[A-Za-z\d_^{}Δ∆₀-₉⁰¹²³⁴-⁹⁺⁻ₐ°%.'+\-−–]/.test(raw[j])) break; j++; } L.push({k:"w",s:i,e:j,d:isD}); i=j; } }
  return L; }

/* ---------- what belongs together: brackets, and what is above and below each / ---------- */
function build(L){ let i=0; const stop=t=>t.k==="o"||t.k==="=";
  const seq=depth=>{ const out=[]; while(i<L.length){ const t=L[i]; if(t.k===")"){ if(depth) break; out.push({...t,k:"x"}); i++; continue; } if(t.k==="("){ out.push(group()); continue; }
      if(t.k==="/"){ i++; let j=out.length; while(j>0&&!stop(out[j-1])) j--; while(j<out.length&&out[j].k==="sp") j++; const a=out.splice(j), b=[]; while(i<L.length&&!stop(L[i])&&L[i].k!==")"&&L[i].k!=="/"){ if(L[i].k==="sp"&&i+1<L.length&&(stop(L[i+1])||L[i+1].k===")"||L[i+1].k==="/")) break; b.push(L[i].k==="("?group():L[i++]); } out.push({k:"/",a,b,at:t.s,s:a[0]?a[0].s:t.s,e:b.length?b[b.length-1].e:t.e}); continue; }
      out.push(t); i++; } return out; };
  const group=()=>{ const o=L[i++], body=seq(1); let c=-1, e=body.length?body[body.length-1].e:o.e; if(i<L.length&&L[i].k===")"){ c=L[i].s; e=L[i].e; i++; } return {k:"g",s:o.s,e,c,body}; };
  return seq(0); }

/* ---------- the pieces as a formula tree: {k:"q"} number, {k:"v"} symbol, {k:"*" "/" "+" "-" "^"}. {err,s,e} when something is missing ---------- */
const real=l=>l.filter(t=>t.k!=="sp"), bad=(err,t)=>({err,s:t?t.s:0,e:t?t.e:0});
function tree(list,where,raw){ const T=real(list); if(!T.length) return bad("empty",where); let v=null, sign=null, cur=null, i=0, op=null; const flush=()=>{ v=v?{k:sign,a:v,b:cur}:sign==="-"?{k:"-",a:{k:"n",n:0,t:""},b:cur}:cur; cur=null; };
  for(;i<T.length;i++){ const t=T[i]; if(t.k==="o"){ if(t.o==="×"){ if(!cur||op) return bad("op",t); op=t; continue; } if(op) return bad("op",op); if(cur) flush(); else if(sign||v||t.o==="+") return bad("op",t); sign=t.o; continue; }
    let x; if(t.k==="q") x={k:"q",q:t}; else if(t.k==="v") x={k:"v",v:t.v,s:t.s,e:t.e}; else if(t.k==="g"){ x=tree(t.body,t,raw); if(!x.err) x={...x,g:true}; } else if(t.k==="/"){ const a=tree(t.a,{s:t.at,e:t.at+1},raw), b=tree(t.b,{s:t.at,e:t.at+1},raw); x=a.err?a:b.err?b:{k:"/",a,b}; } else if(t.k==="f"){ /* log and √ belong to the next number, symbol or bracket */ const n=T[i+1]; if(!n||!/^[qvgw/]$/.test(n.k)) return bad("op",t); const a=tree([n],t,raw); if(a.err) return a; i++; x={k:"f",f:t.f,a,g:true}; } else if(t.k==="w"&&raw!=null&&/[A-Za-zΔ∆△%]/.test(raw[t.s])) x={k:"w",name:raw.slice(t.s,t.e),s:t.s,e:t.e}; else if(t.k==="^"){ if(!cur||op||!isFinite(t.n)) return bad("op",t); const f=cur.k==="*"&&!cur.g?cur:null; if(f) f.b={k:"^",a:f.b,n:t.n}; else cur={k:"^",a:cur,n:t.n}; continue; } else return bad(t.k==="w"?"word":"bracket",t);
    if(x.err) return x; cur=cur?{k:"*",a:cur,b:x,...(op?{x:1}:{})}:x; op=null; }
  if(op) return bad("op",op); if(!cur) return bad("op",T[T.length-1]); flush(); return v; }

/* ---------- the view ---------- */
function draw(raw,P,vars,at,sel,wrong,cut){ const CUR='<b class="ml-cur"></b>', on=(s,e)=>at!=null&&at>s&&at<=e?CUR:"";
  const ch=(i,h,n=1,c="")=>{ const k=[c,sel&&i>=sel[0]&&i<sel[1]?"sel":"",wrong&&i>=wrong[0]&&i<wrong[1]?"no":"",cut&&cut.some(r=>i>=r[0]&&i<r[1])?"cut":""].filter(Boolean).join(" "); return `<i data-i="${i}" data-n="${n}"${k?` class="${k}"`:""}>${h}</i>`+on(i,i+n); }, gap=(s,e)=>{ let h=""; for(let i=s;i<e;i++) h+=on(i,i+1); return h; }, txt=(s,e,f)=>{ let h=""; for(let i=s;i<e;i++) h+=ch(i,f?f(raw[i]):esc(raw[i])); return h; };
  const mi=c=>/[-–]/.test(c)?MINUS:esc(c), number=(s,e)=>{ const t=raw.slice(s,e), m=/^(.*?)(\s*)([x×*·]\s*10|[eE])(\s*\^?\s*)([-+−–⁻]?[\d⁰¹²³⁴-⁹]*)$/.exec(t); if(!m) return txt(s,e,mi); let p=s+m[1].length, h=txt(s,p,mi)+gap(p,p+=m[2].length); h+=ch(p,"\u2009×\u200910",m[3].length); p+=m[3].length; return h+`<sup>${gap(p,p+m[4].length)}${txt(p+m[4].length,e,c=>mi(plainChar(c)))}</sup>`; };
  /* what follows a number: digits go up in a unit and down in a substance */
  const label=(s,e)=>{ let h="", sub=false, word=false; for(let i=s;i<e;){ const c=raw[i]; if(/\s/.test(c)){ if(word) sub=true; h+=ch(i++,"&nbsp;"); continue; } word=true; if(c==="^"||/\d/.test(c)&&/[A-Za-z)\]^]/.test(raw[i-1]||"")){ let j=i, g=""; if(c==="^"){ g=gap(i,i+1); j++; } const b=j; while(j<e&&/[-−–\d]/.test(raw[j])) j++; h+=sub&&c!=="^"?`<sub>${g}${txt(b,j)}</sub>`:`<sup>${g}${txt(b,j,mi)}</sup>`; i=j; continue; } h+=ch(i,/[*·•⋅]/.test(c)?"·":/[₀-₉]/.test(c)?`<sub>${low(c)}</sub>`:esc(c)); i++; } return h; };
  const delta=(s)=>{ const m=/^delta/i.exec(raw.slice(s)); return m?[ch(s,"Δ",5),s+5]:[ch(s,"Δ"),s+1]; };
  /* a symbol: its letter, and the rest as a subscript */
  const symbol=(s,e,sub,d)=>{ let h="", p=s; if(d){ [h,p]=delta(s); while(p<e&&skip(raw[p])) h+=gap(p,++p); } if(!sub) return h+txt(p,e); if(p<e) h+=ch(p,esc(raw[p])),p++; let g=""; let first=true; for(;p<e;p++){ const c=raw[p]; if(/[_{}^]/.test(c)||first&&/\s/.test(c)){ g+=gap(p,p+1); continue; } first=false; const z=p===e-1&&/[-+−–]/.test(c)&&/[A-Za-z\d]/.test(raw[p-1]); g+=ch(p,z?`<sup>${mi(c)}</sup>`:/\s/.test(c)?"&nbsp;":/[₀-₉]/.test(c)?low(c):esc(c)); } return h+(g?`<sub>${g}</sub>`:""); };
  const list=l=>l.map(node).join(""), hole=(i,on2)=>`<i data-i="${i}" data-n="0" class="ml-hole"></i>${on2?CUR:""}`;
  const node=t=>{ switch(t.k){
    case "sp": return txt(t.s,t.e,()=>" "); case "=": return `<span class="ml-o">${t.ar?ch(t.s,"→",t.e-t.s):ch(t.s,esc(raw[t.s]))}</span>`; case "f": return `<span class="ml-w">${t.f==="sqrt"?ch(t.s,"√",t.e-t.s):txt(t.s,t.e)}</span>`; case "o": return `<span class="ml-o">${ch(t.s,t.o==="-"?MINUS:t.o)}</span>`;
    case "x": return ch(t.s,esc(raw[t.s])); case "^": return `<sup>${raw[t.s]==="^"?gap(t.s,t.s+1)+txt(t.s+1,t.e,mi):txt(t.s,t.e,plainChar)}</sup>`;
    case "q": return `<span class="ml-q">${number(t.s,t.n)}${label(t.n,t.e)}</span>`;
    case "v": { const h=(vars[t.v]||{}).h||t.v, d=/^\s*Δ/.test(h)&&/^(?:delta|[dΔ∆△])/i.test(raw.slice(t.s,t.e)), word=/^[A-Za-z ]{4,}$/.test(h); return `<span class="ml-v">${symbol(t.s,t.e,/<sub>/.test(h)&&(d||!/Δ/.test(h))&&!word,d)}</span>`; }
    case "w": return `<span class="ml-v">${symbol(t.s,t.e,t.d,t.d)}</span>`;
    case "g": return `<span class="ml-g">${ch(t.s,"",1,"l")}<span class="ml-in">${list(t.body)}</span>${t.c<0?"":ch(t.c,"",1,"r")}</span>`;
    case "/": return `<span class="ml-f"><span>${t.a.length?list(t.a):hole(t.at)}</span><span>${at===t.at+1&&t.b.length?CUR:""}${t.b.length?list(t.b):hole(t.at+1,at===t.at+1)}</span></span>`; } return ""; };
  return (at===0?CUR:"")+list(P); }

M.reader=o=>raw=>{ const L=lex(raw,o), P=build(L), sides=[[]], eq=[]; P.forEach(t=>{ if(t.k==="="){ eq.push(t); sides.push([]); } else sides[sides.length-1].push(t); });
  return {raw,tokens:L,eq,sides,trees:()=>sides.map((s,i)=>tree(s,eq[i]||eq[i-1],o.free?raw:null)),html:(at,sel,wrong,cut)=>draw(raw,P,o.vars||{},at,sel,wrong,cut)}; };

/* ---------- the line ---------- */
let serial=0;
M.line=(host,o)=>{ const el=document.createElement("div"), id="ml"+(++serial); el.className="ml"+(o.cls?" "+o.cls:""); el.innerHTML=`<div class="ml-view" aria-hidden="true"></div><input id="${id}" type="text" maxlength="${o.max||240}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-nofmt data-nomath aria-label="${esc(o.label||"Type here")}">`; host.append(el);
  const i=el.querySelector("input"), v=el.querySelector(".ml-view"); let wrong=null, cut=null, touch=false, pull=null; i.value=o.value||"";
  const paint=()=>{ const on=document.activeElement===i, a=i.selectionStart, b=i.selectionEnd; v.innerHTML=o.read(i.value).html(on&&a===b?a:null,on&&a!==b?[a,b]:null,wrong,cut)||""; el.classList.toggle("on",on); /* a wide fraction gets smaller letters, so it stays inside the box */ v.style.fontSize=""; v.classList.remove("tight"); if(v.scrollWidth>v.clientWidth+1){ const f=parseFloat(getComputedStyle(v).fontSize); v.style.fontSize=Math.max(12,Math.floor(f*v.clientWidth/v.scrollWidth*2-1)/2)+"px"; /* still too wide: long parts may break */ if(v.scrollWidth>v.clientWidth+1) v.classList.add("tight"); } };
  /* the place in the text that is closest to a point */
  const charAt=(x,y)=>{ let b=null; v.querySelectorAll("i").forEach(c=>{ const r=c.getBoundingClientRect(); if(!r.width&&!r.height) return; const dy=Math.max(r.top-y,0,y-r.bottom), dx=x-(r.left+r.width/2), d=Math.abs(dx)+dy*4; if(!b||d<b.d) b={d,i:+c.dataset.i+(dx>0?+c.dataset.n:0)}; }); return b?b.i:0; };
  /* did the cursor move to another row of the fraction, or only stay in its own row? */
  const moved=(a,b,r)=>{ if(a===b) return false; const c=v.querySelector(".ml-cur"), q=c&&c.getBoundingClientRect(); return !!q&&Math.abs(q.top-r.top)>6; };
  const pick=(a,b)=>{ i.setSelectionRange(Math.min(a,b),Math.max(a,b),b<a?"backward":"forward"); paint(); };
  el.addEventListener("pointerdown",e=>{ touch=e.pointerType==="touch"; if(e.button||touch) return; e.preventDefault(); i.focus({preventScroll:true}); const c=charAt(e.clientX,e.clientY); pull={a:e.shiftKey?i.selectionStart:c,id:e.pointerId}; el.setPointerCapture&&el.setPointerCapture(e.pointerId); pick(pull.a,c); });
  el.addEventListener("mousedown",e=>{ if(!touch) e.preventDefault(); });
  el.addEventListener("pointermove",e=>{ if(pull&&pull.id===e.pointerId){ if(!(e.buttons&1)) pull=null; else pick(pull.a,charAt(e.clientX,e.clientY)); } }); ["pointerup","pointercancel"].forEach(k=>el.addEventListener(k,()=>{ pull=null; }));
  el.addEventListener("click",e=>{ if(touch){ const c=charAt(e.clientX,e.clientY); pick(c,c); } }); el.addEventListener("dblclick",()=>pick(0,i.value.length));
  document.addEventListener("selectionchange",function f(){ if(!el.isConnected){ document.removeEventListener("selectionchange",f); return; } if(document.activeElement===i) paint(); });
  ["focus","blur","keyup"].forEach(k=>i.addEventListener(k,()=>setTimeout(paint,0)));
  i.addEventListener("input",()=>{ wrong=cut=null; paint(); o.onInput&&o.onInput(i.value); });
  i.addEventListener("keydown",e=>{ if(e.key==="Enter"){ e.preventDefault(); e.stopPropagation(); if(!e.isComposing) o.onEnter&&o.onEnter(); } else if(/^Arrow(Up|Down)$/.test(e.key)&&!e.shiftKey){ const c=v.querySelector(".ml-cur"); if(!c) return; e.preventDefault(); const r=c.getBoundingClientRect(), n=charAt(r.left,e.key==="ArrowUp"?r.top-r.height*.8:r.bottom+r.height*.8), was=i.selectionStart; pick(n,n); if(o.onLeave&&!moved(was,n,r)) o.onLeave(e.key==="ArrowUp"?-1:1); } });
  paint(); return {el,input:i,paint,get value(){ return i.value; },set:t=>{ i.value=t; wrong=cut=null; paint(); },focus:()=>i.focus({preventScroll:true}),wrong:r=>{ wrong=r; paint(); },cut:r=>{ cut=r; paint(); }}; };
})();
