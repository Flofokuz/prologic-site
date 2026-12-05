/* =====================================================================
   THE ROLE TRANSLATOR: everyday jobs, broken down into the eight offices.
   ---------------------------------------------------------------------
   Used by /table/roles/. Each job lists the offices it mixes:
     3 = the main office it sits in, 2 = a big part of the job, 1 = a smaller part.
   Office keys: ombud (Safe Ear), settler (Officer), peacekeeper (Cooler),
   steward (Clerk), monitor (Referee), checker (Agent),
   recordkeeper (Recorder), breaker (Pressure Tester).
   To add a job: copy a line, change the title, the other names it goes by
   (aka), the mix, and the one-line note.
   STATUS: first draft by Claude, for FloFokuz to review and correct.
   ===================================================================== */
window.ROLE_OFFICES = {
  ombud:        { name: "Ombud",        everyday: "Safe Ear",        does: "Hears it first and gets the story straight." },
  settler:      { name: "Settler",      everyday: "Officer",         does: "Makes the final call." },
  peacekeeper:  { name: "Peacekeeper",  everyday: "Cooler",          does: "Gets people to the table and brings the heat down." },
  steward:      { name: "Steward",      everyday: "Clerk",           does: "Keeps the stores and gets resources where they go." },
  monitor:      { name: "Monitor",      everyday: "Referee",         does: "Watches the rails and calls what it sees." },
  checker:      { name: "Checker",      everyday: "Agent",           does: "Verifies skill, trust and conditions, and moves the operation." },
  recordkeeper: { name: "Recordkeeper", everyday: "Recorder",        does: "Keeps the record from every other office." },
  breaker:      { name: "Breaker",      everyday: "Pressure Tester", does: "Finds where the system cracks." }
};

window.ROLES = [
  // Home, family and care
  { t: "Parent / guardian", aka: ["mom","dad","caregiver","foster parent"], o: { steward:3, peacekeeper:3, settler:2, ombud:2 }, n: "Runs the household stores, settles fights, makes the calls and is the first ear." },
  { t: "Home health aide", aka: ["HHA","caregiver","personal care aide","PCA"], o: { steward:3, ombud:2, recordkeeper:2, monitor:1 }, n: "Keeps the person supplied and cared for, listens, and logs every visit." },
  { t: "Nurse", aka: ["RN","LPN","nurse practitioner"], o: { monitor:3, steward:2, recordkeeper:2, ombud:2 }, n: "Watches vitals, gives the care, charts it, and is who patients actually talk to." },
  { t: "Doctor", aka: ["physician","MD","primary care"], o: { settler:3, checker:2, ombud:2, recordkeeper:1 }, n: "Makes the diagnosis call, verifies with tests, hears the patient out." },
  { t: "Therapist / counselor", aka: ["social worker","LCSW","psychologist","counselor"], o: { ombud:3, peacekeeper:2, recordkeeper:1 }, n: "A safe ear first, then helps cool and sort what comes out." },
  { t: "Pharmacist", aka: ["pharmacy tech"], o: { checker:3, steward:2, monitor:1 }, n: "Verifies the prescription is right and safe, then hands out the supply." },

  // School and learning
  { t: "Teacher", aka: ["educator","instructor","professor"], o: { checker:3, peacekeeper:2, recordkeeper:2, monitor:1 }, n: "Tests and certifies skill, keeps the room calm, keeps grades." },
  { t: "School principal", aka: ["head of school","dean"], o: { settler:3, peacekeeper:2, steward:1 }, n: "Makes the final calls for the building and handles the blowups." },
  { t: "Guidance counselor", aka: ["school counselor","advisor"], o: { ombud:3, checker:2, peacekeeper:1 }, n: "The student's safe ear, and the one who checks they're on track." },
  { t: "School bus driver", aka: ["bus operator"], o: { steward:2, monitor:2, peacekeeper:2 }, n: "Carries the kids safely, watches the road and the seats, keeps the bus calm." },
  { t: "Bus matron", aka: ["bus monitor","bus aide","bus attendant"], o: { monitor:3, peacekeeper:2, ombud:1 }, n: "Eyes on the kids, cools things down, and is who the kids tell." },
  { t: "Librarian", aka: ["archivist"], o: { recordkeeper:3, steward:2 }, n: "Keeps the collection and gets it to whoever needs it." },

  // Law, order and government
  { t: "Judge", aka: ["magistrate","justice"], o: { settler:3, monitor:1 }, n: "The Officer in its purest form: makes the final determination." },
  { t: "Police officer", aka: ["cop","patrol officer","sheriff's deputy"], o: { monitor:3, checker:2, peacekeeper:2, settler:1 }, n: "Watches and calls what it sees, checks IDs and conditions, breaks up fights, makes on-the-spot calls." },
  { t: "Detective", aka: ["investigator","private investigator"], o: { breaker:3, ombud:2, recordkeeper:1 }, n: "Digs where the story cracks and takes testimony." },
  { t: "Lawyer", aka: ["attorney","public defender","prosecutor"], o: { ombud:2, checker:2, breaker:2, peacekeeper:1 }, n: "Hears the client, checks the conditions were met, presses on weak spots." },
  { t: "Court clerk", aka: ["clerk of court"], o: { recordkeeper:3, steward:2 }, n: "Keeps the case record and the court's paperwork moving." },
  { t: "Mediator", aka: ["arbitrator","conflict resolution"], o: { peacekeeper:3, ombud:2, settler:1 }, n: "Gets both sides to the table and cools it down. An arbitrator also makes the call." },
  { t: "Ombudsman", aka: ["ombudsperson","patient advocate","tenant advocate"], o: { ombud:3, breaker:1 }, n: "Named for the office. Hears complaints from people who can't fight the system alone." },
  { t: "Inspector", aka: ["building inspector","health inspector","code enforcement"], o: { checker:3, monitor:2, recordkeeper:1 }, n: "Verifies the conditions are met and writes it up." },
  { t: "Auditor", aka: ["comptroller","internal auditor","inspector general"], o: { monitor:3, breaker:2, recordkeeper:2 }, n: "Independent eyes on the money, finding where the books crack." },
  { t: "Elected official", aka: ["council member","legislator","mayor","senator"], o: { settler:3, steward:2, ombud:1 }, n: "Makes the calls on the budget and the rules, and is meant to hear constituents." },
  { t: "City agency caseworker", aka: ["benefits caseworker","eligibility worker"], o: { checker:3, steward:2, recordkeeper:1 }, n: "Checks if you qualify, then releases the resource." },
  { t: "Election worker", aka: ["poll worker","board of elections"], o: { checker:2, monitor:2, recordkeeper:2 }, n: "Checks voters in, watches the process, keeps the count." },

  // Work and money
  { t: "Manager / supervisor", aka: ["boss","team lead","shift lead","foreman"], o: { settler:2, monitor:2, peacekeeper:2, checker:1 }, n: "Makes calls, watches the floor, cools team conflict, signs off on work." },
  { t: "HR representative", aka: ["human resources","people ops","recruiter"], o: { checker:3, ombud:2, recordkeeper:2, peacekeeper:1 }, n: "Screens who gets in, takes complaints, keeps personnel files." },
  { t: "Union steward", aka: ["union rep","shop steward","delegate"], o: { ombud:3, breaker:2, peacekeeper:1 }, n: "The workers' safe ear, and the one who pushes where management cracks." },
  { t: "Accountant", aka: ["bookkeeper","CPA","tax preparer"], o: { recordkeeper:3, steward:2, monitor:1 }, n: "Keeps the money record and where the money sits." },
  { t: "Bank teller", aka: ["banker","loan officer"], o: { steward:2, checker:3, recordkeeper:1 }, n: "Verifies who you are and whether you qualify, then hands out the money." },
  { t: "Insurance adjuster", aka: ["claims adjuster"], o: { checker:3, settler:2, breaker:1 }, n: "Checks the claim, decides the payout, looks for holes." },
  { t: "Sales rep", aka: ["salesperson","street team","account executive","closer"], o: { checker:2, ombud:2, steward:1 }, n: "Hears the customer's need, checks the fit, moves the deal." },
  { t: "Customer service rep", aka: ["call center","support agent","front desk"], o: { ombud:3, peacekeeper:2, recordkeeper:1 }, n: "First ear on the complaint, cools the caller, logs the ticket." },
  { t: "Security guard", aka: ["bouncer","doorman","loss prevention"], o: { checker:3, monitor:2, peacekeeper:1 }, n: "Checks who gets in, watches the floor, breaks it up." },
  { t: "Quality assurance tester", aka: ["QA","tester","safety inspector"], o: { breaker:3, monitor:2, recordkeeper:1 }, n: "Breaks things on purpose so they get fixed before anyone gets hurt." },
  { t: "Whistleblower", aka: ["informant","leaker"], o: { breaker:3, ombud:1 }, n: "The hidden witness in the field who tells what they saw." },
  { t: "Warehouse worker", aka: ["stock clerk","inventory","shipping and receiving"], o: { steward:3, recordkeeper:1 }, n: "Keeps the stores and moves them out." },
  { t: "Cashier", aka: ["clerk","checkout"], o: { steward:2, recordkeeper:2, checker:1 }, n: "Handles the exchange, rings it up, checks ID when needed." },

  // Community, faith and culture
  { t: "Pastor / faith leader", aka: ["minister","imam","rabbi","priest","chaplain"], o: { ombud:3, peacekeeper:2, steward:1 }, n: "Hears confession and burdens, brings peace, keeps the house's resources." },
  { t: "Community organizer", aka: ["organizer","activist","advocate"], o: { peacekeeper:2, breaker:2, steward:2, ombud:1 }, n: "Gathers people, finds where the system cracks, moves resources to the block." },
  { t: "Block association president", aka: ["tenant association","neighborhood leader"], o: { peacekeeper:3, ombud:2, settler:1 }, n: "Gets neighbors to the table and is who they come to first." },
  { t: "Journalist", aka: ["reporter","news anchor","podcaster"], o: { recordkeeper:3, breaker:2, monitor:1 }, n: "Keeps the public record and digs where the story cracks." },
  { t: "Podcast host", aka: ["talk show host","radio host","streamer"], o: { recordkeeper:2, peacekeeper:2, ombud:2 }, n: "Puts it on the record, keeps the call-in calm, and gives callers an ear." },
  { t: "Referee / umpire", aka: ["official","line judge"], o: { monitor:3, settler:2 }, n: "Named for the office. Watches the play and makes the call on the spot." },
  { t: "Scorekeeper", aka: ["statistician","stat keeper"], o: { recordkeeper:3, monitor:1 }, n: "Keeps the official record of what happened." },
  { t: "Coach", aka: ["trainer","mentor"], o: { checker:3, peacekeeper:1, monitor:1 }, n: "Tests and builds skill, decides who's ready." },
  { t: "Landlord", aka: ["property manager","super","building manager"], o: { steward:3, checker:2, settler:1 }, n: "Keeps the building and its resources, screens who gets keys." },
  { t: "Real estate agent", aka: ["realtor","broker"], o: { checker:3, steward:1 }, n: "The Agent: verifies buyers and sellers and moves the deal." },

  // Tech and data
  { t: "IT support", aka: ["tech support","help desk","Tech Buddy"], o: { ombud:2, breaker:2, steward:2 }, n: "Hears what's wrong, finds the crack, keeps the systems supplied." },
  { t: "Software engineer", aka: ["developer","programmer","coder"], o: { steward:2, breaker:2, recordkeeper:1 }, n: "Builds and keeps the systems, and hunts the bugs." },
  { t: "Data analyst", aka: ["data scientist","researcher"], o: { recordkeeper:3, monitor:2 }, n: "Keeps and reads the record to see what's really happening." },
  { t: "Content moderator", aka: ["moderator","community manager"], o: { monitor:3, settler:2, peacekeeper:1 }, n: "Watches the feed and calls what stays up." },
  { t: "Cybersecurity analyst", aka: ["penetration tester","ethical hacker","red team"], o: { breaker:3, monitor:2 }, n: "Breaks in on purpose to find the weak spots first." }
];
