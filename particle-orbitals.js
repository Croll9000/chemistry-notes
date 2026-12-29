/* particle-orbitals.js: the shapes of the s, p and d orbitals (part of AS.MODELS). Load after particle-kit.js.
   The outlines, colors and axes are the ones of the quantum number pages (A.UQ.figQN in site.js): x to the right, z up, y toward the back.
   AS.MODELS.ORBITALS                    {s:["s"], p:["px","py","pz"], d:["dxy","dxz","dyz","dx2-y2","dz2"]}
   AS.MODELS.orbital("px", {size:150})   one orbital as an SVG picture. axes:false hides the axes, labels:false hides their letters, color changes the color
   AS.MODELS.orbitalShape("px", x, y, r) the shape alone, to put into another SVG picture. r = how far a lobe reaches
   AS.MODELS.orbitalName("dx2-y2")       the name with its subscript, in HTML */
(function(){
"use strict";
const M=window.AS&&AS.MODELS; if(!M||M.orbital) return;
const f1=v=>(+v).toFixed(1), COL={s:"#E00000",p:"#2E75D6",d:"#00B050"}, AXIS="#9aa6aa", INK="#1b2328", Y=.62;
M.ORBITALS={s:["s"],p:["px","py","pz"],d:["dxy","dxz","dyz","dx2-y2","dz2"]};
/* a lobe from (cx, cy) with the length len, in a direction in degrees. w = half of its width */
const lobe=(cx,cy,len,ang,col,w)=>{ const a=ang*Math.PI/180, c=Math.cos(a), s=Math.sin(a), ex=cx+c*len, ey=cy+s*len, nx=-s*w, ny=c*w;
  return `<path d="M${f1(cx)} ${f1(cy)}C${f1(cx+c*len*.35+nx)} ${f1(cy+s*len*.35+ny)} ${f1(ex+nx*.9)} ${f1(ey+ny*.9)} ${f1(ex)} ${f1(ey)}C${f1(ex-nx*.9)} ${f1(ey-ny*.9)} ${f1(cx+c*len*.35-nx)} ${f1(cy+s*len*.35-ny)} ${f1(cx)} ${f1(cy)}Z" fill="${col}" fill-opacity=".55" stroke="${col}" stroke-width="1.6"/>`; };
/* the picture of a direction in space */
const flat=(x,y,z)=>[x+y*Y*.8,-z-y*Y*.8], H=Math.SQRT1_2;
/* each lobe: a direction, its length and half of its width, as parts of r */
const LOBES={px:[[1,0,0]],py:[[0,1,0]],pz:[[0,0,1]],dxz:[[H,0,H],[H,0,-H]],dxy:[[H,H,0],[H,-H,0]],dyz:[[0,H,H],[0,H,-H]],"dx2-y2":[[1,0,0],[0,1,0]],dz2:[[0,0,1]]};
M.orbitalShape=(k,cx,cy,r,color)=>{ const col=color||COL[k[0]]; if(!COL[k[0]]||k!=="s"&&!LOBES[k]) throw new Error("AS.MODELS has no orbital "+k);
  if(k==="s") return `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r*.62)}" fill="${col}" fill-opacity=".5" stroke="${col}" stroke-width="1.8"/>`;
  const L=LOBES[k].flatMap(([x,y,z])=>[1,-1].map(q=>{ const [u,v]=flat(x*q,y*q,z*q); return {l:Math.hypot(u,v),a:Math.atan2(v,u)*180/Math.PI,back:y*q}; }));
  /* a p orbital is drawn at full length in all three directions, because the three are the same size. In a d orbital, the lobes that point toward the back or the front look shorter */
  const s=L.sort((a,b)=>b.back-a.back).map(q=>lobe(cx,cy,k[0]==="p"?r:Math.max(.55,q.l)*r,q.a,col,(k[0]==="p"?.42:k==="dz2"?.34:.33)*r)).join("");
  if(k!=="dz2") return s;
  /* the ring of the dz2 orbital, seen from a little above. Its back half is behind the lobes and its front half is in front of them. A ring that is seen at an angle looks thinner at the front and back than at the sides */
  const R=r*.6, r2=r*.34, T=.34, ry=R*T, ry2=r2*T*.62, half=q=>`M${f1(cx-R)} ${f1(cy)}A${f1(R)} ${f1(ry)} 0 0 ${q} ${f1(cx+R)} ${f1(cy)}L${f1(cx+r2)} ${f1(cy)}A${f1(r2)} ${f1(ry2)} 0 0 ${1-q} ${f1(cx-r2)} ${f1(cy)}Z`,
    line=q=>`<path d="M${f1(cx-R)} ${f1(cy)}A${f1(R)} ${f1(ry)} 0 0 ${q} ${f1(cx+R)} ${f1(cy)}M${f1(cx-r2)} ${f1(cy)}A${f1(r2)} ${f1(ry2)} 0 0 ${q} ${f1(cx+r2)} ${f1(cy)}" fill="none" stroke="${col}" stroke-width="1.6"/>`,
    ring=q=>`<path d="${half(q)}" fill="#fff"/><path d="${half(q)}" fill="${col}" fill-opacity=".55"/>${line(q)}`;
  return ring(1)+s+ring(0); };
M.orbitalAxes=(cx,cy,r)=>`<path d="M${cx-r} ${cy}H${cx+r}M${cx} ${cy-r}V${cy+r}M${f1(cx-r*Y)} ${f1(cy+r*Y)}L${f1(cx+r*Y)} ${f1(cy-r*Y)}" stroke="${AXIS}" stroke-width="1.2" stroke-dasharray="3 3"/>`;
M.orbitalName=k=>k==="s"?"s":`${k[0]}<sub>${k.slice(1).replace(/2/g,"²").replace("-","−")}</sub>`;
const SAY={s:"a sphere",px:"two lobes along the x axis",py:"two lobes along the y axis",pz:"two lobes along the z axis",dxy:"four lobes between the x and y axes",dxz:"four lobes between the x and z axes",dyz:"four lobes between the y and z axes","dx2-y2":"four lobes along the x and y axes",dz2:"two lobes along the z axis and a ring around the middle"};
M.orbitalSay=k=>SAY[k];
M.orbital=(k,o={})=>{ const r=50, m=o.labels===false||o.axes===false?4:15, W=2*(r+m), c=W/2, t=(x,y,l)=>`<text x="${f1(x)}" y="${f1(y+4.4)}" text-anchor="middle" font-family="Inter,Arial" font-size="13" font-weight="700" font-style="italic" fill="${INK}">${l}</text>`, z=o.size||150;
  return `<svg viewBox="0 0 ${W} ${W}" width="${z}" height="${z}" role="img" aria-label="${k==="s"?"s":k[0]} orbital: ${SAY[k]}">${o.axes===false?"":M.orbitalAxes(c,c,r)}${M.orbitalShape(k,c,c,k==="s"?r*.94:r*.9,o.color)}${o.axes===false||o.labels===false?"":t(c+r+8,c,"x")+t(c,c-r-8,"z")+t(c+r*Y+14,c-r*Y-9,"y")}</svg>`; };
})();
