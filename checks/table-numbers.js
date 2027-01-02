// node checks/table-numbers.js [page.html ...]: every number in a table is in the math font, at one size.
// Needs Playwright. Without a page name it opens every page that has a table, and it prints each table that breaks the rule.
// These stay in Inter: names (Group 1, Trial 2, carbon-14, 2-propanol), formulas (2H₂O), subshells (1s), nuclear symbols, coefficients, step numbers and years.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const D=path.join(__dirname,'..')+'/',M={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml'};
const srv=http.createServer((q,r)=>{const f=D+decodeURIComponent(q.url.split('?')[0]);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end();}r.setHeader('content-type',M[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r);});
(async()=>{
  await new Promise(r=>srv.listen(0,r)); const P=srv.address().port,b=await chromium.launch(); let bad=0,n=0;
  const Q=process.argv.length>2?process.argv.slice(2):fs.readdirSync(D).filter(f=>f.endsWith('.html')&&fs.readFileSync(D+f,'utf8').includes('<td'));
  await Promise.all([1,2,3,4].map(async()=>{ const c=await b.newContext(); await c.route(u=>!u.href.includes('localhost'),r=>r.abort()); const p=await c.newPage(); let f;
    while(f=Q.shift()){ await p.goto(`http://localhost:${P}/${f}`); await p.waitForTimeout(250); n++;
      const R=await p.evaluate(()=>{ const out=[]; document.querySelectorAll('table').forEach((T,i)=>{ const text=[],size={};
        T.querySelectorAll('td').forEach(d=>{ const w=document.createTreeWalker(d,4); let t; while(t=w.nextNode()){ const e=t.parentElement; if(!/\d/.test(t.data)||e.closest('sub,sup,svg,button,input,select,.nz,.iso,.rp-co,.calc-n,[data-nonum]')) continue;
          const s=getComputedStyle(e); if(/^"?(LippOps|Cambria)/.test(s.fontFamily)) (size[parseFloat(s.fontSize).toFixed(1)]??=[]).push(t.data.trim()); else if(/^\s*[−+(]?\d[\d.,]*\)?\s*%?\s*$/.test(t.data)) text.push(t.data.trim()); } });
        if(text.length&&Object.keys(size).length) out.push(`table ${i+1} has numbers in two fonts: ${text.slice(0,6).join(' | ')}`);
        if(Object.keys(size).length>1) out.push(`table ${i+1} has numbers in ${Object.keys(size).length} sizes: ${Object.entries(size).map(([k,v])=>`${k}px (${v.slice(0,2).join(' | ')})`).join(', ')}`); }); return out; });
      R.forEach(x=>{ bad++; console.log(`${f}: ${x}`); }); } }));
  console.log(bad?`${bad} places to look at.`:`Every number in the tables of ${n} pages has one font and one size.`); process.exit(bad?1:0); })();
