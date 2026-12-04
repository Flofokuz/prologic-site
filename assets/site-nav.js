/* Top bar: one list for the whole site, so every page shows the same menu.
   Edit the list here and every page follows. The page's own links stay as a fallback if this doesn't load. */
(function(){
  "use strict";
  var MAIN=[["/quests/","Quest Board","qlink"],["/xtrahype/","The show",""],["/internet/","Home internet","netlink"]];
  var MORE=[["/tour/","Campus tour"],["/GroundLevel/","Join the team"],["/home/#tools","Free tools"],["/profile/","The Big Steps"],["/playtest/","Playtest games"],["/explain/","Explainers"],["/commissions/","Commissions"],["/about/","About"]];
  var ACTION=["/home/#pullup","Pull up"];
  var reduce=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);

  var CSS=[
  ".sitenav.sn2{display:flex;align-items:center;flex-wrap:nowrap;gap:6px 18px;width:auto}",
  ".sitenav.sn2 > a,.sitenav.sn2 button{white-space:nowrap}",
  ".sitenav.sn2 .sn-more{position:relative}",
  ".sitenav.sn2 button{font:inherit;letter-spacing:inherit;color:#fff;background:none;border:0;border-bottom:2px solid transparent;padding:6px 0;cursor:pointer;display:inline-flex;align-items:center;gap:6px}",
  ".sitenav.sn2 button:hover,.sitenav.sn2 button[aria-expanded=true]{color:var(--yellow,#fefc8f);border-bottom-color:var(--yellow,#fefc8f)}",
  ".sitenav.sn2 button svg{width:12px;height:12px;transition:transform .3s ease}",
  ".sitenav.sn2 button[aria-expanded=true] svg{transform:rotate(180deg)}",
  ".sitenav.sn2 a.act{color:#000;background:var(--yellow,#fefc8f);border-radius:999px;padding:5px 14px;border-bottom:0;font-weight:500}",
  ".sitenav.sn2 a.act:hover{color:#000;filter:brightness(1.08)}",
  ".sitenav.sn2 a.netlink{color:var(--green,#51bf57)}",
  ".sn-drop{position:absolute;z-index:70;top:calc(100% + 10px);right:0;min-width:210px;display:grid;gap:2px;padding:8px;background:var(--panel,#0e0e0e);border:1px solid rgba(254,252,143,.38);border-radius:14px;box-shadow:0 12px 30px rgba(0,0,0,.6);opacity:0;transform:translateY(-6px);visibility:hidden;transition:opacity .25s ease,transform .25s ease,visibility 0s linear .25s}",
  ".sn-drop.open{opacity:1;transform:none;visibility:visible;transition:opacity .25s ease,transform .25s ease,visibility 0s}",
  ".sitenav.sn2 .sn-drop a{display:block;padding:10px 12px;border-radius:8px;border-bottom:0;white-space:nowrap}",
  ".sitenav.sn2 .sn-drop a:hover,.sitenav.sn2 .sn-drop a[aria-current]{background:rgba(255,255,255,.06)}",
  ".sitenav.sn2 .sn-burger{display:none}",
  ".sitenav.sn2 .sn-drop .sn-phone{display:none}",
  "@media (max-width:760px){",
  /* one row on phones: brand left, Menu + Pull up right (pages' own CSS used to wrap it into two rows) */
  " .topbar header.top,header.top{flex-wrap:nowrap!important;gap:10px!important;padding:8px 0!important}",
  " .topbar .brand{min-width:0;font-size:clamp(.8rem,3.5vw,1.05rem);letter-spacing:.08em}",
  " .topbar .brand a{gap:7px}",
  " .topbar .brand img{width:26px;height:26px;flex:none}",
  " .sitenav.sn2{flex:none;font-size:.95rem}",
  " .sitenav.sn2 a.act{padding:5px 12px}",
  " html{scroll-padding-top:70px}",
  " .sitenav.sn2{width:auto;gap:10px;font-size:1rem}",
  " .sitenav.sn2 > a:not(.act),.sitenav.sn2 .sn-more > button.sn-label{display:none}",
  " .sitenav.sn2 .sn-burger{display:inline-flex}",
  " .sitenav.sn2 .sn-drop .sn-phone{display:block}",
  " .sn-drop{position:fixed;top:56px;right:12px;left:12px;min-width:0}",
  " .sitenav.sn2 .sn-drop a{padding:14px 12px;font-size:1.1rem}",
  "}",
  "@media (prefers-reduced-motion:reduce){.sn-drop,.sitenav.sn2 button svg{transition:none!important}}"
  ].join("\n");

  var CHEV='<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  function here(href){var p=location.pathname.replace(/index\.html$/,""); var h=href.split("#")[0]; return h&&h===p&&href.indexOf("#")<0;}
  function a(href,label,cls){return '<a href="'+href+'"'+(cls?' class="'+cls+'"':'')+(here(href)?' aria-current="page"':'')+'>'+label+'</a>';}

  function build(){
    var nav=document.querySelector("nav.sitenav"); if(!nav) return;
    var st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st);
    var drop=MAIN.map(function(m){return a(m[0],m[1],"sn-phone");}).join("")+MORE.map(function(m){return a(m[0],m[1]);}).join("");
    nav.classList.add("sn2");
    nav.innerHTML=MAIN.map(function(m){return a(m[0],m[1],m[2]);}).join("")+
      '<div class="sn-more"><button type="button" class="sn-label" aria-expanded="false" aria-controls="sn-drop">More'+CHEV+'</button>'+
      '<button type="button" class="sn-burger" aria-expanded="false" aria-controls="sn-drop">Menu'+CHEV+'</button>'+
      '<div class="sn-drop" id="sn-drop">'+drop+'</div></div>'+a(ACTION[0],ACTION[1],"act");
    var dd=nav.querySelector(".sn-drop"), btns=nav.querySelectorAll(".sn-more > button");
    function open(v){dd.classList.toggle("open",v); for(var i=0;i<btns.length;i++) btns[i].setAttribute("aria-expanded",v?"true":"false");}
    for(var i=0;i<btns.length;i++) btns[i].addEventListener("click",function(e){e.stopPropagation(); open(!dd.classList.contains("open"));});
    document.addEventListener("click",function(e){if(!nav.contains(e.target)) open(false);});
    document.addEventListener("keydown",function(e){if(e.key==="Escape"&&dd.classList.contains("open")){open(false); btns[0].offsetParent?btns[0].focus():btns[1].focus();}});
    dd.addEventListener("click",function(e){if(e.target.closest("a")) open(false);});
  }

  /* Links to a spot on the same page glide there instead of jumping. */
  document.addEventListener("click",function(e){
    var l=e.target.closest&&e.target.closest("a[href*='#']"); if(!l||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey) return;
    var u; try{u=new URL(l.getAttribute("href"),location.href);}catch(_){return;}
    if(u.origin!==location.origin||u.pathname.replace(/index\.html$/,"")!==location.pathname.replace(/index\.html$/,"")||!u.hash) return;
    var t=document.getElementById(decodeURIComponent(u.hash.slice(1))); if(!t) return;
    e.preventDefault();
    if(window.PrologicGlide&&!reduce) window.PrologicGlide(t); else t.scrollIntoView();
    if(history.pushState) history.pushState(null,"",u.hash);
  });

  /* Blue-pencil pins on art still open for commission (list lives in commissions.js). */
  if(!window.Commissions&&!document.querySelector('script[src*="commissions.js"]')){
    var cs=document.createElement("script"); cs.src="/assets/commissions.js?v=1204b"; cs.defer=true; document.head.appendChild(cs);
  }

  /* Games, tools, explainers and off-site links open in their own tab (list lives in newtab.js). */
  if(!window.__prologicNewTab&&!document.querySelector('script[src*="newtab.js"]')){
    var nt=document.createElement("script"); nt.src="/assets/newtab.js?v=1204"; nt.defer=true; document.head.appendChild(nt);
  }

  /* The campus tour card and its Resume pill (stops live in tour.js). */
  if(!window.PrologicTour&&!document.querySelector('script[src*="tour.js"]')){
    var tj=document.createElement("script"); tj.src="/assets/tour.js?v=1204"; tj.defer=true; document.head.appendChild(tj);
  }

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",build); else build();
})();
