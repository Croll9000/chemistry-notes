/* Tests the search box the way a student uses it. Run: node search/check.js  (well under a minute) */
const http=require("http"), fs=require("fs"), path=require("path"), {chromium}=require("playwright");
const ROOT=path.join(__dirname,"..");
const TYPE={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json"};
const srv=http.createServer((q,a)=>{ const u=q.url.split("?")[0];
  if(u==="/embed"){ a.writeHead(200,{"content-type":"text/html"}); return a.end(`<body style="margin:0"><h1 style="height:300px">A page around the notes</h1><iframe src="http://localhost:${srv.address().port}/r-bonds.html" style="width:100%;height:2400px;border:0"></iframe>`); }
  const f=path.join(ROOT,path.normalize(decodeURIComponent(u))); if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){ a.writeHead(404); return a.end(); }
  a.writeHead(200,{"content-type":TYPE[path.extname(f)]||"application/octet-stream"}); fs.createReadStream(f).pipe(a); });

/* what is typed -> the page that should come first ("a|b" means either one) */
const FIRST={"breaking bonds":"r-bonds","boyles law":"g-boyle","Boyle’s Law":"g-boyle","PV=nRT":"g-ideal","le chatelier":"e-lechat","equilibirum":"e-chemeq","avagadro":"g-avogadro","half life":"n-halflife","gram formula mass":"s-molarmass","molar mass":"s-molarmass",
  "Ksp":"e-ksp","isotopes":"isotopes","ion":"ions","leo ger":"ec-redox","ph":"ab-ph","what is a mole":"s-moles","moles to grams":"s-molarmass","pe diagram":"k-pe","covelant bonds":"b-covalent","electroneg":"p-electroneg","unit 5":"u5home","unit 1":"u1home",
  "balancing equations":"r-balancing","titration":"ab-titration","heating curve":"t-curves","limiting reactant":"s-limiting","homework":"homework","sig figs":"l-sigfigs","oxidation numbers":"ec-oxnum","gold foil":"history","q=mcΔT":"t-calc",
  "freezing point depression":"sol-colligative","noble gases":"p-families","vsepr":"b-geometry","colision theory":"k-collision","catalyst":"k-catalyst","dimensional analysis":"l-convert","hund":"orb-3-pauli-hund","aufbau":"orb-2-aufbau","ionization energy":"p-ionization","density":"m-density","redox practice":"ec-practice","why does ice float":"m-density|b-imf"};
let bad=0, good=0; const ok=(c,t)=>{ if(c) good++; else { bad++; console.log("FAIL  "+t); } };

(async()=>{
  await new Promise(r=>srv.listen(0,r)); const base=`http://localhost:${srv.address().port}/`;
  const b=await chromium.launch();
  const open=async(url,o={})=>{ const c=await b.newContext({viewport:{width:o.w||1280,height:o.h||800}}); await c.route(u=>!/^(localhost|127\.0\.0\.1)$/.test(u.hostname),r=>r.abort()); if(o.noIndex) await c.route("**/search-index.json",r=>r.abort());
    const p=await c.newPage(); p.on("pageerror",e=>ok(false,`${url}: ${e.message}`)); await p.goto(url); /* on a phone, the Search button in the top bar opens the box. The home page shows it right away */ await p.waitForSelector(".srch input",{state:"attached"}); if(!await p.isVisible(".srch input")){ await p.click(".srch-t"); ok(await p.isVisible(".srch input"),`${url}: the Search button opens the box`); } return p; };
  const type=async(f,p,q)=>{ await f.click(".srch input"); await f.fill(".srch input",""); await p.keyboard.type(q); await f.waitForFunction(()=>!document.querySelector(".srch-pop").hidden); await p.waitForTimeout(450); };
  const loaded=f=>f.waitForFunction(()=>{ document.querySelector(".srch input").focus(); return AS.searchFind("water").res.some(o=>o.spots.length); },null,{timeout:15000});
  const near=async(f,id)=>f.evaluate(id=>{ const e=document.getElementById(id), t=e.classList.contains("gls-anchor")?e.parentNode:e; return Math.round(t.getBoundingClientRect().top); },id);

  await Promise.all([
  (async()=>{ /* ranking, and every place in the list belongs to a real page */
    const p=await open(base+"index.html"); await loaded(p);
    const R=await p.evaluate(qs=>qs.map(q=>{ const f=AS.searchFind(q); return f.res.slice(0,3).map(o=>o.p.slug); }),Object.keys(FIRST));
    Object.entries(FIRST).forEach(([q,s],i)=>ok(s.split("|").includes(R[i][0]),`"${q}" should find ${s} first, found ${R[i].join(", ")}`));
    const miss=await p.evaluate(async()=>{ const x=await (await fetch("search-index.json")).json(); return AS.searchPages().map(q=>q.slug).filter(s=>!x[s]); });
    ok(!miss.length,"pages missing from search-index.json (run node search/build-index.js): "+miss.join(", "));
    /* odd things to type never break it */
    for(const q of ["(","\\","<b>","   ","%%%","a","the","?","∆","x".repeat(80),"'; --","H₂O","2","e"]){ await p.fill(".srch input",q); await p.waitForTimeout(160); }
    await type(p,p,"zzqqxx"); ok(/Nothing matches/.test(await p.textContent(".srch-l")),"a message when nothing matches");
    await type(p,p,"<img src=x onerror=alert(1)>"); ok(await p.locator(".srch-l img").count()===0,"typed code is shown as text");
    await p.context().close(); })(),
  (async()=>{ /* mouse: a spot on the same page, then a spot on another page */
    const p=await open(base+"r-bonds.html"); await loaded(p);
    await type(p,p,"drawing a potential energy diagram"); await p.click('.srch-s a[data-slug="r-bonds"][data-id="pebuild"]'); await p.waitForTimeout(300);
    ok(Math.abs(await near(p,"pebuild"))<80,"same page: goes to the game"); ok(await p.isHidden(".srch-pop"),"same page: the list closes"); ok(/r-bonds/.test(p.url()),"same page: stays on the page");
    await type(p,p,"calculator"); await p.click(".srch-tools button"); await p.waitForTimeout(300); ok(await p.getAttribute("#tb-calc","aria-pressed")==="true","Open the Calculator opens it");
    await type(p,p,"half life"); await p.click(".srch-d"); await p.waitForTimeout(500); ok(await p.locator(".gls.on").count()===1,"the definition opens the glossary");
    await p.context().close(); })(),
  (async()=>{ /* keyboard only */
    const p=await open(base+"r-bonds.html"); await loaded(p); await type(p,p,"enthalpy");
    await p.keyboard.press("ArrowDown"); await p.keyboard.press("ArrowDown"); ok(await p.evaluate(()=>!!document.activeElement.closest(".srch-l")),"arrow keys move into the list");
    await p.keyboard.press("Escape"); ok(await p.isHidden(".srch-pop")&&await p.evaluate(()=>document.activeElement.matches(".srch input")),"Escape closes the list and returns to the box");
    await p.keyboard.press("ArrowDown"); ok(await p.isVisible(".srch-pop"),"the down arrow opens it again");
    await p.mouse.click(1200,700); ok(await p.isHidden(".srch-pop"),"a click outside closes it");
    await type(p,p,"acid"); const n=await p.locator(".srch-r").count(); await p.click(".srch-m"); ok(await p.locator(".srch-r").count()>n,"Show all shows more pages");
    await p.context().close(); })(),
  (async()=>{ /* inside a tall frame on another site, the way the notes are embedded */
    const p=await open(base+"index.html"); await p.context().route("**/*",r=>/^(localhost|127\.0\.0\.1)$/.test(new URL(r.request().url()).hostname)?r.continue():r.abort());
    await p.goto(`http://127.0.0.1:${srv.address().port}/embed`); let f=p.frames()[1]; await f.waitForSelector(".srch input"); await loaded(f);
    await type(f,p,"random decay and half life"); const box=await f.locator(".srch-l").boundingBox(); ok(box.height<=562,"the list keeps its size in a tall frame");
    const id=await f.getAttribute('.srch-s a[data-slug="n-halflife"]',"data-id"); await f.click(`.srch-s a[data-slug="n-halflife"][data-id="${id}"]`); await p.waitForTimeout(3500);
    f=p.frames()[1]; ok(/n-halflife\.html/.test(f.url()),"embedded: opens the page in the same frame, got "+f.url()); ok(!!(await f.$("#"+id)),"embedded: the section is there");
    const y=await f.evaluate(id=>{ const e=document.getElementById(id), r=(e.classList.contains("gls-anchor")?e.parentNode:e).getBoundingClientRect(); return r.top; },id), fr=await p.locator("iframe").boundingBox(); ok(y+fr.y>-60&&y+fr.y<500,"embedded: lands on the section, "+Math.round(y+fr.y)+" px from the top");
    await type(f,p,"molar mass"); await p.keyboard.press("Enter"); await p.waitForTimeout(1500); ok(/s-molarmass\.html/.test(p.frames()[1].url()),"embedded: Enter opens the first page");
    await p.context().close(); })(),
  (async()=>{ /* the list of notes will not load */
    const p=await open(base+"index.html",{noIndex:true}); await type(p,p,"molar mass"); ok((await p.getAttribute(".srch-p","data-slug"))==="s-molarmass","titles and definitions still work without search-index.json"); await p.context().close(); })(),
  ...[1400,900,700,390,340].map(async w=>{ /* nothing sticks out or is cut off */
    const p=await open(base+"r-bonds.html",{w}); await loaded(p);
    for(const q of ["converting percent composition","equilibirum","Ksp","calculator","enthalpy"]){ await type(p,p,q);
      const o=await p.evaluate(()=>{ const P=document.querySelector(".srch-pop").getBoundingClientRect(), out=[]; if(P.left<0||P.right>innerWidth+.5) out.push("list"); if(document.documentElement.scrollWidth>innerWidth+1) out.push("page scrolls sideways");
        document.querySelectorAll(".srch-l *").forEach(e=>{ const r=e.getBoundingClientRect(); if(r.width&&(r.right>P.right+.5||r.left<P.left-.5)) out.push(e.textContent.slice(0,30)); });
        const B=[...document.querySelectorAll(".topbar-in>*")].filter(e=>e.offsetWidth).map(e=>e.getBoundingClientRect()); B.forEach((x,i)=>B.slice(i+1).forEach(y=>{ if(x.left<y.right-1&&y.left<x.right-1&&x.top<y.bottom-1&&y.top<x.bottom-1) out.push("top bar parts overlap"); })); return out; });
      ok(!o.length,`${w} px, "${q}": ${o.slice(0,3).join("; ")}`); }
    await p.context().close(); })]);
  await b.close(); srv.close(); console.log(bad?`${bad} failed, ${good} passed`:`All ${good} checks passed`); process.exit(bad?1:0);
})();
