# Proposal: contested jobs (the city pyramid, step 4)

Written 2026-12-09. **Agreed 2026-12-09** (owner: own table only, then "go with your recommendations on the rest"; section 11, decision log). **Not built: it waits for the playtest.** This is step 4 of `drafts/PROPOSAL-city-pyramid.md` (section 9: "now and then a rival tong goes after the same job, our Trial; it would give the table its drama"). It takes up E4's first half from `drafts/PROPOSAL-tong-depth.md` section 5 (agreed 2026-11-13, paused 2026-11-21) and steps 1 and 3 of `drafts/PROPOSAL-rivals-meet-you.md` (written 2026-11-28, not agreed). Those were written before the pyramid. The pyramid changes what a contest is about: a job a house wants is now **standing on the same table**, not just a job.

Everything E4 promised about what a rival never does still holds: no raid, no heat, no hall touched, no money taken, no job blocked, nothing off the board.

## 1. Why

- **The table has no fixtures.** Today a division's table moves on its own: our standing comes from our jobs, and the rivals' from a weekly roll we never see (`pyramid.js weeklyExpected`). Two tongs a point apart never meet. In FM the table is made of matches; in Dungeons & Dynasties, a league Trial puts a named rival in the same dungeon (research 1.9). A contested job is our match.
- **The rivals are names, not opponents.** We can sign their people and watch them, but we never beat one at something. The research's open check (section 6, point 2) asks whether the player feels their moves change a rival's fortunes.
- **The busy crew needs a reason to choose.** After the 2026-12-08 retune, a crew of eight runs nearly every job on the board. A contested job adds choices: which offer comes first, whether a two-day offer is worth reshuffling the crews, and whether to deny the house just above us.

## 2. The idea in one line

Now and then **a house from our table wants a job on our board.** If we take it and do it well, we score and they don't. If we leave it, they take it in two days and the table shows what they scored. On some jobs we take, **their crew is there too.**

## 3. Who wants it, and how often

1. **Only a house on our own table** (our division; owner, 2026-12-09). Every contest is then part of the race we're in: what we take, they don't get, and what we leave, a rival we're ranked against scores. In the Great Houses that is five houses, so the same names come back; at the foot it is nineteen, thinned by the weight on places near ours (below).
2. **How often:** proposed **about one contested offer a week** at the Stairwells and above, rising to about two a week in the top two divisions (the work there is bigger and fewer houses fight over more). None in the Back Rooms' first half-season: a new player learns the board first. Set by the sim, not guessed (section 8).
3. **Which house:** one hash per offer (`hashRng(seed, 'contest', job.id)`, the key E4 reserved). It is weighted by:
   - a house close to us on the table (within four places), x2;
   - a house whose home is the job's district, x3;
   - a house cold to us, x1.5, and a warm one, x0.5 (E4's regard);
   - a house that is stretched or selling, x1.3 ("taking any work").

   One house at most per job.
4. **Never contested** (E4's list, kept): opening favours, heist steps and finales, defining jobs, named offers, raid defences, side work, posts and trips. The board always keeps **two uncontested** main offers.
5. **The job itself doesn't change.** It keeps the same rolls, the same pay (with the pyramid's +8% a division) and the same risk read. A contest changes how long the offer stays and what it is worth on the table. Nothing hidden.

## 4. What is at stake: the table

The job's standing is the pyramid's own (`jobPoints`: threat 1, 2, 4, 7, 11; half if far under our division). A contest decides **who gets it**:

| What happens | Us | Them |
| --- | --- | --- |
| We take it and do it well | its points, as now | nothing for it |
| We take it and it goes badly or we pull out | as now (nothing, or a point off) | its points (they finish it after us) |
| We leave it (two days pass) | nothing | its points |
| We meet them on the job and split it (section 5) | half | half |

- **It is a six-pointer, but no bigger than the job.** We gain nothing past the job's own points; the swing comes from denying them. A threat 4 job against the house one place above is worth 7 to us and 7 not to them, a swing of 14. **Measured against the table, that is small:** a rival's half is about its weekly rate times 26 (the Districts' median about 135, the Harbour Houses' about 195; the winner about 1.25 times the median), so places in the middle sit a few points apart and the top two lead by tens. A contest moves a place in the middle of the table, and rarely decides promotion on its own; half a dozen in a half can. If that is too quiet, question 3 offers a bonus.
- **The rivals' totals stay tuned.** A contested job's points are **set aside from** that house's weekly work when the contest is posted (its next Sundays' gain is lower by the job's points), and go to whoever earns the job. Left to them, they get them back; taken by us, they are gone. So the retuned rates of 2026-12-08 still hold on average; contests only move points between the houses that fight for them. If we take every contest, our rivals end a little lower than today; if we take none, as today. The sim checks this (section 8).
- **Regard** (E4, kept): taking a job they wanted costs 1 regard with that house; leaving one when we could have staffed it gives +1, at most once a month a house. Regard's other teeth (free names, watching, D3) stay parked.

## 5. Meeting them on the job

On **some contested jobs we take** (proposed one in three, a hash per job), their crew is there too. This uses the existing **Rival crew** twist (`data/twists.js twist_rival_crew`; today it names a random house, `rivals.js rivalForJob`), which now names **the contesting house and two of its real names** (its head never). Its three answers stay, and each now also says what it does to the table:

- **Offer to split it** (social 11): half the pay; half the standing each; +1 regard (the split's existing +1, monthly). If it fails: a shove, a light injury, most of the pay gone, and the job counts as done badly (they score).
- **Race them to it** (cool 13): win and the job goes on, we score, they don't; lose and it turns into a brawl (serious injury, as now), and the job goes on.
- **Abort: let them have it**: everyone comes home, no pay, no trust lost (as now); they score.

Every answer is shown with its cost, and backing off is always there. The death rules don't change: nobody dies on cautious or steady without a call-in. **Facing them in a fight** (a third engine-2 recipe with the house's runners as the wave) is **not in this step** (section 9).

## 6. On screen

Shown, never hidden. Mockups after the owner's answers, built on the current skin (`docs/UI-SKIN.md`).

- **The board card:** a flag in the house's colour: "**Late Rain Society wants this one.** Gone Thursday." Under it, a line that says what is at stake, in places, not points: "They're 3rd, we're 5th."
- **The plan (squad board):** the same flag in the header, plus a one-line read of the house from its habit (E1) and style, as D&D's Trial card does: "A grinder: many hands, none of them quick." If we've watched the house (E3), its likely names on the job are named.
- **The table (City › Tongs):** a contested job taken by either side shows in the house's row for the week as a small mark, and in **the Word**: "Late Rain Society took the Kwan job in Glass Heights." / "We took the Kwan job from under Late Rain Society." The `took_work` kind exists.
- **The report:** a line naming the house and what the job did to the table: "Late Rain Society wanted this. Now they're 1 behind."
- **The season review:** the half's contests in one line: "Contested jobs: won 5, split 1, left 3."
- **A house's page:** "Against us this half: 3 jobs; we took 2."

## 7. Rules check

- **Shown risk equals used risk:** a contest changes no roll. The meeting is a twist with its odds shown, as all twists are.
- **Death:** unchanged (section 5).
- **Seeded:** every choice is a hash of the seed and the job (`hashRng`); no other roll moves. A test asserts that, for the same seed, rolls, pay, heat, cash and halls are identical with contests on or off, apart from offers leaving sooner and the twist's own choice.
- **No grudge, never violence off the board:** a meeting happens only on a job the player chose to take, knowing the house wanted it.
- **Hands-off runs:** a contested job sent hands-off plays its twist under the crew's risk level as twists do now (`autorun.js`); a split or abort shows in the report.

## 8. Numbers to set by sim

`scripts/sim-pyramid-money.mjs` (a crew of 8 playing every job; the 2026-12-08 yardstick) with contests on, plus a variant that leaves every contest:

- **Pace within the 2026-12-08 tune:** a busy crew of eight still reaches the Great Houses in seasons 3-5. Taking every contest may speed that up; leaving every one may slow it. Both are reported.
- **Net a week within 5%** of today's in each division (the board loses some offer-days).
- **How often:** contested offers a week by division; meetings a half; the share of contests we take.
- **The table's shape:** the winner/median spread (about 1.2-1.5 in the 2026-12-07 sims) should not flatten further.

## 9. Not in this step (later)

- **Facing them in a fight:** an engine-2 recipe with the house's runners as the wave, and a fourth answer on the twist. It needs its own fight recipe, sims and writing (`docs/fight-recipe-template.md`). Proposed as step 4b once 4a has been played.
- **They know about us** (rivals-meet-you step 2): a house that watched us names our best runner and is ready for them.
- **Beating a house dents its money** (rivals-meet-you question 4; E2's books).
- **Regard's other teeth** (E4: free names, watching, D3 buyers).
- **Contested side work, posts or trips.**
- **A house from the division above reaching down** (owner, 2026-12-09: our own table only for now). Flavour and a preview of the next table; worth more once meetings are fights and a stronger crew matters.

## 10. Build in slices

1. **4a: the contest.** `job.contest = { tongId, byDay }` on posting (`jobs.js addOffer`, after the stakes' weights), it leaves on `byDay` in `tickJobs`, and the standing goes to whoever earns it (`pyramid.js notePyramidJob` and a new `noteContestLeft`). The rival's points come out of its weekly roll. Also: regard ±1, the board flag, the plan line, the Word, the report and the review line. Save bump (the new job field; absent means no contest); tests; the sim; screenshots and a landscape check.
2. **4b: meeting them.** The Rival crew twist names the contesting house on one contested job in three, and its answers split or move the standing. The twist's text gains the standing line (writing for the owner to mark).
3. Later: section 9.

Each is a PR with its own decision-log row, changelog entry, tests and screenshot set.

## 11. The owner's answers (2026-12-09)

1. **Who contests:** our own table only. The division above is in section 9 for later.
2. **How often:** as proposed: about one contested offer a week from the Stairwells up, two a week in the top two divisions, none in our first half-season; the sim sets the exact rates.
3. **The stake:** the job's own points, no bonus. They are set aside from the house's weekly work when the contest is posted and go to whoever earns the job, so the 2026-12-08 tuning holds. If contests feel too quiet in play, a bonus is the lever.
4. **The window:** gone in two days if we have not taken it (E4).
5. **Meeting them:** one contested job we take in three, on the existing Rival crew twist (split, race, abort), naming the contesting house and its real names. The fight version waits (section 9).
6. **Regard:** E4's -1 for taking a job they wanted, +1 for leaving one we could have staffed (at most once a month a house).
7. **When:** after the playtest, as the pyramid proposal says ("it waits until standing is played"): the playtest shows how the table feels without contests first. Then 4a, then 4b.
