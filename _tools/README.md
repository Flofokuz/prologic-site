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
`assets/town.js` holds the eight rungs, their gates, what each rung opens (the fog map) and the four front doors of the tour. The Town Map (`/town/`), the tour on the home page and the rung shown on the profile page all read it. Progress is kept in the visitor's browser (`prologic.town`) until real sign-in exists.
