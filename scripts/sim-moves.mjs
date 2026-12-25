// Is each move worth its slot, and do the proposed ones combine (2026-12-23; drafts/PROPOSAL-moves-batch-2.md)? MEASURES ONLY: the proposed moves are
// registered here and nothing in the game reads them.
//
//   node scripts/sim-moves.mjs [fights a cell=150] [date]          the built abilities, and the proposed ones made of today's words
//   ONLY=<words in the row's label, split by |> node scripts/sim-moves.mjs ...                      only those rows (nothing written to docs/sims)
//   SRC=<another src folder> node scripts/sim-moves.mjs ...                                          measure a changed copy of the game
// Payback, I've Got You and Stare Down were proposed here first and are built since 2026-12-24.
//
// DECLARED BEFORE THE RUN: every row plays the same crews and seeds: four runners (a tech, a medic, two fighters) with a weapon each (WEAPON=type:tier, a Standard assault rifle when unset, `none` for the starting sidearm), two
// jobs, five enemy mixes (as scripts/sim-combos.mjs), steady and committed, plus cautious for the death rule. A piece sits on the best fighter; in a
// pair the second build is on the next best; a medic's piece is on the medic. Read: clean wins (won, nobody down) and HP lost against the row's own
// control, with the paired standard error, and how often a fight sees it fire. The shotgun's three need the fight map: see
// docs/sims/shotgun-pieces-2026-12-17.md. Rows run on worker threads.
import { writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const SRC = process.env.SRC ? pathToFileURL(`${resolve(process.env.SRC)}/`) : new URL('../src/', import.meta.url);
const load = (f) => import(new URL(f, SRC));
globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { createNewGame } = await load('core/state.js');
const Fight = await load('core/fight.js');
const { FIGHT_JOBS } = await load('data/fights.js');
const { MOVES, PAYLOADS, PASSIVES } = await load('data/builds.js');
const { makeRng } = await load('core/rng.js');
const N = Number(process.argv[2] ?? 150);
const WEAPON = (process.env.WEAPON ?? 'assault:standard').split(':');
const DATE = process.argv[3] ?? new Date().toISOString().slice(0, 10);

// The proposed moves, in the vocabulary's words.
const P = {
  strobe: { name: 'Strobe Charge', uses: 1, pieces: [{ when: 'onAttack', if: { enemiesUp: 2 }, who: 'group', what: { throw: 'pinned' } }] },
  firebomb: { name: 'Firebomb', uses: 1, dot: { tick: 5, rounds: 2 }, pieces: [{ when: 'onAttack', if: { enemiesUp: 2 }, who: 'group', what: { throw: 'burning' } }] },
  firebomb1: { name: 'Firebomb (one tick)', uses: 1, dot: { tick: 5, rounds: 1 }, pieces: [{ when: 'onAttack', if: { enemiesUp: 2 }, who: 'group', what: { throw: 'burning' } }] },
  firebomb10: { name: 'Firebomb (10 HP a tick)', uses: 1, dot: { tick: 10, rounds: 2 }, pieces: [{ when: 'onAttack', if: { enemiesUp: 2 }, who: 'group', what: { throw: 'burning' } }] },
  rattle: { name: 'Rattle', pieces: [{ when: 'onCrack', who: 'target', what: { apply: 'pinned' } }] },
  rattlePlate: { name: 'Rattle (any plate broken)', pieces: [{ when: 'onPlate', who: 'target', what: { apply: 'pinned' } }] },
};
for (const [id, m] of Object.entries(P)) MOVES[id] = { id, slot: 'move', needs: {}, desc: '', offer: '', word: m.name, ...m };
// Other strengths of Corrosive Rounds and Surge Arrow, swept for the 2026-12-25 buff (`ONLY="Corrosive|Surge Arrow"`).
const pc = (when, who, st, any = false) => ({ when, ...(any ? { if: { targetHas: 'any' } } : {}), who, what: { apply: st } });
const acid = (name, ...pieces) => ({ ...PAYLOADS.corrosive, name: `Corrosive Rounds ${name}`, pieces }), arrow = (name, ...pieces) => ({ ...PAYLOADS.surgeArrow, name: `Surge Arrow ${name}`, pieces });
const X = 'exposed', N_ = 'nextInGroup', T = 'target', Z = 'pinned';
const WAS = { acid: [pc('onHit', T, X, true), pc('onCrack', T, X, true), pc('onHit', N_, X, true)], arrow: [pc('onHit', T, Z), pc('onCrack', T, Z)] }; // as they were until 2026-12-25
const VAR = {
  acid0: acid('(before)', ...WAS.acid),
  acid1: acid('(plate broken)', ...WAS.acid, pc('onPlate', T, X)),
  acid2: acid('(plate broken, and the next)', ...WAS.acid, pc('onPlate', T, X), pc('onPlate', N_, X)),
  acid3: acid('(plate broken, a drop reaches the next)', ...WAS.acid, pc('onPlate', T, X), pc('onKill', N_, X)),
  acid4: acid('(plate broken and the next, a drop too)', ...WAS.acid, pc('onPlate', T, X), pc('onPlate', N_, X), pc('onKill', N_, X)),
  arrow0: arrow('(before)', ...WAS.arrow),
  arrow1: arrow('(a hit reaches the next)', ...WAS.arrow, pc('onHit', N_, Z)),
  arrow2: arrow('(a drop reaches the next)', ...WAS.arrow, pc('onKill', N_, Z)),
  arrow3: arrow('(hit, crack or drop reaches the next)', ...WAS.arrow, pc('onHit', N_, Z), pc('onCrack', N_, Z), pc('onKill', N_, Z)),
  arrow4: arrow('(hit, crack or drop reaches the group)', ...WAS.arrow, pc('onHit', 'group', Z), pc('onCrack', 'group', Z), pc('onKill', 'group', Z)),
};
for (const [id, v] of Object.entries(VAR)) PAYLOADS[id] = { ...v, id };
// The controls' stand-in moves. Holding an attack move takes a runner off the crew's default Protect order (core/fight.js hasMove) until it is spent (a medic or hacker only for one with limited uses, since 2026-12-24),
// which alone moves results by several points. So a move of that kind is read against a runner holding one that does nothing: `plain1`, one
// ordinary attack, spent when it fires (for a move with uses); `plainN`, never spent (for one without).
// `beam0` is Overcharge's: the same shot, no harder than the Liner's own; `beamN` are other strengths of it (HP more).
MOVES.plain1 = { id: 'plain1', slot: 'move', name: 'a plain shot', reach: 1, uses: 1, pieces: [{ when: 'onAttack', who: 'nearest', what: 'burst' }] };
MOVES.plainN = { id: 'plainN', slot: 'move', name: 'nothing', pieces: [{ when: 'onKill', who: 'target', what: 'none' }] };
const BEAMS = [0, 6, 9, 12, 18, 24];
for (const n of BEAMS) MOVES[`beam${n}`] = { ...MOVES.overcharge, id: `beam${n}`, name: `Overcharge at +${n} HP` };
const ordersOf = (id) => (MOVES[id]?.pieces.some((x) => ['onAttack', 'onHit', 'onKill'].includes(x.when)) ? (MOVES[id].uses ? 'plain1' : 'plainN') : null);
const nameOf = (id) => (MOVES[id] ?? PAYLOADS[id] ?? PASSIVES[id]).name;

// A row: [builds for the best fighter, the next best, the medic], each a list of ids, and the control it is read against (none: the bare crew).
const row = (a = [], b = [], m = [], ctl = null, liner = false) => ({ a, b, m, liner, ctl, label: [a.length && a.map(nameOf).join(' + '), b.length && b.map(nameOf).join(' + '), m.length && `medic: ${m.map(nameOf).join(' + ')}`].filter(Boolean).join(' / ') || 'no abilities' });
const SHOTGUN = Object.values(MOVES).filter((m) => m.shotgun).map((m) => m.id);
const built = [...Object.values(MOVES).filter((m) => !m.draft && !m.id.startsWith('plain') && !m.liner && m.id !== 'gotYou' && !P[m.id] && !SHOTGUN.includes(m.id)), ...Object.values(PAYLOADS).filter((p) => !p.draft && !VAR[p.id]), ...Object.values(PASSIVES)].map((p) => p.id);
const bare = row();
const solo1 = (id) => row([id], [], [], ordersOf(id) ? row([ordersOf(id)]) : bare);
// A pair's control gets the stand-in too, on the runner who gains the attack move, unless they hold another attack move already.
const even = (ids, ctl) => { const x = ids.find((q) => !ctl.includes(q)); const d = x && ordersOf(x); return d && !ctl.some(ordersOf) ? [d, ...ctl] : ctl; };
const pair = (a, b, m, ca, cb, cm) => row(a, b, m, row(even(a, ca), even(b, cb), even(m, cm)));
const PAIRS = [ // what each combination adds over the same crew without the piece under test
  pair(['breacher'], ['spotter'], [], [], ['spotter'], []), pair(['rout'], ['spotter'], [], [], ['spotter'], []),
  pair(['rend'], ['spotter'], [], [], ['spotter'], []), pair(['rend'], ['incendiary'], [], [], ['incendiary'], []), pair(['rend'], ['iceRounds'], [], [], ['iceRounds'], []),
  pair(['frostGrenade', 'iceRounds'], [], [], ['iceRounds'], [], []), pair(['chainReaction', 'incendiary'], [], [], ['incendiary'], [], []),
  pair(['corrosive'], ['spotter'], [], [], ['spotter'], []), pair(['corrosive'], ['rend'], [], [], ['rend'], []), pair(['corrosive'], ['breacher'], [], [], ['breacher'], []), pair(['surgeArrow'], ['rend'], [], [], ['rend'], []), pair(['surgeArrow'], ['shortcircuit'], [], [], ['shortcircuit'], []), pair(['ricochet', 'secondWind'], ['incendiary'], [], ['ricochet'], ['incendiary'], []),
  pair(['strobe'], ['rend'], [], [], ['rend'], []), pair(['strobe'], ['corrosive'], [], [], ['corrosive'], []), pair(['ricochet'], ['strobe'], [], ['ricochet'], [], []),
  pair(['firebomb', 'chainReaction'], [], [], ['chainReaction'], [], []), pair(['firebomb'], ['corrosive'], [], [], ['corrosive'], []), pair(['firebomb'], ['rend'], [], [], ['rend'], []),
  pair(['ricochet', 'secondWind'], [], [], ['ricochet'], [], []), pair(['firebomb1', 'chainReaction'], [], [], ['chainReaction'], [], []), pair(['firebomb1'], ['rend'], [], [], ['rend'], []),
  pair(['stareDown', 'throughAndThrough'], [], [], ['throughAndThrough'], [], []), 
  pair(['iceRounds', 'strobe'], [], [], ['iceRounds'], [], []), pair(['frostGrenade', 'rend'], [], [], ['rend'], [], []), pair(['strobe', 'rend'], [], [], ['rend'], [], []), pair(['overHere', 'counter'], [], [], ['overHere'], [], []),
  pair(['rattle'], ['rend'], [], [], ['rend'], []), pair(['rattle', 'incendiary'], [], [], ['incendiary'], [], []), pair(['ricochet', 'rattle'], [], [], ['ricochet'], [], []),
  pair(['ricochet', 'stareDown'], [], [], ['ricochet'], [], []), pair(['stareDown'], ['rend'], [], [], ['rend'], []),
  pair(['payback'], ['overHere'], [], [], ['overHere'], []), pair(['payback', 'incendiary'], ['rend'], [], ['incendiary'], ['rend'], []),
    pair([], [], ['gotYou'], [], [], []), pair(['incendiary'], [], ['gotYou'], ['incendiary'], [], []), pair(['ricochet'], ['rend'], ['gotYou'], ['ricochet'], ['rend'], []), pair(['overHere'], [], ['gotYou'], ['overHere'], [], []), pair(['incendiary'], ['rend'], ['gotYou'], ['incendiary'], ['rend'], []),
];
// ORDERS=1: Pinning Shot and Stare Down on the best fighter, the next, the medic and both fighters, against the bare crew (the Protect rule's own check).
const ORDER_ROWS = process.env.ORDERS ? ['pinningShot', 'stareDown'].flatMap((id) => [row([id], [], [], bare), row([], [id], [], bare), row([], [], [id], bare), row([id], [id], [], bare)]) : null;
const linerBare = { ...row([], [], [], null, true), label: 'no abilities (a Liner in hand)' };
const ONLY = process.env.ONLY?.split('|');
const ROWS = ORDER_ROWS ? [bare, linerBare, ...ORDER_ROWS] : [bare, linerBare, ...['overcharge', ...(ONLY ? BEAMS.slice(1).map((n) => `beam${n}`) : [])].map((id) => row([id], [], [], row(['beam0'], [], [], null, true), true)), ...built.map((id) => solo1(id)), ...Object.keys(P).map((id) => solo1(id)), ...(ONLY ? Object.keys(VAR).map((id) => solo1(id)) : []), ...PAIRS].filter((r, i) => i < 2 || !ONLY || ONLY.some((w) => r.label.includes(w)));

const base = createNewGame({ seed: 1 }).crew;
function crewOf(seed, { a, b, m, liner }) {
  const r = makeRng(seed); const span = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  const crew = Array.from({ length: 4 }, (_, i) => {
    const op = structuredClone(base[i % base.length]);
    Object.assign(op, { id: `s${i}`, handle: `R${i}`, role: i === 0 ? 'tech' : i === 1 ? 'medic' : 'fighter', traits: [], earned: [] });
    for (const k of Object.keys(op.stats)) op.stats[k] = span(8, 11);
    for (const k of ['combat', 'marksmanship']) op.stats[k] = i > 1 ? span(11, 14) : span(8, 11);
    if (i === 0) op.stats.tech = span(11, 14); if (i === 1) op.stats.medical = span(11, 14);
    op.gear = { armour: null, implants: [], bag: WEAPON[0] === 'none' && !(i === 2 && liner) ? [] : [{ item: { uid: `w${i}`, type: i === 2 && liner ? 'liner' : WEAPON[0], tier: WEAPON[1] }, x: 0, y: 0 }] };
    op.condition = { ...op.condition, injury: 'healthy' };
    return op;
  });
  const give = (op, ids) => { op.build = { moves: ids.filter((x) => MOVES[x]), payload: ids.find((x) => PAYLOADS[x]) ?? null, passives: ids.filter((x) => PASSIVES[x]) }; };
  give(crew[2], a); give(crew[3], b); give(crew[1], m); give(crew[0], []);
  return crew;
}
const JOBS = [{ type: FIGHT_JOBS.warehouse, diff: 12, threat: 4, site: 'docks', approach: 'loud' }, { type: FIGHT_JOBS.data_pull, diff: 12, threat: 3, site: 'heights', approach: 'loud' }];
const swap = (kinds) => (b, rng) => { b.enemies.length = 0; b.hiredTotal = {}; for (const k of kinds) Fight.newEnemy(b, k, rng); };
const MIXES = {
  "the job's own": () => {}, armoured: swap(['police', 'police', 'secforce', 'secforce', 'drone', 'drone']), swarm: swap(Array(6).fill('hired')),
  synthetic: swap(Array(5).fill('drone')), tough: swap(['corp', 'corp', 'enforcer', 'enforcer']),
};
const RISKS = ['cautious', 'steady', 'committed'];

/** One fight; the pieces under test are counted by uses spent, a status put on, or a line that names them. */
function play(spec, crew, risk, mix, seed, tag, test) {
  const b = Fight.buildFight({ ...spec, crew, risk, watched: true }, makeRng(seed * 7 + tag));
  for (const r of b.runners) { const n = BEAMS.find((x) => r.build?.moves?.includes(`beam${x}`)); if (n != null && r.overHit) r.overHit = r.hit + n; }
  MIXES[mix](b, makeRng(seed * 13 + tag));
  const rng = makeRng(seed * 31 + tag); let fires = 0;
  while (!b.end && b.round < 30) for (const l of Fight.playRound(b, rng).lines) if (l.payload === test && l.key !== 'tick') fires++;
  if (!b.end) Fight.playFight(b, rng);
  if (MOVES[test]?.uses) fires = b.runners.reduce((n, r) => n + (r.used?.[test] ?? 0), 0);
  const downs = b.runners.filter((r) => r.down || r.dead).length;
  return { clean: +(b.end?.result === 'won' && !downs), hp: b.hpLost, dead: +b.runners.some((r) => r.dead), rounds: b.round, fires };
}
/** The piece a row tests: the one its control lacks. */
const testOf = (r) => { const c = r.ctl; return c ? [...r.a, ...r.b, ...r.m].find((x) => ![...c.a, ...c.b, ...c.m].includes(x)) : null; };
function runRow(i) {
  const R = ROWS[i]; const test = testOf(R); const out = {};
  for (const risk of RISKS) for (const mix of Object.keys(MIXES)) {
    const t = out[`${risk}|${mix}`] = { n: 0, clean: 0, base: 0, dhp: 0, hp: 0, dc2: 0, dead: 0, rounds: 0, fires: 0, any: 0 };
    for (const [j, spec] of JOBS.entries()) for (let s = 1; s <= N; s++) {
      const x = play(spec, crewOf(9000 + s % 40, R), risk, mix, s, j + 1, test);
      const c = R.ctl ? play(spec, crewOf(9000 + s % 40, R.ctl), risk, mix, s, j + 1, null) : x;
      const d = x.clean - c.clean;
      t.n++; t.clean += x.clean; t.base += c.clean; t.dc2 += d * d; t.hp += x.hp; t.dhp += x.hp - c.hp; t.dead += x.dead; t.rounds += x.rounds; t.fires += x.fires; t.any += x.fires > 0;
    }
  }
  return out;
}

if (!isMainThread) { parentPort.on('message', (i) => parentPort.postMessage({ i, out: runRow(i) })); }
else {
  const T = Number(process.env.THREADS ?? 3); let next = 0; const res = [];
  await Promise.all(Array.from({ length: T }, () => new Promise((done, fail) => {
    const w = new Worker(new URL(import.meta.url), { argv: process.argv.slice(2), workerData: 1 });
    const go = () => { if (next < ROWS.length) w.postMessage(next++); else { w.terminate(); done(); } };
    w.on('message', ({ i, out }) => { res[i] = out; go(); }); w.on('error', fail); go();
  })));
  const mixes = Object.keys(MIXES); const pc = (x) => `${Math.round(x * 100)}%`; const sg = (x) => `${x >= 0 ? '+' : '−'}${Math.abs(x).toFixed(1)}`;
  const sum = (o, risks) => { const t = {}; for (const [k, v] of Object.entries(o)) if (risks.includes(k.split('|')[0])) for (const [f, n] of Object.entries(v)) t[f] = (t[f] ?? 0) + n; return t; };
  const L = [`# The moves, one by one and in pairs (${DATE})`, '', `\`node scripts/sim-moves.mjs ${N} ${DATE}\`. Real fight code, hands-off, measures only. The setup and what is read were declared first, at the top of the script. ${ROWS.length} rows, ${2 * N} fights a cell, each played twice (with the piece, and its control on the same seed).`, '',
    'Gain: clean wins (won, nobody down) in points over the control (the same crew without the piece; for a move that fires on an attack, a hit or a kill, the same crew with a move that does nothing, since holding one takes a runner off Protect), steady and committed together, ± the paired standard error. HP: HP lost a fight against the control (less is better).', ''];
  const table = (title, rows) => { L.push(`## ${title}`, '', `| Build | Gain | HP lost | Fights it fires in | Fires a fight | ${mixes.join(' | ')} |`, `| --- | --- | --- | --- | --- |${mixes.map(() => ' --- |').join('')}`);
    for (const i of rows) { const t = sum(res[i], ['steady', 'committed']); const g = (t.clean - t.base) / t.n; const se = Math.sqrt(Math.max(0, t.dc2 / t.n - g * g) / t.n);
      L.push(`| ${ROWS[i].label} | ${sg(g * 100)} ± ${(se * 100).toFixed(1)} | ${sg(t.dhp / t.n)} | ${pc(t.any / t.n)} | ${(t.fires / t.n).toFixed(2)} | ${mixes.map((m) => { const q = sum(Object.fromEntries(Object.entries(res[i]).filter(([k]) => k.endsWith(`|${m}`))), ['steady', 'committed']); return `${pc(q.clean / q.n)} (${sg(((q.clean - q.base) / q.n) * 100)})`; }).join(' | ')} |`); }
    L.push(''); };
  const idx = ROWS.map((_, i) => i); const gain = (i) => { const t = sum(res[i], ['steady', 'committed']); return (t.clean - t.base) / t.n; };
  const isNew = (i) => [...ROWS[i].a, ...ROWS[i].b, ...ROWS[i].m].some((x) => P[x] || VAR[x]); const solo = (i) => !PAIRS.includes(ROWS[i]);
  const by = (f) => idx.filter(f).sort((x, y) => gain(y) - gain(x));
  table('Controls', [0, 1]); table('Built, alone', by((i) => i > 1 && solo(i) && !isNew(i))); table('Proposed, alone', by((i) => solo(i) && isNew(i)));
  table('Pairs of built pieces (the gain is the first piece the control lacks)', by((i) => !solo(i) && !isNew(i))); table('Pairs with a proposed piece', by((i) => !solo(i) && isNew(i)));
  const dead = idx.map((i) => [ROWS[i].label, sum(res[i], ['cautious', 'steady']).dead]).filter((x) => x[1]);
  L.push(dead.length ? `**DEATHS ON CAUTIOUS OR STEADY:** ${dead.map((x) => x.join(': ')).join('; ')}` : 'Deaths on cautious or steady: **none**, in every row.', '', `Weapons: ${WEAPON[0] === 'none' ? 'none bought (the sidearm every runner starts with, 10 HP a hit, the same as a plate takes off)' : WEAPON.join(', ')}.`);
  if (!ONLY && !ORDER_ROWS) writeFileSync(new URL(`../docs/sims/moves-${DATE}${WEAPON[0] === 'none' ? '-starter-guns' : ''}.md`, import.meta.url), `${L.join('\n')}\n`); console.log(L.join('\n'));
}
