/* =====================================================================
   CAMPUS TOUR: the guided walk from Wanderer to Party Leader.
   • ONE LIST below runs it: each stop is a page on the site. Edit the
     words here and the tour and the /tour/ page both follow.
   • Progress is kept on this device only (localStorage), nothing sent.
   • Veer off the path and a "Resume tour" pill follows you on every page.
   • Loaded on every page by site-nav.js. /tour/ calls PrologicTour.start().
   Words: Claude's draft, from Prince's settled ladder (Dec 4, 2026).
   ===================================================================== */
(function () {
  "use strict";
  if (window.PrologicTour) return;
  var KEY = "prologic.tour.v1";

  var STOPS = [
    { path: "/home/", anchor: "", n: 1, rung: "Wanderer", badge: "Egg",
      title: "The Hall of Doors",
      body: "Everyone starts here, new to the campus. Look around, read the five questions, and peek behind any door. Save something on your own device and you're a Visitor: still a Wanderer, just holding your place." },
    { path: "/profile/", anchor: "", n: 2, rung: "Guest", badge: "Hatchling", pivot: "The First Pivot",
      title: "The Big Steps",
      body: "The first choice: stay a Visitor, or save on the site side and become a Guest. Saving here signs the guestbook. Your profile is how the network gets to know you, and you choose what it sees." },
    { path: "/xtrahype/", anchor: "", n: 3, rung: "Herald", badge: "Songbird",
      title: "The Studio",
      body: "Heralds spread the word. Catch the Xtra Hype Connection live, drop a comment, share a clip. Top commenters get a shout-out on air." },
    { path: "/playtest/", anchor: "", n: 4, rung: "Regular", badge: "Homing Bird",
      title: "The Playtest Table",
      body: "Regulars keep coming back. Play the games, try the free tools, walk the explainers. Every game opens in its own tab, so this tour stays right here." },
    { path: "/commissions/", anchor: "", n: 5, rung: "Patron", badge: "Golden Feather",
      title: "Commissions",
      body: "Patrons back the work. Every blue-pencil piece across the site is open for an artist's commission. Support pays real people to make the campus real." },
    { path: "/quests/", anchor: "", n: 6, rung: "The Second Pivot", badge: "Crossroads Perch", pivot: "The Second Pivot",
      title: "The Quest Board",
      body: "The second choice: watch, or take a quest. Quests are volunteer work for points, Gigs are paid work, and Offers are members' own services. Taking any quest makes you a Guest on the board." },
    { path: "/GroundLevel/", anchor: "", n: 7, rung: "Adventurer", badge: "Hawk",
      title: "Ground Level",
      body: "Finish a quest and get it signed off, and you're an Adventurer. Ground Level is where people get on, start earning, and learn the street side of the work." },
    { path: "/table/", anchor: "", n: 8, rung: "Party Leader", badge: "Falcon",
      title: "The Round Table",
      body: "Party Leaders post quests and lead a crew. Every office here has a light side and a dark side. Know your role, know the ruse, and lead with the context as king. Party Leader is always a human call." },
    { path: "/tour/", anchor: "", n: 9, rung: "", badge: "",
      title: "That's the whole campus",
      body: "Wanderer to Party Leader, at a glance. Rungs are badges, so you can earn them out of order. Come back to this page any time to walk it again." }
  ];

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function norm(p) { return (p || "/").toLowerCase().replace(/index\.html$/, "").replace(/\/?$/, "/"); }
  function go(i) {
    var s = load(); s.active = true; s.i = i; save(s);
    var st = STOPS[i]; var url = st.path + (st.anchor ? "#" + st.anchor : "");
    if (norm(location.pathname) === norm(st.path)) { render(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    else location.href = url;
  }
  function end() { var s = load(); s.active = false; s.done = true; save(s); clear(); }
  function pause() { var s = load(); s.paused = true; save(s); render(); }

  var CSS = "#ptour,#ptour *{box-sizing:border-box}" +
    "#ptour{position:fixed;left:50%;transform:translateX(-50%);bottom:18px;z-index:9990;width:min(460px,calc(100vw - 24px));background:#0e0e0e;color:#fff;border:2px solid #fefc8f;border-radius:16px;padding:18px 18px 14px;box-shadow:0 12px 40px rgba(0,0,0,.6);font:16px/1.5 'Playfair Display',Georgia,serif}" +
    "#ptour .k{font:600 13px 'Oswald','Arial Narrow',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#fefc8f;display:flex;justify-content:space-between;gap:10px}" +
    "#ptour h2{margin:6px 0 2px;font:400 26px/1.1 'Archivo Black','Arial Black',sans-serif;text-transform:uppercase;color:#51bf57}" +
    "#ptour .r{font:300 18px 'Oswald','Arial Narrow',sans-serif;color:#d2d2d2;margin:0 0 6px}" +
    "#ptour p{margin:0 0 12px}" +
    "#ptour .bar{height:5px;background:#2b2b2b;border-radius:3px;overflow:hidden;margin:0 0 12px}#ptour .bar i{display:block;height:100%;background:#51bf57}" +
    "#ptour .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}" +
    "#ptour button{font:400 17px 'Oswald','Arial Narrow',sans-serif;min-height:44px;padding:8px 16px;border-radius:999px;cursor:pointer;border:2px solid #fefc8f;background:transparent;color:#fefc8f}" +
    "#ptour button.go{background:#fefc8f;color:#000}#ptour button.go:hover{background:#51bf57;border-color:#51bf57}" +
    "#ptour button.x{margin-left:auto;border-color:#555;color:#d2d2d2}" +
    "#ptour button:focus-visible,#ptourpill:focus-visible{outline:3px solid #51bf57;outline-offset:2px}" +
    "#ptourpill{position:fixed;left:50%;transform:translateX(-50%);bottom:18px;z-index:9990;display:flex;align-items:center;gap:4px;background:#fefc8f;color:#000;border-radius:999px;box-shadow:0 8px 24px rgba(0,0,0,.5);font:400 16px 'Oswald','Arial Narrow',sans-serif}" +
    "#ptourpill a{color:#000;text-decoration:none;padding:10px 6px 10px 16px;min-height:44px;display:flex;align-items:center}" +
    "#ptourpill button{all:unset;cursor:pointer;padding:10px 14px 10px 6px;min-height:24px;font:600 18px sans-serif}" +
    "@media (max-width:560px){#ptour{bottom:10px;padding:14px}#ptour h2{font-size:22px}}";

  function clear() { ["ptour", "ptourpill"].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); }); }
  function esc(t) { var d = document.createElement("div"); d.textContent = t; return d.innerHTML; }

  function render() {
    clear();
    var s = load(); if (!s.active) return;
    var i = Math.max(0, Math.min(STOPS.length - 1, s.i || 0)); var st = STOPS[i];
    var here = norm(location.pathname) === norm(st.path);
    if (!here || s.paused) {
      var pill = document.createElement("div"); pill.id = "ptourpill";
      pill.innerHTML = '<a href="' + st.path + '">&#9654; Resume the campus tour &middot; ' + (i + 1) + "/" + STOPS.length + "</a>" +
        '<button type="button" aria-label="End the tour">&times;</button>';
      pill.querySelector("a").addEventListener("click", function (e) { var t = load(); t.paused = false; save(t); if (here) { e.preventDefault(); render(); } });
      pill.querySelector("button").addEventListener("click", end);
      document.body.appendChild(pill); return;
    }
    var box = document.createElement("section"); box.id = "ptour"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Campus tour, stop " + (i + 1) + " of " + STOPS.length);
    var last = i === STOPS.length - 1;
    box.innerHTML =
      '<div class="k"><span>Campus tour &middot; ' + (i + 1) + " of " + STOPS.length + "</span><span>" + esc(st.pivot || (st.n <= 8 ? "Rung " + st.n : "")) + "</span></div>" +
      "<h2>" + esc(st.title) + "</h2>" +
      (st.rung ? '<div class="r">' + esc(st.rung) + (st.badge ? " &middot; " + esc(st.badge) + " badge" : "") + "</div>" : "") +
      "<p>" + esc(st.body) + "</p>" +
      '<div class="bar" aria-hidden="true"><i style="width:' + Math.round((i + 1) / STOPS.length * 100) + '%"></i></div>' +
      '<div class="row">' + (i > 0 ? '<button type="button" data-t="back">&larr; Back</button>' : "") +
      '<button type="button" class="go" data-t="' + (last ? "done" : "next") + '">' + (last ? "Finish" : "Next stop &rarr;") + "</button>" +
      (last ? "" : '<button type="button" data-t="pause">Look around</button>') +
      '<button type="button" class="x" data-t="end">End tour</button></div>';
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return; var t = b.getAttribute("data-t");
      if (t === "next") go(i + 1); else if (t === "back") go(i - 1); else if (t === "pause") pause(); else end();
    });
    document.body.appendChild(box);
    var f = box.querySelector("button.go"); if (f) f.focus({ preventScroll: true });
  }

  var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
  window.PrologicTour = { stops: STOPS, start: function () { var s = load(); s.paused = false; save(s); go(0); }, end: end };
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && document.getElementById("ptour")) pause(); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render); else render();
})();
