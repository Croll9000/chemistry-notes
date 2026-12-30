/* save-link.js: keeps a student's progress when the browser's own storage is erased.
   Nothing is collected. The progress is packed into the part of the page address after "#", which browsers never send to a website.

   In its own tab:  the page address always holds the latest progress. A copied link works on any computer, and the bar asks for a
                    fresh copy after every few questions. A bookmark holds the progress too, but it comes back on a wiped Chromebook only if the school syncs bookmarks.
   In Google Sites: the address bar belongs to Google Sites, so a bar at the top offers to open the activity in its own tab with the progress so far.

   Use, before the page's own script:
     <script>window.SAVE_LINK={key, after, count, pack, who}</script><script src="save-link.js"></script>
     key    the localStorage key that holds the page's progress as JSON
     after  selector of the element the bar goes below
     count  state -> [questions done, questions in all]
     pack   optional: state -> the state to put in the link (leave out anything that identifies a student or changes on its own)
     who    optional: [[field, label], ...]. These fields are never put in the link. A short check code goes in instead,
            and the student types them again after opening the link on a new device.
   The page needs no other change: this script notices each save, and it restores a link by writing the key and reloading. */
(function(){
"use strict";
var C=window.SAVE_LINK;if(!C)return;
var env={
 ownTab:window.top===window,
 setAddress:function(hash,title){document.title=title;history.replaceState(history.state,"",location.pathname+location.search+hash);}
};
var META="save-link:"+C.key,TITLE=document.title,EVERY=15000;
var REMIND=4; /* questions finished since the last copy before the bar turns yellow */
var link="",linkCount=0,lastData="",wroteAt=0,wroteCount=-1,timer=0,seq=0,moved=false,bar=null,works=true;

/* ---------- storage ---------- */
function read(k){try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}}
var rawSet=null;
try{
 var proto=Object.getPrototypeOf(localStorage);rawSet=proto.setItem;
 rawSet.call(localStorage,"save-link-test","1");localStorage.removeItem("save-link-test");
 proto.setItem=function(k){rawSet.apply(this,arguments);if(k===C.key&&this===window.localStorage)changed();};
}catch(e){works=false;}
function write(k,v){try{rawSet.call(localStorage,k,JSON.stringify(v));return true;}catch(e){return false;}}

/* Chrome can hold localStorage in memory for a minute or more before it reaches the disk, so a sudden shutdown loses the last answers.
   This second copy in IndexedDB is written to the disk right away. It stays on the device, like localStorage. */
var db=null,saving=false,next=null;
function openDb(){return new Promise(function(done){
 var t=setTimeout(function(){done(null);},1000);
 function end(v){clearTimeout(t);done(v);}
 try{var q=indexedDB.open("save-link",1);q.onupgradeneeded=function(){q.result.createObjectStore("s");};q.onerror=function(){end(null);};
  q.onsuccess=function(){db=q.result;try{var g=db.transaction("s").objectStore("s").get(C.key);g.onsuccess=function(){end(g.result||null);};g.onerror=function(){end(null);};}catch(e){end(null);}};
 }catch(e){end(null);}
});}
function toDisk(v){
 if(!db)return;if(saving){next=v;return;}saving=true;
 function end(){saving=false;if(next){var n=next;next=null;toDisk(n);}}
 try{var x=db.transaction("s","readwrite",{durability:"strict"});x.objectStore("s").put(v,C.key);x.oncomplete=x.onabort=end;}catch(e){saving=false;}
}

/* ---------- what goes in the link ---------- */
function clean(s){return String(s||"").toLowerCase().replace(/[^\p{L}\p{N}]/gu,"");}
function code(s){var h=2166136261,t=C.key+"|"+C.who.map(function(f){return clean(s[f[0]]);}).join("|");for(var i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return(h>>>0).toString(36).slice(-4);}
function named(s){return C.who.every(function(f){return clean(s[f[0]]);});}
function pack(s){
 s=JSON.parse(JSON.stringify(s));
 if(C.who){if(named(s))s._who=code(s);C.who.forEach(function(f){s[f[0]]="";});}
 return C.pack?C.pack(s):s;
}
function count(s){try{return C.count(s);}catch(e){return[0,0];}}
function squeeze(text){return new Response(new Blob([text]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer().then(function(b){
 return btoa(String.fromCharCode.apply(null,new Uint8Array(b))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");});}
function unsqueeze(t){var b=Uint8Array.from(atob(t.replace(/-/g,"+").replace(/_/g,"/")),function(c){return c.charCodeAt(0);});
 return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();}

/* ---------- after every save ---------- */
var started=false;
function changed(){
 if(!started)return;
 var s=read(C.key);if(!s)return;
 var d=pack(s),j=JSON.stringify(d);if(j===lastData)return;
 var m=read(META)||{i:Math.random().toString(36).slice(2,8)};
 if(lastData||!m.t)m.t=Date.now(); /* the first look at a page only records what is already there */
 lastData=j;write(META,m);toDisk({i:m.i,t:m.t,s:s});build(m,d,count(s));
}
function build(m,d,n){
 var mine=++seq;
 squeeze(JSON.stringify({v:1,i:m.i,t:m.t,d:d})).then(function(z){if(mine!==seq)return;link="#save="+z;linkCount=n[0];address(n);paint();},function(){});
}
/* A new address is one line in the browser history, so it changes when a question is finished and otherwise at most every 15 seconds. */
function address(n){
 if(!env.ownTab||!link||n[0]===0&&wroteCount<0&&!location.hash)return;
 clearTimeout(timer);
 var wait=n[0]!==wroteCount?0:wroteAt+EVERY-Date.now();
 if(wait>0){timer=setTimeout(function(){address(n);},wait);return;}
 wroteAt=Date.now();wroteCount=n[0];
 try{env.setAddress(link,TITLE+" ("+n[0]+" of "+n[1]+" done)");}catch(e){}
}
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden"&&timer){wroteAt=0;address(count(read(C.key)));}});

/* ---------- opening a link ---------- */
var before=read(C.key),beforeMeta=read(META)||{};
function openLink(){
 var h=/^#save=([\w-]+)$/.exec(location.hash);
 if(!h)return Promise.resolve(false);
 return unsqueeze(h[1]).then(function(t){
  var L=JSON.parse(t);if(L.v!==1||!L.d)throw 0;
  var a=count(L.d),b=before?count(before):[0,0];
  if(before&&JSON.stringify(pack(before))===JSON.stringify(L.d))return false;
  if(before&&L.i===beforeMeta.i&&beforeMeta.t>=L.t)return false;           /* an older copy of the same work */
  if(!before||b[0]===0||L.i===beforeMeta.i&&a[0]>=b[0])return restore(L);
  return ask(L,a,b);
 }).catch(function(){note("This saved link is incomplete. Copy the whole link and open it again.");return false;});
}
function restore(L){
 if(!write(C.key,L.d)||!write(META,{i:L.i,t:L.t})||!read(C.key)){note("This browser is blocking saved progress, so the link cannot be opened here. Try another browser.");return true;}
 location.reload();return true;
}

/* ---------- messages ---------- */
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function button(x,c,f){var b=el("button",c,x);b.type="button";b.onclick=f;return b;}
function ready(f){document.readyState==="loading"?document.addEventListener("DOMContentLoaded",f):f();}
function dialog(title){var o=el("div","sl-over"),d=el("div","sl-box");d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label",title);d.append(el("h2","",title));o.append(d);ready(function(){style();document.body.append(o);var f=d.querySelector("input,button");if(f)f.focus();});d.close=function(){o.remove();};return d;}
function note(x){var d=dialog("Saved progress");d.append(el("p","",x));d.append(button("OK","sl-main",d.close));}
function ask(L,a,b){
 return new Promise(function(done){
  var d=dialog("Which progress do you want?");
  d.append(el("p","","This link and this device have different progress. The one you do not choose will be replaced."));
  d.append(button("Use the link: "+a[0]+" of "+a[1]+" done","sl-main",function(){done(restore(L));}),button("Keep this device: "+b[0]+" of "+b[1]+" done","sl-plain",function(){d.close();done(false);}));
 });
}
function askWho(s){
 var d=dialog("Welcome back"),n=count(s),f=el("div","sl-form"),bad=el("p","sl-bad");bad.hidden=true;bad.setAttribute("role","alert");
 d.append(el("p","","Your progress is here: "+n[0]+" of "+n[1]+" done. Your name is never saved in the link, so type it the same way you did before."));
 var ins=C.who.map(function(w){var l=el("label","",w[1]),i=el("input");i.autocomplete="off";i.maxLength=40;l.append(i);f.append(l);return i;});
 f.append(bad);f.append(button("Continue","sl-main",check));f.onkeydown=function(e){if(e.key==="Enter"&&e.target.tagName==="INPUT")check();};
 var over=button("Start over","sl-plain",function(){if(over.textContent==="Start over"){over.textContent="Erase this progress and start over";return;}
  try{localStorage.removeItem(C.key);localStorage.removeItem(META);if(db)db.transaction("s","readwrite").objectStore("s").delete(C.key);history.replaceState(null,"",location.pathname+location.search);}catch(e){}location.reload();});f.append(over);
 function check(){var t={};C.who.forEach(function(w,i){t[w[0]]=ins[i].value.trim();});
  if(!named(t)||code(t)!==s._who){bad.textContent="That does not match the name and period this progress was saved with. Check the spelling and try again.";bad.hidden=false;return;}
  C.who.forEach(function(w){s[w[0]]=t[w[0]];});write(C.key,s);location.reload();}
 d.append(f);ready(function(){ins[0].focus();});
}

/* ---------- the bar ---------- */
function style(){
 if(document.getElementById("sl-css"))return;var s=el("style");s.id="sl-css";
 s.textContent=".sl-bar{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between;background:#E7F6F9;color:#1b2328;border:1.5px solid #9fc4d6;border-radius:10px;padding:10px 14px;margin:10px 0;font:16px/1.4 InterSupSub,Inter,'IBM Plex Sans','Segoe UI',Arial,sans-serif}.sl-bar.sl-warn{background:#fff1d6;border-color:#e0a83c}.sl-bar p{margin:0;flex:1 1 300px}.sl-main,.sl-plain{display:inline-block;font:600 16px/1.2 InterSupSub,Inter,'IBM Plex Sans','Segoe UI',Arial,sans-serif;border:1.5px solid #17758b;border-radius:9px;padding:10px 16px;cursor:pointer;text-decoration:none}.sl-main{background:#17758b;color:#fff}.sl-plain{background:#fff;color:#0e5f72}.sl-over{position:fixed;inset:0;z-index:1000;background:rgba(15,30,38,.72);display:flex;align-items:flex-start;justify-content:center;padding:8vh 16px;overflow:auto}.sl-box{background:#fff;color:#1b2328;border-radius:14px;padding:22px 24px;max-width:460px;width:100%;display:flex;flex-direction:column;gap:12px;font:17px/1.5 InterSupSub,Inter,'IBM Plex Sans','Segoe UI',Arial,sans-serif}.sl-box h2{margin:0;font-size:24px;line-height:1.2;color:#1b2328}.sl-box p{margin:0}.sl-form{display:flex;flex-direction:column;gap:12px}.sl-box label{font-weight:600}.sl-box input{display:block;width:100%;font:inherit;font-weight:400;color:#1b2328;background:#fff;padding:9px 11px;border:1.5px solid #8c9ba6;border-radius:9px;margin-top:4px;box-sizing:border-box}.sl-bad{color:#a80000}.sl-main:focus-visible,.sl-plain:focus-visible{outline:3px solid #e07b00;outline-offset:2px}.sl-fix{position:fixed;left:0;right:0;bottom:0;z-index:60;margin:0;border-radius:0;border-width:1.5px 0 0;padding:10px max(16px,calc(50vw - 540px))}@media print{.sl-bar{display:none}}";
 document.head.append(s);
}
function url(){return location.href.split("#")[0]+link;}
function copy(t,done){
 function old(){var a=el("textarea"),ok=false;a.value=t;a.style.cssText="position:fixed;top:0;opacity:0";document.body.append(a);a.select();try{ok=document.execCommand("copy");}catch(e){}a.remove();done(ok);}
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){done(true);},old);else old();
}
var copiedCount=null,said="";
function paint(){
 if(!bar)return;
 var p=bar.firstChild,b=bar.lastChild,s=read(C.key),n=s?count(s):[0,0],text;
 bar.classList.toggle("sl-warn",!works||(env.ownTab?linkCount-(copiedCount||0)>=REMIND:!moved));
 if(env.ownTab){
  if(!link||!n[0]){text="Finish a question, then copy your link here. The link brings your work back on any computer.";b.hidden=true;}
  else{
   b.hidden=false;
   text=n[0]+" of "+n[1]+" done. "+(copiedCount===null?"Copy your link and paste it in a Google Doc. It brings your work back on any computer."
    :linkCount>copiedCount?"You finished "+(linkCount-copiedCount)+" more since you copied your link. Copy it again and paste it over the old one."
    :"Your link is up to date.");
  }
  if(!works)text="This browser is blocking saved progress, so your work will be lost when you leave this page. Try another browser.";
 }else{
  text=moved?"This activity is open in its own tab. Finish it there, because work done here is not added to that tab."
   :"Open this activity in its own tab before you start. Your progress is safer there if your Chromebook restarts or is reset.";
  if(!moved&&n[0])text=n[0]+" of "+n[1]+" done. Your progress may be lost here if your Chromebook is reset. Open the activity in its own tab to continue from this point.";
  b.href=url();b.textContent=moved?"Open it again":"Open in its own tab";
 }
 if(text!==said){said=text;p.textContent=text;}
}
function addBar(){
 var at=document.querySelector(C.after);if(!at)return;style();
 bar=el("div","sl-bar");bar.append(el("p"));
 if(env.ownTab)bar.append(button("Copy my link","sl-main",function(){var b=this,n=linkCount;copy(url(),function(ok){if(ok)copiedCount=n;b.textContent=ok?"Copied":"Press Ctrl+L, then Ctrl+C";setTimeout(function(){b.textContent="Copy my link";paint();},2500);});}));
 else{var a=el("a","sl-main");a.target="_blank";a.rel="noopener";a.onclick=function(){setTimeout(function(){moved=true;paint();},300);};bar.append(a);}
 at.after(bar);if(env.ownTab){bar.classList.add("sl-fix");document.body.style.paddingBottom="110px";}
 paint();
}

openDb().then(function(disk){
 /* after a sudden shutdown the copy on the disk is newer */
 if(disk&&(!before||disk.i===beforeMeta.i&&disk.t>beforeMeta.t)&&write(C.key,disk.s)&&write(META,{i:disk.i,t:disk.t})&&read(C.key)){location.reload();return true;}
 return openLink();
}).then(function(leaving){
 if(leaving)return;
 started=true;
 var s=read(C.key);
 ready(function(){addBar();if(s&&C.who&&s._who&&!named(s))askWho(s);else changed();});
});
window.addEventListener("hashchange",function(){if(/^#save=/.test(location.hash))location.reload();});
})();
