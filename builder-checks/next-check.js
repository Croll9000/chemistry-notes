/* Checks Next and the Enter key (builder-next.js) in every builder, on a computer and on a phone: node builder-checks/next-check.js [http://localhost:8124]
   Each builder gets three questions whose right answers are already on the board. The test then presses Check, Next and Enter the way a student does. */
const {chromium}=require("playwright"), SITE=process.argv[2]||"http://localhost:8124"; let bad=0, n=0;
/* page, and a function that runs there. It saves the right answers, and opens the questions in h */
const B={
  lewis:["b-lewis.html",h=>{ const Q=["H2O","NH3","CH4"].map(f=>({ask:f,want:f})); return AS.DOT.quiz(h,T.Q=window.WAS.DOT.slice(0,3),{key:T.seed(i=>[i,T.Q[i].model?T.Q[i].model():AS.DOT.build(T.Q[i].want,null,T.Q[i].delta)])}); }],
  particle:["particle-builder.html",h=>{ T.Q=AS.PBOX.Q.slice(0,3); return AS.PBOX.quiz(h,T.Q,{key:T.seed(i=>[i,AS.PBOX.build(T.Q[i])])}); }],
  pe:["k-pe.html",h=>{ T.Q=window.WAS.PE.slice(0,3); return AS.PE.quiz(h,T.Q,{key:T.seed(i=>[i,AS.PE.build(T.Q[i])])}); }],
  label:["label-builder.html",h=>{ T.Q=Object.values(AS.LABEL.Q).slice(0,3); return AS.LABEL.quiz(h,T.Q,{key:T.seed(i=>[T.Q[i].id||String(i),{p:AS.LABEL.answer(T.Q[i]).p}])}); }],
  sort:["sort-builder.html",h=>{ T.Q=AS.SORT.Q.slice(0,3); const q=AS.SORT.quiz(h,T.Q,{key:"none"}); T.put=i=>{ q.pad.set?q.pad.set(AS.SHELL.build(T.Q[i],1)):0; }; return q; }],
  equation:["answer-builders.html",h=>{ T.Q=Object.values(AS.BUILD.Q).find(L=>L.length>2).slice(0,3); return AS.BUILD.quiz(h,T.Q,{level:3,key:T.seed(i=>["3-"+i,AS.BUILD.build(T.Q[i],3)])}); }],
  graph:["graph-builder.html",h=>{ const E=AS.GRAPH.EXAMPLES; T.Q=[E.boil,E.boyle,E.vapor]; T.fake(); return AS.GRAPH.quiz(h,T.Q,{key:"none",free:true}); }],
  curve:["graph-builder.html",h=>{ const C=AS.GRAPH.CURVES; T.Q=[C.water,C.naphthalene,C.energy]; return AS.GRAPH.quiz(h,T.Q,{key:T.seed(i=>[i,AS.GRAPH.curveAnswer(T.Q[i])])}); }],
  calculation:["calc-builder.html",h=>{ T.Q=AS.CALCPAD.Q.slice(0,3); return AS.CALCPAD.quiz(h,T.Q,{level:3,key:T.seed(i=>["3-"+i,AS.CALCPAD.build(T.Q[i])],{lv:3})}); }],
  organic:["oc-naming.html",h=>{ const S=["CCC","CCCC","CCCCC"]; T.Q=S; const A=AS.ORG.Builder(h,{mode:"target",targets:S.map(s=>({smi:s})),more:()=>S.map(s=>({smi:s})),quiz:"none",style:"struct",showName:false}); T.put=i=>A.load(S[i]); return A; }]
};  /* name-check.js covers the naming builder */
const setup=()=>{ localStorage.clear(); window.WAS={};
  /* keeps the questions that the lesson gives to its builder */
  window.T={put:null,seed(f,x){ const d={}; T.Q.forEach((q,i)=>{ const [k,v]=f(i); d[k]=v; }); localStorage.setItem("seeded",JSON.stringify(Object.assign({d},x))); return "seeded"; },
    fake(){ const g=AS.GRAPH.grade; AS.GRAPH.grade=(...a)=>{ const r=g(...a); if(!T.wrong){ r.rows.forEach(x=>x.ok=true); r.score=r.of; } return r; }; }};
  let A=window.AS; const tap=()=>["DOT","PE"].forEach(k=>{ let v=A[k]; const wrap=o=>{ if(!o||o.__t) return o; let q=o.quiz; Object.defineProperty(o,"quiz",{configurable:true,get:()=>q&&function(h,Q,p){ WAS[k]=WAS[k]||Q; return q(h,Q,p); },set:x=>q=x}); Object.defineProperty(o,"__t",{value:1}); return o; }; v=wrap(v); Object.defineProperty(A,k,{configurable:true,get:()=>v,set:x=>v=wrap(x)}); });
  if(A) tap(); else Object.defineProperty(window,"AS",{configurable:true,get:()=>A,set:x=>{ const first=!A; A=x; if(first&&A) tap(); }}); };
async function run(b,name,phone){ const [page,mount]=B[name], w=name+(phone?" phone":""), c=await b.newContext(phone?{viewport:{width:375,height:720},hasTouch:true,isMobile:true}:{viewport:{width:1100,height:900}}), p=await c.newPage(), E=[]; p.setDefaultTimeout(5000); p.on("pageerror",e=>E.push(e.message)); const ok=(t,m)=>{ n++; if(!t){ bad++; console.log(w+":",m); } };
  await p.addInitScript(setup); await p.goto(SITE+"/"+page); await p.waitForTimeout(300);
  await p.evaluate(f=>{ const m=document.querySelector("main")||document.body; m.innerHTML='<section class="lab" id="T" style="margin:20px auto;box-sizing:border-box;width:100%;max-width:1000px"><div class="lab-b" id="H"></div></section><div style="height:900px"></div>'; window.H=document.getElementById("H"); window.Z=(0,eval)("("+f+")")(H); },mount.toString());
  const at=()=>p.evaluate(()=>{ const n=[...H.querySelectorAll("nav")].find(n=>/-nav/.test(n.className)), b=n.querySelector("[aria-current=true]"); return b?b.dataset.i:""; });
  const btn=()=>p.evaluate(()=>{ const b=[...H.querySelectorAll("button")].find(b=>/-check/.test(b.className)&&!b.closest("[data-pane][hidden]")), r=b.getBoundingClientRect(); return {t:b.textContent,r:r.right,y:r.top+scrollY,cx:r.left+r.width/2,h:r.height,out:r.bottom<8||r.top>innerHeight-8}; });
  const press=async()=>{ const h=await p.evaluateHandle(()=>[...H.querySelectorAll("button")].find(b=>/-check/.test(b.className)&&!b.closest("[data-pane][hidden]"))); if(phone) await h.tap(); else await h.click(); await p.waitForTimeout(60); };
  const put=i=>p.evaluate(i=>T.put&&T.put(i),i), say=()=>p.evaluate(()=>{ const b=[...H.querySelectorAll("*")].filter(e=>/-bar(\s|$)/.test(e.getAttribute("class")||"")&&e.getClientRects().length); return b.map(e=>e.className+"|"+e.innerText).join(" ").slice(0,200); });
  const wait=()=>p.waitForTimeout(470);
  try{
    await p.waitForTimeout(600); ok(await at()==="0","opens on question 1"); const b0=await btn(); ok(b0.t==="Check","starts with Check: "+b0.t);
    await put(0); await press(); let b=await btn(); ok(b.t==="Next","Next after a right answer: "+b.t+" / "+await say()); ok(Math.abs(b.y-b0.y)<2&&(Math.abs(b.r-b0.r)<2||Math.abs(b.cx-b0.cx)<2)&&Math.abs(b.h-b0.h)<1,"same place "+JSON.stringify([b0,b]));
    if(process.env.SHOTS) await p.screenshot({path:`${process.env.SHOTS}/${w.replace(" ","-")}.png`});
    ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"wider than the screen");
    if(b.out) ok(await p.locator(".bx-low").count()===1,"a second button, because the first is off the screen");
    await p.evaluate(()=>document.activeElement.blur()); const q0=await at(); await wait(); if(phone){ await p.evaluate(()=>{ const l=document.querySelector(".bx-low"); if(l) l.scrollIntoView({block:"nearest"}); }); await p.waitForTimeout(40); if(await p.locator(".bx-low").count()) await p.locator(".bx-low").tap(); else await press(); } else await p.keyboard.press("Enter"); await p.waitForTimeout(80);
    ok(q0==="0"&&await at()==="1","went on to question 2: "+await at()); b=await btn(); ok(b.t==="Check","Check again on question 2: "+b.t); ok(!b.out,"the question is on the screen");
    /* Enter with nothing chosen checks the answer. Two fast presses do not skip the message */
    await put(1); await p.evaluate(()=>document.activeElement.blur()); if(name==="calculation") await press(); else await p.keyboard.press("Enter"); await p.waitForTimeout(60); await p.keyboard.press("Enter"); await p.waitForTimeout(60); ok((await btn()).t==="Next"&&await at()==="1","Enter checks, and a fast second press stays: "+(await btn()).t+" "+await at()+" / "+await say());
    /* a change brings Check back, and undo does not count as going on */
    const cl=await p.evaluate(()=>{ const v=e=>e.getClientRects().length&&!e.disabled, b=[...H.querySelectorAll("button")].find(b=>v(b)&&/clear|start over|reset/i.test(b.getAttribute("aria-label")||b.title||b.textContent)); if(!b) return false; b.click(); return true; }); await p.waitForTimeout(80); if(cl){ ok((await btn()).t==="Check","Check is back after a change: "+(await btn()).t); await p.keyboard.press("Control+z"); await p.waitForTimeout(60); await press(); ok((await btn()).t==="Next","right again after undo: "+(await btn()).t+" / "+await say()); } else console.log(w+": no clear button, skipped");
    await wait(); await press(); ok(await at()==="2","clicking Next opens question 3: "+await at()); await put(2); await press(); await wait(); b=await btn(); ok(b.t===(name==="organic"?"New Set":"Check"),"after the last question: "+b.t); if(name==="organic"){ await press(); ok(await at()==="0"&&(await btn()).t==="Check","New Set starts again"); }
    /* matching jobs is not done until the last job */
    if(name==="label"){ await p.evaluate(()=>H.querySelector('nav [data-i="0"]').click()); await p.evaluate(()=>H.querySelector('[data-m="jobs"]').click()); const k=await p.evaluate(()=>T.Q[0].places.length); for(let i=0;i<k;i++){ await p.evaluate(()=>{ const t=H.querySelector(".dlb-c.job").innerText, q=T.Q[0].places.find(x=>t.includes(x.job)); H.querySelector(`[data-box="${q.id}"]`).scrollIntoView({block:"center"}); window.J=q.id; }); await p.locator(`[data-box="${await p.evaluate(()=>J)}"]`).click(); await p.waitForTimeout(80); ok(await p.locator(".bx-next").count()===0,"no Next while diagrams are done, job "+(i+1)); } await p.evaluate(()=>H.querySelector('[data-m="cards"]').click()); }
    /* a question that was done before */
    await p.evaluate(()=>H.querySelector('nav [data-i="0"]').click()); await p.waitForTimeout(60); ok((await btn()).t==="Check","a done question opens with Check");
    ok(!E.length,"errors: "+E.slice(0,2).join(" / "));
  }catch(e){ bad++; console.log(w+": stopped:",e.message.split("\n")[0],E[0]||""); }
  await c.close(); }
(async()=>{ const b=await chromium.launch(), J=Object.keys(B).filter(k=>!process.env.ONLY||process.env.ONLY.split(",").includes(k)).flatMap(k=>[[k,false],[k,true]]); await Promise.all([0,1,2,3].map(async()=>{ while(J.length) await run(b,...J.shift()); })); await b.close(); console.log(n,"checks of Next and Enter,",bad,"to look at"); process.exitCode=bad?1:0; })();
