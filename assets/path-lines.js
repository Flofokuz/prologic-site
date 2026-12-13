/* =====================================================================
   PATH LINES: colored walks through the campus, like the floor lines in a
   hospital, so visitors can filter themselves to where they want to go.
   ---------------------------------------------------------------------
   One list for the whole site. Edit LINES here and every page follows.

   • Line colors are the wing lane colors in site.css (--lane-gameplan etc.).
     They are kept apart from the offer pay colors (green free, yellow
     one-time, red monthly), so a line never looks like a price.
   • Nothing is said by color alone: the panel always names the line, its
     symbol and "stop N of M", and the spot on the page is ringed AND labeled.
   • Start a walk with any element that has data-walk="gameplan", or open a
     page with ?walk=gameplan. The walk lives in this tab only
     (sessionStorage "prologic.walk"), so closing the tab ends it.
   • Four lines, one per wing and one per front-door tour choice (DOOR_LINE).
     Picking a door drops the visitor straight on stop 1: fast travel.
   • Panel text is drafted by Claude (data-voice="claude") for Flofokuz to
     rework in his own words.
   • Loaded on every page by site-nav.js.
   ===================================================================== */
(function () {
  "use strict";
  if (window.PrologicWalk) return;
  var KEY = "prologic.walk";

  /* target: a CSS selector, or "h2:Text" = the first h2 whose text starts with Text. */
  var LINES = {
    gameplan: {
      name: "Gameplan line", lane: "gameplan", door: "I need help", sym: "♟︎",
      stops: [
        { name: "Services", href: "/gameplan/services/", target: "section[aria-labelledby=h-doors]",
          line: "Start with what we offer. The home internet bill check is free, and Tech Buddy is patient help with your phone or computer." },
        { name: "The Quest Board", href: "/gameplan/quest-board/", target: "h2:Open quests",
          line: "Open quests are help you can ask for or jobs you can take. Read them now; take one once you save your profile." },
        { name: "Pull up", href: "/home/#pullup", target: "#pullup",
          line: "Tell us what you need, in your own words. Consultations are free. Paid sessions are paid before you book." },
        { name: "The Crossroads", href: "/home/", target: "section[aria-labelledby=h-next]",
          line: "This is the town square: what's on this week and where everything is. You can come back here from any page with the house button." }
      ]
    },
    network: {
      name: "Network line", lane: "network", door: "I want to help", sym: "\u2726\uFE0E",
      stops: [
        { name: "The Extended Team", href: "/network/team/",
          line: "The people in our circle you can book or team up with. This is who you'd be working beside." },
        { name: "Commissions", href: "/network/commissions/", target: "section[aria-labelledby=h-pins]",
          line: "Paid art jobs for the campus. Every pin is work we want made, and artists get paid for it." },
        { name: "Join the team", href: "/gameplan/ground-level/join-the-team/",
          line: "Want in for real? Start here to join the Ground Level crew." },
        { name: "The Crossroads", href: "/home/", target: "section[aria-labelledby=h-next]",
          line: "This is the town square: what's on this week and where everything is. You can come back here from any page with the house button." }
      ]
    },
    workshop: {
      name: "Workshop line", lane: "workshop", door: "Let me try things", sym: "\u2699\uFE0E",
      stops: [
        { name: "Prologic OS", href: "/workshop/os/",
          line: "The free tools we use ourselves. Open one and try it on something real." },
        { name: "Playtest", href: "/workshop/playtest/",
          line: "Free tries at the games we're building. Tell us what breaks." },
        { name: "The Workbench", href: "/study/casebook/workbench/",
          line: "Work a problem through the Five Gates and see where it stops." },
        { name: "The Crossroads", href: "/home/", target: "section[aria-labelledby=h-next]",
          line: "This is the town square: what's on this week and where everything is. You can come back here from any page with the house button." }
      ]
    },
    study: {
      name: "Study line", lane: "study", door: "Just looking around", sym: "\u25C8\uFE0E",
      stops: [
        { name: "The Hall", href: "/study/hall/",
          line: "The lore of the Empty Throne and the eight offices of the Round Table." },
        { name: "The Casebook", href: "/study/casebook/",
          line: "Real cases, run through the offices. Read how a problem gets taken apart." },
        { name: "The Sanctum", href: "/study/sanctum/",
          line: "Kept apart from the rest of town. Take a look around." },
        { name: "The Crossroads", href: "/home/", target: "section[aria-labelledby=h-next]",
          line: "This is the town square: what's on this week and where everything is. You can come back here from any page with the house button." }
      ]
    }
  };
  /* fallback colors for pages that don't load site.css (keep in step with --lane-* there) */
  var LANE = { gameplan: "#39ff14", network: "#3d7bdc", workshop: "#ff8c00", study: "#b58cff" };
  /* which tour door starts which line (town.js) */
  var DOOR_LINE = { need: "gameplan", give: "network", "try": "workshop", look: "study" };

  /* ---------- state ---------- */
  function read() { try { var s = JSON.parse(sessionStorage.getItem(KEY) || "null"); if (s && LINES[s.line]) return s; } catch (e) {} return null; }
  function write(s) { try { if (s) sessionStorage.setItem(KEY, JSON.stringify(s)); else sessionStorage.removeItem(KEY); } catch (e) {} }
  function path(href) { return href.split("#")[0].replace(/index\.html$/, ""); }
  function hash(href) { var i = href.indexOf("#"); return i < 0 ? "" : href.slice(i); }
  function here() { return location.pathname.replace(/index\.html$/, ""); }
  function onStop(s) { var st = LINES[s.line].stops[s.stop]; return st && path(st.href) === here(); }

  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ---------- styles ---------- */
  var CSS = [
    ".pl-panel{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:9990;width:min(94vw,500px);background:#0e0e0e;color:#fff;border:2px solid var(--pl);border-left-width:12px;border-radius:14px;padding:14px 16px 12px;font:16px/1.5 system-ui,-apple-system,'Segoe UI',sans-serif;box-shadow:0 18px 50px -14px #000}",
    ".pl-panel h2{font:400 1.35rem/1.15 Oswald,'Arial Narrow',sans-serif;letter-spacing:.03em;margin:0 0 6px;color:#fff;outline:none}",
    ".pl-step{display:flex;align-items:center;gap:8px;font:700 .74rem/1 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--pl);margin:0 0 8px}",
    ".pl-dots{display:flex;gap:5px;margin-left:auto}.pl-dots i{width:18px;height:4px;border-radius:2px;background:#2b2b2b}.pl-dots i.on{background:var(--pl)}",
    ".pl-panel p{margin:0 0 12px}",
    ".pl-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}",
    ".pl-go{font:600 1rem/1.2 system-ui,sans-serif;padding:11px 16px;border-radius:10px;border:2px solid var(--pl);background:var(--pl);color:#000;cursor:pointer;text-decoration:none}",
    ".pl-go:hover,.pl-go:focus-visible{filter:brightness(1.12);outline:3px solid #fff;outline-offset:2px}",
    ".pl-leave{font:15px system-ui,sans-serif;background:none;border:0;color:#bdbdbd;text-decoration:underline;cursor:pointer;padding:6px}",
    ".pl-leave:focus-visible{outline:3px solid #fff;outline-offset:2px}",
    ".pl-mini{padding:10px 14px}.pl-mini p{margin:0 0 8px}",
    /* the ring around the spot: an outline plus a label, so it isn't color alone */
    ".pl-spot{position:relative;outline:4px solid var(--pl);outline-offset:8px;border-radius:6px;scroll-margin:110px 0 240px}",
    ".pl-tag{position:absolute;top:-38px;left:0;z-index:5;background:var(--pl);color:#000;font:700 .78rem/1 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:6px 9px;border-radius:6px;white-space:nowrap;pointer-events:none}",
    "@media (prefers-reduced-motion:no-preference){.pl-spot{animation:pl-pulse 1.6s ease-out 2}@keyframes pl-pulse{0%{outline-offset:20px}100%{outline-offset:8px}}.pl-panel{animation:pl-in .22s ease-out}@keyframes pl-in{from{transform:translate(-50%,10px);opacity:0}to{transform:translateX(-50%);opacity:1}}}",
    "body.pl-on{padding-bottom:210px}"
  ].join("\n");
  var styled = false;
  function style() { if (styled) return; styled = true; var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st); }

  /* ---------- the spot ---------- */
  function find(t) {
    if (!t) return document.querySelector("main h1") || document.querySelector("h1");
    var m = /^(h[1-6]):(.+)$/.exec(t);
    if (!m) return document.querySelector(t);
    var hs = document.querySelectorAll(m[1]);
    for (var i = 0; i < hs.length; i++) if ((hs[i].textContent || "").trim().indexOf(m[2]) === 0) return hs[i];
    return null;
  }
  function clearSpot() {
    var o = document.querySelectorAll(".pl-spot"); for (var i = 0; i < o.length; i++) { o[i].classList.remove("pl-spot"); o[i].style.removeProperty("--pl"); }
    var t = document.querySelectorAll(".pl-tag"); for (var j = 0; j < t.length; j++) t[j].remove();
  }
  function ring(el, label) {
    clearSpot(); if (!el) return;
    el.classList.add("pl-spot");
    if (panel) el.style.setProperty("--pl", panel.style.getPropertyValue("--pl"));
    var tag = document.createElement("span"); tag.className = "pl-tag"; tag.setAttribute("aria-hidden", "true"); tag.textContent = label;
    el.insertBefore(tag, el.firstChild);
    try { el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); } catch (e) { el.scrollIntoView(); }
  }

  function hasProfile() { try { return !!(window.PrologicProfile && window.PrologicProfile.has()); } catch (e) { return false; } }

  /* ---------- the panel ---------- */
  var panel = null;
  function close() { if (panel) panel.remove(); panel = null; clearSpot(); document.body.classList.remove("pl-on"); }
  function leave() {
    var s = read(); write(null); close(); refocus();
    if (s) say("You left the " + LINES[s.line].name + ".");
  }
  /* after the panel goes, put focus somewhere sensible instead of the top of the page */
  function refocus() {
    var back = document.querySelector("[data-walk]") || document.querySelector("main h1, h1");
    if (!back) return;
    if (!back.hasAttribute("tabindex") && !/^(A|BUTTON)$/.test(back.tagName)) back.setAttribute("tabindex", "-1");
    back.focus({ preventScroll: true });
  }
  var live = null;
  function say(t) {
    if (!live) { live = document.createElement("p"); live.setAttribute("aria-live", "polite"); live.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap"; document.body.appendChild(live); }
    live.textContent = ""; setTimeout(function () { live.textContent = t; }, 60);
  }
  function frame(L, label) {
    style(); close();
    panel = document.createElement("section");
    panel.className = "pl-panel lane-" + L.lane;
    panel.style.setProperty("--pl", "var(--lane-" + L.lane + "," + (LANE[L.lane] || "#39ff14") + ")");
    panel.setAttribute("aria-label", label);
    document.body.appendChild(panel); document.body.classList.add("pl-on");
    return panel;
  }
  function dots(n, of) { var h = '<span class="pl-dots" aria-hidden="true">'; for (var k = 0; k < of; k++) h += "<i" + (k <= n ? ' class="on"' : "") + "></i>"; return h + "</span>"; }

  function showStop(s, focus) {
    var L = LINES[s.line], st = L.stops[s.stop], last = s.stop === L.stops.length - 1, n = L.stops.length;
    var p = frame(L, L.name + ", stop " + (s.stop + 1) + " of " + n);
    var next = last ? null : L.stops[s.stop + 1];
    p.innerHTML =
      '<p class="pl-step"><span aria-hidden="true">' + L.sym + "</span>" + esc(L.name) + " &middot; stop " + (s.stop + 1) + " of " + n + dots(s.stop, n) + "</p>" +
      '<h2 tabindex="-1">' + esc(st.name) + "</h2>" +
      '<p data-voice="claude">' + esc(st.line) + "</p>" +
      '<div class="pl-row">' +
        (last ? '<button type="button" class="pl-go" data-pl="done">Finish the walk</button>'
              : '<a class="pl-go" data-pl="next" data-same-tab data-cue="none" href="' + esc(next.href) + '">Next stop: ' + esc(next.name) + "</a>") +
        '<button type="button" class="pl-leave" data-pl="leave">Leave the walk</button>' +
      "</div>";
    ring(find(st.target), L.name + " · stop " + (s.stop + 1));
    if (focus) setTimeout(function () { var h = p.querySelector("h2"); if (h) h.focus({ preventScroll: true }); }, reduce ? 0 : 350);
  }

  function showPaused(s) {
    var L = LINES[s.line], st = L.stops[s.stop];
    var p = frame(L, L.name + ", paused");
    p.classList.add("pl-mini");
    p.innerHTML =
      '<p class="pl-step"><span aria-hidden="true">' + L.sym + "</span>" + esc(L.name) + " &middot; paused</p>" +
      "<p>You stepped off the line. Stop " + (s.stop + 1) + " is " + esc(st.name) + ".</p>" +
      '<div class="pl-row"><a class="pl-go" data-same-tab href="' + esc(st.href) + '">Back to the line</a>' +
      '<button type="button" class="pl-leave" data-pl="leave">Leave the walk</button></div>';
  }

  function showDone(L) {
    var p = frame(L, L.name + ", finished");
    p.classList.add("pl-mini");
    p.innerHTML =
      '<p class="pl-step"><span aria-hidden="true">' + L.sym + "</span>" + esc(L.name) + " &middot; finished</p>" +
      '<h2 tabindex="-1">You walked the whole line.</h2>' +
      '<p data-voice="claude">Every stop stays where it is. Open Campus in the top bar any time to find them again.' +
        (hasProfile() ? "" : " Save your profile to sign the guestbook and become our Guest.") + "</p>" +
      '<div class="pl-row">' +
        (hasProfile() ? '<a class="pl-go" href="/gameplan/ground-level/tour/">See the Town Map</a>'
                      : '<a class="pl-go" href="/gameplan/ground-level/pocket/">Sign the guestbook</a>') +
        '<button type="button" class="pl-leave" data-pl="close">Close</button></div>';
    clearSpot();
    setTimeout(function () { var h = p.querySelector("h2"); if (h) h.focus({ preventScroll: true }); }, 30);
  }

  /* ---------- moving along ---------- */
  function render(focus) {
    var s = read(); if (!s) { close(); return; }
    if (onStop(s)) showStop(s, focus); else showPaused(s);
  }
  function start(line) {
    var L = LINES[line]; if (!L) return;
    write({ line: line, stop: 0 });
    var first = L.stops[0];
    if (path(first.href) === here()) render(true); else location.href = first.href;
  }
  function next() {
    var s = read(); if (!s) return;
    var L = LINES[s.line], to = L.stops[s.stop + 1]; if (!to) return;
    s.stop += 1; write(s);
    if (path(to.href) === here()) {           /* same page (Pull up -> Crossroads): no reload */
      if (hash(to.href)) history.replaceState(null, "", to.href); else history.replaceState(null, "", path(to.href));
      render(true); return true;
    }
    return false;                             /* let the link load the next page */
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-walk],[data-pl]");
    if (!t) return;
    if (t.hasAttribute("data-walk")) { e.preventDefault(); start(t.getAttribute("data-walk")); return; }
    var act = t.getAttribute("data-pl");
    if (act === "next") { if (next()) e.preventDefault(); }
    else if (act === "leave") leave();
    else if (act === "done") { var s = read(); write(null); if (s) showDone(LINES[s.line]); }
    else if (act === "close") { close(); refocus(); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && panel && panel.contains(document.activeElement)) leave(); });

  function boot() {
    var m = /[?&]walk=([a-z]+)/.exec(location.search);
    if (m && LINES[m[1]]) { write({ line: m[1], stop: 0 }); if (path(LINES[m[1]].stops[0].href) !== here()) { location.replace(LINES[m[1]].stops[0].href); return; } }
    if (read()) setTimeout(function () { render(true); }, 250);
  }

  window.PrologicWalk = { lines: LINES, doorLine: DOOR_LINE, start: start, active: function () { return !!read(); } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
