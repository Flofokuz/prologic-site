/* The ladders tab. Our own words and drawings. Every ladder names who came up with it and links to where we found it.
   rungs run from the TOP down: [name, the bottle stop, color]. Colors: do green, jam coral, red red. */
{
const LAD=[
{id:"guess",t:"Jumping to conclusions",n:"How a bottle turns into a grab",s:"Everybody does this, not just police. You see one thing, skip a few rungs, and act like you know the whole story.",
 rungs:[["What I do","Grab the drink","red"],["What I believe","Guys like this are trouble","red"],["What I decide","He's breaking the law","jam"],["What I assume","It must be alcohol","jam"],["What I make it mean","He's drinking on the street","jam"],["What I notice","It looks like a beer bottle"],["What's really there","A man, a bottle and a label nobody read","do"]],
 h:"Before you act, climb back down",q:["What do I actually know?","What am I assuming?","What could I be missing?"],
 use:"Ask it out loud: “What did you see that made you think that?”",
 c:"This is the Ladder of Inference. It comes from the work of Chris Argyris.",u:"https://safety4sea.com/cm-the-ladder-of-inference-how-assumptions-influence-maritime-leadership/",l:"Read it at Safety4Sea"},
{id:"own",t:"Owning it",n:"Did they own it or dodge it?",s:"Hold the answer you got up to this. It works on a police department, a landlord, a friend, or yourself.",
 rungs:[["Fix it","New training, and somebody checks it stuck","do"],["Find a fix","“Officers should check the label first”","do"],["Own it","“We got this one wrong”","do"],["Face it","“It wasn't alcohol”","do"],["Wait it out","“It's under review”","jam"],["Make excuses","“It was a busy night”","red"],["Blame somebody","“He should have just cooperated”","red"],["Don't see it","“We have no record of that”","red"]],
 h:"What to listen for",q:["Did they say what happened, plainly?","Did they say what changes now?","Is there a name and a date on it?"],
 use:"Stuck on the bottom four? That's your sign to take the next step up.",
 c:"This is the Accountability Ladder. The Maximum Standard credits Bruce Gordon with developing it.",u:"https://themaximumstandard.com/2026/01/20/the-accountability-ladder/",l:"Read it at The Maximum Standard"},
{id:"step",t:"When to step it up",n:"Start soft, and don't skip rungs",s:"It was made for how countries deal with each other. The rule works for people too: use the smallest step that can fix it.",
 rungs:[["Take it to court","A lawsuit","red"],["Report the pattern","The Attorney General","red"],["Give notice","A claim with the city","jam"],["Get the records","The video and the report","jam"],["Complain","The CCRB","do"],["Write it down","Notes, names and photos","do"]],
 h:"Four checks before you go up",q:["Is it allowed, and is it the right place to take it?","Would fair people back you up?","Did you try something smaller, and is this worth what it costs?","Can this step really get you what you're asking for?"],
 use:"Two rules: know exactly what you're asking for, and step back down when it's fixed. Only skip a rung for a good reason, like a deadline.",
 c:"This is the Intervention Ladder, published by the Heinrich Böll Foundation in Greece under CC BY-NC-SA 4.0. We changed it from foreign policy to everyday complaints.",u:"https://gr.boell.org/en/2026/03/11/intervention-ladder-when-and-when-not-greens-progressives-intervene",l:"Read the original"},
{id:"law",t:"Which law wins",n:"The higher rule beats the lower one",s:"A department's policy can't take away what the Constitution gives you.",
 rungs:[["The Constitution","Force has to be reasonable"],["Federal law","You can sue when an officer breaks your rights"],["State law","You can record police, and sue if they stop you"],["City law","A drink over 0.5% counts as alcohol"],["Department policy","How officers are told to handle it"]],
 h:"How to use it",q:["Find the rule on every rung.","See which one the officer went by.","If two don't agree, the higher one usually wins."],
 use:"Ladder of Law does this for police rules, state by state.",go:["Open Ladder of Law","/study/explainers/ladder-of-law/"],
 c:"The idea is old and nobody owns it. This drawing got us thinking about it. It goes on to condo and association rules.",u:"https://quizlet.com/587637670/ch-4-hierarchy-of-law-and-documents-diagram/",l:"See it on Quizlet"},
{id:"force",t:"Defending yourself",n:"Words come first",s:"This one belongs to its maker, so we didn't redraw it. It's for people defending themselves from an attacker. It isn't a guide for dealing with police.",
 h:"What we took from it",q:["Avoiding the fight is the safest move there is.","How you carry yourself and what you say come long before hands.","A court will ask what a reasonable person would have done."],
 use:"With an officer, comply now and fight it later, on paper.",
 c:"This is the Use-of-Force Ladder for Civilian Self-Defense, © 2003 Jim Wagner.",u:"https://theselfdefenseclub.wordpress.com/2013/05/22/the-use-of-force-ladder/",l:"See his original"}
];
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
let cur=LAD[0].id;
const url=h=>{try{history.replaceState(null,"",h)}catch(e){}};
function arrows(box,pick){box.addEventListener("click",e=>{const b=e.target.closest("[role=tab]");if(b)pick(b.dataset.k)});
 box.addEventListener("keydown",e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();const t=[...box.querySelectorAll("[role=tab]")],n=t[(t.indexOf(document.activeElement)+d+t.length)%t.length];pick(n.dataset.k);n.focus()})}
$("#lpick").innerHTML=LAD.map(l=>`<button type="button" role="tab" data-k="${l.id}" aria-controls="lad">${esc(l.t)}</button>`).join("");
function draw(){const l=LAD.find(x=>x.id===cur);
 document.querySelectorAll("#lpick button").forEach(b=>{const on=b.dataset.k===cur;b.setAttribute("aria-selected",on);b.tabIndex=on?0:-1});
 $("#lad").innerHTML=`<div><h3>${esc(l.n)}</h3><p>${esc(l.s)}</p>${l.rungs?`<ol class="rungs" reversed>${l.rungs.map(([a,b,c])=>`<li class="${c||""}"><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join("")}</ol><p class="note" style="margin-top:8px">Read it from the bottom up.</p>`:""}</div>
 <aside><h4>${esc(l.h)}</h4><ul>${l.q.map(x=>`<li>${esc(x)}</li>`).join("")}</ul><p style="margin-bottom:18px"><b>${esc(l.use)}</b></p>${l.go?`<p style="margin-bottom:18px"><a class="btn" href="${l.go[1]}">${esc(l.go[0])}</a></p>`:""}<p class="credit"><b>Credit:</b> ${esc(l.c)} <a href="${l.u}">${esc(l.l)}</a></p></aside>`}
arrows($("#lpick"),k=>{cur=k;draw();url("#ladder-"+k)});draw();
function view(k){document.querySelectorAll("#views [role=tab]").forEach(t=>{const on=t.dataset.k===k;t.setAttribute("aria-selected",on);t.tabIndex=on?0:-1;$("#v-"+t.dataset.k).hidden=!on})}
arrows($("#views"),k=>{view(k);url(k==="ladders"?"#ladders":location.pathname)});
const hash=h=>{if(!/^#ladder/.test(h))return view("steps");const k=h.slice(8);if(LAD.some(l=>l.id===k)){cur=k;draw()}view("ladders")};
addEventListener("hashchange",()=>hash(location.hash));if(window.OPENLAD){hash(window.OPENLAD);url(window.OPENLAD)}
}
