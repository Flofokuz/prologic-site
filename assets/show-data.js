/* =====================================================================
   SHOW DATA: the one place the Xtra Hype Connection schedule and episodes live.
   ---------------------------------------------------------------------
   Every page that mentions the show reads from here:
     /home/      "Next up" and "Last show"
     /network/xtra-hype/  "Next show" (featured episode) and "Last show"
     /gameplan/quest-board/    The Bellman's Post
   To add an episode: copy one block in EPISODES, change the date and words, save.
   It shows as the featured "Next show" until midnight Eastern on its date,
   then becomes the "Last show" everywhere once that night's show is over.
   Fields: date (YYYY-MM-DD, Eastern), show ("Cooler Talk" or "Bite-Sized"), title, blurb,
   optional: points [[bold, rest],...], img, alt, notes (show notes link), replay (video link),
             after (what runs after the show), time (if not 6:00 to 7:30 PM),
             guest ({ name, handle, url }: a special guest, linked on the show page).
   ===================================================================== */
(function () {
  "use strict";
  if (window.ShowData) return;
  var TZ = "America/New_York";

  var SHOW = {
    phone: "(520) 525-8633",
    seat: "https://cal.com/flo-fokuz-yriw4c/xtra-hype-live",
    replays: "https://www.youtube.com/@FloFokuz/streams",
    startMin: 18 * 60,       /* live at 6:00 PM Eastern */
    endMin: 19 * 60 + 30,    /* over by 7:30 PM Eastern */
    /* Weekday number (0 Sunday .. 6 Saturday) -> the show that night. No show on the last Monday of the month. */
    slots: {
      1: { show: "Bite-Sized", name: "Xtra Hype Connection: Bite-Sized", blurb: "The Monday show where the callers are the panel. Bring something you've got cooking and take five to ten minutes to unpack it." },
      5: { show: "Cooler Talk", name: "Xtra Hype Connection: Cooler Talk", blurb: "The Friday show. One topic, the whole room: Marcus sets it up, the line opens, and we work it through together." }
    },
    skipLastMonday: true
  };

  /* Newest at the bottom. */
  var EPISODES = [
    { date: "2026-11-13", show: "Cooler Talk",
      title: "The Pathfinders Blueprint: Speak with Purpose, Listen with Intent",
      replay: "https://www.youtube.com/watch?v=ec7iAEIRplI" },
    { date: "2026-11-27", show: "Cooler Talk",
      title: "Giving Credit Where Credit Is Due",
      blurb: "Reality-testing vs. emotional hijacking, spotlighting the “credit thieves,” and auditing the people, tools and habits that really move us forward.",
      img: "/assets/ep-giving-credit.webp",
      alt: "Episode banner for Cooler Talk: Giving Credit Where Credit Is Due, Friday, November 27, 2026." },
    { date: "2026-12-04", show: "Cooler Talk",
      title: "Creating and Working from a Foundation to Support Our Seniors",
      blurb: "Medicare Part B premiums are climbing, copays and prescriptions are piling up, and fixed benefits fall short of everyday living. Too many elders are choosing between rent, food and medicine. Marcus and FloFokuz break down the silent warning signs, why it matters to the whole community, and practical ways to build a lasting foundation of real support.",
      short: "The financial squeeze on our elders, the silent warning signs, and practical ways to build real support.",
      points: [
        ["Identifying the squeeze.", "Rising Medicare and out-of-pocket costs, and the gap between fixed checks and the real cost of living."],
        ["The silent warning signs.", "Rationed medication, skipped appointments, bare pantries, cold apartments and unopened stacks of bills."],
        ["Building real support.", "Showing up consistently, helping elders reach underused relief programs like Medicare Savings Programs, Extra Help, SNAP and LIHEAP, and starting a neighborhood check-in network."]
      ],
      img: "/assets/ep-supporting-seniors.webp",
      alt: "Episode banner. Cooler Talk on the Xtra-Hype Connection: Creating and Working from a Foundation to Support Our Seniors. Rent, food or medicine shouldn't be a choice. Friday, December 4, 2026, 6:00 to 7:30 PM EST. Hosts Marcus and FloFokuz, from the Boogie Down/Brick City Virtual Studio.",
      notes: "https://docs.google.com/document/d/1NWBmvtYwGGf79bh1yRqVYKgyYurxGe455YbBia_HRTM/edit?usp=drivesdk",
      after: "Thine Will Be Done with host Ed at 8:00 PM ET" },
    { date: "2026-12-07", show: "Bite-Sized",
      title: "Special guest William Washington",
      blurb: "Poet, activist, IG host and author.",
      guest: { name: "William Washington", handle: "@one.on.poetry", url: "https://www.instagram.com/one.on.poetry/" } },
    { date: "2026-12-11", show: "Cooler Talk",
      title: "When Tragedy Happens: Where Does the Law's Job End and the Family or Community's Job Begin?",
      blurb: "Open Mic Night. The fatal Brooklyn subway and platform attack on chef Jacky Jie Cai Liang raises hard questions about public safety, youth violence and justice. Marcus and FloFokuz open the line on where the courts' job ends and the job of home, family and community begins.",
      short: "Open Mic Night on the Brooklyn subway tragedy: where the courts' job ends and home and community take over.",
      points: [
        ["Accountability vs. responsibility.", "Where legal accountability in the courts ends, and personal, parental and moral responsibility at home begins."],
        ["Roles in the aftermath.", "What parents, law enforcement, transit officials and neighborhood leaders should each do to prevent tragedies like this."],
        ["Administering correction.", "When young people do severe harm, who is best equipped to correct it: the state, the family, or community-led interventions?"]
      ],
      img: "/assets/ep-law-and-community.webp",
      alt: "Episode banner. Xtra-Hype Connection Open Mic Night: When Tragedy Happens, where does the law's job end and the community's begin? Remembering chef Jacky Jie Cai Liang. Friday, December 11, 2026, 6:00 to 7:30 PM EST. Call in at (520) 525-8633, or text CALL ME for an automatic callback. Hosts Marcus and FloFokuz, from the Boogie Down/Brick City Virtual Studio. Stay tuned at 8:00 PM EST for Thine Will Be Done with host Ed.",
      notes: "https://docs.google.com/document/d/19v44fCgqh6At85eVt5HpDPIeOY4JEuN0lMAE0mNjgeQ/edit",
      after: "Thine Will Be Done with host Ed at 8:00 PM ET" },
    { date: "2026-12-14", show: "Bite-Sized",
      title: "Part Two: Where the Line Is Drawn",
      blurb: "Where does community responsibility end and the legal system begin, and what happens when those lines blur? After the Thanksgiving Eve subway attack that took the life of chef Jie Cai “Jacky” Liang, Marcus and FloFokuz ask the hard questions.",
      short: "Part Two on the Brooklyn subway tragedy: the first lines of education, impression and discipline, and where the courts step in.",
      points: [
        ["The first line.", "Who is the first line of education, the first line of impression and the first line of discipline before a tragedy ever happens?"],
        ["Where each system starts and stops.", "What home and community can do that no court can, and what only the courts can do."],
        ["Networks vs. hierarchy.", "How neighborhood-level guidance and top-down law intersect, and what it costs when neighborhoods step back and leave it to the courts."]
      ],
      img: "/assets/ep-where-the-line.webp",
      alt: "Episode banner. Tonight live on the Xtra Hype Connection, Bite-Sized Podcast, Part Two: Where the Line Is Drawn. Where does community responsibility end and the legal system begin? After the Thanksgiving Eve subway attack that took the life of chef Jie Cai “Jacky” Liang, we ask the hard questions. Who is the first line of education, impression and discipline, before a tragedy ever happens? When neighborhoods step back and the courts step in, what does it cost us? Monday, December 14, 6:00 to 7:30 PM ET, live from the Boogie Down/Brick City Virtual Studio. Hosts Marcus and FloFokuz, shown as cartoon characters in front of the Xtra Hype Connection sign. Call in live at 520-525-8633, or text CALL ME to the same number for a callback. Show notes at prologicstrategies.com. Live on YouTube, TikTok, Instagram, Facebook and Twitch. Grown Folk Talkin PPN.",
      notes: "https://docs.google.com/document/d/1CcAHCaobyv_p5XrFFfBwSTJhebUQ2-Rm7yCwZXV5CI0/edit?usp=sharing" },
    { date: "2026-12-18", show: "Cooler Talk",
      title: "Centralized vs. Decentralized: You Can't Have It Both Ways",
      blurb: "Centralized Autonomous Operations or Decentralized Autonomous Operations: adopt one, because you can't have it both ways. Marcus and FloFokuz open the line on four ways people put roles on each other without asking.",
      short: "Centralized or decentralized: pick one. Four ways people put roles on each other without asking.",
      points: [
        ["Unrealistic expectations.", "Expecting you to meet a standard that was never said out loud."],
        ["Unilateral entitlement.", "Deciding your role without asking, then blaming you when you don't play it."],
        ["Unchecked projections.", "Assuming you want what they want without ever asking."],
        ["Assumed intent.", "Treating a vague guess in their head as your stated motive without confirming."]
      ],
      after: "Thine Will Be Done with host Ed at 8:00 PM ET" },
    { date: "2026-12-21", show: "Bite-Sized",
      title: "A Better Quality of Life Than What You Have Now. What Does That Look Like?",
      blurb: "An open discussion, no script, just real conversation. If you could build a better quality of life than what you're living right now, what does it actually look like day to day? Bring your honest take, your survival tips, and any local resources worth sharing with the room.",
      short: "Open floor: prices, rent, food access and peace of mind. Bring your survival tips and local resources.",
      points: [
        ["Pricing & everyday costs.", "What's squeezing your wallet the most, and how you're adapting."],
        ["Rentals & housing.", "Stability, dignity, and what sustainable living looks like right now."],
        ["Food resources & access.", "Stretching your dollar without sacrificing quality and nutrition."],
        ["Community & peace of mind.", "How we support one another instead of carrying it all alone."]
      ] },
    { date: "2026-12-25", show: "Cooler Talk",
      title: "This Year in Review",
      blurb: "The Xtra Hype year in review. We shared a lot of information on this show in 2026, so tonight Marcus and FloFokuz put you in the hot seat with three real questions about what you took from it and what you're doing with it. It's Christmas night, so tap in and talk it out with us.",
      short: "The Xtra Hype year in review: what stuck with you from our show, the big decision that came with it, and the result you won't go without.",
      points: [
        ["The Takeaway.", "What lesson or information from our show actually stuck with you and changed how you move?"],
        ["The Next Move.", "What big decision came with it that you're finally ready to make?"],
        ["The Proof.", "A year from now, what concrete result do you refuse to walk away without?"]
      ] },
    { date: "2027-01-01", show: "Cooler Talk",
      title: "Be Part of the Solution",
      blurb: "We're starting the new year by leaving continuous complaints behind. Tonight Marcus and FloFokuz put you in the hot seat with three real questions about trading the venting for real action. Don't just sit on your answers, discuss it live with us.",
      short: "New year, less venting, more doing: the shift, the choice, and the first step you can take tonight.",
      points: [
        ["The Shift.", "What's one frustration you keep venting about, and what would it look like to actually do something about it?"],
        ["The Choice.", "When things go sideways, are you choosing to stay stuck in the problem, or are you stepping up as part of the solution?"],
        ["The First Step.", "What's one concrete move you can make tonight to trade complaining for real action?"]
      ],
      notes: "https://docs.google.com/document/d/19woW8MwrYfx2LcWqbozoBeasUGoLYHNFEyrvXjKGukM/edit?usp=drivesdk" }
  ];

  /* ---- clock helpers (Eastern time, daylight saving included) ---- */
  function now() {
    var o = {};
    try {
      new Intl.DateTimeFormat("en-US", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "numeric", minute: "numeric", hourCycle: "h23" })
        .formatToParts(window.__showNow || new Date()).forEach(function (p) { o[p.type] = p.value; });
    } catch (e) { return null; }
    return { ymd: o.year + "-" + o.month + "-" + o.day, y: +o.year, m: +o.month - 1, d: +o.day, mins: (+o.hour % 24) * 60 + (+o.minute) };
  }
  function ymdOf(c) { return c.toISOString().slice(0, 10); }
  function dateOf(ymd) { return new Date(Date.UTC(+ymd.slice(0, 4), +ymd.slice(5, 7) - 1, +ymd.slice(8, 10), 12)); }
  function isLastMonday(c) { return c.getUTCDay() === 1 && new Date(Date.UTC(c.getUTCFullYear(), c.getUTCMonth(), c.getUTCDate() + 7, 12)).getUTCMonth() !== c.getUTCMonth(); }
  function isShowDay(c) { var w = c.getUTCDay(); return !!SHOW.slots[w] && !(SHOW.skipLastMonday && isLastMonday(c)); }
  function episodeOn(ymd) { for (var i = 0; i < EPISODES.length; i++) if (EPISODES[i].date === ymd) return EPISODES[i]; return null; }

  /* "Friday, December 4, 2026" (long) or "Fri, Dec 4" (short) */
  function fmt(ymd, short) {
    return dateOf(ymd).toLocaleDateString("en-US", short ? { timeZone: "UTC", weekday: "short", month: "short", day: "numeric" } : { timeZone: "UTC", weekday: "long", month: "long", day: "numeric", year: "numeric" });
  }

  /* The next show night. rollAt "start": moves on at 6:00 PM; "midnight": stays on tonight until midnight. */
  function next(rollAt) {
    var t = now(); if (!t) return null;
    var cut = rollAt === "midnight" ? 24 * 60 : SHOW.startMin;
    for (var i = 0; i < 21; i++) {
      if (i === 0 && t.mins >= cut) continue;
      var c = new Date(Date.UTC(t.y, t.m, t.d + i, 12));
      if (!isShowDay(c)) continue;
      var ymd = ymdOf(c), w = c.getUTCDay();
      return { date: ymd, tonight: i === 0, slot: SHOW.slots[w], episode: episodeOn(ymd) };
    }
    return null;
  }
  /* The listed episode coming up (today counts until midnight), if one is listed. */
  function featured() {
    var t = now(); if (!t) return null;
    var best = null;
    EPISODES.forEach(function (e) { if (e.date >= t.ymd && (!best || e.date < best.date)) best = e; });
    return best;
  }
  /* The most recent listed episode whose show is over. */
  function last() {
    var t = now(); if (!t) return EPISODES[EPISODES.length - 1] || null;
    var best = null;
    EPISODES.forEach(function (e) {
      var over = e.date < t.ymd || (e.date === t.ymd && t.mins >= SHOW.endMin);
      if (over && (!best || e.date > best.date)) best = e;
    });
    return best;
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]; }); }

  SHOW.episodes = EPISODES;
  SHOW.now = now; SHOW.next = next; SHOW.featured = featured; SHOW.last = last;
  SHOW.fmt = fmt; SHOW.esc = esc; SHOW.isShowDay = isShowDay; SHOW.dateOf = dateOf;
  window.ShowData = SHOW;
})();
