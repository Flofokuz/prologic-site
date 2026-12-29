/* What's My Next Move? and Settle It Between Us: draws a path from window.MOVES. <body data-path="ssi"> picks which one. */
{
const M=window.MOVES,P=M.PATHS[document.body.dataset.path],S=P.STEPS,$=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const WARN="Warning: This is only an overview. It is not legal advice, and it takes a professional to tell you what applies to you. Get professional help with every issue, case and situation. But ALWAYS KNOW YOUR RIGHTS.";
const dk=s=>P.ONE||s.k;
const step=k=>S.find(s=>s.k===k);let D=store.get(P.ID+"-dates")||{},at=location.hash.slice(1);
if(!step(at))at=store.get(P.ID+"-at");if(!step(at))at=P.START;
const nice=d=>new Intl.DateTimeFormat("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric",timeZone:"UTC"}).format(d);
const day=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||"");return m&&+m[1]>1900?new Date(Date.UTC(+m[1],m[2]-1,+m[3])):null};
const plus=(d,n)=>new Date(d.getTime()+n*864e5),today=()=>{const n=new Date();return new Date(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()))};
const left=d=>{const n=Math.round((d-today())/864e5);return n===0?"That's today":n===1?"1 day left":n>0?n+" days left":"This date has passed"};
// Counting back to a hearing: weekdays only, with one extra day so a holiday can't catch anyone out
const back=(d,n)=>{let x=d;n++;while(n>0){x=plus(x,-1);const w=x.getUTCDay();if(w&&w<6)n--}return x};

// The chart: main stops in order, each regroup stop right after the step it hangs off
const main=S.filter(s=>!s.lane),order=main.flatMap(s=>[s,...S.filter(x=>x.from===s.k)]),danger=S.filter(s=>s.lane==="danger");
$("#chart").innerHTML=danger.map(s=>`<li class="danger"><button type="button" data-k="${s.k}">${esc(s.pick)}</button></li>`).join("")+order.map((s,i)=>`<li class="${s.lane||""}${i===0?" first":""}${i===order.length-1?" last":""}">${s.lane?"<i></i>":""}<button type="button" data-k="${s.k}">${esc(s.pick)}</button></li>`).join("");
$("#pname").textContent=P.n;$("#about").textContent=P.about;$("#fee").textContent=P.FEE;$("#ck").textContent=M.CHECKED;
$("#helpl").innerHTML=P.HELP.map(([n,w,t,u])=>`<li><b>${esc(n)}</b>${esc(w)}<br>${t?`<a href="tel:+${t.replace(/\D/g,"").replace(/^(?=\d{10}$)/,"1")}">${t}</a><br>`:""}<a href="${u}" aria-label="${esc(n)} website">Go to website</a></li>`).join("");
function dates(s){
 const d=day(D[dk(s)]);
 if(s.date)return !d?"":s.date[1].map(([n,t])=>{const e=plus(d,n);return `<p>${esc(t)}<span class="big">${nice(e)}</span>${left(e)}</p>`}).join("")+(plus(d,s.date[1][0][0])<today()?'<p>Don\'t give up. <button type="button" class="link" style="color:#7fe3d6" data-go="late">See what to do if you\'re late</button></p>':"");
 return !d?"":`<p>${esc(s.back[2])}<span class="big">${nice(back(d,s.back[1]))}</span>${left(back(d,s.back[1]))}</p>`}
function draw(focus){
 const s=step(at),nx=s.no&&step(s.no[1]);store.set(P.ID+"-at",at);try{history.replaceState(null,"","#"+at)}catch(e){}
 document.querySelectorAll("#chart button").forEach(b=>{const on=b.dataset.k===at;on?b.setAttribute("aria-current","step"):b.removeAttribute("aria-current");b.parentElement.classList.toggle("on",on)});
 const lab=s.date?s.date[0]:s.back&&s.back[0];
 $("#card").innerHTML=`<p class="at">${esc(s.pick)}. Your next move:</p><h2 tabindex="-1">${esc(s.go)}</h2><p style="margin-top:8px">${esc(s.what)}</p><p class="right"><span class="lb right">${P.RIGHT}</span>${esc(s.right)}</p>
 ${lab?`<div class="due"><span class="lb due">Deadline</span><label for="dt">${esc(lab)}</label><input type="date" id="dt" value="${esc(D[dk(s)]||"")}"><div class="out" id="out" aria-live="polite">${dates(s)}</div><small>${s.date&&s.date[2]?esc(s.date[2]):s.date?"Counted as "+(s.date[1][0][0]===15?"10 days, or 60 days to appeal,":"60 days")+" plus 5 days for the mail. They have to receive it by then, not just have it in the mail, so don't wait. Go by your letter if it says something different.":"Evidence is due 5 business days before. We added a day to be safe."}</small></div>`:""}
 <h3><span class="lb do">Do this</span></h3><ol>${s.do.map(x=>`<li>${esc(x)}</li>`).join("")}</ol>${s.tool?`<p style="margin-top:14px"><a class="go" href="${s.tool[1]}">${esc(s.tool[0])}</a></p>`:""}
 <h3><span class="lb you">Say this</span></h3><div class="say">${s.say.map(x=>`<p>“${esc(x)}”</p>`).join("")}</div>
 ${s.doors?`<h3>Your three choices</h3><div class="doors">${P.DOORS.map(([a,b,c])=>`<div><b class="${c}">${a}</b><span>${b}</span></div>`).join("")}</div>`:""}
 ${s.links?`<h3>${P.SRC}</h3><p class="src">${s.links.map(([t,u])=>`<a href="${esc(u)}">${esc(t)}</a>`).join("")}</p>`:""}
 ${nx?`<div class="nextm ${s.no[2]||"do"}"><span><span class="lb ${s.no[2]||"do"}">${s.no[2]?"If it doesn't work":"Next"}</span>${esc(s.no[0])}</span><button type="button" class="go" data-go="${nx.k}">Show me that step</button></div>`:""}
 <div class="acts"><a class="btn" href="#help">Find someone to help</a><button type="button" class="btn" id="print">Print this step</button></div>`;
 const c=$("#card");c.classList.remove("in");void c.offsetWidth;c.classList.add("in");
 if(focus){c.querySelector("h2").focus({preventScroll:true});const t=c.getBoundingClientRect().top;if(t<60||t>innerHeight*.5)c.scrollIntoView({block:"start"})}}
const go=k=>{at=k;draw(true)};
$("#chart").addEventListener("click",e=>{const b=e.target.closest("button");if(b)go(b.dataset.k)});
$("#card").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.go)return go(b.dataset.go);
 if(b.id==="print"){const s=step(at),li=a=>a.map(x=>`<li>${esc(x)}</li>`).join("");$("#paper").innerHTML=`<p class="w">${WARN}</p><h1>${esc(s.go)}</h1><p>${esc(s.what)}</p>${dates(s).replace(/<button.*?<\/button>/,"")}<h2>Do this</h2><ol>${li(s.do)}</ol><h2>Say this</h2><ul>${li(s.say)}</ul><h2>Who can help</h2><ul>${li(P.HELP.map(h=>h[0]+(h[2]?": "+h[2]:": "+h[3])))}</ul>`;document.body.classList.add("pp");window.print()}});
addEventListener("afterprint",()=>{document.body.classList.remove("pp");$("#paper").innerHTML=""});
$("#card").addEventListener("input",e=>{if(e.target.id==="dt"){D[dk(step(at))]=e.target.value;store.set(P.ID+"-dates",D);$("#out").innerHTML=dates(step(at))}});
addEventListener("hashchange",()=>{const k=location.hash.slice(1);if(step(k)&&k!==at)go(k)});
draw();
}
