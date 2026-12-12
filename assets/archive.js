/* The Hall of the Empty Throne: builds the page from archive-words.js
   and runs the Healing / Feeding switch.
   The switch: the heart clip plays over the screen (heart-flip.js, the
   same on every switch) and the room changes underneath.
   "Side by side" shows the Role and the Ruse together, labeled, for
   anyone who'd rather compare than flip. */
(function(){
  "use strict";
  var W = window.ARCHIVE; if(!W) return;
  var root = document.getElementById("archive-root");

  function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
  function pair(heal, feed, tag){ tag=tag||"span";
    return '<'+tag+' class="h">'+esc(heal)+'</'+tag+'><'+tag+' class="f">'+esc(feed)+'</'+tag+'>'; }

  var U = W.ui || {};
  function P(k, fallback){ var a = U[k]; return a ? pair(a[0], a[1]) : esc(fallback); }
  if(document.body.getAttribute("data-page") !== "cases") document.getElementById("arch-intro").innerHTML = pair(W.intro.heal, W.intro.feed);

  var start = W.start.map(function(s,i){
    return '<li><b>'+(i+1)+'. '+pair(s.t, s.tf||s.t)+'</b><span>'+pair(s.d, s.df||s.d)+'</span></li>'; }).join("");

  var offices = W.offices.map(function(o){
    return '<article class="office" id="office-'+o.key+'">' +
      '<img class="heal-word" src="/assets/offices/'+o.icon+'-light.jpg" alt="" width="96" height="115">' +
      '<img class="feed-word" src="/assets/offices/'+o.icon+'-dark.jpg" alt="" width="96" height="115">' +
      '<div class="o-body">' +
        '<h3><a class="o-link" href="/study/hall/offices/'+o.key+'/"><span class="o-proper">'+esc(o.proper)+'</span> <span class="o-every">the '+esc(o.everyday)+'</span></a></h3>' +
        '<p class="o-meta"><span>Seat: '+esc(o.seat)+'</span><span>'+P("homeLabel","Home:")+' '+esc(o.home)+'</span></p>' +
        '<p class="o-duty">'+pair(o.duty, o.dutyFeed||o.duty)+'</p>' +
        '<p class="o-face"><b class="h">When it heals</b><b class="f">When it feeds</b> '+pair(o.heal,o.feed)+'</p>' +
        '<p class="o-more"><a href="/study/hall/offices/'+o.key+'/#breakdown">The role vs the ruse, in full</a></p>' +
      '</div></article>'; }).join("");

  /* Every office named on the page opens its full breakdown on the Round Table. */
  var KEY = {};
  W.offices.forEach(function(o){ KEY[o.proper]=o.key; KEY[o.everyday]=o.key; });
  function olink(n){ return KEY[n] ? '<a class="o-link" href="/study/hall/offices/'+KEY[n]+'/#breakdown">'+esc(n)+'</a>' : esc(n); }
  var chain = W.chain.map(function(c){ return '<li><b>'+olink(c[0])+'</b> '+pair(c[1], c[2]||c[1])+'</li>'; }).join("");
  var seats = W.seats.map(function(s){ return '<div class="seat"><dt>'+esc(s[0])+'</dt><dd>'+pair(s[1], s[2]||s[1])+'</dd></div>'; }).join("");
  var cases = W.cases.map(function(c){
    return '<li class="case"><span class="c-n">'+esc(c.n)+'</span><b>'+(c.u?'<a href="'+esc(c.u)+'">'+esc(c.t)+'</a>':esc(c.t))+'</b>' +
      (c.d?'<span class="c-d">'+esc(c.d)+'</span>':'') + '<span class="c-s">'+esc(c.s)+'</span></li>'; }).join("");
  var rules = W.rules.map(function(r){ return '<li>'+esc(r)+'</li>'; }).join("");
  var gloss = W.glossary.map(function(g){ return '<div><dt>'+esc(g[0])+'</dt><dd>'+pair(g[1], g[2]||g[1])+'</dd></div>'; }).join("");
  var domainOpts = W.domains.map(function(d){ return '<option>'+esc(d)+'</option>'; }).join("");
  var officeChecks = W.offices.map(function(o){
    return '<label class="chk"><input type="checkbox" name="Office: '+esc(o.proper)+'" value="Yes">'+esc(o.proper)+' / '+esc(o.everyday)+'</label>'; }).join("") +
    '<label class="chk"><input type="checkbox" name="Office: not sure" value="Yes">Not sure yet</label>';

  /* The Casebook (/study/casebook/) has its own room: no switch, one voice, no lore flip. */
  if(document.body.getAttribute("data-page") === "cases"){
    root.innerHTML =
    '<section aria-labelledby="h-cases" data-nav-label="Casebook"><h2 id="h-cases">'+P("casesH","The casebook")+'</h2>' +
      '<p class="lead">'+P("casesLead","")+'</p>' +
      '<ul class="cases">'+cases+'</ul></section>' +

    '<section aria-labelledby="h-open" data-nav-label="Open a case" id="open-case"><h2 id="h-open">'+P("openH","Open a case")+'</h2>' +
      '<p class="lead">'+P("openLead","")+'</p>' +
      '<p class="gate-intro wb-link">Want to work it through first? The <a href="/study/casebook/workbench/">Five Gates Workbench</a> scores each gate, runs the Throne check, and sends your answers back here.</p>' +
      /* Fix 15: the 29-field case form waits behind one button until someone wants it. */
      '<details class="case-open" id="case-open"><summary class="btn solid">Open the case form</summary>' +
      '<div class="rules"><h3>Rules of the Hall</h3><ul>'+rules+'</ul></div>' +
      '<form class="case-form" id="case-form" data-stat="Case suggestion" action="https://formsubmit.co/3b9d9b3f7d2fcb9dd865025c5daf24c0" method="POST">' +
        '<input type="hidden" name="_subject" value="New case request from the Hall of the Empty Throne">' +
        '<input type="hidden" name="_template" value="table">' +
        '<input type="hidden" name="_next" value="https://prologicstrategies.com/study/casebook/#case-sent">' +
        '<input type="text" name="_honey" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<fieldset><legend>'+P("legend1","")+'</legend>' +
          '<label>Name the case<input type="text" name="Case" required placeholder="A school bus contract, a landlord dispute, a new city program..."></label>' +
          '<label>Where does it stand?<select name="Status" required><option value="">Pick one</option><option>Resolved (already happened)</option><option>In motion (happening now)</option><option>Upcoming (hasn\'t happened yet)</option></select></label>' +
          '<label>Which part of life does it touch?<select name="Domain" required><option value="">Pick one</option>'+domainOpts+'</select></label></fieldset>' +
        '<fieldset><legend>'+P("legend2","")+'</legend><div class="chk-grid">'+officeChecks+'</div>' +
          '<p class="gate-intro o-help">Not sure which office? Each one opens in a new tab, so your case stays put: '+W.offices.map(function(o){return '<a href="/study/hall/offices/'+o.key+'/#breakdown" target="_blank" rel="noopener">'+esc(o.proper)+'</a>';}).join(" &middot; ")+'</p></fieldset>' +
        '<fieldset><legend>'+P("legend3","")+'</legend>' +
          '<p class="gate-intro">These five questions follow the money, the say-so and the paper trail. Answer in plain words: a name, a role or a group, like &ldquo;the landlord,&rdquo; &ldquo;city council&rdquo; or &ldquo;parents at the school.&rdquo; Not sure? Leave it blank or write &ldquo;not sure.&rdquo; We work it out together.</p>' +
          '<label>1. Who pays?<small class="gate-help">Whose money, time, health or safety is on the line.</small><input type="text" name="Who pays" placeholder="e.g. the families whose kids ride the bus"></label>' +
          '<label>2. Who benefits?<small class="gate-help">Who comes out ahead if things stay the way they are.</small><input type="text" name="Who benefits" placeholder="e.g. the company that won the bus contract"></label>' +
          '<label>3. Who consents?<small class="gate-help">Who actually agreed to this, and did they know what they were agreeing to.</small><input type="text" name="Who consents" placeholder="e.g. the school board voted; parents were never asked"></label>' +
          '<label>4. Who checks?<small class="gate-help">Who can call foul, and are they really separate from whoever benefits.</small><input type="text" name="Who checks" placeholder="e.g. a state auditor, a parent council, or nobody"></label>' +
          '<label>5. Who moves the issue? (the Hand)<small class="gate-help">Who carries it from desk to desk, or who keeps it stuck where it is.</small><input type="text" name="Who moves the issue (the Hand)" placeholder="e.g. a district liaison, a reporter, or you"></label>' +
          '<p class="gate-tip"><b>Watch for overlaps.</b> If the one who benefits is also the one who checks, or the one who pays never got asked, write that down. That&rsquo;s usually where the problem lives.</p></fieldset>' +
        '<fieldset><legend>'+P("legend4","")+'</legend><div class="chk-grid">' +
          '<label class="chk"><input type="radio" name="Loop" value="Feeding" required>Feeding</label>' +
          '<label class="chk"><input type="radio" name="Loop" value="Healing">Healing</label>' +
          '<label class="chk"><input type="radio" name="Loop" value="Not sure">Not sure</label></div></fieldset>' +
        '<fieldset><legend>'+P("legend5","")+'</legend>' +
          '<label>Tell it in your own words<textarea name="Story" rows="5" required></textarea></label>' +
          '<label>Public links or sources (news, records, posts)<textarea name="Sources" rows="2"></textarea></label></fieldset>' +
        '<fieldset><legend>'+P("legend6","")+'</legend>' +
          '<label>Your name<input type="text" name="Name" required autocomplete="name"></label>' +
          '<label>Email<input type="email" name="email" required autocomplete="email"></label></fieldset>' +
        '<label class="chk agree"><input type="checkbox" name="Agreed to the Rules of the Hall" value="Yes" required>I\'m sticking to the Rules of the Hall: systems and roles, public sources, no private info.</label>' +
        '<div class="btns"><button type="submit" class="btn solid">'+P("sendBtn","Send the case")+'</button></div>' +
      '</form></details>' +
      '<p class="sent" id="case-sent" tabindex="-1" hidden>'+P("sentNote","")+'</p></section>' +
    '<section aria-labelledby="h-back" data-nav="off" class="next-door"><h2 id="h-back">Back to the Hall</h2>' +
      '<p class="lead">New to the offices, the Five Gates or the loops? The Hall of the Empty Throne lays out the whole method.</p>' +
      '<div class="btns"><a class="btn solid" href="/study/hall/">The Hall of the Empty Throne</a><a class="btn ghost" href="/home/">The Crossroads</a></div></section>' +
    '<footer>&copy; '+new Date().getFullYear()+' Prologic Strategies LLC &middot; Bronx, New York</footer>';
    if(/^#(open-case|case-open|case-form)$/.test(location.hash)){ var co0=document.getElementById("case-open"); if(co0) co0.open=true; }
    if(location.hash === "#case-sent"){
      var s0=document.getElementById("case-sent"); s0.hidden=false;
      document.getElementById("case-form").hidden=true; setTimeout(function(){s0.focus();},300);
    }
    /* a case sent over from the Five Gates Workbench arrives as ?case=...&pays=... and fills the form */
    try{
      var qp = new URLSearchParams(location.search), f = document.getElementById("case-form");
      if(f && qp.get("case")){
        var co = document.getElementById("case-open"); if(co) co.open = true;
        var put = function(name, v){ var el = f.querySelector('[name="'+name+'"]'); if(el && v) el.value = v.slice(0, 2000); };
        put("Case", qp.get("case")); put("Who pays", qp.get("pays")); put("Who benefits", qp.get("benefits"));
        put("Who consents", qp.get("consents")); put("Who checks", qp.get("checks"));
        put("Who moves the issue (the Hand)", qp.get("moves")); put("Story", qp.get("story"));
        var dm = qp.get("domain"), ds = f.querySelector('[name="Domain"]');
        if(ds && dm) for(var i=0;i<ds.options.length;i++) if(ds.options[i].text === dm) ds.selectedIndex = i;
        var lp = f.querySelector('[name="Loop"][value="'+(qp.get("loop")||"").replace(/[^A-Za-z ]/g,"")+'"]'); if(lp) lp.checked = true;
        (qp.get("offices")||"").split(",").forEach(function(k){
          var o = W.offices.filter(function(x){ return x.key === k; })[0];
          var cb = o && f.querySelector('[name="Office: '+o.proper+'"]'); if(cb) cb.checked = true;
        });
      }
    }catch(e){}
    return;
  }

  /* Fix 15: a short summary and a jump list at the top; the longest sections fold; repeated buttons cut. */
  function fold(label, inner){ return '<details class="afold"><summary>'+label+'</summary>'+inner+'</details>'; }
  root.innerHTML =
    '<nav class="arch-jump" aria-labelledby="arch-jump-h" data-noref><p class="aj-sum" data-voice="claude"><b id="arch-jump-h">On this page:</b> how any system splits into eight offices, how a case gets handed along, the five questions that test it, and the two ways it can go.</p>' +
      '<ul><li><a href="#h-start">Start here</a></li><li><a href="#h-throne">The Empty Throne</a></li><li><a href="#round-table">The Round Table</a></li><li><a href="#h-chain">Chain of handling</a></li><li><a href="#h-gates">The Five Gates</a></li><li><a href="#h-loops">The two loops</a></li><li><a href="#h-cases">The Casebook</a></li><li><a href="#h-glossary">Glossary</a></li></ul></nav>' +
    '<section aria-labelledby="h-start" data-nav-label="Start here"><h2 id="h-start">'+P("startH","Start here")+'</h2>' +
      '<p class="lead">'+P("startLead","")+'</p>' +
      '<ol class="arch-steps">'+start+'</ol>' +
      '<p class="hint">'+P("hintA","The switch at the bottom of your screen flips the whole room.")+' Want the definitions? <a href="#h-glossary">Jump to the glossary</a>.</p></section>' +

    '<section aria-labelledby="h-throne" data-nav-label="The throne"><h2 id="h-throne">The Empty Throne</h2>' +
      '<p class="lead">'+pair(W.throne.heal, W.throne.feed)+'</p>' +
      '<figure class="switch-heart" id="switch-heart">' +
        '<div class="sh-art">' +
          '<canvas class="heart-scrub sh-heal" data-frames="/assets/beacons/cultivated/" data-count="30" role="img" aria-label="The Cultivated Heart"></canvas>' +
          '<canvas class="heart-scrub sh-feed" data-frames="/assets/beacons/corrupted/" data-count="30" role="img" aria-label="The Corrupted Heart"></canvas>' +
          '<video id="heart-vid" muted playsinline preload="auto" poster="/assets/hearts/heart-cultivated.webp" data-art="/assets/hearts/heart-cultivated.webp" aria-hidden="true"></video>' +
        '</div>' +
        '<figcaption>'+pair(W.heart.heal, W.heart.feed)+'</figcaption>' +
      '</figure></section>' +

    /* The Round Table now lives here: this section is the doorway to the eight office rooms
       (the old /study/hall/offices/ address points to #round-table). */
    '<section aria-labelledby="h-offices" data-nav-label="The Round Table" id="round-table"><h2 id="h-offices">'+P("officesH","The eight offices")+'</h2>' +
      '<p class="lead">'+P("officesLead","")+'</p>' +
      '<p class="lead">The Round Table: eight offices and the Empty Throne. The Throne of Context is a seat at the table, but not one of the eight offices. Every one has a light side and a dark side. Flip the whole room with the switch at the bottom of your screen, or open an office and flip it there.</p>' +
      fold('Open the Round Table: the eight offices', '<div class="offices">'+offices+'</div>') +
      '<p class="hint" style="margin-top:14px">Every job out there is some mix of these eight. <a href="/study/hall/role-translator/">Try the Role Translator</a>: type a job and see its offices.</p></section>' +

    '<section aria-labelledby="h-chain" data-nav-label="Chain of handling"><h2 id="h-chain">The chain of handling</h2>' +
      '<p class="lead">'+P("chainLead","")+'</p>' +
      fold('Show the chain, step by step', '<ol class="chain">'+chain+'</ol>') + '</section>' +

    '<section aria-labelledby="h-gates" data-nav-label="The Five Gates"><h2 id="h-gates">The Five Gates</h2>' +
      '<p class="lead">'+P("seatsLead","")+'</p>' +
      '<dl class="seats">'+seats+'</dl><p class="rule">'+pair(W.seatsRule, W.seatsRuleFeed||W.seatsRule)+'</p></section>' +

    '<section aria-labelledby="h-loops" data-nav-label="The two loops"><h2 id="h-loops">'+pair(W.loops.heal.title, W.loops.feed.title)+'</h2>' +
      '<div class="loop"><div class="loop-ring" aria-hidden="true"></div><p class="lead">'+pair(W.loops.heal.body, W.loops.feed.body)+'</p></div></section>' +

    '<section aria-labelledby="h-cases" data-nav-label="The Casebook"><h2 id="h-cases">The Casebook</h2>' +
      '<p class="lead">The cases live in their own room. That is where we run the method on real situations, side by side with you, and where you can open one of your own.</p>' +
      '<div class="btns"><a class="btn solid" href="/study/casebook/">Go to the Casebook</a></div></section>' +

    '<section aria-labelledby="h-glossary" data-nav-label="Glossary"><h2 id="h-glossary">'+P("glossH","Glossary")+'</h2>' +
      fold('Show the glossary', '<dl class="gloss">'+gloss+'</dl>') + '</section>' +

    '<section aria-labelledby="h-next" data-nav="off" class="next-door"><h2 id="h-next">'+P("nextH","Next door")+'</h2>' +
      '<p class="lead">'+P("nextLead","")+'</p>' +
      '<div class="btns"><a class="btn solid" href="/home/">Home <small>(The Crossroads)</small></a></div></section>' +

    '<footer>&copy; '+new Date().getFullYear()+' Prologic Strategies LLC &middot; Bronx, New York</footer>';

  /* A link to anything inside a folded section opens that fold first. */
  function openFor(hash){
    if(!hash || hash.length < 2) return;
    var t = document.getElementById(decodeURIComponent(hash.slice(1))); if(!t) return;
    var d = t.closest ? t.closest("details.afold") : null;
    if(!d && /^#(h-offices|round-table|h-chain|h-glossary)$/.test(hash)){ var sec = t.closest("section"); d = sec && sec.querySelector("details.afold"); }
    if(d){ d.open = true; return t; }
  }
  var t0 = openFor(location.hash); if(t0) setTimeout(function(){ t0.scrollIntoView(); }, 80);
  window.addEventListener("hashchange", function(){ openFor(location.hash); });
  root.addEventListener("click", function(e){ var a = e.target.closest && e.target.closest('a[href^="#"]'); if(a) openFor(a.getAttribute("href")); });


  /* ---------- the switch ---------- */
  var body = document.body, btn = document.getElementById("mode-switch"), status = document.getElementById("mode-status");
  /* the heart: plays its change when the switch flips, then rests on the side you're on */
  var heart = document.getElementById("heart-vid");
  var HEART = { heal:{ still:"/assets/hearts/heart-cultivated.webp", clip:"/assets/hearts/heal.mp4", from:"/assets/hearts/heart-corrupted.webp" },
                feed:{ still:"/assets/hearts/heart-corrupted.webp",  clip:"/assets/hearts/feed.mp4", from:"/assets/hearts/heart-cultivated.webp" } };
  /* At rest, the side's beacon scrubs with scroll (heart-scrub.js). On a flip, the change clip
     plays over it, then hands back to the other side's beacon. */
  var heartArt = heart && heart.parentNode, heartTimer = 0;
  function heartRest(feed){ if(!heart) return; clearTimeout(heartTimer); heartArt.classList.remove("flipping"); heart.pause(); heart.removeAttribute("src"); heart.load(); heart.poster = HEART[feed?"feed":"heal"].still; }
  function heartPlay(feed){
    if(!heart) return;
    var h = HEART[feed?"feed":"heal"];
    heart.poster = h.from; heart.src = h.clip;
    heartArt.classList.add("flipping");
    clearTimeout(heartTimer); heartTimer = setTimeout(function(){ heartRest(feed); }, 6000);
    setTimeout(function(){ var p = heart.play(); if(p && p.catch) p.catch(function(){ heartRest(feed); }); }, 450);
  }
  if(heart){
    (new Image()).src = HEART.feed.still;
    heart.addEventListener("error", function(){ heartRest(body.classList.contains("feeding")); });
    heart.addEventListener("ended", function(){ setTimeout(function(){ heartRest(body.classList.contains("feeding")); }, 250); });
  }

  function setMode(feed, still){
    body.classList.toggle("feeding", feed);
    if(still) heartRest(feed); else heartPlay(feed);
    btn.setAttribute("aria-checked", feed ? "true" : "false");
    try{ sessionStorage.setItem("ps-hall-mode", feed ? "feed" : "heal"); }catch(e){}
  }
  try{ if(sessionStorage.getItem("ps-hall-mode")==="feed") setMode(true, true); }catch(e){}

  function announce(feed){
    status.textContent = feed ? "Feeding side. Each office now shows how it goes wrong."
                              : "Healing side. Each office now shows how it works when it's right.";
  }

  function flip(){
    if(window.PrologicHeartFlip && PrologicHeartFlip.busy()) return;
    var feed = !body.classList.contains("feeding");
    /* the heart change plays over the whole screen (heart-flip.js, shared by every switch); the room swaps underneath halfway */
    function swap(){ setMode(feed, true); window.scrollTo(window.scrollX, window.scrollY); }
    if(window.PrologicHeartFlip) PrologicHeartFlip.play(feed, swap, function(){ announce(feed); });
    else { swap(); announce(feed); }
  }
  btn.addEventListener("click", flip);

  /* ---------- side by side ---------- */
  var both = document.getElementById("both-btn");
  function setBoth(on, say){
    body.classList.toggle("both", on);
    both.setAttribute("aria-pressed", on ? "true" : "false");
    both.textContent = on ? "Back to one side at a time" : "Show both sides side by side";
    btn.hidden = on;
    try{ localStorage.setItem("prologic.hall.both", on ? "1" : "0"); }catch(e){}
    if(say) status.textContent = on ? "Showing both sides. Each line now gives the Role, then the Ruse." : (body.classList.contains("feeding") ? "Showing the feeding side only." : "Showing the healing side only.");
  }
  if(both){
    try{ if(localStorage.getItem("prologic.hall.both")==="1") setBoth(true, false); }catch(e){}
    both.addEventListener("click", function(){ setBoth(!body.classList.contains("both"), true); });
  }
})();
