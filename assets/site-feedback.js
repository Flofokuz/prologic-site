/* =====================================================================
   SITE FEEDBACK: the "how does the site feel?" card and its feedback panel.
   ---------------------------------------------------------------------
   Loaded by assets/showcase.js (no page needs its own script line).
   • Once per device: a Site feedback card pops up near the bottom, after the
     visitor has scrolled or stayed a while. One pop-up at a time: it waits for
     the welcome window, guided walks, the menu and any other panel to close,
     then gives them a few seconds before it speaks up (busy() below).
       OK        the card slides into the offers in the bottom-left corner.
       Feedback  opens the feedback panel.
       Close     closes the card and leaves the offers the way they were.
     The choice is remembered on this device ("prologic.feedback.v1"), so the
     card pops up once. The panel stays one press away: the Site feedback card
     in the corner rotation, and the Feedback button under the corner cards.
   • The panel asks a few one-tap questions (how busy the site feels, what to
     keep or cut) and two optional text boxes. Answers are kept on this device
     so nothing is lost, then sent one of two ways:
       1. Supabase, once assets/auth-config.js has a url and anonKey AND the
          site_feedback table exists (_tools/site-feedback-setup.sql).
       2. Until then, "Send" opens the visitor's email app with the answers
          filled in, addressed to SEND_TO below. "Copy my answers" is there for
          anyone without an email app.
   • Keyboard and screen reader: the card is a labelled region near the top of
     the page's reading order (just before <main>), Escape closes it, the panel
     is a native <dialog> (focus stays inside, Escape closes, focus returns to
     the button that opened it), and every result is read out from a live
     region that is on the page from the start.
   • Sound cues (opt-in, assets/audio-cues.js): OK and Feedback rise, Close falls.
   Words written by Claude are marked data-voice="claude".
   ===================================================================== */
(function () {
  "use strict";
  if (window.PrologicFeedback) return;

  var KEY = "prologic.feedback.v1";
  var SEND_TO = "prologicstrategies@gmail.com"; /* already the site's contact for playtest answers */
  var ACC = "#ff8c00";
  var reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  function get() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
  function put(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function cue(n) { try { if (window.PrologicAudioCues) window.PrologicAudioCues.cue(n); } catch (e) {} }

  var st = get();

  /* ---------- the questions ---------- */
  var SCALES = [
    { id: "busy", q: "How busy does the site feel?", opts: ["Calm and clear", "About right", "A little busy", "Too much going on"] },
    { id: "find", q: "How easy was it to find what you came for?", opts: ["Easy", "Took a minute", "I got lost"] }
  ];
  var PARTS = [
    { id: "cards", q: "The offer cards in the corner" },
    { id: "motion", q: "Things that move (banners, page turns, sliding cards)" },
    { id: "colors", q: "The colors and the purple background" },
    { id: "menu", q: "The top menu" },
    { id: "flips", q: "The Role and Ruse flip switches" },
    { id: "pictures", q: "The pictures and page banners" },
    { id: "cues", q: "Sound cues, if you've tried them" }
  ];
  var KEEP = ["Keep it", "Not sure", "Cut it"];

  var CSS =
    /* The pop-up card: same build as the corner offer cards (band, tag, headline), in the flyer's orange. */
    ".fb-pop{position:fixed;left:50%;bottom:24px;z-index:59;width:min(420px,calc(100vw - 32px));transform:translateX(-50%);font-family:Oswald,'Arial Narrow',system-ui,sans-serif;transform-origin:0 100%}" +
    ".fb-pop.fb-hold{visibility:hidden}" +
    ".fb-pop.fb-in{animation:fbIn .55s cubic-bezier(.2,.8,.2,1) both}@keyframes fbIn{from{opacity:0;transform:translate(-50%,24px)}to{opacity:1;transform:translateX(-50%)}}" +
    ".fb-pop.fb-go{transition:transform .55s cubic-bezier(.45,0,.2,1),opacity .55s ease}" +
    ".fb-pop.fb-bye{transition:opacity .3s ease,transform .3s ease;opacity:0;transform:translate(-50%,16px)}" +
    ".fb-card{position:relative;background:#0b0b0b;color:#f4f4f0;border:2px solid " + ACC + ";border-radius:12px;box-shadow:0 14px 40px rgba(0,0,0,.6);overflow:hidden}" +
    ".fb-band{display:flex;justify-content:space-between;gap:0 10px;flex-wrap:wrap;background:" + ACC + ";color:#000;padding:3px 12px;font-size:12px;line-height:16px;font-weight:600;border-bottom:2px solid rgba(0,0,0,.35)}" +
    ".fb-band b{letter-spacing:.12em;text-transform:uppercase;font-weight:600}.fb-band b:before{content:'\\25B8\\00a0'}" +
    ".fb-main{padding:10px 16px 14px}" +
    ".fb-tag{font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:" + ACC + ";margin:0 0 3px}" +
    ".fb-head{font-family:'Archivo Black',Impact,sans-serif;font-size:21px;line-height:1.12;margin:0 0 6px;color:#f4f4f0}" +
    ".fb-head em{font-style:normal;color:#fefc8f}" +
    ".fb-body{font-size:15px;line-height:1.35;color:#dcdcd6;margin:0 0 4px}" +
    ".fb-hint{font-size:13px;line-height:1.3;color:#c9c9c2;margin:0 0 10px}" +
    ".fb-row{display:flex;flex-wrap:wrap;gap:8px}" +
    ".fb-b{font:600 15px/1 Oswald,system-ui,sans-serif;letter-spacing:.04em;min-height:40px;padding:0 16px;border-radius:999px;cursor:pointer;border:1px solid rgba(254,252,143,.55);background:#000;color:#fefc8f}" +
    ".fb-b:hover,.fb-b:focus-visible{background:#fefc8f;color:#000;outline:3px solid " + ACC + ";outline-offset:2px}" +
    ".fb-b.fb-main-b{background:#fefc8f;color:#000;border-color:#fefc8f}" +
    ".fb-b.fb-main-b:hover,.fb-b.fb-main-b:focus-visible{background:#fff}" +
    ".fb-x{margin-left:auto}" +
    ".fb-sr{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}" +
    /* The feedback panel: a native dialog on a solid dark sheet (never straight on the gradient). */
    ".fb-dlg{width:min(620px,calc(100vw - 24px));max-height:calc(100vh - 32px);padding:0;border:2px solid " + ACC + ";border-radius:14px;background:#0b0b0b;color:#f4f4f0;font-family:Oswald,'Arial Narrow',system-ui,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.7)}" +
    ".fb-dlg::backdrop{background:rgba(6,3,20,.72)}" +
    ".fb-dlg form{margin:0}" +
    ".fb-dlg .fb-band{position:sticky;top:0;z-index:1;font-size:13px}" +
    ".fb-pad{padding:14px 20px 18px}" +
    ".fb-dlg h2{font-family:'Archivo Black',Impact,sans-serif;font-size:24px;line-height:1.1;margin:2px 0 6px;color:#f4f4f0}" +
    ".fb-dlg p{font-size:15px;line-height:1.4;color:#dcdcd6;margin:0 0 12px}" +
    ".fb-dlg h3{font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:" + ACC + ";margin:16px 0 6px;font-weight:600}" +
    ".fb-dlg fieldset{border:1px solid rgba(255,255,255,.2);border-radius:10px;margin:0 0 8px;padding:8px 12px 10px}" +
    ".fb-dlg legend{font-size:15px;color:#f4f4f0;padding:0 6px}" +
    ".fb-opts{display:flex;flex-wrap:wrap;gap:6px}" +
    ".fb-opts label{position:relative;display:inline-flex}" +
    ".fb-opts input{position:absolute;opacity:0;width:100%;height:100%;margin:0;cursor:pointer}" +
    ".fb-opts span{display:inline-block;padding:7px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.38);font-size:14px;line-height:1.15;color:#f4f4f0;background:#141414}" +
    ".fb-opts input:checked+span{background:#fefc8f;color:#000;border-color:#fefc8f}" +
    ".fb-opts input:checked+span:before{content:'\\2713\\00a0'}" +
    ".fb-opts input:focus-visible+span{outline:3px solid " + ACC + ";outline-offset:2px}" +
    ".fb-keep fieldset{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px}" +
    ".fb-keep legend{float:left;max-width:52%;padding:4px 0}" +
    ".fb-dlg label.fb-l{display:block;font-size:15px;color:#f4f4f0;margin:10px 0 4px}" +
    ".fb-dlg textarea{width:100%;box-sizing:border-box;min-height:70px;border-radius:8px;border:1px solid rgba(255,255,255,.38);background:#141414;color:#f4f4f0;font:15px/1.4 system-ui,sans-serif;padding:8px 10px}" +
    ".fb-dlg textarea:focus-visible{outline:3px solid " + ACC + ";outline-offset:1px;border-color:" + ACC + "}" +
    ".fb-dlg .fb-row{margin-top:14px}" +
    ".fb-msg{min-height:1.4em;margin:10px 0 0!important;color:#fefc8f!important}" +
    /* Below wide screens the card sits above the bottom row, clear of the offers tab and the page-tools dock. */
    /* already up when someone starts on a form that sends to us: step aside until they leave it */
    'body:has(form[action*="formsubmit.co"]:focus-within) .fb-pop,body:has(form[data-calm]:focus-within) .fb-pop{visibility:hidden}' +
    "@media (max-width:1239px){.fb-pop{bottom:76px}}" +
    /* pages with a Role and Ruse switch floating at the bottom: sit above it */
    ".fb-pop.fb-up{bottom:92px}@media (max-width:640px){.fb-pop.fb-up{bottom:140px}}" +
    "@media (max-width:640px){body.ql-lift .fb-pop{bottom:140px}}" +
    "@media (max-width:640px){.fb-keep legend{float:none;max-width:none}.fb-head{font-size:19px}}" +
    "@media (prefers-reduced-motion:reduce){.fb-pop,.fb-pop.fb-in,.fb-pop.fb-go,.fb-pop.fb-bye{animation:none;transition:none}}" +
    "@media print{.fb-pop,.fb-dlg{display:none!important}}";

  var live, dlg, msg, opener = null, styled = false;

  function style() {
    if (styled) return; styled = true;
    var s = document.createElement("style");
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  function say(text) {
    if (!live) return;
    live.textContent = "";
    setTimeout(function () { live.textContent = text; }, 120);
  }
  function makeLive() {
    live = document.createElement("div");
    live.className = "fb-sr";
    live.setAttribute("aria-live", "polite");
    live.setAttribute("data-noref", "");
    document.body.appendChild(live);
  }

  /* ---------- the pop-up card ---------- */
  function popUp() {
    style();
    var pop = document.createElement("section");
    pop.className = "fb-pop" + (reduce ? "" : " fb-in") + (document.querySelector(".mode-switch,.flip-float") ? " fb-up" : "");
    pop.setAttribute("aria-labelledby", "fb-pop-h");
    pop.setAttribute("aria-describedby", "fb-pop-d");
    pop.setAttribute("data-noref", "");
    pop.innerHTML =
      '<div class="fb-card">' +
      '<div class="fb-band"><b data-voice="claude">Site feedback</b><span data-voice="claude">Takes a minute</span></div>' +
      '<div class="fb-main">' +
      '<p class="fb-tag" data-voice="claude">New here or back again?</p>' +
      '<h2 class="fb-head" id="fb-pop-h" data-voice="claude">Is the site <em>easy on the eyes</em>, or too much?</h2>' +
      '<p class="fb-body" id="fb-pop-d" data-voice="claude">We&rsquo;re tidying up. Tell Flofokuz what works for you and what feels like clutter.</p>' +
      '<p class="fb-hint" id="fb-pop-hint" data-voice="claude">OK tucks this card in with our offers, in the bottom corner.</p>' +
      '<div class="fb-row">' +
      '<button type="button" class="fb-b fb-main-b" data-fb="ok" data-cue="forward" aria-describedby="fb-pop-hint">OK</button>' +
      '<button type="button" class="fb-b" data-fb="open" data-cue="forward" aria-haspopup="dialog">Feedback</button>' +
      '<button type="button" class="fb-b fb-x" data-fb="close" data-cue="reverse">Close</button>' +
      "</div></div></div>";
    var main = document.querySelector("main");
    if (main && main.parentNode) main.parentNode.insertBefore(pop, main);
    else document.body.appendChild(pop);

    function done(choice) { st.choice = choice; st.at = new Date().toISOString(); put(st); }

    pop.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-fb]");
      if (!b) return;
      var what = b.getAttribute("data-fb");
      if (what === "open") { openPanel(b); return; }
      if (what === "ok") { done("ok"); toCorner(pop); return; }
      if (what === "close") { done("closed"); closePop(pop); }
    });
    pop.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !(dlg && dlg.open)) { e.preventDefault(); cue("reverse"); done("closed"); closePop(pop); }
    });
  }

  function api() { return window.PrologicShowcaseAPI || null; }

  /* Hand the main reading spot back to the page once the card is gone. */
  function focusMain() {
    var m = document.querySelector("main");
    if (!m) return;
    if (!m.hasAttribute("tabindex")) {
      m.setAttribute("tabindex", "-1");
      m.addEventListener("blur", function un() { m.removeAttribute("tabindex"); m.removeEventListener("blur", un); });
    }
    try { m.focus({ preventScroll: true }); } catch (e) { m.focus(); }
  }

  function toCorner(pop) {
    var sc = api();
    var hadFocus = pop.contains(document.activeElement);
    function finish() {
      if (pop.parentNode) pop.parentNode.removeChild(pop);
      if (sc) sc.show(true);
      if (hadFocus && sc && sc.focus) sc.focus();
      say("Thanks. The card moved in with our offers in the bottom left corner. The Feedback button is under the cards whenever you want it.");
    }
    if (reduce || !sc || !sc.target) { finish(); return; }
    var from = pop.getBoundingClientRect();
    var to = sc.target();
    var s = to.width / from.width;
    var dx = to.left - from.left, dy = to.bottom - from.bottom;
    /* Pin the card where it sits (dropping the centring), then slide its bottom-left corner onto the corner cards' spot. */
    pop.classList.remove("fb-in");
    pop.style.left = from.left + "px";
    pop.style.transform = "none";
    void pop.offsetWidth;
    pop.classList.add("fb-go");
    pop.style.transform = "translate(" + dx + "px," + dy + "px) scale(" + s + ")";
    pop.style.opacity = ".2";
    var ended = false;
    function end() { if (ended) return; ended = true; finish(); }
    pop.addEventListener("transitionend", end);
    setTimeout(end, 700);
  }

  function closePop(pop) {
    var hadFocus = pop.contains(document.activeElement);
    function finish() {
      if (pop.parentNode) pop.parentNode.removeChild(pop);
      if (hadFocus) focusMain();
      say("Site feedback card closed. Our offers are still at the bottom left.");
    }
    if (reduce) { finish(); return; }
    pop.classList.remove("fb-in");
    pop.classList.add("fb-bye");
    setTimeout(finish, 320);
  }

  /* ---------- the feedback panel ---------- */
  function radios(name, opts, saved) {
    return '<div class="fb-opts">' + opts.map(function (o) {
      return '<label><input type="radio" name="' + name + '" value="' + esc(o) + '"' + (saved === o ? " checked" : "") + '><span>' + esc(o) + "</span></label>";
    }).join("") + "</div>";
  }

  function buildPanel() {
    style();
    var a = st.answers || {};
    dlg = document.createElement("dialog");
    dlg.className = "fb-dlg";
    dlg.setAttribute("aria-labelledby", "fb-dlg-h");
    dlg.setAttribute("data-noref", "");
    var html =
      '<form method="dialog" novalidate>' +
      '<div class="fb-band"><b data-voice="claude">Site feedback</b><span data-voice="claude">Every question is optional</span></div>' +
      '<div class="fb-pad">' +
      '<h2 id="fb-dlg-h" data-voice="claude">Tell us how the site feels</h2>' +
      '<p data-voice="claude">Flofokuz reads every answer and uses them to decide what stays and what goes. Skip anything you like. Your answers are saved on this device until you send them.</p>' +
      '<h3 data-voice="claude">Overall</h3>';
    SCALES.forEach(function (q) {
      html += '<fieldset><legend data-voice="claude">' + esc(q.q) + "</legend>" + radios("fb-" + q.id, q.opts, a[q.id]) + "</fieldset>";
    });
    html += '<h3 data-voice="claude">Keep it or cut it</h3><div class="fb-keep">';
    PARTS.forEach(function (q) {
      html += '<fieldset><legend data-voice="claude">' + esc(q.q) + "</legend>" + radios("fb-" + q.id, KEEP, a[q.id]) + "</fieldset>";
    });
    html += "</div>" +
      '<h3 data-voice="claude">In your words</h3>' +
      '<label class="fb-l" for="fb-like" data-voice="claude">What do you like about the site?</label>' +
      '<textarea id="fb-like" name="fb-like" maxlength="1500">' + esc(a.like || "") + "</textarea>" +
      '<label class="fb-l" for="fb-cut" data-voice="claude">What would you cut, calm down or change?</label>' +
      '<textarea id="fb-cut" name="fb-cut" maxlength="1500">' + esc(a.cut || "") + "</textarea>" +
      '<div class="fb-row">' +
      '<button type="button" class="fb-b fb-main-b" data-fb="send" data-cue="forward">Send to Flofokuz</button>' +
      '<button type="button" class="fb-b" data-fb="copy">Copy my answers</button>' +
      '<button type="button" class="fb-b fb-x" data-fb="shut" data-cue="reverse">Close</button>' +
      "</div>" +
      '<p class="fb-msg" role="status" data-voice="claude"></p>' +
      "</div></form>";
    dlg.innerHTML = html;
    document.body.appendChild(dlg);
    msg = dlg.querySelector(".fb-msg");

    dlg.addEventListener("change", function () { save(); });
    dlg.addEventListener("input", function (e) { if (e.target.tagName === "TEXTAREA") save(); });
    dlg.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-fb]");
      if (!b) return;
      var what = b.getAttribute("data-fb");
      if (what === "shut") shut();
      else if (what === "copy") copy();
      else if (what === "send") send();
    });
    dlg.addEventListener("cancel", function () { cue("reverse"); });
    dlg.addEventListener("close", function () {
      if (opener && document.contains(opener)) opener.focus();
      opener = null;
    });
  }

  function collect() {
    var a = {}, f = dlg.querySelector("form");
    SCALES.concat(PARTS).forEach(function (q) {
      var c = f.querySelector('input[name="fb-' + q.id + '"]:checked');
      if (c) a[q.id] = c.value;
    });
    var like = f.querySelector("#fb-like").value.trim(), cut = f.querySelector("#fb-cut").value.trim();
    if (like) a.like = like;
    if (cut) a.cut = cut;
    return a;
  }
  function save() { st.answers = collect(); st.saved = new Date().toISOString(); put(st); }
  function empty(a) { return !Object.keys(a).length; }

  function asText(a) {
    var lines = ["Site feedback from prologicstrategies.com", "Page: " + location.pathname, ""];
    SCALES.concat(PARTS).forEach(function (q) { if (a[q.id]) lines.push(q.q + ": " + a[q.id]); });
    if (a.like) lines.push("", "What I like:", a.like);
    if (a.cut) lines.push("", "What I'd cut or change:", a.cut);
    return lines.join("\n");
  }

  function copy() {
    save();
    var a = st.answers;
    if (empty(a)) { msg.textContent = "Pick an answer or write a line first, then copy."; return; }
    var t = asText(a);
    function ok() { msg.textContent = "Copied. Paste it in a message to Flofokuz on any of our socials."; }
    function no() { msg.textContent = "Your browser blocked copying. Select the text boxes and copy them by hand."; }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, no);
      else no();
    } catch (e) { no(); }
  }

  function supabaseReady() {
    var C = window.PrologicAuthConfig || {};
    return !!(C.url && C.anonKey && window.fetch) ? C : null;
  }

  function send() {
    save();
    var a = st.answers;
    if (empty(a)) { msg.textContent = "Pick an answer or write a line first, then send."; return; }
    var C = supabaseReady();
    if (C) {
      msg.textContent = "Sending…";
      fetch(C.url.replace(/\/+$/, "") + "/rest/v1/site_feedback", {
        method: "POST",
        headers: { "apikey": C.anonKey, "Authorization": "Bearer " + C.anonKey, "Content-Type": "application/json", "Prefer": "return=minimal" },
        body: JSON.stringify({ page: location.pathname.slice(0, 200), answers: a })
      }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        st.sent = new Date().toISOString(); put(st);
        msg.textContent = "Sent. Thank you, Flofokuz will read it.";
      }).catch(function () { byEmail(a, true); });
      return;
    }
    byEmail(a, false);
  }

  function byEmail(a, failed) {
    var href = "mailto:" + SEND_TO + "?subject=" + encodeURIComponent("Site feedback") + "&body=" + encodeURIComponent(asText(a));
    msg.textContent = (failed ? "We couldn't send it from the page, so your email app is opening instead. " : "Your email app is opening with your answers filled in. Press send there. ") +
      "No email app? Use Copy my answers.";
    location.href = href;
  }

  function shut() {
    if (typeof dlg.close === "function") { dlg.close(); return; }
    dlg.removeAttribute("open");
    dlg.dispatchEvent(new Event("close"));
  }

  function openPanel(from) {
    if (!dlg) buildPanel();
    opener = from || document.activeElement;
    msg.textContent = "";
    if (typeof dlg.showModal === "function") dlg.showModal();
    else dlg.setAttribute("open", "");
    var first = dlg.querySelector("input,textarea,button");
    if (first) first.focus();
  }

  window.PrologicFeedback = {
    open: openPanel,
    choice: function () { return st.choice || null; }
  };

  function canRemember() {
    try { localStorage.setItem(KEY + ".t", "1"); localStorage.removeItem(KEY + ".t"); return true; } catch (e) { return false; }
  }
  function boot() {
    makeLive();
    /* Only pop up where the answer can be remembered, so nobody sees it on every page. */
    if (!st.choice && canRemember()) whenReady(popUp);
  }

  /* Another floater is open: the welcome window, a guided walk, the Campus menu, the Quest Log,
     the sections sheet, an offer card's panel or any dialog. One pop-up at a time. */
  function busy() {
    /* A page can ask for quiet altogether, like the law pages, where someone may be dealing with something right now. */
    if (document.body.hasAttribute("data-calm")) return true;
    if (document.querySelector(".tw-back, .tw-toast, .pl-panel, .sn-side.open, .ql-gate:not([hidden])")) return true;
    /* smaller screens: the open Offers card sits where this one would */
    if (window.innerWidth < 1240 && document.querySelector(".sc-box:not(.sc-off)")) return true;
    var q = document.querySelector(".ql-panel");
    if (q && !q.hidden) return true;
    /* Someone is at a form that sends to us: stay out of the way until they're done with it. */
    var fs = document.querySelectorAll('form[action*="formsubmit.co"], form[data-calm]');
    for (var i = 0; i < fs.length; i++) {
      var r = fs[i].getBoundingClientRect();
      if (fs[i].contains(document.activeElement) || (r.height && r.top < window.innerHeight * 0.85 && r.bottom > 80)) return true;
    }
    if (document.querySelector(".snav-sheet.open, .snav-rail.open, dialog[open]:not(.fb-dlg)")) return true;
    return false;
  }
  /* Wait until the visitor has scrolled a little or stayed a while, and nothing else is open. */
  function whenReady(fn) {
    var went = false, t0 = Date.now(), last = 0, timer;
    function check() {
      if (went) return;
      if (busy()) { last = Date.now(); return; }
      if (last && Date.now() - last < 6000) return;   /* something just closed: let them breathe first */
      var scrolled = (window.pageYOffset || 0) > window.innerHeight * 0.4;
      var stayed = Date.now() - t0 > 20000;
      if (scrolled || stayed) {
        went = true; clearInterval(timer); window.removeEventListener("scroll", check);
        fn(); watch();
      }
    }
    window.addEventListener("scroll", check, { passive: true });
    timer = setInterval(check, 1000);
  }
  /* While the card is up, step aside whenever another floater opens. */
  function watch() {
    var t = setInterval(function () {
      var pop = document.querySelector(".fb-pop");
      if (!pop) { clearInterval(t); return; }
      if (pop.classList.contains("fb-go") || pop.classList.contains("fb-bye")) return;
      pop.classList.toggle("fb-hold", busy());
    }, 400);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
