/* =====================================================================
   COMMISSIONS: blue-pencil pins on every piece of art still open for
   commission.
   ---------------------------------------------------------------------
   • Non-photo blue (#a4dded) is the comic artist's sketch pencil: the
     color of "not inked yet". Every placeholder piece gets a blue border
     and a blue pin, so it never passes as finished or human-made work.
   • The pin sits top LEFT so it never collides with the Quest Log pin
     (top right, gold). Hover, focus or tap it: a tip shows the piece's
     name and commission status, with a link to /commissions/.
   • ONE LIST below runs the whole system: the pins across the site AND
     the gallery on /commissions/. When an artist's piece goes live,
     change that entry's status to "done" and add the artist's name.
     "done" pieces get no blue: they're finished.
       status: "open"     open for commission (blue pin + border)
               "claimed"  an artist is on it (blue pin, says who)
               "done"     the artist's work is live (no blue, credited)
   ===================================================================== */
(function () {
  if (window.Commissions) return;

  var BLUE = '#a4dded';
  var PAGE = '/commissions/';

  /* where: the page it lives on ("" = a page that isn't built yet) */
  var PIECES = [
    { id: 'six-doors',      file: '/assets/banner.webp',                  name: 'The Six Doors',              where: '/home/',        place: 'Home banner' },
    { id: 'mirror',         file: '/assets/about-banner.webp',            name: 'The Mirror',                 where: '/about/',       place: 'About banner' },
    { id: 'quest-board',    file: '/assets/quest-banner.webp',            name: 'The Campus Quest Board',     where: '/quests/',      place: 'Quest Board banner' },
    { id: 'studio',         file: '/assets/show-banner.webp',             name: 'The Studio',                 where: '/xtrahype/',    place: 'Xtra Hype show banner' },
    { id: 'proving-ground', file: '/assets/banners/proving-ground.webp',  name: 'The Proving Ground',         where: '/GroundLevel/', place: 'Ground Level banner' },
    { id: 'big-steps',      file: '/assets/banners/big-steps.webp',       name: 'The Big Steps',              where: '/profile/',     place: 'Big Steps banner' },
    { id: 'porter',         file: '/assets/banners/porter.webp',          name: 'The Porter at The Portal',   where: '/profile/',     place: 'The Portal, on The Big Steps' },
    { id: 'hall-of-allies', file: '/assets/banners/hall-of-allies.webp',  name: 'The Hall of Allies',         where: '/etan/',        place: 'Network banner' },
    { id: 'crossroads',     file: '/assets/banners/crossroads.webp',      name: 'The Crossroads Inn',         where: '',              place: 'Crossroads, coming soon' },
    { id: 'criers-tower',   file: '/assets/banners/criers-tower.webp',    name: "The Crier's Tower",          where: '',              place: 'Broadcast wing, coming soon' },
    { id: 'criers-stage',   file: '/assets/banners/criers-tower-stage.webp', name: "The Crier's Tower Stage", where: '',              place: 'Broadcast wing, coming soon' },
    { id: 'empty-throne',   file: '/assets/banners/empty-throne.webp',    name: 'The Hall of the Empty Throne, light side', where: '/archive/', place: 'Archive banner, Healing side' },
    { id: 'empty-throne-full', file: '/assets/banners/empty-throne-full.webp', name: 'The Hall of the Empty Throne, dark side', where: '/archive/', place: 'Archive banner, Feeding side' },
    { id: 'weave-lab',      file: '/assets/banners/weave-lab.webp',       name: 'The Weave Lab',              where: '',              place: 'Tools wing, coming soon' },
    { id: 'emblem-steward-light', file: '/assets/offices/steward-light.jpg', also: ['/assets/offices/steward.webp'], name: 'The Steward emblem, light side', where: '/table/steward/', place: 'Round Table office' },
    { id: 'emblem-steward-dark', file: '/assets/offices/steward-dark.jpg', name: 'The Steward emblem, dark side', where: '/table/steward/', place: 'Round Table office' },
    { id: 'emblem-settler-light', file: '/assets/offices/settler-light.jpg', also: ['/assets/offices/settler.webp'], name: 'The Settler emblem, light side', where: '/table/settler/', place: 'Round Table office' },
    { id: 'emblem-settler-dark', file: '/assets/offices/settler-dark.jpg', name: 'The Settler emblem, dark side', where: '/table/settler/', place: 'Round Table office' },
    { id: 'emblem-recordkeeper-light', file: '/assets/offices/recordkeeper-light.jpg', also: ['/assets/offices/recordkeeper.webp'], name: 'The Recordkeeper emblem, light side', where: '/table/recordkeeper/', place: 'Round Table office' },
    { id: 'emblem-recordkeeper-dark', file: '/assets/offices/recordkeeper-dark.jpg', name: 'The Recordkeeper emblem, dark side', where: '/table/recordkeeper/', place: 'Round Table office' },
    { id: 'emblem-checker-light', file: '/assets/offices/checker-light.jpg', also: ['/assets/offices/checker.webp'], name: 'The Checker emblem, light side', where: '/table/checker/', place: 'Round Table office' },
    { id: 'emblem-checker-dark', file: '/assets/offices/checker-dark.jpg', name: 'The Checker emblem, dark side', where: '/table/checker/', place: 'Round Table office' },
    { id: 'emblem-monitor-light', file: '/assets/offices/monitor-light.jpg', also: ['/assets/offices/monitor.webp'], name: 'The Monitor emblem, light side', where: '/table/monitor/', place: 'Round Table office' },
    { id: 'emblem-monitor-dark', file: '/assets/offices/monitor-dark.jpg', name: 'The Monitor emblem, dark side', where: '/table/monitor/', place: 'Round Table office' },
    { id: 'emblem-ombud-light', file: '/assets/offices/ombud-light.jpg', also: ['/assets/offices/ombud.webp'], name: 'The Ombud emblem, light side', where: '/table/ombud/', place: 'Round Table office' },
    { id: 'emblem-ombud-dark', file: '/assets/offices/ombud-dark.jpg', name: 'The Ombud emblem, dark side', where: '/table/ombud/', place: 'Round Table office' },
    { id: 'emblem-peacekeeper-light', file: '/assets/offices/peacekeeper-light.jpg', also: ['/assets/offices/peacekeeper.webp'], name: 'The Peacekeeper emblem, light side', where: '/table/peacekeeper/', place: 'Round Table office' },
    { id: 'emblem-peacekeeper-dark', file: '/assets/offices/peacekeeper-dark.jpg', name: 'The Peacekeeper emblem, dark side', where: '/table/peacekeeper/', place: 'Round Table office' },
    { id: 'emblem-breaker-light', file: '/assets/offices/breaker-light.jpg', also: ['/assets/offices/breaker.webp'], name: 'The Breaker emblem, light side', where: '/table/breaker/', place: 'Round Table office' },
    { id: 'emblem-breaker-dark', file: '/assets/offices/breaker-dark.jpg', name: 'The Breaker emblem, dark side', where: '/table/breaker/', place: 'Round Table office' },
    { id: 'crest-role', file: '/assets/offices/throne-light.jpg', name: 'Knowledge of the Role crest', where: '/table/throne/', place: 'The Empty Throne, light side' },
    { id: 'crest-ruse', file: '/assets/offices/throne-dark.jpg', name: 'Knowledge of the Ruse crest', where: '/table/throne/', place: 'The Empty Throne, dark side' },
    { id: 'courier',        file: '/assets/courier-banner.webp',          name: 'The Courier',                where: '',              place: 'Emails and the Pull Up page' }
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
    for (var i = 0; i < PIECES.length; i++) if (PIECES[i].file === p || (PIECES[i].also && PIECES[i].also.indexOf(p) > -1)) return PIECES[i];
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
    '.cm-frame.cm-banner{height:var(--bh)}' +
    '.cm-frame.cm-img{bottom:0;border-radius:inherit}' +
    '.cm-host{position:relative}' +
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
    '@media print{.cm-frame{display:none!important}}';

  var PENCIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25zm17.7-10.2a1 1 0 0 0 0-1.42l-2.33-2.33a1 1 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>';

  /* ---------- the pin ---------- */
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
      el.appendChild(pinFor(p, 'banner'));
    });
    // art placed as an <img>
    Array.prototype.forEach.call(document.querySelectorAll('img'), function (img) {
      if (img.hasAttribute('data-cm')) return;
      var p = findPiece(img.currentSrc || img.src);
      if (!p || p.status === 'done') return;
      img.setAttribute('data-cm', p.id);
      var host = img.parentElement;
      if (getComputedStyle(host).position === 'static') host.classList.add('cm-host');
      host.appendChild(pinFor(p, 'img'));
    });
  }

  function start() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    scan();
    window.addEventListener('load', scan);
    if (window.MutationObserver) {
      var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(scan, 150); })
        .observe(document.body, { childList: true, subtree: true });
    }
    document.addEventListener('click', function (e) { if (!e.target.closest('.cm-wrap')) closeAll(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });
  }

  window.Commissions = { pieces: PIECES, status: STATUS, blue: BLUE, statusLine: statusLine };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
