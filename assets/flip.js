/* =====================================================================
   THE FLIP: switch a page between its light side and its dark side.
   ---------------------------------------------------------------------
   • Any button with data-flip flips the page. Put one at the top of
     the page (it scrolls away with the page). A second one, .flip-float,
     floats at the bottom center and only shows once the top one has
     scrolled out of view.
   • The flip: tiles build up over the screen, the side changes behind
     them, then the tiles crumble away. No flashes.
   • Sound: an eerie low "do do do" going dark, bright "ling ling ling"
     coming back. Made in the browser, no sound files. The speaker
     button (data-flip-sound) mutes it; the choice is remembered.
   • Each side is any element with data-side="light" or data-side="dark".
     The page opens on the light side, or the dark side with #dark.
   • Reduced motion: a quick fade instead of the tiles.
   ===================================================================== */
(function () {
  "use strict";
  var root = document.documentElement;
  var KEY = "prologic.flip.sound";
  var reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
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
    if (live) live.textContent = "Showing the " + s + " side.";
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

  /* ---------- the tiles ---------- */
  function tiles(to, done) {
    var cols = window.innerWidth < 700 ? 6 : 10, rows = window.innerWidth < 700 ? 9 : 6;
    var wrap = document.createElement("div");
    wrap.className = "flip-tiles flip-to-" + to;
    wrap.style.gridTemplateColumns = "repeat(" + cols + ",1fr)";
    wrap.style.gridTemplateRows = "repeat(" + rows + ",1fr)";
    var list = [];
    for (var i = 0; i < cols * rows; i++) {
      var t = document.createElement("i");
      var r = Math.floor(i / cols);
      t.style.setProperty("--d", (r * 55 + Math.random() * 160) + "ms");
      t.style.setProperty("--x", (Math.random() * 60 - 30) + "px");
      t.style.setProperty("--r", (Math.random() * 50 - 25) + "deg");
      wrap.appendChild(t); list.push(t);
    }
    document.body.appendChild(wrap);
    requestAnimationFrame(function () {
      wrap.classList.add("flip-build");
      setTimeout(function () {
        done();
        wrap.classList.remove("flip-build");
        wrap.classList.add("flip-crumble");
        list.forEach(function (t) { t.style.setProperty("--d", (Math.random() * 420) + "ms"); });
        setTimeout(function () { wrap.remove(); busy = false; }, 1500);
      }, rows * 55 + 160 + 520);
    });
  }

  function flip() {
    if (busy) return;
    busy = true;
    var to = side() === "dark" ? "light" : "dark";
    if (soundOn()) { if (to === "dark") darkSound(); else lightSound(); }
    if (history.replaceState) history.replaceState(null, "", to === "dark" ? "#dark" : location.pathname + location.search);
    if (reduce) {
      document.body.classList.add("flip-fade");
      setTimeout(function () { apply(to); document.body.classList.remove("flip-fade"); busy = false; }, 250);
      return;
    }
    tiles(to, function () { apply(to); });
  }

  function paintSound() {
    var on = soundOn();
    document.querySelectorAll("[data-flip-sound]").forEach(function (b) {
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.setAttribute("aria-label", on ? "Sound on: tap to mute the flip" : "Sound off: tap to hear the flip");
      b.classList.toggle("is-off", !on);
    });
  }

  function init() {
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
