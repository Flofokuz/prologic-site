/* New tabs: tools, games and other websites open in a new tab, so visitors keep their place on campus.
   Moving around the site (wings, pages, the Pocket) stays in the same tab.
   Every link that opens a new tab says so to screen readers. Loaded by site-nav.js and by each tool page. */
(function(){
  "use strict";
  if(window.PrologicNewTab) return; window.PrologicNewTab=true;
  var TOOLS=["/workshop/os/","/workshop/playtest/","/study/casebook/workbench/","/study/hall/role-translator/"];
  var HOSTS=/^(www\.)?prologicstrategies\.com$/i;
  function folder(p){ return p.split("/").slice(0,4).join("/"); }
  function wantsNew(a){
    if(!a||a.target||a.hasAttribute("download")||a.hasAttribute("data-same-tab")) return false;
    var h=a.getAttribute("href")||""; if(!h||h.charAt(0)==="#"||/^(mailto|tel|sms|javascript):/i.test(h)) return false;
    var u; try{ u=new URL(h,location.href); }catch(e){ return false; }
    if(!/^https?:$/.test(u.protocol)) return false;
    var ours=u.origin===location.origin||HOSTS.test(u.hostname);
    if(!ours) return true;
    var p=u.pathname;
    if(!TOOLS.some(function(t){ return p.indexOf(t)===0; })) return false;
    if(p==="/workshop/playtest/"&&location.pathname.indexOf("/workshop/playtest/")===0) return false; /* "All games" from a game */
    return folder(p)!==folder(location.pathname); /* the tool's own pages stay in its tab */
  }
  function mark(a){
    a.target="_blank"; a.rel="noopener";
    if(!/new tab/i.test(a.textContent+" "+(a.getAttribute("aria-label")||""))){
      var s=document.createElement("span"); s.textContent=" (opens in a new tab)";
      s.style.cssText="position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap";
      if(a.hasAttribute("aria-label")) a.setAttribute("aria-label",a.getAttribute("aria-label")+" (opens in a new tab)"); else a.appendChild(s);
    }
  }
  function pass(root){ [].forEach.call((root||document).querySelectorAll("a[href]"),function(a){ if(wantsNew(a)) mark(a); }); }
  /* Links that pages build later (team cards, the Hall) get it when they're clicked. */
  document.addEventListener("click",function(e){ var a=e.target.closest&&e.target.closest("a[href]"); if(a&&wantsNew(a)) mark(a); },true);
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",function(){ pass(); }); else pass();
  window.addEventListener("load",function(){ pass(); });
})();
