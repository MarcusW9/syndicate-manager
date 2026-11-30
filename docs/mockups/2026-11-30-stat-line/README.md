# Runner stats: the 18-stat line (2026-11-30, mockup, not decided)

Step 0 of the stat proposal (`drafts/PROPOSAL-stats.md`): the Overview tab's stats as 18 bars in five groups that fold, with
Judgement shown in words. Sample runner hand-made (Cathode, a pro tech in the chair). Nothing here is in the game.

| Shot | What |
| --- | --- |
| `A-phone-all-open.png` | 360 wide, every group open: about 1.6 phone screens |
| `B-phone-folded.png` | 360 wide, Tech and Mental open; folded groups show their best stat |
| `C-landscape-844x390-full.png` | Landscape phone, groups in two columns (Weapons, Tech, Support / Physical, Mental), whole page |
| `C-landscape-844x390-screen.png` | The same, first screen only |
| `D-phone-red-theme.png` | B under the red theme |

Each row has the icon and name, a 20-step segmented bar coloured by band (good 10+, great 16+, elite 18+; the diamonds over the
number carry it too, never colour alone), the number, this season's change and a thin line to the next point. Group headers are
44px buttons.

Known faults in these shots:
- Rajdhani was blocked when they were taken, so the system font stands in; it is wider and cuts the long names (Close Combat,
  Marksmanship, Demolitions). Rajdhani is narrower and should fit; check again before building.
- On a phone the groups run Weapons, Tech, Support, Physical, Mental (the order the landscape columns need). Support should come
  last on a phone (a CSS `order` per group).

Open: `index.html` (`?open=all|some`, `?theme=red`). Taken with the Playwright browser at device scale.
