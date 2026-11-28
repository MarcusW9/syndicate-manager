# Proposal: the syndicate's chronicle

Written 2026-11-28 from the rivals research (`docs/research/guild-manager-rivals.md`, section 3.4 gap 3). Nothing here is decided; questions at the end.

## Why

Dungeons & Dynasties: "Your guild writes its own history as you play: every season, every loss, and the delvers who made it what it is. None of it is pre-written. If it says someone fell in Year 4, they did, in your game." Its Legacy screen and the Day Book feed it; reviewers call it a "great little world builder, story teller". Arcdrake keeps a guild chronicle on its home screen; GMS added a Hall of Records.

The design promise in `DESIGN.md` is the same: "the story comes from the people you recruit, keep alive, lose, and remember". We keep that story per runner (the Career tab's history, the record's counters) and on the Wall (the fallen, the Hall of Legends, Gone elsewhere), but there is no history of **the syndicate itself**: the year it took its second hall, the heist, the week three runners were hurt, the house that folded.

## What we have

- Per runner: `op.history` (dated lines), `op.record` (counters, `core/record.js`), earned traits with the job they came from.
- The Wall: `state.hall` entries; the fallen.
- The inbox: reports (the last 20 keep full logs, `REPORT_LOGS_KEPT`), week summaries, notices.
- Rivals: the street's lines about the houses; the Anchor's Book slate.

## The proposal

1. **A chronicle written as you play,** one entry per notable event, dated, in plain lines: firsts (first job, first heist, first hall, first death, first veteran), every death and retirement, every signing of a known name, heists, raids held or lost, rank changes, a house folding or one of ours poached, a record job (biggest pay, hardest threat), the end of each year.
2. **Chapters by season** (our calendar's months or quarters): each closes with a short summary written from its entries and the numbers (jobs, cash, losses, who joined, who left) and **a name of the season** chosen from what happened ("The winter we lost Kwan", "The year of the Docks").
3. **Where:** under Crew › Wall, as a third part after the fallen and the Hall: **The Book of the tong** (name to the owner). Each entry links to the runner, the report or the house.
4. **Shareable:** "Copy the chronicle" as text, as D&D does, so a player can post their story.

## Rules check

- Pure record: nothing reads it back into play.
- Text only on a phone; no images needed.

## Data and size

Save change: `state.chronicle = [{ day, kind, text, refs }]`, appended in core where the events happen (`finish()`, `retirement.js`, `rivals.js`, `time.js settleWeek`), capped by keeping every entry but summarising old chapters if size grows (a year of play is about 254 KB today, mostly the inbox; an entry is about 100 bytes, maybe 150 a year). A migration starts it with one line: "The tong's book begins". Old saves can be seeded from what exists (the Hall, the fallen, runners' history lines with dates). Writing: entry templates and season names; Claude drafts, the owner rewrites. Medium.

**Seen since (2026-11-28, research 1.8):** D&D's Legacy holds Honours, the Hall of Legends, the Chronicle and Past events together. Its Stonehouse leaves a Witness Stone for each delver who dies, and the stones improve later recruits and reads: an idea for our Wall.

## Questions for the owner

1. Name and place: "The Book of the tong" under Crew › Wall, or its own place under Tong?
2. Chapters by month, by quarter, or by year?
3. Seed old saves from what exists, or start fresh with a line saying the book begins today?
4. Should the chronicle note the other houses' big moments too (a house folding, a new head), or only ours?
