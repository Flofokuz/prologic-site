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
    body: "The Bite-Size Podcast, Mondays 6:00 to 7:30 PM ET, on the Xtra Hype Connection Network.",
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
    body: "Free price check. I'll compare what you pay with what you could pay.",
    cta: "prologicstrategies.com/internet",
    url: "https://prologicstrategies.com/internet/"
  },
  {
    tag: "Food delivery",
    head: "On Medicaid? See if you qualify for <em>food delivery</em>.",
    body: "Sign up yourself in a few minutes. I can help with the form if you want.",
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
  /* Added Dec 7, 2026 (drafted by Claude for Flofokuz to rework): what's new on the site. */
  {
    tag: "Listener Challenge",
    head: "Take the <em>Listener Challenge</em>",
    body: "Answer the show's question on the show page. With your OK, we read it on air, first name only.",
    cta: "prologicstrategies.com/xtrahype",
    url: "https://prologicstrategies.com/xtrahype/#challenge",
    voice: "claude"
  },
  {
    tag: "The Town Map",
    head: "Wanderer to <em>Party Leader</em>. Find your rung.",
    body: "Eight rungs, free to climb. Your progress saves right in your browser.",
    cta: "prologicstrategies.com/town",
    url: "https://prologicstrategies.com/town/",
    voice: "claude"
  },
  {
    tag: "New in the Casebook",
    head: "<em>The most dangerous AI</em> in fiction, and an AI whistleblower",
    body: "Two new case files. Flip each one from the role to the ruse.",
    cta: "prologicstrategies.com/cases",
    url: "https://prologicstrategies.com/cases/",
    voice: "claude"
  },
  {
    tag: "Pathfinders",
    head: "Got a big idea? <em>Lead the way.</em>",
    body: "A 12-week program led by Marcus, the show's creator and co-host.",
    cta: "pathfinders@proton.me",
    url: "mailto:pathfinders@proton.me?subject=Pathfinders",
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
    url: "https://prologicstrategies.com/xtrahype/",
    where: "stream"
  }
];
