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
import { DIVISIONS, PYRAMID, FORM_MONTHS, FOOT_REFILL, PYRAMID_TEXT, STAKES, STAKES_TEXT } from '../data/pyramid.js';
import { adjustTrust } from './clients.js';
import { askOf, round50 } from './pricing.js';
import { clientsAbove } from './stakes.js';
import { LOYALTY_RULES } from './loyalty.js';
import { NAMES } from '../config/names.js';
import { bookDue, bookMonth } from './book.js';

export const YOU = 'you';
export const TOP = DIVISIONS.length - 1;
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const byId = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

export const pyramidOn = (state) => !!state?.pyramid && !!state.rivals; // a save with no rivals has nothing to rank
/** A fresh pyramid: we start at the foot. */
export const newPyramid = (division = 0) => ({ division, standing: {}, half: 0, lift: 0, history: [], months: [] });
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
  refillFoot(state, kit); // step 2: a fold between settles is filled at the foot the same week
  if (day % PYRAMID.halfDays === 0) settle(state, day, kit);
  if (day % MONTH_DAYS === 0) noteMonth(state, day, kit);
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
  // Step 2: the talk (the houses that left our division), and the season review in the inbox.
  const movers = (step) => ourTable.filter((x) => !x.you && move.get(x.id) === step).map((x) => x.id);
  for (const id of movers(1)) kit.say?.('div_up', [id, 'div:' + DIVISIONS[before.division + 1].id]);
  for (const id of movers(-1)) kit.say?.('div_down', [id, 'div:' + DIVISIONS[before.division - 1].id]);
  const stakes = moveStakes(state, before.division, move.get(YOU) ?? 0); // step 3: what going up or down does to us
  seasonReview(state, day, before, move.get(YOU) ?? 0, movers(1), movers(-1), stakes);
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

// --- Step 2 (2026-12-05): the foot kept full, the month's form and talk, the season review ---

export const MONTH_DAYS = 28;
const footCountOf = (state) => activeIn(state.rivals, 0).length + (state.pyramid.division === 0 ? 1 : 0);

/** A house that folds between settles is replaced at the foot that week (at most FOOT_REFILL upstarts a week). */
export function refillFoot(state, kit) {
  for (let i = 0; i < FOOT_REFILL && footCountOf(state) < DIVISIONS[0].size; i++) if (!kit.formUpstart()) break;
  return state;
}

/** Every tong's [division, place] now: { id: [d, place] }, ours under YOU. */
export function placesNow(state) {
  const out = {};
  DIVISIONS.forEach((_, d) => tableOf(state, d).forEach((x, i) => { out[x.id] = [d, i + 1]; }));
  return out;
}

/** Every 28 days: the places are kept (the form), and the Word says who passed us and whom we passed (one each, the nearest). */
export function noteMonth(state, day, kit) {
  const p = state.pyramid; p.months ??= [];
  const now = placesNow(state);
  const last = p.months[p.months.length - 1]?.places;
  const was = last?.[YOU];
  if (was && was[0] === p.division) {
    const me = now[YOU][1]; const before = was[1];
    const same = (id) => last[id]?.[0] === p.division && now[id]?.[0] === p.division;
    const passed = Object.keys(now).filter((id) => id !== YOU && same(id) && last[id][1] > before && now[id][1] < me).sort((a, b) => now[b][1] - now[a][1]);
    const beaten = Object.keys(now).filter((id) => id !== YOU && same(id) && last[id][1] < before && now[id][1] > me).sort((a, b) => now[a][1] - now[b][1]);
    if (passed.length) kit.say?.('passed_us', [passed[0]]);
    if (beaten.length) kit.say?.('we_passed', [beaten[0]]);
  }
  p.months = [...p.months, { day, places: now }].slice(-FORM_MONTHS);
  return state;
}

/** A tong's form: the last months' moves, oldest first ('up', 'steady', 'down'; 'new' when it wasn't there). */
export function formOf(state, id) {
  const marks = [...(state.pyramid.months ?? []).map((m) => m.places[id] ?? null), placesNow(state)[id] ?? null];
  const out = [];
  for (let i = 1; i < marks.length; i++) {
    const a = marks[i - 1]; const b = marks[i];
    if (!a || !b) { out.push(b ? 'new' : 'steady'); continue; }
    const better = b[0] > a[0] || (b[0] === a[0] && b[1] < a[1]);
    const worse = b[0] < a[0] || (b[0] === a[0] && b[1] > a[1]);
    out.push(better ? 'up' : worse ? 'down' : 'steady');
  }
  return out.slice(-FORM_MONTHS);
}

const divName = (d) => NAMES.divisions?.[DIVISIONS[d]?.id] ?? DIVISIONS[d]?.id ?? '';
const bare = (d) => divName(d).replace(/^The /, '');
const fillT = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
const ordinal = (n) => n + (n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th');
export { ordinal, divName };

/** The season review (proposal section 6): where we finished, what it means, who else moved, our names on the Book. One inbox note. */
function seasonReview(state, day, before, moved, up, down, stakes = []) {
  if (!Array.isArray(state.inbox)) return;
  const T = PYRAMID_TEXT.review; const r = state.rivals;
  const name = (id) => r.tongs.find((t) => t.id === id)?.name ?? id;
  const list = (ids) => ids.map(name).join(' and ');
  const v = { place: ordinal(before.place), of: before.of, from: bare(before.division), to: bare(before.division + moved) };
  const lines = [fillT(moved > 0 ? T.up : moved < 0 ? T.down : T.stay, v)];
  if (up.length && down.length) lines.push(fillT(T.movers, { from: bare(before.division), up: list(up), down: list(down) }));
  else if (up.length) lines.push(fillT(T.moversFoot, { from: bare(before.division), up: list(up) }));
  else if (down.length) lines.push(fillT(T.moversTop, { from: bare(before.division), down: list(down) }));
  const ours = new Map((state.crew ?? []).map((o) => [o.runnerId ?? o.id, o]));
  const graded = (r.book?.entries ?? []).filter((e) => ours.has(e.runnerId)).map((e) => `${ours.get(e.runnerId).handle ?? ours.get(e.runnerId).name} (${e.grade})`);
  lines.push(...stakes);
  if (graded.length) lines.push(fillT(T.book, { names: graded.join(', ') }));
  lines.push(T.next);
  state.inbox.unshift({ id: `pyramid-half-${state.pyramid.half}`, type: 'crew', day, subject: T.subject, body: lines.join(' '), blocking: false, read: false });
}

// --- Step 3 (2026-12-06): the stakes of moving (proposal section 5) ---

const handles = (ops) => ops.map((o) => o.handle ?? o.name).join(', ');

/**
 * What a settle's move does to us, once p.division is the new one. Up: the asks run higher (core/stakes.js), and a runner now paid
 * under the lowest fair share of their ask (core/loyalty.js) will want a new deal (`renewalAgain`, asked after their next job).
 * Down: the clients who call with work above the new division's level cool (STAKES.drop.trust), and a runner paid over their new
 * ask comes down a step, never under it. Nothing else: nobody is lost to the drop by rule. Returns the review's lines.
 */
export function moveStakes(state, from, moved) {
  if (!moved) return [];
  const to = state.pyramid.division;
  const crew = (state.crew ?? []).filter((o) => !o.freelance && o.condition?.injury !== 'dead');
  const v = { to: divName(to).replace(/^The /, ''), pay: Math.round(STAKES.pay * to * 100), wage: Math.round(STAKES.wage * to * 100) };
  if (moved > 0) {
    const under = crew.filter((o) => o.wage < askOf(state, o) * LOYALTY_RULES.belowShare);
    for (const o of under) o.renewalAgain = true;
    return [fillT(STAKES_TEXT.up, v), ...(under.length ? [fillT(STAKES_TEXT.upAsks, { names: handles(under) })] : [])];
  }
  const cooled = clientsAbove(to).filter((c) => adjustTrust(state, c.id, STAKES.drop.trust) !== 0);
  const eased = [];
  for (const o of crew) {
    const ask = askOf(state, o);
    if (o.wage <= ask) continue;
    o.wage = Math.max(ask, round50(o.wage * (1 - STAKES.drop.wage)));
    (o.history ??= []).push(`Day ${state.day}: wage down to ${o.wage} a week (the tong dropped to the ${v.to})`);
    eased.push(o);
  }
  const names = cooled.map((c) => c.name);
  const clients = names.length > 2 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names.join(' and ');
  return [fillT(names.length ? STAKES_TEXT.down : STAKES_TEXT.downNoClients, { ...v, clients }), ...(eased.length ? [fillT(STAKES_TEXT.downWages, { names: handles(eased) })] : [])];
}

// --- Placing a game that had no pyramid (step 2's migration uses this) ---

const RANK_DIVISION = { backroom: 0, street: 1, district: 2, city: 3, harbour: 4 };
const FAME_STEP = { elite: 1, legend: 1 };

/**
 * The division an existing tong starts in (owner: placed by rank and fame): its rank's rung, one more when two or more of
 * its runners are Elite or Legend, never the Great Houses (a place there is won).
 */
export function startDivisionFor(state, fameOf) {
  const base = RANK_DIVISION[state.rank] ?? 0; // an old save's hall rank (v105 runs before v111 drops it)
  const stars = (state.crew ?? []).filter((o) => !o.freelance && FAME_STEP[fameOf(o)]).length;
  return clamp(base + (stars >= 2 ? 1 : 0), 0, TOP - 1);
}

// --- The view (step 2): the only door the UI uses. Standing and places are shown (docs/RIVAL-TONGS.md rule 1 and 2,
// changed on purpose 2026-12-05); a runner's rating never is. ---

const GRADE_ORDER = ['S', 'A', 'B', 'C', 'D'];
/** A tong's best name on the Book: { name, grade } or null. */
function bestOnBook(state, tongId) {
  const r = state.rivals; const entries = r.book?.entries ?? [];
  if (tongId === YOU) {
    const ours = new Map((state.crew ?? []).map((o) => [o.runnerId ?? o.id, o]));
    const e = entries.filter((x) => ours.has(x.runnerId)).sort((a, b) => GRADE_ORDER.indexOf(a.grade) - GRADE_ORDER.indexOf(b.grade))[0];
    return e ? { name: ours.get(e.runnerId).handle ?? ours.get(e.runnerId).name, grade: e.grade } : null;
  }
  const cards = new Map(r.cards.filter((c) => c.tongId === tongId).map((c) => [c.runnerId ?? c.id, c]));
  const e = entries.filter((x) => cards.has(x.runnerId)).sort((a, b) => GRADE_ORDER.indexOf(a.grade) - GRADE_ORDER.indexOf(b.grade))[0];
  return e ? { name: cards.get(e.runnerId).name, grade: e.grade } : null;
}

/** The day of the next settle, and whole weeks to it. */
export function nextSettle(day) {
  const at = PYRAMID.halfDays * (Math.floor(day / PYRAMID.halfDays) + 1);
  return { day: at, weeks: Math.max(0, Math.ceil((at - day) / 7)) };
}

/**
 * City › Tongs' pyramid (owner's look, mockup round 11): every division, top first, with its size, threat and best
 * grade, and one open division's table (default ours). null without the pyramid.
 */
export function pyramidView(state, open = null) {
  if (!pyramidOn(state)) return null;
  const p = state.pyramid; const r = state.rivals;
  const us = ourPlace(state);
  const ourTable = tableOf(state, p.division);
  const settleIn = nextSettle(state.day ?? 1);
  const line = ourTable[PYRAMID.up - 1];
  const gap = us.place <= PYRAMID.up || p.division === TOP ? 0 : (line?.standing ?? 0) - (p.standing[YOU] ?? 0) + 1;
  const divisions = DIVISIONS.map((d, i) => {
    const rows = tableOf(state, i);
    const grades = rows.map((x) => bestOnBook(state, x.id)?.grade).filter(Boolean).sort((a, b) => GRADE_ORDER.indexOf(a) - GRADE_ORDER.indexOf(b));
    return { index: i, id: d.id, name: divName(i), level: d.level, count: rows.length, size: d.size, bestGrade: grades[0] ?? null, ours: i === p.division };
  });
  const o = open == null ? p.division : clamp(open, 0, TOP);
  const rows = tableOf(state, o).map((x, i, all) => {
    const t = x.you ? null : r.tongs.find((k) => k.id === x.id);
    const zone = o < TOP && i < PYRAMID.up ? 'up' : o === 0 ? (i >= all.length - PYRAMID.footFold && !x.you ? 'risk' : '') : i >= all.length - PYRAMID.down ? 'down' : '';
    return { id: x.id, name: x.you ? null : x.name, style: t?.style ?? null, you: x.you, place: i + 1, standing: x.standing, halls: x.halls, form: formOf(state, x.id), best: bestOnBook(state, x.id), zone };
  });
  return {
    half: p.half + 1, weekOfHalf: Math.min(26, Math.floor(((state.day ?? 1) - 1) % PYRAMID.halfDays / 7) + 1), weeksOfHalf: Math.round(PYRAMID.halfDays / 7),
    ours: { division: p.division, name: divName(p.division), place: us.place, of: us.of, standing: p.standing[YOU] ?? 0, gap, top: p.division === TOP },
    settleWeeks: settleIn.weeks, divisions, open: o, table: { index: o, name: divName(o), level: DIVISIONS[o].level, rows, foot: o === 0, top: o === TOP, below: p.division - o, stakes: { pay: Math.round(STAKES.pay * o * 100), wage: Math.round(STAKES.wage * o * 100) } },
    history: p.history.map((h) => ({ ...h, name: divName(h.division) })),
  };
}

/** A tong's place for its page: { division, name, place, of, standing, form } or null. */
export function tongPlace(state, tongId) {
  if (!pyramidOn(state)) return null;
  const t = state.rivals.tongs.find((k) => k.id === tongId);
  if (!t || t.status !== 'active' || t.division == null) return null;
  const rows = tableOf(state, t.division);
  const i = rows.findIndex((x) => x.id === tongId);
  return { division: t.division, name: divName(t.division), place: i + 1, of: rows.length, standing: rows[i]?.standing ?? 0, form: formOf(state, tongId) };
}
