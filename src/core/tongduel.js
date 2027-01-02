// A rooftop duel set up between two tongs: three of ours against three of theirs (owner, 2027-01-02: "for now it's just a duel set up between
// tongs"). Another tong whose runners would make a fair match asks, the message names their three, and the player picks who goes and how they fight, or says no, which
// costs nothing. The fight is core/roofteam.js, settled at the answer and kept on the message (payload.duel) for ui/roofduel.js to play.
// Nobody dies: a runner who is knocked out takes a light wound at worst. Never touches heat, halls, the table, the Book or any grudge.
//
// ISOLATION: hashRng only, so no other roll moves. State (save v164): state.feuds.teamAsked, the day of the last one (0: never).
// Message kind 'tong-duel', payload { tongId, cardIds: [3], expiresDay, duel?, outcome? }. Answers: 'each@a,b,c' | 'gang@a,b,c' (our three, by id) | 'no'.
// Pure logic.

import { FEUD, FEUD_TEXT, fill } from '../data/feuds.js';
import { hashRng } from './rng.js';
import { setInjury } from './crew.js';
import { clampStanding, standingOf } from './fame.js';
import { dossierOf } from './dossier.js';
import { rivalFighter, roofAbilities } from './roofduel.js';
import { fightWorth, oddsOver, playTeam, teamOdds } from './roofteam.js';
import { XP, growAway } from './development.js';
import { trainerRate } from './seats.js';
import { moveCash, money } from './money.js';
import { readyFor, rivalKnows, usedOne } from './feuds.js';

const T = FEUD.team, TEXT = FEUD_TEXT.team;
const roll = (state, ...key) => hashRng(state.seed ?? 0, 'tong-duel', ...key)();
const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
const ours = (state) => state.crew.filter((o) => !o.freelance && o.condition.injury !== 'dead');
const isOpen = (m) => m.kind === 'tong-duel' && !m.resolved;
/** "Ann, Bo and Cy" */
export const listed = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

/** Ours who could go today, the best fighters first. */
export const readyOnes = (state) => ours(state).filter((o) => readyFor(state, o).ok).map((o) => [fightWorth(o), o]).sort((a, b) => b[0] - a[0] || (a[1].id < b[1].id ? -1 : 1)).map((x) => x[1]);

/** Every three another tong could send (three next to each other in strength, never its head), weakest first: [{ tong, cards, them, w }]. */
function threes(state) {
  const out = [];
  for (const tong of state.rivals.tongs) {
    if (tong.status !== 'active') continue;
    const cards = state.rivals.cards.filter((c) => c.tongId === tong.id && c.id !== tong.headId); if (cards.length < T.size) continue;
    const list = cards.map((card) => { const op = rivalFighter(state, card, dossierOf(state, card)); return { card, op, w: fightWorth(op) }; }).sort((a, b) => b.w - a.w || (a.card.id < b.card.id ? -1 : 1));
    for (let i = 0; i + T.size <= list.length; i++) { const set = list.slice(i, i + T.size); out.push({ tong, cards: set.map((x) => x.card), them: set.map((x) => x.op), w: mean(set.map((x) => x.w)) }); }
  }
  return out.sort((a, b) => a.w - b.w || (a.cards[0].id < b.cards[0].id ? -1 : 1));
}

/** Every day, after tickFeuds: one left unanswered is off, and now and then a tong asks. Mutates. */
export function tickTongDuels(state) {
  const f = state.feuds; if (!f || !state.rivals) return;
  for (const m of state.inbox.filter(isOpen)) {
    if (!theirsOf(state, m)) { m.payload.outcome = offText(state, m); m.resolved = true; }
    else if (state.day >= m.payload.expiresDay) { m.payload.outcome = fill(TEXT.lapsed, { tong: tongOf(state, m).name }); m.resolved = true; }
  }
  if (state.day < T.from || (f.teamAsked && state.day - f.teamAsked < T.everyDays) || (f.asked && state.day - f.asked < T.apart)) return;
  if (state.inbox.some((m) => !m.resolved && (m.kind === 'tong-duel' || m.kind === 'rooftop')) || roll(state, 'ask', state.day) >= T.chance) return;
  const fit = readyOnes(state); if (fit.length < T.size) return;
  const best = fit.slice(0, T.size), all = threes(state), odds = (i) => oddsOver(T.fights, best, all[i].them, 'each', state.seed, 'fair', state.day, i);
  let lo = 0, hi = all.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (odds(mid) > 0.5) lo = mid + 1; else hi = mid; } // where it turns against us: by the fight itself, so abilities count
  const from = Math.max(0, Math.min(lo - T.look / 2, all.length - T.look)), near = all.slice(from, from + T.look).filter((x, i) => { const p = odds(from + i); return p >= T.fair[0] && p <= T.fair[1]; });
  const who = near[Math.floor(roll(state, 'who', state.day) * near.length)]; if (!who) return;
  const vars = { tong: who.tong.name, them: listed(who.cards.map((c) => c.name)) };
  f.teamAsked = state.day;
  state.inbox.unshift({
    id: `tong-duel-${who.tong.id}-${state.day}`, type: 'crew', day: state.day, kind: 'tong-duel', subject: fill(TEXT.subject, vars), body: fill(TEXT.body, vars),
    options: [...T.calls.map((id) => ({ id, label: TEXT[id] })), { id: 'no', label: TEXT.no }],
    payload: { tongId: who.tong.id, cardIds: who.cards.map((c) => c.id), expiresDay: state.day + FEUD.answerDays }, blocking: false, resolved: false, read: false,
  });
}

export const tongOf = (state, m) => state.rivals.tongs.find((t) => t.id === m.payload.tongId) ?? null;
/** Their three, or null once one of them has gone or moved on. */
export function theirsOf(state, m) {
  const cards = m.payload.cardIds.map((id) => state.rivals.cards.find((c) => c.id === id)).filter(Boolean);
  return tongOf(state, m) && cards.length === T.size && cards.every((c) => c.tongId === m.payload.tongId) ? cards : null;
}
/** Why it is off, once one of their three has gone. */
export const offText = (state, m) => fill(TEXT.gone, { tong: tongOf(state, m)?.name ?? 'their tong' });
const fighters = (state, cards) => cards.map((c) => rivalFighter(state, c, dossierOf(state, c)));
/** The chance of these three of ours, 0-1, told to fight this way. */
export const teamChance = (state, m, ops, call) => teamOdds(ops, fighters(state, theirsOf(state, m)), call, state.seed, m.id, ...ops.map((o) => o.id));
/** For the message: what each of the six can do up there; theirs only once we know it (core/feuds.js rivalKnows). */
export const teamRead = (state, m, ops) => ({ ours: ops.map((op) => ({ name: op.handle, ids: roofAbilities(op) })), theirs: theirsOf(state, m).map((c) => ({ name: c.name, ...rivalKnows(state, c) })) });

/** The fight kept on an answered one, for the screen: { duel, ops (ours, then theirs), names, tong, crowd }, or null once one of the six is gone. */
export function teamDuelFor(state, m) {
  const d = m?.kind === 'tong-duel' && m.payload.duel; if (!d) return null;
  const mine = d.opIds.map((id) => state.crew.find((o) => o.id === id)), cards = m.payload.cardIds.map((id) => state.rivals.cards.find((c) => c.id === id));
  if ([...mine, ...cards].some((x) => !x)) return null;
  const watch = [readyOnes(state).filter((o) => !d.opIds.includes(o.id)), state.rivals.cards.filter((c) => c.tongId === m.payload.tongId && !m.payload.cardIds.includes(c.id)).map((c) => dossierOf(state, c))];
  return { duel: d, mine, ops: [...mine, ...cards.map((c) => dossierOf(state, c))], names: [...mine.map((o) => o.handle), ...cards.map((c) => c.name)], tong: tongOf(state, m)?.name ?? '', crowd: watch.map((l) => l.slice(0, 4)) };
}

/** Resolver for kind 'tong-duel' (core/decisions.js). Three who can't all go leave the message open. Mutates. */
export function TONG_DUEL_RESOLVER(state, msg, answer) {
  const done = (text) => { msg.payload.outcome = text; msg.resolved = true; msg.blocking = false; };
  const cards = theirsOf(state, msg); if (!cards) return done(offText(state, msg));
  const tong = tongOf(state, msg).name; if (answer === 'no') return done(fill(TEXT.refused, { tong }));
  const [call, ids = ''] = String(answer).split('@'), opIds = [...new Set(ids.split(','))], fit = readyOnes(state), ops = opIds.map((id) => fit.find((o) => o.id === id)).filter(Boolean);
  if (!T.calls.includes(call) || ops.length !== T.size || opIds.length !== T.size) return undefined;
  const rivals = fighters(state, cards), duel = { call, opIds, ...playTeam(ops, rivals, call, state.seed, msg.id, state.day) }, { won } = duel;
  cards.forEach((c, i) => { if (duel.beats.some((b) => b.by === T.size + i && usedOne(b))) state.feuds.shown = { ...state.feuds.shown, [c.runnerId ?? c.id]: roofAbilities(rivals[i])[0] }; }); // seen now, and they keep it if they sign
  const down = ops.filter((_, i) => duel.hp[i] <= 0);
  for (const op of ops) {
    const c = op.condition; c.awayUntil = state.day + 1; c.fatigue = Math.min(100, c.fatigue + FEUD.fatigue); // out tonight: no job today
    growAway(state, op, state.crew, 'closeCombat', XP.roll, trainerRate(state), [], 'a night on a roof', {});
    if (won) op.standing = clampStanding(standingOf(op) + FEUD.standing);
    if (down.includes(op)) { const had = c.injuryDays; setInjury(op, 'light'); c.injuryDays = Math.max(had, c.injuryDays); }
    op.history.push(`Day ${state.day}: ${fill(TEXT.history[won ? 'won' : 'lost'], { tong })}`);
  }
  if (!won) moveCash(state, -T.dinner, `Dinner for ${tong}`);
  msg.payload.duel = duel;
  const vars = { tong, us: listed(ops.map((o) => o.handle)), down: listed(down.map((o) => o.handle)), dinner: money(T.dinner) };
  return done([fill(TEXT[won ? 'won' : 'lost'], vars), down.length ? fill(TEXT[down.length > 1 ? 'hurtMany' : 'hurtOne'], vars) : ''].filter(Boolean).join(' '));
}
