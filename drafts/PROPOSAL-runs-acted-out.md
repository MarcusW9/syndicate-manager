# Proposal: runs you watch, not just read (2026-12-28)

**Step 1 is built (2026-12-28; owner: "Yes go with your step 1"), on the seven tower jobs, and on the streets and roofs of the Docks and Old Town (2026-12-29). Steps 2 to 4 are not decided.** Mockup: `docs/mockups/2026-12-28-run-acted-out/`.

The owner: "Is there any way in which we might improve the runs so that they look more visually impressive? Right now, they are just stops on a map where you just move back and forth… Also, it's just dice rolls. I still like the idea of it being generally quite idle and quite just management."

## What is wrong now

The map is no longer the weak part. Since the fight look, a run already uses the tilted map and the small people. What happens on it is weak:

1. **Trouble isn't there.** On the walk an enemy is a red disc with a number. The same officer is a full person once the fight starts.
2. **The best moment hides the map.** A roll opens the face-off card (`ui/duel.js`) over the picture for about two seconds.
3. **The crew only walks and stands.** Nobody picks a lock, ducks a torch or works a terminal. The feed says they did.
4. **The player has no say in where they go.** Calls are answered as text, and none is about the place on screen.
5. **Only seven jobs go indoors.** Everything else is planned as a break-in and watched from the street.

How often it matters: twelve jobs, 20 seeds each, fresh crew, played hands-off: 1.8 to 2.5 incidents and 1.3 to 1.6 crises a run, by approach. So a run has about four moments to stage, and they come from 15 general kinds of incident (`data/incidents.js`) plus the districts' own.

## The proposal, in order

### 1. Act out the incidents (picture only). Recommended first
The roll still decides; the scene shows the result. The feed already carries what a scene needs: which incident, who rolled, whether it worked (`item.cue`, read by `duelFor`). Officers stand on the map from the start of the zone, with a torch. The face-off card becomes a tag over the runner.

A few scenes cover the general kinds:

| Scene | Incidents |
| --- | --- |
| Work at something while the others cover | lock, safe, firewall |
| A cone of light sweeps, and is dodged, looped or trips | camera, sweep, patrol |
| Close in on one person | guard |
| Talk your way past | checkpoint, staff, mark |
| They come running, straight into the fight | backup, response, blown, hold, breakout |

A district's own incident falls back to the nearest scene, or to today's card.

- **Start small:** the first three rows, on the seven tower jobs. Then the streets.
- **Hard part:** placing a scene on any generated floor (where to hide, where the cone falls). `core/fightspots.js` already finds cover; the scene picks from its spots.
- No save change, no roll change. Reduced motion and 4x keep a short version.

### 2. One choice of route a run (changes play)
At the zone inside, the crew asks which way: straight on, or through a side room for something extra (pay, a clue, a quieter way out) at a shown risk. Tapped on the map. Left alone, the crew follows its orders, so hands-off runs still run themselves.
- Needs: a call kind, side rooms with a reason to go in, the risk shown before the tap, sims for pay and danger.
- **One a run, no more.** Two decisions on every job would undo the idle side of the game.

### 3. Go inside everywhere (picture, then fights)
The parlour, the warehouse, the clinic, the stables: a floor of their own, as the towers have. `data/places.js` already generates six kinds of place for multi-map jobs; they need the tilted look (slice 5 of `drafts/PLAN-fight-look.md`), then a job says which it uses. The biggest visual gain and the biggest job. One district at a time.

### 4. Highlights for runs you didn't watch
The report offers the run's biggest moment as one short scene. This is what makes 1 pay off for a player who sends everyone hands-off. After 1.

## What stays the same
- Rolls, risk and the death rule. Every call keeps its way out.
- Watching is optional, with the same speeds and tap to skip.
- Start day (`drafts/OPTIONS-core-loop.md`, G) is about the day around the runs. It gains from this but doesn't need to come first.

## Not recommended
- **A true 45-degree diagonal.** The rules, cover, floors, streets and furniture are all laid out square to the screen, and the people are drawn side on. A diagonal means redrawing all of it, and people facing four ways. The present tilt gives most of the depth.
- **Steering runners by hand.** It turns a management game into a stealth game, and runs could no longer be left alone.

## For the owner
1. Build part 1 on the seven tower jobs first?
2. The dice: a small tag over the runner (the mockup), or keep the big card for the job's most important roll?
3. The route choice: wanted at all, and only on jobs being watched, or as a call on jobs sent away too?
