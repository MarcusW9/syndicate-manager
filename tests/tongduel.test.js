// Three against three on a roof, set up between two tongs (DESIGN.md 2027-01-02; core/roofteam.js the fight, core/tongduel.js the challenge).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { resolveDecision } from '../src/core/decisions.js';
import { advanceDay } from '../src/core/time.js';
import { dossierOf } from '../src/core/dossier.js';
import { rivalFighter } from '../src/core/roofduel.js';
import { playTeam, teamOdds } from '../src/core/roofteam.js';
import { readyOnes, teamChance, teamDuelFor, teamRead, theirsOf, tickTongDuels } from '../src/core/tongduel.js';
import { FEUD, FEUD_TEXT, fill } from '../src/data/feuds.js';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { importSave } = await import('../src/save/save.js');
const { roofDuelHtml, playRoofDuel } = await import('../src/ui/roofduel.js');

const T = FEUD.team, KINDS = ['pistol', 'shotgun', 'nunchaku', 'assault'], ALL = { moves: ['counter', 'pinningShot', 'knockedBack'], payload: 'iceRounds', passives: [] };
const arm = (op, type) => { op.gear.bag = type ? [{ item: { uid: `t-${op.id}`, type, tier: 'standard' }, x: 0, y: 0 }] : []; return op; };
const reload = (s) => importSave({ text: async () => JSON.stringify(s) });
/** A new game where a tong has asked: { s, msg }. */
function asked(seed = 3) {
  const s = createNewGame({ seed, startCrew: 'fresh', pyramid: true }); s.inbox = [];
  s.crew.forEach((op, i) => { for (const k of Object.keys(op.stats)) op.stats[k] = Math.min(20, op.stats[k] + 4); arm(op, KINDS[i % 4]); });
  for (s.day = T.from; s.day < 400 && !s.inbox.length; s.day++) tickTongDuels(s);
  const msg = s.inbox[0]; assert.ok(msg, `seed ${seed}: nobody asked`); s.day = msg.day; return { s, msg };
}
const best = (s) => readyOnes(s).slice(0, 3);
const go = (call, ops) => `${call}@${ops.map((o) => o.id)}`;
/** Asked, changed, answered. */
function fought(seed, call = 'each', change = () => {}) {
  const { s, msg } = asked(seed); change(s); const ops = best(s), after = resolveDecision(s, msg.id, go(call, ops)), m = after.inbox.find((x) => x.id === msg.id);
  return { before: s, after, m, d: m.payload.duel, ids: ops.map((o) => o.id), ops: ops.map((o) => after.crew.find((x) => x.id === o.id)), tong: after.rivals.tongs.find((t) => t.id === m.payload.tongId) };
}
const weak = (s) => s.crew.forEach((o) => { for (const k of Object.keys(o.stats)) o.stats[k] = 1; o.condition.injury = 'light'; o.condition.injuryDays = 5; });

test('nobody dies, whichever way they fight: already hurt, outclassed, against every ability', () => {
  const out = { each: 0, gang: 0 };
  for (const call of T.calls) for (let seed = 1; seed <= 14; seed++) {
    const { before, after, m, d, ops } = fought(seed, call, (s) => { weak(s); s.crew.forEach((o, i) => { arm(o, [null, ...KINDS][(seed + i) % 5]); if (seed % 2) o.build = ALL; }); });
    out[call] += d.hp.slice(0, 3).filter((h) => !h).length;
    assert.deepEqual(after.crew.map((o) => o.id), before.crew.map((o) => o.id)); assert.deepEqual(after.memorial, before.memorial);
    assert.ok(!after.crew.some((o) => ['dead', 'serious', 'critical'].includes(o.condition.injury)));
    for (const o of ops) { assert.equal(o.condition.injury, 'light'); assert.ok(o.condition.injuryDays >= 5); }
    for (const id of m.payload.cardIds) assert.equal(after.rivals.cards.find((c) => c.id === id).tongId, m.payload.tongId, 'theirs still run with them');
  }
  for (const [call, n] of Object.entries(out)) assert.ok(n > 25, `${call}: ${n} knocked out is too few to prove it`);
});

test('the fight adds up: health, who is out, one turn lost at a time, and each move once', () => {
  const { s, msg } = asked(); const rivals = theirsOf(s, msg).map((c) => rivalFighter(s, c, dossierOf(s, c))), seen = new Set(), side = (i) => (i < 3 ? 0 : 1);
  for (let n = 0; n < 400; n++) {
    const ours = best(s).map((o, i) => ({ ...arm(structuredClone(o), KINDS[(n + i) % 4]), build: n % 3 ? ALL : null })), them = rivals.map((r, i) => ({ ...arm(structuredClone(r), KINDS[(n + 2 * i) % 4]), build: n % 2 ? ALL : null }));
    const f = playTeam(ours, them, T.calls[n % 2], 1, n), hp = [...f.start], once = new Set(), lose = {}, dealt = [0, 0]; assert.ok(f.beats.length < 60);
    for (const b of f.beats) {
      seen.add(b.do); const who = [b.by, b.on, b.with].filter((x) => x != null); assert.equal(new Set(who).size, who.length);
      for (const i of who) assert.ok(hp[i] > 0, `beat ${b.do}: ${i} is out already`); assert.notEqual(side(b.by), side(b.on));
      if (b.do === 'together') assert.equal(side(b.with), side(b.by)); if (b.do === 'step') { assert.equal(side(b.with), side(b.on)); assert.ok(b.hit >= hp[b.with], 'only for a blow that would have put them out'); assert.ok(b.left > 0); }
      const s1 = b.do === 'step' ? side(b.on) : side(b.by); if (['together', 'step'].includes(b.do)) { assert.ok(!once.has(b.do + s1), 'once a side'); once.add(b.do + s1); }
      for (const k of ['pin', 'knock']) if (b[k]) { assert.ok(!once.has(k + b.by)); once.add(k + b.by); } if (b.do === 'answer') { assert.ok(!once.has(`answer${b.by}`)); once.add(`answer${b.by}`); }
      if (b.do === 'lost') { assert.ok(lose[b.by], 'nothing took this turn'); lose[b.by] = null; assert.equal(b.hit, 0); } else assert.ok(!(lose[b.by] && b.do !== 'answer'), 'a lost turn was played');
      if (b.pin || b.knock || b.ice === 'freeze') { assert.ok(!lose[b.on]); lose[b.on] = true; }
      hp[b.on] -= b.hit; dealt[side(b.by)] += b.hit; assert.equal(hp[b.on], b.left); assert.ok(b.left >= 0);
    }
    for (const b of f.beats) if (b.ice === 'chill') assert.ok(b.cold.includes(b.on)); else if (b.ice === 'freeze') { assert.ok(!b.cold?.includes(b.on)); assert.ok(f.beats[f.beats.indexOf(b) - 1].cold.includes(b.on), 'only someone already chilled freezes'); }
    assert.deepEqual(hp, f.hp); assert.deepEqual(dealt, f.dealt); assert.deepEqual(f.up, [0, 1].map((k) => f.hp.filter((h, i) => side(i) === k && h > 0).length));
    assert.ok(f.up.includes(0) && f.up[f.won ? 0 : 1] > 0, 'fought to the end, and the side still up won');
  }
  assert.deepEqual([...seen].sort(), ['answer', 'lost', 'rush', 'shot', 'step', 'swing', 'together']);
});

test('neither way to fight is simply better, and the odds shown are the fight’s own', () => {
  const { s, msg } = asked(); const ops = best(s), them = theirsOf(s, msg).map((c) => rivalFighter(s, c, dossierOf(s, c)));
  for (const call of T.calls) { let won = 0; for (let i = 0; i < 800; i++) won += playTeam(ops, them, call, s.seed, 'check', i).won; const shown = teamChance(s, msg, ops, call); assert.ok(Math.abs(shown - won / 800) < 0.13, `${call}: shown ${shown}, played ${won / 800}`); }
  const pool = s.rivals.cards.filter((c) => c.tongId).slice(0, 60).map((c) => rivalFighter(s, c, dossierOf(s, c))), sum = { each: 0, gang: 0 }, better = { each: 0, gang: 0 };
  for (let i = 0; i < 50; i++) { const a = [0, 1, 2].map((j) => pool[(i + j * 7) % 60]), b = [0, 1, 2].map((j) => pool[(i * 3 + 30 + j * 5) % 60]), p = T.calls.map((c) => teamOdds(a, b, c, 1, i)); sum.each += p[0]; sum.gang += p[1]; better[p[0] > p[1] ? 'each' : 'gang']++; }
  assert.ok(Math.abs(sum.each - sum.gang) / 50 < 0.06, JSON.stringify(sum)); assert.ok(better.each > 8 && better.gang > 8, JSON.stringify(better));
});

test('a win and a loss come out the same everywhere, cost what the message says, and The Word never hears of it', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 24; seed++) {
    const { before, after, m, d, ops, tong } = fought(seed, T.calls[seed % 2]); seen.add(d.won); const text = m.payload.outcome, names = `${ops[0].handle}, ${ops[1].handle} and ${ops[2].handle}`;
    assert.ok(text.startsWith(d.won ? `${names} beat ${tong.name}` : `${tong.name} beat ${names}`), text); assert.doesNotMatch(text, /[{}]|undefined/);
    assert.equal(before.cash - after.cash, d.won ? 0 : T.dinner);
    for (const [i, o] of ops.entries()) {
      const was = before.crew.find((x) => x.id === o.id); assert.equal(o.history.at(-1), `Day ${after.day}: ${d.won ? 'won' : 'lost'} a rooftop duel against ${tong.name}`);
      assert.equal(o.condition.awayUntil, after.day + 1); assert.equal(o.condition.fatigue, Math.min(100, was.condition.fatigue + FEUD.fatigue)); assert.equal(o.condition.injury === 'light', d.hp[i] <= 0); assert.equal((o.standing ?? 0) > (was.standing ?? 0), d.won);
      assert.equal(text.split('beat').slice(1).join('').includes(`${o.handle} was`) || / were knocked/.test(text) || d.hp[i] > 0, true);
    }
    for (const o of after.crew) if (!ops.includes(o)) assert.deepEqual(o, before.crew.find((x) => x.id === o.id));
    for (const k of ['heat', 'halls', 'table', 'memorial']) assert.deepEqual(after[k], before[k]); assert.deepEqual(after.rivals, before.rivals); assert.deepEqual(after.feuds.pairs, before.feuds.pairs);
  }
  assert.equal(seen.size, 2);
});

test('closed or reloaded in the middle: the saved game holds the whole fight, and it cannot be fought twice', async () => {
  const { after, m, ids } = fought(5, 'gang'), back = await reload(after); assert.deepEqual(back.inbox.find((x) => x.id === m.id), m); assert.deepEqual(back.crew.map((o) => o.condition), after.crew.map((o) => o.condition));
  for (const a of [`each@${ids}`, `gang@${ids}`, 'no']) assert.equal(resolveDecision(back, m.id, a), back);
  const { s, msg } = asked(5); assert.deepEqual(resolveDecision(s, msg.id, `gang@${ids}`).inbox.find((x) => x.id === m.id).payload.duel, m.payload.duel, 'and the same answer is the same fight');
});

test('only three of ours who can go today: anything else leaves it open and changes nobody', () => {
  const { s, msg } = asked(); const ids = best(s).map((o) => o.id), stay = s.crew.find((o) => !ids.includes(o.id)); stay.condition.awayUntil = s.day + 3;
  for (const a of ['each', 'each@', `each@${ids.slice(0, 2)}`, `each@${ids[0]},${ids[0]},${ids[1]}`, `each@${ids},${stay.id}`, `each@${ids[0]},${ids[1]},${stay.id}`, `each@${ids[0]},${ids[1]},nobody`, `press@${ids}`]) {
    const t = resolveDecision(s, msg.id, a), m = t.inbox.find((x) => x.id === msg.id); assert.equal(m.resolved, false, a); assert.equal(m.payload.duel, undefined); assert.deepEqual(t.crew, s.crew); assert.equal(t.cash, s.cash);
  }
});

test('turning it down or never answering costs nothing, and it is off if one of theirs leaves', () => {
  const { s, msg } = asked(); const same = (t) => { assert.deepEqual(t.crew, s.crew); assert.equal(t.cash, s.cash); assert.deepEqual(t.rivals, s.rivals); };
  const no = resolveDecision(s, msg.id, 'no'), m = no.inbox.find((x) => x.id === msg.id); same(no); assert.ok(m.resolved && !m.payload.duel && m.payload.outcome);
  const late = structuredClone(s); late.day = msg.payload.expiresDay; tickTongDuels(late); same(late); assert.ok(late.inbox.find((x) => x.id === msg.id).resolved);
  const left = structuredClone(s); left.rivals.cards.find((c) => c.id === msg.payload.cardIds[1]).tongId = null; const t = resolveDecision(left, msg.id, go('each', best(left))).inbox.find((x) => x.id === msg.id);
  assert.ok(t.resolved && !t.payload.duel); assert.equal(t.payload.outcome, fill(FEUD_TEXT.team.gone, { tong: s.rivals.tongs.find((x) => x.id === msg.payload.tongId).name })); tickTongDuels(left); assert.ok(left.inbox.find((x) => x.id === msg.id).resolved);
});

test('who asks: three of another tong, never its head, a fair match, and not often', () => {
  for (let seed = 1; seed <= 8; seed++) {
    const { s, msg } = asked(seed), cards = theirsOf(s, msg), tong = s.rivals.tongs.find((t) => t.id === msg.payload.tongId); assert.equal(new Set(cards.map((c) => c.id)).size, 3); assert.ok(!cards.some((c) => c.id === tong.headId)); assert.equal(tong.status, 'active');
    const p = teamChance(s, msg, best(s), 'each'); assert.ok(p > T.fair[0] - 0.2 && p < T.fair[1] + 0.2, `seed ${seed}: ${p}`); assert.doesNotMatch(msg.subject + msg.body, /[{}]|undefined/);
    const days = [msg.day]; for (let d = 1; d <= 300; d++) { s.day++; tickTongDuels(s); for (const m of s.inbox) if (m.day === s.day) { days.push(m.day); } } for (let i = 1; i < days.length; i++) assert.ok(days[i] - days[i - 1] >= T.everyDays, days.join());
  }
  const { s } = asked(); s.inbox = []; s.feuds.teamAsked = 0; for (const o of s.crew.slice(2)) o.condition.awayUntil = 999; for (; s.day < 300; s.day++) tickTongDuels(s); assert.equal(s.inbox.length, 0, 'never with fewer than three to send');
});

test('a crew with every ability, or a weak one, is still asked, and still for a fair match', () => {
  for (const change of [(o) => { o.build = structuredClone(ALL); }, (o) => { for (const k of Object.keys(o.stats)) o.stats[k] = Math.max(1, o.stats[k] - 2); }]) for (const seed of [1, 2, 3]) {
    const { s } = asked(seed); s.inbox = []; s.feuds.teamAsked = 0; s.crew.forEach(change); for (let i = 0; i < 120 && !s.inbox.length; i++) { s.day++; tickTongDuels(s); }
    const msg = s.inbox[0]; assert.ok(msg, `seed ${seed}: never asked`); const p = teamChance(s, msg, best(s), 'each'); assert.ok(p > T.fair[0] - 0.2 && p < T.fair[1] + 0.2, `seed ${seed}: ${p}`);
  }
});

test('the two kinds of rooftop keep apart, and the day tick carries this one', () => {
  const { s, msg } = asked(); const one = { id: 'r', kind: 'rooftop', day: s.day, resolved: false, payload: {} };
  msg.resolved = true; s.feuds.teamAsked = 0; s.inbox = [one]; for (let i = 0; i < 90; i++) { s.day++; tickTongDuels(s); } assert.equal(s.inbox.length, 1, 'not while a one against one is open');
  let x = createNewGame({ seed: 5, startCrew: 'fresh', pyramid: true }); const y0 = structuredClone(x); let y = y0, n = 0;
  for (let d = 0; d < 110; d++) { x = advanceDay(x); y = advanceDay(y); n += x.inbox.some((m) => m.kind === 'tong-duel' && m.day === x.day); assert.ok(x.inbox.filter((m) => !m.resolved && ['rooftop', 'tong-duel'].includes(m.kind)).length < 2); }
  assert.deepEqual(x, y); assert.ok(n > 0, 'asked');
});

test('what theirs can do is only told once we know it, and what they use up there is remembered', () => {
  const { s, msg } = asked(); assert.ok(teamRead(s, msg, best(s)).theirs.every((t) => !t.known && t.id === null)); let shown = 0;
  for (let seed = 1; seed <= 24; seed++) {
    const { after, m, d } = fought(seed); m.payload.cardIds.forEach((id, i) => { const c = after.rivals.cards.find((x) => x.id === id), used = d.beats.some((b) => b.by === 3 + i && (b.do === 'answer' || b.pin || b.knock || b.ice)); assert.equal(!!after.feuds.shown[c.runnerId ?? c.id], used); shown += used; });
  }
  assert.ok(shown > 0);
});

test('v164: a save from before has never been asked', async () => {
  const s = createNewGame({ seed: 2, startCrew: 'fresh', pyramid: true }); s.version = 163; delete s.feuds.teamAsked; const up = await reload(s); assert.equal(up.version, SAVE_VERSION); assert.equal(up.feuds.teamAsked, 0);
});

test('the screen: all six, who is still standing, and nothing to play where there is no page', async () => {
  const { after, m } = fought(3), six = teamDuelFor(after, m), o = { duel: six.duel, ops: six.ops, names: six.names, items: Array(6).fill(null), crowd: six.crowd, result: { won: six.duel.won, text: m.payload.outcome } };
  const html = roofDuelHtml(o); assert.equal(html.match(/class="rd-chip"/g).length, 6); assert.equal(html.match(/class="rd-fig"/g).length, 6); assert.ok(html.includes(FEUD_TEXT.team.standing)); assert.doesNotMatch(html, /undefined|NaN|\{\w+\}/);
  for (const l of [...FEUD_TEXT.team.watch.together, ...FEUD_TEXT.team.watch.step]) assert.doesNotMatch(fill(l, { a: 'Ann', b: 'Bo', g: 'Cy' }), /[{}]/);
  const { document } = globalThis; delete globalThis.document; await playRoofDuel(o); if (document) globalThis.document = document;
  const gone = structuredClone(after); gone.crew = gone.crew.filter((c) => c.id !== six.duel.opIds[0]); assert.equal(teamDuelFor(gone, m), null, 'no replay once one of the six has gone');
});
