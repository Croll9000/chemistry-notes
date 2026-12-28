/* Diagram Labeling Builder. Students name the parts of a picture: they drag cards into boxes on it, or type the names.
   Load after site.js and boxes.css (cards, boxes and banks take their look from boxes.css). This file adds its own layout styles.
   AS.LABEL.quiz(host, questions, {key})      a set of diagrams with numbered buttons, Check, hints, and the labeled diagram after three tries
   AS.LABEL.pad(host, {q, state, onChange})   one diagram
   AS.LABEL.grade(question, state)            {ok, wait, msg, look, good:[ids], bad:[ids], ask:[ids]}. Needs no page, so it also works in Node.
                                              wait: nothing is wrong yet (an empty box or a spelling). mean: what the wrong label names, for a first try. look: what to look at, for a second try
   AS.LABEL.figure(host, question)            the finished picture, with every label in place

   A question:
     id       a short name that never changes. The saved work is kept under it
     ask      the words.  src: where the facts come from
     places   one entry for each box, in reading order:
       id       its name in this question
       is       the right label, or a list when more than one is right
       what     what the box points at, in words that don't give the answer away, such as "the copper strip"
       hint     what to look at, for a second try
       why      {label: words}: what to say when this wrong label is here (optional)
       cap      a few words above the box, when the line alone is not clear (optional)
     extra    labels that belong nowhere
     reuse    true when every card can be used any number of times. Otherwise there are exactly as many as needed
     show     {label: html} for a label with a subscript or superscript
     type     true: students type the names.  also: {label: [other names that count]}
     vague    {"flask": "Which kind of flask is it?"}: typed answers that are not wrong, only not complete
     about    {label: a sentence about what it names}: the first hint when a student puts that label in the wrong place
     good     what to say when it is right
     pic      () => {w, h, g, aria, at:{id:[x, y]}, box:{id:[x, y]}, crop:[x, y, w, h]}: the drawing (SVG), the point each line ends at, and the middle of each box.
              On a narrow screen, numbers take the place of the boxes, and the boxes go in a list. crop is the part of the picture to show then.
              num {id: [x,y]}, if needed, is the place that a number goes toward, when the way to the box is over another part
              pic gets the size of the picture on the screen (1 = full size), so that words in it can be drawn larger on a phone
     draw     instead of pic: el => {} draws a picture that has its own numbers 1, 2, 3..., such as AS.CURVE with tags. The boxes are always in a list

   Saved work: {p:{place: label}, ok:[places that were checked and are right]} */
(function(){
"use strict";
const AS=(typeof window==="undefined"?globalThis:window).AS=(typeof window==="undefined"?globalThis:window).AS||{}; if(AS.LABEL) return;
/* TALL: the tallest a picture with numbers gets, in px, so that the cards and boxes stay close to it */
const TRIES=3, TALL=400, list=x=>Array.isArray(x)?x:[x], clone=o=>JSON.parse(JSON.stringify(o));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])), strip=h=>h.replace(/<[^>]+>/g,"");
const has=(o,k)=>!!o&&Object.prototype.hasOwnProperty.call(o,k);
const nameOf=(q,l)=>has(q.show,l)?q.show[l]:esc(l), quote=(q,l)=>`“${nameOf(q,l)}”`;

/* ---------- checking ---------- */
const tidy=s=>String(s).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9+]+/g," ").trim().replace(/^(the|a|an) /,"");
/* how many letters have to change to turn a into b. Two letters that traded places count as one */
function far(a,b){ const D=[]; for(let i=0;i<=a.length;i++){ D[i]=[i]; for(let j=1;j<=b.length;j++) D[i][j]=i?Math.min(D[i-1][j]+1,D[i][j-1]+1,D[i-1][j-1]+(a[i-1]===b[j-1]?0:1),i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]?D[i-2][j-2]+1:99):j; } return D[a.length][b.length]; }
const words=(q,l)=>[l].concat(has(q.also,l)?q.also[l]:[]).map(tidy);
/* a doubled letter, such as burrett, is always only a spelling mistake */
const once=s=>s.replace(/(.)\1+/g,"$1"), typo=(t,w)=>{ const n=w.length; return n>=5&&(far(t,w)<=(n>=9?2:1)||far(once(t),once(w))===0); };
/* one box: "good", "bad", "empty", "spell" or {vague} */
function judge(q,pl,v){ v=v==null?"":String(v); if(!v.trim()) return "empty"; const want=list(pl.is); if(!q.type) return want.includes(v)?"good":"bad";
  const t=tidy(v); if(!t) return "bad"; const same=(l,f)=>words(q,l).some(w=>f(t,w)), plain=(a,b)=>a===b||a.replace(/ /g,"")===b.replace(/ /g,"")||a===b+"s";
  if(want.some(l=>same(l,plain))) return "good";
  /* the exact name of another part is a wrong answer, never a spelling mistake */
  if(q.places.some(o=>list(o.is).some(l=>same(l,plain)))) return "bad";
  if(want.some(l=>same(l,typo))) return "spell";
  const g=Object.keys(q.vague||{}).find(k=>tidy(k)===t); return g?{vague:q.vague[g]}:"bad"; }
const typedAs=(q,v)=>q.type?`“${esc(String(v).trim().slice(0,40))}”`:quote(q,v);
function grade(q,S){ const P=(S&&S.p)||{}, R=q.places.map(pl=>[pl,judge(q,pl,P[pl.id])]), ids=f=>R.filter(([,r])=>f(r)).map(([pl])=>pl.id), num=pl=>q.places.indexOf(pl)+1;
  const empty=ids(r=>r==="empty"), bad=R.filter(([,r])=>r==="bad").map(([pl])=>pl), soft=R.filter(([,r])=>r==="spell"||r.vague), good=ids(r=>r==="good"), out={ok:false,wait:false,msg:"",look:"",mean:"",good,bad:bad.map(p=>p.id),ask:soft.map(([p])=>p.id),empty};
  if(empty.length){ const all=empty.length===q.places.length, n=empty.length; return {...out,good:[],bad:[],ask:[],wait:true,msg:all?(q.type?"Type a name in each box first.":"Drag a card into each box first."):n===1?"1 box is still empty.":`${n} boxes are still empty.`}; }
  if(bad.length){ const b=bad[0], v=P[b.id], one=bad.length===1, own=has(b.why,v)?b.why[v]:`${typedAs(q,v)} is not the right label for ${b.what||`box ${num(b)}`}.`;
    return {...out,msg:one?own:`${bad.length} labels are in the wrong place. Start here: ${own[0]==="“"?own:own[0].toLowerCase()+own.slice(1)}`,look:b.hint||"",mean:has(b.why,v)||q.type||!has(q.about,v)?"":q.about[v]}; }
  if(soft.length){ const [b,r]=soft[0]; return {...out,wait:true,msg:r.vague||`Check the spelling of ${typedAs(q,P[b.id])}.`}; }
  return {...out,ok:true,msg:q.good||"Every part has the right label."}; }
/* the right labels. A label that is right in two places is used once in each when that is how many there are */
function answer(q){ const p={}, left=stock(q); const fill=i=>{ if(i===q.places.length) return true; for(const l of list(q.places[i].is)){ if(left[l]<=0) continue; left[l]--; p[q.places[i].id]=l; if(fill(i+1)) return true; left[l]++; } return false; }; if(!fill(0)) q.places.forEach(o=>p[o.id]=list(o.is)[0]); return {p,ok:[]}; }
/* the cards and how many there are of each */
function stock(q){ const n={}; q.places.forEach(o=>{ if(Array.isArray(o.is)) o.is.forEach(l=>n[l]=n[l]||0); else n[o.is]=(n[o.is]||0)+1; }); Object.keys(n).forEach(l=>n[l]=n[l]||1); (q.extra||[]).forEach(l=>n[l]=n[l]||1); if(q.reuse) Object.keys(n).forEach(l=>n[l]=Infinity); return n; }
/* saved work from an older version of a question loses only what no longer fits */
function clean(q,S){ const out={p:{},ok:[]}, left=stock(q), P=(S&&typeof S==="object"&&S.p&&typeof S.p==="object")?S.p:{};
  q.places.forEach(o=>{ const v=P[o.id]; if(typeof v!=="string"||!v) return; if(q.type) out.p[o.id]=v.slice(0,60); else if(left[v]>0){ left[v]--; out.p[o.id]=v; } });
  out.ok=q.places.map(o=>o.id).filter(id=>Array.isArray(S&&S.ok)&&S.ok.includes(id)&&judge(q,q.places.find(o=>o.id===id),out.p[id])==="good"); return out; }
AS.LABEL={grade,answer,stock,clean}; if(typeof document==="undefined"){ if(typeof module!=="undefined") module.exports=AS.LABEL; return; }

/* ---------- look ---------- */
const CSS=`
.dlb{--dl-teal:var(--teal,#40BAD2);--dl-dark:var(--teal-deep,#0e5f72);--dl-line:#cfdde1;--dl-ink:#1b2328;display:grid;grid-template-columns:minmax(0,1fr);gap:14px;color:#4a5257;font:400 16px/1.45 "InterSupSub","Inter",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;text-align:left}
.dlb *{box-sizing:border-box}.dlb button{font:inherit;color:inherit;cursor:pointer}.dlb [hidden]{display:none!important}.dlb sub,.dlb sup{font-size:.72em;line-height:0}
.dlb-nav{display:flex;flex-wrap:wrap;gap:6px}.dlb-nav button{min-width:38px;height:38px;padding:0 10px;border:1.5px solid var(--dl-line);border-radius:19px;background:#fff;color:var(--dl-dark);font-weight:600}
.dlb-nav button:hover{border-color:var(--dl-teal)}.dlb-nav button.done{background:#e3f6ea;border-color:#00843c;color:#00843c}.dlb-nav button[aria-current=true]{background:#cdeaf3;border-color:#0e5f72;color:#0e5f72;box-shadow:inset 0 0 0 1px #0e5f72}.dlb-nav button.done[aria-current=true]{background:#e3f6ea;border-color:#00843c;color:#00843c;box-shadow:inset 0 0 0 1.5px #00843c}
.dlb-q{display:flex;gap:16px;align-items:center;justify-content:space-between}.dlb-q>div{min-width:0}.dlb-q p{margin:0;font-size:20px;line-height:1.35;font-weight:600;color:var(--dl-ink);max-width:44em;text-wrap:pretty;text-indent:0}.dlb-q small{display:block;margin-top:6px;font-size:14px;font-weight:400;color:#5f6b72}.dlb-q small a{color:#0e5f72}
.dlb-check{flex:none;height:38px;padding:0 20px;border:0;border-radius:8px;background:var(--dl-teal);color:#fff!important;font-weight:600!important}.dlb-check:hover{background:#2fa6be}.enr-page .dlb-check:hover,.enr .dlb-check:hover{background:var(--dl-teal);filter:brightness(.93)}
.dlb-nav button:focus-visible,.dlb-check:focus-visible,.dlb-again:focus-visible{outline:3px solid #1b2328;outline-offset:2px}
.dlb-main{display:grid;grid-template-columns:212px minmax(0,1fr);border:1.5px solid var(--dl-line);border-radius:12px;background:#fff}.dlb-main.typed{grid-template-columns:minmax(0,1fr)}
.dlb-bank.dlb-bank{display:flex;flex-direction:column;align-items:stretch;align-content:flex-start;gap:10px;padding:14px;border:0;border-right:1.5px solid var(--dl-line);border-radius:10.5px 0 0 0;user-select:none;-webkit-user-select:none}.dlb-bank.over{background:#e6f5f9}.dlb-bank i{font-style:normal;color:#5f6b72;font-size:14px;text-align:center}
.dlb .bx-card.dlb-c{display:flex;gap:8px;width:100%;margin:0;overflow-wrap:break-word}.dlb-c>span{min-width:0}.dlb-c .n{flex:none;padding:1px 7px;border-radius:9px;background:#0e5f72;color:#fff;font-size:12px;font-weight:700}
.dlb .bx-card.ok.dlb-c{cursor:default}.dlb .bx-card.dlb-c:has(.dd-x)::after{content:none}
.dlb-work{min-width:0;padding:12px;display:grid;align-content:center;justify-items:center;gap:12px}
.dlb-stage{position:relative;width:100%}.dlb-stage>svg{display:block;width:100%;height:auto;user-select:none;-webkit-user-select:none}.dlb-draw{width:100%;max-width:680px}
.dlb-p{position:absolute;transform:translate(-50%,-50%);display:grid}.dlb-p small{position:absolute;left:50%;bottom:calc(100% + 11px);transform:translateX(-50%);white-space:nowrap;font-size:14px;line-height:1.2;font-weight:600;color:var(--dl-ink)}
.dlb .bx-box.dlb-b{position:relative;display:flex;align-items:stretch;justify-content:center;width:100%;min-width:0;min-height:44px;padding:0;margin:0;text-align:center}.dlb .bx-box.dlb-b:focus-visible,.dlb .bx-card.dlb-c:focus-visible{outline:3px solid #1b2328;outline-offset:2px}
.dlb .bx-box.dlb-b.full{border-color:transparent;background:none}.dlb .bx-box.dlb-b.over{border:2px dashed #0e5f72!important;border-radius:10px;background:#e6f5f9!important}.dlb .bx-box.dlb-b.over .dlb-c{opacity:.45}.dlb .bx-box.dlb-b .dlb-c{margin:-2px;width:calc(100% + 4px);flex:none;padding:4px 8px}
.dlb-list{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;width:100%}.dlb-li{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;min-width:0}.dlb-li .w{display:grid;gap:3px}.dlb-li small{font-size:14px;line-height:1.2;font-weight:600;color:var(--dl-ink)}
.dlb-n{flex:none;display:grid;place-items:center;width:28px;height:28px;border:2px solid var(--dl-ink);border-radius:50%;background:#fff;color:var(--dl-ink);font-size:16px;font-weight:700;line-height:1}
.dlb-t{position:relative;width:100%}.dlb.dlb .dlb-t input[data-in]{width:100%;height:44px;margin:0;padding:0 8px;border:2px solid #7d8a92!important;border-radius:8px;background:#fff;color:var(--dl-ink)!important;opacity:1;font:500 16px/1.2 "Inter",Arial,sans-serif;text-align:center}.dlb.dlb .dlb-t input[data-in]:focus{outline:3px solid #1b2328;outline-offset:1px}
.dlb-t::after{content:none;position:absolute;top:-11px;right:-11px;width:20px;height:20px;pointer-events:none}.dlb-t:is(.ok,.no,.warn)::after{content:"";background:var(--bx-yes) center/100% no-repeat}.dlb-t.no::after{background-image:var(--bx-x)}.dlb-t.warn::after{background-image:var(--bx-fix)}
.dlb.dlb .dlb-t.ok input[data-in]{border-color:#00843c!important;background:#e3f6ea}.dlb.dlb .dlb-t.no input[data-in]{border-color:#c40000!important;background:#fde8e8}.dlb.dlb .dlb-t.warn input[data-in]{border-color:#b26a00!important;background:#fff4d6}
.dlb-bar{grid-column:1/-1;min-height:58px;padding:9px 10px 9px 16px;border-top:1.5px solid var(--dl-line);border-radius:0 0 10.5px 10.5px;display:flex;align-items:center;justify-content:space-between;gap:12px;background:#fff}
.dlb-bar.good{background:#e3f6ea;color:#00843c;font-weight:600}.dlb-bar.bad{background:#fde8e8;color:#c40000;font-weight:600}.dlb-bar.ask{background:#fff4d6;color:#8a4b00;font-weight:600}
.dlb-again{flex:none;height:38px;padding:0 14px;border:1.5px solid var(--dl-teal);border-radius:8px;background:#fff;color:var(--dl-dark)!important;font-weight:600!important}.dlb-again:hover{background:#e7f6f9}
.dlb-model{border:1.5px solid var(--dl-line);border-radius:12px;padding:12px 16px;background:#fff}.dlb-model>b{display:block;margin-bottom:8px;color:var(--dl-ink)}
.dlb-bar:is(.good,.bad,.ask){position:sticky;bottom:0;z-index:4}
.dlb-ghost.dlb-ghost{position:fixed!important;z-index:9999;display:flex!important;align-items:center;justify-content:center;margin:0!important;transform:translate(-50%,-50%);pointer-events:none}
@media(max-width:560px){.dlb-q{flex-wrap:wrap}.dlb-q p{font-size:18px}.dlb-check{margin-left:auto}.dlb-work{padding:10px 8px}}
.dlb.narrow .dlb-main{grid-template-columns:minmax(0,1fr)}.dlb.narrow .dlb-bank{order:1;flex-direction:row;flex-wrap:wrap;justify-content:center;border:0;border-top:1.5px solid var(--dl-line);border-radius:0;padding:12px}.dlb.narrow .dlb-bank .dlb-c{width:auto}.dlb.narrow .dlb-work{order:0}.dlb.narrow .dlb-lists{order:2;padding:12px 8px 14px}.dlb.narrow .dlb-bar{order:3}
.dlb.narrow .dlb-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 10px}.dlb.narrow .dlb-list.one{grid-template-columns:minmax(0,260px)}.dlb.narrow .dlb-li{flex-direction:row;align-items:end;gap:6px}.dlb.narrow .dlb-li .dlb-c{padding-left:4px;padding-right:4px}.dlb.narrow .dlb-li .dlb-n{margin-bottom:8px}.dlb.narrow .dlb-li .w{flex:1;min-width:0}`;
function styles(){ if(document.getElementById("dlb-css")) return; const s=document.createElement("style"); s.id="dlb-css"; s.textContent=CSS; document.head.appendChild(s); }

/* ---------- one diagram ---------- */
/* the width of the widest label, so that every box on a picture is the same size and none gives its label away */
let ruler=null; const measure=h=>{ if(!ruler){ ruler=document.createElement("span"); ruler.style.cssText='position:absolute;visibility:hidden;white-space:nowrap;font:500 16px "InterSupSub","Inter",Arial,sans-serif;left:-9999px;top:0'; } document.body.appendChild(ruler); ruler.innerHTML=h; const w=ruler.getBoundingClientRect().width; ruler.remove(); return w; };
/* the least room a box in the numbered list needs, so that no word is broken and a typed name is never cut off */
const least=q=>{ const N=q.type?q.places.map(o=>nameOf(q,[].concat(o.is)[0])):Object.keys(stock(q)).map(l=>nameOf(q,l)); return Math.max(...N.flatMap(n=>q.type?[measure(n)+24]:strip(n).split(" ").map(x=>measure(esc(x))+14))); };
const boxW=q=>{ if(q.type) return 150; let w=0; Object.keys(stock(q)).forEach(l=>{ const one=measure(nameOf(q,l)); /* a long label goes on two lines */ w=Math.max(w,one<=126?one:Math.max(one/2+16,...strip(nameOf(q,l)).split(" ").map(x=>measure(esc(x))))); }); return Math.round(Math.min(176,Math.max(92,w+24))); };
const mix=(L,seed)=>{ let h=7; for(const c of seed) h=(h*31+c.charCodeAt(0))>>>0; const a=[...L]; for(let i=a.length-1;i>0;i--){ h=(h*1103515245+12345)>>>0; const j=(h>>>8)%(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; };

AS.LABEL.pad=function(host,o={}){ styles(); host.classList.add("dlb"); let q=o.q, S=clean(q,o.state), mark={}, held=null, drag=null, note=null, order=[], lastW=0, still=!!o.still;
  const el=document.createElement("div"); el.className="dlb-main"; host.appendChild(el);
  const free=()=>{ const n=stock(q); if(!q.type) Object.values(S.p).forEach(l=>n[l]--); return n; }, locked=id=>S.ok.includes(id), idx=id=>q.places.findIndex(p=>p.id===id);
  const idle=()=>q.type?"Type the name of each part. Then press Check.":held?"Now click a box, or press Esc to let go of the card.":"Drag each card into a box, or click a card and then a box.";
  const tell=()=>o.onChange&&o.onChange(clone(S));
  const X=(id)=>`<button type="button" data-tok class="dd-x" data-x="${id}" aria-label="Take ${esc(strip(nameOf(q,S.p[id])))} out of this box"></button>`;
  const cardIn=id=>{ const l=S.p[id]; if(!l) return ""; const m=still?"":mark[id]||(locked(id)?"ok":""); return `<div class="bx-card dlb-c${m?" "+m:""}${held&&held.from===id?" sel":""}" ${still||locked(id)?"":`tabindex="0" role="button" aria-pressed="${!!(held&&held.from===id)}"`} data-card data-from="${id}" aria-label="${esc(strip(nameOf(q,l)))}${m==="ok"?", correct":m==="no"?", not correct":""}"><span>${nameOf(q,l)}</span>${m==="no"?X(id):""}</div>`; };
  const boxHTML=pl=>{ const id=pl.id, i=idx(id)+1; if(q.type&&!still){ const m=mark[id]||(locked(id)?"ok":""); return `<div class="dlb-t${m?" "+m:""}"><input type="text" data-in="${id}" value="${esc(S.p[id]||"")}" maxlength="60" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ${locked(id)?"readonly":""} aria-label="Box ${i}${pl.cap?", "+esc(pl.cap):""}${m==="ok"?", correct":m==="no"?", not correct":""}"></div>`; }
    const f=!!S.p[id]; return `<div class="bx-box dlb-b${f?" full":""}" data-box="${id}" ${f||still?"":`tabindex="0" role="button" aria-label="Box ${i}${pl.cap?", "+esc(pl.cap):""}, empty"`}>${cardIn(id)}</div>`; };
  const cap=pl=>pl.cap?`<small>${pl.cap}</small>`:"";
  /* numbers take the place of the boxes when the boxes would be too close together, or would cover what they name */
  function fits(P,w,bw){ if(!P||w<P.w*.8) return false; const k=w/P.w, R=q.places.map(pl=>{ const [x,y]=spot(P,pl.id,k,bw,w); return {x,y,id:pl.id}; }), bh=52;
    return R.every((a,i)=>R.every((b,j)=>j<=i||Math.abs(a.x-b.x)>=bw+6||Math.abs(a.y-b.y)>=bh))&&R.every(a=>q.places.every(pl=>{ const [x,y]=P.at[pl.id]; return Math.abs(a.x-x*k)>bw/2||Math.abs(a.y-y*k)>bh/2; })); }
  /* the part of the picture around the drawing, with 30 px on each side for the numbers */
  function room(P,avail){ const [x,y,w,h]=P.crop||[0,0,P.w,P.h], m=30/Math.min(1.08,(avail-60)/w,(TALL-60)/h); return [x-m,y-m,w+2*m,h+2*m].map(v=>+v.toFixed(1)); }
  /* where the numbers go: beside their parts, toward the place of the box, and away from the other numbers and parts */
  function numbers(P,V,k){ const out={}, set=[], gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])*k; q.places.forEach(pl=>{ const a=P.at[pl.id], b=(P.num||P.box)[pl.id]||P.box[pl.id], t=Math.atan2(b[1]-a[1],b[0]-a[0]); let best=null, cost=1e9; for(const d of [30,38,48]) for(const u of [0,.4,-.4,.8,-.8,1.3,-1.3,1.9,-1.9,2.6,-2.6]){ const p=[a[0]+d/k*Math.cos(t+u),a[1]+d/k*Math.sin(t+u)], e=15/k; if(p[0]<V[0]+e||p[1]<V[1]+e||p[0]>V[0]+V[2]-e||p[1]>V[1]+V[3]-e) continue;
      const c=set.reduce((s,z)=>s+Math.max(0,32-gap(p,z))*20,0)+q.places.reduce((s,o)=>s+(o===pl?0:Math.max(0,20-gap(p,P.at[o.id]))*10),0)+Math.abs(u)*8+(d-30)*.5; if(c<cost){ cost=c; best=p; } } best=best||a; set.push(best); out[pl.id]=best.map(v=>+v.toFixed(1)); }); return out; }
  const spot=(P,id,k,bw,w)=>{ const [x,y]=P.box[id]; return [Math.max(bw/2+2,Math.min(w-bw/2-2,x*k)),y*k]; };
  function render(){ if(drag) return; const a=document.activeElement, keep=el.contains(a)?(a.dataset.in?["in",a.dataset.in,a.selectionStart]:a.dataset.from?["from",a.dataset.from]:a.dataset.box?["box",a.dataset.box]:a.dataset.lab?["lab",a.dataset.lab]:null):null;
    const W=host.clientWidth||320; lastW=W; const narrow=W<640; host.classList.toggle("narrow",narrow); const bank=!q.type&&!still, bw=boxW(q), avail=W-3-(narrow?16:24)-(bank&&!narrow?212:0), P0=q.pic?q.pic(1):null, w0=P0?Math.min(avail,P0.w*1.08):avail, on=!!P0&&fits(P0,w0,bw), V=P0&&(on?[0,0,P0.w,P0.h]:room(P0,avail)), w=P0?(on?w0:Math.min(avail,V[2]*1.08,TALL*V[2]/V[3])):avail, P=on||!P0?P0:q.pic(w/V[2]);
    el.className="dlb-main"+(bank?"":" typed"); const n=free();
    const cards=bank?`<div class="bx-bank dlb-bank" data-bank role="group" aria-label="Cards">${order.filter(l=>n[l]>0).map(l=>`<div class="bx-card dlb-c${held&&held.l===l&&!held.from?" sel":""}" tabindex="0" role="button" aria-pressed="${!!(held&&held.l===l&&!held.from)}" data-card data-lab="${esc(l)}"><span>${nameOf(q,l)}</span>${n[l]>1&&n[l]<1e9?`<b class="n" aria-label="${n[l]} cards">×${n[l]}</b>`:""}</div>`).join("")||`<i>${q.places.every(p=>S.p[p.id])?"Every card is used.":""}</i>`}</div>`:"";
    let pic=""; if(P){ const k=w/V[2], NP=on?null:numbers(P,V,k), badge=pl=>{ const [x,y]=NP[pl.id], r=14/k, [ax,ay]=P.at[pl.id]; return `<g data-num="${pl.id}"><path d="M${x} ${y}L${ax} ${ay}" stroke="#fff" stroke-width="${(4.5/k).toFixed(1)}"/><path d="M${x} ${y}L${ax} ${ay}" stroke="#1b2328" stroke-width="${(1.6/k).toFixed(1)}"/><circle cx="${ax}" cy="${ay}" r="${(3.2/k).toFixed(1)}" fill="#1b2328" stroke="#fff" stroke-width="${(1.2/k).toFixed(1)}"/><circle cx="${x}" cy="${y}" r="${(r*1.35).toFixed(1)}" fill="transparent"/><circle cx="${x}" cy="${y}" r="${(13/k).toFixed(1)}" fill="#fff" stroke="#1b2328" stroke-width="${(2/k).toFixed(2)}"/><text x="${x}" y="${(y+5.7/k).toFixed(1)}" text-anchor="middle" font-family="Inter,Arial" font-size="${(16/k).toFixed(1)}" font-weight="700" fill="#1b2328">${idx(pl.id)+1}</text></g>`; };
      const lines=on?q.places.map(pl=>{ const [x,y]=P.at[pl.id], b=spot(P,pl.id,k,bw,w); return `<path d="M${(b[0]/k).toFixed(1)} ${(b[1]/k).toFixed(1)}L${x} ${y}" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><path d="M${(b[0]/k).toFixed(1)} ${(b[1]/k).toFixed(1)}L${x} ${y}" stroke="#1b2328" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="4" fill="#1b2328" stroke="#fff" stroke-width="1.4"/>`; }).join(""):q.places.map(badge).join("");
      pic=`<div class="dlb-stage" style="max-width:${Math.floor(w)}px"><svg viewBox="${V.join(" ")}" role="img" aria-label="${esc(P.aria||"A diagram to label")}">${P.g}${lines}</svg>${on?q.places.map(pl=>{ const b=spot(P,pl.id,k,bw,w); return `<div class="dlb-p" style="left:${b[0].toFixed(1)}px;top:${b[1].toFixed(1)}px;width:${bw}px">${cap(pl)}${boxHTML(pl)}</div>`; }).join(""):""}</div>`; }
    const rows=on?"":`<div class="dlb-list${narrow&&(el.clientWidth-29)/2-34<least(q)?" one":""}">${q.places.map((pl,i)=>`<div class="dlb-li"><span class="dlb-n" aria-hidden="true">${i+1}</span><div class="w" ${narrow?"":`style="width:${bw}px"`}>${cap(pl)}${boxHTML(pl)}</div></div>`).join("")}</div>`;
    el.innerHTML=`${cards}<div class="dlb-work">${pic||'<div class="dlb-draw"></div>'}${narrow?"":rows}</div>${narrow&&rows?`<div class="dlb-lists">${rows}</div>`:""}${still?"":`<div class="dlb-bar"><div role="status"></div><button type="button" data-tok class="dlb-again">Start over</button></div>`}`;
    if(q.draw) q.draw(el.querySelector(".dlb-draw")); bar();
    if(keep){ const f=el.querySelector(keep[0]==="in"?`[data-in="${keep[1]}"]`:keep[0]==="lab"?`[data-lab="${CSS_(keep[1])}"]`:`[data-from="${keep[1]}"],[data-box="${keep[1]}"]`); if(f){ f.focus({preventScroll:true}); if(keep[0]==="in"&&keep[2]!=null) try{ f.setSelectionRange(keep[2],keep[2]); }catch(e){} } } }
  const CSS_=s=>window.CSS&&CSS.escape?window.CSS.escape(s):s.replace(/"/g,'\\"');
  function bar(){ const b=el.querySelector(".dlb-bar"); if(!b) return; b.className="dlb-bar"+(note?" "+note.k:""); const t=b.firstElementChild, h=note?note.h:idle(); if(t.innerHTML!==h) t.innerHTML=h; }
  const focus=s=>{ const f=el.querySelector(s); f&&f.focus({preventScroll:true}); };
  /* every change goes through here. A message about the last Check goes away when the work changes, and so do the marks of the boxes that changed */
  function change(ids){ ids.forEach(id=>delete mark[id]); held=null; note=null; tell(); render(); }
  function put(l,from,to){ if(!l||!to||locked(to)||(from&&locked(from))||from===to){ held=null; render(); return; } if(!from&&!(free()[l]>0)){ held=null; render(); return; } if(from) delete S.p[from]; S.p[to]=l; change([from,to].filter(Boolean)); focus(`[data-from="${to}"]`); }
  function out(id){ if(locked(id)||!S.p[id]) return; delete S.p[id]; change([id]); focus(`[data-box="${id}"]`); }
  const pick=(l,from)=>{ held=held&&held.l===l&&held.from===from?null:{l,from}; if(held&&note&&note.k!=="bad") note=null; render(); }, let_go=()=>{ if(held){ held=null; render(); } };
  const cardOf=c=>({l:c.dataset.from?S.p[c.dataset.from]:c.dataset.lab,from:c.dataset.from||null});
  /* what is under the pointer: a box, a number on the picture, or a box close by */
  function under(x,y){ const t=document.elementFromPoint(x,y); if(t&&el.contains(t)){ const b=t.closest("[data-box]"); if(b) return b; const n=t.closest("[data-num]"); if(n) return el.querySelector(`[data-box="${n.dataset.num}"]`); if(t.closest("[data-bank]")) return t.closest("[data-bank]"); }
    let best=null, d=26; el.querySelectorAll("[data-box]").forEach(b=>{ const r=b.getBoundingClientRect(), e=Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom)); if(e<d){ d=e; best=b; } }); return best; }
  el.addEventListener("pointerdown",e=>{ if(still||q.type||drag||e.button>0||e.target.closest(".dd-x")) return; const c=e.target.closest("[data-card]"); if(!c||(c.dataset.from&&locked(c.dataset.from))) return; e.preventDefault(); c.focus({preventScroll:true});
    const k=cardOf(c), sx=e.clientX, sy=e.clientY, pid=e.pointerId; let g=null, hot=null; const d=drag={stop};
    function mv(ev){ if(ev.pointerId!==pid) return; if(!g){ if(Math.hypot(ev.clientX-sx,ev.clientY-sy)<=6) return; g=document.createElement("div"); g.className="bx-card bx-ghost dlb-ghost"; g.innerHTML=nameOf(q,k.l); g.style.width=c.offsetWidth+"px"; document.body.appendChild(g); c.classList.add("bx-away"); }
      ev.preventDefault(); g.style.left=ev.clientX+"px"; g.style.top=ev.clientY+"px"; let h=under(ev.clientX,ev.clientY); if(h&&h.dataset.box&&locked(h.dataset.box)) h=null; if(h!==hot){ hot&&hot.classList.remove("over"); hot=h; hot&&hot.classList.add("over"); } }
    function stop(){ document.removeEventListener("pointermove",mv); document.removeEventListener("pointerup",up); document.removeEventListener("pointercancel",no); window.removeEventListener("blur",no2); g&&g.remove(); c.classList.remove("bx-away"); hot&&hot.classList.remove("over"); if(drag===d) drag=null; if(host.clientWidth!==lastW) render(); }
    function up(ev){ if(ev.pointerId!==pid) return; const moved=!!g, h=moved?under(ev.clientX,ev.clientY):null; stop(); if(!moved){ if(held&&k.from&&!(held.from===k.from)) put(held.l,held.from,k.from); else pick(k.l,k.from); return; } if(!h) return; if(h.dataset.box) put(k.l,k.from,h.dataset.box); else if(k.from) out(k.from); }
    function no(ev){ if(ev.pointerId===pid) stop(); } function no2(){ stop(); }
    document.addEventListener("pointermove",mv,{passive:false}); document.addEventListener("pointerup",up); document.addEventListener("pointercancel",no); window.addEventListener("blur",no2); });
  el.addEventListener("click",e=>{ if(still) return; const x=e.target.closest(".dd-x"); if(x){ out(x.dataset.x); return; } if(e.target.closest(".dlb-again")){ api.set({p:{},ok:[]}); tell(); o.onAgain&&o.onAgain(); focus(".dlb-again"); return; } if(q.type){ const n=e.target.closest("[data-num]"); if(n) focus(`[data-in="${n.dataset.num}"]`); return; }
    if(e.target.closest("[data-card]")||!held) return; const n=e.target.closest("[data-num]"), b=n?n.dataset.num:e.target.closest("[data-box]")?.dataset.box; if(b) put(held.l,held.from,b); else if(e.target.closest("[data-bank]")&&held.from) out(held.from); });
  el.addEventListener("keydown",e=>{ if(still) return; if(e.key==="Escape"){ if(drag) drag.stop(); let_go(); return; } if(q.type){ if(e.key==="Enter"&&e.target.dataset.in){ e.preventDefault(); const L=[...el.querySelectorAll("input[data-in]")], i=L.indexOf(e.target); L[i+1]?L[i+1].focus():o.onEnter&&o.onEnter(); } return; } if(e.target.closest(".dd-x,.dlb-again")) return;
    const c=e.target.closest("[data-card]"), b=e.target.closest("[data-box]"); if(e.key==="Enter"||e.key===" "){ if(!c&&!b) return; e.preventDefault(); if(e.repeat||drag) return; const at=c?c.dataset.from:b.dataset.box; if(held&&at&&held.from!==at) put(held.l,held.from,at); else if(c){ const k=cardOf(c); pick(k.l,k.from); } } else if((e.key==="Delete"||e.key==="Backspace")&&c&&c.dataset.from){ e.preventDefault(); if(!drag) out(c.dataset.from); } });
  el.addEventListener("input",e=>{ const id=e.target.dataset.in; if(!id||locked(id)) return; const v=e.target.value; if(v.trim()) S.p[id]=v; else delete S.p[id]; delete mark[id]; e.target.parentNode.classList.remove("ok","no","warn"); note=null; tell(); bar(); });
  const api={host,get:()=>clone(S),set(s,nq){ if(drag) drag.stop(); if(nq) q=nq; S=clean(q,s); mark={}; held=null; note=null; order=mix(Object.keys(stock(q)),q.id||q.ask||""); render(); },
    /* marks the boxes after a Check. Right labels stay where they are */
    mark(r,k,h){ if(drag) drag.stop(); held=null; mark={}; r.good.forEach(id=>{ if(!locked(id)) S.ok.push(id); }); r.bad.forEach(id=>mark[id]="no"); r.ask.forEach(id=>mark[id]="warn"); note=k?{k,h}:null; tell(); render(); const b=el.querySelector(".dlb-bar"), z=b&&b.getBoundingClientRect(); if(z&&(z.top<0||z.bottom>innerHeight)) b.scrollIntoView({block:"nearest"}); },
    redraw:render,destroy(){ if(drag) drag.stop(); ro.disconnect(); el.remove(); }};
  const ro=new ResizeObserver(()=>{ if(!el.isConnected||drag||Math.abs(host.clientWidth-lastW)<1||!host.clientWidth) return; render(); }); ro.observe(host);
  order=mix(Object.keys(stock(q)),q.id||q.ask||""); render(); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>{ if(el.isConnected&&!drag) render(); }); return api; };
AS.LABEL.figure=(host,q)=>AS.LABEL.pad(host,{q,state:{p:answer(q).p,ok:[]},still:true});

/* ---------- a set of diagrams ---------- */
/* data-tok on the buttons: site.js leaves such buttons alone instead of marking the last one clicked as selected */
AS.LABEL.quiz=function(host,Qs,o={}){ styles(); const key=o.key||"label-builder-v1", idOf=i=>Qs[i].id||String(i); let mem={}; try{ mem=JSON.parse(localStorage.getItem(key))||{}; }catch(e){} if(typeof mem!=="object"||Array.isArray(mem)) mem={}; ["d","ok","t","w"].forEach(k=>{ if(!mem[k]||typeof mem[k]!=="object") mem[k]={}; }); const keep=()=>{ try{ localStorage.setItem(key,JSON.stringify(mem)); }catch(e){} };
  host.classList.add("dlb"); host.innerHTML=`<nav class="dlb-nav" aria-label="Diagrams" ${Qs.length<2?"hidden":""}>${Qs.map((q,i)=>`<button type="button" data-tok data-i="${i}">${i+1}</button>`).join("")}</nav><div class="dlb-q"><div></div><button type="button" data-tok class="dlb-check">Check</button></div><div class="dlb-pad"></div><div class="dlb-model" hidden></div>`;
  const $=s=>host.querySelector(s); let cur=Math.max(0,Qs.findIndex((q,i)=>idOf(i)===mem.at)), model=null; const Q=()=>Qs[cur], id=()=>idOf(cur);
  const pad=AS.LABEL.pad($(".dlb-pad"),{q:Q(),state:mem.d[id()],onChange:s=>{ mem.d[id()]=s; keep(); },onEnter:()=>check()});
  const nav=()=>host.querySelectorAll(".dlb-nav button").forEach((b,i)=>{ const d=!!mem.ok[idOf(i)]; b.setAttribute("aria-current",i===cur); b.classList.toggle("done",d); b.setAttribute("aria-label",`Diagram ${i+1}${d?", done":""}`); });
  /* the labeled diagram opens under the student's own work and stays there */
  function help(){ const m=$(".dlb-model"), on=(mem.t[id()]||0)>=TRIES; if(!on){ if(model){ model.destroy(); model=null; } m.hidden=true; m.innerHTML=""; return; } if(model&&model.i===cur) return; if(model) model.destroy(); m.hidden=false; m.innerHTML="<b>The labeled diagram</b><div></div>"; model=AS.LABEL.figure(m.lastElementChild,Q()); model.i=cur; }
  function show(){ const q=Q(); $(".dlb-q div").innerHTML=`<p>${q.ask}${q.src?`<small>Source: ${q.src}</small>`:""}</p>`; nav(); help(); }
  const go=i=>{ if(!Qs[i]) return; cur=i; mem.at=id(); keep(); pad.set(mem.d[id()],Q()); show(); };
  function check(){ const s=pad.get(), r=grade(Q(),s), k=id(); let t=r.msg; if(r.ok) mem.ok[k]=1; else if(!r.wait){ const now=JSON.stringify(Q().places.map(p=>s.p[p.id])); if(mem.w[k]!==now){ mem.w[k]=now; mem.t[k]=(mem.t[k]||0)+1; } const more=mem.t[k]>1?r.look:r.mean; if(more) t+=" "+more; if(mem.t[k]>=TRIES) t+=" The labeled diagram is below."; }
    const c=r.ok?"good":r.wait?"ask":"bad"; pad.mark(r,c,`${{good:"Correct.",bad:"Not quite.",ask:"Not yet."}[c]} ${t}`); keep(); nav(); help(); }
  $(".dlb-nav").addEventListener("click",e=>{ const b=e.target.closest("[data-i]"); if(b) go(+b.dataset.i); }); $(".dlb-check").addEventListener("click",check);
  show(); return {pad,go,check,grade:()=>grade(Q(),pad.get())}; };
})();
