/* =====================================================================
   STREAM CARDS: the one list of offer cards.
   ---------------------------------------------------------------------
   Used in two places:
     • /network/xtra-hype/cards/  (hidden page) rotates them in the corner of the stream.
       Add it in Meld as a browser source. Each card shows a QR code
       for its link, made automatically.
     • The corner showcase on site pages (assets/showcase.js), where
       visitors can click a card, flip through, pause or hide it.
   To add a card: copy one block below, change the words and the url.
   Words inside <em>...</em> show in yellow.
     goal / count: add both to show a progress bar (see the Road to 500 card)
     where: "both" (default), "stream" (stream only) or "site" (site only)
     voice: "claude" marks a card Claude drafted, for Flofokuz to rework.
   Streaming images: _tools/make_stream_cards.py turns this list into
   1080x1350 PNGs for the Stream Kit's ad rotator (saved to the shared project folder, stream-kit/cards/; not committed here).
   ===================================================================== */
window.PROLOGIC_CARDS = [
  {
    tag: "Get on the line",
    head: "Call or text <em>&ldquo;call me&rdquo;</em> to <span class=\"nw\">(520) 525-8633</span>",
    body: "Live from the Boogie Down / Brick City Virtual Studio, Mondays and Fridays at 6:00 PM ET.",
    cta: "Save your seat for the next show",
    url: "https://cal.com/flo-fokuz-yriw4c/xtra-hype-live",
    where: "stream"
  },
  {
    tag: "Find us everywhere",
    head: "<em>@FloFokuz</em> everywhere you watch",
    icons: ["youtube","twitch","instagram","facebook","tiktok"],
    body: "The Bite-Sized Podcast, Mondays 6:00 to 7:30 PM ET, on the Xtra Hype Connection Network.",
    cta: "youtube.com/@FloFokuz",
    url: "https://www.youtube.com/@FloFokuz",
    where: "stream"
  },
  {
    tag: "Personal / Professional / Artistic Development",
    img: "/assets/flo-eye.jpg",
    head: "<em>347-541-8581</em>",
    body: "#DontSleep So #StopPlayin Like #WuddupTho &middot; #Fearless #Community #Recognition",
    cta: "prologicstrategies.com",
    url: "https://prologicstrategies.com/",
    where: "stream"
  },
  {
    tag: "Engagement matters",
    head: "Like · Share · Subscribe · <em>Tap the screen</em>",
    body: "Drop a comment while you're here. It keeps the conversation going.",
    cta: "Werd to the bird.",
    url: "https://www.youtube.com/@FloFokuz"
  },
  {
    tag: "Internet & phone",
    head: "Paying more than <em>$40</em> for internet or a phone line?",
    body: "Free price check. We'll compare what you pay with what you could pay.",
    cta: "prologicstrategies.com/internet",
    url: "https://prologicstrategies.com/gameplan/services/internet/"
  },
  {
    tag: "Food delivery",
    head: "On Medicaid? See if you qualify for <em>food delivery</em>.",
    body: "Sign up yourself in a few minutes. We can help with the form if you want.",
    cta: "Sign up here",
    url: "https://www.levelupservices.org/apply?ref=prince-taylor-8x4i3"
  },
  {
    tag: "Tech Buddy",
    head: "Phone or tablet <em>acting up?</em>",
    body: "Free 30-minute check on Zoom. Plans from $25 a month after that.",
    cta: "Book the free check",
    url: "https://cal.com/flo-fokuz-yriw4c/tech-help"
  },
  {
    tag: "Ground Level: now hiring",
    head: "Street & events sales. <em>Start where you stand.</em>",
    body: "Commission-based, entry level. Shadow day first, then we build.",
    cta: "prologicstrategies.com/groundlevel",
    url: "https://prologicstrategies.com/gameplan/ground-level/join-the-team/"
  },
  /* Added Dec 7, 2026 (drafted by Claude for Flofokuz to rework): what's new on the site. */
  {
    tag: "Listener Challenge",
    head: "Take the <em>Listener Challenge</em>",
    body: "Answer the show's question on the show page. With your OK, we read it on air, first name only.",
    cta: "prologicstrategies.com/xtrahype",
    url: "https://prologicstrategies.com/network/xtra-hype/#challenge",
    voice: "claude"
  },
  {
    tag: "The Town Map",
    head: "Wanderer to <em>Party Leader</em>. Find your rung.",
    body: "Eight rungs, free to climb. Your progress saves right in your browser.",
    cta: "prologicstrategies.com/town",
    url: "https://prologicstrategies.com/gameplan/ground-level/tour/",
    voice: "claude"
  },
  {
    tag: "New in the Casebook",
    head: "<em>The most dangerous AI</em> in fiction, and an AI whistleblower",
    body: "Two new case files. Flip each one from the role to the ruse.",
    cta: "prologicstrategies.com/cases",
    url: "https://prologicstrategies.com/study/casebook/",
    voice: "claude"
  },
  {
    tag: "Pathfinders",
    head: "Got a big idea? <em>Lead the way.</em>",
    body: "A 12-week program led by Marcus, the show's creator and co-host.",
    cta: "pathfinders@proton.me",
    url: "mailto:pathfinders@proton.me?subject=Pathfinders%20enrollment",
    voice: "claude"
  },
  {
    tag: "Navigate by ear",
    head: "Turn on <em>Sound cues</em>",
    body: "Short chimes for links and switches. The button is in the top bar of every page.",
    cta: "prologicstrategies.com",
    url: "https://prologicstrategies.com/home/",
    voice: "claude"
  },
  {
    tag: "Top commenters",
    head: "Your comments get <em>a shout-out</em> at the end of the show.",
    body: "Keep it real, keep it going. The top voices tonight get named on air.",
    cta: "Catch the show",
    url: "https://prologicstrategies.com/network/xtra-hype/",
    where: "stream"
  },
  {
    /* ROAD TO 500: the subscriber goal card. The stream page asks live: for the real
       number about once a minute, so the card counts by itself. count: is only what shows until
       the first answer, or if YouTube doesn't answer. {count}, {goal} and {left} fill themselves in,
       and the bar draws itself. */
    tag: "Road to {goal}",
    goal: 500,
    count: 58,
    live: "https://bddktxzyrwjuvdpipktn.supabase.co/functions/v1/yt-count",
    head: "<em>{count}</em> / {goal} subscribers",
    body: "{left} more unlocks the YouTube Hype button. Give it that Xtra Hype: subscribe.",
    cta: "Scan to subscribe",
    url: "https://www.youtube.com/@FloFokuz?sub_confirmation=1",
    where: "stream"
  },
  {
    /* Added Dec 25, 2026: Leon's own site, not a page of ours, so the band is named here. */
    tag: "From our Extended Team",
    head: "The Apex Collective, <em>live</em>",
    body: "A community network across the five boroughs, run by Leon, the Alpha Wolf.",
    cta: "theapexcollective.us/live",
    url: "https://theapexcollective.us/live",
    page: "The Apex Collective",
    color: "#ff9f43",
    where: "stream",
    voice: "claude"
  }
];

/* PAGE MARKERS: each card wears a colored band naming the site page it promotes,
   the same on the stream (/network/xtra-hype/cards/) and in the site's corner showcase.
   Worked out from the card's url. To override on one card, add
   page: "Label" and color: "#hex" to that card. */
/* COLOR TURNS on the stream overlay (Flofokuz's rule, Dec 14): the accent color moves to the
   next one in this list with every card, so no color comes back until all eight have shown.
   The cards still play in list order, all of them, before the first one comes back.
   The band still names the page; only its color takes turns. ?colors=page on the overlay
   puts each card back on its page's color. */
window.PROLOGIC_CARD_COLORS = ["#51bf57", "#b388ff", "#fefc8f", "#5fb7ff", "#ff9f43", "#2ec4b6", "#ff6fb5", "#e8c77a"];
window.PROLOGIC_CARD_PAGE = function (c) {
  if (c && c.page) return { label: c.page, color: c.color || "#51bf57" };
  var u = String((c && c.url) || "");
  var pages = [
    [/\/ground-level\/tour\//i, "Town Map", "#b388ff"],
    [/\/ground-level\//i, "Ground Level", "#ff9f43"],
    [/\/internet\//i, "Internet", "#5fb7ff"],
    [/\/casebook\//i, "Casebook", "#ff6fb5"],
    [/pathfinders/i, "Pathfinders", "#2ec4b6"],
    [/\/quest-board\/|\/tech-help|levelupservices\.org/i, "Quest Board", "#e8c77a"],
    [/\/xtra-hype\/|xtra-hype-live|youtube\.com|twitch\.tv/i, "The Show", "#51bf57"],
    [/prologicstrategies\.com\/(home\/)?(#.*)?$/i, "Home", "#fefc8f"]
  ];
  for (var i = 0; i < pages.length; i++) if (pages[i][0].test(u)) return { label: pages[i][1], color: pages[i][2] };
  return { label: "Prologic Strategies", color: "#51bf57" };
};

/* CARD LOOKS: each card's color is its page's color (the same as its band and as the
   stream images made by _tools/make_stream_cards.py), and the cards take turns through
   five looks so neighbors never look alike: dark, tinted, side rail, light card, color sweep.
   Add accent: "#hex" to a card to give it another color. */
window.PROLOGIC_CARD_LOOK = function (c, k) {
  /* Counted down the whole list, so a card looks the same on the stream and on the site. */
  var at = (window.PROLOGIC_CARDS || []).indexOf(c);
  if (at >= 0) k = at;
  return { accent: (c && c.accent) || window.PROLOGIC_CARD_PAGE(c).color, look: k % 5 };
};
