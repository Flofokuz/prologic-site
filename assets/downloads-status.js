/* Member downloads: the one switch.
   false = everywhere downloads show up says "Coming soon" and the buttons stay off.
   Flip to true after the one-time Supabase setup in _tools/README.md ("Members-only downloads"). */
window.PrologicDownloadsLive = false;
if (window.PrologicDownloadsLive) document.documentElement.classList.add("dl-live");
