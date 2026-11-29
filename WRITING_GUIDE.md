# Writing for Lantern Bay

## The agreed writing style

**If the player has to act, make the choice clear. If they're reading for the story, give them something worth noticing.** Both should sound natural when read aloud.

| Where the text appears | How to write it |
| --- | --- |
| Buttons, alerts, tutorials, planning and call-ins | Lead with what happened or what the player can do. Put the deadline, cost, risk or reason a choice is blocked beside that choice. Name the person affected when known. A short label is fine; a cryptic label with no explanation is not. |
| Reports and stats | Say what happened, who it affected and what it cost, if known. Distinguish a choice the player paid for from something that went wrong. Keep useful game terms and numbers, but lead with what they mean in play; leave dice and breakdowns in the details. |
| Joss | A warm, practical partner who says “we”, with the odd dry aside when there's room for it. They get plainer when things go wrong. Let Joss add something the screen doesn't already say. Don't follow a fact with a sentence that just explains it back to the player. Don't let them guess about facts they don't have. |
| Job pitches, scenes, crew logs and street talk | Use a telling detail, a reaction or distinct dialogue instead of explaining the mood or telling the player what everyone knows. Keep the action and stakes clear even if motives stay uncertain. Let characters sound different from one another. |

Use *Cyberpunk 2077* and *Shadowrun: Hong Kong* as references for human stories about work, loyalty and power, not as sources of names, lore, dialogue or slang. Use Lantern Bay's own places, people and habits. A damp room above a noodle shop can do more than a paragraph of backstory. Keep British spelling and write in short, phone-readable lines; not every line needs a joke or a flourish.

**Before shipping copy:** Read the final screen, not just each string on its own. Check for repeated information, vague buttons, missing consequences and text that gets awkward with one or several people, long names, or an unknown value. Check that the copy describes the actual rule, including exceptions. See the [November 2026 copy audit](docs/audits/2026-11-29-player-copy.md) for examples.

## Writing new jobs and crises

You don't need to write code. Write ideas in plain English using the templates below, paste them into a chat, and they'll be converted into game data and checked by the tests. Rough notes are fine; anything you leave out gets filled in sensibly and flagged.

To skip the conversion entirely, use `docs/new-job-prompt.md` in any chat: it writes a whole job in the game's own format, ready to add in a session with `/add-job` (Sonnet is enough). For the lines a crew sends home while away (expeditions, hands-off jobs), use `docs/log-lines-prompt.md`.

The most useful thing you can write is **crises**: they're where the drama is, and every job needs 6.

---

## A crisis

```
JOB: (which job this belongs to, e.g. Casino Con, or "any job" for a twist)
WHO IT'S ABOUT: (optional: driver / tech / face / muscle / medic / infiltrator)
SITUATION: (1-2 sentences. What just went wrong?)

OPTION 1: (what the crew does)
  - uses: (combat / stealth / tech / social / driving / medical / cool)
  - how hard: easy / normal / hard / very hard
  - costs anyway: (optional: some pay / heat / cash / client unhappy)
  - if it works: (1 sentence)
  - if it fails: (1 sentence) + how bad: no injury / light / serious / critical

OPTION 2: ...

ABORT: (how the crew walks away, 1 sentence. Always included.)
```

### Example

```
JOB: Protection Run
WHO IT'S ABOUT: driver
SITUATION: The herbalist's grandson flags the van down. He wants a lift, and he's being chased.

OPTION 1: Let him in and floor it
  - uses: driving, hard
  - costs anyway: +1 heat
  - if it works: The chasers fall behind. The herbalist cries and pays double.
  - if it fails: A motorbike rams the side door. Serious injury to whoever's nearest.

OPTION 2: Drive past him
  - uses: cool, easy
  - if it works: The herbalist goes silent for the rest of the trip. Client unhappy.
  - if it fails: She grabs the wheel. Light injury.

ABORT: Stop, hand the herbalist to her grandson, and leave them both.
```

---

## The rules (the tests enforce these)

1. **Always an abort.** Every crisis needs a way out that saves everyone, at a cost (usually the pay, sometimes client trust).
2. **Nobody dies from a crisis directly.** The worst a failure can do is a *critical* injury, and the player then chooses whether to risk it.
3. **Operatives are always 18+.**
4. **Use the role names, not character names.** Write "the driver", not "Teo", so it works with any crew. (They show up as `{driver}` in the data.)
5. **Keep it short.** 1-2 sentences per line reads best on a phone.

## Difficulty, roughly

| You write | Means | A competent pro (stat 10) succeeds... |
| --- | --- | --- |
| easy | 9 | about 6 in 10 |
| normal | 11 | about half the time |
| hard | 13 | about 4 in 10 |
| very hard | 14+ | about 1 in 3 |

## A new job type

```
NAME:
WHERE: (Old Town / The Docks / Night Market / Glass Heights)
DANGER: 1-5
PAY: (roughly, e.g. 2,500 easy ... 12,000 huge)
CREW SIZE: 2-4
MATTERS MOST: (2-3 stats)
CLIENT PITCH: (2 sentences)
STORY BEATS: (4-5 short lines, start to finish)
CRISES: (6, using the template above)
WHICH CLIENTS OFFER IT: (Auntie Fung / Mr. Szeto / The Ferryman / Madam Rao / Ruth Okonkwo, or a new one)
```

## Other things that are easy to add

- **Clients:** name, one-line description, which jobs they offer.
- **Recruit flavour:** names, street handles, origin lines, personality lines (see `src/data/recruitPools.js` for the current lists).
- **Twists:** like a crisis, but for "any job".
- **District crises:** like a crisis, but for "any job in this district" (write `JOB: any job in Old Town`). They live in `src/data/districtCrises.js`.

## Playtest notes

The other high-value thing you can do is play and write down moments. Rough notes like these are perfect:

- "Week 3: lost Jax on the warehouse job, felt fair, I pushed on"
- "Courier runs get boring by week 4"
- "Didn't understand what 'intel unreliable' meant"
