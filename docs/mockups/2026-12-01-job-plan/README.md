# A job's plan in Today's look (2026-12-01, mockup, not decided)

Owner: "please mockup the actual job layout itself", after Jobs › Board was built in the dispatcher look. The real game on the
day-15 save (seed 11), Mahjong Ledger opened from the board, restyled in the page by `capture.mjs` (CSS, a job sheet built from
the game's own modules, a few elements moved). Nothing here is in the game. Each look at 1440x900 (`.png`, with the board list
beside the plan), the whole page (`-full`), and a phone at the top of the plan (`-phone`) and at the squad (`-phone-2`).

| Shot | What |
| --- | --- |
| `A-now*` | As it is |
| `B-in-line*` | **In line:** a job sheet at the top: the status light and label (`JOB.02 // NIGHT MARKET // MADAM RAO`, the turf on the right), the name and the pay readout, a row of readouts (threat as five steps, crew away, days left on the board, the crew standard met or not, spoils), then the district's line and the brief. Every section an instrument panel with a monospace head that says what is picked (`APPROACH // STEALTH`, `SQUAD // 2 OF 2`, `CLIENT // MADAM RAO`); the approach choices as the board's cards (teal edge and cursor on the picked one); risk tags as outlined words in the board's colours; the squad mat on near-black dots; the plan bar an instrument panel (`THE CALL // MAHJONG LEDGER`), its risk as four steps and a word, its chips drawn like Today's week row |
| `C-dossier*` | **Dossier:** B, with the district's picture as a banner behind the job's name, and on wide screens the plan bar in Needs you's red frame (`CH.02 // THE CALL`): the one decision on the screen, in the frame that means "this needs you" |
| `D-dossier-no-fight*` | **Dossier, no fight panel** (owner, mid-session: "Dont know the relevance of the fight information since it isnt something we should neccesarily know about up front and also doesnt change the choice ... feel free to push back"): C without The fight. Its runners' orders are only shown (not picked here), its objective and enemies don't change the plan, and its Cautious · Steady · Committed is the same choice as the plan bar's On their own. The one line that must stay is the chance of losing someone (the design rule: death only follows a risk shown where it is picked), so it moves under On their own in the plan bar, and under the Orders line on a phone |

Seen in the captures: the sheet's readouts replace the old line of facts (threat circles, crew away, days left) and the standard
and spoils lines; the squad mat keeps its polaroids. On a phone the plan bar stays pinned to the foot as now, without the frame
or its head.
Regenerate: `node docs/mockups/2026-12-01-job-plan/capture.mjs`
