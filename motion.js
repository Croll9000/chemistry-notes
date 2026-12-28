/* motion.js: AS.MOVE, the shared library of motions for labs, simulations and games.

   Each motion is made once and then drawn again and again:
     const f = AS.MOVE.flame({kind:"burner"});  svg.append(f.el);  f.draw({t, size:1, air:1});
   draw() changes the shapes that are already on the page and never rebuilds them, so it is quick on phones and Chromebooks
   and never interrupts a drag. There are no timers here. The lab's own loop calls draw() with
     t  = the time in seconds, which only goes up
     dt = the seconds since the last frame (motions that need it limit it themselves, so a hidden tab does no harm)

   liquid({vessel|clip, color, line})   draw({dt, level 0-1 | y, angle, push, hit}) liquid that ripples and sloshes, and stays level in a tilted vessel
                                        also: boil 0-1, stir 0-1, drop (the x of a drop that just landed), open -1 or 1 while it pours to the left or right,
                                        so the surface is level where it goes over the rim
   tipped({item, liquid, at, angle})    a vessel that tilts around the tip of its rim; returns transform, and lip and top for stream
   stream({color})                      draw({dt, from:[x,y] | lip, top, toY, flow 0-1, vx}) returns the hit, which goes to liquid
   flame({kind:"burner"|"candle",w,h})  draw({t, size 0-1, air 0-1})           base of the flame at 0,0
   drip({r, color})                     draw({dt, from:[x,y], toY, rate})      rate in drops a second; returns {n, x} for drops that landed
   bed({at,w,h})                        none                                 the shadow where a heap meets the wall of a bowl
   steam({w,h})                         draw({dt, rate 0-1})                   mist over hot water, bottom middle at 0,0
   into({vessel, liquid})               add({g,w,h,density,x,y}), draw({dt})   solids that fall into a vessel, splash, sink, stack or float
   ice({s})                             draw({melt 0-1})                     an ice cube that gets smaller and rounder as it melts; give it to into.add
   tint({liquid, color, cloudy})        draw({dt, add:[{x,y,q}], stir, settle, fade}) a color or a cloud that spreads through a liquid; q = share of the whole liquid
   crystal({s, color})                  draw({left 1-0})                    a crystal that dissolves or grows; give it to into.add
   pool({item, color, solid})           draw({dt, level 1-0, boil, dry 0-1}) a solution in an evaporating dish that boils away and leaves crystals
   ribbon({length})                     draw({dt, burn 0-1, lit, at:[x,y], angle, floor}) magnesium ribbon that burns with a white light, smoke and white ash
   strip({w, h, metal})                 draw({left 1-0, coat 0-1})          a strip of metal that is eaten away, or that another metal plates onto; for into.add
   fizz({vessel, liquid})               draw({dt, rate 0-1, at(u)})         gas bubbles that grow on a solid, let go, rise and pop; at(u) = a point on the solid
   swirl({r})                           draw({dt, speed 0-1})               a hand that swirls a flask: returns x, y and angle for the flask, and push and stir for its liquid
   filter({vessel, item, solid})        draw({dt, add, solid})              a mixture in filter paper: the liquid goes through and the solid stays; returns out, the flow at the stem
   hot({el})                            draw({dt, heat 0-1, at:[x,y], reach}) any metal drawing that glows as it heats: dull red, orange, yellow; returns the temperature in °C
   match({h})                           draw({dt, t, lit, at, angle})       a match that flares, burns down and blackens; with a wisp of smoke when it goes out
   grains({color})                      draw({dt, from:[x,y], rate, toY})  grains that slide off a scoop and land on a pile; returns n, how many landed
   dew({vessel, item})                  draw({dt, cold 0-1, from, to})     mist and drops that form on cold glass, join, and run down
   hotplate({el, item})                 draw({dt, heat 0-1})                the knob turns, the light comes on, and the plate slowly warms and cools
   rod({vessel, liquid, item})          draw({dt, speed 0-1})               a stirring rod that circles in the liquid; returns the speed, for liquid's stir
   powder({vessel, liquid, color})      draw({dt, from:[x,y], rate 0-1, vx}) powder that pours in and builds a pile
                                        both are always drawn inside: in front of the back glass, behind the front glass, rim and marks
   follow({plan})                       draw({dt, at})                      a particle view that keeps step with a lab view; at = how many steps of the plan the lab has reached
   overWater({el})                      draw({dt, rate 0-1})                gas that bubbles into a bottle over water and pushes the water out
   layers({vessel, liquid, color})      draw({dt, shake 0-1})               two liquids that don't mix: shaken into drops, then they separate again
   squeeze({el, item})                  draw({dt, press 0-1, shake 0-1})    a soft bag that gives when it is pressed
   waves({color, down})                 draw({dt, rate 0-1})                warm air that rises, or cold air that sinks
   halflife({n, before, after})         draw({dt, speed})                   atoms that decay one at a time, at random; speed = half-lives per second
   grow({vessel, liquid})                draw({dt, speed}), start(x, y)      needles that shoot out from a seed crystal and fill the solution
   recolor({from, to})                   draw({dt, heat, wet})              a solid that changes color grain by grain, such as a hydrate that dries
   crush({at, w, h, color})              draw({work 0-1})                   crystals in a mortar that break into pieces and then into powder
   paper({w, h, dry})                    draw({dt, under})                  litmus or other test paper that soaks up a liquid and changes color
   snip({el})                            draw(u)                            scissors that open and close
   char({paper, w, h, floor})            draw({dt, t, burn 0-1, lit})       a sheet of paper that burns from the bottom up and leaves ash
   rinse({item, side, color})            draw({dt, flow 0-1})               bits of a solid that water washes out of a tilted vessel; returns out
   gauge({el, max})                      draw({dt, value})                  the needle of a pressure gauge that swings and settles
   swell({item, scale})                  draw({dt, volume})                 a tied balloon that gets larger or smaller and drifts a little
   photon({wavelength, color, amp})     draw({t, from:[x,y], to:[x,y], s})     s = how far the front has gone, in picture units
   Every motion starts at a point of the drawing (lipL, lipR, drip, flame, steam, bubbles, mouth), never at a typed number.
   motion-fit.js measures each motion in each piece of glassware on fit-check.html.
   The colors are the ones in the style guide. */
(function(){
"use strict";
const A=window.AS=window.AS||{}, M=A.MOVE={}, NS="http://www.w3.org/2000/svg", TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,u)=>a+(b-a)*u, smooth=u=>{ u=clamp(u,0,1); return u*u*(3-2*u); }, f1=v=>v.toFixed(1);
const make=(tag,at,parent)=>{ const e=document.createElementNS(NS,tag); for(const k in at) e.setAttribute(k,at[k]); if(parent) parent.append(e); return e; };
/* smooth, never-repeating wobble between -1 and 1 */
const hash=i=>{ const q=Math.sin(i*127.1+11.7)*43758.5453; return (q-Math.floor(q))*2-1; }, noise=x=>{ const i=Math.floor(x), u=x-i; return lerp(hash(i),hash(i+1),u*u*(3-2*u)); };
/* the same, but its speed never jumps either. noise() stops for a moment at every whole number, which looks like a stutter in a flame */
const flow1=x=>{ const i=Math.floor(x), u=x-i, a=hash(i)*u, b=hash(i+1)*(u-1); return lerp(a,b,u*u*u*(u*(u*6-15)+10))*2.4; };
let ids=0; const uid=()=>"mv"+(++ids);
/* a smooth line through points that are evenly spaced or not */
const curve=P=>{ let d="M"+f1(P[0][0])+" "+f1(P[0][1]); for(let i=1;i<P.length-1;i++) d+="Q"+f1(P[i][0])+" "+f1(P[i][1])+" "+f1((P[i][0]+P[i+1][0])/2)+" "+f1((P[i][1]+P[i+1][1])/2); const z=P[P.length-1]; return d+"L"+f1(z[0])+" "+f1(z[1]); };
const gradient=(defs,id,dir,stops,units)=>{ const g=make("linearGradient",{id,...dir,...(units?{gradientUnits:"userSpaceOnUse"}:{})},defs); stops.forEach(([o,c,a])=>make("stop",{offset:o,"stop-color":c,"stop-opacity":a==null?1:a},g)); return g; };
/* colors: mix(a, b, 0 to 1), and tones of one color: [left, middle, right] of a liquid, and its line */
const mix=(a,b,u)=>"#"+[1,3,5].map(i=>Math.round(lerp(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),u)).toString(16).padStart(2,"0")).join(""), deep=c=>mix(c,"#102030",.34);
/* a polygon with round corners */
const soft=(P,R)=>P.map((p,i)=>{ const a=P[(i+P.length-1)%P.length], b=P[(i+1)%P.length], la=Math.hypot(a[0]-p[0],a[1]-p[1])||1, lb=Math.hypot(b[0]-p[0],b[1]-p[1])||1, ra=Math.min(R,la/2)/la, rb=Math.min(R,lb/2)/lb, f=v=>v.toFixed(2); return `${i?"L":"M"}${f(p[0]+(a[0]-p[0])*ra)} ${f(p[1]+(a[1]-p[1])*ra)}Q${f(p[0])} ${f(p[1])} ${f(p[0]+(b[0]-p[0])*rb)} ${f(p[1]+(b[1]-p[1])*rb)}`; }).join("")+"Z";
M.clamp=clamp; M.mix=mix; M.smooth=smooth; M.make=make;

/* ---------------- liquid ----------------
   The surface is a row of columns of water. Each frame the water flows from tall columns to short ones, so waves cross the vessel,
   bounce off the walls and die away, and the total amount never changes. A pour pushes the surface down where it lands, and
   moving the vessel sideways (push) piles the water up on one side.
   vessel: a group that holds an AS.LABEQ drawing. Its water is replaced, and its glass, marks and highlights stay in front.
   front:  the group with the front layer, when the vessel is drawn in two layers and vessel is the back layer.
   clip:   or a path string for the inside of any other container. */
const N=36;
M.liquid=function(o={}){
  let host, shape;
  if(o.front) o.front.querySelectorAll("g[opacity]").forEach(e=>{ if(e.querySelector("g[clip-path]")) e.remove(); }); /* a front layer comes with its own still copy of the liquid */
  if(o.vessel){ host=o.vessel.querySelector("g[clip-path]"); const id=host.getAttribute("clip-path").match(/#([^)"']+)/)[1]; shape=o.vessel.querySelector("#"+CSS.escape(id)+" > *"); while(host.firstChild) host.firstChild.remove(); }
  else { const g=make("g",{}), id=uid(), c=make("clipPath",{id},make("defs",{},g)); shape=make("path",{d:o.clip},c); host=make("g",{"clip-path":`url(#${id})`},g); host._outer=g; }
  const el=host._outer||host, col=o.color||["#b3daf3","#cbe6f8","#aed6f1"], C=Array.isArray(col)?col:[col,col,col], line=o.line||"#3f8fd0";
  const defs=make("defs",{},host), gid=uid(), el2=make("g",{},host); gradient(defs,gid,{x1:0,x2:1,y1:0,y2:0},[[0,C[0]],[.42,C[1]],[1,C[2]]]);
  const back=make("path",{fill:C[2],opacity:.9},el2), body=make("path",{fill:`url(#${gid})`},el2), under=make("path",{fill:"none",stroke:"#fff","stroke-width":2.6,opacity:.45},el2);
  const air=Array.from({length:o.bubbles==null?14:o.bubbles},()=>({e:make("circle",{fill:"#fff","fill-opacity":.55,stroke:line,"stroke-width":.9,r:0},el2),on:0}));
  const top=make("path",{fill:"none",stroke:line,"stroke-width":1.8,"stroke-linecap":"round"},el2);
  const drops=Array.from({length:o.drops==null?10:o.drops},()=>({e:make("circle",{fill:C[0],stroke:line,"stroke-width":1,r:0},el2),on:0}));
  /* the inside of the vessel as a list of points. level is the fraction of the inside that is full, so the same water keeps the
     same volume when the vessel is tilted. angle is the tilt in degrees; the drawing itself is turned by the lab. */
  let poly=null, R=null, turn=null, box=null; const area={k:""};
  const measure=()=>{ const n=120, L=shape.getTotalLength&&shape.getTotalLength(); if(!L) return false; poly=Array.from({length:n},(_,i)=>{ const p=shape.getPointAtLength(i/n*L); return [p.x,p.y]; }); return true; };
  const rotate=a=>{ if(a===turn) return; turn=a; const c=Math.cos(a*Math.PI/180), q=Math.sin(a*Math.PI/180); R=poly.map(([x,y])=>[x*c-y*q,x*q+y*c]); const ys=R.map(p=>p[1]), xs=R.map(p=>p[0]); box={y0:Math.min(...ys),y1:Math.max(...ys),x0:Math.min(...xs)-8,x1:Math.max(...xs)+8}; area.k=""; el2.setAttribute("transform",a?`rotate(${-a})`:""); };
  const below=y=>{ let s=0, p=R[R.length-1]; const cut=(a,b)=>[a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]),y], out=[]; for(const c of R){ if((p[1]>=y)!==(c[1]>=y)) out.push(cut(p,c)); if(c[1]>=y) out.push(c); p=c; } for(let i=0;i<out.length;i++){ const m=out[i], z=out[(i+1)%out.length]; s+=m[0]*z[1]-z[0]*m[1]; } return Math.abs(s/2); };
  const surface=lv=>{ const k=lv.toFixed(4); if(area.k===k) return area.y; const all=below(box.y0-1); let a=box.y0, b=box.y1; for(let i=0;i<16;i++){ const m=(a+b)/2; below(m)>lv*all?a=m:b=m; } area.k=k; return area.y=(a+b)/2; };
  const wallAt=y=>{ let lo=1e9, hi=-1e9, p=R[R.length-1]; y=clamp(y,box.y0+.5,box.y1-.5); for(const c of R){ if((p[1]>=y)!==(c[1]>=y)){ const x=p[0]+(c[0]-p[0])*(y-p[1])/(c[1]-p[1]); lo=Math.min(lo,x); hi=Math.max(hi,x); } p=c; } return [lo,hi]; };
  const h=new Float64Array(N), v=new Float64Array(N+1), lap=new Float64Array(N+1); let t=0, seed=7, lastY=null, owed=0;
  const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  /* the tilt at which the liquid just reaches the lip (a point in the vessel's own units), for a pour to the left or right */
  const tiltFor=(lv,lip)=>{ if(!poly&&!measure()) return 0; const keep=turn, dir=lip[0]<(Math.min(...poly.map(p=>p[0]))+Math.max(...poly.map(p=>p[0])))/2?-1:1; let a=0, b=130; for(let i=0;i<9;i++){ const m=(a+b)/2, q=dir*m*Math.PI/180; rotate(dir*m); surface(lv)>lip[0]*Math.sin(q)+lip[1]*Math.cos(q)?a=m:b=m; } rotate(keep||0); return dir*(a+b)/2; };
  /* the veil: a thin layer of the same water, drawn again in front of anything that is inside the vessel, so that it looks under water */
  let veil=null, veilA, veilB; const front=()=>{ if(!veil){ veil=make("g",{}); host.after(veil); const q=make("g",{},veil); if(host.getAttribute("clip-path")) veil.setAttribute("clip-path",host.getAttribute("clip-path")); veilA=make("path",{fill:C[0],opacity:.34},q); veilB=make("path",{fill:"none",stroke:line,"stroke-width":1.6,opacity:.75},q); veil._q=q; } return veil; };
  /* something went in at x: k is how hard it hit, 0 to 1 */
  const splash=(x,k)=>{ if(!R||!box) return; const y=api.y, [l,r]=wallAt(y), w=r-l; poke((x-l)/w,-17*k*clamp(w/110,.45,1.2),2.2);
    for(let i=0;i<Math.round(9*k);i++){ const p=drops.find(q=>!q.on); if(p) Object.assign(p,{on:1,x:clamp(x+(rnd()-.5)*12,l+3,r-3),y:y-3,vx:(rnd()-.5)*150*clamp(w/110,.3,1),vy:-(80+rnd()*170*k),r:1.1+rnd()*1.5}); }
    for(let i=0;i<Math.round(8*k);i++){ const b=air.find(q=>!q.on); if(b) Object.assign(b,{on:1,x:x+(rnd()-.5)*12,y:y+4,vx:(rnd()-.5)*50,vy:Math.min(170,(box.y1-y)*3)*(.4+.6*rnd()),r:1+rnd()*1.9}); } };
  const api={el, step, draw, tiltFor, poke:(x,k)=>{ if(R&&box&&api.y!=null){ const [l,r]=wallAt(api.y); poke((x-l)/(r-l),k,1.4); } }, layer:e=>{ body.after(e); return e; }, over:e=>{ top.after(e); return e; }, inVeil:e=>{ front(); veilA.after(e); return e; }, /* less blue over things in a liquid that has its own color */ thin:k=>{ if(veil){ veilA.setAttribute("opacity",(.34*(1-k)).toFixed(3)); veilB.setAttribute("opacity",(.75*(1-k)).toFixed(3)); } }, walls:y=>wallAt(y), get bottom(){ return box?box.y1:0; }, get shape(){ return body.getAttribute("d"); }, get backShape(){ return back.getAttribute("d"); }, get line(){ return top.getAttribute("d"); }, splash, front, get full(){ return el.getAttribute("display")!=="none"&&api.y!=null; }, width:y=>{ const [a,b]=wallAt(y); return b-a; }, at:x=>api._at?api._at(x):0, get spin(){ return spin; }, calm:()=>{ h.fill(0); v.fill(0); }, get moving(){ let m=0; for(let i=0;i<N;i++) m=Math.max(m,Math.abs(h[i])); return m>.15; }};
  /* one side-to-side swing takes about .7 s in a beaker, close to a real one but slow enough to see */
  function step(dt,push,hit,depth,width){
    const dx=1/N, n=Math.max(1,Math.ceil(dt/.004)), q=dt/n, K=Math.pow(2/.72,2), H=clamp(depth/26,.05,1), amp=clamp(width/110,.4,1.4), lean=(push||0)*K*width/2600;
    for(let s=0;s<n;s++){
      for(let i=1;i<N;i++) lap[i]=v[i-1]-2*v[i]+v[i+1];
      for(let i=1;i<N;i++) v[i]=(v[i]+q*(-K*(h[i]-h[i-1])/dx-lean+lap[i]*34))*Math.exp(-q*1.5);
      if(hit){ const c=hit.u*N, f=hit.flow*(260+190*Math.sin(t*19)+130*Math.sin(t*31+1))*amp*q; for(let i=1;i<N;i++){ const z=(i-c)/2.2; v[i]+=f*z*Math.exp(-z*z)*3.2; } }
      let sum=0; for(let i=0;i<N;i++){ h[i]=clamp(h[i]-q*H*(v[i+1]-v[i])/dx,-26,26); sum+=h[i]; } sum/=N; for(let i=0;i<N;i++) h[i]-=sum; t+=q;
    } }
  /* boiling: bubbles grow on the bottom at a few spots, let go, wobble up, get bigger, and burst at the surface.
     Below about .5 they are small and shrink away before they reach the top, as they do before water boils. */
  let steamers=null, spin=0, turnBy=0, boilOwed=0, clock=0; const streaks=Array.from({length:6},()=>make("path",{fill:"none",stroke:"#fff","stroke-width":2,"stroke-linecap":"round",display:"none"},el2));
  const poke=(u,d,r)=>{ const c=clamp(u,.03,.97)*N; let m=0; for(let i=0;i<N;i++){ const z=(i+.5-c)/r, q=d*Math.exp(-z*z)*(1-1.2*z*z*.4); h[i]+=q; m+=q; } m/=N; for(let i=0;i<N;i++) h[i]-=m; };
  function boil(k,dt,y,at,xl,w){ if(!steamers){ if(k<=0) return; steamers=Array.from({length:46},()=>({e:make("circle",{fill:"#fff","fill-opacity":.62,stroke:line,"stroke-width":1,r:0},el2),on:0})); el2.append(top); }
    const bot=box.y1-3, full=smooth((k-.45)/.35), [bl,br]=wallAt(bot-2), sites=9; boilOwed+=dt*(k<=0?0:lerp(5,34,k*k)*clamp(w/110,.4,1.6));
    while(boilOwed>1){ boilOwed--; const b=steamers.find(q=>!q.on); if(!b) break; const n=Math.floor(rnd()*sites); Object.assign(b,{on:1,grow:0,x:lerp(bl+Math.max(7,(br-bl)*.13),br-Math.max(7,(br-bl)*.13),(n+.5+hash(n+3)*.35)/sites),y:bot,vy:0,p:rnd()*6,R:lerp(1.3,2.6,rnd())*lerp(.9,1.7,full),up:full>rnd()*.9+.04}); }
    steamers.forEach(b=>{ if(!b.on) return; if(b.grow<1){ b.grow+=dt*lerp(1.6,4.5,k); b.r=b.R*smooth(b.grow); b.y=bot-b.r*.8; } else { b.vy+=((-46-b.R*13)-b.vy)*Math.min(1,dt*4); b.y+=b.vy*dt; b.x+=Math.sin(clock*8+b.p)*17*dt; const rise=(bot-b.y)/Math.max(20,bot-y); b.r=b.up?b.R*(1+1.25*rise):b.R*(1-rise*1.7); if(b.r<.4) b.on=0; const [l,r]=wallAt(b.y); b.x=clamp(b.x,l+b.r+2,r-b.r-2);
        const sy=at(b.x); if(b.on&&b.y-b.r<sy){ b.on=0; const u=(b.x-xl)/w; poke(u,b.r*.95,1.5); const p=b.r>3.4&&rnd()<.4&&drops.find(q=>!q.on); if(p) Object.assign(p,{on:1,x:b.x,y:sy-2,vx:(rnd()-.5)*60,vy:-(60+rnd()*60),r:1+rnd()}); } }
      b.e.setAttribute("r",b.on?f1(b.r):0); b.e.setAttribute("cx",f1(b.x)); b.e.setAttribute("cy",f1(b.y)); }); }
  function draw(s={}){
    if(!poly&&!measure()) return api; rotate(s.angle||0); if(veil&&(s.level===0||s.level<.002)) veil.setAttribute("display","none"); const dt=clamp(s.dt||0,0,.05), lv=s.level==null?.5:clamp(s.level,0,1);
    const y=s.y!=null?s.y:surface(lv), depth=box.y1-y; el.setAttribute("display",depth<.6||(s.y==null&&lv<.002)?"none":"inline"); api.y=y;
    const [xl,xr]=wallAt(y), w=xr-xl, hit=s.hit&&s.hit.flow>0?{u:clamp((s.hit.x-xl)/w,.06,.94),flow:Math.min(1.5,s.hit.flow)}:null; clock+=dt; if(dt){ step(dt,s.push,hit,depth,w); if(s.drop!=null) poke((s.drop-xl)/w,-7,1.7); }
    /* stirring: the water takes a moment to start turning and keeps turning for a while after the rod stops */
    spin+=((s.stir||0)-spin)*Math.min(1,dt*((s.stir||0)>spin?1.5:.6)); turnBy+=spin*dt*5.2; const bowl=u=>spin*Math.min(17,w*.13,depth*.5)*(1.5*Math.pow(2*u-1,2)-.5);
    /* the liquid climbs the glass a little at both walls */
    const men=Math.min(5,w*.05), P=[], B=[], flat=clamp(depth/8,0,1);
    for(let i=0;i<=N;i++){ const a=i?h[i-1]:h[0], b=i<N?h[i]:h[N-1], u=i/N, x=lerp(xl-1.5,xr+1.5,u), e=men*((s.open<0?0:Math.exp(-u*w/6))+(s.open>0?0:Math.exp(-(1-u)*w/6))), near=s.open?1-Math.exp(-(s.open<0?u:1-u)*w/16):1; P.push([x,y-((a+b)/2+bowl(u))*flat*near-e+men*.35*near]); if(i%3===0) B.push([x,y+(h[clamp(N-1-i,0,N-1)]*.35-2.6-bowl(u)*.55-spin*2)*flat]); }
    const d=curve(P), end=`L${f1(Math.max(xr+60,box.x1))} ${f1(P[N][1])}V${f1(box.y1+8)}H${f1(Math.min(xl-60,box.x0))}V${f1(P[0][1])}Z`;
    back.setAttribute("d",curve(B)+end); body.setAttribute("d",d+end); top.setAttribute("d",d); under.setAttribute("d",d); under.setAttribute("transform","translate(0 3)");
    if(veil){ veilA.setAttribute("d",d+end); veilB.setAttribute("d",d); veil._q.setAttribute("transform",el2.getAttribute("transform")||""); veil.setAttribute("display",el.getAttribute("display")); }
    /* air carried down by the pour, and small drops thrown up */
    if(hit&&dt){ owed+=dt*hit.flow*16; while(owed>1){ owed--; const x=lerp(xl,xr,hit.u), b=air.find(q=>!q.on); if(b&&depth>14) Object.assign(b,{on:1,x:x+(rnd()-.5)*8,y:y+4,vx:(rnd()-.5)*46,vy:Math.min(150,depth*3.4)*(.45+.55*rnd()),r:1.2+rnd()*2});
      const p=rnd()<.6&&drops.find(q=>!q.on); if(p) Object.assign(p,{on:1,x,y:y-2,vx:(rnd()-.5)*90,vy:-(70+rnd()*85),r:1.1+rnd()*1.3}); } }
    const at=api._at=x=>{ const u=clamp((x-xl)/w,0,.999)*N, i=Math.floor(u); return y-(h[i]+bowl(u/N))*flat; };
    if(s.boil>0||steamers) boil(s.boil||0,dt,y,at,xl,w);
    streaks.forEach((e,i)=>{ const o=spin>.04&&depth>24; e.setAttribute("display",o?"inline":"none"); if(!o) return; const yy=y+depth*(.2+.125*i)+4, [l,r]=wallAt(yy), rx=(r-l)*(.4-.028*i), ry=rx*.13, a=-turnBy*(1+.12*i)+i*2.3, len=.55+.5*spin, P=[]; for(let q=0;q<=8;q++){ const z=a+len*q/8; P.push([(l+r)/2+rx*Math.cos(z),yy+ry*Math.sin(z)]); } e.setAttribute("d",curve(P)); e.setAttribute("opacity",(spin*(.5+.36*Math.sin(a+len/2))*smooth((Math.abs(Math.sin(a+len/2))-.45)/.35)).toFixed(2)); });
    air.forEach(b=>{ if(!b.on) return; b.vy+=(-42-b.vy)*Math.min(1,dt*5.5); b.vx*=Math.exp(-dt*3); b.x+=b.vx*dt; b.y+=b.vy*dt; const [bl,br]=wallAt(b.y); b.x=clamp(b.x,bl+b.r+1,br-b.r-1); if(b.y-b.r<at(b.x)) b.on=0; b.e.setAttribute("r",b.on?f1(b.r):0); b.e.setAttribute("cx",f1(b.x)); b.e.setAttribute("cy",f1(Math.min(b.y,box.y1-3))); });
    drops.forEach(p=>{ if(!p.on) return; p.vy+=620*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; if(p.x<xl+2||p.x>xr-2) p.vx*=-.3; const s0=at(p.x); if(p.vy>0&&p.y>s0){ p.on=0; const i=clamp(Math.floor((p.x-xl)/w*N),1,N-2); h[i]-=1.2; h[i-1]+=.6; h[i+1]+=.6; } p.e.setAttribute("r",p.on?f1(p.r):0); p.e.setAttribute("cx",f1(p.x)); p.e.setAttribute("cy",f1(p.y)); });
    return api; }
  return api; };

/* ---------------- the inside of a vessel ----------------
   The outline of the glass, as walls and a floor, and the place in the drawing where the contents go: after the back glass and the
   water, and before the marks, the outline and the rim. A solid put there passes behind the rim as it goes in. */
const inside=(g,lq)=>{ const c=g.querySelector("g[clip-path]"), all=[...g.querySelectorAll("path")].find(p=>!p.closest("defs")&&/^url/.test(p.getAttribute("fill")||"")); let shape=all;
  if(c) shape=g.querySelector("#"+CSS.escape(c.getAttribute("clip-path").match(/#([^)"']+)/)[1])+" > *")||all;
  const place=e=>{ const v=lq&&lq.front(); if(v) v.before(e); else (c||all).after(e); };
  let P=null, top=0, bottom=0; const ready=()=>{ if(P) return true; const L=shape.getTotalLength(); if(!L) return false; P=Array.from({length:160},(_,i)=>{ const p=shape.getPointAtLength(i/160*L); return [p.x,p.y]; }); const ys=P.map(p=>p[1]); top=Math.min(...ys); bottom=Math.max(...ys); for(let y=0;y<=60;y++) W.push(cut(lerp(top+.5,bottom-.5,y/60))); return true; };
  const W=[], cut=y=>{ let lo=1e9, hi=-1e9, p=P[P.length-1]; for(const c of P){ if((p[1]>=y)!==(c[1]>=y)){ const x=p[0]+(c[0]-p[0])*(y-p[1])/(c[1]-p[1]); lo=Math.min(lo,x); hi=Math.max(hi,x); } p=c; } return [lo,hi]; };
  const walls=y=>{ const u=clamp((y-top)/(bottom-top)*60,0,59.99), i=Math.floor(u), a=W[i], b=W[i+1]; return [lerp(a[0],b[0],u-i)+1.6,lerp(a[1],b[1],u-i)-1.6]; };
  const floor=x=>{ let lo=1e9, hi=-1e9; for(let i=31;i<=60;i++){ lo=Math.min(lo,W[i][0]); hi=Math.max(hi,W[i][1]); } x=clamp(x,lo+2,hi-2); for(let i=60;i>30;i--) if(x>W[i][0]&&x<W[i][1]) return i===60?bottom-1.6:lerp(top,bottom,i/60)-1.6; return lerp(top,bottom,.5); };
  return {ready,walls,floor,place,get top(){ return top; },get bottom(){ return bottom; }}; };

/* ---------------- into ----------------
   Solids that go into a beaker, flask, cylinder or test tube. Each one falls behind the rim, throws up a splash, slows down in the
   water, and then sinks and settles, or bobs up and floats with the right share of it under water (ice: 92%). Solids stack on each
   other. draw() returns {volume}: how much of the solids is under water, in cubic picture units. rise(y) turns that into the
   distance the water goes up, so a graduated cylinder shows the real displacement.
   add({g, w, h, density, x, y}): g = a drawing from AS.LABEQ, w by h; body = [w,h] of the solid itself if the drawing has a margin;
   density in g/mL; round: true for a ball or a lump; rest: true if it always lands on its base; gentle: true to slide it in slowly, as in a graduated cylinder. */
M.into=function(o={}){
  const V=inside(o.vessel,o.liquid), lq=o.liquid, el=make("g",{}), B=[], G=950; V.place(el); let vol=0;
  const add=q=>{ const [bw,bh]=q.body||[q.w,q.h], e=make("g",{},el), art=make("g",{transform:`translate(${f1(-(q.cx==null?q.w/2:q.cx))} ${f1(-(q.cy==null?q.h/2:q.cy))})`},e); if(typeof q.g==="string") art.innerHTML=q.g; else art.append(q.g);
    const b={el:e,hw:bw/2,hh:bh/2,d:q.density||2.7,x:q.x,y:q.y,vx:q.vx||0,vy:q.vy||0,a:q.angle||0,w:q.spin==null?(hash(B.length+3)*1.6):q.spin,round:!!q.round,rest:!!q.rest,gentle:!!q.gentle,wet:0,under:0,volume:q.volume||bw*bh*Math.min(bw,bh)*(q.round?.55:1),tag:q.tag}; B.push(b); show(b); return b; };
  const show=b=>b.el.setAttribute("transform",`translate(${f1(b.x)} ${f1(b.y)}) rotate(${(b.a*180/Math.PI).toFixed(1)})`);
  const size=b=>{ const c=Math.abs(Math.cos(b.a)), q=Math.abs(Math.sin(b.a)); if(b.round){ b.ex=lerp(b.hw,b.hh,q); b.ey=lerp(b.hh,b.hw,q); } else { b.ex=b.hw*c+b.hh*q; b.ey=b.hh*c+b.hw*q; } };
  function step(q){ const wet=lq&&lq.full;
    for(const b of B){ size(b); const s=wet?lq.at(b.x):1e9, u=clamp((b.y+b.ey-s)/(2*b.ey),0,1), was=b.under; b.under=u;
      if(u>0&&!b.wet){ b.wet=1; if(b.vy>40) lq.splash(b.x,clamp(b.vy/520,.15,1)*clamp((b.hw+b.hh)/24,.45,1.2)); } else if(u===0&&was===0) b.wet=0;
      b.vy+=G*(1-u/b.d)*q; const k=u*(b.d<1?5.2:2.1+3/b.d); b.vx*=Math.exp(-q*(k+.1)); b.vy*=Math.exp(-q*k); b.w*=Math.exp(-q*(u*2.6+.1)); if(b.gentle&&b.y+b.ey>V.top) b.vy=Math.min(b.vy,u>0?lerp(420,190,Math.min(1,u*1.6)):420);
      /* a floating solid leans with the waves and drifts a little */
      if(b.d<1&&u>.3){ const m=Math.round(b.a/(Math.PI/2))*Math.PI/2, tilt=Math.atan2(lq.at(b.x+b.hw)-lq.at(b.x-b.hw),2*b.hw); b.w+=(m+tilt*.8+.1*hash(B.indexOf(b)+5)-b.a)*26*q; b.vx+=tilt*240*q; }
      b.w=clamp(b.w,-3.2,3.2); b.vx=clamp(b.vx,-260,260); b.x+=b.vx*q; b.y+=b.vy*q; b.a+=b.w*q; b.on=b.low=b.flat=0; }
    for(let n=0;n<3;n++){
      for(let i=0;i<B.length;i++) for(let j=i+1;j<B.length;j++){ const a=B[i], b=B[j], dx=b.x-a.x, dy=b.y-a.y, px=a.ex+b.ex-Math.abs(dx), py=a.ey+b.ey-Math.abs(dy); if(px<=0||py<=0) continue; const ma=a.d*a.volume, mb=b.d*b.volume, wa=mb/(ma+mb), wb=1-wa;
        if(a.round&&b.round){ const D=Math.hypot(dx/(a.ex+b.ex),dy/(a.ey+b.ey))||.01; if(D>=1) continue; const L=Math.hypot(dx,dy)||1, nx=dx/L, ny=dy/L, k=(1-D)*L*.6; a.x-=nx*k*wa; a.y-=ny*k*wa; b.x+=nx*k*wb; b.y+=ny*k*wb; const v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny; if(v<0){ a.vx+=nx*v*wa; a.vy+=ny*v*wa; b.vx-=nx*v*wb; b.vy-=ny*v*wb; } if(ny>.5&&b.low){ a.on=a.low=1; } if(ny<-.5&&a.low){ b.on=b.low=1; } a.flat=b.flat=1; }
        else if(px<py){ const k=px*.5*(dx<0?-1:1); a.x-=k*wa*2*.7; b.x+=k*wb*2*.7; const v=(b.vx-a.vx)*Math.sign(dx||1); if(v<0){ const m=(a.vx*ma+b.vx*mb)/(ma+mb); a.vx=b.vx=m; } }
        else { const up=dy<0?b:a, lo=dy<0?a:b, k=py*.7, raft=lo.d<1&&!lo.low, mu=up.d*up.volume, ml=lo.d*lo.volume, f=raft?ml/(mu+ml):1; up.y-=k*f; lo.y+=k*(1-f); if(up.vy>lo.vy){ const v=up.vy; if(raft) up.vy=lo.vy=(mu*up.vy+ml*lo.vy)/(mu+ml); else { up.vy=Math.min(0,lo.vy*.5); if(v>120&&up.d>=1) up.vy-=v*.12; } } const off=up.x-lo.x; if(!raft) up.low=lo.low; up.flat=1; up.vx*=.96;
          /* nothing balances on a floating solid: the one on top slides off and pushes the other aside. A solid past the edge of the one below falls off */
          if(raft){ const e=(Math.abs(off)<1?(i+j)%2*2-1:Math.sign(off))*G*q*.33; up.vx+=e*.8; lo.vx-=e*.5; } else { up.on=1; if(Math.abs(off)>lo.ex*.95) up.vx+=Math.sign(off)*3; } } }
      for(const b of B){ if(b.y<V.top){ const [l,r]=V.walls(V.top+2), m=Math.max(0,(r-l)/2-b.ex), c=(l+r)/2; b.x+=(clamp(b.x,c-m,c+m)-b.x)*.3; } if(b.y+b.ey<V.top) continue; let l=-1e9, r=1e9; for(const y of [b.y-b.ey,b.y,b.y+b.ey*(b.round?.5:.92)]){ if(y<V.top) continue; const [p,z]=V.walls(y); l=Math.max(l,p); r=Math.min(r,z); }
        if(r-l>=2*b.ex){ if(b.x-b.ex<l){ b.x=l+b.ex; if(b.vx<0) b.vx*=-.3; } if(b.x+b.ex>r){ b.x=r-b.ex; if(b.vx>0) b.vx*=-.3; } } else if(l>-1e9){ b.x+=((l+r)/2-b.x)*.08; b.vx*=.8; }
        const f=b.round?V.floor(b.x):Math.min(V.floor(b.x),V.floor(b.x-b.ex*.85),V.floor(b.x+b.ex*.85)); if(b.y+b.ey>f){ b.y=f-b.ey; if(b.vy>0) b.vy=b.vy>70?-b.vy*.24:0; b.on=b.low=1; } } }
    /* a solid on the bottom, or on another solid, rocks until it lies flat, so nothing keeps spinning */
    for(const b of B) if((b.on||b.flat)&&b.d>=1){ if(b.on) b.vx*=Math.exp(-q*7); const m=b.rest?Math.round(b.a/TAU)*TAU:b.round?b.a:Math.round(b.a/(Math.PI/2))*Math.PI/2; b.w+=(m-b.a)*210*q; b.w*=Math.exp(-q*13); } }
  const api={el,add,items:B,remove:b=>{ const i=B.indexOf(b); if(i>=0) B.splice(i,1); b.el.remove(); return b; },clear:()=>{ while(B.length) api.remove(B[0]); },
    /* is the point over the mouth, and where to let go so that a solid of half-width hw goes in cleanly */
    over:(x,y,slack)=>{ if(!V.ready()) return false; const [l,r]=V.walls(V.top+2), m=slack==null?18:slack; return x>l-m&&x<r+m&&y<V.top+30; }, aim:(x,hw)=>{ V.ready(); const [l,r]=V.walls(V.top+2), a=l+hw+1.5, b=r-hw-1.5; return a<b?clamp(x,a,b):(l+r)/2; },
    get volume(){ return vol; }, get area(){ let a=0; for(const b of B) a+=b.under*4*b.hw*b.hh*(b.round?.785:1); return a; }, rise:y=>{ if(!vol||!V.ready()) return 0; const w=V.walls(y)[1]-V.walls(y)[0]; return vol/(Math.PI/4*w*w); },
    draw(s){ const dt=clamp(s.dt||0,0,.05); if(!V.ready()) return api; if(dt&&B.length){ const n=Math.ceil(dt/.005); for(let i=0;i<n;i++) step(dt/n); } vol=0; B.forEach(b=>{ vol+=b.under*b.volume; show(b); }); return api; }};
  return api; };

/* ---------------- tint ----------------
   A color (a dissolved dye or ion, or an indicator) or a cloud (a solid that forms) that spreads through a liquid. New color comes in as wisps
   that sink, curl and widen until they are part of the whole. How dark it looks follows Beer's law, so twice as much is not twice as dark.
   The amount is kept: draw({add:[{x,y,q}]}) adds q, where 1 means enough to bring the whole liquid to full color.
   The liquid holds more color at the bottom until it is stirred. settle (picture units a second) lets a cloud sink and clears the liquid
   from the top; fade (share a second) lets a color go away, as an indicator does before the end point.
   A cloud also has specks that drift down, and a bed that builds on the bottom (bed = its height in picture units when everything has settled).
   Stirring lifts the bed again. color(c) changes the color.
   amount = all of it, even = 0 to 1 (1 when it is the same everywhere), settled = how much reached the bottom. set(q) starts with an even color. */
M.tint=function(o={}){
  const lq=o.liquid, K=16, c=new Float64Array(K), id=uid(); let col=o.color||"#1c7ed6"; const S=o.strength||(o.cloudy?2.2:1.5), sink=o.sink==null?1:o.sink, el=make("g",{}), lid=make("path",{fill:col},el), wash=make("path",{},el), wisps=make("g",{},el), defs=make("defs",{},el);
  const g=gradient(defs,id,{x1:0,x2:0,y1:0,y2:1},Array.from({length:K},(_,i)=>[(i+.5)/K,col,0]),true), stops=[...g.children], rg=make("radialGradient",{id:id+"b"},defs), cp=make("clipPath",{id:id+"c"},defs), cpp=make("path",{},cp); [[0,.95],[.45,.62],[.78,.2],[1,0]].forEach(([u,a])=>make("stop",{offset:u,"stop-color":o.wisp||col,"stop-opacity":a},rg));
  wash.setAttribute("fill",`url(#${id})`); wisps.setAttribute("clip-path",`url(#${id}c)`); lq.layer(el); const edge=lq.over(make("path",{fill:"none",stroke:o.line||deep(col),"stroke-width":1.8,"stroke-linecap":"round",opacity:0})), veil=o.veil===false?null:lq.inVeil(make("path",{fill:`url(#${id})`,opacity:.4})), bedH=o.bed||16, bed=o.cloudy?make("path",{"stroke-width":1.2,"stroke-linejoin":"round",display:"none"},el):null, speckA=o.cloudy?make("path",{fill:"none","stroke-width":2.1,"stroke-linecap":"round"},el):null, speckB=o.cloudy?make("path",{fill:"none","stroke-width":1.6,"stroke-linecap":"round"},el):null, F=o.cloudy?Array.from({length:110},(_,i)=>({u:.5+.5*hash(i*3+1),y:.5+.5*hash(i*5+2),v:.7+.4*hash(i+3),m:.5+.5*hash(i*7+4),p:i*1.7})):[];
  const paint=()=>{ stops.forEach(e=>e.setAttribute("stop-color",col)); [...rg.children].forEach(e=>e.setAttribute("stop-color",o.wisp||col)); lid.setAttribute("fill",col); edge.setAttribute("stroke",o.line||deep(col)); if(bed){ const ink=mix(col,"#1c2b3a",.42); bed.setAttribute("fill",mix(col,"#1c2b3a",.05)); bed.setAttribute("stroke",ink); speckA.setAttribute("stroke",mix(col,"#1c2b3a",.2)); speckB.setAttribute("stroke",mix(col,"#ffffff",.3)); } }; paint();
  const B=Array.from({length:o.wisps||64},()=>({e:make("ellipse",{fill:`url(#${id}b)`,rx:0,ry:0},wisps),q:0,on:0})); let bank=new Map(), seed=o.seed||5, A=1, area=null, t=0, settled=0, spin=0; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  const sum=()=>{ let m=0; if(area) for(let i=0;i<K;i++) m+=c[i]*area[i]/A; for(const b of B) if(b.on) m+=b.q; for(const v of bank.values()) m+=v; return m; }, dark=q=>1-Math.exp(-S*q);
  const api={el, dark, get amount(){ return sum(); }, get settled(){ return settled; }, get wisps(){ return B; }, get top(){ return c[0]; }, get even(){ let lo=1e9, hi=0; for(let i=0;i<K;i++){ lo=Math.min(lo,c[i]); hi=Math.max(hi,c[i]); } let w=0; for(const b of B) if(b.on) w+=b.q; const m=sum(); return m<1e-6?1:clamp(1-(hi-lo)/Math.max(hi,1e-6),0,1)*clamp(1-w/m,0,1); },
    color(k){ col=k; paint(); return api; },
    set(q){ c.fill(q); B.forEach(b=>b.on=0); bank.clear(); settled=0; return api; },
    draw(s={}){ if(!lq.full){ el.setAttribute("display","none"); edge.setAttribute("opacity",0); if(veil) veil.setAttribute("display","none"); return api; } el.setAttribute("display","inline"); const dt=clamp(s.dt||0,0,.05), y0=lq.y, y1=lq.bottom, dy=(y1-y0)/K, was=A, old=area; t+=dt;
      if(!area||Math.abs(api._y-y0)>.2){ area=new Float64Array(K); A=0; for(let i=0;i<K;i++){ const [l,r]=lq.walls(y0+(i+.5)*dy); area[i]=Math.max(1,r-l)*dy; A+=area[i]; } api._y=y0; if(old){ /* water that comes in or goes away changes the concentration, not the amount */ const k=was/A; for(let i=0;i<K;i++) c[i]*=k; } }
      spin=Math.max(lq.spin||0,0); const mixing=Math.max(spin,(s.boil||0)*.8,s.stir||0), slot=y=>clamp(Math.floor((y-y0)/dy),0,K-1);
      (s.add||[]).forEach((a,i)=>{ const key=a.key==null?i:a.key; let v=(bank.get(key)||0)+a.q; const bit=a.bit||o.bit||.006; while(v>=bit||(a.last&&v>0)){ const b=B.find(q=>!q.on), n=Math.min(v,Math.max(bit,v/6)); if(!b){ c[slot(a.y)]+=v*A/area[slot(a.y)]; v=0; break; } v-=n; const w=a.w||0; Object.assign(b,{on:1,q:n,x:a.x+(rnd()-.5)*w,y:a.y,r:a.r||2.4,vx:(a.vx||0)+(rnd()-.5)*8,vy:a.vy||0,p:rnd()*50,z:(rnd()*2-1)*.7,age:0,k:a.k||1}); } bank.set(key,v); });
      if(s.fade) for(let i=0;i<K;i++) c[i]*=Math.exp(-s.fade*dt);
      if(dt){ const n=Math.max(1,Math.ceil(dt*(.12+mixing*26)*K/6)), m=Math.min(.45,dt*(.12+mixing*26)*K/6/n); for(let j=0;j<n;j++) for(let i=0;i<K-1;i++){ const f=(c[i+1]-c[i])*m*Math.min(area[i],area[i+1]); c[i]+=f/area[i]; c[i+1]-=f/area[i+1]; }
        if(settled>0&&mixing>.15){ const up=settled*Math.min(1,dt*(mixing-.15)*1.6); settled-=up; c[K-1]+=up*A/area[K-1]; }
        if(s.settle&&mixing<.6){ const f=Math.min(.9,s.settle*(1-mixing/.6)*dt/dy); for(let i=K-1;i>=0;i--){ const q=c[i]*f*area[i]; c[i]-=q/area[i]; if(i<K-1) c[i+1]+=q/area[i+1]; else settled+=q/A; } } }
      for(const b of B){ if(!b.on) continue; b.age+=dt; const [l,r]=lq.walls(clamp(b.y,y0+1,y1-2)), mid=(l+r)/2, R=(r-l)/2, floor=y1-b.r*.35-1, up=1/(1+b.r*.07);
        /* slow curls, the same everywhere nearby, so neighbors move together and make wisps */
        const cx=flow1(b.y*.035+t*.22+b.p*.02)*13+flow1(b.y*.09-t*.4+b.p*.05)*6, cy=flow1(b.x*.04+t*.25+b.p*.02+40)*6; let vy=20*sink*up*b.k+cy, vx=cx*(.6+.4*up);
        if(sink>0&&b.y>floor-14) { vx+=Math.sign(b.x-mid+hash(b.p)*R*1.3)*10*sink; vy*=clamp((floor-b.y)/14,0,1); }
        if(spin>.02){ /* the whole liquid goes around: a wisp crosses in front, then behind */ const w=-spin*5.2*dt, u=(b.x-mid)/R, q=Math.hypot(u,b.z); if(q>.02){ const a=Math.atan2(b.z,u)+w*(1.1-.35*q); b.x=mid+R*q*Math.cos(a); b.z=q*Math.sin(a); } vy=lerp(vy,Math.sin(t*3+b.p)*46,Math.min(1,spin*1.2)); }
        b.vx+=(vx-b.vx)*Math.min(1,dt*2.6); b.vy+=(vy-b.vy)*Math.min(1,dt*2.6); b.x=clamp(b.x+b.vx*dt,l+2,r-2); b.y=clamp(b.y+b.vy*dt,y0+2,y1-2); b.r+=dt*(3.1+spin*17+(s.boil||0)*16)*(1+.012*b.r); if(s.fade) b.q*=Math.exp(-s.fade*dt);
        const give=b.q*Math.min(1,dt*(.16+Math.max(0,b.r-12)*.05+mixing*1.5)), i0=slot(b.y-b.r*.7), i1=slot(b.y+b.r*.7), w=i1-i0+1; b.q-=give; for(let i=i0;i<=i1;i++) c[i]+=give*A/w/area[i];
        const a=dark(b.q*A/(Math.PI*b.r*b.r*.42)); if(a<.012||b.r>R*1.3){ b.on=0; c[slot(b.y)]+=b.q*A/area[slot(b.y)]; b.e.setAttribute("rx",0); continue; }
        const sp=Math.hypot(b.vx,b.vy), st=1+Math.min(.9,sp*.022)+spin*.9; b.e.setAttribute("rx",f1(b.r*st)); b.e.setAttribute("ry",f1(b.r/Math.sqrt(st))); b.e.setAttribute("opacity",a.toFixed(3)); b.e.setAttribute("transform",`translate(${f1(b.x)} ${f1(b.y)}) rotate(${f1(spin>.15?(b.z*8):Math.atan2(b.vy,b.vx)*180/Math.PI)})`); }
      for(const b of B) if(!b.on) b.e.setAttribute("rx",0);
      if(bed){ const [l,r]=lq.walls(y1-3), h=bedH*Math.pow(settled,.8)*(o.bedScale||1), show=settled>.004; bed.setAttribute("display",show?"inline":"none"); if(show){ const P=[]; for(let i=0;i<=18;i++) P.push([lerp(l-14,r+14,i/18),y1-1-h*(1+.16*hash(i+3)+.12*Math.cos((i/18-.5)*5))]); bed.setAttribute("d",curve(P)+`V${f1(y1+8)}H${f1(l-14)}Z`); }
        let d=""; F.forEach((p,i)=>{ const top=y1-(show?h:0)-2; p.y+=dt*((s.settle||0)*1.15+3)*p.v/(y1-y0)*(1-Math.min(1,mixing*1.4)); if(spin>.02){ p.p-=dt*spin*5.2; p.y+=Math.sin(t*2.3+i)*spin*dt*.4; } const yy=y0+3+(y1-y0-3)*p.y; if(yy>top||p.y>1){ p.y=mixing>.2?.5+.5*hash(i+t):.04+.5*Math.max(0,1-(s.settle?settled*1.5:0))*(.5+.5*hash(i+t)); return; } if(p.y<0) p.y=0; const [a,b]=lq.walls(yy), x=spin>.05?(a+b)/2+(b-a)*.46*p.u*Math.cos(p.p):lerp(a+3,b-3,p.u)+flow1(t*.4+p.p)*3; if(dark(c[slot(yy)])>.1+p.m*.75) d+=`M${f1(x)} ${f1(yy)}h.01`; }); speckA.setAttribute("d",d||"M0 0"); speckB.setAttribute("d",d||"M0 0"); [speckA,speckB].forEach(e=>e.setAttribute("visibility",d?"visible":"hidden")); }
      stops.forEach((e,i)=>e.setAttribute("stop-opacity",(dark(c[i])*(o.cloudy?.96:.9)).toFixed(3))); g.setAttribute("y1",f1(y0)); g.setAttribute("y2",f1(y1)); const d=lq.shape; wash.setAttribute("d",d); cpp.setAttribute("d",d); lid.setAttribute("d",lq.backShape); lid.setAttribute("opacity",(dark(c[0])*.55).toFixed(3)); { let m=0; for(let i=0;i<K;i++) m+=dark(c[i])*area[i]/A; lq.thin(.85*Math.max(m,o.cloudy?Math.min(1,settled*1.6)*.75:0)); } edge.setAttribute("d",lq.line); edge.setAttribute("opacity",Math.min(1,dark(c[0])*(o.cloudy?.35:1.25)).toFixed(3)); if(veil){ veil.setAttribute("display","inline"); veil.setAttribute("d",d); }
      return api; }};
  return api; };

/* ---------------- crystal ----------------
   One crystal that dissolves (left goes from 1 to 0) or grows (0 to 1). It keeps its flat faces while it is large and turns round as it gets small.
   Its middle is at 0,0. half = [half of its width, half of its height] now, for the body that into.add() returns. */
M.crystal=function(o={}){
  const s0=o.s||34, c=o.color||"#2f7fd6", el=make("g",{}), sd=o.seed||1, line=o.line||mix(c,"#0b1c33",.5), st={"stroke-linejoin":"round"}, w=i=>1+hash(sd*9+i)*.07; const P=[[-.5,.02],[-.28,-.36],[.24,-.4],[.5,-.1],[.36,.3],[-.2,.38]].map(([x,y],i)=>[x*w(i),y*w(i+9)]), T=[-.16,-.06], U=[.2,-.09];
  const base=make("path",{...st,fill:c,stroke:line,"stroke-width":1.7},el), faces=[[[P[0],P[1],T],.42],[[P[1],P[2],U,T],.62],[[P[2],P[3],U],.2],[[T,U,P[4],P[5]],.12],[[P[0],T,P[5]],-.12],[[U,P[3],P[4]],-.26]].map(([F,k])=>({F,e:make("path",{fill:k>0?mix(c,"#ffffff",k):mix(c,"#0b1c33",-k)},el)})), ridge=make("path",{...st,fill:"none",stroke:line,"stroke-width":.9,"stroke-linecap":"round"},el), rim=make("path",{...st,fill:"none",stroke:line,"stroke-width":1.7},el), glint=make("path",{fill:"none",stroke:"#fff","stroke-linecap":"round"},el);
  const api={el,half:[s0/2,s0*.38],draw(q={}){ const f=Math.sqrt(clamp(q.left==null?1:q.left,0,1)), s=s0*f; api.half=[s*.5,s*.38]; el.setAttribute("display",s<1.3?"none":"inline"); if(s<1.3) return api; const at=p=>[p[0]*s,p[1]*s], R=s*lerp(.34,.05,smooth(f*1.25-.1)), d=soft(P.map(at),R), a=smooth((s-6)/8);
    base.setAttribute("d",d); rim.setAttribute("d",d); const lw=lerp(.9,1.7,clamp(s/24,0,1)); rim.setAttribute("stroke-width",lw); base.setAttribute("stroke-width",lw); faces.forEach(({F,e})=>{ e.setAttribute("d",soft(F.map(at),R*.9)); e.setAttribute("opacity",a.toFixed(2)); }); const [x0,y0]=at(T), [x1,y1]=at(U), to=(p,x,y)=>{ const z=at(p); return `M${f1(x)} ${f1(y)}L${f1(lerp(x,z[0],.9))} ${f1(lerp(y,z[1],.9))}`; };
    ridge.setAttribute("d",to(P[0],x0,y0)+to(P[1],x0,y0)+to(P[5],x0,y0)+to(P[2],x1,y1)+to(P[3],x1,y1)+to(P[4],x1,y1)+`M${f1(x0)} ${f1(y0)}L${f1(x1)} ${f1(y1)}`); ridge.setAttribute("opacity",(a*.7).toFixed(2)); glint.setAttribute("d",`M${f1(-s*.22)} ${f1(-s*.27)}L${f1(-s*.02)} ${f1(-s*.29)}`); glint.setAttribute("stroke-width",f1(Math.max(1,s*.06))); return api; }};
  return api.draw(); };

/* ---------------- pool ----------------
   A solution in an open dish, seen from a little above. The surface gets smaller as the water leaves (level from 1 to 0), and it shimmers and
   bubbles as it boils. dry (0 to 1) is how much of the solid has come out: small blocks form along the edge of the pool first, then all over the
   bottom, and they pile up as the last water goes. item = the drawing from AS.LABEQ. Put el between its back and its front.
   surface() gives the middle and the half-width of the pool, for steam. */
M.pool=function(o){
  const it=o.item, k=it.w/120, cx=it.mouth[0], top=it.mouth[1], RX=(o.rx||46.4)*k, RY=(o.ry||8.6)*k, low=(o.low||5.6)*k, col=o.color||"#cbe6f8", line=o.line||"#3f8fd0", c=o.solid||"#f4f8fb", ink=o.ink||mix(c,"#1c2b3a",.62), id=uid(), el=make("g",{}), defs=make("defs",{},el), cp=make("clipPath",{id},defs); make("ellipse",{cx,cy:top,rx:RX+.9*k,ry:RY+.3*k},cp);
  gradient(defs,id+"w",{x1:0,x2:1,y1:0,y2:.25},[[0,mix(col,"#1f6fb5",.24)],[.5,mix(col,"#ffffff",.12)],[1,mix(col,"#1f6fb5",.18)]]);
  const g=make("g",{"clip-path":`url(#${id})`},el), haze=make("ellipse",{fill:c,opacity:0},g), under=make("g",{opacity:.55},g), surf=make("ellipse",{fill:`url(#${id}w)`,"fill-opacity":.82,stroke:line,"stroke-width":Math.max(1.1,1*k)},g), shine=[0,1,2].map(()=>make("path",{fill:"none",stroke:"#fff","stroke-width":Math.max(1,1.05*k),"stroke-linecap":"round"},g)), pops=Array.from({length:16},()=>({e:make("path",{fill:"#fff","fill-opacity":.72,stroke:line,"stroke-width":Math.max(.7,.55*k)},g),on:0})), over=make("g",{},g);
  /* the places where crystals grow. r = how far from the middle, a = the direction, up = how many crystals it stands on */
  const N=o.n||62, sites=Array.from({length:N},(_,i)=>{ const u=i/N, up=u>.94?2:u>.76?1:0, q=up?.62-.22*up:.86, r0=Math.sqrt((i*.569840+.31)%1)*q, a=((i*.754878)%1)*TAU+hash(i)*.2; return {r:r0,a,up,s:(2.5+1.3*Math.abs(hash(i+40)))*k*(o.size||1),t:hash(i+7)*26,j:hash(i+90)}; }).sort((a,b)=>(Math.sin(a.a)*a.r-a.up*.5)-(Math.sin(b.a)*b.r-b.up*.5));
  const f=v=>v.toFixed(1), block=()=>{ const e=make("g",{display:"none"}); return {e,all:make("path",{fill:mix(c,"#5b7894",.2),stroke:ink,"stroke-width":Math.max(.7,.62*k),"stroke-linejoin":"round"},e),top:make("path",{fill:mix(c,"#ffffff",.65)},e),side:make("path",{fill:mix(c,"#49657f",.34)},e)}; };
  sites.forEach(q=>{ q.b=block(); q.g=0; }); let t=0, owed=0, seed=9, lv=1, slosh=0; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  const rad=l=>Math.pow(clamp(l,0,1),.42), mid=l=>top+low*(1-l), at=(r,a,l)=>[cx+RX*r*Math.cos(a),mid(l)+RY*r*Math.sin(a)];
  const shape=(b,s,tilt)=>{ const h=s*.86, d=s*.42, a=tilt*Math.PI/180, C=Math.cos(a), S=Math.sin(a), p=(x,y)=>f(x*C-y*S)+" "+f(x*S+y*C), w=s/2; b.all.setAttribute("d",`M${p(-w,0)}L${p(-w,-h)}L${p(-w+d,-h-d*.7)}L${p(w+d,-h-d*.7)}L${p(w+d,-d*.7)}L${p(w,0)}Z`); b.top.setAttribute("d",`M${p(-w+.3,-h)}L${p(-w+d,-h-d*.62)}L${p(w+d-.4,-h-d*.62)}L${p(w,-h)}Z`); b.side.setAttribute("d",`M${p(w,-.2)}L${p(w,-h)}L${p(w+d-.2,-h-d*.62)}L${p(w+d-.2,-d*.66)}Z`); };
  const api={el,surface:()=>({x:cx,y:mid(lv),half:RX*rad(lv)}),draw(s={}){ const dt=clamp(s.dt||0,0,.05), dry=clamp(s.dry||0,0,1), B=clamp(s.boil||0,0,1); lv=clamp(s.level==null?1:s.level,0,1); t+=dt; const R=rad(lv), y=mid(lv), wet=lv>.004;
    surf.setAttribute("display",wet?"inline":"none"); surf.setAttribute("cx",f(cx+Math.sin(t*2.1)*.25*k*B)); surf.setAttribute("cy",f(y)); surf.setAttribute("rx",f(RX*R)); surf.setAttribute("ry",f(RY*R*(1+.02*B*Math.sin(t*9))));
    shine.forEach((e,i)=>{ e.setAttribute("display",wet&&R>.25?"inline":"none"); const a0=[3.5,5.1,.5][i]+flow1(t*.5+i*9)*.16*(1+B), n=[.75,.4,.6][i], q=[.8,.62,.72][i]*R, P=[]; for(let j=0;j<=8;j++){ const a=a0+n*j/8; P.push([cx+RX*q*Math.cos(a),y+RY*q*Math.sin(a)+flow1(t*2.2+j*.9+i*5)*.5*k*(.25+B)]); } e.setAttribute("d",curve(P)); e.setAttribute("opacity",[.85,.5,.55][i]); });
    owed+=wet?dt*B*B*26*R:0; while(owed>1){ owed--; const p=pops.find(q=>!q.on); if(p){ const r0=Math.sqrt(rnd())*.88, a=rnd()*TAU; Object.assign(p,{on:1,u:0,r0,a,s:(1+rnd()*1.7)*k,v:2.4+rnd()*2}); } }
    pops.forEach(p=>{ if(p.on){ p.u+=dt*p.v; if(p.u>=1||p.r0>1||!wet) p.on=0; } p.e.setAttribute("display",p.on?"inline":"none"); if(!p.on) return; const [x,yy]=[cx+RX*R*p.r0*Math.cos(p.a),y+RY*R*p.r0*Math.sin(p.a)], q=p.s*smooth(p.u*1.6); /* a dome that swells and then bursts into a flat ring */ if(p.u<.78){ p.e.setAttribute("fill-opacity",.72); p.e.setAttribute("stroke-opacity",1); p.e.setAttribute("d",`M${f(x-q)} ${f(yy)}A${f(q)} ${f(q)} 0 0 1 ${f(x+q)} ${f(yy)}A${f(q)} ${f(q*.32)} 0 0 1 ${f(x-q)} ${f(yy)}Z`); } else { const z=q*(1+(p.u-.78)*3); p.e.setAttribute("fill-opacity",0); p.e.setAttribute("stroke-opacity",f(1-(p.u-.78)/.22)); p.e.setAttribute("d",`M${f(x-z)} ${f(yy)}A${f(z)} ${f(z*.3)} 0 1 0 ${f(x+z)} ${f(yy)}A${f(z)} ${f(z*.3)} 0 1 0 ${f(x-z)} ${f(yy)}Z`); } });
    /* crystals: first where the edge of the pool has just been, and a few under the water; the ones on top come last */
    haze.setAttribute("cx",cx); haze.setAttribute("cy",f(mid(0))); haze.setAttribute("rx",f(RX*.9)); haze.setAttribute("ry",f(RY*.86)); haze.setAttribute("opacity",f(dry*.5));
    sites.forEach((q,i)=>{ const start=q.up?.5+.16*q.up+.1*q.j:clamp(.42*(1-q.r/.86)+.1*q.j,0,.62), w=smooth((dry-start)/.3), g=Math.max(0,w); if(g<.03){ if(q.g){ q.g=0; q.b.e.setAttribute("display","none"); } return; }
      const [x,y0]=at(q.r,q.a,0), dip=(q.r*q.r)*low*.75, in_=wet&&q.r<R*.94&&!q.up, box=in_?under:over; if(q.box!==box){ q.box=box; const next=sites.slice(i+1).find(z=>z.box===box&&z.b.e.parentNode===box); box.insertBefore(q.b.e,next?next.b.e:null); }
      if(Math.abs(g-q.g)>.004){ q.g=g; shape(q.b,q.s*(.35+.65*g),q.t*(.4+.6*g)); q.b.e.setAttribute("display","inline"); q.b.e.setAttribute("transform",`translate(${f(x)} ${f(y0-dip-q.up*q.s*.62+1.6*k)})`); } });
    return api; }};
  return api; };

/* ---------------- ribbon ----------------
   A strip of magnesium that hangs from tongs. Its top is held at `at`. Once it is lit, a white light moves up the strip as burn goes from 0 to 1,
   white smoke rises, and the strip turns to white ash that crumbles and falls. floor(x) is the height of whatever is below, where the ash lands.
   el holds the strip and the ash; put it behind the front jaw of the tongs. shade darkens the picture, as a camera or an eye does in front of
   such a bright light; put it over everything else, and put light on top of it. The light swells and dims slowly and never flashes. */
M.ribbon=function(o={}){
  const L=o.length||90, w=o.w||7, el=make("g",{}), light=make("g",{}), id=uid(), defs=make("defs",{},el), metal=make("g",{},el), dark=o.line||"#3b332e", round={fill:"none","stroke-linecap":"butt","stroke-linejoin":"round"};
  const back=make("path",{...round,stroke:dark,"stroke-width":w+2.6},metal), face=make("path",{...round,stroke:"#c2cbd3","stroke-width":w},metal), shineL=make("path",{...round,stroke:"#f4f8fa","stroke-width":w*.2},metal), shineD=make("path",{...round,stroke:"#929ea8","stroke-width":w*.34},metal);
  const hang=make("path",{fill:"#fbfaf7",stroke:"#8d8a84","stroke-width":1.1,"stroke-linejoin":"round"},el), bits=make("g",{},el), shade=make("rect",{x:-2000,y:-2000,width:5000,height:5000,fill:"#0b1626",opacity:0});
  const rad=(n,S)=>{ const g=make("radialGradient",{id:id+n},make("defs",{},light)); S.forEach(([u,c,a])=>make("stop",{offset:u,"stop-color":c,"stop-opacity":a},g)); return `url(#${id+n})`; };
  const smoke=Array.from({length:44},()=>({e:make("circle",{fill:rad.s||(rad.s=rad("s",[[0,"#eef3f7",.5],[.55,"#dfe7ee",.2],[1,"#dfe7ee",0]])),r:0},light),on:0})), halo=make("circle",{fill:rad("h",[[0,"#ffffff",.95],[.12,"#f4f9ff",.7],[.34,"#cfe4ff",.26],[.7,"#a9cdff",.07],[1,"#a9cdff",0]]),r:0},light), rays=make("path",{fill:"#fff",opacity:0},light), core=make("path",{fill:"#fff"},light), spark=make("path",{fill:"none",stroke:"#fff","stroke-width":1.7,"stroke-linecap":"round"},light);
  const pt=u=>[Math.sin(u*2.7+.2)*w*.75-Math.sin(.2)*w*.75,u*L]; let t=0, glow=0, seed=3, fell=0, owedS=0, owedP=0, lastX=null, lastY=null; const A=[], sparks=Array.from({length:14},()=>({on:0})), rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  /* a rough scrap of ash along the strip, from u0 to u1 */
  const rough=(u0,u1,thin)=>{ const n=Math.max(2,Math.round((u1-u0)*L/3.2)), a=[], b=[]; for(let i=0;i<=n;i++){ const u=lerp(u0,u1,i/n), [x,y]=pt(u), q=Math.round(u*L/3.2), c=Math.sin(u*9)*2.6*thin, h=w*(.42+.42*hash(q+3))*(1-.2*thin); a.push([x+c-h,y]); b.unshift([x+c+h+hash(q+20)*.8,y+hash(q)*.9]); } return a.concat(b); };
  /* soft, crumbly edges: magnesium oxide is a white powder that barely holds together */ const path=P=>{ const n=P.length, m=i=>{ const a=P[i%n], b=P[(i+1)%n]; return `${f1((a[0]+b[0])/2)} ${f1((a[1]+b[1])/2)}`; }; return "M"+m(n-1)+P.map((p,i)=>`Q${f1(p[0])} ${f1(p[1])} ${m(i)}`).join("")+"Z"; };
  const api={el,light,shade,get glow(){ return glow; },get fallen(){ return A.length; },get end(){ return api._end; },clear(){ A.forEach(a=>a.e.remove()); A.length=0; fell=0; glow=0; smoke.forEach(p=>p.on=0); sparks.forEach(p=>p.on=0); },
    draw(s){ const dt=clamp(s.dt||0,0,.05), b=clamp(s.burn||0,0,1), at=s.at||[0,0], q=(s.angle||0)*Math.PI/180, C=Math.cos(q), S=Math.sin(q), put=p=>[at[0]+p[0]*C-p[1]*S,at[1]+p[0]*S+p[1]*C], u=1-b*.93, lit=!!s.lit&&b<1; t+=dt; glow+=((lit?1:0)-glow)*Math.min(1,dt*(lit?3.2:2)); const tf=`translate(${f1(at[0])} ${f1(at[1])}) rotate(${f1(s.angle||0)})`; metal.setAttribute("transform",tf); hang.setAttribute("transform",tf);
      const P=[]; for(let i=0;i<=16;i++) P.push(pt(u*i/16)); const d=curve(P); face.setAttribute("d",d); back.setAttribute("d",curve(P.map((p,i)=>i===16?[p[0],p[1]+1.3]:p))); const off=k=>curve(P.map(p=>[p[0]+w*k,p[1]])); shineL.setAttribute("d",off(-.28)); shineD.setAttribute("d",off(.33));
      const [ex,ey]=put(pt(u)); api._end=[ex,ey];
      /* ash hangs under the light for a moment, then a piece breaks off */
      const low=1-fell; let hangTo=low; if(b>0&&low-u>(.14+.07*Math.abs(hash(A.length)))||(b>=1&&low-u>.02)){ const cut=b>=1?u+.004:lerp(u,low,.42), Q=rough(cut,low,1), m=[(Q[0][0]+Q[Q.length-1][0])/2,pt((cut+low)/2)[1]], at0=put(m), e=make("path",{d:path(Q.map(p=>[p[0]-m[0],p[1]-m[1]])),fill:"#fbfaf7",stroke:"#8d8a84","stroke-width":1.1,"stroke-linejoin":"round"},bits); A.push({e,x:at0[0],y:at0[1],a:s.angle||0,vx:hash(A.length+2)*16,vy:0,w:hash(A.length+5)*150,on:1,half:(low-cut)*L/2}); hangTo=cut; fell=1-cut; }
      hang.setAttribute("display",hangTo-u>.01?"inline":"none"); if(hangTo-u>.01) hang.setAttribute("d",path(rough(u,hangTo,.6)));
      for(const a of A){ if(a.on){ a.vy+=(420-a.vy*1.6)*dt; a.vx+=Math.sin(t*5+a.half)*40*dt; a.x+=a.vx*dt; a.y+=a.vy*dt; a.a+=a.w*dt; let f=(s.floor?s.floor(a.x):1e9)-4.6; for(const z of A) if(z!==a&&!z.on&&Math.abs(z.x-a.x)<(a.half+z.half)*.7) f=Math.min(f,z.y-3.6); if(a.y>f){ a.y=f; a.on=0; a.a=Math.round((a.a-90)/180)*180+90+hash(a.half)*14; } a.e.setAttribute("transform",`translate(${f1(a.x)} ${f1(a.y)}) rotate(${f1(a.a)})`); } }
      /* the light: it breathes slowly, less than a tenth up and down */
      const k=glow*(1+.06*flow1(t*2.3)+.03*flow1(t*5.1+9)), on=glow>.02; shade.setAttribute("opacity",(.6*Math.min(1,glow*1.1)).toFixed(3)); halo.setAttribute("r",on?f1(Math.max(.1,150*k)):0); halo.setAttribute("cx",f1(ex)); halo.setAttribute("cy",f1(ey)); halo.setAttribute("opacity",Math.min(1,glow*1.2).toFixed(2));
      let R=""; for(let i=0;i<8;i++){ const a=i*TAU/8+.2+flow1(t*.6+i*7)*.05, l=(i%2?26:46)*k*(1+.16*flow1(t*3+i*13)), z=1.7*k; R+=`M${f1(ex+Math.cos(a)*l)} ${f1(ey+Math.sin(a)*l)}L${f1(ex-Math.sin(a)*z)} ${f1(ey+Math.cos(a)*z)}L${f1(ex+Math.sin(a)*z)} ${f1(ey-Math.cos(a)*z)}Z`; } rays.setAttribute("d",R); rays.setAttribute("opacity",(glow*.75).toFixed(2));
      /* a short, white flame that licks upward around the end of the strip */
      const H=30*k, W=10*k, sw=flow1(t*4.2)*4*k, sx=flow1(t*3.1+4)*3*k; core.setAttribute("d",on?`M${f1(ex-W)} ${f1(ey+2)}C${f1(ex-W*1.15+sx)} ${f1(ey-H*.4)} ${f1(ex-W*.3+sw)} ${f1(ey-H*.6)} ${f1(ex+sw)} ${f1(ey-H)}C${f1(ex+W*.4+sw)} ${f1(ey-H*.55)} ${f1(ex+W*1.2+sx)} ${f1(ey-H*.35)} ${f1(ex+W)} ${f1(ey+2)}C${f1(ex+W*.8)} ${f1(ey+W)} ${f1(ex-W*.8)} ${f1(ey+W)} ${f1(ex-W)} ${f1(ey+2)}Z`:"M0 0"); core.setAttribute("opacity",glow.toFixed(2));
      owedP+=lit?dt*7:0; if(owedP>1){ owedP--; const p=sparks.find(z=>!z.on), a=rnd()*TAU; if(p) Object.assign(p,{on:1,u:0,x:ex,y:ey,vx:Math.cos(a)*(40+rnd()*70),vy:Math.sin(a)*(40+rnd()*60)-20}); }
      let D=""; for(const p of sparks){ if(!p.on) continue; p.u+=dt*2.4; if(p.u>1){ p.on=0; continue; } p.vy+=150*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; const l=.035*(1-p.u); D+=`M${f1(p.x)} ${f1(p.y)}l${f1(-p.vx*l-.01)} ${f1(-p.vy*l)}`; } spark.setAttribute("d",D||"M0 0"); spark.setAttribute("opacity",D?1:0);
      const go=lastX==null||!dt?0:Math.hypot(ex-lastX,ey-lastY); owedS+=lit?dt*10+Math.min(2,go/20):0; const N0=Math.floor(owedS); for(let i=0;i<N0;i++){ owedS--; const p=smoke.find(z=>!z.on), w=(i+rnd())/N0; if(p) Object.assign(p,{on:1,u:0,x:lerp(lastX==null?ex:lastX,ex,w)+(rnd()-.5)*8,y:lerp(lastY==null?ey:lastY,ey,w)-13-rnd()*7,vx:go&&dt?(ex-lastX)/dt*.45:0,k:.75+rnd()*.6,dim:1/(1+go*.22),p:rnd()*20}); } lastX=ex; lastY=ey;
      for(const p of smoke){ if(!p.on) continue; p.u+=dt*.46; if(p.u>1){ p.on=0; p.e.setAttribute("r",0); continue; } p.y-=dt*(104-40*p.u)*p.k; p.vx*=Math.exp(-dt*2.2); p.x+=(p.vx+flow1(p.y*.018+t*.3+p.p*.05)*30*(.4+1.6*p.u))*dt; p.e.setAttribute("cx",f1(p.x)); p.e.setAttribute("cy",f1(p.y)); p.e.setAttribute("r",f1(8+36*p.u*p.k)); p.e.setAttribute("opacity",(smooth(p.u*15)*(1-p.u)*p.dim).toFixed(2)); }
      return api; }};
  return api; };

/* ---------------- strip ----------------
   A strip of metal with its middle at 0,0. As left goes from 1 to 0 its edges are eaten away and it gets thin, pitted and short.
   coat (0 to 1) lets a rough layer of another metal grow on it: {coatColor}. edge(u) is a point on its outline, u from 0 to 1, for fizz. */
const METAL={Mg:["#98a2aa","#ffffff","#c3cad0","#5f6a73"],Zn:["#7f8b96","#e3e9ee","#a3afba","#4c5761"],Cu:["#a8551f","#ffd2b0","#d97b3f","#7a3b12"],Fe:["#5f676e","#c9d0d6","#868f97","#3c4349"],Al:["#a7b0b8","#ffffff","#d3d9de","#6b757e"],Ag:["#a9aeb3","#ffffff","#dadee1","#6d747a"]};
M.strip=function(o={}){
  const W=o.w||16, H=o.h||56, C=Array.isArray(o.metal)?o.metal:METAL[o.metal||"Zn"], ink=o.line||"#3b332e", id=uid(), el=make("g",{}), defs=make("defs",{},el), sd=o.seed||2; gradient(defs,id,{x1:0,x2:1,y1:0,y2:.35},[[0,C[0]],[.3,C[1]],[.62,C[2]],[1,C[0]]]);
  const grow=make("path",{fill:o.coatColor||"#b0572a",stroke:mix(o.coatColor||"#b0572a","#1b0f08",.45),"stroke-width":1.1,"stroke-linejoin":"round",display:"none"},el), body=make("path",{fill:`url(#${id})`,stroke:ink,"stroke-width":1.7,"stroke-linejoin":"round"},el), pits=make("path",{fill:C[3],opacity:.7},el), glint=make("path",{fill:"none",stroke:"#fff","stroke-width":W*.1,"stroke-linecap":"round",opacity:.9},el), CC=o.coatColor||"#b0572a", crust=make("path",{fill:CC},el), crumbs=make("path",{fill:mix(CC,"#1b0f08",.2)},el), light=make("path",{fill:mix(CC,"#ffd9b8",.24)},el);
  let P=[], h2=H/2, w2=W/2; const api={el,half:[W/2,H/2],edge(u){ const n=P.length; if(!n) return [0,0]; const q=((u%1)+1)%1*n, i=Math.floor(q), a=P[i], b=P[(i+1)%n]; return [lerp(a[0],b[0],q-i),lerp(a[1],b[1],q-i)]; },
    draw(q={}){ const f=clamp(q.left==null?1:q.left,0,1), e=1-f, k=clamp(q.coat||0,0,1); el.setAttribute("display",f<.012?"none":"inline"); if(f<.012) return api; w2=W/2*Math.pow(f,.62); h2=q.from!=null?H/2:H/2*Math.pow(f,.38); api.half=[w2,h2]; P=[]; const rough=smooth(e*2.2)*Math.min(2.4,w2*.5), n=Math.max(4,Math.round(H/6)), m=2, part=q.from!=null, T=Math.tan(q.tilt||0), line0=x=>q.from-x*T, add=(x,y,i)=>{ const wet=!part||y>line0(x); P.push(wet?[x+hash(i*3.1+sd)*rough,y+hash(i*5.7+sd)*rough]:[Math.abs(x)>=w2-.01?Math.sign(x)*W/2:x,y]); }; let i=0;
      for(let a=0;a<n;a++) add(-w2,lerp(-h2,h2,a/n),i++); for(let a=0;a<m;a++) add(lerp(-w2,w2,a/m),h2,i++); for(let a=0;a<n;a++) add(w2,lerp(h2,-h2,a/n),i++); for(let a=0;a<m;a++) add(lerp(w2,-w2,a/m),-h2,i++);
      body.setAttribute("d",soft(P,lerp(.6,2.6,smooth(e*3)))); body.setAttribute("stroke-width",lerp(1,1.7,clamp(w2/5,0,1))); let D=""; for(let j=0;j<16;j++) if(e>.05+.05*j&&f>.06){ const x=hash(j+sd*2)*w2*.68, y=hash(j*2.3+sd)*h2*.86, z=(.7+1.1*Math.abs(hash(j+30)))*Math.min(1,(e-.05*j)*5); D+=`M${f1(x-z)} ${f1(y)}a${z.toFixed(2)} ${(z*.75).toFixed(2)} 0 1 0 ${(2*z).toFixed(2)} 0a${z.toFixed(2)} ${(z*.75).toFixed(2)} 0 1 0 ${(-2*z).toFixed(2)} 0Z`; } pits.setAttribute("d",D||"M0 0");
      glint.setAttribute("d",`M${f1(-w2*.45)} ${f1(-h2*.8)}V${f1(-h2*.15)}`); glint.setAttribute("opacity",(.85*(1-smooth(e*2.4))*(1-k)).toFixed(2));
      if(k>0){ /* a spongy layer: bumpy lobes along the edges, and a crust that spreads over the face until the first metal is hidden */ const y0=x=>q.from==null?-h2:line0(x)+3, th=o.thick||W*.55, Q=[], n2=Math.round(H/5), lobe=i=>th*k*(.32+.34*Math.abs(hash(i*.71+sd))+.3*Math.abs(hash(i*2.7+sd))); for(let a=0;a<=n2;a++) Q.push([-w2-(a?lobe(a):0),lerp(y0(-w2),h2,a/n2)]); for(let a=1;a<6;a++) Q.push([lerp(-w2,w2,a/6),h2+lobe(a+40)*.45]); for(let a=n2;a>=0;a--) Q.push([w2+(a?lobe(a+60):0),lerp(y0(w2),h2,a/n2)]); grow.setAttribute("d",soft(Q,3.4)); grow.setAttribute("display","inline");
        const F=[[-w2-.9,y0(-w2)]]; for(let a=1;a<8;a++){ const x=lerp(-w2,w2,a/8); F.push([x,y0(x)+3.5*hash(a+sd)]); } F.push([w2+.9,y0(w2)],[w2+.9,h2+.9],[-w2-.9,h2+.9]); crust.setAttribute("d",soft(F,1.5)); crust.setAttribute("display","inline"); crust.setAttribute("opacity",smooth(k*1.25).toFixed(2));
        let c="", l=""; const n3=Math.round(W*H/26); for(let j=0;j<n3;j++){ const q0=hash(j*1.3+9)*.5+.5; if(q0>k*1.25) continue; const x=hash(j*2.1+sd)*(w2-1), y=lerp(y0(x)+2,h2,Math.abs(hash(j*3.3+sd))), z=(1+1.7*Math.abs(hash(j+77)))*smooth((k*1.25-q0)*4+.25), e=`M${f1(x-z)} ${f1(y)}a${z.toFixed(2)} ${(z*.8).toFixed(2)} 0 1 0 ${(2*z).toFixed(2)} 0a${z.toFixed(2)} ${(z*.8).toFixed(2)} 0 1 0 ${(-2*z).toFixed(2)} 0Z`; if(j%3) c+=e; else l+=e; } crumbs.setAttribute("d",c||"M0 0"); light.setAttribute("d",l||"M0 0"); crumbs.setAttribute("display","inline"); light.setAttribute("display","inline"); } else [grow,crust,crumbs,light].forEach(e=>e.setAttribute("display","none"));
      return api; }};
  return api.draw(); };

/* ---------------- fizz ----------------
   Gas that forms on a solid in a liquid. Small bubbles grow where they start, stay a moment, let go, wobble up and get a little larger. At the
   surface they sit for a moment, drift to the glass and pop. A fast reaction makes foam, and the surface trembles. at(u) gives a point on the solid
   in the units of the vessel (u is a random number from 0 to 1). color: a tinted gas, such as brown NO2. */
M.fizz=function(o={}){
  const lq=o.liquid, V=inside(o.vessel,lq), el=make("g",{"data-fx":1}), line=o.line||"#3f8fd0", n=o.n||90, B=Array.from({length:n},()=>({e:make("circle",{fill:o.color||"#fff","fill-opacity":.62,stroke:line,"stroke-width":.85,r:0},el),g:make("circle",{fill:"#fff",r:0},el),on:0})); V.place(el); let seed=o.seed||13, owed=0, out=0; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  return {el,get gas(){ return out; },get busy(){ return B.some(b=>b.on); },clear(){ B.forEach(b=>{ b.on=0; b.e.setAttribute("r",0); b.g.setAttribute("r",0); }); out=0; owed=0; },draw(s){ const dt=clamp(s.dt||0,0,.05), rate=clamp(s.rate||0,0,1), wet=lq.full; if(!wet||!V.ready()) return this; const y0=lq.y; if(rate>.12&&dt&&rnd()<dt*26){ const [l,r]=lq.walls(y0+1); lq.poke(lerp(l+3,r-3,rnd()),(rnd()-.45)*2.6*rate); }
    owed+=dt*rate*(o.max||62); while(owed>1){ owed--; const b=B.find(q=>!q.on); if(!b||!s.at){ owed=0; break; } const u=rnd(), p=s.at(u); if(p[1]<y0+3) continue; Object.assign(b,{on:1,u,g0:0,x:p[0],y:p[1],vx:0,vy:0,p:rnd()*20,R:(1+rnd()*1.35)*lerp(.85,1.25,rate)*(o.size||1),hold:lerp(1.1,.18,Math.sqrt(rate))*(.5+rnd())}); }
    for(const b of B){ if(!b.on) continue; b.p+=dt;
      if(b.on===1){ b.g0+=dt/b.hold; b.r=b.R*Math.sqrt(Math.min(1,b.g0)); if(s.at&&rate>0){ const p=s.at(b.u); b.x=p[0]; b.y=p[1]; } if(b.g0>=1||!rate){ b.on=2; b.vx=(rnd()-.5)*22; } }
      else if(b.on===2){ b.vy+=((-38-b.R*17)-b.vy)*Math.min(1,dt*5); b.vx+=(Math.sin(b.p*7+b.R*9)*15-b.vx)*Math.min(1,dt*4); b.x+=b.vx*dt; b.y+=b.vy*dt; b.r=Math.min(b.R*1.4,b.r+dt*.5); const [l,r]=lq.walls(b.y); b.x=clamp(b.x,l+b.r+1.4,r-b.r-1.4); if(b.y-b.r*.6<lq.at(b.x)){ b.on=3; b.t=.14+rnd()*lerp(.35,1.1,rate); out+=b.R*b.R*b.R; } }
      else { /* on the surface: half out of the water, pulled toward the glass and toward the others */ b.t-=dt; const [l,r]=lq.walls(y0+2), m=(l+r)/2; b.x=clamp(b.x+Math.sign(b.x-m+.01)*dt*9,l+b.r+1,r-b.r-1); for(const q of B) if(q!==b&&q.on===3&&Math.abs(q.x-b.x)<(q.r+b.r)*.8&&q.x!==b.x) b.x+=Math.sign(b.x-q.x)*dt*14; b.x=clamp(b.x,l+b.r+1,r-b.r-1); b.y=lq.at(b.x)-b.r*.15; if(b.t<0){ b.on=0; if(b.R>1.5) lq.poke(b.x,b.R*.35); } }
      const a=b.on?b.r:0; if(b.on) b.y=Math.min(b.y,V.floor(b.x)-b.r*.6); b.e.setAttribute("r",f1(a)); b.e.setAttribute("cx",f1(b.x)); b.e.setAttribute("cy",f1(b.y)); b.g.setAttribute("r",a>1.3?f1(a*.28):0); b.g.setAttribute("cx",f1(b.x-a*.35)); b.g.setAttribute("cy",f1(b.y-a*.35)); }
    return this; }}; };

/* ---------------- filter ----------------
   A mixture in a funnel with filter paper (EQ.funnel with paper: true). vessel = the group with the drawing, item = the drawing. The wet paper lets
   what is inside show through. draw({dt, add, solid}): add = how much comes in each second, where 1 fills the paper; solid = the share of the solid
   that comes with it, 0 to 1. The liquid runs out faster when the paper is full and slower as the solid builds up. Returns out, the flow at the
   stem each second. inlet is a group for the stream that is poured in: it passes behind the front of the rim. */
M.filter=function(o){
  const g=o.vessel, cone=[...g.querySelectorAll("path")].find(e=>/^#fdfcf8$/i.test(e.getAttribute("fill"))), lip=[...g.querySelectorAll("ellipse")].find(e=>/^#cbc5b6$/i.test(e.getAttribute("fill"))), cx=+lip.getAttribute("cx"), top=+lip.getAttribute("cy"), RX=+lip.getAttribute("rx"), RY=+lip.getAttribute("ry"), P=cone.getAttribute("d").match(/-?[\d.]+/g).map(Number), apex=P[5]-.5, D=apex-top, c=o.solid||"#ffd43b", water=o.color||"#8fc7ec", id=uid(), k=RX/72;
  const el=make("g",{}), defs=make("defs",{},el), cp=make("clipPath",{id},defs), co=make("clipPath",{id:id+"o"},defs), cu=make("clipPath",{id:id+"u"},defs); make("path",{d:cone.getAttribute("d")},cp); make("ellipse",{cx,cy:top,rx:RX-.6,ry:RY-.6},cp); make("ellipse",{cx,cy:top,rx:RX-.6,ry:RY-.6},co); make("path",{d:`M${f1(cx-RX)} ${f1(top)}A${RX} ${RY} 0 0 0 ${f1(cx+RX)} ${f1(top)}L${f1(cx+3)} ${f1(apex+2)}H${f1(cx-3)}Z`},cu);
  el.setAttribute("clip-path",`url(#${id})`); lip.nextElementSibling.after(el); /* what goes in passes in front of the back of the rim and behind the front of it */
  const rims=[...g.querySelectorAll("ellipse")].filter(e=>e.getAttribute("fill")==="none"), inlet=make("g",{}); if(!rims.length) throw new Error("the rim of the funnel has changed"); rims[0].before(inlet); rims.forEach((e,layer)=>{ if(e.getAttribute("fill")!=="none") return; /* the two halves overlap a little, the light line more than the dark one, so that no seam shows */
    const q=n=>+e.getAttribute(n), over=layer?.09:.03, half=up=>{ const X=q("rx")*Math.cos(over), Y=q("ry")*Math.sin(over)*(up?1:-1), p=make("path",{d:`M${(q("cx")-X).toFixed(2)} ${(q("cy")+Y).toFixed(2)}A${q("rx")} ${q("ry")} 0 1 ${up} ${(q("cx")+X).toFixed(2)} ${(q("cy")+Y).toFixed(2)}`}); [...e.attributes].forEach(z=>{ if(!/^(cx|cy|rx|ry)$/.test(z.name)) p.setAttribute(z.name,z.value); }); return p; }; inlet.before(half(1)); e.replaceWith(half(0)); });
  const wall=make("g",{"clip-path":`url(#${id}u)`},el), hole=make("g",{"clip-path":`url(#${id}o)`},el), damp=make("path",{fill:"#7c96a6",opacity:.2},wall), fillW=make("path",{fill:water,opacity:.42},wall), stain=make("path",{fill:c,opacity:0},wall), cake=make("path",{fill:mix(c,"#5b4a10",.08),stroke:mix(c,"#1c2b3a",.4),"stroke-width":.9*k,"stroke-linejoin":"round",opacity:.82},wall), grit=make("path",{fill:"none",stroke:mix(c,"#1c2b3a",.38),"stroke-width":1.5*k,"stroke-linecap":"round",opacity:.75},wall), front=make("path",{fill:"none",stroke:"#3f8fd0","stroke-width":1.3*k,opacity:.55},wall);
  const back=make("path",{fill:c,opacity:0},hole), surf=make("ellipse",{stroke:"#3f8fd0","stroke-width":1.3*k},hole), gleam=make("path",{fill:"none",stroke:"#fff","stroke-width":1.4*k,"stroke-linecap":"round",opacity:.7},hole);
  let v=0, s=0, high=0, t=0, wave=0, cloud=0, out=0; const at=h=>apex-D*h, rx=h=>RX*h, ry=h=>RY*h, arc=(h,dy=0)=>`A${f1(rx(h))} ${f1(ry(h))} 0 0 0 `;
  const wedge=(h,w)=>{ const y=at(h), n=22, Q=[]; for(let i=0;i<=n;i++){ const a=Math.PI*(1-i/n); Q.push([cx+rx(h)*Math.cos(a),y+ry(h)*Math.sin(a)+w*hash(i*2.3+4)*k]); } return curve(Q)+`L${f1(cx+2)} ${f1(apex+1)}H${f1(cx-2)}Z`; };
  return {el,inlet,get level(){ return Math.cbrt(v); },get solid(){ return s; },get liquid(){ return v; },land:()=>[cx,at(Math.max(.72,Math.cbrt(v)))+1],clear(){ v=s=high=cloud=out=0; },
    draw(q={}){ const dt=clamp(q.dt||0,0,.05), add=Math.max(0,q.add||0); t+=dt; v=Math.min(.96,v+add*dt); s=Math.min(1,s+(q.solid||0)*dt); cloud+=((add?1:0)-cloud)*Math.min(1,dt*(add?3:.35)); wave+=((add?1:0)-wave)*Math.min(1,dt*3); const h0=Math.cbrt(v); out=v>0?Math.min(v/Math.max(dt,.001),(.012+.15*h0*h0)/(1+1.4*s)):0; v=Math.max(0,v-out*dt); if(v<1e-4) v=0; const h=Math.cbrt(v), wet=h>.03; high=Math.max(high,h);
      damp.setAttribute("d",high>0?wedge(Math.min(1,high+.09),1.2):"M0 0"); stain.setAttribute("d",high>.05?wedge(high,1.6):"M0 0"); stain.setAttribute("opacity",(.55*smooth(s*1.6)).toFixed(3));
      const hc=.62*Math.cbrt(s*.9); cake.setAttribute("display",s>.01?"inline":"none"); grit.setAttribute("display",s>.01?"inline":"none"); if(s>.01){ cake.setAttribute("d",wedge(hc,2.4)); let G=""; for(let i=0;i<46;i++){ const a=Math.sqrt(.5+.5*hash(i+2)), hh=hc*a, x=cx+rx(hh)*.86*hash(i*3.1+1); G+=`M${f1(x)} ${f1(at(hh)+ry(hh)*.7)}h.01`; } grit.setAttribute("d",G); }
      fillW.setAttribute("display",wet?"inline":"none"); front.setAttribute("display",wet?"inline":"none"); surf.setAttribute("display",wet?"inline":"none"); gleam.setAttribute("display",wet&&h>.55?"inline":"none"); const y=at(h)+Math.sin(t*11)*.5*wave*k;
      back.setAttribute("d",`M${f1(cx-RX)} ${f1(top)}A${RX} ${RY} 0 0 1 ${f1(cx+RX)} ${f1(top)}L${f1(cx+rx(Math.max(.4,high)))} ${f1(at(high))}H${f1(cx-rx(Math.max(.4,high)))}Z`); back.setAttribute("opacity",(high>.4?.28*s*clamp(high*1.2,0,1):0).toFixed(3));
      if(wet){ const mixC=mix(water,c,clamp(cloud*.75+.12*s,0,.85)); fillW.setAttribute("fill",mixC); fillW.setAttribute("d",wedge(h,0)); surf.setAttribute("cx",cx); surf.setAttribute("cy",f1(y)); surf.setAttribute("rx",f1(rx(h))); surf.setAttribute("ry",f1(ry(h)*(1+.06*wave*Math.sin(t*13)))); surf.setAttribute("fill",mix(mixC,"#ffffff",.18)); const edge=mix("#3f8fd0",mix(mixC,"#1c2b3a",.35),clamp(cloud*.9+.2*s,0,1)); surf.setAttribute("stroke",edge); front.setAttribute("stroke",edge); front.setAttribute("d",`M${f1(cx-rx(h))} ${f1(y)}${arc(h)}${f1(cx+rx(h))} ${f1(y)}`); gleam.setAttribute("d",`M${f1(cx-rx(h)*.7)} ${f1(y-ry(h)*.35)}Q${f1(cx-rx(h)*.45)} ${f1(y-ry(h)*.66)} ${f1(cx-rx(h)*.15)} ${f1(y-ry(h)*.68)}`); }
      return {out,level:h,solid:s}; }}; };

/* ---------------- hot ----------------
   Makes a drawing of a metal object glow. el = the group with the drawing. heat (0 to 1) is how strongly it is heated and at = the middle of the
   hot place, in the units of the drawing. It warms up and cools down over several seconds. Metal starts to glow a dull red near 550 °C, is
   bright orange near 900 °C and yellow near 1,100 °C. max = the temperature at heat 1. */
const HOT=[[480,"#5b1a10",0],[600,"#8f1d10",.62],[750,"#cf2f12",.86],[900,"#f8641c",.94],[1050,"#ffa436",.97],[1200,"#ffe08a",1]];
M.heatColor=T=>{ if(T<=HOT[0][0]) return [HOT[0][1],0]; for(let i=1;i<HOT.length;i++) if(T<=HOT[i][0]){ const u=(T-HOT[i-1][0])/(HOT[i][0]-HOT[i-1][0]); return [mix(HOT[i-1][1],HOT[i][1],u),lerp(HOT[i-1][2],HOT[i][2],u)]; } return HOT[HOT.length-1].slice(1); };
M.hot=function(o){
  const id=uid(), max=o.max||1000, defs=make("defs",{},o.el), g=make("radialGradient",{id,gradientUnits:"userSpaceOnUse",cx:0,cy:0,r:60},defs), S=[0,.35,.65,1].map(u=>make("stop",{offset:u},g)), h=make("radialGradient",{id:id+"h"},defs), H=[[0,.55],[.4,.22],[1,0]].map(([u,a])=>make("stop",{offset:u,"stop-opacity":a},h)), mk=make("mask",{id:id+"m",maskUnits:"userSpaceOnUse",x:-900,y:-900,width:2400,height:2400},defs), glow=make("rect",{x:-900,y:-900,width:2400,height:2400,fill:`url(#${id})`,mask:`url(#${id}m)`});
  [...o.el.querySelectorAll("path,rect,circle,ellipse,polygon")].filter(e=>!e.closest("defs")&&!e.closest("mask")&&e.getAttribute("fill")&&e.getAttribute("fill")!=="none").forEach(e=>{ const c=e.cloneNode(); c.setAttribute("fill","#fff"); c.setAttribute("stroke","none"); c.removeAttribute("opacity"); const m=[]; for(let p=e.parentNode;p&&p!==o.el;p=p.parentNode) if(p.getAttribute&&p.getAttribute("transform")) m.unshift(p.getAttribute("transform")); if(m.length) c.setAttribute("transform",m.join(" ")+(e.getAttribute("transform")?" "+e.getAttribute("transform"):"")); mk.append(c); }); o.el.append(glow);
  const halo=make("ellipse",{fill:`url(#${id}h)`,rx:0,ry:0}); o.el.prepend(halo); let T=22, spread=0;
  return {el:glow,halo,get temperature(){ return T; },draw(s){ const dt=clamp(s.dt||0,0,.05), k=clamp(s.heat||0,0,1), to=22+(max-22)*k; T+=(to-T)*(1-Math.exp(-dt/(to>T?(o.warm||3.2):(o.cool||8)))); spread+=((k>0?1:.8)-spread)*(1-Math.exp(-dt/5)); const [x,y]=s.at||[0,0], R=(s.reach||60)*lerp(.55,1,spread); g.setAttribute("cx",f1(x)); g.setAttribute("cy",f1(y)); g.setAttribute("r",f1(R)); [1,.93,.74,.35].forEach((u,i)=>{ const [c,a]=M.heatColor(22+(T-22)*u); S[i].setAttribute("stop-color",c); S[i].setAttribute("stop-opacity",i===3?0:a.toFixed(3)); });
    const [c,a]=M.heatColor(T); H.forEach(e=>e.setAttribute("stop-color",c)); halo.setAttribute("cx",f1(x)); halo.setAttribute("cy",f1(y)); halo.setAttribute("rx",f1(R*.95)); halo.setAttribute("ry",f1(R*.5)); halo.setAttribute("opacity",(a*clamp((T-600)/400,0,1)).toFixed(3)); return T; }}; };

/* ---------------- match ----------------
   A wooden match. When lit turns true its head flares with a bright, spreading flame and a few sparks, then a steady flame walks down the stick and
   leaves it black and bent. When lit turns false it goes out with a red ember and a thin wisp of smoke. at = the lower end of the stick, which is held.
   head() is the point of the flame in the picture, to light a candle or a burner with. burnt = 0 to 1; use new M.match for a new match. */
M.match=function(o={}){
  const L=o.h||92, w=o.w||6.4, el=make("g",{}), stick=make("g",{},el), ink="#3b332e", id=uid(), defs=make("defs",{},el), max=.72;
  const wood=make("path",{fill:"#edcb94",stroke:ink,"stroke-width":1.7,"stroke-linejoin":"round"},stick), side=make("path",{fill:"#c4975c"},stick), grain=make("path",{fill:"none",stroke:"#a97b42","stroke-width":.8,"stroke-linecap":"round",opacity:.8},stick), black=make("path",{fill:"#3a2a20",stroke:ink,"stroke-width":1.7,"stroke-linejoin":"round"},stick), ember=make("path",{fill:"none",stroke:"#ff6a1f","stroke-width":2,"stroke-linecap":"round",opacity:0},stick), head=make("ellipse",{fill:"#d42f2f",stroke:ink,"stroke-width":1.7},stick), shine=make("path",{fill:"none",stroke:"#fff","stroke-width":1.5,"stroke-linecap":"round",opacity:.8},stick);
  const flame=M.flame({kind:"candle",h:o.flame||40,phase:o.phase||3}), fg=make("g",{},el); fg.append(flame.el); const burst=make("radialGradient",{id},defs); [[0,"#fff",1],[.25,"#fff3b0",.95],[.6,"#ffb02e",.55],[1,"#ff7a1a",0]].forEach(([u,c,a])=>make("stop",{offset:u,"stop-color":c,"stop-opacity":a},burst)); const flare=make("circle",{fill:`url(#${id})`,r:0},el), spark=make("path",{fill:"#ff9a1f"},el), wisp=make("g",{fill:"none",stroke:"#9aa3ab","stroke-linecap":"round",opacity:0},el), WS=[[9,.1],[5.4,.2],[2.4,.42]].map(([w,a])=>make("path",{"stroke-width":w,opacity:a},wisp));
  let burn=0, age=0, was=false, size=0, out=9, tip=[0,0], t0=0; const SP=Array.from({length:12},(_,i)=>({a:-Math.PI/2+hash(i+3)*1.9,v:70+70*Math.abs(hash(i+8))}));
  /* the stick bends where it has burned */
  const at=u=>{ const c=Math.max(0,u-(1-burn*max)), b=c*c*L*1.1; return [b,-u*L+b*.35]; }, tube=(a,b,W)=>{ const n=10, l=[], q=[]; for(let i=0;i<=n;i++){ const u=lerp(a,b,i/n), [x,y]=at(u), [x2,y2]=at(u+.02), d=Math.hypot(x2-x,y2-y)||1, nx=-(y2-y)/d, ny=(x2-x)/d, z=W(u)/2; l.push([x-nx*z,y-ny*z]); q.unshift([x+nx*z,y+ny*z]); } return l.concat(q).map((p,i)=>(i?"L":"M")+f1(p[0])+" "+f1(p[1])).join("")+"Z"; };
  const front=make("g",{}); front.append(flame.front); return {el,front,get burnt(){ return burn; },get lit(){ return was; },head:()=>tip,reset(){ burn=0; age=0; was=false; size=0; out=9; },draw(s){ const dt=clamp(s.dt||0,0,.05), lit=!!s.lit&&burn<1, [x,y]=s.at||[0,0], A=s.angle||0, q=A*Math.PI/180; t0+=dt; if(lit&&!was) age=0; if(!lit&&was) out=0; was=lit; age+=dt; out+=dt; if(lit) burn=Math.min(1,burn+dt/(o.seconds||16)); size+=((lit?1:0)-size)*Math.min(1,dt*(lit?7:9));
    const edge=1-burn*max; stick.setAttribute("transform",`translate(${f1(x)} ${f1(y)}) rotate(${f1(A)})`); wood.setAttribute("d",tube(0,1,()=>w)); side.setAttribute("d",`M${f1(w*.12)} 0H${f1(w*.4)}V${f1(-edge*L)}H${f1(w*.12)}Z`); grain.setAttribute("d",`M${f1(-w*.2)} ${f1(-L*.08)}V${f1(-edge*L*.45)}M${f1(-w*.05)} ${f1(-edge*L*.55)}V${f1(-edge*L*.85)}`);
    const go=burn>.004||age<9&&was; black.setAttribute("display",go?"inline":"none"); if(go) black.setAttribute("d",tube(Math.max(0,edge-.03),1,u=>w*lerp(1,.62,smooth((u-edge)*4)))); const [hx,hy]=at(1), done=smooth(burn*14); head.setAttribute("cx",f1(hx)); head.setAttribute("cy",f1(hy)); head.setAttribute("rx",f1(lerp(5.2,4,done))); head.setAttribute("ry",f1(lerp(6.6,4.9,done))); head.setAttribute("fill",mix("#d42f2f","#2e2521",done)); shine.setAttribute("d",`M${f1(hx-2.4)} ${f1(hy+1)}Q${f1(hx-2.6)} ${f1(hy-3)} ${f1(hx-.5)} ${f1(hy-4.2)}`); shine.setAttribute("opacity",f1(.8*(1-done*.7)));
    const [ex,ey]=at(edge), hot=Math.max(size,Math.max(0,1-out/2.2)); ember.setAttribute("d",`M${f1(ex-w*.35)} ${f1(ey)}H${f1(ex+w*.35)}`); ember.setAttribute("opacity",(burn>.02?hot*.9:0).toFixed(2));
    /* the flame stands straight up from the burning part, however the match is held */
    const C=Math.cos(q), S=Math.sin(q), put=([a,b])=>[x+a*C-b*S,y+a*S+b*C], mid=put(at(clamp(edge+.12,0,1))), k=age<.5&&lit?smooth(age/.12)*(1-smooth((age-.16)/.5)):0; tip=mid; fg.setAttribute("transform",`translate(${f1(mid[0])} ${f1(mid[1]+3)})`); fg.setAttribute("display",size>.03?"inline":"none"); front.setAttribute("transform",`translate(${f1(mid[0])} ${f1(mid[1]+3)})`); flame.draw({t:s.t==null?t0:s.t,size:Math.max(.02,size*(1+.25*k)*(1-.25*smooth((burn-.8)*5))),inside:size>.03?s.inside:null,origin:[mid[0],mid[1]+3]});
    const hp=put([hx,hy]); flare.setAttribute("cx",f1(hp[0])); flare.setAttribute("cy",f1(hp[1]-3)); flare.setAttribute("r",f1(k*32)); let D=""; if(lit&&age<.6) SP.forEach(p=>{ const u=age/.6, d=p.v*age*(1-.4*u), l=11*(1-u); const X=hp[0]+Math.cos(p.a)*d, Y=hp[1]+Math.sin(p.a)*d+60*age*age, C=Math.cos(p.a), Z=Math.sin(p.a), b=1.5*(1-u); D+=`M${f1(X-C*l)} ${f1(Y-Z*l)}L${f1(X-Z*b)} ${f1(Y+C*b)}Q${f1(X+C*b*2)} ${f1(Y+Z*b*2)} ${f1(X+Z*b)} ${f1(Y-C*b)}Z`; }); spark.setAttribute("d",D||"M0 0"); spark.setAttribute("opacity",D?1:0);
    /* smoke after it goes out: a thin line that curls more the higher it gets */
    const sm=out<3.4&&burn>.01?smooth(out*2.5)*(1-smooth((out-1.4)/2)):0; wisp.setAttribute("opacity",sm.toFixed(2)); if(sm>0){ const P=[], H=Math.min(74,out*62), b=Math.max(0,out-1.6)*40; for(let i=0;i<=12;i++){ const v=lerp(b,H+b,i/12); P.push([hp[0]+Math.sin(v*.085-t0*3.2)*v*.09+flow1(v*.02-t0)*v*.08,hp[1]-3-v]); } WS.forEach((e,i)=>e.setAttribute("d",curve(P.slice(i<2?[4,2][i]:0)))); }
    return this; }}; };

/* ---------------- grains ----------------
   Grains that slide off the end of a scoop or a spoon, one after another, and land on a pile that the lab draws (EQ.pile or a solid in a dish).
   toY is a number, or a function of x for the top of the pile. A few grains bounce once. wide = how wide the pile is where they land. */
M.grains=function(o={}){
  const c=o.color||"#4a90d9", z=o.grain||1.7, el=make("g",{}), a=make("path",{fill:"none",stroke:mix(c,"#101820",.45),"stroke-width":z*2.1,"stroke-linecap":"round"},el), b=make("path",{fill:"none",stroke:c,"stroke-width":z*1.35,"stroke-linecap":"round"},el), G=Array.from({length:150},()=>({on:0})); let seed=o.seed||4, owed=0; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  return {el,get busy(){ return G.some(p=>p.on); },draw(s){ const dt=clamp(s.dt||0,0,.05), k=clamp(s.rate||0,0,1); owed+=dt*k*(o.max||95); let n=0, d=""; while(owed>1){ owed--; const p=G.find(q=>!q.on); if(p) Object.assign(p,{on:1,b:0,x:s.from[0]+(rnd()-.5)*(o.spread||7),y:s.from[1]+(rnd()-.5)*3,vx:(s.vx||0)*(.6+rnd()*.8)+(rnd()-.5)*12,vy:8+rnd()*18}); }
    for(const p of G){ if(!p.on) continue; p.vy+=900*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; const t=typeof s.toY==="function"?s.toY(p.x):s.toY; if(p.y>=t){ if(!p.b&&rnd()<.35){ p.b=1; p.y=t; p.vy=-(30+rnd()*45); p.vx=(rnd()-.5)*50; } else { p.on=0; n++; continue; } } d+=`M${f1(p.x)} ${f1(p.y)}v${f1(Math.min(3,Math.max(.01,p.vy*.006)))}`; }
    a.setAttribute("d",d||"M0 0"); b.setAttribute("d",d||"M0 0"); [a,b].forEach(e=>e.setAttribute("visibility",d?"visible":"hidden")); return {n}; }}; };

/* ---------------- dew ----------------
   Water from the air that forms on the outside of cold glass. First the glass turns misty, then small drops appear, grow and join their neighbors.
   A drop that gets heavy lets go, runs down in steps, collects what is in its way and leaves a clear track with a few beads. It only forms on the cold
   part: from = the height of the cold liquid's surface, to = the bottom. cold = 0 to 1, how fast it forms; at 0 it dries. */
M.dew=function(o){
  const V=inside(o.vessel,o.liquid), N=o.n||120, el=make("g",{"data-fx":1}), id=uid(), defs=make("defs",{},el), cp=make("clipPath",{id},defs), c=o.vessel.querySelector("g[clip-path]"), src=c&&o.vessel.querySelector("#"+CSS.escape(c.getAttribute("clip-path").match(/#([^)"']+)/)[1])+" > *"), area=src?src.cloneNode():null; if(area){ area.removeAttribute("id"); cp.append(area); el.setAttribute("clip-path",`url(#${id})`); }
  const fogG=gradient(defs,id+"f",{x1:0,x2:0,y1:0,y2:1},[[0,"#f4fafd",0],[.12,"#f4fafd",.6],[1,"#f4fafd",.78]],true), mk=make("mask",{id:id+"m",maskUnits:"userSpaceOnUse",x:-50,y:-50,width:900,height:900},defs); make("rect",{x:-50,y:-50,width:900,height:900,fill:"#fff"},mk); const tracks=make("path",{fill:"none",stroke:"#000","stroke-width":3.4,"stroke-linecap":"round","stroke-linejoin":"round"},mk), fog=make("rect",{x:-50,width:900,fill:`url(#${id}f)`,mask:`url(#${id}m)`,opacity:0},el);
  const D=Array.from({length:N},()=>({e:make("path",{fill:"#eaf6fd","fill-opacity":.8,stroke:"none"},el), u:make("path",{fill:"none",stroke:"#3f82b3","stroke-width":1.1,"stroke-linecap":"round",opacity:.85},el), g:make("path",{fill:"none",stroke:"#fff","stroke-width":1.4,"stroke-linecap":"round"},el),on:0})); o.vessel.append(el); let seed=o.seed||21, owed=0, mist=0, T=[], fell=0; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  return {el,get mist(){ return mist; },get run(){ return fell; },clear(){ D.forEach(d=>d.on=0); mist=0; T=[]; },draw(s){ const dt=clamp(s.dt||0,0,.05), k=clamp(s.cold||0,0,1); if(!V.ready()) return this; const y0=s.from==null?V.top:s.from, y1=s.to==null?V.bottom:s.to; mist=clamp(mist+dt*(k>0?k*.14*(1-mist):-.07),0,1); fogG.setAttribute("y1",f1(y0-10)); fogG.setAttribute("y2",f1(y1)); fog.setAttribute("y",f1(y0-10)); fog.setAttribute("height",f1(Math.max(1,y1-y0+14))); fog.setAttribute("opacity",(mist*.62).toFixed(3));
    owed+=mist>.25?dt*k*11:0; if(owed>1){ owed--; const d=D.find(q=>!q.on); if(d){ const y=lerp(y0+2,y1-6,Math.pow(rnd(),.85)), [l,r]=V.walls(y), x=lerp(l+4,r-4,rnd()); if(!D.some(q=>q.on&&Math.hypot(q.x-x,q.y-y)<q.r+1.6)) Object.assign(d,{on:1,x,y,r:.5,max:3.1+rnd()*2.1,go:0,vy:0,rate:.5+rnd(),stop:0,tr:null,p:rnd()*9}); } }
    for(const d of D){ if(!d.on) continue; if(!d.go){ d.r+=k>0?dt*k*.34*d.rate/(1+d.r*.25):-dt*.35; if(d.r<.4){ d.on=0; continue; } if(d.r>d.max){ d.go=1; d.tr={p:[[d.x,d.y]],a:1}; T.push(d.tr); } }
      else { d.stop-=dt; const want=d.stop>0?3:30+d.r*11; d.vy+=(want-d.vy)*Math.min(1,dt*(d.stop>0?9:4)); if(d.stop<-.35-.6*Math.abs(hash(d.p))){ d.stop=.12+.3*rnd(); d.p+=1.7; } d.y+=d.vy*dt; d.x+=flow1(d.y*.05+d.p*3)*9*dt; const [l,r]=V.walls(Math.min(d.y,y1-3)); d.x=clamp(d.x,l+d.r*.8,r-d.r*.8); const q=d.tr.p[d.tr.p.length-1]; if(d.y-q[1]>5){ d.tr.p.push([d.x,d.y]); d.r=Math.max(2.4,d.r-.035); } if(d.y+d.r>y1+1){ d.on=0; d.tr.done=1; fell++; continue; } }
      for(const q of D) if(q!==d&&q.on&&d.r>=q.r&&!q.go&&Math.hypot(q.x-d.x,q.y-d.y)<d.r+q.r*.8){ d.r=Math.min(5.8,Math.cbrt(d.r**3+q.r**3)); if(!d.go){ const w=q.r/(d.r+q.r); d.x+=(q.x-d.x)*w; d.y+=(q.y-d.y)*w; } q.on=0; } }
    D.forEach(d=>{ d.e.setAttribute("display",d.on?"inline":"none"); d.u.setAttribute("display",d.on?"inline":"none"); d.g.setAttribute("display",d.on&&d.r>1.7?"inline":"none"); if(!d.on) return; const r=d.r, st=d.go?1+Math.min(.7,d.vy*.011):1.06, x=d.x, y=d.y; /* flat drops on glass: uneven, heavier at the bottom, and long at the top while they run. The dark line is only on the lower edge, in shade */ const a1=.86+.2*Math.abs(hash(d.p+1)), a2=.86+.2*Math.abs(hash(d.p+2)), sk=r*.24*hash(d.p+3), n=d.go?.25:.55, hi=r*1.12*st; d.e.setAttribute("d",`M${f1(x-r*a1)} ${f1(y+r*.12)}C${f1(x-r*a1)} ${f1(y+r*1.3)} ${f1(x+r*a2)} ${f1(y+r*1.3)} ${f1(x+r*a2)} ${f1(y+r*.12)}C${f1(x+r*a2*.94)} ${f1(y-r*.7*st)} ${f1(x+sk+r*n)} ${f1(y-hi)} ${f1(x+sk)} ${f1(y-hi)}C${f1(x+sk-r*n)} ${f1(y-hi)} ${f1(x-r*a1*.94)} ${f1(y-r*.7*st)} ${f1(x-r*a1)} ${f1(y+r*.12)}Z`); d.u.setAttribute("d",`M${f1(x-r*a1*.8)} ${f1(y+r*.66)}Q${f1(x+r*.1)} ${f1(y+r*1.36)} ${f1(x+r*a2)} ${f1(y+r*.2)}`); d.g.setAttribute("d",`M${f1(x-r*.45)} ${f1(y+r*.1)}Q${f1(x-r*.45)} ${f1(y-r*.4)} ${f1(x-r*.1)} ${f1(y-r*.55)}`); });
    T.forEach(t=>{ if(t.done) t.a-=dt*.15*(k>0?1:2); }); T=T.filter(t=>t.a>0); tracks.setAttribute("d",T.map(t=>curve(t.p.length>1?t.p:[t.p[0],t.p[0]])).join("")||"M-40 -40"); return this; }}; };

/* ---------------- hot plate ----------------
   el = the group with the drawing (made with on: false), item = the drawing (it gives the knob). The knob turns at once, and the plate takes a few
   seconds to warm up and longer to cool down. warm = how hot the plate is, 0 to 1. */
M.hotplate=function(o){
  const {el,item}=o, P=[...el.querySelectorAll("path")], plate=P.find(e=>/^#6c757d$/i.test(e.getAttribute("fill"))), light=[...el.querySelectorAll("circle")].find(e=>/^#7a1515$/i.test(e.getAttribute("fill"))), [kx,ky]=item.knob, hand=[...el.querySelectorAll("line")].find(e=>Math.abs(+e.getAttribute("x1")-kx)<.6), id=uid(); let warm=0, turn=0;
  gradient(make("defs",{},el),id,{x1:0,x2:0,y1:0,y2:1},[[0,"#ffd8a8"],[1,"#ff922b"]]); const glow=plate.cloneNode(); glow.setAttribute("fill",`url(#${id})`); glow.setAttribute("opacity",0); plate.after(glow);
  return {get warm(){ return warm; }, draw(s){ const h=clamp(s.heat||0,0,1), dt=clamp(s.dt||0,0,.05); turn+=(h-turn)*(dt?Math.min(1,dt*14):1); warm=dt?warm+(h-warm)*(1-Math.exp(-dt/(h>warm?1.6:4))):warm; glow.setAttribute("opacity",smooth(warm*1.15).toFixed(3)); if(hand) hand.setAttribute("transform",`rotate(${f1(-215+250*turn+49.6)} ${kx} ${ky})`); if(light) light.setAttribute("fill",h>.01?"#ffe066":"#7a1515"); return this; }}; };

/* ---------------- swirl ----------------
   Moves a flask in small circles, seen from the side. The hand holds the neck, so the mouth stays
   under a buret and the base goes around. It starts and stops gently. Turn the flask by angle around its mouth and move it by x and y,
   and give push, stir and angle to its liquid, so the water climbs the side and turns. r = the size of the circle at the base, h = mouth to base. */
M.swirl=function(o={}){ const R=o.r||7, H=o.h||110; let a=0, v=0; const out={x:0,y:0,angle:0,push:0,stir:0,speed:0}; return {draw(s){ const dt=clamp(s.dt||0,0,.05), k=clamp(s.speed||0,0,1); v+=(k-v)*Math.min(1,dt*(k>v?4:2.6)); if(v<.002&&!k) v=0; a+=dt*(3.2+4.6*v)*(v>0?1:0); const m=smooth(v*1.4); out.x=R*.12*m*Math.sin(a+.8); out.y=-R*.16*m*(1-Math.cos(a)); out.angle=-Math.asin(clamp(R/H,0,.5))*180/Math.PI*m*Math.sin(a); out.push=-m*(26+44*v)*Math.sin(a-.35); out.stir=v*.62; out.speed=v; return out; }}; };

/* ---------------- rod ----------------
   A glass rod that circles in the liquid. The part under the surface is paler. item = EQ.stirRod(...). Its tip stays above the bottom and clear of the walls. */
M.rod=function(o){
  const {vessel:g,liquid:lq,item:d}=o, V=inside(g,lq), host=g.querySelector("g[clip-path]"), id=uid(), defs=make("defs",{},g), L=[.5,1].map((a,i)=>{ const c=make("clipPath",{id:id+i},defs), r=make("rect",{x:-300,width:900,height:900},c), w=make("g",{"clip-path":`url(#${id+i})`,opacity:a}), m=make("g",{},w); m.innerHTML=d.g; return {r,w,m}; }); (lq.front?lq.front():host).before(L[0].w); L[0].w.after(L[1].w); const [rx,ry]=d.tip; let a=0, v=0;
  const api={el:L.map(l=>l.w), tip:[0,0], get speed(){ return v; }, draw(s){ const dt=clamp(s.dt||0,0,.05); v+=((s.speed||0)-v)*Math.min(1,dt*3); a+=dt*v*6.2; if(lq.y==null) return v; const y1=lq.bottom-13, [l,r]=lq.walls(y1), mid=(l+r)/2, R=(r-l)*.23, len=ry-6, m=smooth(v*3.2); let bx=mid+R*Math.cos(a), by=y1+4*Math.sin(a), tx=mid+R*.85+R*.4*Math.cos(a), ty=by-len*.985+3*Math.sin(a); if(m<1&&V.ready()){ /* at rest it stands on the bottom and leans on the rim */ const w=(o.width||10)/2, x0=l+(r-l)*.52, y=lq.bottom-w*.6, [,rr]=V.walls(V.top+1), ang=Math.atan2(rr-w-1-x0,y-V.top); bx=lerp(x0,bx,m); by=lerp(y,by,m); tx=lerp(x0+len*Math.sin(ang),tx,m); ty=lerp(y-len*Math.cos(ang),ty,m); }
    const y0=lq.y, sx=tx+(bx-tx)*(y0-ty)/(by-ty), sy=lq.at(sx)||y0, deg=Math.atan2(tx-bx,by-ty)*180/Math.PI;
    L[0].r.setAttribute("y",f1(sy)); L[1].r.setAttribute("y",f1(sy-900)); L.forEach(q=>{ q.w.setAttribute("display",s.out?"none":"inline"); q.m.setAttribute("transform",`translate(${f1(bx)} ${f1(by)}) rotate(${deg.toFixed(2)}) translate(${-rx} ${-ry})`); }); api.tip=[bx,by]; return v; }}; return api; };

/* ---------------- powder ----------------
   A cube that melts: the volume left is 1 - melt, the corners go first, and it ends as a small smooth lump. Its middle is at 0,0.
   half = half of its width now. Copy it to the body that into.add() returns (hw and hh), so that it floats, stacks and sinks at its real size. */
M.ice=function(o={}){
  const s0=o.s||30, el=make("g",{}), id=uid(), st={"stroke-linejoin":"round","stroke-linecap":"round"}, seed=o.seed||1; gradient(make("defs",{},el),id,{x1:0,x2:0,y1:0,y2:1},[[0,"#f6fcff"],[1,"#c2e2fa"]]);
  const all=make("path",{...st,fill:"#e4f4ff",stroke:"#4dabf7","stroke-width":1.6},el), side=make("path",{fill:"#aed8f8"},el), face=make("path",{...st,fill:`url(#${id})`},el), edge=make("path",{...st,fill:"none",stroke:"#4dabf7","stroke-width":1.3},el), crack=make("path",{...st,fill:"none",stroke:"#8cc8f5","stroke-width":1.1},el), glint=make("path",{...st,fill:"none",stroke:"#fff"},el);
  const air=[0,1,2,3].map(i=>[hash(seed*7+i)*.26,hash(seed*11+i)*.26,.7+.5*Math.abs(hash(seed+i))]), dots=make("path",{fill:"#fff",stroke:"#8cc8f5","stroke-width":.7},el);
  const api={el,half:s0/2,draw(q={}){ const m=clamp(q.melt||0,0,1), f=Math.sqrt(1-m), s=s0*f, h=s/2; api.half=h; el.setAttribute("display",s<1.6?"none":"inline"); if(s<1.6) return api;
    const k=smooth(m*1.15), d=s*lerp(.17,.1,k), R=s*lerp(.1,.42,k), w=i=>hash(seed*5+i)*s*.05*k, a=-h, z=h, F=[[a+w(1),a+d+w(2)],[z-d+w(3),a+d+w(4)],[z-d+w(5),z+w(6)],[a+w(7),z+w(8)]];
    all.setAttribute("d",soft([[a+w(1),a+d+w(2)],[a+d+w(9),a+w(10)],[z+w(11),a+w(12)],[z+w(13),z-d+w(14)],[z-d+w(5),z+w(6)],[a+w(7),z+w(8)]],R)); face.setAttribute("d",soft(F,R*.9));
    const e=clamp(1-m*1.7,0,1); side.setAttribute("d",`M${f1(z-d)} ${f1(a+d*1.5)}L${f1(z-.8)} ${f1(a+R*.8)}V${f1(z-d-R*.7)}L${f1(z-d)} ${f1(z-R*.8)}Z`); side.setAttribute("opacity",e.toFixed(2)); edge.setAttribute("d",soft(F,R*.9)+`M${f1(z-d-R*.25)} ${f1(a+d+R*.25)}L${f1(z-R*.4)} ${f1(a+R*.4)}`); edge.setAttribute("opacity",e.toFixed(2));
    glint.setAttribute("d",`M${f1(a+s*.15)} ${f1(a+d+s*.34)}V${f1(a+d+s*.24)}Q${f1(a+s*.15)} ${f1(a+d+s*.13)} ${f1(a+s*.27)} ${f1(a+d+s*.13)}H${f1(a+s*.36)}`); glint.setAttribute("stroke-width",f1(Math.max(1.2,s*.08)));
    crack.setAttribute("d",`M${f1(s*.08)} ${f1(z-s*.14)}h${f1(s*.14)}M${f1(-s*.02)} ${f1(s*.02)}l${f1(s*.09)} ${f1(s*.07)}l${f1(-s*.02)} ${f1(s*.1)}`); crack.setAttribute("opacity",(.9*(1-k*.6)).toFixed(2));
    dots.setAttribute("d",s<9?"M0 0":air.map(([x,y,r])=>`M${f1(x*s-r)} ${f1(y*s+d*.4)}a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(2*r).toFixed(2)} 0a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(-2*r).toFixed(2)} 0`).join("")); return api; }};
  return api.draw(); };

/* ---------------- powder ----------------
   Grains that pour in, bounce off the walls and build a pile. The pile slumps when its sides get steeper than about 34 degrees, as a
   real pile of dry powder does. In water the grains slow down, wander and settle. amount goes up as grains land; it is an area in picture units.
   set(amount) starts with powder already there. */
M.powder=function(o={}){
  const V=inside(o.vessel,o.liquid), lq=o.liquid, c=o.color||"#f1f3f5", el=make("g",{}), K=56, H=new Float64Array(K), F=new Float64Array(K), X=new Float64Array(K), id=uid(), z=o.grain||1.5; V.place(el);
  const mix=(t,to)=>"#"+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*(1-t)+to*t).toString(16).padStart(2,"0")).join(""), dark=mix(.45,0), mid=mix(.2,0), lite=mix(.6,255);
  const clipG=make("g",{},el), cp=o.vessel.querySelector("g[clip-path]"); if(cp) clipG.setAttribute("clip-path",cp.getAttribute("clip-path")); const defs=make("defs",{},el), gr=gradient(defs,id,{x1:0,x2:0,y1:0,y2:1},[[0,mix(.35,255)],[.35,c],[1,mix(.2,0)]],true);
  const heap=make("path",{fill:`url(#${id})`,stroke:dark,"stroke-width":1.3,"stroke-linejoin":"round"},clipG), dot=(col,w)=>make("path",{fill:"none",stroke:col,"stroke-width":w,"stroke-linecap":"round"},clipG);
  const specks=[dot(mid,z*1.1),dot(lite,z*1.2),dot(dark,z*.8)], rim=[dot(dark,z*2.5),dot(c,z*1.6)], flyA=make("path",{fill:"none",stroke:dark,"stroke-width":z*2.1,"stroke-linecap":"round"},el), flyB=make("path",{fill:"none",stroke:c,"stroke-width":z*1.6,"stroke-linecap":"round"},el);
  let ok=false, dx=1, owed=0, amount=0, seed=o.seed||11, spots=null, fresh=1; const pool=Array.from({length:170},()=>({on:0})), rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  const start=()=>{ if(ok) return true; if(!V.ready()) return false; const [l,r]=V.walls(V.bottom-(V.bottom-V.top)*.08); dx=(r-l)/(K-1); for(let i=0;i<K;i++){ X[i]=l+i*dx; F[i]=V.floor(clamp(X[i],l+1,r-1))+1.6; } spots=Array.from({length:520},()=>({x:rnd(),y:V.bottom-Math.pow(rnd(),1.25)*(V.bottom-V.top)*.8,k:Math.floor(rnd()*3)})); return ok=true; };
  const top=x=>{ const u=clamp((x-X[0])/dx,0,K-1.001), i=Math.floor(u); return lerp(F[i]-H[i],F[i+1]-H[i+1],u-i); };
  const slump=n=>{ const m=Math.tan(34*Math.PI/180)*dx; for(let k=0;k<n;k++){ for(let e=0;e<2;e++) for(let j=0;j<K-1;j++){ const i=e?K-2-j:j, a=F[i]-H[i], b=F[i+1]-H[i+1], d=b-a; if(d>m){ const q=Math.min(H[i],(d-m)*.5); H[i]-=q; H[i+1]+=q; } else if(d<-m){ const q=Math.min(H[i+1],(-d-m)*.5); H[i+1]-=q; H[i]+=q; } } } };
  const land=(x,a)=>{ const u=clamp((x-X[0])/dx,0,K-1), i=Math.round(u); for(let k=-1;k<=1;k++) H[clamp(i+k,0,K-1)]+=a/dx*(k?.25:.5); amount+=a; fresh=1; };
  const paint=()=>{ const P=[]; let hi=1e9, any=0; for(let i=0;i<K;i++){ const y=F[i]-H[i]; if(H[i]>.25) any=1; hi=Math.min(hi,y); P.push([X[i],y+(H[i]>1.5?hash(i*3.7+1)*.8:0)]); } clipG.setAttribute("display",any?"inline":"none"); if(!any) return;
    heap.setAttribute("d",curve(P)+`L${f1(X[K-1]+4)} ${f1(P[K-1][1])}V${f1(V.bottom+6)}H${f1(X[0]-4)}V${f1(P[0][1])}Z`); gr.setAttribute("y1",f1(hi)); gr.setAttribute("y2",f1(Math.max(hi+12,V.bottom)));
    const D=["","",""]; spots.forEach(p=>{ const x=lerp(X[0]+2,X[K-1]-2,p.x), y=p.y; if(y>top(x)+2.4) D[p.k]+=`M${f1(x)} ${f1(y)}h.01`; }); specks.forEach((e,k)=>e.setAttribute("d",D[k]||"M0 0"));
    /* single grains along the top edge, so the pile does not look like a smooth shape */
    let q=""; for(let i=1;i<K-1;i++) if(H[i]>1.2&&hash(i*1.9)>-.35) q+=`M${f1(X[i]+hash(i)*1.4)} ${f1(F[i]-H[i]-.3+hash(i+9)*.8)}h.01`; rim.forEach(e=>e.setAttribute("d",q||"M0 0")); };
  const api={el,top,get width(){ let n=0; for(let i=0;i<K;i++) if(H[i]>.3) n++; return n*dx; },
    /* takes some of the pile away, from its whole surface, as when it dissolves */
    take(a){ a=Math.min(a,amount); let left=a; for(let n=0;n<4&&left>1e-6;n++){ let w=0; for(let i=0;i<K;i++) if(H[i]>0) w++; if(!w) break; const e=left/dx/w; for(let i=0;i<K;i++) if(H[i]>0){ const q=Math.min(H[i],e); H[i]-=q; left-=q*dx; } } amount=Math.max(0,amount-a); if(amount<.5) H.fill(0); fresh=1; return a; },
    get amount(){ return amount; },/* the amount that is still in the air */ get falling(){ return pool.filter(p=>p.on).length*(o.unit||7); },get busy(){ return pool.some(p=>p.on); },clear(){ H.fill(0); amount=0; pool.forEach(p=>p.on=0); fresh=1; },
    set(a){ if(!start()) return api; H.fill(0); amount=0; const m=(X[0]+X[K-1])/2; for(let i=0;i<40;i++){ land(m,a/40); slump(20); } slump(200); return api; },
    draw(s){ if(!start()) return 0; const dt=clamp(s.dt||0,0,.05), rate=clamp(s.rate||0,0,1), unit=o.unit||7; let got=0; owed+=dt*rate*105;
      while(owed>1){ owed--; const p=pool.find(q=>!q.on); if(!p) break; const w=(o.spread||9)*(.4+.6*rate); Object.assign(p,{on:1,x:s.from[0]+(rnd()-.5)*w,y:s.from[1]+rnd()*7,vx:(s.vx||0)+(rnd()-.5)*26,vy:30+rnd()*50,p:rnd()*6,wet:0,b:0}); }
      let d=""; const n=dt?Math.ceil(dt/.012):0, q=dt/(n||1);
      for(const p of pool){ if(!p.on) continue; for(let i=0;i<n&&p.on;i++){ p.p+=q*7; const under=lq&&lq.full&&p.y>lq.at(p.x);
          if(under){ if(!p.wet){ p.wet=1; if(rnd()<.16) lq.splash(p.x,.13); p.vy*=.35; } p.vy+=(78-p.vy)*Math.min(1,q*6); p.vx+=(Math.sin(p.p*.8)*20-p.vx)*Math.min(1,q*3); } else p.vy+=1000*q;
          p.x+=p.vx*q; p.y+=p.vy*q; if(p.y>V.top){ const [l,r]=V.walls(p.y); if(p.x<l+1){ p.x=l+1; p.vx=Math.abs(p.vx)*.4; } if(p.x>r-1){ p.x=r-1; p.vx=-Math.abs(p.vx)*.4; } }
          const t=top(p.x); if(p.y>=t&&p.y>V.top+8){ if(!p.wet&&!p.b&&rnd()<.3){ p.b=1; p.y=t-1; p.vy=-(40+rnd()*50); p.vx=(rnd()-.5)*90; } else { p.on=0; land(p.x,unit); got+=unit; } } }
        if(p.on) d+=`M${f1(p.x)} ${f1(p.y)}v${p.wet?.01:f1(Math.min(3,p.vy*.006))}`; }
      flyA.setAttribute("d",d||"M0 0"); flyB.setAttribute("d",d||"M0 0"); flyA.setAttribute("visibility",d?"visible":"hidden"); flyB.setAttribute("visibility",d?"visible":"hidden");
      if(fresh){ slump(6); paint(); if(!got) fresh=fresh>30?0:fresh+1; } return got; }};
  return api; };

/* ---------------- tipped ----------------
   A vessel that is being tilted to pour. The tip of its rim stays at the point `at`, and the vessel turns around it.
   item = the drawing from AS.LABEQ (it has lipL and lipR), liquid = its AS.MOVE.liquid. angle > 0 pours to the right, < 0 to the left.
   Returns {transform, lip, top}: put transform on the vessel's group and pass lip and top to stream.draw(). */
M.tipped=function(o){ const {item:v,liquid:lq,at,angle:a}=o, side=a>0?1:-1, L=side>0?v.lipR:v.lipL, F=side>0?v.lipL:v.lipR, q=a*Math.PI/180, C=Math.cos(q), Z=Math.sin(q), rim=v.w>60?3:2.2, tip=[L[0]+side*rim,L[1]-1.6], put=p=>[at[0]+(p[0]-tip[0])*C-(p[1]-tip[1])*Z,at[1]+(p[0]-tip[0])*Z+(p[1]-tip[1])*C];
  /* top = where the surface of the liquid meets the opening, and head = how far that is above the rim. flow makes the stream as thick as the water at the rim: pass it to stream.draw, and take the
     same flow out of the vessel. Keep the angle under tiltFor(level, lip) + 15 while there is liquid, because a vessel that is tipped faster would show more water at the rim than can pour. */
  const far=put([F[0]-side*rim,tip[1]]), sy=at[1]-(tip[0]*Z+tip[1]*C)+(lq&&lq.y||0), k=clamp((sy-at[1])/Math.min(-1,far[1]-at[1]),.03,.9), head=Math.max(0,at[1]+(put([L[0],L[1]+3])[1]-at[1])*.6-sy), W=o.width||13;
  return {head,flow:lq&&lq.y!=null&&head>.4?clamp(Math.pow(head*.95/W,2),.05,4):0,transform:`translate(${at[0].toFixed(1)} ${at[1].toFixed(1)}) rotate(${a.toFixed(2)}) translate(${(-tip[0]).toFixed(2)} ${(-tip[1]).toFixed(2)})`,lip:at,top:[lerp(at[0],far[0],k),lerp(at[1],far[1],k)],put,dir:side}; };

/* ---------------- stream ----------------
   Poured liquid. Short slices leave the lip and fall faster and faster, so the stream is wide at the top and thin at the bottom,
   its front end takes time to arrive, and its tail end falls away when the pour stops.
   from a tilted vessel: pass lip = the outer corner of the rim and top = the point of the opening that the water surface reaches, instead
   of from. The water then slides out through the opening, over the rim, and bends down. Put stream.spout in front of the tilted vessel. */
M.stream=function(o={}){
  const el=make("g",{"data-fx":"stream"}), c=o.color||"#b9dcf4", line=o.line||"#3f8fd0", W=o.width||13, G=o.gravity||1500, body=make("path",{fill:c,stroke:W<8?mix(c,line,.6):line,"stroke-width":W<8?.8:1.4,"stroke-linejoin":"round"},el), glint=make("path",{fill:"none",stroke:"#fff","stroke-width":1.8,"stroke-linecap":"round",opacity:.85},el);
  const spout=make("g",{"data-fx":1,display:"none"}), spA=make("path",{fill:c},spout), spB=make("path",{fill:"none",stroke:line,"stroke-width":1.4,"stroke-linecap":"round","stroke-linejoin":"round"},spout), spC=make("path",{fill:"none",stroke:"#fff","stroke-width":1.8,"stroke-linecap":"round",opacity:.8},spout);
  let S=[], t=0, k=0;
  function draw(s){ const dt=clamp(s.dt||0,0,.05), flow=clamp(s.flow||0,0,4), dir=(s.vx||s.lip&&s.top[0]-s.lip[0]||-1)<0?-1:1, [x0,y0]=s.lip?[s.lip[0]+dir*(3+W*.42*Math.sqrt(flow)),s.lip[1]+9]:s.from, vx=s.vx==null?0:s.vx; t+=dt;
    S.forEach(q=>q.age+=dt); if(flow>.01) S.unshift({age:0,flow,vx,x:x0,y:y0,k:k}); else k++;
    let hit=null; const v0=36, runs=[]; let run=null, join=0; if(s.lip) while(join<S.length-1&&S[join].k===k&&v0*S[join].age+G/2*S[join].age*S[join].age<9) join++;
    for(let i=0;i<S.length;i++){ const q=S[i]; q.py=q.y+v0*q.age+G/2*q.age*q.age; q.px=q.x+q.vx*q.age+Math.sin(t*9-q.age*26)*Math.min(1.6,q.age*7)*Math.min(1,W*W/130); const sp=v0+G*q.age; q.w=Math.max(1.5,W*Math.sqrt(q.flow)*Math.pow(v0/sp,.3)*(1+.1*Math.sin(q.age*46-t*20)));
      if(q.py>=s.toY){ if(!hit) hit={x:q.px,flow:q.flow}; if(run&&run.k===q.k){ const p=run[run.length-1], u=(s.toY-p.py)/Math.max(.1,q.py-p.py); run.push({px:lerp(p.px,q.px,u),py:s.toY+2,w:lerp(p.w,q.w,u)}); } S.length=i+1; break; }
      if(s.lip&&flow>.02&&q.k===k&&i<join) continue; /* the spout draws this part */ if(!run||run.k!==q.k){ run=[]; run.k=q.k; runs.push(run); } run.push(q); }
    if(S.length&&S[S.length-1].py>s.toY+60) S.pop();
    /* once the pour stops, the last water thins, pinches and breaks into drops */
    let d="", g=""; const parts=[]; runs.forEach(r=>{ if(r.k===k){ parts.push(r); return; } const cut=clamp(r[0].age/.2,0,1); let P=[]; r.forEach((q,i)=>{ const u=Math.min(1,(i+1)/7)*Math.min(1,(r.length-i)/3+.2), w=q.w*(.25+.75*u)*(1-cut*(.5+.5*Math.sin((q.age==null?r[Math.max(0,i-1)].age||0:q.age)*82))); if(w<.9){ if(P.length>1) parts.push(P); P=[]; return; } P.k=r.k; P.push({px:q.px,py:q.py,w:w*(1+.35*cut)}); }); if(P.length>1) parts.push(P); });
    parts.forEach(r=>{ if(r.length<2) return; const L=r.map(q=>[q.px-q.w/2,q.py]), R=r.map(q=>[q.px+q.w/2,q.py]).reverse(); const z=r[r.length-1], y=r[0], cap=`Q${f1(z.px)} ${f1(z.py+z.w*.5)} `, top=r.k===k?"":`Q${f1(y.px)} ${f1(y.py-y.w*.5)} ${f1(L[0][0])} ${f1(L[0][1])}`; d+=curve(L)+cap+curve(R).slice(1)+top+"Z"; const m=r.k===k?r.filter((q,i)=>(i>0||join)&&i<r.length*.7):[]; if(m.length>1) g+=curve(m.map(q=>[q.px-q.w*.2,q.py])); });
    body.setAttribute("d",d||"M0 0"); body.setAttribute("visibility",d?"visible":"hidden"); glint.setAttribute("d",g||"M0 0");
    const sp=s.lip&&flow>.02&&S.length>1; spout.setAttribute("display",sp?"inline":"none");
    if(sp){ /* the spout ends with the same points as the top of the stream, so the two join without a corner */
      const [lx,ly]=s.lip, [ax,ay]=s.top, near=S.slice(join,join+4).filter(q=>q.py!=null&&q.k===k&&q.py<s.toY); if(!near.length){ spout.setAttribute("display","none"); return hit; }
      const p=v=>f1(v), O=near.map(q=>[q.px+dir*q.w/2,q.py]), I=near.map(q=>[q.px-dir*q.w/2,q.py]), lean=(E,y)=>E.length>1?E[0][0]-(E[1][0]-E[0][0])/Math.max(.5,E[1][1]-E[0][1])*(E[0][1]-y):E[0][0], tail=E=>E.length>1?"L"+curve(E).slice(1):"L"+p(E[0][0])+" "+p(E[0][1]), out=O[0][0], inn=I[0][0], q=near[near.length-1], bend=ay+(ly-ay)*.12;
      const over=`M${p(ax)} ${p(ay)}Q${p(lean(O,bend))} ${p(bend)} ${p(out)} ${p(O[0][1])}`+tail(O), in0=`${p(inn)} ${p(I[0][1])}Q${p(lean(I,ly+1.5))} ${p(ly+1.5)} ${p(lx)} ${p(ly)}`, last=I[I.length-1];
      spA.setAttribute("d",over+`L${p(last[0])} ${p(last[1])}`+(I.length>1?"L"+curve([...I].reverse()).slice(1):"")+"L"+in0+"Z"); spB.setAttribute("d",over+"M"+in0+(I.length>1?"M"+curve(I).slice(1):"")); const g=near.map(q=>[q.px-q.w*.2,q.py]); spC.setAttribute("d",`M${p(lerp(ax,out,.5))} ${p(lerp(ay,ly,.36))}Q${p(lean(g,ay+7))} ${p(ay+7)} ${p(g[0][0])} ${p(g[0][1])}`+(g.length>1?"L"+curve(g).slice(1):"")); }
    return hit; }
  return {el,spout,draw,get busy(){ return S.length>0; },clear(){ S=[]; }}; };

/* ---------------- drip ----------------
   Drops from a buret, pipet or dropper. A drop swells at the tip, its neck stretches, it lets go, and it wobbles as it falls.
   rate is in drops per second. draw() returns {n, x} for the drops that landed in this frame, so the lab can add their volume. */
M.drip=function(o={}){
  const el=make("g",{"data-fx":"drip"}), R=o.r||4.4, c=o.color||"#b9dcf4", line=o.line||"#3f8fd0", G=o.gravity||1100, hang=make("path",{fill:c,stroke:line,"stroke-width":1.3,"stroke-linejoin":"round"},el);
  const pool=Array.from({length:8},()=>{ const g=make("g",{display:"none"},el); make("path",{d:"M0 -1.45C.35 -.8 .95 -.45 .95 .1A.95 .95 0 0 1 -.95 .1C-.95 -.45 -.35 -.8 0 -1.45Z",fill:c,stroke:line,"stroke-width":1.3,"vector-effect":"non-scaling-stroke"},g); make("ellipse",{cx:-.32,cy:.05,rx:.17,ry:.3,fill:"#fff",opacity:.9},g); return {g,on:0}; });
  let v=o.start||0; const res={n:0,x:0};
  function draw(s){ const dt=clamp(s.dt||0,0,.05), [x,y]=s.from; v+=dt*clamp(s.rate||0,0,8); if(!(s.rate>0)&&v>.35) v-=(v-.35)*Math.min(1,dt*2.5); /* closed: only a small drop stays at the tip */ res.n=0; res.x=x;
    if(v>=1){ v-=1; const d=pool.find(q=>!q.on); if(d) Object.assign(d,{on:1,x,y:y+R*1.75,vy:20,t:0}); }
    /* the last part of each drop's growth is the neck stretching */
    const k=v, r=R*Math.cbrt(.05+.95*k)*.97, neck=smooth((k-.72)/.28), cy=y+r*(.35+.55*k)+R*.55*neck, tw=o.tip||1.9, nw=lerp(tw,.5,neck);
    hang.setAttribute("display",k<.02&&!(s.rate>0)?"none":"inline"); hang.setAttribute("d",`M${f1(x-tw)} ${f1(y)}C${f1(x-tw)} ${f1(y+(cy-y)*.35)} ${f1(x-nw)} ${f1(cy-r*1.15)} ${f1(x-r*.72)} ${f1(cy-r*.55)}C${f1(x-r*1.25)} ${f1(cy+r*.05)} ${f1(x-r*.85)} ${f1(cy+r)} ${f1(x)} ${f1(cy+r)}C${f1(x+r*.85)} ${f1(cy+r)} ${f1(x+r*1.25)} ${f1(cy+r*.05)} ${f1(x+r*.72)} ${f1(cy-r*.55)}C${f1(x+nw)} ${f1(cy-r*1.15)} ${f1(x+tw)} ${f1(y+(cy-y)*.35)} ${f1(x+tw)} ${f1(y)}Z`);
    pool.forEach(d=>{ if(!d.on) return; d.t+=dt; d.vy+=G*dt; d.y+=d.vy*dt; if(d.y+R*.45>=s.toY){ d.on=0; res.n++; res.x=d.x; d.g.setAttribute("display","none"); return; } const q=.22*Math.exp(-d.t*5)*Math.cos(d.t*42); d.g.setAttribute("display","inline"); d.g.setAttribute("transform",`translate(${f1(d.x)} ${f1(d.y)}) scale(${(R*(1-q)).toFixed(2)} ${(R*(1+q)).toFixed(2)})`); });
    return res; }
  return {el,draw,get busy(){ return pool.some(d=>d.on); },reset(){ v=o.start||0; pool.forEach(d=>{ d.on=0; d.g.setAttribute("display","none"); }); }}; };

/* ---------------- bed ----------------
   The soft shadow where a heap meets the wall of a bowl or dish, so the heap does not look as if it floats. at = the middle of the bottom of the heap, w and h = the size of the heap. Put it under the heap. */
M.bed=function(o){ const el=make("g",{"data-fx":1}), [x,y]=o.at, one=(k,a)=>{ const W=o.w/2*k, H=o.h*k; make("path",{d:`M${f1(x-W)} ${f1(y+2)}C${f1(x-W*.6)} ${f1(y-H*.35)} ${f1(x-W*.42)} ${f1(y-H)} ${f1(x)} ${f1(y-H)}S${f1(x+W*.6)} ${f1(y-H*.35)} ${f1(x+W)} ${f1(y+2)}Q${f1(x)} ${f1(y+o.w*.12)} ${f1(x-W)} ${f1(y+2)}Z`,fill:"#4a3a28",opacity:a},el); }; one(1.26,.12); one(1.12,.16); return {el}; };

/* ---------------- steam ----------------
   The mist over hot water: soft puffs that leave the surface, rise, drift, spread and fade. rate 0 to 1. The bottom middle is at 0,0. */
M.steam=function(o={}){
  const el=make("g",{"data-fx":1}), W=o.w||90, H=o.h||95, c=o.color||"#b7cfdd", id=uid(), rg=make("radialGradient",{id},make("defs",{},el)); [[0,.36],[.4,.22],[.75,.07],[1,0]].forEach(([k,a])=>make("stop",{offset:k,"stop-color":c,"stop-opacity":a},rg));
  const P=Array.from({length:o.n||18},()=>make("ellipse",{fill:`url(#${id})`},el)); let t=0, amt=0;
  return {el,draw(s){ const dt=clamp(s.dt||0,0,.05); t+=dt; amt+=((s.rate||0)-amt)*Math.min(1,dt*1.6); P.forEach((e,i)=>{ const q0=t*.3+i/P.length, n=Math.floor(q0), q=q0-n, k=n*13+i, op=clamp(amt*1.3-Math.abs(hash(k+7))*.3,0,1)*smooth(q/.2)*Math.pow(1-q,1.2); e.setAttribute("display",op>.02?"inline":"none"); if(op<=.02) return;
      const r=W*(.13+.24*q)*(1+.2*hash(k+2)); e.setAttribute("cx",f1(hash(k)*W*.4+(noise(q*2.6-t*.35+i*.21)*W*.26+noise(t*.3)*W*.1)*q)); e.setAttribute("cy",f1(-H*(1-Math.pow(1-q,1.35)))); e.setAttribute("rx",f1(r*.86)); e.setAttribute("ry",f1(r*1.12)); e.setAttribute("opacity",op.toFixed(2)); }); }}; };

/* ---------------- flame ----------------
   Every part of the motion is smooth, with no sudden change in speed. Bulges start at the bottom and travel up each side on their own, growing as they go, so the tip whips and stretches while the base
   stays on the burner. Hot gas really does move this way. The shape flickers, but the brightness hardly changes, so nothing flashes.
   burner: air 1 is a steady blue flame with a sharp inner cone; air 0 is a tall, wavy yellow flame that glows because of hot soot.
   candle: a yellow flame, darker around the wick, with a little blue at the bottom. */
M.flame=function(o={}){
  const kind=o.kind||"burner", H0=o.h||(kind==="candle"?46:92), W0=o.w||H0*(kind==="candle"?.4:.38), el=make("g",{}), defs=make("defs",{},el), id=uid(), phase=o.phase||0;
  const glow=make("ellipse",{fill:`url(#${id}g)`},el), rg=make("radialGradient",{id:id+"g"},defs), gs=[[0,.5],[.45,.2],[1,0]].map(([k,a])=>make("stop",{offset:k,"stop-opacity":a},rg));
  const layer=()=>make("path",{"stroke-linejoin":"round"},el), outer=layer(), mid=layer(), core=layer(), sparks=[0,1].map(()=>make("path",{fill:"#ffc24a",stroke:"#e8730c","stroke-width":1.1,"stroke-linejoin":"round"},el));
  const g1=gradient(defs,id+"a",{x1:0,x2:0,y1:1,y2:0},[[0,"#fff"],[kind==="candle"?.24:.35,"#fff"],[1,"#fff"]]), g2=gradient(defs,id+"b",{x1:0,x2:0,y1:1,y2:0},[[0,"#fff"],[.45,"#fff"],[1,"#fff"]]);
  const g3=gradient(defs,id+"s",{x1:0,x2:0,y1:1,y2:0},[[.1,"#fff"],[.5,"#fff"],[.9,"#fff"]]);
  outer.setAttribute("fill",`url(#${id}a)`); mid.setAttribute("fill",`url(#${id}b)`);
  const mix=(a,b,u)=>"rgb("+[1,3,5].map(i=>Math.round(lerp(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),u))).join(",")+")";
  /* opening the air hole turns the flame blue from the bottom up; the color goes through near white, never through gray or brown */
  const PALE="#f4f0ff", shift=(a,b,u)=>u<.5?mix(a,PALE,u*2):mix(PALE,b,u*2-1), part=(u,i)=>smooth((u-i*.3)/.4);
  const paint=(g,yel,blu,u)=>[...g.children].forEach((s,i)=>{ const q=part(u,i); s.setAttribute("stop-color",shift(yel[i][0],blu[i][0],q)); s.setAttribute("stop-opacity",lerp(yel[i][1],blu[i][1],q).toFixed(2)); });
  const seed=phase*17.3+5, f2=v=>v.toFixed(2), wave=(s,t,T)=>flow1(1.25*s-1.25*T+seed)*1.0+Math.sin(TAU*(.72*T-.75*s)+phase)*.5+Math.sin(TAU*(.27*t-.2*s)+phase*2)*.25;
  const edge=(s,t,T,k)=>flow1(2.7*s-2.3*T+seed+k)*.7+Math.sin(TAU*(1.35*s-1.2*T)+k)*.42+flow1(4.6*s-3.5*T+seed+k*2)*.26;
  const line=P=>{ let d="M"+f2(P[0][0])+" "+f2(P[0][1]); for(let i=1;i<P.length-1;i++) d+="Q"+f2(P[i][0])+" "+f2(P[i][1])+" "+f2((P[i][0]+P[i+1][0])/2)+" "+f2((P[i][1]+P[i+1][1])/2); const z=P[P.length-1]; return d+"L"+f2(z[0])+" "+f2(z[1]); };
  /* half-width of a flame at height s (0 bottom, 1 tip); b = width at the bottom, p = height of the widest part */
  const half=(s,b,p)=>s<p?lerp(b,1,Math.sin(s/p*Math.PI/2)):Math.pow(Math.cos((s-p)/(1-p)*Math.PI/2),.86);
  const shape=(w,h,b,p,sway,t,r,y0,lick)=>{ const L=[],R=[],n=26; for(let i=0;i<=n;i++){ const s=i/n, x=wave(s,t,r)*sway*Math.pow(s,1.45), k=half(s,b,p)*w/2, e=(lick||0)*k*smooth(s/.35); const g=block?block.k*Math.exp(-Math.pow((s-block.at)/.13,2)):0, up=block&&s>block.at?block.k*smooth((s-block.at)/.2):0, j=1+up*.7; L.push([x-k-e*j*edge(s,t,r,90),-s*h+y0]); R.push([x+k+e*j*edge(s,t,r,170),-s*h+y0]); if(g){ L[i][0]-=g*block.w; R[i][0]+=g*block.w; } } return line(L)+"L"+line(R.reverse()).slice(1)+"Z"; };
  /* the front of the flame: a see-through copy that goes over a thing held in the flame, only where the thing is. inside = the outline of the thing as a path, in the numbers of the flame, or with origin = where the flame stands in the numbers of that path */
  const front=make("g",{"data-fx":1,"pointer-events":"none"}), hole=make("path",{"clip-rule":"nonzero"},make("clipPath",{id:id+"v"},make("defs",{},front))), vg=make("g",{"clip-path":`url(#${id}v)`},front), vA=make("path",{"stroke-linejoin":"round"},vg), vB=make("path",{},vg), vC=make("path",{},vg); front.setAttribute("display","none");
  const veil=s=>{ const on=!!s.inside&&el.getAttribute("display")!=="none"; front.setAttribute("display",on?"inline":"none"); if(!on) return; front.setAttribute("opacity",el.getAttribute("opacity")||1); hole.setAttribute("d",s.inside); hole.setAttribute("transform",s.origin?`translate(${f1(-s.origin[0])} ${f1(-s.origin[1])})`:"translate(0 0)"); const dyed=tinted&&dye;
    vA.setAttribute("d",outer.getAttribute("d")); vA.setAttribute("fill",dyed?`url(#${id}t0)`:`url(#${id}a)`); vA.setAttribute("fill-opacity",kind==="candle"?.5:dyed?.55:.62); ["stroke","stroke-width","stroke-opacity"].forEach(k=>vA.setAttribute(k,outer.getAttribute(k))); vB.setAttribute("d",mid.getAttribute("d")); vB.setAttribute("fill",dyed?`url(#${id}t1)`:`url(#${id}b)`); vB.setAttribute("opacity",kind==="candle"?.45:.4);
    vC.setAttribute("d",kind==="candle"?"M0 0":core.getAttribute("d")); vC.setAttribute("fill","#2f6bf0"); vC.setAttribute("opacity",kind==="candle"?0:(.4*(+core.getAttribute("opacity")||0)).toFixed(2)); };
  let shown=-1, seen=null, t=0, T=0, dye=null, dg=null, tinted=false, block=null;
  function draw(s={}){ const now=s.t||0, z=clamp(s.size==null?1:s.size,0,1.2), a=kind==="candle"?0:clamp(s.air==null?1:s.air,0,1), u=smooth(a); el.setAttribute("display",z<.03?"none":"inline"); if(z<.03){ veil(s); return api; } el.setAttribute("opacity",smooth((z-.03)/.12).toFixed(2)); /* block = {at: how high in the flame, 0 to 1, k: 0 to 1, w}: hot gas flows around a thing that is held in the flame, and it is more restless above it */ block=s.block&&s.block.k>.01?s.block:null;
    const rate=lerp(kind==="candle"?.75:.85,1.35,u);
    /* two clocks that only ever run forward. The hotter flame runs faster, so its clock adds up its own time. (Multiplying the time by the speed
       makes the flame race, stop or run backward while a slider changes the speed.) A long pause of the page counts as one short step. */
    if(seen==null){ t=now; T=now*rate; } else { const d=clamp(now-seen,0,.05); t+=d; T+=d*rate; } seen=now;
    const breathe=1+lerp(kind==="candle"?.09:.13,.05,u)*flow1(1.7*t+seed)+lerp(.05,.025,u)*flow1(3.4*t+seed+9), h=H0*z*breathe*lerp(1.16,1,u), w=W0*Math.sqrt(z)*lerp(1.14,1,u), sway=W0*lerp(kind==="candle"?.3:.6,.17,u)*Math.min(1,z*1.4), calm=smooth((z-.03)/.3), lick=lerp(kind==="candle"?.24:.5,.26,u)*calm, r=T, neck=kind==="candle"?.28:.46;
    if(u!==shown){ shown=u; const Y="#ffb52e", O="#f58220";
      paint(g1,kind==="candle"?[["#4dabf7",.75],[O,.95],["#ffd043",1]]:[["#7aa5e8",.7],[O,.95],[Y,1]],[["#74a9ff",.55],["#8fc1ff",.6],["#8a8cf5",.4]],u);
      paint(g2,[["#ffb52e",.15],["#ffe27a",.95],["#fff3b8",1]],[["#a5d0ff",.75],["#b9dcff",.85],["#a5c0ff",.35]],u);
      outer.setAttribute("stroke",u>.02&&u<.98?`url(#${id}s)`:u<.5?"#e8730c":"#4c6ef5"); [...g3.children].forEach((s,i)=>s.setAttribute("stop-color",mix("#e8730c","#4c6ef5",part(u,i)))); outer.setAttribute("stroke-width",1.6); outer.setAttribute("stroke-opacity",lerp(.9,.8,u)); gs.forEach(q=>q.setAttribute("stop-color",mix("#ffd76a","#8fb8ff",u))); }
    outer.setAttribute("d",shape(w,h,neck,lerp(.26,.3,u),sway,t,r,0,lick));
    mid.setAttribute("d",shape(w*.62,h*lerp(.74,.72,u),neck,.28,sway*.78,t,r,-h*lerp(kind==="candle"?.12:.07,0,u),lick*.8));
    /* the sharp inner cone of unburned gas shows only when the air hole is open */
    const c=smooth((a-.35)/.5); core.setAttribute("visibility",kind==="candle"||c>.02?"visible":"hidden");
    if(kind==="candle"){ core.setAttribute("d",shape(w*.34,h*.3,.5,.5,sway*.12,t,r,-h*.1)); core.setAttribute("fill","#d9691a"); core.setAttribute("opacity",.55); }
    else { const ch=h*(.4+.03*flow1(2.6*t+seed+3)), cx=flow1(1.8*t+seed+5)*w*.035; core.setAttribute("d",`M${f2(-w*.21)} 0Q${f2(-w*.15+cx*.5)} ${f2(-ch*.62)} ${f2(cx)} ${f2(-ch)}Q${f2(w*.15+cx*.5)} ${f2(-ch*.62)} ${f2(w*.21)} 0Z`); core.setAttribute("fill","#2f6bf0"); core.setAttribute("stroke","#e4f2ff"); core.setAttribute("stroke-width",1.8); core.setAttribute("opacity",f2(c)); }
    /* pieces of a yellow flame leave the tip, rise and burn away. Each one starts inside the flame, so it never pops into view */
    sparks.forEach((e,n)=>{ const c=t*.62+n*.5+phase, q=c%1, life=.7, on=kind==="burner"&&a<.45&&q<life; e.setAttribute("visibility",on?"visible":"hidden"); if(!on) return;
      const k=q/life, id0=Math.floor(c)+n*31, x=wave(1,t,r)*sway*(.85-.4*k)+hash(id0)*w*.14*k, y=-h*(.84+.44*k), m=w*(.12+.04*hash(id0+5))*smooth(k/.3)*Math.pow(1-smooth((k-.35)/.65),.8), l=flow1(1.7*t+id0)*m; e.setAttribute("d",`M${f2(x+l)} ${f2(y-m*2.3)}Q${f2(x+m*1.3)} ${f2(y-m*.2)} ${f2(x)} ${f2(y+m)}Q${f2(x-m*1.3)} ${f2(y-m*.2)} ${f2(x+l)} ${f2(y-m*2.3)}Z`); e.setAttribute("opacity",f2(smooth(k/.2)*(1-smooth((k-.6)/.4)))); });
    /* a metal salt in the flame colors the part above it. tint = {color, amount 0 to 1, from = how high in the flame the salt is, 0 to 1} */
    const tn=s.tint, ta=tn?clamp(tn.amount,0,1):0; if(ta>.01){ if(!dye){ dye=[make("path",{},el),make("path",{},el)]; dg=[0,1].map(i=>gradient(defs,id+"t"+i,{x1:0,x2:0,y1:1,y2:0},[[0,"#fff"],[.1,"#fff"],[.3,"#fff"],[1,"#fff"]])); dye.forEach((e,i)=>e.setAttribute("fill",`url(#${id}t${i})`)); }
      const at=clamp(tn.from==null?.4:tn.from,0,.9), pale=mix(tn.color,"#ffffff",.5); dg.forEach((g,i)=>[...g.children].forEach((e,k)=>{ e.setAttribute("offset",f2([at-.1,at,at+.22,1][k]<0?0:[at-.1,at,at+.22,1][k])); e.setAttribute("stop-color",i?pale:tn.color); e.setAttribute("stop-opacity",[0,.5,i?.8:.92,i?.35:.75][k]); })); dye[0].setAttribute("d",outer.getAttribute("d")); dye[1].setAttribute("d",mid.getAttribute("d")); dye[0].setAttribute("stroke",mix(tn.color,"#1b1b1b",.2)); dye[0].setAttribute("stroke-width",0); gs.forEach(e=>e.setAttribute("stop-color",mix("#8fb8ff",tn.color,ta))); tinted=true; }
    else if(tinted){ tinted=false; gs.forEach(e=>e.setAttribute("stop-color",mix("#ffd76a","#8fb8ff",u))); }
    if(dye) dye.forEach((e,i)=>{ e.setAttribute("opacity",f2(ta*(i?.75:1))); e.setAttribute("visibility",ta>.01?"visible":"hidden"); });
    glow.setAttribute("cx",f2(wave(.6,t,r)*sway*.4)); glow.setAttribute("cy",f1(-h*.5)); glow.setAttribute("rx",f1(w*lerp(1.9,1.25,u)*(1+.05*flow1(1.2*t+seed)))); glow.setAttribute("ry",f1(h*lerp(.95,.72,u))); glow.setAttribute("opacity",lerp(.75,.4,u)); veil(s); return api; }
  const api={el,front,draw,get height(){ return H0; }}; return api; };

/* ---------------- balloon ----------------
   A balloon on the mouth of a flask. Empty, it hangs over the side. As gas goes in it straightens, fills from the neck up and gets paler and
   thinner. It sways and settles like a soft thing full of gas. at = the middle of the mouth, neck = the width of the mouth, unit = the size of
   1 cm in the drawing. draw({dt, fill, lift}): fill = 0 empty to 1 full; lift = 0 to 1, held up by hand. top = the highest point. */
M.balloon=function(o={}){
  const [X,Y]=o.at, u=o.unit||10, hw=(o.neck||28)/2+2.4, c=o.color||"#e03131", el=make("g",{}), defs=make("defs",{},el), id=uid(), rg=make("radialGradient",{id,cx:.36,cy:.3,r:.8},defs), st=[[0,mix(c,"#ffffff",.42)],[.55,c],[1,mix(c,"#3a0a0a",.3)]].map(([k,v])=>make("stop",{offset:k,"stop-color":v},rg));
  const skin=make("path",{fill:`url(#${id})`,stroke:"#33302e","stroke-width":2.2,"stroke-linejoin":"round"},el), folds=make("path",{fill:"none",stroke:"#33302e","stroke-width":1.2,"stroke-linecap":"round",opacity:.4},el), shine=make("path",{fill:"none",stroke:"#fff","stroke-width":3.2,"stroke-linecap":"round",opacity:.85},el);
  const lip=y=>`M${f1(X-hw+1.2)} ${f1(y)}Q${f1(X)} ${f1(y+4)} ${f1(X+hw-1.2)} ${f1(y)}`, yb=Y+u*1.1; make("path",{d:lip(yb),fill:"none",stroke:"#33302e","stroke-width":4.4,"stroke-linecap":"round"},el); make("path",{d:lip(yb),fill:"none",stroke:mix(c,"#ffffff",.25),"stroke-width":1.7,"stroke-linecap":"round"},el);
  let q=null, up=0, sway=0, vs=0, t=0, topY=Y; const n=44;
  return {el,get top(){ return topY; },get fill(){ return q||0; },draw(s={}){ const dt=clamp(s.dt||0,0,.05), goal=clamp(s.fill||0,0,1); t+=dt; if(q==null) q=goal; const was=q; q+=clamp((goal-q)*3,-.6,.6)*dt; up+=((s.lift||0)-up)*Math.min(1,dt*3.4);
    /* a soft spring: filling shakes it a little */
    vs+=(-sway*26-vs*2.2+(q-was)*60*hash(Math.floor(t*3)))*dt+(dt?(noise(t*1.3)*.5)*dt*smooth(q/.2):0); sway=clamp(sway+vs*dt,-.16,.16);
    const full=smooth(q/.22), stand=Math.max(full,up), R=u*(1.7+3.5*q), len=lerp(7.6*u,2.53*R,full), bend=(1-stand)*2.85, C=[]; let x=X, y=Y-3, W=u*.92;
    for(let i=0;i<=n;i++){ const k=Math.sin(i/n*Math.PI/2), a=bend*smooth((k-.06)/.78)+sway*k*(1+full*.4), e=.557; const round=k<e?lerp(hw,R,smooth(k/e)):R*Math.sqrt(Math.max(0,1-Math.pow((k-e)/(1-e),2))), flat=lerp(hw,W,smooth(k/.3))*(k>.84?Math.sqrt(Math.max(0,1-Math.pow((k-.84)/.16,2))):1)*(1+.05*Math.sin(k*17)); C.push([x,y,a,lerp(flat,round,full)]); const ds=(Math.sin(Math.min(n,i+1)/n*Math.PI/2)-k)*len; x+=Math.sin(a)*ds; y-=Math.cos(a)*ds; }
    const L=C.map(([x,y,a,w])=>[x-Math.cos(a)*w,y-Math.sin(a)*w]), Q=C.map(([x,y,a,w])=>[x+Math.cos(a)*w,y+Math.sin(a)*w]).reverse(); L.unshift([X-hw,yb]); Q.push([X+hw,yb]); skin.setAttribute("d",curve(L)+"L"+curve(Q).slice(1)+"Z"); topY=Math.min(...L.map(p=>p[1]),...Q.map(p=>p[1]));
    st.forEach((e,i)=>e.setAttribute("stop-opacity",lerp(1,[.86,.9,.95][i],q).toFixed(2)));
    const pt=(k,f)=>{ const [x,y,a,w]=C[Math.round(Math.asin(clamp(k,0,1))/(Math.PI/2)*n)]; return [x-Math.cos(a)*w*f,y-Math.sin(a)*w*f]; }; const a0=lerp(.3,.52,full), a1=lerp(.62,.86,full); shine.setAttribute("d",curve(Array.from({length:7},(_,i)=>pt(lerp(a0,a1,i/6),lerp(.45,.66,full))))); shine.setAttribute("stroke-width",f1(lerp(2.2,4,q)));
    const f=(k0,k1,z)=>curve([0,1,2,3].map(i=>pt(lerp(k0,k1,i/3),z))); folds.setAttribute("d",f(.03,lerp(.5,.13,full),.42)+f(.03,lerp(.42,.12,full),-.3)); return this; }}; };

/* ---------------- hofmann ----------------
   Water that splits into two gases in a Hofmann apparatus (EQ.hofmann). Bubbles leave each electrode, rise and collect at the top. The gas pushes
   the water down in the tubes and up in the middle. There is twice as much hydrogen as oxygen, because 2 H2O make 2 H2 and 1 O2.
   el = the group with the drawing. draw({dt, rate}): rate 0 to 1. gas = [hydrogen, oxygen], where 1 is the most hydrogen that is shown. */
M.hofmann=function(o){
  const g=o.el, xs=[96,220], xc=158, h=13.6, bot=412, y0=84, full=165, find=(a)=>[...g.querySelectorAll("path")].filter(e=>(e.getAttribute("d")||"").startsWith(a)), line="#3f8fd0";
  /* the drawing's still water, surfaces and bubbles are taken out, and moving ones go in the same places */
  const water=xs.map(x=>find(`M${x-h} `).find(e=>/^url/.test(e.getAttribute("fill")))), mid=find(`M${xc-30.6} `).find(e=>/^url/.test(e.getAttribute("fill"))); if(water.some(w=>!w)||!mid) throw new Error("the Hofmann drawing has changed"); 
  g.querySelectorAll('circle[fill="#fff"][fill-opacity]').forEach(e=>e.remove()); const surf=[];
  [[xs[0],13.2],[xs[1],13.2],[xc,30]].forEach(([x,r],i)=>{ const old=find(`M${x-r} `).filter(e=>/^M[\d.]+ [\d.]+Q[\d.]+ [\d.]+ [\d.]+ [\d.]+$/.test(e.getAttribute("d"))), b=i<2?water[i]:mid; const a=make("path",{fill:"none",stroke:"#fff","stroke-width":2,opacity:.55}), c=make("path",{fill:"none",stroke:line,"stroke-width":2}); (old[0]||b).after(a,c); old.forEach(e=>e.remove()); surf.push([a,c]); });
  const layer=make("g",{}); surf[1][1].after(layer); const B=Array.from({length:110},()=>({on:0,e:make("circle",{fill:"#fff","fill-opacity":.8,stroke:"#4a93c9","stroke-width":.9,r:0},layer)})), foam=[0,1].map(()=>0), gas=[0,0]; let seed=5; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; }, owed=[0,0], wob=[0,0,0], shown=[0,0]; let t=0, busy=0;
  const api={el:layer,gas,get full(){ return gas[0]>=1; },clear(){ gas[0]=gas[1]=0; shown[0]=shown[1]=0; B.forEach(b=>{ b.on=0; b.e.setAttribute("r",0); }); },draw(s={}){ const dt=clamp(s.dt||0,0,.05), rate=gas[0]>=1?0:clamp(s.rate||0,0,1)*clamp((1-gas[0])/.07+.05,0,1); t+=dt; const Y=[0,1].map(i=>y0+full*shown[i]);
    [0,1].forEach(i=>{ owed[i]+=dt*rate*(i?15:30); while(owed[i]>1){ owed[i]--; const b=B.find(q=>!q.on); if(!b){ owed[i]=0; break; } const side=rnd()<.5?-1:1; Object.assign(b,{on:1,i,x:xs[i]+side*(rnd()<.8?6.4:3*rnd()),y:354+rnd()*50,g:0,p:rnd()*9,vy:0,vx:side*5,R:1.3+rnd()*1.25}); if(Math.abs(b.x-xs[i])<6) b.y=351; } });
    B.forEach(b=>{ if(!b.on) return; const x0=xs[b.i]; if(b.g<1){ b.g+=dt*(1.4+rate*2.4); b.r=b.R*Math.sqrt(Math.min(1,b.g)); if(b.g>=1) b.y-=.5; } else { b.p+=dt; b.vy+=((-44-b.R*15)-b.vy)*Math.min(1,dt*4); b.vx+=(Math.sin(b.p*6+b.R*9)*11-b.vx)*Math.min(1,dt*4); b.x=clamp(b.x+b.vx*dt,x0-h+b.r+1,x0+h-b.r-1); b.y+=b.vy*dt; b.r=Math.min(b.R*1.35,b.r+dt*.16); if(b.y-b.r<Y[b.i]+2){ b.on=0; wob[b.i]=1; } } b.e.setAttribute("r",b.on?f1(b.r):0); b.e.setAttribute("cx",f1(b.x)); b.e.setAttribute("cy",f1(b.y)); });
    /* the amount of gas follows the reaction, so the ratio is always exactly 2 to 1; the level follows a moment later, when the bubbles arrive */
    gas[0]=Math.min(1,gas[0]+dt*rate*(o.speed||.05)); gas[1]=gas[0]/2; [0,1].forEach(i=>shown[i]+=(gas[i]-shown[i])*Math.min(1,dt*.9));
    busy+=((rate?1:0)-busy)*Math.min(1,dt*2); const rip=.9*busy*Math.sin(t*7.3)*(.6+.4*Math.sin(t*2.1)); const up=94-(shown[0]+shown[1])*full*(h*2)*(h*2)/(61.2*61.2); /* the same volume of water: the areas of round tubes */ [0,1].forEach(i=>{ const x=xs[i], y=y0+full*shown[i], z=1.1*Math.sin(t*11+i*2)*(wob[i]=Math.max(0,wob[i]-dt*2.2)); water[i].setAttribute("d",`M${x-h} ${f1(y)}Q${x} ${f1(y+3+z)} ${x+h} ${f1(y)}V${bot}Q${x+13.4} ${bot+9} ${x+9} ${bot+13.4}H${x-9}Q${x-13.4} ${bot+9} ${x-h} ${bot}Z`); surf[i].forEach((e,k)=>e.setAttribute("d",`M${x-13.2} ${f1(y+(k?0:3))}Q${x} ${f1(y+(k?3:6)+z)} ${x+13.2} ${f1(y+(k?0:3))}`)); });
    mid.setAttribute("d",mid._d||(mid._d=mid.getAttribute("d"))); mid.setAttribute("d",mid._d.replace(/^M([\d.]+) ([\d.]+)Q([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)/,(m,a,b,c,d,e)=>`M${a} ${f1(up)}Q${c} ${f1(up+4+rip)} ${e} ${f1(up)}`)); surf[2].forEach((e,k)=>e.setAttribute("d",`M${xc-30} ${f1(up+(k?0:3))}Q${xc} ${f1(up+(k?3:6)+rip)} ${xc+30} ${f1(up+(k?0:3))}`)); api.levels=[...Y,up]; return api; }}; return api; };

/* ---------------- chroma ----------------
   Paper chromatography on EQ.chromatography({run:0}). The liquid climbs fast at first and then more slowly (the height follows the square root of the
   time). A dye that sticks to the paper less travels farther. Each spot spreads, gets paler and leaves a faint tail.
   dyes: [{x, color, rf}], where rf = how far the dye goes compared with the liquid. draw({dt, speed}). run = 0 to 1; front and spots in the drawing's units. */
M.chroma=function(o){
  const g=o.el, x0=66, x1=153, base=200, low=222, high=82, el=make("g",{}), defs=make("defs",{},el), id=uid(); const beakers=[...g.querySelectorAll("g")].filter(e=>e.parentNode.closest("svg")&&e.querySelector(":scope path")&&/^translate\(12[ ,]/.test(e.getAttribute("transform")||"")), front=beakers[beakers.length-1]; if(beakers.length<2) throw new Error("the chromatography drawing has changed"); front.before(el);
  [...g.querySelectorAll("ellipse")].filter(e=>+e.getAttribute("cy")===base&&+e.getAttribute("rx")===5.4).forEach(e=>e.remove());
  /* the names of the spots go to the top of the strip, where the paper stays dry and they can always be read */
  [...g.querySelectorAll("text")].filter(e=>Math.abs(+e.getAttribute("y")-base-17)<1).forEach(e=>{ e.setAttribute("y",72); e.setAttribute("fill","#3d464d"); });
  const cp=make("clipPath",{id:id+"c"},defs); make("path",{d:`M${x0+1} 40H${x1-1}V229H${x0+1}Z`},cp); const cg=make("g",{"clip-path":`url(#${id}c)`},el); const gr=gradient(defs,id,{x1:0,x2:0,y1:0,y2:1},[[0,"#d6ebf8"],[1,"#a9d5f2"]]);
  const wet=make("path",{fill:`url(#${id})`,opacity:.6},cg), rim=make("path",{fill:"none",stroke:"#3f8fd0","stroke-width":1.6,opacity:.9},cg), spots=make("g",{style:"mix-blend-mode:multiply"},cg);
  const D=o.dyes.map((d,i)=>({...d,p:i*3.7,tail:make("path",{fill:`url(#${id}t${i})`},spots),halo:make("path",{fill:`url(#${id}d${i})`},spots)})); D.forEach((d,i)=>{ gradient(defs,id+"t"+i,{x1:0,x2:0,y1:0,y2:1},[[0,d.color,0],[.32,d.color,.26],[1,d.color,.08]]); const g=make("radialGradient",{id:id+"d"+i},defs); [[0,.92],[.55,.84],[.8,.5],[1,.06]].forEach(([k,a])=>make("stop",{offset:k,"stop-color":d.color,"stop-opacity":a},g)); ["tail","halo"].forEach(k=>d[k].setAttribute("style","mix-blend-mode:multiply")); });
  /* a spot is never a perfect circle: paper fibers pull its edge in and out */
  const blob=(x,y,a,b,p,r)=>soft(Array.from({length:18},(_,i)=>{ const w=i/18*TAU, k=1+r*hash(i*1.7+p); return [x+Math.cos(w)*a*k,y+Math.sin(w)*b*k]; }),2);
  let time=0; const api={el,run:0,front:low,spots:D.map(()=>0),clear(){ time=0; },draw(s={}){ const dt=clamp(s.dt||0,0,.05); time=Math.min(1,time+dt*(s.speed==null?1:s.speed)*clamp((1-time)/.12+.06,0,1)/(o.seconds||26)); const k=Math.sqrt(time), Y=lerp(low,high,k); api.run=time; api.front=Y;
    const E=Array.from({length:19},(_,i)=>{ const x=lerp(x0-1,x1+1,i/18); return [x,Y+(noise(x*.07+3+Y*.018)*3+noise(x*.21+Y*.05)*1.2)*smooth(k*4)]; }); wet.setAttribute("d",curve(E)+`V231H${x0-1}Z`); rim.setAttribute("d",curve(E)); rim.setAttribute("opacity",time>0?.9:0); wet.setAttribute("opacity",time>0?.6:0);
    const up=Math.max(0,base-Y); D.forEach((d,i)=>{ const w=smooth(up/60), a=lerp(5,7.8,w), b=lerp(4.4,6.6+up*d.rf*.018,w), m=Math.max(0,Math.min(up*d.rf,up-b*1.22-3.5)), y=base-m; /* a dye never gets ahead of the liquid */ api.spots[i]=m; d.halo.setAttribute("d",blob(d.x,y,a*1.2,b*1.22,d.p+5,.05)); d.halo.setAttribute("opacity",lerp(1,.86,w).toFixed(2)); const q=Math.min(m*.34,26); d.tail.setAttribute("d",`M${f1(d.x-a*.9)} ${f1(y)}C${f1(d.x-a*.9)} ${f1(y+b+q*.4)} ${f1(d.x-2)} ${f1(y+b+q*.8)} ${f1(d.x)} ${f1(y+b+q)}C${f1(d.x+2)} ${f1(y+b+q*.8)} ${f1(d.x+a*.9)} ${f1(y+b+q*.4)} ${f1(d.x+a*.9)} ${f1(y)}Z`); }); return api; }}; return api; };

/* ---------------- thermometer ----------------
   The red liquid in a thermometer (EQ.thermometer at level "scene", or "read" with numbers). It moves toward the temperature around the bulb, fast at first and then slower,
   and never jumps. el = the group with the drawing, item = the drawing. draw({dt, temp, wet}): wet false = in air, where it changes far more slowly. */
M.thermometer=function(o){
  const it=o.item, red=[...o.el.querySelectorAll("path")].find(e=>/^M[\d.]+ [\d.]+V[\d.]+A[\d.]+ [\d.]+ 0 1 0 [\d.]+ [\d.]+V[\d.]+Z$/.test(e.getAttribute("d")||"")); if(!red){ /* the drawing with numbers (level "read"): a column over an empty channel */ const V=[...o.el.querySelectorAll("path")].filter(e=>/^M[\d.]+ [\d.]+V[\d.]+$/.test(e.getAttribute("d")||"")), col=V.find(e=>e.getAttribute("stroke")==="#e03131"), gap=V[V.indexOf(col)-1]; if(!col) throw new Error("the thermometer drawing has changed"); let T=o.temp==null?22:o.temp; return {get temp(){ return T; },set(v){ T=v; },draw(s={}){ const dt=clamp(s.dt||0,0,.05); T+=((s.temp==null?T:s.temp)-T)*(1-Math.exp(-dt/(s.wet===false?14:(o.lag||1.7)))); const y=f1(it.yAt(T)); col.setAttribute("d",col.getAttribute("d").replace(/ [\d.]+V/,` ${y}V`)); if(gap) gap.setAttribute("d",gap.getAttribute("d").replace(/V[\d.]+$/,`V${y}`)); return this; }}; } const d0=red.getAttribute("d"), hi=[...o.el.querySelectorAll("line")].find(l=>+l.getAttribute("y2")>it.h*.7&&l.getAttribute("x1")===l.getAttribute("x2")); let T=o.temp==null?22:o.temp;
  return {get temp(){ return T; },set(v){ T=v; },draw(s={}){ const dt=clamp(s.dt||0,0,.05); T+=((s.temp==null?T:s.temp)-T)*(1-Math.exp(-dt/(s.wet===false?14:(o.lag||1.7)))); const y=it.yAt(clamp(T,-10,110)); red.setAttribute("d",d0.replace(/^(M[\d.]+ )[\d.]+/,(m,a)=>a+f1(y)).replace(/V[\d.]+Z$/,`V${f1(y)}Z`)); if(hi) hi.setAttribute("y1",f1(Math.min(+hi.getAttribute("y2")-1,y+6))); return this; }}; };

/* ---------------- mover ----------------
   How a hand moves a thing: it speeds up, travels and slows down, and it never starts or stops all at once. at = [x,y] or any list of numbers.
   draw({dt, to}) returns the place now. quick = how fast it settles (7 is a normal hand), max = the top speed in units a second. */
M.mover=function(o){
  const x=[...o.at], v=x.map(()=>0), w=o.quick||7, max=o.max||360, api={at:x,v,get speed(){ return Math.hypot(...v); },set(p){ p.forEach((q,i)=>{ x[i]=q; v[i]=0; }); return api; },draw(s){ const dt=clamp(s.dt||0,0,.05), n=Math.ceil(dt/.008), q=dt/(n||1); for(let k=0;k<n;k++){ const a=x.map((p,i)=>w*w*(s.to[i]-p)-2*w*v[i]), A=Math.hypot(...a), lim=max*7, f=A>lim?lim/A:1; for(let i=0;i<x.length;i++) v[i]+=a[i]*f*q; const S=Math.hypot(...v); if(S>max) for(let i=0;i<x.length;i++) v[i]*=max/S; for(let i=0;i<x.length;i++) x[i]+=v[i]*q; } return x; }}; return api; };

/* ---------------- dip ----------------
   What a liquid does when a thing goes in or comes out: a splash and ripples on the way in, a small pull on the surface on the way out, and then a
   last drop or two from the tip. draw({dt, x, y}): the lowest point of the thing, in the units of the vessel. drip: false = nothing drips off. */
M.dip=function(o){
  const lq=o.liquid, V=inside(o.vessel,lq), el=make("g",{"data-fx":1}), line=o.line||"#3f8fd0", D=[0,1,2].map(()=>({on:0,e:make("path",{fill:o.color||"#cbe6f8",stroke:line,"stroke-width":1.1},el)})); V.place(el); let was=null, py=0, hang=null;
  return {el,get wet(){ return !!was; },draw(s){ const dt=clamp(s.dt||0,0,.05); if(!V.ready()||!lq.full) return this; const {x,y}=s, vy=dt?(y-py)/dt:0, [l,r]=V.walls(clamp(y,V.top+1,V.bottom-1)), over=x>l&&x<r, now=over&&y>lq.at(x)+1; py=y;
    if(was!=null&&now!==was){ if(now) lq.splash(x,clamp(Math.abs(vy)/560,.12,.7)*(o.size||1)); else { lq.poke(x,3.6*(o.size||1)); if(o.drip!==false) hang=[.16,.62]; } } else if(now&&Math.abs(vy)>25&&dt) lq.poke(x,-vy*dt*.12*(o.size||1)); was=now;
    if(hang){ hang=hang.map(t=>t-dt); if(hang[0]<=0){ hang.shift(); const d=D.find(q=>!q.on); if(d&&over&&!now) Object.assign(d,{on:1,x,y:y+1,v:Math.max(0,vy),r:2.5}); } if(!hang.length||now) hang=null; }
    for(const d of D){ if(d.on){ d.v+=900*dt; d.y+=d.v*dt; if(d.y>=lq.at(d.x)){ d.on=0; lq.poke(d.x,-4.5); } } d.e.setAttribute("display",d.on?"inline":"none"); if(d.on){ const k=d.r, z=clamp(d.v/420,.2,1); d.e.setAttribute("d",`M${f1(d.x)} ${f1(d.y-k*(1.5+z))}C${f1(d.x+k*.35)} ${f1(d.y-k*1.2)} ${f1(d.x+k)} ${f1(d.y-k*.7)} ${f1(d.x+k)} ${f1(d.y)}A${k} ${k} 0 0 1 ${f1(d.x-k)} ${f1(d.y)}C${f1(d.x-k)} ${f1(d.y-k*.7)} ${f1(d.x-k*.35)} ${f1(d.y-k*1.2)} ${f1(d.x)} ${f1(d.y-k*(1.5+z))}Z`); } } return this; }}; };

/* ---------------- bulb ----------------
   The rubber bulb of a pipet or a dropper. draw({dt, squeeze}): 0 = full of air, 1 = pressed flat. It gets narrow in the middle, a little longer, and
   springs back. el = the group with the drawing, from and to = the top and bottom of the bulb in the drawing. For a dropper, level (0 to 1) also lowers
   the liquid in the glass tip. */
M.bulb=function(o){
  let wrap=null, c=[0,0], q=0, v=0, liq=null; const find=()=>{ const P=[...o.el.querySelectorAll("path,ellipse,rect,line")].filter(e=>{ if(e.closest("defs")||e.closest("clipPath")||e.closest("[clip-path]")) return false; const b=e.getBBox(); return (b.width||b.height)&&b.y>=o.from-3&&b.y+b.height<=o.to+1.5&&!(b.height<9&&b.width>9); }); if(!P.length) return false; wrap=make("g",{}); P[0].before(wrap); wrap.append(...P); const b=wrap.getBBox(); c=[b.x+b.width/2,b.y+b.height]; return true; };
  return {draw(s={}){ const dt=clamp(s.dt||0,0,.05); if(!wrap&&!find()) return this; v+=(((s.squeeze||0)-q)*150-v*19)*dt; q+=v*dt; const sx=1-.36*q, sy=1+.05*q; wrap.setAttribute("transform",`translate(${f1(c[0])} ${f1(c[1])}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${f1(-c[0])} ${f1(-c[1])})`);
    if(s.level!=null){ if(!liq){ const re=/^M([\d.]+) ([\d.]+)V([\d.]+)L([\d.]+) ([\d.]+)L([\d.]+) [\d.]+V[\d.]+Z$/, e=[...o.el.querySelectorAll("path")].find(e=>re.test(e.getAttribute("d"))); if(!e) liq={}; else { const m=e.getAttribute("d").match(re).slice(1).map(Number), top=[...o.el.querySelectorAll("path")].find(p=>new RegExp("^M[\\d.]+ "+m[1].toFixed(1).replace(".0","(\\.0)?")+"H").test(p.getAttribute("d")||"")); liq={e,m,top}; } } if(liq.e){ const [a,y0,t,x,b,z]=liq.m, y=lerp(b-1,y0,clamp(s.level,0,1)), k=y<t?1:(b-y)/(b-t), l=x-(x-a)*k, r=x+(z-x)*k; liq.e.setAttribute("d",y<t?`M${a} ${f1(y)}V${t}L${x} ${b}L${z} ${t}V${f1(y)}Z`:`M${f1(l)} ${f1(y)}L${x} ${b}L${f1(r)} ${f1(y)}Z`); if(liq.top){ liq.top.setAttribute("d",`M${f1(l)} ${f1(y)}H${f1(r)}`); liq.top.setAttribute("visibility",s.level>.02?"visible":"hidden"); } } } return this; }}; };

/* ---------------- plunger ----------------
   The plunger of EQ.syringe or EQ.gasSyringe. The thumb rest, the rod and the seal move as one piece and the liquid follows the seal. item = a function
   that returns the drawing for a value, el = the group that holds the drawing. draw({dt, value}): the volume to go to. grip = how much the seal sticks
   to the glass (0 to 1): a gas pushes it along in small slides. shown = the volume that the seal is really at. */
M.plunger=function(o){
  const max=o.max, parse=v=>{ const s=make("svg",{}); s.innerHTML=o.item(v).g; return pick(s); }, pick=r=>{ const P=r.querySelector('[data-part="plunger"]'); return [...r.querySelectorAll("rect[clip-path]"),...P.querySelectorAll("rect")]; }, A=parse(0), B=parse(max), E=pick(o.el), K=[]; if(A.length!==E.length) throw new Error("the syringe drawing has changed");
  E.forEach((e,i)=>["y","height"].forEach(k=>{ const a=+A[i].getAttribute(k), b=+B[i].getAttribute(k); if(Math.abs(a-b)>.01) K.push([e,k,a,b]); }));
  let x=o.value||0, v=0, goal=x; const g=(o.grip||0)*max*.012; /* the liquid also fills the tip */ const tipP=o.grip?null:[...o.el.querySelectorAll('path')].find(e=>/^M[-\d.]+ [-\d.]+L[-\d.]+ [-\d.]+H[-\d.]+L[-\d.]+ [-\d.]+Z$/.test(e.getAttribute("d")||"")), wetTip=tipP&&tipP.cloneNode(); const api={get shown(){ return x; },get speed(){ return v; },set(q){ x=goal=q; v=0; return put(); },draw(s={}){ const dt=clamp(s.dt||0,0,.05), to=clamp(s.value==null?goal:s.value,0,max); if(!g||Math.abs(to-goal)>g||to===max||to===0) goal=to; const w=o.quick||11, n=Math.ceil(dt/.008), q=dt/(n||1), top=max*(o.fast||.9); for(let k=0;k<n;k++){ v=clamp(v+(w*w*(goal-x)-2*w*v)*q,-top,top); x+=v*q; } x=clamp(x,0,max); return put(); }}, fluid=E.filter(e=>e.hasAttribute("clip-path")), put=()=>{ const u=x/max; fluid.forEach(e=>e.setAttribute("opacity",o.grip?1:clamp(u/.03,0,1).toFixed(2))); /* an empty syringe holds no liquid */ for(const [e,k,a,b] of K) e.setAttribute(k,(a+(b-a)*u).toFixed(2)); return api; };
  if(wetTip&&fluid[0]){ wetTip.setAttribute("fill",o.color||"#a9d6f6"); tipP.after(wetTip); fluid.push(wetTip); } return put(); };

/* ---------------- fan ----------------
   The fan of a small motor (EQ.motor). It takes a moment to speed up and to stop, and it blurs when it is fast. el = the group that holds the drawing.
   draw({dt, power}): power from 0 to 1. A very small current does not turn it. */
M.fan=function(o){
  const r=o.el.querySelector('g[transform^="rotate("]'); if(!r) throw new Error("the motor drawing has changed"); const [a0,cx,cy]=r.getAttribute("transform").match(/-?[\d.]+/g).map(Number), haze=make("circle",{cx,cy,r:39,fill:"#74c0fc",opacity:0}); r.before(haze); let a=a0, v=0;
  return {get speed(){ return v; },draw(s={}){ const dt=clamp(s.dt||0,0,.05), p=clamp(s.power||0,0,1), want=p<.06?0:lerp(.25,1,p); v+=(want-v)*Math.min(1,dt*(want>v?1.3:.9)); if(want===0&&v<.03) v=Math.max(0,v-dt*.05); a=(a+v*1500*dt)%360; r.setAttribute("transform",`rotate(${f1(a)} ${cx} ${cy})`); const b=smooth((v-.35)/.5); haze.setAttribute("opacity",(b*.32).toFixed(2)); r.setAttribute("opacity",(1-b*.42).toFixed(2)); return v; }}; };

/* ---------------- rust ----------------
   Rust that grows on a nail (EQ.nail). It starts as small spots, mostly near the line where water meets air, and the spots join into a rough, flaky layer.
   el = the group that holds the drawing, line = the place along the nail where the water surface is (0 = head, 1 = tip). draw({rust}): 0 to 1. */
M.rust=function(o){
  const body=[...o.el.querySelectorAll("path")].find(p=>/^url/.test(p.getAttribute("fill")||"")), head=[...o.el.querySelectorAll("rect")].find(p=>/^url/.test(p.getAttribute("fill")||"")); if(!body||!head) throw new Error("the nail drawing has changed"); const id=uid(), defs=make("defs",{},o.el), cp=make("clipPath",{id},defs); cp.append(body.cloneNode(),head.cloneNode()); const b=body.getBBox(), h=head.getBBox(), x0=h.x, L=b.x+b.width-x0, cy=b.y+b.height/2, at=o.line==null?.5:o.line;
  const lumps=make("g",{}), film=make("g",{"clip-path":`url(#${id})`}); head.after(lumps,film); o.el.append(defs); const C=["#b5541c","#8f3d12","#d2743a","#a8481a"], wash=make("rect",{x:x0-3,y:cy-20,width:L+6,height:40,fill:"#a5501f",opacity:0},film);
  const N=62, S=Array.from({length:N},(_,i)=>{ const u=clamp((i*.618034+.09)%1,.01,.98), y=hash(i*1.9+4)*(u<.08?h.height/2-1:b.height/2-.5), far=Math.abs(u-at), edge=i%4===0; return {u,x:x0+u*L,y:edge?cy+(i%8?1:-1)*(u<.08?h.height/2-.6:b.height/2*(u>.86?(1-u)/.14:1)-.3):cy+y,edge,t:clamp(far*.85+.12*Math.abs(hash(i+30))+.02,0,.82),r:1.5+2.5*Math.abs(hash(i*2.7+1)),p:i,e:make("path",{fill:C[i%4],...(edge?{stroke:"#5f2a10","stroke-width":.9}:{})},edge?lumps:film)}; });
  const shine=[...o.el.querySelectorAll('path[stroke="#fff"]')]; let was=-1; const api={el:film,rust:0,draw(s={}){ const k=clamp(s.rust||0,0,1); api.rust=k; if(Math.abs(k-was)<.0008) return api; was=k; S.forEach(q=>{ const g=smooth((k-q.t)/.26), r=q.r*g*(1+.9*smooth((k-q.t-.2)/.6)); q.e.setAttribute("display",g<.02?"none":"inline"); if(g<.02) return; q.e.setAttribute("d",soft(Array.from({length:9},(_,i)=>{ const w=i/9*TAU, z=r*(1+.34*hash(i*1.7+q.p*3)); return [q.x+Math.cos(w)*z*(q.edge?1.3:1.55),q.y+Math.sin(w)*z*(q.edge?.62:.9)]; }),1.4)); }); wash.setAttribute("opacity",(.86*smooth((k-.3)/.6)).toFixed(2)); shine.forEach(e=>e.setAttribute("opacity",(.6*(1-smooth(k*1.6))).toFixed(2))); return api; }}; return api.draw(); };

/* ---------------- condense ----------------
   Vapor turns back into a liquid in a condenser (EQ.condenser). Faint vapor comes in, small drops grow on the cold wall, join, and run down to the outlet.
   el = the group that holds the drawing, item = the drawing. tilt = how far it slopes down to the right, in degrees. draw({dt, vapor, cold}), 0 to 1 each.
   made = the liquid that ran out so far (1 = a drop), out = the vapor that did not turn into a liquid. */
M.condense=function(o){
  const it=o.item, [xa,y]=it.inlet, xb=it.outlet[0], half=o.half||5, el=make("g",{}), id=uid(), defs=make("defs",{},el), rg=make("radialGradient",{id},defs); [[0,.75],[.5,.38],[1,0]].forEach(([u,a])=>make("stop",{offset:u,"stop-color":o.fog||"#9fb6c4","stop-opacity":a},rg)); [...o.el.querySelectorAll("ellipse")].forEach(e=>e.remove()); const cp=make("clipPath",{id:id+"c"},defs); make("rect",{x:xa,y:y-half,width:xb-xa,height:half*2},cp); const tube=make("g",{"clip-path":`url(#${id}c)`},el), V=Array.from({length:46},()=>({on:0,e:make("ellipse",{fill:`url(#${id})`,ry:half*1.25},tube)})), film=make("path",{fill:"#a9d6f6",opacity:0},tube), D=Array.from({length:54},()=>({on:0,e:make("path",{fill:"#a9d6f6",stroke:"#3f82b3","stroke-width":.8},tube)})), coolG=make("g",{},el), cool=make("path",{fill:"none",stroke:"#fff","stroke-width":1.5,"stroke-linecap":"round",opacity:.75},coolG); o.el.append(el);
  let seed=o.seed||9, owV=0, owD=0, t=0; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; }, slope=Math.sin((o.tilt==null?16:o.tilt)*Math.PI/180), L=xb-xa, cold0=xa+L*.15, cold1=xa+L*.86, api={el,made:0,out:0,wet:0,draw(s={}){ const dt=clamp(s.dt||0,0,.05), vap=clamp(s.vapor||0,0,1), cold=clamp(s.cold==null?1:s.cold,0,1); t+=dt; api.made=0; api.out=0;
    owV+=dt*vap*13; while(owV>1){ owV--; const v=V.find(q=>!q.on); if(v) Object.assign(v,{on:1,x:xa-6,q:1,p:rnd()*9,v:46+rnd()*16}); }
    for(const v of V){ if(!v.on) continue; v.x+=v.v*dt*(.45+.55*v.q); if(v.x>cold0){ const lose=v.q*dt*cold*1.15; v.q-=lose; owD+=lose*2.1; } if(v.x>xb||v.q<.05){ if(v.x>xb) api.out+=v.q; v.on=0; v.e.setAttribute("display","none"); continue; } v.e.setAttribute("display","inline"); v.e.setAttribute("cx",f1(v.x)); v.e.setAttribute("cy",f1(y+flow1(t*1.4+v.p)*1.6)); v.e.setAttribute("rx",f1(9+4*Math.sin(v.p))); v.e.setAttribute("opacity",(v.q*smooth((v.x-xa+6)/16)).toFixed(2)); }
    while(owD>1){ owD--; const live=V.filter(v=>v.on&&v.x>cold0), v=live[Math.floor(rnd()*live.length)], d=D.find(q=>!q.on), x=v?clamp(v.x+(rnd()-.5)*24,cold0,cold1):lerp(cold0,cold1,rnd()*.6); if(d) Object.assign(d,{on:1,x,r:1.1,m:1,v:0,up:rnd()<.3?1:0,p:rnd()*50}); }
    let wet=0; for(const d of D){ if(!d.on) continue; d.r+=(.95*Math.cbrt(d.m)+.45-d.r)*Math.min(1,dt*6); /* a drop on the top wall slides down the side when it is heavy enough */ if(d.up&&(d.up=Math.max(0,d.up-dt*(d.m>2?2:.16)))<.02) d.up=0; const go=d.up?0:clamp((d.m-1.6)*26,0,70)*(slope/.276); d.v+=(go-d.v)*Math.min(1,dt*3.5); d.x+=d.v*dt; for(const q of D) if(q!==d&&q.on&&!q.up===!d.up&&Math.abs(q.x-d.x)<(q.r+d.r)*1.05&&d.m>=q.m){ d.m+=q.m; q.on=0; q.e.setAttribute("display","none"); } if(d.x>xb-1){ api.made+=d.m/9; d.on=0; d.e.setAttribute("display","none"); continue; } wet+=d.m; const r=Math.min(d.r,half*.92), yy=d.up>0?lerp(y+half,y-half,smooth(d.up*1.4)):y+half, dir=yy>y?-1:1, st=1.25+Math.min(.9,d.v*.018); d.e.setAttribute("display","inline"); d.e.setAttribute("d",`M${f1(d.x-r*st*1.15)} ${f1(yy)}C${f1(d.x-r*st*.7)} ${f1(yy+dir*r*1.15)} ${f1(d.x+r*st*.75)} ${f1(yy+dir*r*1.45)} ${f1(d.x+r*st)} ${f1(yy)}Z`); }
    api.wet+=(Math.min(1,wet/30)-api.wet)*Math.min(1,dt*1.5); film.setAttribute("d",`M${f1(cold0)} ${f1(y+half)}L${f1(xb)} ${f1(y+half-1.6)}V${f1(y+half)}Z`); film.setAttribute("opacity",f1(api.wet*.9));
    /* the cooling water moves the other way, from the low end up to the high end */ let c=""; for(let i=0;i<7;i++){ const u=(i/7+t*.16*cold)%1, x=lerp(xb-L*.2,xa+L*.2,u), side=i%2?-1:1, a=Math.min(1,Math.min(u,1-u)*7), l=9*a*cold; if(l>1) c+=`M${f1(x)} ${f1(y+side*(half+7.5))}q${f1(-l/2)} ${f1(-1.5*Math.sin(t*2+i))} ${f1(-l)} 0`; } cool.setAttribute("d",c||"M0 0"); return api; }}; return api; };

/* ---------------- geiger ----------------
   A Geiger counter (EQ.geiger). Decay is random, so the counts come unevenly: the light blinks for each count, the needle trembles, and the number is an average over
   the last few seconds. draw({dt, cpm}): the true average rate in counts per minute. onCount = a function that is called for each count. */
M.geiger=function(o){
  const g=o.el, lines=[...g.querySelectorAll("line")], num=[...g.querySelectorAll("text")].find(e=>/^[\d.]+$/.test(e.textContent)&&/Mono/.test(e.getAttribute("font-family")||"")), nd=lines.filter(l=>l.getAttribute("stroke-linecap")==="round"&&+l.getAttribute("stroke-width")===2&&l.getAttribute("stroke")!=="#fff").pop(), led=[...g.querySelectorAll("circle")].pop(); if(!num||!nd||!led) throw new Error("the Geiger counter drawing has changed"); const cx=+nd.getAttribute("x1"), cy=+nd.getAttribute("y1"), len=Math.hypot(nd.getAttribute("x2")-cx,nd.getAttribute("y2")-cy), max=o.max||300, off=mix(led.getAttribute("fill"),"#3a1010",.55), glow=make("circle",{cx:led.getAttribute("cx"),cy:led.getAttribute("cy"),r:+led.getAttribute("r")*3.4,fill:"#ff6b5e",opacity:0}); led.before(glow); let avg=o.cpm||0, a=avg, v=0, lit=0, seed=o.seed||17, next=null, shown=avg, tick=0; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; }, api={count:0,get cpm(){ return Math.round(shown); },draw(s={}){ const dt=clamp(s.dt||0,0,.05), rate=Math.max(0,s.cpm||0)/60; let n=0; if(rate>0){ if(next==null) next=-Math.log(1-rnd()); next-=dt*rate; while(next<=0){ n++; next-=Math.log(1-rnd()); } } api.count+=n; if(n){ lit=1; if(o.onCount) o.onCount(n); } const T=o.over||5; avg+=n*60/T-avg*dt/T; lit=Math.max(0,lit-dt*4.5); v+=((avg-a)*60-v*11)*dt; a+=v*dt; const w=Math.PI+clamp(a/max,0,1.02)*Math.PI; nd.setAttribute("x2",f1(cx+Math.cos(w)*len)); nd.setAttribute("y2",f1(cy+Math.sin(w)*len)); tick-=dt; if(tick<=0){ tick=.5; shown=avg; num.textContent=Math.round(shown); } led.setAttribute("fill",lit>.05?"#ff4b3e":off); glow.setAttribute("opacity",(lit*.55).toFixed(2)); return api; }}; return api; };

/* ---------------- morph ----------------
   Moves a drawing smoothly between two of its states, such as tongs that open and close. from and to = the same drawing with two values of an option.
   at = the name of a point that stays in place, such as "grip". draw(u): 0 = from, 1 = to. It works only when both states have the same parts. */
M.morph=function(o){
  const el=o.el||make("g",{}), g=make("g",{},el), tmp=q=>{ const s=make("g",{}); s.innerHTML=q.g; return [...s.querySelectorAll("*")]; }, re=/-?\d*\.?\d+(?:e-?\d+)?/gi, K=["d","x","y","x1","x2","y1","y2","cx","cy","r","rx","ry","width","height","transform","points"], J=[]; g.innerHTML=o.from.g; const E=[...g.querySelectorAll("*")], A=tmp(o.from), B=tmp(o.to); if(A.length!==B.length||A.some((a,i)=>a.tagName!==B[i].tagName)) throw new Error("the two states have different parts");
  A.forEach((a,i)=>K.forEach(k=>{ const p=a.getAttribute(k), q=B[i].getAttribute(k); if(p==null||q==null||p===q) return; const x=p.match(re), y=q.match(re); if(!x||!y||x.length!==y.length) throw new Error("the two states have different shapes"); J.push({e:E[i],k,t:p.split(re),x:x.map(Number),y:y.map(Number)}); }));
  const pa=o.at?o.from[o.at]:[0,0], pb=o.at?o.to[o.at]:[0,0]; let was=null; const api={el,u:0,draw(u){ if(u===was) return api; was=api.u=u; for(const j of J) j.e.setAttribute(j.k,j.t.map((t,i)=>t+(i<j.x.length?lerp(j.x[i],j.y[i],u).toFixed(2):"")).join("")); g.setAttribute("transform",`translate(${f1(-lerp(pa[0],pb[0],u))} ${f1(-lerp(pa[1],pb[1],u))})`); return api; }}; return api.draw(0); };

/* ---------------- photon ----------------
   A short packet of waves with an arrowhead, drawn the way AS.WAVE draws light. It grows out of the thing that gives it off and goes
   into the thing that absorbs it, so it is never cut off or left on top of an atom. The crests roll forward
   through the packet as it moves, RIPPLE of them a second, so the light looks like a wave and not like a picture that slides. (In empty
   space real crests keep pace with the packet; the ripple stands for the oscillation of light, which is far too fast to see.) The height stays the same for every wavelength: height is not energy. */
M.RIPPLE=2.2;
M.photon=function(o={}){
  const el=make("g",{"data-fx":1}), ink="#1b2328", st={fill:"none","stroke-linecap":"round","stroke-linejoin":"round"}, a=make("path",{...st,stroke:ink,"stroke-width":5.4},el), b=make("path",{...st,"stroke-width":3.4},el), head=make("path",{d:"M2 0L-11 -7V7Z",stroke:ink,"stroke-width":1.3,"stroke-linejoin":"round"},el);
  const api={el,draw,L:0};
  function draw(s){ const w=Math.max(14,s.wavelength||o.wavelength||24), L=api.L=s.length||o.length||clamp(3.5*w,58,130), amp=s.amp||o.amp||7.5, c=s.color||o.color||"#FFC000", [x0,y0]=s.from, [x1,y1]=s.to, D=Math.hypot(x1-x0,y1-y0), front=s.s, tail=front-L, on=front>0&&tail<D-2; el.setAttribute("display",on?"inline":"none"); if(!on) return api;
    el.setAttribute("transform",`translate(${f1(x0)} ${f1(y0)}) rotate(${(Math.atan2(y1-y0,x1-x0)*180/Math.PI).toFixed(2)})`);
    const ph=(s.t||0)*(s.ripple==null?M.RIPPLE:s.ripple), lo=Math.max(0,tail), hi=Math.min(D,front-9); let d=""; if(hi>lo+1){ const n=Math.ceil((hi-lo)/1.5); for(let i=0;i<=n;i++){ const u=lerp(lo,hi,i/n), k=u-tail, env=smooth(k/16)*smooth((L-k-5)/16)*smooth((u+2)/9)*smooth((D-u+2)/9); d+=(i?"L":"M")+f1(u)+" "+f1(Math.sin(((k-L)/w-ph)*TAU)*amp*env); } }
    [a,b].forEach(p=>{ p.setAttribute("d",d||"M0 0"); p.setAttribute("visibility",d?"visible":"hidden"); }); b.setAttribute("stroke",c);
    const k=smooth(front/14)*smooth((D-front)/12+.02); head.setAttribute("transform",`translate(${f1(Math.min(front,D))} 0) scale(${k.toFixed(2)})`); head.setAttribute("visibility",k<.05?"hidden":"visible"); head.setAttribute("fill",c); return api; }
  return api; };

/* ---------------- follow ----------------
   A particle view that keeps up with a lab view. plan = one of the particle plans (AS.MODELS.precipitate, displace, neutralize, cell, dissolving, reaction):
   {w, h, n, svg(u, t), time}. draw({dt, at}): at = how many steps the lab has reached, such as 1.4. A step starts when the lab gets to it and then
   runs at its own speed, so a slider can't make the particles jump. When the lab starts over, the picture fades and comes back at the start.
   For a change that goes on and on, such as a metal in acid, pass draw({dt, on, speed}) instead: while on is true, the steps play, wait a moment at
   the end and play again, so the particles never stand still while the lab still reacts. When on turns false, the step in progress finishes.
   When the lab knows the exact place, such as how much ice has melted or how hot the water is, pass draw({dt, u}). jump(u) goes there at once.
   ring({svg, at:[x,y], r}) marks the place in the lab view that the particles are in. */
M.follow=function(o){
  let d=o.plan, u=0, t=0, vis=1, shown=null, hold=0; const el=make("g",{}), paint=()=>{ if(!M.fast) el.innerHTML=d.svg(u,t); };
  const api={el,get step(){ return u; },get plan(){ return d; },set(q){ u=clamp(q,0,d.n); shown=null; return api; },jump(q){ u=clamp(q,0,d.n); shown=null; if(d.step) for(let i=0;i<150;i++) d.step(1/50,u); /* let its molecules settle */ return api; },use(p){ d=p; u=0; vis=0; shown=null; return api; },
    draw(q){ const dt=clamp(q.dt||0,0,.05);
      if(q.u!=null){ /* the lab gives the exact place, such as how much ice has melted */ const to=clamp(q.u,0,d.n), jump=to<u-(q.back||.5); t+=dt; if(jump){ vis-=dt/.3; if(vis<=0){ vis=0; api.jump(to); } } else { vis=Math.min(1,vis+dt/.35); const m=dt*(q.max||.7); u+=clamp(to-u,-m,m); } el.setAttribute("opacity",smooth(vis).toFixed(2)); if(d.svg.length>1||u!==shown){ paint(); shown=u; } return {step:u,goal:to,moving:u!==to}; }
      if(q.at==null){ /* round and round */ t+=dt; hold=u>=d.n?hold+dt:0; if(q.on&&hold>(o.rest||1.5)){ vis-=dt/.3; if(vis<=0){ vis=0; u=0; hold=0; } } else { vis=Math.min(1,vis+dt/.35); if(vis>.9&&(q.on||u%1>1e-6)){ const n=u+dt/(o.time||d.time||2.6)*(q.speed||1); u=Math.min(d.n,q.on?n:Math.min(n,Math.ceil(u-1e-6))); } } el.setAttribute("opacity",smooth(vis).toFixed(2)); if(d.svg.length>1||u!==shown){ paint(); shown=u; } return {step:u,goal:u,moving:!!q.on}; }
      const at=clamp(q.at||0,0,d.n), goal=at<1e-4?0:Math.min(d.n,Math.ceil(at-1e-4)), redo=goal<Math.floor(u+1e-6)||(goal===0&&u>0); t+=dt;
      if(redo){ vis-=dt/.22; if(vis<=0){ vis=0; u=0; } } else { vis=Math.min(1,vis+dt/.3); const lag=goal-u; if(lag>0) u=Math.min(goal,u+dt/(o.time||d.time||2.6)*(1+Math.max(0,lag-1)*.7)); }
      el.setAttribute("opacity",smooth(vis).toFixed(2)); if(d.svg.length>1||u!==shown){ paint(); shown=u; } return {step:u,goal,moving:u<goal}; }};
  paint(); return api; };
M.ring=o=>{ const g=make("g",{"data-fx":1,"pointer-events":"none"},o.svg), r=o.r||13; make("circle",{r:r+1.6,fill:"none",stroke:"#fff","stroke-width":2.4,opacity:.9},g); make("circle",{r,fill:"none",stroke:"#1b2328","stroke-width":2.2},g); const to=(x,y)=>g.setAttribute("transform",`translate(${f1(x)} ${f1(y)})`); to(...o.at); return {el:g,to}; };

/* ---------------- over water ----------------
   Gas that collects in a bottle over water (EQ.gasOverWater). el = the group with the drawing. draw({dt, rate}): rate 0 to 1 is how fast gas comes out
   of the tube. Bubbles leave the hole in the stand, wobble up the neck and break at the surface. The water in the bottle goes down by what
   collects, and the water in the trough goes up. got = 0 to 1 of the bottle. bubbles in the flask are M.fizz. */
M.overWater=function(o){
  const g=o.el, held=[...g.querySelectorAll("g[clip-path]")].find(e=>/#gw/.test(e.getAttribute("clip-path"))), [body,glow,line]=[...held.querySelectorAll("path")], TOP=62, D=130, wall=y=>{ const q=y<196?0:y>226?1:smooth((y-196)/30); return [lerp(334,358,q),lerp(430,406,q)]; };
  [...g.querySelectorAll("circle")].filter(c=>c.getAttribute("stroke")==="#4a93c9").forEach(c=>c.remove()); const sea=[...g.querySelectorAll("path")].filter(e=>!held.contains(e)&&/^M248 208Q/.test(e.getAttribute("d"))).map(e=>[e,e.getAttribute("d")]);
  /* the outline of the bottle at a height: it is wide above 190, then narrows to the neck */ const neck=y=>{ const S=[[190,334],[202.2,337.2],[207.1,341.3],[211,347],[214.3,351.8],[218.2,355.2],[228,358]]; let i=0; while(i<S.length-2&&y>S[i+1][0]) i++; const x=lerp(S[i][1],S[i+1][1],clamp((y-S[i][0])/(S[i+1][0]-S[i][0]),0,1)); return [x-.6,764.6-x]; };
  const el=make("g",{"clip-path":held.getAttribute("clip-path")}); held.after(el); const B=Array.from({length:26},()=>({e:make("circle",{fill:"#fff","fill-opacity":.68,stroke:"#3f8fd0","stroke-width":1.2,r:0},el),g:make("circle",{fill:"#fff",r:0},el),on:0})), W=new Float64Array(24), V=new Float64Array(24);
  let got=o.got||0, seen=got, t=0, owed=0, seed=5; const rnd=()=>(seed=seed*16807%2147483647)/2147483647, at=x=>{ const i=clamp((x-334)/96*23,0,22.99), k=Math.floor(i); return TOP+D*seen+lerp(W[k],W[k+1],i-k); };
  const poke=(x,k)=>{ const c=clamp((x-334)/96*23,1,22); for(let i=0;i<24;i++){ const z=(i-c)/2.2; V[i]-=k*Math.exp(-z*z)*(1-.9*z*z); } };
  const api={el,get got(){ return got; },get full(){ return got>=1; },clear(){ got=seen=o.got||0; owed=0; B.forEach(b=>b.on=0); W.fill(0); V.fill(0); return api; },draw(q={}){ const dt=clamp(q.dt||0,0,.05), rate=got>=1?0:clamp(q.rate||0,0,1), fast=o.fast||.05; t+=dt;
    /* one bubble carries what the tube gave since the last one */ owed+=dt*rate*fast; const size=.0042+.0034*rate; if(owed>size){ const b=B.find(b=>!b.on); if(b){ Object.assign(b,{on:1,x:382+(rnd()-.5)*7,y:249,vx:(rnd()-.5)*24,vy:-24,q:owed,r:0,R:clamp(29*Math.cbrt(owed),2.4,6.6)*(.72+.5*rnd()),p:rnd()*9}); owed=0; } }
    for(const b of B){ if(b.on){ b.p+=dt; b.r+=(b.R-b.r)*Math.min(1,dt*9); b.vy+=((-62-b.R*7)-b.vy)*Math.min(1,dt*4); b.vx+=(Math.sin(b.p*8)*22-b.vx)*Math.min(1,dt*5); b.x+=b.vx*dt; b.y+=b.vy*dt; b.R=Math.min(7,b.R+dt*.35); const [l,r]=wall(b.y); b.x=clamp(b.x,l+b.r+2,r-b.r-2);
        if(b.y-b.r*.4<at(b.x)){ b.on=0; got=Math.min(1,got+b.q); poke(b.x,b.R*9); } }
      const a=b.on?b.r:0, sq=1+.12*Math.sin(b.p*16); b.e.setAttribute("r",f1(a)); b.g.setAttribute("r",a>2?f1(a*.26):0); if(b.on){ b.e.setAttribute("transform",`translate(${f1(b.x)} ${f1(b.y)}) scale(${sq.toFixed(3)} ${(1/sq).toFixed(3)})`); b.g.setAttribute("cx",f1(b.x-a*.35)); b.g.setAttribute("cy",f1(b.y-a*.35)); } }
    for(let k=0;k<4;k++){ let m=0; for(let i=0;i<24;i++){ const L=W[Math.max(0,i-1)], R=W[Math.min(23,i+1)]; V[i]=(V[i]+(L+R-2*W[i])*dt/4*900-W[i]*dt/4*30)*Math.exp(-dt/4*3.4); } for(let i=0;i<24;i++) m+=(W[i]=clamp(W[i]+V[i]*dt/4,-7,7)); m/=24; for(let i=0;i<24;i++) W[i]-=m; }
    seen+=(got-seen)*Math.min(1,dt*5); const P=[]; for(let i=0;i<24;i++){ const u=i/23; P.push([332+u*100,at(334+u*96)+4*Math.sin(Math.PI*u)-1]); } const d=curve(P); body.setAttribute("d",d+"V254H330Z"); line.setAttribute("d",d); glow.setAttribute("d",d); glow.setAttribute("transform","translate(0 3)"); el.style.setProperty("--y",0);
    const up=-(got-(o.got||0))*7; sea.forEach(([e,d0])=>{ { const [nl,nr]=neck(211.8+up); e.setAttribute("d",d0.replace(/ (?:33[34]|34\d) (211\.8)/,(_,v)=>` ${f1(nl)} ${v}`).replace(/M(?:43[01]|41\d) (211\.8)/,(_,v)=>`M${f1(nr)} ${v}`).replace(/ (208|211|211\.8|214)(?=[ QMVH]|$)/g,(_,v)=>" "+f1(+v+up))); }; }); return api; }}; return api; };

/* ---------------- layers ----------------
   Two liquids that don't mix, in one vessel: a lighter one on top. draw({dt, shake, lift}): shaking breaks the top liquid into drops, and when the vessel
   is still the drops rise, join and make a layer again. share = how much of the liquid is the top one. angle = the tilt of the vessel, the same as for M.liquid. layered = 0 (all in drops) to 1. */
M.layers=function(o){
  const lq=o.liquid, V=inside(o.vessel,lq), C=o.color||"#f6d365", edge=mix(C,"#5b4a10",.45), el=make("g",{}); lq.over(el); const slab=make("path",{fill:C,opacity:.93},el), rim=make("path",{fill:"none",stroke:edge,"stroke-width":1.6},el), haze=make("path",{fill:mix(C,"#ffffff",.45),opacity:0},el); el.insertBefore(haze,slab);
  const N=o.n||90, share=o.share||.4, w0=[], D=Array.from({length:N},(_,i)=>{ const v=.45+1.1*Math.abs(hash(i*3.7)); w0.push(v); return {e:make("circle",{fill:C,stroke:edge,"stroke-width":.9,r:0},el),out:0,x:0,y:0,vx:0,vy:0,k:i}; }), sum=w0.reduce((a,b)=>a+b,0); let part=0, t=0, sh=0, wob=0, turned=0;
  return {el,get layered(){ return 1-part; },draw(q={}){ if(!lq.full||!V.ready()) return this; const dt=clamp(q.dt||0,0,.05); t+=dt; sh+=((q.shake||0)-sh)*Math.min(1,dt*(q.shake>sh?6:3)); /* the drops turn with the vessel, and the layers stay level */ const an=(q.angle||0)*Math.PI/180, da=an-turned; turned=an; if(da) for(const d of D){ const c=Math.cos(da), z=Math.sin(da); [d.x,d.y]=[d.x*c-d.y*z,d.x*z+d.y*c]; } const y0=lq.y, H=(lq.bottom-y0)*share, [l0,r0]=lq.walls(y0+8), wide=r0-l0; part=D.reduce((a,d,i)=>a+(d.out?w0[i]/sum:0),0); const yi=y0+H*(1-part);
    if(sh>.25&&dt){ let n=dt*N*sh*1.25+hash(t*91)*.5; for(const d of D){ if(n<=0) break; if(d.out||hash(d.k*5.1+Math.floor(t*60))<.2) continue; n--; const [l,r]=lq.walls(yi); Object.assign(d,{out:1,x:lerp(l+6,r-6,.5+.5*hash(t*37+d.k)),y:yi+3,vx:hash(d.k+t)*90,vy:40+90*Math.abs(hash(d.k*2+t)),g:0}); } }
    wob+=dt*(3+sh*26); D.forEach((d,i)=>{ if(!d.out){ d.e.setAttribute("r",0); return; } const R=Math.sqrt(H*wide*w0[i]/sum/Math.PI)*.94; d.g=Math.min(1,d.g+dt*6); const r=R*smooth(d.g), small=clamp(R/6,.5,1.3); if(sh>.12){ d.vx+=(hash(i*9.1+Math.floor(t*9))*260*sh-d.vx)*Math.min(1,dt*7); d.vy+=(hash(i*4.3+Math.floor(t*8)+7)*300*sh-d.vy)*Math.min(1,dt*7); } else { d.vx+=(hash(i+Math.floor(t*2))*9-d.vx)*Math.min(1,dt*3); d.vy+=(-(14+24*small)-d.vy)*Math.min(1,dt*2.4); }
      d.x+=d.vx*dt; d.y+=d.vy*dt; const top=yi+(sh>.12?2:0); let [l,rr]=lq.walls(d.y); d.x=clamp(d.x,l+r+1,rr-r-1); d.y=Math.min(d.y,lq.bottom-r-1); [l,rr]=lq.walls(d.y); d.x=clamp(d.x,l+r+1,rr-r-1); if(d.y<top+r*.7){ if(sh<=.12){ d.wait=(d.wait||0)+dt; d.y=top+r*.7; if(d.wait>.12+.5*Math.abs(hash(i*7.7))){ d.out=0; d.wait=0; } } else d.y=Math.max(d.y,top+r*.5); }
      d.e.setAttribute("r",f1(r)); d.e.setAttribute("cx",f1(d.x)); d.e.setAttribute("cy",f1(d.y)); });
    for(let i=0;i<D.length;i++) if(D[i].out&&sh<=.12) for(let j=i+1;j<D.length;j++){ const a=D[i], b=D[j]; if(!b.out) continue; const m=(+a.e.getAttribute("r")+ +b.e.getAttribute("r"))*.92, dx=b.x-a.x, dy=b.y-a.y; if(Math.abs(dx)>m||Math.abs(dy)>m) continue; const z=Math.hypot(dx,dy)||.1; if(z<m){ const k=(m-z)/2*.35; a.x-=dx/z*k; b.x+=dx/z*k; a.y-=dy/z*k; b.y+=dy/z*k; } }
    const [l,r]=lq.walls(Math.max(y0+2,yi)), P=[], Q=[]; for(let i=0;i<=16;i++){ const x=lerp(l-3,r+3,i/16); P.push([x,lq.at(clamp(x,l+1,r-1))]); Q.push([x,yi+Math.sin(i*1.1+wob)*(.5+2.6*sh)*Math.min(1,H*(1-part)/8)]); } const thin=H*(1-part)<1.2; slab.setAttribute("d",thin?"M0 0":curve(P)+"L"+curve(Q.slice().reverse()).slice(1)+"Z"); rim.setAttribute("d",thin?"M0 0":curve(Q)); haze.setAttribute("d",curve(P)+`V${f1(lq.bottom+4)}H${f1(l-4)}Z`); haze.setAttribute("opacity",(.42*part).toFixed(3)); return this; }}; };

/* ---------------- squeeze ----------------
   A soft bag that gives when it is pressed and wobbles back, such as an instant hot or cold pack (EQ.pack). el = the group with the drawing, item = the drawing.
   draw({dt, press 0-1, shake 0-1}) */
M.squeeze=function(o){ const w=o.item.w, h=o.item.h, a=[0,0], b=[0,0]; let t=0; return {get press(){ return a[0]; },draw(q={}){ const dt=clamp(q.dt||0,0,.05); t+=dt; for(let i=0;i<4;i++){ const e=dt/4; a[1]+=((q.press||0)-a[0])*e*260-a[1]*e*11; a[0]+=a[1]*e; const to=(q.shake||0)*Math.sin(t*17)*4.4; b[1]+=(to-b[0])*e*420-b[1]*e*14; b[0]+=b[1]*e; } const k=a[0]; o.el.setAttribute("transform",`${o.at||""} translate(${f1(w/2)} ${f1(h)}) rotate(${b[0].toFixed(2)}) scale(${(1+.09*k).toFixed(4)} ${(1-.13*k).toFixed(4)}) skewX(${(k*2.2*Math.sin(t*3)).toFixed(2)}) translate(${f1(-w/2)} ${f1(-h)})`); return this; }}; };
/* warm or cold air next to something: wavy lines that rise (hot) or a pale mist that sinks (cold). draw({dt, rate 0-1}) */
M.waves=function(o={}){ const el=make("g",{"data-fx":1,fill:"none","stroke-linecap":"round"}), n=o.n||3, w=o.w||80, h=o.h||44, L=Array.from({length:n*2},(_,i)=>({e:make("path",{stroke:o.color||"#f76707","stroke-width":o.line||4},el),u:i/(n*2),k:i%n})); let r=0, t=0; return {el,draw(q={}){ const dt=clamp(q.dt||0,0,.05); t+=dt; r+=((q.rate||0)-r)*Math.min(1,dt*2); L.forEach(p=>{ p.u=(p.u+dt*(.2+.2*r))%1; const x0=(p.k+.5)/n*w-w/2+hash(p.k*3)*5, P=[], y=-p.u*h*(o.down?-1:1); for(let i=0;i<=8;i++) P.push([x0+Math.sin(i*.95+t*3+p.k*2)*3.4,y-(o.down?-1:1)*i*2.6]); p.e.setAttribute("d",curve(P)); p.e.setAttribute("opacity",(r*.85*Math.sin(Math.PI*p.u)).toFixed(3)); }); return this; }}; };

/* ---------------- half-life ----------------
   A sample of atoms that decay one at a time, at random. draw({dt, speed}): speed = half-lives per second. Each atom has the same chance in every moment,
   so about half are left after each half-life, but never exactly. cell(x, y, r, decayed 0-1) draws one atom. left, time (in half-lives), clear(). */
M.halflife=function(o){
  const n=o.n||100, cols=o.cols||10, step=o.step||26, r=o.r||11, el=make("g",{}), A=[]; let seed=o.seed||Math.floor(Math.random()*1e6)+1, time=0, left=n, path=[[0,n]]; const rnd=()=>(seed=seed*16807%2147483647)/2147483647; for(let i=0;i<5;i++) rnd();
  for(let i=0;i<n;i++){ const x=step*(i%cols+.5), y=step*(Math.floor(i/cols)+.5), g=make("g",{transform:`translate(${f1(x)} ${f1(y)})`},el), halo=make("circle",{r:0,fill:"none",stroke:o.flash||"#f2b705"},g), a=make("g",{},g), b=make("g",{opacity:0},g); a.innerHTML=o.before(r); b.innerHTML=o.after(r); A.push({g,halo,a,b,x,y,when:0,u:0}); }
  const set=()=>{ A.forEach(q=>{ q.when=-Math.log2(1-rnd()*.999999); q.u=0; q.a.setAttribute("opacity",1); q.b.setAttribute("opacity",0); q.halo.setAttribute("r",0); q.g.setAttribute("transform",`translate(${f1(q.x)} ${f1(q.y)})`); }); time=0; left=n; path=[[0,n]]; }; set();
  return {el,get left(){ return left; },get time(){ return time; },get path(){ return path; },clear:set,draw(q={}){ const dt=clamp(q.dt||0,0,.05), was=time; time=Math.min(o.end||6,time+dt*(q.speed||0)); left=0; for(const p of A){ if(p.when>time){ left++; continue; } if(p.u>=1) continue; p.u=Math.min(1,p.u+dt/.7); const u=p.u, s=1+.32*Math.sin(Math.PI*Math.min(1,u*2.2))*(1-u); p.g.setAttribute("transform",`translate(${f1(p.x+(u<.35?Math.sin(u*90)*1.6*(1-u/.35):0))} ${f1(p.y)}) scale(${s.toFixed(3)})`); /* one symbol is gone before the next one shows */ p.b.setAttribute("opacity",smooth((u-.3)*4.5).toFixed(2)); p.a.setAttribute("opacity",(u<.3?1-.75*smooth(u/.3):Math.max(0,.25-(u-.3)*3)).toFixed(2)); p.halo.setAttribute("r",f1(r+u*r*1.1)); p.halo.setAttribute("stroke-width",f1(3.4*(1-u))); p.halo.setAttribute("opacity",(1-u).toFixed(2)); }
    if(time>was&&(left!==path[path.length-1][1]||time-path[path.length-1][0]>.05)) path.push([time,left]); return this; }}; };

/* ---------------- fast crystals ----------------
   Needles that shoot out from a seed crystal in a supersaturated solution and fill it. start(x, y) = where the seed touches the liquid, in the
   numbers of the vessel. draw({dt, speed}): speed 1 is about 5 s for a flask. grown = 0 to 1, made = how much grew in this frame, clear() takes
   the crystals away. The needles stay inside the glass and under the surface. */
M.grow=function(o){
  const lq=o.liquid, V=inside(o.vessel,lq), C=o.color||"#ffffff", line=o.line||mix(C,"#35607d",.4), el=make("g",{}); lq.over(el); const cake=make("path",{fill:mix(C,"#8fb9d6",.05)},el), far=make("g",{},el), near=make("g",{},el), cap=make("path",{fill:"none",stroke:mix(C,"#8fb9d6",.05),"stroke-width":4.5,opacity:0},el); let L=[], rays=[], S=null, front=0, max=1, out=1, made=0, grown=0;
  const room=(x,y)=>{ if(y<lq.y+1.5||y>V.bottom-2.5) return false; const [l,r]=V.walls(y); return x>l+.5&&x<r-.5&&y<V.floor(x); }, reach=(x,y,a,m)=>{ const c=Math.cos(a), q=Math.sin(a); let d=0; while(d<m&&room(x+c*(d+2),y+q*(d+2))) d+=2; return d; };
  const add=(x,y,a,len,b,w,g)=>{ len=reach(x,y,a,len); if(len<5) return; const k=L.length, e=make("path",{fill:mix(C,"#7fb0d2",.16*Math.abs(hash(k*3.3))),stroke:line,"stroke-width":.55,"stroke-linejoin":"round"},g); L.push({e,x,y,c:Math.cos(a),q:Math.sin(a),len,b,w,now:-1}); };
  const api={el,get grown(){ return grown; },get made(){ return made; },get growing(){ return !!S&&grown<1; },clear(){ S=null; made=0; grown=0; return api; },
    start(x,y){ if(!V.ready()||S) return api; L.forEach(n=>n.e.remove()); L=[]; out=1; S=[x,Math.max(y,lq.y+3)]; front=0; grown=0; const N=64; rays=Array.from({length:N},(_,i)=>{ const a=i/N*Math.PI*2; return {a,d:reach(S[0],S[1],a,900),j:1-.12*Math.abs(hash(i*2.9))}; }); max=Math.max(...rays.map(r=>r.d)); const step=(V.walls((V.top+V.bottom)/2)[1]-V.walls((V.top+V.bottom)/2)[0])*.085;
      for(let i=0;i<46;i++){ const a=i/46*Math.PI*2+hash(i*1.7)*.05, d=reach(S[0],S[1],a,900); if(d<8) continue; for(let r=step*.6,k=0;r<d-6;r+=step*(1.15+.35*hash(i*7+k)),k++) for(const z of [-1,1]) if(hash(i*13+k*5+z)>-.55) add(S[0]+Math.cos(a)*r,S[1]+Math.sin(a)*r,a+z*(.32+.3*Math.abs(hash(i*3+k+z))),step*(1.5+1.1*Math.abs(hash(i+k*3.1+z))),r,1.5+1.1*Math.abs(hash(i*5+k)),k%2?far:near); add(S[0],S[1],a,d,0,2.2+Math.abs(hash(i*4.1)),near); } return api; },
    draw(q={}){ const dt=clamp(q.dt||0,0,.05); made=0; if(!S){ if(L.length){ out=Math.max(0,out-dt/.5); el.setAttribute("opacity",smooth(out).toFixed(2)); if(out<=0){ L.forEach(n=>n.e.remove()); L=[]; cake.setAttribute("d",""); cap.setAttribute("opacity",0); } } return api; } el.setAttribute("opacity",1);
      if(grown<1){ const was=grown; if(lq.line) cap.setAttribute("d",lq.line); cap.setAttribute("opacity",smooth((grown-.72)/.2).toFixed(2)); front=Math.min(max+34,front+dt*(q.speed==null?1:q.speed)*max/4.6); grown=clamp(front/(max+34),0,1); made=grown-was; cake.setAttribute("d",curve(rays.map(r=>[S[0]+Math.cos(r.a)*Math.min(r.d+1.5,Math.max(0,front-9)*r.j),S[1]+Math.sin(r.a)*Math.min(r.d+1.5,Math.max(0,front-9)*r.j)]).concat([[S[0]+Math.min(rays[0].d+1.5,Math.max(0,front-9)*rays[0].j),S[1]]]))+"Z");
        for(const n of L){ const l=clamp(front-n.b,0,n.len); if(l===n.now) continue; n.now=l; if(l<=0){ n.e.setAttribute("d",""); continue; } const w=n.w*Math.min(1,.35+l/n.len*.65), tip=Math.min(l*.45,w*3.2), P=(u,v)=>`${f1(n.x+n.c*u-n.q*v)} ${f1(n.y+n.q*u+n.c*v)}`; n.e.setAttribute("d",`M${P(0,-w*.6)}L${P(l-tip,-w)}L${P(l,0)}L${P(l-tip,w)}L${P(0,w*.6)}Z`); } } return api; }};
  return api; };

/* ---------------- a solid that changes color ----------------
   Crystals or a powder that change color grain by grain, such as a blue hydrate that turns white. from = the drawing on the page (a group), to = the same
   drawing in the other color, as text. draw({dt, heat, wet}): heat turns the grains from the bottom and the edges up, and wet turns them back from the top.
   done = 0 to 1 of the solid has changed, set(v) for a jump. */
M.recolor=function(o){
  const box=make("g",{}); box.innerHTML=o.to; const A=[...o.from.querySelectorAll("*")], B=[...box.querySelectorAll("*")]; if(A.length!==B.length) throw new Error("the two drawings are not the same"); const hex=/^#[0-9a-f]{6}$/i, Q=[]; let mean=0;
  A.forEach((e,i)=>{ const f=["fill","stroke","stop-color"].map(k=>[k,e.getAttribute(k),B[i].getAttribute(k)]).filter(([,a,b])=>a!==b&&hex.test(a||"")&&hex.test(b||"")); if(!f.length) return; let x=0, y=0, moved=false; for(let n=e;n&&n!==o.from;n=n.parentNode){ const m=/translate\(([-\d.]+)[ ,]+([-\d.]+)/.exec(n.getAttribute("transform")||""); if(m){ x+=+m[1]; y+=+m[2]; if(/rotate/.test(n.getAttribute("transform"))) moved=true; } } Q.push({e,f,x,y,moved,k:0,s:-1}); });
  const P=Q.filter(q=>q.moved), lo=f=>Math.min(...P.map(f)), hi=f=>Math.max(...P.map(f)), x0=lo(q=>q.x), x1=hi(q=>q.x), y0=lo(q=>q.y), y1=hi(q=>q.y); let last=.5; Q.forEach((q,i)=>{ if(q.moved) last=.2*(y1-q.y)/(y1-y0||1)+.14*(1-Math.abs(q.x-(x0+x1)/2)/((x1-x0)/2||1))+.36*hash(q.x*1.31+q.y*2.7); q.o=last; }); { const R=[...Q].sort((a,b)=>a.o-b.o); R.forEach((q,i)=>q.o=i/R.length); }
  const paint=()=>{ mean=0; for(const q of Q){ mean+=q.k; const s=Math.round(q.k*50)/50; if(s===q.s) continue; q.s=s; q.f.forEach(([k,a,b])=>q.e.setAttribute(k,s<=0?a:s>=1?b:mix(a,b,s))); } mean/=Q.length||1; }; paint();
  return {get done(){ return mean; },set(v){ Q.forEach(q=>q.k=v); paint(); return this; },draw(q={}){ const dt=clamp(q.dt||0,0,.05), h=q.heat||0, w=q.wet||0; if(h>0&&mean<1) Q.forEach(p=>p.k=Math.min(1,p.k+dt*h*clamp((mean+.14-p.o)/.14,0,1)*2.2)); if(w>0&&mean>0) Q.forEach(p=>p.k=Math.max(0,p.k-dt*w*clamp(((1-mean)+.14-(1-p.o))/.14,0,1)*1.2)); if(h>0||w>0) paint(); return this; }}; };

/* ---------------- crush ----------------
   Crystals in a mortar that break into small pieces and then into a fine powder. at = [x, y] = the middle of the pile, w and h = its size. back goes
   behind the pestle and front before it. draw({work}): 0 = large crystals, 1 = fine powder. */
M.crush=function(o){
  const C=o.color||"#339af0", line=mix(C,"#0b1c33",.5), [cx,cy]=o.at, w=o.w||80, h=o.h||22, el={back:make("g",{}),front:make("g",{})}, B=[], id=uid(); gradient(make("defs",{},el.back),id,{x1:.2,y1:0,x2:.75,y2:1},[[0,mix(C,"#ffffff",.52)],[.5,mix(C,"#ffffff",.3)],[1,mix(C,"#0b1c33",.12)]]); const heap={back:make("path",{fill:`url(#${id})`,stroke:mix(C,"#0b1c33",.4),"stroke-width":1.1,"stroke-linejoin":"round"},el.back),front:make("path",{fill:`url(#${id})`},el.front)}, grit=["back","front"].map(n=>["#ffffff","#0b1c33"].map(q=>make("path",{fill:"none",stroke:mix(C,q,.5),"stroke-width":w*.013,"stroke-linecap":"round"},el[n])));
  const chip=(x,y,r,n,g,k)=>{ const P=Array.from({length:n},(_,i)=>{ const a=i/n*TAU+hash(k*3+i)*.4, q=r*(1+.24*hash(k*7+i)); return [Math.cos(a)*q,Math.sin(a)*q*.86]; }), e=make("g",{},g), d="M"+P.map(q=>f1(q[0])+" "+f1(q[1])).join("L")+"Z"; make("path",{d,fill:mix(C,hash(k)>0?"#ffffff":"#0b1c33",.12+.12*Math.abs(hash(k*5))),stroke:line,"stroke-width":r>4?1.3:.7,"stroke-linejoin":"round"},e); if(r>3) make("path",{d:`M${f1(P[0][0]*.1)} ${f1(-r*.1)}L${P.slice(-3).map(q=>f1(q[0]*.96)+" "+f1(q[1]*.96)).join("L")}Z`,fill:"#fff",opacity:.42},e); return {e,x,y,r}; };
  /* a heap that fills the bottom: rows from the back to the front, each a little lower, with darker crystals under them and a shadow where the heap meets the wall */
  const ROW=[4,6,7,6], RU=[.5,.78,.95,.9], RY=[-.62,-.3,.1,.5], bed=make("g",{}); el.back.prepend(bed); const spread=(W,T,B)=>{ const L=[]; for(let i=0;i<=16;i++){ const u=i/8-1; L.push([cx+u*W,cy+h*(B-(B-T)*Math.pow(Math.max(0,1-u*u),.7))]); } return curve(L)+`Q${f1(cx)} ${f1(cy+h*1.5)} ${f1(cx-W)} ${f1(cy+h*B)}Z`; };
  make("path",{d:spread(w*.6,-.72,.42),fill:"#4a3a28",opacity:.16},bed); make("path",{d:spread(w*.545,-.62,.44),fill:"#4a3a28",opacity:.2},bed); const under=make("path",{d:spread(w*.49,-.5,.5),fill:mix(C,"#0b1c33",.42)},bed); const N=23;
  for(let i=0;i<N;i++){ let r=0, c0=i; while(c0>=ROW[r]) c0-=ROW[r++]; const u=((c0+.5)/ROW[r]*2-1)*RU[r]+hash(i*3)*.05, x=cx+u*w/2, y=cy+h*(RY[r]+.42*u*u*(1.3-r*.3)+.07*hash(i*5)), g=r>2?el.front:el.back, b=chip(x,y,w*.082*(1+.2*hash(i*9)),6,g,i+1); b.t=.03+.42*(((i*7)%N)/N); b.kids=Array.from({length:9},(_,j)=>{ const a=j/9*TAU+hash(i+j), q=w*(.03+.09*Math.abs(hash(i*5+j))), c=chip(clamp(x+Math.cos(a)*q,cx-w*.47,cx+w*.47),y+Math.sin(a)*q*.34,w*.028*(1+.3*hash(j+i*2)),5,g,40+i*9+j); c.t=.42+.36*Math.abs(hash(i*2.3+j*5.1)); c.tx=lerp(c.x,cx,.32); c.ty=Math.max(c.y,cy-h*.12); c.x0=x; c.y0=y; return c; }); B.push(b); }
  const mound=(k,f)=>{ const W=w/2*(.7+.34*k), H=h*1.0*k, L=[]; for(let i=0;i<=22;i++){ const u=i/11-1; L.push([cx+u*W,cy+h*(f?.38:.3)-(1-u*u)*H*(f?.45:1)+hash(i*2+(f?9:0))*1.5]); } return curve(L)+`Q${f1(cx)} ${f1(cy+h*.62)} ${f1(cx-W)} ${f1(cy+h*(f?.38:.3))}Z`; }; let was=-1;
  return {el,draw(q){ const k=clamp(q.work,0,1); if(k===was) return this; was=k; const pw=smooth((k-.4)/.6); under.setAttribute("opacity",(1-smooth((k-.5)/.25)).toFixed(2)); ["back","front"].forEach(n=>{ heap[n].setAttribute("d",pw>.01?mound(pw,n==="front"):""); heap[n].setAttribute("opacity",smooth(pw*3).toFixed(2)); });
    grit.forEach((g,f)=>g.forEach((e,c)=>{ let d=""; const W=w/2*(.7+.34*pw)*.86, H=h*1.0*pw; for(let i=0;i<34&&pw>.1;i++){ const u=hash(i*3.3+c*50+f*90), v=Math.abs(hash(i*7.1+c*31+f*17)), top=cy+h*(f?.38:.3)-(1-u*u)*H*(f?.45:1), y=lerp(top+1.6,cy+h*.42,v); if(y>top+1) d+=`M${f1(cx+u*W)} ${f1(y)}h.1`; } e.setAttribute("d",d); e.setAttribute("opacity",(.8*smooth(pw*2)).toFixed(2)); }));
    for(const b of B){ const u=clamp((k-b.t)/.05,0,1); b.e.setAttribute("display",u>=1?"none":"inline"); if(u<1) b.e.setAttribute("transform",`translate(${f1(b.x)} ${f1(b.y)}) scale(${(1-.55*u).toFixed(2)})`); for(const c of b.kids){ const z=1-smooth((k-c.t)/.12), sink=smooth((k-.4)/.3); c.e.setAttribute("display",u<=0||z<=.02?"none":"inline"); if(u>0&&z>.02) c.e.setAttribute("transform",`translate(${f1(lerp(lerp(c.x0,c.x,smooth(u)),c.tx,sink))} ${f1(lerp(lerp(c.y0,c.y,smooth(u)),c.ty,sink)-Math.sin(Math.PI*u)*4)}) scale(${z.toFixed(2)})`); } } return this; }}; };

/* ---------------- test paper ----------------
   A strip of litmus or other test paper. Its bottom middle is at 0,0. draw({dt, under}): under = how many units of it are in the liquid. The liquid soaks up
   the strip, and the color follows right behind. color(c) = the color it turns to (null = no change), clear() = a dry strip. */
M.paper=function(o){
  const w=o.w||16, h=o.h||110, dry=o.dry, el=make("g",{}), id=uid(), c=make("clipPath",{id},make("defs",{},el)); make("rect",{x:-w/2,y:-h,width:w,height:h,rx:1.5},c); make("rect",{x:-w/2,y:-h,width:w,height:h,rx:1.5,fill:dry},el); const g=make("g",{"clip-path":`url(#${id})`},el), wet=make("path",{fill:mix(dry,"#1b2328",.14)},g), dye=make("path",{},g); make("path",{d:`M${f1(-w*.3)} ${-h+4}V-4`,stroke:"#fff","stroke-width":w*.13,"stroke-linecap":"round",opacity:.4},el); make("rect",{x:-w/2,y:-h,width:w,height:h,rx:1.5,fill:"none",stroke:"#3b332e","stroke-width":1.5},el);
  let to=null, up=0, turn=0, soak=0, sd=o.seed||1; const area=(y,k)=>{ const L=[]; for(let i=0;i<=6;i++) L.push([-w/2+w*i/6,-y+hash(sd*7+i*2.3+k)*2.2]); return `M${-w/2} 2V${f1(L[0][1])}`+curve(L).replace("M","L")+`V2Z`; };
  return {el,get turned(){ return to&&up>2?clamp(turn/up,0,1):0; },color(q){ to=q; return this; },clear(){ up=turn=soak=0; return this; },draw(q={}){ const dt=clamp(q.dt||0,0,.05), u=Math.max(0,q.under||0); if(u>1) soak+=dt; const goal=u>1?Math.min(h-12,u+7*Math.sqrt(soak)):up; up=Math.max(up,Math.min(goal,up+dt*160)); turn=Math.min(up-1.5,turn+dt*(10+Math.max(0,up-turn)*1.7)); wet.setAttribute("d",up>.5?area(up,0):""); if(to&&turn>.5){ dye.setAttribute("d",area(turn,5)); dye.setAttribute("fill",to); } else dye.setAttribute("d",""); return this; }}; };

/* ---------------- scissors ----------------
   Scissors that open and close (EQ.scissors). el = the group with the drawing. draw(u): 0 = closed, 1 = wide open. The blades point to the right. */
M.snip=function(o){
  const g=o.el, H=[...g.querySelectorAll("g[transform^=rotate]")].filter(e=>/rotate\(-?13 76 43\)/.test(e.getAttribute("transform"))).map(e=>({e,k:/\(-/.test(e.getAttribute("transform"))?-1:1})), shine=[...g.querySelectorAll("path")].pop(); if(H.length!==4) throw new Error("the scissors drawing has changed"); if(shine&&!shine.closest("g[transform^=rotate]")) shine.remove(); /* the highlights don't turn with the blades */
  /* one blade goes over the paper and the other goes under it: the far blade shows only up to paper = the x of the edge of the paper, in the numbers of the scissors */
  const id=uid(), r=make("rect",{x:-60,y:-90,height:260,width:400},make("clipPath",{id},make("defs",{},g))), far=make("g",{"clip-path":`url(#${id})`}); H[0].e.before(far); far.append(H[0].e);
  return {el:g,draw(u,paper){ r.setAttribute("width",paper==null?400:Math.max(0,60+paper).toFixed(1)); H.forEach(h=>h.e.setAttribute("transform",`rotate(${(h.k*lerp(1.5,17,clamp(u,0,1))).toFixed(2)} 76 43)`)); return this; }}; };

/* ---------------- burning paper ----------------
   A sheet that burns from the bottom up. paper = a drawing of the sheet as text, w and h = its size, side = [left, right], the empty space beside the sheet, from = where the sheet starts (y of its lower
   edge). draw({dt, t, burn, lit}): burn = 0 to 1 of the sheet is gone. The edge is brown, black and glowing, flames follow it, and flakes of ash fall
   to floor. */
M.char=function(o){
  const w=o.w, h=o.h, y1=o.from==null?h:o.from, y0=o.top||0, el=make("g",{}), id=uid(), defs=make("defs",{},el), cp=make("path",{},make("clipPath",{id},defs)), g=make("g",{"clip-path":`url(#${id})`},el); g.innerHTML=o.paper; const brown=make("path",{fill:"none",stroke:"#8a5a2b","stroke-width":17,opacity:.34},g), dark=make("path",{fill:"none",stroke:"#4a2c14","stroke-width":8,opacity:.6},g), black=make("path",{fill:"none",stroke:"#1d1510","stroke-width":4.5},g), glow=make("path",{fill:"none",stroke:"#ff8a2a","stroke-width":1.8,"stroke-linecap":"round","stroke-dasharray":"9 7 15 5 6 11"},g);
  const F=[-.36,-.13,.1,.33].map((x,i)=>{ const f=M.flame({kind:"candle",h:[46,66,58,42][i],phase:i*7+3}), e=make("g",{},el); e.append(f.el); return {f,e,x}; }), ash=make("g",{},el), bits=Array.from({length:26},(_,i)=>({e:make("path",{d:"M-4 0Q-2 -3 1 -2T5 1Q1 3 -4 0Z",fill:i%3?"#3c3a39":"#77716c",opacity:0},ash),on:0})); let size=0, owed=0, last=0, n=0;
  const edge=(b,x)=>lerp(y1+.8,y0-16,b)+(hash(Math.round(x/w*8)*3.1)*5+Math.sin(x*.21+b*17)*3.4)*smooth(b*9);
  return {el,clear(){ bits.forEach(b=>{ b.on=0; b.e.setAttribute("opacity",0); }); size=0; owed=0; n=0; last=0; return this; },get edge(){ return edge(last,w/2); },draw(q={}){ const dt=clamp(q.dt||0,0,.05), b=clamp(q.burn||0,0,1), lit=q.lit?1:0; const P=[], sd=(o.side||[0,0])[0], sr=(o.side||[0,0])[1]; for(let i=0;i<=16;i++){ const x=lerp(sd,w-sr,i/16); P.push([x,edge(b,x)]); } const d=curve(P); if(b<.985) cp.setAttribute("d",d+`V${-40}H${sd}Z`); g.setAttribute("display",b<.985?"inline":"none"); [brown,dark,black,glow].forEach(e=>{ e.setAttribute("d",d); e.setAttribute("display",b>.004?"inline":"none"); }); size+=(lit*(b>.97?0:1)-size)*Math.min(1,dt*3.5); glow.setAttribute("opacity",(.35+.65*size).toFixed(2)); glow.setAttribute("stroke-dashoffset",f1(Math.sin((q.t||0)*2)*5));
      F.forEach((f,i)=>{ const x=w*(.5+f.x), s=size*clamp((b+.03)*7-Math.abs(f.x)*1.4,0,1)*clamp((.985-b)*8,0,1); f.e.setAttribute("transform",`translate(${f1(x)} ${f1(edge(b,x)+3)})`); f.e.setAttribute("opacity",s>.03?1:0); f.f.draw({t:(q.t||0)+i*1.7,size:s*(1+.12*Math.sin((q.t||0)*3+i*2))}); });
      if(lit&&b>last) owed+=(b-last)*24; last=b; while(owed>1){ owed--; const p=bits[n++%bits.length], x=w*(.5+.44*hash(n*2.7)); Object.assign(p,{on:1,x,y:edge(b,x)+3,vx:hash(n*5)*16,vy:6,a:hash(n)*90,s:.7+.4*Math.abs(hash(n*9)),f:(o.floor||y1+60)-1-Math.abs(hash(n*4))*5}); }
      bits.forEach((p,i)=>{ if(p.on!==1) return; p.vy+=(46-p.vy)*dt*2; p.y+=p.vy*dt; p.x+=(p.vx+Math.sin(p.y*.09+i)*20)*dt; p.a+=dt*60; if(p.y>=p.f){ p.y=p.f; p.on=2; } p.e.setAttribute("opacity",.92); p.e.setAttribute("transform",`translate(${f1(p.x)} ${f1(p.y)}) rotate(${f1(p.on===2?hash(i)*14:p.a)}) scale(${p.s.toFixed(2)})`); }); return this; }}; };

/* ---------------- rinse ----------------
   Bits of a solid that stick to the inside of a tilted vessel until water washes them out. item = the drawing of the vessel, side = -1 when it is tipped to
   the left. The bits and the thin layer of water are in el, in the numbers of the vessel. draw({dt, flow}): returns out, how many went over the rim in this frame.
   left = 1 to 0 of the bits. */
M.rinse=function(o){
  const it=o.item, C=o.color||"#b5562a", line=mix(C,"#1c1410",.5), sd=o.side||-1, n=o.n||30, el=make("g",{}), film=make("path",{fill:"#a9d6f5",opacity:0},el), gleam=make("path",{fill:"none",stroke:"#fff","stroke-width":1.6,"stroke-linecap":"round",opacity:0},el), lip=sd<0?it.lipL:it.lipR, x0=lip[0]-sd*2.6, yb=it.floor[1]-1, L=yb-lip[1]; let amt=0, t=0, left=1;
  const B=Array.from({length:n},(_,i)=>{ const r=2.6+2.1*Math.abs(hash(i*3.7)), g=make("path",{d:"M"+Array.from({length:7},(_,k)=>{ const a=k/7*TAU, q=r*(1+.32*hash(i*7+k)); return f1(Math.cos(a)*q)+" "+f1(Math.sin(a)*q); }).join("L")+"Z",fill:mix(C,hash(i)>0?"#ffffff":"#2a1206",.16*Math.abs(hash(i*2))),stroke:line,"stroke-width":.9,"stroke-linejoin":"round"},el); return {g,r}; });
  const set=()=>{ B.forEach((b,i)=>{ const u=Math.pow((i+.5)/n,1.25); b.u=u*.8; b.d=b.r*.9+Math.abs(hash(i*5.3))*(u<.35?20:7); b.v=0; b.on=1; b.hold=.15+.85*Math.abs(hash(i*8.1)); b.g.setAttribute("display","inline"); }); left=1; }; set(); /* u = 0 at the floor and 1 at the rim, d = the distance from the wall */
  return {el,clear:set,get left(){ return left; },draw(q={}){ const dt=clamp(q.dt||0,0,.05); t+=dt; amt+=((q.flow||0)-amt)*Math.min(1,dt*(q.flow?3:1.2)); let out=0, k=0; for(const b of B){ if(!b.on) continue; const push=amt*1.5-b.hold*.62; b.v+=((push>0?push*.42:0)-b.v)*Math.min(1,dt*2.4); b.u+=b.v*dt*(1+.5*b.u); b.d+=(b.r*.75-b.d)*Math.min(1,b.v*dt*9); if(b.u>=1.01){ b.on=0; out++; b.g.setAttribute("display","none"); continue; } k++; b.g.setAttribute("transform",`translate(${f1(x0-sd*b.d)} ${f1(yb-L*b.u)}) rotate(${f1(b.u*400)})`); } left=k/n;
      const P=[]; for(let i=0;i<=12;i++){ const u=i/12; P.push([x0-sd*(2+amt*(4.4+1.5*Math.sin(t*9-u*11))*(1-.35*u)),yb-L*u]); } film.setAttribute("d",curve(P)+`L${f1(x0+sd*1.4)} ${f1(yb-L)}V${f1(yb)}Z`); film.setAttribute("opacity",(.8*smooth(amt*2.2)).toFixed(2)); gleam.setAttribute("d",curve(P.slice(2,10))); gleam.setAttribute("opacity",(.7*smooth(amt*2)).toFixed(2)); return {out,flow:amt}; }}; };

/* ---------------- what touches what ----------------
   Each lab says how its things meet, and motion-check.js looks at every frame to see if that is true. rel(name, [[kind, ...], ...]):
   ["grip", grip, thing, when]      a thing is between the jaws of M.grip while when() is true
   ["flame", flame, thing, when]    a thing is in a flame: in front of its back and behind its front
   ["mouth", tip, mouth]            tip() = the lowest point that goes in, mouth() = {x0, x1, y}. It gets below y only between x0 and x1
   ["inside", back, thing, front]   a thing is between the back and the front of a vessel
   ["touch", a, b, when]            the edges of two things meet while when() is true, and neither is far inside the other
   ["on", thing, y, when]           the lowest point of a thing is at y while when() is true
   ["clear", a, b]                  two things never touch
   ["pass", a, b, why]              one goes in front of the other, and that is right
   ["outside", thing, why]          this thing is meant to go past the edge of the picture
   ["shakes", thing, why]           this thing is meant to shake or jump */
M.rels={}; M.rel=(name,list)=>{ M.rels[name]=(M.rels[name]||[]).concat(list); };

/* ---------------- grip ----------------
   Tongs or tweezers that hold a thing between their two jaws. One jaw goes behind the thing and the other goes over it, so put the thing between
   back and front: svg.append(g.back, thing, g.front). tool = u => the drawing with its jaws u open (it needs back and front layers), at = the name of
   its point between the jaws, open and shut = the two states. draw({at, angle, open}): at = where the point between the jaws is. */
M.grip=function(o){
  const A=o.tool(Math.max(.001,o.shut||0)), B=o.tool(o.open==null?1:o.open), k=o.at||"grip"; if(!A.back||!A.front||!A[k]) throw new Error("this drawing has no back and front layer, or no point named "+k);
  const L=["back","front"].map(n=>{ const el=make("g",{}), q=M.morph({from:{...A,g:A[n]},to:{...B,g:B[n]},at:k}); el.append(q.el); return {el,q}; });
  return {back:L[0].el,front:L[1].el,draw(s={}){ const [x,y]=s.at||[0,0], t=`translate(${f1(x)} ${f1(y)})`+(s.angle?` rotate(${f1(s.angle)})`:"")+(o.flip?" scale(-1 1)":""); L.forEach(l=>{ l.q.draw(clamp(s.open||0,0,1)); l.el.setAttribute("transform",t); }); return this; }}; };

/* ---------------- gauge ----------------
   The needle of a pressure gauge (EQ.gauge). It swings to the new value and settles with a small overshoot, as a real needle does. el = the group with the
   drawing, max = the largest number on the dial. draw({dt, value}). shown = where the needle is. */
M.gauge=function(o){
  const nd=[...o.el.querySelectorAll('line[stroke="#e03131"]')].pop(); if(!nd) throw new Error("the gauge drawing has changed"); const cx=+nd.getAttribute("x1"), cy=+nd.getAttribute("y1"), L=Math.hypot(nd.getAttribute("x2")-cx,nd.getAttribute("y2")-cy), max=o.max||200; let x=o.value||0, v=0;
  const put=()=>{ const a=(-225+270*clamp(x/max,-.01,1.01))*Math.PI/180; nd.setAttribute("x2",f1(cx+Math.cos(a)*L)); nd.setAttribute("y2",f1(cy+Math.sin(a)*L)); }; put();
  return {get shown(){ return x; },draw(q={}){ const dt=clamp(q.dt||0,0,.05), to=q.value==null?x:q.value, n=Math.ceil(dt/.008); for(let i=0;i<n;i++){ v+=((to-x)*160-v*17)*dt/n; x+=v*dt/n; } put(); return this; }}; };

/* ---------------- toy balloon ----------------
   A tied balloon on a string (EQ.balloon) that gets larger and smaller and drifts a little. The knot is at 0,0 and the string hangs down from it.
   draw({dt, volume}): 1 = the size of the drawing. The width follows the cube root of the volume, as in a real balloon. */
M.swell=function(o){
  const it=o.item, el=make("g",{}), bag=make("g",{},el); const tmp=make("g",{}); tmp.innerHTML=it.g; const E=[...tmp.children], N=it.neck||[33,71], tie=it.neck?8.7:3, cord=E.find(e=>e.tagName==="path"&&/^M[\d.]+ [\d.]+[qC][^Z]*$/.test(e.getAttribute("d")||"")); if(!cord) throw new Error("the balloon drawing has changed"); E.forEach(e=>{ if(e!==cord) bag.append(e); }); const line=make("path",{fill:"none",stroke:"#7a6f66","stroke-width":1.8,"stroke-linecap":"round"}); el.prepend(line); const len=o.string==null?46:o.string; if(!len) line.remove(); let x=null, v=0, t=0;
  return {el,get size(){ return x||1; },draw(q={}){ const dt=clamp(q.dt||0,0,.05), to=Math.cbrt(Math.max(.02,q.volume==null?1:q.volume))*(o.scale||1); if(x==null) x=to; t+=dt; v+=((to-x)*70-v*11)*dt; x+=v*dt; const w=v*.35, a=(q.still?0:1)*(noise(t*.5)*2.6+noise(t*1.3+7)*1); bag.setAttribute("transform",`rotate(${a.toFixed(2)}) scale(${(x*(1+w)).toFixed(4)} ${(x*(1-w*.6)).toFixed(4)}) translate(${-N[0]} ${-N[1]})`); if(len) line.setAttribute("d",`M0 ${f1(tie*x)}q${f1(-5+a)} ${f1(len*.25)} ${f1(a*.4)} ${f1(len*.5)}T0 ${f1(len)}`); return this; }}; };

/* ---------------- icon ----------------
   The symbols of the buttons, drawn in the color of the word beside them. */
const ICONS={play:'<path d="M3.500 1.800L14 8L3.500 14.200Z"/>',pause:'<path d="M3 2H6.600V14H3ZM9.400 2H13V14H9.400Z"/>',step:'<path d="M2 1.800L10.600 8L2 14.200ZM11.600 1.800H14.400V14.200H11.600Z"/>',replay:'<path d="M3.600 3.800A6.300 6.300 0 1 1 1.700 8.300" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/><path d="M5.600 5.600H1V1Z"/><path d="M6.300 5.200L11 8L6.300 10.800Z"/>',again:'<path d="M4.100 4.400A5.700 5.700 0 1 1 2.300 8.700" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/><path d="M6.700 6.600H1.300V1.200Z"/>'};
M.icon=n=>`<svg class="mv-i" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">${ICONS[n]}</svg>`;

/* ---------------- player ----------------
   The controls that go with every animation, joined to the bottom of its picture: Play, Step, a timeline that can be dragged, and Speed.
     const p = AS.MOVE.player({host, picture, length:15, stages:[[0,"Drop 1"],[2.5,"Drop 2"]], restart(){ ... }, draw(dt,t){ ... }});   the loop: p.tick(dt);
   restart() puts the motion back to its first frame. draw(dt, t) moves it on by dt. Going back on the timeline starts again and runs quickly to that moment,
   so every motion can use it, as long as the same steps always give the same picture.
   length = seconds at Normal speed; leave it out for a motion that never ends, and there is no timeline. stages = [when it starts, its name].
   speeds = {Slow:.4, Normal:1} unless given; false = no Speed. action:true = the lab has its own main button, so Play is outlined.
   loop:true = it starts again at the end, for a machine that goes round and round.
   auto:false = it waits for Play. It also waits when the computer is set to reduce motion. picture: a click on it plays or pauses; leave it out if things in it can be dragged. */
M.player=function(o){
  if(!document.getElementById("mv-css")){ const c=document.createElement("style"); c.id="mv-css"; c.textContent=`.mv-bar{--c:var(--teal-btn,#1f8fa8);display:flex;flex-wrap:wrap;align-items:flex-start;gap:8px 12px;box-sizing:border-box;padding:10px 12px;background:#fff;border:1px solid #cfdde1;border-top:0;border-radius:0 0 10px 10px;font:16px/1.3 Inter,Arial,sans-serif;color:#1b2328}.mv-bar *{box-sizing:border-box}
.mv-bar button{font:600 16px/1 Inter,Arial,sans-serif;height:38px;margin:0;padding:0 14px;border-radius:8px;border:1.5px solid var(--c);background:#fff;color:#0E5F72;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;gap:8px}.mv-bar button:hover{background:#E7F6F9}.mv-bar .mv-play{width:112px;padding:0}.mv-bar .mv-main{background:var(--c);color:#fff}.mv-bar .mv-main:hover{background:#187a90}
.mv-bar button:disabled,.mv-bar button:disabled:hover{background:#EEF2F4;border-color:#cfdde1;color:#5f6b72;cursor:default}.mv-bar button:focus{outline:none}.mv-bar button:focus-visible{outline:3px solid #1b2328;outline-offset:2px;z-index:2}
.mv-line{position:relative;flex:1 1 200px;min-width:0}.mv-bar.mv-thin .mv-line{order:-1;flex-basis:100%}.mv-bar.mv-thin .mv-seg{margin-left:auto}.mv-line input{-webkit-appearance:none;appearance:none;position:relative;display:block;width:100%;height:38px;margin:0;background:none;cursor:pointer;touch-action:pan-y;--w:linear-gradient(90deg,var(--c) calc(12px + (100% - 24px)*var(--p,0)),#d5e0e4 0)}
.mv-line input::-webkit-slider-runnable-track{height:12px;border-radius:6px;background:var(--w);box-shadow:inset 0 0 0 2.5px #1b2328}.mv-line input::-moz-range-track{height:12px;border-radius:6px;background:var(--w);box-shadow:inset 0 0 0 2.5px #1b2328}
.mv-line input::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;margin-top:-6px;border-radius:50%;background:var(--c);border:2.5px solid #1b2328}.mv-line input::-moz-range-thumb{width:24px;height:24px;border-radius:50%;background:var(--c);border:2.5px solid #1b2328}
.mv-line input:focus{outline:none}.mv-line input:focus-visible::-webkit-slider-thumb{box-shadow:0 0 0 2px #fff,0 0 0 5px #1b2328}.mv-line input:focus-visible::-moz-range-thumb{box-shadow:0 0 0 2px #fff,0 0 0 5px #1b2328}
.mv-line i{position:absolute;top:8px;width:2px;height:22px;margin-left:-1px;background:#5f6b72;left:calc(12px + (100% - 24px)*var(--x))}.mv-names{position:relative;height:24px;margin-top:-4px}.mv-bar .mv-names button{position:absolute;top:0;height:24px;padding:0 4px;border:0;border-radius:5px;font-size:14px;font-weight:400;color:#47535a;background:none;left:calc(12px + (100% - 24px)*var(--x) - 5px)}.mv-bar .mv-names button:hover{background:#E7F6F9;color:#1b2328}.mv-bar .mv-names button[aria-current=true]{font-weight:700;color:#1b2328}
.mv-seg{display:inline-flex;align-items:center}.mv-seg span{font-weight:600;margin-right:8px}.mv-bar .mv-seg button{color:#1b2328;border-color:#8fb7c0;border-radius:0;margin-left:-1.5px;position:relative}.mv-bar .mv-seg button:first-of-type{border-radius:8px 0 0 8px;margin:0}.mv-bar .mv-seg button:last-of-type{border-radius:0 8px 8px 0}.mv-bar .mv-seg button[aria-pressed=true]{background:#CDEAF3;border-color:#0E5F72;box-shadow:inset 0 0 0 .5px #0E5F72;z-index:1}.mv-bar.mv-tiny{gap:8px 6px;padding:10px 8px}.mv-tiny .mv-seg span{display:none}.mv-bar.mv-tiny button{padding:0 8px;gap:6px}.mv-bar.mv-tiny .mv-play{width:96px;padding:0}.mv-bar.mv-tiny .mv-names button{padding:0 4px}.mv-i{flex:none;display:block}`; document.head.append(c); }
  const put=(tag,c,p)=>{ const e=document.createElement(tag); if(c) e.className=c; if(p) p.append(e); return e; }, btn=(p,w,c,f)=>{ const b=put("button",c,p); b.type="button"; b.innerHTML=w; b.onclick=f; return b; };
  const el=put("div","mv-bar",o.host), L=o.length, G=(o.stages||[]).map(q=>Array.isArray(q)?q:[q,""]), S=o.speeds===false?null:o.speeds||{Slow:.4,Normal:1}, still=matchMedia("(prefers-reduced-motion: reduce)").matches;
  let t=0, on=o.auto!==false&&!still, k=1, stop=null, word="", line=null, names=[], drawn=-1;
  const over=()=>L!=null&&t>=L-1e-6, begin=()=>{ t=0; stop=null; if(o.restart) o.restart(); if(o.draw) o.draw(0,0); };
  const toggle=()=>{ if(over()){ begin(); on=true; } else on=!on; stop=null; show(); };
  const play=btn(el,"","mv-play"+(o.action?"":" mv-main"),toggle), next=G.length?btn(el,M.icon("step")+"Step","mv-step",()=>{ const q=G.find(s=>s[0]>t+.02); stop=q?q[0]:null; on=true; show(); }):null;
  /* moves to a moment. Forward: runs on from here. Back: starts again */
  const seek=u=>{ u=clamp(u,0,L); on=false; stop=null; if(o.draw){ if(u<t-1e-6) begin(); while(t<u-1e-6){ const d=Math.min(.05,u-t); t+=d; M.fast=t<u-1e-6; /* a particle view is drawn only at the end */ try{ o.draw(d,t); } finally { M.fast=false; } } } t=u; show(); };
  if(L!=null){ const box=put("div","mv-line",el); G.forEach(([u])=>{ if(u>0) put("i","",box).style.setProperty("--x",u/L); }); line=put("input","",box); line.type="range"; line.min=0; line.max=L; line.step=.01; line.value=0; line.setAttribute("aria-label",o.name||"Place in the animation");
    let wait=0, cost=0; /* going back runs the motion again from its start. When that is slow, the handle moves freely and the picture follows as soon as the hand rests */
    line.oninput=()=>{ const u=+line.value; on=false; clearTimeout(wait); wait=setTimeout(()=>{ const a=performance.now(), back=line.value<t; seek(+line.value); if(back) cost=performance.now()-a; },cost>40&&u<t?130:0); line.style.setProperty("--p",u/L); };
    line.onkeydown=e=>{ const d={ArrowRight:.5,ArrowUp:.5,ArrowLeft:-.5,ArrowDown:-.5}[e.key]; if(d){ e.preventDefault(); seek(t+d); } else if(e.key===" "){ e.preventDefault(); toggle(); } };
    if(G.some(q=>q[1])){ const row=put("div","mv-names",box); names=G.map(([u,w])=>{ const b=btn(row,w,"",()=>seek(u)); b.style.setProperty("--x",u/L); return b; }); } }
  if(S){ const g=put("div","mv-seg",el); put("span","",g).textContent="Speed"; g.setAttribute("role","group"); g.setAttribute("aria-label","Speed"); Object.keys(S).forEach(w=>{ const b=btn(g,w,"",()=>{ k=S[w]; g.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b))); }); b.setAttribute("aria-pressed",String(w==="Normal")); }); }
  if(o.picture){ o.picture.style.cursor="pointer"; o.picture.addEventListener("click",toggle); }
  /* names under the marks only where they fit; the timeline gets its own row on a narrow screen */
  const fits=()=>{ const R=names.map(b=>b.getBoundingClientRect()), end=line.getBoundingClientRect().right+8; return R.every((r,i)=>r.right<(R[i+1]?R[i+1].left+4:end)); };
  const fit=()=>{ if(!line) return; names.forEach(b=>{ b.style.visibility=""; b.style.left=""; }); narrow=false; el.classList.toggle("mv-thin",el.clientWidth<620); el.classList.toggle("mv-tiny",el.clientWidth<460); if(!fits()){ el.classList.add("mv-thin"); narrow=!fits(); } mark(true); };
  let narrow=false, now=-1; const mark=f=>{ if(!names.length) return; let i=0; G.forEach(([u],j)=>{ if(t>=u-1e-6) i=j; }); if(i===now&&!f) return; now=i; names.forEach((b,j)=>{ b.setAttribute("aria-current",String(j===i)); b.style.visibility=narrow&&j!==i?"hidden":""; b.style.left=narrow&&j===i?"8px":""; }); };
  function show(){ const w=on?"Pause":over()?"Replay":"Play"; if(w!==word){ word=w; play.innerHTML=M.icon(w.toLowerCase())+w; } if(next) next.disabled=over(); if(line&&t!==drawn){ drawn=t; line.value=t; line.style.setProperty("--p",t/L); let i=0; G.forEach(([u],j)=>{ if(t>=u-1e-6) i=j; }); line.setAttribute("aria-valuetext",`${t.toFixed(1)} of ${L} seconds${G.length&&G[i][1]?", "+G[i][1]:""}`); } mark(); }
  show(); if(window.ResizeObserver) new ResizeObserver(fit).observe(el); if(document.fonts) document.fonts.ready.then(fit);
  return {el, seek, far(u){ const l=L; while(t<u){ const d=Math.min(.05,u-t); t+=d; o.draw(d,t); } }, toggle, replay(){ begin(); on=true; show(); }, get t(){ return t; }, get playing(){ return on; }, play(){ on=true; show(); }, pause(){ on=false; show(); }, tick(dt){ let d=on?dt*k:0; const end=stop!=null?stop:L; if(on&&o.loop&&stop==null&&t+d>=L){ d=t+d-L; begin(); t=d; } else if(on&&end!=null&&t+d>=end){ d=Math.max(0,end-t); t=end; on=false; stop=null; } else t+=d; if(o.draw&&d) o.draw(d,t); if(d||!on) show(); return {dt:d,t}; }}; };

/* ---------------- redraw ----------------
   For a drawing that already takes a value from 0 to 1, such as EQ.jTube({trapped}) or EQ.analyticalBalance({open}). It draws the picture again only when the
   value has changed enough to see. make = value => drawing, step = the smallest change that counts. draw(value) returns true when the picture is new. */
M.redraw=function(o){ const el=make("g",{}); let was=null; return {el,item:null,draw(v){ if(was!==null&&(typeof v==="number"?Math.abs(v-was)<(o.step==null?.004:o.step):v===was)) return false; was=v; this.item=o.make(v); el.innerHTML=this.item.g; return true; }}; };

/* ---------------- readout ----------------
   The number on a balance or a meter. It runs to the new value fast at first and then slowly, and the last digits flicker while something disturbs it.
   places = decimal places. noise = the size of the flicker, in the units of the number. draw({dt, value, noise}) returns {text, steady}. */
M.readout=function(o={}){ const pl=o.places==null?2:o.places, q=Math.pow(10,-pl); let x=o.value||0, t=0, off=0, n=0, calm=0;
  return {get value(){ return x; },draw(s={}){ const dt=clamp(s.dt||0,0,.05), to=s.value==null?x:s.value; x+=(to-x)*Math.min(1,dt*(o.quick||5)); if(Math.abs(to-x)<q*.45) x=to; t+=dt; if(t>.13){ t=0; n++; off=(s.noise||0)*hash(n*1.37); if(Math.abs(off)<q*.5) off=0; } if(!(s.noise>q*.4)) off=0; calm=x===to&&!off?calm+dt:0; let v=x+off; if(Math.abs(v)<q*.5) v=0; return {text:v.toFixed(pl),steady:calm>.35}; }}; };

/* ---------------- scatter ----------------
   Ground pepper on water (EQ.pepperDish). A drop of water only makes a ripple. A drop of soap lowers the pull of the surface where it lands, and the
   clean water around it pulls the pepper out to the edge. el = the group with the drawing. push(1) = soap, push(0) = water. draw({dt}). spread = 0 to 1. */
M.scatter=function(o){
  const S=[...o.el.querySelectorAll("ellipse")].filter(e=>+e.getAttribute("rx")<2), CX=110, CY=39, RX=92, RY=18.5; if(S.length<20) throw new Error("the pepper dish drawing has changed");
  const P=S.map((e,i)=>{ const dx=(e.getAttribute("cx")-CX)/RX, dy=(e.getAttribute("cy")-CY)/RY, r=Math.hypot(dx,dy); return {e,a:Math.atan2(dy,dx),r0:r,r,v:0,end:.875+.085*Math.abs(hash(i*2.3+1)),da:.05*hash(i*3.1),p:i}; });
  const rings=[0,1].map(()=>make("ellipse",{fill:"none",stroke:"#fff","stroke-width":1.4,opacity:0,cx:CX,cy:CY})); S[0].before(...rings); let t=0, hit=-1, soap=0;
  const api={spread:0,rings,push(k){ hit=0; soap=k?1:soap; api.soap=!!k; },clear(){ hit=-1; soap=0; P.forEach(q=>{ q.r=q.r0; q.v=0; }); },draw(s={}){ const dt=clamp(s.dt||0,0,.05); t+=dt; if(hit>=0) hit+=dt; const front=soap&&hit>=0?1.06*(1-Math.exp(-hit*3.1)):0; let sum=0;
    P.forEach(q=>{ if(soap){ const to=Math.max(q.r,Math.min(q.end,Math.max(q.r0,front*(.93+.07*q.end)))); q.v+=((to-q.r)*150-q.v*24)*dt; q.r=Math.min(q.end,q.r+q.v*dt); } sum+=(q.r-q.r0)/(q.end-q.r0||1); const bob=.004*Math.sin(t*1.3+q.p), rp=hit>=0&&!soap?.018*Math.exp(-hit*1.6)*Math.sin(hit*16-q.r*9)*(hit*1.1>q.r?1:0):0, r=q.r+bob+rp, a=q.a+q.da*(q.r-q.r0)*2; q.e.setAttribute("cx",f1(CX+Math.cos(a)*r*RX)); q.e.setAttribute("cy",(CY+Math.sin(a)*r*RY).toFixed(2)); });
    rings.forEach((e,i)=>{ const k=hit<0?2:(hit-i*.22)*1.1; const on=k>0&&k<1; e.setAttribute("opacity",on?(.75*(1-k)).toFixed(2):0); if(on){ e.setAttribute("rx",f1(k*RX*.97)); e.setAttribute("ry",f1(k*RY*.95)); } }); api.spread=sum/P.length; return api; }}; return api; };

/* ---------------- plant ----------------
   A bean plant that grows (EQ.pottedPlant). The stem gets longer, and each new pair of leaves opens at the tip and is left behind as the stem goes on.
   draw(0 to 1). tip = how high the tip is above the soil, in the units of the drawing. */
M.plant=function(){
  const EQ=A.LABEQ, full=EQ.pottedPlant({grow:1}), g=make("g",{}); g.innerHTML=full.g; const soil=196, L=[...g.querySelectorAll("g[transform]")].filter(e=>/rotate\(-22\)/.test(e.getAttribute("transform"))), st=[...g.querySelectorAll("path")].filter(e=>/^M65 196Q/.test(e.getAttribute("d")||"")), bud=[...g.querySelectorAll("ellipse")].find(e=>e.getAttribute("rx")==="4"); if(L.length!==10||st.length!==2||!bud) throw new Error("the plant drawing has changed");
  const HF=166, N=5, node=i=>HF*(.24+.18*i)*(i===4?.99:1), sway={t:0}; let was=-1; const at=(u,H)=>{ const c=5*Math.min(1,H/HF), x=65+2*(1-u)*u*c, y=soil-H*u; return [x,y]; };
  const api={el:g,tip:26,draw(q,dt){ q=clamp(q,0,1); if(dt) sway.t+=dt; if(Math.abs(q-was)<.0006) return api; was=q; const H=26+q*140, c=65+5*q; api.tip=H; st.forEach(e=>e.setAttribute("d",`M65 ${soil}Q${c.toFixed(2)} ${f1(soil-4-H*.5)} 65 ${f1(192-H)}`)); bud.setAttribute("cy",f1(192-H));
    for(let i=0;i<N;i++){ const h=Math.min(node(i),H*.93), grown=smooth(i===0?.42+(H-26)/70:(H-node(i)*.86)/46), s=(.2+.8*grown)*(1.04-.24*(node(i)/HF)); [1,-1].forEach((f,j)=>{ const e=L[i*2+j], [x,y]=at(h/H,H); e.setAttribute("display",grown<.015?"none":"inline"); e.setAttribute("transform",`translate(${f1(x)} ${f1(y-4+(j?3*grown:0))}) scale(${(f*s).toFixed(3)} ${s.toFixed(3)}) rotate(${f1(-22-34*(1-grown))})`); }); } return api; }}; return api.draw(0); };

/* ---------------- dart ----------------
   A dart that flies to a target (EQ.dartTarget), sticks, and quivers. el = the group that holds the target. throw([x, y]) with -1 to 1 from the middle.
   draw({dt}) moves all of them. darts = where they landed. busy = one is still in the air. */
M.dart=function(o){
  const EQ=A.LABEQ, src=make("g",{}); src.innerHTML=EQ.dartTarget({darts:[[0,0]]}).g; const one=src.querySelector('[data-part="dart"]'); if(!one) throw new Error("the dart drawing has changed"); const Q=[], el=make("g",{},o.el), TILT=-38, dir=[Math.cos(TILT*Math.PI/180),Math.sin(TILT*Math.PI/180)];
  const api={el,darts:[],busy:false,clear(){ Q.length=0; el.replaceChildren(); api.darts=[]; api.busy=false; },throw(p){ const sh=make("ellipse",{rx:7,ry:3.4,fill:"#0f1417",opacity:0},el), e=make("g",{},el); e.innerHTML=one.innerHTML; Q.push({p,e,sh,t:0,x:100+p[0]*92,y:100+p[1]*92}); api.busy=true; },
    draw(s={}){ const dt=clamp(s.dt||0,0,.05); api.busy=false; Q.forEach(q=>{ q.t+=dt; const T=.42, k=clamp(q.t/T,0,1), far=1-k, z=1+2.4*far*far, d=150*far, drop=-26*far*k*2; if(k<1) api.busy=true; else if(!q.hit){ q.hit=1; api.darts.push(q.p); } const w=k<1?0:7*Math.exp(-(q.t-T)*7)*Math.sin((q.t-T)*46); q.e.setAttribute("transform",`translate(${f1(q.x+dir[0]*d)} ${f1(q.y+dir[1]*d+drop)}) rotate(${f1(TILT+w)}) scale(${z.toFixed(3)})`); q.e.setAttribute("opacity",smooth(q.t/.09).toFixed(2)); q.sh.setAttribute("cx",f1(q.x+10+6*far)); q.sh.setAttribute("cy",f1(q.y+5+20*far)); q.sh.setAttribute("opacity",(.22*k).toFixed(2)); }); return api; }}; return api; };

/* ---------------- filings ----------------
   Iron filings that jump from a powder to a magnet and stay on it (EQ.ironSulfur and EQ.barMagnet).
   pile = {w, at:[x,y]}: the width of the pile and the middle of its base. low = the group in the vessel, high = the group in front of it: the filings change from
   low to high when they jump and are above edge, the height of the front of the vessel. magnet = {w}. draw({dt, at, angle, on}): at = the end of the N pole. on:false lets go of the iron, and it falls back.
   held = 0 to 1. The magnet's own group is api.magnet, and it goes in front of high. */
M.filings=function(o){
  const EQ=A.LABEQ, tmp=make("g",{}), mix=EQ.ironSulfur({state:"mixed",w:o.pile.w}), k=o.pile.w/150, [bx,by]=o.pile.at, ox=bx-75*k, oy=by-63*k; tmp.innerHTML=EQ.ironSulfur({state:"mixed"}).g;
  const seg=e=>{ const v=(e.getAttribute("d")||"").match(/^M(-?[\d.]+) (-?[\d.]+)L(-?[\d.]+) (-?[\d.]+)$/); if(!v) return null; const [a,b,c,d]=v.slice(1).map(Number); return {x:(a+c)/2,y:(b+d)/2,a:Math.atan2(d-b,c-a),l:Math.hypot(c-a,d-b)}; };
  const shape=new Path2D([...tmp.querySelectorAll("path")].find(e=>/Z$/.test(e.getAttribute("d")||"")).getAttribute("d")), cx2=document.createElement("canvas").getContext("2d"), inPile=q=>[-.5,0,.5].every(u=>cx2.isPointInPath(shape,q.x+Math.cos(q.a)*q.l*u*.8,q.y+Math.sin(q.a)*q.l*u*.8)); const N0=[...tmp.querySelectorAll('path[stroke-width="2.1"]')].map(e=>({s:seg(e),c:e.getAttribute("stroke")})).filter(q=>q.s&&inPile(q.s)); if(N0.length<30) throw new Error("the iron and sulfur drawing has changed");
  const full=EQ.barMagnet({w:o.magnet.w,filings:true}), bare=EQ.barMagnet({w:o.magnet.w}), mw=o.magnet.w*.09, mg=make("g",{}); tmp.innerHTML=full.g; /* the drawing shows the filings as spikes: a base on the magnet and a tip. Each spike is made of several filings side by side and end to end */
  const spikes=[...tmp.querySelectorAll("path")].map(e=>[...(e.getAttribute("d")||"").matchAll(/M(-?[\d.]+) (-?[\d.]+)L(-?[\d.]+) (-?[\d.]+)L(-?[\d.]+) (-?[\d.]+)Z/g)]).find(l=>l.length>15); if(!spikes) throw new Error("the magnet drawing has changed");
  const off=[full.w-bare.w,0], slots=spikes.flatMap((v,n)=>{ const [a,b,c,d,e,f]=v.slice(1).map(Number), x0=(a+e)/2, y0=(b+f)/2, A0=Math.atan2(d-y0,c-x0), L=Math.hypot(c-x0,d-y0); return [[.24,-1.1],[.24,1.1],[.5,0],[.74,.5],[.95,0]].map(([q,z],i)=>({x:x0+Math.cos(A0)*L*q-Math.sin(A0)*z-off[0],y:y0+Math.sin(A0)*L*q+Math.cos(A0)*z-off[1]-bare.h/2,a:A0+hash(n*5+i)*.16,l:L*.5})); });
  mg.innerHTML=`<g transform="translate(0 ${f1(-bare.h/2)})">${bare.g}</g>`;
  const P=N0.map((q,i)=>({x:ox+q.s.x*k,y:oy+q.s.y*k,a:q.s.a,l:Math.max(4.2,q.s.l*k),slot:slots[Math.floor((i*.618034%1)*slots.length)],u:0,go:0,need:.8+.55*hash(i*3.3),p:i,e:make("path",{stroke:q.c,"stroke-width":1.9,"stroke-linecap":"round",fill:"none"},o.low),up:false}));
  let was="", calm=0; const turn=(a,b,u)=>{ let d=(b-a)%Math.PI; if(d>Math.PI/2) d-=Math.PI; if(d<-Math.PI/2) d+=Math.PI; return a+d*u; };
  const api={magnet:mg,held:0,draw(s={}){ const dt=clamp(s.dt||0,0,.05), [x,y]=s.at, ang=(s.angle==null?-52:s.angle)*Math.PI/180, C=Math.cos(ang), Z=Math.sin(ang), top=by-49*k, near=Math.hypot(x-bx,y-top); calm=s.on!==false&&near<30*k?calm+dt:0; let n=0; mg.setAttribute("transform",`translate(${f1(x)} ${f1(y)}) rotate(${f1(ang*180/Math.PI)})`);
    const key=[x.toFixed(1),y.toFixed(1),s.on].join(); if(key===was&&!P.some(q=>q.go>0||q.u>0&&q.u<1)&&!calm) return api; was=key;
    P.forEach(q=>{ const d=Math.hypot(q.x-x,q.y-y); if(s.on!==false){ if(!q.go&&dt&&d<k*(30*q.need+calm*70)) q.go=.001; if(q.go) q.go=Math.min(1,q.go+dt*4.2); } else if(q.go) q.go=Math.max(0,q.go-dt*(2.2+q.need)); const u=s.on!==false?q.go*q.go:1-Math.pow(1-q.go,.55); q.u=u; if(u>.5) n++; const S=q.slot, sx=x+S.x*C-S.y*Z, sy=y+S.x*Z+S.y*C, px=lerp(q.x,sx,u), py=lerp(q.y,sy,u), a=turn(q.a,S.a+ang,u), l=lerp(q.l,S.l,u)/2, up=q.go>0&&(o.edge==null||py<o.edge); if(up!==q.up){ q.up=up; (up?o.high:o.low).append(q.e); }
      q.e.setAttribute("d",`M${f1(px-Math.cos(a)*l)} ${f1(py-Math.sin(a)*l)}L${f1(px+Math.cos(a)*l)} ${f1(py+Math.sin(a)*l)}`); }); api.held=n/P.length; return api; },show(v){ P.forEach(q=>q.e.setAttribute("display",v?"inline":"none")); }}; return api; };

/* ---------------- glow ----------------
   A reaction that starts at one side of a powder, glows, and spreads through it on its own. d = the outline of the pile, from = where it starts, r = how far it has to go.
   Put el between the old powder and the new solid. draw(u): 0 to 1. new = how much of the new solid can be seen under the glow. */
M.glow=function(o){ const el=make("g",{"data-fx":1}), df=make("defs",{},el), id=uid(), gr=make("radialGradient",{id,gradientUnits:"userSpaceOnUse",cx:o.from[0],cy:o.from[1],r:1},df), cl=make("clipPath",{id:id+"c"},df), st=[[0,"#7a1f0a",0],[.45,"#d9480f",.75],[.72,"#ff922b",1],[.88,"#fff3a8",1],[1,"#ffd43b",0]].map(([a,c,p])=>make("stop",{offset:a,"stop-color":c,"stop-opacity":p},gr)); make("path",{d:o.d},cl); const p=make("path",{d:o.d,fill:`url(#${id})`},el), halo=make("ellipse",{cx:o.mid[0],cy:o.mid[1],rx:o.r*1.05,ry:o.r*.62,fill:"#ff922b",opacity:0}); el.prepend(halo); let t=0;
  return {el,draw(u,dt){ t+=dt||0; const on=u>0&&u<1, R=Math.max(1,o.r*1.9*u), cool=clamp((1-u)/.3,0,1), fl=.92+.08*noise(t*5); el.setAttribute("display",on?"inline":"none"); if(!on) return this; gr.setAttribute("r",f1(R)); st[0].setAttribute("stop-opacity",(.55*cool).toFixed(2)); p.setAttribute("opacity",(cool*fl).toFixed(2)); halo.setAttribute("opacity",(.2*smooth(u*3)*cool*fl).toFixed(2)); return this; }}; };

/* ---------------- bob ----------------
   Something that floats upright and is let go: it sinks past its level, comes back, and settles. draw({dt, to}) gives the height, push(v) starts it with a speed. */
M.bob=function(o={}){ let y=o.at||0, v=0; return {get y(){ return y; },set(a){ y=a; v=0; },push(q){ v+=q; },get still(){ return Math.abs(v)<1.2; },draw(s={}){ const dt=clamp(s.dt||0,0,.05), n=4; for(let i=0;i<n;i++){ v+=((s.to-y)*(o.stiff||38)-v*(o.drag||2.3))*dt/n; y+=v*dt/n; } if(Math.abs(s.to-y)<.05&&Math.abs(v)<.6){ y=s.to; v=0; } return y; }}; };

/* ---------------- surface area ----------------
   The same ions of copper(II) sulfate as one large crystal or as powder, in water. A gold ring marks each ion that touches the water: only these can leave.
   surface({kind: "crystal" | "powder", w, h}) is a plan for M.follow. n = the number of ions. Give the lab's progress as u, 0 to n. touching and left = how many ions touch the water and how many are still solid.
   Each ion takes water molecules with it. Most ions move out of the view, because they spread through the whole beaker. Each sulfate ion is drawn as one circle. */
M.surface=function(o={}){
  const P=A.MODELS, W=o.w||560, H=o.h||410, tight=W<430, D=35, RC=13.5, RS=19, RW=13.8, seed=o.kind==="powder"?7:3; let sd=seed*991; const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
  /* the copper ion of the other particle views, at this size */
  const tmp=make("g",{}); tmp.innerHTML=P.dissolving("CuSO4",{w:360,h:300}).svg(0); const cu=tmp.querySelector('g[data-el="Cu"]'), c0=cu.querySelector("circle"), ck=RC/+c0.getAttribute("r"), CU=`<g transform="scale(${ck.toFixed(3)}) translate(${-c0.getAttribute("cx")} ${-c0.getAttribute("cy")})">${cu.outerHTML}</g>`;
  const SO=`<circle r="${RS}" fill="#fff" stroke="#1b2328" stroke-width="1.5" stroke-dasharray="4 3"/><text text-anchor="middle" y="4.2" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="11.5" fill="#1b2328">SO<tspan font-size="8.5" dy="3">4</tspan><tspan font-size="8.5" dy="-8">2−</tspan></text>`;
  /* the pieces: one block of 6 by 6 ions, or nine pieces of 2 by 2 */
  const I=[], piece=(cx,by,n,turn,id)=>{ const C=Math.cos(turn), Z=Math.sin(turn), my=by-n*D/2; for(let r=0;r<n;r++) for(let c=0;c<n;c++){ const x=(c-(n-1)/2)*D, y=(r-(n-1)/2)*D; I.push({q:(r+c)%2?-1:1,x:cx+x*C-y*Z,y:my+x*Z+y*C,id,c,r,floor:r===n-1&&by>H-12&&n>2,s:0,vx:0,vy:0,w:[]}); } };
  if(o.kind==="powder"){ const N=tight?3:5, gap=tight?28:32, step=2*D+gap; for(let i=0;i<9;i++){ const row=Math.floor(i/N), k=i-row*N, m=Math.min(N,9-row*N); piece(W/2+(k-(m-1)/2)*step,H-8-row*(2*D+(tight?26:34)),2,row||tight?hash(i*3.1)*.16:0,i); } } else piece(W/2,H-7,6,0,0);
  I.forEach(p=>{ p.R=p.q>0?RC:RS; p.nb=I.filter(z=>z.id===p.id&&Math.abs(z.c-p.c)+Math.abs(z.r-p.r)===1); }); const n=I.length, open=p=>!p.s&&(p.floor?1:0)+p.nb.filter(z=>!z.s).length<4;
  /* water molecules: a circle at x, y and the direction d in which the H atoms point */
  const Q=[], free=(x,y)=>Q.push({x,y,vx:0,vy:0,d:rnd()*6.28,own:null}), solid=()=>I.filter(p=>!p.s); for(let k=0;k<(tight?22:44);k++){ let b=null; for(let c=0;c<90;c++){ const x=RW+3+rnd()*(W-2*RW-6), y=RW+3+rnd()*(H-2*RW-6), g=Math.min(34,...I.map(p=>Math.hypot(p.x-x,p.y-y)-p.R-RW),...Q.map(p=>Math.hypot(p.x-x,p.y-y)-2*RW)); if(!b||g>b.g) b={x,y,g}; } free(b.x,b.y); }
  const mol=(x,y,d)=>{ const ox=x-Math.cos(d)*4.5, oy=y-Math.sin(d)*4.5, hs=[-1,1].map(q=>[ox+Math.cos(d+q*.907)*12.3,oy+Math.sin(d+q*.907)*12.3]); return hs.map(h=>`<path d="M${f1(ox)} ${f1(oy)}L${f1(h[0])} ${f1(h[1])}" stroke="#1b2328" stroke-width="1.8"/>`).join("")+hs.map(h=>P.ball("H",h[0],h[1],3.6,{sw:1.2,letters:false})).join("")+P.ball("O",ox,oy,6.3,{sw:1.2}); }, turn=(a,b,t)=>{ let d=(b-a)%TAU; if(d>Math.PI) d-=TAU; if(d<-Math.PI) d+=TAU; return a+d*t; };
  /* the ions that end in the view keep to these places. The others leave over the top or a side */
  const STAY=(tight?[[.2,.16],[.78,.2],[.5,.44],[.18,.7],[.82,.72]]:[[.12,.2],[.37,.17],[.63,.2],[.88,.17],[.2,.62],[.5,.55],[.8,.62]]).map(([a,b])=>[a*W,b*H]);
  let gone=0, last="", lastT=0, turnOf=0;
  const next=()=>{ const E=I.filter(open); if(!E.length) return false; let b=null; E.forEach(p=>{ const held=(p.floor?1:0)+p.nb.filter(z=>!z.s).length, sc=(o.kind==="powder"?(p.id===turnOf%9?-3:0):0)+held*1.2+(p.q===(gone%2?-1:1)?0:.9)+rnd()*.8+(p.r*.12); if(!b||sc<b.sc) b={p,sc}; }); const p=b.p; turnOf+=2; p.s=1; p.t=0; const k=n-1-gone; gone++;
    p.to=k<STAY.length?STAY[k]:rnd()<.62?[clamp(p.x+(rnd()-.5)*W*.5,50,W-50),-90]:[p.x<W/2?-90:W+90,60+rnd()*H*.35]; p.ends=k<STAY.length; const a0=Math.atan2(p.to[1]-p.y,p.to[0]-p.x);
    [0,1,2,3].forEach(i=>{ let w=null; const a=a0+(i-1.5)*Math.PI/2+.0, R=p.R+RW+3, X=p.x+Math.cos(a)*R, Y=p.y+Math.sin(a)*R; Q.forEach(z=>{ if(z.own||z.x<-20||z.x>W+20||z.y<-20) return; const d=Math.hypot(z.x-X,z.y-Y); if(d<330&&(!w||d<w.d0)) w={z,d0:d}; }); if(w){ w.z.own=p; w.z.a=a; w.z.k=0; p.w.push(w.z); } }); return true; };
  const step=dt=>{ I.forEach(p=>{ if(!p.s||p.s===3) return; p.t+=dt; if(p.t<.55) return; /* water pulls it away from the solid, and then it moves off with its water */ const dx=p.to[0]-p.x, dy=p.to[1]-p.y, d=Math.hypot(dx,dy)||1, v=Math.min(p.ends?88:104,d*1.6); let ax=(dx/d*v-p.vx)*3, ay=(dy/d*v-p.vy)*3; I.forEach(z=>{ if(z===p||z.s===3) return; const ex=p.x-z.x, ey=p.y-z.y, g=Math.hypot(ex,ey)||1, need=z.s?p.R+z.R+(p.t>1?48:4):p.R+z.R+3, ov=need-g; if(ov>0&&!(z.s&&z.t<.55)){ const m=z.s?5:13; ax+=ex/g*ov*m; ay+=ey/g*ov*m; } }); p.vx+=ax*dt; p.vy+=ay*dt; const V=Math.hypot(p.vx,p.vy); if(V>125){ p.vx*=125/V; p.vy*=125/V; } p.x+=p.vx*dt; p.y+=p.vy*dt; if(p.y>H-p.R-4) p.y=H-p.R-4; if(p.x<-80||p.x>W+80||p.y<-80){ p.s=3; /* its water comes back in as other molecules, from the top and the sides */ p.w.forEach(z=>{ z.own=null; const side=rnd(); if(side<.4){ z.x=60+rnd()*(W-120); z.y=-RW-6-rnd()*30; z.vx=0; z.vy=50; } else { z.x=side<.7?-RW-6:W+RW+6; z.y=50+rnd()*(H-90); z.vx=side<.7?50:-50; z.vy=0; } }); p.w=[]; } });
    /* most free water is drawn to the ions that it can touch */ const open2=new Set(I.filter(open));
    Q.forEach((w,i)=>{ if(w.own){ const p=w.own; w.k=Math.min(1,w.k+dt*2.3); const R=p.R+RW+3, X=p.x+Math.cos(w.a)*R, Y=p.y+Math.sin(w.a)*R, e=Math.min(1,dt*(3+w.k*w.k*40)); w.x+=(X-w.x)*e; w.y+=(Y-w.y)*e; w.d=turn(w.d,p.q>0?w.a:w.a+Math.PI-.907,Math.min(1,dt*7)); return; }
      let ax=hash(i*7+Math.floor(lastT*1.3))*46, ay=hash(i*13+5+Math.floor(lastT*1.3))*46, near=null, goal=1e9, gx=0, gy=0; I.forEach(p=>{ if(p.s===3) return; const ex=w.x-p.x, ey=w.y-p.y, g=Math.hypot(ex,ey)||1, ov=p.R+RW+(p.s?6:2)-g; if(ov>0){ ax+=ex/g*ov*30; ay+=ey/g*ov*30; } if(!p.s&&g<p.R+RW+16&&(!near||g<near.g)) near={p,g,a:Math.atan2(ey,ex)}; if(i%4&&open2.has(p)&&g<goal) { goal=g; gx=-ex/g; gy=-ey/g; } }); if(goal<1e8&&!near){ ax+=gx*42; ay+=gy*42; }
      Q.forEach((z,j)=>{ if(j===i) return; const ex=w.x-z.x, ey=w.y-z.y, g=Math.hypot(ex,ey)||1, ov=2*RW-g; if(ov>0){ ax+=ex/g*ov*16; ay+=ey/g*ov*16; } }); ax+=(Math.max(0,RW+3-w.x)-Math.max(0,w.x-W+RW+3))*30; ay+=(Math.max(0,RW+3-w.y)*(w.y<0?2:30)-Math.max(0,w.y-H+RW+3)*30); w.vx=(w.vx+ax*dt)*Math.exp(-dt*2.2); w.vy=(w.vy+ay*dt)*Math.exp(-dt*2.2); w.x+=w.vx*dt; w.y+=w.vy*dt; w.d=near?turn(w.d,near.p.q>0?near.a:near.a+Math.PI-.907,Math.min(1,dt*4)):w.d+hash(i*3+Math.floor(lastT))*dt*.9; }); };
  for(let k=0;k<260;k++) step(1/40);
  return {w:W,h:H,n,live:true,label:`${o.kind==="powder"?"Nine small pieces":"One large piece"} of copper(II) sulfate in water. Gold rings mark the ions that touch the water`,step,get touching(){ return I.filter(open).length; },get left(){ return n-gone; },
    svg(u,t){ const want=Math.min(n,Math.floor(u+1e-6)); while(gone<want&&next()); let dt=clamp((t||0)-lastT,0,.1); lastT=t||0; while(dt>1e-4){ const d=Math.min(dt,1/50); step(d); dt-=d; }
      const jig=(p,i,k)=>noise((t||0)*3+i*9.7+k*31)*.9, S=solid(); return `<rect x="1" y="1" width="${W-2}" height="${H-2}" fill="#eef7fd" stroke="#1b2328" stroke-width="2"/>`+Q.filter(w=>w.y>-RW-4).map(w=>mol(w.x,w.y,w.d)).join("")+S.filter(open).map(p=>`<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="${p.R+3.6}" fill="#F2B705" stroke="#8a6500" stroke-width="1"/>`).join("")+I.map((p,i)=>{ if(p.s===3) return ""; const s=p.s?0:1; return `<g transform="translate(${f1(p.x+s*jig(p,i,0))} ${f1(p.y+s*jig(p,i,1))})">${p.q>0?CU:SO}</g>`; }).join(""); }}; };

/* ---------------- flow ----------------
   Something that moves along a path, such as water in a pipe, melted salt or current in a wire: short dashes that slide along it.
   d = the path. draw({dt, speed, show}): speed in picture units per second, show 0 to 1. */
M.flow=function(o){ const [a,b]=o.dash||[12,22], el=make("path",{d:o.d,fill:"none",stroke:o.color||"#fff","stroke-width":o.width||2.4,"stroke-linecap":"round","stroke-dasharray":`${a} ${b}`,"data-fx":1}); let x=o.from||0; return {el,draw(s={}){ x=(x+clamp(s.dt||0,0,.05)*(s.speed||0))%(a+b); el.setAttribute("stroke-dashoffset",f1(-x)); el.setAttribute("opacity",((o.opacity==null?.9:o.opacity)*(s.show==null?1:s.show)).toFixed(2)); return this; }}; };

/* ---------------- plume ----------------
   A thick cloud with an outline that comes out of a chimney or a cooling tower: round puffs rise, grow, drift with the wind and get small at the end.
   w = the width of the opening, h = how high it goes, wind = how far it drifts, color, line. The middle of the opening is at 0,0. draw({dt, rate 0-1}). */
M.plume=function(o={}){ const el=make("g",{"data-fx":1}), A=make("g",{fill:o.line||"#9db4c1"},el), B=make("g",{fill:o.color||"#fff"},el), C=make("g",{fill:o.shade||"#e3edf3"},el), W=o.w||18, H=o.h||90, n=o.n||16; let t=0, r=0;
  const P=Array.from({length:n},(_,i)=>({a:make("circle",{},A),b:make("circle",{},B),c:make("circle",{},C),i,u:i/n,k:i,on:1}));
  return {el,draw(s={}){ const dt=clamp(s.dt||0,0,.05); t+=dt; r+=((s.rate||0)-r)*Math.min(1,dt*1.5); P.forEach(p=>{ p.u+=dt*(o.speed||.16)*(s.rate>.02?.5+.5*r:2.2); /* old smoke clears */ p.on+=(r-p.on)*Math.min(1,dt*.9); if(p.u>=1){ p.u-=1; p.k+=n; p.on=r; } const u=p.u, q=p.on>.05?.45+.55*p.on:0, R=q*W*(.42+1.05*Math.pow(u,.7))*(1+.18*hash(p.k*3))*(u>.68?Math.sqrt(Math.max(0,1-(u-.68)/.32)):1)*smooth(u*9+.35), x=(o.wind||0)*Math.pow(u,1.4)+hash(p.k)*W*.42*u+noise(t*.5+p.k)*W*.12*u, y=-H*Math.pow(u,.86)+W*.2; [[p.a,R+1.8,0],[p.b,R,0],[p.c,R*.62,R*.3]].forEach(([e,z,d])=>{ e.setAttribute("cx",f1(x+d)); e.setAttribute("cy",f1(y+d)); e.setAttribute("r",R>.4?f1(z):0); }); }); return this; }}; };
})();
