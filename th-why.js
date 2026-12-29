/* th-why.js: Unit 12 opening page "Why Reactions Occur" (th-why). Namespace AS.WHY. Load after site.js and sol-dissolve.js.
   Drawings: AS.LABEQ (equipment), AS.EN (energy block, heat arrow). Questions: AS.DSV.ask. Cards: AS.DragDrop and AS.U3.TapSort. Directions: AS.TASK.
   Figures: hero, figSpread, figTug. Activities: Direction (put two pictures in order), Random (random motion away from a group), Mix (barium hydroxide and ammonium chloride), Count (every arrangement of 3 particles), Forces (sort by driving force).
   The start and end temperatures of Mix come from the Royal Society of Chemistry. The temperatures in between are simulated. */
(function(){ "use strict";
const A=window.AS, T=A.U7, D=A.DSV, EQ=A.LABEQ, N=A.EN, t=T.t, Y=A.WHY={}, INK="#1b2328", GRAY="#5f6b72", RED="#C40000", BLUE="#005EA3", BALL="#0070C0";
const f1=v=>(+v).toFixed(1), cl=u=>Math.max(0,Math.min(1,u)), ease=u=>u*u*(3-2*u), mix=(a,b,u)=>a+(b-a)*u;
const at=(it,x,y,k=1)=>`<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})">${it.g}</g>`;
const ball=(x,y,r,c=BALL,s="")=>`<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="1.5"/>`+(s?`<text x="${f1(x)}" y="${f1(y+r*.37)}" text-anchor="middle" font-family="Inter,Arial" font-size="${r}" font-weight="800" fill="#fff" stroke="${INK}" stroke-width="${f1(r*.2)}" paint-order="stroke" stroke-linejoin="round">${s}</text>`:"");
/* two boxes joined by an opening */
const twin=(x,y,w,h,k=2.5)=>{ const m=x+w/2, a=y+h*.34, b=y+h*.66; return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#f5fafb" stroke="${INK}" stroke-width="${k}"/><path d="M${m} ${y}V${a}M${m} ${b}V${y+h}" stroke="${INK}" stroke-width="${k}"/>`; };

/* ---------- figures ---------- */
Y.hero=()=>{ const w=440, h=226; let g="";
  g+=`<path d="M22 62H92V152H188" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`+N.pe(44,31,30)+N.start(125,121,30)+T.arrow(100,48,134,108,INK,2,11);
  g+=t(105,186,"Lower",{fs:15})+t(105,206,"energy",{fs:15});
  g+=twin(232,34,186,118); [[250,54],[272,72],[250,92],[274,112],[252,130],[296,56],[300,132],[296,92]].forEach((p,i)=>{ const q=[[252,56],[290,120],[262,104],[306,64],[346,56],[398,72],[352,126],[392,118]][i]; g+=ball(q[0],q[1],8); });
  g+=t(325,186,"More spread out",{fs:15});
  return T.svg(w,h,g,"Two driving forces. A block of energy moves down to a lower level, and particles spread through two joined boxes."); };

Y.figSpread=()=>{ const w=210, h=226, B=[[],[],[]]; for(let r=0;r<3;r++) for(let c=0;c<4;c++) B[0].push([65+c*26.6,95+r*26.6]);
  B[1]=[...[0,1,2,3,4,5,6].map(i=>[26.5+i*26.2,148]),[40,125],[66,124],[92.5,125],[119,124],[170.5,125]]; B[2]=[[34,38],[82,30],[126,46],[176,36],[56,76],[102,92],[150,84],[182,112],[32,116],[70,142],[118,132],[160,146]];
  return `<div class="why-three">`+[["Solid","Vibrate in place","Fewest arrangements"],["Liquid","Slide past one another","More arrangements"],["Gas","Move freely","Most arrangements"]].map(([a,b,c],k)=>T.svg(w,h,`<rect x="10" y="12" width="190" height="150" rx="10" fill="#f5fafb" stroke="${INK}" stroke-width="2"/>`+B[k].map(p=>ball(p[0],p[1],12)).join("")+t(105,184,a,{fs:16})+t(105,203,b,{fs:14,w:600})+t(105,221,c,{fs:14,c:BLUE}),`Twelve particles as a ${a.toLowerCase()}. ${b}. ${c}.`)).join("")+`</div>`; };

/* a beaker of water, or of ice */
const beaker=(ice,w=104)=>{ const o={level:"scene",w,marks:false,fill:.5,...(ice?{liquid:"#e6f5ff"}:{})}, b=EQ.beaker({...o,part:"back"}), h=b.h, y0=b.liquidY, y1=h-9;
  return {w,h,g:b.g+(ice?`<path d="M${w*.3} ${f1(y0+13)}l14 13l-6 12M${w*.64} ${f1(y0+10)}l-8 15l12 10M${w*.46} ${f1(y1-14)}l12 -6" fill="none" stroke="#74b9ee" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`:"")+EQ.beaker({...o,part:"front"}).g}; };
Y.figTug=()=>`<div class="why-three">`+[["−10 °C","The water freezes.",1],["25 °C","The ice melts.",0]].map(([T0,say,cold])=>{ let g=""; const x=0, m=x+165, e=cold?104:58, s=cold?58:104;
    g+=`<rect x="${x+8}" y="8" width="314" height="314" rx="12" fill="#fff" stroke="#cfdde1" stroke-width="1.5"/>`+t(m,38,T0,{fs:20,math:false})+at(beaker(1),x+28,58,.9)+at(beaker(0),x+208,58,.9)+t(x+75,182,"Ice",{fs:16})+t(x+255,182,"Liquid water",{fs:16});
    g+=cold?T.arrow(m+28,112,m-28,112,INK,2,13):T.arrow(m-28,112,m+28,112,INK,2,13);
    g+=`<path d="M${m} 200V262" stroke="${GRAY}" stroke-width="1.5"/>`+T.arrow(m-3,214,m-3-e,214,RED,5,15)+T.arrow(m+3,248,m+3+s,248,BLUE,5,15);
    g+=t(m+10,219,"Lower energy",{fs:14,a:"start",c:RED})+t(m-10,253,"More arrangements",{fs:14,a:"end",c:BLUE})+t(m,302,say,{fs:16}); return T.svg(330,330,g,cold?"At −10 °C, lower energy has the larger effect and water freezes.":"At 25 °C, the increase in arrangements has the larger effect and ice melts."); }).join("")+`</div>`;

/* ---------- Put the Changes in Order ---------- */
const cube=(a,b)=>()=>{ const bk={level:"scene",w:122,marks:false}, c=EQ.cube({s:34}); return T.svg(132,146,at(EQ.beaker({...bk,fill:.62,part:"back"}),5,0)+at(c,66-c.w/2,136.5-c.h+2)+at(EQ.beaker({...bk,fill:.62,part:"front"}),5,0),`An iron block at ${a} in water at ${b}`); };
const gas=all=>()=>{ let g=twin(4,10,168,112); (all?[[24,32],[50,28],[70,46],[28,60],[54,72],[24,92],[48,106],[70,98]]:[[24,34],[62,56],[30,98],[70,104],[108,34],[150,52],[112,100],[152,96]]).forEach(p=>g+=ball(p[0],p[1],8)); return T.svg(176,132,g,all?"All of the gas is on the left side":"The gas is spread through both sides"); };
const bk=ice=>()=>T.svg(112,128,at(beaker(ice),4,2),ice?"Ice in a beaker":"Liquid water in a beaker"), nl=r=>()=>T.svg(146,60,at(EQ.nail({rust:r}),8,12),r?"A rusty iron nail":"A shiny iron nail");
const R=[
 {q:"A hot iron block sits in cool water in an insulated beaker.",a:["Iron 90 °C, water 20 °C",cube("90 °C","20 °C")],b:["Iron 22 °C, water 22 °C",cube("22 °C","22 °C")],ok:"Heat flows from the hot iron to the cool water until the temperatures are equal.",no:"In that order, the iron would get hotter by taking heat from cooler water."},
 {q:"Two boxes of gas are joined by an opening.",a:["All on the left",gas(1)],b:["On both sides",gas(0)],ok:"The gas spreads through both boxes.",no:"In that order, every particle would gather on one side by itself."},
 {q:"A beaker sits in a room at 25 °C.",a:["Ice",bk(1)],b:["Liquid water",bk(0)],ok:"Ice melts at any temperature above 0 °C.",no:"Is 25 °C above or below the melting point of ice?"},
 {q:"A beaker sits in a freezer at −10 °C.",a:["Liquid water",bk(0)],b:["Ice",bk(1)],ok:"Water freezes at any temperature below 0 °C.",no:"Is −10 °C above or below the freezing point of water?"},
 {q:"An iron nail is left outside in damp air.",a:["Shiny iron",nl(0)],b:["Rusty iron",nl(1)],ok:"Iron reacts with oxygen and water to form rust.",no:"In that order, rust would turn back into iron by itself."}];
Y.Direction=host=>{ const done=new Set(), g=A.Game(host,{how:"Put the two pictures in the order that happens <b>on its own</b>. Drag each picture into a box.",scoreText:()=>`${done.size} of ${R.length} done`}); let i=0, dd=null, asked=false;
  g.button("Check",()=>check()); const nx=g.button("Next one",()=>{ for(let k=1;k<=R.length;k++){ const j=(i+k)%R.length; if(!done.has(j)){ i=j; return load(); } } },"ghost"); const end=A.h("div",{}); g.root.append(end);
  const load=()=>{ const r=R[i]; g.fresh(); g.msg("");
    g.stage.innerHTML=`<p class="g-ask why-q">${r.q}</p><div class="why-ord"><div><b>First</b><div class="dd-bin why-bin" data-k="a"><span class="dd-body"></span></div></div><svg viewBox="0 0 60 30" width="60" aria-hidden="true">${T.arrow(4,15,56,15,INK,3,14)}</svg><div><b>Later</b><div class="dd-bin why-bin" data-k="b"><span class="dd-body"></span></div></div></div><div class="dd-pool why-pool"></div>`;
    const L=["a","b"].map(k=>({id:k,label:r[k][0],html:`<div class="why-c">${r[k][1]()}<span>${r[k][0]}</span></div>`}));
    dd=A.DragDrop({root:g.root,pool:g.stage.querySelector(".why-pool"),mode:"later",lock:true,targets:[...g.stage.querySelectorAll(".why-bin")].map(el=>({el,id:el.dataset.k})),cards:A.shuffle(L),onChange:()=>g.msg("")}); };
  const check=()=>{ if(done.has(i)) return; if(dd.remaining()) return g.msg("Put a picture in each box first.","warn"); let ok=0; dd.mark((c,w)=>{ const z=c.id===w; if(z) ok++; return z; });
    if(ok<2){ g.lose(); return g.msg(R[i].no,"bad"); }
    done.add(i); g.win(); g.msg("✔ "+R[i].ok+(done.size===R.length?" Answer the questions below.":""),"good"); if(done.size===R.length) nx.hidden=true;
    if(done.size===R.length&&!asked){ asked=true; D.ask(end,[
      {q:"Suppose the cool water gave heat to the hot iron, so that the iron got hotter and the water got colder. Would energy be conserved?",c:["Yes, because the iron would gain the same amount of energy that the water lost.","No, because the iron would gain energy from nothing.","No, because the water would destroy energy."],a:0,y:"Energy would be conserved, but this change never happens on its own. Conservation of energy does not decide the direction.",h:["","The energy would come from the water. How much would the water lose?","The energy would move into the iron. How much would the iron gain?"]},
      {q:"The beaker of water changed in opposite directions in the room and in the freezer. Which condition was different?",c:["The mass of the water","The temperature of the surroundings","The formula of water"],a:1,y:"The direction of a change can depend on the conditions, such as temperature.",h:["Freezing and melting do not change the mass. What was different about the two places?","","Ice and liquid water are both H<sub>2</sub>O. What was different about the two places?"]}]); } };
  load(); g.paint(); };

/* A beaker standing on a wet watch glass, with a thing such as a thermometer in the beaker. All pieces are seen from the same height.
   cx = the middle, tableY = where the watch glass touches the table, bw and bh = the beaker, gw = the watch glass, ice = 0 (water) to 1 (frozen).
   Draw in this order: shadow, under, the back of the beaker, what is in the beaker, the front of the beaker, over.
   beaker = [x, y] for the top left corner of the beaker. shadow stays on the table when the rest is lifted. floor = [x, y] where a thing in the beaker stands, on the middle of its bottom. */
if(!EQ.onWetGlass) EQ.onWetGlass=({cx,tableY,bw=150,bh=176,gw=236,ice=0,beaker={}})=>{ const f=v=>+v.toFixed(1), INK="#3b332e", sw=2.2, P=sw+3, R=gw/2-P, top=P+gw*.045, dip=gw*.13, wy=tableY-top-dip-1;
  const rim=wy+top, B=EQ.beaker({level:"scene",w:bw,h:bh,marks:false,...beaker,fill:0}), I=B.inner||{x0:bw*.06,x1:bw*.94,top:12,bottom:bh-10}, base=B.base||[bw/2,bh-6], half=(I.x1-I.x0)/2+3, curve=x=>rim+dip*(1-(x/R)**2);
  /* the edge of the bottom of the beaker touches the glass where the glass is that wide */
  const by=curve(half)-1-base[1], bx=cx-base[0], wl=rim+dip*.3, wr=R*Math.sqrt(1-.3)-3, ry=wr*.09, C=ice>.5?["#f1f9fe","#8fc3e0"]:["#cbe6f8","#4f93c9"], id="wg"+(EQ.onWetGlass.n=(EQ.onWetGlass.n||0)+1);
  /* the watch glass: thick glass, seen from a little above */
  const L=cx-R, Rr=cx+R, er=gw*.045, th=gw*.034, low=y=>`Q${f(cx)} ${f(y)} `, arc=(r,k,s,x)=>`A${f(r)} ${f(k)} 0 0 ${s} ${f(x)} ${f(rim)}`, bowl=`M${f(L)} ${f(rim)}${low(rim+dip*2)}${f(Rr)} ${f(rim)}`;
  const wg={back:`<path d="${bowl}${arc(R,er,0,L)}Z" fill="#eaf4f9"/><path d="M${f(L)} ${f(rim)}${arc(R,er,1,Rr)}" fill="none" stroke="${INK}" stroke-width="${sw}"/>`,
    front:`<path d="${bowl}L${f(Rr-th*1.3)} ${f(rim+th*.35)}${low(rim+dip*2-th*2.1)}${f(L+th*1.3)} ${f(rim+th*.35)}Z" fill="#cfe3ec" fill-opacity=".85"/><path d="M${f(Rr-th*1.3)} ${f(rim+th*.35)}${low(rim+dip*2-th*2.1)}${f(L+th*1.3)} ${f(rim+th*.35)}" fill="none" stroke="#7fa3b5" stroke-width="1.1"/><path d="${bowl}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round"/><path d="M${f(L)} ${f(rim)}${arc(R,er,0,Rr)}" fill="none" stroke="${INK}" stroke-width="1.3"/>`};
  const pool=`<ellipse cx="${f(cx)}" cy="${f(wl)}" rx="${f(wr)}" ry="${f(ry)}" fill="${C[0]}" stroke="${C[1]}" stroke-width="1.6"/>`;
  const shadow=`<ellipse cx="${f(cx)}" cy="${f(tableY)}" rx="${f(gw*.2)}" ry="4" fill="#1b2328" opacity=".2"/>`, under=wg.back+pool;
  /* the water in front of the beaker, then the front of the watch glass */
  const front=`M${f(cx-wr)} ${f(wl)}A${f(wr)} ${f(ry)} 0 0 0 ${f(cx+wr)} ${f(wl)}Q${f(cx)} ${f(rim+dip*2-3)} ${f(cx-wr)} ${f(wl)}Z`;
  const cracks=ice>.5?[[-.62,.5],[-.3,.62],[.12,.66],[.48,.56]].map(([a,b])=>`M${f(cx+wr*a)} ${f(wl+ry*b+1)}l9 3l7 -2`).join(""):"";
  const over=`<path d="${front}" fill="${C[0]}" fill-opacity=".72"/><path d="M${f(cx-wr)} ${f(wl)}A${f(wr)} ${f(ry)} 0 0 0 ${f(cx+wr)} ${f(wl)}" fill="none" stroke="${C[1]}" stroke-width="1.6"/>`+(cracks?`<path d="${cracks}" fill="none" stroke="#5aa9d6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`:"")+wg.front;
  return {shadow,under,over,beaker:[f(bx),f(by)],floor:[f(cx),f(by+I.bottom-3)],inner:{x0:f(bx+I.x0),x1:f(bx+I.x1),top:f(by+I.top),bottom:f(by+I.bottom)},glass:[f(cx-gw/2),f(wy),gw]}; };

/* ---------- Barium Hydroxide and Ammonium Chloride ---------- */
Y.Mix=host=>{ const W=760, H=402, BY=362, CX=392, SX=112, HX=595, L0=host.clientWidth<480?23:16, BW=150, BH=176, GW=236, T0=22, T1=-20, WHITE="#f1f3f5";
  host.innerHTML=`<div class="lab-b"><div data-r="task"></div><div data-r="pre"></div><div class="why-st" data-r="st"></div><p class="vac-pm" data-r="m" aria-live="polite"></p><table class="cmp why-tb"><thead><tr><th>Measurement</th><th>Result</th></tr></thead><tbody><tr><td>Temperature before mixing</td><td data-r="t0"></td></tr><tr><td>Lowest temperature</td><td data-r="t1"></td></tr><tr><td>Water under the beaker</td><td data-r="w"></td></tr></tbody></table><div data-r="q"></div></div>`;
  const $=k=>host.querySelector(`[data-r="${k}"]`), task=A.TASK($("task")), S={step:0,pour:0,stir:0,px:0,lift:0,dish:[0,0],from:[0,0],bk:[0,0],arm:""}; let drag=null, say0="";
  const say=(m,c="")=>{ if(m===say0) return; say0=m; $("m").className="vac-pm "+c; $("m").innerHTML=m; };
  const temp=()=>Math.round(mix(T0,T1,1-(1-cl(S.stir))**2));
  const draw=()=>{ const s=cl(S.stir), Tn=temp(), ice=cl((s-.55)/.3), up=-S.lift, J=EQ.onWetGlass({cx:CX,tableY:BY+7,bw:BW,bh:BH,gw:GW,ice}), [bx,by]=J.beaker, fy=J.floor[1], n=J.inner, placed=S.step>1, off=[SX-CX+S.bk[0],BY+12-BH-by+S.bk[1]], pick=k=>S.arm===k; let g=`<rect x="2" y="2" width="${W-4}" height="${H-4}" rx="14" fill="#fff" stroke="#cfdde1" stroke-width="1.5"/><rect x="3" y="${BY}" width="${W-6}" height="35" fill="#e9dcc6"/><path d="M3 ${BY}H${W-3}" stroke="#8a6f4d" stroke-width="2"/>`;
    /* the watch glass, the beaker and what is in it, from back to front. They lift together once the water is frozen */
    const o={level:"scene",w:BW,h:BH,marks:false,fill:0}, liq=.24*s, ph=mix(26,38,S.pour)*(1-.45*s), pw=mix(92,108,S.pour), pr=EQ.digitalThermometer({level:"scene",value:String(Tn).replace("-","−"),h:254}), px=CX+S.px;
    const x0=n.x0, x1=n.x1, ly=n.bottom-liq*(n.bottom-n.top), slush=`<path d="M${f1(x0)} ${f1(ly)}H${f1(x1)}V${f1(n.bottom-12)}q0 12 -12 12H${f1(x0+12)}q-12 0 -12 -12Z" fill="#dbe7ef" fill-opacity=".75"/><path d="M${f1(x0)} ${f1(ly)}H${f1(x1)}" stroke="#9db4c1" stroke-width="2"/>`;
    const inside=at(EQ.beaker({...o,part:"back"}),bx,by)+`<g data-g="probe" tabindex="${S.step===3?0:-1}" role="button" aria-label="Thermometer, ${Tn} °C. Drag it from side to side to stir, or press the arrow keys.">${at(pr,px-pr.w/2,fy+4-pr.h)}</g>`+`<g pointer-events="none">${EQ.pile({w:pw,h:ph,c:WHITE,flat:true}).at(CX,fy)}${liq>.02?slush:""}</g>`+at(EQ.beaker({...o,part:"front"}),bx,by);
    if(placed) g+=J.shadow+`<g data-g="beaker" ${S.step===4?`tabindex="0" role="button" aria-label="Beaker. Drag it up, or press the up arrow key."`:""} transform="translate(0 ${f1(up)})">${J.under+inside+J.over}</g>`;
    else g+=J.shadow+`<g data-g="glass">${J.under+J.over}</g>`+(S.bk[1]>-2?`<ellipse cx="${f1(SX+S.bk[0])}" cy="${BY+7}" rx="62" ry="4" fill="${INK}" opacity=".2"/>`:"");
    const mine=placed?"":`<g data-g="beaker" ${S.step===1?`tabindex="0" role="button" aria-label="Beaker of barium hydroxide octahydrate. Drag it onto the wet watch glass, or press Enter."`:""} transform="translate(${f1(off[0])} ${f1(off[1])})">${pick("beaker")?`<rect x="${bx-6}" y="${by-6}" width="${BW+12}" height="${BH+8}" rx="10" fill="#CDEAF3" stroke="#0E5F72" stroke-width="2"/>`:""}${inside}</g>`;
    /* labels */
    const rest=!S.bk[0]&&!S.bk[1], names=(L,x,y,an)=>L.map((s,i)=>t(x,y+i*(L0+5),s,{fs:L0,...(an?{a:an}:{})})).join("");
    if(!placed) g+=t(CX,BY-46,"Wet watch glass",{fs:L0})+(rest?names(["Barium hydroxide","octahydrate"],SX,BY-316):"");
    else if(!S.lift) g+=t(CX-138,BY-44,ice>.5?"Ice":"Water",{fs:L0,a:"end"})+`<path d="M${CX-133} ${BY-46}L${CX-82} ${BY-19}" stroke="${INK}" stroke-width="1.5"/>`+names(["Barium hydroxide","octahydrate",...(S.pour>=1?["and ammonium","chloride"]:[])],bx-14,by+30,"end");
    /* the dish of ammonium chloride */
    /* the solid stays in the dish until the dish tips, and gets smaller as it falls */
    { const p=S.pour, left=1-cl((p-.32)/.44), d=EQ.evapDish({w:130}), d1=EQ.evapDish({w:130,solid:WHITE}), hx=HX, hy=BY+9-d.h, sx=hx+S.from[0], sy=hy+S.from[1]; let x=hx+S.dish[0], y=hy+S.dish[1], a=0;
      if(p>0&&p<1){ const go=ease(cl(p/.25)), back=ease(cl((p-.8)/.2)); x=p<.8?mix(sx,CX+16,go):mix(CX+16,hx,back); y=p<.8?mix(sy,by-96,go):mix(by-96,hy,back); a=-62*Math.max(0,Math.min(1,(p-.25)*8,(.8-p)*8));
        if(p>.32&&p<.8) for(let i=0;i<16;i++){ const q=p*7-i/16, v=q-Math.floor(q), born=(p*7-v)/7; if(born>.32&&born<.74) g+=`<circle cx="${f1(CX+45+Math.sin(i*5)*6)}" cy="${f1(mix(by-14,fy-34,v*v))}" r="2.6" fill="${WHITE}" stroke="${GRAY}" stroke-width=".9"/>`; } }
      g+=`<g data-g="dish" ${S.step===2&&!p?`tabindex="0" role="button" aria-label="Dish of ammonium chloride. Drag it over the beaker, or press Enter."`:""} transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)} ${f1(d.w/2)} ${f1(d.h/2)})">${pick("dish")?`<rect x="-6" y="-6" width="${d.w+12}" height="${d.h+12}" rx="10" fill="#CDEAF3" stroke="#0E5F72" stroke-width="2"/>`:""}<rect width="${d.w}" height="${d.h}" fill="transparent"/>${left>=1?d1.g:d.g+(left>0?`<g opacity="${f1(left*10)/10}">${d1.g}</g>`:"")}</g>`;
      if(!p&&!S.dish[0]&&!S.dish[1]||p>=1) g+=p>=1?t(hx+65,BY-64,"Empty dish",{fs:L0}):L0>16?names(["Ammonium","chloride"],hx+65,BY-84):t(hx+65,BY-64,"Ammonium chloride",{fs:L0}); }
    g+=mine;
    const foc=document.activeElement&&$("st").contains(document.activeElement)?document.activeElement.dataset.g:null;
    $("st").innerHTML=T.svg(W,H,g,`A beaker on a wet watch glass. The thermometer reads ${Tn} degrees Celsius.`); $("st").dataset.step=S.step; if(foc){ const e=$("st").querySelector(`[data-g="${foc}"][tabindex="0"]`); if(e) e.focus({preventScroll:true}); } };
  const go=n=>{ S.step=n; S.arm=""; draw(); const st=$("st");
    if(n===1){ $("t0").textContent=T0+" °C"; task.set({tag:"Step 1 of 4",do:"Place the <b>beaker</b> on the wet watch glass.",look:"Drag the beaker onto the watch glass and let go.",at:[st]}); say("The beaker and the watch glass are separate. Drag the beaker onto the watch glass."); }
    if(n===2){ $("w").textContent="Liquid"; task.set({tag:"Step 2 of 4",do:"Pour the <b>ammonium chloride</b> into the beaker.",look:"Drag the dish over the beaker and let go.",at:[st]}); say("The beaker rests on the water, and nothing holds it to the watch glass. Both solids are at 22 °C."); }
    if(n===3){ task.set({tag:"Step 3 of 4",do:"<b>Stir</b> the two solids with the thermometer.",look:"Drag the thermometer from side to side and watch its reading.",at:[st]}); say("Drag the thermometer from side to side."); }
    if(n===4){ $("t1").textContent="−20 °C"; $("w").textContent="Frozen"; task.set({tag:"Step 4 of 4",do:"<b>Lift the beaker</b> to test the water under it.",look:"Drag the beaker up.",at:[st]}); say("The mixture is now a cold, wet slush at −20 °C. Lift the beaker."); }
    if(n===5){ say("The watch glass comes up with the beaker because the water between them froze.","good"); task.set({tag:"Last step",do:"Use your table to answer the <b>questions</b>.",at:[$("q")]});
      const P={warm:"warmer",cold:"colder",same:"the same temperature"}[S.pred], hit=S.pred==="cold"; $("q").innerHTML=`<p class="why-eq"><span>Ba(OH)<sub>2</sub>·8H<sub>2</sub>O(s) + 2NH<sub>4</sub>Cl(s)</span> <span>→ BaCl<sub>2</sub>·2H<sub>2</sub>O(s) + 2NH<sub>3</sub>(g) + 8H<sub>2</sub>O(l)</span></p><p>You predicted that the mixture would become ${S.pred==="same"?"neither warmer nor colder":P}. Your measurements ${hit?"support":"do not support"} this prediction.</p>`; D.ask($("q"),[
        {q:"What do your two temperatures show about the reaction?",c:["It released energy, because the temperature fell from 22 °C to −20 °C.","It absorbed energy, because the temperature fell from 22 °C to −20 °C.","It did not absorb or release energy, because nobody heated the beaker."],a:1,y:"The reaction is endothermic. It absorbed energy from the solids, the beaker and the water under the beaker.",h:["The water lost energy when it froze. Where did that energy go?","","Look at how much the temperature changed. What happened to the energy of the water under the beaker?"]},
        {q:"Did anyone have to supply energy to keep the reaction going?",c:["Yes, the beaker was heated.","Yes, an electric current was used.","No, it continued on its own after the solids were mixed."],a:2,y:"Mixing only brings the particles together. The reaction then happens on its own.",h:["Look back at the steps. Was there a burner or a hot plate?","Look back at the steps. Was anything connected to a battery?",""]},
        {q:"Berthelot claimed that changes happen in the direction that releases the most heat. Does this reaction support his claim?",c:["Yes, because the reaction happened on its own.","No, because it happened on its own and absorbed energy.","No, because the reaction did not happen."],a:1,y:"One reaction that breaks the rule is enough to show that releasing energy cannot be the only driving force.",h:["It did happen on its own. Did it release or absorb energy?","","Look at your table. What evidence shows that a reaction took place?"]}],()=>task.set({tag:"Done",do:"Go on to the notes below."})); } };
  /* predict first */
  $("pre").innerHTML=`<p class="g-ask">Barium hydroxide octahydrate and ammonium chloride are both white solids. They react when they are mixed. What do you predict will happen to the temperature?</p><div class="kcat-ch">${[["warm","It will go up."],["cold","It will go down."],["same","It will stay the same."]].map(([k,s])=>`<button type="button" data-p="${k}" aria-pressed="false">${s}</button>`).join("")}</div>`;
  $("pre").querySelectorAll("button").forEach(b=>b.onclick=()=>{ if(S.step>4) return; S.pred=b.dataset.p; $("pre").querySelectorAll("button").forEach(x=>{ x.setAttribute("aria-pressed",String(x===b)); x.classList.toggle("why-pick",x===b); }); if(S.step===0) go(1); });
  task.set({tag:"First",do:"Make a <b>prediction</b>.",look:"It does not need to be right.",at:[$("pre")]}); say("Choose a prediction to start.");
  /* moving things */
  const pos=e=>{ const r=$("st").querySelector("svg").getBoundingClientRect(), k=W/r.width; return [(e.clientX-r.left)*k,(e.clientY-r.top)*k]; };
  const pour=()=>{ S.arm=""; S.from=S.dish; S.dish=[0,0]; S.pour=.001; say("The ammonium chloride falls into the beaker."); }, place=()=>{ S.bk=[0,0]; go(2); };
  const stir=d=>{ if(S.step!==3) return; S.stir=cl(S.stir+d); if(S.stir>=1){ drag=null; S.px=0; go(4); } else say(S.stir<.35?"The temperature is falling. Keep stirring.":S.stir<.7?"The solids are turning into a wet slush. Keep stirring.":"The water under the beaker is freezing. Keep stirring."); };
  const st=$("st"), need={1:"beaker",2:"dish",3:"probe",4:"beaker"}, early={0:"Make a prediction first.",1:"Place the beaker on the watch glass first.",2:"Add the ammonium chloride first.",3:"Stir until the temperature stops falling."};
  const over=([x,y])=>Math.abs(x-CX)<130&&y<BY+20;
  st.addEventListener("pointerdown",e=>{ if(e.button) return; const z=e.target.closest("[data-g]"), p=pos(e), k=z&&z.dataset.g;
    if(S.step===0) return z?say(early[0],"ask"):0;
    if(S.arm&&over(p)){ e.preventDefault(); S.step===1?place():pour(); return draw(); }
    if(!z||S.step>4||S.pour>0&&S.pour<1) return;
    const use=k==="probe"&&S.step!==3?"beaker":k;
    if(use!==need[S.step]){ if(!(k==="dish"&&S.step>2)) say(early[S.step],"ask"); return; }
    e.preventDefault(); drag={k:use,p,l:p,far:0,id:e.pointerId}; try{ st.setPointerCapture(e.pointerId); }catch(_){}; st.classList.add("on"); });
  st.addEventListener("pointermove",e=>{ if(!drag||e.pointerId!==drag.id) return; const p=pos(e), dx=p[0]-drag.p[0], dy=p[1]-drag.p[1]; drag.far=Math.max(drag.far,Math.hypot(dx,dy));
    if(drag.k==="dish"){ if(drag.far>5) S.dish=[Math.max(-560,Math.min(25,dx)),Math.max(-280,Math.min(0,dy))]; }
    else if(drag.k==="probe"){ const x=Math.max(-36,Math.min(36,S.px+p[0]-drag.l[0])), d=Math.abs(x-S.px); drag.l=p; S.px=x; stir(d/620); if(!drag) return; }
    else if(S.step===1){ if(drag.far>5) S.bk=[Math.max(-20,Math.min(540,dx)),Math.max(-80,Math.min(0,dy))]; }
    else S.lift=Math.max(0,Math.min(70,-dy));
    draw(); });
  const up=e=>{ if(!drag||e.pointerId!==drag.id) return; const d=drag; drag=null; st.classList.remove("on");
    if(d.k==="dish"){ if(d.far<=5){ S.arm=S.arm?"":"dish"; S.dish=[0,0]; say(S.arm?"Now click the beaker.":"Drag the dish over the beaker."); } else if(Math.abs(HX+65+S.dish[0]-CX)<130) pour(); else { S.dish=[0,0]; say("Let go of the dish when it is over the beaker.","ask"); } }
    else if(d.k==="probe"){ if(d.far<=5){ S.px=S.px>0?-24:24; stir(.13); } }
    else if(S.step===1){ if(d.far<=5){ S.arm=S.arm?"":"beaker"; S.bk=[0,0]; say(S.arm?"Now click the watch glass.":"Drag the beaker onto the watch glass."); } else if(Math.abs(SX+S.bk[0]-CX)<150) place(); else { S.bk=[0,0]; say("Let go of the beaker when it is over the watch glass.","ask"); } }
    else if(S.lift>=40||d.far<=5) go(5); else { S.lift=0; say("Lift the beaker a little higher.","ask"); }
    draw(); };
  st.addEventListener("pointerup",up); st.addEventListener("pointercancel",up);
  st.addEventListener("keydown",e=>{ const k=e.target.dataset&&e.target.dataset.g, hit=e.key==="Enter"||e.key===" "; if(!k||k!==need[S.step]||S.pour>0&&S.pour<1) return;
    if(S.step===1&&hit){ e.preventDefault(); place(); draw(); } else if(S.step===2&&hit){ e.preventDefault(); pour(); }
    else if(S.step===3&&/^Arrow(Left|Right)$/.test(e.key)){ e.preventDefault(); S.px=e.key==="ArrowLeft"?-24:24; stir(.08); draw(); }
    else if(S.step===4&&(e.key==="ArrowUp"||hit)){ e.preventDefault(); go(5); draw(); } });
  T.loop(host,dt=>{ if(S.pour>0&&S.pour<1){ S.pour=Math.min(1,S.pour+dt/3); if(S.pour>=1) go(3); else draw(); } else if(S.step===5&&S.lift<60){ S.lift=Math.min(60,S.lift+dt*90); draw(); } });
  draw(); };

/* ---------- Random Motion of Particles ---------- */
/* Part 1: which of 12 directions take a particle farther from its group. Part 2: 19 particles that start together, each moving in a random direction */
Y.Random=host=>{ const W=600, H=320, C=[230,160], R0=120, SP=85, P=[C[0]+R0,C[1]], N1=12, dirs=[...Array(N1)].map((_,i)=>(15+30*i)*Math.PI/180), end=a=>[P[0]+SP*Math.cos(a),P[1]+SP*Math.sin(a)], away=a=>{ const e=end(a); return Math.hypot(e[0]-C[0],e[1]-C[1])>R0; }, want=dirs.filter(away).length, F=host.clientWidth<480?24:16, got=new Set();
  host.innerHTML=`<div class="lab-b"><p class="how">A particle moves in a random direction, so each arrow is equally likely. Click every arrow that takes the particle <b>farther</b> from the group. These arrows end outside the dashed circle.</p><div class="why-st" data-r="a"></div><p class="vac-pm" data-r="m" aria-live="polite"></p><div data-r="two"></div></div>`;
  const $=k=>host.querySelector(`[data-r="${k}"]`), say=(m,c="")=>{ $("m").className="vac-pm "+c; $("m").innerHTML=m; };
  const drawA=bad=>{ let g=`<circle cx="${C[0]}" cy="${C[1]}" r="${R0}" fill="none" stroke="${GRAY}" stroke-width="1.5" stroke-dasharray="6 6"/>`+[[-14,-9],[14,-9],[0,15]].map(p=>ball(C[0]+p[0],C[1]+p[1],13)).join("")+t(C[0],C[1]+58,"Group",{fs:F})+ball(P[0],P[1],13,"#F28C28");
    dirs.forEach((a,i)=>{ const e=end(a), s=[P[0]+20*Math.cos(a),P[1]+20*Math.sin(a)], on=got.has(i), c=on?"#00843C":i===bad?"#C40000":INK; g+=`<g data-i="${i}" tabindex="0" role="button" aria-pressed="${on}" aria-label="Direction ${i+1} of 12"><path d="M${f1(s[0])} ${f1(s[1])}L${f1(e[0])} ${f1(e[1])}" stroke="transparent" stroke-width="26" stroke-linecap="round"/>${T.arrow(+f1(s[0]),+f1(s[1]),+f1(e[0]),+f1(e[1]),c,on?4:2.5,12)}</g>`; });
    const f=document.activeElement, k=f&&$("a").contains(f)?f.dataset.i:null; $("a").innerHTML=T.svg(W,H,g,"A particle at the edge of a group, with 12 arrows for the directions in which it can move"); if(k!=null) $("a").querySelector(`[data-i="${k}"]`).focus({preventScroll:true}); };
  const tap=i=>{ if(got.has(i)||got.size===want) return; if(!away(dirs[i])){ drawA(i); return say("This arrow ends inside the dashed circle, so it takes the particle closer to the group.","ask"); }
    got.add(i); drawA(); if(got.size<want) return say(`${got.size} found. Keep looking.`); say(`${want} of the 12 directions take the particle farther from the group, and only ${N1-want} take it closer. The particle is more likely to move away.`,"good"); two(); };
  $("a").addEventListener("click",e=>{ const z=e.target.closest("[data-i]"); if(z) tap(+z.dataset.i); });
  $("a").addEventListener("keydown",e=>{ const z=e.target.closest("[data-i]"); if(z&&(e.key==="Enter"||e.key===" ")){ e.preventDefault(); tap(+z.dataset.i); } });
  /* part 2 */
  const two=()=>{ const w=600, h=320, r=10, st=24, M=[w/2,h/2], Q=[[0,0]]; for(let i=0;i<6;i++) Q.push([22*Math.cos(i*Math.PI/3),22*Math.sin(i*Math.PI/3)]); for(let i=0;i<12;i++){ const k=i%2?38.1:44; Q.push([k*Math.cos(i*Math.PI/6),k*Math.sin(i*Math.PI/6)]); }
    const p=Q.map(([x,y])=>({x:M[0]+x,y:M[1]+y,a:M[0]+x,b:M[1]+y})); let n=0, left=0, u=1, asked=false; const mean=()=>p.reduce((s,q)=>s+Math.hypot(q.x-M[0],q.y-M[1]),0)/p.length/(2*r), first=mean();
    $("two").innerHTML=`<p class="g-ask why-q" style="margin-top:18px">These 19 particles start close together. In each move, every particle goes in a random direction.</p><div class="why-bt"><button class="btn" type="button" data-n="1">Move once</button><button class="btn" type="button" data-n="20">Move 20 times</button></div><div class="why-st" data-r="b"></div><table class="cmp why-tb"><thead><tr><th>Moves</th><th>Average distance from the center (particle widths)</th></tr></thead><tbody><tr><td>0</td><td>${f1(first)}</td></tr><tr><td data-r="n">–</td><td data-r="d">–</td></tr></tbody></table><div data-r="q"></div>`;
    const drawB=()=>{ const e=ease(u); $("b").innerHTML=T.svg(w,h,`<rect x="3" y="3" width="${w-6}" height="${h-6}" rx="10" fill="#f5fafb" stroke="${INK}" stroke-width="2.5"/><path d="M${M[0]-6} ${M[1]}h12M${M[0]} ${M[1]-6}v12" stroke="${GRAY}" stroke-width="1.5"/>`+p.map(q=>ball(mix(q.a,q.x,e),mix(q.b,q.y,e),r)).join(""),"19 particles in a box"); };
    /* a particle that would land on another one or outside the box is turned to a new random direction */
    const step=()=>{ p.forEach(q=>{ q.a=q.x; q.b=q.y; }); A.shuffle(p.slice()).forEach(q=>{ for(let k=0;k<20;k++){ const a=Math.random()*2*Math.PI, x=q.x+st*Math.cos(a), y=q.y+st*Math.sin(a); if(x<r+6||x>w-r-6||y<r+6||y>h-r-6||p.some(o=>o!==q&&Math.hypot(o.x-x,o.y-y)<2*r+1)) continue; q.x=x; q.y=y; break; } }); n++; left--; u=0; $("n").textContent=n; $("d").textContent=f1(mean()); };
    $("two").querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{ left=Math.min(40,left+ +b.dataset.n); });
    T.loop($("b"),dt=>{ if(u<1){ u=Math.min(1,u+dt*7); drawB(); } else if(left>0) step(); else if(n>=20&&!asked){ asked=true; D.ask($("q"),[
      {q:"Why did the particles spread out?",c:["The particles repelled one another.","Each particle moved randomly, and most directions led away from the group.","The particles were attracted to the empty space."],a:1,y:"No force pushed the particles apart. When particles start close together, random motion is more likely to move them apart.",h:["Each particle went in a random direction. Was anything pushing it?","","Each particle went in a random direction. Was anything pulling it?"]},
      {q:"What would have to happen for all 19 particles to return to the center?",c:["Every particle would have to move toward the center at about the same time.","The particles would have to stop moving.","The particles would have to move faster."],a:0,y:"This is possible, but it is extremely unlikely because each particle moves randomly.",h:["","A particle that stops stays where it is. How would it reach the center?","A faster particle still moves in a random direction. Which direction would it need?"]}]); } });
    drawB(); };
  drawA(); say("Click an arrow to start."); };

/* ---------- Arrangements of Three Particles ---------- */
Y.Count=host=>{ const C=[["A","#2E75D6"],["B","#C40000"],["C","#00843C"]], SP=[[92,72],[196,122],[88,184]], W=580, H=260, F=host.clientWidth<480?24:16, found=[], pos=[0,0,0], shown=[0,0,0]; let open=true;
  host.innerHTML=`<div class="lab-b"><p class="how">Three gas particles, A, B and C, move through two joined boxes. Click a particle to move it to the other side. Find all <b>8</b> arrangements.</p><div class="why-st" data-r="st"></div><p class="vac-pm" data-r="m" aria-live="polite"></p><div class="why-g" data-r="g"></div><div data-r="q"></div></div>`;
  const $=k=>host.querySelector(`[data-r="${k}"]`), key=p=>p.join(""), HEAD=["3 left, 0 right","2 left, 1 right","1 left, 2 right","0 left, 3 right"];
  const mini=p=>{ let g=twin(2,2,108,48,1.8); p.forEach((v,i)=>g+=ball(16+(i%2)*20+v*54,[14,26,38][i],8.5,C[i][1],C[i][0])); return T.svg(112,52,g,C.map((c,i)=>`${c[0]} ${p[i]?"right":"left"}`).join(", "),{bg:false}); };
  const xy=(u,i)=>{ const [x,y]=SP[i], e=ease(u), h=Math.sin(e*Math.PI); return [x+e*280,mix(y,121,h*(i===1?0:.9))]; };
  /* while a particle moves, only its place changes, so a quick second click is never lost */
  const place=()=>shown.forEach((u,i)=>{ const p=xy(u,i); $("st").querySelector(`[data-i="${i}"]`).setAttribute("transform",`translate(${f1(p[0])} ${f1(p[1])})`); });
  const draw=()=>{ let g=twin(10,14,560,214,3)+t(150,251,"Left",{fs:F})+t(430,251,"Right",{fs:F}); shown.forEach((u,i)=>{ const p=xy(u,i); g+=`<g data-i="${i}" tabindex="0" role="button" aria-label="Particle ${C[i][0]}, on the ${pos[i]?"right":"left"}. Press Enter to move it." transform="translate(${f1(p[0])} ${f1(p[1])})">${ball(0,0,25,C[i][1],C[i][0])}</g>`; });
    const a=document.activeElement, k=a&&$("st").contains(a)?a.dataset.i:null; $("st").innerHTML=T.svg(W,H,g,"Two joined boxes with particles A, B and C"); if(k!=null) $("st").querySelector(`[data-i="${k}"]`).focus({preventScroll:true}); };
  const table=()=>{ $("g").innerHTML=HEAD.map((s,n)=>{ const L=found.filter(p=>p[0]+p[1]+p[2]===n); return `<div><b>${s}</b><div class="why-ar">${L.map(mini).join("")}</div>${open?"":`<span>${L.length} of 8</span>`}</div>`; }).join(""); };
  const rec=()=>{ const old=found.some(p=>key(p)===key(pos)); if(!old) found.push(pos.slice()); table(); const n=found.length, m=$("m");
    if(n===8&&open){ open=false; table(); m.className="vac-pm good"; m.textContent="You found all 8 arrangements."; D.ask($("q"),[
        {q:"In how many of the 8 arrangements are all three particles on the left?",c:["1","3","4"],a:0,y:"Only 1 of the 8 arrangements has every particle on the left.",h:["","That is the number with two on the left and one on the right. Look at the first column.","Count only the arrangements in the first column."]},
        {q:"The particles move at random, so each arrangement is equally likely. What will you most likely see at any moment?",c:["All three particles on the left","All three particles on the right","Particles on both sides"],a:2,y:"In 6 of the 8 arrangements, there are particles on both sides.",h:["Only 1 of the 8 arrangements looks like this.","Only 1 of the 8 arrangements looks like this.",""]},
        {q:"Suppose a fourth particle, D, is added. How many arrangements are there now?",c:["9","12","16"],a:2,y:"D can be on the left or the right in each of the 8 arrangements, and 8 × 2 = 16. Every new particle doubles the number of arrangements.",h:["D can be on the left or the right in each of the 8 arrangements.","D can be on the left or the right in each of the 8 arrangements.",""]}]); return; }
    if(!open) return; m.className="vac-pm"; m.textContent=n===1?"This is the first arrangement. Click a particle to make another one.":old?`You already have this one. ${n} of 8 found.`:`New arrangement. ${n} of 8 found.`; };
  const move=i=>{ pos[i]=1-pos[i]; $("st").querySelector(`[data-i="${i}"]`).setAttribute("aria-label",`Particle ${C[i][0]}, on the ${pos[i]?"right":"left"}. Press Enter to move it.`); rec(); };
  $("st").addEventListener("click",e=>{ const z=e.target.closest("[data-i]"); if(z) move(+z.dataset.i); });
  $("st").addEventListener("keydown",e=>{ const z=e.target.closest("[data-i]"); if(z&&(e.key==="Enter"||e.key===" ")){ e.preventDefault(); move(+z.dataset.i); } });
  T.loop(host,dt=>{ let ch=false; shown.forEach((u,i)=>{ if(u!==pos[i]){ ch=true; shown[i]=pos[i]>u?Math.min(1,u+dt*2.2):Math.max(0,u-dt*2.2); } }); if(ch) place(); });
  draw(); rec(); };

/* ---------- Identify the Driving Force ---------- */
const eq=(s,h,x)=>`<b>${s}</b><br><span class="why-f">${h}</span><br>${x}`;
Y.Forces=host=>A.U3.TapSort(host,{how:"Each change happens on its own. Decide which driving force favors it.",prompt:"What favors this change?",choices:[["E","Lower energy only"],["S","Spreading out only"],["B","Both"]],items:[
  [eq("Hydrogen peroxide breaks down","2H<sub>2</sub>O<sub>2</sub>(l) → 2H<sub>2</sub>O(l) + O<sub>2</sub>(g)","Energy is released."),"B","Energy is released, and a liquid produces a gas.","Check both parts. Is energy released? Is a gas produced?"],
  [eq("Hot potassium chlorate breaks down","2KClO<sub>3</sub>(s) → 2KCl(s) + 3O<sub>2</sub>(g)","Energy is released."),"B","Energy is released, and a solid produces a gas.","Check both parts. Is energy released? Is a gas produced?"],
  [eq("Water vapor forms drops on a cold glass","H<sub>2</sub>O(g) → H<sub>2</sub>O(l)","Energy is released."),"E","Energy is released, but the particles are less spread out in a liquid than in a gas.","Compare the states. Are the particles more or less spread out in a liquid than in a gas?"],
  [eq("Two gases form a white solid","NH<sub>3</sub>(g) + HCl(g) → NH<sub>4</sub>Cl(s)","Energy is released."),"E","Energy is released, but two gases become a solid, so the particles are less spread out.","Compare the states. Are the particles more or less spread out in a solid than in a gas?"],
  [eq("Rubbing alcohol evaporates from your skin","C<sub>3</sub>H<sub>7</sub>OH(l) → C<sub>3</sub>H<sub>7</sub>OH(g)","Energy is absorbed."),"S","The particles spread out as a gas. Energy is absorbed, so energy works against this change.","Energy is absorbed here. Does that move the alcohol toward lower or higher energy?"],
  [eq("Oxygen and nitrogen mix","O<sub>2</sub>(g) and N<sub>2</sub>(g) → a mixture of both","Almost no energy is absorbed or released."),"S","The energy hardly changes. The particles move randomly, so they are very unlikely to stay separated.","The energy hardly changes. What happens to the particles of each gas?"]]});
})();
