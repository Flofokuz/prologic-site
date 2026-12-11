/* =====================================================================
   W.I.N. CORE: the shared pieces of the W.I.N. Workforce Board.
   ---------------------------------------------------------------------
   Used by /gameplan/win/ (the board, the order form, the skills form), /gameplan/win/desk/
   (Flofokuz's desk) and the Ground Level form ("Also list me on the
   W.I.N. board").
   • Storage is the "W.I.N. Database" Supabase project, set in
     /assets/auth-config.js. Tables, row rules and the private resume
     bucket: _tools/win-setup.sql.
   • Visitors use a signed-out client: they can add a sign-up or an order,
     upload a resume into the private bucket, and read approved cards only.
   • The nine categories line up with the federal occupation groups (SOC),
     so they can feed the hat and occupation fit app later.
   Words written by Claude are marked data-voice="claude" where they show.
   ===================================================================== */
(function () {
  "use strict";
  if (window.WIN) return;

  var LIB = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js";
  var BUCKET = "win-resumes";

  /* id, name, SOC groups, examples, pin color (a site palette variable) */
  var CATS = [
    { id: "CARE", name: "Home health & care", soc: "31, 39", ex: "HHA, companion and personal care", pin: "var(--p-flame)" },
    { id: "TECH", name: "Tech & digital", soc: "15", ex: "TechUp, device setup, help desk", pin: "var(--p-sky)" },
    { id: "MEDIA", name: "Media & creative", soc: "27", ex: "Video, editing, music, design", pin: "var(--p-coral)" },
    { id: "SALES", name: "Sales & outreach", soc: "41", ex: "Door to door, retail, promo", pin: "var(--p-orange)" },
    { id: "OFFICE", name: "Office & admin", soc: "43", ex: "Front desk, data entry, scheduling", pin: "var(--p-teal)" },
    { id: "TRADES", name: "Trades & repair", soc: "47, 49", ex: "Handyman, installs, upkeep", pin: "var(--p-slate)" },
    { id: "EVENTS", name: "Events, food & hospitality", soc: "35", ex: "Setup, catering, front of house", pin: "var(--p-blush)" },
    { id: "YOUTH", name: "Youth, coaching & community", soc: "21, 25", ex: "Mentoring, coaching, tutoring", pin: "var(--p-green)" },
    { id: "MOVE", name: "Driving & delivery", soc: "53", ex: "Delivery, moving, loading", pin: "var(--p-gold)" }
  ];
  var OTHER = { id: "OTHER", name: "Something else", soc: "", ex: "", pin: "var(--p-grey)" };
  var AV = { wkd: "Weekdays", eve: "Evenings", wke: "Weekends" };
  var LEVELS = ["New to it", "Some experience", "Seasoned"];
  var ORDER_STATUS = ["New", "Matching", "Meet set", "Filled", "Closed"];

  function cat(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i]; return OTHER; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function list(s) { return String(s || "").split(/[,\n;]+/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function uniq(a) { var seen = {}, out = []; a.forEach(function (x) { var k = String(x).toLowerCase(); if (!seen[k]) { seen[k] = 1; out.push(x); } }); return out; }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var b = new Uint8Array(16); crypto.getRandomValues(b); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function (x) { return (x + 256).toString(16).slice(1); }).join("");
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
  }
  function ref(prefix, id) { return prefix + "-" + String(id || "").replace(/-/g, "").slice(0, 6).toUpperCase(); }

  /* ---------- icons (one line drawing per category) ---------- */
  var ICONS = {
    CARE: '<path d="M12 20.5s-7.5-4.6-9.6-9.3A5 5 0 0 1 12 6.4a5 5 0 0 1 9.6 4.8C19.5 15.9 12 20.5 12 20.5z"/><path d="M12 9.8v5.4M9.3 12.5h5.4"/>',
    TECH: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19.5h20M10 8.5l-2 2.5 2 2.5M14 8.5l2 2.5-2 2.5"/>',
    MEDIA: '<rect x="2.5" y="7" width="13" height="10" rx="2"/><path d="M15.5 11l6-3.2v8.4l-6-3.2z"/>',
    SALES: '<path d="M3 10v4h3l8 4.5v-13L6 10H3z"/><path d="M17.5 9a4 4 0 0 1 0 6M20 6.5a7.5 7.5 0 0 1 0 11"/>',
    OFFICE: '<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2.5" width="6" height="3.5" rx="1"/><path d="M8.5 11h7M8.5 15h5"/>',
    TRADES: '<path d="M14.6 6.4a4.2 4.2 0 0 0-5.5 5.4L3.5 17.5l3 3 5.7-5.6a4.2 4.2 0 0 0 5.4-5.5l-2.6 2.6-2.6-.5-.5-2.6z"/>',
    EVENTS: '<path d="M3 18.5h18M5 18.5a7 7 0 0 1 14 0M12 9.5V7.5M10 7.5h4"/>',
    YOUTH: '<path d="M12 3.2l2.6 5.5 6 .7-4.4 4.1 1.1 6L12 16.6l-5.3 2.9 1.1-6-4.4-4.1 6-.7z"/>',
    MOVE: '<path d="M2 6.5h11.5v9.5H2zM13.5 10h4l3.5 3.5V16h-7.5"/><circle cx="6" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/>',
    OTHER: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/>'
  };
  function icon(id) { return '<svg class="win-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[id] || ICONS.OTHER) + "</svg>"; }

  /* ---------- Supabase ---------- */
  var libP = null, anonP = null;
  function config() { var C = window.PrologicAuthConfig || {}; return C.url && C.anonKey ? C : null; }
  function lib() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve(window.supabase);
    if (libP) return libP;
    libP = new Promise(function (ok, no) {
      var s = document.createElement("script"); s.src = LIB; s.async = true;
      s.onload = function () { window.supabase && window.supabase.createClient ? ok(window.supabase) : no(new Error("lib")); };
      s.onerror = function () { libP = null; no(new Error("lib")); };
      document.head.appendChild(s);
    });
    return libP;
  }
  /* A signed-out client for visitors. It keeps no session, so it never mixes with sign-in. */
  function anon() {
    var C = config();
    if (!C) return Promise.reject(new Error("off"));
    if (anonP) return anonP;
    anonP = lib().then(function (L) {
      return L.createClient(C.url, C.anonKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "win-visitor" } });
    }, function (e) { anonP = null; throw e; });
    return anonP;
  }
  function withTimeout(p, ms) {
    return Promise.race([p, new Promise(function (_, no) { setTimeout(function () { no(new Error("timeout")); }, ms); })]);
  }
  function check(r) { if (r && r.error) throw r.error; return r ? r.data : null; }

  function liveListings() {
    return anon().then(function (db) {
      return db.from("win_listings").select("code,category,headline,skills,past_jobs,availability,level,created_at").eq("status", "live").order("created_at", { ascending: false });
    }).then(check);
  }

  var TYPES = { pdf: "application/pdf", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" };
  function extOf(name) { var m = /\.([a-z0-9]+)$/i.exec(name || ""); return m ? m[1].toLowerCase() : ""; }

  /* Upload a resume into the private bucket. Resolves to the stored path, or "" if there's no usable file. */
  function uploadResume(db, id, file) {
    if (!file) return Promise.resolve("");
    var ext = extOf(file.name);
    if (!TYPES[ext]) return Promise.resolve("");
    if (file.size > 5 * 1024 * 1024) return Promise.reject(new Error("big"));
    var path = "intake/" + id + "/resume." + ext;
    return db.storage.from(BUCKET).upload(path, file, { contentType: TYPES[ext], upsert: false }).then(function (r) { check(r); return path; });
  }

  /* Add a sign-up. row: the win_intake columns (no id); file: optional resume. Resolves to the new id. */
  function addIntake(row, file) {
    var id = uuid();
    return anon().then(function (db) {
      return uploadResume(db, id, file).then(function (path) {
        var r = {}; for (var k in row) r[k] = row[k];
        r.id = id; r.status = "pending";
        if (path) { r.resume_path = path; r.resume_name = String(file.name || "").slice(0, 300); }
        return db.from("win_intake").insert(r).then(check);
      });
    }).then(function () { return id; });
  }
  function addOrder(row) {
    var id = uuid();
    return anon().then(function (db) {
      var r = {}; for (var k in row) r[k] = row[k];
      r.id = id; r.status = "New";
      return db.from("win_orders").insert(r).then(check);
    }).then(function () { return id; });
  }

  /* "Who sent you?" can come in on the link: /gameplan/win/?ref=CODE (a FloUp referral code or a name). */
  function refFromUrl() {
    try { var v = new URLSearchParams(location.search).get("ref"); return v ? v.slice(0, 200) : ""; } catch (e) { return ""; }
  }

  window.WIN = {
    CATS: CATS, OTHER: OTHER, AV: AV, LEVELS: LEVELS, ORDER_STATUS: ORDER_STATUS, BUCKET: BUCKET,
    cat: cat, esc: esc, list: list, uniq: uniq, uuid: uuid, ref: ref, icon: icon,
    configured: function () { return !!config(); }, lib: lib, anon: anon, withTimeout: withTimeout, check: check,
    liveListings: liveListings, addIntake: addIntake, addOrder: addOrder, refFromUrl: refFromUrl, extOf: extOf, TYPES: TYPES
  };
})();
