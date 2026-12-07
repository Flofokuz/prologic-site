/* =====================================================================
   THE FLIP: switch a page between its light side and its dark side.
   ---------------------------------------------------------------------
   • Any button with data-flip flips the page. Put one at the top of
     the page (it scrolls away with the page). A second one, .flip-float,
     floats at the bottom center and only shows once the top one has
     scrolled out of view.
   • The flip: the heart clip from the archive's switch plays over the
     screen (heart-flip.js) and the side changes behind it, the same on
     every page with a switch.
   • Sound: an eerie low "do do do" going dark, bright "ling ling ling"
     coming back. Made in the browser, no sound files. The speaker
     button (data-flip-sound) mutes it; the choice is remembered.
   • Each side is any element with data-side="light" or data-side="dark".
     The page opens on the light side, or the dark side with #dark.
   • Pages can render side content later: use class="sd-light" / "sd-dark"
     (shown by CSS from html[data-flip-side]) instead of data-side.
   ===================================================================== */
(function () {
  "use strict";
  var root = document.documentElement;
  var KEY = "prologic.flip.sound";
  var busy = false, ctx = null;

  function soundOn() { try { return localStorage.getItem(KEY) !== "off"; } catch (e) { return true; } }
  function setSound(on) { try { localStorage.setItem(KEY, on ? "on" : "off"); } catch (e) {} paintSound(); }

  function side() { return root.getAttribute("data-flip-side") === "dark" ? "dark" : "light"; }
  function apply(s) {
    root.setAttribute("data-flip-side", s);
    document.querySelectorAll("[data-side]").forEach(function (el) { el.hidden = el.getAttribute("data-side") !== s; });
    document.querySelectorAll("[data-flip]").forEach(function (b) {
      var to = s === "dark" ? "light" : "dark";
      b.setAttribute("aria-label", "Flip to the " + to + " side");
      var t = b.querySelector(".flip-label");
      if (t) t.textContent = to === "dark" ? "Flip to the dark side" : "Back to the light side";
    });
    var live = document.getElementById("flip-live");
    if (live && live.dataset.ready) live.textContent = "Showing the " + s + " side." + (live.dataset[s] ? " " + live.dataset[s] : "");
    if (live) live.dataset.ready = "1";
  }

  /* ---------- sound ---------- */
  function audio() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function echo(c, input) {
    var d = c.createDelay(1), fb = c.createGain(), wet = c.createGain();
    d.delayTime.value = 0.23; fb.gain.value = 0.38; wet.gain.value = 0.5;
    input.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(c.destination);
  }
  function darkSound() {
    var c = audio(); if (!c) return;
    var out = c.createGain(); out.gain.value = 0.32;
    var lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900; lp.Q.value = 6;
    out.connect(lp); lp.connect(c.destination); echo(c, lp);
    var notes = [196, 164.8, 130.8], t0 = c.currentTime + 0.02;
    notes.forEach(function (f, i) {
      var t = t0 + i * 0.42;
      [-9, 9].forEach(function (cents) {
        var o = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
        o.type = "sawtooth"; o.frequency.value = f; o.detune.value = cents;
        lfo.frequency.value = 5.5; lg.gain.value = 7; lfo.connect(lg); lg.connect(o.detune);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.5, t + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (i === 2 ? 1.6 : 0.5));
        o.connect(g); g.connect(out);
        o.start(t); lfo.start(t); o.stop(t + 1.7); lfo.stop(t + 1.7);
      });
    });
  }
  function lightSound() {
    var c = audio(); if (!c) return;
    /* warm welcome back: soft major chimes (C, E, G) over a gentle glow */
    var out = c.createGain(); out.gain.value = 0.2; out.connect(c.destination); echo(c, out);
    var t0 = c.currentTime + 0.02;
    [261.6, 392].forEach(function (f) {            // the glow underneath
      var o = c.createOscillator(), g = c.createGain();
      o.type = "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.12, t0 + 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.2);
      o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 2.3);
    });
    [523.3, 659.3, 784, 1046.5].forEach(function (f, i) {   // ling, ling, ling... ling
      var t = t0 + i * 0.18;
      [[1, 0.5], [2, 0.12], [3, 0.04]].forEach(function (p) {
        var o = c.createOscillator(), g = c.createGain();
        o.type = "sine"; o.frequency.value = f * p[0];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(p[1], t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
        o.connect(g); g.connect(out); o.start(t); o.stop(t + 1.7);
      });
    });
  }

  function flip() {
    if (busy) return;
    busy = true;
    var to = side() === "dark" ? "light" : "dark";
    /* with sound cues on (audio-cues.js), the cue plays instead, so the two don't stack */
    var cues = window.PrologicAudioCues && window.PrologicAudioCues.enabled && window.PrologicAudioCues.enabled();
    if (soundOn() && !cues) { if (to === "dark") darkSound(); else lightSound(); }
    if (history.replaceState) history.replaceState(null, "", to === "dark" ? "#dark" : location.pathname + location.search);
    /* the same heart clip as the archive's switch (heart-flip.js): forward going dark, reversed coming back */
    if (window.PrologicHeartFlip) { PrologicHeartFlip.play(to === "dark", function () { apply(to); }, function () { busy = false; }); return; }
    apply(to); busy = false;
  }

  function paintSound() {
    var on = soundOn();
    document.querySelectorAll("[data-flip-sound]").forEach(function (b) {
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.setAttribute("aria-label", on ? "Sound on: tap to mute the flip" : "Sound off: tap to hear the flip");
      b.classList.toggle("is-off", !on);
    });
  }

  function need() {
    if (window.PrologicHeartFlip || document.querySelector('script[src*="heart-flip.js"]')) return;
    var x = document.createElement("script"); x.src = "/assets/heart-flip.js?v=1207g"; document.head.appendChild(x);
  }
  function init() {
    need();
    apply(location.hash === "#dark" ? "dark" : "light");
    document.querySelectorAll("[data-flip]").forEach(function (b) { b.addEventListener("click", flip); });
    document.querySelectorAll("[data-flip-sound]").forEach(function (b) { b.addEventListener("click", function () { setSound(!soundOn()); }); });
    paintSound();
    var top = document.querySelector(".flip-top"), fl = document.querySelector(".flip-float");
    if (top && fl && "IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { fl.classList.toggle("is-shown", !e.isIntersecting); });
      }).observe(top);
    } else if (fl) { fl.classList.add("is-shown"); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
