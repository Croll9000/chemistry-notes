/* Makes search-index.json, the list that the search box in the top bar looks through.
   Run it after a notes page is added or its headings, writing, simulations or games change:

     node search/build-index.js                 every page (about a minute)
     node search/build-index.js r-bonds k-pe    only these pages

   It opens every page the way a student would see it and saves the headings, the notes and the names of the
   labs, simulations and games. Page titles, units and definitions are not saved here: the search box takes those
   from site.js, so a renamed or moved page is right even before this is run again.
   Learning Check questions and answers are left out on purpose. */
const http=require("http"), fs=require("fs"), path=require("path"), {chromium}=require("playwright");
const ROOT=path.join(__dirname,".."), OUT=path.join(ROOT,"search-index.json");
const TYPE={".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json"};
const serve=()=>new Promise(r=>{ const s=http.createServer((q,a)=>{ const f=path.join(ROOT,path.normalize(decodeURIComponent(q.url.split("?")[0]))); if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){ a.writeHead(404); return a.end(); } a.writeHead(200,{"content-type":TYPE[path.extname(f)]||"application/octet-stream"}); fs.createReadStream(f).pipe(a); }).listen(0,"127.0.0.1",()=>r(s)); });

/* runs inside the page */
function read(){
  const clean=s=>s.replace(/[\u200b\u00ad]/g,"").replace(/\s+/g," ").replace(/ ([,.;:)])/g,"$1").trim();
  const SKIP="figure,.rw,.snb-pin,script,style,svg,button,input,.sr,[aria-hidden=true],section.lab";
  const text=el=>{ let o=""; el.childNodes.forEach(n=>{
      if(n.nodeType===3) o+=n.nodeValue;
      else if(n.nodeType===1&&!n.matches(SKIP)){ const t=n.tagName.toLowerCase();
        if(t==="sub"||t==="sup"){ const x=n.textContent.trim(); if(x) o+=`<${t}>${x}</${t}>`; }
        else if(n.matches(".frac")&&n.children.length===2) o+=text(n.children[0])+" / "+text(n.children[1]);
        else if(/^(p|li|ul|ol|div|br|td|th|tr)$/.test(t)) o+=" "+text(n)+" ";
        else o+=text(n); } }); return o; };
  const T=el=>el?clean(text(el)):"";
  const spots=[]; /* [id, heading, writing] for notes, [id, name, "", kind] for activities */
  document.querySelectorAll("section.note,section.lab").forEach(s=>{
    if(s.parentElement.closest("section.note,section.lab")&&!s.matches(".in-text")) return;
    if(s.matches(".lab")){ const h=T(s.querySelector(".lab-h h3")), k=T(s.querySelector(".lab-h .tag")); if(h) spots.push([s.id,h,"",k||"Activity"]); return; }
    const h2=s.querySelector(".tile h2"); if(!h2) return;
    const id="sec-"+h2.innerHTML.toLowerCase().replace(/<[^>]+>/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
    if(!document.getElementById(id)||/^(completion-code|learning-check)/.test(id.slice(4))) return;
    const prose=s.querySelector(".prose")||s.querySelector(".body");
    spots.push([id,T(h2),T(prose)]); });
  /* the orbital pages have plain headings instead of note tiles: each one takes the writing up to the next heading */
  if(!document.querySelector("section.note")) document.querySelectorAll(".wrap h2[id^=go-]").forEach(h=>{ if(/completion code|check your understanding/i.test(h.textContent)) return;
    let t="", n=h.nextElementSibling; while(n&&!n.matches("h2")&&!n.querySelector("h2")){ n.querySelectorAll("p,li").forEach(x=>{ t+=" "+text(x); }); if(n.matches("p")) t+=" "+text(n); n=n.nextElementSibling; } spots.push([h.id,T(h),clean(t)]); });
  return {i:T(document.querySelector(".hero-t p,.band p")),s:spots};
}
(async()=>{
  const srv=await serve(), base=`http://127.0.0.1:${srv.address().port}/`, b=await chromium.launch(), ctx=await b.newContext();
  await ctx.route(u=>!u.href.startsWith(base),r=>r.abort());
  const first=await ctx.newPage(); await first.goto(base+"index.html"); 
  const slugs=await first.evaluate(()=>AS.searchPages().map(p=>p.slug)); await first.close();
  const only=process.argv.slice(2), todo=only.length?slugs.filter(s=>only.includes(s)):slugs;
  only.filter(s=>!slugs.includes(s)).forEach(s=>console.log(s+" is not in the unit lists in site.js"));
  const out=only.length&&fs.existsSync(OUT)?JSON.parse(fs.readFileSync(OUT,"utf8")):{}, problems=[]; let next=0;
  await Promise.all(Array.from({length:6},async()=>{ const p=await ctx.newPage(); let err=""; p.on("pageerror",e=>err=e.message);
    while(next<todo.length){ const s=todo[next++]; err="";
      if(!fs.existsSync(path.join(ROOT,s+".html"))){ problems.push(s+": no such page"); continue; }
      await p.goto(base+s+".html",{waitUntil:"load"}); await p.waitForTimeout(250); out[s]=await p.evaluate(read);
      if(err) problems.push(s+": "+err); if(!out[s].s.length&&!/home$|^homework$/.test(s)) problems.push(s+": nothing to list but its title"); } }));
  await b.close(); srv.close();
  const sorted={}; slugs.forEach(s=>{ if(out[s]) sorted[s]=out[s]; });
  /* one page on each line, so a change to one page is a one-line change in the file */
  fs.writeFileSync(OUT,"{\n"+Object.entries(sorted).map(([k,v])=>JSON.stringify(k)+":"+JSON.stringify(v)).join(",\n")+"\n}\n");
  console.log(`${Object.keys(sorted).length} pages, ${Object.values(sorted).reduce((n,v)=>n+v.s.length,0)} places, ${(fs.statSync(OUT).size/1024).toFixed(0)} KB`); problems.forEach(x=>console.log("  "+x));
})();
