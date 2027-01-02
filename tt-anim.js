/* tt-anim.js: the player for the animations on the lesson pages.
   A page has an empty place for each animation, and loads this file and then one file for each animation:
     <div class="tt-anim" data-anim="tkw"></div>
     <script src="tt-anim.js"></script><script src="tt-anim-tkw.js"></script>
   An animation starts paused on a still picture. It is drawn again for a narrow place, so its words stay at least 12 px tall.
   TTA.add(id, {still, make}) adds an animation. make(tools) calls tools.XTR.DMOVIE(id, {w, h, length, stages, label, say, draw}). */
(()=>{ "use strict";
if(window.TTA) return;
/* MVAL: a value (a number with its unit, or a calculation) is in the slanted math font, with the same finder as the pages. Counts, years, step numbers, names and formulas stay in the font of the words */
const MVAL=(()=>{ const SUP="\uE002", SUB="\uE001", U="(?:°C|mmHg|torr|atm|kPa|Pa|MeV|eV|kcal|cal|kJ|J|mmol|mol|kg|mg|μg|g|mL|L|km|cm|mm|nm|μm|μs|pm|ms|ns|min|amu|ppm|M|m|s|h|y|K|V|N|C|u|Hz|W|bar)(?![A-Za-z])";
 const sp="[ \\u00a0\\u2009]", sym=`(?:(?:°C|°F|°K|ft|in\\.|lb|oz)(?![A-Za-z])|${U.replace("(?![A-Za-z])","(?![A-Za-z’'])")})`, unit=`${sym}${SUP}*[²³]?(?:[·/]${sym}${SUP}*[²³]?)*`;
 const num="(?:^\\.\\d+|(?:\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.\\d+)?)", ten=`10(?:${SUP}[−+\\d${SUP}]*|[⁻⁰¹²³⁴-⁹]+)`;
 const re=new RegExp(`(?<![\\d.,A-Za-z₀-₉#${SUB}]|[A-Za-z]-)([−+]${sp}?(?=\\d))?(?:${num}${sp}?×${sp}?${ten}|${ten}|${num}…?)(?:\\.(?=${sp}${unit}))?(%|${sp}?${unit})?(?![\\d${SUB}])`,"g");
 const word="(?:kilo|centi|milli|micro|nano|deci|mega)?(?:meters?|metres?|grams?|liters?|joules?|moles?|pascals?|seconds?)|kelvins?|degrees?|celsius|feet|foot|inch(?:es)?|ounces?|pounds?|tons?|gallons?|miles?|calories|minutes?|hours?|years?|percent|yards?|days?|atmospheres?|torr";
 const isWord=new RegExp(`^(?:${sp}|-)(?:${word})(?![a-z])`,"i");
 const link=/^(?:and|or|to|is|are|was|were|by|has|have|had|rounds?|stays?|gives?|in|with|than|as|since|because|means?|equals?|becomes?|instead|from|at|on|but|for|when|so|then|which|that|goes|marks?|lines?|comes?|must|would|could|can|cannot|will|does|do|has|itself|too|inside|under|above|below|before|after|beside|through|has|it|we|you|the|an?|if|while|though|even|also|not|only|times|here|there|now|up|down|makes?|tells?|keeps?|moves?|shows?|needs?|counts?|×|→|=)(?![a-z])/i;
 const name=/(?:figures?|steps?|parts?|questions?|examples?|ex\.?|groups?|periods?|levels?|trials?|units?|sections?|rows?|tables?|students?|pages?|labs?|labels?|problems?|samples?|lessons?|version|choice|streak|correct|no\.|january|february|march|april|may|june|july|august|september|october|november|december|STS)[ \u00a0]$/i;
 const val=(s,x)=>{ const t=x[0], a=x.index, after=s.slice(a+t.length), before=s.slice(0,a);
  if(x[2]||isWord.test(after)) return true;
  if(/[.,%…]\d?|[−+]|×|[⁻⁰¹²³⁴-⁹]/.test(t)||t.includes(SUP)) return true;
  if(name.test(before)||/^[A-Za-z’']/.test(after)||/^-[A-Za-z]/.test(after)||/^:\d/.test(after)||/\d:$/.test(before)) return false;
  if(/^(1[5-9]|20)\d\d$/.test(t)) return false;
  if(/\($/.test(before)&&/^\)/.test(after)) return false;
  if(!before.trim()&&/^[.)] /.test(after)) return false;
  const n=/^[ \u00a0\u2009]([A-Za-z][A-Za-z’-]*)/.exec(after); return !n||link.test(n[1]); };
 /* the values in a string, as [start, end]. Values joined by ×, ÷, +, −, = or / are one calculation */
 const find=s=>{ const H=[]; let x; re.lastIndex=0; while(x=re.exec(s)){ if(!x[0]){ re.lastIndex++; continue; } const l=H[H.length-1], gap=l?s.slice(l[1],x.index):"", join=l&&/^[ \u00a0\u2009)]*[×÷+−=\/][ \u00a0\u2009(]*$/.test(gap);
   if(!join&&!(val(s,x)||/^\/[(\d]/.test(s.slice(x.index+x[0].length)))) continue; const z=x.index+x[0].length; if(join) l[1]=z; else H.push([x.index,z]); }
  H.forEach(h=>{ const t=s.slice(h[0],h[1]), o=(t.match(/\(/g)||[]).length-(t.match(/\)/g)||[]).length; if(o===1&&s[h[1]]===")") h[1]++; }); return H; };
 const FF="var(--f-math,LippOps,Cambria,Caladea,'STIX Two Text','Times New Roman',serif)", S="⁰¹²³⁴⁵⁶⁷⁸⁹", up=z=>[...z].map(c=>c==="⁻"?"−":c==="⁺"?"+":S.indexOf(c)).join(""), R=/[⁰¹²³⁴-⁹⁻⁺]+/g;
 const WD=/^[ \u00a0-](?:kilo|centi|milli|micro|nano)?(?:meter|gram|liter|joule|mole|kelvin|degree|minute|second|hour|year|percent|pound|mile|calorie|atmosphere|day)s?\b/;
 /* a whole number by itself is a count, unless it is 10, 100 or 1,000 in words such as "multiply by 10". A charge such as 2+, an amount of an element such as 2 K or 2 N₂, and an orbital such as 4s are symbols */
 const ok=(p,a,z)=>{ const v=p.slice(a,z), nx=p.slice(z); return !/^[+−] \d+$/.test(v)&&!/^[+−₀-₉⁰¹²³⁴-⁹⁺⁻]/.test(nx)&&!/^\d ?[CNKVWuMhymJFIBPS]$/.test(v)&&!/^\d[spdfh][²³]?$/.test(v)&&(!/^\d[\d,]*$/.test(v)||/^10*$/.test(v.replace(/,/g,""))&&v!=="1"&&/\b(?:by|times|each|means|number) $/.test(p.slice(0,a))||WD.test(nx)); };
 const ALL=/^[\d.,×÷=−+⁰¹²³⁴-⁹⁻ \u00a0()]+(?:k?m|cm|nm|k?g|m?L|k?J|°C|K|V|u|%|g\/cm³|g\/mL)?$/;
 const US=/(\d[⁰¹²³⁴-⁹]*)[ \u00a0]?(?:k?m|cm|mm|nm|pm|[µμ]m|k?g|mg|m?L|k?J|V|u|%)[²³]?(?![A-Za-z₀-₉])/g;
 const CALC=t=>/\d.* ?[×÷=−+]/.test(t)&&ALL.test(t.replace(US,"$1"));
 /* the words are read without their tags, so that a value with one colored digit is still one value. A tag that moves or resizes text ends a value */
 const UN=/^[ \u00a0]?(?:k?m|cm|mm|nm|pm|[µμ][mgL]|k?g|mg|m?L|k?J|kPa|atm|°C|K|V|u|s|min|mol|Hz|%)(?:[²³])?(?![A-Za-z\d₀-₉])/;
 const go=(s,w)=>{ s=String(s); const P=s.split(/(<[^>]*>)/), seg=[]; let T="", small=0, st=[];
  P.forEach((p,i)=>{ if(!p) return; if(p[0]==="<"){ const end=p[1]==="/", one=/\/>$/.test(p); if(end) small=st.pop()||0; else if(!one){ st.push(small); if(/dy=|font-size|font-family|<su[bp]/.test(p)) small=1; } if(/dy=|font-size|<br|<\/?su[bp]|<\/?p|x=/.test(p)) T+="\uE004"; return; } seg.push([i,T.length,small]); T+=small?"\uE004".repeat(p.length):p; });
  if(!/\d/.test(T)) return s; const c=CALC(T), F=(c?[[0,T.length]]:find(T).filter(([a,z])=>ok(T,a,z))).map(([a,z])=>{ const m=/\d[⁰¹²³⁴-⁹]*$/.test(T.slice(a,z))&&T.slice(z).match(UN); return [a,m?z+m[0].length:z]; });
  seg.forEach(([i,at,sm])=>{ if(sm) return; const p=P[i]; let o="", k=0; F.forEach(([a,z])=>{ const x=Math.max(a-at,k), y=Math.min(z-at,p.length); if(y<=x) return; o+=p.slice(k,x)+w(p.slice(x,y)); k=y; }); P[i]=o+p.slice(k); }); return P.join(""); };
 const SP=z=>[...z].map(c=>c==="−"||c==="-"?"⁻":S[c]).join(""), html=s=>go(String(s).replace(/<sup>([−-]?\d+)<\/sup>(?![A-Z<])/g,(m,z)=>SP(z)),v=>`<span style="font-family:${FF};font-style:italic;font-size:1.09em;line-height:1;white-space:nowrap">${v.replace(R,z=>`<sup style="font-size:.72em;line-height:0">${up(z)}</sup>`)}</span>`);
 const svg=(s,fs)=>go(s,v=>`<tspan style="font-family:${FF};font-style:italic" font-size="${(fs*1.09).toFixed(1)}">${v.replace(R,(z,i)=>`<tspan dy="${(-fs*.38).toFixed(1)}" font-size="${(fs*.78).toFixed(1)}">${up(z)}</tspan><tspan dy="${(fs*.38).toFixed(1)}">\u200b</tspan>`)}</tspan>`);
 /* a label in a picture. A label that is only a number, such as the number at a mark of a scale, stays in Inter */
 const KEEP=new Map(), label=(t,fs)=>{ t=String(t); if(!/\d/.test(t)) return t; const k=fs+"|"+t; let r=KEEP.get(k); if(r===undefined){ r=/^[−+]?[\d.,]+$/.test(t.replace(/<[^>]*>/g,""))||/[₀-₉]|→/.test(t)?t:svg(t,+fs); if(KEEP.size>5000) KEEP.clear(); KEEP.set(k,r); } return r; };
 return {FF,find,html,svg,label}; })();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,u)=>a+(b-a)*u, smooth=u=>{ u=clamp(u,0,1); return u*u*(3-2*u); }, f1=v=>(+v).toFixed(1), n2=v=>(+v).toFixed(2), INK="#1b2328";
const QT=(x,y,s,o={})=>`<text x="${x}" y="${y}" font-family="Inter,Arial,sans-serif" font-size="${o.fs||14}" font-weight="${o.w||700}" text-anchor="${o.a||"middle"}" fill="${o.c||INK}">${o.in?s:MVAL.label(s,o.fs||14)}</text>`;
const FADE=(op,q)=>op<=.01?"":`<g opacity="${Math.min(1,op).toFixed(2)}">${q}</g>`;
const brace=(x1,y1,x2,y2,o={})=>{ const L=Math.hypot(x2-x1,y2-y1), a=Math.atan2(y2-y1,x2-x1)*180/Math.PI, h=(o.d||14)/2, c=o.c||"#c40000", w=o.w||2.5; return `<path transform="translate(${x1.toFixed(1)} ${y1.toFixed(1)}) rotate(${a.toFixed(2)})" d="M0 0Q0 ${-h} ${h} ${-h}L${L/2-h} ${-h}Q${L/2} ${-h} ${L/2} ${-2*h}Q${L/2} ${-h} ${L/2+h} ${-h}L${L-h} ${-h}Q${L} ${-h} ${L} 0" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`; };
/* molecules: the shape of each one comes with the animation that uses it */
const SHAPE={}, GLYPH={}, letter=(el,x,y,fs)=>GLYPH[el]?`<g transform="translate(${n2(x)} ${n2(y)}) scale(${(fs/100).toFixed(4)})" fill="#fff" stroke="${INK}" stroke-width="20" stroke-linejoin="round" paint-order="stroke">${GLYPH[el]}</g>`:"";
const PART={svg:(f,x=0,y=0,o={})=>{ const m=SHAPE[f], s=o.s||1, a=(o.a||0)*Math.PI/180, c=Math.cos(a), n=Math.sin(a), g=s<=1?s:Math.sqrt(s), bond=Math.max(1.3,2.4*g), out=Math.max(.8,1.5*g), P=(u,v)=>[x+(u*c-v*n)*s,y+(u*n+v*c)*s]; if(!m) return "";
 return m.l.map(([p,q,r,t])=>{ const A=P(p,q), B=P(r,t); return `<line x1="${n2(A[0])}" y1="${n2(A[1])}" x2="${n2(B[0])}" y2="${n2(B[1])}" stroke="${INK}" stroke-width="${n2(bond)}"/>`; }).join("")+m.a.map(([el,p,q,r,col])=>{ const A=P(p,q), fs=r*s*(el.length>1?.92:1.1); return `<g><circle cx="${n2(A[0])}" cy="${n2(A[1])}" r="${n2(r*s)}" fill="${col}" stroke="${INK}" stroke-width="${n2(out)}"/>${s>=.6?letter(el,A[0],A[1]+fs*.364,fs):""}</g>`; }).join(""); }};
/* every caption stays long enough to read: 0.8 seconds and 1 more second for every 3 words. The motion slows down near the end of a part when its caption needs more time */
const need=x=>x.replace(/<[^>]*>/g," ").split(" ").filter(w=>/[0-9A-Za-zÀ-ÿΑ-ω]/.test(w)).length/3+.8;
const pace=(L,t,len)=>{ let i=0; L.forEach((q,j)=>{ if(t>=q[0]-1e-6) i=j; }); const a=L[i][0], b=i+1<L.length?L[i+1][0]:len, d=b-a, n=Math.min(need(L[i][1]),2*d+1); if(!(d>0)||n<=d) return 1; const r=Math.max(.72,d/n), left=n-d/r; if(left<=0) return r; const w=Math.min(d*.8,3.6), u=(t-(b-w))/w; if(u<=0) return r; const s=Math.sin(Math.PI*Math.min(1,u)); return 1/(1/r+2*left/w*s*s); };
const CSS=`.tt-anim{display:block;max-width:820px;margin:18px auto;border:1.5px solid #c9d3da;border-radius:12px;background:#fff;padding:12px;box-sizing:border-box;color:${INK};font-family:Inter,Arial,sans-serif}
.tt-anim *{box-sizing:border-box}.tt-anim .tta-t{font-weight:800;font-size:18px;margin:0 0 8px}.tt-anim .tta-v{display:block;width:100%;height:auto;margin:0 auto;cursor:pointer}.tt-anim.tta-ph .tta-v{max-width:460px}
.tt-anim .tta-c{font-size:17px;line-height:1.45;margin:8px 0;display:grid}.tt-anim .tta-c>*{grid-area:1/1;margin:0;visibility:hidden}.tt-anim .tta-c>.on{visibility:visible}
.tt-anim .tta-b{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.tt-anim button{font:700 16px Inter,Arial,sans-serif;min-height:44px;padding:8px 14px;border-radius:9px;border:1.5px solid #0b4c5b;background:#fff;color:${INK};cursor:pointer;margin:0}.tt-anim button.tta-p{background:#0E5F72;border-color:#0E5F72;color:#fff;min-width:92px}.tt-anim button:focus-visible,.tt-anim input:focus-visible{outline:3px solid #F2B705;outline-offset:2px}
.tt-anim button:disabled{opacity:.45;cursor:default}.tt-anim input[type=range]{flex:1 1 140px;min-width:110px;height:44px;margin:0;accent-color:#0E5F72;cursor:pointer}.tt-anim.tta-ph{padding:8px}.tt-anim.tta-ph input[type=range]{flex-basis:100%}@media print{.tt-anim .tta-b{display:none}}`;
/* A new frame changes only what is different from the frame before it, since drawing everything again is slow on a small computer. Each element is compared by its code. Text is never changed from the inside: it is replaced */
const FRAME=(()=>{ const WHOLE=/^(?:text|style|title|foreignObject)$/, TAG=/<(\/?)([A-Za-z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g, AT=/([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
 const read=s=>{ const root={kids:[],whole:false}, st=[root]; let at=0, x; TAG.lastIndex=0;
  while(x=TAG.exec(s)){ const up=st[st.length-1]; if(x.index>at&&s.slice(at,x.index).trim()) up.whole=true; at=TAG.lastIndex;
   if(x[1]){ if(st.length<2||up.tag!==x[2]) return null; up.src=s.slice(up.i,at); st.pop(); }
   else { const n={tag:x[2],i:x.index,open:x[3],kids:[],whole:WHOLE.test(x[2]),src:"",el:null}; up.kids.push(n); if(x[4]) n.src=x[0]; else st.push(n); } }
  return st.length===1&&!root.whole&&!s.slice(at).trim()?root:null; };
 const link=(n,el)=>{ n.el=el; if(n.whole) return true; const c=el.children; return c.length===n.kids.length&&n.kids.every((k,i)=>link(k,c[i])); };
 const attrs=s=>{ const m=new Map(); let x; AT.lastIndex=0; while(x=AT.exec(s)) m.set(x[1],x[2]??x[3]); return m; };
 const add=(n,box,before)=>{ const t=document.createElementNS("http://www.w3.org/2000/svg","svg"); t.innerHTML=n.src; const el=t.firstElementChild; if(!link(n,el)) throw 0; box.insertBefore(el,before); };
 const same=(a,b,box)=>{ if(a.src===b.src){ b.el=a.el; b.kids=a.kids; b.whole=a.whole; return; }
  const swap=()=>{ add(b,box,a.el); a.el.remove(); }; if(a.tag!==b.tag||/&|:href/.test(a.open+b.open)) return swap();
  if(a.whole||b.whole){ if(a.src.slice(a.src.indexOf(a.open)+a.open.length)!==b.src.slice(b.src.indexOf(b.open)+b.open.length)) return swap(); }
  b.el=a.el; if(a.open!==b.open){ const p=attrs(a.open), q=attrs(b.open); q.forEach((v,k)=>{ if(p.get(k)!==v) b.el.setAttribute(k,v); }); p.forEach((v,k)=>{ if(!q.has(k)) b.el.removeAttribute(k); }); }
  if(!a.whole&&!b.whole) list(a.kids,b.kids,b.el); };
 const list=(A,B,box)=>{ let i=0, m=A.length, n=B.length; while(i<m&&i<n&&A[i].src===B[i].src){ same(A[i],B[i],box); i++; } while(m>i&&n>i&&A[m-1].src===B[n-1].src){ m--; n--; same(A[m],B[n],box); }
  const end=m<A.length?A[m].el:null; let j=i; for(;i<n;i++){ while(j<m&&A[j].tag!==B[i].tag&&m-j>n-i){ A[j].el.remove(); j++; } if(j<m&&(A[j].tag===B[i].tag||n-i<=m-j)) same(A[j],B[i],box), j++; else add(B[i],box,j<m?A[j].el:end); } for(;j<m;j++) A[j].el.remove(); };
 return (svg,s,was)=>{ const now=read(s); if(now&&was) try{ if(svg.childElementCount!==was.kids.length) throw 0; list(was.kids,now.kids,svg); return now; }catch(e){} svg.innerHTML=s; return now&&link({...now},svg)?now:null; }; })();
const LIST={}, RUN=[]; let last=0, on=false;
/* A computer that can't draw 60 frames a second gets a steady 30. late = the usual time from a frame that was drawn to the next chance to draw, in ms */
let late=16, half=false, seen=0, drew=false;
const loop=now=>{ const gap=now-seen; seen=now; if(drew&&gap<400){ late+=(gap-late)*.08; if(late>25) half=true; else if(late<19) half=false; } drew=!half||now-last>=29; if(!drew) return requestAnimationFrame(loop);
 const dt=Math.min(.05,(now-last)/1000||0); last=now; let any=false; RUN.forEach(r=>{ if(r.play){ any=true; if(r.seen) try{ r.tick(dt); }catch(e){ r.play=false; console.error(r.id,e); } } }); if(any) requestAnimationFrame(loop); else on=false; }, wake=()=>{ if(!on){ on=true; drew=false; last=seen=performance.now(); requestAnimationFrame(loop); } };
const mount=host=>{ const id=host.dataset.anim, A=LIST[id]; if(!A||host._tta) return; host._tta=1; if(!document.getElementById("tta-css")){ const c=document.createElement("style"); c.id="tta-css"; c.textContent=CSS; document.head.append(c); }
 host.innerHTML=`${host.dataset.title?`<p class="tta-t"></p>`:""}<svg class="tta-v" role="img"></svg><div class="tta-c"></div><div class="tta-b"><button type="button" class="tta-p">Play</button><button type="button" class="tta-k" aria-label="Previous step">◀ Step</button><button type="button" class="tta-n" aria-label="Next step">Step ▶</button><input type="range" min="0" step="0.05" aria-label="Time in the animation"><button type="button" class="tta-s" aria-pressed="false">Slower</button><button type="button" class="tta-r">Start over</button></div>`; if(host.dataset.title) host.querySelector(".tta-t").textContent=host.dataset.title;
 const q=s=>host.querySelector(s), svg=q(".tta-v"), cap=q(".tta-c"), bp=q(".tta-p"), bar=q("input"), bs=q(".tta-s"); let o=null, ph=null, t=0, fresh=true, slow=false, hold=null, was=null;
 const r={id,play:false,seen:true,tick(dt){ t+=dt*pace(o.say,t,o.length)*(slow?.5:1); if(hold!=null&&t>=hold){ t=hold; hold=null; set(false); } if(t>=o.length){ t=o.length; set(false); } show(); }}; RUN.push(r);
 const show=()=>{ was=FRAME(svg,o.draw(t),was); bar.value=t; let i=0; o.say.forEach((s,j)=>{ if(t>=s[0]) i=j; }); [...cap.children].forEach((c,j)=>c.classList.toggle("on",i===j)); }, set=p=>{ r.play=p; bp.textContent=p?"Pause":"Play"; if(p) wake(); };
 const play=()=>{ if(r.play) return set(false); if(fresh||t>=o.length-.01) t=0; fresh=false; hold=null; set(true); };
 const build=()=>{ const w=host.clientWidth-16, p=w<700; if(p===ph||w<=0) return; ph=p; host.classList.toggle("tta-ph",p); A.make({XTR:{DMOVIE:(n,d)=>{ o=d; },VR:{}},PHONE:p,clamp,lerp,smooth,f1,QT,FADE,PART,MVAL,AS:{U3:{brace}}}); was=null; svg.setAttribute("viewBox",`0 0 ${o.w} ${o.h}`); svg.setAttribute("aria-label",o.label||""); cap.innerHTML=o.say.map(s=>`<p>${MVAL.html(s[1])+(/[\w)⁰-⁹³²¹]$/.test(s[1])?".":"")}</p>`).join(""); bar.max=o.length; if(fresh) t=A.still||0; show(); };
 const step=d=>{ const S=o.stages.map(s=>s[0]); fresh=false; set(false); if(d<0){ const b=S.filter(x=>x<t-1.2); t=b.length?b[b.length-1]:0; } else { const b=S.find(x=>x>t+.05); t=b==null?o.length:b; } /* a step plays until the next one starts */ const e=S.find(x=>x>t+.05); hold=e==null?null:e-.02; if(t<o.length) set(true); show(); };
 bp.onclick=play; svg.onclick=play; q(".tta-k").onclick=()=>step(-1); q(".tta-n").onclick=()=>step(1); q(".tta-r").onclick=()=>{ t=0; fresh=false; hold=null; set(true); show(); }; bs.onclick=()=>{ slow=!slow; bs.setAttribute("aria-pressed",slow); bs.style.background=slow?"#CDEAF3":""; }; bar.oninput=()=>{ fresh=false; hold=null; t=+bar.value; show(); };
 build(); if(!o){ host._tta=0; return; } new ResizeObserver(build).observe(host); new IntersectionObserver(e=>{ r.seen=e[e.length-1].isIntersecting; }).observe(host); host.ttaPlayer={get t(){ return t; },set t(v){ t=v; fresh=false; show(); },get o(){ return o; }}; };
const all=()=>document.querySelectorAll(".tt-anim[data-anim]").forEach(mount);
window.TTA={add(id,a){ Object.assign(SHAPE,a.shapes||{}); Object.assign(GLYPH,a.glyphs||{}); LIST[id]=a; all(); },mount:all};
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",all); else all();
})();
