/* folds.js: labs, simulations, games and practice stay closed, so a page opens as its notes. Animations are part of the notes, so they start open.

   An animation (badge t-anim) goes in one of two places:
     class="lab lab-in in-text" inside .prose, right after the paragraph it explains: it looks like a picture in the notes, with no badge and no button
     anywhere else: its own box, open when the page opens, with a Close button

   Each closed activity shows its badge, its name, its objective and an Open button. The first time it opens in a visit, a title
   card with the same objective plays for a few seconds. A click, Enter, Space or Esc skips it. The Learning Check is closed too, without a card.
   Load folds.css in the head, and title-cards.js and then folds.js after site.js.

   AS.CARDS["page#id"] = {p: objective, art: t => the inside of a 360 x 220 SVG}   t = seconds since the card opened
     p    one sentence that starts with a verb, like the objective of a lab: "Determine how temperature affects the rate of a reaction."
          Left out: the activity's own purpose box is used
     art  left out: a copy of the activity's own picture is used
   Closing never removes anything, so a student's work is still there when the activity opens again.
   A link to an activity, or to anything inside it, opens it. AS.FOLD.open(element) does the same from code. */
(function(){
"use strict";
const A=window.AS; if(!A) return;
const CARDS=A.CARDS=A.CARDS||{}, slug=(document.body.dataset.slug)||(location.pathname.split("/").pop()||"").replace(/\.html?$/,"");
const CHEV='<svg viewBox="0 0 14 9" aria-hidden="true"><path d="M1.5 1.5L7 7l5.5-5.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const calm=()=>matchMedia("(prefers-reduced-motion:reduce)").matches, W=360, H=220;
const seenKey=s=>"as:card:"+slug+"#"+s.id, seen=s=>{ try{ return sessionStorage.getItem(seenKey(s)); }catch(e){ return null; } }, see=s=>{ try{ sessionStorage.setItem(seenKey(s),"1"); }catch(e){} };
const button=(words,name)=>{ const b=document.createElement("button"); b.type="button"; b.className="fold-b"; b.innerHTML=`<span>${words}</span>`; b.setAttribute("aria-label",name); return b; };
const label=(b,open,name)=>{ b.setAttribute("aria-expanded",String(open)); b.setAttribute("aria-label",(open?"Close ":"Open ")+name); b.querySelector("span").textContent=open?"Close":"Open"; };
const ownPurpose=s=>s.querySelector(".lab-purpose");
const purpose=s=>{ const c=CARDS[slug+"#"+s.id]; if(c&&c.p) return c.p; const e=ownPurpose(s); if(!e) return ""; const m=e.innerHTML.match(/<b>\s*(?:Purpose|Objective):\s*<\/b>\s*([\s\S]*?)(?=<br|<b>|<\/?div|$)/); return m?m[1].trim():""; };
const title=s=>s.querySelector(".lab-h h3");

/* a still copy of the largest picture in the activity */
function copy(s){ const L=[...s.querySelectorAll("svg,canvas")].map(e=>[e,e.getBoundingClientRect()]).filter(x=>x[1].width>=220&&x[1].height>=110).sort((a,b)=>b[1].width*b[1].height-a[1].width*a[1].height)[0]; if(!L) return null;
  const e=L[0]; if(e.tagName==="CANVAS"){ const c=document.createElement("canvas"); c.width=e.width; c.height=e.height; try{ c.getContext("2d").drawImage(e,0,0); }catch(x){ return null; } return c; }
  if(!e.getAttribute("viewBox")) return null; const c=e.cloneNode(true); c.querySelectorAll("[tabindex]").forEach(x=>x.removeAttribute("tabindex")); c.removeAttribute("tabindex"); c.removeAttribute("style"); c.setAttribute("preserveAspectRatio","xMidYMid meet"); return c; }

/* a copied picture often has empty space for what comes later, so show only the part that has something in it */
function crop(e){ if(!e.viewBox||!e.getScreenCTM) return; try{ const m=e.getScreenCTM().inverse(), v=e.viewBox.baseVal; let a=1e9,b=1e9,c=-1e9,d=-1e9;
    const gone=x=>{ for(let n=x;n&&n!==e;n=n.parentNode){ const y=getComputedStyle(n); if(+y.opacity<.05||y.display==="none"||y.visibility==="hidden"||/^(defs|clipPath|mask|pattern|marker)$/.test(n.tagName)) return true; } return false; };
    e.querySelectorAll("path,circle,ellipse,line,rect,text,polygon,polyline,image").forEach(x=>{ const r=x.getBoundingClientRect(); if(!r.width&&!r.height||gone(x)) return; const p=new DOMPoint(r.left,r.top).matrixTransform(m), q=new DOMPoint(r.right,r.bottom).matrixTransform(m);
      if(x.tagName==="rect"&&q.x-p.x>v.width*.9&&q.y-p.y>v.height*.9) return; a=Math.min(a,p.x); b=Math.min(b,p.y); c=Math.max(c,q.x); d=Math.max(d,q.y); });
    a=Math.max(a-8,v.x); b=Math.max(b-8,v.y); c=Math.min(c+8,v.x+v.width); d=Math.min(d+8,v.y+v.height); if(c-a<40||d-b<30) return;
    /* a small picture is not blown up */ const w=Math.max(c-a,v.width/2.6), h=Math.max(d-b,v.height/2.6); e.setAttribute("viewBox",`${(a+c-w)/2} ${(b+d-h)/2} ${w} ${h}`); }catch(x){ /* the whole picture stays */ } }

function play(s,done){ const c=CARDS[slug+"#"+s.id]||{}, p=purpose(s), el=document.createElement("div"), still=calm(); el.className="tcard";
  let pic=null; if(c.art){ pic=document.createElementNS("http://www.w3.org/2000/svg","svg"); pic.setAttribute("viewBox",`0 0 ${W} ${H}`); } else pic=copy(s);
  el.innerHTML=`<div class="tc-art" aria-hidden="true"></div><div class="tc-words"><p class="tc-t">${title(s).innerHTML}</p><p class="tc-p"><b>Objective:</b> ${p}</p></div><i class="tc-bar"></i>`;
  const copied=pic&&!c.art;
  if(pic) el.querySelector(".tc-art").append(pic); else { el.classList.add("no-art"); el.querySelector(".tc-art").remove(); }
  const skip=button("Skip","Skip to "+title(s).textContent.trim()); el.append(skip);
  s.querySelector(".lab-h").after(el); skip.focus({preventScroll:true}); s.classList.add("carding"); if(copied) crop(pic);
  /* long enough to read the purpose at an easy pace */
  const time=Math.max(4.5,2+(p.replace(/<[^>]+>/g,"").split(/\s+/).length)*.3), bar=el.querySelector(".tc-bar"); let last=performance.now(), t=0, over=false;
  const end=()=>{ if(over) return; over=true; document.removeEventListener("keydown",key,true); const had=el.contains(document.activeElement); el.classList.add("out"); setTimeout(()=>{ el.remove(); s.classList.remove("carding"); done(had); },still?0:280); };
  const key=e=>{ if(e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); end(); } };
  const draw=()=>{ if(c.art&&pic) try{ pic.innerHTML=`<rect width="${W}" height="${H}" fill="#fff"/>`+c.art(still?3:t); }catch(x){ /* a picture never keeps a student out of the activity */ pic=null; el.classList.add("no-art"); el.querySelector(".tc-art").remove(); } bar.style.transform=`scaleX(${Math.min(1,t/time)})`; };
  const tick=n=>{ if(over) return; if(!el.isConnected){ over=true; document.removeEventListener("keydown",key,true); return; } t+=Math.min(.1,(n-last)/1000); last=n; if(!still||t>=time) draw(); if(t>=time) return end(); requestAnimationFrame(tick); };
  document.addEventListener("keydown",key,true); el.addEventListener("click",end); draw(); requestAnimationFrame(tick);
  s._skip=end; }

const shift=s=>{ const top=s.getBoundingClientRect().top, bar=document.querySelector(".topbar"), h=bar?bar.offsetHeight:0; if(top<h) scrollBy({top:top-h-12,behavior:"instant"}); };
function set(s,open,o={}){ const b=s.querySelector(":scope>.lab-h>.fold-b"), name=title(s).textContent.trim(), line=s.querySelector(":scope>.lab-h>.fold-p");
  if(s._skip){ if(!o.now) return s._skip(); s._skip(); }
  if(open===!s.classList.contains("folded")) return;
  label(b,open,name);
  if(!open){ s.classList.add("folded"); if(line) line.hidden=false; shift(s); return; }
  const show=()=>{ s._skip=null; s.classList.remove("folded"); if(line) line.hidden=!!ownPurpose(s); dispatchEvent(new Event("resize")); };
  /* an activity without a card or a purpose opens right away */ if(o.now||seen(s)||!(CARDS[slug+"#"+s.id]||purpose(s))) return show(); see(s); play(s,had=>{ show(); if(had) b.focus({preventScroll:true}); }); }

/* one wording: a purpose box in the activity says the same thing as its card */
function same(s){ const c=CARDS[slug+"#"+s.id], own=ownPurpose(s); if(!own) return; if(c&&c.p&&!/Vocabulary/.test(own.textContent)) own.innerHTML="<b>Objective:</b> "+c.p;
  /* a box that also lists vocabulary keeps the list */ else own.innerHTML=own.innerHTML.replace(/<b>\s*(?:Purpose|Objective):\s*<\/b>\s*([\s\S]*?)(?=<br|<b>|<\/?div|$)/,(m,t)=>"<b>Objective:</b> "+(c&&c.p||t)); }

function lab(s){ if(s.classList.contains("fold")||s.classList.contains("in-text")) return; const h=s.querySelector(":scope>.lab-h"); if(!h||!h.querySelector("h3")||h.querySelector(".tag.t-ref")) return;
  const br=s.previousElementSibling; if(br&&br.matches("p.bridge")) h.after(br);
  same(s);
  const name=title(s).textContent.trim(), b=button("Open","Open "+name); b.insertAdjacentHTML("beforeend",CHEV); label(b,false,name); h.append(b);
  const p=purpose(s); if(p){ const e=document.createElement("p"); e.className="fold-p"; e.innerHTML=p; h.append(e); }
  const foot=document.createElement("div"), c=button("Close","Close "+name); foot.className="fold-end"; foot.append(c); s.append(foot);
  c.addEventListener("click",()=>{ set(s,false); b.focus({preventScroll:true}); });
  h.addEventListener("click",e=>{ if(e.target.closest("a,input,select,button:not(.fold-b)")) return; set(s,s.classList.contains("folded")); });
  if(h.querySelector(".tag.t-anim")){ s.classList.add("fold"); label(b,true,name); see(s); const l=h.querySelector(".fold-p"); if(l) l.hidden=!!ownPurpose(s); } else s.classList.add("fold","folded"); }

/* the Learning Check: its title is the switch, and the completion card goes with it */
let LC=null;
function check(){ const h=document.querySelector(".part.lc"), box=[...document.querySelectorAll("main>.note.lc")]; if(!h||!box.length||h.classList.contains("lc-fold")) return;
  const h2=h.querySelector("h2"), b=button("Open","Open Learning Check"); b.insertAdjacentHTML("beforeend",CHEV); h2.append(b); h.classList.add("lc-fold");
  const put=open=>{ box.forEach(x=>x.classList.toggle("lc-folded",!open)); label(b,open,"Learning Check"); LC.shut=!open; if(open) dispatchEvent(new Event("resize")); };
  LC={h,box,put,shut:true}; h.addEventListener("click",()=>put(LC.shut)); put(false); }

/* open whatever holds this element */
function open(e){ if(!e) return; if(LC&&LC.shut&&(LC.h.contains(e)||LC.box.some(x=>x.contains(e)))) LC.put(true); const s=e.closest(".fold.folded"); if(s) set(s,true,{now:e!==s}); }
const to=h=>{ let id=String(h||"").replace(/^#/,""); try{ id=decodeURIComponent(id); }catch(x){} return id?document.getElementById(id):null; };

function start(){ document.querySelectorAll("main section.lab").forEach(s=>{ if(!s.closest(".note.lc")) lab(s); }); check();
  const here=()=>{ const e=to(location.hash); if(e&&(e.closest(".fold,.note.lc,.in-text")||e.matches(".part.lc"))){ open(e); e.scrollIntoView({block:"start"}); return true; } };
  /* pictures above it can still grow while the page loads, so go there once more unless the student has scrolled */
  if(here()){ let mine=false; ["wheel","touchstart","pointerdown","keydown"].forEach(k=>addEventListener(k,()=>mine=true,{once:true,passive:true})); setTimeout(()=>{ if(!mine) here(); },450); } addEventListener("hashchange",here);
  document.addEventListener("click",e=>{ const a=e.target.closest&&e.target.closest("a[href]"); if(!a) return; if(a.dataset.slug===slug&&a.dataset.id) return open(to(a.dataset.id)); const m=a.getAttribute("href").match(/^(?:([\w-]+)\.html)?(?:\?[^#]*)?#(.+)$/); if(m&&(!m[1]||m[1]===slug)) open(to(m[2])); },true);
  if(FIND) open(to(FIND)); }
/* the search box clears its note when the page starts, so read it now */
let FIND=null; try{ const f=JSON.parse(sessionStorage.getItem("as:find")||"null"); if(f&&f.slug===slug) FIND=f.id; }catch(x){}
A.FOLD={open,close:s=>set(s,false),set};
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",()=>setTimeout(start,0)); else setTimeout(start,0);
/* purposes that the page adds after it loads */
addEventListener("load",()=>setTimeout(()=>document.querySelectorAll(".fold").forEach(s=>{ same(s); const h=s.querySelector(".lab-h"), line=h.querySelector(".fold-p"); if(line){ if(!s.classList.contains("folded")) line.hidden=!!ownPurpose(s); return; } const p=purpose(s); if(p){ const e=document.createElement("p"); e.className="fold-p"; e.innerHTML=p; h.append(e); } }),60));
})();
