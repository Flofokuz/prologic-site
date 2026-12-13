/* Section menu: one shared piece for every page.
   It reads the page's own <section> headings, so a page needs no setup:
   add <script src="/assets/section-nav.js" defer></script> and it builds itself.
   It shows only the part of the page you're in. Hover, tap or focus it to see every section.
   Wide screens: floats on the left. Phones and tablets: a pill bottom-left.
   Opt out per section with data-nav="off"; shorten a label with data-nav-label="...". */
(function(){
  "use strict";
  var MIN = 3;            // fewer sections than this and the page doesn't need a menu
  var WIDE = 1240;        // px: room beside the 860px column for the floating menu
  var reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  function slug(s){return s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40)||"section";}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];});}

  function collect(){
    var out=[], used={};
    var secs=document.querySelectorAll("section");
    for(var i=0;i<secs.length;i++){
      var s=secs[i]; if(s.getAttribute("data-nav")==="off") continue;
      if(s.parentElement && s.parentElement.closest && s.parentElement.closest("section")) continue;
      var h=s.querySelector("h2"); if(!h) continue;
      var label=(s.getAttribute("data-nav-label")||h.textContent||"").replace(/\s+/g," ").trim();
      if(!label) continue;
      var id=s.id||h.id; if(!id){id=slug(label); while(used[id]||document.getElementById(id)) id+="-x"; h.id=id;}
      used[id]=1; out.push({sec:s,id:id,label:label});
    }
    return out;
  }

  var CSS=[
  ".snav{--sn-bg:var(--panel,#0e0e0e);--sn-line:var(--line,#2b2b2b);--sn-text:var(--text,#fff);--sn-muted:var(--muted,#d2d2d2);--sn-on:var(--green,var(--gold,#51bf57));--sn-hi:var(--yellow,var(--gold,#fefc8f));font-family:var(--font-body,system-ui,sans-serif)}",
  ".snav a{color:inherit;text-decoration:none}",
  ".snav a:focus-visible,.snav button:focus-visible{outline:3px solid var(--sn-hi);outline-offset:2px}",
  ".snav-cur{display:block;transition:opacity .35s ease,transform .35s ease}",
  ".snav-cur.swap{opacity:0;transform:translateY(6px)}",
  ".snav-bar{display:block;height:3px;border-radius:3px;background:var(--sn-line);overflow:hidden}",
  ".snav-bar b{display:block;height:100%;width:0;background:var(--sn-on);transition:width .5s ease}",
  /* wide: floating, shows the current part only */
  ".snav-rail{position:fixed;z-index:50;top:42%;left:max(14px,calc((100vw - 860px)/2 - 214px));width:184px;opacity:0;transform:translateX(-14px);pointer-events:none;transition:opacity .7s ease,transform .7s ease}",
  ".snav-rail.on{opacity:1;transform:none;pointer-events:auto}",
  ".snav-now{display:grid;gap:6px;width:100%;text-align:left;background:color-mix(in srgb,var(--sn-bg) 96%,transparent);border:1px solid var(--sn-line);border-radius:12px;padding:10px 12px;color:var(--sn-text);font:600 15px/1.25 var(--font-display,var(--font-body,system-ui));cursor:pointer}",
  ".snav-now small{font:500 11px/1.2 var(--font-body,system-ui,sans-serif);letter-spacing:.1em;text-transform:uppercase;color:var(--sn-muted)}",
  ".snav-list{list-style:none;margin:6px 0 0;padding:6px;background:var(--sn-bg);border:1px solid var(--sn-line);border-radius:12px;max-height:0;opacity:0;overflow:hidden;visibility:hidden;transition:max-height .45s ease,opacity .3s ease,visibility 0s linear .45s}",
  ".snav-rail:hover .snav-list,.snav-rail:focus-within .snav-list,.snav-rail.open .snav-list{max-height:62vh;opacity:1;visibility:visible;overflow:auto;transition:max-height .45s ease,opacity .3s ease,visibility 0s}",
  ".snav-list a,.snav-sheet a{display:flex;gap:10px;align-items:baseline;padding:8px 10px;border-radius:8px;color:var(--sn-muted);font-size:14px;line-height:1.3}",
  ".snav-list a:hover,.snav-sheet a:hover{color:var(--sn-text)}",
  ".snav-list a i,.snav-sheet a i{font:600 11px/1 var(--font-body,system-ui,sans-serif);font-style:normal;min-width:1.6em;color:var(--sn-muted)}",
  ".snav-list a[aria-current=true],.snav-sheet a[aria-current=true]{color:var(--sn-text);background:rgba(255,255,255,.06);box-shadow:inset 3px 0 0 var(--sn-on)}",
  /* narrow: pill + sheet */
  ".snav-pill{position:fixed;z-index:59;left:16px;bottom:16px;display:none;align-items:center;gap:10px;max-width:calc(100vw - 190px);padding:9px 14px;border-radius:999px;border:1px solid var(--sn-hi);background:var(--sn-bg);color:var(--sn-text);font:600 14px/1.2 var(--font-body,system-ui,sans-serif);cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.5);opacity:0;transform:translateY(14px);pointer-events:none;transition:opacity .6s ease,transform .6s ease}",
  ".snav-pill.on{opacity:1;transform:none;pointer-events:auto}",
  ".snav-pill .snav-cur{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".snav-pill b{color:var(--sn-hi);font-weight:600;flex:none;font-variant-numeric:tabular-nums}",
  ".snav-sheet{position:fixed;z-index:61;left:16px;bottom:72px;width:min(330px,calc(100vw - 32px));max-height:min(70vh,520px);overflow:auto;background:var(--sn-bg);border:1px solid var(--sn-line);border-radius:14px;padding:8px;box-shadow:0 10px 30px rgba(0,0,0,.6);opacity:0;transform:translateY(10px);visibility:hidden;transition:opacity .3s ease,transform .3s ease,visibility 0s linear .3s}",
  ".snav-sheet.open{opacity:1;transform:none;visibility:visible;transition:opacity .3s ease,transform .3s ease,visibility 0s}",
  ".snav-sheet ol{list-style:none;margin:0;padding:0}",
  ".snav-sheet a{padding:12px;font-size:16px}",
  ".snav-totop{display:flex;align-items:center;gap:8px;width:100%;margin-top:4px;padding:8px 10px;border:0;border-top:1px solid var(--sn-line);border-radius:0 0 8px 8px;background:transparent;color:var(--sn-hi);font:600 14px/1.2 var(--font-body,system-ui,sans-serif);cursor:pointer;text-align:left}",
  ".snav-totop:hover{color:var(--sn-text)}",
  ".snav-rail>.snav-totop{border:1px solid var(--sn-line);border-radius:999px;margin-top:8px;width:auto;padding:7px 12px;background:color-mix(in srgb,var(--sn-bg) 88%,transparent)}",
  ".snav-sheet .snav-totop{padding:12px;font-size:16px}",
  "@media (max-width:"+(WIDE-1)+"px){.snav-rail{display:none}.snav-pill{display:inline-flex}}",
  /* pages with a sticky bottom button (Home internet) lift the Quest Log; lift the pill with it */
  "@media (max-width:640px){body.ql-lift .snav-pill{bottom:78px}body.ql-lift .snav-sheet{bottom:134px}}",
  /* narrow screens: the sections pill joins the Quest Log button in one control at the bottom right */
  ".corner-dock{position:fixed;z-index:60;right:16px;bottom:16px;display:flex;align-items:stretch;max-width:calc(100vw - 32px);border-radius:999px;box-shadow:0 8px 20px rgba(0,0,0,.5)}",
  ".corner-dock .snav-pill{position:static;max-width:190px;border-radius:999px 0 0 999px;border-right:0;box-shadow:none}",
  ".corner-dock .snav-pill:not(.on){display:none!important}",
  ".corner-dock .ql-tray{position:static;box-shadow:none}",
  ".corner-dock .snav-pill.on+.ql-tray{border-radius:0 999px 999px 0}",
  ".corner-dock~.snav-sheet,.snav-sheet.docked{left:auto;right:16px}",
  "@media (max-width:640px){body.ql-lift .corner-dock{bottom:78px}}",
  "@media (max-width:420px){.corner-dock .snav-pill .snav-cur{display:none}.corner-dock .snav-pill{padding:9px 12px}}",
  "@media print{.corner-dock{display:none!important}}",
  "@media (min-width:"+WIDE+"px){.snav-pill,.snav-sheet{display:none!important}}",
  "@media (prefers-reduced-motion:reduce){.snav,.snav *{transition:none!important}}",
  "@media print{.snav{display:none!important}}"
  ].join("\n");

  /* glide to a spot: eased, about 0.6s, whatever the browser's own smooth scroll does */
  function glide(y){
    if(reduce){window.scrollTo({top:y,behavior:"instant"});return;}
    var start=window.pageYOffset, d=y-start, t0=null, dur=Math.min(900,Math.max(420,Math.abs(d)*0.35));
    function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}
    function step(ts){if(t0===null)t0=ts; var p=Math.min(1,(ts-t0)/dur); window.scrollTo({top:start+d*ease(p),behavior:"instant"}); if(p<1) requestAnimationFrame(step);}
    requestAnimationFrame(step);
  }
  function topOf(el){var off=parseInt(getComputedStyle(document.documentElement).scrollPaddingTop,10)||16; return el.getBoundingClientRect().top+window.pageYOffset-off;}
  window.PrologicGlide=function(el){glide(topOf(el));};

  function build(){
    var items=collect(); if(items.length<MIN) return;
    var st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st);

    var list=items.map(function(it,i){return '<li><a href="#'+it.id+'" data-i="'+i+'"><i>'+(i+1)+'</i>'+esc(it.label)+'</a></li>';}).join("");
    var rail=document.createElement("nav"); rail.className="snav snav-rail"; rail.setAttribute("aria-label","On this page");
    rail.innerHTML='<button type="button" class="snav-now" aria-expanded="false"><small>On this page · <span class="snav-n"></span></small><span class="snav-cur"></span><i class="snav-bar"><b></b></i></button><ol class="snav-list">'+list+'</ol><button type="button" class="snav-totop" data-top>&uarr; Back to top</button>';

    var pill=document.createElement("button"); pill.type="button"; pill.className="snav snav-pill";
    pill.setAttribute("aria-expanded","false"); pill.setAttribute("aria-controls","snav-sheet"); pill.setAttribute("aria-label","Sections on this page");
    pill.innerHTML='<b class="snav-n"></b><span class="snav-cur"></span>';

    var sheet=document.createElement("nav"); sheet.className="snav snav-sheet"; sheet.id="snav-sheet"; sheet.setAttribute("aria-label","On this page");
    sheet.innerHTML='<ol>'+list+'</ol><button type="button" class="snav-totop" data-top>&uarr; Back to top</button>';

    document.body.appendChild(rail); document.body.appendChild(pill); document.body.appendChild(sheet);

    var nowBtn=rail.querySelector(".snav-now");
    function openRail(v){rail.classList.toggle("open",v); nowBtn.setAttribute("aria-expanded",v?"true":"false");}
    nowBtn.addEventListener("click",function(){openRail(!rail.classList.contains("open"));});
    function openSheet(v){sheet.classList.toggle("open",v); pill.setAttribute("aria-expanded",v?"true":"false"); if(v){var c=sheet.querySelector('[aria-current=true]')||sheet.querySelector("a"); if(c) setTimeout(function(){c.focus();},50);}}
    pill.addEventListener("click",function(){openSheet(!sheet.classList.contains("open"));});
    document.addEventListener("keydown",function(e){if(e.key==="Escape"){if(sheet.classList.contains("open")){openSheet(false); pill.focus();} if(rail.classList.contains("open")){openRail(false); nowBtn.focus();}}});
    document.addEventListener("click",function(e){
      if(sheet.classList.contains("open")&&!sheet.contains(e.target)&&!pill.contains(e.target)) openSheet(false);
      if(rail.classList.contains("open")&&!rail.contains(e.target)) openRail(false);
    });

    function jump(e){
      var a=e.target.closest&&e.target.closest("a[data-i]"); if(!a) return;
      var it=items[+a.getAttribute("data-i")]; if(!it) return;
      e.preventDefault(); openSheet(false); openRail(false); if(document.activeElement) document.activeElement.blur();
      glide(topOf(it.sec));
      if(history.replaceState) history.replaceState(null,"","#"+it.id);
    }
    rail.addEventListener("click",jump); sheet.addEventListener("click",jump);
    [rail,sheet].forEach(function(n){var b=n.querySelector("[data-top]"); if(b) b.addEventListener("click",function(){
      openSheet(false); openRail(false); glide(0);
      if(history.replaceState) history.replaceState(null,"",location.pathname+location.search);
      var t=document.getElementById("main")||document.body; if(t&&t.focus){if(!t.hasAttribute("tabindex")) t.setAttribute("tabindex","-1"); setTimeout(function(){t.focus({preventScroll:true});},500);}
    });});

    var cur=-1;
    function mark(i){
      if(i===cur) return; var first=cur<0; cur=i;
      [rail,sheet].forEach(function(n){var as=n.querySelectorAll("a[data-i]"); for(var k=0;k<as.length;k++) as[k].setAttribute("aria-current",+as[k].getAttribute("data-i")===i?"true":"false");});
      var label=items[i].label, n=(i+1)+"/"+items.length;
      [rail,pill].forEach(function(box){
        var c=box.querySelector(".snav-cur"), nn=box.querySelector(".snav-n");
        if(first||reduce){c.textContent=label; nn.textContent=n; return;}
        c.classList.add("swap"); setTimeout(function(){c.textContent=label; nn.textContent=n; c.classList.remove("swap");},180);
      });
      rail.querySelector(".snav-bar b").style.width=((i+1)/items.length*100)+"%";
    }
    var ticking=false, shown=false;
    function update(){
      ticking=false;
      var line=window.innerHeight*0.35, i=0;
      for(var k=0;k<items.length;k++){ if(items[k].sec.getBoundingClientRect().top<=line) i=k; else break; }
      var show=items[0].sec.getBoundingClientRect().top<window.innerHeight*0.6;
      if(show!==shown){shown=show; rail.classList.toggle("on",show); pill.classList.toggle("on",show); if(!show){openSheet(false); openRail(false);}}
      mark(i);
    }
    window.addEventListener("scroll",function(){if(!ticking){ticking=true; requestAnimationFrame(update);}},{passive:true});
    window.addEventListener("resize",update);
    /* Fold the pill and the Quest Log button into one control in the bottom right corner.
       The Quest Log script may load before or after this one, so wait for its button. */
    function dock(){
      var tray=document.querySelector(".ql-tray"); if(!tray||tray.parentNode.classList.contains("corner-dock")) return !!tray;
      var d=document.createElement("div"); d.className="corner-dock"; d.setAttribute("role","region"); d.setAttribute("aria-label","Page tools"); d.setAttribute("data-noref","");
      document.body.appendChild(d); d.appendChild(pill); d.appendChild(tray); sheet.classList.add("docked");
      return true;
    }
    if(!dock()&&window.MutationObserver){
      var mo=new MutationObserver(function(){if(dock()) mo.disconnect();});
      mo.observe(document.body,{childList:true}); setTimeout(function(){mo.disconnect();},15000);
    }
    /* two frames so the first appearance fades in instead of snapping */
    requestAnimationFrame(function(){requestAnimationFrame(update);});
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",build); else build();
})();
