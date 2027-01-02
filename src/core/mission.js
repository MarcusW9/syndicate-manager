// Mission engine: plan -> beats, incidents and crisis decisions -> outcome.
// Pure logic. Every function takes state and returns a new state.
//
// A run (PLAN-CORE-LOOP.md): the queue holds beats, zone markers, incidents (automatic rolls,
// core/incidents.js) and crises (the player's or the orders' call). Unsaved incident failures
// raise the alert; max alert and a serious injury stop the run for a decision (am.pending).
//
// Death rule: an operative can only die after the player chooses "Push on"
// while they are critical. Abort/extract always saves everyone. Incidents never go past a
// serious injury, and every decision they raise has an exit. A fight (core/battle.js, slice 6)
// can put someone at death's door, never dead: only "keep fighting" (the push on of a fight)
// leaves them dying, and any exit after that still brings them home.

import { addWork } from './runnerLevel.js';
import { WORK_XP, LEVEL_TEXT } from '../data/runnerLevel.js';
import { insideFloorFor } from './towerfloor.js';
import { noteRanks } from './rank.js';
import { RANK_TEXT } from '../data/rank.js';
import { FLOOR_WORDS } from '../data/towers.js';
import { extrasFor } from './extras.js';
import { fixerPrice } from './seats.js';
import { stopOf, nextStop, mapsOf } from './multimap.js';
import { prepRoute } from './prep.js';
import { beatFor, behindOf, endingOf, toldBehind } from './endings.js';
import { prepCrisisById } from '../data/prepStops.js';
import { finishPost } from './contracts.js';
import { finishExpeditionFight } from './expeditions.js';
import { jobGrudge, addGrudge, grudgeOf, GANGS } from './gangs.js';
import { finishRaid, followHome } from './raids.js';
import { leadersFor } from './lead.js';
import { LEAD } from '../data/leadership.js';
import { templateById, twistById, jobView, namedBonus, greedyBonus, rainBonus, baseDays, finishSiltLead } from './jobs.js';
import { legendResult } from './legend.js';
import { rivalForJob, noteRivalEncounter } from './rivals.js';
import { NAMED_OFFER, NAMED_TEXT } from '../data/fame.js';
import { adjustTrust, clientById, completionTrust, ABORT_TRUST } from './clients.js';
import { nextRng } from './random.js';
import { d20, hashRng } from './rng.js';
import { checkRenewal } from './renewals.js';
import { APPROACHES, crewRoll, effectiveStat, findRole, bestFor, wound, setInjury, maxCrew, INJURY_DAYS, PUSHED_DAYS, pullThrough, bornFx, stabiliserIn, steadyHands, canStabilise, isPatched, patchedRisk } from './crew.js';
import { fightsClose } from './fight.js';
import { successChance, riskLabel, rollTarget } from './risk.js';
import { clampHeat, WATCHED_PENALTY, addHeat, watchedIn } from './heat.js';
import { XP, applyGrowth, primaryStat, promoteVeteran, MAX_STAT } from './development.js';
import { recordJob, recordSummary, pageCopy } from './record.js';
import { checkMilestones } from './milestones.js';
import { afterJobFame } from './fame.js';
import { freelancerAsCrew, freelanceCut, isFreelancer, MAX_FREELANCERS_PER_JOB } from './freelance.js';
import { reactToJob, RUMOUR_CRISIS_CHANCE } from './rumours.js';
import { CAST } from '../data/cast.js';
import { DISTRICTS } from '../data/districts.js';
import { NAMES } from '../config/names.js';
import { moveCash, money } from './money.js';
import { summariseRun, reportEvent, peopleOf, REPORT_LOGS_KEPT } from './report.js';
import { EARNED_TRAITS } from '../data/earnedTraits.js';
import { intelFor } from './sidetasks.js';
import { afterJob, noteInjury, spendSecondWind, earnedOf, titleOn } from './earned.js';
import { overwatchKit, carried } from './gear.js';
import { TEAMWORK, CHARGES, AWARE, JUDGE } from '../data/jobStats.js';
import { softerInjury, judgementHolds } from './judgement.js';
import { loudFightDue, loudIncident, foeLabel } from './battle.js';
import { playGetaway, getawayPilot, homeHallOf, FOLLOW } from './piloting.js';
import { lineText, storyText } from './fighttext.js';
import { HOME_HALL } from '../data/halls.js';
import { crewOf, actors, overwatchOp, standbyOp, standbyReady, driver, onJob, opById, grow, record, takeWhy, addNeural } from './run.js';
import { FIGHT, UNCALLED } from '../data/fights.js';
import { startBattle, runBattle, resolveBattleDecision, guardsUp, guardCount, handOffFight, pullBack } from './runbattle.js';
import { describeFightPending, fightChoices, callinFight, startFight, canClear, fightTypeOf, backupRead, addBackupRead } from './runfight.js';
export { runBattle, handOffFight, pullBack };
export { sendHelp } from './runfight.js';
import { noteOverwatchJob, noteBowJob } from './specialisations.js';
import { checkLevelUps } from './levelup.js';
import { noteJobMarks } from './marks.js';
import { planIncidents, weaveIncidents, incidentById, incidentIn, incidentDifficulty, handlerFor, bestSave, standbySave, decisionChoices, ALERT_MAX, ZONES } from './incidents.js';
import { openingResult } from './halls.js';
import { heistResult, heistFor } from './heists.js';
import { lootFor, secondLootFor, curiousFindFor } from './loot.js';
import { statLabel } from '../data/stats.js';
import { markDays } from './advlog.js';
import { notePyramidJob } from './pyramid.js';
import { copyState, copyStepState } from './copy.js';

const EXIT_KINDS = new Set(['abort', 'extract']);
const STABILISE_DIFFICULTY = 9;

// A long job's prep stops are crises of the shared library (data/prepStops.js), not the template's.
const crisisById = (tpl, id) => tpl.crises.find((c) => c.id === id) ?? prepCrisisById(id) ?? twistById(id);

/** Difficulty of a roll on this job: the offer's threat change shifts every roll by 1 per step. */
export const REP_PER_THREAT = 0.75;
export const ABORT_REP = 3;

const rollDifficulty = (am, choice) => choice.difficulty + (am.threatDelta ?? 0) + (am.alert ?? 0) - (forewarned(am) ? AWARE.ease : 0);
/** A twist the crew saw coming (Awareness, the stat line's slice 4; set in advance): every roll on it is AWARE.ease easier. */
const forewarned = (am) => { const step = currentStep(am); return !!(step?.twist && am.spotted?.id === step.id && am.spotted.at === am.step); };
/** The hand lent on a roll, for the record (the stat count reads it: scripts/lib/stat-usage.mjs): { hand: { id, handle, lend } } or {}. */
/** Teamwork grows in both of the pair a roll was made by (the roller and the best Teamwork beside them): more when the pair lent a hand. */
function growTeam(state, am, roll) {
  if (!roll?.mate) return;
  const n = roll.helper ? TEAMWORK.grows : TEAMWORK.practice;
  grow(state, am, roll.mate, 'teamwork', n);
  grow(state, am, roll.op, 'teamwork', n);
}
const handOf = (roll) => (roll?.helper ? { hand: { id: roll.helper.id, handle: roll.helper.handle, lend: roll.lend } } : {});
/** Who can throw breaching charges (data/gear.js charges; slice 4): anyone inside carrying them, not critical. */
const chargeCarriers = (crew) => crew.filter((o) => o.condition.injury !== 'critical' && carried(o).some((i) => i.type === 'charges'));

/** Call-in rules (who decides at a crisis): the player every time, only when it's risky, or never (hands-off). */
export const CALL_IN = {
  every: { name: 'Every crisis', desc: 'You make every call.' },
  risky: { name: 'When it\'s risky', desc: 'They call you when every option is more likely to fail than work, when the job takes a twist, and before they give up and leave. The rest of the time they follow their orders.' },
  never: { name: 'Never', desc: 'They never call. Their orders decide everything, and if someone is critically wounded they abandon the job and come home.' },
};
export const RISKY_BELOW = 0.5;

const hash = (str) => { let h = 0; for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };

/** The stat a role leans on: with nobody in the role, the crew member best at it stands in for the name (`fill`). */
const ROLE_STAT = { face: 'social', tech: 'tech', driver: 'piloting', muscle: 'combat', medic: 'medical' };
const bestAt = (crew, stat) => (stat ? crew.reduce((best, o) => ((o.stats?.[stat] ?? 0) > (best?.stats?.[stat] ?? -1) ? o : best), null) : null);

/**
 * Replace {driver}, {tech}, {face}, {muscle}, {medic}, {op} with crew handles (a role nobody holds: the crew member best at its stat, ROLE_STAT); {district}
 * and {faction} with the job's district; {siu} with a cast name and {siu:approve} with one
 * of their lines (data/cast.js), picked the same way every time for this job and step. A job's extras ({holder}, declared in
 * its `extras`) get this run's names (core/extras.js).
 */
export function fill(text, state, am) {
  const crew = crewOf(state, am);
  const tpl = templateById(am.templateId);
  const district = tpl?.district;
  const words = endingOf(tpl, am.jobId)?.words; // where this job ends (core/endings.js)
  let extras = null; // the job's extras, named once for this run (core/extras.js), only if the text asks
  return text.replace(/\{(\w+)(?::(\w+))?\}/g, (_, key, sub, offset, whole) => {
    if (!sub && words?.[key]) return words[key];
    if (!sub && tpl?.extras?.[key]) return (extras ??= extrasFor(tpl, state.seed, am.jobId))[key];
    if (CAST[key]) {
      const lines = sub ? CAST[key].lines?.[sub] : null;
      return lines?.length ? lines[hash(`${am.jobId}:${am.step}:${key}:${sub}`) % lines.length] : CAST[key].name;
    }
    if (key === 'district') return NAMES.districtsInText[district] ?? 'the city';
    if (key === 'faction') return DISTRICTS[district]?.faction ?? 'the local crew';
    if (key === 'law') return DISTRICTS[district]?.law ?? 'Harbour Police';
    // The other tong a 'Rival crew' twist names (core/rivals.js rivalForJob); anonymous in a save without rivals.
    if (key === 'rivalTong') return am.rival?.tong ?? (offset === 0 || /[.!?:]["']?\s+$/.test(whole.slice(0, offset)) ? 'Another crew' : 'another crew');
    if (key === 'rival') return am.rival?.name ?? 'one of their people';
    // Who an 'Ambush at the drop' twist meets: the gang the job hurts (its `against`), else a few nameless toughs.
    if (key === 'ambushers') {
      const who = GANGS[templateById(am.templateId)?.against]?.who ?? 'a few street toughs';
      return offset === 0 || /[.!?:]["']?\s+$/.test(whole.slice(0, offset)) ? who[0].toUpperCase() + who.slice(1) : who;
    }
    const op = key === 'op' ? opById(state, am.focusOp) : crew.find((o) => o.role === key) ?? bestAt(crew, ROLE_STAT[key]);
    if (op) return op.handle;
    const startsSentence = offset === 0 || /[.!?:]["']?\s+$/.test(whole.slice(0, offset));
    return startsSentence ? 'Someone' : 'someone';
  });
}

/** The plain one-line version of what happened, for the after-action message (and, later, autonomous runs). */
function addReport(state, am, choice, success, voice = am) {
  const line = reportLine(state, voice, choice, success);
  if (line) am.report = [...(am.report ?? []), line];
}

/**
 * Who a choice's own text calls {op}: whoever makes its roll, so "{op} steps forward"
 * names the person who rolls (and, with no focus role, gets hurt). A crisis with a focus
 * role keeps its focus person: the text is about them, and they take the injury.
 */
// {op} in a choice's lines is whoever acts: the roller (owner's feedback, 2026-10-27: a focus
// crisis said "Flicker braced it" when Thimble rolled). A crisis whose own text names {op} is
// handled by that person, so the roller is them anyway (namesOp).
function choiceVoice(am, crisis, roller) {
  return roller ? { ...am, focusOp: roller.op.id } : am;
}

function reportLine(state, am, choice, success) {
  const line = choice.report?.[success ? 'success' : 'failure'];
  return line ? fill(line, state, am) : null;
}

/** A job's brief, filled before any crew is picked (planning screen): cast, {district}, {faction}. jobId: the offer's, for a job that can end
 *  in more than one place (core/endings.js). */
export function fillBrief(tpl, jobId = null) {
  // A brief that opens on a name ("{ferryman} needs...") starts with a capital (2026-12-15: it read "the Ferryman needs").
  const text = (endingOf(tpl, jobId)?.brief ?? tpl.brief).replace(/\{(\w+)(?::(\w+))?\}/g, (_, key, sub) => {
    if (CAST[key]) {
      const lines = sub ? CAST[key].lines?.[sub] : null;
      return lines?.length ? lines[hash(`${tpl.id}:brief:${key}:${sub}`) % lines.length] : CAST[key].name;
    }
    if (key === 'district') return NAMES.districtsInText[tpl.district] ?? 'the city';
    if (key === 'faction') return DISTRICTS[tpl.district]?.faction ?? 'the local crew';
    return 'your crew';
  });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function currentStep(am) {
  return am?.queue[am.step] ?? null;
}

// --- starting ------------------------------------------------------------

/**
 * Start a job. opts: { overwatch: { id, kit } (one crew member outside the inside crew, carrying
 * that rifle, drone or cyberdeck: core/gear.js), leader: id (inside: leads from inside) and chair: id (on overwatch with a cyberdeck:
 * leads from the chair; slice 3 of the stat line, core/lead.js), wheels: id (in the van: takes every piloting roll), standby: id (at the
 * van until called in), callIn ('every' | 'risky' | 'never'), orders (how the crew decides when
 * it doesn't call you: core/autorun.js ORDERS) }.
 */
export function startMission(prev, jobId, crewIds, approach, opts = {}) {
  const state = copyState(prev);
  const job = state.jobs.find((j) => j.id === jobId);
  if (!job) return prev;
  const tpl = templateById(job.templateId);
  if (!APPROACHES[approach]) return prev;
  if (!crewIds.length || crewIds.length > maxCrew(tpl.crewSize)) return prev;
  const ow = opts.overwatch?.id ? opts.overwatch : null;
  const owOp = ow ? state.crew.find((o) => o.id === ow.id) : null;
  if (ow && (!owOp || !overwatchKit(owOp, ow.kit) || crewIds.includes(ow.id))) return prev;
  // Wheels and standby (slice 3): crew of your own. Since 2026-12-04 the board has one Outside seat for both, "In the van" (opts.van):
  // one person drives and stands by, so wheels and standby may name the same person. Two different people (older plans) still work.
  const wheels = opts.van ?? opts.wheels ?? null;
  const standby = opts.van ?? opts.standby ?? null;
  const placed = [...crewIds, ow?.id, ...new Set([wheels, standby])].filter(Boolean);
  if (new Set(placed).size !== placed.length) return prev;
  if ([wheels, standby].some((id) => id && !state.crew.some((o) => o.id === id))) return prev;
  // Playing hurt (2026-12-25): who goes out patched up. A committed crew fights on with runners down, so it never takes one.
  const patched = state.crew.filter((o) => placed.includes(o.id) && isPatched(o)).map((o) => o.id);
  if (patched.length && opts.orders === 'committed') return prev;
  // Freelancers from the board join the crew for this job only.
  const hired = (state.freelancers ?? []).filter((f) => crewIds.includes(f.id));
  if (hired.length > MAX_FREELANCERS_PER_JOB) return prev;
  if (crewIds.some((id) => !state.crew.some((o) => o.id === id) && !hired.some((f) => f.id === id))) return prev;
  state.freelancers = (state.freelancers ?? []).filter((f) => !hired.includes(f));
  for (const f of hired) state.crew.push(freelancerAsCrew(f));
  const view = jobView(state, job);
  const rng = nextRng(state);

  // Draw 2 crises (3 on threat 4+ if the pool allows) in a random order weighted by the approach:
  // crises in situations it favours come up more, ones it avoids less (data/approaches.js).
  const ap = APPROACHES[approach];
  const weight = (c) => { const sit = c.situations ?? []; return sit.some((x) => ap.favours?.includes(x)) ? 2 : sit.some((x) => ap.avoids?.includes(x)) ? 0.5 : 1; };
  // A heist finale's prep can take a crisis out of the draw (core/heists.js job.drop; shown on its plan).
  const behind = behindOf(tpl, jobId)?.id; // a crisis tied to someone else isn't in this run (core/endings.js)
  const pool = tpl.crises.filter((c) => !c.stop && !view.drop.includes(c.id) && (!c.behind || c.behind === behind)).map((c) => ({ c, key: rng() ** (1 / weight(c)) })).sort((a, b) => b.key - a.key).map((x) => x.c);
  // Street talk about a district crisis makes it likely to come up (drawn first most of the time).
  const talk = view.rumour?.crisis ? pool.findIndex((c) => c.id === view.rumour.crisis) : -1;
  if (talk > 0 && rng() < RUMOUR_CRISIS_CHANCE) [pool[0], pool[talk]] = [pool[talk], pool[0]];
  const told = pool.findIndex((c) => c.behind); // the one that says who is behind it always comes up
  if (told > 0) pool.unshift(...pool.splice(told, 1));
  // Story order: a crisis's `order` sorts the drawn ones (stable, so equal orders stay random).
  const crises = pool.slice(0, Math.min(pool.length, view.threat >= 4 ? 3 : 2)).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  // Spread crises between beats. A crisis with `after: b` waits until beat b has been told;
  // none goes after the last beat, and they keep their order.
  const n = tpl.beats.length;
  const positions = [];
  crises.forEach((c, i) => {
    const spread = Math.max(1, Math.floor(((i + 1) * n) / (crises.length + 1)));
    positions.push(Math.min(n - 1, Math.max(spread, (c.after ?? -1) + 1, positions[i - 1] ?? 1)));
  });
  const queue = [];
  for (let b = 0; b < n; b++) {
    queue.push({ type: 'beat', index: b });
    positions.forEach((p, i) => { if (p === b + 1) queue.push({ type: 'crisis', id: crises[i].id }); });
  }
  // Incidents: the way in, inside, the target (core/incidents.js).
  queue.splice(0, queue.length, ...weaveIncidents(queue, planIncidents(rng, approach, view.threat)));
  const finaleAt = tpl.finaleFight ? queue.findIndex((q) => q.type === 'incident' && q.zone === 'target') : -1;
  if (finaleAt >= 0) queue[finaleAt] = { type: 'incident', id: 'finaleFight', zone: 'target' };
  // A twist lands somewhere in the middle of the job, never before the first beat. An `early` twist
  // (found at the door, e.g. a bad headcount) lands right after the first beat; the roll is still
  // spent, so no other roll moves.
  if (job.twist) {
    const roll = 1 + Math.floor(rng() * (finaleAt >= 0 ? finaleAt : queue.length - 1));
    const at = twistById(job.twist)?.early ? 1 : roll;
    queue.splice(at, 0, { type: 'crisis', id: job.twist, twist: true });
  }

  state.jobs = state.jobs.filter((j) => j.id !== jobId);
  state.lastJobDay = state.day;
  // Heat the player let ride lands on this job's first crisis roll, then it's spent.
  const watched = watchedIn(state, tpl.district) ? WATCHED_PENALTY : 0; // only a job in the watched district
  if (watched) state.heatWatched = false;
  // The approach's costs: time away, and props and bribes paid up front (data/approaches.js).
  const days = Math.max(1, (job.days ?? baseDays(tpl)) + (ap.days ?? 0)); // the offer's days (core/jobs.js daysRange)
  const bribe = fixerPrice(state, (ap.bribePerThreat ?? 0) * view.threat); // the back room's Fixer (core/seats.js)
  moveCash(state, -bribe, `${tpl.name}: props and bribes`);
  // A multi-map job (core/multimap.js) plays its stops first; the finale's queue waits until the route gets there.
  // A long job with no route of its own plays its prep stops (core/prep.js) the same way, from the offer's picks.
  const route = !tpl.maps && job.prep?.length ? prepRoute(job.prep, tpl, approach) : null;
  const routeOf = tpl.maps ?? route;
  const maps = routeOf ? { at: null, path: [], wrongUsed: false, then: null } : null;
  const finale = routeOf ? queue.splice(0, queue.length, { type: 'stop', id: routeOf.start }) : null;
  state.activeMission = {
    ...(maps ? { maps, finale } : {}),
    ...(route ? { route } : {}),
    jobId, templateId: tpl.id, crewIds, approach, days, bribe,
    ...(job.variant ? { variant: job.variant } : {}), // the offer's beat versions and title (core/variants.js, save v102)
    overwatch: ow ? { id: ow.id, kit: ow.kit, left: overwatchKit(owOp, ow.kit).uses } : null,
    wheels: wheels ?? null, standby: standby ? { id: standby, used: false } : null,
    callIn: CALL_IN[opts.callIn] ? opts.callIn : 'every', orders: opts.orders ?? null,
    alert: 0, out: [], pending: null, wentLoud: false, battle: null, fought: false,
    pay: view.pay, threat: view.threat, threatDelta: view.threatDelta, clientId: job.clientId ?? null, twist: job.twist ?? null,
    askedFor: job.askedFor ?? null, // the runner a client asked for by name (renown slice 4)
    defining: job.defining ?? null, // the runner whose defining job this is (core/legend.js)
    rival: job.twist === 'twist_rival_crew' ? { ...rivalForJob(state, jobId, tpl.district), district: tpl.district } : null, // the tong and runner a rival-crew twist names (hashRng: no roll moves)
    inside: view.inside, // a heist finale's intel from its prep (core/heists.js), on every roll
    // The leaders (save v96; core/lead.js leadersFor): who leads inside and from the chair, the inside leader's calls and steadies left.
    ...(() => { const l = leadersFor(state.crew, { inside: opts.leader ?? null, chair: opts.chair ?? null, crewIds, overwatch: ow }); return { leaders: l.leaders, lead: l.lead, steady: l.steady }; })(),
    blasted: false, spotted: null, // breaching charges thrown, a twist seen coming (save v97; the stat line's slice 4)
    queue, step: 0, log: [],
    payCut: 0, extraHeat: 0, clientTrust: 0, watched,
    critical: null, stabiliseFailed: false, untreated: [], patched, patchedDown: [], // playing hurt: sent patched up, and which of them went down (core/runfight.js knockedDown)
    focusOp: null, aborted: false, done: false, result: null, growth: [], graduated: [], learned: {}, report: [],
    events: [], // the run as recorded facts, for the report's full log (save v16)
  };
  return state;
}

// --- a multi-map job's stops (core/multimap.js) -----------------------------

/**
 * A multi-map job's step: arriving at a stop (its line, then its crisis and a clue step queued behind it), or the
 * clue (how the stop's crisis went picks the next stop; at `finale` the job's own queue follows). Never needs the player.
 */
export function followStops(prev) {
  const am0 = prev.activeMission;
  const step = currentStep(am0);
  if (!am0?.maps || am0.critical || am0.pending || !['stop', 'clue'].includes(step?.type)) return prev;
  const state = copyStepState(prev);
  const am = state.activeMission;
  const tpl = templateById(am.templateId);
  // Arriving at the job itself (its own map): the arrival line, then the job's own queue. A step of its own (2026-11-24),
  // so a crew out on a long job waits for the job's day before it gets here (core/autorun.js stopIndex).
  if (step.type === 'stop' && step.id === 'finale') {
    const h = stopOf(tpl, 'finale', am);
    const text = fill(`${h.time}. ${h.arrive}`, state, am);
    am.maps.at = 'finale';
    am.log.push({ kind: 'beat', text });
    record(am, { kind: 'stop', stop: 'finale', district: tpl.district, place: h.place ?? null, text, report: text, finale: true });
    am.report = [...(am.report ?? []), text];
    am.queue.splice(am.step + 1, 0, ...(am.finale ?? []));
    am.finale = null;
    advance(state);
    return state;
  }
  if (step.type === 'stop') {
    const s = stopOf(tpl, step.id, am);
    am.maps.at = step.id;
    am.maps.path.push(step.id);
    const text = fill(`${s.time}. ${s.arrive}`, state, am);
    am.log.push({ kind: 'beat', text });
    record(am, { kind: 'stop', stop: step.id, district: s.district, place: s.place ?? null, wrong: !!s.wrong, text, report: text });
    am.report = [...(am.report ?? []), text];
    am.queue.splice(am.step + 1, 0, { type: 'crisis', id: s.crisis, stop: step.id }, { type: 'clue', id: step.id });
    advance(state);
    return state;
  }
  // The clue: the stop's crisis as rolled (a sure choice counts as a plain success).
  const from = am.events.map((e) => e.kind).lastIndexOf('stop');
  const rolled = am.events.slice(from).reverse().find((e) => (e.kind === 'roll' || e.kind === 'sure') && !e.incident);
  const result = rolled ? { success: rolled.success !== false, margin: rolled.die == null ? 0 : rolled.die + rolled.value - rolled.need } : null;
  const go = nextStop(state.seed, am.jobId, tpl, am.maps, step.id, result, mapsOf(tpl, am));
  if (go.wrong) { am.maps.wrongUsed = true; am.maps.then = go.then; }
  am.queue.splice(am.step + 1, 0, { type: 'stop', id: go.next });
  advance(state);
  return state;
}

// --- beats -----------------------------------------------------------------

export function revealBeat(prev) {
  const state = copyStepState(prev);
  const am = state.activeMission;
  const step = currentStep(am);
  if (!am || am.critical || am.pending || step?.type !== 'beat') return prev;
  const tpl = templateById(am.templateId);
  const text = fill(beatFor(tpl, step.index, am.jobId, am.variant, toldBehind(tpl, am)), state, am);
  am.log.push({ kind: 'beat', text });
  record(am, { kind: 'beat', text, first: step.index === 0, last: step.index === tpl.beats.length - 1 });
  advance(state);
  return state;
}

export function advance(state) {
  const am = state.activeMission;
  am.step += 1;
  const step = currentStep(am);
  if (step?.type === 'crisis') {
    const crisis = crisisById(templateById(am.templateId), step.id);
    if (step.twist) {
      am.log.push({ kind: 'twist', text: `Twist: ${crisis.name}` });
      record(am, { kind: 'twist', text: crisis.name, ...spotTwist(state, am, step) });
    }
    const crew = actors(state, am).filter((o) => o.condition.injury !== 'critical');
    // Nobody left on their feet to face it (a crew of one pushed on, or a fight left nobody):
    // the crew pulls out, as after an incident. An exit, so anyone dying still makes it home.
    if (!crew.length && !am.critical && !am.pending) {
      exitRun(state, am, { text: 'Nobody left who can carry on.', choice: 'The crew pull out', report: 'With nobody left standing to finish it, the crew pulled out.' });
      return;
    }
    const focus = crisis.focusRole ? crew.find((o) => o.role === crisis.focusRole) : null;
    const rng = nextRng(state);
    am.focusOp = (focus ?? crew[Math.floor(rng() * crew.length)])?.id ?? null;
  }
  if (am.step >= am.queue.length && !am.critical && !am.pending) finish(state);
}

/**
 * Awareness (the stat line's slice 4, data/jobStats.js AWARE): as a twist lands, the inside crew's best Awareness rolls against the job's
 * usual difficulty. A good roll spots it coming (am.spotted: every roll on the twist is AWARE.ease easier). A hash, so no other roll moves;
 * the roller learns Awareness. Returns the roll's facts for the twist's event (the report and the stat count read them), or {}.
 */
function spotTwist(state, am, step) {
  const tpl = templateById(am.templateId);
  const crew = actors(state, am).filter((o) => o.condition.injury !== 'critical');
  const r = crew.length ? crewRoll(crew, 'awareness', { approach: am.approach, recommended: tpl.crewSize, alert: am.alert ?? 0, day: startDay(state, am) }) : null;
  if (!r) return {};
  const need = 10 + Math.round(rollTarget({ threat: am.threat ?? tpl.threat, rookie: tpl.rookie })) + AWARE.bar + (am.alert ?? 0);
  const die = d20(hashRng(state.seed, 'aware', am.jobId, am.step));
  const success = die + r.value >= need;
  grow(state, am, r.op, 'awareness', XP.roll);
  growTeam(state, am, r); // the pair: a hand lent, or practice
  const spotted = success ? `${r.op.handle} saw it coming: every roll on it is ${AWARE.ease} easier.` : null;
  if (success) {
    am.spotted = { id: step.id, at: am.step, by: r.op.id };
    am.log.push({ kind: 'note', text: spotted });
  }
  return { stat: 'awareness', actor: { id: r.op.id, handle: r.op.handle }, value: r.value, notes: r.notes, die, need, success, spotted, ...handOf(r) };
}

// --- zones and incidents -------------------------------------------------------

/** Step past a zone marker (the run moves on: the way in, inside, the target, the way out). */
export function enterZone(prev) {
  if (currentStep(prev.activeMission)?.type !== 'zone' || prev.activeMission.pending || prev.activeMission.critical) return prev;
  const state = copyStepState(prev);
  const am = state.activeMission;
  const zone = currentStep(am).zone;
  am.zone = zone;
  if (ZONES[zone]) {
    am.log.push({ kind: 'zone', text: ZONES[zone].name });
    record(am, { kind: 'zone', zone, text: ZONES[zone].name });
  }
  // An inside job (data/towers.js INSIDE_FIGHTS; 2026-12-20, the inside-next mockup's part c): the floor is the job's from the zone inside
  // on. The watch moves onto it (core/multimap.js runSite) and every fight from here is fought on it. The approach stays on the street.
  if (zone === 'inside' && !am.insideFloor) {
    const f = insideFloorFor(am.templateId, am.jobId);
    if (f) {
      am.insideFloor = f;
      const text = FLOOR_WORDS.arrive.replace('{floor}', f.floor);
      am.log.push({ kind: 'beat', text });
      record(am, { kind: 'floor', floor: f.floor, title: FLOOR_WORDS.heading.replace('{floor}', f.floor), text });
    }
  }
  advance(state);
  return state;
}

/** What earned traits need to know about an incident roll (the same shape as a crisis's, core/earned.js). */
function incidentContext(state, am, inc, diff) {
  const events = am.events ?? [];
  return {
    situations: inc.situations ?? [], difficulty: diff, safest: false, district: templateById(am.templateId).district,
    injured: events.filter((e) => e.injury).map((e) => e.injury.id),
    rolled: events.filter((e) => e.kind === 'roll' && e.actor).map((e) => e.actor.id),
    secondWindUsed: am.secondWind ?? [],
    ...bornContext(am),
  };
}

/**
 * What the second batch of born traits reads about the job (2026-12-11; core/crew.js): `loud`, gone loud (Clean Record), and `street`, a
 * client loyal to small crews (data/clients.js prefers 'street'; Has a Sheet's "street people").
 */
const bornContext = (am) => ({ loud: !!am.wentLoud, street: clientById(am.clientId)?.prefers === 'street' });

/** The day this job started, for Superstitious (core/crew.js luckyRoll): a crew away keeps it, a watched run is played on the day. Null off a job (a post, a raid, an expedition). */
const startDay = (state, am) => (am.raid || am.post || am.expedition ? null : am.startedDay ?? state.day);

/** The report's pay line. When the job's costs or bonuses moved the pay off the card's price, it says how,
 *  so the number on the job card, the report and the cash in the header can be matched (first-run walkthrough, 2026-11-26).
 *  offered: the card's price; bonus: the by-name bonus on it; greedy: { extra, handle }, what a Greedy runner added. No pay keeps the plain "Paid ¥0.": an abort or a pull-out already says why. */
export function paidLine(pay, offered, bonus = 0, greedy = null, rain = null) {
  if (pay <= 0) return `Paid ${money(pay)}.`;
  const moved = pay - offered - bonus - (greedy?.extra ?? 0) - (rain?.extra ?? 0); // what the job's own costs and bonuses did
  const parts = [
    bonus > 0 && `+${money(bonus)} because the client asked for a runner by name`,
    greedy?.extra > 0 && `+${money(greedy.extra)} because ${greedy.handle} is Greedy`,
    rain?.extra > 0 && `+${money(rain.extra)} because ${rain.handle} is The Rainmaker`,
    moved < 0 && `${money(-moved)} lost to what went wrong`,
    moved > 0 && `+${money(moved)} for what went right`,
  ].filter(Boolean);
  return parts.length ? `Paid ${money(pay)} (${money(offered)} offered, ${parts.join(', ')}).` : `Paid ${money(pay)}.`;
}

/** Exit the job from a decision: everyone comes home (the death rule), the job ends. Pays nothing
 *  by default, as the button says ("Everyone comes home. No pay."); pass payCut to soften that. */
export function exitRun(state, am, { text, choice, report, why, payCut = 1 }) {
  am.aborted = true;
  am.payCut = Math.max(am.payCut, payCut);
  am.pending = null;
  am.log.push({ kind: 'choice', text: choice });
  record(am, { kind: 'exit', text, choice, why: why ?? null, report, choiceCost: {} });
  am.report = [...(am.report ?? []), report];
  am.step = am.queue.length;
  finish(state);
}

/**
 * Resolve the incident at the current step: whoever inside has the best odds rolls; a person in
 * danger who fails gets one save from a teammate or overwatch; an unsaved failure lands its cost and
 * raises the alert. A serious injury or max alert stops the run for a decision (am.pending).
 */
export function runIncident(prev) {
  const step = currentStep(prev.activeMission);
  if (step?.type !== 'incident' || prev.activeMission.pending || prev.activeMission.critical) return prev;
  const state = copyStepState(prev);
  const am = state.activeMission;
  const tpl = templateById(am.templateId);
  const able = actors(state, am);
  if (!able.length) {
    exitRun(state, am, { text: 'Nobody left who can carry on.', choice: 'The crew pull out', report: 'With nobody left standing to finish it, the crew pulled out.' });
    return state;
  }
  if (step.id === 'finaleFight') {
    startFight(state, am, tpl, null, step.id, step.zone, incidentDifficulty(tpl, am, tpl.finaleFight), able);
    return state;
  }
  // Gone loud: the way out is a fight, no roll (2026-12-18; queued by resolvePending, `queueBreakout`). On the new engine the player first
  // picks how (2026-12-19): the 'wayout' call-in (run and gun, dig in for backup, or slip out); resolvePending starts the fight.
  if (step.id === 'breakout') {
    const inc = incidentById('breakout');
    if (fightTypeOf(am.templateId) && !am.raid) { am.pending = { kind: 'wayout' }; return state; }
    startBattle(state, am, tpl, inc, step.id, step.zone, incidentDifficulty(tpl, am, inc), able);
    return state;
  }
  // Once the crew has gone loud, what's left is a fight: a guard short of the target, the room to hold at it (core/battle.js).
  const id = loudIncident(am, step.id, step.zone, { [step.id]: incidentById(step.id) });
  const inc = incidentIn(id, tpl.district); // the district's own lines where written (slice 4)
  const diff = incidentDifficulty(tpl, am, inc);
  // The heat penalty for letting it ride is on the first crisis roll (core/heat.js), so incidents leave it alone.
  const rollCtx = { approach: am.approach, recommended: tpl.crewSize, intel: intelFor(state, tpl.district, am.inside), job: incidentContext(state, am, inc, diff), alert: am.alert ?? 0, day: startDay(state, am) };
  const h = handlerFor(able, inc, diff, rollCtx);
  if (!h) {
    exitRun(state, am, { text: 'Nobody left who can carry on.', choice: 'The crew pull out', report: 'With nobody left standing to finish it, the crew pulled out.' });
    return state;
  }
  const op = h.roll.op;
  const voice = { ...am, focusOp: op.id };
  const rng = nextRng(state);
  const die = d20(rng);
  const need = 10 + diff;
  const success = die + h.roll.value >= need;
  if (h.roll.notes.some((n) => n.startsWith('Second Wind'))) {
    am.secondWind = [...(am.secondWind ?? []), op.id];
    spendSecondWind(state, op);
  }
  const notes = am.alert ? [...h.roll.notes, `alert +${am.alert} difficulty`] : h.roll.notes;
  const event = {
    kind: 'roll', incident: id, zone: step.zone, crisis: `incident:${id}`, choiceId: null, situations: [...(inc.situations ?? [])],
    text: fill(inc.text, state, voice), choice: fill(success ? inc.hOk : inc.hBad, state, voice),
    stat: h.stat, actor: { id: op.id, handle: op.handle }, value: h.roll.value, notes, die, need, success, ...handOf(h.roll),
    choiceCost: {}, outcomeCost: success ? {} : { heat: inc.fail.heat ?? 0, payCut: inc.fail.payCut ?? 0 }, injury: null,
    report: fill(success ? inc.ok : inc.bad, state, voice),
    why: `Best placed: ${op.handle} (${statLabel(h.stat).toLowerCase()} ${h.roll.value}).`,
  };
  am.log.push({ kind: 'incident', text: event.text });
  am.log.push({ kind: success ? 'good' : 'bad', text: event.report });
  grow(state, am, op, h.stat, XP.incident);
  // Teamwork is not learned on an incident (owner, 2026-10-27: nobody learns by watching an incident), though the hand is lent (slice 4).
  const reportAt = (am.report ?? []).length; // where this roll's line sits in the report (a Ghost's alert save adds to it below)
  am.report = [...(am.report ?? []), event.report];
  // The tech approach's cost: every tech roll loads the hacker's implants.
  const load = APPROACHES[am.approach]?.neural ?? 0;
  if (load && h.stat === 'tech') addNeural(op, load);
  event.alert = am.alert ?? 0; // the alert after this moment (the report's peak); updated below if it fails
  record(am, event);
  if (success) {
    // On a loud run every guard is a fight anyway; winning the roll means the crew gets the jump on them.
    if (loudFightDue(am, inc)) { startBattle(state, am, tpl, inc, id, step.zone, diff, able, { ambush: true }); return state; }
    advance(state);
    return state;
  }

  // In danger: one save, from overwatch (if it can see) or the best fighter inside; once standby
  // has come in, they get a try of their own if that misses (slice 3).
  if (inc.danger) {
    const ow = overwatchOp(state, am);
    const sb = am.standby?.joined ? able.find((o) => o.id === am.standby.id) ?? null : null;
    const first = bestSave({ victim: op, able: able.filter((o) => o !== sb), overwatch: am.overwatch, overwatchOp: ow, zone: step.zone, diff });
    const tries = [first, standbySave({ standbyOp: sb, victim: op, first, diff })].filter(Boolean);
    for (const save of tries) {
      const sdie = d20(nextRng(state));
      const saved = sdie + save.value >= save.need;
      const kit = save.via === 'overwatch' ? overwatchKit(save.op, save.kit) : null;
      const shotHeat = kit && (!kit.heatOnHit || saved) ? kit.heat : 0;
      if (kit) {
        am.overwatch.left -= 1;
        am.extraHeat += shotHeat;
        if (kit.neural) addNeural(save.op, kit.neural);
      }
      grow(state, am, save.op, save.stat, XP.save);
      const how = kit ? (save.kit === 'rifle' ? (saved ? `${save.op.handle} takes the shot from overwatch.` : `${save.op.handle}'s shot goes wide.`)
        : save.kit === 'deck' ? (saved ? `${save.op.handle} kills the lights and opens a door from the wire.` : `${save.op.handle} can't get into the system in time.`) : (saved ? `${save.op.handle}'s drone drops in and puts them down.` : `${save.op.handle}'s drone can't get there in time.`))
        : (saved ? `${save.op.handle} gets there and pulls ${op.handle} clear.` : `${save.op.handle} can't reach ${op.handle} in time.`);
      record(am, {
        kind: 'save', via: save.via, kit: save.kit ?? null, patient: op.handle, text: fill(inc.comp ?? '{op} is in trouble.', state, voice),
        choice: saved ? `${save.op.handle} saves ${op.handle}` : `${save.op.handle} can't save ${op.handle}`,
        stat: save.stat, actor: { id: save.op.id, handle: save.op.handle }, value: save.value, notes: save.notes, die: sdie, need: save.need, success: saved,
        choiceCost: {}, outcomeCost: shotHeat ? { heat: shotHeat } : {}, report: how,
        why: kit ? `${save.op.handle} had the ${save.kit} on overwatch, and the best shot at helping.`
          : save.via === 'standby' ? `${save.op.handle} came in from standby to cover the team.` : `${save.op.handle} was the best fighter close enough to help.`,
      });
      am.log.push({ kind: saved ? 'good' : 'bad', text: how });
      am.report = [...(am.report ?? []), how];
      if (saved) {
        if (loudFightDue(am, inc)) { startBattle(state, am, tpl, inc, id, step.zone, diff, able); return state; }
        advance(state);
        return state;
      }
    }
  }

  // Unsaved: the cost lands, the alert rises. Not for a Ghost's first failed Stealth roll of the job (a born trait, 2026-12-10): nobody saw
  // who it was. The rest of the cost lands as usual. `am.ghosted`: the Ghosts who have used it on this job.
  const ghost = h.stat === 'stealth' && (inc.fail.alert ?? 0) > 0 && bornFx(op, 'ghost')?.ghostAlert && !(am.ghosted ?? []).includes(op.id);
  if (ghost) {
    // The line joins this roll's own report line, so the report keeps one line per choice taken (tests/handsoff.test.js).
    am.ghosted = [...(am.ghosted ?? []), op.id];
    event.ghost = true;
    const line = `Nobody got a look at ${op.handle}, so the alert stays where it was.`;
    am.log.push({ kind: 'good', text: line });
    event.report = `${event.report} ${line}`;
    am.report = am.report.map((r, i) => (i === reportAt ? event.report : r));
  } else {
    // Curious (a born trait, 2026-12-11; the mirror of Ghost): their first failed Stealth roll of the job raises the alert 1 more.
    const nosy = h.stat === 'stealth' && (inc.fail.alert ?? 0) > 0 && bornFx(op, 'curious')?.curiousAlert && !(am.nosed ?? []).includes(op.id) ? bornFx(op, 'curious').curiousAlert : 0;
    if (nosy) {
      am.nosed = [...(am.nosed ?? []), op.id];
      event.curious = true;
      const line = `${op.handle} lingered to look at something, and the alert went up further.`;
      am.log.push({ kind: 'bad', text: line });
      event.report = `${event.report} ${line}`;
      am.report = am.report.map((r, i) => (i === reportAt ? event.report : r));
    }
    const up = (inc.fail.alert ?? 0) + nosy;
    // The Shadow (an earned trait, 2026-12-31): the first failed Stealth roll raises nothing, whoever made it, once a job however many are along.
    const shade = up > 0 && h.stat === 'stealth' && !am.shaded ? titleOn(onJob(state, am).filter((o) => o.condition.injury !== 'critical'), 'shadow') : null;
    if (shade) {
      am.shaded = true;
      const line = `${shade.op.handle}, The Shadow, covers for the mistake, so the alert stays where it was.`;
      am.log.push({ kind: 'good', text: line });
      event.report = `${event.report} ${line}`;
      am.report = am.report.map((r, i) => (i === reportAt ? event.report : r));
    }
    am.alert = Math.min(ALERT_MAX, (am.alert ?? 0) + (shade ? shade.alert : up));
  }
  event.alert = am.alert;
  am.extraHeat += inc.fail.heat ?? 0;
  keepQuiet(state, am, op, inc.fail.heat, event);
  am.payCut += inc.fail.payCut ?? 0;
  if (inc.fail.neural) addNeural(op, inc.fail.neural);
  // Unsaved danger with guards in it: the run escalates into a fight (slice 6), which replaces the
  // old serious-wound roll below.
  if (inc.danger && inc.guards) {
    startBattle(state, am, tpl, inc, id, step.zone, diff, able);
    return state;
  }
  if (am.alert >= ALERT_MAX && !am.wentLoud) {
    if (am.pending) am.alertDue = true;
    else am.pending = { kind: 'alert' };
  }
  if (!am.pending && !actors(state, am).length) {
    exitRun(state, am, { text: 'Nobody left who can carry on.', choice: 'The crew pull out', report: 'With nobody left standing to finish it, the crew pulled out.' });
    return state;
  }
  advance(state);
  return state;
}

/** The backup call's whole read for this state (the way-out call only): what the worker plays (ui/boardWorker.js). */
export const wayOutRead = (state) => describePending(state).backup;
/** Keep that read, so describePending finds it here (ui/backupread.js). */
export function keepBackupRead(state, read) {
  const am = state.activeMission;
  addBackupRead(state, am, templateById(am.templateId), actors(state, am), read);
}

/**
 * The decision a run is stopped for (max alert, a serious injury), for the UI and the orders. `risks: false` (the way out only) doesn't
 * play the fights ahead: `reading` says the risks are still to come.
 */
export function describePending(state, { risks = true } = {}) {
  const am = state.activeMission;
  if (!am?.pending) return null;
  if (am.pending.kind === 'dilemma') return describeFightPending(state); // engine 2's authored call-ins (core/runfight.js)
  const patient = am.pending.opId ? opById(state, am.pending.opId) : null;
  const engine2 = am.battle?.engine === 2; // its standby rides with the van, so no "send standby in"
  if (am.pending.kind === 'wayout') {
    const tpl = templateById(am.templateId);
    const able = actors(state, am);
    // The backup call (2026-12-22): the dig-in played ahead alone and with each runner who could come (core/runfight.js backupRead).
    const backup = backupRead(state, am, tpl, incidentDifficulty(tpl, am, incidentById('breakout')), able, { risks });
    const ride = backup.floor ? 'lift' : tpl.pickup ?? 'van';
    const choices = decisionChoices(am.pending, { backup, crewNames: able.map((o) => o.handle), ride }).map((c) => ({ ...c, available: true, risk: c.exit ? 'safe' : c.risk ?? null }));
    const line = backup.floor ? lineText('wayout.inside', { floor: backup.floor, foes: backup.foes }) : incidentIn('breakout', tpl.district).text.replace('{foes}', backup.foes);
    return { kind: 'wayout', text: fill(line, state, am), choices, standby: null, fight: null, backup, reading: !!backup.reading, crew: able.map((o) => o.id) };
  }
  const text = am.pending.kind === 'alert'
    ? 'They know you\'re here. Lights are coming on and someone is shouting into a radio.'
    : am.pending.kind === 'door' ? (engine2 ? storyText('callin.deathsDoor', state.difficulty === 'story', { who: patient?.handle ?? 'Someone' }) : `${patient?.handle ?? 'Someone'} is down and bleeding. ${state.difficulty === 'story' ? 'They will live either way.' : "They'll live if you get them out now."}`)
      : am.pending.kind === 'standoff' ? `${am.battle.round} rounds in and ${guardCount(guardsUp(am.battle), am.battle)} still standing.`
        : `${patient?.handle ?? 'Someone'} ${patient?.condition.injury === 'light' ? 'went down' : 'is badly hurt'} and out of the job.`.replace('went down and out', 'went down and is out');
  const old = oldWoundRisk(state, am.pending.opId); // a patched-up runner who went down may die whatever is picked: every way out says so
  const choices = decisionChoices(am.pending, { story: state.difficulty === 'story', oldWound: old ? riskWords(old) : null, patient, standby: engine2 ? null : standbyReady(state, am), raid: !!am.raid, engine2, canClear: engine2 && canClear(am.battle, am.pending.opId) }).map((c) => ({ ...c, available: true, risk: c.exit && !old ? 'safe' : null }));
  // A fight's call-ins show everyone's health (the watch screen's call-in card).
  const b = am.battle;
  const fight = b && (am.pending.kind === 'door' || am.pending.kind === 'standoff')
    ? (engine2 ? callinFight(b) : (({ runners, guards }) => ({ runners: runners.map((r) => ({ handle: r.handle, hp: r.hp, max: r.max, down: r.down })), guards: guards.map((g) => ({ n: g.n, name: foeLabel(b, g.n), hp: g.hp, max: g.max, out: g.out })) }))(b)) : null;
  return { kind: am.pending.kind, text, choices, standby: engine2 ? null : standbyReady(state, am)?.handle ?? null, fight };
}

/**
 * Once the crew goes loud, the way out is a fight (owner, 2026-12-18: "Go loud should definitely lead to a fight and sort of run and gun
 * your way out"): a `breakout` step just before the way-out marker still ahead, or next if the crew is already past it. Not where an authored
 * finale fight (already the way out) or a breakout is still to come.
 */
export function queueBreakout(am) {
  const ahead = am.queue.slice(am.step);
  if (ahead.some((q) => q.type === 'incident' && (q.id === 'finaleFight' || q.id === 'breakout'))) return;
  const marker = am.queue.findIndex((q, i) => i >= am.step && q.type === 'zone' && q.zone === 'out');
  // Before the marker (2026-12-19): the fight starts where they went loud and the map walks them out after it, not to the van first and back.
  am.queue.splice(marker >= 0 ? marker : am.step, 0, { type: 'incident', id: 'breakout', zone: 'out' });
}

/** Answer the way-out call-in (2026-12-19): start the fight the way the player picked, or slip out (an exit: no pay, everyone home). */
function resolveWayOut(prev, optionId) {
  const view = describePending(prev, { risks: false }); // the answer doesn't depend on them
  const choice = view?.choices.find((c) => c.id === optionId);
  if (!choice) return prev;
  const state = copyStepState(prev);
  const am = state.activeMission;
  const tpl = templateById(am.templateId);
  const why = takeWhy(am);
  if (choice.exit) {
    exitRun(state, am, { text: view.text, choice: choice.label, why, report: 'They gave up the job and slipped out quietly before the fighting started.' });
    return state;
  }
  const helper = choice.opId ? opById(state, choice.opId) : null;
  const report = choice.id === 'run' ? 'They made a run for it, from cover to cover.' : helper ? `They dug in and sent for ${helper.handle}.` : 'They dug in without calling anyone.';
  record(am, { kind: 'decision', text: view.text, choice: choice.label, why, report, choiceCost: {} });
  am.report = [...(am.report ?? []), report];
  am.log.push({ kind: 'choice', text: choice.label });
  am.pending = null;
  const able = actors(state, am);
  if (!able.length) { exitRun(state, am, { text: 'Nobody left who can carry on.', choice: 'The crew pull out', report: 'With nobody left standing to finish it, the crew pulled out.' }); return state; }
  const inc = incidentById('breakout');
  startFight(state, am, tpl, inc, 'breakout', 'out', incidentDifficulty(tpl, am, inc), able, { mode: choice.id === 'run' ? 'run' : 'hold', helperId: choice.opId ?? null });
  return state;
}

/** Answer the decision: go loud or keep going, or take the exit (everyone comes home). */
export function resolvePending(prev, optionId) {
  const am0 = prev.activeMission;
  if (!am0?.pending) return prev;
  if (am0.pending.kind === 'wayout') return resolveWayOut(prev, optionId);
  const choices = am0.pending.kind === 'dilemma' ? fightChoices(am0.pending, am0.battle) : decisionChoices(am0.pending, { story: prev.difficulty === 'story', patient: am0.pending.opId ? opById(prev, am0.pending.opId) : null, standby: am0.battle?.engine === 2 ? null : standbyReady(prev, am0), raid: !!am0.raid, engine2: am0.battle?.engine === 2, canClear: am0.battle?.engine === 2 && canClear(am0.battle, am0.pending.opId) });
  const choice = choices.find((c) => c.id === optionId);
  if (!choice) return prev;
  const state = copyStepState(prev);
  const am = state.activeMission;
  const view = describePending(state);
  if (am.pending.kind === 'door' || am.pending.kind === 'standoff' || am.pending.kind === 'dilemma') return resolveBattleDecision(state, am, choice, view);
  const why = takeWhy(am);
  if (choice.exit) {
    exitRun(state, am, { text: view.text, choice: choice.label, why, report: am.pending.kind === 'alert' ? 'The alarm went up and the crew pulled out.' : 'With someone badly hurt, the crew pulled out.' });
    return state;
  }
  if (choice.id === 'loud') {
    am.wentLoud = true;
    am.extraHeat += 2;
    am.alert = ALERT_MAX - 1;
    queueBreakout(am);
    const report = 'The crew went loud to finish it. Heat went up by 2, and they will have to fight their way out.';
    record(am, { kind: 'decision', text: view.text, choice: choice.label, why, report, choiceCost: { heat: 2 } });
    am.report = [...(am.report ?? []), report];
  } else if (choice.id === 'standby' || choice.id === 'rescue') {
    // Standby comes in from the van and joins the inside team; on a rescue they get the wounded
    // out first and take their place. The alert stays where it is (owner's call, 2026-10-27).
    const sb = standbyReady(state, am);
    am.standby.used = true;
    am.standby.joined = true;
    am.crewIds = [...am.crewIds, sb.id];
    const patient = choice.id === 'rescue' ? opById(state, am.pending.opId) : null;
    const report = patient ? `${sb.handle} came in from standby, got ${patient.handle} out and took their place.` : `${sb.handle} came in from standby. The alert stayed up.`;
    record(am, { kind: 'decision', standby: { id: sb.id, handle: sb.handle }, rescued: patient ? { id: patient.id, handle: patient.handle } : null, text: view.text, choice: choice.label, why, report, choiceCost: {} });
    am.report = [...(am.report ?? []), report];
  } else {
    const report = `The crew carried on without ${opById(state, am.pending.opId)?.handle ?? 'them'}.`;
    record(am, { kind: 'decision', text: view.text, choice: choice.label, why, report, choiceCost: {} });
    am.report = [...(am.report ?? []), report];
  }
  am.log.push({ kind: 'choice', text: choice.label });
  am.pending = null;
  if (am.alertDue) { delete am.alertDue; am.pending = { kind: 'alert' }; return state; }
  if (!actors(state, am).length) {
    exitRun(state, am, { text: 'Nobody left who can carry on.', choice: 'The crew pull out', report: 'With nobody left standing to finish it, the crew pulled out.' });
    return state;
  }
  if (am.step >= am.queue.length && !am.critical) finish(state);
  return state;
}

// --- crisis choices ----------------------------------------------------------

/** Who counts for a choice's requirement: the inside crew, and Wheels for a piloting one. */
const reqCrew = (state, am, crew, req) => (req?.kind === 'stat' && req.value === 'piloting' && driver(state, am) ? [...crew, driver(state, am)] : crew);

/** Can the crew take this choice? Its own requirement, and (slice 4) charges on someone inside for a Demolitions roll. */
function canTake(state, am, crew, choice) {
  if (choice.stat === 'demolitions' && !EXIT_KINDS.has(choice.kind) && !choice.sure && !chargeCarriers(crew).length) return { ok: false, reason: 'Needs breaching charges on the crew' };
  return meetsRequirement(reqCrew(state, am, crew, choice.requires), choice.requires);
}

function meetsRequirement(crew, req) {
  if (!req) return { ok: true };
  if (req.kind === 'role') return findRole(crew, req.value) ? { ok: true } : { ok: false, reason: `Needs ${/^[aeiou]/.test(req.value) ? 'an' : 'a'} ${req.value} on the job` };
  if (req.kind === 'trait') return crew.some((o) => o.traits.includes(req.value)) ? { ok: true } : { ok: false, reason: 'Nobody on the crew can do this' };
  if (req.kind === 'stat') return crew.some((o) => (o.stats[req.value] ?? 0) >= req.min) ? { ok: true } : { ok: false, reason: `Needs ${statLabel(req.value)} ${req.min}+` };
  return { ok: true };
}

/** The stabiliser's own value (Steady Hands adds 2, and says so). */
function medicLead(medic, am, crew) {
  const s = effectiveStat(medic, 'medical', { approach: am.approach, crew });
  const steady = steadyHands(medic);
  return { op: medic, value: s.value + steady, notes: steady ? [...s.notes, `Steady Hands +${steady}`] : s.notes };
}

/** Who rolls and with what: the shared crew rule (backup, short-handed) from crew.js. */
function rollerFor(state, am, choice, crew) {
  const recommended = templateById(am.templateId).crewSize;
  const medic = choice.kind === 'stabilise' ? stabiliserIn(crew, { approach: am.approach }) : null;
  const stat = medic ? 'medical' : choice.stat;
  const day = startDay(state, am);
  const intel = intelFor(state, templateById(am.templateId).district, am.inside);
  // Wheels takes a piloting roll alone at the wheel: no backup, no short-handed penalty (slice 3). Since 2026-12-04 (one seat in the
  // van) only when that beats the team's own roll, so a non-driver in the van never makes the driving worse.
  const wheels = stat === 'piloting' ? driver(state, am) : null;
  if (wheels) {
    const own = effectiveStat(wheels, 'piloting', { approach: am.approach, crew: [wheels] });
    const atWheel = crewRoll([wheels], 'piloting', { wheel: true, approach: am.approach, lead: { op: wheels, value: own.value, notes: ['Wheels', ...own.notes] }, watched: am.watched ?? 0, intel, job: jobContext(am, choice, crew), alert: am.alert ?? 0, day });
    const team = crew.length ? crewRoll(crew, 'piloting', { approach: am.approach, recommended, lead: namedLead(state, am, crew, 'piloting'), watched: am.watched ?? 0, intel, job: jobContext(am, choice, crew), alert: am.alert ?? 0, day }) : null;
    if (!team || atWheel.value >= team.value) return atWheel;
    return team;
  }
  // Breaching charges (slice 4): the best Demolitions among those carrying them throws (anyone else still backs up and lends a hand).
  const thrower = stat === 'demolitions' ? bestFor(chargeCarriers(crew), 'demolitions', { approach: am.approach }) : null;
  return crewRoll(crew, stat, { approach: am.approach, recommended, lead: medic ? medicLead(medic, am, crew) : thrower ?? namedLead(state, am, crew, stat), watched: am.watched ?? 0, intel, job: jobContext(am, choice, crew), alert: am.alert ?? 0, day });
}

/** What earned traits need to know about the job so far, and this choice (core/earned.js). */
function jobContext(am, choice, crew = []) {
  const events = am.events ?? [];
  const step = currentStep(am);
  const crisis = step?.type === 'crisis' ? crisisById(templateById(am.templateId), step.id) : null;
  // The safest option: the lowest difficulty among the rolls this crew can take (by the book, not by who's rolling).
  const rolls = (crisis?.choices ?? []).filter((c) => !EXIT_KINDS.has(c.kind) && !c.sure && meetsRequirement(crew, c.requires).ok && (c.stat !== 'demolitions' || chargeCarriers(crew).length));
  const easiest = Math.min(...rolls.map((c) => c.difficulty));
  return {
    situations: crisis?.situations ?? [],
    difficulty: choice ? rollDifficulty(am, choice) : 0,
    safest: Boolean(choice && rolls.length > 1 && rolls.includes(choice) && choice.difficulty === easiest),
    district: templateById(am.templateId).district,
    injured: events.filter((e) => e.injury).map((e) => e.injury.id),
    rolled: events.filter((e) => e.kind === 'roll' && e.actor).map((e) => e.actor.id),
    secondWindUsed: am.secondWind ?? [],
    ...bornContext(am),
  };
}

/**
 * A crisis whose own text names {op} ("Someone squints at {op}", or Doc Siu's "{op}. He's
 * yours.") is about that person, so they handle it: they roll (backup still helps) and take any
 * knock. Since 2026-10-27 this covers focus-role crises too (it used to skip them).
 */
const namesOp = (crisis) => Boolean(crisis && crisis.text.includes('{op}'));

/** Does a choice's own wording put someone in it ("{op} wedges a pry bar...")? Then that's the roller. */
const choiceNamesOp = (choice) => [choice?.label, choice?.success, choice?.failure, choice?.report?.success, choice?.report?.failure].some((t) => t?.includes('{op}'));

function namedLead(state, am, crew, stat) {
  const step = currentStep(am);
  const crisis = step?.type === 'crisis' ? crisisById(templateById(am.templateId), step.id) : null;
  if (!namesOp(crisis)) return undefined;
  const op = crew.find((o) => o.id === am.focusOp && o.condition.injury !== 'critical');
  if (!op) return undefined;
  const own = effectiveStat(op, stat, { approach: am.approach, crew });
  return { op, value: own.value, notes: own.notes };
}

/** Stabilising a critical operative: the medic (or someone with Steady Hands) leads, the same crew rule applies. */
function stabiliser(state, am, patient) {
  const crew = actors(state, am);
  const medic = stabiliserIn(crew.filter((o) => o.id !== patient.id), { approach: am.approach });
  if (!medic) return null;
  // The job's alert too (2026-12-10): Redliner and Perfectionist read it, here as on every other roll of the job.
  return crewRoll(crew, 'medical', { approach: am.approach, recommended: templateById(am.templateId).crewSize, lead: medicLead(medic, am, crew), alert: am.alert ?? 0, day: startDay(state, am) });
}

// Who gets hurt on a failure: the person the crisis is about (named in its text, or the focus
// role, e.g. the tech with the nosebleed), unless the choice's own lines put the roller in it
// ("...clips {op}'s shoulder"): then whoever acted takes the knock, as the line says.
function failureTarget(state, am, roller, choice) {
  const step = currentStep(am);
  const crisis = step?.type === 'crisis' ? crisisById(templateById(am.templateId), step.id) : null;
  const aboutFocus = namesOp(crisis) || (crisis?.focusRole && !choiceNamesOp(choice));
  const focus = aboutFocus ? opById(state, am.focusOp) : null;
  if (focus && focus.condition.injury !== 'critical' && am.crewIds.includes(focus.id)) return focus;
  return roller;
}

/**
 * A prep stop's effect on the job ahead (data/prepStops.js, 2026-11-24): ease lowers every later roll (as a heist's
 * prep does, am.threatDelta), dropCrisis takes the job's last drawn crisis (never the one that tells the story's answer) out of the finale's queue, alert starts the
 * job that much more alert (capped below going loud). Mutates am.
 */
function prepEffect(am, cost) {
  if (cost.ease) am.threatDelta = (am.threatDelta ?? 0) - cost.ease;
  if (cost.alert) am.alert = Math.min(ALERT_MAX - 1, (am.alert ?? 0) + cost.alert);
  for (let n = 0; n < (cost.dropCrisis ?? 0); n++) {
    // Never the one that says who is behind the job (core/endings.js): it always comes up.
    const tpl = templateById(am.templateId), at = (am.finale ?? []).findLastIndex((q) => q.type === 'crisis' && !q.twist && !tpl.crises.some((c) => c.id === q.id && c.behind));
    if (at >= 0) am.finale.splice(at, 1);
  }
}

/** A cost as sentence parts ("you lose all the pay", "heat goes up by 1"), for the crisis lines (2026-12-09: plain sentences, WRITING_GUIDE.md). */
function costPhrases(cost = {}) {
  const parts = [];
  if (cost.payCut > 0) parts.push(cost.payCut >= 1 ? 'you lose all the pay' : `you lose ${Math.round(cost.payCut * 100)}% of the pay`);
  if (cost.payCut < 0) parts.push(`the pay goes up by ${Math.round(-cost.payCut * 100)}%`);
  if (cost.heat) parts.push(`heat goes up by ${cost.heat}`);
  if (cost.clientTrust) parts.push('the client is unhappy');
  if (cost.cash) parts.push(cost.cash > 0 ? `you get ¥${cost.cash.toLocaleString('en-GB')} in cash` : `you pay ¥${(-cost.cash).toLocaleString('en-GB')} in cash`);
  if (cost.ease) parts.push('the job gets easier');
  if (cost.dropCrisis) parts.push('there is one less problem on the job');
  if (cost.alert) parts.push(`the job starts with alert at ${cost.alert}`);
  return parts;
}

/** "a, b and c". */
const listed = (parts) => (parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0] ?? '');
const sentence = (text) => (text ? `${text[0].toUpperCase()}${text.slice(1)}.` : '');

/** Cost line for the choice button, in sentences: what you pay anyway, plus any bonus if it works. */
function choiceCostText(choice, am = null) {
  const blast = choice.stat === 'demolitions' && !EXIT_KINDS.has(choice.kind) && !choice.sure
    ? [`alert goes up by ${CHARGES.alert}`, ...(am?.blasted ? [] : [`heat goes up by ${CHARGES.heat} for the job`])] : [];
  const always = [...costPhrases(choice.cost), ...blast];
  // An exit's cost is simply what walking away costs; on any other choice it's paid whether the roll works or not.
  const anyway = always.length ? sentence(EXIT_KINDS.has(choice.kind) || choice.sure ? listed(always) : `whatever happens, ${listed(always)}`) : '';
  const bonus = choice.successCost ? sentence(`if it works, ${listed(costPhrases(choice.successCost))}`) : '';
  return [anyway, bonus].filter(Boolean).join(' ');
}

/** Everything the UI needs to show the current crisis. */
export function describeCrisis(state) {
  const am = state.activeMission;
  const step = currentStep(am);
  if (!am || am.critical || am.pending || step?.type !== 'crisis') return null;
  const tpl = templateById(am.templateId);
  const crisis = crisisById(tpl, step.id);
  const crew = actors(state, am);
  const choices = crisis.choices.map((choice) => {
    const req = canTake(state, am, crew, choice);
    const rolls = req.ok && !EXIT_KINDS.has(choice.kind) && !choice.sure;
    const voice = choiceVoice(am, crisis, rolls ? rollerFor(state, am, choice, crew) : null);
    const view = { id: choice.id, label: fill(choice.label, state, voice), kind: choice.kind, available: req.ok, reason: req.reason ?? '', cost: choiceCostText(choice, am) };
    if (EXIT_KINDS.has(choice.kind)) return { ...view, risk: 'safe', riskReason: 'Everyone gets out alive' };
    if (!req.ok) return view;
    if (choice.sure) return { ...view, risk: 'certain', riskReason: 'No roll needed' };
    const roller = rollerFor(state, am, choice, crew);
    const chance = successChance(roller.value, rollDifficulty(am, choice));
    const target = failureTarget(state, am, roller.op, choice);
    const bits = [`${roller.op.handle} rolls ${statLabel(choice.stat).toLowerCase()} (${roller.value}${roller.notes.length ? ', ' + roller.notes.join(', ') : ''})${am.alert ? `, alert −${am.alert}` : ''}${forewarned(am) ? `, seen coming +${AWARE.ease}` : ''}`];
    const fails = [];
    if (choice.failureInjury && choice.failureInjury !== 'none') fails.push(`${target.handle} takes a ${choice.failureInjury} injury${JUDGE.soften && softerInjury(choice.failureInjury) && (am.judged ?? 0) < JUDGE.perJob ? `${`, though ${target.id === roller.op.id ? 'their' : `${roller.op.handle}'s`} good judgement may ${softerInjury(choice.failureInjury) === 'none' ? `spare ${target.id === roller.op.id ? 'them' : target.handle}` : `make it ${softerInjury(choice.failureInjury)}`}`}` : ''}`);
    // A cost as part of a sentence ("If it fails, heat goes up by 1"), not a list item ("+1 heat").
    if (choice.failureCost) fails.push(...costPhrases(choice.failureCost));
    if (fails.length) bits.push(`If it fails, ${listed(fails)}`);
    return { ...view, stat: choice.stat, risk: riskLabel(chance), riskReason: bits.join('. ') + '.' };
  });
  return { text: fill(crisis.text, state, am), choices };
}

/**
 * The current crisis's choices as numbers, for a hands-off crew deciding (core/autorun.js):
 * each available choice with its chance (the same one the risk read shows) and who would roll.
 */
export function crisisOdds(state) {
  const am = state.activeMission;
  const step = currentStep(am);
  if (!am || am.critical || step?.type !== 'crisis') return null;
  const crisis = crisisById(templateById(am.templateId), step.id);
  const crew = actors(state, am);
  return crisis.choices.filter((c) => canTake(state, am, crew, c).ok).map((choice) => {
    if (EXIT_KINDS.has(choice.kind) || choice.sure) return { choice, exit: EXIT_KINDS.has(choice.kind), chance: 1, roller: null };
    const roller = rollerFor(state, am, choice, crew);
    return { choice, exit: false, chance: successChance(roller.value, rollDifficulty(am, choice)), roller, named: namesOp(crisis) };
  });
}

/** Say something more on this event's own report line (one line per choice taken: tests/handsoff.test.js), or as its line when it has none. */
function joinReport(am, event, line) {
  const at = event.report ? (am.report ?? []).lastIndexOf(event.report) : -1;
  event.report = event.report ? `${event.report} ${line}` : line;
  am.report = at >= 0 ? am.report.map((r, i) => (i === at ? event.report : r)) : [...(am.report ?? []), event.report];
}

/**
 * The police and a crew's records (born traits, 2026-12-11), at a crisis with the police in it (`police`), whatever the choice. Clean Record:
 * the crisis costs 1 less heat when it cost any (`spent`), however many of them are in it. Has a Sheet: the job's first police crisis adds
 * `sheetHeat` for each of them in it. Said on the choice's own report line (one line per choice taken: tests/handsoff.test.js), or as its
 * line when it has none. `event.records`: { clean, sheets } (handles), for the record.
 */
function lawAndRecords(am, crisis, crew, spent, firstPolice, event) {
  if (!(crisis.situations ?? []).includes('police')) return;
  const clean = spent > 0 ? crew.find((o) => bornFx(o, 'clean_record')?.policeHeat) : null;
  const sheets = firstPolice ? crew.filter((o) => bornFx(o, 'has_a_sheet')?.sheetHeat) : [];
  if (!clean && !sheets.length) return;
  const said = [];
  if (clean) { am.extraHeat += bornFx(clean, 'clean_record').policeHeat; said.push(`${clean.handle} has never been booked, so the job draws 1 less heat (Clean Record).`); }
  for (const o of sheets) { am.extraHeat += bornFx(o, 'has_a_sheet').sheetHeat; said.push(`The police know ${o.handle}'s face, so heat goes up by 1 more (Has a Sheet).`); }
  for (const text of said) am.log.push({ kind: clean && text.startsWith(clean.handle) ? 'good' : 'bad', text });
  joinReport(am, event, said.join(' '));
  event.records = { clean: clean?.handle ?? null, sheets: sheets.map((o) => o.handle) };
}

/**
 * Clean Professional (earned): once a job, the first failed roll by anyone on it that adds heat (a crisis or an incident) adds 1 less, however
 * many Clean Professionals are along (2026-12-24; before, only their own crisis rolls). Not from someone at death's door. The roller's own
 * trait is named first. Mutates the (cloned) state.
 */
function keepQuiet(state, am, roller, heat, event) {
  if (!((heat ?? 0) > 0) || am.cleanUsed) return;
  const pro = [roller, ...onJob(state, am)].find((o) => o.condition.injury !== 'critical' && earnedOf(o, 'clean_professional'));
  if (!pro) return;
  am.extraHeat -= 1;
  am.cleanUsed = true;
  const line = `${pro.handle} keeps it quiet, so it draws 1 less heat (Clean Professional).`;
  am.log.push({ kind: 'good', text: line });
  joinReport(am, event, line);
  event.saved = `${pro.handle}, Clean Professional: one less heat`;
}

export function chooseOption(prev, choiceId) {
  const state = copyStepState(prev);
  const am = state.activeMission;
  const step = currentStep(am);
  if (!am || am.critical || am.pending || step?.type !== 'crisis') return prev;
  const tpl = templateById(am.templateId);
  const crisis = crisisById(tpl, step.id);
  const choice = crisis.choices.find((c) => c.id === choiceId);
  const crew = actors(state, am);
  if (!choice || !canTake(state, am, crew, choice).ok) return prev;

  const rolls = !EXIT_KINDS.has(choice.kind) && !choice.sure;
  const roller = rolls || choice.sure ? rollerFor(state, am, choice, crew) : null;
  const voice = choiceVoice(am, crisis, rolls ? roller : null);
  am.log.push({ kind: 'crisis', text: fill(crisis.text, state, am) });
  am.log.push({ kind: 'choice', text: fill(choice.label, state, voice) });
  const heatBefore = am.extraHeat; // what this choice costs in heat, for Clean Record (lawAndRecords)
  const firstPolice = !(am.events ?? []).some((e) => !e.incident && (e.situations ?? []).includes('police')); // Has a Sheet: the job's first police crisis
  const cost = choice.cost ?? {};
  am.payCut += cost.payCut ?? 0;
  am.extraHeat += cost.heat ?? 0;
  am.clientTrust += cost.clientTrust ?? 0;
  if (cost.cash) moveCash(state, cost.cash, `${tpl.name}: "${fill(choice.label, state, voice)}"`, { onJob: true });

  // What gets recorded for the full log: the facts of this choice, filled in below.
  const event = {
    kind: EXIT_KINDS.has(choice.kind) ? 'exit' : choice.sure ? 'sure' : 'roll',
    crisis: crisis.id, choiceId: choice.id, situations: [...(crisis.situations ?? [])], twist: !!step.twist, text: fill(crisis.text, state, am), choice: fill(choice.label, state, voice),
    why: am.nextWhy ?? null, ...(am.nextLead ? { lead: am.nextLead } : {}), choiceCost: { ...(choice.cost ?? {}) }, report: reportLine(state, voice, choice, true),
  };
  delete am.nextWhy;
  delete am.nextLead;

  if (EXIT_KINDS.has(choice.kind)) {
    am.log.push({ kind: 'good', text: fill(choice.success, state, am) });
    addReport(state, am, choice, true);
    lawAndRecords(am, crisis, crew, am.extraHeat - heatBefore, firstPolice, event);
    record(am, event);
    am.aborted = true;
    if (step.twist) am.abortedOnTwist = true; // walking away from a job the client misrepresented isn't held against you
    am.step = am.queue.length - 1;
    advance(state);
    return state;
  }

  const rng = nextRng(state);
  const die = choice.sure ? null : d20(rng);
  const need = 10 + rollDifficulty(am, choice);
  let success = choice.sure || die + roller.value >= need;
  // The steady hand (slice 3 of the stat line; data/leadership.js LEAD.steady): the inside leader makes a crewmate's near-miss hold, a set
  // number of times a job. It reads the same die, so no roll moves. Not their own roll, and not from someone critical.
  const steadier = !success && !choice.sure && (am.steady ?? 0) > 0 && am.leaders?.inside && am.leaders.inside !== roller.op.id
    ? crew.find((o) => o.id === am.leaders.inside && o.condition.injury !== 'critical') : null;
  if (steadier && need - (die + roller.value) <= LEAD.steadyBy) { success = true; am.steady -= 1; }
  const steadied = success && steadier ? steadier.handle : null;
  if (roller.notes.some((n) => n.startsWith('Second Wind'))) { // used once a job, spent after three
    am.secondWind = [...(am.secondWind ?? []), roller.op.id];
    spendSecondWind(state, roller.op);
  }
  Object.assign(event, {
    stat: choice.stat, difficulty: choice.difficulty, actor: { id: roller.op.id, handle: roller.op.handle }, value: roller.value, notes: roller.notes, ...handOf(roller),
    die, need, success, outcomeCost: { ...((success ? choice.successCost : choice.failureCost) ?? {}) }, injury: null,
    ...(steadied ? { steadied, saved: `missed by ${need - (die + roller.value)}, ${steadied} steadies it` } : {}),
    report: reportLine(state, voice, choice, success),
  });
  if (!choice.sure) am.watched = 0; // the watched penalty covers the first roll only

  // Everyone learns from a roll: the roller most (even on a failure), the rest by watching; whoever lent a hand, Teamwork (slice 4).
  if (!choice.sure) {
    grow(state, am, roller.op, choice.stat, XP.roll);
    for (const o of crew) if (o.id !== roller.op.id && o.condition.injury !== 'critical') grow(state, am, o, choice.stat, XP.watch);
    growTeam(state, am, roller); // the pair: a hand lent, or practice
  }

  // Breaching charges (slice 4, data/jobStats.js CHARGES): every throw puts the alarm up, and a job that used them draws more heat, once.
  if (choice.stat === 'demolitions' && !choice.sure) {
    am.alert = Math.min(ALERT_MAX, (am.alert ?? 0) + CHARGES.alert);
    if (!am.blasted) { am.blasted = true; am.extraHeat += CHARGES.heat; }
    am.log.push({ kind: 'bad', text: `The charge goes off: alert ${am.alert} of ${ALERT_MAX}.` });
    Object.assign(event, { blast: { alert: am.alert } });
  }

  if (choice.neural) addNeural(roller.op, choice.neural);
  if (!choice.sure && choice.stat === 'tech' && APPROACHES[am.approach]?.neural) addNeural(roller.op, APPROACHES[am.approach].neural);

  addReport(state, am, choice, success, voice);
  if (success) {
    if (steadied) am.log.push({ kind: 'good', text: `${roller.op.handle} nearly loses it; ${steadied} steadies them (leading).` });
    am.log.push({ kind: 'good', text: fill(choice.success, state, voice) });
    // Ghost Driver (earned): a clean getaway at the wheel sheds a point of the heat the move costs.
    if (choice.stat === 'piloting' && (crisis.situations ?? []).includes('escape') && (choice.cost?.heat ?? 0) > 0 && earnedOf(roller.op, 'ghost_driver')) {
      am.extraHeat -= 1;
      am.log.push({ kind: 'good', text: `${roller.op.handle} leaves no plate to remember (Ghost Driver): one less heat.` });
      event.saved = 'Ghost Driver: one less heat';
    }
    const sc = choice.successCost ?? {};
    am.payCut += sc.payCut ?? 0;
    am.extraHeat += sc.heat ?? 0;
    if (sc.cash) moveCash(state, sc.cash, `${tpl.name}: "${fill(choice.label, state, voice)}" worked`, { onJob: true });
    prepEffect(am, sc);
  } else {
    am.log.push({ kind: 'bad', text: fill(choice.failure, state, voice) });
    const fc = choice.failureCost ?? {};
    am.payCut += fc.payCut ?? 0;
    am.extraHeat += fc.heat ?? 0;
    keepQuiet(state, am, roller.op, fc.heat, event);
    if (fc.cash) moveCash(state, fc.cash, `${tpl.name}: "${fill(choice.label, state, voice)}" went wrong`, { onJob: true });
    prepEffect(am, fc);
    // Judgement (slice 4): the roller's Judgement against a fixed bar (JUDGE.bar), once a job; if it holds, the injury lands a grade softer. A hash: no roll moves.
    let hurts = choice.failureInjury ?? 'none';
    if (JUDGE.soften && softerInjury(hurts) && (am.judged ?? 0) < JUDGE.perJob) {
      const j = judgementHolds(state.seed, am.jobId, am.step, roller.op, 10 + JUDGE.bar);
      event.judgement = { die: j.die, value: j.value, need: j.need, success: j.success }; // every attempt, for the stat count
      if (j.success) {
        am.judged = (am.judged ?? 0) + 1;
        hurts = softerInjury(hurts);
        event.judged = { from: choice.failureInjury, to: hurts, die: j.die, value: j.value, need: j.need };
        am.log.push({ kind: 'note', text: `${roller.op.handle} keeps their head, so ${hurts === 'none' ? 'nobody is hurt' : 'the injury is lighter'} (judgement).` });
      }
    }
    if (hurts !== 'none') {
      const target = failureTarget(state, am, roller.op, choice);
      const injury = wound(target, hurts);
      noteInjury(state, target, injury);
      am.log.push({ kind: 'injury', text: `${target.handle}: ${injury} injury.` });
      event.injury = { id: target.id, handle: target.handle, severity: injury };
      if (injury === 'critical') {
        am.critical = target.id;
        am.stabiliseFailed = false;
      }
    }
  }
  lawAndRecords(am, crisis, crew, am.extraHeat - heatBefore, firstPolice, event);
  record(am, event);
  // A charge that sets the alarm off for good (slice 4): the alert call-in, as after an incident (after any bleeding out is dealt with).
  if (event.blast && am.alert >= ALERT_MAX && !am.wentLoud) {
    if (am.critical || am.pending) am.alertDue = true;
    else am.pending = { kind: 'alert' };
  }
  advance(state);
  return state;
}

// --- critical state ------------------------------------------------------------

export function describeCritical(state) {
  const am = state.activeMission;
  if (!am?.critical) return null;
  const op = opById(state, am.critical);
  const crew = actors(state, am);
  const medic = stabiliserIn(crew.filter((o) => o.id !== op.id), { approach: am.approach });
  const choices = [];
  if (!am.stabiliseFailed) {
    if (medic) {
      const r = stabiliser(state, am, op);
      choices.push({ id: 'stabilise', label: `${medic.handle} stabilises ${op.handle}`, available: true, cost: 'Whatever happens, heat goes up by 1.',
        risk: riskLabel(successChance(r.value, STABILISE_DIFFICULTY)), riskReason: `${medic.handle} rolls medical (${r.value}${r.notes.length ? ', ' + r.notes.join(', ') : ''}). If it fails, you must choose: get out now or push on.` });
    } else {
      choices.push({ id: 'stabilise', label: `Stabilise ${op.handle}`, available: false, reason: 'Needs a medic or someone with Steady Hands on the job' });
    }
  }
  choices.push({ id: 'extract', label: `Extract ${op.handle} now`, available: true, cost: 'The job ends and you lose half the pay.', risk: 'safe', riskReason: `${op.handle} survives with a serious injury` });
  const deathRisk = medic ? 'high' : 'extreme';
  choices.push({ id: 'push', label: 'Push on and finish the job', available: true, cost: '',
    ...(state.difficulty === 'story' ? { risk: 'safe', riskReason: `${op.handle} survives, but needs ${INJURY_DAYS.serious + PUSHED_DAYS} days to heal instead of ${INJURY_DAYS.serious}` } : { risk: deathRisk, riskReason: `${op.handle} could die before you get out${medic ? '' : '; nobody can treat them on the way'}` }) });
  return { op: { id: op.id, handle: op.handle, name: op.name }, stabiliseFailed: am.stabiliseFailed, choices };
}

export function resolveCritical(prev, option) {
  const state = copyStepState(prev);
  const am = state.activeMission;
  if (!am?.critical) return prev;
  const op = opById(state, am.critical);
  const crew = crewOf(state, am);

  if (option === 'stabilise' && !am.stabiliseFailed) {
    const r = stabiliser(state, am, op);
    if (!r) return prev;
    const medic = r.op;
    am.extraHeat += 1;
    am.log.push({ kind: 'choice', text: `${medic.handle} works on ${op.handle}.` });
    const die = d20(nextRng(state));
    const stabilised = die + r.value >= 10 + STABILISE_DIFFICULTY;
    record(am, { kind: 'critical', action: 'stabilise', patient: op.handle, actor: { id: medic.id, handle: medic.handle }, stat: 'medical',
      value: r.value, notes: r.notes, die, need: 10 + STABILISE_DIFFICULTY, success: stabilised, why: takeWhy(am), ...handOf(r),
      report: stabilised ? `${medic.handle} stabilised ${op.handle}.` : `${medic.handle} couldn't stop ${op.handle}'s bleeding.` });
    grow(state, am, medic, 'medical', XP.roll);
    if (stabilised) {
      setInjury(op, 'serious');
      am.log.push({ kind: 'good', text: `The bleeding stops. ${op.handle} will live, but is out for weeks.` });
      am.critical = null;
    } else {
      am.stabiliseFailed = true;
      am.log.push({ kind: 'bad', text: `${medic.handle} can't stop the bleeding here. Get ${op.handle} out, or push on.` });
      return state;
    }
  } else if (option === 'extract') {
    setInjury(op, 'serious');
    am.payCut += 0.5;
    am.aborted = true;
    am.critical = null;
    am.log.push({ kind: 'choice', text: `You drop the job and get ${op.handle} out.` });
    record(am, { kind: 'critical', action: 'extract', patient: op.handle, why: takeWhy(am), report: `The crew dropped the job to get ${op.handle} to a clinic. It cost half the pay.` });
    am.log.push({ kind: 'good', text: `${op.handle} makes it to a clinic. Alive.` });
    am.step = am.queue.length;
    finish(state);
    return state;
  } else if (option === 'push') {
    am.untreated.push(op.id);
    am.critical = null;
    am.log.push({ kind: 'choice', text: 'You push on.' });
    record(am, { kind: 'critical', action: 'push', patient: op.handle, why: takeWhy(am), report: `The crew pushed on with ${op.handle} untreated in the van.` });
    am.log.push({ kind: 'bad', text: `${op.handle} is left in the back of the van, bleeding. Every minute counts.` });
  } else {
    return prev;
  }
  if (am.alertDue && !am.wentLoud) { delete am.alertDue; am.pending = { kind: 'alert' }; return state; } // a charge set the alarm off on the same roll (slice 4)

  if (am.step >= am.queue.length) finish(state);
  return state;
}

// --- outcome --------------------------------------------------------------------

/**
 * Someone pushed on for (am.untreated: a critical left untreated, or kept fighting with them down) is dying: the
 * chance they pull through if the job is finished. Aborting later still gets them out in time: an exit always saves lives.
 */
export function survivalChance(state) {
  const am = state.activeMission;
  if (state.difficulty === 'story' || am.aborted) return 1;
  const medic = stabiliserIn(crewOf(state, am).filter((o) => !(am.untreated ?? []).includes(o.id)));
  return 0.35 + (medic ? 0.3 : 0);
}

/**
 * Playing hurt: the chance a runner who went out patched up dies if they go down (or have gone down) in a fight on this job, else 0. Lower
 * while someone else on the job who can keep them alive has not gone down. Never on story. The plan's warning says the same odds (ui/hurt.js).
 */
export function oldWoundRisk(state, id) {
  const am = state.activeMission;
  if (!id || !am?.patched?.includes(id) || state.difficulty === 'story') return 0;
  const fell = (o) => (am.patchedDown ?? []).includes(o.id) || (am.downed ?? []).includes(o.id) || (am.untreated ?? []).includes(o.id) || (am.fightDead ?? []).includes(o.id)
    || (am.missing ?? []).some((m) => m.id === o.id) || !!am.battle?.runners?.find((r) => r.id === o.id)?.down;
  return patchedRisk(onJob(state, am).some((o) => o.id !== id && canStabilise(o) && !fell(o)));
}
const riskWords = (p) => `1 in ${Math.round(1 / p)}`;

/** Who is dying on this run: pushed on for, not yet steadied, and not already dead in a fight (core/runfight.js am.fightDead). */
export const dyingIds = (am) => (am?.untreated ?? []).filter((id) => !(am.fightDead ?? []).includes(id) && !am.battle?.runners?.find((r) => r.id === id)?.dead);

/** The people dying on this run, as operatives. */
export const dyingOps = (state) => dyingIds(state.activeMission).map((id) => opById(state, id)).filter(Boolean);

/** One line for a call-in while someone is dying: pulling out saves them; finishing is a chance. */
export function dyingLine(state) {
  const ops = dyingOps(state);
  if (!ops.length) return '';
  const who = ops.length > 1 ? `${ops.slice(0, -1).map((o) => o.handle).join(', ')} and ${ops.at(-1).handle} are` : `${ops[0].handle} is`;
  if (state.difficulty === 'story') return `${who} still down. They will live. Pull out now and they need ${INJURY_DAYS.serious} days to heal; finish the job and they need ${INJURY_DAYS.serious + PUSHED_DAYS}.`;
  if (ops.some((o) => oldWoundRisk(state, o.id))) return `${who} still bleeding out, and the old wound has opened. Pull out now for their best chance.`;
  return `${who} still bleeding out. Pull out now and they live; finish the job and they have a ${Math.round(survivalChance(state) * 100)}% chance.`;
}

/**
 * The report's wall panel for each runner who died on the run (owner's pick A, 2026-11-28): who, how, a life in numbers,
 * and the call that led to it, said plainly (the death rule: the player sees which risk they took). how: id -> 'fight' | 'wayBack'.
 */
export function fallenOf(am, deaths, how) {
  const named = templateById(am.templateId)?.name, job = named ? `${named.replace(/^(The|An?) /, '')} job` : 'job'; // "the Last Call-Out job"
  return deaths.map((op) => {
    const r = recordSummary(op);
    // The push that led here: keeping a fight going with them down (core/runfight.js), or pushing on with them untreated.
    const push = [...(am.events ?? [])].reverse().find((e) => (e.push || e.action === 'push') && [e.choice, e.report, e.patient].some((t) => String(t ?? '').includes(op.handle)));
    const way = how.get(op.id) ?? 'fight';
    return {
      id: op.id, handle: op.handle, name: op.name, role: op.role,
      how: way === 'oldWound' ? `Sent out on the ${job} before they had healed. The old wound opened when they went down.` : way === 'wayBack' ? `Died on the way back from the ${job}.` : `Died in the fight on the ${job}.`,
      call: way === 'oldWound' ? { label: 'Sending them before they healed', crew: false } : push ? { label: push.choice ?? push.report ?? null, crew: !!push.why } : null,
      // Pulling out later always brings the untreated home (finish: am.aborted), so a death on the way back could have been saved.
      saveable: way === 'wayBack',
      jobs: r.jobs, wins: r.wins, fightsWon: r.fightsWon ?? 0,
    };
  });
}

function finish(state) {
  const am = state.activeMission;
  if (am.done) return;
  if (state.rivals) state.rivals = copyState(state.rivals); // a step's state shares the city with the one before it (copy.js copyStepState): the job's end writes to it, so its own copy first
  if (am.raid) { finishRaid(state); return; } // a raid on a hall ends its own way (core/raids.js)
  if (am.post) { finishPost(state); return; } // a hit security post ends its own way (core/contracts.js)
  if (am.expedition) { finishExpeditionFight(state); return; } // an expedition's fight too (core/expeditions.js)
  const tpl = templateById(am.templateId);
  const crew = crewOf(state, am);
  const deaths = [];
  const how = new Map(); // id -> 'fight' | 'wayBack', for the report's wall panel (fallenOf)
  // Engine 2 fights kill in the moment (bleeding out on committed, left behind down, a hand-ordered withdrawal): core/runfight.js.
  for (const id of am.fightDead ?? []) {
    const op = opById(state, id);
    if (!op || deaths.includes(op)) continue;
    deaths.push(op);
    how.set(op.id, 'fight');
    am.log.push({ kind: 'death', text: `${op.name} "${op.handle}" died in the fight.` });
    record(am, { kind: 'aftermath', death: true, text: `${op.name} "${op.handle}" died in the fight.` });
  }

  // Playing hurt (2026-12-25): a runner sent patched up who went down in a fight may die of it on any orders, and pulling out afterwards does
  // not save them: the risk was shown and taken when they were sent. A hash, so no other roll moves.
  for (const id of am.patchedDown ?? []) {
    const op = opById(state, id);
    if (!op || deaths.includes(op) || (am.missing ?? []).some((m) => m.id === id)) continue;
    const died = hashRng(state.seed, 'oldwound', am.jobId, id)() < oldWoundRisk(state, id);
    if (died) { deaths.push(op); how.set(op.id, 'oldWound'); }
    const text = died ? `${op.name} "${op.handle}" died. The old wound opened and nobody could stop the bleeding.` : `${op.handle}'s old wound opened, but they pulled through.`;
    am.log.push({ kind: died ? 'death' : 'good', text });
    record(am, { kind: 'aftermath', ...(died ? { death: true } : {}), text });
  }

  for (const id of am.untreated) {
    const op = opById(state, id);
    if (!op || deaths.includes(op)) continue; // already died in the fight (bled out after being pushed on for)
    if (nextRng(state)() < survivalChance(state)) {
      pullThrough(state, op);
      am.log.push({ kind: 'good', text: `${op.handle} pulls through. Barely.` });
      record(am, { kind: 'aftermath', text: `${op.handle} pulled through. Barely.` });
    } else {
      deaths.push(op);
      how.set(op.id, 'wayBack');
      am.log.push({ kind: 'death', text: `${op.name} "${op.handle}" dies on the way back.` });
      record(am, { kind: 'aftermath', death: true, text: `${op.name} "${op.handle}" died on the way back.` });
    }
  }

  const basePay = am.pay ?? tpl.pay;
  const threat = am.threat ?? tpl.threat;
  // A client who asked for someone by name pays more if they were on the job (core/jobs.js namedBonus).
  const named = namedBonus(am, onJob(state, am).map((o) => o.id));
  // A Greedy runner who finishes it gets the job to pay more (2026-12-24, core/jobs.js greedyBonus): once, however many are along.
  const greedyOp = am.aborted ? null : greedyBonus(onJob(state, am).filter((o) => !deaths.includes(o)));
  const payAt = (bonus) => Math.round((basePay * (1 + bonus) * Math.max(0, 1 - am.payCut)) / 50) * 50;
  const rainOp = am.aborted ? null : rainBonus(onJob(state, am).filter((o) => !deaths.includes(o)), threat); // The Rainmaker (2026-12-31)
  const pay = payAt(named + (greedyOp?.bonus ?? 0) + (rainOp?.bonus ?? 0));
  const greedy = greedyOp ? { extra: payAt(named + greedyOp.bonus) - payAt(named), handle: greedyOp.op.handle } : null;
  const rain = rainOp ? { extra: pay - payAt(named + (greedyOp?.bonus ?? 0)), handle: rainOp.op.handle } : null;
  // The card's price and the by-name bonus on it, before the job's costs and bonuses, for the report's Paid line (2026-11-26).
  const offered = Math.round(basePay / 50) * 50;
  const namedPay = Math.round((basePay * (1 + named)) / 50) * 50 - offered;
  // Freelancers who make it back take their share of what was actually paid.
  const freelance = crew.filter((o) => isFreelancer(o) && !deaths.includes(o)).map((o) => ({ handle: o.handle, cut: freelanceCut(o, pay) }));
  const cuts = freelance.reduce((n, f) => n + f.cut, 0);
  let heatGain = (am.aborted ? 0 : tpl.heat + (APPROACHES[am.approach]?.heat ?? 0)) + am.extraHeat;
  // The getaway (core/piloting.js): only a job that is leaving heat gets the roll; a quiet one never does.
  // Any heat at all means a getaway roll, a loud job's included; but only heat the crew earned on the job
  // (rolls, costs, shots) can be shed: the Loud approach's own +1 is the price of going loud.
  const pilot = heatGain > 0 ? getawayPilot(onJob(state, am).filter((o) => !deaths.includes(o)), driver(state, am), am.approach) : null;
  const getaway = pilot ? playGetaway({ pilot, heat: heatGain, sheddable: Math.min(heatGain, am.extraHeat), template: tpl, approach: am.approach, alert: am.alert ?? 0, alertMax: ALERT_MAX, rng: hashRng(state.seed, 'getaway', am.jobId, state.day) }) : null;
  if (getaway) {
    heatGain -= getaway.shed;
    if (getaway.tail && state.heatWatched !== true) state.heatWatched = tpl.district; // a tail: the next job there is watched
    const g = getaway;
    // Followed home: the followers are the raid, on the hall most of the crew live in (core/raids.js).
    // Not in the first week (FOLLOW.graceDays): the tail stays, but they lose them before the door.
    g.lost = !!g.followed && state.day <= FOLLOW.graceDays;
    const hall = g.followed && !g.lost ? homeHallOf(state, onJob(state, am).filter((o) => !deaths.includes(o)), HOME_HALL) : null;
    const raid = hall ? followHome(state, hall.district, jobGrudge(tpl, am.threat ?? tpl.threat)?.gang, g.followed) : null;
    g.hall = raid ? hall.district : null;
    const text = g.result === 'clean' ? `${g.pilot.handle} gets them out clean: heat −${g.shed}.`
      : g.result === 'good' ? `${g.pilot.handle} gets them out: heat −${g.shed}.`
      : g.tail ? `${g.pilot.handle} can't shake the tail. The next job here will be watched${g.hall ? ', and someone followed them home: a raid is coming' : g.lost ? '. Whoever was following lost them before they reached our door, this time' : ''}.` : g.hall ? `${g.pilot.handle} gets them out, but someone follows them home: a raid is coming.` : `${g.pilot.handle} gets them out, but the heat stays.`;
    am.getaway = { handle: g.pilot.handle, result: g.result, shed: g.shed, tail: g.tail, followed: g.hall, die: g.die, value: g.value, need: g.need, text };
    am.log.push({ kind: g.tail ? 'bad' : 'good', text });
    record(am, { kind: 'getaway', stat: 'piloting', actor: { id: g.pilot.id, handle: g.pilot.handle }, die: g.die, value: g.value, need: g.need, success: g.margin >= 0, result: g.result, shed: g.shed, tail: g.tail, followed: g.hall, follow: g.followed, text, outcomeCost: {} });
  }
  moveCash(state, pay - cuts, `${tpl.name}: paid${cuts ? ' (after freelancers)' : ''}`);
  addHeat(state, tpl.district, heatGain); // in the job's district (heat per district, save v39)
  // A job that hurt a gang: they remember (core/gangs.js); an aborted one doesn't count.
  const grudge = !am.aborted ? jobGrudge(tpl, threat) : null;
  const grudged = grudge ? addGrudge(state, grudge.gang, grudge.n) : 0;
  // A finished job earns REP_PER_THREAT per threat level (3 until 2026-10-25; x0.4 for
  // the long climb); an abort costs ABORT_REP (unchanged: scaling it too let crews
  // reach work they weren't ready for, measured 2026-10-25).
  const gain = (am.aborted ? -ABORT_REP : threat * REP_PER_THREAT) - (am.repCut ?? 0); // pulling back from a fight costs more (slice 6)
  state.reputation = Math.round(Math.max(0, Math.min(100, state.reputation + gain)) * 10) / 10;

  // Clients remember: a finished job builds trust; costs marked "client unhappy" take it away.
  const base = am.aborted ? (am.abortedOnTwist ? 0 : ABORT_TRUST) : completionTrust(threat);
  // Client's Favourite (earned): a job they worked for that client, done well, counts for a little more.
  const favourite = !am.aborted && am.clientId && crew.some((o) => earnedOf(o, 'client_favourite', { client: am.clientId })) ? 1 : 0;
  const trustChange = adjustTrust(state, am.clientId, base + am.clientTrust + favourite);

  // Everyone's record of the job, the dead included (they go to the memorial with a summary).
  const facts = recordJob(state, am, { threat, outcome: deaths.length ? 'loss' : am.aborted ? 'aborted' : 'completed', heatGain, deaths });
  notePyramidJob(state, threat, deaths.length ? 'loss' : am.aborted ? 'aborted' : 'completed'); // the city pyramid's standing (core/pyramid.js); no-op without it

  const fallen = fallenOf(am, deaths, how); // before they leave the crew: their record has this job in it now
  for (const op of deaths) {
    state.crew = state.crew.filter((o) => o.id !== op.id);
    state.memorial.push({ id: op.id, name: op.name, handle: op.handle, role: op.role, color: op.color, age: op.age, marks: op.marks ?? [], day: state.day, cause: `${how.get(op.id) === 'oldWound' ? 'Died of an old wound' : 'Died of wounds'} after the ${tpl.name}${isFreelancer(op) ? ' (freelancer)' : ''}`, record: recordSummary(op), page: pageCopy(op) });
  }

  // Growth: crisis lessons already landed during the job; finishing it also teaches its key stats.
  const survivors = onJob(state, am).filter((o) => !deaths.includes(o));
  const levelUps = []; // levels (core/runnerLevel.js), read before the job itself is counted
  for (const op of survivors) {
    const up = addWork(op, am.aborted ? WORK_XP.out : WORK_XP.job);
    if (up) levelUps.push({ id: op.id, ...up });
  }
  for (const op of survivors) if (!isFreelancer(op)) op.jobsWithCrew = (op.jobsWithCrew ?? 0) + 1;
  if (am.xp) { // a job saved mid-way before growth went live still has banked points
    const legacy = applyGrowth(survivors, am.xp, state.day);
    am.growth = [...(am.growth ?? []), ...legacy.events];
    am.graduated = [...(am.graduated ?? []), ...legacy.graduated.map((o) => o.id)];
    delete am.xp;
  }
  if (!am.aborted) {
    for (const op of survivors) {
      for (const stat of tpl.keyStats) grow(state, am, op, stat, XP.job);
      grow(state, am, op, primaryStat(op), XP.craft);
    }
  } else {
    // Pulled out: half the craft, once the job had taught them something (nothing for turning round at the door).
    for (const op of survivors) if (Object.keys(am.learned?.[op.id] ?? {}).length) grow(state, am, op, primaryStat(op), XP.craftOut);
  }
  // Leaders grow from the record (slice 3; data/leadership.js LEAD.growth): Leadership for the job led, more if everyone came home and if it
  // went clean; Judgement for each hard call the inside leader took that held (core/autorun.js leadHeld).
  for (const op of survivors) {
    const f = facts[op.id];
    if (!f?.led) continue;
    grow(state, am, op, 'leadership', LEAD.growth.led + (f.home ? LEAD.growth.home : 0) + (f.clean ? LEAD.growth.clean : 0));
    if (op.id === am.leaders?.inside && am.leadHeld) grow(state, am, op, 'judgement', LEAD.growth.call * am.leadHeld);
    // Stepping up (2026-12-02, data/leadership.js LEAD.stepUp): after a job they led with everyone home, a chance of a whole point at once.
    if (op.id === am.leaders?.inside && f.home && !isFreelancer(op)) {
      const hard = (am.threat ?? tpl.threat ?? 0) >= LEAD.stepUp.hardThreat || (am.leadHeld ?? 0) > 0;
      const lv = op.stats.leadership ?? 0;
      const odds = (hard ? LEAD.stepUp.hard : LEAD.stepUp.chance) * Math.min(1.5, (MAX_STAT - lv) / 10); // easier low, rare near the top
      if (lv < MAX_STAT && hashRng(state.seed, 'step-up', am.jobId, op.id)() < odds) {
        op.stats.leadership = lv + 1;
        op.potential = { ...op.potential, leadership: Math.max(op.potential?.leadership ?? 0, lv + 1) };
        am.growth = [...(am.growth ?? []), { opId: op.id, handle: op.handle, stat: 'leadership', from: lv, to: lv + 1, steppedUp: true }];
        am.log.push({ kind: 'growth', text: `${op.handle} stepped up tonight. Leadership ${lv} → ${lv + 1}.` });
        op.history = [...(op.history ?? []), `Day ${state.day}: stepped up as leader on the ${tpl.name}`];
      }
    }
  }
  // A runner who turned up in a fight uncalled (2026-12-25, core/runfight.js turnUp): not on the job (no pay, no days away), but what they learned
  // and the wound they took are theirs, and the report says why they were there.
  const uncalled = (am.uncalled ?? []).map((u) => ({ ...u, op: opById(state, u.id) })).filter((u) => u.op && !survivors.includes(u.op) && !deaths.includes(u.op));
  for (const { op } of uncalled) {
    const up = addWork(op, WORK_XP.fight);
    if (up) levelUps.push({ id: op.id, ...up });
    op.condition.fatigue = Math.min(100, op.condition.fatigue + UNCALLED.fatigue);
    op.history.push(`Day ${state.day}: turned up to help at the ${tpl.name}`);
  }
  const growthEvents = (am.growth ?? []).filter((e) => survivors.some((o) => o.id === e.opId) || uncalled.some((u) => u.id === e.opId));
  const graduatedOps = survivors.filter((o) => (am.graduated ?? []).includes(o.id));
  const growthLines = growthEvents.map((e) => `${e.handle} ${statLabel(e.stat).toLowerCase()} ${e.from}→${e.to}`);
  for (const op of graduatedOps) {
    op.history.push(`Day ${state.day}: graduated from rookie`);
    state.inbox.unshift({ id: `graduate-${op.id}-${state.day}`, type: 'crew', day: state.day,
      subject: `${op.handle} isn't a rookie any more`,
      body: `After the ${tpl.name}, nobody on the crew calls ${op.name} the new kid. A pro now, on a rookie's wage.`, blocking: false, read: false });
  }

  // A pro with the stat and fifty jobs behind them is a veteran now (core/development.js VETERAN_AT).
  const promotedOps = survivors.filter((o) => !isFreelancer(o) && !graduatedOps.includes(o) && promoteVeteran(o));
  for (const op of promotedOps) {
    op.history.push(`Day ${state.day}: became a veteran`);
    state.inbox.unshift({ id: `veteran-${op.id}-${state.day}`, type: 'crew', day: state.day,
      subject: `${op.handle} is a veteran now`,
      body: `After the ${tpl.name}, ${op.name} has nothing left to prove on the small jobs. From now on, work at their level means threat 3 and up, and rookies in their role learn faster beside them. Their wage stays the same.`, blocking: false, read: false });
  }

  // Ranks (core/rank.js): anyone whose stats now earn a higher letter than they have had before. An S also waits for its full-screen moment.
  const rankUps = noteRanks(state, [...survivors, ...uncalled.map((u) => u.op)]).map(({ op, from, to }) => ({ id: op.id, handle: op.handle, from, to }));

  // Growth can mean a pay rise: graduation or main stat +2 since the last deal (core/renewals.js).
  for (const op of survivors) if (!isFreelancer(op)) checkRenewal(state, op, graduatedOps.includes(op));

  // A job on overwatch counts towards a specialisation (a gate of its own). Then a level-up for anyone with the jobs behind them and
  // a skill ready (core/levelup.js; replaced Joss's offers, 2026-11-20).
  const sniper = am.overwatch && survivors.find((o) => o.id === am.overwatch.id);
  if (sniper) noteOverwatchJob(sniper, am.overwatch.kit);
  // A job on the inside team carrying a folding bow counts towards the Stringer and the bow's own pieces (2026-12-07).
  for (const op of crewOf(state, am).filter((o) => survivors.includes(o) && carried(o).some((i) => i.type === 'bow'))) noteBowJob(op);
  for (const op of crewOf(state, am).filter((o) => survivors.includes(o) && carried(o).some((i) => i.type === 'liner'))) noteBowJob(op, 'liner'); // the Liner pieces' gate (2026-12-10)
  for (const op of crewOf(state, am).filter((o) => survivors.includes(o) && carried(o).some((i) => i.type === 'shotgun'))) noteBowJob(op, 'shotgun'); // the shotgun pieces' gate (2026-12-17)
  for (const op of crewOf(state, am).filter((o) => survivors.includes(o) && fightsClose(o))) noteBowJob(op, 'close'); // the Duelist's gate (2026-12-10): fighting close inside
  // The Sapper's gate (2026-12-11): a loud job (a loud approach, or gone loud) on the inside team carrying breaching charges.
  if (am.approach === 'loud' || am.wentLoud) for (const op of crewOf(state, am).filter((o) => survivors.includes(o) && carried(o).some((i) => i.type === 'charges'))) noteBowJob(op, 'charges');
  const levelled = checkLevelUps(state) ?? [];

  // Clinic Hands (earned): once a job, gets a lightly hurt crewmate back a day sooner.
  const patched = [];
  for (const op of survivors.filter((o) => earnedOf(o, 'clinic_hands'))) {
    const patient = survivors.find((o) => o !== op && o.condition.injury === 'light' && o.condition.injuryDays > 1 && !patched.some((p) => p.patient === o));
    if (!patient) continue;
    patient.condition.injuryDays -= 1;
    patched.push({ medic: op, patient });
  }

  const injuries = [];
  const mainstay = titleOn(survivors, 'mainstay'); // The Mainstay (2026-12-31): the others come back less tired
  for (const op of survivors) {
    const c = op.condition;
    c.fatigue = Math.min(100, c.fatigue + 10 + threat * 6 - (mainstay && mainstay.op !== op ? mainstay.fatigue : 0));
    c.awayUntil = (am.startedDay ?? state.day) + (am.days ?? tpl.days); // a hands-off job finishes on the day they're back
    // Morale holds under a leader who came home (slice 3; LEAD.moraleLoss, LEAD.moraleGain): half the loss of a bad job, more after a good one.
    const base = deaths.length ? -20 : am.aborted ? -3 : 5;
    const ledBy = [am.leaders?.inside, am.leaders?.chair].some((id) => id && id !== op.id && survivors.some((o) => o.id === id));
    c.morale = Math.max(0, Math.min(100, c.morale + (ledBy ? Math.round(base * (base < 0 ? LEAD.moraleLoss : LEAD.moraleGain)) : base)));
    if (c.injury !== 'healthy') injuries.push(`${op.handle} (${c.injury}, ${c.injuryDays}d)`);
    op.history.push(`Day ${state.day}: ${tpl.name}, ${am.aborted ? 'aborted' : 'completed'}`);
    noteJobMarks(state, op); // chrome for a danger-zone load, the crew's mark at ten jobs
    if (c.neuralLoad > 70) {
      state.inbox.unshift({ id: `neural-${op.id}-${state.day}`, type: 'warning', day: state.day,
        subject: `${op.handle}'s neural load is in the danger zone`,
        body: `${op.name} is at ${c.neuralLoad}/100. It doesn't slow them down, but a job that ends this high leaves more chrome showing. Rest brings it down.`, blocking: false, read: false });
    }
  }
  for (const { op } of uncalled) if (op.condition.injury !== 'healthy') injuries.push(`${op.handle} (${op.condition.injury}, ${op.condition.injuryDays}d)`);
  // Left behind in a fight (slice 1 of the battle rework): missing for a week, then back badly hurt. Slice 4 builds the rescue, the ransom and the waiting.
  for (const m of am.missing ?? []) {
    const op = opById(state, m.id);
    if (!op || deaths.includes(op)) continue;
    const until = state.day + FIGHT.missingDays; // a week from the day the job ends, however many days it ran
    op.condition.awayUntil = until;
    op.condition.missing = { since: state.day, until };
    setInjury(op, 'serious');
    op.condition.injuryDays = FIGHT.missingDays + INJURY_DAYS.serious;
    op.history.push(`Day ${state.day}: left behind at the ${tpl.name}`);
  }
  // The record may have crossed a line: milestones for those who came home (core/milestones.js).
  const milestoneLines = checkMilestones(state, survivors);
  // Standing for everyone who came home, then fame (one tier at most; core/fame.js). Never a roll, pay or heat.
  const fameLines = afterJobFame(state, survivors, { outcome: deaths.length ? 'loss' : am.aborted ? 'aborted' : 'completed', facts, milestones: milestoneLines, retreat: (am.repCut ?? 0) > 0 });
  noteRivalEncounter(state, am); // another tong's people at the same door: talk for The Word (core/rivals.js)
  // A defining job done with its runner on the crew makes them a Legend (core/legend.js).
  const legendLines = legendResult(state, am, { outcome: deaths.length ? 'loss' : am.aborted ? 'aborted' : 'completed', deaths, onJobIds: onJob(state, am).map((o) => o.id), jobName: tpl.name });
  for (const op of state.crew) {
    if (deaths.length && !am.crewIds.includes(op.id)) op.condition.morale = Math.max(0, op.condition.morale - 15);
  }

  const outcome = deaths.length ? 'loss' : am.aborted ? 'aborted' : 'completed';
  const opened = openingResult(state, am.jobId, outcome); // a district's opening favour (core/halls.js)
  const heistNow = heistFor(state, am.jobId); // read before heistResult closes it: a finale always drops (core/loot.js)
  const heistLines = heistResult(state, am.jobId, outcome); // a heist's prep or finale (core/heists.js)
  // A clean main job may leave gear in the stash, or scrap to fence (core/loot.js), better on harder work. Side tasks never reach finish().
  const loot = outcome === 'completed' ? lootFor(state, am.jobId, { threat: am.threat, heist: !!heistNow && !heistNow.step }) : null;
  const loot2 = loot ? secondLootFor(state, am.jobId, loot, { threat: am.threat }) : null; // a lucky haul (2026-12-10)
  const found = outcome === 'completed' ? curiousFindFor(state, am.jobId, survivors.filter((o) => !isFreelancer(o)), { threat: am.threat }) : null; // Curious (2026-12-11)
  const client = clientById(am.clientId);
  am.result = { report: am.report ?? [], outcome, pay, heatGain, injuries, deaths: deaths.map((d) => d.handle), freelance, growth: growthEvents, graduated: graduatedOps.map((o) => ({ id: o.id, handle: o.handle, name: o.name, role: o.role, color: o.color })), ...(rankUps.length ? { levels: levelUps, ranks: rankUps } : {}), client: client?.name ?? null, trustChange };
  am.done = true;
  finishSiltLead(state, tpl.id, outcome);

  const subject = deaths.length ? `${deaths.map((d) => d.handle).join(', ')} died on the ${tpl.name}`
    : am.aborted ? `${am.variant?.title ?? tpl.name} aborted` : `${am.variant?.title ?? tpl.name} completed`;
  // The report reads as a timeline: what happened, in order, then what it came to.
  // Each outcome line has a tone so the screen can colour it (good, bad, warn, plain).
  const steps = [...(am.report ?? [])];
  const results = [
    { tone: pay > 0 ? 'good' : 'plain', text: paidLine(pay, offered, namedPay, greedy, rain) },
    ...(named ? [{ tone: 'good', text: NAMED_TEXT.report.replace('{client}', clientById(am.clientId)?.name ?? 'The client').replace('{op}', opById(state, am.askedFor)?.handle ?? state.memorial.find((m) => m.id === am.askedFor)?.handle ?? 'them').replace('{pct}', Math.round(NAMED_OFFER.payBonus * 100)) }] : []),
    ...(cuts ? [{ tone: 'plain', text: `Freelancers took ${money(cuts)}.` }] : []),
    ...(am.bribe ? [{ tone: 'plain', text: `Props and bribes cost ${money(am.bribe)} up front.` }] : []),
    ...(am.getaway ? [{ tone: am.getaway.tail ? 'bad' : am.getaway.shed ? 'good' : 'plain', text: am.getaway.text }] : []),
    { tone: heatGain > 0 ? 'warn' : 'plain', text: heatGain > 0 ? `Heat went up by ${heatGain}.` : 'No heat from this job.' },
    ...(grudged ? [{ tone: 'warn', text: `${GANGS[grudge.gang].name[0].toUpperCase()}${GANGS[grudge.gang].name.slice(1)} won't forget this (grudge +${grudged}, now ${grudgeOf(state, grudge.gang)}/10).` }] : []),
    injuries.length ? { tone: 'bad', text: `Injured: ${injuries.join(', ')}.` } : { tone: 'good', text: 'Nobody hurt.' },
    ...(deaths.length ? [{ tone: 'bad', text: 'Their names go on the wall.' }] : []),
    ...(growthLines.length ? [{ tone: 'good', text: `Improved: ${growthLines.join(', ')}.` }] : []),
    ...rankUps.map((u) => ({ tone: 'milestone', text: RANK_TEXT.report.replace('{name}', u.handle).replace('{rank}', u.to) })),
    ...milestoneLines.map((m) => ({ tone: 'milestone', text: `Milestone: ${m.text}` })),
    ...fameLines.map((f) => ({ tone: 'milestone', text: `Fame: ${f.text}` })),
    ...legendLines,
    ...promotedOps.map((o) => ({ tone: 'good', text: `${o.handle} is a veteran now.` })),
    ...patched.map((p) => ({ tone: 'good', text: `${p.medic.handle} patched up ${p.patient.handle} (Clinic Hands): back a day sooner.` })),
    ...(client && am.abortedOnTwist && twistById(am.twist)?.abortWord ? [{ tone: 'plain', text: fill(twistById(am.twist).abortWord.replace('{client}', client.name), state, am) }] : []),
    ...(client && trustChange ? [{ tone: trustChange > 0 ? 'good' : 'bad', text: `${client.name} ${trustChange > 0 ? 'thinks more of you' : 'is unhappy with you'} (trust ${trustChange > 0 ? '+' : ''}${trustChange}).` }] : []),
    ...(opened ? [opened] : []),
    ...heistLines,
    ...(loot ? [loot] : []),
    ...(loot2 ? [loot2] : []),
    ...(found ? [found] : []),
  ];
  const id = `report-${state.day}-${state.rngCounter}-${am.jobId}`; // the job too: two crews home on one day may share a counter (2026-12-25)
  const events = am.events ?? [];
  // The people block (owner's pick B, 2026-11-28; core/report.js peopleOf): a line and a word for everyone who came home.
  const placeOf = (op) => (op.id === am.overwatch?.id ? 'overwatch' : op.id === am.wheels ? 'wheels' : op.id === am.standby?.id ? 'standby' : 'inside');
  const acted = (op) => events.some((e) => e.actor?.id === op.id || e.actor === op.id || (e.lines ?? []).some((l) => l.actor === op.id || l.actor?.id === op.id));
  const waited = survivors.find((op) => placeOf(op) === 'standby' && !am.standby?.joined && !acted(op)) ?? null;
  const hurtHere = {};
  for (const op of [...survivors, ...uncalled.map((u) => u.op)]) {
    const missing = (am.missing ?? []).some((m) => m.id === op.id);
    const hit = missing || events.some((e) => e.injury?.id === op.id || (e.hurt ?? []).some((h) => h.id === op.id));
    if (hit && (missing || op.condition.injury !== 'healthy')) hurtHere[op.id] = { severity: op.condition.injury, days: op.condition.injuryDays, missing };
  }
  const grew = {};
  for (const u of levelUps) (grew[u.id] ??= []).push({ text: LEVEL_TEXT.is.replace('{n}', u.to) });
  const statWord = (st) => statLabel(st);
  for (const g of growthEvents) (grew[g.opId] ??= []).push({ text: `${statWord(g.stat)} ${g.from}→${g.to}` });
  for (const op of graduatedOps) (grew[op.id] ??= []).push({ text: 'Not a rookie any more' });
  for (const u of rankUps) (grew[u.id] ??= []).push({ text: RANK_TEXT.tag.replace('{rank}', u.to) });
  for (const op of promotedOps) (grew[op.id] ??= []).push({ text: 'A veteran now' });
  for (const op of levelled) if (survivors.some((o) => o.id === op.id)) (grew[op.id] ??= []).push({ text: 'Ready to learn something new' });
  const earnedBefore = new Map(survivors.map((op) => [op.id, new Set(op.earned ?? [])]));
  const people = survivors.length ? peopleOf(events, { hurt: hurtHere, grew, standby: waited ? { id: waited.id, handle: waited.handle } : null,
    crew: [...survivors.filter((op) => op !== waited).map((op) => ({ id: op.id, handle: op.handle, role: op.role, place: placeOf(op) })),
      ...uncalled.map(({ op }) => ({ id: op.id, handle: op.handle, role: op.role, place: 'uncalled' }))] }) : null;
  state.inbox.unshift({
    id, type: 'report', day: state.day, subject,
    body: [...steps, ...results.map((o) => o.text)].join(' '),
    // Who went and what it came to, for Today's "back" card (2026-11-04, crews out made visible).
    back: { crewIds: [...new Set([...am.crewIds, am.overwatch?.id, am.wheels, am.standby?.joined ? null : am.standby?.id])].filter(Boolean), pay, away: !!am.away, templateId: am.templateId },
    timeline: {
      result: outcome, steps, outcome: results,
      // A hands-off job's days out, a line a day (the adventure log, core/advlog.js); none on a job played live.
      ...(am.advlog?.log?.length ? { days: markDays(am.advlog.log, 'job') } : {}),
      // The full log and its summary (save v16). Hands-off runs also name their orders.
      // A fight's staging (the map, the director's beats, both sides' pips) is for the live view only: the report keeps
      // lean lines (core/report.js reportEvent), so a fight job's report weighs about what any other job's does.
      events: events.map(reportEvent), summary: summariseRun(events, { id, outcome, deaths: deaths.length }),
      // The dead, for the wall panel that opens the report (owner's pick A, 2026-11-28, docs/mockups/2026-11-28-death-report.html).
      ...(fallen.length ? { fallen } : {}),
      ...(people ? { people } : {}),
      // Hands-off runs name their orders (the report plays out on first open); a live run says how it was called.
      orders: am.callIn === 'never' || !am.callIn ? am.orders ?? null : null, callIn: am.callIn ?? null, liveOrders: am.callIn && am.callIn !== 'never' ? am.orders ?? null : null,
    },
    blocking: false, read: false,
  });
  // Full logs are kept for the most recent jobs; older reports keep their timeline and summary.
  state.inbox.filter((m) => m.type === 'report' && m.timeline?.events).slice(REPORT_LOGS_KEPT).forEach((m) => { delete m.timeline.events; });
  reactToJob(state, am, tpl, { heatGain, injuries, deaths });
  // Everyone on the job counts towards traits, outside too; incidents and saves count for less
  // than a crisis roll (core/earned.js weightOf, retuned 2026-10-27).
  afterJob(state, { events, district: tpl.district, clientId: am.clientId, outcome, crewIds: onJob(state, am).map((o) => o.id), jobId: tpl.id });
  // Traits and partners come out of afterJob: they go on the people block's cards too.
  for (const row of people?.people ?? []) {
    const op = state.crew.find((o) => o.id === row.id);
    const before = earnedBefore.get(row.id) ?? new Set();
    for (const e of (op?.earned ?? []).filter((x) => !before.has(x))) {
      const def = EARNED_TRAITS[e.id];
      if (!def) continue;
      const partner = e.partner ? state.crew.find((o) => o.id === e.partner)?.handle : null;
      row.grew.push(e.id === 'crew_anchor' && partner ? { text: `Partners with ${partner}` } : { text: def.name, ...(def.setback ? { bad: true } : {}) });
    }
  }
}

export function closeMission(prev) {
  if (!prev.activeMission?.done) return prev;
  const state = copyState(prev);
  const am = state.activeMission;
  state.activeMission = null;
  // Freelancers go home after the job; one hired for a hands-off job still out stays with it.
  state.crew = state.crew.filter((o) => !isFreelancer(o) || !am.crewIds.includes(o.id));
  return state;
}
