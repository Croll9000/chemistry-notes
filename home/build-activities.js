/* Makes activities.json, the labs and games that the home page lists for each unit.
   Run it after a lab, simulation, game or practice card is added, renamed or removed:

     node home/build-activities.js            makes the file (a few seconds)
     node home/build-activities.js --check    only says whether the file is up to date */
const fs=require("fs"), path=require("path"), ROOT=path.join(__dirname,".."), OUT=path.join(ROOT,"activities.json");
const KIND={lab:"L",sim:"L",game:"G",prac:"G"}, out={}; /* L = Labs tab, G = Games tab */
for(const f of fs.readdirSync(ROOT).filter(f=>f.endsWith(".html")).sort()){ const s=fs.readFileSync(path.join(ROOT,f),"utf8"), L=[];
  for(const m of s.matchAll(/<section[^>]*class="[^"]*\blab\b[^"]*"[^>]*>[\s\S]*?<h3[^>]*>([\s\S]*?)<\/h3>/g)){
    const id=(m[0].split(">")[0].match(/\sid="([^"]*)"/)||[])[1], k=KIND[(m[0].match(/class="tag t-(\w+)"/)||[])[1]], t=m[1].replace(/<(?!\/?su[bp]\b)[^>]+>/g,"").trim();
    if(k&&id&&t!=="Words We Need") L.push([k,t,id]); }
  if(L.length) out[f.slice(0,-5)]=L; }
const text=JSON.stringify(out), n=Object.values(out).flat().length;
if(process.argv.includes("--check")){ const ok=fs.existsSync(OUT)&&fs.readFileSync(OUT,"utf8")===text; console.log(ok?`activities.json is up to date (${n} labs and games).`:"activities.json is out of date. Run: node home/build-activities.js"); process.exit(ok?0:1); }
fs.writeFileSync(OUT,text); console.log(`${n} labs and games on ${Object.keys(out).length} pages`);
