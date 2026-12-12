/* ================================================================
   THE HALL OF THE EMPTY THRONE — every word on the /study/hall/ page.
   Edit the words here; the page builds itself from this file.

   WHO WROTE WHAT
   - Office names, symbols, seats, home domains, the chain of handling,
     the Five Gates questions, "the fix is in," "Not the judge, the map,"
     "context is king," the Empty Throne lore: Prince's own frameworks.
   - Everything else (the healing/feeding lines, explanations, glossary
     definitions, form wording): DRAFTED BY CLAUDE for Prince to rework
     in his own voice. Treat it as placeholder copy until he does.
   - THE SHADOW SIDE (added Dec 4): every "feed" / "tf" / "df" /
     "dutyFeed" line, the third item in each chain, seats and glossary
     entry, seatsRuleFeed, and the feed half of each pair in "ui":
     DRAFTED BY CLAUDE so the Feeding side reads corrupted and spooky.
     Names and terms stay his; only the descriptions turn. Rework freely.
   ================================================================ */
window.ARCHIVE = {

  /* Headings and lead lines: [healing side, feeding side] */
  ui: {
    startH:   ["Start here", "You shouldn't be here"],
    startLead:["You don't need to know the lore to use this room. Read it in this order:",
               "You don't need to know the lore. The room already knows you. Read it in this order, while you still can:"],
    hintA:    ["The switch at the bottom of your screen flips the whole room.",
               "The switch at the bottom of your screen can still pull you back to the light. Probably."],
    officesH: ["The eight offices", "The eight offices, hollowed out"],
    officesLead:["Every job, anywhere, is one of these hats or a mix of them. The spectrum is small, but the combinations multiply. The office names are working names for now.",
               "Same hats. Same seats. Nobody home inside them. Every job, anywhere, can be worn this way, and the hunger multiplies. The office names are working names for now."],
    chainLead:["How a case moves around the table, from the field to the record.",
               "How a case gets passed around the table until it disappears, from the field to a record nobody reads."],
    seatsLead:["Every case gets the same five questions before anything else.",
               "Five questions the dark hopes you never think to ask."],
    casesH:   ["The casebook", "The cold files"],
    casesLead:["Real cases, run through the offices, the Five Gates and the loop check. Full files are on the way.",
               "Files opened in the dark, run through the offices, the Five Gates and the loop check. Read them by candlelight. Full files are on the way."],
    openH:    ["Open a case", "Open a case, if you dare"],
    openLead: ["Got something you want looked at? A thing that already happened, something going on right now, or something coming up. Walk it through the filter and send it in. We'll work it with you.",
               "Something down here you can't stop thinking about? A thing that already happened, something still moving, or something on its way. Walk it through the filter and drag it into the light. We'll work it with you."],
    glossH:   ["Glossary", "Words of the Ruse"],
    nextH:    ["Next door", "The way out"],
    nextLead: ["Back to the Crossroads, or to the Quest Board for help you can book today.",
               "There's still a way out. Back to the Crossroads, or up to the Quest Board, before the lights go."],
    homeLabel:["Home:", "Haunts:"],
    legend1:  ["1. What is it?", "1. What did you find down here?"],
    legend2:  ["2. Which offices look involved? Pick any.", "2. Which offices went hollow? Pick any."],
    legend3:  ["3. The Five Gates. Answer what you can.", "3. The Five Gates. Answer what you dare."],
    legend4:  ["4. Your gut read on the loop", "4. Your gut read on the loop. Be honest, it can tell."],
    legend5:  ["5. What you know", "5. What you saw"],
    legend6:  ["6. How do we reach you?", "6. How do we find you again?"],
    sendBtn:  ["Send the case", "Send it into the dark"],
    sentNote: ["Case received. We'll reach out once it's on the table.", "Case received. Something will reach out once it's on the table."]
  },

  intro: {
    heal: "This is the room where the whole system is laid out on the table. Eight offices keep any group running, from a household to a city. Learn the roles, and you can spot where something went right, or where it broke.",
    feed: "Same table. Same eight seats. This is what it looks like when the people in them start feeding on the system instead of keeping it. Learn the shadow, and you can see it coming."
  },

  start: [
    { t: "Meet the offices", d: "Eight roles, each with a job, a seat and a symbol. Every position anywhere maps to one or a mix of them.",
      tf: "Meet what's left of the offices", df: "Eight roles, emptied out. Same titles, same seats, same symbols. Something else is wearing them now." },
    { t: "Flip the switch", d: "The Healing / Feeding switch stays with you the whole way down. Flip it to see how each office goes wrong, and flip it back to see the fix.",
      tf: "Find the switch", df: "It followed you down here. Flip it back to the light, if you can still find it in the dark." },
    { t: "Visit the Casebook", d: "Run the method on something real, resolved, in motion or coming up. The cases have their own room next door, and you can send one in." }
  ],

  heart: {
    heal: "The Cultivated Heart: tended, awake and growing. This is what the room looks like when every seat keeps the system.",
    feed: "The Corrupted Heart: chained, frozen and still watching. This is what the room looks like when the seats feed on it."
  },

  throne: {
    heal: "The Throne of Context: the highest seat at the table, and it belongs to no one. It is a seat, but not one of the eight offices, and no jobs are assigned to it. It's a code, not a person: context is king. Nobody sits in it, so everybody answers to the same standard. The truly worthy would never want to sit there.",
    feed: "The land turned to wasteland when kings sat in the chair and the rest kept quiet. Whoever takes the throne for themselves loses their bearings: shallow water, marble tiles, no way home without someone to pull them back."
  },

  /* Seats are named from the throne's view: cases rise up the left (Rising Side),
     decisions go out the right (Sending Side), the loop closes at the foot. */
  offices: [
    { key: "ombud", proper: "Ombud", everyday: "Safe Ear", icon: "ombud", seat: "Left Hand · Rising Side",
      home: "Intimacy · Care and family",
      duty: "Hears it first. Examines and cross-examines so the testimony lines up.",
      dutyFeed: "Hears it first, and decides what never gets heard again.",
      heal: "Safe to talk to, and honest with everyone, violators included. No tricks to get a confession.",
      feed: "A listening post that buries complaints, or plays friendly to get people to incriminate themselves." },
    { key: "settler", proper: "Settler", everyday: "Officer", icon: "settler", seat: "Right Hand · Sending Side",
      home: "Order and justice · Governance and power",
      duty: "Makes the final determination. Issues final rulings.",
      dutyFeed: "Made the determination before the case ever arrived.",
      heal: "Decides by the context and the record, the same way for everybody.",
      feed: "Decides by who's asking, and protects the office from looking bad." },
    { key: "peacekeeper", proper: "Peacekeeper", everyday: "Cooler", icon: "peacekeeper", seat: "Flank",
      home: "Body and health · Faith and meaning",
      duty: "Gathers the parties and brings the heat down.",
      dutyFeed: "Gathers the parties, and turns the heat into silence.",
      heal: "Gets everyone to the table and cools it off so the truth can come out.",
      feed: "Keeps the peace by keeping people quiet. Calm on the surface, harm underneath." },
    { key: "steward", proper: "Steward", everyday: "Clerk", icon: "steward", seat: "Flank",
      home: "Food, water and energy · Belonging and institutions",
      duty: "Takes in the decision and keeps the stores.",
      dutyFeed: "Takes in the decision and locks the stores. The keys don't come back.",
      heal: "Raises the floor, so the resources reach the people they're for.",
      feed: "Hoards and rations. The institution eats first." },
    { key: "monitor", proper: "Monitor", everyday: "Referee", icon: "monitor", seat: "Rail",
      home: "Chance and money · Work and labor",
      duty: "Watches the rails and calls what it sees.",
      dutyFeed: "Watches the rails, and only calls what it's paid to see.",
      heal: "Independent eyes that call fouls on everyone, the home team included.",
      feed: "\"Independent\" review that's really the same office wearing a different hat." },
    { key: "checker", proper: "Checker", everyday: "Agent", icon: "checker", seat: "Rail",
      home: "Land and home · Learning",
      duty: "Verifies skill and trust, and that the conditions were met. Moves the operation.",
      dutyFeed: "Stamps whoever's already inside. Moves the operation, and moves people out of its way.",
      heal: "Screens hard before anyone gets the keys, and raises the floor so more people can pass.",
      feed: "Screens out whoever's poor, and talks \"bootstraps\" while the floor drops out." },
    { key: "recordkeeper", proper: "Recordkeeper", everyday: "Recorder", icon: "recordkeeper", seat: "Foot",
      home: "Culture · Attention and data",
      duty: "Receives the reports from every other office.",
      dutyFeed: "Receives every report, and quietly loses the ones that matter.",
      heal: "Keeps the whole record, and says plainly what it doesn't capture.",
      feed: "Claims the record is complete, while it watches the wrong people." },
    { key: "breaker", proper: "Breaker", everyday: "Pressure Tester", icon: "breaker", seat: "Foot",
      home: "No home domain. Rides the stations in between.",
      duty: "The hidden witness in the field. Finds where the system cracks.",
      dutyFeed: "The hidden witness in the field, gone quiet. Knows where it cracks, and who's buying.",
      heal: "Finds the weak spots so they get fixed before someone gets hurt.",
      feed: "Sells the weak spots, or gets silenced for finding them." }
  ],

  chain: [
    ["Breaker", "witnesses the violation in the field", "sees the violation in the field, and says nothing"],
    ["Referee", "watches", "looks the other way"],
    ["Peacekeeper", "gathers the parties", "hushes the parties"],
    ["Safe Ear", "examines and cross-examines for aligned testimony", "coaches the testimony until it lines up the way it was told to"],
    ["Settler", "makes the final determination", "signs off on what was already decided"],
    ["Clerk", "takes in the decision for processing", "files it where nobody will find it"],
    ["Agent", "moves the operation", "moves the operation over whoever is in the way"],
    ["Recorder", "gets the reports from all of them", "keeps the reports, and keeps them buried"]
  ],

  seats: [
    ["Who pays?", "Whose money, time or body is on the line.", "Never the ones who decided. Always the ones nobody asked."],
    ["Who benefits?", "Who comes out ahead if it goes this way.", "Whoever is sitting in the seats. Follow the hunger."],
    ["Who consents?", "Who actually agreed, and did they know what to?", "Nobody did. The paperwork says otherwise."],
    ["Who checks?", "Who can call foul, and are they really independent?", "The same hands that took. That's how it stays hidden."],
    ["Who moves the issue? (The Hand)", "The case or person in motion, carried from seat to seat.", "The case or person in motion, passed from seat to seat until there's nothing left."]
  ],
  seatsRule: "If the one who pays, or the one who benefits, is also the one who checks, the fix is in.",
  seatsRuleFeed: "Down here, the one who benefits is the one who checks, and the one who pays never gets a say. The fix is in.",

  loops: {
    heal: { title: "The healing loop", body: "A loop that checks itself. Every handoff passes its check, the weak spots get named, and the system moves from feeding, to balancing, to balanced. It makes new what was once broken." },
    feed: { title: "The feeding loop", body: "The snake eating its own tail. The checker is paid by the checked, complaints go nowhere, and each turn of the loop takes a little more from the people it was built to serve." }
  },

  cases: [
    { n: "Case 1", t: "Iowa Army lead azide detonation", s: "Case file being written" },
    { n: "Study", t: "The rogue AI agent video", s: "Read in progress", d: "An AI put in every seat at once (settler, recorder, monitor) with no context, while the humans pass the buck." },
    { n: "Study · CF-002", t: "Every hat but the context: the most dangerous AI in fiction", s: "Published (draft)", u: "/study/casebook/dangerous-ai-in-fiction/", d: "13 machines from FranklyGaming's countdown, from SHODAN to AM. Each was handed offices that should check each other, and the worst ones took the Throne." },
    { n: "Study · CF-003", t: "The race checks itself: an AI whistleblower takes 20 questions", s: "Fact-check", u: "/study/casebook/ai-whistleblower/", d: "A former AI researcher's account, from Jubilee's 20 questions, run through the Five Gates. The ones who benefit are the ones who check." }
  ],

  rules: [
    "We're not the judge. We're the map.",
    "Wrongdoing lives in the person in the seat, not the seat itself.",
    "Nobody is guilty before due process, and everyone under review gets recourse.",
    "Systems and roles, not gossip. No private addresses, records or rumors."
  ],

  domains: ["Intimacy", "Care and family", "Chance and money", "Work and labor", "Culture", "Attention and data",
    "Food, water and energy", "Belonging and institutions", "Land and home", "Learning", "Order and justice",
    "Governance and power", "Body and health", "Faith and meaning", "Not sure"],

  glossary: [
    ["Office", "One of the eight roles that keep any group running. Also called a hat or a knight.", "One of the eight roles, worn hollow by whoever sits in it. Also called a hat or a knight."],
    ["Seat", "Where an office sits at the round table, and the duty that comes with it.", "Where an office sits at the round table, and the hunger that comes with it."],
    ["The Empty Throne", "The Throne of Context, the highest seat. It belongs to no one: context is king, and everyone answers to it. A seat at the table, but not one of the eight offices.", "The highest seat. Someone always tries to sit in it. The context goes dark, and the land goes to waste around them."],
    ["The Hand", "The case, or person, in motion as it passes from seat to seat.", "The case, or person, passed from seat to seat until it vanishes."],
    ["The Five Gates", "Who pays, who benefits, who consents, who checks, and the Hand.", "Who pays, who benefits, who consents, who checks, and the Hand. The questions the dark hopes you skip."],
    ["Chain of handling", "The order a case moves through the offices, from the field to the record.", "The order a case gets passed around until it is lost, from the field to a record nobody reads."],
    ["Feeding loop", "A system that eats from the people it's meant to serve.", "Where you are now. A system that eats from the people it's meant to serve."],
    ["Healing loop", "A system that checks itself and makes new what was broken.", "What this room used to be. A system that checks itself and makes new what was broken."],
    ["Rising Side", "The left of the table, where cases come up to be heard.", "The left of the table, where cases come up and get swallowed."],
    ["Sending Side", "The right of the table, where decisions go out.", "The right of the table, where decisions go out already made."],
    ["Home domain", "The two areas of life where an office does most of its work.", "The two areas of life an office haunts the most."],
    ["Ground zero", "The inciting incident a case traces back to.", "The inciting incident a case traces back to. Everyone down here pretends to forget it."]
  ]
};
