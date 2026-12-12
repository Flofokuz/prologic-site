/* Members-only downloads (the Workshop page, #downloads).
   The files live in the private Supabase bucket "member-downloads" (_tools/member-downloads.sql),
   uploaded by .github/workflows/member-downloads.yml from _downloads/ (built by _tools/build_downloads.py).
   Signed-in members get a short-lived link; everyone else sees why the buttons are off and how to sign in.
   Every tool still works on the site for anyone. */
(function(){
  "use strict";
  var BUCKET="member-downloads";
  var box=document.getElementById("downloads"); if(!box) return;
  var state=document.getElementById("dl-state"), btns=[].slice.call(box.querySelectorAll("[data-member-dl]"));
  function say(t){ if(state) state.textContent=t; }
  function setOn(on){ btns.forEach(function(b){ b.disabled=!on; }); box.classList.toggle("dl-on",on); }
  function paint(user){
    var A=window.PrologicAuth;
    if(A&&!A.configured){ setOn(false); say("Member sign-in isn't open yet. Every tool still works on this site for anyone."); return; }
    if(user){ setOn(true); say("You're signed in. Pick what you want to take home."); }
    else { setOn(false); say("Downloads are for members. Sign in above (it's free) and these buttons turn on. Every tool still works on this site for anyone."); }
  }
  btns.forEach(function(b){
    b.addEventListener("click",function(){
      var A=window.PrologicAuth, c=A&&A.client&&A.client(), u=A&&A.user&&A.user();
      if(!c||!u){ paint(null); return; }
      var file=b.getAttribute("data-member-dl"), as=b.getAttribute("data-save")||file;
      b.disabled=true; say("Getting "+as+" ready…");
      c.storage.from(BUCKET).createSignedUrl(file,120,{download:as}).then(function(r){
        b.disabled=false;
        if(r.error||!r.data||!r.data.signedUrl){ say("That download isn't ready yet. We're setting the files up; try again soon, or pull up and tell us."); return; }
        say("Downloading "+as+". Open the ReadMe if you need help opening it.");
        location.href=r.data.signedUrl;
      },function(){ b.disabled=false; say("Couldn't reach the downloads just now. Check your connection and try again."); });
    });
  });
  setOn(false);
  if(!window.PrologicDownloadsLive){ say("Coming soon: member downloads open soon. Every tool still works on this site for anyone."); return; }
  say("Checking whether you're signed in…");
  var tries=0;
  (function wait(){
    if(window.PrologicAuth){ window.PrologicAuth.onChange(paint); paint(window.PrologicAuth.user()); return; }
    if(++tries>40){ paint(null); return; }
    setTimeout(wait,250);
  })();
})();
