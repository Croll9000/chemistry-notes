window.AS=window.AS||{};
(function(){
"use strict";
const A=window.AS; if(!A) return;
const EQ=A.LABEQ={};
const S=EQ.S={
  ink:"#3b332e", ink2:"#7a6f66", text:"#3b332e",
  glassL:"#dcecf4", glassM:"#f5fafc", glassR:"#d6e7f0", rim:"#e7f2f7",
  waterL:"#8ec6ec", waterM:"#dcf1fd", waterR:"#86c0e8", waterLine:"#3f8fd0",
  red:"#e03131", redHi:"#ff8f8f",
  woodTop:"#f7e2ad", woodEdge:"#ddb86a", woodEnd:"#c99b4c",
  blue:"#2f6fd6", blueTop:"#6b9cf0", blueDark:"#1f4ea3",
  redBody:"#e03131", redTop:"#f37272", redDark:"#a51d1d",
  metalL:"#c3cad0", metalM:"#eef1f3", metalR:"#a8b1b8", metalDark:"#7d878f",
  steelDark:"#4b5359", steelTop:"#7a838a",
  porcelain:"#fbfaf7", porcelainShade:"#e6e1d8",
  lcd:"#dcefc6", lcdInk:"#26331f",
  rubber:"#e8590c", rubberHi:"#ff8a3d",
  plate:"#495057", plateTop:"#6c757d", hot:"#ff922b",
  skin:"#f2c9a5", hair:"#6b4426", shirt:"#2f7fc1", pants:"#4a5a7a",
  E:0.2
};
const E=S.E, F='font-family="InterSupSub,Inter,Arial,sans-serif"';
const r1=v=>Math.round(v*10)/10;
let TS=1, UID=0; const uid=p=>p+(++UID);
const tx=(x,y,s,o={})=>`<text x="${r1(x)}" y="${r1(y)}" ${F} font-size="${r1((o.fs||12)*TS*100)/100}" font-weight="${o.w||600}" fill="${o.c||S.text}" text-anchor="${o.a||"middle"}">${s}</text>`;
const lvl=o=>o.level||"read";
const SW=o=>o.sw||(lvl(o)==="icon"?1.8:2.2);
const VE=o=>o.zoomable?' vector-effect="non-scaling-stroke"':"";
EQ.tx=tx;
/* the numbers on a scale: one size and one weight on every device. They are centered on the graduation at y and start in one column.
   near = true when the surface of a liquid or a plunger is behind the number: a light edge keeps the number readable */
const NFS=11, num=(x,y,s,o={})=>{ const t=tx(x,y+(o.fs||NFS)*TS*.36,String(s).replace("-","−"),{fs:o.fs||NFS,w:700,a:o.a||"start",c:o.c}); return o.near?t.replace("<text ",`<text paint-order="stroke" stroke="${o.near}" stroke-width="${r1(3.4*TS)}" stroke-linejoin="round" `):t; };
const numW=s=>String(s).length*NFS*.645, pale=c=>/^#[0-9a-f]{6}$/i.test(c||"")?shade(c,1.6):"#e2f1fb";
/* a0 = a set length for the long lines. [g1, g2] = the space before and after the number, smaller on a thin tube */
/* a scale printed on a glass tube: small lines in the exact middle of the tube, and each number just to the right of its thick line.
   fs = the largest size of the numbers. They get a little smaller when that keeps the lines in the middle. If they are still too wide, the lines move to the left.
   Returns null when nothing fits, and then the numbers go beside the tube */
const SCF=8.8, onTube=(x0,x1,labels,yAt,fs=SCF,[g1,g2]=[2.4,2.6],a0)=>{ const tw=x1-x0, a=a0||Math.max(6.5,Math.min(Math.max(9,fs*.8),tw*.2)), wOf=z=>Math.max(...labels.map(numW))/NFS*z*TS, fit=z=>a/2+g1+wOf(z)+g2<=tw/2; let z=fs, c=(x0+x1)/2; while(z>7.6&&!fit(z)) z-=.2;
  if(!fit(z)){ z=Math.min(fs,8.2); c=x1-g1-wOf(z)-g2+.2-a/2; if(c-a/2<x0+2.6) return null; }
  return {len:[a,a*.72,a*.46],line:(y,n,maj,mid,ve)=>hline(c-n/2,y,n,maj,mid,ve,1,GLINE),num:(y,v,near)=>num(c+a/2+g1,y,v,{near,fs:r1(z)})}; };
const labelsOf=(from,to,every)=>{ const L=[]; for(let v=Math.ceil(from/every-1e-6)*every;v<=to+1e-6;v+=every) L.push(String(+v.toFixed(3))); return L; };

/* ---------- shared pieces ---------- */
const grad=(id,a,b,c)=>`<linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${a}"/><stop offset=".42" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
const vgrad=(id,a,b)=>`<linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const rgrad=(id,a,b)=>`<radialGradient id="${id}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
function glassDefs(){ const g=uid("eg"), w=uid("ew"), m=uid("em"); return {defs:`<defs>${grad(g,S.glassL,S.glassM,S.glassR)}${grad(w,S.waterL,S.waterM,S.waterR)}${grad(m,S.metalL,S.metalM,S.metalR)}</defs>`,glass:`url(#${g})`,water:`url(#${w})`,metal:`url(#${m})`}; }
const st=(sw,ve)=>`stroke="${S.ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${ve}`;
/* rounded glare streaks: a long one on the left wall, an optional thin one on the right */
function glare(d,w,ve){ return `<path d="${d}" pathLength="100" stroke-dasharray="14 ${12+w*1.5} 58 200" fill="none" stroke="#fff" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round" opacity=".88"${ve}/>`; }
/* the shine on a glass tube with a scale: a wide soft stripe with a break near the top, behind the lines */
const shine=(x0,tw,a,b,ve)=>`<path d="M${r1(x0+tw*.21)} ${r1(a)}V${r1(a+(b-a)*.1)}M${r1(x0+tw*.21)} ${r1(a+(b-a)*.1+9)}V${r1(b)}" stroke="#fff" stroke-width="${r1(tw*.12)}" stroke-linecap="round" opacity=".8"${ve}/>`;
/* rim flange: a slim rounded band slightly wider than the mouth */
const flange=(x0,x1,y,sw,ve,extraL=0)=>`<rect x="${r1(x0-3-extraL)}" y="${r1(y-2.5)}" width="${r1(x1-x0+6+extraL)}" height="5.5" rx="2.75" fill="${S.rim}" ${st(sw,ve)}/>`;
/* liquid inside a closed vessel path: clipped fill with a meniscus top (bottom of the curve = reading y) */
/* the three shades of a colored liquid: the walls are darker and the middle is lighter, so the liquid looks round */
const rich=(c,p)=>"#"+[1,3,5].map(i=>Math.round(255*(parseInt(c.slice(i,i+2),16)/255)**p).toString(16).padStart(2,"0")).join(""); /* a deeper shade that keeps its color, with no gray in it */
const deep=c=>[rich(c,1.55),shade(c,1.42),rich(c,1.7)];
const lineOf=c=>/^#[0-9a-f]{6}$/i.test(c||"")?shade(c,.66):S.waterLine;
function liquid(vessel,x0,x1,ly,m,H,W,G,ve,o={}){ const id=uid("lq"), hex=/^#[0-9a-f]{6}$/i.test(o.fill||""), cx=(x0+x1)/2, xa=W?0:r1(x0-2), xb=W||r1(x1+2); /* the fill stops at the item's own box, so measured sizes stay true */
  const top=`M${r1(x0-2)} ${r1(ly-m)}Q${r1(cx)} ${r1(ly+m)} ${r1(x1+2)} ${r1(ly-m)}`;
  return (hex?`<defs>${grad(id+"g",...deep(o.fill))}</defs>`:"")+`<clipPath id="${id}"><path d="${vessel}Z"/></clipPath><g clip-path="url(#${id})"><path d="M${xa} ${r1(ly-m)}H${r1(x0-2)}Q${r1(cx)} ${r1(ly+m)} ${r1(x1+2)} ${r1(ly-m)}H${xb}V${r1(H)}H${xa}Z" fill="${hex?`url(#${id}g)`:o.fill||G.water}"${ve}/><path d="${top}" fill="none" stroke="${o.line||lineOf(o.fill)}" stroke-width="1.8"${ve}/>${o.flat?"":`<path d="${top}" transform="translate(0 3)" fill="none" stroke="#fff" stroke-width="2.6" opacity=".45"${ve}/>`}</g>`; }
const menOf=(w,L)=>L==="icon"?1.2:Math.max(2,Math.min(4,w*.09));
/* tick marks: major > mid > minor */
function ticks(o){ let s=""; const n=Math.round((o.to-o.from)/o.step);
  const isM=(v,m)=>m&&Math.abs(v/m-Math.round(v/m))<1e-6;
  for(let i=0;i<=n;i++){ const v=+(o.from+i*o.step).toFixed(6); if(o.skip&&o.skip(v)) continue;
    const maj=isM(v,o.major), mid=!maj&&isM(v,o.mid), L=maj?o.lens[0]:mid?o.lens[1]:o.lens[2], c=o.pos(v);
    s+=o.draw(c,L,maj,mid); if(o.label&&isM(v,o.labelEvery||o.major)) s+=o.label(v,c); }
  return s; }
/* c = the color of the line. The lines printed on glass are a soft gray (GLINE), so that the numbers stand out */
const GLINE="#69757e", hline=(x,y,len,maj,mid,ve,dir=-1,c=S.ink)=>`<line x1="${r1(x)}" y1="${r1(y)}" x2="${r1(x+dir*len)}" y2="${r1(y)}" stroke="${c}" stroke-width="${maj?1.35:mid?1.05:.8}" opacity="${maj?1:mid?.85:.7}" stroke-linecap="round"${ve}/>`;
const vline=(x,y,len,maj,mid,ve,dir=1)=>`<line x1="${r1(x)}" y1="${r1(y)}" x2="${r1(x)}" y2="${r1(y+dir*len)}" stroke="${S.ink}" stroke-width="${maj?1.35:mid?1.05:.8}" opacity="${maj?1:mid?.85:.7}" stroke-linecap="round"${ve}/>`;
/* box: front face + one shallow top face. All tops share one vanishing point: the back edge is 90% as wide, centered. */
const BACK=1;
function topFace(x,y,w,d,back=BACK){ const dy=d*E, ins=w*(1-back)/2; return [[x,y],[x+ins,y-dy],[x+w-ins,y-dy],[x+w,y]]; }
/* a smaller rectangle on a top face, with the same vanishing point: fx0..fx1 across, fy0..fy1 front-to-back (0 = front) */
function onTop(x,y,w,d,fx0,fx1,fy0,fy1,back=BACK){ const dy=d*E, pt=(fx,fy)=>{ const ww=w*(1-(1-back)*fy), xx=x+(w-ww)/2+ww*fx; return [xx,y-dy*fy]; };
  return [pt(fx0,fy0),pt(fx0,fy1),pt(fx1,fy1),pt(fx1,fy0)]; }
const poly=p=>"M"+p.map(q=>r1(q[0])+" "+r1(q[1])).join("L")+"Z";
function box(x,y,w,h,d,front,top,sw,ve,rx=4,back=BACK){
  return `<path d="${poly(topFace(x,y,w,d,back))}" fill="${top}" ${st(sw,ve)}/>`
    +`<path d="M${r1(x)} ${r1(y)}H${r1(x+w)}V${r1(y+h-rx)}q0 ${rx} -${rx} ${rx}H${r1(x+rx)}q-${rx} 0 -${rx} -${rx}Z" fill="${front}" ${st(sw,ve)}/>`; }
EQ.box=box; EQ.onTop=onTop;
/* the thick dark case of the digital devices: a dark edge around a colored face. m = how thick the edge is */
const DARK="#343a40";
const caseBox=(x,y,w,h,r,face,sw,ve="",m=5)=>`<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r1(r)}" fill="${DARK}" ${st(sw,ve)}/>`+facePlate(x,y,w,h,r,face,ve,m);
const facePlate=(x,y,w,h,r,face,ve="",m=5)=>`<rect x="${r1(x+m)}" y="${r1(y+m)}" width="${r1(w-2*m)}" height="${r1(h-2*m)}" rx="${r1(Math.max(2,r-m*.6))}" fill="${face}" stroke="${S.ink}" stroke-width="1.3"${ve}/><path d="M${r1(x+m+r*.6)} ${r1(y+m+2.4)}H${r1(x+w-m-r*.6)}" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".5"${ve}/>`;
/* round top seen from slightly above (pans, burner base): shallow ellipse + front band */
const disc=(cx,y,rx,band,top,side,sw,ve)=>`<path d="M${r1(cx-rx)} ${r1(y)}v${band}A${r1(rx)} ${r1(rx*E)} 0 0 0 ${r1(cx+rx)} ${r1(y+band)}v-${band}" fill="${side}" ${st(sw,ve)}/><ellipse cx="${r1(cx)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(rx*E)}" fill="${top}" ${st(sw,ve)}/>`;

/* ================= GLASSWARE ================= */

/* Beaker */
/* o.part: "back" is the glass and the liquid, "front" is what is in front of an object inside the beaker. Draw back, object, front (EQ.inside does this). o.marks:false leaves out the marks */
EQ.beaker=function(o={}){
  const L=lvl(o), sw=SW(o), ve=VE(o), G=glassDefs(), W=o.w||(L==="icon"?56:L==="scene"?110:150), H=o.h||W*1.17, P=sw+5;
  const x0=P+2, x1=W-P, y0=P+3, yb=H-P, r=Math.min(14,W*.1), fill=o.fill==null?.55:o.fill;
  const vessel=`M${x0} ${y0}V${yb-r}Q${x0} ${yb} ${x0+r} ${yb}H${x1-r}Q${x1} ${yb} ${x1} ${yb-r}V${y0}`;
  const inner=yb-y0-8, ly=yb-inner*fill, liq=f=>liquid(vessel,x0,x1,ly,menOf(x1-x0,L)*.6,H,W,G,ve,{...(f?{fill:f,line:lineOf(o.liquid)}:{}),flat:o.marks===false});
  let g=G.defs;
  if(o.part!=="front"){ g+=`<path d="${vessel}Z" fill="${G.glass}"${ve}/>`; if(fill>0) g+=liq(o.liquid); }
  if(o.part==="front"&&fill>0) g+=`<g opacity=".1">${liq(o.liquid)}</g>`+liq("none");
  if(o.part!=="back"){
    if(L!=="icon"&&o.marks!==false){ const marks=4, gap=inner/(marks+1);
      for(let i=1;i<=marks;i++){ const y=r1(yb-gap*i); if(L==="read"&&o.max){ g+=hline(x1-W*.21,y,W*.1,true,false,ve,1,GLINE)+num(x1-W*.21-4,y,Math.round(o.max*i/(marks+1)),{a:"end",fs:9.4,near:fill>0&&Math.abs(y-ly)<11&&pale(o.liquid)}); }
        else g+=hline(x1-sw/2-1,y,L==="read"?14:11,true,false,ve,-1,GLINE); }
      /* the size of the beaker: on the left, between two marks, away from the numbers and the surface of the liquid */
      if(L==="read"&&o.max){ const at=[1.5,2.5,3.5].map(i=>yb-gap*i).find(y=>fill<=0||Math.abs(y-ly)>13)||yb-gap*1.5; g+=tx(x0+(x1-x0)*.36,at+4,`${o.max} mL`,{fs:NFS,c:S.ink2}); } }
    g+=glare(`M${r1(x0+(L==="icon"?8:W*.095))} ${y0+13}V${yb-r-2}`,L==="icon"?3:Math.max(4.5,W*.042),ve,`M${x0+15} ${y0+14}V${y0+W*.3}`);
    g+=`<path d="${vessel}" fill="none" ${st(sw,ve)}/>`+flange(x0,x1,y0,sw,ve); }
  return {g,w:W,h:H,mouth:{x:(x0+x1)/2,y:y0},liquidY:ly,read:{x:x1-W*.24,y:ly}};
};
/* a beaker at (x, y) with an object inside it. inner = the drawing of the object, in the coordinates of the picture */
EQ.inside=(o,x,y,inner)=>EQ.at(EQ.beaker({...o,part:"back"}),x,y)+inner+EQ.at(EQ.beaker({...o,part:"front"}),x,y);

/* Erlenmeyer flask: smooth rounded base */
EQ.flask=function(o={}){
  const L=lvl(o), sw=SW(o), ve=VE(o), G=glassDefs(), W=o.w||(L==="icon"?54:L==="scene"?100:140), H=o.h||W*1.22, P=sw+5;
  const cx=W/2, nr=W*.12, y0=P+3, neckB=y0+H*.26, bx0=P, bx1=W-P, yb=H-P, r=W*.09;
  const vessel=`M${cx-nr} ${y0}V${neckB}L${bx0+r*.55} ${yb-r*1.1}Q${bx0} ${yb} ${bx0+r*1.3} ${yb}H${bx1-r*1.3}Q${bx1} ${yb} ${bx1-r*.55} ${yb-r*1.1}L${cx+nr} ${neckB}V${y0}`;
  const fill=o.fill==null?.35:o.fill, ly=yb-(yb-neckB)*fill, half=y=>nr+((bx1-bx0)/2-nr)*((y-neckB)/(yb-neckB));
  let g=G.defs+`<path d="${vessel}Z" fill="${G.glass}"${ve}/>`;
  if(fill>0){ const hw=half(ly); g+=liquid(vessel,cx-hw,cx+hw,ly,menOf(hw,L)*.5,H,W,G,ve,o.liquid?{fill:o.liquid}:{}); }
  if(L!=="icon"&&o.marks!==false) for(let i=1;i<=3;i++){ const y=r1(yb-(yb-neckB)*i/4.2), nm=L==="read"&&o.max; g+=hline(nm?cx-W*.04:cx-W*.02,y,nm?W*.08:W*.1,true,false,ve,1,GLINE); if(nm) g+=num(cx+W*.04+3,y,Math.round(o.max*i/5),{fs:SCF,near:fill>0&&Math.abs(y-ly)<11&&pale(o.liquid)}); }
  const named=L==="read"&&o.max&&o.marks!==false&&!o.close; if(named) g+=tx(cx-W*.195,yb-(yb-neckB)*.14,`${o.max} mL`,{fs:9.4,c:S.ink2}); /* the size: at the lower left, beside the scale */
  g+=glare(named?`M${cx-nr*.5} ${y0+10}V${neckB}L${bx0+(cx-bx0)*.57} ${yb-(yb-neckB)*.36}`:`M${cx-nr*.5} ${y0+10}V${neckB}L${bx0+(cx-bx0)*.42} ${yb-H*.12}`,L==="icon"?2.6:Math.max(3.5,W*.03),ve,`M${cx+nr*.5} ${y0+12}V${y0+H*.16}`);
  g+=`<path d="${vessel}" fill="none" ${st(sw,ve)}/>`+flange(cx-nr,cx+nr,y0,sw,ve);
  return {g,w:W,h:H,mouth:{x:cx,y:y0},read:{x:cx+W*.1,y:ly}};
};

/* Round-bottom flask */
EQ.roundFlask=function(o={}){
  const L=lvl(o), sw=SW(o), ve=VE(o), G=glassDefs(), W=o.w||(L==="icon"?54:L==="scene"?100:130), P=sw+5;
  const R=(W-2*P)/2, cx=W/2, nr=R*.24, y0=P+3, cy=y0+R*.95+R*.97, H=cy+R+P;
  const ny=cy-Math.sqrt(R*R-nr*nr);
  const vessel=`M${r1(cx-nr)} ${y0}V${r1(ny)}A${R} ${R} 0 1 0 ${r1(cx+nr)} ${r1(ny)}V${y0}`;
  const fill=o.fill==null?.45:o.fill, ly=cy+R-2*R*fill, hw=Math.sqrt(Math.max(0,R*R-(ly-cy)**2));
  let g=G.defs+`<path d="${vessel}Z" fill="${G.glass}"${ve}/>`;
  if(fill>0) g+=liquid(vessel,cx-hw,cx+hw,ly,menOf(hw,L)*.5,H,W,G,ve,o.liquid?{fill:o.liquid}:{});
  g+=glare(`M${r1(cx-R*.34)} ${r1(cy-R*.66)}A${r1(R*.74)} ${r1(R*.74)} 0 0 0 ${r1(cx-R*.6)} ${r1(cy+R*.43)}`,L==="icon"?2.6:Math.max(3.5,W*.035),ve)+(L==="icon"?"":`<path d="M${r1(cx-nr*.45)} ${r1(y0+9)}V${r1(ny-4)}" stroke="#fff" stroke-width="${r1(nr*.26)}" stroke-linecap="round" opacity=".8"/>`);
  g+=`<path d="${vessel}" fill="none" ${st(sw,ve)}/>`+flange(cx-nr,cx+nr,y0,sw,ve);
  if(L==="read"&&o.max) g+=tx(cx,cy+R*.5,`${o.max} mL`,{fs:NFS,c:S.ink2});
  return {g,w:W,h:H,read:{x:cx,y:ly}};
};

/* Volumetric flask: pear bulb, long neck, fill line */
EQ.volFlask=function(o={}){
  const L=lvl(o), sw=SW(o), ve=VE(o), G=glassDefs(), W=o.w||(L==="icon"?50:L==="scene"?90:120), P=sw+5;
  const cx=W/2, nr=W*.08, y0=P+3, neckB=y0+W*1.05, bw=(W-2*P)/2, yb=neckB+W*.95, H=yb+P, r=W*.12;
  const vessel=`M${cx-nr} ${y0}V${neckB}C${cx-nr} ${neckB+W*.2} ${cx-bw} ${neckB+W*.32} ${cx-bw} ${yb-W*.25}Q${cx-bw} ${yb} ${cx-bw+r*2} ${yb}H${cx+bw-r*2}Q${cx+bw} ${yb} ${cx+bw} ${yb-W*.25}C${cx+bw} ${neckB+W*.32} ${cx+nr} ${neckB+W*.2} ${cx+nr} ${neckB}V${y0}`;
  const mark=y0+(neckB-y0)*.4, ly=o.fill===0?null:(o.filled===false?neckB+W*.5:mark);
  let g=G.defs+`<path d="${vessel}Z" fill="${G.glass}"${ve}/>`;
  if(ly!=null) g+=liquid(vessel,cx-nr,cx+nr,ly,ly<neckB?1.5:2,H,W,G,ve,o.liquid?{fill:o.liquid}:{});
  if(L!=="icon") g+=`<line x1="${cx-nr+.5}" y1="${mark}" x2="${cx+nr-.5}" y2="${mark}" stroke="${S.ink}" stroke-width="1.6"${ve}/>`;
  g+=glare(`M${cx-bw*.3} ${neckB+W*.24}Q${cx-bw*.7} ${neckB+W*.38} ${cx-bw*.66} ${yb-W*.18}`,L==="icon"?2.4:3.5,ve,`M${cx-nr*.4} ${y0+10}V${mark-6}`);
  g+=`<path d="${vessel}" fill="none" ${st(sw,ve)}/>`+flange(cx-nr,cx+nr,y0,sw,ve);
  if(L==="read"&&o.max) g+=tx(cx,yb-W*.3,`${o.max} mL`,{fs:NFS,c:S.ink2})+tx(cx,yb-W*.18,"20 °C",{fs:NFS,c:S.ink2});
  return {g,w:W,h:H,read:{x:cx,y:mark}};
};

/* Graduated cylinder: tube flows into a connected foot */
EQ.cylinder=function(o={}){
  const L=lvl(o), sw=SW(o), ve=VE(o), G=glassDefs(), max=o.max||50, val=o.value==null?max*.6:o.value;
  const H=o.h||(L==="icon"?90:L==="scene"?180:300), tw=o.tw||(L==="icon"?18:L==="scene"?28:42), fs=o.fs||12, P=sw+5;
  const numW=L==="read"?fs*2.4+8:0, fw=tw*1.9, x0=P+(fw-tw)/2, x1=x0+tw, cx=(x0+x1)/2;
  const top=P+(L==="read"?fs+4:3), footH=L==="icon"?6:10, footTop=H-P-footH;
  const minor=o.minor||(L==="read"?max/50:max/10), major=o.major||max/5, mid=o.mid||(L==="read"?major/2:0);
  /* like a real cylinder: graduations start at o.start (default max/10, e.g. 5 mL, unlabeled); the gap from the base to the
     first mark is that much volume, so it matches the spacing of the marks above */
  const start=o.start==null?max/10:o.start, Gp=L==="icon"?6:L==="read"?18:14;
  const yTopMark=top+Gp, yb=footTop, k=(yb-yTopMark)/max, yAt=v=>yb-v*k;
  const wL=labelsOf(start,max,o.labelEvery||major), T=L==="read"&&o.onGlass!==false?(o.close?onTube(x0,x1,wL,yAt,7.6,[2,1.8],14):onTube(x0,x1,wL,yAt,o.nfs)):null; /* T = the numbers are printed on the glass */
  const vessel=`M${x0} ${top}V${footTop}H${x1}V${top}`;
  let g=G.defs+`<path d="${vessel}Z" fill="${G.glass}"${ve}/>`;
  const ly=yAt(val), rb=L==="icon"?0:tw*.24, clipV=`M${x0} ${top}V${yb-rb}Q${x0} ${yb} ${x0+rb} ${yb}H${x1-rb}Q${x1} ${yb} ${x1} ${yb-rb}V${top}`;
  g+=liquid(clipV,x0,x1,ly,menOf(tw,L),H,0,G,ve,o.liquid?{fill:o.liquid}:{});
  if(T) g+=shine(x0,tw,top+9,footTop-9,ve);
  /* scale(true) = the same scale with a light edge around every number, to draw again on top of an object in the cylinder */
  const scale=all=>L==="icon"?"":ticks({from:start,to:max,step:L==="read"?minor:major/2,major,mid:L==="read"?mid:0,pos:yAt,lens:T?T.len:[tw*.48,tw*.34,tw*.2],
    draw:(y,len,maj,md)=>T?T.line(y,len,maj,md,ve):L==="scene"?hline(cx-len/2,y,len,maj,md,ve,1,GLINE):hline(x1-1,y,len,maj,md,ve,-1,GLINE),labelEvery:o.labelEvery||major,label:L==="read"?(v,y)=>T?T.num(y,+v.toFixed(3),(all||y-ly>-3&&y-ly<15)&&pale(o.liquid)):num(x1+7,y,+v.toFixed(3)):null});
  if(!o.scaleOnTop) g+=scale(); /* o.scaleOnTop: the caller draws an object first and then adds scale(true) */
  if(L==="read") g+=tx(x1+12,top-2,"mL",{fs:NFS,a:"start",c:S.ink2});
  g+=T?"":glare(`M${x0+tw*.2} ${top+10}V${footTop-6}`,tw>30?4:3,ve,`M${x0+tw*.36} ${top+12}V${top+(footTop-top)*.18}`);
  g+=`<path d="M${x0} ${top}V${footTop}M${x1} ${footTop}V${top}" fill="none" ${st(sw,ve)}/>`;
  /* foot: one connected rounded slab under the tube */
  g+=`<path d="M${cx-fw/2+3} ${footTop}H${cx+fw/2-3}Q${cx+fw/2} ${footTop} ${cx+fw/2} ${footTop+3}V${H-P-3}Q${cx+fw/2} ${H-P} ${cx+fw/2-3} ${H-P}H${cx-fw/2+3}Q${cx-fw/2} ${H-P} ${cx-fw/2} ${H-P-3}V${footTop+3}Q${cx-fw/2} ${footTop} ${cx-fw/2+3} ${footTop}Z" fill="${S.glassR}" ${st(sw,ve)}/>`;
  if(L!=="icon") g+=`<path d="M${r1(cx-fw/2+6)} ${r1(footTop+3.4)}H${r1(cx+fw/2-6)}" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".85"${ve}/>`;
  g+=flange(x0,x1,top,sw,ve);
  return {g,w:Math.max(x1+numW+P,cx+fw/2+P),h:H,read:{x:cx,y:ly},near:{x:cx,y:yAt((Math.min(max-major,Math.floor(val/major+1e-6)*major))+major/2)},yAt,scale,inner:{x0:x0+sw/2,x1:x1-sw/2,top,bottom:footTop-sw/2},level:ly}; /* inner = the space between the walls, so that an object can be placed inside */
};

/* Buret: 0 at the top, numbers increase downward; closed taper, stopcock and tip */
EQ.buret=function(o={}){
  const L=lvl(o), sw=SW(o), ve=VE(o), G=glassDefs(), max=o.max||50, val=o.value==null?12.4:o.value;
  const H=o.h||(L==="icon"?110:L==="scene"?220:470), tw=o.tw||(L==="icon"?10:L==="scene"?14:31), fs=o.fs||11, P=sw+5, sc=L==="read"?Math.min(1.1,H/400):H/380;
  const cw0=Math.min(tw,24)*.9, x0=Math.max(P+4,P+1+cw0-tw/2), x1=x0+tw, cx=(x0+x1)/2, top=P+3;
  const taperTop=H-P-62*sc, Gp=L==="icon"?5:L==="read"?17:12, y0=top+Gp, y50=taperTop-Gp, yAt=v=>y0+(y50-y0)*(v/max);
  const cock=taperTop+22*sc, tipY=H-P, nw=Math.max(2.2,tw*.18);
  const minor=o.minor||(L==="read"?max/50:max/10), major=o.major||max/10, mid=o.mid||(L==="read"?max/10/2:0), T=L==="read"&&o.onGlass!==false?onTube(x0,x1,labelsOf(0,max,o.labelEvery||major),yAt,o.fs,o.fs?undefined:[1.4,1.8]):null, nW=L==="read"&&!T?fs*1.9+10:0;
  const vessel=`M${x0} ${top}V${taperTop}Q${x0} ${taperTop+10*sc} ${cx-nw} ${taperTop+14*sc}V${cock+10*sc}L${cx-nw*.5} ${tipY}H${cx+nw*.5}L${cx+nw} ${cock+10*sc}V${taperTop+14*sc}Q${x1} ${taperTop+10*sc} ${x1} ${taperTop}V${top}`;
  let g=G.defs+`<path d="${vessel}Z" fill="${G.glass}"${ve}/>`;
  const ly=yAt(val);
  g+=liquid(vessel,x0,x1,ly,menOf(tw,L),H,0,G,ve,o.liquid?{fill:o.liquid}:{});
  if(T) g+=shine(x0,tw,top+8,taperTop-3,ve);
  if(L!=="icon") g+=ticks({from:0,to:max,step:L==="read"?minor:major,major,mid:L==="read"?mid:0,pos:yAt,lens:T?T.len:[tw*.62,tw*.42,tw*.24],
    draw:(y,len,maj,md)=>T?T.line(y,len,maj,md,ve):L==="scene"?hline(cx-len/2,y,len,maj,md,ve,1,GLINE):hline(x1-1,y,len,maj,md,ve,-1,GLINE),labelEvery:o.labelEvery||major,label:L==="read"?(v,y)=>T?T.num(y,+v.toFixed(2),y-ly>-3&&y-ly<15&&pale(o.liquid)):num(x1+6,y,+v.toFixed(2)):null});
  if(!T) g+=glare(`M${x0+tw*.22} ${top+8}V${taperTop-4}`,Math.max(2.4,tw*.14),ve);
  g+=`<path d="${vessel}" fill="none" ${st(sw,ve)}/>`;
  const bw=cw0, bh=Math.max(5,8*sc);
  g+=`<rect x="${cx-bw}" y="${cock-bh/2}" width="${2*bw}" height="${bh}" rx="${bh/2}" fill="${S.rim}" ${st(sw*.8,ve)}/>`;
  g+=`<rect x="${cx+bw-2}" y="${cock-bh*.95}" width="${Math.max(4,7*sc)+2}" height="${bh*1.9}" rx="${Math.max(1.5,2.5*sc)}" fill="${S.rubber}" ${st(sw*.8,ve)}/>`;
  g+=flange(x0,x1,top,sw,ve);
  return {g,w:Math.max(x1+nW+P,cx+bw+7*sc+P+4),h:H,read:{x:cx,y:ly},yAt};
};

/* Test tube */
EQ.testTube=function(o={}){
  const L=lvl(o), sw=SW(o), ve=VE(o), G=glassDefs(), H=o.h||(L==="icon"?70:L==="scene"?130:170), tw=o.tw||H*.22, P=sw+5;
  const rx=tw/2, x0=P+3, x1=x0+tw, top=P+3, yb=H-P-rx, fill=o.fill==null?.4:o.fill, ly=yb+rx-(yb+rx-top)*fill;
  const vessel=`M${x0} ${top}V${yb}A${rx} ${rx} 0 0 0 ${x1} ${yb}V${top}`;
  let g=G.defs+`<path d="${vessel}Z" fill="${G.glass}"${ve}/>`;
  if(fill>0) g+=liquid(vessel,x0,x1,ly,menOf(tw,L)*.8,H,0,G,ve,o.liquid?{fill:o.liquid}:{});
  /* Dec 18 (his rule): a precipitate fills the rounded bottom snugly, domed top, liquid above. o.ppt = solid color, o.pptH = wall height above the arc center */
  if(o.ppt){ const cx=(x0+x1)/2, r=rx-sw*.45, h=o.pptH==null?rx*.3:o.pptH, d=rx*.42; g+=`<path d="M${r1(cx-r)} ${r1(yb-h)}V${r1(yb)}A${r1(r)} ${r1(r)} 0 0 0 ${r1(cx+r)} ${r1(yb)}V${r1(yb-h)}Q${r1(cx)} ${r1(yb-h-2*d)} ${r1(cx-r)} ${r1(yb-h)}Z" fill="${o.ppt}" stroke="${o.pptS||"#8a979c"}" stroke-width="1.1"${ve}/>`; }
  g+=glare(`M${x0+tw*.24} ${top+8}V${yb}`,Math.max(2.4,tw*.14),ve,`M${x1-tw*.24} ${top+10}V${top+H*.22}`);
  g+=`<path d="${vessel}" fill="none" ${st(sw,ve)}/>`+flange(x0,x1,top,sw,ve);
  return {g,w:x1+P+4,h:H,cx:(x0+x1)/2,read:{x:(x0+x1)/2,y:ly}};
};

/* Dropper (pipet with rubber bulb) */
EQ.dropper=function(o={}){
  const L=lvl(o), sw=SW(o), ve=VE(o), G=glassDefs(), H=o.h||(L==="icon"?70:120), P=sw+3, bw=H*.24, cx=P+bw/2+2;
  const bulbH=H*.3, tr=bw*.2, tubeTop=P+bulbH, tipY=H-P, taper=tipY-H*.16;
  const tube=`M${cx-tr} ${tubeTop}V${taper}L${cx-1.2} ${tipY}H${cx+1.2}L${cx+tr} ${taper}V${tubeTop}`;
  let g=G.defs+`<path d="${tube}Z" fill="${G.glass}"${ve}/>`;
  if(o.fill!==0) g+=`<path d="M${cx-tr+1} ${taper-H*.16}V${taper}L${cx} ${tipY-2}L${cx+tr-1} ${taper}V${taper-H*.16}Z" fill="${o.liquid||G.water}"${ve}/>`;
  g+=glare(`M${cx-tr*.35} ${tubeTop+6}V${taper-4}`,1.8,ve);
  g+=`<path d="${tube}" fill="none" ${st(sw*.85,ve)}/>`;
  g+=`<path d="M${cx-bw/2} ${tubeTop}V${P+bw/2}a${bw/2} ${bw/2} 0 0 1 ${bw} 0V${tubeTop}Z" fill="${S.rubber}" ${st(sw,ve)}/>`;
  g+=`<rect x="${cx-bw/2-2}" y="${tubeTop-3}" width="${bw+4}" height="6" rx="3" fill="${S.rubber}" ${st(sw*.85,ve)}/>`;
  g+=`<path d="M${cx-bw*.22} ${P+bw*.35}V${tubeTop-6}" stroke="#fff" stroke-width="${Math.max(2,bw*.14)}" stroke-linecap="round" opacity=".5"/>`;
  return {g,w:bw+2*P+6,h:H};
};

/* Dropper bottle */
EQ.dropperBottle=function(o={}){
  const L=lvl(o), sw=SW(o), ve=VE(o), G=glassDefs(), W=o.w||(L==="icon"?40:64), P=sw+3, H=W*1.75, cx=W/2;
  const brx=(W-2*P)/2, shoulder=P+H*.36, yb=H-P, nr=brx*.38, neckTop=P+H*.22, r=W*.14, id=uid("db");
  const amber=o.amber!==false;
  let g=G.defs+`<defs>${grad(id,"#c46a1c","#e3a058","#b25d16")}</defs>`;
  const body=`M${cx-nr} ${neckTop}V${shoulder-10}Q${cx-brx} ${shoulder-6} ${cx-brx} ${shoulder+10}V${yb-r}Q${cx-brx} ${yb} ${cx-brx+r} ${yb}H${cx+brx-r}Q${cx+brx} ${yb} ${cx+brx} ${yb-r}V${shoulder+10}Q${cx+brx} ${shoulder-6} ${cx+nr} ${shoulder-10}V${neckTop}`;
  g+=`<path d="${body}Z" fill="${amber?`url(#${id})`:G.glass}" ${st(sw,ve)}/>`;
  g+=glare(`M${cx-brx+8} ${shoulder+10}V${yb-r-4}`,Math.max(2.2,W*.045),ve);
  if(L!=="icon"){ const ly=shoulder+H*.1, lh=H*.24; g+=`<rect x="${cx-brx+5}" y="${ly}" width="${2*brx-10}" height="${lh}" rx="2" fill="#fffdf7" stroke="${S.ink}" stroke-width="1.2"${ve}/>`+(o.label?tx(cx,ly+lh*.62,o.label,{fs:Math.min(11,W*.17)}):""); }
  g+=`<rect x="${cx-nr-3}" y="${neckTop-9}" width="${2*nr+6}" height="12" rx="3" fill="#343a40" ${st(sw*.85,ve)}/>`;
  g+=`<path d="M${cx-nr*.85} ${neckTop-9}V${P+nr}a${nr*.85} ${nr*.85} 0 0 1 ${nr*1.7} 0V${neckTop-9}Z" fill="${S.rubber}" ${st(sw,ve)}/>`;
  return {g,w:W,h:H};
};

/* Funnel */
EQ.funnel=function(o={}){
  const L=lvl(o), sw=SW(o), ve=VE(o), G=glassDefs(), W=o.w||(L==="icon"?54:100), P=sw+5, cx=W/2, rx=(W-2*P)/2, top=P+3;
  const sr=W*.07, coneB=top+W*.5, stemB=coneB+W*.5, H=stemB+P+4;
  const vessel=(full=>full?`M${r1(cx-rx)} ${top}C${r1(cx-rx*.89)} ${r1(top+W*.185)} ${r1(cx-rx*.56)} ${r1(top+W*.32)} ${r1(cx-sr-W*.045)} ${r1(coneB-W*.035)}Q${r1(cx-sr)} ${coneB} ${r1(cx-sr)} ${r1(coneB+W*.05)}V${stemB-4}Q${r1(cx-sr)} ${stemB-2} ${r1(cx-sr+2)} ${r1(stemB-1.4)}L${r1(cx+sr-2)} ${r1(stemB+2.6)}Q${r1(cx+sr)} ${stemB+3} ${r1(cx+sr)} ${stemB+1}V${r1(coneB+W*.05)}Q${r1(cx+sr)} ${coneB} ${r1(cx+sr+W*.045)} ${r1(coneB-W*.035)}C${r1(cx+rx*.56)} ${r1(top+W*.32)} ${r1(cx+rx*.89)} ${r1(top+W*.185)} ${r1(cx+rx)} ${top}`:`M${cx-rx} ${top}L${cx-sr} ${coneB}V${stemB-4}L${cx+sr} ${stemB+3}V${coneB}L${cx+rx} ${top}`)(L!=="icon");
  const full=L!=="icon", ry=W*.065, y1=top+1; /* you can see into the mouth, which is an oval */
  let g=G.defs+`<path d="${vessel}Z" fill="${G.glass}"${ve}/>`+(full?`<ellipse cx="${cx}" cy="${r1(y1)}" rx="${r1(rx+2)}" ry="${r1(ry)}" fill="#cfdfe8"/>`:"");
  if(o.paper) g+=`<path d="M${cx-rx*.82} ${top+3}L${cx} ${coneB-3}L${cx+rx*.82} ${top+3}Z" fill="#fff" stroke="${S.ink2}" stroke-width="1.1"${ve}/><path d="M${cx-rx*.3} ${top+3}L${cx} ${coneB-3}" stroke="${S.ink2}" stroke-width=".9" opacity=".6"/>`;
  g+=glare(full?`M${r1(cx-rx*.76)} ${r1(top+W*.11)}C${r1(cx-rx*.63)} ${r1(top+W*.215)} ${r1(cx-rx*.44)} ${r1(top+W*.31)} ${r1(cx-sr-1)} ${r1(coneB-W*.05)}`:`M${cx-rx*.68} ${top+7}L${cx-sr-1} ${coneB-5}`,Math.max(2.4,W*.035),ve,`M${cx-sr*.3} ${coneB+5}V${stemB-10}`);
  g+=`<path d="${vessel}" fill="none" ${st(sw,ve)}/>`+(full?`<path d="M${r1(cx-sr+1)} ${r1(coneB+2)}Q${cx} ${r1(coneB+5)} ${r1(cx+sr-1)} ${r1(coneB+2)}" fill="none" stroke="${S.ink}" stroke-width="1.2" opacity=".45"/><path d="M${r1(cx+rx*.74)} ${r1(top+W*.15)}Q${r1(cx+rx*.55)} ${r1(top+W*.32)} ${r1(cx+sr+W*.08)} ${r1(coneB-W*.07)}" stroke="#7fa3b5" stroke-width="1.4" stroke-linecap="round" opacity=".55"/><ellipse cx="${cx}" cy="${r1(y1)}" rx="${r1(rx+.6)}" ry="${r1(ry)}" fill="none" stroke="${S.ink}" stroke-width="${r1(sw+1.9)}"${ve}/><ellipse cx="${cx}" cy="${r1(y1)}" rx="${r1(rx+.6)}" ry="${r1(ry)}" fill="none" stroke="${S.rim}" stroke-width="1.5"${ve}/>`:flange(cx-rx,cx+rx,top,sw,ve));
  return {g,w:W,h:H};
};

/* Watch glass */
EQ.watchGlass=function(o={}){
  const sw=SW(o), ve=VE(o), G=glassDefs(), W=o.w||110, P=sw+3, cx=W/2, top=P+(o.solid?10:3), H=top+W*.16+P;
  let g=G.defs;
  if(o.solid) g+=`<path d="M${cx-W*.18} ${top+1}Q${cx} ${top-12} ${cx+W*.18} ${top+1}Z" fill="${o.solid}" ${st(1.4,ve)}/>`;
  g+=`<path d="M${P} ${top}Q${cx} ${top+W*.26} ${W-P} ${top}Z" fill="${G.glass}" ${st(sw,ve)}/><line x1="${P+2}" y1="${top}" x2="${W-P-2}" y2="${top}" stroke="${S.ink}" stroke-width="${sw}" stroke-linecap="round"${ve}/>`;
  g+=glare(`M${P+W*.2} ${top+W*.035}Q${P+W*.3} ${top+W*.075} ${cx-W*.14} ${top+W*.088}`,2.2,ve);
  return {g,w:W,h:H};
};

/* Evaporating dish (porcelain bowl, pour spout) */
EQ.evapDish=function(o={}){
  const sw=SW(o), ve=VE(o), W=o.w||120, P=sw+3, x0=P, x1=W-P-8, cx=(x0+x1)/2, top=P+8, H=top+W*.32+P, id=uid("ed");
  let g=`<defs>${grad(id,S.porcelainShade,S.porcelain,"#d8d1c5")}</defs>`;
  if(o.solid) g+=`<path d="M${cx-W*.2} ${top+1}Q${cx} ${top-9} ${cx+W*.2} ${top+1}Z" fill="${o.solid}" ${st(1.4,ve)}/>`;
  g+=`<path d="M${x0} ${top}Q${x0+2} ${H-P} ${cx} ${H-P}Q${x1-2} ${H-P} ${x1} ${top}Z" fill="url(#${id})" ${st(sw,ve)}/>`;
  g+=`<path d="M${x1-2} ${top}q8 -1 12 -5" fill="none" ${st(sw,ve)}/>`+`<rect x="${x0-3}" y="${top-2.5}" width="${x1-x0+6}" height="5.5" rx="2.75" fill="${S.porcelain}" ${st(sw,ve)}/>`;
  g+=`<rect x="${cx-W*.14}" y="${H-P-1}" width="${W*.28}" height="4" rx="2" fill="#d8d1c5" ${st(sw*.8,ve)}/>`;
  g+=glare(`M${x0+W*.08} ${top+8}Q${x0+W*.12} ${top+W*.2} ${cx-W*.18} ${top+W*.26}`,3,ve);
  return {g,w:W,h:H+4};
};

/* Crucible with lid */
EQ.crucible=function(o={}){
  const sw=SW(o), ve=VE(o), W=o.w||70, P=sw+3, x0=P+3, x1=W-P-3, cx=W/2, lid=o.lid!==false, top=P+(lid?16:3), bw=(x1-x0)*.32, yb=top+W*.72, H=yb+P, id=uid("cr");
  let g=`<defs>${grad(id,S.porcelainShade,S.porcelain,"#d8d1c5")}</defs>`;
  g+=`<path d="M${x0} ${top}L${cx-bw} ${yb-4}Q${cx-bw} ${yb} ${cx-bw+4} ${yb}H${cx+bw-4}Q${cx+bw} ${yb} ${cx+bw} ${yb-4}L${x1} ${top}Z" fill="url(#${id})" ${st(sw,ve)}/>`;
  g+=glare(`M${x0+8} ${top+8}L${cx-bw+5} ${yb-8}`,3,ve);
  if(lid) g+=`<path d="M${x0-4} ${top+1}Q${cx} ${top-17} ${x1+4} ${top+1}Z" fill="url(#${id})" ${st(sw,ve)}/><rect x="${cx-5}" y="${top-14}" width="10" height="6" rx="3" fill="${S.porcelain}" ${st(sw*.8,ve)}/>`;
  else g+=`<rect x="${x0-3}" y="${top-2.5}" width="${x1-x0+6}" height="5.5" rx="2.75" fill="${S.porcelain}" ${st(sw,ve)}/>`;
  return {g,w:W,h:H};
};

/* ================= MEASURING TOOLS ================= */

/* Liquid thermometer: bulb centered on the tube; flat red column and bulb with one matching highlight */
EQ.thermometer=function(o={}){
  const L=lvl(o); if(L==="read") return glassThermometer(o);
  const sw=SW(o), ve=VE(o), G=glassDefs(), min=o.min==null?-10:o.min, max=o.max==null?110:o.max, val=o.value==null?25:o.value;
  const H=o.h||(L==="icon"?90:170), tw=o.tw||(L==="icon"?10:13), br=tw*1.1, P=sw+3, x0=P+br+1-tw/2, x1=x0+tw, cx=P+br+1, top=P+2, bulbY=H-P-br, neck=bulbY-Math.sqrt(br*br-(tw/2)**2);
  const Gp=L==="icon"?6:Math.max(12,tw*1.1), yMax=top+tw/2+Gp, yMin=neck-Gp, yAt=v=>yMin-(yMin-yMax)*((v-min)/(max-min));
  const outline=`M${x0} ${neck}V${top+tw/2}a${tw/2} ${tw/2} 0 0 1 ${tw} 0V${neck}A${br} ${br} 0 1 1 ${x0} ${neck}Z`;
  let g=G.defs+`<path d="${outline}" fill="${G.glass}"${ve}/>`;
  const ly=yAt(Math.max(min,Math.min(max,val))), cw=Math.max(2.6,tw*.34), lr=br*.66;
  g+=`<path d="M${cx-cw/2} ${ly}V${bulbY-lr*.8}A${lr} ${lr} 0 1 0 ${cx+cw/2} ${bulbY-lr*.8}V${ly}Z" fill="${S.red}"${ve}/>`;
  if(bulbY-lr-ly>14) g+=`<line x1="${r1(cx-cw*.18)}" y1="${r1(ly+6)}" x2="${r1(cx-cw*.18)}" y2="${r1(bulbY-lr)}" stroke="${S.redHi}" stroke-width="${Math.max(1,cw*.24)}" stroke-linecap="round" opacity=".8"/>`;
  g+=`<path d="M${cx-lr*.45} ${bulbY-lr*.15}A${lr*.5} ${lr*.5} 0 0 1 ${cx-lr*.05} ${bulbY-lr*.55}" fill="none" stroke="${S.redHi}" stroke-width="${Math.max(1.4,lr*.22)}" stroke-linecap="round"/>`;
  if(L!=="icon") g+=ticks({from:min,to:max,step:Math.max(o.minor||5,5),major:o.major||10,mid:0,pos:yAt,lens:[(tw-cw)*.42,(tw-cw)*.34,(tw-cw)*.26],draw:(y,len,maj,md)=>hline(cx+cw/2,y,len,maj,md,ve,1,GLINE),labelEvery:o.labelEvery||o.major||10,label:null});
  g+=glare(`M${x0+tw*.22} ${top+tw*.7}V${neck-3}`,Math.max(1.6,tw*.13),ve)+`<path d="${outline}" fill="none" ${st(sw,ve)}/>`;
  return {g,w:Math.max(x1+3+(L==="scene"?12:0)+P,cx+br+P),h:H,read:{x:cx,y:ly},yAt};
};
/* the thermometer at the reading size: a large round bulb and a thin glass tube, with the red column straight up the middle. The lines are on the glass, and each number is next to its line, just outside the thin tube.
   compact = less glass above and below the scale. nfs = size of the numbers */
const glassThermometer=o=>{
  const sw=SW(o), ve=VE(o), G=glassDefs(), min=o.min==null?-10:o.min, max=o.max==null?110:o.max, val=o.value==null?25:o.value, CP=!!o.compact, H=o.h||370, P=sw+3, fs=o.nfs||9, major=o.major||10, id=uid("rd"), n=r1;
  const w=Math.max(...labelsOf(min,max,o.labelEvery||major).map(numW))/NFS*fs*TS, tw=CP?14:15, cw=3.2, R=CP?15.5:18.5, cx=P+R, x0=cx-tw/2, x1=cx+tw/2, rr=R-3.2, a=(tw-cw)/2-1, top=P+1, by=H-P-R, jx=tw/2+2.6, jy=by-Math.sqrt(R*R-jx*jx), sh=jy-5;
  const yMax=top+tw/2+(CP?4:12), yMin=sh-(CP?1:9), yAt=v=>yMin-(yMin-yMax)*((v-min)/(max-min)), ly=yAt(Math.max(min,Math.min(max,val)));
  const outline=`M${n(x0)} ${n(sh)}V${n(top+tw/2)}a${tw/2} ${tw/2} 0 0 1 ${tw} 0V${n(sh)}Q${n(x1)} ${n(jy-.6)} ${n(cx+jx)} ${n(jy)}A${n(R)} ${n(R)} 0 1 1 ${n(cx-jx)} ${n(jy)}Q${n(x0)} ${n(jy-.6)} ${n(x0)} ${n(sh)}Z`;
  let g=G.defs+`<defs><radialGradient id="${id}b" cx=".4" cy=".34" r=".7"><stop offset="0" stop-color="#ff7b7b"/><stop offset=".45" stop-color="#e03131"/><stop offset="1" stop-color="#a51d1d"/></radialGradient></defs><path d="${outline}" fill="${G.glass}"${ve}/>`;
  g+=`<path d="M${n(x0+2.9)} ${n(top+tw/2+1)}V${n(sh-2)}" stroke="#fff" stroke-width="1.7" stroke-linecap="round" opacity=".95"${ve}/>`;
  /* the empty part of the channel, the bulb, and the column in the middle */
  g+=`<path d="M${n(cx)} ${n(yMax-(CP?2:5))}V${n(ly)}" stroke="#c3d0d8" stroke-width="${cw}" stroke-linecap="round"/><circle cx="${n(cx)}" cy="${n(by)}" r="${n(rr)}" fill="url(#${id}b)"/><path d="M${n(cx)} ${n(ly)}V${n(by-rr*.86)}" stroke="#e03131" stroke-width="${cw}"/>`;
  g+=`<path d="M${n(cx-rr*.62)} ${n(by-rr*.04)}Q${n(cx-rr*.56)} ${n(by-rr*.42)} ${n(cx-rr*.24)} ${n(by-rr*.58)}" fill="none" stroke="#fff" stroke-width="${n(rr*.2)}" stroke-linecap="round" opacity=".8"/>`;
  g+=ticks({from:min,to:max,step:o.minor||1,major,mid:o.mid||5,pos:yAt,lens:[a,a*.75,a*.5],draw:(y,len,maj,md)=>hline(x1-1,y,len,maj,md,ve,-1,"#4f5b64"),labelEvery:o.labelEvery||major,label:(v,y)=>num(x1+3,y,v,{fs})});
  g+=`<path d="${outline}" fill="none" ${st(sw,ve)}/>`+tx(x1+3+w+3,yMax+3.6,"°C",{fs:NFS,a:"start",c:S.ink2});
  return {g,w:x1+3+w+3+16+P,h:H,read:{x:cx+tw*.6,y:ly},yAt,col:cx}; };

/* Digital thermometer */
EQ.digitalThermometer=function(o={}){
  const L=lvl(o), sw=SW(o), ve=VE(o), G=glassDefs(), W=o.w||(L==="icon"?34:62), P=sw+3, H=o.h||W*3.1, cx=W/2, bh=W*1.25, id=uid("dt");
  const val=o.value==null?"21.4":o.value;
  let g=G.defs+`<defs>${grad(id,S.blueDark,S.blue,S.blueDark)}</defs>`;
  g+=`<path d="M${cx-W*.06} ${P+bh}V${H-P-W*.2}L${cx} ${H-P}L${cx+W*.06} ${H-P-W*.2}V${P+bh}Z" fill="${G.metal}" ${st(sw*.8,ve)}/>`;
  g+=`<rect x="${cx-W*.18}" y="${P+bh-2}" width="${W*.36}" height="${W*.16}" rx="2" fill="#343a40" ${st(sw*.8,ve)}/>`;
  g+=`<path d="M${P} ${P+W*.3}a${cx-P} ${W*.3} 0 0 1 ${W-2*P} 0V${P+bh-6}q0 6 -6 6H${P+6}q-6 0 -6 -6Z" fill="${L==="icon"?`url(#${id})`:DARK}" ${st(sw,ve)}/>`;
  if(L!=="icon"){ const m=W*.06; g+=`<path d="M${P+m} ${P+W*.31}a${cx-P-m} ${W*.3-m} 0 0 1 ${W-2*P-2*m} 0V${P+bh-6}q0 ${6-m} ${-4} ${6-m}H${P+m+4}q-4 0 -4 ${m-6}Z" fill="url(#${id})" stroke="${S.ink}" stroke-width="1.2"${ve}/><path d="M${cx-W*.15} ${P+bh+W*.045}H${cx+W*.15}" stroke="#fff" stroke-width="1" opacity=".4"/>`; }
  if(L!=="icon"){ const dy=P+W*.32;
    g+=`<rect x="${P+5}" y="${dy}" width="${W-2*P-10}" height="${W*.42}" rx="4" fill="${S.lcd}" stroke="${S.ink}" stroke-width="1.3"${ve}/>`+`<text x="${cx}" y="${dy+W*.3}" font-family="'JetBrains Mono',ui-monospace,monospace" font-weight="700" font-size="${W*.2*TS}" fill="${S.lcdInk}" text-anchor="middle">${val}°</text>`;
    g+=`<circle cx="${cx-W*.17}" cy="${dy+W*.66}" r="${W*.08}" fill="#ffd43b" stroke="${S.ink}" stroke-width="1.2"${ve}/><circle cx="${cx+W*.17}" cy="${dy+W*.66}" r="${W*.08}" fill="#fff" stroke="${S.ink}" stroke-width="1.2"${ve}/>`; }
  g+=`<path d="M${r1(P+W*.13)} ${r1(P+W*.25)}Q${r1(P+W*.2)} ${r1(P+W*.13)} ${r1(P+W*.34)} ${r1(P+W*.1)}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55"/>`;
  return {g,w:W,h:H};
};

/* Ruler / meter stick: reading face + front edge + right end */
EQ.ruler=function(o={}){
  const L=lvl(o), sw=SW(o), ve=VE(o), from=o.from||0, to=o.to==null?10:o.to, unit=o.unit||"cm";
  const pxu=o.pxu||(L==="icon"?8:L==="scene"?22:40), pad=o.pad||(L==="read"?16:10), P=sw+2, endW=L==="icon"?0:6;
  const W=P*2+pad*2+(to-from)*pxu+endW, face=o.face||(L==="icon"?12:L==="scene"?26:38), edge=L==="icon"?4:7, H=P*2+face+edge, fs=o.fs||NFS;
  const fw=W-2*P-endW, xAt=v=>P+pad+(v-from)*pxu, y0=P+0;
  /* the wood has a thickness: you can see its lower edge and its right end */
  let g=endW?`<path d="M${P+1} ${y0+face-1}L${P+endW} ${y0+face+edge}H${P+fw+endW}V${y0+edge}L${P+fw-1} ${y0+1}Z" fill="${S.woodEdge}" ${st(sw,ve)}/><path d="M${P+fw} ${y0+1}L${P+fw+endW} ${y0+edge}V${y0+face+edge}L${P+fw} ${y0+face-1}Z" fill="${shade(S.woodEdge,.8)}" ${st(sw*.8,ve)}/>`:`<rect x="${P}" y="${y0+face-5}" width="${fw}" height="${edge+5}" rx="3" fill="${S.woodEdge}" ${st(sw,ve)}/>`;
  g+=`<rect x="${P}" y="${y0}" width="${fw}" height="${face}" rx="${endW?1.6:3}" fill="${S.woodTop}" ${st(sw,ve)}/>`;
  if(L!=="icon"){ const sub=o.sub||(L==="read"?10:2), le=o.labelEvery||1, mid=o.midEvery||(le/2);
    g+=ticks({from,to,step:1/sub,major:le,mid,pos:xAt,lens:[face*.5,face*.36,face*.22],draw:(x,len,maj,md)=>vline(x,y0+sw/2,len,maj,md,ve),
      labelEvery:le,label:L==="read"?(v,x)=>tx(x,y0+face*.5+fs*TS+3,+v.toFixed(2),{fs,w:700}):null});
    if(L==="read") g+=tx(xAt(from+le/2),y0+face*.5+fs*TS+3,unit,{fs,c:S.ink2}); }
  return {g,w:W,h:H,xAt};
};

/* Height chart / yardstick standing upright */
EQ.heightChart=function(o={}){
  const L=lvl(o), sw=SW(o), ve=VE(o), from=o.from||0, to=o.to==null?7:o.to, unit=o.unit||"ft";
  const pxu=o.pxu||40, pad=o.pad||12, P=sw+2, bw=o.bw||(L==="read"?44:26), edge=6, fs=o.fs||NFS;
  const head=L==="read"?fs+8:0, H=P*2+head+pad*2+(to-from)*pxu, yAt=v=>H-P-pad-(v-from)*pxu, W=bw+edge+2*P;
  let g=`<rect x="${P+bw-5}" y="${P+head}" width="${edge+5}" height="${H-2*P-head}" rx="3" fill="${S.woodEdge}" ${st(sw,ve)}/>`;
  g+=`<rect x="${P}" y="${P+head}" width="${bw}" height="${H-2*P-head}" rx="3" fill="${S.woodTop}" ${st(sw,ve)}/>`;
  const sub=o.sub||10, le=o.labelEvery||1;
  g+=ticks({from,to,step:1/sub,major:o.labelEvery?le:1,mid:o.labelEvery?le/2:.5,pos:yAt,lens:[bw*.46,bw*.32,bw*.18],draw:(y,len,maj,md)=>hline(P+sw/2,y,len,maj,md,ve,1),
    labelEvery:le,label:L==="read"?(v,y)=>(v>from||o.labelEvery?(o.labelEvery?tx(P+bw*.52,y+fs*TS*.36,v.toFixed(1),{fs,w:700,a:"start"}):tx(P+bw*.72,y+fs*TS*.36,v,{fs,w:700})):""):null});
  if(L==="read") g+=tx(P+bw*.5,P+fs,unit,{fs,c:S.ink2});
  return {g,w:W,h:H,yAt};
};

/* Electronic balance: blue body with a shallow top, short post, pan close to the body */
EQ.balance=function(o={}){
  const L=lvl(o), sw=SW(o), ve=VE(o), G=glassDefs(), W=o.w||(L==="icon"?70:L==="scene"?170:240), P=sw+3, k=W/240;
  const objH=o.objH||0, prx=52*k, depth=104*k, band=5*k, panY=P+objH+prx*E+2*k, postH=10*k, bodyTop=panY+band+postH+depth*E*.55, bodyH=62*k, H=bodyTop+bodyH+5*k+P;
  const cx=W/2, bx=P+4*k, bw=W-2*P-8*k, id=uid("bl");
  let g=G.defs+`<defs>${vgrad(id,S.blue,S.blueDark)}${vgrad(id+"t",S.blueTop,S.blue)}</defs>`;
  g+=box(bx,bodyTop,bw,bodyH,depth,L==="icon"?`url(#${id})`:DARK,`url(#${id}t)`,sw,ve,9*k,.95); if(L!=="icon") g+=facePlate(bx,bodyTop,bw,bodyH,9*k,`url(#${id})`,ve,4.6*k);
  g+=`<rect x="${bx+14*k}" y="${bodyTop+bodyH}" width="${18*k}" height="${5*k}" rx="${2*k}" fill="${S.ink}"/><rect x="${bx+bw-32*k}" y="${bodyTop+bodyH}" width="${18*k}" height="${5*k}" rx="${2*k}" fill="${S.ink}"/>`;
  /* post rises from the middle of the top face into the pan */
  const postBase=bodyTop-depth*E*.5;
  g+=`<path d="M${cx-9*k} ${postBase}V${panY+band}H${cx+9*k}V${postBase}" fill="${G.metal}" ${st(sw*.8,ve)}/>`+`<ellipse cx="${cx}" cy="${postBase}" rx="${9*k}" ry="${9*k*E}" fill="${S.metalDark}" ${st(sw*.8,ve)}/>`;
  g+=disc(cx,panY,prx,band,G.metal,S.metalR,sw,ve)+`<ellipse cx="${cx}" cy="${panY}" rx="${prx*.8}" ry="${prx*.8*E}" fill="none" stroke="${S.metalL}" stroke-width="1.2"${ve}/>`;
  if(L!=="icon"){ const dw=110*k, dh=30*k, dx=bx+18*k, dy=bodyTop+15*k;
    g+=`<rect x="${dx-3*k}" y="${dy-3*k}" width="${dw+6*k}" height="${dh+6*k}" rx="${7*k}" fill="#1b2328"${ve}/><rect x="${dx}" y="${dy}" width="${dw}" height="${dh}" rx="${5*k}" fill="${S.lcd}"${ve}/>`;
    const val=o.value==null?"12.50":o.value, unit=o.unit||"g";
    g+=`<text x="${dx+dw-9*k}" y="${dy+dh*.72}" font-family="'JetBrains Mono',ui-monospace,monospace" font-weight="700" font-size="${19*k*TS}" fill="${S.lcdInk}" text-anchor="end">${val} ${unit}</text>`;
    const by=dy+dh/2, b1=dx+dw+28*k, b2=b1+30*k;
    g+=`<circle cx="${b1}" cy="${by}" r="${10*k}" fill="#fff" stroke="${S.ink}" stroke-width="${sw*.75}"${ve}/><circle cx="${b2}" cy="${by}" r="${10*k}" fill="#ffd43b" stroke="${S.ink}" stroke-width="${sw*.75}"${ve}/>`;
    if(L==="read") g+=tx(b1,by+23*k,"ON",{fs:8.5*k+1,c:"#fff",w:700})+tx(b2,by+23*k,"TARE",{fs:8.5*k+1,c:"#fff",w:700}); }
  if(o.obj) g+=`<g transform="translate(${cx} ${panY+prx*E*.2})">${o.obj}</g>`;
  return {g,w:W,h:H,pan:{x:cx,y:panY,rx:prx,ry:r1(prx*E)}}; /* pan = the middle of the top of the pan, and the half width and half height of its oval */
};

/* Syringe */
/* the parts of a syringe that stands with its tip down: a = top of the barrel, b = its bottom, pl = the end of the plunger that touches the contents, y0 = top of the plunger, tip = end of the tip.
   EQ.gasSyringe turns the same parts on their side, so the two always match */
const syrParts=({x0,x1,a,b,pl,y0,tip,sw,ve,G,fill,scale=""})=>{ const tw=x1-x0, cx=(x0+x1)/2, id=uid("sp"), w=sw*.8, r=tw*.3, rw=tw*.3, sh=Math.min(tw*.32,11), n=v=>r1(v);
  const barrel=`M${n(x0)} ${n(a)}V${n(b-r)}Q${n(x0)} ${n(b)} ${n(x0+r)} ${n(b)}H${n(x1-r)}Q${n(x1)} ${n(b)} ${n(x1)} ${n(b-r)}V${n(a)}`;
  /* every part has the same outline. bar = a rounded bar across the syringe: the finger grip and the thumb rest */
  const rod=(p,q)=>`<rect x="${n(cx-rw/2)}" y="${n(p)}" width="${n(rw)}" height="${n(Math.max(0,q-p))}" fill="url(#${id}r)" ${st(w,ve)}/>`, bar=(y,half,h)=>`<rect x="${n(cx-half)}" y="${n(y)}" width="${n(half*2)}" height="${n(h)}" rx="${n(h/2)}" fill="url(#${id}r)" ${st(w,ve)}/>`, bh=Math.max(4,Math.min(7,tw*.19));
  let g=`<defs>${grad(id+"r","#d5dee3","#ffffff","#c6d2d9")}${grad(id+"k","#3a4147","#6b747b","#343a40")}<clipPath id="${id}c"><path d="${barrel}Z"/></clipPath></defs>`;
  g+=`<path d="M${n(cx-tw*.12)} ${n(b)}L${n(cx-tw*.06)} ${n(tip)}H${n(cx+tw*.06)}L${n(cx+tw*.12)} ${n(b)}Z" fill="url(#${id}r)" ${st(w,ve)}/>`;
  g+=`<path d="${barrel}Z" fill="${G.glass}"${ve}/>`+(fill?`<rect x="${n(x0)}" y="${n(pl)}" width="${n(tw)}" height="${n(b-pl)}" fill="${fill}" clip-path="url(#${id}c)"${ve}/>`:"");
  /* the plunger inside the barrel is paler because it is behind the glass. The rubber seal is one plain dark block */
  g+=`<g opacity=".45">${rod(a,pl-sh)}</g><rect x="${n(x0+w*.5)}" y="${n(pl-sh)}" width="${n(tw-w)}" height="${n(sh)}" rx="2" fill="url(#${id}k)"/>`;
  g+=`<path d="M${n(x0+tw*.15)} ${n(a+9)}V${n(b-r-1)}" stroke="#fff" stroke-width="${n(tw*.1)}" stroke-linecap="round" opacity=".75"${ve}/>`+scale+`<path d="${barrel}" fill="none" ${st(w,ve)}/>`;
  return g+rod(y0+bh*.6,a)+bar(a-bh/2,tw*.82,bh)+bar(y0,tw*.46,bh); };
EQ.syringe=function(o={}){
  const L=lvl(o), sw=SW(o), ve=VE(o), G=glassDefs(), max=o.max||10, val=o.value==null?max*.6:o.value, H=o.h||(L==="icon"?90:275), tw=o.tw||(L==="icon"?16:36), P=sw+3, fs=o.fs||10;
  const cx=P+tw*.86, x0=cx-tw/2, x1=cx+tw/2, a=P+H*.24, b=H-P-H*.1, y0=b-tw*.3-3, yMax=a+(L==="icon"?8:22), yAt=v=>y0-(y0-yMax)*(v/max), pl=yAt(val), hx=/^#[0-9a-f]{6}$/i.test(o.liquid||""), id=uid("sy");
  const T=L==="read"?onTube(x0,x1,labelsOf(0,max,max/5),yAt):null, dark=y=>y-pl<4&&y-pl>-16;
  const scale=L==="icon"?"":ticks({from:0,to:max,step:max/20,major:max/5,mid:max/10,pos:yAt,lens:T?T.len:[tw*.42,tw*.3,tw*.18],draw:(y,len,maj,md)=>T?T.line(y,len,maj,md,ve):L==="scene"?hline(cx-len/2,y,len,maj,md,ve,1,GLINE):hline(x1-1,y,len,maj,md,ve,-1,GLINE),labelEvery:max/5,label:L==="read"?(v,y)=>T?T.num(y,+v.toFixed(2),dark(y)?pale(o.liquid):y<pl&&"#f1f7fa"):num(x1+5,y,+v.toFixed(2)):null});
  const g=G.defs+(hx?`<defs>${grad(id+"g",...deep(o.liquid))}</defs>`:"")+syrParts({x0,x1,a,b,pl,y0:P,tip:H-P,sw,ve,G,fill:hx?`url(#${id}g)`:o.liquid||G.water,scale});
  return {g,w:Math.max(2*cx,x1+(L==="read"&&!T?fs*2+8:0)+P),h:H,read:{x:cx,y:pl}};
};

/* Stopwatch */
EQ.stopwatch=function(o={}){
  const L=lvl(o), sw=SW(o), ve=VE(o), G=glassDefs(), R=o.r||(L==="icon"?22:40), P=sw+3, cx=P+R, cy=P+R*.45+R, s=o.value==null?12:o.value;
  let g=G.defs+`<rect x="${cx-R*.15}" y="${P+R*.12}" width="${R*.3}" height="${R*.4}" fill="${G.metal}" ${st(sw*.8,ve)}/><rect x="${cx-R*.24}" y="${P}" width="${R*.48}" height="${R*.16}" rx="${R*.07}" fill="${S.metalM}" ${st(sw*.8,ve)}/>`;
  g+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${L==="icon"?S.red:DARK}" ${st(sw,ve)}/>${L==="icon"?"":`<circle cx="${cx}" cy="${cy}" r="${R*.92}" fill="${S.red}"/>`}<circle cx="${cx}" cy="${cy}" r="${R*.8}" fill="#fff" stroke="${S.ink}" stroke-width="1.3"${ve}/>`;
  if(L!=="icon"&&R>=34){ for(let i=0;i<60;i++) if(i%5){ const a=i/30*Math.PI; g+=`<path d="M${r1(cx+Math.sin(a)*R*.71)} ${r1(cy-Math.cos(a)*R*.71)}L${r1(cx+Math.sin(a)*R*.75)} ${r1(cy-Math.cos(a)*R*.75)}" stroke="${S.ink2}" stroke-width=".7"${ve}/>`; } [["60",0],["15",1],["30",2],["45",3]].forEach(([n,q])=>{ const a=q*Math.PI/2; g+=tx(cx+Math.sin(a)*R*.42,cy-Math.cos(a)*R*.43+R*.075,n,{fs:R*.21,w:700}); }); }
  if(L!=="icon") for(let i=0;i<60;i+=5){ const a=i/60*2*Math.PI, maj=i%15===0; g+=`<line x1="${r1(cx+Math.sin(a)*R*(maj?.6:.66))}" y1="${r1(cy-Math.cos(a)*R*(maj?.6:.66))}" x2="${r1(cx+Math.sin(a)*R*.76)}" y2="${r1(cy-Math.cos(a)*R*.76)}" stroke="${S.ink}" stroke-width="${maj?1.8:1.1}" stroke-linecap="round"${ve}/>`; }
  const a=s/60*2*Math.PI;
  g+=`<line x1="${cx}" y1="${cy}" x2="${r1(cx+Math.sin(a)*R*.62)}" y2="${r1(cy-Math.cos(a)*R*.62)}" stroke="${S.red}" stroke-width="2.2" stroke-linecap="round"${ve}/><circle cx="${cx}" cy="${cy}" r="2.6" fill="${S.ink}"/>`;
  g+=`<path d="M${cx-R*.62} ${cy-R*.4}a${R*.8} ${R*.8} 0 0 1 ${R*.45} -${R*.36}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>`;
  return {g,w:2*R+2*P,h:cy+R+P};
};

/* ================= HEAT AND SUPPORT ================= */

/* Hot plate: red body; the heating plate uses the same vanishing point as the body top */
EQ.hotplate=function(o={}){
  const L=lvl(o), sw=SW(o), ve=VE(o), W=o.w||(L==="icon"?70:150), k=W/150, P=sw+3, on=o.on!==false, depth=120*k, bodyH=40*k, top=P+depth*E+2, H=top+bodyH+P+2, id=uid("hp");
  const bx=P, bw=W-2*P;
  let g=`<defs>${vgrad(id,S.redBody,S.redDark)}${vgrad(id+"t",S.redTop,S.redBody)}${vgrad(id+"g","#ffd8a8",S.hot)}</defs>`;
  g+=box(bx,top,bw,bodyH,depth,L==="icon"?`url(#${id})`:DARK,`url(#${id}t)`,sw,ve,8*k,.95); if(L!=="icon") g+=facePlate(bx,top,bw,bodyH,8*k,`url(#${id})`,ve,3.6*k);
  const pl=onTop(bx,top,bw,depth,.12,.88,.2,.86,.95), rz=5*k, up=pl.map(q=>[q[0],q[1]-rz]);
  g+=`<path d="M${r1(up[0][0])} ${r1(up[0][1])}V${r1(pl[0][1])}H${r1(pl[3][0])}V${r1(up[3][1])}Z" fill="${S.plate}" ${st(sw*.85,ve)}/>`+`<path d="${poly(up)}" fill="${on?`url(#${id}g)`:S.plateTop}" ${st(sw*.85,ve)}/>`;
  if(L!=="icon"){ const ky=top+bodyH*.55;
    for(let i=0;i<9;i++){ const a=(-215+i*31.25)*Math.PI/180; g+=`<path d="M${r1(bx+bw-26*k+Math.cos(a)*10.8*k)} ${r1(ky+Math.sin(a)*10.8*k)}L${r1(bx+bw-26*k+Math.cos(a)*13*k)} ${r1(ky+Math.sin(a)*13*k)}" stroke="#fff" stroke-width="${1.3*k}" stroke-linecap="round"${ve}/>`; }
    if(o.read) g+=`<rect x="${bx+36*k}" y="${ky-9.5*k}" width="${58*k}" height="${19*k}" rx="${4*k}" fill="${S.lcd}" stroke="#1b2328" stroke-width="${2.4*k}"${ve}/><text x="${bx+65*k}" y="${ky+4.6*k}" font-family="'JetBrains Mono',ui-monospace,monospace" font-weight="700" font-size="${13*k*TS}" fill="${S.lcdInk}" text-anchor="middle">${o.read}</text>`;
    g+=`<circle cx="${bx+bw-26*k}" cy="${ky}" r="${8.6*k}" fill="#f1f3f5" stroke="${S.ink}" stroke-width="${sw*.85}"${ve}/><line x1="${bx+bw-26*k}" y1="${ky}" x2="${bx+bw-26*k+4.6*k}" y2="${ky-5.4*k}" stroke="${S.ink}" stroke-width="${2.2*k}" stroke-linecap="round"${ve}/>`;
    g+=`<circle cx="${bx+22*k}" cy="${ky}" r="${4.5*k}" fill="${on?"#ffe066":"#7a1515"}" stroke="${S.ink}" stroke-width="1.2"${ve}/>`; }
  return {g,w:W,h:H,top:top-depth*E*.5};
};

/* Bunsen burner (flat front view, connected parts) */
EQ.burner=function(o={}){
  const L=lvl(o), sw=SW(o), ve=VE(o), G=glassDefs(), H=o.h||(L==="icon"?80:150), k=H/150, P=sw+3, W=80*k+2*P, cx=P+32*k, on=o.on!==false;
  const baseH=12*k, baseY=H-P-baseH, barR=8*k, barTop=on?P+54*k:P+10*k;
  let g=G.defs;
  if(on) g+=`<path d="M${cx} ${P}C${cx+20*k} ${P+28*k} ${cx+15*k} ${barTop-3} ${cx} ${barTop-1}C${cx-15*k} ${barTop-3} ${cx-20*k} ${P+28*k} ${cx} ${P}Z" fill="#d0ebff" stroke="#4c6ef5" stroke-width="1.6"${ve}/><path d="M${cx} ${P+20*k}C${cx+9*k} ${P+36*k} ${cx+7*k} ${barTop-3} ${cx} ${barTop-1}C${cx-7*k} ${barTop-3} ${cx-9*k} ${P+36*k} ${cx} ${P+20*k}Z" fill="#4c6ef5"${ve}/>`;
  g+=`<path d="M${cx+barR} ${baseY-16*k}h${30*k}" stroke="${S.ink}" stroke-width="${7*k+2*sw}" stroke-linecap="round"/><path d="M${cx+barR} ${baseY-16*k}h${30*k}" stroke="${S.rubber}" stroke-width="${7*k}" stroke-linecap="round"/>`;
  g+=`<rect x="${cx-barR}" y="${barTop}" width="${2*barR}" height="${baseY-barTop+2}" fill="${G.metal}" ${st(sw,ve)}/>`;
  g+=`<rect x="${cx-barR-3*k}" y="${baseY-32*k}" width="${2*barR+6*k}" height="${11*k}" rx="${2*k}" fill="${S.metalR}" ${st(sw*.85,ve)}/>`;
  g+=`<path d="M${cx-barR-6*k} ${baseY}H${cx+barR+6*k}L${cx+30*k} ${baseY+baseH-3}q0 3 -3 3H${cx-27*k}q-3 0 -3 -3Z" fill="${S.steelDark}" ${st(sw,ve)}/>`;
  return {g,w:W,h:H};
};

/* Ring stand with clamp */
EQ.ringStand=function(o={}){
  const L=lvl(o), sw=SW(o), ve=VE(o), G=glassDefs(), H=o.h||(L==="icon"?90:220), k=H/220, P=sw+3, depth=70*k, W=o.w||124*k+2*P, baseH=10*k;
  const baseTop=H-P-baseH, rodX=P+24*k, cy=P+(o.clampY==null?.3:o.clampY)*(H-2*P), arm=(o.armLen||60)*k;
  let g=G.defs+box(P,baseTop,W-2*P,baseH,depth,S.steelDark,S.steelTop,sw,ve,3*k);
  g+=`<rect x="${rodX-4*k}" y="${P}" width="${8*k}" height="${baseTop-depth*E*.45-P}" rx="${3*k}" fill="${G.metal}" ${st(sw*.8,ve)}/>`;
  g+=`<rect x="${rodX}" y="${cy-3*k}" width="${arm+7*k}" height="${6*k}" rx="${3*k}" fill="${G.metal}" ${st(sw*.8,ve)}/>`;
  g+=`<rect x="${rodX-8*k}" y="${cy-8*k}" width="${16*k}" height="${16*k}" rx="${3*k}" fill="${S.steelDark}" ${st(sw*.8,ve)}/><circle cx="${rodX+12*k}" cy="${cy}" r="${3*k}" fill="${S.metalDark}"/>`;
  if(L!=="icon"){ const e=S.ink, y0=baseTop-depth*E*.45, q=(d,c,w,a)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" opacity="${a}"/>`; /* a thumbscrew, a bolt, a collar where the rod joins the base, a rubber grip and rubber feet */
    g+=`<path d="M${r1(rodX-8*k)} ${r1(cy-2*k)}h${r1(-5*k)}v${r1(4*k)}h${r1(5*k)}Z" fill="${G.metal}" ${st(sw*.7,ve)}/><rect x="${r1(rodX-20*k)}" y="${r1(cy-6*k)}" width="${r1(7*k)}" height="${r1(12*k)}" rx="${r1(2.4*k)}" fill="${S.metalR}" ${st(sw*.75,ve)}/>`+q([-2.6,.2,3].map(d=>`M${r1(rodX-18.4*k)} ${r1(cy+d*k)}h${r1(3.8*k)}`).join(""),e,.9,.5);
    g+=`<circle cx="${r1(rodX)}" cy="${r1(cy)}" r="${r1(3.6*k)}" fill="${S.metalL}" ${st(sw*.5,ve)}/>`+q(`M${r1(rodX-1.8*k)} ${r1(cy+1.8*k)}L${r1(rodX+1.8*k)} ${r1(cy-1.8*k)}`,e,1.1,.8)+q(`M${r1(rodX-5.4*k)} ${r1(cy-5.6*k)}H${r1(rodX+4*k)}`,"#fff",1.2,.45)+q(`M${r1(rodX+17*k)} ${r1(cy-1.2*k)}H${r1(rodX+arm)}`,"#fff",1.3,.8);
    g+=q(`M${r1(rodX-1.7*k)} ${r1(P+5*k)}V${r1(cy-12*k)}M${r1(rodX-1.7*k)} ${r1(cy+12*k)}V${r1(y0-9*k)}`,"#fff",1.5,.85)+q(`M${r1(rodX-4*k)} ${r1(P+7*k)}h${r1(8*k)}`,e,1,.45)+`<rect x="${r1(rodX-7.4*k)}" y="${r1(y0-6*k)}" width="${r1(14.8*k)}" height="${r1(7*k)}" rx="${r1(2*k)}" fill="${G.metal}" ${st(sw*.75,ve)}/>`;
    g+=q(`M${r1(P+5*k)} ${r1(baseTop+2.8*k)}H${r1(W-P-5*k)}`,"#fff",1.4,.35)+[P+7*k,W-P-19*k].map(x=>`<rect x="${r1(x)}" y="${r1(H-P-2*k)}" width="${r1(12*k)}" height="${r1(3.4*k)}" rx="${r1(1.4*k)}" fill="#212529"/>`).join(""); }
  return {g,w:W,h:H,clamp:{x:rodX+7*k+arm,y:cy},base:baseTop};
};

/* Crucible tongs */
EQ.tongs=function(o={}){
  const sw=SW(o), ve=VE(o), W=o.w||150, k=W/150, P=sw+3, H=60*k+2*P, id=uid("tg");
  const arm=(d)=>`<path d="${d}" fill="none" stroke="${S.ink}" stroke-width="${7*k+2*sw}" stroke-linecap="round" stroke-linejoin="round"${ve}/><path d="${d}" fill="none" stroke="url(#${id})" stroke-width="${7*k}" stroke-linecap="round" stroke-linejoin="round"${ve}/>`;
  let g=`<defs>${vgrad(id,S.metalM,S.metalR)}</defs>`;
  g+=arm(`M${P+6} ${P+12*k}Q${W*.38} ${P+16*k} ${W*.55} ${P+34*k}L${W-P-16*k} ${P+46*k}q8 2 10 -6`);
  g+=arm(`M${P+6} ${P+56*k}Q${W*.38} ${P+52*k} ${W*.55} ${P+34*k}L${W-P-16*k} ${P+22*k}q8 -2 10 6`);
  g+=`<circle cx="${W*.55}" cy="${P+34*k}" r="${5*k}" fill="${S.metalDark}" stroke="${S.ink}" stroke-width="${sw*.8}"${ve}/>`;
  return {g,w:W,h:H};
};

/* Well plate: wells laid out on the top face with the shared vanishing point */
EQ.wellPlate=function(o={}){
  /* seen from the front and a little above. The back is narrower than the front, and the wells get smaller toward the back */
  const sw=SW(o), ve=VE(o), rows=o.rows||3, cols=o.cols||4, W=o.w||(cols*36+30), P=sw+3, BK=.87, depth=rows*95, frontH=16, top=P+depth*E, H=top+frontH+P+2, x0=P, w=W-2*P, r=6, id=uid("wp"), n=r1;
  const at=(fx,t)=>{ const ww=w*(1-(1-BK)*t); return [x0+(w-ww)/2+ww*fx,top-depth*E*t,ww/w]; }, bl=at(0,1), br=at(1,1);
  let g=`<defs>${vgrad(id+"t","#e9eff2","#fbfdfe")}${vgrad(id+"f","#eef3f5","#c3ced5")}${vgrad(id+"w","#8e9ca6","#dbe4e9")}</defs>`;
  g+=`<path d="M${n(x0)} ${n(top+2)}L${n(bl[0]-1)} ${n(bl[1]+r)}Q${n(bl[0])} ${n(bl[1])} ${n(bl[0]+r)} ${n(bl[1])}H${n(br[0]-r)}Q${n(br[0])} ${n(br[1])} ${n(br[0]+1)} ${n(br[1]+r)}L${n(x0+w)} ${n(top+2)}Z" fill="url(#${id}t)" ${st(sw,ve)}/>`;
  /* the raised edge around the wells */
  const c=[at(.028,.05),at(.028,.95),at(.972,.95),at(.972,.05)]; g+=`<path d="M${c.map(q=>n(q[0])+" "+n(q[1])).join("L")}Z" fill="none" stroke="#a9b7bf" stroke-width="1.1" stroke-linejoin="round"/>`;
  for(let q=rows-1;q>=0;q--){ const u=(q+.5)/rows, t=.05+.9*(u*1.08-u*u*.08);
    for(let k=0;k<cols;k++){ const [ex,ey,sc]=at(.04+.92*(k+.5)/cols,t), rx=Math.min(13.4,w/cols*.35)*sc, ry=rx*.52, col=o.fills&&o.fills[(rows-1-q)*cols+k], ci=`${id}c${q}_${k}`;
      g+=`<clipPath id="${ci}"><ellipse cx="${n(ex)}" cy="${n(ey)}" rx="${n(rx)}" ry="${n(ry)}"/></clipPath><ellipse cx="${n(ex)}" cy="${n(ey)}" rx="${n(rx)}" ry="${n(ry)}" fill="url(#${id}w)"/><ellipse clip-path="url(#${ci})" cx="${n(ex)}" cy="${n(ey+ry*.5)}" rx="${n(rx*.86)}" ry="${n(ry*.8)}" fill="${col||"#eff4f6"}"/>`+(col?`<path clip-path="url(#${ci})" d="M${n(ex-rx*.5)} ${n(ey+ry*.12)}Q${n(ex-rx*.2)} ${n(ey-ry*.08)} ${n(ex+rx*.1)} ${n(ey-ry*.1)}" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>`:"")+`<ellipse cx="${n(ex)}" cy="${n(ey)}" rx="${n(rx)}" ry="${n(ry)}" fill="none" ${st(1.3,ve)}/>`; } }
  /* the front, with a step along the bottom like the skirt of a real plate */
  g+=`<path d="M${n(x0)} ${n(top+3)}Q${n(x0)} ${n(top)} ${n(x0+3)} ${n(top)}H${n(x0+w-3)}Q${n(x0+w)} ${n(top)} ${n(x0+w)} ${n(top+3)}V${n(top+frontH-5)}q0 5 -5 5H${n(x0+5)}q-5 0 -5 -5Z" fill="url(#${id}f)" ${st(sw,ve)}/><path d="M${n(x0+6)} ${n(top+3.4)}H${n(x0+w-6)}" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M${n(x0+2)} ${n(top+frontH-6)}H${n(x0+w-2)}" stroke="#94a3ac" stroke-width="1.1"/>`;
  return {g,w:W,h:H};
};

/* Coffee-cup calorimeter: thermometer and stirrer pass through holes in the lid */
EQ.calorimeter=function(o={}){
  const L=lvl(o), sw=SW(o), ve=VE(o), G=glassDefs(), W=o.w||(L==="icon"?60:130), k=W/130, P=sw+3;
  const x0=P+8*k, x1=W-P-8*k, cx=W/2, top=P+56*k, bw=(x1-x0)*.36, yb=top+96*k, H=yb+P, id=uid("ca");
  const tX=cx+(x1-x0)*.16, sX=cx-(x1-x0)*.18;
  let g=G.defs+`<defs>${grad(id,"#ece7de","#fbfaf7","#ddd6ca")}</defs>`;
  g+=`<path d="M${x0} ${top}L${cx-bw} ${yb-4}Q${cx-bw} ${yb} ${cx-bw+4} ${yb}H${cx+bw-4}Q${cx+bw} ${yb} ${cx+bw} ${yb-4}L${x1} ${top}Z" fill="url(#${id})" ${st(sw,ve)}/>`;
  g+=`<path d="M${x0+2*k} ${top+16*k}L${x1-2*k} ${top+16*k}" stroke="${S.ink}" stroke-width="1.1" opacity=".45"${ve}/>`;
  if(L!=="icon"){
    /* stirrer and thermometer, drawn only above the lid; each ends in a hole */
    g+=`<path d="M${sX} ${P+20*k}V${top-3}" stroke="${S.metalDark}" stroke-width="${3*k}" stroke-linecap="round"${ve}/><path d="M${sX-7*k} ${P+20*k}h${14*k}" stroke="${S.metalDark}" stroke-width="${3*k}" stroke-linecap="round"${ve}/>`;
    g+=`<rect x="${tX-3.5*k}" y="${P}" width="${7*k}" height="${top-P-2}" rx="${3.5*k}" fill="${G.glass}" ${st(sw*.8,ve)}/><rect x="${tX-1.3*k}" y="${P+18*k}" width="${2.6*k}" height="${top-P-20*k}" fill="${S.red}"${ve}/>`; }
  g+=`<rect x="${x0-5*k}" y="${top-4*k}" width="${x1-x0+10*k}" height="${9*k}" rx="${4*k}" fill="#e6dfd3" ${st(sw,ve)}/>`;
  if(L!=="icon") g+=`<rect x="${tX-5*k}" y="${top-5*k}" width="${10*k}" height="${4*k}" rx="${2*k}" fill="#5c524b" ${st(sw*.7,ve)}/><rect x="${sX-4*k}" y="${top-5*k}" width="${8*k}" height="${4*k}" rx="${2*k}" fill="#5c524b" ${st(sw*.7,ve)}/>`;
  return {g,w:W,h:H};
};

/* ================= EVERYDAY OBJECTS ================= */


const shade=(hex,f)=>{ const n=parseInt(hex.slice(1),16); const r=n>>16,g=n>>8&255,b=n&255; const m=v=>Math.max(0,Math.min(255,Math.round(f>1?v+(255-v)*(f-1):v*f))); return "#"+((1<<24)+(m(r)<<16)+(m(g)<<8)+m(b)).toString(16).slice(1); };
EQ.shade=shade;
/* Block (cube or box): front face + shallow top face, same vanishing point as every other top.
   o.anchor==="bottom" draws it with its bottom-center at (0,0) for placing on the balance pan. */
EQ.cube=function(o={}){
  const s=o.s||40, wd=o.wd||s, ht=o.ht||s, d=o.d||s, sw=o.sw||2, c=o.c||"#9aa3ab", P=sw+1, ve=VE(o), dy=d*E;
  const id=uid("cb");
  let g=`<defs>${vgrad(id,shade(c,1.06),shade(c,.8))}${vgrad(id+"t",shade(c,1.22),shade(c,1.45))}</defs>`+box(P,P+dy,wd,ht,d,`url(#${id})`,`url(#${id}t)`,sw,ve,3,.88);
  /* light along the front edge and shade along the right side and the bottom */
  if(wd>18&&ht>14) g+=`<path d="M${r1(P+3)} ${r1(P+dy+sw*.5+1)}H${r1(P+wd-3)}" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".55"/><path d="M${r1(P+wd-sw*.5-1.4)} ${r1(P+dy+5)}V${r1(P+dy+ht-sw*.5-1.4)}H${r1(P+5)}" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".14"/>`;
  if(o.shine!==false) g+=`<path d="M${P+wd*.14} ${P+dy+ht*.16}V${P+dy+ht*.62}" stroke="#fff" stroke-width="${Math.max(2,wd*.06)}" stroke-linecap="round" opacity=".35"/>`;
  const W=wd+2*P, H=ht+dy+2*P;
  if(o.anchor==="bottom") g=`<g transform="translate(${-W/2} ${-H+P})">${g}</g>`;
  return {g,w:W,h:H};
};

/* Irregular rock: lit facets on top */
EQ.rock=function(o={}){
  const s=o.s||48, sw=o.sw||2, c=o.c||"#8d8f91", P=sw+1, ve=VE(o), h=s*.6;
  const pt=(fx,fy)=>`${r1(P+s*fx)} ${r1(P+h*fy)}`;
  let g=`<path d="M${pt(0,1)}L${pt(.1,.45)}L${pt(.32,.12)}L${pt(.64,0)}L${pt(.9,.28)}L${pt(1,1)}Z" fill="${shade(c,.82)}" stroke="${S.ink}" stroke-width="${sw}" stroke-linejoin="round"${ve}/>`;
  g+=`<path d="M${pt(.1,.45)}L${pt(.32,.12)}L${pt(.64,0)}L${pt(.9,.28)}L${pt(.55,.5)}L${pt(.3,.55)}Z" fill="${shade(c,1.25)}" stroke="${S.ink}" stroke-width="${sw*.6}" stroke-linejoin="round"${ve}/>`;
  if(o.level!=="icon"){ const f=(d,k)=>`<path d="${d}Z" fill="${shade(c,k)}"/>`; /* each face catches a different amount of light */
    g+=f(`M${pt(.12,.46)}L${pt(.33,.16)}L${pt(.55,.48)}L${pt(.3,.53)}`,1.42)+f(`M${pt(.12,.5)}L${pt(.29,.58)}L${pt(.22,.97)}L${pt(.03,.97)}`,.98)+f(`M${pt(.56,.53)}L${pt(.89,.33)}L${pt(.97,.97)}L${pt(.63,.97)}`,.64); }
  g+=`<path d="M${pt(.55,.5)}L${pt(.62,1)}M${pt(.3,.55)}L${pt(.22,1)}" stroke="${S.ink}" stroke-width="${sw*.55}" opacity=".5"${ve}/>`;
  if(o.level!=="icon") g+=`<path d="M${pt(.33,.14)}L${pt(.44,.3)}M${pt(.41,.66)}L${pt(.45,.78)}L${pt(.42,.9)}M${pt(.78,.56)}L${pt(.74,.7)}L${pt(.8,.8)}" fill="none" stroke="${S.ink}" stroke-width="${sw*.42}" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/><path d="M${pt(.38,.13)}L${pt(.6,.05)}" stroke="#fff" stroke-width="${sw*.7}" stroke-linecap="round" opacity=".7"/>`;
  if(o.anchor==="bottom") g=`<g transform="translate(${-(s+2*P)/2} ${-(h+P)})">${g}</g>`;
  return {g,w:s+2*P,h:h+2*P};
};

/* Pile of a solid sample (powder or crystals). The base is a rounded ellipse, so the pile looks round and sits on a balance pan.
   o.w, o.h: width and height; o.c: color. it.base is the height of the middle of the base: put it at the middle of the pan
   (it.at(x,y) does this). On a flat shelf use o.flat, which puts the front of the base on the shelf. */
EQ.pile=function(o={}){
  const w=o.w||66, h=o.h||28, sw=o.sw||2, c=o.c||"#3b4148", P=sw+1, ve=VE(o), b=w*.11, cx=P+w/2, cy=P+h, x0=P, x1=P+w;
  const arc=`A${r1(w/2)} ${r1(b)} 0 0 1 ${r1(x0)} ${r1(cy)}`;
  let g=`<path d="M${r1(x0)} ${r1(cy)}C${r1(x0+w*.1)} ${r1(cy-h*.5)} ${r1(x0+w*.27)} ${P} ${r1(cx)} ${P}C${r1(x1-w*.27)} ${P} ${r1(x1-w*.1)} ${r1(cy-h*.5)} ${r1(x1)} ${r1(cy)}${arc}Z" fill="${c}"/>`;
  g+=`<path d="M${r1(x0)} ${r1(cy)}Q${r1(cx)} ${r1(cy+b*.7)} ${r1(x1)} ${r1(cy)}${arc}Z" fill="#000" opacity=".16"/><ellipse cx="${r1(cx-w*.13)}" cy="${r1(P+h*.36)}" rx="${r1(w*.13)}" ry="${r1(h*.13)}" transform="rotate(-18 ${r1(cx-w*.13)} ${r1(P+h*.36)})" fill="#fff" opacity=".28"/>`;
  g+=`<path d="M${r1(x0)} ${r1(cy)}C${r1(x0+w*.1)} ${r1(cy-h*.5)} ${r1(x0+w*.27)} ${P} ${r1(cx)} ${P}C${r1(x1-w*.27)} ${P} ${r1(x1-w*.1)} ${r1(cy-h*.5)} ${r1(x1)} ${r1(cy)}${arc}Z" fill="none" stroke="${S.ink}" stroke-width="${sw}" stroke-linejoin="round"${ve}/>`;
  const it={g,w:w+2*P,h:h+b+2*P,base:cy,front:cy+b};
  it.at=(x,y)=>EQ.at(it,x-cx,y-(o.flat?it.front:it.base));
  return it;
};

/* Balloon */
EQ.balloon=function(o={}){
  const r=o.r||30, sw=o.sw||2, c=o.c||"#e03131", P=sw+1, ve=VE(o), cx=P+r, cy=P+r*1.1, id=uid("bn");
  let g=`<defs>${rgrad(id,shade(c,1.45),c)}</defs><path d="M${cx} ${cy+r*1.12}C${cx-r*1.3} ${cy+r*.6} ${cx-r*1.05} ${cy-r*1.12} ${cx} ${cy-r*1.1}C${cx+r*1.05} ${cy-r*1.12} ${cx+r*1.3} ${cy+r*.6} ${cx} ${cy+r*1.12}Z" fill="url(#${id})" stroke="${S.ink}" stroke-width="${sw}"${ve}/>`;
  g+=`<path d="M${cx-4} ${cy+r*1.12+5}L${cx} ${cy+r*1.1}L${cx+4} ${cy+r*1.12+5}Z" fill="${c}" stroke="${S.ink}" stroke-width="${sw*.8}" stroke-linejoin="round"${ve}/>`;
  g+=`<path d="M${cx} ${cy+r*1.12+5}q-6 12 0 22t0 22" fill="none" stroke="${S.ink2}" stroke-width="1.4"${ve}/>`;
  g+=`<ellipse cx="${cx-r*.38}" cy="${cy-r*.45}" rx="${r*.14}" ry="${r*.26}" transform="rotate(25 ${cx-r*.38} ${cy-r*.45})" fill="#fff" opacity=".6"/>`;
  return {g,w:2*r+2*P+r*.3,h:cy+r*1.12+5+46+P};
};

/* Eye (reading at eye level) */
EQ.eye=function(o={}){
  const w=o.w||34, h=w*.5, sw=o.sw||2, P=sw+1, ve=VE(o);
  const g=`<path d="M${P} ${P+h/2}Q${P+w/2} ${P-h*.25} ${P+w} ${P+h/2}Q${P+w/2} ${P+h*1.25} ${P} ${P+h/2}Z" fill="#fff" stroke="${S.ink}" stroke-width="${sw}" stroke-linejoin="round"${ve}/><circle cx="${P+w*.56}" cy="${P+h/2}" r="${h*.36}" fill="#3d7fc1"/><circle cx="${P+w*.56}" cy="${P+h/2}" r="${h*.16}" fill="${S.ink}"/><circle cx="${P+w*.6}" cy="${P+h*.38}" r="${h*.07}" fill="#fff"/>`;
  return {g,w:w+2*P,h:h+2*P,cy:P+h/2};
};

/* Person (redrawn Dec 24-25). o.h = top of head to soles; o.who: "man" or "woman"; o.pose: "stand", "wave" or "push" (side view).
   The shirt and its sleeves are ONE outline, so the arms grow out of the shoulders. The long outlines come from equipment-bank/person-shapes/. */
const BODY={arm:"M28.5 65.2L27.7 65.3L27.0 65.5L26.2 65.9L25.5 66.5L24.9 67.1L24.5 67.7L24.2 68.5L24.0 69.4L24.0 71.2L25.0 92.0L26.7 108.7L26.6 109.3L26.4 110.0L23.7 114.3L23.2 115.3L22.5 118.6L22.3 120.4L22.4 121.2L22.7 121.7L23.1 122.0L23.6 122.3L24.6 122.3L25.1 122.2L25.8 121.8L26.0 121.8L26.2 122.3L26.6 125.2L26.8 126.0L27.2 126.7L28.1 127.5L28.9 128.0L29.8 128.4L30.8 128.4L32.0 128.2L33.0 127.7L33.9 127.0L34.6 125.8L35.5 122.9L35.9 121.2L36.0 120.0L35.9 116.0L35.7 114.2L34.2 109.4L34.0 108.0L34.2 91.8L33.7 71.0L33.6 69.4L33.4 68.4L33.0 67.5L32.4 66.7L31.8 66.2L31.2 65.8L30.3 65.4L29.3 65.2Z",armW:"M47.2 31.4L47.1 31.6L46.7 31.5L45.1 29.5L44.7 29.1L44.4 28.9L43.8 28.8L43.2 29.0L42.6 29.4L42.4 30.0L42.3 30.5L42.4 31.1L44.3 34.7L44.8 35.3L47.4 37.7L47.6 38.1L47.6 38.4L42.2 53.7L41.9 54.4L41.4 55.0L40.9 55.3L40.4 55.5L39.8 55.6L39.0 55.4L24.8 49.0L23.2 48.7L21.8 48.7L20.3 49.1L19.0 50.0L18.0 51.0L17.3 52.4L17.0 54.0L17.1 55.4L17.7 56.9L18.5 58.0L19.4 58.8L20.6 59.4L42.7 67.9L44.0 68.1L45.2 67.9L46.3 67.5L47.3 66.8L48.2 65.7L48.6 65.0L48.8 64.3L53.9 40.2L54.4 39.1L56.5 36.0L57.3 34.2L58.1 32.8L61.5 24.7L61.6 23.9L61.4 23.2L61.0 22.8L60.5 22.6L59.9 22.5L59.4 22.8L58.8 23.3L57.7 25.4L57.4 25.6L57.2 25.5L57.2 24.9L57.7 20.0L57.6 19.2L57.3 18.7L56.8 18.4L56.1 18.2L55.3 18.3L54.8 18.7L54.6 19.0L54.4 19.5L53.9 22.2L53.8 22.6L53.6 22.7L53.4 22.6L53.3 22.3L53.0 18.7L52.7 17.9L52.2 17.3L51.7 17.1L51.2 17.0L50.4 17.2L49.8 17.7L49.6 18.0L49.5 18.6L49.6 23.0L49.6 23.4L49.5 23.6L49.2 23.6L49.0 23.3L48.3 21.1L48.0 20.6L47.6 20.2L46.9 19.9L46.1 20.0L45.5 20.5L45.1 21.2L45.1 21.7L45.1 22.3L47.2 30.7Z",sleeve:"L20 45.5Q28 48 30.5 56Q33.5 66 34.6 76Q29 79.5 22 78.5L20.2 66",sleeveW:"L25.4 46.4L39.3 52.9L33.4 67.0L21.7 62.7L21.2 62.7L20.8 62.8L20.5 63.1L20.3 63.5L20.2 66.0",armN:"M49.6 47.6L48.9 47.9L48.3 48.6L48.0 49.3L48.0 50.2L48.6 53.6L48.9 54.7L49.4 55.6L51.0 57.9L51.3 58.5L51.3 59.2L50.9 59.7L50.3 60.2L49.4 60.6L32.6 66.6L31.8 66.7L31.1 66.7L30.3 66.4L29.6 66.0L14.9 53.4L13.7 52.6L12.6 52.2L11.2 51.9L9.7 52.1L8.4 52.6L7.2 53.4L6.2 54.6L5.7 55.9L5.4 57.3L5.6 58.8L5.9 59.6L6.3 60.5L6.9 61.3L7.6 61.9L26.6 76.6L27.8 77.3L28.9 77.7L30.1 77.8L31.3 77.7L33.1 76.9L54.4 66.2L55.2 65.7L56.4 64.6L58.3 62.9L59.1 61.9L59.5 61.2L59.7 60.5L59.8 58.3L60.1 46.5L60.0 45.5L59.6 44.6L59.1 44.0L58.6 43.7L58.1 43.5L57.5 43.4L57.0 43.4L56.4 43.6L55.9 43.9L55.3 44.4L54.9 45.1L54.7 45.8L53.4 51.9L53.1 52.6L52.9 52.6L52.8 52.3L51.9 49.3L51.4 48.4L51.0 48.0L50.6 47.7Z",armF:"M49.6 32.1L48.9 32.4L48.3 33.1L48.0 33.8L48.0 34.7L48.6 38.1L48.9 39.2L49.4 40.1L51.0 42.4L51.3 43.0L51.3 43.7L50.9 44.3L50.3 44.8L49.5 45.3L32.3 53.8L31.3 54.2L30.6 54.3L29.8 54.3L28.9 53.9L14.1 45.1L12.8 44.5L11.5 44.2L10.1 44.3L8.6 44.7L7.4 45.5L6.5 46.5L5.8 47.7L5.5 49.1L5.5 50.7L5.9 52.0L6.3 52.7L6.9 53.5L7.6 54.2L8.4 54.7L27.4 64.7L28.7 65.3L29.8 65.4L31.0 65.3L32.1 65.0L33.7 64.1L54.7 50.5L55.8 49.7L58.2 47.5L58.9 46.8L59.3 46.1L59.6 45.2L59.8 44.0L60.1 32.0L60.0 30.2L59.8 29.5L59.5 29.0L59.1 28.5L58.7 28.2L58.1 28.0L57.5 27.9L57.0 27.9L56.4 28.1L55.9 28.4L55.3 28.9L54.9 29.6L54.7 30.3L53.4 36.4L53.1 37.1L52.9 37.1L52.8 36.8L51.9 33.8L51.4 32.9L51.0 32.5L50.6 32.2Z",slF:"M21.1 66.0L30.3 53.2L16.7 42.0L15.0 40.9L15.0 62.2Z",bodyM:"M18.6 72.0L27.8 59.2L22.3 54.7L22.2 52.4L21.9 50.9L21.0 48.2L20.3 47.0L19.5 46.0L17.9 44.7L16.6 44.1L14.6 43.3L10.4 42.0L8.4 41.6L7.0 41.5L5.0 41.8L3.5 42.3L2.0 43.0L0.5 44.1L-0.5 45.0L-3.3 48.1L-5.5 51.3L-6.8 53.9L-8.2 58.0L-9.9 64.9L-13.8 78.8L-15.5 83.5L-19.6 94.0L-23.2 101.8L-24.1 104.9L-24.5 108.9L5.9 115.0L5.8 108.2L7.3 100.1L8.3 96.1L9.4 92.7L10.8 89.0L18.0 71.7Z",bodyW:"M18.6 72.0L27.8 59.2L22.1 54.5L21.3 51.9L19.8 48.9L18.0 46.4L16.5 45.1L15.4 44.4L13.7 43.6L10.5 42.5L8.7 42.0L6.4 41.9L5.1 42.2L3.9 42.7L1.9 44.2L-1.0 47.1L-3.0 49.8L-4.8 53.0L-5.9 55.9L-6.8 59.1L-8.7 67.1L-10.5 76.5L-11.8 81.1L-13.5 85.4L-17.0 93.0L-18.2 95.3L-21.6 101.0L-22.8 103.4L-23.7 105.8L-24.4 108.9L6.6 115.1L6.0 105.4L6.1 101.4L6.0 94.5L6.2 92.3L6.6 90.0L7.4 87.6L9.0 84.0L11.5 79.3L14.7 73.9L16.8 70.9Z",legFM:"M-8.5 100.5L-11.2 100.9L-13.8 101.9L-16.0 103.4L-17.9 105.4L-19.2 107.6L-20.2 110.2L-20.5 112.9L-20.2 115.7L-19.4 118.1L-18.1 120.6L0.9 150.7L2.5 154.2L3.6 157.8L4.2 161.7L4.1 165.7L-0.1 206.3L14.3 207.8L23.3 158.2L23.6 155.4L23.4 153.1L22.9 151.3L21.8 148.8L4.5 110.1L2.8 106.7L1.8 105.2L0.7 104.0L-0.7 102.9L-2.0 102.0L-3.5 101.4L-5.2 100.8L-6.9 100.6Z",legNM:"M-49.3 206.9L-22.2 163.1L-2.7 129.5L-1.2 126.7L1.4 120.4L2.6 117.0L3.1 114.3L3.1 111.3L2.4 108.4L1.2 105.7L-0.6 103.3L-2.9 101.4L-5.5 100.0L-8.0 99.3L-10.6 99.0L-13.2 99.2L-15.5 99.8L-17.8 100.9L-19.8 102.2L-21.6 104.1L-23.0 106.2L-24.4 109.5L-27.8 120.6L-38.2 152.5L-39.6 156.3L-41.5 160.3L-62.0 199.6Z",legFW:"M-19.7 112.9L-19.6 114.5L-19.3 116.0L-18.8 117.5L-18.1 119.0L1.2 150.1L3.0 153.8L4.2 157.7L4.7 161.6L4.7 165.6L0.4 206.4L13.8 207.7L22.8 157.7L23.0 154.6L22.8 153.2L22.4 151.7L3.2 109.2L1.7 106.4L0.0 104.4L-1.4 103.3L-2.7 102.5L-4.4 101.8L-6.1 101.4L-7.9 101.3L-9.5 101.4L-11.2 101.7L-12.7 102.3L-14.1 103.0L-15.6 104.0L-16.8 105.3L-17.8 106.5L-18.6 107.9L-19.2 109.6L-19.6 111.3Z",legNW:"M-49.7 206.6L-22.7 163.0L-3.1 130.0L-1.7 127.4L-0.3 124.0L1.9 118.7L2.7 116.0L3.1 113.0L2.8 110.1L2.3 108.6L1.7 106.9L0.9 105.5L-0.2 104.1L-1.3 102.9L-2.7 101.8L-4.0 100.9L-5.4 100.2L-7.9 99.4L-10.6 99.1L-13.4 99.4L-16.1 100.2L-18.5 101.5L-20.7 103.3L-22.4 105.4L-23.7 107.9L-37.7 152.4L-39.1 156.5L-41.0 160.5L-61.6 199.8Z"};
EQ.person=function(o={}){
  const H=o.h||220, k=H/220, sw=o.sw||2.2, P=sw+1, ve=VE(o), pose=o.pose||"stand", F=o.who==="woman", side=pose==="push", half=side?71:36, right=side?65:pose==="wave"?61:half, cx=P+half*k, top=P, Z=BODY;
  const skin=o.skin||S.skin, hair=o.hair||S.hair, shirt=o.shirt||S.shirt, pants=o.pants||S.pants, dark=shade(pants,.72), fold=shade(shirt,.72);
  const st=`stroke="${S.ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${ve}`;
  /* paths use units of H/220 with 0,0 at the top of the head, on the center line; m=-1 mirrors, m=.92 narrows */
  const pt=(d,m=1)=>d.replace(/(-?[\d.]+) (-?[\d.]+)/g,(q,x,y)=>r1(cx+m*x*k)+" "+r1(top+y*k)), pa=(d,fill,m,a)=>`<path d="${pt(d,m)}" fill="${fill}" ${a||st}/>`, thin=(c,w)=>`stroke="${c}" stroke-width="${r1(w*k)}" stroke-linecap="round" stroke-linejoin="round"`, eye=(x,y)=>`<circle cx="${r1(cx+x*k)}" cy="${r1(top+y*k)}" r="${r1(1.7*k+.3)}" fill="${S.ink}"/>`;
  const sole=`${thin("#ffffff",1.7)} opacity=".75"`, smile=thin(S.ink,1.6);
  let g="";
  /* side view, leaning in and pushing with both hands flat: far arm and leg first */
  if(side){
    const shoe=(d,l)=>pa(d,S.ink)+pa(l,"none",1,sole);
    g+=pa(Z.armF,shade(skin,.92))+pa(Z.slF,shade(shirt,.86));
    g+=shoe("M-0.6 205.6L13.6 206Q15 210.5 22 212.6Q28.6 215 28 220L-1.6 220Q-2.4 212 -0.6 205.6Z","M1.4 217.4L25.6 217.4")+pa(F?Z.legFW:Z.legFM,shade(pants,.86));
    g+=shoe("M-63.6 197.5L-50.5 205.5Q-49.5 209.5 -44 214Q-39 218 -42 220L-50 220Q-56 217.5 -61 210.5Q-66.4 204 -63.6 197.5Z","M-62.6 205Q-58 213.5 -49.5 217.6")+pa(F?Z.legNW:Z.legNM,pants);
    g+=pa(Z.armN,skin)+pa(F?Z.bodyW:Z.bodyM,shirt)+pa("M8 28Q8.8 37 5.4 41.6Q10.500 47.6 19.4 46.6Q19.8 42 21.8 36Z",shade(skin,.93))+pa("M3.4 43.6Q10 50.6 20.4 49.4","none",1,thin(fold,1.4))+pa("M11.5 68L18.6 72.3","none");
    g+=pa("M11 34.4Q4 27.4 5.5 17.4Q9 4.9 22 4.9Q33 5.9 35 16.4L35 19.9L38.6 25.8Q39 27.8 35.8 28L35.6 31.4Q35 37.9 28 38.4Q21 38.9 16 35.4Z",skin);
    g+=F?pa("M22 3.4Q34.5 3.9 35.6 15.4Q31 15.6 27.4 11.5Q26.500 18.500 20.500 21.5Q17 27 16.500 35Q15 48.500 6 55Q-2 58.500 -9 56Q-3.500 47 -2.500 35Q-2 23 4.5 14Q9 3.4 22 3.4Z",hair):pa("M11.4 33.4Q2.5 26.4 4.5 15.4Q8 3.4 22 3.4Q34.5 3.9 35.6 15.4Q29 16.4 24 13.9Q23.4 19 20.6 19.8L19.6 24.4L14.6 25.4Q14 30.4 11.4 33.4Z",hair)+pa("M16 22.9Q18.4 19 21 22Q22.4 25.4 18.6 28.8Q15.4 28.4 16 22.9Z",skin);
    g+=eye(30.6,21.2)+pa("M27.8 17.2Q30.5 16 33 17.2","none",1,thin(hair,1.4))+pa("M29.4 31.4Q31.8 33.2 35 32","none",1,smile);
    return {g,w:cx+right*k+P,h:H+2*P,top:P,cx};
  }
  const up=F?.92:1, wave=pose==="wave";
  if(F) g+=pa("M-15 12Q-20 26 -18.500 42Q-18 53 -21 58Q-14 62.500 0 60Q14 62.500 21 58Q18 53 18.500 42Q20 26 15 12Z",hair);
  /* shoes, then legs as one pair of pants */
  [-1,1].forEach(m=>g+=pa("M5.4 205L18.6 205Q19.4 210 23.4 213Q26.4 215.6 25.6 220L5 220Q4.4 212 5.4 205Z",S.ink,m*(F?.94:1))+pa("M7 217.4L24 217.4","none",m*(F?.94:1),sole));
  g+=pa(F?"M-17 104L17 104Q21.6 122 19.8 150L17.6 208L5 208L2.4 152L0 131L-2.4 152L-5 208L-17.6 208L-19.8 150Q-21.6 122 -17 104Z":"M-18 106L18 106Q21.4 128 20.6 152L19.6 208L4.8 208L2.4 152L0 131L-2.4 152L-4.8 208L-19.6 208L-20.6 152Q-21.4 128 -18 106Z",pants);
  g+=pa("M0 116L0 131M-14.5 120Q-12 125.500 -8 127M14.5 120Q12 125.500 8 127","none",1,thin(dark,1.5));
  /* bare forearms go under the sleeves */
  const hl="M29.6 120L29 125.4M32.2 120L31.6 125", ht=thin(shade(skin,.68),1.1); g+=pa(Z.arm,skin,-up)+pa(hl,"none",-up,ht)+(wave?pa(Z.armW,skin,up):pa(Z.arm,skin,up)+pa(hl,"none",up,ht));
  g+=pa("M-6.4 28L-6.7 38Q-7 41.5 -9 43.5Q0 53 9 43.5Q7 41.5 6.7 38L6.4 28Z",shade(skin,.93),up);
  /* shirt: neckline, picture-right sleeve, side, hem, side, picture-left sleeve */
  const n=Z.sleeve.match(/-?[\d.]+ -?[\d.]+/g).map(p=>p.split(" ")).map(([x,y])=>-x+" "+y);
  g+=pa(`M-9 42.5Q0 53 9 42.5${wave?Z.sleeveW:Z.sleeve}${F?"Q14.6 90 19.8 111Q0 115 -19.8 111Q-14.6 90":"L18.600 90L19.4 112Q0 116 -19.4 112L-18.600 90L"} ${n[7]}L${n[6]}Q${n[5]} ${n[4]}Q${n[3]} ${n[2]}Q${n[1]} ${n[0]}Z`,shirt,up);
  g+=pa("M-10.6 45.3Q0 56.8 10.6 45.3","none",up,thin(fold,1.4));
  /* head: ears, face, hair, features */
  if(!F) [-1,1].forEach(m=>g+=pa("M14 17.5Q18.8 15.5 18.4 20.5Q17.6 25 13.4 24Z",skin,m));
  g+=pa("M-14.6 14Q-14.6 1.5 0 1.5Q14.6 1.5 14.6 14L14.2 21Q12.5 33.5 0 35.5Q-12.5 33.5 -14.2 21Z",skin);
  g+=F?pa("M-5 5.500Q-6.500 14 -13.4 17.500Q-15 28 -13.500 40Q-16 47 -20.500 47Q-20.4 38 -19 26Q-19.500 -1 0 -0.500Q19.500 -1 19 26Q20.4 38 20.500 47Q16 47 13.500 40Q15 28 13.4 15.500Q3 12.5 -5 5.500Z",hair):pa("M-14.8 19Q-18.4 6 -10.5 2.6Q-3 -1.6 6.5 1Q17.6 3 14.8 19Q13.4 15.5 12.6 11.2Q4 12.4 -3 8Q-7.5 12 -12.4 12.2Q-13.6 15.500 -14.8 19Z",hair);
  [-1,1].forEach(m=>{ g+=eye(m*5.6,19.6)+pa("M3.6 15.4Q5.8 14.2 8 15.4","none",m,thin(hair,1.4)); });
  g+=pa("M0 20.500Q1.8 23.500 -0.4 24","none",1,thin(shade(skin,.7),1.3))+pa("M-4.8 27.4Q0 31.4 4.8 27.4","none",1,smile);
  return {g,w:cx+right*k+P,h:H+2*P,top:P,cx};
};

/* ================= COMPOSITION HELPERS ================= */
EQ.svg=function(it,o={}){ const pad=o.pad==null?2:o.pad, W=it.w+2*pad, H=it.h+2*pad, sc=o.scale||1;
  return `<svg viewBox="0 0 ${r1(W)} ${r1(H)}" width="${r1(W*sc)}" style="max-width:100%;height:auto" role="img" aria-label="${o.aria||""}"><g transform="translate(${pad} ${pad})">${it.g}</g></svg>`; };
EQ.at=(it,x,y,s)=>`<g transform="translate(${r1(x)} ${r1(y)})${s?` scale(${s})`:""}">${it.g}</g>`;
/* zoom inset around (px,py) of item `it` (drawn with zoomable:true) */
EQ.zoom=function(it,px,py,o){
  const id=uid("eqz"), r=o.r||70, f=o.f||4, ringR=o.ringR||r/f;
  let s=`<defs><clipPath id="${id}"><circle cx="${o.cx}" cy="${o.cy}" r="${r}"/></clipPath></defs>`;
  if(o.from){ const fx=o.from.x, fy=o.from.y, dx=o.cx-fx, dy=o.cy-fy, d=Math.hypot(dx,dy), a=Math.atan2(dy,dx), b=Math.asin(Math.min(1,(r-ringR)/d));
    [1,-1].forEach(sg=>{ const t=a+sg*(Math.PI/2-b); s+=`<line x1="${r1(fx+Math.cos(t)*ringR)}" y1="${r1(fy+Math.sin(t)*ringR)}" x2="${r1(o.cx+Math.cos(t)*r)}" y2="${r1(o.cy+Math.sin(t)*r)}" stroke="${S.ink2}" stroke-width="1.4" stroke-dasharray="4 4"/>`; });
    s+=`<circle cx="${fx}" cy="${fy}" r="${ringR}" fill="none" stroke="${S.ink}" stroke-width="2"/>`; }
  s+=`<g clip-path="url(#${id})"><circle cx="${o.cx}" cy="${o.cy}" r="${r}" fill="${o.bg||"#fff"}"/><g transform="translate(${o.cx} ${o.cy}) scale(${f}) translate(${-px} ${-py})">${it.g}</g>${o.extra||""}</g>`;
  s+=`<circle cx="${o.cx}" cy="${o.cy}" r="${r}" fill="none" stroke="${S.ink}" stroke-width="2.6"/>`;
  if(o.label) s+=tx(o.cx,o.cy+r+18,o.label,{fs:13,c:S.ink2});
  return s;
};
EQ.zoomOf=function(name,o,px,py,zo){ const f=zo.f||4; TS=zo.ts||1.5/f;
  let it; try{ it=EQ[name](Object.assign({},o,{zoomable:true})); } finally{ TS=1; }
  return EQ.zoom(it,px,py,zo); };


/* Scale inset: a magnified piece of a vertical scale, drawn at its own size so 0.1-mL or 0.1-degree marks stay readable.
   o: cx, cy, r, value, minor, mid, major, labelEvery, px (pixels per minor mark), up (true: numbers grow upward, false: downward, buret),
   kind "liquid" (water with meniscus) | "column" (thermometer liquid), from:{x,y}, ringR, label, dec (decimals in labels) */
EQ.inset=function(o){
  const id=uid("ins"), r=o.r||80, cx=o.cx, cy=o.cy, sp=o.px||9, up=o.up!==false, wall=cx+r*.12, ve="";
  const yAt=v=>cy-(up?1:-1)*(v-o.value)/o.minor*sp, span=r/sp*o.minor+o.minor;
  const v0=Math.floor((o.value-span)/o.minor)*o.minor, v1=o.value+span;
  let s=`<defs><clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>${grad(id+"g",S.glassL,S.glassM,S.glassR)}${grad(id+"w",S.waterL,S.waterM,S.waterR)}</defs>`;
  if(o.from){ const fx=o.from.x, fy=o.from.y, ringR=o.ringR||12, dx=cx-fx, dy=cy-fy, d=Math.hypot(dx,dy), a=Math.atan2(dy,dx), b=Math.asin(Math.min(1,(r-ringR)/d));
    [1,-1].forEach(sg=>{ const t=a+sg*(Math.PI/2-b); s+=`<line x1="${r1(fx+Math.cos(t)*ringR)}" y1="${r1(fy+Math.sin(t)*ringR)}" x2="${r1(cx+Math.cos(t)*r)}" y2="${r1(cy+Math.sin(t)*r)}" stroke="${S.ink2}" stroke-width="1.4" stroke-dasharray="4 4"/>`; });
    s+=`<circle cx="${fx}" cy="${fy}" r="${ringR}" fill="none" stroke="${S.ink}" stroke-width="2"/>`; }
  s+=`<g clip-path="url(#${id})"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff"/>`;
  const gx0=cx-r-2, gw=wall-gx0;
  s+=`<rect x="${gx0}" y="${cy-r}" width="${gw}" height="${2*r}" fill="url(#${id}g)"/>`;
  const ly=yAt(o.value);
  if(o.kind==="column"){ const cw=r*.22; s+=`<rect x="${wall-r*.62-cw/2}" y="${up?ly:cy-r}" width="${cw}" height="${up?cy+r-ly:ly-cy+r}" fill="${S.red}"/>`; }
  else { const mr=r*.95, mry=Math.min(sp*.9,9); /* meniscus: front edge of the surface ellipse dips to the reading */
    s+=`<path d="M${gx0} ${ly-mry}Q${wall-gw*.55} ${ly+mry} ${wall} ${ly-mry}V${cy+r}H${gx0}Z" fill="url(#${id}w)"/><path d="M${gx0} ${ly-mry}Q${wall-gw*.55} ${ly+mry} ${wall} ${ly-mry}" fill="none" stroke="${S.waterLine}" stroke-width="2.2"/>`; void mr; }
  for(let v=v0; v<=v1+1e-9; v+=o.minor){ const vv=+v.toFixed(6), y=r1(yAt(vv)); if(Math.abs(y-cy)>r+2) continue;
    const isM=(m)=>m&&Math.abs(vv/m-Math.round(vv/m))<1e-6, maj=isM(o.major), mid=!maj&&isM(o.mid);
    const len=maj?r*.62:mid?r*.42:r*.24;
    s+=`<line x1="${wall}" y1="${y}" x2="${r1(wall-len)}" y2="${y}" stroke="${S.ink}" stroke-width="${maj?2:mid?1.6:1.2}" stroke-linecap="round"/>`;
    if(isM(o.labelEvery||o.major)) s+=tx(wall+10,y+6,vv.toFixed(o.dec||0),{fs:17,a:"start"}); }
  s+=`<line x1="${wall}" y1="${cy-r}" x2="${wall}" y2="${cy+r}" stroke="${S.ink}" stroke-width="2.6"/>`;
  s+=`</g><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${S.ink}" stroke-width="2.6"/>`;
  if(o.label) s+=tx(cx,cy+r+18,o.label,{fs:13,c:S.ink2});
  return s;
};

/* ================= BATCH 1 (Dec 12): circuits, gas laws, voltaic cell, acids/bases, baths, small kit ================= */

/* wire along a path: dark outline with a colored core */
EQ.wire=(d,c="#c92a2a",w=3.2)=>[[S.ink,w+2.6,1],[c,w,1],["#fff",w*.28,.45]].map(([k,z,a])=>`<path d="${d}" fill="none" stroke="${k}" stroke-width="${r1(z)}" stroke-linecap="round" stroke-linejoin="round"${a<1?` opacity="${a}"`:""}/>`).join("");
/* a hose along a path. The path starts and ends on the surface of the parts that it joins, so each metal connector sits flush.
   kind: "clear" (use it whenever possible), "rubber" or "vacuum". w is the width inside the outline.
   from, to: "flange" (plate against a flat surface) or "open" (the hose runs out of the picture).
   parts:true returns {hose, ends}, so that particles can be drawn between the two */
const hoseCache=new Map();
const hosePath=d=>{ let r=hoseCache.get(d); if(r) return r; if(hoseCache.size>300) hoseCache.clear(); const e=document.createElementNS("http://www.w3.org/2000/svg","path"); e.setAttribute("d",d); const L=e.getTotalLength(), q=(s,t)=>{ const a=e.getPointAtLength(s), b=e.getPointAtLength(t); return [a.x,a.y,Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI]; }, pts=[]; for(let s=0;s<=L;s+=4) pts.push(q(s,Math.min(L,s+1)));
  r={L,a:q(0,2),b:q(L,L-2),pts}; hoseCache.set(d,r); return r; };
EQ.hose=(d,o={})=>{ const w=o.w||12, kind=o.kind||"clear", h=hosePath(d), ft=Math.max(3.5,w*.3), cs=ft+w*.3, cw=Math.max(4,w*.36), sw=Math.min(2.2,1.4+w*.04), n=v=>v.toFixed(2), on=k=>o[k]!=="open";
  const s0=on("from")?cs+1:0, s1=on("to")?cs+1:0, dash=`stroke-dasharray="0 ${n(s0)} ${n(Math.max(0,h.L-s0-s1))} 9999"`, line=(c,k,x="")=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${n(k)}" stroke-linejoin="round" ${dash} ${x}/>`, up=k=>`transform="translate(${n(-w*k)} ${n(-w*k)})"`;
  let g=line(S.ink,w+2*sw);
  if(kind==="rubber") g+=line("#d9772f",w)+line("#f0a05f",w*.5,up(.07))+line("#fbd3ad",w*.13,up(.18));
  else if(kind==="vacuum"){ g+=line("#4d565c",w)+line("#8b969d",w*.18,up(.14)); const st=Math.max(1,Math.round(w*.42/4)); h.pts.forEach(([x,y,a],i)=>{ const s=i*4; if(i%st||s<s0+w*.4||s>h.L-s1-w*.3) return; g+=`<path transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})" d="M0 ${n(-w*.5)}Q${n(w*.12)} 0 0 ${n(w*.5)}" fill="none" stroke="#22282c" stroke-width="${n(w*.1)}"/>`; }); }
  else g+=line("#cfe0ea",w)+line("#f4fafd",w*.66)+line("#fff",w*.12,up(.27));
  /* connector: a plate that overlaps the outline of the surface, a short metal neck, and a clamp that covers the end of the hose */
  const box=(x,y,a,b,c,r=1.5)=>`<rect x="${n(x)}" y="${n(y)}" width="${n(a)}" height="${n(b)}" rx="${r}" fill="${c}" stroke="${S.ink}" stroke-width="${n(sw)}"/>`, fit=([x,y,a])=>`<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})">${box(ft-1,-w*.4,cs-ft+2,w*.8,"#d5dbe0",0)}${box(-1,-w*.78,ft+1,w*1.56,"#a9b3ba")}${box(cs,-w*.68,cw,w*1.36,"#e6eaed")}</g>`;
  const e=(on("from")?fit(h.a):"")+(on("to")?fit(h.b):"");
  return o.parts?{hose:g,ends:e}:g+e; };


/* Volumetric pipet with a pipet bulb */
EQ.pipet=function(o={}){
  const sw=SW(o), ve=VE(o), G=glassDefs(), H=o.h||240, P=sw+3, tw=7, cx=P+16, bulbR=13, bulbY=H*.55, mark=H*.26, bulb=o.bulb!==false;
  const top=P+(bulb?44:4), tip=H-P;
  const d=`M${cx-tw/2} ${top}V${bulbY-bulbR*1.6}C${cx-tw/2} ${bulbY-bulbR} ${cx-bulbR} ${bulbY-bulbR} ${cx-bulbR} ${bulbY}C${cx-bulbR} ${bulbY+bulbR} ${cx-tw/2} ${bulbY+bulbR} ${cx-tw/2} ${bulbY+bulbR*1.6}V${tip-18}L${cx-1} ${tip}H${cx+1}L${cx+tw/2} ${tip-18}V${bulbY+bulbR*1.6}C${cx+tw/2} ${bulbY+bulbR} ${cx+bulbR} ${bulbY+bulbR} ${cx+bulbR} ${bulbY}C${cx+bulbR} ${bulbY-bulbR} ${cx+tw/2} ${bulbY-bulbR} ${cx+tw/2} ${bulbY-bulbR*1.6}V${top}`;
  const id=uid("pb");
  let g=G.defs+`<defs><radialGradient id="${id}" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#ff9a5c"/><stop offset=".5" stop-color="${S.rubber}"/><stop offset="1" stop-color="#b8420a"/></radialGradient></defs>`+`<path d="${d}Z" fill="${G.glass}"${ve}/>`;
  if(o.fill!==0) g+=liquid(d,cx-tw/2,cx+tw/2,mark+P,1.2,H,2*cx,G,ve,o.liquid?{fill:o.liquid}:{});
  g+=`<line x1="${cx-tw/2}" y1="${mark+P}" x2="${cx+tw/2}" y2="${mark+P}" stroke="${S.ink}" stroke-width="1.6"/>`;
  g+=`<path d="M${r1(cx-bulbR*.5)} ${r1(bulbY-bulbR*.62)}Q${r1(cx-bulbR*.84)} ${bulbY} ${r1(cx-bulbR*.5)} ${r1(bulbY+bulbR*.62)}M${r1(cx-1.6)} ${r1(mark+P+8)}V${r1(bulbY-bulbR*1.7)}M${r1(cx-1.6)} ${r1(bulbY+bulbR*1.8)}V${tip-22}" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" opacity=".9"/>`;
  g+=`<path d="${d}" fill="none" ${st(sw,ve)}/>`;
  if(bulb) g+=`<path d="M${cx-tw/2-1} ${top+2}V${top-8}C${cx-tw/2-1} ${top-14} ${cx-15} ${top-16} ${cx-15} ${top-28}A15 15 0 1 1 ${cx+15} ${top-28}C${cx+15} ${top-16} ${cx+tw/2+1} ${top-14} ${cx+tw/2+1} ${top-8}V${top+2}Z" fill="url(#${id})" ${st(sw,ve)}/><path d="M${r1(cx-9.4)} ${top-26}Q${r1(cx-10.6)} ${top-36} ${r1(cx-3)} ${r1(top-39)}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/><path d="M${r1(cx+9.6)} ${top-24}Q${r1(cx+7)} ${top-18} ${r1(cx+3.6)} ${top-14}" fill="none" stroke="#8a2f05" stroke-width="1.4" stroke-linecap="round" opacity=".55"/><rect x="${r1(cx-tw/2-2.6)}" y="${top-4}" width="${tw+5.2}" height="6.6" rx="2.6" fill="url(#${id})" ${st(sw*.8,ve)}/>`;
  if(o.max) g+=num(cx,bulbY,o.max,{a:"middle"});
  return {g,w:2*cx,h:H};
};

/* Gas syringe (horizontal, graduated). o.max (100 mL), o.value */
EQ.gasSyringe=function(o={}){
  const L=lvl(o), sw=SW(o), ve=VE(o), G=glassDefs(), max=o.max||100, val=o.value==null?40:o.value, W=o.w||380, P=sw+3, th=36, cy=P+th*.86, y0=cy-th/2, H=2*cy;
  const xL=P+22, xR=W-P-Math.max(44,W*.2), x0s=xL+th*.3+5, x1s=xR-24, xAt=v=>x0s+(x1s-x0s)*(v/max), pl=xAt(val);
  const scale=L==="icon"?"":ticks({from:0,to:max,step:L==="read"?max/50:max/10,major:max/5,mid:max/10,pos:xAt,lens:[10,7,4.6],draw:(x,len,maj,md)=>vline(x,cy+8-len/2,len,maj,md,ve,1).replace(S.ink,GLINE),labelEvery:max/5,label:(v,x)=>L!=="read"?"":num(x,cy-5,v,{a:"middle",near:x-pl>-12&&"#f1f7fa"})});
  /* the standing syringe, turned a quarter turn: its top is now on the right */
  const g=G.defs+`<g transform="translate(0 ${r1(cy)}) rotate(90)">${syrParts({x0:-th/2,x1:th/2,a:-xR,b:-xL,pl:-pl,y0:-(W-P),tip:-P,sw,ve,G,scale:`<g transform="rotate(-90) translate(0 ${r1(-cy)})">${scale}</g>`})}</g>`+(L==="read"?tx(xR+9,y0-3,"mL",{fs:NFS,a:"start",c:S.ink2}):"");
  return {g,w:W,h:H,read:{x:pl,y:cy},near:{x:xAt((Math.min(max*.8,Math.floor(val/(max/5)+1e-6)*max/5))+max/10),y:cy}};
};

/* pH meter: handheld meter with probe on a cable */
EQ.pHMeter=function(o={}){
  const sw=SW(o), ve=VE(o), G=glassDefs(), P=sw+3, W=150, bw=70, bh=104, val=o.value==null?"7.00":o.value, id=uid("ph");
  let g=G.defs+`<defs>${vgrad(id,"#ffd43b","#f59f00")}</defs>`;
  g+=`<path d="M${P+bw/2} ${P+bh}C${P+bw/2} ${P+bh+40} ${W-P-18} ${P+bh+30} ${W-P-18} ${P+40}" fill="none" stroke="${S.ink}" stroke-width="3.4"/>`;
  g+=`<rect x="${W-P-24}" y="${P+10}" width="12" height="${bh+60}" rx="6" fill="${G.glass}" ${st(sw,ve)}/><circle cx="${W-P-18}" cy="${P+bh+70}" r="8" fill="${G.glass}" ${st(sw,ve)}/><rect x="${W-P-26}" y="${P+4}" width="16" height="16" rx="3" fill="#343a40" ${st(sw*.8,ve)}/>`;
  g+=caseBox(P,P,bw,bh,13,`url(#${id})`,sw,ve)+`<rect x="${P+10}" y="${P+12}" width="${bw-20}" height="34" rx="4" fill="${S.lcd}" ${st(1.3,ve)}/>`;
  g+=`<text x="${P+bw/2}" y="${P+35}" font-family="'JetBrains Mono',ui-monospace,monospace" font-weight="700" font-size="16" fill="${S.lcdInk}" text-anchor="middle">${val}</text>`+tx(P+bw/2,P+60,"pH",{fs:12,w:800})+[0,1,2].map(i=>`<path d="M${P+bw/2-8} ${P+bh-13+i*2.6}h16" stroke="${S.ink}" stroke-width="1" opacity=".45"/>`).join("");
  g+=`<circle cx="${P+bw*.32}" cy="${P+77}" r="7" fill="#fff" ${st(1.3,ve)}/><circle cx="${P+bw*.68}" cy="${P+77}" r="7" fill="#74c0fc" ${st(1.3,ve)}/>`;
  g+=`<path d="M${W-P-23} ${P+9}h10M${W-P-23} ${P+13}h10" stroke="#fff" stroke-width="1" opacity=".4"/><path d="M${W-P-18} ${P+24}V${P+bh+58}" stroke="${S.metalDark}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/><path d="M${W-P-21.4} ${P+26}V${P+bh+40}" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".9"/>`;
  return {g,w:W,h:P+bh+82+P};
};

/* Ice cube: tilted, translucent, with a glint */
EQ.iceCube=function(o={}){
  const s=o.s||26, sw=o.sw||1.6, P=sw+3, c=P+s*.62, rot=o.rot==null?-12:o.rot;
  /* the front of the cube, with a pale top and a slightly darker right side behind it */
  const a=c-s/2, z=c+s/2, d=s*.17, r=s*.13, id=uid("ic"), L=`fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"`;
  const g=`<defs>${vgrad(id,"#f4fbff","#c5e4fb")}</defs><g transform="rotate(${rot} ${c} ${c})"><path d="M${r1(a+r*.25)} ${r1(a+d+r*.35)}L${r1(a+d*.8)} ${r1(a+r*.3)}Q${r1(a+d)} ${r1(a)} ${r1(a+d+r*.7)} ${r1(a)}H${r1(z-r)}Q${r1(z)} ${r1(a)} ${r1(z)} ${r1(a+r)}V${r1(z-d-r*.7)}Q${r1(z)} ${r1(z-d)} ${r1(z-r*.3)} ${r1(z-d*.8)}L${r1(z-d-r*.35)} ${r1(z-r*.25)}Z" fill="#e6f5ff" stroke="#4dabf7" stroke-width="${sw}" stroke-linejoin="round"/><path d="M${r1(z-d)} ${r1(a+d+r*.5)}L${r1(z-sw*.6)} ${r1(a+r)}V${r1(z-d-r)}L${r1(z-d)} ${r1(z-r)}Z" fill="#a9d5f7"/><rect x="${r1(a)}" y="${r1(a+d)}" width="${r1(s-d)}" height="${r1(s-d)}" rx="${r1(r)}" fill="url(#${id})" stroke="#4dabf7" stroke-width="${sw}"/><path d="M${r1(z-d-r*.3)} ${r1(a+d+r*.3)}L${r1(z-r*.4)} ${r1(a+r*.4)}" stroke="#4dabf7" stroke-width="${r1(sw*.8)}" stroke-linecap="round"/><path d="M${r1(a+s*.14)} ${r1(a+d+s*.36)}V${r1(a+d+s*.14)}H${r1(a+s*.34)}" ${L} stroke-width="${r1(Math.max(1.8,s*.085))}"/><path d="M${r1(a+s*.52)} ${r1(z-s*.13)}h${r1(s*.14)}" stroke="#8cc8f5" stroke-width="${r1(Math.max(1.2,s*.05))}" stroke-linecap="round"/></g>`;
  return {g,w:2*c,h:2*c};
};

/* Water bath on a hot plate, or an ice bath; a test tube stands in it. o.kind "water"|"ice" */
EQ.bath=function(o={}){
  const ice=o.kind==="ice", big=EQ.beaker({level:"scene",w:170,fill:ice?.62:.58}), tt=EQ.testTube({level:"scene",h:150,fill:.35,liquid:o.liquid}), th=EQ.thermometer({level:"scene",h:200,value:ice?2:60,min:-10,max:110});
  const hp=ice?null:EQ.hotplate({level:"scene",w:200}), W=220, bx=(W-big.w)/2, by=60, hpY=hp?by+big.h-hp.top:0, H=hp?hpY+hp.h+4:by+big.h+4;
  let g="";
  if(hp) g+=EQ.at(hp,(W-hp.w)/2,hpY);
  g+=EQ.at(tt,bx+big.w*.52,by-34);
  g+=EQ.at(th,bx+big.w*.18,by-60);
  g+=EQ.at(big,bx,by);
  if(ice){ const cubes=[[.14,.33,-14],[.36,.35,10],[.72,.34,-6],[.24,.62,18],[.66,.7,-20]]; cubes.forEach(([fx,fy,r],i)=>{ const c=EQ.iceCube({s:24-i%2*3,rot:r}); g+=EQ.at(c,bx+big.w*fx-c.w/2,by+big.h*fy-c.h/2); }); }
  return {g,w:W,h:H};
};

/* Rubber stopper (o.holes 0, 1 or 2) */
EQ.stopper=function(o={}){
  const sw=SW(o), ve=VE(o), W=o.w||56, P=sw+2, h=W*.62, H=h+2*P, top=W, bot=W*.72, cx=W/2+P, id=uid("rs");
  let g=`<defs>${grad(id,"#c92a2a","#e8590c","#a51d1d")}</defs><path d="M${cx-top/2} ${P}H${cx+top/2}L${cx+bot/2} ${P+h}H${cx-bot/2}Z" fill="url(#${id})" ${st(sw,ve)}/>`;
  const holes=o.holes||0; for(let i=0;i<holes;i++){ const x=cx+(holes===2?(i?1:-1)*W*.18:0); g+=`<rect x="${x-3}" y="${P+3}" width="6" height="${h-6}" rx="3" fill="#5c1a1a" opacity=".55"/>`; }
  return {g,w:W+2*P,h:H};
};

/* Safety goggles */
EQ.goggles=function(o={}){
  const sw=SW(o), ve=VE(o), W=o.w||140, k=W/140, P=sw+3, H=60*k+2*P, G=glassDefs();
  let g=G.defs+`<path d="M${P} ${P+28*k}h${W-2*P}" stroke="${S.ink}" stroke-width="${9*k+2*sw}" stroke-linecap="round"/><path d="M${P} ${P+28*k}h${W-2*P}" stroke="#4c6ef5" stroke-width="${9*k}" stroke-linecap="round"/>`;
  g+=`<path d="M${P+16*k} ${P+12*k}Q${W/2} ${P+2*k} ${W-P-16*k} ${P+12*k}Q${W-P-6*k} ${P+30*k} ${W-P-16*k} ${P+50*k}Q${W/2+12*k} ${P+58*k} ${W/2} ${P+44*k}Q${W/2-12*k} ${P+58*k} ${P+16*k} ${P+50*k}Q${P+6*k} ${P+30*k} ${P+16*k} ${P+12*k}Z" fill="#e7f5ff" ${st(sw,ve)}/>`;
  g+=`<path d="M${P+26*k} ${P+18*k}Q${W/2} ${P+10*k} ${W-P-26*k} ${P+18*k}" fill="none" stroke="#a5d8ff" stroke-width="${3*k}" stroke-linecap="round"/>`;
  g+=glare(`M${P+26*k} ${P+26*k}L${P+40*k} ${P+42*k}`,3*k,ve);
  return {g,w:W,h:H};
};


/* Battery (D cell, lying down): one body; the copper + end is part of the same outline */
EQ.battery=function(o={}){
  const sw=SW(o), ve=VE(o), W=o.w||96, k=W/96, P=sw+2, h=34*k, nubW=5*k, bw=W-2*P-nubW+1, H=h+2*P, r=7*k, cw=bw*.3, id=uid("bt");
  const body=`M${P+r} ${P}H${P+bw-r}Q${P+bw} ${P} ${P+bw} ${P+r}V${P+h-r}Q${P+bw} ${P+h} ${P+bw-r} ${P+h}H${P+r}Q${P} ${P+h} ${P} ${P+h-r}V${P+r}Q${P} ${P} ${P+r} ${P}Z`;
  let g=`<defs>${vgrad(id,"#5c636a","#212529")}${vgrad(id+"c","#f0b34e","#b86e12")}<clipPath id="${id}k"><path d="${body}"/></clipPath></defs>`;
  g+=`<rect x="${P+bw-2}" y="${P+h*.32}" width="${nubW+2}" height="${h*.36}" rx="${1.6*k}" fill="${S.metalL}" ${st(sw*.8,ve)}/>`;
  g+=`<path d="${body}" fill="url(#${id})"/><rect x="${P+bw-cw}" y="${P-2}" width="${cw+2}" height="${h+4}" fill="url(#${id}c)" clip-path="url(#${id}k)"/>`;
  g+=`<line x1="${P+bw-cw}" y1="${P}" x2="${P+bw-cw}" y2="${P+h}" stroke="${S.ink}" stroke-width="${sw*.8}"/>`;
  g+=`<path d="M${P+8*k} ${P+6*k}H${P+bw-cw-6*k}" stroke="#fff" stroke-width="${2.4*k}" stroke-linecap="round" opacity=".3"/>`;
  g+=`<path d="${body}" fill="none" ${st(sw,ve)}/>`;
  const px=P+bw-cw/2, py=P+h/2, pl=h*.18; g+=`<path d="M${px-pl} ${py}H${px+pl}M${px} ${py-pl}V${py+pl}" stroke="#fff" stroke-width="${3*k}" stroke-linecap="round"/>`;
  g+=`<path d="M${P+10*k-pl*.8} ${py}H${P+10*k+pl*.8}" stroke="#fff" stroke-width="${3*k}" stroke-linecap="round"/>`;
  return {g,w:W,h:H,neg:{x:P,y:py},pos:{x:W-P,y:py}};
};

/* Light bulb: round glass, short neck, screw base. o.on lights it */
EQ.bulb=function(o={}){
  const sw=SW(o), ve=VE(o), R=o.r||22, P=sw+2+(o.on?12:0), cx=P+R, cy=P+R, baseW=R*.86, neckY=cy+R*.92, baseTop=neckY+R*.16, baseB=baseTop+R*.72, H=baseB+R*.25+P, id=uid("lb");
  let g=`<defs>${rgrad(id,"#fffbe0","#ffd43b")}${rgrad(id+"o","#ffffff","#cfe0ea")}${grad(id+"m","#868e96","#f8f9fa","#6c757d")}</defs>`;
  if(o.on){ g+=`<circle cx="${cx}" cy="${cy}" r="${R+10}" fill="#fff3bf" opacity=".85"/>`; for(let i=0;i<8;i++){ const a=i*Math.PI/4-Math.PI/2; if(Math.sin(a)>.6) continue; g+=`<line x1="${r1(cx+Math.cos(a)*(R+4))}" y1="${r1(cy+Math.sin(a)*(R+4))}" x2="${r1(cx+Math.cos(a)*(R+11))}" y2="${r1(cy+Math.sin(a)*(R+11))}" stroke="#f59f00" stroke-width="2.4" stroke-linecap="round"/>`; } }
  const a=Math.asin((baseW/2)/R), ny=cy+R*Math.cos(a);
  const shape=`M${cx-baseW/2} ${baseTop}V${ny}A${R} ${R} 0 1 1 ${cx+baseW/2} ${ny}V${baseTop}`;
  g+=`<path d="${shape}Z" fill="${o.on?`url(#${id})`:`url(#${id}o)`}"${ve}/>`;
  g+=`<path d="M${cx-R*.2} ${baseTop}V${cy+R*.15}M${cx+R*.2} ${baseTop}V${cy+R*.15}" stroke="${S.ink2}" stroke-width="1.2"/><path d="M${cx-R*.2} ${cy+R*.15}q${R*.1} -${R*.25} ${R*.2} 0t${R*.2} 0" fill="none" stroke="${o.on?"#e8590c":S.ink}" stroke-width="1.8" stroke-linecap="round"/>`;
  g+=glare(`M${cx-R*.22} ${cy-R*.66}A${R*.7} ${R*.7} 0 0 0 ${cx-R*.66} ${cy+R*.14}`,Math.max(2.4,R*.13),ve);
  g+=`<path d="${shape}" fill="none" ${st(sw,ve)}/>`;
  for(let i=0;i<3;i++) g+=`<rect x="${cx-baseW/2-1}" y="${baseTop+i*R*.24}" width="${baseW+2}" height="${R*.24}" rx="${R*.08}" fill="url(#${id}m)" ${st(sw*.75,ve)}/>`;
  g+=`<path d="M${cx-baseW*.3} ${baseB}L${cx-baseW*.15} ${baseB+R*.22}H${cx+baseW*.15}L${cx+baseW*.3} ${baseB}Z" fill="#343a40" ${st(sw*.6,ve)}/>`;
  return {g,w:2*P+2*R,h:H,base:{x:cx,y:baseB+R*.22}};
};

/* Electrode bar */
const bar=(x,y,w,h,metal)=>{ const c={Zn:["#e6edf3","#96a8b8"],Cu:["#ff9f63","#d4501c"],Ag:["#ffffff","#b4c3ce"],Au:["#ffe680","#dda200"],Pb:["#98a4b0","#545f6a"],C:["#868e96","#495057"],Fe:["#b4bcc3","#626b74"],Mg:["#f6f8f9","#b3bcc4"],Ni:["#f7f0d8","#b5a87f"]}[metal]||["#eff3f6","#a7b3bd"], id=uid("el");
  return `<defs>${grad(id,c[1],c[0],c[1])}</defs><rect x="${r1(x-w/2)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="2" fill="url(#${id})" ${st(1.8,"")}/>`; };
EQ.bar=bar;



/* Mercury barometer: a long narrow tube that stands in a dish of mercury, with the lines and numbers printed on the glass like the graduated cylinder.
   The mercury is one color everywhere, and the tube is open at the bottom, so the column and the dish are clearly one liquid */
EQ.barometer=function(o={}){
  const L=lvl(o), sw=SW(o), ve=VE(o), G=glassDefs(), rd=L==="read", mm=o.mm||760, P=sw+3, tw=L==="icon"?11:rd?29.5:14, k=L==="icon"?.1:rd?.47:.24, dishW=tw*4, dx0=P+(rd?4:0), dx1=dx0+dishW, cx=(dx0+dx1)/2, x0=cx-tw/2, x1=cx+tw/2, top=P+3, HGd="#78838c";
  const surf=top+r1(800*k+tw*.5+(rd?26:10)), colTop=surf-mm*k, q=L==="icon"?.55:rd?1:.8, dishY=surf-12*q, yb=surf+28*q, open=surf+14*q, H=yb+P, id=uid("bm"), dish=`M${dx0} ${r1(dishY)}V${r1(yb-9*q)}Q${dx0} ${r1(yb)} ${dx0+9} ${r1(yb)}H${dx1-9}Q${dx1} ${r1(yb)} ${dx1} ${r1(yb-9*q)}V${r1(dishY)}`;
  const tube=`M${x0} ${r1(surf+3*q)}V${top+tw/2}a${tw/2} ${tw/2} 0 0 1 ${tw} 0V${r1(surf+3*q)}`, men=`M${x0} ${r1(colTop+1.5)}Q${cx} ${r1(colTop-3)} ${x1} ${r1(colTop+1.5)}`;
  let g=G.defs+`<defs>${grad(id+"m","#8f9aa3","#c3cbd1","#7f8a93")}${grad(id+"s","#b4bec6","#eef1f4","#aab4bc")}${grad(id+"c","#97a2ab","#c9d1d7","#8e99a2")}<clipPath id="${id}"><path d="${dish}Z"/></clipPath></defs><path d="${dish}Z" fill="${G.glass}"/><g clip-path="url(#${id})"><rect x="${dx0}" y="${r1(surf)}" width="${dishW}" height="${r1(yb-surf)}" fill="url(#${id}m)"/><ellipse cx="${cx}" cy="${r1(surf)}" rx="${dishW/2}" ry="${r1(4*q)}" fill="url(#${id}s)" stroke="${HGd}" stroke-width="1.2"/><path d="M${r1(dx0+dishW*.09)} ${r1(surf+9*q)}V${r1(yb-8*q)}" stroke="#fff" stroke-width="${r1(3*q)}" stroke-linecap="round" opacity=".55"/></g>`;
  g+=`<path d="${tube}Z" fill="${G.glass}"${ve}/><path d="${men}V${r1(surf+2*q)}Q${cx} ${r1(surf+4*q)} ${x0} ${r1(surf+2*q)}Z" fill="url(#${id}c)"/><path d="${men}" fill="none" stroke="${HGd}" stroke-width="1.4"/>`;
  const gx=r1(x0+Math.max(2.8,tw*.13)); g+=`<path d="M${gx} ${top+tw*.5}V${r1(colTop-6)}M${gx} ${r1(colTop+7)}V${r1(dishY-4)}" stroke="#fff" stroke-width="${r1(Math.max(1.6,tw*.08))}" stroke-linecap="round" opacity=".75"/>`;
  if(L!=="icon"){ const len=rd?6:5; for(let v=100;v<=800;v+=rd?20:50){ const y=surf-v*k, maj=v%100===0, n=maj?len:len*.6, c=rd?x0+4+len/2:cx; g+=hline(c-n/2,y,n,maj,false,ve,1,y<colTop?GLINE:"#4a545c"); if(maj&&rd) g+=num(c+len/2+1.3,y,v,{fs:7.6}); } }
  g+=`<path d="M${x0} ${r1(surf+3*q)}V${r1(open+3*q)}M${x1} ${r1(surf+3*q)}V${r1(open+3*q)}" stroke="${S.ink}" stroke-width="${r1(sw*.7)}" stroke-linecap="round" opacity=".4"/><path d="${tube}" fill="none" ${st(sw*(rd?.9:.8),ve)}/><path d="${dish}" fill="none" ${st(sw,ve)}/>`;
  if(rd&&!o.close) g+=tx(x0-7,colTop-14,"vacuum",{fs:NFS,a:"end",c:S.ink2})+tx(x1+6,surf-800*k+3.6,"mm",{fs:NFS,a:"start",c:S.ink2});
  return {g,w:dx1+(rd?4:0)+P,h:H,colTop,read:{x:cx,y:colTop}};
};

/* a close-up: a window that shows the part of the drawing around its reading, enlarged. name = the drawing, o = its options, z = how many times larger */
EQ.closeUp=(name,o={},z=name==="gasSyringe"?2.05:2.3,w=150,h=180)=>{ const it=EQ[name]({...o,level:"read",close:true,sw:o.sw||1.5}), id=uid("cu"), c=o.at||it.near||it.read||{x:it.w/2,y:it.h/2}; /* near = the middle of the space between the two numbers around the reading, so both numbers show */
  return {g:`<defs><clipPath id="${id}"><rect x="3" y="3" width="${w-6}" height="${h-6}" rx="14"/></clipPath></defs><rect x="3" y="3" width="${w-6}" height="${h-6}" rx="14" fill="#fff"/><g clip-path="url(#${id})"><g transform="translate(${r1(w/2-c.x*z)} ${r1(h/2-c.y*z)}) scale(${z})">${it.g}</g></g><rect x="3" y="3" width="${w-6}" height="${h-6}" rx="14" fill="none" stroke="${S.ink2}" stroke-width="2"/>`,w,h}; };

/* Meter box with a little depth (voltmeter, power supply) */
function meterBox(x,y,w,h,label,read,col="#ffd43b"){
  let s=box(x,y,w,h,22,DARK,"#5c636a",2,"",7)+facePlate(x,y,w,h,7,col,"",3.6);
  s+=`<rect x="${x+8}" y="${y+7}" width="${w-16}" height="${h-23}" rx="4" fill="${S.lcd}" ${st(1.3,"")}/>`;
  s+=`<text x="${x+w/2}" y="${y+7+(h-23)*.72}" font-family="'JetBrains Mono',ui-monospace,monospace" font-weight="700" font-size="${Math.min(15,(h-23)*.62)}" fill="${S.lcdInk}" text-anchor="middle">${read}</text>`+tx(x+w/2,y+h-7,label,{fs:8});
  return s; }

function T7arrow(x1,y1,x2,y2,c){ const a=Math.atan2(y2-y1,x2-x1), h=8; return `<line x1="${x1}" y1="${y1}" x2="${r1(x2-Math.cos(a)*h*.6)}" y2="${r1(y2-Math.sin(a)*h*.6)}" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/><path d="M${x2} ${y2}L${r1(x2-Math.cos(a)*h-Math.sin(a)*h*.5)} ${r1(y2-Math.sin(a)*h+Math.cos(a)*h*.5)}L${r1(x2-Math.cos(a)*h+Math.sin(a)*h*.5)} ${r1(y2-Math.sin(a)*h-Math.cos(a)*h*.5)}Z" fill="${c}"/>`; }


/* pH color chart */
EQ.pHChart=function(o={}){
  const cols=["#e03131","#f03e3e","#fd7e14","#ff922b","#fab005","#fcc419","#94d82d","#51cf66","#20c997","#22b8cf","#339af0","#4c6ef5","#7048e8","#862e9c"], c=22, P=3, W=cols.length*c+2*P, H=c+28+2*P;
  let g=`<rect x="${P}" y="${P}" width="${W-2*P}" height="${H-2*P}" rx="6" fill="#fff" ${st(1.8,"")}/>`;
  cols.forEach((col,i)=>{ g+=`<rect x="${P+4+i*(c-.6)}" y="${P+6}" width="${c-4}" height="${c-4}" rx="3" fill="${col}" stroke="${S.ink}" stroke-width="1"/>`+tx(P+4+i*(c-.6)+(c-4)/2,P+c+14,i+1,{fs:9}); });
  return {g,w:W+8,h:H};
};


/* Magnifying glass: beveled gray ring, shaded wooden handle */
EQ.magnifier=function(o={}){
  const sw=SW(o), ve=VE(o), R=o.r||34, P=sw+3, cx=P+R, cy=P+R, L=R*1.55, W=cx+R*.7+L*.72+P, id=uid("mg");
  const h0=[cx+R*.72,cy+R*.72], h1=[h0[0]+L*.7,h0[1]+L*.7], hw=R*.36;
  let g=`<defs>${grad(id,"#5c2d00","#a0581d","#5c2d00")}<linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#adb5bd"/><stop offset="1" stop-color="#343a40"/></linearGradient></defs>`;
  g+=`<g transform="rotate(45 ${h0[0]} ${h0[1]})"><rect x="${h0[0]}" y="${h0[1]-hw/2}" width="${L}" height="${hw}" rx="${hw/2}" fill="url(#${id})" ${st(sw,ve)}/><rect x="${h0[0]-2}" y="${h0[1]-hw*.62}" width="${hw*.8}" height="${hw*1.24}" rx="3" fill="#868e96" ${st(sw*.9,ve)}/><line x1="${h0[0]+hw*1.1}" y1="${h0[1]-hw*.22}" x2="${h0[0]+L-hw*.5}" y2="${h0[1]-hw*.22}" stroke="#fff" stroke-width="${hw*.18}" stroke-linecap="round" opacity=".35"/></g>`;
  g+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${id}r)" ${st(sw,ve)}/><circle cx="${cx}" cy="${cy}" r="${R*.82}" fill="#e7f5ff" ${st(1.4,ve)}/><circle cx="${cx}" cy="${cy}" r="${R*.91}" fill="none" stroke="#fff" stroke-width="1.2" opacity=".4"/>`;
  g+=glare(`M${cx-R*.1} ${cy-R*.52}A${R*.55} ${R*.55} 0 0 0 ${cx-R*.52} ${cy+R*.1}`,R*.1,ve);
  return {g,w:W,h:W};
};

/* ================= BATCH 2 (Dec 12): everyday objects ================= */

/* flame (teardrop, yellow outside, orange core) */
const flame=(cx,by,h,o={})=>{ const w=h*.42; return `<path d="M${cx} ${by-h}C${cx+w*.9} ${by-h*.45} ${cx+w} ${by-h*.1} ${cx} ${by}C${cx-w} ${by-h*.1} ${cx-w*.9} ${by-h*.45} ${cx} ${by-h}Z" fill="${o.out||"#ffd43b"}" stroke="#f08c00" stroke-width="1.6"/><path d="M${cx} ${by-h*.55}C${cx+w*.4} ${by-h*.3} ${cx+w*.45} ${by-h*.08} ${cx} ${by-1}C${cx-w*.45} ${by-h*.08} ${cx-w*.4} ${by-h*.3} ${cx} ${by-h*.55}Z" fill="${o.core||"#ff922b"}"/>`; };
EQ.flame=flame;

/* Candle (o.lit) */
EQ.candle=function(o={}){
  const sw=SW(o), W=o.w||44, P=sw+3, fh=o.lit===false?0:W*.85, top=P+fh+8, H=top+W*1.9+P, cx=W/2, id=uid("cd"), ve="";
  let g=`<defs>${grad(id,"#f1e3c6","#fffaf0","#e8d5ae")}</defs>`;
  if(fh) g+=`<circle cx="${cx}" cy="${top-fh*.45}" r="${fh*.55}" fill="#fff3bf" opacity=".7"/>`+flame(cx,top-2,fh);
  g+=`<line x1="${cx}" y1="${top-5}" x2="${cx}" y2="${top+4}" stroke="${S.ink}" stroke-width="2" stroke-linecap="round"/>`;
  g+=`<path d="M${P} ${top+4}Q${cx} ${top-2} ${W-P} ${top+4}V${H-P-4}Q${W-P} ${H-P} ${W-P-4} ${H-P}H${P+4}Q${P} ${H-P} ${P} ${H-P-4}Z" fill="url(#${id})" ${st(sw,ve)}/>`;
  g+=`<path d="M${P+W*.28} ${top+5}q2 10 0 18" fill="none" stroke="#e8d5ae" stroke-width="3" stroke-linecap="round"/>`;
  return {g,w:W,h:H};
};

/* Match (o.lit) */
EQ.matchstick=function(o={}){
  const sw=SW(o), H=o.h||90, P=sw+3, fh=o.lit===false?0:H*.38, W=24, cx=W/2, head=P+fh+6;
  let g=fh?flame(cx,head+3,fh):"";
  /* a square wooden stick with a side in shade. A lit match is charred near the head */
  const sy=head+6, sb=H-P, wd=`M${cx-3.4} ${sy}H${cx+3.4}V${r1(sb-1.4)}L${cx+1.2} ${r1(sb)}H${cx-3.4}Z`;
  g+=`<path d="${wd}" fill="#edcb94" ${st(sw*.8,"")}/><path d="M${cx+1.2} ${sy}H${cx+3}V${r1(sb-1.8)}L${cx+1.2} ${r1(sb-.6)}Z" fill="#c4975c"/><path d="M${cx-1.4} ${sy+16}V${r1(sb-12)}M${cx-.4} ${r1(sb-9)}V${r1(sb-3)}" stroke="#a97b42" stroke-width=".8" stroke-linecap="round" opacity=".8"/>`;
  if(fh) g+=`<path d="M${cx-3} ${sy+4}H${cx+3}V${sy+11}L${cx+1.6} ${sy+9}L${cx} ${sy+13}L${cx-1.6} ${sy+9.6}L${cx-3} ${sy+12}Z" fill="#4a3526"/>`;
  g+=`<ellipse cx="${cx}" cy="${sy}" rx="5.5" ry="7" fill="${o.lit===false?"#d42f2f":"#3b332e"}" ${st(sw*.8,"")}/><path d="M${cx-2.6} ${sy+1}Q${cx-2.8} ${sy-3} ${cx-.6} ${sy-4.4}" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity="${o.lit===false?.8:.45}"/>`;
  if(fh) g+=`<path d="M${cx} ${r1(sy-fh*.5)}C${r1(cx+fh*.09)} ${r1(sy-fh*.36)} ${r1(cx+fh*.08)} ${r1(sy-fh*.26)} ${cx} ${r1(sy-7.4)}C${r1(cx-fh*.08)} ${r1(sy-fh*.26)} ${r1(cx-fh*.09)} ${r1(sy-fh*.36)} ${cx} ${r1(sy-fh*.5)}Z" fill="#fff3bf"/>`;
  return {g,w:W,h:H};
};

/* Iron nail (o.rust 0-1) */
EQ.nail=function(o={}){
  const sw=SW(o), W=o.w||130, P=sw+3, h=10, cy=P+12, id=uid("nl"), rust=o.rust||0;
  let g=`<defs>${vgrad(id,"#dee2e6","#868e96")}</defs>`;
  g+=`<path d="M${P+10} ${cy-h/2}H${W-P-18}L${W-P} ${cy}L${W-P-18} ${cy+h/2}H${P+10}Z" fill="url(#${id})" ${st(sw,"")}/>`;
  g+=`<rect x="${P}" y="${cy-11}" width="10" height="22" rx="3" fill="url(#${id})" ${st(sw,"")}/>`;
  for(let i=0;i<4;i++) g+=`<line x1="${P+16+i*5}" y1="${cy-h/2+1}" x2="${P+19+i*5}" y2="${cy+h/2-1}" stroke="${S.ink2}" stroke-width="1"/>`;
  if(rust) for(let i=0;i<Math.round(rust*9);i++){ const x=P+30+((i*37)%(W-60)), y=cy-3+((i*13)%6); g+=`<ellipse cx="${x}" cy="${y}" rx="${4+i%3}" ry="${2.5+i%2}" fill="#b5541c" opacity=".85"/>`; }
  g+=`<path d="M${P+14} ${cy-2.5}H${W-P-24}" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>`;
  return {g,w:W,h:cy+12+P};
};

/* Aluminum foil (crinkled sheet) */
EQ.foil=function(o={}){
  const sw=SW(o), W=o.w||110, P=sw+3, H=W*.7, id=uid("fo");
  const pts=[[0,.08],[.3,0],[.62,.05],[1,0],[.97,.42],[1,.92],[.6,1],[.28,.95],[0,1],[.04,.5]].map(([x,y])=>[P+x*(W-2*P),P+y*(H-2*P)]);
  let g=`<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8f9fa"/><stop offset=".5" stop-color="#ced4da"/><stop offset="1" stop-color="#f1f3f5"/></linearGradient></defs><path d="${poly(pts)}" fill="url(#${id})" ${st(sw,"")}/>`;
  [[.3,0,.4,.5],[.62,.05,.5,.55],[.4,.5,.6,1],[.5,.55,1,.42],[.04,.5,.4,.5]].forEach(([a,b,c,d])=>{ g+=`<line x1="${P+a*(W-2*P)}" y1="${P+b*(H-2*P)}" x2="${P+c*(W-2*P)}" y2="${P+d*(H-2*P)}" stroke="#adb5bd" stroke-width="1.2"/>`; });
  g+=`<path d="M${P+W*.12} ${P+H*.2}L${P+W*.25} ${P+H*.12}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
  return {g,w:W,h:H};
};

/* Soda can */
EQ.sodaCan=function(o={}){
  const sw=SW(o), W=o.w||58, P=sw+3, H=W*1.85, c=o.c||"#e03131", rx=(W-2*P)/2, cx=W/2, id=uid("sc"), top=P+6, yb=H-P-4;
  let g=`<defs>${grad(id,shade(c,.7),shade(c,1.25),shade(c,.65))}${grad(id+"m","#868e96","#f1f3f5","#868e96")}</defs>`;
  g+=`<path d="M${P+4} ${top}H${W-P-4}L${W-P} ${top+8}V${yb-8}L${W-P-4} ${yb}H${P+4}L${P} ${yb-8}V${top+8}Z" fill="url(#${id})" ${st(sw,"")}/>`;
  g+=`<path d="M${P+4} ${top}H${W-P-4}L${W-P} ${top+8}H${P}Z" fill="url(#${id}m)" ${st(sw,"")}/><path d="M${P} ${yb-8}H${W-P}L${W-P-4} ${yb}H${P+4}Z" fill="url(#${id}m)" ${st(sw,"")}/>`;
  g+=`<path d="M${P} ${top+H*.44}q${rx*.5} -${H*.08} ${rx} 0t${rx} 0" fill="none" stroke="#fff" stroke-width="5" opacity=".85"/>`;
  g+=`<line x1="${P+W*.2}" y1="${top+14}" x2="${P+W*.2}" y2="${yb-14}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/>`;
  return {g,w:W,h:H};
};

/* Hot pack / cold pack (pouch). o.kind "hot"|"cold" */
EQ.pack=function(o={}){ /* an instant pack: a soft white bag with a sealed edge at the top and the bottom, a big flame or snowflake, and a colored band with its name. o.kind = "hot" or "cold" */
  const sw=SW(o), W=o.w||110, k=W/110, H=k*106, hot=o.kind!=="cold", c=hot?["#ff8a65","#e8590c","#c92a2a"]:["#4dabf7","#1c7ed6","#1864ab"], id=uid("pk"), q=(d,s,w,a=1)=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${a}"/>`, w=r1(sw/k);
  const bag="M12 4H98Q103 4 102.6 9L101.6 17Q107 53 101.6 89L102.6 97Q103 102 98 102H12Q7 102 7.4 97L8.4 89Q3 53 8.4 17L7.4 9Q7 4 12 4Z";
  let g=`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="${hot?"#fff6ef":"#f1f8fe"}"/><stop offset="1" stop-color="${hot?"#f3d9c9":"#c5dcee"}"/></linearGradient><linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c[1]}"/><stop offset=".35" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff922b"/><stop offset="1" stop-color="#e03131"/></linearGradient></defs>`;
  g+=`<path d="${bag}" fill="url(#${id})"/><path d="M5.4 64Q55 69 104.6 64Q104 76 102.4 86Q55 91 7.6 86Q6 76 5.4 64Z" fill="url(#${id}b)"/>`;
  g+=q("M9 16Q55 20 101 16M9 90Q55 94 101 90",S.ink,1.3,.5)+q("M16 10H94M16 97H94","#9fb0ba",1.3,.8)+q("M13 26Q11.4 38 11.4 50","#fff",3.4,1)+q("M99 26Q100.6 38 100.6 52","#b4c3cc",2,.9);
  if(hot) g+=`<path d="M57 19C59 28 72 33 72 46C72 56 65 61.6 55 61.6C45 61.6 38 56 38 46.4C38 40 41.6 36 44 31C46 34.6 47.4 36 49.4 37C49.6 30 52 24 57 19Z" fill="url(#${id}f)" stroke="${S.ink}" stroke-width="1.8" stroke-linejoin="round"/><path d="M56.4 37C58 43 64 45.4 64 51.4C64 57 60 60 55.4 60C50 60 46.6 56.6 46.6 52C46.6 48.6 48.4 46.6 49.8 44.4C51.4 46 52.6 46.2 53.4 46C53.4 42.4 54.4 39.4 56.4 37Z" fill="#ffd43b"/>`+q("M42.4 45Q42 49 43.4 52","#fff",2,.75);
  else { const F=[0,60,120,180,240,300].map(a=>{ const r=a*Math.PI/180, P=(d,n)=>`${r1(55+Math.sin(r)*d+Math.cos(r)*n)} ${r1(41-Math.cos(r)*d+Math.sin(r)*n)}`; return `M55 41L${P(19.6,0)}M${P(17.4,-5.4)}L${P(12.4,0)}L${P(17.4,5.4)}M${P(10.6,-4)}L${P(6.8,0)}L${P(10.6,4)}`; }).join(""); g+=q(F,"#1864ab",5)+q(F,"#74c0fc",2.4); }
  g+=tx(55,81.4,hot?"HOT PACK":"COLD PACK",{fs:15,c:"#fff",w:800})+q(bag,S.ink,w);
  return {g:`<g transform="scale(${r1(k)})">${g}</g>`,w:W,h:H};
};

/* Coin (copper penny by default), face view */
EQ.coin=function(o={}){
  const R=o.r||26, sw=o.sw||2, P=sw+2, c=o.c||"#d9822b", cx=P+R, id=uid("cn");
  const g=`<defs>${rgrad(id,shade(c,1.4),c)}</defs><circle cx="${cx}" cy="${cx}" r="${R}" fill="url(#${id})" ${st(sw,"")}/><circle cx="${cx}" cy="${cx}" r="${R*.82}" fill="none" stroke="${shade(c,.7)}" stroke-width="1.4"/>`+tx(cx,cx+R*.22,o.label||"1¢",{fs:R*.62,c:shade(c,.55),w:800})+`<path d="M${cx-R*.55} ${cx-R*.3}a${R*.65} ${R*.65} 0 0 1 ${R*.4} -${R*.35}" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".55"/>`;
  return {g,w:2*cx,h:2*cx};
};


/* Glow stick (o.c color, o.on) */
EQ.glowStick=function(o={}){
  const sw=SW(o), H=o.h||120, P=sw+3+(o.on!==false?8:0), w=16, W=w+2*P, c=o.c||"#69db7c";
  let g=o.on!==false?`<rect x="${P-8}" y="${P-8}" width="${w+16}" height="${H-2*P+16}" rx="16" fill="${c}" opacity=".3"/>`:"";
  g+=`<rect x="${P}" y="${P}" width="${w}" height="${H-2*P}" rx="${w/2}" fill="${o.on!==false?c:shade(c,.8)}" ${st(sw,"")}/><rect x="${P+w*.3}" y="${P+6}" width="${w*.18}" height="${H-2*P-12}" rx="2" fill="#fff" opacity=".6"/><circle cx="${P+w/2}" cy="${P+3}" r="3.5" fill="none" stroke="${S.ink}" stroke-width="1.6"/>`;
  return {g,w:W,h:H};
};

/* Aerosol can */
EQ.aerosolCan=function(o={}){
  const sw=SW(o), W=o.w||56, P=sw+3, H=W*2.1, c=o.c||"#4c6ef5", id=uid("ac"), top=P+W*.36, yb=H-P;
  let g=`<defs>${grad(id,shade(c,.7),shade(c,1.3),shade(c,.65))}</defs>`;
  g+=`<rect x="${W/2-7}" y="${P}" width="14" height="10" rx="2" fill="#f1f3f5" ${st(sw*.8,"")}/><path d="M${W/2+7} ${P+4}h6" stroke="${S.ink}" stroke-width="1.6"/>`;
  g+=`<path d="M${W/2-10} ${P+10}H${W/2+10}L${W-P-6} ${top}H${P+6}Z" fill="#dee2e6" ${st(sw,"")}/>`;
  g+=`<path d="M${P} ${top+6}Q${P} ${top} ${P+6} ${top}H${W-P-6}Q${W-P} ${top} ${W-P} ${top+6}V${yb-6}Q${W-P} ${yb} ${W-P-6} ${yb}H${P+6}Q${P} ${yb} ${P} ${yb-6}Z" fill="url(#${id})" ${st(sw,"")}/>`;
  g+=`<rect x="${P+4}" y="${top+H*.22}" width="${W-2*P-8}" height="${H*.18}" rx="3" fill="#fff" opacity=".9"/><line x1="${P+W*.22}" y1="${top+8}" x2="${P+W*.22}" y2="${yb-8}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/>`;
  return {g,w:W+8,h:H};
};

/* Scuba tank */
EQ.scubaTank=function(o={}){
  const sw=SW(o), W=o.w||60, P=sw+3, H=W*3, c=o.c||"#fab005", id=uid("st"), r=(W-2*P)/2, top=P+26;
  let g=`<defs>${grad(id,shade(c,.75),shade(c,1.3),shade(c,.7))}</defs>`;
  g+=`<rect x="${W/2-6}" y="${P}" width="12" height="14" fill="#adb5bd" ${st(sw*.8,"")}/><rect x="${W/2-14}" y="${P+4}" width="28" height="8" rx="3" fill="#343a40" ${st(sw*.8,"")}/><rect x="${W/2-8}" y="${P+14}" width="16" height="12" fill="#868e96" ${st(sw*.8,"")}/>`;
  g+=`<path d="M${P} ${top+r}A${r} ${r} 0 0 1 ${W-P} ${top+r}V${H-P-r*.4}Q${W-P} ${H-P} ${W/2} ${H-P}Q${P} ${H-P} ${P} ${H-P-r*.4}Z" fill="url(#${id})" ${st(sw,"")}/>`;
  g+=`<rect x="${P}" y="${top+H*.32}" width="${W-2*P}" height="10" fill="#343a40"/><line x1="${P+W*.24}" y1="${top+r}" x2="${P+W*.24}" y2="${H-P-r}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/>`;
  return {g,w:W,h:H};
};



/* wire routed through corner points with equal rounded corners (no kinks) */
EQ.route=function(pts,r=10){ let d=`M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for(let i=1;i<pts.length-1;i++){ const [x0,y0]=pts[i-1],[x1,y1]=pts[i],[x2,y2]=pts[i+1];
    const l1=Math.hypot(x1-x0,y1-y0), l2=Math.hypot(x2-x1,y2-y1), rr=Math.min(r,l1/2,l2/2);
    const ax=x1-(x1-x0)/l1*rr, ay=y1-(y1-y0)/l1*rr, bx=x1+(x2-x1)/l2*rr, by=y1+(y2-y1)/l2*rr;
    d+=`L${r1(ax)} ${r1(ay)}Q${r1(x1)} ${r1(y1)} ${r1(bx)} ${r1(by)}`; }
  const e=pts[pts.length-1]; return d+`L${r1(e[0])} ${r1(e[1])}`; };

/* Pressure gauge: dial, collar, hex nut and threaded stem */
EQ.gauge=function(o={}){
  const sw=SW(o), ve=VE(o), R=o.r||46, P=sw+3, cx=P+R, cy=P+R, max=o.max||200, val=o.value==null?max*.4:o.value, id=uid("ga");
  const cTop=cy+R-3, nutY=cTop+10, stemY=nutY+12, H=stemY+16+P;
  let g=`<defs>${vgrad(id,"#dee2e6","#868e96")}${grad(id+"m",S.metalR,S.metalM,S.metalR)}</defs>`;
  g+=`<rect x="${cx-5}" y="${stemY-2}" width="10" height="16" fill="url(#${id}m)" ${st(sw*.8,ve)}/>`;
  for(let i=0;i<3;i++) g+=`<line x1="${cx-5}" y1="${stemY+3+i*4}" x2="${cx+5}" y2="${stemY+1+i*4}" stroke="${S.ink}" stroke-width="1"/>`;
  g+=`<path d="M${cx-13} ${nutY}H${cx+13}L${cx+15} ${nutY+6}L${cx+13} ${stemY}H${cx-13}L${cx-15} ${nutY+6}Z" fill="#868e96" ${st(sw*.85,ve)}/><line x1="${cx-5}" y1="${nutY}" x2="${cx-5}" y2="${stemY}" stroke="${S.ink}" stroke-width="1"/><line x1="${cx+5}" y1="${nutY}" x2="${cx+5}" y2="${stemY}" stroke="${S.ink}" stroke-width="1"/>`;
  g+=`<rect x="${cx-8}" y="${cTop-4}" width="16" height="${nutY-cTop+5}" rx="2" fill="url(#${id}m)" ${st(sw*.8,ve)}/>`;
  g+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${DARK}" ${st(sw,ve)}/><circle cx="${cx}" cy="${cy}" r="${R*.92}" fill="url(#${id})"/><circle cx="${cx}" cy="${cy}" r="${R*.86}" fill="#fff" ${st(1.4,ve)}/>`;
  const a0=-225*Math.PI/180, a1=45*Math.PI/180, ang=v=>a0+(a1-a0)*(v/max);
  for(let i=0;i<=20;i++){ const v=max*i/20, a=ang(v), maj=i%5===0, r0=R*(maj?.62:.7), r2=R*.78;
    g+=`<line x1="${r1(cx+Math.cos(a)*r0)}" y1="${r1(cy+Math.sin(a)*r0)}" x2="${r1(cx+Math.cos(a)*r2)}" y2="${r1(cy+Math.sin(a)*r2)}" stroke="${S.ink}" stroke-width="${maj?1.6:1}" stroke-linecap="round"/>`;
    if(maj) g+=tx(cx+Math.cos(a)*R*.42,cy+Math.sin(a)*R*.44+4,+v.toFixed(1),{fs:Math.min(NFS,R*.2),w:700}); }
  g+=tx(cx,cy+R*.66,o.unit||"kPa",{fs:Math.min(NFS,R*.2),c:S.ink2});
  const a=ang(Math.max(0,Math.min(max,val)));
  g+=`<line x1="${cx}" y1="${cy}" x2="${r1(cx+Math.cos(a)*R*.72)}" y2="${r1(cy+Math.sin(a)*R*.72)}" stroke="${S.red}" stroke-width="2.6" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="4" fill="${S.ink}"/>`;
  g+=`<path d="M${cx-R*.6} ${cy-R*.45}a${R*.78} ${R*.78} 0 0 1 ${R*.4} -${R*.3}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`;
  return {g,w:2*P+2*R,h:H};
};

/* ---------- electrical parts (more detail, and electrodes stand inside the beaker) ----------
   EQ.electrode(x,y,w,h,metal)   metal strip or graphite rod; x is its middle
   EQ.clip(x,y,color,k)          alligator clip that holds the top of a strip at (x, y). Its wire starts at (x, y-38k)
   EQ.lamp({on}), EQ.motor({turn})   a bulb or a small motor with a fan, on a base with two terminals. l and r are the ends for the wires
   EQ.voltmeter({read})          handheld meter with two plugs at the bottom; l and r
   EQ.ammeter({read})            the same meter with a blue face
   EQ.batteryHolder({w,flip})    battery in a holder with metal contacts; l and r. flip:true puts + on the left
   EQ.saltBridge(x1,x2,top,bottom,w)   glass U-tube filled with salt solution, with a cotton plug in each end
   EQ.cell2(o)                   the two-beaker cell that the notes, the labs and the library share */
EQ.electrode=(x,y,w,h,m)=>bar(x,y,w,h,m)+`<path d="M${r1(x-w*.22)} ${r1(y+6)}V${r1(y+h-6)}" stroke="#fff" stroke-width="${r1(Math.max(1.2,w*.09))}" stroke-linecap="round" opacity=".35"/>`;
EQ.clip=function(x,y,c="#343a40",k=1){ const id=uid("cl"), p=(a,b)=>`${r1(x+a*k)} ${r1(y+b*k)}`;
  let g=`<defs>${grad(id,shade(c,.75),shade(c,1.35),shade(c,.7))}${grad(id+"m",S.metalR,S.metalM,S.metalR)}</defs>`;
  g+=`<path d="M${p(-6.5,-10)}L${p(-5,9)}Q${p(-4.6,12)} ${p(-3.4,9.6)}T${p(-1.2,9.6)}T${p(1.2,9.6)}T${p(3.4,9.6)}Q${p(4.6,12)} ${p(5,9)}L${p(6.5,-10)}Z" fill="url(#${id}m)" ${st(1.5*Math.max(.8,k),"")}/><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(1.8*k)}" fill="${S.metalDark}" stroke="${S.ink}" stroke-width=".9"/>`;
  g+=`<path d="M${p(-3.4,-39)}H${r1(x+3.4*k)}L${p(8,-14)}Q${p(8.4,-6)} ${p(6,-6)}H${r1(x-6*k)}Q${p(-8.4,-6)} ${p(-8,-14)}Z" fill="url(#${id})" ${st(1.7*Math.max(.8,k),"")}/>`;
  [-29,-24,-19].forEach((b,i)=>{ const w=3.2+i*.9; g+=`<path d="M${p(-w,b)}H${r1(x+w*k)}" stroke="${S.ink}" stroke-width="${r1(1.1*k)}" stroke-linecap="round" opacity=".55"/>`; });
  return g; };
/* the base that the bulb and the motor share: 108 wide, terminals at both ends */
const mount=(y,mid)=>{ const id=uid("mo"); const post=(x,c)=>`<rect x="${x-3}" y="${y-13}" width="6" height="14" fill="${S.metalM}" ${st(1.3,"")}/><rect x="${x-6.5}" y="${y-19}" width="13" height="8.5" rx="2.4" fill="${c}" ${st(1.5,"")}/><path d="M${x-2.4} ${y-17}v4.6M${x+2.4} ${y-17}v4.6" stroke="#fff" stroke-width="1" opacity=".5"/>`;
  return `<defs>${vgrad(id,"#5c636a","#25292d")}</defs>`+post(13,"#343a40")+post(95,"#c92a2a")+mid+`<rect x="2" y="${y}" width="104" height="13" rx="4" fill="url(#${id})" ${st(1.8,"")}/><path d="M8 ${y+3.6}H100" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".3"/>`; };
EQ.lamp=function(o={}){ const bl=EQ.bulb({r:22,on:o.on,sw:1.8}), y=100, sy=y-19, id=uid("ls");
  /* the holder matches the battery holder: a dark cradle with a metal contact on each side of the screw base */
  const tab=x=>`<rect x="${x}" y="${sy-5}" width="5.4" height="22" rx="1.6" fill="${S.metalM}" ${st(1.4,"")}/>`;
  const mid=`<defs>${vgrad(id,"#5c636a","#25292d")}</defs>`+EQ.at(bl,54-bl.base.x,sy+9-bl.base.y)+tab(38.4)+tab(64.2)+`<path d="M28 ${y+1}V${sy+1}Q28 ${sy-3} 32 ${sy-3}H38.4V${sy+8}H69.6V${sy-3}H76Q80 ${sy-3} 80 ${sy+1}V${y+1}Z" fill="url(#${id})" ${st(1.8,"")}/><path d="M33 ${y-4}H75" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".25"/>`;
  return {g:mount(y,mid),w:108,h:115,l:{x:10,y:y-7},r:{x:98,y:y-7}}; };
EQ.motor=function(o={}){ const y=100, cx=54, cy=42, id=uid("mt"), a=o.turn||0;
  let mid=`<defs>${rgrad(id,"#fff3bf","#fab005")}${vgrad(id+"b","#ced4da","#868e96")}</defs><path d="M46 ${y+1}V60H62V${y+1}Z" fill="url(#${id}b)" ${st(1.8,"")}/><rect x="33" y="${cy-21}" width="42" height="42" rx="12" fill="url(#${id})" ${st(1.8,"")}/>`;
  mid+=`<g transform="rotate(${r1(a)} ${cx} ${cy})">${[0,120,240].map(d=>`<path transform="rotate(${d} ${cx} ${cy})" d="M${cx-3} ${cy-5}C${cx-16} ${cy-18} ${cx-11} ${cy-38} ${cx+1} ${cy-38}C${cx+9} ${cy-36} ${cx+7} ${cy-16} ${cx+4} ${cy-5}Z" fill="#74c0fc" fill-opacity=".93" ${st(1.6,"")}/>`).join("")}</g><circle cx="${cx}" cy="${cy}" r="7" fill="${S.metalL}" ${st(1.6,"")}/><circle cx="${cx-1.6}" cy="${cy-1.8}" r="1.8" fill="#fff" opacity=".8"/>`;
  return {g:mount(y,mid),w:108,h:115,l:{x:10,y:y-7},r:{x:98,y:y-7}}; };
EQ.voltmeter=function(o={}){ const id=uid("vm"), W=112, H=92, plug=(x,c)=>`<path d="M${x-5.5} 68H${x+5.5}V84Q${x+5.5} 87 ${x+3} 89H${x-3}Q${x-5.5} 87 ${x-5.5} 84Z" fill="${c}" ${st(1.5,"")}/><path d="M${x-4} 74H${x+4}M${x-4} 78H${x+4}" stroke="#fff" stroke-width="1" opacity=".45"/>`;
  let g=`<defs>${vgrad(id,...(o.amp?["#a5d8ff","#4dabf7"]:["#ffe066","#fab005"]))}</defs><rect x="2" y="2" width="${W-4}" height="80" rx="11" fill="#343a40" ${st(2,"")}/><rect x="7" y="6.5" width="${W-14}" height="71" rx="8" fill="url(#${id})" ${st(1.4,"")}/>`;
  g+=`<rect x="15" y="12" width="${W-30}" height="25" rx="4" fill="${S.lcd}" ${st(1.4,"")}/><text x="${W/2}" y="31" font-family="'JetBrains Mono',ui-monospace,monospace" font-weight="700" font-size="17" fill="${S.lcdInk}" text-anchor="middle">${o.read==null?(o.amp?"0.50 A":"1.10 V"):o.read}</text>`;
  g+=`<circle cx="${W/2}" cy="58" r="13" fill="#495057" ${st(1.5,"")}/>`; for(let i=0;i<7;i++){ const a=(-210+i*40)*Math.PI/180; g+=`<circle cx="${r1(W/2+Math.cos(a)*17)}" cy="${r1(58+Math.sin(a)*17)}" r="1.1" fill="${S.ink}"/>`; }
  g+=`<path d="M${W/2} 58L${W/2+6.4} 49" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`+tx(24,60,"COM",{fs:8,w:800})+tx(W-24,60,o.amp?"A":"V",{fs:9,w:800})+plug(24,"#343a40")+plug(W-24,"#c92a2a");
  return {g,w:W,h:H,l:{x:24,y:87},r:{x:W-24,y:87}}; };
/* the same meter with a blue face, for current */
EQ.ammeter=o=>EQ.voltmeter({...o,amp:true});
EQ.batteryHolder=function(o={}){ const bt=EQ.battery({w:o.w||86}), W=bt.w+34, H=bt.h+15, id=uid("bh"), by=4;
  const tab=(x)=>`<rect x="${x}" y="${by+4}" width="6" height="${bt.h-6}" rx="1.6" fill="${S.metalM}" ${st(1.4,"")}/>`;
  let g=`<defs>${vgrad(id,"#5c636a","#25292d")}</defs><path d="M2 ${by+6}Q2 ${by+2} 6 ${by+2}H12V${by+bt.h-3}H${W-12}V${by+2}H${W-6}Q${W-2} ${by+2} ${W-2} ${by+6}V${H-6}Q${W-2} ${H-2} ${W-6} ${H-2}H6Q2 ${H-2} 2 ${H-6}Z" fill="url(#${id})" ${st(1.8,"")}/>`;
  const b=EQ.at(bt,17,by-1); g+=tab(12)+tab(W-18)+(o.flip?`<g transform="translate(${W} 0) scale(-1 1)">${b}</g>`:b);
  g+=`<path d="M8 ${H-6.4}H${W-8}" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".25"/>`;
  return {g,w:W,h:H,l:{x:4,y:by+bt.h/2},r:{x:W-4,y:by+bt.h/2}}; };
EQ.saltBridge=function(x1,x2,top,bot,w=20){ const r=w*.95, d=`M${r1(x1)} ${bot}V${r1(top+r)}Q${r1(x1)} ${top} ${r1(x1+r)} ${top}H${r1(x2-r)}Q${r1(x2)} ${top} ${r1(x2)} ${r1(top+r)}V${bot}`, p=(c,z,a)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(z)}"${a||""}/>`;
  const plug=x=>`<path d="M${r1(x-w/2+1)} ${bot-10}q${r1(w*.17)} -5 ${r1(w*.33)} 0t${r1(w*.3)} 0t${r1(w*.3)} 0V${bot+2}q${r1(-w*.15)} 4 ${r1(-w*.3)} 0t${r1(-w*.3)} 0t${r1(-w*.33)} 0Z" fill="#fff" stroke="${S.ink}" stroke-width="1.4" stroke-linejoin="round"/>`;
  return p(S.ink,w+4)+p("#e3f0f7",w)+p("#fff1d0",w-5)+`<path d="${d}" fill="none" stroke="#fff" stroke-width="2.2" opacity=".85" transform="translate(${r1(-w*.2)} ${r1(-w*.2)})" pathLength="100" stroke-dasharray="0 6 18 6 40 100"/>`+plug(x1)+plug(x2); };

/* The two-beaker cell. Size 620 by 442.
   o.left, o.right: a metal, or null for no strip. o.wl, o.wr: width of each strip. o.coatL, o.coatR: {m, u} metal that has built up on a strip.
   o.cL, o.cR: colors of the solutions. o.dev: "meter", "lamp", "motor" or null (no wire). o.read, o.on, o.turn: for the device. o.bridge. o.inL, o.inR: drawings inside a beaker.
   EQ.cell2.G has the positions, and EQ.cell2.path(dev) is the path of the electrons from left to right */
const CG={W:620,H:442,lx:41,rx:399,bw:180,bh:210,by:200,xl:104,xr:516,top:168,bot:402,wy:104,sl:186,sr:434,sy:186,sb:340};
EQ.cell2=function(o={}){ const G=CG, dv=o.dev==="lamp"?EQ.lamp({on:o.on}):o.dev==="motor"?EQ.motor({turn:o.turn}):o.dev==="meter"?EQ.voltmeter({read:o.read}):null; let g="";
  const dx=dv?G.W/2-dv.w/2:0, dy=dv?(o.dev==="meter"?2:G.wy-dv.l.y):0, cap=G.top-38;
  if(dv){ const e=s=>[dx+dv[s].x,dy+dv[s].y], run=(x,s)=>{ const q=e(s); return EQ.route(o.dev==="meter"?[[x,cap],[x,G.wy],[q[0],G.wy],q]:[[x,cap],[x,G.wy],q],12); };
    g+=EQ.wire(run(G.xl,"l"),"#343a40")+EQ.wire(run(G.xr,"r"),"#c92a2a")+EQ.at(dv,dx,dy); }
  const strip=(x,m,w,c)=>!m?"":EQ.electrode(x,G.top,w||24,G.bot-G.top,m)+(c&&c.u>0?EQ.crust(x,w||24,G.by+72,G.bot-4,c.m,c.u):"");
  const bk=c=>({level:"scene",w:G.bw,h:G.bh,fill:.68,liquid:c,marks:false}), half=(x,c,sx,m,w,ct,inn)=>[EQ.at(EQ.beaker({...bk(c),part:"back"}),x,G.by)+strip(sx,m,w,ct)+(inn||""),EQ.at(EQ.beaker({...bk(c),part:"front"}),x,G.by)];
  const A1=half(G.lx,o.cL||"#cdeefe",G.xl,o.left,o.wl,o.coatL,o.inL), B1=half(G.rx,o.cR||"#339af0",G.xr,o.right,o.wr,o.coatR,o.inR);
  g+=A1[0]+B1[0]+(o.bridge?EQ.saltBridge(G.sl,G.sr,G.sy,G.sb,24)+(o.inB||""):"")+A1[1]+B1[1];
  if(dv){ if(o.left) g+=EQ.clip(G.xl,G.top,"#343a40"); if(o.right) g+=EQ.clip(G.xr,G.top,"#c92a2a"); }
  return {g,w:G.W,h:G.H}; };
EQ.cell2.G=CG;
EQ.cell2.path=dev=>{ const G=CG, c=G.top-40, h=dev==="meter"?32:44; return {p:[[G.xl,c],[G.xl,G.wy],[G.W/2-h,G.wy],[G.W/2+h,G.wy],[G.xr,G.wy],[G.xr,c]],hide:h+(dev==="meter"?-4:12)}; };
/* metal that builds up on a strip: a rough layer, thicker as u goes from 0 to 1 */
EQ.crust=function(x,w,y0,y1,m,u){ const c={Cu:["#c8501f","#ff9560"],Ag:["#9fb0bc","#eef3f6"],Au:["#b98d1f","#f1d36a"],Zn:["#6f6760","#a9a199"],Pb:["#474c50","#7b8186"],Ni:["#8d8a7c","#d0cdc0"],Fe:["#4a433d","#8a8178"],Mg:["#8d9184","#cfd2c6"]}[m]||["#868e96","#ced4da"], t=2+6*u, n=9, R=i=>((i*7919)%13)/13; let a="", b="";
  for(let i=0;i<=n;i++){ const y=y0+(y1-y0+4*u)*i/n, d=t*(.55+.45*R(i+1)), e=t*(.55+.45*R(i+5)); a+=`${i?"L":"M"}${r1(x-w/2-d)} ${r1(y)}`; b=`L${r1(x+w/2+e)} ${r1(y)}`+b; }
  let dots=""; for(let i=0;i<14;i++) dots+=`<circle cx="${r1(x-w/2+w*R(i+2))}" cy="${r1(y0+8+(y1-y0-14)*((i*5)%14)/14)}" r="${r1(1.2+1.4*R(i+3))}" fill="${c[1]}"/>`;
  return `<g opacity="${r1(Math.min(1,.35+u))}"><path d="${a}${b}Z" fill="${c[0]}" stroke="${S.ink}" stroke-width="1.4" stroke-linejoin="round"/>${dots}</g>`; };

/* Conductivity tester: a battery in its holder, a bulb and two electrodes in the liquid */
EQ.condTester=function(o={}){ const W=316, H=318, lp=EQ.lamp({on:o.on}), bh=EQ.batteryHolder({w:80}), bx=185, by=176, bw=118, eL=222, eR=268, eT=by-20, eB=by+112;
  const lx=36, ly=2, hx=30, hy=248, ty=ly+lp.l.y, ey=hy+bh.l.y;
  let g=EQ.wire(EQ.route([[hx+bh.r.x,ey],[164,ey],[164,ty+18],[eL,ty+18],[eL,eT-32]],10),"#c92a2a")+EQ.wire(EQ.route([[lx+lp.r.x,ty],[eR,ty],[eR,eT-32]],10),"#343a40")+EQ.wire(EQ.route([[lx+lp.l.x,ty],[10,ty],[10,ey],[hx+bh.l.x,ey]],10),"#343a40");
  g+=EQ.inside({level:"scene",w:bw,h:138,fill:.62,liquid:o.liquid},bx,by,EQ.electrode(eL,eT,12,eB-eT,"C")+EQ.electrode(eR,eT,12,eB-eT,"C"))+EQ.clip(eL,eT,"#c92a2a",.85)+EQ.clip(eR,eT,"#343a40",.85)+EQ.at(lp,lx,ly)+EQ.at(bh,hx,hy);
  return {g,w:W,h:H};
};

/* Gas in a steel cylinder with a piston; o.mass (kg) sits on the piston as ONE shaded block */
EQ.pistonCylinder=function(o={}){
  const L=lvl(o), d0=20*E*.45, sw=SW(o), ve=VE(o), G=glassDefs(), W=o.w||136, P=sw+3, wall=9, x0=P, x1=W-P, ix0=x0+wall, ix1=x1-wall, mass=o.mass||(o.weights?o.weights:0);
  const bh=mass?12+mass*7:0, top=P+16+bh, yb=top+(o.h||170), H=yb+wall+P, frac=o.frac==null?.6:o.frac, ph=16, py=yb-(yb-top-24)*frac, id=uid("pc");
  let g=G.defs+`<defs>${grad(id,"#868e96","#dee2e6","#6c757d")}${vgrad(id+"p","#ced4da","#868e96")}${vgrad(id+"w","#6c757d","#343a40")}</defs>`;
  g+=`<rect x="${ix0}" y="${top}" width="${ix1-ix0}" height="${yb-top}" fill="#f1f6f9"/>`;
  const n=o.n||14, rg=(()=>{ let a=7; return ()=>((a=(a*16807)%2147483647)/2147483647); })();
  for(let i=0;i<n;i++){ const x=ix0+8+rg()*(ix1-ix0-16), y=py+ph+8+rg()*(yb-py-ph-14); g+=`<circle cx="${r1(x)}" cy="${r1(y)}" r="4.5" fill="${o.pc||"#4dabf7"}" ${st(1.3,ve)}/>`; }
  if(!mass) g+=`<rect x="${W/2-4}" y="${P+2}" width="8" height="${py-P}" fill="${G.metal}" ${st(sw*.8,ve)}/><rect x="${W/2-22}" y="${P}" width="44" height="8" rx="4" fill="${G.metal}" ${st(sw*.8,ve)}/>`;
  g+=box(ix0,py,ix1-ix0,ph,20,`url(#${id}p)`,"#dee2e6",sw,ve,2);
  if(L!=="icon"&&!mass) g+=`<path d="M${W/2-13} ${r1(py-d0-3.6)}V${r1(py-d0-7)}Q${W/2-13} ${r1(py-d0-10)} ${W/2-10} ${r1(py-d0-10)}H${W/2+10}Q${W/2+13} ${r1(py-d0-10)} ${W/2+13} ${r1(py-d0-7)}V${r1(py-d0-3.6)}Z" fill="${G.metal}" ${st(sw*.7,ve)}/>`; /* the collar that joins the rod to the piston */
  if(L!=="icon"&&py-top>34) g+=`<path d="M${ix0+9} ${top+9}V${r1(py-14)}" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>`;
  if(mass){ const mw=60, d=30; g+=box(W/2-mw/2,py-bh+d*E*0,mw,bh-1,d,`url(#${id}w)`,"#868e96",sw,ve,3)+tx(W/2,py-bh/2+4,`${mass} kg`,{fs:11,c:"#fff",w:800}); }
  g+=`<path d="M${x0} ${top}V${yb+wall-4}Q${x0} ${yb+wall} ${x0+4} ${yb+wall}H${x1-4}Q${x1} ${yb+wall} ${x1} ${yb+wall-4}V${top}H${ix1}V${yb}H${ix0}V${top}Z" fill="url(#${id})" ${st(sw,ve)}/>`;
  return {g,w:W,h:H};
};

/* Voltaic cell at three zoom levels. Scene and read use the shared two-beaker cell */
EQ.voltaic=function(o={}){
  const L=lvl(o)==="read"&&!o.level?"scene":lvl(o), L1=o.left||"Zn", R1=o.right||"Cu", cL=o.cL||"#cdeefe", cR=o.cR||"#339af0", V=o.volts==null?"1.10":o.volts;
  if(L==="icon"){ const bw=70, W=200, by=60, lx=8, rx=W-8-bw, bo=c=>({level:"icon",w:bw,fill:.62,liquid:c}), h=EQ.beaker(bo(cL)).h, e1=lx+25, e2=rx+45, one=(x,c,e,m,p)=>EQ.at(EQ.beaker({...bo(c),part:p}),x,by)+(p==="back"?bar(e,by-18,12,h+6,m):"");
    return {g:EQ.wire(EQ.route([[e1,by-14],[e1,22],[80,22]],8),"#343a40",2.4)+EQ.wire(EQ.route([[e2,by-14],[e2,22],[120,22]],8),"#c92a2a",2.4)+one(lx,cL,e1,L1,"back")+one(rx,cR,e2,R1,"back")+EQ.saltBridge(lx+52,rx+18,46,by+50,10)+one(lx,cL,0,0,"front")+one(rx,cR,0,0,"front")+meterBox(77,8,46,28,"","V"),w:W,h:by+h+4}; }
  const c=EQ.cell2({left:L1,right:R1,cL,cR,dev:"meter",read:`${V} V`,bridge:true}), G=CG;
  let g=c.g+tx(G.xl-30,G.top+20,L1,{fs:17,w:700})+tx(G.xr+32,G.top+20,R1,{fs:17,w:700})+tx(G.W/2,G.sy+34,"salt bridge",{fs:14,c:S.ink2});
  if(L==="read"){ g+=tx(G.lx+G.bw/2,G.H-8,"anode (−)",{fs:16,w:700})+tx(G.rx+G.bw/2,G.H-8,"cathode (+)",{fs:16,w:700}); [[G.xl+22,G.W/2-66],[G.W/2+66,G.xr-22]].forEach(([a,b])=>{ g+=T7arrow(a,G.wy-14,b,G.wy-14,"#1c6dd0")+tx((a+b)/2,G.wy-22,"e⁻",{fs:15,c:"#1c6dd0",w:700}); }); }
  return {g,w:G.W,h:L==="read"?G.H:G.H-26};
};

/* Electrolytic cell: one beaker, two graphite electrodes, a battery in its holder; three zoom levels */
EQ.electrolytic=function(o={}){
  const L=lvl(o)==="read"&&!o.level?"scene":lvl(o), ic=L==="icon", bw=ic?120:192, bo={level:ic?"icon":"scene",w:bw,h:ic?0:224,fill:.64,liquid:o.liquid,marks:false}, W=ic?150:320, bh=EQ.beaker(bo).h;
  const bt=ic?EQ.battery({w:42}):EQ.batteryHolder({w:88}), btx=W/2-bt.w/2, bty=ic?6:4, a=ic?bt.neg:bt.l, b=ic?bt.pos:bt.r, wy=bty+a.y, bx=(W-bw)/2, by=ic?bty+bt.h+34:150, H=by+bh+(L==="read"?28:4);
  const ew=ic?11:20, ex1=bx+bw*(ic?.24:.2), ex2=W-ex1, eT=by-(ic?16:24), eB=by+bh-(ic?12:26), top=ic?eT+4:eT-38;
  let g=EQ.wire(EQ.route([[ex1,top],[ex1,wy],[btx+a.x,wy]],9),"#343a40",ic?2.4:3.2)+EQ.wire(EQ.route([[ex2,top],[ex2,wy],[btx+b.x,wy]],9),"#c92a2a",ic?2.4:3.2);
  g+=EQ.inside(bo,bx,by,EQ.electrode(ex1,eT,ew,eB-eT,o.left||"C")+EQ.electrode(ex2,eT,ew,eB-eT,o.right||"C"))+EQ.at(bt,btx,bty); if(!ic) g+=EQ.clip(ex1,eT,"#343a40")+EQ.clip(ex2,eT,"#c92a2a");
  if(L==="read"){ g+=tx(ex1,H-8,"cathode (−)",{fs:13,w:700})+tx(ex2,H-8,"anode (+)",{fs:13,w:700}); const y1=wy+18, y2=eT-14;
    g+=T7arrow(ex1-18,y1,ex1-18,y2,"#1c6dd0")+T7arrow(ex2+18,y2,ex2+18,y1,"#1c6dd0")+tx(ex1-26,(y1+y2)/2+4,"e⁻",{fs:14,c:"#1c6dd0",w:700,a:"end"})+tx(ex2+26,(y1+y2)/2+4,"e⁻",{fs:14,c:"#1c6dd0",w:700,a:"start"}); }
  return {g,w:W,h:H};
};

/* Indicator strip: plain paper strip; optional dipped (wet) end and color pads */
EQ.strip=function(o={}){
  const sw=o.sw||1.8, ve=VE(o), W=o.w||22, H=o.h||112, P=sw+2, id=uid("sp"), base=o.color||"#f8f0e3";
  let g=`<defs><clipPath id="${id}"><rect x="${P}" y="${P}" width="${W}" height="${H}" rx="3"/></clipPath></defs><rect x="${P}" y="${P}" width="${W}" height="${H}" rx="3" fill="${base}"/>`;
  if(o.dipped){ const dy=P+H*.56; g+=`<g clip-path="url(#${id})"><path d="M${P} ${dy}Q${P+W/2} ${dy-4} ${P+W} ${dy}V${P+H}H${P}Z" fill="${o.dipped}"/><path d="M${P} ${dy}Q${P+W/2} ${dy-4} ${P+W} ${dy}" fill="none" stroke="${shade(o.dipped,.75)}" stroke-width="1"/></g>`; }
  if(o.pads) o.pads.forEach((c,i)=>{ g+=`<rect x="${P+3}" y="${P+H-15-(i*14)}" width="${W-6}" height="10" rx="2" fill="${c}" stroke="${S.ink}" stroke-width="1"/>`; });
  g+=`<rect x="${P}" y="${P}" width="${W}" height="${H}" rx="3" fill="none" ${st(sw,ve)}/>`;
  return {g,w:W+2*P,h:H+2*P};
};

/* Test tube rack: two side panels, a top board with holes, a base; tubes centered in the holes and resting on the base */
EQ.rack=function(o={}){
  const sw=SW(o), ve=VE(o), n=o.n||4, tw=20, gap=38, side=14, inner=n*gap, P=sw+3, W=inner+24+12+2*P, H=182, id=uid("rk"), edge="#8a5a2b";
  /* one vanishing point, above the middle of the rack: every edge that goes back points to it, so low surfaces show more of their tops than high ones */
  const x0=P, x1=W-P, cx=(x0+x1)/2, vy=-34, T=.085, B=(x,y,t=T)=>[x+(cx-x)*t,y+(vy-y)*t], pt=q=>r1(q[0])+" "+r1(q[1]), poly=q=>"M"+q.map(pt).join("L")+"Z";
  const baseY=H-P-13, boardY=P+68, postT=boardY-10, a0=x0+4, a1=x1-4, cxs=[...Array(n)].map((_,k)=>r1(cx-inner/2+gap*(k+.5)));
  const vg=(k,...c)=>`<linearGradient id="${id+k}" x1="0" y1="0" x2="0" y2="1">${c.map((q,m)=>`<stop offset="${r1(m/(c.length-1))}" stop-color="${q}"/>`).join("")}</linearGradient>`;
  const shape=(d,k,s=sw)=>`<path d="${d}" fill="url(#${id+k})" ${st(s,ve)}/>`, top=(a,b,y)=>shape(poly([[a,y],B(a,y),B(b,y),[b,y]]),"t"), front=(a,b,y,h)=>`<rect x="${r1(a)}" y="${r1(y)}" width="${r1(b-a)}" height="${r1(h)}" rx="1.6" fill="url(#${id}f)" ${st(sw,ve)}/><path d="M${r1(a+4)} ${r1(y+2.6)}H${r1(b-4)}" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".35"/>`;
  const seat=cxs.map(c=>B(c,baseY,T/2)), hole=cxs.map(c=>B(c,boardY,T/2)), hrx=tw/2+2, hry=2.9, tubeTop=boardY-58;
  let g=`<defs>${vg("f","#dca66b","#c98f52")}${vg("t","#e8bd8a","#f2d0a3")}${vg("h","#5a3715","#8f5f2e")}${vg("s","#b67d42","#a56f37")}</defs>`;
  g+=top(x0,x1,baseY)+seat.map(([x,y])=>`<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${tw/2}" ry="3.6" fill="#c99659"/>`).join("");
  /* the inner side of each end board */
  g+=[a0+side,a1-side].map(x=>shape(poly([[x,postT],B(x,postT),B(x,baseY),[x,baseY]]),"s",sw*.8)).join("");
  g+=top(a0+side,a1-side,boardY)+hole.map(([x,y])=>`<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(hrx)}" ry="${hry}" fill="url(#${id}h)" stroke="${edge}" stroke-width="1"/>`).join("");
  cxs.forEach((c,k)=>{ const [x,y]=hole[k], sy=seat[k][1], t=EQ.testTube({level:"scene",tw,h:sy+3-tubeTop,fill:o.fills&&o.fills[k]?.38:0,liquid:o.fills&&o.fills[k]}); g+=EQ.at(t,x-t.cx,tubeTop);
    /* the part of the board in front of the tube */
    const arc=`M${r1(x-hrx)} ${r1(y)}A${r1(hrx)} ${hry} 0 0 0 ${r1(x+hrx)} ${r1(y)}`; g+=`<path d="${arc}V${boardY}H${r1(x-hrx)}Z" fill="#f0cc9d"/><path d="${arc}" fill="none" stroke="${edge}" stroke-width="1.4"/>`; });
  g+=hole.map(([x])=>`<rect x="${r1(x-tw/2+1)}" y="${boardY+14}" width="${tw-2}" height="5" fill="${S.ink}" opacity=".12"/>`).join("")+front(a0+side,a1-side,boardY,14);
  /* the two end boards stand on the base */
  [a0,a1-side].forEach(x=>{ g+=top(x,x+side,postT)+front(x,x+side,postT,baseY-postT)+`<circle cx="${x+side/2}" cy="${boardY+7}" r="2.4" fill="#b1773d" stroke="${S.ink}" stroke-width=".9"/>`; });
  g+=front(x0,x1,baseY,13);
  return {g,w:W,h:H};
};

/* Kettle: rounded stainless body, domed lid with knob, arched handle, spout from the lower body */
EQ.kettle=function(o={}){
  const sw=SW(o), W=o.w||140, k=W/140, P=sw+3, H=120*k+2*P, id=uid("kt"), steam=o.steam!==false;
  const bx0=P+10*k, bx1=P+100*k, bt=P+48*k, bb=H-P, cx=(bx0+bx1)/2;
  let g=`<defs>${grad(id,"#adb5bd","#f8f9fa","#868e96")}</defs>`;
  if(steam) g+=`<path d="M${W-P-8*k} ${P+30*k}q-7 -8 0 -15t0 -15" fill="none" stroke="#adb5bd" stroke-width="2.6" stroke-linecap="round"/>`;
  /* spout */
  g+=`<path d="M${bx1-6*k} ${bb-34*k}C${bx1+14*k} ${bb-40*k} ${W-P-16*k} ${P+56*k} ${W-P-6*k} ${P+40*k}L${W-P} ${P+46*k}C${W-P-10*k} ${P+64*k} ${bx1+16*k} ${bb-18*k} ${bx1-6*k} ${bb-16*k}Z" fill="url(#${id})" ${st(sw,"")}/>`;
  /* handle (behind the lid) */
  g+=`<path d="M${bx0+14*k} ${bt+4*k}C${bx0+14*k} ${P+6*k} ${bx1-14*k} ${P+6*k} ${bx1-14*k} ${bt+4*k}" fill="none" stroke="${S.ink}" stroke-width="${8*k+2*sw}" stroke-linecap="round"/><path d="M${bx0+14*k} ${bt+4*k}C${bx0+14*k} ${P+6*k} ${bx1-14*k} ${P+6*k} ${bx1-14*k} ${bt+4*k}" fill="none" stroke="#343a40" stroke-width="${8*k}" stroke-linecap="round"/>`;
  /* body */
  g+=`<path d="M${bx0+14*k} ${bt}H${bx1-14*k}C${bx1+2*k} ${bt+18*k} ${bx1+6*k} ${bb-24*k} ${bx1+4*k} ${bb-6*k}Q${bx1+3*k} ${bb} ${bx1-4*k} ${bb}H${bx0+4*k}Q${bx0-3*k} ${bb} ${bx0-4*k} ${bb-6*k}C${bx0-6*k} ${bb-24*k} ${bx0-2*k} ${bt+18*k} ${bx0+14*k} ${bt}Z" fill="url(#${id})" ${st(sw,"")}/>`;
  g+=`<rect x="${bx0-4*k}" y="${bb-10*k}" width="${bx1-bx0+8*k}" height="${10*k}" rx="${4*k}" fill="#343a40" ${st(sw,"")}/>`;
  /* lid and knob */
  g+=`<path d="M${bx0+16*k} ${bt+1}Q${cx} ${bt-14*k} ${bx1-16*k} ${bt+1}Z" fill="#dee2e6" ${st(sw,"")}/><rect x="${cx-6*k}" y="${bt-16*k}" width="${12*k}" height="${7*k}" rx="${3.5*k}" fill="#343a40" ${st(sw*.8,"")}/>`;
  g+=glare(`M${bx0+10*k} ${bt+16*k}L${bx0+6*k} ${bb-18*k}`,3.4,"");
  return {g,w:W,h:H};
};

/* Hot air balloon: smooth envelope with curved gores, skirt, ropes, woven basket, burner flame */
EQ.hotAirBalloon=function(o={}){
  const sw=SW(o), W=o.w||130, P=sw+3, R=(W-2*P)/2, cx=W/2, cy=P+R, id=uid("hb"), lit=o.lit!==false, c1=o.c1||"#e03131", c2=o.c2||"#ffd43b";
  const neck=R*.3, envB=cy+R*1.18;
  const env=`M${cx-neck} ${envB}C${cx-R*.7} ${cy+R*.85} ${cx-R} ${cy+R*.45} ${cx-R} ${cy}A${R} ${R} 0 0 1 ${cx+R} ${cy}C${cx+R} ${cy+R*.45} ${cx+R*.7} ${cy+R*.85} ${cx+neck} ${envB}Z`;
  let g=`<defs><clipPath id="${id}"><path d="${env}"/></clipPath>${grad(id+"s","rgba(0,0,0,.18)","rgba(255,255,255,0)","rgba(0,0,0,.22)")}</defs><path d="${env}" fill="${c1}"/>`;
  g+=`<g clip-path="url(#${id})">`;
  for(const f of [-.5,.5]){ const x=cx+f*R*.62; g+=`<path d="M${cx} ${P-2}C${x-f*R*.25} ${cy-R*.5} ${x+f*R*.12} ${cy+R*.5} ${cx+f*neck*.5} ${envB+2}L${cx+f*neck*1.2} ${envB+2}C${x+f*R*.48} ${cy+R*.5} ${x+f*R*.2} ${cy-R*.5} ${cx} ${P-2}Z" fill="${c2}"/>`; }
  g+=`<rect x="${P}" y="${P}" width="${2*R}" height="${envB}" fill="url(#${id}s)"/></g><path d="${env}" fill="none" ${st(sw,"")}/>`;
  g+=`<rect x="${cx-neck-2}" y="${envB-4}" width="${2*neck+4}" height="8" rx="3" fill="#495057" ${st(sw*.8,"")}/>`;
  const by=envB+R*.5, bw=R*.42, bh=R*.32;
  g+=`<path d="M${cx-neck} ${envB+4}L${cx-bw/2+2} ${by}M${cx+neck} ${envB+4}L${cx+bw/2-2} ${by}M${cx-neck*.35} ${envB+4}L${cx-bw*.18} ${by}M${cx+neck*.35} ${envB+4}L${cx+bw*.18} ${by}" stroke="${S.ink}" stroke-width="1.3"/>`;
  if(lit) g+=flame(cx,envB+R*.22,R*.22);
  g+=`<rect x="${cx-bw/2}" y="${by}" width="${bw}" height="${bh}" rx="3" fill="#c8955a" ${st(sw,"")}/>`;
  for(let i=1;i<3;i++) g+=`<line x1="${cx-bw/2}" y1="${by+bh*i/3}" x2="${cx+bw/2}" y2="${by+bh*i/3}" stroke="#8c5a2b" stroke-width="1.2"/>`;
  for(let i=1;i<4;i++) g+=`<line x1="${cx-bw/2+bw*i/4}" y1="${by}" x2="${cx-bw/2+bw*i/4}" y2="${by+bh}" stroke="#8c5a2b" stroke-width="1"/>`;
  g+=`<rect x="${cx-bw/2-2}" y="${by-3}" width="${bw+4}" height="5" rx="2.5" fill="#8c5a2b" ${st(sw*.8,"")}/>`;
  g+=`<path d="M${cx-R*.72} ${cy-R*.2}A${R*.85} ${R*.85} 0 0 1 ${cx-R*.32} ${cy-R*.72}" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".55"/>`;
  return {g,w:W,h:by+bh+P};
};

/* Lemon battery: a lemon (oval with pointed tips, dimpled peel) with zinc and copper strips wired to a small voltmeter */
EQ.lemon=function(o={}){
  const sw=SW(o), W=o.w||200, k=W/200, P=sw+3, id=uid("lm");
  const lx0=P+14*k, lx1=P+124*k, ry=34*k, sTop=P+40*k, cy=sTop+24*k+ry, cx=(lx0+lx1)/2, H=cy+ry+P+2;
  const zx=cx-20*k, ux=cx+20*k, y1=sTop-26*k, y2=sTop-10*k, mw=74*k, mh=46*k, mx=W-P-mw, my=y1-14*k;
  let g=`<defs>${rgrad(id,"#fff7b0","#f5c518")}</defs>`;
  g+=EQ.wire(EQ.route([[zx,sTop+4],[zx,y1],[mx+4,y1]],8),"#343a40",2.6)+EQ.wire(EQ.route([[ux,sTop+4],[ux,y2],[mx+4,y2]],8),"#c92a2a",2.6);
  g+=bar(zx,sTop,9*k,ry+26*k,"Zn")+bar(ux,sTop,9*k,ry+26*k,"Cu");
  const lrx=(lx1-lx0)/2, lemon=`M${lx0} ${cy}A${lrx} ${ry} 0 0 1 ${lx1} ${cy}A${lrx} ${ry} 0 0 1 ${lx0} ${cy}Z`;
  g+=`<ellipse cx="${lx0+2}" cy="${cy}" rx="${9*k}" ry="${7*k}" fill="#f5c518" ${st(sw,"")}/><ellipse cx="${lx1-2}" cy="${cy}" rx="${9*k}" ry="${7*k}" fill="#f5c518" ${st(sw,"")}/>`;
  g+=`<path d="${lemon}" fill="url(#${id})" ${st(sw,"")}/>`+`<ellipse cx="${lx0+5*k}" cy="${cy}" rx="${6*k}" ry="${5*k}" fill="#f5c518"/><ellipse cx="${lx1-5*k}" cy="${cy}" rx="${6*k}" ry="${5*k}" fill="#f5c518"/>`;
  for(let i=0;i<14;i++){ const a=i*2.4, r=.25+.6*((i*37)%10)/10; g+=`<circle cx="${r1(cx+Math.cos(a)*r*(lx1-lx0)*.42)}" cy="${r1(cy+Math.sin(a)*r*ry*.75)}" r="1" fill="#d9a400" opacity=".6"/>`; }
  g+=`<path d="M${lx0+18*k} ${cy-12*k}C${lx0+24*k} ${cy-24*k} ${cx-16*k} ${cy-26*k} ${cx-4*k} ${cy-26*k}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>`;
  g+=meterBox(mx,my,mw,mh,"voltmeter",o.volts||"0.9 V");
  g+=tx(zx-9*k,sTop+12,"Zn",{fs:10,w:700,a:"end"})+tx(ux+9*k,sTop+12,"Cu",{fs:10,w:700,a:"start"});
  return {g,w:W,h:H};
};

/* ================= BATCH 3 (Dec 12): nuclear and light ================= */




/* Radiation warning sign (trefoil) */
EQ.radiationSign=function(o={}){
  const R=o.r||40, P=3, cx=P+R, id=uid("rs");
  let g=`<circle cx="${cx}" cy="${cx}" r="${R}" fill="#ffd43b" ${st(2.2,"")}/><circle cx="${cx}" cy="${cx}" r="${R*.15}" fill="#1b2328"/>`;
  for(let i=0;i<3;i++){ const a0=(-90+i*120-30)*Math.PI/180, a1=(-90+i*120+30)*Math.PI/180, r0=R*.24, r2=R*.8;
    g+=`<path d="M${r1(cx+Math.cos(a0)*r0)} ${r1(cx+Math.sin(a0)*r0)}L${r1(cx+Math.cos(a0)*r2)} ${r1(cx+Math.sin(a0)*r2)}A${r2} ${r2} 0 0 1 ${r1(cx+Math.cos(a1)*r2)} ${r1(cx+Math.sin(a1)*r2)}L${r1(cx+Math.cos(a1)*r0)} ${r1(cx+Math.sin(a1)*r0)}A${r0} ${r0} 0 0 0 ${r1(cx+Math.cos(a0)*r0)} ${r1(cx+Math.sin(a0)*r0)}Z" fill="#1b2328"/>`; }
  return {g,w:2*cx,h:2*cx};
};

/* Lead shielding block */
EQ.leadBlock=function(o={}){
  const c=EQ.cube({wd:o.w||80,ht:o.h||46,d:40,c:"#6c757d"});
  return {g:c.g+tx(c.w/2,c.h-(o.h||46)/2+4,"Pb",{fs:16,c:"#fff",w:800}),w:c.w,h:c.h};
};


/* Geiger counter: meter box (dial + count display) and a Geiger-Muller probe: metal tube with a thin end window and a ridged grip */
EQ.geiger=function(o={}){
  const sw=SW(o), W=o.w||250, k=W/250, P=sw+3, bw=118*k, bh=84*k, bx=P, by=P+18*k, id=uid("gc"), cpm=o.cpm==null?"120":o.cpm;
  const plen=96*k, pr=12*k, px1=W-P, px0=px1-plen, py=by+bh+20*k, H=py+pr+P+4;
  let g=`<defs>${vgrad(id,"#ffd43b","#f59f00")}${vgrad(id+"p","#e9ecef","#868e96")}${vgrad(id+"g","#495057","#212529")}</defs>`;
  g+=`<path d="M${bx+bw*.8} ${by+bh-2}C${bx+bw*.8} ${py+30*k} ${px0-40*k} ${py+26*k} ${px0+4} ${py}" fill="none" stroke="${S.ink}" stroke-width="3.4" stroke-linecap="round"/>`;
  /* grip (back) and metal tube (front) with the window cap at the far end */
  g+=`<rect x="${px0}" y="${py-pr*.85}" width="${plen*.36}" height="${pr*1.7}" rx="${pr*.6}" fill="url(#${id}g)" ${st(sw,"")}/>`;
  for(let i=1;i<5;i++) g+=`<line x1="${px0+plen*.36*i/5}" y1="${py-pr*.7}" x2="${px0+plen*.36*i/5}" y2="${py+pr*.7}" stroke="#868e96" stroke-width="1.2"/>`;
  g+=`<rect x="${px0+plen*.34}" y="${py-pr}" width="${plen*.6}" height="${2*pr}" rx="3" fill="url(#${id}p)" ${st(sw,"")}/>`;
  g+=`<rect x="${px1-plen*.08}" y="${py-pr-2}" width="${plen*.08}" height="${2*pr+4}" rx="2" fill="#adb5bd" ${st(sw,"")}/><line x1="${px1-1.5}" y1="${py-pr+3}" x2="${px1-1.5}" y2="${py+pr-3}" stroke="#7048e8" stroke-width="2.4"/>`;
  g+=`<line x1="${px0+plen*.4}" y1="${py-pr*.5}" x2="${px1-plen*.12}" y2="${py-pr*.5}" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`;
  if(o.labels!==false) g+=tx(px1,py-pr-8,"window",{fs:9,c:S.ink2,a:"end"});
  g+=`<path d="M${bx+26*k} ${by}V${P+4*k}Q${bx+26*k} ${P} ${bx+30*k} ${P}H${bx+bw-30*k}Q${bx+bw-26*k} ${P} ${bx+bw-26*k} ${P+4*k}V${by}" fill="none" stroke="${S.ink}" stroke-width="${6*k+2*sw}" stroke-linecap="round"/><path d="M${bx+26*k} ${by}V${P+4*k}Q${bx+26*k} ${P} ${bx+30*k} ${P}H${bx+bw-30*k}Q${bx+bw-26*k} ${P} ${bx+bw-26*k} ${P+4*k}V${by}" fill="none" stroke="#343a40" stroke-width="${6*k}" stroke-linecap="round"/>`;
  g+=box(bx,by+8*k,bw,bh-8*k,24*k,DARK,"#5c636a",sw,"",8*k)+facePlate(bx,by+8*k,bw,bh-8*k,9*k,`url(#${id})`,"",5*k);
  const dcx=bx+bw*.34, dcy=by+bh*.62, dr=26*k;
  g+=`<path d="M${dcx-dr} ${dcy}A${dr} ${dr} 0 0 1 ${dcx+dr} ${dcy}Z" fill="#fff" ${st(1.4,"")}/>`;
  for(let i=0;i<=6;i++){ const a=Math.PI+i*Math.PI/6; g+=`<line x1="${r1(dcx+Math.cos(a)*dr*.72)}" y1="${r1(dcy+Math.sin(a)*dr*.72)}" x2="${r1(dcx+Math.cos(a)*dr*.9)}" y2="${r1(dcy+Math.sin(a)*dr*.9)}" stroke="${S.ink}" stroke-width="1.2"/>`; }
  const na=Math.PI+Math.min(1,(+cpm||0)/300)*Math.PI; g+=`<line x1="${dcx}" y1="${dcy}" x2="${r1(dcx+Math.cos(na)*dr*.8)}" y2="${r1(dcy+Math.sin(na)*dr*.8)}" stroke="${S.red}" stroke-width="2" stroke-linecap="round"/>`;
  g+=`<rect x="${bx+bw*.62}" y="${by+bh*.36}" width="${bw*.32}" height="${bh*.26}" rx="3" fill="${S.lcd}" ${st(1.2,"")}/>`+`<text x="${bx+bw*.78}" y="${by+bh*.55}" font-family="'JetBrains Mono',ui-monospace,monospace" font-weight="700" font-size="${11*k*TS}" fill="${S.lcdInk}" text-anchor="middle">${cpm}</text>`+tx(bx+bw*.765,by+bh*.78,"counts/min",{fs:6*k+.8,c:S.ink})+tx(dcx-dr*.52,dcy-2*k,"0",{fs:6*k,w:700})+tx(dcx+dr*.46,dcy-2*k,"300",{fs:6*k,w:700})+`<circle cx="${dcx}" cy="${dcy}" r="${2.6*k}" fill="${S.ink}"/><circle cx="${bx+bw*.68}" cy="${by+bh*.255}" r="${2.6*k}" fill="${S.red}" stroke="${S.ink}" stroke-width=".9"/>`;
  return {g,w:W,h:H};
};




/* Hand spectroscope (direct-vision type): slim metal tube, slit cap with adjusting tab, knurled focusing ring, rubber eyepiece.
   o.scene adds a lamp, the light path and an eye; o.lines adds the spectrum the eye sees. */
EQ.spectroscope=function(o={}){
  const sw=SW(o), sc=!!o.scene, W=o.w||(sc?320:220), k=W/(sc?320:220), P=sw+3, th=26*k, tl=150*k, x0=P+(sc?72*k:6*k), ty=P+16*k, cy=ty+th/2, id=uid("sp"), lamp=o.lamp||"#ff6b6b";
  let g=`<defs>${vgrad(id,"#6c757d","#212529")}${vgrad(id+"c","#dee2e6","#868e96")}</defs>`;
  if(sc){ g+=`<circle cx="${P+22*k}" cy="${cy}" r="${20*k}" fill="${lamp}" opacity=".25"/><circle cx="${P+22*k}" cy="${cy}" r="${11*k}" fill="${lamp}" ${st(sw,"")}/><path d="M${P+38*k} ${cy}H${x0-6}" stroke="${lamp}" stroke-width="2.4" stroke-dasharray="5 4"/><path d="M${x0-12} ${cy-5}l8 5l-8 5" fill="none" stroke="${lamp}" stroke-width="2.4"/>`; }
  /* slit cap with tab */
  g+=`<rect x="${x0+4*k}" y="${ty-10*k}" width="${8*k}" height="${12*k}" rx="2" fill="url(#${id}c)" ${st(sw*.8,"")}/>`;
  g+=`<rect x="${x0}" y="${ty-2*k}" width="${18*k}" height="${th+4*k}" rx="3" fill="url(#${id}c)" ${st(sw,"")}/><rect x="${x0+7.5*k}" y="${ty+4*k}" width="${2.6*k}" height="${th-8*k}" fill="#fff" stroke="${S.ink}" stroke-width=".9"/>`;
  /* body */
  g+=`<rect x="${x0+18*k}" y="${ty+2*k}" width="${tl}" height="${th-4*k}" fill="url(#${id})" ${st(sw,"")}/>`;
  /* knurled focusing ring */
  const rx=x0+18*k+tl*.55, rw=30*k; g+=`<rect x="${rx}" y="${ty-1*k}" width="${rw}" height="${th+2*k}" rx="2" fill="url(#${id}c)" ${st(sw,"")}/>`; for(let i=1;i<10;i++) g+=`<line x1="${rx+rw*i/10}" y1="${ty}" x2="${rx+rw*i/10}" y2="${ty+th}" stroke="#868e96" stroke-width="1"/>`;
  /* eyepiece */
  const ex=x0+18*k+tl; g+=`<path d="M${ex} ${ty}H${ex+18*k}Q${ex+26*k} ${ty-4*k} ${ex+26*k} ${ty+4*k}V${ty+th-4*k}Q${ex+26*k} ${ty+th+4*k} ${ex+18*k} ${ty+th}H${ex}Z" fill="#343a40" ${st(sw,"")}/>`;
  g+=`<line x1="${x0+24*k}" y1="${ty+6*k}" x2="${rx-4*k}" y2="${ty+6*k}" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".35"/>`;
  if(sc){ g+=`<g transform="translate(${ex+32*k} ${cy-9*k})">${EQ.eye({w:30*k}).g}</g>`+tx(x0+9*k,ty-16*k,"slit",{fs:10,c:S.ink2})+tx(ex+13*k,ty-12*k,"eyepiece",{fs:10,c:S.ink2}); }
  let H=ty+th+10*k+P, Wt=sc?W:ex+26*k+P;
  if(o.lines){ const sy=H+8, sx0=P+10, sx1=Wt-P-10, nm=v=>sx0+(sx1-sx0)*(v-400)/300;
    g+=tx(sx0,sy,"what you see:",{fs:10,a:"start",c:S.ink2})+`<rect x="${sx0}" y="${sy+6}" width="${sx1-sx0}" height="22" rx="3" fill="#1b2328" ${st(1.4,"")}/>`;
    o.lines.forEach(l=>{ g+=`<rect x="${r1(nm(l.nm)-1.8)}" y="${sy+7}" width="3.6" height="20" fill="${l.c}"/>`; });
    [400,500,600,700].forEach(v=>{ g+=tx(nm(v),sy+40,v,{fs:9})}); H=sy+46+P; }
  return {g,w:Wt,h:H};
};

/* Spectrum tube power supply (the classroom kind): an upright box; the gas tube stands in front of it between two spring clips */
EQ.dischargeTube=function(o={}){
  const sw=SW(o), W=o.w||130, k=W/130, P=sw+3, c=o.c||"#ff6b6b", on=o.on!==false, cx=W/2, bx=P+16*k, bw=W-2*P-32*k, top=P+4*k, bh=210*k, baseY=top+bh, H=baseY+28*k+P+(o.label?18:0), id=uid("dt");
  let g=`<defs>${vgrad(id,"#495057","#212529")}${vgrad(id+"m","#dee2e6","#868e96")}</defs>`;
  /* base and tall box */
  g+=box(P,baseY,W-2*P,22*k,40*k,"#343a40","#495057",sw,"",4);
  g+=`<rect x="${bx}" y="${top}" width="${bw}" height="${bh}" rx="${8*k}" fill="url(#${id})" ${st(sw,"")}/>`;
  g+=`<circle cx="${P+18*k}" cy="${baseY+11*k}" r="${5*k}" fill="${on?"#ff6b6b":"#5c1a1a"}" ${st(1.2,"")}/><rect x="${W-P-34*k}" y="${baseY+5*k}" width="${20*k}" height="${12*k}" rx="3" fill="#f1f3f5" ${st(1.2,"")}/>`;
  /* clips (top and bottom) */
  const ct=top+22*k, cb=baseY-26*k;
  g+=`<rect x="${cx-12*k}" y="${ct-10*k}" width="${24*k}" height="${14*k}" rx="3" fill="url(#${id}m)" ${st(sw*.8,"")}/><rect x="${cx-12*k}" y="${cb-4*k}" width="${24*k}" height="${14*k}" rx="3" fill="url(#${id}m)" ${st(sw*.8,"")}/>`;
  /* tube: metal end caps, bulbs, thin capillary */
  const cw=3.4*k, br=8*k, y1=ct+6*k, y2=cb-2*k;
  if(on) g+=`<rect x="${cx-11*k}" y="${y1+2*br+6*k}" width="${22*k}" height="${y2-y1-4*br-12*k}" rx="${11*k}" fill="${c}" opacity=".35"/>`;
  g+=`<path d="M${cx-cw} ${y1+2*br+4*k}V${y2-2*br-4*k}C${cx-cw} ${y2-2*br} ${cx-br} ${y2-2*br} ${cx-br} ${y2-br}A${br} ${br} 0 0 0 ${cx+br} ${y2-br}C${cx+br} ${y2-2*br} ${cx+cw} ${y2-2*br} ${cx+cw} ${y2-2*br-4*k}V${y1+2*br+4*k}C${cx+cw} ${y1+2*br} ${cx+br} ${y1+2*br} ${cx+br} ${y1+br}A${br} ${br} 0 0 0 ${cx-br} ${y1+br}C${cx-br} ${y1+2*br} ${cx-cw} ${y1+2*br} ${cx-cw} ${y1+2*br+4*k}Z" fill="${on?c:"#f1f3f5"}" fill-opacity="${on?.9:1}" ${st(sw,"")}/>`;
  g+=`<line x1="${cx-cw*.3}" y1="${y1+2*br+8*k}" x2="${cx-cw*.3}" y2="${y2-2*br-8*k}" stroke="#fff" stroke-width="${1.1*k}" opacity=".85"/>`;
  g+=`<rect x="${cx-5*k}" y="${y1-4*k}" width="${10*k}" height="${8*k}" rx="2" fill="#adb5bd" ${st(sw*.7,"")}/><rect x="${cx-5*k}" y="${y2-4*k}" width="${10*k}" height="${8*k}" rx="2" fill="#adb5bd" ${st(sw*.7,"")}/>`;
  if(o.label) g+=tx(cx,baseY+44*k,o.label,{fs:12,w:700});
  return {g,w:W,h:H};
};

/* Smoke detector, side view: mounted under the ceiling; low dome with a ring of vent slots and an LED */
EQ.smokeDetector=function(o={}){
  const sw=SW(o), W=o.w||140, k=W/140, P=sw+3, cx=W/2, ceil=P+4*k, baseH=8*k, domeH=26*k, H=ceil+baseH+domeH+P, id=uid("sd");
  let g=`<defs>${vgrad(id,"#ffffff","#ced4da")}</defs>`;
  if(o.ceiling!==false) g+=`<rect x="0" y="0" width="${W}" height="${ceil}" fill="#e9ecef"/><line x1="0" y1="${ceil}" x2="${W}" y2="${ceil}" stroke="${S.ink2}" stroke-width="1.6"/>`;
  g+=`<rect x="${P+8*k}" y="${ceil}" width="${W-2*P-16*k}" height="${baseH}" rx="2" fill="#f1f3f5" ${st(sw,"")}/>`;
  const d0=ceil+baseH; g+=`<path d="M${P} ${d0}H${W-P}Q${W-P-6*k} ${d0+domeH} ${cx} ${d0+domeH}Q${P+6*k} ${d0+domeH} ${P} ${d0}Z" fill="url(#${id})" ${st(sw,"")}/>`;
  for(let i=0;i<9;i++){ const x=P+16*k+i*(W-2*P-32*k)/8; g+=`<line x1="${x}" y1="${d0+4*k}" x2="${x}" y2="${d0+11*k}" stroke="#868e96" stroke-width="${2.2*k}" stroke-linecap="round"/>`; }
  g+=`<ellipse cx="${cx}" cy="${d0+domeH-4*k}" rx="${14*k}" ry="${3.5*k}" fill="#e9ecef" stroke="${S.ink}" stroke-width="1.2"/><circle cx="${W-P-24*k}" cy="${d0+15*k}" r="${2.6*k}" fill="#e03131"/>`;
  return {g,w:W,h:H};
};

EQ.LIST=["gasOverWater","manometer","chromatography","sepFunnel","buchner","hofmann","spectrophotometer","cathodeRayTube","goldFoil","massSpec","ironRing","wireGauze","clayTriangle","tubeHolder","tubeBrush","splint","cuvette","desiccator","tweezers","faucet","gasValve","beakerTongs","mgRibbon","mgStrips","caTurnings","cuShot","eyewash","safetyShower","fumeHood","apron","fireBlanket","glassBox","distillation","bombCalorimeter","panBalance","geiger","spectroscope","dischargeTube","radiationSign","leadBlock","smokeDetector","candle","matchstick","nail","foil","sodaCan","pack","coin","kettle","glowStick","aerosolCan","scubaTank","hotAirBalloon","lemon","battery","batteryHolder","bulb","lamp","motor","voltmeter","ammeter","condTester","pistonCylinder","gauge","barometer","voltaic","electrolytic","pipet","gasSyringe","strip","pHChart","pHMeter","iceCube","bath","rack","stopper","goggles","magnifier","beaker","flask","roundFlask","volFlask","cylinder","buret","testTube","dropper","dropperBottle","funnel","watchGlass","evapDish","crucible","thermometer","digitalThermometer","ruler","heightChart","balance","syringe","stopwatch","hotplate","burner","ringStand","tongs","wellPlate","calorimeter","cube","rock","balloon","eye","person"];
})();
!function(){const $=window.AS,t=$&&$.LABEQ;if(!t)return;const e={},l="#3b332e",r="#f3f9fc",i="#4f93c9",o=$=>(+$).toFixed(1);e.C={OUT:l,GLASS:r,WATER:"#cbe6f8",SURF:i,RED:"#e03131",BLUE:"#2f6fd6",YEL:"#f5c518"};const f=($,t,e,r={})=>`<path d="${$}" fill="${t}" stroke="${r.st||l}" stroke-width="${o(e*(r.w||1))}" stroke-linecap="round" stroke-linejoin="round"${null!=r.op?` opacity="${r.op}"`:""}/>`,a=($,t,e,r,i,f=l)=>`<line x1="${o($)}" y1="${o(t)}" x2="${o(e)}" y2="${o(r)}" stroke="${f}" stroke-width="${o(i)}" stroke-linecap="round"/>`,n=($,t,e,r,i,f,a,n={})=>`<rect x="${o($)}" y="${o(t)}" width="${o(e)}" height="${o(r)}" rx="${o(i)}" fill="${f}" stroke="${n.st||l}" stroke-width="${o(a*(n.w||1))}"${null!=n.op?` opacity="${n.op}"`:""}/>`;e.pptTube=($,t,e,l,r,i="#f4f1e4",f="#8a979c",a=1.2)=>`<path d="M${o($-e)} ${o(t-l)}V${o(t)}a${o(e)} ${o(e)} 0 0 0 ${o(2*e)} 0V${o(t-l)}Q${o($)} ${o(t-l-2*r)} ${o($-e)} ${o(t-l)}Z" fill="${i}" stroke="${f}" stroke-width="${a}"/>`;const c=($,t,e,l,r)=>{const i=`M${o($)} ${o(t-e)}C${o($+.55*l)} ${o(t-.55*e)} ${o($+.6*l)} ${o(t-.12*e)} ${o($)} ${o(t)}C${o($-.6*l)} ${o(t-.12*e)} ${o($-.55*l)} ${o(t-.55*e)} ${o($)} ${o(t-e)}Z`,a=`M${o($)} ${o(t-.55*e)}C${o($+.28*l)} ${o(t-.32*e)} ${o($+.3*l)} ${o(t-.08*e)} ${o($)} ${o(t)}C${o($-.3*l)} ${o(t-.08*e)} ${o($-.28*l)} ${o(t-.32*e)} ${o($)} ${o(t-.55*e)}Z`;return f(i,"#f6a524",r,{st:"#d9480f"})+`<path d="${a}" fill="#4dabf7" opacity=".9"/>`};e.flame=c;const s={};s.pencil={w:180,h:30,cat:"Everyday objects",name:"Pencil",draw:($,t)=>n(4,8,16,14,3,"#f783ac",t)+n(18,7,12,16,1,"#adb5bd",.9*t)+f("M30 7H140V23H30Z","#fcc419",t)+a(30,15,140,15,1,"#e0a800")+f("M140 7L166 15L140 23Z","#f3d9b1",t)+f("M159 13L166 15L159 17Z","#343a40",.5*t)},s.sneaker={w:160,h:80,cat:"Everyday objects",name:"Shoe",draw($,t){const e=$.c||"#4dabf7",r=$.cd||"#1c7ed6";let i=f("M12 58V30Q12 16 26 16H40Q50 16 54 24L64 38Q96 40 124 46Q144 50 148 62V64H12Z",e,t);i+=f("M12 34Q24 34 28 46Q30 56 26 64H12Z",r,.8*t)+n(14,10,9,12,3,r,.7*t),i+=f("M112 44Q128 46 140 52Q148 56 148 62V64H112Q106 54 112 44Z","#f8f9fa",.8*t),i+=f("M44 18Q50 10 58 14L66 34Q60 34 56 30Z","#a5d8ff",.8*t);const c=[[58,28],[66,35],[76,39],[87,41],[98,43]],s=[[52,36],[62,42],[73,45],[84,47],[95,48]];i+=f(`M${c.map($=>$.join(" ")).join("L")}L${[...s].reverse().map($=>$.join(" ")).join("L")}Z`,"#e7f5ff",.7*t);for(let $=0;$<c.length-1;$++)i+=a(c[$][0],c[$][1],s[$+1][0],s[$+1][1],2.6,"#fff")+a(s[$][0],s[$][1],c[$+1][0],c[$+1][1],2.6,"#fff")+a(c[$][0],c[$][1],s[$+1][0],s[$+1][1],.7,"#868e96");[...c,...s].forEach(([$,e])=>i+=`<circle cx="${$}" cy="${e}" r="1.8" fill="#fff" stroke="${l}" stroke-width="${o(.5*t)}"/>`),i+=f("M56 30Q46 22 44 28Q48 32 56 30Q60 20 66 22Q66 28 56 30","#fff",.6*t)+f("M56 30Q52 38 48 44M56 30Q58 40 60 46","none",.9*t,{st:"#fff"}),i+=f("M30 54Q66 56 104 50","none",2.4*t,{st:"#fff"})+f("M12 58V30Q12 16 26 16H40Q50 16 54 24L64 38Q96 40 124 46Q144 50 148 62V64H12Z","none",t),i+=n(8,62,144,9,4,"#f8f9fa",t)+f("M10 71H150Q150 76 144 76H16Q10 76 10 71Z","#495057",.9*t);for(let $=20;$<146;$+=10)i+=a($,71.5,$+4,75.5,1,"#adb5bd");return i}},s.planet={w:130,h:90,cat:"Everyday objects",name:"Planet",draw:($,t)=>`<ellipse cx="65" cy="45" rx="60" ry="14" fill="none" stroke="${l}" stroke-width="${o(3.2*t)}"/><ellipse cx="65" cy="45" rx="60" ry="14" fill="none" stroke="#e9c46a" stroke-width="${o(2*t)}"/><circle cx="65" cy="45" r="34" fill="${$.c||"#f4a261"}" stroke="${l}" stroke-width="${o(t)}"/>`+a(36,36,94,36,3,"rgba(255,255,255,.3)")+`<path d="M5 45A60 14 0 0 0 125 45" fill="none" stroke="${l}" stroke-width="${o(3.2*t)}"/><path d="M5 45A60 14 0 0 0 125 45" fill="none" stroke="#e9c46a" stroke-width="${o(2*t)}"/>`},s.rocket={w:70,h:160,cat:"Everyday objects",name:"Rocket",draw($,t){let e=$.fire?c(35,154,-30,20,t).replace(/^/,""):"";return $.fire&&(e=`<g transform="translate(0,300) scale(1,-1)">${c(35,154,30,22,t)}</g>`),e+f("M18 120L4 144H22Z M52 120L66 144H48Z","#e03131",t)+f("M35 4C52 20 52 60 52 130H18C18 60 18 20 35 4Z","#f1f3f5",t)+f("M35 4C45 12 49 24 50 34H20C21 24 25 12 35 4Z","#e03131",t)+`<circle cx="35" cy="62" r="9" fill="#a5d8ff" stroke="${l}" stroke-width="${o(t)}"/>`+n(22,130,26,10,2,"#868e96",t)}},s.skateboard={w:170,h:50,cat:"Everyday objects",name:"Skateboard",draw:($,t)=>f("M6 14Q10 24 22 24H148Q160 24 164 14L158 12Q154 18 146 18H24Q16 18 12 12Z",$.c||"#7048e8",t)+n(36,24,18,6,2,"#adb5bd",.8*t)+n(116,24,18,6,2,"#adb5bd",.8*t)+`<circle cx="38" cy="36" r="8" fill="#fff3bf" stroke="${l}" stroke-width="${o(t)}"/><circle cx="52" cy="36" r="8" fill="#fff3bf" stroke="${l}" stroke-width="${o(t)}"/><circle cx="118" cy="36" r="8" fill="#fff3bf" stroke="${l}" stroke-width="${o(t)}"/><circle cx="132" cy="36" r="8" fill="#fff3bf" stroke="${l}" stroke-width="${o(t)}"/>`},s.incline={w:220,h:130,cat:"Everyday objects",name:"Inclined plane",draw($,t){const e=[14,112],r=[194,112],i=[194,30],n=[12,-9],c=($,t)=>`${o($[0])} ${o($[1])}`,s=($,t,e=1)=>[$[0]+t[0]*e,$[1]+t[1]*e];let d='<ellipse cx="110" cy="116" rx="104" ry="5" fill="#000" opacity=".08"/>';d+=f(`M${c(e)}L${c(i)}L${c(s(i,n))}L${c(s(e,n))}Z`,"#e8bf86",t),d+=f(`M${c(i)}L${c(s(i,n))}L${c(s(r,n))}L${c(r)}Z`,"#b98445",t),d+=f(`M${c(e)}L${c(r)}L${c(i)}Z`,"#d9a86c",t),[[.25,.5],[.45,.72],[.62,.4]].forEach(([$,t])=>{const e=14+180*$,l=112-82*$;d+=f(`M${o(e)} ${o(l+4)}Q${o(e+20)} ${o(l+10+10*t)} ${o(e+42)} ${o(Math.min(110,l+8+30*t))}`,"none",.9,{st:"#b98445",op:.7})});for(let $=1;$<6;$++){const t=s(e,[180*$/6,-82*$/6]);d+=a(t[0],t[1],t[0]+n[0],t[1]+n[1],.8,"#c99a5e")}const h=Math.atan2(82,180);d+=f(`M${o(e[0]+34)} ${e[1]}A34 34 0 0 0 ${o(e[0]+34*Math.cos(h))} ${o(e[1]-34*Math.sin(h))}`,"none",1.3,{st:"#5c3d1e"})+(($,t,e,r,i={})=>`<text x="${o($)}" y="${o(t)}" text-anchor="${i.a||"middle"}" font-family="InterSupSub,Inter,Arial" font-size="${r}" font-weight="${i.w||700}" fill="${i.c||l}">${e}</text>`)(e[0]+44,e[1]-6,"θ",11,{w:700,c:"#5c3d1e",a:"start"});const L=[Math.cos(h),-Math.sin(h)],p=[-Math.sin(h),-Math.cos(h)],u=s(e,[.25*n[0],.25*n[1]]),M=s(u,L,196*(null==$.at?.52:$.at)),k=s(M,L,-20),w=s(M,L,20),x=s(w,p,30),y=s(k,p,30),b=[.55*n[0],.55*n[1]],g=$.c||"#4dabf7";d+=f(`M${c(y)}L${c(x)}L${c(s(x,b))}L${c(s(y,b))}Z`,"#a5d8ff",t)+f(`M${c(w)}L${c(x)}L${c(s(x,b))}L${c(s(w,b))}Z`,"#1c7ed6",t)+f(`M${c(k)}L${c(w)}L${c(x)}L${c(y)}Z`,g,t);const m=s(s(k,L,5),p,6),Q=s(s(k,L,5),p,25);return d+=a(m[0],m[1],Q[0],Q[1],2.4,"rgba(255,255,255,.6)"),d}};const d=($,e)=>{t[e]=function(t={}){const e=s[$],l=t.sw||2.2;return{g:e.draw(t,l),w:e.w,h:e.h}},t.LIST&&!t.LIST.includes(e)&&t.LIST.push(e)};d("pencil","pencil"),d("sneaker","shoe"),d("planet","planet"),d("rocket","rocket"),d("skateboard","skateboard"),d("incline","incline")}(),function(){const $=window.AS,t=$&&$.LABEQ;if(!t||t.mug)return;const e=t.S,l=e.ink,r=$=>Math.round(10*$)/10;let i=2.2,o=[],f=0;const a=($,t)=>"#"+[1,3,5].map(e=>{const l=parseInt($.slice(e,e+2),16);return Math.round(t<1?l*t:l+(255-l)*Math.min(1,t-1)).toString(16).padStart(2,"0")}).join(""),n=($=1)=>`stroke="${l}" stroke-width="${r(i*$*10)/10}" stroke-linejoin="round" stroke-linecap="round"`,c=($,t,e,l="")=>`<path d="${$}" fill="${t||"none"}" ${0===e?"":n(e)} ${l}/>`,s=($,t,e,l)=>`<path d="${$}" fill="none" stroke="${t}" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round"${l?` opacity="${l}"`:""}/>`,d=($,t,e,l,i,o,f)=>`<rect x="${r($)}" y="${r(t)}" width="${r(e)}" height="${r(l)}" rx="${i}" fill="${o}" ${0===f?"":n(f)}/>`,h=($,t,e,l,i,o)=>`<ellipse cx="${r($)}" cy="${r(t)}" rx="${r(e)}" ry="${r(l)}" fill="${i}" ${0===o?"":n(o)}/>`,L=($,t,e,i,o,f="")=>`<text x="${r($)}" y="${r(t)}" font-family="InterSupSub,Inter,Arial,sans-serif" font-size="${i}" font-weight="700" fill="${o||l}" text-anchor="middle" ${f}>${e}</text>`,p=($,t,e)=>{const l="ob"+ ++f;return o.push(`<linearGradient id="${l}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${$}"/><stop offset=".4" stop-color="${t}"/><stop offset="1" stop-color="${e||$}"/></linearGradient>`),`url(#${l})`},u=($,t)=>{const e="ob"+ ++f;return o.push(`<linearGradient id="${e}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${$}"/><stop offset="1" stop-color="${t}"/></linearGradient>`),`url(#${e})`},M=($,t)=>{const e="ob"+ ++f;return o.push(`<radialGradient id="${e}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${$}"/><stop offset="1" stop-color="${t}"/></radialGradient>`),`url(#${e})`},k=()=>p("#adb5bd","#f8f9fa","#868e96"),w=()=>p(e.glassL,e.glassM,e.glassR),x=()=>p(e.waterL,e.waterM,e.waterR),y=()=>u("#e0b27a","#c4915a"),b=$=>p(a($,.82),a($,1.25),a($,.78)),g=($,t,e,l=5)=>s(`M${$} ${t}V${e}`,"#fff",l,.8)+s(`M${$} ${e+2.2*l}v${.6*l}`,"#fff",l,.8),m=($,t,e=24)=>$.map(($,l)=>s(`M${$} ${t}q${l%2?6:-6} ${-e/4} 0 ${-e/2}t0 ${-e/2}`,"#adb5bd",2.6,.9)).join(""),Q=($,t,e,l,r,i,o)=>{const a=(t-$)/2,n=($+t)/2,d=o.ry||.2*a,L=e+(null==o.ly?.9*d:o.ly),p=(L-e)/(i-e),u=$+(l-$)*p,M=t+(r-t)*p,k=o.r||8;return{back:h(n,e,a,d,o.inside)+(o.liquid?`<clipPath id="obc${++f}"><ellipse cx="${n}" cy="${e}" rx="${a-1}" ry="${d-.5}"/></clipPath><g clip-path="url(#obc${f})">${h(n,L,(M-u)/2-1.5,.95*d,o.liquid,.5)}${s(`M${n-.5*a} ${L-.45*d}q${.3*a} ${.35*-d} ${.62*a} ${.2*-d}`,"#fff",2.4,.5)}</g>`:""),front:c(`M${$} ${e}A${a} ${d} 0 0 0 ${t} ${e}L${r} ${i-k}Q${r-1} ${i} ${r-k-1} ${i+1.5}Q${(l+r)/2} ${i+5} ${l+k+1} ${i+1.5}Q${l+1} ${i} ${l} ${i-k}Z`,o.fill)+(o.lip?s(`M${$} ${e+2.4}A${a} ${d} 0 0 0 ${t} ${e+2.4}`,"#fff",2.6,.75):"")}},Z=($,t,e,l,i,o,f,a=4)=>c(`M${$} ${t+2}L${r($+.75*i)} ${t-i}H${r($+e-.75*i)}L${$+e} ${t+2}Z`,f)+d($,t,e,l,a,o),V={},H=($,e,l,r,f,a,n)=>{V[$]={cat:e,name:l},t[$]=function($={}){const t=($.w||r)/r;i=($.sw||2.2)/t,o=[];const e=a($),l="function"==typeof f?f($):f,c=$=>`<g transform="scale(${Math.round(1e4*t)/1e4})">${$}</g>`,s=o.length?`<defs>${o.join("")}</defs>`:"",d={w:r*t,h:l*t};return"string"==typeof e?d.g=c(s+e):(d.back=c(s+e.back),d.front=c(e.front),d.g=c(s+e.back+(e.mid||"")+e.front)),n&&Object.entries(n).forEach(([$,e])=>{d[$]=Array.isArray(e)?e.map($=>$*t):e*t}),d},t.LIST&&!t.LIST.includes($)&&t.LIST.push($)};t.CAT=Object.assign(t.CAT||{},V);const C="Kitchen and home",v="Lab equipment",q="Tools and materials",j="Places and machines";H("mug",C,"Coffee mug",132,134,$=>{const t=$.c||"#3bb8d0",e=Q(12,94,36,16,90,122,{fill:b(t),inside:"#f1f3f5",liquid:!1===$.liquid?null:$.liquid||"#6b4226",ly:5,r:12,lip:1}),o="M88 56C126 44 130 104 86 100";return{back:`<path d="${o}" fill="none" stroke="${l}" stroke-width="${r(12+2*i)}" stroke-linecap="round"/><path d="${o}" fill="none" stroke="${a(t,.92)}" stroke-width="12" stroke-linecap="round"/>`+(!1===$.steam||!1===$.liquid?"":m([38,54,70],24,18))+e.back,front:e.front+s("M24 60V96","#fff",5,.55)+s("M24 107v2","#fff",5,.55)}},{mouth:[53,36],base:122}),H("foamCup",C,"Foam cup",104,130,$=>{const t=Q(8,96,22,22,82,122,{fill:p("#e6e1d8","#ffffff","#ddd6ca"),inside:"#efeae0",liquid:$.liquid||null,ly:6,r:6,lip:1});let e=t.front;return[[20,62],[33,90],[62,50],[78,70],[50,104],[70,98],[84,46],[26,44],[44,72]].forEach(([$,t])=>e+=`<circle cx="${$}" cy="${t}" r="1.5" fill="#cfc7b8"/>`),e+=s("M22 46L30 104","#fff",4,.9),$.label&&(e+=L(52,82,$.label,14)),$.lid&&(e+=c("M4 20V14Q4 8 14 7H90Q100 8 100 14V20A48 9 0 0 1 4 20Z",p("#dee2e6","#ffffff","#ced4da"))+h(52,9,38,4.5,"#f8f9fa",.7)),{back:t.back,front:e}},{mouth:[52,22],base:123});const A={metal:"#ced4da",copper:"#d2763a",plastic:"#74b3ea",wood:"#d9a86c"};H("spoon",C,"Spoon",40,176,$=>{const t=$.c||A[$.kind||"metal"];let e=b(t);if($.heat>0){const l="ob"+ ++f,i=Math.max(0,1-$.heat);o.push(`<linearGradient id="${l}" gradientUnits="userSpaceOnUse" x1="0" y1="5" x2="0" y2="172"><stop offset="${r(100*Math.max(0,i-.12))}%" stop-color="${a(t,1.1)}"/><stop offset="${r(100*Math.min(1,i+.1))}%" stop-color="#ff8a3d"/><stop offset="${r(100*Math.min(1,i+.4))}%" stop-color="#E00000"/></linearGradient>`),e=`url(#${l})`}return c("M20 172C8 172 5 158 7 146C9 134 14 129 16.5 120L15 16Q14 5 20 5Q26 5 25 16L23.5 120C26 129 31 134 33 146C35 158 32 172 20 172Z",e)+h(20,151,8.5,13.5,"#000",0).replace('fill="#000"','fill="#000" opacity=".1"')+s("M13.5 146Q14 139 17 135","#fff",3,.8)+s("M18.6 18V104","#fff",2,.65)},{tip:[20,5],bowl:[20,151]}),H("pot",C,"Cooking pot",206,128,$=>{const t=Q(34,172,38,36,170,120,{fill:k(),inside:"#ced4da",liquid:!1===$.liquid?null:$.liquid||"#bfe0f5",ly:7,ry:13,r:12,lip:1}),e=$=>`<path d="${$}" fill="none" stroke="${l}" stroke-width="${r(8+2*i)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${$}" fill="none" stroke="#343a40" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;let o=t.front+g(48,62,98,6);return $.lid&&(o+=c("M30 36Q40 16 103 15Q166 16 176 36A73 14 0 0 1 30 36Z",k())+d(92,4,22,13,5,"#343a40")),{back:e("M36 60H14V74H36")+e("M170 60H192V74H170")+($.steam?m([80,103,126],26,22):"")+t.back,front:o}},{mouth:[103,38],base:122}),H("stove",C,"Stove burner",220,64,$=>{let t=d(24,9,7,24,2,"#495057",.9)+d(189,9,7,24,2,"#495057",.9)+d(8,34,204,24,5,u("#495057","#343a40"))+d(6,28,208,9,3,"#6c757d");return!1!==$.on&&[46,78,110,142,174].forEach($=>t+=c(`M${$-7} 27Q${$-9} 16 ${$} 6Q${$+9} 16 ${$+7} 27Z`,"#4c6ef5",.6)+c(`M${$-3} 27Q${$-4} 20 ${$} 15Q${$+4} 20 ${$+3} 27Z`,"#d0ebff",0)),t+d(36,24,148,6,3,"#343a40",.8)+h(40,47,7,7,"#dee2e6",.8)+s("M40 47V42",l,2)+h(180,47,7,7,"#dee2e6",.8)+s("M180 47V42",l,2)},{top:8}),H("drinkGlass",C,"Drinking glass",84,122,$=>{const t=null==$.fill?.75:$.fill,l=114-96*t,i=$.liquid||null,n="ob"+ ++f,h="M8 10L17 108Q18 115 25 115H59Q66 115 67 108L76 10";let L=c(h+"Z",w(),0);return o.push(`<clipPath id="${n}"><path d="${h}Z"/></clipPath>`),t>0&&(L+=`<g clip-path="url(#${n})"><path d="M0 ${l-2}Q42 ${l+4} 84 ${l-2}V122H0Z" fill="${i||x()}"/><path d="M0 ${l-2}Q42 ${l+4} 84 ${l-2}" fill="none" stroke="${i?a(i,.7):e.waterLine}" stroke-width="1.8"/></g>`),$.ice&&[[30,l+8,-10],[52,l+6,14]].forEach(([$,t,e])=>L+=`<rect x="${$-9}" y="${r(t-9)}" width="18" height="18" rx="4" transform="rotate(${e} ${$} ${r(t)})" fill="#e3f3ff" stroke="#4dabf7" stroke-width="1.6"/>`),L+c(h)+d(4,6.5,76,6,3,e.rim)+s("M18 24L24 84","#fff",5,.85)+s("M25 95l.4 4","#fff",5,.85)},{base:115}),H("iceBlock",C,"Block of ice",126,98,$=>Z(8,24,110,68,16,u("#dff2ff","#b0dcf9"),"#f4fbff",6)+s("M20 38V60","#fff",6,.9)+s("M20 72v3","#fff",6,.9)+s("M46 34l10 12-6 10 12 10M92 52l-8 10 6 10","#8ecdf5",1.8)+($.label?L(63,66,$.label,16,"#1c5d8c"):""),{base:92}),H("sugarCube",C,"Sugar cube",48,52,$=>{let t=Z(5,13,38,34,8,"#fbfaf7","#ffffff",3);return[[12,22],[21,19],[33,24],[15,33],[27,30],[37,36],[11,41],[24,40],[33,42]].forEach(([$,e],l)=>t+=`<rect x="${$-1}" y="${e-1}" width="3" height="3" fill="${l%2?"#cfc7b8":"#e3ddd2"}"/>`),t},{base:47}),H("butter",C,"Pat of butter",60,32,()=>Z(5,12,50,15,8,"#ffe066","#fff3bf",3)+s("M12 17h14","#fff",3,.8),{base:27}),H("apple",C,"Apple",90,98,$=>c("M45 28C32 14 6 22 8 52C10 80 30 94 45 88C60 94 80 80 82 52C84 22 58 14 45 28Z",M($.cut?"#fff8e1":"#ff8787",$.cut?"#f3dca2":$.c||"#c92a2a"))+($.cut?h(45,58,12,18,"#e9cf8f",.6)+h(41,56,2.6,5,"#5c3d1e",0)+h(49,62,2.6,5,"#5c3d1e",0):s("M20 46Q20 34 30 30","#fff",5,.7))+s("M45 28Q44 14 50 6","#5c3d1e",4.5)+c("M49 16Q60 2 76 10Q66 24 49 16Z","#69b34c",.8)),H("jar",C,"Jar",92,124,$=>{const t="M16 26V30Q8 34 8 46V106Q8 116 18 116H74Q84 116 84 106V46Q84 34 76 30V26",i=$.fill||0,a="ob"+ ++f;return o.push(`<clipPath id="${a}"><path d="${t}Z"/></clipPath>`),{back:c(t+"Z",w(),0)+(i?`<g clip-path="url(#${a})"><path d="M0 ${r(114-82*i)}Q46 ${r(120-82*i)} 92 ${r(114-82*i)}V122H0Z" fill="${$.liquid||x()}"/></g>`:""),front:c(t)+g(18,52,88)+(!1===$.lid?d(12,20,68,6,3,e.rim):d(12,8,68,18,4,p("#868e96","#dee2e6","#6c757d"))+s("M24 12V22M34 12V22M46 12V22M58 12V22M68 12V22",l,1.2,.5))}},{base:116}),H("bottle",C,"Plastic bottle",74,176,$=>{const t="M28 20V34C28 48 8 50 8 74V156Q8 168 18 168H56Q66 168 66 156V74C66 50 46 48 46 34V20",i=null==$.fill?.6:$.fill,n=166-116*i,h="ob"+ ++f;o.push(`<clipPath id="${h}"><path d="${t}Z"/></clipPath>`);let p=c(t+"Z",$.c?b($.c):w(),0)+(i?`<g clip-path="url(#${h})"><path d="M0 ${r(n-2)}Q37 ${r(n+3)} 74 ${r(n-2)}V176H0Z" fill="${$.liquid||x()}"/><path d="M0 ${r(n-2)}Q37 ${r(n+3)} 74 ${r(n-2)}" fill="none" stroke="${$.liquid?a($.liquid,.7):e.waterLine}" stroke-width="1.8"/></g>`:"");return $.label&&(p+=d(8,92,58,36,0,"#fffdf7",.8)+L(37,115,$.label,$.lfs||14)),p+=c(t)+s("M10 152Q37 158 64 152",l,1.2,.4)+g(17,76,$.label?84:130,4.5),p+(!1===$.cap?d(24,15,26,6,3,e.rim):d(25,5,24,16,3,$.capC||"#e03131")+s("M31 9v8M37 9v8M43 9v8","#fff",1.6,.6))},{mouth:[37,18],base:168}),H("refrigerator",C,"Refrigerator",112,206,$=>{let t=d(18,194,14,8,2,"#343a40",.8)+d(80,194,14,8,2,"#343a40",.8);return $.open?(t+=d(8,6,96,190,6,"#f8f9fa")+d(16,64,80,124,3,"#dbeefb",.8)+s("M16 104H96M16 146H96",l,2.2)+d(8,6,96,52,6,p("#dee2e6","#fff","#ced4da"))+d(16,20,6,26,3,"#868e96",.7)+h(56,72,8,4,"#fff3bf",.6),t):t+d(8,6,96,190,8,p("#dee2e6","#ffffff","#ced4da"))+s("M8 62H104",l,2.6)+d(17,24,7,28,3,"#868e96",.7)+d(17,72,7,44,3,"#868e96",.7)+s("M92 76V170","#fff",4,.9)}),H("flashlight",C,"Flashlight",176,66,$=>($.on?c("M132 6L174 -2V68L132 60Z","#fff3bf",0,'opacity=".9"'):"")+d(6,20,84,26,6,p("#343a40","#6c757d","#343a40"))+c("M88 18L112 6H128V60H112L88 48Z",k())+d(126,4,8,58,3,$.on?"#ffe066":"#dcecf4")+d(42,15,22,8,3,"#e03131",.9)+s("M14 26v14M22 26v14M30 26v14",l,1.8,.7)+s("M116 14H122","#fff",3,.8),{lens:[134,33]}),H("knife",C,"Knife",190,38,()=>c("M68 8H168Q186 14 182 24Q150 30 68 28Z",u("#f8f9fa","#adb5bd"))+s("M74 23Q140 25 176 21","#868e96",1.4)+d(6,7,66,22,7,u("#6c757d","#343a40"))+h(22,18,2.6,2.6,"#dee2e6",.5)+h(39,18,2.6,2.6,"#dee2e6",.5)+h(56,18,2.6,2.6,"#dee2e6",.5)),H("campfire",C,"Campfire",130,122,$=>{const t=$=>`<g transform="rotate(${$} 65 98)">${d(12,90,106,16,8,y())}${h(14,98,5,7,"#f1d3a5",.8)}</g>`;return t(12)+t(-12)+(!1===$.lit?"":c("M65 98C36 98 30 72 44 52C46 64 54 64 54 56C54 36 62 26 72 10C72 32 96 44 94 72C92 90 82 98 65 98Z",u("#ffa94d","#f03e3e"))+c("M66 96C52 96 50 80 60 66C62 74 66 72 68 62C80 74 82 96 66 96Z","#ffe066",.6))}),H("plant",C,"Potted plant",100,138,$=>s("M50 98V40","#3f8f3a",5)+c("M50 72C24 74 14 58 14 44C36 42 50 52 50 72Z",$.c||"#69b34c",.8)+c("M50 60C76 62 88 46 88 30C64 28 50 40 50 60Z",$.c||"#7cc25d",.8)+c("M50 42C38 30 40 14 50 6C60 14 62 30 50 42Z",$.c||"#8ccf6b",.8)+d(20,90,60,12,3,u("#e8855a","#c9623a"))+c("M25 102H75L68 130H32Z",p("#c9623a","#ee9a72","#b9552f"))),H("washBottle",v,"Wash bottle",128,166,$=>{const t="M58 54Q44 58 44 76V148Q44 158 54 158H104Q114 158 114 148V76Q114 58 100 54Z",e="ob"+ ++f;o.push(`<clipPath id="${e}"><path d="${t}"/></clipPath>`);const a=null==$.fill?84:156-84*$.fill;return c(t,p("#e9f2f6","#ffffff","#dbe7ed"),0)+`<g clip-path="url(#${e})"><path d="M40 ${r(a-2)}Q79 ${r(a+3)} 118 ${r(a-2)}V166H40Z" fill="${$.liquid||x()}"/><path d="M79 54V150" stroke="#c0dbe8" stroke-width="5"/></g>`+c(t)+`<path d="${n="M79 34V22Q79 12 68 14L16 32L8 46"}" fill="none" stroke="${l}" stroke-width="${r(5+2*i)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${n}" fill="none" stroke="#e03131" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`+d(60,34,38,20,4,p("#c92a2a","#ff6b6b","#a51d1d"))+(!1===$.label?"":d(54,104,50,28,2,"#fffdf7",.8)+L(79,123,$.label||"water",14))+g(53,76,96,4.5)+($.squirt?s("M5 54L-2 74","#3f8fd0",3.4)+h(-4,82,2.4,3.4,"#3f8fd0",0):"");var n},{tip:[8,46],base:158}),H("condenser",v,"Condenser",240,$=>84,$=>{const t=($,t,e)=>d($-5,Math.min(t,e),10,Math.abs(e-t),2,w(),.9);let r=t(66,46,74)+t(174,10,38)+d(4,36,232,12,5,$.vapor?"#dbe4ea":e.glassM)+d(38,24,164,36,14,x())+d(38,24,164,36,14,"none")+`<rect x="30" y="37" width="180" height="10" fill="#f8fbfd" stroke="${l}" stroke-width="1.2"/>`+s("M54 30H150","#fff",4,.85)+s("M160 30h4","#fff",4,.85);return!1!==$.drops&&[70,104,138,172].forEach(($,t)=>r+=h($,44.5,3,1.8,"#3f8fd0",0)),$.labels&&(r+=L(66,83,"water in",10)+L(174,8,"water out",10)),r},{inlet:[4,42],outlet:[236,42],waterIn:[66,74],waterOut:[174,10]}),H("scoopula",v,"Scoopula",174,30,$=>c("M8 15Q10 6 28 6L148 8Q166 9 168 15Q166 21 148 22L28 24Q10 24 8 15Z",u("#f8f9fa","#adb5bd"))+s("M16 15Q20 11 34 11H136","#868e96",1.6,.8)+($.solid?c("M14 9Q28 -4 46 8Z",$.solid,.8):"")),H("weighBoat",v,"Weighing boat",112,46,$=>($.solid?c("M28 20Q42 4 56 6Q72 4 84 20Z",$.solid,.8):"")+c("M6 16H106L90 40H22Z",u("#ffffff","#e3e7ea"))+d(3,13.5,106,5.5,2.7,"#f8f9fa")+s("M22 26L28 35","#ced4da",2),{base:40}),H("filterPaper",v,"Filter paper",88,84,$=>$.cone?c("M6 10H82L44 76Z",u("#fffdf7","#efe9dc"))+c("M44 76L62 10H82Z","#e6dfcf",.7)+($.solid?c("M22 38Q44 30 66 38L44 76Z",$.solid,.7):"")+s("M18 18L34 46","#fff",4):h(44,42,38,38,"#fffdf7")+s("M44 4V80M6 42H82","#d8d1c5",1.6)+($.solid?h(44,42,18,15,$.solid,.7):"")),H("reagentBottle",v,"Reagent bottle",92,136,$=>{const t="M34 30V38C34 48 10 46 10 66V118Q10 128 20 128H72Q82 128 82 118V66C82 46 58 48 58 38V30",l="ob"+ ++f,i=null==$.fill?.65:$.fill,a=126-76*i,n=$.liquid||$.solid;o.push(`<clipPath id="${l}"><path d="${t}Z"/></clipPath>`);let s=c(t+"Z",$.c?b($.c):w(),0)+(i?`<g clip-path="url(#${l})"><path d="${$.solid?`M0 ${r(a+4)}Q46 ${r(a-8)} 92 ${r(a+4)}`:`M0 ${r(a-2)}Q46 ${r(a+4)} 92 ${r(a-2)}`}V136H0Z" fill="${n||x()}"/></g>`:"")+c(t);return s+=d(18,76,56,36,2,"#fffdf7",.8)+L(46,99,$.label||"",$.lfs||15)+g(18,60,68,4),s+(!1===$.stopper?d(29,26,34,6,3,e.rim):d(28,18,36,13,3,"#343a40")+d(33,7,26,13,4,"#495057"))},{base:128}),H("mortar",v,"Mortar and pestle",140,116,$=>{const t=Q(12,120,46,34,98,102,{fill:p("#e6e1d8","#ffffff","#d8d1c5"),inside:"#efeae0",liquid:$.solid||null,ly:8,ry:13,r:16,lip:1}),e=`<g transform="rotate(32 76 54)">${d(69,-2,15,44,7,p("#e6e1d8","#ffffff","#d8d1c5"))}${c("M65 36H88Q94 56 76.5 60Q59 56 65 36Z",p("#e6e1d8","#ffffff","#d8d1c5"))}</g>`;return{back:t.back,mid:!1===$.pestle?"":e,front:t.front+c("M40 101H92L98 111H34Z","#efeae0")+s("M26 66Q30 82 40 92","#fff",5,.9)}},{base:111}),H("petriDish",v,"Petri dish",132,40,$=>{h(66,26,58,11,w()),$.solid&&h(66,25,34,6,$.solid,.6);return c("M8 14V26A58 11 0 0 0 124 26V14",w())+h(66,14,58,11,"#f5fafc")+($.solid?h(66,15,34,5.5,$.solid,.6):"")+($.liquid?h(66,16,50,8,$.liquid,.4):"")+s("M20 24V28","#fff",4,.9)+s("M30 9Q46 5 62 5","#fff",2.6,.9)}),H("metalBlock",v,"Metal block",104,96,$=>{const t=$.c||"#9aa3ab",e=$.dark||.3*parseInt(t.slice(1,3),16)+.59*parseInt(t.slice(3,5),16)+.11*parseInt(t.slice(5,7),16)>150;return Z(6,22,92,68,15,u(a(t,1.18),a(t,.88)),a(t,1.5))+($.glow?d(6,22,92,68,4,"#ff4d00",0).replace("/>",` opacity="${r(.45*$.glow*10)/10}"/>`):"")+s("M17 34V56","#fff",5,.5)+s("M17 67v2","#fff",5,.5)+($.label?L(52,$.sub?58:65,$.label,26,e?l:"#fff"):"")+($.sub?L(52,77,$.sub,13,e?l:"#fff"):"")},{base:90,top:[52,15]}),H("heatBlock",v,"Heating block",210,92,$=>{let t=c("M8 24L20 10H190L202 24Z","#adb5bd")+d(8,24,194,60,6,u("#6c757d","#495057"));const r=$.holes||3;for(let $=0;$<r;$++)t+=h(105+50*($-(r-1)/2),17,13,4,"#212529",.9);return t+d(26,46,70,24,3,e.lcd,.9)+L(61,64,$.label||"100 °C",15,e.lcdInk)+h(174,58,8,8,!1===$.on?"#adb5bd":"#e03131",.9)+h(148,58,8,8,"#dee2e6",.9)+s("M148 58V52",l,2.2)},{base:84}),H("powder",v,"Pile of powder",118,48,$=>{const t=$.c||"#ffffff",e=$.big?4.2:2;let l=c("M6 42Q24 38 38 22Q52 4 66 8Q80 14 90 28Q100 39 112 42Z",u(a(t,1.12),a(t,.88)));for(let i=0;i<($.big?15:26);i++){const o=26+64*(.618*i%1),f=42-32*Math.exp(-Math.pow((o-59)/24,2)),n=Math.min($.big?35:39.5,f+4+.37*i%1*Math.max(0,34-f));l+=$.big?`<rect x="${r(o-e)}" y="${r(n-e/2)}" width="${2*e}" height="${2*e}" rx="1" transform="rotate(${37*i%90} ${r(o)} ${r(n+2)})" fill="${a(t,1.35)}" stroke="${a(t,.6)}" stroke-width="1"/>`:`<circle cx="${r(o)}" cy="${r(n)}" r="${.7*e}" fill="${a(t,i%2?.7:1.4)}"/>`}return l},{base:42}),H("gasTank",v,"Gas cylinder",80,206,$=>{const t=$.c||"#2f6fd6";return d(31,14,18,16,3,"#adb5bd")+d(20,6,40,9,4,"#495057")+d(48,18,18,8,3,"#adb5bd",.9)+c("M10 66C10 42 24 32 40 30C56 32 70 42 70 66V188Q70 198 60 198H20Q10 198 10 188Z",b(t))+s("M20 66V150","#fff",6,.55)+s("M20 164v3","#fff",6,.55)+($.label?d(18,92,44,34,3,"#fffdf7",.8)+L(40,115,$.label,$.lfs||17):"")},{outlet:[66,22],base:198}),H("vacuumPump",v,"Vacuum pump",164,96,$=>d(22,80,24,10,2,"#343a40",.8)+d(118,80,24,10,2,"#343a40",.8)+d(10,30,86,52,8,u("#5c8fe6",e.blue))+s("M24 40v32M36 40v32M48 40v32M60 40v32M72 40v32",e.blueDark,3)+d(94,20,60,62,8,u("#adb5bd","#868e96"))+d(112,6,12,16,3,"#dee2e6")+h(124,50,17,17,"#fff")+s(!1===$.on?"M124 50L114 42":"M124 50L136 42",e.red,3)+h(124,50,2.6,2.6,l,0)+h(103,30,4,4,!1===$.on?"#ced4da":"#40c057",.7),{port:[118,6],base:90}),H("bellJar",v,"Vacuum chamber",196,206,$=>{const t="M22 180V86C22 40 60 24 98 24C136 24 174 40 174 86V180";return{back:c(t+"Z",w(),0)+c(t),front:g(40,92,140,7)+s("M54 58Q64 46 78 42","#fff",6,.8)+h(98,16,9,9,w())+d(12,178,172,8,3,"#343a40",.8)+c("M6 188H190V194Q190 200 184 200H12Q6 200 6 194Z",u("#adb5bd","#6c757d"))}},{floor:178,base:200}),H("bikePump",v,"Bicycle pump",96,206,$=>{const t=10+60*($.push||0);return s("M66 184Q92 184 90 150Q88 120 76 116",l,8)+s("M66 184Q92 184 90 150Q88 120 76 116","#6c757d",4.4)+d(45,t+8,8,90,2,k())+d(16,t,66,13,6,u("#495057","#212529"))+d(36,88,26,100,5,b($.c||e.red))+d(33,82,32,10,3,"#343a40")+s("M43 100V160","#fff",4,.55)+c("M14 188H84L92 200H6Z",u("#868e96","#495057"))}),H("knifeSwitch",v,"Switch",136,94,$=>'<g transform="translate(0 30)">'+d(6,42,124,16,4,y())+d(24,28,14,16,2,"#d9822b")+d(98,28,14,16,2,"#d9822b")+($.closed?d(26,24,92,7,3,"#e8a35a")+d(112,20,20,13,5,"#343a40"):`<g transform="rotate(-32 31 30)">${d(26,24,92,7,3,"#e8a35a")}${d(112,20,20,13,5,"#343a40")}</g>`)+h(31,34,3.4,3.4,"#8a4b12",.6)+"</g>",{left:[31,72],right:[105,72]}),H("stirRod",v,"Stirring rod",22,150,()=>d(6,5,10,140,5,w())+s("M9 16V110","#fff",2.6,.95)),H("vial",v,"Sample vial",50,86,$=>{const t=null==$.fill?.6:$.fill,e=78-50*t,l=$.liquid||$.solid;return c("M8 24V70Q8 78 16 78H34Q42 78 42 70V24Z",w(),0)+(t?`<path d="M8 ${r(e)}Q25 ${r(e+($.solid?-6:4))} 42 ${r(e)}V70Q42 78 34 78H16Q8 78 8 70Z" fill="${l||x()}"/>`:"")+c("M8 24V70Q8 78 16 78H34Q42 78 42 70V24Z")+s("M15 34V60","#fff",3.6,.85)+d(5,7,40,17,4,$.cap||"#495057")},{base:78}),H("sampleBag",v,"Gas sampling bag",116,126,$=>{const t=14*(null==$.fill?.7:$.fill);return d(50,6,16,14,3,"#adb5bd")+d(40,16,36,10,3,"#495057")+c(`M34 26H82Q${100+.4*t} ${40-.3*t} ${100+.5*t} 72Q${100+.4*t} ${108+.3*t} 88 118H28Q${16-.4*t} ${108+.3*t} ${16-.5*t} 72Q${16-.4*t} ${40-.3*t} 34 26Z`,p("#d6e7f0","#f8fcff","#c5dbe7"))+s("M30 114H86",l,1.4,.5)+s("M28 44Q20 58 22 80","#fff",5,.9)+($.label?L(58,78,$.label,16):"")}),H("glove",v,"Nitrile glove",92,120,$=>c("M26 112V74C14 66 6 56 8 50C12 44 20 50 28 56V22C28 12 39 12 39 22V14C39 4 50 4 50 14V18C50 8 61 8 61 20V28C62 20 72 20 72 30V76Q70 92 68 112Z",u(a($.c||"#4d7fe0",1.15),a($.c||"#4d7fe0",.9)))+s("M39 22V48M50 18V48M61 28V50",l,1.6,.6)+d(22,104,50,10,4,a($.c||"#4d7fe0",.8))),H("extinguisher",v,"Fire extinguisher",90,166,()=>s("M50 28Q86 24 80 70L76 92",l,9)+s("M50 28Q86 24 80 70L76 92","#495057",5)+c("M71 88H82L86 108H67Z","#343a40")+d(36,22,22,16,3,"#adb5bd")+c("M20 14L58 8V16L24 24Z","#343a40")+c("M12 60C12 44 24 38 42 38C60 38 72 44 72 60V148Q72 158 62 158H22Q12 158 12 148Z",b(e.red))+d(20,82,44,38,3,"#fffdf7",.8)+L(42,106,"FIRE",13,e.red)+s("M21 58V72","#fff",5,.6)),H("scissors",q,"Scissors",150,86,$=>{const t=!1===$.open?3:13,o=($,e)=>`<g transform="rotate(${$*t} 76 43)">${c(`M60 ${43-5*e}L140 ${43-1*e}Q146 ${43+1*e} 140 ${43+3*e}L60 ${43+6*e}Z`,u("#f8f9fa","#adb5bd"))}</g>`,f=($,o)=>`<g transform="rotate(${o*t} 76 43)"><path d="M66 43Q50 ${43-0*o} 44 ${$}" fill="none" stroke="${l}" stroke-width="${r(11+2*i)}" stroke-linecap="round"/><ellipse cx="26" cy="${$}" rx="17" ry="13" fill="none" stroke="${l}" stroke-width="${r(8+2*i)}"/><path d="M66 43Q50 43 44 ${$}" fill="none" stroke="${e.red}" stroke-width="11" stroke-linecap="round"/><ellipse cx="26" cy="${$}" rx="17" ry="13" fill="none" stroke="${e.red}" stroke-width="8"/><path d="M14 ${$-9}q5 -5 12 -5" fill="none" stroke="#ff8f8f" stroke-width="2.4" stroke-linecap="round"/></g>`;return o(-1,1)+o(1,-1)+f(56,-1)+f(30,1)+h(76,43,4.5,4.5,"#868e96",.8)}),H("paper",q,"Sheet of paper",112,142,$=>{const t=$.burnt||0;if(t>=1)return c("M10 136Q30 118 48 126Q62 112 78 126Q96 120 104 136Z","#495057")+s("M30 130l10-4M60 126l12 4","#868e96",2);const e=104-94*t,l=Array.from({length:7},($,t)=>`L${r(e-(t%2?7:0))} ${r(30+17*t)}`).join("");let i=t?c(`M10 6H${r(e)}${l}V136H10Z`,"#fffdf7")+`<path d="M${r(e)} 6${l}V136" fill="none" stroke="#5c3d1e" stroke-width="7" stroke-linejoin="round" opacity=".75"/>`:c("M10 6H82L104 28V136H10Z","#fffdf7")+c("M82 6V28H104Z","#e9e3d5");if(!1!==$.lined)for(let $=44;$<130;$+=14)e>40&&(i+=s(`M22 ${$}H${r(Math.min(92,e-16))}`,"#a9c8e6",1.8));return i},{base:136}),H("paperBall",q,"Crumpled paper",82,76,()=>c("M12 44L6 32L16 22L20 10L36 13L46 5L58 14L70 16L72 30L78 42L68 52L66 64L50 63L38 71L28 61L14 60Z",M("#ffffff","#e6e0d3"))+c("M20 10L36 13L30 28L16 22ZM46 5L58 14L48 26L36 13ZM68 52L50 46L66 64ZM28 61L34 44L12 44L14 60Z","#000",0,'opacity=".07"')+s("M16 22L30 28L36 13L48 26L58 14M30 28L34 44L12 44M34 44L50 46L48 26L62 32L70 16M50 46L62 32L78 42M50 46L68 52M34 44L28 61M50 46L50 63M34 44L38 71",l,1.3,.42)),H("hammer",q,"Hammer",124,150,$=>`<g transform="rotate(${null==$.rot?28:$.rot} 62 75)">${d(55,40,14,104,6,y())}${c("M34 20H84Q96 20 104 34Q92 32 84 40H34Z",k())}${d(24,16,14,28,3,"#868e96")}${s("M59 54V120","#f7e2ad",3,.8)}</g>`),H("magnet",q,"Magnet",96,104,$=>$.bar?d(4,36,44,28,2,u("#ff6b6b",e.red))+d(48,36,44,28,2,u("#6b9cf0",e.blue))+L(26,57,"N",18,"#fff")+L(70,57,"S",18,"#fff"):c("M10 76V46A38 38 0 0 1 86 46V76H62V46A14 14 0 0 0 34 46V76Z",b(e.red))+d(10,76,24,20,2,k())+d(62,76,24,20,2,k())+L(22,92,"N",14)+L(74,92,"S",14)+s("M20 46Q22 26 38 20","#fff",4.5,.65)),H("spring",q,"Spring",150,42,$=>{const t=$.coils||9,e=118/t;let i=s("M4 21H16",l,6)+s("M134 21H146",l,6)+s("M4 21H16","#adb5bd",2.6)+s("M134 21H146","#adb5bd",2.6);for(let $=0;$<t;$++){const t=16+$*e,o=`M${r(t)} 21C${r(t)} 0 ${r(t+1.1*e)} 0 ${r(t+1.1*e)} 21C${r(t+1.1*e)} 42 ${r(t+.35*e)} 42 ${r(t+e)} 21`;i+=s(o,l,6)+s(o,$%2?"#ced4da":"#dee2e6",2.8)}return i}),H("marble",q,"Marble",44,44,$=>h(22,22,17,17,M(a($.c||"#4c6ef5",1.6),$.c||"#364fc7"))+s("M13 24Q20 12 31 18","#fff",3,.55)+h(16,14,3.4,2.6,"#fff",0)),H("steelWool",q,"Steel wool",124,64,$=>{const t=$.burnt?"#5c5f66":"#9aa3ab";let e=c("M8 46Q2 28 22 24Q32 6 58 12Q84 2 98 20Q122 24 116 44Q112 58 88 56Q60 64 34 58Q12 60 8 46Z",u(a(t,1.35),t));const l="ob"+ ++f;o.push(`<clipPath id="${l}"><path d="M8 46Q2 28 22 24Q32 6 58 12Q84 2 98 20Q122 24 116 44Q112 58 88 56Q60 64 34 58Q12 60 8 46Z"/></clipPath>`),e+=`<g clip-path="url(#${l})">`;for(let $=0;$<26;$++){e+=s(`M${4+41*$%96} ${14+17*$%42}q${8+$%5} ${$%2?-12:12} 18 ${$%3-1}t10 ${$%2?8:-8}`,a(t,$%3?.62:1.6),1.5,.85)}return e+="</g>",$.glow&&[[40,30],[70,22],[92,38],[56,46]].forEach(([$,t])=>e+=h($,t,6,4,"#ff922b",0)+h($,t,3,2,"#ffe066",0)),e},{base:58}),H("log",q,"Piece of wood",142,58,()=>d(8,10,118,38,14,u("#b98445","#8f5f2b"))+h(122,29,12,19,"#f1d3a5")+h(122,29,7,11,"none",.5)+h(122,29,2.5,4,"none",.5)+s("M24 20H70M40 30H96M22 39H60","#6b4423",1.8,.7)),H("brick",q,"Brick",128,68,()=>Z(6,22,116,40,14,u("#cf6a4a","#b5522f"),"#e58a6b",2)+[[22,34],[44,48],[66,32],[88,44],[104,30],[30,52],[108,52]].map(([$,t])=>h($,t,2,1.6,"#8f3f28",0)).join("")+s("M14 30H50","#f0a68c",2.6,.8),{base:62}),H("crystal",q,"Crystal",104,94,$=>{const t=$.c||"#2f7fd6";return c("M52 6L80 26V66L52 88L24 66V26Z",a(t,1.35))+c("M52 6L52 40L24 26Z",a(t,1.6),.7)+c("M52 6L80 26L52 40Z",a(t,1.15),.7)+c("M52 40L80 26V66L52 88Z",a(t,.82),.7)+c("M8 88L18 58L34 72L36 88Z",a(t,1.2),.9)+c("M68 88L78 64L94 74L96 88Z",t,.9)+s("M31 36V58","#fff",3.6,.7)},{base:88}),H("goldBar",q,"Gold bar",128,66,$=>{const t=$.c||"#f2c230";return c("M22 24L34 10H94L106 24Z",a(t,1.55))+c("M22 23H106L122 60H6Z",u(a(t,1.2),a(t,.9)))+L(64,49,$.label||"Au",19,"#5c4308")+s("M27 31L20 48","#fff",3.6,.7)},{base:60}),H("tire",q,"Tire",118,118,()=>h(59,59,54,54,"#343a40")+h(59,59,45,45,"none",.6)+Array.from({length:24},($,t)=>{const e=t/24*6.283;return s(`M${r(59+47*Math.cos(e))} ${r(59+47*Math.sin(e))}L${r(59+53*Math.cos(e+.05))} ${r(59+53*Math.sin(e+.05))}`,"#868e96",2.4)}).join("")+h(59,59,31,31,k())+Array.from({length:5},($,t)=>{const e=t/5*6.283-1.57;return h(59+19*Math.cos(e),59+19*Math.sin(e),6,6,"#495057",.7)}).join("")+h(59,59,6,6,"#868e96",.8)),H("dartboard",j,"Target",150,150,$=>[[70,"#fff"],[56,e.red],[42,"#fff"],[28,e.red],[14,"#ffe066"]].map(([$,t])=>h(75,75,$,$,t,.9)).join("")+($.darts||[]).map(([$,t])=>`<g transform="translate(${75+$} ${75+t})">${s("M0 0L16 -16",l,5)}${s("M0 0L16 -16","#adb5bd",2)}${c("M12 -12L26 -18L20 -28Z","#4dabf7",.7)}</g>`).join("")),H("cart",j,"Coaster cart",116,76,$=>{const t=$.c||e.red;return c("M8 20Q8 16 14 16H26L34 32H84L90 10H104Q110 10 109 18L103 50Q102 56 94 56H22Q14 56 13 50Z",b(t))+s("M20 44H94","#fff",4,.8)+[30,86].map($=>h($,60,11,11,"#495057")+h($,60,4,4,"#dee2e6",.6)).join("")},{base:71}),H("boat",j,"Research boat",220,126,()=>d(150,16,6,56,2,"#868e96")+s("M153 18L206 30",l,6)+s("M153 18L206 30","#adb5bd",3)+s("M206 30V64",l,1.8)+d(62,34,62,40,4,"#f8f9fa")+d(70,42,18,15,2,"#a5d8ff",.8)+d(96,42,18,15,2,"#a5d8ff",.8)+d(56,28,74,8,3,e.blue)+c("M8 72H206Q198 108 172 116H48Q20 108 8 72Z",u("#ef5350","#b71c1c"))+s("M14 82H202","#fff",5,.95),{hook:[206,64]}),H("car",j,"Car",196,92,$=>{const t=$.c||"#3bb8d0";return c("M8 70V54Q8 46 20 44L44 40L66 16Q70 12 78 12H122Q130 12 136 18L156 40L178 46Q188 50 188 60V70Q188 74 182 74H14Q8 74 8 70Z",u(a(t,1.2),a(t,.9)))+c("M56 40L72 22H92V40Z","#d0ebff",.8)+c("M100 22H122L142 40H100Z","#d0ebff",.8)+d(178,52,9,9,3,"#ffe066",.7)+[48,148].map($=>h($,74,16,14,"#343a40")+h($,74,7,6.4,"#dee2e6",.7)).join("")+s("M24 54H40","#fff",3.6,.7)},{base:88}),H("house",j,"House",156,142,()=>d(108,16,16,36,2,"#b5522f")+d(22,62,112,74,2,u("#fff6e0","#f0e2c2"))+c("M8 66L78 10L148 66L140 72H16Z",u("#8c6b4f","#6b4f38"))+d(66,92,26,44,2,e.blue)+h(86,115,2,2,"#ffe066",.4)+[34,102].map($=>d($,80,24,24,2,"#a5d8ff",.9)+s(`M${$+12} 80V104M${$} 92H${$+24}`,l,1.6)).join(""),{base:136}),H("tree",j,"Tree",120,152,()=>c("M52 146V100L40 84M52 100L70 82","none",0)+c("M50 146Q54 120 50 92H70Q66 120 70 146Z","#8f5f2b")+c("M60 6C82 6 92 20 90 32C110 34 116 58 102 72C104 92 80 104 60 96C40 104 16 92 18 72C4 58 10 34 30 32C28 20 38 6 60 6Z",M("#a3d977","#4f9a3f"))+s("M32 48Q36 38 46 36","#fff",4,.5)),H("cloud",j,"Cloud",140,84,$=>c("M34 74C14 74 6 62 8 50C10 38 22 34 30 36C34 18 50 8 68 12C82 14 92 24 94 34C112 30 130 40 130 56C130 68 120 74 108 74Z",u("#ffffff",$.rain?"#adb5bd":"#dbe7f0"))),H("sun",j,"Sun",110,110,()=>Array.from({length:12},($,t)=>{const e=t/12*6.283;return s(`M${r(55+37*Math.cos(e))} ${r(55+37*Math.sin(e))}L${r(55+49*Math.cos(e))} ${r(55+49*Math.sin(e))}`,"#f59f00",5)}).join("")+h(55,55,29,29,M("#fff3bf","#ffc21a"))+s("M38 50Q41 39 51 36","#fff",4,.75)),H("reactorVessel",j,"Nuclear reactor",116,184,$=>{const t=56*(null==$.rods?.5:$.rods);let e=c("M14 60Q14 26 58 26Q102 26 102 60V146Q102 176 58 176Q14 176 14 146Z",k())+c("M24 64H92V144Q92 166 58 166Q24 166 24 144Z",x(),.8);return[34,50,66,82].forEach($=>e+=d($-4,96,8,54,2,"#40c057",.8)),[42,58,74].forEach($=>e+=d($-3,10,6,54+t,2,"#495057",.8)),e+c("M14 60Q14 26 58 26Q102 26 102 60",k(),1,'fill-opacity="0"')+d(28,4,60,9,3,"#343a40")},{base:176}),H("coolingTower",j,"Cooling tower",150,176,$=>(!1===$.steam?"":c("M46 30C30 30 28 14 42 12C48 0 70 2 76 10C90 2 108 10 106 20C116 24 110 34 102 32Z","#fff",.8))+c("M22 168C44 120 46 84 38 40H112C104 84 106 120 128 168Z",p("#ced4da","#f8f9fa","#adb5bd"))+h(75,40,37,6,"#868e96")+s("M52 64Q54 96 46 128","#fff",7,.8)+s("M26 160Q75 168 124 160",l,1.4,.5),{base:168}),H("turbine",j,"Steam turbine",150,104,()=>d(4,48,142,9,3,"#868e96")+c("M18 34L118 12V92L18 70Z",k())+[34,54,74,94].map($=>s(`M${$} ${r(33-.22*($-18)+4)}V${r(71+.22*($-18)-4)}`,l,3.4)).join("")+s("M26 42L52 36","#fff",4,.9),{shaft:[146,52]}),H("generator",j,"Generator",150,104,()=>d(2,44,24,10,3,"#868e96")+d(24,14,96,70,10,u("#ffd43b","#f08c00"))+[42,58,74,90].map($=>s(`M${$} 24V74`,"#a85f00",3.4,.7)).join("")+d(118,28,20,42,4,"#868e96")+L(72,56,"⚡",26)+c("M14 84H136L142 96H8Z","#495057"),{base:96}),H("chemReactor",j,"Reaction tank",112,168,$=>{const t=$.c||"#ced4da";return d(50,4,12,22,3,"#868e96")+d(24,132,9,30,2,"#868e96")+d(79,132,9,30,2,"#868e96")+c("M14 52Q14 22 56 22Q98 22 98 52V114Q98 144 56 144Q14 144 14 114Z",p(a(t,.85),"#ffffff",a(t,.75)))+s("M14 54Q56 64 98 54M14 112Q56 122 98 112",l,1.6,.6)+($.label?L(56,92,$.label,15):"")+s("M26 58V96","#fff",6,.95)+h(84,40,8,8,"#fff",.9)+s("M84 40L88 35",e.red,2.4)},{top:[56,4],base:162}),H("seesaw",j,"Balance beam",240,104,$=>{const t=Math.max(-12,Math.min(12,$.tilt||0));return c("M120 40L146 94H94Z",u("#868e96","#495057"))+`<g transform="rotate(${t} 120 38)">${d(16,34,208,9,4,y())}${c("M18 34Q44 46 70 34","#dee2e6")}${c("M170 34Q196 46 222 34","#dee2e6")}${$.left?L(44,26,$.left,15):""}${$.right?L(196,26,$.right,15):""}</g>`+h(120,38,5,5,"#dee2e6",.9)+d(80,92,80,7,3,"#343a40",.8)},{base:99}),H("labTable",j,"Lab table",260,120,()=>d(20,34,12,80,2,"#6c757d")+d(228,34,12,80,2,"#6c757d")+d(32,72,196,7,2,"#868e96",.9)+d(6,22,248,14,3,"#343a40")+c("M6 22L20 10H240L254 22Z","#6c757d"),{top:16}),H("mountain",j,"Mountain",190,122,()=>c("M6 116L66 34L84 56L112 10L184 116Z",u("#a9b7c0","#6f7f89"))+c("M112 10L92 43L104 38L112 48L122 38L136 45Z","#fff",.8)+c("M66 34L53 52L64 49L70 55L77 48Z","#fff",.8)),Object.assign(t.CAT,V)}();
/* ---------- LABEQ details (more detail on every drawing in the asset library) ----------
   Each entry adds a few lines on top of a drawing. Its size and its options stay the same. Small icons are left alone.
   A path is written in parts of the drawing: M.5 .2 is halfway across and one fifth of the way down. */
(function(){ const A=window.AS, EQ=A&&A.LABEQ; if(!EQ||EQ.detail) return; const S=EQ.S, r1=v=>Math.round(v*100)/100;
EQ.detail=(name,fn)=>{ const old=EQ[name]; if(!old||old.detail) return; const f=function(o={}){ const it=old(o); if(o.level==="icon"||it.w<24&&it.h<40) return it;
    const W=it.w, H=it.h, P=d=>{ let n=0; return d.replace(/[A-Za-z]|-?\d*\.?\d+/g,q=>{ if(/[A-Za-z]/.test(q)){ n=q==="V"?1:0; return q; } return r1(+q*(n++%2?H:W))+" "; }); };
    const line=(d,c,w,a)=>`<path d="${P(d)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${a}"/>`;
    const k={W,H,o,dk:(d,w=1.2,a=.45)=>line(d,S.ink,w,a),hi:(d,w=2,a=.55)=>line(d,"#fff",w,a),col:(d,c,w=1.4,a=1)=>line(d,c,w,a),
      fill:(d,c,a=1,s)=>`<path d="${P(d)}" fill="${c}" opacity="${a}"${s?` stroke="${S.ink}" stroke-width="${s}" stroke-linejoin="round"`:""}/>`,
      dot:(L,r,c,a=1,s)=>L.map(([x,y])=>`<circle cx="${r1(x*W)}" cy="${r1(y*H)}" r="${r}" fill="${c}" opacity="${a}"${s?` stroke="${S.ink}" stroke-width="${s}"`:""}/>`).join(""),
      rep:(n,g)=>[...Array(n)].map((_,i)=>g(i)).join(""),text:(x,y,s,z,c=S.ink)=>EQ.tx(x*W,y*H,s,{fs:z,w:700,c})};
    /* a drawing with its bottom at 0,0 (anchor:"bottom") starts with a shift, and the details need the same shift */
    const sh=o.anchor==="bottom"&&/^<g transform="(translate\([^)]*\))">/.exec(it.g), more=fn(k);
    return {...it,g:it.g+(sh?`<g transform="${sh[1]}">${more}</g>`:more)}; }; Object.assign(f,old); f.detail=true; EQ[name]=f; };
const D=EQ.detail, INK=S.ink;
/* ---------- seven drawings made again with more detail. The size, the options and the joining points stay the same.
   Only the teacher tools have the first versions of these, so on the other pages nothing happens here. */
const redraw=(name,W0,fn)=>{ const old=EQ[name]; if(!old) return; const f=function(o={}){ const it=old(o), k=it.w/W0, w=(o.sw||2.2)/k; f.n=(f.n||0)+1; const id=`rd${name}${f.n}`, defs=[];
    const grd=(dir,...c)=>{ const q=id+"g"+defs.length; defs.push(dir==="r"?`<radialGradient id="${q}" cx=".42" cy=".38" r=".7">${c.map((s,i)=>`<stop offset="${r1(i/(c.length-1))}" stop-color="${s}"/>`).join("")}</radialGradient>`:`<linearGradient id="${q}" x1="0" y1="0" x2="${dir==="h"?1:0}" y2="${dir==="h"?0:1}">${c.map((s,i)=>`<stop offset="${r1(i/(c.length-1))}" stop-color="${s}"/>`).join("")}</linearGradient>`); return `url(#${q})`; };
    const p=(d,fill,m=1)=>`<path d="${d}" fill="${fill}"${m?` stroke="${INK}" stroke-width="${r1(w*m)}" stroke-linejoin="round" stroke-linecap="round"`:""}/>`;
    const l=(d,c,m,a=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${m}" stroke-linejoin="round" stroke-linecap="round" opacity="${a}"/>`;
    const b=(x,y,ww,h,r,fill,m=1)=>`<rect x="${x}" y="${y}" width="${ww}" height="${h}" rx="${r}" fill="${fill}"${m?` stroke="${INK}" stroke-width="${r1(w*m)}"`:""}/>`;
    const e=(x,y,rx,ry,fill,m=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${m?` stroke="${INK}" stroke-width="${r1(w*m)}"`:""}/>`;
    const mix=(c,t,to)=>"#"+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*(1-t)+to*t).toString(16).padStart(2,"0")).join("");
    /* a heap of powder: lighter at the top, with loose grains */
    const heap=(d,c,G)=>{ const q=/^#[0-9a-f]{6}$/i.test(c)?c:"#dee2e6"; return p(d,grd("v",mix(q,.45,255),q,mix(q,.16,0)),.8)+G.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%3?.9:1.3}" fill="${mix(q,i%2?.34:.2,i%2?0:255)}"/>`).join(""); };
    const g=fn({o,p,l,b,e,grd,heap,w}), wrap=s=>`<g transform="scale(${Math.round(k*1e4)/1e4})">${s}</g>`, df=()=>`<defs>${defs.join("")}</defs>`;
    if(typeof g==="string") return {...it,g:wrap(df()+g)};
    if(g.full) return {...it,...(g.more?g.more(k):{}),w:g.w*k,h:g.h*k,g:wrap(df()+g.full)}; /* a drawing with its own size */
    return {...it,back:wrap(df()+g.back),front:wrap(g.front),g:wrap(df()+g.back+g.mid+g.front)}; }; Object.assign(f,old); EQ[name]=f; };
redraw("filterPaper",88,({o,p,l,e,grd,heap})=>{ const CR="#c9c0ad";
  if(o.cone){ let g=e(44,15,38,9.5,grd("v","#cfc4ac","#f0e9da"))+l("M44 6V22",CR,1,.7);
    if(o.solid) g+=heap("M20 21Q32 10 45 11Q58 10 68 21Q44 27 20 21Z",o.solid,[[34,18],[41,15],[48,18],[55,16],[39,21],[52,21],[60,20],[28,20]]);
    g+=p("M6 15A38 9.5 0 0 0 82 15L46.5 77Q44 81 41.5 77Z",grd("h","#e0d6c0","#fffefb","#faf6ec","#d6cbb3"));
    if(o.solid) g+=`<path d="M24 47Q44 53 64 47L46 77Q44 80 42 77Z" fill="${o.solid}" opacity=".18"/>`;
    return g+l("M60 23.6L45 77",CR,1.4,.95)+l("M7 17.6A38 9.5 0 0 0 81 17.6","#fff",1.4,.9); }
  /* a flat sheet that was folded into quarters: each quarter catches the light a little differently */
  let g=e(44,42,38.6,38.6,"#fffdf8")+[["M44 42V4.6A37.4 37.4 0 0 1 81.4 42Z",.07],["M44 42H81.4A37.4 37.4 0 0 1 44 79.4Z",.13],["M44 42V79.4A37.4 37.4 0 0 1 6.6 42Z",.06]].map(([d,a])=>`<path d="${d}" fill="#8a7a55" opacity="${a}"/>`).join("")+l("M44 4.6V79.4M6.6 42H81.4",CR,1.2,.8)+l("M42.8 5.6V40.8M7.6 40.8H42.8","#fff",1.2,1);
  if(o.solid) g+=e(44,42.4,24,23,o.solid,0).replace("/>",` opacity=".14"/>`)+heap("M25 43Q24 32 34 30Q41 24 50 28Q61 29 62 40Q65 51 54 55Q45 61 35 56Q25 54 25 43Z",o.solid,[[34,38],[40,34],[47,37],[54,40],[37,46],[44,44],[50,49],[57,46],[41,52],[31,45],[49,32],[66,33],[22,52],[60,59],[29,27]]);
  return g; });
redraw("mortar",140,({o,p,l,b,e,grd,heap})=>{ const P=()=>grd("h","#cfc7b9","#ffffff","#f4f0e8","#c3b9a8");
  let back=p("M17 40A53 14 0 0 1 123 40A53 14 0 0 1 17 40Z","#fbf9f4")+e(70,40,44,10,grd("v","#a79d8b","#d8d0c1"),.8);
  if(o.solid) back+=heap("M32 44Q48 33 68 35Q92 33 108 44Q90 51 70 50.5Q48 51 32 44Z",o.solid,[[46,43],[56,40],[64,44],[78,41],[88,44],[96,43],[72,38],[52,46],[84,38]]);
  const mid=o.pestle===false?"":`<g transform="translate(57 57) rotate(47) scale(1.38 1.1)">${p("M-4.6 -34L-5.6 -58Q-6.4 -68 0 -68Q6.4 -68 5.6 -58L4.6 -34Q5 -24 10.5 -14Q14 -2 0 2Q-14 -2 -10.5 -14Q-5 -24 -4.6 -34Z",P())}${l("M-5.4 -56Q0 -53.6 5.4 -56M-4.7 -32Q0 -30 4.7 -32","#a79d8b",1.1,.8)}${l("M-2 -62V-36","#fff",2.4,.95)}</g>`;
  /* the bowl sits on a plain round foot. The bottom of the foot curves like the rim, because both are seen from the same height */
  const front=p("M44 92L40.5 105A29.5 7.8 0 0 0 99.5 105L96 92Z",P())+p("M17 40C17 68 31 85 49 94.4A24 5.6 0 0 0 91 94.4C109 85 123 68 123 40L114 40A44 10 0 0 1 26 40Z",P())
    +l("M18 43.6A53 14 0 0 0 122 43.6","#a79d8b",1.2,.8)+l("M23 45A48 12 0 0 0 117 45","#fff",2.2,.95)+l("M27 60Q31 75 43 84","#fff",5,.95)+l("M112 62Q107 76 97 84","#a79d8b",1.4,.5)+l("M46.6 99.6A25 6.4 0 0 0 93.4 99.6","#8f8470",3,.32);
  return {back,mid,front}; });
/* white porcelain like the mortar, seen from the same height */
const porc=grd=>grd("h","#cfc7b9","#ffffff","#f4f0e8","#c3b9a8"), PSH="#a79d8b";
redraw("crucible",70,({o,p,l,e,grd,heap})=>{ const lid=o.lid!==false, dy=lid?15:0, F=porc(grd);
  let g=p("M6 11.4A29 7 0 0 1 64 11.4A29 7 0 0 1 6 11.4Z","#fbf9f4")+e(35,11.4,24,4.8,grd("v",PSH,"#d8d0c1"),.8);
  if(o.solid&&!lid) g+=heap("M14 13.4Q22 6.4 31 7Q42 4 50 8.4Q55 10 57 13.4Q46 16.6 35 16.4Q23 16.6 14 13.4Z",o.solid,[[24,11],[31,9.4],[38,11.4],[45,9.6],[50,12.4],[34,14]]);
  g+=p("M6 11.4C8 31 14 47 20.4 55.6Q21 57 21 57.4A14 3.4 0 0 0 49 57.4Q49 57 49.6 55.6C56 47 62 31 64 11.4L59 11.4A24 4.8 0 0 1 11 11.4Z",F)+l("M7 14.4A28.6 7 0 0 0 63 14.4",PSH,1.1,.8)+l("M10.6 16.6A26 6.6 0 0 0 59.4 16.6","#fff",1.8,.95)+l("M14.4 26Q17.4 39 22.4 48","#fff",3.4,.95)+l("M56 27Q53 39 48 48",PSH,1.2,.5)+`<path d="M6 11.4C8 31 14 47 20.4 55.6Q21 57 21 57.4A14 3.4 0 0 0 49 57.4Q49 57 49.6 55.6C56 47 62 31 64 11.4Q35 22 6 11.4Z" fill="${grd("v","#7d705800","#7d705800","#7d70581f","#7d705899")}"/>`+l("M21 57.4A14 3.4 0 0 0 49 57.4",INK,2.2)+l("M20.6 52.4A14.6 3.4 0 0 0 49.4 52.4","#7d7058",1.3,.55);
  if(lid) g+=p("M4.6 9.4Q9 -.6 35 -2.6Q61 -.6 65.4 9.4A30.4 7.4 0 0 1 4.6 9.4Z",porc(grd))+l("M7.6 11.2A28.4 6.6 0 0 0 62.4 11.2",PSH,1.1,.7)+l("M13 6.6Q19 1.6 28 .4","#fff",2.6,.95)+p("M30.6 -2Q30 -5.6 27.8 -7.4Q27.4 -11.6 35 -11.6Q42.6 -11.6 42.2 -7.4Q40 -5.6 39.4 -2A6 1.6 0 0 1 30.6 -2Z",porc(grd),.9)+l("M31 -9.2H36","#fff",1.4,.9);
  return {w:70,h:64+dy,full:`<g transform="translate(0 ${dy})">${g}</g>`}; });
redraw("evapDish",120,({o,p,l,e,grd,heap})=>{ let g=p("M3.4 16A52 11 0 0 1 96 9Q107 9.2 113 6.4Q117.4 5.8 115.4 9.2Q112 13.2 107.4 16A52 11 0 0 1 3.4 16Z","#fbf9f4")+p("M7.8 16A47.6 8.9 0 0 1 94 10.8Q104 10.6 110.6 8.8Q107 12.4 103 16A47.6 8.9 0 0 1 7.8 16Z",grd("v",PSH,"#dcd5c8"),.8);
  if(o.solid) g+=heap("M23 20.4Q35 10 47 11Q58 6.6 69 11Q82 12.6 88 20.4Q72 24.6 55 24.4Q37 24.6 23 20.4Z",o.solid,[[36,17],[44,14],[52,17],[60,12.6],[67,17],[75,15.6],[48,20.6],[63,21],[79,19]]);
  /* the shallow bowl has a small flat bottom. The pouring lip is on the right */
  g+=p("M3.4 16C6 32 21 45 42 49A13.6 3 0 0 0 68.8 49C90 45 104.6 32 107.4 16L103 16A47.6 8.9 0 0 1 7.8 16Z",porc(grd))+l("M5 19A51.4 11 0 0 0 105.8 19",PSH,1.1,.8)+l("M9.4 21.2A47 10 0 0 0 101.4 21.2","#fff",1.8,.95)+l("M14.4 29.6Q22 39 34 43.6","#fff",3.6,.95)+l("M96 31Q89 39 79 43.4",PSH,1.3,.5)+l("M43.6 46.8A12.4 2.8 0 0 0 67.2 46.8",PSH,1.5,.5);
  return {w:120,h:55,full:g}; });
/* long steel rods with finger loops, joined by a screw. The jaws bow outward to hold a crucible */
redraw("tongs",150,({o,p,l,e,b,w})=>{ const rod=(d,s)=>l(d,INK,4.2+2*w*.8)+l(d,s,4.2)+`<g transform="translate(-.3 -.8)">${l(d,"#ffffff",1.2,.9)}</g>`;
  const A="M33 23.6L29.4 7.4Q28.2 2 22.6 2.4L10.4 3.6Q3.4 4.8 4.8 11.6Q6 18 11 19L134 34.8L141 38Q150 42 157 50Q163 57 174 56.6L193 55.4Q205 54 209 45Q211.4 39.8 218 38.8L247 38", B="M33 48.4L29.4 64.6Q28.2 70 22.6 69.6L10.4 68.4Q3.4 67.2 4.8 60.4Q6 54 11 53L134 37.2L141 34Q150 30 157 22Q163 15 174 15.4L193 16.6Q205 18 209 27Q211.4 32.2 218 33.2L247 34";
  const plate=a=>`<g transform="rotate(${a} 137.6 36)">${b(128,31.8,19.2,8.4,4,"#aab4bc",.8)}</g>`;
  return {w:251,h:80,full:`<g transform="translate(0 4)">`+rod(B,"#b7c0c7")+plate(-10)+rod(A,"#cbd3d9")+plate(10)+e(137.6,36,3.4,3.4,"#eef1f3",.7)+l("M135.8 34.2L139.4 37.8M139.4 34.2L135.8 37.8","#4b5359",1)+"</g>"}; });
/* the clear front, the soft frame with its top edge going back, air vents and a strap with buckles */
redraw("goggles",140,({p,l,b,grd})=>{ const strap=grd("v","#6b86f5","#4c6ef5","#3550c4");
  let g=p("M19 25Q8 23 3.4 29V43Q9 39 19 42Z",strap)+p("M121 25Q132 23 136.6 29V43Q131 39 121 42Z",strap)+l("M5.4 32.4Q10 29 18 30.4M134.6 32.4Q130 29 122 30.4","#fff",1.2,.45);
  g+=p("M27 9.6Q70 1.4 113 9.6L123 19H17Z",grd("v","#a9bdc9","#c9d9e2"))+[38,50,62,74,86,98].map(x=>b(x-1+(70-x)*.02,8.8+Math.abs(x-70)*.035,6.4,2.6,1.3,"#5f727e",0)).join("");
  g+=p("M20 15.4Q70 6.6 120 15.4Q127.4 17 128 27Q128.6 41 121 53Q118 58.4 111 59.4Q88 62 77.6 50.6Q70 43 62.4 50.6Q52 62 29 59.4Q22 58.4 19 53Q11.4 41 12 27Q12.6 17 20 15.4Z",grd("v","#dfeaf0","#b4c7d2"));
  g+=p("M25 21Q70 12.6 115 21Q121 22.4 121.6 29.6Q122 40 116 49.6Q114 53 109 53.4Q91 55 82 45.4Q70 34 58 45.4Q49 55 31 53.4Q26 53 24 49.6Q18 40 18.4 29.6Q19 22.4 25 21Z",grd("v","#eef8ff","#d3ebfb","#e9f6ff"),.7);
  g+=b(9.6,27,7.4,14,2.6,"#e9eef1",.7)+b(123,27,7.4,14,2.6,"#e9eef1",.7);
  return {w:140,h:64,full:g+l("M33 27L46 45","#fff",5,.95)+l("M43 25.4L52.6 38.6","#fff",2.2,.9)+l("M88 23.4Q104 24.4 114 26.8","#a5d8ff",2.4,.9)}; });
/* seen from the side and a little above: the open channel, and the rounded metal underneath it */
redraw("scoopula",174,({o,p,l,grd,heap})=>({w:174,h:74,full:`<g transform="translate(3 48) rotate(-15.5)">${p("M2 7Q0 -5 15 -7L104 -6Q146 -5 172 1Q150 15 106 18.6L30 22.6Q5 23 2 7Z",grd("v","#eef1f3","#c3cad0","#838d96"))}${p("M2 6Q1 -5.6 15 -7L104 -6Q146 -5 172 1Q146 9 104 10.6L26 14Q4 14.6 2 6Z",grd("v","#7f8992","#b9c1c8","#f3f5f7"),.8)}${l("M12 -2.6Q60 -4 108 -2.6Q134 -1.6 150 .4","#5f6870",1.4,.45)}${l("M24 10.6L104 7.2Q124 6.2 138 4.4","#fff",2.4,.95)}${l("M16 18.4Q22 19.6 32 19L82 16.4","#fff",2,.8)}${o.solid?heap("M7 6Q8 -1 16 -4Q23 -11.6 33 -8.4Q44 -7.4 50 .4Q58 4 60 8.6Q42 13.6 25 12.8Q10 12.6 7 6Z",o.solid,[[17,3],[23,-3],[30,1],[37,-3],[43,3],[27,8],[36,8.4],[50,7],[67,5],[73,3]]):""}</g>`}));
/* a glass dome with a rubber ring, on a round metal plate. The hose from a pump goes on the port at the right */
redraw("bellJar",196,({p,l,b,e,grd})=>{ const M=grd("v","#e9edf0","#bcc5cc","#a3adb5");
  let g=b(176,177,17,7.6,2.4,grd("v","#f1f3f5","#adb5bd","#868e96"),.8)+l("M182.4 177.6V184M187.4 177.6V184","#5f6870",1.1,.8)+p("M8 176V183A90 11.6 0 0 0 188 183V176Z",grd("h","#a3adb5","#dde3e7","#a3adb5"))+e(98,176,90,11.4,"#dfe4e8");
  g+=e(98,173.4,76,8.8,"#2b3035",.8)+e(98,172,70,7.2,"#e4ecf0",.6);
  g+=`<g opacity=".8">${p("M25 170V86C25 45 58 27 98 27C138 27 171 45 171 86V170A73 8.4 0 0 1 25 170Z",grd("h","#dbe9f1","#f7fbfd","#eef6fa","#d5e5ee"),0)}</g>`+l("M25 170A73 8.4 0 0 1 171 170","#7d98a6",1.1,.45);
  g+=p("M92 28Q93.4 24.6 91.4 21.6H104.6Q102.6 24.6 104 28Z","#dcebf3",.9)+e(98,14,10.4,9.6,grd("r","#ffffff","#c5dae6"))+l("M91.6 13Q92.6 8.8 96.6 7.8","#fff",2.2,.95);
  g+=l("M25 170V86C25 45 58 27 98 27C138 27 171 45 171 86V170",INK,2.2)+p("M21.6 166.6A76.4 9 0 0 0 174.4 166.6V174.6A76.4 9.4 0 0 1 21.6 174.6Z",grd("h","#25292d","#5c636a","#3c4349","#212529"),.85)+l("M30 172.4Q52 177.6 82 178.8","#aab4bc",1.6,.8);
  return {w:196,h:206,full:g+l("M38 150V92Q38 66 54 52","#fff",5,.9)+l("M160 92V146","#9db9c7",1.6,.5)}; });
/* a blade that swings down into a clip, on the same dark base and posts as the lamp and the motor. o.closed = the blade is down */
redraw("knifeSwitch",136,({o,p,l,b,e,grd})=>{ const M=()=>grd("v","#f8f9fa","#ced4da","#868e96"), up=o.closed?0:-32;
  const post=(x,c)=>b(x-3,67,6,14,0,"#adb5bd",.6)+b(x-6.5,61,13,8.5,2.4,c,.7)+l(`M${x-2.4} 63v4.6M${x+2.4} 63v4.6`,"#fff",1,.5);
  let g=post(13,"#343a40")+post(123,"#c92a2a");
  const back=x=>b(x-8,57,5,24,1.4,M(),.75), front=x=>b(x+2,57,5,24,1.4,M(),.75)+b(x-11,75,22,6,1.6,M(),.75);
  const blade=`<g transform="rotate(${up} 47 64)">${b(40,60.4,56,7.2,2,M(),.9)}${l("M54 62.6H84","#fff",1.4,.95)}${b(93,57,20,14,5.4,grd("v","#5c636a","#25292d"),.9)}${l("M98 60.6H108","#fff",1.8,.4)}</g>`;
  g+=back(47)+back(83)+blade+front(47)+front(83)+e(47,64,2.8,2.8,"#f1f3f5",.7);
  return {w:136,h:96,full:g+b(2,80,132,13,4,grd("v","#5c636a","#25292d"),.82)+l("M8 83.6H128","#fff",1.4,.3)}; });
/* a soft plastic tray with rounded corners */
redraw("weighBoat",112,({o,p,l,grd,heap})=>{ let g=p("M27 6H85Q94 6 99 10.6L106 17Q111 23.6 103 24H9Q1 23.6 6 17L13 10.6Q18 6 27 6Z","#ffffff")+p("M29 9.6H83Q90 9.6 94 13L98 16.6Q101.4 20.8 95 21H17Q10.6 20.8 14 16.6L18 13Q22 9.6 29 9.6Z",grd("v","#aeb8c0","#e3e8eb"),.7)+l("M22 18.6Q30 14.4 40 14.4H72Q82 14.4 90 18.6","#98a2aa",1,.6);
  if(o.solid) g+=heap("M25 21.4Q34 13 42 10Q50 1.8 58 3.4Q68 5 74 11.6Q82 14 87 21.4Z",o.solid,[[40,15],[47,10],[54,7],[60,11],[68,13],[52,15],[62,17],[74,17],[44,19],[34,18.6],[56,19]]);
  return g+p("M3.6 20.4Q5 24 10 24H102Q107 24 108.4 20.4Q108.6 26 102 31Q92 41.4 79 41.4H33Q20 41.4 10 31Q3.4 26 3.6 20.4Z",grd("v","#ffffff","#eef1f3","#c6ced4"))+l("M12 27H100","#fff",2,1)+l("M12 28.8H100","#aeb7be",1,.5)+l("M18 32.4Q24 37 31 38","#fff",3,1)+l("M42 38.6H78","#aeb7be",1.2,.5); });
redraw("heatBlock",210,({o,p,l,b,e,grd})=>{ const on=o.on!==false, n=o.holes||3; let g=b(22,82,26,8,3,"#212529",.8)+b(162,82,26,8,3,"#212529",.8);
  g+=p("M8 31L20 14H190L202 31Z",grd("v","#5f6870","#474e55"))+p("M37 3.4H173L183 17H27Z",grd("h","#c3cad0","#f8f9fa","#dfe3e7","#aeb6bd"))+b(27,17,156,9.6,1.6,grd("v","#dee2e6","#959da5"))+l("M40 20H120","#fff",1.4,.8);
  for(let i=0;i<n;i++){ const x=105+48*(i-(n-1)/2); g+=e(x,10.4,14,4.6,grd("v","#1b1f23","#5c656d"),.8)+l(`M${x-11} 12.4Q${x} 17 ${x+11} 12.4`,"#fff",1.3,.85); }
  g+=b(8,31,194,53,7,grd("v","#565e66","#3b4147","#2b3035"))+l("M16 34.8H194","#fff",1.8,.3)+b(18,41,86,34,5,"#1b1f23",.7)+b(23,45.6,76,24.8,3,"#d8f5a2",.5)+EQ.tx(61,63.4,o.label||"100 °C",{fs:15,w:700,c:"#1b2328"});
  [[124,"M-4 2.2L0 -2.8L4 2.2Z"],[148,"M-4 -2.2L0 2.8L4 -2.2Z"]].forEach(([x,d])=>{ g+=e(x,58,9,9,grd("v","#f8f9fa","#adb5bd"),.8)+`<path transform="translate(${x} 58)" d="${d}" fill="${INK}"/>`; });
  return g+b(170,45,20,26,4,"#1b1f23",.7)+b(172.6,on?47.4:57.6,14.8,11,2.4,on?"#ff6b6b":"#868e96",0)+l(on?"M180 50.4V55":"M180 60.6V65.6","#fff",1.4,.9)+[0,1,2,3].map(i=>l(`M${118+i*9} 76.6h5`,"#12161a",2,.9)).join(""); });
/* rounded, like the balance and the hot plate: a motor that lies on its side, and a pump head with a gauge */
redraw("vacuumPump",164,({o,p,l,b,e,grd})=>{ const on=o.on!==false, M=()=>grd("h","#adb5bd","#ffffff","#868e96");
  let g=[17,123].map(x=>b(x,86,24,7,3.4,"#212529",.8)).join("")+b(6,78,152,11,5.5,grd("v","#6c757d","#3f464c"))+l("M13 81H151","#fff",1.4,.35);
  g+=p("M36 66Q36 78 28 79H90Q82 78 82 66Z",grd("v","#1c4a9a","#173f86"),.8);
  g+=l("M41 34V24Q41 14.4 50.6 14.4H69.4Q79 14.4 79 24V34",INK,9)+l("M41 34V24Q41 14.4 50.6 14.4H69.4Q79 14.4 79 24V34","#5f6870",4.8)+l("M50 13.6H70","#adb5bd",1.4,.8);
  g+=b(9,30,88,43,15,grd("v","#4a86ea","#7eb0fa","#3478e0","#2459b4"))+l("M31 31.6Q27.6 51 31 71.4","#1b4690",1.6,.7)+l("M24 36.4H80","#fff",2.8,.65)+[44,51,58,65].map(y=>l(`M39 ${y}H82`,"#1b4690",1.8,.5)).join("")+[15.4,20.4].map((x,i)=>l(`M${x} ${44-i*2}V${59+i*2}`,"#1b4690",1.8,.6)).join("");
  g+=p("M90 40Q90 35.6 91.8 32.4L94.4 27.6Q96 25.2 99.6 25.2H144.4Q148 25.2 149.6 27.6L152.2 32.4Q154 35.6 154 40Z",grd("v","#ffffff","#dfe4e8"));
  g+=e(122,28.4,8.6,2.1,"#adb5bd",.8)+[21,15.8,10.6].map(y=>b(117,y,10,5.6,2.2,M(),.8)).join("");
  g+=b(90,31.6,64,46.6,9,grd("v","#e6eaed","#c6cdd3","#a5adb4"))+l("M100 35H144","#fff",2,.9);
  g+=`<g transform="translate(10 4.6) scale(.92)">`+e(125,48.4,13.4,13.4,"#495057",.9)+e(125,48.4,10.8,10.8,"#ffffff",0); for(let i=0;i<9;i++){ const a=(-215+i*31)*Math.PI/180, q=i%4?8.4:7.2; g+=l(`M${r1(125+Math.cos(a)*q)} ${r1(48.4+Math.sin(a)*q)}L${r1(125+Math.cos(a)*10)} ${r1(48.4+Math.sin(a)*10)}`,INK,i%4?.8:1.3); }
  g+=l(on?"M125 48.4L118.2 52.6":"M125 48.4L131.8 43.4",S.red,2)+e(125,48.4,1.8,1.8,INK,0)+"</g>";
  /* the oil window and the light */
  return g+b(108,66,22,7.6,3.8,"#f8f9fa",.7)+`<path d="M109.3 69.6H128.7Q128.7 72.5 126 72.5H112Q109.3 72.5 109.3 69.6Z" fill="#e8a33d"/>`+e(140,69.8,3.4,3.4,on?"#40c057":"#ced4da",.7)+`<circle cx="139" cy="68.8" r="1" fill="#fff" opacity=".85"/>`; });
/* glassware and small tools */
/* ---------- kitchen and shop objects in the same style as the glassware. The sizes, options and joining points stay the same */
const tone=(c,...k)=>k.map(n=>EQ.shade(c,n)), hex=(c,d)=>/^#[0-9a-f]{6}$/i.test(c||"")?c:d;
redraw("spoon",40,({o,p,l,e,grd})=>{ const c={metal:"#aeb8bf",copper:"#cf8048",plastic:"#5c9ede",wood:"#cfa468"}[o.kind||"metal"]||"#aeb8bf", h=Math.max(0,Math.min(1,o.heat||0));
  const body=`M20 4Q26.4 4 26 12L23 56Q22.2 76 23 90Q23.6 98 28.6 104Q36.4 112 36.4 122Q36.4 141 20 141Q3.6 141 3.6 122Q3.6 112 11.4 104Q16.4 98 17 90Q17.8 76 17 56L14 12Q13.6 4 20 4Z`;
  let g=p(body,grd("h",...tone(c,.86,1.7,1.3,.8)));
  if(h>0){ const id=grd("v","#fff","#fff").slice(5,-1)+"h", y=141-137*h; g+=`<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y+(141-y)*.45}" x2="0" y2="${y-14}"><stop offset="0" stop-color="#f03e3e"/><stop offset=".6" stop-color="#ff922b" stop-opacity=".9"/><stop offset="1" stop-color="#ffd43b" stop-opacity="0"/></linearGradient></defs>`+p(body,`url(#${id})`); }
  /* the bowl is hollow: the edge near the light is in shade, and the far side catches the light */
  g+=e(20,122,12.4,15,h>0?grd("v","#a61e1e","#e03131","#ffa8a8"):grd("v",...tone(c,.52,.84,1.35,1.75)),.7)+`<path d="M8.6 119Q10 108.4 20 107.8Q30 108.4 31.4 119Q28.6 112.8 20 112.6Q11.4 112.8 8.6 119Z" fill="${h>0?"#6b0f0f":EQ.shade(c,.36)}" opacity=".5"/>`+l("M12.6 131Q16 135.2 21.6 134.8Q26.6 134 29 128.6","#fff",2.2,.95);
  if(o.kind==="wood") g+=l("M18 18Q20 46 19 82M22 28Q21 56 21.4 84",EQ.shade(c,.72),1,.6);
  return {w:40,h:146,full:g+l("M17.6 12Q18 36 19 80","#fff",1.8,.85)+l("M6.6 116Q5.8 121 6.8 127","#fff",1.4,.8),more:k=>({tip:[20*k,5*k],bowl:[20*k,122*k]})}; });
redraw("knife",190,({p,l,b,e,grd})=>{ let g=p("M70 7.4H150Q176 7.8 186 23.4Q170 31.4 140 31.8H80Q75.4 31.8 75.4 27.4Q74.6 26.6 70 26.4Z",grd("v","#9aa5ad","#dfe4e8","#f8f9fa"))+`<path d="M77 26.4H138Q166 26.4 184 23.4Q170 30.4 140 30.8H80Q77 30.8 77 26.4Z" fill="#fff" opacity=".9"/>`+l("M77 25.8H138Q164 25.8 182 23","#7d8790",1.1,.8)+l("M80 11.4H146Q160 11.6 169 16.4","#fff",2,.9);
  g+=p("M61 6H70Q72.4 6 72.4 8.4V26Q72.4 28.4 70 28.4H61Z",grd("v","#e9edf0","#a7b1b9","#7d8790"),.9);
  g+=p("M63 6.4V28Q54 28 46 26.8Q36 25.4 26 28.2Q14 32.4 6.6 28.6Q2.6 24 3.6 15Q4.4 7.4 12 6.6Q24 5.4 36 5.8Z",grd("v","#5c636a","#343a40","#212529"))+l("M10 10.4Q26 8.6 56 9.4","#fff",1.9,.4);
  return g+[[16,17.4],[33,16.6],[50,16.8]].map(([x,y])=>e(x,y,3,3,"#e9edf0",.6)+l(`M${x-1.2} ${y-1}h1.6`,"#fff",1,1)).join(""); });
/* a gas burner on a steel top: a cast-iron grate, a burner head with a ring of flames, and two knobs */
redraw("stove",220,({o,p,l,b,e,grd})=>{ const on=o.on!==false, FE=()=>grd("v","#5c636a","#2b3035"), fl=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">${p("M0 0C-6.4 -1 -7 -7.4 -3.6 -12Q-1 -15.6 0 -20Q1 -15.6 3.6 -12C7 -7.4 6.4 -1 0 0Z","#4c6ef5",.9)}<path d="M0 -1C-3.4 -1.6 -3.6 -5.4 0 -11.4C3.6 -5.4 3.4 -1.6 0 -1Z" fill="#d0ebff"/></g>`;
  let g=p("M21 31H199L213 43H7Z",grd("v","#aab4bc","#e3e8eb"))+l("M24 33.4H190","#fff",1.4,.8)+e(110,37.4,58,4.6,"#868e96",.85);
  const leg=x=>p(`M${x-3.4} 8H${x+3.4}V37Q${x} 39.4 ${x-3.4} 37Z`,FE(),1.05);
  if(on) g+=[-34,-12,12,34].map(x=>fl(110+x,29,.8)).join("");
  g+=p("M66 30A44 4.6 0 0 1 154 30V34.6A44 4.6 0 0 1 66 34.6Z",grd("h","#495057","#868e96","#343a40"),1.05)+e(110,30,44,4.4,grd("v","#6c757d","#495057"),.95)+[...Array(11)].map((_,i)=>`<circle cx="${70+i*8}" cy="${35.4+2.2*Math.sqrt(1-((i-5)/5.6)**2)}" r="1.1" fill="#12161a"/>`).join("");
  if(on) g+=[-42,-22,0,22,42].map(x=>fl(110+x,34.4-Math.abs(x)*.05,.94)).join("");
  g+=leg(38)+leg(182)+b(30,7,160,6.4,2.8,FE(),1.05)+l("M35 9.8H180","#fff",1.6,.45);
  g+=b(6,43,208,17,4,grd("v","#f1f3f5","#c3cad0","#98a2aa"))+l("M12 46.4H206","#fff",2.2,.9);
  g+=[[44,on?90:0],[176,0]].map(([x,a])=>e(x,51.8,6.6,6.6,grd("v","#495057","#212529"),1.05)+`<g transform="rotate(${a} ${x} 51.8)">${l(`M${x} 47V51.6`,"#fff",2.6,1)}</g>`+l([-40,0,40].map(t=>{ const r=(t-90)*Math.PI/180; return `M${(x+8.4*Math.cos(r)).toFixed(1)} ${(51.8+8.4*Math.sin(r)).toFixed(1)}l${(1.2*Math.cos(r)).toFixed(1)} ${(1.2*Math.sin(r)).toFixed(1)}`; }).join(""),INK,1.6,.8)).join("");
  return g+b(92,48.6,36,6,3,"#868e96",.8)+l("M97 51.6H123","#fff",1.1,.55)+b(20,59.4,16,3.2,1.4,"#212529",0)+b(184,59.4,16,3.2,1.4,"#212529",0); });
/* a block seen from the front, with its top and its right side going back by (dx,dy). The three faces share the same corners.
   x,y,w,h = the front face, r = how round the outer corners are, F,T,R = the fill of the front, the top and the right side */
const chunk=(x,y,w,h,dx,dy,r,F,T,R,{p,l,grd})=>{ const P=[[x,y],[x+dx,y-dy],[x+w+dx,y-dy],[x+w+dx,y+h-dy],[x+w,y+h],[x,y+h]], n=P.length, id=grd("v","#fff","#fff").slice(5,-1)+"c", f=v=>v.toFixed(1);
  const to=(a,b)=>{ const L=Math.hypot(b[0]-a[0],b[1]-a[1]); return [a[0]+(b[0]-a[0])*r/L,a[1]+(b[1]-a[1])*r/L].map(f).join(" "); };
  const O=P.map((q,i)=>`${i?"L":"M"}${to(q,P[(i+n-1)%n])}Q${q.map(f).join(" ")} ${to(q,P[(i+1)%n])}`).join("")+"Z";
  return `<defs><clipPath id="${id}"><path d="${O}"/></clipPath></defs><g clip-path="url(#${id})"><path d="${O}" fill="${T}"/><path d="M${x+w} ${y}L${x+w+dx} ${y-dy}V${y+h-dy}L${x+w} ${y+h}Z" fill="${R}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${F}"/></g>`
    +l(`M${x+r*.4} ${y}H${x+w}V${y+h-r*.3}M${x+w} ${y}L${f(x+w+dx-r*.3)} ${f(y-dy+r*.3)}`,INK,1.7,1)+p(O,"none"); };
redraw("iceBlock",126,(q)=>{ const {o,l,e,grd}=q; let g=chunk(5,27,94,65,22,19,7,grd("v","#f1faff","#d3ecfd","#b1daf8"),grd("v","#ffffff","#e3f4ff"),grd("v","#b9defa","#86c2ee"),q);
  g+=l("M12 32.6H60M67 32.6H72","#fff",2.4,1)+l("M12.6 41V64M12.6 71V75","#fff",4.4,.95)+l("M27 13.4H92","#fff",2.4,.95)+l("M106 33V66","#fff",2,.6);
  if(!o.label) g+=l("M66 82L88 60M76 83L89 70","#fff",3,.6);
  g+=(o.label?[[34,82,2],[82,42,2.4],[74,80,1.7]]:[[36,54,2.8],[45,66,1.8],[60,46,2.2],[34,78,2]]).map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".85" stroke="#7fbff0" stroke-width="1"/>`).join("");
  return g+(o.label?EQ.tx(53,66,o.label,{fs:17,w:800,c:"#0b4a7d"}):""); });
redraw("sugarCube",48,({p,l,grd})=>{ let n=7; const J=()=>((n=n*16807%2147483647)/2147483647-.5), id=grd("v","#fff","#fff").slice(5,-1)+"s";
  /* rough edges: every side is walked in short steps that wander a little */
  const walk=(P,k)=>P.map((a,i)=>{ const b=P[(i+1)%P.length], m=Math.max(2,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/3.4)); return [...Array(m)].map((_,j)=>`${(a[0]+(b[0]-a[0])*j/m+J()*k).toFixed(1)} ${(a[1]+(b[1]-a[1])*j/m+J()*k).toFixed(1)}`).join("L"); }).join("L");
  const O="M"+walk([[5.4,17],[14.4,7],[44,6.4],[45,35.4],[34.4,46],[5,46.6]],.95)+"Z", face=(P,c)=>`<path d="M${walk(P,1.2)}Z" fill="${c}"/>`;
  let g=`<defs><clipPath id="${id}"><path d="${O}"/></clipPath></defs><g clip-path="url(#${id})">`+face([[2,16.8],[34.4,17.4],[34.4,49],[2,49]],grd("v","#ffffff","#fbf6ec","#ece2cd"))+face([[2,16.8],[14,4],[48,4],[34.4,17.4]],"#ffffff")+face([[34.4,17.4],[47,4],[48,40],[34.4,49]],grd("v","#e3d6bd","#cfc09f"));
  g+=[...Array(46)].map((_,i)=>{ const x=6+(J()+.5)*38, y=8+(J()+.5)*37, r=.9+(J()+.5)*.9; return `<rect x="${(x-r).toFixed(1)}" y="${(y-r).toFixed(1)}" width="${(2*r).toFixed(1)}" height="${(2*r).toFixed(1)}" rx=".5" transform="rotate(${i*41%90} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${i%3?"#ffffff":"#dccfae"}" stroke="#b5a582" stroke-width=".45" opacity=".9"/>`; }).join("")+"</g>";
  g+=l("M"+walk([[34.4,18],[34.4,45]],1.4).split("L").slice(0,8).join("L"),"#a89872",1.3)+l("M7 17.6L12 17.1L18 17.8L25 17.2L33 17.8L38 13.2L43 8","#a89872",1.3)+p(O,"none",.42)+l("M9 22V32","#fff",2.4,1);
  return g+`<rect x="40" y="44.6" width="2.4" height="2.4" rx=".5" fill="#fff" stroke="#8d7f5d" stroke-width=".7" transform="rotate(20 41 46)"/>`; });
/* a plastic drink bottle: a ridged cap, a neck ring, round shoulders and a gentle waist to hold */
redraw("bottle",74,({o,p,l,b,e,grd})=>{ const f=o.fill==null?.6:o.fill, c=o.liquid, q=c&&hex(c,""), id=grd("v","#fff","#fff").slice(5,-1)+"k";
  const body=o.label?"M28 21V26C28 38 8 38 8 56V144Q8 156 19 156H55Q66 156 66 144V56C66 38 46 38 46 26V21":"M28 21V26C28 38 8 38 8 56V78C8 87 12 88 12 97C12 106 8 107 8 116V144Q8 156 19 156H55Q66 156 66 144V116C66 107 62 106 62 97C62 88 66 87 66 78V56C66 38 46 38 46 26V21";
  let g=p(body+"Z",grd("h","#d3e6ef","#f7fbfd","#ffffff","#cfe2ec"),0);
  if(f>0){ const y=154-108*f; g+=`<defs><clipPath id="${id}"><path d="${body}Z"/></clipPath></defs><g clip-path="url(#${id})"><path d="M0 ${y}Q37 ${y+5} 74 ${y}V164H0Z" fill="${q?grd("h",...tone(q,.86,1.45,1.1,.82)):grd("h","#7fbde8","#dcf1fd","#a9d6f5","#79b7e4")}"/><path d="M0 ${y}Q37 ${y+5} 74 ${y}" fill="none" stroke="${q?EQ.shade(q,.68):"#3f8fd0"}" stroke-width="1.8"/></g>`; }
  if(o.label) g+=`<path d="M8 74Q37 79 66 74V114Q37 119 8 114Z" fill="#fffdf7" stroke="${INK}" stroke-width="1.5"/><path d="M8 79Q37 84 66 79M8 109Q37 114 66 109" fill="none" stroke="#40BAD2" stroke-width="2"/>`+EQ.tx(37,101,o.label,{fs:15,w:700});
  else g+=l("M13.4 92Q37 97 60.6 92M13.4 102Q37 107 60.6 102",INK,1.2,.35);
  g+=p(body,"none")+l("M15 58Q16 50 22 45.6","#fff",3.4,.92)+l(o.label?"M14.6 124V142":"M14.6 62V78M14.6 118V142","#fff",3.6,.92);
  g+=b(24.4,20.4,25.2,3.8,1.9,"#e4eff5",.8)+b(24.6,4,24.8,14.6,3.4,grd("h","#c92a2a","#ff7b7b","#e03131","#a51d1d"));
  return {w:74,h:160,full:g+[31,37,43].map(x=>l(`M${x} 9V15`,"#7d1414",1.4,.5)).join("")+l("M28.6 6.8H43","#fff",1.4,.7),more:k=>({mouth:[37*k,18*k],base:156*k})}; });
/* a soft pad of steel fibers: long wavy strands that run the same way, and a few loose ends */
redraw("steelWool",124,({o,p,l,e,grd})=>{ const C=o.burnt?["#23272b","#7b8288"]:["#5f6a72","#f8fafb"], id=grd("v","#fff","#fff").slice(5,-1)+"k";
  const blob="M9 38C4 30 9 21 17 20C19 11 30 8 38 11C46 4 60 5 67 9C76 4 90 6 95 13C105 12 113 19 112 27C120 32 119 43 111 46C108 55 96 58 87 55C79 60 65 60 58 56C49 60 36 59 30 54C20 55 10 48 9 38Z";
  const loose="M17 21Q9 17 7 11M111 27Q118 23 118 16M29 54Q24 60 17 59M96 56Q101 61 108 59";
  let g=l(loose,INK,3)+l(loose,o.burnt?"#7b8288":"#ced4da",1.2)+p(blob,o.burnt?grd("v","#6b7177","#33383c"):grd("v","#dfe4e8","#aab4bb","#87929a"));
  g+=`<defs><clipPath id="${id}"><path d="${blob}"/></clipPath></defs><g clip-path="url(#${id})">`;
  for(let i=0;i<10;i++){ const y=10+i*5.2, q=i%3, s=q===1?-1:1, a=3+q*1.6, x=-4-q*9; g+=l(`M${x} ${y}q14 ${s*a*2} 28 0t28 0t28 0t28 0t28 0`,C[0],1.5,.8)+l(`M${x+6} ${y+2.4}q14 ${s*a*2} 28 0t28 0t28 0t28 0`,C[1],1.4,o.burnt?.6:.95); }
  g+=`<path d="M4 44Q30 60 62 57Q100 60 120 40V64H4Z" fill="#1b2328" opacity=".16"/></g>`+p(blob,"none");
  if(o.glow) g+=[[34,30],[52,20],[66,36],[84,26],[94,41],[44,45],[74,49]].map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="${i%2?6:7.4}" ry="${i%2?4:4.8}" fill="#ff922b" opacity=".45"/>`+l(`M${x-5} ${y+1}Q${x-2} ${y-3} ${x+1} ${y}T${x+6} ${y-1}`,"#ffe066",2.2,1)).join("");
  return g; });
redraw("goldBar",128,({o,p,l,grd})=>{ const c=hex(o.c,"#f2c230"), lab=o.label==null?"Au":o.label, D=EQ.shade(c,.42);
  let g=p("M35 8Q36.4 6 39 6H89Q91.6 6 93 8L104.6 24H23.4Z",grd("v",...tone(c,1.35,1.7)))+l("M39 9.6H86","#fff",1.8,.85)+p("M23.4 24H104.6Q106.6 24 107.6 26.4L122 55Q123.6 60 118.6 60H9.4Q4.4 60 6 55L20.4 26.4Q21.4 24 23.4 24Z",grd("v",...tone(c,1.22,1,.78)));
  g+=`<path d="M22 30L30 30L16 56H9.4Q8.4 56 9 54.6Z" fill="#fff" opacity=".45"/><path d="M34 30H37.4L23.4 56H20Z" fill="#fff" opacity=".4"/>`+l("M25 26.8H103","#fff",1.8,.8)+l("M12 57H116",D,1.6,.3);
  if(lab) g+=p("M43 31H85Q87 31 87.6 33L92 50Q92.6 53 89.6 53H38.4Q35.4 53 36 50L40.4 33Q41 31 43 31Z",grd("v",...tone(c,.86,1.12)),0)+l("M37 51L41 33.4Q41.4 31.4 43.4 31.4H84.6Q86.6 31.4 87 33.4",D,1.4,.7)+l("M38.6 53H89.4Q92 53 91.4 50.4L87.6 34.4","#fff",1.4,.75)+EQ.tx(64,48.6,lab,{fs:17,w:800,c:D});
  return g+l("M99 32L109 52","#fff",1.4,.45); });
/* a roller coaster car: two seats with headrests, lap bars on a hinge, a rounded nose with a light, and wheels with hubs */
redraw("cart",116,({o,p,l,b,e,grd})=>{ const c=hex(o.c,"#e03131"), SEAT=()=>grd("h","#5c636a","#343a40"), seat=x=>p(`M${x} 48V13Q${x} 6 ${x+6} 6Q${x+12} 6 ${x+12} 13V20Q${x+13.6} 30 ${x+15} 48Z`,SEAT(),.9)+l(`M${x+2.4} 19H${x+10.6}M${x+3} 28H${x+11.4}`,"#12161a",1.1,.7)+l(`M${x+3.4} 11V15`,"#fff",1.6,.45), bar=(x,y)=>{ const d=`M${x} ${y}Q${x+1} 27 ${x-5} 25.6L${x-10} 25`; return l(d,INK,6.6)+l(d,"#ffd43b",3)+b(x-16.4,20.6,9.4,8.6,3.6,grd("v","#6c757d","#343a40"),.85)+e(x,y,4.4,4.4,"#ffd43b",.85)+e(x,y,1.3,1.3,INK,0); };
  const wheel=x=>e(x,61,10,10,grd("r","#6c757d","#25292d"))+e(x,61,5.4,5.4,grd("v","#ffffff","#adb5bd"),.7)+e(x,61,1.7,1.7,INK,0)+l(`M${x-6.6} 57.4Q${x-4} 53.8 ${x} 53.4`,"#fff",1.4,.55);
  let g=b(14,54,88,6,2,"#495057",.8)+seat(13)+seat(48);
  g+=p("M5 34Q5 29 10 29.4L28 31Q31 31.4 32.6 34.6Q34.4 38 38 38H46Q49 31 54 31.4L63 32Q66 32.4 67.6 35.4Q69.4 38.6 73 38Q78 37 82 30Q87 21.4 97 22.4Q109 24 111.4 39Q113 52 107 56Q105 57.4 100 57.4H15Q8.4 57.4 7.2 51Z",grd("v",...tone(c,1.32,1,.72)));
  g+=`<path d="M7 45.4H70Q88 45.4 111.6 40.4Q112 44 111.6 47.4Q90 51 70 51H8Z" fill="#fff" opacity=".92"/>`+l("M9.4 33L26.6 34.6M86 31.4Q90 26.6 97 27","#fff",2.4,.8)+bar(43,41.4)+bar(78,40.6)+e(105.4,34.8,3.6,4.6,"#fff3bf",.75)+l("M12 55H99",INK,1.2,.25);
  return g+wheel(28)+wheel(86); });
redraw("stirRod",22,({p,l,b,e,grd})=>b(5.4,4,11.2,142,5.6,grd("h","#8fb3c6","#d3e6ef","#c2dae6","#dcebf3","#86aabd"))+l("M14.4 12V138","#6f97aa",1.2,.6)+l("M8.8 12V54","#fff",2.8,1)+l("M8.8 60V66","#fff",2.8,1)+l("M8.8 104V136","#fff",1.8,.85)+l("M7.6 141.2Q11 138.4 14.4 141.2","#6f97aa",1.1,.8)+l("M9.4 7.2H12.4","#fff",1.8,1));

/* ---------- whole setups ---------- */
const make=(n,W,H,fn)=>{ EQ[n]=(o={})=>({g:"",w:o.w||W,h:(o.w||W)*H/W}); redraw(n,W,fn); };
const tag=(L)=>L.map(([x,y,s,a,d])=>`${d?`<path d="${d}" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>`:""}${EQ.tx(x,y,s,{fs:14,w:600,a:a||"middle"})}`).join("");
/* a rod on a heavy base */
const stand=(x,top,a,z,T,{p,l,b,grd})=>b(x-4,top,8,T-14-top,3,grd("h","#adb5bd","#f8f9fa","#868e96"),.85)+l(`M${x-1.6} ${top+6}V${T-26}`,"#fff",1.5,.9)+p(`M${a+7} ${T-20}H${z-7}L${z} ${T-10}H${a}Z`,grd("v","#6c757d","#868e96"),.9)+b(a,T-10,z-a,9,2.4,grd("v","#5c636a","#343a40"),.9)+l(`M${a+5} ${T-7.4}H${z-6}`,"#fff",1.3,.35)+b(x-7.4,T-24,14.8,8,2,grd("h","#adb5bd","#f8f9fa","#868e96"),.75);
/* a boss that holds an arm on a rod */
const boss=(x,y,{l,b,e,grd})=>b(x-18,y-5.4,6.4,10.8,2.2,"#868e96",.7)+b(x-12.4,y-1.8,5,3.6,0,"#ced4da",.6)+b(x-7.6,y-7.6,15.2,15.2,3,grd("v","#5c636a","#343a40"),.85)+e(x,y,3.1,3.1,"#e9ecef",.5)+l(`M${x-1.5} ${y+1.5}L${x+1.5} ${y-1.5}`,INK,1);
/* simple distillation. o.on = the burner is lit and drops fall; o.liquid, o.product = colors; o.fill, o.got = how full the two flasks are; o.labels = names of the parts */
make("distillation",620,500,(q)=>{ const {o,p,l,b,e,grd}=q, T=496, on=o.on!==false, GL=(...c)=>grd("h","#cfe2ec","#ffffff","#d3e6ef"), RODH=grd("v","#f8f9fa","#868e96");
  const fl=EQ.roundFlask({level:"scene",w:144,fill:o.fill==null?.42:o.fill,liquid:o.liquid||"#8fc7f0"}), rc=EQ.flask({level:"scene",w:130,fill:o.got==null?.3:o.got,liquid:o.product,marks:false}), bu=EQ.burner({level:"scene",h:120,on}), fx=150, fTop=164, rx=500, rTop=T-rc.h+7;
  const a=20*Math.PI/180, P0=[196,128], at=(t,n)=>[+(P0[0]+t*Math.cos(a)-n*Math.sin(a)).toFixed(1),+(P0[1]+t*Math.sin(a)+n*Math.cos(a)).toFixed(1)], E=at(262,0);
  /* behind the glass: two stands, the ring with wire gauze */
  let g=stand(46,30,20,214,T,q)+stand(330,120,276,398,T,q);
  g+=b(46,354.6,56,6,3,RODH,.8)+boss(46,357.6,q)+e(fx,357.6,54,6.4,"none",1.5).replace(/stroke="[^"]*"/,'stroke="#868e96"')+e(fx,357.6,56.6,8.2,"none",.8)+e(fx,356.4,48,4.4,"#dee2e6",.7)+l([...Array(9)].map((_,i)=>`M${fx-40+i*10} 353.6L${fx-44+i*11} 359.4`).join(""),INK,.8,.45);
  g+=b(46,199,86,6,3,RODH,.8)+boss(46,202,q);
  g+=EQ.at(bu,fx-5.2-32*.8,T-bu.h-12);
  /* the still head goes into the neck of the flask */
  g+=EQ.at(fl,fx-72,fTop);
  const arm=at(8,0), ang=20;
  g+=p(`M${fx-10} 196L${fx-11} 70V62H${fx+11}V${106}L${at(10,-7)[0]} ${at(10,-7)[1]}L${at(10,7)[0]} ${at(10,7)[1]}L${fx+11} 126V166L${fx+10} 196Z`,GL(),.9)+l(`M${fx-10.6} 176H${fx+10.6}M${fx-10.4} 190H${fx+10.4}`,INK,1.1,.4)+l(`M${fx-5.4} 86V158`,"#fff",3,.95)+l(`M${fx+14} 110.6L${at(6,-3.6)[0]} ${at(6,-3.6)[1]}`,"#fff",2.2,.95);
  /* thermometer: its bulb is level with the side arm */
  g+=b(fx-3.4,8,6.8,108,3.4,"#f8fbfd",.7)+l(`M${fx} 34V114`,"#e03131",2.2)+e(fx,117,4.6,5.6,"#e03131",.7)+l([0,1,2,3,4].map(i=>`M${fx+.6} ${18+i*8}h2.6`).join(""),INK,.9,.7)+`<path d="M${fx-14} 52H${fx+14}L${fx+10.4} 74H${fx-10.4}Z" fill="${grd("h","#c92a2a","#f06a3c","#a51d1d")}" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>`+l(`M${fx-9} 56L${fx-6.8} 69`,"#fff",2,.5);
  /* three-finger clamp on the neck */
  g+=b(fx-21,195.6,42,12.8,4,grd("v","#868e96","#495057"),.85)+l(`M${fx-16} 198.8H${fx+14}`,"#fff",1.4,.45)+b(fx-6,193.6,12,16.8,2.4,"#c92a2a",.7);
  /* hoses for the cooling water: in at the low end, out at the high end */
  const hi=at(216,34), ho=at(46,-34), dir=n=>[Math.sin(a)*n,-Math.cos(a)*n];
  const hin=`M${hi[0]} ${hi[1]}C${hi[0]-12} ${hi[1]+34} ${hi[0]+14} ${hi[1]+40} ${hi[0]+14} ${hi[1]+82}V${T-40}`, hot=`M${ho[0]} ${ho[1]}C${ho[0]+10} ${ho[1]-28} ${ho[0]+22} ${ho[1]-54} ${ho[0]+62} ${ho[1]-54}H${ho[0]+104}`;
  /* the condenser: cold water in the outer jacket around the inner tube */
  g+=`<g transform="translate(${P0[0]} ${P0[1]}) rotate(${ang})">`+b(41,-34,10,20,2,GL(),.85)+b(211,14,10,20,2,GL(),.85)+b(0,-7,266,14,4,"#f8fbfd",.9)+p("M30 -8Q33 -17.6 45 -17.6H221Q233 -17.6 236 -8V8Q233 17.6 221 17.6H45Q33 17.6 30 8Z",grd("v","#8ec6ec","#dcf1fd","#a9d6f5","#86c0e8"))+b(24,-5.6,218,11.2,2,grd("v","#ffffff","#eaf3f8"),.6)
    +(on?[62,104,146,188,226].map((x,i)=>`<path d="M${x-4} 4.4Q${x} ${i%2?-1:0} ${x+4} 4.4Z" fill="#3f8fd0"/>`).join("")+l("M34 -1.6Q48 -4.4 60 -1.6T86 -1.6","#adb5bd",1.4,.7):"")+l("M46 -12.4H176M186 -12.4H192","#fff",3.4,.95)+l("M52 13H214","#4a93c9",1.3,.5)+b(-7,-9.6,15,19.2,2.6,"#e4eff5",.8)+l("M-3 -5.6V5.6M3 -5.6V5.6",INK,1,.35)+"</g>";
  /* the clamp on the condenser */
  const cm=at(143,0); g+=`<g transform="translate(${cm[0]} ${cm[1]}) rotate(${ang})">${b(-7,-21.6,14,43.2,4,grd("v","#868e96","#495057"),.85)}${l("M-3 -17V12","#fff",1.4,.45)}${b(-3.6,-27.4,7.2,6,1.6,"#ced4da",.7)}</g>`;
  g+=EQ.hose(hin,{w:9,kind:"rubber",from:"open",to:"open"})+EQ.hose(hot,{w:9,kind:"rubber",from:"open",to:"open"});
  /* the bent adapter leads the liquid into the second flask. Its side opening lets air out */
  const E1=at(254,-10), E2=at(254,10);
  g+=EQ.at(rc,rx-65,rTop)+p(`M${E1[0]} ${E1[1]}L${rx-6} ${E1[1]+22}Q${rx+9} ${E1[1]+28} ${rx+9} ${E1[1]+46}V${rTop+30}L${rx+3} ${rTop+44}H${rx-3}L${rx-9} ${rTop+30}V${E2[1]+34}Q${rx-9} ${E2[1]+26} ${rx-17} ${E2[1]+22.6}L${E2[0]} ${E2[1]}Z`,GL(),.9)+b(rx+8,272,18,8,2,GL(),.8)+l(`M${rx-4} 262V${rTop+22}`,"#fff",2.6,.95)+l(`M${E1[0]+6} ${E1[1]+7}L${rx-10} ${E1[1]+25.6}`,"#fff",2.4,.95);
  if(on) g+=[rTop+56,rTop+74].map((y,i)=>`<path d="M${rx} ${y}C${rx+3.4} ${y+5} ${rx+3} ${y+9} ${rx} ${y+9}C${rx-3} ${y+9} ${rx-3.4} ${y+5} ${rx} ${y}Z" fill="#3f8fd0" opacity="${i?.75:1}"/>`).join("");
  if(o.labels) return {w:690,h:500,full:g+tag([[180,24,"thermometer","start","M158 20H176"],[224,300,"round-bottom","start",""],[224,317,"flask","start",""],[392,168,"condenser","start",""],[ho[0]+110,ho[1]-49,"warm water out","start",""],[363,T-120,"cold","middle",""],[363,T-103,"water in","middle",""],[rx+32,281,"open to the air","start",""],[188,T-34,"burner","start",""],[rx+72,T-24,"receiving flask","start",""]])};
  return {w:620,h:500,full:g}; });
/* a bomb calorimeter, cut open: the sample burns in oxygen inside a steel vessel, and the water around it warms up. o.temp = level of the thermometer, 0 to 1; o.labels = names of the parts */
make("bombCalorimeter",210,240,({o,p,l,b,e,grd})=>{ const ST=()=>grd("h","#868e96","#f8f9fa","#ced4da","#6c757d"), t=o.temp==null?.45:o.temp;
  let g=b(12,60,186,174,14,"#f3e3bd")+b(30,60,150,156,9,"#eef6fa",.8);
  g+=`<path d="M31 92Q105 96 179 92V207Q179 215 171 215H39Q31 215 31 207Z" fill="${grd("h","#8ec6ec","#dcf1fd","#c3e3f8","#86c0e8")}"/>`+l("M31 92Q105 96 179 92","#3f8fd0",1.8)+l("M38.6 104V170","#fff",3.4,.9);
  /* the stirrer */
  g+=b(50,30,5,152,2,ST(),.65)+b(40,178,25,6.4,3.2,ST(),.75);
  /* the steel vessel, cut open */
  g+=b(74,116,62,84,13,ST())+b(83,125,44,66,6,"#fff7e6",.7)+[[91,140],[119,136],[92,182],[119,166]].map(([x,y])=>`<circle cx="${x-2.4}" cy="${y}" r="3" fill="#E00000" stroke="#000" stroke-width=".8"/><circle cx="${x+2.4}" cy="${y}" r="3" fill="#E00000" stroke="#000" stroke-width=".8"/>`).join("");
  g+=b(68,108,74,14,4,ST())+l("M74 112H126","#fff",1.8,.85);
  /* two wires carry the current that lights the sample in its cup */
  g+=[[97,"#343a40"],[113,"#c92a2a"]].map(([x,c],i)=>{ const d=`M${x} 34V146Q${x} 154 ${x+(i?-6:6)} 160`; return l(d,INK,4)+l(d,c,2); }).join("");
  g+=p("M96 168Q99 160.6 105 161Q111 160.6 114 168Z","#495057",.6)+p("M92 167H118L114.6 180H95.4Z",grd("h","#cfc7b9","#ffffff","#c3b9a8"),.75);
  /* the lid, the thermometer and the motor of the stirrer */
  g+=b(6,54,198,13,5,grd("v","#5c636a","#343a40"))+l("M12 57.6H196","#fff",1.5,.4);
  g+=b(151.6,6,8.8,168,4.4,"#f8fbfd",.8)+l("M156 170V"+(150-120*t).toFixed(1),"#e03131",2.6)+e(156,172,5.8,6.8,"#e03131",.75);
  g+=b(40,14,25,24,4,grd("v","#ff8787","#c92a2a"),.9)+l("M45 19H58","#fff",1.8,.65)+[[97,"#343a40"],[113,"#c92a2a"]].map(([x,c])=>e(x,33,5,5,grd("v",EQ.shade(c,1.5),c),.8)).join("");
  if(o.labels) return {w:370,h:240,full:g+tag([[216,26,"thermometer","start","M164 22H211"],[216,63,"insulated lid","start","M205 60H211"],[216,98,"water","start","M170 104L211 94"],[216,130,"steel vessel","start","M143 116L211 126"],[216,152,"with oxygen inside","start",""],[216,192,"sample","start","M116 176L211 188"],[216,221,"insulation","start","M190 217H211"]])};
  return {w:210,h:240,full:g}; });
/* a balance with two pans that compares two masses. o.left, o.right = grams, or null for an empty pan. The heavier side goes down.
   o.tilt = -1 (left side down) to 1 (right side down) sets the beam by hand. The drawing also returns the middle of each pan: pans:[[x,y],[x,y]] */
make("panBalance",300,250,({o,p,l,b,e,grd})=>{ const BR=(d="v")=>grd(d,"#ffe08a","#e0a82e","#9c6b12"), mL=o.left===undefined?50:o.left, mR=o.right===undefined?20:o.right, d=(mR||0)-(mL||0);
  const u=o.tilt==null?(d?Math.sign(d)*(.35+.65*Math.min(1,Math.abs(d)/Math.max(mL||0,mR||0))):0):Math.max(-1,Math.min(1,o.tilt)), A=u*9*Math.PI/180, cx=150, cy=46, arm=96, end=s=>[cx+s*arm*Math.cos(A),cy+s*arm*Math.sin(A)+4*Math.cos(A)];
  const wt=(m,x,y)=>{ if(!m) return ""; const k=Math.max(.52,Math.min(1,.4+.6*Math.cbrt(m/50))), w=34*k, h=33*k, v=n=>+n.toFixed(1); return p(`M${v(x-w/2)} ${v(y-3)}Q${v(x-w/2)} ${v(y)} ${v(x-w/2+3)} ${v(y)}H${v(x+w/2-3)}Q${v(x+w/2)} ${v(y)} ${v(x+w/2)} ${v(y-3)}V${v(y-h+5)}Q${v(x+w/2)} ${v(y-h)} ${v(x+w/2-5)} ${v(y-h)}H${v(x+4*k)}L${v(x+3*k)} ${v(y-h-5*k)}H${v(x-3*k)}L${v(x-4*k)} ${v(y-h)}H${v(x-w/2+5)}Q${v(x-w/2)} ${v(y-h)} ${v(x-w/2)} ${v(y-h+5)}Z`,grd("h","#c98a1e","#ffe9a8","#e0a82e","#9c6b12"),.9)+e(v(x),v(y-h-8*k),v(6*k),v(4.6*k),BR(),.85)+l(`M${v(x-w*.34)} ${v(y-h+6)}V${v(y-6)}`,"#fff",2.2,.85)+(w>25?EQ.tx(x+1,y-h*.34,m+" g",{fs:10.4,w:800}):EQ.tx(x,y+0,"",{})); };
  const R=n=>+n.toFixed(1);
  let g=p("M54 228Q54 221 62 221H238Q246 221 246 228V236H54Z",grd("v","#c98d52","#a86a32"))+b(40,234,220,12,5,grd("v","#a86a32","#7a4a1f"))+l("M62 225H232","#fff",1.8,.4);
  g+=p("M122 221Q126 209 138 206Q144 204 144 194H156Q156 204 162 206Q174 209 178 221Z",BR("h"))+b(144,52,12,146,3,BR("h"))+l("M147.6 66V190","#fff",1.8,.8);
  g+=`<g transform="rotate(${R(u*9)} ${cx} ${cy})">`+p("M50 46Q50 42.6 54 42.4Q104 40.4 138 32Q144 30.4 150 30.4Q156 30.4 162 32Q196 40.4 246 42.4Q250 42.6 250 46Q250 49.6 246 49.8Q200 51 164 57Q157 58.4 150 58.4Q143 58.4 136 57Q100 51 54 49.8Q50 49.6 50 46Z",BR())+l("M58 44.4Q106 42.6 140 34.6","#fff",1.9,.85)+e(150,44,6.6,6.6,"#fff3cf",.85)+"</g>";
  const pans=[];
  [[-1,mL],[1,mR]].forEach(([s,m])=>{ const [x,y0]=end(s).map(R), y=R(y0+104); pans.push([x,y+1]);
    g+=l(`M${x-38} ${y}L${x} ${y0+2}L${x+38} ${y}`,INK,1.9)+e(x,y0+1,4.6,4.6,"#ffd97a",.8);
    g+=e(x,y,42,6.4,grd("v","#c98a1e","#ffe9a8"),.9)+wt(m,x,y+2)+p(`M${x-42} ${y}A42 6.4 0 0 0 ${x+42} ${y}Q${x+38} ${y+16} ${x} ${y+17}Q${x-38} ${y+16} ${x-42} ${y}Z`,BR())+l(`M${x-34} ${y+7}Q${x-26} ${y+12} ${x-12} ${y+13}`,"#fff",2.2,.8); });
  return {w:300,h:250,full:g,more:k=>({pans:pans.map(q=>q.map(v=>v*k))})}; });
/* ---------- small pieces of lab equipment ---------- */
/* an iron ring with its clamp, seen from a little above. hole = the middle of the ring */
make("ironRing",150,54,(q)=>{ const {l,b,grd}=q, R=(c,w)=>`<ellipse cx="102" cy="28" rx="42" ry="15" fill="none" stroke="${c}" stroke-width="${w}"/>`;
  return {w:150,h:54,full:b(16,24.6,46,6.8,3,grd("v","#f8f9fa","#868e96"),.8)+R(INK,9)+R("#868e96",5)+`<path d="M62 24A42 15 0 0 1 120 14.4" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>`+boss(20,28,q),more:k=>({hole:[102*k,28*k]})}; });
/* wire gauze with a white ceramic center. o.view = "tilt" (default, as it sits on a ring stand) or "top" (lying flat, seen from above) */
make("wireGauze",140,60,({o,p,l,e,grd})=>{ const top=o.view==="top", id=grd("v","#fff","#fff").slice(5,-1)+"w", n=15;
  /* u goes from left to right and v goes from front to back, both -1 to 1 */
  const P=(u,v)=>{ if(top) return [70+u*62,70-v*62]; const s=1/(1.18+.18*v); return [70+u*66*s,56-(v+1)*20*s*1.18]; }, f=a=>a.map(x=>x.toFixed(1)).join(" "), D=k=>`M${f(P(-k,-k))}L${f(P(k,-k))}L${f(P(k,k))}L${f(P(-k,k))}Z`;
  const line=(c,w,d)=>l([...Array(n)].map((_,i)=>{ const t=-.86+i*1.72/(n-1); return `M${f(P(t,-.93))}L${f(P(t,.93))}M${f(P(-.93,t))}L${f(P(.93,t))}`; }).join(""),c,w,d);
  const C=(r,dy=0)=>"M"+[...Array(48)].map((_,i)=>{ const a=i*Math.PI/24, q=P(r*Math.cos(a),r*Math.sin(a)); return f([q[0],q[1]+dy]); }).join("L")+"Z";
  let g=p(D(1),"#eef1f3",0)+line("#5f6870",top?1.9:1.5,1)+line("#c3cad0",top?.8:.55,1);
  /* the folded edge of the mesh */
  g+=`<path d="${D(1)}${D(.9)}" fill="${grd("v","#dee2e6","#adb5bd")}" fill-rule="evenodd"/>`+l(D(.9),"#5f6870",1,.8)+p(D(1),"none")+l(`M${f(P(-.9,.95))}L${f(P(.2,.95))}`,"#fff",1.4,.95);
  g+=(top?"":`<path d="${C(.62,1.6)}" fill="#a99f8e"/>`)+p(C(.62),grd("r","#ffffff","#f4efe6","#d9d0c0"),.8);
  g+=[[-.3,.1],[.1,.3],[.34,-.1],[-.05,-.25],[-.4,-.22],[.22,-.38],[-.14,.42],[.42,.24],[.02,.04]].map(([u,v],i)=>{ const q=P(u,v); return `<ellipse cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" rx="${i%2?1.5:1}" ry="${(i%2?1.5:1)*(top?1:.5)}" fill="#a99f8e" opacity=".8"/>`; }).join("")+l("M"+[...Array(9)].map((_,i)=>{ const a=(110+i*8)*Math.PI/180; return f(P(.5*Math.cos(a),.5*Math.sin(a))); }).join("L"),"#fff",2.2,1);
  return {w:140,h:top?140:62,full:g}; });
make("clayTriangle",128,112,({p,l,grd})=>{ const T=[[64,16],[112,96],[16,96]], C=()=>grd("v","#fffaf0","#e2d3b8","#c4b08e"); let g="";
  T.forEach((a,i)=>{ const b=T[(i+1)%3], ax=a[0]-b[0], ay=a[1]-b[1], L=Math.hypot(ax,ay), ux=ax/L, uy=ay/L; g+=l(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`,INK,4)+l(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`,"#adb5bd",1.6); });
  g+=[[64,16,0,-1],[112,96,1,.55],[16,96,-1,.55]].map(([x,y,a,b])=>{ const d=a?`M${x} ${y}q${a*4} 1 ${a*6} 5t${a*4} 5`:`M${x} ${y}q-3 -4 0 -7t0 -7`; return l(d,INK,5)+l(d,"#ced4da",2.4); }).join("");
  T.forEach((a,i)=>{ const b=T[(i+1)%3], dx=b[0]-a[0], dy=b[1]-a[1], ang=Math.atan2(dy,dx)*180/Math.PI, L=Math.hypot(dx,dy)-26, mx=(a[0]+b[0])/2, my=(a[1]+b[1])/2; g+=`<g transform="translate(${mx.toFixed(1)} ${my.toFixed(1)}) rotate(${(Math.abs(ang)>90?ang+180:ang).toFixed(1)})"><rect x="${(-L/2).toFixed(1)}" y="-6" width="${L.toFixed(1)}" height="12" rx="3" fill="${C()}" stroke="${INK}" stroke-width="2"/>${l(`M${(-L/2+5).toFixed(1)} -2.6H${(L/2-14).toFixed(1)}`,"#fff",1.8,.95)}</g>`; });
  return g; });
/* a spring wire holder for a hot test tube: squeeze the handles and the jaws open. grip = the middle of the jaws */
make("tubeHolder",230,86,({p,l,b,e,grd})=>{ const w=(d,c)=>l(d,INK,7)+l(d,c,3.6)+`<g transform="translate(-.3 -.9)">${l(d,"#fff",1.1,.9)}</g>`;
  const A="M27 36C44 15 66 9 92 13C116 17 128 30 142 45C150 54 158 72 178 73C194 73.6 203 63 206 52L213 56", B="M27 50C44 71 66 77 92 73C116 69 128 56 142 41C150 32 158 14 178 13C194 12.4 203 23 206 34L213 30";
  const pad=(y,s)=>p(`M52 ${y}Q74 ${y-s*5} 98 ${y+s}Q101 ${y+s*5} 97 ${y+s*8}Q74 ${y+s*3.4} 54 ${y+s*8}Q50 ${y+s*4} 52 ${y}Z`,grd("v","#e9ecef","#868e96"),.8)+l([62,68,74,80,86].map(x=>`M${x} ${y-s*.6}V${y+s*4.4}`).join(""),INK,1.1,.55);
  return {w:230,h:86,full:w(B,"#aab4bc")+w(A,"#ced4da")+e(17,43,12,12,"none",2.9)+`<circle cx="17" cy="43" r="12" fill="none" stroke="#ced4da" stroke-width="3.4"/><circle cx="17" cy="43" r="7.4" fill="none" stroke="${INK}" stroke-width="1.4"/>`+l("M9 36Q12 32 17 31.6","#fff",1.6,.95)+pad(8,1)+pad(78,-1),more:k=>({grip:[178*k,43*k]})}; });
/* a twisted wire handle and stiff bristles, with a tuft at the end */
make("tubeBrush",250,48,({p,l,e,grd})=>{ let n=11; const J=()=>((n=n*16807%2147483647)/2147483647-.5), Y=24, wire="M5 24Q5 13 15 13Q25 13 28 24Q25 35 15 35Q5 35 5 24ZM28 24H140";
  let g=l(wire,INK,5.6)+l(wire,"#ced4da",3)+l([...Array(21)].map((_,i)=>`M${33+i*5} 25.4l3 -2.8`).join(""),"#5f6870",1.2,.9);
  /* bristles: each one is a thin line from the wire to the edge. The tips make an uneven edge */
  const T=[], X0=134, X1=212, r=x=>Math.min(17.4,9+(x-X0)*.9); for(let x=X0;x<=X1;x+=2.6) T.push([x,x+J()*3,r(x)+J()*2.6]);
  const tip=[-78,-60,-44,-28,-12,4,20,36,52,68,82].map(a=>{ const t=a*Math.PI/180, k=17.6+J()*2.6; return [X1+k*1.35*Math.cos(t),Y+k*Math.sin(t)]; });
  const edge=[...T.map(([,x,h])=>[x,Y-h]),...tip,...T.slice().reverse().map(([,x,h])=>[x+1,Y+h])], zig=edge.map(([x,y],i)=>{ const q=edge[i+1]||edge[0], mx=(x+q[0])/2, my=(y+q[1])/2; return `${x.toFixed(1)} ${y.toFixed(1)}L${(mx+(X0+X1)/2*0-(mx-Math.min(X1,Math.max(X0,mx)))*.14).toFixed(1)} ${(my-(my-Y)*.17).toFixed(1)}`; }).join("L");
  g+=p(`M${zig}Z`,grd("v","#ffffff","#e3eaee","#b9c6ce"),.75);
  g+=l(edge.map(([x,y])=>{ const bx=Math.min(X1,Math.max(X0,x-(x-X0)*.02)); return `M${bx.toFixed(1)} ${Y}L${(bx+(x-bx)*.93).toFixed(1)} ${(Y+(y-Y)*.93).toFixed(1)}`; }).join(""),"#8fa1ac",1.15,.95)+l([...Array(13)].map((_,i)=>`M${140+i*6} ${Y}l2 ${i%2?-11:11}`).join(""),"#ffffff",1.5,.95);
  return {w:240,h:48,full:g+l("M134 24H214",INK,3.4)+l("M134 24H214","#adb5bd",1.4)}; });
make("splint",180,48,({o,p,l,e,grd})=>{ let g=p("M6 17L154 9.6Q160 9.4 160 13V15Q160 18 154 18.4L8 25.6Q4 25.6 4 22V20Q4 17.2 6 17Z",grd("v","#f3d9ab","#dcb27a"))+l("M12 21L100 16.6M40 22.6L128 18","#a97b42",1.1,.6);
  if(o.state!=="new") g+=p("M136 10.6L154 9.6Q160 9.4 160 13V15Q160 18 154 18.4L138 19.2L141 16L135 14.4Z","#3b2b20",0);
  if(o.state==="glowing"||!o.state) g+=`<circle cx="156" cy="14" r="11" fill="#ff922b" opacity=".35"/>`+e(155,14,5,4,grd("r","#fff3bf","#ff922b","#e8590c"),.5)+l("M158 4Q163 -2 158 -7T160 -15","#adb5bd",1.4,.8);
  if(o.state==="burning") g+=`<g transform="translate(155 15) scale(1.6)">${p("M0 2C-7 0 -7 -6 -3.4 -10.4Q-.8 -13.6 0 -18Q.8 -13.6 3.4 -10.4C7 -6 7 0 0 2Z","#ffd43b",.5)}<path d="M0 0C-3 -1 -3 -5 1 -8C4 -4 4 -1 0 0Z" fill="#ff922b"/></g>`;
  return {w:180,h:48,full:`<g transform="translate(0 20)">${g}</g>`}; });
/* o.liquid, o.fill */
make("cuvette",40,104,({o,p,l,b,grd})=>{ const c=o.liquid||"#5c9ede", f=o.fill==null?.75:o.fill, y=96-80*f; let g=p("M6 8L12 4H36V92L30 98H6Z","#f3f9fc",0)+(f>0?`<path d="M6 ${y}L12 ${y-3}H36V92L30 98H6Z" fill="${grd("h",...tone(hex(c,"#5c9ede"),.9,1.45,1.05))}"/><path d="M30 ${y}L36 ${y-3}V92L30 98Z" fill="${EQ.shade(hex(c,"#5c9ede"),.8)}" opacity=".7"/><path d="M6 ${y}H30L36 ${y-3}" fill="none" stroke="${EQ.shade(hex(c,"#5c9ede"),.62)}" stroke-width="1.6"/>`:"");
  return g+p("M6 8L12 4H36V92L30 98H6Z","none")+l("M6 8H30V98M30 8L36 4",INK,1.6)+l("M11 15V88","#fff",3.4,.95)+l("M18 15V20","#fff",2,.8)+b(21,13,6,4,1,"none",.45); });
/* a glass desiccator: a heavy lid with a knob, greased rims, a plate with holes and blue drying beads */
make("desiccator",200,206,({o,p,l,b,e,grd})=>{ const G=()=>grd("h","#bcd3df","#f4fafd","#ffffff","#e3eff5","#b9d0dc"), BASE="M20 104C20 122 26 130 38 138C46 143 48 148 48 156V184Q48 196 60 196H140Q152 196 152 184V156C152 148 154 143 162 138C174 130 180 122 180 104Z";
  let g=p(BASE,G(),0), n=5; const J=()=>((n=n*16807%2147483647)/2147483647-.5);
  g+=`<path d="M50.4 166Q100 174 149.6 166V184Q149.6 193.6 140 193.6H60Q50.4 193.6 50.4 184Z" fill="#2f5f9e"/>`; const B=[]; for(let r=0;r<4;r++) for(let i=0;i<14-(r%2);i++) B.push([56+i*6.8+(r%2)*3.4+J()*1.6,168+r*7.4+J()*1.8+(r<1?Math.sin(i/13*Math.PI)*2.6:0)]);
  g+=B.map(([x,y],i)=>`<circle cx="${x.toFixed(1)}" cy="${Math.min(190,y).toFixed(1)}" r="4" fill="${["#4a86d8","#6fa3ea","#3b74c4"][i%3]}" stroke="#1f4a82" stroke-width=".8"/><circle cx="${(x-1.2).toFixed(1)}" cy="${(Math.min(190,y)-1.3).toFixed(1)}" r="1.1" fill="#fff" opacity=".85"/>`).join("");
  /* the porcelain plate rests where the glass gets narrower */
  g+=p("M34 131V135Q36 146 100 146Q164 146 166 135V131Z","#d9d2c5",.75)+e(100,131,66,11,grd("v","#f3efe7","#ffffff"),.75)+[[58,130],[78,125.6],[100,124.4],[122,125.6],[142,130],[74,136.4],[126,136.4],[100,138]].map(([x,y])=>e(x,y,4.8,1.9,"#8d8577",.35)).join("");
  const cr=EQ.crucible({w:50}), wd=EQ.watchGlass?EQ.watchGlass({w:44}):null; g+=EQ.at(cr,48,134-cr.h)+p("M108 118H150Q148 132 129 132Q110 132 108 118Z",grd("h","#cfe2ec","#ffffff","#cfe2ec"),.75)+p("M110.6 121.6H147.4Q144 130 129 130Q114 130 110.6 121.6Z","#f1c40f",.3)+e(129,118,21,3.4,"#eef6fa",.7);
  /* the lid */
  g+=`<path d="M20 92C20 52 52 34 90 31H110C148 34 180 52 180 92Z" fill="${G()}" opacity=".5"/>`+l("M20 92C20 52 52 34 90 31H110C148 34 180 52 180 92",INK,2.2)+l("M27 90C28 57 56 41 91 37.6H109C144 41 172 57 173 90","#8fb0c0",1.2,.8);
  g+=b(11,91,178,7.4,3.4,grd("v","#f4fafd","#c5dae6"),.9)+b(11,98.4,178,7.4,3.4,grd("v","#e4eff5","#b4cbd8"),.9)+l("M18 98.4H182","#fffbe6",1.8,.95)+l("M18 93.6H120","#fff",1.4,1);
  g+=p("M90 32Q93 27 90 22H110Q107 27 110 32Z",G(),.8)+e(100,14,13.4,9.6,grd("r","#ffffff","#dcebf3","#a9c5d3"),.95)+l("M91 12.4Q93.6 8 99 7.4","#fff",2.2,1);
  g+=l("M20 104C20 122 26 130 38 138C46 143 48 148 48 156V184Q48 196 60 196H140Q152 196 152 184V156C152 148 154 143 162 138C174 130 180 122 180 104",INK,2.2)+l("M36 82Q40 58 64 47","#fff",5,.95)+l("M70 44.4L77 42.4","#fff",5,.95)+l("M27.6 111Q29.6 123 41 131","#fff",3.2,.9)+l("M54.6 152V182","#fff",3.4,.85)+l("M164 60Q169 68 170 80","#fff",2.2,.8);
  return {w:200,h:200,full:g}; });
/* fine-pointed tweezers: two springy arms joined at the back, with ridges to hold. tip = the points */
make("tweezers",220,64,({p,l,b,e,grd})=>{ const LOW="M8 34C8 44 16 49 30 49C62 53 96 54 126 49L176 39Q200 34 213 32.6Q214.4 31.8 213 31L176 32.4L128 40.6C96 45 62 44 34 38.6Q26 37 24 31Z", TOP="M8 30C8 18 16 12.6 30 12C62 7 98 5.4 128 11L176 22.6Q200 28 213 29.4Q214.4 30.4 213 31L176 29.4L128 21.6C98 16.6 62 18.4 34 23.4Q26 25 24 32Q15 38 8 30Z";
  let g=p(LOW,grd("v","#ced4da","#8b959d","#6c757d"),.9)+l([78,84,90,96,102,108].map(x=>`M${x} ${x<95?45.4:45.2}V${x<95?51:50.6}`).join(""),INK,1.3,.55)+l("M136 41L176 34.6","#fff",1.2,.7);
  g+=b(136,20,4.4,19,1.6,grd("h","#868e96","#f1f3f5","#868e96"),.65);
  g+=p(TOP,grd("v","#ffffff","#dee2e6","#a3adb5"),.95)+l("M26 16.4C58 11.6 92 10 122 14.4L160 23","#fff",2,1);
  g+=p("M74 9.4Q93 7.4 113 9.6L112 18.4Q93 16 75 17.6Z","#c3cad0",.6)+l([79,84,89,94,99,104,109].map(x=>`M${x} 9.4V16.8`).join(""),INK,1.3,.7);
  g+=e(17,27,3.2,3.2,"#f1f3f5",.6)+l("M15.6 28.4L18.4 25.6",INK,1)+l([186,190,194,198,202].map(x=>`M${x} ${(29.8+(x-186)*.05).toFixed(1)}v1.8`).join(""),INK,.9,.8);
  return {w:220,h:60,full:g,more:k=>({tip:[213*k,31*k]})}; });
/* a sink with a tall faucet and two handles. o.on = water runs */
make("faucet",210,220,({o,p,l,b,e,grd})=>{ const M=()=>grd("h","#868e96","#ffffff","#ced4da","#7d878f"), tube="M86 142V54Q86 22 118 22Q150 22 150 54V72"; let g=p("M24 146H186L202 158H8Z",grd("v","#495057","#5c636a"),.9)+b(8,158,194,9,2,grd("v","#6c757d","#343a40"),.9);
  g+=p("M30 167H180V196Q180 210 164 210H46Q30 210 30 196Z",grd("v","#aab4bc","#dfe4e8","#aab4bc"))+l("M40 176V196","#fff",3,.7)+l("M54 150.6H158L164 155H48Z","#212529",3);
  if(o.on) g+=`<path d="M145 76H155L154 154H146Z" fill="${grd("h","#7fbde8","#e8f6fe","#8ec6ec")}" stroke="#3f8fd0" stroke-width="1.2"/>`+l("M138 154Q143 148 146 153M154 153Q158 148 163 154","#3f8fd0",1.8);
  g+=l(tube,INK,14)+l(tube,"#aab4bc",9.8)+`<g transform="translate(-1.6 -1)">${l(tube,"#ffffff",3,.95)}</g>`+b(143,68,14,9,2,M(),.8)+b(78,122,16,24,3,M(),.85);
  const cr=(x,c)=>b(x-6,126,12,20,2.4,M(),.8)+b(x-16,117,32,9,4.4,M(),.85)+e(x,115.6,6,3.6,c,.75); g+=cr(50,"#c92a2a")+cr(122,"#2f7fd8");
  return {w:210,h:218,full:g,more:k=>({spout:[150*k,77*k]})}; });
/* a gas tap for the burner. The yellow handle is across the pipe when it is closed */
make("gasValve",150,130,({o,p,l,b,e,grd})=>{ const M=()=>grd("h","#8a6a1f","#ffe9a8","#dca93a","#8a6a1f"), V=()=>grd("v","#ffe9a8","#dca93a","#8a6a1f"); let g=b(20,112,82,12,3,grd("v","#5c636a","#343a40"),.9)+l("M26 115.4H96","#fff",1.4,.35)+b(46,101,30,11,2.4,M(),.9)+b(52,56,18,46,2,M(),.9);
  g+=p("M70 62H86L89 58H94V62H99V58H104V62H109V58H114V62H119V58H124L134 63V71L124 76H119V72H114V76H109V72H104V76H99V72H94V76H89L86 72H70Z",V(),.85)+l("M74 65H84","#fff",1.6,.7)+b(44,50,34,34,7,V(),.95)+l("M49 56V76","#fff",2.2,.75);
  const h=b(-9,-7.5,54,15,7,grd("v","#ff8787","#e03131","#b02525"),.9)+l("M-2 -3H36","#fff",2,.6); g+=o.on?`<g transform="translate(61 40)">${h}</g>`:`<g transform="translate(61 45) rotate(-90)">${h}</g>`;
  return {w:150,h:130,full:g+(o.on?b(55,40,12,12,2,M(),.8)+e(61,40,4.4,4.4,"#f1f3f5",.7):e(61,45,4.4,4.4,"#f1f3f5",.7)),more:k=>({out:[134*k,67*k]})}; });
/* beaker tongs: finger loops at the left and two rubber-coated jaws that curve around a beaker. grip = the middle of the jaws */
make("beakerTongs",260,112,({p,l,b,e,grd})=>{ const rod=(d,s)=>l(d,INK,8.4)+l(d,s,4.8)+`<g transform="translate(-.4 -1.1)">${l(d,"#fff",1.4,.9)}</g>`, rub=(d,g)=>l(d,INK,13)+l(d,"#343a40",9)+l(g,"#adb5bd",1.8,.75);
  const A="M36 26L112 56C128 63 134 74 143 84", B="M36 86L112 56C128 49 134 38 143 28", loop=(y,s)=>rod(`M36 ${y}C44 ${y-s*3} 42 ${y-s*18} 26 ${y-s*18}C10 ${y-s*18} 5 ${y-s*8} 8 ${y-s*1}C11 ${y+s*5} 26 ${y+s*4} 36 ${y}`,"#cbd3d9");
  let g=loop(86,-1)+rod(B,"#b7c0c7")+rub("M143 28C160 8 190 5 212 13C228 19 239 29 244 41","M150 20C166 8 192 6 212 13");
  g+=loop(26,1)+rod(A,"#cbd3d9")+rub("M143 84C160 104 190 107 212 99C228 93 239 83 244 71","M150 90C166 102 192 104 212 97");
  return {w:256,h:112,full:g+e(114,56,7.6,7.6,"#dee2e6",.95)+e(114,56,4,4,"#adb5bd",.5)+l("M111.6 58.4L116.4 53.6",INK,1.4),more:k=>({grip:[196*k,56*k]})}; });
/* a loose coil of magnesium ribbon that stands on its edge, with one end pulled out */
make("mgRibbon",200,84,({p,l,grd})=>{ const h=12, ry=.4, cx=74, cy=36, S=[], TA=Math.PI*2*3.05, N=190; /* a real spiral, so every turn is seen from the same angle */
  for(let i=0;i<=N;i++){ const a=Math.PI/2-TA+TA*i/N, r=20+40*i/N; S.push([cx+r*Math.cos(a),cy+r*ry*Math.sin(a)]); }
  /* angles grow clockwise on the screen, so the ribbon ends at the front, and the loose end runs on to the right */
  const E=S[S.length-1], tail=[...Array(30)].map((_,i)=>{ const t=(i+1)/30; return [E[0]+t*118,E[1]+Math.sin(t*3.6)*7-t*5]; }); const Q=[], f=v=>v.toFixed(1);
  const mir=S.map(([x,y])=>[2*cx-x,y]), W=[...mir,...tail]; for(let i=0;i<W.length-1;i++){ const [x,y]=W[i],[X,Y]=W[i+1], dx=X-x, dy=(Y-y)/ry, L=Math.hypot(dx,dy)||1, nx=-dy/L, front=i>=mir.length?1:(y>cy?1:0); Q.push({y:(y+Y)/2,x,yy:y,X,Y,front,sh:.5+.5*Math.sin(nx*5.2+(front?.9:-.7)),i}); }
  const col=(t,fr)=>{ const a=fr?[125,136,145]:[92,102,110], b=fr?[252,253,254]:[176,186,193]; return `rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(",")})`; };
  Q.sort((a,b)=>a.y-b.y); return {w:200,h:84,full:Q.map(q=>{ const o=.35; return `<path d="M${f(q.x)} ${f(q.yy)}L${f(q.X)} ${f(q.Y)}V${f(q.Y+h)}L${f(q.x)} ${f(q.yy+h)}Z" fill="${col(q.sh,q.front)}" stroke="${col(q.sh,q.front)}" stroke-width="${o}"/><path d="M${f(q.x)} ${f(q.yy)}L${f(q.X)} ${f(q.Y)}M${f(q.X)} ${f(q.Y+h)}L${f(q.x)} ${f(q.yy+h)}" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>`; }).join("")+l(`M${f(W[0][0])} ${f(W[0][1])}V${f(W[0][1]+h)}M${f(W[W.length-1][0])} ${f(W[W.length-1][1])}V${f(W[W.length-1][1]+h)}`,INK,1.8)}; });
/* cut strips of magnesium */
make("mgStrips",150,60,({p,l,grd})=>[[12,10,-6],[20,26,4],[8,41,-3]].map(([x,y,a])=>`<g transform="rotate(${a} 75 ${y+5})">${p(`M${x} ${y}Q${x+50} ${y-4} ${x+122} ${y}V${y+9}Q${x+50} ${y+5} ${x} ${y+9}Z`,grd("h","#98a2aa","#ffffff","#c3cad0","#f1f3f5","#98a2aa"),.85)}${l(`M${x+8} ${y+2}Q${x+40} ${y} ${x+66} ${y}`,"#fff",1.4,.95)}</g>`).join(""));
/* curly shavings of calcium in a dish. o.dish=false leaves only the metal */
make("caTurnings",130,70,({o,p,l,e,grd})=>{ const dish=o.dish!==false, C=(x,y,r,k)=>{ const s=`translate(${x} ${y}) rotate(${r}) scale(${k})`, d="M-13 5C-16 -5 -7 -11 1 -8C9 -5 8 4 1 4C-4 4 -5 -1 -1 -2"; return `<g transform="${s}">${l(d,INK,7.4)}${l(d,"#b3b8b1",4.4)}<g transform="translate(-.6 -.9)">${l(d,"#ffffff",1.5,.9)}</g></g>`; };
  let g=dish?e(65,46,60,17,grd("v","#e4eff5","#f8fbfd"))+e(65,45,50,12.6,"#eef4f7",.5):""; g+=[[36,44,10,.8],[94,43,-30,.8],[54,40,120,.85],[76,38,200,.85],[45,48,250,.8],[86,50,60,.8],[64,28,-20,.85],[66,49,10,.95]].map(a=>C(...a)).join("");
  return {w:130,h:70,full:g+(dish?p("M5 46A60 17 0 0 0 125 46Q124 64 65 64Q6 64 5 46Z","#dcebf3",0).replace("<path","<path opacity=\".55\"")+l("M5 46A60 17 0 0 0 125 46Q122 63.6 65 63.6Q8 63.6 5 46Z",INK,2.2):"")}; });
/* small copper balls */
make("cuShot",130,74,({o,p,l,e,grd})=>{ const dish=o.dish!==false, B=(x,y)=>e(x,y,8,8,grd("r","#ffd9b8","#d9773a","#8f431a"),.75)+`<ellipse cx="${x-2.8}" cy="${y-3.2}" rx="2" ry="1.4" fill="#fff" opacity=".9"/>`;
  let g=dish?e(65,50,60,17,grd("v","#e4eff5","#f8fbfd"))+e(65,49,50,12.6,"#eef4f7",.5):""; g+=[[37,44],[52,41],[67,40],[82,41],[95,45],[45,51],[60,51],[75,51],[88,53],[46,33],[60,30],[75,31],[88,36],[67,21]].sort((a,b)=>a[1]-b[1]).map(a=>B(...a)).join("");
  return {w:130,h:74,full:g+(dish?p("M5 50A60 17 0 0 0 125 50Q124 68 65 68Q6 68 5 50Z","#dcebf3",0).replace("<path","<path opacity=\".55\"")+l("M5 50A60 17 0 0 0 125 50Q122 67.6 65 67.6Q8 67.6 5 50Z",INK,2.2):"")}; });
/* ---------- safety equipment ---------- */
make("eyewash",170,190,({o,p,l,b,e,grd})=>{ const G=()=>grd("h","#8f979e","#f8f9fa","#c3cad0","#7d878f"), on=o.on!==false; let g=b(76,104,18,70,2,G(),.9)+b(52,172,66,11,4,grd("v","#5c636a","#343a40"),.9);
  const jet=s=>`M${85+s*26} 60C${85+s*25} 30 ${85+s*16} 20 ${85+s*5} 34`; if(on) g+=[-1,1].map(s=>l(jet(s),"#3f8fd0",7)+l(jet(s),"#d6eefc",4.4)).join("")+[[80,44],[90,46],[85,54]].map(([x,y])=>`<path d="M${x} ${y-3}q3 5 0 6q-3 -1 0 -6Z" fill="#3f8fd0"/>`).join("");
  g+=[-1,1].map(s=>b(85+s*26-3.6,64,7.2,20,2,G(),.75)+p(`M${85+s*26-10} 60H${85+s*26+10}L${85+s*26+6} 68H${85+s*26-6}Z`,"#40c057",.85)).join("");
  g+=p("M19 80H151Q148 108 104 110H66Q22 108 19 80Z",grd("v","#ffe066","#f5b800"))+e(85,80,66,9,"#e8a900",.9)+e(85,81,54,5.6,"#fff3bf",.5)+l("M32 93Q40 102 58 104","#fff",3,.8);
  g+=b(119,84,34,26,3,"#2b8a3e",.9).replace("119","126")+p("M133 97Q143 88.6 153 97Q143 105.4 133 97Z","#fff",0)+e(143,97,2.8,2.8,"#2b8a3e",0);
  return {w:170,h:190,full:g}; });
make("safetyShower",150,260,({o,p,l,b,e,grd})=>{ const on=o.on, Y=()=>grd("h","#c98f00","#ffe680","#ffd43b","#c98f00"); let g=b(20,244,46,11,4,grd("v","#5c636a","#343a40"),.9);
  if(on) g+=l([68,78,88,98,108].map((x,i)=>`M${x} 56L${x+(i-2)*2} 236`).join(""),"#5aa9e0",2.6,.85).replace("/>",' stroke-dasharray="14 8"/>');
  const d="M43 246V34Q43 20 57 20H88V34"; g+=l(d,INK,15)+l(d,"#ffd43b",10.6)+`<g transform="translate(-2 -1.4)">${l(d,"#fff",2.6,.8)}</g>`+p("M78 34H98L117 52H59Z",grd("h","#c98f00","#ffe680","#ffd43b","#c98f00"))+b(56,51,64,6,3,"#f5b800",.85);
  g+=l("M66 27H128V96",INK,4.4)+l("M66 27H128V96","#ced4da",2)+p("M128 94L145 122H111Z","none",2.4).replace(`stroke="${INK}"`,'stroke="#c92a2a"')+p("M128 90L149 125H107Z","none",.55)+p("M128 99L140 119H116Z","none",.55);
  g+=b(24,116,38,48,3,"#2b8a3e",.95)+`<circle cx="43" cy="133" r="3.6" fill="#fff"/><path d="M37 154V143Q37 138.6 43 138.6Q49 138.6 49 143V154" fill="#fff"/>`+l("M36 124L38 128M43 122V126M50 124L48 128","#fff",1.8);
  return {w:154,h:260,full:g}; });
/* o.open = height of the glass, 0 to 1 */
make("fumeHood",240,260,({o,p,l,b,e,grd})=>{ const op=o.open==null?.35:o.open, sy=164-88*op, W=()=>grd("h","#dfe4e8","#ffffff","#dfe4e8"); let g=b(96,4,48,26,2,grd("h","#868e96","#f1f3f5","#868e96"),.9)+l("M108 8V26M120 8V26M132 8V26",INK,1.1,.3);
  g+=b(12,28,216,226,6,W())+b(12,28,216,28,6,grd("v","#ffffff","#ced4da"),.9)+b(26,38,34,9,4,"#343a40",.6)+[72,84].map((x,i)=>e(x,42.4,3.6,3.6,i?"#e9ecef":"#40c057",.6)).join("")+l("M168 38H214M168 43H214M168 48H214",INK,1.4,.4);
  g+=b(30,62,180,112,3,"#55616b")+p("M30 62H210L190 78H50Z","#3c464f",.5)+p("M50 78H190V158H50Z",grd("v","#7d8b96","#9dabb5"),.5)+p("M50 158H190L210 174H30Z","#c3cad0",.6)+l("M70 88H170M70 146H170",INK,2.4,.45);
  const bk=EQ.beaker({level:"icon",w:40,fill:.5,liquid:"#40c057"}), fl=EQ.flask({level:"icon",w:42,fill:.4,liquid:"#cc5de8"}); g+=EQ.at(bk,82,170-bk.h)+EQ.at(fl,128,170-fl.h);
  g+=`<rect x="31" y="63" width="178" height="${sy-63}" fill="#cfe8f5" opacity=".42"/>`+l(`M44 ${sy-10}L74 68M56 ${sy-10}L82 74`,"#fff",3,.55)+b(28,sy-4,184,9,3,grd("v","#f8f9fa","#868e96"),.9)+b(104,sy-1.6,32,4,2,"#343a40",.3);
  g+=b(8,174,224,11,3,grd("v","#5c636a","#25292d"),.95)+l("M14 177.6H226","#fff",1.4,.35)+b(24,192,92,54,3,W(),.85)+b(124,192,92,54,3,W(),.85)+b(104,212,5,16,2.4,"#868e96",.6)+b(131,212,5,16,2.4,"#868e96",.6)+[[218,"#ffd43b"]].map(()=>"").join("");
  return {w:240,h:260,full:g}; });
make("apron",140,190,({p,l,b,grd})=>l("M48 22Q46 4 70 4Q94 4 92 22",INK,6.6)+l("M48 22Q46 4 70 4Q94 4 92 22","#40454a",3.4)+l("M26 82Q8 88 4 104M114 82Q132 88 136 104",INK,6)+l("M26 82Q8 88 4 104M114 82Q132 88 136 104","#40454a",2.8)+p("M44 22Q70 28 96 22Q98 52 118 74Q124 128 120 176Q118 184 108 184H32Q22 184 20 176Q16 128 22 74Q42 52 44 22Z",grd("h","#33393f","#565e66","#3c4349","#2b3035"))+p("M44 116H96V142Q96 152 86 152H54Q44 152 44 142Z",grd("v","#545c64","#3c4349"),.75)+l("M70 118V151",INK,1.4,.6)+l("M48 121H92","#adb5bd",1.2,.6).replace("/>",' stroke-dasharray="3 3"/>')+l("M50 30Q49 56 34 74","#fff",2.4,.35)+l("M36 172Q32 150 33 130M106 172Q110 152 108 132",INK,1.6,.5));
make("fireBlanket",130,170,({p,l,b,e,grd})=>{ const L=(d,m,c)=>l(d,c||"#fff",m); return {w:130,h:178,full:b(10,8,110,140,7,grd("h","#ff7b7b","#e03131","#b02525"))+b(17,15,96,126,4,"none",.45)+l("M20 22V128","#fff",3,.55)+EQ.tx(65,38,"FIRE",{fs:19,c:"#fff",w:800})+EQ.tx(65,57,"BLANKET",{fs:16,c:"#fff",w:800})+b(34,68,62,58,4,"#fff",.8)
  +p("M42 122V94H88V122Z","#f4f0e6",.75)+l("M54 94V121M65 94V121M76 94V121","#b8ad98",1.4)+`<g transform="translate(65 93)">${p("M0 0C-11 -2 -10 -12 -3 -20C-3 -14 1 -14 3 -21C12 -12 11 -1 0 0Z","#ff922b",.7)}<path d="M0 -1C-5 -2 -4 -7 1 -11C5 -6 5 -2 0 -1Z" fill="#ffe066"/></g>`
  +[48,82].map(x=>p(`M${x-6} 146H${x+6}V166Q${x+6} 172 ${x} 172Q${x-6} 172 ${x-6} 166Z`,grd("h","#dee2e6","#ffffff","#ced4da"),.85)+l(`M${x-2.6} 158H${x+2.6}`,INK,1.2,.4)).join("")+l("M48 162Q65 170 82 162","none",0)}; });
make("glassBox",130,150,(q)=>{ const {p,l,b,e,grd}=q; let g=chunk(8,40,90,102,24,16,3,grd("v","#ffffff","#eef1f3"),"#f8f9fa",grd("v","#ced4da","#aeb7be"),q);
  g+=p("M34 31H98L88 38H24Z","#343a40",.7)+p("M46 34L41 12L58 6L66 33Z",grd("v","#eaf6fc","#b9dcee"),.75)+p("M66 34L72 10L90 22L82 34Z",grd("v","#f4fbfe","#c9e4f1"),.75)+l("M49 13L53 29M75 16L73 29","#fff",2,1);
  g+=b(8,54,90,32,0,"#1c7ed6",.8)+EQ.tx(53,68,"BROKEN",{fs:14,c:"#fff",w:800})+EQ.tx(53,82,"GLASS",{fs:14,c:"#fff",w:800})+p("M53 95L73 130H33Z","#ffd43b",.9)+l("M53 107V117M53 123.4V123.6",INK,3.6);
  return {w:130,h:150,full:g+l("M106 52V120","#fff",2,.6)}; });
/* ---------- end of the small pieces ---------- */
/* ---------- whole lab setups, part two. o.labels = names of the parts ---------- */
const glassTube=(d,w,{l},fill)=>l(d,INK,w+4.2)+l(d,fill||"#e9f4f9",w), shine=(d,{l},w=2.2)=>l(d,"#fff",w,.95);
const plug=(x,y,w,{l,grd})=>`<path d="M${x-w/2} ${y}H${x+w/2}L${x+w*.39} ${y+w*.62}H${x-w*.39}Z" fill="${grd("h","#c92a2a","#f06a3c","#a51d1d")}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`+l(`M${x-w*.34} ${y+4}L${x-w*.27} ${y+w*.62-4}`,"#fff",2,.5);
/* a gas pushes water out of an upside-down bottle. o.got = how much gas is in the bottle, 0 to 1 */
make("gasOverWater",520,300,(q)=>{ const {o,p,l,b,e,grd}=q, T=288, f=o.got==null?.5:o.got, WA=()=>grd("h","#8ec6ec","#dcf1fd","#c3e3f8","#86c0e8"), id="gw"+(EQ.gw=(EQ.gw||0)+1);
  const fl=EQ.flask({level:"scene",w:128,fill:.3,liquid:o.liquid,marks:false}), fx=74, fy=T-fl.h+6; let g="";
  /* the back of the trough and the water surface, seen from a little above */
  g+=p("M264 162H488V270H264Z","#eaf4f9",.6)+p("M244 186L264 162V270L250 284Z","#dfeef5",.5)+p("M508 186L488 162V270L502 284Z","#d6e7f0",.5);
  g+=`<path d="M248 212L264 192H488L504 212V274Q504 286 492 286H260Q248 286 248 274Z" fill="${WA()}"/><path d="M248 212L264 192H488L504 212Z" fill="${grd("v","#a5d3f2","#d9effc")}" stroke="#3f8fd0" stroke-width="1.5" stroke-linejoin="round"/>`+l("M280 199H306M452 203H478M292 206H312","#fff",1.8,.9);
  /* a shelf with a hole holds the bottle */
  g+=b(330,258,9,28,1.5,grd("h","#d5cdbf","#ffffff","#cfc6b6"),.75)+b(421,258,9,28,1.5,grd("h","#d5cdbf","#ffffff","#cfc6b6"),.75);
  const top=46, bot=250, B=`M350 ${bot}V224Q350 214 340 208Q330 202 330 190V60Q330 ${top} 344 ${top}H416Q430 ${top} 430 60V190Q430 202 420 208Q410 214 410 224V${bot}`, y=top+16+(bot-top-36)*f;
  g+=p(B+"Z","#f3f9fc",0)+`<defs><clipPath id="${id}"><path d="${B}Z"/></clipPath></defs><g clip-path="url(#${id})"><path d="M326 ${y}A54 6 0 0 0 434 ${y}V${bot}H326Z" fill="${WA()}"/><ellipse cx="380" cy="${y}" rx="51" ry="5.4" fill="#e3f4fd" stroke="#3f8fd0" stroke-width="1.5"/></g>`;
  const tube=`M${fx} ${fy+34}V42Q${fx} 26 ${fx+16} 26H274Q292 26 292 44V256Q292 272 308 272H364Q380 272 380 256V243`;
  g+=EQ.at(fl,fx-64,fy)+glassTube(tube,7.6,q)+shine(`M${fx-1.8} 116V42Q${fx-1.8} 24.4 ${fx+16} 24.4H270`,q,1.8)+shine("M290 60V180M290 224V252",q,1.8);
  g+=p("M322 250H372V259H322ZM388 250H438V259H388Z",grd("v","#ffffff","#d5cdbf"),.8);
  g+=plug(fx,fy-9,37,q)+b(fx-5.6,fy-14,11.2,6,2,"#a51d1d",.7)+[[-24,-13],[-8,-11],[10,-13],[26,-11]].map(([a,d])=>p(`M${fx+a-6} ${T+d+4}l3 -8l6 -1l4 7l-4 4Z`,"#adb5bd",.55)).join("")+[[fx-16,T-26,3.4],[fx+4,T-34,4.4],[fx+20,T-24,3],[fx-30,T-24,2.6],[fx+30,T-32,2.6]].map(([x,yy,r])=>`<circle cx="${x}" cy="${yy}" r="${r}" fill="#fff" fill-opacity=".8" stroke="#4a93c9" stroke-width="1"/>`).join("");
  g+=[[380,232,5],[372,214,4],[386,196,5],[376,176,4],[384,156,5]].filter(c=>c[1]>y+12).map(([x,yy,r])=>`<circle cx="${x}" cy="${yy}" r="${r}" fill="#fff" fill-opacity=".85" stroke="#4a93c9" stroke-width="1.2"/>`).join("");
  g+=l(B,INK,2.2)+`<path d="M344 244H416V250H344Z" fill="#e4eff5" fill-opacity=".6" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`+shine("M342 70V178",q,4.4)+shine("M342 184V190",q,4.4)+l("M418 74V170","#b4c9d4",1.6,.7);
  /* ripples where the bottle and the tube go through the surface */
  g+=l("M329 202A51 6.6 0 0 0 431 202M286 203A6.6 2.4 0 0 0 298 203","#2f7fc0",1.7,.9);
  /* the front glass and the rim */
  g+=`<path d="M248 212H504V274Q504 286 492 286H260Q248 286 248 274Z" fill="#a9d6f5" opacity=".2"/>`+l("M248 212H504","#3f8fd0",1.8,.9)+l("M245 188V274Q245 288 259 288H493Q507 288 507 274V188",INK,2.4);
  g+=`<path d="M238 180H514V188H238ZM238 180L262 157H490L514 180H503L485 162H267L249 180Z" fill="#dcebf3" fill-rule="evenodd" opacity=".9"/>`+l("M249 180L267 162H485L503 180",INK,1.3)+l("M238 180L262 157H490L514 180V188H238Z",INK,2.2)+l("M238 180H514",INK,1.3)+l("M246 184H330","#fff",2,1)+shine("M255 196V264",q,4)+shine("M263 220V252",q,2);
  if(o.labels) return {w:520,h:318,full:g+tag([[380,34,"gas collects here"],[184,16,"glass tube"],[fx,308,"reaction makes a gas"],[376,308,"trough of water"],[452,262,"shelf","start","M439 255L449 257"]])};
  return {w:520,h:292,full:g}; });
/* a U-tube of mercury joined to a bulb of gas. o.diff = height of the open side above the gas side, -1 to 1 */
make("manometer",390,300,(q)=>{ const {o,p,l,b,e,grd}=q, d=o.diff==null?.5:o.diff, xL=246, xR=316, xm=281, yL=172+44*d, yR=172-44*d, y0=92; let g="";
  /* base, board and the holder under the bulb */
  g+=b(66,146,9,124,2,grd("h","#868e96","#f8f9fa","#868e96"),.85)+b(206,26,150,244,7,grd("h","#d9a866","#f0cf98","#d9a866"))+l("M216 40Q214 120 217 250M347 44Q350 140 346 256","#a97b42",1.2,.5)+b(258,44,46,190,3,"#fffdf7",.7)+[[215,35],[347,35],[215,261],[347,261]].map(([x,y])=>e(x,y,3.2,3.2,"#dee2e6",.5)+l(`M${x-1.6} ${y+1.6}l3.2 -3.2`,INK,.9)).join("")+b(20,268,356,13,4,grd("v","#6c757d","#343a40"),.95)+l("M27 271.6H368","#fff",1.4,.35);
  g+=l([...Array(18)].map((_,i)=>{ const y=54+i*10, m=(i-9)%2===0?10:6; return `M${xm-m} ${y}H${xm+m}`; }).join(""),INK,1.2,.8);
  const U=`M150 ${y0}H226Q${xL} ${y0} ${xL} ${y0+20}V216Q${xL} 251 ${xm} 251Q${xR} 251 ${xR} 216V42`;
  g+=glassTube(U,15,q).replace('stroke-linecap="round"','stroke-linecap="butt"')+l(`M${xL} ${yL+3}V216Q${xL} 251 ${xm} 251Q${xR} 251 ${xR} 216V${yR+3}`,"#98a2aa",15).replace('stroke-linecap="round"','stroke-linecap="butt"')+l(`M${xL-2} ${yL+10}V216Q${xL-2} 252 ${xm} 252.6M${xR-2} ${yR+10}V216`,"#dee2e6",5,.95)+l(`M${xL-3.4} ${yL+14}V206M${xR-3.4} ${yR+14}V206`,"#ffffff",2,1);
  g+=[[xL,yL],[xR,yR]].map(([x,y])=>`<ellipse cx="${x}" cy="${y+3}" rx="7.5" ry="3.4" fill="#eef1f3" stroke="#5f6870" stroke-width="1.3"/>`).join("")+shine(`M156 ${y0-3}H224M${xL-3.4} ${y0+26}V${Math.max(y0+28,yL-8)}M${xR-3.4} 54V${yR-8}`,q,2.4);
  /* the open end, and metal clips that hold the tube on the board */
  g+=e(xR,42,10.4,4.2,"#dcebf3",.85)+e(xR,42,6.4,2.2,"#5f7785",.4)+[[xR,72],[xL,238],[xR,238]].slice(0,1).concat([[xm,251]]).map(([x,y],i)=>i?b(x-5,y-12,10,24,2,grd("h","#adb5bd","#f8f9fa","#868e96"),.8)+e(x,y+16,2.6,2.6,"#dee2e6",.5):b(x-16,y-5,32,10,2,grd("v","#f8f9fa","#868e96"),.8)+[-12.6,12.6].map(k=>e(x+k,y,1.7,1.7,INK,0)).join("")).join("");
  /* the bulb: its neck goes into a rubber sleeve, and the glass tube goes into the other end */
  const BU=`M112 ${y0-7}H146V${y0+7}H112A46 46 0 1 1 112 ${y0-7}Z`; g+=p(BU,grd("r","#ffffff","#e6f3f9","#c3dbe7"))+l("M34 70Q42 54 58 48","#fff",4.6,1)+l("M31 80V84","#fff",4.6,1)+l(`M108 ${y0-4}H128`,"#fff",2,1);
  g+=[[52,72],[80,62],[92,92],[62,112],[44,96],[84,116],[70,88],[56,56]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#4dabf7" stroke="${INK}" stroke-width="1.3"/>`).join("");
  g+=p(`M132 ${y0-11}H166Q169 ${y0-11} 169 ${y0-8}V${y0+8}Q169 ${y0+11} 166 ${y0+11}H132Q129 ${y0+11} 129 ${y0+8}V${y0-8}Q129 ${y0-11} 132 ${y0-11}Z`,grd("v","#f59f5b","#e8773a","#b9501d"),.9)+l(`M134 ${y0-7}H164`,"#fff",1.8,.6)+l(`M135 ${y0-10}V${y0+10}M163 ${y0-10}V${y0+10}`,"#8a3a12",1.4,.7);
  g+=p("M42 126Q70 150 99 126L103 131Q74 160 38 131Z",grd("h","#868e96","#f1f3f5","#868e96"),.85)+b(60,146,21,9,2,"#495057",.8);
  if(Math.abs(d)>.08){ const a=Math.min(yL,yR)+3, z=Math.max(yL,yR)+3; g+=l(`M${xL+9} ${yL+3}H${xm+8}M${xR-9} ${yR+3}H${xm-8}`,"#c92a2a",1.6)+l(`M${xm} ${a+3}V${z-3}M${xm-4} ${a+7}L${xm} ${a+2}L${xm+4} ${a+7}M${xm-4} ${z-7}L${xm} ${z-2}L${xm+4} ${z-7}`,"#c92a2a",2.2); }
  if(o.labels) return {w:510,h:300,full:g+tag([[70,34,"gas sample"],[xR,18,"open to the air"],[372,yR+14,"mercury","start",`M326 ${yR+20}L368 ${yR+10}`],[372,Math.max(yL,yR)+6,"height difference","start",`M${xm+8} ${(yL+yR)/2+10}L368 ${Math.max(yL,yR)+1}`]])};
  return {w:390,h:286,full:g}; });
/* paper chromatography: the solvent climbs and carries the colors. The mixture in the middle has the same colors as the two single dyes. o.run = 0 (just started) to 1 (finished) */
make("chromatography",220,262,(q)=>{ const {o,p,l,b,e,grd}=q, r=o.run==null?1:o.run, bk=k=>EQ.beaker({level:"scene",w:196,fill:.15,marks:false,part:k}), H=bk("back").h, y0=258-H, base=200, top=base-124*r, X=[82,110,138], cl="ch"+(EQ.ch=(EQ.ch||0)+1);
  let g=EQ.at(bk("back"),12,y0)+`<path d="M69 ${y0-6}H156V231H69Z" fill="#c9bfa8" opacity=".7"/>`+p(`M66 ${y0-10}H153V230H66Z`,grd("h","#f3ecdc","#fffdf7","#fffdf7","#f3ecdc"),.85);
  if(r>0) g+=`<defs><clipPath id="${cl}"><path d="M67 0H152V229H67Z"/></clipPath></defs><g clip-path="url(#${cl})"><path d="M66 ${top-13}Q80 ${top-18} 96 ${top-14}T126 ${top-15}T154 ${top-13}V230H66Z" fill="${grd("v","#cfe8f8","#9fd0f2")}" opacity=".6"/>${l(`M66 ${top-13}Q80 ${top-18} 96 ${top-14}T126 ${top-15}T154 ${top-13}`,"#3f8fd0",1.6)}</g>`;
  g+=l(`M70 ${base}H149`,"#6c757d",1.4).replace("/>",' stroke-dasharray="none"/>')+X.map((x,i)=>EQ.tx(x,base+17,["1","mix","2"][i],{fs:11,c:"#5f6870",w:700})).join("");
  const D=[["#e03131",.62],["#2f6fd6",.32]], spot=(x,c,k)=>{ const y=base-108*r*k; return `<path d="M${x-7} ${y-1}C${x-7} ${y-7-r*2} ${x+7} ${y-7-r*2} ${x+7} ${y-1}C${x+7} ${y+5+r*4} ${x+2} ${y+7+r*9} ${x} ${y+8+r*11}C${x-2} ${y+7+r*9} ${x-7} ${y+5+r*4} ${x-7} ${y-1}Z" fill="${c}" opacity=".28"/>`+`<ellipse cx="${x}" cy="${y}" rx="7.4" ry="${4.4+2.4*r}" fill="${c}" opacity=".9"/><ellipse cx="${x-2}" cy="${y-1.6}" rx="2.4" ry="1.4" fill="#fff" opacity=".4"/>`; };
  g+=r<.05?X.map((x,i)=>e(x,base,5.4,4.6,["#e03131","#4b3a6b","#2f6fd6"][i],0)).join(""):spot(X[0],...D[0])+spot(X[1],"#f5b800",.94)+spot(X[1],...D[0])+spot(X[1],...D[1])+spot(X[2],...D[1])+X.map(x=>`<circle cx="${x}" cy="${base}" r="2" fill="#6c757d" opacity=".6"/>`).join("");
  g+=EQ.at(bk("front"),12,y0);
  /* a wooden rod across the beaker, and a clip that holds the paper on it */
  g+=b(2,y0-13,216,10,5,grd("v","#f3d9ab","#dcb27a","#b98849"),.9)+l(`M12 ${y0-10}H84`,"#fff",1.6,.7)+l(`M150 ${y0-7}Q176 ${y0-8.6} 206 ${y0-7}`,"#8a5a2b",1.1,.6)+p(`M66 ${y0-10}Q66 ${y0-17} 74 ${y0-17}H145Q153 ${y0-17} 153 ${y0-10}V${y0+1}H66Z`,"#fffdf7",.85)+l(`M70 ${y0-12}H149`,"#d6ccb6",1.2);
  g+=l(`M103 ${y0-18}V${y0-28}Q103 ${y0-33} 109.6 ${y0-33}Q116 ${y0-33} 116 ${y0-28}V${y0-18}`,INK,4.4)+l(`M103 ${y0-18}V${y0-28}Q103 ${y0-33} 109.6 ${y0-33}Q116 ${y0-33} 116 ${y0-28}V${y0-18}`,"#dee2e6",2)+p(`M94 ${y0+3}L98 ${y0-19}H121L125 ${y0+3}Z`,grd("v","#5c636a","#25292d"),.85)+l(`M100 ${y0-14}L97.6 ${y0-2}`,"#fff",1.6,.5);
  const oy=36-y0, sh=s=>`<g transform="translate(0 ${oy})">${s}</g>`;
  if(o.labels) return {w:370,h:262+oy,full:sh(g+tag([[230,y0+18,"paper strip","start",`M156 ${y0+14}H225`],[230,top-9,"solvent front","start",`M156 ${top-14}H225`],[230,138,"separated colors","start","M148 134H225"],[230,base+4,"starting line","start",`M154 ${base}H225`],[230,244,"solvent","start","M196 240H225"]]))};
  return {w:220,h:262+oy,full:sh(g)}; });
/* two liquids that do not mix. o.top, o.bottom = colors; o.open = the tap is open */
make("sepFunnel",250,430,(q)=>{ const {o,p,l,b,e,grd}=q, T=422, cx=140, cT=o.top||"#ffd43b", cB=o.bottom||"#8fc7f0", id=grd("v","#fff","#fff").slice(5,-1)+"f";
  const F="M129 50V86C108 92 94 110 94 132C94 164 124 190 132 226V246H148V226C156 190 186 164 186 132C186 110 172 92 151 86V50Z", GL=()=>grd("h","#cfe2ec","#ffffff","#d3e6ef");
  const bk=k=>EQ.beaker({level:"scene",w:116,fill:o.open?.34:.12,liquid:cB,marks:false,part:k}), bh=T-bk("back").h; let g=stand(34,16,12,214,T,q)+EQ.at(bk("back"),cx-58,bh);
  /* the ring goes around the narrow part and holds the glass up */
  const RG=(d)=>l(d,INK,9)+l(d,"#868e96",5)+`<g transform="translate(0 -1)">${l(d,"#dee2e6",1.4,.9)}</g>`; g+=b(42,176.6,64,7,3,grd("v","#f8f9fa","#868e96"),.8)+boss(34,180,q)+RG("M104 180A36 9 0 0 1 176 180");
  g+=`<defs><clipPath id="${id}"><path d="${F}"/></clipPath></defs>`+p(F,GL(),0)+`<g clip-path="url(#${id})"><path d="M80 112A60 7 0 0 0 200 112V158H80Z" fill="${grd("h",...tone(hex(cT,"#ffd43b"),.9,1.4,1,.85))}"/><path d="M80 154A60 6 0 0 0 200 154V252H80Z" fill="${grd("h",...tone(hex(cB,"#8fc7f0"),.88,1.4,1,.85))}"/><ellipse cx="${cx}" cy="112" rx="42" ry="5.6" fill="${EQ.shade(hex(cT,"#ffd43b"),1.22)}" stroke="${EQ.shade(hex(cT,"#ffd43b"),.62)}" stroke-width="1.5"/><path d="M80 154A60 6 0 0 0 200 154" fill="none" stroke="${EQ.shade(hex(cB,"#8fc7f0"),.6)}" stroke-width="1.8"/></g>`+p(F,"none")+shine("M103 140Q101 118 116 102",q,4.6)+shine("M107 152L110 158",q,4.6)+l("M176 124Q178 142 168 158","#fff",2,.7);
  g+=RG("M104 180A36 9 0 0 0 176 180");
  /* a ground-glass neck, and a stopper that fits inside it */
  g+=b(126.6,50,26.8,27,2.4,"#dfeaf0",.8)+l("M130 56H150M130 61H150M130 66H150M130 71H150","#b4c9d4",1.1,.9)+b(123,47,34,7,3,"#eef6fa",.85)+p("M131 47L129.6 38H150.4L149 47Z","#dcebf3",.8)+p("M124 38Q121 30 126 24H154Q159 30 156 38Z",grd("h","#b9d5e2","#ffffff","#b9d5e2"),.95)+l("M129 27.6V34","#fff",2.4,1)+l("M140 25V37M148 25V37","#9db9c7",1.1,.7);
  /* the tap: a glass barrel across the stem, with a plastic key in it. The key points down when it is open */
  g+=p("M135 262H145V320L135 312Z",GL(),.85)+l("M137.6 270V306","#fff",1.6,1)+(o.open?`<path d="M137.4 262H142.6V316L137.4 312Z" fill="${EQ.shade(hex(cB,"#8fc7f0"),.95)}"/>`:"");
  g+=b(118,240,44,20,5,GL(),.95)+l("M122 244.6H158","#fff",2,1)+b(113,243,7,14,2.4,"#f1f3f5",.8)+b(160,243,9,14,2.4,"#2f6fd6",.8)+p("M131 262V266H149V262Z","#eef6fa",.7);
  g+=e(cx,250,8,8,"#2f6fd6",.85)+(o.open?b(135.4,238,9.2,40,4.4,grd("h","#5c94ee","#2f6fd6","#1f4fa3"),.85):b(124,245.4,40,9.2,4.4,grd("v","#5c94ee","#2f6fd6","#1f4fa3"),.85))+e(cx,250,3,3,"#dbe7fb",.5);
  if(o.open) g+=[326,344,364].map(y=>`<path d="M139 ${y}q5 7 0 9q-5 -2 0 -9Z" fill="${EQ.shade(hex(cB,"#8fc7f0"),.7)}"/>`).join("");
  g+=EQ.at(bk("front"),cx-58,bh);
  if(o.labels) return {w:390,h:430,full:g+tag([[224,36,"stopper","start","M160 31H219"],[224,132,"less dense liquid","start","M174 128H219"],[224,176,"denser liquid","start","M162 172H219"],[224,255,"tap","start","M172 250H219"]])};
  return {w:250,h:430,full:g}; });
/* suction pulls the liquid through the filter paper */
make("buchner",400,300,(q)=>{ const {o,p,l,b,e,grd}=q, T=296, c=o.solid||"#f8f9fa", fl=EQ.flask({level:"scene",w:154,fill:.26,liquid:o.liquid,marks:false}), x=138, y=T-fl.h, dy=122-y, tr=s=>`<g transform="translate(0 ${dy})">${s}</g>`, sy=y+38; let g="";
  const PC=()=>grd("h","#d5cdbf","#ffffff","#f8f5ef","#cfc6b6");
  /* the stand and the back of the clamp */
  g+=stand(24,y-96,8,232,T+1,q)+b(32,y+15,92,7,3,grd("v","#f8f9fa","#868e96"),.8)+boss(24,y+18.5,q);
  /* the stem hangs inside the neck */
  g+=EQ.at(fl,x-77,y)+p(`M${x-8} ${y-26}V${y+58}L${x+8} ${y+68}V${y-26}Z`,PC(),.85)+l(`M${x-4} ${y+22}V${y+54}`,"#fff",2,1);
  /* the side arm is part of the glass. Its ridges hold the hose */
  g+=`<path d="M${x+15} ${sy-6}H${x+30}V${sy+6}H${x+15}Z" fill="#eef6fa"/>`+p(`M${x+19} ${sy-9}Q${x+22} ${sy-6} ${x+28} ${sy-6}H${x+62}V${sy+6}H${x+28}Q${x+22} ${sy+6} ${x+19} ${sy+9}`,"#eef6fa",.9)+shine(`M${x+24} ${sy-2.6}H${x+36}`,q,2);
  g+=EQ.hose(`M${x+44} ${sy}H${x+70}C${x+110} ${sy} ${x+104} ${y-14} ${x+144} ${y-14}H${x+246}`,{w:17,kind:"rubber",from:"open",to:"open"})+b(x+47,sy-11.6,9,23.2,2,grd("v","#f8f9fa","#868e96"),.8)+b(x+48.6,sy-16,5.8,5.6,1.4,"#495057",.6);
  /* the clamp holds the neck */
  g+=p(`M${x-28} ${y+12}H${x+22}Q${x+27} ${y+12} ${x+27} ${y+18.5}Q${x+27} ${y+25} ${x+22} ${y+25}H${x-28}Z`,grd("v","#6c757d","#495057","#343a40"),.85)+l(`M${x-22} ${y+15.6}H${x+16}`,"#fff",1.5,.45);
  g+=plug(x,y-11,42,q)+b(x-24,y-14,48,6,2.6,"#c92a2a",.8);
  /* a porcelain funnel: straight walls, a sloped bottom and a stem */
  g+=p(`M${x-54} ${y-104}V${y-60}Q${x-54} ${y-52} ${x-47} ${y-49}L${x-15} ${y-34}Q${x-9} ${y-31} ${x-9} ${y-14}H${x+9}Q${x+9} ${y-31} ${x+15} ${y-34}L${x+47} ${y-49}Q${x+54} ${y-52} ${x+54} ${y-60}V${y-104}Z`,PC());
  g+=p(`M${x-58} ${y-106}A58 11.6 0 0 1 ${x+58} ${y-106}V${y-101}A58 11.6 0 0 1 ${x-58} ${y-101}Z`,PC(),.95)+e(x,y-106,58,11.6,"#fbf8f2",.9)+e(x,y-104.6,49,8.6,"#c9bfae",.7)+e(x,y-101.6,46,7,"#ffffff",.5);
  g+=p(`M${x-36} ${y-101}Q${x-25} ${y-114} ${x-9} ${y-112}Q${x+4} ${y-121} ${x+18} ${y-112}Q${x+32} ${y-111} ${x+37} ${y-101}Q${x} ${y-94} ${x-36} ${y-101}Z`,grd("v",...tone(hex(c,"#f8f9fa"),1.3,.93)),.75)+[[-22,-105],[-8,-109],[6,-113],[18,-107],[-2,-102],[27,-104],[-14,-100]].map(([a,d])=>`<rect x="${x+a}" y="${y+d}" width="3.6" height="3.6" fill="#fff" stroke="#98a2aa" stroke-width=".7" transform="rotate(30 ${x+a} ${y+d})"/>`).join("");
  g+=l(`M${x-45} ${y-86}V${y-62}`,"#fff",4.4,1)+l(`M${x-52} ${y-56}A54 9 0 0 0 ${x+52} ${y-56}`,"#a99f8e",1.4,.9)+l(`M${x-30} ${y-42}L${x-15} ${y-35}`,"#fff",2.4,.9)+[y+78,y+96].map(k=>`<path d="M${x} ${k}q4 6 0 8q-4 -2 0 -8Z" fill="#3f8fd0"/>`).join("");
  const H=T+dy+6; if(o.labels) return {w:420,h:H,full:tr(g+tag([[210,y-100,"solid on filter paper","start",`M${x+44} ${y-104}H205`],[210,y-72,"Büchner funnel","start",`M${x+58} ${y-76}H205`],[388,y-34,"to the vacuum pump","end",""],[250,T-22,"filtered liquid","start",`M${x+68} ${T-26}H245`]]))};
  return {w:390,h:H,full:tr(g)}; });
/* the electrolysis of water. o.got = how far it has run, 0 to 1. The side at the left makes hydrogen, twice as much as the oxygen at the right */
make("hofmann",340,410,(q)=>{ const {o,p,l,b,e,grd}=q, f=o.got==null?.6:o.got, T=402, xL=96, xR=220, xC=158, top=78, yH=top+14+150*f, yO=top+14+75*f, id=grd("v","#fff","#fff").slice(5,-1)+"h", WA=()=>grd("h","#8ec6ec","#dcf1fd","#86c0e8"), GL=()=>grd("h","#d5e6ee","#fbfdfe","#d5e6ee"); let g=stand(28,14,8,288,T,q);
  /* one arm behind the glass holds both tubes */
  g+=b(34,221,216,7,3,grd("v","#f8f9fa","#868e96"),.8)+boss(28,224.5,q);
  /* one piece of glass: two tubes and a bulb, joined by a cross tube */
  const tb=x=>`M${x-5} 52V60Q${x-14} 63 ${x-14} 74V318Q${x-14} 328 ${x-9} 332H${x+9}Q${x+14} 328 ${x+14} 318V74Q${x+14} 63 ${x+5} 60V52Z`;
  const BULB=`M${xC-9} 134Q${xC-10} 118 ${xC-22} 108Q${xC-31} 98 ${xC-31} 82V40H${xC+31}V82Q${xC+31} 98 ${xC+22} 108Q${xC+10} 118 ${xC+9} 134V286H${xC-9}Z`, X=`M${xL} 284H${xR}V302H${xL}Z`;
  g+=[X,BULB,tb(xL),tb(xR)].map(d=>`<path d="${d}" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round"/>`).join("")+[X,BULB,tb(xL),tb(xR)].map(d=>`<path d="${d}" fill="${GL()}"/>`).join("");
  g+=`<path d="M${xL} 284.6H${xR}V301.4H${xL}Z" fill="#a9d6f5"/><path d="M${xC-30.6} 66A30.6 5 0 0 0 ${xC+30.6} 66V82Q${xC+30.4} 98 ${xC+21.6} 107.6Q${xC+9.6} 118 ${xC+8.4} 134V287H${xC-8.4}V134Q${xC-9.6} 118 ${xC-21.6} 107.6Q${xC-30.4} 98 ${xC-30.6} 82Z" fill="${WA()}"/>`+e(xC,66,30,4.6,"#e3f4fd",0)+`<ellipse cx="${xC}" cy="66" rx="30" ry="4.6" fill="none" stroke="#3f8fd0" stroke-width="1.5"/>`;
  g+=[[xL,yH],[xR,yO]].map(([x,y])=>`<path d="M${x-13.6} ${y}V318Q${x-13.4} 327 ${x-9} 331.4H${x+9}Q${x+13.4} 327 ${x+13.6} 318V${y}Z" fill="${WA()}"/><ellipse cx="${x}" cy="${y}" rx="13.2" ry="3.2" fill="#e3f4fd" stroke="#3f8fd0" stroke-width="1.5"/>`).join("");
  g+=[xL,xR].map(x=>l([...Array(17)].map((_,i)=>`M${x+13.4} ${84+i*11}h-${i%4?5:10}`).join(""),INK,1.2,.8)+shine(`M${x-8} 80V206M${x-8} 238V262`,q,3.2)).join("")+shine(`M${xC-23} 52V58M${xC-23} 74V84`,q,3.8)+shine(`M${xC-5} 142V212M${xC-5} 236V276`,q,2)+l(`M${xL+20} 288H${xC-14}M${xC+14} 288H${xR-20}`,"#fff",1.8,.9);
  g+=e(xC,40,34,6,"#eef6fa",.95)+e(xC,40,28,3.8,"#cfe2ec",.5);
  /* taps: a nozzle above, a barrel across, and a blue key */
  g+=[xL,xR].map(x=>p(`M${x-3} 34L${x-2} 14H${x+2}L${x+3} 34Z`,"#eef6fa",.8)+b(x-13,33,26,17,4,GL(),.9)+l(`M${x-9} 37H${x+7}`,"#fff",1.8,1)+(k=>b(x+k*15-3,36,6,11,2,"#2f6fd6",.75)+e(x+k*22,41.5,5,9,grd("h","#5c94ee","#1f4fa3"),.8)+b(x-k*14.5-2.5,37,5,9,1.6,"#f1f3f5",.7))(x===xL?-1:1)+b(x-7,49,14,5,1.6,"#eef6fa",.7)).join("");
  /* metal strips go up through the stoppers. Screws under the stoppers hold the wires */
  g+=[xL,xR].map(x=>l(`M${x} 312V352`,INK,4.6)+l(`M${x} 312V352`,"#adb5bd",2)+b(x-6,264,12,50,1.4,grd("h","#98a2aa","#ffffff","#7d878f"),.75)+l(`M${x-2.6} 268V306`,"#fff",1.6,1)+plug(x,330,33,q)).join("");
  g+=[[xL,yH,9],[xR,yO,5]].map(([x,y,n],k)=>[...Array(n)].map((_,i)=>{ const yy=258-i*((258-y-12)/n); return `<circle cx="${x+[5,-5,1,7,-2][i%5]}" cy="${yy.toFixed(1)}" r="${2.2+(i%3)*.6}" fill="#fff" fill-opacity=".92" stroke="#4a93c9" stroke-width=".9"/>`; }).join("")).join("");
  /* the two clips in front of the tubes */
  g+=[xL,xR].map(x=>p(`M${x-20} 217H${x+20}V232H${x-20}Z`,grd("v","#6c757d","#495057","#343a40"),.85)+l(`M${x-14} 220.6H${x+8}`,"#fff",1.5,.45)+e(x+15,224.5,2.8,2.8,"#dee2e6",.5)).join("");
  const w1=`M${xL} 356V364Q${xL} 374 ${xL+10} 374H122`, w2=`M${xR} 356V364Q${xR} 374 ${xR-10} 374H194`; g+=l(w1,INK,5.4)+l(w1,"#495057",3)+l(w2,INK,5.4)+l(w2,"#e03131",3)+[xL,xR].map((x,i)=>b(x-6,350,12,8,2,i?"#e03131":"#495057",.75)).join("");
  g+=b(121,369,5,10,1,"#dee2e6",.7)+b(190,369,5,10,1,"#dee2e6",.7)+b(125,357,66,34,4,grd("v","#5c636a","#343a40","#25292d"),.95)+p("M169 357H187Q191 357 191 361V387Q191 391 187 391H169Z",grd("v","#ffd08a","#f5b04a","#c98a1e"),.8)+l("M131 361.6H186","#fff",1.8,.4)+l("M134 374H144M175 374H185M180 369V379","#fff",2.8);
  if(o.labels) return {w:420,h:410,full:g+tag([[xL-4,10,"hydrogen"],[xR,10,"oxygen"],[272,196,"water with","start",`M236 192H268`],[272,213,"a little acid","start",""],[272,290,"electrode","start","M228 286H268"],[300,378,"battery","start","M193 374H296"]])};
  return {w:300,h:410,full:g}; });
/* o.read = the number on the screen, o.liquid = the color of the sample. The top of the case is seen from a little above */
make("spectrophotometer",300,200,(q)=>{ const {o,p,l,b,e,grd}=q, c=o.liquid||"#5c9ede"; let g=[34,240].map(x=>b(x,186,28,8,3,"#212529",.6)).join("");
  /* the front, and the top that goes back */
  g+=p("M16 96L40 58Q43 54 48 54H252Q257 54 260 58L284 96Z",grd("v","#f8f9fa","#dee2e6"),.95)+p("M14 104Q14 96 22 96H278Q286 96 286 104V178Q286 188 276 188H24Q14 188 14 178Z",grd("v","#5c636a","#495057","#343a40"),.95)+l("M22 100.6H278","#fff",1.8,.5)+l("M46 59H150","#fff",2,1);
  /* the sample holder is a square well. Its lid is open at the back */
  g+=p("M64 60L60 16Q60 11 65 11H121Q126 11 126 16L124 60Z",grd("v","#6c757d","#343a40"),.9)+p("M70 54L67 20H119L118 54Z","#25292d",.5)+l("M64 17V30","#fff",1.6,.5)+b(68,57,8,5,1.4,"#adb5bd",.6)+b(112,57,8,5,1.4,"#adb5bd",.6)+p("M54 88L66 62H122L134 88Z","#25292d",.85)+p("M80 82L85 67H103L108 82Z","#0f1214",.5);
  const cu=EQ.cuvette({w:23,liquid:c}); g+=EQ.at(cu,82.4,79-cu.h)+p("M79 82L80.4 75.6H107.6L109 82Z","#40464c",.6)+l("M57 84.6H74M114 84.6H130","#fff",1.2,.3);
  g+=l("M176 64H240M173 70H243M170 76H246M167 82H249",INK,1.7,.4);
  /* screen, keys and dial on the front */
  g+=b(28,110,122,48,5,"#25292d",.85)+b(34,115.6,110,36.8,3,"#dcefc6",.5)+`<text x="89" y="141" font-family="'JetBrains Mono',ui-monospace,monospace" font-weight="700" font-size="22" fill="#26331f" text-anchor="middle">${o.read==null?"0.45 A":o.read}</text>`+l("M39 120H72","#fff",1.8,.7);
  g+=[["#40c057",34],["#fab005",62],["#4dabf7",90],["#dee2e6",118]].map(([k,x])=>b(x,166,22,11,3.4,k,.7)+l(`M${x+4} 169H${x+14}`,"#fff",1.3,.6)).join("");
  g+=l([...Array(11)].map((_,i)=>{ const a=(-220+i*26)*Math.PI/180; return `M${(218+31*Math.cos(a)).toFixed(1)} ${(140+31*Math.sin(a)).toFixed(1)}L${(218+(i%5?34.6:37)*Math.cos(a)).toFixed(1)} ${(140+(i%5?34.6:37)*Math.sin(a)).toFixed(1)}`; }).join(""),"#f1f3f5",1.6)+e(218,140,26,26,grd("v","#868e96","#25292d"),.9)+e(218,138.6,20,20,grd("r","#ffffff","#ced4da","#868e96"),.7)+l("M218 134L229 124","#c92a2a",3.2)+EQ.tx(218,182,"wavelength",{fs:12,c:"#f1f3f5",w:600});
  return {w:300,h:196,full:g}; });
/* Thomson's tube. o.field = the plates are charged, so the ray bends toward the positive plate */
make("cathodeRayTube",560,270,(q)=>{ const {o,p,l,b,e,grd}=q, on=o.field!==false, cy=112, D=`M50 ${cy-34}H316C372 ${cy-34} 388 ${cy-86} 448 ${cy-86}C500 ${cy-86} 524 ${cy-48} 524 ${cy}C524 ${cy+48} 500 ${cy+86} 448 ${cy+86}C388 ${cy+86} 372 ${cy+34} 316 ${cy+34}H50Q36 ${cy+34} 36 ${cy+20}V${cy-20}Q36 ${cy-34} 50 ${cy-34}Z`, RAY="#2fb344";
  const BR=()=>grd("v","#ffe9a8","#dca93a","#a87a1c"), SI=()=>grd("v","#ffffff","#ced4da","#868e96"), wire=(d,c)=>l(d,INK,5)+l(d,c,2.6);
  /* a wooden base and two holders */
  let g=p("M40 236H524L540 248H24Z",grd("v","#d9a866","#c08a4a"),.9)+b(24,248,516,13,3,grd("v","#b87f41","#8a5a2b"),.95)+l("M32 251.6H532","#f6dcb0",1.4,.6)+l("M70 257Q150 254 230 257M320 257Q400 254 500 257","#6b431c",1.1,.6);
  const hold=(x,y,w)=>b(x-6,y+8,12,238-y-8,2,grd("h","#6c757d","#adb5bd","#495057"),.85)+b(x-20,232,40,9,3,"#495057",.8)+p(`M${x-w} ${y-10}Q${x-w} ${y+10} ${x} ${y+10}Q${x+w} ${y+10} ${x+w} ${y-10}L${x+w+6} ${y-10}Q${x+w+6} ${y+17} ${x} ${y+17}Q${x-w-6} ${y+17} ${x-w-6} ${y-10}Z`,grd("v","#868e96","#495057"),.85); g+=b(92,cy+36,12,90,2,grd("h","#6c757d","#adb5bd","#495057"),.85)+b(78,232,40,9,3,"#495057",.8)+b(442,cy+88,12,38,2,grd("h","#6c757d","#adb5bd","#495057"),.85)+b(428,232,40,9,3,"#495057",.8);
  g+=p(D,grd("v","#f8fbfd","#e6f2f8","#cddfe9"),0);
  /* the screen is a coated disc inside the wide end */
  g+=`<ellipse cx="498" cy="${cy}" rx="14" ry="58" fill="${grd("h","#8ce99a","#d3f9d8")}" stroke="#2b8a3e" stroke-width="1.8"/>`+l([-40,-20,0,20,40].map(k=>`M${492} ${cy+k}h${k?8:12}`).join(""),"#2b8a3e",1.4,.8);
  const ey=on?cy-38:cy, d=`M78 ${cy}H262Q330 ${cy} 497 ${ey}`; g+=l(d,RAY,10,.22)+l(d,RAY,4)+l(d,"#d3f9d8",1.2,.9)+e(498,ey,6,10,"#69db7c",0)+e(498,ey,3,5.6,"#fff",0);
  /* the cathode is a metal disc. The two anodes are discs with a slit */
  const disc=(x,f)=>`<ellipse cx="${x}" cy="${cy}" rx="7" ry="23" fill="${f}" stroke="${INK}" stroke-width="1.8"/>`; g+=b(60,cy-3,14,6,1,"#adb5bd",.6)+`<path d="M73 ${cy-22}h5a7 22 0 0 1 0 44h-5a7 22 0 0 1 0 -44Z" fill="${grd("v","#868e96","#495057")}" stroke="${INK}" stroke-width="1.8"/>`+disc(73,grd("v","#f8f9fa","#adb5bd"));
  g+=[138,178].map(x=>`<path d="M${x} ${cy-23}h6a7 23 0 0 1 0 46h-6Z" fill="${BR()}" stroke="${INK}" stroke-width="1.8"/>`+disc(x,BR())+`<ellipse cx="${x}" cy="${cy}" rx="2.6" ry="6.4" fill="#3b2b20"/>`+l(`M${x-15} ${cy}H${x+1}`,RAY,4)+l(`M${x-3} ${cy-15}Q${x-1} ${cy-19} ${x+1} ${cy-19}`,"#fff",1.6,.9)).join("");
  const plate=(y,c)=>p(`M236 ${y+5}L246 ${y-5}H318L308 ${y+5}Z`,EQ.shade(c,1.3),.8)+b(236,y+5,72,5,.6,c,.8); g+=plate(cy-24,on?"#e03131":"#adb5bd")+plate(cy+17,on?"#6c757d":"#adb5bd");
  g+=p(D,"none")+shine(`M60 ${cy-26}H214M226 ${cy-26}H234`,q,3.6)+shine(`M410 ${cy-70}Q426 ${cy-78} 446 ${cy-78}`,q,5)+shine(`M456 ${cy-77}L464 ${cy-75}`,q,5)+l(`M70 ${cy+28}H300M420 ${cy+72}Q450 ${cy+82} 480 ${cy+66}`,"#9db9c7",1.6,.8);
  /* metal cap, clamp straps and wires */
  g+=b(18,cy-24,28,48,5,grd("v","#dee2e6","#868e96","#5c636a"),.95)+l(`M23 ${cy-18}H40`,"#fff",2,.9)+b(9,cy-5,10,10,2,"#adb5bd",.75)+[98].map(x=>b(x-7,cy-37,14,74,3,grd("v","#868e96","#495057","#343a40"),.85)+l(`M${x-3} ${cy-32}V${cy-6}`,"#fff",1.5,.4)).join("")+p(`M434 ${cy+80}H462V${cy+90}H434Z`,"#495057",.8);
  g+=wire(`M9 ${cy}H6Q4 ${cy} 4 ${cy+6}V206Q4 214 12 214H150`,"#495057")+wire(`M161 ${cy+34}V196`,"#e03131")+l(`M141 ${cy+22}V${cy+34}H181V${cy+22}`,INK,3.6)+l(`M141 ${cy+22}V${cy+34}H181V${cy+22}`,"#dca93a",1.6);
  g+=b(136,194,78,42,5,grd("v","#5c636a","#343a40","#25292d"),.95)+l("M143 199H206","#fff",1.6,.4)+EQ.tx(175,222,"10 kV",{fs:16,c:"#ffd43b",w:700});
  g+=wire(`M272 ${cy-26}V${cy-50}H336Q344 ${cy-50} 344 ${cy-42}V180Q344 214 330 214H318`,on?"#e03131":"#868e96")+wire(`M272 ${cy+26}V198`,on?"#495057":"#868e96");
  g+=b(238,196,80,40,4,grd("v","#5c636a","#343a40","#25292d"),.95)+p("M288 196H314Q318 196 318 200V232Q318 236 314 236H288Z",grd("v","#ffd08a","#f5b04a","#c98a1e"),.8)+l("M256 216H268M297 216H309M303 210V222","#fff",2.8)+l("M244 200.4H284","#fff",1.6,.4);
  if(!on) g+=b(262,cy+44,20,12,3,"#f8f9fa",.8)+l(`M267 ${cy+46}L277 ${cy+54}M277 ${cy+46}L267 ${cy+54}`,"#c92a2a",2.2);
  if(o.labels) return {w:560,h:290,full:g+tag([[70,62,"cathode (−)","middle",`M72 66V88`],[160,62,"anodes (+)","middle","M160 66L146 88M160 66L176 88"],[272,48,"charged plates","middle",""],[498,18,"glowing screen","middle","M498 22V52"]])};
  return {w:560,h:264,full:g}; });
/* Rutherford's experiment, seen from a little above. Most alpha particles pass straight through, a few bend, and very few bounce back */
make("goldFoil",520,300,(q)=>{ const {o,p,l,b,e,grd}=q, cx=316, cy=140, rx=182, ry=84, h=46, AL="#0070C0", R=Math.PI/180, at=(a,k=1,dy=0)=>[(cx+rx*k*Math.cos(a*R)).toFixed(1),(cy+ry*k*Math.sin(a*R)+dy).toFixed(1)];
  /* the round screen is a low wall with an opening at the left. a goes clockwise from the right */
  const wall=(a,z,sw)=>`M${at(a,1,-h/2).join(" ")}A${rx} ${ry} 0 ${Math.abs(z-a)>180?1:0} ${sw} ${at(z,1,-h/2).join(" ")}V${at(z,1,h/2)[1]}A${rx} ${ry} 0 ${Math.abs(z-a)>180?1:0} ${1-sw} ${at(a,1,h/2).join(" ")}Z`;
  let g=e(cx,cy+h/2+7,rx+16,ry+13,"#1b2328",0).replace("<ellipse",'<ellipse opacity=".07"')+p(wall(-166,0,1),grd("h","#b2ecbb","#ebfbee","#b9efc2"),.95)+l([...Array(12)].map((_,i)=>{ const a=-158+i*13.6; return `M${at(a,.997,-h/2+3).join(" ")}V${at(a,1,h/2-3)[1]}`; }).join(""),"#69c97a",1.1,.55);
  const back=a=>Math.sin(a*R)<-.02, ray=(a,w,op=1)=>{ const [x,y]=at(a,Math.abs(a)<9?.945:.985).map(Number), L=Math.hypot(x-cx,y-cy), ux=(x-cx)/L, uy=(y-cy)/L, X=x-10*ux, Y=y-10*uy; return l(`M${cx} ${cy}L${X.toFixed(1)} ${Y.toFixed(1)}`,AL,w,op)+`<path d="M${x} ${y}L${(X-uy*4.6).toFixed(1)} ${(Y+ux*4.6).toFixed(1)}L${(X+uy*4.6).toFixed(1)} ${(Y-ux*4.6).toFixed(1)}Z" fill="${AL}"/>`; }, flash=a=>{ const [x,y]=at(a,Math.abs(a)<9?.945:.985).map(Number); return l([0,60,120].map(t=>`M${(x-9*Math.cos(t*R)).toFixed(1)} ${(y-9*Math.sin(t*R)).toFixed(1)}L${(x+9*Math.cos(t*R)).toFixed(1)} ${(y+9*Math.sin(t*R)).toFixed(1)}`).join(""),"#fab005",1.8,.95)+e(x,y,4.6,4.6,"#fff9db",.4); };
  const RA=[[-138,2],[-52,2],[-5,3],[0,3],[5,3],[40,2]]; g+=RA.filter(([a])=>back(a)).map(([a])=>flash(a)).join("")+RA.filter(([a])=>back(a)).map(([a,w])=>ray(a,w)).join("");
  /* the foil stands in a frame, turned a little so that you can see its face */
  g+=e(cx,cy+48,25,8,grd("v","#868e96","#495057"),.85)+b(cx-3.4,cy+32,6.8,16,1,grd("h","#868e96","#f8f9fa","#868e96"),.7);
  g+=RA.filter(([a])=>!back(a)).map(([a,w])=>ray(a,w)).join("")+flash(5)+flash(0);
  const Fr=(k,z)=>`M${cx-13+k} ${cy-34+k*1.4+z}L${cx+13-k} ${cy-50+k*1.4+z+k*.6}V${cy+26-k*1.6+z}L${cx-13+k} ${cy+42-k*1.6+z}Z`; g+=p(`M${cx-13} ${cy-34}L${cx+13} ${cy-50}L${cx+17} ${cy-48}V${cy+28}L${cx-9} ${cy+44}L${cx-13} ${cy+42}Z`,"#495057",.9)+p(Fr(0,0),grd("v","#adb5bd","#6c757d"),.8)+p(Fr(4.4,0),grd("v","#fff3bf","#ffd43b","#d99e0b"),.7)+l(`M${cx-5} ${cy-20}L${cx+4} ${cy-26}M${cx-5} ${cy-11}L${cx-1} ${cy-13.6}`,"#fff",2.2,.95);
  g+=l(`M104 ${cy}H${cx-1}`,AL,8,.25)+l(`M104 ${cy}H${cx-1}`,AL,5)+l(`M104 ${cy}H${cx-1}`,"#ffd8a8",1.8)+e(cx,cy,5,7,"#fff3bf",0)+e(cx,cy,2.6,4,AL,0);
  /* the lead block has a narrow channel. The sample is inside */
  g+=chunk(16,cy-30,74,68,20,15,4,grd("v","#8b949c","#5c656d"),"#aeb6bd",grd("v","#5c656d","#454d54"),q)+`<ellipse cx="100" cy="${cy-2}" rx="5" ry="9.6" fill="#1b2023" stroke="${INK}" stroke-width="1.6"/>`+l(`M100 ${cy}H112`,AL,5)+l(`M100 ${cy}H112`,"#ffd8a8",1.8)+l(`M22 ${cy-23}H60`,"#fff",1.8,.5)+EQ.tx(53,cy+12,"α",{fs:28,c:"#fff",w:700});
  /* the near side of the wall. You see its plain outer face */
  const near=wall(0,166,1); g+=p(near,grd("h","#adb5bd","#f1f3f5","#dee2e6","#868e96"),.95)+l([...Array(11)].map((_,i)=>{ const a=9+i*15; return `M${at(a,1,-h/2+5).join(" ")}V${at(a,1,h/2-5)[1]}`; }).join(""),"#6c757d",1.1,.35);
  const rim=`M${at(-166,1,-h/2).join(" ")}A${rx} ${ry} 0 1 1 ${at(166,1,-h/2).join(" ")}`; g+=l(rim,INK,7)+l(rim,"#40c057",3.4)+l(`M${at(100,1,-h/2+9).join(" ")}A${rx} ${ry} 0 0 1 ${at(140,1,-h/2+9).join(" ")}`,"#fff",2.6,.9);
  if(o.labels){ const dy=26; return {w:520,h:312,full:`<g transform="translate(0 ${dy})">${g}</g>`+tag([[56,dy+cy+60,"alpha particle"],[56,dy+cy+77,"source in lead"],[cx,306,"detecting screen"],[cx,18,"gold foil","middle",`M${cx} 23V${dy+cy-46}`]])}; }
  return {w:520,h:266,full:g}; });
/* a mass spectrometer: ions bend in a magnetic field, and light ions bend the most */
make("massSpec",676,360,(q)=>{ const {o,p,l,b,e,grd}=q, cx=316, cy=262, R=150, y=cy-R, C=[["#e03131",-16],["#7048e8",0],["#1c7ed6",16]], P=(a,r)=>[+(cx+r*Math.cos(a)).toFixed(1),+(cy+r*Math.sin(a)).toFixed(1)], ME=()=>grd("v","#ffffff","#ced4da","#868e96"), DK=()=>grd("v","#6c757d","#495057","#2b3035");
  const seg=(u,v,a,z)=>`M${P(a,u).join(" ")}A${u} ${u} 0 0 1 ${P(z,u).join(" ")}L${P(z,v).join(" ")}A${v} ${v} 0 0 0 ${P(a,v).join(" ")}Z`, dot=(x,yy)=>`<circle cx="${x}" cy="${yy}" r="5.4" fill="#b02525" stroke="#fff" stroke-width="1.6"/><circle cx="${x}" cy="${yy}" r="1.8" fill="#fff"/>`;
  /* the magnet is behind the tube. Its field points toward you (the dots), so positive ions bend downward */
  let g=p(seg(R-68,R+68,-1.46,-.12).replace(/^/,""),"#8f1d1d",.9).replace("<path",'<path transform="translate(6 6)"')+p(seg(R-68,R+68,-1.46,-.12),grd("h","#ff8787","#e03131","#b02525"),.95)+`<path d="M${P(-1.4,R+62).join(" ")}A${R+62} ${R+62} 0 0 1 ${P(-.7,R+62).join(" ")}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".6"/>`+[-1.3,-1.02,-.74,-.46,-.2].map(a=>dot(...P(a,R+50))).join("")+[-1.24,-.8,-.32].map(a=>dot(...P(a,R-52))).join("");
  /* the metal tube, cut open so that you can see the ions */
  const tube=`M120 ${y}H${cx}A${R} ${R} 0 0 1 ${cx+R} ${cy}V288`, bt=s=>s.replace('stroke-linecap="round"','stroke-linecap="butt"'); g+=bt(l(tube,INK,68))+bt(l(tube,"#adb5bd",63.6))+bt(l(`M120 ${y-3}H${cx}A${R+3} ${R+3} 0 0 1 ${cx+R+3} ${cy}V288`,"#e9ecef",54))+bt(l(tube,INK,51.6))+bt(l(tube,"#f4f8fb",48.4))+l(`M212 ${y-18}H${cx}A${R+18} ${R+18} 0 0 1 ${P(-1.05,R+18).join(" ")}`,"#fff",3,1);
  /* flanges with bolts join the parts */
  const fl=(x,yy,v)=>v?b(x-43,yy-6,86,12,2.4,ME(),.9)+[-37,37].map(k=>b(x+k-3,yy-9,6,18,1.2,"#868e96",.6)).join(""):b(x-6,yy-43,12,86,2.4,grd("h","#868e96","#f8f9fa","#868e96"),.9)+[-37,37].map(k=>b(x-9,yy+k-3,18,6,1.2,"#868e96",.6)).join("");
  /* the ion source: a box with a window. The sample goes in at the top */
  g+=chunk(22,y-46,96,92,14,11,5,DK(),"#868e96",grd("v","#495057","#25292d"),q)+b(32,y-34,76,68,5,"#f4f8fb",.8)+l(`M37 ${y-29}H60`,"#fff",2.4,1);
  g+=b(58,y-86,18,46,2.4,grd("h","#cfe2ec","#ffffff","#cfe2ec"),.85)+b(52,y-94,30,10,3,grd("v","#5c94ee","#2f6fd6","#1f4fa3"),.85)+b(54,y-47,26,8,2,ME(),.75)+l(`M62 ${y-80}V${y-52}`,"#fff",2,1);
  g+=[[66,y-72],[69,y-60],[65,y-26],[71,y-13],[62,y-4],[70,y+6]].map(([x,yy])=>`<circle cx="${x}" cy="${yy}" r="4.4" fill="#adb5bd" stroke="${INK}" stroke-width="1.2"/>`).join("")+b(80,y+25,18,10,2,"#495057",.7)+l(`M89 ${y+24}V${y-26}`,"#2b8a3e",3).replace("/>",' stroke-dasharray="5 4"/>')+b(81,y-34,16,5,1,"#40c057",.6);
  g+=l(`M92 ${y}H132`,"#7048e8",4)+fl(133,y);
  /* charged plates: each one has a slit */
  g+=[[156,"#e03131"],[180,"#868e96"],[204,"#495057"]].map(([x,c])=>b(x,y-24,8,18,1.6,c,.8)+b(x,y+6,8,18,1.6,c,.8)+l(`M${x+2.4} ${y-21}V${y-11}`,"#fff",1.2,.6)+l(`M${x+4} ${y-34}V${y-46}`,INK,3.4)+e(x+4,y-48,5,5,c,.75)).join("");
  g+=l(`M132 ${y}H${cx-52}`,"#7048e8",4.4)+C.map(([c,s])=>l(`M${cx-54} ${y}H${cx-30}A${R+30+s} ${R+30+s} 0 0 1 ${cx+R+s} ${y+R+30+s}V290`,c,3.4)).join("")+C.map(([c,s],k)=>[.3,.62].map(t=>{ const a=-Math.PI/2+t*Math.PI/2+.06*k, r=R+30+s; return `<circle cx="${(cx-30+r*Math.cos(a)).toFixed(1)}" cy="${(y+r+r*Math.sin(a)).toFixed(1)}" r="${3.6+k*.9}" fill="${c}" stroke="${INK}" stroke-width="1.2"/>`; }).join("")).join("");
  g+=fl(cx+R,290,1);
  /* the detector and a computer that shows the spectrum */
  g+=chunk(cx+R-42,298,84,40,12,9,4,DK(),"#868e96",grd("v","#495057","#25292d"),q)+C.map(([c,s])=>e(cx+R+s,311,5.6,3.6,c,.6)).join("")+e(cx+R-30,327,3,3,"#40c057",.4)+l(`M${cx+R-18} 327H${cx+R+30}`,"#fff",1.6,.3);
  const w=`M${cx+R+54} 318H566Q576 318 576 308V292`; g+=l(w,INK,5.4)+l(w,"#495057",3)+b(570,276,32,22,2,DK(),.8)+b(552,294,68,9,3,ME(),.85)+b(528,176,130,102,7,DK(),.95)+b(537,185,112,78,3,"#f8fbfd",.6)+l("M548 254V194M548 254H642",INK,1.8)+[[568,"#e03131",26],[592,"#7048e8",50],[616,"#1c7ed6",16]].map(([x,c,h])=>b(x-5,253-h,10,h,1,c,.6)).join("")+e(593,270.6,2.2,2.2,"#40c057",0)+l("M533 181H596","#fff",1.6,.45);
  if(o.labels) return {w:676,h:360,full:g+tag([[88,y-86,"sample","start",`M78 ${y-88}L85 ${y-90}`],[70,y+66,"electron beam","middle",`M84 ${y+52}L89 ${y+38}`],[190,y-78,"charged plates"],[190,y-62,"speed up ions"],[232,y+72,"magnet","middle",`M258 ${y+66}L${P(-1.4,R-60).join(" ")}`],[378,cy+18,"light ions","end",`M382 ${cy+13}L${cx+R-22} ${cy+4}`],[378,cy+35,"bend the most","end",""],[cx+R+4,354,"detector","middle",""],[593,170,"mass spectrum","middle",""]])};
  return {w:676,h:344,full:g}; });
/* ---------- end of the lab setups ---------- */
D("dropper",k=>k.rep(3,i=>k.dk(`M${.42+i*.08} .1V.25`,1.1,.35)));
D("dropperBottle",k=>k.rep(6,i=>k.hi(`M${.34+i*.064} .165V.22`,1.1,.4))+k.dk("M.24 .4Q.5 .43 .76 .4",1.1,.35));
D("reagentBottle",k=>k.rep(6,i=>k.hi(`M${.4+i*.04} .165V.215`,1.1,.4))+k.dk("M.3 .3Q.5 .34 .7 .3",1.1,.3));
D("watchGlass",k=>k.dk("M.14 .36Q.5 .98 .86 .36",1,.35)+k.hi("M.22 .42Q.32 .66 .44 .72",2,.9));
D("stopper",k=>k.hi("M.16 .12L.26 .84",2,.45)+k.dk("M.09 .22Q.5 .3 .91 .22",1,.35));
D("vial",k=>k.rep(7,i=>k.hi(`M${.3+i*.066} .1V.2`,1.1,.35)));
D("jar",k=>k.dk("M.22 .27Q.5 .3 .78 .27",1.1,.35));
D("washBottle",k=>`<g transform="scale(${k.W/128})">`+k.rep(0,()=>"")+[64.6,69.4,74.2,83.8,88.6,93.4].map(x=>`<path d="M${x} 39V50.6" stroke="#7d1414" stroke-width="1.4" stroke-linecap="round" opacity=".55"/><path d="M${x+1.5} 39V50.6" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".45"/>`).join("")
  +`<path d="M64 36.8H88" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".75"/><rect x="71.6" y="28.4" width="14.8" height="6.6" rx="2.2" fill="#c92a2a" stroke="${INK}" stroke-width="1.8"/><path d="M74.4 30.6H80" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>`
  +`<path d="M77.6 25V22Q77.6 13.4 68.6 15.4L17.4 32.6" fill="none" stroke="#ffb3b3" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/><path d="M15 29.6L18.4 35.4" stroke="${INK}" stroke-width="1.2" opacity=".6"/><path d="M5.6 44.4L10.6 47.4" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`
  +`<path d="M57 57.4Q79 61.4 101 57.4" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linecap="round" opacity=".35"/></g>`);
D("condenser",k=>k.rep(6,i=>k.dk(`M${.28+i*.09} .34Q${.3+i*.09} .5 ${.28+i*.09} .66`,1,.2)));
D("petriDish",k=>k.dk("M.07 .52Q.5 1.1 .93 .52",1,.3)+k.hi("M.2 .3Q.3 .2 .46 .17",2,.9));
D("magnifier",k=>k.dk("M.69 .69L.73 .65M.76 .78L.82 .72M.84 .87L.9 .81",1.4,.5));
D("strip",k=>k.dk("M.3 .12H.7",1,.25)+k.hi("M.36 .1V.9",1.6,.7));
D("iceCube",k=>k.dot([[.42,.62],[.52,.68],[.6,.5],[.36,.52]],.7,"#fff",.95));
D("calorimeter",k=>k.dk("M.22 .56Q.5 .59 .78 .56",1,.25)+k.dot([[.36,.66],[.6,.7],[.44,.82],[.66,.86],[.54,.6]],.9,INK,.3)+k.hi("M.26 .52L.32 .92",2.6,.9));
/* heating and support */
D("burner",k=>k.dot([[.37,.715],[.45,.715]],1.5,INK,.85)+k.rep(3,i=>k.dk(`M.35 ${.46+i*.035}H.45`,.9,.35))+k.hi("M.28 .955H.5",1.6,.4)+k.dk("M.64 .755V.8M.7 .755V.8M.76 .755V.8",1,.45));
D("bath",k=>k.dot([[.42,.5],[.55,.56],[.48,.62]],2,"#fff",.7));
/* solids */
D("metalBlock",k=>k.hi("M.07 .29H.93",1.8,.55)+k.dk("M.945 .34V.945H.09",2.2,.16));
D("rock",k=>k.dot([[.2,.74],[.34,.7],[.36,.86],[.52,.7],[.68,.8],[.87,.7],[.7,.3],[.6,.22],[.24,.4]],.6,INK,.5));
D("powder",k=>k.dot([[.3,.78],[.38,.62],[.46,.42],[.54,.36],[.62,.52],[.7,.68],[.5,.62],[.42,.8],[.58,.8],[.76,.82]],1,"#8d9499",.6));
D("crystal",k=>k.hi("M.56 .42V.78M.62 .4V.68",1.4,.35)+k.dk("M.25 .8L.27 .9M.78 .82L.75 .9",.9,.35));
D("brick",k=>k.dot([[.2,.5],[.3,.7],[.48,.62],[.58,.86],[.74,.52],[.88,.74],[.14,.8],[.4,.45]],1.2,"#7d2a14",.55)+k.hi("M.2 .18H.5",1.4,.35));
D("butter",k=>k.rep(6,i=>k.dk(`M${.22+i*.112} .47V.83`,.6,.45)));
D("log",k=>k.dk("M.1 .3Q.3 .36 .5 .28M.3 .74Q.5 .68 .74 .76M.16 .5h.1",1,.45)+k.dk("M.89 .48l.04 .08",.9,.5));
D("marble",k=>k.col("M.3 .7Q.5 .55 .74 .68","#bac8ff",2,.6));
/* gases, pumps and power */
D("gasTank",k=>k.dk("M.26 .3Q.5 .33 .74 .3",1.1,.45)+k.fill("M.27 .4H.73V.56H.27Z","#fff",.88,1)+k.dk("M.36 .45H.64M.36 .485H.6M.36 .52H.62",1.2,.45)+k.rep(4,i=>k.hi(`M${.43+i*.045} .035V.05`,1,.6)));
D("scubaTank",k=>k.dk("M.24 .56H.76M.24 .52H.76",1,.3)+k.fill("M.46 .515H.56V.565H.46Z",S.metalL,1,1));
D("bikePump",k=>k.rep(4,i=>k.hi(`M${.36+i*.09} .05V.08`,1.2,.45))+k.dk("M.36 .52H.56M.36 .56H.56",1,.35)+k.hi("M.32 .95H.66",1.2,.4));
D("sampleBag",k=>k.dk("M.2 .3Q.5 .36 .8 .3",1,.25)+k.hi("M.78 .4Q.84 .56 .78 .72",2.4,.8));
D("battery",k=>k.dk("M.6 .12V.88",1,.45)+k.hi("M.68 .2H.84",1.6,.5)+k.dk("M.95 .4V.6",.9,.5));
D("extinguisher",k=>k.dot([[.51,.205]],5.4,"#fff",1,1.2)+k.col("M.51 .205L.545 .185",S.red,1.3)+k.hi("M.28 .24V.4",2,.3));
D("glove",k=>k.dk("M.36 .87H.7M.36 .905H.7",1,.4)+k.dk("M.42 .52Q.54 .58 .66 .52M.4 .68Q.48 .6 .5 .5",1,.35)+k.hi("M.47 .1V.24M.3 .46L.24 .42",1.8,.35));
D("labTable",k=>k.hi("M.08 .125H.9",1.2,.25)+k.dk("M.35 .2V.28M.65 .2V.28",1.1,.9)+k.dot([[.5,.235],[.2,.235],[.8,.235]],1.7,S.metalL,1));
/* everyday objects */
D("candle",k=>k.fill("M.3 .425V.52Q.33 .56 .37 .52V.47Q.4 .45 .43 .48V.6Q.47 .64 .51 .6V.43Z","#fffdf2",.9,1));
D("nail",k=>k.hi("M.16 .43H.8",1.6,.8)+k.dk("M.07 .32V.7",1,.4));
D("foil",k=>k.dk("M.08 .3L.24 .36L.34 .12M.72 .92L.68 .6L.92 .62M.4 .9L.44 .66",.9,.28)+k.hi("M.62 .3L.84 .2M.2 .72L.34 .8",1.6,.8));
D("sodaCan",k=>k.dk("M.22 .165Q.5 .195 .78 .165M.22 .835Q.5 .865 .78 .835",1,.45)+k.hi("M.19 .57Q.35 .52 .5 .6T.81 .6",1.3,.6)+k.dot([[.68,.3],[.72,.4],[.62,.72],[.7,.76],[.36,.7]],1.1,"#fff",.55));
D("coin",k=>k.rep(36,i=>{ const a=i*Math.PI/18; return k.dk(`M${.5+Math.cos(a)*.395} ${.5+Math.sin(a)*.395}L${.5+Math.cos(a)*.42} ${.5+Math.sin(a)*.42}`,.8,.4); }));
D("kettle",k=>k.dot([[.215,.41],[.66,.41]],1.8,S.metalL,1,.9)+k.dk("M.24 .42Q.44 .48 .64 .42",1.1,.35)+k.hi("M.26 .15Q.42 .06 .58 .15",1.8,.35));
D("glowStick",k=>k.dot([[.46,.36],[.54,.5],[.47,.64],[.53,.76]],1.4,"#fff",.85));
D("aerosolCan",k=>k.dk("M.3 .5H.7M.3 .54H.62M.3 .58H.66",1.2,.4)+k.dk("M.16 .24Q.5 .27 .82 .24",1,.4));
D("hotAirBalloon",k=>k.dk("M.24 .3Q.24 .5 .4 .7M.76 .3Q.76 .5 .6 .7",.9,.35)+k.hi("M.7 .18Q.78 .27 .78 .38",1.8,.3));
D("balloon",k=>k.hi("M.62 .5Q.7 .4 .7 .28",1.8,.35)+k.dk("M.44 .52Q.5 .57 .56 .52",.9,.3));
D("eye",k=>k.rep(12,i=>{ const a=i*Math.PI/6; return k.hi(`M${.5+Math.cos(a)*.09} ${.5+Math.sin(a)*.17}L${.5+Math.cos(a)*.135} ${.5+Math.sin(a)*.25}`,.5,.4); }));
D("person",k=>k.fill("M.27 .505H.73V.525H.27Z","#2b2118",1)+k.fill("M.47 .503H.53V.527H.47Z","#d0a12c",1)+k.dk("M.36 .3V.34M.62 .3H.68V.34H.6",.8,.35)+k.hi("M.33 .955H.42M.58 .955H.67",1,.6));
D("pencil",k=>k.dk("M.19 .42H.8M.19 .6H.8",1,.35)+k.dk("M.15 .36V.66M.17 .36V.66",.9,.5)+k.hi("M.22 .36H.7",1.4,.5));
D("planet",k=>k.col("M.29 .4Q.5 .47 .71 .4M.3 .7Q.5 .78 .7 .7","#c8661f",2.4,.45)+k.dot([[.42,.24],[.6,.3]],2.2,"#c8661f",.4)+k.hi("M.36 .26Q.42 .18 .5 .16",2,.6));
D("rocket",k=>k.dk("M.32 .74H.68M.32 .24H.68",1,.4)+k.dot([[.36,.29],[.64,.29],[.36,.7],[.64,.7]],.9,INK,.6)+k.col("M.34 .56H.67",S.red,3,.85)+k.hi("M.37 .28V.52",1.8,.9));
D("skateboard",k=>k.dot([[.226,.76],[.31,.76],[.705,.76],[.79,.76]],2.4,S.metalL,1,.9)+k.hi("M.12 .36H.5",1.4,.45));
D("mug",k=>k.dk("M.12 .84Q.34 .9 .57 .84",1,.35)+k.hi("M.84 .4Q.9 .5 .87 .62",2,.4));
D("pot",k=>k.dot([[.14,.5],[.86,.5]],1.8,S.metalL,1,.8)+k.dk("M.17 .52Q.5 .6 .83 .52",1,.25)+k.dot([[.42,.24],[.52,.22],[.6,.25]],2,"#fff",.8));
D("drinkGlass",k=>k.dk("M.24 .9Q.5 .94 .76 .9",1,.35)+k.dot([[.42,.5],[.5,.62],[.6,.54],[.56,.76]],1.2,"#fff",.85));
D("apple",k=>k.dot([[.6,.42],[.7,.52],[.62,.66],[.42,.6],[.5,.78],[.74,.66]],1,"#ffe3e3",.7)+k.dk("M.62 .15Q.7 .16 .78 .14",.9,.5)+k.dk("M.42 .29Q.5 .34 .58 .29",1.1,.4));
D("refrigerator",k=>k.fill("M.62 .42H.72V.47H.62Z","#ffe066",1,.9)+k.fill("M.5 .5H.62V.56H.5Z","#74c0fc",1,.9)+k.hi("M.2 .06H.7",1.6,.8)+k.dk("M.24 .93H.76",1,.4));
D("flashlight",k=>k.dk("M.2 .38V.62M.24 .38V.62M.28 .38V.62",1.2,.7)+k.hi("M.06 .4H.4",1.6,.35)+k.dk("M.6 .26V.76",1,.35));
D("campfire",k=>k.dk("M.2 .84L.5 .74M.8 .84L.54 .76M.24 .665H.3",1,.4)+k.dot([[.36,.2],[.7,.24],[.64,.12]],1.5,"#ff922b",.95));
D("plant",k=>k.dk("M.5 .15V.05M.55 .4Q.68 .32 .8 .24M.46 .5Q.34 .42 .2 .36",1,.45)+k.dk("M.24 .76H.76",1.1,.4)+k.hi("M.34 .8L.38 .92",2,.35));
D("scissors",k=>k.dot([[.51,.5]],1.4,INK,.9)+k.hi("M.56 .47L.86 .33M.56 .54L.86 .67",1.2,.85));
D("paper",k=>k.col("M.22 .05V.95","#e8590c",1.2,.55)+k.dot([[.15,.2],[.15,.5],[.15,.8]],2.2,"#fff",1,.9));
D("hammer",k=>k.dk("M.56 .44L.36 .78",.9,.35)+k.hi("M.52 .13L.7 .24",1.8,.7));
D("magnet",k=>k.hi("M.86 .5V.68",2,.3));
D("dartboard",k=>k.dot([[.5,.5]],1.6,INK,.8)+k.dot([[.56,.42],[.38,.6]],1.2,INK,.55));
D("boat",k=>k.dot([[.3,.76],[.42,.76],[.54,.76]],3,"#a5d8ff",1,1.1)+k.dk("M.12 .82H.82",1,.3)+k.dk("M.56 .44V.52M.6 .44V.52M.56 .44H.64",1,.6));
D("tree",k=>k.dk("M.3 .3Q.36 .24 .42 .3M.56 .2Q.62 .14 .68 .2M.62 .42Q.68 .36 .74 .42M.34 .5Q.4 .44 .46 .5M.5 .36Q.56 .3 .62 .36",1.2,.3)+k.dk("M.48 .7V.9M.53 .68V.84",1,.45));
D("sun",k=>k.col("M.6 .64Q.68 .58 .7 .48M.42 .7Q.5 .74 .58 .7","#e8890c",1.8,.5)+k.dot([[.56,.42],[.46,.56]],1.6,"#e8890c",.4));
D("reactorVessel",k=>k.dot([[.2,.3],[.8,.3],[.17,.5],[.83,.5],[.17,.7],[.83,.7]],1.5,INK,.6)+k.hi("M.3 .47H.42M.56 .47H.7",1.2,.8)+k.dot([[.32,.86],[.5,.89],[.66,.86]],1.5,"#fff",.85));
D("coolingTower",k=>k.dk("M.36 .3Q.38 .6 .24 .92M.5 .3V.95M.64 .3Q.62 .6 .76 .92",.9,.2)+k.dk("M.42 .13Q.46 .1 .5 .13M.56 .12Q.6 .09 .64 .12",1,.4));
D("turbine",k=>k.rep(4,i=>k.dk(`M${.265+i*.135} ${.42-i*.035}V${.58+i*.035}`,.9,.35))+k.hi("M.05 .475H.14M.86 .475H.95",1.2,.7));
D("generator",k=>k.dot([[.2,.24],[.78,.24],[.2,.74],[.78,.74]],1.5,INK,.6)+k.hi("M.22 .2H.6",1.8,.5)+k.dk("M.83 .36H.93M.83 .5H.93M.83 .64H.93",1.1,.5)+k.hi("M.1 .9H.5",1.2,.3));
D("chemReactor",k=>k.rep(5,i=>{ const a=(-200+i*55)*Math.PI/180; return k.dk(`M${.77+Math.cos(a)*.05} ${.215+Math.sin(a)*.033}L${.77+Math.cos(a)*.066} ${.215+Math.sin(a)*.044}`,.8,.9); })+k.rep(7,i=>k.dot([[.2+i*.1,.355+.012*Math.sin(i*Math.PI/6)],[.2+i*.1,.73+.012*Math.sin(i*Math.PI/6)]],1,INK,.5)));
/* ---------- everyday things made again, a little rounder and with more detail ---------- */
redraw("car",196,({o,p,l,b,e,grd})=>{ const T="#40bad2", GL=()=>grd("v","#eaf7ff","#a5d8ff"), Y=70;
  const wheel=x=>e(x,Y,14.4,14.4,grd("r","#5c636a","#25292d"))+e(x,Y,8.2,8.2,grd("v","#ffffff","#adb5bd"),.75)+l([0,72,144,216,288].map(a=>{ const r=(a-90)*Math.PI/180; return `M${(x+2.6*Math.cos(r)).toFixed(1)} ${(Y+2.6*Math.sin(r)).toFixed(1)}L${(x+6*Math.cos(r)).toFixed(1)} ${(Y+6*Math.sin(r)).toFixed(1)}`; }).join(""),"#6c757d",1.6,1)+l(`M${x-10.2} ${Y-5.4}Q${x-6.4} ${Y-11.4} ${x} ${Y-11.8}`,"#fff",1.4,.5);
  let g=p("M6 60Q4 45 9 39.4Q15 36 33 35.4C43 24 53 13.6 70 11C84 9 98 9.2 108 12.4C121 16.6 133 26 143 36C160 37.4 178 41 187 47.4Q192.4 51.6 191.4 62Q190 71 182 71H15Q7 71 6 60Z",grd("v",...tone(T,1.45,1.05,.78)));
  /* the two side windows share one curved frame. The windshield leans back over a long hood */
  g+=p("M43 35.6C50 27 58 18.8 71 16.8L87 15.6V35.6Z",GL(),.8)+p("M94 15.6C104 15.8 111 18 118 23.4Q125 28.6 131 35.6H94Z",GL(),.8)+l("M55 32L66 20.6M101 32L112 20.6","#fff",3,.8);
  g+=l("M90.6 13V67M46 45Q46.6 60 58 67H122Q134 62 133.4 40",INK,1.3,.45)+l("M77 44H84M116 44H123",INK,2.4,.85)+l("M12 44Q22 40.6 38 40.2M147 40.6Q168 42.4 182 48","#fff",2.4,.75)+l("M64 62.6H124",EQ.shade(T,.55),1.8,.6)+p("M127 34.6Q128 29.6 134 30Q137 30.6 136.4 35.6Z",EQ.shade(T,.8),.65);
  g+=b(2.6,60,22,7.6,3.8,"#dee2e6",.8)+b(174,60,20,7.6,3.8,"#dee2e6",.8)+p("M6 43.6Q12.6 43.4 13 49Q13 54 5.4 54.4Q5 48 6 43.6Z","#e03131",.75)+p("M187 47.4Q178.6 46.4 178.6 51.6Q179.6 56 191 55.4Q191 51 187 47.4Z","#ffe066",.75);
  return g+p("M22 71A20 20 0 0 1 62 71Z","#2b3035",.8)+p("M132 71A20 20 0 0 1 172 71Z","#2b3035",.8)+wheel(42)+wheel(152); });
redraw("house",156,({o,p,l,b,e,grd})=>{ const WALL=grd("v","#fff8e8","#eedfbd"), win=x=>b(x,82,24,24,4,grd("v","#e3f4ff","#8fcbf5"),.85)+`<path d="M${x+2} 84H${x+9}Q${x+8} 92 ${x+2} 96ZM${x+22} 84H${x+15}Q${x+16} 92 ${x+22} 96Z" fill="#fff" opacity=".9"/>`+l(`M${x+12} 83V105M${x+1} 94H${x+23}`,INK,1.5)+b(x-3,105,30,5,2.4,"#ffffff",.75);
  const bush=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">${p("M-16 0Q-21 -8 -13 -12Q-11 -20 -2 -18Q6 -23 11 -15Q20 -13 17 -4Q17 0 13 0Z",grd("v","#8ce99a","#2f9e44"),.85)}${l("M-9 -9Q-6 -13 -2 -11M4 -8Q8 -12 11 -8","#1f7a33",1.4,.7)}</g>`;
  let g=b(107,18,18,38,3,grd("h","#d0704a","#a8472a"))+b(104,13,24,8,3,"#e8e1d5",.85)+l("M111 30H117M116 38H122M110 46H116","#7a2f18",1.3,.6);
  g+=b(22,60,112,76,6,WALL)+`<path d="M24 73H132V79Q78 83 24 79Z" fill="#3b332e" opacity=".12"/>`+l("M28 122H36M32 128H40M118 121H126","#c9b68c",1.5,.9);
  g+=p("M71 13.4Q78 8 85 13.4L146 62.6Q151 68.4 145 71.6Q142 73 138 73H18Q14 73 11 71.6Q5 68.4 10 62.6Z",grd("v","#a9805c","#6b4f38"))+l("M18 68H138","#fff",1.6,.3)+l("M30 57.4Q34 61.4 38 57.4T46 57.4T54 57.4T62 57.4T70 57.4T78 57.4T86 57.4T94 57.4T102 57.4T110 57.4T118 57.4T126 57.4M46 44Q50 48 54 44T62 44T70 44T78 44T86 44T94 44T102 44T110 44M62 31Q66 35 70 31T78 31T86 31T94 31",INK,1.3,.42)+l("M21 60L74 17.4","#fff",2,.45);
  g+=win(34)+win(98)+p("M65 136V100Q65 89 78.5 89Q92 89 92 100V136Z",grd("h","#4c8df0","#2560c0"))+p("M71 106V101Q71 95 78.5 95Q86 95 86 101V106Z","#d0ebff",.6)+b(71,112,15,17,2.4,"none",.45)+e(87.6,117,1.9,1.9,"#ffe066",.5);
  return g+b(60,133,37,5,2,"#ced4da",.8)+bush(30,137,.8)+bush(122,137,.9); });
redraw("cloud",140,({o,p,l,grd})=>{ const R=o.rain, D=R?"#6c7a86":"#9dbad0", B="M30 75C15 75 6 66 7 54.6C8 44 17 37.6 27 39C27 26 37 18.6 48 21.6C53 10 72 6 83 15.6C90 20 93.6 26 94 31.6C106 27.6 117 34 118.6 44.6C127 46 133 53 132 61C131 69.6 124 75 114 75Z";
  let g=p(B,R?grd("v","#eef1f4","#b9c2ca","#8d99a4"):grd("v","#ffffff","#fafdff","#cfe1ee"));
  g+=`<path d="M12 62Q20 69.4 33 67Q43 73.4 55 68Q68 74 80 68Q93 73.4 103 67Q117 69.4 128 59Q130 73.4 114 73.4H30Q14 73.4 12 62Z" fill="${D}" opacity=".32"/>`;
  return g+l("M28 39.4Q34.6 40.4 38.6 46M94 32Q86 34.6 82.6 41M118 45Q111 45.6 107 50.4M50 52Q57 45.6 65 50",D,1.7,.85)+l("M50 27.6Q55 16.4 67 14.6M15 50.6Q17.6 45 24 44.4","#fff",3,1); });
redraw("seesaw",240,({o,p,l,b,e,grd})=>{ const dish=x=>p(`M${x-27} 27.6H${x+27}Q${x+22} 39 ${x} 39Q${x-22} 39 ${x-27} 27.6Z`,grd("v","#f8f9fa","#adb5bd"),.9)+l(`M${x-17} 32Q${x-13} 35.4 ${x-5} 36`,"#fff",1.8,.95);
  let g=p("M112 50Q120 37 128 50L148 84Q152 93 143 93H97Q88 93 92 84Z",grd("h","#868e96","#6c757d","#495057"))+l("M101 85L114 59","#fff",2.4,.5)+b(76,91,88,8,4,grd("v","#5c636a","#343a40"),.9);
  /* a thick wooden plank: its top face catches the light */
  g+=`<g transform="rotate(${+o.tilt||0} 120 42)">${b(10,31,220,20,5,grd("v","#e2b57c","#c4915a","#a87742"))}<path d="M13 37V35Q13 32.4 16 32.4H224Q227 32.4 227 35V37Z" fill="#f6dcb0"/>${l("M11 37.6H229","#8a5a2b",1.1,.7)}${l("M22 43.4Q48 41.6 74 43.6T108 43M134 43.2Q160 41.4 186 43.6T220 43M30 47.6Q56 46.4 84 47.6M150 47.4Q176 46.4 206 47.6","#8a5a2b",1.1,.6)}${dish(44)}${dish(196)}${[[44,o.left],[196,o.right]].map(([x,t])=>t?EQ.tx(x,20,t,{fs:15,w:700}):"").join("")}</g>`;
  return g+e(120,42.4,6.4,6.4,grd("r","#ffffff","#adb5bd"),.9)+e(120,42.4,1.7,1.7,INK,0); });
redraw("mountain",190,({o,p,l,grd})=>{ const id=grd("v","#fff","#fff").slice(5,-1)+"m", O="M7 116Q4 115 6 111L58 39Q65 30 72 39L83 53L104 17Q111.6 6 119 17L183 110Q186 116 181 116Z";
  let g=`<defs><clipPath id="${id}"><path d="${O}"/></clipPath></defs>`+p(O,grd("v","#b9c6ce","#8697a1"),0)+`<g clip-path="url(#${id})">`;
  g+=`<path d="M112 6L118 40L108 62L124 84L114 118H190V100Z" fill="#5d6f7a" opacity=".75"/><path d="M65 30L70 52L62 70L72 90L64 118H98L88 84L94 66L83 53Z" fill="#5d6f7a" opacity=".6"/>`;
  g+=`<path d="M112 4L87 46L96 42L102 52L109 43L117 55L124 45L132 52L142 50Z" fill="#fff"/><path d="M112 4L118 40L117 55L124 45L132 52L142 50Z" fill="#cfe0ec"/><path d="M65 28L46 56L55 53L61 60L68 52L75 57L82 52Z" fill="#fff"/><path d="M65 28L70 52L75 57L83 53Z" fill="#cfe0ec"/>`+l("M88 46L96 42L102 52L109 43L117 55L124 45L132 52L141 50M47 56L55 53L61 60L68 52L75 57L82 53",INK,1.5);
  g+=l("M96 66L90 82L97 94M136 70L146 84L142 98M44 78L38 92M152 92L160 102",INK,1.5,.4)+`<path d="M0 118V106Q14 98 30 104Q48 96 66 104Q88 98 108 105Q130 97 150 105Q170 99 192 108V118Z" fill="#69b578"/>`+l("M0 106Q14 98 30 104Q48 96 66 104Q88 98 108 105Q130 97 150 105Q170 99 192 108",INK,1.4)+"</g>";
  g+=[[24,115,.9],[36,115,.7],[148,115,.75],[160,115,1]].map(([x,y,k])=>`<g transform="translate(${x} ${y}) scale(${k})">${p("M0 -22L7 -11H4L9 -2H-9L-4 -11H-7Z","#2f8f46",.65)}</g>`).join("");
  return g+p(O,"none"); });
D("spectroscope",k=>k.hi("M.2 .42H.5",1.8,.35)+k.dot([[.09,.62]],1.5,INK,.6));
D("dischargeTube",k=>k.hi("M.3 .1V.6",1.8,.2)+k.dot([[.28,.1],[.72,.1]],1.6,S.metalL,1,.8));
D("smokeDetector",k=>k.hi("M.16 .62Q.24 .8 .36 .86",1.6,.9));
})();
