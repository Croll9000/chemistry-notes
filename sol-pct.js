/* Pictures and activity for Percent by Mass and Volume (sol-percent). Namespace AS.PCT. Loads after site.js (uses AS.LABEQ).
   figMass: 5.0 g of acetic acid and 100.0 g of vinegar on balances. figVol: 70 mL of isopropyl alcohol and 100 mL of solution in graduated cylinders.
   Every dot is one molecule, in the true ratio: 63 water to 1 acetic acid at 5% by mass, and about 2 water to 1 isopropyl alcohol at 70% by volume.
   Heat: the same 78.9 g of ethanol at different temperatures. */
(function(){ const A=window.AS, T=A&&A.U7, EQ=A&&A.LABEQ; if(!T||!EQ) return;
const P=A.PCT={}, t=T.t, f1=v=>(+v).toFixed(1), INK="#1b2328", GRAY="#5f6b72", SOL="#F2B705", ALC="#F28C28", WAT="#5aa9e6";
const rng=s=>()=>{ s=(s*16807)%2147483647; return s/2147483647; };
const dot=(x,y,r,c)=>`<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${c}" stroke="#000" stroke-width=".9"/>`;
const key=(x,y,r,c,l)=>dot(x,y,r,c)+t(x+14,y+5,l,{fs:14.5,a:"start"});

P.figMass=()=>{ const W=760,H=408, G=11.4, R=rng(77); let s="";
  const bk=(x,fill,in_,val,l1,l2)=>{ const b=EQ.balance({level:"scene",w:210,value:val,fs:21}); const by=242; s+=EQ.at(b,x-105,by)+EQ.inside({level:"scene",w:216,h:186,fill,marks:false,liquid:"#e3f1fb"},x-108,by+b.pan.y-179,in_); s+=t(x,by+b.h+20,l1,{fs:17,w:800})+t(x,by+b.h+41,l2,{fs:14.5,c:GRAY}); return by+b.pan.y; };
  /* 16 x 12 places: 3 for acetic acid and 189 for water */
  const cell=(x,i)=>[x-85.5+(i%16)*G,by0-Math.floor(i/16)*G], acid=new Set([20,90,155]);
  let d=""; const by0=247, nb=i=>[...acid].some(a=>Math.abs(a%16-i%16)<2&&Math.abs((a>>4)-(i>>4))<2); for(let i=0;i<192;i++){ const [a,b]=cell(552,i), j=()=>(R()-.5)*(nb(i)?.8:2.8); d+=acid.has(i)?dot(a,b,6.2,SOL):dot(a+j(),b+j(),4,WAT); }
  bk(208,.1,[150,208,266].map(a=>dot(a,248,6.2,SOL)).join(""),"5.0","Solute","5.0 g of acetic acid"); bk(552,.87,d,"100.0","Solution","100.0 g of vinegar");
  s+=t(380,145,"mixed with",{fs:15,c:GRAY})+t(380,165,"water",{fs:15,c:GRAY})+T.arrow(338,183,424,183,INK,3,11);
  s+=key(208,24,6.2,SOL,"acetic acid molecule")+key(430,24,4,WAT,"water molecule");
  return T.svg(W,H,`<g transform="translate(0 0)">${s}</g>`,"Two beakers on balances. The first holds 5.0 grams of acetic acid. The second holds 100.0 grams of vinegar, made of the same acetic acid molecules mixed with many more water molecules."); };

P.figVol=()=>{ const W=760,H=420, R=rng(4242), b0=8.6, w0=4.1; let s="";
  const cy=(x,val,seed)=>{ const it=EQ.cylinder({level:"read",onGlass:false,max:100,value:val,h:318,tw:104,minor:10,major:20,mid:10,start:10,labelEvery:20,liquid:"#e3f1fb"}); s+=EQ.at(it,x-it.read.x,42); return {it,x0:x-52+4,x1:x+52-4,top:42+it.level+4,bot:42+it.yAt(0)-3}; };
  /* molecules that do not touch each other */
  const put=(b,big,small)=>{ const L=[]; const add=(n,r,c,g)=>{ let k=0; for(let i=0;i<n&&k<60000;k++){ const x=b.x0+r+R()*(b.x1-b.x0-2*r), y=b.top+r+R()*(b.bot-b.top-2*r); if(L.every(q=>Math.hypot(q[0]-x,q[1]-y)>q[2]+r+g)){ L.push([x,y,r,c]); i++; } } }; add(big,b0,ALC,3.4); add(small,w0,WAT,1); P.n=(P.n||[]).concat(L.length); return L.map(q=>dot(...q)).join(""); };
  const a=cy(200,70); s+=put(a,24,0); const b=cy(540,100); s+=put(b,24,48);
  s+=t(200,386,"Solute",{fs:17,w:800})+t(200,407,"70 mL of isopropyl alcohol",{fs:14.5,c:GRAY})+t(540,386,"Solution",{fs:17,w:800})+t(540,407,"100 mL of rubbing alcohol",{fs:14.5,c:GRAY});
  s+=t(384,190,"mixed with",{fs:15,c:GRAY})+t(384,210,"water",{fs:15,c:GRAY})+T.arrow(342,228,428,228,INK,3,11);
  s+=key(190,20,b0,ALC,"isopropyl alcohol molecule")+key(440,20,w0,WAT,"water molecule");
  return T.svg(W,H,s,"Two graduated cylinders. The first holds 70 milliliters of isopropyl alcohol. The second holds 100 milliliters of rubbing alcohol, made of the same alcohol molecules mixed with water molecules."); };

/* density of ethanol (g/mL): Lange's Handbook of Chemistry */
const DEN={10:.79788,20:.78945,30:.78097,40:.77244}, MASS=78.945, vol=T0=>{ const a=Math.min(30,Math.floor(T0/10)*10); return MASS/(DEN[a]+(DEN[a+10]-DEN[a])*(T0-a)/10); };
P.vol=vol;
P.Heat=function(host){ let c=20;
  host.innerHTML=`<div class="lab-b"><p class="how">Move the slider to change the temperature of the ethanol. Watch the level of the liquid in the neck of the flask.</p>
   <div class="controls"><label class="g8-sl k10-sl"><span>Temperature</span><input type="range" min="10" max="40" step="1" value="20" data-r="s" aria-label="temperature in degrees Celsius"><b data-r="v"></b></label></div>
   <svg class="sim" data-r="fig" viewBox="0 0 560 392" role="img" aria-label="A volumetric flask of ethanol on a balance" style="width:100%;max-width:600px;display:block;margin:0 auto"></svg>
   <div class="tbl-wrap"><table class="nt" style="max-width:460px;margin:8px auto"><tr><th>Temperature</th><th>Mass</th><th>Volume</th></tr><tr><td data-r="t"></td><td>78.9 g</td><td data-r="ml"></td></tr></table></div><div class="kcat-cap">The balance shows only the mass of the ethanol.</div></div>`;
  const q=k=>host.querySelector(`[data-r="${k}"]`);
  function dr(){ const v=vol(c), b=EQ.balance({level:"scene",w:220,value:"78.9",fs:21}), fl=EQ.volFlask({level:"scene",w:130,rise:(v-100)*16,liquid:"#f7d9b0"}), fx=175-65, fy=282+b.pan.y-fl.h+8, my=fy+fl.read.y, ly=fy+fl.ly; let s=EQ.at(b,65,282)+EQ.at(fl,fx,fy);
    s+=`<path d="M196 ${f1(my)}H300" stroke="${GRAY}" stroke-width="1.5" stroke-dasharray="5 4"/>`+t(308,my+5,"100.0 mL line",{fs:15,a:"start",c:GRAY});
    const L=60, r0=rng(9); s+=`<circle cx="430" cy="216" r="92" fill="#fdf1e0" stroke="${INK}" stroke-width="2"/>`+t(430,332,"Ethanol molecules",{fs:15,w:700})+t(430,352,c>20?"farther apart":c<20?"closer together":"",{fs:14,c:GRAY});
    const k=1+(c-20)*.006; for(const [x,y] of HEX) s+=dot(430+x*k,216+y*k,8.4,ALC);
    q("fig").innerHTML=s; q("v").textContent=c+" °C"; q("t").textContent=c+" °C"; q("ml").innerHTML=`<b>${v.toFixed(1)} mL</b>`; }
  q("s").oninput=e=>{ c=+e.target.value; dr(); }; dr(); host._t={set:x=>{ c=x; q("s").value=x; dr(); }}; };
const HEX=(()=>{ const L=[], R=rng(31); for(let r=-4;r<=4;r++) for(let i=-5;i<=5;i++){ const x=i*21+(r%2?10.5:0), y=r*19; if(Math.hypot(x,y)<74) L.push([x+(R()-.5)*2.4,y+(R()-.5)*2.4]); } return L; })();
P.sources=()=>{ const w=document.querySelector(".wrap"); if(!w||w.querySelector(".sources")) return; const b=A.h("section",{class:"sources"}); b.innerHTML=`<h3>Data Sources</h3><ol><li>Density of ethanol from 10 °C to 40 °C: Lange’s Handbook of Chemistry, 10th edition.</li><li>Measuring alcohol at 60 °F: United States Code of Federal Regulations, Title 27, section 30.22.</li><li>Percent by mass and percent by volume of consumer products: OpenStax, Chemistry, section 3.4.</li></ol>`; const lc=w.querySelector(".part.lc"); lc?w.insertBefore(b,lc):w.appendChild(b); };
})();
