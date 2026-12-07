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

## Stream card images

The offer cards live in `assets/stream-cards.js` (one list feeds the corner showcase on site pages and the `/cards/` browser-source overlay). For the Stream Kit's ad rotator, make still images from the same list:

```
pip install pillow qrcode
python3 _tools/make_stream_cards.py --out stream-kit/cards --fonts <folder with ArchivoBlack-Regular.ttf and Oswald-VF.ttf>
```

Each card that isn't `where: "site"` becomes a 1080x1350 PNG (the Stream Kit ad master size). Each one takes the colour of the page it promotes (the same bands as the overlay), and three looks take turns (plain, tinted, side bar) so neighbours never match. Text is 44px or bigger, top-right corner kept clear for the watermark, QR code to the card's link bottom-right. Both fonts are free from Google Fonts. Rerun it whenever the list changes.

## Sign-in (Google, Facebook, Discord, Twitch, X)
Sign-in runs on Supabase. It stays off, and the site says "Sign-in is coming soon", until `assets/auth-config.js` has a project URL and anon key. Nothing secret ever goes in this repo: each provider's **client secret** is pasted only into the Supabase dashboard. The anon key is public by design; row-level security keeps each player to their own row.

What syncs: the public side of the profile, consent, Town progress and StrateGems forged. The private (local) side of the profile never leaves the browser.

### 1. Supabase project (once)
1. Make a free account at supabase.com and create a project. Note its **Project URL** (`https://<ref>.supabase.co`) and **anon public key** (Project Settings > API).
2. SQL Editor > New query > paste all of `_tools/supabase-setup.sql` > Run. This makes the `players` table and its row rules.
3. Authentication > URL Configuration: **Site URL** `https://prologicstrategies.com`; **Redirect URLs** add `https://prologicstrategies.com/**`.
4. Every provider below asks for one **callback URL**: `https://<ref>.supabase.co/auth/v1/callback` (Supabase shows it on each provider's page under Authentication > Sign In / Providers).

Google, Facebook and X each ask for a privacy policy page (X also a terms page). Drafts are at `https://prologicstrategies.com/privacy/` and `https://prologicstrategies.com/terms/`. They're hidden from search and not linked from the menu until Flofokuz approves the wording; once approved, drop the yellow draft note and the `noindex` line from each, then paste those two URLs into the provider forms.

### 2. Providers (each one: make an app there, paste its ID and secret into Supabase, switch it on)
- **Google** (YouTube viewers): console.cloud.google.com > new project > Google Auth Platform: Branding (name "Prologic Strategies", logo, site, privacy page), Audience (External), Data Access (add `openid`). Clients > Create client > Web application. Authorized JavaScript origins `https://prologicstrategies.com`; Authorized redirect URIs = the callback URL. Copy Client ID and Client Secret into Supabase > Google.
- **Facebook** (Facebook and Instagram followers): developers.facebook.com > Create app > use case "Authenticate and request data from users with Facebook Login". Facebook Login > Settings > Valid OAuth Redirect URIs = the callback URL. App settings > Basic: add the privacy policy URL, copy App ID and App Secret into Supabase > Facebook. Switch the app to Live.
- **Discord**: discord.com/developers/applications > New Application > OAuth2 > Redirects: add the callback URL. Copy Client ID and (reset) Client Secret into Supabase > Discord.
- **Twitch**: dev.twitch.tv/console/apps > Register Your Application: OAuth Redirect URL = the callback URL, Category "Website Integration", Client Type "Confidential". Copy Client ID and New Secret into Supabase > Twitch.
- **X**: developer.x.com > Create Project and app > App settings > User authentication settings > Set up: turn on "Request email from users", Type of App "Web App", Callback URL = the callback URL, plus website, terms and privacy URLs. Keys and tokens: copy the OAuth 2.0 Client ID and Client Secret into Supabase > **X / Twitter (OAuth 2.0)** (not the older "Twitter").
- TikTok and Instagram have no built-in Supabase sign-in. Instagram people can use Facebook; TikTok would need a custom provider later.

### 3. Turn it on
Put the Project URL and anon key into `assets/auth-config.js` (`url`, `anonKey`). Remove from `providers` any you didn't set up. Push, then test on /profile/: each button should leave for the provider, come back signed in, and "Sync now" should save. A button that comes back with an error usually means that provider's callback URL or secret doesn't match.
