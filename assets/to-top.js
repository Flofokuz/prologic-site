/* =====================================================================
   BACK TO TOP: one button beside the Offers corner, on every long page.
   ---------------------------------------------------------------------
   • Sits right of the Offers tab, or right of the open Offers card.
     On phones with the card open it takes the row under the card.
     A page with no Offers gets it alone in the bottom-left corner.
   • Shows once a visitor has scrolled down, and only on long pages.
   • Loaded on every page by site-nav.js. Tools and games have their own
     frame, so they carry the script line themselves.
   • The site check (_tools/check_site.py) fails if a page loses it.
   ===================================================================== */
(function () {
  "use strict";
  if (window.PrologicToTop) return;
  window.PrologicToTop = true;
  var reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  var CSS =
    ".to-top{position:fixed;left:16px;bottom:16px;z-index:58;display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:9px 14px;box-sizing:border-box;border-radius:999px;border:2px solid #fefc8f;background:#0b0b0b;color:#fefc8f;font:600 14px/1 Oswald,system-ui,sans-serif;letter-spacing:.04em;white-space:nowrap;cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.5);opacity:0;visibility:hidden;transform:translateY(10px);transition:opacity .3s ease,transform .3s ease,visibility 0s linear .3s}" +
    ".to-top.on{opacity:1;visibility:visible;transform:none;transition:opacity .3s ease,transform .3s ease,visibility 0s}" +
    ".to-top:hover,.to-top:focus-visible{background:#fefc8f;color:#000;outline:none}" +
    /* phones: the row is shared with Offers and My list, so the words shorten (screen readers still hear "Back to top") */
    ".to-top .tt-s{display:none}@media (max-width:640px){.to-top .tt-l{display:none}.to-top .tt-s{display:inline}.to-top{padding:9px 11px}body.ql-lift .to-top{bottom:78px}}" +
    "@media (max-width:379px){.to-top .tt-w{display:none}.to-top{padding:9px 12px}}" +
    /* tablets with the Offers card open: just the arrow, so it clears the sections button */
    "@media (min-width:761px) and (max-width:1000px){body.sc-open .to-top .tt-w{display:none}}" +
    /* a guided walk's panel owns the bottom of smaller screens while it's open */
    "@media (max-width:1239px){body.pl-on .to-top{display:none}}" +
    "@media (prefers-reduced-motion:reduce){.to-top{transition:none}}" +
    "@media print{.to-top{display:none!important}}";

  function build() {
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    var b = document.createElement("button");
    b.type = "button"; b.className = "to-top"; b.setAttribute("data-noref", ""); b.setAttribute("aria-label", "Back to top");
    b.innerHTML = '<span aria-hidden="true">&uarr;</span><span class="tt-w" aria-hidden="true"><span class="tt-l">Back to top</span><span class="tt-s">Top</span></span>';
    document.body.appendChild(b);

    function place() {
      var tab = document.querySelector(".sc-tab.sc-show"), box = document.querySelector(".sc-box:not(.sc-off)"), left = 16, r;
      if (box) { r = box.getBoundingClientRect(); if (window.innerWidth > 760) left = r.right + 8; }
      else if (tab) { r = tab.getBoundingClientRect(); if (r.width) left = r.right + 8; }
      b.style.left = Math.round(left) + "px";
    }
    var ticking = false;
    function update() {
      ticking = false;
      var h = window.innerHeight, y = window.pageYOffset || 0;
      var on = document.documentElement.scrollHeight > h * 1.6 && y > h * 0.6;
      if (on) place();
      b.classList.toggle("on", on);
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("prologic:offers", place);   /* showcase.js says when the card opens or closes */
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place, function () {});

    b.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
      if (history.replaceState && location.hash) history.replaceState(null, "", location.pathname + location.search);
      /* move the keyboard and screen reader spot up too */
      var t = document.getElementById("main") || document.querySelector("main") || document.querySelector("h1");
      if (!t) return;
      if (!t.hasAttribute("tabindex")) { t.setAttribute("tabindex", "-1"); t.addEventListener("blur", function un() { t.removeAttribute("tabindex"); t.removeEventListener("blur", un); }); }
      t.focus({ preventScroll: true });
    });
    update();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
