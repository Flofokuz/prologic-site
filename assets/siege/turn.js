/* Two cuts of one film, wide and tall, same length and same sound. When the screen turns, the other cut carries on
   from the same moment. One video element does both, so full screen and the sound keep going. Nothing is sent anywhere. */
(function () {
  document.querySelectorAll('video[data-wide][data-tall]').forEach(function (v) {
    var box = v.parentNode, btn = box.querySelector('button'), mq = matchMedia('(orientation:portrait)'), now = '', job = 0;
    var hold = document.createElement('canvas');
    hold.setAttribute('aria-hidden', 'true'); box.insertBefore(hold, v.nextSibling);
    function set(k) {
      now = k; box.className = 'turn ' + k;
      v.poster = v.getAttribute('data-poster-' + k);
      btn.textContent = k === 'tall' ? 'Watch it wide' : 'Watch it tall';
    }
    function go(k) {
      if (k === now) return;
      var my = ++job, at = v.currentTime, going = !v.paused && !v.ended, fresh = at === 0 && !going, rate = v.playbackRate;
      if (v._at !== undefined) { at = v._at; going = v._go; fresh = false; }
      /* keep the last picture up while the other cut gets ready */
      if (!fresh && v.readyState > 1) { try { hold.width = v.videoWidth; hold.height = v.videoHeight; hold.getContext('2d').drawImage(v, 0, 0); hold.className = 'on'; } catch (e) {} }
      set(k); v.src = v.getAttribute('data-' + k);
      if (fresh) { v.load(); return; }
      v._at = at; v._go = going; v.preload = 'auto';
      function clear() { if (my !== job) return; hold.className = ''; delete v._at; delete v._go; }
      v.addEventListener('loadedmetadata', function f() {
        v.removeEventListener('loadedmetadata', f); if (my !== job) return;
        v.playbackRate = rate; v.currentTime = Math.min(at, v.duration - .05);
        v.addEventListener('seeked', function s() {
          v.removeEventListener('seeked', s); if (my !== job) return; clear();
        });
        if (going) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      });
      v.load();
      if (going) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      setTimeout(clear, 6000);
    }
    function turned() { var on = !v.paused; go(mq.matches ? 'tall' : 'wide'); if (on && !document.fullscreenElement) setTimeout(function () { v.scrollIntoView({ block: 'center' }); }, 250); }
    btn.hidden = false;
    btn.addEventListener('click', function () { go(now === 'tall' ? 'wide' : 'tall'); });
    if (mq.addEventListener) mq.addEventListener('change', turned); else mq.addListener(turned);
    set(mq.matches ? 'tall' : 'wide'); v.src = v.getAttribute('data-' + now);
  });
})();
