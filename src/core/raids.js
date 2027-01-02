// Raids on the tong's halls (DESIGN.md 2026-11-05, the tong's Phase 2, slice 3: police raids).
// Pure logic.
//
// Heat is police attention. Each day a district where we have a hall is at RAID.heatAt or more, a
// seeded roll (RAID.dailyChance) can bring a warning: the police will come in RAID.warnDays days.
// Until then the player gets ready with what exists (move people in or out, keep crews home), and
// where the police are on the take (data/raids.js RAID_POLICE) can pay them off. On the day, a
// blocking call: hold the hall, walk out (the exit), or pay at the door where that's possible.
//
// Holding is a fight on the hall's map (core/battle.js, core/runbattle.js): the raid runs as a job
// of its own, 'raid:<district>', with one battle step, and finish() hands its ending to finishRaid.
// The death rule holds as in every fight: someone at death's door is a call-in, and only "keep
// fighting" (push on) can cost a life. Walking out is an exit: nobody is hurt; the hall loses what
// was kept there, needs repairs, and stays shut for a week (its people lie low, no work).
//
// state.raids (save v40): [{ id, district, by, warnedDay, day, answer, outcome, done }]. answer:
// null, 'paid' (before the day), 'hold', 'withdraw', 'pay'. hall.shutUntil: the day it opens again.

import { addWork } from './runnerLevel.js';
import { WORK_XP } from '../data/runnerLevel.js';
import { fixerPrice } from './seats.js';
import { takenFor } from './loot.js';
import { RAID, RAID_POLICE, RAID_FORCE, RAID_WAVES, raidTemplate } from '../data/raids.js';
import { DIVISIONS } from '../data/pyramid.js';
import { divisionOf } from './stakes.js';
import { HALL_BUILD, PIECES, ROOM_EFFECT, TURRET } from '../data/hallBuild.js';
import { NAMES } from '../config/names.js';
import { heatIn, setHeat } from './heat.js';
import { hallIn, residents, hasRoom } from './halls.js';
import { hashRng, hash01 } from './rng.js';
import { nextRng } from './random.js';
import { BATTLE } from './battle.js';
import { stageSpots, stageNeed } from './fightmap.js';
import { pickSite } from '../data/sites.js';
import { buildFight, fightDiff, startRound } from './fight.js';
import { fightSnapshot, stageOf } from './runfight.js';
import { COUNT_BY_THREAT, ENEMIES } from '../data/fights.js';
import { enemyName } from './fighttext.js';
import { floorPieces, hallMap, waysIn, postSlots } from './hallbuild.js';
import { rollTarget } from './risk.js';
import { FOLLOW } from './piloting.js';
import { pullThrough, availability, canStabilise } from './crew.js';
import { helpArrival, HELP } from './contracts.js';
import { recordSummary, pageCopy } from './record.js';
import { moveCash, money } from './money.js';
import { GANGS, GRUDGE, grudgeOf, addGrudge, gangsOn } from './gangs.js';
import { copyState } from './copy.js';

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const weekday = (day) => WEEKDAYS[(day - 1) % 7];
const inText = (d) => NAMES.districtsInText?.[d] ?? NAMES.districts?.[d] ?? d;
const hallName = (d) => `the ${NAMES.districts?.[d] ?? d} hall`.replace('the The ', 'the ');
const round50 = (n) => Math.round(n / 50) * 50;
const police = (d) => RAID_POLICE[d] ?? { who: 'the police', onTake: false };
const cap = (s) => `${s[0].toUpperCase()}${s.slice(1)}`;
/** Is this raid a gang's (raid.by a gang id, data/gangs.js), not the police's? */
export const isGangRaid = (raid) => !!GANGS[raid?.by];
/**
 * Who's coming in a raid (or, given a district, its police): who they are, what the fight calls
 * one of them, the gang if it's a gang's, and whether they'll take money ('bribe' where the police
 * are on the take, 'settle' for any gang: gangs expect a settlement).
 */
export function raider(x) {
  const raid = typeof x === 'string' ? { district: x, by: 'police' } : x;
  if (isGangRaid(raid)) { const g = GANGS[raid.by]; return { who: g.who, one: g.one, gang: raid.by, buy: 'settle' }; }
  const p = police(raid.district);
  return { who: p.who, one: p.force === 'security' ? 'guard' : 'officer', gang: null, buy: p.onTake ? 'bribe' : null };
}
/** Who comes, as written mid-line: "the Wet Sleeve", "Silver Fan collectors". */
export const raidBy = (x) => raider(x).who;
/** The same at the start of a line: "The Wet Sleeve". */
export const raidWho = (x) => cap(raider(x).who);
const andNames = (ops) => (ops.length > 1 ? `${ops.slice(0, -1).map((o) => o.handle).join(', ')} and ${ops.at(-1).handle}` : ops[0]?.handle ?? '');

/** The raid on a district's hall that hasn't happened yet (warned, or waiting on the call), or null. */
export const raidOn = (state, district) => (state.raids ?? []).find((r) => r.district === district && !r.done) ?? null;

/** Every raid still to come or waiting on the player, soonest first. */
export const openRaids = (state) => (state.raids ?? []).filter((r) => !r.done).sort((a, b) => a.day - b.day);

/** Is this hall shut after a raid (its people lying low)? */
export const hallShut = (state, district) => (hallIn(state, district)?.shutUntil ?? 0) > state.day;

/**
 * What it takes to call a raid off: police on the take want more the hotter the district runs; a
 * gang's tribute grows with its grudge. Both are dearer on the day, at the door.
 */
export function raidPrice(state, raid, { late = false } = {}) {
  if (isGangRaid(raid)) return round50((GRUDGE.tribute.base + GRUDGE.tribute.perGrudge * grudgeOf(state, raid.by)) * (late ? GRUDGE.lateTribute : 1));
  const p = fixerPrice(state, RAID.bribe.base + RAID.bribe.perHeat * heatIn(state, raid.district)); // the back room's Fixer
  return round50(p * (late ? RAID.lateBribe : 1));
}

/** Can this raid be called off with money? Any gang's (a settlement); the police's only where they're on the take. */
export const canBuyOff = (state, raid) => !!raider(raid).buy;

/** Who holds the hall if it comes to it: residents at home, on their feet (not out, not badly hurt). */
export function defenders(state, district) {
  const out = new Set([
    ...(state.awayJobs ?? []).flatMap((j) => [...j.mission.crewIds, j.mission.overwatch?.id, j.mission.wheels, j.mission.standby?.id]),
    ...(state.sideOut ?? []).flatMap((t) => t.crewIds ?? []),
    ...(state.activeMission?.crewIds ?? []),
  ].filter(Boolean));
  return residents(state, district).filter((op) => !out.has(op.id)
    && !((op.condition.awayUntil ?? 0) > state.day)
    && ['healthy', 'light'].includes(op.condition.injury ?? 'healthy') && !op.condition.patched);
}

/**
 * Residents who are out now but due back by the raid's day (a job, a side task or a trip that ends on or before it),
 * and on their feet. Not a promise (a job can send someone home hurt): the plan card says "due back".
 * Returns [{ op, day }] with the day each is back.
 */
export function dueBack(state, raid) {
  const home = new Set(defenders(state, raid.district).map((o) => o.id));
  const back = new Map();
  const note = (id, day) => { if (id && day <= raid.day) back.set(id, Math.max(back.get(id) ?? 0, day)); };
  for (const j of state.awayJobs ?? []) for (const id of [...j.mission.crewIds, j.mission.overwatch?.id, j.mission.wheels, j.mission.standby?.id]) note(id, j.returnDay);
  for (const t of state.sideOut ?? []) for (const id of t.crewIds ?? []) note(id, t.returnDay);
  return residents(state, raid.district)
    .filter((op) => !home.has(op.id) && back.has(op.id) && !state.activeMission?.crewIds?.includes(op.id)
      && ['healthy', 'light'].includes(op.condition.injury ?? 'healthy') && !op.condition.patched)
    .map((op) => ({ op, day: back.get(op.id) }));
}

/** The raiders' strength: the hotter the district, the more of them and the harder they are. */
const baseThreat = (state, district, raid) => (isGangRaid(raid)
  ? Math.max(1, Math.min(4, grudgeOf(state, raid.by) - 4)) // a gang's: grudge 6: 2 … grudge 8+: 4
  : Math.max(1, Math.min(4, heatIn(state, district) - 6))); // the police's: heat 7: 1 … heat 10: 4 (measured: 2 rookies hold ~1 in 5 at heat 9)
/** Defence pieces built in a hall (data/hallBuild.js). */
export const defencesIn = (state, district) => (hallIn(state, district)?.build ?? []).filter((b) => ['defence', 'post'].includes(PIECES[b.piece]?.kind)).length;
/** How much a hall's defences lower a raid's threat: 1 for every HALL_BUILD.perThreat pieces (2026-11-06). */
export const defenceCut = (state, district) => Math.floor(defencesIn(state, district) / HALL_BUILD.perThreat);
/**
 * Who stands on which of the hall's posts when a raid comes by the front gate (2026-11-12). The posts are
 * the hall's (core/hallbuild.js postSlots with a post built); `raid.posts` is what the player set, a slot's
 * runner id or null for "nobody" (a slot not in it is left to us: the best of whoever is home, nests
 * first, then windows, then the gate). Someone who can't stand there (not home, hurt, away) is dropped.
 * [{ slot, name, piece, at, cover, high, op: operative | null, set: whether the player chose }]
 */
export function postAssignments(state, district, raid = null, ops = defenders(state, district)) {
  const hall = hallIn(state, district);
  const posts = postSlots(hall).filter((x) => x.built);
  const set = raid?.posts ?? {};
  const byId = new Map(ops.map((o) => [o.id, o]));
  const used = new Set();
  const out = posts.map((x) => {
    const p = PIECES[x.built.piece];
    const op = x.id in set ? (byId.get(set[x.id]) ?? null) : undefined;
    if (op) used.add(op.id);
    return { slot: x.id, name: x.name, piece: x.built.piece, at: x.at, cover: p.cover, high: !!p.high, op, set: x.id in set };
  });
  // The rest are ours to fill: the best shooters first, on the best posts first.
  const order = { roof: 0, window: 1, gate: 2 };
  const free = ops.filter((o) => !used.has(o.id)).sort((a, b) => (b.stats?.combat?.value ?? b.stats?.combat ?? 0) - (a.stats?.combat?.value ?? a.stats?.combat ?? 0));
  const open = out.filter((a) => a.op === undefined).sort((a, b) => order[postSlots(hall).find((x) => x.id === a.slot).kind] - order[postSlots(hall).find((x) => x.id === b.slot).kind]);
  for (const a of open) a.op = free.shift() ?? null;
  return out;
}

/** Set who stands on a post for a warned raid (a runner's id, or null for nobody). Mutates a clone. */
export function setRaidPost(prev, raidId, slotId, opId) {
  const state = copyState(prev);
  const raid = (state.raids ?? []).find((r) => r.id === raidId && !r.done);
  if (!raid) return prev;
  raid.posts = { ...(raid.posts ?? {}), [slotId]: opId ?? null };
  return state;
}

/** Hand a post to the next person at home who isn't on another post, then to nobody, then round again. */
export function cycleRaidPost(prev, raidId, slotId) {
  const raid = (prev.raids ?? []).find((r) => r.id === raidId && !r.done);
  if (!raid) return prev;
  const ops = defenders(prev, raid.district);
  const now = postAssignments(prev, raid.district, raid, ops);
  const here = now.find((a) => a.slot === slotId);
  if (!here) return prev;
  const taken = new Set(now.filter((a) => a.slot !== slotId && a.op).map((a) => a.op.id));
  const choices = [...ops.filter((o) => !taken.has(o.id)).map((o) => o.id), null];
  const next = choices[(choices.indexOf(here.op?.id ?? null) + 1) % choices.length];
  return setRaidPost(prev, raidId, slotId, next);
}

/** A hall's auto turret for a raid's fight, where it stands on the map, or null (data/hallBuild.js TURRET). */
export function hallTurret(state, district) {
  const t = (hallIn(state, district)?.build ?? []).find((b) => b.piece === 'turret');
  const c = HALL_BUILD.cell;
  return t ? { at: [t.x * c + c / 2, t.y * c + c / 2], aim: TURRET.aim, damage: TURRET.damage, left: TURRET.shots } : null;
}

/**
 * The raiders' kinds for a raid at this threat (2026-12-11; data/raids.js RAID_FORCE): a gang's enforcers, or the district's law, a
 * riot officer leading the hotter police raids, with a spotter in place of an officer in half of them. How many is COUNT_BY_THREAT.
 */
export function raidKinds(raid, threat) {
  const count = COUNT_BY_THREAT[Math.max(1, Math.min(5, Math.round(threat)))];
  if (isGangRaid(raid)) return Array(count).fill(GANGS[raid.by].kind ?? 'enforcer'); // the Silver Fan send collectors (2026-12-15)
  const f = RAID_FORCE[police(raid.district).force ?? 'police'];
  const kinds = Array(count).fill(f.grunt);
  if (f.leader && threat >= f.leaderAt) {
    kinds[0] = f.leader;
    if (f.spotter && hash01(raid.id ?? raid.district, 'spotter') < f.spotterShare) kinds[kinds.length - 1] = f.spotter;
  }
  return kinds;
}
/** Who raids, as data/raids.js RAID_WAVES.boss names them: the gang, else the law of the district ('police' or 'security'). */
const raidForce = (raid) => (isGangRaid(raid) ? raid.by : police(raid.district).force ?? 'police');
/** The tong's division level, 1-5 (data/pyramid.js DIVISIONS); a game with no table yet counts as the first. */
export const raidLevel = (state) => DIVISIONS[divisionOf(state) ?? -1]?.level ?? 1;

/**
 * A big raid's waves (2026-12-15; data/raids.js RAID_WAVES), or null for a raid that comes all at once (below `bigAt`). Each wave's size is
 * drawn from the raid's id, so it is the same every time it is read. The police bring a riot officer at the front of every wave after the
 * first, and a spotter in place of an officer in some; the boss comes with the last wave. Returns { left: [{ kinds }], every, capAfter, body }.
 */
export function raidWaves(state, raid, threat) {
  if (threat < RAID_WAVES.bigAt) return null;
  const lv = RAID_WAVES.byLevel[Math.max(1, Math.min(5, raidLevel(state)))];
  const by = raidForce(raid);
  const f = isGangRaid(raid) ? { grunt: GANGS[raid.by].kind ?? 'enforcer' } : RAID_FORCE[by];
  const key = raid.id ?? raid.district;
  const left = [];
  for (let i = 0; i < lv.waves; i++) {
    const [lo, hi] = lv.perWave;
    const n = lo + Math.floor(hash01(key, `wave${i}`) * (hi - lo + 1));
    const kinds = Array(n).fill(f.grunt);
    if (f.leader && i > 0) kinds[0] = f.leader;
    if (f.spotter && hash01(key, `spotter${i}`) < f.spotterShare) kinds[n - 1] = f.spotter;
    if (i === lv.waves - 1) kinds.unshift(RAID_WAVES.boss[by]);
    left.push({ kinds });
  }
  return { left, every: RAID_WAVES.every, capAfter: RAID_WAVES.capAfter, body: { hp: lv.hp, absorb: lv.absorb, hit: lv.hit, boss: lv.boss } };
}

/**
 * Who a big raid can send for (2026-12-15; the owner: "you can send reinforcements, from another hall"): anyone free who is not in the
 * fight (not away, not hurt badly), the first to get there first, then the best shot; at most HELP.max (2), each with the rounds it
 * takes them (contracts.js helpArrival: 2 from the same district, 3 next door, 4 further). Only for a raid in waves.
 */
export function raidHelpers(state, raid, inFight = []) {
  return state.crew.filter((op) => !op.freelance && !inFight.includes(op.id) && availability(state, op).ok)
    .map((op) => ({ op, delay: helpArrival(op, raid.district) }))
    .sort((a, b) => a.delay - b.delay || (b.op.stats.combat ?? 0) - (a.op.stats.combat ?? 0))
    .slice(0, HELP.max);
}

/** A raid's threat: the heat or the grudge, less what the hall's defences take off, never below 1. */
export const raidThreat = (state, district, raid = null) => Math.max(1, baseThreat(state, district, raid) + (raid?.followed === 'bad' ? FOLLOW.threat : 0) - defenceCut(state, district));

/** What walking out costs: what was kept there (no more than we have) and the repairs. */
export function withdrawCost(state, district) {
  const level = hallIn(state, district)?.level ?? 1;
  const kept = Math.round(RAID.keptPerLevel * level * (hasRoom(hallIn(state, district), 'stash') ? ROOM_EFFECT.stashKeeps : 1));
  return { kept: Math.min(kept, Math.max(0, state.cash)), repairs: RAID.repairs };
}

// --- the warning and the day ---------------------------------------------------------------------

function warn(state, district, by = 'police', followed = null) {
  const id = `raid-${district}-${state.day}${by === 'police' ? '' : `-${by}`}`;
  const day = state.day + (hasRoom(hallIn(state, district), 'lookout') ? ROOM_EFFECT.lookoutWarn : RAID.warnDays);
  const raid = { id, district, by, warnedDay: state.day, day, answer: null, outcome: null, done: false, followed, plan: null, posts: {} };
  const who = raidBy(raid);
  state.raids = [...(state.raids ?? []), raid];
  const gang = GANGS[by];
  const buy = gang ? ` They'd take a settlement: ${money(raidPrice(state, raid))} now, more at the door.`
    : police(district).onTake ? ` They're on the take here: ${money(raidPrice(state, raid))} would make it go away.` : ' Nobody here can be paid to make it go away.';
  const why = followed ? `${who} followed the crew home from a job, and they mean to come through the door on ${weekday(day)}.`
    : gang ? `${who} have been asking for us. ${cap(gang.name)} haven't forgotten what we did to them (grudge ${grudgeOf(state, by)}/10), and they mean to come through the door on ${weekday(day)}.`
    : `${who} have been asking about our hall there, and they mean to come through the door on ${weekday(day)}. Heat there is ${heatIn(state, district)}/10.`;
  state.inbox.unshift({
    id: `raid-warn-${id}`, type: 'warning', kind: 'raid-warning', day: state.day,
    subject: `Raid warning: ${hallName(district)}, ${weekday(day)}${gang ? ` (${gang.short})` : ''}`,
    body: `Word from ${inText(district)}: ${why} Whoever is home that day can hold the hall, or walk out the back.${buy}`,
    payload: { raidId: id, district }, blocking: false, read: false,
  });
  return raid;
}

/** A failed getaway: the followers are the raid. Warns one on the hall (not if one is already coming). Returns it or null. */
export function followHome(state, district, by, severity) {
  if (!hallIn(state, district) || raidOn(state, district)) return null;
  return warn(state, district, GANGS[by] && gangsOn(district).includes(by) ? by : 'police', severity);
}

/** The day's call, when they're at the door. Options are live: who's home, what we have. */
/**
 * The player's stated plan for a warned raid: 'hold' or 'clear' (2026-11-09). At the door it is carried out;
 * with no plan, whoever is home holds. Mutates a clone.
 */
export function setRaidPlan(prev, raidId, plan) {
  if (!['hold', 'clear'].includes(plan)) return prev;
  const state = copyState(prev);
  const raid = (state.raids ?? []).find((r) => r.id === raidId && !r.done);
  if (!raid) return prev;
  raid.plan = plan;
  return state;
}

/** The one-off fixer call about raids has been shown, whatever the player chose. */
export function markRaidCallSeen(prev) {
  if (prev.raidCallSeen) return prev;
  return { ...prev, raidCallSeen: true };
}

export function raidChoices(state, raid) {
  const home = defenders(state, raid.district);
  const cost = withdrawCost(state, raid.district);
  const price = raidPrice(state, raid, { late: true });
  return [
    ...(home.length ? [{ id: 'hold', label: `Hold the hall (${andNames(home)})`, cost: `A fight at the door, on your orders.${defenceCut(state, raid.district) ? ` Our defences make it easier (threat −${defenceCut(state, raid.district)}).` : ''} Someone could get hurt. ${state.difficulty === 'story' ? 'Nobody dies.' : 'Nobody dies unless you choose to keep fighting with them down.'}`, disabled: !!state.activeMission, reason: state.activeMission ? 'Finish the job on screen first' : '' }] : []),
    { id: 'withdraw', label: 'Walk out the back', cost: `Everyone gets out, nobody hurt. We lose what was kept there (${money(cost.kept)}) and ${money(cost.repairs)} in repairs; the hall is shut for a week (its people lie low and take no work). ${isGangRaid(raid) ? 'Their grudge stays.' : `Heat there goes down by ${RAID.withdrawCools}.`}`, exit: true, disabled: false, reason: '' },
    ...(canBuyOff(state, raid) ? [{ id: 'pay', label: isGangRaid(raid) ? `Settle at the door (${money(price)})` : `Pay them at the door (${money(price)})`, cost: isGangRaid(raid) ? 'They take the money and go; their grudge eases by half.' : 'It ends here. They\'ll remember we pay.', disabled: state.cash < price, reason: state.cash < price ? 'Not enough cash' : '' }] : []),
  ];
}

/** Who is on the stairs, for the raid call (2026-12-11): how many, and a riot officer or a spotter when one is with them. */
export function raidersLine(state, raid) {
  const waves = raid.waves ?? (raid.kinds ? null : raidWaves(state, raid, raidThreat(state, raid.district, raid)));
  if (waves) {
    // A big raid (2026-12-15): how many waves, how many raiders in all, and who comes with the last wave.
    const all = waves.left.flatMap((w) => w.kinds);
    const boss = all.find((k) => ENEMIES[k]?.foeTags?.includes('boss'));
    const word = (n) => ['', 'one', 'two', 'three', 'four', 'five', 'six'][n] ?? String(n);
    return `They are coming in ${word(waves.left.length)} waves, ${all.length} of them in all, and ${enemyName(boss, 0)} comes with the last wave. If ${enemyName(boss, 0)} goes down, the people with ${boss === 'whiteFan' || boss === 'redPole' ? 'them' : 'it'} will run.`;
  }
  const kinds = raid.kinds ?? raidKinds(raid, raidThreat(state, raid.district, raid));
  const lead = kinds.includes('riotPolice') ? ', a riot officer at the front' : '';
  const eye = kinds.includes('policeDrone') ? ', a police spotter over the street' : '';
  const n = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'][kinds.length] ?? String(kinds.length);
  return `${n} of them${lead}${eye}.`;
}

function callMessage(state, raid) {
  const home = defenders(state, raid.district);
  return {
    id: `raid-call-${raid.id}`, type: 'warning', kind: 'raid', day: state.day,
    subject: `${raidWho(raid)} at the door: ${hallName(raid.district)}`,
    body: `${raidWho(raid)} are on the stairs of ${hallName(raid.district)}. ${raidersLine(state, raid)} ${home.length ? `${andNames(home)} ${home.length > 1 ? 'are' : 'is'} home.` : 'None of our runners are home to hold it.'} They need your call now.`,
    options: raidChoices(state, raid).map(({ id, label }) => ({ id, label })),
    payload: { raidId: raid.id, district: raid.district }, blocking: true, resolved: false, read: false,
  };
}

/**
 * The day tick (time.js advanceDay): raids due today knock (a raid paid off passes quietly), then
 * each hall in a hot district may draw a warning. Mutates the (cloned) state.
 */
export function checkRaids(state) {
  for (const raid of openRaids(state).filter((r) => r.day <= state.day && !r.called)) {
    if (raid.answer === 'paid') {
      Object.assign(raid, { done: true, outcome: 'paid' });
      state.inbox.unshift({ id: `raid-quiet-${raid.id}`, type: 'warning', day: state.day, subject: `${weekday(state.day)} passes quietly at ${hallName(raid.district)}`, body: 'Nobody comes up the stairs. The money did its work.', blocking: false, read: false });
      continue;
    }
    raid.called = true;
    // Who is on the stairs, fixed now: the call names them and the fight brings them (v124). A big raid's waves too (v130): `kinds` is its first.
    const threat = raidThreat(state, raid.district, raid);
    raid.waves = raidWaves(state, raid, threat);
    raid.kinds = raid.waves ? [...raid.waves.left[0].kinds] : raidKinds(raid, threat);
    const call = callMessage(state, raid);
    state.inbox.unshift(call);
    // Not deciding is a decision (owner, 2026-11-09): the stated plan stands, and with none, whoever is home
    // holds the hall. With nobody home to hold it (or a job on screen) the call stays for the player.
    // plan 'ask' (no button for it yet) leaves the call to the player.
    const pick = raid.plan === 'clear' ? 'withdraw' : 'hold';
    if (raid.plan !== 'ask' && raidChoices(state, raid).find((c) => c.id === pick && !c.disabled)) RAID_RESOLVER(state, call, pick);
  }
  for (const hall of state.halls ?? []) {
    const d = hall.district;
    if (heatIn(state, d) < RAID.heatAt || raidOn(state, d)) continue;
    const last = (state.raids ?? []).filter((r) => r.district === d).at(-1);
    if (last && state.day - last.warnedDay < RAID.cooldownDays) continue;
    if (hashRng(state.seed, 'raid', d, state.day)() < RAID.dailyChance) warn(state, d);
  }
  // A gang with a big grudge may come for one of our halls on its own turf (never Old Town's, the
  // Brass Anchor's ground: no gang there raids). One raid per hall at a time, police or gang.
  for (const gang of Object.keys(GANGS)) {
    if (grudgeOf(state, gang) < GRUDGE.raidAt) continue;
    for (const hall of state.halls ?? []) {
      const d = hall.district;
      if (!gangsOn(d).includes(gang) || raidOn(state, d)) continue;
      const last = (state.raids ?? []).filter((r) => r.district === d).at(-1);
      if (last && state.day - last.warnedDay < RAID.cooldownDays) continue;
      if (hashRng(state.seed, 'gang', gang, d, state.day)() < RAID.dailyChance) warn(state, d, gang);
    }
  }
  return state;
}

/** Pay the police off before the day, where they're on the take. Returns the new state, or prev. */
export function payOffRaid(prev, raidId) {
  const raid = (prev.raids ?? []).find((r) => r.id === raidId);
  if (!raid || raid.done || raid.answer || raid.called || !canBuyOff(prev, raid)) return prev;
  const price = raidPrice(prev, raid);
  if (prev.cash < price) return prev;
  const state = copyState(prev);
  const r = state.raids.find((x) => x.id === raidId);
  moveCash(state, -price, 'Paid off a raid');
  r.answer = 'paid';
  r.paid = price;
  if (isGangRaid(r)) addGrudge(state, r.by, -Math.ceil(grudgeOf(state, r.by) * (1 - GRUDGE.settleKeeps))); // settled: the grudge halves
  return state;
}

// --- the outcomes ----------------------------------------------------------------------------------

function closeRaid(state, raid, outcome, text) {
  Object.assign(raid, { done: true, outcome, answer: raid.answer ?? outcome });
  state.inbox.unshift({ id: `raid-end-${raid.id}`, type: 'warning', kind: 'raid-end', day: state.day, subject: text.subject, body: text.body, payload: { raidId: raid.id, district: raid.district, outcome }, blocking: false, read: false });
}

/** Walk out the back: nobody hurt; the hall loses what was kept there, needs repairs, and shuts a week. */
function withdraw(state, raid, how = 'We walked out the back before they reached the top of the stairs.') {
  const d = raid.district;
  const cost = withdrawCost(state, d);
  moveCash(state, -(cost.kept + cost.repairs), 'Walked out on a raid: repairs');
  const hall = hallIn(state, d);
  if (hall) hall.shutUntil = state.day + RAID.shutDays;
  const before = heatIn(state, d);
  if (!isGangRaid(raid)) setHeat(state, d, before - RAID.withdrawCools); // the police found nothing; a gang's grudge stays
  raid.answer = raid.answer ?? 'withdraw';
  closeRaid(state, raid, 'withdrew', {
    subject: `We walked out of ${hallName(d)}`,
    body: `${how} They took ${money(cost.kept)} in cash and kit and broke what they could; repairs cost ${money(cost.repairs)}. The hall is shut for a week, until ${weekday(state.day + RAID.shutDays)} (day ${state.day + RAID.shutDays}): its people lie low and take no work. ${isGangRaid(raid) ? `${cap(GANGS[raid.by].name)} still have their grudge (${grudgeOf(state, raid.by)}/10).` : `Heat in ${inText(d)} ${before} → ${heatIn(state, d)}/10.`}`,
  });
}

/** Resolver for kind 'raid' (decisions.js). Mutates state and msg. */
export function RAID_RESOLVER(state, msg, optionId) {
  const raid = (state.raids ?? []).find((r) => r.id === msg.payload.raidId);
  if (!raid || raid.done) return;
  const choice = raidChoices(state, raid).find((c) => c.id === optionId);
  if (!choice || choice.disabled) return;
  if (optionId === 'withdraw') withdraw(state, raid);
  else if (optionId === 'pay') {
    const price = raidPrice(state, raid, { late: true });
    moveCash(state, -price, 'Paid off a raid at the door');
    raid.answer = 'pay';
    raid.paid = price;
    if (isGangRaid(raid)) {
      const before = grudgeOf(state, raid.by);
      addGrudge(state, raid.by, -Math.ceil(before * (1 - GRUDGE.settleKeeps)));
      closeRaid(state, raid, 'paid', { subject: `We settled with ${GANGS[raid.by].name} at the door of ${hallName(raid.district)}`, body: `${money(price)} changed hands on the stairs and they went back down them. Their grudge eases: ${before} → ${grudgeOf(state, raid.by)}/10.` });
    } else closeRaid(state, raid, 'paid', { subject: `We paid them at the door of ${hallName(raid.district)}`, body: `${money(price)} changed hands on the stairs and they went back down them. They'll remember we pay.` });
  } else if (optionId === 'hold') {
    raid.answer = 'hold';
    startRaidFight(state, raid);
  } else return;
  msg.resolved = true;
  msg.blocking = false;
  msg.payload.outcome = choice.label;
}

/**
 * Hold the hall: the raid becomes the job on screen, one fight on the hall's map, whoever is home
 * against the raiders. Mutates the (cloned) state.
 */
export function startRaidFight(state, raid) {
  const d = raid.district;
  const tpl = raidTemplate(d);
  const ops = defenders(state, d);
  const threat = raidThreat(state, d, raid);
  const diff = Math.round(rollTarget({ threat }));
  // A compound can be come at more than one way (data/sites.js `ways`): which one, from the raid's id.
  const ways = waysIn(hallMap(d), hallIn(state, d)?.level ?? 1);
  const way = ways[[...String(raid.id)].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7) % ways.length];
  const floor = floorPieces(hallIn(state, d), way.id);
  // By the front gate (2026-11-12) our people stand on the hall's posts, then wherever there's cover.
  const posted = way.id === 'street' ? postAssignments(state, d, raid, ops).filter((a) => a.op) : [];
  const crew = [...posted.map((a) => a.op), ...ops.filter((o) => !posted.some((a) => a.op.id === o.id))];
  // A big raid's help (2026-12-15): who could be sent for, and a spot on the hall map kept for each.
  const waves = raid.waves ?? (raid.kinds ? null : raidWaves(state, raid, threat));
  const help = waves ? raidHelpers(state, raid, crew.map((o) => o.id)) : null;
  let spots = stageSpots(pickSite(d, raid.id, tpl.id, floor), 'inside', stageNeed(crew.length + (help?.length ?? 0)));
  if (spots && posted.length) {
    const at = posted.map((a) => ({ at: a.at, cover: a.cover, ...(a.high ? { high: true } : {}), post: a.slot }));
    spots = { ...spots, crew: [...at, ...spots.crew.filter((x) => at.every((p) => Math.hypot(p.at[0] - x.at[0], p.at[1] - x.at[1]) >= 16))] };
  }
  // The raid plays on engine 2 (core/fight.js, holdHall; 2026-11-17): the raiders come in at once, the hall's turret fires on its own,
  // and the door holds at the round cap. Fights saved on engine 1 before this finish there.
  const rng = nextRng(state);
  const b = buildFight({
    help, nobodyDies: state.difficulty === 'story',
    type: 'holdHall', diff: fightDiff(diff), threat, site: tpl.district, job: tpl.id, crew, approach: 'loud', risk: 'steady', watched: true,
    raid: { kinds: raid.kinds ?? raidKinds(raid, threat), waves, cap: BATTLE.rounds, turret: hallTurret(state, d), foe: raidBy(raid), foeOne: raider(raid).one },
  }, rng);
  b.auto = false;
  b.startLines = [];
  b.spots = spots;
  // Our people on the hall's posts (by the front gate) start there, in the cover and height the post gives (spots.crew leads with the posts).
  b.runners.forEach((r, i) => { const sp = spots?.crew?.[i]; if (sp?.post) Object.assign(r, { post: sp.post, spot: i, cover: sp.cover, ...(sp.high ? { high: true } : {}) }); });
  b.startLines.push(...startRound(b, nextRng(state))); // the first round's threats are drawn before the orders, as every fight does
  const guardsN = b.enemies.length;
  // A way with a line of its own (the halls' lore, 2026-11-07) opens with it; else "<who> come ...".
  const text = way.line ? `${way.line} ${raidWho(raid)}: ${b.waves ? `the first ${guardsN}` : guardsN} of them, against ${andNames(crew)}.`
    : `${raidWho(raid)} ${way.say ?? 'come through the door'}: ${b.waves ? `the first ${guardsN}` : guardsN} of them, against ${andNames(crew)}.`;
  state.activeMission = {
    jobId: raid.id, templateId: tpl.id, raid: raid.id, build: floor, crewIds: crew.map((o) => o.id), approach: 'loud', days: 0, bribe: 0,
    overwatch: null, wheels: null, standby: null, callIn: 'every', orders: null,
    alert: 0, out: [], pending: null, wentLoud: true, battle: b, fought: true,
    pay: 0, threat, threatDelta: 0, clientId: null, twist: null, askedFor: null, lead: null,
    queue: [{ type: 'battle' }], step: 0, log: [{ kind: 'bad', text }],
    payCut: 0, extraHeat: 0, clientTrust: 0, watched: 0, startedDay: state.day,
    critical: null, stabiliseFailed: false, untreated: [],
    focusOp: null, aborted: false, done: false, result: null, growth: [], graduated: [], learned: {}, report: [text],
    events: [{ kind: 'battle', phase: 'start', from: 'raid', zone: 'inside', text, report: text, ...fightSnapshot(b), stage: stageOf(b) }],
  };
  return state;
}

/**
 * The end of a raid fought on screen (called by mission.js finish for a raid). Anyone the player
 * chose to keep fighting with while down faces the push-on rule; pulling back is walking out. Then
 * the hall's outcome, and a result for the watch screen. Mutates the (cloned) state.
 */
export function finishRaid(state) {
  const am = state.activeMission;
  const raid = (state.raids ?? []).find((r) => r.id === am.raid);
  const crew = am.crewIds.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean);
  const medic = crew.some((o) => canStabilise(o) && !am.untreated.includes(o.id));
  const deaths = [];
  for (const id of am.untreated) {
    const op = state.crew.find((o) => o.id === id);
    if (!op) continue;
    const chance = state.difficulty === 'story' || am.aborted ? 1 : 0.35 + (medic ? 0.3 : 0);
    if (nextRng(state)() < chance) {
      pullThrough(state, op);
      am.report.push(`${op.handle} pulled through. Barely.`);
    } else {
      deaths.push(op);
      am.report.push(`${op.name} "${op.handle}" died of their wounds.`);
    }
  }
  for (const op of deaths) {
    state.crew = state.crew.filter((o) => o.id !== op.id);
    state.memorial.push({ id: op.id, name: op.name, handle: op.handle, role: op.role, color: op.color, age: op.age, marks: op.marks ?? [], day: state.day, cause: `Died holding ${hallName(am.raid && raid?.district)}`, record: recordSummary(op), page: pageCopy(op) });
  }
  for (const op of state.crew) if (deaths.length) op.condition.morale = Math.max(0, op.condition.morale - 15);
  const survivors = crew.filter((o) => !deaths.includes(o));
  for (const op of survivors) {
    addWork(op, WORK_XP.fight);
    op.condition.fatigue = Math.min(100, op.condition.fatigue + 10);
    op.history.push(`Day ${state.day}: ${am.aborted ? 'walked out of' : 'held'} ${hallName(raid?.district)} in a raid`);
  }
  const injuries = survivors.filter((o) => o.condition.injury !== 'healthy').map((o) => `${o.handle} (${o.condition.injury}, ${o.condition.injuryDays}d)`);
  if (raid && !raid.done) {
    if (am.aborted) withdraw(state, raid, 'We pulled back and left by the back stairs.');
    else {
      const d = raid.district;
      const before = heatIn(state, d);
      const gang = isGangRaid(raid);
      if (!gang) {
        setHeat(state, d, before - RAID.holdCools); // seen off: the heat eases
        if (am.pressed) setHeat(state, d, heatIn(state, d) + RAID.pressHeat);
      }
      state.reputation = Math.round(Math.min(100, (state.reputation ?? 0) + RAID.holdRep) * 10) / 10;
      // Beating a gang's men keeps their grudge where it is; the hall's quiet spell buys the time.
      const after = gang ? `${cap(GANGS[raid.by].name)} still have their grudge (${grudgeOf(state, raid.by)}/10), but they'll think twice for a while` : `Heat in ${inText(d)} ${before} → ${heatIn(state, d)}/10`;
      const taken = takenFor(state, `raid:${raid.id}`); // what the attackers left behind (core/loot.js, 2026-11-24)
      if (taken) am.report.push(taken.text);
      closeRaid(state, raid, 'held', {
        subject: `We held ${hallName(d)}`,
        body: `${taken ? `${taken.text} ` : ''}${am.pressed ? 'They backed off down the stairs, for now.' : 'They went back down the stairs and didn\'t come up again.'} ${injuries.length ? `Hurt: ${injuries.join(', ')}.` : 'Nobody hurt.'} ${deaths.length ? `${deaths.map((o) => o.handle).join(', ')} died.` : ''} ${after}; the district hears we held (reputation +${RAID.holdRep}).`.replace(/\s+/g, ' ').trim(),
      });
    }
  }
  const outcome = deaths.length ? 'loss' : am.aborted ? 'aborted' : 'completed';
  am.result = { report: am.report ?? [], outcome, pay: 0, heatGain: 0, injuries, deaths: deaths.map((d) => d.handle), freelance: [], growth: [], graduated: [], client: null, trustChange: 0, raid: raid?.outcome ?? null };
  am.done = true;
}
