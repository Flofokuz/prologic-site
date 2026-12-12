/* =====================================================================
   GROUND LEVEL → W.I.N.: "Also list me on the W.I.N. board".
   ---------------------------------------------------------------------
   When the box is ticked, the application also goes to the W.I.N. board's
   review list (win_intake, source "groundlevel"), with the resume in the
   private bucket. Then the form sends to FormSubmit exactly as before,
   whether or not the W.I.N. copy went through, so no application is lost.
   Nothing is listed until Flofokuz reviews it at /gameplan/win/desk/.
   Needs /assets/auth-config.js and /assets/win-core.js (WIN).
   ===================================================================== */
(function () {
  "use strict";
  var W = window.WIN, f = document.querySelector("form.gl-form"), box = f && f.querySelector("input[name='Also list me on the W.I.N. board']");
  if (!W || !f || !box) return;
  var msg = document.createElement("p");
  msg.className = "win-gl-msg"; msg.setAttribute("role", "status");
  var send = f.querySelector("button[type=submit]");
  f.insertBefore(msg, send);
  var through = false;
  function v(n) { var el = f.elements.namedItem(n); return el && el.value ? String(el.value).trim() : ""; }
  function go() {
    through = true;
    if (f.requestSubmit) f.requestSubmit(send); else f.submit();
  }
  f.addEventListener("submit", function (e) {
    if (through || !box.checked || !W.configured()) return;
    e.preventDefault();
    var about = [v("About me"), v("Preferred area") ? "Wants to work: " + v("Preferred area") : "", v("Heard from") ? "Heard about us from: " + v("Heard from") : ""].filter(Boolean).join("\n\n");
    var fileEl = f.elements.namedItem("attachment"), file = fileEl && fileEl.files && fileEl.files[0];
    if (file && (!W.TYPES[W.extOf(file.name)] || file.size > 5 * 1024 * 1024)) file = null;
    var row = {
      source: "groundlevel",
      full_name: v("Name").slice(0, 200), phone: v("Phone").slice(0, 60) || null, email: v("Email").slice(0, 200) || null,
      address: v("Area").slice(0, 400) || null, about: about.slice(0, 4000) || null,
      referred_by: W.refFromUrl() || null,
      consent: true, consent_text: "Also list me on the W.I.N. board"
    };
    send.disabled = true;
    msg.textContent = "Adding you to the W.I.N. board's review list, then sending your application…";
    W.withTimeout(W.addIntake(row, file), 20000).then(function () {
      msg.textContent = "Added to the W.I.N. review list. Sending your application…";
    }, function () {
      msg.textContent = "The W.I.N. board couldn't be reached, so your application is going through on its own. Mention W.I.N. in it and we'll add you.";
    }).then(function () { send.disabled = false; go(); });
  });
})();
