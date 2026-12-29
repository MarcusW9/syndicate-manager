# Ranks by ability, a level, and combat power for S-ranks (2026-12-29)

Mockup only, nothing built. Drawn on the real game's pages and its rooftop fight: `node docs/mockups/2026-12-29-s-rank/build.mjs --film`.
Levels, combat powers and the odds are samples. Follows `docs/mockups/2026-12-27-runner-power/` and replaces its recommendation (C).

- **`sheet.png`**: 1, a B-rank runner (and the sheet behind a tap on the rank); 2, the moment they reach S (and their page after); 3, two S-ranks
  face off before a rooftop fight. Each on its own in `shots/`, with the moment, the page and the face-off at 844x390 too.
- **`moment.mp4`**: the moment as it would play, 5 seconds (the first version, with the portrait).
- **`sheet-full-body.png`, `moment-full-body.mp4`** (owner: "Can I see mockup of full body"): the same moment with a whole body. A, a front-facing body
  drawn for it under the game's own portrait head (`hero.js`; face, city light and jacket colour are the runner's, the rest is drawn once, for a combat
  hacker); B, the side-on body the fights use, enlarged. Recommended: A. It needs a drawn body per kind of runner.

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
