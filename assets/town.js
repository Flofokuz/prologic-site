/* =====================================================================
   PROLOGIC TOWN: the ladder, the front door tour, jump-ins and the fog map.
   ---------------------------------------------------------------------
   One list for the whole site. Edit RUNGS, PLACES or DOORS here and the
   Town Map (/gameplan/ground-level/tour/), the front door tour and the rung toasts all follow.

   • Progress lives in this browser only (key "prologic.town"), next to the
     player profile ("prologic.profile"). Nothing is sent anywhere until real
     sign-in exists.
   • A rung is reached by taking ANY ONE of its gates ("jump to here").
     Your rung is the highest rung you have a gate for, so rungs can be
     reached out of order. Points are never taken away.
   • Gate kinds:
       free     taken right here (save a profile, share, start a streak)
       auto     counted from something you did elsewhere (forge StrateGems)
       money    a gift; money steps stack (2, 3, 5, 8). soon: true parks a step (shown, not counted) until a payment link exists,
                so these are shown but not counted. Colour: yellow (one-time).
       confirm  Flofokuz signs it off in person (quests, referrals, vetting)
   • Loaded on every page by site-nav.js. The tour opens by itself only on a
     first visit to /home/; any element with data-town-tour opens it too.
   ===================================================================== */
(function () {
  "use strict";
  if (window.PrologicTown) return;
  var KEY = "prologic.town";
  var FORGED = "prologic.town.forged"; // the StrateGems page adds 1 per StrateGem forged

  var RUNGS = [
    { n: 1, key: "wanderer", name: "Wanderer", line: "Everyone starts here. Look around; nothing is off limits.", gates: [] },
    { n: 2, key: "guest", name: "Guest", pivot: "First Pivot", line: "You've signed the guestbook: your profile is saved.", gates: [
      { id: "profile", kind: "free", label: "Save your profile", href: "/gameplan/ground-level/pocket/" } ] },
    { n: 3, key: "herald", name: "Herald", line: "You spread the word.", gates: [
      { id: "share", kind: "free", label: "Share the site or a StrateGem card", act: "share" },
      { id: "give3", kind: "money", soon: true, label: "Give $2 three times", total: "$6 total" } ] },
    { n: 4, key: "regular", name: "Regular", line: "You show up. Your streak multiplies your points.", gates: [
      { id: "streak", kind: "free", label: "Start a daily streak", act: "streak" },
      { id: "give4", kind: "money", soon: true, label: "Give $5 twice", total: "$16 total, stacked" } ] },
    { n: 5, key: "patron", name: "Patron", pivot: "Second Pivot", perk: "Knowledge of the Role/Ruse (KOTR) perk", line: "The full quest board opens: Gigs, Offers and Commissions.", gates: [
      { id: "give5", kind: "money", soon: true, label: "Give $8 more", total: "$24 total, stacked" },
      { id: "forge5", kind: "auto", label: "Forge 5 StrateGems", href: "/workshop/playtest/strategems/" },
      { id: "referral", kind: "confirm", label: "Bring someone who becomes a Guest" },
      { id: "firstquest", kind: "confirm", label: "Finish a first quest that gets signed off", href: "/gameplan/quest-board/" } ] },
    { n: 6, key: "adventurer", name: "Adventurer", line: "You took a quest and got it signed off.", gates: [
      { id: "questsigned", kind: "confirm", label: "Take a quest and get it signed off", href: "/gameplan/quest-board/" } ] },
    { n: 7, key: "member", name: "Party Member", line: "You made it this far and joined a party. You haven't posted a quest yet.", gates: [
      { id: "party", kind: "confirm", label: "Join a party" } ] },
    { n: 8, key: "leader", name: "Party Leader", fog: true, line: "You post quests. Opens after vetting.", gates: [
      { id: "vetted", kind: "confirm", label: "Get vetted by Flofokuz" } ] }
  ];

  /* What each rung opens. No href = not built yet ("being built"). */
  var PLACES = [
    { rung: 1, name: "The Crossroads", href: "/home/", line: "Everything that's on this week." },
    { rung: 1, name: "The Front Desk", href: "/gameplan/business/", line: "Official business: partners, services, press, grants and artists." },
    { rung: 1, name: "About", href: "/network/team/flofokuz/", line: "Who Flofokuz is and why we do this." },
    { rung: 1, name: "The show", href: "/network/xtra-hype/", line: "The Xtra Hype Connection, live call-in." },
    { rung: 1, name: "The arcade", href: "/workshop/playtest/", line: "Free tries at the games we're testing." },
    { rung: 2, name: "Your profile", href: "/gameplan/ground-level/pocket/", line: "One profile for every page and game." },
    { rung: 2, name: "Flo's List", line: "Find people by what they share on their profiles." },
    { rung: 2, name: "The Quest Board", href: "/gameplan/quest-board/", line: "Read quests and take one." },
    { rung: 3, name: "StrateGem cards", href: "/workshop/playtest/strategems/", line: "Make a card that sums up a problem." },
    { rung: 3, name: "FloUp referrals", href: "/workshop/os/floup/", line: "Keep track of who you point our way." },
    { rung: 4, name: "The Archive", href: "/study/hall/", line: "The lore of the Empty Throne." },
    { rung: 4, name: "The Round Table offices", href: "/study/hall/#round-table", line: "The eight offices, light side and dark." },
    { rung: 4, name: "The Casebook", href: "/study/casebook/", line: "Real cases, run through the offices." },
    { rung: 5, name: "Knowledge of the Role/Ruse", line: "KOTR, the Patron perk." },
    { rung: 5, name: "Gigs", line: "Paid work on the quest board." },
    { rung: 5, name: "Offers", line: "Members list their own services." },
    { rung: 5, name: "Commissions", href: "/network/commissions/", line: "Art and work by commission." },
    { rung: 6, name: "The guild halls", line: "Where each guild meets." },
    { rung: 6, name: "The Five Gates Workbench", href: "/study/casebook/workbench/", line: "Work a case through the Five Gates." },
    { rung: 7, name: "Join a party", line: "Team up on bigger quests." },
    { rung: 7, name: "The Sanctum", href: "/study/sanctum/", line: "Kept apart from the rest of town." },
    { rung: 8, name: "Post quests", line: "Put your own quests on the board." }
  ];

  /* The way out of the tour for people here on official business. */
  var DESK = '/gameplan/business/';

  /* The four front doors. lead = which rung's jump shows first on the Town Map. */
  var DOORS = [
    { key: "need", label: "I need help, or I know someone who does", lead: 2, stops: [
      { name: "The show", href: "/network/xtra-hype/", rung: 1, line: "Call in live to the Xtra Hype Connection, Mondays and Fridays, and talk it through on air." },
      { name: "The Quest Board", href: "/gameplan/quest-board/", rung: 2, line: "Free bill checks, strategy sessions and tech help. Read it now; take a quest once you're a Guest." },
      { name: "The Casebook", href: "/study/casebook/", rung: 4, line: "Bring us what you're up against, or send someone who is. Cases get run through the eight offices." },
      { name: "FloUp referrals", href: "/workshop/os/floup/", rung: 3, line: "Pointing someone our way? Keep track of who you sent. A referral who becomes a Guest can make you a Patron." } ] },
    { key: "give", label: "I want to help", lead: 5, stops: [
      { name: "The Quest Board", href: "/gameplan/quest-board/", rung: 2, line: "Quests are how help gets done here. Take one, get it signed off, and you're an Adventurer." },
      { name: "The Round Table offices", href: "/study/hall/#round-table", rung: 4, line: "Eight offices, eight ways to help. Find the one that fits how you work." },
      { name: "Patron", href: "/gameplan/ground-level/tour/#rungs", rung: 5, line: "Patrons open the full board: Gigs, Offers and Commissions, plus the Knowledge of the Role/Ruse (KOTR) perk." } ] },
    { key: "try", label: "Let me try things", lead: 3, stops: [
      { name: "Prologic OS", href: "/workshop/os/", rung: 1, line: "The free tools we use ourselves. Open one and try it on something real." },
      { name: "The arcade", href: "/workshop/playtest/", rung: 1, line: "Free tries at the games we're building. Tell us what breaks." },
      { name: "The Five Gates Workbench", href: "/study/casebook/workbench/", rung: 6, line: "Work a problem through the Five Gates and see where it stops." } ] },
    { key: "look", label: "Just looking around", lead: 2, stops: [
      { name: "The Crossroads", href: "/home/", rung: 1, line: "The town square: what's on this week and where everything is." },
      { name: "The show", href: "/network/xtra-hype/", rung: 1, line: "Catch the Xtra Hype Connection live, or watch the replays." },
      { name: "The arcade", href: "/workshop/playtest/", rung: 1, line: "Free tries at the games we're building." } ] }
  ];

  /* ---------- state ---------- */
  function blank() { return { v: 1, toured: false, door: "", shared: false, points: 0, best: 1, firstPoint: false, streak: null, log: [] }; }
  function read() {
    var s; try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    if (!s || typeof s !== "object" || s.v !== 1) s = blank();
    var b = blank(); for (var k in b) if (!(k in s)) s[k] = b[k];
    return s;
  }
  function write(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
  function forged() { var n = 0; try { n = parseInt(localStorage.getItem(FORGED) || "0", 10) || 0; } catch (e) {} return n; }
  function hasProfile() { return !!(window.PrologicProfile && window.PrologicProfile.has()); }

  /* Is this gate taken? Money and confirm gates can't be counted until sign-in exists. */
  function met(id, s) {
    s = s || read();
    switch (id) {
      case "profile": return hasProfile();
      case "share": return !!s.shared;
      case "streak": return !!(s.streak && s.streak.days && s.streak.days.length);
      case "forge5": return forged() >= 5;
      default: return false;
    }
  }
  function rung(s) {
    s = s || read(); var r = 1;
    RUNGS.forEach(function (R) { if (R.gates.some(function (g) { return met(g.id, s); })) r = Math.max(r, R.n); });
    return r;
  }
  function R(n) { return RUNGS[n - 1]; }

  /* ---------- the streak (Regulars) ---------- */
  function today(d) { d = d || new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function dayNum(ymd) { var p = ymd.split("-"); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5); }
  /* 2x on a check-in day, 3x on each full 7-day week, 5x on a full month (30 days).
     Two grace days: missed days count in a row, and any check-in clears the count.
     The third missed day in a row resets the multiplier. Points are never lost. */
  function multiplier(count) { return count % 30 === 0 ? 5 : count % 7 === 0 ? 3 : 2; }
  function streakInfo(s) {
    s = s || read(); var k = s.streak;
    if (!k || !k.days || !k.days.length) return { on: false, count: 0, misses: 0, done: false, next: 2 };
    var last = k.days[k.days.length - 1], gap = dayNum(today()) - dayNum(last) - 1;
    var misses = Math.max(0, gap), broken = misses >= 3;
    var count = broken ? 0 : k.days.length;
    return { on: true, count: count, misses: broken ? 0 : misses, done: last === today(), broken: broken, next: multiplier(count + 1) };
  }
  function checkIn() {
    var s = read(), t = today(), k = s.streak;
    if (k && k.days && k.days[k.days.length - 1] === t) return { already: true, info: streakInfo(s) };
    if (!k || !k.days || !k.days.length) k = { start: t, days: [], misses: 0 };
    else {
      var gap = dayNum(t) - dayNum(k.days[k.days.length - 1]) - 1;
      if (gap >= 3) k = { start: t, days: [], misses: 0 }; // third missed day in a row: the multiplier starts over
    }
    k.misses = 0; // a check-in clears the missed days
    k.days.push(t); if (k.days.length > 400) k.days = k.days.slice(-400);
    s.streak = k;
    var mult = multiplier(k.days.length); // starting a streak is the Regular gate, so the multiplier counts from day one
    s.points += mult; s.log.push({ d: t, what: "Check-in", pts: mult }); trim(s);
    write(s); after();
    return { already: false, mult: mult, info: streakInfo(s) };
  }
  function trim(s) { if (s.log.length > 60) s.log = s.log.slice(-60); }

  /* ---------- gates you take on the page ---------- */
  function share(url, title) {
    url = url || location.origin + "/";
    title = title || "Prologic Strategies";
    function done() { var s = read(); if (!s.shared) { s.shared = true; s.log.push({ d: today(), what: "Shared the site", pts: 0 }); trim(s); write(s); } after(); }
    if (navigator.share) return navigator.share({ title: title, url: url }).then(function () { done(); return "shared"; }, function () { return "cancelled"; });
    return new Promise(function (ok) {
      function fallback() { var t = document.createElement("textarea"); t.value = url; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e) {} t.remove(); done(); ok("copied"); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { done(); ok("copied"); }, fallback);
      else fallback();
    });
  }
  function setDoor(key) { var s = read(); s.door = key; write(s); }
  function doorOf(s) { s = s || read(); if (s.door === "know") s.door = "need"; /* old door, folded into "need" Dec 12 */ for (var i = 0; i < DOORS.length; i++) if (DOORS[i].key === s.door) return DOORS[i]; return null; }

  /* ---------- rung changes: the first point and a toast ---------- */
  var listeners = [];
  function onChange(fn) { listeners.push(fn); }
  function after() {
    var s = read(), r = rung(s), news = null;
    if (hasProfile() && !s.firstPoint) { s.firstPoint = true; s.points += 1; s.log.push({ d: today(), what: "Signed the guestbook", pts: 1 }); trim(s); }
    if (r > (s.best || 1)) { news = r; s.best = r; }
    write(s);
    if (news) toast("You're a " + R(news).name + " now." + (R(news).pivot ? " " + R(news).pivot + "." : ""), "/gameplan/ground-level/tour/");
    listeners.forEach(function (fn) { try { fn(s); } catch (e) {} });
  }

  /* ---------- small shared UI: toast + tour styles ---------- */
  var CSS = [
    ".tw-toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:9998;background:#0d0f0b;color:#fff;border:2px solid #51bf57;border-radius:12px;padding:12px 16px;font:500 15px/1.35 system-ui,-apple-system,'Segoe UI',sans-serif;box-shadow:0 12px 40px -12px #000;max-width:min(92vw,440px)}",
    ".tw-toast a{color:#fefc8f;margin-left:8px}",
    ".tw-back{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.78);display:grid;place-items:center;padding:16px;overscroll-behavior:contain}",
    ".tw-card{background:#111410;color:#f2efe6;border:2px solid #51bf57;border-radius:18px;max-width:520px;width:100%;max-height:92vh;overflow:auto;padding:26px 22px 20px;font:17px/1.55 system-ui,-apple-system,'Segoe UI',sans-serif;box-shadow:0 30px 80px -20px #000}",
    ".tw-card h2{font:400 clamp(1.6rem,6vw,2.1rem)/1.1 Oswald,'Arial Narrow',sans-serif;letter-spacing:.03em;margin:0 0 10px;color:#fff}",
    ".tw-card p{margin:0 0 14px}",
    ".tw-step{font:600 .78rem/1 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#51bf57;margin:0 0 10px}",
    ".tw-doors{display:grid;gap:10px;margin:6px 0 4px}",
    ".tw-btn{display:block;width:100%;text-align:left;font:600 1.02rem/1.3 system-ui,sans-serif;padding:14px 16px;border-radius:12px;border:2px solid #51bf57;background:transparent;color:#fff;cursor:pointer;text-decoration:none}",
    ".tw-btn:hover,.tw-btn:focus-visible{background:#51bf57;color:#000;outline:none}",
    ".tw-desk{margin-top:10px;text-align:center}",
    ".tw-btn.main{background:#51bf57;color:#000;text-align:center}",
    ".tw-door[class*=lane-]{border-left:10px solid var(--lane)}.tw-line{display:block;margin-top:4px;font:600 .72rem/1 system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;opacity:.8}",
    ".tw-btn.main:hover,.tw-btn.main:focus-visible{background:#fefc8f;border-color:#fefc8f}",
    ".tw-skip{display:inline-block;margin-top:12px;background:none;border:0;color:#a9a59c;font:15px system-ui,sans-serif;text-decoration:underline;cursor:pointer;padding:4px}",
    ".tw-place{border:1px solid #2f4a2f;border-radius:12px;padding:14px;margin:0 0 14px;background:#0b0e0a}",
    ".tw-place b{display:block;font-size:1.15rem;margin-bottom:4px}",
    ".tw-fog{border-style:dashed;opacity:.8;filter:saturate(.4)}",
    ".tw-tag{display:inline-block;font:700 .72rem/1 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:5px 8px;border-radius:6px;margin-bottom:8px}",
    ".tw-open{background:#51bf57;color:#000}.tw-locked{background:#2a2d33;color:#d6d3cb}",
    ".tw-field{display:block;width:100%;font:17px system-ui,sans-serif;padding:12px 14px;border-radius:10px;border:2px solid #3b463b;background:#000;color:#fff;margin:0 0 12px}",
    ".tw-field:focus{border-color:#fefc8f;outline:none}",
    ".tw-badge{display:grid;place-items:center;width:92px;height:92px;border-radius:50%;margin:4px auto 14px;background:#51bf57;color:#000;font:400 1.15rem/1 Oswald,'Arial Narrow',sans-serif;letter-spacing:.08em;text-transform:uppercase;box-shadow:0 0 0 6px #111410,0 0 0 8px #51bf57}",
    ".tw-note{font-size:.9rem;color:#a9a59c}",
    ".tw-dots{display:flex;gap:6px;margin:0 0 14px}.tw-dots i{width:22px;height:4px;border-radius:2px;background:#2f3a2f}.tw-dots i.on{background:#51bf57}",
    "@media (prefers-reduced-motion:no-preference){.tw-card{animation:tw-in .22s ease-out}@keyframes tw-in{from{transform:translateY(10px);opacity:0}to{transform:none;opacity:1}}}"
  ].join("\n");
  var styled = false;
  function style() { if (styled) return; styled = true; var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  /* Rung changes are read out by screen readers through one live region that
     is on the page from the start (a region added at the same moment as its
     text is often missed). The toast itself is the visual version. */
  var live = null;
  function liveRegion() {
    if (live || !document.body) return live;
    live = document.createElement("p"); live.id = "tw-live"; live.setAttribute("aria-live", "polite");
    live.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap";
    document.body.appendChild(live); return live;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", liveRegion); else liveRegion();
  function quiet() { // the Front Desk, or someone who came straight to the contact form
    return document.documentElement.hasAttribute("data-quiet") || /^#(pullup|thanks)$/.test(location.hash);
  }
  function toast(text, href) {
    if (quiet()) return;
    style();
    var r = liveRegion(); if (r) { r.textContent = ""; setTimeout(function () { r.textContent = text; }, 60); }
    var t = document.createElement("div"); t.className = "tw-toast";
    t.innerHTML = esc(text) + (href && location.pathname !== href ? '<a href="' + href + '">See the Town Map</a>' : "");
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 6000);
  }

  /* ---------- the front door tour (one choice per screen) ---------- */
  var tour = null;
  function openTour() {
    if (tour) return; style();
    var s = read(), back = document.createElement("div"), last = document.activeElement;
    back.className = "tw-back";
    back.innerHTML = '<div class="tw-card" role="dialog" aria-modal="true" aria-labelledby="tw-h"></div>';
    var card = back.firstChild, door = null, i = 0;
    document.body.appendChild(back);
    var keep = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden";
    tour = back;
    function close() {
      var x = read(); x.toured = true; write(x);
      back.remove(); tour = null; document.documentElement.style.overflow = keep;
      document.removeEventListener("keydown", key, true);
      if (last && last.focus) try { last.focus(); } catch (e) {}
    }
    function key(e) {
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key !== "Tab") return;
      var f = card.querySelectorAll("button,a[href],input"); if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
    document.addEventListener("keydown", key, true);
    function skip() { return '<button type="button" class="tw-skip" data-tw="close">Not now, let me look around</button>'; }
    function dots(n) { var h = '<div class="tw-dots" aria-hidden="true">'; for (var k = 0; k < 6; k++) h += '<i' + (k <= n ? ' class="on"' : '') + "></i>"; return h + "</div>"; }
    function show(html, focusSel) {
      card.innerHTML = html;
      var f = card.querySelector(focusSel || "h2"); if (f) { if (!f.hasAttribute("tabindex") && f.tagName === "H2") f.setAttribute("tabindex", "-1"); f.focus(); }
    }
    function welcome() {
      show(dots(0) + '<p class="tw-step">Welcome</p><h2 id="tw-h" data-voice="claude">Welcome to town.</h2>' +
        '<p data-voice="claude">We\'re Prologic Strategies, a Bronx network for community development and business strategy. Take a one-minute walk and we\'ll show you where everything is.</p>' +
        '<button type="button" class="tw-btn main" data-tw="ask">Start the walk</button>' +
        '<a class="tw-btn tw-desk" href="' + DESK + '" data-tw="desk" data-voice="claude">I\'m here on business<span class="tw-line">The Front Desk</span></a>' + skip(), ".tw-btn");
    }
    function ask() {
      var h = dots(1) + '<p class="tw-step">One question</p><h2 id="tw-h">What do you want to do?</h2><div class="tw-doors">';
      var W = window.PrologicWalk;
      DOORS.forEach(function (d) {
        var ln = W && W.doorLine && W.lines[W.doorLine[d.key]];
        h += '<button type="button" class="tw-btn tw-door' + (ln ? " lane-" + ln.lane : "") + '" data-door="' + d.key + '">' + esc(d.label) +
          (ln ? '<span class="tw-line">' + esc(ln.name) + " &middot; " + ln.stops.length + " stops</span>" : "") + "</button>";
      });
      h += '<a class="tw-btn tw-door" href="' + DESK + '" data-tw="desk" data-voice="claude">I\'m here on business<span class="tw-line">The Front Desk</span></a>';
      show(h + "</div>" + skip(), ".tw-btn");
    }
    function stop() {
      var p = door.stops[i], r = rung(), open = r >= p.rung;
      show(dots(2 + i) + '<p class="tw-step">Stop ' + (i + 1) + " of " + door.stops.length + '</p><h2 id="tw-h">' + esc(p.name) + "</h2>" +
        '<div class="tw-place' + (open ? "" : " tw-fog") + '"><span class="tw-tag ' + (open ? "tw-open" : "tw-locked") + '">' + (open ? "Open to you" : "In the fog: unlocks at " + esc(R(p.rung).name)) + "</span>" +
        '<p data-voice="claude" style="margin:0">' + esc(p.line) + "</p></div>" +
        '<button type="button" class="tw-btn main" data-tw="next">' + (i + 1 < door.stops.length ? "Next stop" : "Last stop: the guestbook") + "</button>" + skip(), ".tw-btn");
    }
    function guestbook() {
      if (hasProfile()) return finish(true);
      show(dots(5) + '<p class="tw-step">The guestbook</p><h2 id="tw-h" data-voice="claude">Save your profile and be our guest.</h2>' +
        '<p data-voice="claude">Pick a player tag: the name people see. A nickname is fine. You can add the rest on your profile page later.</p>' +
        '<form data-tw="form"><label for="tw-tag" class="tw-note">Player tag</label><input id="tw-tag" class="tw-field" maxlength="40" autocomplete="nickname" required>' +
        '<button type="submit" class="tw-btn main">Save my profile</button></form>' +
        '<p class="tw-note">It saves in this browser only, until real sign-in exists.</p>' + skip(), "#tw-tag");
    }
    function finish(already) {
      var x = read(); x.toured = true; write(x);
      var lead = door ? R(door.lead) : R(2);
      show('<p class="tw-step">' + (already ? "Welcome back" : "Guestbook signed") + '</p><div class="tw-badge" aria-hidden="true">Guest</div>' +
        '<h2 id="tw-h">You\'re our Guest.</h2>' +
        '<p data-voice="claude">' + (already ? "Your profile is already saved, so you're a Guest." : "That's your first point and your Guest badge.") +
        " The Town Map shows every rung, what each one opens, and how to jump straight to it" + (door && door.lead !== 2 ? ", starting with " + esc(lead.name) : "") + ".</p>" +
        '<a class="tw-btn main" href="/gameplan/ground-level/tour/">See the Town Map</a><button type="button" class="tw-skip" data-tw="close">Close</button>', ".tw-btn");
    }
    card.addEventListener("click", function (e) {
      var b = e.target.closest("[data-tw],[data-door]"); if (!b) return;
      var w = b.getAttribute("data-tw"), d = b.getAttribute("data-door");
      if (d) {
        for (var k = 0; k < DOORS.length; k++) if (DOORS[k].key === d) door = DOORS[k]; setDoor(d);
        /* fast travel: the door drops them on the first stop of its path line (path-lines.js) */
        var W = window.PrologicWalk, ln = W && W.doorLine && W.doorLine[d];
        if (ln) { close(); W.start(ln); return; }
        i = 0; stop(); return;
      }
      if (w === "desk") { var x = read(); x.toured = true; write(x); return; } // the link does the rest; don't ask again later
      if (w === "close") close();
      else if (w === "ask") ask();
      else if (w === "next") { i++; if (i < door.stops.length) stop(); else guestbook(); }
    });
    card.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = (card.querySelector("#tw-tag").value || "").trim(); if (!v || !window.PrologicProfile) return;
      var P = window.PrologicProfile, p = P.get(); p.site.tag = v;
      if (P.save(p)) { after(); finish(false); }
      else card.querySelector(".tw-note").textContent = "This browser wouldn't save it. Try again from your profile page.";
    });
    back.addEventListener("click", function (e) { if (e.target === back) close(); });
    if (s.door && doorOf(s) && s.toured) { door = doorOf(s); }
    welcome();
  }

  /* The profile lives in profile.js; load it here if the page didn't. */
  function need(cb) {
    if (window.PrologicProfile) return cb();
    var el = document.createElement("script"); el.src = "/assets/profile.js"; el.onload = cb; el.onerror = cb; document.head.appendChild(el);
  }
  function boot() {
    need(function () {
      after();
      document.addEventListener("click", function (e) { var t = e.target.closest && e.target.closest("[data-town-tour]"); if (t) { e.preventDefault(); openTour(); } });
      var s = read(), q = location.search;
      var walking = false; try { walking = !!(sessionStorage.getItem("prologic.walk") || localStorage.getItem("prologic.walk")) || /[?&]walk=/.test(q); } catch (e) {}
      if (/[?&]tour\b/.test(q) || (!walking && !s.toured && !quiet() && /^\/home\/?(index\.html)?$/.test(location.pathname))) setTimeout(openTour, 600);
    });
  }
  window.addEventListener("storage", function (e) { if (e.key === KEY || e.key === FORGED || e.key === "prologic.profile") after(); });

  window.PrologicTown = { KEY: KEY, FORGED: FORGED, RUNGS: RUNGS, PLACES: PLACES, DOORS: DOORS, read: read, write: write, met: met, rung: rung,
    streakInfo: streakInfo, checkIn: checkIn, multiplier: multiplier, share: share, doorOf: doorOf, setDoor: setDoor, openTour: openTour,
    refresh: after, onChange: onChange, esc: esc, forged: forged, today: today };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
