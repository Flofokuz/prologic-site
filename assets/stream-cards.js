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
