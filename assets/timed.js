/* TIMED BLOCKS: things on a page that change by themselves at a set moment (first used for the Dec 23, 2026 premiere).
   data-until="2026-12-24T00:00:00Z"  shows until that moment, then hides.
   data-from="2026-12-24T00:00:00Z"   starts hidden (add the hidden attribute too), then shows from that moment.
   Times are UTC: 7:00 PM Eastern in winter is 00:00Z the next day. Without JavaScript, the "until" version stays. */
(function(){
  "use strict";
  function run(){
    var now=Date.now(), next=Infinity;
    document.querySelectorAll("[data-until],[data-from]").forEach(function(el){
      var until=el.hasAttribute("data-until"), t=Date.parse(el.getAttribute(until?"data-until":"data-from"));
      if(isNaN(t)) return;
      el.hidden=until?now>=t:now<t;
      if(t>now) next=Math.min(next,t);
    });
    if(next-now<864e5) setTimeout(run,next-now+500);
  }
  run();
})();
