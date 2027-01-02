// Exploring the Nines (2026-12-31, drafts/PLAN-the-nines.md "The long way in"; content and numbers in data/ninesRun.js). Pure logic.
//
// Up to three runners go in and keep going, a little deeper every day, until the player calls them home or their orders turn them back. Each day
// one roll decides it: on a good day every runner there finds something, on a bad one nobody does, and a low die hurts someone. Deeper in, finds are
// worth more and the days are harder. They carry it all until they are home. It never asks for anything, and game days are the only clock.
//
// Nothing there is worse than a light injury: whoever is hurt again before the first one heals is not hurt worse, but the crew is driven out and drops half.
// They learn as they go, a rookie faster beside a veteran (core/development.js mentorsOf). It took the place of keeping order (2026-12-28).
//
// `state.nines` = { asked, mood, crewIds, since, back, bag: { cash, things: [{ name, value }], items, word, lead }, log, grew, last }.
// `mood`: how the Nines feels about the player (core/ninesMood.js). `last`: { crewIds, back, text }, for sending the same runners again and what came of it.
// `log`: [{ day, tone, text, who, got }], `who` the runner it happened to and `got` the day's finds in words (both since 2027-01-01).
// Randomness: hashRng from the seed and the day.

import { RUN, ZONES, BACKS, RUN_LINES, LINE_ROOMS, RUN_MAIL } from '../data/ninesRun.js';
import { MOOD } from '../data/ninesMood.js';
import { NAMES } from '../config/names.js';
import { EXPEDITION_DISTRICTS } from '../data/expeditions.js';
import { feel, drifted, moodOf } from './ninesMood.js';
import { hashRng, d20, pick } from './rng.js';
import { availability, crewRoll, wound } from './crew.js';
import { successChance, riskLabel } from './risk.js';
import { growAway, risesText } from './development.js';
import { trainerRate } from './seats.js';
import { capLog } from './advlog.js';
import { noteInjury } from './earned.js';
import { makeItem, itemName } from './gear.js';
import { typeAt } from './loot.js';
import { generateRecruit, LEAD_DAYS } from './recruits.js';
import { INTEL_DAYS, INTEL_BONUS } from './sidetasks.js';
import { moveCash, money } from './money.js';
import { copyState } from './copy.js';

const emptyBag = () => ({ cash: 0, things: [], items: [], word: null, lead: false });
export const newNines = () => ({ asked: false, mood: 0, crewIds: [], since: 0, back: Object.keys(BACKS)[0], bag: emptyBag(), log: [], grew: [], last: null });
export const ninesOf = (state) => state.nines ?? newNines();
const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);
/** A piece of gear, mid-sentence: "a pistol", "some reflex wiring". */
const thing = (item) => { const n = itemName(item).toLowerCase(); return `${/wiring$/.test(n) ? 'some' : /^[aeiou]/.test(n) ? 'an' : 'a'} ${n}`; };
const list = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}` : xs[0] ?? '');
const crewOf = (state, ids) => ids.map((id) => state.crew.find((o) => o.id === id)).filter((o) => o && o.condition.injury !== 'dead');
const placeText = (district) => NAMES.districtsInText?.[district] ?? NAMES.districts[district];

/** Can this runner go in today? */
export const canExplore = (state, op) => !!op && !op.freelance && availability(state, op).ok;
/** The day of the run: 0 on the day they set out. */
export const dayIn = (state) => { const n = ninesOf(state); return n.crewIds.length ? state.day - n.since : 0; };
/** Where that day is spent. */
export const zoneOn = (day) => ZONES.findLast((z) => z.from <= day) ?? ZONES[0];
/** The zone (its id) of the day before, on the day they reach a new one; any other day null. */
export const cameFrom = (day) => { const was = zoneOn(day - 1); return was === zoneOn(day) ? null : was.id; };
/**
 * What today brought, for the picture of it (ui/ninesRun.js): { who: an id, tone, got: 'a sidearm and ¥110' or null, room: one of data/ninesMaze.js or null,
 * fight: 'won', 'lost' or null }, or null where the log has nothing from today. A day whose line has collectors in it is a scuffle; its result is the day's.
 */
export function newsOf(state) {
  const l = ninesOf(state).log.at(-1);
  if (!l?.who || l.day !== state.day) return null;
  const fight = !/collectors?\b/i.test(l.text) ? null : l.tone === 'warn' ? 'lost' : l.tone === 'good' ? 'won' : null;
  return { who: l.who, tone: l.tone, got: l.got ?? null, room: LINE_ROOMS.find(([words]) => l.text.includes(words))?.[1] ?? null, fight };
}
/** How much room their bags have, and how much of it is used. */
export const bagRoom = (n) => ({ used: n.bag.things.length + n.bag.items.length, of: n.crewIds.length * RUN.bag });
export const bagWorth = (bag) => bag.cash + bag.things.reduce((sum, x) => sum + x.value, 0);

const rollOn = (crew, stat) => crewRoll(crew, stat, { recommended: 1, job: { side: true, solo: crew.length === 1, district: 'oldTown' } });
/** The chance of a good day for these runners in each zone, over the stats the days take in turn: { zones: [{ name, from, chance, risk }] }, or null for nobody. */
export function runOdds(state, crewIds) {
  const crew = crewOf(state, crewIds);
  if (!crew.length) return null;
  const values = RUN.stats.map((stat) => rollOn(crew, stat).value);
  return { zones: ZONES.map((z) => { const chance = values.reduce((n, v) => n + successChance(v, z.difficulty), 0) / values.length; return { name: z.name, from: z.from, chance, risk: riskLabel(chance) }; }) };
}

/** Send runners in. One crew at a time. Returns a new state, or the same one where it can't be done. */
export function sendRun(prev, crewIds, back = Object.keys(BACKS)[0]) {
  if (ninesOf(prev).crewIds.length || !crewIds.length || crewIds.length > RUN.slots || new Set(crewIds).size !== crewIds.length || !BACKS[back]) return prev;
  if (!crewIds.every((id) => canExplore(prev, prev.crew.find((o) => o.id === id)))) return prev;
  const state = copyState(prev);
  state.nines = { ...ninesOf(state), crewIds: [...crewIds], since: state.day, back, bag: emptyBag(), log: [], grew: [] };
  hold(state);
  return state;
}

/** Change when they turn back, while they are out. Returns a new state. */
export function setBack(prev, back) {
  if (!BACKS[back] || !ninesOf(prev).crewIds.length || ninesOf(prev).back === back) return prev;
  const state = copyState(prev);
  state.nines.back = back;
  return state;
}

/** Call them home: they are back today with everything they carry. Returns a new state. */
export function callHome(prev) {
  if (!ninesOf(prev).crewIds.length) return prev;
  const state = copyState(prev);
  comeHome(state, state.nines, 'called');
  return state;
}

/** Out for as long as they are there: always a day past tomorrow, so nothing takes them for home overnight. */
function hold(state) { for (const op of crewOf(state, state.nines.crewIds)) op.condition.awayUntil = state.day + 2; }

/** Daily (time.js, after posts): Auntie Fung's one message, then the day of whoever is there. Mutates. */
export function tickNines(state) {
  const n = (state.nines ??= newNines());
  if (!n.asked && state.day >= RUN.asks) { n.asked = true; if (!n.crewIds.length && !n.last) ask(state); } // no need once somebody has been
  n.mood = drifted(moodOf(state));
  const crew = crewOf(state, n.crewIds);
  if (n.crewIds.length) n.crewIds = crew.map((o) => o.id);
  if (crew.length) playDay(state, n, crew);
}

function ask(state) {
  state.inbox.unshift({ id: `nines-ask-${state.day}`, type: 'job', kind: 'nines', day: state.day, subject: RUN_MAIL.subject, body: RUN_MAIL.body, payload: { tab: 'side' }, blocking: false, read: false });
}

/** The lines this run hasn't told yet; once all are told, those told longest ago (never the one told last). A save's log is enough to know. */
function unsaid(log, lines) {
  const told = lines.map((l) => log.findLastIndex((x) => l.split(/\{\w+\}/).every((part) => x.text.includes(part)))), first = Math.min(...told);
  return lines.filter((_, i) => told[i] === first);
}

function playDay(state, n, crew) {
  const stat = RUN.stats[state.day % RUN.stats.length], zone = zoneOn(dayIn(state));
  const rng = hashRng(state.seed, 'nines', state.day);
  const roll = rollOn(crew, stat), die = d20(rng);
  hold(state);
  for (const op of crew) {
    growAway(state, op, crew, stat, RUN.xpPerDay, trainerRate(state), n.grew, 'exploring the Nines');
    op.condition.fatigue = Math.min(100, op.condition.fatigue + RUN.fatiguePerDay);
    (op.track ??= {}).lastWorked = state.day; // it is work: no rest for Burned Out
  }
  const write = (tone, lines, who = roll.op, vars = {}, after = '', got = []) => { n.log.push({ day: state.day, tone, who: who.id, ...(got.length ? { got: list(got) } : {}), text: fill(pick(rng, unsaid(n.log, lines)), { who: who.handle, ...vars }) + after }); capLog(n.log); };
  if (die <= zone.hurt) {
    const who = pick(rng, crew);
    if (who.condition.injury !== 'healthy') { // hurt already: never worse, but the run is over
      write('bad', RUN_LINES.out, who);
      comeHome(state, n, 'out');
      return;
    }
    wound(who, 'light');
    noteInjury(state, who, 'light');
    write('warn', RUN_LINES.hurt, who, {}, ' Light injury.');
    if (n.back === 'hurt') comeHome(state, n, 'hurt', who);
    return;
  }
  if (die + roll.value < 10 + zone.difficulty) { write('plain', RUN_LINES.bad); return; }
  feel(state, MOOD.watch);
  goodDay(state, n, crew, zone, rng, write);
  const room = bagRoom(n);
  if (n.back === 'full' && room.used >= room.of) comeHome(state, n, 'full');
}

/** Everyone there finds something, and now and then there is something better. */
function goodDay(state, n, crew, zone, rng, write) {
  const { bag } = n, room = () => { const r = bagRoom(n); return r.used < r.of; };
  const got = [];
  let cash = 0;
  for (let i = 0; i < crew.length; i++) {
    const value = Math.round((zone.worth[0] + rng() * (zone.worth[1] - zone.worth[0])) / 10) * 10;
    if (rng() < RUN.cashShare || !room()) { cash += value; continue; }
    const name = pick(rng, zone.things.filter((x) => !got.includes(x))); // no two alike in a day
    bag.things.push({ name, value });
    got.push(name);
  }
  bag.cash += cash;
  const all = [...(cash ? [money(cash)] : []), ...got], finds = list(all), found = ` Loot: ${finds}.`;
  const r = rng();
  if (r < RUN.gear && room()) {
    const tier = zone === ZONES.at(-1) && rng() < RUN.custom ? 'custom' : 'standard', item = makeItem(state, typeAt(tier, rng()), tier);
    bag.items.push(item);
    write('good', RUN_LINES.gear, undefined, { item: thing(item) }, ` Other loot: ${finds}.`, [thing(item), ...all]);
  } else if (r >= RUN.gear && r < RUN.gear + RUN.word && !bag.word) {
    bag.word = pick(rng, EXPEDITION_DISTRICTS);
    write('good', RUN_LINES.word, undefined, {}, ` Good for jobs in ${placeText(bag.word)} once the squad is home.${found}`, all);
  } else if (r >= 0.9 && r < 0.9 + RUN.lead && !bag.lead && zone !== ZONES[0]) {
    bag.lead = true;
    write('good', RUN_LINES.lead, undefined, {}, found, all);
  } else write('good', zone.good, undefined, {}, found, all);
}

/** How it ended and what it paid, as one thought (owner, 2027-01-02). It opens on "Your squad", which the card turns into "Your last squad" with the names behind a tap. */
function ending(how, { who, early, lost, cash, sold, empty }) {
  const extra = lost ? 'items' : 'loot', haul = list([...(cash ? [money(cash)] : []), ...(sold ? [`${extra} worth ${cash ? 'an extra ' : ''}${money(sold)}`] : [])]), none = empty ? ' and came back empty-handed.' : '.';
  if (how === 'called') return `Your squad were called home${early ? ' early' : ''}${haul ? `. They brought home ${haul}.` : none}`;
  if (how === 'hurt') return haul || !empty ? `Your squad turned back after ${who.handle} was hurt${haul ? `, but still brought home ${haul}` : ''}.` : `Your squad turned back empty-handed after ${who.handle} was hurt.`;
  if (how === 'full') return `Your squad came home once their bags were full${haul ? `, with ${haul}` : ''}.`;
  if (lost) return `Your squad were driven out and lost half their loot.${haul ? ` They still got home with ${haul}.` : ''}`;
  return `Your squad were driven out${haul ? ` but lost nothing, and brought home ${haul}.` : none}`;
}
/** The run is over: everything they carry is ours from today, or half of it if they were driven out. Mutates. */
function comeHome(state, n, how, who) {
  const crew = crewOf(state, n.crewIds), days = state.day - n.since, { bag } = n, out = how === 'out';
  for (const op of crew) op.condition.awayUntil = state.day;
  const half = (xs) => (out ? xs.slice(0, Math.ceil(xs.length * RUN.keeps)) : xs);
  const cash = out ? Math.round((bag.cash * RUN.keeps) / 10) * 10 : bag.cash, things = half(bag.things), items = half(bag.items);
  const sold = things.reduce((sum, x) => sum + x.value, 0), lost = cash < bag.cash || things.length < bag.things.length || items.length < bag.items.length;
  const lines = [ending(how, { who, early: n.back !== 'call', lost, cash, sold, empty: !items.length && !bag.word && !bag.lead })];
  moveCash(state, cash + sold, 'Brought home from the Nines');
  for (const item of items) (state.stash ??= []).push({ ...item, unseen: true, from: 'the Nines' });
  if (items.length) lines.push(`There’s ${list(items.map(thing))} in the stash too.`);
  if (bag.word) {
    const until = state.day + INTEL_DAYS;
    state.intel = { ...(state.intel ?? {}), [bag.word]: { until, source: 'a rumour from the Nines' } };
    lines.push(`Along the way they picked up a rumour, so every roll on jobs in ${placeText(bag.word)} gets +${INTEL_BONUS} until day ${until}.`);
  }
  if (bag.lead) {
    const r = generateRecruit(state, { quality: 'rookie' });
    (state.recruits ??= []).push({ ...r, expiresDay: state.day + LEAD_DAYS });
    lines.push(`${r.handle}, a rookie who wants to join, came out with them and is in Roster › Leads for ${LEAD_DAYS} days.`);
  }
  const grew = n.grew.filter((x) => state.crew.some((o) => o.id === x.opId));
  if (grew.length) lines.push(`Improved: ${risesText(grew)}.`);
  state.inbox.unshift({ id: `nines-home-${state.day}`, type: 'job', day: state.day, subject: `${days > 0 ? `Back after ${days} day${days > 1 ? 's' : ''} in the Nines` : 'Back from the Nines'}: ${list(crew.map((o) => o.handle))}`, body: lines.join(' '), blocking: false, read: false });
  Object.assign(n, { last: { crewIds: n.crewIds, back: n.back, text: lines.join(' ') }, crewIds: [], since: 0, bag: emptyBag(), grew: [] });
}
