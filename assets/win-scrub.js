/* =====================================================================
   W.I.N. RESUME SCRUBBER: reads a PDF or Word resume in the visitor's
   own browser and sorts what it finds into the skills form.
   ---------------------------------------------------------------------
   • Nothing is sent anywhere while it reads. The file only leaves the
     browser if the person presses Send, and then it goes into the
     private resume bucket that only Flofokuz can open.
   • PDF: pdf.js. Word (.docx): mammoth. Old Word (.doc): a best-effort
     read of the plain text inside the file.
   • Public fields it fills: skills, past jobs (in professional terms),
     category and availability. Private fields: name, phone, email and
     address. The person can change every field before sending.
   • WINScrub.read(file) -> Promise of text; WINScrub.parse(text) -> fields.
   ===================================================================== */
(function (root) {
  "use strict";

  var PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/pdf.min.mjs";
  var PDFJS_WORKER = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/pdf.worker.min.mjs";
  var MAMMOTH = "https://cdn.jsdelivr.net/npm/mammoth@1.13.1/mammoth.browser.min.js";

  /* Everyday job words -> the professional title clients search for, and its category. */
  /* The first match on a line wins, so the exact titles come before the general words.
     A title is only ever the resume's own job in professional words: nothing here adds a
     license, a certificate or a rank the person didn't write. */
  var JOBS = [
    [/\b(u\.?s\.?|united states) (army|navy|air force|marines?|space force)|marine corps|national guard|coast guard|army (reserve|veteran|specialist|sergeant)|air force|infantry(man)?|military (police|service)/i, "Military Service", "MIL"],
    [/nurs(e'?s?|ing) (aide|assistant)/i, "Nursing Assistant", "CARE"],
    [/medical assistant/i, "Medical Assistant", "CARE"],
    [/dental assistant/i, "Dental Assistant", "CARE"],
    [/phlebotom/i, "Phlebotomist", "CARE"],
    [/registered nurse|\brn\b/i, "Registered Nurse", "HEALTH"],
    [/practical nurse|\blpn\b/i, "Licensed Practical Nurse", "HEALTH"],
    [/paramedic/i, "Paramedic", "HEALTH"],
    [/\bemt\b|emergency medical tech/i, "Emergency Medical Technician", "HEALTH"],
    [/pharmacy tech/i, "Pharmacy Technician", "HEALTH"],
    [/pharmacist/i, "Pharmacist", "HEALTH"],
    [/dental hygien/i, "Dental Hygienist", "HEALTH"],
    [/x-?ray tech|radiolog|sonograph|ultrasound/i, "Imaging Technologist", "HEALTH"],
    [/surgical tech/i, "Surgical Technologist", "HEALTH"],
    [/vet(erinary)? tech/i, "Veterinary Technician", "HEALTH"],
    [/dieti[ct]ian/i, "Dietitian", "HEALTH"],
    [/\bnurse\b/i, "Nurse", "HEALTH"],
    [/home health|\bhha\b|\bcna\b|caregiver|care ?giver|personal care aide|home attendant|took care of (my )?(grand|mother|father|mom|dad|parent)/i, "Home Health Aide", "CARE"],
    [/companion/i, "Companion Caregiver", "CARE"],
    [/babysit|nanny|au pair|child ?care|daycare/i, "Childcare Provider", "CARE"],
    [/barber/i, "Barber", "CARE"],
    [/hair ?(stylist|dresser|braid)|cosmetolog|nail tech/i, "Hair and Beauty Stylist", "CARE"],
    [/paralegal|legal assistant/i, "Paralegal", "LEGAL"],
    [/attorney|lawyer/i, "Attorney", "LEGAL"],
    [/mediator/i, "Mediator", "LEGAL"],
    [/title (search|examin)/i, "Title Examiner", "LEGAL"],
    [/case manag|social work/i, "Case Management Worker", "YOUTH"],
    [/social media manager/i, "Social Media Manager", "MEDIA"],
    [/project manag/i, "Project Manager", "BIZ"],
    [/(event|meeting|wedding) (plan|coordinat)/i, "Event Planner", "BIZ"],
    [/tax prep/i, "Tax Preparer", "BIZ"],
    [/accountant|accounting/i, "Accounting Associate", "BIZ"],
    [/human resources|\bhr (assist|associate|coord|general|manag|rep)|recruiter|talent acquisition/i, "Human Resources Associate", "BIZ"],
    [/business analyst|financial analyst/i, "Business Analyst", "BIZ"],
    [/fundrais/i, "Fundraiser", "BIZ"],
    [/office manager/i, "Office Manager", "OFFICE"],
    [/bookkeep/i, "Bookkeeper", "OFFICE"],
    [/(store|retail) manager/i, "Store Manager", "MANAGE"],
    [/(restaurant|kitchen|food service) manager/i, "Restaurant Manager", "MANAGE"],
    [/(general|operations|property|building|warehouse|district|branch) manager/i, "Operations Manager", "MANAGE"],
    [/(program|executive) (manager|director|coordinator)/i, "Program Manager", "MANAGE"],
    [/business owner|owner[ -]?(and|&|\/)?[ -]?operator|founder/i, "Business Owner and Operator", "MANAGE"],
    [/lifeguard/i, "Lifeguard", "SAFETY"],
    [/crossing guard/i, "School Crossing Guard", "SAFETY"],
    [/bus (matron|monitor|attendant|aide)/i, "School Bus Monitor", "SAFETY"],
    [/fire ?(guard|watch)/i, "Fire Watch Guard", "SAFETY"],
    [/fire ?fighter/i, "Firefighter", "SAFETY"],
    [/correction(s|al)? officer/i, "Correction Officer", "SAFETY"],
    [/police officer|law enforcement/i, "Law Enforcement Officer", "SAFETY"],
    [/loss prevention|asset protection/i, "Loss Prevention Associate", "SAFETY"],
    [/bouncer|door ?man\b|security (officer|guard|agent|staff)|\bguard\b/i, "Security Officer", "SAFETY"],
    [/cashier|register/i, "Point-of-Sale Associate", "SALES"],
    [/door[- ]to[- ]door|canvass/i, "Field Sales Representative", "SALES"],
    [/brand ambassador|street team|promoter|flyer/i, "Brand Ambassador", "SALES"],
    [/sales associate|retail|store associate/i, "Retail Sales Associate", "SALES"],
    [/telemarket|sales rep|salesperson|account exec/i, "Sales Representative", "SALES"],
    [/receptionist|front desk/i, "Front Desk Coordinator", "OFFICE"],
    [/data entry|typist/i, "Data Entry Specialist", "OFFICE"],
    [/call cent(er|re)|customer service|customer support/i, "Customer Service Representative", "OFFICE"],
    [/office (assistant|clerk|manager)|admin(istrative)? assistant|secretary|clerk/i, "Administrative Assistant", "OFFICE"],
    [/help ?desk|it support|tech(nical)? support|computer repair|phone repair/i, "IT Support Technician", "TECH"],
    [/web develop|software|programmer|coder|developer/i, "Software Developer", "TECH"],
    [/video|videograph|film|camera ?(op|man|woman|person)/i, "Video Producer and Editor", "MEDIA"],
    [/photograph/i, "Photographer", "MEDIA"],
    [/\bdj\b|music produc|beat ?mak|audio|sound engineer/i, "Audio Producer", "MEDIA"],
    [/graphic|designer/i, "Graphic Designer", "MEDIA"],
    [/social media|content creator|influencer|streamer/i, "Social Media Content Creator", "MEDIA"],
    [/architect/i, "Architectural Designer", "ENGIN"],
    [/draft(er|sman|sperson|ing tech)|\bcad\b|autocad/i, "CAD Drafter", "ENGIN"],
    [/(land )?surveyor|survey (tech|crew)/i, "Survey Technician", "ENGIN"],
    [/(civil|mechanical|electrical|structural|industrial|chemical) engineer|engineering (tech|intern|assistant)/i, "Engineering Technician", "ENGIN"],
    [/lab(oratory)? (tech|assistant|aide)|chemist|biologist/i, "Laboratory Technician", "LAB"],
    [/research (assistant|associate|aide)|environmental scien|field research/i, "Research Assistant", "LAB"],
    [/housekeep|room attendant/i, "Housekeeper", "CLEAN"],
    [/landscap|grounds ?keep|lawn (care|service)|snow removal/i, "Groundskeeping Worker", "CLEAN"],
    [/exterminat|pest control/i, "Pest Control Technician", "CLEAN"],
    [/laundr(y|omat) (attendant|worker)|dry clean/i, "Laundry Attendant", "MAKE"],
    [/janitor|custodian|cleaner|(office|house|building|school) cleaning|\bporter/i, "Custodial and Facilities Technician", "CLEAN"],
    [/seamstress|\btailor\b|sewing|garment/i, "Sewing and Alterations Specialist", "MAKE"],
    [/\bbaker\b|\bbaking\b/i, "Baker", "MAKE"],
    [/weld(er|ing)/i, "Welder", "MAKE"],
    [/machinist|machine operator|\bcnc\b/i, "Machine Operator", "MAKE"],
    [/butcher|meat cutter/i, "Butcher", "MAKE"],
    [/factory (work|line|floor)|manufactur|assembl(er|y)|production (line|worker|associate)|quality (control|inspect)/i, "Production Associate", "MAKE"],
    [/farm ?(hand|work|labor)|\bfarmer\b(?!'?s? market)|farming|\branch hand|greenhouse|plant nursery/i, "Farm and Greenhouse Worker", "FARM"],
    [/fisherman|commercial fishing|fishing (crew|boat)/i, "Fishing Crew Member", "FARM"],
    [/\blogger|logging crew|forestry/i, "Forestry Worker", "FARM"],
    [/handyman|maintenance|super(intendent)?\b/i, "Maintenance Technician", "TRADES"],
    [/painter|painting/i, "Painter", "TRADES"],
    [/construction|laborer|labourer/i, "Construction Laborer", "TRADES"],
    [/electrician|electrical/i, "Electrical Helper", "TRADES"],
    [/plumb/i, "Plumbing Helper", "TRADES"],
    [/mechanic/i, "Mechanic", "TRADES"],
    [/server|waiter|waitress/i, "Food Service Server", "EVENTS"],
    [/line cook|\bcook\b|kitchen|food prep|prep cook/i, "Line Cook", "EVENTS"],
    [/bartend/i, "Bartender", "EVENTS"],
    [/barista/i, "Barista", "EVENTS"],
    [/dishwash/i, "Kitchen Support Staff", "EVENTS"],
    [/\bhost(ess)?\b/i, "Front-of-House Host", "EVENTS"],
    [/event|banquet|cater/i, "Event Staff", "EVENTS"],
    [/coach/i, "Coach", "YOUTH"],
    [/tutor/i, "Tutor", "YOUTH"],
    [/teacher|teaching assistant|paraprofessional/i, "Teaching Assistant", "YOUTH"],
    [/camp counsel|counsel+or|mentor|youth worker|youth program/i, "Youth Mentor", "YOUTH"],
    [/deliver|courier|doordash|grubhub|uber ?eats/i, "Delivery Driver", "MOVE"],
    [/uber|lyft|driver|chauffeur/i, "Professional Driver", "MOVE"],
    [/mover|moving/i, "Moving and Logistics Crew", "MOVE"],
    [/warehouse|stock(er|ing)?\b|picker|packer|forklift/i, "Warehouse Associate", "MOVE"],
    [/security/i, "Security Officer", "SAFETY"],
    [/supervisor|foreman|(shift|team|crew) lead/i, "Team Supervisor", "MANAGE"],
    [/manager/i, "Manager", "MANAGE"]
  ];

  /* Everyday words -> skill terms clients search for (from the board preview), with a category. */
  var TERMS = [
    [/grand(ma|mother|pa|father)|elder|senior care|aging/i, "Elder care", "CARE"],
    [/bath|dress(ing)? |groom|feeding/i, "Personal care (ADLs)", "CARE"],
    [/medication|\bmeds\b|pill/i, "Medication reminders", "CARE"],
    [/cook|meal/i, "Meal prep", "EVENTS"],
    [/laundry|tidy|cleaning/i, "Housekeeping", "CLEAN"],
    [/phone|tablet|ipad|laptop|computer|wi-?fi|printer/i, "Device setup and support", "TECH"],
    [/troubleshoot/i, "Tech troubleshooting", "TECH"],
    [/video|film|camera|record/i, "Video production", "MEDIA"],
    [/\bedit(ing|or)\b/i, "Video editing", "MEDIA"],
    [/flyer|logo|design/i, "Graphic design", "MEDIA"],
    [/instagram|tiktok|social media/i, "Social media", "MEDIA"],
    [/cash handling|register|point of sale|\bpos\b/i, "Cash handling", "SALES"],
    [/upsell|sales|sold/i, "Customer sales", "SALES"],
    [/schedul|calendar|appointment/i, "Scheduling", "OFFICE"],
    [/typing|excel|spreadsheet|data entry/i, "Data entry", "OFFICE"],
    [/answer(ing)? (the )?phones?|front desk|reception/i, "Front desk", "OFFICE"],
    [/drywall|carpent|repair/i, "Repair and maintenance", "TRADES"],
    [/lift(ing)?|haul|loading|unloading/i, "Moving and loading", "MOVE"],
    [/tutor|homework/i, "Tutoring", "YOUTH"],
    [/mentor/i, "Youth mentoring", "YOUTH"],
    [/set ?up|break ?down/i, "Event setup", "EVENTS"],
    [/patrol|surveillance|cctv|monitor(ed|ing) (the )?(people|crowd|door|entrance|camera|building|premises)/i, "Site monitoring", "SAFETY"],
    [/incident report/i, "Incident reporting", "SAFETY"],
    [/check(ed|ing) ids?\b|access control/i, "Access control", "SAFETY"],
    [/\bmop|sanitiz|disinfect|floor (care|wax|buff)/i, "Cleaning and sanitation", "CLEAN"],
    [/landscap|\blawn|garden/i, "Grounds care", "CLEAN"],
    [/supervised|supervising|managed a team|led a team|train(ed|ing) (new )?(staff|hires|employees)/i, "Team supervision", "MANAGE"],
    [/budget/i, "Budgeting", "BIZ"],
    [/recruit|onboarding/i, "Recruiting", "BIZ"],
    [/bookkeep|accounts (payable|receivable)|invoic/i, "Bookkeeping", "OFFICE"],
    [/legal research|court filing|affidavit|case files?\b/i, "Legal files and research", "LEGAL"],
    [/triage|wound care|vital signs/i, "Patient vitals and care", "HEALTH"],
    [/autocad|\bcad\b/i, "CAD drafting", "ENGIN"],
    [/blueprint/i, "Blueprint reading", "ENGIN"],
    [/lab work|specimen|microscop/i, "Lab work", "LAB"],
    [/\bsew(ed|ing)?\b|alterations/i, "Sewing and alterations", "MAKE"],
    [/\bweld|solder/i, "Welding", "MAKE"],
    [/assembly line|quality control/i, "Assembly and quality checks", "MAKE"],
    [/harvest|livestock|\bcrops?\b/i, "Growing and harvesting", "FARM"],
    [/spanish|bilingual|translat/i, "Bilingual communication", ""],
    [/sign language|\basl\b|braille/i, "Accessibility support", ""],
    [/customer service/i, "Customer service", "OFFICE"],
    [/team ?work|team player/i, "Teamwork", ""]
  ];

  /* Named certificates and tools, kept as written. */
  var CERTS = /\b(CPR|First Aid|EMT|RN|LPN|Guard Card|Guard License|Fire Guard|Pesticide Applicator|AutoCAD|HHA|PCA|CNA|OSHA[ -]?\d*|ServSafe|Food Handler'?s?|Forklift|CDL|Notary|A\+|Network\+|Security\+|Google Workspace|Microsoft Office|MS Office|Word|Excel|PowerPoint|Outlook|Canva|Photoshop|Illustrator|Premiere( Pro)?|After Effects|DaVinci Resolve|Final Cut( Pro)?|CapCut|QuickBooks|Salesforce|HubSpot|Square|Shopify|WordPress|HTML|CSS|JavaScript|Python|Spanish|French|Haitian Creole|Bengali|Arabic|Mandarin|ASL)\b/g;

  var HEAD_SKILLS = /^(key |core |technical |relevant |hard |soft )?(skills?|competenc(y|ies)|strengths|abilities|certifications?|licen[cs]es?|qualifications|tools|languages)\b[\s:]*/i;
  var HEAD_JOBS = /^(work |professional |relevant |employment |job )?(experience|history|employment|work history|career history|jobs held|positions)\b[\s:]*/i;
  var HEAD_OTHER = /^(education|references?|summary|profile|objective|about me|contact|volunteer( work)?|awards|honors|interests|hobbies|projects|activities|training)\b[\s:]*$/i;

  function clean(s) { return String(s || "").replace(/[ \t]+/g, " ").replace(/ {2,}/g, " ").trim(); }
  function uniq(a) { var seen = {}, out = []; a.forEach(function (x) { var k = String(x).toLowerCase(); if (x && !seen[k]) { seen[k] = 1; out.push(x); } }); return out; }

  function sections(lines) {
    var out = { head: [], skills: [], jobs: [], other: [] }, cur = "head";
    lines.forEach(function (l) {
      var t = l.replace(/^[^A-Za-z]+/, "");
      if (t.length < 40 && HEAD_SKILLS.test(t)) { cur = "skills"; var rest = t.replace(HEAD_SKILLS, ""); if (rest) out.skills.push(rest); return; }
      if (t.length < 40 && HEAD_JOBS.test(t)) { cur = "jobs"; return; }
      if (t.length < 40 && HEAD_OTHER.test(t)) { cur = "other"; return; }
      out[cur].push(l);
    });
    return out;
  }

  function findName(lines) {
    for (var i = 0; i < Math.min(lines.length, 8); i++) {
      var l = lines[i].replace(/[|•·].*$/, "").trim();
      if (/resume|curriculum|vitae|\bcv\b|@|\d|http/i.test(l)) continue;
      var w = l.split(/\s+/);
      if (w.length >= 2 && w.length <= 4 && w.every(function (x) { return /^[A-Za-z][A-Za-z'.-]*$/.test(x); })) {
        return w.map(function (x) { return x.charAt(0).toUpperCase() + x.slice(1).toLowerCase(); }).join(" ").replace(/\b(Mc|O')([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
      }
    }
    return "";
  }

  var STREET = /\b\d{1,6}[A-Za-z]?\s+(?:[NSEW]\.?\s+)?[A-Za-z0-9'. ]{2,40}?\s(?:street|st|avenue|ave|road|rd|boulevard|blvd|place|pl|drive|dr|lane|ln|court|ct|parkway|pkwy|way|terrace|ter|concourse|plaza|square|sq)\b\.?(?:[^\n]{0,60}?\b\d{5}(?:-\d{4})?\b)?/i;
  var CITYLINE = /\b[A-Z][A-Za-z .'-]{1,30},\s*(?:[A-Z]{2}|New York|New Jersey|Connecticut)\b\s*\d{5}(?:-\d{4})?/;

  function parse(text) {
    var raw = String(text || "");
    var lines = raw.split(/\r?\n/).map(clean).filter(Boolean);
    var all = lines.join("\n");
    var S = sections(lines);

    var email = (all.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/) || [""])[0];
    var phoneM = all.match(/(?:\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/);
    var phone = phoneM ? phoneM[0].trim() : "";
    var addrM = all.match(STREET) || all.match(CITYLINE);
    var address = addrM ? clean(addrM[0]) : "";

    var votes = {};
    function vote(c, n) { if (c && c !== "OTHER") votes[c] = (votes[c] || 0) + n; }

    /* Past jobs: the experience section if there is one, otherwise the whole resume. */
    var jobLines = S.jobs.length ? S.jobs : lines;
    var jobs = [];
    jobLines.forEach(function (l) {
      if (l.length > 140) return;
      for (var i = 0; i < JOBS.length; i++) if (JOBS[i][0].test(l)) { jobs.push(JOBS[i][1]); vote(JOBS[i][2], 3); break; }
    });
    if (!jobs.length && S.jobs.length) {
      /* No known words: keep short title-like lines as written, for the person to polish. */
      S.jobs.forEach(function (l) {
        var t = l.replace(/^[•\-*–]\s*/, "").split(/\s+[|@–-]\s+|\s+at\s+|,\s*/)[0].trim();
        if (t.length > 2 && t.length < 50 && !/\d{4}|present|^\W/i.test(t) && /^[A-Z]/.test(t) && !/[.!?]$/.test(t)) jobs.push(t);
      });
    }
    jobs = uniq(jobs).slice(0, 8);

    /* Skills: the skills section, split into items, then known terms and certificates anywhere. */
    var skills = [];
    S.skills.forEach(function (l) {
      l.split(/\s*[,;|•·●▪◦]\s*|\.\s+|\s{2,}|\s+-\s+/).forEach(function (x) {
        x = x.replace(/^[•\-*–\s]+|[.\s]+$/g, "").trim();
        if (x.length > 1 && x.length <= 50 && x.split(/\s+/).length <= 6) skills.push(x);
      });
    });
    var m, seen = {};
    CERTS.lastIndex = 0;
    while ((m = CERTS.exec(all))) { if (!seen[m[1].toLowerCase()]) { seen[m[1].toLowerCase()] = 1; skills.push(m[1]); } }
    TERMS.forEach(function (t) { if (t[0].test(all)) { skills.push(t[1]); vote(t[2], 1); } });
    skills = uniq(skills).slice(0, 20);

    var category = "", best = 0;
    Object.keys(votes).forEach(function (c) { if (votes[c] > best) { best = votes[c]; category = c; } });

    var av = [];
    if (/available (immediately|any ?time|now)|open availability|flexible (schedule|hours|availability)|any ?time/i.test(all)) av = ["wkd", "eve", "wke"];
    else {
      if (/week ?days?|monday|mon\s*-\s*fri|full[- ]time|9\s*(am)?\s*(-|to)\s*5/i.test(all)) av.push("wkd");
      if (/evenings?|nights?|overnight/i.test(all)) av.push("eve");
      if (/week ?ends?|saturday|sunday/i.test(all)) av.push("wke");
    }

    return {
      full_name: findName(lines), email: email, phone: phone, address: address,
      skills: skills, past_jobs: jobs, category: category, availability: av,
      found: !!(email || phone || skills.length || jobs.length)
    };
  }

  /* ---------- reading files ---------- */
  var mammothP = null, pdfP = null;
  function loadScript(src) {
    return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.async = true; s.onload = ok; s.onerror = function () { no(new Error("load")); }; document.head.appendChild(s); });
  }
  function pdfjs() {
    if (!pdfP) pdfP = import(PDFJS).then(function (lib) { lib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER; return lib; }, function (e) { pdfP = null; throw e; });
    return pdfP;
  }
  function mammoth() {
    if (window.mammoth) return Promise.resolve(window.mammoth);
    if (!mammothP) mammothP = loadScript(MAMMOTH).then(function () { if (!window.mammoth) throw new Error("load"); return window.mammoth; }, function (e) { mammothP = null; throw e; });
    return mammothP;
  }
  function pdfText(buf) {
    return pdfjs().then(function (lib) { return lib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise; }).then(function (doc) {
      var n = Math.min(doc.numPages, 6), out = [], p = Promise.resolve();
      for (var i = 1; i <= n; i++) (function (i) {
        p = p.then(function () { return doc.getPage(i); }).then(function (page) { return page.getTextContent(); }).then(function (tc) {
          var s = "", lastY = null;
          tc.items.forEach(function (it) {
            var y = it.transform ? Math.round(it.transform[5]) : null;
            if (lastY !== null && y !== null && Math.abs(y - lastY) > 2 && !/\n$/.test(s)) s += "\n";
            s += it.str; if (it.hasEOL) s += "\n"; else if (it.str && !/\s$/.test(it.str)) s += " ";
            lastY = y;
          });
          out.push(s);
        });
      })(i);
      return p.then(function () { return out.join("\n"); });
    });
  }
  /* Old .doc files keep the body as one run of paragraphs, each ended by a carriage return,
     stored as 16-bit or 8-bit text. Take the longest such run in either form. */
  function docText(buf) {
    var b = new Uint8Array(buf), even = "", odd = "", narrow = "", best = "";
    for (var i = 0; i + 1 < b.length; i += 2) even += String.fromCharCode(b[i] | (b[i + 1] << 8));
    for (var k = 1; k + 1 < b.length; k += 2) odd += String.fromCharCode(b[k] | (b[k + 1] << 8));
    for (var j = 0; j < b.length; j++) narrow += String.fromCharCode(b[j]);
    [even, odd, narrow].forEach(function (str) {
      var re = /(?:[\x20-\x7e\u00a0-\u024f\t\x07\x0b]*\r){3,}[\x20-\x7e\u00a0-\u024f\t]*/g, m;
      while ((m = re.exec(str))) if (m[0].replace(/\s/g, "").length > best.replace(/\s/g, "").length) best = m[0];
    });
    return best.replace(/[\x07\x0b]/g, " ").split("\r").map(function (l) { return l.trim(); }).filter(Boolean).join("\n");
  }
  function read(file) {
    var ext = (/\.([a-z0-9]+)$/i.exec(file && file.name || "") || [])[1];
    ext = ext ? ext.toLowerCase() : "";
    return file.arrayBuffer().then(function (buf) {
      if (ext === "pdf") return pdfText(buf);
      if (ext === "docx") return mammoth().then(function (m) { return m.extractRawText({ arrayBuffer: buf }); }).then(function (r) { return r.value; });
      if (ext === "doc") return docText(buf);
      throw new Error("type");
    });
  }

  root.WINScrub = { read: read, parse: parse, _docText: docText };
})(typeof window !== "undefined" ? window : globalThis);
