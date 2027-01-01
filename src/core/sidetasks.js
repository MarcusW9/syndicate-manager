// Side tasks: one-off hands-off work for the bench (owner's design, 2026-10-26). Pure logic.
//
// Each Monday a small board of tasks goes up (SIDE_BOARD_SIZE, from data/sideTasks.js). Send
// one or two people; they're away for the task's days and the result comes back when they do:
// one roll on the task's stat (same d20 rule, backup and short-handed as on jobs), then the
// reward or the cost. Modest by design: jobs stay the main earner (DESIGN.md).
//
// Death rule: nothing on a side task can kill anyone. The worst is a light injury, heat +1,
// or being held by the police for a day.

import { addWork } from './runnerLevel.js';
import { WORK_XP } from '../data/runnerLevel.js';
import { trainerRate } from './seats.js';
import { SIDE_TASKS } from '../data/sideTasks.js';
import { CLIENTS } from '../data/clients.js';
import { CAST } from '../data/cast.js';
import { NAMES } from '../config/names.js';
import { availability, crewRoll, wound } from './crew.js';
import { successChance, riskLabel } from './risk.js';
import { nextRng } from './random.js';
import { d20 } from './rng.js';
import { gainXp, noteGraduation } from './development.js';
import { adjustTrust } from './clients.js';
import { clampHeat, addHeat } from './heat.js';
import { moveCash, money } from './money.js';
import { pick, makeRng } from './rng.js';
import { noteInjury, earn } from './earned.js';
import { resolveScout, resolveWatch, findCard, SCOUT_DAYS, WATCH_DAYS } from './dossier.js';
import { sideDayLine, startFacts, capLog, markDays } from './advlog.js';
import { statLabel } from '../data/stats.js';
import { copyState } from './copy.js';

export const SIDE_BOARD_SIZE = 5;
export const SIDE_DIFFICULTY = 6; // rookie-job level: a 9 in the stat needs a 7 on the die
export const SIDE_PAY_PER_DAY = 250; // per person sent, on a money task
export const SIDE_XP_PER_DAY = { training: 3, other: 1 }; // growth in the task's stat, per person per day
export const SIDE_TRUST = 3;
export const INTEL_DAYS = 7;
export const INTEL_BONUS = 1;
export const SIDE_FATIGUE_PER_DAY = 5;

export const sideTaskById = (id) => SIDE_TASKS.find((t) => t.id === id) ?? null;
const districtText = (d) => NAMES.districtsInText?.[d] ?? NAMES.districts?.[d] ?? d;
const clientName = (id) => CLIENTS.find((c) => c.id === id)?.name ?? id;

/** The task's pitch with cast names filled in. */
export const sidePitch = (task) => task.pitch.replace(/\{(\w+)\}/g, (m, k) => CAST[k]?.name ?? m);

/** What a task gives if it goes well, in a few words (for the board and the plan). */
export function sideReward(task, crewCount = task.crew) {
  if (task.purpose === 'money') return `${money(SIDE_PAY_PER_DAY * task.days * crewCount)}`;
  if (task.purpose === 'training') return `growth in ${statLabel(task.stat).toLowerCase()}`;
  if (task.purpose === 'trust') return `${clientName(task.client)}: trust +${SIDE_TRUST}`;
  return `intel: +${INTEL_BONUS} on every job roll in ${districtText(task.district)} for a week`;
}

/** What going badly costs, in a few words. */
export function sideCost(task) {
  const f = task.fail ?? {};
  if (f.injury) return 'a light injury';
  if (f.heat) return `heat +${f.heat}`;
  if (f.held) return `held by the police for ${f.held === 1 ? 'a day' : `${f.held} days`}`;
  return task.purpose === 'money' && task.failPay ? 'part of the pay' : 'nothing but the time';
}

/**
 * Monday: a fresh board of side tasks, spread across districts. Drawn from the save's seed and
 * the week (like job arrivals in jobs.js), so it never shifts the game's other dice. Mutates the
 * (cloned) state.
 */
export function refreshSideBoard(state) {
  const monday = state.day - ((state.day - 1) % 7);
  const rng = makeRng((state.seed ^ Math.imul(monday + 7919, 2246822519)) >>> 0);
  const pool = [...SIDE_TASKS];
  const board = [];
  while (board.length < SIDE_BOARD_SIZE && pool.length) {
    // Prefer a district not on the board yet, so the week offers a spread.
    const fresh = pool.filter((t) => !board.some((b) => sideTaskById(b).district === t.district));
    const t = pick(rng, fresh.length ? fresh : pool);
    board.push(t.id);
    pool.splice(pool.indexOf(t), 1);
  }
  state.sideBoard = board;
}

/** Who would roll and how likely it goes well, for a task and a picked crew: { op, value, notes, chance, risk }. */
export function sideOdds(state, task, crewIds) {
  const crew = crewIds.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean);
  if (!crew.length) return null;
  const r = crewRoll(crew, task.stat, { recommended: task.crew, job: { side: true, solo: crew.length === 1, district: task.district } });
  const chance = successChance(r.value, SIDE_DIFFICULTY);
  return { ...r, chance, risk: riskLabel(chance) };
}

/** Send people on a side task from this week's board. They're away until it's done. */
export function sendOnSideTask(prev, taskId, crewIds) {
  const task = sideTaskById(taskId);
  if (!task || !(prev.sideBoard ?? []).includes(taskId)) return prev;
  if (!crewIds.length || crewIds.length > task.crew) return prev;
  const crew = crewIds.map((id) => prev.crew.find((o) => o.id === id));
  if (crew.some((o) => !o || o.freelance || !availability(prev, o).ok)) return prev;
  const state = copyState(prev);
  const returnDay = state.day + task.days;
  for (const id of crewIds) state.crew.find((o) => o.id === id).condition.awayUntil = returnDay;
  state.sideBoard = state.sideBoard.filter((id) => id !== taskId);
  state.sideOut = [...(state.sideOut ?? []), { taskId, crewIds, returnDay, log: [] }];
  const who = crew.map((o) => o.handle).join(' and ');
  state.inbox.unshift({
    id: `side-sent-${taskId}-${state.day}`, type: 'job', day: state.day,
    subject: `${who} ${crew.length > 1 ? 'are' : 'is'} on ${task.name}`,
    body: `${sidePitch(task)} Back ${task.days === 1 ? 'tomorrow' : `in ${task.days} days`}.`,
    blocking: false, read: true,
  });
  return state;
}

/**
 * Intel from an info task on this district, if still fresh: { bonus, source } or null. inside: a
 * heist finale's own intel from its prep (core/heists.js, job.inside / am.inside), the same bonus.
 */
export function intelFor(state, district, inside = null) {
  const i = state.intel?.[district];
  if (i && i.until >= state.day) return { bonus: INTEL_BONUS, source: i.source };
  return inside ? { bonus: INTEL_BONUS, source: inside } : null;
}

/**
 * Daily: side tasks whose crew is back today resolve and report; those still out write the day's
 * log line (the adventure log, core/advlog.js). Mutates the (cloned) state.
 */
export function returnSideTasks(state) {
  for (const s of state.sideOut ?? []) if (s.returnDay > state.day && s.taskId) logSideDay(state, s);
  const due = (state.sideOut ?? []).filter((s) => s.returnDay <= state.day);
  if (!due.length) return;
  state.sideOut = state.sideOut.filter((s) => s.returnDay > state.day);
  for (const s of due) if (s.scout || s.house) { const op = state.crew.find((o) => o.id === s.crewIds?.[0]); if (op) addWork(op, WORK_XP.day * (s.scout ? SCOUT_DAYS : WATCH_DAYS)); }
  for (const s of due) (s.scout ? resolveScout(state, s) : s.house ? resolveWatch(state, s) : resolve(state, s));
}

/** The id a side task's log is seeded on: the task and the day it went out. */
const tripOf = (task, s) => `side:${task.id}:${s.returnDay - task.days}`;

/** A day out on a side task before its last: one log line on the entry (s.log, capped). */
function logSideDay(state, s) {
  const task = sideTaskById(s.taskId);
  const crew = s.crewIds.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean);
  if (!task || !crew.length) return;
  const day = task.days - (s.returnDay - state.day);
  s.log ??= [];
  if (day < 1 || s.log.some((l) => l.day === day)) return;
  s.facts ??= startFacts(state.seed, tripOf(task, s), task.district);
  const line = sideDayLine({ seed: state.seed, tripId: tripOf(task, s), day, crew, district: task.district, facts: s.facts, purpose: task.purpose });
  if (line) { s.log.push(line); capLog(s.log); }
}

function resolve(state, { taskId, crewIds, log = [] }) {
  const task = sideTaskById(taskId);
  const crew = crewIds.map((id) => state.crew.find((o) => o.id === id)).filter(Boolean);
  if (!task || !crew.length) return;
  const roll = crewRoll(crew, task.stat, { recommended: task.crew, job: { side: true, solo: crew.length === 1, district: task.district } });
  const die = d20(nextRng(state));
  const need = 10 + SIDE_DIFFICULTY;
  const success = die + roll.value >= need;
  const results = [];

  if (task.purpose === 'money') {
    const pay = Math.round((SIDE_PAY_PER_DAY * task.days * crew.length * (success ? 1 : task.failPay ?? 0)) / 50) * 50;
    moveCash(state, pay, `${task.name ?? 'Side work'}: paid`);
    results.push({ tone: pay ? 'good' : 'plain', text: pay ? `Paid ${money(pay)}.` : 'No pay.' });
  }
  if (task.purpose === 'trust' && success) {
    const change = adjustTrust(state, task.client, SIDE_TRUST);
    if (change) results.push({ tone: 'good', text: `${clientName(task.client)} thinks more of you (trust +${change}).` });
  }
  if (task.purpose === 'info' && success) {
    state.intel = { ...(state.intel ?? {}), [task.district]: { until: state.day + INTEL_DAYS, source: task.name } };
    results.push({ tone: 'good', text: `Intel on ${districtText(task.district)}: +${INTEL_BONUS} on every roll in jobs there until day ${state.day + INTEL_DAYS}.` });
  }

  // Everyone sent learns the task's stat; training most, and something even when it goes badly.
  const perDay = task.purpose === 'training' ? SIDE_XP_PER_DAY.training : SIDE_XP_PER_DAY.other;
  const points = Math.max(1, Math.round(perDay * task.days * (success ? 1 : 0.5)));
  const rises = [];
  for (const op of crew) {
    const up = addWork(op, WORK_XP.day * task.days);
    if (up) rises.push(`${op.handle} level ${up.from}→${up.to}`);
    const { events, graduated } = gainXp(op, crew, task.stat, points, state.day, trainerRate(state), {}); // a task counts as one job (development.js JOB_CAP)
    rises.push(...events.map((e) => `${e.handle} ${statLabel(e.stat).toLowerCase()} ${e.from}→${e.to}`));
    if (graduated) noteGraduation(state, op, task.name);
  }
  if (rises.length) results.push({ tone: 'good', text: `Improved: ${rises.join(', ')}.` });

  if (!success) {
    const f = task.fail ?? {};
    if (f.heat) { addHeat(state, task.district, f.heat); results.push({ tone: 'warn', text: `Heat +${f.heat} in ${districtText(task.district)}.` }); }
    if (f.injury) {
      wound(roll.op, f.injury);
      noteInjury(state, roll.op, roll.op.condition.injury);
      results.push({ tone: 'bad', text: `${roll.op.handle}: ${roll.op.condition.injury} injury.` });
    }
    if (f.held) {
      roll.op.condition.awayUntil = state.day + f.held;
      earn(state, roll.op, 'rattled_by_sirens'); // a night in the cells stays with you
      results.push({ tone: 'warn', text: `${roll.op.handle} is held by the police until day ${state.day + f.held}.` });
    }
  }
  for (const op of crew) {
    op.condition.fatigue = Math.min(100, op.condition.fatigue + SIDE_FATIGUE_PER_DAY * task.days);
    op.history.push(`Day ${state.day}: ${task.name}${success ? '' : ' (went badly)'}`);
    (op.track ??= {}).lastWorked = state.day; // side work is work: no rest for Burned Out
  }

  const line = success ? task.success : task.failure;
  state.inbox.unshift({
    id: `side-${taskId}-${state.day}-${state.rngCounter}`, type: 'report', day: state.day,
    subject: `${task.name}: ${success ? 'done' : 'went badly'}`,
    body: [line, ...results.map((r) => r.text)].join(' '),
    timeline: {
      result: success ? 'completed' : 'setback', steps: [line], outcome: results,
      // The days out, a line a day; the result is the last line (the adventure log, core/advlog.js).
      ...(log.length ? { days: markDays(capLog([...log, { day: task.days, text: line }]), 'side') } : {}),
      side: { taskId, actor: roll.op.handle, stat: task.stat, value: roll.value, notes: roll.notes, die, need, success },
    },
    blocking: false, read: false,
  });
}

/** Side tasks still out: [{ returnDay, name, district, crewIds }]. */
export function sideTasksOut(state) {
  return (state.sideOut ?? []).map((s) => (s.house
    ? { returnDay: s.returnDay, name: `Watch ${s.houseName ?? 'a tong'}`, district: state.rivals?.tongs.find((t) => t.id === s.house)?.home ?? null, crewIds: s.crewIds }
    : s.scout
    ? { returnDay: s.returnDay, name: `Scout ${findCard(state, s.scout)?.name ?? 'a name'}`, district: findCard(state, s.scout)?.home ?? null, crewIds: s.crewIds }
    : { returnDay: s.returnDay, name: sideTaskById(s.taskId)?.name ?? s.taskId, district: sideTaskById(s.taskId)?.district ?? null, crewIds: s.crewIds, log: s.log ?? [], days: sideTaskById(s.taskId)?.days ?? null }));
}
