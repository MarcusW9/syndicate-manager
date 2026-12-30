// Crew helpers: availability, effective stats, role lookup. Pure logic.

import { HOME_HALL } from '../data/halls.js';
import { TRAITS } from '../data/traits.js';
import { statusRollMods } from './statuses.js';
import { ownMods, jobMods, titleOn, HURT_NOTE } from './earned.js';
export { HURT_NOTE };
import { APPROACHES } from '../data/approaches.js';
import { ALERT_MAX } from '../data/incidents.js';
import { gearMods } from './gear.js';
import { TEAMWORK, byTable } from '../data/jobStats.js';

export { APPROACHES };

export const INJURY_DAYS = { light: 3, serious: 28, critical: 28 };
/**
 * Playing hurt (2026-12-25, DESIGN.md): the last `window` days of a serious wound a runner is patched up (condition.patched): they carry a light
 * wound's penalties and may be sent on a job, by the player only. Going down in a fight like that kills them `die` of the time, times `medic`
 * with someone still standing who can keep them alive. Of the other knockdowns, `bad` are a serious wound and the rest heal in `knockDays`.
 */
export const HURT = { window: 10, die: 0.5, medic: 0.5, bad: 0.5, knockDays: 7 };
export const isPatched = (op) => !!op?.condition?.patched;
/** The chance a patched-up runner who went down dies of it, with or without someone standing who can keep them alive. */
export const patchedRisk = (helped) => HURT.die * (helped ? HURT.medic : 1);
const INJURY_ORDER = ['healthy', 'light', 'serious', 'critical', 'dead'];

export const isAway = (state, op) => (op.condition.awayUntil ?? 0) > state.day;

/** Who is in a job's fight without having been sent (core/runfight.js turnUp), while it lasts: a crew holding on a call can leave it open for days. */
const guestsOf = (am) => (am.battle && !am.battle.end ? (am.battle.runners ?? []).filter((r) => r.guest && !r.withdrawn).map((r) => r.id) : []);

/**
 * Everyone out on work: a job (here or away, every seat), side work or scouting, a security post, a journey. Whoever is in here can't leave
 * the crew: a job whose only runner had gone could not be played on, and threw on every Continue (2026-12-25).
 */
export const busyIds = (state) => new Set([
  ...[state.activeMission, ...(state.awayJobs ?? []).map((j) => j.mission)].filter(Boolean).flatMap((am) => [...am.crewIds, am.overwatch?.id, am.wheels, am.standby?.id, ...guestsOf(am)]),
  ...(state.sideOut ?? []).flatMap((s) => s.crewIds ?? []),
  ...(state.contracts?.active ?? []).filter((c) => !c.ended).flatMap((c) => c.crewIds ?? []),
  ...(state.expeditions?.active ?? []).flatMap((e) => e.crewIds ?? []),
  ...(state.nines?.crewIds ?? []), // exploring the Nines (core/nines.js)
].filter(Boolean));

/**
 * Can this operative take a job today? Returns { ok, reason }. A patched-up runner is not ok, so nothing picks one by itself, but the
 * answer carries `patched: true`: only the plan of a main job offers them, with the warning (ui/hurt.js).
 */
export function availability(state, op) {
  const c = op.condition;
  if (c.injury === 'serious' || c.injury === 'critical') return { ok: false, reason: `${c.injury} injury, ${c.injuryDays}d` };
  if ([state.activeMission, ...(state.awayJobs ?? []).map((j) => j.mission)].some((am) => am && guestsOf(am).includes(op.id))) return { ok: false, reason: 'helping in a fight' };
  if (state.nines?.crewIds?.includes(op.id)) return { ok: false, reason: 'away in the Nines' }; // no day back: they stay until called or their orders turn them back (core/nines.js)
  if (isAway(state, op)) return { ok: false, reason: `away until day ${c.awayUntil}` };
  if (op.settlingDay === state.day) return { ok: false, reason: 'settling in' }; // moved halls today (core/halls.js)
  if (!op.freelance && ((state.halls ?? []).find((h) => h.district === (op.hall ?? HOME_HALL))?.shutUntil ?? 0) > state.day) return { ok: false, reason: 'lying low (hall shut)' }; // after a raid (core/raids.js)
  if (c.fatigue > 85) return { ok: false, reason: 'exhausted' };
  if (state.day % 10 === bornFx(op, 'superstitious')?.unluckyDigit) return { ok: false, reason: 'unlucky day (ends in 4)' };
  if (c.patched) return { ok: false, patched: true, reason: `patched up, ${c.injuryDays}d` }; // last: anything above keeps them home too
  return { ok: true, reason: c.fatigue > 60 ? 'fatigued' : c.injury === 'light' ? 'light injury' : 'ready' };
}

/** Flat stat bonuses from traits, e.g. Chromed { tech: 2 }, Hothead { combat: 2, cool: -2 }. */
export function traitMods(op) {
  const mods = {};
  for (const t of op.traits ?? []) {
    for (const [stat, v] of Object.entries(TRAITS[t]?.effects ?? {})) {
      if (typeof v === 'number' && v !== 0 && stat in (op.stats ?? {})) mods[stat] = (mods[stat] ?? 0) + v;
    }
  }
  return mods;
}

/** Lone Wolf's numbers (data/traits.js) when this runner has it, else null: loneRoll on a roll alone, loneHit and loneNerve in a fight alone. */
export const loneWolf = (op) => ((op?.traits ?? []).includes('lone_wolf') ? TRAITS.lone_wolf.effects : null);

/** Cautious's step on this roll: +1 on the safest option, −1 on a very hard roll, else 0 (2026-12-11). */
export function cautiousRoll(op, job) {
  const fx = bornFx(op, 'cautious');
  if (!fx || !job) return 0;
  if (job.safest) return fx.safeRoll;
  return (job.difficulty ?? 0) >= fx.hardFrom ? fx.hardRoll : 0;
}

/** A born trait's numbers (data/traits.js `effects`) when this runner was born with it, else null (2026-12-10: the batch after Lone Wolf). */
export const bornFx = (op, id) => ((op?.traits ?? []).includes(id) ? TRAITS[id]?.effects ?? null : null);

/**
 * The bodies that count for the stealth and con penalty for too many inside (CREW_RULES `spotted`, core/squad.js coverage): everyone but
 * Quiet Company (a born trait, 2026-12-10), who is never one too many.
 */
export const spottedBodies = (crew) => crew.filter((o) => !bornFx(o, 'quiet_company')?.quiet).length;

/**
 * Pack Animal (a born trait, 2026-12-10) on a roll: by the bodies on the work still able, the roller included. Alone, packAlone (−2);
 * with two others along, packEach (+1) for each one past the first, at most packMax (+2). A pair gets nothing either way.
 */
export function packRoll(op, able) {
  const fx = bornFx(op, 'pack_animal');
  if (!fx) return 0;
  return able.length <= 1 ? fx.packAlone : Math.min(fx.packMax, fx.packEach * (able.length - 2));
}

/**
 * Redliner and Perfectionist (born traits, 2026-12-10): what the job's alert does to their roll. Main jobs only (side work has no alert).
 * A loud job (2026-12-23; loudJob) counts as one step of alert from the start: its alert mostly stays at 0, so by the alert alone a loud job read
 * as a quiet one, the wrong way round for both.
 */
export function alertRoll(op, alert = 0, loud = false) {
  const red = bornFx(op, 'redliner'), neat = bornFx(op, 'perfectionist');
  const steps = Math.max(alert, loud ? 1 : 0);
  return (red ? (steps > 0 ? red.redPerAlert * steps : red.redQuiet) : 0) + (neat ? (steps > 0 ? neat.perAlert * steps : neat.cleanRoll) : 0);
}

/** The Wingman backing this roller up or lending them Teamwork (a born trait, 2026-12-10), or null. */
const wingmanFor = (op, { backup, helper }) => [backup?.op, helper?.lend > 0 ? helper.op : null].find((o) => o && o.id !== op.id && bornFx(o, 'wingman')) ?? null;

/**
 * First Through the Door and Slow Starter (born traits, 2026-12-11; `id` the one to read): by how many rolls the roller has made on this job (`job.rolled`,
 * the actors of the job's rolls so far, crises and incidents both). Main jobs only, as Riding High: side work is one roll. The plan's read
 * (`opening`, no `job`) is the job's opening, each runner's first roll: the roll the first incident makes (tests/squad.test.js, shown risk
 * equals used risk). A roll of the run outside the crises and incidents (spotting a twist, stabilising) passes neither, and reads neither.
 */
export function pacedRoll(op, job, id, opening = false) {
  const fx = bornFx(op, id);
  if (!fx || job?.side || (!job && !opening)) return 0;
  const n = (job?.rolled ?? []).filter((x) => x === op.id).length + 1; // this is their nth roll of the job
  if (n === 1) return fx.firstRoll;
  return id === 'first_through' ? (n >= fx.lateFrom ? fx.lateRoll : 0) : n >= fx.warmFrom ? fx.warmRoll : 0;
}

/** Never backs anyone up and never lends Teamwork: a Prima Donna (a born trait, 2026-12-11). findBackup and findHelper pass over them. */
const aloof = (o) => !!bornFx(o, 'prima_donna')?.aloof;

/**
 * Prima Donna on a roll (2026-12-11): +topRoll when nobody else on the work still able is as good at the stat (a tie is not the best). Not
 * alone: with nobody to outshine there is no stage (Lone Wolf is the trait for that).
 */
export function primaRoll(op, { stat, approach, crew, able, top }) {
  const fx = bornFx(op, 'prima_donna');
  const others = fx ? able.filter((o) => o.id !== op.id) : [];
  if (!others.length) return 0;
  return others.every((o) => effectiveStat(o, stat, { approach, crew }).value < top.value) ? fx.topRoll : 0;
}

/**
 * Superstitious on a roll (2026-12-24): +luckyRoll on every roll of a job that started on a day ending in luckyDigit. `day` is the day the job
 * started (core/mission.js startDay), or today on the plan (`startDay` on the template, core/squad.js readContext). Side work passes none.
 */
export function luckyRoll(op, day) {
  const fx = bornFx(op, 'superstitious');
  return fx && day != null && day % 10 === fx.luckyDigit ? fx.luckyRoll : 0;
}

/** A loud job, for Clean Record (2026-12-11): a loud approach, or a quiet one the crew has gone loud on (`job.loud`, the run's am.wentLoud). */
const loudJob = ({ approach, job }) => !job?.side && (approach === 'loud' || !!job?.loud);

/** Grenadier (a born trait, 2026-12-11): their grenades go off twice: a Frag blasts again, a Frost Grenade's second burst freezes (core/fight.js 'throw'). */
export const grenadier = (op) => (op?.traits ?? []).includes('grenadier');

/** Stat with trait bonuses, as shown on the stats panel (1-20). */
export const ratedStat = (op, stat) => Math.max(1, Math.min(20, (op.stats[stat] ?? 0) + (traitMods(op)[stat] ?? 0)));

/**
 * Roll modifier rules: { id, applies(op, ctx), value(op, ctx), note }.
 * effectiveStat and crewRoll sum these, so the risk read and real rolls share
 * one source for both numbers and notes. `note` is a string or (op, ctx, v) => string.
 */
// Per-operative rules, applied in order to one person's stat. ctx: { stat, approach, crew, base }.
export const OPERATIVE_RULES = [
  // Traits can't push a stat past the 1-20 scale; situational effects below can.
  // Every bonus says where it came from, so the risk read (and job reports) can show why a number is what it is.
  { id: 'traits', applies: (op, { stat }) => !!traitMods(op)[stat], value: (op, { stat, base }) => Math.max(1, Math.min(20, base + traitMods(op)[stat])) - base,
    note: (op, { stat, base }, v) => traitNotes(op, stat) + (v !== traitMods(op)[stat] ? ` (capped at ${v > 0 ? 20 : 1})` : '') },
  { id: 'veteran-cool', applies: (op, { stat, crew }) => stat === 'cool' && crew.some((o) => o.id !== op.id && o.traits.includes('veteran')), value: () => 1,
    note: (op, { crew }) => `${crew.find((o) => o.id !== op.id && o.traits.includes('veteran')).handle} steadies them +1` },
  { id: 'approach', applies: (op, { stat, approach }) => !!APPROACHES[approach]?.mods?.[stat], value: (op, { stat, approach }) => APPROACHES[approach].mods[stat],
    note: (op, { approach }, v) => `${APPROACHES[approach].name.toLowerCase()} approach ${v > 0 ? '+' : '−'}${Math.abs(v)}` },
  // Gear they carry (core/gear.js, slice 5): a sidearm, a deck, an implant.
  { id: 'gear', applies: (op, { stat }) => gearMods(op, stat).length > 0, value: (op, { stat }) => gearMods(op, stat).reduce((n, m) => n + m.value, 0), note: (op, { stat }) => gearMods(op, stat).map((m) => m.note).join(', ') },
  { id: 'fatigue', applies: (op) => op.condition.fatigue > 60, value: () => -2, note: 'fatigued −2' },
  { id: 'injury', applies: (op) => op.condition.injury === 'light', value: () => -2, note: HURT_NOTE },
  // Earned traits that are about the person alone (core/earned.js): Ghost Driver, Shaky, Scarred, Synergy.
  { id: 'earned', applies: (op, ctx) => ownMods(op, ctx).length > 0, value: (op, ctx) => ownMods(op, ctx).reduce((n, m) => n + m.value, 0), note: (op, ctx) => ownMods(op, ctx).map((m) => m.note).join(', ') },
  { id: 'status', applies: (op) => statusRollMods(op).length > 0, value: (op) => statusRollMods(op).reduce((n, d) => n + d.rollMod, 0), note: (op) => statusRollMods(op).map((d) => d.note).join(', ') },
];

/** "Chromed +2" for each trait that changes this stat. */
function traitNotes(op, stat) {
  return (op.traits ?? []).map((t) => [TRAITS[t], TRAITS[t]?.effects?.[stat]])
    .filter(([tr, v]) => tr && typeof v === 'number' && v !== 0)
    .map(([tr, v]) => `${tr.name} ${v > 0 ? '+' : '−'}${Math.abs(v)}`).join(', ');
}

const noteFor = (rule, op, ctx, v) => (typeof rule.note === 'function' ? rule.note(op, ctx, v) : rule.note);

function applyRules(rules, op, ctx, value, notes) {
  for (const rule of rules) {
    if (!rule.applies(op, ctx)) continue;
    const v = rule.value(op, ctx);
    value += v;
    const note = noteFor(rule, op, ctx, v);
    if (note) notes.push(note);
  }
  return value;
}

/** Stat after traits, approach, fatigue and injury. Returns { value, notes }. */
export function effectiveStat(op, stat, { approach, crew = [] } = {}) {
  const base = op.stats[stat] ?? 0;
  const notes = [];
  const value = applyRules(OPERATIVE_RULES, op, { stat, approach, crew, base }, base, notes);
  return { value, notes };
}

// Crew size (see DESIGN.md): a job has a recommended size and room for a few extras.
export const MAX_EXTRA_CREW = 2;
export const SHORT_HANDED_PENALTY = 1; // per missing person, on every roll
export const BACKUP_RANGE = 3; // a second person this close to the best backs them up
export const BACKUP_BONUS = 1;
export const maxCrew = (recommended) => recommended + MAX_EXTRA_CREW;

/**
 * Crew size against a job's recommendation, for the planning badge.
 * Returns { level: 'none'|'full'|'short'|'extra', penalty, text } using the same numbers as crewRoll.
 */
export function crewSizeRead(picked, recommended) {
  const missing = recommended - picked;
  if (!picked) return { level: 'none', penalty: 0, text: `Pick a crew · ${recommended} recommended` };
  if (missing > 0) return { level: 'short', penalty: missing * SHORT_HANDED_PENALTY, text: `${picked}/${recommended} · short-handed: −${missing * SHORT_HANDED_PENALTY} on every roll` };
  if (missing < 0) return { level: 'extra', penalty: 0, text: `${picked}/${recommended} · ${-missing} extra: more backup, more people at risk` };
  return { level: 'full', penalty: 0, text: `${picked}/${recommended} · full crew, no penalty` };
}

/**
 * The roll a crew makes on a stat. The best person rolls (or `lead`, e.g. the
 * medic stabilising); +1 if someone else is within 3 of them; -1 per person
 * short of the recommended size; -watched on a job started under heat (core/heat.js).
 * Real rolls and the risk read both use this.
 * Returns { op, value, notes, backup, missing } or null if nobody can roll.
 */
export function crewRoll(crew, stat, { approach, recommended = 0, lead, watched = 0, intel = null, job = null, alert = 0, incident = false, wheel = false, opening = false, day = null } = {}) {
  const able = crew.filter((o) => o.condition.injury !== 'critical');
  const top = lead ?? bestFor(able, stat, { approach });
  if (!top) return null;
  const noHelp = job?.side || (incident && !TEAMWORK.incidents);
  const ctx = { stat, approach, crew, able, top, recommended, watched, intel, job, alert, wheel, opening, day, backup: findBackup(able, top, stat, { approach, crew }), helper: noHelp ? null : findHelper(able, top, { approach, crew, stat }), missing: Math.max(0, recommended - able.length) };
  // A Prima Donna who would have backed the roller up or lent the most Teamwork, and won't (2026-12-11): said in the notes (`snub`).
  if (able.some((o) => o.id !== top.op.id && aloof(o))) ctx.snub = snubOf(able, top, stat, { approach, crew }, ctx, noHelp);
  const notes = [...top.notes];
  const value = applyRules(CREW_RULES, top.op, ctx, top.value, notes);
  return { op: top.op, value, notes, backup: ctx.backup?.op ?? null, helper: ctx.helper?.lend ? ctx.helper.op : null, lend: ctx.helper?.lend ?? 0, mate: ctx.helper?.op ?? null, missing: ctx.missing };
}

/**
 * Teamwork (the stat line's slice 4, reworked 2026-12-02; data/jobStats.js TEAMWORK): the roller works with the crewmate with the best
 * Teamwork beside them, and the pair's Teamwork together (the roller's own plus that crewmate's) gives the roller a boost. A team player in a
 * good team works better; two poor ones get nothing. Returns { op, value, own, pair, lend } (op: the crewmate) or null. Not on side work (the
 * caller passes no helper there). crewRoll returns the crewmate as `mate` even when the pair lends nothing yet (both practise: core/mission.js
 * grows their Teamwork), and as `helper` when it does.
 */
function findHelper(able, top, ctx, divas = false) {
  let best = null;
  for (const o of able) {
    if (o.id === top.op.id || (!divas && aloof(o))) continue; // a Prima Donna never lends (2026-12-11); `divas`: as if they would
    const v = effectiveStat(o, 'teamwork', ctx).value;
    if (!best || v > best.value) best = { op: o, value: v };
  }
  if (!best) return null;
  const own = effectiveStat(top.op, 'teamwork', ctx).value;
  return { ...best, own, pair: own + best.value, lend: byTable(TEAMWORK.lend, own + best.value) };
}

/** Highest-rated other crew member within BACKUP_RANGE of the roller, or null. Never a Prima Donna (2026-12-11), unless `divas`. */
function findBackup(able, top, stat, ctx, divas = false) {
  let backup = null;
  for (const o of able) {
    if (o.id === top.op.id || (!divas && aloof(o))) continue;
    const v = effectiveStat(o, stat, ctx).value;
    if (v >= top.value - BACKUP_RANGE && (!backup || v > backup.value)) backup = { op: o, value: v };
  }
  return backup;
}

/**
 * The Prima Donna who held back on this roll (2026-12-11), or null: the one who would have been the backup, or the crewmate lending the most
 * Teamwork, had they been willing, where nobody else gives as much. Read only for the note: the roll already left them out.
 */
function snubOf(able, top, stat, c, { backup, helper }, noHelp) {
  const wouldBack = findBackup(able, top, stat, c, true);
  if (wouldBack && aloof(wouldBack.op) && !backup) return wouldBack.op;
  const wouldHelp = noHelp ? null : findHelper(able, top, { ...c, stat }, true);
  if (wouldHelp && aloof(wouldHelp.op) && wouldHelp.lend > (helper?.lend ?? 0)) return wouldHelp.op;
  return null;
}

// Crew-level rules, applied to the roller after their own stat. ctx adds { able, top, backup, missing, recommended }.
export const CREW_RULES = [
  { id: 'backup', applies: (op, { backup }) => !!backup, value: () => BACKUP_BONUS, note: (op, { backup }) => `${backup.op.handle} backs up +${BACKUP_BONUS}` },
  // Teamwork (slice 4, reworked 2026-12-02): the roller and the best Teamwork beside them work as a pair; their Teamwork together gives the
  // roller +1 (16) or +2 (24) on a job roll; never on side work.
  { id: 'teamwork', applies: (op, { helper }) => (helper?.lend ?? 0) > 0, value: (op, { helper }) => helper.lend, note: (op, { helper }) => `teamwork with ${helper.op.handle} +${helper.lend}` },
  // Stealth and con runs (data/approaches.js): every body past the job's recommended size is one more to spot.
  // Not once they've been spotted for good (max alert): there's nothing left to hide (slice 3).
  // Quiet Company (a born trait, 2026-12-10) is never one too many: spottedBodies leaves them out of the count.
  { id: 'spotted', applies: (op, { stat, approach, able, recommended, alert }) => !!APPROACHES[approach]?.detect && ['stealth', 'social'].includes(stat) && recommended > 0 && spottedBodies(able) > recommended && (alert ?? 0) < ALERT_MAX,
    value: (op, { able, recommended }) => -(spottedBodies(able) - recommended),
    note: (op, { able }, v) => `${able.length} inside${able.length > spottedBodies(able) ? ` (${able.length - spottedBodies(able)} not counted: Quiet Company)` : ''} −${-v}` },
  // Lone Wolf (a born trait, 2026-12-09): the only one on the work still able (inside a main job, or out alone on side work). Not
  // Wheels at the wheel (`wheel`): the van is a seat on a team, not going it alone.
  { id: 'lone-wolf', applies: (op, { able, wheel }) => !wheel && able.length === 1 && able[0].id === op.id && !!loneWolf(op), value: (op) => loneWolf(op).loneRoll,
    note: (op, ctx, v) => `Lone Wolf, alone +${v}` },
  // The born traits after Lone Wolf (2026-12-10; data/traits.js). Pack Animal: by the bodies still able (packRoll); never Wheels at the wheel.
  { id: 'pack-animal', applies: (op, { able, wheel }) => !wheel && packRoll(op, able) !== 0, value: (op, { able }) => packRoll(op, able),
    note: (op, { able }, v) => (v < 0 ? `Pack Animal, alone −${-v}` : `Pack Animal, ${able.length} together +${v}`) },
  // Redliner and Perfectionist: the job's alert (alertRoll). Not on side work, which has no alert.
  { id: 'alert-born', applies: (op, ctx) => !ctx.job?.side && alertRoll(op, ctx.alert ?? 0, loudJob(ctx)) !== 0, value: (op, ctx) => alertRoll(op, ctx.alert ?? 0, loudJob(ctx)),
    note: (op, ctx, v) => `${bornFx(op, 'redliner') ? 'Redliner' : 'Perfectionist'}, ${ctx.alert ? `alert ${ctx.alert}` : loudJob(ctx) ? 'a loud job' : 'all quiet'} ${v > 0 ? '+' : '−'}${Math.abs(v)}` },
  // Wingman: the crewmate backing the roller up (backup) or lending Teamwork (helper) is a Wingman: one more. Rolling themselves: one less.
  { id: 'wingman', applies: (op, ctx) => !!wingmanFor(op, ctx), value: (op, ctx) => bornFx(wingmanFor(op, ctx), 'wingman').wingLend,
    note: (op, ctx, v) => `${wingmanFor(op, ctx).handle}, their Wingman +${v}` },
  { id: 'wingman-self', applies: (op) => !!bornFx(op, 'wingman'), value: (op) => bornFx(op, 'wingman').wingSelf, note: (op, ctx, v) => `Wingman, rolling themselves −${-v}` },
  // Storm-Steady: a crisis or incident with typhoon signals or a gale in it (data/situations.js `weather`).
  { id: 'storm-steady', applies: (op, { job }) => !!bornFx(op, 'storm_steady') && (job?.situations ?? []).includes('weather'), value: (op) => bornFx(op, 'storm_steady').weatherRoll,
    note: (op, ctx, v) => `Storm-Steady, in the weather +${v}` },
  // Cautious (2026-12-11, the mirror of Overconfident): +1 on the safest option the crew can take, −1 on a very hard roll (VERY_HARD, 14+; 6+ until 2026-12-23).
  { id: 'cautious', applies: (op, { job }) => cautiousRoll(op, job) !== 0, value: (op, { job }) => cautiousRoll(op, job),
    note: (op, ctx, v) => (v > 0 ? `Cautious, the safe option +${v}` : `Cautious, a long shot −${-v}`) },
  // The second batch (2026-12-11; data/traits.js). First Through the Door and Slow Starter: by the roller's own rolls so far on the job (pacedRoll).
  { id: 'first-through', applies: (op, { job, opening }) => pacedRoll(op, job, 'first_through', opening) !== 0, value: (op, { job, opening }) => pacedRoll(op, job, 'first_through', opening),
    note: (op, ctx, v) => (v > 0 ? `First Through the Door, first roll +${v}` : `First Through the Door, the rush gone −${-v}`) },
  { id: 'slow-starter', applies: (op, { job, opening }) => pacedRoll(op, job, 'slow_starter', opening) !== 0, value: (op, { job, opening }) => pacedRoll(op, job, 'slow_starter', opening),
    note: (op, ctx, v) => (v < 0 ? `Slow Starter, first roll −${-v}` : `Slow Starter, warmed up +${v}`) },
  // Prima Donna: the best on the work at this stat (primaRoll). And the one who held back from backing the roller up or lending a hand (`snub`).
  { id: 'prima-donna', applies: (op, ctx) => primaRoll(op, ctx) !== 0, value: (op, ctx) => primaRoll(op, ctx), note: (op, ctx, v) => `Prima Donna, the best here +${v}` },
  { id: 'prima-donna-snub', applies: (op, { snub }) => !!snub, value: () => 0, note: (op, { snub }) => `${snub.handle} won't help (Prima Donna)` },
  // By the Book: the bodies still able against the job's recommended size, the count short-handed reads. Not at the wheel (no size there).
  { id: 'by-the-book', applies: (op, { recommended, wheel }) => !wheel && recommended > 0 && !!bornFx(op, 'by_the_book'),
    value: (op, { able, recommended }) => (able.length === recommended ? bornFx(op, 'by_the_book').sizeRoll : bornFx(op, 'by_the_book').offSize),
    note: (op, { able, recommended }, v) => (v > 0 ? `By the Book, ${recommended} as planned +${v}` : `By the Book, ${able.length} where ${recommended} were planned −${-v}`) },
  // Superstitious (2026-12-24): a job started on a lucky day (luckyRoll).
  { id: 'superstitious', applies: (op, { day }) => luckyRoll(op, day) !== 0, value: (op, { day }) => luckyRoll(op, day), note: (op, ctx, v) => `Superstitious, a lucky day +${v}` },
  // Silver Tongue (2026-12-23): social when someone is threatening the crew (data/situations.js `threat`), beside the talking choice it opens.
  { id: 'silver-tongue', applies: (op, { stat, job }) => stat === 'social' && !!bornFx(op, 'silver_tongue') && (job?.situations ?? []).includes('threat'), value: (op) => bornFx(op, 'silver_tongue').threatSocial,
    note: (op, ctx, v) => `Silver Tongue, talking them down +${v}` },
  // Has a Sheet: social on a job for a client loyal to small crews (`job.street`: data/clients.js prefers 'street'). The heat is core/mission.js lawAndRecords.
  { id: 'has-a-sheet', applies: (op, { stat, job }) => stat === 'social' && !!job?.street && !!bornFx(op, 'has_a_sheet'), value: (op) => bornFx(op, 'has_a_sheet').streetSocial,
    note: (op, ctx, v) => `Has a Sheet, the street's people +${v}` },
  // Clean Record: the police or other officials in the trouble (a crisis's `law` or `police`: every police crisis carries `law` since 2026-12-11, and core/jobcheck.js holds jobs to it; reading both is belt and braces), and a loud job.
  { id: 'clean-law', applies: (op, { job }) => !!bornFx(op, 'clean_record') && (job?.situations ?? []).some((s) => s === 'law' || s === 'police'), value: (op) => bornFx(op, 'clean_record').lawRoll,
    note: (op, ctx, v) => `Clean Record, the law +${v}` },
  { id: 'clean-loud', applies: (op, ctx) => !!bornFx(op, 'clean_record') && loudJob(ctx), value: (op) => bornFx(op, 'clean_record').loudRoll, note: (op, ctx, v) => `Clean Record, a loud job −${-v}` },
  { id: 'short-handed', applies: (op, { missing }) => missing > 0, value: (op, { missing }) => -missing * SHORT_HANDED_PENALTY, note: (op, ctx, v) => `short-handed −${-v}` },
  // Letting high heat ride (core/heat.js): the next job's first crisis roll is made under watching eyes.
  { id: 'watched', applies: (op, { watched }) => watched > 0, value: (op, { watched }) => -watched, note: (op, ctx, v) => `watched −${-v}` },
  // Intel from an info side task on this district (core/sidetasks.js): every roll a little easier for a week.
  // Earned traits that depend on the job (core/earned.js): first rolls, the district, a hurt crewmate.
  { id: 'earned-job', applies: (op, ctx) => jobMods(op, ctx).length > 0, value: (op, ctx) => jobMods(op, ctx).reduce((n, m) => n + m.value, 0), note: (op, ctx) => jobMods(op, ctx).map((m) => m.note).join(', ') },
  { id: 'intel', applies: (op, { intel }) => !!intel, value: (op, { intel }) => intel.bonus, note: (op, { intel }) => `intel from ${intel.source} +${intel.bonus}` },
];

/** Best operative on the given crew for a stat (skipping anyone critical). */
export function bestFor(crew, stat, ctx) {
  let best = null;
  for (const op of crew) {
    if (op.condition.injury === 'critical') continue;
    const s = effectiveStat(op, stat, { ...ctx, crew });
    if (!best || s.value > best.value) best = { op, ...s };
  }
  return best;
}

/** Steady Hands (a born trait): what it adds to Medical when keeping someone alive, 0 without it. On a job here, in a fight core/fight.js runnerOf `steady`. */
export const steadyHands = (op) => bornFx(op, 'steady_hands')?.stabiliseBonus ?? 0;
/** Who can keep a critically wounded crewmate alive: a medic, or anyone with Steady Hands (2026-12-23; it needed the medic role before). */
export const canStabilise = (op) => op.role === 'medic' || steadyHands(op) > 0;
/** The one who does it: the medic, unless someone with Steady Hands is better at it. Nobody critical. Undefined with neither. */
export function stabiliserIn(crew, ctx = {}) {
  const able = crew.filter((o) => o.condition.injury !== 'critical');
  const medic = able.find((o) => o.role === 'medic');
  const value = (o) => effectiveStat(o, 'medical', { ...ctx, crew }).value + steadyHands(o);
  return able.filter((o) => o !== medic && steadyHands(o) > 0).reduce((best, o) => (!best || value(o) > value(best) ? o : best), medic);
}

export const findRole = (crew, role) => crew.find((op) => op.role === role && op.condition.injury !== 'critical');

/** One step worse injury: new = the worse of the two, stepping up if equal. */
export function worsenInjury(current, incoming) {
  if (incoming === 'none') return current;
  const a = INJURY_ORDER.indexOf(current);
  const b = INJURY_ORDER.indexOf(incoming);
  if (a === 0) return incoming;
  if (current === 'light' && incoming === 'light') return 'light'; // 2026-12-25: a fresh light wound on a light one stays light
  return INJURY_ORDER[Math.min(3, Math.max(a, b) + (a === b ? 1 : 0))];
}

/**
 * A new wound on top of what they have: sets it and returns what it came to. A patched-up runner's old wound reopens, whatever hit them. The
 * days left never get shorter. `cap: 'serious'` in a fight, where only going down is worse. `days`: a light wound that takes longer than usual.
 */
export function wound(op, incoming, { cap = null, days = 0 } = {}) {
  const c = op.condition;
  if (incoming === 'none') return c.injury;
  const had = c.injuryDays;
  let injury = c.patched ? (incoming === 'critical' ? 'critical' : 'serious') : worsenInjury(c.injury, incoming);
  if (cap === 'serious' && injury === 'critical') injury = 'serious';
  setInjury(op, injury);
  c.injuryDays = Math.max(c.injuryDays, had, injury === 'light' ? days : 0);
  return injury;
}

/** Pushing on with someone untreated, on Story (owner, 2026-12-30): nobody dies there, so it costs this many more days in bed. */
export const PUSHED_DAYS = 7;
/** Someone pushed on for (am.untreated) comes home alive. On Story, finishing the job first makes the wound take longer; pulling out never does. */
export function pullThrough(state, op) {
  setInjury(op, 'serious');
  if (state.difficulty === 'story' && !state.activeMission?.aborted) op.condition.injuryDays += PUSHED_DAYS;
}

export function setInjury(op, injury) {
  op.condition.injury = injury;
  delete op.condition.patched;
  // Scarred (an earned trait): wounds take a day longer to heal.
  // The Survivor (2026-12-31): a share less, never under a day. Before Scarred's day.
  const quick = injury !== 'healthy' ? titleOn([op], 'survivor')?.heal ?? 0 : 0;
  const base = INJURY_DAYS[injury] ?? 0;
  const scarred = injury !== 'healthy' && (op.earned ?? []).some((e) => e.id === 'scarred');
  op.condition.injuryDays = (base ? Math.max(1, Math.round(base * (1 - quick))) : 0) + (scarred && base ? 1 : 0);
}
