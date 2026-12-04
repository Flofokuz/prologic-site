/* NEW TAB: games, tools, explainers and off-site links open in their own tab,
   so the campus tab never loses its place. One list, used site-wide.
   Add a path pattern to TOYS and every link to it follows, including links
   added later (showcase cards, quest log). */
(function(){
  "use strict";
  if(window.__prologicNewTab) return; window.__prologicNewTab=true;
  var TOYS=[/^\/(tree|flow|floup|os|quest|cards)\//, /^\/playtest\/(?!falcon-trials\/)[^\/]+\//, /^\/explain\/[^\/]+\//];
  var SITE=/(^|\.)prologicstrategies\.com$/i;
  function wants(a){
    if(a.hasAttribute("data-same-tab")) return false;
    var href=a.getAttribute("href")||""; if(!href||href.charAt(0)==="#") return false;
    var u; try{u=new URL(href,location.href);}catch(e){return false;}
    if(u.protocol!=="http:"&&u.protocol!=="https:") return false;
    var here=u.host===location.host||SITE.test(u.hostname);
    if(!here) return true;
    if(u.pathname===location.pathname) return false;
    for(var i=0;i<TOYS.length;i++) if(TOYS[i].test(u.pathname)) return true;
    return false;
  }
  function mark(a){
    if(a.__nt) return; a.__nt=true;
    if(!wants(a)) return;
    a.target="_blank";
    var rel=(a.getAttribute("rel")||"").split(/\s+/).filter(Boolean);
    if(rel.indexOf("noopener")<0) rel.push("noopener"); a.setAttribute("rel",rel.join(" "));
    if(!a.querySelector(".nt-sr")){var s=document.createElement("span");s.className="nt-sr";s.textContent=" (opens in a new tab)";a.appendChild(s);}
  }
  function sweep(root){var l=(root||document).querySelectorAll?((root||document).querySelectorAll("a[href]")):[];for(var i=0;i<l.length;i++) mark(l[i]); if(root&&root.matches&&root.matches("a[href]")) mark(root);}
  var st=document.createElement("style");
  st.textContent=".nt-sr{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}";
  document.head.appendChild(st);
  function go(){
    sweep(document);
    if(window.MutationObserver) new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1) sweep(n);});});}).observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",go); else go();
})();
