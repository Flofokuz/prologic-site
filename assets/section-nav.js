/* Section menu: one shared piece for every page.
   It reads the page's own <section> headings, so a page needs no setup:
   add <script src="/assets/section-nav.js" defer></script> and it builds itself.
   Wide screens: a menu floating on the left that marks the section you're in.
   Phones and tablets: a "Sections" pill bottom-left that opens the same list.
   Opt out per section with data-nav="off"; shorten a label with data-nav-label="...". */
(function(){
  "use strict";
  var MIN = 3;            // fewer sections than this and the page doesn't need a menu
  var WIDE = 1240;        // px: room beside the 860px column for the floating menu

  function slug(s){return s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40)||"section";}

  function collect(){
    var out=[], used={};
    var secs=document.querySelectorAll("section");
    for(var i=0;i<secs.length;i++){
      var s=secs[i]; if(s.getAttribute("data-nav")==="off") continue;
      if(s.parentElement && s.parentElement.closest && s.parentElement.closest("section")) continue; // top level only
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
  /* wide: floating rail */
  ".snav-rail{position:fixed;z-index:50;top:50%;left:max(14px,calc((100vw - 860px)/2 - 210px));width:180px;transform:translate(-8px,-50%);opacity:0;pointer-events:none;transition:opacity .25s ease,transform .25s ease}",
  ".snav-rail.on{opacity:1;transform:translate(0,-50%);pointer-events:auto}",
  ".snav-rail p{margin:0 0 8px 14px;font:600 11px/1.3 var(--font-body,system-ui,sans-serif);letter-spacing:.14em;text-transform:uppercase;color:var(--sn-muted)}",
  ".snav-rail ol{list-style:none;margin:0;padding:0;border-left:2px solid var(--sn-line);max-height:70vh;overflow:auto}",
  ".snav-rail li a{display:block;margin-left:-2px;padding:6px 0 6px 12px;border-left:2px solid transparent;color:var(--sn-muted);font-size:14px;line-height:1.3;transition:color .15s ease,border-color .15s ease}",
  ".snav-rail li a:hover{color:var(--sn-text)}",
  ".snav-rail li a[aria-current=true]{color:var(--sn-text);border-left-color:var(--sn-on);font-weight:600}",
  /* narrow: pill + sheet */
  ".snav-pill{position:fixed;z-index:59;left:16px;bottom:16px;display:none;align-items:center;gap:8px;max-width:calc(100vw - 190px);padding:10px 14px;border-radius:999px;border:1px solid var(--sn-hi);background:var(--sn-bg);color:var(--sn-text);font:600 14px/1.2 var(--font-body,system-ui,sans-serif);cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.5);opacity:0;transform:translateY(8px);transition:opacity .2s ease,transform .2s ease}",
  ".snav-pill.on{opacity:1;transform:none}",
  ".snav-pill span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".snav-pill b{color:var(--sn-hi);font-weight:600;flex:none}",
  ".snav-sheet{position:fixed;z-index:61;left:16px;bottom:72px;width:min(330px,calc(100vw - 32px));max-height:min(70vh,520px);overflow:auto;background:var(--sn-bg);border:1px solid var(--sn-line);border-radius:14px;padding:8px;box-shadow:0 10px 30px rgba(0,0,0,.6)}",
  ".snav-sheet[hidden]{display:none}",
  ".snav-sheet ol{list-style:none;margin:0;padding:0}",
  ".snav-sheet a{display:flex;gap:10px;align-items:baseline;padding:12px;border-radius:10px;color:var(--sn-muted);font-size:16px;line-height:1.3}",
  ".snav-sheet a i{font:600 12px/1 var(--font-body,system-ui,sans-serif);font-style:normal;color:var(--sn-muted);min-width:1.6em}",
  ".snav-sheet a[aria-current=true]{color:var(--sn-text);background:rgba(255,255,255,.06);box-shadow:inset 3px 0 0 var(--sn-on)}",
  "@media (max-width:"+(WIDE-1)+"px){.snav-rail{display:none}.snav-pill{display:inline-flex}}",
  "@media (min-width:"+WIDE+"px){.snav-pill,.snav-sheet{display:none!important}}",
  "@media (prefers-reduced-motion:reduce){.snav-rail,.snav-pill,.snav-rail li a{transition:none}}",
  "@media print{.snav{display:none!important}}"
  ].join("\n");

  function build(){
    var items=collect(); if(items.length<MIN) return;
    var st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st);
    var smooth=!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);

    var links=items.map(function(it,i){return '<li><a href="#'+it.id+'" data-i="'+i+'">'+esc(it.label)+'</a></li>';}).join("");
    var rail=document.createElement("nav"); rail.className="snav snav-rail"; rail.setAttribute("aria-label","On this page");
    rail.innerHTML='<p>On this page</p><ol>'+links+'</ol>';

    var pill=document.createElement("button"); pill.type="button"; pill.className="snav snav-pill";
    pill.setAttribute("aria-expanded","false"); pill.setAttribute("aria-controls","snav-sheet");
    pill.innerHTML='<b>Sections</b><span></span>';

    var sheet=document.createElement("nav"); sheet.className="snav snav-sheet"; sheet.id="snav-sheet"; sheet.hidden=true; sheet.setAttribute("aria-label","On this page");
    sheet.innerHTML='<ol>'+items.map(function(it,i){return '<li><a href="#'+it.id+'" data-i="'+i+'"><i>'+(i+1)+'</i>'+esc(it.label)+'</a></li>';}).join("")+'</ol>';

    document.body.appendChild(rail); document.body.appendChild(pill); document.body.appendChild(sheet);

    function openSheet(v){sheet.hidden=!v; pill.setAttribute("aria-expanded",v?"true":"false"); if(v){var c=sheet.querySelector('[aria-current=true]')||sheet.querySelector("a"); if(c) c.focus();}}
    pill.addEventListener("click",function(){openSheet(sheet.hidden);});
    document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!sheet.hidden){openSheet(false); pill.focus();}});
    document.addEventListener("click",function(e){if(!sheet.hidden&&!sheet.contains(e.target)&&!pill.contains(e.target)) openSheet(false);});

    function jump(e){
      var a=e.target.closest&&e.target.closest("a[data-i]"); if(!a) return;
      var it=items[+a.getAttribute("data-i")]; if(!it) return;
      e.preventDefault(); openSheet(false);
      it.sec.scrollIntoView({behavior:smooth?"smooth":"auto",block:"start"});
      if(history.replaceState) history.replaceState(null,"","#"+it.id);
      var h=it.sec.querySelector("h2"); if(h){h.setAttribute("tabindex","-1"); h.focus({preventScroll:true});}
    }
    rail.addEventListener("click",jump); sheet.addEventListener("click",jump);

    var cur=-1;
    function mark(i){
      if(i===cur) return; cur=i;
      [rail,sheet].forEach(function(n){var as=n.querySelectorAll("a[data-i]"); for(var k=0;k<as.length;k++) as[k].setAttribute("aria-current",+as[k].getAttribute("data-i")===i?"true":"false");});
      pill.querySelector("span").textContent=i>=0?(i+1)+"/"+items.length+" · "+items[i].label:"";
      var on=rail.querySelector('[aria-current=true]'); if(on&&on.scrollIntoView&&rail.classList.contains("on")){var ol=rail.querySelector("ol"); var t=on.offsetTop-ol.clientHeight/2; ol.scrollTop=t;}
    }
    var ticking=false;
    function update(){
      ticking=false;
      var line=window.innerHeight*0.35, i=-1;
      for(var k=0;k<items.length;k++){ if(items[k].sec.getBoundingClientRect().top<=line) i=k; else break; }
      var first=items[0].sec.getBoundingClientRect().top;
      var show=first<window.innerHeight*0.6;
      rail.classList.toggle("on",show); pill.classList.toggle("on",show);
      if(!show) openSheet(false);
      mark(i<0?0:i);
    }
    window.addEventListener("scroll",function(){if(!ticking){ticking=true; requestAnimationFrame(update);}},{passive:true});
    window.addEventListener("resize",update);
    update();
  }
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"}[c];});}
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",build); else build();
})();
