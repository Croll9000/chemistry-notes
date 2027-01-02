/* The home page: all 17 units at once, with one list (notes, labs or games) open at a time.
   The labs and games come from activities.json, which "node home/build-activities.js" makes from the pages. */
(function(){
const A=window.AS, P=A.progress, $=s=>document.querySelector(s), esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;");
const KIND={notes:"Notes",labs:"Labs",games:"Games"}, units=Object.keys(A.UNITS).map(Number).sort((a,b)=>a-b);
const name=u=>A.UNITS[u].name.replace(/^Unit \d+: /,""), title=p=>p.title||p.short;
const pages=u=>{ const L=(A[A.UNITS[u].list]||[]); return u===2?[...L.slice(0,-1),...A.ENRICH.map(p=>({...p,enr:true})),L[L.length-1]]:L; };
const TEACHER="https://croll9000.github.io/chemistry-teacher/";
/* drawing-ok: a small padlock icon beside a link, not an object in a picture */
const LOCK='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
let ACT={}, S={kind:"notes",unit:null};
/* the open unit is remembered while the tab is open, so Back from a page returns to the same list */
const keep=()=>{ try{ sessionStorage.setItem("home-list",JSON.stringify(S)); }catch(e){} };
const acts=(u,k)=>pages(u).flatMap(p=>(ACT?.[p.slug]||[]).filter(a=>a[0]===(k==="labs"?"L":"G")).map(a=>({p,t:a[1],id:a[2]})));
const list=(u,k)=>{ const d=P.get();
  if(k==="notes") return `<ul class="hn-list">${pages(u).map(p=>`<li><a href="${p.slug}.html"><span>${esc(title(p))}</span>${p.enr?"<em>Enrichment</em>":""}${P.status(p.slug,d)===2?'<span class="ck" role="img" aria-label="Learning Check finished">✓</span>':""}</a></li>`).join("")}</ul>`;
  if(!ACT) return "<p>This list could not be loaded. Check the internet connection, then reload the page.</p>";
  const L=acts(u,k); if(!L.length) return Object.keys(ACT).length?`<p>This unit has no ${k} yet.</p>`:"<p>Loading…</p>"; const n=S.all?L.length:12;
  return `<ul class="hn-list">${L.slice(0,n).map(a=>`<li><a href="./${a.p.slug}.html#${a.id}"><span>${a.t}<small>${esc(title(a.p))}</small></span></a></li>`).join("")}</ul>${L.length>n?`<div><button type="button" class="hn-2" data-all>Show all ${L.length} ${k}</button></div>`:""}`; };
const cont=()=>{ const d=P.get(), L=d.last&&A.pageInfo(d.last.slug);
  return L?`<div class="hn-go"><span>You were on <b>${esc(title(L))}</b> in Unit ${L.unit}.</span><a class="hn-btn" href="${L.slug}.html">Continue</a></div>`
          :`<p class="hn-go">Notes, labs and practice for Regents Chemistry</p>`; };
const foot=()=>`<footer class="hn-foot"><details id="hn-fact"><summary><b>Chem fact of the day</b></summary><div class="cf" id="home-fact"></div></details><div>Your progress is saved in this browser on this device.<button type="button" id="home-reset">Reset my progress</button></div></footer>`;
const done=u=>{ const d=P.get(), L=pages(u).filter(p=>!p.enr&&!/practice$/.test(p.slug)); const n=L.filter(p=>P.status(p.slug,d)===2).length; return n?`${n} of ${L.length} Learning Checks finished`:""; };
const grid=()=>`<div class="hn-units" id="hn-units">${units.map(u=>`<button type="button" class="hn-u" data-u="${u}" aria-expanded="${S.unit===u}"><i>${u}</i><span>${esc(name(u))}</span></button>`).join("")}</div>`;
const panel=(u,k)=>`<div class="hn-ph"><h3>Unit ${u} ${KIND[k]}</h3>${k==="notes"?`<span>${done(u)}</span>`:""}</div>${list(u,k)}`;

const html=()=>`<header class="hn-top"><h1>Mr. Lipp’s Chemistry Notes</h1>${cont()}
     <div class="hn-tabs" role="group" aria-label="What to look for">${Object.keys(KIND).map(k=>`<button type="button" data-k="${k}" aria-pressed="${k===S.kind}">${KIND[k]}</button>`).join("")}<a href="homework.html">Homework</a><a class="tr" href="${TEACHER}" target="_blank" rel="noopener">${LOCK}Teacher Resources</a></div></header>
   <section class="hn-sec"><h2>Choose a unit</h2>${grid()}</section>${foot()}`;
function place(){ /* the open unit's list goes under its own row */
  if(S.unit==null) return; const g=$("#hn-units"), b=[...g.querySelectorAll(".hn-u")]; g.querySelector(".hn-panel")?.remove();
  const i=b.findIndex(x=>+x.dataset.u===S.unit), y=b[i].offsetTop, end=b.filter(x=>x.offsetTop===y).pop(), e=document.createElement("div"); e.className="hn-panel"; e.innerHTML=panel(S.unit,S.kind); end.after(e); }
function draw(focus){ const H=$("#hn"); H.innerHTML=html(); place(); keep(); H.style.setProperty("--padt",getComputedStyle(H.parentElement).paddingTop);
  if(focus){ const e=H.querySelector(focus); if(e){ e.focus({preventScroll:true}); } }
  const f=$("#hn-fact"); if(f) f.addEventListener("toggle",()=>{ if(f.open&&!f.dataset.on){ f.dataset.on=1; A.FactCard($("#home-fact")); } });
  const r=$("#home-reset"); if(r) r.addEventListener("click",()=>{ if(!r.classList.contains("armed")){ r.classList.add("armed"); r.textContent="Tap again to erase your progress on this device"; setTimeout(()=>{ r.classList.remove("armed"); r.textContent="Reset my progress"; },4000); return; } P.reset(); S.unit=null; draw("#home-reset"); }); }
document.addEventListener("click",e=>{ const b=e.target.closest("#hn button"); if(!b||b.id==="home-reset"||b.closest(".cf")) return; const q=b.dataset;
  if(q.k){ S.kind=q.k; S.all=false; draw(`[data-k=${q.k}]`); }
  else if(q.u!=null){ const u=+q.u; S.all=false; S.unit=S.unit===u?null:u; draw(`[data-u="${u}"]`); const p=$(".hn-panel"); if(p){ const r=$(`[data-u="${u}"]`), bar=$(".topbar")?.offsetHeight||0, over=p.getBoundingClientRect().bottom-innerHeight+16; if(over>0) scrollBy({top:Math.min(over,r.getBoundingClientRect().top-bar-12),behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"}); } }
  else if("all" in q){ S.all=true; draw(".hn-list li:nth-child(13) a"); } });
let cols=0; addEventListener("resize",()=>{ const g=$("#hn-units"); if(!g) return; const c=getComputedStyle(g).gridTemplateColumns.split(" ").length; if(c!==cols){ cols=c; place(); } });
try{ S={...S,...JSON.parse(sessionStorage.getItem("home-list")||"{}")}; }catch(e){} if(!KIND[S.kind]) S.kind="notes";
draw(); /* the notes show right away, and the labs and games as soon as their list has loaded */
fetch("activities.json",{cache:"no-cache"}).then(r=>{ if(!r.ok) throw 0; return r.json(); }).then(j=>{ ACT=j; if(S.kind!=="notes") draw(); }).catch(()=>{ ACT=null; if(S.kind!=="notes") draw(); });
})();
