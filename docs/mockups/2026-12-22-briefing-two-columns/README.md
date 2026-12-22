# The briefing without its middle column (2026-12-22, mockup, not decided)

Owner, on Joss's plan's middle column (The read, Orders): "Is this middle column on the bottom necessary? Right now I'm not sure I look at it too much".

`capture.mjs` rearranges the live game (seed 7's first two jobs); nothing here is in the game. Look at `sheet-ipad.png` and `sheet-phone.png`.

- **Cut:** the "Biggest risk" line (the bars in What they'll meet show it; a row's box says who handles it).
- **Folded:** the team's gaps (no jammer, medic, armour) become "2 gaps in the team", a tap opens them. They stay in full on the setup. Good news in the same list ("can jam radio calls") is not counted.
- **Moved beside Send them:** the chance someone is killed or left behind (red when above zero) and the orders in one sentence.
- **A:** the risk gauge is there too. **B:** the gauge sits in the panel's head bar.

Panel height, now against A or B: 462 to 396px at 1180x820, 965 to 791px at 390x844 (the job with nobody at risk).
To settle when building: the wording (writer-reviewer), "calling every crisis" and "never" versions of the orders line, the tutorial's ring on `.pplan__read`.

**Round 2 (owner: "do we need to know every event or just an idea of threat or risk based on the skills required").** `capture.mjs r2`: `sheet-skills-ipad.png`, `sheet-skills-phone.png`; A, with What they'll meet replaced by **What it tests**.

- The old rows are every event the approach can draw (`core/squad.js likelyIncidents`), the same for nearly every job on that approach; a run draws 3 (4 from threat 3).
- One row per skill, riskiest first: the skill, who covers it with their own number, the worst risk in the group, the events under it. A tap opens the events with their own risk. The job's crises are "hardest crisis", under the skill it tests.
- Panel height, now against this: 462 to 387px at 1180x820, 965 to 660px at 390x844 (the job with nobody at risk).
- Seen: Who goes gives each runner's best stat ("Velvet, Social 16") even when the job uses another (Stealth 13).
