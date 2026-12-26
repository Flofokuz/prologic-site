/* How the Sanctum works: a short video with chapters, the same guide in writing, and a walk-through on the real page.
   Used only by /study/sanctum/. It reads the page and moves around it, but never changes a visitor's pins, notes or answers.
   Words here are drafted (data-voice="claude"); change them freely.
   To add a stop: add a line to STOPS with the address to open, what to light up, a title and a sentence or two. */
(()=>{'use strict';
const VIDEO='/assets/sanctum/how.mp4?v=1226a',POSTER='/assets/sanctum/how-poster.jpg?v=1226a';
/* seconds where each chapter of the video starts */
const CHAPTERS=[[0,'Start'],[4,'Your desk'],[20.5,'Branches'],[34.6,'World map'],[55.3,'Days'],[62.9,'The books'],[77.2,'Phrase lanes'],[85.7,'Keep it']];

const STOPS=[
{go:'start',at:['#so-steps'],t:'These six steps run the front page',p:'Tap any number to jump to it. You can go in order or skip around, and nothing is locked.'},
{go:'start',at:['.so-picks[data-set=believe]'],t:'Pick what you believe',p:'Tap as many as you like, and tap again to take one off. Steps II and III ask what you were taught, and what else you\'ve heard. You can try it now.'},
{go:'start',at:['#so-venn'],t:'Watch your desk fill in',p:'Every answer lands in these three circles. Where they overlap, your answers agree.'},
{go:'start-branches',at:['#so-lanes','#so-another'],t:'Follow a branch',p:'"Show me another branch" lights up one idea from text to text. Drag the map to move it, scroll or pinch to zoom, and tap any text to read about it.'},
{go:'start-world',at:['#so-world','#so-play'],t:'Move the world through time',p:'Press Play, or drag the strip of years under the map. The map drags and zooms too, and tapping a place tells you what people there believed.'},
{go:'start-jobs',at:['#so-days'],t:'Tap a day of the week',p:'Our day names come from the sun, the moon and old gods. The circles below show who did the same job for the Greeks, Romans, Egyptians and northern peoples.'},
{go:'start',at:['#so-rooms'],t:'All 11 rooms live down here',p:'The steps are the front door. These are the rooms behind it. "All 11 rooms" at the top of the page brings you straight here.'},
{go:'books',at:['#doors','#tabs'],t:'Inside a room, the menu comes back',p:'The top row picks a group of rooms, and the second row picks the room. "Start here" takes you back to the six steps.'},
{go:'books',at:['#bq','#bookList'],t:'Find a book',p:'Search for a name, or use the buttons above to choose a Bible and a section. Tap a book to open it. Then "Pin to the desk" keeps it for later.'},
{go:'web',at:['#loreBtn','#legend'],t:'Trace one phrase across the texts',p:'Tap a phrase to light its lane from the first text to the last. "Lore" adds the Prologic story on top. The map under this drags and zooms like the others.'},
{go:'desk',at:['.tray'],t:'Your pins follow you',p:'Anything you pin waits in this bar in every room. "Pinned" opens them side by side, with a box for a note under each one.'},
{go:'journal',at:['#jfree','#jadd'],t:'Write it down',p:'Every note you save lands in the Journal, newest first.'},
{go:'bags',at:['#bagDl','#bagCount'],t:'Take it with you',p:'Pins and notes stay on this device only. Pack them into a file or a code here, and open them on another device.'},
{go:'send',at:['#sprint','#scopy'],t:'Send it to us',p:'Pull up turns your pins, notes and thoughts into one sheet you can print, save, or copy into our contact form.'},
{go:'start',at:['.howrow'],t:'That\'s the whole place',p:'"Show me how" stays up here if you ever want the video or this walk again.'}
];

const GUIDE=[['On the front page',[
['The six steps','The numbered buttons at the top. Tap any one, in any order.'],
['Your answers','Steps I, II and III. Tap what fits, or type your own. The three circles at the bottom fill in as you go. These answers are gone when you close the page.'],
['Branches','Step IV. "Show me another branch" follows one idea through time. Tap a text to read about it, then "Put on my desk" keeps it.'],
['World map','Step V. Play runs the years. Earlier moment and Later moment jump between big changes. Tap a place to see what people there believed.'],
['Days of the week','Step VI. Tap a day to see which gods share its job.'],
['Moving a map','Drag to move. Scroll, pinch or use the plus and minus buttons to zoom. On a keyboard, use the arrow keys.']]],
['The 11 rooms',[
['The books','Every book in every major Bible, plus texts outside them all. Search, open, pin.'],
['The tree','How older beliefs grew into the Bibles people carry today. It has its own Lore switch.'],
['Manuscripts','The old copies behind today\'s Bibles, and how translations differ.'],
['Prophets','Tap a name to see everywhere that person appears, from the Hebrew Bible to the Quran.'],
['Phrase lanes','One phrase followed from text to text. Pick a lane, or pick two texts to see what runs between them.'],
['Fault lines','Verses where the manuscripts disagree, or where one word can mean more than one thing.'],
['Melanin & the Image','The science of skin color first, then what people have taught about it.'],
['Side by side','Everything you pinned, next to each other, with room for notes.'],
['Journal','All your notes, newest first.'],
['Your bags','Pack your pins and notes into a file or code, open them on another device, or clear this one.'],
['Pull up','Turn it all into one sheet to print, save or send to us.']]]];

const $=q=>document.querySelector(q),esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const row=$('#howrow');if(!row)return;
row.innerHTML='<button type="button" class="main" data-how="open">Show me how</button><button type="button" data-how="rooms">All 11 rooms</button>';
const opener=row.querySelector('[data-how=open]');

/* the window with the video and the written guide */
let dlg=null;
const build=()=>{dlg=document.createElement('dialog');dlg.className='how-dlg';dlg.setAttribute('aria-labelledby','how-h');
 dlg.innerHTML=`<div class="how-in"><div class="how-top"><h2 id="how-h" tabindex="-1" style="outline:0">How the Sanctum works</h2><button type="button" data-d="close">Close</button></div>
<video controls playsinline muted preload="none" poster="${POSTER}" aria-label="Silent video, 1 minute 40 seconds long, showing the Sanctum being used. Everything in it is also written out below."><source src="${VIDEO}" type="video/mp4">Your browser can't play this video. The same guide is written out below.</video>
<ul class="how-chap" aria-label="Jump to a part of the video">${CHAPTERS.map(([s,t],i)=>`<li><button type="button" data-ch="${i}">${esc(t)}</button></li>`).join('')}</ul>
<div class="how-act"><button type="button" class="main" data-d="walk">Walk me through it</button><p data-voice="claude">${STOPS.length} short stops on the real page. You can try everything as you go, and leave whenever you like.</p></div>
<details><summary>Read it instead</summary>${GUIDE.map(([h,l])=>`<h3>${esc(h)}</h3><dl data-voice="claude">${l.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`).join('')}</details></div>`;
 document.body.appendChild(dlg);
 const v=dlg.querySelector('video'),ch=[...dlg.querySelectorAll('[data-ch]')];
 const mark=()=>{let k=0;CHAPTERS.forEach(([s],i)=>{if(v.currentTime>=s-.05)k=i});ch.forEach((b,i)=>i===k?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))};
 v.addEventListener('timeupdate',mark);v.addEventListener('seeked',mark);
 dlg.addEventListener('click',e=>{const b=e.target.closest('button');
  if(!b){if(e.target===dlg)shut();return}
  if(b.dataset.ch){const s=CHAPTERS[b.dataset.ch][0],jump=()=>{v.currentTime=s};if(v.readyState)jump();else{v.addEventListener('loadedmetadata',jump,{once:true});v.load()}const p=v.play();p&&p.catch(()=>{});return}
  if(b.dataset.d==='walk'){shut();begin()}else if(b.dataset.d==='close')shut()});
 dlg.addEventListener('close',()=>{v.pause();if(!tour)opener.focus()})};
const shut=()=>{if(dlg.close)dlg.close();else{dlg.removeAttribute('open');dlg.dispatchEvent(new Event('close'))}};
const open=()=>{if(tour)stop();if(!dlg)build();if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','');dlg.scrollTop=0;$('#how-h').focus()};

/* the walk-through */
let tour=null;
const box=sel=>{let r=null;sel.forEach(q=>{const e=$(q);if(!e)return;const b=e.getBoundingClientRect();if(!b.width&&!b.height)return;r=r?{l:Math.min(r.l,b.left),t:Math.min(r.t,b.top),r:Math.max(r.r,b.right),b:Math.max(r.b,b.bottom)}:{l:b.left,t:b.top,r:b.right,b:b.bottom}});return r};
const barH=()=>{const b=$('.sn-bar,.topbar');return b?b.getBoundingClientRect().height:0};
const light=()=>{if(!tour)return;const r=box(STOPS[tour.i].at),key=r?[r.l,r.t,r.r,r.b,innerWidth].map(Math.round).join():'';
 if(key!==tour.key){tour.key=key;tour.spot.hidden=!r;if(r){const l=Math.max(3,r.l-8),R=Math.min(document.documentElement.clientWidth-3,r.r+8),t=r.t-8,b=Math.min(innerHeight-3,r.b+8);Object.assign(tour.spot.style,{left:l+'px',top:t+'px',width:Math.max(0,R-l)+'px',height:Math.max(0,b-t)+'px'})}}
 tour.raf=requestAnimationFrame(light)};
/* bring the lit part between the site menu and the panel */
const aim=()=>{const r=box(STOPS[tour.i].at);if(!r)return;if(STOPS[tour.i].at[0]==='.tray'){scrollTo({top:0,behavior:'auto'});return}
 const top=barH()+18,low=tour.panel.getBoundingClientRect().top-22,h=r.b-r.t,room=low-top;
 const want=h>=room?top:top+(room-h)/2;scrollTo({top:Math.max(0,scrollY+r.t-want),behavior:calm()?'auto':'smooth'})};
const go=(i,first)=>{tour.i=i;const s=STOPS[i],p=tour.panel,last=i===STOPS.length-1;
 p.innerHTML=`<p class="n">Stop ${i+1} of ${STOPS.length}</p><h2 id="how-t" tabindex="-1" data-voice="claude">${esc(s.t)}</h2><p data-voice="claude">${esc(s.p)}</p><div class="row2">${i?'<button type="button" data-t="back">Back</button>':''}<button type="button" class="main" data-t="${last?'close':'next'}">${last?'Done':'Next'}</button>${last?'':'<button type="button" data-t="close">Leave the tour</button>'}</div>`;
 document.documentElement.style.setProperty('--how-tray',($('.tray')?.getBoundingClientRect().height||0)+'px');
 document.documentElement.style.setProperty('--how-pad',p.getBoundingClientRect().height+'px');
 const settle=()=>{if(!tour||tour.i!==i)return;aim();$('#how-t').focus({preventScroll:true})};
 const here=location.hash.slice(1)||'start';
 if(here!==s.go){let done=false;const once=()=>{if(done)return;done=true;setTimeout(settle,80)};window.addEventListener('hashchange',once,{once:true});location.replace('#'+s.go);setTimeout(once,600)}
 else setTimeout(settle,first?80:0)};
const begin=()=>{const spot=document.createElement('div'),panel=document.createElement('section');spot.className='how-spot';spot.setAttribute('aria-hidden','true');panel.className='how-tour';panel.setAttribute('aria-labelledby','how-t');
 document.body.append(spot,panel);document.body.classList.add('touring');tour={i:0,spot,panel,key:null};
 panel.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;b.dataset.t==='close'?stop():go(tour.i+(b.dataset.t==='next'?1:-1))});
 go(0,true);light()};
const stop=()=>{if(!tour)return;cancelAnimationFrame(tour.raf);tour.spot.remove();tour.panel.remove();tour=null;document.body.classList.remove('touring');opener.focus({preventScroll:true})};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tour&&!(dlg&&dlg.open)){e.preventDefault();stop()}});

row.addEventListener('click',e=>{const b=e.target.closest('[data-how]');if(!b)return;if(b.dataset.how==='open')return open();
 const n=$('#so-rooms');n.tabIndex=-1;n.style.scrollMarginTop='120px';n.scrollIntoView({behavior:calm()?'auto':'smooth',block:'center'});n.focus({preventScroll:true})});
})();
