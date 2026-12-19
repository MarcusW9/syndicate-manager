# Start day and the day hub (2026-12-19)

A mockup of option G in `drafts/OPTIONS-core-loop.md`: the owner's "you click start day (like start match)", "it takes you to a hub and then you see all the missions playing out for the day ... then call ins coming, and decisions you make ... sometimes your guys are pinned down or in trouble and you gotta move people over. The raid is also starting, let's see that". Shaped by the lessons in `docs/research/dispatch-games.md`. Nothing is decided or built; nothing in `src/` changed.

`hub.html` is the source (open it from the repository, so the bundled Rajdhani font loads from `node_modules`); the PNGs are captures at 2x. The look is Today's dispatcher (`docs/UI-SKIN.md`: the matte charcoal panels, the instrument headers, the red dock button, City's map). One day is followed through: Tuesday of week 9, five runners, the Apex Tower job at stage 2 of 4, and a Red Lantern raid on the Stove Pier at 19:00.

| File | Screen | What it shows |
| --- | --- | --- |
| `01-morning.png` | Morning | Today's plan: Joss's line, then one row per runner with what they do today (Job, Backup, Hold, Train, Post, Rest), where and when. Joss fills it in; tap a row to change it. "Likely today: 2 to 3 calls · a raid at 19:00". The dock's button is **Start day**. |
| `02-hub-a.png` | The hub, map first | The clock (14:20) with pause, 1×, 3× and Next. City's map with the crews where they are, Mei and Kit's route, the raid ringed at the Docks. Under it one lane per piece of work on a track from 08:00 to 24:00 (striped travel, solid work, a white line for now), then the feed. The dock skips to the next call. |
| `03-call.png` | A call | The clock stops (amber, Paused). The map dims and draws what the choices mean (Ox's route, 35 minutes). Mei's pinned down: four ways out, each led by its kind (Tech, Stealth, Force, Walk out), who does it with their stat, the odds as a word, travel time, and what it costs elsewhere ("the Pier has Puddle alone if Ox isn't back by 19:00"). Option A's crew-based ways through a crisis, inside the hub. |
| `04-raid.png` | The raid, live | 18:52, paused: the raid on the same map, Kit racing back (6 minutes, arrives wave 1), Mei done. Who's home and who's coming, then Watch, Let them, or Settle. |
| `05-night.png` | Night | How the day went: a rating per runner with one line on what they did, best of the day, who grew (Stealth 11 → 12), who's close, who's hurt; the big job's next stage (found, not planned: "the vault's on its own network, so a hacker goes in"); money; the word on the street. The dock goes back to Advance to Wed. This screen scrolls on a phone (captured at full length). |
| `06-hub-b.png` | The hub, timeline first | The same moment with a small map and taller lanes, each with its own latest line instead of one feed. |
| `07-landscape.png` | Landscape, 844×390 | Hub A side by side: the map on the left, the lanes on the right, the rail of tabs as the game draws it on a phone on its side. |

## Things to compare

- **A (map first) or B (timeline first).** A shows where everyone is and makes "move someone over" readable; B shows what everyone is doing and fits more crews. The landscape view gets both.
- **The lanes' track.** A whole day 08:00 to 24:00 in one bar shows who's free when (Ox's raid at 19:00, Lin from 18:00), but it is small at 390px.
- **How much the call says.** Screen 3 puts the stat, odds, travel and the cost elsewhere on every choice. It is the most text on any screen; the research says hiding it is worse.

## Not settled by the mockup

- The speed buttons are 30px tall here; the build needs 44px.
- What a quiet day looks like (a couple of seconds and straight to night, per the options file).
- More than five runners: the lanes need a cap or grouping by job.
- How often the hub runs at all, against the research's main warning (repetition).
