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

Run `python3 _tools/check_site.py` before pushing. GitHub runs it on every push too (Actions tab, "Site check").
Folders that start with `_` are not published, so this folder stays private to the repo.

## The ladder and the Town Map
`assets/town.js` holds the eight rungs, their gates, what each rung opens (the fog map) and the four front doors of the tour. The Town Map (`/town/`), the tour on the home page and the rung shown on the profile page all read it. Progress is kept in the visitor's browser (`prologic.town`) until they sign in (see Sign-in below).

## Screen readers
Marcus leads Pathfinders, so the site has to work by ear and by keyboard.
`_tools/a11y_check.js` loads every page with its scripts and runs axe-core over it; GitHub runs it after the site check. To run it yourself: `npm install --no-save jsdom@24 axe-core@4 && node _tools/a11y_check.js` (or name pages: `node _tools/a11y_check.js /town/ /archive/`).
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

## Sign-in (Google, Facebook, Discord, Twitch, X)
Sign-in runs on Supabase. It stays off, and the site says "Sign-in is coming soon", until `assets/auth-config.js` has a project URL and anon key. Nothing secret ever goes in this repo: each provider's **client secret** is pasted only into the Supabase dashboard. The anon key is public by design; row-level security keeps each player to their own row.

What syncs: the public side of the profile, consent, Town progress and StrateGems forged. The private (local) side of the profile never leaves the browser.

### 1. Supabase project (once)
1. The site uses one Supabase project, **W.I.N. Database** (`https://bddktxzyrwjuvdpipktn.supabase.co`), for sign-in and for the W.I.N. Workforce Board. Its URL and **publishable key** are already in `assets/auth-config.js` (the publishable key goes in `anonKey`).
2. SQL Editor > New query > paste all of `_tools/supabase-setup.sql` > Run. This makes the `players` table and its row rules.
3. Authentication > URL Configuration: **Site URL** `https://prologicstrategies.com`; **Redirect URLs** add `https://prologicstrategies.com/**`.
4. Every provider below asks for one **callback URL**: `https://<ref>.supabase.co/auth/v1/callback` (Supabase shows it on each provider's page under Authentication > Sign In / Providers).

Google, Facebook and X each ask for a privacy policy page (X also a terms page). The site doesn't have one yet; it needs to exist before those three can go live.

### 2. Providers (each one: make an app there, paste its ID and secret into Supabase, switch it on)
- **Google** (YouTube viewers): console.cloud.google.com > new project > Google Auth Platform: Branding (name "Prologic Strategies", logo, site, privacy page), Audience (External), Data Access (add `openid`). Clients > Create client > Web application. Authorized JavaScript origins `https://prologicstrategies.com`; Authorized redirect URIs = the callback URL. Copy Client ID and Client Secret into Supabase > Google.
- **Facebook** (Facebook and Instagram followers): developers.facebook.com > Create app > use case "Authenticate and request data from users with Facebook Login". Facebook Login > Settings > Valid OAuth Redirect URIs = the callback URL. App settings > Basic: add the privacy policy URL, copy App ID and App Secret into Supabase > Facebook. Switch the app to Live.
- **Discord**: discord.com/developers/applications > New Application > OAuth2 > Redirects: add the callback URL. Copy Client ID and (reset) Client Secret into Supabase > Discord.
- **Twitch**: dev.twitch.tv/console/apps > Register Your Application: OAuth Redirect URL = the callback URL, Category "Website Integration", Client Type "Confidential". Copy Client ID and New Secret into Supabase > Twitch.
- **X**: developer.x.com > Create Project and app > App settings > User authentication settings > Set up: turn on "Request email from users", Type of App "Web App", Callback URL = the callback URL, plus website, terms and privacy URLs. Keys and tokens: copy the OAuth 2.0 Client ID and Client Secret into Supabase > **X / Twitter (OAuth 2.0)** (not the older "Twitter").
- TikTok and Instagram have no built-in Supabase sign-in. Instagram people can use Facebook; TikTok would need a custom provider later.

### 3. Turn it on
The Project URL and publishable key are already in `assets/auth-config.js` (`url`, `anonKey`), so the sign-in buttons show on /profile/ and /town/ as soon as this is live. Remove from `providers` any you didn't set up, because a button for a provider that isn't switched on comes back with an error. Push, then test on /profile/: each button should leave for the provider, come back signed in, and "Sync now" should save. A button that comes back with an error usually means that provider's callback URL or secret doesn't match.

## W.I.N. Workforce Board (/win/ and /win/desk/)
The board lives in the same **W.I.N. Database** Supabase project as sign-in. Visitors can only add sign-ups and orders, and upload a resume into a private bucket; they can read only cards that have been approved. Only accounts on the `win_admins` list can read everything, approve, edit or take down cards, and work orders. The rules are in `_tools/win-setup.sql`.

What's public: a card shows its code (like W-CARE-001), kind of work, headline, skills, past jobs, level and when the person can work. Never a name, phone, email, address or resume. Those stay in `win_intake` and the `win-resumes` bucket, which only admins can read.

### 1. Tables (once)
1. In the W.I.N. Database project: SQL Editor > New query > paste all of `_tools/supabase-setup.sql` > Run (sign-in's `players` table, if you haven't already).
2. New query > paste all of `_tools/win-setup.sql` > Run. This makes `win_admins`, `win_intake`, `win_listings`, `win_orders`, the `win_is_admin()` check, the private `win-resumes` bucket (5 MB, PDF and Word only) and all their row rules. Running it again is safe.
3. Authentication > URL Configuration: make sure **Redirect URLs** has `https://prologicstrategies.com/**` (it covers /win/desk/).
4. Sign-in for the desk: switch on at least one provider from the Sign-in section above, or Authentication > Sign In / Providers > **Email** (the desk has an "Email me a link" box that uses it).

### 2. Put yourself on the admin list (once)
1. Open https://prologicstrategies.com/win/desk/ and sign in.
2. The desk says the account isn't on the admin list yet and shows the exact line to run, with your account ID filled in. It looks like:
   `insert into public.win_admins (user_id, note) values ('<your account ID>', 'Flofokuz');`
3. Run that line in the SQL Editor, then press **Refresh the desk**.
To remove an admin: `delete from public.win_admins where user_id = '<account ID>';`

### 3. Day to day
- **Review:** each sign-up shows the private details in a red box labeled "Only Flofokuz sees this", the resume (a link that works for an hour), and the public card to edit. **Approve and post** puts the card on the board; **Hold** and **Not now** keep it off.
- **Orders:** set the status (New, Matching, Meet set, Filled, Closed), note which cards you matched, add private notes. Clients never get anyone's contact details from the board; W.I.N. sets up the meet.
- **On the board:** edit a card, or **Take down** / **Put back up**.
- **Who's sending people:** counts the "Who sent you?" answers. A link like `https://prologicstrategies.com/win/?ref=CODE` (or `/GroundLevel/?ref=CODE`) fills that box in for the visitor, so a FloUp referral code can ride along.
- Ground Level applicants who tick "Also list me on the W.I.N. board" show up in Review marked "From Ground Level", with their About me and resume. Their application still emails through FormSubmit as before.

### Resume reading
The resume is read in the visitor's browser (pdf.js for PDF, mammoth for .docx, a plain text pass for old .doc), and the boxes are filled in for them to check. Nothing is read on a server. Scanned or photo resumes have no text to read, so those people fill in the boxes themselves; the file still goes with the form.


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
