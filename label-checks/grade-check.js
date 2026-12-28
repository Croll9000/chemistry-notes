/* The checker of the Diagram Labeling Builder, without a page. Run: node label-checks/grade-check.js */
const fs=require("fs"), path=require("path"), R=path.join(__dirname,"..");
const L=require(R+"/label-builder.js"); global.AS.LABEQ={}; global.window=globalThis; (0,eval)(fs.readFileSync(R+"/label-questions.js","utf8"));
let n=0, bad=0; const ok=(c,m)=>{ n++; if(!c){ bad++; console.log("FAILED:",m); } };
for(const [k,q] of Object.entries(L.Q)){ const right=L.answer(q).p, all=Object.keys(L.stock(q)), g=p=>L.grade(q,{p});
  all.forEach(l=>ok(q.type||q.about[l],`${k}: a sentence about ${l}`)); Object.keys(q.about||{}).forEach(l=>ok(all.includes(l),`${k}: ${l} is not a card`)); ok(g(right).ok,k+": the right labels"); ok(q.id===k,k+": id"); ok(new Set(q.places.map(p=>p.id)).size===q.places.length,k+": box names"); q.places.forEach(p=>ok(p.what&&p.hint,`${k}.${p.id}: what and hint`));
  ok(g({}).wait&&L.grade(q,null).wait&&L.grade(q,{p:{x:"y"}}).wait,k+": nothing done");
  for(const pl of q.places){ const less={...right}; delete less[pl.id]; const e=g(less); ok(e.wait&&!e.bad.length&&!e.good.length&&e.msg==="1 box is still empty.",`${k}.${pl.id}: one empty box`);
    for(const l of all){ if([].concat(pl.is).includes(l)) continue; const r=g({...right,[pl.id]:l}), okd=r.bad.length===1&&r.bad[0]===pl.id&&!r.ok&&!r.wait; ok(okd,`${k}.${pl.id}: ${l} is wrong`); /* a hint never gives the right label away */ ok(![].concat(pl.is).some(w=>r.msg.toLowerCase().includes(`“${w.toLowerCase()}”`)),`${k}.${pl.id}: the message has the answer`); } }
  /* two labels that traded places */
  q.places.forEach((a,i)=>q.places.slice(i+1).forEach(b=>{ if(right[a.id]===right[b.id]) return; const r=g({...right,[a.id]:right[b.id],[b.id]:right[a.id]}); ok(r.bad.length===2&&r.good.length===q.places.length-2,`${k}: ${a.id} and ${b.id} traded`); }));
  const c=L.clean(q,{p:{...right,zzz:"Old label",[q.places[0].id]:q.type?"":"Old label"},ok:["zzz",q.places[0].id,q.places[1].id]}); ok(!c.p[q.places[0].id]&&!c.p.zzz&&c.ok.join()===q.places[1].id,k+": saved work from an older version"); ok(JSON.stringify(L.clean(q,"junk"))==='{"p":{},"ok":[]}',k+": broken saved work"); }
/* typed names */
const T=L.Q.titration, base=L.answer(T).p, t=(id,v)=>{ const r=L.grade(T,{p:{...base,[id]:v}}); return r.ok?"right":r.wait?"ask":"wrong"; };
for(const [id,v,want] of [["buret","buret","right"],["buret"," The BURET. ","right"],["buret","burette","right"],["buret","burets","right"],["buret","burret","ask"],["buret","burrett","ask"],["buret","pipet","wrong"],["buret","beaker","wrong"],["buret","stopcock","wrong"],["buret","glass tube","wrong"],["buret","tube","ask"],["clamp","clamp","right"],["clamp","buret","wrong"],["clamp","buret  clamp","right"],["clamp","buretclamp","right"],
  ["cock","stop cock","right"],["cock","tap","right"],["cock","stopcok","ask"],["stand","ring stand","right"],["stand","ringstand","right"],["stand","rign stand","ask"],["stand","iron ring","wrong"],["flask","flask","right"],["flask","erlenmyer flask","ask"],["flask","Erlenmeyer","right"],["flask","volumetric flask","wrong"],["flask","beaker","wrong"],["flask","???","wrong"],["flask","   ","ask"],["flask","<b>x</b>","wrong"],["flask","constructor","wrong"]]){ const r=t(id,v); ok(want==="right?"?r!=="wrong":r===want,`typed "${v}" for ${id}: ${r}, expected ${want}`); }
ok(!L.grade(T,{p:{...base,flask:"<b>x</b>"}}).msg.includes("<b>"),"typed code is shown as plain words");
console.log(`${n-bad} of ${n} passed`); process.exit(bad?1:0);
