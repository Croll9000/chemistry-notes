/* work.js: AS.WORK, one look for worked examples and given values.
   It reads the same steps the pages already use: [["Write down Boyle’s law.", "P₁V₁ = P₂V₂"], ["Substitute and solve.", "… → V₂ = 1.60 L"], …]
   and works out the layout: a table for given values, one line for each piece of work with the equals signs lined up,
   the formula in the yellow box, words in the text font, and the final answer marked.

   AS.WORK.mount(element, {ask:"What is the new volume?", steps:[[words, math], …], one:true, answer:false, enr:true})
     one: show the steps one at a time.  answer:false: don't mark the last line as the answer.
   AS.WORK.tabs(element, [{label, title, steps, enr}, …])   several examples, one showing at a time (same list as S.workedTabs)
   AS.WORK.given(element, {title:"Given", rows:[["Mass of NaCl","m","25.0 g"], …]})   given values that stay on the page. "?" is the unknown
   AS.WORK.use()   draw every S.worked and S.workedTabs example on the page this way
   In the math: "÷" or a wf span makes a fraction, " → " or ", so " or "; " starts a new line, AS.WORK.cf("5280 feet","1 mile") is a conversion factor,
   and {mile} inside it is a unit that cancels. */
(function(){ const A=window.AS=window.AS||{}, W=A.WORK={};
const plain=h=>h.replace(/<[^>]+>/g,"").replace(/\s+/g," ").trim();
const UNITS=/^(mol|atm|cal|kcal|kpa|torr|mile|miles|foot|feet|inch|inches|min|molecules|atoms|ions|dozen|gal|calorie|calories|sec|hour|hours|day|days|year|years|log|sin)$/i;
const words=t=>(t.match(/(?<![A-Za-z₀-₉])[A-Za-z]?[a-z’]{2,}(?![A-Za-z₀-₉])/g)||[]).filter(w=>w.length>2&&!UNITS.test(w));
const prose=h=>{ const t=plain(h), w=words(t); return !/ [=≈] /.test(t)&&(/ (is|are|will|stays) /.test(t)||w.length>2||w.length>1&&!/ [+×→⇌−] |^[A-Za-z0-9]+: /.test(t)||w.length>0&&/^[A-Za-z ,’'.:•-]+$/.test(t)&&w.join("").length>=t.replace(/[^A-Za-z]/g,"").length*.6); };

/* about how many characters wide it is: a fraction is as wide as its longer part */
const wide=h=>{ let t=h, m; const re=/<span class=["']?(?:wf|cx-frac|fr)["']?><span[^>]*>((?:(?!<\/?span)[\s\S])*)<\/span><span[^>]*>((?:(?!<\/?span)[\s\S])*)<\/span><\/span>/; while((m=t.match(re))) t=t.replace(m[0],()=>plain(m[1]).length>plain(m[2]).length?m[1]:m[2]); return plain(t).length; };

/* cut a line at the places where test(rest, before) returns a length, but never inside a tag or parentheses */
function cut(h,test){ const out=[]; let d=0, cur="", i=0; while(i<h.length){ const c=h[i];
    if(c==="<"&&/^<\/?[a-z]/i.test(h.slice(i,i+3))){ const j=h.indexOf(">",i), tag=h.slice(i,j+1); if(!/^<br/i.test(tag)) d+=tag[1]==="/"?-1:1; if(/^<br/i.test(tag)&&!d){ out.push(cur); cur=""; } else cur+=tag; i=j+1; continue; }
    const n=d?0:test(h.slice(i),cur); if(n){ out.push(cur); cur=""; i+=n; continue; }
    if(c==="("||c==="[") d++; if((c===")"||c==="]")&&d) d--; cur+=c; i++; }
  out.push(cur); return out.map(x=>x.trim()).filter(Boolean); }
const at=re=>rest=>{ const m=rest.match(re); return m?m[0].length:0; };
const sym=/^,\s+(?=(?:<[^>]+>|[^,;=<]){1,40} = )/;

function lines(h){
  let L=cut(h,(r,b)=>{ let m; if(/:$/.test(b)&&(m=r.match(/^\s+(?=[\s\S]* = )/))&&(words(plain(b)).length>2||/ (has|is|are) /.test(plain(b)))) return m[0].length; if((m=r.match(/^;\s+|^\s+·\s+/))) return m[0].length;
    if((m=r.match(/^,?\s+so\s+|^,\s+(?=which )/))) return / [=≈<>] |&[lg]t;/.test(plain(b))||/→/.test(b)?m[0].length:0;
    if((m=r.match(sym))) return / = /.test(plain(b)+" ")?m[0].length:0;
    if((m=r.match(/^\.\s+(?=[A-Z])/))) return /[:=]/.test(plain(b))&&!/\d$/.test(plain(b))&&/^\.\s+(?:<[^>]+>|[A-Za-z₀-₉]){1,30}(?::| = )|^\.\s+Na /.test(r)?m[0].length:0;
    return 0; });
  /* "x = … → x = …" is one line of work after another. An arrow in a chemical equation stays */
  return L.flatMap(x=>{ const s=cut(x,at(/^\s*→\s*/)); return s.length>1&&s.slice(1).every(y=>/ = /.test(plain(y)))&&(/ = /.test(plain(s[0]))||words(plain(s[0])).length>1||/^[A-Z][a-z]{6,}$/.test(plain(s[0]))||/ \(/.test(plain(s[0])))?s:[x]; }).map(x=>x.replace(/\.$/,m=>/\d\.$/.test(plain(x))?m:prose(x)?m:"")); }

/* a note at the end: (exothermic) */
const noteOf=h=>{ const m=h.match(/^([\s\S]+?)\s*\(([^()]*(?:\([^()]*\)[^()]*)*)\)$/); if(!m||/\d\($|[A-Za-z₀-₉]$/.test(m[1])&&!/\s\([^()]*(?:\([^()]*\)[^()]*)*\)$/.test(h)) return [h,""]; const t=plain(m[2]); return words(t).length||/ = /.test(t)?[m[1].trim(),m[2]]:[h,""]; };

/* pieces that never break in the middle: each term, or each pair of parentheses */
const soft=rest=>{ const p=[]; let d=0, cur="";
  for(let i=0;i<rest.length;){ const c=rest[i]; if(c==="<"&&/^<\/?[a-z]/i.test(rest.slice(i,i+3))){ const j=rest.indexOf(">",i), tag=rest.slice(i,j+1); if(!d&&cur&&/^<span class=["']?(cf|wo-cf)/.test(tag)){ p.push(cur,""); cur=""; } d+=tag[1]==="/"?-1:/^<br/.test(tag)?0:1; cur+=tag; i=j+1; continue; }
    const m=!d&&rest.slice(i).match(/^\s+(?=[×+−→⇌]\s)/); if(m&&cur){ p.push(cur); cur=""; i+=m[0].length; continue; }
    if(!d&&c==="("&&/\)$|<\/span>$/.test(cur)){ p.push(cur,""); cur=""; }
    if(c==="("||c==="[") d++; if((c===")"||c==="]")&&d) d--; cur+=c; i++; }
  p.push(cur); let glue=false, o=""; p.forEach(x=>{ if(x===""){ glue=true; return; } o+=(o?(glue?"<wbr>":" "):"")+`<span class="wo-1${words(plain(x)).length>2?" wo-1w":""}">${x}</span>`; glue=false; }); return o; };

const QM='<b class="wo-q">?</b>';
/* words in the text font and upright operators, inside a finished piece of math */
function letters(root){ const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT), L=[]; while(w.nextNode()) L.push(w.currentNode);
  L.forEach(n=>{ if(n.parentElement.closest("sub,sup,.wo-w,.wo-q,.wo-p,.wo-n,svg")) return; const s=n.data, re=/((?:(?:at|of|in|a|an|the|is|to|by|on|or|per|no) )*[A-Za-z]?[a-z’-]{2,}(?:(?: (?:at|of|in|a|an|is|to|by|on))* [a-z’-]{3,})*(?: (?:at|of|in|is|to|by|on)(?= |$))*)(?![A-Za-z₀-₉])|((?<=[ \u2009]|^)(?:of|in|at|to|per|and|from|for)(?= |$))|([=+−×÷≈→⇌<>·])/g; let m, i=0; const f=document.createDocumentFragment(); let any=false;
    while((m=re.exec(s))){ if(m[1]){ if(/[A-Za-z₀-₉]/.test(s[m.index-1]||"")||!words(m[1]).length||/\d\s*$/.test(s.slice(0,m.index))&&UNITS.test(m[1])) continue; }
      f.append(s.slice(i,m.index)); const e=document.createElement("span"); e.className=m[1]||m[2]?"wo-w":/[→⇌]/.test(m[3])?"wo-ar":/^[×+−]$/.test(m[3])&&/^ /.test(s.slice(re.lastIndex))?"wo-o wo-b":m[3]==="·"?"wo-o wo-dot":"wo-o"; e.textContent=m[0]; f.append(e); i=m.index+m[0].length; any=true; }
    if(any){ f.append(s.slice(i)); n.replaceWith(f); } }); }

/* one line of math as cells of a grid: left side | = | right side */
function row(h,o){ const [body,note]=noteOf(h), nt=note?` <span class="wo-n">${note}</span>`:"";
  if(prose(h)) return `<div class="wo-p${o.end?" wo-end":""}">${h}</div>`;
  const rel=[], s=cut(body,r=>{ const m=r.match(/^\s+([=≈])\s+/); if(m) rel.push(m[1]); return m?m[0].length:0; });
  if(/^= /.test(plain(body))){ s[0]=s[0].replace(/^\s*=\s*/,""); s.unshift(""); rel.unshift("="); }
  if(s.length<2){ const c=cut(body,at(/^:\s+/)); if(c.length===2&&!/[=]/.test(plain(body))&&plain(c[0]).length<18) return `<div class="wo-l wo-c">${c[0]}:</div><div class="wo-r wo-2">${o.end?`<span class="wo-end">${soft(c[1])}</span>`:soft(c[1])}${nt}</div>`;
    return `<div class="wo-r wo-3">${o.end?`<span class="wo-end">${soft(body)}</span>`:soft(body)}${nt}</div>`; }
  if(o.formula) return `<div class="wo-3"><span class="wo-f">${s.map((x,i)=>`${i?` ${rel[i-1]} `:""}<span class="wo-1">${x}</span>`).join("")}</span>${nt}</div>`;
  if(o.only&&o.end&&s.length===2&&s[0]&&wide(s[0])<20&&!/^[\d(−]| [×÷+−] /.test(plain(s[0]))&&plain(body).length<44) return `<div class="wo-3"><span class="wo-end">${s[0]} ${rel[0]} ${soft(s[1].replace(/^\?$/,QM))}</span>${nt}</div>`;
  /* a long chain of equals signs goes down the page, one step on each line */
  const big=wide(s[0])>13&&wide(body)>30||wide(s[0])>8&&(wide(body)>38||o.big)?wide(s[0])>32||wide(body)>50?" wo-big wo-own":" wo-big":/class=["']?(?:cf|wo-cf)/.test(s[0])?" wo-mid":"", long=s.length>2&&wide(body)>36, R=s.slice(1).map((x,i,a)=>({r:rel[i],h:x==="?"?QM:o.end&&i===a.length-1?`<span class="wo-end">${soft(x)}</span>`:soft(x)}));
  if(!long) return `<div class="wo-l${big}">${big?soft(s[0]):s[0]}</div><div class="wo-e">${rel[0]}</div><div class="wo-r">${R.map((x,i)=>`${i?` <span class="wo-1">${x.r}</span> `:""}${x.h}`).join("")}${nt}</div>`;
  return R.map((x,i)=>`<div class="wo-l${i?" wo-no":big}">${i?"":big?soft(s[0]):s[0]}</div><div class="wo-e">${x.r}</div><div class="wo-r">${x.h}${i===R.length-1?nt:""}</div>`).join(""); }

/* ---------- given values ---------- */
const NAMES={P:"Pressure",V:"Volume",T:"Temperature",n:"Moles",r:"Rate",m:"Mass"};
function givens(h,ask){ let cap=""; const mc=h.match(/^([A-Z][A-Za-z ]{2,20}): (?=[A-Z](?:[₁₂]|<sub>[^<]*<\/sub>)? = )/); if(mc){ cap=mc[1]; h=h.slice(mc[0].length); }
  const ps=cut(h,(r,b)=>{ const m=r.match(/^[,;]\s+/)||(/ = .*[A-Za-z%]$/.test(plain(b))&&r.match(/^\.\s+(?=[A-ZΔ](?:[₀-₉a-z]|<[^>]+>)* = )/)); return m?m[0].length:0; });
  const rows=ps.map(p=>{ const i=cut(p,at(/^\s+=\s+/)); return i.length===2?{s:i[0],v:i[1]}:i.length>2?{s:i[0],v:i.slice(1).join(" = ")}:{s:"",v:i[0]}; });
  if(!rows.some(r=>/^\?/.test(r.v))&&!(ask&&rows.length>1&&rows.every(r=>r.s))) return null;
  rows.forEach(r=>{ const [v,n]=noteOf(r.v), m=v.match(/^\?\s+(.+)$/); r.n=m?m[1]:n; r.v=/^\?/.test(v)?QM:v; });
  const id=r=>{ const m=r.s.match(/^(?:<i[^>]*>)?([A-Za-z])(?:<\/i>)?(?:<sub>([12ab])<\/sub>|([₁₂]))$/); return m?{k:m[1],i:/[1a₁]/.test(m[2]||m[3])?0:1,ab:/[ab]/.test(m[2]||"")}:null; };
  const I=rows.map(id), top=cap?`<div class="wo-cap">${cap}</div>`:"";
  if(I.every(Boolean)&&new Set(I.map(x=>x.ab)).size===1&&I.some(x=>x.i)&&I.some(x=>!x.i)){ const ks=[...new Set(I.map(x=>x.k))], get=(k,i)=>rows[I.findIndex(x=>x.k===k&&x.i===i)], name=k=>k==="M"?(/mol/.test(plain((get(k,0)||get(k,1)).v))?"Molar mass":"Molarity"):NAMES[k]||k, cell=r=>r?`${r.s} = ${r.v}`:"", ns=rows.filter(r=>r.n).map(r=>`<div class="wo-n">${r.n}</div>`).join("");
    return `<table class="wo-g wo-g2"><thead><tr><td></td>${(I[0].ab?["Acid","Base"]:[`Initial${cap?` <span class="wo-at">(${cap.replace(/^At /,"at ")})</span>`:""}`,"Final"]).map(x=>`<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${ks.map(k=>`<tr><th scope="row">${name(k)}</th><td>${cell(get(k,0))}</td><td>${cell(get(k,1))}</td></tr>`).join("")}</tbody></table>${ns}`; }
  return `${top}<table class="wo-g"><tbody>${rows.map(r=>r.s?`<tr><th scope="row">${r.s}</th><td class="wo-e">=</td><td>${r.v}${r.n?` <span class="wo-n">${r.n}</span>`:""}</td></tr>`:`<tr><th></th><td class="wo-e"></td><td>${r.v}</td></tr>`).join("")}</tbody></table>`; }

/* ---------- "Initial: …, … Change: …, … Equilibrium: …, …" is a table ---------- */
function ice(h,eq){ const m=h.match(/^I(?:nitial)?: ([\s\S]+?)(?:\.| ·)\s+C(?:hange)?: ([\s\S]+?)(?:\.| ·)\s+E(?:quilibrium)?: ([\s\S]+)$/); if(!m) return null;
  const R=m.slice(1).map(x=>x.split(/,\s+/)); let sp=[]; if(eq) sp=eq.split(/\s*[⇌→]\s*|\s+\+\s+/).map(x=>x.replace(/\((?:aq|g|s|ℓ)\)/g,"").replace(/^\d+(?=[A-Z])/,"").trim()).filter(Boolean); if(sp.length>R[0].length) sp=sp.filter(x=>!/^H(<sub>2<\/sub>|₂)O$/.test(x));
  if(sp.length!==R[0].length) sp=null;
  return `<table class="wo-t">${sp?`<thead><tr><td></td>${sp.map(x=>`<th scope="col">${x}</th>`).join("")}</tr></thead>`:""}<tbody>${["Initial","Change","Equilibrium"].map((n,i)=>`<tr><th scope="row">${n}</th>${R[i].map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>`; }

/* two points for a slope: (x, y) and (x, y) */
function points(h){ const m=h.match(/^\(([^,()]+),\s*([^()]+)\)\s+and\s+\(([^,()]+),\s*([^()]+)\)$/); return m?`<table class="wo-g wo-g2"><thead><tr><td></td><th scope="col"><i>x</i></th><th scope="col"><i>y</i></th></tr></thead><tbody><tr><th scope="row">Point 1</th><td>${m[1]}</td><td>${m[2]}</td></tr><tr><th scope="row">Point 2</th><td>${m[3]}</td><td>${m[4]}</td></tr></tbody></table>`:null; }
/* take away a wrapper span but keep what is inside it */
const unwrap=(h,re)=>{ for(let k=0,m;k<20&&(m=h.match(re));k++){ let i=m.index+m[0].length, d=1; while(d&&i<h.length){ const t=h.slice(i).match(/<\/?span\b[^>]*>/); if(!t) break; i+=t.index; d+=t[0][1]==="/"?-1:1; if(d) i+=t[0].length; } h=h.slice(0,m.index)+h.slice(m.index+m[0].length,i)+h.slice(i+7); } return h; };
/* an italic f leans into the space before it */
const lean=h=>h.replace(/(\d) (?=f)/g,"$1 \u2009");
const RAW=/<(svg|table|img|input|button|div)|class=["']?(hs-|da-|be-chip)/;
/* {unit} cancels */
W.x=u=>`<s class="wo-x">${u}</s>`;
W.cf=(t,b)=>`<span class="wo-cf"><i class="l"></i><span class="wf"><span>${t}</span><span>${b}</span></span><i class="r"></i></span>`;
function math(h,say,ctx){ h=String(h).replace(/&nbsp;/g,"\u00a0").replace(/&thinsp;/g," ").replace(/\{([^{}]+)\}/g,(m,u)=>W.x(u));
  if(RAW.test(h)) return `<div class="wo-raw mth">${h}</div>`;
  h=h.replace(/\u00a0/g," ").replace(/ {2,}/g," ").replace(/÷ \[(\([^\[\]]*\))\]/g,"÷ ($1)").trim();
  h=unwrap(h,/<span class=["']?mth["']?>/); const t=ice(h,ctx.eq)||points(h); if(t) return t;
  if(!/[=]/.test(plain(h))&&/[⇌→]/.test(h)&&/[A-Z]/.test(plain(h))) ctx.eq=h;
  h=A.mathFrac&&!/wo-cf|class=["']?(cf|cx-frac)/.test(h)?A.mathFrac(h):h;
  if(/<br/.test(h)) h=h.replace(/\s*<br>\s*/g,"<br>"); const g=givens(h,/^\s*(list|write down the given|identify the (part|two)|assign gas|sort)/i.test(say)); if(g) return g;
  const L=lines(lean(h)), big=L.some(x=>{ const s=x.split(" = "); return s.length>1&&wide(s[0])>13&&wide(x)>30; }), form=/equation|formula|\blaw\b|expression/i.test(say)&&!/substitut|insert|solve|into|number/i.test(say);
  /* a list of several short values stays on lines of its own */
  return `<div class="wo-m">${L.map((x,i)=>row(x,{big,only:L.length===1,end:ctx.last&&i===L.length-1,formula:form&&/ = /.test(plain(x))&&!/\d\s+(?!×)[A-Za-z°(]/.test(plain(x))&&!prose(x)})).join("")}</div>`; }

/* a number and its unit stay together, and so do both sides of a short equation */
const keep=t=>String(t).replace(/(\d\.?) (?=(?:°C|K|g|kg|mg|mL|L|kPa|atm|mol|moles|mmHg|J|kJ|M|N|s|min|cm|cal)(?![A-Za-z]))/g,"$1\u00a0").replace(/ = (?=[\d−+[?n])/g,"\u00a0=\u00a0");
const clean=t=>keep(String(t).replace(/^\s*Ex(?:ample)?(?: \(enrichment\))?[:.]\s*/,""));
const step1=t=>keep(t).replace(/^\s*(<b>)?\s*Steps?\s+\d+(?:[–-]\d+)?\s*:?\s*(<\/b>)?\s*/i,"");
/* ask: the question. steps: [[words, math], …] */
W.html=(ask,steps,o={})=>{ const chk=/^(check|compare with)/i.test(plain(step1(steps[steps.length-1][0])))&&steps.length>1, end=o.answer===false?-1:steps.length-(chk?2:1), ctx={eq:(String(ask).match(/for ((?:<[^>]+>|[^.<])+⇌(?:<[^>]+>|[^.,<])+)/)||[])[1]};
  const box=document.createElement("div"); box.innerHTML=`<div class="wo${o.enr?" wo-enr":""}"><div class="wo-ask"><span class="wo-tag">Example${/^\s*Ex \(enrichment\)/.test(ask)?" (enrichment)":""}</span>${clean(ask)}</div><ol class="wo-s">${steps.map(([t,m],i)=>{ ctx.last=i===end; return `<li><span class="wo-i" aria-hidden="true">${i+1}</span><div class="wo-say">${step1(t).replace(/\b([xy])-axis/g,'<span class="wo-nb">$1-axis</span>')}</div>${m?`<div class="wo-do">${math(m,plain(step1(t)),ctx)}</div>`:""}</li>`; }).join("")}</ol></div>`;
  box.querySelectorAll(".wo-m,.wo-g td,.wo-g:not(.wo-g2) th,.wo-t td,.wo-t thead th").forEach(letters); return box.innerHTML; };
W.mount=(host,o)=>{ host.innerHTML=W.html(o.ask||o.title,o.steps,o); if(o.enr) host.classList.add("enr-scope"); if(!o.one) return;
  const li=[...host.querySelectorAll(".wo-s>li")], f=document.createElement("div"); f.className="wo-next"; f.innerHTML='<button type="button" class="btn">Show the next step</button><button type="button" class="btn ghost">Show all</button>'; host.firstChild.append(f);
  let n=0; const go=k=>{ for(;n<k&&n<li.length;n++){ li[n].hidden=false; li[n].classList.add("wo-in"); } if(n>=li.length) f.hidden=true; }; li.forEach(x=>x.hidden=true); li.forEach(x=>x.classList.remove("wo-in")); go(1);
  f.children[0].addEventListener("click",()=>{ go(n+1); if(f.hidden){ li[n-1].tabIndex=-1; li[n-1].focus({preventScroll:true}); } }); f.children[1].addEventListener("click",()=>{ go(li.length); li[n-1].tabIndex=-1; li[n-1].focus({preventScroll:true}); }); };
W.tabs=(host,list)=>{ host.innerHTML=`${list.length>1?`<div class="wo-tabs"><span class="wo-tl">Worked examples</span><div class="wo-tb" role="group" aria-label="Worked examples">${list.map((x,i)=>`<button type="button" data-i="${i}">${x.label}${x.enr?' <span class="enr-tag-s">Enrichment</span>':""}</button>`).join("")}</div></div>`:""}<div data-r="w"></div>`;
  const w=host.querySelector('[data-r="w"]'), B=[...host.querySelectorAll(".wo-tb button")], show=i=>{ const x=list[i]; w.innerHTML=W.html(x.title,x.steps,x); w.className=x.enr?"enr-scope":""; B.forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j))); };
  B.forEach((b,i)=>b.addEventListener("click",()=>show(i))); show(0); };
W.given=(host,o)=>{ host.innerHTML=`<div class="wo-gv"><b class="wo-gt">${o.title||"Given"}</b><table class="wo-g wo-g3"><tbody>${o.rows.map(([n,s,v])=>`<tr><th scope="row">${n}</th><td>${s?`${s} =`:""}</td><td>${v==="?"?QM:v}</td></tr>`).join("")}</tbody></table></div>`; host.querySelectorAll("td").forEach(letters); };
W.use=()=>{ const S=A.U6; S.worked=(t,s)=>W.html(t,s); S.workedTabs=W.tabs; };
})();
