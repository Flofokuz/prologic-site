/* Settle It Between Us: the deal sheet. Everything stays in this browser until they copy or print it. */
{
const $=s=>document.querySelector(s),esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const SIDE=[["hap","What happened, from my side"],["need","What I need"],["own","What I'll own"]],ROWS=4;
const day=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||"");return m&&+m[1]>1900?new Date(Date.UTC(+m[1],m[2]-1,+m[3])):null};
const nice=s=>day(s)?new Intl.DateTimeFormat("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric",timeZone:"UTC"}).format(day(s)):"";
let N=store.get("st-sheet")||{};const v=k=>(N[k]||"").trim(),nm=p=>v(p+"-name")||(p==="a"?"First person":"Second person");
const box=(k,l,big)=>`<div><label for="s-${k}">${l}</label>${big?`<textarea id="s-${k}" name="${k}"></textarea>`:`<input id="s-${k}" name="${k}" autocomplete="off">`}</div>`;
$("#sides").innerHTML=["a","b"].map((p,i)=>`<fieldset><legend>${i?"The other person":"You"}</legend>${box(p+"-name","First name")}${SIDE.map(([k,l])=>box(p+"-"+k,l,1)).join("")}</fieldset>`).join("");
$("#rows").innerHTML=Array.from({length:ROWS},(_,i)=>`<div class="row" role="group" aria-label="Promise ${i+1}"><div><label for="s-w${i}">Who</label><select id="s-w${i}" name="w${i}"></select></div><div><label for="s-t${i}">Will do what</label><input id="s-t${i}" name="t${i}" autocomplete="off"></div><div><label for="s-d${i}">By when</label><input type="date" id="s-d${i}" name="d${i}"></div></div>`).join("");
const F=$("#sheetf"),rows=()=>[...Array(ROWS).keys()].filter(i=>v("t"+i)).map(i=>({w:N["w"+i]||"",t:v("t"+i),d:N["d"+i]||""}));
const who=w=>w==="a"?nm("a"):w==="b"?nm("b"):w==="ab"?"Both of us":"Nobody picked yet";
function names(){for(let i=0;i<ROWS;i++){const s=$("#s-w"+i);s.innerHTML=`<option value="">Pick</option><option value="a">${esc(nm("a"))}</option><option value="b">${esc(nm("b"))}</option><option value="ab">Both of us</option>`;s.value=N["w"+i]||""}}
function even(){const r=rows(),e=$("#even"),n=x=>r.filter(y=>y.w===x||y.w==="ab").length,a=n("a"),b=n("b");let c="wait",t="Is it even?",m="Write a promise or two and we'll check.";
 if(r.length){const miss=r.some(x=>!x.w||!x.d);
  if(!a!==!b){c="jam";t="Lopsided";m=`Everything here is on ${a?nm("a"):nm("b")}. That can be fair, but ask what ${a?nm("b"):nm("a")} is giving too.`}
  else if(miss){c="you";t="Almost";m="Every promise needs a name and a date."}
  else if(!day(N.check)){c="you";t="Almost";m="Pick a day to check in."}
  else{c="do";t="Good to go";m="You both have a part, a date and a day to check in. Read it out loud together before anybody signs."}}
 const h=`<span class="lb ${c}">${t}</span> ${esc(m)}`;if(e.innerHTML!==h)e.innerHTML=h}
const fill=()=>{names();[...F.elements].forEach(x=>{if(x.name)x.value=N[x.name]||""});even()};fill();
F.addEventListener("input",e=>{if(!e.target.name)return;N[e.target.name]=e.target.value;store.set("st-sheet",N);$("#smsg").textContent="";if(/-name$/.test(e.target.name))names();even()});
const some=()=>Object.values(N).some(x=>(x||"").trim());
const sec=()=>[["What this is about",v("about")],...["a","b"].flatMap(p=>SIDE.map(([k,l])=>[`${nm(p)}: ${["what happened","what I need","what I'll own"][SIDE.findIndex(x=>x[0]===k)]}`,v(p+"-"+k)])),["What we agree on",v("agree")]].filter(x=>x[1]);
const deal=()=>rows().map(r=>`${who(r.w)}: ${r.t}${r.d?`, by ${nice(r.d)}`:""}`);
const NOTE="This is a plain agreement between the people named here. A signed deal can count in court, so only sign what you mean. Get advice first if it's about a home, kids, big money or a court case.";
const need=()=>{if(some())return true;$("#smsg").textContent="Nothing on the sheet yet.";return false};
$("#scopy").addEventListener("click",async()=>{if(!need())return;const t=[...sec().map(([l,x])=>l+":\n"+x),deal().length?"Who does what:\n"+deal().map(x=>"- "+x).join("\n"):"",v("slip")?"If something comes up:\n"+v("slip"):"",N.check?"We check in: "+nice(N.check):""].filter(Boolean).join("\n\n");
 try{await navigator.clipboard.writeText(t);$("#smsg").textContent="Copied. Send it to them, or paste it somewhere safe."}catch(e){$("#smsg").textContent="Your browser blocked copying. Use Print instead."}});
$("#sprint").addEventListener("click",()=>{if(!need())return;const line=n=>`<p class="sg">${esc(n)}<span>Date</span></p>`;
 $("#paper").innerHTML=`<h1>Our deal</h1>${sec().map(([l,x])=>`<h2>${esc(l)}</h2><p style="white-space:pre-wrap">${esc(x)}</p>`).join("")}${deal().length?`<h2>Who does what</h2><ul>${deal().map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}${v("slip")?`<h2>If something comes up</h2><p>${esc(v("slip"))}</p>`:""}${N.check?`<h2>We check in</h2><p>${nice(N.check)}</p>`:""}${line(nm("a"))}${line(nm("b"))}<p style="margin-top:16pt;font-size:10.5pt">${NOTE}</p>`;document.body.classList.add("pp");window.print()});
$("#scal").addEventListener("click",()=>{const d=day(N.check);if(!d){$("#smsg").textContent="Pick a check-in day first.";$("#s-check").focus();return}
 const s=x=>x.toISOString().slice(0,10).replace(/-/g,"");
 const t=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Prologic Strategies//Settle It Between Us//EN","BEGIN:VEVENT","UID:"+Date.now()+"@prologicstrategies.com","DTSTAMP:"+new Date().toISOString().replace(/[-:]|\.\d+/g,""),"DTSTART;VALUE=DATE:"+s(d),"DTEND;VALUE=DATE:"+s(new Date(d.getTime()+864e5)),"SUMMARY:Check in on our deal","BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:Check in on our deal","TRIGGER:-P1D","END:VALARM","END:VEVENT","END:VCALENDAR",""].join("\r\n");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:"text/calendar"}));a.download="check-in.ics";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);$("#smsg").textContent="Saved. Open the file to add it to your calendar."});
let armed=0;$("#sclear").addEventListener("click",()=>{const b=$("#sclear"),m=$("#smsg");if(!need())return;
 if(!armed){armed=setTimeout(()=>{armed=0;b.textContent="Clear everything"},6000);b.textContent="Yes, erase the sheet";m.textContent="This can't be undone. Tap again to erase.";return}
 clearTimeout(armed);armed=0;b.textContent="Clear everything";N={};store.del("st-sheet");fill();m.textContent="The sheet is gone from this browser."});
// Two views: the steps and the sheet. #sheet opens the sheet, any step id opens the steps
const tabs=[...document.querySelectorAll("#views [role=tab]")];
function view(k,f){tabs.forEach(t=>{const on=t.dataset.k===k;t.setAttribute("aria-selected",on);t.tabIndex=on?0:-1;$("#v-"+t.dataset.k).hidden=!on});if(f){$("#views").scrollIntoView({block:"start"});$("#t-"+k).focus({preventScroll:true})}}
tabs.forEach((t,i)=>{t.addEventListener("click",()=>{view(t.dataset.k);try{history.replaceState(null,"",t.dataset.k==="sheet"?"#sheet":location.pathname)}catch(e){}});t.addEventListener("keydown",e=>{if(/Arrow(Left|Right)/.test(e.key)){e.preventDefault();const n=tabs[1-i];n.click();n.focus()}})});
addEventListener("hashchange",()=>view(location.hash==="#sheet"?"sheet":"steps",location.hash==="#sheet"));
if(window.OPENSHEET)view("sheet");
}
