/* Draws Bohr models by hand, the way a student would, with a mouse and with a finger.
   Usage: SITE=http://localhost:8123 node draw-check.js [picture folder] */
const { chromium } = require("playwright"), SITE = process.env.SITE || "http://localhost:8123", DIR = process.argv[2];
/* characters as pen strokes in a box that is 1 wide and 1.4 high */
const arc = (cx, cy, rx, ry, a, b, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
const CH = {
  0: [arc(.5, .7, .42, .68, -90, -450)],
  1: [[[.5, 0], [.48, 1.4]]],
  2: [[...arc(.5, .4, .4, .4, -170, 40), [.05, 1.38], [.95, 1.36]]],
  3: [[...arc(.42, .36, .4, .36, -150, 80), ...arc(.42, 1.03, .46, .38, -80, 150)]],
  4: [[[.55, 0], [.05, .9], [.95, .88]], [[.68, .45], [.66, 1.4]]],
  5: [[[.85, .02], [.2, .04], [.15, .6], ...arc(.42, .95, .45, .43, -100, 150)]],
  6: [[[.75, .02], [.3, .45], ...arc(.48, 1, .38, .38, -190, -540)]],
  7: [[[.08, .03], [.92, .02], [.4, 1.4]]],
  8: [[...arc(.5, .36, .33, .34, -60, -270), ...arc(.5, 1.04, .4, .35, -90, 270), ...arc(.5, .36, .33, .34, 90, -60)]],
  9: [[...arc(.45, .42, .38, .4, -20, -380), [.8, .5], [.7, 1.4]]],
  p: [[[.15, .5], [.16, 1.75]], [[.16, .62], ...arc(.45, .88, .38, .38, -140, 140)]],
  n: [[[.14, .5], [.15, 1.38], [.16, .85], ...arc(.48, .85, .32, .35, -180, 0), [.82, 1.38]]],
  "+": [[[.1, .8], [.9, .8]], [[.5, .4], [.5, 1.2]]]
};
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - .5;
let bad = 0, n = 0; const t = (ok, m) => { n++; if (!ok) { bad++; console.log("PROBLEM", m); } };

async function run(b, name, w, touch) {
  const c = await b.newContext({ viewport: { width: w, height: 900 }, hasTouch: touch, isMobile: touch, deviceScaleFactor: DIR ? 2 : 1 }), p = await c.newPage(), cdp = touch && await c.newCDPSession(p);
  p.setDefaultTimeout(4000); p.on("pageerror", e => t(0, name + " " + e.message)); await p.goto(SITE + "/answer-builders.html");
  await p.evaluate(() => document.body.insertAdjacentHTML("afterbegin", '<section class="lab"><div class="lab-b"><div id="T"></div></div></section>'));
  const start = async q => { await p.evaluate(q => { const h = document.getElementById("T"); h.innerHTML = ""; h.replaceWith(h.cloneNode(false)); window.B = AS.BUILD.pad(document.getElementById("T"), { q: Object.assign({ type: "bohr", Z: 11, A: 23, level: 3 }, q) }); scrollTo(0, 0); }, q || {}); if (touch) await p.click("#T [data-act=pen]"); };
  const geo = () => p.evaluate(() => { const s = document.querySelector("#T .bld-bohr"), r = s.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, k: r.width / s.viewBox.baseVal.width }; });
  const get = () => p.evaluate(() => window.B.get()), foot = () => p.textContent("#T .bld-foot"), wait = ms => p.waitForTimeout(ms), shot = async f => DIR && p.locator("#T").screenshot({ path: DIR + "/" + name + "-" + f + ".png" });
  const finger = (type, q) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: q ? [{ x: q[0], y: q[1] }] : [] });
  const pen = async P => {
    P = P.map(([x, y]) => [x + rnd() * 1.6, y + rnd() * 1.6]);
    if (touch) { await finger("touchStart", P[0]); for (const q of P.slice(1)) await finger("touchMove", q); await finger("touchEnd"); }
    else { await p.mouse.move(...P[0]); await p.mouse.down(); for (const q of P.slice(1)) await p.mouse.move(...q); await p.mouse.up(); }
  };
  const ring = async r => { const g = await geo(); await pen(arc(g.x + 3, g.y - 2, r * g.k, r * g.k * .93, -80, 270, 40)); };
  const spot = async (i, a, what = "dot") => { const g = await geo(), r = (30 + 22 * (i + 1)) * g.k, x = g.x + r * Math.cos(a), y = g.y + r * Math.sin(a); await pen(what === "dot" ? [[x, y], [x + 1, y + 1]] : what === "minus" ? [[x - 7, y], [x, y], [x + 7, y + 1]] : arc(x, y, 8, 8, 0, 350, 14)); };
  const h = touch ? 22 : 26, write = async (s, dy = 0) => {
    const g = await geo(), k = h / 1.4, W = [...s].map(c => c === "1" ? .75 : 1.25); let x = g.x - W.reduce((a, b) => a + b, 0) * k / 2;
    for (let i = 0; i < s.length; i++) { for (const st of CH[s[i]]) await pen(st.map(([a, b]) => [x + (a + (s[i] === "1" ? -.15 : .1)) * k, g.y + dy + b * k - h / 2])); x += W[i] * k; }
  };
  const zig = (x, y, w = 16) => { const L = Array.from({ length: 9 }, (_, i) => [x + (i % 2 ? w : -w), y - 10 + i * 2.5]); return L.flatMap((a, i) => L[i + 1] ? [a, [(a[0] + L[i + 1][0]) / 2, (a[1] + L[i + 1][1]) / 2]] : [a]); };
  let S;

  /* a whole sodium atom */
  await start(); await write("11p", -20); await shot("ink"); await write("12n", 20); await wait(1000); S = await get(); t(S.p === 11 && S.n === 12, `${name}: 11p and 12n were read as ${JSON.stringify(S)}. ${await foot()}`); await shot("nucleus");
  for (const r of [55, 80, 105]) await ring(r); S = await get(); t(S.e.length === 3, name + ": three circles " + JSON.stringify(S));
  for (let i = 0; i < 2; i++) await spot(0, 1 + i * 3); for (let i = 0; i < 8; i++) await spot(1, .35 + i * .78, i % 2 ? "dot" : "loop"); await wait(1000); await spot(2, .8, "minus"); await wait(1000);
  S = await get(); t(JSON.stringify(S.e) === "[2,8,1]", `${name}: electrons ${JSON.stringify(S)}. ${await foot()}`); await shot("done");
  /* erase one electron, then undo, then erase the nucleus */
  const g = await geo(), e = await p.evaluate(() => { const x = document.querySelectorAll("#T .e"), r = x[x.length - 1].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await pen(zig(...e)); S = await get(); t(S.e[2] === 0, name + ": scribble on an electron " + JSON.stringify(S)); await p.click("#T [data-act=undo]"); t((await get()).e[2] === 1, name + ": undo");
  await pen(zig(g.x, g.y)); S = await get(); t(S.p === 0 && S.n === 0, name + ": scribble on the nucleus " + JSON.stringify(S));
  /* numbers from 1 to 20 */
  const miss = []; for (let i = 1; i <= 20; i++) { await start(); await write(i + "p", -18); await write(i + 3 + "n", 20); S = await get(); if (S.p !== i || S.n !== i + 3) miss.push(`${i}p ${i + 3}n: ${S.p} ${S.n} (${await foot()})`); }
  t(!miss.length, `${name}: numbers read wrong: ${miss.join("; ")}`);
  /* odd things that students do */
  await start(); await spot(0, 1); await wait(300); t(/energy level first|nucleus/.test(await foot()), name + ": dot on an empty board: " + await foot());
  await write("11"); await wait(1000); t(/p for protons/.test(await foot()), name + ": number without a letter: " + await foot()); await p.click("#T [data-act=undo]"); t(!(await p.$$("#T .sk-ink path")).length, name + ": undo clears the ink");
  await start(); await write("+"); await wait(1000); S = await get(); t(S.p === 1, name + ": a + in the nucleus " + JSON.stringify(S) + await foot());
  await start({ level: 2 }); await ring(60); S = await get(); t(S.e.length === 1, name + ": medium circle"); await write("5p"); S = await get(); t(S.p === 11, name + ": given nucleus stays");
  await start({ level: 1 }); await ring(120); S = await get(); t(S.e.length === 3, name + ": easy levels stay"); await spot(0, 2); await wait(200); S = await get(); t(S.e[0] === 1, name + ": easy dot " + JSON.stringify(S));
  await pen([[g.x - 60, g.y - 60], [g.x - 20, g.y - 80], [g.x + 30, g.y - 50], [g.x + 80, g.y - 90]]); await wait(1000); t(/could not be read|already drawn/.test(await foot()), name + ": odd line: " + await foot());
  /* what careless students did */
  const blob = (x, y, r) => pen(Array.from({ length: 26 }, (_, i) => [x + r * Math.sin(i * 2.4) * (i % 5 + 1) / 5, y + r * Math.cos(i * 1.9) * (i % 4 + 1) / 4]));
  const circle = async (r, a, b, dx = 0) => { const g = await geo(); await pen(arc(g.x + dx * g.k, g.y, r * g.k, r * g.k, a, b, 50)); };
  await start({ level: 2 }); await ring(55); let q = await geo(); await spot(0, 1); await wait(900); await blob(q.x - 52 * q.k, q.y, 6); await wait(1000); S = await get(); t(S.e[0] === 2, name + ": a dot that is colored in " + JSON.stringify(S));
  await start(); await write("0"); await p.click("#T [data-act=bin]"); t(!(await p.$$("#T .sk-ink path")).length, name + ": Start over clears the ink"); await write("8p"); S = await get(); t(S.p === 8, name + ": 8p after Start over " + JSON.stringify(S));
  await start({ level: 2 }); await ring(55); await ring(80); q = await geo();
  for (let i = 0; i < 8; i++) { const u = q.x + 74 * q.k * Math.cos(i * .785 + .1), v = q.y + 74 * q.k * Math.sin(i * .785 + .1); await pen([[u, v], [u + 1, v]]); await wait(140); }
  await wait(300); S = await get(); t(S.e[1] === 8, name + ": eight quick dots " + JSON.stringify(S));
  await start({ level: 2 }); await circle(60, 0, 540); S = await get(); t(S.e.length === 1, name + ": one and a half turns " + JSON.stringify(S));
  await circle(54, 0, 355); S = await get(); t(S.e.length === 1 && /already there/.test(await foot()), name + ": tracing a level " + await foot());
  await start(); await circle(60, 0, 355, 40); S = await get(); t(S.e.length === 1, name + ": a circle off center " + JSON.stringify(S));
  await start(); await circle(60, 0, 270); await wait(1000); t(/Close the circle/.test(await foot()), name + ": an open circle: " + await foot());
  await start(); await circle(60, 0, 182); await circle(60, 180, 361); await wait(1000); S = await get(); t(S.e.length === 1, name + ": two half circles " + JSON.stringify(S) + await foot());
  await start({ level: 2 }); q = await geo(); await pen(Array.from({ length: 20 }, (_, i) => [q.x + i * 9, q.y + 8 * Math.sin(i / 3)])); await wait(1000); t(/could not be read/.test(await foot()), name + ": a long line: " + await foot());
  await p.click('#T [data-k="electron"]'); t(/press the pencil/.test(await foot()), name + ": a tile turns the pen off: " + await foot());
  await p.click("#T [data-act=pen]"); await circle(55, 0, 355); S = await get(); t(S.e.length === 1, name + ": pen again " + JSON.stringify(S));
  /* a change of level right after writing */
  await p.click("#bohr [data-l='3']"); await p.evaluate(() => document.querySelector("#bohr .bld-stage").scrollIntoView({ block: "center" })); if (touch) await p.click("#bohr [data-act=pen]");
  q = await p.evaluate(() => { const r = document.querySelector("#bohr .bld-bohr").getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  let x = q.x - 22; for (const ch of "6p") { for (const st of CH[ch]) await pen(st.map(([a, b]) => [x + a * 18, q.y - 13 + b * 18])); x += 24; }
  await p.evaluate(() => { document.querySelector("#bohr [data-l='2']").click(); document.querySelector("#bohr [data-l='3']").click(); });
  const v = await p.inputValue("#bohr input[data-f=p]"); t(v === "6", name + ": a level change right after writing " + v);
  await c.close();
}
(async () => { const b = await chromium.launch(); await Promise.all([run(b, "computer", 1200, false), run(b, "phone", 390, true)]); console.log(n + " checks, " + bad + " problems"); await b.close(); process.exit(bad ? 1 : 0); })();
