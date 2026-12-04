/* ================================================================
   THE HALL OF THE EMPTY THRONE — every word on the /archive/ page.
   Edit the words here; the page builds itself from this file.

   WHO WROTE WHAT
   - Office names, symbols, seats, home domains, the chain of handling,
     the Five Seats questions, "the fix is in," "Not the judge, the map,"
     "context is king," the Empty Throne lore: Prince's own frameworks.
   - Everything else (the healing/feeding lines, explanations, glossary
     definitions, form wording): DRAFTED BY CLAUDE for Prince to rework
     in his own voice. Treat it as placeholder copy until he does.
   ================================================================ */
window.ARCHIVE = {

  intro: {
    heal: "This is the room where the whole system is laid out on the table. Eight offices keep any group running, from a household to a city. Learn the roles, and you can spot where something went right, or where it broke.",
    feed: "Same table. Same eight seats. This is what it looks like when the people in them start feeding on the system instead of keeping it. Learn the shadow, and you can see it coming."
  },

  start: [
    { t: "Meet the offices", d: "Eight roles, each with a job, a seat and a symbol. Every position anywhere maps to one or a mix of them." },
    { t: "Flip the switch", d: "The Healing / Feeding switch stays with you the whole way down. Flip it to see how each office goes wrong, and flip it back to see the fix." },
    { t: "Open a case", d: "Run the method on something real: resolved, in motion or coming up. Send it in, and we work it together." }
  ],

  heart: {
    heal: "The Cultivated Heart: tended, awake and growing. This is what the room looks like when every seat keeps the system.",
    feed: "The Corrupted Heart: chained, frozen and still watching. This is what the room looks like when the seats feed on it."
  },

  throne: {
    heal: "The highest seat at the table belongs to no one. It's a code, not a person: context is king. Nobody sits in it, so everybody answers to the same standard. The truly worthy would never want to sit there.",
    feed: "The land turned to wasteland when kings sat in the chair and the rest kept quiet. Whoever takes the throne for themselves loses their bearings: shallow water, marble tiles, no way home without someone to pull them back."
  },

  /* Seats are named from the throne's view: cases rise up the left (Rising Side),
     decisions go out the right (Sending Side), the loop closes at the foot. */
  offices: [
    { key: "ombud", proper: "Ombud", everyday: "Safe Ear", icon: "ombud", seat: "Left Hand · Rising Side",
      home: "Intimacy · Care and family",
      duty: "Hears it first. Examines and cross-examines so the testimony lines up.",
      heal: "Safe to talk to, and honest with everyone, violators included. No tricks to get a confession.",
      feed: "A listening post that buries complaints, or plays friendly to get people to incriminate themselves." },
    { key: "settler", proper: "Settler", everyday: "Officer", icon: "settler", seat: "Right Hand · Sending Side",
      home: "Order and justice · Governance and power",
      duty: "Makes the final determination.",
      heal: "Decides by the context and the record, the same way for everybody.",
      feed: "Decides by who's asking, and protects the office from looking bad." },
    { key: "peacekeeper", proper: "Peacekeeper", everyday: "Cooler", icon: "peacekeeper", seat: "Flank",
      home: "Body and health · Faith and meaning",
      duty: "Gathers the parties and brings the heat down.",
      heal: "Gets everyone to the table and cools it off so the truth can come out.",
      feed: "Keeps the peace by keeping people quiet. Calm on the surface, harm underneath." },
    { key: "steward", proper: "Steward", everyday: "Clerk", icon: "steward", seat: "Flank",
      home: "Food, water and energy · Belonging and institutions",
      duty: "Takes in the decision and keeps the stores.",
      heal: "Raises the floor, so the resources reach the people they're for.",
      feed: "Hoards and rations. The institution eats first." },
    { key: "monitor", proper: "Monitor", everyday: "Referee", icon: "monitor", seat: "Rail",
      home: "Chance and money · Work and labor",
      duty: "Watches the rails and calls what it sees.",
      heal: "Independent eyes that call fouls on everyone, the home team included.",
      feed: "\"Independent\" review that's really the same office wearing a different hat." },
    { key: "checker", proper: "Checker", everyday: "Agent", icon: "checker", seat: "Rail",
      home: "Land and home · Learning",
      duty: "Verifies skill and trust, and that the conditions were met. Moves the operation.",
      heal: "Screens hard before anyone gets the keys, and raises the floor so more people can pass.",
      feed: "Screens out whoever's poor, and talks \"bootstraps\" while the floor drops out." },
    { key: "recordkeeper", proper: "Recordkeeper", everyday: "Recorder", icon: "recordkeeper", seat: "Foot",
      home: "Culture · Attention and data",
      duty: "Receives the reports from every other office.",
      heal: "Keeps the whole record, and says plainly what it doesn't capture.",
      feed: "Claims the record is complete, while it watches the wrong people." },
    { key: "breaker", proper: "Breaker", everyday: "Pressure Tester", icon: "breaker", seat: "Foot",
      home: "No home domain. Rides the stations in between.",
      duty: "The hidden witness in the field. Finds where the system cracks.",
      heal: "Finds the weak spots so they get fixed before someone gets hurt.",
      feed: "Sells the weak spots, or gets silenced for finding them." }
  ],

  chain: [
    ["Breaker", "witnesses the violation in the field"],
    ["Referee", "watches"],
    ["Peacekeeper", "gathers the parties"],
    ["Safe Ear", "examines and cross-examines for aligned testimony"],
    ["Settler", "makes the final determination"],
    ["Clerk", "takes in the decision for processing"],
    ["Agent", "moves the operation"],
    ["Recorder", "gets the reports from all of them"]
  ],

  seats: [
    ["Who pays?", "Whose money, time or body is on the line."],
    ["Who benefits?", "Who comes out ahead if it goes this way."],
    ["Who consents?", "Who actually agreed, and did they know what to?"],
    ["Who checks?", "Who can call foul, and are they really independent?"],
    ["The Hand", "The case or person in motion, carried from seat to seat."]
  ],
  seatsRule: "If the one who pays, or the one who benefits, is also the one who checks, the fix is in.",

  loops: {
    heal: { title: "The healing loop", body: "A loop that checks itself. Every handoff passes its check, the weak spots get named, and the system moves from feeding, to balancing, to balanced. It makes new what was once broken." },
    feed: { title: "The feeding loop", body: "The snake eating its own tail. The checker is paid by the checked, complaints go nowhere, and each turn of the loop takes a little more from the people it was built to serve." }
  },

  cases: [
    { n: "Case 1", t: "Iowa Army lead azide detonation", s: "Case file being written" },
    { n: "Study", t: "The rogue AI agent video", s: "Read in progress", d: "An AI put in every seat at once (settler, recorder, monitor) with no context, while the humans pass the buck." }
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
    ["Office", "One of the eight roles that keep any group running. Also called a hat or a knight."],
    ["Seat", "Where an office sits at the round table, and the duty that comes with it."],
    ["The Empty Throne", "The highest seat. It belongs to no one: context is king, and everyone answers to it."],
    ["The Hand", "The case, or person, in motion as it passes from seat to seat."],
    ["The Five Seats", "Who pays, who benefits, who consents, who checks, and the Hand."],
    ["Chain of handling", "The order a case moves through the offices, from the field to the record."],
    ["Feeding loop", "A system that eats from the people it's meant to serve."],
    ["Healing loop", "A system that checks itself and makes new what was broken."],
    ["Rising Side", "The left of the table, where cases come up to be heard."],
    ["Sending Side", "The right of the table, where decisions go out."],
    ["Home domain", "The two areas of life where an office does most of its work."],
    ["Ground zero", "The inciting incident a case traces back to."]
  ]
};
