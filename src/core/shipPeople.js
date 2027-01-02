// Who a journey meets aboard the Lucky Tide, and what the water costs them (2026-12-31, drafts/PLAN-the-lucky-tide.md step 3; numbers and lines in
// data/shipPeople.js). Pure logic; core/expeditions.js plays the days. The same shape as the Nines' gangs and neighbours (core/ninesMood.js), without a mood.
//
// `e.meets`: { day: 'toll' | 'favour' | 'door' }, settled when the journey sets out, so never two on a day. A toll is one of the small fights; a favour or
// a stuck door takes a day between fights, never the one before the big fight. The evening before, the player may say what to do (`e.answers[day]`). Left
// alone the crew fights, helps and forces the door; they never pay unasked.
//
// What a favour and a door are worth depends on where they are standing. In the holds at low water (`wet`) every day costs fatigue (WADE), and `e.rise`
// says how the water stands: -1 held back by a neighbour, 0, or 1 once it has gained on them. Anywhere else it is dry: the neighbour keeps one wrecker
// out of the next fight instead, and a door can only be forced, so nothing is asked.

import { FAVOURS, TOLL, WADE } from '../data/shipPeople.js';
import { BAY, DECK, FORE, aboard, foundOf, heightAt, tideOf, wayOf } from './luckyTide.js';
import { copyState } from './copy.js';
import { hashRng } from './rng.js';

/** What a journey meets, by day. `days`: its fights' days, the big one last. */
export function meetsFor(seed, id, days) {
  const roll = hashRng('ship-meets', seed, id), take = (list) => list.splice(Math.floor(roll() * list.length), 1)[0], free = [];
  for (let d = 2; d < days.at(-1) - 1; d++) if (!days.includes(d)) free.push(d);
  const meets = { [take(days.slice(0, -1))]: 'toll' };
  for (const kind of roll() < 0.5 ? ['favour', 'door'] : ['door', 'favour']) if (free.length) meets[take(free)] = kind;
  return meets;
}

export const riseOf = (e) => e.rise ?? 0;
const cost = (rise) => WADE[Math.max(-1, Math.min(1, rise)) + 1];
/** Do they spend this day in the water? Low water, down in the holds, once they are inside. */
export function wetOn(seed, e, day, found) {
  const last = e.fights.at(-1).day;
  if (tideOf(seed, e) !== 'low' || day < 2 || day > last) return false;
  const { points, stops } = wayOf(seed, e, day, found);
  return -heightAt(points, day === last ? (FORE - 2) * BAY : stops[day].to) < DECK / 2; // the big fight's day ends on the open deck: where they are before the last stairs
}
/** What tomorrow's wading costs each runner in fatigue, by the way they mean to go, or by `turn`; null if they stay dry. */
export function wadeAhead(state, e, turn = null) {
  const day = state.day - e.startDay + 1, on = turn ? { ...e, turns: { ...e.turns, [day]: turn } } : e;
  return aboard(e) && !e.waiting && wetOn(state.seed, on, day, foundOf(state)) ? cost(riseOf(e)) : null;
}

/** What they can do about it, the one they do by themselves first. A door on a dry deck can only be forced. */
function choicesFor(state, e, kind, wet) {
  if (kind === 'toll') return [{ id: 'fight' }, { id: 'pay', toll: TOLL, short: state.cash < TOLL }];
  if (kind === 'favour') return [{ id: 'help', wet, from: cost(riseOf(e)), to: cost(riseOf(e) - 1) }, { id: 'on' }];
  return [{ id: 'force', wet, from: cost(riseOf(e)), to: cost(riseOf(e) + 1) }, ...(wet ? [{ id: 'blow' }] : [])];
}
const favourOn = (seed, e, wet) => { const all = FAVOURS[wet ? 'wet' : 'dry']; return all[Math.floor(hashRng('ship-favour', seed, e.id)() * all.length)]; };
const fit = (state, e) => e.crewIds.some((id) => { const c = state.crew.find((o) => o.id === id)?.condition; return c && ['healthy', 'light'].includes(c.injury) && !c.patched; });

/** Whoever or whatever is in their way on a day: { kind, wet, choices, favour }, or null. */
function meetOn(state, e, day) {
  const kind = aboard(e) ? e.meets?.[day] : null;
  if (!kind || !fit(state, e) || (kind === 'toll' && !e.fights.some((f) => f.day === day && !f.done))) return null;
  const wet = wetOn(state.seed, e, day, foundOf(state));
  return { kind, wet, choices: choicesFor(state, e, kind, wet), favour: kind === 'favour' ? favourOn(state.seed, e, wet) : null };
}
/** Tomorrow's, for the page: { day, kind, wet, choices, favour, chosen: id or null }, or null. */
export function shipMeeting(state, e) {
  if (e.waiting) return null;
  const day = state.day - e.startDay + 1, m = meetOn(state, e, day), said = e.answers?.[day];
  return m && { day, ...m, chosen: m.choices.length > 1 && m.choices.some((c) => c.id === said && !c.short) ? said : null };
}
/** Say what to do about it; the same again leaves it to them. Returns a new state. */
export function answerShip(prev, id, choice) {
  const at = (s) => s.expeditions?.active.find((x) => x.id === id), now = at(prev) && shipMeeting(prev, at(prev));
  if (!now || now.choices.length < 2 || !now.choices.some((c) => c.id === choice && !c.short)) return prev;
  const state = copyState(prev), e = at(state);
  e.answers = { ...(e.answers ?? {}) };
  if (now.chosen === choice) delete e.answers[now.day]; else e.answers[now.day] = choice;
  return state;
}

/**
 * The day's meeting as it goes, and the wading, once the turning is settled (core/luckyTide.js sail): what was said if it can still be done, or their own
 * way. The water moves first, so a day spent on a door is already the deeper one. Returns { kind, wet, id, favour }, or null. Mutates.
 */
export function shipDay(state, e, day, crew) {
  if (!aboard(e)) return null;
  const m = meetOn(state, e, day), said = e.answers?.[day], id = m && (m.choices.find((c) => c.id === said && !c.short) ?? m.choices[0]).id;
  const by = !m?.wet ? 0 : id === 'help' ? -1 : id === 'force' ? 1 : 0;
  if (by) e.rise = Math.max(-1, Math.min(1, riseOf(e) + by));
  if (wetOn(state.seed, e, day, foundOf(state))) for (const op of crew) op.condition.fatigue = Math.min(100, op.condition.fatigue + cost(riseOf(e)));
  if (!m) return null;
  e.met = { ...(e.met ?? {}), [day]: { kind: m.kind, wet: m.wet, id } }; // for the stage to show (ui/luckyTide.js)
  return { ...e.met[day], favour: m.favour };
}
