/* particle-entropy.js: why the entropy of a system goes up. Load after particle-kit.js and particle-reactions.js.

   AS.MODELS.entropy("states")     ice, water and steam, with the entropy of 1 mol of water in each state
   AS.MODELS.entropy("mixing")     N2 and O2 mix after the wall between them is taken out
   AS.MODELS.entropy("ways")       every arrangement of four gas particles in the two halves of a box
   AS.MODELS.entropy("reaction")   2NH3 -> N2 + 3H2: more moles of gas
   All give a plan {w, h, n, svg(u, t), say(step), label} for AS.MODELS.bohrView or a lab. {w:300} for phones. */
(function(){
"use strict";
const A=window.AS, M=A&&A.MODELS; if(!M||!M.paths||M.entropy) return;
const {journey,scatter,calm,word}=M.paths, INK="#1b2328", n2=v=>(+v).toFixed(2), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ease=t=>{ t=clamp(t,0,1); return t*t*(3-2*t); }, tm=(t,p,q)=>clamp((t-p)/(q-p),0,1);
const table=(head,rows,small)=>`<table class="gas-table"${small?' style="font-size:13px"':""}><thead><tr>${head.map(h=>`<th${small?' style="padding:6px 4px"':""}>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td${small?' style="padding:6px 4px"':""}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const frame=(W,H)=>`<rect x="1" y="1" width="${W-2}" height="${H-2}" fill="none" stroke="${INK}" stroke-width="2"/>`, KIND={};

/* ---------- ice, water and steam ----------
   Entropy of 1 mol of water, calculated from the standard entropy of the liquid at 25 °C (69.95 J/mol·K), its heat capacity (75.3 J/mol·K), and the heats of
   fusion (6.01 kJ/mol) and vaporization (40.65 kJ/mol) in the CRC Handbook: ice at 0 °C 41, water at 0 °C 63, water at 100 °C 87, steam at 100 °C and 1 atm 196 J/K */
KIND.states=o=>{ const d=M.heating(o), small=d.w<430, rows=[["Ice, 0&nbsp;°C","41 J/K"],["Water, 0&nbsp;°C","63 J/K"],["Water, 100&nbsp;°C","87 J/K"],["Steam, 100&nbsp;°C","196 J/K"]], tell=k=>table(["","Entropy of 1 mol"],rows.slice(0,k+1),small);
  const say=k=>`<p>${["<b>Entropy</b> (S) is a measure of the disorder or randomness of a system.</p><p>The molecules of ice vibrate in place, in a fixed pattern. There are few ways to arrange them, so the entropy is low.","The ice melted. The molecules can move past one another, so there are more ways to arrange them. <b>The entropy increased.</b>","The water is hotter. Its energy can be spread among the molecules in more ways. <b>A higher temperature means a higher entropy.</b>","The water is boiling. The circle is a bubble of water vapor. The molecules in the vapor are far apart and move freely, so there are far more ways to arrange them. <b>S<sub>solid</sub> &lt; S<sub>liquid</sub> &lt; S<sub>gas</sub></b></p><p>The last value in the table is for 1 mol that has all become steam."][k]}</p>${tell(k)}`;
  return {...d,say,doing:k=>`<p>${["The ice is melting.","The water is getting hotter.","The water starts to boil."][k-1]}</p>${tell(k-1)}`,label:"Water molecules in ice, liquid water and boiling water, with the entropy of each"}; };

/* ---------- two gases mix ---------- */
KIND.mixing=o=>calm(s=>mixing({...o,seed:s}),o.seed);
function mixing(o){ const W=o.w||460, small=W<430, H=o.h||(small?300:320), s=small?.72:.95, top=34, n=6, seed=o.seed||5, F=[...Array(n).fill("N2"),...Array(n).fill("O2")], R=F.map(f=>M.size(f,{s}).r+1), mid=W/2, wall=5;
  const half=(l,q)=>scatter(Array(n).fill(R[0]),{x0:l?0:mid+wall,x1:l?mid-wall:W,y0:top,y1:H},{seed:q}), first=[...half(1,seed),...half(0,seed+9)];
  /* mixed: three of each kind on both sides, then another mixed arrangement */
  const mixed=(q,two)=>{ const L=half(1,q), Z=half(0,q+4), P=[]; for(let i=0;i<n;i++){ const left=i%2||(two&&i===0); P[i]=(left?L:Z)[i]; P[n+i]=(left?Z:L)[i]; } return P; }; /* two: 4 and 2 on each side */
  const go=journey(R,[first,mixed(seed+21),mixed(seed+47,true)],{box:[0,top,W,H]});
  const svg=(u,t)=>{ const P=go(u), up=ease(tm(u,0,.22)), J=t==null?P.map(()=>[0,0,0]):M.life(P.map((p,i)=>({x:p[0],y:p[1],r:R[i]})),t,{box:[0,top,W,H],max:7}); let z=`<rect x="1" y="1" width="${W-2}" height="${H-2}" fill="#fff"/>`;
    if(up<1) z+=`<rect x="${mid-3}" y="${n2(top-1-up*(H-top))}" width="6" height="${H-top}" fill="#8a979d" stroke="${INK}" stroke-width="1.5"/>`;
    P.forEach((p,i)=>{ z+=M.svg(F[i],p[0]+J[i][0],p[1]+J[i][1],{s,a:(i*53)%180+J[i][2],letters:true}); });
    return z+`<rect x="1" y="1" width="${W-2}" height="${top-3}" fill="#fff"/><path d="M1 ${top-2}H${W-1}" stroke="${INK}" stroke-width="2"/>`+(u<.22?name(W/4,"N")+name(W*.75,"O"):word(W/2,22,"mixture",{fs:14}))+frame(W,H); };
  const name=(x,e)=>`<text x="${x}" y="22" text-anchor="middle" font-family="Inter,Arial" font-size="14" font-weight="700" fill="${INK}">${e}<tspan dy=".28em" font-size=".7em">2</tspan></text>`;
  const rows=[["Start",n,0,0,n],["Mixed",n/2,n/2,n/2,n/2],["Later",4,2,2,4]], tell=k=>table(["","N<sub>2</sub> on the left","O<sub>2</sub> on the left","N<sub>2</sub> on the right","O<sub>2</sub> on the right"],rows.slice(0,k+1),small);
  const say=k=>`<p>${["A wall keeps nitrogen and oxygen apart. Both gases have the same temperature and pressure.","The wall was taken out. The molecules move in every direction, so the gases mixed on their own. No bonds broke, and no heat was needed. <b>The entropy increased.</b>","The molecules keep moving, but the gases stay mixed. The numbers on each side change a little.</p><p>Each molecule can be in either half, so for these 12 molecules there are 2<sup>12</sup> = 4096 equally likely arrangements. Only <b>one</b> of them is like the start. Real samples have so many molecules that they never separate on their own."][k]}</p>${tell(k)}`;
  return {w:W,h:H,n:2,svg,say,doing:k=>`<p>${["The wall is taken out.","The molecules keep moving."][k-1]}</p>${tell(k-1)}`,worst:go.worst,place:go,live:true,time:4.5,label:"Nitrogen and oxygen mix after a wall is taken out"}; }

/* ---------- every arrangement of four particles ---------- */
KIND.ways=o=>{ const W=o.w||460, small=W<430, cols=small?3:4, gap=8, bw=(W-24-gap*(cols-1))/cols, bh=small?42:44, r=small?8.5:9, FILL=["#4dabf7","#ffd43b","#ff8787","#69db7c"], sets=[4,3,2,1,0].map(k=>[...Array(16).keys()].filter(m=>[0,1,2,3].filter(i=>m>>i&1).length===k)), Y=[]; let y=12;
  sets.forEach(S=>{ Y.push(y); y+=20+Math.ceil(S.length/cols)*(bh+gap)+6; }); const H=Math.round(y+2);
  const one=(m,x,y0)=>{ let z=`<rect x="${n2(x)}" y="${n2(y0)}" width="${n2(bw)}" height="${bh}" fill="#fff" stroke="${INK}" stroke-width="1.5"/><path d="M${n2(x+bw/2)} ${n2(y0)}v${bh}" stroke="#8a979d" stroke-width="1.5" stroke-dasharray="4 3"/>`; [0,1,2,3].forEach(i=>{ const cx=x+(m>>i&1?0:bw/2)+bw/4+(i%2?1:-1)*Math.min(bw/8+.5,r+2), cy=y0+bh/2+(i>1?1:-1)*(r+1.8); z+=M.gasParticle(cx,cy,{r,fill:FILL[i]})+`<text x="${n2(cx)}" y="${n2(cy+4)}" text-anchor="middle" font-family="Inter,Arial" font-size="11" font-weight="700" fill="${INK}">${i+1}</text>`; }); return z; };
  const NAMES=["4 on the left, 0 on the right","3 on the left, 1 on the right","2 on the left, 2 on the right","1 on the left, 3 on the right","0 on the left, 4 on the right"];
  const svg=u=>{ let z=`<rect x="1" y="1" width="${W-2}" height="${H-2}" fill="#fff"/>`; sets.forEach((S,k)=>{ const op=k?tm(u,k-1,k):1; if(op<=0) return; z+=`<g opacity="${n2(op)}">${word(12,Y[k]+12,NAMES[k],{a:"start",fs:14})}${S.map((m,i)=>one(m,12+(i%cols)*(bw+gap),Y[k]+20+Math.floor(i/cols)*(bh+gap))).join("")}</g>`; }); return z+frame(W,H); };
  const cnt=[1,4,6,4,1], tell=k=>table(["Left","Right","Arrangements"],cnt.slice(0,k+1).map((c,i)=>[4-i,i,c]),small);
  const say=k=>`<p>${["Four gas particles are in a box with two equal halves. Each particle can be in either half. There is only <b>1</b> way to have all four on the left.","There are <b>4</b> ways to have three on the left and one on the right.","There are <b>6</b> ways to have two on each side. This is the most spread-out result, and it has the most arrangements.","There are <b>4</b> ways to have one on the left and three on the right.","There are 16 arrangements in all, and each one is equally likely. The particles are all on one side in only 2 of the 16. <b>Gases spread out because there are more spread-out arrangements.</b> With more particles, the difference is much larger."][k]}</p>${tell(k)}`;
  return {w:W,h:H,n:4,svg,say,doing:k=>`<p>Now ${["one particle is","two particles are","three particles are","all four particles are"][k-1]} on the right.</p>${tell(k-1)}`,time:.8,label:"The 16 arrangements of four particles in two halves of a box"}; };

/* ---------- more moles of gas ----------
   Entropy change: calculated from the standard entropies in the CRC Handbook, in J/mol·K: NH3 192.8, N2 191.6, H2 130.7. 191.6 + 3(130.7) − 2(192.8) = 198.1 */
KIND.reaction=o=>{ const W=o.w||460, small=W<430, H=o.h||(small?250:300), s=small?1.05:1.35, r=M.reaction("2NH3 -> N2 + 3H2",{w:W,h:H,s}), tell=k=>table(["","NH<sub>3</sub>","N<sub>2</sub>","H<sub>2</sub>","Gas molecules"],[["Start",2,0,0,2],["After",0,1,3,4]].slice(0,k+1),small);
  const svg=u=>`<rect x="1" y="1" width="${W-2}" height="${H-2}" fill="#fff"/>${r.svg(r.n*clamp(u,0,1))}${frame(W,H)}`;
  const say=k=>`<p>Equation: <b>2NH<sub>3</sub>(g) → N<sub>2</sub>(g) + 3H<sub>2</sub>(g)</b></p><p>${["Before the reaction, there are two molecules of gas.","The same atoms are now in <b>four</b> gas molecules instead of two. More separate molecules can be arranged in more ways, so the entropy of the system increased.</p><p>ΔS = S<sub>products</sub> − S<sub>reactants</sub> = [191.6 + 3(130.7)] − 2(192.8) = <b>+198.1 J/K</b> for the equation as written, at 25 °C.</p><p>This reaction also absorbs heat, so the entropy of the surroundings decreases."][k]}</p>${tell(k)}`;
  return {w:W,h:H,n:1,svg,say,doing:()=>`<p>The bonds break, and new molecules form.</p>${tell(0)}`,time:7,label:"Two ammonia molecules form one nitrogen molecule and three hydrogen molecules"}; };

M.entropy=(kind="states",o={})=>{ if(!KIND[kind]) throw new Error("AS.MODELS.entropy doesn't know "+kind); return KIND[kind](o); };
})();
