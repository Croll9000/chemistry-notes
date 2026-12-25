/* Notes Packet & Slide Builder
   Reads builder/data.json (made from the website's pages by the note-generator extract.js and pack.py) and makes,
   in the browser: a guided-notes packet (.docx), a teacher key (.docx) and matching slides (.pptx).
   Slides are written into lib/template.pptx, which is Mr. Lipp's own "Frame" theme deck with the slides taken out. */
(function(){
"use strict";
/* the teacher code is checked against this SHA-256 hash (a deterrent, not real security) */
const PASS_SHA="22b098870a5404367538814101edc9dd95aaa108c8193699bda0dce58c3a1296";
const VER="ng5";
const $=s=>document.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
/* house style: key phrases rotate red, blue, green, purple, orange */
const KEYS=["FF0000","0070C0","00B050","7030A0","E07B00"], TEAL="40BAD2", PURPLE="7030A0", BLUE="0070C0", BODY="595959";
const FONT="Corbel", MATH="Cambria Math", CV_MATH='"Cambria Math",Cambria,Caladea,"STIX Two Text",serif', CV_TEXT='Corbel,Carlito,Calibri,sans-serif';
let DATA=null, GLOSS=[];
const sel=new Set();                /* "slug|section id" */
const MAN=new Set(), PRE=new Set(); /* keys of the blanked words */
const O={blank:"pre",ex:"2",qs:"5",qpk:false,photos:true,space:"2",enr:true};

/* ---------------- access ---------------- */
async function sha(t){ const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t.trim().toLowerCase())); return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join(""); }
async function unlock(code){ let h; try{ h=await sha(code); }catch(e){ $("#gerr").textContent="This browser could not check the code. Open the page from its https:// address (not a saved file) and try again."; return; }
  if(h!==PASS_SHA){ $("#gerr").textContent="That code is not right."; return; } try{ sessionStorage.setItem("pb-ok","1"); }catch(e){} start(); }
$("#go").addEventListener("click",()=>unlock($("#code").value)); $("#code").addEventListener("keydown",e=>{ if(e.key==="Enter") unlock($("#code").value); });

/* ---------------- text helpers ---------------- */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const plain=runs=>(runs||[]).map(r=>r.fr?`(${plain(r.fr[0])})/(${plain(r.fr[1])})`:r.x).join("");
const SUBS="₀₁₂₃₄₅₆₇₈₉", SUPS="⁰¹²³⁴⁵⁶⁷⁸⁹";
/* plain text that keeps subscripts and superscripts readable (speaker notes, alt text) */
const uni=runs=>(runs||[]).map(r=>r.fr?`(${uni(r.fr[0])})/(${uni(r.fr[1])})`:r.sub?r.x.replace(/\d/g,d=>SUBS[d]):r.sup?r.x.replace(/\d/g,d=>SUPS[d]).replace(/\+/g,"⁺").replace(/[−-]/g,"⁻"):r.x).join("");
const hasFr=runs=>(runs||[]).some(r=>r.fr);
const clean=w=>w.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g,"");
/* "MgSO4•7H2O" typed as plain text → runs with subscripts */
const chem=t=>String(t).split(/((?<=[A-Za-z)])\d+)/).filter(Boolean).map((x,i)=>i%2&&/^\d+$/.test(x)?{x,sub:1}:{x});

/* ---------------- data ---------------- */
async function start(){ $("#gate").hidden=true; $("#app").hidden=false; status("Loading the notes…");
  try{ DATA=await (await fetch("builder/data.json?v="+VER,{cache:"no-cache"})).json(); }catch(e){ status("Could not load the notes data (builder/data.json).",true); return; }
  prepare(); tree(); wire(); render(); const n=Object.keys(DATA.pages).length; status(`Notes from ${DATA.units.length} units (${n} pages), read from the site on ${new Date(DATA.built).toLocaleDateString()}.`); }

/* every word gets a key, so it can be blanked; pieces of one word (H, 2, O) share the key */
function tokenize(runs,ctx){ const out=[]; let glue=null;
  (runs||[]).forEach(r=>{ if(r.fr){ out.push({fr:r.fr,st:r,w:""}); glue=null; return; } const st=Object.assign({},r); delete st.x;
    r.x.split(/(\s+)/).forEach(w=>{ if(w==="") return; if(/^\s+$/.test(w)){ out.push({w,st,sp:1}); glue=null; return; } if(!glue) glue=ctx.k+"|"+(ctx.n++); out.push({w,st,k:glue}); }); });
  return out; }
function eachItem(blocks,fn){ blocks.forEach(b=>{ if(b.t==="list") (function w(l){ l.items.forEach(it=>{ fn(it,"li"); it.sub.forEach(w); }); })(b); else if(b.t==="p") fn(b,"p"); }); }
/* the defined terms of a list of tokens, each as {keys,text} */
function defsOf(tk){ const out=[]; let cur=null; tk.forEach(t=>{ if(t.sp) return; if(t.st.def&&t.k){ if(!cur) cur={keys:[],w:[]}; if(!cur.keys.includes(t.k)) cur.keys.push(t.k); cur.w.push(t.w); } else if(cur){ out.push(cur); cur=null; } }); if(cur) out.push(cur); return out.map(d=>({keys:d.keys,text:d.w.map(clean).join(" ").trim()})); }
function prepare(){ const gl=new Set();
  for(const [slug,pg] of Object.entries(DATA.pages)) pg.secs.forEach(s=>{ const ctx={k:slug+"|"+s.id,n:0}; eachItem(s.b,it=>{ it.tk=tokenize(it.r,ctx); defsOf(it.tk).forEach(d=>{ if(d.text.length>4) gl.add(d.text); }); }); });
  GLOSS=[...gl].sort((a,b)=>b.length-a.length);
  for(const [slug,pg] of Object.entries(DATA.pages)){ const v=new Set(); pg.secs.forEach(s=>eachItem(s.b,it=>defsOf(it.tk).forEach(d=>{ [d.text,d.text.replace(/\(.*?\)/g,"").trim(),d.text.replace(/s$/,"")].forEach(x=>v.add(x)); }))); pg.secs.forEach(s=>{ s.pk=slug+"|"+plain(s.h); preChoose(s,v); }); } }
const PICKS={};
/* pre-chosen blanks (Forrest, Dec 25): key words in the EXPLANATION of an idea, such as "increases", "strong attraction" or "more collisions". Never the vocabulary term itself, and only a few per section. */
const NOUN="attractions?|bonds?|bonding|forces?|energy|energies|collisions?|particles?|charges?|electrons?|protons?|neutrons?|ions?|atoms?|molecules?|stable|reactive|soluble|polar|nonpolar|heat|volume|pressure|temperatures?|mass|space|moles|layers?|shells?|levels?|area|frequently|often|slowly|quickly|strongly|weakly|tightly|loosely|easily|likely|disorder|entropy|density|rate|products?|reactants?|acidic|basic|concentrated|dilute|pull|speeds?|distances?|wavelengths?|frequency|room|contact|elements?|substances?|solute|electronegative|electronegativity|electronegativities|metallic|reliable|accurate|precise|points?|barrier|organized|together|apart|carbons?|hydrogens?|oxygen|branches|chains?|numbers?|direction|amounts?|value|size|shape|properties|composition|ratio|proportions?|signs?|sides?|spins?|orbitals?";
const CMP="more|fewer|less|greater|higher|lower|stronger|weaker|larger|smaller|faster|slower|closer|farther|further|shorter|longer|easier|harder|heavier|lighter|bigger|deeper|warmer|cooler|hotter|colder|steeper";
const QUAL="strong|weak|opposite|equal|same|unequal|constant|fixed|random|mobile|unstable|stable|excess|extra|lone|shared|free|entire|total|empty|identical|different|high|low|large|small|positive|negative|positively|negatively|partial|partially|uneven|unpaired|new|full|complete|incomplete|closed|whole|loose|rigid|definite|indefinite|regular|random|average|unshared|single|separate";
const VERB="increas(?:e|es|ed|ing)|decreas(?:e|es|ed|ing)|ris(?:e|es)|falls?|drops?|releas(?:e|es|ed|ing)|absorb(?:s|ed|ing)?|gain(?:s|ed|ing)?|los(?:e|es|t|ing)|donat(?:e|es|ed|ing)|accept(?:s|ed|ing)?|shar(?:e|es|ed|ing)|transferr?(?:s|ed|ing)?|attract(?:s|ed|ing)?|repel(?:s|led|ling)?|cancels?|shifts?|collid(?:e|es|ing)|combin(?:e|es|ed|ing)|substitut(?:e|es|ed|ing)|replac(?:e|es|ed|ing)|overlap(?:s|ping)?|separat(?:e|es|ed|ing)|dissolv(?:e|es|ed|ing)|vibrat(?:e|es|ing)|expand(?:s|ing)?|compress(?:es|ed)?|split(?:s|ting)?|break(?:s|ing)?|broken|form(?:s|ed|ing)?|surround(?:s|ed|ing)?|conserved|destroyed|created|rearrang(?:e|es|ed|ing)|oppos(?:e|es|ed)|resist(?:s|ed)?|neutraliz(?:e|es|ed)|speeds?|slows?|produc(?:e|es|ed|ing)|consum(?:e|es|ed)|emit(?:s|ted|ting)?|eject(?:s|ed)?|bend(?:s|ing)?|deflect(?:s|ed)?|cross(?:es)?|flows?|spreads?|evaporat(?:e|es)|condens(?:e|es)|settl(?:e|es)|differ(?:s)?|depends?|predict(?:s|ed)?|measur(?:e|es|ed)|compar(?:e|es|ed)|repeat(?:s|ed)?|divid(?:e|es|ed)|multipl(?:y|ies|ied)|subtract(?:s|ed)?|add(?:s|ed)?|convert(?:s|ed)?|balanc(?:e|es|ed)|equals?|match(?:es)?|decay(?:s|ed)?|captur(?:e|es|ed)|pull(?:s|ed)?|push(?:es|ed)?|join(?:s|ed)?|remov(?:e|es|ed)|vary|varies|cools?|warms?|heats?";
const FIXED=["directly proportional","inversely proportional","inversely related","directly related","free to move","fixed ratio","fixed positions?","stays? the same","stay(?:s)? constant","remains? constant","is constant","remains? the same","does not change","do not change","never changes?","cannot change","used up","speeds? up","slows? down","takes? up","breaks? down","breaks? apart","broken down","broken apart","pulls? apart","pulled apart","spreads? out","spread evenly","evenly distributed","distributed evenly","equal rates","equal to","equal amounts?","equal numbers?","same number of (?:protons|neutrons|electrons|atoms|particles|moles|valence electrons)","different numbers? of (?:protons|neutrons|electrons)","lowest energy","highest energy","not used up","to the (?:left|right)","toward the products","toward the reactants","in all directions","straight lines?","no net change","at the same time","change in (?:temperature|energy|volume|pressure|color|identity)","attracted to","held together","close together","far apart","energy is (?:released|absorbed|required|needed)","electrons? transfer","physically combined","chemically combined","chemically bonded","as heat","one mole","1 mole","full octet","complete octet","partially (?:negative|positive)","slightly (?:negative|positive)","oppositely charged","evenly","unevenly","randomly","completely","partially","slightly","proportional","neutral","zero","outermost","trade places","switch partners","swap partners","replaces?","both directions"];
const R_=(s,f="i")=>new RegExp("^(?:"+s+")$",f);
const RX=[[R_(FIXED.join("|")),7],[R_(`(?:${CMP}) (?:${NOUN})`),7],[R_(`(?:${QUAL}) (?:${NOUN})`),6],[R_(`(?:${VERB}) (?:energy|heat|electrons?|light|protons?|charges?)`),6],[R_("increas(?:e|es|ed)|decreas(?:e|es|ed)|releas(?:es|ed)|absorb(?:s|ed)?|gains?|loses?|lost|gained|donates?|accepts?|shared?|shares|attracts?|repels?|cancels?|collide|combined?|substitut(?:es|ed)|overlap|conserved|constant|opposite|rearranged?|identical|equal"),6],[R_(CMP),4],[R_("replac(?:e|es|ed)|separat(?:e|es|ed)|dissolv(?:e|es|ed)|expands?|surround(?:s|ed)?|destroyed|created|resists?|neutraliz(?:e|es|ed)|slows?|emit(?:s|ted)?|spreads?|evaporates?|condenses?|vibrat(?:e|es)|cooled|heated|speeds?|shifts?|splits?|captur(?:es|ed)|deflected|subtract|multiply|divide|transfer(?:s|red)?|rises?|falls?"),4],[R_("positive|negative|positively|negatively|strong|weak|high|low|large|small|same|different|unstable|stable|fixed|random|average|maximum|minimum|total|whole|always|never|only|most|least|all|both|before|after|between|inside|outside|above|below"),2]];
const STOP=new Set("the a an of in on to and or is are was were be been it its that this these those from with by as at for than then their they into which when while each every one two three do does must can has have will other another also not no if so because".split(" "));
function preChoose(s,vocab){ const items=[]; const w=(l,dep,par)=>l.items.forEach(it=>{ const d=defsOf(it.tk).length>0; items.push({it,def:d,par}); it.sub.forEach(q=>w(q,dep+1,d||par)); }); s.b.forEach(b=>{ if(b.t==="list") w(b,0,false); else if(b.t==="p") items.push({it:b,def:defsOf(b.tk).length>0,par:false}); });
  const cap=Math.min(7,Math.max(2,Math.round(items.length*.45)+1)), cand=[], own=PICKS[s.pk];
  if(own){ own.forEach(ph=>{ const want=ph.toLowerCase().split(/\s+/).map(clean).filter(Boolean); for(const {it} of items){ const W=wordsOf(it.tk), i=W.findIndex((_,j)=>want.every((q,m)=>W[j+m]&&W[j+m].c===q)); if(i>=0&&!W.slice(i,i+want.length).some(x=>PRE.has(x.k))){ W.slice(i,i+want.length).forEach(x=>PRE.add(x.k)); return; } } }); return; }
  items.forEach((x,ix)=>{ const t=plain(x.it.r).trim(); const W=wordsOf(x.it.tk); if(W.length<5||/^(ex|example|note|recall|key|step)\b[:.]?/i.test(t)||/:$/.test(t)&&W.length<8) return; let best=null;
    for(let i=0;i<W.length;i++) for(let n=Math.min(4,W.length-i);n>=1;n--){ const g=W.slice(i,i+n); if(g.some(q=>q.def||q.bad)||g.slice(0,-1).some(q=>/[.,;:!?)]$/.test(q.w))||/^\(/.test(g[0].w)&&n>1) continue; const c=g.map(q=>q.c).join(" "); if(!/proportional|inversely|directly/.test(c)&&(vocab.has(c)||vocab.has(c.replace(/s$/,"")))) continue; const nx=W[i+n]; if(nx&&!/[.,;:!?)]$/.test(g[n-1].w)&&/^(levels?|configurations?|numbers?|curves?|point|sea)$/.test(nx.c)&&!/^(?:increas|decreas|equal|more$|fewer$)/.test(c)) continue;
        for(const [re,v] of RX){ if(!re.test(c)) continue; let sc=v; if(g.every(q=>q.key)) sc+=3; if(x.def) sc+=2; else if(x.par) sc+=1; if(i===0) sc-=3; if(/\.$/.test(g[n-1].w)) sc+=.4; sc+=i/W.length*.8; if(n===1&&/^(?:more|less|most|all|both|only|same|total|below|above|before|after|between)$/.test(c)) sc-=2; if(!best||sc>best.sc) best={sc,g,c,ix}; break; } }
    if(!best||best.sc<6.9){ /* a short highlighted phrase that is not a vocabulary term */ let run=[]; const flush=()=>{ const g=run; run=[]; const con=g.filter(q=>!STOP.has(q.c)); if(!g.length||g.length>4||!con.length||STOP.has(g[0].c)||/^(this|elements?|atoms?|atomos|electrolytic|ionic|covalent|metallic|chemical equilibrium|percent.*|(?:faster|slower|as) heat|pacific ocean|electromagnetic spectrum|surrounding gas|this force|atomic number|combined gas|unit|symbol|metric system|whole numbers?|solid|liquid|fall|cooler|slow|lower|negative ions?|positive ions?|ionic compound|molecular compound|lone element|single particle|alchemy|total heat|created|combined|surround|different|small charges|average pressure|standard pressure|warm|bigger|lost|easier|factor|limit|released when)$/.test(g.map(q=>q.c).join(" "))||g.some(q=>q.def||q.bad||q.c.length<2)||g[0].i<2) return; while(g.length&&STOP.has(g[g.length-1].c)) g.pop(); const c=g.map(q=>q.c).join(" "); if(!g.length||c.length<4||vocab.has(c)||vocab.has(c.replace(/s$/,""))) return; const sc=7.5+(x.def?2:x.par?1:0); if(!best||sc>best.sc) best={sc,g,c,ix}; }; W.forEach((q,i)=>{ q.i=i; if(q.key) run.push(q); else flush(); if(q.key&&/[.,;:]$/.test(q.w)) flush(); }); flush(); }
    if(best) cand.push(best); });
  const strong=cand.filter(c=>c.sc>=6), pool=strong.length?strong:cand.filter(c=>c.sc>=3.5).sort((a,b)=>b.sc-a.sc).slice(0,2); cand.length=0; cand.push(...pool);
  const used={}, out=[]; while(cand.length&&out.length<cap){ cand.forEach(c=>c.e=c.sc-(used[c.c]||0)*2.2-(out.some(o=>Math.abs(o.ix-c.ix)===1)?.6:0)); cand.sort((a,b)=>b.e-a.e||a.ix-b.ix); const c=cand.shift(); if(c.e<(strong.length?5:3)) break; used[c.c]=(used[c.c]||0)+1; out.push(c); }
  out.forEach(o=>o.g.forEach(q=>PRE.add(q.k))); }
/* the words of an item, with the pieces of one word joined */
function wordsOf(tk){ const o=[]; tk.forEach(t=>{ if(!t.k||t.sp) return; const L=o[o.length-1]; const bad=t.st.sub||t.st.sup||t.st.m||/[\d=→+()[\]]/.test(t.w); if(L&&L.k===t.k){ L.w+=t.w; L.c=clean(L.w); L.bad=L.bad||bad; } else o.push({k:t.k,w:t.w,c:clean(t.w),def:!!t.st.def,key:!!t.st.k,bad:!!bad}); }); return o; }
const blanks=()=>O.blank==="pre"?PRE:O.blank==="man"?MAN:new Set();
/* a blank is as long as its answer in a student's handwriting: about 1/6 inch a letter (an underscore is 6 pt wide), never under an inch */
const blankLen=ps=>Math.min(52,Math.max(12,Math.round(ps.reduce((a,p)=>a+p.x.length,0)*2)+2));
/* tokens → runs; neighboring blanked words become one blank */
function toRuns(tk,B){ const out=[]; let i=0; const same=(a,b)=>["b","i","u","s","sub","sup","def","k","m","c"].every(k=>(a[k]||0)===(b[k]||0));
  while(i<tk.length){ const t=tk[i]; if(t.fr){ out.push(Object.assign({},t.st)); i++; continue; }
    if(t.k&&B.has(t.k)){ const piece=[]; let j=i; while(j<tk.length&&((tk[j].k&&B.has(tk[j].k))||(tk[j].sp&&tk[j+1]&&tk[j+1].k&&B.has(tk[j+1].k)))){ piece.push(Object.assign({x:tk[j].w},tk[j].st)); j++; }
      const all=piece.map(p=>p.x).join(""); const pre=/^[(“‘"]+/.exec(piece[0].x); if(pre&&!(/^\(/.test(all)&&/\)./.test(all))){ out.push({x:pre[0]}); piece[0].x=piece[0].x.slice(pre[0].length); } const L=piece[piece.length-1], post=/[.,;:!?”’"]+$/.exec(L.x)||(!/\(/.test(piece.map(p=>p.x).join(""))&&/\)[.,;:]?$/.exec(L.x)); if(post) L.x=L.x.slice(0,-post[0].length);
      out.push({blank:piece.filter(p=>p.x!=="")}); if(post) out.push({x:post[0]}); i=j; continue; }
    const L=out[out.length-1]; if(L&&!L.blank&&!L.fr&&same(L,t.st)) L.x+=t.w; else out.push(Object.assign({x:t.w},t.st)); i++; }
  return out; }

/* ---------------- the checklist and options ---------------- */
function tree(){ const t=$("#tree"); t.innerHTML=DATA.units.map(u=>{ const pages=u.pages.filter(p=>DATA.pages[p.slug]&&DATA.pages[p.slug].secs.length); if(!pages.length) return "";
    return `<details class="u"><summary><input type="checkbox" data-u="${u.n}" aria-label="All of ${esc(u.name)}"> ${esc(u.name)}</summary>${pages.map(p=>`<details class="pg"><summary><input type="checkbox" data-p="${p.slug}" aria-label="All of ${esc(p.title)}"> ${esc(p.title)}${p.enr?' <span class="tag">ENRICHMENT</span>':""}</summary>${DATA.pages[p.slug].secs.map(s=>`<label class="sec"><input type="checkbox" data-s="${p.slug}|${s.id}"> <span>${R2H(s.h)}${s.enr?' <span class="tag">ENR</span>':""}</span></label>`).join("")}</details>`).join("")}</details>`; }).join("");
  t.addEventListener("click",e=>{ if(e.target.matches("summary input")) e.stopPropagation(); },true);
  t.addEventListener("change",e=>{ const c=e.target; if(c.dataset.u) DATA.units.find(u=>u.n==c.dataset.u).pages.forEach(p=>setPage(p.slug,c.checked,p.enr)); else if(c.dataset.p) setPage(c.dataset.p,c.checked); else if(c.dataset.s){ c.checked?sel.add(c.dataset.s):sel.delete(c.dataset.s); } syncTree(); render(); }); 
  $("#find").addEventListener("input",e=>{ const q=e.target.value.trim().toLowerCase(); $$("#tree .u").forEach(u=>{ let any=false; $$(".pg",u).forEach(p=>{ const hit=!q||p.textContent.toLowerCase().includes(q); p.hidden=!hit; any=any||hit; if(q) p.open=hit&&!p.querySelector("summary").textContent.toLowerCase().includes(q); else p.open=false; }); u.hidden=!any; u.open=!!q&&any; }); });
  syncTree(); }
function setPage(slug,on,whole){ const pg=DATA.pages[slug]; if(!pg) return; const u=DATA.units.flatMap(u=>u.pages).find(p=>p.slug===slug); if(whole&&on&&!O.enr) return; pg.secs.forEach(s=>{ const k=slug+"|"+s.id; if(on&&(O.enr||!s.enr||(u&&u.enr))) sel.add(k); else if(!on) sel.delete(k); }); }
function syncTree(){ const st=(c,ss)=>{ const n=ss.filter(k=>sel.has(k)).length; c.checked=n>0&&n===ss.length; c.indeterminate=n>0&&n<ss.length; }; const keys=s=>(DATA.pages[s]?DATA.pages[s].secs:[]).map(x=>s+"|"+x.id);
  $$("#tree [data-s]").forEach(c=>c.checked=sel.has(c.dataset.s)); $$("#tree [data-p]").forEach(c=>st(c,keys(c.dataset.p))); $$("#tree [data-u]").forEach(c=>st(c,DATA.units.find(x=>x.n==c.dataset.u).pages.flatMap(p=>keys(p.slug))));
  if(!$("#title").dataset.touched) $("#title").value=autoTitle(); if(!$("#unit").dataset.touched) $("#unit").value=autoUnit(); }
const order=()=>DATA.units.flatMap(u=>u.pages.map(p=>({unit:u,page:p,pg:DATA.pages[p.slug]}))).map(x=>Object.assign(x,{secs:x.pg?x.pg.secs.filter(s=>sel.has(x.page.slug+"|"+s.id)):[]})).filter(x=>x.secs.length);
function autoTitle(){ const o=order(); if(!o.length) return ""; if(o.length===1) return o[0].secs.length===1&&o[0].pg.secs.length>1?plain(o[0].secs[0].h):o[0].page.title; if(o.length===2) return o.map(x=>x.page.title).join(" and "); const u=[...new Set(o.map(x=>x.unit.short))]; return u.length===1?u[0]:"Chemistry Notes"; }
function autoUnit(){ const u=[...new Set(order().map(x=>x.unit))]; return u.length===1?u[0].name.replace(": "," – "):u.length?"Regents Chemistry":""; }
function wire(){ const seg=(id,key,after)=>$$(`#${id} button`).forEach(b=>b.addEventListener("click",()=>{ O[key]=b.dataset.v; $$(`#${id} button`).forEach(x=>x.setAttribute("aria-pressed",String(x===b))); after&&after(); render(); }));
  seg("o-blank","blank",()=>{ $("#seed").hidden=O.blank!=="man"; }); seg("o-ex","ex"); seg("o-qs","qs",()=>{ $("#qpkw").hidden=O.qs==="0"; }); seg("o-space","space");
  $("#seed").addEventListener("click",()=>{ PRE.forEach(k=>MAN.add(k)); render(); });
  [["#photos","photos"],["#qpk","qpk"],["#enr","enr"]].forEach(([s,k])=>$(s).addEventListener("change",e=>{ O[k]=e.target.checked; render(); }));
  ["#title","#unit"].forEach(s=>$(s).addEventListener("input",e=>{ e.target.dataset.touched=e.target.value?"1":""; }));
  $("#clear").addEventListener("click",()=>{ sel.clear(); $("#title").dataset.touched=""; $("#unit").dataset.touched=""; syncTree(); render(); });
  $("#pv").addEventListener("click",e=>{ if(O.blank!=="man") return; const w=e.target.closest(".w"); if(!w) return; const k=w.dataset.k, on=!MAN.has(k); on?MAN.add(k):MAN.delete(k); $$(`#pv .w[data-k="${k}"]`).forEach(x=>x.classList.toggle("bl",on)); });
  $("#d-stu").addEventListener("click",()=>run(async()=>save(await makeDocx(false),fname("docx","Guided Notes")),"student packet"));
  $("#d-key").addEventListener("click",()=>run(async()=>save(await makeDocx(true),fname("docx","Teacher Key")),"teacher key"));
  $("#d-ppt").addEventListener("click",()=>run(async()=>save(await makePptx(),fname("pptx","Slides")),"slides"));
  $("#d-all").addEventListener("click",()=>run(async()=>{ const z=new JSZip(); z.file(fname("docx","Guided Notes"),await makeDocx(false)); z.file(fname("docx","Teacher Key"),await makeDocx(true)); z.file(fname("pptx","Slides"),await makePptx()); save(await z.generateAsync({type:"blob"}),fname("zip","")); },"set")); }
async function run(fn,what){ if(!sel.size){ status("Check off some notes first.",true); return; } $$(".dl button").forEach(b=>b.disabled=true); status(`Making the ${what}…`);
  try{ await fn(); status(`✔ The ${what} downloaded.`); }catch(e){ console.error(e); status(`Something went wrong making the ${what}: ${e.message}`,true); }
  $$(".dl button").forEach(b=>b.disabled=false); }
function status(t,err){ const s=$("#status"); s.textContent=t; s.className="status"+(err?" err":""); }
function fname(ext,suffix){ return (($("#title").value||"Chemistry Notes").replace(/[\\/:*?"<>|]+/g,"").replace(/[‘’]/g,"'").replace(/[–—]/g,"-").trim()||"Chemistry Notes")+(suffix?" - "+suffix:"")+"."+ext; }
function save(blob,name){ const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },4000); }

/* ---------------- pictures ---------------- */
/* figures: one bundle per page, builder/pics/<page>.bin (4-byte length, JSON index, WebP pictures). Photos: read from the website page itself. */
const BUN={}, PHOTO={}, PNG={};
const slugOf=f=>f.replace(/-s\d+$/,"");
const bundle=slug=>BUN[slug]||(BUN[slug]=fetch(`builder/pics/${slug}.bin?v=${VER}`).then(r=>{ if(!r.ok) throw new Error("a picture file is missing ("+slug+")"); return r.arrayBuffer(); }).then(b=>{ const n=new DataView(b).getUint32(0,true); return {ix:JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),b,o:4+n}; }));
async function loadImg(src){ const im=new Image(); im.src=src; await im.decode(); return im; }
/* the picture as {data:Uint8Array, ext, url}; Word and PowerPoint cannot read WebP, so figures are redrawn as PNG and photos as JPEG */
function picture(m){ const id=m.t==="photo"?m.slug+"#"+m.i:m.f; return PNG[id]||(PNG[id]=(async()=>{ let im, url0=null, type="image/png";
    if(m.t==="photo"){ const list=await (PHOTO[m.slug]||(PHOTO[m.slug]=fetch(m.slug+".html").then(r=>r.text()).then(h=>[...new DOMParser().parseFromString(h,"text/html").querySelectorAll("img")].map(i=>i.getAttribute("src"))))); im=await loadImg(list[m.i]); type="image/jpeg"; }
    else { const B=await bundle(slugOf(m.f)), [s,n]=B.ix[m.f]; url0=URL.createObjectURL(new Blob([new Uint8Array(B.b,B.o+s,n)],{type:"image/webp"})); im=await loadImg(url0); }
    const c=document.createElement("canvas"); c.width=im.naturalWidth; c.height=im.naturalHeight; const x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,c.width,c.height); x.drawImage(im,0,0); if(url0) URL.revokeObjectURL(url0); return fromCanvas(c,type); })()); }
async function fromCanvas(c,type="image/png"){ const b=await new Promise(r=>c.toBlob(r,type,.9)); return {data:new Uint8Array(await b.arrayBuffer()),ext:type==="image/png"?"png":"jpg",url:URL.createObjectURL(b)}; }

/* ---------------- math drawn as a picture: only for lines that hold a stacked fraction ---------------- */
const CX=document.createElement("canvas").getContext("2d");
const mfont=(pt,r={})=>`${r.i===0?"":"italic "}${r.b?"bold ":""}${pt}px ${CV_MATH}`;
/* boxes: {w,a(scent),d(escent),draw(ctx,x,y)} in points */
function mbox(runs,pt,color){ const parts=[]; if(hasFr(runs)) runs=runs.flatMap(r=>r.fr||r.sub||r.sup||!/[()]/.test(r.x)?[r]:r.x.split(/([()])/).filter(Boolean).map(x=>Object.assign({},r,{x}))); (runs||[]).forEach(r=>{
    if(r.fr){ const n=mbox(r.fr[0],pt,color), d=mbox(r.fr[1],pt,color), w=Math.max(n.w,d.w)+pt*.3, ax=pt*.28, g=pt*.14; parts.push({w:w+pt*.16,a:ax+g+n.a+n.d,d:g+d.a+d.d-ax,draw(c,x,y){ x+=pt*.08; n.draw(c,x+(w-n.w)/2,y-ax-g-n.d); d.draw(c,x+(w-d.w)/2,y-ax+g+d.a); c.strokeStyle="#000"; c.lineWidth=1.5; c.beginPath(); c.moveTo(x,y-ax); c.lineTo(x+w,y-ax); c.stroke(); }}); return; }
    const small=r.sub||r.sup, fs=small?pt*.68:pt, dy=r.sub?pt*.18:r.sup?-pt*.36:0; const t=r.x.replace(/\s+/g," ").replace(/·/g,"⋅"); CX.font=mfont(fs,r); const w=CX.measureText(t).width;
    parts.push({w,a:fs*.78-dy,d:fs*.24+dy,big:/^[()]$/.test(t.trim())?t.trim():null,fs,draw(c,x,y){ c.font=mfont(fs,r); c.fillStyle="#"+(r.c||color||"000000"); c.fillText(t,x,y+dy); if(r.s){ c.strokeStyle="#FF0000"; c.lineWidth=2; c.beginPath(); c.moveTo(x-1,y+dy+fs*.12); c.lineTo(x+w+1,y+dy-fs*.62); c.stroke(); } }}); });
  const a=Math.max(pt*.78,...parts.map(p=>p.a)), d=Math.max(pt*.24,...parts.map(p=>p.d));
  /* parentheses around a fraction grow to its height */
  const tall=parts.some(p=>p.a>pt*1.05); const open=[]; if(tall) parts.forEach((p,i)=>{ if(p.big==="(") open.push(i); else if(p.big){ const o=open.pop(); if(o!=null&&!parts.slice(o+1,i).some(q=>q.a>pt*1.05)) parts[o].big=p.big=null; } }); if(tall) parts.forEach(p=>{ if(!p.big) return; const h=a+d-2, k=h/(p.fs*1.05), w=pt*.38, ch=p.big; p.w=w; p.draw=(c,x,y)=>{ c.save(); c.strokeStyle="#000"; c.lineWidth=1.6; c.beginPath(); const x0=ch==="("?x+w*.85:x+w*.15, x1=ch==="("?x-w*.1:x+w*1.1; c.moveTo(x0,y-a+2); c.quadraticCurveTo(x1,y-a+2+h/2,x0,y-a+h); c.stroke(); c.restore(); }; });
  return {w:parts.reduce((s,p)=>s+p.w,0),a,d,h:a+d,draw(c,x,y){ parts.forEach(p=>{ p.draw(c,x,y); x+=p.w; }); }}; }
/* a line of math as a picture; long lines break after = or before × ( */
async function mathPic(runs,pt,maxW,color){ let lines=[runs]; const fits=()=>lines.every(l=>mbox(l,pt,color).w<=maxW);
  if(!fits()){ const all=runs.flatMap(r=>r.fr||r.sub||r.sup?[r]:r.x.split(/(?<=[=→])|(?=×)|(?=\n)|(?<=;)|(?=\()|(?<=\()/).map(x=>Object.assign({},r,{x}))); lines=[[]]; all.forEach(r=>{ const cur=lines[lines.length-1]; if(cur.length&&(/^\n/.test(r.x)||(mbox(cur.concat([r]),pt,color).w>maxW&&!/^[).,]/.test(r.x)))){ const nl=[]; while(cur.length>1&&!cur[cur.length-1].fr&&/\($/.test(cur[cur.length-1].x)) nl.unshift(cur.pop()); lines.push(nl.concat([r])); } else cur.push(r); }); }
  const boxes=lines.map(l=>mbox(l,pt,color)), gap=pt*.3, w=Math.ceil(Math.max(...boxes.map(b=>b.w))+6), h=Math.ceil(boxes.reduce((s,b)=>s+b.h+gap,-gap)+6), K=4; const c=document.createElement("canvas"); c.width=w*K; c.height=h*K; const x=c.getContext("2d"); x.scale(K,K); x.fillStyle="#fff"; x.fillRect(0,0,w,h); let y=3; boxes.forEach(b=>{ b.draw(x,(w-b.w)/2,y+b.a); y+=b.h+gap; });
  return Object.assign(await fromCanvas(c),{w,h}); }

/* ---------------- measuring text (points) ---------------- */
function lineCount(runs,pt,w,bold,math){ let n=1, x=0; (runs||[]).forEach(r=>{ if(r.fr){ x+=Math.max(...r.fr.map(f=>plain(f).length))*pt*.5+pt*.4; return; } const m=math||r.m; const fs=r.sub||r.sup?pt*.66:pt; CX.font=`${m?"italic ":""}${bold||r.b||r.def||r.k?"bold ":""}${fs}px ${m?CV_MATH:CV_TEXT}`;
    r.x.split(/(\n|\s+)/).forEach(t=>{ if(!t) return; if(t.includes("\n")){ n++; x=0; return; } const tw=CX.measureText(t).width*1.02; if(x+tw>w&&x>0&&t.trim()){ n++; x=0; } if(t.trim()||x>0) x+=tw; }); }); return n; }
const SZ=[20,18,16,16], IND=[14.4,54,90,115];
const paraH=(p,w)=>{ const l=Math.min(p.lvl,3), fs=SZ[l]; const fr=p.r.some(r=>r.fr); return lineCount(p.r,fs,w-IND[l])*fs*1.12*(fr?1.7:1)+(l?5:12); };
const parasH=(ps,w)=>ps.reduce((a,p)=>a+paraH(p,w),0);

/* ---------------- from website blocks to a teaching sequence, shared by the slides and the packet ---------------- */
const CW=626, CH=404, CX0=286, CY0=60;   /* content area of a slide in points (panel on the left, bar on the right) */
const FIG=0.92;                          /* website pixels → slide points for a figure at normal size */
function plan(x,s){ const G=[], V=[], EX=[]; let lastVis=null, orphan=null;
  const paras=(it,lvl,o,n)=>{ const a=[{r:it.r,tk:it.tk,lvl,n:o?n:0}]; it.sub.forEach(l=>l.items.forEach((y,j)=>a.push(...paras(y,lvl+1,l.o,j+1)))); return a; };
  const vis=v=>{ V.push(Object.assign(v,{at:G.length})); lastVis=v; };
  let run=0;
  const eq=it=>!it.sub.length&&hasFr(it.r)&&it.r.every(r=>r.fr||r.m||r.sup||r.sub||!/[A-Za-z]{4,}/.test(r.x));
  s.b.forEach(b=>{
    if(b.t==="list"&&!b.o&&b.items.some(eq)){ b.items.forEach(it=>{ if(eq(it)) vis({k:"fml",r:it.r,v:[],notes:[]}); else G.push(paras(it,0,0,0)); }); orphan=null; return; }
    if(b.t==="list"){ if(b.o&&orphan){ const g=orphan; b.items.forEach((it,j)=>g.push(...paras(it,1,1,j+1))); } else if(b.o){ b.items.forEach((it,j)=>{ const p=paras(it,0,1,j+1); p.cont=j>0; G.push(p); }); } else b.items.forEach(it=>G.push(paras(it,0,0,0))); orphan=null; lastVis=null; }
    else if((b.t==="p"||(b.t==="box"&&!b.tag))&&eq({r:b.r,sub:[]})){ vis({k:"fml",r:b.r,v:[],notes:[]}); orphan=null; }
    else if(b.t==="p"){ if(b.intro&&s.b.some(q=>q.t==="list")) return; const t=plain(b.r).trim(); if(lastVis&&(b.mu||b.ctr)&&t.length<260&&lastVis.k!=="fml"){ lastVis.notes.push(b.r); return; } const g=[{r:b.r,tk:b.tk,lvl:0,n:0}]; G.push(g); orphan=/:$/.test(t)?g:null; lastVis=null; }
    else if(b.t==="box"){ if(lastVis&&!b.tag&&plain(b.r).length<330&&lastVis.notes.length<2) lastVis.notes.push(b.r); else vis({k:"box",tag:b.tag,r:b.r,notes:[]}); orphan=null; }
    else if(b.t==="img") vis({k:"img",m:b,w:b.w*FIG,h:b.h*FIG,notes:b.cap&&b.cap.length?[b.cap]:[]});
    else if(b.t==="photo"){ if(!O.photos) return; const k=Math.min(360/b.w,215/b.h); vis({k:"photo",m:Object.assign({slug:x.page.slug},b),w:b.w*k,h:b.h*k,notes:[],name:b.name,cap:b.cap,cred:b.cred}); lastVis=null; }
    else if(b.t==="fml") vis({k:"fml",r:b.m,v:b.v,notes:[]});
    else if(b.t==="table") vis({k:"table",rows:b.rows,notes:[]});
    else if(b.t==="ex"){ const n=EX.length; if(n<(O.ex==="all"?99:+O.ex)) EX.push(Object.assign({},b,{q:b.q&&b.q.length?b.q:s.h.concat(b.lab?[{x:": "}].concat(chem(b.lab)):[])})); lastVis=null; orphan=null; } });
  /* a photo that opens the section goes after the first idea, so the notes open on the chemistry */
  const out=[]; let cur=null; const q=V.slice(); const open=()=>{ cur={paras:[],v:null}; out.push(cur); };
  const g2=[]; G.forEach(g=>{ let h=parasH(g,CW); if(h<=CH-10){ g2.push(g); return; } let part=[]; g.forEach(p=>{ if(part.length&&parasH(part.concat([p]),CW)>CH-10){ g2.push(part); part=[]; } part.push(p); }); if(part.length) g2.push(part); });
  const minV=v=>v?Math.min(visH(v,CW).h,v.k==="table"||v.k==="box"||v.k==="fml"?999:210):0;
  g2.forEach((g,gi)=>{ const need=parasH(g,CW); const nx=q[0];
    if(cur){ const room=CH-(cur.v?minV(cur.v)+10:0); if(parasH(cur.paras.concat(g),CW)<=room){ cur.paras.push(...g); return; } }
    open(); if(nx&&need+minV(nx)+10<=CH) cur.v=q.shift(); cur.paras.push(...g); });
  while(q.length){ const v=q.shift(); out.push({paras:[],v}); }
  /* a leftover note or example box joins the slide before it instead of sitting alone */
  for(let i=1;i<out.length;i++){ const a=out[i-1], b=out[i]; if(b.paras.length||b.v2||!b.v||b.v.k!=="box"||b.v.notes.length) continue; const nt=(b.v.tag?[{x:(b.v.tag==="Example"?"Ex:":b.v.tag+":")+" ",b:1}]:[]).concat(b.v.r); if(!a.v||a.v.notes.length>3) continue;
    const t=Object.assign({},a.v,{notes:a.v.notes.concat([nt])}), free=CH-(a.paras.length?parasH(a.paras,CW)+14:0); const pic=/^(img|photo)$/.test(a.v.k), full=visH(t,CW).h; if(full<=free||(pic&&free-(full-visH(Object.assign({},a.v,{notes:[]}),CW).h)>=170)){ a.v=t; out.splice(i,1); i--; } }
  /* a picture that no longer fits its last note moves to its own slide with all of its notes */
  for(let i=1;i<out.length;i++){ const a=out[i-1], b=out[i]; if(b.paras.length||b.v2||!b.v||b.v.k!=="box"||b.v.notes.length||!a.v||!a.paras.length||a.v.k!=="img") continue; const t=Object.assign({},a.v,{notes:a.v.notes.concat([(b.v.tag?[{x:"Ex: ",b:1}]:[]).concat(b.v.r)])}); if(CH-visH(Object.assign({},t,{h:1}),CW).h>=150){ a.v=null; b.v=t; } }
  for(let i=0;i+1<out.length;i++){ const a=out[i]; if(a.paras.length||!a.v||a.v.k!=="img"||a.v.h>48||a.v.notes.length||!out[i+1].v||!out[i+1].v.m||!out[i+1].v.m.card) continue; for(let j=i+1;j<out.length&&out[j].v&&out[j].v.m&&out[j].v.m.card;j++){ out[j].key=a.v; out[j].keyN=j===i+1; } out.splice(i,1); }
  /* formulas that would each sit alone are stacked on one slide */
  for(let i=1;i<out.length;i++){ const a=out[i-1], b=out[i]; if(b.paras.length||!b.v||b.v.k!=="fml"||!a.v||!["fml","table"].includes(a.v.k)||a.v2) continue; const t=Object.assign({},a.v,{also:(a.v.also||[]).concat([b.v])}); if(visH(t,CW).h+(a.paras.length?parasH(a.paras,CW)+14:0)<=CH){ a.v=t; out.splice(i,1); i--; } }
  /* two small figures left over share a slide */
  for(let i=0;i+1<out.length;i++){ const a=out[i], b=out[i+1]; if(!a.paras.length&&!b.paras.length&&a.v&&b.v&&!a.v2&&["img","photo"].includes(a.v.k)&&["img","photo"].includes(b.v.k)&&(a.v.w<300&&b.v.w<300||a.v.m.card&&b.v.m.card)){ a.v2=b.v; out.splice(i+1,1); } }
  /* a text-only slide next to a slide with a small figure borrows that figure (slides only) */
  out.forEach((o,i)=>{ if(o.v||!o.paras.length) return; const near=[out[i-1],out[i+1]].find(n=>n&&n.v&&["img","fml"].includes(n.v.k)&&parasH(o.paras,CW)+minV(n.v)+10<=CH); if(near) o.rep=near.v; });
  return {slides:out,ex:EX}; }
/* size of a visual when it is given a width and at most a height: {w,h} in points, notes included */
function visH(v,w,maxH=CH){ if(v.also){ const a=visH(Object.assign({},v,{also:null}),w,maxH), e=v.also.reduce((s,q)=>s+visH(q,w,maxH).h+6,0); return Object.assign(a,{h:a.h+e}); } const notesH=v.notes.reduce((a,n)=>a+lineCount(n,15,Math.min(w,520)-16)*18+14,0);
  if(v.k==="img"||v.k==="photo"){ const cap=v.k==="photo"?photoCap(v):0; const k=Math.min(1.15,w/v.w,Math.max(60,maxH-notesH-cap)/v.h); return {w:v.w*k,h:v.h*k+notesH+cap,ih:v.h*k,notesH}; }
  if(v.k==="table"){ const T=tableSize(v.rows,w); return {w:T.w,h:T.h+notesH,notesH,T}; }
  if(v.k==="fml"){ const b=v.r.length?mbox(v.r,28):{h:0,w:0}; const vh=v.v.reduce((a,r)=>a+lineCount(r,16,w-60)*20,0); return {w,h:(b.h?b.h+22:0)+vh+(v.v.length?10:0)+notesH,notesH,mh:b.h}; }
  return {w,h:lineCount(v.r,16,w-24)*19.5+(v.tag?24:0)+16+notesH,notesH}; }
const photoCap=v=>(v.name||(v.cap&&v.cap.length)?lineCount([{x:(v.name?v.name+". ":"")+plain(v.cap)}],14,440)*17+4:0)+(v.cred?12:0);
function tableSize(rows,w){ const n=Math.max(...rows.map(r=>r.reduce((a,c)=>a+(c.cs||1),0))); const fs=rows.length>9||n>5?13:15; const len=Array(n).fill(30); rows.forEach(r=>{ let c0=0; r.forEach(c=>{ if(!(c.cs>1)){ CX.font=`${c.h?"bold ":""}${fs}px ${CV_TEXT}`; const t=plain(c.r); len[c0]=Math.max(len[c0],Math.min(230,Math.max(CX.measureText(t).width/(t.length>30?1.8:1),...t.split(/\s+/).map(z=>CX.measureText(z).width))+20)); } c0+=c.cs||1; }); });
  const sum=len.reduce((a,b)=>a+b,0), tw=Math.min(w,Math.max(sum*1.12,Math.min(w,300))), cols=len.map(l=>l/sum*tw); const hs=rows.map(r=>{ let c0=0; return Math.max(...r.map(c=>{ const cw=cols.slice(c0,c0+(c.cs||1)).reduce((a,b)=>a+b,0); c0+=c.cs||1; return (c.rs>1?1:lineCount(c.r,fs,cw-15,c.h))*fs*1.2+8; })); }); return {w:tw,h:hs.reduce((a,b)=>a+b,0),cols,hs,fs,n}; }
/* practice questions of a page, spread over the whole Learning Check when only some are wanted */
function questions(x){ const q=x.pg.lc||[]; const n=O.qs==="all"?q.length:+O.qs; if(q.length<=n) return q; return Array.from({length:n},(_,i)=>q[Math.floor(i*q.length/n)]); }
const answer=q=>{ if(q.k==="mc") return [{x:`(${q.a}) `,b:1}].concat(q.e||[]); if(q.md) return q.md.flatMap((m,i)=>(i?[{x:"\n"}]:[]).concat(q.md.length>1?[{x:"• "}]:[],m)); return (q.v?[{x:q.v+" ",b:1}].concat(q.u||[],[{x:"\n"}]):[]).concat(q.e||[]); };

window.__pb={sel,O,MAN,PRE,order,plan,makeDocx:k=>makeDocx(k),makePptx:()=>makePptx(),setPage:(s,on)=>{ setPage(s,on); syncTree(); render(); },setSec:(k,on)=>{ on?sel.add(k):sel.delete(k); syncTree(); render(); },render,start,data:()=>DATA};

/* ---------------- preview (the packet as students get it) ---------------- */
function styleHTML(x,st,key){ if(st.sub) x=`<sub>${x}</sub>`; if(st.sup) x=`<sup>${x}</sup>`; if(st.b||st.def||st.k||key) x=`<b>${x}</b>`; if(st.i||st.k||st.m) x=`<i>${x}</i>`; if(st.def||st.u) x=`<u>${x}</u>`; if(st.s) x=`<s>${x}</s>`; if(st.m) x=`<span class="mt">${x}</span>`; return x; }
const frHTML=r=>`<span class="fr"><span>${R2H(r.fr[0])}</span><span>${R2H(r.fr[1])}</span></span>`;
function R2H(runs){ return (runs||[]).map(r=>r.fr?frHTML(r):styleHTML(esc(r.x),r).replace(/\n/g,"<br>")).join(""); }
function render(){ const pv=$("#pv"); $("#pvwrap").classList.toggle("manual",O.blank==="man"); const o=order(); const B=blanks();
  const pages=o.length, secs=o.reduce((a,x)=>a+x.secs.length,0); $("#count").textContent=secs?`${secs} section${secs>1?"s":""} from ${pages} page${pages>1?"s":""}`:"Nothing chosen yet.";
  $("#hint").innerHTML=O.blank==="man"?"<b>Choose my own:</b> click any word in the bullets to make it a blank (click again to undo). Blanks are shaded.":O.blank==="pre"?"<b>Pre-chosen blanks</b> are shaded: key words in the explanations, never the vocabulary terms. Each blank is sized to fit its answer. Switch to “Choose my own” to change them.":"No blanks: the packet has the full notes.";
  if(!secs){ pv.innerHTML=`<div class="empty">Check off some notes to see a preview.</div>`; return; }
  const W=p=>p.tk?p.tk.map(t=>t.fr?frHTML(t.st):t.sp?esc(t.w):`<span class="w${B.has(t.k)?" bl":""}" data-k="${t.k}">${styleHTML(esc(t.w),t.st)}</span>`).join(""):R2H(p.r);
  let slides=1, h="";
  const visual=v=>{ let s=""; if(v.k==="img") s=`<figure><img data-f="${v.m.f}" style="width:${Math.round(v.w*.95)}px" alt="${esc(v.m.alt||"")}"></figure>`; else if(v.k==="photo") s=`<figure><img data-ph="${v.m.slug}#${v.m.i}" style="width:${Math.round(v.w*.8)}px" alt="${esc(v.m.alt||"")}"><figcaption>${v.name?`<b>${esc(v.name)}.</b> `:""}${R2H(v.cap)}<small>${esc(v.cred||"")}</small></figcaption></figure>`;
    else if(v.k==="table") s=`<table>${v.rows.map(r=>`<tr>${r.map(c=>`<t${c.h?"h":"d"}${c.cs?` colspan="${c.cs}"`:""}${c.rs?` rowspan="${c.rs}"`:""}>${R2H(c.r)}</t${c.h?"h":"d"}>`).join("")}</tr>`).join("")}</table>`;
    else if(v.k==="fml") s=`<div class="fml">${v.r.length?`<div class="eq">${R2H(v.r)}</div>`:""}${v.v.map(r=>`<div>${R2H(r)}</div>`).join("")}</div>`; else s=`<div class="box">${v.tag?`<b>${esc(v.tag==="Example"?"Ex:":v.tag)}</b> `:""}${R2H(v.r)}</div>`;
    return s+v.notes.map(n=>`<div class="cap">${R2H(n)}</div>`).join("")+(v.also||[]).map(visual).join(""); };
  PHM={}; o.forEach(x=>{ if(pages>1){ h+=`<h2>${esc(x.page.title)}</h2>`; slides++; } x.secs.forEach(s=>{ const P=plan(x,s); slides+=P.slides.length+P.ex.length; h+=`<h3${s.enr?' class="enr"':""}>${R2H(s.h)}${s.enr?" (Enrichment)":""}</h3>`;
      P.slides.forEach(u=>{ u.paras.forEach(p=>h+=`<div class="li l${Math.min(p.lvl,3)}"><span class="bu">${p.n?p.n+".":["➢","o","▪","▪"][Math.min(p.lvl,3)]}</span><span>${W(p)}</span></div>`); [u.keyN&&u.key,u.v,u.v2].forEach(v=>{ if(v){ if(v.k==="photo") PHM[v.m.slug+"#"+v.m.i]=v.m; h+=visual(v); } }); });
      P.ex.forEach(e=>h+=`<div class="ex"><div class="exq"><b>Ex:</b> ${R2H(e.q)}</div>${e.steps.map((t,i)=>`<div class="exs"><div><u><b>Step ${i+1}:</b></u> ${R2H(t.r)}</div><div class="exm">${t.g?`<img data-f="${t.g.f}" style="width:${Math.round(Math.min(300,t.g.w*.7))}px" alt="">`:""}${t.m?`<span class="mt"><i>${R2H(t.m)}</i></span>`:""}${t.tb?tbHTML(t.tb):""}</div></div>`).join("")}</div>`); });
    const qs=O.qs==="0"?[]:questions(x); slides+=qs.length; });
  if(O.qs!=="0"&&o.some(x=>questions(x).length)) slides++;
  $("#count").textContent+=`  ·  about ${slides} slides`; pv.innerHTML=h; hydrate(); }
const tbHTML=t=>`<table>${t.rows.map(r=>`<tr>${r.map(c=>`<t${c.h?"h":"d"}>${R2H(c.r)}</t${c.h?"h":"d"}>`).join("")}</tr>`).join("")}</table>`;
let PHM={};
function hydrate(){ const io=new IntersectionObserver(es=>es.forEach(e=>{ if(!e.isIntersecting) return; io.unobserve(e.target); const im=e.target, m=im.dataset.f?{t:"img",f:im.dataset.f}:PHM[im.dataset.ph]; picture(m).then(p=>{ im.src=p.url; }).catch(()=>{ im.alt="(picture could not be loaded)"; }); }),{rootMargin:"600px"}); $$("#pv img").forEach(i=>{ i.style.minHeight="40px"; io.observe(i); }); }

/* ---------------- Word packet ---------------- */
/* his packet: Letter, 0.5 in margins, Corbel 12, centered bold underlined headings, ➢ / o / ▪ bullets, black key phrases */
async function makeDocx(key){ const D=window.docx, {Paragraph,TextRun,ImageRun,Table,TableRow,TableCell,WidthType,AlignmentType:AL,BorderStyle:BS,VerticalAlign:VA}=D; const B=blanks(), LINE=O.space==="2"?480:360, KEYC="C00000", kids=[];
  const NB={style:BS.NONE,size:0,color:"auto"}, none={top:NB,bottom:NB,left:NB,right:NB}, bd=(sz,color="000000")=>{ const b={style:BS.SINGLE,size:sz,color}; return {top:b,bottom:b,left:b,right:b}; };
  const tr=(r,o={})=>new TextRun(Object.assign({text:r.x,font:r.m?MATH:FONT,bold:!!(r.b||r.def||r.k),italics:!!(r.i||r.k||r.m),underline:r.def||r.u?{}:undefined,strike:!!r.s,subScript:!!r.sub,superScript:!!r.sup},o));
  const mr=runs=>(runs||[]).map(r=>r.fr?frac(r):r.sup?new D.MathSuperScript({children:[new D.MathRun("\u200B")],superScript:[new D.MathRun(r.x)]}):r.sub?new D.MathSubScript({children:[new D.MathRun("\u200B")],subScript:[new D.MathRun(r.x)]}):new D.MathRun(r.x));
  const frac=r=>new D.MathFraction({numerator:mr(r.fr[0]),denominator:mr(r.fr[1])});
  const rr=(runs,o={})=>{ const out=[]; (runs||[]).forEach(r=>{ if(r.fr){ out.push(new D.Math({children:[frac(r)]})); return; }
      if(r.blank){ if(key) r.blank.forEach(p=>out.push(tr(Object.assign({},p,{b:1,i:1}),Object.assign({},o,{color:KEYC,underline:{}})))); else out.push(new TextRun(Object.assign({text:"_".repeat(blankLen(r.blank)),font:FONT,bold:true,italics:true},o))); return; }
      r.x.split("\n").forEach((t,i)=>{ if(i) out.push(new TextRun({break:1,font:FONT})); if(t) out.push(tr(Object.assign({},r,{x:t}),o)); }); }); return out; };
  const P=(children,o={})=>new Paragraph(Object.assign({children},o));
  const pic=async(m,w,h)=>{ const p=await picture(m); return new ImageRun({type:p.ext,data:p.data,transformation:{width:Math.round(w*4/3),height:Math.round(h*4/3)},altText:{title:"Figure",name:"Figure",description:m.alt||"Figure"}}); };
  const mpic=async(runs,pt,w)=>{ const p=await mathPic(runs,pt,w); return new ImageRun({type:"png",data:p.data,transformation:{width:Math.round(p.w*4/3),height:Math.round(p.h*4/3)},altText:{title:"Math",name:"Math",description:uni(runs)}}); };
  const mathP=async(runs,pt,w,o={})=>hasFr(runs)||runs.some(r=>r.s)?P([await mpic(runs,pt,w)],Object.assign({alignment:AL.CENTER},o)):P(rr(runs.map(r=>Object.assign({},r,{m:1})),{size:pt*2}),Object.assign({alignment:AL.CENTER},o));
  const capP=(n,more)=>P(rr(n,{size:21}),{alignment:AL.LEFT,keepLines:true,keepNext:more,indent:{left:1500,right:1500},spacing:{before:60,after:60},border:{top:{style:BS.SINGLE,size:8,color:"000000",space:3},bottom:{style:BS.SINGLE,size:8,color:"000000",space:3},left:{style:BS.SINGLE,size:8,color:"000000",space:5},right:{style:BS.SINGLE,size:8,color:"000000",space:5}}});
  const gap=(n=120)=>kids.push(P([],{spacing:{after:0,line:n,lineRule:"exact"}}));
  const tableOf=(rows,w,o={})=>{ const T=tableSize(rows,w); const fs=o.fs||(T.n>5?18:21); return new Table({width:{size:Math.round(T.w*20),type:WidthType.DXA},columnWidths:T.cols.map(c=>Math.round(c*20)),alignment:AL.CENTER,rows:rows.map((r,i)=>new TableRow({cantSplit:true,tableHeader:i===0&&r.every(c=>c.h),children:r.map(c=>new TableCell({columnSpan:c.cs,rowSpan:c.rs,verticalAlign:VA.CENTER,shading:c.h?{fill:TEAL,color:"auto",type:"clear"}:i%2?{fill:"E7F6F9",color:"auto",type:"clear"}:undefined,borders:bd(4,"BBE6EF"),margins:{top:40,bottom:40,left:80,right:80},children:[P(rr(c.r,Object.assign({size:fs},c.h?{color:"FFFFFF",bold:true}:{})),{alignment:AL.CENTER,keepNext:i<rows.length-1&&rows.length<16})]}))}))}); };
  const visual=async v=>{ const N=v.notes; if(v.k==="img"||v.k==="photo"){ const k=v.k==="photo"?.72:Math.min(.76,520/v.w,560/v.h); kids.push(P([await pic(v.m,v.w*k,v.h*k)],{alignment:AL.CENTER,spacing:{before:120,after:60},keepNext:!!N.length||v.k==="photo"}));
      if(v.k==="photo"){ const c=(v.name?[{x:v.name+". ",b:1}]:[]).concat(v.cap||[]); if(c.length) kids.push(P(rr(c,{size:20}),{alignment:AL.CENTER,keepNext:!!v.cred,indent:{left:900,right:900}})); if(v.cred) kids.push(P([new TextRun({text:v.cred,size:14,font:FONT,color:"7F7F7F"})],{alignment:AL.CENTER,spacing:{after:120}})); } }
    else if(v.k==="table"){ gap(); kids.push(tableOf(v.rows,520)); gap(); }
    else if(v.k==="fml"){ if(v.r.length) kids.push(await mathP(v.r,18,480,{spacing:{before:120,after:80},keepNext:!!v.v.length,keepLines:true})); for(let i=0;i<v.v.length;i++){ const r=v.v[i]; kids.push(P(hasFr(r)?[await mpic(r,13,500)]:rr(r,{size:22}),{alignment:AL.CENTER,spacing:{after:i===v.v.length-1?140:20},keepNext:i<v.v.length-1})); } }
    else { const r=(v.tag?[{x:(v.tag==="Example"?"Ex:":v.tag+":")+" ",b:1}]:[]).concat(v.r); kids.push(new Table({width:{size:10400,type:WidthType.DXA},alignment:AL.CENTER,rows:[new TableRow({cantSplit:true,children:[new TableCell({borders:bd(8),margins:{top:90,bottom:90,left:160,right:160},children:[P(rr(r,{size:23}))]})]})]})); gap(); }
    N.forEach((n,i)=>kids.push(capP(n,i<N.length-1))); if(N.length) gap(); for(const q of v.also||[]) await visual(q); };
  /* the same block arrow as the slides: blue with a thin black outline */
  const arrow=await (()=>{ const K=8, c=document.createElement("canvas"); c.width=24*K; c.height=17*K; const g=c.getContext("2d"); g.scale(K,K); g.fillStyle="#fff"; g.fillRect(0,0,24,17); g.beginPath(); [[6.5,1],[17.5,1],[17.5,8.5],[23,8.5],[12,16],[1,8.5],[6.5,8.5]].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y)); g.closePath(); g.fillStyle="#"+BLUE; g.fill(); g.strokeStyle="#000"; g.lineWidth=1; g.lineJoin="miter"; g.stroke(); return fromCanvas(c); })();
  const example=async e=>{ const rows=[], W=10500, keep=e.steps.length<=7; const R=(cells,h)=>rows.push(new TableRow({cantSplit:true,children:cells}));
    const cell=(children,o={})=>new TableCell(Object.assign({verticalAlign:VA.CENTER,margins:{top:70,bottom:70,left:130,right:130},children},o));
    R([cell([P([new TextRun({text:"Ex: ",bold:true,size:26,color:BLUE,font:FONT})].concat(rr(e.q,{size:26,bold:true,color:BLUE})),{keepNext:true})],{columnSpan:2,borders:bd(16)})]);
    const LN={style:BS.SINGLE,size:16,color:"000000"};
    for(let i=0;i<e.steps.length;i++){ const s=e.steps[i], last=i===e.steps.length-1, kn={keepNext:keep&&!last};
      R([cell([P([new ImageRun({type:"png",data:arrow.data,transformation:{width:28,height:20},altText:{title:"Arrow",name:"Arrow",description:"Arrow to the next step"}})],{alignment:AL.CENTER,keepNext:true,spacing:{before:20,after:20}})],{columnSpan:2,borders:{top:LN,bottom:LN,left:NB,right:NB},margins:{top:0,bottom:0,left:0,right:0}})]);
      const text=P([new TextRun({text:`Step ${i+1}:`,bold:true,underline:{},size:23,font:FONT}),new TextRun({text:" ",size:23})].concat(rr(s.r,{size:23})),kn); const right=[];
      if(s.g){ const k=Math.min(.72,280/s.g.w,190/s.g.h); right.push(P([await pic(s.g,s.g.w*k,s.g.h*k)],Object.assign({alignment:AL.CENTER},kn))); }
      if(s.m) right.push(await mathP(s.m,15,280,kn)); if(s.tb){ right.push(tableOf(s.tb.rows,230,{fs:19})); right.push(P([],Object.assign({spacing:{line:60,lineRule:"exact"}},kn))); }
      if(right.length) R([cell([text],{borders:{top:LN,bottom:LN,left:LN,right:NB}}),cell(right,{borders:{top:LN,bottom:LN,left:NB,right:LN}})]); else R([cell([text],{columnSpan:2,borders:bd(16)})]); }
    kids.push(new Table({width:{size:W,type:WidthType.DXA},columnWidths:[4400,6100],alignment:AL.CENTER,rows})); gap(200); };
  const H=(t,sz,o={})=>kids.push(P([new TextRun({text:t,bold:true,underline:{},size:sz,font:FONT})],Object.assign({alignment:AL.CENTER,keepNext:true,spacing:{before:0,after:0,line:480,lineRule:"auto"}},o)));
  if($("#unit").value.trim()) H($("#unit").value.trim(),28); H($("#title").value.trim()||"Chemistry Notes",28); if(key) kids.push(P([new TextRun({text:"Teacher Key",bold:true,size:24,color:KEYC,font:FONT})],{alignment:AL.CENTER,spacing:{after:80}}));
  const o=order(); let inst=0; const cur={};
  for(const x of o){ if(o.length>1) H(x.page.title,28,{heading:D.HeadingLevel.HEADING_1,spacing:{before:240,after:0,line:480,lineRule:"auto"}});
    for(const s of x.secs){ const hd=rr(s.h.map(r=>Object.assign({},r,{b:1,u:1})),{size:24}); if(s.enr) hd.push(new TextRun({text:" (Enrichment)",bold:true,underline:{},size:24,font:FONT})); kids.push(P(hd,{heading:D.HeadingLevel.HEADING_2,alignment:AL.CENTER,keepNext:true,spacing:{before:160,after:0,line:480,lineRule:"auto"}}));
      const Pn=plan(x,s); for(const u of Pn.slides){ const n=u.paras.length; u.paras.forEach((p,i)=>{ const l=Math.min(p.lvl,3); if(p.n===1||(p.n&&cur[l]==null)) cur[l]=++inst; const runs=p.tk?toRuns(p.tk,B):p.r;
            kids.push(P(rr(runs),{numbering:p.n?{reference:"num",level:l,instance:cur[l]}:{reference:"bul",level:l},keepLines:true,keepNext:/:$/.test(plain(p.r).trim())&&i<n-1||(i===n-1&&!!u.v),spacing:{line:LINE,lineRule:"auto",after:0}})); });
          if(u.key&&u.keyN) await visual(u.key);
          if(u.v&&u.v2&&u.v.k==="img"&&u.v2.k==="img"&&!u.v.notes.length&&!u.v2.notes.length){ const f=v=>Math.min(.72,255/v.w,330/v.h); kids.push(P([await pic(u.v.m,u.v.w*f(u.v),u.v.h*f(u.v)),new TextRun("    "),await pic(u.v2.m,u.v2.w*f(u.v2),u.v2.h*f(u.v2))],{alignment:AL.CENTER,spacing:{before:100,after:80}})); }
          else { if(u.v) await visual(u.v); if(u.v2) await visual(u.v2); } }
      for(const e of Pn.ex) await example(e); } }
  if(O.qpk&&O.qs!=="0"&&o.some(x=>questions(x).length)){ kids.push(P([new TextRun({text:"Building Understandings",bold:true,underline:{},size:28,font:FONT})],{alignment:AL.CENTER,pageBreakBefore:true,keepNext:true,spacing:{after:160}})); let n=0;
    for(const x of o) for(const q of questions(x)){ n++; const more={keepNext:true,keepLines:true}; kids.push(P([new TextRun({text:n+".  ",bold:true,font:FONT})].concat(rr(q.s)),Object.assign({spacing:{before:220,after:60}},more)));
        for(const f of q.f||[]){ if(f.t==="table"){ kids.push(tableOf(f.rows,420)); gap(); } else { const k=Math.min(.69,360/f.w,230/f.h); kids.push(P([await pic(f,f.w*k,f.h*k)],Object.assign({alignment:AL.CENTER},more))); } }
        if(q.c) for(let i=0;i<q.c.length;i++){ const c=q.c[i], lab=new TextRun({text:`(${i+1})  `,font:FONT}); let ch; if(c.f){ const k=Math.min(.69,200/c.w,90/c.h); ch=[lab,await pic(c,c.w*k,c.h*k)]; } else ch=[lab].concat(rr(c.r)); kids.push(P(ch,{indent:{left:440},spacing:{after:30},keepLines:true,keepNext:i<q.c.length-1||key})); }
        else for(let i=0,m=q.k==="cr"?Math.max(3,(q.p||[]).length*3):q.k==="num"?3:1;i<m;i++) kids.push(P([],{spacing:{line:520,lineRule:"exact"},indent:{left:440},border:{bottom:{style:BS.SINGLE,size:6,color:"7F7F7F",space:1},between:{style:BS.SINGLE,size:6,color:"7F7F7F",space:1}}}));
        if(key) kids.push(P([new TextRun({text:"Answer: ",bold:true,color:KEYC,font:FONT,size:22})].concat(rr(answer(q),{color:KEYC,size:22})),{indent:{left:440},spacing:{before:40,after:80}})); } }
  const L=(text,font,i)=>({level:i,format:D.LevelFormat.BULLET,text,alignment:AL.LEFT,style:{paragraph:{indent:{left:360+i*430,hanging:360}},run:{font}}});
  const doc=new D.Document({creator:"Mr. Lipp",title:$("#title").value||"Chemistry Notes",styles:{default:{document:{run:{font:FONT,size:24}},heading1:{run:{font:FONT,size:28,color:"000000"}},heading2:{run:{font:FONT,size:24,color:"000000"}}}},
    numbering:{config:[{reference:"bul",levels:[L("\uF0D8","Wingdings",0),L("o","Courier New",1),L("\uF0A7","Wingdings",2),L("\uF0A7","Wingdings",3)]},{reference:"num",levels:[0,1,2,3].map(i=>({level:i,format:i%2===0||i===1?D.LevelFormat.DECIMAL:D.LevelFormat.LOWER_LETTER,text:`%${i+1}.`,alignment:AL.LEFT,style:{paragraph:{indent:{left:360+i*430,hanging:360}}}}))}]},
    sections:[{properties:{page:{size:{width:12240,height:15840},margin:{top:720,bottom:720,left:720,right:720}}},footers:{default:new D.Footer({children:[P([new TextRun({children:[D.PageNumber.CURRENT],size:18,font:FONT,color:"7F7F7F"})],{alignment:AL.CENTER})]})},children:kids}]});
  return D.Packer.toBlob(doc); }

/* ---------------- PowerPoint ---------------- */
const E=pt=>Math.round(pt*12700);
async function makePptx(){ const Z=await JSZip.loadAsync(await (await fetch("builder/lib/template.pptx?v="+VER)).arrayBuffer()); const slides=[], media=new Map();
  const NS='xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"', RT="http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const X=s=>esc(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"");
  class Slide{ constructor(layout){ this.layout=layout; this.sh=[]; this.id=1; this.rels=[]; this.clicks=[]; this.colors={}; this.notes=""; slides.push(this); }
    nid(){ return ++this.id; }
    color(k){ if(!(k in this.colors)) this.colors[k]=KEYS[Object.keys(this.colors).length%KEYS.length]; return this.colors[k]; }
    image(p){ if(!media.has(p)) media.set(p,`image${media.size+1}.${p.ext}`); let r=this.rels.find(q=>q.p===p); if(!r){ r={p,id:"rId"+(this.rels.length+10)}; this.rels.push(r); } return r.id; } }
  const fill=c=>c?`<a:solidFill><a:srgbClr val="${c}"/></a:solidFill>`:"<a:noFill/>";
  const rpr=(S,r,o={})=>{ const k=r.k&&!o.nokey, c=r.c||(k?S.color(r.k):o.color); const sz=o.sz?` sz="${Math.round(o.sz*100)}"`:""; const bold=o.b||r.b||r.def||k, it=o.i||r.i||k||r.m||o.math; return `<a:rPr lang="en-US"${sz}${bold?' b="1"':""}${it?' i="1"':""}${r.def||r.u||o.u?' u="sng"':""}${r.s?' strike="sngStrike"':""}${r.sub?' baseline="-25000"':r.sup?' baseline="30000"':""} dirty="0">${c?fill(c):""}${r.m||o.math?`<a:latin typeface="${MATH}"/><a:ea typeface="${MATH}"/>`:""}</a:rPr>`; };
  const om=(runs,sz)=>(runs||[]).map(r=>{ const pr=`<a:rPr lang="en-US"${sz?` sz="${sz*100}"`:""} i="1"><a:latin typeface="${MATH}"/></a:rPr>`; const t=x=>`<m:r>${pr}<m:t xml:space="preserve">${X(x)}</m:t></m:r>`; if(r.fr) return `<m:f><m:num>${om(r.fr[0],sz)}</m:num><m:den>${om(r.fr[1],sz)}</m:den></m:f>`; if(r.sup) return `<m:sSup><m:e>${t("\u200B")}</m:e><m:sup>${t(r.x)}</m:sup></m:sSup>`; if(r.sub) return `<m:sSub><m:e>${t("\u200B")}</m:e><m:sub>${t(r.x)}</m:sub></m:sSub>`; return t(r.x); }).join("");
  /* runs → DrawingML; native=true writes stacked fractions as PowerPoint equations, false writes them on one line for programs without equations */
  const RX=(S,runs,o={},native)=>(runs||[]).map(r=>{ if(r.fr) return native?`<a14:m xmlns:a14="http://schemas.microsoft.com/office/drawing/2010/main"><m:oMath xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">${om([r],o.sz)}</m:oMath></a14:m>`:RX(S,frLine(r),o); return r.x.split("\n").map((t,i)=>(i?"<a:br/>":"")+(t?`<a:r>${rpr(S,r,o)}<a:t>${X(t)}</a:t></a:r>`:"")).join(""); }).join("");
  const frLine=r=>{ const w=f=>{ const z=f.map(q=>Object.assign({m:1},q)); return plain(f).length>1&&/[\s+×−-]/.test(plain(f))?[{x:"(",m:1}].concat(z,[{x:")",m:1}]):z; }; return w(r.fr[0]).concat([{x:" / ",m:1}],w(r.fr[1])); };
  /* a shape whose text holds a fraction is written twice: once with real equations, once on one line */
  const both=(frac,make)=>frac?`<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"><mc:Choice xmlns:a14="http://schemas.microsoft.com/office/drawing/2010/main" Requires="a14">${make(true)}</mc:Choice><mc:Fallback>${make(false)}</mc:Fallback></mc:AlternateContent>`:make(false);
  const xf=(x,y,w,h)=>`<a:xfrm><a:off x="${E(x)}" y="${E(y)}"/><a:ext cx="${E(w)}" cy="${E(h)}"/></a:xfrm>`;
  const TB=(S,o)=>{ const id=o.id||S.nid(); const frac=o.paras.some(p=>hasFr(p.r)); return both(frac,nat=>`<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${X(o.name||"Text "+id)}"/><p:cNvSpPr${o.line||o.fill?"":' txBox="1"'}/><p:nvPr/></p:nvSpPr><p:spPr>${xf(o.x,o.y,o.w,o.h)}<a:prstGeom prst="${o.geom||"rect"}"><a:avLst/></a:prstGeom>${fill(o.fill)}${o.line?`<a:ln w="${E(o.lw||1)}">${fill(o.line)}</a:ln>`:"<a:ln><a:noFill/></a:ln>"}</p:spPr><p:txBody><a:bodyPr wrap="square" lIns="${E(o.in??6)}" tIns="${E(o.inv??3)}" rIns="${E(o.in??6)}" bIns="${E(o.inv??3)}" anchor="${o.anchor||"ctr"}"><a:noAutofit/></a:bodyPr><a:lstStyle/>${o.paras.map(p=>`<a:p><a:pPr algn="${p.al||"l"}"${p.ml?` marL="${E(p.ml)}" indent="${E(-(p.hang||0))}"`:""}>${p.sb?`<a:spcBef><a:spcPts val="${p.sb*100}"/></a:spcBef>`:""}<a:buNone/></a:pPr>${RX(S,p.r,Object.assign({sz:p.sz||16,color:"000000"},p.o),nat)}</a:p>`).join("")||"<a:p/>"}</p:txBody></p:sp>`); };
  const PIC=(S,p,x,y,w,h,alt)=>{ const id=S.nid(); return `<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="Picture ${id}" descr="${X(alt||"")}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="${S.image(p)}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${xf(x,y,w,h)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`; };
  const GRP=(S,name,x,y,w,h,inner)=>{ const id=S.nid(); return {id,xml:`<p:grpSp><p:nvGrpSpPr><p:cNvPr id="${id}" name="${X(name)}"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="${E(x)}" y="${E(y)}"/><a:ext cx="${E(w)}" cy="${E(h)}"/><a:chOff x="${E(x)}" y="${E(y)}"/><a:chExt cx="${E(w)}" cy="${E(h)}"/></a:xfrm></p:grpSpPr>${inner}</p:grpSp>`}; };
  const TBL=(S,rows,x,y,w,T)=>{ T=T||tableSize(rows,w); const id=S.nid(), n=T.n; const cell=(c)=>`<a:tc${c.cs>1?` gridSpan="${c.cs}"`:""}${c.rs>1?` rowSpan="${c.rs}"`:""}><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:pPr algn="ctr"/>${RX(S,c.r,{sz:T.fs,b:c.h,color:c.h?"FFFFFF":"000000",nokey:c.h})||`<a:endParaRPr lang="en-US" sz="${T.fs*100}"/>`}</a:p></a:txBody><a:tcPr marL="${E(5)}" marR="${E(5)}" marT="${E(3)}" marB="${E(3)}" anchor="ctr">${c.h?fill(TEAL):""}</a:tcPr></a:tc>`;
    /* merged cells need their covered cells written out */
    const cover={}; const body=rows.map((r,i)=>{ let c0=0, s=""; const skip=()=>{ while(cover[i+"_"+c0]){ s+=`<a:tc vMerge="1"><a:txBody><a:bodyPr/><a:lstStyle/><a:p/></a:txBody><a:tcPr/></a:tc>`; c0++; } }; r.forEach(c=>{ skip(); s+=cell(c); for(let k=1;k<(c.cs||1);k++) s+=`<a:tc hMerge="1"><a:txBody><a:bodyPr/><a:lstStyle/><a:p/></a:txBody><a:tcPr/></a:tc>`; for(let v=1;v<(c.rs||1);v++) for(let k=0;k<(c.cs||1);k++) cover[(i+v)+"_"+(c0+k)]=1; c0+=c.cs||1; }); skip(); while(c0<n){ s+=`<a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p/></a:txBody><a:tcPr/></a:tc>`; c0++; } return `<a:tr h="${E(T.hs[i])}">${s}</a:tr>`; }).join("");
    const head=rows[0].every(c=>c.h); return `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${id}" name="Table ${id}"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="${E(x)}" y="${E(y)}"/><a:ext cx="${E(T.w)}" cy="${E(T.h)}"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr${head?' firstRow="1"':""} bandRow="1"><a:tableStyleId>{5C22544A-7EE6-4342-B048-85BDC9FD1C3A}</a:tableStyleId></a:tblPr><a:tblGrid>${T.cols.map(c=>`<a:gridCol w="${E(c)}"/>`).join("")}</a:tblGrid>${body}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`; };
  const PH=(id,name,ph,body,spPr="")=>`<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph ${ph}/></p:nvPr></p:nvSpPr><p:spPr>${spPr}</p:spPr><p:txBody>${body}</p:txBody></p:sp>`;
  /* the largest of his title sizes that fits the panel without breaking a word */
  const fitTitle=(t,w,h,sizes)=>sizes.find(z=>{ CX.font=`${z}px ${CV_TEXT}`; return t.split(/[\s–-]+/).every(q=>CX.measureText(q).width<w)&&lineCount([{x:t}],z,w)*z*.95<=h; })||sizes[sizes.length-1];
  const divider=(t,sub)=>{ const S=new Slide(1); const z=fitTitle(t,540,240,[59,48,40,34,28]); S.sh.push(PH(S.nid(),"Title 1",'type="ctrTitle"',`<a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="en-US" sz="${z*100}" dirty="0"/><a:t>${X(t)}</a:t></a:r></a:p>`)); S.sh.push(PH(S.nid(),"Subtitle 2",'type="subTitle" idx="1"',`<a:bodyPr/><a:lstStyle/><a:p>${sub?`<a:r><a:rPr lang="en-US" dirty="0"/><a:t>${X(sub)}</a:t></a:r>`:'<a:endParaRPr lang="en-US"/>'}</a:p>`)); return S; };
  const content=(title,enr,layout=6)=>{ const S=new Slide(layout); if(enr) [[0,59.76,271.15,419.76],[930.38,59.76,30.24,419.76]].forEach(([x,y,w,h])=>S.sh.push(`<p:sp><p:nvSpPr><p:cNvPr id="${S.nid()}" name="Enrichment color"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${xf(x,y,w,h)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>${fill(PURPLE)}<a:ln><a:noFill/></a:ln></p:spPr></p:sp>`));
    const z=fitTitle(plain(title),215,340,[36,32,28,24,20]); S.sh.push(PH(S.nid(),"Title 1",'type="title"',`<a:bodyPr/><a:lstStyle/><a:p>${RX(S,title.map(r=>r.sub||r.sup?{x:r.x,sub:r.sub,sup:r.sup}:{x:r.x}),{sz:z})}</a:p>`)); return S; };
  /* draws one visual inside a box and returns the bottom edge */
  const drawVis=async(S,v,x,y,w,h)=>{ const D0=visH(v,w,h); let yy=y;
    if(v.k==="img"||v.k==="photo"){ const iw=D0.w, ih=D0.ih; S.sh.push(PIC(S,await picture(v.m),x+(w-iw)/2,yy,iw,ih,v.m.alt)); yy+=ih+4;
      if(v.k==="photo"){ const c=(v.name?[{x:v.name+". ",b:1}]:[]).concat(v.cap||[]); const cw=Math.min(w,460), ps=[]; if(c.length) ps.push({r:c,al:"ctr",sz:14}); if(v.cred) ps.push({r:[{x:v.cred}],al:"ctr",sz:8,o:{color:"7F7F7F"}}); const ch=photoCap(v)+4; S.sh.push(TB(S,{name:"Photo caption",x:x+(w-cw)/2,y:yy,w:cw,h:ch,paras:ps,in:0,inv:0,anchor:"t"})); yy+=ch; } }
    else if(v.k==="table"){ S.sh.push(TBL(S,v.rows,x+(w-D0.T.w)/2,yy,w,D0.T)); yy+=D0.T.h+8; }
    else if(v.k==="fml"){ if(v.r.length){ if(hasFr(v.r)){ const p=await mathPic(v.r,28,w-20); const k=Math.min(1,(w-20)/p.w); S.sh.push(PIC(S,p,x+(w-p.w*k)/2,yy+4,p.w*k,p.h*k,uni(v.r))); yy+=p.h*k+14; } else { const n=lineCount(v.r,28,w-20,0,1); const fs=n>2?22:28, hh=lineCount(v.r,fs,w-20,0,1)*fs*1.2+10; S.sh.push(TB(S,{name:"Formula",x,y:yy,w,h:hh,paras:[{r:v.r,al:"ctr",sz:fs,o:{math:1}}]})); yy+=hh+4; } }
      if(v.v.length){ const hh=v.v.reduce((a,r)=>a+lineCount(r,16,w-60)*20,0)+8; S.sh.push(TB(S,{name:"Variables",x:x+20,y:yy,w:w-40,h:hh,paras:v.v.map(r=>({r,al:"ctr",sz:16}))})); yy+=hh+4; } }
    else { const hh=D0.h-D0.notesH; const ps=(v.tag?[{r:[{x:v.tag==="Example"?"Ex:":v.tag}],sz:18,o:{b:1,color:BLUE}}]:[]).concat([{r:v.r,sz:16}]); S.sh.push(TB(S,{name:v.tag||"Note",x,y:yy,w,h:hh,paras:ps,line:"000000",lw:1,in:10,inv:6})); yy+=hh+6; }
    for(const n of v.notes){ const nw=Math.min(w,520), hh=lineCount(n,15,nw-16)*18+8; S.sh.push(TB(S,{name:"Caption",x:x+(w-nw)/2,y:yy,w:nw,h:hh,paras:[{r:n,sz:15}],line:"000000",lw:1,in:7,inv:3})); yy+=hh+6; }
    for(const q of v.also||[]) yy=await drawVis(S,q,x,yy+6,w,h);
    return yy; };
  const bodyText=(S,ps,y,h,anchor)=>{ const id=S.nid(), frac=ps.some(p=>hasFr(p.r)); let last=null; S.sh.push(both(frac,nat=>PH(id,"Content Placeholder 2",'idx="1"',`<a:bodyPr anchor="${anchor}"><a:normAutofit/></a:bodyPr><a:lstStyle/>${ps.map(p=>{ const l=Math.min(p.lvl,3); return `<a:p><a:pPr${l?` lvl="${l}"`:""}${p.n?` marL="${[320040,777240,1234440,1600200][l]}" indent="-320040"`:""}>${p.n?`<a:buFont typeface="+mj-lt"/><a:buAutoNum type="arabicPeriod"${p.n>1&&(last===null||last.n!==p.n-1)?` startAt="${p.n}"`:""}/>`:""}</a:pPr>${(last=p,RX(S,p.r,{},nat))}</a:p>`; }).join("")}`,xf(CX0,y,CW,h)))); };
  const contentSlide=async(title,enr,u,notes)=>{ const v=u.v||u.rep; const S=content(title,enr,u.paras.length?2:6); S.notes=notes||""; let y=CY0+4;
    if(u.paras.length){ const th=parasH(u.paras,CW); if(!v){ bodyText(S,u.paras,CY0,CH+14,"ctr"); return; } const room=CH+14-th-14, vh=Math.min(visH(v,CW,room).h,room), pad=Math.max(0,(CH+14-th-14-vh)/3); y=CY0+pad; bodyText(S,u.paras,y,th+8,"t"); y+=th+14+pad; await drawVis(S,v,CX0,y,CW,Math.max(80,CY0+CH+20-y)); return; }
    if(u.v2){ if(u.key){ const kh=visH(u.key,CW,60).h; await drawVis(S,u.key,CX0,CY0-6,CW,60); y=CY0+kh+6; } const w=(CW-16)/2; const hs=[u.v,u.v2].map(q=>visH(q,w).h); await drawVis(S,u.v,CX0,(u.key?y+14:CY0)+(CH-(u.key?y+14-CY0:0)-hs[0])/2,w,CH); await drawVis(S,u.v2,CX0+w+16,(u.key?y+14:CY0)+(CH-(u.key?y+14-CY0:0)-hs[1])/2,w,CH); return; }
    const vh=visH(v,CW,CH+10).h; await drawVis(S,v,CX0,Math.max(24,CY0+(CH+14-vh)/2),CW,CH+10); };
  /* a worked example: the question on top, one bordered box per step, blue arrows between them, one step per click */
  const exampleSlides=async(title,enr,e)=>{ const X0=282, W0=640, TOP=28, BOT=518; let need=0; e.steps.forEach(s=>{ if(s.g) need=Math.max(need,Math.min(s.g.w*1.05,384)); if(s.m) need=Math.max(need,mbox(s.m,24).w+24); if(s.tb) need=Math.max(need,310); }); const RW=Math.max(250,Math.min(395,need)), LW=W0-RW-12; const qh=Math.max(32,lineCount([{x:"Ex: "}].concat(e.q),20,W0-20,1)*24+12);
    const st=[]; for(let i=0;i<e.steps.length;i++){ const s=e.steps[i], one=!(s.g||s.m||s.tb); const lab=[{x:`Step ${i+1}:`,b:1,u:1},{x:" "}].concat(s.r); const o={lab,one,th:lineCount(lab,16,(one?W0:LW)-16)*19.4+10,mh:0};
      if(s.g){ const k=Math.min(1.05,(RW-10)/s.g.w,170/s.g.h); o.g={p:await picture(s.g),w:s.g.w*k,h:s.g.h*k,alt:s.g.alt}; o.mh+=o.g.h+6; }
      if(s.m){ if(hasFr(s.m)||s.m.some(r=>r.s)){ let p=await mathPic(s.m,24,RW-12); if(p.h>110) p=await mathPic(s.m,20,RW-12); const k=Math.min(1,(RW-12)/p.w); o.mp={p,w:p.w*k,h:p.h*k,alt:uni(s.m)}; o.mh+=o.mp.h+6; } else { const fs=[24,20,18,16].find(z=>lineCount(s.m,z,RW-14,0,1)<=2)||16; o.mt={r:s.m,fs,h:lineCount(s.m,fs,RW-14,0,1)*fs*1.22+6}; o.mh+=o.mt.h; } }
      if(s.tb){ o.T=tableSize(s.tb.rows,Math.min(RW-10,300)); o.rows=s.tb.rows; o.mh+=o.T.h+6; }
      o.h=Math.max(o.th,o.mh+10,34); st.push(o); }
    const GAP=19; let i=0; while(i<st.length){ const S=content(title,enr); let n=0, h=qh; while(i+n<st.length&&(n===0||TOP+h+GAP+st[i+n].h<=BOT)){ h+=GAP+st[i+n].h; n++; }
      if(i+n===st.length-1&&n>2){ n--; h-=GAP+st[i+n].h; }
      let y=TOP+Math.max(0,(BOT-TOP-h)/2); S.sh.push(TB(S,{name:"Example",x:X0,y,w:W0,h:qh,paras:[{r:[{x:"Ex: "}].concat(e.q),sz:20,o:{b:1,color:BLUE,nokey:1}}],line:"000000",lw:2.5,fill:"FFFFFF",in:8})); y+=qh;
      for(let j=0;j<n;j++){ const o=st[i+j]; let inner=""; const ar=S.nid(); inner+=`<p:sp><p:nvSpPr><p:cNvPr id="${ar}" name="Arrow ${i+j+1}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${xf(X0+W0/2-11,y+2,22,15)}<a:prstGeom prst="downArrow"><a:avLst/></a:prstGeom>${fill(BLUE)}<a:ln w="12700">${fill("000000")}</a:ln></p:spPr></p:sp>`; const y0=y; y+=GAP;
        inner+=TB(S,{name:`Step ${i+j+1} box`,x:X0,y,w:W0,h:o.h,paras:[],line:"000000",lw:2.5,fill:"FFFFFF"}); inner+=TB(S,{name:`Step ${i+j+1} text`,x:X0+2,y,w:(o.one?W0:LW)-2,h:o.h,paras:[{r:o.lab,sz:16}]});
        const rx=X0+LW+6, rw=RW; let my=y+(o.h-o.mh)/2+2; if(o.g){ inner+=PIC(S,o.g.p,rx+(rw-o.g.w)/2,my,o.g.w,o.g.h,o.g.alt); my+=o.g.h+6; } if(o.mp){ inner+=PIC(S,o.mp.p,rx+(rw-o.mp.w)/2,my,o.mp.w,o.mp.h,o.mp.alt); my+=o.mp.h+6; } if(o.mt){ inner+=TB(S,{name:`Step ${i+j+1} math`,x:rx,y:my-2,w:rw,h:o.mt.h,paras:[{r:o.mt.r,al:"ctr",sz:o.mt.fs,o:{math:1}}]}); my+=o.mt.h; }
        let tbl=""; if(o.T) tbl=TBL(S,o.rows,rx+(rw-o.T.w)/2,my,rw,o.T); const g=GRP(S,`Step ${i+j+1}`,X0,y0,W0,GAP+o.h,inner); S.sh.push(g.xml); const ids=[g.id]; if(tbl){ S.sh.push(tbl); ids.push(S.id-1); } S.clicks.push(ids); y+=o.h; }
      i+=n; } };
  const questionSlide=async(x,q,n)=>{ const S=content([{x:x.page.title}],false); let y=CY0; const stem=[{x:n+". ",b:1}].concat(q.s), sh=lineCount(stem,20,CW-12)*24.5+8; S.sh.push(TB(S,{name:"Question",x:CX0,y,w:CW,h:sh,paras:[{r:stem,sz:20}],anchor:"t"})); y+=sh+6;
    if(q.c&&q.c.some(c=>c.r&&hasFr(c.r))) q=Object.assign({},q,{c:await Promise.all(q.c.map(async c=>{ if(!c.r||!hasFr(c.r)) return c; const p=await mathPic(c.r,20,250); return {f:"math",pic:p,w:p.w,h:p.h,alt:uni(c.r)}; }))});
    const picC=q.c&&q.c.some(c=>c.f), ans=answer(q), afs=16, ah=lineCount([{x:"Answer: "}].concat(ans),afs,CW-20)*19.6+12; const chH=q.c?(picC?Math.min(210,2*Math.min(105,Math.max(...q.c.map(c=>(c.h||30)*FIG+6)))):q.c.reduce((a,c)=>a+lineCount(c.r,18,CW-60)*22+7,0)):0;
    let room=Math.max(90,CY0+CH+46-y-chH-ah-12); for(const f of q.f||[]){ if(f.t==="table"){ const T=tableSize(f.rows,CW); S.sh.push(TBL(S,f.rows,CX0+(CW-T.w)/2,y,CW,T)); y+=T.h+8; room-=T.h; } else { const k=Math.min(1.1,CW/f.w,room/f.h/(q.f.length)); S.sh.push(PIC(S,await picture(f),CX0+(CW-f.w*k)/2,y,f.w*k,f.h*k,f.alt)); y+=f.h*k+8; } }
    if(q.c){ if(picC){ const cw=CW/2, ch=chH/2; for(let i=0;i<q.c.length;i++){ const c=q.c[i], cx=CX0+(i%2)*cw, cy=y+Math.floor(i/2)*ch; S.sh.push(TB(S,{name:`Choice ${i+1}`,x:cx,y:cy+ch/2-13,w:34,h:26,paras:[{r:[{x:`(${i+1})`}],sz:18}],in:2})); if(c.f){ const k=Math.min(1,(cw-44)/c.w,(ch-6)/c.h); S.sh.push(PIC(S,c.pic||await picture(c),cx+38,cy+(ch-c.h*k)/2,c.w*k,c.h*k,c.alt)); } else S.sh.push(TB(S,{name:`Choice ${i+1} text`,x:cx+36,y:cy,w:cw-40,h:ch,paras:[{r:c.r,sz:18}]})); } }
      else S.sh.push(TB(S,{name:"Choices",x:CX0+8,y,w:CW-8,h:chH,paras:q.c.map((c,i)=>({r:[{x:`(${i+1})  `}].concat(c.r),sz:18,sb:5,ml:30,hang:30})),anchor:"t"})); y+=chH+8; }
    const ay=Math.min(Math.max(y,CY0+CH+30-ah),534-ah); S.sh.push(TB(S,{name:"Answer",x:CX0,y:ay,w:CW,h:ah,paras:[{r:[{x:"Answer: ",b:1}].concat(ans),sz:afs}],line:"00B050",lw:2.5,fill:"FFFFFF",in:9})); S.clicks.push([S.id]); S.notes="Answer: "+uni(ans); };

  const o=order(), many=o.length>1; divider($("#title").value.trim()||"Chemistry Notes",$("#unit").value.trim());
  for(const x of o){ if(many) divider(x.page.title,many&&new Set(o.map(z=>z.unit)).size>1?x.unit.name:"");
    for(const s of x.secs){ const P=plan(x,s); let first=true; for(const u of P.slides){ await contentSlide(s.h,s.enr,u,first?s.pr:""); first=false; } for(const e of P.ex) await exampleSlides(s.h,s.enr||e.enr,e); } }
  if(O.qs!=="0"&&o.some(x=>questions(x).length)){ divider("Building Understandings",""); let n=0; for(const x of o) for(const q of questions(x)) await questionSlide(x,q,++n); }

  /* "appear on click" for each step and answer */
  const timing=S=>{ if(!S.clicks.length) return ""; let id=2; const eff=(sp,first)=>`<p:par><p:cTn id="${++id}" presetID="1" presetClass="entr" presetSubtype="0" fill="hold"${first?' grpId="0"'.replace(' grpId="0"',""):""} nodeType="${first?"clickEffect":"withEffect"}"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="${++id}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="${sp}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set></p:childTnLst></p:cTn></p:par>`;
    const cl=S.clicks.map(ids=>`<p:par><p:cTn id="${++id}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="${++id}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>${ids.map((s,i)=>eff(s,i===0)).join("")}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>`).join("");
    return `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>${cl}</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>`; };
  const XML='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', tree0='<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
  let ct=await Z.file("[Content_Types].xml").async("string"), pr=await Z.file("ppt/_rels/presentation.xml.rels").async("string"), ps=await Z.file("ppt/presentation.xml").async("string"), add="", rel="", ids="";
  if(!/Extension="jpg"/.test(ct)) add+='<Default Extension="jpg" ContentType="image/jpeg"/>';
  let over=""; slides.forEach((S,i)=>{ const n=i+1; Z.file(`ppt/slides/slide${n}.xml`,`${XML}<p:sld ${NS}><p:cSld><p:spTree>${tree0}${S.sh.join("")}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>${timing(S)}</p:sld>`);
    let r=`<Relationship Id="rId1" Type="${RT}/slideLayout" Target="../slideLayouts/slideLayout${S.layout}.xml"/>`; S.rels.forEach(q=>r+=`<Relationship Id="${q.id}" Type="${RT}/image" Target="../media/${media.get(q.p)}"/>`);
    if(S.notes){ r+=`<Relationship Id="rId2" Type="${RT}/notesSlide" Target="../notesSlides/notesSlide${n}.xml"/>`; Z.file(`ppt/notesSlides/notesSlide${n}.xml`,`${XML}<p:notes ${NS}><p:cSld><p:spTree>${tree0}<p:sp><p:nvSpPr><p:cNvPr id="2" name="Slide Image Placeholder 1"/><p:cNvSpPr><a:spLocks noGrp="1" noRot="1" noChangeAspect="1"/></p:cNvSpPr><p:nvPr><p:ph type="sldImg"/></p:nvPr></p:nvSpPr><p:spPr/></p:sp>${PH(3,"Notes Placeholder 2",'type="body" idx="1"',`<a:bodyPr/><a:lstStyle/>${S.notes.split(/\n+/).map(t=>`<a:p><a:r><a:rPr lang="en-US"/><a:t>${X(t)}</a:t></a:r></a:p>`).join("")}`)}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:notes>`);
      Z.file(`ppt/notesSlides/_rels/notesSlide${n}.xml.rels`,`${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${RT}/notesMaster" Target="../notesMasters/notesMaster1.xml"/><Relationship Id="rId2" Type="${RT}/slide" Target="../slides/slide${n}.xml"/></Relationships>`); over+=`<Override PartName="/ppt/notesSlides/notesSlide${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml"/>`; }
    Z.file(`ppt/slides/_rels/slide${n}.xml.rels`,`${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${r}</Relationships>`); over+=`<Override PartName="/ppt/slides/slide${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`; rel+=`<Relationship Id="rId${1000+n}" Type="${RT}/slide" Target="slides/slide${n}.xml"/>`; ids+=`<p:sldId id="${255+n}" r:id="rId${1000+n}"/>`; });
  media.forEach((name,p)=>Z.file("ppt/media/"+name,p.data));
  Z.file("[Content_Types].xml",ct.replace(/(<Types[^>]*>)/,"$1"+add).replace("</Types>",over+"</Types>")); Z.file("ppt/_rels/presentation.xml.rels",pr.replace("</Relationships>",rel+"</Relationships>")); Z.file("ppt/presentation.xml",ps.replace("<p:sldIdLst/>",`<p:sldIdLst>${ids}</p:sldIdLst>`));
  const now=new Date().toISOString().slice(0,19)+"Z"; const core=await Z.file("docProps/core.xml").async("string"); Z.file("docProps/core.xml",core.replace("<dc:title/>",`<dc:title>${X($("#title").value)}</dc:title>`).replace(/<cp:revision>\d+/,"<cp:revision>1").replace(/(<dcterms:(?:created|modified)[^>]*>)[^<]*/g,"$1"+now));
  return Z.generateAsync({type:"blob",compression:"DEFLATE",mimeType:"application/vnd.openxmlformats-officedocument.presentationml.presentation"}); }

try{ if(sessionStorage.getItem("pb-ok")==="1") start(); }catch(e){}
})();
