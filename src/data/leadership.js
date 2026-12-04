// Leaders (the stat line's slice 3, 2026-12-01; the owner's calls in drafts/PROPOSAL-stats.md section 12). Numbers only: the rules
// live in core/lead.js (on the job) and core/fight.js (in a fight). Every number is a first value, to be tuned by sim.
//
// A job may have two leaders, set on the squad board's Command strip: one **inside** (one of the inside crew) and one in **the chair**
// (the runner on overwatch with a cyberdeck). Their effects are different kinds, so they add (owner: "allowed, no bond").
// A table [[min, n], ...] reads as: the first row whose min the leader's Leadership reaches gives n (highest first).

export const LEAD = {
  // Inside: hard calls taken before calling you in (core/autorun.js leadTakes), by Leadership. Replaces the fame rule (core/lead.js crewLead).
  calls: [[18, 3], [14, 2], [10, 1], [0, 0]],
  // Inside: the steady hand. A crewmate's job roll that misses by at most steadyBy holds; this many times a job. From Leadership 10, the
  // first call's bar (owner, 2026-12-01: at any Leadership it lifted week-52 cash 14% with Joss's leader on every job; from 10, -4%).
  steady: [[16, 2], [10, 1], [0, 0]],
  steadyBy: 2,
  // Inside: Nerve for the rest of the crew in an engine-2 fight while the leader stands (core/fight.js dodgeOf).
  nerve: [[16, 2], [0, 1]],
  // Inside: morale. Crew who worked under the leader lose this share of a bad job's morale loss, and gain this much more after a good one.
  moraleLoss: 0.5,
  moraleGain: 1.5,
  // The chair: times a fight the chair re-orders a runner to cover a shot nobody answers (core/fight.js chairDirects).
  reorders: [[16, 2], [0, 1]],
  // The chair: Awareness from which it also reads the next enemy move a round early (core/fightview.js); it always sees arrivals and waves.
  peekAwareness: 14,
  // Growth from the record (core/lead.js growLeaders): points of Leadership for each job led, more if everyone came home, more again if it
  // went clean; points of Judgement for a hard call taken that held. A point costs (stat + 4) x 4.25 (core/development.js pointCost), so
  // someone who leads every week (about 2 points a job, 50 jobs) gains about +1-2 a season at Leadership 10, more while it is low.
  growth: { led: 1, home: 0.5, clean: 0.5, call: 2 },
  // Born leaders and stepping up (owner, 2026-12-02: "some base guys who start with a bit better leadership, and leadership might be randomly
  // boosted after certain missions where they've led"). Leadership grew too slowly to reach 10 from the record alone (the most-led careful
  // runner was at 8 after 161 jobs led: docs/sims/blind-stats-2026-12-02.md). `born`: a recruit is a born leader at `chance` (and the six
  // founder candidates always hold one): Leadership `min` + up to `spread` - 1, the ceiling at least `room` above it (core/recruits.js
  // bornLeader). `stepUp`: after a job they led with everyone home, the inside leader gains a whole point of Leadership at `chance`, or `hard` on
  // a job of threat `hardThreat` or more or when a hard call they took held (core/mission.js finish; a hash, so no other roll moves); it can
  // lift their ceiling by one.
  born: { chance: 1 / 6, min: 8, spread: 4, room: 3 },
  // The chance is scaled by (20 - Leadership) / 10, at most 1.5: easier low, rare near the top (core/mission.js finish).
  stepUp: { chance: 0.03, hard: 0.06, hardThreat: 4 }, // 0.15 / 0.3 at first: leaders hit 20 in two seasons (they lead 70-160 jobs a season)
  // Ageing: Leadership and Judgement lose a point at this share of the usual decline chance (core/development.js ageCrew).
  ageShare: 0.25,
};

/** The first row of a [[min, n]] table the value reaches. */
export const byLeadership = (table, v) => (table.find(([min]) => (v ?? 0) >= min) ?? table.at(-1))[1];
