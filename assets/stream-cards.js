/* =====================================================================
   STREAM CARDS: the one list of offer cards.
   ---------------------------------------------------------------------
   Used in two places:
     • /cards/  (hidden page) rotates them in the corner of the stream.
       Add it in Meld as a browser source. Each card shows a QR code
       for its link, made automatically.
     • The corner showcase on site pages (assets/showcase.js), where
       visitors can click a card, flip through, pause or hide it.
   To add a card: copy one block below, change the words and the url.
   Words inside <em>...</em> show in yellow.
     where: "both" (default), "stream" (stream only) or "site" (site only)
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
    url: "https://prologicstrategies.com/internet/"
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
    body: "Free 30-minute check on Zoom. Plans from $10 a month after that.",
    cta: "Book the free check",
    url: "https://cal.com/flo-fokuz-yriw4c/tech-help"
  },
  {
    tag: "Ground Level: now hiring",
    head: "Street & events sales. <em>Start where you stand.</em>",
    body: "Commission-based, entry level. Shadow day first, then we build.",
    cta: "prologicstrategies.com/groundlevel",
    url: "https://prologicstrategies.com/groundlevel/"
  },
  {
    tag: "Top commenters",
    head: "Your comments get <em>a shout-out</em> at the end of the show.",
    body: "Keep it real, keep it going. The top voices tonight get named on air.",
    cta: "Catch the show",
    url: "https://prologicstrategies.com/xtrahype/",
    where: "stream"
  }
];

/* PAGE MARKERS: each card wears a colored band naming the site page it promotes,
   the same on the stream (/cards/) and in the site's corner showcase.
   Worked out from the card's url. To override on one card, add
   page: "Label" and color: "#hex" to that card. */
window.PROLOGIC_CARD_PAGE = function (c) {
  if (c && c.page) return { label: c.page, color: c.color || "#51bf57" };
  var u = String((c && c.url) || "");
  var pages = [
    [/\/groundlevel\//i, "Ground Level", "#ff9f43"],
    [/\/internet\//i, "Internet", "#5fb7ff"],
    [/\/town\//i, "Town Map", "#b388ff"],
    [/\/cases\//i, "Casebook", "#ff6fb5"],
    [/pathfinders/i, "Pathfinders", "#2ec4b6"],
    [/\/quests\/|\/tech-help|levelupservices\.org/i, "Quest Board", "#e8c77a"],
    [/\/xtrahype\/|xtra-hype-live|youtube\.com|twitch\.tv/i, "The Show", "#51bf57"],
    [/prologicstrategies\.com\/(home\/)?(#.*)?$/i, "Home", "#fefc8f"]
  ];
  for (var i = 0; i < pages.length; i++) if (pages[i][0].test(u)) return { label: pages[i][1], color: pages[i][2] };
  return { label: "Prologic Strategies", color: "#51bf57" };
};

/* CARD LOOKS: so the cards never blur into one, each card also gets its own accent
   color (border, tag, tint) and one of five looks, taking turns down the list.
   The page band keeps the page's color. Add accent: "#hex" to a card to pick its color. */
window.PROLOGIC_CARD_LOOK = function (c, k) {
  /* Counted down the whole list, so a card looks the same on the stream and on the site. */
  var at = (window.PROLOGIC_CARDS || []).indexOf(c);
  if (at >= 0) k = at;
  var colors = ["#51bf57", "#ff9f43", "#5fb7ff", "#ff6fb5", "#fefc8f", "#b388ff", "#2ec4b6", "#ff5d5d"];
  return { accent: (c && c.accent) || colors[k % colors.length], look: k % 5 };
};
