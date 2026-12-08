# Handoff: city pyramid step 3, the stakes (branch `claude/pyramid-stakes`)

**Done 2026-12-07** (merged into `claude/funny-hamilton-h0d2ve`): tuned, logged, screenshots and the full suite; see the decision log row of that date and `docs/sims/pyramid-stakes-2026-12-07.md`. Kept below as the record.

Paste this to the next session. Read `CLAUDE.md` first and follow it exactly (commit author, no attribution lines, tests before every push, decision log, changelog, CODEMAP, screenshots).

## The task
Build **city pyramid step 3: the stakes** (`drafts/PROPOSAL-city-pyramid.md` section 5, owner's answer "as written"; `HANDOFF.md` item 2j). Then tune by `scripts/sim-pyramid.mjs` so careful play reaches the Great Houses in **seasons 3 to 5** (halves 5 to 10), and gets out of the Back Rooms within two halves about half the time (section 8). Ask the owner before opening a PR.

## What is built (committed on this branch, not yet full-suite tested)
- `src/core/stakes.js` (new; imports data only, so pricing/jobs/dossier read it without an import cycle): `divisionOf`, `payStep`, `wageStep`, `askWage`, `persuadeStep`, `workWeight`, `clientWeight`, `clientsAbove`.
- Numbers and text: `STAKES` and `STAKES_TEXT` at the end of `src/data/pyramid.js` (pay +8%, asks +6%, persuasion +7.5 a division and -12 per division a name's house is above ours, the board's threat weights per division, the drop: trust -8, wages over the ask -6%). Also `PYRAMID_TEXT.stakes` / `stakesFoot` (the line under a division's table).
- **Pay:** `core/jobs.js jobView` multiplies by `payStep`.
- **Work:** `core/jobs.js postJobs` weights a client's jobs by `workWeight` (`offerWeight(id, state)`) and the calling clients by `clientWeight`. Measured on a test board (rep 100): threat 4-5 is about 15% of offers in the Back Rooms, about 49% in the Great Houses.
- **Wages:** `core/pricing.js askOf(state, op)`; read by `renewals.js` (ask, due, payload; the renewal body notes the division), `loyalty.js` fair pay, `mobility.js matchPay(op, state)`, `recruits.js` hire wage, `dossier.js approachFor` signing wage.
- **Persuasion:** `dossier.js persuasion` gets a `division` part.
- **Free names:** `rivals.js freeNamesStep` sorts names from our division and the one above first (a street name counts as the foot's).
- **Sales:** `overreach.js salesInView` narrowed to our division and the one above (was one either side); `REACH.paced` now `{ below: 0, above: 1 }`. `tests/rivals-e2.test.js` updated on purpose. **Needs its decision-log row** (rule change).
- **Poaching:** `mobility.js buyerFor` prefers a house in the division above that can pay, else ours or higher, else any.
- **Promotion / drop:** `pyramid.js moveStakes` (called in `settle`, lines go into the season review). Up: runners paid under 85% of the new ask get `renewalAgain`. Down: clients with work above the new level lose trust; runners paid over their new ask come down 6%, never under it. Nobody is lost.
- UI: `src/ui/pyramid.js` table foot appends the stakes line.
- Tests: `tests/stakes.test.js` (7, pass). Also passed: jobs, clients, loyalty, mobility, paid-line, purity, renewals, pricing, rivals-e2, rivals-c3, rivals-c3b, recruits, unlocks, saves.
- No save version bump: the state shape did not change (`renewalAgain` already existed). Newest stays v107.
- Docs done: CODEMAP (`stakes.js` line), HANDOFF 2j, `docs/RIVAL-TONGS.md` (P3 row, signing, poaching).
- `scripts/sim-pyramid.mjs` takes `FROM=<seed>` to split a run over cores (`FROM=4 node scripts/sim-pyramid.mjs 3 260`). `WEEKLY='[...]'` overrides each division's rival weekly rate. One seed of 260 weeks takes about 20-25 minutes.

## Sim results so far (260 weeks = 5 seasons = 10 halves)
- **Before the stakes** (6 seeds): none reached the Great Houses; crews stall in the Districts or Harbour Houses.
- **With the stakes, current weekly rates `[1.75,2.5,3.6,5.2,7.5,10.5]`** (9 seeds): 1/9 reached the Great Houses (seed 8, half 10). Out of the Back Rooms within 2 halves: 2/9. Winner/median 1.2-1.46 (target about 1.5). No first S before week 56; season-1 top eight ours 0 (both fine).
- **Tune 1 `[1.75,2.5,3.6,4.9,5.6,8]`** (seeds 1-2): seed 1 reached at half 10; seed 2 did not (stuck in the Districts, then 6th in the Harbour).
- **Tune 2 `[1.75,2.5,3.3,4.4,5.3,7.6]`** (seeds 3, 5, 7): seed 3 in the Harbour from half 8, third twice, 5 points short; seed 5 four halves in the Back Rooms, Districts at half 10; seed 7 six halves in the Back Rooms then four straight promotions, reached at half 10.
- Reading: the foot is a bottleneck too (some seeds take 4-6 halves to leave the Back Rooms), and the Harbour line sits a little above what careful play scores there. Five promotions in ten halves leaves room for few stalls.
- **Next candidate (was started, killed unfinished): `[1.55,2.3,3.3,4.4,5.0,7.2]`.** Run 9 seeds over 3 cores, judge against the targets, adjust, then write the chosen values into `DIVISIONS[].weekly` in `src/data/pyramid.js`. If lowering the rates still cannot reach seasons 3-5 without flattening the tables (winner/median well under 1.5), say so to the owner rather than forcing it (e.g. three up a settle in the lower divisions would be the owner's call, it changes "top two up").
- Check `tests/pyramid.test.js` still passes after retuning the weekly rates (it may pin table spreads).

## Still to do, in order
1. Finish tuning (above); set `DIVISIONS[].weekly`.
2. Decision-log row at the top of `docs/design/2026-11.md` (the newest file): step 3 built, its numbers and why, **the sale narrowed to ours and the one above** (rule change, test changed), poaching from the division above, the drop's two effects only, no save bump, the weekly retune with the sim's before/after. Rejected: keeping one either side for sales; a save field for the stakes.
3. Changelog entry at the top of `docs/changelog/2026-11.md` in plain words.
4. Screenshots: `npm run screenshots -- pyramid-stakes`, add a row to the top of `docs/screenshots/README.md` (the table foot line changed). Check 844x390 too (`node scripts/audit-landscape.mjs`).
5. Full `npm test` (about 25 minutes; send it to a file with `--test-reporter=tap`; do not edit code while it runs). Then push `claude/pyramid-stakes`. Ask the owner before a PR.

## Open points to tell the owner (not to build unasked)
- Careers run to 44-56, so the top keeps only a few young names; shorter careers would be the lever.
- The top two divisions strain most: a Great House sells about once in three years.
- The rank tier names (Street, District, Harbour) sit beside near-identical division names on a tong's page.
- The full test suite has grown slow (the pyramid and intake tests); worth trimming.
