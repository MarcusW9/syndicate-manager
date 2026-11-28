# Proposal: a pause between stops on long jobs

Written 2026-11-28 from the rivals research (`docs/research/guild-manager-rivals.md`, section 6 item 3). Nothing here is decided; questions at the end.

## Why

Dungeons & Dynasties stops between rooms with one screen (screenshot `docs/research/img/2026-11-28-guild-managers/dd-04-between-rooms.jpg`): **Party Condition** (HP, stress, FRESH or WORN per delver), **The Way Ahead** (the next room's kind; rooms beyond as "unknown ground: your scrying network can't see this far"), and the calls: press on, retreat and bank what you have, resolve the rest, adjust orders. It is the moment a run of rooms reads as a journey with decisions, and it is light.

Our longer jobs (decision log 2026-11-24) play prep stops one a day and the job on its day; multi-map jobs play their stops and clues. The steps are there; the pause between them is not a screen of its own.

## What we have

`core/prep.js` (`prepRoute`, `am.route`), `core/multimap.js` (`stopOf`, `nextStop`), `core/away.js` (one stop a day), `core/autorun.js watchByDay`/`watchOff` (a watched long job calls you at each stop and at the job). Calls already offer take the call / let them run / take command; exits are always offered inside a crisis.

## The proposal

1. **After each stop, a short "On the road" card** in the crew's row on Today and City › Map (the row that opens, `ui/outrows.js`), and as the first thing on the call when the job is watched:
   - **How they are:** each runner's condition in a word (Fresh, Worn, Hurt) with injuries named.
   - **What's ahead:** the next stop by name and kind from the route; further stops shown only as far as the job's leads reach ("Not scouted"), matching the multi-map lead rules.
   - **What it gave:** the stop's effect in a line (the job's rolls 1 easier; a crisis taken out; or "they start on alert").
2. **The calls, all existing:** let them go on (default), take the call at the next stop, **pull them out now** (keeps what was gained, which for a prep stop is nothing paid; the crew comes home tomorrow), and on a watched job change orders for the rest of the run.
3. **No new decision is forced.** Sent off, the card is information; the crew carries on unless you act. Watched, the pause is where the call starts.

## Rules check

- Exits: pulling out between stops is an exit that saves everyone, as now.
- Shown risk equals used risk: "what's ahead" lists only stops the route really has; the job's read is the same function as the plan's.
- Death: nothing here adds risk.

## Size

Mostly UI over existing route data: `ui/outrows.js`, `ui/watch.js`. Core: a `roadRead(am, state)` that returns the three parts (pure). Pulling out between stops may need a small `away.js` helper if `pullOut` doesn't already cover a job between stops. Medium. A mockup first.

**Seen since (2026-11-28, research 1.9):** before the boss, D&D's retreat becomes "Turn back for the draw... your last chance to turn back. Once you go in, there is no turning back." A model for saying when the last exit is.

## Questions for the owner

1. Is pulling out between stops worth adding where it isn't offered today, and what does it pay (nothing, or a share for days spent)?
2. On a watched job, show the card at every stop, or only when something changed (an injury, a failed stop)?
3. Names: "On the road", "Between stops", or something in Joss's voice?
