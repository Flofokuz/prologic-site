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
   L: which layer of the trace the job sits in (see ROLE_LAYERS below).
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

window.ROLE_LAYERS = {
  1: { name: "The Front Line",          does: "Face to face with the public. The people you deal with directly." },
  2: { name: "The Paper Trail",         does: "Inside the building, moving the information from desk to desk." },
  3: { name: "The Deciders",            does: "Read the record and make the call." },
  4: { name: "The Money Trackers",      does: "Follow the money: where it comes from, where it sits, where it goes." },
  5: { name: "The Watchers (proposed)", does: "Check the whole chain from the outside and find where it cracks." }
};

window.ROLES = [
  // Home, family and care
  { L:1, t: "Parent / guardian", aka: ["mom","dad","caregiver","foster parent"], o: { steward:3, peacekeeper:3, settler:2, ombud:2 }, n: "Runs the household stores, settles fights, makes the calls and is the first ear." },
  { L:1, t: "Home health aide", aka: ["HHA","caregiver","personal care aide","PCA"], o: { steward:3, ombud:2, recordkeeper:2, monitor:1 }, n: "Keeps the person supplied and cared for, listens, and logs every visit." },
  { L:1, t: "Nurse", aka: ["RN","LPN","nurse practitioner"], o: { monitor:3, steward:2, recordkeeper:2, ombud:2 }, n: "Watches vitals, gives the care, charts it, and is who patients actually talk to." },
  { L:1, t: "Doctor", aka: ["physician","MD","primary care"], o: { settler:3, checker:2, ombud:2, recordkeeper:1 }, n: "Makes the diagnosis call, verifies with tests, hears the patient out." },
  { L:1, t: "Therapist / counselor", aka: ["social worker","LCSW","psychologist","counselor"], o: { ombud:3, peacekeeper:2, recordkeeper:1 }, n: "A safe ear first, then helps cool and sort what comes out." },
  { L:1, t: "Pharmacist", aka: ["pharmacy tech"], o: { checker:3, steward:2, monitor:1 }, n: "Verifies the prescription is right and safe, then hands out the supply." },

  // School and learning
  { L:1, t: "Teacher", aka: ["educator","instructor","professor"], o: { checker:3, peacekeeper:2, recordkeeper:2, monitor:1 }, n: "Tests and certifies skill, keeps the room calm, keeps grades." },
  { L:3, t: "School principal", aka: ["head of school","dean"], o: { settler:3, peacekeeper:2, steward:1 }, n: "Makes the final calls for the building and handles the blowups." },
  { L:1, t: "Guidance counselor", aka: ["school counselor","advisor"], o: { ombud:3, checker:2, peacekeeper:1 }, n: "The student's safe ear, and the one who checks they're on track." },
  { L:1, t: "School bus driver", aka: ["bus operator"], o: { steward:2, monitor:2, peacekeeper:2 }, n: "Carries the kids safely, watches the road and the seats, keeps the bus calm." },
  { L:1, t: "Bus matron", aka: ["bus monitor","bus aide","bus attendant"], o: { monitor:3, peacekeeper:2, ombud:1 }, n: "Eyes on the kids, cools things down, and is who the kids tell." },
  { L:1, t: "Librarian", aka: ["archivist"], o: { recordkeeper:3, steward:2 }, n: "Keeps the collection and gets it to whoever needs it." },

  // Law, order and government
  { L:3, t: "Judge", aka: ["magistrate","justice"], o: { settler:3, monitor:1 }, n: "The Officer in its purest form: makes the final determination." },
  { L:1, t: "Police officer", aka: ["cop","patrol officer","sheriff's deputy"], o: { monitor:3, checker:2, peacekeeper:2, settler:1 }, n: "Watches and calls what it sees, checks IDs and conditions, breaks up fights, makes on-the-spot calls." },
  { L:2, t: "Detective", aka: ["investigator","private investigator"], o: { breaker:3, ombud:2, recordkeeper:1 }, n: "Digs where the story cracks and takes testimony." },
  { L:1, t: "Lawyer", aka: ["attorney","public defender","prosecutor"], o: { ombud:2, checker:2, breaker:2, peacekeeper:1 }, n: "Hears the client, checks the conditions were met, presses on weak spots." },
  { L:2, t: "Court clerk", aka: ["clerk of court"], o: { recordkeeper:3, steward:2 }, n: "Keeps the case record and the court's paperwork moving." },
  { L:1, t: "Mediator", aka: ["arbitrator","conflict resolution"], o: { peacekeeper:3, ombud:2, settler:1 }, n: "Gets both sides to the table and cools it down. An arbitrator also makes the call." },
  { L:1, t: "Ombudsman", aka: ["ombudsperson","patient advocate","tenant advocate"], o: { ombud:3, breaker:1 }, n: "Named for the office. Hears complaints from people who can't fight the system alone." },
  { L:3, t: "Inspector", aka: ["building inspector","health inspector","code enforcement"], o: { checker:3, monitor:2, recordkeeper:1 }, n: "Verifies the conditions are met and writes it up." },
  { L:4, t: "Auditor", aka: ["comptroller","internal auditor","inspector general"], o: { monitor:3, breaker:2, recordkeeper:2 }, n: "Independent eyes on the money, finding where the books crack." },
  { L:3, t: "Elected official", aka: ["council member","legislator","mayor","senator"], o: { settler:3, steward:2, ombud:1 }, n: "Makes the calls on the budget and the rules, and is meant to hear constituents." },
  { L:2, t: "City agency caseworker", aka: ["benefits caseworker","eligibility worker"], o: { checker:3, steward:2, recordkeeper:1 }, n: "Checks if you qualify, then releases the resource." },
  { L:1, t: "Election worker", aka: ["poll worker","board of elections"], o: { checker:2, monitor:2, recordkeeper:2 }, n: "Checks voters in, watches the process, keeps the count." },

  // Work and money
  { L:3, t: "Manager / supervisor", aka: ["boss","team lead","shift lead","foreman"], o: { settler:2, monitor:2, peacekeeper:2, checker:1 }, n: "Makes calls, watches the floor, cools team conflict, signs off on work." },
  { L:2, t: "HR representative", aka: ["human resources","people ops","recruiter"], o: { checker:3, ombud:2, recordkeeper:2, peacekeeper:1 }, n: "Screens who gets in, takes complaints, keeps personnel files." },
  { L:1, t: "Union steward", aka: ["union rep","shop steward","delegate"], o: { ombud:3, breaker:2, peacekeeper:1 }, n: "The workers' safe ear, and the one who pushes where management cracks." },
  { L:4, t: "Accountant", aka: ["bookkeeper","CPA","tax preparer"], o: { recordkeeper:3, steward:2, monitor:1 }, n: "Keeps the money record and where the money sits." },
  { L:1, t: "Bank teller", aka: ["banker","loan officer"], o: { steward:2, checker:3, recordkeeper:1 }, n: "Verifies who you are and whether you qualify, then hands out the money." },
  { L:3, t: "Insurance adjuster", aka: ["claims adjuster"], o: { checker:3, settler:2, breaker:1 }, n: "Checks the claim, decides the payout, looks for holes." },
  { L:1, t: "Sales rep", aka: ["salesperson","street team","account executive","closer"], o: { checker:2, ombud:2, steward:1 }, n: "Hears the customer's need, checks the fit, moves the deal." },
  { L:1, t: "Customer service rep", aka: ["call center","support agent","front desk"], o: { ombud:3, peacekeeper:2, recordkeeper:1 }, n: "First ear on the complaint, cools the caller, logs the ticket." },
  { L:1, t: "Security guard", aka: ["bouncer","doorman","loss prevention"], o: { checker:3, monitor:2, peacekeeper:1 }, n: "Checks who gets in, watches the floor, breaks it up." },
  { L:5, t: "Quality assurance tester", aka: ["QA","tester","safety inspector"], o: { breaker:3, monitor:2, recordkeeper:1 }, n: "Breaks things on purpose so they get fixed before anyone gets hurt." },
  { L:5, t: "Whistleblower", aka: ["informant","leaker"], o: { breaker:3, ombud:1 }, n: "The hidden witness in the field who tells what they saw." },
  { L:2, t: "Warehouse worker", aka: ["stock clerk","inventory","shipping and receiving"], o: { steward:3, recordkeeper:1 }, n: "Keeps the stores and moves them out." },
  { L:1, t: "Cashier", aka: ["clerk","checkout"], o: { steward:2, recordkeeper:2, checker:1 }, n: "Handles the exchange, rings it up, checks ID when needed." },

  // Community, faith and culture
  { L:1, t: "Pastor / faith leader", aka: ["minister","imam","rabbi","priest","chaplain"], o: { ombud:3, peacekeeper:2, steward:1 }, n: "Hears confession and burdens, brings peace, keeps the house's resources." },
  { L:1, t: "Community organizer", aka: ["organizer","activist","advocate"], o: { peacekeeper:2, breaker:2, steward:2, ombud:1 }, n: "Gathers people, finds where the system cracks, moves resources to the block." },
  { L:1, t: "Block association president", aka: ["tenant association","neighborhood leader"], o: { peacekeeper:3, ombud:2, settler:1 }, n: "Gets neighbors to the table and is who they come to first." },
  { L:5, t: "Journalist", aka: ["reporter","news anchor","podcaster"], o: { recordkeeper:3, breaker:2, monitor:1 }, n: "Keeps the public record and digs where the story cracks." },
  { L:1, t: "Podcast host", aka: ["talk show host","radio host","streamer"], o: { recordkeeper:2, peacekeeper:2, ombud:2 }, n: "Puts it on the record, keeps the call-in calm, and gives callers an ear." },
  { L:1, t: "Referee / umpire", aka: ["official","line judge"], o: { monitor:3, settler:2 }, n: "Named for the office. Watches the play and makes the call on the spot." },
  { L:2, t: "Scorekeeper", aka: ["statistician","stat keeper"], o: { recordkeeper:3, monitor:1 }, n: "Keeps the official record of what happened." },
  { L:1, t: "Coach", aka: ["trainer","mentor"], o: { checker:3, peacekeeper:1, monitor:1 }, n: "Tests and builds skill, decides who's ready." },
  { L:1, t: "Landlord", aka: ["property manager","super","building manager"], o: { steward:3, checker:2, settler:1 }, n: "Keeps the building and its resources, screens who gets keys." },
  { L:1, t: "Real estate agent", aka: ["realtor","broker"], o: { checker:3, steward:1 }, n: "The Agent: verifies buyers and sellers and moves the deal." },

  // Tech and data
  { L:1, t: "IT support", aka: ["tech support","help desk","Tech Buddy"], o: { ombud:2, breaker:2, steward:2 }, n: "Hears what's wrong, finds the crack, keeps the systems supplied." },
  { L:2, t: "Software engineer", aka: ["developer","programmer","coder"], o: { steward:2, breaker:2, recordkeeper:1 }, n: "Builds and keeps the systems, and hunts the bugs." },
  { L:2, t: "Data analyst", aka: ["data scientist","researcher"], o: { recordkeeper:3, monitor:2 }, n: "Keeps and reads the record to see what's really happening." },
  { L:2, t: "Content moderator", aka: ["moderator","community manager"], o: { monitor:3, settler:2, peacekeeper:1 }, n: "Watches the feed and calls what stays up." },
  { L:5, t: "Cybersecurity analyst", aka: ["penetration tester","ethical hacker","red team"], o: { breaker:3, monitor:2 }, n: "Breaks in on purpose to find the weak spots first." },
  // Added Dec 4: more information movers, decision makers and money trackers
  { L:2, t: "911 dispatcher", aka: ["dispatcher","emergency operator","311"], o: { ombud:2, steward:2, recordkeeper:2 }, n: "First ear on the emergency, sends the right help, logs every call." },
  { L:2, t: "Medical records / billing clerk", aka: ["medical biller","coder","health information"], o: { recordkeeper:3, steward:1 }, n: "Turns every visit into a record and a bill, and moves it along." },
  { L:2, t: "Paralegal", aka: ["legal assistant","legal secretary"], o: { recordkeeper:3, checker:1 }, n: "Builds and files the case paperwork, checks the deadlines and conditions." },
  { L:2, t: "Receptionist", aka: ["front desk clerk","intake worker","secretary"], o: { ombud:2, recordkeeper:2, checker:1 }, n: "Takes you in, writes you down, and routes you to the right desk." },
  { L:3, t: "Parole / probation officer", aka: ["PO","probation","parole board"], o: { monitor:3, settler:2, checker:2 }, n: "Watches the conditions and decides, off the record, whether you stay free." },
  { L:3, t: "Loan underwriter", aka: ["underwriter","credit analyst","loan officer"], o: { settler:3, checker:2 }, n: "Reads your file and makes the yes-or-no call on the money." },
  { L:3, t: "Hiring manager", aka: ["hiring committee"], o: { settler:3, checker:2 }, n: "Makes the final call on who gets in, based on the screened files." },
  { L:3, t: "Licensing / zoning board member", aka: ["zoning board","licensing board","community board"], o: { settler:3, checker:2, monitor:1 }, n: "Decides who gets permission, off the applications and hearings." },
  { L:4, t: "Payroll clerk", aka: ["payroll"], o: { steward:2, recordkeeper:3 }, n: "Tracks the hours and makes sure the pay goes out right." },
  { L:4, t: "Budget director", aka: ["budget office","CFO","finance director","treasurer"], o: { steward:3, settler:2, recordkeeper:1 }, n: "Decides where the money sits and tracks what's left." },
  { L:4, t: "Grant writer / grants manager", aka: ["grant writer","development officer","fundraiser"], o: { steward:2, recordkeeper:2, checker:1 }, n: "Brings the money in, then tracks and reports how it's spent." },
  { L:4, t: "Tax assessor", aka: ["assessor","tax collector"], o: { checker:3, recordkeeper:2 }, n: "Puts a value on what you own and tracks what you owe." }
];
