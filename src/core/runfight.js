// Engine 2 inside a run (battle rework slice 1c; drafts/SPEC-battle-orders.md sections 2, 10, 15, 16,
// 30): starting one of the five jobs' fights, playing its rounds, the call-ins (death's door, the van,
// the tech under fire), pulling back, and what HP left turn into. The rules of a round are in
// core/fight.js; this is the run's side of it, as core/runbattle.js is for engine 1. Pure, on the cloned
// state passed in. A cycle with core/mission.js on purpose: both are only called at run time.
//
// The fight lives in am.battle with engine: 2. It reaches the rest of the game three ways:
//   - the feed and the plan read the same snapshot shape engine 1 gave them (guards, runners with hp),
//     so the watch screen plays an engine-2 fight without a screen of its own (that is slice 2);
//   - a call-in is am.pending { kind: 'dilemma', id, key, slots } (or 'door' at death's door), answered
//     through describePending / resolvePending like every other call-in, and by the standing orders when
//     the crew is hands-off (fightAnswer);
//   - what a fight does to people is written back at its end (fightInjuries): injuries from HP, the
//     dead (am.fightDead, finished in mission.js finish), and runners left behind (am.missing, slice 1:
//     missing for FIGHT.missingDays, back with a serious injury; slice 4 builds the rescue and the ransom).

import { oppositionOf } from './endings.js';
import { seriousGuard } from './gear.js';
import { nextRng } from './random.js';
import { hashRng, hash01 } from './rng.js';
import { riskLabel } from './risk.js';
import { direct } from './director.js';
import { stageSpots, stageNeed, layoutFight, enemyUnit, paneSpots, paneBroken } from './fightmap.js';
import { runPlace, runSite } from './multimap.js';
import { insideFloorFor, floorSite, runSpots } from './towerfloor.js';
import { BATTLE } from '../data/battle.js';
import { setInjury, wound, effectiveStat, availability, canStabilise, HURT } from './crew.js';
import { helpArrival } from './contracts.js';
import { NAMES } from '../config/names.js';
import { HOME_HALL } from '../data/halls.js';
import { templateById } from './jobs.js';
import { XP } from './development.js';
import { noteInjury, earnedOf } from './earned.js';
import { ALERT_MAX, ordersDecision } from './incidents.js';
import { overwatchOf } from './battle.js';
import { fightLeadOf } from './lead.js';
import { FIGHT, FIGHT_JOBS, ENEMIES, UNCALLED } from '../data/fights.js';
import { FIGHT_TEXT } from '../data/fightText.js';
import { DILEMMAS } from '../data/dilemmas.js';
import { SPECIALISATIONS } from '../data/specialisations.js';
import { noteBowJob } from './specialisations.js';
import { ZONES } from '../data/incidents.js';
import { lineText, storyText, nameList, chanceWord, enemyLabel } from './fighttext.js';
import * as Fight from './fight.js';
import { actors, overwatchOp, driver, standbyReady, opById, grow, record, takeWhy, addNeural } from './run.js';
import { currentStep, advance, exitRun } from './mission.js';
import { copyState, copyStepState } from './copy.js';

/** Story difficulty: a fight never kills a runner (core/fight.js nobodyDies). */
const onStory = (state) => state.difficulty === 'story';

/** The fight type a job plays on engine 2, or null (every other job stays on engine 1; a raid builds its own holdHall fight, core/raids.js startRaidFight). */
export const fightTypeOf = (templateId) => FIGHT_JOBS[templateId] ?? null;

// --- what the feed and the plan read ---------------------------------------------------------------

/** Everyone's health in the shape the feed, the plan and the call-in card read (enemies are "guards"; hp and max in whole hpUnits, the bar's segments, until the HP display). Kept small: every round of a fight is saved in the report. */
// Part B's statuses a body wears (burning, marked, exposed, shaken), for the stage's rings; only while it is up, and only when it has one.
// A pin from Surge Arrow is drawn as its own look, 'shorted' (2026-12-07, the owner's pick "Spark crawl and blackout"): the rule is the same pin.
// knocked: Knocked Back (the shotgun's, 2026-12-17), not a status to the rules but drawn as one while it lasts (the cover badge a step down).
const statusesOf = (e) => { if (e.out || e.fled) return {}; const st = Fight.STATUSES.filter((x) => x !== 'infected' && e[x]).map((x) => (x === 'pinned' && e.pinned.payload === 'surgeArrow' ? 'shorted' : x)); if (e.knocked != null && e.cover !== 'open') st.push('knocked'); return st.length ? { st } : {}; };
/** Everyone's health for a fight's call-in card (ui/jobscreen.js fightHealth): the crew, then each enemy by its own name ("Security officer 1", "Drone 2"). */
export const callinFight = (b) => {
  const snap = fightSnapshot(b);
  const kindOf = new Map(b.enemies.map((e) => [e.n, e.kind]));
  return { runners: snap.runners.map((r) => ({ handle: r.handle, hp: r.hp, max: r.max, down: r.down })), guards: snap.guards.map((g) => ({ n: g.n, name: enemyLabel(kindOf.get(g.n), g.n, b.inside), hp: g.hp, max: g.max, out: g.out })) };
};
export const fightSnapshot = (b) => ({
  // hpExact/maxExact (2026-11-19): the HP itself, for the map's draining bar; hp/max stay in whole hpUnits for older readers and saved reports.
  guards: b.enemies.map((e) => ({ n: e.n, hp: Fight.hpUnits(e.hp), max: Fight.hpUnits(e.max), hpExact: Math.max(0, e.hp), maxExact: e.max, out: e.out || e.fled, ...(e.absorb > 0 ? { plate: e.absorb } : {}), ...(e.infected && !e.out && !e.fled ? { infected: true } : {}), ...statusesOf(e) })),
  runners: b.runners.map((r) => ({ id: r.id, handle: r.handle, hp: Fight.hpUnits(r.hp), max: Fight.hpUnits(r.max), hpExact: Math.max(0, r.hp), maxExact: r.max, down: r.down || r.dead, ...(r.withdrawn ? { gone: true } : {}) })),
});
/**
 * Where everyone stands on the site map, for the live battle view (ui/fightstage.js): core/fightmap.js layoutFight,
 * kept compact for the record (null fields left out). actions: the round's resolved actions (playRound's result), so
 * the picture can show a protector leaning to who they cover. null when the fight has no spots. Staging only.
 */
export function stageOf(b, actions = null) {
  const lay = layoutFight(b, b.spots, { bound: true });
  if (!lay) return null;
  const act = new Map((actions ?? []).map((a) => [a.opId, { kind: a.action, target: a.target ?? null }]));
  const trim = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null && v !== false));
  const units = {};
  for (const r of b.runners) { const u = lay.units[r.id]; units[r.id] = trim({ side: 'crew', guest: r.guest, at: u.at, cover: u.cover, mark: u.mark, stance: u.stance, from: u.from, carried: u.carried, act: act.get(r.id), look: r.look, blow: r.blow, arrow: r.arrow, beam: r.beam, gun: r.assault ? 'assault' : r.aim ? 'rifle' : r.shotgun ? 'shotgun' : null }); } // gun: which gun sound (ui/sound.js); picture only
  for (const e of b.enemies) { const u = lay.units[enemyUnit(e.n)]; units[enemyUnit(e.n)] = trim({ side: 'enemy', n: e.n, kind: e.kind, at: u.at, cover: u.cover, mark: u.mark, stance: u.stance, entrance: u.entrance }); }
  const p = lay.points;
  const panes = paneSpots(b.spots); // glass: the floor's panes, each whole or shot out (ui/fightstage.js)
  // A big raid's help comes in through the back door (2026-12-15, the owner's pick "The door bursts open"): a point behind where the
  // helpers stand, on the far side from the raiders, so their light and their run-in come from behind the crew. Picture only.
  // On a tower floor (phase 5) the help comes in by the floor's own way, one the enemies don't use (b.spots.helpDoor, core/fightmap.js).
  let door = null;
  if (b.help && b.spots?.helpDoor) door = b.spots.helpDoor;
  else if (b.help) {
    const mid = (us) => (us.length ? [us.reduce((n, u) => n + u.at[0], 0) / us.length, us.reduce((n, u) => n + u.at[1], 0) / us.length] : null);
    const helpIds = new Set((b.reinforce ?? []).filter((h) => h.help).map((h) => h.runner.id));
    const all = Object.entries(units).filter(([, u]) => u.at);
    const foe = mid(all.filter(([, u]) => u.side === 'enemy').map(([, u]) => u));
    const ours = all.filter(([id, u]) => u.side === 'crew' && helpIds.has(id)).map(([, u]) => u);
    const near = mid(ours.length ? ours : all.filter(([, u]) => u.side === 'crew').map(([, u]) => u));
    if (near && foe) {
      const dx = near[0] - foe[0], dy = near[1] - foe[1], L = Math.hypot(dx, dy) || 1;
      door = [Math.round(near[0] + (dx / L) * 40), Math.round(near[1] + (dy / L) * 40)];
    } else door = p.van;
  }
  return { seed: b.showcaseSeed ?? 0, round: b.round, type: b.type, van: p.van, perch: p.perch, target: p.target, ...(door ? { door } : {}), ...(b.spots?.glass ? { glass: b.spots.glass } : {}), ...(panes.length ? { panes: panes.map((at) => ({ at, broken: paneBroken(b, at) })) } : {}), ...(b.run ? { run: true } : {}), units }; // run: the map's letterbox while it plays (ui/siteplan.js)
}

/** The screens' view of any fight: engine 2 as the snapshot, engine 1 as it is. */
export const fightView = (b) => (b?.engine === 2 ? fightSnapshot(b) : b);
export const enemiesLeft = (b) => (b.engine === 2 ? Fight.enemiesUp(b).length : b.guards.filter((g) => !g.out).length);

// Which stat a line grows, as a runner's incident does (core/runbattle.js).
// Since 2026-12-01 (the stat line's slice 2) a line can name its own stat (`stat`: an attack's Shooting or Close combat); a close blow that lands
// grows Strength too, a shot that misses a runner grows their Agility, and closing in or making for the van grows Speed (`GROWS_NO_ROLL`: no roll).
const GROWS = { attack: 'combat', jam: 'tech', stabilise: 'medical', patch: 'medical' };
const GROWS_NO_ROLL = { close: 'speed', board: 'speed', carry: 'speed' };
/** [[opId, stat]] a round's line teaches, at XP.incident each. */
export function growsOf(l) {
  if (l.actor && GROWS_NO_ROLL[l.kind]) return [[l.actor, GROWS_NO_ROLL[l.kind]]];
  if (l.kind === 'shot' && l.key === 'shotMiss' && l.targetId) return [[l.targetId, 'agility']];
  if (!l.actor || !GROWS[l.kind] || !(l.roll || l.sure)) return []; // sure: a trauma kit's patch or stabilise, no roll, still practice (2026-12-22)
  const out = [[l.actor, l.stat ?? GROWS[l.kind]]];
  if (l.close && l.success) out.push([l.actor, 'strength']);
  return out;
}
// A line's kind as the plan's animation knows it; everything else is a note it ignores.
const CUE = { attack: 'shoot', shot: 'guard', overwatch: 'overwatch', stabilise: 'stabilise', patch: 'patch', turret: 'turret' };
// Only what the feed, the plan and the report read, so a year of saved reports stays small.
export const feedLine = (l) => ({
  kind: CUE[l.kind] ?? 'note', rule: l.kind, key: l.key ?? null, slots: l.slots ?? {}, text: l.text, actor: l.actor ? { id: l.actor, handle: l.actor } : null, guard: l.enemy ?? null, targetId: l.targetId ?? (typeof l.target === 'string' ? l.target : null),
  ...(l.burst ? { burst: true } : {}), ...(l.close ? { close: true } : {}), ...(l.counter ? { counter: true } : {}), ...(l.first ? { first: true } : {}), ...(l.beam ? { beam: true } : {}), ...(l.bank ? { bank: true, bankFrom: l.bankFrom } : {}), ...(l.overcharge ? { overcharge: true } : {}), ...((l.kind === 'pin' || l.kind === 'expose') && l.payload ? { payload: l.payload } : {}), ...(l.rend ? { rend: true } : {}), ...(l.answer ? { answer: l.answer } : {}), ...(l.answerBy ? { answerBy: l.answerBy } : {}), ...(l.cashed ? { cashed: l.cashed } : {}), ...(l.jumpFrom != null ? { jumpFrom: l.jumpFrom } : {}), ...(l.callers?.length ? { callers: l.callers } : {}), ...(l.actors?.length ? { actors: l.actors } : {}), ...(l.targets?.length ? { targets: l.targets } : {}), ...(l.heals ? { heals: l.heals } : {}), ...(l.shieldedBy ? { shieldedBy: l.shieldedBy } : {}), ...(l.covering ? { covering: l.covering } : {}), ...(l.cracked ? { cracked: true } : {}), ...(l.pierced ? { pierced: true } : {}), ...(l.shatter ? { shatter: true } : {}), ...(l.owLeft != null ? { owLeft: l.owLeft, owUses: l.owUses } : {}), ...(l.sniper ? { sniper: true } : {}), ...(l.at ? { at: l.at } : {}),
  success: l.success ?? null, damage: Fight.hpUnits(l.damage ?? 0), heal: Fight.hpUnits(l.heal ?? 0), ...(l.damage > 0 ? { hpDamage: l.damage } : {}), ...(l.heal > 0 ? { hpHeal: l.heal } : {}), ...(l.left != null ? { hpLeft: Math.max(0, l.left) } : {}), ...(l.strong ? { strong: true } : {}), kit: l.kit ?? null, dropped: !!l.dropped, ...(l.left != null && l.max ? { left: Fight.hpUnits(l.left), max: Fight.hpUnits(l.max) } : {}), ...(l.roll ? { die: l.roll.die, need: l.roll.need, value: l.roll.value } : {}),
  ...(l.order ? { order: l.order, from: l.from } : {}), ...(l.reaim ? { reaim: l.reaim } : {}),
  ...(l.slug ? { slug: true } : {}), // the shotgun's Slug (2026-12-17)
  ...(l.helpShot ? { helpShot: true, ...(l.saved ? { saved: l.saved } : {}) } : {}), // Dig in's arrival shot (2026-12-19)
  ...(l.cone != null ? { cone: l.cone } : {}), ...(l.kind === 'cone' ? { aim: l.aim, half: l.half, reach: l.reach, ...(l.out ? { out: true } : {}) } : {}), // the shotgun's cone (2026-12-16)
});

const names = (b, ids) => nameList(ids.map((id) => b.runners.find((r) => r.id === id)?.handle ?? id));

// --- starting a fight ------------------------------------------------------------------------------

/**
 * Where the fight is staged on the site map (core/fightmap.js stageSpots; the live battle view): the job's site, as
 * engine 1 picks it (multimap.js runSite), where the district stands its fights on the map. Staging
 * only: no rule reads it. null where the district has no fight spots. Also used by the save migration (v63).
 */
export function fightStage(district, am, zone, crew, tpl = { district }) {
  const p = runPlace(am, tpl);
  if (p.inside) return stageSpots(runSite(am, tpl), 'target', stageNeed(crew)); // a tower floor's fight is staged at its target's door
  if (!p.kind && !BATTLE.spotsIn.includes(p.district)) return null;
  return stageSpots(runSite(am, tpl), zone, stageNeed(crew));
}

/**
 * The run's leaders as the fight takes them (slice 3; core/lead.js): the inside leader if they are in this fight (with the Nerve they lend),
 * and the chair (on overwatch, out of the fight) with the times it may re-order a runner and whether it reads the next move early. null: none.
 */
export const fightLead = (state, am, able) => fightLeadOf(am.leaders?.inside ? opById(state, am.leaders.inside) : null, am.leaders?.chair ? opById(state, am.leaders.chair) : null, able);

/**
 * The fight as startFight builds it (split out 2026-12-22 for the backup call's read): its type, the crew, the floor or the site's ground
 * and the help on b.help (not yet sent). Writes nothing into the state or the run, so the read can build it again with each helper;
 * startFight sets the floor on the run and says the dark's note. `rng` is the run's stream for the real fight, a fixed one for a read.
 */
export function buildBreakout(state, am, tpl, id, zone, diff, able, { ambush = false, mode = null, help = null, rng }) {
  // The pickup is the way out: the authored finale, or a fight with nothing but the walk out queued afterwards.
  // A fight earlier in the run is a rout like the yard's: put them down, then carry on.
  const later = am.queue.slice(am.step + 1).some((q) => q.type !== 'zone' || q.zone !== 'out');
  // A loud run's breakout (mission.js queueBreakout, 2026-12-18) is always the way out: hold until the van comes, then board.
  const breakout = id === 'breakout';
  const wayOut = (breakout && mode !== 'hold') || (fightTypeOf(am.templateId) === 'holdExtract' && (id === 'finaleFight' || !later));
  const type = breakout ? (mode === 'hold' ? 'holdYard' : 'holdExtract') : fightTypeOf(am.templateId) === 'holdExtract' && !wayOut ? 'holdYard' : fightTypeOf(am.templateId);
  const wheels = driver(state, am);
  const sb = type === 'holdExtract' ? standbyReady(state, am) : null; // standby rides with the van
  const ow = overwatchOf(overwatchOp(state, am), am.overwatch, zone);
  if (ow && Fight.everyRound(ow)) { // the sniper's HP on the perch (FIGHT.sniper), as a runner's: their max, less a light wound
    const op = overwatchOp(state, am); ow.max = Fight.maxHp(op); ow.guard = seriousGuard(op); ow.hp = Math.max(1, ow.max - (op.condition?.injury === 'light' ? FIGHT.lightWoundHp : 0));
  }
  const b = Fight.buildFight({
    type, diff: Fight.fightDiff(diff), closed: ZONES[zone]?.open === false, threat: am.threat ?? tpl.threat, site: tpl.district, opposition: oppositionOf(tpl, am.jobId),
    job: breakout || (tpl.finaleFight && id !== 'finaleFight') ? null : tpl.id, waveKey: am.jobId, crew: able, approach: am.approach, ride: tpl.pickup ?? null,
    overwatch: ow, wheels: wheels ? { id: wheels.id, handle: wheels.handle, value: effectiveStat(wheels, 'piloting', { approach: am.approach }).value, ...(canStabilise(wheels) ? { keeps: true } : {}) } : null,
    standbyOp: sb, risk: ['cautious', 'steady', 'committed'].includes(am.orders) ? am.orders : 'steady', lead: fightLead(state, am, able),
    watched: am.callIn !== 'never' && !(am.away && !am.away.command),
    run: mode === 'run', helpShot: mode === 'hold', help, nobodyDies: onStory(state),
  }, rng);
  // A passed roll on a loud run's guard (mission.js): that guard is put down quietly, and the rest get no shot in round 1.
  if (ambush) { b.ambush = true; Fight.startClose(b); if (b.enemies.length > 1 && Fight.breaks(b.enemies.at(-1).kind)) b.hiredTotal[0] -= 1; if (b.enemies.length > 1) b.enemies.pop(); }
  b.auto = false;
  b.startLines = [];
  // A fight that goes inside (data/towers.js INSIDE_FIGHTS; phase 5 slice 2: Relay Courier's dig-in) is fought on a tower floor: the
  // run's map is the floor from here on (core/multimap.js runSite), and b.spots carry the floor's ways in and the help's door.
  // Slice 4 (2026-12-19, save v137): the fight knows its floor (b.inside: the floor's number and the way the help comes in, the lift or
  // a stair), so it says the floor's own words (core/fight.js: the goal, corporate security's names, the arrivals), and the first fight
  // inside that the player watches says once how the dark works (state.insideSeen).
  // 2026-12-20 (the floor is the job's): the floor is set as the crew reaches the zone inside (core/mission.js enterZone), so every fight
  // from there on is on it, a run to the lift included (the ride is the lift: b.ride). A way-out fight on a run saved before that, still
  // on the street past the way in, goes up to the floor here as slice 4 had it.
  const inside = am.insideFloor ?? (mode && am.zone !== 'in' ? insideFloorFor(am.templateId, am.jobId) : null);
  if (inside) {
    b.inside = { floor: inside.floor, way: floorSite(inside).fight.helpWay, ...(inside.room ? { room: inside.room } : {}) };
    b.ride = 'lift'; // on a floor the way out is the passenger lift the crew came up in (the van's rules: core/fight.js; 2026-12-20)
  }
  // The way out has no fight spots of its own: it is fought across the inside ground, on the way back to the van (2026-12-19).
  b.spots = fightStage(tpl.district, am, zone === 'out' ? 'inside' : zone, able.length, tpl);
  // A run to the lift on a job's floor (2026-12-20): stops along the way to it for the bounding (core/towerfloor.js runSpots; picture only).
  if (b.run && inside && b.spots) b.spots.crew.push(...runSpots(floorSite(inside), b.spots));
  return b;
}

/** An unsaved danger incident on one of the five jobs turns into an engine-2 fight (core/runbattle.js startBattle hands it here). */
export function startFight(state, am, tpl, inc, id, zone, diff, able, { ambush = false, mode = null, helperId = null } = {}) {
  // The way out after going loud (2026-12-19, mission.js resolvePending 'wayout'): mode 'run' (Run and gun) or 'hold' (Dig in; 2026-12-22,
  // the backup call: with the one runner picked, helperId, or alone). The fight itself is built by buildBreakout.
  if (!am.insideFloor && mode && am.zone !== 'in') { const f = insideFloorFor(am.templateId, am.jobId); if (f) am.insideFloor = f; }
  const help = mode === 'hold' && helperId ? wayOutHelpers(state, am, tpl).filter((h) => h.op.id === helperId) : [];
  const b = buildBreakout(state, am, tpl, id, zone, diff, able, { ambush, mode, help: help.length ? help : null, rng: nextRng(state) });
  const breakout = id === 'breakout';
  const type = b.type;
  if (b.inside && b.watched && !state.insideSeen) { state.insideSeen = true; b.startLines.push({ kind: 'note', key: 'inside.first', slots: {}, text: lineText('inside.first') }); }
  am.battle = b;
  am.fought = true;
  if (mode === 'hold' && Fight.canSendHelp(b)) callHelp(state, am); // Dig in: the help is sent for as the choice is made
  // The Firestarter's gate (2026-12-11): a job on which they fought carrying Incendiary Rounds (the payload as the fight plays it), counted as
  // its first such fight starts: once a job however many fights it holds (`am.incendiaryFought`, the ids counted; missing reads as none).
  for (const r of b.runners.filter((x) => Fight.payloadOf(x)?.id === 'incendiary' && !(am.incendiaryFought ?? []).includes(x.id))) {
    const op = opById(state, r.id);
    if (op) { noteBowJob(op, 'incendiary'); am.incendiaryFought = [...(am.incendiaryFought ?? []), r.id]; }
  }
  if (am.alert >= ALERT_MAX && !am.wentLoud) am.alertDue = true;
  const objective = breakout && mode === 'run' ? `Run and gun: they push for the ${b.ride ?? 'van'} cover to cover, and you watch. Anyone who goes down is carried, and nobody is left behind.`
    : breakout && mode === 'hold' ? `Dig in: put down or scare off every enemy, then make for the ${b.ride ?? 'van'}. More keep coming, ${b.help?.offer.length ? `but ${nameList(b.help.offer.map((o) => o.runner.handle))} ${b.help.offer.length === 1 ? 'is' : 'are'} on the way to help` : 'and nobody is on the way to help'}.`
    : breakout ? `You went loud, so you fight your way out. Hold them off until the ${b.ride ?? 'van'} pulls in, then everyone boards. Anyone not aboard when it leaves is left behind.`
    : id === 'finaleFight' ? `${tpl.finaleFight.text} Anyone not aboard when it leaves is left behind.`
    : type === 'holdHack' ? `Keep ${b.runners.find((r) => r.id === b.goal.protect)?.handle ?? 'the tech'} working.`
    : type === 'holdYard' ? 'Put them down or break them: more keep coming.'
    : b.inside ? 'The way out: this is the last stand before the lift. Hold the line until it reaches the floor, then everyone gets in. Anyone not in when its doors close is left behind.'
    : `The way out: this is the last stand before the ${b.ride ?? 'van'}. Hold the line until it pulls in, then everyone boards. Anyone not aboard when it leaves is left behind.`;
  const text = `It's a fight: ${b.enemies.length} against ${b.runners.map((r) => r.handle).join(', ')}.${ambush ? ' You have the jump on them: they get no shot in round one.' : ''} ${objective}`;
  record(am, { kind: 'battle', phase: 'start', from: id, zone, text, report: text, ...fightSnapshot(b), stage: stageOf(b) });
  am.log.push({ kind: 'bad', text });
  am.report = [...(am.report ?? []), text];
  am.queue.splice(am.step + 1, 0, { type: 'battle' });
  advance(state);
  drawAhead(state, am);
}

// --- playing a round -------------------------------------------------------------------------------

/**
 * Every fight draws the coming round's threats first, at every pace, so the screen can show what each enemy means
 * to do (and the chances) before the player gives orders, and so the same seed gives the same fight whether or not
 * anyone watched. runFight keeps a fallback draw for fights saved before this (mid-fight saves).
 */
function drawAhead(state, am) {
  const b = am.battle;
  if (b && !b.end && !b.drawn) b.startLines.push(...Fight.startRound(b, nextRng(state)));
}

/**
 * Who is near a fight in this district today without having been sent (2026-12-25, UNCALLED): free, unhurt and rested runners of the tong who
 * live there, or who live in the next district and are passing through today. [{ op, how: 'home' | 'passing', partner }], partner: the handle
 * of someone in the fight they are partners with, or null.
 */
export function nearby(state, am, district = templateById(am.templateId)?.district) {
  const busy = new Set([...am.crewIds, am.overwatch?.id, am.wheels, am.standby?.id]);
  const inIt = (am.battle?.runners ?? []).filter((r) => !r.withdrawn && !r.dead && !r.guest);
  return state.crew.filter((op) => !op.freelance && !busy.has(op.id) && availability(state, op).ok && op.condition.injury === 'healthy' && op.condition.fatigue <= UNCALLED.tired)
    .map((op) => {
      const rounds = helpArrival(op, district); // 2: the same district, 3: the next one
      const how = rounds <= 2 ? 'home' : rounds === 3 && hash01(state.seed, state.day, op.id, 'passing') < UNCALLED.passing ? 'passing' : null;
      return how && { op, how, partner: inIt.find((r) => earnedOf(op, 'crew_anchor', { partner: r.id }))?.handle ?? null };
    }).filter(Boolean);
}

/**
 * A runner nobody sent for (owner, 2026-12-25; drafts/OPTIONS-core-loop.md G2): at the end of a round in which more enemies came in, or with someone
 * down or badly hurt, one runner who is near may turn up, a partner first, and fights from the next round. Never in round 1. Once a job, on main jobs only (no raid, post or journey), not in Run and gun or once the van
 * is boarding. The draw is the fight's own (a hash, never the run's stream), so a fight without one plays as it always did, and no plan or
 * call ever counts on it. They are not on the job: they fight as `guest` (never down, dead or left behind) and go home after.
 */
function turnUp(state, am, lines) {
  const b = am.battle;
  if (am.uncalled || am.raid || am.post || am.expedition || b.end || b.run || b.round < 2 || (b.type === 'holdExtract' && b.stage === 1) || !Fight.enemiesUp(b).length) return [];
  if (!b.runners.some((r) => !r.dead && !r.withdrawn && (r.down || r.hp <= r.max * UNCALLED.hurt)) && !lines.some((l) => l.kind === 'arrive')) return [];
  const near = nearby(state, am);
  if (!near.length) return [];
  const partners = near.filter((x) => x.partner);
  const chance = UNCALLED.chance + UNCALLED.each * Math.min(UNCALLED.most, near.length - 1) + (partners.length ? UNCALLED.partner : 0);
  const draw = hashRng(state.seed, 'uncalled', am.jobId, am.step);
  if (draw() >= chance) return [];
  const from = partners.length ? partners : near;
  const { op, how, partner } = from[Math.floor(draw() * from.length)];
  const seat = b.runners.length + (b.reinforce ?? []).filter((h) => !h.in).length;
  const runner = { ...Fight.runnerOf(op, am.approach, seat, [...actors(state, am), op]), guest: true };
  am.uncalled = [{ id: op.id, how, partner }];
  return Fight.joinUncalled(b, runner, { how, partner });
}

/**
 * Play the fight's next round (the same call as engine 1's runBattle). change: Take Command at the round's
 * boundary, { risk, orders: { [opId]: ORDER } }; anyone without a new order keeps theirs (the crew's own, or
 * what the player set). Before the round resolves, an authored dilemma that holds pauses the fight as a call-in
 * (once per situation); the drawn threats wait with it. After it: the fight's end maps onto the run, and a
 * runner at death's door calls a watched fight in (unwatched crews on cautious or steady pull back).
 */
export function runFight(prev, change = {}) {
  const am0 = prev.activeMission;
  if (!am0?.battle || am0.battle.engine !== 2 || currentStep(am0)?.type !== 'battle' || am0.pending || am0.critical) return prev;
  const state = copyStepState(prev);
  const am = state.activeMission;
  const b = am.battle;
  if (change.risk && !(change.risk === 'committed' && am.patched?.length)) Fight.setRisk(b, change.risk); // committed is closed with a patched-up runner along (2026-12-25)
  for (const [id, o] of Object.entries(change.orders ?? {})) Fight.setOrder(b, id, o);
  if (change.sniper) Fight.setSniperOrder(b, change.sniper); // the sniper's order (2026-12-09)
  for (const [id, s] of Object.entries(change.stepCall ?? {})) Fight.setStepCall(b, id, s === 'call' ? null : s); // the shotgun's stance (2026-12-16)
  const rng = nextRng(state);
  if (!b.drawn) b.startLines.push(...Fight.startRound(b, rng));
  // A dilemma situation that has passed can come up again; one that still holds does not repeat.
  for (const key of Object.keys(b.dilemmasFired)) if (!Fight.dilemmaHolds(b, key.split(':')[0])) delete b.dilemmasFired[key];
  const due = b.run ? null : Fight.dueDilemmas(b)[0]; // a run is watched, not ordered: no call-ins inside it
  if (due) {
    b.dilemmasFired[due.key] = true;
    am.pending = { kind: 'dilemma', id: due.id, key: due.key, day: state.day, slots: slotsFor(b, due), subjects: due.subjects };
    return state;
  }
  // Hands-off (2026-12-15): a crew left to fight a big raid sends for help itself as soon as anyone is hit. Any later and it comes too late:
  // one round can take someone from half to down, and a steady crew pulls out that round (docs/sims/raid-help-2026-12-15.md).
  // Hit means hit in this fight: someone who came in carrying an old wound has not been hit yet (b.help.hp0, their HP when first asked).
  if (b.auto && b.help && !b.help.hp0) b.help.hp0 = Object.fromEntries(b.runners.map((r) => [r.id, r.hp]));
  const hurt = b.auto && Fight.canSendHelp(b) && b.runners.find((r) => !r.dead && !r.withdrawn && (r.down || r.hp < (b.help.hp0[r.id] ?? r.max)));
  if (hurt) { b.startLines.push({ kind: 'standby', key: 'helpCalledAuto', slots: { target: hurt.handle }, help: true, text: lineText('helpCalledAuto', { target: hurt.handle }) }); callHelp(state, am); }
  return playOn(state, am, rng);
}

/** Send for help in a big raid (2026-12-15): Fight.sendForHelp, and the helpers join the job (its crew, out for the day). Mutates state. */
function callHelp(state, am) {
  const b = am.battle;
  const offer = b.help.offer.map((o) => o.runner.id);
  b.startLines.push(...Fight.sendForHelp(b));
  am.crewIds = [...am.crewIds, ...offer.filter((id) => !am.crewIds.includes(id))];
  for (const id of offer) { const op = opById(state, id); if (op) op.condition.awayUntil = Math.max(op.condition.awayUntil ?? 0, state.day + 1); }
}

/** The player sends for help between rounds of a big raid (the fight screen's Send for help). Returns a new state. */
export function sendHelp(prev) {
  const am0 = prev.activeMission;
  if (!am0?.battle || am0.battle.engine !== 2 || am0.pending || !Fight.canSendHelp(am0.battle)) return prev;
  const state = copyStepState(prev);
  callHelp(state, state.activeMission);
  return state;
}

/** The round itself, once nothing is waiting on a call: play it, record it, and see whether the fight is over. */
function playOn(state, am, rng) {
  const b = am.battle;
  if (onStory(state)) b.nobodyDies = true; // a fight saved before 2026-12-25 doesn't carry it
  const r = Fight.playRound(b, rng);
  const lines = [...b.startLines, ...r.lines];
  b.startLines = [];
  lines.push(...turnUp(state, am, lines));
  if (b.overwatch && am.overwatch) {
    am.overwatch.left = b.overwatch.left;
    if (r.neural) addNeural(opById(state, b.overwatch.id), r.neural);
  }
  am.extraHeat += r.heat;
  // Someone dying who has been stabilised is back to a serious wound and out of danger (engine 1's rule, core/runbattle.js).
  for (const x of b.runners.filter((y) => y.stable && !y.dead && (am.untreated ?? []).includes(y.id))) {
    am.untreated = am.untreated.filter((id) => id !== x.id);
    setInjury(opById(state, x.id), 'serious');
  }
  for (const l of lines) for (const [id, stat] of growsOf(l)) { const op = opById(state, id); if (op) grow(state, am, op, stat, XP.incident); }
  const up = enemiesLeft(b);
  const text = `Round ${b.round}: ${up ? `${up} still up` : 'nobody left shooting'}.`;
  // The director tells the round (core/director.js): it reads the round and changes no rule. Its beats point at the event's lines by index.
  const told = direct(b, { ...r, lines }, b.director);
  b.director = told.memory;
  const beats = told.beats.map((x) => ({ tier: x.tier, lines: x.lines.map((l) => lines.indexOf(l)), focus: x.focus, key: x.key, slots: x.slots, holdMs: x.holdMs }));
  record(am, { kind: 'battle', phase: 'round', round: b.round, text, lines: lines.map(feedLine), beats, ...fightSnapshot(b), stage: stageOf(b, r.actions) });
  am.log.push({ kind: up ? 'bad' : 'good', text });
  for (const id of b.runners.filter((x) => x.dead).map((x) => x.id)) if (!(am.fightDead ?? []).includes(id)) am.fightDead = [...(am.fightDead ?? []), id];
  return afterRound(state, am);
}

// A fight that ends this way leaves the run going (the objective done, or the van gone with those it could carry);
// any other end is a pull back: the objective is lost, the crew comes home at the usual cost.
const GOES_ON = new Set(['won', 'lostRunner', 'leftBehind', 'held']);

/** What happens after a round: the fight goes on, ends, or (watched, someone at death's door) asks. */
function afterRound(state, am) {
  const b = am.battle;
  const end = b.end;
  // Run and gun (2026-12-19): whoever goes down is carried from the round they fall, whatever the orders and with the van in or not, as long as
  // someone is standing to carry them (else the usual rules below: the crew pulls back or the player is asked).
  if (b.run && (!end || end.result === 'extracted')) {
    const downed = b.runners.filter((x) => x.down && !x.dead && !x.fightOn && !x.aboard);
    if (downed.length && downed.every((x) => canClear(b, x.id))) {
      b.end = null;
      for (const x of downed) carryDowned(state, am, b, x);
      return afterRound(state, am);
    }
  }
  if (!end) { drawAhead(state, am); return state; }
  // Death's door: someone went down and the crew would pull back. A watched crew asks first (the player's call;
  // the death rule); a hands-off one pulls back on its own, as hands-off crews always have.
  // A hands-off crew decides on its orders: Steady drags them clear and fights on, Cautious pulls back (2026-12-15).
  if (end.result === 'extracted') {
    const downed = b.runners.find((x) => x.down && !x.dead && !x.fightOn && !(x.stable && b.type === 'holdHack' && b.stage === 1)); // on the way out a runner the medic has steadied is not at death's door
    if (downed && am.callIn !== 'never') { b.end = null; am.pending = { kind: 'door', opId: downed.id, day: state.day }; return state; }
    if (downed && ordersDecision('door', am.orders ?? 'steady', { canClear: canClear(b, downed.id), cleared: clearedIn(b) }).id === 'clear') {
      b.end = null;
      clearDowned(state, am, downed, { why: 'Someone went down, so the crew dragged them into cover and fought on one short.' });
      return afterRound(state, am); // anyone else down is the orders' call too
    }
  }
  // On the way out the hack is already done: breaking off keeps the objective (and the pay), at the cost of whoever is down.
  if (GOES_ON.has(end.result) || (end.result === 'extracted' && b.type === 'holdHack' && b.stage === 1)) return endFight(state, am);
  // The fight card already says why (the retreat's text); the exit card adds only the call and the cost, never the same sentence again (2026-11-19).
  return retreatFight(state, am, { text: end.text, choice: 'They pull back', why: null });
}

/** Can the crew drag this downed runner clear and fight on? Only with someone else still standing in the fight. */
/** How many are already out of it, dragged clear (or pushed on for and then steadied: orders never push, so for a hands-off crew these are its clears). */
export const clearedIn = (b) => (b?.runners ?? []).filter((r) => r.down && r.fightOn && r.stable && !r.dead).length;
export const canClear = (b, id) => !!b && b.runners.some((r) => r.id !== id && !r.down && !r.dead && !r.withdrawn && !r.aboard);

/**
 * Get them clear and fight on (2026-12-15): the downed runner is dragged into cover, out of danger (stable: they do not
 * bleed, and nobody fights over them) with a serious wound, and sits out the rest of the job; the crew fights on one short.
 * fightOn keeps them from pulling the crew back again. fightInjuries notes the wound and takes them off the job.
 */
function clearDowned(state, am, x, { text = null, choice = null, why = null } = {}) {
  const op = opById(state, x.id);
  x.fightOn = true;
  x.stable = true;
  setInjury(op, 'serious'); // how bad it is comes out at the fight's end (knockedDown)
  const report = `The crew dragged ${op.handle} into cover and kept fighting one short.`;
  record(am, { kind: 'decision', text: text ?? storyText('callin.deathsDoor', onStory(state), { who: op.handle }), choice: choice ?? `Get ${op.handle} clear and fight on`, why, report, choiceCost: {} });
  am.log.push({ kind: 'bad', text: report });
  am.report = [...(am.report ?? []), report];
}

/** Run and gun: the nearest of the crew still standing gets a downed runner over their shoulder (stable, as clearDowned) and keeps going. */
function carryDowned(state, am, b, x) {
  const by = b.runners.filter((r) => r.id !== x.id && !r.down && !r.dead && !r.withdrawn && !r.aboard).sort((p, q) => (q.carrying ? 0 : 1) - (p.carrying ? 0 : 1) || p.seat - q.seat)[0];
  const op = opById(state, x.id);
  x.fightOn = true; x.stable = true; x.carriedBy = by?.id ?? null;
  if (by) by.carrying = x.id;
  if (by) for (const y of b.runners) if (y.carriedBy === x.id) y.carriedBy = by.id; // a carrier who falls: whoever picks them up takes theirs too
  setInjury(op, 'serious'); // how bad it is comes out at the fight's end (knockedDown)
  const report = `${by?.handle ?? 'The crew'} got ${op.handle} over their shoulder and kept going.`;
  b.startLines.push({ kind: 'standby', key: 'runCarry', slots: { who: by?.handle ?? '', target: op.handle }, actor: by?.id ?? null, target: x.id, text: lineText('runCarry', { who: by?.handle ?? '', target: op.handle }) });
  am.log.push({ kind: 'bad', text: report });
  am.report = [...(am.report ?? []), report];
}

/**
 * Who can come from home for Dig in (2026-12-19; every one of them since the backup call, 2026-12-22, up to BACKUP.rows): anyone free who
 * is not on this job (the raids' rule, core/raids.js raidHelpers), the first to get there first, then the best shot, each with the rounds
 * it takes (contracts.js helpArrival). Not for an away crew.
 */
export function wayOutHelpers(state, am, tpl = templateById(am.templateId)) {
  if (am.away || am.raid) return [];
  return state.crew.filter((op) => !op.freelance && !am.crewIds.includes(op.id) && op.id !== am.standby?.id && op.id !== am.overwatch?.id && availability(state, op).ok)
    .map((op) => ({ op, delay: helpArrival(op, tpl.district), from: NAMES.districtsInText[op.hall ?? HOME_HALL] ?? null }))
    .sort((a, b) => a.delay - b.delay || (b.op.stats.combat ?? 0) - (a.op.stats.combat ?? 0))
    .slice(0, BACKUP.rows);
}

/** The backup call's read (2026-12-22): how many runners it lists, and how many line-ups and fights each row's risk is played over. */
export const BACKUP = { rows: 6, builds: 3, runs: 24 };
const backupCache = new Map();

/** Who is coming for the crew, as a call names them (2026-12-22; data/fightText.js foes.*): the side by its enemies, else "the enemies". */
export function foesWord(b) {
  const kinds = b.enemies.map((e) => e.kind);
  const machine = (k) => (ENEMIES[k]?.foeTags ?? []).includes('synthetic');
  const key = kinds.some((k) => ['police', 'riotPolice', 'policeDrone', 'policeGunDrone'].includes(k)) ? 'police'
    : kinds.length && kinds.every(machine) ? 'drones'
      : kinds.some((k) => ['corp', 'secforce', 'juggernaut'].includes(k)) ? (kinds.some(machine) ? 'corpDrones' : 'corp')
        : kinds.length && kinds.every((k) => k === 'hired') ? 'hired' : 'enemies';
  return FIGHT_TEXT[`foes.${key}`];
}

/** What the read depends on, as the cache's key: the save, the step, and everyone who could be in the fight. */
function backupKey(state, am, able, helpers) {
  const who = (o) => [o.id, o.condition?.injury ?? null, Object.values(o.stats ?? {}), o.gear ?? null, o.build ?? null];
  return JSON.stringify([state.seed, onStory(state), am.jobId, am.step, state.day, am.orders ?? null, am.insideFloor?.floor ?? null, able.map(who), helpers.map((h) => [...who(h.op), h.delay])]);
}
const keepBackup = (key, read) => {
  if (backupCache.size > 50) backupCache.clear();
  backupCache.set(key, read);
  return read;
};
/** Keep a read worked out elsewhere (the worker's) for this state. */
export const addBackupRead = (state, am, tpl, able, read) => { keepBackup(backupKey(state, am, able, wayOutHelpers(state, am, tpl)), read); };

/**
 * The backup call's read (owner, 2026-12-22; drafts/PLAN-backup-call.md): the dig-in fight played ahead with nobody sent, and with each
 * runner who could come arriving in their round. Each row's `harm` is the share of fights in which someone (a helper included) goes
 * down, dies or is left behind, and `risk` its word (core/risk.js riskLabel of the rest). Every row is played on the same line-ups
 * and seeds, so rows differ only by who comes and when. Luck never counts: nobody uncalled is in it. Never moves the run's stream.
 * It is slow (a fifth of a second or more with six runners free), so `risks: false` gives what is known without playing a fight: the
 * whole read if it is kept already, else the rows without their risks and `reading: true` (ui/backupread.js has the worker play it).
 * Run and gun is read the same way (`run`), so the three ways can be weighed. { run, alone: { harm, risk }, helpers: [{ op, delay, from, harm, risk }], foes, floor }
 */
export function backupRead(state, am, tpl, diff, able, { risks = true } = {}) {
  const helpers = wayOutHelpers(state, am, tpl);
  const key = backupKey(state, am, able, helpers);
  if (backupCache.has(key)) return backupCache.get(key);
  const first = buildBreakout(state, am, tpl, 'breakout', 'out', diff, able, { mode: 'hold', rng: hashRng('backup', am.jobId ?? am.templateId, 0) });
  const known = { foes: foesWord(first), floor: first.inside?.floor ?? null };
  if (!risks) return { run: null, alone: null, helpers, ...known, reading: true };
  const play = (help, mode = 'hold') => {
    let harm = 0;
    for (let i = 0; i < BACKUP.builds; i++) {
      const b = buildBreakout(state, am, tpl, 'breakout', 'out', diff, able, { mode, help: help ? [help] : null, rng: hashRng('backup', am.jobId ?? am.templateId, i) });
      if (help) Fight.sendForHelp(b);
      harm += (Fight.fightOdds(b, BACKUP.runs).harm ?? 0) / BACKUP.builds;
    }
    return { harm, risk: riskLabel(1 - harm) };
  };
  const read = { run: play(null, 'run'), alone: play(null), helpers: helpers.map((h) => ({ ...h, ...play(h) })), ...known };
  return keepBackup(key, read);
}

// --- the end ---------------------------------------------------------------------------------------

/**
 * Someone who went down in a fight and is out of it (2026-12-25, core/crew.js HURT): some knockdowns are a serious wound, the rest a week's
 * light one, by a hash (no roll moves). Always serious for a runner who came in badly hurt or patched up, or who was fought on over; one who
 * went out patched up is also noted (am.patchedDown), since the old wound may kill them at the job's end (mission.js finish), whatever the
 * crew does next. `x`: them in the fight, if they were in it. Returns the wound, or null for someone still dying.
 */
export function knockedDown(state, am, op, x = null) {
  const old = !!am.patched?.includes(op.id);
  if (old && !am.patchedDown?.includes(op.id)) am.patchedDown = [...(am.patchedDown ?? []), op.id];
  if (x?.fightOn && !x.stable) return null;
  if (am.patched?.length && !am.downed?.includes(op.id)) am.downed = [...(am.downed ?? []), op.id]; // who can still look after a patched-up runner (mission.js oldWoundRisk)
  const was = x?.badlyHurt || x?.pushed || (!x && op.condition.injury === 'serious');
  const bad = old || was || hashRng(state.seed, 'knockdown', am.jobId, op.id)() < HURT.bad;
  const days = op.condition.injury === 'light' ? op.condition.injuryDays : 0;
  setInjury(op, bad ? 'serious' : 'light');
  if (!bad) op.condition.injuryDays = Math.max(days, HURT.knockDays);
  noteInjury(state, op, op.condition.injury);
  return op.condition.injury;
}

/** Hurt in a fight and still standing: a light wound, a week of it for someone nearly down. A patched-up runner's old wound reopens. */
export const standingHurt = (op, sev) => wound(op, 'light', { cap: 'serious', days: sev === 'serious' ? HURT.knockDays : 0 });

/** HP left become the injury the game tracks; the dead and the left-behind are noted for the run's finish. */
function fightInjuries(state, am, b) {
  const hurt = [];
  const out = (id) => { if (!(am.out ?? []).includes(id)) am.out = [...(am.out ?? []), id]; };
  for (const o of Fight.outcomeOf(b)) {
    const op = opById(state, o.id);
    if (!op) continue;
    if (o.dead) { out(op.id); hurt.push({ id: op.id, handle: op.handle, severity: 'dead' }); continue; }
    if (o.missing) {
      am.missing = [...(am.missing ?? []), { id: op.id, down: o.down }]; // the week is counted from the day the job finishes (mission.js finish)
      out(op.id); hurt.push({ id: op.id, handle: op.handle, severity: 'missing' });
      continue;
    }
    if (o.down) {
      const x = b.runners.find((r) => r.id === op.id);
      const severity = knockedDown(state, am, op, x);
      if (!severity) continue; // still dying: the push-on rule decides (am.untreated, mission.js finish)
      hurt.push({ id: op.id, handle: op.handle, severity, down: true });
      out(op.id);
      continue;
    }
    if (o.injury === 'none') continue;
    const injury = standingHurt(op, o.injury);
    noteInjury(state, op, injury);
    hurt.push({ id: op.id, handle: op.handle, severity: injury });
    if (injury === 'serious') out(op.id);
  }
  for (const r of b.runners.filter((x) => x.withdrawn && !x.dead && !x.guest)) out(r.id);
  // The sniper on the perch (FIGHT.sniper): knocked off, a serious wound and off the job; hurt, the wound their HP left says (as a runner's).
  const ow = b.overwatch; const sop = ow && ow.max != null && ow.hp < ow.max ? opById(state, ow.id) : null;
  if (sop) {
    const sev = Fight.injuryFromHp(ow);
    if (ow.down || sev !== 'none') {
      const injury = ow.down ? knockedDown(state, am, sop) : standingHurt(sop, sev);
      if (!ow.down) noteInjury(state, sop, injury);
      hurt.push({ id: sop.id, handle: sop.handle, severity: injury, ...(ow.down ? { down: true } : {}) });
      if ((ow.down || injury === 'serious') && am.overwatch?.id === sop.id) am.overwatch.off = true; // off the perch for the rest of the job (run.js overwatchOp)
    }
  }
  return hurt;
}
const hurtLine = (hurt, skipMissing = false) => hurt.filter((h) => !(skipMissing && h.severity === 'missing')).map((h) => `${h.handle} ${h.severity === 'dead' ? 'died' : h.severity === 'missing' ? 'was left behind' : h.down ? 'went down' : h.severity === 'serious' ? 'is badly hurt' : 'is hurt'}`).join(', ');

/**
 * Ghost kills (the Stringer, 2026-12-07): { off, text } when the fight was quiet (b.quiet: no gun fired by the crew, overwatch or a turret),
 * a bow dropped someone (b.bowDrops), a Stringer with a bow was in it, and the job has heat of its own to lose; else null. Not for a raid
 * or a post: their fights are not a job's heat.
 */
export function ghostOf(am, b) {
  if (am.raid || am.post || b.quiet !== true || !(b.bowDrops > 0)) return null;
  const who = b.runners.find((r) => r.stringer && !r.dead);
  const off = Math.min(am.extraHeat ?? 0, SPECIALISATIONS.stringer.effect.ghost);
  if (!who || off <= 0) return null;
  return { off, by: who.id, text: `Ghost kills: ${who.handle} kept it to the bow and no gun went off, so the job draws one less heat.` };
}

/** The fight is over and the run goes on. */
function endFight(state, am) {
  const b = am.battle;
  const hurt = fightInjuries(state, am, b);
  if (b.end.result === 'held' && am.raid) am.pressed = true; // the raiders backed off at the cap: the door held (core/raids.js finishRaid)
  const text = b.end.text;
  const told = hurtLine(hurt, b.end.result === 'leftBehind'); // "The crew left X behind." already says who
  // Someone the crew kept fighting for is still dying: say so, every time (owner playtest, 2026-11-28: Plug's death came as a surprise).
  const bleeding = b.runners.filter((x) => x.fightOn && x.down && !x.stable && !x.dead).map((x) => x.handle);
  const still = bleeding.length ? ` ${bleeding.join(' and ')} ${bleeding.length > 1 ? 'are' : 'is'} still down and bleeding: ${onStory(state) ? 'they will live, but they will be out for weeks' : b.runners.some((x) => bleeding.includes(x.handle) && am.patched?.includes(x.id)) ? 'pulling out gives them the best chance' : 'pulling out gets them home alive'}.` : '';
  // Ghost kills (the Stringer, 2026-12-07; owner's pick 3): no gun went off on the crew's side, a bow put someone down, and a Stringer was in it:
  // the fight leaves less heat on the job. Only heat the job has already earned comes off (a fight adds none of its own: the shots, the van).
  const ghost = ghostOf(am, b);
  if (ghost) am.extraHeat -= ghost.off;
  const report = `${text}${told ? ` ${told}.` : hurt.length || still ? '' : ' Nobody badly hurt.'}${still}${ghost ? ` ${ghost.text}` : ''}`;
  record(am, { kind: 'battle', phase: 'end', how: b.end.result, text, cause: text, report, hurt, ...(ghost ? { saved: 'Ghost kills: one less heat' } : {}), ...fightSnapshot(b), stage: stageOf(b) });
  am.log.push({ kind: hurt.length ? 'bad' : 'good', text: report });
  am.report = [...(am.report ?? []), report];
  am.battle = null;
  const serious = hurt.find((h) => h.severity === 'serious' || h.down); // out of the job, however long it takes to heal
  if (serious && !am.raid && !am.post && !am.expedition) am.pending = { kind: 'injury', opId: serious.id }; // a raid or a post is over when its fight is
  if (am.alertDue || (am.alert >= ALERT_MAX && !am.wentLoud)) {
    if (am.pending) am.alertDue = true;
    else { delete am.alertDue; am.pending = { kind: 'alert' }; }
  }
  if (!am.pending && !actors(state, am).length) {
    exitRun(state, am, { text: 'Nobody left who can carry on.', choice: 'The crew pull out', report: 'With nobody left standing to finish it, the crew pulled out.' });
    return state;
  }
  advance(state);
  return state;
}

/**
 * Pull back from a fight: an exit, so everyone comes home (anyone left dying is saved by it). No parting shots (spec 30);
 * the job, its pay, heat and reputation are the cost, as in engine 1 (owner's calls, 2026-10-29).
 */
function retreatFight(state, am, { text, choice, why, cause = text }) {
  const b = am.battle;
  const hurt = fightInjuries(state, am, b);
  am.payCut = Math.max(am.payCut, 1);
  am.extraHeat += FIGHT.retreat.heat;
  am.repCut = (am.repCut ?? 0) + FIGHT.retreat.rep;
  record(am, { kind: 'battle', phase: 'retreat', text, cause, lines: [], hurt, forced: false, ...fightSnapshot(b), stage: stageOf(b) });
  am.battle = null;
  const said = `${text.replace(/[.!?]+$/, '')}.`; // one full stop, whether the line had one or not
  const report = am.raid ? `The crew got out down the back stairs. ${said}${hurt.length ? ` ${hurtLine(hurt)}.` : ''}` // a raid's costs are the hall's (core/raids.js)
    : am.expedition ? `The crew pulled back from the fight. ${said}${hurt.length ? ` ${hurtLine(hurt)}.` : ''}` // an expedition's costs are its own (core/expeditions.js)
    : am.post ? `The crew pulled back off the post. ${said}${hurt.length ? ` ${hurtLine(hurt)}.` : ''}` // a post's costs are the post's (core/contracts.js finishPost)
    : `The crew pulled back from the fight. ${said}${hurt.length ? ` ${hurtLine(hurt)}.` : ''} No pay, heat +${FIGHT.retreat.heat}, reputation −${FIGHT.retreat.rep}.`;
  // The exit card's own line: the fight card just above it already says `text`, so the exit says it only when it differs from why the fight ended.
  exitRun(state, am, { text: text === cause ? null : text, choice, why, report });
  return state;
}

/** The player pulls the crew back between rounds (the same call as engine 1's pullBack). */
export function pullBackFight(prev) {
  const am0 = prev.activeMission;
  if (!am0?.battle || am0.battle.engine !== 2 || currentStep(am0)?.type !== 'battle' || am0.pending || am0.critical) return prev;
  const state = copyStepState(prev);
  const end = Fight.pullBack(state.activeMission.battle);
  return retreatFight(state, state.activeMission, { text: 'You call the crew back', choice: 'They pull back', why: 'You called them back.', cause: end.text });
}

// --- call-ins ----------------------------------------------------------------------------------------

function slotsFor(b, due) {
  const prot = b.runners.find((r) => r.id === b.goal.protect);
  const techOut = due.id === 'pullOutPoint' && b.type === 'holdHack' && due.subjects.includes(b.goal.protect);
  return { protected: prot?.handle ?? '', outside: names(b, due.subjects), n: due.subjects.length, who: names(b, due.subjects), level: b.risk.level, ...(b.ride ? { ride: b.ride } : {}), techNote: techOut ? lineText('dilemma.pullOutPoint.techNote') : '' };
}

/** The choices of a dilemma call-in: its authored options (placeholder wording), then Pull back, which every call-in offers. */
export function fightChoices(pending, b) {
  const d = DILEMMAS[pending.id];
  // The hold's length and heat are the rules' numbers, so the trade-off lines read them (also for a call-in saved before they were slots).
  const slots = { rounds: FIGHT.holdRounds, heat: FIGHT.holdHeat, ...pending.slots };
  // The van call shows the odds of leaving whoever is outside, each way (core/fight.js vanOdds: the round function, fixed seeds).
  const van = pending.id === 'vanCantWait' && b ? Fight.vanOdds(b) : null;
  const oddsOf = (id) => (van && (id === 'goNow' || id === 'hold') ? lineText('callin.leaveOdds', { chance: chanceWord(id === 'hold' ? van.hold : van.leaveOnTime) }) : '');
  const said = (key) => { const t = lineText(key, slots); return t === key ? '' : t; }; // keeping the orders needs no trade-off line
  return [
    ...d.options.filter((o) => !b || Fight.optionAvailable(b, o)).map((o) => ({ id: o.id, label: lineText(`dilemma.${pending.id}.${o.id}`, slots), tradeoff: said(`dilemma.${pending.id}.${o.id}.tradeoff`), odds: oddsOf(o.id), cost: o.cost ? lineText('callin.cost', { heat: o.cost.heat }) : '', push: false })),
    { id: 'out', label: lineText('callin.pullBack'), cost: lineText('callin.pullBackCost', { heat: FIGHT.retreat.heat, rep: FIGHT.retreat.rep }), exit: true },
  ];
}

/** The answer the standing orders give when an away crew's call-in runs out at the end of its day: the van goes on time, anything else carries on. */
export const expiryAnswer = (pending) => (pending.id === 'vanCantWait' ? 'goNow' : pending.id === 'pullOutPoint' ? 'pullOut' : 'carryOn');

/** The van call's outside list, for the card: the people not aboard, as handles. */
const pendingOutside = (am) => (am.pending.id === 'vanCantWait' ? [...Fight.standing(am.battle), ...am.battle.runners.filter((r) => r.down && !r.aboard && !r.dead && !r.withdrawn)].map((r) => r.handle) : []);

/** What a dilemma call-in shows: what changed, the options, the crew's health. */
export function describeFightPending(state) {
  const am = state.activeMission;
  const b = am.battle;
  const snap = fightSnapshot(b);
  return {
    kind: 'dilemma', text: lineText(`dilemma.${am.pending.id}.changed`, am.pending.slots), choices: fightChoices(am.pending, b).map((c) => ({ ...c, available: true, risk: c.exit ? 'safe' : null })),
    standby: null, outside: pendingOutside(am), fight: callinFight(b),
  };
}

/**
 * What the standing orders answer to a dilemma when the crew is hands-off (the risk level answers, spec 30):
 * the van that cannot wait is held for a downed teammate on cautious and steady, and let go on time on committed;
 * the tech under fire carries on with the orders as they stand.
 */
export function fightAnswer(am) {
  const b = am.battle;
  const level = b.risk.level;
  if (am.pending.id === 'vanCantWait') {
    const downedOutside = b.runners.some((r) => r.down && !r.aboard && !r.dead && !r.withdrawn);
    return level !== 'committed' && downedOutside
      ? { id: 'hold', why: 'Someone was down at the van, and cautious and steady crews hold it for them.' }
      : { id: 'goNow', why: level === 'committed' ? 'Committed orders: the van went on time.' : 'Nobody was down outside, so the van went on time.' };
  }
  if (am.pending.id === 'pullOutPoint') return { id: 'pullOut', why: 'They kept to their risk level, and pulled out once they were as hurt as it allows.' };
  return { id: 'carryOn', why: 'The orders stood: they carried on.' };
}

/** Answer a fight call-in: a dilemma's option, or at death's door pull back or keep fighting. */
export function resolveFightDecision(state, am, choice, view) {
  const b = am.battle;
  const why = takeWhy(am);
  // Pulling back at a call-in: the cause line is the fight's own (someone down, or the crew pulled back).
  // On the way out of a hack the work is done: pulling back at death's door breaks off with the objective (and the pay), as a crew that is never called in does.
  if (choice.exit && am.pending.kind === 'door' && b.type === 'holdHack' && b.stage === 1) {
    record(am, { kind: 'decision', text: view.text, choice: choice.label, why, report: '', choiceCost: {} });
    am.pending = null;
    b.end = { result: 'extracted', key: 'end.wayOutPulled', text: lineText('end.wayOutPulled'), slots: {} };
    return endFight(state, am);
  }
  if (choice.exit) return retreatFight(state, am, { text: view.text, choice: choice.label, why, cause: lineText(am.pending.kind === 'door' ? 'end.extracted' : 'end.pulledBack') });
  if (am.pending.kind === 'door' && choice.id === 'clear') {
    clearDowned(state, am, b.runners.find((r) => r.id === am.pending.opId), { text: view.text, choice: choice.label, why });
    am.pending = null;
    drawAhead(state, am);
    return state; // the next round is the run's next step
  }
  if (am.pending.kind === 'door') {
    // Keep fighting with them down: the push-on rule (they could die, am.untreated), and they bleed in the fight.
    const x = b.runners.find((r) => r.id === am.pending.opId);
    const op = opById(state, x.id);
    x.fightOn = true;
    x.pushed = true; // never a light one after this (knockedDown)
    setInjury(op, 'critical');
    noteInjury(state, op, 'critical');
    am.untreated = [...(am.untreated ?? []), op.id];
    const report = `The crew kept fighting with ${op.handle} down and bleeding.`;
    record(am, { kind: 'decision', push: true, text: view.text, choice: choice.label, why, report, choiceCost: {} });
    am.log.push({ kind: 'bad', text: report });
    am.report = [...(am.report ?? []), report];
    am.pending = null;
    drawAhead(state, am);
    return state; // the next round is the run's next step
  }
  // A dilemma. Revalidate first: if the situation has passed, the answer is discarded and the crew carries on.
  const id = am.pending.id;
  const opt = DILEMMAS[id].options.find((o) => o.id === choice.id);
  const holds = Fight.dilemmaHolds(b, id) && Fight.optionAvailable(b, opt);
  let report = `The crew carried on.`;
  let heat = 0;
  if (holds && opt) {
    if (opt.ordersPatch) Fight.applyPatch(b, opt.ordersPatch);
    if (opt.keepIn) Fight.keepIn(b, am.pending.subjects ?? []);
    if (opt.vanWait) { b.vanHold = !!opt.vanWait.hold; if (opt.vanWait.hold) heat = opt.cost?.heat ?? 0; }
    report = `${choice.label}.`;
  }
  record(am, { kind: 'decision', text: view.text, choice: choice.label, why, report, choiceCost: heat ? { heat } : {} });
  am.log.push({ kind: 'choice', text: choice.label });
  am.report = [...(am.report ?? []), report];
  am.pending = null;
  return state; // the drawn round is the run's next step, on the orders as changed (its dilemma will not come up again)
}
