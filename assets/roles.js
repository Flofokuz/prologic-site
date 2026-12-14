/* =====================================================================
   THE ROLE TRANSLATOR: everyday jobs, broken down into the eight offices.
   ---------------------------------------------------------------------
   Used by /study/hall/role-translator/. Each job lists the offices it mixes:
     3 = the main office it sits in, 2 = a big part of the job, 1 = a smaller part.
   Office keys: ombud (Safe Ear), settler (Officer), peacekeeper (Cooler),
   steward (Clerk), monitor (Referee), checker (Agent),
   recordkeeper (Recorder), breaker (Pressure Tester).
   To add a job: copy a line, change the title, the other names it goes by
   (aka), the mix, and the one-line note.
   L: which layer of the trace the job sits in (see ROLE_LAYERS below).
   STATUS: first draft by Claude, for FloFokuz to review and correct.
   ===================================================================== */
// light / dark: the virtue on the Role side and the vice on the Ruse side,
// the same pair each office page shows. Flip switches read both from here.
window.ROLE_OFFICES = {
  ombud:        { name: "Ombud",        everyday: "Safe Ear",        does: "Hears it first and gets the story straight.", light: "Clean intent", dark: "Lust" },
  settler:      { name: "Settler",      everyday: "Officer",         does: "Makes the final call.", light: "Patience", dark: "Wrath" },
  peacekeeper:  { name: "Peacekeeper",  everyday: "Cooler",          does: "Gets people to the table and brings the heat down.", light: "Temperance", dark: "Gluttony" },
  steward:      { name: "Steward",      everyday: "Clerk",           does: "Keeps the stores and gets resources where they go.", light: "Generosity", dark: "Greed" },
  monitor:      { name: "Monitor",      everyday: "Referee",         does: "Watches the rails and calls what it sees.", light: "Diligence", dark: "Sloth" },
  checker:      { name: "Checker",      everyday: "Agent",           does: "Verifies skill, trust and conditions, and moves the operation.", light: "Kindness", dark: "Envy" },
  recordkeeper: { name: "Recordkeeper", everyday: "Recorder",        does: "Keeps the record from every other office.", light: "Humility", dark: "Vainglory" },
  breaker:      { name: "Breaker",      everyday: "Pressure Tester", does: "Finds where the system cracks.", light: "Hope", dark: "Despair" }
};

window.ROLE_LAYERS = {
  1: { name: "The Rule Makers",         does: "Write the rules the Deciders follow and set the budgets everyone else counts." },
  2: { name: "The Front Line",          does: "Face to face with the public. The people you deal with directly." },
  3: { name: "The Paper Trail",         does: "Inside the building, moving the information from desk to desk." },
  4: { name: "The Deciders",            does: "Read the record and make the call." },
  5: { name: "The Appeals Line",        does: "Where you go when the call was wrong. Every decision needs a way back." },
  6: { name: "The Supply Line",         does: "Keep and deliver the actual goods: food, housing, power, water, rides." },
  7: { name: "The Money Trackers",      does: "Follow the money: where it comes from, where it sits, where it goes." },
  8: { name: "The Watchers",            does: "Check the whole chain from the outside and find where it cracks." }
};

window.ROLES = [
  // Home, family and care
  { L:2, t: "Parent / guardian", aka: ["mom","dad","caregiver","foster parent"], o: { steward:3, peacekeeper:3, settler:2, ombud:2 }, n: "Runs the household stores, settles fights, makes the calls and is the first ear." },
  { L:2, t: "Home health aide", aka: ["HHA","caregiver","personal care aide","PCA"], o: { steward:3, ombud:2, recordkeeper:2, monitor:1 }, n: "Keeps the person supplied and cared for, listens, and logs every visit." },
  { L:2, t: "Nurse", aka: ["RN","LPN","nurse practitioner"], o: { monitor:3, steward:2, recordkeeper:2, ombud:2 }, n: "Watches vitals, gives the care, charts it, and is who patients actually talk to." },
  { L:2, t: "Doctor", aka: ["physician","MD","primary care"], o: { settler:3, checker:2, ombud:2, recordkeeper:1 }, n: "Makes the diagnosis call, verifies with tests, hears the patient out." },
  { L:2, t: "Therapist / counselor", aka: ["social worker","LCSW","psychologist","counselor"], o: { ombud:3, peacekeeper:2, recordkeeper:1 }, n: "A safe ear first, then helps cool and sort what comes out." },
  { L:2, t: "Pharmacist", aka: ["pharmacy tech"], o: { checker:3, steward:2, monitor:1 }, n: "Verifies the prescription is right and safe, then hands out the supply." },

  // School and learning
  { L:2, t: "Teacher", aka: ["educator","instructor","professor"], o: { checker:3, peacekeeper:2, recordkeeper:2, monitor:1 }, n: "Tests and certifies skill, keeps the room calm, keeps grades." },
  { L:4, t: "School principal", aka: ["head of school","dean"], o: { settler:3, peacekeeper:2, steward:1 }, n: "Makes the final calls for the building and handles the blowups." },
  { L:2, t: "Guidance counselor", aka: ["school counselor","advisor"], o: { ombud:3, checker:2, peacekeeper:1 }, n: "The student's safe ear, and the one who checks they're on track." },
  { L:2, t: "School bus driver", aka: ["bus operator"], o: { steward:2, monitor:2, peacekeeper:2 }, n: "Carries the kids safely, watches the road and the seats, keeps the bus calm." },
  { L:2, t: "Bus matron", aka: ["bus monitor","bus aide","bus attendant"], o: { monitor:3, peacekeeper:2, ombud:1 }, n: "Eyes on the kids, cools things down, and is who the kids tell." },
  { L:2, t: "Librarian", aka: ["archivist"], o: { recordkeeper:3, steward:2 }, n: "Keeps the collection and gets it to whoever needs it." },

  // Law, order and government
  { L:4, t: "Judge", aka: ["magistrate","justice"], o: { settler:3, monitor:1 }, n: "The Officer in its purest form: makes the final determination." },
  { L:2, t: "Police officer", aka: ["cop","patrol officer","sheriff's deputy"], o: { monitor:3, checker:2, peacekeeper:2, settler:1 }, n: "Watches and calls what it sees, checks IDs and conditions, breaks up fights, makes on-the-spot calls." },
  { L:3, t: "Detective", aka: ["investigator","private investigator"], o: { breaker:3, ombud:2, recordkeeper:1 }, n: "Digs where the story cracks and takes testimony." },
  { L:2, t: "Lawyer", aka: ["attorney","public defender","prosecutor"], o: { ombud:2, checker:2, breaker:2, peacekeeper:1 }, n: "Hears the client, checks the conditions were met, presses on weak spots." },
  { L:3, t: "Court clerk", aka: ["clerk of court"], o: { recordkeeper:3, steward:2 }, n: "Keeps the case record and the court's paperwork moving." },
  { L:5, t: "Mediator", aka: ["arbitrator","conflict resolution"], o: { peacekeeper:3, ombud:2, settler:1 }, n: "Gets both sides to the table and cools it down. An arbitrator also makes the call." },
  { L:5, t: "Ombudsman", aka: ["ombudsperson","patient advocate","tenant advocate"], o: { ombud:3, breaker:1 }, n: "Named for the office. Hears complaints from people who can't fight the system alone." },
  { L:4, t: "Inspector", aka: ["building inspector","health inspector","code enforcement"], o: { checker:3, monitor:2, recordkeeper:1 }, n: "Verifies the conditions are met and writes it up." },
  { L:7, t: "Auditor", aka: ["comptroller","internal auditor","inspector general"], o: { monitor:3, breaker:2, recordkeeper:2 }, n: "Independent eyes on the money, finding where the books crack." },
  { L:1, t: "Elected official", aka: ["council member","legislator","mayor","senator"], o: { settler:3, steward:2, ombud:1 }, n: "Makes the calls on the budget and the rules, and is meant to hear constituents." },
  { L:3, t: "City agency caseworker", aka: ["benefits caseworker","eligibility worker"], o: { checker:3, steward:2, recordkeeper:1 }, n: "Checks if you qualify, then releases the resource." },
  { L:2, t: "Election worker", aka: ["poll worker","board of elections"], o: { checker:2, monitor:2, recordkeeper:2 }, n: "Checks voters in, watches the process, keeps the count." },

  // Work and money
  { L:4, t: "Manager / supervisor", aka: ["boss","team lead","shift lead","foreman"], o: { settler:2, monitor:2, peacekeeper:2, checker:1 }, n: "Makes calls, watches the floor, cools team conflict, signs off on work." },
  { L:3, t: "HR representative", aka: ["human resources","people ops","recruiter"], o: { checker:3, ombud:2, recordkeeper:2, peacekeeper:1 }, n: "Screens who gets in, takes complaints, keeps personnel files." },
  { L:2, t: "Union steward", aka: ["union rep","shop steward","delegate"], o: { ombud:3, breaker:2, peacekeeper:1 }, n: "The workers' safe ear, and the one who pushes where management cracks." },
  { L:7, t: "Accountant", aka: ["bookkeeper","CPA","tax preparer"], o: { recordkeeper:3, steward:2, monitor:1 }, n: "Keeps the money record and where the money sits." },
  { L:2, t: "Bank teller", aka: ["banker","loan officer"], o: { steward:2, checker:3, recordkeeper:1 }, n: "Verifies who you are and whether you qualify, then hands out the money." },
  { L:4, t: "Insurance adjuster", aka: ["claims adjuster"], o: { checker:3, settler:2, breaker:1 }, n: "Checks the claim, decides the payout, looks for holes." },
  { L:2, t: "Sales rep", aka: ["salesperson","street team","account executive","closer"], o: { checker:2, ombud:2, steward:1 }, n: "Hears the customer's need, checks the fit, moves the deal." },
  { L:2, t: "Customer service rep", aka: ["call center","support agent","front desk"], o: { ombud:3, peacekeeper:2, recordkeeper:1 }, n: "First ear on the complaint, cools the caller, logs the ticket." },
  { L:2, t: "Security guard", aka: ["bouncer","doorman","loss prevention"], o: { checker:3, monitor:2, peacekeeper:1 }, n: "Checks who gets in, watches the floor, breaks it up." },
  { L:8, t: "Quality assurance tester", aka: ["QA","tester","safety inspector"], o: { breaker:3, monitor:2, recordkeeper:1 }, n: "Breaks things on purpose so they get fixed before anyone gets hurt." },
  { L:8, t: "Whistleblower", aka: ["informant","leaker"], o: { breaker:3, ombud:1 }, n: "The hidden witness in the field who tells what they saw." },
  { L:3, t: "Warehouse worker", aka: ["stock clerk","inventory","shipping and receiving"], o: { steward:3, recordkeeper:1 }, n: "Keeps the stores and moves them out." },
  { L:2, t: "Cashier", aka: ["clerk","checkout"], o: { steward:2, recordkeeper:2, checker:1 }, n: "Handles the exchange, rings it up, checks ID when needed." },

  // Community, faith and culture
  { L:2, t: "Pastor / faith leader", aka: ["minister","imam","rabbi","priest","chaplain"], o: { ombud:3, peacekeeper:2, steward:1 }, n: "Hears confession and burdens, brings peace, keeps the house's resources." },
  { L:2, t: "Community organizer", aka: ["organizer","activist","advocate"], o: { peacekeeper:2, breaker:2, steward:2, ombud:1 }, n: "Gathers people, finds where the system cracks, moves resources to the block." },
  { L:2, t: "Block association president", aka: ["tenant association","neighborhood leader"], o: { peacekeeper:3, ombud:2, settler:1 }, n: "Gets neighbors to the table and is who they come to first." },
  { L:8, t: "Journalist", aka: ["reporter","news anchor","podcaster"], o: { recordkeeper:3, breaker:2, monitor:1 }, n: "Keeps the public record and digs where the story cracks." },
  { L:2, t: "Podcast host", aka: ["talk show host","radio host","streamer"], o: { recordkeeper:2, peacekeeper:2, ombud:2 }, n: "Puts it on the record, keeps the call-in calm, and gives callers an ear." },
  { L:2, t: "Referee / umpire", aka: ["official","line judge"], o: { monitor:3, settler:2 }, n: "Named for the office. Watches the play and makes the call on the spot." },
  { L:3, t: "Scorekeeper", aka: ["statistician","stat keeper"], o: { recordkeeper:3, monitor:1 }, n: "Keeps the official record of what happened." },
  { L:2, t: "Coach", aka: ["trainer","mentor"], o: { checker:3, peacekeeper:1, monitor:1 }, n: "Tests and builds skill, decides who's ready." },
  { L:2, t: "Landlord", aka: ["property manager","super","building manager"], o: { steward:3, checker:2, settler:1 }, n: "Keeps the building and its resources, screens who gets keys." },
  { L:2, t: "Real estate agent", aka: ["realtor","broker"], o: { checker:3, steward:1 }, n: "The Agent: verifies buyers and sellers and moves the deal." },

  // Tech and data
  { L:2, t: "IT support", aka: ["tech support","help desk","Tech Buddy"], o: { ombud:2, breaker:2, steward:2 }, n: "Hears what's wrong, finds the crack, keeps the systems supplied." },
  { L:3, t: "Software engineer", aka: ["developer","programmer","coder"], o: { steward:2, breaker:2, recordkeeper:1 }, n: "Builds and keeps the systems, and hunts the bugs." },
  { L:3, t: "Data analyst", aka: ["data scientist","researcher"], o: { recordkeeper:3, monitor:2 }, n: "Keeps and reads the record to see what's really happening." },
  { L:3, t: "Content moderator", aka: ["moderator","community manager"], o: { monitor:3, settler:2, peacekeeper:1 }, n: "Watches the feed and calls what stays up." },
  { L:8, t: "Cybersecurity analyst", aka: ["penetration tester","ethical hacker","red team"], o: { breaker:3, monitor:2 }, n: "Breaks in on purpose to find the weak spots first." },
  // Added Dec 4: more information movers, decision makers and money trackers
  { L:3, t: "911 dispatcher", aka: ["dispatcher","emergency operator","311"], o: { ombud:2, steward:2, recordkeeper:2 }, n: "First ear on the emergency, sends the right help, logs every call." },
  { L:3, t: "Medical records / billing clerk", aka: ["medical biller","coder","health information"], o: { recordkeeper:3, steward:1 }, n: "Turns every visit into a record and a bill, and moves it along." },
  { L:3, t: "Paralegal", aka: ["legal assistant","legal secretary"], o: { recordkeeper:3, checker:1 }, n: "Builds and files the case paperwork, checks the deadlines and conditions." },
  { L:3, t: "Receptionist", aka: ["front desk clerk","intake worker","secretary"], o: { ombud:2, recordkeeper:2, checker:1 }, n: "Takes you in, writes you down, and routes you to the right desk." },
  { L:4, t: "Parole / probation officer", aka: ["PO","probation","parole board"], o: { monitor:3, settler:2, checker:2 }, n: "Watches the conditions and decides, off the record, whether you stay free." },
  { L:4, t: "Loan underwriter", aka: ["underwriter","credit analyst","loan officer"], o: { settler:3, checker:2 }, n: "Reads your file and makes the yes-or-no call on the money." },
  { L:4, t: "Hiring manager", aka: ["hiring committee"], o: { settler:3, checker:2 }, n: "Makes the final call on who gets in, based on the screened files." },
  { L:4, t: "Licensing / zoning board member", aka: ["zoning board","licensing board","community board"], o: { settler:3, checker:2, monitor:1 }, n: "Decides who gets permission, off the applications and hearings." },
  { L:7, t: "Payroll clerk", aka: ["payroll"], o: { steward:2, recordkeeper:3 }, n: "Tracks the hours and makes sure the pay goes out right." },
  { L:7, t: "Budget director", aka: ["budget office","CFO","finance director","treasurer"], o: { steward:3, settler:2, recordkeeper:1 }, n: "Decides where the money sits and tracks what's left." },
  { L:7, t: "Grant writer / grants manager", aka: ["grant writer","development officer","fundraiser"], o: { steward:2, recordkeeper:2, checker:1 }, n: "Brings the money in, then tracks and reports how it's spent." },
  { L:7, t: "Tax assessor", aka: ["assessor","tax collector"], o: { checker:3, recordkeeper:2 }, n: "Puts a value on what you own and tracks what you owe." },

  // Added Dec 4: the Rule Makers, the Appeals Line and the Supply Line
  { L:1, t: "Legislator", aka: ["lawmaker","state senator","assembly member","congress member"], o: { settler:3, steward:2, ombud:1 }, n: "Writes the law and votes the budget. Meant to hear the people it serves." },
  { L:1, t: "Board of directors", aka: ["board member","trustee","board of education"], o: { settler:3, steward:2, monitor:1 }, n: "Sets the rules and the money for the organization, and is supposed to watch the leaders." },
  { L:1, t: "Regulator", aka: ["regulatory agency","commissioner","public service commission"], o: { settler:3, checker:2, monitor:2 }, n: "Writes the rules for a whole industry and checks that they're followed." },
  { L:1, t: "Policy writer", aka: ["policy analyst","rule writer","legislative aide"], o: { recordkeeper:2, settler:2, steward:1 }, n: "Drafts the rules and the fine print everybody else works from." },
  { L:1, t: "Executive", aka: ["CEO","president","commissioner","agency head","executive director"], o: { settler:3, steward:2 }, n: "Sets the direction and signs off on where the resources go." },
  { L:5, t: "Hearing officer", aka: ["administrative law judge","ALJ","fair hearing officer"], o: { settler:3, ombud:2, peacekeeper:1 }, n: "Hears your side again and can overturn the first call." },
  { L:5, t: "Appeals board member", aka: ["appeals board","review board","civilian complaint review board","CCRB"], o: { settler:2, monitor:2, ombud:2 }, n: "Reviews the decision, and the people who made it, with fresh eyes." },
  { L:5, t: "Grievance committee", aka: ["grievance officer","grievance panel"], o: { ombud:3, peacekeeper:2, settler:1 }, n: "Takes the formal complaint and works it toward a fix." },
  { L:5, t: "Patient / tenant advocate", aka: ["patient advocate","tenant advocate","legal aid","advocate"], o: { ombud:3, breaker:1, peacekeeper:1 }, n: "Stands in your corner when the system won't hear you." },
  { L:6, t: "Food pantry worker", aka: ["food bank","soup kitchen","pantry volunteer"], o: { steward:3, ombud:1 }, n: "Keeps the shelves and gets food to whoever walks in." },
  { L:6, t: "SNAP / benefits worker", aka: ["SNAP","WIC","public assistance","HRA"], o: { steward:3, checker:2, recordkeeper:1 }, n: "Releases the benefit once the case clears." },
  { L:6, t: "Utility worker", aka: ["Con Ed","power company","water department","lineman"], o: { steward:3, monitor:1 }, n: "Keeps the power, gas and water flowing, and shuts it off when told." },
  { L:6, t: "Sanitation worker", aka: ["garbage collector","DSNY","sanitation"], o: { steward:3 }, n: "Keeps the streets clear. You only notice when the stores stop moving." },
  { L:6, t: "Transit worker", aka: ["bus operator","MTA","train conductor","subway"], o: { steward:3, monitor:1, peacekeeper:1 }, n: "Moves the people. Keeps the ride running and the car calm." },
  { L:6, t: "Housing authority staff", aka: ["NYCHA","public housing","Section 8","housing office"], o: { steward:3, checker:2, recordkeeper:1 }, n: "Holds the keys to housing and decides who gets placed." },
  { L:6, t: "Shelter staff", aka: ["shelter worker","DHS","case aide"], o: { steward:3, peacekeeper:2, ombud:1 }, n: "Keeps beds and meals going and keeps the peace inside." }
];
