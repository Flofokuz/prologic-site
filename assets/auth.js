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
   • Merging never loses points: once the browser's copy belongs to the
     signed-in account, the two are merged on each page load (highest points
     and rung, the longer streak), then saved to both.
   • One person's progress never lands in another person's account:
       - "prologic.acct" says which account this browser's copy belongs to.
       - Progress made before signing in belongs to nobody yet, so the box
         asks "is it yours?" and saves nothing until they pick.
       - Signing out clears that copy from the browser. Anything that hadn't
         reached the account, the profile's LOCAL side, and progress someone
         answered No to are set aside on this device ("prologic.aside") and
         come back to the same account, or to nobody, later. Set aside means
         out of the pages, not locked: it's still in the browser's storage.
   • Pages use:  <div data-auth-ui></div>      sign-in buttons / signed-in line
                 <span data-when="in|out">     text shown only when signed in / out
                 PrologicAuth.configured, .user(), .signIn(p), .emailLink(addr), .signOut(), .sync(), .asking(), .answer(yes)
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
  var client = null, user = null, listeners = [], pushTimer = null, lastPushed = "", busy = null, busyFor = "", inner = false, asking = false, err = "", note = "";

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
  /* Newer profile wins field by field only where the newer one is blank-free; consent follows the newer profile.
     same = the browser's copy came from this account, so a blank in the newer one means they emptied that field. */
  function merge(local, cloud, same) {
    if (!cloud) return local;
    var newer = (cloud.profile_updated || "") > (local.profile_updated || "") ? cloud : local, older = newer === cloud ? local : cloud;
    var site = {}, k;
    if (!same) for (k in (older.site || {})) site[k] = older.site[k];
    for (k in (newer.site || {})) if (newer.site[k] !== "" && newer.site[k] != null) site[k] = newer.site[k];
    return { site: site, consent: newer.consent || older.consent || {}, profile_updated: newer.profile_updated || "",
      town: mergeTown(local.town, cloud.town), forged: Math.max(local.forged || 0, cloud.forged || 0) };
  }
  function setKey(k, v) { try { if (v == null) localStorage.removeItem(k); else if (localStorage.getItem(k) !== v) localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function raw(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  /* Writes only what changed, so two open tabs don't keep waking each other up. */
  function writeLocal(m, side) {
    var P = window.PrologicProfile;
    if (P) {
      var p = P.get(), o = P.blank();
      P.SITE.forEach(function (f) { o.site[f.k] = String((m.site || {})[f.k] == null ? "" : m.site[f.k]).slice(0, 600).trim(); });
      o.local = side || p.local;
      o.consent = { answers: !!(m.consent || {}).answers, showTag: !!(m.consent || {}).showTag };
      o.updated = m.profile_updated || "";
      if (raw(P.KEY) || hasText(o.site) || hasText(o.local) || o.updated) setKey(P.KEY, JSON.stringify(o));
    }
    if (m.town) setKey(TOWN, JSON.stringify(m.town));
    if (m.forged || raw(FORGED)) setKey(FORGED, String(m.forged || 0));
  }

  /* ---------- whose progress is in this browser ---------- */
  var TOWN = "prologic.town", FORGED = "prologic.town.forged", OWNER = "prologic.acct", ASIDE = "prologic.aside";
  function hasText(o) { for (var k in (o || {})) if (String(o[k] == null ? "" : o[k]).trim()) return true; return false; }
  function localSide() { var P = window.PrologicProfile; return P ? P.get().local : {}; }
  function hasProgress() {
    var c = localCopy(), t = c.town || {};
    return hasText(c.site) || hasText(localSide()) || c.forged > 0 || t.points > 0 || t.best > 1 || !!t.shared || !!lastDay(t.streak);
  }
  function mark(c) { // a short fingerprint of what the account last got
    var s = JSON.stringify([c.site, c.consent, c.town, c.forged]), h = 5381, i;
    for (i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
    return s.length + "." + h;
  }
  function owner() { var o = J(OWNER); return o && o.id ? o : null; }
  function own(id, m) { return setKey(OWNER, JSON.stringify({ id: id, mark: m || "" })); }
  function aside() { var a = J(ASIDE); return a && typeof a === "object" ? a : {}; }
  function setAside(a) { var n = 0, k; for (k in a) n++; return setKey(ASIDE, n ? JSON.stringify(a) : null); }
  function grab() { return { profile: raw("prologic.profile"), town: raw(TOWN), forged: raw(FORGED) }; }
  function put(g) { setKey("prologic.profile", g.profile || null); setKey(TOWN, g.town || null); setKey(FORGED, g.forged || null); }
  function drop() { var t = J(TOWN); put(t && t.toured ? { town: JSON.stringify({ v: 1, toured: true }) } : {}); } // the welcome walk needn't pop up again
  function tellTown() { if (!window.PrologicTown) return; inner = true; try { window.PrologicTown.refresh(); } catch (e) {} inner = false; }

  /* Signed out, or someone else is signing in: take the owner's copy off the pages.
     Returns "" (nothing to do), "clear" (all of it is in the account) or "held" (some of it is set aside here). */
  function leave() {
    var o = owner(); if (!o) return "";
    var c = localCopy(), saved = !!o.mark && o.mark === mark(c), side = localSide(), a = aside(), kept = a.guest, held = false;
    if (!saved && hasProgress()) { a[o.id] = { data: grab(), mark: o.mark }; held = true; }
    else if (hasText(side)) a[o.id] = { data: { profile: JSON.stringify({ v: 2, site: {}, local: side, consent: {}, updated: "" }) }, mark: o.mark };
    else delete a[o.id];
    if (!setAside(a)) return ""; // no room to set it aside: leave it where it is, still marked as theirs
    drop(); setKey(OWNER, null);
    if (kept) { put(kept.data); delete a.guest; setAside(a); }
    tellTown();
    return held ? "held" : "clear";
  }
  /* This account takes over the browser's copy, and gets back anything set aside for it. */
  function adopt(id) {
    var a = aside(), mine = a[id];
    own(id, "");
    if (!mine) return;
    var now = localCopy(), side = localSide(), had = hasProgress(), k;
    put(mine.data);
    if (had) {
      var old = localSide(); for (k in side) if (String(side[k] || "").trim()) old[k] = side[k];
      writeLocal(merge(now, localCopy()), old);
    } else own(id, mine.mark);
    delete a[id]; setAside(a);
  }
  /* true when the browser's copy belongs to this account; false when we have to ask first. */
  function claim(id) {
    var o = owner();
    if (o && o.id === id) { asking = false; return true; }
    if (o) { leave(); if (owner()) return false; }
    if (hasProgress()) { asking = true; return false; }
    asking = false; adopt(id); return true;
  }
  function answer(yes) {
    if (!user || !asking) return Promise.resolve(false);
    if (!yes) { var a = aside(); a.guest = { data: grab() }; if (!setAside(a)) { err = "This browser is out of room, so nothing was changed."; render(); return Promise.resolve(false); } drop(); }
    asking = false; adopt(user.id); tellTown(); render();
    return sync();
  }
  function mine(id) { var o = owner(); return !!(user && user.id === id && !asking && o && o.id === id); }

  function row(id, m) { return { id: id, site: m.site, consent: m.consent, profile_updated: m.profile_updated || null, town: m.town, forged: m.forged || 0, updated_at: new Date().toISOString() }; }
  function pull(id) {
    return client.from(TABLE).select("site,consent,profile_updated,town,forged").eq("id", id).maybeSingle()
      .then(function (r) { if (r.error) throw r.error; return r.data; });
  }
  function push(id, m) {
    var sig = mark(m);
    if (sig === lastPushed) return Promise.resolve(false);
    return client.from(TABLE).upsert(row(id, m)).then(function (r) { if (r.error) throw r.error; if (mine(id)) { lastPushed = sig; own(id, sig); } return true; });
  }
  function withProfile(fn) { // profile.js is normally here already; town.js loads it on pages that don't
    if (window.PrologicProfile) return fn();
    var el = document.createElement("script"); el.src = "/assets/profile.js"; el.onload = fn; document.head.appendChild(el);
  }
  function sync() {
    if (!client || !user) return Promise.resolve(false);
    var id = user.id;
    if (busy) return busyFor === id ? busy : busy.then(sync); // someone else was mid-save: wait, then do ours
    busyFor = id;
    busy = new Promise(function (ok) { withProfile(ok); }).then(function () {
      if (!user || user.id !== id || !claim(id)) return false;
      return pull(id).then(function (cloud) {
        if (!mine(id)) return false; // signed out while we waited
        writeLocal(merge(localCopy(), cloud, !!owner().mark));
        tellTown();
        return push(id, localCopy());
      });
    }).then(function (x) { busy = null; err = ""; render(); return x; }, function () { busy = null; err = "Your progress didn't save to your account just now. It's still saved in this browser."; render(); return false; });
    return busy;
  }
  function later() {
    if (!user || inner) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(function () { if (!user) return; if (busy) return later(); if (mine(user.id)) sync(); }, 1500);
  }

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
  /* Save what's new, sign out, then clear this browser for the next person. */
  function signOut() {
    if (!client) return Promise.resolve();
    clearTimeout(pushTimer);
    var o = user && mine(user.id) ? owner() : null;
    var last = o && o.mark !== mark(localCopy()) ? Promise.race([sync(), new Promise(function (ok) { setTimeout(ok, 5000); })]) : Promise.resolve();
    return last.then(function () { return client.auth.signOut(); }).then(function (r) { if (r && r.error) forget(); }, forget).then(function () { gone(); });
  }
  /* No connection: the sign-out call fails and the browser would stay signed in, so drop the saved sign-in ourselves. */
  function forget() {
    try { for (var i = localStorage.length - 1; i >= 0; i--) { var k = localStorage.key(i); if (/^sb-.*-auth-token/.test(k)) localStorage.removeItem(k); } } catch (e) {}
  }
  function gone() {
    var r = leave(); user = null; asking = false; lastPushed = ""; err = "";
    if (r) note = r === "held" ? "Signed out. Your latest progress hadn't reached your account, so this browser is holding it for you. Sign in here again to get it back." : "Signed out. Your progress is in your account, and it's off this browser.";
    set();
  }
  function set() {
    document.documentElement.classList.toggle("pl-in", !!user);
    render(); listeners.forEach(function (fn) { try { fn(user); } catch (e) {} });
  }
  function provOf(u) { var a = u && u.app_metadata; return a && a.provider ? (NAMES[a.provider] || a.provider) : ""; }
  function whatsHere() {
    var c = localCopy(), t = c.town || {}, l = [];
    if (c.site.tag) l.push("player tag " + c.site.tag);
    if (t.points > 0) l.push(t.points + (t.points === 1 ? " point" : " points"));
    if (c.forged > 0) l.push(c.forged + (c.forged === 1 ? " StrateGem" : " StrateGems"));
    return l.length ? ": " + l.join(", ") : "";
  }
  function render() {
    [].forEach.call(document.querySelectorAll("[data-auth-ui]"), function (box) {
      var at = document.activeElement, pressed = at && at.tagName === "BUTTON" && box.contains(at);
      draw(box);
      if (pressed) { var b = box.querySelector("button:not([disabled])"); if (b) b.focus(); } // keep keyboard and screen reader users in the box
    });
  }
  function draw(box) {
    box.classList.add("pl-auth");
    if (!configured) {
      box.innerHTML = '<p><b>Sign-in is coming soon.</b> Until it opens, your progress stays in this browser.</p>';
      return;
    }
    if (user) {
      var m = user.user_metadata || {}, who = m.full_name || m.name || m.user_name || user.email || "you";
      var hello = '<p>Signed in' + (provOf(user) ? " with " + esc(provOf(user)) : "") + " as <b>" + esc(who) + "</b>.";
      if (asking) {
        box.innerHTML = hello + '</p><p role="status"><b>Is the progress on this browser yours?</b> It was here before you signed in' + esc(whatsHere()) + ".</p>" +
          '<div class="pl-btns"><button type="button" class="pl-main" data-auth-mine="yes">Yes, add it to my account</button><button type="button" data-auth-mine="no">No, leave it out</button><button type="button" data-auth-out>Sign out</button></div>' +
          "<small>Nothing saves to your account until you pick. If you pick No, it's set aside and comes back to this browser after you sign out.</small>" +
          (err ? '<small class="pl-err" role="status">' + esc(err) + "</small>" : "");
        return;
      }
      box.innerHTML = hello + (err ? "" : " Your profile's site side, your rung, points and streak follow you to any device.") + " Signing out takes them off this browser, so sign out when you're on a shared computer.</p>" +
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
  }
  document.addEventListener("submit", function (e) {
    var f = e.target; if (!f || !f.hasAttribute || !f.hasAttribute("data-auth-email")) return;
    e.preventDefault();
    var em = f.elements.namedItem("email"), v = em.value.trim();
    if (!v || !em.checkValidity()) { em.setAttribute("aria-invalid", "true"); em.focus(); note = ""; err = "Add a full email address."; render(); return; }
    emailLink(v);
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-auth-in],[data-auth-out],[data-auth-sync],[data-auth-mine]"); if (!b) return;
    if (b.hasAttribute("data-auth-in")) signIn(b.getAttribute("data-auth-in"));
    else if (b.hasAttribute("data-auth-mine")) answer(b.getAttribute("data-auth-mine") === "yes");
    else if (b.hasAttribute("data-auth-out")) signOut();
    else sync();
  });

  function start(lib) {
    client = lib.createClient(C.url, C.anonKey, { auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    client.auth.onAuthStateChange(function (ev, session) {
      if (ev === "SIGNED_OUT") { if (user || owner()) withProfile(gone); return; } // here, in another tab, or the sign-in ran out
      var was = user && user.id; user = session ? session.user : null;
      if (user && user.id !== was) { lastPushed = ""; note = ""; }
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
    /* The sign-in ended somewhere else (the game's own sign-out, or it ran out): clear the owner's copy here too. */
    if (owner() && !hasSession() && !/[?&]code=/.test(location.search)) withProfile(function () { leave(); });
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
    asking: function () { return asking; }, answer: answer,
    onChange: function (fn) { listeners.push(fn); }, _merge: merge, _mergeTown: mergeTown };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
