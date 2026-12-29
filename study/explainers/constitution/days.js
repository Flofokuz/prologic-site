/* The Constitution in seven days. One entry per day.
   HOW TO ADD A DAY: fill in `parts` for that day the same way Day 4 does, set open:true, and update CHECKED.
   - words: copied exactly from the National Archives transcription. Never tidy the spelling or commas.
   - cases: m is the mark. h held, b bent, f failed, a argued.
     h = the Court made the government keep the promise.
     b = the promise stands, but the Court left a hole in it.
     f = the Court let the government break it, and something later had to undo that (say what in `fix`).
     a = serious people still split on it. Write both sides in `argue` and don't pick one.
   - Check every case at its source (the opinion, not a summary) and check that it hasn't been overruled. */
(()=>{
const L="https://www.law.cornell.edu/supremecourt/text/";
window.CONSTITUTION={
CHECKED:"December 28, 2026",
SOURCE:"https://www.archives.gov/founding-docs/bill-of-rights-transcript",
DAYS:[
 {n:1,read:"Preamble and Article 1",q:"Who makes the rules?"},
 {n:2,read:"Articles 2 and 3",q:"Who carries them out, and who judges?"},
 {n:3,read:"Articles 4 to 7",q:"How do the states fit, and how does it change?"},
 {n:4,read:"Amendments 1 to 10",q:"What can't they do to you?",open:true},
 {n:5,read:"Amendments 11 to 15",q:"What did ending slavery change on paper?"},
 {n:6,read:"Amendments 16 to 27",q:"Who got the vote, and what got fixed?"},
 {n:7,read:"A real situation",q:"Can you use it?"}
],
PARTS:[
{n:1,t:"Speak, believe, publish, gather, complain",
 words:"Congress shall make no law respecting an establishment of religion, or prohibiting the free exercise thereof; or abridging the freedom of speech, or of the press; or the right of the people peaceably to assemble, and to petition the Government for a redress of grievances.",
 states:["yes","The states too, one piece at a time from 1925 to 1947"],
 plain:"The government can't pick a religion for you or stop you from practicing yours. It can't punish you for what you say or publish. It can't stop you from gathering peacefully, or from asking it to fix what it did wrong.",
 not:["It only ties the government's hands. A private boss, landlord or app isn't covered. In 2019 the Court said the nonprofit running Manhattan's public access TV channels wasn't either.",L+"17-1702","Manhattan Community Access v. Halleck"],
 teeth:"Sue to block the law or policy, sue for money over a violation, or raise it as your defense if you're charged for speaking.",
 today:"The government almost never gets to punish speech because of its viewpoint. The exceptions are narrow, like true threats and speech meant to set off lawbreaking right then. It can still set even-handed rules on time, place and noise.",
 argue:{q:"When is talk just talk, and when is it treatment the state can regulate?",a:"States set safety rules for licensed professionals, and a harmful treatment doesn't stop being one because it's done with words.",b:"A counselor's words are speech, and a state can't allow one viewpoint and ban the other.",w:"In March 2026 the Court ruled 8 to 1 for a Colorado counselor challenging the state's conversion therapy ban as it applied to her talk therapy.",u:L+"24-539",ul:"Chiles v. Salazar"},
 now:["Colorado left Catholic preschools out of its free preschool program. The Court heard the case in November 2026 and hasn't ruled.","https://constitutioncenter.org/blog/the-supreme-court-year-in-review-a-tale-of-two-dockets","St. Mary Catholic Parish v. Roy"],
 cases:[
  {y:1919,n:"Schenck v. United States",m:"f",w:"The Court upheld convictions for mailing leaflets against the World War I draft.",fix:"In 1969 Brandenburg v. Ohio replaced that test. Now speech has to be aimed at causing lawbreaking right away, and likely to do it.",u:L+"249/47"},
  {y:1943,n:"West Virginia v. Barnette",m:"h",w:"Public schools can't force students to salute the flag. The Court overruled its own decision from three years earlier.",u:L+"319/624"},
  {y:1958,n:"NAACP v. Alabama",m:"h",w:"Alabama tried to force the NAACP to hand over its member list. The Court said no.",u:L+"357/449"},
  {y:1964,n:"New York Times v. Sullivan",m:"h",w:"An Alabama official won $500,000 over a civil rights ad. The Court threw it out: officials have to prove a knowing or reckless lie. In 2026 two justices said they want to revisit the rule, but it stands.",u:L+"376/254"}],
 gap:{p:"“The right of the people peaceably to assemble”",who:"Black Americans, enslaved and free",w:"In 1831 Virginia made it an “unlawful assembly” for free Black people to meet anywhere to learn reading or writing. The First Amendment didn't bind the states, so it couldn't stop them.",ch:"On paper in 1868, with the 14th Amendment. The Court didn't start holding states to it until 1925.",u:"https://encyclopediavirginia.org/primary-documents/an-act-to-amend-the-act-concerning-slaves-free-negroes-and-mulattoes-april-7-1831/",ul:"Read the 1831 law"},
 duty:{o:"ombud",n:"Ombud, the Safe Ear",r:"Hears the complaint and protects the person who brought it.",x:"Keeps a list of who complained."}},

{n:2,t:"Keep and carry arms",
 words:"A well regulated Militia, being necessary to the security of a free State, the right of the people to keep and bear Arms, shall not be infringed.",
 states:["yes","The states too, since 2010"],
 plain:"People have a right to keep and carry weapons. The first half gives a reason: a free state needs a militia. The second half names the right. How those two halves fit together is the whole argument.",
 not:["It isn't a right to any weapon, anywhere, for any reason. The Court said in 2008 that the right is “not unlimited.”",L+"07-290","District of Columbia v. Heller"],
 teeth:"Challenge the law in court, or raise it as your defense to a gun charge. Breaking a gun law to test it can land you in prison first.",
 today:"Since 2008 it's a personal right that includes self-defense at home. Since 2022 it covers carrying in public, and a gun law has to match the country's history of gun rules. A person a court finds to be a credible threat can be disarmed for a time.",
 argue:{q:"Is it about each person, or about the militia?",a:"The right belongs to each person, and “shall not be infringed” means today's rules have to fit the ones the country has always had.",b:"The first half ties the right to militia service, and lawmakers need room to deal with today's weapons and today's deaths.",w:"The Court took the first view in 2008, by 5 to 4, and has built on it since.",u:L+"07-290",ul:"District of Columbia v. Heller"},
 now:["Can a state ban AR-15-style rifles? The Court took that question on June 30, 2026. An answer is expected by summer 2027.","https://www.mcguirewoods.com/client-resources/alerts/2026/7/scotus-firearms-developments-set-to-reshape-regulatory-landscape-for-states-manufacturers-private-businesses/","Viramontes v. Cook County"],
 cases:[
  {y:1876,n:"United States v. Cruikshank",m:"f",w:"White gunmen killed dozens of Black people at Colfax, Louisiana. The Court threw out the federal convictions, saying the 1st and 2nd Amendments only limit the national government.",fix:"The Court applied the right to assemble to the states in 1937 and the right to bear arms in 2010.",u:L+"92/542"},
  {y:2008,n:"District of Columbia v. Heller",m:"a",v:"5 to 4",w:"Struck down D.C.'s handgun ban and called it a personal right.",u:L+"07-290"},
  {y:2026,n:"United States v. Hemani",m:"h",v:"9 to 0",w:"The government couldn't prosecute a regular marijuana user for owning a gun without showing he was impaired or dangerous.",u:L+"24-1234"},
  {y:2026,n:"Wolford v. Lopez",m:"a",v:"6 to 3",w:"Hawaii can't make permit holders get the owner's okay before carrying into a business open to the public.",u:L+"24-1046"}],
 gap:{p:"“The right of the people to keep and bear Arms”",who:"Black Americans, before and after slavery",w:"In Dred Scott (1857) the Chief Justice warned that if Black people were citizens, they could “keep and carry arms wherever they went.” After the war, Mississippi's 1865 law barred freed people from having guns without a county license.",ch:"On paper in 1868. The Court held states to it in 2010, in a decision that tells this history.",u:"https://www.law.cornell.edu/supct/html/08-1521.ZO.html",ul:"McDonald v. Chicago"},
 duty:{o:"peacekeeper",n:"Peacekeeper, the Cooler",r:"Uses just enough force to cool the room.",x:"Brings more force than the moment needs."}},

{n:3,t:"No soldiers in your house",
 words:"No Soldier shall, in time of peace be quartered in any house, without the consent of the Owner, nor in time of war, but in a manner to be prescribed by law.",
 states:["open","Not settled. One appeals court says yes; the Supreme Court has never ruled"],
 plain:"In peacetime, the government can't put troops in your home unless you agree. In wartime, there has to be a law that says how.",
 not:["It's about soldiers in a house. It doesn't say anything about troops in your city."],
 teeth:"Refuse, and sue. Two New York prison guards did. They won the point and lost the money, because the law was so new that the officials got immunity.",
 today:"The Supreme Court has never decided a case on it. Only one federal appeals court has looked at it closely, in 1982. Mostly it gets cited as proof that the Constitution cares about privacy at home.",
 argue:{q:"Are National Guard troops “soldiers”?",a:"Yes. They're armed, uniformed and under command, which is what the authors feared.",b:"Not always. On state duty they work for a governor, not the federal army this was written about.",w:"The appeals court that covers New York, Connecticut and Vermont said yes in 1982. Nobody above it has answered.",u:"https://law.resource.org/pub/us/case/reporter/F2/677/677.F2d.957.81-7769.732.html",ul:"Engblom v. Carey"},
 cases:[
  {y:1982,n:"Engblom v. Carey",m:"b",w:"New York moved National Guard troops into striking prison guards' on-site rooms. An appeals court said the right covers renters and binds the states. On the next round the officials were let off anyway.",u:"https://law.resource.org/pub/us/case/reporter/F2/677/677.F2d.957.81-7769.732.html"}],
 gap:{p:"“Without the consent of the Owner”",who:"Anyone who doesn't own where they sleep",w:"Read word for word, it protects owners. Renters and people in staff housing had to wait almost two centuries for a court to say it covers them.",ch:"1982, and only in New York, Connecticut and Vermont.",u:"https://www.law.cornell.edu/constitution-conan/amendment-3/government-intrusion-and-third-amendment",ul:"Constitution Annotated"},
 duty:{o:"steward",n:"Steward, the Clerk",r:"Covers the household. The covering takes the cuts so the people don't.",x:"Keeps the covering for himself and hands your roof to someone else."}},

{n:4,t:"Searches and seizures",
 words:"The right of the people to be secure in their persons, houses, papers, and effects, against unreasonable searches and seizures, shall not be violated, and no Warrants shall issue, but upon probable cause, supported by Oath or affirmation, and particularly describing the place to be searched, and the persons or things to be seized.",
 states:["yes","The states too, with real consequences since 1961"],
 plain:"The government can't search you, your home, your papers or your things without a good enough reason. A warrant needs a sworn reason, and it has to name the place and what they're looking for.",
 not:["The key word is “unreasonable.” Courts have built a long list of times when police don't need a warrant. One is an emergency: they can come in if they have good reason to believe someone inside needs help.",L+"24-624","Case v. Montana (2026)"],
 teeth:"Ask the judge to throw out the evidence, or sue. In the moment, say “I don't consent” out loud, don't fight, and argue it in court.",
 today:"Your home gets the most protection, and police generally need a warrant for what's in your phone. Cars and quick street stops get less. Since June 2026, getting your phone's location history from Google counts as a search.",
 argue:{q:"Should an officer's real reason for a stop matter?",a:"No. A real violation is a real reason, and judges can't read an officer's mind.",b:"Yes. There are so many traffic rules that an officer can find one on almost anybody.",w:"The Court said no in 1996, without a dissent. A few states have added their own limits.",u:"/study/explainers/ladder-of-law/",ul:"See your state on the Ladder of Law"},
 cases:[
  {y:1961,n:"Mapp v. Ohio",m:"h",w:"Police searched Dollree Mapp's home unlawfully. The Court said evidence taken that way can't be used in state court either.",u:L+"367/643"},
  {y:1968,n:"Terry v. Ohio",m:"b",w:"Police can stop you and pat you down on less than they need for an arrest. The opinion itself says Black people often complained of police harassment, and that throwing out evidence wouldn't stop it.",u:L+"392/1"},
  {y:1996,n:"Whren v. United States",m:"b",w:"A small traffic violation makes the stop legal, even if the officer was really after something else.",u:L+"517/806"},
  {y:2014,n:"Riley v. California",m:"h",v:"9 to 0",w:"Police generally need a warrant to go through your phone, even after they arrest you.",u:L+"13-132"},
  {y:2026,n:"Chatrie v. United States",m:"h",v:"6 to 3",w:"Getting a person's location history from Google is a search. The Court sent the case back to decide whether this warrant was good enough.",u:L+"25-112"}],
 gap:{p:"“The right of the people to be secure in their persons”",who:"Black and Hispanic New Yorkers",w:"The NYPD made 4.4 million stops between January 2004 and June 2012. Over 80% were of Black or Hispanic people.",ch:"In August 2013 a federal judge ruled the city had violated the 4th and 14th Amendments.",u:"https://www.seattle.gov/documents/departments/communitypolicecommission/newyork_opinion_liability.pdf",ul:"Floyd v. City of New York, the ruling"},
 duty:{o:"checker",n:"Checker, the Agent",r:"Compares claims to receipts before the door opens.",x:"Starts with the suspect and looks for a receipt later."}},

{n:5,t:"Fair process, silence, and your property",
 words:"No person shall be held to answer for a capital, or otherwise infamous crime, unless on a presentment or indictment of a Grand Jury, except in cases arising in the land or naval forces, or in the Militia, when in actual service in time of War or public danger; nor shall any person be subject for the same offence to be twice put in jeopardy of life or limb; nor shall be compelled in any criminal case to be a witness against himself, nor be deprived of life, liberty, or property, without due process of law; nor shall private property be taken for public use, without just compensation.",
 states:["yes","The states too, except the grand jury part"],
 plain:["Five promises in one sentence:",["A serious federal charge goes through a grand jury first.","They can't try you twice for the same crime.","They can't make you testify against yourself.","They can't take your life, freedom or property without fair process.","If they take your property for public use, they have to pay you for it."]],
 not:["“The same crime” has a catch. A state and the federal government can each charge you for the same act.",L+"17-646","Gamble v. United States (2019)"],
 teeth:"Say out loud that you're staying silent and want a lawyer. Statements taken the wrong way can be kept out of your trial. If the government took your property without paying, you can go straight to federal court.",
 today:"Police have to warn you before they question you in custody. Skipping the warning can keep your words out of the trial, but you can't sue over the missing warning alone. And before an arrest, just going quiet may not count as using the right.",
 argue:{q:"Is it “public use” if your home goes to a developer?",a:"Yes, if the plan brings jobs and tax money the whole city can use. Courts shouldn't second-guess that.",b:"No. “Public use” should mean the public uses it, not that another private owner gets it.",w:"The Court sided with the city in 2005, by 5 to 4, and said states are free to set stricter rules.",u:L+"04-108",ul:"Kelo v. New London"},
 cases:[
  {y:1857,n:"Dred Scott v. Sandford",m:"f",w:"The Court used this amendment's property protection to defend slaveholders, treated people as property, and said Black Americans couldn't be citizens.",fix:"The 13th Amendment (1865) ended slavery. The 14th (1868) made people born here citizens.",u:L+"60/393"},
  {y:1966,n:"Miranda v. Arizona",m:"h",w:"Before questioning you in custody, police have to tell you that you can stay silent and have a lawyer.",u:L+"384/436"},
  {y:2005,n:"Kelo v. New London",m:"a",v:"5 to 4",w:"A city could take homes for a private redevelopment plan.",u:L+"04-108"},
  {y:2013,n:"Salinas v. Texas",m:"b",w:"A man went quiet on one question before he was arrested. Prosecutors used the silence against him, because he never said he was claiming the right.",u:L+"12-246"},
  {y:2022,n:"Vega v. Tekoh",m:"b",v:"6 to 3",w:"You can't sue an officer for skipping the Miranda warning.",u:L+"21-499"}],
 gap:{p:"“No person shall be … deprived of life, liberty, or property, without due process of law”",who:"Japanese Americans in World War II",w:"About 120,000 people were forced from their homes into camps. Nearly 70,000 were American citizens. None were charged, and they had no way to appeal. The Court allowed the removal in 1944.",ch:"Congress apologized and paid survivors in 1988. In 2018 the Court said the 1944 ruling was “gravely wrong the day it was decided.”",u:"https://www.archives.gov/milestone-documents/executive-order-9066",ul:"National Archives"},
 duty:{o:"settler",n:"Settler, the Officer",r:"Weighs every side before the ruling.",x:"Rules first and holds the hearing later."}},

{n:6,t:"Your day in criminal court",
 words:"In all criminal prosecutions, the accused shall enjoy the right to a speedy and public trial, by an impartial jury of the State and district wherein the crime shall have been committed, which district shall have been previously ascertained by law, and to be informed of the nature and cause of the accusation; to be confronted with the witnesses against him; to have compulsory process for obtaining witnesses in his favor, and to have the Assistance of Counsel for his defence.",
 states:["yes","The states too, almost all of it"],
 plain:"If you're charged with a crime, you get a quick, public trial with a fair jury from the area. They have to tell you the charge. You get to face the witnesses against you, bring your own, and have a lawyer.",
 not:["It's for criminal cases. It doesn't give you a free lawyer in an eviction or most other civil cases. For a small charge, the state only has to give you one if you're actually sentenced to jail.",L+"440/367","Scott v. Illinois (1979)"],
 teeth:"Ask for a lawyer right away and keep asking. If your lawyer's work was so bad that it likely changed the result, that can undo a conviction.",
 today:"A serious conviction needs every juror to agree, in every state. In February 2026 the Court said a judge can stop you and your lawyer from discussing your own testimony during an overnight break in it, but not the rest of your case.",
 argue:{q:"Does a jury have to be twelve people?",a:"Yes. A jury meant twelve when this was written, and smaller juries leave people out.",b:"No. The words never give a number, and the Court has allowed six since 1970.",w:"The Court agreed in June 2026 to decide, in the case of a Florida man convicted by six jurors. Arguments are set for January 2027.",u:"https://constitutioncenter.org/blog/are-six-person-juries-unconstitutional-supreme-court-to-decide",ul:"Kian v. Florida"},
 cases:[
  {y:1932,n:"Powell v. Alabama",m:"h",w:"The Scottsboro defendants, young and Black, faced the death penalty, and no lawyer was clearly named for them until the morning of trial. The Court threw out the convictions.",u:L+"287/45"},
  {y:1963,n:"Gideon v. Wainwright",m:"h",w:"If you're facing a serious charge and can't afford a lawyer, the state has to give you one. The Court overruled its own 1942 decision.",u:L+"372/335"},
  {y:2020,n:"Ramos v. Louisiana",m:"h",w:"Louisiana and Oregon let people be convicted on split votes, under rules tied to Jim Crow and the Klan. The Court ended it.",u:L+"18-5924"},
  {y:2021,n:"Edwards v. Vannoy",m:"b",v:"6 to 3",w:"People already convicted by split juries, with their appeals finished, can't use the Ramos ruling in federal court.",u:L+"19-5807"}],
 gap:{p:"“An impartial jury”",who:"Black jurors, and the people they would have judged",w:"In James Batson's Kentucky trial, the prosecutor struck all four Black people from the jury pool. He was convicted by an all-white jury.",ch:"In 1986 the Court said prosecutors can't strike jurors because of race.",u:L+"476/79",ul:"Batson v. Kentucky"},
 duty:{o:"monitor",n:"Monitor, the Referee",r:"Watches in the open and calls the foul early.",x:"Looks away until it's over."}},

{n:7,t:"A jury in civil cases",
 words:"In Suits at common law, where the value in controversy shall exceed twenty dollars, the right of trial by jury shall be preserved, and no fact tried by a jury, shall be otherwise re-examined in any Court of the United States, than according to the rules of the common law.",
 states:["no","Federal courts only"],
 plain:"If you sue or get sued over money in federal court, you can usually have a jury. Once the jury decides what happened, a judge can't just decide it over again.",
 not:["It doesn't apply in state court, where most lawsuits happen. Check your state constitution for its own jury right.",L+"241/211","Minneapolis & St. Louis Railroad v. Bombolis (1916)"],
 teeth:"Ask for the jury in writing and on time. In federal court you have 14 days after the last main filing on the issue, or you can lose it.",
 today:"It still has power. In 2024 the Court said that when the Securities and Exchange Commission wants civil penalties for fraud, the person accused gets a jury in a real court.",
 argue:{q:"Can a government agency fine you in its own court?",a:"No. The agency shouldn't be the accuser and the judge when it wants your money.",b:"Yes. Congress has let expert agencies handle cases like this for decades, and it gets cheated people help faster.",w:"The Court took the first view for securities fraud in 2024, by 6 to 3. Other agencies are still being fought over.",u:L+"22-859",ul:"SEC v. Jarkesy"},
 cases:[
  {y:1916,n:"Minneapolis & St. Louis Railroad v. Bombolis",m:"b",w:"States don't have to follow this one. That's still the rule.",u:L+"241/211"},
  {y:2024,n:"SEC v. Jarkesy",m:"a",v:"6 to 3",w:"People accused of securities fraud get a jury when the government seeks civil penalties.",u:L+"22-859"}],
 gap:{p:"“The right of trial by jury shall be preserved”",who:"Workers and customers who signed the fine print",w:"Many job and service contracts send you to a private arbitrator instead of a jury. In 2018 the Court said, by 5 to 4, that those agreements hold up even when workers want to join together.",ch:"Partly. In 2022 Congress gave people with sexual harassment or assault claims the choice to go to court anyway.",u:"https://www.law.cornell.edu/uscode/text/9/402",ul:"Read the 2022 law"},
 duty:{o:"recordkeeper",n:"Recordkeeper, the Recorder",r:"Writes down what the jury found, and it stays found.",x:"Rewrites the facts after the jury goes home."}},

{n:8,t:"Bail, fines and punishment",
 words:"Excessive bail shall not be required, nor excessive fines imposed, nor cruel and unusual punishments inflicted.",
 states:["yes","The states too. Fines were last, in 2019"],
 plain:"Bail can't be set higher than it needs to be. A fine can't be far out of line with the offense. Punishment can't be cruel and unusual.",
 not:["It doesn't promise you bail. The Court said in 1987 that the clause says nothing about whether bail has to be offered at all.",L+"481/739","United States v. Salerno"],
 teeth:"Ask for a bail hearing, challenge a fine or a seized car as excessive, or sue if a prison ignores a serious medical need.",
 today:"Fines have to be in proportion, and that can include property taken as punishment. Prisons can't knowingly ignore serious medical needs.",
 argue:{q:"Can a city punish people for sleeping outside?",a:"Yes. The law punishes camping, not being homeless, and cities need a way to manage public space.",b:"No. If there's nowhere else to go, a ban on sleeping outside punishes people for being homeless.",w:"The Court sided with the city in 2024, by 6 to 3.",u:L+"23-175",ul:"Grants Pass v. Johnson"},
 cases:[
  {y:1976,n:"Estelle v. Gamble",m:"h",w:"Deliberately ignoring a prisoner's serious medical needs is cruel and unusual punishment.",u:L+"429/97"},
  {y:1987,n:"McCleskey v. Kemp",m:"b",v:"5 to 4",w:"A study found that in Georgia, people charged with killing white victims were 4.3 times as likely to get a death sentence as people charged with killing Black victims. The Court said the numbers didn't prove bias in his own case.",u:L+"481/279"},
  {y:2019,n:"Timbs v. Indiana",m:"h",v:"9 to 0",w:"Indiana went after a man's $42,000 Land Rover over a crime with a $10,000 top fine. The Court said states have to follow the ban on excessive fines.",u:L+"17-1091"},
  {y:2024,n:"Grants Pass v. Johnson",m:"a",v:"6 to 3",w:"Enforcing camping bans against people with nowhere to sleep isn't cruel and unusual punishment.",u:L+"23-175"}],
 gap:{p:"“Nor excessive fines imposed”",who:"Freed people after the Civil War",w:"Southern states wrote Black Codes with heavy fines for vague crimes like “vagrancy.” When people couldn't pay, states often made them work it off.",ch:"The Court held states to the fines clause in 2019, and told this history when it did.",u:L+"17-1091",ul:"Timbs v. Indiana"},
 duty:{o:"peacekeeper",n:"Peacekeeper, the Cooler",r:"Open hand, no heavier than the moment calls for.",x:"Makes the punishment bigger than the harm."}},

{n:9,t:"The rights that aren't listed",
 words:"The enumeration in the Constitution, of certain rights, shall not be construed to deny or disparage others retained by the people.",
 states:["open","Not applied on its own. It's a rule for reading the rest"],
 plain:"Just because a right isn't on this list doesn't mean you don't have it.",
 not:["It doesn't say which rights, or who gets to decide. Courts almost never rest a case on it.","https://www.law.cornell.edu/wex/incorporation_doctrine","Cornell Legal Information Institute"],
 teeth:"Nobody should count on this one alone. Lawyers use it to back up a stronger claim.",
 today:"Mostly it shows up as support. In 1965 the Court named it with several other amendments when it protected married couples' privacy.",
 argue:{q:"Should judges protect rights that aren't written down?",a:"Yes. This amendment says the list isn't complete, so somebody has to protect the rest.",b:"No. If judges can add rights, they can add anything. That should be up to voters.",w:"In 2022 the Court said an unlisted right has to be deeply rooted in the country's history, and ended the federal right to abortion.",u:L+"19-1392",ul:"Dobbs v. Jackson Women's Health"},
 cases:[
  {y:1965,n:"Griswold v. Connecticut",m:"a",w:"Connecticut couldn't ban married couples from using birth control. Few people want that ban back. The fight is over where the Court found the right.",u:L+"381/479"},
  {y:2022,n:"Dobbs v. Jackson Women's Health",m:"a",w:"Ended the federal right to abortion and sent the question back to voters and lawmakers.",u:L+"19-1392"}],
 gap:{p:"“Others retained by the people”",who:"Everyone who had no say in what made the list",w:"Nothing in these ten amendments says women and men are equal under the law. The Court didn't strike down a law for favoring men over women until 1971.",ch:"1971, and it took the 14th Amendment to do it.",u:L+"404/71",ul:"Reed v. Reed"},
 duty:{o:"breaker",n:"Breaker, the Pressure Tester",r:"Finds what the list missed and reports it to someone who can fix it.",x:"Finds what the list missed and uses it."}},

{n:10,t:"What's left belongs to the states, or the people",
 words:"The powers not delegated to the United States by the Constitution, nor prohibited by it to the States, are reserved to the States respectively, or to the people.",
 states:["no","It limits the federal government"],
 plain:"If the Constitution doesn't give a power to the federal government, and doesn't take it away from the states, it stays with the states or the people.",
 not:["It doesn't let a state ignore your constitutional rights. Arkansas officials said they weren't bound by school desegregation, and the Court told them they were.",L+"358/1","Cooper v. Aaron (1958)"],
 teeth:"States use it most, but a person can raise it too. The Court said so in 2011.",
 today:"Washington can't order state or local officials to carry out a federal program. It can send its own people to enforce federal law, and it can attach some strings to federal money.",
 argue:{q:"How far can Washington push the states?",a:"National problems need one rule, and states shouldn't be able to stand in the way of federal law.",b:"Washington can do its own work. It can't draft your local police or your town's budget to do it.",w:"People across politics have used it. Sheriffs used this to beat a federal gun check law. In 2026 judges used it to throw out federal suits over Minnesota's and New York City's immigration policies. Those fights aren't over.",u:L+"521/898",ul:"Printz v. United States"},
 cases:[
  {y:1958,n:"Cooper v. Aaron",m:"h",v:"9 to 0",w:"State officials can't defy the Constitution by calling it their own business.",u:L+"358/1"},
  {y:1997,n:"Printz v. United States",m:"h",v:"5 to 4",w:"Congress can't order local sheriffs to run background checks for a federal law.",u:L+"521/898"},
  {y:2018,n:"Murphy v. NCAA",m:"h",w:"Congress can't order New Jersey to keep its ban on sports betting.",u:L+"16-476"}],
 gap:{p:"“Reserved to the States respectively, or to the people”",who:"Black Southerners, when “states' rights” was the excuse",w:"In 1956 about 100 members of Congress signed the Southern Manifesto. It said the school desegregation ruling trampled “rights reserved to the States and to the people.”",ch:"The Court shut that argument down in 1958. The Civil Rights Act followed in 1964.",u:"https://teachingamericanhistory.org/document/southern-manifesto/",ul:"Read the Southern Manifesto"},
 duty:{o:"settler",n:"Settler, the Officer",r:"Settles whose job it is, then holds them to it.",x:"Claims the power and dodges the duty."}}
],
SITUATIONS:[
 {id:"phone",q:"Police want to go through my phone",am:[4],s:"In most cases, not without a warrant.",r:[["Police generally need a warrant to search what's in a phone, even after they arrest you.",L+"13-132","Riley v. California (2014)"],["Getting your location history from Google counts as a search too.",L+"25-112","Chatrie v. United States (2026)"]],c:["You said yes","A real emergency","You're at the border, where the rules are looser","They want your passcode. Courts are split on whether they can make you give it"],d:"Say “I don't consent to a search.” Don't grab the phone back. Tell your lawyer exactly what you said and when."},
 {id:"door",q:"Police are at my door with no warrant",am:[4],s:"You can usually keep it closed.",r:[["Without an emergency, police need a warrant to cross your doorway.",L+"445/573","Payton v. New York (1980)"],["They can come in if they have good reason to believe someone inside needs emergency help.",L+"24-624","Case v. Montana (2026)"]],c:["Someone who lives there lets them in","Somebody inside is hurt or in danger","They're chasing someone who just ran in","They do have a warrant. Check for a judge's signature and your address"],d:"Ask to see the warrant. If they come in anyway, don't block them. Say you don't consent, and write down what happened."},
 {id:"miranda",q:"They questioned me and never read me my rights",am:[5],s:"What you said may get thrown out, but you can't sue over the missing warning alone.",r:[["Police have to give the warning before they question you in custody.",L+"384/436","Miranda v. Arizona (1966)"],["Skipping it isn't something you can sue the officer for.",L+"21-499","Vega v. Tekoh (2022)"]],c:["Whether you were free to leave","Whether they were asking questions or you spoke up on your own","An urgent public safety question"],d:"Say “I'm staying silent and I want a lawyer,” then stop talking. Going quiet without saying so may not count."},
 {id:"film",q:"I want to film the police",am:[1],s:"In most of the country, yes.",r:[["Nine federal appeals courts have said the First Amendment protects it. The Supreme Court hasn't ruled.","/study/explainers/ladder-of-law/","Find your state on the Ladder of Law"]],c:["Getting in the way or too close","Being on private property","Which state you're in"],d:"Stay back, stay calm, keep recording. If they order you to stop, say you're not interfering and ask if you're free to go."},
 {id:"car",q:"They took my car over a small charge",am:[8,5],s:"You can fight it as an excessive fine.",r:[["States have to follow the ban on excessive fines, and that can cover seized property.",L+"17-1091","Timbs v. Indiana (2019)"],["You're owed a timely hearing, but not a separate quick one first.",L+"22-585","Culley v. Marshall (2024)"]],c:["What they say the car was used for","Whether you knew about it","Your state's forfeiture law","The deadline on the notice, which can be short"],d:"Find the deadline on the notice and answer it in writing. Keep proof that you own the car and what it's worth."},
 {id:"lawyer",q:"I can't afford a lawyer",am:[6],s:"If it's a criminal charge that could put you in jail, ask for a free one.",r:[["The state has to give you a lawyer for a serious charge.",L+"372/335","Gideon v. Wainwright (1963)"],["For a small charge, only if you're actually sentenced to jail.",L+"440/367","Scott v. Illinois (1979)"]],c:["It's a civil case, like an eviction or a debt. This amendment doesn't cover those","Your city or state may add its own right. New York City has a program for many tenants"],d:"Ask the judge for a lawyer the first time you're in court, and keep asking. For a civil case, call your local legal aid office."},
 {id:"school",q:"My kid got punished at school for speaking up",am:[1],s:"Public school students keep their speech rights, with limits.",r:[["Students don't give up free speech at the school door. Des Moines had to let them wear armbands against the war.",L+"393/503","Tinker v. Des Moines (1969)"],["Schools have less say over what students post off campus.",L+"20-255","Mahanoy v. B.L. (2021)"]],c:["It seriously disrupted class","It was a threat","It's a private school, which this doesn't cover"],d:"Ask for the rule and the reason in writing, then ask how to appeal."},
 {id:"boss",q:"My job or an app shut me up",am:[1],s:"The First Amendment usually can't help with a private company.",r:[["It stops the government, not private companies.",L+"17-1702","Manhattan Community Access v. Halleck (2019)"]],c:["You work for the government, which gives you some protection","You were talking with coworkers about pay or conditions. Labor law may protect that","Your state has its own law"],d:"Save the message or the policy. Then look at your contract and your state's labor department."}
],
QUIZ:[
 {q:"In 1791, who had to obey the Bill of Rights?",a:["Only the federal government","The federal government and the states","Everybody, including private companies"],k:0,w:"The Court said so in 1833. The states came in later, one right at a time, through the 14th Amendment."},
 {q:"An app takes down your post. Did it break the First Amendment?",a:["Yes, that's free speech","No, the First Amendment limits the government","Only if you had a lot of followers"],k:1,w:"A private company isn't the government. Other laws or your contract might still help."},
 {q:"Police question you in custody and skip the warning. What's the usual result?",a:["The case is thrown out","Your statement may be kept out of the trial","The officer pays you money"],k:1,w:"The words can be kept out. The case can still go on without them, and you can't sue over the missing warning alone."},
 {q:"A right isn't on the list. What does the Ninth Amendment say?",a:["Then you don't have it","You might still have it","Your state decides"],k:1,w:"The list isn't complete. It just doesn't say what's missing, or who decides."},
 {q:"Can Washington order your town's police to run a federal program?",a:["Yes, federal law is higher","No, but it can use its own officers","Only during a war"],k:1,w:"Federal law is still supreme. Washington just can't draft state and local officials to carry it out."}
]};
})();
