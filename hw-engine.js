/* hw-engine.js: runs a homework assignment. hw-moles-stoichiometry.html is an example of a page that uses it.
   Everything stays in this browser. No names are asked for and nothing is sent.

   Load hw.css, save-link.js (with window.SAVE_LINK, see that file) and then this file. For a drawing question, first load
   particle-base.js, particle-kit.js and the file of the builder it uses. Then call HW.start({...}):
     page       the file name without .html. Progress is saved as "hw:" + page for homework.html
     intro      the words on the start card
     parts      [[title, words under it, html of a reading for a cluster (optional)], ...]
     topics     {name: [notes page, title of that page]}
     questions  function(t) that returns the list of questions with number set t (0, 1 or 2)

   Every question has id "Q1", part, level "Easy", "Medium" or "Hard", topic, type and stem.
     mc       ch: [[words, feedback], ...] with the correct choice first, order: "1302" (where each choice goes), ex. fig, stem2, g2 (two columns)
     calc     ans, also: [other right values], unit, units, slips: [[wrong value, hint], ...], hint, show, ex
     setup    given: [number, unit], want: unit, n: how many conversion factors, eq: {formula: coefficient}, units: the choices.
              pre: true fills in the units, so that students type only the numbers
              A unit is "g Ti", "mol Ti", "molecules CO2", or "L CO2" for a gas at STP. The page works out molar masses, the correct setup (or sol: [[top, bottom], ...] of units), the answer and the feedback.
     balance  left, right: [formulas], ans: [coefficients], ex. An Easy question shows an atom counter, which adds up the atoms on each side as students type. count: true or false changes that.
     model    q: a question for AS.PBOX (see particle-builder.js), ex
     formula  ans: the formula, or [several], slips: [[formula, hint], ...], hint, ex. Students type C2H6 and the page makes the subscripts. The order of the elements does not matter.
     table    cols: [headings], rows: [[words or box, ...], ...], head: true when the first column holds headings, ex. A box is {k: "int", "num", "chg", "text", "formula" or "ion", ans, slips, hint, w: width, caps: true when a formula must have its capital letters}; see judge().
              A cell can also hold words with several boxes in them, such as a setup or a symbol: {t: "{0} \u2212 {1} = {2}", b: [box, box, box]}. See nuc() for an isotope symbol.
              Correct boxes lock. The others get a second try for half credit. A spelling mistake gets a prompt.
     dot      q: a question for AS.DOT.check (see lewis-builder.js), such as {want:["H2O"]}, at: where each molecule goes in the correct drawing, ex
     build    q: a question for AS.BUILD (see answer-builders.js, which needs atom-base.js here), lv: 1, 2 or 3, ex
     task     q: a question for AS.SHELL (see builder-shell.js), such as {type: "ions", f: "CaCl2"}, {type: "sort", ...} or {type: "rank", ...}, lv: 1, 2 or 3, ex
     graph    q: a question for AS.GRAPH (see graph-builder.js), ex. Each part of the graph is worth 1 point.
     write    parts: [key points], sample. The student writes, then compares. It is not graded. */
var HW=(function(){
"use strict";
var SECOND_TRY=0.5; /* credit for a correct second try */
var NA=6.02e23,MV=22.4; /* molar volume of a gas at STP, L/mol */
/* average atomic masses from the 2025 Reference Tables */
var AM={H:1.01,C:12.01,N:14.01,O:16.00,F:19.00,Mg:24.31,Al:26.98,Si:28.09,P:30.97,S:32.06,Cl:35.45,Ti:47.87,Fe:55.85,Cu:63.55,Zn:65.38,W:183.84,Li:6.94,Na:22.99,K:39.10,Ca:40.08,Br:79.90,Ag:107.87};

var ELN={C:"carbon",O:"oxygen",H:"hydrogen",N:"nitrogen",Al:"aluminum",Fe:"iron",Mg:"magnesium",Na:"sodium",K:"potassium",Ca:"calcium",Cl:"chlorine",Br:"bromine",S:"sulfur",P:"phosphorus",Zn:"zinc",Cu:"copper",Ag:"silver",Li:"lithium",F:"fluorine",Si:"silicon",Ti:"titanium",W:"tungsten"};

/* ---- formulas and numbers ---- */
function atoms(f){
 var i=0;
 function group(){var c={},m,k,n,g;
  while(i<f.length&&f[i]!==")"){
   if(f[i]==="("){i++;g=group();i++;}
   else{m=/^[A-Z][a-z]?/.exec(f.slice(i));g={};g[m[0]]=1;i+=m[0].length;}
   m=/^\d+/.exec(f.slice(i));n=m?Number(m[0]):1;if(m)i+=m[0].length;
   for(k in g)c[k]=(c[k]||0)+g[k]*n;}
  return c;}
 return group();
}
/* molar mass, and the ways to round it: each atomic mass or only the total, to a whole number or to 1 decimal place */
function masses(f){var a=atoms(f),t=0,w=0,d=0;for(var e in a){t+=a[e]*AM[e];w+=a[e]*Math.round(AM[e]);d+=a[e]*rnd(AM[e]*10)/10;}return [t,w,rnd(t),d,rnd(t*10)/10].map(function(x){return Number(x.toPrecision(12));});}
function rnd(x){return Math.round(x*(1+1e-12));}
function mm(f){return masses(f)[0];}
function fm(f){return f.replace(/(\d+)/g,"<sub>$1</sub>");}
function uni(f){return f.replace(/\d/g,function(d){return "\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089"[d];});}
function unitOf(u){var p=u.split(" ");return{k:p[0],f:p[1]};}
function unitHtml(u){var p=unitOf(u);return p.k+(p.f?" "+fm(p.f):"");}
function num(v,sf){var s=Number(v.toPrecision(sf)),d=Math.max(0,sf-1-Math.floor(Math.log10(Math.abs(s))));if(Math.abs(s)>=1e6||Math.abs(s)<1e-3)return sci(v,sf);var t=s.toFixed(Math.min(d,12)).split(".");t[0]=t[0].replace(/\B(?=(\d{3})+$)/g,",");return t.join(".");}
function e10(n){return "10<sup>"+(n<0?"\u2212"+(-n):n)+"</sup>";}
function sci(v,sf){var p=v.toExponential(sf-1).split("e");return p[0]+" \u00d7 "+e10(Number(p[1]));}
function M(s){return '<span class="m">'+s+'</span>';}
function F(a,b){return '<span class="m fr"><span>'+a+'</span><span>'+b+'</span></span>';}
function X(s){return "<s>"+s+"</s>";}
function line(){return '<span class="set">'+[].slice.call(arguments).join("")+'</span>';}
var TIMES=M("\u00d7"),EQ=M("=");

/* what a student types: 2.5 x 10^3 turns into 2.5 × 10³ while they type */
var SUP="\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079";
function up(s){return s.replace(/\d/g,function(d){return SUP[d];}).replace(/[-\u2212]/g,"\u207b");}
function pretty(v){return v.replace(/\s*[xX*\u00d7]\s*10\s*\^\s*([-\u2212]?\d+)/g,function(_,n){return " \u00d7 10"+up(n);}).replace(/(\u00d7 10[\u207b\u2070\u00b9\u00b2\u00b3\u2074-\u2079]+)(\d+)/g,function(_,a,n){return a+up(n);}).replace(/\s*[xX*\u00d7]\s*10(?=\^)/g," \u00d7 10");}
function parse(v){
 v=String(v==null?"":v).replace(/10([\u207b\u2070\u00b9\u00b2\u00b3\u2074-\u2079]+)/g,function(_,s){return "10^"+s.replace(/\u207b/g,"-").replace(/[^-]/g,function(c){return SUP.indexOf(c);});});
 v=v.trim().replace(/[,\s]/g,"").replace(/[\u2212\u2013]/g,"-").replace(/(?:x|\u00d7|\*)10\^?\(?([+-]?\d+)\)?$/i,"e$1").replace(/^10\^([+-]?\d+)$/,"1e$1");
 return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(v)?Number(v):NaN;
}

/* ---- checking numbers ---- */
/* The accepted range comes from the numbers in each question. N = how many significant figures the given value has, from 2 to 3.
   An answer is right if it can be reached by rounding any step, or only the end, to N or more significant figures.
   An answer that needs a step rounded to fewer than N gets a prompt, which does not use up a try. */
function rs(x,n){return n?Number((x*(1+1e-12)).toPrecision(n)):x;}
function same(a,b){return Math.abs(a-b)<=Math.abs(b)*1e-6;}
function figs(v){return String(v).toLowerCase().split(/[ex\u00d7*]/)[0].replace(/[^\d.]/g,"").replace(/^[0.]+/,"").replace(".","").length;}
function keep(v){return Math.max(2,Math.min(3,figs(v)));}
function uniq(l){var o={};return l.filter(function(x){var k=x.toPrecision(10);return o[k]?false:o[k]=1;});}
/* every value that tops ÷ bottoms can give, in any order of the steps, with each step rounded to one of the levels L (0 = not rounded) */
function reach(top,bot,L){
 var out=[],seen={};
 function go(I){
  if(I.length===1){if(I[0][1])out.push(I[0][0]);return;}
  var k=I.map(function(x){return x[0].toPrecision(9)+x[1];}).sort().join();if(seen[k])return;seen[k]=1;
  for(var i=0;i<I.length;i++)for(var j=i+1;j<I.length;j++){
   var x=I[i],y=I[j],v=x[1]===y[1]?x[0]*y[0]:x[1]?x[0]/y[0]:y[0]/x[0],rest=I.filter(function(q,n){return n!==i&&n!==j;}),up=x[1]||y[1];
   uniq(L.map(function(n){return rs(v,n);})).forEach(function(z){go(rest.concat([[z,up]]));});}}
 /* multiplying or dividing by 1 changes nothing */
 function one(x){return x!==1;}
 var I=top.filter(one).map(function(x){return[x,1];}).concat(bot.filter(one).map(function(x){return[x,0];}));
 if(!I.some(function(x){return x[1];}))I.push([1,1]);go(I);return uniq(out);
}
/* list: the right values, the exact one first. wide(): the values that rounding too far gives. Returns {ok:true}, {ask: a prompt} or {ok:false} */
function grade(v,typed,list,N,wide){
 var few=figs(typed)<N,w=list[0],n;
 if(list.some(function(a){if(same(v,a)||!few&&Math.abs(v-a)<=Math.abs(a)*.001)return true;for(var k=N;k<8;k++)if(same(v,rs(a,k)))return true;return false;}))return{ok:true};
 function low(l){return l.some(function(a){for(var k=1;k<8;k++)if(same(v,rs(a,k)))return true;return false;});}
 if(low(list)||Math.abs(v-w)<=Math.abs(w)*.1&&wide&&low(wide()))return{ok:false,ask:"Your answer is close, but it was rounded too much. Keep at least "+N+" significant figures in each step."};
 n=figs(typed);if(n>=N&&Math.abs(v-w)<=Math.abs(w)*.005&&Math.abs(v-w)<=1.0001*Math.pow(10,Math.floor(Math.log10(Math.abs(w)))-n+1))return{ok:false,ask:"Your answer is very close. Check how you rounded the last digit."};
 return{ok:false};
}
/* part \u00f7 whole \u00d7 100, with the masses rounded in each way and any step rounded. P = [[part, whole], ...] */
function percents(P,L){L=L||[0,3,4];return uniq(P.reduce(function(o,x){L.forEach(function(a){L.forEach(function(b){L.forEach(function(c){o.push(100*rs(rs(x[0],a)/rs(x[1],b),c));});});});return o;},[]));}

/* ---- setups ---- */
/* how much of a unit goes with one mole of the reaction, for each way of rounding the molar mass */
function per(q,u){var p=unitOf(u),c=q.eq&&q.eq[p.f]||1;return p.k==="mol"?[c]:p.k==="g"?uniq(masses(p.f)).map(function(m){return m*c;}):p.k==="L"?[c*MV]:[NA,6.022e23,6.0221e23].map(function(n){return n*c;});}
/* the two numbers have to be equal amounts. A ratio can be rounded to 3 or more significant figures. */
function trueFactor(q,f){
 var a=per(q,f.u1),b=per(q,f.u2),r=f.v1/f.v2;
 function fits(x,y){if(same(x,y))return true;for(var k=3;k<8;k++)if(same(x,rs(y,k)))return true;return false;}
 return a.some(function(x){return b.some(function(y){return fits(r,x/y)||fits(1/r,y/x);});});
}
function readFactors(q,s){var o=[];for(var i=0;i<q.n;i++){var r=s.f[i]||{};o.push({v1:parse(r.a),v2:parse(r.b),u1:r.ua,u2:r.ub});}return o;}
function hintFor(q,f){
 var a=unitOf(f.u1),b=unitOf(f.u2);
 if(f.u1===f.u2)return "The same unit is on the top and the bottom, so this factor does not change the unit.";
 if(trueFactor(q,{v1:f.v2,v2:f.v1,u1:f.u1,u2:f.u2}))return a.f!==b.f?"The coefficients are switched. Match each coefficient to its own substance in the equation.":"The numbers are next to the wrong units. Decide which number goes with "+M(unitHtml(f.u1))+" and which goes with "+M(unitHtml(f.u2))+".";
 if(a.f!==b.f){if(a.k==="mol"&&b.k==="mol")return "Use the coefficients in the balanced equation to compare "+M(unitHtml(f.u1))+" with "+M(unitHtml(f.u2))+".";
  return "The coefficients compare moles with moles. Change to moles of one substance before you change to the other substance.";}
 if((a.k==="L"||b.k==="L")&&a.k!=="mol"&&b.k!=="mol")return "Liters and "+(a.k==="L"?b.k==="g"?"grams":b.k:a.k==="g"?"grams":a.k)+" are connected through moles. Use one factor for each step.";
 if(a.k==="L"||b.k==="L")return "Check the molar volume. How many liters does 1 mole of any gas occupy at STP?";
 if(a.k==="g"||b.k==="g"){if(a.k==="mol"||b.k==="mol")return "Check the molar mass of "+M(fm(a.f))+". It is the mass of 1 mole of "+M(fm(a.f))+", and it includes every atom in the formula.";
  return "Grams and "+(a.k==="g"?b.k:a.k)+" are connected through moles. Use one factor for each step.";}
 return "Check how many "+(a.k==="mol"?b.k:a.k)+" are in 1 mole.";
}
/* returns {ok, bad: [which factors], msg} */
function checkSetup(q,s){
 var fs=readFactors(q,s),bad=[],msg="";
 fs.forEach(function(f,i){if(f.u1===f.u2||!trueFactor(q,f)){bad.push(i);if(!msg)msg=hintFor(q,f);}});
 if(bad.length)return{ok:false,bad:bad,msg:msg};
 var top=[q.given[1]].concat(fs.map(function(f){return f.u1;})),bot=fs.map(function(f){return f.u2;}),left=[];
 bot.forEach(function(u){var i=top.indexOf(u);if(i>=0)top.splice(i,1);else left.push(u);});
 if(!left.length&&top.length===1&&top[0]===q.want)return{ok:true,bad:[]};
 fs.forEach(function(f,i){if(left.indexOf(f.u2)>=0)bad.push(i);});if(!bad.length)bad=fs.map(function(f,i){return i;});
 return{ok:false,bad:bad,msg:left.length?"The numbers match their units, but "+M(unitHtml(left[0]))+" is on the bottom and does not cancel. A unit cancels when it is on the top and on the bottom.":"The units cancel, but the unit that is left is "+M(unitHtml(top[0]))+". The question asks for "+M(unitHtml(q.want))+"."};
}
/* the correct setup: [[top unit, bottom unit], ...] */
function solution(q){
 if(q.sol)return q.sol;
 var g=q.given[1],a=unitOf(g),w=unitOf(q.want),o=[],now=g;
 if(a.k!=="mol"){o.push(["mol "+a.f,now]);now="mol "+a.f;}
 if(a.f!==w.f){o.push(["mol "+w.f,now]);now="mol "+w.f;}
 if(w.k!=="mol")o.push([q.want,now]);
 return o;
}
function pairOf(q,p){var a=unitOf(p[0]),b=unitOf(p[1]);if(a.f!==b.f)return[q.eq[a.f],q.eq[b.f]];function v(x){return x.k==="g"?mm(x.f):x.k==="mol"?1:x.k==="L"?MV:NA;}return[v(a),v(b)];}
function show(v,u){var k=unitOf(u).k;return k==="g"?v.toFixed(2):k==="mol"||k==="L"?String(v):sci(v,3);}
function given(q){return Number(String(q.given[0]).replace(/,/g,""));}
function answer(q){return solution(q).reduce(function(v,p){var x=pairOf(q,p);return v*x[0]/x[1];},given(q));}
function worked(q,withAns){
 var L=[M(q.given[0]+" "+X(unitHtml(q.given[1])))];
 solution(q).forEach(function(p){var x=pairOf(q,p),end=p[0]===q.want;L.push(TIMES,F(show(x[0],p[0])+" "+(end?unitHtml(p[0]):X(unitHtml(p[0]))),show(x[1],p[1])+" "+X(unitHtml(p[1]))));});
 if(withAns)L.push(EQ,M(num(answer(q),q.sf||3)+" "+unitHtml(q.want)));
 return line.apply(null,L);
}
/* all of the right answers: the exact one first, those from rounded molar masses, and those that follow from the student's own setup */
function sets(q,s){
 var L=[[]];
 solution(q).forEach(function(p){var x=pairOf(q,p),a=options(p[0],x[0]),b=options(p[1],x[1]),n=[];L.forEach(function(y){a.forEach(function(t){b.forEach(function(u){n.push(y.concat([[t,u]]));});});});L=n;});
 if(s.p1)L.push(readFactors(q,s).map(function(f){return[f.v1,f.v2];}));
 return L;
}
function options(u,v){var p=unitOf(u);return p.k==="g"?uniq(masses(p.f)):[v];}
function results0(q,fs,L){return reach([given(q)].concat(fs.map(function(f){return f[0];})),fs.map(function(f){return f[1];}),L);}
function answers(q,s){var N=keep(q.given[0]);return uniq([answer(q)].concat(sets(q,s).reduce(function(o,fs){return o.concat(results0(q,fs,[0,N,N+1]));},[])));}
function wideAnswers(q,s){var N=keep(q.given[0]),L=[0],k;for(k=1;k<=N;k++)L.push(k);return results0(q,sets(q,{})[0],L);}

/* ---- the page ---- */
var C,KEY,PROG,S,Q,app,nav;
function el(t,c,h){var x=document.createElement(t);if(c)x.className=c;if(h!=null)x.innerHTML=h;return x;}
function btn(c,h,f){var b=el("button",c,h);b.type="button";b.onclick=f;return b;}
function fresh(){return{stu:null,set:0,try:1,part:0,q:{},t:0,last:0,qs:{},res:{}};}
function st(id){return S.q[id]||(S.q[id]={});}
/* each question can come from a different set, so missed questions can be redone with new numbers */
function build(){var all=[0,1,2].map(C.questions);Q=all[S.set].map(function(q,i){var t=S.qs[q.id];return all[t==null?S.set:t][i];});}
function maxPts(q){return q.pts||(q.type==="graph"?4-(q.q.given||[]).length:{mc:1,calc:1,balance:1,formula:1,setup:2,model:2,table:2,dot:2,build:2,task:2,write:0}[q.type]);}
function qDone(q){return !!st(q.id).d;}
function qPts(q){return st(q.id).pts||0;}
function total(){return Q.reduce(function(a,q){return a+qPts(q);},0);}
function possible(){return Q.reduce(function(a,q){return a+maxPts(q);},0);}
function credit(n){return n===1?1:n===2?SECOND_TRY:0;}
function missed(){return Q.filter(function(q){return qDone(q)&&qPts(q)<maxPts(q);});}
function allDone(){return Q.every(qDone);}
function n(q){return Number(q.id.slice(1));}
function brief(q){return String(q.stem).replace(/<span class="pts">.*?<\/span>/g,"").replace(/<table[\s\S]*?<\/table>/g," ").replace(/<span class="scroll".*?<\/span><\/span>/g," $& ").replace(/<(?!\/?su[pb]>)[^>]+>/g,"");}
function save(){
 if(!S.stu)return;
 var d=0;Q.forEach(function(q){if(qDone(q)){d++;S.res[q.id]={pts:qPts(q),stem:brief(q)};}});
 if(d===Q.length)S.best=Math.max(S.best==null?-1:S.best,total());
 try{localStorage.setItem(KEY,JSON.stringify(S));
  localStorage.setItem(PROG,JSON.stringify({done:d,total:Q.length,best:S.best==null?null:S.best,possible:possible(),q:Q.filter(function(q){return S.res[q.id];}).map(function(q){var x=S.res[q.id];return{id:q.id,n:n(q),topic:q.topic,stem:x.stem,pts:x.pts,max:maxPts(q)};})}));}catch(e){}
}
var LAST;
function paintNav(){
 nav.innerHTML="";nav.hidden=!S.stu;if(!S.stu)return;
 C.parts.forEach(function(p,k){var i=k+1,qs=Q.filter(function(q){return q.part===i;}),d=qs.filter(qDone).length;
  nav.append(btn(S.part===i?"on":"","Part "+i+" <small>"+(d===qs.length?"\u2713":d+"/"+qs.length)+"</small>",function(){go(i);}));});
 nav.append(btn(S.part===LAST?"on":"","Finish",function(){go(LAST);}),btn("rt","Reference Tables",function(){toggle("rt");}),btn("rt2 rt","Calculator",function(){toggle("calc");}));
 nav.lastChild.style.marginLeft=0;
}
function go(i){S.part=i;save();paint();window.scrollTo(0,0);}
function paint(){
 paintNav();app.innerHTML="";
 if(!S.stu)return start0();
 if(S.part===LAST)return finish();
 var p=C.parts[S.part-1];app.append(el("div","band","Part "+S.part+": "+p[0]),el("div","bandp",p[1]));if(p[2]){var rd=el("div","read",p[2]);tidy(rd);app.append(rd);}
 Q.filter(function(q){return q.part===S.part;}).forEach(function(q){app.append(card(q));});
 var f=el("div","foot");f.append(S.part>1?btn("plain","\u2190 Back",function(){go(S.part-1);}):el("span"),btn("big",S.part<LAST-1?"Next part \u2192":"Finish \u2192",function(){go(S.part+1);}));app.append(f);
}
function start0(){
 var c=el("div","card");c.append(el("p","",C.intro));
 c.append(btn("big","Start",function(){S=fresh();S.stu={};S.set=Math.floor(Math.random()*3);build();go(1);}));app.append(c);
}
function repaint(q){save();var o=document.getElementById("c-"+q.id);if(o)o.replaceWith(card(q));paintNav();}
/* tables follow the rules for tables in the notes: a column of sentences starts at the left, and numbers in a column line up at the decimal point */
var NUMBER=/^([\u2212-]?\d[\d,]*)(\.\d+)?$/;
function words(x){return x.textContent.trim();}
function longest(a){return a.reduce(function(m,t){return t.length>m.length?t:m;},"");}
function room(t){return "calc("+t.replace(/\D/g,"").length+"ch + "+(.34*t.replace(/\d/g,"").length).toFixed(2)+"em)";}
function tidy(root){root.querySelectorAll("table.dt,table.ft").forEach(function(t){
 var rows=[].slice.call(t.rows).filter(function(r){return r.querySelector("td");});
 for(var i=0;rows.length&&i<rows[0].cells.length;i++){
  var L=rows.map(function(r){return r.cells[i];}).filter(function(x){return x&&!x.querySelector("input,svg")&&words(x);});if(!L.length)continue;
  if(L.filter(function(x){var w=words(x);return w.length>=38||w.length>24&&/[.?!]$/.test(w);}).length*2>=L.length)L.forEach(function(x){x.classList.add("l");});
  var N=L.map(function(x){return x.children.length?null:NUMBER.exec(words(x));});
  if(L.length>1&&N.every(Boolean)){var a=room(longest(N.map(function(n){return n[1];}))),b=room(longest(N.map(function(n){return n[2]||"";})));
   L.forEach(function(x,k){x.innerHTML='<span class="dp"><span style="min-width:'+a+'">'+N[k][1].replace("-","\u2212")+'</span><span style="min-width:'+b+'">'+(N[k][2]||"")+"</span></span>";});}
 }});}
function card(q){
 var s=st(q.id),c=el("div","card");c.id="c-"+q.id;
 TYPES[q.type](q,s,c);tidy(c);return c;
}
function head(q,c,chk){
 var h=el("div","qh"),m=maxPts(q),t=el("div","qp",q.stem+(q.fig?'<div class="scroll" style="padding:10px 0">'+q.fig+"</div>"+q.stem2:"")),nt=C.topics[q.topic];h.append(el("div","chip",n(q)));
 t.append(el("span","pts",'<span class="lv">'+q.level+"</span> "+(m?qDone(q)?"Earned "+qPts(q)+" of "+m:m+(m>1?" points":" point"):"Practice, not graded")+' &nbsp; <a href="'+nt[0]+'" target="_blank" rel="noopener">Notes: '+nt[1]+"</a>"));
 h.append(t);if(chk)h.append(chk);c.append(h);
}
function fb(k,h){return el("div","fb "+k,h);}
var AGAIN=" You have one more try.";
function ex(q){return q.ex?"<div class='scroll'>"+q.ex+"</div>":"";}
/* a box to type a number in */
function box(v,label,on){var i=el("input");i.type="text";i.value=v||"";i.autocomplete="off";i.spellcheck=false;i.setAttribute("aria-label",label);
 i.oninput=function(){var end=i.selectionStart===i.value.length,p=pretty(i.value);if(p!==i.value){i.value=p;if(end)i.setSelectionRange(p.length,p.length);}on(i.value);};return i;}
function enter(i,chk){i.onkeydown=function(e){if(e.key==="Enter"&&chk&&!chk.disabled)chk.click();};}
var POWERS="For a power of 10, type 1.5 x 10^4 to get 1.5 \u00d7 10\u2074.";
/* number and unit: the last step of calc and setup */
function numberRow(q,s,chk,units,right){
 var a=el("div","ans"),i=box(s.val,"Answer",function(v){s.val=v;s.ask=0;if(chk)chk.disabled=!(s.val.trim()&&s.u);save();});i.placeholder="Number";i.disabled=!!s.d;enter(i,chk);
 if(s.d||s.m2==="no")i.className=s.nOk?"ok":"no";a.append(i);
 units.forEach(function(u){var b=btn("u"+(s.u===u?(s.d||s.m2==="no"?(s.uOk?" ok":" no"):" sel"):""),M(unitHtml(u)),function(){s.u=u;if(s.m2==="no")s.m2="edit";repaint(q);});b.disabled=!!s.d;b.setAttribute("aria-pressed",s.u===u);a.append(b);});
 return a;
}
var TYPES={
 mc:function(q,s,c){
  var ord=[];q.order.split("").forEach(function(d,k){ord[k]=Number(d);});
  var chk=s.d?null:btn("chk","Check",function(){if(s.sel==null)return;s.n=(s.n||0)+1;
   if(s.sel===0){s.d=1;s.pts=credit(s.n);}else{s.out=s.sel;if(s.n>=2)s.d=1;else s.sel=null;}repaint(q);});
  if(chk)chk.disabled=s.sel==null;head(q,c,chk);
  var g=el("div","ch"+(q.g2?" g2":""));
  ord.forEach(function(k,i){var cls=s.d?(k===0?"ok":k===s.sel?"no":""):s.sel===k?"sel":s.out===k?"no":"";
   var b=btn(cls,"<span>("+(i+1)+")</span><span class='scroll'>"+q.ch[k][0]+"</span>",function(){s.sel=k;repaint(q);});b.disabled=!!s.d||s.out===k;b.setAttribute("aria-pressed",s.sel===k);g.append(b);});
  c.append(g);
  if(s.d)c.append(s.sel===0?fb("ok","<b>Correct.</b> "+ex(q)):fb("no","<b>Incorrect.</b> "+q.ch[s.sel][1]+"<br><b>The correct choice is ("+(ord.indexOf(0)+1)+").</b> "+ex(q)));
  else if(s.out!=null)c.append(fb("no","<b>Incorrect.</b> "+q.ch[s.out][1]+AGAIN));
 },
 calc:function(q,s,c){
  if(q.units.length===1)s.u=q.units[0];
  var chk=s.d?null:btn("chk","Check",function(){var v=parse(s.val);s.tip="";if(isNaN(v)){s.ask=1;repaint(q);return;}s.ask=0;
   var g=grade(v,s.val,[q.ans].concat(q.also||[]),q.sf||3,q.wide);if(g.ask){s.ask=1;s.tip=g.ask;repaint(q);return;}s.n=(s.n||0)+1;s.nOk=g.ok;s.uOk=s.u===q.unit;s.slip="";if(!s.nOk)(q.slips||[]).forEach(function(x){if(!s.slip&&Math.abs(v-x[0])<=Math.abs(x[0])*0.012)s.slip=x[1];});
   if(s.nOk&&s.uOk){s.d=1;s.pts=credit(s.n);s.m2="ok";}else if(s.n>=2){s.d=1;s.m2="shown";}else s.m2="no";repaint(q);});
  if(chk)chk.disabled=!(s.val&&s.val.trim()&&s.u);head(q,c,chk);
  c.append(el("div","ins",q.units.length>1?"Type the number and choose the unit.":"Type the number."));var r=numberRow(q,s,chk,q.units);r.style.marginTop="8px";c.append(r);
  numberFeedback(q,s,c,q.hint,q.show,ex(q));
 },
 setup:function(q,s,c){
  if(!s.f)s.f=[];for(var i=0;i<q.n;i++)if(!s.f[i])s.f[i]=q.pre?{ua:solution(q)[i][0],ub:solution(q)[i][1]}:{};
  function full(){return s.f.every(function(f){return f.a&&f.a.trim()&&f.b&&f.b.trim()&&f.ua&&f.ub;});}
  var chk=null;
  if(!s.d1)chk=btn("chk","Check",function(){
   if(readFactors(q,s).some(function(f){return !(f.v1>0&&f.v2>0);})){s.ask=1;repaint(q);return;}s.ask=0;
   s.ed=0;var r=checkSetup(q,s);s.n1=(s.n1||0)+1;s.bad=r.bad;s.msg=r.msg;
   if(r.ok){s.d1=1;s.p1=credit(s.n1);s.m1="ok";}else if(s.n1>=2){s.d1=1;s.p1=0;s.m1="shown";}else s.m1="no";repaint(q);});
  else if(!s.d)chk=btn("chk","Check",function(){var v=parse(s.val);s.tip="";if(isNaN(v)){s.ask=1;repaint(q);return;}s.ask=0;
   var g=grade(v,s.val,answers(q,s),keep(q.given[0]),function(){return wideAnswers(q,s);});if(g.ask){s.ask=1;s.tip=g.ask;repaint(q);return;}s.n2=(s.n2||0)+1;
   s.nOk=g.ok;s.uOk=s.u===q.want;s.slip=!s.nOk&&powerSlip(v,answer(q))?"The digits are correct, but the power of 10 is not. Check how you entered "+M(sci(NA,3))+" in your calculator.":"";
   if(s.nOk&&s.uOk){s.d=1;s.pts=s.p1+credit(s.n2);s.m2="ok";}else if(s.n2>=2){s.d=1;s.pts=s.p1;s.m2="shown";}else s.m2="no";repaint(q);});
  if(chk)chk.disabled=s.d1?!(s.val&&s.val.trim()&&s.u):!full()||s.m1==="no"&&!s.ed;head(q,c,chk);
  c.append(el("div","stepn","<span>1</span> "+(q.pre?"Type the number that goes with each unit in the conversion factor.":q.n>1?"Fill in each conversion factor so that the units cancel.":"Fill in the conversion factor so that the units cancel.")));
  if(s.m1==="shown"){var w0=el("div","work");w0.append(el("div","scroll",worked(q)));c.append(w0);}
  else{
   var w=el("div","work");w.append(el("span","m giv",q.given[0]+" "+unitHtml(q.given[1])));
   s.f.slice(0,q.n).forEach(function(f,i){
    var b=el("span","ff"+(s.d1?" ok":s.m1==="no"&&!s.ed?s.bad.indexOf(i)>=0?" no":" ok":""));
    [["a","ua","top"],["b","ub","bottom"]].forEach(function(k,j){
     function on(){s.ed=1;s.ask=0;chk.disabled=!full();save();c.querySelectorAll(".ff").forEach(function(x){x.classList.remove("ok","no");});}
     var r=el("span"),v=box(f[k[0]],"Conversion factor "+(i+1)+", "+k[2]+" number",function(x){f[k[0]]=x;on();}),u=el("select");
     u.setAttribute("aria-label","Conversion factor "+(i+1)+", "+k[2]+" unit");u.innerHTML='<option value="">Unit</option>'+q.units.map(function(x){var p=unitOf(x);return'<option value="'+x+'">'+p.k+" "+uni(p.f)+"</option>";}).join("");
     if(q.units.some(function(x){return x.length>13;}))u.style.width="178px";u.value=f[k[1]]||"";u.onchange=function(){f[k[1]]=u.value;on();};v.disabled=!!s.d1;u.disabled=!!(s.d1||q.pre);enter(v,chk);r.append(v,u);b.append(r);if(!j)b.append(el("i"));});
    var g=el("span","fac");g.append(el("span","m","\u00d7"),b);w.append(g);});
   w.append(el("span","m","= ? "+unitHtml(q.want)));c.append(w);
   if(!s.d1&&/atoms|molecules/.test(q.units.join()))c.append(el("div","ins",POWERS));
  }
  if(s.ask&&!s.d1)c.append(fb("ask","Type only a number in each number box."));
  else if(s.m1==="ok")c.append(fb("ok","<b>Correct setup.</b> The units cancel to leave "+M(unitHtml(q.want))+"."));
  else if(s.m1==="shown")c.append(fb("no","<b>Incorrect.</b> "+s.msg+" The correct setup is now shown above. Use it to calculate the answer."));
  else if(s.m1==="no")c.append(fb("no","<b>Incorrect.</b> "+s.msg+" Change the setup and try once more."));
  if(!s.d1){s.ed=s.m1==="no"?s.ed:0;return;}
  c.append(el("div","stepn","<span>2</span> Calculate the answer. Type the number and choose the unit."));
  c.append(numberRow(q,s,chk,q.units));
  numberFeedback(q,s,c,"Multiply by every number on the top, and divide by every number on the bottom.",num(answer(q),q.sf||3)+" "+unitHtml(q.want),"<div class='scroll'>"+worked(q,1)+"</div>"+(q.ex||""));
 },
 balance:function(q,s,c){
  if(!s.c)s.c=q.ans.map(function(){return "";});
  function full(){return s.c.every(function(x){return x.trim();});}
  var all=q.left.concat(q.right);
  var chk=s.d?null:btn("chk","Check",function(){
   var v=s.c.map(parse);if(v.some(function(x){return !(x>0);})){s.ask="Type a number in every box. If there is 1 molecule, type 1.";repaint(q);return;}
   var r=v.map(function(x,i){return x/q.ans[i];}),bal=r.every(function(x){return Math.abs(x-r[0])<1e-6;});
   if(bal&&Math.abs(r[0]-1)>1e-6){s.ask="The atoms are balanced. Now write the coefficients as the smallest whole numbers.";repaint(q);return;}
   s.ask="";s.n=(s.n||0)+1;s.msg="";
   if(!bal){var L={},R={};q.left.forEach(function(f,i){var a=atoms(f);for(var e in a)L[e]=(L[e]||0)+a[e]*v[i];});q.right.forEach(function(f,i){var a=atoms(f);for(var e in a)R[e]=(R[e]||0)+a[e]*v[i+q.left.length];});
    for(var e in L)if(!s.msg&&Math.abs(L[e]-R[e])>1e-6)s.msg="Count the "+ELN[e]+" atoms. There "+(L[e]===1?"is ":"are ")+L[e]+" on the left and "+R[e]+" on the right.";}
   if(bal){s.d=1;s.pts=credit(s.n);s.m="ok";}else if(s.n>=2){s.d=1;s.m="shown";}else s.m="no";s.ed=0;repaint(q);});
  if(chk)chk.disabled=!full()||s.m==="no"&&!s.ed;head(q,c,chk);
  var w=el("div","eqn");all.forEach(function(f,i){if(i===q.left.length)w.append(el("span","m","\u2192"));else if(i)w.append(el("span","m","+"));
   var b=box(s.c[i],"Coefficient of "+f,function(x){s.c[i]=x;s.ed=1;s.ask="";chk.disabled=!full();save();count();});b.disabled=!!s.d;if(s.m==="ok"||(s.m==="no"||s.m==="shown")&&!s.ed)b.className=s.m==="ok"?"ok":"no";enter(b,chk);var g=el("span");g.append(b,el("span","m",fm(f)));w.append(g);});c.append(w);
  /* the atom counter. A formula without a coefficient counts once, as it does in an equation */
  var ct=q.count==null?q.level==="Easy":q.count,els=[],box2=ct?el("div","scroll acount"):null;if(ct){all.forEach(function(f){for(var e in atoms(f))if(els.indexOf(e)<0)els.push(e);});c.append(box2);}
  function side(e,a,z){var t=0;all.slice(a,z).forEach(function(f,i){var x=(s.c[a+i]||"").trim(),n=x?parse(x):1;t+=(atoms(f)[e]||0)*n;});return isNaN(t)?"\u2014":Number(t.toFixed(3));}
  function count(){if(!ct)return;var L=q.left.length;box2.innerHTML='<table class="dt"><tr><th>Atoms</th>'+els.map(function(e){return"<th>"+M(e)+"</th>";}).join("")+"</tr>"+[["Left side",0,L],["Right side",L,all.length]].map(function(r){return"<tr><td><b>"+r[0]+"</b></td>"+els.map(function(e){return"<td>"+side(e,r[1],r[2])+"</td>";}).join("")+"</tr>";}).join("")+"</table>";}
  count();
  if(s.ask)c.append(fb("ask",s.ask));
  else if(s.m==="ok")c.append(fb("ok","<b>Correct.</b> "+ex(q)));
  else if(s.m==="shown")c.append(fb("no","<b>Incorrect.</b> "+s.msg+" The balanced equation is "+M(all.map(function(f,i){return(i===q.left.length?"\u2192 ":i?"+ ":"")+(q.ans[i]>1?q.ans[i]:"")+fm(f);}).join(" "))+". "+ex(q)));
  else if(s.m==="no")c.append(fb("no","<b>Incorrect.</b> "+s.msg+AGAIN));
 },
 model:function(q,s,c){
  var P=window.AS&&AS.PBOX,chk=s.d||!P?null:btn("chk","Check",function(){
   var r=AS.PBOX.grade(q.q,s.dr||AS.PBOX.startOf(q.q));if(r.wait){s.m="ask";s.msg=r.msg;repaint(q);return;}
   s.n=(s.n||0)+1;s.msg=r.msg||"";s.ed=0;if(r.ok){s.d=1;s.pts=2*credit(s.n);s.m="ok";}else if(s.n>=2){s.d=1;s.m="shown";}else s.m="no";repaint(q);});
  if(chk)chk.disabled=s.m==="no"&&!s.ed;head(q,c,chk);
  if(!P){c.append(fb("ask","The drawing board did not load. Refresh the page to try again."));return;}
  if(s.d){var pic=s.m==="ok"?s.dr:AS.PBOX.build(q.q);c.append(el("div","show",AS.PBOX.figure(pic,q.q,{w:820,label:s.m==="ok"?"Your model":"A correct model"})));}
  else{var h=el("div","pad");c.append(h);requestAnimationFrame(function(){AS.PBOX.pad(h,{q:q.q,state:s.dr,onChange:function(x){s.dr=x;s.ed=1;chk.disabled=false;save();var f=c.querySelector(".fb");if(f&&s.m==="ask")f.remove();}});});}
  if(s.m==="ask")c.append(fb("ask",s.msg));
  else if(s.m==="ok")c.append(fb("ok","<b>Correct.</b> "+ex(q)));
  else if(s.m==="shown")c.append(fb("no","<b>Incorrect.</b> "+s.msg+" A correct model is shown above. "+ex(q)));
  else if(s.m==="no")c.append(fb("no","<b>Incorrect.</b> "+s.msg+AGAIN));
 },
 formula:function(q,s,c){
  var list=[].concat(q.ans),chk=s.d?null:btn("chk","Check",function(){
   var a=readFormula(s.val,list[0]);if(!a){s.ask=1;repaint(q);return;}s.ask=0;s.n=(s.n||0)+1;s.msg="";
   if(list.some(function(f){return sameFormula(a,atoms(f));})){s.d=1;s.pts=credit(s.n);s.m="ok";s.val=uni(String(s.val).replace(/[\u2080-\u2089]/g,function(d){return d.charCodeAt(0)-0x2080;}));if(!/[A-Z]/.test(s.val))s.val=uni(list.filter(function(f){return sameFormula(a,atoms(f));})[0]);}
   else{(q.slips||[]).forEach(function(x){if(!s.msg&&sameFormula(a,atoms(x[0])))s.msg=x[1];});if(!s.msg)s.msg=formulaHint(a,atoms(list[0]))||q.hint;if(s.n>=2){s.d=1;s.m="shown";}else s.m="no";}repaint(q);});
  if(chk)chk.disabled=!(s.val&&s.val.trim());head(q,c,chk);
  c.append(el("div","ins","Type the formula. The subscripts form as you type."));
  var a=el("div","ans"),i=el("input");i.type="text";i.autocomplete="off";i.spellcheck=false;i.setAttribute("autocapitalize","off");i.setAttribute("aria-label","Formula");i.placeholder="Formula";i.value=s.val||"";i.disabled=!!s.d;i.style.width="180px";
  i.oninput=function(){var end=i.selectionStart===i.value.length,p=i.value.replace(/([A-Za-z)\u2080-\u2089])(\d+)/g,function(_,x,n){return x+uni(n);});if(p!==i.value){i.value=p;if(end)i.setSelectionRange(p.length,p.length);}s.val=i.value;if(chk)chk.disabled=!s.val.trim();save();};
  if(s.d||s.m==="no")i.className=s.m==="ok"?"ok":"no";enter(i,chk);a.append(i);a.style.marginTop="8px";c.append(a);
  if(s.ask)c.append(fb("ask","Type a formula with element symbols and subscripts, such as H\u2082O."));
  else if(s.m==="ok")c.append(fb("ok","<b>Correct.</b> "+ex(q)));
  else if(s.m==="shown")c.append(fb("no","<b>Incorrect.</b> "+s.msg+" The answer is "+M(fm(list[0]))+". "+ex(q)));
  else if(s.m==="no")c.append(fb("no","<b>Incorrect.</b> "+s.msg+AGAIN));
 },
 write:function(q,s,c){
  head(q,c);var w=el("div","wr"),t=el("textarea");t.value=s.txt||"";t.setAttribute("aria-label","Your answer");t.placeholder="Write your answer here.";
  var b=s.d?null:btn("chk","Compare with a sample answer",function(){s.d=1;repaint(q);});
  function ready(){return (s.txt||"").trim().split(/\s+/).length>=8;}
  t.oninput=function(){s.txt=t.value;if(b)b.disabled=!ready();save();};w.append(t);if(b){b.disabled=!ready();b.style.marginTop="8px";w.append(b);}c.append(w);
  if(!s.d)c.append(el("div","ins","Write your answer first. Then the sample answer opens."));
  else c.append(el("div","key","<p><b>A complete answer has each of these parts:</b></p><ul>"+q.parts.map(function(p){return"<li>"+p+"</li>";}).join("")+"</ul><p style='margin-top:12px'><b>Sample answer:</b> "+q.sample+"</p><p style='margin:0'>Compare your answer with each part. You can change your answer above.</p>"));
 },
 table:function(q,s,c){
  if(!s.v)s.v={};if(!s.k)s.k={};
  var B=boxes(q);
  function full(){return B.every(function(b){return s.k[b.id]||(s.v[b.id]||"").trim();});}
  var chk=s.d?null:btn("chk","Check",function(){
   var J={},ask="";B.forEach(function(b){if(s.k[b.id])return;J[b.id]=judge(b.c,s.v[b.id]);if(J[b.id].ask&&!ask){ask=J[b.id].ask;s.at=b.id;}});
   if(ask){s.ask=ask;repaint(q);return;}
   s.ask="";s.at="";s.n=(s.n||0)+1;s.msg=[];s.ed=0;
   B.forEach(function(b){var j=J[b.id];if(!j)return;if(j.ok){s.k[b.id]=credit(s.n)||SECOND_TRY;if(j.as)s.v[b.id]=j.as;}else if(j.msg&&s.msg.indexOf(j.msg)<0&&s.msg.length<2)s.msg.push(j.msg);});
   var left=B.filter(function(b){return !s.k[b.id];}).length;
   if(!left||s.n>=2){s.d=1;s.pts=tablePts(q,s.k);s.m=left?"shown":s.n===1?"ok":"ok2";}else s.m="no";
   repaint(q);});
  if(chk)chk.disabled=!full()||s.m==="no"&&!s.ed;head(q,c,chk);
  if(q.ins!=="")c.append(el("div","ins",q.ins||"Type your answers in the table."));
  function place1(id,x,say){
   var o=el("span","bx"),k=s.k[id],bad=!k&&s.m&&s.m!=="ok"&&!s.ed,v=box(s.v[id],say,function(y){s.v[id]=y;if(s.m==="no"&&!s.ed){s.ed=1;c.querySelectorAll("input.no").forEach(function(z){z.classList.remove("no");});}if(s.ask){s.ask="";s.at="";var f=c.querySelector(".fb.ask");if(f)f.remove();v.classList.remove("ask");}if(chk)chk.disabled=!full();save();});
   if(x.k==="formula"||x.k==="ion"){v.setAttribute("autocapitalize","off");var on=v.oninput;v.oninput=function(){var end=v.selectionStart===v.value.length,p=x.k==="ion"?ionType(v.value):subType(v.value);if(p!==v.value){v.value=p;if(end)v.setSelectionRange(p.length,p.length);}on();};}
   v.disabled=!!(s.d||k);if(k)v.className="ok";else if(bad)v.className="no";else if(s.at===id)v.className="ask";
   if(x.w)v.style.width=x.w+"px";enter(v,chk);o.append(v);if(s.d&&!k)o.append(el("span","was",shown(x)));return o;}
  var w=el("div","scroll ftw"),t=el("table","ft"+(q.head?" side":"")+(q.cols.length?"":" plain")),r0=el("tr");
  if(q.cols.length){q.cols.forEach(function(h){r0.append(el("th","",h));});t.append(r0);}
  q.rows.forEach(function(row,i){var tr=el("tr");row.forEach(function(x,j){
   if(typeof x!=="object"){tr.append(el(j||!q.head?"td":"th","",x));return;}
   var id=i+"-"+j,td=el("td"),say=strip(q.cols[j]||"Answer")+(typeof row[0]==="string"?", "+strip(row[0]):"");
   if(x.t){td.innerHTML=x.t.replace(/\{(\d)\}/g,'<i data-b="$1"></i>');td.className="mix";x.b.forEach(function(y,n){td.querySelector('[data-b="'+n+'"]').replaceWith(place1(id+"-"+n,y,say+", box "+(n+1)));});}
   else td.append(place1(id,x,say));
   tr.append(td);});t.append(tr);});
  w.append(t);c.append(w);
  var m=(s.msg||[]).join(" ");
  if(s.ask)c.append(fb("ask",s.ask));
  else if(s.d)c.append(fb(s.m==="shown"?"no":"ok",(s.m==="shown"?"<b>Not all of the answers are correct.</b> "+m+" The correct answers are shown in red. ":"<b>Correct.</b> ")+ex(q)));
  else if(s.m==="no")c.append(fb("no","<b>The boxes in red are incorrect.</b> "+m+AGAIN));
 },
 dot:function(q,s,c){drawing(q,s,c,{on:window.AS&&AS.DOT,
  grade:function(){var x=s.dr;if(!x||!x.atoms||!x.atoms.length)return{wait:1,msg:"Draw your answer on the board first."};return AS.DOT.check(x,q.q);},
  show:function(h,mine){dotPicture(h,mine?s.dr:dotAnswer(q));},
  pad:function(h,on){h.classList.add("ldb");var p=AS.DOT.pad(h,{state:s.dr,onChange:on});if(s.m==="no"&&!s.ed&&(s.bad||[]).length)p.say("bad","The part to look at is marked in red.",s.bad);}});},
 build:function(q,s,c){drawing(q,s,c,{on:window.AS&&AS.BUILD,word:q.q.type==="bohr"?"model":"equation",
  grade:function(){return s.dr?AS.BUILD.grade(q.q,s.dr,q.lv):{wait:1,msg:q.q.type==="bohr"?"Add particles to the model first.":"Write the equation first."};},
  show:function(h,mine){h.innerHTML=AS.BUILD.figure(mine?s.dr:AS.BUILD.build(q.q,q.lv),q.q,q.lv);h.classList.add("bld");},
  pad:function(h,on){AS.BUILD.pad(h,{q:q.q,state:s.dr,onChange:on,level:q.lv});}});},
 task:function(q,s,c){var X=window.AS&&AS.SHELL,W={ions:"model",sort:"answer",rank:"answer",light:"diagram",flow:"flowchart"};drawing(q,s,c,{on:X,word:W[q.q.type]||"answer",
  grade:function(){var r=X.grade(q.q,s.dr||undefined,q.lv);if(!r.ok&&s.n&&r.look)r.msg+=" "+r.look;r.msg=X.rich(r.msg);return r;},
  show:function(h,mine){h.innerHTML=X.figure(mine?s.dr:X.build(q.q,q.lv),q.q,q.lv);h.classList.add("ldb");},
  pad:function(h,on){h.classList.add("ldb");var p=X.pad(h,{q:q.q,state:s.dr,onChange:on,level:q.lv});if(s.m==="no"&&!s.ed&&(s.bad||[]).length)p.say("bad","The part to look at is marked in red.",s.bad);}});},
 graph:function(q,s,c){
  var P=window.AS&&AS.GRAPH,api=null,of=maxPts(q),chk=s.d||!P?null:btn("chk","Check",function(){
   if(api)s.dr=api.value();if(!s.dr||!(s.dr.pts||[]).length&&!(s.dr.sc&&(s.dr.sc.x||s.dr.sc.y))){s.ask=1;repaint(q);return;}
   var r=AS.GRAPH.grade(q.q,s.dr);s.ask=0;s.n=(s.n||0)+1;s.ed=0;s.rows=r.rows.map(function(x){return[x.name,x.ok?1:0,x.say];});
   if(s.n===1)s.p1=r.score;if(r.score>=of||s.n>=2){s.d=1;s.pts=s.n===1?r.score:s.p1+Math.max(0,r.score-s.p1)*SECOND_TRY;s.m=r.score>=of?"ok":"shown";}else s.m="no";repaint(q);});
  if(chk)chk.disabled=s.m==="no"&&!s.ed;head(q,c,chk);
  if(!P){c.append(fb("ask","The graph did not load. Refresh the page to try again."));return;}
  var h=el("div","pad"),o={},k;c.append(h);for(k in q.q)o[k]=q.q[k];o.check=false;o.onChange=function(v){if(s.d)return;s.dr=v;s.ed=1;s.ask=0;chk.disabled=false;save();};
  requestAnimationFrame(function(){api=AS.GRAPH.build(h,o);if(s.dr)api.set(s.dr);if(s.d){h.inert=true;h.classList.add("still");if(s.m==="shown")api.grade(true);}});
  function list(){return "<ul>"+s.rows.map(function(x){return "<li>"+(x[1]?"\u2713 ":"<b>\u2717</b> ")+"<b>"+x[0]+":</b> "+x[2]+"</li>";}).join("")+"</ul>";}
  if(s.ask)c.append(fb("ask","Plot your points on the graph first."));
  else if(s.m==="ok")c.append(fb("ok","<b>Correct.</b> "+ex(q)));
  else if(s.m==="shown")c.append(fb("no","<b>"+s.rows.filter(function(x){return x[1];}).length+" of "+of+" parts are correct.</b>"+list()+ex(q)));
  else if(s.m==="no")c.append(fb("no","<b>"+s.rows.filter(function(x){return x[1];}).length+" of "+of+" parts are correct.</b>"+list()+AGAIN));
 }
};
/* a question answered on a drawing board. A drawing that is not finished gets a prompt, which does not use up a try */
function drawing(q,s,c,D){
 var chk=s.d||!D.on?null:btn("chk","Check",function(){
  var r=D.grade();if(r.wait||r.almost){s.m="ask";s.msg=r.msg;repaint(q);return;}
  s.n=(s.n||0)+1;s.msg=r.msg||"";s.bad=r.bad||[];s.ed=0;if(r.ok){s.d=1;s.pts=maxPts(q)*credit(s.n);s.m="ok";}else if(s.n>=2){s.d=1;s.m="shown";}else s.m="no";repaint(q);});
 if(chk)chk.disabled=s.m==="no"&&!s.ed;head(q,c,chk);
 if(!D.on){c.append(fb("ask","The drawing board did not load. Refresh the page to try again."));return;}
 var h=el("div",s.d?"pad still":"pad");
 if(s.d){c.append(el("div","ins","<b>"+(s.m==="ok"?"Your ":"A correct ")+(D.word||"drawing")+"</b>"));h.inert=true;}c.append(h);
 requestAnimationFrame(function(){if(s.d)D.show(h,s.m==="ok");else D.pad(h,function(x){s.dr=x;s.ed=1;chk.disabled=false;save();var f=c.querySelector(".fb.ask");if(f)f.remove();});});
 if(s.m==="ask")c.append(fb("ask",s.msg));
 else if(s.m==="ok")c.append(fb("ok","<b>Correct.</b> "+ex(q)));
 else if(s.m==="shown")c.append(fb("no","<b>Incorrect.</b> "+s.msg+" A correct "+(D.word||"drawing")+" is shown above. "+ex(q)));
 else if(s.m==="no")c.append(fb("no","<b>Incorrect.</b> "+s.msg+AGAIN));
}
/* one correct Lewis structure. The attraction in q.imf joins the closest pair of atoms that fits */
function dotAnswer(q){
 var d=AS.DOT.build(q.q.want,q.at,q.q.delta),w=q.q.imf,best=null,k=d.atoms.length/2;
 if(w)d.atoms.forEach(function(a,i){d.atoms.forEach(function(b,j){if(i<k&&j>=k&&(a.s===w[0]&&b.s===w[1]||a.s===w[1]&&b.s===w[0])){var x=Math.hypot(a.x-b.x,a.y-b.y);if(!best||x<best[0])best=[x,a.id,b.id];}});});
 if(best)d.cons.push({id:d.n++,k:"imf",p:[{a:best[1]},{a:best[2]}],c:0});return d;}
/* the drawing alone, cut out of the board and centered. The board stays hidden, because it listens for changes in its size */
function dotPicture(h,d){
 h.classList.add("ldb");var o=el("div"),v;h.append(o);AS.DOT.pad(o,{state:d});v=o.querySelector(".ldb-svg");var b=v.getBBox(),g=v.cloneNode(true),P=14;
 g.removeAttribute("tabindex");g.setAttribute("role","img");g.setAttribute("aria-label","Lewis drawing");g.setAttribute("viewBox",[b.x-P,b.y-P,b.width+2*P,b.height+2*P].join(" "));
 g.setAttribute("style","display:block;margin:0 auto;height:auto;width:"+Math.round(b.width+2*P)+"px;max-width:100%");o.hidden=true;h.append(g);}
/* ---- tables that students fill in ---- */
function strip(h){return String(h).replace(/<[^>]+>/g,"");}
function boxes(q){var o=[];q.rows.forEach(function(r,i){r.forEach(function(x,j){if(x.t)x.b.forEach(function(y,k){o.push({id:i+"-"+j+"-"+k,c:y});});else if(typeof x==="object")o.push({id:i+"-"+j,c:x});});});return o;}
/* an isotope symbol with a box, or a value, for the mass number, the atomic number and the charge. Leave out z or c to leave out that place */
function nuc(sym,a,z,c){var b=[],h=function(x){if(typeof x!=="object")return x;x.w=0;b.push(x);return "{"+(b.length-1)+"}";},t='<span class="nuc"><span class="az"><span>'+h(a)+"</span>"+(z==null?"":"<span>"+h(z)+"</span>")+'</span><span class="el">'+h(sym)+"</span>"+(c==null?"":'<span class="q">'+h(c)+"</span>")+"</span>";return b.length?{t:t,b:b}:t;}
function chg(n){return n===0?"0":(Math.abs(n)>1?Math.abs(n):"")+(n>0?"+":"\u2212");}
/* full points for every box on the first try. A box corrected on the second try earns half. Rounded to the nearest half point */
function tablePts(q,k){var B=boxes(q);return Math.round(maxPts(q)*B.reduce(function(a,b){return a+(k[b.id]||0);},0)/B.length*2)/2;}
function shown(c){var a=c.show||[].concat(c.ans)[0];return c.k==="formula"?M(fm(a)):c.k==="ion"?M(ionType(a)):c.k==="chg"?M(chg(Number(a))):c.k==="num"||c.k==="int"?M(String(a).replace("-","\u2212")):a;}
function subType(v){return v.replace(/([A-Za-z)\u2080-\u2089])(\d+)/g,function(_,x,n){return x+uni(n);});}
/* Ca2+, Ca^2+ and Ca+2 all turn into Ca²⁺ */
function ionType(v){return v.replace(/^\s*([A-Za-z]{1,2})\s*\^?\s*(\d?)\s*([+\-\u2212])$/,function(_,e,n,q){return e+(n?SUP[n]:"")+(q==="+"?"\u207a":"\u207b");}).replace(/^([A-Za-z]{1,2})([\u207a\u207b])(\d)$/,function(_,e,q,n){return e+(n==="1"?"":SUP[n])+q;}).replace("\u00b9\u207a","\u207a").replace("\u00b9\u207b","\u207b");}
function plain(v){return String(v).toLowerCase().replace(/[\u2212\u2013\u2010\u2011]/g,"-").replace(/\s*\(\s*/g," (").replace(/\s*\)\s*/g,") ").replace(/[.,;]/g,"").replace(/\s+/g," ").trim();}
function dist(a,b){var p=[],i,j,l;for(j=0;j<=b.length;j++)p[j]=j;for(i=1;i<=a.length;i++){l=i-1;p[0]=i;for(j=1;j<=b.length;j++){var x=Math.min(p[j]+1,p[j-1]+1,l+(a[i-1]===b[j-1]?0:1));l=p[j];p[j]=x;}}return p[b.length];}
/* a misspelled word gets a prompt. A different ending or prefix is a different substance, so it is a mistake */
function ending(w){var m=/(ide|ine|ite|ate|ium|ygen|gen)$/.exec(w);return m?m[0]:"";}
function prefix(w){var m=/^(mon|di|tri|tetr|pent|hex|hept|oct|non|dec|cat|an|pro|neu|ele|endo|exo|phys|chem)/.exec(w);return m?m[0]:"";}
function nearly(v,a){v=v.split(" ");a=a.split(" ");if(v.length!==a.length)return false;var off=0;return a.every(function(w,i){var x=v[i];if(x===w)return true;if(w[0]==="("||w.length<5||/\d/.test(w+x))return false;off++;return ending(x)===ending(w)&&(prefix(x)===prefix(w)||!prefix(x)&&x.length===w.length)&&dist(x,w)<=(w.length>8?2:1);})&&off>0;}
/* c: {k: kind, ans: the answer or [several], slips: [[wrong value, hint], ...], hint}. Kinds: int, num (sf: figures, also: other right values), chg (a charge: 2+, +2, or + for 1+), text, formula, ion (one atom) */
function judge(c,v){
 var L=[].concat(c.ans),n,g,a,t,i,msg="";v=String(v||"").trim();
 function slip(f){(c.slips||[]).forEach(function(x){if(!msg&&f(x[0]))msg=x[1];});return{ok:false,msg:msg||c.hint||""};}
 if(c.k==="chg"){t=v.replace(/\s/g,"").replace(/[\u2212\u2013]/g,"-").replace(/^([+-])$/,"1$1").replace(/^0[+-]?$|^neutral$/i,"0");
  if(/^[1-9]$/.test(t)&&Math.abs(L[0])==t)return{ask:"Write the sign of the charge, too, such as 2+ or 2\u2212."};
  t=t.replace(/^(\d)([+-])$/,"$2$1");n=Number(t);if(!t||isNaN(n))return{ask:"Type a charge in the box marked in orange, such as 2+ or 2\u2212. If there is no charge, type 0."};
  return n===Number(L[0])?{ok:true,as:chg(n)}:slip(function(x){return x===n;});}
 if(c.k==="int"||c.k==="num"){
  n=parse(v.replace(/^\+/,"").replace(/^(\d+)([+\-\u2212])$/,"$2$1").replace(/^\+/,"").replace(/%$/,""));if(isNaN(n))return{ask:"Type only a number in the box marked in orange."};
  if(c.k==="int")return n===Number(L[0])?{ok:true}:slip(function(x){return x===n;});
  g=grade(n,v.replace(/%$/,""),L.concat(c.also||[]).map(Number),c.sf||3);if(g.ok)return g;if(g.ask)return g;return slip(function(x){return Math.abs(n-x)<=Math.abs(x)*0.012;});}
 if(c.k==="formula"){if(c.caps&&v&&!/[A-Z]/.test(v))return{ask:"Capital and lowercase letters matter here. Begin each element symbol with a capital letter."};a=readFormula(v,L[0]);if(!a)return{ask:"Type a formula with element symbols and subscripts in the box marked in orange, such as H\u2082O."};
  if(L.some(function(f){return sameFormula(a,atoms(f));})){t=String(v).replace(/[\u2080-\u2089]/g,function(d){return d.charCodeAt(0)-0x2080;}).replace(/\s/g,"");return{ok:true,as:uni(/[A-Z]/.test(t)?t:L[0])};}
  g=slip(function(x){return sameFormula(a,atoms(x));});if(!msg)g.msg=formulaHint(a,atoms(L[0]))||c.hint||"";return g;}
 if(c.k==="ion"){t=ionType(v);if(!/[\u207a\u207b]$/.test(t)&&L.some(function(x){return ionType(x).replace(/[^A-Za-z]/g,"").toLowerCase()===t.toLowerCase();}))return{ok:false,msg:"An ion has a charge. Write it after the symbol."};
  return L.some(function(x){return ionType(x).toLowerCase()===t.toLowerCase();})?{ok:true,as:ionType(L[0])}:slip(function(x){return ionType(x).toLowerCase()===t.toLowerCase();});}
 t=plain(v);if(L.some(function(x){return plain(x)===t;}))return{ok:true};
 var s1=slip(function(x){return plain(x)===t;});if(msg)return s1;
 if(L.some(function(x){return nearly(t,plain(x));}))return{ask:"Check the spelling in the box marked in orange."};
 return s1;
}
/* what a student typed as a formula: {element: atoms}, or null. Lowercase letters are read as the elements in the answer */
function readFormula(v,want){
 v=String(v||"").replace(/[\u2080-\u2089]/g,function(d){return d.charCodeAt(0)-0x2080;}).replace(/\s/g,"");if(!v)return null;
 var known=Object.keys(atoms(want)).sort(function(a,b){return b.length-a.length;});
 if(!/[A-Z]/.test(v)){var o="",r=v,k;while(r){k=known.filter(function(e){return r.toLowerCase().indexOf(e.toLowerCase())===0;})[0];if(k){o+=k;r=r.slice(k.length);}else if(/^[\d()]/.test(r)){o+=r[0];r=r.slice(1);}else return null;}v=o;}
 if(!/^(?:\((?:[A-Z][a-z]?\d*)+\)\d*|[A-Z][a-z]?\d*)+$/.test(v))return null;
 return atoms(v);
}
function sameFormula(a,b){var k=Object.keys(a);return k.length===Object.keys(b).length&&k.every(function(e){return a[e]===b[e];});}
function formulaHint(a,w){
 var k=Object.keys(w),miss=k.filter(function(e){return !a[e];}),extra=Object.keys(a).filter(function(e){return !w[e];});
 if(extra.length)return "The compound does not contain "+M(extra[0])+". Check the element symbols.";
 if(miss.length)return "The formula needs a symbol for every element in the compound. "+M(miss[0])+" is missing.";
 return "";
}
function powerSlip(v,a){if(!v)return false;var r=v/a,k=Math.round(Math.log10(Math.abs(r)));return k!==0&&Math.abs(r/Math.pow(10,k)-1)<0.02;}
function numberFeedback(q,s,c,hint,answer,explain){
 if(s.ask)c.append(fb("ask",s.tip||"Type only a number, such as 0.25 or 1.5 x 10^4."));
 else if(s.d)c.append(fb(s.m2==="ok"?"ok":"no",(s.m2==="ok"?"<b>Correct.</b> ":"<b>Incorrect.</b> The answer is "+M(answer)+". ")+explain));
 else if(s.m2==="no"||s.m2==="edit")c.append(fb("no","<b>Incorrect.</b> "+(!s.nOk?(s.uOk?"The unit is correct. ":"Check both the number and the unit. ")+(s.slip||hint):"The number is correct. Check the unit.")+AGAIN));
}

/* ---- finish ---- */
function newNumbers(){S.set=(S.set+1)%3;S.qs={};S.try++;S.q={};build();go(1);}
/* only the missed questions start over, each with new numbers. The rest keep their points. */
function redoMissed(){var m=missed();if(!m.length)return;m.forEach(function(q){var t=S.qs[q.id];S.qs[q.id]=((t==null?S.set:t)+1)%3;delete S.q[q.id];});S.try++;build();openQ(m[0].id);}
function openQ(id){var q=Q.filter(function(x){return x.id===id;})[0];if(!q)return;go(q.part);var c=document.getElementById("c-"+id);if(c)c.scrollIntoView({block:"center"});}
function pct(){return Math.round(total()/possible()*100);}
function finish(){
 var c=el("div","card"),miss=Q.filter(function(q){return!qDone(q);}),m=missed();
 c.append(el("div","band top0","Your Results"),el("div","score",total()+" / "+possible()+" &nbsp;("+pct()+"%)"));
 if(miss.length){var w=el("div","warn","<b>Not finished:</b> ");miss.forEach(function(q){var b=btn("plain","Question "+n(q),function(){openQ(q.id);});b.style.margin="4px 6px 4px 0";w.append(b);});c.append(w);app.append(c);return;}
 c.append(el("div","good","<b>You finished this homework.</b> Your best score is "+S.best+" / "+possible()+". It is saved in this browser."));
 if(m.length)c.append(el("p","","<b>Missed:</b> "+m.map(function(q){return"Question "+n(q);}).join(", ")+". Redo these to raise your score, or redo the whole assignment."));
 var r=el("div","row"),b=btn("plain","Copy my results",function(){copyText(results(),function(ok){b.textContent=ok?"Copied":"Your browser blocked copying";setTimeout(function(){b.textContent="Copy my results";},2500);});});
 if(m.length)r.append(btn("plain","Redo missed questions",redoMissed));
 r.append(btn("plain","Redo all questions",newNumbers),b);c.append(r);app.append(c);
}
function results(){return document.querySelector("h1").textContent+"\nScore: "+total()+" / "+possible()+" ("+pct()+"%)\n"+new Date().toLocaleString()+"\n\n"+Q.filter(maxPts).map(function(q){return q.id+": "+qPts(q)+" / "+maxPts(q);}).join("\n");}
function copyText(t,done){
 function old(){var a=el("textarea"),ok=false;a.value=t;a.style.cssText="position:fixed;top:0;opacity:0";document.body.append(a);a.select();try{ok=document.execCommand("copy");}catch(e){}a.remove();done(ok);}
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){done(true);},old);else old();
}

/* ---- Reference Tables and calculator: windows that open over any question ---- */
var WIN={};
function toggle(k){var w=WIN[k]||(WIN[k]=k==="rt"?tables():calculator());w.hidden=!w.hidden;if(!w.hidden)whole(w);}
function whole(w){place(w,w.offsetLeft,Math.min(w.offsetTop,innerHeight-w.offsetHeight-8));}
function place(w,x,y){w.style.left=Math.max(8,Math.min(innerWidth-w.offsetWidth-8,x))+"px";w.style.top=Math.max(8,Math.min(innerHeight-60,y))+"px";}
function windowBox(id,title,x,y){
 var w=el("div","win"),h=el("div","wh","<span>"+title+"</span>");w.id=id;w.hidden=true;w.setAttribute("role","dialog");w.setAttribute("aria-label",title);h.append(btn("","Close",function(){w.hidden=true;}));w.append(h,el("div","wb"));document.body.append(w);w.style.left=x+"px";w.style.top=y+"px";
 h.onpointerdown=function(e){if(e.target.closest("button"))return;var dx=e.clientX-w.offsetLeft,dy=e.clientY-w.offsetTop;h.setPointerCapture(e.pointerId);h.onpointermove=function(m){place(w,m.clientX-dx,m.clientY-dy);};h.onpointerup=h.onpointercancel=function(){h.onpointermove=null;};};
 return w;
}
/* the tab in the bottom right corner of a window: drag it with a mouse, a finger or a pen, or use the arrow keys, to change the size */
function sizer(w){
 var g=btn("wz",'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 5L5 21M21 12L12 21M21 19L19 21"/></svg>',function(){});g.title="Drag to change the size";g.setAttribute("aria-label","Change the size of the window with the arrow keys");
 function size(a,b){w.style.width=Math.max(280,Math.min(innerWidth-w.offsetLeft-8,a))+"px";w.style.height=Math.max(240,Math.min(innerHeight-w.offsetTop-8,b))+"px";w.classList.add("sized");}
 g.onpointerdown=function(e){if(e.button)return;e.preventDefault();g.focus({preventScroll:true});var a=w.offsetWidth-e.clientX,b=w.offsetHeight-e.clientY;g.setPointerCapture(e.pointerId);g.onpointermove=function(m){size(a+m.clientX,b+m.clientY);};g.onpointerup=g.onpointercancel=function(){g.onpointermove=null;};};
 g.onkeydown=function(e){var d={ArrowLeft:[-30,0],ArrowRight:[30,0],ArrowUp:[0,-30],ArrowDown:[0,30]}[e.key];if(d){e.preventDefault();size(w.offsetWidth+d[0],w.offsetHeight+d[1]);}};
 w.append(g);
}
function tables(){
 var w=windowBox("rt","Reference Tables",16,60),b=w.lastChild,bar=el("div","wbar"),sc=el("div","rts"),im=el("img"),page=1,zoom=innerWidth<700?200:100;
 sc.tabIndex=0;sc.append(im);
 function draw(){bar.innerHTML="";bar.append("Page");[1,2,3,4].forEach(function(p){var x=btn("",p,function(){page=p;sc.scrollTop=0;draw();});x.setAttribute("aria-pressed",p===page);x.setAttribute("aria-label","Page "+p);bar.append(x);});bar.append(" Zoom");[100,150,200].forEach(function(z){var x=btn("",z+"%",function(){zoom=z;draw();});x.setAttribute("aria-pressed",z===zoom);bar.append(x);});
  im.src="ref-tables-"+page+".png";im.alt="Reference Tables for Physical Science: Chemistry, 2025 Edition, page "+page;im.style.width=zoom+"%";}
 im.onload=function(){if(!w.hidden&&!w.classList.contains("sized"))whole(w);};draw();b.append(bar,sc);sizer(w);return w;
}
/* a small expression reader, so nothing the student types is run as code */
function evaluate(t){
 t=t.replace(/10([\u207b\u2070\u00b9\u00b2\u00b3\u2074-\u2079]+)/g,function(_,s){return "10^"+s.replace(/\u207b/g,"-").replace(/[^-]/g,function(c){return SUP.indexOf(c);});}).replace(/\s|,/g,"").replace(/\u00d710\^/g,"E").replace(/\u00d7|x/gi,"*").replace(/\u00f7/g,"/").replace(/\u2212/g,"-");
 var i=0;
 function sum(){var v=prod(),o;while((o=t[i])==="+"||o==="-"){i++;var w=prod();v=o==="+"?v+w:v-w;}return v;}
 function prod(){var v=pow(),o;while((o=t[i])==="*"||o==="/"||o==="("){if(o!=="(")i++;var w=pow();v=o==="/"?v/w:v*w;}return v;}
 function pow(){var v=one();if(t[i]==="^"){i++;v=Math.pow(v,pow());}return v;}
 function one(){if(t[i]==="-"){i++;return -pow();}if(t[i]==="("){i++;var v=sum();if(t[i]===")")i++;return v;}
  var m=/^(\d+\.?\d*|\.\d+)(E-?\d+)?/i.exec(t.slice(i));if(!m)throw 0;i+=m[0].length;return Number(m[0]);}
 var v=sum();if(i<t.length||!isFinite(v))throw 0;return v;
}
function calculator(){
 var w=windowBox("calc","Calculator",innerWidth-310,90),b=w.lastChild,out=el("output"),k=el("div","keys"),i=box("","Calculation",function(){}),done=false;
 function run(){try{var v=evaluate(i.value);out.innerHTML=v!==0&&(Math.abs(v)>=1e7||Math.abs(v)<1e-3)?sci(v,6):String(Number(v.toPrecision(8)));done=true;}catch(e){out.textContent=i.value.trim()?"Check the calculation":"";}}
 function put(x){if(done&&/[\d.(]/.test(x))i.value="";done=false;i.value=pretty(i.value+x);}
 i.onkeydown=function(e){if(e.key==="Enter"){e.preventDefault();run();}else done=false;};
 ["7","8","9","(",")","4","5","6","\u00d7","\u00f7","1","2","3","+","\u2212","0",".","\u00d710\u207f","C","="].forEach(function(x){k.append(btn(x==="="?"eq":"",x,function(){if(x==="=")run();else if(x==="C"){i.value="";out.textContent="";}else put(x==="\u00d710\u207f"?" \u00d7 10^":x);}));});
 b.append(i,out,k);return w;
}

return {
 M:M,F:F,X:X,nuc:nuc,chg:chg,line:line,TIMES:TIMES,EQ:EQ,num:num,sci:sci,fm:fm,mm:mm,masses:masses,percents:percents,atoms:atoms,
 start:function(o){
  C=o;KEY=o.page+"-v1";PROG="hw:"+o.page;LAST=o.parts.length+1;app=document.getElementById("main");nav=document.getElementById("nav");
  try{S=JSON.parse(localStorage.getItem(KEY))||fresh();}catch(e){S=fresh();}
  build();if(S.stu)save();paint();
  /* links from the Homework page: #redo, #redo-missed and #q5 */
  var h=location.hash.slice(1);if(S.stu&&/^(redo|redo-missed|q\d+)$/.test(h)){try{history.replaceState(null,"",location.pathname+location.search);}catch(e){}
   if(h==="redo"&&allDone())newNumbers();else if(h==="redo-missed"&&allDone())redoMissed();else if(/^q/.test(h))openQ(h.toUpperCase());}
 },
 test:{judge:judge,dotAnswer:dotAnswer,state:function(){return S;},Q:function(){return Q;},answer:answer,solution:solution,pairOf:pairOf,answers:answers,grade:grade,keep:keep,wideAnswers:wideAnswers,checkSetup:checkSetup,parse:parse,pretty:pretty,evaluate:evaluate,openQ:openQ,rebuild:build,maxPts:maxPts}
};
})();
