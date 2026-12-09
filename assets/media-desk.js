/* =====================================================================
   MASTER DESK (/master/): Flofokuz's uploads for the site's music
   player and move loops.
   ---------------------------------------------------------------------
   • Sign in with the site's sign-in (or an emailed link). Only accounts on
     win_admins (the W.I.N. desk's list) see anything; the row and file
     rules in _tools/media-setup.sql enforce the same thing.
   • Music: upload a song, rename it, reorder, hide it or delete it.
   • Make a loop: any clip in, a small silent loop and a still picture out,
     made in this browser (canvas + MediaRecorder), so a big export never
     has to be shrunk by hand. A clip that's already small (6 MB or less,
     15 seconds or less) or a GIF can go up as it is.
   • Loops on the site: rename, move to another spot, reorder, hide, delete.
   Needs /assets/auth.js (PrologicAuth) and /assets/media.js (PrologicMedia).
   ===================================================================== */
(function () {
  "use strict";
  var A = window.PrologicAuth, M = window.PrologicMedia;
  if (!document.getElementById("desk") || !M) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var BUCKET = M.BUCKET, db = null, admin = false, checkedFor = "";
  var tracks = [], loops = [];
  var MB = 1024 * 1024, TRACK_MAX = 20 * MB, LOOP_MAX = 6 * MB, LOOP_HARD = 8 * MB;
  var AUDIO = { mp3: "audio/mpeg", m4a: "audio/mp4", aac: "audio/aac", ogg: "audio/ogg", oga: "audio/ogg", wav: "audio/wav", webm: "audio/webm" };
  var VIDEO = { mp4: "video/mp4", m4v: "video/mp4", webm: "video/webm", mov: "video/quicktime", gif: "image/gif" };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function say(t, ok) { var m = $("#deskMsg"); m.textContent = t; m.className = "msg " + (ok === false ? "bad" : "ok"); }
  function kb(n) { return n >= MB ? (n / MB).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; }
  function clock(s) { return M.clock(s); }
  function extOf(name) { var m = /\.([a-z0-9]+)$/i.exec(name || ""); return m ? m[1].toLowerCase() : ""; }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = new Uint8Array(16); crypto.getRandomValues(b); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join("");
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
  }
  function check(r) { if (r && r.error) throw r.error; return r ? r.data : null; }
  function timeout(p, ms) { return Promise.race([p, new Promise(function (_, no) { setTimeout(function () { no(new Error("timeout")); }, ms); })]); }
  function store() { return db.storage.from(BUCKET); }
  function upload(path, blob, type) { return store().upload(path, blob, { contentType: type, upsert: false, cacheControl: "31536000" }).then(check); }
  function busy(b, on) { if (b) { b.disabled = on; b.setAttribute("aria-busy", on ? "true" : "false"); } }
  function niceTitle(name) { return String(name || "").replace(/\.[a-z0-9]+$/i, "").replace(/[_]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120); }
  function spotName(k) { for (var i = 0; i < M.SPOTS.length; i++) if (M.SPOTS[i][0] === k) return M.SPOTS[i][1]; return k; }
  function spotOpts(sel) {
    var list = M.SPOTS.slice(); if (sel && !list.some(function (s) { return s[0] === sel; })) list.push([sel, sel + " (not on any page)"]);
    return list.map(function (s) { return "<option value=\"" + esc(s[0]) + "\"" + (s[0] === sel ? " selected" : "") + ">" + esc(s[1]) + "</option>"; }).join("");
  }
  /* Two presses to delete, so one slip doesn't lose a file. */
  var armed = null, armT = 0;
  function confirmTwice(b, label) {
    if (armed === b) { clearTimeout(armT); armed = null; return true; }
    if (armed) armed.textContent = armed.getAttribute("data-label");
    armed = b; b.setAttribute("data-label", b.textContent); b.textContent = "Press again to delete";
    say("Press Delete again to remove " + label + " for good.");
    armT = setTimeout(function () { if (armed === b) { b.textContent = b.getAttribute("data-label"); armed = null; } }, 5000);
    return false;
  }

  /* ---------- sign-in and the admin check ---------- */
  function gate(u) {
    var na = $("#notAdmin");
    if (!u) { admin = false; checkedFor = ""; $("#desk").hidden = true; $("#emailIn").hidden = false; na.hidden = true; return; }
    $("#emailIn").hidden = true;
    if (checkedFor === u.id) return;
    checkedFor = u.id; db = A.client();
    say("Checking your access…");
    timeout(db.rpc("win_is_admin"), 15000).then(function (r) {
      admin = check(r) === true;
      if (!admin) {
        $("#desk").hidden = true; na.hidden = false;
        na.innerHTML = "<p>This account isn't on the admin list yet. If it's Flofokuz's account, run this once in the Supabase SQL Editor for the W.I.N. Database project, then press Refresh the desk:</p>" +
          "<pre>insert into public.win_admins (user_id, note) values ('" + esc(u.id) + "', 'Flofokuz');</pre>" +
          "<p><button class=\"wbtn\" type=\"button\" id=\"recheck\">Refresh the desk</button></p>";
        say("This account can't open the desk yet.", false);
        return;
      }
      na.hidden = true; $("#desk").hidden = false; say("You're on the master desk.");
      loadAll();
    }, function () { checkedFor = ""; say("The desk couldn't reach the database. Check that _tools/media-setup.sql has been run, then refresh the page.", false); });
  }
  $("#notAdmin").addEventListener("click", function (e) { if (e.target.id === "recheck") { checkedFor = ""; gate(A.user()); } });
  $("#emailIn").addEventListener("submit", function (e) {
    e.preventDefault();
    var em = e.target.elements.namedItem("email");
    if (!em.value.trim() || !em.checkValidity()) { em.setAttribute("aria-invalid", "true"); em.focus(); say("Add a full email address.", false); return; }
    em.removeAttribute("aria-invalid");
    var c = A && A.client();
    if (!c) { say("Sign-in is still loading. Try again in a moment.", false); return; }
    say("Sending a sign-in link…");
    c.auth.signInWithOtp({ email: em.value.trim(), options: { emailRedirectTo: location.origin + "/master/" } }).then(function (r) {
      if (r && r.error) { say("That link didn't send. Email sign-in may be switched off in Supabase; try a button above.", false); return; }
      say("Check that inbox for a sign-in link. It opens this page.");
    }, function () { say("That link didn't send. Try again, or use a button above.", false); });
  });

  /* ---------- loading ---------- */
  function loadAll() {
    say("Loading the desk…");
    return Promise.all([
      db.from("site_tracks").select("*").order("sort", { ascending: true }).order("created_at", { ascending: false }).then(check),
      db.from("site_loops").select("*").order("sort", { ascending: true }).order("created_at", { ascending: false }).then(check)
    ]).then(function (r) {
      tracks = r[0] || []; loops = r[1] || [];
      renderTracks(); renderLoops();
      var on = function (L) { return L.filter(function (x) { return x.live; }).length; };
      say("Desk loaded: " + on(tracks) + " of " + tracks.length + " song" + (tracks.length === 1 ? "" : "s") + " and " + on(loops) + " of " + loops.length + " loop" + (loops.length === 1 ? "" : "s") + " on the site.");
    }, function () { say("The music and loop lists didn't load. If this is the first time, run _tools/media-setup.sql in Supabase, then press Refresh the desk.", false); });
  }
  function changed() { M.clearCache(); }

  /* ---------- order, hide, delete: shared by songs and loops ---------- */
  function table(kind) { return kind === "track" ? "site_tracks" : "site_loops"; }
  function rows(kind) { return kind === "track" ? tracks : loops; }
  function render(kind) { if (kind === "track") renderTracks(); else renderLoops(); }
  function move(kind, id, dir, b) {
    var L = rows(kind), i = -1;
    for (var n = 0; n < L.length; n++) if (L[n].id === id) i = n;
    var j = i + dir; if (i < 0 || j < 0 || j >= L.length) return;
    var x = L[i]; L[i] = L[j]; L[j] = x;
    var ups = [];
    L.forEach(function (r, n) { if (r.sort !== n) { r.sort = n; ups.push(db.from(table(kind)).update({ sort: n, updated_at: new Date().toISOString() }).eq("id", r.id).then(check)); } });
    busy(b, true);
    Promise.all(ups).then(function () {
      changed(); render(kind);
      var again = $("[data-id=\"" + id + "\"] [data-act=\"" + (dir < 0 ? "up" : "down") + "\"]"); if (again && !again.disabled) again.focus(); else { again = $("[data-id=\"" + id + "\"] input"); if (again) again.focus(); }
      say("Moved to number " + (j + 1) + ".");
    }, function () { busy(b, false); say("The new order didn't save. Press Refresh the desk and try again.", false); });
  }
  function toggle(kind, id, b) {
    var r = rows(kind).filter(function (x) { return x.id === id; })[0]; if (!r) return;
    busy(b, true);
    db.from(table(kind)).update({ live: !r.live, updated_at: new Date().toISOString() }).eq("id", id).then(check).then(function () {
      r.live = !r.live; changed(); render(kind);
      var again = $("[data-id=\"" + id + "\"] [data-act=\"live\"]"); if (again) again.focus();
      say((r.title || r.label) + (r.live ? " is on the site again." : " is hidden. Visitors won't see or hear it."));
    }, function () { busy(b, false); say("That didn't save. Try again.", false); });
  }
  function remove(kind, id, b) {
    var r = rows(kind).filter(function (x) { return x.id === id; })[0]; if (!r) return;
    var name = r.title || r.label;
    if (!confirmTwice(b, name)) return;
    busy(b, true); say("Deleting " + name + "…");
    db.from(table(kind)).delete().eq("id", id).then(check).then(function () {
      var files = [r.path, r.poster_path].filter(Boolean);
      return store().remove(files).catch(function () {});
    }).then(function () {
      var L = rows(kind); L.splice(L.indexOf(r), 1); changed(); render(kind);
      say(name + " is deleted.");
    }, function () { busy(b, false); say(name + " didn't delete. Try again.", false); });
  }
  function save(kind, id, box, b) {
    var patch = { updated_at: new Date().toISOString() };
    if (kind === "track") {
      patch.title = String($("[name=title]", box).value || "").trim().slice(0, 120);
      patch.artist = String($("[name=artist]", box).value || "").trim().slice(0, 120) || null;
      if (!patch.title) { say("A song needs a title.", false); $("[name=title]", box).focus(); return; }
    } else {
      patch.label = String($("[name=label]", box).value || "").trim().slice(0, 120);
      patch.spot = $("[name=spot]", box).value;
      if (!patch.label) { say("Say what the move is, so it can show under the loop.", false); $("[name=label]", box).focus(); return; }
    }
    busy(b, true);
    db.from(table(kind)).update(patch).eq("id", id).then(check).then(function () {
      rows(kind).forEach(function (r) { if (r.id === id) for (var k in patch) r[k] = patch[k]; });
      changed(); busy(b, false); say("Saved.");
    }, function () { busy(b, false); say("That didn't save. Try again.", false); });
  }
  function acts(kind, r, n, total) {
    return "<div class=\"md-acts\">" +
      "<button class=\"wbtn\" type=\"button\" data-act=\"save\">Save</button>" +
      "<button class=\"wbtn\" type=\"button\" data-act=\"up\"" + (n === 0 ? " disabled" : "") + ">Move up</button>" +
      "<button class=\"wbtn\" type=\"button\" data-act=\"down\"" + (n === total - 1 ? " disabled" : "") + ">Move down</button>" +
      "<button class=\"wbtn\" type=\"button\" data-act=\"live\">" + (r.live ? "Hide from the site" : "Put back on the site") + "</button>" +
      "<button class=\"wbtn\" type=\"button\" data-act=\"del\">Delete</button></div>";
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-act]"); if (!b || !admin) return;
    var box = b.closest("[data-id]"); if (!box) return;
    var kind = box.getAttribute("data-kind"), id = box.getAttribute("data-id"), act = b.getAttribute("data-act");
    if (act === "up") move(kind, id, -1, b);
    else if (act === "down") move(kind, id, 1, b);
    else if (act === "live") toggle(kind, id, b);
    else if (act === "del") remove(kind, id, b);
    else if (act === "save") save(kind, id, box, b);
  });

  /* ---------- music ---------- */
  function renderTracks() {
    var L = tracks;
    $("#trackList").innerHTML = L.length ? "<ol class=\"md-list\" aria-label=\"Songs, in the order the player plays them\">" + L.map(function (r, n) {
      return "<li class=\"md-item" + (r.live ? "" : " off") + "\" data-kind=\"track\" data-id=\"" + esc(r.id) + "\"><span class=\"md-num\" aria-hidden=\"true\">" + (n + 1) + "</span><div class=\"md-fields\">" +
        "<span class=\"md-state\">" + (r.live ? "On the site" : "Hidden") + (r.seconds ? " · " + clock(r.seconds) : "") + (r.size_bytes ? " · " + kb(r.size_bytes) : "") + "</span>" +
        "<div class=\"md-two\"><label class=\"f\">Title<input type=\"text\" name=\"title\" maxlength=\"120\" value=\"" + esc(r.title) + "\"></label>" +
        "<label class=\"f\">Artist<input type=\"text\" name=\"artist\" maxlength=\"120\" value=\"" + esc(r.artist || "") + "\"></label></div>" +
        "<audio controls preload=\"none\" src=\"" + esc(M.fileUrl(r.path)) + "\" aria-label=\"Listen to " + esc(r.title) + "\"></audio>" +
        acts("track", r, n, L.length) + "</div></li>";
    }).join("") + "</ol>" : "<p class=\"empty\">No songs yet. The player stays off the site until there's at least one.</p>";
  }
  var trackSecs = 0;
  $("#trackForm [name=file]").addEventListener("change", function (e) {
    var f = e.target.files && e.target.files[0], info = $("#trackInfo"), form = $("#trackForm");
    trackSecs = 0; info.textContent = "";
    if (!f) return;
    if (!form.elements.namedItem("title").value) form.elements.namedItem("title").value = niceTitle(f.name);
    var a = new Audio(), u = URL.createObjectURL(f);
    a.preload = "metadata";
    a.onloadedmetadata = function () { trackSecs = isFinite(a.duration) ? Math.round(a.duration * 10) / 10 : 0; info.textContent = clock(trackSecs) + " long, " + kb(f.size) + "."; URL.revokeObjectURL(u); };
    a.onerror = function () { info.textContent = kb(f.size) + ". This browser can't read the length, which is fine."; URL.revokeObjectURL(u); };
    a.src = u;
  });
  $("#trackForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var form = e.target, f = form.elements.namedItem("file").files[0], b = form.querySelector("[type=submit]");
    var title = String(form.elements.namedItem("title").value || "").trim().slice(0, 120);
    var artist = String(form.elements.namedItem("artist").value || "").trim().slice(0, 120);
    if (!f) { say("Pick a song file first.", false); form.elements.namedItem("file").focus(); return; }
    var ext = extOf(f.name);
    if (!AUDIO[ext]) { say("That file type won't play on the site. Use MP3, M4A, AAC, OGG or WAV.", false); return; }
    if (f.size > TRACK_MAX) { say("That song is " + kb(f.size) + ". The limit is 20 MB, so export it as an MP3 and try again.", false); return; }
    if (!title) { say("Give the song a title.", false); form.elements.namedItem("title").focus(); return; }
    var id = uuid(), path = "tracks/" + id + "." + ext;
    var top = tracks.length ? Math.min.apply(null, tracks.map(function (t) { return t.sort || 0; })) - 1 : 0;
    busy(b, true); say("Uploading " + title + " (" + kb(f.size) + "). A big file can take a minute.");
    upload(path, f, AUDIO[ext]).then(function () {
      return db.from("site_tracks").insert({ id: id, title: title, artist: artist || null, path: path, mime: AUDIO[ext], seconds: trackSecs || null, size_bytes: f.size, sort: top, live: true }).then(check)
        .catch(function (err) { store().remove([path]).catch(function () {}); throw err; });
    }).then(function () {
      busy(b, false); form.reset(); form.elements.namedItem("artist").value = "FloFokuz"; $("#trackInfo").textContent = ""; trackSecs = 0;
      changed(); say(title + " is up, first in the player.");
      return loadAll().then(function () { say(title + " is up, first in the player."); });
    }, function () { busy(b, false); say(title + " didn't upload. Check the connection and try again.", false); });
  });

  /* ---------- make a loop ---------- */
  var src = $("#srcVid"), srcFile = null, made = null, recording = false;
  function lenPick() { var r = $("input[name=len]:checked"); return r ? +r.value : 5; }
  function pick(n) { var r = $("input[name=" + n + "]:checked"); return r ? r.value : ""; }
  function resetMaker() {
    if (made) { [made.videoUrl, made.posterUrl].forEach(function (u) { if (u) URL.revokeObjectURL(u); }); }
    made = null; $("#loopForm").hidden = true; $("#loopForm").reset();
    $("#outVid").removeAttribute("src"); $("#outGif").hidden = true; $("#outVid").hidden = false;
    $("#makeInfo").textContent = ""; $("#outInfo").textContent = "";
  }
  function fmtT(s) { var m = Math.floor(s / 60), r = (s - m * 60).toFixed(1); return m + ":" + (r < 10 ? "0" : "") + r; }
  $("#spotPick").innerHTML = spotOpts("home");
  $("#loopFile").addEventListener("change", function (e) {
    resetMaker();
    var f = e.target.files && e.target.files[0]; srcFile = f || null;
    if (src.src) { URL.revokeObjectURL(src.src); src.removeAttribute("src"); }
    $("#makerBody").hidden = true;
    if (!f) return;
    var ext = extOf(f.name);
    if (!VIDEO[ext]) { say("That isn't a video this desk can read. Use MP4, MOV, WebM or GIF.", false); return; }
    if (ext === "gif") return useGif(f);
    src.src = URL.createObjectURL(f);
    say("Loading the clip…");
  });
  src.addEventListener("loadedmetadata", function () {
    var d = isFinite(src.duration) ? src.duration : 0;
    $("#startAt").max = Math.max(0, d - 0.5).toFixed(1); $("#startAt").value = 0; $("#startTxt").textContent = fmtT(0);
    $("#makerBody").hidden = false;
    var asIs = $("#asIs");
    var small = srcFile && srcFile.size <= LOOP_MAX && d <= 15 && /^(mp4|m4v|webm)$/.test(extOf(srcFile.name));
    if (small && !asIs) {
      asIs = document.createElement("button"); asIs.type = "button"; asIs.className = "wbtn"; asIs.id = "asIs";
      asIs.setAttribute("data-voice", "claude"); asIs.textContent = "Use the file as it is";
      $("#makeLoop").parentNode.appendChild(asIs);
      asIs.addEventListener("click", useAsIs);
    }
    if (asIs) asIs.hidden = !small;
    say("Clip loaded: " + clock(d) + " long, " + src.videoWidth + " × " + src.videoHeight + ". Pick where the move starts." + (small ? " It's already small, so it can also go up as it is." : ""));
  });
  src.addEventListener("error", function () { if (srcFile) say("This browser can't play that clip. Export it from Resolve as an H.264 MP4 and try again.", false); });
  $("#startAt").addEventListener("input", function (e) { var v = +e.target.value; $("#startTxt").textContent = fmtT(v); if (!recording) { src.pause(); src.currentTime = v; } });
  $("#useFrame").addEventListener("click", function () {
    var v = Math.min(+$("#startAt").max, src.currentTime || 0); $("#startAt").value = v.toFixed(1); $("#startTxt").textContent = fmtT(v);
    say("The loop starts at " + fmtT(v) + ".");
  });

  function cropBox() {
    var vw = src.videoWidth, vh = src.videoHeight, shape = pick("shape"), sw = vw, sh = vh;
    if (shape === "square") sw = sh = Math.min(vw, vh);
    else if (shape === "tall") { if (vw / vh > 9 / 16) { sh = vh; sw = Math.round(vh * 9 / 16); } else { sw = vw; sh = Math.round(vw * 16 / 9); } }
    var side = +pick("size") || 480, k = Math.min(1, side / Math.min(sw, sh));
    return { sx: Math.round((vw - sw) / 2), sy: Math.round((vh - sh) / 2), sw: sw, sh: sh,
      w: Math.max(2, Math.round(sw * k / 2) * 2), h: Math.max(2, Math.round(sh * k / 2) * 2), side: side };
  }
  function recType() {
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return "";
    var c = ["video/mp4;codecs=avc1.42E01E", "video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
    for (var i = 0; i < c.length; i++) if (MediaRecorder.isTypeSupported(c[i])) return c[i];
    return "";
  }
  function seekTo(t) {
    return new Promise(function (ok) {
      var done = false; function fin() { if (!done) { done = true; src.removeEventListener("seeked", fin); ok(); } }
      src.addEventListener("seeked", fin); src.currentTime = t; setTimeout(fin, 3000);
    });
  }
  function grabPoster(canvas) { return new Promise(function (ok) { canvas.toBlob(function (b) { ok(b); }, "image/jpeg", 0.82); }); }

  $("#makeLoop").addEventListener("click", function () {
    var b = this;
    if (recording || !src.videoWidth) return;
    var type = recType();
    if (!type) { say("This browser can't make loops. Use Chrome, Opera or Edge on a computer, or upload a short MP4 as it is.", false); return; }
    resetMaker();
    var start = +$("#startAt").value || 0, len = lenPick(), box = cropBox();
    var canvas = document.createElement("canvas"); canvas.width = box.w; canvas.height = box.h;
    var ctx = canvas.getContext("2d");
    var rate = box.side <= 360 ? 600000 : box.side <= 480 ? 1000000 : 1800000;
    var chunks = [], posterBlob = null, stopped = false, failed = false, rec, safety;
    function draw() { ctx.drawImage(src, box.sx, box.sy, box.sw, box.sh, 0, 0, box.w, box.h); }
    recording = true; busy(b, true); src.pause(); src.muted = true; src.loop = false;
    $("#makeInfo").textContent = "Getting the first frame…";
    seekTo(start).then(function () {
      draw();
      return grabPoster(canvas);
    }).then(function (pb) {
      posterBlob = pb;
      rec = new MediaRecorder(canvas.captureStream(30), { mimeType: type, videoBitsPerSecond: rate });
      rec.ondataavailable = function (ev) { if (ev.data && ev.data.size) chunks.push(ev.data); };
      rec.onstop = function () {
        recording = false; busy(b, false); clearTimeout(safety);
        if (failed) return;
        var base = type.split(";")[0], blob = new Blob(chunks, { type: base });
        var secs = Math.min(len, Math.max(0.1, (src.currentTime || start + len) - start));
        finish(blob, base, posterBlob, Math.round(secs * 10) / 10, box);
      };
      function stop() { if (stopped) return; stopped = true; src.pause(); try { rec.stop(); } catch (e) { recording = false; busy(b, false); } }
      function frame() {
        if (stopped) return;
        draw();
        var t = src.currentTime - start;
        $("#makeInfo").textContent = "Recording " + Math.min(len, Math.max(0, t)).toFixed(1) + " of " + len + " seconds. Keep this tab in front.";
        if (t >= len || src.ended) return stop();
        if (src.requestVideoFrameCallback) src.requestVideoFrameCallback(frame); else requestAnimationFrame(frame);
      }
      safety = setTimeout(stop, (len + 4) * 1000);
      src.addEventListener("ended", stop, { once: true });
      rec.start(250);
      var p = src.play();
      return (p && p.then ? p : Promise.resolve()).then(function () { frame(); });
    }).catch(function () {
      failed = true; stopped = true; clearTimeout(safety); src.pause();
      if (rec && rec.state !== "inactive") { try { rec.stop(); } catch (e) {} }
      recording = false; busy(b, false); $("#makeInfo").textContent = "";
      say("The loop didn't record. Try again, or try Small size.", false);
    });
  });

  function finish(blob, type, posterBlob, secs, box) {
    var ext = /mp4/.test(type) ? "mp4" : "webm";
    made = { blob: blob, type: type, ext: ext, poster: posterBlob, seconds: secs, gif: false,
      videoUrl: URL.createObjectURL(blob), posterUrl: posterBlob ? URL.createObjectURL(posterBlob) : "" };
    showMade((box ? box.w + " × " + box.h + ", " : ""));
  }
  function showMade(dims) {
    var v = $("#outVid"), g = $("#outGif");
    if (made.gif) { v.hidden = true; v.removeAttribute("src"); g.hidden = false; g.src = made.videoUrl; }
    else { g.hidden = true; v.hidden = false; v.src = made.videoUrl; v.play().catch(function () {}); }
    $("#outPoster").src = made.posterUrl || ""; $("#outPoster").hidden = !made.posterUrl;
    var warn = "";
    if (made.blob.size > LOOP_HARD) warn = " That's too big for the site (the limit is 8 MB). Pick Small, Medium or a shorter length and make it again.";
    else if (made.blob.size > LOOP_MAX) warn = " That's heavy for phones. Small or a shorter length would load faster.";
    if (made.ext === "webm") warn += " This browser made a WebM file. Older iPhones show the still picture instead of the loop; Chrome 126 or newer makes MP4.";
    if (made.gif) warn += " GIFs are much bigger than MP4 loops for the same move. An MP4 through Make the loop is lighter.";
    $("#outInfo").textContent = "Loop: " + made.seconds + " seconds, " + dims + kb(made.blob.size) + ", " + made.ext.toUpperCase() + "." + warn;
    $("#loopForm").hidden = false;
    var lab = $("#loopForm [name=label]"); if (!lab.value && srcFile) lab.value = niceTitle(srcFile.name);
    say("The loop is ready. Name the move and pick where it plays.");
    lab.focus();
  }
  function stillFrom(el, w, h) {
    var c = document.createElement("canvas"); c.width = w; c.height = h;
    c.getContext("2d").drawImage(el, 0, 0, w, h);
    return grabPoster(c);
  }
  function useAsIs() {
    if (!srcFile) return;
    resetMaker();
    var ext = extOf(srcFile.name) === "webm" ? "webm" : "mp4";
    var w = src.videoWidth, h = src.videoHeight, k = Math.min(1, 720 / Math.max(w, h));
    stillFrom(src, Math.round(w * k), Math.round(h * k)).then(function (pb) {
      made = { blob: srcFile, type: VIDEO[ext], ext: ext, poster: pb, seconds: Math.round((src.duration || 0) * 10) / 10, gif: false,
        videoUrl: URL.createObjectURL(srcFile), posterUrl: pb ? URL.createObjectURL(pb) : "" };
      showMade(w + " × " + h + ", ");
    });
  }
  function useGif(f) {
    var img = new Image(), u = URL.createObjectURL(f);
    img.onload = function () {
      var k = Math.min(1, 720 / Math.max(img.naturalWidth, img.naturalHeight));
      stillFrom(img, Math.round(img.naturalWidth * k), Math.round(img.naturalHeight * k)).then(function (pb) {
        made = { blob: f, type: "image/gif", ext: "gif", poster: pb, seconds: 0, gif: true, videoUrl: u, posterUrl: pb ? URL.createObjectURL(pb) : "" };
        showMade(img.naturalWidth + " × " + img.naturalHeight + ", ");
      });
    };
    img.onerror = function () { say("That GIF didn't open.", false); };
    img.src = u;
  }
  $("#redo").addEventListener("click", function () { resetMaker(); $("#loopFile").focus(); say("Cleared. Pick a clip or change the settings and make it again."); });

  $("#loopForm").addEventListener("submit", function (e) {
    e.preventDefault();
    if (!made) return;
    var form = e.target, b = form.querySelector("[type=submit]");
    var label = String(form.elements.namedItem("label").value || "").trim().slice(0, 120), spot = form.elements.namedItem("spot").value;
    if (!label) { say("Say what the move is, so it can show under the loop.", false); form.elements.namedItem("label").focus(); return; }
    if (made.blob.size > LOOP_HARD) { say("That loop is " + kb(made.blob.size) + ". The limit is 8 MB, so make it Small or shorter first.", false); return; }
    var id = uuid(), path = "loops/" + id + "." + made.ext, ppath = made.poster ? "posters/" + id + ".jpg" : null;
    var top = loops.length ? Math.min.apply(null, loops.map(function (t) { return t.sort || 0; })) - 1 : 0;
    var up = [];
    busy(b, true); say("Uploading the loop (" + kb(made.blob.size) + ")…");
    upload(path, made.blob, made.type).then(function () {
      up.push(path);
      if (ppath) return upload(ppath, made.poster, "image/jpeg").then(function () { up.push(ppath); });
    }).then(function () {
      return db.from("site_loops").insert({ id: id, label: label, spot: spot, path: path, poster_path: ppath, mime: made.type,
        seconds: made.seconds || null, size_bytes: made.blob.size, sort: top, live: true }).then(check);
    }).then(function () {
      busy(b, false); changed(); resetMaker(); $("#loopFile").value = ""; $("#makerBody").hidden = true;
      if (src.src) { URL.revokeObjectURL(src.src); src.removeAttribute("src"); }
      return loadAll().then(function () { say(label + " is on the " + spotName(spot) + "."); });
    }, function () {
      if (up.length) store().remove(up).catch(function () {});
      busy(b, false); say("The loop didn't upload. Check the connection and try again.", false);
    });
  });

  /* ---------- loops on the site ---------- */
  function renderLoops() {
    var L = loops;
    $("#loopList").innerHTML = L.length ? "<ol class=\"md-list\" aria-label=\"Loops, in the order each spot plays them\">" + L.map(function (r, n) {
      var media = /\.gif$/i.test(r.path) ? "<img class=\"md-thumb\" src=\"" + esc(M.fileUrl(r.poster_path || r.path)) + "\" alt=\"\" loading=\"lazy\">" :
        "<video class=\"md-thumb\" controls muted playsinline loop preload=\"none\"" + (r.poster_path ? " poster=\"" + esc(M.fileUrl(r.poster_path)) + "\"" : "") + " src=\"" + esc(M.fileUrl(r.path)) + "\" aria-label=\"Preview: " + esc(r.label) + "\"></video>";
      return "<li class=\"md-item" + (r.live ? "" : " off") + "\" data-kind=\"loop\" data-id=\"" + esc(r.id) + "\"><span class=\"md-num\" aria-hidden=\"true\">" + (n + 1) + "</span><div class=\"md-fields\">" +
        "<span class=\"md-state\">" + (r.live ? "On the site" : "Hidden") + " · " + esc(spotName(r.spot)) + (r.seconds ? " · " + r.seconds + " s" : "") + (r.size_bytes ? " · " + kb(r.size_bytes) : "") + "</span>" + media +
        "<div class=\"md-two\"><label class=\"f\">What's the move?<input type=\"text\" name=\"label\" maxlength=\"120\" value=\"" + esc(r.label) + "\"></label>" +
        "<label class=\"f\">Where it plays<select name=\"spot\">" + spotOpts(r.spot) + "</select></label></div>" +
        acts("loop", r, n, L.length) + "</div></li>";
    }).join("") + "</ol>" : "<p class=\"empty\">No loops yet. Each spot on the site stays hidden until it has one.</p>";
  }

  $("#reload").addEventListener("click", function () { if (admin) loadAll(); });

  /* ---------- start ---------- */
  if (!A || !A.configured) { say("Sign-in isn't switched on for this site yet. See _tools/README.md.", false); $("#emailIn").hidden = true; return; }
  A.onChange(gate);
  if (A.user()) gate(A.user());
})();
