/* =====================================================================
   PROLOGIC PROFILE: one player profile shared by every page on the site.
   ---------------------------------------------------------------------
   • Lives in this browser (key "prologic.profile"). Nothing is sent to a
     server unless the player signs in (assets/auth.js), and then only the
     site side and consent. /gameplan/ground-level/pocket/ is where people fill it in, sign in,
     or save a profile file and load it back on another device.
   • Two sides, kept apart on purpose:
       site  = LEAVES THE DEVICE: goes into files players send Prince,
               and can be shown on the site once member profiles go live.
               Each field is marked public or prince (Prince only).
       local = STAYS ON THE DEVICE: never put in shared files.
   • Pages use:  PrologicProfile.get()        whole profile
                 PrologicProfile.save(p)      store it
                 PrologicProfile.shareable()  site side + consent only
                 PrologicProfile.has()        true once a player tag exists
   ===================================================================== */
(function () {
  if (window.PrologicProfile) return;
  var KEY = 'prologic.profile';
  var SITE = [
    { k: 'tag', label: 'Player tag', vis: 'public', hint: 'The name people see. A nickname is fine.' },
    { k: 'area', label: 'Borough, city or area', vis: 'public', hint: 'Keep it general: "Bronx" is plenty.' },
    { k: 'handle', label: 'Instagram or TikTok', vis: 'public', hint: 'Optional.' },
    { k: 'crew', label: 'Crew or team name', vis: 'public', hint: 'Optional. For team play.' },
    { k: 'heard', label: 'How you found Prologic', vis: 'prince', hint: 'Only Prologic Strategies sees this.' },
    { k: 'email', label: 'Email', vis: 'prince', hint: 'Optional. Only Prologic Strategies sees it, and only so we can reach you. Never shown on the site.' }
  ];
  var LOCAL = [
    { k: 'first', label: 'What should pages call you?', hint: 'Just for greetings on this device.' },
    { k: 'role', label: 'Favorite team role', options: ['', 'Keeper', 'Referee', 'Cooler', 'Checker'] },
    { k: 'notes', label: 'Notes to self', area: true, hint: 'Reminders, goals, anything. Only you see these.' }
  ];
  function blank() { return { v: 2, site: {}, local: {}, consent: { answers: false, showTag: false }, updated: '' }; }
  function get() {
    var p;
    try { p = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { p = null; }
    if (!p || typeof p !== 'object') return blank();
    if (p.v !== 2) { // v1 from the first playtest page: flat fields
      var o = blank();
      o.site = { tag: p.name || '', area: p.area || '', handle: p.handle || '', heard: p.heard || '', email: p.email || '' };
      o.consent.answers = !!p.consent;
      return o;
    }
    p.site = p.site || {}; p.local = p.local || {}; p.consent = p.consent || {};
    return p;
  }
  function clean(s) { return String(s == null ? '' : s).slice(0, 600); }
  function save(p) {
    var o = blank();
    SITE.forEach(function (f) { o.site[f.k] = clean((p.site || {})[f.k]).trim(); });
    LOCAL.forEach(function (f) { o.local[f.k] = clean((p.local || {})[f.k]); });
    o.consent = { answers: !!(p.consent || {}).answers, showTag: !!(p.consent || {}).showTag };
    o.updated = new Date().toISOString();
    try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (e) { return false; }
  }
  function shareable() { var p = get(); return { site: p.site, consent: p.consent }; }
  function has() { return !!(get().site.tag || '').trim(); }
  function clear() { try { localStorage.removeItem(KEY); } catch (e) {} }
  window.PrologicProfile = { KEY: KEY, SITE: SITE, LOCAL: LOCAL, get: get, save: save, shareable: shareable, has: has, clear: clear, blank: blank };
})();
