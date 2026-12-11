/* Top bar: one list for the whole site, so every page shows the same menu.
   Edit the lists here and every page follows. The page's own links stay as a fallback if this doesn't load.
   Adding a page to the site? Also list it in _tools/pages.json; the site check fails until you do, so nothing gets buried.
   The site has three areas, and the menu has a door for each:
     The Grounds  - the practical tools and the tangible environment: things people use.
     The Archive  - the lore: the offices, the seats, the Throne of Context.
     The Sanctum  - kept apart from both.
   The door for the area you're in stays lit. */
(function(){
  "use strict";
  /* The Crossroads is the home page: the bar shows it first, with a house, and the brand links there too. */
  var HOME=["/home/","Crossroads"];
  var HOUSE='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 7.5L8 2.5l6 5M3.8 6.3V13.5h3V9.8h2.4v3.7h3V6.3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  var SPEAKER='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 6v4h2.6L8.5 13V3L5.1 6z" fill="currentColor"/><path d="M10.6 5.6a3.4 3.4 0 0 1 0 4.8M12.4 3.9a5.8 5.8 0 0 1 0 8.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
  /* Plain words first, the lore name second: write a label as "Plain|Lore" and the menu shows the lore as a subtitle. */
  var QUICK=["/gameplan/quest-board/","Jobs|Quest Board","qlink"];
  var AREAS=[
    /* Grounds is sorted into groups: an entry like ["","Start here"] starts a new group. */
    {key:"grounds",label:"Tools and services|The Grounds",short:"Tools|The Grounds",links:[
      ["","Start here"],["/home/","Home|The Crossroads"],["/gameplan/ground-level/tour/","Member levels|The Town Map"],["/gameplan/quest-board/","Jobs|Quest Board"],["/gameplan/ground-level/pocket/","Your progress|The Big Steps"],
      ["","The show and the network"],["/network/xtra-hype/","Live show|Xtra Hype"],["/network/team/","Our network|The Extended Team"],["/network/team/flofokuz/","About"],
      ["","Work with us"],["/gameplan/ground-level/join-the-team/","Join the team|Ground Level"],["/gameplan/services/internet/","Internet"],["/network/commissions/","Artist jobs|Commissions"],["/gameplan/win/","Workforce board|W.I.N."],
      ["","Tools and games"],["/network/team/flofokuz/#tools","Free tools"],["/study/casebook/","Case studies|The Casebook"],["/study/casebook/workbench/","Fix a system|Five Gates Workbench"],["/study/hall/role-translator/","Job title decoder|Role Translator"],["/workshop/playtest/","Games|Playtest"]
    ]},
    {key:"archive",label:"How roles work|The Archive",short:"Roles|The Archive",links:[["/study/hall/","Roles explained|Hall of the Empty Throne"],["/study/hall/offices/","The eight offices|The Round Table"],["/study/hall/empty-throne/","The empty seat|Throne of Context"]]},
    {key:"sanctum",label:"Study room|The Sanctum",short:"Study|The Sanctum",links:[["/study/sanctum/","Study room|The Sanctum"]]}
  ];
  var ACTION=["/home/#pullup","Contact|Pull up"];
  var reduce=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);

  function areaOf(p){
    if(/^\/study\/sanctum\//i.test(p)) return "sanctum";
    if(/^\/study\/hall\//i.test(p)&&!/^\/study\/hall\/role-translator\//i.test(p)) return "archive";
    return "grounds";
  }

  var CSS=[
  ".sitenav.sn2{display:flex;align-items:center;flex-wrap:nowrap;gap:6px 18px;width:auto}",
  ".sitenav.sn2 > a,.sitenav.sn2 button{white-space:nowrap}",
  ".sitenav.sn2 .sn-more{position:relative}",
  ".sitenav.sn2 button{font:inherit;letter-spacing:inherit;color:#fff;background:none;border:0;border-bottom:2px solid transparent;padding:6px 0;cursor:pointer;display:inline-flex;align-items:center;gap:6px}",
  ".sitenav.sn2 button:hover,.sitenav.sn2 button[aria-expanded=true]{color:var(--yellow,#fefc8f);border-bottom-color:var(--yellow,#fefc8f)}",
  ".sitenav.sn2 .sn-door.here > button,.sitenav.sn2 > a.sn-door.here{color:var(--yellow,#fefc8f);border-bottom-color:rgba(254,252,143,.55)}",
  ".sitenav.sn2 button svg{width:12px;height:12px;transition:transform .3s ease}",
  ".sitenav.sn2 button[aria-expanded=true] svg{transform:rotate(180deg)}",
  ".sitenav.sn2 a.act{color:#000;background:var(--yellow,#fefc8f);border-radius:999px;padding:5px 14px;border-bottom:0;font-weight:500}",
  ".sitenav.sn2 a.act:hover{color:#000;filter:brightness(1.08)}",
  ".sn-drop{position:absolute;z-index:70;top:calc(100% + 10px);right:0;min-width:210px;max-height:calc(100vh - 90px);overflow-y:auto;display:grid;gap:2px;padding:8px;background:var(--panel,#0e0e0e);border:1px solid rgba(254,252,143,.38);border-radius:14px;box-shadow:0 12px 30px rgba(0,0,0,.6);opacity:0;transform:translateY(-6px);visibility:hidden;transition:opacity .25s ease,transform .25s ease,visibility 0s linear .25s}",
  ".sn-drop.open{opacity:1;transform:none;visibility:visible;transition:opacity .25s ease,transform .25s ease,visibility 0s}",
  ".sitenav.sn2 .sn-drop a{display:block;padding:10px 12px;border-radius:8px;border-bottom:0;white-space:nowrap}",
  ".sitenav.sn2 .sn-drop a:hover,.sitenav.sn2 .sn-drop a[aria-current]{background:rgba(255,255,255,.06)}",
  ".sitenav.sn2 .sn-drop .sn-area{font-size:.72em;letter-spacing:.14em;text-transform:uppercase;color:var(--green,#51bf57);padding:10px 12px 2px;margin:0}",
  ".sitenav.sn2 .sn-drop .sn-area.here::after{content:' \\00b7  you are here';color:var(--yellow,#fefc8f);letter-spacing:.08em}",
  ".sitenav.sn2 .sn-drop .sn-area:first-child{padding-top:4px}",
  ".sitenav.sn2 .sn-drop .sn-sub{font-size:.68em;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.5);padding:8px 12px 2px;margin:0}",
  ".sitenav.sn2 .sn-drop .sn-grp{display:grid;gap:2px;align-content:start}",
  ".sitenav.sn2 .sn-drop.sn-cols{grid-template-columns:repeat(2,minmax(200px,1fr));gap:4px 10px}",
  ".sitenav.sn2 .sn-burger-wrap{display:none}",
  ".sitenav.sn2 a.sn-home{display:inline-flex;align-items:center;gap:6px}",
  ".sitenav.sn2 a.sn-home svg{width:15px;height:15px;flex:none}",
  /* plain words first; the lore name sits under them, smaller and quieter */
  ".sitenav.sn2 .sn-vh{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}",
  ".sitenav.sn2 > a:not(.act) ,.sitenav.sn2 .sn-st,.sitenav.sn2 .sn-hl{line-height:1.05}",
  ".sitenav.sn2 > a > .sn-pl,.sitenav.sn2 .sn-st .sn-pl,.sitenav.sn2 .sn-hl .sn-pl{display:block}",
  ".sitenav.sn2 .sn-lore{display:block;font-size:.66em;letter-spacing:.08em;color:rgba(255,255,255,.62);margin-top:2px;font-weight:400}",
  ".sitenav.sn2 .sn-st,.sitenav.sn2 .sn-hl{display:inline-block;text-align:left}",
  ".sitenav.sn2 .sn-drop a .sn-lore{display:inline;margin:0 0 0 8px;font-size:.78em}",
  ".sitenav.sn2 .sn-drop a .sn-lore::before{content:'\\00b7  ';}",
  ".sitenav.sn2 a.act .sn-lore{color:rgba(0,0,0,.72)}",
  ".sitenav.sn2 a.act{display:inline-block;line-height:1.05;text-align:center}",
  "@media (max-width:1000px){.sitenav.sn2 > a > .sn-lore,.sitenav.sn2 .sn-hl .sn-lore,.sitenav.sn2 .sn-st .sn-lore,.sitenav.sn2 a.act .sn-lore{display:none}}",
  ".sitenav.sn2 button.sn-cues{gap:5px}",
  ".sitenav.sn2 button.sn-cues svg{width:15px;height:15px;transform:none}",
  ".sitenav.sn2 button.sn-cues .sn-ct + .sn-ct{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}",
  ".sitenav.sn2 button.sn-cues small{font-size:.62em;letter-spacing:.14em;text-transform:uppercase;border:1px solid rgba(255,255,255,.45);border-radius:999px;padding:1px 6px;line-height:1.3}",
  ".sitenav.sn2 button.sn-cues[aria-pressed=true]{color:var(--yellow,#fefc8f)}",
  ".sitenav.sn2 button.sn-cues[aria-pressed=true] small{color:#000;background:var(--yellow,#fefc8f);border-color:var(--yellow,#fefc8f)}",
  "@media (max-width:1000px){.sitenav.sn2 button.sn-cues .sn-ct{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}}",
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
  " .sitenav.sn2 > a:not(.act):not(.sn-home),.sitenav.sn2 > .sn-door{display:none}",
  " .sitenav.sn2 a.sn-home .sn-hl{display:none}",
  " .sitenav.sn2 a.sn-home svg{width:20px;height:20px}",
  " .sitenav.sn2 .sn-burger-wrap{display:block}",
  " .sn-drop{position:fixed;top:56px;right:12px;left:12px;min-width:0}",
  " .sitenav.sn2 .sn-drop a{padding:12px 12px;font-size:1.1rem}",
  " .sn-drop.sn-cols{grid-template-columns:1fr!important}",
  "}",
  "@media (prefers-reduced-motion:reduce){.sn-drop,.sitenav.sn2 button svg{transition:none!important}}"
  ].join("\n");

  var CHEV='<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  function here(href){var p=location.pathname.replace(/index\.html$/,""); var h=href.split("#")[0]; return h&&h===p&&href.indexOf("#")<0;}
  /* A list of links, sorted into groups wherever an entry starts with "" (the group's name). */
  function items(links){
    if(!links.some(function(l){return l[0]==="";})) return links.map(function(l){return a(l[0],l[1]);}).join("");
    var out="",open=false;
    links.forEach(function(l){
      if(l[0]===""){ if(open) out+="</div>"; out+='<div class="sn-grp" role="group" aria-label="'+l[1]+'"><p class="sn-sub">'+l[1]+"</p>"; open=true; }
      else out+=a(l[0],l[1]);
    });
    return out+(open?"</div>":"");
  }
  function grouped(links){return links.some(function(l){return l[0]==="";});}
  /* "Plain|Lore" becomes the plain words with the lore name as a quieter subtitle; screen readers hear "Plain, Lore". */
  function lbl(t){var p=t.split("|"); return p.length<2?p[0]:'<span class="sn-pl">'+p[0]+'</span><small class="sn-lore"><span class="sn-vh">, </span>'+p[1]+'</small>';}
  function txt(t){return t.split("|").join(", ");}
  function a(href,label,cls){return '<a href="'+href+'"'+(cls?' class="'+cls+'"':'')+(here(href)?' aria-current="page"':'')+'>'+lbl(label)+'</a>';}

  /* A page with its own header and no top bar (the Sanctum) still gets the menu, so nobody is stuck there. */
  var BAR_CSS=[
  ".sn-bar{position:sticky;top:0;z-index:60;background:rgba(0,0,0,.94);border-bottom:2px solid #51bf57}",
  ".sn-bar .sn-in{max-width:1320px;margin:0 auto;padding:8px max(3vw,14px);display:flex;align-items:center;justify-content:space-between;gap:12px}",
  ".sn-bar .sn-brand a{display:inline-flex;align-items:center;gap:9px;color:#fff;text-decoration:none;font:600 15px/1 Oswald,'Arial Narrow',sans-serif;letter-spacing:.08em;white-space:nowrap}",
  ".sn-bar .sn-brand img{width:28px;height:28px;border-radius:50%;display:block}",
  ".sn-bar .sn-brand span span{color:#fefc8f}",
  ".sn-bar .sitenav{font:300 1.02rem Oswald,'Arial Narrow',sans-serif;letter-spacing:.06em}",
  ".sn-bar .sitenav a{color:#fff;text-decoration:none;padding:6px 0;border-bottom:2px solid transparent}",
  ".sn-bar .sitenav a:hover,.sn-bar .sitenav a[aria-current]{color:#fefc8f;border-bottom-color:#fefc8f}",
  ".sn-bar .sitenav a.act,.sn-bar .sitenav a.act:hover{color:#000;border-bottom:0}",
  "@media (max-width:760px){.sn-bar .sn-brand a{font-size:clamp(.8rem,3.5vw,1rem)}.sn-bar .sn-brand img{width:24px;height:24px}}"
  ].join("\n");
  function addBar(){
    var st=document.createElement("style"); st.textContent=BAR_CSS; document.head.appendChild(st);
    var bar=document.createElement("div"); bar.className="sn-bar";
    if(document.querySelector("header,[role=banner]")){ bar.setAttribute("role","region"); bar.setAttribute("aria-label","Site bar"); } else bar.setAttribute("role","banner");
    bar.innerHTML='<div class="sn-in"><div class="sn-brand"><a href="/home/" title="The Crossroads (home page)"><img src="/assets/falcon-64.png" alt="" width="28" height="28"><span>PROLOGIC <span>STRATEGIES</span></span></a></div>'+
      '<nav class="sitenav" aria-label="Site"><a href="/home/">Home</a></nav></div>';
    document.body.insertBefore(bar, document.body.firstChild);
    return bar.querySelector("nav.sitenav");
  }

  function build(){
    var nav=document.querySelector("nav.sitenav"); if(!nav) nav=addBar();
    var st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st);
    var cur=areaOf(location.pathname);
    nav.classList.add("sn2");
    var html='<a href="'+HOME[0]+'" class="sn-home" title="Home: the Crossroads" aria-label="Home, the Crossroads"'+(here(HOME[0])?' aria-current="page"':'')+'>'+HOUSE+'<span class="sn-hl">'+lbl("Home|Crossroads")+'</span></a>';
    html+=a(QUICK[0],QUICK[1],QUICK[2]);
    AREAS.forEach(function(ar){
      var isHere=ar.key===cur;
      if(ar.links.length===1){
        html+='<a href="'+ar.links[0][0]+'" class="sn-door'+(isHere?' here':'')+'"'+(here(ar.links[0][0])?' aria-current="page"':'')+'>'+lbl(ar.short)+'</a>';
        return;
      }
      html+='<div class="sn-more sn-door'+(isHere?' here':'')+'"><button type="button" aria-expanded="false" aria-controls="sn-'+ar.key+'"><span class="sn-st">'+lbl(ar.short)+'</span>'+CHEV+'</button>'+
        '<div class="sn-drop'+(grouped(ar.links)?' sn-cols':'')+'" id="sn-'+ar.key+'" role="group" aria-label="'+txt(ar.label)+'">'+items(ar.links)+'</div></div>';
    });
    html+='<div class="sn-more sn-burger-wrap"><button type="button" class="sn-burger" aria-expanded="false" aria-controls="sn-all">Menu'+CHEV+'</button>'+
      '<div class="sn-drop" id="sn-all">'+AREAS.map(function(ar){
        return '<p class="sn-area'+(ar.key===cur?' here':'')+'">'+txt(ar.label).replace(", "," \u00b7 ")+'</p>'+items(ar.links);
      }).join("")+'</div></div>';
    /* Sound cues: an opt-in accessibility option, off until pressed (audio-cues.js). */
    html+='<button type="button" class="sn-cues" data-cues-toggle aria-pressed="false">'+SPEAKER+'<span class="sn-ct">Sound cues</span><span class="sn-ct"> for links and switches</span><small class="cue-st" aria-hidden="true">off</small></button>';
    html+=a(ACTION[0],ACTION[1],"act");
    nav.innerHTML=html;
    if(window.PrologicAudioCues) PrologicAudioCues.paint();

    var pairs=[].map.call(nav.querySelectorAll(".sn-more"),function(w){return {btn:w.querySelector("button"),dd:w.querySelector(".sn-drop"),wrap:w};});
    function close(except){pairs.forEach(function(x){ if(x!==except){x.dd.classList.remove("open"); x.btn.setAttribute("aria-expanded","false");} });}
    pairs.forEach(function(x){
      x.btn.addEventListener("click",function(e){
        e.stopPropagation(); var v=!x.dd.classList.contains("open"); close(x);
        x.dd.classList.toggle("open",v); x.btn.setAttribute("aria-expanded",v?"true":"false");
      });
      x.dd.addEventListener("click",function(e){if(e.target.closest("a")) close();});
    });
    document.addEventListener("click",function(e){if(!nav.contains(e.target)) close();});
    document.addEventListener("keydown",function(e){
      if(e.key!=="Escape") return;
      pairs.forEach(function(x){ if(x.dd.classList.contains("open")){ close(); x.btn.focus(); } });
    });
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

  /* Sound cues for people who navigate by ear (off until they turn it on). */
  if(!window.PrologicAudioCues&&!document.querySelector('script[src*="audio-cues.js"]')){
    var ac=document.createElement("script"); ac.src="/assets/audio-cues.js?v=1207i"; ac.async=false; document.head.appendChild(ac);
  }

  /* The ladder, the front door tour and the Town Map's rung toasts (list lives in town.js). */
  if(!window.PrologicTown&&!document.querySelector('script[src*="town.js"]')){
    var tw=document.createElement("script"); tw.src="/assets/town.js?v=1207h"; tw.defer=true; document.head.appendChild(tw);
  }

  /* Sign-in (settings in auth-config.js; off until they're filled in). Config first, then the script. */
  if(!window.PrologicAuth&&!document.querySelector('script[src*="auth.js"]')){
    ["/assets/auth-config.js?v=1207h","/assets/auth.js?v=1207h"].forEach(function(src){ var x=document.createElement("script"); x.src=src; x.async=false; document.head.appendChild(x); });
  }
  /* Blue-pencil pins on art still open for commission (list lives in commissions.js). */
  if(!window.Commissions&&!document.querySelector('script[src*="commissions.js"]')){
    var cs=document.createElement("script"); cs.src="/assets/commissions.js?v=1205s"; cs.defer=true; document.head.appendChild(cs);
  }

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",build); else build();
})();
