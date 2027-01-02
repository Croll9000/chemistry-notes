/* Opens every lesson page that has an answer builder, on a computer and a phone. It answers each question at each level and looks for errors, overlaps and pages wider than the screen.
   Usage: SITE=http://localhost:8123 node lesson-check.js [picture folder] */
const { chromium } = require("playwright"), SITE = process.env.SITE || "http://localhost:8123", DIR = process.argv[2];
const PAGES = { "r-balancing": "reaction", "r-predict-rep": "reaction", "ec-half": "half", "ec-balance": "half", "n-equations": "nuclear", "n-reactions": "nuclear", "n-fission": "nuclear", "e-ice": "ice", bohr: "bohr", ions: "bohr", excited: "bohr" };
let bad = 0, n = 0; const t = (ok, m) => { n++; if (!ok) { bad++; console.log("PROBLEM", m); } };
(async () => {
  const b = await chromium.launch();
  const one = async (f, type, w) => {
    const c = await b.newContext({ viewport: { width: w, height: 900 }, hasTouch: w < 500, isMobile: w < 500 }), p = await c.newPage(), at = f + " " + w; p.setDefaultTimeout(15000);
    p.on("pageerror", e => t(0, at + " error: " + e.message)); await p.goto(SITE + "/" + f + ".html", { waitUntil: "domcontentloaded" }); const H = "#build-" + type;
    /* the activity is closed at first */ await p.waitForSelector(H + ".fold .bld-main", { state: "attached" }); await p.evaluate(H => { const b = document.querySelector(H + ".folded .fold-b"); if (b) { b.click(); if (document.querySelector(H + ".carding")) b.click(); } }, H); await p.waitForSelector(H + " .bld-main"); await p.locator(H).scrollIntoViewIfNeeded();
    if (DIR) await p.locator(H).screenshot({ path: DIR + "/" + f + "-" + w + ".png" });
    /* the sizes are right only once every font is there */ await p.evaluate(() => Promise.allSettled([...document.fonts].map(f => f.load())));
    const r = await p.evaluate(([type, f, H]) => {
      const out = [], Q = AS.BUILD.Q[type].filter(q => q.page === f), host = document.querySelector(H + "-host"); if (!Q.length) out.push("no questions");
      Q.forEach((q, i) => [1, 2, 3].forEach(l => {
        const d = document.createElement("div"); host.after(d); const z = AS.BUILD.quiz(d, [q], { key: "test" + Math.random(), level: l }); z.pad.set(AS.BUILD.build(q, l), q, l); z.check();
        if (!/Correct/.test(d.querySelector(".bld-foot").textContent)) out.push(`question ${i + 1} level ${l}: ${d.querySelector(".bld-foot").textContent}`);
        const m = d.querySelector(".bld-main").getBoundingClientRect(); d.querySelectorAll(".bld-main *").forEach(x => { const s = x.getBoundingClientRect(); if (s.width && getComputedStyle(x).opacity !== "0" && (s.right > m.right + 1 || s.left < m.left - 1)) out.push(`question ${i + 1} level ${l}: ${x.className} passes the edge`); }); d.remove();
      }));
      if (document.documentElement.scrollWidth > innerWidth + 1) out.push("the page is wider than the screen"); return [...new Set(out)].slice(0, 6);
    }, [type, f, H]); t(!r.length, at + ": " + r.join("; "));
    /* the builder on the page itself, and a Learning Check question that uses one */
    await p.click(H + " .bld-check"); t(/Not yet|Not quite/.test(await p.textContent(H + " .bld-foot")), at + ": Check on an empty board"); await p.click(H + ' [data-l="3"]'); t(await p.getAttribute(H + ' [data-l="3"]', "aria-pressed") === "true", at + ": Hard");
    if (["n-equations", "bohr", "r-balancing"].includes(f)) { const k = p.locator("#qs .bld:has(> .bld-q)"); t(await k.count() === 1, at + ": Learning Check question"); await k.scrollIntoViewIfNeeded(); if (DIR) await k.screenshot({ path: DIR + "/lc-" + f + "-" + w + ".png" }); }
    await c.close();
  };
  const jobs = Object.entries(PAGES).flatMap(([f, ty]) => [[f, ty, 1200], [f, ty, 390], [f, ty, 340]]);
  await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = jobs.shift());) await one(...j).catch(e => t(0, j.join(" ") + ": " + e.message.slice(0, 200))); }));
  console.log(n + " checks, " + bad + " problems"); await b.close(); process.exit(bad ? 1 : 0);
})();
