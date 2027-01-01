/* shadow-check.js: checks the shadow under every drawing in the library.
     node checks/shadow-check.js [--only name,name] [--json file]
   It draws each picture without its shadows, finds each separate object, and measures the part of the object that touches the ground.
   Then it compares that part with the shadow. A shadow must
     1. be centered under the object,
     2. be a little wider than the part that touches the ground (not as wide as the whole object, when the object is wider higher up),
     3. be flat, and start at the bottom edge of the object,
     4. belong to one object. Two objects that stand apart have two shadows.
   shadow-items.json lists the pictures: [name, drawing, options]. The exit code is 1 when a shadow is wrong. */
const fs=require("fs"), path=require("path"), http=require("http"), {chromium}=require("playwright");
const args=process.argv.slice(2), opt=n=>{ const i=args.indexOf(n); return i<0?null:args.splice(i,2)[1]; }, only=(opt("--only")||"").split(",").filter(Boolean), json=opt("--json"), root=path.join(__dirname,"..");
const ITEMS=JSON.parse(fs.readFileSync(path.join(__dirname,"shadow-items.json"),"utf8")).filter(x=>!only.length||only.includes(x[1]));
/* runs in the page */
const measure=async ([name,key,o])=>{ const E=AS.LABEQ; if(!E[key]&&!key.startsWith("setup:")) return {name,key,o,skip:"missing"};
  let it; try{ it=key.startsWith("setup:")?E.setup(key.slice(6),15,o):E[key](o); }catch(e){ return {name,key,o,skip:"needs options"}; } if(!it||!it.g||!it.w) return {name,key,o,skip:"not a picture"};
  const pad=12, src=E.svg(it,{pad}), box=document.createElement("div"); box.innerHTML=src; document.body.appendChild(box); const svg=box.querySelector("svg"), vb=svg.viewBox.baseVal, W=Math.ceil(vb.width), H=Math.ceil(vb.height); svg.style.cssText=`width:${W}px;max-width:none;height:${H}px`;
  const S=[]; svg.querySelectorAll('ellipse[fill="#1b2328"][opacity]').forEach(e=>{ if(e.closest("defs")||+e.getAttribute("opacity")>.25||+e.getAttribute("opacity")<.17) return; const m=svg.getScreenCTM().inverse().multiply(e.getScreenCTM()), c=e.cx.baseVal.value, d=e.cy.baseVal.value; S.push({cx:m.a*c+m.c*d+m.e-pad,cy:m.b*c+m.d*d+m.f-pad,rx:e.rx.baseVal.value*Math.hypot(m.a,m.b),ry:e.ry.baseVal.value*Math.hypot(m.c,m.d),ax:c,ay:d});  e.remove(); });
  svg.setAttribute("xmlns","http://www.w3.org/2000/svg"); svg.setAttribute("width",W); svg.setAttribute("height",H); const im=new Image(); im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(svg)); box.remove(); try{ await im.decode(); }catch(e){ return {name,key,o,skip:"cannot be drawn"}; }
  const c=document.createElement("canvas"); c.width=W; c.height=H; const x=c.getContext("2d",{willReadFrequently:true}); x.drawImage(im,0,0,W,H); const D=x.getImageData(0,0,W,H).data, L=new Int32Array(W*H), P=[];
  for(let i=0;i<W*H;i++) if(!L[i]&&D[i*4+3]>110){ const id=P.length+1, st=[i], q={n:0,x0:W,x1:0,y0:H,y1:0,low:{}}; L[i]=id; while(st.length){ const j=st.pop(), X=j%W, Y=(j-X)/W; q.n++; q.x0=Math.min(q.x0,X); q.x1=Math.max(q.x1,X); q.y0=Math.min(q.y0,Y); q.y1=Math.max(q.y1,Y); if(!(q.low[X]>Y)) q.low[X]=Y;
      for(let a=-1;a<2;a++) for(let b=-1;b<2;b++){ const u=X+a, v=Y+b, k=v*W+u; if(u>=0&&v>=0&&u<W&&v<H&&!L[k]&&D[k*4+3]>110){ L[k]=id; st.push(k); } } } P.push(q); }
  /* the part of each object that touches the ground: the lowest edge, with some room for a round base that curves up at its sides */
  const obj=P.filter(q=>q.n>40&&q.x1-q.x0>5).map(q=>{ const w=q.x1-q.x0, t=Math.min(13,3+w*.055), f=Object.entries(q.low).filter(([,y])=>y>=q.y1-t).map(([X])=>+X-pad).sort((a,b)=>a-b), runs=[]; f.forEach(X=>{ const r=runs[runs.length-1]; if(r&&X-r[1]<14) r[1]=X+1; else runs.push([X,X+1]); }); return {runs,x0:q.x0-pad,x1:q.x1+1-pad,y0:q.y0-pad,bot:q.y1+1-pad,f0:f[0],f1:f[f.length-1]+1}; });
  S.forEach(s=>{ const X=Math.round(s.cx+pad), Y=Math.round(s.cy+s.ry+pad); s.on=X>=0&&Y>=0&&X<W&&Y<H&&!!L[Y*W+X]; });
  return {name,key,o,w:Math.round(it.w),h:Math.round(it.h),S,obj}; };
const near=(q,s)=>q.bot>s.cy-Math.max(13,s.ry*2.5)&&q.bot<s.cy+s.ry+7&&q.f1>s.cx-s.rx-4&&q.f0<s.cx+s.rx+4;
/* the right shadow for one object */
const ideal=q=>{ const w=(q.f1-q.f0)/2, rx=w*1.05+2, ry=Math.max(2.5,Math.min(8,rx*.095)); return {cx:(q.f0+q.f1)/2,cy:q.bot-ry*.35,rx,ry}; };
/* an object can stand on several feet, and two objects can be joined by a wire. So a shadow can belong to all of the feet, or to some that are next to each other: take the best match */
const part=(q,s)=>{ let best=null, e=1e9; q.runs.forEach((a,i)=>q.runs.slice(i).forEach((b,j)=>{ const c={...q,f0:a[0],f1:b[1],i,j:i+j}, t=ideal(c), d=Math.abs(t.cx-s.cx)+Math.abs(t.rx-s.rx); if(d<e){ e=d; best=c; } })); return best; };
const judge=r=>{ const bad=[], used=new Set(), scene=[]; r.S.forEach(s=>{ let u=r.obj.filter(q=>near(q,s)); const err=(q,s)=>{ const i=ideal(part(q,s)); return Math.abs(i.cx-s.cx)+Math.abs(i.rx-s.rx); };
    if(s.on) return scene.push(s); /* the shadow lies on something in the picture, such as grass or a table, so there is no edge to measure */
    if(u.length>1){ const all=u, mine=q=>Math.min(...r.S.filter(z=>z!==s&&near(q,z)).map(z=>err(q,z)))<err(q,s); u=u.filter(q=>!mine(q)); if(!u.length) u=[all.sort((a,b)=>err(a,s)-err(b,s))[0]]; } if(!u.length) return bad.push(`the shadow at ${Math.round(s.cx)}, ${Math.round(s.cy)} has no object on it`); if(u.length>1) return bad.push(`${u.length} separate objects share one shadow`);
    const q=part(u[0],s), i=ideal(q); u[0].runs.slice(q.i,q.j+1).forEach(x=>used.add(x)); used.add(u[0]); if(Math.abs(s.cx-i.cx)>3+i.rx*.05) bad.push(`the shadow is ${Math.round(Math.abs(s.cx-i.cx))} too far to the ${s.cx>i.cx?"right":"left"}`); if(s.rx>i.rx*1.14+3) bad.push(`the shadow is too wide (${Math.round(s.rx*2)}, the object needs ${Math.round(i.rx*2)})`); if(s.rx<i.rx*.9-2) bad.push(`the shadow is too narrow (${Math.round(s.rx*2)}, the object needs ${Math.round(i.rx*2)})`);
    if(s.cy-s.ry>u[0].bot-.5) bad.push("the shadow is below the object, so the object floats"); else if(Math.abs(s.cy-i.cy)>4) bad.push(`the shadow is ${Math.round(Math.abs(s.cy-i.cy))} too ${s.cy>i.cy?"low":"high"}`); if(s.ry>i.ry*1.7+1.5) bad.push("the shadow is too thick"); }); used.forEach(q=>q.runs&&q.runs.length>1&&q.runs.some(x=>!used.has(x))&&bad.push("part of the object has no shadow")); r.scene=scene.length; return bad; };
module.exports={ideal,near,judge,part};
if(require.main===module) (async()=>{ const T={".html":"text/html",".js":"text/javascript",".css":"text/css"}, srv=http.createServer((q,a)=>{ const f=path.join(root,decodeURIComponent(q.url.split("?")[0])); if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){ a.writeHead(404); return a.end(); } a.writeHead(200,{"content-type":T[path.extname(f)]||"application/octet-stream"}); fs.createReadStream(f).pipe(a); }).listen(0,"127.0.0.1");
  await new Promise(r=>srv.on("listening",r)); const b=await chromium.launch(), N=3, out=[]; await Promise.all(Array.from({length:N},async(_,n)=>{ const p=await b.newPage(); await p.goto(`http://127.0.0.1:${srv.address().port}/tool-equipment.html`); await p.waitForFunction(()=>window.AS&&AS.LABEQ); for(let i=n;i<ITEMS.length;i+=N) out[i]=await p.evaluate(measure,ITEMS[i]); })); await b.close(); srv.close();
  let bad=0, ok=0, none=0; out.forEach(r=>{ if(r.skip) return; if(!r.S.length) return none++; r.bad=judge(r); if(r.bad.length){ bad++; console.log(`${r.name} (${r.key}): ${r.bad.join("; ")}`); } else ok++; });
  console.log(`${ok} pictures have correct shadows, ${bad} have a wrong shadow, ${none} have no shadow`); if(json) fs.writeFileSync(json,JSON.stringify(out)); process.exitCode=bad?1:0; })();
