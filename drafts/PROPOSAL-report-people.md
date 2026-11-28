# Proposal: a report that leads with people

Written 2026-11-28 from the rivals research (`docs/research/guild-manager-rivals.md`, section 6 item 1). Nothing here is decided; questions for the owner are at the end.

## Why

The owner's core feeling (decision log 2026-11-26): runners sent off meaningfully, coming back changed. The report is where that is seen. Dungeons & Dynasties' delve report (screenshot `docs/research/img/2026-11-28-guild-managers/dd-07-delve-report.jpg`) leads with a person ("Wynaeth held the party together down there"), gives every delver a line judged by their role with a word (STEADY, HEROIC), names one standout, and keeps the plain counts below "with no grade attached".

## What we have

`core/report.js summariseRun` already gives: Joss's intro line, **Turning point** (the costliest failure, the walk-out or a close call), **Standout** (whoever made the most rolls work: "Mei: stealth and tech, 3 clean rolls."), What hurt us, Saves, Alert, and an Engine 2 fight's cause line. `ui/messages.js renderReportTimeline` draws it, then "The days out" and the full log. What is missing: a line for **every** runner, and a line in words about what they did rather than which rolls they passed. Growth ("who grew") is agreed but not built (HANDOFF 2g).

## The proposal

1. **A headline about one person.** Picked from the run: the standout, or whoever made the save, or whoever the turning point was about. Written from slots ("{who} held the door when it went loud"), a pool per kind of moment, `hash(report id)` to pick, like Joss's intro lines.
2. **A line per runner, judged by their place on the job.** Inside team by what they rolled and their role; Overwatch by shots and saves; Wheels by the getaway; Standby by whether they were called. Each line has a word: **Steady** (did their part), **Sharp** (did more than their part), **Rough** (a failure or an injury, said plainly), and one **Standout** mark. The word comes from the run's events, never from a hidden number.
3. **What changed in them.** The growth this job gave (stat progress in words, a trait earned, a level step, partners formed): the "who grew" item, folded in here so there is one place to read it.
4. **The counts behind a tap.** Rolls passed and failed, damage dealt and taken in fights, saves: plain counts, no grades. The full log stays where it is.
5. **Hands-off and trips too.** The same block for hands-off runs (from their events), posts and expeditions (their logs have fewer events; a line each still works: "kept the gate four nights").

## Rules check

- Shown risk equals used risk: nothing here feeds back into rolls. Display only.
- The words describe what happened in the events; no new hidden grade.
- Phone first: one row per runner (face, line, word), the counts folded.

## Size and data

Core: a `peopleLines(events, crew, plan)` in `core/report.js` beside `summariseRun`, stored on the summary so old reports keep working (a report without it draws as today). No save change if it is computed at `finish()` into the summary, which is already saved. Writing: about 6-8 line templates per place on the job and outcome; Claude drafts, the owner rewrites (`drafts/writing-tasks.md`). UI: the summary block in `ui/messages.js`. A mockup first (three looks).

## Questions for the owner

1. The words: Steady / Sharp / Rough / Standout, or others in the game's voice?
2. Should a runner who was hurt or did badly get a line that says so, or only a neutral one?
3. Growth in this block, or kept as its own block under it?
4. Headline in Joss's voice (his line already opens the report) or a plain narrator line?
