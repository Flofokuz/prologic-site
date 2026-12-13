/* =====================================================================
   EXTENDED TEAM AFFILIATES NETWORK (ETAN) — the affiliate list
   ---------------------------------------------------------------------
   This is the ONLY file you edit to add or update an affiliate.

   TO ADD A NEW AFFILIATE (about 5 minutes):
     1. Copy one of the blocks below, paste it at the end of the list,
        and fill in the fields.
     2. Copy the folder /network/team/_new/ and rename the copy to the same
        "id" you used (example: /network/team/marcus/).
     3. In that copy's index.html, change data-affiliate="CHANGE-ME"
        to the same id. Done — the hub card and the booking page
        build themselves.

   FIELDS
     id         short web name, lowercase, no spaces (becomes /network/team/id/)
     name       the name on the page (a placeholder is fine for now)
     alias      nickname / handle, or "" for none
     lore       their quest-board title (the fun name)
     tagline    one line on what they do
     offers     list of what they offer, one short line each
     area       where they serve
     about      2–3 sentences in their voice, or "" to leave it out
     calLink    their own free Cal.com page, e.g. "https://cal.com/their-name"
                ("" shows "Booking opens soon")
     payLink    their own payment link (Cash App, Stripe link, PayPal.me,
                Venmo…). Money goes straight to them. ("" hides the button)
     payLabel   button text for the payment link, e.g. "Pay with Cash App"
     siteLink   their own website, e.g. "https://theapexcollective.us"
                ("" hides the button)
     siteLabel  button text for the website link, e.g. "Visit their site"
     email      their OWN contact email for their own work ("" hides it).
                Never put Prologic's address here: each person, their own lane.
     emailLabel button text for that email, e.g. "Email The Apex Collective"
     booking    false = no booking button or "How it works" steps
     draft      true = shows a small "page in progress" note until they
                sign off on their details
     program    optional: a program they lead, shown as a preview block
                { name, status, lead, quote, points: [[bold, rest], ...],
                  email, emailNote }
   ===================================================================== */
window.ETAN = [
  {
    id: "leon",
    name: "Leon",
    alias: "Alpha Wolf",
    lore: "The Alpha Wolf's Den",
    tagline: "Youth programs, garden and park learning days, and a circle for young entrepreneurs.",
    offers: [
      "Jump 2 Greatness youth and family programs",
      "Teaching days at community gardens and parks",
      "Alpha Pack: an entrepreneurs' circle",
      "Bring the energy to your school or community event"
    ],
    area: "Staten Island and across NYC",
    about: "",
    calLink: "",
    payLink: "",
    payLabel: "Pay Leon",
    siteLink: "https://theapexcollective.us/",
    siteLabel: "Visit The Apex Collective",
    email: "weareapexcollective@gmail.com",
    emailLabel: "Email The Apex Collective",
    draft: true
  },
  {
    id: "clement",
    name: "Clement",
    alias: "",
    lore: "The Grant Scribe",
    tagline: "Grant writing, reentry support, and everyday tech classes for elders.",
    offers: [
      "Grant writing for community programs",
      "Reentry and fresh-start support (R.O.L.E. Initiative)",
      "Everyday tech classes for elders: phones, tablets, the basics"
    ],
    area: "New York City (to be confirmed)",
    about: "",
    calLink: "",
    payLink: "",
    payLabel: "Pay Clement",
    draft: true
  },
  {
    id: "ronnie",
    name: "Ronnie",
    alias: "Lowkey",
    lore: "The Lion's Workshop",
    tagline: "Hands-on tech help from someone trained in the trade.",
    offers: [
      "Computer and device setup or repair",
      "Home Wi-Fi and network help",
      "A tinkerers' tech collective (coming soon)"
    ],
    area: "To be confirmed",
    about: "",
    calLink: "",
    payLink: "",
    payLabel: "Pay Ronnie",
    draft: true
  },
  {
    /* Only the facts on record so far. Ask Flofokuz (and Marcus) for the rest:
       his quest-board title, area, booking and about. */
    id: "marcus",
    name: "Marcus",
    alias: "",
    lore: "Pathfinders",
    tagline: "Your favorite host: creator and co-host of the Xtra Hype Connection. Leads Pathfinders and Rooted Together.",
    offers: [
      "Pathfinders, a program for people ready to lead the way (coming soon)",
      "The Xtra Hype Connection, live Mondays and Fridays at 6 PM Eastern, with Flofokuz"
    ],
    area: "",
    about: "",
    calLink: "",
    payLink: "",
    payLabel: "Pay Marcus",
    booking: false,
    draft: true,
    program: {
      name: "Pathfinders",
      status: "Coming soon",
      lead: "A program led by Marcus, creator and co-host of the Xtra Hype Connection, for people with a big idea who feel the pull to lead the way.",
      quote: "\u201cYou didn't find yourself on a path. You found yourself on a wheel.\u201d Pathfinders is about cutting your way off that wheel and making a path other people can follow.",
      points: [
        ["12-week cohorts,", "run as workshops about three weeks at a time, with real tasks and community outreach."],
        ["No bosses, no owners.", "Everyone who comes through helps build it. You learn to do by doing."],
        ["It takes desire and effort.", "Nobody is forced, and it's not a freebie."],
        ["Stewards,", "the people who help run it, come in through an interview and application."],
        ["", "The curriculum, lesson plans and structure are being built now, and it pairs with Prologic's own leadership curriculum."]
      ],
      email: "pathfinders@proton.me",
      emailNote: "This inbox is for Pathfinders enrollment only: joining, stewarding, or putting someone up for the first cohort. For the show or anything else on this site, email prologicstrategies@gmail.com."
    }
  }
];
