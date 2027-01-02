// Runners and other tongs' runners (drafts/PROPOSAL-rooftops.md, slice 1; DESIGN.md 2026-12-22). Off screen they talk: needle or
// respect, a moment about every fortnight. Needle that goes on, or a bad meeting on a job, leaves unfinished business, and a week or
// two later one of them asks for a roof: a message, and the player's choice. The fight is core/roofduel.js (slice 2), settled at the
// answer and kept on the message (payload.duel) for ui/roofduel.js to play. Nobody dies on a roof: a loss is a light wound at worst. Never touches heat, halls, pay, the table or the Book.
//
// ISOLATION: hashRng only, so no other roll moves. Rivals are kept by `runnerId`, which survives a change of tong.
// State (save v144): state.feuds = { pairs: [{ id, opId, rivalId, kind: 'needle'|'unfinished'|'respect'|'rivalry', why, by: 'ours'|
// 'theirs', since, last, n (needle so far), due (the day someone asks), proven (respect won on a roof; it lasts) }], asked, done: [pair ids that
// had their last round: these two are never drawn together again], shown: { rival's id: the ability they used on a roof (save v162) }, teamAsked: the day of the last duel between tongs (core/tongduel.js, save v164) }.
// Message kind 'rooftop'. Pure logic.

import { FEUD, FEUD_TEXT, fill } from '../data/feuds.js';
import { HOME_HALL } from '../data/halls.js';
import { RIVALS } from '../data/rivals.js';
import { hashRng } from './rng.js';
import { availability, isAway, setInjury } from './crew.js';
import { addLoyalty } from './loyalty.js';
import { bookRank } from './book.js';
import { cardRating, ratingOf } from './rating.js';
import { clampStanding, standingOf } from './fame.js';
import { copyState } from './copy.js';
import { dossierOf, scoutLevel } from './dossier.js';
import { duelOdds, playDuel, rivalAbility, rivalFighter, roofAbilities } from './roofduel.js';
import { XP, growAway } from './development.js';
import { trainerRate } from './seats.js';
import { moveCash, money } from './money.js';

const DAYS_PER_SEASON = 364;
export const newFeuds = () => ({ pairs: [], asked: 0, done: [], shown: {}, teamAsked: 0 });
const idOf = (card) => card.runnerId ?? card.id;
const roll = (state, ...key) => hashRng(state.seed ?? 0, 'feud', ...key)();
const within = (state, [lo, hi], ...key) => lo + Math.floor(roll(state, ...key) * (hi - lo + 1));
const ours = (state) => state.crew.filter((o) => !o.freelance && o.condition.injury !== 'dead');
const cardOf = (state, rivalId) => (state.rivals?.cards ?? []).find((c) => idOf(c) === rivalId) ?? null;
const hot = (who) => (who?.traits ?? []).includes('hothead');
const isLive = (p) => p.kind === 'needle' || p.kind === 'unfinished' || (p.kind === 'respect' && !p.proven);
const openAsk = (state, p) => state.inbox.find((m) => m.kind === 'rooftop' && !m.resolved && m.payload.pairId === p.id) ?? null;

/** Both people behind a pair, or null when one has gone (left, died, retired, or signed with us). */
export function peopleOf(state, p) {
  const op = ours(state).find((o) => o.id === p.opId);
  const card = cardOf(state, p.rivalId);
  return op && card ? { op, card, tong: state.rivals.tongs.find((t) => t.id === card.tongId) ?? null } : null;
}

/** The fight kept on an answered challenge, for the screen (ui/roofduel.js): { duel, op, card, rival (dossierOf), ours, theirs (who could stand at the wall, up to 4 a side) }, or null once either of them is gone. */
export function duelFor(state, m) {
  const duel = m?.payload?.duel; if (!duel) return null;
  const op = state.crew.find((o) => o.id === duel.opId); const card = state.rivals.cards.find((c) => c.id === duel.cardId);
  if (!op || !card) return null;
  const ours = state.crew.filter((o) => o.id !== op.id && !o.freelance && !isAway(state, o) && !o.condition.patched && ['healthy', 'light'].includes(o.condition.injury)).slice(0, 4);
  const theirs = state.rivals.cards.filter((c) => c.tongId && c.tongId === card.tongId && c.id !== card.id).slice(0, 4).map((c) => dossierOf(state, c));
  return { duel, op, card, rival: dossierOf(state, card), ours, theirs };
}

const varsOf = ({ op, card, tong }) => ({ runner: op.handle, rival: card.name, tong: tong?.name ?? 'no tong' });
const drop = (state, p) => { state.feuds.pairs = state.feuds.pairs.filter((x) => x !== p); };
const outOnWork = (state, op) => isAway(state, op) || !!state.activeMission?.crewIds?.includes(op.id);

/** Can they go tonight? { ok, reason }. A light wound is no bar: they know the odds. */
export function readyFor(state, op) {
  if (outOnWork(state, op)) return { ok: false, reason: `${op.handle} is away. This can wait until they are back.` };
  const a = availability(state, op);
  return a.ok ? { ok: true, reason: '' } : { ok: false, reason: `Not today: ${a.reason}. This can wait until they are ready.` };
}

/** Talk for The Word, unless the same was said of the same runner in the last four weeks (as core/rivals.js say). */
function say(state, kind, card, op) {
  const w = state.rivals.word;
  if (w.some((x) => x.kind === kind && x.refs[0] === card.id && state.day - x.day < RIVALS.wordWeeks * 7)) return;
  w.push({ day: state.day, kind, refs: [card.id, `ours:${op.id}`] });
}

/** The pair for these two, made or moved on. With no room, the oldest needle or unproven respect gives way. */
function setPair(state, op, card, change) {
  const f = state.feuds;
  let p = f.pairs.find((x) => x.opId === op.id && x.rivalId === idOf(card));
  if (!p) {
    const live = f.pairs.filter(isLive);
    if (live.length >= FEUD.livePairs) {
      const out = live.filter((x) => x.kind !== 'unfinished').sort((a, b) => a.last - b.last)[0];
      if (!out) return null; // three matters open already: this one is let go
      drop(state, out);
    }
    p = { id: `${op.id}~${idOf(card)}`, opId: op.id, rivalId: idOf(card), since: state.day, n: 0 };
    f.pairs.push(p);
  }
  Object.assign(p, change, { last: state.day });
  return p;
}
const dueIn = (state, p, range = FEUD.dueDays) => state.day + within(state, range, 'due', p.id, state.day);

/**
 * A job that met another tong's runner (core/rivals.js noteRivalEncounter): a split that held is respect; anything else leaves
 * unfinished business, ours to settle if they turned us down or beat us to it, theirs if we won or walked away. Mutates.
 */
export function noteJobMeeting(state, am) {
  if (!state.feuds || !am.rival?.name) return null;
  const e = (am.events ?? []).find((x) => x.crisis === 'twist_rival_crew' && x.choiceId);
  const card = state.rivals.cards.find((c) => c.name === am.rival.name && c.tongId === am.rival.tongId);
  if (!e || !card) return null;
  const over = (op) => state.feuds.done?.includes(`${op.id}~${idOf(card)}`);
  const crew = ours(state).filter((o) => am.crewIds.includes(o.id) && !(am.missing ?? []).some((m) => m.id === o.id));
  if (!crew.length) return null;
  const op = crew.find((o) => o.id === e.actor?.id) ?? crew[Math.floor(roll(state, 'who', am.jobId) * crew.length)];
  if (over(op)) return null; // they had their last round, and both know it
  const had = state.feuds.pairs.find((p) => p.opId === op.id && p.rivalId === idOf(card));
  if (e.choiceId === 'deal' && e.success) return had && had.kind !== 'needle' ? had : setPair(state, op, card, { kind: 'respect', why: 'deal', by: 'ours', due: null });
  const why = { deal: 'split', race: e.success ? 'raceWon' : 'raceLost', abort: 'walked' }[e.choiceId];
  if (!why || had?.proven || had?.kind === 'rivalry') return had ?? null; // what a roof settled, one job does not undo
  const p = setPair(state, op, card, { kind: 'unfinished', why, by: why === 'raceWon' || why === 'walked' ? 'theirs' : 'ours' });
  if (p) p.due ??= dueIn(state, p);
  return p;
}

/** Everyone who could plausibly run into each other this week: [{ op, card, why, w }], strangers only. */
function strangers(state) {
  const heads = new Set(state.rivals.tongs.map((t) => t.headId)); // a head is never drawn into it (C.12)
  const active = new Set(state.rivals.tongs.filter((t) => t.status === 'active').map((t) => t.id));
  const known = new Set([...state.feuds.pairs.map((p) => p.id), ...(state.feuds.done ?? [])]);
  const out = [];
  for (const op of ours(state)) {
    if (outOnWork(state, op)) continue;
    const rank = bookRank(state, op.runnerId ?? op.id); const rating = ratingOf(op); const hall = op.hall ?? HOME_HALL;
    for (const card of state.rivals.cards) {
      if (!active.has(card.tongId) || heads.has(card.id) || known.has(`${op.id}~${idOf(card)}`)) continue;
      const theirs = rank == null ? null : bookRank(state, idOf(card));
      const why = theirs != null && Math.abs(theirs - rank) <= FEUD.bookReach ? 'book' : card.formerOf === 'player' ? 'former'
        : card.home === hall && Math.abs(cardRating(card) - rating) <= FEUD.ratingReach ? 'district' : null;
      if (why) out.push({ op, card, why });
    }
  }
  return out;
}

/** One of `list`: first what brought them together (by weight, among those there are), then who. */
function pickStranger(state, list, week) {
  const whys = Object.keys(FEUD.weight).filter((k) => list.some((x) => x.why === k));
  let r = roll(state, 'why', week) * whys.reduce((n, k) => n + FEUD.weight[k], 0);
  const why = whys.find((k) => (r -= FEUD.weight[k]) < 0) ?? whys.at(-1);
  const among = list.filter((x) => x.why === why);
  return among[Math.floor(roll(state, 'stranger', week) * among.length)];
}

/** Sundays, after weeklyRivals: what is forgotten goes, and there may be one moment between two runners. Mutates. */
export function weeklyFeuds(state) {
  const f = state.feuds;
  if (!f || !state.rivals) return;
  f.pairs = f.pairs.filter((p) => peopleOf(state, p) && !(FEUD.coolDays[p.kind] && !p.proven && !p.due && state.day - p.last > FEUD.coolDays[p.kind]));
  const week = Math.floor(state.day / 7);
  if (roll(state, 'talk', week) >= FEUD.talkChance) return;
  const known = f.pairs.filter((p) => !openAsk(state, p) && !outOnWork(state, peopleOf(state, p).op));
  const room = f.pairs.filter(isLive).length < FEUD.livePairs;
  const fresh = room ? strangers(state) : [];
  const again = known.length && (!fresh.length || roll(state, 'again', week) < FEUD.oldPair);
  const p = again ? known[Math.floor(roll(state, 'pair', week) * known.length)] : null;
  const met = p ? { ...peopleOf(state, p), why: p.why } : fresh.length ? pickStranger(state, fresh, week) : null;
  if (!met) return;
  const { op, card, why } = met;
  const heat = (hot(op) ? FEUD.hotheadNeedle : 0) + (hot(dossierOf(state, card)) ? FEUD.hotheadNeedle : 0);
  const needle = p?.kind === 'unfinished' || p?.kind === 'rivalry' || (!p?.proven && p?.kind !== 'respect' && roll(state, 'tone', week) < FEUD.needle + heat);
  const by = roll(state, 'by', week) < FEUD.ours + (hot(op) ? FEUD.hotheadOurs : 0) ? 'ours' : 'theirs';
  if (needle) {
    say(state, by === 'ours' ? 'needle_ours' : 'needle_theirs', card, op);
    if (p && p.kind !== 'needle') { p.last = state.day; return; }
    const q = setPair(state, op, card, { kind: 'needle', why, by });
    q.n += 1;
    if (q.n >= FEUD.needleTo[why === 'district' ? 'district' : 'other']) { q.kind = 'unfinished'; q.due = dueIn(state, q); }
    return;
  }
  say(state, 'respect', card, op);
  if (p?.kind === 'needle') { drop(state, p); return; } // a kind word, and it cools
  const q = setPair(state, op, card, { kind: 'respect', why, by });
  if (p && !q.proven && !q.due && roll(state, 'friendly', week) < FEUD.friendly) q.due = dueIn(state, q);
}

/** Our runner's chance on the roof, 0-1, told to fight this way: the fight itself, played ahead (core/roofduel.js duelOdds). */
export const roofChance = (state, op, card, call = 'read') => duelOdds(op, rivalFighter(state, card, dossierOf(state, card)), call, state.seed, op.id, idOf(card));
/** Did a beat use an ability? (core/roofduel.js fightDuel) */
export const usedOne = (b) => b.do === 'answer' || !!(b.pin || b.knock || b.ice);
/**
 * What we know a rival can do on a roof: { known, id (null: nothing), shown }. We know once they are scouted, or once they have used it on
 * one of ours. The odds count it either way.
 */
export function rivalKnows(state, card) {
  const shown = !!state.feuds?.shown?.[idOf(card)]; const known = shown || scoutLevel(state, card) >= 1;
  return { known, shown, id: known ? rivalAbility(state, card, dossierOf(state, card).stats) : null };
}
/** For the message, before the answer: what each of them can do up there. */
export const roofRead = (state, op, card) => ({ ours: roofAbilities(op), theirs: rivalKnows(state, card) });

/** The same as "about n in 10": as close as anyone could call it, and no window on a rival's exact numbers. */
export const oddsInTen = (chance) => Math.min(9, Math.max(1, Math.round(chance * 10)));

/** Every day: open matters whose people are gone close, an unanswered one is dropped, and one that is due is asked. Mutates. */
export function tickFeuds(state) {
  const f = state.feuds;
  if (!f || !state.rivals) return;
  const close = (m, text) => { m.payload.outcome = text; m.resolved = true; };
  for (const m of state.inbox.filter((x) => x.kind === 'rooftop' && !x.resolved)) {
    const p = f.pairs.find((x) => x.id === m.payload.pairId);
    const who = p && peopleOf(state, p);
    if (!who) { close(m, FEUD_TEXT.gone); if (p) drop(state, p); continue; }
    if (!readyFor(state, who.op).ok) { m.payload.expiresDay = Math.max(m.payload.expiresDay, state.day + 2); continue; } // it waits for them
    if (state.day < m.payload.expiresDay) continue;
    close(m, letGo(state, p, who, FEUD_TEXT.lapsed));
    m.read = false; // what happened is news
  }
  if (f.asked && state.day - f.asked < FEUD.everyDays) return;
  if (state.inbox.some((m) => (m.kind === 'rooftop' || m.kind === 'tong-duel') && !m.resolved) || (f.teamAsked && state.day - f.teamAsked < FEUD.team.apart)) return;
  const p = f.pairs.filter((x) => x.due && x.due <= state.day).sort((a, b) => a.due - b.due || (a.id < b.id ? -1 : 1))
    .find((x) => { const who = peopleOf(state, x); return who?.tong && readyFor(state, who.op).ok; });
  if (p) ask(state, p);
}

/** What the player can answer: go (reading them), go and press, go and wait, or drop it. */
export const GO = { go: 'read', 'go:press': 'press', 'go:wait': 'wait' };
export const rooftopOptions = (vars) => [{ id: 'go', label: FEUD_TEXT.go }, { id: 'go:press', label: fill(FEUD_TEXT.press, vars) }, { id: 'go:wait', label: fill(FEUD_TEXT.wait, vars) }, { id: 'drop', label: FEUD_TEXT.drop }];

function ask(state, p) {
  const vars = varsOf(peopleOf(state, p));
  const text = FEUD_TEXT[p.kind === 'respect' ? 'friendly' : p.kind === 'rivalry' ? 'rematch' : p.by === 'ours' ? 'ask' : 'asked'];
  const why = fill(FEUD_TEXT.why[p.why] ?? '', vars);
  state.feuds.asked = state.day;
  state.inbox.unshift({
    id: `rooftop-${p.id}-${state.day}`, type: 'crew', day: state.day, kind: 'rooftop',
    subject: fill(text.subject, vars), body: fill(text.body, { ...vars, why }),
    options: rooftopOptions(vars),
    payload: { pairId: p.id, opId: p.opId, expiresDay: state.day + FEUD.answerDays },
    blocking: false, resolved: false, read: false,
  });
}

/** The matter closes at our word: their loyalty pays for it. Returns the line. */
function letGo(state, p, who, text) {
  addLoyalty(who.op, FEUD.dropLoyalty);
  who.op.history.push(`Day ${state.day}: ${fill(FEUD_TEXT.history.dropped, varsOf(who))}`);
  drop(state, p);
  return fill(text, varsOf(who));
}

/** On the roof: the fight, then what it leaves behind. Never worse than a light wound. Mutates; returns { text, duel }. */
function settle(state, p, who, call) {
  const { op, card } = who;
  const rival = rivalFighter(state, card, dossierOf(state, card));
  const duel = { call, opId: op.id, cardId: card.id, ...playDuel(op, rival, call, state.seed, p.id, state.day) };
  if (duel.beats.some((b) => b.by === 'them' && usedOne(b))) state.feuds.shown = { ...state.feuds.shown, [idOf(card)]: roofAbilities(rival)[0] }; // we have seen it now, and they keep it if they sign
  const { won, near } = duel;
  const vars = varsOf(who);
  const c = op.condition;
  c.awayUntil = state.day + 1; // out tonight: no job today
  c.fatigue = Math.min(100, c.fatigue + FEUD.fatigue);
  growAway(state, op, state.crew, 'closeCombat', XP.roll, trainerRate(state), [], 'a night on a roof', {});
  if (won) op.standing = clampStanding(standingOf(op) + FEUD.standing);
  else {
    if (c.injury === 'healthy' || c.injury === 'light') { const had = c.injuryDays; setInjury(op, 'light'); c.injuryDays = Math.max(had, c.injuryDays); }
    moveCash(state, -FEUD.dinner, `${op.handle} bought dinner`);
  }
  op.history.push(`Day ${state.day}: ${fill(FEUD_TEXT.history[won ? 'won' : 'lost'], vars)}`);
  say(state, 'roof', card, op);
  const last = p.kind === 'rivalry';
  if (near) Object.assign(p, { kind: 'respect', why: 'close', proven: true, due: null, last: state.day });
  else if (last || p.kind === 'respect') { if (last) { drop(state, p); (state.feuds.done ??= []).push(p.id); } else Object.assign(p, { why: won ? 'beatThem' : 'beatUs', due: null, last: state.day }); } // a friendly one leaves no bad blood, but both pages say how it went
  else {
    const next = (Math.floor((state.day - 1) / DAYS_PER_SEASON) + 1) * DAYS_PER_SEASON;
    Object.assign(p, { kind: 'rivalry', why: won ? 'beatThem' : 'beatUs', due: next + within(state, FEUD.rematchDays, 'rematch', p.id), by: won ? 'theirs' : 'ours', last: state.day });
  }
  const set = FEUD_TEXT[last && !near ? 'lastRound' : won ? 'won' : 'lost'];
  const text = last && !near ? set[won ? 'won' : 'lost'] : near ? set.close : p.kind === 'respect' ? set.friendly : set.onesided;
  return { duel, text: `${fill(text, vars)}${won ? '' : ` ${fill(FEUD_TEXT.cost, { dinner: money(FEUD.dinner) })}`}` };
}

/** Resolver for kind 'rooftop' (core/decisions.js). Someone who cannot go today leaves the message open. Mutates. */
export function ROOFTOP_RESOLVER(state, msg, optionId) {
  const p = state.feuds?.pairs.find((x) => x.id === msg.payload.pairId);
  const who = p && peopleOf(state, p);
  const done = (text) => { msg.payload.outcome = text; msg.resolved = true; msg.blocking = false; };
  if (!who) return done(FEUD_TEXT.gone);
  if (optionId === 'drop') return done(letGo(state, p, who, FEUD_TEXT.dropped));
  if (!GO[optionId] || !readyFor(state, who.op).ok) return undefined;
  const { text, duel } = settle(state, p, who, GO[optionId]);
  msg.payload.duel = duel;
  return done(text);
}

/** Can the player end it with a word? Needle or unfinished business, before anyone has asked for a roof. */
export const canHaveWord = (state, p) => (p.kind === 'needle' || p.kind === 'unfinished') && !openAsk(state, p);

/** Have a word: our runner drops it, for the same loyalty as a no. A new state. */
export function haveWord(prev, pairId) {
  const had = prev.feuds?.pairs.find((x) => x.id === pairId);
  if (!had || !canHaveWord(prev, had) || !peopleOf(prev, had)) return prev;
  const state = copyState(prev);
  const p = state.feuds.pairs.find((x) => x.id === pairId);
  letGo(state, p, peopleOf(state, p), '');
  return state;
}

/** What stands between our runner (opId) or a rival (rivalId) and the other side, newest first, for their pages. */
export function feudsOf(state, { opId = null, rivalId = null }) {
  return (state.feuds?.pairs ?? []).filter((p) => (opId ? p.opId === opId : p.rivalId === rivalId)).sort((a, b) => b.last - a.last)
    .map((p) => { const who = peopleOf(state, p); if (!who) return null; const vars = varsOf(who);
      return { id: p.id, kind: p.kind, opId: p.opId, cardId: who.card.id, ...vars, tongName: who.tong?.name ?? null, line: fill(FEUD_TEXT.why[p.why] ?? '', vars), word: canHaveWord(state, p), open: openAsk(state, p)?.id ?? null }; })
    .filter(Boolean);
}
