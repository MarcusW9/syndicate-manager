// A rival's name as a possible signing (C3a; DESIGN.md 2026-11-08 "C3 designed"; proposal C.13).
// `dossierOf` builds a card's full runner on demand from a hash (never saved), `scoutTrip` sharpens
// what the player sees, `approachFor` works out what signing costs, `signCard` does it, and
// `operativeToCard` is the way back (part D). Persuasion is a pure score, never a roll: the price is
// shown and the price is paid. Nothing here moves state.rngCounter (hashRng only).

import { hashRng, pick } from './rng.js';
import { fillStatLine } from './statline.js';
import { ROLE_PROFILES, HANDLES, BADGE_COLORS } from '../data/recruitPools.js';
import { FEUD } from '../data/feuds.js';
import { RIVALS, HABIT, REACH, WATCH, SCOUT_TEXT, WATCH_TEXT, PERSUADE, HEAD_DEAL, fill } from '../data/rivals.js';
import { RECRUIT_GEAR } from '../data/gear.js';
import { loadoutOf } from './gear.js';
import { availability } from './crew.js';
import { buildWith } from './builds.js';
import { rollPotential, rollScoutError, potentialBand, primaryStat } from './development.js';
import { marketWage, round50 } from './pricing.js';
import { persuadeStep, wageStep } from './stakes.js';
import { ratingOf, cardRating, ratingWord, TIER_BONUS } from './rating.js';
import { freshRecord } from './record.js';
import { pickTraits, recruitToOperative, handlePool } from './recruits.js';
import { hallWithRoom, freeBeds } from './halls.js';
import { HOME_HALL } from '../data/halls.js';
import { crewLead } from './lead.js';
import { pyramidOn, ourPlace, formOf, YOU } from './pyramid.js';
import { isSelling, isFailing } from './houses.js';
import { levelInEffect, readOf, ageOf, changedSince, raisedRead, raisedHouseRead, houseLevel, isUnsettled, slateMark } from './reads.js';
import { rankFor, rankOf } from './rank.js';
import { suits, fitRank, starFor } from './stars.js';
import { JUDGE, byTable } from '../data/jobStats.js';
import { scoutCut, fixerPrice } from './seats.js';
import { bookRank } from './book.js';
import { NAMES } from '../config/names.js';
import { moveCash, money } from './money.js';
import { copyState } from './copy.js';

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const STAT_KEYS = ['combat', 'stealth', 'tech', 'social', 'piloting', 'medical', 'cool', 'endurance'];
const slug = (name) => name.toLowerCase().replace(/&/g, '').replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
const tongOf = (r, id) => (r?.tongs ?? []).find((t) => t.id === id) ?? null;

/** A card by its id or by the slug of its name (the view's id, which has no digits). */
export function findCard(state, ref) {
  const cards = state.rivals?.cards ?? [];
  return cards.find((c) => c.id === ref) ?? cards.find((c) => slug(c.name) === ref) ?? null;
}
export const cardSlug = (card) => slug(card.name);

/** The tier a card signs as, from its rating (a rookie, a pro or a veteran). */
export const tierForRating = (rating) => (rating < 30 ? 'rookie' : rating < 55 ? 'pro' : 'veteran');

// What a card's name already carries: standing, fame and a record, capped at Respected so nobody
// is signed as Elite (fame and a Legend are earned here), unless the card's rating needs more (careerOf).
// The rating's other parts then fit it.
const CAREER_STANDING = { unknown: 5, known: 25, respected: 50, elite: 90 };
const CAREER_FAME = ['unknown', 'known', 'respected', 'elite'];
const careerAt = (card, fame) => {
  const jobs = clamp(Math.min((card.age - 18) * 4, Math.round(cardRating(card) * 1.5)), 0, 120); // a low rating can't carry a long record
  return { fame, standing: CAREER_STANDING[fame] ?? 5, record: { ...freshRecord(), jobs, clean: Math.round(jobs * 0.6), wins: Math.round(jobs * 0.8) } };
};
/**
 * A card's career as a runner: its fame (an elite card comes over as respected), unless no runner at that fame can carry the
 * card's rating. The city pyramid (2026-12-05) draws names strong enough that some can't (a young Great House name, or one
 * above about 81), so their fame steps up until one fits, Renowned at most; every name that fitted before is unchanged.
 */
function careerOf(card) {
  const first = card.fame === 'elite' ? 'respected' : card.fame;
  for (let i = Math.max(0, CAREER_FAME.indexOf(first)); i < CAREER_FAME.length; i++) {
    const career = careerAt(card, CAREER_FAME[i]);
    if (fitOf(card, career).diff <= 1) return career;
  }
  return careerAt(card, 'elite');
}

/**
 * fitOf's answers, kept (2026-12-09, the slow-tests pass: the search was a quarter of a week of the city). The search reads only
 * the role, the rating, and the career's fame, standing and record, so those are the key; the answer is frozen, and its callers
 * copy what they keep (statsFor). Bounded: cleared when it grows past FIT_KEEP.
 */
const FIT_KEEP = 20000;
const fitKept = new Map();
function fitOf(card, career) {
  const rec = career.record ?? {};
  const key = `${card.role}|${cardRating(card)}|${career.fame}|${career.standing}|${rec.jobs}|${rec.clean}|${rec.wins}|${rec.milestones?.length ?? 0}|${rec.highlights?.length ?? 0}`;
  let kept = fitKept.get(key);
  if (!kept) {
    if (fitKept.size >= FIT_KEEP) fitKept.clear();
    kept = searchFit(card, career);
    for (const st of kept.fits) Object.freeze(st);
    Object.freeze(kept.best.stats); Object.freeze(kept.best); Object.freeze(kept.fits); Object.freeze(kept);
    fitKept.set(key, kept);
  }
  return kept;
}

/** The search itself: every main, high and low the role's three can take, rated as a runner of this career. */
function searchFit(card, career) {
  const tier = tierForRating(cardRating(card));
  const profile = ROLE_PROFILES[card.role];
  const [sec1, sec2] = profile.secondary;
  const probe = { role: card.role, tier, fame: career.fame, standing: career.standing, record: career.record };
  const fits = [];
  let best = null;
  for (let main = 4; main <= 20; main++) {
    for (let high = 3; high <= main; high++) {
      for (const low of [high, high - 1]) {
        if (low < 1) continue;
        const stats = {};
        for (const k of STAT_KEYS) stats[k] = 2;
        stats[profile.primary] = main; stats[sec1] = high; stats[sec2] = low;
        const diff = Math.abs(ratingOf({ ...probe, stats }) - cardRating(card));
        if (!best || diff < best.diff) best = { diff, stats };
        if (diff <= 1) fits.push(stats);
      }
    }
  }
  return { fits, best, diff: best.diff };
}

/** The stats a card would have as a runner, fitted so ratingOf matches the card's rating within a point or two. */
function statsFor(card, career, rng, seed) {
  const profile = ROLE_PROFILES[card.role];
  const [sec1, sec2] = profile.secondary;
  const { fits, best } = fitOf(card, career);
  const draw = rng(); // drawn once, whichever set it picks, so the handle and the face never move
  let stats = { ...(fits.length ? fits[Math.floor(draw * fits.length)] : best.stats) };
  if (!suits(card, stats)) { // ranks (2026-12-31): a chosen name is S-rank, everyone else A at most, by another set that fits as well when there is one
    const right = fits.filter((s) => suits(card, s));
    if (right.length) stats = { ...right[Math.floor(draw * right.length)] };
  }
  // The stats outside the role's own: low, never above the second-best one. Endurance (save v61) draws
  // from its own hash when it is one of them, so the card's other stats and handle stay as they were.
  const cap = Math.min(8, stats[sec2]);
  const low = (r) => clamp(2 + Math.floor(r() * (cap - 1)), 1, cap);
  for (const k of STAT_KEYS) if (k !== 'endurance' && ![profile.primary, sec1, sec2].includes(k)) stats[k] = low(rng);
  if (![profile.primary, sec1, sec2].includes('endurance')) stats.endurance = low(hashRng(seed, 'dossier-endurance', card.id));
  return fitRank(card, stats);
}

/**
 * How wrong the read of this name's ceiling is, by how many trips have been made and how sharp the scout who made the last good one was
 * (Judgement, 2026-12-02; data/jobStats.js JUDGE.scout: each step it gives takes 1 off the error's size).
 */
export function scoutErrorAt(state, card, level) {
  const full = rollScoutError(hashRng(state.seed, 'scout-error', card.id));
  const err = level >= RIVALS.scoutMax ? 0 : level === 2 ? clamp(full, -1, 1) : full;
  const sharp = Math.max(byTable(JUDGE.scout, readOf(state, card)?.judgement ?? 0), scoutCut(state)); // the trip's scout, or the back room's Scout
  return Math.sign(err) * Math.max(0, Math.abs(err) - sharp) || 0; // never -0
}
/** The level of our read of a name in effect today, 0 to 3 (it falls with time and with change: core/reads.js). */
export const scoutLevel = (state, card) => levelInEffect(state, card);

/**
 * A rank can ask for a point or two more or less than the card's rating does (fitRank). Their name on the street makes up the difference:
 * the career's standing, then its jobs, moved until the rating is back within a point. Returns the career, the same one when it already fits.
 */
function balance(card, full) {
  const rated = (career) => ratingOf({ role: full.role, tier: full.quality, stats: full.stats, ...career });
  const want = cardRating(card); let { career } = full;
  for (let i = 0; i < 60 && Math.abs(rated(career) - want) > 1; i++) {
    const up = rated(career) < want; const { standing, record } = career;
    if (up ? standing < 100 : standing > 0) career = { ...career, standing: clamp(standing + (up ? 5 : -5), 0, 100) };
    else if (!up && record.jobs > 0) { const jobs = Math.max(0, record.jobs - 5); career = { ...career, record: { ...record, jobs, clean: Math.round(jobs * 0.6), wins: Math.round(jobs * 0.8) } }; }
    else break;
  }
  return career;
}

/** The full runner for a card: same card, same runner, every time. Not saved. Recruit-shaped, so signing reuses recruitToOperative. */
export function dossierOf(state, card) {
  const rng = hashRng(state.seed, 'dossier', card.id);
  const career = careerOf(card);
  const tier = tierForRating(cardRating(card));
  const stats = statsFor(card, career, rng, state.seed);
  const handle = pick(rng, handlePool(state) ?? HANDLES);
  const district = NAMES.districtsInText?.[card.home] ?? NAMES.districtsInText?.oldTown;
  const tong = tongOf(state.rivals, card.tongId);
  const potential = rollPotential(hashRng(state.seed, 'dossier-pot', card.id), stats, tier, card.role);
  const full = fillStatLine({
    id: `x${card.id}`, name: card.name, handle, age: card.age, role: card.role, stats, quality: tier, potential,
    traits: pickTraits(hashRng(state.seed, 'dossier-traits', card.id)),
    color: pick(rng, BADGE_COLORS), culture: 'rival',
    origin: `Came up round ${district}${tong ? `, last with ${tong.name}` : ', between tongs'}.`, bio: '',
    wage: marketWage({ role: card.role, stats }), haggled: true, brings: [],
    scoutError: 0, career,
  }, hashRng(state.seed, 'dossier-statline', card.id));
  const fitted = fitRank(card, full.stats);
  return { ...full, stats: fitted, career: balance(card, { ...full, stats: fitted }), potential: Object.fromEntries(Object.entries(full.potential).map(([k, n]) => [k, Math.max(n, fitted[k] ?? 0)])) }; // a ceiling never under the stat
}

/** A name's rank (core/rank.js), only once we have scouted them: their read shows their true stats, so the letter is exact. Else null. */
export const scoutRank = (state, card) => (!card || levelInEffect(state, card) < 1 ? null : rankFor(dossierOf(state, card).stats));

// --- Scouting ---

export const SCOUT_DAYS = 2;

/** One scout trip's roll: a hash at the side-task difficulty on the scout's social stat. Mutates the (cloned) state; true on a good trip. */
function applyScout(state, card, op) {
  const level = scoutLevel(state, card);
  const roll = 1 + Math.floor(hashRng(state.seed, 'scout-trip', card.id, level, state.day)() * 20);
  const ok = roll + (op.stats.social ?? 0) >= 10 + 6; // SIDE_DIFFICULTY (core/sidetasks.js)
  const r = state.rivals;
  r.scouted = { ...(r.scouted ?? {}) };
  if (ok) r.scouted[card.id] = raisedRead(state, card, op);
  r.lastScout = { cardId: card.id, ok, day: state.day };
  return ok;
}

/**
 * One scout trip by `opId` on a name, at once (what the two-day side task does when the scout is back;
 * kept for tests and tools). A success raises the level (to 3); a failure tells them nothing.
 * `state.rivals.lastScout` says how it went. Returns the new state, or prev.
 */
export function scoutTrip(prev, ref, opId) {
  const card = findCard(prev, ref);
  const op = prev.crew.find((o) => o.id === opId);
  if (!card || !op || scoutLevel(prev, card) >= RIVALS.scoutMax) return prev;
  const state = copyState(prev);
  applyScout(state, findCard(state, ref), state.crew.find((o) => o.id === opId));
  return state;
}

/** A scout trip under way on a name: who is out, and which day of the trip it is ({ handle, day, of }); null when nobody is. */
export function scoutProgress(state, ref) {
  const card = findCard(state, ref);
  const out = card && (state.sideOut ?? []).find((s) => s.scout === card.id);
  if (!out) return null;
  const op = state.crew.find((o) => o.id === out.crewIds?.[0]);
  const day = Math.min(SCOUT_DAYS, Math.max(1, state.day - (out.returnDay - SCOUT_DAYS) + 1));
  return { handle: op?.handle ?? 'Someone', day, of: SCOUT_DAYS };
}

/**
 * Send someone to watch a name for two days: a side task (the scout is away, `state.sideOut` carries it,
 * and core/sidetasks.js hands it to `resolveScout` when they're back). One scout per name at a time.
 */
export function sendScout(prev, ref, opId) {
  const card = findCard(prev, ref);
  const op = prev.crew.find((o) => o.id === opId);
  if (!card || !op || op.freelance || !availability(prev, op).ok || scoutLevel(prev, card) >= RIVALS.scoutMax) return prev;
  if ((prev.sideOut ?? []).some((s) => s.scout === card.id)) return prev;
  const state = copyState(prev);
  const returnDay = state.day + SCOUT_DAYS;
  state.crew.find((o) => o.id === opId).condition.awayUntil = returnDay;
  state.sideOut = [...(state.sideOut ?? []), { taskId: 'scout', scout: card.id, scoutName: card.name, crewIds: [opId], returnDay }];
  state.inbox.unshift({ id: `scout-sent-${card.id}-${state.day}`, type: 'scouting', day: state.day, subject: fill(SCOUT_TEXT.sent.subject, { op: op.handle, name: card.name }), body: fill(SCOUT_TEXT.sent.body, { op: op.handle, name: card.name }), blocking: false, read: true });
  return state;
}

/** A scout is back (core/sidetasks.js returnSideTasks): the trip's result, and a message. Mutates the (cloned) state. */
export function resolveScout(state, entry) {
  const op = state.crew.find((o) => o.id === entry.crewIds[0]);
  const card = findCard(state, entry.scout);
  if (!op) return;
  const v = { op: op.handle, name: card?.name ?? entry.scoutName ?? 'that name' };
  let key = 'gone';
  if (card) key = applyScout(state, card, op) ? 'ok' : 'miss';
  state.inbox.unshift({ id: `scout-back-${entry.scout}-${state.day}`, type: 'scouting', day: state.day, subject: fill(SCOUT_TEXT[key].subject, v), body: fill(SCOUT_TEXT[key].body, v), blocking: false, read: false });
}

// --- Watching a tong (E3) ---

export const WATCH_DAYS = WATCH.days;
const tongRef = (state, ref) => (state.rivals?.tongs ?? []).find((t) => t.id === ref && t.status === 'active') ?? null;
/** A tong still in business, as { id, name }: what a screen needs to link to its page. */
export const tongLink = (state, id) => { const t = tongRef(state, id); return t && { id: t.id, name: t.name }; };

/** One trip to watch a tong: its own hash key 'house-trip', the same difficulty as a name. Mutates the (cloned) state; true on a good trip. */
function applyWatch(state, tong, op) {
  const level = houseLevel(state, tong.id);
  const roll = 1 + Math.floor(hashRng(state.seed, 'house-trip', tong.id, level, state.day)() * 20);
  const ok = roll + (op.stats.social ?? 0) >= 10 + 6; // SIDE_DIFFICULTY (core/sidetasks.js)
  if (ok) state.rivals.houseRead = { ...(state.rivals.houseRead ?? {}), [tong.id]: raisedHouseRead(state, tong.id) };
  return ok;
}

/** Send someone to watch a tong for three days (a side task; core/sidetasks.js hands it to `resolveWatch` when they are back). One at a time per tong. */
export function sendWatch(prev, tongId, opId) {
  const tong = tongRef(prev, tongId);
  const op = prev.crew.find((o) => o.id === opId);
  if (!tong || !op || op.freelance || !availability(prev, op).ok || houseLevel(prev, tong.id) >= WATCH.houseMax) return prev;
  if ((prev.sideOut ?? []).some((s) => s.house === tong.id)) return prev;
  const state = copyState(prev);
  const returnDay = state.day + WATCH_DAYS;
  state.crew.find((o) => o.id === opId).condition.awayUntil = returnDay;
  state.sideOut = [...(state.sideOut ?? []), { taskId: 'house', house: tong.id, houseName: tong.name, crewIds: [opId], returnDay }];
  state.inbox.unshift({ id: `watch-sent-${tong.id}-${state.day}`, type: 'scouting', day: state.day, subject: fill(WATCH_TEXT.sent.subject, { op: op.handle, name: tong.name }), body: fill(WATCH_TEXT.sent.body, { op: op.handle, name: tong.name }), blocking: false, read: true });
  return state;
}

/** A watcher is back: the trip's result and a message. Mutates the (cloned) state. */
export function resolveWatch(state, entry) {
  const op = state.crew.find((o) => o.id === entry.crewIds[0]);
  const tong = tongRef(state, entry.house);
  if (!op) return;
  const v = { op: op.handle, name: tong?.name ?? entry.houseName ?? 'that tong' };
  const key = tong ? (applyWatch(state, tong, op) ? 'ok' : 'miss') : 'gone';
  state.inbox.unshift({ id: `watch-back-${entry.house}-${state.day}`, type: 'scouting', day: state.day, subject: fill(WATCH_TEXT[key].subject, v), body: fill(WATCH_TEXT[key].body, v), blocking: false, read: false });
}

/** What the player may see of a name at the level scouted: keys and values only (never more than the level allows). */
export function readFor(state, card) {
  const level = scoutLevel(state, card);
  const d = dossierOf(state, card);
  const tong = tongOf(state.rivals, card.tongId);
  const from = tongOf(state.rivals, card.fromTong);
  const read = readOf(state, card);
  const out = { id: slug(card.name), name: card.name, role: card.role, fame: card.fame, word: ratingWord(cardRating(card), card), home: card.home, tong: tong?.name ?? null, from: from?.name ?? null, head: !!tong && tong.headId === card.id, level: ['none', 'seen', 'sharper', 'full'][level], stats: null, potential: null, traits: null };
  out.note = null;
  // E3: how old our read is (a word), whether they have changed since we looked, whether the house has told us they are unsettled, and the slate against what we saw.
  out.age = ageOf(state, read); out.changed = changedSince(card, read); out.unsettled = isUnsettled(state, card);
  out.slate = slateMark(state, card, bookRank(state, card.runnerId ?? card.id));
  out.scout = scoutRank(state, card); // their rank, D to S, only once scouted
  if (level >= 1) {
    const house = tong ?? from;
    out.note = house?.habit === 'workshop' || house?.habit === 'oldhouse' ? house.habit : null; // E1: what a watched name's house says about them
    out.stats = { ...d.stats };
    if (level >= 2) out.traits = [...(d.traits ?? [])]; // 'sharper' and up: their born traits (same ones they would sign with)
    out.potential = potentialBand({ ...d, scoutError: scoutErrorAt(state, card, level) });
  }
  return out;
}

// --- Persuasion, buyout, price ---

const bills = (state) => state.crew.reduce((n, o) => n + (o.freelance ? 0 : o.wage), 0) + (state.rent ?? 0);

/**
 * Momentum (2026-12-09): a tong going up. Our place on our table (the top two go up at the settle) and the table's rising
 * months lately. 0 without the pyramid.
 */
export function momentumOf(state) {
  if (!pyramidOn(state)) return 0;
  const M = PERSUADE.momentum;
  const place = M.place[ourPlace(state).place - 1] ?? 0;
  const ups = formOf(state, YOU).slice(-M.formMonths).filter((f) => f === 'up').length;
  return Math.min(M.cap, place + M.up * ups);
}

/**
 * What the halls offer (2026-12-09): each kind of room built in the tong, more when it is in the hall of the name's own
 * district. Counts what is in the halls, not how many there are. { points, home } (home: their district's hall helped).
 */
export function roomsFor(state, home) {
  const R = PERSUADE.rooms;
  const kinds = new Map(); // kind -> built in their home district's hall
  // Rooms are slots since save v117; the extra bunks (the old bunk room) still count as the 'bunks' kind.
  for (const h of state.halls ?? []) for (const k of [...(h.rooms ?? []).map((r) => r.kind), ...(h.extraBeds ? ['bunks'] : [])]) if (R.kinds.includes(k)) kinds.set(k, kinds.get(k) || h.district === home);
  const homeKinds = [...kinds.values()].filter(Boolean).length;
  return { points: Math.min(R.cap, R.any * (kinds.size - homeKinds) + R.home * homeKinds), home: homeKinds > 0 };
}

/**
 * How persuasive the tong is to this name, 0-100 (hidden: the screen shows words and the price): our division and
 * momentum, what our halls have in them, Legends and Elites on the crew, a leader, a free bed (in their district best)
 * and cash to cover it, less what a good name asks of us. The premium is what they want over the market wage.
 * (2026-12-09: the rank's part, 7.5 a hall rung, went; momentum and rooms took its place.)
 */
export function persuasion(state, card) {
  const crew = state.crew.filter((o) => !o.freelance && o.condition?.injury !== 'dead');
  const stars = crew.filter((o) => o.fame === 'legend' || o.fame === 'elite').length;
  const lead = crewLead(crew) ? 10 : 0;
  const bed = freeBeds(state, card.home) > 0 ? 16 : hallWithRoom(state) ? 6 : 0;
  const d = dossierOf(state, card);
  const tong = tongOf(state.rivals, card.tongId);
  const needed = round50(d.wage) + (tong ? buyoutFeeFor(state, card, d) : 0);
  const spare = state.cash - needed - 4 * bills(state);
  const cash = clamp(Math.round(20 * (state.cash - needed) / Math.max(1, 4 * bills(state) + 1)) , 0, 20);
  // The city pyramid (step 3): a step a division we stand in, less one for each division their house stands above ours.
  const division = persuadeStep(state, tong?.division ?? null);
  const rooms = roomsFor(state, card.home);
  const momentum = momentumOf(state);
  // Respect between them and one of our runners (core/feuds.js, 2026-12-22): a name who thinks well of us is easier to sign.
  const respect = (state.feuds?.pairs ?? []).some((p) => p.kind === 'respect' && p.rivalId === (card.runnerId ?? card.id) && crew.some((o) => o.id === p.opId)) ? FEUD.persuasion : 0;
  const parts = { stars: Math.min(3, stars) * 8, lead, bed, cash: spare >= 0 ? 20 : cash, ...(division ? { division } : {}), ...(momentum ? { momentum } : {}), ...(respect ? { respect } : {}), ...(rooms.points ? { rooms: rooms.points } : {}) };
  const score = clamp(Math.round(Object.values(parts).reduce((n, v) => n + v, 0) - 0.3 * cardRating(card)), 0, 100);
  let premium = Math.round(RIVALS.premiumMax * (1 - score / 100) * 100) / 100;
  if (tong?.habit === 'oldhouse') premium = Math.min(RIVALS.premiumMax, Math.round((premium + HABIT.oldHousePremium) * 100) / 100); // E1: an old house's names ask more to be convinced
  if (tong && tong.headId === card.id) premium = Math.round((premium + HEAD_DEAL.premium) * 100) / 100; // a failing house's head asks more, past the usual cap (2026-12-09)
  if (isUnsettled(state, card)) premium = Math.max(0, Math.round((premium - WATCH.unsettledPremium) * 100) / 100); // E3: an unsettled name, which we know only after watching their house to level 2, asks less (after the old house's extra, then the cap)
  return { score, premium, parts, homeRoom: rooms.home };
}

/** The parts of persuasion worth naming on the signing read, biggest first: keys of PERSUADE_TEXT.parts. */
export function persuasionHelps(p) {
  return Object.entries(p.parts).filter(([, v]) => v >= PERSUADE.helps).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .map(([k]) => (k === 'rooms' && p.homeRoom ? 'homeRoom' : k));
}

/** A head we may approach: their house is selling or broken (owner, 2026-12-09). Any other head: never. */
export const headInReach = (state, card) => { const t = tongOf(state.rivals, card.tongId); return !!t && t.headId === card.id && isFailing(state.rivals, t); };

function buyoutFeeFor(state, card, d) {
  const tong = tongOf(state.rivals, card.tongId);
  if (!tong || (card.id === tong.headId && !headInReach(state, card))) return 0;
  const head = card.id === tong.headId ? HEAD_DEAL.buyout : 1; // a failing house's head: the buyout times HEAD_DEAL.buyout
  return fixerPrice(state, round50(head * buyoutAmount(tong, d.wage, isSelling(state.rivals, tong), isUnsettled(state, card)))); // the back room's Fixer haggles (ours only)
}

/** The buyout between us and a tong for a runner on this wage, either way round (part D3): the tong's wealth and regard set it. */
export function buyoutAmount(tong, wage, selling = false, unsettled = false) {
  const B = RIVALS.buyout;
  const rich = Math.min(B.richCap, Math.floor(tong.wealth / B.richStep) * B.richPer);
  const regard = tong.regard ?? 0;
  const mood = regard <= RIVALS.regard.cold ? B.cold : regard >= RIVALS.regard.warm ? B.warm : 1;
  return round50(wage * B.weeks * (1 + rich) * mood * (tong.habit === 'boutique' ? HABIT.buyoutBoutique : 1) * (selling ? REACH.sellBuyout : 1) * (unsettled ? WATCH.unsettledBuyout : 1)); // E1: a short table's names cost more; E2: a house that is selling asks less; E3: an unsettled name (only when we know, and only for us) x0.85, last
}

/** The buyout owed to the tong a name is in; 0 for a free name; null for a head (never approachable). */
export function buyoutFor(state, card) {
  const tong = tongOf(state.rivals, card.tongId);
  if (tong && card.id === tong.headId && !headInReach(state, card)) return null;
  return tong ? buyoutFeeFor(state, card, dossierOf(state, card)) : 0;
}

/**
 * What signing this name would take: { ok, reason, wage (with the premium), base (market), premium, fee
 * (the signing fee, a week's wage), buyout, total, shown (the wage the screen shows at this scouting
 * level: a ±25% guess before any trip) }. reason: 'head' | 'no_bed' | 'no_cash' | 'not_yet' | 'gone'.
 */
export function approachFor(state, ref) {
  const card = findCard(state, ref);
  if (!card) return { ok: false, reason: 'gone' };
  const buyout = buyoutFor(state, card);
  if (buyout == null) return { ok: false, reason: 'head' };
  const d = dossierOf(state, card);
  const p = persuasion(state, card);
  const wage = round50(d.wage * wageStep(state) * (1 + p.premium)); // the city pyramid: asks run a step higher a division
  const guess = 1 + (hashRng(state.seed, 'wage-guess', card.id)() * 0.5 - 0.25);
  const shown = scoutLevel(state, card) >= 2 ? wage : round50(wage * guess);
  const out = { base: d.wage, premium: p.premium, wage, fee: wage, buyout, total: wage + buyout, shown, ok: true, reason: null };
  if (!hallWithRoom(state)) return { ...out, ok: false, reason: 'no_bed' };
  if (state.cash < out.total) return { ...out, ok: false, reason: 'no_cash' };
  if (p.score < RIVALS.notYet) return { ...out, ok: false, reason: 'not_yet' };
  return out;
}

// --- Signing and leaving ---

/** The runner a card becomes (C.3): the dossier's stats and potential, the read it was signed on, the career it carries. */
export function cardToOperative(state, card, { wage, level = scoutLevel(state, card) } = {}) {
  const d = dossierOf(state, card);
  const r = { ...d, wage: wage ?? d.wage, scoutError: scoutErrorAt(state, card, level), scoutReport: '' };
  delete r.career;
  // E1: a workshop's name brings one piece of standard-tier kit (which, a hash of the card; nothing if the role has none).
  const kits = tongOf(state.rivals, card.tongId)?.habit === 'workshop' ? (RECRUIT_GEAR[card.role] ?? []).map(([, type]) => type) : [];
  const kit = kits.length ? [kits[Math.floor(hashRng(state.seed, 'workshop-kit', card.id)() * kits.length)]] : [];
  const op = recruitToOperative(r, {
    condition: { fatigue: 0, morale: 60, neuralLoad: 0, burnout: 0, injury: 'healthy', injuryDays: 0 },
    history: [`Day ${state.day}: joined the crew`],
    ...(kit.length ? { gear: loadoutOf(state, kit) } : {}),
  });
  if (card.xp > op.xp) op.xp = card.xp; // one of ours, back again: their level never goes down (v163)
  op.fame = d.career.fame; op.standing = d.career.standing; op.record = d.career.record;
  op.runnerId = card.runnerId ?? card.id; // the same person, whichever side of the door they are on (v59)
  const shown = state.feuds?.shown?.[op.runnerId]; if (shown) op.build = buildWith(shown); // the ability they used on a roof comes with them (2026-12-31)
  return op;
}

/** A runner as a card (part D: someone leaving): the same rating within a point or two. */
export function operativeToCard(state, op) {
  const rating = ratingOf(op);
  const star = starFor(op);
  return { id: `op:${op.id}`, name: op.name, tongId: null, home: op.hall ?? HOME_HALL, role: op.role, rating, ...(star ? { star } : {}), age: op.age, peak: clamp(rating + 8, rating, 95), form: 0, fame: op.fame ?? 'unknown', since: state.day, ...(op.xp ? { xp: op.xp } : {}), runnerId: op.runnerId ?? op.id, formerOf: null };
}

/**
 * Sign a name: pay the signing fee and any buyout (the buyout goes to the tong), put them in a bed, take
 * them off the cards, and cool the tong's regard for a poach. Returns the new state, or prev if it can't be done.
 */
export function signCard(prev, ref) {
  const a = approachFor(prev, ref);
  if (!a.ok) return prev;
  const state = copyState(prev);
  const card = findCard(state, ref);
  const tong = tongOf(state.rivals, card.tongId);
  moveCash(state, -a.total, `Signed ${card.handle ?? 'a name'} from another tong`);
  const op = cardToOperative(state, card, { wage: a.wage });
  op.hall = hallWithRoom(state) ?? HOME_HALL;
  state.crew.push(op);
  const r = state.rivals;
  r.cards = r.cards.filter((c) => c.id !== card.id);
  if (r.offer?.cardId === card.id) r.offer = null;
  if (tong) {
    tong.wealth += a.buyout;
    tong.regard = clamp((tong.regard ?? 0) + RIVALS.regard.poach, RIVALS.regard.min, RIVALS.regard.max);
    if (tong.headId === card.id) { // a failing house's head: the best name left takes over at once, and the street talks
      tong.headId = r.cards.filter((c) => c.tongId === tong.id).sort((x, y) => cardRating(y) - cardRating(x) || (x.id < y.id ? -1 : 1))[0]?.id ?? null;
      r.word.push({ day: state.day, kind: 'head_signed', refs: [tong.id] });
    }
  }
  state.inbox.unshift({
    id: `signed-${card.id}-${state.day}`, type: 'crew', day: state.day,
    subject: `${op.handle} joins the crew`,
    body: `${op.name} signed for ${money(a.wage)} a week${a.premium > 0 ? ' (a bit more than their worth, to be convinced)' : ''}. Signing fee ${money(a.fee)}${a.buyout ? `, and ${money(a.buyout)} to ${tong.name} for letting them go` : ''}.`,
    blocking: false, read: false,
  });
  return state;
}
