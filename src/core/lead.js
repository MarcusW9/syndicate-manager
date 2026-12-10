// Leaders (the stat line's slice 3, 2026-12-01; the owner's calls in drafts/PROPOSAL-stats.md section 12; numbers in data/leadership.js).
// A job may have two: one inside (one of the inside crew) and one in the chair (the runner on overwatch with a cyberdeck), set on the
// squad board's Command strip. The inside leader takes hard calls before calling you in (by Leadership), steadies a near-miss and keeps
// the crew's morale; both lend the crew their effects in a fight (core/fight.js). Pure logic.
//
// Before slice 3 the lead was automatic: the best Respected-or-better runner inside took one risky call (DESIGN.md 2026-11-04). That
// rule is retired for our crews; `crewLead` stays only for the other tongs' read of a crew (core/dossier.js).

import { fameOf, fameName } from './fame.js';
import { LEAD, byLeadership } from '../data/leadership.js';

export const LEAD_FAME = ['respected', 'elite', 'legend'];
export const LEAD_CALLS = 1;

/** The other tongs' read of a crew's lead (core/dossier.js): the best-rated Respected-or-above runner, or null. Not our crews' leader. */
export function crewLead(ops) {
  const rated = ops.filter((op) => op && LEAD_FAME.includes(fameOf(op)));
  if (!rated.length) return null;
  const rank = (op) => LEAD_FAME.indexOf(fameOf(op)) * 1000 + (op.standing ?? 0);
  const op = [...rated].sort((a, b) => rank(b) - rank(a))[0];
  return { id: op.id, handle: op.handle, fame: fameName(fameOf(op)), calls: LEAD_CALLS };
}

const lv = (op) => op?.stats?.leadership ?? 0;
/** Hard calls an inside leader takes before calling you in. */
export const callsFor = (op) => byLeadership(LEAD.calls, lv(op));
/** Near-misses an inside leader steadies a job. */
export const steadiesFor = (op) => byLeadership(LEAD.steady, lv(op));
/** Nerve the rest of the crew gain in a fight while an inside leader stands. */
export const nerveFor = (op) => byLeadership(LEAD.nerve, lv(op));
/** Times a fight the chair re-orders a runner to cover an open shot. */
export const reordersFor = (op) => byLeadership(LEAD.reorders, lv(op));
/** Does the chair also read the next enemy move a round early? */
export const chairPeeks = (op) => (op?.stats?.awareness ?? 0) >= LEAD.peekAwareness;

/**
 * The run's leaders, as startMission stores them: am.leaders { inside: id|null, chair: id|null }, and am.lead (the calls the inside
 * leader has left, read by core/autorun.js leadTakes) and am.steady (near-misses left). The inside leader must be inside; the chair must
 * be on overwatch with a cyberdeck. Anything else is dropped. Returns { leaders, lead, steady }.
 */
export function leadersFor(ops, { inside = null, chair = null, crewIds = [], overwatch = null } = {}) {
  const byId = (id) => ops.find((o) => o?.id === id) ?? null;
  const inOp = inside && crewIds.includes(inside) ? byId(inside) : null;
  const chOp = chair && overwatch?.id === chair && overwatch.kit === 'deck' ? byId(chair) : null;
  return {
    leaders: { inside: inOp?.id ?? null, chair: chOp?.id ?? null },
    lead: inOp && callsFor(inOp) > 0 ? { id: inOp.id, handle: inOp.handle, calls: callsFor(inOp), leadership: lv(inOp) } : null,
    steady: inOp ? steadiesFor(inOp) : 0,
  };
}

/**
 * The leaders as a fight takes them (core/fight.js buildFight's `lead`; the run, core/runfight.js, and the plan's read, core/squad.js, both
 * come through here, so shown is used): the inside leader if they are in the fight, with the Nerve they lend; the chair (on overwatch, out of
 * the fight, not at death's door) with the times it may re-order a runner and whether it reads the next move early. null: nobody leads.
 */
export function fightLeadOf(insideOp, chairOp, able) {
  const ins = insideOp && able.some((o) => o.id === insideOp.id) ? insideOp : null;
  const ch = chairOp && chairOp.condition?.injury !== 'critical' && !able.some((o) => o.id === chairOp.id) ? chairOp : null;
  if (!ins && !ch) return null;
  return {
    inside: ins ? ins.id : null, nerve: ins ? nerveFor(ins) : 0,
    chair: ch ? { id: ch.id, handle: ch.handle, left: reordersFor(ch), peek: chairPeeks(ch) } : null,
  };
}

/** The best leader for a crew Joss picks: the highest Leadership inside (leading costs nothing), and the chair if overwatch has a deck. */
export function pickLeaders(ops, crewIds, overwatch) {
  const inside = crewIds.map((id) => ops.find((o) => o?.id === id)).filter(Boolean).sort((a, b) => lv(b) - lv(a))[0];
  return { inside: inside?.id ?? null, chair: overwatch?.kit === 'deck' ? overwatch.id ?? null : null };
}

/** What each leader will do, in words, for the board's Command strip and the plan (the shown side of the rules here and in core/fight.js). */
export function leaderRead(ops, { inside = null, chair = null } = {}) {
  const byId = (id) => ops.find((o) => o?.id === id) ?? null;
  const out = [];
  const i = byId(inside);
  if (i) {
    const calls = callsFor(i); const st = steadiesFor(i); const nv = nerveFor(i);
    out.push({ at: 'inside', id: i.id, handle: i.handle, leadership: lv(i), lines: [
      `while ${i.handle} is on their feet, everyone gets +${nv} Nerve in fights`,
      "the crew's morale won't break",
      // The steady hand and the calls both start at Leadership 10 (owner, 2026-12-01).
      ...(st ? [`steadies ${st === 1 ? 'one near-miss' : `${st} near-misses`} on the job`] : []),
      ...(calls ? [`takes ${calls} hard ${calls === 1 ? 'call' : 'calls'} before calling you`] : []),
    // What Leadership 10 adds, apart from what they do now (2026-12-04: shown behind Change, not on the strip).
    ], next: calls ? null : 'from Leadership 10: steadies a near-miss and takes a hard call' });
  }
  const c = byId(chair);
  if (c) {
    const n = reordersFor(c);
    out.push({ at: 'chair', id: c.id, handle: c.handle, leadership: lv(c), lines: [
      `sees waves before they come${chairPeeks(c) ? ', and the next enemy move a round early' : ''}`,
      `moves a runner to cover an open shot ${n === 1 ? 'once' : `${n} times`} a fight`,
      'a radio call that gets through cuts the link for the round',
    ] });
  }
  return out;
}
