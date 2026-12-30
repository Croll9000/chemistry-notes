/* table.js: AS.TABLE, one look for the tables of the whole site. Load with table.css, after site.js if students type into the table (it uses AS.CALC).

   AS.TABLE.mount(element, options)   makes a table. Returns {el, set(row, col, html), value(row, col), values(), check(), done}
   AS.TABLE.dress(table)              gives an old table (nt, cmp, k10-tab ...) the same look without writing it again

   Options
     caption     a short title above the table
     cols        [{t:"Mass", u:"g", c, pic, op, left}]   t = heading, u = unit (it is written under the heading, in parentheses, and never in the cells),
                 pic = a small drawing over the heading, c = a color for the heading when it has a meaning,
                 op = true for a narrow column that holds × or =, left = true or false to choose how the words line up (sentences start at the left, and everything else is centered)
     rows        [[cell, ...]]   the first cell of a row names the row, unless head:false
                 cell = words or a number, or {ans, calc, abs, miss, how, w}: a box that students type into
                   ans = the right value (a list when there are several), or a function (typed text => true, false or a hint)
                   calc = the working of a calculated value, as in AS.CALC.grade, so that the accepted answers fit the question
                   abs = how far off a reading may be        miss = the hint after a wrong value        how = the hint after three tries
     total       [cell, ...]   the last row, under a line        note   a line of small words under the table
     say         words beside the Check button at the start       done   called once, when every box is right

   What it takes care of: numbers in a column line up at the decimal point, sentences start at the left and everything else is centered, a wide table slides sideways
   on a phone while the names of the rows stay, every heading is marked for screen readers, and students' values are never erased. */
(function(){
"use strict";
const A=window.AS=window.AS||{}, T=A.TABLE={};
const el=(t,c,h)=>{ const e=document.createElement(t); if(c) e.className=c; if(h!=null) e.innerHTML=h; return e; };
const plain=h=>{ const d=el("div","",h); return d.textContent.trim(); };
const NUM=/^[−–\-+]?\d[\d,]*(?:\.\d*)?$|^[−–\-+]?\.\d+$/, EMPTY=/^[—–?]?$/;

/* numbers of one column line up at the decimal point: each is split into two parts, and the parts are as wide as the widest ones */
const wd=s=>{ const d=(s.match(/\d/g)||[]).length; return `calc(${d}ch + ${(.34*(s.length-d)).toFixed(2)}em)`; }, len=s=>[...s].reduce((t,c)=>t+(/\d/.test(c)?1:.5),0);
const line=cells=>{ const N=cells.map(c=>({c,t:c.children.length?"":c.textContent.trim()})); const nums=N.filter(n=>NUM.test(n.t)); if(nums.length<2||N.some(n=>!NUM.test(n.t)&&!EMPTY.test(c_text(n.c)))) return false;
  if(nums.some(n=>n.t.length>12)) return false; const P=nums.map(n=>{ const m=/^([^.]*)(\..*)?$/.exec(n.t); return {c:n.c,a:m[1].replace(/^[-–]/,"−"),b:m[2]||""}; }), big=k=>P.reduce((m,p)=>len(p[k])>len(m)?p[k]:m,""), a=wd(big("a")), b=wd(big("b"));
  P.forEach(p=>{ p.c.innerHTML=`<span class="tb-n"><span style="min-width:${a}">${p.a}</span><span style="min-width:${b}">${p.b}</span></span>`; }); return true; };
const c_text=c=>c.textContent.trim();

/* a small colored square stays with the word after it, and a number at the end of a line stays with the word before it */
const hold=c=>{ [...c.children].forEach(e=>{ const n=e.nextSibling; if(e.childNodes.length||/^(INPUT|BR|IMG|svg)$/i.test(e.tagName)||!n||n.nodeType!==3) return; const m=/^(\s*\S+)([\s\S]*)$/.exec(n.data); if(!m) return; const k=el("span","tb-1"); e.before(k); k.append(e,m[1]); n.data=m[2]; });
  [...c.childNodes].forEach(n=>{ if(n.nodeType===3) n.data=n.data.replace(/(\S) (\d+)$/,"$1\u00a0$2").replace(/(\d) (?=(?:[a-zµ°]{1,3}|[A-Z][a-z]?|kJ|mL|kPa)(?:[\/\s,.;)]|$))/g,"$1\u00a0").replace(/(\d) × (?=10)/g,"$1\u00a0×\u00a0").replace(/\b([A-Z][a-z]?)([–=≡])(?=[A-Z])/g,"$1\u2060$2\u2060"); }); };

/* how each column lines up: a column that is mostly sentences starts at the left, and every other column is centered under its heading */
const sentence=t=>t.length>=38||t.length>24&&/[.?!]”?$/.test(t), wordy=cells=>{ const f=cells.filter(c=>c_text(c)); return f.filter(c=>sentence(c_text(c))).length*2>=f.length&&f.length>0; };
T.wordy=wordy;
const middle=cells=>{ const f=cells.map(c=>c_text(c).length).sort((a,b)=>a-b); return f[f.length>>1]||0; }; T.middle=middle;
const arrange=(tb,opt={})=>{ const rows=[...tb.tBodies].flatMap(b=>[...b.rows]).filter(r=>!r.classList.contains("tb-tot")), simple=rows.length&&rows.every(r=>[...r.cells].every(c=>c.colSpan===1&&c.rowSpan===1)); if(!simple) return;
  rows.forEach(r=>[...r.cells].forEach(c=>{ hold(c); if(/·/.test(c_text(c))&&/=/.test(c_text(c))||c_text(c).length<=13&&!c.querySelector(":not(sub):not(sup)")) c.classList.add("tb-1"); }));
  const n=Math.max(...rows.map(r=>r.cells.length)); /* when one column has sentences, the other columns of phrases start at the left too, so that the table matches */
  const any=Array.from({length:n},(_,i)=>i).some(i=>!(opt.head!==false&&i===0)&&wordy(rows.map(r=>r.cells[i]).filter(Boolean)));
  for(let i=0;i<n;i++){ const cells=rows.map(r=>r.cells[i]).filter(c=>c&&!c.querySelector("input")); if(!cells.length) continue; const co=(opt.cols||[])[i]||{}, name=opt.head!==false&&i===0;
    if(co.op||line(cells)) continue; const long=cells.filter(c=>c_text(c).length>24).length*2>=cells.length; if(cells.some(c=>c_text(c).length>18)) cells.forEach(c=>c.classList.add("tb-2")); if(name&&long) cells.forEach(c=>c.classList.add("tb-long")); if(co.left??(wordy(cells)||!name&&any&&middle(cells)>20)) cells.forEach(c=>c.classList.add("tb-l")); } };

/* a box around the table that slides sideways, with a shadow on the side where there is more */
const slide=tb=>{ const w=el("div","tb-w"), x=el("div","tb-x"), s=el("div","tb-s"); tb.replaceWith(w); s.append(tb); x.append(s); w.append(x); const see=()=>{ const more=s.scrollWidth-s.clientWidth; x.classList.toggle("tb-more",more>4&&s.scrollLeft<more-4); x.classList.toggle("tb-back",s.scrollLeft>4); if(more>4){ s.tabIndex=0; s.setAttribute("role","region"); s.setAttribute("aria-label",(tb.caption?tb.caption.textContent+". ":"")+"Table that slides sideways"); } else { s.removeAttribute("tabindex"); s.removeAttribute("role"); s.removeAttribute("aria-label"); } };
  s.addEventListener("scroll",see,{passive:true}); if(window.ResizeObserver) new ResizeObserver(see).observe(s); requestAnimationFrame(see); return w; };

T.dress=(tb,opt={})=>{ if(tb.classList.contains("tb")) return tb; const keep=opt.keep||[]; tb.className=["tb",...keep].join(" "); [...tb.querySelectorAll("[style]")].forEach(e=>{ if(/^(TH|TD|TR)$/.test(e.tagName)) e.removeAttribute("style"); }); tb.removeAttribute("style");
  /* a first row that is one wide cell is the title, and the rows of headings after it are the head */
  if(!tb.tHead){ const all=r=>r&&[...r.cells].every(c=>c.tagName==="TH"), t=tb.rows[0]; if(all(t)&&all(tb.rows[1])&&t.cells.length===1&&!tb.caption){ tb.createCaption().innerHTML=t.cells[0].innerHTML; t.remove(); } const r=tb.rows[0]; if(all(r)){ const h=tb.createTHead(); h.append(r); } } if(tb.tHead) tb.tHead.querySelectorAll("th").forEach(h=>{ h.scope="col"; });
  /* the first column names the rows when its words are all different */
  const body=[...tb.tBodies].flatMap(b=>[...b.rows]), first=body.map(r=>r.cells[0]&&c_text(r.cells[0])), head=opt.head??(new Set(first).size===first.length&&first.some(t=>!NUM.test(t)&&t.length>2)); if(head) body.forEach(r=>{ const c=r.cells[0]; if(c&&c.tagName==="TD"){ const h=el("th","",c.innerHTML); h.scope="row"; c.replaceWith(h); } }); else tb.classList.add("tb-plain");
  arrange(tb,{head}); slide(tb); return tb; };

T.mount=(host,o)=>{ const tb=el("table","tb"+(o.head===false?" tb-plain":"")), cols=o.cols, boxes=[]; if(o.caption) tb.createCaption().innerHTML=o.caption;
  const hr=tb.createTHead().insertRow(); cols.forEach(c=>{ const h=el("th",c.op?"tb-op":"",`${c.pic?`<span class="tb-pic">${c.pic}</span>`:""}<span class="tb-t">${c.t||""}</span>${c.u?`<span class="tb-u">(${c.u})</span>`:""}`); h.scope="col"; if(c.c) h.style.background=c.c; if(!c.t&&!c.pic) h.innerHTML=c.op?"":'<span class="tb-hid">Row</span>'; hr.append(h); });
  const body=tb.createTBody(), grid=[]; let fails=0, finished=false;
  const cell=(v,r,c,tot)=>{ const rowName=c===0&&o.head!==false, td=el(rowName?"th":"td",cols[c]&&cols[c].op?"tb-op":""); if(rowName) td.scope="row"; if(v&&typeof v==="object"){ const nm=[plain(String((tot?o.total:o.rows[r])[0]?.ans!=null?"":(tot?o.total:o.rows[r])[0]??"")),cols[c]?plain(cols[c].t||""):"",cols[c]&&cols[c].u?plain(cols[c].u):""].filter(Boolean).join(", ");
      const i=el("input","tb-i"); i.type="text"; i.inputMode="text"; i.autocomplete="off"; i.dataset.nofmt=""; i.dataset.nomath=""; i.setAttribute("aria-label",nm); if(v.w) i.style.width=v.w+"px"; i.addEventListener("input",()=>{ i.classList.remove("ok","no"); i.removeAttribute("aria-invalid"); say("",""); }); i.addEventListener("keydown",e=>{ if(e.key!=="Enter") return; e.preventDefault(); const k=boxes.findIndex(b=>b.i===i), nx=boxes.slice(k+1).find(b=>!b.i.value.trim()); if(nx) nx.i.focus(); else api.check(); }); td.append(i); boxes.push({i,v,r,c,nm,tries:0}); }
    else td.innerHTML=v??""; return td; };
  o.rows.forEach((R,r)=>{ const tr=body.insertRow(); grid.push(R.map((v,c)=>{ const td=cell(v,r,c); tr.append(td); return td; })); });
  if(o.total){ const tr=body.insertRow(); tr.className="tb-tot"; grid.push(o.total.map((v,c)=>{ const td=cell(v,o.rows.length,c,true); tr.append(td); return td; })); }
  host.append(tb); arrange(tb,o); const w=slide(tb); if(o.note) w.append(el("p","tb-note",o.note));
  let msg=null; const say=(k,t)=>{ if(msg){ msg.className="tb-m "+k; msg.innerHTML=t; } };
  const place=b=>{ const h=plain((cols[b.c]&&cols[b.c].t)||""), rn=b.nm.split(", ")[0]; return rn&&h&&rn!==h?`${h}, ${rn}`:h||rn; };
  const test=b=>{ const raw=b.i.value.trim(), v=b.v; if(typeof v.ans==="function") return v.ans(raw); if(v.calc&&A.CALC) return A.CALC.of(raw,v.calc); const p=A.parseTyped?A.parseTyped(raw):{v:parseFloat(raw.replace(/[−–]/g,"-").replace(/,/g,""))}; if(!p||!isFinite(p.v)) return "Type a number."; const L=Array.isArray(v.ans)?v.ans:[v.ans];
    if(v.abs!=null) return L.some(a=>Math.abs(p.v-a)<=v.abs+1e-9); if(v.exact||!A.CALC) return L.some(a=>Math.abs(p.v-a)<1e-9*Math.max(1,Math.abs(a))); return A.CALC.check(raw,L); };
  const api={el:tb,get done(){ return finished; },set(r,c,h){ const td=grid[r][c], i=td.querySelector("input"); if(i) i.value=plain(String(h)); else td.innerHTML=h; return api; },value:(r,c)=>{ const i=grid[r][c].querySelector("input"); return i?i.value.trim():c_text(grid[r][c]); },values:()=>grid.map(R=>R.map(td=>{ const i=td.querySelector("input"); return i?i.value.trim():c_text(td); })),
    check(){ const open=boxes.filter(b=>!b.right), typed=open.filter(b=>b.i.value.trim()); if(!open.length) return true; if(!typed.length){ say("warn","Type your values first."); open[0].i.focus(); return false; }
      let bad=null, ask=null; typed.forEach(b=>{ const r=test(b); if(r===true){ b.right=true; b.i.classList.add("ok"); b.i.classList.remove("no"); b.i.readOnly=true; } else if(typeof r==="string"){ ask=ask||{b,t:r}; } else { b.tries++; b.i.classList.add("no"); b.i.setAttribute("aria-invalid","true"); bad=bad||b; } });
      if(bad){ say("bad",`Not yet. <b>${place(bad)}:</b> ${bad.tries>=3&&bad.v.how||bad.v.miss||"Check this value again."}`); bad.i.focus(); return false; } if(ask){ say("warn",`<b>${place(ask.b)}:</b> ${ask.t}`); ask.b.i.focus(); return false; }
      const left=boxes.filter(b=>!b.right); if(left.length){ say("good",`Right so far. ${left.length===1?"One box is":left.length+" boxes are"} still empty.`); left[0].i.focus(); return false; } say("good",o.good||"Every value is right."); btn.hidden=true; if(!finished){ finished=true; o.done&&o.done(api); } return true; }};
  let btn=null; if(boxes.length){ const f=el("div","tb-f"); btn=el("button","btn","Check"); btn.type="button"; btn.addEventListener("click",()=>api.check()); msg=el("div","tb-m",o.say||""); msg.setAttribute("role","status"); f.append(btn,msg); w.append(f); }
  return api; };
})();
