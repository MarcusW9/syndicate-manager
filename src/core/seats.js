// What a filled back-room seat does (the stat line's slice 5, 2026-12-02; data/backroom.js). Pure, and imports only data, so the job board,
// heat, raids, scouting, healing and growth can all read it. The seats and moving people in and out are core/backroom.js.
//
// state.backroom (save v99): { seats: { scout|trainer|medic|fixer: operative|null }, reserved: { [seat]: opId } }. A seated runner has left
// state.crew (they go on no job and no rule that walks the crew sees them); `reserved` holds a seat for someone out on one last job, whose
// seat does nothing meanwhile.

import { SEATS, SEAT_IDS, BACKROOM, SEAT_WORDS } from '../data/backroom.js';
import { STAT_INFO } from '../data/stats.js';

const byTable = (table, v) => (table.find(([min]) => v >= min) ?? table.at(-1))[1];

/** An empty back room. */
export const emptyBackroom = () => ({ seats: Object.fromEntries(SEAT_IDS.map((k) => [k, null])), reserved: {} });

/** Who sits in a seat now (null when empty or held for a last job). */
export const seated = (state, seat) => state.backroom?.seats?.[seat] ?? null;
/** Everyone in a seat now. */
export const seatedOps = (state) => SEAT_IDS.map((k) => seated(state, k)).filter(Boolean);

/** Their best stat among the ones jobs and fights use (a Trainer teaches what they were best at). */
const bestJobStat = (op) => Math.max(...Object.entries(op.stats ?? {}).filter(([k]) => STAT_INFO[k] && !['judgement', 'leadership', 'teamwork'].includes(k)).map(([, v]) => v ?? 0), 0);

/** A runner's strength in a seat: the average of the stats it reads (rounded down). */
export function seatPower(op, seat) {
  const reads = SEATS[seat].reads.map((k) => (k === 'best' ? bestJobStat(op) : op.stats?.[k] ?? 0));
  return Math.floor(reads.reduce((n, v) => n + v, 0) / reads.length);
}
/** The strength in words. */
export const seatWord = (power) => byTable(SEAT_WORDS, power);
/** A seat's steps today: 0 when empty, else 1-3 by the sitter's strength (data/backroom.js BACKROOM.steps). */
export function seatSteps(state, seat) {
  const op = seated(state, seat);
  return op ? byTable(BACKROOM.steps, seatPower(op, seat)) : 0;
}

/** The Scout: steps off the size of a read's error on someone's ceiling (recruits and other tongs' names). */
export const scoutCut = (state) => BACKROOM.scoutSteps[seatSteps(state, 'scout')] ?? 0;
/** Shrink a read's error by `steps` toward 0 (never -0). */
export const shrinkError = (err, steps) => Math.sign(err) * Math.max(0, Math.abs(err) - steps) || 0;
/** The Trainer: the multiplier on training-focus growth. */
export const trainerRate = (state) => 1 + BACKROOM.trainerPerStep * seatSteps(state, 'trainer');
/** The Medic: extra days off an injury per day at home (0: none; 0.5 is one every other day). */
export const medicRate = (state) => BACKROOM.medicRate[seatSteps(state, 'medic')] ?? 0;
/** The Medic's extra days off on this day: the whole days the rate has added up to by today, less those by yesterday. */
export const medicExtra = (state, day = state.day) => Math.floor(medicRate(state) * day) - Math.floor(medicRate(state) * (day - 1));
/** The Fixer: a bribe, the fixer's fee or a buyout, as paid with the seat (rounded to ¥50, never more than asked). */
export function fixerPrice(state, amount) {
  const steps = seatSteps(state, 'fixer');
  if (!steps || !amount) return amount;
  return Math.min(amount, Math.round((amount * (1 - BACKROOM.fixerPerStep * steps)) / 50) * 50);
}
/** The Fixer: more job offers a week. */
export const fixerJobs = (state) => (seated(state, 'fixer') ? BACKROOM.fixerJobs : 0);
