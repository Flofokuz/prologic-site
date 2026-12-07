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
