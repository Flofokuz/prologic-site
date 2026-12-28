/* =====================================================================
   COMMISSIONS: blue-pencil pins on every piece of art still open for
   commission.
   ---------------------------------------------------------------------
   • Non-photo blue (#a4dded) is the comic artist's sketch pencil: the
     color of "not inked yet". Every placeholder piece gets a blue border
     and a blue pin, so it never passes as finished or human-made work.
   • The pin sits top LEFT so it never collides with the Quest Log pin
     (top right, gold). Hover, focus or tap it: a tip shows the piece's
     name and commission status, with a link to /network/commissions/.
   • ONE LIST below runs the whole system: the pins across the site AND
     the gallery on /network/commissions/. When an artist's piece goes live,
     change that entry's status to "done" and add the artist's name.
     "done" pieces get no blue: they're finished.
       status: "open"     open for commission (blue pin + border)
               "claimed"  an artist is on it (blue pin, says who)
               "done"     the artist's work is live (no blue, credited)
   ===================================================================== */
(function () {
  if (window.Commissions) return;

  var BLUE = '#a4dded';
  var PAGE = '/network/commissions/';

  /* where: the page it lives on ("" = a page that isn't built yet) */
  var PIECES = [
    { id: 'six-doors',      file: '/assets/banner.webp',                  name: 'The Six Doors',              where: '/home/',        place: 'Home banner' },
    { id: 'mirror',         file: '/assets/about-banner.webp',            name: 'The Mirror',                 where: '/network/team/flofokuz/',       place: 'About banner' },
    { id: 'quest-board',    file: '/assets/quest-banner.webp',            name: 'The Campus Quest Board',     where: '/gameplan/quest-board/',      place: 'Quest Board banner' },
    { id: 'studio',         file: '/assets/show-banner.webp',             name: 'The Studio',                 where: '/network/xtra-hype/',    place: 'Xtra Hype show banner' },
    { id: 'proving-ground', file: '/assets/banners/proving-ground.webp',  name: 'The Proving Ground',         where: '/gameplan/ground-level/join-the-team/', place: 'Ground Level banner' },
    { id: 'big-steps',      file: '/assets/banners/big-steps.webp',       name: 'The Big Steps',              where: '/gameplan/ground-level/pocket/',     place: 'Big Steps banner' },
    { id: 'porter',         file: '/assets/banners/porter.webp',          name: 'The Porter at The Portal',   where: '/gameplan/ground-level/pocket/',     place: 'The Portal, on The Big Steps' },
    { id: 'hall-of-allies', file: '/assets/banners/hall-of-allies.webp',  name: 'The Hall of Allies',         where: '/network/team/',        place: 'Network banner' },
    { id: 'crossroads',     file: '/assets/banners/crossroads.webp',      name: 'The Crossroads Inn',         where: '',              place: 'The Crossroads (home page)' },
    { id: 'criers-tower',   file: '/assets/banners/criers-tower.webp',    name: "The Crier's Tower",          where: '',              place: 'The Show, in The Network' },
    { id: 'criers-stage',   file: '/assets/banners/criers-tower-stage.webp', name: "The Crier's Tower Stage", where: '',              place: 'The Show, in The Network' },
    { id: 'empty-throne',   file: '/assets/banners/empty-throne.webp',    name: 'The Hall of the Empty Throne', where: '/study/hall/',   place: 'Hall of the Empty Throne banner' },
    { id: 'feeding-hall',   file: '/assets/banners/feeding-hall.webp',    name: 'The Feeding Hall',           where: '/study/hall/',   place: 'Hall of the Empty Throne banner, Feeding side' },
    { id: 'feeding-hall-full', file: '/assets/banners/feeding-hall-full.webp', name: 'The Feeding Hall, full hall', where: '',         place: 'The Study' },
    { id: 'switch-heart',   file: '/assets/hearts/heart-cultivated.webp', name: 'The Switch Heart (Cultivated / Corrupted)', where: '/study/hall/', place: 'Hall of the Empty Throne, plays when the switch flips' },
    { id: 'empty-throne-full', file: '/assets/banners/empty-throne-full.webp', name: 'The Empty Throne, full hall', where: '',       place: 'The Study' },
    { id: 'weave-lab',      file: '/assets/banners/weave-lab.webp',       name: 'The Weave Lab',              where: '',              place: 'The Workshop' },
    { id: 'courier',        file: '/assets/courier-banner.webp',          name: 'The Courier',                where: '',              place: 'Emails and the Pull Up page' },
    /* the Round Table emblems: both sides of all eight offices, and the two crests */
    { id: 'emblem-steward-light', file: '/assets/offices/steward-light.jpg', name: 'The Steward emblem, light side', where: '/study/hall/offices/steward/', place: 'Round Table office' },
    { id: 'emblem-steward-dark', file: '/assets/offices/steward-dark.jpg', name: 'The Steward emblem, dark side', where: '/study/hall/offices/steward/', place: 'Round Table office' },
    { id: 'emblem-settler-light', file: '/assets/offices/settler-light.jpg', name: 'The Settler emblem, light side', where: '/study/hall/offices/settler/', place: 'Round Table office' },
    { id: 'emblem-settler-dark', file: '/assets/offices/settler-dark.jpg', name: 'The Settler emblem, dark side', where: '/study/hall/offices/settler/', place: 'Round Table office' },
    { id: 'emblem-recordkeeper-light', file: '/assets/offices/recordkeeper-light.jpg', name: 'The Recordkeeper emblem, light side', where: '/study/hall/offices/recordkeeper/', place: 'Round Table office' },
    { id: 'emblem-recordkeeper-dark', file: '/assets/offices/recordkeeper-dark.jpg', name: 'The Recordkeeper emblem, dark side', where: '/study/hall/offices/recordkeeper/', place: 'Round Table office' },
    { id: 'emblem-checker-light', file: '/assets/offices/checker-light.jpg', name: 'The Checker emblem, light side', where: '/study/hall/offices/checker/', place: 'Round Table office' },
    { id: 'emblem-checker-dark', file: '/assets/offices/checker-dark.jpg', name: 'The Checker emblem, dark side', where: '/study/hall/offices/checker/', place: 'Round Table office' },
    { id: 'emblem-monitor-light', file: '/assets/offices/monitor-light.jpg', name: 'The Monitor emblem, light side', where: '/study/hall/offices/monitor/', place: 'Round Table office' },
    { id: 'emblem-monitor-dark', file: '/assets/offices/monitor-dark.jpg', name: 'The Monitor emblem, dark side', where: '/study/hall/offices/monitor/', place: 'Round Table office' },
    { id: 'emblem-ombud-light', file: '/assets/offices/ombud-light.jpg', name: 'The Ombud emblem, light side', where: '/study/hall/offices/ombud/', place: 'Round Table office' },
    { id: 'emblem-ombud-dark', file: '/assets/offices/ombud-dark.jpg', name: 'The Ombud emblem, dark side', where: '/study/hall/offices/ombud/', place: 'Round Table office' },
    { id: 'emblem-peacekeeper-light', file: '/assets/offices/peacekeeper-light.jpg', name: 'The Peacekeeper emblem, light side', where: '/study/hall/offices/peacekeeper/', place: 'Round Table office' },
    { id: 'emblem-peacekeeper-dark', file: '/assets/offices/peacekeeper-dark.jpg', name: 'The Peacekeeper emblem, dark side', where: '/study/hall/offices/peacekeeper/', place: 'Round Table office' },
    { id: 'emblem-breaker-light', file: '/assets/offices/breaker-light.jpg', name: 'The Breaker emblem, light side', where: '/study/hall/offices/breaker/', place: 'Round Table office' },
    { id: 'emblem-breaker-dark', file: '/assets/offices/breaker-dark.jpg', name: 'The Breaker emblem, dark side', where: '/study/hall/offices/breaker/', place: 'Round Table office' },
    { id: 'crest-role', file: '/assets/offices/throne-light.jpg', name: 'Knowledge of the Role crest', where: '/study/hall/empty-throne/', place: 'The Empty Throne, light side' },
    { id: 'crest-ruse', file: '/assets/offices/throne-dark.jpg', name: 'Knowledge of the Ruse crest', where: '/study/hall/empty-throne/', place: 'The Empty Throne, dark side' }
  ];
  PIECES.forEach(function (p) { p.status = p.status || 'open'; });

  var STATUS = {
    open:    'Open for commission',
    claimed: 'Claimed, an artist is on it',
    done:    'Commissioned'
  };

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pathOf(url) {
    try { return new URL(url, location.href).pathname; } catch (e) { return ''; }
  }
  function findPiece(url) {
    var p = pathOf(url);
    if (!p) return null;
    for (var i = 0; i < PIECES.length; i++) if (PIECES[i].file === p) return PIECES[i];
    return null;
  }
  function bgUrl(s) {
    var m = s && s.match(/url\(["']?([^"')]+)["']?\)/);
    return m ? m[1] : '';
  }
  function statusLine(p) {
    return p.status === 'claimed' && p.artist ? 'Claimed by ' + p.artist : STATUS[p.status];
  }

  /* ---------- styles ---------- */
  var CSS =
    ':root{--sketch:' + BLUE + '}' +
    '.cm-frame{position:absolute;left:0;right:0;top:0;z-index:4;pointer-events:none;box-shadow:inset 0 0 0 4px var(--sketch)}' +
    /* Banner border: drawn BEHIND the page's title text (the text column sits at z-index 1 and comes later),
       above the art and its fade. Its bottom edge is snapped into clear space between lines (see fit()). */
    '.cm-frame.cm-banner{z-index:1;height:var(--cm-h,var(--bh))}' +
    '[data-cm]>.wrap{position:relative;z-index:1}' +
    /* Banner pin: its own small layer ABOVE the text, so it stays tappable */
    '.cm-pinbox{position:absolute;left:0;top:0;z-index:5;pointer-events:none}' +
    '.cm-pinbox:hover,.cm-pinbox:focus-within{z-index:8}' +
    '.cm-frame.cm-img{bottom:0;border-radius:inherit}' +
    '.cm-host{position:relative}.cm-hug{position:relative;display:inline-block;width:fit-content;max-width:100%;align-self:center}.cm-hug>img{display:block;max-width:100%}' +
    '.cm-pin{pointer-events:auto;position:absolute;top:12px;left:12px;z-index:5;display:inline-flex;align-items:center;gap:7px;height:36px;padding:0 13px 0 10px;border-radius:999px;border:2px solid #0b2a33;background:var(--sketch);color:#0b2a33;font:600 .78rem/1 Oswald,system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.45)}' +
    '.cm-pin svg{width:17px;height:17px;flex:none}' +
    '.cm-pin:hover{filter:brightness(1.06)}' +
    '.cm-pin:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
    '.cm-tip{position:absolute;top:56px;left:12px;z-index:6;pointer-events:auto;width:min(300px,calc(100vw - 48px));padding:14px 16px;border-radius:12px;background:#0b1417;border:2px solid var(--sketch);color:#e6f6fb;font:400 .95rem/1.45 system-ui,sans-serif;box-shadow:0 14px 30px rgba(0,0,0,.6);opacity:0;visibility:hidden;transform:translateY(-4px);transition:opacity .2s ease,transform .2s ease,visibility 0s linear .2s;text-align:left}' +
    '.cm-tip b{display:block;font:600 .74rem/1.2 Oswald,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--sketch);margin-bottom:4px}' +
    '.cm-tip .cm-name{display:block;font:400 1.15rem/1.2 "Playfair Display",Georgia,serif;color:#fff;margin-bottom:6px}' +
    '.cm-tip p{margin:0 0 10px}' +
    '.cm-tip a{display:inline-block;color:#0b2a33;background:var(--sketch);border-radius:8px;padding:8px 12px;font-weight:600;text-decoration:none}' +
    '.cm-tip a:hover{filter:brightness(1.08)}' +
    '.cm-wrap.open .cm-tip,.cm-wrap:hover .cm-tip,.cm-wrap:focus-within .cm-tip{opacity:1;visibility:visible;transform:none;transition:opacity .2s ease,transform .2s ease,visibility 0s}' +
    '@media (hover:none){.cm-wrap:hover:not(.open) .cm-tip{opacity:0;visibility:hidden}}' +
    '@media (prefers-reduced-motion:reduce){.cm-tip{transition:none}}' +
    '@media print{.cm-frame,.cm-pinbox{display:none!important}}';

  var PENCIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25zm17.7-10.2a1 1 0 0 0 0-1.42l-2.33-2.33a1 1 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>';

  /* ---------- the pin ---------- */
  /* Banner art: the border goes in FIRST (so the page's text column paints over it) and the pin goes
     in last, in its own small layer above everything. Art in an <img> or video: one frame holds both. */
  function placeBanner(host, p) {
    var border = document.createElement('div');
    border.className = 'cm-frame cm-banner';
    border.setAttribute('data-noref', '');
    border.setAttribute('aria-hidden', 'true');
    var box = pinFor(p, 'pinbox');
    box.className = 'cm-pinbox';
    host.insertBefore(border, host.firstChild);
    host.appendChild(box);
    BANNERS.push({ host: host, border: border });
    fit(host, border);
    if (window.ResizeObserver) new ResizeObserver(function () { refit(); }).observe(host);
  }

  /* Spacing around the banner's bottom edge. The border follows the art exactly; when its bottom
     line would run through a heading or a line of the lead text, the page's title block is moved
     the shorter way so the line falls in clear space:
       • nudged UP, when the crossed block is nearly above the line already (keeps a wordmark whole)
       • or the crossed block and everything after it is pushed DOWN below the line.
     Each title block (the small sign, the big heading, the lead paragraph) moves as one piece, so a
     heading is never split from itself. Runs on load, font load and resize, never while scrolling. */
  var PAD = 14;          // clear space kept between the border line and the nearest text
  var BANNERS = [];
  function rows(host) {
    var h = host.querySelector('h1');
    if (!h || h.closest('.cm-frame,.cm-pinbox')) return [];
    var box = h.parentElement;
    return Array.prototype.filter.call(box.children, function (el) {
      if (el.closest('.cm-frame,.cm-pinbox') || !/\S/.test(el.textContent)) return false;
      var r = el.getBoundingClientRect();
      return r.height > 0 && getComputedStyle(el).position !== 'absolute';
    });
  }
  function fit(host, border) {
    var art = parseFloat(getComputedStyle(host, '::before').height);
    if (!(art > 0)) return;
    border.style.height = Math.round(art) + 'px';
    // undo our last adjustment, then measure the page as its own CSS lays it out
    Array.prototype.forEach.call(host.querySelectorAll('[data-cm-shift]'), function (el) {
      el.style.marginTop = el.getAttribute('data-cm-was');
      el.removeAttribute('data-cm-shift'); el.removeAttribute('data-cm-was');
    });
    for (var pass = 0; pass < 3; pass++) {
      var list = rows(host); if (!list.length) return;
      var top = host.getBoundingClientRect().top, line = art, hit = -1, r;
      for (var i = 0; i < list.length; i++) {
        r = list[i].getBoundingClientRect();
        if (line > r.top - top - PAD + 1 && line < r.bottom - top + PAD - 1) { hit = i; break; }
      }
      if (hit < 0) return;
      var rh = list[hit].getBoundingClientRect(), first = list[0].getBoundingClientRect();
      var down = Math.ceil((line + PAD) - (rh.top - top));     // push the crossed block below the line
      var up = Math.ceil((rh.bottom - top) - (line - PAD));    // or lift the title so it ends above it
      var next = list[hit + 1] && list[hit + 1].getBoundingClientRect();
      var canLift = (first.top - top) - up >= art * 0.3 &&     // keep the title off the top of the art
        (!next || (next.top - top) - up >= line + PAD);        // and don't pull the next block onto the line
      if (canLift && up < down) shift(list[0], -up); else shift(list[hit], down);
    }
  }
  function shift(el, by) {
    var was = el.getAttribute('data-cm-was');
    if (was === null) { was = el.style.marginTop; el.setAttribute('data-cm-was', was); }
    var cur = parseFloat(getComputedStyle(el).marginTop) || 0;
    el.setAttribute('data-cm-shift', '');
    el.style.marginTop = Math.round(cur + by) + 'px';
  }
  var fitQueued = false;
  function refit() {
    if (fitQueued) return;
    fitQueued = true;
    requestAnimationFrame(function () {
      fitQueued = false;
      BANNERS.forEach(function (b) { if (b.host.isConnected) fit(b.host, b.border); });
    });
  }

  function pinFor(p, kind) {
    var f = document.createElement('div');
    f.className = 'cm-frame cm-' + kind;
    f.setAttribute('data-noref', '');
    var tipId = 'cm-tip-' + p.id + '-' + Math.random().toString(36).slice(2, 7);
    var who = p.status === 'done' ? '' : '<p>Sketched with AI so this world could open its doors now. It’s scaffolding, waiting for an artist’s ink.</p>';
    f.innerHTML =
      '<span class="cm-wrap">' +
        '<button type="button" class="cm-pin" aria-expanded="false" aria-controls="' + tipId + '">' + PENCIL + 'Placeholder</button>' +
        '<span class="cm-tip" id="' + tipId + '" role="note">' +
          '<b>' + esc(statusLine(p)) + '</b>' +
          '<span class="cm-name">' + esc(p.name) + '</span>' + who +
          '<a href="' + PAGE + '#' + p.id + '">See the commissions page</a>' +
        '</span>' +
      '</span>';
    var wrap = f.querySelector('.cm-wrap'), btn = f.querySelector('.cm-pin');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var on = !wrap.classList.contains('open');
      closeAll();
      wrap.classList.toggle('open', on);
      btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
    return f;
  }
  function closeAll() {
    Array.prototype.forEach.call(document.querySelectorAll('.cm-wrap.open'), function (w) {
      w.classList.remove('open');
      var b = w.querySelector('.cm-pin'); if (b) b.setAttribute('aria-expanded', 'false');
    });
  }

  /* ---------- find the art on this page ---------- */
  function scan() {
    if (location.pathname.indexOf(PAGE) === 0) return; // the gallery draws its own frames
    // banners painted behind a page head (::before background)
    Array.prototype.forEach.call(document.querySelectorAll('.page-head, .stage, [style*="--banner"]'), function (el) {
      if (el.hasAttribute('data-cm')) return;
      var url = bgUrl(getComputedStyle(el, '::before').backgroundImage);
      var p = url && findPiece(url);
      if (!p || p.status === 'done') return;
      el.setAttribute('data-cm', p.id);
      if (getComputedStyle(el).position === 'static') el.classList.add('cm-host');
      placeBanner(el, p);
    });
    // moving art (video) marks its piece with data-art
    Array.prototype.forEach.call(document.querySelectorAll('[data-art]'), function (el) {
      if (el.hasAttribute('data-cm')) return;
      var p = findPiece(el.getAttribute('data-art'));
      if (!p || p.status === 'done') return;
      el.setAttribute('data-cm', p.id);
      var host = el.parentElement;
      if (getComputedStyle(host).position === 'static') host.classList.add('cm-host');
      host.appendChild(pinFor(p, 'img'));
    });
    // art placed as an <img>
    Array.prototype.forEach.call(document.querySelectorAll('img'), function (img) {
      if (img.hasAttribute('data-cm')) return;
      var p = findPiece(img.currentSrc || img.src);
      if (!p || p.status === 'done') return;
      img.setAttribute('data-cm', p.id);
      var host = img.parentElement;
      /* An emblem that shares its box with text gets a wrapper of its own, so the blue frame hugs the
         art and never runs through the words beside it. */
      if (/^(emblem|crest)-/.test(p.id)) {
        var hug = document.createElement('span'); hug.className = 'cm-hug';
        host.insertBefore(hug, img); hug.appendChild(img); host = hug;
      }
      if (getComputedStyle(host).position === 'static') host.classList.add('cm-host');
      host.appendChild(pinFor(p, 'img'));
    });
  }

  function start() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    scan();
    window.addEventListener('load', function () { scan(); refit(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit);
    /* Rescan only when new art could have arrived. Other scripts change text and attributes while the
       visitor scrolls (the section tracker, the Quest Log); rescanning on those forced a full style
       recalculation mid-scroll, which is part of what made scrolling feel jumpy. */
    if (window.MutationObserver) {
      var t;
      var ART = 'img,video,picture,[data-art],.page-head,.stage,[style*="--banner"]';
      new MutationObserver(function (list) {
        for (var i = 0; i < list.length; i++) {
          var added = list[i].addedNodes;
          for (var j = 0; j < added.length; j++) {
            var nd = added[j];
            if (nd.nodeType !== 1 || nd.closest('.cm-frame,.cm-pinbox')) continue;
            if (nd.matches(ART) || nd.querySelector(ART)) { clearTimeout(t); t = setTimeout(scan, 150); return; }
          }
        }
      }).observe(document.body, { childList: true, subtree: true });
    }
    document.addEventListener('click', function (e) { if (!e.target.closest('.cm-wrap')) closeAll(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });
  }

  window.Commissions = { pieces: PIECES, status: STATUS, blue: BLUE, statusLine: statusLine };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
