# A hall's own page in the instrument look (2026-12-08, mockup, not decided)

Owner: "work on the halls own page", the same day Tong was built in the instrument look (C, the ledger, for Halls and the Armoury;
B, cards, for the Elders' Table). The real game on the filled save of `scripts/capture-tong.mjs` (two halls, eleven runners) with a
police raid warned on Old Town; `capture.mjs` swaps the hall page for markup built from the game's own modules and the instrument
classes (`.jx-*`, `.cx-*`, `.tx-*`). The plan, the raid card and the posts are the game's own, lifted from the real page. Nothing
here is in the game.

Both looks share:
- **The head** as Tong's: `‹ Halls`, the hall's tabs as Today's week row, a status line (the hall, level, beds, rent, the raid in red).
- **Six readouts** between hairlines: beds with a bar, home, hurt, defences, rent in amber, heat as ten steps.
- **A raid** as a compact panel with a red edge (owner, 2026-12-09: "Does this need to take so much space or can it be more compact"): the head says who and when (`RAID // POLICE · THU (IN 3 DAYS)`) with the threat on the right; one line of who is home (faces) and the facts (how many, why they come, the ways in on the plan); then Hold the hall and Clear out as two slim buttons with a short line each, and the no-plan note beside them (under them on a phone). The posts, when built, follow. About half the height of the game's raid card.
- **Buildings** with who sleeps in each, beds, rooms as chips and `Open ›`; locked ones say "Next · ¥20,000" or "Opens at level 4".
- **Outside**: each piece of ground with its defences, and the defence line under it.

| Shot | What |
| --- | --- |
| `A-now-*` | As it is: one old panel, four tabs (Overview · Crew · Build · Grow); Crew and Grow are nearly empty |
| `B-file-*` | **B, the district file**: the four tabs kept. The hall led by its district's street like City's district page (the name in display caps with its Chinese, the place and floor), then the readouts. Overview: the raid, the buildings as cards, Outside as rows. Crew: a card per runner (face, handle, name, role, age, status, which building) with free beds dashed, then Move someone in as rows with a button each. Grow: Expand and Buy as two offers with numbers (beds, cost, rent; cost, rent after, weeks to pay back) and what is missing in amber. Build: the plan in a panel, Outside beside it. Its head (owner, 2026-12-09): first asked "Does this need to take the whole length of the page" and saw the street and the readouts side by side, then "I think this layout looked a tad better" and "Ideally everything fits within first viewport": the street runs the full width again, 130px tall, with the readouts in one row under it; on the Overview the buildings and the ground outside sit side by side (Outside as short rows: name and defences, or what opens it; each place's long line is on the Build tab), so at 1440x900 the hall, a raid, the buildings and the ground outside all fit the first screen. Side by side only on a phone held sideways, where the street alone filled the screen |
| `C-ledger-*` | **C, the ledger with a side column**, like Tong › Halls: two tabs (Overview · Build). Overview: the raid, the hall (landmark, name, place, readouts), the buildings and the ground outside as rows. The side column, on every tab: **Beds** (who sleeps here as rows with their status, free beds, Move someone in) and **Grow** (Expand and Buy, each a row with its button or what is missing). Build: the plan, with the same side column |

`-raid` is Old Town with the raid warned, `-overview`, `-crew`, `-grow` and `-build` the Night Market, `-phone` Old Town at
390x844 (full page), `-phone-crew` B's Crew tab on a phone, `-landscape` the Night Market at 844x390.

Seen in the captures: B gives each tab a full screen and the hall the street picture, but Crew and Grow still hold little; C puts
everything but the plan on one screen on a computer (who sleeps here and what growing costs beside the plan while building), and
drops the Crew and Grow tabs; on a phone C's side column falls below the buildings, so the people come last.

Regenerate: `node docs/mockups/2026-12-08-hall-page/capture.mjs`
