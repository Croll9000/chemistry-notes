/* atom-base.js: the elements, energy levels, Bohr model and emission spectra that answer-builders.js and particle-kit.js need, for pages that do not load site.js.
   Load it after particle-base.js and before particle-kit.js. It is copied from site.js by builder-checks/make-atom-base.js, so change site.js and run that again. */
(function(){
"use strict";
const A=window.AS=window.AS||{}; if(A.EL) return;
const RAW = "1,H,Hydrogen,1.01;2,He,Helium,4.00;3,Li,Lithium,6.94;4,Be,Beryllium,9.01;5,B,Boron,10.81;6,C,Carbon,12.01;7,N,Nitrogen,14.01;8,O,Oxygen,16.00;9,F,Fluorine,19.00;10,Ne,Neon,20.18;11,Na,Sodium,22.99;12,Mg,Magnesium,24.31;13,Al,Aluminum,26.98;14,Si,Silicon,28.09;15,P,Phosphorus,30.97;16,S,Sulfur,32.06;17,Cl,Chlorine,35.45;18,Ar,Argon,39.95;19,K,Potassium,39.10;20,Ca,Calcium,40.08;21,Sc,Scandium,44.96;22,Ti,Titanium,47.87;23,V,Vanadium,50.94;24,Cr,Chromium,52.00;25,Mn,Manganese,54.94;26,Fe,Iron,55.85;27,Co,Cobalt,58.93;28,Ni,Nickel,58.69;29,Cu,Copper,63.55;30,Zn,Zinc,65.38;31,Ga,Gallium,69.72;32,Ge,Germanium,72.63;33,As,Arsenic,74.92;34,Se,Selenium,78.97;35,Br,Bromine,79.90;36,Kr,Krypton,83.80;37,Rb,Rubidium,85.47;38,Sr,Strontium,87.62;39,Y,Yttrium,88.91;40,Zr,Zirconium,91.22;41,Nb,Niobium,92.91;42,Mo,Molybdenum,95.95;43,Tc,Technetium,(97);44,Ru,Ruthenium,101.07;45,Rh,Rhodium,102.91;46,Pd,Palladium,106.42;47,Ag,Silver,107.87;48,Cd,Cadmium,112.41;49,In,Indium,114.82;50,Sn,Tin,118.71;51,Sb,Antimony,121.76;52,Te,Tellurium,127.60;53,I,Iodine,126.90;54,Xe,Xenon,131.29;55,Cs,Cesium,132.91;56,Ba,Barium,137.33;57,La,Lanthanum,138.91;58,Ce,Cerium,140.12;59,Pr,Praseodymium,140.91;60,Nd,Neodymium,144.24;61,Pm,Promethium,(145);62,Sm,Samarium,150.36;63,Eu,Europium,151.96;64,Gd,Gadolinium,157.25;65,Tb,Terbium,158.93;66,Dy,Dysprosium,162.50;67,Ho,Holmium,164.93;68,Er,Erbium,167.26;69,Tm,Thulium,168.93;70,Yb,Ytterbium,173.04;71,Lu,Lutetium,174.97;72,Hf,Hafnium,178.49;73,Ta,Tantalum,180.95;74,W,Tungsten,183.84;75,Re,Rhenium,186.21;76,Os,Osmium,190.23;77,Ir,Iridium,192.22;78,Pt,Platinum,195.08;79,Au,Gold,196.97;80,Hg,Mercury,200.59;81,Tl,Thallium,204.38;82,Pb,Lead,207.2;83,Bi,Bismuth,208.98;84,Po,Polonium,(209);85,At,Astatine,(210);86,Rn,Radon,(222);87,Fr,Francium,(223);88,Ra,Radium,(226);89,Ac,Actinium,(227);90,Th,Thorium,232.04;91,Pa,Protactinium,231.04;92,U,Uranium,238.03;93,Np,Neptunium,(237);94,Pu,Plutonium,(244);95,Am,Americium,(243);96,Cm,Curium,(247);97,Bk,Berkelium,(247);98,Cf,Californium,(251);99,Es,Einsteinium,(252);100,Fm,Fermium,(257);101,Md,Mendelevium,(258);102,No,Nobelium,(259);103,Lr,Lawrencium,(266);104,Rf,Rutherfordium,(267);105,Db,Dubnium,(268);106,Sg,Seaborgium,(269);107,Bh,Bohrium,(270);108,Hs,Hassium,(271);109,Mt,Meitnerium,(278);110,Ds,Darmstadtium,(281);111,Rg,Roentgenium,(282);112,Cn,Copernicium,(285);113,Nh,Nihonium,(286);114,Fl,Flerovium,(289);115,Mc,Moscovium,(290);116,Lv,Livermorium,(293);117,Ts,Tennessine,(294);118,Og,Oganesson,(294)";
function pos(z){
  if(z===1) return [1,1]; if(z===2) return [1,18];
  if(z<=4) return [2,z-2]; if(z<=10) return [2,z+8];
  if(z<=12) return [3,z-10]; if(z<=18) return [3,z];
  if(z<=36) return [4,z-18]; if(z<=54) return [5,z-36];
  if(z<=56) return [6,z-54]; if(z===57) return [6,3];
  if(z<=71) return [9,z-54]; if(z<=86) return [6,z-68];
  if(z<=88) return [7,z-86]; if(z===89) return [7,3];
  if(z<=103) return [10,z-86]; return [7,z-100];
}
A.EL = [null];
/* A = mass number of the most common isotope, or of the longest-lived one when none is stable. It is not the average mass rounded: bromine is 79, not 80. */
const MASSNO=[0,1,4,7,9,11,12,14,16,19,20,23,24,27,28,31,32,35,40,39,40,45,48,51,52,55,56,59,58,63,64,69,74,75,80,79,84,85,88,89,90,93,98,97,102,103,106,107,114,115,120,121,130,127,132,133,138,139,140,141,142,145,152,153,158,159,164,165,166,169,174,175,180,181,184,187,192,193,195,197,202,205,208,209,209,210,222,223,226,227,232,231,238];
RAW.split(";").forEach(s=>{
  const [z,sym,name,m]=s.split(",");
  const Z=+z, [row,col]=pos(Z);
  const est = m.startsWith("(");
  const mass = parseFloat(m.replace(/[()]/g,""));
  const fblock = row>=9;
  const period = fblock ? (row===9?6:7) : row;
  A.EL.push({Z, sym, name, massStr:m.replace(/[()]/g,""), mass, est, row, col, group: fblock?null:col, period, A: MASSNO[Z]||Math.round(mass)});
});
A.bySym = {}; A.EL.forEach(e=>{ if(e) A.bySym[e.sym.toLowerCase()] = e; });
A.isMain = Z => { const g=A.EL[Z].group; return g===1||g===2||(g>=13&&g<=18); };
A.valence = Z => { const g=A.EL[Z].group; if(Z===2) return 2; if(g===1||g===2) return g; if(g>=13&&g<=18) return g-10; return null; };

/* energy levels from real ground-state configurations */
const ORDER=["1s","2s","2p","3s","3p","4s","3d","4p","5s","4d","5p","6s","4f","5d","6p","7s","5f","6d","7p"];
const CAP={s:2,p:6,d:10,f:14};
const EXC={24:[["4s",-1],["3d",1]],29:[["4s",-1],["3d",1]],41:[["5s",-1],["4d",1]],42:[["5s",-1],["4d",1]],44:[["5s",-1],["4d",1]],45:[["5s",-1],["4d",1]],46:[["5s",-2],["4d",2]],47:[["5s",-1],["4d",1]],57:[["4f",-1],["5d",1]],58:[["4f",-1],["5d",1]],64:[["4f",-1],["5d",1]],78:[["6s",-1],["5d",1]],79:[["6s",-1],["5d",1]],89:[["5f",-1],["6d",1]],90:[["5f",-2],["6d",2]],91:[["5f",-1],["6d",1]],92:[["5f",-1],["6d",1]],93:[["5f",-1],["6d",1]],96:[["5f",-1],["6d",1]],103:[["6d",-1],["7p",1]]};
A.subshells = function(Z){
  let left=Z; const c={};
  for(const ss of ORDER){ if(left<=0) break; const k=Math.min(CAP[ss[1]],left); c[ss]=k; left-=k; }
  (EXC[Z]||[]).forEach(([ss,d])=>{ c[ss]=(c[ss]||0)+d; });
  return c;
};
A.shells = function(Z){
  if(Z<=0) return [];
  const c=A.subshells(Z), sh=[];
  for(const ss in c){ const n=+ss[0]; sh[n-1]=(sh[n-1]||0)+c[ss]; }
  for(let i=0;i<sh.length;i++) sh[i]=sh[i]||0;
  while(sh.length && sh[sh.length-1]===0) sh.pop();
  return sh;
};
A.ionShells = function(Z, charge){
  const sh=A.shells(Z).slice();
  if(charge>0){ let k=charge; while(k>0 && sh.length){ const i=sh.length-1; const take=Math.min(k,sh[i]); sh[i]-=take; k-=take; if(sh[i]===0) sh.pop(); } }
  else if(charge<0){ sh[sh.length-1]+= -charge; }
  return sh;
};
A.fmtCharge = c => !c ? "" : (Math.abs(c)===1?"":Math.abs(c)) + (c>0?"+":"−");
const P = {
  proton:(x,y,r)=>`<g class="pt" data-type="proton"><circle cx="${x}" cy="${y}" r="${r}" fill="#0070C0" stroke="#000" stroke-width="${Math.max(1,r*.13)}"/><path d="M${x-r*.55} ${y-r*.16}h${r*.39}v${-r*.39}h${r*.32}v${r*.39}h${r*.39}v${r*.32}h${-r*.39}v${r*.39}h${-r*.32}v${-r*.39}h${-r*.39}z" fill="#fff" stroke="#000" stroke-width="${Math.max(.5,r*.07)}"/></g>`,
  neutron:(x,y,r)=>`<g class="pt" data-type="neutron"><circle cx="${x}" cy="${y}" r="${r}" fill="#00B050" stroke="#000" stroke-width="${Math.max(1,r*.13)}"/><text x="${x}" y="${y+r*.47}" text-anchor="middle" font-family="InterSupSub,Inter,Arial,sans-serif" font-weight="900" font-size="${r*1.34}" fill="#fff" stroke="#000" stroke-width="${Math.max(.6,r*.11)}" paint-order="stroke" stroke-linejoin="round">0</text></g>`,
  electron:(x,y,r,fill="#FF0000")=>`<g><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#000" stroke-width="${Math.max(1,r*.13)}"/><rect x="${x-r*.55}" y="${y-r*.17}" width="${r*1.1}" height="${r*.34}" fill="#fff" stroke="#000" stroke-width="${Math.max(.5,r*.07)}"/></g>`
};
A.P = P;
/* nucleus cluster positions (sunflower packing) */
function clusterPts(n, pr){
  const pts=[]; const c=pr*0.92;
  for(let i=0;i<n;i++){ const r=c*Math.sqrt(i+0.35), t=i*2.39996; pts.push([r*Math.cos(t), r*Math.sin(t)]); }
  return pts;
}
/* Decide how to draw the nucleus. Small nuclei: every particle. Large ones: a proton and a neutron symbol with their counts. */
function nucleusPlan(p,n,o,maxR){
  const total=p+n, k=Math.max(.62,Math.min(1.25,(o.size||300)/300));
  if(total===0) return {mode:"empty", r:7*k};
  const maxDraw=o.maxDraw??16;
  let pr=(o.pr??(total<=4?13:total<=12?11:total<=24?9:7.5))*k;
  let r=pr*0.92*Math.sqrt(total)+pr;
  if(total<=maxDraw && r>maxR){ pr*=maxR/r; r=maxR; }
  if(total<=maxDraw && pr>=3.2) return {mode:"draw", r, pr};
  const R=o.R??Math.max(17*k,Math.min(maxR,36*k));
  return {mode:"compact", r:R};
}
function nucleusDraw(cx,cy,p,n,plan){
  if(plan.mode==="empty") return `<circle cx="${cx}" cy="${cy}" r="${plan.r}" fill="none" stroke="#1b2328" stroke-dasharray="2 2"/>`;
  if(plan.mode==="draw"){
    const total=p+n, pts=clusterPts(total,plan.pr);
    const types=[]; let pp=p, nn=n;
    for(let i=0;i<total;i++){ if((i%2===0 && pp>0) || nn===0){ types.push("proton"); pp--; } else { types.push("neutron"); nn--; } }
    let s=""; for(let i=total-1;i>=0;i--) s+=P[types[i]](cx+pts[i][0],cy+pts[i][1],plan.pr);
    return s;
  }
  /* one proton and one neutron, each with its count */
  /* The symbols and counts are centered left to right as one block, however wide the longer count is. */
  const R=plan.r, ir=R*.255, dy=R*.385, gap=R*.09, f=v=>v.toFixed(2);
  const DW=[.692,.441,.638,.657,.688,.634,.662,.588,.664,.662], wOf=v=>[...String(v)].reduce((a,d)=>a+DW[+d],0)-.07;  /* width of the bold digits, in font sizes */
  const long=Math.max(String(p).length,String(n).length)>2, fs=R*(long?.46:.62), W=2*ir+gap+Math.max(wOf(p),wOf(n))*fs, x0=cx-W/2;
  const num=(y,v)=>`<text x="${f(x0+2*ir+gap-.035*fs)}" y="${f(y+fs*.36)}" font-size="${f(fs)}" font-weight="800" fill="#1b2328" font-family="InterSupSub,Inter,Arial">${v}</text>`;
  return `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#eef6fb" stroke="#000" stroke-width="${Math.max(1.2,R*.06)}"/>`+P.proton(x0+ir,cy-dy,ir)+num(cy-dy,p)+P.neutron(x0+ir,cy+dy,ir)+num(cy+dy,n);
}
A.nucleusSVG = (cx,cy,p,n,opt={}) => nucleusDraw(cx,cy,p,n,nucleusPlan(p,n,opt,opt.maxR??40));
/* Geometry shared by the drawings and the simulations. The nucleus shows its counts. Pages about the particles themselves pass maxDraw to draw each one. */
A.bohrGeom = function(o){
  const size=o.size||300, cx=size/2, cy=size/2;
  const sh=o.shells||[], nShells=Math.max(sh.length,o.minShells||0);
  const er0=o.er||Math.max(4.2,Math.min(11,size*.034));
  const rOut=size/2-er0-3;
  const frac=nShells<=1?.42:nShells===2?.36:nShells===3?.3:nShells===4?.23:.19;
  const plan=nucleusPlan(o.p||0,o.n||0,Object.assign({maxDraw:0},o),o.step?(o.nucR||26):rOut*frac);
  const nr=plan.r;
  const avail=Math.max(10,rOut-nr-er0*.4);
  let step=o.step|| (nShells? avail/(nShells-1+0.9) : 30);
  if(!o.step) step=Math.min(step, 50*Math.max(.7,size/300));
  const rings=[]; for(let i=0;i<nShells;i++) rings.push(o.step? (o.nucR||26)+4+step*(i+1) : nr+er0*.4+step*(0.9+i));
  let er=Math.min(er0, step*.36);
  rings.forEach((r,i)=>{ const k=sh[i]||0; if(k>1) er=Math.min(er, (2*Math.PI*r/k)*.4); });
  er=Math.max(2.6,er);
  return {size,cx,cy,rings,er,nr,plan,step,nShells};
};
/* Colors with one meaning everywhere: attraction gold, repulsion purple, energy and heat orange, energy levels solid dark gray. */
A.VIS={ATTRACT:"#FFC000",REPEL:"#7030A0",ENERGY:"#EE7008",RING:"#56616a"};
/* block arrow with a black outline, for forces and energy. A stronger force has a larger w; the length means nothing. */
A.blockArrow=(x1,y1,x2,y2,c,w=8)=>{ const L=Math.hypot(x2-x1,y2-y1)||1, a=Math.atan2(y2-y1,x2-x1)*180/Math.PI, h=Math.min(L*.6,w*1.35+5), k=w*1.05+4, f=v=>v.toFixed(1);
  return `<path transform="translate(${f(x1)} ${f(y1)}) rotate(${f(a)})" d="M0 ${f(-w/2)}H${f(L-h)}V${f(-k)}L${f(L)} 0L${f(L-h)} ${f(k)}V${f(w/2)}H0z" fill="${c}" stroke="#1b2328" stroke-width="1.3" stroke-linejoin="round"/>`; };
A.eAngle = (i,j,k) => (-90 + (j+0.5)*360/k + i*17) * Math.PI/180;
/* Bohr Model.
   opts: p, n, shells[], size, labels (n= labels, subtle), valence (light teal behind the outermost level), ghost {shell,idx}, watch(i,j) (the electron to watch), shellIds, nucleusHit, minShells, label */
/* light teal marks what to watch: a band behind the outermost level, or a glow around one electron */
A.outerBand=(cx,cy,r,er)=>`<circle class="outer-band" cx="${cx}" cy="${cy}" r="${(+r).toFixed(1)}" fill="none" stroke="#40BAD2" stroke-opacity=".42" stroke-width="${(er*2+7).toFixed(1)}" pointer-events="none"/>`;
A.watchE=(x,y,er)=>`<circle cx="${x}" cy="${y}" r="${(er*1.75+2).toFixed(1)}" fill="#40BAD2" fill-opacity=".55"/>`+A.P.electron(x,y,er);
A.bohrSVG = function(o){
  const g=A.bohrGeom(o), {size,cx,cy,rings,er}=g, sh=o.shells||[];
  /* ghost = the dotted spot an electron left. That energy level keeps one slot empty so no other electron covers the old spot. */
  const ang=(i,j,k)=> o.angle? o.angle(i,j,k) : A.eAngle(i,j,k);
  const slotOf=(i,j)=>{ const k=sh[i]||0; if(o.ghost&&o.ghost.shell===i){ const kk=k+1, gi=o.ghost.idx??k; return ang(i, j>=gi? j+1 : j, kk); } return ang(i,j,k); };
  const ghostXY=()=>{ const i=o.ghost.shell, kk=(sh[i]||0)+1, a=ang(i,o.ghost.idx??(sh[i]||0),kk), r=rings[i]; return [cx+r*Math.cos(a), cy+r*Math.sin(a)]; };
  let s=`<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${o.label||"Bohr Model"}" class="bohr">`;
  rings.forEach((r,i)=>{
    const isVal = o.valence && i===sh.length-1;
    if(o.shellIds) s+=`<circle class="shell-hit" data-shell="${i}" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="transparent" stroke-width="${Math.max(16,g.step*.85)}" style="cursor:copy"/>`;
    if(isVal) s+=A.outerBand(cx,cy,r,er);
    s+=`<circle class="ring" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${A.VIS.RING}" stroke-width="${Math.max(1.2,size/200).toFixed(2)}" pointer-events="none"/>`;
    if(o.labels===true && size>=150){ const fs=innerWidth<600&&size>=300?14:11, kk=(sh[i]||0)+((o.ghost&&o.ghost.shell===i)?1:0); let ad=146; if(kk){ let best=1e9; for(let j=0;j<kk;j++){ const m=o.angle? (o.angle(i,j,kk)*180/Math.PI+180/kk) : (-90+(j+1)*360/kk+i*17); const d=Math.abs((((m-146)%360)+540)%360-180); if(d<best){ best=d; ad=m; } } } const a=ad*Math.PI/180; s+=`<text x="${cx+r*Math.cos(a)}" y="${cy+r*Math.sin(a)+fs*.35}" text-anchor="middle" font-size="${fs}" font-weight="600" fill="#1b2328" font-family="InterSupSub,Inter,Arial" pointer-events="none" stroke="#fff" stroke-width="2.6" paint-order="stroke">n = ${i+1}</text>`; }
  });
  rings.forEach((r,i)=>{
    const isVal = o.valence && i===sh.length-1, k=sh[i]||0;
    if(o.valenceOnly && i<sh.length-1) return;
    for(let j=0;j<k;j++){
      const an=slotOf(i,j), x=cx+r*Math.cos(an), y=cy+r*Math.sin(an);
      s+=`<g class="e" data-shell="${i}" data-idx="${j}">${o.watch&&o.watch(i,j)? A.watchE(x,y,er) : P.electron(x,y,er,o.eFill?o.eFill(i,j):"#FF0000")}</g>`;
    }
    if(o.ghost && o.ghost.shell===i){
      const [gx,gy]=ghostXY();
      s+=`<circle cx="${gx}" cy="${gy}" r="${er}" fill="#fff" stroke="#1b2328" stroke-width="1.4" stroke-dasharray="2.5 2"/>`;
    }
  });
  if(o.ghost && o.jumpTo){ /* thin red curved arrow from the old (dotted) spot to where the electron went */
    const [gx,gy]=ghostXY(); let tx,ty;
    if(o.jumpTo.xy){ [tx,ty]=o.jumpTo.xy; } else { const ti=o.jumpTo.shell, a=slotOf(ti,o.jumpTo.idx??0), rr=rings[ti]; tx=cx+rr*Math.cos(a); ty=cy+rr*Math.sin(a); }
    const L=Math.hypot(tx-gx,ty-gy), nx=(ty-gy)/L, ny=-(tx-gx)/L, bow=L*.22, qx=(gx+tx)/2+nx*bow, qy=(gy+ty)/2+ny*bow, col=o.jumpColor||"#c40000", pad=er+3, hl=Math.max(9,er*1.1);
    const u0=Math.hypot(qx-gx,qy-gy), u1=Math.hypot(tx-qx,ty-qy), vx=(tx-qx)/u1, vy=(ty-qy)/u1, x1=gx+(qx-gx)/u0*pad, y1=gy+(qy-gy)/u0*pad, x2=tx-vx*pad, y2=ty-vy*pad, bx=x2-vx*hl, by=y2-vy*hl;
    s+=`<path d="M${x1} ${y1}Q${qx} ${qy} ${bx} ${by}" fill="none" stroke="${col}" stroke-width="${Math.max(2.2,er*.3)}" stroke-linecap="round"/><path d="M${x2} ${y2}L${bx-vy*hl*.6} ${by+vx*hl*.6}L${bx+vy*hl*.6} ${by-vx*hl*.6}z" fill="${col}"/>`;
  }
  if(o.nucleusHit) s+=`<circle class="nuc-hit" data-nucleus="1" cx="${cx}" cy="${cy}" r="${Math.max(g.nr+6,26)}" fill="transparent" style="cursor:copy"/>`;
  s+=`<g class="nucleus" data-nucleus="1">`+nucleusDraw(cx,cy,o.p||0,o.n||0,g.plan)+`</g>`;
  if(o.callouts){ // labeled nucleus circle + energy level, for teaching diagrams (viewBox widened to fit labels)
    const nr=g.nr+7, r0=g.rings[0];
    s+=`<circle cx="${cx}" cy="${cy}" r="${nr}" fill="none" stroke="#7030A0" stroke-width="2.2" stroke-dasharray="4 3"/>`;
    const nx=cx-r0-28, ny=cy+r0+22;
    s+=`<path d="M${cx-nr*.72} ${cy+nr*.72}L${nx+18} ${ny-14}" stroke="#7030A0" stroke-width="1.6"/><text x="${nx}" y="${ny+4}" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-size="14" font-weight="800" fill="#7030A0">Nucleus</text><text x="${nx}" y="${ny+20}" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-size="11.5" fill="#4a5257">protons + neutrons</text>`;
    const a=-45*Math.PI/180, lx=cx+r0*Math.cos(a), ly=cy+r0*Math.sin(a), tx=cx+r0+34, ty=cy-r0-14;
    s+=`<path d="M${lx} ${ly}L${tx-20} ${ty+4}" stroke="#1b2328" stroke-width="1.4"/><text x="${tx}" y="${ty}" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-size="14" font-weight="800" fill="#1b2328">Energy level</text><text x="${tx}" y="${ty+16}" text-anchor="middle" font-family="InterSupSub,Inter,Arial" font-size="11.5" fill="#4a5257">(n=1)</text>`;
    s=s.replace(`viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"`,`viewBox="-40 -10 ${size+90} ${size+30}" width="${size+90}" height="${size+30}"`);
  }
  return s+`</svg>`;
};
/* The one Bohr Model used on every interactive periodic table (all units).
   Fixed geometry: same nucleus size and same spacing between energy levels for every element, so more energy levels = larger drawing.
   Nucleus: one proton and one neutron, each with its count.
   Atoms past krypton (more than 4 energy levels) show only their valence electrons. */
A.TB_SIZE=390;
A.tableBohr = (Z, o={}) => { const e=A.EL[Z], ch=o.charge||0, sh=o.shells||(ch?A.ionShells(Z,ch):A.shells(Z)), big=sh.length>4;
  const svg=A.bohrSVG(Object.assign({p:Z,n:e.A-Z,shells:sh,size:A.TB_SIZE,step:22,nucR:26,er:6.5,valenceOnly:big,label:`Bohr Model of ${e.name}${ch?" ion":""}`},o.opts||{}));
  const n=Math.max(sh.length,1), D=Math.round(2*(26+4+22*n+6.5+8)), c=A.TB_SIZE/2, svg2=svg.replace(`viewBox="0 0 ${A.TB_SIZE} ${A.TB_SIZE}" width="${A.TB_SIZE}" height="${A.TB_SIZE}"`,`viewBox="${c-D/2} ${c-D/2} ${D} ${D}" width="${D}" height="${D}"`);
  return `<div class="tb">${svg2}${big?`<div class="tb-note">Only the valence electrons are shown.</div>`:""}</div>`; };
const SYM=("n H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm").split(" ");
const NAME=("neutron hydrogen helium lithium beryllium boron carbon nitrogen oxygen fluorine neon sodium magnesium aluminum silicon phosphorus sulfur chlorine argon potassium calcium scandium titanium vanadium chromium manganese iron cobalt nickel copper zinc gallium germanium arsenic selenium bromine krypton rubidium strontium yttrium zirconium niobium molybdenum technetium ruthenium rhodium palladium silver cadmium indium tin antimony tellurium iodine xenon cesium barium lanthanum cerium praseodymium neodymium promethium samarium europium gadolinium terbium dysprosium holmium erbium thulium ytterbium lutetium hafnium tantalum tungsten rhenium osmium iridium platinum gold mercury thallium lead bismuth polonium astatine radon francium radium actinium thorium protactinium uranium neptunium plutonium americium curium berkelium californium einsteinium fermium").split(" ");
A.wl2rgb = function(nm, gamma=0.8){
  let r=0,g=0,b=0;
  if(nm>=380&&nm<440){ r=-(nm-440)/60; b=1; } else if(nm<490){ g=(nm-440)/50; b=1; } else if(nm<510){ g=1; b=-(nm-510)/20; } else if(nm<580){ r=(nm-510)/70; g=1; } else if(nm<645){ r=1; g=-(nm-645)/65; } else if(nm<=780){ r=1; }
  let f=1; if(nm<420) f=0.3+0.7*(nm-380)/40; else if(nm>700) f=0.3+0.7*(780-nm)/80;
  if(nm<380||nm>780) f=0;
  const c=v=>Math.round(255*Math.pow(v*f,gamma));
  return `rgb(${c(r)},${c(g)},${c(b)})`;
};
A.SPECTRA = {
  H:{name:"Hydrogen", lines:[[410.2,.5],[434.0,.6],[486.1,.8],[656.3,1]]},
  He:{name:"Helium", lines:[[447.1,.7],[471.3,.35],[492.2,.4],[501.6,.6],[587.6,1],[667.8,.6],[706.5,.5]]},
  Li:{name:"Lithium", lines:[[460.3,.35],[610.4,.6],[670.8,1]]},
  Na:{name:"Sodium", lines:[[568.8,.35],[589.0,1],[589.6,.95],[615.4,.3]]},
  K:{name:"Potassium", lines:[[404.4,.6],[404.7,.5],[691.1,.3],[693.9,.3]]},
  Ne:{name:"Neon", lines:[[540.1,.5],[585.2,1],[588.2,.6],[594.5,.7],[603.0,.5],[607.4,.6],[614.3,.8],[616.4,.5],[621.7,.5],[626.6,.6],[633.4,.7],[640.2,.9],[650.7,.7],[659.9,.5],[692.9,.6]]},
  Hg:{name:"Mercury", lines:[[404.7,.7],[435.8,1],[546.1,1],[577.0,.6],[579.1,.6]]}
};
A.spectrumSVG = function(lines, o={}){
  const w=o.w||640, h=o.h||70, lo=o.lo||380, hi=o.hi||720;
  const x=nm=>((nm-lo)/(hi-lo))*w;
  let s=`<svg viewBox="0 0 ${w} ${h+(o.scale!==false?(o.fs||14)+8:0)}" width="100%" style="max-width:${w}px" role="img" aria-label="${o.label||"emission spectrum"}"><rect x="0" y="0" width="${w}" height="${h}" fill="#000"/>`;
  lines.forEach(([nm,int])=>{ s+=`<rect x="${x(nm)-1.4}" y="0" width="2.8" height="${h}" fill="${A.wl2rgb(nm)}" opacity="${0.45+0.55*(int??1)}"/>`; });
  if(o.scale!==false){ for(let t=400;t<=700;t+=o.step||50){ s+=`<line x1="${x(t)}" y1="${h}" x2="${x(t)}" y2="${h+5}" stroke="var(--ink)"/><text x="${x(t)}" y="${h+3+(o.fs||14)}" font-size="${o.fs||14}" text-anchor="middle" fill="var(--ink)" font-family="InterSupSub,Inter,Arial">${t}</text>`; } }
  s+=`</svg>`; return s;
};

A.NUC={SYM,NAME};
})();
