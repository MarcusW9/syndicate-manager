// The back room (the stat line's slice 5, 2026-12-02; data/backroom.js, owner's calls there): moving our own runners into its seats, one last
// job, and letting a sitter go. What a seat does is core/seats.js. Pure logic: each action takes state and returns a new one (or prev when it
// cannot be done).

import { SEATS, SEAT_IDS, BACKROOM, BACKROOM_TEXT } from '../data/backroom.js';
import { fill } from '../data/retirement.js';
import { emptyBackroom, seated } from './seats.js';
import { recordOf } from './record.js';
import { hallWorthy, hallEntry } from './retirement.js';
import { busyIds } from './crew.js';
import { isFreelancer } from './freelance.js';
import { carried, emptyLoadout } from './gear.js';
import { earnedOf } from './earned.js';
import { copyState } from './copy.js';

/** Seats free to offer: nobody in them and none held for a last job. */
export const openSeats = (state) => SEAT_IDS.filter((k) => !seated(state, k) && !state.backroom?.reserved?.[k]);

/** Has this runner earned a seat? Old enough, served long enough, or worn down by injury (data/backroom.js BACKROOM.offer). */
export function seatEarned(op) {
  const r = recordOf(op);
  const o = BACKROOM.offer;
  return (op.age ?? 0) >= o.age || r.activeWeeks >= o.weeks || (r.seriousInjuries ?? 0) >= o.serious || !!earnedOf(op, 'scarred');
}

/** Can a seat be offered to this runner today? { ok, reason }. */
export function canOfferSeat(state, op) {
  if (!op || isFreelancer(op) || op.condition?.injury === 'dead') return { ok: false, reason: 'not one of our runners' };
  if (op.lastJob) return { ok: false, reason: 'out for one last job' };
  if (!seatEarned(op)) return { ok: false, reason: `not yet: at ${BACKROOM.offer.age}, after ${BACKROOM.offer.weeks} weeks, or when injury has worn them down` };
  if (busyIds(state).has(op.id)) return { ok: false, reason: 'out on work' };
  if (!openSeats(state).length) return { ok: false, reason: 'every seat is taken' };
  return { ok: true, reason: '' };
}

/** Move a runner into a seat: they leave the crew (their gear to the stash) and draw a share of their wage. Returns new state, or prev. */
export function takeSeat(prev, opId, seat) {
  const op0 = prev.crew.find((o) => o.id === opId);
  if (!SEATS[seat] || !canOfferSeat(prev, op0).ok || !openSeats(prev).includes(seat)) return prev;
  const state = copyState(prev);
  const op = state.crew.find((o) => o.id === opId);
  seatIn(state, op, seat);
  state.crew = state.crew.filter((o) => o.id !== opId);
  return state;
}

/** Seat someone (mutates): gear to the stash, the seat, a history line. The caller takes them off the crew. */
export function seatIn(state, op, seat) {
  state.backroom ??= emptyBackroom();
  for (const item of carried(op)) (state.stash ??= []).push(item);
  op.gear = emptyLoadout();
  op.seat = seat;
  delete op.lastJob;
  op.history = [...(op.history ?? []), fill(BACKROOM_TEXT.historySeated, { day: String(state.day), seat: SEATS[seat].name })];
  state.backroom.seats[seat] = op;
  delete state.backroom.reserved[seat];
}

/** One last job: the sitter rejoins the crew, their seat held (and idle) until they are home from a job. Returns new state, or prev. */
export function oneLastJob(prev, seat) {
  const op0 = seated(prev, seat);
  if (!op0) return prev;
  const state = copyState(prev);
  const op = state.backroom.seats[seat];
  state.backroom.seats[seat] = null;
  state.backroom.reserved[seat] = op.id;
  delete op.seat;
  op.lastJob = { seat, jobs: recordOf(op).jobs, day: state.day };
  op.history = [...(op.history ?? []), fill(BACKROOM_TEXT.historyLastJob, { day: String(state.day) })];
  state.crew.push(op);
  return state;
}

/**
 * Daily (core/time.js advanceDay): anyone out for one last job who has done a job since and is home goes back to their seat. A runner
 * who died on it leaves the seat empty. Mutates; returns lines for the day's notes.
 */
export function returnLastJobs(state) {
  const lines = [];
  if (!state.backroom) return lines;
  const busy = busyIds(state);
  for (const op of [...state.crew]) {
    if (!op.lastJob) continue;
    const seat = op.lastJob.seat;
    if (recordOf(op).jobs <= op.lastJob.jobs || busy.has(op.id)) continue;
    seatIn(state, op, seat);
    state.crew = state.crew.filter((o) => o.id !== op.id);
    lines.push(fill(BACKROOM_TEXT.back, { op: op.handle, seat: SEATS[seat].name }));
  }
  for (const [seat, id] of Object.entries(state.backroom.reserved ?? {})) {
    if (!state.crew.some((o) => o.id === id)) delete state.backroom.reserved[seat]; // they did not come home: the seat is free
  }
  return lines;
}

/** Let a sitter go: they leave the tong, to the Hall when they earned it. Returns new state, or prev. */
export function letSeatGo(prev, seat) {
  if (!seated(prev, seat)) return prev;
  const state = copyState(prev);
  const op = state.backroom.seats[seat];
  state.backroom.seats[seat] = null;
  if (hallWorthy(op)) (state.hall ??= []).push(hallEntry(state, op));
  return state;
}

/** What the back room costs a week: each sitter's share of their wage. */
export const backroomWages = (state) => SEAT_IDS.reduce((n, k) => n + Math.round((seated(state, k)?.wage ?? 0) * BACKROOM.wageShare), 0);
