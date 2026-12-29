/* The Letter of the Law: the words on the page. index.html only draws them.
   STOPS  traffic situations. "topic" is a TOPICS key in ../explainers/ladder-of-law/laws.js, which supplies the state's answer. "s" is the short answer everybody sees first.
   The other situations come from SITUATIONS in ../explainers/constitution/days.js.
   GROUPS puts both kinds in order on the list. "say" is the card that goes with a situation.
   SAY    the "What to say" cards.
   HELP   phone numbers and offices. "at" is a place key (NYC, NJ) or "" for anywhere. Re-check every number at its link before changing CHECKED.
   CLAIMS notice-of-claim deadlines, by place. */
window.LAW={
CHECKED:"December 29, 2026",
STOPS:[
 {id:"pretext",topic:"pretext",q:"I got pulled over for no real reason",s:"If there was any real traffic violation, even a tiny one, the stop is usually legal.",
  r:[["Police need a real reason to stop you. Any actual traffic violation counts, even if it's just an excuse.","https://www.law.cornell.edu/supremecourt/text/517/806","Whren v. United States (1996)"]],
  c:["There was no violation at all. Then the stop itself was illegal","You were picked because of your race. That breaks the 14th Amendment even if there was a violation"],
  d:"Ask what the violation is and remember the exact words. Don't argue it on the road. Write down the time, the place, the car number and what they said."},
 {id:"search",topic:"ask",q:"They want to search my car",s:"You can say no.",
  r:[["A yes only counts if you gave it freely. Under federal law, they don't have to tell you that you can say no.","https://www.law.cornell.edu/supremecourt/text/412/218","Schneckloth v. Bustamonte (1973)"]],
  c:["You said yes","They can see something illegal through the window","They have solid reason to think evidence is in the car. Then they don't need a warrant or your yes"],
  d:"Say “I don't consent to a search” out loud, so any camera picks it up. If they search anyway, don't get in the way. Saying no can help you in court later."},
 {id:"long",topic:"widen",q:"They kept me there too long",s:"They can't hold you past the ticket without a new reason.",
  r:[["A stop can last only as long as the ticket takes. Waiting around for a drug dog takes a new reason.","https://www.law.cornell.edu/supremecourt/text/13-9972","Rodriguez v. United States (2015)"]],
  c:["Something during the stop gave them a new, specific reason","They already gave your papers back, and you stayed by choice"],
  d:"Ask “Am I free to go?” If they say no, ask why. Write down when the stop started, when you got the ticket and when you left."},
 {id:"sue",topic:"sue",q:"An officer broke the law. Can I sue?",s:"You can, but it's hard, and the clock is already running.",
  r:[["Federal law lets you sue officers who violate your rights.","https://www.law.cornell.edu/uscode/text/42/1983","42 U.S.C. § 1983"],["Officers are often shielded unless a court had already said that kind of conduct was illegal. That's qualified immunity.","https://www.law.cornell.edu/wex/qualified_immunity","How it works"]],
  c:["How long ago it happened. Every state has its own time limit","Whether you want to claim against the city or town too. That can have a much shorter deadline","What proof you have"],
  d:"Write everything down today, save photos and video in two places, and call a lawyer early. The deadline helper on this page covers New York and New Jersey."}
],
GROUPS:[
 ["On the road",["pretext","search","long","car"]],
 ["Dealing with police",["phone","door","miranda","film","sue"]],
 ["Court, school and work",["lawyer","school","boss"]]
],
FOR:{pretext:"car",search:"car",long:"car",phone:"asked",door:"door",miranda:"asked",lawyer:"arrest"},
SAY:[
 {id:"car",n:"You're pulled over",sn:"Pulled over",
  say:["I don't consent to a search.","Am I free to go?","I'm going to stay silent."],
  do:["Stop somewhere safe. Turn the car off and the inside light on, and open the window partway.","Keep your hands where they can see them, like on the wheel or the dashboard.","Drivers: show your license, registration and insurance when asked. Say so before you reach for them."],
  no:["Don't run, argue or lie.","Don't touch the officer, even if the search is wrong."],
  know:"They can order you out of the car. Passengers can ask if they're free to go, and leave quietly if the answer is yes."},
 {id:"door",n:"Police are at your door",sn:"At the door",
  say:["Do you have a warrant? Please slide it under the door.","I don't consent to you coming in.","I'm going to stay silent."],
  do:["Talk through the closed door.","Read the warrant. It needs a judge's signature. A search warrant should have your address, and an arrest warrant should have your name."],
  no:["Don't open the door just to talk.","Don't block them if they come in anyway. Say you don't consent and remember what they did."],
  know:"You can stay silent even when the warrant is real."},
 {id:"asked",n:"They're asking you questions",sn:"Questions",
  say:["Am I free to go?","I'm staying silent.","I want a lawyer."],
  do:["If you're free to go, walk away calmly.","If you're not, say you're staying silent. Going quiet without saying so may not count.","Once you ask for a lawyer, stop talking until you have one."],
  no:["Don't lie or show fake papers.","Don't try to talk your way out of it."],
  know:"Some states make you give your name when police stop you."},
 {id:"arrest",n:"You're being arrested",sn:"Arrested",
  say:["I'm staying silent. I want a lawyer.","I don't consent to a search."],
  do:["Ask for a lawyer right away. If you can't pay, ask for a free one.","Know one phone number by heart.","As soon as you can, write down everything you remember, and photograph any injuries."],
  no:["Don't resist, even if it's unfair. You fight it in court.","Don't sign or agree to anything without a lawyer.","Don't talk about what happened on a jail phone. Police can listen to calls that aren't with a lawyer."],
  know:"Being arrested doesn't mean you've been found guilty of anything."}
],
HELP:[
 {at:"NYC",need:"Get a free lawyer",n:"Legal Aid Society",w:"Criminal cases, housing, benefits, immigration and more, in all five boroughs.",tel:[["212-577-3300"]],u:"https://legalaidnyc.org/get-help/"},
 {at:"NYC",need:"Get a free lawyer",n:"The Bronx Defenders",w:"Criminal, family, housing and immigration cases in the Bronx.",tel:[["718-838-7878"]],u:"https://www.bronxdefenders.org/"},
 {at:"NYC",need:"Facing eviction",n:"Free lawyer for tenants",w:"Weekdays 9 to 5. You can also call 311 and ask for the Tenant Helpline. Income limits apply.",tel:[["718-557-1379"],["212-962-4795"]],u:"https://www.nycourts.gov/new-york-city-housing-court/universal-access-legal-services-law"},
 {at:"NYC",need:"Report an officer",n:"Civilian Complaint Review Board",w:"Takes complaints about the NYPD. You don't need the officer's name or badge number, and they don't need your immigration status. Weekdays 9 to 5, or call 311 any time.",tel:[["1-800-341-2272"]],u:"https://www.nyc.gov/site/ccrb/complaints/file-a-complaint/file-complaint.page"},
 {at:"NYC",need:"Make a claim against the city",n:"New York City Comptroller",w:"File a notice of claim within 90 days. The housing authority, Transit and the Port Authority each take their own.",tel:[],u:"https://comptroller.nyc.gov/services/for-the-public/claims/file-a-claim/"},
 {at:"NJ",need:"Get a free lawyer",n:"Legal Services of New Jersey",w:"Housing, family, benefits, debt and other civil cases, for people with low income.",tel:[["1-888-576-5529"]],u:"https://www.lsnjlaw.org/"},
 {at:"",need:"Get a free lawyer",n:"Find legal aid near you",w:"Type in an address and get the legal aid office that covers it. For civil cases, in every state.",tel:[],u:"https://www.lsc.gov/about-lsc/what-legal-aid/i-need-legal-help"},
 {at:"",need:"Look up your rights and forms",n:"LawHelp",w:"Free guides, forms and referrals, sorted by state.",tel:[],u:"https://www.lawhelp.org/"},
 {at:"",need:"Report a civil rights violation",n:"U.S. Department of Justice",w:"For police misconduct or discrimination anywhere in the country.",tel:[],u:"https://civilrights.justice.gov/"}
],
// Places to look up police records. "at" lists the places a row is for; "" is anywhere.
RECORDS:[
 {at:["NYC"],need:"Look up an officer",n:"50-a.org",w:"Search NYPD officers by name, badge number or precinct. Shows complaints, how each one ended, and lawsuits.",u:"https://www.50-a.org/"},
 {at:["NYC"],need:"Look up an officer",n:"Law Enforcement Lookup",w:"Legal Aid's search of lawsuits, complaints and discipline for the NYPD and city jail officers.",u:"https://legalaidnyc.org/law-enforcement-look-up/"},
 {at:["NYC"],need:"Look up an officer",n:"The city's own complaint records",w:"The Civilian Complaint Review Board's history for each NYPD officer. Leaves out open cases and anything before 2000.",u:"https://www.nyc.gov/site/ccrb/policy/MOS-records.page"},
 {at:["NYC","NY"],need:"Report a pattern",n:"New York Attorney General, police misconduct office",w:"Investigates more than 500 local police agencies across the state. They ask you to report it to that department first.",u:"https://ag.ny.gov/law-enforcement-misconduct-investigative-office"},
 {at:["NYC","NY"],need:"Ask for records",n:"New York records requests (FOIL)",w:"How to ask any state or local agency for its records, not just the police. You write to the agency that has them.",u:"https://opengovernment.ny.gov/make-foil-request"},
 {at:["NJ"],need:"Look up discipline",n:"New Jersey major discipline reports",w:"Officers who were fired, demoted or suspended for a serious stretch, by year since 2020. It's a report to read or download, not a search box.",u:"https://njoag.gov/majordiscipline"},
 {at:[""],need:"Check where they worked before",n:"National Police Index",w:"Job history for officers in 24 states, so you can see who left one department for another. New York blocks this data and New Jersey isn't ready yet.",u:"https://invisible.institute/national-police-index"},
 {at:[""],need:"Check a whole department",n:"Police Scorecard",w:"Scores more than 16,000 departments on force, arrests and complaints.",u:"https://policescorecard.org/"},
 {at:[""],need:"See the national count",n:"Mapping Police Violence",w:"Tracks people killed by police across the country.",u:"https://mappingpoliceviolence.org/"},
 {at:[""],need:"Ask for records",n:"MuckRock",w:"Send and track a public records request to agencies anywhere, or read what other people already got back.",u:"https://www.muckrock.com/"}
],
CLAIMS:{
 NYC:{days:90,sue:true,t:"To claim money from the city, you have to give notice within 90 days.",u:"https://comptroller.nyc.gov/services/for-the-public/claims/file-a-claim/",ul:"File with the Comptroller"},
 NY:{days:90,t:"To claim money from a city, county, town or school district, you have to give notice within 90 days.",u:"https://www.nysenate.gov/legislation/laws/GMU/50-E",ul:"Read the New York law"},
 NJ:{days:90,t:"To claim money from the state, a city or another public agency, you have to give notice within 90 days.",u:"https://www.lsnjlaw.org/",ul:"Ask Legal Services of New Jersey"}
}
};
