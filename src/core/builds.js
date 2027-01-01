// Builds, slice 3-ii-a (data/builds.js; drafts/HANDOFF-builds-3iia.md). The small pure reads around a runner's build. The rules that
// play it (the burst, the infection, the tick) are in core/fight.js; nothing here draws.
import { MOVES, PAYLOADS, PASSIVES, GIVEN_BUILD, pieceKit, buildMoves, slotsUsed, ABILITY_SLOTS, PAYLOAD_MAX } from '../data/builds.js';
import { ENEMIES } from '../data/fights.js';

/** A runner's build as the fight reads it: { moves, payload, passives } with real ids (save v127), or null for no build. Unknown ids
 * and repeats are dropped; the older { move, payload } form is read too (data/builds.js buildMoves). */
export function buildOf(op) {
  const b = op?.build;
  if (!b) return null;
  const moves = [...new Set(buildMoves(b).filter((id) => MOVES[id]))];
  const payload = PAYLOADS[b.payload] ? b.payload : null;
  const passives = [...new Set((b.passives ?? []).filter((id) => PASSIVES[id]))];
  return moves.length || payload || passives.length ? { moves, payload, passives } : null;
}

/** Does a body of this kind shrug the payload off (a tag the payload lists as immune)? */
export const immuneTo = (kind, payloadId) => (PAYLOADS[payloadId]?.immune ?? []).some((t) => (ENEMIES[kind]?.foeTags ?? []).includes(t));
/** Is a body of this kind outside what the payload works on (its `only` tags; Surge Arrow, machines only)? Not a shrug: nothing is said. */
export const offTarget = (kind, payloadId) => { const only = PAYLOADS[payloadId]?.only; return !!only && !only.some((t) => (ENEMIES[kind]?.foeTags ?? []).includes(t)); };

/** One ability (a move or a payload, by id) as a whole build: what a rival brings to a roof, and keeps if they sign. */
export const buildWith = (id) => ({ moves: MOVES[id] ? [id] : [], payload: PAYLOADS[id] ? id : null, passives: [] });

/**
 * A crew with the given build (data/builds.js GIVEN_BUILD) on its best combat runner: the one the planning read already sends to
 * shoot (highest combat, ties the lowest seat). Returns a copy; the crew passed in is untouched. For the sims and the tests only.
 */
export function withBuild(crew, build = GIVEN_BUILD) {
  if (!crew.length) return crew;
  let star = 0;
  crew.forEach((op, i) => { if ((op.stats?.combat ?? 0) > (crew[star].stats?.combat ?? 0)) star = i; });
  return crew.map((op, i) => (i === star ? { ...op, build: { moves: [...buildMoves(build)], payload: build.payload ?? null, passives: [...(build.passives ?? [])] } } : op));
}

// --- the pieces a runner carries ------------------------------------------------------------------------------------------------------
// op.build { moves, payload, passives }  what they carry (save v127): five shared slots, at most one payload, empty until learned
// (core/fight.js runnerOf reads it through buildOf). Learned at a level-up since 2026-11-20 (core/levelup.js); Joss's offers (slice 3-ii-b,
// 2026-11-17) are gone, and with them op.buildAt and op.buildSnooze (save v83).
const PIECES = { ...MOVES, ...PAYLOADS, ...PASSIVES }; // a `draft` piece (data/builds.js, part B) is never learnable
/** A piece by id ({ id, name, desc, slot, ... }), or null. */
export const pieceById = (id) => PIECES[id] ?? null;

/** What a runner carries, for the screens: [{ slot, id, name, desc }] (moves first, in the order learned, then the payload, then the passives). */
export function buildPieces(op) {
  const b = op?.build ?? {};
  return [...buildMoves(b).map((id) => ['move', id]), ['payload', b.payload], ...(b.passives ?? []).map((id) => ['passive', id])].filter(([, id]) => PIECES[id]).map(([slot, id]) => ({ slot, id, name: PIECES[id].name, desc: PIECES[id].desc }));
}

/** Is there room for this piece (a free slot of the five, and for a payload none held yet), and is it not already theirs? */
export function roomFor(op, p) {
  const b = op?.build ?? {};
  if (buildMoves(b).includes(p.id) || b.payload === p.id || (b.passives ?? []).includes(p.id)) return false;
  if (slotsUsed(b) >= ABILITY_SLOTS) return false;
  return p.slot !== 'payload' || (b.payload ? 1 : 0) < PAYLOAD_MAX;
}

/** The pieces they could learn now: room for it, and the base stats for it. Not about timing (core/levelup.js). */
export function eligiblePieces(op) {
  return Object.values(PIECES).filter((p) => !p.draft && roomFor(op, p) && Object.entries(p.needs ?? {}).every(([stat, n]) => (op.stats?.[stat] ?? 0) >= n)
    && (!pieceKit(p) || (op.track?.[pieceKit(p).kit] ?? 0) >= pieceKit(p).need)); // a bow (or Liner, 2026-12-10) piece also needs jobs carrying one
}
