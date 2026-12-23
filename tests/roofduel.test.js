// The one against one on a roof, fought blow by blow (core/roofduel.js, ui/roofduel.js; DESIGN.md 2026-12-23).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { CALLS, duelOdds, playDuel, rivalFighter, rivalWeapon } from '../src/core/roofduel.js';
import { noteJobMeeting, tickFeuds, roofChance } from '../src/core/feuds.js';
import { resolveDecision } from '../src/core/decisions.js';
import { dossierOf } from '../src/core/dossier.js';
import { importSave } from '../src/save/save.js';
import { FEUD, FEUD_TEXT, fill } from '../src/data/feuds.js';
import { roofDuelHtml, heldArt, playRoofDuel } from '../src/ui/roofduel.js';
import { HOLDS } from '../src/ui/roofrig.js';

const game = (seed = 3) => { const s = createNewGame({ seed, startCrew: 'fresh', pyramid: true }); for (const o of s.crew) o.loyalty = 40; return s; };
const rivalsOf = (s) => { const heads = new Set(s.rivals.tongs.map((t) => t.headId)); return s.rivals.cards.filter((c) => c.tongId && !heads.has(c.id)); };
const arm = (op, type) => { const o = structuredClone(op); o.gear.bag = type ? [{ item: { uid: 'x1', type, tier: 'standard' }, x: 0, y: 0 }] : []; return o; };
const KINDS = [null, 'nunchaku', 'pistol', 'shotgun', 'assault', 'rifle', 'liner', 'bow'];
const asking = (seed = 3) => {
  const s = game(seed), op = s.crew[0], card = rivalsOf(s)[0];
  noteJobMeeting(s, { jobId: 'j1', crewIds: [op.id], rival: { tongId: card.tongId, name: card.name, district: card.home }, events: [{ crisis: 'twist_rival_crew', choiceId: 'race', success: false, actor: { id: op.id } }] });
  s.day = s.feuds.pairs[0].due; if (s.day % 10 === 4) s.day++;
  tickFeuds(s); return { s, msg: s.inbox.find((m) => m.kind === 'rooftop') };
};

test('every fight adds up, blow by blow, and ends: any weapon, any call', () => {
  const s = game(); const cards = rivalsOf(s).slice(0, 6); const held = new Set(); const does = new Set(); let longest = 0;
  for (const kind of KINDS) for (const [n, card] of cards.entries()) for (const call of CALLS) for (let i = 0; i < 8; i++) {
    const op = arm(s.crew[n % s.crew.length], kind); if (!kind) op.stats.closeCombat = 18; /* a close fighter with nothing in hand: bare fists */ const before = JSON.stringify(op);
    const d = playDuel(op, rivalFighter(s, card, dossierOf(s, card)), call, s.seed, kind, card.id, i);
    assert.equal(JSON.stringify(op), before, 'nobody is changed by the fight itself');
    let hp = [...d.start]; const dealt = [0, 0], landed = [0, 0];
    for (const b of d.beats) {
      const a = b.by === 'us' ? 0 : 1; does.add(b.do); hp[1 - a] -= b.hit; dealt[a] += b.hit; landed[a] += b.hit > 0 ? 1 : 0;
      assert.deepEqual(b.hp, hp); assert.ok(b.hp.every((v) => v >= 0));
      if (b.strong || b.dose) assert.ok(b.hit > 0);
    }
    assert.deepEqual(d.hp, hp); assert.deepEqual(d.dealt, dealt); assert.deepEqual(d.landed, landed);
    assert.ok(d.hp.some((v) => v === 0) || d.beats.length >= FEUD.duel.rounds, 'someone is out, or the rounds ran out'); assert.ok(!(d.hp[0] === 0 && d.hp[1] === 0));
    if (d.hp.includes(0)) assert.equal(d.won, d.hp[1] === 0);
    longest = Math.max(longest, d.beats.length); d.held.forEach((h) => held.add(h));
    for (const h of d.held) assert.ok(h === 'fists' || h === 'nunchaku' || HOLDS[h], `the picture can hold ${h}`);
  }
  assert.deepEqual([...does].sort(), ['counter', 'rush', 'shot', 'swing']); assert.ok(held.has('fists') && held.has('bow')); assert.ok(longest <= 40, `${longest} blows`);
});

test('nobody dies on a roof: the worst of it is one light wound, ours', () => {
  let lost = 0;
  for (let seed = 1; seed <= 24; seed++) for (const go of ['go', 'go:press', 'go:wait']) {
    const { s, msg } = asking(seed); if (!msg) continue;
    const done = resolveDecision(s, msg.id, go), m = done.inbox.find((x) => x.id === msg.id), d = m.payload.duel;
    assert.equal(done.crew.length, s.crew.length); assert.equal(done.rivals.cards.length, s.rivals.cards.length); assert.equal((done.fallen ?? []).length, (s.fallen ?? []).length);
    const op = done.crew.find((o) => o.id === d.opId);
    assert.equal(op.condition.injury, d.won ? 'healthy' : 'light'); if (!d.won) lost++;
    for (const o of done.crew) if (o.id !== op.id) assert.equal(o.condition.injury, s.crew.find((x) => x.id === o.id).condition.injury);
    assert.equal(d.call, go === 'go' ? 'read' : go.slice(3));
  }
  assert.ok(lost > 0);
});

test('the same answer always gives the same fight, and the odds shown are the fight’s own', () => {
  const { s, msg } = asking(); const run = () => resolveDecision(structuredClone(s), msg.id, 'go').inbox.find((m) => m.id === msg.id).payload.duel;
  assert.deepEqual(run(), run());
  const op = s.crew[0], card = rivalsOf(s)[0], them = rivalFighter(s, card, dossierOf(s, card));
  for (const call of CALLS) {
    const shown = roofChance(s, op, card, call); let won = 0; const n = 1500;
    for (let i = 0; i < n; i++) won += playDuel(op, them, call, s.seed, 'check', i).won ? 1 : 0;
    assert.ok(Math.abs(shown - won / n) < 0.12, `${call}: shown ${shown}, played ${won / n}`);
  }
});

test('pressing helps whoever is behind, and letting them come helps whoever is ahead', () => {
  const s = game(); const card = rivalsOf(s)[0]; const them = rivalFighter(s, card, dossierOf(s, card));
  const at = (v) => { const o = arm(s.crew[0], them.gear.bag[0]?.item.type ?? null); o.stats = Object.fromEntries(Object.keys(o.stats).map((k) => [k, v])); return (call) => { let n = 0; for (let i = 0; i < 6; i++) n += duelOdds(o, them, call, 1, i); return n / 6; }; };
  const mine = Object.values(them.stats); const mean = mine.reduce((a, b) => a + b, 0) / mine.length;
  const weak = at(Math.max(1, Math.round(mean - 4))), better = at(Math.min(20, Math.round(mean + 4)));
  assert.ok(weak('press') > weak('wait')); assert.ok(better('wait') > better('press'));
});

test('a rival brings the same weapon every time, and better people bring better', () => {
  const s = game(); for (const c of rivalsOf(s)) { const st = dossierOf(s, c).stats; const w = rivalWeapon(s, c, st); assert.equal(w, rivalWeapon(s, c, st)); assert.ok(w === null || KINDS.includes(w)); }
});

test('v146: an open challenge gets the four answers and can be fought; an old one is left as it was', async () => {
  const { s, msg } = asking(); msg.options = [{ id: 'go', label: 'x' }, { id: 'drop', label: 'y' }]; s.version = 145;
  const old = { ...structuredClone(msg), id: 'old', resolved: true, payload: { ...msg.payload, outcome: 'z' } }; s.inbox.push(old);
  const up = await importSave({ text: async () => JSON.stringify(s) }); assert.equal(up.version, SAVE_VERSION);
  assert.deepEqual(up.inbox.find((m) => m.id === msg.id).options.map((o) => o.id), ['go', 'go:press', 'go:wait', 'drop']);
  assert.deepEqual(up.inbox.find((m) => m.id === 'old'), old);
  assert.ok(resolveDecision(up, msg.id, 'go:press').inbox.find((m) => m.id === msg.id).payload.duel.beats.length);
});

test('the screen: both names, what each did, every line filled, and nothing to play where there is no page', async () => {
  const { s, msg } = asking(); const done = resolveDecision(s, msg.id, 'go'); const m = done.inbox.find((x) => x.id === msg.id), duel = m.payload.duel;
  const card = done.rivals.cards.find((c) => c.id === duel.cardId), op = done.crew.find((o) => o.id === duel.opId);
  const o = { duel, ops: [op, dossierOf(done, card)], names: [op.handle, card.name], items: [], crowd: [[], []], result: { won: duel.won, text: m.payload.outcome } };
  const html = roofDuelHtml(o); for (const t of [op.handle, card.name, FEUD_TEXT.watch.damage, FEUD_TEXT.watch.skip, FEUD_TEXT.watch.done]) assert.ok(html.includes(t), t);
  assert.doesNotMatch(html, /undefined|NaN|\{\w+\}/);
  for (const k of ['shot', 'swing', 'rush', 'counter']) for (const l of [...FEUD_TEXT.watch[k].hit, ...FEUD_TEXT.watch[k].miss]) assert.doesNotMatch(fill(l, { a: 'Ann', b: 'Bo' }), /[{}]|undefined/);
  for (const h of Object.keys(HOLDS)) assert.match(heldArt(h, op, null), /<(path|g|rect)/, h);
  const { document } = globalThis; delete globalThis.document; await playRoofDuel(o); if (document) globalThis.document = document;
});
