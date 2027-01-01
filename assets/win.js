/* =====================================================================
   W.I.N. WORKFORCE BOARD (/gameplan/win/): the cubby wall, the pinned cards, the
   order form and the skills form with the resume scrubber.
   ---------------------------------------------------------------------
   • Cards come from win_listings (approved by Flofokuz at /gameplan/win/desk/).
     Visitors only ever see skills, past jobs, kind of work and when they
     can work: never a name or contact detail.
   • The cubby wall filters the cards; the result is read out from a live
     region. "Pick for my order" adds a card to the order form.
   • Orders and sign-ups go to Supabase (win_orders, win_intake); a resume
     goes into the private bucket. Visitors can't read any of it back.
   Needs /assets/win-core.js (WIN) and /assets/win-scrub.js (WINScrub).
   ===================================================================== */
(function () {
  "use strict";
  var W = window.WIN;
  if (!W || !document.getElementById("cards")) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = W.esc;
  function cue(n) { try { if (window.PrologicAudioCues) window.PrologicAudioCues.cue(n); } catch (e) {} }

  var listings = [], loaded = false, failed = false;
  var filt = { cat: null, av: null, q: "" };
  var picked = [];

  /* ---------- the cubby wall ---------- */
  function counts(c, a) { return listings.filter(function (l) { return l.category === c && (!a || (l.availability || []).indexOf(a) >= 0); }).length; }
  /* Twenty rows is a long wall, on a phone above all. The kinds with someone listed show first
     (topped up to six), and a button opens the rest. The row being filtered always shows. */
  var FEW = 6, allKinds = false;
  function wallRows() {
    var has = W.CATS.filter(function (c) { return counts(c.id) > 0; });
    var none = W.CATS.filter(function (c) { return has.indexOf(c) < 0; });
    if (allKinds) return has.concat(none);
    var show = has.concat(none.slice(0, Math.max(0, FEW - has.length)));
    if (filt.cat && !show.some(function (c) { return c.id === filt.cat; })) show.push(W.cat(filt.cat));
    return show;
  }
  function renderMatrix() {
    var rows = wallRows(), more = $("#moreKinds");
    if (more) {
      more.hidden = !allKinds && rows.length === W.CATS.length;
      more.setAttribute("aria-expanded", String(allKinds));
      more.textContent = allKinds ? "Show fewer kinds of work" : "Show all " + W.CATS.length + " kinds of work";
    }
    $("#matrix tbody").innerHTML = rows.map(function (c) {
      function cell(a) {
        var n = counts(c.id, a), on = filt.cat === c.id && filt.av === (a || null);
        var when = a ? W.AV[a] : "ready now, any time";
        return "<td><button type=\"button\" data-cat=\"" + c.id + "\" data-av=\"" + (a || "") + "\" aria-pressed=\"" + on + "\" aria-label=\"" + esc(c.name) + ", " + when + ": " + n + (n === 1 ? " person" : " people") + "\">" +
          (n ? "<span class=\"coin\" aria-hidden=\"true\">" + n + "</span>" : "<span aria-hidden=\"true\">0</span>") + "</button></td>";
      }
      var rowOn = filt.cat === c.id && !filt.av;
      return "<tr><th scope=\"row\"><button type=\"button\" data-cat=\"" + c.id + "\" data-av=\"\" aria-pressed=\"" + rowOn + "\">" + W.icon(c.id) +
        "<span>" + esc(c.name) + "<small>" + esc(c.ex) + "</small></span></button></th>" + cell("wkd") + cell("eve") + cell("wke") + cell("") + "</tr>";
    }).join("");
  }

  /* ---------- the cards ---------- */
  function shown() {
    var q = filt.q.trim().toLowerCase();
    return listings.filter(function (l) {
      if (filt.cat && l.category !== filt.cat) return false;
      if (filt.av && (l.availability || []).indexOf(filt.av) < 0) return false;
      if (!q) return true;
      return [l.headline, (l.skills || []).join(" "), (l.past_jobs || []).join(" "), W.cat(l.category).name, l.code].join(" ").toLowerCase().indexOf(q) >= 0;
    });
  }
  function card(l, i) {
    var c = W.cat(l.category), on = picked.indexOf(l.code) >= 0;
    var av = (l.availability || []).map(function (a) { return W.AV[a]; }).filter(Boolean);
    return "<li><article class=\"card\" style=\"--pin:" + c.pin + ";--i:" + Math.min(i, 20) + "\" aria-labelledby=\"cd-" + esc(l.code) + "\">" +
      "<div class=\"chead\"><span class=\"code\"><span class=\"vh\">Card </span>" + esc(l.code) + "</span><span class=\"cico\">" + W.icon(c.id) + "</span></div>" +
      "<h3 id=\"cd-" + esc(l.code) + "\">" + esc(l.headline) + "</h3>" +
      "<p class=\"meta\">" + esc(c.name) + (l.level ? " · " + esc(l.level) : "") + "</p>" +
      ((l.skills || []).length ? "<p class=\"lbl\">Skills</p><ul class=\"tags\">" + l.skills.slice(0, 8).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" : "") +
      ((l.past_jobs || []).length ? "<p class=\"lbl\">Past jobs</p><ul class=\"tags\">" + l.past_jobs.slice(0, 5).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" : "") +
      "<p class=\"meta\"><b>Can work:</b> " + (av.length ? esc(av.join(", ")) : "ask W.I.N.") + "</p>" +
      "<button type=\"button\" class=\"pick\" data-pick=\"" + esc(l.code) + "\" aria-pressed=\"" + on + "\">Pick for my order<span class=\"vh\">: " + esc(l.code) + "</span></button>" +
      "</article></li>";
  }
  function describe(n) {
    if (!loaded) return failed ? "The board can't be reached right now. You can still place an order or share your skills below." : "Loading the board.";
    if (!listings.length) return "No one is listed yet. Orders still come through: W.I.N. will look for someone.";
    var parts = [];
    if (filt.cat) parts.push(W.cat(filt.cat).name + (filt.av ? ", " + W.AV[filt.av] : ""));
    if (filt.q.trim()) parts.push("matching \"" + filt.q.trim() + "\"");
    return "Showing " + n + " of " + listings.length + (listings.length === 1 ? " card" : " cards") + (parts.length ? ": " + parts.join(", ") : "") + ".";
  }
  var sayT = null;
  function renderCards(announce) {
    var L = loaded ? shown() : [];
    $("#active").innerHTML = filt.cat ? "<span class=\"chip\">" + esc(W.cat(filt.cat).name) + (filt.av ? " · " + W.AV[filt.av] : "") + "<button type=\"button\" id=\"clearFilter\">Show everyone</button></span>" : "";
    $("#cards").innerHTML = L.length ? L.map(card).join("") :
      (loaded && listings.length ? "<li class=\"empty\">No one in this slot yet. Orders still come through: W.I.N. will look for someone.</li>" : "");
    clearTimeout(sayT);
    var text = describe(L.length);
    if (announce) sayT = setTimeout(function () { $("#board-status").textContent = text; }, 350);
    else $("#board-status").textContent = text;
  }
  function render(announce) { renderMatrix(); renderCards(announce); }

  $("#matrix").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-cat]"); if (!b) return;
    var c = b.getAttribute("data-cat"), a = b.getAttribute("data-av") || null;
    if (filt.cat === c && filt.av === a) { filt.cat = null; filt.av = null; cue("reverse"); } else { filt.cat = c; filt.av = a; cue("forward"); }
    render(true);
    var again = $("#matrix button[data-cat=\"" + c + "\"][data-av=\"" + (a || "") + "\"]"); if (again) again.focus();
  });
  if ($("#moreKinds")) $("#moreKinds").addEventListener("click", function () {
    allKinds = !allKinds; renderMatrix(); cue(allKinds ? "forward" : "reverse");
    $("#board-status").textContent = allKinds ? "Showing all " + W.CATS.length + " kinds of work." : describe(loaded ? shown().length : 0);
  });
  $("#active").addEventListener("click", function (e) {
    if (e.target.id !== "clearFilter") return;
    filt.cat = null; filt.av = null; render(true); $("#q").focus();
  });
  $("#q").addEventListener("input", function (e) { filt.q = e.target.value; renderCards(true); });

  /* ---------- picking cards for an order ---------- */
  function renderPicked() {
    $("#picked").innerHTML = picked.map(function (c) { return "<li>" + esc(c) + "<button type=\"button\" data-unpick=\"" + esc(c) + "\" aria-label=\"Remove " + esc(c) + " from my order\">Remove</button></li>"; }).join("");
    $("#picked-hint").hidden = picked.length > 0;
  }
  function boardSay(t) { $("#board-status").textContent = t; }
  $("#cards").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-pick]"); if (!b) return;
    var code = b.getAttribute("data-pick"), at = picked.indexOf(code);
    if (at >= 0) { picked.splice(at, 1); b.setAttribute("aria-pressed", "false"); cue("reverse"); boardSay(code + " taken off your order. " + picked.length + " picked."); }
    else {
      picked.push(code); b.setAttribute("aria-pressed", "true"); cue("forward");
      var l = listings.filter(function (x) { return x.code === code; })[0];
      if (l && !orderCatTouched) $("#orderCat").value = l.category;
      boardSay(code + " added to your order. " + picked.length + " picked. The order form is below the board.");
    }
    renderPicked();
  });
  $("#picked").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-unpick]"); if (!b) return;
    var code = b.getAttribute("data-unpick"); picked = picked.filter(function (c) { return c !== code; });
    renderPicked(); renderCards(false);
    setMsg($("#orderMsg"), code + " taken off your order.", true);
    var next = $("#picked button") || $("#orderForm [name=org]"); next.focus();
  });

  /* ---------- shared form bits ---------- */
  var CAT_OPTS = W.CATS.map(function (c) { return "<option value=\"" + c.id + "\">" + esc(c.name) + "</option>"; }).join("");
  $("#orderCat").innerHTML = "<option value=\"\">Not sure yet</option>" + CAT_OPTS + "<option value=\"OTHER\">Something else</option>";
  $("#joinCat").innerHTML = "<option value=\"\">Pick one</option>" + CAT_OPTS + "<option value=\"OTHER\">Something else</option>";
  var orderCatTouched = false;
  $("#orderCat").addEventListener("change", function () { orderCatTouched = true; });
  $("#joinAvail").insertAdjacentHTML("beforeend", Object.keys(W.AV).map(function (k) {
    return "<label><input type=\"checkbox\" name=\"availability\" value=\"" + k + "\"> " + W.AV[k] + "</label>";
  }).join(""));

  function setMsg(el, t, ok) { el.textContent = t; el.className = "msg " + (ok ? "ok" : "bad"); }
  function val(f, n) { var el = f.elements.namedItem(n); return el ? String(el.value || "").trim() : ""; }
  function bad(f, names, el, text) {
    $$("[aria-invalid]", f).forEach(function (x) { x.removeAttribute("aria-invalid"); });
    names.forEach(function (n) { var x = f.elements.namedItem(n); if (x) x.setAttribute("aria-invalid", "true"); });
    setMsg(el, text, false); cue("reverse");
    var first = f.elements.namedItem(names[0]); if (first && first.focus) first.focus();
    return false;
  }
  function busy(f, on) { var b = $("button[type=submit]", f); b.disabled = on; b.setAttribute("aria-busy", on ? "true" : "false"); }
  function trouble(e) {
    var m = e && (e.message || "");
    if (m === "off") return "Sending isn't switched on yet. Please email us instead.";
    if (m === "big") return "That resume is over 5 MB. Try a smaller file, or send the form without it.";
    if (m.indexOf("junk_limit: too big") > -1) return "That's more text than this form can take. Shorten it and press Send again.";
    if (m.indexOf("junk_limit") > -1) return "We've had an unusual number of these today, so the form is resting. Email prologicstrategies@gmail.com and we'll add you by hand.";
    if (m === "lib" || m === "timeout") return "We couldn't reach W.I.N. just now. Check your connection and press Send again.";
    return "That didn't go through. Press Send again, or email us if it keeps happening.";
  }

  /* ---------- the order form ---------- */
  $("#orderForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target, m = $("#orderMsg");
    if (val(f, "_hp")) { f.hidden = true; return; } /* spam trap: bots fill the hidden box, people never see it */
    if (!val(f, "org") || !val(f, "contact_name")) return bad(f, [!val(f, "org") ? "org" : "contact_name"], m, "Add your business or organization and your name.");
    if (!val(f, "phone") && !val(f, "email")) return bad(f, ["phone", "email"], m, "Add a phone or an email so W.I.N. can reach you.");
    if (val(f, "email") && !f.elements.namedItem("email").checkValidity()) return bad(f, ["email"], m, "That email doesn't look complete. Check it and try again.");
    $$("[aria-invalid]", f).forEach(function (x) { x.removeAttribute("aria-invalid"); });
    var row = {
      org: val(f, "org"), contact_name: val(f, "contact_name"), phone: val(f, "phone") || null, email: val(f, "email") || null,
      category: val(f, "category") || null, headcount: Math.min(500, Math.max(1, parseInt(val(f, "headcount"), 10) || 1)),
      skills_needed: val(f, "skills_needed") || null, start_date: val(f, "start_date") || null, schedule: val(f, "schedule") || null,
      area: val(f, "area") || null, pay: val(f, "pay") || null, card_codes: picked.slice(0, 30), notes: val(f, "notes") || null
    };
    busy(f, true); setMsg(m, "Sending your order…", true);
    W.withTimeout(W.addOrder(row), 20000).then(function (id) {
      busy(f, false); f.hidden = true; m.textContent = "";
      var d = $("#orderDone"); d.hidden = false;
      d.innerHTML = "<h3>Order received.</h3><p>Your order number is <b>" + esc(W.ref("O", id)) + "</b>. W.I.N. checks who is available, asks them, and comes back to you to set up the meet." +
        (row.card_codes.length ? " Cards you picked: " + esc(row.card_codes.join(", ")) + "." : "") + "</p><button class=\"wbtn\" type=\"button\" id=\"orderAgain\">Place another order</button>";
      cue("forward"); d.focus();
      picked = []; renderPicked(); renderCards(false);
    }, function (err) { busy(f, false); setMsg(m, trouble(err), false); cue("reverse"); });
  });
  $("#orderDone").addEventListener("click", function (e) {
    if (e.target.id !== "orderAgain") return;
    var f = $("#orderForm"); f.reset(); f.hidden = false; $("#orderDone").hidden = true; orderCatTouched = false; f.elements.namedItem("org").focus();
  });

  /* ---------- the skills form and the resume scrubber ---------- */
  var jf = $("#joinForm");
  var r = W.refFromUrl(); if (r) $("#referred_by").value = r;

  function fillFrom(p) {
    var got = [];
    function put(name, v, label) {
      var el = jf.elements.namedItem(name); if (!el || !v || (Array.isArray(v) && !v.length)) return;
      if (String(el.value || "").trim()) return; /* never overwrite what they typed */
      el.value = Array.isArray(v) ? v.join(name === "past_jobs" ? "\n" : ", ") : v; got.push(label);
    }
    put("full_name", p.full_name, "name");
    put("phone", p.phone, "phone");
    put("email", p.email, "email");
    put("address", p.address, "address");
    if (p.category && !jf.elements.namedItem("category").value) { jf.elements.namedItem("category").value = p.category; got.push("kind of work"); }
    put("skills", p.skills, "skills");
    put("past_jobs", p.past_jobs, "past jobs");
    var avBoxes = $$("input[name=availability]", jf);
    if (p.availability.length && !avBoxes.some(function (b) { return b.checked; })) { avBoxes.forEach(function (b) { b.checked = p.availability.indexOf(b.value) >= 0; }); got.push("when you can work"); }
    return got;
  }
  $("#resume").addEventListener("change", function (e) {
    var file = e.target.files && e.target.files[0], m = $("#scrubMsg");
    if (!file) { m.textContent = ""; return; }
    var ext = W.extOf(file.name);
    if (!W.TYPES[ext]) { setMsg(m, "That file isn't a PDF or Word file. Pick a .pdf, .docx or .doc, or fill in the boxes yourself.", false); return; }
    if (file.size > 5 * 1024 * 1024) { setMsg(m, "That file is over 5 MB. Try a smaller one, or fill in the boxes yourself.", false); return; }
    if (!window.WINScrub) { setMsg(m, "The reader didn't load. Fill in the boxes yourself; your file still goes with the form.", false); return; }
    setMsg(m, "Reading your resume…", true);
    W.withTimeout(window.WINScrub.read(file), 30000).then(function (text) {
      var got = fillFrom(window.WINScrub.parse(text));
      if (got.length) setMsg(m, "Filled in from your resume: " + got.join(", ") + ". Check each box and change anything before you send.", true);
      else setMsg(m, "We couldn't find much to fill in from that file. Fill in the boxes yourself; your file still goes with the form.", false);
      cue("forward");
    }, function () { setMsg(m, "We couldn't read that file here. Fill in the boxes yourself; your file still goes with the form.", false); });
  });

  jf.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = jf, m = $("#joinMsg");
    if (val(f, "_hp")) { f.hidden = true; return; } /* spam trap */
    if (!val(f, "full_name")) return bad(f, ["full_name"], m, "Add your name. Only Flofokuz sees it.");
    if (!val(f, "phone") && !val(f, "email")) return bad(f, ["phone", "email"], m, "Add a phone or an email so W.I.N. can reach you. Only Flofokuz sees them.");
    if (val(f, "email") && !f.elements.namedItem("email").checkValidity()) return bad(f, ["email"], m, "That email doesn't look complete. Check it and try again.");
    if (!val(f, "skills") && !val(f, "past_jobs")) return bad(f, ["skills", "past_jobs"], m, "Add at least one skill or past job, so there's something for your card.");
    if (!f.elements.namedItem("consent").checked) return bad(f, ["consent"], m, "Tick the box to say it's OK to list your skills after Flofokuz reviews them.");
    $$("[aria-invalid]", f).forEach(function (x) { x.removeAttribute("aria-invalid"); });
    var file = $("#resume").files && $("#resume").files[0];
    if (file && !W.TYPES[W.extOf(file.name)]) file = null;
    var row = {
      source: "win",
      full_name: val(f, "full_name"), phone: val(f, "phone") || null, email: val(f, "email") || null, address: val(f, "address") || null,
      category: val(f, "category") || null,
      skills: W.uniq(W.list(val(f, "skills"))).slice(0, 40),
      past_jobs: W.uniq(val(f, "past_jobs").split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean)).slice(0, 20),
      availability: $$("input[name=availability]:checked", f).map(function (b) { return b.value; }),
      referred_by: val(f, "referred_by") || null,
      consent: true, consent_text: "OK to list my skills after Flofokuz reviews them."
    };
    busy(f, true); setMsg(m, file ? "Sending your details and resume…" : "Sending your details…", true);
    var lost = false;
    W.withTimeout(W.addIntake(row, file, function () { lost = true; }), 45000).then(function (id) {
      busy(f, false); f.hidden = true; m.textContent = "";
      var d = $("#joinDone"); d.hidden = false;
      d.innerHTML = "<h3>Thanks, W.I.N. has it.</h3><p>Your reference is <b>" + esc(W.ref("R", id)) + "</b>. Flofokuz reviews every sign-up before anything is listed, and asks you before sharing your details with any client.</p>" +
        (lost ? "<p><b>Your resume didn't upload.</b> The rest of your form is in. Email the resume to prologicstrategies@gmail.com with your reference.</p>" : "") +
        "<button class=\"wbtn\" type=\"button\" id=\"joinAgain\">Send another</button>";
      cue("forward"); d.focus();
    }, function (err) { busy(f, false); setMsg(m, trouble(err), false); cue("reverse"); });
  });
  $("#joinDone").addEventListener("click", function (e) {
    if (e.target.id !== "joinAgain") return;
    jf.reset(); $("#scrubMsg").textContent = ""; jf.hidden = false; $("#joinDone").hidden = true;
    var r2 = W.refFromUrl(); if (r2) $("#referred_by").value = r2;
    $("#resume").focus();
  });

  /* ---------- load the board ---------- */
  render(false); renderPicked();
  if (!W.configured()) { failed = true; render(false); return; }
  W.withTimeout(W.liveListings(), 15000).then(function (rows) {
    listings = rows || []; loaded = true; render(false);
  }, function () { failed = true; render(false); });
})();
