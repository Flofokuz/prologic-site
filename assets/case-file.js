/* Case file pages (/study/casebook/<case>/): the Healing / Feeding switch, the same one the Hall runs.
   Healing shows each seat's role; Feeding shows the ruse it ran. The heart clip (heart-flip.js,
   shared by every switch) plays over the screen and the page swaps underneath halfway.
   Without this script both readings show, each with its own label. */
(function(){
  "use strict";
  var body = document.body, btn = document.getElementById("mode-switch"), status = document.getElementById("mode-status");
  if(!btn || !status) return;
  body.classList.add("cf-js");
  btn.hidden = false;

  function setMode(feed){
    body.classList.toggle("feeding", feed);
    btn.setAttribute("aria-checked", feed ? "true" : "false");
    try{ sessionStorage.setItem("ps-hall-mode", feed ? "feed" : "heal"); }catch(e){}
  }
  try{ if(sessionStorage.getItem("ps-hall-mode")==="feed") setMode(true); }catch(e){}

  function announce(feed){
    status.textContent = feed ? "Feeding side. Each reading now shows the ruse it ran."
                              : "Healing side. Each reading now shows the role it was built for.";
  }

  function flip(){
    if(window.PrologicHeartFlip && PrologicHeartFlip.busy()) return;
    var feed = !body.classList.contains("feeding");
    function swap(){ setMode(feed); window.scrollTo(window.scrollX, window.scrollY); }
    if(window.PrologicHeartFlip) PrologicHeartFlip.play(feed, swap, function(){ announce(feed); });
    else { swap(); announce(feed); }
  }
  btn.addEventListener("click", flip);
})();
