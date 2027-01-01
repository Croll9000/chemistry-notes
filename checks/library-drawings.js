/* library-drawings.js: looks for pictures of objects that were drawn from scratch in page code when they should come from the drawing library.
     node checks/library-drawings.js [base] [--head commit] [--json]
   base = the commit to compare with (default: origin/main). Only lines that were added since then are read, so older pictures never set it off.
   It reports three things:
     1. new shapes in page code that look like a drawn object. Use the library function instead: drawings.md lists every drawing and how to call it
     2. a new drawing added to a library file that is not in drawings.md yet, because it has not been approved
     3. every exception. A graph, a diagram or a small icon can be marked with  drawing-ok: reason  in a comment on the same line or on one of the 3 lines above. Marked places are listed, so they can be looked at
   The exit code is 1 when 1 or 2 finds something. It reads code and does not open the pages. */
const {execFileSync}=require("child_process"), fs=require("fs"), path=require("path");
const args=process.argv.slice(2), json=args.includes("--json"), hi=args.indexOf("--head"), head=hi<0?null:args.splice(hi,2)[1], base=args.find(a=>!a.startsWith("--"))||"origin/main", root=path.join(__dirname,"..");
const git=(...a)=>execFileSync("git",["-C",root,...a],{maxBuffer:1<<30,encoding:"utf8"});
/* the library itself, tests and copied tools are not page code */
const LIB=/^(tt-(labeq|objects|equip|kit|cell|chem|circuit|molecule|reaction|solution)\.js|particle-kit\.js|label-drawings\.js|parts\.js|fit-parts\.js|motion(-fit)?\.js)$/, SKIP=/^(checks|builder-checks)\/|\.(json|md|css|txt|yml|svg|png|webp|jpg)$|\.min\.js$/;
let list=""; try{ list=fs.readFileSync(path.join(root,"drawings.md"),"utf8"); }catch(e){}
const known=new Set([...list.matchAll(/`(\w+)\(/g)].map(m=>m[1]));
/* site.js holds a copy of the library files, so lines that are also in a library file are not page code */
const show=(c,f)=>{ try{ return c?git("show",`${c}:${f}`):fs.readFileSync(path.join(root,f),"utf8"); }catch(e){ return ""; } };
const libLines=new Set(git("ls-tree","--name-only",head||"HEAD").split("\n").filter(f=>LIB.test(f)).flatMap(f=>show(head,f).split("\n")).map(l=>l.trim()).filter(l=>l.length>20));
/* shapes that make up an object: closed or curved outlines with a fill. Straight lines, circles, boxes and small arrowheads are left out, because graphs and labels are made of those */
const shapes=s=>{ let n=0; for(const m of s.matchAll(/<(path|polygon)\b[^>]*>?/g)){ const t=m[0], d=(/\bd=["'`]?([^"'`>]*)/.exec(t)||[])[1]||""; if(/fill=["']?none/.test(t)) continue; if(m[1]==="polygon"?(t.match(/,|\s/g)||[]).length>10:/[CcQqSsAaTt]/.test(d)&&d.length>24||(d.match(/[LlHhVv]/g)||[]).length>=4) n++; }
  /* the short helpers p("M..."), and path strings on their own */
  for(const m of s.matchAll(/["'`](M\s?-?[\d.$][^"'`]{24,})["'`]/g)) if(!/<path/.test(s)&&/[CcQqSs]/.test(m[1])&&/[Zz]\s*$/.test(m[1])) n++; return n; };
const diff=git("diff","-U0","--no-color","--no-renames",...(head?[`${base}...${head}`]:[git("merge-base",base,"HEAD").trim()]),"--"), found=[], fresh=[], marked=[];
let file="", line=0, run=null; const close=()=>{ if(run&&run.n>=4) (run.ok?marked:found).push(run); run=null; }, recent=[];
for(const l of diff.split("\n")){
  if(l.startsWith("+++ ")){ close(); file=l.slice(4).replace(/^b\//,""); recent.length=0; continue; }
  const h=/^@@ -\S+ \+(\d+)/.exec(l); if(h){ if(!run||+h[1]-run.last>12) close(); line=+h[1]-1; continue; }
  if(l[0]!=="+") continue; line++; if(file==="/dev/null"||SKIP.test(file)) continue; const s=l.slice(1);
  if(LIB.test(path.basename(file))){ for(const m of s.matchAll(/\b(?:make|art|RIG|ves|vesk|toon)\("(\w+)"/g)){ const n=m[1]; if(known.size&&!known.has(n)&&!fresh.some(f=>f.name===n)) fresh.push({name:n,file,line}); } continue; }
  const ok=(/drawing-ok:\s*([^*\n]{3,80})/.exec(s)||[])[1]; if(ok) recent.push([line,ok.trim()]);
  if(libLines.has(s.trim())) continue; const n=shapes(s); if(!n) continue; if(run&&(run.file!==file||line-run.last>12)) close();
  if(!run) run={file,line,last:line,n:0,ok:null,text:s.trim().slice(0,90)}; run.n+=n; run.last=line; const r=recent.filter(q=>line-q[0]<=3&&q[0]<=line).pop(); if(r) run.ok=r[1];
}
close();
/* a new name counts only when the library really has it now, and the drawing was not there before */
if(fresh.length){ const old=new Map(), was=f=>{ if(!old.has(f)){ let t=""; try{ t=git("show",`${base}:${f}`); }catch(e){} old.set(f,t); } return old.get(f); }; for(let i=fresh.length;i--;) if(new RegExp(`\\("${fresh[i].name}"`).test(was(fresh[i].file))) fresh.splice(i,1); }
if(json) console.log(JSON.stringify({found,fresh,marked})); else {
  if(found.length){ console.log(`${found.length} ${found.length>1?"places draw":"place draws"} an object from scratch. Use the drawing from the library (drawings.md):`); found.forEach(f=>console.log(`  ${f.file}:${f.line}  ${f.n} shapes  ${f.text}`)); }
  if(fresh.length){ console.log(`${fresh.length} new library ${fresh.length>1?"drawings are":"drawing is"} not in drawings.md yet:`); fresh.forEach(f=>console.log(`  ${f.name}  ${f.file}:${f.line}`)); }
  if(marked.length){ console.log(`${marked.length} marked as fine. Please look at ${marked.length>1?"these":"this"}:`); marked.forEach(f=>console.log(`  ${f.file}:${f.line}  ${f.ok}`)); }
  if(!found.length&&!fresh.length) console.log("Every new picture comes from the library."); }
process.exitCode=found.length||fresh.length?1:0;
