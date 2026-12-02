// The job's reads of the new stats (the stat line's slice 4, 2026-12-01; the owner's six calls in drafts/PROPOSAL-stats.md section 13).
// Numbers only: the rules live in core/crew.js (Teamwork), core/mission.js (Demolitions, Awareness, Judgement) and core/autorun.js (the
// leader's calls). Every number is a first value, to be tuned by sim (docs/sims/job-stats-2026-12-01.md).

// Teamwork: the best-Teamwork crewmate beside the roller lends a hand on a job roll (core/crew.js CREW_RULES 'teamwork'), not on side work.
// A table [[min, n], ...]: the first row whose min their Teamwork reaches gives n (highest first). The crewmate with the best Teamwork beside
// the roller learns Teamwork on every crisis roll: `grows` when they lent a hand, `practice` when they are not good enough to yet (never on
// an incident: nobody learns by watching one, owner 2026-10-27), so a crew grows into it. `incidents`: whether the hand is lent on incident rolls too (the planner's incident read shares
// the rule through core/incidents.js handlerFor). First values +1 at 8 and +2 at 14 lifted Joss's careful strategy 12% at week 52: starting
// crews often have an 8 (Teamwork starts at Nerve and Social's average less 2). At 10 with no practice nobody ever reached it; practice at 2
// a roll reached it fast (+21%); at 0.5 the whole slice is +5% over 60 seasons (docs/sims/job-stats-2026-12-01.md).
export const TEAMWORK = { lend: [[15, 2], [10, 1], [0, 0]], grows: 2, practice: 0.5, incidents: true };

// Demolitions: a crisis choice that rolls Demolitions needs breaching charges (data/gear.js GEAR.charges) on someone inside, who throws
// them. Each throw puts the alarm up by `alert` (it can tip the job into the alert call-in), and a job that used charges draws `heat` more
// heat, once. No friendly fire.
export const CHARGES = { alert: 1, heat: 1 };

// Awareness: when a twist hits, the inside crew's best Awareness rolls against the job's usual difficulty (core/risk.js rollTarget, plus `bar`
// and the alert). A good roll spots it coming: every roll on that twist is `ease` easier (one step cheaper). The roll is a hash, so no other
// moves. `ease` 2 lifted the fame sim's week-52 cash 12-16% however rare the spot was (`bar` 4 or 6): the careful player stops walking away
// from twists at +2. At 1 the whole slice is -3% (docs/sims/job-stats-2026-12-01.md).
export const AWARE = { ease: 1, bar: 0 };

// Judgement: when a crisis roll fails and would hurt someone, the roller's Judgement rolls (d20 + Judgement) against 10 + `bar`; if it holds, the
// injury lands one grade softer (critical to serious, serious to light, light to none), at most `perJob` times a job. A hash, so no other
// roll moves. First built against the roll's own difficulty, every time: rookie jobs roll at 4-8, so most injuries softened and week-26 cash
// rose 20-30% (docs/sims/job-stats-2026-12-01.md); a fixed bar makes it Judgement's (about 1 in 5 at a starting 7, 1 in 2 at 14).
// A leader's hard calls (core/autorun.js leadTakes) follow their Judgement, not the run's orders: they weigh each option by the Steady
// orders' prices, but read its odds off by up to `blur` (either way) at Judgement 1, and exactly from `clear`.
export const JUDGE = { soften: true, bar: 14, perJob: 1, blur: 0.3, clear: 16 };

/** The first row of a [[min, n]] table the value reaches. */
export const byTable = (table, v) => (table.find(([min]) => (v ?? 0) >= min) ?? table.at(-1))[1];
