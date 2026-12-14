/* "Who you're working with": one shared strip for every page that sells or signs people up
   (Join the Team, Internet, Tech Buddy). Edit the words here once and all three follow.
   Each page keeps its own fine print (commission and carrier disclosures) under the strip.
   Words marked data-voice="claude" are drafts for Flofokuz to rewrite. */
(function(){
  "use strict";
  function build(){
    document.querySelectorAll("[data-team-strip]").forEach(function(el){
      el.innerHTML =
        '<h2 id="h-who">Who you’re working with</h2>' +
        '<p class="lead draft" data-voice="claude">Prologic Strategies, here in the Bronx: Flofokuz and the Extended Team. Every person in our circle has a page, so you can see who you are dealing with before you say yes.</p>' +
        '<div class="btns"><a class="btn lane-network" href="/network/team/" aria-label="Network: Meet the team">Meet the team</a></div>';
    });
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",build); else build();
})();
