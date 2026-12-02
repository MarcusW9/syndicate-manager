// The job's reads of the new stats (the stat line's slice 4, 2026-12-01; the owner's six calls in drafts/PROPOSAL-stats.md section 13).
// Numbers only: the rules live in core/crew.js (Teamwork), core/mission.js (Demolitions, Awareness, Judgement) and core/autorun.js (the
// leader's calls). Every number is a first value, to be tuned by sim (docs/sims/job-stats-2026-12-01.md).

// Teamwork (reworked 2026-12-02, owner: "make it on the actual guy who is doing the thing, depending on their teamwork and those around
// them"): the roller works as a pair with the best-Teamwork crewmate beside them (core/crew.js CREW_RULES 'teamwork'), and the pair's Teamwork
// added together gives the roller the boost: a table [[min, n], ...] on that sum, the first row it reaches giving n (highest first). Not on
// side work. Both of the pair learn Teamwork on every crisis roll: `grows` when the pair lent a hand, `practice` when it did not yet (never on
// an incident: nobody learns by watching one, owner 2026-10-27). `incidents`: whether the boost counts on incident rolls too (the planner's
// incident read shares the rule through core/incidents.js handlerFor).
// History: the first rule had the crewmate alone lend +1 at their Teamwork 10, +2 at 15 (practice 0.5): over 60 seasons small crews never
// reached 10 (they start at 6-8 and gained about a point a year) and lent no hand at all; +3 Teamwork for everyone was +12% at week 52
// (docs/sims/stat-line-verdicts-2026-12-02.md). The pair at +1 from 12 lent on nearly every roll (7 hands a week; careful week-52 median
// +27%); from 14 about 3 a week; from 16 (shipped) under 1 a week, growing through the season, and with Judgement's re-aim +4.2% ±11 seed for
// seed over 40 careful seasons (the re-aim alone +3.4% ±11).
export const TEAMWORK = { lend: [[24, 2], [16, 1], [0, 0]], grows: 2, practice: 0.5, incidents: true };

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
// In a fight (2026-12-02, owner: "judgement should lead them to preroll a hit, and if it misses they would choose another one ...
// occasionally"; "the whole point of judgement is they're making a better judgement call", so the new shot is at its own full odds): a
// runner's plain attack that would miss may be read in time, and they turn to another enemy and roll at that one instead. `reaim`: the chance,
// a table [[min Judgement, chance]] (core/fight.js strike).
// Scouting a name (2026-12-02, owner: "judgement will be used for scouting other tongs, improving the accuracy"): the read remembers the
// scout's Judgement, and `scout` [[min Judgement, steps]] takes that many steps off the size of the read's error on the potential
// (core/dossier.js scoutErrorAt). The trip itself still rolls Social.
export const JUDGE = { soften: true, bar: 14, perJob: 1, blur: 0.3, clear: 16, reaim: [[16, 0.25], [13, 0.15], [10, 0.1], [6, 0.05], [0, 0]], scout: [[16, 2], [12, 1], [0, 0]] };

/** The first row of a [[min, n]] table the value reaches. */
export const byTable = (table, v) => (table.find(([min]) => (v ?? 0) >= min) ?? table.at(-1))[1];
