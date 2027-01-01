/* Answers the Card Builder activity of every lesson page that has one. Run the site on a local server, then: node builder-checks/card-activities-check.js [http://localhost:8124]
   Each question is answered with two cards traded, and then correctly, at 1200 and 390 pixels. Nothing is wider than its place, and the page has no script errors. */
const {chromium}=require("playwright"), fs=require("fs"), base=process.argv[2]||"http://localhost:8124", bad=[]; let n=0;
const pages=fs.readdirSync(__dirname+"/..").filter(f=>f.endsWith(".html")).map(f=>[f,/getElementById\("([\w-]+)"\),AS\.SORT\.SETS\["([\w-]+)"\]/.exec(fs.readFileSync(__dirname+"/../"+f,"utf8"))]).filter(x=>x[1]);
(async()=>{ const b=await chromium.launch(), jobs=pages.flatMap(([f,m])=>[1200,390].map(w=>[f,m[1],m[2],w]));
  const one=async([f,h,k,w])=>{ const c=await b.newContext({viewport:{width:w,height:850},reducedMotion:"reduce"}), p=await c.newPage(), H=`#${h} `; p.setDefaultTimeout(12000); p.on("pageerror",e=>bad.push(`${f} ${w}: ${e.message}`));
    try{ await p.goto(base+"/"+f,{waitUntil:"load",timeout:30000}); await p.waitForSelector(H+".cb-c",{state:"attached"}); await p.evaluate(h=>{ const l=document.getElementById(h).closest(".lab"); l.scrollIntoView(); },h);
      if(!await p.locator(H+".ldb-check").isVisible()) for(const t of await p.locator(`.lab:has(#${h}) button:visible, .lab:has(#${h}) summary:visible`).all()){ await t.click(); await p.waitForTimeout(250); if(await p.locator(H+".ldb-check").isVisible()) break; }
      const skip=p.locator(`.lab:has(#${h}) button:visible`,{hasText:/^(Skip|Start)/}); if(await skip.count()) await skip.first().click();
      const Q=await p.evaluate(k=>AS.SORT.SETS[k].map(q=>{ const m=AS.SORT.make(q); return m.cards.map((c,i)=>m.order?m.right.indexOf(i):c[1]); }),k);
      for(let q=0;q<Q.length;q++){ if(Q.length>1) await p.locator(H+".ldb-nav button").nth(q).click(); const m=Q[q], j=m.findIndex(z=>z!==m[0]), t=m.slice(); [t[0],t[j]]=[t[j],t[0]];
        const put=async(i,z)=>{ await p.click(`${H}.cb-c[data-c="${i}"]`); const d=p.locator(`${H}[data-z="${z}"]`).first(); await d.evaluate(e=>e.scrollIntoView({block:"center"})); const r=await d.boundingBox(); await p.mouse.click(r.x+r.width/2,r.y+r.height-4); }, say=()=>p.textContent(H+".ldb-foot");
        const wide=await p.evaluate(H=>[...document.querySelectorAll(`${H}.cb-c,${H}.cb-g,${H}.cb-mt`)].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent.slice(0,30)).concat(document.documentElement.scrollWidth>innerWidth+1?["page"]:[]),H); if(wide.length) bad.push(`${f} ${w}: too wide: ${wide}`);
        if(process.env.SHOTS&&!q) await p.locator(`.lab:has(#${h})`).screenshot({path:`${process.env.SHOTS}/${k}-${w}.png`});
        for(let i=0;i<t.length;i++) await put(i,t[i]); await p.click(H+".ldb-check"); if(!/^\s*Not quite/.test(await say())) bad.push(`${f} ${w}: wrong order: ${await say()}`);
        await put(0,m[0]); await put(j,m[j]); await p.click(H+".ldb-check"); if(!/^\s*Correct/.test(await say())) bad.push(`${f} ${w}: correct answer: ${await say()}`); n++; }
      await p.reload(); await p.waitForSelector(H+".cb-c",{state:"attached"}); if(!await p.locator(H+".cb-m").count()) bad.push(`${f} ${w}: not saved`);
    }catch(e){ bad.push(`${f} ${w}: ${e.message.split("\n").slice(0,3).join(" ")}`); } await c.close(); };
  await Promise.all(Array.from({length:4},async()=>{ while(jobs.length) await one(jobs.shift()); })); await b.close();
  console.log(`${pages.length} pages, ${n} answers, ${bad.length} problems`); bad.forEach(x=>console.log(" - "+x)); process.exitCode=bad.length?1:0; })();
