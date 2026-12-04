/* TOY BAR: the one standard top strip for games, tools and explainers.
   Usage: <script src="/assets/toybar.js?v=1204" data-hub="games|tools|explainers"></script>
   placed right after <body>. It writes the bar in place, so nothing jumps. */
(function(){
  "use strict";
  var me=document.currentScript; var hub=(me&&me.getAttribute("data-hub"))||"tools";
  var HUBS={games:["/playtest/","All games"],tools:["/home/#tools","All tools"],explainers:["/explain/","All explainers"]};
  var h=HUBS[hub]||HUBS.tools;
  var css="#toybar{all:initial;display:block;background:#000;border-bottom:1px solid #2b2b2b;position:relative;z-index:60;font-family:Oswald,'Arial Narrow',system-ui,sans-serif}"+
  "#toybar .tb{max-width:1180px;margin:0 auto;padding:8px 16px;display:flex;align-items:center;gap:6px 18px;flex-wrap:wrap}"+
  "#toybar a{color:#fff;text-decoration:none;font:400 15px/1.2 Oswald,'Arial Narrow',system-ui,sans-serif;letter-spacing:.04em;padding:6px 0;border-bottom:2px solid transparent}"+
  "#toybar a:hover,#toybar a:focus-visible{color:#fefc8f;border-bottom-color:#fefc8f;outline:none}"+
  "#toybar .br{display:inline-flex;align-items:center;gap:8px;letter-spacing:.12em;font-weight:300;margin-right:auto}"+
  "#toybar .br img{width:24px;height:24px;border-radius:50%}#toybar .br b{font-weight:300;color:#fefc8f}"+
  "#toybar a.pu{color:#000;background:#fefc8f;border-radius:999px;padding:5px 14px;border:0}#toybar a.pu:hover{background:#51bf57;color:#000}"+"@media(max-width:560px){#toybar .hm{display:none}#toybar .br span{display:none}#toybar .tb{gap:4px 12px}}";
  var bar='<style>'+css+'</style><nav id="toybar" aria-label="Prologic Strategies"><div class="tb">'+
    '<a class="br" href="/home/" aria-label="Prologic Strategies home"><img src="/assets/falcon-64.png" alt="" width="24" height="24"><span>PROLOGIC <b>STRATEGIES</b></span></a>'+
    '<a href="'+h[0]+'">&larr; '+h[1]+'</a><a class="hm" href="/home/">Home</a><a class="pu" href="/home/#pullup">Pull up</a></div></nav>';
  var d=document.createElement("div");d.innerHTML=bar;
  var frag=document.createDocumentFragment();while(d.firstChild)frag.appendChild(d.firstChild);
  if(me&&me.parentNode&&me.parentNode!==document.head) me.parentNode.insertBefore(frag,me);
  else document.body.insertBefore(frag,document.body.firstChild);
})();
