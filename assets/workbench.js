/* The Five Gates Workbench · Prologic Strategies
   First built with Gemini for FloFokuz; fitted to the Prologic canon by Claude.
   Words for the offices, domains, rules and the Throne come from /assets/archive-words.js,
   so this page says the same thing as the Archive, the Casebook and the office pages. */
(function () {
  "use strict";
  var W = window.ARCHIVE || { offices: [], domains: [], rules: [], throne: { heal: "", feed: "" }, seats: [] };
  var STORE = "prologic-workbench-v1";
  var SITE = /prologicstrategies\.com$/.test(location.hostname) || location.hostname === "localhost" || location.hostname === "127.0.0.1" ? "" : "https://prologicstrategies.com";

  /* ---------- canon ---------- */
  var CHAIN = ["breaker", "monitor", "peacekeeper", "ombud", "settler", "steward", "checker", "recordkeeper"];
  /* Angle around the table, clockwise from the head (the Throne). Rising side on the left, sending side on the right. */
  var ANGLE = { breaker: -160, monitor: -120, peacekeeper: -80, ombud: -40, settler: 40, steward: 80, checker: 120, recordkeeper: 160 };
  var RUSE = {
    ombud: "the Corrupted Ombud", settler: "the Rigged Judge", peacekeeper: "the Enforcer", steward: "the Hoarder",
    monitor: "the Paid Referee", checker: "the Gatekeeper", recordkeeper: "the Information Sanitizer", breaker: "the Exploiter"
  };
  /* One plain job per office, for the Throne check's "where do they fit" list. */
  var FIT = {
    ombud: "They hear the complaints and take the testimony.",
    peacekeeper: "They bring people to the table and cool things down.",
    monitor: "They watch how things run and call what they see.",
    settler: "They make the final call, or set the rules.",
    steward: "They hold the money, the supplies or the storehouse.",
    checker: "They check credentials and decide who gets in, then move the operation.",
    recordkeeper: "They keep the records and the reports.",
    breaker: "They test the system and find where it cracks."
  };
  var SIGNS = [
    { t: "Decisions arrive already made, before the case is heard.", o: "settler" },
    { t: "The ones who benefit are also the ones who check.", o: "checker", gate: 3 },
    { t: "The ones who pay were never asked.", o: "ombud", gate: 2 },
    { t: "The rules bend depending on who's asking.", o: "monitor" },
    { t: "Calling foul gets you silenced or shut out.", o: "peacekeeper" }
  ];

  var GATES = [
    { short: "Pays", ph: "e.g. the families whose kids ride the bus", opts: [
      [0, "Breaks", "The ones nobody asked carry the cost."],
      [1, "Shaky", "The cost is shared, or it isn't clear who carries it."],
      [2, "Holds", "The ones who chose it carry the cost, and they knew it."] ] },
    { short: "Benefits", ph: "e.g. the company that won the bus contract", opts: [
      [0, "Breaks", "Whoever holds the seats, or a middleman, comes out ahead."],
      [1, "Shaky", "Some of it reaches the people, some of it leaks out."],
      [2, "Holds", "The people it was built to serve come out ahead."] ] },
    { short: "Consents", ph: "e.g. the school board voted; parents were never asked", opts: [
      [0, "No", "The ones who pay never agreed."],
      [1, "Partly", "On paper only, or nobody's sure what they agreed to."],
      [2, "Yes", "They agreed, and they knew what they were agreeing to."] ] },
    { short: "Checks", ph: "e.g. a state auditor, a parent council, or nobody", opts: [
      [0, "No", "The ones who benefit are the ones who check."],
      [1, "Not sure", "Someone checks, but it isn't clear they're independent."],
      [2, "Yes", "Someone independent of whoever benefits can call foul."] ] },
    { short: "Moves", ph: "e.g. a district liaison, a reporter, or you", opts: [
      [0, "Breaks", "It gets buried, or moved over whoever's in the way."],
      [1, "Shaky", "It moves slowly, or gets stuck at a desk."],
      [2, "Holds", "Someone carries it in the open, seat to seat."] ] }
  ];

  /* Examples from the Dec 4–5, 2026 show. Timestamps are where the speaker says it. Scores are a starting point to argue with. */
  var PRESETS = [
    { label: "Fixed income and the doctor bills", title: "Fixed income and the doctor bills", domain: "Body and health",
      scores: [0, 0, 1, 1, 1], offices: ["monitor", "checker", "steward"],
      answers: ["A senior living on a fixed monthly benefit", "The insurers, and the practices billing each visit", "They signed up for coverage, but nobody showed them what it adds up to", "Not clear: nobody independent adds up the total", "The senior and the family, carrying it visit to visit"],
      notes: "The show's example (00:42:35): a $1,800 monthly benefit, a Medicare premium of about $210 to $260, and $50 to $80 a visit across one primary doctor and four specialists. Before rent and food, a big share is already gone." },
    { label: "Raise the floor: neighbors checking in", title: "Neighbors checking in on the elders", domain: "Care and family",
      scores: [2, 2, 2, 2, 2], offices: ["peacekeeper", "steward"],
      answers: ["Neighbors who choose to give: a $50 grocery card, a meal, an Instacart order", "The elder who gets fed", "Yes, on both sides", "The neighbors themselves, who call and check in", "The neighbor who makes the call and sends it"],
      notes: "From the show (00:36:57 to 00:37:50): don't stop at the cursory phone call; send something, even a $50 grocery card or an Instacart order. And later (05:46:18): if it's good and it helps, don't gate it. Raise the floor so all of us can enjoy more." },
    { label: "Whose sidewalk is it?", title: "The city's sidewalk, the homeowner's bill", domain: "Land and home",
      scores: [0, 1, 0, 0, 1], offices: ["settler", "steward", "checker"],
      answers: ["The homeowner, whose insurance covers the fall", "The city, which keeps the upkeep off its own books", "Nobody asked the homeowner", "The same city that set the rule", "Whoever slipped, and the insurance claim"],
      notes: "From the show (00:45:07): somebody slips on a sidewalk that is really supposed to be kept up by the municipality, and somehow it's the homeowner's responsibility to pay." },
    { label: "The $2,000 phone", title: "The $2,000 phone line", domain: "Chance and money",
      scores: [0, 0, 1, 1, 0], offices: ["monitor", "checker"],
      answers: ["Loyal buyers who line up for a $2,000 phone", "The company selling the dream", "They chose to buy, but on a sales pitch", "Not clear", "The sales pitch moves the buyer, not the other way round"],
      notes: "From the show (06:16:34): everyone is selling something, a dream, a wish, a hope, and we're suckered into spending $2,000, with lines out the door the day after Thanksgiving." }
  ];

  /* ---------- helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function office(k) { for (var i = 0; i < W.offices.length; i++) if (W.offices[i].key === k) return W.offices[i]; return null; }
  function oname(k) { var o = office(k); return o ? o.proper : k; }
  function money(n) { return "$" + Math.round(n).toLocaleString("en-US"); }

  function blankCase() {
    return { title: "", domain: "", answers: ["", "", "", "", ""], scores: [null, null, null, null, null], offices: [], notes: "",
      preset: -1, loadedId: null, throne: { signs: [], touched: false, occupant: "", fits: [] } };
  }
  var S = { c: blankCase(), mode: "healing", selected: "ombud", senior: { seniorBenefit: 1800, seniorPremium: 235, seniorVisits: 5, seniorCopay: 65 }, saved: [] };

  function persist() {
    try { localStorage.setItem(STORE, JSON.stringify({ c: S.c, senior: S.senior, saved: S.saved })); } catch (e) {}
  }
  function restore() {
    try {
      var d = JSON.parse(localStorage.getItem(STORE) || "null");
      if (!d) return false;
      if (d.c && d.c.answers) S.c = Object.assign(blankCase(), d.c);
      if (d.senior) S.senior = Object.assign(S.senior, d.senior);
      if (Array.isArray(d.saved)) S.saved = d.saved;
      return true;
    } catch (e) { return false; }
  }

  /* ---------- reading the case ---------- */
  function readCase(c) {
    var answered = c.scores.filter(function (s) { return s !== null; }).length;
    var total = c.scores.reduce(function (a, s) { return a + (s || 0); }, 0);
    var flags = [];
    if (c.scores[3] === 0) flags.push({ name: "Benefits overlaps Checks", detail: "Whoever checks isn't independent of whoever benefits." });
    if (c.scores[2] === 0) flags.push({ name: "Pays without Consents", detail: "The ones who pay never agreed." });
    var result = "Pending";
    if (flags.length) result = "Feeding";
    else if (answered === 5) result = total >= 8 ? "Healing" : total >= 4 ? "Mixed" : "Feeding";
    var th = c.throne || { signs: [] };
    return { answered: answered, total: total, flags: flags, result: result, usurped: (th.signs || []).length > 0 };
  }
  var RESULT_CLS = { Healing: "positive", Mixed: "brass", Feeding: "warning", Pending: "" };
  var RESULT_TEXT = {
    Healing: "Healing: every handoff passes its check. Keep the record so it stays that way.",
    Mixed: "Mixed: some gates hold and some don't. The weak gates are where to dig.",
    Feeding: "Feeding: the cost lands on the ones who pay, and the checks don't hold. Start with the gates that break.",
    Pending: "Answer all five gates to see how it reads."
  };

  /* ---------- Five Gates ---------- */
  function renderPresets() {
    $("preset-buttons").innerHTML = PRESETS.map(function (p, i) {
      return '<button type="button" class="preset-btn' + (S.c.preset === i ? " active" : "") + '" data-preset="' + i + '">' + esc(p.label) + "</button>";
    }).join("");
  }
  function renderDomains() {
    $("case-domain-select").innerHTML = '<option value="">Pick one</option>' + W.domains.map(function (d) {
      return "<option" + (S.c.domain === d ? " selected" : "") + ">" + esc(d) + "</option>";
    }).join("");
  }
  function renderGates() {
    $("gate-inputs-container").innerHTML = GATES.map(function (g, i) {
      var seat = W.seats[i] || ["", ""], s = S.c.scores[i];
      var badge = s === null ? '<span class="badge">Not answered</span>' : '<span class="badge ' + (s === 2 ? "positive" : s === 1 ? "brass" : "warning") + '">' + s + " / 2</span>";
      return '<div class="gate-item"><div class="gate-header"><span class="gate-title">' + (i + 1) + ". " + esc(seat[0]) + "</span>" + badge + "</div>" +
        '<p class="gate-prompt">' + esc(seat[1]) + "</p>" +
        '<label class="sr-only" for="gate-answer-' + i + '">' + esc(seat[0]) + " In your words</label>" +
        '<input type="text" class="input-control gate-answer" id="gate-answer-' + i + '" data-gate="' + i + '" value="' + esc(S.c.answers[i]) + '" placeholder="' + esc(g.ph) + '">' +
        '<div class="gate-options">' + g.opts.map(function (o) {
          return '<button type="button" class="gate-opt-btn' + (s === o[0] ? " selected-" + o[0] : "") + '" data-gate="' + i + '" data-score="' + o[0] + '" aria-pressed="' + (s === o[0]) + '">' +
            '<span class="gate-opt-score">' + esc(o[1]) + " · " + o[0] + "</span><span>" + esc(o[2]) + "</span></button>";
        }).join("") + "</div></div>";
    }).join("");
  }
  function renderOfficesInvolved() {
    $("offices-involved").innerHTML = CHAIN.map(function (k) {
      var o = office(k); if (!o) return "";
      return '<label title="' + esc(o.duty) + '"><input type="checkbox" data-office="' + k + '"' + (S.c.offices.indexOf(k) > -1 ? " checked" : "") + ">" + esc(o.proper) + " / " + esc(o.everyday) + "</label>";
    }).join("");
  }
  function radar(scores, color) {
    var cx = 160, cy = 138, R = 88;
    function pt(i, r) { var a = -Math.PI / 2 + i * 2 * Math.PI / 5; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
    function poly(rs) { return rs.map(function (r, i) { var p = pt(i, r); return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "); }
    var spokes = [0, 1, 2, 3, 4].map(function (i) { var p = pt(i, R); return '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" stroke="var(--outline-variant)" stroke-width="1"/>'; }).join("");
    var rs = scores.map(function (s) { return Math.max(8, ((s || 0) / 2) * R); });
    var dots = rs.map(function (r, i) { var p = pt(i, r); return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4.5" fill="' + color + '" stroke="var(--background)" stroke-width="1.5"/>'; }).join("");
    var labels = GATES.map(function (g, i) {
      var p = pt(i, R + 22), anchor = i === 0 ? "middle" : (p[0] > cx ? "start" : "end");
      return '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] + (i === 0 ? -2 : 4)).toFixed(1) + '" text-anchor="' + anchor + '" fill="var(--tertiary)" font-family="var(--font-label)" font-size="11" font-weight="500">' +
        g.short.toUpperCase() + " (" + (scores[i] === null ? "?" : scores[i]) + ")</text>";
    }).join("");
    $("gates-radar-svg").innerHTML = '<polygon points="' + poly([R, R, R, R, R]) + '" fill="none" stroke="var(--outline-variant)" stroke-dasharray="3 3"/>' +
      '<polygon points="' + poly([R / 2, R / 2, R / 2, R / 2, R / 2]) + '" fill="none" stroke="var(--outline-variant)"/>' + spokes +
      '<polygon points="' + poly(rs) + '" fill="' + color + '" fill-opacity="0.18" stroke="' + color + '" stroke-width="2"/>' + dots + labels;
  }
  function renderReading() {
    var r = readCase(S.c), cls = RESULT_CLS[r.result];
    var label = r.result === "Pending" ? "Not scored yet" : r.result;
    $("diag-score-num").textContent = r.total + " / 10";
    $("diag-verdict-badge").textContent = label;
    $("diag-verdict-badge").className = "badge " + cls;
    $("diag-domain-badge").textContent = S.c.domain || "";
    $("diag-verdict-summary").textContent = RESULT_TEXT[r.result];
    $("kpi-gate-score").textContent = r.total + " / 10";
    $("kpi-gate-verdict").textContent = label;
    $("kpi-gate-verdict").className = "kpi-sub " + cls;
    radar(S.c.scores, r.result === "Healing" ? "var(--positive)" : r.result === "Mixed" ? "var(--primary)" : r.result === "Feeding" ? "var(--warning)" : "var(--tertiary)");
    var items = r.flags.map(function (f) { return "<li><b>" + esc(f.name) + ".</b> " + esc(f.detail) + "</li>"; });
    if (r.usurped) items.push('<li><b>Someone is in the Throne.</b> The seat at the head of the table is taken in this case. <a href="#throne-check" data-open-throne="1">Run the Throne check</a>.</li>');
    if (!items.length && r.answered === 5) items.push('<li class="ok">No breakdown flags.</li>');
    $("flag-list").innerHTML = items.join("");
    $("kpi-flags").textContent = String(r.flags.length);
    $("kpi-flags-sub").textContent = r.flags.length ? r.flags.map(function (f) { return f.name; }).join(" · ") : "None";
    $("kpi-flags-sub").className = "kpi-sub" + (r.flags.length ? " warning" : "");
    $("gate-vuln-list").innerHTML = GATES.map(function (g, i) {
      var s = S.c.scores[i];
      var st = s === null ? ["Not answered", ""] : s === 2 ? ["Holds", "positive"] : s === 1 ? ["Shaky", "brass"] : ["Breaks", "warning"];
      return '<div class="vuln-item"><span style="color:var(--on-surface);font-family:var(--font-label);font-size:var(--label-size);">' + (i + 1) + ". " + esc((W.seats[i] || [g.short])[0]) + '</span><span class="badge ' + st[1] + '">' + st[0] + "</span></div>";
    }).join("");
    renderThroneKpi(r);
  }

  /* ---------- the show's fixed-income example ---------- */
  function renderSenior() {
    var b = +S.senior.seniorBenefit, p = +S.senior.seniorPremium, v = +S.senior.seniorVisits, c = +S.senior.seniorCopay;
    var health = p + v * c, left = b - health, pct = b > 0 ? Math.min(100, health / b * 100) : 0;
    $("senior-pct-badge").textContent = pct.toFixed(1) + "% gone";
    $("senior-health-total").textContent = "Premium and co-pays: " + money(health);
    $("senior-remaining").textContent = (left >= 0 ? "Left for rent, food and the rest: " : "Short by ") + money(Math.abs(left));
    $("senior-bar-health").style.width = pct + "%";
    $("senior-bar-rem").style.width = (100 - pct) + "%";
    var map = { seniorBenefit: "benefit", seniorPremium: "premium", seniorVisits: "visits", seniorCopay: "copay" };
    Object.keys(map).forEach(function (k) {
      ["slider-", "input-"].forEach(function (pre) { var el = $(pre + map[k]); if (el && document.activeElement !== el) el.value = S.senior[k]; });
    });
  }
  window.syncSenior = function (key, val) {
    var n = Number(val); if (!isFinite(n)) return;
    S.senior[key] = n; renderSenior(); persist();
  };

  /* ---------- logging, sending, downloading ---------- */
  function status(msg, bad) { var el = $("casebook-status"); el.textContent = msg; el.style.color = bad ? "var(--warning)" : "var(--positive)"; }
  function snapshot() {
    var r = readCase(S.c), th = S.c.throne;
    return {
      id: S.c.loadedId || ("WB-" + new Date().toISOString().slice(0, 10).replace(/-/g, "") + "-" + Math.random().toString(36).slice(2, 6).toUpperCase()),
      date: new Date().toISOString().slice(0, 10),
      title: S.c.title.trim(), domain: S.c.domain, answers: S.c.answers.slice(), scores: S.c.scores.slice(),
      offices: S.c.offices.slice(), notes: S.c.notes, result: r.result, total: r.total, flags: r.flags.map(function (f) { return f.name; }),
      throne: { usurped: r.usurped, signs: th.signs.slice(), occupant: th.occupant, fits: th.fits.slice(), reading: r.usurped ? fitReading(th).plain : "" }
    };
  }
  window.saveCurrentCase = function () {
    if (S.c.title.trim().length < 3) { status("Name the case first, so you can find it later.", true); $("case-title-input").focus(); return null; }
    var snap = snapshot();
    var at = -1;
    S.saved.forEach(function (c, i) { if (c.id === snap.id) at = i; });
    if (at > -1) { snap.date = S.saved[at].date; S.saved[at] = snap; } else S.saved.unshift(snap);
    S.c.loadedId = snap.id;
    persist(); renderSaved();
    status("Logged on this device as " + snap.id + ". It stays in this browser until you remove it.");
    return snap;
  };
  function caseStory(snap) {
    var parts = [snap.notes.trim()];
    if (snap.throne.usurped) parts.push("Throne check: " + snap.throne.reading);
    parts.push("(From the Five Gates Workbench: " + snap.total + "/10, " + snap.result + (snap.flags.length ? "; " + snap.flags.join(", ") : "") + ".)");
    return parts.filter(Boolean).join("\n\n");
  }
  window.sendToCasebook = function () {
    var snap = window.saveCurrentCase(); if (!snap) return;
    var cons = ["No", "Partly", "Yes"], ind = ["No", "Not sure", "Yes"];
    var q = {
      "case": snap.title, domain: snap.domain, pays: snap.answers[0], benefits: snap.answers[1],
      consents: [snap.answers[2], snap.scores[2] === null ? "" : "(" + cons[snap.scores[2]] + ")"].filter(Boolean).join(" "),
      checks: [snap.answers[3], snap.scores[3] === null ? "" : "(independent: " + ind[snap.scores[3]] + ")"].filter(Boolean).join(" "),
      moves: snap.answers[4], loop: snap.result === "Healing" || snap.result === "Feeding" ? snap.result : "Not sure",
      offices: snap.offices.join(","), story: caseStory(snap)
    };
    var qs = Object.keys(q).filter(function (k) { return q[k]; }).map(function (k) { return k + "=" + encodeURIComponent(q[k]); }).join("&");
    status("Opening the Casebook with your answers filled in. Add your name and email there to send it.");
    var url = SITE + "/study/casebook/?" + qs + "#open-case";
    location.href = url;
    return url;
  };
  var CSV_HEAD = ["Case ID", "Title", "System audited", "Domain", "Date opened", "Status", "Case file name", "G1 Who pays", "G2 Who benefits", "G3 Informed consent given?", "G4 Who checks", "G4 Independent of beneficiary?", "G5 Who moves (the Hand)", "Offices involved", "Receipts logged", "Record gaps noted", "Fact-check status", "Result (Healing / Feeding / Mixed)", "Tags", "Breakdown flags", "Flag detail", "Days open", "Throne check"];
  function csvRow(c) {
    var g3 = c.scores[2] === null ? "Unknown" : ["No", "Partial", "Yes"][c.scores[2]];
    var g4 = c.scores[3] === null || c.scores[3] === 1 ? "Unknown" : ["No", "", "Yes"][c.scores[3]];
    var detail = (g4 === "No" ? "Benefits overlaps Checks. " : "") + (g3 === "No" ? "Pays without Consents. " : "");
    var flagsN = (g3 === "No" ? 1 : 0) + (g4 === "No" ? 1 : 0);
    var tags = ["workbench"]; if (c.throne && c.throne.usurped) tags.push("usurper in the seat");
    return [c.id, c.title, "", c.domain, c.date, "Intake", "", c.answers[0], c.answers[1], g3, c.answers[3], g4, c.answers[4],
      c.offices.map(function (k) { var o = office(k); return o ? o.proper + " / " + o.everyday : k; }).join("; "),
      0, "", "Not started", c.result, tags.join(", "), flagsN, detail.trim() || "None", "",
      c.throne && c.throne.usurped ? c.throne.reading : "Empty: context is king"];
  }
  function csvCell(v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; }
  window.exportCasebookCsv = function () {
    var rows = S.saved.slice();
    if (!rows.length && S.c.title.trim().length >= 3) rows = [snapshot()];
    if (!rows.length) { status("Log a case first, then download it.", true); return; }
    var csv = [CSV_HEAD].concat(rows.map(csvRow)).map(function (r) { return r.map(csvCell).join(","); }).join("\r\n");
    try {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
      a.download = "casebook-workbench-" + new Date().toISOString().slice(0, 10) + ".csv";
      document.body.appendChild(a); a.click(); a.remove();
      status("Downloaded " + rows.length + " case" + (rows.length === 1 ? "" : "s") + ". The columns match the Running Book, with the Throne check in the last column.");
    } catch (e) { status("Your browser blocked the download.", true); }
    return csv;
  };
  var armTimer = null;
  window.resetGateCalculator = function (btn) {
    if (btn && !btn.classList.contains("btn-danger-armed")) {
      btn.classList.add("btn-danger-armed"); btn.textContent = "Tap again to clear this case";
      clearTimeout(armTimer); armTimer = setTimeout(function () { btn.classList.remove("btn-danger-armed"); btn.textContent = "Start over"; }, 4000);
      return;
    }
    if (btn) { btn.classList.remove("btn-danger-armed"); btn.textContent = "Start over"; }
    S.c = blankCase(); persist(); renderCase(); status("Cleared. Your logged cases are still here.");
  };
  function renderSaved() {
    $("kpi-workspace-count").textContent = String(S.saved.length);
    $("casebook-count-badge").textContent = S.saved.length + " saved";
    $("casebook-list").innerHTML = S.saved.length ? S.saved.map(function (c) {
      return '<div class="case-row"><div class="case-row-meta"><span class="case-row-title">' + esc(c.title) + '</span>' +
        '<span class="case-row-sub">' + esc([c.domain, c.total + "/10", c.result, c.flags.join(", "), c.throne && c.throne.usurped ? "Throne taken" : ""].filter(Boolean).join(" · ")) + "</span></div>" +
        '<span style="display:flex;gap:6px;"><button type="button" class="btn btn-sm" data-load="' + esc(c.id) + '">Open</button><button type="button" class="btn btn-sm" data-remove="' + esc(c.id) + '">Remove</button></span></div>';
    }).join("") : '<p style="margin:0;font-size:.85rem;color:var(--on-surface-variant);">Nothing logged yet. Cases stay in this browser only.</p>';
  }

  /* ---------- the Throne check ---------- */
  function autoSigns() {
    var th = S.c.throne; if (th.touched) return;
    th.signs = [];
    SIGNS.forEach(function (sg, i) { if (sg.gate !== undefined && S.c.scores[sg.gate] === 0) th.signs.push(i); });
  }
  function fitReading(th) {
    var who = (th.occupant || "").trim() || "Whoever is in the seat";
    who = who.charAt(0).toUpperCase() + who.slice(1);
    var fits = CHAIN.filter(function (k) { return th.fits.indexOf(k) > -1; });
    var plain, html;
    if (!fits.length) {
      plain = who + " is sitting at the head of the table. Their fit is not checked yet.";
      html = "<p><b>" + esc(who) + "</b> is sitting at the head of the table. Tick the jobs they really do in this case, and the check shows where they fit.</p>";
    } else if (fits.length >= 5) {
      plain = who + " is doing " + fits.length + " of the eight jobs at once, with no handoff to check it. Split the jobs back out to separate seats.";
      html = "<p><b>" + esc(who) + "</b> is doing " + fits.length + " of the eight jobs at once. That's the usurper's mark: one seat holding the whole chain, so no handoff ever gets checked. Split the jobs back out to separate seats.</p>";
    } else {
      var names = fits.map(oname), label = names.length === 1 ? "the " + names[0] : "a blend of the " + names.slice(0, -1).join(", the ") + " and the " + names[names.length - 1];
      plain = who + " fits better as " + label + " than at the head of the table. Scrutinize for " + fits.map(function (k) { return RUSE[k]; }).join(" and ") + ".";
      html = "<p><b>" + esc(who) + "</b> fits better as " + esc(label) + " than at the head of the table. Every job is some blend of the offices, so look for the ruse that goes with each seat:</p><ul>" +
        fits.map(function (k) { var o = office(k); return "<li><a href=\"" + SITE + "/study/hall/offices/" + k + "/#breakdown\">" + esc(o.proper) + " / " + esc(o.everyday) + "</a>: watch for " + esc(RUSE[k]) + ". " + esc(o.feed) + "</li>"; }).join("") + "</ul>";
    }
    html += "<p>The head of the table stays empty. Nobody sits in the Throne, so everybody answers to the same standard: context is king.</p>";
    return { plain: plain, html: html };
  }
  function renderThroneKpi(r) {
    $("kpi-throne").textContent = r.usurped ? "Taken" : "Empty";
    $("kpi-throne-sub").textContent = r.usurped ? "Someone is in the seat: check them" : "Context is king";
    $("kpi-throne-sub").className = "kpi-sub " + (r.usurped ? "warning" : "positive");
  }
  function renderThrone() {
    var th = S.c.throne, usurped = th.signs.length > 0;
    $("throne-text").innerHTML = esc(W.throne.heal) + (usurped ? "<br><br><b>In this case the seat is taken.</b> " + esc(W.throne.feed) : "");
    $("usurper-signs").innerHTML = SIGNS.map(function (sg, i) {
      var on = th.signs.indexOf(i) > -1, from = sg.gate !== undefined && S.c.scores[sg.gate] === 0;
      return '<label class="check-row"><input type="checkbox" data-sign="' + i + '"' + (on ? " checked" : "") + "><span>" + esc(sg.t) +
        (from ? ' <small style="color:var(--warning);">Your Five Gates answers point to this.</small>' : "") + "</span></label>";
    }).join("");
    $("throne-step2").hidden = !usurped;
    $("throne-step3").hidden = !usurped;
    var occ = $("throne-occupant"); if (document.activeElement !== occ) occ.value = th.occupant;
    $("fit-checks").innerHTML = CHAIN.map(function (k) {
      var o = office(k);
      return '<label class="check-row"><input type="checkbox" data-fit="' + k + '"' + (th.fits.indexOf(k) > -1 ? " checked" : "") + "><span>" + esc(FIT[k]) +
        ' <small style="color:var(--on-surface-variant);">' + esc(o ? o.proper : k) + "</small></span></label>";
    }).join("");
    var res = $("fit-result");
    if (usurped) { res.className = "fit-result alert"; res.innerHTML = fitReading(th).html; }
    else { res.className = "fit-result"; res.innerHTML = "<p>No signs ticked: the seat is empty, and the case answers to context, not to whoever is loudest.</p>"; }
  }
  window.onThroneOccupant = function (v) { S.c.throne.occupant = v; S.c.throne.touched = true; renderThrone(); renderCourt(); persist(); };

  /* ---------- the Round Table ---------- */
  var CX = 240, CY = 212, RT = 132;
  function at(deg, r) { var a = deg * Math.PI / 180; return [CX + r * Math.sin(a), CY - r * Math.cos(a)]; }
  function arc(a1, a2, r) { var p = at(a1, r), q = at(a2, r); return "M" + p[0].toFixed(1) + " " + p[1].toFixed(1) + " A" + r + " " + r + " 0 0 1 " + q[0].toFixed(1) + " " + q[1].toFixed(1); }
  function renderCourt() {
    var heal = S.mode === "healing", accent = heal ? "var(--positive)" : "var(--warning)";
    var r = readCase(S.c), taken = r.usurped || !heal, selT = S.selected === "throne";
    var seats = CHAIN.map(function (k, i) {
      var o = office(k), p = at(ANGLE[k], RT), sel = S.selected === k, left = ANGLE[k] < 0, foot = Math.abs(ANGLE[k]) === 160;
      var lx = foot ? p[0] : left ? p[0] - 24 : p[0] + 24, ly = foot ? p[1] + 34 : p[1] + 1, anc = foot ? "middle" : left ? "end" : "start";
      var sub = heal ? o.everyday : RUSE[k].replace(/^the /, "");
      return '<g class="office-node" tabindex="0" role="button" aria-label="' + esc(o.proper + ", " + o.seat) + '" data-seat="' + k + '">' +
        '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="18" fill="' + (sel ? "var(--primary)" : "var(--surface-container)") + '" stroke="' + (sel ? "var(--on-surface)" : accent) + '" stroke-width="' + (sel ? 2.5 : 1.5) + '"/>' +
        '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 4).toFixed(1) + '" text-anchor="middle" fill="' + (sel ? "var(--on-primary)" : "var(--on-surface)") + '" font-family="var(--font-label)" font-size="11" font-weight="600">' + (i + 1) + "</text>" +
        '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="' + anc + '" fill="' + (sel ? "var(--primary)" : "var(--on-surface)") + '" font-family="var(--font-label)" font-size="11.5" font-weight="' + (sel ? 600 : 500) + '">' + esc(o.proper) + "</text>" +
        '<text x="' + lx.toFixed(1) + '" y="' + (ly + 13).toFixed(1) + '" text-anchor="' + anc + '" fill="' + (heal ? "var(--on-surface-variant)" : "var(--warning)") + '" font-family="var(--font-label)" font-size="9.5">' + esc(sub) + "</text></g>";
    }).join("");
    var tp = at(0, RT), occ = (S.c.throne.occupant || "").trim();
    var tLine1 = r.usurped ? "Seat taken" : heal ? "Empty seat" : "Pride in the seat";
    var tLine2 = r.usurped ? (occ ? occ.slice(0, 22).toUpperCase() : "CHECK WHO IS THERE") : heal ? "CONTEXT IS KING" : "THE RUSE";
    $("roundtable-svg").innerHTML =
      '<defs><marker id="flow-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 8 5 L 0 9 z" fill="' + accent + '"/></marker></defs>' +
      '<text x="14" y="22" fill="var(--tertiary)" font-family="var(--font-label)" font-size="10" letter-spacing="1">RISING SIDE (IN)</text>' +
      '<text x="466" y="22" text-anchor="end" fill="var(--tertiary)" font-family="var(--font-label)" font-size="10" letter-spacing="1">SENDING SIDE (OUT)</text>' +
      '<circle cx="' + CX + '" cy="' + CY + '" r="' + (RT - 40) + '" fill="var(--surface-container-low)" stroke="var(--outline-variant)"/>' +
      '<text x="' + CX + '" y="' + (CY - 4) + '" text-anchor="middle" fill="var(--on-surface-variant)" font-family="var(--font-headline)" font-size="15">The Round Table</text>' +
      '<text x="' + CX + '" y="' + (CY + 14) + '" text-anchor="middle" fill="var(--tertiary)" font-family="var(--font-label)" font-size="9.5" letter-spacing="1">' + (heal ? "HEALING LOOP" : "FEEDING LOOP") + "</text>" +
      '<path d="' + arc(-150, -50, RT - 22) + '" fill="none" stroke="' + accent + '" stroke-width="1.5" stroke-opacity=".6" marker-end="url(#flow-arrow)"/>' +
      '<path d="' + arc(-32, 32, RT - 22) + '" fill="none" stroke="' + accent + '" stroke-width="1.5" stroke-opacity=".6" stroke-dasharray="4 4" marker-end="url(#flow-arrow)"/>' +
      '<path d="' + arc(50, 150, RT - 22) + '" fill="none" stroke="' + accent + '" stroke-width="1.5" stroke-opacity=".6" marker-end="url(#flow-arrow)"/>' +
      '<g class="office-node" tabindex="0" role="button" aria-label="The Throne of Context, a seat, not an office" data-seat="throne">' +
      '<rect x="' + (tp[0] - 62) + '" y="' + (tp[1] - 26) + '" width="124" height="48" rx="10" fill="' + (taken ? "var(--warning-tint)" : "var(--background)") + '" stroke="' + (selT ? "var(--primary)" : taken ? "var(--warning)" : "var(--primary)") + '" stroke-width="' + (selT ? 2.5 : 1.8) + '" stroke-dasharray="' + (taken ? "none" : "5 3") + '"/>' +
      '<text x="' + tp[0] + '" y="' + (tp[1] - 5) + '" text-anchor="middle" fill="' + (taken ? "var(--warning)" : "var(--primary)") + '" font-family="var(--font-headline)" font-size="13.5" font-weight="500">' + esc(tLine1) + "</text>" +
      '<text x="' + tp[0] + '" y="' + (tp[1] + 11) + '" text-anchor="middle" fill="var(--on-surface-variant)" font-family="var(--font-label)" font-size="9">' + esc(tLine2) + "</text></g>" + seats;
    $("schematic-mode-badge").textContent = heal ? "Healing" : "Feeding";
    $("schematic-mode-badge").className = "badge " + (heal ? "positive" : "warning");
  }
  function renderDetail() {
    var heal = S.mode === "healing";
    if (S.selected === "throne") {
      $("office-side-label").textContent = "HEAD OF THE TABLE · A SEAT, NOT AN OFFICE";
      $("office-title").textContent = "The Throne of Context";
      $("office-link").href = SITE + "/study/hall/#h-throne";
      $("office-link").textContent = "The Throne in the Archive";
      $("office-view").hidden = true; $("throne-check").hidden = false;
      renderThrone(); return;
    }
    var o = office(S.selected), i = CHAIN.indexOf(S.selected);
    $("office-view").hidden = false; $("throne-check").hidden = true;
    $("office-side-label").textContent = (o.seat + " · number " + (i + 1) + " in the chain").toUpperCase();
    $("office-title").textContent = o.proper + " · the " + o.everyday;
    $("office-link").href = SITE + "/study/hall/offices/" + o.key + "/#breakdown";
    $("office-link").textContent = "Full breakdown: the role vs the ruse";
    $("office-healing-text").textContent = o.duty + " " + o.heal;
    $("office-feeding-text").textContent = "As " + RUSE[o.key] + ": " + o.dutyFeed + " " + o.feed;
    var prev = i > 0 ? oname(CHAIN[i - 1]) : null, next = i < CHAIN.length - 1 ? oname(CHAIN[i + 1]) : null;
    $("office-alignment-text").innerHTML = "Seat: " + esc(o.seat) + ". Home: " + esc(o.home) + ". " +
      (prev ? "It takes the case from the " + esc(prev) : "It starts the chain, out in the field") + (next ? " and hands it to the " + esc(next) + "." : " and receives the reports from every other office.") +
      ' <a class="office-link" href="' + SITE + "/study/hall/role-translator/?office=" + o.key + '">Jobs with the ' + esc(o.proper) + " in them</a>";
    $("card-office-healing").className = "duality-card" + (heal ? " is-active-healing" : "");
    $("card-office-feeding").className = "duality-card" + (heal ? "" : " is-active-feeding");
  }
  function renderLedger() {
    $("office-ledger").innerHTML = CHAIN.concat(["throne"]).map(function (k, i) {
      var name = k === "throne" ? "The Throne" : (i + 1) + ". " + oname(k);
      return '<button type="button" class="office-pill' + (S.selected === k ? " selected" : "") + '" data-seat="' + k + '" aria-pressed="' + (S.selected === k) + '">' + esc(name) + "</button>";
    }).join("");
  }
  window.selectOffice = function (k) { S.selected = k; renderCourt(); renderDetail(); renderLedger(); };
  /* Switching loops plays the same heart clip as every other switch on the
     site (heart-flip.js): forward into Feeding, reversed back to Healing. */
  window.setCourtMode = function (m) {
    var to = m === "feeding" ? "feeding" : "healing";
    if (to === S.mode || !window.PrologicHeartFlip) return applyCourtMode(to);
    if (PrologicHeartFlip.busy()) return;
    PrologicHeartFlip.play(to === "feeding", function () { applyCourtMode(to); });
  };
  function applyCourtMode(m) {
    var was = S.mode;
    S.mode = m === "feeding" ? "feeding" : "healing";
    var h = $("btn-mode-healing"), f = $("btn-mode-feeding");
    h.className = "loop-switch-btn" + (S.mode === "healing" ? " active-healing" : ""); h.setAttribute("aria-pressed", S.mode === "healing");
    f.className = "loop-switch-btn" + (S.mode === "feeding" ? " active-feeding" : ""); f.setAttribute("aria-pressed", S.mode === "feeding");
    renderCourt(); renderDetail();
    var live = $("court-live");
    if (live && was !== S.mode) live.textContent = S.mode === "feeding" ? "Showing the feeding loop, the Ruse side." : "Showing the healing loop, the Role side.";
  }

  /* ---------- wiring ---------- */
  window.onCaseMetaChange = function () {
    S.c.title = $("case-title-input").value; S.c.domain = $("case-domain-select").value; S.c.notes = $("case-notes-input").value;
    $("diag-domain-badge").textContent = S.c.domain; persist();
  };
  function afterScores() { autoSigns(); renderGates(); renderReading(); renderCourt(); if (S.selected === "throne") renderThrone(); persist(); }
  function renderCase() {
    $("case-title-input").value = S.c.title; $("case-notes-input").value = S.c.notes;
    renderPresets(); renderDomains(); renderGates(); renderOfficesInvolved(); renderReading(); renderCourt(); renderDetail(); renderLedger();
  }
  function loadPreset(i) {
    var p = PRESETS[i]; if (!p) return;
    S.c = blankCase();
    S.c.preset = i; S.c.title = p.title; S.c.domain = p.domain; S.c.notes = p.notes;
    S.c.scores = p.scores.slice(); S.c.answers = p.answers.slice(); S.c.offices = p.offices.slice();
    autoSigns(); persist(); renderCase(); status("");
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-preset],[data-score],[data-seat],[data-load],[data-remove],[data-open-throne]") : null;
    if (!t) return;
    if (t.hasAttribute("data-preset")) loadPreset(+t.getAttribute("data-preset"));
    else if (t.hasAttribute("data-score")) { S.c.scores[+t.getAttribute("data-gate")] = +t.getAttribute("data-score"); S.c.preset = -1; renderPresets(); afterScores(); }
    else if (t.hasAttribute("data-seat")) window.selectOffice(t.getAttribute("data-seat"));
    else if (t.hasAttribute("data-open-throne")) { window.selectOffice("throne"); }
    else if (t.hasAttribute("data-load")) {
      var id = t.getAttribute("data-load"), c = S.saved.filter(function (x) { return x.id === id; })[0]; if (!c) return;
      S.c = Object.assign(blankCase(), { title: c.title, domain: c.domain, answers: c.answers.slice(), scores: c.scores.slice(), offices: c.offices.slice(), notes: c.notes, loadedId: c.id,
        throne: { signs: (c.throne && c.throne.signs || []).slice(), touched: true, occupant: c.throne && c.throne.occupant || "", fits: (c.throne && c.throne.fits || []).slice() } });
      persist(); renderCase(); status("Opened " + c.id + ". Logging it again updates it.");
      $("five-gates").scrollIntoView && $("five-gates").scrollIntoView({ behavior: "smooth" });
    } else if (t.hasAttribute("data-remove")) {
      var rid = t.getAttribute("data-remove");
      S.saved = S.saved.filter(function (x) { return x.id !== rid; }); if (S.c.loadedId === rid) S.c.loadedId = null;
      persist(); renderSaved(); status("Removed " + rid + " from this device.");
    }
  });
  document.addEventListener("keydown", function (e) {
    var t = e.target; if (!t.getAttribute || !t.getAttribute("data-seat") || t.tagName === "BUTTON") return;
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); window.selectOffice(t.getAttribute("data-seat")); }
  });
  document.addEventListener("input", function (e) {
    var t = e.target;
    if (t.hasAttribute("data-gate") && t.tagName === "INPUT") { S.c.answers[+t.getAttribute("data-gate")] = t.value; S.c.preset = -1; renderPresets(); persist(); }
  });
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.hasAttribute("data-office")) {
      var k = t.getAttribute("data-office"); S.c.offices = S.c.offices.filter(function (x) { return x !== k; }); if (t.checked) S.c.offices.push(k); persist();
    } else if (t.hasAttribute("data-sign")) {
      var i = +t.getAttribute("data-sign"), th = S.c.throne; th.touched = true;
      th.signs = th.signs.filter(function (x) { return x !== i; }); if (t.checked) th.signs.push(i);
      renderThrone(); renderReading(); renderCourt(); persist();
    } else if (t.hasAttribute("data-fit")) {
      var f = t.getAttribute("data-fit"), th2 = S.c.throne; th2.touched = true;
      th2.fits = th2.fits.filter(function (x) { return x !== f; }); if (t.checked) th2.fits.push(f);
      var res = $("fit-result"); res.innerHTML = fitReading(th2).html; persist();
    }
  });

  if (!restore()) loadPreset(0);
  renderCase(); renderSenior(); renderSaved();
  window.__workbench = { state: S, readCase: readCase, csv: function () { return [CSV_HEAD].concat(S.saved.map(csvRow)); }, fitReading: fitReading };
})();
