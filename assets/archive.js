/* The Hall of the Empty Throne: builds the page from archive-words.js
   and runs the Healing / Feeding switch.
   The switch: tiles of darkness (or light) grow out from the switch,
   the page changes underneath, then the tiles crumble away.
   No flashing, no flicker. Reduced-motion visitors get a soft fade. */
(function(){
  "use strict";
  var W = window.ARCHIVE; if(!W) return;
  var root = document.getElementById("archive-root");
  var reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
  function pair(heal, feed, tag){ tag=tag||"span";
    return '<'+tag+' class="h">'+esc(heal)+'</'+tag+'><'+tag+' class="f">'+esc(feed)+'</'+tag+'>'; }

  document.getElementById("arch-intro").innerHTML = pair(W.intro.heal, W.intro.feed);

  var start = W.start.map(function(s,i){
    return '<li><b>'+(i+1)+'. '+esc(s.t)+'</b><span>'+esc(s.d)+'</span></li>'; }).join("");

  var offices = W.offices.map(function(o){
    return '<article class="office" id="office-'+o.key+'">' +
      '<img class="heal-word" src="/assets/offices/'+o.icon+'-light.jpg" alt="" width="96" height="115">' +
      '<img class="feed-word" src="/assets/offices/'+o.icon+'-dark.jpg" alt="" width="96" height="115">' +
      '<div class="o-body">' +
        '<h3><span class="o-proper">'+esc(o.proper)+'</span> <span class="o-every">the '+esc(o.everyday)+'</span></h3>' +
        '<p class="o-meta"><span>Seat: '+esc(o.seat)+'</span><span>Home: '+esc(o.home)+'</span></p>' +
        '<p class="o-duty">'+esc(o.duty)+'</p>' +
        '<p class="o-face"><b class="h">When it heals</b><b class="f">When it feeds</b> '+pair(o.heal,o.feed)+'</p>' +
      '</div></article>'; }).join("");

  var chain = W.chain.map(function(c){ return '<li><b>'+esc(c[0])+'</b> '+esc(c[1])+'</li>'; }).join("");
  var seats = W.seats.map(function(s){ return '<div class="seat"><dt>'+esc(s[0])+'</dt><dd>'+esc(s[1])+'</dd></div>'; }).join("");
  var cases = W.cases.map(function(c){
    return '<li class="case"><span class="c-n">'+esc(c.n)+'</span><b>'+esc(c.t)+'</b>' +
      (c.d?'<span class="c-d">'+esc(c.d)+'</span>':'') + '<span class="c-s">'+esc(c.s)+'</span></li>'; }).join("");
  var rules = W.rules.map(function(r){ return '<li>'+esc(r)+'</li>'; }).join("");
  var gloss = W.glossary.map(function(g){ return '<div><dt>'+esc(g[0])+'</dt><dd>'+esc(g[1])+'</dd></div>'; }).join("");
  var domainOpts = W.domains.map(function(d){ return '<option>'+esc(d)+'</option>'; }).join("");
  var officeChecks = W.offices.map(function(o){
    return '<label class="chk"><input type="checkbox" name="Office: '+esc(o.proper)+'" value="Yes">'+esc(o.proper)+' / '+esc(o.everyday)+'</label>'; }).join("") +
    '<label class="chk"><input type="checkbox" name="Office: not sure" value="Yes">Not sure yet</label>';

  root.innerHTML =
    '<section aria-labelledby="h-start" data-nav-label="Start here"><h2 id="h-start">Start here</h2>' +
      '<p class="lead">You don\'t need to know the lore to use this room. Read it in this order:</p>' +
      '<ol class="arch-steps">'+start+'</ol>' +
      '<p class="hint">The switch at the bottom of your screen flips the whole room. Want the definitions? <a href="#h-glossary">Jump to the glossary</a>.</p></section>' +

    '<section aria-labelledby="h-throne" data-nav-label="The throne"><h2 id="h-throne">The Empty Throne</h2>' +
      '<p class="lead">'+pair(W.throne.heal, W.throne.feed)+'</p>' +
      '<figure class="switch-heart" id="switch-heart">' +
        '<div class="sh-art"><video id="heart-vid" muted playsinline preload="auto" poster="/assets/hearts/heart-cultivated.webp" data-art="/assets/hearts/heart-cultivated.webp" aria-hidden="true"></video></div>' +
        '<figcaption>'+pair(W.heart.heal, W.heart.feed)+'</figcaption>' +
      '</figure></section>' +

    '<section aria-labelledby="h-offices" data-nav-label="The offices"><h2 id="h-offices">The eight offices</h2>' +
      '<p class="lead">Every job, anywhere, is one of these hats or a mix of them. The spectrum is small, but the combinations multiply.</p>' +
      '<div class="offices">'+offices+'</div></section>' +

    '<section aria-labelledby="h-chain" data-nav-label="Chain of handling"><h2 id="h-chain">The chain of handling</h2>' +
      '<p class="lead">How a case moves around the table, from the field to the record.</p>' +
      '<ol class="chain">'+chain+'</ol></section>' +

    '<section aria-labelledby="h-seats" data-nav-label="The Five Seats"><h2 id="h-seats">The Five Seats</h2>' +
      '<p class="lead">Every case gets the same five questions before anything else.</p>' +
      '<dl class="seats">'+seats+'</dl><p class="rule">'+esc(W.seatsRule)+'</p></section>' +

    '<section aria-labelledby="h-loops" data-nav-label="The two loops"><h2 id="h-loops">'+pair(W.loops.heal.title, W.loops.feed.title)+'</h2>' +
      '<div class="loop"><div class="loop-ring" aria-hidden="true"></div><p class="lead">'+pair(W.loops.heal.body, W.loops.feed.body)+'</p></div></section>' +

    '<section aria-labelledby="h-cases" data-nav-label="Casebook"><h2 id="h-cases">The casebook</h2>' +
      '<p class="lead">Real cases, run through the offices, the Five Seats and the loop check. Full files are on the way.</p>' +
      '<ul class="cases">'+cases+'</ul></section>' +

    '<section aria-labelledby="h-open" data-nav-label="Open a case" id="open-case"><h2 id="h-open">Open a case</h2>' +
      '<p class="lead">Got something you want looked at? A thing that already happened, something going on right now, or something coming up. Walk it through the filter and send it in. We\'ll work it with you.</p>' +
      '<div class="rules"><h3>Rules of the Hall</h3><ul>'+rules+'</ul></div>' +
      '<form class="case-form" id="case-form" action="https://formsubmit.co/3b9d9b3f7d2fcb9dd865025c5daf24c0" method="POST">' +
        '<input type="hidden" name="_subject" value="New case request from the Hall of the Empty Throne">' +
        '<input type="hidden" name="_template" value="table">' +
        '<input type="hidden" name="_next" value="https://prologicstrategies.com/archive/#case-sent">' +
        '<input type="text" name="_honey" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<fieldset><legend>1. What is it?</legend>' +
          '<label>Name the case<input type="text" name="Case" required placeholder="A school bus contract, a landlord dispute, a new city program..."></label>' +
          '<label>Where does it stand?<select name="Status" required><option value="">Pick one</option><option>Resolved (already happened)</option><option>In motion (happening now)</option><option>Upcoming (hasn\'t happened yet)</option></select></label>' +
          '<label>Which part of life does it touch?<select name="Domain" required><option value="">Pick one</option>'+domainOpts+'</select></label></fieldset>' +
        '<fieldset><legend>2. Which offices look involved? Pick any.</legend><div class="chk-grid">'+officeChecks+'</div></fieldset>' +
        '<fieldset><legend>3. The Five Seats. Answer what you can.</legend>' +
          '<label>Who pays?<input type="text" name="Who pays"></label>' +
          '<label>Who benefits?<input type="text" name="Who benefits"></label>' +
          '<label>Who consents?<input type="text" name="Who consents"></label>' +
          '<label>Who checks?<input type="text" name="Who checks"></label></fieldset>' +
        '<fieldset><legend>4. Your gut read on the loop</legend><div class="chk-grid">' +
          '<label class="chk"><input type="radio" name="Loop" value="Feeding" required>Feeding</label>' +
          '<label class="chk"><input type="radio" name="Loop" value="Healing">Healing</label>' +
          '<label class="chk"><input type="radio" name="Loop" value="Not sure">Not sure</label></div></fieldset>' +
        '<fieldset><legend>5. What you know</legend>' +
          '<label>Tell it in your own words<textarea name="Story" rows="5" required></textarea></label>' +
          '<label>Public links or sources (news, records, posts)<textarea name="Sources" rows="2"></textarea></label></fieldset>' +
        '<fieldset><legend>6. How do we reach you?</legend>' +
          '<label>Your name<input type="text" name="Name" required autocomplete="name"></label>' +
          '<label>Email<input type="email" name="email" required autocomplete="email"></label></fieldset>' +
        '<label class="chk agree"><input type="checkbox" name="Agreed to the Rules of the Hall" value="Yes" required>I\'m sticking to the Rules of the Hall: systems and roles, public sources, no private info.</label>' +
        '<div class="btns"><button type="submit" class="btn solid">Send the case</button></div>' +
      '</form>' +
      '<p class="sent" id="case-sent" tabindex="-1" hidden>Case received. We\'ll reach out once it\'s on the table.</p></section>' +

    '<section aria-labelledby="h-glossary" data-nav-label="Glossary"><h2 id="h-glossary">Glossary</h2>' +
      '<dl class="gloss">'+gloss+'</dl></section>' +

    '<section aria-labelledby="h-next" data-nav="off" class="next-door"><h2 id="h-next">Next door</h2>' +
      '<p class="lead">Back to the Crossroads, or to the Quest Board for help you can book today.</p>' +
      '<div class="btns"><a class="btn solid" href="/home/">The Crossroads</a><a class="btn ghost" href="/quests/">The Quest Board</a></div></section>' +

    '<footer>&copy; '+new Date().getFullYear()+' Prologic Strategies LLC &middot; Bronx, New York</footer>';

  if(location.hash === "#case-sent"){
    var s=document.getElementById("case-sent"); s.hidden=false;
    document.getElementById("case-form").hidden=true; setTimeout(function(){s.focus();},300);
  }

  /* ---------- the switch ---------- */
  var body = document.body, btn = document.getElementById("mode-switch"), status = document.getElementById("mode-status");
  var busy = false;
  /* the heart: plays its change when the switch flips, then rests on the side you're on */
  var heart = document.getElementById("heart-vid");
  var HEART = { heal:{ still:"/assets/hearts/heart-cultivated.webp", clip:"/assets/hearts/heal.mp4", from:"/assets/hearts/heart-corrupted.webp" },
                feed:{ still:"/assets/hearts/heart-corrupted.webp",  clip:"/assets/hearts/feed.mp4", from:"/assets/hearts/heart-cultivated.webp" } };
  function heartRest(feed){ if(!heart) return; heart.removeAttribute("src"); heart.load(); heart.poster = HEART[feed?"feed":"heal"].still; }
  function heartPlay(feed){
    if(!heart) return;
    var h = HEART[feed?"feed":"heal"];
    if(reduce){ heartRest(feed); return; }
    heart.poster = h.from; heart.src = h.clip;
    setTimeout(function(){ var p = heart.play(); if(p && p.catch) p.catch(function(){ heartRest(feed); }); }, 450);
  }
  if(heart){ (new Image()).src = HEART.feed.still; heart.addEventListener("error", function(){ heartRest(body.classList.contains("feeding")); }); }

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
    if(busy) return; busy = true;
    var feed = !body.classList.contains("feeding");
    if(reduce || !document.body.animate){
      body.classList.add("dimming");
      setTimeout(function(){ setMode(feed); body.classList.remove("dimming"); announce(feed); busy=false; }, 260);
      return;
    }
    var r = btn.getBoundingClientRect(), ox = r.left + r.width/2, oy = r.top + r.height/2;
    var vw = window.innerWidth, vh = window.innerHeight, size = vw < 700 ? 44 : 58;
    var cols = Math.ceil(vw/size), rows = Math.ceil(vh/size), maxD = Math.hypot(Math.max(ox, vw-ox), Math.max(oy, vh-oy));
    var veil = document.createElement("div"); veil.className = "veil " + (feed ? "to-feed" : "to-heal"); veil.setAttribute("aria-hidden","true");
    veil.style.gridTemplateColumns = "repeat("+cols+","+size+"px)";
    var tiles = [];
    for(var y=0;y<rows;y++) for(var x=0;x<cols;x++){
      var t = document.createElement("i");
      var d = Math.hypot(x*size+size/2-ox, y*size+size/2-oy)/maxD;
      t.dataset.d = d; t.style.setProperty("--tone", (Math.random()*0.16).toFixed(2));
      veil.appendChild(t); tiles.push(t);
    }
    document.body.appendChild(veil);
    var grow = 520, spread = 620;
    tiles.forEach(function(t){
      var d = +t.dataset.d, jitter = Math.random()*120;
      t.animate([{opacity:0, transform:"scale(.15) rotate(18deg)"},{opacity:1, transform:"scale(1.04) rotate(0)"}],
        {duration:grow, delay:d*spread + jitter, easing:"cubic-bezier(.2,.7,.2,1)", fill:"both"});
    });
    setTimeout(function(){
      setMode(feed); window.scrollTo(window.scrollX, window.scrollY);
      tiles.forEach(function(t){
        var d = +t.dataset.d, fall = 40 + Math.random()*140, spin = (Math.random()*60-30);
        t.animate([{opacity:1, transform:"translateY(0) rotate(0) scale(1)"},
                   {opacity:0, transform:"translateY("+fall+"px) rotate("+spin+"deg) scale(.35)"}],
          {duration:700, delay:(1-d)*480 + Math.random()*160, easing:"cubic-bezier(.5,0,.75,.2)", fill:"both"});
      });
      setTimeout(function(){ veil.remove(); announce(feed); busy=false; }, 1400);
    }, grow + spread + 160);
  }
  btn.addEventListener("click", flip);
})();
