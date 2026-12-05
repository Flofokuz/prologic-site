/* Heart beacons that scrub with scroll.
   Markup:  <canvas class="heart-scrub" data-frames="/assets/beacons/cultivated/" data-count="30"
                    role="img" aria-label="The Cultivated Heart"></canvas>
   Frame 0 shows as the canvas enters at the bottom of the screen, the last frame as it
   leaves at the top. Scrolling down plays it forward, scrolling up plays it back.
   Frames preload; drawing happens once per animation frame, not on every scroll event.
   Sharp on retina screens. Reduced-motion visitors get one still frame. */
(function(){
  "use strict";
  var reduce = false; /* the hearts play for everyone, by Prince's call (ignores the reduced-motion setting) */
  var items = [];
  var queued = false;

  function pad(n){ return ("00" + n).slice(-3); }

  function setup(c){
    var base = c.getAttribute("data-frames"), n = +c.getAttribute("data-count") || 30;
    var it = { c:c, ctx:c.getContext("2d"), n:n, imgs:[], shown:-1, w:0, h:0 };
    for(var i=0;i<n;i++){
      /* reduced motion: load only the one still frame it will show */
      if(reduce && i !== Math.floor(n / 2)){ it.imgs.push(null); continue; }
      var im = new Image(); im.decoding = "async";
      im.onload = function(){ if(!it.w){ it.w = this.naturalWidth; it.h = this.naturalHeight; size(it); } it.shown = -1; request(); };
      im.src = base + pad(i) + ".webp";
      it.imgs.push(im);
    }
    items.push(it);
  }

  function size(it){
    if(!it.w) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 3);
    var cssW = it.c.clientWidth || it.w;
    it.c.style.aspectRatio = it.w + " / " + it.h;
    var cssH = cssW * it.h / it.w;
    var W = Math.round(cssW * dpr), H = Math.round(cssH * dpr);
    if(it.c.width !== W || it.c.height !== H){ it.c.width = W; it.c.height = H; it.shown = -1; }
  }

  function frameFor(it){
    if(reduce) return Math.floor(it.n / 2);
    var r = it.c.getBoundingClientRect(), vh = window.innerHeight || document.documentElement.clientHeight;
    var p = (vh - r.top) / (vh + r.height);          /* 0 entering at the bottom, 1 leaving at the top */
    p = p < 0 ? 0 : p > 1 ? 1 : p;
    return Math.round(p * (it.n - 1));
  }

  function draw(){
    queued = false;
    for(var k=0;k<items.length;k++){
      var it = items[k]; if(!it.w) continue;
      var f = frameFor(it);
      /* if that frame isn't loaded yet, use the nearest one that is */
      var im = null;
      for(var d=0; d<it.n && !im; d++){
        var a = it.imgs[f-d], b = it.imgs[f+d];
        if(a && a.complete && a.naturalWidth){ im = a; f = f-d; }
        else if(b && b.complete && b.naturalWidth){ im = b; f = f+d; }
      }
      if(!im || f === it.shown) continue;
      it.ctx.drawImage(im, 0, 0, it.c.width, it.c.height);
      it.shown = f; it.c.setAttribute("data-frame", f);
    }
  }

  function request(){ if(!queued){ queued = true; requestAnimationFrame(draw); } }

  function start(){
    Array.prototype.forEach.call(document.querySelectorAll("canvas.heart-scrub"), setup);
    if(!reduce) window.addEventListener("scroll", request, { passive:true });
    window.addEventListener("resize", function(){ items.forEach(size); request(); });
    request();
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
