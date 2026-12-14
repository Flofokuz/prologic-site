/* =====================================================================
   PROLOGIC SIGN-IN: one account that carries your progress to any device.
   ---------------------------------------------------------------------
   • Uses Supabase Auth (Google, Facebook, Discord, Twitch, and an emailed link). Settings live
     in /assets/auth-config.js; while url and anonKey are empty, sign-in is
     off and everything stays in this browser, as before.
   • What it saves to your account: the SITE side of your profile (and your
     two consent ticks), your Town Map progress (rung, points, streak) and
     your StrateGem count. The LOCAL side of your profile never leaves the
     device, and neither do the other tools' numbers.
   • Merging never loses points: on each sign-in or page load the browser's
     copy and the account's copy are merged (highest points and rung, the
     longer streak), then saved to both.
   • Pages use:  <div data-auth-ui></div>      sign-in buttons / signed-in line
                 <span data-when="in|out">     text shown only when signed in / out
                 PrologicAuth.configured, .user(), .signIn(p), .emailLink(addr), .signOut(), .sync()
   • Table setup: _tools/supabase-setup.sql
   ===================================================================== */
(function () {
  "use strict";
  if (window.PrologicAuth) return;
  var C = window.PrologicAuthConfig || {};
  var LIB = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js";
  var TABLE = "players";
  var NAMES = { google: "Google", facebook: "Facebook", discord: "Discord", twitch: "Twitch", x: "X", twitter: "X", apple: "Apple" };
  var configured = !!(C.url && C.anonKey);
  var READY = C.ready || C.providers || [];
  var client = null, user = null, listeners = [], pushTimer = null, lastPushed = "", busy = false, err = "", note = "";

  /* ---------- show/hide text for signed in and signed out ---------- */
  var st = document.createElement("style");
  st.textContent = "[data-when=in]{display:none}html.pl-in [data-when=in]{display:inline}html.pl-in [data-when=out]{display:none}" +
    ".pl-auth{display:grid;gap:10px}.pl-auth .pl-btns{display:flex;flex-wrap:wrap;gap:8px}" +
    ".pl-auth button{font:inherit;cursor:pointer;border-radius:999px;padding:9px 16px;border:1px solid rgba(255,255,255,.35);background:#111;color:#fff}" +
    ".pl-auth button:hover{border-color:#fefc8f;color:#fefc8f}.pl-auth button.pl-main{background:#fefc8f;color:#000;border-color:#fefc8f}" +
    ".pl-auth button[disabled]{cursor:not-allowed;opacity:.55}.pl-auth button[disabled]:hover{border-color:rgba(255,255,255,.35);color:#fff}" +
    ".pl-auth form{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}.pl-auth label{display:grid;gap:4px;flex:1 1 220px}" +
    ".pl-auth input{font:inherit;padding:9px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.35);background:#111;color:#fff}" +
    ".pl-auth small{color:rgba(255,255,255,.7)}.pl-auth .pl-err{color:#ff8a80}.pl-auth .pl-ok{color:#b9f6ca}";
  (document.head || document.documentElement).appendChild(st);

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function J(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }

  /* ---------- what goes to the account ---------- */
  function localCopy() {
    var P = window.PrologicProfile, p = P ? P.get() : { site: {}, consent: {} };
    var town = J("prologic.town");
    var forged = 0; try { forged = parseInt(localStorage.getItem("prologic.town.forged") || "0", 10) || 0; } catch (e) {}
    return { site: p.site || {}, consent: p.consent || {}, profile_updated: p.updated || "", town: town && town.v === 1 ? town : null, forged: forged };
  }
  function lastDay(k) { return k && k.days && k.days.length ? k.days[k.days.length - 1] : ""; }
  function mergeTown(a, b) {
    if (!a) return b; if (!b) return a;
    var o = JSON.parse(JSON.stringify(a));
    o.points = Math.max(a.points || 0, b.points || 0);
    o.best = Math.max(a.best || 1, b.best || 1);
    ["toured", "shared", "firstPoint"].forEach(function (k) { o[k] = !!(a[k] || b[k]); });
    o.door = a.door || b.door || "";
    var ka = a.streak, kb = b.streak;
    o.streak = !ka ? kb : !kb ? ka : (lastDay(kb) > lastDay(ka) || (lastDay(kb) === lastDay(ka) && (kb.days || []).length > (ka.days || []).length)) ? kb : ka;
    var seen = {}, log = [];
    (a.log || []).concat(b.log || []).forEach(function (e) { var key = e.d + "|" + e.what; if (!seen[key]) { seen[key] = 1; log.push(e); } });
    log.sort(function (x, y) { return x.d < y.d ? -1 : x.d > y.d ? 1 : 0; });
    o.log = log.slice(-60);
    return o;
  }
  /* Newer profile wins field by field only where the newer one is blank-free; consent follows the newer profile. */
  function merge(local, cloud) {
    if (!cloud) return local;
    var newer = (cloud.profile_updated || "") > (local.profile_updated || "") ? cloud : local, older = newer === cloud ? local : cloud;
    var site = {}, k;
    for (k in (older.site || {})) site[k] = older.site[k];
    for (k in (newer.site || {})) if (newer.site[k] !== "" && newer.site[k] != null) site[k] = newer.site[k];
    return { site: site, consent: newer.consent || older.consent || {}, profile_updated: newer.profile_updated || "",
      town: mergeTown(local.town, cloud.town), forged: Math.max(local.forged || 0, cloud.forged || 0) };
  }
  function writeLocal(m) {
    var P = window.PrologicProfile;
    if (P) { var p = P.get(); p.site = m.site; p.consent = m.consent; if (P.save(p)) { try { var q = J(P.KEY); q.updated = m.profile_updated || q.updated; localStorage.setItem(P.KEY, JSON.stringify(q)); } catch (e) {} } }
    try {
      if (m.town) localStorage.setItem("prologic.town", JSON.stringify(m.town));
      localStorage.setItem("prologic.town.forged", String(m.forged || 0));
    } catch (e) {}
  }
  function row(m) { return { id: user.id, site: m.site, consent: m.consent, profile_updated: m.profile_updated || null, town: m.town, forged: m.forged || 0, updated_at: new Date().toISOString() }; }

  function pull() {
    return client.from(TABLE).select("site,consent,profile_updated,town,forged").eq("id", user.id).maybeSingle()
      .then(function (r) { if (r.error) throw r.error; return r.data; });
  }
  function push(m) {
    var body = row(m), sig = JSON.stringify([body.site, body.consent, body.town, body.forged]);
    if (sig === lastPushed) return Promise.resolve(false);
    return client.from(TABLE).upsert(body).then(function (r) { if (r.error) throw r.error; lastPushed = sig; return true; });
  }
  function sync() {
    if (!client || !user || busy) return Promise.resolve(false);
    busy = true;
    return pull().then(function (cloud) {
      var m = merge(localCopy(), cloud);
      writeLocal(m);
      if (window.PrologicTown) { window.PrologicTown.refresh(); }
      return push(m);
    }).then(function (x) { busy = false; err = ""; render(); return x; }, function (e) { busy = false; err = "Couldn't reach your account just now; your progress is still saved in this browser."; render(); return false; });
  }
  function later() { if (!user) return; clearTimeout(pushTimer); pushTimer = setTimeout(function () { if (user && !busy) push(localCopy()).catch(function () {}); }, 1500); }

  /* ---------- sign in and out ---------- */
  function signIn(p) {
    if (!client) return Promise.resolve(false);
    var back = location.origin + location.pathname + location.search.replace(/([?&])(code|error[^=]*)=[^&]*/g, "$1");
    return client.auth.signInWithOAuth({ provider: p, options: { redirectTo: back } }).then(function (r) {
      if (r && r.error) { err = "Sign-in with " + (NAMES[p] || p) + " isn't working yet." + (C.email ? " Use your email for now." : " Try another, or tell us."); render(); }
      return r;
    });
  }
  /* Email link: Supabase sends a one-time link that opens this same page signed in. */
  function emailLink(addr) {
    if (!client) { err = "Sign-in is still loading. Try again in a moment."; render(); return Promise.resolve(false); }
    err = ""; note = "Sending your link…"; render();
    var back = location.origin + location.pathname;
    return client.auth.signInWithOtp({ email: addr, options: { emailRedirectTo: back } }).then(function (r) {
      if (r && r.error) { note = ""; err = "That link didn't send. Email sign-in isn't open to everyone yet; please try again soon."; render(); return false; }
      note = "Check " + addr + " for a sign-in link. It opens this page."; render(); return true;
    }, function () { note = ""; err = "That link didn't send. Try again in a moment."; render(); return false; });
  }
  function signOut() { if (!client) return Promise.resolve(); return client.auth.signOut().then(function () { user = null; set(); }); }
  function set() {
    document.documentElement.classList.toggle("pl-in", !!user);
    render(); listeners.forEach(function (fn) { try { fn(user); } catch (e) {} });
  }
  function provOf(u) { var a = u && u.app_metadata; return a && a.provider ? (NAMES[a.provider] || a.provider) : ""; }
  function render() {
    [].forEach.call(document.querySelectorAll("[data-auth-ui]"), function (box) {
      box.classList.add("pl-auth");
      if (!configured) {
        box.innerHTML = '<p><b>Sign-in is coming soon.</b> Until it opens, your progress stays in this browser.</p>';
        return;
      }
      if (user) {
        var m = user.user_metadata || {}, who = m.full_name || m.name || m.user_name || user.email || "you";
        box.innerHTML = '<p>Signed in' + (provOf(user) ? " with " + esc(provOf(user)) : "") + " as <b>" + esc(who) + "</b>. Your profile's site side, your rung, points and streak follow you to any device.</p>" +
          '<div class="pl-btns"><button type="button" data-auth-sync>Sync now</button><button type="button" data-auth-out>Sign out</button></div>' +
          (err ? '<small class="pl-err" role="status">' + esc(err) + "</small>" : "");
        return;
      }
      var ps = (C.providers || ["google"]).filter(function (p) { return NAMES[p]; });
      var live = ps.filter(function (p) { return READY.indexOf(p) > -1; }), soon = ps.filter(function (p) { return READY.indexOf(p) < 0; });
      var mail = C.email ? '<form data-auth-email novalidate><label><small>' + (live.length ? "Or get a sign-in link by email" : "Get a sign-in link by email") + '</small>' +
        '<input type="email" name="email" autocomplete="email" required aria-label="Your email"></label>' +
        '<button type="submit"' + (live.length ? "" : ' class="pl-main"') + ">Email me a link</button></form>" : "";
      box.innerHTML = "<p><b>Sign in to keep your progress on every device.</b> " + (live.length ? "Use the account you found us on." : "Use your email for now; the other sign-in buttons are coming soon.") + "</p>" +
        (live.length ? '<div class="pl-btns">' + live.map(function (p, i) { return '<button type="button" data-auth-in="' + p + '"' + (i === 0 ? ' class="pl-main"' : "") + ">Continue with " + NAMES[p] + "</button>"; }).join("") + "</div>" : "") +
        mail +
        (soon.length ? '<div class="pl-btns">' + soon.map(function (p) { return '<button type="button" disabled aria-disabled="true">' + NAMES[p] + " (coming soon)</button>"; }).join("") + "</div>" : "") +
        (live.length ? "<small>" + (live.indexOf("google") > -1 ? "Found us on YouTube? Use Google. " : "") + (live.indexOf("facebook") > -1 ? "On Instagram? Use Facebook. " : "") + "We only get your name and email from them, never your password.</small>" : "<small>We send a one-time link; there's no password to remember.</small>") +
        (note ? '<small class="pl-ok" role="status">' + esc(note) + "</small>" : "") +
        (err ? '<small class="pl-err" role="status">' + esc(err) + "</small>" : "");
    });
  }
  document.addEventListener("submit", function (e) {
    var f = e.target; if (!f || !f.hasAttribute || !f.hasAttribute("data-auth-email")) return;
    e.preventDefault();
    var em = f.elements.namedItem("email"), v = em.value.trim();
    if (!v || !em.checkValidity()) { em.setAttribute("aria-invalid", "true"); em.focus(); note = ""; err = "Add a full email address."; render(); return; }
    emailLink(v);
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-auth-in],[data-auth-out],[data-auth-sync]"); if (!b) return;
    if (b.hasAttribute("data-auth-in")) signIn(b.getAttribute("data-auth-in"));
    else if (b.hasAttribute("data-auth-out")) signOut();
    else sync();
  });

  function start(lib) {
    client = lib.createClient(C.url, C.anonKey, { auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    client.auth.onAuthStateChange(function (ev, session) {
      var was = user && user.id; user = session ? session.user : null;
      set();
      if (user && user.id !== was) setTimeout(sync, 0);
    });
    client.auth.getSession().then(function (r) {
      var s = r && r.data && r.data.session;
      if (s && (!user || user.id !== s.user.id)) { user = s.user; set(); sync(); }
      if (/[?&]code=/.test(location.search) && history.replaceState) history.replaceState(null, "", location.pathname + location.hash);
    });
    function hook() { if (window.PrologicTown) window.PrologicTown.onChange(later); else setTimeout(hook, 300); }
    hook();
  }
  function hasSession() { try { for (var i = 0; i < localStorage.length; i++) if (/^sb-.*-auth-token$/.test(localStorage.key(i))) return true; } catch (e) {} return false; }
  function boot() {
    render();
    if (!configured) return;
    var needed = document.querySelector("[data-auth-ui]") || hasSession() || /[?&]code=/.test(location.search);
    if (!needed) return;
    if (window.supabase && window.supabase.createClient) return start(window.supabase);
    var s = document.createElement("script"); s.src = LIB; s.async = true;
    s.onload = function () { if (window.supabase) start(window.supabase); };
    s.onerror = function () { err = "Sign-in couldn't load. Your progress is still saved in this browser."; render(); };
    document.head.appendChild(s);
  }

  /* client(): the one Supabase client, for pages that read their own tables (the W.I.N. desk). */
  window.PrologicAuth = { configured: configured, user: function () { return user; }, client: function () { return client; }, signIn: signIn, emailLink: emailLink, signOut: signOut, sync: sync,
    onChange: function (fn) { listeners.push(fn); }, _merge: merge, _mergeTown: mergeTown };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
