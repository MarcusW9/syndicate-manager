// Sworn runners (part D4; DESIGN.md 2026-11-09): a lasting place in the tong. Not a rank or a stat:
// no bonus, no permanent raise. Eligible at 26 active weeks and 80 loyalty; the ceremony is the
// player's choice (the founders: from day one, for OATH.founderCostWeeks, 2026-12-09), costs OATH.costWeeks weeks of the runner's wage, and stays on the runner's page while they
// are eligible. One eligibility notice per runner, remembered in `op.oathNotified`; sworn is `op.sworn`
// (the day, or null) and survives loyalty falling. Rival approaches read it (core/mobility.js).

import { OATH, OATH_TEXT, fill } from '../data/oath.js';
import { recordOf } from './record.js';
import { loyaltyPoints } from './loyalty.js';
import { moveCash, money } from './money.js';
import { copyState } from './copy.js';

export const isSworn = (op) => !!op.sworn;
/** A founder (the first crew, save v109) may be sworn from day one, for a week's wage (owner, 2026-12-09). */
export const isFounder = (op) => !!op.founder;
export const oathCost = (op) => (isFounder(op) ? OATH.founderCostWeeks : OATH.costWeeks) * op.wage;

/** Could this runner be sworn today (before the cost)? */
export function oathEligible(op) {
  return !op.freelance && op.condition.injury !== 'dead' && !isSworn(op)
    && (isFounder(op) || (recordOf(op).activeWeeks >= OATH.minWeeks && loyaltyPoints(op) >= OATH.minLoyalty));
}

/** Day one: mark the founders and tell the player once that they can be sworn now. Mutates. */
export function foundersOath(state) {
  const founders = state.crew.filter((o) => !o.freelance);
  if (!founders.length) return state;
  for (const op of founders) { op.founder = true; op.oathNotified = true; }
  const handles = founders.map((o) => o.handle);
  const names = handles.length > 1 ? `${handles.slice(0, -1).join(', ')} and ${handles.at(-1)}` : handles[0];
  const costs = founders.map((o) => `${o.handle} ${money(oathCost(o))}`).join(', ');
  const vars = { names, costs };
  const at = state.inbox.findIndex((m) => m.id === 'welcome') + 1; // just under Joss's welcome, which stays first (0 when there is none)
  state.inbox.splice(at, 0, { id: `oath-founders-${state.day}`, type: 'crew', day: state.day, subject: fill(OATH_TEXT.founders.subject, vars), body: fill(OATH_TEXT.founders.body, vars), blocking: false, read: false });
  return state;
}

/** The runner's page reads this: { ok, cost, reason }. */
export function oathRead(state, op) {
  if (!oathEligible(op)) return { ok: false, cost: oathCost(op), reason: null };
  const cost = oathCost(op);
  return state.cash >= cost ? { ok: true, cost, reason: null } : { ok: false, cost, reason: `Needs ${money(cost)} in cash.` };
}

/** Sunday: one notice, once per runner, the first week they are eligible. At most one notice a week. Mutates. */
export function weeklyOath(state) {
  const op = state.crew.find((o) => oathEligible(o) && !o.oathNotified);
  if (!op) return;
  op.oathNotified = true;
  const vars = { op: op.handle, weeks: String(recordOf(op).activeWeeks), cost: money(oathCost(op)) };
  state.inbox.unshift({ id: `oath-ready-${op.id}-${state.day}`, type: 'crew', day: state.day, subject: fill(OATH_TEXT.ready.subject, vars), body: fill(OATH_TEXT.ready.body, vars), blocking: false, read: false });
}

/** Hold the ceremony: eligibility and cash are checked again. Returns the new state, or prev if it can't be done. */
export function swearIn(prev, opId) {
  const op = prev.crew.find((o) => o.id === opId);
  if (!op || !oathRead(prev, op).ok) return prev;
  const state = copyState(prev);
  const sworn = state.crew.find((o) => o.id === opId);
  const cost = oathCost(sworn);
  moveCash(state, -cost, `${sworn.handle} sworn in`);
  sworn.sworn = state.day;
  sworn.oathNotified = true;
  sworn.history.push(fill(OATH_TEXT.history, { day: state.day }));
  const vars = { op: sworn.handle, cost: money(cost) };
  state.inbox.unshift({ id: `oath-${sworn.id}-${state.day}`, type: 'crew', day: state.day, subject: fill(OATH_TEXT.sworn.subject, vars), body: fill(OATH_TEXT.sworn.body, vars), blocking: false, read: false });
  return state;
}
