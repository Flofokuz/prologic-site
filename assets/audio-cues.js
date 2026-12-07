/**
 * Prologic Strategies — Accessible Web Audio UI Cue Synthesizer
 * Target: prologicstrategies.com (Zero external audio files, -16 to -14 LUFS)
 *
 * Sound cues are an accessibility option for people who navigate by ear.
 * OFF by default. The "Sound cues" button in the top bar turns them on, and
 * the choice is remembered on this device (localStorage "prologic.cues").
 *
 * When on:
 *   Forward  (rising)  - something turns on or opens, and the Role / light side.
 *   Reverse  (falling) - something turns off or closes, and the Ruse / dark side.
 *   Bypass   (click)   - following a link, or pressing a plain button.
 *   Intro    (swell)   - the front door intro. Under reduced motion it becomes the click.
 *
 * Mapping hooks a page can use (all optional):
 *   data-cue="forward|reverse|bypass|intro|none"  fixed cue for that control
 *   data-cue-ruse  on a switch whose pressed/checked state means the Ruse side
 *   [data-flip]    the Role/Ruse flip buttons (handled automatically)
 *
 * Patches come from the Sound Cue Studio export (Forward, Reverse, Intro, Bypass).
 * To undo the whole feature: remove the audio-cues.js line from site-nav.js and index.html.
 */
const PrologicAudioCues = (() => {
  let ctx = null;
  let master = null;
  let noiseBuf = null;
  const KEY = "prologic.cues";
  let muted = true;
  try { muted = localStorage.getItem(KEY) !== "on"; } catch (e) { muted = true; }

  const CUES = {
  "forward": {
    "id": "forward",
    "name": "Forward Activation",
    "waveform": "triangle",
    "octave": 4,
    "detune": 0,
    "attack": 0.014,
    "decay": 0.22,
    "sustain": 28,
    "release": 0.34,
    "contour": "rising-triad",
    "cutoffStart": 1800,
    "cutoffEnd": 4200,
    "q": 1.2,
    "shimmer": 18,
    "volume": 46,
    "noteGap": 0.11,
    "cueTotal": 0.78
  },
  "reverse": {
    "id": "reverse",
    "name": "Reverse Deactivation",
    "waveform": "sine",
    "octave": 4,
    "detune": -4,
    "attack": 0.012,
    "decay": 0.21,
    "sustain": 20,
    "release": 0.31,
    "contour": "falling-fifth",
    "cutoffStart": 1500,
    "cutoffEnd": 350,
    "q": 1.4,
    "shimmer": 6,
    "volume": 42,
    "noteGap": 0.14,
    "cueTotal": 0.72
  },
  "intro": {
    "id": "intro",
    "name": "Intro Swell",
    "waveform": "triangle",
    "octave": 4,
    "detune": 4,
    "attack": 0.18,
    "decay": 0.34,
    "sustain": 48,
    "release": 0.45,
    "contour": "rising-fifth",
    "cutoffStart": 900,
    "cutoffEnd": 3100,
    "q": 1,
    "shimmer": 14,
    "volume": 44,
    "noteGap": 0.16,
    "cueTotal": 1.05
  },
  "bypass": {
    "id": "bypass",
    "name": "Bypass Click",
    "waveform": "sine",
    "octave": 4,
    "detune": 0,
    "attack": 0.004,
    "decay": 0.055,
    "sustain": 0,
    "release": 0.075,
    "contour": "single-click",
    "cutoffStart": 1400,
    "cutoffEnd": 650,
    "q": 0.9,
    "shimmer": 12,
    "volume": 38,
    "noteGap": 0,
    "cueTotal": 0.14
  }
};

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function semiToHz(semi, octave, detune) {
    const midi = (octave + 1) * 12 + semi;
    return 440 * Math.pow(2, (midi - 69 + (detune || 0) / 100) / 12);
  }

  function contourIntervals(contour) {
    if (contour === 'rising-triad') return [0, 7, 14];
    if (contour === 'falling-fifth') return [7, 0];
    if (contour === 'rising-fifth') return [0, 7];
    return [4];
  }

  let lastAt = 0;
  function play(name = 'forward') {
    if (muted) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches && name === 'intro') {
      name = 'bypass'; // Gentle fallback under reduced-motion preference
    }
    const patch = CUES[name] || CUES.forward;
    if (!patch || !ensureContext()) return;
    /* one cue at a time: a second cue within 60ms (one press reaching two handlers) is dropped */
    const stamp = Date.now();
    if (stamp - lastAt < 60) return;
    lastAt = stamp;

    const volGain = patch.volume <= 0 ? 0 : Math.pow(patch.volume / 100, 1.8) * 0.55;
    master.gain.setTargetAtTime(volGain, ctx.currentTime, 0.01);

    const now = ctx.currentTime + 0.01;
    const intervals = contourIntervals(patch.contour);
    const gap = intervals.length > 1 ? (patch.contour === 'rising-triad' ? 0.11 : 0.14) : 0;

    if (patch.shimmer > 0 && noiseBuf) {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      const rising = patch.contour === 'rising-triad' || patch.contour === 'rising-fifth';
      bp.type = rising ? 'highpass' : 'bandpass';
      bp.frequency.setValueAtTime(rising ? 2600 : 1100, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.linearRampToValueAtTime((patch.shimmer / 100) * 0.28, now + 0.012);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(master);
      src.start(now);
      src.stop(now + 0.4);
    }

    intervals.forEach((semi, idx) => {
      const t = now + idx * gap;
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const env = ctx.createGain();

      osc.type = patch.waveform;
      osc.frequency.setValueAtTime(semiToHz(semi, patch.octave, patch.detune), t);

      flt.type = 'lowpass';
      flt.Q.setValueAtTime(patch.q, t);
      flt.frequency.setValueAtTime(Math.max(120, patch.cutoffStart), t);
      flt.frequency.exponentialRampToValueAtTime(
        Math.max(120, patch.cutoffEnd),
        t + Math.max(0.05, patch.attack + patch.decay)
      );

      const peak = 0.72;
      const sus = Math.max(0.0001, (patch.sustain / 100) * peak);
      const relStart = t + patch.attack + patch.decay + 0.03;

      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(peak, t + Math.max(0.002, patch.attack));
      env.gain.exponentialRampToValueAtTime(sus, t + Math.max(0.002, patch.attack) + Math.max(0.015, patch.decay));
      env.gain.setValueAtTime(sus, relStart);
      env.gain.exponentialRampToValueAtTime(0.0001, relStart + Math.max(0.02, patch.release));

      osc.connect(flt);
      flt.connect(env);
      env.connect(master);
      osc.start(t);
      osc.stop(relStart + Math.max(0.02, patch.release) + 0.03);
    });
  }

  /* ---------- the on/off option ---------- */
  function enabled() { return !muted; }
  function paint() {
    document.querySelectorAll("[data-cues-toggle]").forEach((b) => {
      b.setAttribute("aria-pressed", muted ? "false" : "true");
      const st = b.querySelector(".cue-st");
      if (st) st.textContent = muted ? "off" : "on";
    });
  }
  function say(text) {
    let live = document.getElementById("cues-live");
    if (!live) {
      live = document.createElement("p");
      live.id = "cues-live";
      live.setAttribute("aria-live", "polite");
      live.style.cssText = "position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0";
      (document.body || document.documentElement).appendChild(live);
    }
    live.textContent = "";
    /* after the cue, so the chime and the speech don't land on top of each other */
    setTimeout(() => { live.textContent = text; }, 450);
  }
  function setEnabled(on, announce) {
    on = Boolean(on);
    if (!on && !muted) play('reverse'); // the closing cue plays before the sound goes quiet
    muted = !on;
    try { localStorage.setItem(KEY, on ? "on" : "off"); } catch (e) {}
    if (on) play('forward');
    paint();
    if (announce) say(on ? "Sound cues on. Links click, things that open or turn on rise, things that close or turn off fall." : "Sound cues off.");
  }

  /* ---------- which cue a press gets ---------- */
  const reduce = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function stateOf(el) {
    const v = el.getAttribute("aria-pressed") || el.getAttribute("aria-checked") || el.getAttribute("aria-expanded");
    return v === "true" ? true : v === "false" ? false : null;
  }
  function onClick(e) {
    if (muted) return;
    const t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    if (t.closest("[data-cues-toggle]")) return;        // the toggle makes its own sound
    if (t.closest("input, select, textarea, label")) return; // form fields are handled on change
    const el = t.closest("a[href], button, summary, [role=button], [role=switch], [role=tab], [role=menuitem]");
    if (!el || el.disabled || el.getAttribute("aria-disabled") === "true") return;

    const fixed = el.getAttribute("data-cue");
    if (fixed) { if (fixed !== "none") play(fixed); return; }

    /* The Role/Ruse flip: going to the Ruse (dark) side falls, coming back to the Role side rises. */
    if (el.hasAttribute("data-flip")) {
      if (window.PrologicHeartFlip && window.PrologicHeartFlip.busy && window.PrologicHeartFlip.busy()) return;
      const dark = document.documentElement.getAttribute("data-flip-side") === "dark";
      play(dark ? 'forward' : 'reverse');
      return;
    }

    /* Toggles: read the state once the page has handled the press. */
    if (el.matches("[aria-pressed], [aria-checked], [aria-expanded], summary, [role=tab]")) {
      const before = el.tagName === "SUMMARY" ? !!(el.parentElement && el.parentElement.open) : stateOf(el);
      setTimeout(() => {
        let after = el.tagName === "SUMMARY" ? !!(el.parentElement && el.parentElement.open) : stateOf(el);
        if (el.getAttribute("role") === "tab") { play('bypass'); return; }
        /* a switch that waits for an animation before it changes: it is heading to the other state */
        if (after === before && before !== null && (el.getAttribute("role") === "switch" || el.hasAttribute("data-cue-ruse"))) after = !before;
        if (after === null || after === before && !el.hasAttribute("aria-pressed")) { play('bypass'); return; }
        if (el.hasAttribute("data-cue-ruse")) after = !after; // pressed means the Ruse side
        play(after ? 'forward' : 'reverse');
      }, 0);
      return;
    }

    play('bypass');
  }

  function onChange(e) {
    if (muted) return;
    const el = e.target;
    if (!el || !el.matches) return;
    const fixed = el.getAttribute("data-cue");
    if (fixed) { if (fixed !== "none") play(fixed); return; }
    if (el.matches("input[type=checkbox]")) play(el.checked ? 'forward' : 'reverse');
    else if (el.matches("input[type=radio], select")) play('bypass');
  }

  /* A link that leaves the page: hold it for the click to finish, so the cue isn't cut off. */
  function onNavigate(e) {
    if (muted || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || a.hasAttribute("download") || (a.target && a.target !== "_self")) return;
    if (a.getAttribute("data-cue") === "none") return;
    let u;
    try { u = new URL(a.getAttribute("href"), location.href); } catch (_) { return; }
    if (!/^https?:$/.test(u.protocol)) return;
    const samePage = u.origin === location.origin && u.pathname === location.pathname && u.search === location.search && u.hash;
    if (samePage) return;
    e.preventDefault();
    setTimeout(() => { location.assign(u.href); }, 170);
  }

  function init() {
    paint();
  }
  document.addEventListener("click", (e) => {
    const b = e.target && e.target.closest ? e.target.closest("[data-cues-toggle]") : null;
    if (b) { e.preventDefault(); setEnabled(muted, true); }
  });
  document.addEventListener("click", onClick, true);
  document.addEventListener("change", onChange, true);
  window.addEventListener("click", onNavigate);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();

  return {
    play,
    setMuted(next) { muted = Boolean(next); paint(); },
    isMuted() { return muted; },
    enabled,
    setEnabled,
    paint,
    /** cue(name): play a named cue if the visitor has sound cues on. */
    cue(name) { play(name); },
    reduce,
  /**
   * Bind an accessible toggle button on prologicstrategies.com
   * Plays Forward on activation (aria-pressed="true") and Reverse on close.
   */
  bindToggle(buttonEl, liveRegionEl) {
    if (!buttonEl) return;
    buttonEl.addEventListener('click', () => {
      const next = buttonEl.getAttribute('aria-pressed') !== 'true';
      buttonEl.setAttribute('aria-pressed', String(next));
      this.play(next ? 'forward' : 'reverse');
      if (liveRegionEl) {
        liveRegionEl.textContent = next ? 'Prologic mode activated' : 'Prologic mode closed';
      }
    });
  }
  };
})();
window.PrologicAudioCues = PrologicAudioCues;
