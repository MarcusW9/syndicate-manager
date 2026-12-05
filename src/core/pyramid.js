// The city pyramid (drafts/PROPOSAL-city-pyramid.md; owner 2026-12-05). A league of tongs in six divisions, wider at the
// foot. A tong's place is its standing over a half-season: ours from the jobs we finish (by threat), our halls and our
// names on the Anchor's Book; a rival's from the weekly step's own roll, scaled by its names' strength. Every 182 days
// the table settles: the top two of each division go up, the bottom two go down, the foot's weakest upstarts may fold,
// and new ones form. The top keeps pace with our best. Halls (the rank) stay separate: they are what a tong holds.
//
// State: `state.pyramid` ({ division, standing, half, lift, history }) exists only in a game with the pyramid on
// (PYRAMID.live, or createNewGame({ pyramid: true })); a rival's division is `tong.division` (0 = the Back Rooms).
// Nothing here moves a roll: hashRng only, own keys ('pyramid:<week>', 'pyramid-settle:<half>'). Pure logic.

import { hashRng } from './rng.js';
import { cardRating, ratingOf } from './rating.js';
import { DIVISIONS, PYRAMID } from '../data/pyramid.js';
import { bookDue, bookMonth } from './book.js';

export const YOU = 'you';
export const TOP = DIVISIONS.length - 1;
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const byId = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

export const pyramidOn = (state) => !!state?.pyramid;
/** A fresh pyramid: we start at the foot. */
export const newPyramid = (division = 0) => ({ division, standing: {}, half: 0, lift: 0, history: [] });
/** Is this division an upstart one (two or three named people a tong)? */
export const isLight = (division) => !!DIVISIONS[division]?.light;
/** The band a new name's peak is drawn from in a division, with the top's lift. */
export function peakBand(state, division) {
  const band = DIVISIONS[clamp(division, 0, TOP)].peak;
  const lift = division >= TOP - 1 ? state?.pyramid?.lift ?? 0 : 0;
  return [band[0] + lift, band[1] + lift];
}

const activeIn = (r, d) => r.tongs.filter((t) => t.status === 'active' && t.division === d);
const standingOf = (state, id) => state.pyramid.standing[id] ?? 0;
const add = (state, id, n) => { if (n) state.pyramid.standing[id] = (state.pyramid.standing[id] ?? 0) + n; };

/**
 * A division's table: every active tong in it, and us when we are there, best first. Ties go to the higher halls, then the
 * id (ours is 'you'). Rows: { id, name, standing, halls, you }.
 */
export function tableOf(state, d) {
  const r = state.rivals;
  const rows = activeIn(r, d).map((t) => ({ id: t.id, name: t.name, standing: standingOf(state, t.id), halls: t.halls, you: false }));
  if (state.pyramid.division === d) rows.push({ id: YOU, name: null, standing: standingOf(state, YOU), halls: (state.halls ?? []).length, you: true });
  return rows.sort((a, b) => b.standing - a.standing || b.halls - a.halls || byId(a.id, b.id));
}

/** Where we stand: { division, place (1 = top), of }. */
export function ourPlace(state) {
  const d = state.pyramid.division;
  const table = tableOf(state, d);
  return { division: d, place: table.findIndex((x) => x.you) + 1, of: table.length };
}

// --- Ours ---

/** A job's standing for us: by its threat when done well, half when far under our division, a point off when pulled out. */
export function jobPoints(state, threat, outcome) {
  if (outcome === 'aborted') return PYRAMID.aborted;
  if (outcome !== 'completed') return 0;
  const pts = PYRAMID.threatPoints[clamp(threat ?? 1, 1, PYRAMID.threatPoints.length - 1)];
  const level = DIVISIONS[state.pyramid.division].level;
  return (threat ?? 1) <= level - PYRAMID.belowBy ? Math.round(pts / 2) : pts;
}

/** core/mission.js finish(): count a job. No-op without the pyramid. */
export function notePyramidJob(state, threat, outcome) {
  if (!pyramidOn(state)) return state;
  add(state, YOU, jobPoints(state, threat, outcome));
  return state;
}

// --- The week (core/rivals.js weeklyRivals, after the Book) ---

/** A rival's expected standing a week: its division's rate, scaled by its names against the division's band. */
export function weeklyExpected(r, t) {
  const band = DIVISIONS[t.division].peak;
  const names = r.cards.filter((c) => c.tongId === t.id);
  const avg = names.length ? names.reduce((n, c) => n + cardRating(c), 0) / names.length : band[0];
  const mid = ((band[0] + band[1]) / 2) * 0.88; // a name rates about 0.88 of their peak across a working life
  return DIVISIONS[t.division].weekly * clamp(avg / mid, PYRAMID.quality[0], PYRAMID.quality[1]);
}

/** A house's form for this half: a lasting lift or slump, so a table has a clear top and a struggling foot (own key a tong a half). */
export const halfForm = (state, id) => 1 - PYRAMID.form + 2 * PYRAMID.form * hashRng(state.seed, 'pyramid-form:' + state.pyramid.half + ':' + id)();

/**
 * Sundays: rivals' work, the Book's and halls' points when a Book is out, and the settle every PYRAMID.halfDays.
 * `kit` is handed in by core/rivals.js (pyramidKit): { foldTong, formUpstart, addName, loseName }.
 */
export function pyramidWeek(state, day, kit) {
  if (!pyramidOn(state)) return state;
  const r = state.rivals;
  const week = Math.floor((day - 1) / 7);
  const rng = hashRng(state.seed, 'pyramid:' + week);
  for (const t of [...r.tongs].sort((a, b) => byId(a.id, b.id))) {
    if (t.status !== 'active' || t.division == null) continue;
    const factor = 1 - PYRAMID.noise + 2 * PYRAMID.noise * rng();
    add(state, t.id, Math.round(weeklyExpected(r, t) * factor * halfForm(state, t.id)));
  }
  if (r.book && bookDue(day) && r.book.absMonth === bookMonth(day)) bookPoints(state);
  if (day % PYRAMID.halfDays === 0) settle(state, day, kit);
  return state;
}

/** At each Book: a point a hall, and points for each name on the slate, to the tong they're with (ours to us). */
function bookPoints(state) {
  const r = state.rivals;
  for (const t of r.tongs) if (t.status === 'active' && t.division != null) add(state, t.id, t.halls * PYRAMID.hallPoint);
  add(state, YOU, (state.halls ?? []).length * PYRAMID.hallPoint);
  const ours = new Set((state.crew ?? []).map((o) => o.runnerId ?? o.id));
  const cardTong = new Map(r.cards.map((c) => [c.runnerId ?? c.id, c.tongId]));
  for (const e of r.book.entries ?? []) {
    const pts = PYRAMID.bookPoints[e.grade] ?? 0;
    if (!pts) continue;
    if (ours.has(e.runnerId)) add(state, YOU, pts);
    else { const tongId = cardTong.get(e.runnerId); if (tongId && r.tongs.some((t) => t.id === tongId && t.status === 'active')) add(state, tongId, pts); }
  }
}

// --- The settle ---

/**
 * The table settles (every PYRAMID.halfDays): from the tables as they stand, the top `up` of each division go up and the
 * bottom `down` go down, all at once. Then the foot: its weakest upstarts may fold (never us), divisions short of their
 * size take the best left from the one below, and new upstarts form at the foot. The top keeps pace with our best.
 * Standing starts again at nought; the half is remembered in `history`.
 */
export function settle(state, day, kit) {
  const r = state.rivals; const p = state.pyramid;
  const rng = hashRng(state.seed, 'pyramid-settle:' + p.half);
  const tables = DIVISIONS.map((_, d) => tableOf(state, d));
  const ourTable = tables[p.division];
  const before = { division: p.division, place: ourTable.findIndex((x) => x.you) + 1, of: ourTable.length, standing: standingOf(state, YOU) };
  const move = new Map(); // id → +1 / -1
  tables.forEach((rows, d) => {
    if (d < TOP) rows.slice(0, PYRAMID.up).forEach((x) => move.set(x.id, 1));
    if (d > 0) rows.slice(-PYRAMID.down).forEach((x) => { if (!move.has(x.id)) move.set(x.id, -1); });
  });
  const tongOf = (id) => r.tongs.find((t) => t.id === id);
  for (const [id, step] of move) {
    if (id === YOU) { p.division += step; continue; }
    const t = tongOf(id);
    t.division += step;
    if (step > 0) kit.addName(t); else kit.loseName(t);
  }

  // The foot: its weakest upstarts (rivals, not moved up) may fold.
  const foot = tables[0].filter((x) => !x.you && move.get(x.id) !== 1).slice(-PYRAMID.footFold);
  for (const x of foot) if (rng() < PYRAMID.foldChance) kit.foldTong(tongOf(x.id));

  // Fill: a division short of its size takes the best left in the one below (from the table as it stood), top down.
  for (let d = TOP; d >= 1; d--) {
    const count = () => activeIn(r, d).length + (p.division === d ? 1 : 0);
    const below = tables[d - 1].filter((x) => !x.you && tongOf(x.id)?.status === 'active' && tongOf(x.id).division === d - 1);
    while (count() < DIVISIONS[d].size && below.length) { const t = tongOf(below.shift().id); t.division = d; kit.addName(t); }
  }
  const footCount = () => activeIn(r, 0).length + (p.division === 0 ? 1 : 0);
  for (let i = 0; footCount() < DIVISIONS[0].size && i < DIVISIONS[0].size; i++) kit.formUpstart();

  keepPace(state);
  p.history = [...p.history, { half: p.half, day, ...before, moved: move.get(YOU) ?? 0 }].slice(-PYRAMID.keepHalves);
  p.half += 1;
  p.standing = {};
  return state;
}

/** The top keeps pace (as Dungeons & Dynasties' rivals grow as yours do): our best near the Great Houses' band lifts it, and its names with it. */
export function keepPace(state) {
  const p = state.pyramid; const r = state.rivals;
  const best = Math.max(0, ...(state.crew ?? []).filter((o) => !o.freelance).map(ratingOf));
  const top = DIVISIONS[TOP].peak[1] + p.lift;
  if (best < top - PYRAMID.pace.near || p.lift >= PYRAMID.pace.cap) return false;
  const step = Math.min(PYRAMID.pace.step, PYRAMID.pace.cap - p.lift);
  p.lift += step;
  for (const c of r.cards) {
    const t = r.tongs.find((x) => x.id === c.tongId);
    if (t?.status === 'active' && t.division === TOP) c.peak = clamp(c.peak + step, 12, 92);
  }
  return true;
}

// --- Placing a game that had no pyramid (step 2's migration uses this) ---

const RANK_DIVISION = { backroom: 0, street: 1, district: 2, city: 3, harbour: 4 };
const FAME_STEP = { elite: 1, legend: 1 };

/**
 * The division an existing tong starts in (owner: placed by rank and fame): its rank's rung, one more when two or more of
 * its runners are Elite or Legend, never the Great Houses (a place there is won).
 */
export function startDivisionFor(state, fameOf) {
  const base = RANK_DIVISION[state.rank] ?? 0;
  const stars = (state.crew ?? []).filter((o) => !o.freelance && FAME_STEP[fameOf(o)]).length;
  return clamp(base + (stars >= 2 ? 1 : 0), 0, TOP - 1);
}
