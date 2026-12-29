/* Shared by every law page. Put <nav class="lawnav" data-here="PATH"> at the top and this script right after it.
   A legend goes anywhere: <details class="ckey" data-key="steps|foia|law"></details>. Colors are defined in law.css. */
{
const TOOLS=[["/study/law/","The Letter of the Law","Start here"],["/study/explainers/ladder-of-law/","Ladder of Law","Police rules by state"],["/study/explainers/constitution/","The Constitution","Read it in a week"],["/study/foia/","Flo FOIA","Get the records"],["/study/next-move/","What's My Next Move?","Denied or stuck"],["/study/settle/","Settle It Between Us","Friends and family"],["/study/how-far/","How Far Do I Take It?","Hold them to it"]];
const nav=document.querySelector(".lawnav"),here=TOOLS.find(t=>t[0]===nav.dataset.here);
nav.innerHTML=`<button type="button" aria-expanded="false"><span>You're on<b>${here[1]}</b></span><u>All law tools</u></button><ul>${TOOLS.map(t=>`<li><a href="${t[0]}"${t===here?' aria-current="page"':""}><b>${t[1]}</b><small>${t[2]}</small></a></li>`).join("")}</ul>`;
nav.firstChild.addEventListener("click",e=>{const o=nav.classList.toggle("open");e.currentTarget.setAttribute("aria-expanded",o);e.currentTarget.lastChild.textContent=o?"Close":"All law tools"});
const STEP=[["do","Do this","You're on track. Keep going."],["you","Say this","Words you can use. In the list, yellow marks where you are."],["right","Your right","Something you're allowed to do or ask for."],["due","Deadline or danger","Don't let this one slide."],["jam","Jammed up","It didn't work. Regroup and try this."]];
const grade="<p><b>One difference:</b> on answers about a place's rules, green, yellow and red are a grade: good practice, sketchy or harmful. A yellow <b>Sketchy</b> tag means watch out, not say this.</p>";
const KEYS={steps:[STEP,""],law:[STEP.slice(0,4),grade],
foia:[[["wait","Waiting","You sent it. It's on them now."],["do","Released","You got the records."],["due","Denied","Your time to appeal is running."],["jam","Late","They missed their date. Push back."],["right","The law stamp","The law that gives you the right to ask."],["you","Your pick","What you chose."]],""]};
addEventListener("DOMContentLoaded",()=>document.querySelectorAll(".ckey").forEach(d=>{const [k,x]=KEYS[d.dataset.key];
 d.innerHTML=`<summary>${k.map(([c,t])=>`<span class="lb ${c}">${t}</span>`).join("")}<u>What the colors mean</u></summary><dl>${k.map(([c,t,w])=>`<dt><span class="lb ${c}">${t}</span></dt><dd>${w}</dd>`).join("")}</dl>${x}`}));
}
