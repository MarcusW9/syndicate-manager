# Proposal: saved crews

Written 2026-11-28 from the rivals research (`docs/research/guild-manager-rivals.md`, section 6 item 5). Nothing here is decided; questions at the end.

## Why

Dungeons & Dynasties lets you name standing squads ("Vanguard 4/4", "Second Watch 5/5"), tags each delver with theirs, and fills a party in one tap, with **Stand-ins: on** to fill a gap from the bench and **Save this party**. As a roster grows past eight or ten, picking the same people for the board every time is slow, and a named crew is also identity: "send Night Shift".

## What we have

The squad board (`ui/board.js`): the inside team, Overwatch, Wheels and Standby; Joss's picks fill it in one tap (`core/squad.js jossPicks`, `leanPicks`). Partners form between runners who work together (12 jobs, +1 cool). Nothing saves a lineup between jobs.

## The proposal

1. **Save the board as a crew.** On the squad board, "Save as a crew" stores who is inside and who is on each outside slot, with a name (suggested from a small list in the setting's voice, editable). At most four saved crews.
2. **Fill from a crew.** Beside Joss's picks, a row of saved crews as chips. Tapping one fills the board; anyone not free (out, hurt, held) is left empty and marked, and **stand-ins** (on by default) fill the gap with Joss's pick for that slot from who is free. The board's reads update as for any pick.
3. **The crew on a runner's page:** a small tag ("Night Shift"), tap to see the crew.
4. **Partners and crews:** none needed; partners already follow from working together. A saved crew just makes it easier to keep people together.
5. **Hands-off and trips:** the same chips on the side-work, post and expedition plans, filling the slots those plans have.

## Rules check

- The board stays the decision: a crew only fills it; the player sees the full read before sending.
- No new risk; nothing in core reads the crew name.

## Data and size

Save change: `state.crews = [{ id, name, inside: [opIds], overwatch, wheels, standby }]` (bump `SAVE_VERSION`, migration adds `[]`). A runner leaving (retired, gone, dead) is dropped from any crew. UI: `ui/board.js`, `ui/plan.js`, the side plans. Small to medium.

## Questions for the owner

1. Four saved crews: enough?
2. Names: free text, or picked from a list in the setting's voice (and editable)?
3. Should a saved crew that works together a lot earn something of its own (a crew name in the history, a small bonus), or is that partners' job?
