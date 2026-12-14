/* =====================================================================
   MUSIC AND MOTION: the site's music player and its short move loops.
   ---------------------------------------------------------------------
   • Plays only what Flofokuz uploads at /master/ (the master desk). The
     lists live in the "W.I.N. Database" Supabase project, tables
     site_tracks and site_loops; the files in its public "site-media"
     bucket. Setup: _tools/media-setup.sql and _tools/README.md.
   • Reads straight from Supabase's REST address with the public key, so
     visitors' phones don't download the Supabase library for it.
   • Pages use:
       <section data-media-section hidden data-nav="off">  shown once anything is uploaded
       <div data-music></div>                              the player
       <figure data-loop="home"></figure>                  a loop spot; the name must be in SPOTS
   • Browsers won't play sound until a visitor presses something, so the
     player always waits for the Play button. Loops are muted, so they can
     start on their own, except for visitors who asked for less motion or
     to save data: they get a still and a "Play the move" button.
   • Moving to another page with a player picks the song up where it was.
   ===================================================================== */
(function () {
  "use strict";
  if (window.PrologicMedia) return;

  /* Where loops can play. Add a spot here, then put <figure data-loop="name"></figure> on a page. */
  var SPOTS = [
    ["home", "Crossroads (home page)"],
    ["show", "Xtra Hype show page"]
  ];
  var BUCKET = "site-media";
  var CACHE = "prologic.media.v1", CACHE_MS = 3 * 60 * 1000, KEEP = "prologic.music";
  var reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var saveData = !!(navigator.connection && navigator.connection.saveData);

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function clock(s) { s = Math.max(0, Math.floor(s || 0)); var m = Math.floor(s / 60), r = s % 60; return m + ":" + (r < 10 ? "0" : "") + r; }
  function J(store, k) { try { return JSON.parse(store.getItem(k) || "null"); } catch (e) { return null; } }
  function put(store, k, v) { try { store.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- settings (shared with sign-in: /assets/auth-config.js) ---------- */
  function config() {
    var C = window.PrologicAuthConfig;
    if (C && C.url && C.anonKey) return Promise.resolve(C);
    if (!document.querySelector('script[src*="auth-config.js"]')) {
      var s = document.createElement("script"); s.src = "/assets/auth-config.js?v=1208a"; document.head.appendChild(s);
    }
    return new Promise(function (ok, no) {
      var n = 0, t = setInterval(function () {
        var C = window.PrologicAuthConfig;
        if (C && C.url && C.anonKey) { clearInterval(t); ok(C); } else if (++n > 80) { clearInterval(t); no(new Error("off")); }
      }, 100);
    });
  }
  function fileUrl(C, path) { return path ? C.url + "/storage/v1/object/public/" + BUCKET + "/" + String(path).split("/").map(encodeURIComponent).join("/") : ""; }

  function rest(C, table, cols) {
    var u = C.url + "/rest/v1/" + table + "?select=" + cols + "&live=eq.true&order=sort.asc,created_at.desc";
    return fetch(u, { headers: { apikey: C.anonKey, Accept: "application/json" } }).then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      return r.json();
    });
  }
  /* Both lists, kept for three minutes in this tab so moving between pages doesn't ask again. */
  function load(fresh) {
    var c = fresh ? null : J(sessionStorage, CACHE);
    return config().then(function (C) {
      if (c && Date.now() - c.t < CACHE_MS) return { C: C, tracks: c.tracks, loops: c.loops };
      return Promise.all([
        rest(C, "site_tracks", "id,title,artist,path,seconds").catch(function () { return []; }),
        rest(C, "site_loops", "id,label,spot,path,poster_path,mime").catch(function () { return []; })
      ]).then(function (r) {
        put(sessionStorage, CACHE, { t: Date.now(), tracks: r[0], loops: r[1] });
        return { C: C, tracks: r[0], loops: r[1] };
      });
    });
  }
  function clearCache() { try { sessionStorage.removeItem(CACHE); } catch (e) {} }

  /* ---------- look ---------- */
  var CSS = [
    ".pm-row{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:18px;align-items:start}",
    ".pm-row.pm-solo{grid-template-columns:minmax(0,1fr)}",
    "@media (max-width:760px){.pm-row{grid-template-columns:minmax(0,1fr)}}",
    ".pm-player{background:#0d0f0b;border:2px solid #51bf57;border-radius:16px;padding:16px 18px;color:#fff;font-family:Oswald,'Arial Narrow',system-ui,sans-serif}",
    ".pm-now{display:grid;gap:2px;margin:0 0 12px}",
    ".pm-tag{font-size:.72rem;letter-spacing:.16em;text-transform:uppercase;color:#51bf57}",
    ".pm-title{font-size:1.35rem;font-weight:500;line-height:1.15;color:#fefc8f}",
    ".pm-artist{font-size:.95rem;color:rgba(255,255,255,.72)}",
    ".pm-ctrls{display:flex;align-items:center;gap:12px}",
    ".pm-btn{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:#111;color:#fff;cursor:pointer;padding:0}",
    ".pm-btn svg{width:18px;height:18px}",
    ".pm-btn.pm-play{width:56px;height:56px;background:#fefc8f;color:#000;border-color:#fefc8f}",
    ".pm-btn.pm-play svg{width:22px;height:22px}",
    ".pm-btn:hover{border-color:#fefc8f}",
    ".pm-btn:focus-visible,.pm-list button:focus-visible,.pm-seek input:focus-visible,.pm-loop button:focus-visible,.pm-list summary:focus-visible{outline:3px solid #fefc8f;outline-offset:2px}",
    ".pm-seek{display:flex;align-items:center;gap:10px;margin:12px 0 0;font-size:.85rem;color:rgba(255,255,255,.75);font-variant-numeric:tabular-nums}",
    ".pm-seek input{flex:1;min-width:0;accent-color:#51bf57;height:28px}",
    ".pm-list{margin:12px 0 0;border-top:1px solid rgba(255,255,255,.15);padding-top:8px}",
    ".pm-list summary{cursor:pointer;font-size:.9rem;letter-spacing:.06em;color:rgba(255,255,255,.8);padding:6px 0}",
    ".pm-list ol{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:2px;max-height:260px;overflow:auto}",
    ".pm-list button{width:100%;display:flex;justify-content:space-between;gap:10px;text-align:left;font:inherit;font-size:.98rem;color:#fff;background:none;border:0;border-radius:8px;padding:9px 10px;cursor:pointer;min-height:44px;align-items:center}",
    ".pm-list button:hover,.pm-list button[aria-current=true]{background:rgba(255,255,255,.07)}",
    ".pm-list button[aria-current=true]{color:#fefc8f}",
    ".pm-list small{color:rgba(255,255,255,.6);flex:none}",
    ".pm-vh{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}",
    ".pm-loop{position:relative;margin:0;border-radius:16px;overflow:hidden;background:#000;border:2px solid rgba(254,252,143,.45)}",
    ".pm-loop video,.pm-loop img.pm-mv{display:block;width:100%;height:auto;max-height:70vh;object-fit:contain;background:#000}",
    ".pm-loop figcaption{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 10px 8px 14px;background:#0d0f0b;color:#fff;font:400 .95rem/1.3 Oswald,'Arial Narrow',system-ui,sans-serif;letter-spacing:.03em}",
    ".pm-loop figcaption button{flex:none;font:inherit;font-size:.85rem;min-height:40px;padding:0 14px;border-radius:999px;border:1px solid rgba(255,255,255,.45);background:#111;color:#fff;cursor:pointer}",
    ".pm-loop figcaption button:hover{border-color:#fefc8f;color:#fefc8f}"
  ].join("\n");
  var cssDone = false;
  function css() { if (cssDone) return; cssDone = true; var s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); }

  var IC = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" fill="currentColor"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 5h2.5v14H5zM19.5 5v14L8.5 12z" fill="currentColor"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M16.5 5H19v14h-2.5zM4.5 5v14l11-7z" fill="currentColor"/></svg>'
  };

  /* ---------- the music player ---------- */
  function player(box, C, tracks) {
    var audio = new Audio(), i = 0, pendingSeek = 0, dragging = false, saveT = 0;
    audio.preload = "none";
    box.innerHTML =
      '<div class="pm-player" role="region" aria-label="Music player">' +
      '<p class="pm-now"><span class="pm-tag">Now playing</span><b class="pm-title"></b><span class="pm-artist"></span></p>' +
      '<div class="pm-ctrls">' +
      (tracks.length > 1 ? '<button type="button" class="pm-btn pm-prev" aria-label="Previous track">' + IC.prev + "</button>" : "") +
      '<button type="button" class="pm-btn pm-play" aria-label="Play">' + IC.play + "</button>" +
      (tracks.length > 1 ? '<button type="button" class="pm-btn pm-next" aria-label="Next track">' + IC.next + "</button>" : "") +
      "</div>" +
      '<div class="pm-seek"><span class="pm-t0" aria-hidden="true">0:00</span><input type="range" min="0" max="0" step="1" value="0" aria-label="Song position"><span class="pm-t1" aria-hidden="true">0:00</span></div>' +
      (tracks.length > 1 ? '<details class="pm-list"><summary>All tracks (' + tracks.length + ")</summary><ol>" + tracks.map(function (t, n) {
        return '<li><button type="button" data-n="' + n + '"><span>' + esc(t.title) + (t.artist ? '<span class="pm-vh">, by </span><span aria-hidden="true"> · </span>' + esc(t.artist) : "") + "</span>" +
          (t.seconds ? "<small>" + clock(t.seconds) + "</small>" : "") + "</button></li>";
      }).join("") + "</ol></details>" : "") +
      '<p class="pm-vh" aria-live="polite"></p></div>';
    var q = function (s) { return box.querySelector(s); };
    var playBtn = q(".pm-play"), seek = q(".pm-seek input"), live = q("[aria-live]");

    function paint() {
      var t = tracks[i];
      q(".pm-title").textContent = t.title;
      q(".pm-artist").textContent = t.artist || "";
      [].forEach.call(box.querySelectorAll(".pm-list button"), function (b) { b.setAttribute("aria-current", +b.getAttribute("data-n") === i ? "true" : "false"); });
      var on = !audio.paused;
      playBtn.innerHTML = on ? IC.pause : IC.play;
      playBtn.setAttribute("aria-label", (on ? "Pause " : "Play ") + t.title);
      if (navigator.mediaSession && window.MediaMetadata) {
        try {
          navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: t.artist || "", album: "Prologic Strategies",
            artwork: [{ src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }] });
          navigator.mediaSession.playbackState = on ? "playing" : "paused";
        } catch (e) {}
      }
    }
    function times() {
      var d = isFinite(audio.duration) ? audio.duration : (tracks[i].seconds || 0), c = audio.currentTime || pendingSeek || 0;
      seek.max = Math.floor(d) || 0;
      if (!dragging) seek.value = Math.floor(c);
      seek.setAttribute("aria-valuetext", clock(c) + " of " + clock(d));
      q(".pm-t0").textContent = clock(c); q(".pm-t1").textContent = clock(d);
    }
    function keep(playing) {
      var now = Date.now(); if (playing === undefined && now - saveT < 2000) return; saveT = now;
      put(sessionStorage, KEEP, { id: tracks[i].id, t: audio.currentTime || pendingSeek || 0, playing: playing === undefined ? !audio.paused : playing });
    }
    function pick(n, autoplay) {
      i = (n + tracks.length) % tracks.length; pendingSeek = 0;
      audio.src = fileUrl(C, tracks[i].path);
      paint(); times();
      if (autoplay) go();
    }
    function go() {
      if (!audio.src) audio.src = fileUrl(C, tracks[i].path);
      var p = audio.play();
      if (p && p.catch) p.catch(function () { paint(); });
    }
    audio.addEventListener("loadedmetadata", function () { if (pendingSeek) { try { audio.currentTime = pendingSeek; } catch (e) {} pendingSeek = 0; } times(); });
    audio.addEventListener("timeupdate", function () { times(); keep(); });
    audio.addEventListener("play", function () { paint(); keep(true); });
    audio.addEventListener("pause", function () { paint(); keep(false); });
    audio.addEventListener("ended", function () {
      if (tracks.length > 1) { pick(i + 1, true); live.textContent = "Next up: " + tracks[i].title; } else { audio.currentTime = 0; paint(); }
    });
    audio.addEventListener("error", function () {
      live.textContent = tracks[i].title + " didn't load.";
      if (tracks.length > 1 && !audio.paused) pick(i + 1, true);
    });
    playBtn.addEventListener("click", function () { if (audio.paused) go(); else audio.pause(); });
    if (q(".pm-prev")) q(".pm-prev").addEventListener("click", function () { var was = !audio.paused; if (audio.currentTime > 4) { audio.currentTime = 0; return; } pick(i - 1, was); live.textContent = tracks[i].title; });
    if (q(".pm-next")) q(".pm-next").addEventListener("click", function () { pick(i + 1, !audio.paused); live.textContent = tracks[i].title; });
    box.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest(".pm-list button"); if (!b) return;
      pick(+b.getAttribute("data-n"), true);
    });
    seek.addEventListener("input", function () { dragging = true; q(".pm-t0").textContent = clock(seek.value); });
    seek.addEventListener("change", function () {
      dragging = false; var v = +seek.value;
      if (audio.readyState > 0) audio.currentTime = v; else pendingSeek = v;
      times(); keep();
    });
    if (navigator.mediaSession) {
      var h = { play: go, pause: function () { audio.pause(); }, previoustrack: function () { pick(i - 1, true); }, nexttrack: function () { pick(i + 1, true); },
        seekto: function (d) { if (d && d.seekTime != null) audio.currentTime = d.seekTime; } };
      for (var k in h) { try { navigator.mediaSession.setActionHandler(k, tracks.length > 1 || (k !== "previoustrack" && k !== "nexttrack") ? h[k] : null); } catch (e) {} }
    }
    window.addEventListener("pagehide", function () { keep(!audio.paused); });

    /* Pick the song back up from the last page, if it's still on the list. */
    var was = J(sessionStorage, KEEP), at = 0;
    if (was) for (var n = 0; n < tracks.length; n++) if (tracks[n].id === was.id) { i = n; at = +was.t || 0; break; }
    audio.src = fileUrl(C, tracks[i].path);
    pendingSeek = at;
    paint(); times();
    if (was && was.playing && at) {
      audio.preload = "auto";
      var p = audio.play();
      if (p && p.catch) p.catch(function () { live.textContent = "Press Play to pick up " + tracks[i].title + " at " + clock(at) + "."; paint(); });
    }
  }

  /* ---------- motion loops ---------- */
  var seen = typeof IntersectionObserver === "function" ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { var f = e.target._pm; if (f) f.visible(e.isIntersecting); });
  }, { rootMargin: "200px 0px" }) : null;

  function loopSpot(fig, C, list) {
    var j = 0, plays = 0, gifT = 0, want = !(reduce || saveData), inView = !seen, started = false, gif = false;
    var media, cap, btn, txt;
    function isGif(l) { return /\.gif$/i.test(l.path); }
    function build() {
      var l = list[j]; gif = isGif(l);
      if (media) media.remove();
      if (gif) {
        media = document.createElement("img"); media.className = "pm-mv"; media.alt = ""; media.decoding = "async"; media.loading = "lazy";
        /* GIFs don't say when a pass ends, so a spot with several moves turns to the next every 12 seconds */
        clearTimeout(gifT);
        if (list.length > 1) gifT = setTimeout(function tick() { if (want && inView) { j = (j + 1) % list.length; build(); show(); } else gifT = setTimeout(tick, 12000); }, 12000);
      } else {
        media = document.createElement("video");
        media.muted = true; media.defaultMuted = true; media.setAttribute("muted", ""); media.playsInline = true; media.setAttribute("playsinline", "");
        media.preload = "none"; media.setAttribute("disablepictureinpicture", ""); media.setAttribute("aria-hidden", "true");
        media.loop = list.length === 1;
        if (l.poster_path) media.poster = fileUrl(C, l.poster_path);
        media.addEventListener("ended", function () {
          if (++plays >= 3) { plays = 0; j = (j + 1) % list.length; build(); show(); } else { media.currentTime = 0; media.play().catch(function () {}); }
        });
      }
      fig.insertBefore(media, cap);
      txt.textContent = l.label;
      started = false;
      paintBtn();
    }
    function show() {
      if (!inView) { if (!gif) media.pause(); return; }
      var l = list[j];
      if (gif) {
        /* a GIF can't pause, so "paused" swaps it for its still picture */
        var src = want ? l.path : l.poster_path;
        if (src) { media.hidden = false; if (media.getAttribute("data-src") !== src) { media.src = fileUrl(C, src); media.setAttribute("data-src", src); } }
        else media.hidden = true;
        return;
      }
      if (!want) { media.pause(); return; }
      if (!started) { media.src = fileUrl(C, l.path); started = true; }
      var p = media.play(); if (p && p.catch) p.catch(function () { want = false; paintBtn(); });
    }
    function paintBtn() {
      btn.textContent = want ? "Pause the move" : "Play the move";
    }
    fig.classList.add("pm-loop");
    fig.innerHTML = "";
    cap = document.createElement("figcaption");
    txt = document.createElement("span");
    btn = document.createElement("button"); btn.type = "button";
    cap.appendChild(txt); cap.appendChild(btn); fig.appendChild(cap);
    btn.addEventListener("click", function () { want = !want; paintBtn(); show(); });
    fig._pm = { visible: function (v) { inView = v; show(); } };
    build();
    if (seen) seen.observe(fig); else show();
  }

  /* ---------- start ---------- */
  function boot() {
    var boxes = document.querySelectorAll("[data-music]"), spots = document.querySelectorAll("[data-loop]");
    if (!boxes.length && !spots.length) return;
    load().then(function (D) {
      css();
      var any = {};
      if (D.tracks && D.tracks.length) [].forEach.call(boxes, function (b, n) { if (n === 0) { player(b, D.C, D.tracks); any.music = 1; } });
      [].forEach.call(spots, function (f) {
        var name = f.getAttribute("data-loop"), list = (D.loops || []).filter(function (l) { return l.spot === name; });
        if (list.length) { loopSpot(f, D.C, list); f.hidden = false; f.setAttribute("data-filled", ""); }
        else f.hidden = true;
      });
      [].forEach.call(document.querySelectorAll("[data-media-section]"), function (s) {
        var hasMusic = s.querySelector("[data-music] .pm-player"), hasLoop = s.querySelector("[data-loop][data-filled]");
        if (hasMusic || hasLoop) {
          s.hidden = false;
          var row = s.querySelector(".pm-row"); if (row && !(hasMusic && hasLoop)) row.classList.add("pm-solo");
          [].forEach.call(s.querySelectorAll("[data-music]"), function (b) { b.hidden = !b.querySelector(".pm-player"); });
        }
      });
    }, function () {});
  }

  window.PrologicMedia = { SPOTS: SPOTS, BUCKET: BUCKET, fileUrl: function (path) { var C = window.PrologicAuthConfig || {}; return C.url ? fileUrl(C, path) : ""; },
    clearCache: clearCache, clock: clock };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
