/* Writes atom-base.js again from site.js. Run it after the elements, the Bohr model or the particle drawings change in site.js:
   node builder-checks/make-atom-base.js
   Each part is copied from the line that starts with the first text up to the line before the second text. */
const fs=require("fs"), path=require("path"), root=path.join(__dirname,".."), src=fs.readFileSync(path.join(root,"site.js"),"utf8").split("\n");
const PARTS=[["const RAW = ","/* ================= ELEMENT PROPERTY DATA"],["/* energy levels from real ground-state","/* simple 2-8-8-2"],["A.ionShells = ","A.shellStr"],["A.fmtCharge = ","A.sup = "],["const P = {","A.particleSVG"],["/* nucleus cluster positions","A.bohrFor = "],["const SYM=(\"n H He","NUC.SYM="],["A.wl2rgb = ","A.colorName"],["A.SPECTRA = ","/* ---------------- page chrome"]];
const cut=([a,b])=>{ const i=src.findIndex(l=>l.startsWith(a)); if(i<0) throw Error("not found: "+a); const j=src.findIndex((l,k)=>k>i&&l.startsWith(b)); if(j<0) throw Error("not found: "+b); return src.slice(i,j).join("\n"); };
fs.writeFileSync(path.join(root,"atom-base.js"),`/* atom-base.js: the elements, energy levels, Bohr model and emission spectra that answer-builders.js and particle-kit.js need, for pages that do not load site.js.
   Load it after particle-base.js and before particle-kit.js. It is copied from site.js by builder-checks/make-atom-base.js, so change site.js and run that again. */
(function(){
"use strict";
const A=window.AS=window.AS||{}; if(A.EL) return;
${PARTS.map(cut).join("\n")}
A.NUC={SYM,NAME};
})();
`);
