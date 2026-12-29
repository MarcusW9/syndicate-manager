// How the tong stands, in four reads for Tong's front page (2026-12-28; ui/tongstand.js words them): who can go today, the
// thinnest skill, Sunday's bill, and the hall most at risk from a raid. Reads only; nothing here changes a game.
import { availability, isAway, ratedStat } from './crew.js';
import { ROLL_STATS } from './development.js';
import { billDue } from './week.js';
import { heatIn } from './heat.js';
import { defenders, defencesIn, hallShut, raidOn } from './raids.js';
import { RAID } from '../data/raids.js';

/** Everyone in the tong, each counted once: ready (can go today, as the Roster's Ready counts them), hurt, out, worn out, or kept home by something else. `strained`: how many of the ready are tired or lightly hurt. */
function people(state, ours) {
  const n = { total: ours.length, ready: 0, strained: 0, hurt: 0, out: 0, worn: 0, other: 0 };
  for (const op of ours) {
    const c = op.condition, hurt = (c.injury ?? 'healthy') !== 'healthy' || !!c.patched;
    if (availability(state, op).ok) { n.ready += 1; if (hurt || c.fatigue > 60) n.strained += 1; } else n[hurt ? 'hurt' : isAway(state, op) ? 'out' : c.fatigue > 85 ? 'worn' : 'other'] += 1;
  }
  return n;
}

/**
 * The skill a job can roll whose best fit runner is lowest: { stat, op, value, hurt }. Fit means no serious wound, out on a job or
 * not. `hurt` is { op, value } when someone better at it is laid up: the reason it is thin. Null with nobody fit.
 */
function thinnest(ours) {
  const laidUp = (op) => ['serious', 'critical'].includes(op.condition.injury) || !!op.condition.patched;
  const top = (list, stat) => list.reduce((b, op) => { const value = ratedStat(op, stat); return !b || value > b.value ? { op, value } : b; }, null);
  const fit = ours.filter((op) => !laidUp(op)), down = ours.filter(laidUp);
  if (!fit.length) return null;
  const low = ROLL_STATS.map((stat) => ({ stat, ...top(fit, stat) })).reduce((a, b) => (b.value < a.value ? b : a));
  const better = top(down, low.stat);
  return { ...low, hurt: better && better.value > low.value ? better : null };
}

/** The open hall most at risk from a raid: one with a raid coming first, then one hot enough to draw one, then the fewest runners home and defences. */
function hallAtRisk(state) {
  const read = ({ district }) => {
    const raid = raidOn(state, district), heat = heatIn(state, district);
    const coming = !!raid && raid.answer !== 'paid';
    return { district, home: defenders(state, district).length, defences: defencesIn(state, district), heat, coming, atRisk: coming || heat >= RAID.heatAt };
  };
  const rank = (h) => (h.coming ? 0 : h.atRisk ? 100 : 200) + h.home + h.defences;
  return (state.halls ?? []).filter((h) => !hallShut(state, h.district)).map(read).sort((a, b) => rank(a) - rank(b))[0] ?? null;
}

/** { people, skill, bill: { due, cash, short }, hall }: `skill` and `hall` are null when there is nothing to say. */
export function tongStand(state) {
  const ours = state.crew.filter((op) => op.condition.injury !== 'dead' && !op.freelance);
  const due = billDue(state).total;
  return { people: people(state, ours), skill: thinnest(ours), bill: { due, cash: state.cash, short: Math.max(0, due - state.cash) }, hall: hallAtRisk(state) };
}
