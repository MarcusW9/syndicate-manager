// The Nines between journeys (2026-12-28, drafts/PLAN-the-nines.md; content in data/ninesWatch.js). Pure logic.
//
// Keep order: up to two runners stay in the Nines for as long as the player likes. Each day one roll decides the line they send back: a good
// day pays a little (or, now and then, somebody gives them a Standard piece), a bad one pays nothing, and the worst is a light wound for
// someone who was fit. They grow a little, as on a security post. It never calls, never stops by itself and never needs an answer; the pay
// comes on Sunday with the posts'. What it costs is the runners: they can't be sent on anything else until they are brought home.
//
// It is open from the first day, as the journey there is (data/expeditions.js EXPEDITION_PLACES; owner, 2026-12-29). Auntie Fung's message only points it out.
//
// `mood` is how the Nines feels about the player (core/ninesMood.js): it drifts to the middle every day, and a good day here lifts it.
//
// `state.nines` = { asked, crewIds, log, grew, owed, mood }. Randomness: hashRng from the seed and the day.

import { WATCH, WATCH_LINES, WATCH_MAIL } from '../data/ninesWatch.js';
import { MOOD } from '../data/ninesMood.js';
import { drifted, feel, moodOf } from './ninesMood.js';
import { hashRng, d20, pick } from './rng.js';
import { availability, crewRoll, wound } from './crew.js';
import { successChance, riskLabel } from './risk.js';
import { growAway, risesText } from './development.js';
import { trainerRate } from './seats.js';
import { capLog } from './advlog.js';
import { noteInjury } from './earned.js';
import { makeItem, itemName } from './gear.js';
import { typeAt } from './loot.js';
import { moveCash, money } from './money.js';
import { copyState } from './copy.js';

export const newNines = () => ({ asked: false, crewIds: [], log: [], grew: [], owed: 0, mood: 0 });
export const ninesOf = (state) => state.nines ?? newNines();
const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);
/** A piece of gear, mid-sentence: "a pistol", "some reflex wiring". */
const thing = (item) => { const n = itemName(item).toLowerCase(); return `${/wiring$/.test(n) ? 'some' : /^[aeiou]/.test(n) ? 'an' : 'a'} ${n}`; };
const crewThere = (state) => ninesOf(state).crewIds.map((id) => state.crew.find((o) => o.id === id)).filter((o) => o && o.condition.injury !== 'dead');
/** Can this runner be there tomorrow: free now, or there already. */
export const canWatch = (state, op) => !!op && !op.freelance && (ninesOf(state).crewIds.includes(op.id) || availability(state, op).ok);

/** The odds of a good day for these runners, over the stats the days take in turn: { chance, risk, reads }, or null for nobody. */
export function watchOdds(state, crewIds) {
  const crew = crewIds.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean);
  if (!crew.length) return null;
  const reads = WATCH.stats.map((stat) => ({ stat, ...rollOn(crew, stat) }));
  const chance = reads.reduce((n, r) => n + successChance(r.value, WATCH.difficulty), 0) / reads.length;
  return { chance, risk: riskLabel(chance), reads };
}
const rollOn = (crew, stat) => crewRoll(crew, stat, { recommended: 1, job: { side: true, solo: crew.length === 1, district: 'oldTown' } });

/** Who keeps order from now on: anyone left out comes home today, anyone new goes. An empty list brings everyone home. Returns a new state. */
export function setWatch(prev, crewIds) {
  const now = ninesOf(prev);
  if (crewIds.length > WATCH.slots || new Set(crewIds).size !== crewIds.length) return prev;
  if (!crewIds.every((id) => canWatch(prev, prev.crew.find((o) => o.id === id)))) return prev;
  if (crewIds.length === now.crewIds.length && crewIds.every((id) => now.crewIds.includes(id))) return prev;
  const state = copyState(prev);
  const n = state.nines;
  for (const id of n.crewIds) if (!crewIds.includes(id)) { const op = state.crew.find((o) => o.id === id); if (op) op.condition.awayUntil = state.day; }
  n.crewIds = [...crewIds];
  hold(state);
  return state;
}

/** Out for as long as they are there: always a day past tomorrow, so nothing takes them for home overnight. */
function hold(state) { for (const op of crewThere(state)) op.condition.awayUntil = state.day + 2; }

/** Daily (time.js, after posts): Auntie Fung's one message, then the day of whoever is there. Mutates. */
export function tickNines(state) {
  const n = (state.nines ??= newNines());
  if (!n.asked && state.day >= WATCH.asks) { n.asked = true; if (!n.crewIds.length) ask(state); } // no need once somebody is there
  n.mood = drifted(moodOf(state));
  n.crewIds = crewThere(state).map((o) => o.id);
  const crew = crewThere(state);
  if (crew.length) playDay(state, n, crew);
}

function ask(state) {
  state.inbox.unshift({ id: `nines-ask-${state.day}`, type: 'job', kind: 'nines', day: state.day, subject: WATCH_MAIL.subject, body: WATCH_MAIL.body, payload: { tab: 'side' }, blocking: false, read: false });
}

function playDay(state, n, crew) {
  const stat = WATCH.stats[state.day % WATCH.stats.length];
  const rng = hashRng(state.seed, 'nines', state.day);
  const roll = rollOn(crew, stat), die = d20(rng);
  hold(state);
  for (const op of crew) {
    growAway(state, op, crew, stat, WATCH.xpPerDay, trainerRate(state), n.grew, 'keeping order in the Nines');
    op.condition.fatigue = Math.min(100, op.condition.fatigue + WATCH.fatiguePerDay);
    (op.track ??= {}).lastWorked = state.day; // it is work: no rest for Burned Out
  }
  const write = (tone, list, vars = {}, after = '') => { n.log.push({ day: state.day, tone, text: fill(pick(rng, list), { who: roll.op.handle, ...vars }) + after }); capLog(n.log); };
  if (die === 1 && roll.op.condition.injury === 'healthy') { // never anyone already hurt: a second wound could be a serious one
    wound(roll.op, 'light');
    noteInjury(state, roll.op, 'light');
    write('warn', WATCH_LINES.hurt, {}, ` ${roll.op.handle}: light injury.`);
    return;
  }
  if (die + roll.value < 10 + WATCH.difficulty) { write('plain', WATCH_LINES.bad); return; }
  feel(state, MOOD.watch);
  if (rng() < WATCH.findChance) {
    const item = makeItem(state, typeAt('standard', rng()), 'standard');
    item.unseen = true;
    item.from = 'the Nines';
    (state.stash ??= []).push(item);
    write('good', WATCH_LINES.find, { item: thing(item) });
    return;
  }
  const pay = WATCH.pay * crew.length;
  n.owed += pay;
  write('good', WATCH_LINES.good, {}, ` +${money(pay)}.`);
}

/** Sunday, with the posts (time.js settleWeek): what the good days earned, and who grew. Returns { total, lines }. Mutates. */
export function payNines(state) {
  const n = ninesOf(state), total = n.owed, lines = [];
  if (total) lines.push(`Keeping order in the Nines ${money(total)}.`);
  const grew = n.grew.filter((r) => state.crew.some((o) => o.id === r.opId));
  if (grew.length) lines.push(`Improved in the Nines: ${risesText(grew)}.`);
  moveCash(state, total, 'Keeping order in the Nines');
  if (state.nines) { n.owed = 0; n.grew = []; }
  return { total, lines };
}
