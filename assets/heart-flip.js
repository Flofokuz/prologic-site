/* =====================================================================
   THE HEART FLIP: the one animation every Role / Ruse switch uses.
   ---------------------------------------------------------------------
   • Going to the dark (Ruse, Feeding) side plays /assets/hearts/feed.mp4;
     coming back to the light (Role, Healing) side plays heal.mp4, the same
     change in reverse. The page swaps underneath halfway through.
   • Tap the clip to skip it. It never runs longer than 7 seconds, and if a
     clip can't play the page swaps with a quick fade instead.
   • The clip is decoration (aria-hidden); every switch announces its new
     side in its own live region, so screen readers hear the change.
   • Use:  PrologicHeartFlip.play(toDark, swap, done)
             swap()  changes the page (called once, halfway)
             done()  called when the clip has gone
   • Started from the archive's Healing / Feeding switch (archive.js) and
     shared with the office flips (flip.js), the Round Table and the Role
     Translator, so every switch looks the same.
   ===================================================================== */
(function () {
  "use strict";
  if (window.PrologicHeartFlip) return;
  var CLIP = { dark: { clip: "/assets/hearts/feed.mp4", from: "/assets/hearts/heart-cultivated.webp" },
               light: { clip: "/assets/hearts/heal.mp4", from: "/assets/hearts/heart-corrupted.webp" } };
  var css = document.createElement("style");
  css.textContent = ".hf-stage{position:fixed;inset:0;z-index:95;display:none;place-items:center;background:rgba(6,4,2,.94);opacity:0;transition:opacity .4s ease;cursor:pointer}" +
    ".hf-stage.to-dark{background:rgba(8,0,0,.95)}.hf-stage.on{opacity:1}" +
    ".hf-stage video{width:min(94vw,calc(88vh * 16 / 9));height:auto;aspect-ratio:16/9;border-radius:14px;box-shadow:0 20px 60px rgba(0,0,0,.7)}" +
    "body.hf-dim{opacity:.35;transition:opacity .2s ease}";
  (document.head || document.documentElement).appendChild(css);

  var stage = null, vids = {}, busy = false;
  function build() {
    if (stage || !document.body) return;
    stage = document.createElement("div");
    stage.className = "hf-stage"; stage.setAttribute("aria-hidden", "true");
    ["dark", "light"].forEach(function (k) {
      var el = document.createElement("video");
      el.muted = true; el.playsInline = true; el.setAttribute("playsinline", ""); el.setAttribute("muted", "");
      el.preload = "auto"; el.poster = CLIP[k].from; el.src = CLIP[k].clip; el.style.display = "none";
      stage.appendChild(el); vids[k] = el;
    });
    document.body.appendChild(stage);
  }
  function fade(swap, done) {
    document.body.classList.add("hf-dim");
    setTimeout(function () { swap(); document.body.classList.remove("hf-dim"); busy = false; if (done) done(); }, 260);
  }
  function play(toDark, swap, done) {
    if (busy) return false;
    busy = true; build();
    var once = false; function doSwap() { if (once) return; once = true; swap(); }
    if (!stage) { fade(doSwap, done); return true; }
    var k = toDark ? "dark" : "light", v = vids[k], other = vids[toDark ? "light" : "dark"];
    var finished = false, t0 = Date.now();
    function cleanup() { v.removeEventListener("playing", onPlaying); v.removeEventListener("timeupdate", onTime); v.removeEventListener("ended", onEnded); stage.removeEventListener("click", onSkip); }
    function finish() {
      if (finished) return; finished = true; cleanup(); doSwap();
      stage.classList.remove("on");
      setTimeout(function () { stage.style.display = "none"; v.pause(); busy = false; if (done) done(); }, 420);
    }
    function onPlaying() { stage.classList.add("on"); }
    function onTime() { if (v.currentTime > 1.9) doSwap(); }
    function onEnded() { setTimeout(finish, 300); }
    function onSkip() { if (Date.now() - t0 > 800) finish(); }
    other.style.display = "none"; v.style.display = "block";
    stage.className = "hf-stage " + (toDark ? "to-dark" : "to-light"); stage.style.display = "grid";
    v.addEventListener("playing", onPlaying); v.addEventListener("timeupdate", onTime); v.addEventListener("ended", onEnded);
    stage.addEventListener("click", onSkip);
    try { v.currentTime = 0; } catch (e) {}
    function fallback() { if (finished) return; finished = true; cleanup(); stage.style.display = "none"; fade(doSwap, done); }
    var p; try { p = v.play(); } catch (e) { fallback(); return true; }
    if (p && p.catch) p.catch(fallback);
    setTimeout(function () { if (!finished) finish(); }, 7000);
    return true;
  }
  /* The clips load with the page, so they start the instant a switch is flipped. */
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
  window.PrologicHeartFlip = { play: play, busy: function () { return busy; } };
})();
