// Journeys (owner, 2026-12-24, drafts/PROPOSAL-journeys.md; expeditions until save v148, and still that in the code and the save). Pure logic.
//
// Our own tong's errands: a crew goes out for a week or more to get something specific (a weapon, cash, a recruit), sent from Jobs › Journeys,
// not the board. No client, no pay, no fame: the goal is the reward, and it is behind the last fight, the big one.
//
// The fights are the journey: `e.fights`, three to five, one every other day, settled when the crew sets out (planFights: who, how many, on
// what map), so what a card shows is what they meet. Day 1 opens and names a contact or a place. A day between fights rolls on the goal's
// stats and sets the next fight's terms (`e.edge`): a good day and one enemy fewer comes, a snag and one more does. The last day is the way
// home. So good runners get better fights, not fewer.
//
// Wounds stay with them from fight to fight, and a badly hurt runner sits the rest out. What they pick up (`e.haul`) is only the tong's when
// they get home: coming home by choice, any day, keeps all of it; driven off in a fight, they get home with half.
//
// Every fight is engine 2, holdYard with `foes`. The little ones, all but the last (owner, 2026-12-25), happen on the day, on steady orders,
// with nothing to answer: they always get through (streetFight), so what a little fight costs is wounds, never the journey and never a life,
// and one of them is always left who can go on. Beaten in one, they fight their way past and pick nothing up. Each keeps a short record of
// what happened, shot by shot (`fight.replay`), which the journey screen plays on the street (ui/journey.js).
// The big one, the last, calls: watch it on the map, let them fight it, or come home with the haul and without the goal. The call never
// blocks: carry on without answering and they fight it on steady orders the next day, as jobs' fight calls do. Beaten there, half the haul
// is gone and so is the goal. Death only as any engine-2 fight allows (committed risk, or pushing on at death's door): cautious and steady
// lose nobody. The fights count in the fight record only (record.js recordFight).
//
// Randomness: hashRng from the seed, the trip and the day for the days and the plan (so no other roll moves); the prize is made when the
// crew sets out, and a fight draws from the run's stream as posts' fights do.

import { trainerRate } from './seats.js';
import { GOALS, EXPEDITION, EXPEDITION_DISTRICTS, EXPEDITION_PLACES, ROAD, expeditionTemplate } from '../data/expeditions.js';
import ROAD_LINES from '../data/advlog/road.js';
import { NAMES } from '../config/names.js';
import { availability, crewRoll, wound, setInjury, INJURY_DAYS, canStabilise, pullThrough } from './crew.js';
import { riskLabel, rollTarget } from './risk.js';
import { d20, hashRng } from './rng.js';
import { growAway, risesText } from './development.js';
import { addWorkAway } from './runnerLevel.js';
import { WORK_XP } from '../data/runnerLevel.js';
import { moveCash, money } from './money.js';
import { noteInjury } from './earned.js';
import { nextRng } from './random.js';
import { FIGHT } from '../data/fights.js';
import { recordSummary, recordFight, pageCopy } from './record.js';
import { checkMilestones } from './milestones.js';
import { mapsFor, pickSite } from '../data/sites.js';
import { stageSpots, stageNeed } from './fightmap.js';
import { attackStat, buildFight, fightDiff, fightOdds, runnerOf, startRound } from './fight.js';
import { raidLevel } from './raids.js';
import { fightSnapshot, stageOf } from './runfight.js';
import { autoRun } from './autorun.js';
import { closeMission } from './mission.js';
import { makeItem, itemName } from './gear.js';
import { typeAt } from './loot.js';
import { generateRecruit, LEAD_DAYS } from './recruits.js';
import { INTEL_DAYS, INTEL_BONUS } from './sidetasks.js';
import { goalLine, startFacts, fillLine, jossClose, asQuiet, markDays, DISTRICT_LINES } from './advlog.js';
import { copyState } from './copy.js';
import { MOOD, GANG, FAVOUR, HELPERS, NINES_LINES } from '../data/ninesMood.js';
import { TIDES } from '../data/luckyTide.js';
import { openBow, sail } from './luckyTide.js';
import { bowEntry, findRoom, shipHome } from './shipRooms.js';
import { meetsFor, shipDay } from './shipPeople.js';
import { SHIP_LINES, TOLL } from '../data/shipPeople.js';
import { answerFor, favourRoll, feel, helpersFor, lastWord, meetingOn, moodWord, neighbour, slipRoll } from './ninesMood.js';

const districtText = (d) => NAMES.districtsInText?.[d] ?? NAMES.districts?.[d] ?? d;
/** Where a journey is, mid-sentence: the place it went to by name (`e.place`), or its district. */
const whereText = (e) => NAMES.placesInText?.[e?.place] ?? districtText(e?.district ?? 'docks');
/** Whose people and places its log uses: the place's own where it has some. */
const linesOf = (e) => (e.place === 'luckyTide' ? e.place : e.district);
const inside = (e) => `${e?.place === 'luckyTide' ? 'aboard' : 'in'} ${whereText(e)}`;
const names = (ops) => (ops.length > 1 ? `${ops.slice(0, -1).map((o) => o.handle).join(', ')} and ${ops.at(-1).handle}` : ops[0]?.handle ?? 'The crew');
const between = (rng, [lo, hi]) => Math.round((lo + rng() * (hi - lo)) / 50) * 50;
const weightedKey = (r, table) => { let acc = 0; for (const [k, w] of Object.entries(table)) { acc += w; if (r < acc) return k; } return Object.keys(table).at(-1); };
// A snag line that says someone got hurt costs a light injury; any other snag costs a little cash.
export const HURT = /\b(scrape|scraped|bruise|bruised|bruises|knuckle|shin|hip|wrist|finger|palm|plaster|dressing|cut)\b/i;

export const expeditionsOf = (state) => state.expeditions ?? { active: [], seq: 0 };
export const expeditionById = (state, id) => expeditionsOf(state).active.find((e) => e.id === id) ?? null;
const crewOf = (state, e) => e.crewIds.map((id) => state.crew.find((o) => o.id === id)).filter((o) => o && o.condition.injury !== 'dead' && !o.condition.missing);
/** Who can still fight: a serious wound or worse sits out the rest of the journey. */
const ableOf = (crew) => crew.filter((o) => ['healthy', 'light'].includes(o.condition.injury) && !o.condition.patched); // nor anyone patched up: nobody asked the player (core/crew.js HURT)
/** Fights behind them, won or got through. */
const fightsBehind = (e) => e.fights.filter((f) => f.done).length;
const fightsWon = (e) => e.fights.filter((f) => f.done && !f.through && !f.past).length;
/** The next fight still to come, or null. */
export const nextFight = (e) => e.fights.find((f) => !f.done) ?? null;

/** The slots a trip's lines fill: the weapon hunted, the sum, the recruit. */
function extraFor(e) {
  const x = {};
  if (e.prize?.item) {
    const kind = itemName({ type: e.prize.item.type }).toLowerCase();
    x.itemFull = e.prize.item.name ? `a ${kind} called the ${e.prize.item.name}` : `a ${kind}`;
    x.item = e.prize.item.name ? `the ${e.prize.item.name}` : `the ${kind}`;
  }
  if (e.prize?.recruit) {
    const r = e.prize.recruit;
    x.lead = `${/^[aeiou]/i.test(r.role) ? 'an' : 'a'} ${r.role} called ${r.handle}`;
    x.leadShort = `the ${r.role}`;
  }
  return x;
}

/**
 * A journey's fights, settled when the crew sets out: [{ day, key, force, waves: [[kind]], last }]. The district's forces take turns; the
 * later fights and the last come in waves, sized to how many runners go (`size`); each has a map of its own (`key` is what data/sites.js pickSite draws it from, and no two
 * fights of a journey share one while the district has another). Pure: the plan screen reads the journey it would send.
 */
export function planFights(state, { id, goal, district, place = null, size = EXPEDITION.maxCrew }) {
  const g = GOALS[goal];
  const there = EXPEDITION_PLACES[place];
  const boss = g.boss || there?.boss;
  const forces = there?.forces ?? ROAD.byDistrict[district] ?? ROAD.byDistrict.docks;
  const lv = ROAD.byLevel[raidLevel(state)];
  const turn = hashRng(state.seed, 'journey', id)() < 0.5 ? 0 : 1;
  const seen = new Set();
  // One of the small fights in the Nines is a gang on the stairs, bigger than the rest (core/ninesMood.js); `plain` is what waits if they go round it.
  const gang = place === 'nines' ? Math.floor(hashRng(state.seed, 'gang', id)() * (g.fights.length - 1)) : -1;
  return g.fights.map((day, i) => {
    const last = i === g.fights.length - 1;
    // The last fight is always the district's own force (the first listed); the ones before take turns.
    const force = last || i === gang ? forces[0] : forces[(i + turn) % forces.length];
    const f = ROAD.forces[force];
    const sizes = last ? (there?.last ?? (boss && f.boss ? ROAD.sizes.boss : g.light ? ROAD.sizes.light : ROAD.sizes.last)) : i >= 2 ? ROAD.sizes.later : ROAD.sizes.first;
    const wavesOf = (sizes) => sizes.map((n, w) => {
      const kinds = Array(Math.max(w === 0 ? 2 : 1, n - (EXPEDITION.maxCrew - size)) + (w === 0 ? lv.extra : 0)).fill(f.grunt);
      if (last && w === 0) kinds[0] = f.lead;
      if (last && boss && w === sizes.length - 1) kinds.unshift(f.boss ?? f.lead); // hired help has no boss: one more who leads
      return kinds;
    });
    const plain = wavesOf(sizes), waves = i === gang ? wavesOf([GANG.sizes[raidLevel(state) > 1 ? 1 : 0]]) : plain;
    let key = '';
    for (let n = 0; n < 12; n++) {
      key = `${id}${mapsFor(district)}-${i + 1}${n ? `-${n}` : ''}`;
      const map = JSON.stringify(pickSite(district, key, expeditionTemplate(district, goal, last ? place : null).id).shapes);
      if (!seen.has(map)) { seen.add(map); break; }
    }
    return { day, key, force, waves, last, done: false, ...(i === gang ? { gang: true, plain } : {}) };
  });
}

/** Who a fight brings on these terms: `edge` −1 takes one off the first wave, each +1 adds one. */
function foesOf(fight, edge = 0, level = 1) {
  const lv = ROAD.byLevel[level];
  const left = fight.waves.map((kinds) => ({ kinds: [...kinds] }));
  if (edge < 0 && left[0].kinds.length > 1) left[0].kinds.pop();
  for (let n = 0; n < edge; n++) left[0].kinds.push(ROAD.forces[fight.force].grunt);
  return { left, every: ROAD.every, capAfter: 0, body: { hp: lv.hp, absorb: lv.absorb, hit: lv.hit, boss: lv.boss } };
}
export const foeCount = (fight, edge = 0) => foesOf(fight, edge).left.reduce((n, w) => n + w.kinds.length, 0);
/** The number on a journey's strip of days: who is planned, and the one more a block that has had enough of them brings. */
export const stripCount = (state, trip, fight) => foeCount(fight, feelsAt(state, trip, fight) === 'against' ? 1 : 0);

/**
 * How the Nines will feel at the big fight: 'side', 'stranger' or 'against' (core/ninesMood.js), or null for any other fight. `trip.feels` holds it
 * from the day they call; `trip.ahead` is how many days off the fight is on the plan.
 */
export const feelsAt = (state, trip, fight) => (trip.place === 'nines' && fight.last ? trip.feels ?? moodWord(state, trip.ahead ?? 0) : null);
/** A fight's terms: what the days before left, and one more at the big one if the Nines has had enough of them. */
export const edgeOf = (state, trip, fight) => (trip.edge ?? 0) + (feelsAt(state, trip, fight) === 'against' ? 1 : 0);

/** The fight itself, built on its own map (watched or read ahead). */
function fightOf(state, trip, fight, edge, crew, rng, watched) {
  const { goal, district, place } = trip;
  const level = raidLevel(state);
  const { threat } = ROAD.byLevel[level];
  const site = pickSite(district, fight.key, expeditionTemplate(district, goal, fight.last ? place : null).id);
  const b = buildFight({ type: 'holdYard', diff: fightDiff(Math.round(rollTarget({ threat }))), threat, site: district, job: null, crew, approach: 'loud', risk: 'steady', watched, foes: foesOf(fight, edge, level), nobodyDies: state.difficulty === 'story' }, rng);
  // Neighbours on their side: in it from the start as guests, so never down or dead, and only for the first rounds.
  const helpers = feelsAt(state, trip, fight) === 'side' ? helpersFor(state.seed, trip) : [];
  for (const op of helpers) b.runners.push({ ...runnerOf(op, 'loud', b.runners.length, [...crew, ...helpers]), guest: true, until: HELPERS.rounds });
  b.spots = stageSpots(site, 'target', stageNeed(crew.length + helpers.length));
  return { b, site, threat };
}

/** A fight's risk, played ahead on steady orders with who would stand in it now: { win, risk }. Never the fight that will be played. */
const READ = { builds: 2, runs: 10 };
const reads = new Map();
export function fightRead(state, trip, fight, edge, crewIds) {
  const crew = ableOf(crewIds.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean));
  if (!crew.length) return { win: 0, risk: riskLabel(0) };
  const key = JSON.stringify([state.seed, state.day, raidLevel(state), fight.key, fight.waves, edge, feelsAt(state, trip, fight), crew.map((o) => [o.id, o.condition, o.stats, o.gear ?? null, o.build ?? null, o.traits ?? null])]);
  if (!reads.has(key)) {
    let win = 0;
    for (let i = 0; i < READ.builds; i++) win += fightOdds(fightOf(state, trip, fight, edge, crew, hashRng('journey-read', fight.key, i), false).b, READ.runs).win / READ.builds;
    if (reads.size > 60) reads.clear();
    reads.set(key, { win, risk: riskLabel(win) });
  }
  return reads.get(key);
}

/** The read before sending: the fights ahead, and the big one's risk for this crew as they are today. Null with nobody picked. */
export function expeditionOdds(state, goal, crewIds, district = EXPEDITION_DISTRICTS[0], place = null) {
  const crew = crewIds.filter((id) => state.crew.some((o) => o.id === id));
  if (!GOALS[goal] || !crew.length) return null;
  const trip = { id: `x${expeditionsOf(state).seq + 1}`, goal, district, place, size: crew.length, ahead: GOALS[goal].fights.at(-1) };
  const fights = planFights(state, trip);
  const reads = GOALS[goal].stats.map((stat) => {
    const r = crewRoll(crew.map((id) => state.crew.find((o) => o.id === id)), stat, { recommended: 2, job: { side: true, solo: crew.length === 1, district } });
    return { stat, op: r.op, value: r.value };
  });
  return { fights, counts: fights.map((f) => stripCount(state, trip, f)), reads, last: fightRead(state, trip, fights.at(-1), edgeOf(state, trip, fights.at(-1)), crew) };
}

/** Can a journey go to this place by name yet? One that is part of a district's story waits for it. */
export const placeOpen = (state, place) => !!EXPEDITION_PLACES[place] && (!EXPEDITION_PLACES[place].opens || state.siltProgress === EXPEDITION_PLACES[place].opens);

/** Can this crew go? Everyone free, one to EXPEDITION.maxCrew, no freelancers. */
export function canSend(state, goal, district, crewIds, place = null) {
  if (!GOALS[goal]) return { ok: false, reason: 'Pick a goal' };
  if (!place && !EXPEDITION_DISTRICTS.includes(district)) return { ok: false, reason: 'Pick a district' };
  if (place && (EXPEDITION_PLACES[place]?.district !== district || !placeOpen(state, place))) return { ok: false, reason: 'Pick a district' };
  if (expeditionsOf(state).active.length >= EXPEDITION.maxOut) return { ok: false, reason: `${EXPEDITION.maxOut} already out` };
  if (!crewIds.length) return { ok: false, reason: 'Pick who goes' };
  if (crewIds.length > EXPEDITION.maxCrew) return { ok: false, reason: `At most ${EXPEDITION.maxCrew}` };
  for (const id of crewIds) {
    const op = state.crew.find((o) => o.id === id);
    if (!op || op.freelance) return { ok: false, reason: 'Only our own runners' };
    const a = availability(state, op);
    if (!a.ok) return { ok: false, reason: `${op.handle}: ${a.reason}` };
  }
  return { ok: true, reason: '' };
}

/** Send a crew on an expedition. They're away for the goal's days; the prize is settled now (what they'll be after). */
export function sendExpedition(prev, { goal, district, crewIds, place = null, tide = null }) {
  if (!canSend(prev, goal, district, crewIds, place).ok) return prev;
  const state = copyState(prev);
  const ex = (state.expeditions ??= { active: [], seq: 0 });
  ex.seq += 1;
  const g = GOALS[goal];
  const id = `x${ex.seq}`;
  const rng = hashRng(state.seed, 'expedition', id, state.day);
  const prize = {}, there = EXPEDITION_PLACES[place];
  if (goal === 'weapon') prize.item = makeItem(state, weightedKey(rng(), EXPEDITION.prizeTypes), weightedKey(rng(), there ? { custom: 1 - there.premium, premium: there.premium } : EXPEDITION.prizeTiers));
  if (goal === 'cash') prize.cash = Math.round((EXPEDITION.cashPerPersonDay * g.days * crewIds.length * (there?.cash ?? 1)) / 50) * 50;
  if (goal === 'recruit') prize.recruit = generateRecruit(state, { quality: rng() < (there?.veteran ?? 0.25) ? 'veteran' : 'pro' });
  const e = { id, goal, district, ...(there ? { place } : {}), crewIds: [...crewIds], startDay: state.day, days: g.days, endDay: state.day + g.days, progress: 0, prize, facts: startFacts(state.seed, id, linesOf({ place, district })), log: [], finds: [], grew: [], waiting: false, fights: planFights(state, { id, goal, district, place, size: crewIds.length }), edge: 0, haul: { cash: 0, items: [] } };
  if (place === 'nines') e.favour = favourOf(state.seed, e);
  if (place === 'luckyTide') {
    e.meets = meetsFor(state.seed, id, g.fights);
    if (state.luckyTide?.wins) e.ladder = true; // the boat can set them down a deck higher
    if (TIDES[tide]) e.tide = tide; // else as they find it (core/luckyTide.js tideOf)
  }
  ex.active.push(e);
  for (const opId of crewIds) state.crew.find((o) => o.id === opId).condition.awayUntil = e.endDay;
  const crew = crewOf(state, e);
  state.inbox.unshift({
    id: `exp-sent-${id}`, type: 'job', day: state.day,
    subject: `${names(crew)} ${crew.length > 1 ? 'are' : 'is'} off after ${g.name.toLowerCase()}`,
    body: `Your crew will be ${inside(e)} for ${g.days} days, with ${g.fights.length - 1} small fights on the way. They will call you before the big one at the end. You can follow them in Jobs › Journeys.`,
    blocking: false, read: true,
  });
  return state;
}

/** The day a neighbour asks something of them: one between fights, never the first or the one before the big fight. */
function favourOf(seed, e) {
  const roll = hashRng('favour', seed, e.id), busy = e.fights.map((f) => f.day), days = [];
  for (let d = 2; d < busy.at(-1) - 1; d++) if (!busy.includes(d)) days.push(d);
  return { day: days[Math.floor(roll() * days.length)], ask: Math.floor(roll() * NINES_LINES.favours.length) };
}

/** Daily (time.js, after posts): each crew out plays its day. A fight call nobody answered is fought first. Mutates the (cloned) state. */
export function tickExpeditions(state) {
  for (const id of expeditionsOf(state).active.map((e) => e.id)) {
    if (expeditionById(state, id)?.waiting) {
      if (state.activeMission) continue; // one fight at a time: they hold until the one on screen is over
      fightAlone(state, id);
    }
    const e = expeditionById(state, id); // the fight may have ended the journey, and it replaced the state's insides
    if (!e) continue;
    const d = state.day - e.startDay;
    if (d < 1 || e.log.some((l) => l.day === d && !l.fight)) continue;
    const crew = crewOf(state, e);
    if (!crew.length) { closeExpedition(state, e, 'failed', { text: 'Nobody was left to carry on.' }); continue; }
    playDay(state, e, d, crew);
  }
}

/** They fight it on their own, on steady orders. Mutates. */
function fightAlone(state, id) {
  const e = expeditionById(state, id);
  for (const m of state.inbox) if (m.kind === 'expedition' && !m.resolved && m.payload?.expeditionId === id) { m.resolved = true; m.read = true; m.payload.outcome = 'They fought it on steady orders.'; }
  if (!ableOf(crewOf(state, e)).length) { closeExpedition(state, e, tripOutcome(e), { text: 'Nobody was fit to fight, so they turned for home with what they had.' }); return; }
  startExpeditionFight(state, e, { auto: true });
  const done = closeMission(autoRun(state, 'steady'));
  for (const key of Object.keys(state)) delete state[key];
  Object.assign(state, done);
}

/**
 * The big fight as they would fight it on their own from here, shot by shot (`replayOf`), or null when nobody is fit to. A journey that is beaten
 * is over and gone with its fight, so its last stand is asked for from the state before. The same dice as `fightAlone`; changes nothing.
 */
export function lastStand(prev, id) {
  const state = copyState(prev), e = expeditionById(state, id);
  if (!e?.waiting || state.activeMission || !ableOf(crewOf(state, e)).length) return null;
  const { events, crewIds } = autoRun(startExpeditionFight(state, e, { auto: true }), 'steady').activeMission;
  return replayOf(events, crewIds);
}

const line = (state, e, d, crew, beat, opts = {}) => goalLine({ seed: state.seed, tripId: e.id, day: d, crew, district: e.district, lines: linesOf(e), facts: e.facts, goal: e.goal, beat, extra: { ...extraFor(e), ...(opts.extra ?? {}) }, ...opts });
const write = (e, entry) => { e.log.push(entry); }; // every day kept: the log is the journey, and a journey ends (at most about twenty lines)
/** A line from the fights' own file (data/advlog/road.js): a different one for each fight of a journey. */
function roadLine(state, e, list, crew, n) {
  const at = Math.floor(hashRng(state.seed, 'road', e.id, list.length)() * list.length);
  const who = crew[n % Math.max(1, crew.length)]?.handle ?? 'The crew';
  return fillLine(list[(at + n) % list.length], { who, district: districtText(e.district) });
}

function playDay(state, e, d, crew) {
  const g = GOALS[e.goal];
  const rng = hashRng(state.seed, 'expedition', e.id, d);
  for (const op of crew) {
    addWorkAway(op, WORK_XP.day, (e.grew ??= []));
    op.condition.fatigue = Math.min(100, op.condition.fatigue + EXPEDITION.fatiguePerDay);
    (op.track ??= {}).lastWorked = state.day; // an expedition is work: no rest for Burned Out
  }
  const rooms = sail(state, e, d);
  const met = shipDay(state, e, d, crew); // aboard the Lucky Tide: who or what is in their way, and the wading (core/shipPeople.js)
  for (const id of rooms) write(e, findRoom(state, e, d, crew, id));
  if (d === 1) {
    const l = line(state, e, d, crew, 'open');
    write(e, { day: d, tone: 'plain', text: l?.text ?? 'The crew set out.' });
    return;
  }
  if (d >= e.days) { closeExpedition(state, e, e.fights.length ? tripOutcome(e) : 'met'); return; }
  const fight = nextFight(e);
  if (fight && d >= fight.day) {
    if (ableOf(crew).length) { if (met?.id === 'pay') paidOff(state, e, d, ableOf(crew), fight); else if (!pastGang(state, e, d, ableOf(crew), fight)) (fight.last ? callIn : streetFight)(state, e, d, crew, fight); }
    else closeExpedition(state, e, tripOutcome(e), { text: 'Nobody was fit for another fight, so they turned for home with what they had.' });
    return;
  }
  e.edge = 0; // yesterday's fight is over: today sets the next one's terms

  const asked = meetingOn(state.seed, e, d);
  if (asked?.kind === 'favour' && asked.met && ableOf(crew).length && answerFor(state, e, 'favour', d).id === 'help') { favour(state, e, d, ableOf(crew), rng); return; }

  if (met && aDayAboard(state, e, d, ableOf(crew), met)) return;
  const loud = e.edge; // a door blown open this morning brings one more to the next fight, whatever the day does

  // A find on the side, instead of a progress roll.
  if (rng() < EXPEDITION.findChance) { find(state, e, d, crew, rng); return; }
  const stat = g.stats[Math.floor(rng() * g.stats.length)];
  const eve = fight?.last && d === fight.day - 1; // the day before the last fight says how it looks
  const roll = crewRoll(crew, stat, { recommended: 2, job: { side: true, solo: crew.length === 1, district: e.district } });
  const die = d20(rng);
  const success = die + roll.value >= 10 + EXPEDITION.difficulty;
  for (const op of crew) growAway(state, op, crew, stat, EXPEDITION.xpPerDay, trainerRate(state), (e.grew ??= []), `a journey to ${whereText(e)}`);
  // A callback brings back what day 1 named (a third of the time, once there is something to call back).
  const back = rng() < 0.35 ? (e.facts.met ? 'callbackContact' : e.facts.placed ? 'callbackPlace' : null) : null;
  if (success) {
    e.progress += 1;
    e.edge = loud - 1;
    const l = (eve && line(state, e, d, crew, 'turn.good')) || (back && line(state, e, d, crew, `${back}.lead`)) || line(state, e, d, crew, 'lead', { pairOk: true });
    write(e, { day: d, tone: 'good', text: `${l?.text ?? 'A step closer.'} ${loud ? 'That makes up for the noise of blowing the door open, so the next fight will have the usual number of enemies.' : 'The next fight will have one enemy fewer.'}`, stat, ...(eve ? { turn: true } : {}) });
    return;
  }
  if (eve) {
    const l = line(state, e, d, crew, 'turn.rough');
    write(e, { day: d, tone: 'warn', text: l?.text ?? 'It got harder.', turn: true });
    return;
  }
  if (die <= EXPEDITION.snagDie) {
    e.edge = loud + 1;
    const l = (back && line(state, e, d, crew, `${back}.snag`)) || line(state, e, d, crew, 'snag', { local: 'snag' });
    snag(state, e, d, crew, l, rng);
    return;
  }
  const dead = rng() < 0.6;
  // A quiet day is a short filler line (owner, 2026-11-26); the full line is still written, so the trip's facts move as before.
  const before = { met: !!e.facts.met, placed: !!e.facts.placed };
  const l = dead ? ((back && line(state, e, d, crew, `${back}.deadEnd`)) || line(state, e, d, crew, 'deadEnd'))
    : asQuiet(line(state, e, d, crew, 'quiet.any', { pairOk: true, local: 'quiet' }), { seed: state.seed, tripId: e.id, day: d, crew, facts: e.facts, before });
  write(e, { day: d, tone: 'plain', text: l?.text ?? 'Nothing moved.', stat, ...(l?.quiet ? { quiet: true } : {}) });
}

const ninesLine = (state, e, d, list, vars) => fillLine(list[Math.floor(hashRng(state.seed, 'nines-line', e.id, d)() * list.length)], vars);
/** Change how the Nines feels, and say so if the word for it changed. Mutates. */
const felt = (state, by) => { const w = feel(state, by); return w ? ` ${NINES_LINES[w]}` : ''; };

/** A neighbour's favour takes the day: Medical does it best, and even done badly it is remembered. Mutates. */
function favour(state, e, d, crew, rng) {
  const roll = favourRoll(crew), good = d20(rng) + roll.value >= 10 + FAVOUR.difficulty;
  for (const op of crew) growAway(state, op, crew, FAVOUR.stat, EXPEDITION.xpPerDay, trainerRate(state), (e.grew ??= []), `a journey to ${whereText(e)}`);
  const text = fillLine(NINES_LINES.favours[e.favour.ask][good ? 'good' : 'poor'], { who: roll.op.handle });
  write(e, { day: d, tone: 'good', text: text + felt(state, MOOD.favour[good ? 0 : 1]), mark: 'lead', word: 'A favour' });
}

const shipLine = (state, e, d, list, vars) => fillLine([list].flat()[Math.floor(hashRng(state.seed, 'ship-line', e.id, d)() * [list].flat().length)], vars);
/** A neighbour's favour or a stuck door aboard the Lucky Tide: true if it takes the day. Blown open, the door leaves them the rest of it, and one more wrecker hears. Mutates. */
function aDayAboard(state, e, d, crew, { kind, wet, id, favour }) {
  if (id === 'on') return false;
  const who = crew[d % crew.length].handle;
  if (id === 'blow') { e.edge = 1; write(e, { day: d, tone: 'warn', text: shipLine(state, e, d, SHIP_LINES.blown, { who }), mark: 'plain', word: 'A stuck door' }); return false; }
  for (const op of crew) growAway(state, op, crew, kind === 'favour' ? 'social' : 'tech', EXPEDITION.xpPerDay, trainerRate(state), (e.grew ??= []), `a journey to ${whereText(e)}`);
  if (kind === 'favour') {
    if (!wet) e.edge = -1;
    write(e, { day: d, tone: 'good', text: fillLine(favour.log, { who }), mark: 'lead', word: 'A favour' });
  } else write(e, { day: d, tone: 'plain', text: shipLine(state, e, d, wet ? SHIP_LINES.forcedWet : SHIP_LINES.forced, { who }), mark: 'plain', word: 'A stuck door' });
  return true;
}
/** The wreckers paid to stand aside: no fight, and nothing to pick up. Mutates. */
function paidOff(state, e, d, crew, fight) {
  moveCash(state, -TOLL, 'Paid to the wreckers');
  e.spent = (e.spent ?? 0) + TOLL;
  fight.past = 'pay';
  carryOn(state, e, fight, { tone: 'plain', text: shipLine(state, e, d, SHIP_LINES.paid, { who: crew[0].handle, cash: money(TOLL) }), word: 'Paid' });
}

/** The gang's day: true if they got past without a fight (paid, shown round, slipped by or through a shop). Mutates. */
function pastGang(state, e, d, crew, fight) {
  if (!fight.gang) return false;
  if (!meetingOn(state.seed, e, d).met) { fight.waves = fight.plain; delete fight.gang; return false; } // another turning: an ordinary small fight
  const done = answerFor(state, e, 'gang', d);
  let vars = { who: crew[0].handle }, word = null, tail = '';
  if (done.id === 'pay') {
    moveCash(state, -done.toll, 'A toll in the Nines');
    e.spent = (e.spent ?? 0) + done.toll;
    vars.cash = money(done.toll); word = ['paid', 'Paid'];
  } else if (done.id === 'back') word = ['back', 'The back way'];
  else if (done.id === 'smash') { word = ['smashed', 'Through a shop']; tail = felt(state, MOOD.smash); }
  else if (done.id === 'slip') {
    const roll = slipRoll(crew);
    vars = { who: roll.op.handle };
    if (d20(hashRng(state.seed, 'slip', e.id, d)) + roll.value >= 10 + GANG.slip) word = ['slipped', 'Slipped past'];
    else fight.caught = true;
  }
  if (!word) return false;
  fight.past = done.id;
  carryOn(state, e, fight, { tone: 'plain', text: ninesLine(state, e, d, NINES_LINES[word[0]], vars) + tail, word: word[1] });
  return true;
}

const aPiece = (item) => { const n = itemName({ ...item, tier: null }).toLowerCase(); return `${/^[aeiou]/.test(n) ? 'an' : 'a'} ${n}`; };

/** A snag's cost: a light injury when the line says someone got hurt, else a little cash. */
function snag(state, e, d, crew, l, rng) {
  const who = crew.find((o) => o.id === l?.whoId) ?? crew[0];
  let cost;
  if (l && HURT.test(l.text)) {
    wound(who, 'light');
    noteInjury(state, who, who.condition.injury);
    cost = `${who.handle}: ${who.condition.injury} injury.`;
  } else {
    const amount = Math.min(Math.max(0, state.cash), between(rng, EXPEDITION.snagCash));
    moveCash(state, -amount, 'Lost on a journey');
    e.spent = (e.spent ?? 0) + amount;
    cost = amount ? `−${money(amount)}.` : '';
  }
  write(e, { day: d, tone: 'warn', text: [l?.text ?? 'Something went against them.', cost, e.edge > 1 ? 'The next fight will have two more enemies, one because of this setback and one because of the noise from blowing the door open.' : 'The next fight will have one more enemy.'].filter(Boolean).join(' ') });
}

/** A find on the side: cash or a Standard piece for the haul, or a rumour (intel on the district for a week). */
function find(state, e, d, crew, rng) {
  const r = rng();
  const kind = r < 0.5 ? 'cash' : r < 0.75 ? 'gear' : 'rumour';
  if (kind === 'cash') {
    const amount = between(rng, EXPEDITION.findCash);
    const l = line(state, e, d, crew, 'find.cash', { extra: { cash: money(amount) } });
    e.haul.cash += amount;
    write(e, { day: d, tone: 'good', text: `${l?.text ?? `${money(amount)} turned up.`} +${money(amount)}.` });
    return;
  }
  if (kind === 'gear') {
    const item = makeItem(state, typeAt('standard', rng()), 'standard');
    e.haul.items.push(item);
    const l = line(state, e, d, crew, 'find.gear');
    write(e, { day: d, tone: 'good', text: `${l?.text ?? 'Something useful turned up.'} They are carrying ${aPiece(item)}.` });
    return;
  }
  state.intel = { ...(state.intel ?? {}), [e.district]: { until: state.day + INTEL_DAYS, source: 'a rumour on a journey' } };
  const l = line(state, e, d, crew, 'find.rumour');
  e.finds.push(`a rumour: +${INTEL_BONUS} on jobs in ${districtText(e.district)} for a week`);
  write(e, { day: d, tone: 'good', text: `${l?.text ?? 'A rumour, for later.'} Intel: +${INTEL_BONUS} on jobs in ${districtText(e.district)} until day ${state.day + INTEL_DAYS}.` });
}

/** How a journey comes out: the goal is theirs once the big fight is won, and not before. */
export const tripOutcome = (e) => (e.fights.length && !nextFight(e) ? 'met' : 'failed');

/**
 * A little fight, on its day, on steady orders, with nothing to answer (finishExpeditionFight says how it went). Played with the same engine
 * as the big one, so the wounds are real ones. Mutates.
 */
function streetFight(state, e, d, crew, fight) {
  const met = fight.caught ? NINES_LINES.caught : fight.gang ? ninesLine(state, e, d, NINES_LINES.meet, { who: crew[0].handle }) : e.met?.[d]?.kind === 'toll' ? shipLine(state, e, d, SHIP_LINES.toll, { who: crew[0].handle }) : roadLine(state, e, e.place === 'nines' && fight.force === 'hired' ? NINES_LINES.hired : ROAD_LINES.meet[fight.force], crew, fightsBehind(e));
  write(e, { day: d, tone: 'bad', text: met, street: true, ...(fight.gang ? { mark: 'call', word: 'A gang' } : {}) });
  startExpeditionFight(state, e, { auto: true, street: true });
  const done = closeMission(autoRun(state, 'steady'));
  for (const key of Object.keys(state)) delete state[key];
  Object.assign(state, done);
  const now = expeditionById(state, e.id); const how = now?.log.at(-1);
  if (!how?.fight) return;
  state.inbox.unshift({ // news, read already: the street has the rest
    id: `exp-street-${e.id}-${d}`, type: 'job', day: state.day, kind: 'journey-fight',
    subject: `${how.won ? 'A small fight won' : 'A small fight lost'} ${inside(e)}`,
    body: how.text, payload: { expeditionId: e.id }, blocking: false, read: true,
  });
}

/**
 * What happened in a little fight, short enough to save, for the street (ui/journey.js): { crew: [ids], foes: [[kind, round they came]],
 * rounds: [[act]] }. An act is [who, from, to, how]: 'c' a runner's shot (crew index, enemy index, 0 missed 1 hit 2 out), 'e' an enemy's
 * (enemy, runner, 0 1 or 2 down), 'o' an enemy out some other way and 'f' one who ran (index), 'd' a runner down some other way, 'u' one back
 * on their feet, 'w' a neighbour gone back indoors (the Nines; they stand in `crew` after the runners). Read off the round's own lines, then squared with who is standing when the round ends.
 */
export function replayOf(events, runnerIds) {
  const crewIds = [...runnerIds, ...(events.find((x) => x.kind === 'battle' && x.runners)?.runners ?? []).map((r) => r.id).filter((id) => neighbour(id) && !runnerIds.includes(id))], gone = new Set();
  const foes = []; const rounds = []; const out = new Set(); const down = new Set(); const at = new Map();
  const foe = (n) => at.get(n);
  for (const ev of events.filter((x) => x.kind === 'battle' && x.guards)) {
    for (const g of ev.guards) if (!at.has(g.n)) { at.set(g.n, foes.length); foes.push([ev.stage?.units?.[`e:${g.n}`]?.kind ?? 'hired', Math.max(1, ev.round ?? 1)]); }
    if (ev.phase !== 'round') continue;
    const acts = [];
    const downNow = new Set(ev.runners.filter((r) => r.down).map((r) => crewIds.indexOf(r.id)));
    const lastHit = new Map(ev.lines.map((l, i) => [l.kind === 'guard' && l.damage ? l.targetId : null, i]));
    ev.lines.forEach((l, i) => {
      if (l.kind === 'shoot' && l.guard != null) {
        const c = crewIds.indexOf(l.actor?.id);
        if (c < 0 || !at.has(l.guard) || out.has(l.guard)) return;
        acts.push(['c', c, foe(l.guard), l.dropped ? 2 : l.success ? 1 : 0]);
        if (l.dropped) out.add(l.guard);
      } else if (l.kind === 'guard' && l.guard != null && l.targetId) {
        const c = crewIds.indexOf(l.targetId);
        if (c < 0 || !at.has(l.guard) || down.has(c)) return;
        const falls = downNow.has(c) && lastHit.get(l.targetId) === i;
        acts.push(['e', foe(l.guard), c, falls ? 2 : l.success && l.damage ? 1 : 0]);
        if (falls) down.add(c);
      }
    });
    const ran = ev.lines.some((l) => l.rule === 'flee');
    for (const g of ev.guards) if (g.out && !out.has(g.n)) { out.add(g.n); acts.push([ran && g.hpExact > 0 ? 'f' : 'o', foe(g.n)]); }
    crewIds.forEach((_, c) => {
      if (downNow.has(c) && !down.has(c)) { down.add(c); acts.push(['d', c]); }
      if (!downNow.has(c) && down.has(c)) { down.delete(c); acts.push(['u', c]); }
    });
    for (const r of ev.runners) if (r.gone && neighbour(r.id) && !gone.has(r.id)) { gone.add(r.id); acts.push(['w', crewIds.indexOf(r.id)]); }
    rounds.push(acts);
  }
  return { crew: [...crewIds], foes, rounds };
}

/** The big fight is about to start: the call. It never blocks (tickExpeditions fights it the next day if nobody answers). */
function callIn(state, e, d, crew, fight) {
  const own = DISTRICT_LINES[linesOf(e)]?.call; // aboard the Lucky Tide it is always the wreckers on the open deck
  const text = own ? roadLine(state, e, own, crew, fightsBehind(e)) : line(state, e, d, crew, 'call')?.text ?? roadLine(state, e, ROAD_LINES.meet[fight.force], crew, fightsBehind(e));
  if (e.place === 'nines') e.feels = lastWord(state); // as the page said last night, and held until it is fought
  const with2 = e.feels === 'side' ? ` ${fillLine(NINES_LINES.helpers, { who: helpersFor(state.seed, e).map((o) => `the ${o.handle.toLowerCase()}`).join(' and ').replace(/^t/, 'T') })}` : e.feels === 'against' ? ` ${NINES_LINES.against} That brings one more enemy to this fight.` : '';
  write(e, { day: d, tone: 'bad', text: text + with2 });
  e.waiting = true;
  for (const op of crew) op.condition.awayUntil = Math.max(op.condition.awayUntil ?? 0, state.day + 1); // out until it's fought
  state.inbox.unshift({
    id: `exp-call-${e.id}-${fight.day}`, type: 'job', day: state.day, kind: 'expedition',
    subject: `The big fight: ${GOALS[e.goal].name.toLowerCase()}`,
    body: `${text} Go in and watch the fight, let your crew fight it, or bring them home with what they are carrying. If you carry on without answering, they fight it on their own.`,
    options: [
      { id: 'fight', label: 'Watch the fight' },
      { id: 'auto', label: 'Let them fight it' },
      { id: 'give', label: 'Come home' },
    ],
    payload: { expeditionId: e.id, enemies: foeCount(fight, edgeOf(state, e, fight)) },
    blocking: false, resolved: false, read: false,
  });
}

/** Decision messages (core/decisions.js): the answer to an expedition's call. Mutates. */
export function EXPEDITION_RESOLVER(state, msg, optionId) {
  const e = expeditionById(state, msg.payload?.expeditionId);
  if (!e) { msg.resolved = true; msg.blocking = false; return; }
  if (optionId === 'give') {
    msg.resolved = true;
    msg.payload.outcome = 'They turned for home with all they were carrying, but without the journey’s reward.';
    closeExpedition(state, e, tripOutcome(e), { text: 'You called them home before the big fight. They kept everything they were carrying.' });
    return;
  }
  if (optionId !== 'fight' && optionId !== 'auto') return;
  if (state.activeMission) return; // one fight on screen at a time
  if (optionId === 'auto') { fightAlone(state, e.id); return; }
  msg.resolved = true;
  msg.payload.outcome = 'You took the call and watched the fight.';
  startExpeditionFight(state, e);
}

/** The next fight (engine 2, holdYard: rout them) on its own map in the district. Mutates the (cloned) state. */
export function startExpeditionFight(state, e, { auto = false, street = false } = {}) {
  const crew = ableOf(crewOf(state, e));
  const fight = nextFight(e);
  const tpl = expeditionTemplate(e.district, e.goal, fight.last ? e.place : null);
  const { b, threat } = fightOf(state, e, fight, edgeOf(state, e, fight), crew, nextRng(state), !auto);
  b.auto = auto;
  b.startLines = [...startRound(b, nextRng(state))];
  const text = e.log.at(-1)?.text ?? 'Someone is in the way.';
  state.activeMission = {
    jobId: fight.key, templateId: tpl.id, expedition: e.id, ...(street ? { street } : {}), // street: a little fight, never shown on the map; jobId draws the map (ui/siteplan.js siteFor), so each fight has its own
    crewIds: crew.map((o) => o.id), approach: 'loud', days: 0, bribe: 0,
    overwatch: null, wheels: null, standby: null, callIn: auto ? 'never' : 'every', orders: auto ? 'steady' : null,
    alert: 0, out: [], pending: null, wentLoud: true, battle: b, fought: true,
    pay: 0, threat, threatDelta: 0, clientId: null, twist: null, askedFor: null, lead: null,
    queue: [{ type: 'battle' }], step: 0, log: [{ kind: 'bad', text }],
    payCut: 0, extraHeat: 0, clientTrust: 0, watched: 0, startedDay: state.day, zone: 'target',
    critical: null, stabiliseFailed: false, untreated: [],
    focusOp: null, aborted: false, done: false, result: null, growth: [], graduated: [], learned: {}, report: [text],
    events: [{ kind: 'battle', phase: 'start', from: 'expedition', zone: 'target', text, report: text, ...fightSnapshot(b), stage: stageOf(b) }],
  };
  return state;
}

/**
 * The end of an expedition's fight (from mission.js finish): the fight's own costs as on a post (deaths only
 * as engine 2 allows; a pull-back saves everyone) and the fight record. Won, they take what was left behind and carry on (after the last
 * fight the goal is theirs, and tomorrow they go home); driven off the big one, or with someone lost, the journey is over and half the haul
 * with it. A little one (`am.street`) can't end the journey or a life: beaten, they get past with their wounds and nothing picked up.
 * No fame or standing. Mutates.
 */
export function finishExpeditionFight(state) {
  const am = state.activeMission;
  const e = expeditionById(state, am.expedition);
  const crew = am.crewIds.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean);
  const medic = crew.some((o) => canStabilise(o) && !am.untreated.includes(o.id));
  const deaths = [];
  for (const id of am.fightDead ?? []) {
    const op = state.crew.find((o) => o.id === id);
    if (op && !deaths.includes(op)) { deaths.push(op); am.report.push(`${op.name} "${op.handle}" died in the fight.`); }
  }
  for (const id of am.untreated) {
    const op = state.crew.find((o) => o.id === id);
    if (!op || deaths.includes(op)) continue;
    const chance = am.street || state.difficulty === 'story' || am.aborted ? 1 : 0.35 + (medic ? 0.3 : 0);
    if (nextRng(state)() < chance) {
      pullThrough(state, op);
      am.report.push(`${op.handle} pulled through. Barely.`);
    } else { deaths.push(op); am.report.push(`${op.name} "${op.handle}" died of their wounds.`); }
  }
  for (const m of am.missing ?? []) {
    const op = state.crew.find((o) => o.id === m.id);
    if (!op || deaths.includes(op)) continue;
    op.condition.awayUntil = state.day + FIGHT.missingDays;
    op.condition.missing = { since: state.day, until: state.day + FIGHT.missingDays };
    setInjury(op, 'serious');
    op.condition.injuryDays = FIGHT.missingDays + INJURY_DAYS.serious;
  }
  recordFight(state, am, { deaths }); // the fight counters only: no fame, standing or active week (as posts)
  for (const op of deaths) {
    state.crew = state.crew.filter((o) => o.id !== op.id);
    state.memorial.push({ id: op.id, name: op.name, handle: op.handle, role: op.role, color: op.color, age: op.age, marks: op.marks ?? [], day: state.day, cause: `Died on a journey ${inside(e)}`, record: recordSummary(op), page: pageCopy(op) });
  }
  if (deaths.length) for (const op of state.crew) op.condition.morale = Math.max(0, op.condition.morale - 15);
  const survivors = crew.filter((o) => !deaths.includes(o));
  if (am.street && e && !ableOf(crewOf(state, e)).length) { // somebody can always go on: whoever came out of it best keeps a light wound
    const hp = new Map((am.events.findLast((x) => x.runners)?.runners ?? []).map((r) => [r.id, r.hpExact ?? r.hp]));
    const best = [...survivors].sort((a, b) => (hp.get(b.id) ?? 0) - (hp.get(a.id) ?? 0))[0];
    if (best) setInjury(best, 'light');
  }
  const injuries = survivors.filter((o) => o.condition.injury !== 'healthy').map((o) => `${o.handle} (${o.condition.injury}, ${o.condition.injuryDays}d)`);
  for (const op of survivors) {
    op.condition.fatigue = Math.min(100, op.condition.fatigue + EXPEDITION.fatigueFight);
    addWorkAway(op, WORK_XP.fight, e ? (e.grew ??= []) : []);
  }
  const growth = [];
  let line = null;
  if (e) {
    const won = !am.aborted && !deaths.length;
    e.waiting = false;
    for (const op of survivors) growth.push(...growAway(state, op, survivors, attackStat(runnerOf(op, 'loud')), EXPEDITION.xpFight, trainerRate(state), (e.grew ??= []), `a journey ${inside(e)}`, ((am.learned ??= {})[op.id] ??= {})).events);
    if ((am.street || (am.callIn === 'never' && e.place)) && nextFight(e)) nextFight(e).replay = replayOf(am.events, am.crewIds); // a place's big fight too, when they fought it alone (ui/ninesMaze.js)
    line = won ? wonFight(state, e, survivors) : am.street ? gotThrough(state, e, survivors)
      : `${roadLine(state, e, ROAD_LINES.beaten, crewOf(state, e), fightsBehind(e))}${deaths.length ? ` We lost ${deaths.map((o) => o.handle).join(' and ')}.` : ''}`;
    if (!won && !am.street) closeExpedition(state, e, tripOutcome(e), { text: line, fight: true, beaten: true });
    am.report.push(line);
  }
  const milestones = checkMilestones(state, survivors);
  for (const m of milestones) am.report.push(m.text);
  const outcome = deaths.length ? 'loss' : am.aborted ? 'aborted' : 'completed';
  am.result = { milestones, report: am.report ?? [], outcome, pay: 0, heatGain: 0, injuries, deaths: deaths.map((d) => d.handle), freelance: [], growth, graduated: [], client: null, trustChange: 0, post: line };
  am.done = true;
}

/** A fight won: what they pick up, and on they go. Returns the line. Mutates. */
function wonFight(state, e, crew) {
  const fight = nextFight(e);
  const n = fightsBehind(e);
  const rng = hashRng(state.seed, 'expedition', e.id, 'loot', n);
  const cash = between(rng, EXPEDITION.loot.cash);
  const given = fight.gang && e.answers?.[fight.day] === 'give'; // back to the neighbours it was taken from
  if (!given) e.haul.cash += cash;
  let text = `${roadLine(state, e, ROAD_LINES.won, crew, n)} ${given ? fillLine(NINES_LINES.given, { cash: money(cash) }).replace(/\.$/, '') : `They picked up ${money(cash)}`}`;
  if (rng() < EXPEDITION.loot.gearChance) {
    const item = makeItem(state, typeAt('standard', rng()), 'standard');
    e.haul.items.push(item);
    text += given ? `, and kept ${aPiece(item)} for themselves` : ` and ${aPiece(item)}`;
  }
  text += '.';
  if (fight.gang) text += felt(state, MOOD.gang + (given ? MOOD.back : 0));
  carryOn(state, e, fight, { tone: 'good', text, fight: true, won: true });
  const deck = fight.last ? openBow(state, e) : null;
  if (deck != null) write(e, bowEntry(fight.day, deck));
  return text;
}

/** Beaten in a little fight: past them all the same, hurt and with nothing to show for it. Returns the line. Mutates. */
function gotThrough(state, e, crew) {
  const fight = nextFight(e);
  const text = roadLine(state, e, ROAD_LINES.through, crew, fightsBehind(e));
  if (fight) fight.through = true;
  carryOn(state, e, fight, { tone: 'warn', text, fight: true, through: true });
  return text;
}

/** A fight behind them: the log's line, and on they go. Mutates. */
function carryOn(state, e, fight, entry) {
  if (fight) fight.done = true;
  e.edge = 0;
  // The big fight is written on its own day, though it may be answered the day after; a little one is always today's.
  write(e, { day: Math.min(e.days, fight?.last ? fight.day : state.day - e.startDay), ...entry });
  // A runner who can't fight on still travels with them; they are away as long as the journey is.
  for (const op of crewOf(state, e)) op.condition.awayUntil = Math.max(op.condition.awayUntil ?? 0, e.endDay, state.day + 1);
}

/**
 * The trip ends: the close line, the goal's reward (met only: the big fight won; until 2026-12-25 a trip that fell at the last fight brought a
 * lesser prize, and older reports say `partial`), the haul (half of it if they were driven off: `beaten`), everyone home today, a report with the
 * days out. Mutates.
 */
export function closeExpedition(state, e, outcome, { text = null, fight = false, beaten = false } = {}) {
  const g = GOALS[e.goal];
  const crew = crewOf(state, e);
  const d = Math.max(1, state.day - e.startDay);
  if (text) write(e, { day: d, tone: fight ? (outcome === 'met' ? 'good' : 'warn') : 'warn', text, ...(fight ? { fight: true } : {}) });
  if (crew.length) {
    const l = line(state, e, d, crew, `close.${outcome}`, { joss: false, aside: false, key: ':close' });
    if (l) write(e, { day: d, tone: outcome === 'met' ? 'good' : 'warn', text: `${l.text}${jossClose(state.seed, e.id, e.goal, outcome === 'met')}`, close: outcome });
  }
  const results = [];
  if (outcome === 'met') {
    if (e.goal === 'weapon') {
      const { item } = e.prize;
      (state.stash ??= []).push(item);
      results.push({ tone: 'good', text: `To the stash: ${item.name ? `${item.name} (${itemName({ ...item, tier: null }).toLowerCase()})` : itemName(item)}.`, tier: item.tier, ...(item.perks?.length ? { perks: [...item.perks] } : {}) });
    }
    if (e.goal === 'cash') {
      const sum = e.prize.cash;
      moveCash(state, sum, 'A journey paid');
      results.push({ tone: 'good', text: `Brought home ${money(sum)}.` });
    }
    if (e.goal === 'recruit') {
      const r = e.prize.recruit;
      (state.recruits ??= []).push({ ...r, expiresDay: state.day + LEAD_DAYS });
      results.push({ tone: 'good', text: `${r.name} "${r.handle}", ${r.role}, will meet you. Find them in Roster › Leads for the next ${LEAD_DAYS} days.` });
    }
  }
  const ship = shipHome(state, e); // aboard the Lucky Tide: what its rooms gave, driven off or not
  if (ship) results.push(...ship.results);
  // The haul: half the cash and half the pieces (an odd one stays with them) when they were driven off.
  const { cash, items } = e.haul;
  const cashHome = beaten ? Math.round((cash * EXPEDITION.beatenKeeps) / 50) * 50 : cash;
  const home = beaten ? items.slice(0, Math.ceil(items.length * EXPEDITION.beatenKeeps)) : items;
  if (cashHome) moveCash(state, cashHome, 'Picked up on a journey');
  if (home.length) (state.stash ??= []).push(...home);
  const list = (sum, pieces) => [sum ? money(sum) : '', ...pieces.map(aPiece)].filter(Boolean).join(', ');
  if (cashHome || home.length) results.push({ tone: 'good', text: `Picked up on the way: ${list(cashHome, home)}.` });
  if (cash > cashHome || items.length > home.length) results.push({ tone: 'bad', text: `Left behind when they were driven off: ${list(cash - cashHome, items.slice(home.length))}.` });
  const through = fightsBehind(e) - fightsWon(e);
  if (e.fights.length) results.push({ tone: 'plain', text: `Fights won: ${fightsWon(e)} of ${e.fights.length}.${through ? ` Got past ${through} more without winning.` : ''}` });
  if (e.finds.length) results.push({ tone: 'plain', text: `Found on the way: ${e.finds.join('; ')}.` });
  if (e.spent) results.push({ tone: 'plain', text: `Spent on the way: ${money(e.spent)}.` });
  const hurt = crew.filter((o) => o.condition.injury !== 'healthy').map((o) => `${o.handle} (${o.condition.injury})`);
  results.push(hurt.length ? { tone: 'bad', text: `Hurt: ${hurt.join(', ')}.` } : { tone: 'good', text: 'Nobody hurt.' });
  // Who grew out there (2026-12-04; docs/research/ac-brotherhood-recruits.md point 1): the trip's rises, for anyone still on the crew.
  const grew = (e.grew ?? []).filter((r) => crew.some((o) => o.id === r.opId));
  if (grew.length) results.push({ tone: 'good', text: `Improved: ${risesText(grew)}.` });
  const word = { met: 'got it', partial: 'part of it', failed: 'came back without it' }[outcome];
  for (const op of crew) {
    if (!op.condition.missing) op.condition.awayUntil = Math.min(op.condition.awayUntil ?? state.day, state.day); // home today
    op.history.push(`Day ${state.day}: went after ${g.name.toLowerCase()} ${inside(e)} (${word})`);
  }
  const ex = expeditionsOf(state);
  ex.active = ex.active.filter((x) => x !== e);
  state.expeditions = ex;
  state.inbox.unshift({
    id: `exp-${e.id}-${state.day}`, type: 'report', day: state.day,
    subject: `${g.name}, ${whereText(e)}: ${word}`,
    body: [...e.log.map((l) => l.text), ...(ship?.ship.rooms ?? []).map((r) => r.text).filter(Boolean), ...results.map((r) => r.text)].join(' '),
    back: { crewIds: [...e.crewIds], pay: 0, away: true, expedition: true },
    timeline: {
      result: outcome === 'met' ? 'completed' : 'setback',
      steps: [], outcome: results,
      days: markDays(e.log, 'trip'),
      expedition: { goal: e.goal, district: e.district, ...(e.place ? { place: e.place } : {}), ...(ship ? { ship: ship.ship } : {}), outcome },
    },
    blocking: false, read: false,
  });
}

/** Pull a crew out early (any day it isn't waiting on a call): everyone home today with the whole haul; the goal is met only if the big fight was won. */
export function pullOutExpedition(prev, id) {
  const e0 = expeditionById(prev, id);
  if (!e0 || e0.waiting) return prev;
  const state = copyState(prev);
  const e = expeditionById(state, id);
  closeExpedition(state, e, tripOutcome(e), { text: 'You called them home early. They kept everything they were carrying.' });
  return state;
}

/** Crews on a journey, for Jobs › Journeys, City and Today: [{ id, goal, name, district, crewIds, day, days, endDay, log, waiting }]. */
export function expeditionsOut(state) {
  return expeditionsOf(state).active.map((e) => ({
    id: e.id, goal: e.goal, name: GOALS[e.goal].name, district: e.district, place: e.place ?? null, crewIds: e.crewIds,
    day: Math.min(e.days, Math.max(0, state.day - e.startDay)), days: e.days, endDay: e.endDay, returnDay: e.endDay,
    log: e.log, waiting: e.waiting, progress: fightsBehind(e), need: e.fights.length, fightDays: e.fights.map((f) => f.day), haul: e.haul,
  }));
}
