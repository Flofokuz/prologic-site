/* =====================================================================
   SITE STATS: visit counts and what people press, sent to GoatCounter.
   ---------------------------------------------------------------------
   Dashboard: https://flofokuz.goatcounter.com (sign in there to see it).
   Every page loads this one line in its <head>:
     <script src="/assets/stats.js?v=1210a" defer></script>
   It loads GoatCounter's own counter (the snippet from the GoatCounter
   account) so the whole site counts the same way, from one place.

   What it counts
   • Page visits: GoatCounter's normal count (page, where the visitor came
     from, browser, screen size, country). Links with ?ref=... or
     ?utm_source=... show up as the source, so a share link can be traced.
   • Events (GoatCounter's "events" list), named so they read on their own:
       Form sent: /page/ name          a form that sends to us was sent
       Form needs fixing: /page/ name  the browser stopped a form (a box
                                       left empty or filled wrong); the
                                       box's name only, never what was typed
       Tool used: /page/               a free tool's own form was used
       Sign-in started / Signed in / Sign-in error / Signed out
       Feedback card: OK|Feedback|Close, Feedback panel opened,
       Feedback sent, Feedback copied
       Offer card: <tag>               a corner offer card was pressed
       Booking: <cal.com page>         a cal.com booking link
       Payment link: <site>            a Square payment link
       Social: YouTube|Instagram|...   a link to one of our socials
       Outbound: <site>                any other link that leaves the site
       Email link / Phone link / Text link
       Download: <file>                a PDF, zip or similar file link
       Play: <name>                    audio or video with its own controls
       Sound cues on / Sound cues off  the accessibility option
       Read to the end: /page/         scrolled to the bottom of a page
       Page not found: /missing/       someone landed on the 404 page
       Page error: /page/              a script on our site broke (the
                                       message is the event's title)
       Broken file: /path              a picture, script or style of ours
                                       didn't load
   • Any element can name its own event: <button data-count="Name">.

   What it never sends: cookies, names, emails, anything typed into a form,
   or sign-in codes (a page whose address still holds a sign-in code waits
   until the code is gone, and counts nothing if it stays).
   To turn the counting off, delete the stats.js line from the pages, or
   empty COUNTER below. To stop counting your own visits, open
   https://prologicstrategies.com/#toggle-goatcounter once on each device.
   ===================================================================== */
(function () {
  "use strict";
  if (window.PrologicStats) return;

  var COUNTER = "https://flofokuz.goatcounter.com/count";
  var SCRIPT = "https://gc.zgo.at/count.js";
  var HOME = /^(www\.)?prologicstrategies\.com$/i;
  /* Parts of an address that belong to sign-in, never sent anywhere. */
  var SECRET = /[?&](code|error|error_code|error_description|access_token|refresh_token|token|token_hash|state)=/i;

  var page = location.pathname || "/";
  var notFound = document.documentElement.hasAttribute("data-not-found");
  var queue = [], ready = false, dropped = false;
  var cameBack = location.search; /* read now: sign-in tidies the address later */

  /* ---------- sending ---------- */
  function gc() { return window.goatcounter && typeof window.goatcounter.count === "function" ? window.goatcounter : null; }
  function clip(s, n) { s = String(s == null ? "" : s).replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; }
  function event(name, title) {
    if (!name || dropped) return;
    var v = { path: clip(name, 200), title: clip(title || page, 200), event: true };
    var g = ready && gc();
    if (g) { try { g.count(v); } catch (e) {} }
    else queue.push(v);
  }
  function flush() {
    var g = gc(); if (!g) return;
    ready = true;
    while (queue.length) { try { g.count(queue.shift()); } catch (e) {} }
  }

  /* GoatCounter reads these settings when its script starts. */
  window.goatcounter = window.goatcounter || {};
  window.goatcounter.path = function (p) { return String(p || "/").replace(/[?#].*$/, "") || "/"; };
  if (notFound) window.goatcounter.no_onload = true; /* counted as an event below instead */

  function load() {
    if (!COUNTER || document.querySelector("script[data-goatcounter]")) return;
    var s = document.createElement("script");
    s.async = true;
    s.src = SCRIPT;
    s.setAttribute("data-goatcounter", COUNTER);
    s.onload = function () {
      if (notFound) event("Page not found: " + page, document.referrer ? "From " + clip(document.referrer.replace(/[?#].*$/, ""), 150) : "Typed or bookmarked");
      flush();
    };
    (document.head || document.documentElement).appendChild(s);
  }
  /* Wait for sign-in to tidy the address; give up after 20 seconds. */
  function start() {
    if (!SECRET.test(location.search)) { load(); return; }
    var t0 = Date.now(), t = setInterval(function () {
      if (!SECRET.test(location.search)) { clearInterval(t); load(); }
      else if (Date.now() - t0 > 20000) { clearInterval(t); dropped = true; queue = []; }
    }, 500);
  }

  window.PrologicStats = { event: event };

  /* ---------- names for things ---------- */
  var SOCIAL = [
    [/(^|\.)youtube\.com$|(^|\.)youtu\.be$/, "YouTube"], [/(^|\.)instagram\.com$/, "Instagram"],
    [/(^|\.)tiktok\.com$/, "TikTok"], [/(^|\.)facebook\.com$|(^|\.)fb\.me$/, "Facebook"],
    [/(^|\.)twitch\.tv$/, "Twitch"], [/(^|\.)discord\.(gg|com)$/, "Discord"],
    [/(^|\.)soundcloud\.com$/, "SoundCloud"], [/(^|\.)(x|twitter)\.com$/, "X"],
    [/(^|\.)linkedin\.com$/, "LinkedIn"], [/(^|\.)threads\.net$/, "Threads"], [/(^|\.)spotify\.com$/, "Spotify"]
  ];
  function host(u) { return u.hostname.replace(/^www\./i, "").toLowerCase(); }
  function social(h) { for (var i = 0; i < SOCIAL.length; i++) if (SOCIAL[i][0].test(h)) return SOCIAL[i][1]; return ""; }
  function fileName(p) { return decodeURIComponent((p || "").split("/").pop() || p || ""); }
  function textOf(el) { return clip(el && (el.getAttribute("aria-label") || el.textContent) || "", 60); }

  /* A form's name: its id, its aria-label, or the heading just above it. */
  function formName(f) {
    if (f.getAttribute("data-count")) return f.getAttribute("data-count");
    if (f.getAttribute("aria-label")) return clip(f.getAttribute("aria-label"), 60);
    if (f.id) return "#" + f.id;
    var box = f, h = null;
    while (box && box !== document.body && !h) {
      h = box.querySelector && box.querySelector("h1,h2,h3");
      if (h && (h.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_PRECEDING)) h = null;
      box = box.parentElement;
    }
    return h ? textOf(h) : "form";
  }
  function sendsToUs(f) {
    var a = f.getAttribute("action") || "";
    return /formsubmit\.co/i.test(a) || f.hasAttribute("data-count") || /^(orderForm|joinForm)$/.test(f.id || "");
  }

  /* ---------- clicks ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;

    var named = t.closest("[data-count]:not(form)");
    if (named) { event(named.getAttribute("data-count")); return; }

    var b;
    if ((b = t.closest("[data-auth-in]"))) { event("Sign-in started: " + b.getAttribute("data-auth-in")); return; }
    if (t.closest("[data-auth-out]")) { event("Signed out"); return; }
    if ((b = t.closest(".fb-pop [data-fb]"))) {
      var w = b.getAttribute("data-fb");
      event("Feedback card: " + (w === "ok" ? "OK" : w === "open" ? "Feedback" : "Close"));
      if (w === "open") event("Feedback panel opened");
      return;
    }
    if ((b = t.closest(".fb-dlg [data-fb], dialog [data-fb]"))) {
      var d = b.getAttribute("data-fb");
      if (d === "send") event("Feedback sent");
      else if (d === "copy") event("Feedback copied");
      return;
    }
    if (t.closest(".sc-fb, button.sc-card")) { event("Feedback panel opened"); return; }
    if ((b = t.closest("[data-cues-toggle]"))) {
      /* the toggle flips after this click, so read the state just after */
      setTimeout(function () { event(b.getAttribute("aria-pressed") === "true" ? "Sound cues on" : "Sound cues off"); }, 0);
      return;
    }

    var a = t.closest("a[href]");
    if (!a) return;
    if (a.classList.contains("sc-card")) {
      var tag = a.querySelector(".sc-tag");
      event("Offer card: " + textOf(tag || a));
    }
    var href = a.getAttribute("href") || "";
    if (/^mailto:/i.test(href)) { event("Email link"); return; }
    if (/^tel:/i.test(href)) { event("Phone link"); return; }
    if (/^sms:/i.test(href)) { event("Text link"); return; }
    var u;
    try { u = new URL(a.href, location.href); } catch (er) { return; }
    if (!/^https?:$/.test(u.protocol)) return;
    if (/\.(pdf|zip|docx?|xlsx?|pptx?|csv|mp3|wav|epub)$/i.test(u.pathname)) { event("Download: " + fileName(u.pathname)); if (HOME.test(u.hostname)) return; }
    if (HOME.test(u.hostname) || u.hostname === location.hostname) return; /* inside the site: the next page's visit says enough */
    var h = host(u), s = social(h);
    if (/(^|\.)cal\.com$/.test(h)) event("Booking: " + clip(u.pathname.replace(/^\/[^/]+\/?/, "").replace(/\/$/, "") || "cal.com", 80));
    else if (/(^|\.)square\.(link|site)$|(^|\.)squareup\.com$/.test(h)) event("Payment link: " + h);
    else if (s) event("Social: " + s);
    else event("Outbound: " + h);
  }, true);

  /* ---------- forms ---------- */
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f || f.tagName !== "FORM") return;
    var name = page + " " + formName(f);
    if (sendsToUs(f)) {
      if (f.noValidate && typeof f.checkValidity === "function" && !f.checkValidity()) { once("fix|" + name, "Form needs fixing: " + name); return; }
      event("Form sent: " + name);
    } else once("tool|" + page, "Tool used: " + page);
  }, true);
  /* The browser stopped a form: name the box (never its contents), once per form per visit. */
  document.addEventListener("invalid", function (e) {
    var el = e.target, f = el && el.form;
    if (!f || !sendsToUs(f)) return;
    var box = el.name || el.id || el.type || "a box";
    var name = page + " " + formName(f);
    once("fix|" + name, "Form needs fixing: " + name, "Box: " + clip(box, 60));
  }, true);
  var seen = {};
  function once(key, name, title) { if (seen[key]) return; seen[key] = 1; event(name, title); }

  /* ---------- music and video with their own controls ---------- */
  document.addEventListener("play", function (e) {
    var m = e.target;
    if (!m || !/^(AUDIO|VIDEO)$/.test(m.tagName)) return;
    if (!m.controls && !m.hasAttribute("data-count")) return; /* decorative clips (the heart flips) don't count */
    var n = m.getAttribute("data-count") || m.getAttribute("title") || m.getAttribute("aria-label") || fileName(m.currentSrc || m.src || "");
    once("play|" + n, "Play: " + clip(n, 80));
  }, true);

  /* ---------- read to the end ---------- */
  var readDone = false, readTimer = null;
  function readCheck() {
    readTimer = null;
    if (readDone) return;
    var de = document.documentElement, full = Math.max(de.scrollHeight, document.body ? document.body.scrollHeight : 0);
    if (full < window.innerHeight * 1.5) return; /* short pages: the visit says enough */
    if ((window.pageYOffset || de.scrollTop) + window.innerHeight >= full - 300) {
      readDone = true; window.removeEventListener("scroll", onScroll);
      event("Read to the end: " + page);
    }
  }
  function onScroll() { if (!readTimer) readTimer = setTimeout(readCheck, 400); }
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- quality checks: our scripts breaking, our files not loading ---------- */
  var problems = 0;
  window.addEventListener("error", function (e) {
    if (problems >= 5) return;
    var el = e.target;
    if (el && el !== window && el.tagName) {
      var src = el.currentSrc || el.src || el.href || "";
      if (!src || !/^(IMG|SCRIPT|LINK|SOURCE|VIDEO|AUDIO)$/.test(el.tagName)) return;
      var u; try { u = new URL(src, location.href); } catch (er) { return; }
      if (!HOME.test(u.hostname) && u.hostname !== location.hostname) return;
      problems++;
      once("file|" + u.pathname, "Broken file: " + u.pathname, "On " + page);
      return;
    }
    var file = e.filename || "";
    if (!file || file.indexOf(location.origin) !== 0) return; /* other sites' scripts and browser add-ons */
    problems++;
    var where = file.slice(location.origin.length).replace(/[?#].*$/, "");
    once("err|" + e.message, "Page error: " + page, clip(e.message, 120) + " (" + where + ":" + (e.lineno || 0) + ")");
  }, true);

  /* ---------- sign-in coming back ---------- */
  if (/[?&]error(_description)?=/.test(cameBack)) event("Sign-in error");
  if (/[?&]code=/.test(cameBack)) {
    var tries = 0, hook = setInterval(function () {
      var A = window.PrologicAuth;
      if (++tries > 40) { clearInterval(hook); return; }
      if (!A || !A.onChange) return;
      clearInterval(hook);
      var done = false;
      function check(u) {
        if (done || !u) return;
        done = true;
        var p = u.app_metadata && u.app_metadata.provider;
        event("Signed in" + (p ? ": " + p : ""));
      }
      check(A.user && A.user());
      A.onChange(check);
    }, 250);
  }

  start();
})();
