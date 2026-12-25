# Plan: contract renewals (and the modular groundwork under them)

> **Finished (status, 2026-12-25):** every step is built. Kept for the reasoning; numbers below are from when it was written.

Agreed 2026-10-24. One step per session, in order. Each step must stand alone:
read CLAUDE.md, this file, and only the code it names. Tick a step off here
(and add its CHANGELOG entry and DESIGN.md log row) in the same commit that ships it.

## Decisions already made (do not re-open)

| Topic | Decision |
| --- | --- |
| Market price | `base = 150 + totalStats*5 + mainStat*10` (today's wage formula), times `M = 1 + max(0, (main - 12) / 10) ^ 1.5`, rounded to 50. Applies to **recruits on the board and to renewals**. |
| Loyalty discount | **1% per job run with the crew, max 25%**, taken off the **raise** on a renewal (2026-10-24, supersedes "off the market price"): `ask = round50(current + (market − current) × (1 − loyaltyDiscount))`. Haggle's 10% comes off after this. |
| Renewal trigger | Graduation, or main stat **+2 since their last pay deal**. At most one notice per person every **8 weeks**. |
| Options | Accept (wage = ask) · Haggle once: your best talker vs **difficulty 14**, success = **10% off** · Refuse. |
| Refusal | Operative is **unhappy for 4 weeks: −1 on their rolls** ("head not in it"), then asks again. Leaving the crew stays parked. |
| Not in scope | Partners, poaching, morale consequences, pay cuts for crew, a stat registry. |

Worked example (good rookie): hired at main 11, total 48 → ¥500. Star at main 17, total ~56 → market ¥800; after ~22 jobs with the crew, ask ≈ ¥650.

## Steps

### Step 0 · Season simulation (no game code) — [x] 2026-10-24
Write a throwaway sim (scratchpad or `tests/` helper) using the formulas above:
- wage over time for a good rookie, a low-ceiling rookie and a pro; how many notices fire per person per season;
- recruit board prices with M applied (by quality) vs today's ¥400–800 band;
- the economy test (`tests/rules.test.js`, careful player, 4 weeks) with M on recruits and renewals accepted.
Output: a short table in this file under "Step 0 results" and proposed new test bands. Stop and report before any build.

### Step 1 · Roll pipeline refactor (no behaviour change) — [x]
In `src/core/crew.js`: turn roll modifiers (traits, approach, fatigue, injury, veteran cool, backup, short-handed) into a list of rules
`{ id, applies(op, ctx), value(op, ctx), note }` summed by `effectiveStat`/`crewRoll`. Notes come from the rules, so the risk read and real rolls cannot drift.
Done when: **all existing tests pass unchanged**; no UI change.

### Step 2 · Pricing module + market prices on recruits — [x] 2026-10-24
`src/core/pricing.js` with `marketWage(op)`; tunable numbers in `src/data/economy.js`. Recruits use it.
Update the recruit wage test band and economy band **on purpose** using step 0's numbers, and log why in DESIGN.md. One recruit-board screenshot at 390px.

### Step 3 · Statuses + loyalty function — [x] 2026-10-24
- `op.status = [{ id, until }]`, definitions in `src/data/statuses.js` (name, roll modifier). First status: `unhappy` (−1 on rolls) as a rule in the step 1 pipeline.
- `op.jobsWithCrew` (incremented in `finish`), `op.contractMainStat`, `op.lastNoticeDay`.
- `loyalty(op)` in `src/core/loyalty.js` returning 0–1 (today: `min(0.25, jobs * 0.01) / 0.25`); `loyaltyDiscount(op)` = up to 25%. Callers only use these.
- Bump `SAVE_VERSION` + migration (defaults); tests: discount cap, migration.

### Step 4 · Decision messages + renewal notice — [x] 2026-10-24
- Generic blocking decision message `{ kind, options, payload }` and a registry in core mapping `kind` → resolver. Renewal is the first kind.
- Trigger checks after growth in `finish` (rules above). Ask = `round50(current + (marketWage − current) × (1 − loyaltyDiscount))`; if market ≤ current, no notice fires (and the ask can never go below the current wage).
- UI: notice screen with current wage, ask, market value, loyalty line, Accept / Haggle / Refuse. Screenshots at 390px.
- Tests: ask never below current wage; discount ≤ 25%; cooldown respected; refusal applies unhappy and the −1 shows in both the risk read and the real roll; "no death without push on" still passes.

## Session prompts (copy into a new session)

- "Read CLAUDE.md and PLAN-RENEWALS.md. Do step 0 only. Report the numbers; don't build."
- "Read CLAUDE.md and PLAN-RENEWALS.md. Do step N only. Run npm test, commit as marcusw, push under me."

## Step 0 results

Run 2026-10-24 (throwaway sim, deleted). Renewals always accepted; the sims use the careful policy from `tests/play.js`.

**Wages over one season** (52 weeks, 10 seeds; the newcomer works almost every day, about 71 jobs)

| Newcomer | Hired at (market) | Main at season end | Wage at season end | Market at season end | Notices per season |
| --- | --- | --- | --- | --- | --- |
| Good rookie (11, ceiling 17) | ¥550 | 17 | ¥650 | ¥900 | 2 typical, 3 max |
| Low-ceiling rookie (11, ceiling 14) | ¥550 | 14 | ¥550 | ¥700 | 1 |
| Pro (14, ceiling 16) | ¥700 | 16 | ¥700 | ¥850 | 1 |
| Starting five | – | – | – | – | 0 (at or near their ceilings) |

Example good rookie: day 8, main 13, ¥550→600 · day 65, main 15, ¥600→600 · day 121, main 17, after 25 jobs, ¥600→650.
Finding: the 25% discount cap is reached after about 25 jobs (about four months), so a ¥900 star asks about ¥650. The "never below current wage" floor often makes a notice a ¥0 raise.

**Recruit board** (5,000 recruits; 5th percentile / median / 95th percentile, min–max in brackets)

| Quality | Today | With M |
| --- | --- | --- |
| Rookie | 450/500/550 (450–600) | unchanged |
| Pro | 600/600/650 (550–700) | 600/700/800 (550–850) |
| Veteran | 650/700/700 (600–750) | 750/900/1050 (700–1100) |
| All | 500/550/700 (450–750) | 500/600/950 (450–1100) |

**Economy test** (200 seeds, 4 weeks careful)

| Scenario | Median cash | 10th / 90th percentile | Broke | Deaths per run |
| --- | --- | --- | --- | --- |
| Today | ¥10,200 | 2,750 / 21,050 | 3% | 0 |
| Renewals accepted | same (no notices fire in 4 weeks) | same | 3% | 0 |
| Renewals + hire one recruit at the M price | ¥7,150 | −350 / 16,950 | 12% | 0 |

**Proposed test bands (step 2)**
- Recruit wage test: per-quality bands: rookie 400–650, pro 500–900, veteran 650–1150 (replacing 400–800).
- Economy test: keep the current bands (all scenarios pass). Optional hiring variant: median > ¥5,000, broke < 20%.
- Open question for the owner (not re-opened here): renewals barely cost anything once the loyalty cap is reached; consider a lower cap or a slower discount before step 4.
- **Resolved 2026-10-24:** the discount now comes off the raise, not the market price (see Decisions). Example: ¥600 star, market ¥900, full discount → asks ¥800 (was ~¥650).
