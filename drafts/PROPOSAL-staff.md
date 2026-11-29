# Proposal: staff, and the back room for old runners

Written 2026-11-28 from the rivals research (`docs/research/guild-manager-rivals.md`, section 3.4 gap 1) and the owner's note in the same session: staff you can hire, **and** older runners retiring into them. Nothing here is decided; questions at the end.

## Why

- **Dungeons & Dynasties' best idea is the Fog, read through staff:** "Every attribute, rating and star is a range, read for you by your staff. A good Master-at-Arms and Loremaster read closer, and the longer someone serves, the better you know them... a poor reader can be flat wrong." It also has a council of staff seats ("4 seats stand empty"). Football Manager's staff do the same (`docs/research/football-manager-and-battle-brothers.md`).
- **The owner's own idea (2026-11-09, `drafts/PROPOSAL-phase-3.md` section 5; `docs/RIVAL-TONGS.md` parked list):** "Retirement is not the only exit: a runner can move into a back-room role instead: hall hands, onsite medic, leader, scout, haggler, or a mentor to rookies." D1 (retirement, built) was written so a third option could be added to the retirement message.
- Staff give the endless game somewhere for a long career to go, which is the owner's core feeling carried past the last job.

## What we have

- **The scout's read:** `core/development.js scoutFor(crew, role)` picks a runner from the crew to read a recruit's ceiling; `rollScoutError` makes the read off by up to two; `potentialRead` puts it in words. Rivals have scouting levels 0-3 (`docs/RIVAL-TONGS.md`).
- **Retirement** (`core/retirement.js`): on Sundays at most one request; Stay (a rise, a snooze) or Let them go (gear to the stash, a Hall entry for the notable).
- **Mentoring** (`mentorsOf`, `MENTOR_RATE`): a veteran on the job helps rookies in their role.
- **Joss**, the partner, already advises (his picks, his lines).

## The proposal

### The back room: four seats

A **back room** in the tong with four seats (more with halls later, as D&D's council grows). Each seat is one role; a seat holds one person. The four to start, each with one clear effect:

| Seat | What they do | Reads from |
| --- | --- | --- |
| **Scout** | Reads recruits, free names and our own runners' ceilings; replaces "a scout from the crew". A better scout's read is closer (smaller error), and the read of a runner we have had longer is closer still. | Their social and cool, and years served |
| **Trainer** | Our runners' training focus grows faster; a rookie under them grows as if a mentor were on every job, at half the rate. | Their main stat |
| **Medic** | Injuries heal faster at home (a day off a serious one); a runner is less likely to earn Scarred. | Their medical |
| **Fixer** | Clients' pay asks and rival buyouts cost less; hears about one more job a week. | Their social |

### Two ways to fill a seat

1. **Hire from the street:** a short list each month (like Leads), with a wage and their own read shown as words ("a sharp eye", "hopeful"). Their quality is itself read, not certain.
2. **Bring a runner into the back room** (the owner's direction): the retirement request gains a third answer, **"Keep them on in the back room"**, for a runner who has served long enough (same bar as the Hall). They take a seat (the player picks which, from seats their stats suit), stop going on jobs, keep a reduced wage, and keep their name, face, history and partners. A long-serving runner can also be moved there by hand from their page, any time, without waiting for a request. Someone in the back room can still retire later (and goes to the Hall as now).

An old runner in a seat should be noticeably better than a hire of the same stats in one way: **they know our people** (the Scout reads our runners at full accuracy from day one; the Trainer gives their partners a little more).

### The Fog stays on

Our reads already hide the truth (`rollScoutError`). With a Scout seat, the read's error comes from the seat, not from whoever on the crew is best; an empty seat means the crew's guess, as today. No setting to switch it off.

## Rules check

- **Shown risk equals used risk:** a seat changes reads of potential and growth rates, never a job's rolls, so the risk read is untouched. The Medic changes healing time (shown on the runner's condition).
- **Randomness:** a hire's hidden quality and the reads use seeded rolls (`hashRng`), as scouting does.
- **iOS:** the back room is one section inside Tong (a sub-tab beside Halls and Armoury), not a new tab.

## Data and size

Save change: `state.backroom = { scout: opId|hireId|null, trainer, medic, fixer }`, staff hires as people with a `staff: true` flag (so the face and history code works), a migration with empty seats. Core: `development.js` (scout error from the seat; trainer rate), `injuries` (medic), `jobs.js`/`rivals.js` (fixer), `retirement.js` (the third answer). Writing: the seat names and lines go through `add-lore` if they become canon. Large; build in slices: (1) the room and the Scout, with retirement's third answer; (2) Trainer and Medic; (3) Fixer and hiring from the street.

**Seen since (2026-11-28, research 1.8):** D&D's council: four seats in any mix of Physician (+15% recovery, −9% death risk), Master-at-Arms (+41% Train and Hone), Quartermaster (upkeep and hiring), Loremaster (+34 scrying), plus an Envoy's chair (sales); skill 30-69, rarity, wage, a skill-50 ability, one-year terms; better staff need a bigger hall. Old delvers do not become staff there: that part of this proposal is our own. **Corrected 2026-11-28 (research 1.11):** since D&D's Patch 3.03, a retiring delver can take a Council seat, teach at the Academy, open a shop, found a guild or go home. What may still be ours is that an old runner reads the people they served with better; D&D's notes don't say a retiree does. **Played 2026-11-29 (research 1.14):** a retiring veteran asked for a council seat at the year's turn ("Seeks a Council Seat", Master-at-Arms, Rare, skill 67); the Fog's read of a person narrowed with their years of service and was sometimes wrong at first (57–87 became 46–64 in a year), which supports reading through people who have known them longest.

## Questions for the owner

1. The four seats: right ones? (Others from your 2026-11-09 list: hall hands, leader, haggler.)
2. Hire from the street at all, or the back room only for our own old runners (making every seat a story)?
3. Should a runner be able to come back out of the back room for one last job?
4. Seat names in the setting's voice: through `add-lore` before building?
