/* =====================================================================
   SHOWCASE: the offer cards in the bottom-left corner of site pages.
   ---------------------------------------------------------------------
   • Reads the cards from assets/stream-cards.js (load that first).
   • Slides in a moment after the page loads and rotates through the cards.
   • Controls: back, pause/play, next, and hide (×).
   • Hidden, it shrinks to a small "Offers" tab; tapping it brings it back.
   • Pause and hide are remembered in this browser.
   • Phones and tablets: starts as the tab, above the section-menu pill.
   • Offers show for everyone from the first visit. The Site feedback card
     (assets/site-feedback.js, loaded from here) comes later, on its own, and
     never holds the offers back. It also takes its turn in the rotation, and
     the Feedback button under the cards opens the feedback panel any time.
   • Back to top (assets/to-top.js) sits beside this corner. This file says
     "prologic:offers" on the window whenever the card opens or closes.
   • site-nav.js loads this on every page with the site menu, so a new page
     can't miss it. To leave offers off a page, put data-offers="off" on its
     <html> tag (data-quiet does it too) and say why in _tools/pages.json.
     Tools with their own frame add the two lines themselves:
     <script src="/assets/stream-cards.js" defer></script>
     <script src="/assets/showcase.js" defer></script>
   ===================================================================== */
(function () {
  "use strict";
  if (window.PrologicShowcase) return;
  window.PrologicShowcase = true;

  var all = (window.PROLOGIC_CARDS || []).filter(function (c) { return (c.where || "both") !== "stream"; });
  /* The site feedback card leads the rotation (site only; it opens the feedback panel instead of a link). */
  all.unshift({
    tag: "Site feedback",
    head: "Is the site <em>easy on the eyes</em>, or too much?",
    body: "Tell Flofokuz what works and what feels like clutter.",
    cta: "Give feedback",
    action: "feedback",
    voice: "claude",
    page: "Site feedback",
    color: "#ff8c00"
  });

  /* Load the feedback card and panel. */
  if (!window.PrologicFeedback) {
    var fs = document.createElement("script");
    fs.src = "/assets/site-feedback.js?v=1228c";
    fs.defer = true;
    (document.head || document.documentElement).appendChild(fs);
  }

  var KEY = "prologic.showcase.v1";
  var SECS = 9;
  var WIDE = 1240;
  var reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  function get() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
  function put(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  var st = get();
  var narrow = window.innerWidth < WIDE;
  /* Pages marked <body data-calm> (the law pages) start with the card tucked away. The Offers button still opens it. */
  var calm = !!(document.body && document.body.hasAttribute("data-calm"));
  var hidden = calm || st.hidden === true || (st.hidden === undefined && narrow);
  var paused = st.paused === true || reduce;
  /* Until the Site feedback pop-up has had its turn, start on the first offer, so nobody gets the same question twice at once. */
  var asked = (function () { try { return !!(JSON.parse(localStorage.getItem("prologic.feedback.v1") || "{}") || {}).choice; } catch (e) { return true; } })();
  var i = !asked && all.length > 1 ? 1 : 0, timer = null;

  var css =
    ".sc-box{position:fixed;left:16px;bottom:16px;z-index:58;width:min(340px,calc(100vw - 32px));font-family:Oswald,'Arial Narrow',system-ui,sans-serif;transition:opacity .5s ease,transform .5s ease}" +
    ".sc-box.sc-off{opacity:0;transform:translateY(16px);pointer-events:none;visibility:hidden}.sc-box.sc-now{transition:none}" +
    /* Same look and page markers as the stream overlay cards (/network/xtra-hype/cards/): a colored band naming the page, three looks taking turns. */
    ".sc-card{--acc:#51bf57;display:block;position:relative;text-decoration:none;background:#0b0b0b;color:#f4f4f0;border:2px solid var(--acc);border-radius:12px;box-shadow:0 10px 28px rgba(0,0,0,.55);overflow:hidden}" +
    ".sc-card::before{content:'';position:absolute;inset:0;background:var(--acc);opacity:0;pointer-events:none}" +
    ".sc-card.sc-v1::before{opacity:.16}.sc-card.sc-v2{border-left-width:10px}.sc-card.sc-v2::before{opacity:.07}" +
    ".sc-card.sc-v3{background:#f4f4f0;color:#111;border-width:3px}.sc-v3 .sc-tag{color:#333}.sc-v3 .sc-head em{color:#000;background:linear-gradient(transparent 55%,var(--acc) 55%)}.sc-v3 .sc-body{color:#333}" +
    ".sc-card.sc-v4::before{opacity:.45;background:linear-gradient(115deg,var(--acc) 0%,transparent 60%)}.sc-v4 .sc-tag{color:#fff}" +
    ".sc-card:hover,.sc-card:focus-visible{border-color:#fefc8f;outline:none}" +
    "button.sc-card{width:100%;padding:0;margin:0;text-align:left;font:inherit;cursor:pointer}" +
    ".sc-card .sc-fade,.sc-card .sc-main,.sc-card .sc-tag,.sc-card .sc-head,.sc-card .sc-body,.sc-card .sc-bar{display:block}" +
    ".sc-band{position:relative;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0 10px;background:var(--pg,var(--acc));color:#000;padding:3px 12px;font-size:12px;line-height:16px;font-weight:600;border-bottom:2px solid rgba(0,0,0,.35)}" +
    ".sc-pg{letter-spacing:.12em;text-transform:uppercase}.sc-pg:before{content:'\\25B8\\00a0'}" +
    ".sc-cta{letter-spacing:.02em}.sc-cta:after{content:' \\2192'}" +
    ".sc-main{position:relative;padding:8px 14px 11px}" +
    ".sc-tag{font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--acc);line-height:15px;margin:0 0 3px}" +
    ".sc-head{font-family:'Archivo Black',Impact,sans-serif;font-size:18px;line-height:1.12;margin:0 0 4px}" +
    ".sc-head em{font-style:normal;color:#fefc8f}" +
    ".sc-body{font-size:14px;line-height:1.3;color:#dcdcd6;margin:0}" +
    ".sc-fade{animation:scIn .5s ease}@keyframes scIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}" +
    ".sc-bar{position:absolute;left:0;bottom:0;height:3px;background:var(--acc);width:0}" +
    ".sc-bar.sc-run{animation:scFill " + SECS + "s linear forwards}@keyframes scFill{to{width:100%}}" +
    ".sc-ctrl{display:flex;align-items:center;gap:6px;margin-top:6px;justify-content:flex-start}" +
    ".sc-btn{width:32px;height:32px;display:grid;place-items:center;border-radius:50%;border:1px solid rgba(254,252,143,.5);background:rgba(0,0,0,.85);color:#fefc8f;font:600 15px/1 system-ui,sans-serif;cursor:pointer;padding:0}" +
    ".sc-btn:hover,.sc-btn:focus-visible{background:#fefc8f;color:#000;outline:none}" +
    ".sc-count{color:#fefc8f;font:600 13px/1 system-ui,sans-serif;background:rgba(0,0,0,.85);padding:6px 9px;border-radius:999px;margin:0 2px}" +
    ".sc-hide{margin-left:auto}" +
    ".sc-fb{height:32px;padding:0 12px;border-radius:999px;border:1px solid rgba(255,140,0,.75);background:rgba(0,0,0,.85);color:#fefc8f;font:600 13px/1 Oswald,system-ui,sans-serif;letter-spacing:.04em;cursor:pointer}" +
    ".sc-fb:hover,.sc-fb:focus-visible{background:#ff8c00;color:#000;outline:none}" +
    ".sc-tab{position:fixed;left:16px;bottom:16px;z-index:58;display:none;align-items:center;gap:8px;padding:9px 14px;border-radius:999px;border:2px solid #51bf57;background:#0b0b0b;color:#fefc8f;font:600 14px/1 Oswald,system-ui,sans-serif;letter-spacing:.04em;cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.5)}" +
    ".sc-tab:hover,.sc-tab:focus-visible{border-color:#fefc8f;outline:none}" +
    ".sc-tab.sc-show{display:inline-flex}" +
    ".sc-dot{width:8px;height:8px;border-radius:50%;background:#51bf57}" +
    ".sc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}" +
    /* One floater per corner: offers own the bottom left, the page-tools dock owns the bottom right.
       Where the open card is too wide to sit beside the dock, it sits just above the bottom row. */
    "@media (max-width:760px){.sc-box{bottom:70px}}" +
    /* a guided walk's panel owns the bottom of smaller screens while it's open */
    "@media (max-width:1239px){body.pl-on .sc-box,body.pl-on .sc-tab{display:none}}" +
    "@media (max-width:640px){body.ql-lift .sc-tab{bottom:78px}body.ql-lift .sc-box{bottom:132px}}" +
    /* below wide screens: a page's floating Role and Ruse switch moves above the open card instead of under it */
    "@media (max-width:1239px){body.sc-open .mode-switch,body.sc-open .flip-float{bottom:var(--sc-top,280px)}}" +
    "@media (prefers-reduced-motion:reduce){.sc-box,.sc-fade{transition:none;animation:none}}" +
    "@media print{.sc-box,.sc-tab{display:none!important}}";

  var look = window.PROLOGIC_CARD_LOOK || function (c, k) { return { accent: c.accent || "#51bf57", look: k % 3 }; };
  var page = window.PROLOGIC_CARD_PAGE || function () { return { label: "Prologic Strategies", color: "#51bf57" }; };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function build() {
    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    var box = document.createElement("aside");
    box.className = "sc-box sc-off";
    box.setAttribute("aria-label", "Offers");
    box.setAttribute("data-noref", "");
    box.innerHTML =
      '<div class="sc-slot"></div>' +
      '<div class="sc-ctrl">' +
      '<button type="button" class="sc-btn sc-prev" aria-label="Previous card">&#8249;</button>' +
      '<button type="button" class="sc-btn sc-play"></button>' +
      '<button type="button" class="sc-btn sc-next" aria-label="Next card">&#8250;</button>' +
      '<span class="sc-count"></span>' +
      '<span class="sc-sr" aria-live="polite" data-noref></span>' +
      '<button type="button" class="sc-fb" data-cue="forward" aria-haspopup="dialog">Feedback</button>' +
      '<button type="button" class="sc-btn sc-hide" aria-label="Hide offers">&times;</button>' +
      "</div>";
    document.body.appendChild(box);

    var tab = document.createElement("button");
    tab.type = "button";
    tab.className = "sc-tab";
    tab.setAttribute("data-noref", "");
    tab.innerHTML = '<span class="sc-dot" aria-hidden="true"></span>Offers';
    tab.setAttribute("aria-label", "Show offers");
    document.body.appendChild(tab);

    var slot = box.querySelector(".sc-slot");
    var card = null;
    var play = box.querySelector(".sc-play");
    var count = box.querySelector(".sc-count");
    /* The counter is plain text. Only back and next speak, so a screen reader isn't interrupted every rotation. */
    var said = box.querySelector(".sc-sr");
    function announce() {
      var c = all[i];
      said.textContent = "";
      setTimeout(function () { said.textContent = "Card " + (i + 1) + " of " + all.length + ": " + String(c.tag).replace(/<[^>]*>/g, ""); }, 60);
    }

    function render() {
      var c = all[i];
      var pg = page(c);
      var hadFocus = card && card === document.activeElement;
      /* A link card opens its page in a new tab; the feedback card is a button that opens the panel. */
      var want = c.action ? "BUTTON" : "A";
      if (!card || card.tagName !== want) {
        var el = document.createElement(want === "A" ? "a" : "button");
        if (want === "A") { el.target = "_blank"; el.rel = "noopener"; }
        else { el.type = "button"; el.setAttribute("aria-haspopup", "dialog"); el.setAttribute("data-cue", "forward"); }
        slot.innerHTML = "";
        slot.appendChild(el);
        card = el;
        if (hadFocus) card.focus();
      }
      if (want === "A") card.href = c.url || "#";
      var lk = look(c, i);
      card.className = "sc-card sc-v" + lk.look;
      card.style.setProperty("--acc", c.action ? pg.color : lk.accent);
      card.style.setProperty("--pg", pg.color);
      var v = c.voice ? ' data-voice="' + c.voice + '"' : "";
      card.innerHTML =
        '<span class="sc-fade"' + v + '><span class="sc-band"><span class="sc-pg" data-voice="claude">' + esc(pg.label) + '</span><span class="sc-cta">' + c.cta + '</span></span>' +
        '<span class="sc-main"><span class="sc-tag">' + c.tag + '</span>' +
        '<span class="sc-head">' + c.head + '</span>' +
        '<span class="sc-body">' + c.body + '</span></span></span>' +
        '<span class="sc-bar' + (paused || hidden ? "" : " sc-run") + '"></span>';
      count.textContent = (i + 1) + " / " + all.length;
      if (!box.classList.contains("sc-off")) fit();
    }
    function setPlay() {
      play.innerHTML = paused ? "&#9654;" : "&#10074;&#10074;";
      play.setAttribute("aria-label", paused ? "Play the cards" : "Pause on this card");
      play.style.fontSize = paused ? "14px" : "10px";
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function start() {
      stop();
      if (paused || hidden) return;
      timer = setInterval(function () { i = (i + 1) % all.length; render(); }, SECS * 1000);
    }
    function go(d) { i = (i + d + all.length) % all.length; render(); start(); announce(); }
    /* How high the open card reaches, so a page's floating switch can sit above it (cards differ in height). */
    function fit() { document.body.style.setProperty("--sc-top", Math.round((parseFloat(getComputedStyle(box).bottom) || 16) + box.offsetHeight + 12) + "px"); }
    /* Back to top (to-top.js) sits beside this corner and moves with it. */
    function tell() {
      var open = !box.classList.contains("sc-off");
      document.body.classList.toggle("sc-open", open);
      if (open) fit();
      try { window.dispatchEvent(new Event("prologic:offers")); } catch (e) {}
    }
    function showBox(now) {
      hidden = false; st.hidden = false; put(st);
      tab.classList.remove("sc-show");
      if (now === true) {
        box.classList.add("sc-now");
        setTimeout(function () { box.classList.remove("sc-now"); }, 60);
      }
      box.classList.remove("sc-off");
      render(); start(); tell();
    }
    function hideBox() {
      hidden = true; st.hidden = true; put(st);
      stop();
      box.classList.add("sc-off");
      tab.classList.add("sc-show"); tell();
    }

    box.querySelector(".sc-prev").addEventListener("click", function () { go(-1); });
    box.querySelector(".sc-next").addEventListener("click", function () { go(1); });
    play.addEventListener("click", function () {
      paused = !paused; st.paused = paused; put(st);
      setPlay(); render(); start();
    });
    box.querySelector(".sc-hide").addEventListener("click", function () { hideBox(); tab.focus(); });
    tab.addEventListener("click", function () { showBox(); });
    function openFeedback(from) { if (window.PrologicFeedback) window.PrologicFeedback.open(from); }
    box.querySelector(".sc-fb").addEventListener("click", function (e) { openFeedback(e.currentTarget); });
    slot.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button.sc-card");
      if (b) openFeedback(b);
    });

    /* Used by the site feedback pop-up (assets/site-feedback.js). */
    window.PrologicShowcaseAPI = {
      show: showBox,
      hide: hideBox,
      /* Where the corner cards sit: the box is laid out even while hidden (it is only shifted 16px down). */
      target: function () {
        var r = box.getBoundingClientRect();
        return { left: r.left, bottom: box.classList.contains("sc-off") ? r.bottom - 16 : r.bottom, width: r.width };
      },
      focus: function () { if (card) card.focus(); }
    };
    box.addEventListener("mouseenter", stop);
    box.addEventListener("mouseleave", start);
    box.addEventListener("focusin", stop);
    box.addEventListener("focusout", function (e) { if (!box.contains(e.relatedTarget)) start(); });
    document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });

    setPlay();
    render();
    if (hidden) {
      tab.classList.add("sc-show"); tell();
    } else {
      setTimeout(function () { if (hidden) return; box.classList.remove("sc-off"); start(); tell(); }, reduce ? 0 : 1800);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
