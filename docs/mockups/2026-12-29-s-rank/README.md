# Ranks by ability, a level, and combat power for S-ranks (2026-12-29)

Mockup only, nothing built. Drawn on the real game's pages and its rooftop fight: `node docs/mockups/2026-12-29-s-rank/build.mjs --film`.
Levels, combat powers and the odds are samples. Follows `docs/mockups/2026-12-27-runner-power/` and replaces its recommendation (C).

- **`sheet.png`**: 1, a B-rank runner (and the sheet behind a tap on the rank); 2, the moment they reach S (and their page after); 3, two S-ranks
  face off before a rooftop fight. Each on its own in `shots/`, with the moment, the page and the face-off at 844x390 too.
- **`sheet-pick.png`** (2026-12-31; owner: "mock that up again with the change u suggest"; `build.mjs --pick`): **the pick, as whole screens.** The original poster page and the
  original card grid, with each runner's role beside their level (a star shows level and combat power). Upright and at 844x390, where the grid goes six across and the
  poster gets shorter. The longest role (infiltrator) is checked to fit. Not built yet; levels and combat power are samples.
- **`sheet-heads.png`** and **`sheet-grids.png`** (2026-12-30; owner: likes the original poster, before the wanted posters, and thinks the card grid looks cool too; wants more
  variations; `build.mjs --variants`, `variants.mjs`): six headers (1 the original, 2 rank behind, 3 own colour, 4 slash, 5 city behind, 6 close up) and six roster grids of 12
  runners (A the original, B with roles, C full picture, D stars on top, E two across, F rank colours). Phone upright only. **Picked: the originals, header 1 and grid A**
  (owner: "Probably let's go with original"). Check both at 844x390 when building.
- **`sheet-cards.png`** (2026-12-30; owner, of the posters: cool, but they meant the face being on a card like that, less explicitly a wanted poster; `build.mjs --cards`,
  `cards.mjs`): the same idea with no words. 1 taped photo, 2 old playing card, 3 street print, 4 hologram, 5 glass ID, 6 foil card, each for a star and a B-rank. Waiting for a pick.
- **`sheet-posters.png`** (2026-12-30; owner: layout F's left side is right, the face could be on a wanted poster, some traditional and some digital; `build.mjs --posters`,
  `posters.mjs`): 1 police flyer, 2 old bounty, 3 street print, 4 hologram, 5 police scan, 6 glitch billboard, each for a star and a B-rank. Drawn in CSS over the game's own
  portrait, so any runner works. The posters come from the Harbour Police, 4th Precinct (`WORLD.md`). Check the Chinese (通緝 wanted, 懸賞 reward) before any of it ships. Waiting for a pick.
- **`sheet-options-2.png`** (2026-12-30; owner: does status or morale need to be on the first view, use a visual hierarchy; then "more alternatives with that in mind";
  `build.mjs --options2`, `options2.mjs`): four more, on one rule. Who, how good, what they do and how experienced; a warning only when something is wrong, and it opens the
  full bars; age small, wage and hall further down. E, big letter; F, poster, with a card grid for the roster; G, rank first; H, centred card, with the roster split into
  can't go and ready. Each as a star, an ordinary runner, one in trouble, and a roster of 12. Phone upright only. Waiting for the owner's pick.
- **`sheet-options.png`** (2026-12-30; owner: "create alternatives for me to choose from, simplified too"; `build.mjs --options`): four layouts of the runner's page and the
  roster. A, star card (rank on the portrait, gold card for an S); B, tiles; C, one line (two gauges, no stats on the roster); D, barest (no gauges, no combat power, no
  status on the roster). Phone upright only; the chosen one still needs checking at 844x390. Waiting for the owner's pick.
- **`sheet-tidy.png`** and **`sheet-tidy-compare.png`** (2026-12-30; owner asked whether there are too many systems on the page): the tidied version. What a runner does is
  said once, in the bar at the top ("combat hacker" once earned, in place of "muscle"); rank and level share a line; rookie, pro and veteran are gone; Career opens with one
  reputation block, "Known in the city as: Respected enforcer", with one bar. Not agreed to build. The Career shot uses a fighter's record, so the reputation matches.
- **`sheet-runners.png`** (owner: "How does that look on the runners then"): the roster with a rank and a level on each row, and combat power on an S-rank
  fighter's; a runner's page; an S-rank's page; Career, where fame and rookie, pro or veteran go. The roster at 844x390 in `shots/`. To settle when building:
  the roster shows a stat with its trait bonus (Trigger's Shooting 18 reads 20), while the rank reads it without; the mockup shows 18.
- **`moment.mp4`**: the moment as it would play, 5 seconds (the first version, with the portrait).
- **`sheet-full-body.png`, `moment-full-body.mp4`** (owner: "Can I see mockup of full body"): the same moment with a whole body. A, a front-facing body
  drawn for it under the game's own portrait head (`hero.js`; face, city light and jacket colour are the runner's, the rest is drawn once, for a combat
  hacker); B, the side-on body the fights use, enlarged. The owner likes A, but the portrait is good enough for the moment, so A is kept for
  reference (below).

**The idea (owner's).** Two tiers: every runner has a rank and a level; only an S-rank has a combat power, as in Solo Leveling. The rank is ability,
not a place among the city's runners, and being good at several related things counts ("18 tech and combat is quite good").

**The rule drawn (Claude's proposal).** The best stat, plus 1 for each of up to two related areas within 1 point of it. An area is one of the five stat
groups, counted once by its best stat. Related: weapons with tech, physical or mental; tech with physical; mental with support. D under 12, C 12-14,
B 15-16, A 17-18, S 19 and up. Fame leaves the header (to Career), and so do rookie, pro and veteran.

**Found while drawing: too many rivals would be S.** 30 new games; the city has about 280 rival runners.

| S from | Rival S-ranks in the city | Recruits whose ceiling reaches it |
| --- | --- | --- |
| 19 | 36 (13%) | 6.7% |
| 20 | 18 (7%) | 2.0% |
| 21 | under 1 | 0% |

Recommended: keep 19, so that 18 and 18 is an S as the owner described, and bring the rivals' stats down until about ten are S. Not agreed.

**Do S-ranks run out or pile up?** (owner: "does it still count as lots of s if they retire and or have deaths etc"). Three cities run for six years with
today's rules, S from 19: the number stays between 32 and 42. In six years 11 to 16 of the first 33 to 38 leave and 2 to 6 slip below S; new arrivals and
risers replace them. Only people still in the city are counted.

## Kept for reference: the full body, and rigging it

Owner, 2026-12-29: "the art for the full body guy is very cool here but actually the portrait is good enough", then "Just save this as reference for
future". Nothing is planned. The drawing is `hero.js` (`hero(op, item)`); `shots/4-full-drawn.png` shows it.

**Can it be rigged? It should be; not tried.** The rooftop fighters already move flat shapes on joints from code (`src/ui/roofrig.js`). `hero.js` is
drawn as a still: its shapes would first be grouped into parts (head, upper arm, forearm, hand, legs, coat), with overlap at the elbows and shoulders.

| Movement | Effort (an estimate) |
| --- | --- |
| Breathing, shifting weight, a slight head turn, the display flickering | Easy |
| Raising the pistol, opening the display, a victory pose | Moderate |
| The coat in the wind | Moderate: it has to bend, not swing |
| Walking, running or fighting side-on | Needs a side-view drawing |

It suits standing and posing, and would not replace the small fighters. Best places, if picked up: the S-rank face-off, then an S-rank's own page. Bodies
that share the same joints can share movements; the main cost is drawing a body for each kind of runner (five or six to start). A first test would be a short
film of Trigger breathing with the coat moving, then raising the pistol and opening the display.
