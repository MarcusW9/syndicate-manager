// The one against one on a roof, fought blow by blow (core/roofduel.js, ui/roofduel.js; DESIGN.md 2026-12-23).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { CALLS, duelOdds, playDuel, rivalAbility, rivalFighter, rivalWeapon } from '../src/core/roofduel.js';
import { buildOf, buildWith } from '../src/core/builds.js';
import { counterLook } from '../src/core/fightmap.js';
import { feudsOf, noteJobMeeting, tickFeuds, rivalKnows, roofChance, roofRead } from '../src/core/feuds.js';
import { mondayWord } from '../src/core/rivals.js';
import { resolveDecision } from '../src/core/decisions.js';
import { cardToOperative, dossierOf } from '../src/core/dossier.js';
import { importSave } from '../src/save/save.js';
import { FEUD, FEUD_TEXT, fill } from '../src/data/feuds.js';
import { WORD_TEXT as RIVAL_WORD } from '../src/data/rivals.js';
import { roofDuelHtml, heldArt, playRoofDuel } from '../src/ui/roofduel.js';
import { HOLDS } from '../src/ui/roofrig.js';
import { roofRule } from '../src/ui/messages.js';
import { V } from '../src/ui/view.js';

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

/** An open challenge changed first, answered `go`: { before, after, d, m, op, rival, pair }. */
const fought = (seed, go, change = () => {}) => {
  const { s, msg } = asking(seed); const pair = s.feuds.pairs[0]; const op = s.crew.find((o) => o.id === pair.opId); change(s, op, pair);
  const after = resolveDecision(s, msg.id, go), m = after.inbox.find((x) => x.id === msg.id), d = m.payload.duel;
  return { before: s, after, d, m, op: after.crew.find((o) => o.id === pair.opId), rival: after.rivals.cards.find((c) => c.id === d.cardId), pair: after.feuds.pairs.find((p) => p.id === pair.id) };
};

test('nobody dies whichever way they fight: any weapon, already hurt, worn out and outclassed', () => {
  const count = { 'go': 0, 'go:press': 0, 'go:wait': 0 }; let doses = 0;
  for (const kind of KINDS) for (const go of Object.keys(count)) for (let seed = 1; seed <= 8; seed++) {
    const { before, after, d, op, rival } = fought(seed, go, (s, o) => {
      o.gear.bag = arm(o, kind).gear.bag; for (const k of Object.keys(o.stats)) o.stats[k] = 1; // the weakest there could be
      o.condition.injury = 'light'; o.condition.injuryDays = 5; o.condition.fatigue = 60;
    });
    if (!d.won) count[go]++; doses += d.beats.filter((b) => b.dose).length;
    assert.ok(op, 'still ours'); assert.equal(op.condition.injury, 'light'); assert.ok(op.condition.injuryDays >= 5);
    assert.ok(rival, 'and theirs still runs'); assert.equal(rival.tongId, before.rivals.cards.find((c) => c.id === rival.id).tongId);
    assert.deepEqual(after.crew.map((o) => o.id), before.crew.map((o) => o.id)); assert.ok(!after.crew.some((o) => o.condition.injury === 'dead'));
    assert.deepEqual(after.memorial, before.memorial);
  }
  for (const [go, n] of Object.entries(count)) assert.ok(n > 20, `${go}: ${n} losses is too few to prove it`); assert.ok(doses > 0);
});

test('the result is the same everywhere, and The Word never says who won', () => {
  const seen = new Set(); const telling = /\b(beat|beaten|won|wins?|winner|lost|lose|loser|victory|defeat\w*|better)\b/i;
  for (const l of RIVAL_WORD.roof) assert.doesNotMatch(l, telling);
  for (const kind of ['unfinished', 'respect', 'rivalry']) for (const go of ['go', 'go:press', 'go:wait']) for (let seed = 1; seed <= 24; seed++) {
    const { before, after, d, m, op, rival, pair } = fought(seed, go, (s, o, p) => { p.kind = kind; });
    const [up, down] = d.won ? [op.handle, rival.name] : [rival.name, op.handle];
    assert.ok(m.payload.outcome.startsWith(`${up} beat ${down}`), m.payload.outcome);
    assert.equal(op.history.at(-1), `Day ${after.day}: ${d.won ? 'beat' : 'lost to'} ${rival.name} on a roof`);
    const ours = feudsOf(after, { opId: op.id }), theirs = feudsOf(after, { rivalId: rival.runnerId ?? rival.id }); assert.deepEqual(ours, theirs);
    if (!pair) assert.ok(kind === 'rivalry' && !d.near && !ours.length, 'only the last round ends it');
    else assert.equal(ours[0].line, d.near ? `${op.handle} and ${rival.name} fought on a roof, and there was very little in it.` : `${up} beat ${down} on a roof, and it was not close.`);
    const told = after.rivals.word.slice(before.rivals.word.length); assert.deepEqual(told, [{ day: after.day, kind: 'roof', refs: [rival.id, `ours:${op.id}`] }]); // the same entry, whoever won
    assert.ok(mondayWord(after).some((w) => w.kind === 'roof'));
    seen.add(`${kind} ${d.near ? 'close' : 'clear'} ${d.won ? 'won' : 'lost'}`);
  }
  assert.equal(seen.size, 12, [...seen].join(', '));
});

test('closed or reloaded in the middle: the saved game already holds the whole fight, and it cannot be fought twice', async () => {
  for (const go of ['go', 'go:press', 'go:wait']) {
    const { after, m } = fought(5, go); const back = await importSave({ text: async () => JSON.stringify(after) });
    assert.deepEqual(back.inbox.find((x) => x.id === m.id), m); assert.deepEqual(back.crew.map((o) => o.condition), after.crew.map((o) => o.condition));
    for (const other of ['go', 'go:press', 'go:wait', 'drop']) assert.equal(resolveDecision(back, m.id, other), back);
  }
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
  for (const k of ['shot', 'swing', 'rush', 'counter', 'answer']) for (const l of [...FEUD_TEXT.watch[k].hit, ...(FEUD_TEXT.watch[k].miss ?? [])]) assert.doesNotMatch(fill(l, { a: 'Ann', b: 'Bo' }), /[{}]|undefined/);
  for (const h of Object.keys(HOLDS)) assert.match(heldArt(h, op, null), /<(path|g|rect)/, h);
  const { document } = globalThis; delete globalThis.document; await playRoofDuel(o); if (document) globalThis.document = document;
});

// ---- abilities on a roof (slice 3, 2026-12-31)
const ALL = { moves: ['counter', 'pinningShot', 'knockedBack'], payload: 'iceRounds', passives: [] };
const marksOf = (b) => ['pin', 'knock', 'ice'].filter((k) => b[k]);

test('abilities: each once a fight for each side, and a lost turn is always the very next beat', () => {
  const s = game(); const seen = new Set(); const cards = rivalsOf(s).slice(0, 6);
  for (const kind of KINDS) for (const theirs of KINDS) for (const [n, card] of cards.entries()) for (const [i, build] of [ALL, ALL, ...FEUD.duel.abilities.map(buildWith)].entries()) {
    const op = { ...arm(s.crew[n % s.crew.length], kind), build }, them = { ...arm(rivalFighter(s, card, dossierOf(s, card)), theirs), build };
    const { beats, held } = playDuel(op, them, 'read', 4, kind, theirs, n, i);
    for (const by of ['us', 'them']) {
      const mine = beats.filter((b) => b.by === by); const once = (f, what) => assert.ok(mine.filter(f).length <= 1, what);
      once((b) => b.do === 'answer', 'Counter'); once((b) => b.pin, 'Pinning Shot'); once((b) => b.knock, 'Knocked Back'); once((b) => b.ice === 'freeze', 'the freeze');
    }
    beats.forEach((b, k) => {
      const next = beats[k + 1], last = beats[k - 1], who = b.by === 'us' ? 1 : 0;
      for (const m of marksOf(b)) { seen.add(m === 'ice' ? b.ice : m); assert.ok(b.hit > 0 && b.hp[who] > 0, 'only a hit that leaves them standing'); assert.ok(!['counter', 'answer'].includes(b.do)); }
      if (b.pin || b.knock || b.ice === 'freeze') { if (next) { assert.equal(next.do, 'lost'); assert.notEqual(next.by, b.by); assert.equal(next.why, b.knock ? 'knock' : b.pin ? 'pin' : 'ice'); } }
      if (b.knock) { assert.equal(held[who ? 0 : 1], 'shotgun'); assert.equal(b.far, false); if (next) assert.equal(next.far, true); }
      if (b.do === 'lost') { assert.equal(b.hit, 0); assert.ok(marksOf(last).length); }
      if (b.do === 'answer') { seen.add('answer'); assert.ok(b.hit > 0 && b.strong); assert.equal(last.hit, 0); assert.notEqual(last.by, b.by); assert.ok(['blink', 'spin', 'under'].includes(b.look)); }
    });
  }
  assert.deepEqual([...seen].sort(), ['answer', 'chill', 'freeze', 'knock', 'pin']);
});

test('abilities: nobody dies of one either, and each is worth having without deciding the fight', () => {
  const s = game(9); const card = rivalsOf(s).find((c) => !rivalAbility(s, c, dossierOf(s, c).stats)); const them = arm(rivalFighter(s, card, dossierOf(s, card)), 'nunchaku');
  const op = arm(s.crew[0], 'shotgun'); op.stats = { ...them.stats }; const rate = (build) => { let n = 0; for (let i = 0; i < 8; i++) n += duelOdds({ ...op, build }, them, 'read', 2, i); return n / 8; };
  const plain = rate(null); for (const id of FEUD.duel.abilities) { const more = rate(buildWith(id)) - plain; assert.ok(more > 0.02 && more < 0.3, `${id}: ${more}`); }
  for (const go of ['go', 'go:press', 'go:wait']) for (let seed = 1; seed <= 12; seed++) {
    const { after, op: o } = fought(seed, go, (st, x) => { x.build = ALL; x.condition.injury = 'light'; x.condition.injuryDays = 5; for (const k of Object.keys(x.stats)) x.stats[k] = 1; });
    assert.equal(o.condition.injury, 'light'); assert.ok(!after.crew.some((x) => x.condition.injury === 'dead'));
  }
});

test('a rival\'s ability: the same every time, one they have the stats and weapon for, and none under a real weapon\'s rating', () => {
  const have = new Set();
  for (const seed of [1, 2, 3, 4]) { const s = game(seed); for (const c of s.rivals.cards) {
    const st = dossierOf(s, c).stats, id = rivalAbility(s, c, st); assert.equal(id, rivalAbility(s, c, st)); if (!id) continue; have.add(id);
    assert.notEqual(rivalWeapon(s, c, st), null); if (id === 'knockedBack') assert.equal(rivalWeapon(s, c, st), 'shotgun'); if (id === 'iceRounds') assert.notEqual(rivalWeapon(s, c, st), 'nunchaku');
    assert.deepEqual(buildOf(rivalFighter(s, c, dossierOf(s, c))), buildWith(id));
  } }
  assert.deepEqual([...have].sort(), [...FEUD.duel.abilities].sort());
});

test('what a rival can do is ours to know once they are scouted or have used it on us, and they keep it when they sign', () => {
  const s = game(4); const card = rivalsOf(s).find((c) => rivalAbility(s, c, dossierOf(s, c).stats)); const id = rivalAbility(s, card, dossierOf(s, card).stats), who = card.runnerId ?? card.id;
  assert.deepEqual(rivalKnows(s, card), { known: false, shown: false, id: null });
  assert.equal(cardToOperative(s, card).build?.moves?.length ?? 0, 0, 'nothing shown, nothing kept');
  const told = structuredClone(s); told.feuds.shown[who] = id; assert.deepEqual(rivalKnows(told, card), { known: true, shown: true, id });
  assert.deepEqual(buildOf(cardToOperative(told, card)), buildWith(id));
  const op = { ...arm(s.crew[0], 'shotgun'), build: ALL }; assert.deepEqual(roofRead(s, op, card).ours, FEUD.duel.abilities);
  assert.ok(!roofRead(s, { ...arm(op, 'pistol'), build: ALL }, card).ours.includes('knockedBack'), 'only with a shotgun');
});

test('an ability used on a roof is remembered, only then, and is in the saved game', async () => {
  let shown = 0, kept = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const { after, d, rival } = fought(seed, 'go'); const used = d.beats.some((b) => b.by === 'them' && (b.do === 'answer' || marksOf(b).length)); const who = rival.runnerId ?? rival.id;
    assert.equal(!!after.feuds.shown[who], used); if (!used) { kept++; continue; } shown++;
    assert.ok(FEUD.duel.abilities.includes(after.feuds.shown[who]));
    const back = await importSave({ text: async () => JSON.stringify(after) }); assert.deepEqual(back.feuds.shown, after.feuds.shown);
  }
  assert.ok(shown > 0 && kept > 0, `${shown} shown, ${kept} not`);
});

test('v162: a save from before gets an empty list of what rivals have shown', async () => {
  const s = game(); s.version = 161; delete s.feuds.shown; const up = await importSave({ text: async () => JSON.stringify(s) });
  assert.equal(up.version, SAVE_VERSION); assert.deepEqual(up.feuds.shown, {});
});

test('Counter is drawn by who does it: techs and the wired blink, trained fighters spin in, the quick go under', () => {
  const op = { role: 'driver', stats: { agility: 12, closeCombat: 8 }, gear: { armour: null, implants: [], bag: [] } };
  assert.equal(counterLook(op), 'under'); assert.equal(counterLook({ ...op, role: 'tech' }), 'blink'); assert.equal(counterLook({ ...op, stats: { agility: 10, closeCombat: 14 } }), 'spin');
  assert.equal(counterLook({ ...op, spec: { id: 'duelist' } }), 'spin'); assert.equal(counterLook({ ...op, gear: { ...op.gear, implants: [{ uid: 'i', type: 'reflex', tier: 'standard' }] } }), 'blink');
});

test('Ice Rounds: "chills" is underlined, and a tap opens a box saying what chilled and frozen do', () => {
  const shut = roofRule('iceRounds', 'Ann'); assert.equal(shut.match(/data-action="skill-term"/g).length, 1); assert.match(shut, /aria-expanded="false">chills<\/button>/); assert.ok(!shut.includes('tipcard'));
  V.skillTerm = 'roof|Ann'; const open = roofRule('iceRounds', 'Ann'); assert.match(open, /aria-expanded="true"/); assert.match(open, /slowed and always moves last[\s\S]*frozen/); assert.ok(!roofRule('iceRounds', 'Bo').includes('tipcard'), 'only under the one tapped');
  V.skillTerm = null; assert.doesNotMatch(roofRule('counter', 'Ann') + open, /\{\w+\}|undefined/);
});

test('the words: "Counter" is only ever the ability, and every ability has its rule', () => {
  const T = FEUD_TEXT.watch; assert.equal(T.answer_, 'Counter'); assert.equal(T.counter_, 'Hits back');
  for (const id of FEUD.duel.abilities) assert.doesNotMatch(fill(FEUD_TEXT.roof.rules[id], { name: 'Ann' }), /[{}]/);
  for (const l of Object.values(T.lost)) assert.doesNotMatch(fill(l, { a: 'Ann' }), /[{}]/);
});
