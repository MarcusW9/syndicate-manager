// How the Nines feels about the player, and what a journey can do about whoever it meets there (2026-12-29, drafts/PLAN-the-nines.md step 3;
// numbers and lines in data/ninesMood.js). Pure logic. core/expeditions.js plays the days, core/nines.js the drift.
//
// `state.nines.mood`: one number, -10 to 10, read as three words. A journey there has one gang in place of a small fight (`fight.gang`) and one
// neighbour with a favour to ask (`e.favour`), both settled when it sets out. Where the day starts at a crossing they are down the way the crew would take by
// themselves, so another turning goes round them. The evening before, the player may say what to do (`e.answers[day]`); left alone the crew
// does the favour, takes the back way if the neighbours show them one, and otherwise fights. They never pay unasked.

import { MOOD, GANG, FAVOUR, HELPERS, NEIGHBOURS } from '../data/ninesMood.js';
import { SHOP_TALK, TALK } from '../data/ninesTalk.js';
import { STAT_INFO } from '../data/stats.js';
import { crewRoll, isPatched } from './crew.js';
import { inMaze, crossingOn } from './ninesMaze.js';
import { successChance } from './risk.js';
import { hashRng } from './rng.js';
import { copyState } from './copy.js';

export const moodOf = (state) => state.nines?.mood ?? 0;
export const wordOf = (mood) => (mood >= MOOD.word ? 'side' : mood <= -MOOD.word ? 'against' : 'stranger');
/** The mood some days from now if nothing happens. */
export const drifted = (mood, days = 1) => (mood < 0 ? -1 : 1) * Math.max(0, Math.abs(mood) - MOOD.drift * days) || 0;
/** The word for how they feel, now or some days on. */
export const moodWord = (state, days = 0) => wordOf(drifted(moodOf(state), days));
/** Change how they feel. Returns the new word if it changed to one of the outer two, or null. Mutates. */
export function feel(state, by) {
  const was = moodWord(state);
  state.nines.mood = Math.max(-MOOD.max, Math.min(MOOD.max, moodOf(state) + by));
  const now = moodWord(state);
  return now !== was && now !== 'stranger' ? now : null;
}

const fit = (state, e) => e.crewIds.map((id) => state.crew.find((o) => o.id === id)).filter((o) => o && ['healthy', 'light'].includes(o.condition.injury) && !isPatched(o));
const rollOn = (crew, stat) => crewRoll(crew, stat, { recommended: 2, job: { side: true, solo: crew.length === 1, district: 'oldTown' } });
export const favourRoll = (crew) => rollOn(crew, FAVOUR.stat);
export const slipRoll = (crew) => rollOn(crew, 'stealth');

/**
 * What somebody says as the crew comes by, or null. `room`: the shop's id; a wall or a crossing has no words of its own, so whoever stands there says one of
 * anybody's. The same for a place each time it is looked at, and never the same words from one of anybody's in two bays running. `heard`: what has been said
 * to them already, the latest last, for a crew that keeps coming by (ui/ninesMaze.js, exploring): then it is something they have not heard, or not for longest.
 */
export function shopTalk(seed, e, bay, floor, room, word, heard = []) {
  const roll = (k) => hashRng('nines-talk', seed, e.id, k, bay, floor, ...(heard.length ? [heard.length] : []))(), own = SHOP_TALK[room]?.[word];
  if (roll('any') < 0.2) return null;
  const mine = own && roll('own') < 0.75, lines = mine ? own : TALK[word];
  const from = Math.floor((mine ? hashRng('nines-talk', seed, e.id, 'line', bay, floor)() : hashRng('nines-talk', seed, e.id)()) * 100) + (mine ? 0 : bay);
  return lines.map((_, i) => lines[(from + i) % lines.length]).reduce((a, b) => (heard.lastIndexOf(b) < heard.lastIndexOf(a) ? b : a));
}

/** Whoever has something for them on a day: { kind: 'gang'|'favour', where: the turning they are down or null, met }, or null. */
export function meetingOn(seed, e, day) {
  const kind = !inMaze(e) ? null : e.fights.some((f) => f.day === day && f.gang && !f.done) ? 'gang' : e.favour?.day === day ? 'favour' : null;
  if (!kind) return null;
  const crossing = crossingOn(seed, e, day);
  return { kind, where: crossing?.own ?? null, met: !crossing || crossing.taken === crossing.own };
}

/** What the gang asks of this crew. */
export function tollOf(state, e, word = moodWord(state)) {
  const talk = rollOn(fit(state, e), 'social')?.value ?? 0;
  return (word === 'against' ? GANG.against : GANG.toll) - (talk >= GANG.talker ? GANG.talk : 0);
}

/** What they can do about it, the one they do by themselves first: [{ id, ...what the screen says about it }]. */
export function choicesFor(state, e, kind, word) {
  if (kind === 'favour') return [{ id: 'help' }, { id: 'on' }];
  const toll = tollOf(state, e, word), slip = slipRoll(fit(state, e));
  const fight = [{ id: 'fight' }, { id: 'give' }], pay = { id: 'pay', toll, short: state.cash < toll };
  if (word === 'side') return [{ id: 'back' }, ...fight, pay];
  if (word === 'against') return [...fight, pay];
  return [...fight, pay, { id: 'slip', who: slip?.op.handle, chance: slip ? successChance(slip.value, GANG.slip) : 0 }, { id: 'smash' }];
}

/** Tomorrow's, for the page: { day, kind, where, met, choices, chosen: id or null }, or null. */
export function meetingAhead(state, e) {
  if (!inMaze(e) || e.waiting) return null;
  const day = state.day - e.startDay + 1, m = meetingOn(state.seed, e, day);
  if (!m || !fit(state, e).length) return null;
  const choices = choicesFor(state, e, m.kind, moodWord(state)), said = e.answers?.[day];
  return { day, ...m, choices, chosen: choices.some((c) => c.id === said && !c.short) ? said : null };
}

/** Say what to do about it; the same again leaves it to them. Returns a new state. */
export function answerMeeting(prev, id, choice) {
  const at = (s) => s.expeditions?.active.find((x) => x.id === id);
  const now = at(prev) && meetingAhead(prev, at(prev));
  if (!now?.met || !now.choices.some((c) => c.id === choice && !c.short)) return prev;
  const state = copyState(prev), e = at(state);
  e.answers = { ...(e.answers ?? {}) };
  if (now.chosen === choice) delete e.answers[now.day]; else e.answers[now.day] = choice;
  return state;
}

/** Last night's word, which is what the page showed: today's drift taken back. */
export const lastWord = (state) => { const m = moodOf(state); return wordOf(m + Math.sign(m) * MOOD.drift); };
/** What they do on the day: what was said if it can still be done, or their own way, by last night's word. */
export function answerFor(state, e, kind, day) {
  const choices = choicesFor(state, e, kind, lastWord(state)), said = e.answers?.[day];
  return choices.find((c) => c.id === said && !c.short) ?? choices[0];
}

const people = new Map(NEIGHBOURS.map((n) => [n.id, {
  ...n, name: n.handle, role: 'driver', traits: [], gear: {}, history: [], potential: {}, progress: {},
  stats: Object.fromEntries(Object.keys(STAT_INFO).map((k) => [k, HELPERS.stats])), condition: { injury: 'healthy', fatigue: 0, morale: 70 },
}]));
/** One of the neighbours by id, for a face and a name (ui/watch.js), or null. */
export const neighbour = (id) => people.get(id) ?? null;
/** The ones who come down to this journey's big fight. */
export function helpersFor(seed, e) {
  const roll = hashRng('neighbours', seed, e.id), left = [...people.values()];
  return Array.from({ length: HELPERS.count }, () => left.splice(Math.floor(roll() * left.length), 1)[0]);
}
