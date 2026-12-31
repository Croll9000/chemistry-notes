/* work.js: AS.WORK, one look for worked examples and given values.
   It reads the same steps the pages already use: [["Write down Boyle’s Law.", "P₁V₁ = P₂V₂"], ["Substitute and solve.", "… → V₂ = 1.60 L"], …]
   and works out the layout: a table for given values, one line for each piece of work in the middle of the box,
   the formula in the yellow box, words in the text font, the unknown in red, and the final answer marked.
   Reactions that are added stand above a line with a + sign, and what cancels is crossed out (AS.WORK.sum([reactions], sum, {sign}) by hand).
   Every step keeps its whole sentence. words:"short" gives the steps that most examples share a short name.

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

/* this mark at the start of a line means that it follows from the line above */
const DOWN="\u2193";
/* cut a line at the places where test(rest, before) returns a length, but never inside a tag or parentheses */
function cut(h,test){ const out=[]; let d=0, cur="", i=0; while(i<h.length){ const c=h[i];
    if(c==="<"&&/^<\/?[a-z]/i.test(h.slice(i,i+3))){ const j=h.indexOf(">",i), tag=h.slice(i,j+1); if(!/^<br/i.test(tag)) d+=tag[1]==="/"?-1:1; if(/^<br/i.test(tag)&&!d){ out.push(cur); cur=""; } else cur+=tag; i=j+1; continue; }
    const q=d?0:test(h.slice(i),cur), n=q&&q.n||q; if(n){ out.push(cur); cur=q.mark||""; i+=n; continue; }
    if(c==="("||c==="[") d++; if((c===")"||c==="]")&&d) d--; cur+=c; i++; }
  out.push(cur); return out.map(x=>x.trim()).filter(Boolean); }
const at=re=>rest=>{ const m=rest.match(re); return m?m[0].length:0; };
const sym=/^,\s+(?=(?:<[^>]+>|[^,;=<]){1,40} = )/;

function lines(h){
  let L=cut(h,(r,b)=>{ let m; if(/:$/.test(b)&&(m=r.match(/^\s+(?=[\s\S]* = )/))&&(words(plain(b)).length>2||/ (has|is|are) /.test(plain(b)))) return m[0].length; if((m=r.match(/^;\s+|^\s+·\s+/))&&!/&[lg]t$/.test(b)) return m[0].length;
    if((m=r.match(/^,?\s+so\s+|^,\s+(?=which )/))) return / [=≈<>] |&[lg]t;/.test(plain(b))||/→/.test(b)?{n:m[0].length,mark:DOWN}:0;
    if((m=r.match(sym))) return / = /.test(plain(b)+" ")?m[0].length:0;
    if((m=r.match(/^\.\s+(?=[A-Z])/))) return /[:=]/.test(plain(b))&&!/\d$/.test(plain(b))&&/^\.\s+(?:<[^>]+>|[A-Za-z₀-₉]){1,30}(?::| = )|^\.\s+Na /.test(r)?m[0].length:0;
    return 0; });
  /* "x = … → x = …" is one line of work after another. An arrow in a chemical equation stays */
  return L.flatMap(x=>{ const s=cut(x,at(/^\s*→\s*/)); return s.length>1&&s.slice(1).every(y=>/ = /.test(plain(y)))&&(/ = /.test(plain(s[0]))||words(plain(s[0])).length>1||/^[A-Z][a-z]{6,}$/.test(plain(s[0]))||/ \(/.test(plain(s[0])))?s.map((y,i)=>i?DOWN+y:y):[x]; }).map(x=>x.replace(/\.$/,m=>/\d\.$/.test(plain(x))?m:prose(x)?m:"")); }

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

/* one line of work, in the middle of the box. It stays on one line: --n is its length, and work.css makes a long line a little smaller.
   If that is not enough, it breaks in front of an equals sign */
const red=(h,u)=>u&&h.trim()===u?`<span class="wo-u">${h}</span>`:h;
const inform=(h,u)=>{ if(!u) return h; const k=h.split(/(<[^>]*>)/).join("")&&u.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"), re=new RegExp(`(?<![A-Za-z<\\/&"=])${k}(?![a-z₀-₉]|<sub)`); return h.replace(re,m=>`<span class="wo-u">${m}</span>`); };
const len=h=>Math.round(wide(h)+(h.match(/wo-cf|class=["']?cf/g)||[]).length*2.5+(h.match(/class=["']?wf/g)||[]).length*1.2);
function row(h,o){ const down=h[0]===DOWN?'<div class="wo-dn" aria-hidden="true"></div>':""; h=h.replace(DOWN,""); if(o.end&&down) h=h.replace(/^which simplifies to /,""); const [body,note]=noteOf(h), nt=note?` <span class="wo-n">(${note})</span>`:"";
  if(prose(h)&&down&&!/^which /.test(h)) h=h.replace(/^[a-z](?=[a-z]* )/,c=>c.toUpperCase());
  if(prose(h)) return `${down&&o.end?down:""}<div class="wo-p${o.end?" wo-end":""}">${/^(both|nothing|all |the units|already|no )/i.test(plain(h))&&!o.end?'<span class="wo-ok" aria-hidden="true"></span>':""}${h}</div>`;
  const rel=[], s=cut(body,r=>{ const m=r.match(/^\s+([=≈])\s+/); if(m) rel.push(m[1]); return m?m[0].length:0; }), ln=x=>`${down}<div class="wo-ln" style="--n:${len(h)+(o.end?3:0)}">${x}${nt}</div>`;
  if(/^= /.test(plain(body))){ s[0]=s[0].replace(/^\s*=\s*/,""); s.unshift(""); rel.unshift("="); }
  if(s.length<2) return ln(o.end?`<span class="wo-end">${soft(body)}</span>`:`<span class="wo-sg">${soft(body)}</span>`);
  if(o.formula) return `${down}<div class="wo-ln"><span class="wo-f">${s.map((x,i)=>`${i?` ${rel[i-1]} `:""}<span class="wo-1">${inform(x,o.u)}</span>`).join("")}</span>${nt}</div>`;
  const val=x=>x.replace(/^\?$/,QM);
  /* x = 2.2 M = [Cl₂]: the value is not the last part, so the whole line is the answer */
  if(o.end&&s.length>2&&!/\d/.test(plain(s[s.length-1]).replace(/([A-Za-z)\]])\d+/g,"$1"))) return ln(`<span class="wo-end">${s.map((x,i)=>`${i?` ${rel[i-1]} `:""}${soft(val(x))}`).join("")}</span>`);
  if(o.end&&s.length===2&&s[0]&&wide(s[0])<20&&!/^[\d(−]| [×÷+−] /.test(plain(s[0]))&&plain(body).length<44) return ln(`<span class="wo-end">${s[0]} ${rel[0]} ${soft(val(s[1]))}</span>`);
  return ln(s.slice(1).map((x,i,a)=>`<span class="wo-sg">${i?"":`<span class="wo-1">${red(s[0],o.u)}</span>`} ${o.end&&i===a.length-1?`<span class="wo-nb"><span class="wo-eq">${rel[i]}</span> <span class="wo-end">${soft(val(x))}</span></span>`:wide(s[0])>6&&/^<span class="wo-1/.test(soft(val(x)))?/* a line breaks in front of an equals sign, not after it */ soft(val(x)).replace(/^<span class="wo-1[^>]*>/,m=>`${m}<span class="wo-eq">${rel[i]}</span> `):`<span class="wo-eq">${rel[i]}</span> ${soft(val(x))}`}</span>`).join(" ")); }

/* ---------- reactions that are added ----------
   Each reaction has its own line, with + in front of the last one, a line under them, and the sum. What is on both sides is crossed out */
const side=x=>x.split(/\s+\+\s+/).map(p=>p.trim()).filter(Boolean).map(p=>{ const m=p.match(/^(\d+)\s*(?=[A-Za-z(\[])/), n=m?+m[1]:1, s=m?p.slice(m[0].length):p; return {n,s,k:plain(s).replace(/\s/g,"")}; });
const rx=h=>{ const b=String(h).replace(DOWN,"").replace(/<\/?b>/g,"").replace(/&nbsp;|\u00a0/g," ").trim(), p=b.split(/\s*(→|⇌)\s*/); if(p.length!==3||/[=…:]|\s\(/.test(plain(b))||words(plain(b)).length) return null; return {L:side(p[0]),R:side(p[2]),a:p[1]}; };
const net=(L,m)=>{ const o={}; L.forEach((r,i)=>{ r.L.forEach(x=>o[x.k]=(o[x.k]||0)-x.n*m[i]); r.R.forEach(x=>o[x.k]=(o[x.k]||0)+x.n*m[i]); }); return o; }, equal=(a,b)=>[...Object.keys(a),...Object.keys(b)].every(k=>(a[k]||0)===(b[k]||0));
const times=(r,m)=>({a:r.a,L:r.L.map(x=>({...x,n:x.n*m})),R:r.R.map(x=>({...x,n:x.n*m}))});
W.sum=(list,sum,o={})=>{ const L=list.map(r=>typeof r==="string"?rx(r):r), S=typeof sum==="string"?rx(sum):sum, cf=n=>n===1?"":n===.5?"½":Number.isInteger(n)?n:`${n*2}⁄2`, T=z=>x=>`${cf(x.n)}${x.s}`, tot={L:{},R:{}}; L.forEach(r=>["L","R"].forEach(q=>r[q].forEach(x=>tot[q][x.k]=(tot[q][x.k]||0)+x.n)));
  const out={L:{},R:{}}; ["L","R"].forEach(q=>S[q].forEach(x=>out[q][x.k]=(out[q][x.k]||0)+x.n)); /* crossed out: a substance that isn't on this side of the sum */
  /* a substance on both sides of the arrow cancels. What is left of it stays in the last reaction that has it, with the new number beside the crossed-out one */
  const left=new Map(); ["L","R"].forEach(q=>[...L].reverse().forEach(r=>[...r[q]].reverse().forEach(x=>{ const k=tot.L[x.k]&&tot.R[x.k]?Math.min(x.n,out[q][x.k]||0):x.n; if(out[q][x.k]) out[q][x.k]-=k; left.set(x,k); })));
  const put=(r,q)=>r[q].map(x=>{ const k=left.get(x); return !k?`<s class="wo-x">${T()(x)}</s>`:k<x.n?`<s class="wo-x">${cf(x.n)}</s><span class="wo-nw">${cf(k)}${x.s}</span>`:T()(x); }).join(" + ");
  const line=(r,sg,c)=>`<div class="wo-sn">${sg}</div><div class="wo-sl">${c?S.L.map(T()).join(" + "):put(r,"L")}</div><div class="wo-sa"><span class="wo-ar">${r.a}</span></div><div class="wo-sr">${c?S.R.map(T()).join(" + "):put(r,"R")}</div>`;
  const n=Math.max(...[...L,S].map(r=>plain(r.L.map(T()).join(" + ")).length))+Math.max(...[...L,S].map(r=>plain(r.R.map(T()).join(" + ")).length))+7;
  return `<div class="wo-sum${o.end?" wo-se":""}" style="--n:${n+(o.end?3:0)};grid-template-rows:repeat(${L.length+2},auto)">${L.map((r,i)=>line(r,i===L.length-1?(o.sign||"+"):"")).join("")}<div class="wo-sb"></div>${o.end?`<div class="wo-sx" style="grid-area:${L.length+2}/2/${L.length+3}/5"></div>`:""}${line(S,"",true)}</div>`; };
/* the last two or three reactions above, if they really add up to this one (each may be multiplied first) */
const adds=(list,h)=>{ const S=rx(h); if(!S) return null; const goal=net([S],[1]); for(const k of [2,3]){ const L=list.slice(-k); if(L.length<k) break; const M=[1,2,3,4,5,6], go=(m)=>m.length===k?(equal(net(L,m),goal)?m:null):M.reduce((r,x)=>r||go([...m,x]),null), m=go([]); if(m&&L.some(r=>r.L.concat(r.R).some(x=>!goal[x.k]))) return {L:L.map((r,i)=>times(r,m[i])),S}; } return null; };

/* ---------- given values ---------- */
const NAMES={P:"Pressure",V:"Volume",T:"Temperature",n:"Moles",r:"Rate",m:"Mass"};
function givens(h,ask,ctx){ let cap=""; const mc=h.match(/^([A-Z][A-Za-z ]{2,20}): (?=[A-Z](?:[₁₂]|<sub>[^<]*<\/sub>)? = )/); if(mc){ cap=mc[1]; h=h.slice(mc[0].length); }
  const ps=cut(h,(r,b)=>{ const m=r.match(/^[,;]\s+/)||(/ = .*[A-Za-z%]$/.test(plain(b))&&r.match(/^\.\s+(?=[A-ZΔ](?:[₀-₉a-z]|<[^>]+>)* = )/)); return m?m[0].length:0; });
  const rows=ps.map(p=>{ const i=cut(p,at(/^\s+=\s+/)); return i.length===2?{s:i[0],v:i[1]}:i.length>2?{s:i[0],v:i.slice(1).join(" = ")}:{s:"",v:i[0]}; });
  if(!rows.some(r=>/^\?/.test(r.v))&&!(ask&&rows.length>1&&rows.every(r=>r.s))) return null;
  const unk=rows.filter(r=>/^\?/.test(r.v)&&r.s); if(ctx&&unk.length===1) ctx.u=unk[0].s.trim();
  rows.forEach(r=>{ const [v,n]=noteOf(r.v), m=v.match(/^\?\s+(.+)$/); r.n=m?m[1]:n; r.v=/^\?/.test(v)?QM:v; });
  const id=r=>{ const m=r.s.match(/^(?:<i[^>]*>)?([A-Za-z])(?:<\/i>)?(?:<sub>([12ab])<\/sub>|([₁₂]))$/); return m?{k:m[1],i:/[1a₁]/.test(m[2]||m[3])?0:1,ab:/[ab]/.test(m[2]||"")}:null; };
  const I=rows.map(id), top=cap?`<div class="wo-cap">${cap}</div>`:"";
  if(I.every(Boolean)&&new Set(I.map(x=>x.ab)).size===1&&I.some(x=>x.i)&&I.some(x=>!x.i)){ const ks=[...new Set(I.map(x=>x.k))], get=(k,i)=>rows[I.findIndex(x=>x.k===k&&x.i===i)], name=k=>k==="M"?(/mol/.test(plain((get(k,0)||get(k,1)).v))?"Molar mass":"Molarity"):NAMES[k]||k, cell=r=>r?`${r.s} = ${r.v}`:"", ns=rows.filter(r=>r.n).map(r=>`<div class="wo-n">${r.n}</div>`).join("");
    /* an arrow shows a value that goes up or down */
    const up=k=>{ const a=get(k,0), b=get(k,1); if(I[0].ab||!a||!b||a.v===QM||b.v===QM) return ""; const x=parseFloat(plain(a.v).replace(/,/g,"")), y=parseFloat(plain(b.v).replace(/,/g,"")); if(isNaN(x)||isNaN(y)||x===y||plain(a.v).replace(/[\d.,\s]/g,"")!==plain(b.v).replace(/[\d.,\s]/g,"")) return ""; return ` <span class="wo-${y>x?"up":"lo"}" role="img" aria-label="${y>x?"goes up":"goes down"}"></span>`; };
    return `<table class="wo-t wo-g2"><thead><tr><td></td>${(I[0].ab?["Acid","Base"]:[`Initial${cap?` <span class="wo-at">(${cap.replace(/^At /,"at ")})</span>`:""}`,"Final"]).map(x=>`<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${ks.map(k=>`<tr><th scope="row">${name(k)}</th><td>${cell(get(k,0))}</td><td>${cell(get(k,1))}${up(k)}</td></tr>`).join("")}</tbody></table>${ns}`; }
  const vals=rows.map(r=>`${r.v}${r.n?`<span class="wo-n wo-nn">${r.n}</span>`:""}`), size=rows.reduce((n,r)=>n+Math.max(plain(r.s).length,plain(r.v).length,r.n?plain(r.n).length*.8:0)+3,0);
  if(rows.every(r=>r.s)&&rows.length<6&&size<50) return `${top}<table class="wo-t wo-tv" style="--n:${Math.round(size)}"><thead><tr>${rows.map(r=>`<th scope="col">${r.v===QM?`<span>${r.s}</span>`:r.s}</th>`).join("")}</tr></thead><tbody><tr>${vals.map(v=>`<td>${v}</td>`).join("")}</tr></tbody></table>`;
  return `${top}<table class="wo-t wo-tr"><tbody>${rows.map((r,i)=>r.s?`<tr><th scope="row">${r.s}</th><td>${vals[i]}</td></tr>`:`<tr><td colspan="2">${r.v}</td></tr>`).join("")}</tbody></table>`; }

/* ---------- "Initial: …, … Change: …, … Equilibrium: …, …" is a table ---------- */
function ice(h,eq){ const m=h.match(/^I(?:nitial)?: ([\s\S]+?)(?:\.| ·)\s+C(?:hange)?: ([\s\S]+?)(?:\.| ·)\s+E(?:quilibrium)?: ([\s\S]+)$/); if(!m) return null;
  const R=m.slice(1).map(x=>x.split(/,\s+/)); let sp=[]; if(eq) sp=eq.split(/\s*[⇌→]\s*|\s+\+\s+/).map(x=>x.replace(/\((?:aq|g|s|ℓ)\)/g,"").replace(/^\d+(?=[A-Z])/,"").trim()).filter(Boolean); if(sp.length>R[0].length) sp=sp.filter(x=>!/^H(<sub>2<\/sub>|₂)O$/.test(x));
  if(sp.length!==R[0].length) sp=null;
  return `<table class="wo-t">${sp?`<thead><tr><td></td>${sp.map(x=>`<th scope="col">${x}</th>`).join("")}</tr></thead>`:""}<tbody>${["Initial","Change","Equilibrium"].map((n,i)=>`<tr><th scope="row">${n}</th>${R[i].map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>`; }

/* two points for a slope: (x, y) and (x, y) */
function points(h){ const m=h.match(/^\(([^,()]+),\s*([^()]+)\)\s+and\s+\(([^,()]+),\s*([^()]+)\)$/); return m?`<table class="wo-t wo-g2"><thead><tr><td></td><th scope="col"><i>x</i></th><th scope="col"><i>y</i></th></tr></thead><tbody><tr><th scope="row">Point 1</th><td>${m[1]}</td><td>${m[2]}</td></tr><tr><th scope="row">Point 2</th><td>${m[3]}</td><td>${m[4]}</td></tr></tbody></table>`:null; }
/* take away a wrapper span but keep what is inside it */
const unwrap=(h,re)=>{ for(let k=0,m;k<20&&(m=h.match(re));k++){ let i=m.index+m[0].length, d=1; while(d&&i<h.length){ const t=h.slice(i).match(/<\/?span\b[^>]*>/); if(!t) break; i+=t.index; d+=t[0][1]==="/"?-1:1; if(d) i+=t[0].length; } h=h.slice(0,m.index)+h.slice(m.index+m[0].length,i)+h.slice(i+7); } return h; };
/* an italic f leans into the space before it */
const lean=h=>h.replace(/(\d) (?=f)/g,"$1 \u2009");
const RAW=/<(svg|table|img|input|button|div)|class=["']?(hs-|da-|be-chip)/;
/* {unit} cancels */
W.x=u=>`<s class="wo-x${/^[TVPnkM](?:<|[₁₂]|$)/.test(u)?"":" wo-cu"}">${u}</s>`;
W.cf=(t,b)=>`<span class="wo-cf"><i class="l"></i><span class="wf"><span>${t}</span><span>${b}</span></span><i class="r"></i></span>`;
function math(h,say,ctx){ h=String(h)
  /* a unit and its substance cancel together, with one line through both */
  .replace(/<span class="s6-us( xu)?"[^>]*><i>([^<]*)<\/i>(?:&nbsp;<span class="s6-sp">((?:(?!<\/?span)[\s\S])*)<\/span>)?<\/span>/g,(m,k,u,x)=>{ const t=x?`${u} ${x}`:u; return k?W.x(t):t; }).replace(/<i class="xu"[^>]*>([^<]*)<\/i>/g,(m,u)=>W.x(u)).replace(/(?:&nbsp;| ){2,}(?=E°)/g,"; ").replace(/&nbsp;/g,"\u00a0").replace(/&thinsp;/g," ").replace(/\{([^{}]+)\}/g,(m,u)=>W.x(u));
  if(RAW.test(h)) return `<div class="wo-raw mth">${h}</div>`;
  h=h.replace(/\u00a0/g," ").replace(/ {2,}/g," ").replace(/÷ \[(\([^\[\]]*\))\]/g,"÷ ($1)").trim();
  h=unwrap(h,/<span class=["']?mth["']?>/); const t=ice(h,ctx.eq)||points(h); if(t) return t;
  const seen=lines(h).map(rx).filter(Boolean); if(/\badd\b|\bcombine\b|\bsum\b/i.test(say)&&ctx.rx.length>1&&seen.length===1){ const q=adds(ctx.rx,lines(h)[0]); if(q){ ctx.rx=[]; return `<div class="wo-m">${W.sum(q.L,q.S,{end:ctx.last})}</div>`; } } ctx.rx.push(...seen);
  if(!/[=]/.test(plain(h))&&/[⇌→]/.test(h)&&/[A-Z]/.test(plain(h))) ctx.eq=h;
  h=A.mathFrac&&!/wo-cf|class=["']?(cf|cx-frac)/.test(h)?A.mathFrac(h):h;
  if(/<br/.test(h)) h=h.replace(/\s*<br>\s*/g,"<br>"); const g=givens(h,/^\s*(list|write down the given|identify the (part|two)|assign gas|sort)/i.test(say),ctx); if(g) return g;
  const L=lines(lean(h)), one=L.map(x=>(plain(x).match(/^([^=≈ ]{1,12}) [=≈] /)||[])[1]), each=L.length>1&&one.every(Boolean)&&new Set(one).size===L.length&&!L.some(x=>x[0]===DOWN), form=/equation|formula|\blaw\b|expression/i.test(say)&&!/substitut|insert|solve|into|number/i.test(say);
  return `<div class="wo-m">${L.map((x,i)=>row(x,{u:ctx.u,only:L.length===1,end:ctx.last&&(i===L.length-1||each),formula:form&&/ = /.test(plain(x))&&!/\d\s+(?!×)[A-Za-z°(]/.test(plain(x))&&!prose(x)})).join("")}</div>`; }

/* the steps that most examples share have short names */
const SHORT=[[/^(list the variables and the unknown|write down the given information)$/,"Given and unknown"],[/^(write down the equation|identify which equation to use|choose the correct formulas?)$/,"Equation"],[/^write (?:down )?(boyle’s|charles’s|charles’|gay-lussac’s|avogadro’s|dalton’s|graham’s|the combined gas|the ideal gas|raoult’s|hess’s) law$/,m=>m[1].replace(/^the /,"").replace(/^./,c=>c.toUpperCase()).replace(/-l/,"-L")+" law"],
  [/^substitute the variables and their units into the equation$/,"Substitute"],[/^solve algebraically$/,"Solve"],[/^(write the final answer with units|write the final answer)$/,"Answer"],[/^convert temperatures to kelvin$/,"Convert to kelvin"],[/^(make sure the units are correct|if necessary, convert the units)$/,"Check the units"],[/^cancel the constant variables$/,"Cancel what stays constant"],
  [/^write down the given quantity and the desired unit$/,"Given and goal"],[/^write down the given quantity you wish to convert$/,"Given quantity"],[/^write down the desired unit$/,"Goal"],[/^identify (?:the )?relevant equivalences?$/,"Equivalences"],[/^set up (?:the )?conversion factors?(?:\(s\))?(?: so that the units cancel|, making sure to place the given unit in the denominator)$/,"Set up and cancel units"],[/^multiply by the numbers? in the numerators?\. divide by the numbers? in the denominators?$/,"Multiply and divide"],[/^multiply and write the answer with units$/,"Multiply"],[/^create an ice table$/,"ICE table"]];
const brief=h=>{ const m=h.match(/^((?:<[^>]+>|[^.<])+)\.\s+(?=[A-ZΔ<])([\s\S]+)$/); if(m&&!/^multiply by/i.test(plain(h))&&!/[<]b/.test(m[2])) return `${name1(m[1]+".")}<small>${m[2]}</small>`; return name1(h); };
const name1=h=>{ const t=plain(h).replace(/'/g,"’").replace(/[.:]$/,"").toLowerCase(); for(const [re,x] of SHORT){ const m=t.match(re); if(m) return typeof x==="string"?x:x(m); } return h.replace(/\.\s*$/,m=>/\.\s/.test(h.slice(0,-1))?m:""); };

/* a number and its unit stay together, and so do both sides of a short equation */
const keep=t=>String(t).replace(/(\d\.?) (?=(?:°C|K|g|kg|mg|mL|L|kPa|atm|mol|moles|mmHg|J|kJ|M|N|s|min|cm|cal)(?![A-Za-z]))/g,"$1\u00a0").replace(/ = (?=[\d−+[?n])/g,"\u00a0=\u00a0");
const clean=t=>keep(String(t).replace(/^\s*Ex(?:ample)?(?: \(enrichment\))?[:.]\s*/,""));
const step1=t=>keep(t).replace(/^\s*(<b>)?\s*Steps?\s+\d+(?:[–-]\d+)?\s*:?\s*(<\/b>)?\s*/i,"");
/* ask: the question. steps: [[words, math], …] */
/* chemical formulas are upright, also inside slanted math. A lone letter counts only after a unit, since K, C and N are also units. P and V are variables. */
const ELS="He|Li|Be|Ne|Na|Mg|Al|Si|Cl|Ar|Ca|Sc|Ti|Cr|Mn|Fe|Co|Ni|Cu|Zn|Ga|Ge|As|Se|Br|Kr|Rb|Sr|Ag|Cd|Sn|Sb|Te|Xe|Cs|Ba|Pt|Au|Hg|Pb|Bi|Rn|Ra|Th|Pu|H|B|C|N|O|F|P|S|K|V|I|U", SB="(?:<sub>[\\dnx.]+<\\/sub>|[₀-₉]+)?", ATOMS=`(?:(?:${ELS})${SB})`;
const FM=new RegExp(`(<[^>]*>)|(mol|g|L|atoms?|ions?|molecules?|moles?|particles)?([\\s\u00a0]|&nbsp;)?(?<![A-Za-zΔ\\d.])(\\d*(?:${ATOMS}|\\(${ATOMS}+\\)${SB})+|\\d*e(?=<sup>−|⁻))(<sup>\\d?[+−]</sup>|[²³⁴]?[⁺⁻])?(\\((?:aq|s|g|ℓ)\\))?(?![A-Za-z])`,"g");
A.upright=el=>{ if(el.querySelector("svg,input,button,img")) return; const h=el.innerHTML, n=h.replace(FM,(m,tag,unit,sp,f,ch,st,at)=>{ if(tag||!f) return m; const t=f.replace(/<[^>]+>|[()]/g,"").replace(/^\d+/,""), bond=/^[–≡]/.test(h.slice(at+m.length))||/[–≡]$/.test(h.slice(0,at).replace(/<[^>]*>$/,""));
    if(/^[PV\d₀-₉]+$/.test(t)||(t.length===1&&!unit&&!ch&&!st&&!bond)) return m; return `${unit||""}${sp||""}<span class="fm-up">${f}${ch||""}${st||""}</span>`; }); if(n!==h) el.innerHTML=n; };
W.html=(ask,steps,o={})=>{ const chk=/^(check|compare with)/i.test(plain(step1(steps[steps.length-1][0])))&&steps.length>1, end=o.answer===false?-1:steps.length-(chk?2:1), ctx={rx:[],u:"",eq:(String(ask).match(/for ((?:<[^>]+>|[^.<])+⇌(?:<[^>]+>|[^.,<])+)/)||[])[1]};
  const box=document.createElement("div"); box.innerHTML=`<div class="wo${o.enr?" wo-enr":""}"><div class="wo-ask"><span class="wo-tag">Example${/^\s*Ex \(enrichment\)/.test(ask)?" (enrichment)":""}</span>${clean(ask)}</div><ol class="wo-s">${steps.map(([t,m],i)=>{ ctx.last=i===end; return `<li><span class="wo-i" aria-hidden="true">${i+1}</span><div class="wo-say">${(o.words==="short"?brief(step1(t)):step1(t)).replace(/\b([xy])-axis/g,'<span class="wo-nb">$1-axis</span>')}</div>${m?`<div class="wo-do">${math(m,plain(step1(t)),ctx)}</div>`:""}</li>`; }).join("")}</ol></div>`;
  box.querySelectorAll(".wo-m,.wo-g td,.wo-t td,.wo-t thead th,.wo-tr th").forEach(letters);
  const PAL=["#0070C0","#00843c","#7030A0","#c55a11","#0b7a75","#8a5a00"], K=[]; box.querySelectorAll(".wo-cu").forEach(x=>{ const k=x.textContent.trim().replace(/^feet/,"foot").replace(/^inches/,"inch").replace(/^([a-z]{3,})s(?= |$)/,"$1"); let i=K.indexOf(k); if(i<0) i=K.push(k)-1; x.style.color=PAL[i%PAL.length]; });
  box.querySelectorAll(".wo-do").forEach(A.upright); return box.innerHTML; };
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
