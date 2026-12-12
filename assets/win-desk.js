/* =====================================================================
   W.I.N. DESK (/gameplan/win/desk/): Flofokuz's side of the board.
   ---------------------------------------------------------------------
   • Sign in with the site's sign-in (or an emailed link). The desk asks
     Supabase win_is_admin(); only an account on win_admins sees anything.
     The row rules in _tools/win-setup.sql enforce the same thing, so a
     visitor who opens this page can't read or change a row.
   • Review: sign-ups (private details boxed in red and labeled "Only
     Flofokuz sees this"), the resume through a short-lived signed link,
     the public card to edit, then Approve and post / Hold / Not now.
   • Orders: status, which cards were matched, notes.
   • On the board: edit a live card, take it down or put it back up.
   • Who's sending people: a tally of "Who sent you?" answers.
   Needs /assets/auth.js (PrologicAuth) and /assets/win-core.js (WIN).
   ===================================================================== */
(function () {
  "use strict";
  var W = window.WIN, A = window.PrologicAuth;
  if (!W || !document.getElementById("desk")) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = W.esc, db = null, admin = false, checkedFor = "";
  var intake = [], orders = [], listings = [];
  var STATUS = { pending: "Waiting", held: "Held", approved: "Posted", declined: "Not now", removed: "Removed" };

  function say(t, ok) { var m = $("#deskMsg"); m.textContent = t; m.className = "msg " + (ok === false ? "bad" : "ok"); }
  function when(ts) { try { return new Date(ts).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }); } catch (e) { return ts || ""; } }
  function now() { return new Date().toISOString(); }
  function only() { return "<span class=\"only\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M7 11V8a5 5 0 0 1 10 0v3\"/><rect x=\"5\" y=\"11\" width=\"14\" height=\"10\" rx=\"2\"/></svg>Only Flofokuz sees this</span>"; }
  function catOpts(sel) {
    return W.CATS.concat([{ id: "OTHER", name: "Something else" }]).map(function (c) {
      return "<option value=\"" + c.id + "\"" + (c.id === sel ? " selected" : "") + ">" + esc(c.name) + "</option>";
    }).join("");
  }
  function levelOpts(sel) {
    return "<option value=\"\">Not set</option>" + W.LEVELS.map(function (l) { return "<option" + (l === sel ? " selected" : "") + ">" + esc(l) + "</option>"; }).join("");
  }
  function avBoxes(prefix, list) {
    return "<fieldset class=\"picks\"><legend>Can work</legend>" + Object.keys(W.AV).map(function (k) {
      return "<label><input type=\"checkbox\" name=\"availability\" value=\"" + k + "\"" + ((list || []).indexOf(k) >= 0 ? " checked" : "") + "> " + W.AV[k] + "</label>";
    }).join("") + "</fieldset>";
  }
  /* The public card fields, shared by review and the live board. */
  function cardFields(id, r, headline) {
    return "<fieldset class=\"pub\"><legend>Public card: what clients see</legend>" +
      "<label class=\"f\">Kind of work<select name=\"category\">" + catOpts(r.category || "") + "</select></label>" +
      "<label class=\"f\">Headline<input type=\"text\" name=\"headline\" maxlength=\"160\" value=\"" + esc(headline) + "\"></label>" +
      "<label class=\"f\">Skills <span class=\"hint\">Separate with commas.</span><textarea name=\"skills\" rows=\"2\">" + esc((r.skills || []).join(", ")) + "</textarea></label>" +
      "<label class=\"f\">Past jobs <span class=\"hint\">One per line.</span><textarea name=\"past_jobs\" rows=\"3\">" + esc((r.past_jobs || []).join("\n")) + "</textarea></label>" +
      avBoxes(id, r.availability) +
      "<label class=\"f\">Level<select name=\"level\">" + levelOpts(r.level || "") + "</select></label></fieldset>";
  }
  function readCard(box) {
    function v(n) { var el = box.querySelector("[name=" + n + "]"); return el ? String(el.value || "").trim() : ""; }
    return {
      category: v("category") || "OTHER",
      headline: v("headline").slice(0, 160),
      skills: W.uniq(W.list(v("skills"))).slice(0, 40),
      past_jobs: W.uniq(v("past_jobs").split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean)).slice(0, 20),
      availability: $$("input[name=availability]:checked", box).map(function (b) { return b.value; }),
      level: v("level") || null
    };
  }

  /* ---------- sign-in and the admin check ---------- */
  function gate(u) {
    var na = $("#notAdmin");
    if (!u) { admin = false; checkedFor = ""; $("#desk").hidden = true; $("#emailIn").hidden = false; na.hidden = true; return; }
    $("#emailIn").hidden = true;
    if (checkedFor === u.id) return;
    checkedFor = u.id; db = A.client();
    say("Checking your access…");
    W.withTimeout(db.rpc("win_is_admin"), 15000).then(function (r) {
      admin = W.check(r) === true;
      if (!admin) {
        $("#desk").hidden = true; na.hidden = false;
        na.innerHTML = "<p>This account isn't on the W.I.N. admin list yet. If it's Flofokuz's account, run this once in the Supabase SQL Editor for the W.I.N. Database project, then press Refresh the desk:</p>" +
          "<pre>insert into public.win_admins (user_id, note) values ('" + esc(u.id) + "', 'Flofokuz');</pre>" +
          "<p>Your account ID is <code>" + esc(u.id) + "</code>.</p><p><button class=\"wbtn\" type=\"button\" id=\"recheck\">Refresh the desk</button></p>";
        say("This account can't open the desk yet.", false);
        return;
      }
      na.hidden = true; $("#desk").hidden = false; say("You're on the desk.");
      loadAll();
    }, function () { checkedFor = ""; say("The desk couldn't reach W.I.N. Check that _tools/win-setup.sql has been run, then refresh the page.", false); });
  }
  $("#notAdmin").addEventListener("click", function (e) { if (e.target.id === "recheck") { checkedFor = ""; gate(A.user()); } });

  $("#emailIn").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target, em = f.elements.namedItem("email");
    if (!em.value.trim() || !em.checkValidity()) { em.setAttribute("aria-invalid", "true"); em.focus(); say("Add a full email address.", false); return; }
    em.removeAttribute("aria-invalid");
    var c = A && A.client();
    if (!c) { say("Sign-in is still loading. Try again in a moment.", false); return; }
    say("Sending a sign-in link…");
    c.auth.signInWithOtp({ email: em.value.trim(), options: { emailRedirectTo: location.origin + "/gameplan/win/desk/" } }).then(function (r) {
      if (r && r.error) { say("That link didn't send. Email sign-in may be switched off in Supabase; try a button above.", false); return; }
      say("Check that inbox for a sign-in link. It opens this page.");
    }, function () { say("That link didn't send. Try again, or use a button above.", false); });
  });

  /* ---------- loading ---------- */
  function loadAll() {
    say("Loading the desk…");
    return Promise.all([
      db.from("win_intake").select("*").order("created_at", { ascending: false }).limit(500).then(W.check),
      db.from("win_orders").select("*").order("created_at", { ascending: false }).limit(500).then(W.check),
      db.from("win_listings").select("*").order("created_at", { ascending: false }).limit(1000).then(W.check)
    ]).then(function (r) {
      intake = r[0] || []; orders = r[1] || []; listings = r[2] || [];
      return signResumes();
    }).then(function () {
      renderReview(); renderOrders(); renderLive(); renderSent();
      var waiting = intake.filter(function (x) { return x.status === "pending"; }).length;
      var fresh = orders.filter(function (x) { return x.status === "New"; }).length;
      var up = listings.filter(function (l) { return l.status === "live"; }).length;
      say("Desk loaded: " + waiting + " sign-up" + (waiting === 1 ? "" : "s") + " waiting, " + fresh + " new order" + (fresh === 1 ? "" : "s") + ", " +
        up + " card" + (up === 1 ? "" : "s") + " on the board.");
    }, function () { say("Part of the desk didn't load. Press Refresh the desk to try again.", false); });
  }
  var links = {};
  function signResumes() {
    var paths = intake.map(function (x) { return x.resume_path; }).filter(Boolean);
    links = {};
    if (!paths.length) return Promise.resolve();
    return db.storage.from(W.BUCKET).createSignedUrls(paths, 3600).then(function (r) {
      (r.data || []).forEach(function (s) { if (s && s.signedUrl) links[s.path] = s.signedUrl; });
    }, function () {});
  }

  /* ---------- review ---------- */
  function guessHeadline(r) {
    if ((r.past_jobs || []).length) return r.past_jobs[0];
    return W.cat(r.category || "OTHER").name;
  }
  function renderReview() {
    var show = $("#reviewShow").value;
    var L = intake.filter(function (x) {
      if (show === "all") return true;
      if (show === "open") return x.status === "pending" || x.status === "held";
      return x.status === show;
    });
    $("#reviewList").innerHTML = L.length ? L.map(function (r) {
      var ref = W.ref("R", r.id), link = r.resume_path && links[r.resume_path];
      return "<article class=\"desk-item\" data-intake=\"" + esc(r.id) + "\" aria-labelledby=\"h-" + esc(r.id) + "\">" +
        "<h3 id=\"h-" + esc(r.id) + "\">" + esc(ref) + " <span class=\"status\">" + esc(STATUS[r.status] || r.status) + "</span>" +
        "<small>" + (r.source === "groundlevel" ? "From Ground Level" : "From the W.I.N. board") + ", " + esc(when(r.created_at)) + "</small>" +
        (r.listing_code ? "<small>Card " + esc(r.listing_code) + "</small>" : "") + "</h3>" +
        "<div class=\"privbox\" role=\"group\" aria-label=\"Private details, only Flofokuz sees this\">" + only() +
          "<p><b>Name:</b> " + esc(r.full_name || "(none)") + "</p>" +
          "<p><b>Phone:</b> " + esc(r.phone || "(none)") + "</p>" +
          "<p><b>Email:</b> " + esc(r.email || "(none)") + "</p>" +
          "<p><b>Address:</b> " + esc(r.address || "(none)") + "</p>" +
          "<p><b>Who sent them:</b> " + esc(r.referred_by || "(nobody named)") + "</p>" +
          "<p><b>Consent:</b> " + (r.consent ? "Yes, “" + esc(r.consent_text || "") + "”" : "No") + "</p>" +
          (r.resume_path ? "<p><b>Resume:</b> " + (link ? "<a href=\"" + esc(link) + "\" target=\"_blank\" rel=\"noopener noreferrer\">Open " + esc(r.resume_name || "resume") + " (new tab, link works for an hour)</a>" : "couldn't make a link; press Refresh the desk") + "</p>" : "<p><b>Resume:</b> none sent</p>") +
          (r.about ? "<p><b>About them:</b></p><blockquote>" + esc(r.about) + "</blockquote>" : "") +
        "</div>" +
        cardFields(r.id, r, guessHeadline(r)) +
        "<label class=\"f\">Desk notes <span class=\"hint\">Private.</span><textarea name=\"desk_notes\" rows=\"2\">" + esc(r.desk_notes || "") + "</textarea></label>" +
        "<div class=\"row\">" +
          (r.status === "approved" ? "" : "<button class=\"wbtn gold\" type=\"button\" data-act=\"approve\">Approve and post</button>") +
          (r.status === "held" ? "" : "<button class=\"wbtn\" type=\"button\" data-act=\"held\">Hold</button>") +
          (r.status === "declined" ? "" : "<button class=\"wbtn\" type=\"button\" data-act=\"declined\">Not now</button>") +
          "<button class=\"wbtn\" type=\"button\" data-act=\"save\">Save notes and card</button>" +
        "</div></article>";
    }).join("") : "<p class=\"empty\">Nothing here right now.</p>";
  }
  $("#reviewShow").addEventListener("change", function () {
    renderReview();
    say("Showing " + $$("#reviewList .desk-item").length + " sign-ups.");
  });

  function nextCode(cat) {
    var pre = "W-" + (/^[A-Z]{3,6}$/.test(cat) ? cat : "GEN") + "-", max = 0;
    listings.forEach(function (l) { if (l.code.indexOf(pre) === 0) { var n = parseInt(l.code.slice(pre.length), 10); if (n > max) max = n; } });
    return pre + ("00" + (max + 1)).slice(-3);
  }
  function busyBtn(b, on) { b.disabled = on; b.setAttribute("aria-busy", on ? "true" : "false"); }

  $("#reviewList").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-act]"); if (!b) return;
    var box = b.closest("[data-intake]"), id = box.getAttribute("data-intake");
    var r = intake.filter(function (x) { return x.id === id; })[0]; if (!r) return;
    var c = readCard(box), notes = String($("[name=desk_notes]", box).value || "").trim() || null, act = b.getAttribute("data-act");
    var patch = { category: c.category, skills: c.skills, past_jobs: c.past_jobs, availability: c.availability, desk_notes: notes, updated_at: now() };
    var ref = W.ref("R", id), job;
    if (act === "approve") {
      if (!c.headline) { var h = $("[name=headline]", box); h.setAttribute("aria-invalid", "true"); h.focus(); say("Add a headline before posting.", false); return; }
      if (!r.consent) { say(ref + " didn't give consent to be listed, so it can't be posted.", false); return; }
      var code = nextCode(c.category);
      job = db.from("win_listings").insert({ code: code, category: c.category, headline: c.headline, skills: c.skills, past_jobs: c.past_jobs, availability: c.availability, level: c.level, status: "live" }).then(W.check)
        .then(function () { patch.status = "approved"; patch.listing_code = code; return db.from("win_intake").update(patch).eq("id", id).then(W.check); })
        .then(function () { return ref + " is posted as card " + code + "."; });
    } else if (act === "save") {
      job = db.from("win_intake").update(patch).eq("id", id).then(W.check).then(function () { return ref + " saved."; });
    } else {
      patch.status = act;
      job = db.from("win_intake").update(patch).eq("id", id).then(W.check).then(function () { return ref + (act === "held" ? " is on hold." : " is set to Not now. Nothing was posted."); });
    }
    busyBtn(b, true); say("Saving " + ref + "…");
    W.withTimeout(job, 20000).then(function (msg) {
      return loadAll().then(function () { say(msg); var h = $("#h-review"); h.setAttribute("tabindex", "-1"); h.focus(); });
    }, function () { busyBtn(b, false); say(ref + " didn't save. Try again.", false); });
  });

  /* ---------- orders ---------- */
  function renderOrders() {
    $("#orderList").innerHTML = orders.length ? orders.map(function (o) {
      var ref = W.ref("O", o.id);
      return "<article class=\"desk-item\" data-order=\"" + esc(o.id) + "\" aria-labelledby=\"h-" + esc(o.id) + "\">" +
        "<h3 id=\"h-" + esc(o.id) + "\">" + esc(ref) + " <span class=\"status\">" + esc(o.status) + "</span><small>" + esc(o.org || "") + ", " + esc(when(o.created_at)) + "</small></h3>" +
        "<div class=\"privbox\" role=\"group\" aria-label=\"Client contact, only Flofokuz sees this\">" + only() +
          "<p><b>Contact:</b> " + esc(o.contact_name || "") + "</p>" +
          "<p><b>Phone:</b> " + esc(o.phone || "(none)") + "</p>" +
          "<p><b>Email:</b> " + esc(o.email || "(none)") + "</p></div>" +
        "<p><b>Needs:</b> " + esc(o.headcount || 1) + " in " + esc(o.category ? W.cat(o.category).name : "any kind of work") +
          (o.skills_needed ? ". " + esc(o.skills_needed) : "") + "</p>" +
        "<p><b>Start:</b> " + esc(o.start_date || "not given") + ". <b>Schedule:</b> " + esc(o.schedule || "not given") + ". <b>Area:</b> " + esc(o.area || "not given") + ". <b>Pay:</b> " + esc(o.pay || "not given") + ".</p>" +
        "<p><b>Cards they picked:</b> " + esc((o.card_codes || []).join(", ") || "none") + "</p>" +
        (o.notes ? "<p><b>Their notes:</b></p><blockquote>" + esc(o.notes) + "</blockquote>" : "") +
        "<label class=\"f\">Status<select name=\"status\">" + W.ORDER_STATUS.map(function (s) { return "<option" + (s === o.status ? " selected" : "") + ">" + esc(s) + "</option>"; }).join("") + "</select></label>" +
        "<label class=\"f\">Cards matched <span class=\"hint\">Card codes, separated with commas.</span><input type=\"text\" name=\"matched\" value=\"" + esc((o.matched || []).join(", ")) + "\"></label>" +
        "<label class=\"f\">Desk notes <span class=\"hint\">Private.</span><textarea name=\"desk_notes\" rows=\"2\">" + esc(o.desk_notes || "") + "</textarea></label>" +
        "<div class=\"row\"><button class=\"wbtn gold\" type=\"button\" data-save-order>Save order</button></div></article>";
    }).join("") : "<p class=\"empty\">No orders yet.</p>";
  }
  $("#orderList").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-save-order]"); if (!b) return;
    var box = b.closest("[data-order]"), id = box.getAttribute("data-order"), ref = W.ref("O", id);
    var patch = {
      status: $("[name=status]", box).value,
      matched: W.uniq(W.list($("[name=matched]", box).value).map(function (x) { return x.toUpperCase(); })).slice(0, 30),
      desk_notes: String($("[name=desk_notes]", box).value || "").trim() || null, updated_at: now()
    };
    busyBtn(b, true); say("Saving " + ref + "…");
    W.withTimeout(db.from("win_orders").update(patch).eq("id", id).then(W.check), 20000).then(function () {
      orders.forEach(function (o) { if (o.id === id) { o.status = patch.status; o.matched = patch.matched; o.desk_notes = patch.desk_notes; } });
      busyBtn(b, false); $(".status", box).textContent = patch.status; say(ref + " saved: " + patch.status + ".");
    }, function () { busyBtn(b, false); say(ref + " didn't save. Try again.", false); });
  });

  /* ---------- the live board ---------- */
  function renderLive() {
    $("#liveList").innerHTML = listings.length ? listings.map(function (l) {
      var up = l.status === "live";
      return "<article class=\"desk-item\" data-code=\"" + esc(l.code) + "\" aria-labelledby=\"h-" + esc(l.code) + "\">" +
        "<h3 id=\"h-" + esc(l.code) + "\">" + esc(l.code) + " <span class=\"status\">" + (up ? "On the board" : "Taken down") + "</span><small>Posted " + esc(when(l.created_at)) + "</small></h3>" +
        cardFields(l.code, l, l.headline) +
        "<div class=\"row\"><button class=\"wbtn gold\" type=\"button\" data-live=\"save\">Save card</button>" +
        "<button class=\"wbtn\" type=\"button\" data-live=\"" + (up ? "down" : "live") + "\">" + (up ? "Take down" : "Put back up") + "</button></div></article>";
    }).join("") : "<p class=\"empty\">No cards yet. Approve a sign-up to post the first one.</p>";
  }
  $("#liveList").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-live]"); if (!b) return;
    var box = b.closest("[data-code]"), code = box.getAttribute("data-code"), act = b.getAttribute("data-live");
    var patch;
    if (act === "save") {
      var c = readCard(box);
      if (!c.headline) { var h = $("[name=headline]", box); h.setAttribute("aria-invalid", "true"); h.focus(); say("Add a headline before saving.", false); return; }
      patch = c;
    } else patch = { status: act };
    patch.updated_at = now();
    busyBtn(b, true); say("Saving " + code + "…");
    W.withTimeout(db.from("win_listings").update(patch).eq("code", code).then(W.check), 20000).then(function () {
      listings.forEach(function (l) { if (l.code === code) for (var k in patch) l[k] = patch[k]; });
      renderLive(); renderSent();
      var again = $("[data-code=\"" + code + "\"] button[data-live=\"" + (act === "save" ? "save" : act === "down" ? "live" : "down") + "\"]"); if (again) again.focus();
      say(act === "save" ? code + " saved." : act === "down" ? code + " is taken down. Visitors can't see it now." : code + " is back on the board.");
    }, function () { busyBtn(b, false); say(code + " didn't save. Try again.", false); });
  });

  /* ---------- who's sending people ---------- */
  function renderSent() {
    var t = {};
    intake.forEach(function (x) {
      var k = String(x.referred_by || "").trim(); if (!k) return;
      var key = k.toLowerCase(); t[key] = t[key] || { name: k, all: 0, posted: 0 };
      t[key].all++; if (x.status === "approved") t[key].posted++;
    });
    var rows = Object.keys(t).map(function (k) { return t[k]; }).sort(function (a, b) { return b.all - a.all || a.name.localeCompare(b.name); });
    $("#sentList").innerHTML = rows.length ? "<table class=\"list\"><caption class=\"vh\">Sign-ups by who sent them</caption><thead><tr><th scope=\"col\">Who sent them</th><th scope=\"col\" class=\"n\">Sign-ups</th><th scope=\"col\" class=\"n\">Posted</th></tr></thead><tbody>" +
      rows.map(function (r) { return "<tr><th scope=\"row\">" + esc(r.name) + "</th><td class=\"n\">" + r.all + "</td><td class=\"n\">" + r.posted + "</td></tr>"; }).join("") + "</tbody></table>" :
      "<p class=\"empty\">No one has named who sent them yet.</p>";
  }

  $("#reload").addEventListener("click", function () { if (admin) loadAll(); });

  /* ---------- start ---------- */
  if (!A || !A.configured) { say("Sign-in isn't switched on for this site yet. See _tools/README.md.", false); $("#emailIn").hidden = true; return; }
  A.onChange(gate);
  if (A.user()) gate(A.user());
})();
