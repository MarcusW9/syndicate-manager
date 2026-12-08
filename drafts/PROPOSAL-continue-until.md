# Proposal: Continue until something happens

Written 2026-11-28 from the rivals research (`docs/research/guild-manager-rivals.md`, section 6 item 2). Nothing here is decided; questions at the end.

**On hold for the playtest (2026-12-07, decision log):** a hands-off job already runs without being watched; this would only save taps of Continue on quiet days. Build it only if the playtest says those days are common.

## Why

Harder jobs now take 2 to 6 days (decision log 2026-11-24), expeditions and posts run for days, and Continue moves one day per tap with an 800 ms rest after each (`ui/view.js CONTINUE_REST_MS`). With crews out and nothing for the player to do, that is several taps of nothing. Dungeons & Dynasties has **Skip to Trial** and **Simulate Year** beside Continue; none of the rivals has a "run until something happens", which is the version that fits us.

## What we have

`core/time.js advanceDay` ticks one day; `isBlocked` stops Continue while a blocking message waits, a mission is active or founding is open. Call-ins (`kind: 'callin'`), raids, renewals, retirements, rival offers and level-ups already arrive as messages, some blocking.

## The proposal

1. **A second action beside Continue: "Until something happens"** (on a phone: a long-press on Continue opens it, or a small ⏩ beside it; 44 px tap target either way). It runs days one after another, showing each day's date ticking past, and stops at the first of:
   - a blocking message (a call, a raid, a decision);
   - a crew coming home (a report);
   - any new unread message the player would want to see first: a level-up, a trait, a retirement request, a rival offer, a raid warning, the week's settlement on Sunday;
   - a free runner and a job on Today that fits them (the same test that turns Continue into an outline today);
   - a cap of 7 days.
2. **It always says why it stopped:** "Stopped: Mei's crew is home." One line under the top bar.
3. **Nothing is decided for the player.** It never answers a message, sends a crew or spends money; it only presses Continue for them while nothing needs them.
4. Off while planning or on a job, as Continue is.

## Rules check

- Core is unchanged: the UI calls `advanceDay` once per day, as now; the day tick and the seeded rolls are identical to pressing Continue N times. A test can assert the same state after "until" as after N single presses.
- No information on hover; the stop reason is shown in words.

## Size

UI only: `ui/actions.js` (a loop with the rest between days so the player sees time pass), a `stopReason(prev, next)` helper that reads the messages added that day (could live in `core/time.js` as a pure function: it reads state only). Small.

**Seen since (2026-11-28, research 1.8):** D&D's Skip to Trial asks first and says "The skip stops for anything that needs you on the way"; it stopped for a cup draw and ran on. Its Watch mode "always stops for a choice". A working model for this proposal.

## Questions for the owner

1. Long-press on Continue, or a separate ⏩ button beside it?
2. The cap: 7 days, or until Sunday's settlement?
3. Should a quiet "day passed" with only news lines stop it? (Proposed: no.)
