/* levels.js: AS.LEVELS joins a converter game and the calculation builder (AS.CALCPAD) into one activity.
   Levels 1 to 3 are the game: cards, an outline to type in, and the setup typed from scratch. Level 4 is an empty sheet, where students write the whole calculation.
   AS.LEVELS(section, questions, key)  section = the .lab of the game, questions = a list from AS.CALCPAD.Q. Load after site.js and calc-questions.js, and call it after the game is built. */
(function(){
"use strict";
const A=window.AS; if(!A||!A.CALCPAD) return;
A.LEVELS=function(sec,questions,key){
  const seg=[...sec.querySelectorAll(".g-opts .seg")].at(-1), stage=sec.querySelector(".g-stage"); if(!seg||!stage||!questions.length) return;
  const old=[...seg.querySelectorAll("button")], label=seg.previousElementSibling, pad=document.createElement("div"), b=old[0].cloneNode(false), names=["Drag cards","Fill in","Type the setup","Write it all"];
  pad.className="lv-pad"; if(!document.getElementById("calcpad")) pad.id="calcpad"; pad.hidden=true; stage.after(pad); b.setAttribute("aria-pressed","false"); seg.append(b);
  [...old,b].forEach((x,i)=>{ x.innerHTML=`Level ${i+1}<small>${names[i]}</small>`; }); if(label&&label.matches(".ctl-label")) label.hidden=true; seg.classList.add("lv-seg"); seg.setAttribute("aria-label","Level");
  const Q=A.CALCPAD.quiz(pad,questions,{key,level:3}), other=[...sec.querySelectorAll(".how,.g-opt,.g-btns,.score-chip,.g-msg")].filter(e=>!pad.contains(e)&&!e.contains(seg));
  const set=on=>{ pad.hidden=!on; stage.hidden=on; other.forEach(e=>e.classList.toggle("lv-off",on)); };
  b.addEventListener("click",()=>{ old.forEach(x=>x.setAttribute("aria-pressed","false")); b.setAttribute("aria-pressed","true"); set(true); const h=pad.querySelector('.cb-lv [data-l="3"]'); if(h&&h.getAttribute("aria-pressed")!=="true") h.click(); });
  old.forEach(x=>x.addEventListener("click",()=>{ b.setAttribute("aria-pressed","false"); x.setAttribute("aria-pressed","true"); set(false); }));
  return Q; };
const css=document.createElement("style"); css.textContent=".lv-off,.lv-pad[hidden],.g-stage[hidden]{display:none!important}.lv-seg button{display:inline-flex;flex-direction:column;align-items:center;line-height:1.25}.lv-seg small{font-size:14px;font-weight:500}.lv-pad .cb-lv{display:none}.lv-pad{margin-top:14px}@media(max-width:560px){.s6-mmcalc{padding-left:4px!important;padding-right:4px!important}.s6-mmcalc .calc-t{width:100%!important;min-width:0!important;table-layout:auto}.s6-mmcalc .calc-t th,.s6-mmcalc .calc-t td{padding:6px 2px!important;font-size:14px;white-space:normal}.s6-mmcalc .calc-t .op{padding:0!important}.s6-mmcalc input[data-k=n]{width:36px!important}.s6-mmcalc input[data-k=m]{width:58px!important}.s6-mmcalc input[data-k=p],.s6-mmcalc input[data-k=sum]{width:62px!important}.s6-mmcalc input{padding-left:3px!important;padding-right:3px!important}.lab .su-c{white-space:normal;max-width:100%}.lv-seg{display:grid;grid-template-columns:1fr 1fr;width:100%}}"; document.head.append(css);
})();
