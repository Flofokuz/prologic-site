# Keeping the site in sync

Three lists drive the site. Change the list, and every page that uses it follows.

| What | Where | Used by |
|---|---|---|
| Every page on the site | `_tools/pages.json` | the site check, the sitemap |
| The top menu (grouped) | `assets/site-nav.js` | every page |
| Show schedule and episodes | `assets/show-data.js` | home "Next up" and "Last show", the show page, the Quest Board's Bellman's Post |

The open-quest count on the home page counts the cards on the Quest Board by itself.

**Adding a page:** add it to `_tools/pages.json` (and to `sitemap.xml` if it's public), then link it from the menu or a hub page.
**Adding an episode:** copy a block in `assets/show-data.js`, change the date and words.
**A one-time event that changes by itself:** put `data-until` and `data-from` (UTC times) on the before and after versions and load `assets/timed.js`. The Dec 23 premiere box on the home page is the example to copy.

**Short addresses:** `_tools/short-links.json` is the list (`cinema` sends prologicstrategies.com/cinema to the full page). Add a line, run `python3 _tools/make_short_links.py`, and commit what it makes. Capitals and dashes don't matter; `404.html` tidies those. Typos and other names (/cinmea, /movies, /flowfocus, /frontdoor) are caught in `404.html` too: add words to its ALSO, CLOSE or KEEP lists and run `node _tools/test_404.js`.

**Prologic Cinema art:** the logo is `assets/cinema-mark.svg` (150px and up) and `cinema-mark-small.svg` (smaller). On a Cinema reel card, `data-art` puts a picture on the screen and `one-sheet` holds the poster. `cinema-share.jpg` is the picture people see when the page is shared; swap it for each new feature.

**Shared pieces and the must-keep list:** the Offers corner and Back to top load from `assets/site-nav.js`, so every page with the menu gets them. A page that leaves one out on purpose says why in `_tools/pages.json` (`"without": {"offers": "why"}`). `_tools/keep.json` lists things the site must not lose; if a change drops one, the site check fails and names it. Built something you'd miss? Add a line there.
**The guided campus tour:** the `campus` line in `assets/path-lines.js`, started from the Town Map. Nine stops, Wanderer to Party Leader; the visitor's place is held on their device for a week. Its rungs match `RUNGS` in `assets/town.js`.

Run `python3 _tools/check_site.py` before pushing. GitHub runs it on every push too (Actions tab, "Site check").
Folders that start with `_` are not published, so this folder stays private to the repo.

## The ladder and the Town Map
`assets/town.js` holds the eight rungs, their gates, what each rung opens (the fog map) and the four front doors of the tour. The Town Map (`/gameplan/ground-level/tour/`), the tour on the home page and the rung shown on the profile page all read it. Progress is kept in the visitor's browser (`prologic.town`) until they sign in (see Sign-in below).

## The Front Desk (/gameplan/business/)
The quiet page for official business; the short address is prologicstrategies.com/business. `data-quiet` on a page's `<html>` tag keeps the welcome walk and rung notes off it. The walk also waits when someone lands on `/home/#pullup`, and the feedback card stays hidden while a form that sends to us is on screen. Add `?for=partner`, `hire`, `press`, `grant`, `artist` or `vendor` to open it with that reason picked. Commission claims from the Quest Log go here.

## Screen readers
Marcus leads Pathfinders, so the site has to work by ear and by keyboard.
`_tools/a11y_check.js` loads every page with its scripts and runs axe-core over it; GitHub runs it after the site check. To run it yourself: `npm install --no-save jsdom@24 axe-core@4 && node _tools/a11y_check.js` (or name pages: `node _tools/a11y_check.js /gameplan/ground-level/tour/ /study/hall/`).
House rules it can't fully check:
- Never say something by color alone. Write the state in words too (the Town gates say their cost; the Archive side-by-side labels each line Role or Ruse).
- Every switch says what it does and announces the side it lands on.
- Anything that changes while you read (rung changes, flips, form results) goes to a live region that is on the page from the start.
- Decorative pictures get `alt=""`; a picture that carries meaning gets words.

## Flip switches
Every switch between the Role and the Ruse plays the same heart clip (`assets/heart-flip.js`): forward going dark, reversed coming back. Office pages and the Round Table use `assets/flip.js`; the Hall of the Empty Throne and the Casebook bench call `PrologicHeartFlip.play()` directly. Each office's virtue and vice live once, in `ROLE_OFFICES` in `assets/roles.js`.

## Sound cues (accessibility option)
Short chimes for people who navigate by ear, made in the browser with no sound files (`assets/audio-cues.js`, from the Sound Cue Studio export). Off for everyone until they press **Sound cues** in the top bar; the choice is remembered on that device.
- Forward (rising): something opens or turns on, and flipping to the Role side.
- Reverse (falling): something closes or turns off, and flipping to the Ruse side.
- Click: following a link or pressing a plain button. A link that leaves the page waits 0.17 seconds so the click isn't cut off.
- Swell: the front door intro. With reduced motion turned on, it becomes the click.
A control can ask for a set cue with `data-cue="forward|reverse|bypass|intro|none"`; a switch whose "on" means the Ruse side takes `data-cue-ruse`. While cues are on, the flip's own sound steps aside so the two don't stack.
To take the feature off the site: delete the "Sound cues" lines in `assets/site-nav.js` and the `audio-cues.js` script line on the pages that load it directly (front door, 404, tools and games).

## Stream card images

The offer cards live in `assets/stream-cards.js` (one list feeds the corner showcase on site pages and the `/network/xtra-hype/cards/` browser-source overlay). For the Stream Kit's ad rotator, make still images from the same list:

```
pip install pillow qrcode
python3 _tools/make_stream_cards.py --out stream-kit/cards --fonts <folder with ArchivoBlack-Regular.ttf and Oswald-VF.ttf>
```

Each card that isn't `where: "site"` becomes a 1080x1350 PNG (the Stream Kit ad master size). Each one takes the colour of the page it promotes (the same bands as the overlay), and three looks take turns (plain, tinted, side bar) so neighbours never match. Text is 44px or bigger, top-right corner kept clear for the watermark, QR code to the card's link bottom-right. Goal cards (Road to 500) get their numbers filled in from `count` and `goal`, so rerun it after you change the count. Both fonts are free from Google Fonts. Rerun it whenever the list changes.

## Sign-in (Google, Discord, an email link; Facebook and Twitch coming soon)
Sign-in runs on Supabase. It stays off, and the site says "Sign-in is coming soon", until `assets/auth-config.js` has a project URL and anon key. Nothing secret ever goes in this repo: each provider's **client secret** is pasted only into the Supabase dashboard. The anon key is public by design; row-level security keeps each player to their own row.

What syncs: the public side of the profile, consent, Town progress and StrateGems forged. The private (local) side of the profile never leaves the browser.

Shared computers: `prologic.acct` remembers which account the browser's copy belongs to. Progress made before signing in is never added to an account until the person answers "Is the progress on this browser yours?". Signing out saves, then clears that copy from the browser; anything that couldn't be saved waits in `prologic.aside` for the same account.

### 1. Supabase project (once)
1. The site uses one Supabase project, **W.I.N. Database** (`https://bddktxzyrwjuvdpipktn.supabase.co`), for sign-in and for the W.I.N. Workforce Board. Its URL and **publishable key** are already in `assets/auth-config.js` (the publishable key goes in `anonKey`).
2. SQL Editor > New query > paste all of `_tools/supabase-setup.sql` > Run. This makes the `players` table and its row rules.
3. Authentication > URL Configuration: **Site URL** `https://prologicstrategies.com`; **Redirect URLs** add `https://prologicstrategies.com/**`.
4. Every provider below asks for one **callback URL**: `https://<ref>.supabase.co/auth/v1/callback` (Supabase shows it on each provider's page under Authentication > Sign In / Providers).

**Coming soon / going live:** `assets/auth-config.js` lists every button in `providers`, but only the ones in `ready` can be pressed; the rest show "(coming soon)" and people use the **Email me a link** box instead (`email: true`). To make a button live, switch it on in Supabase, then add its name to `ready`. Email links reach the public only after custom SMTP (Resend) is set up in Supabase.

Google and Facebook each ask for a privacy policy page.

### 2. Providers (each one: make an app there, paste its ID and secret into Supabase, switch it on)
- **Google** (YouTube viewers): console.cloud.google.com > new project > Google Auth Platform: Branding (name "Prologic Strategies", logo, site, privacy page), Audience (External), Data Access (add `openid`). Clients > Create client > Web application. Authorized JavaScript origins `https://prologicstrategies.com`; Authorized redirect URIs = the callback URL. Copy Client ID and Client Secret into Supabase > Google.
- **Facebook** (Facebook and Instagram followers): developers.facebook.com > Create app > use case "Authenticate and request data from users with Facebook Login". Facebook Login > Settings > Valid OAuth Redirect URIs = the callback URL. App settings > Basic: add the privacy policy URL, copy App ID and App Secret into Supabase > Facebook. Switch the app to Live.
- **Discord**: discord.com/developers/applications > New Application > OAuth2 > Redirects: add the callback URL. Copy Client ID and (reset) Client Secret into Supabase > Discord.
- **Twitch**: dev.twitch.tv/console/apps > Register Your Application: OAuth Redirect URL = the callback URL, Category "Website Integration", Client Type "Confidential". Copy Client ID and New Secret into Supabase > Twitch.
- X sign-in was taken off on purpose (Dec 9, 2026).
- TikTok and Instagram have no built-in Supabase sign-in. Instagram people can use Facebook; TikTok would need a custom provider later.

### 3. Turn it on
The Project URL and publishable key are already in `assets/auth-config.js` (`url`, `anonKey`), so the sign-in buttons show on /gameplan/ground-level/pocket/ and /gameplan/ground-level/tour/ as soon as this is live. Remove from `providers` any you didn't set up, because a button for a provider that isn't switched on comes back with an error. Push, then test on /gameplan/ground-level/pocket/: each button should leave for the provider, come back signed in, and "Sync now" should save. A button that comes back with an error usually means that provider's callback URL or secret doesn't match.

## W.I.N. Workforce Board (/gameplan/win/ and /gameplan/win/desk/)
The board lives in the same **W.I.N. Database** Supabase project as sign-in. Visitors can only add sign-ups and orders, and upload a resume into a private bucket; they can read only cards that have been approved. Only accounts on the `win_admins` list can read everything, approve, edit or take down cards, and work orders. The rules are in `_tools/win-setup.sql`.

What's public: a card shows its code (like W-CARE-001), kind of work, headline, skills, past jobs, level and when the person can work. Never a name, phone, email, address or resume. Those stay in `win_intake` and the `win-resumes` bucket, which only admins can read.

Kinds of work: 20, set in `CATS` in `assets/win-core.js`, covering all 23 SOC major groups. Both "Kind of work" menus, the cubby wall and the desk read that list. An id is 3 to 6 capital letters because it goes into the card code (W-SAFETY-001). The tables take any id that fits, so adding a kind needs no SQL. The resume reader's guesses are in `JOBS` and `TERMS` in `assets/win-scrub.js`.

### 1. Tables (once)
1. In the W.I.N. Database project: SQL Editor > New query > paste all of `_tools/supabase-setup.sql` > Run (sign-in's `players` table, if you haven't already).
2. New query > paste all of `_tools/win-setup.sql` > Run. This makes `win_admins`, `win_intake`, `win_listings`, `win_orders`, the `win_is_admin()` check, the private `win-resumes` bucket (5 MB, PDF and Word only) and all their row rules. Running it again is safe.
3. Authentication > URL Configuration: make sure **Redirect URLs** has `https://prologicstrategies.com/**` (it covers /gameplan/win/desk/).
4. New query > paste all of `_tools/junk-limits.sql` > Run. Caps how many sign-ups, orders, feedback entries and resumes come in per day, in total and per internet connection, far above a busy day. The desk shows a warning when a day is unusually busy. To change a number, edit the row in `guard.limits`; to undo it all, run the block at the bottom of the file.
5. Sign-in for the desk: switch on at least one provider from the Sign-in section above, or Authentication > Sign In / Providers > **Email** (the desk has an "Email me a link" box that uses it).

### 2. Put yourself on the admin list (once)
1. Open https://prologicstrategies.com/gameplan/win/desk/ and sign in.
2. The desk says the account isn't on the admin list yet and shows the exact line to run, with your account ID filled in. It looks like:
   `insert into public.win_admins (user_id, note) values ('<your account ID>', 'Flofokuz');`
3. Run that line in the SQL Editor, then press **Refresh the desk**.
To remove an admin: `delete from public.win_admins where user_id = '<account ID>';`

### 3. Day to day
- **Review:** each sign-up shows the private details in a red box labeled "Only Flofokuz sees this", the resume (a link that works for an hour), and the public card to edit. **Approve and post** puts the card on the board; **Hold** and **Not now** keep it off.
- **Orders:** set the status (New, Matching, Meet set, Filled, Closed), note which cards you matched, add private notes. Clients never get anyone's contact details from the board; W.I.N. sets up the meet.
- **On the board:** edit a card, or **Take down** / **Put back up**.
- **Who's sending people:** counts the "Who sent you?" answers. A link like `https://prologicstrategies.com/gameplan/win/?ref=CODE` (or `/gameplan/ground-level/join-the-team/?ref=CODE`) fills that box in for the visitor, so a FloUp referral code can ride along.
- Ground Level applicants who tick "Also list me on the W.I.N. board" show up in Review marked "From Ground Level", with their About me and resume. Their application still emails through FormSubmit as before.

### Resume reading
The resume is read in the visitor's browser (pdf.js for PDF, mammoth for .docx, a plain text pass for old .doc), and the boxes are filled in for them to check. Nothing is read on a server. Scanned or photo resumes have no text to read, so those people fill in the boxes themselves; the file still goes with the form.


## Members-only downloads
Members (anyone signed in) can download the tools and games from the Workshop page (`/workshop/#downloads`). The ReadMe for members is the page `/workshop/take-home/`; a copy of it goes in every download.
- **Build:** after changing a tool or the ReadMe page, run `python3 _tools/build_downloads.py`. It writes `_downloads/` (not published on the site): one file per tool and game, `README.html`, and `prologic-toolkit.zip` (everything plus Prologic OS, with the tools linking to each other). GitHub runs it with `--check` and fails if `_downloads/` is out of date.
- **Where the files live:** the private Supabase bucket `member-downloads`. Only signed-in members can download from it, through a link that lasts two minutes (`assets/member-downloads.js`).
- **One-time setup:**
  1. Supabase (W.I.N. Database) > SQL Editor > New query > paste all of `_tools/member-downloads.sql` > Run.
  2. Supabase > Project Settings > API Keys > copy a **secret** key (or the legacy service_role key).
  3. GitHub > the repo > Settings > Secrets and variables > Actions > New repository secret: name `SUPABASE_SECRET_KEY`, value the key. Never put this key in any file.
  4. GitHub > Actions > "Member downloads" > Run workflow. After that it runs by itself whenever `_downloads/` changes on main.
  5. Turn it on: in `assets/downloads-status.js` change `false` to `true`, and push. Until then the Workshop, the ReadMe page and every tool's Download button say "Coming soon" and the buttons stay off.
- T.R.E.E.'s chart and Driftown's look still need the internet; everything else works offline. A copy keeps its own saves on the device it's opened on.

## Tools and games frame
`assets/app-brand.css` gives every tool and game the same Prologic header (falcon, wordmark, Workshop tag, Download, back link) and footer, and re-skins each app's own colors onto the master look. `assets/new-tab.js` opens tools, games and other websites in a new tab (and says so to screen readers); moving around the site stays in the same tab. site-nav.js loads it on every page.

## Visit counts and what people press (GoatCounter)
Dashboard: https://flofokuz.goatcounter.com. Every page loads `assets/stats.js`, except the redirect stubs (old addresses), the W.I.N. desk and the offline copies in `_downloads/`. It loads GoatCounter's counter and sends:
- **Visits:** each page opened, where the visitor came from, browser, screen size and country. Share links with `?utm_source=instagram` (or the W.I.N. `?ref=CODE` links) show up as the source.
- **Events:** forms sent and forms the browser stopped (the box's name only), sign-in started, signed in and errors, the feedback card and panel, offer card presses, cal.com bookings, Square payment links, socials, other sites, email and phone links, downloads, audio and video plays, the sound cues switch, reading to the end of a page, the 404 page, and our own scripts or files breaking. The full list of names is at the top of `assets/stats.js`.
- To name a new button's or form's event yourself: `<button data-stat="Watch the trailer">`. (Not `data-count`: the heart canvases already use that for their frame count.)
- No cookies, nothing typed into a form, no names or emails. A page whose address still holds a sign-in code waits until the code is gone.
- To stop counting your own visits, open `https://prologicstrategies.com/#toggle-goatcounter` once on each device and browser.
- A new page needs the `stats.js` line in its `<head>` (copy it from any page). The plain words about this are on the About page (`/network/team/flofokuz/#privacy`) and the privacy page.

## Music and motion (/master/)
The site's music player and its short pose or move loops play only what you upload at **/master/** (the master desk). Nothing shows on the site until something is uploaded: the "Now playing" spot on the home page and the show page stays hidden until then. Code: `assets/media.js` (the player and the loop spots), `assets/media-desk.js` (the desk). Rules: `_tools/media-setup.sql`.

### 1. Setup (once)
1. In the **W.I.N. Database** Supabase project: SQL Editor > New query > paste all of `_tools/media-setup.sql` > Run. It makes the `site_tracks` and `site_loops` tables, the public `site-media` bucket (25 MB per file; audio, short video, GIF and pictures only) and the rules: anyone can play what's marked as on the site, and only accounts on `win_admins` can upload, change or delete. Running it again is safe.
2. Admins are the same list as the W.I.N. desk. If you're already on it, you're done. If not, open https://prologicstrategies.com/master/, sign in, and run the one line the desk shows.

### 2. Day to day
- **Music:** pick a song file (MP3 is best, up to 20 MB), check the title and artist, press **Upload the song**. New songs go to the top. **Move up** / **Move down** set the play order, **Hide from the site** takes a song off without deleting it, **Delete** (pressed twice) removes it for good.
- **Make a loop:** pick any clip, even a full export from Resolve or a phone video. Slide **Start at** (or pause the clip and press **Start from the frame on screen**), choose 3, 5, 8 or 10 seconds, a shape (as shot, square, or tall 9:16) and a size, then **Make the loop**. The desk plays that stretch once and records a small silent loop plus a still picture, right in the browser. Keep the tab in front while it records. Name the move, pick where it plays, press **Put it on the site**. A clip that's already small (6 MB or less, 15 seconds or less) can go up as it is, and so can a GIF (GIFs are much heavier than MP4).
- Chrome, Opera and Edge make MP4 loops, which play everywhere. A browser that can only make WebM gets a warning: older iPhones show the still picture instead.

### 3. How the site plays them
- **Player:** waits for a press of Play (browsers block sound until then). It plays the songs in order, shows on the phone's lock screen, and when a visitor moves to another page with a player it picks the song up where it was.
- **Loops:** silent, start on their own when they scroll into view and pause when they leave it. Visitors who asked their device for less motion, or to save data, see the still picture and a **Play the move** button. Every loop has a **Pause the move** button and its name written under it. A spot with several loops plays each one three times, then the next.
- **Adding a spot:** add a line to `SPOTS` at the top of `assets/media.js`, then put `<figure data-loop="name" hidden></figure>` on the page (inside a `<section data-media-section data-nav="off" hidden>` if the whole section should wait for uploads) and load `/assets/media.js`.
