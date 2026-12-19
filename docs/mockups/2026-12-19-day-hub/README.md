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

## The call, four cleaner looks (same day, later)

The owner, on screen 3: "Can we mockup clean UX visuals for this as alternatives to choose from". The same call (Mei pinned down, four ways out), drawn four ways in `callcards.html`. All keep the rule that the risk is shown where it is picked; what changes is how much shows before a tap. The game's own call-in today (`docs/screenshots/2026-12-17-tongs-head/15-crisis.png`) is cards with a sentence, a risk badge and the roll in a long line; the decision card the owner picked on 2026-12-16 (`docs/mockups/2026-12-16-option-cards/`, B) puts the red key inside the chosen row.

| File | Look | What it does |
| --- | --- | --- |
| `08-call-a-lines.png` | A · Lines | One line per choice: the kind's icon, "TECH · KIT 13" over a short action, the risk as a word. The picked one opens: one sentence on what happens, travel and the cost of failing as marks, and its own red key ("Loop the cameras ›"), as the picked decision card does. Least text until you tap. |
| `09-call-b-faces.png` | B · Faces | Two by two tiles led by who does it: their face and the stat in large numbers (Kit 13 Tech), the action, a segmented gauge and the risk word. One line under the grid for the picked tile, then Confirm. Puts the runner's strength first, the owner's original problem. |
| `10-call-c-gauges.png` | C · Gauges | A row each: the action, who and their stat in the kind's colour, consequences as icons with words (35 min, Heat +1, Pier short at 19:00), and the odds as a segmented gauge over the word. Everything visible, nothing to open. |
| `11-call-d-map.png` | D · On the map | The floor plan carries it: Mei's cupboard, the guards and their path, what the picked choice does drawn on it (Kit's cameras looped). Four chips two by two, then one sentence for the picked one and Confirm. Most visual; needs a drawing per kind of place. |

The force icon here is a stand-in; the game's own line icons (`ui/icons.js`: combat a blade, stealth an eye struck through, tech a chip) would be used.

## Ratings and the report

The night screen (05) gives each runner a number. The job report already names a **standout** with a line on what they did (`docs/screenshots/2026-12-17-tongs-head/17-report.png`, The crew), and already lists who grew. So the night review should gather the day's reports (each job's standout and its growth lines, the posts, the raid) rather than add a second scoring system; the numbers on screen 05 are not proposed.

## B and D in high fidelity (same day, later)

The owner: "Can I see high fidelity version of B and D I think the containers could look better". Built by `build-hifi.mjs` into `callcards-hifi.html` from the game's own parts, so nothing is drawn by hand: the seed-7 crew's portraits and real stats (Velvet, Stealth 12, pinned down; Static, Tech 16, in the van; Jax, Combat 15, at the Stove Pier), the game's stat icons, the Glass Heights site plan at night, and the game's stylesheet (the `.jx-panel` instrument panel with both cuts and the ticked foot, the `.jx-ph` header strip, the red key `.btn--key`).

| File | What it shows |
| --- | --- |
| `12-hifi-b-faces.png` | B: four tiles, each a framed portrait lit from the right in its kind's colour (tech cyan, stealth violet, force red, walking out grey), a kind tag with its icon, the name and stat as a large number, the action, a segmented gauge and the risk word. The picked tile glows with a corner bracket; the rest dim. Under them the picked choice in a sentence with its consequences as tags, and Confirm. |
| `13-hifi-d-map.png` | D, Loop cameras picked: the real floor plan with Velvet's portrait in the server room, the guards and their path, the cameras' sight drawn looped in cyan, Static in the van with the link to them. Four chips with each kind's coloured edge; the pick's doer, a sentence and its tags, Confirm. |
| `14-hifi-d-map-send-jax.png` | D, Send Jax picked: the map changes with the pick. The cameras are live again (red), Jax's route comes in from the Stove Pier with "35 min", and the tags carry the cost elsewhere ("Stove Pier short at 19:00" in red). |

Regenerate: `node docs/mockups/2026-12-19-day-hub/build-hifi.mjs` from the repository root, then open the page (needs `npm ci` once for the font).

## D revised: calm frame, faces in the chips (same day, later)

The owner: "No red outer outline, the attention should be on the main info and choices"; D "looks more compact". So D keeps the game's ordinary panel edge (the instrument panel's grey with its cuts and ticked foot), the header in its usual teal, and the title in white; the only strong colours left are the map's marks, the picked choice and the red key. B's strength is brought into D's chips: each chip leads with the doer's portrait in a cell lit in the kind's colour, then the action, the stat with its icon and the risk word. The sentence for the pick, its tags and Confirm share one block under the chips.

| File | What it shows |
| --- | --- |
| `15-hifi-d2-loop.png` | Revised D, Loop cameras picked. |
| `16-hifi-d2-send-jax.png` | Revised D, Send Jax picked: the map and the block below change with the pick. |

## Clearer wording, a plain block, and the desktop (same day, later)

The owner: "What does goes up to 31 mean", "can the Jax drives over container lose the left hand side red too just to see and how does it look on the desktop". The pick's sentence now says what happens in full ("Jax drives over and fights up to Velvet on floor 31"; "Static loops the corridor cameras from the van").

| File | What it shows |
| --- | --- |
| `17-hifi-d2-plain-block.png` | Revised D with the pick's block on a plain hairline, no coloured left edge: the picked chip alone carries the colour. |
| `18-hifi-desktop.png` | 1440×900 in the game's desktop frame (top bar, the sidebar of tabs). The top bar holds the clock and its controls. On the left the day: the site plan large, with the day's lanes under it (who's where, 08 to 24, now marked). On the right the call: title and scene, the four chips with larger portraits, the pick's block (plain) and Confirm. On a desktop the map and the call sit side by side, so the map never has to give way to the choices. |

## The copy, through the writer-reviewer (same day, later)

The owner: "Is that going to be real copy, have the copy judgers check against it as the flow isnt great". It was placeholder. The `writer-reviewer` agent's main points:
- The phone scene never said where Velvet was or that she had the keycard.
- "Pinned down" means under fire, and nobody is shooting.
- "Walk out" read as walking into the guards.
- The summaries only repeated the chip; they should say why the option works and what a failure means.

Applied: "Call-in //" header, the title "Guards closing on Velvet", the full scene on the phone, the chip "Abandon job", and summaries that say how the option works and what failure means. The tags now carry time and cost ("Starts now", "35 min", "Heat +1", "Pier raid one short"). 15–18 keep the earlier wording for comparison.

| File | What it shows |
| --- | --- |
| `19-copy-loop.png` | Loop cameras picked, new copy. |
| `20-copy-send-jax.png` | Send Jax picked, new copy, the plain block. |
| `21-copy-desktop.png` | The desktop with the new copy. |

Open, and not wording, so they belong to the designer:
- What each failure actually does.
- Whether Velvet rolls to stay hidden during Jax's 35 minutes.
- Whether abandoning costs heat.
- The map labels Velvet's spot "Server room" while the scene says a cupboard.
- "Apex Tower" isn't canon (it goes through add-lore before it ships).
- No option uses Velvet's best stat, Social 16 (a "Talk her way out" option?).

## Swapping the helper (same day, later)

The owner asked how the game picks who can help, and whether people nearby or doing nothing could be offered too. Today a crisis only uses the job's own crew: the best on it for the choice's stat (`bestFor` in `core/mission.js`). This round mocks up the alternative: tap the face on a chip to change who does it.

| File | What it shows |
| --- | --- |
| `22-swap-list.png` | A sheet over the dimmed call, listing everyone who could fight up to floor 31, grouped by what pulling them costs. **On the job:** Static, now, but the cameras go unwatched. **Free today:** Wheels and Stitch at the hideout, 20 min, no other cost. **On other work:** Jax at the Stove Pier, 35 min, and the pier raid goes short-handed. Each row has the stat and the risk word (the game's own words: Low, Moderate, High, Extreme). |
| `23-swap-after.png` | The call after picking Wheels: the chip reads "Send Wheels" and has a ⇄ badge on the face (it can be changed), the map route comes from the hideout, and the tags say "Jax stays at the pier". |

The sheet's copy went through the `writer-reviewer`. The risk words are placeholders: the real ones would come from the roll's odds and would allow for travel time (a longer trip gives the guards more time). The earlier screens' "Even" is an older placeholder for Moderate.

## Send help as a real fight (same day, later)

The owner: "there is no actual fight involved right its just a roll?" and "What happens to this runner after the roll". So "Send help" becomes a real engine-2 fight that starts at once. Velvet fights alone until help comes in, and travel is counted in rounds, the way a big raid's "Send for help" already works (`docs/BATTLES.md`, 2026-12-15).

| File | What it shows |
| --- | --- |
| `24-fight-call.png` | The call with "Send help" (Wheels) picked. The summary says the fight starts now, Velvet holds alone for a round, Wheels comes in round 2, and "Steady: they pull out before anyone dies" (the death rule, shown before Confirm). |
| `25-fight-swap.png` | The swap list in rounds: Static round 1 (cameras unwatched), Wheels and Stitch round 2, Jax round 4 (pier raid short-handed). |
| `26`–`30-fight-*.png` | **The real game**, not drawn. A Glass Heights job (Access Window) with Velvet alone, staged Inside, a second enemy added, Wheels offered with a one-round delay through the fight's own help offer (`b.help`, `sendHelp`). The frames show: "Help is on the way: Wheels will be here next round"; Velvet alone; the door beat; Wheels coming through the back door; both of them fighting. Built by a scratch script, not in the repo. |

What the real run showed:
- **The enemies.** Glass Heights' jobs field security drones (hound drones, drones, gun drones), not guards, so the call's "two guards" should read drones there.
- **The map.** The fight map is the site's ground plan (rooftop, security queue, service road). Nothing shows a floor 31 corridor, so "a fight on floor 31" would play on the tower's footprint unless an interior map is drawn.
- **Distances.** Today's help timing (`contracts.js helpArrival`: 2 rounds from the same district, 3 across town, 4 to or from Glass Heights) would bring Wheels and Jax in on the same round here. The rounds in 25 assume finer distances.
- **The helper afterwards.** Under the raid rule a helper joins the job (`crewIds`: wounds and growth count) and is out for the rest of the day (`awayUntil`).

## The swap sheet, cleaner (same day, later)

The owner: "Can you mockup alternative clean looks" for 25. Three looks with the same people and data, each with a plain title ("Who goes in?") and one line ("The fight starts now. Velvet holds alone until help arrives.").

| File | Look |
| --- | --- |
| `31-clean-a-timeline.png` | **A, timeline.** Four columns for rounds 1 to 4, with faces placed in the round they arrive, and a red bar showing how long Velvet is alone. The picked person's stat, risk and cost sit in one strip below. Reads "who's fastest" at a glance; costs only show for the one picked. |
| `32-clean-b-list.png` | **B, minimal list.** One row each: face, name, where they are, then the risk with a dot and the arrival round in large type. A cost shows in red under the name only where there is one. No group headings. Sorted by arrival. |
| `33-clean-c-cards.png` | **C, cards.** A 2×2 grid led by large faces, with a round badge on each, the stat and risk, then the cost or place. The most visual of the three, but it holds four people at most. |

## Backup or not, and runners nobody sent for (same day, later)

The owner reframed the call: the runner is in a fight, and the main choice is whether to back them up at all ("can he handle it himself?"). Then: "a degree of luck… a shadow or mordor moment where one of your guys might randomly show up… or a squad even", even when you send nobody, or on top of who you sent. Player-facing text says "runner" and "tong".

| File | What it shows |
| --- | --- |
| `34-backup-or-not.png` | **Back Velvet up?** Velvet's card at the top: combat 7, and her risk alone, High. The first option, picked by default, is **She handles it** (nobody leaves their own job). Then "Or send a runner from your tong", with the **risk with that runner** and the round they arrive. The cost shows in red where there is one. The button follows the pick: "Let her handle it". The risk words are placeholders; the real ones would come from running the fight ahead with each runner arriving in their round. |
| `35-uncalled-runner.png` | **A runner nobody sent for**, laid over a real fight frame (Stitch put on the fight's `b.reinforce` with no call). A gold banner "A runner from your tong was close by" with Stitch's face and a line, and the feed reads "Stitch was two streets over and heard the noise." |
| `36-uncalled-squad.png` | **A squad nobody sent for, on top of called help**: Wheels was sent for; Lurker and Outlet (two runners hired for the test) come in a round later on their own. The banner reads "Two runners from your tong were passing", with "You started without us, then." The source frames are `src-uncalled-*.png`. |

Today's engine brings such runners in with only "<name> gets there and joins the fight." The banner and the "why they were there" line are the new beat. Rules proposed in chat:
- Luck only adds, and the odds shown never count on it.
- It is rarer than called help, and more likely with runners free nearby, bonds and the tong's standing in that district.
- It never comes in round 1.
- Runners passing by are not out for the rest of the day, but their wounds and growth count.
The copy went through the `writer-reviewer`.
