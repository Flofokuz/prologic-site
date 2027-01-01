/* Top bar + Campus sidebar: one list for the whole site, so every page shows the same menu.
   Edit the lists here and every page follows. The page's own links stay as a fallback if this doesn't load.
   Adding a page to the site? Also list it in _tools/pages.json; the site check fails until you do, so nothing gets buried.
   The campus has four wings and the Pocket. Each wing has a lane color AND a symbol (see .lane-* in site.css),
   and its name is always written out, so nothing is said by color alone:
     The Gameplan (neon green, brighter than the "free" green)- the core: Ground Level, W.I.N., the Quest Board, Services.
     The Network  (deep blue)- the team, the show, the Cinema, commissions.
     The Workshop (orange)   - the free tools and the games. Tandem with The Study.
     The Study    (lavender) - the Hall, the Casebook, the Sanctum. Tandem with The Workshop.
   Lane colors stay clear of the offer pay colors (green free, yellow one-time, red monthly),
   so a wing or a path line never reads as a price. The path lines (path-lines.js) use these same colors.
     Pocket       (white)   - your progress, on every page.
   The Campus button opens the sidebar; the wing you're in opens in it, marked "you are here". Wing labels are drafts for Flofokuz to rename. */
(function(){
  "use strict";
  /* The Crossroads is the home page: the bar shows it first, with a house, and the brand links there too. */
  var HOME=["/home/","Crossroads"];
  var HOUSE='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 7.5L8 2.5l6 5M3.8 6.3V13.5h3V9.8h2.4v3.7h3V6.3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  var DOOR='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 14V2.5h8V14M2.5 14h11M9.6 8.4h.01" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SPEAKER='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 6v4h2.6L8.5 13V3L5.1 6z" fill="currentColor"/><path d="M10.6 5.6a3.4 3.4 0 0 1 0 4.8M12.4 3.9a5.8 5.8 0 0 1 0 8.2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
  var BARS='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  /* Plain words first, the lore name second: write a label as "Plain|Lore" and the menu shows the lore as a subtitle.
     A link's third item can be "new" (opens in a new tab: tools and games, so visitors keep their place on campus)
     and/or a lane class ("lane-study") when it belongs to another wing, like the Workbench shortcut. */
  var AREAS=[
    {key:"gameplan",name:"Gameplan",label:"Get started and get work|The Gameplan",links:[
      ["/gameplan/","Overview|The Gameplan"],["/gameplan/business/","Official business|The Front Desk"],
      ["","Ground Level"],["/gameplan/ground-level/","Start here|Ground Level"],["/gameplan/ground-level/tour/","Member levels|Campus Tour"],["/gameplan/ground-level/bring-it-in/","Send us anything|Bring It In"],["/gameplan/ground-level/join-the-team/","Join the team|Ground Level crew"],
      ["","Work"],["/gameplan/win/","Workforce board|W.I.N."],["/gameplan/quest-board/","Jobs|Quest Board"],
      ["","Services"],["/gameplan/services/","All services"],["/gameplan/services/internet/","Home internet|Internet"],["/gameplan/services/tech-buddy/","Tech help|Tech Buddy"]
    ]},
    {key:"network",name:"Network",label:"People and the show|The Network",links:[
      ["/network/","Overview|The Network"],
      ["","The team"],["/network/team/","Our network|The Extended Team"],["/network/team/flofokuz/","About|Flofokuz"],["/network/team/marcus/","Marcus|Pathfinders"],["/network/team/leon/","Leon"],["/network/team/clement/","Clement"],["/network/team/ronnie/","Ronnie"],
      ["","The show and art"],["/network/xtra-hype/","Live show|Xtra Hype","lane-show"],["/network/cinema/","Motion comics|The Cinema","lane-show"],["/network/commissions/","Artist jobs|Commissions"]
    ]},
    {key:"workshop",name:"Workshop",label:"Tools and games|The Workshop",links:[
      ["/workshop/","Overview|The Workshop"],
      ["","Prologic OS"],["/workshop/os/","All tools|Prologic OS","new"],["/workshop/os/flow-state/","Flow check|Flow State","new"],["/workshop/os/quest-ledger/","Player sheet|Quest Ledger","new"],["/workshop/os/floup/","Lead ledger|FloUp","new"],["/workshop/os/tree/","Table costs|T.R.E.E.","new"],
      ["","Playtest"],["/workshop/playtest/","Games|The Playtest Table","new"],["/workshop/playtest/siege-a-salt/","Zombie survival|Siege A Salt","new"],["/workshop/playtest/driftown/","Driftown","new"],["/workshop/playtest/strategems/","StrateGems","new"],["/workshop/playtest/falcon-trials/","Falcon Trials","new"],["/workshop/playtest/blockage/","Blockage","new"],
      ["","Music"],["/hum/","Hum a beat, sing a song|Humm-onizer","new"],
      ["","Shortcut to The Study"],["/study/casebook/workbench/","Fix a system|Five Gates Workbench","new lane-study"]
    ]},
    {key:"study",name:"Study",label:"Ideas and cases|The Study",links:[
      ["/study/","Overview|The Study"],
      ["","The Hall"],["/study/hall/","Roles explained|Hall of the Empty Throne"],["/study/hall/#round-table","The eight offices|The Round Table"],["/study/hall/empty-throne/","The empty seat|Throne of Context"],["/study/hall/role-translator/","Job title decoder|Role Translator","new"],
      ["","The Casebook"],["/study/casebook/","Case studies|The Casebook"],["/study/casebook/ai-whistleblower/","Case file|The AI whistleblower"],["/study/casebook/dangerous-ai-in-fiction/","Case file|Dangerous AI in fiction"],["/study/casebook/workbench/","Fix a system|Five Gates Workbench","new"],
      ["","Know your rights"],["/study/law/","Start here|The Letter of the Law","new"],["/study/next-move/","Denied or stuck?|What's My Next Move?","new"],["/study/settle/","With somebody you know?|Settle It Between Us","new"],["/study/how-far/","Police did you wrong?|How Far Do I Take It?","new"],["/study/foia/","Ask for the records|Flo FOIA","new"],["/study/explainers/ladder-of-law/","Police rules, by state|Ladder of Law"],["/study/explainers/constitution/","Read it in a week|The Constitution","new"],
      ["","How it works"],["/study/explainers/","How it works|Explainers"],["/study/explainers/two-snakes/","Two loops|The Two Snakes"],["/study/explainers/storybook/","Picture archive|The Storybook"],["/study/explainers/strategems-abilities/","Card rules|StrateGems: the 12 abilities"],
      ["","The Sanctum"],["/study/sanctum/","Study room|The Sanctum"]
    ]},
    {key:"pocket",name:"Pocket",label:"Your progress|Your Pocket",links:[["/gameplan/ground-level/pocket/","Your progress|Your Pocket"]]}
  ];
  var ACTION=["/home/#pullup","Contact|Pull up"];
  var reduce=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* Which wing a page is in, by its address. */
  function areaOf(p){
    if(/^\/gameplan\/ground-level\/pocket\//i.test(p)) return "pocket";
    var m=/^\/(gameplan|network|workshop|study)\//i.exec(p);
    return m?m[1].toLowerCase():"";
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
  ".sitenav.sn2 a.sn-home{display:inline-flex;align-items:center;gap:6px}",
  ".sitenav.sn2 a.sn-home svg{width:15px;height:15px;flex:none}",
  /* plain words first; the lore name sits under them, smaller and quieter */
  ".sn-foot{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px 18px;padding:18px 16px 96px;border-top:1px solid #2b2b2b;margin-top:28px;font:14px/1.5 system-ui,-apple-system,'Segoe UI',sans-serif;color:#bdbdbd;position:relative;z-index:1}",
  ".sn-foot a{color:#e8e8e8;text-decoration:underline;text-underline-offset:3px}.sn-foot a:hover,.sn-foot a:focus-visible{color:#fefc8f}",
  ".sn-foot .sn-vh{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}",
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
  /* lane colors and symbols, repeated here so pages without site.css (the Sanctum, the games) still get them */
  ".lane-gameplan{--lane:#39ff14;--lane-sym:'\\265F\\FE0E'}.lane-network{--lane:#3d7bdc;--lane-sym:'\\2726'}.lane-show{--lane:#ff3b2f;--lane-sym:'\\25CF'}.lane-workshop{--lane:#ff8c00;--lane-sym:'\\2699\\FE0E'}.lane-study{--lane:#b58cff;--lane-sym:'\\263D'}.lane-pocket{--lane:#ffffff;--lane-sym:'\\25CB'}",
  ".lane-mark::before{content:var(--lane-sym);content:var(--lane-sym) / '';display:inline-block;font-style:normal}",
  ".sitenav.sn2 button.sn-camp{gap:7px}",
  ".sitenav.sn2 button.sn-camp svg{width:16px;height:16px;transform:none}",
  /* the Campus sidebar */
  ".sn-side{position:fixed;z-index:80;top:0;bottom:0;left:0;width:min(380px,92vw);overflow-y:auto;background:var(--panel,#0e0e0e);border-right:2px solid #51bf57;box-shadow:12px 0 30px rgba(0,0,0,.6);padding:14px 14px 40px;transform:translateX(-104%);visibility:hidden;transition:transform .28s ease,visibility 0s linear .28s;font:300 1.02rem Oswald,'Arial Narrow',sans-serif;letter-spacing:.04em;color:#fff}",
  ".sn-side.open{transform:none;visibility:visible;transition:transform .28s ease,visibility 0s}",
  ".sn-shade{position:fixed;inset:0;z-index:79;background:rgba(0,0,0,.55);display:none}",
  ".sn-shade.open{display:block}",
  ".sn-side .sn-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 10px}",
  ".sn-side .sn-top h2{margin:0;font:400 1.4rem Oswald,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#fff;text-shadow:none}",
  ".sn-side .sn-x{font:inherit;color:#fff;background:none;border:1px solid rgba(255,255,255,.4);border-radius:10px;min-height:44px;padding:6px 14px;cursor:pointer}",
  ".sn-side .sn-home2{display:flex;align-items:center;gap:8px;min-height:44px;padding:8px 10px;color:#fff;text-decoration:none;border-radius:8px}",
  ".sn-side .sn-home2 svg{width:16px;height:16px}",
  ".sn-side details{border:1px solid rgba(255,255,255,.12);border-left:5px solid var(--lane);border-radius:12px;margin:8px 0;background:rgba(255,255,255,.02)}",
  ".sn-side summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:10px;min-height:48px;padding:8px 12px;color:var(--lane)}",
  ".sn-side summary::-webkit-details-marker{display:none}",
  ".sn-side summary::after{content:'+';margin-left:auto;font-size:1.3em;color:var(--lane)}",
  ".sn-side details[open]>summary::after{content:'\\2212'}",
  ".sn-side summary .sn-sym{width:1.2em;text-align:center}",
  ".sn-side summary .sn-wn{display:block;font-weight:400;font-size:1.12em;text-transform:uppercase;letter-spacing:.1em}",
  ".sn-side summary .sn-wl{display:block;font-size:.78em;color:rgba(255,255,255,.7);letter-spacing:.04em}",
  ".sn-side summary .sn-here{white-space:nowrap;font-size:.72em;color:#000;background:var(--lane);border-radius:999px;padding:1px 8px;letter-spacing:.06em}",
  ".sn-side .sn-list{display:grid;gap:2px;padding:0 8px 10px}",
  ".sn-side .sn-list a{display:block;padding:9px 10px;border-radius:8px;color:#fff;text-decoration:none;min-height:40px}",
  ".sn-side .sn-list a:hover,.sn-side .sn-list a[aria-current]{background:rgba(255,255,255,.07)}",
  ".sn-side .sn-list a[aria-current]{box-shadow:inset 3px 0 0 var(--lane)}",
  ".sn-side .sn-list a[class*='lane-']{color:var(--lane)}",
  ".sn-side .sn-list a .sn-lore{display:inline;margin-left:8px;font-size:.8em;color:rgba(255,255,255,.62)}",
  ".sn-side .sn-list a .sn-lore::before{content:'\\00b7  '}",
  ".sn-side .sn-list a .sn-nt{font-size:.75em;color:rgba(255,255,255,.55);margin-left:6px}",
  ".sn-side .sn-sub{font-size:.7em;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.55);padding:8px 10px 2px;margin:0}",
  ".sn-side .sn-vh{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}",
  ".sn-side a:focus-visible,.sn-side summary:focus-visible,.sn-side button:focus-visible{outline:3px solid #fefc8f;outline-offset:2px}",
  "@media (prefers-reduced-motion:reduce){.sn-side{transition:none!important}}",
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
  " .sitenav.sn2 button.sn-camp .sn-cl{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}",
  " .sitenav.sn2 button.sn-camp svg{width:24px;height:24px}",
  
  " .sn-drop{position:fixed;top:56px;right:12px;left:12px;min-width:0}",
  " .sitenav.sn2 .sn-drop a{padding:12px 12px;font-size:1.1rem}",
  " .sn-drop.sn-cols{grid-template-columns:1fr!important}",
  "}",
  /* small phones: the falcon stands in for the wordmark (the words stay for screen readers) so nothing overlaps */
  "@media (max-width:460px){.topbar .brand .bt,.sn-bar .sn-brand a > span{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}.topbar .brand img,.sn-bar .sn-brand img{width:34px!important;height:34px!important}}",
  "@media (prefers-reduced-motion:reduce){.sn-drop,.sitenav.sn2 button svg{transition:none!important}}"
  ].join("\n");

  var CHEV='<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  function here(href){var p=location.pathname.replace(/index\.html$/,""); var h=href.split("#")[0]; return h&&h===p&&href.indexOf("#")<0;}
  /* "Plain|Lore" becomes the plain words with the lore name as a quieter subtitle; screen readers hear "Plain, Lore". */
  function lbl(t){var p=t.split("|"); return p.length<2?p[0]:'<span class="sn-pl">'+p[0]+'</span><small class="sn-lore"><span class="sn-vh">, </span>'+p[1]+'</small>';}
  function txt(t){return t.split("|").join(", ");}
  function a(href,label,cls,flags){
    flags=flags||""; var nt=/\bnew\b/.test(flags), lane=(/\blane-[a-z]+/.exec(flags)||[""])[0];
    var c=[cls,lane].filter(Boolean).join(" ");
    return '<a href="'+href+'"'+(c?' class="'+c+'"':'')+(nt?' target="_blank" rel="noopener"':'')+(here(href)?' aria-current="page"':'')+'>'+lbl(label)+
      (nt?'<span class="sn-nt" aria-hidden="true">&#8599;</span><span class="sn-vh"> (opens in a new tab)</span>':'')+'</a>';
  }
  /* A wing's links, sorted into groups wherever an entry starts with "" (the group's name). */
  function items(links){
    var out="",open=false;
    links.forEach(function(l){
      if(l[0]===""){ if(open) out+="</div>"; out+='<div class="sn-grp" role="group" aria-label="'+l[1]+'"><p class="sn-sub" aria-hidden="true">'+l[1]+"</p>"; open=true; }
      else out+=a(l[0],l[1],"",l[2]);
    });
    return out+(open?"</div>":"");
  }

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
    bar.innerHTML='<div class="sn-in"><div class="sn-brand"><a href="/home/" title="The Crossroads (home page)" aria-label="Prologic Strategies, home"><img src="/assets/falcon-64.png" alt="Prologic Strategies falcon logo" width="28" height="28"><span>PROLOGIC <span>STRATEGIES</span></span></a></div>'+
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
    /* Campus: opens the sidebar with every wing */
    html+='<button type="button" class="sn-camp" aria-expanded="false" aria-controls="sn-side">'+BARS+'<span class="sn-cl">Campus</span></button>';
    /* Sound cues: an opt-in accessibility option, off until pressed (audio-cues.js). */
    html+='<button type="button" class="sn-cues" data-cues-toggle aria-pressed="false">'+SPEAKER+'<span class="sn-ct">Sound cues</span><span class="sn-ct"> for links and switches</span><small class="cue-st" aria-hidden="true">off</small></button>';
    html+=a(ACTION[0],ACTION[1],"act");
    nav.innerHTML=html;
    if(window.PrologicAudioCues) PrologicAudioCues.paint();

    /* the sidebar: one group per wing; the wing you're in starts open */
    var side=document.createElement("nav"); side.className="sn-side"; side.id="sn-side"; side.setAttribute("aria-label","Campus");
    side.innerHTML='<div class="sn-top"><h2>Campus</h2><button type="button" class="sn-x">Close</button></div>'+
      '<a class="sn-home2" href="/home/"'+(here("/home/")?' aria-current="page"':'')+'>'+HOUSE+'Home &middot; the Crossroads</a>'+
      '<a class="sn-home2" href="/doors/">'+DOOR+'The front door</a>'+
      AREAS.map(function(ar){
        var lp=ar.label.split("|");
        return '<details class="lane-'+ar.key+'"'+(ar.key===cur?' open':'')+'><summary>'+
          '<span class="sn-sym lane-mark" aria-hidden="true"></span><span><span class="sn-wn">'+ar.name+'</span><span class="sn-wl">'+lp[0]+'</span></span>'+
          (ar.key===cur?'<span class="sn-here">you are here</span>':'')+'</summary>'+
          '<div class="sn-list">'+items(ar.links)+'</div></details>';
      }).join("");
    var shade=document.createElement("div"); shade.className="sn-shade";
    document.body.appendChild(shade); document.body.appendChild(side);
    var camp=nav.querySelector(".sn-camp"), x=side.querySelector(".sn-x");
    function setOpen(v,back){
      side.classList.toggle("open",v); shade.classList.toggle("open",v); camp.setAttribute("aria-expanded",v?"true":"false");
      if(v){ setTimeout(function(){ x.focus(); },30); } else if(back) camp.focus();
    }
    camp.addEventListener("click",function(){ setOpen(!side.classList.contains("open")); });
    x.addEventListener("click",function(){ setOpen(false,true); });
    shade.addEventListener("click",function(){ setOpen(false,true); });
    side.addEventListener("click",function(e){ var l=e.target.closest("a"); if(l&&!l.target) setOpen(false); });
    document.addEventListener("keydown",function(e){
      if(e.key==="Escape"&&side.classList.contains("open")){ setOpen(false,true); return; }
      /* keep Tab inside the open sidebar */
      if(e.key==="Tab"&&side.classList.contains("open")){
        var f=[].filter.call(side.querySelectorAll("a,summary,button"),function(el){return el.offsetParent!==null;});
        if(!f.length) return; var first=f[0],last=f[f.length-1];
        if(e.shiftKey&&document.activeElement===first){ e.preventDefault(); last.focus(); }
        else if(!e.shiftKey&&document.activeElement===last){ e.preventDefault(); first.focus(); }
      }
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

  /* Tools, games and other websites open in a new tab (new-tab.js). */
  if(!window.PrologicNewTab&&!document.querySelector('script[src*="new-tab.js"]')){
    var nt=document.createElement("script"); nt.src="/assets/new-tab.js?v=1211a"; nt.defer=true; document.head.appendChild(nt);
  }
  /* Sound cues for people who navigate by ear (off until they turn it on). */
  if(!window.PrologicAudioCues&&!document.querySelector('script[src*="audio-cues.js"]')){
    var ac=document.createElement("script"); ac.src="/assets/audio-cues.js?v=1207i"; ac.async=false; document.head.appendChild(ac);
  }

  /* The ladder, the front door tour and the Town Map's rung toasts (list lives in town.js). */
  if(!window.PrologicTown&&!document.querySelector('script[src*="town.js"]')){
    var tw=document.createElement("script"); tw.src="/assets/town.js?v=1228a"; tw.defer=true; document.head.appendChild(tw);
  }

  /* Footer strip: privacy, terms and our partner network on every page. */
  if(!document.querySelector(".sn-foot")){
    var ft=document.createElement("nav"); ft.className="sn-foot"; ft.setAttribute("aria-label","Site footer");
    ft.innerHTML='<a href="/privacy/">Privacy</a><a href="/terms/">Terms</a>'+
      '<span class="sn-foot-p">Partner network: <a href="https://theapexcollective.us/" target="_blank" rel="noopener">The Apex Collective<span class="sn-vh"> (opens in a new tab)</span></a></span>'+
      '<a href="/allies/#partners">All our allies</a>';
    document.body.appendChild(ft);
  }

  /* Shared corner pieces, loaded from here so a new page can't miss them:
     the Offers cards (bottom left) and Back to top beside them.
     data-offers="off" or data-quiet on <html> leaves the offers off a page. */
  function piece(file,ver,flag){
    if((flag&&window[flag])||document.querySelector('script[src*="/'+file+'"]')) return;
    var s=document.createElement("script"); s.src="/assets/"+file+"?v="+ver; s.async=false; document.head.appendChild(s);
  }
  var root=document.documentElement;
  if(!root.hasAttribute("data-quiet")&&root.getAttribute("data-offers")!=="off"){
    piece("stream-cards.js","1225a","PROLOGIC_CARDS"); piece("showcase.js","1228a","PrologicShowcase");
  }
  piece("to-top.js","1228a","PrologicToTop");

  /* Path lines: colored walks through the campus (list lives in path-lines.js). */
  if(!window.PrologicWalk&&!document.querySelector('script[src*="path-lines.js"]')){
    var pl=document.createElement("script"); pl.src="/assets/path-lines.js?v=1228a"; pl.defer=true; document.head.appendChild(pl);
  }

  /* Sign-in (settings in auth-config.js; off until they're filled in). Config first, then the script. */
  if(!window.PrologicAuth&&!document.querySelector('script[src*="auth.js"]')){
    ["/assets/auth-config.js?v=1212b","/assets/auth.js?v=0101b"].forEach(function(src){ var x=document.createElement("script"); x.src=src; x.async=false; document.head.appendChild(x); });
  }
  /* Blue-pencil pins on art still open for commission (list lives in commissions.js). */
  if(!window.Commissions&&!document.querySelector('script[src*="commissions.js"]')){
    var cs=document.createElement("script"); cs.src="/assets/commissions.js?v=1228a"; cs.defer=true; document.head.appendChild(cs);
  }

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",build); else build();
})();
