// Spotter's Eye marking the whole group (2026-12-12; after scripts/sim-reserve.mjs found enemy HP and a reserve do not make Cash In land more
// often). MEASURES ONLY: the variant exists in this sweep only (`spotterGroup`, registered below); nothing in the game reads it.
//
//   node scripts/sim-spotter-group.mjs [crews=20] [fights a crew a job=30] [date]
//
// Spotter's Eye today marks the body it hits. The variant also marks every other enemy up in that body's group (the vocabulary's `group` word,
// the pieces below: the same two triggers, a second piece each). Marks do nothing alone; they are read by Cash In (a mark is a status), Breacher
// (a hit on a marked body exposes the next armoured one) and Rout (a marked kill shakes one more), so the sweep crosses the two Spotters with each
// of those as the third piece, on the same crews, jobs, mixes and seeds as scripts/sim-cashin-levers.mjs. Stops (exit 2) at a death on cautious or steady.
import { writeFileSync } from 'node:fs';
import { createNewGame } from '../src/core/state.js';
import * as Fight from '../src/core/fight.js';
import { FIGHT_JOBS } from '../src/data/fights.js';
import { PAYLOADS } from '../src/data/builds.js';
import { makeRng } from '../src/core/rng.js';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const CREWS = Number(process.argv[2] ?? 20);
const FIGHTS = Number(process.argv[3] ?? 30);
const DATE = process.argv[4] ?? new Date().toISOString().slice(0, 10);
const OUT = new URL(`../docs/sims/spotter-group-${DATE}.md`, import.meta.url);

PAYLOADS.spotterGroup = {
  ...PAYLOADS.spotter, id: 'spotterGroup', name: 'Spotter’s Eye (group)',
  pieces: [
    ...PAYLOADS.spotter.pieces,
    { when: 'onHit', who: 'group', what: { apply: 'marked' } },
    { when: 'onCrack', who: 'group', what: { apply: 'marked' } },
  ],
};

const base = createNewGame({ seed: 1 }).crew;
function crewOf(seed, size) {
  const r = makeRng(seed);
  const span = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  return Array.from({ length: size }, (_, i) => {
    const op = structuredClone(base[i % base.length]);
    op.id = `sim${seed}-${i}`; op.handle = `R${i}`;
    op.role = i === 0 ? 'tech' : i === 1 ? 'medic' : 'fighter';
    for (const [st, lo, hi] of [['combat', 11, 16], ['cool', 6, 14], ['tech', i === 0 ? 11 : 8, 14], ['medical', i === 1 ? 11 : 6, 14]]) op.stats[st] = span(lo, hi);
    return op;
  });
}
const bestN = (crew, n) => crew.map((op, i) => ({ i, c: op.stats.combat })).sort((a, b) => b.c - a.c || a.i - b.i).slice(0, n).map((x) => x.i);
const JOBS = [
  { name: 'warehouse (docks, threat 4)', args: { type: FIGHT_JOBS.warehouse, diff: 12, threat: 4, site: 'docks', approach: 'loud' } },
  { name: 'data_pull (heights, threat 3)', args: { type: FIGHT_JOBS.data_pull, diff: 12, threat: 3, site: 'heights', approach: 'loud' } },
];
const swap = (kinds) => (b, rng) => { b.enemies.length = 0; b.hiredTotal = {}; for (const k of kinds) Fight.newEnemy(b, k, rng); };
const MIXES = {
  "the job's own": () => {},
  armoured: swap(['police', 'police', 'secforce', 'secforce', 'drone', 'drone']),
  swarm: swap(['hired', 'hired', 'hired', 'hired', 'hired', 'hired']),
  synthetic: swap(['drone', 'drone', 'drone', 'drone', 'drone']),
  mixed: (b, rng) => { for (const k of ['drone', 'drone', 'corp', 'corp']) Fight.newEnemy(b, k, rng); },
};
const RISKS = ['cautious', 'steady', 'committed'];
const SHOWN = ['steady', 'committed'];
const B = (move = null, payload = null) => ({ move, payload });
// A: best runner; B: next; C: third (the piece that reads marks). `spot` is where Spotter's Eye sits: 'a' or 'b'.
const SETUPS = [
  { name: 'Spotter + Cash In', a: B(null, '@spot'), b: B(), c: 'cashIn' },
  { name: 'Incendiary + Spotter + Cash In', a: B(null, 'incendiary'), b: B(null, '@spot'), c: 'cashIn' },
  { name: 'Contagion + Spotter + Cash In', a: B(null, 'contagion'), b: B(null, '@spot'), c: 'cashIn' },
  { name: 'Ricochet + Spotter, Pinning Shot + Cash In', a: B('ricochet', '@spot'), b: B('pinningShot'), c: 'cashIn' },
  { name: 'Spotter + Breacher', a: B(null, '@spot'), b: B(), c: 'breacher' },
  { name: 'Spotter + Rout', a: B(null, '@spot'), b: B(), c: 'rout' },
];
const SPOTS = { today: 'spotter', group: 'spotterGroup' };
const given = (crew, su, spot, withC) => {
  const [f, s, t] = bestN(crew, 3);
  const fill = (bd) => ({ ...bd, payload: bd.payload === '@spot' ? SPOTS[spot] : bd.payload });
  return crew.map((op, i) => (i === f ? { ...op, build: fill(su.a) } : i === s && (su.b.move || su.b.payload) ? { ...op, build: fill(su.b) } : i === t && withC ? { ...op, build: { move: null, payload: su.c } } : op));
};

function play(args, mix, seed, tag) {
  const b = Fight.buildFight({ ...args, watched: true }, makeRng(seed * 7 + tag));
  MIXES[mix](b, makeRng(seed * 13 + tag));
  const rng = makeRng(seed * 31 + tag);
  const n = { hits: 0, sts: 0, marked: 0, exposed: 0, shaken: 0 };
  while (!b.end && b.round < 30) {
    for (const l of Fight.playRound(b, rng).lines) {
      if (l.cashed) { n.hits++; n.sts += l.cashed; }
      if (l.status === 'marked' && l.payload) n.marked++;
      else if (l.status === 'exposed' && l.payload) n.exposed++;
      else if (l.status === 'shaken' && l.payload) n.shaken++;
    }
  }
  if (!b.end) Fight.playFight(b, rng);
  const won = b.end?.result === 'won';
  const downs = b.runners.filter((r) => r.down || r.dead).length;
  return { won, clean: won && downs === 0, downs, dead: b.runners.some((r) => r.dead), rounds: b.round, ...n };
}

const KEYS = ['clean', 'won', 'downs', 'dead', 'rounds', 'hits', 'sts', 'marked', 'exposed', 'shaken'];
const acc = {};
const deaths = [];
let played = 0;
sweep: for (const risk of RISKS) for (const mix of Object.keys(MIXES)) for (const su of SETUPS) for (const spot of Object.keys(SPOTS)) for (const withC of [false, true]) {
  const t = acc[`${risk}|${mix}|${su.name}|${spot}|${withC}`] = { n: 0, ...Object.fromEntries(KEYS.map((k) => [k, 0])) };
  for (const job of JOBS) for (let c = 0; c < CREWS; c++) {
    const crew = given(crewOf(9000 + c, 4 + (c % 3)), su, spot, withC);
    for (let i = 0; i < FIGHTS; i++) {
      const r = play({ ...job.args, crew, risk }, mix, c * 1000 + i + 1, JOBS.indexOf(job) + 1);
      played++; t.n++;
      for (const k of KEYS) t[k] += +r[k];
      if (r.dead && risk !== 'committed') { deaths.push({ risk, mix, setup: su.name, spot, withC, job: job.name, c, i }); break sweep; }
    }
  }
}

const out = [];
const L = (s = '') => out.push(s);
const P = (x) => `${Math.round(x * 100)}%`;
L(`# Spotter's Eye marking the whole group (${DATE})`);
L();
L(`\`node scripts/sim-spotter-group.mjs ${CREWS} ${FIGHTS} ${DATE}\`. Real fight code, hands-off. Measurement only: the group-marking Spotter exists in this sweep only. ${played} fights. Why: \`docs/sims/reserve-2026-12-12.md\`, the last lever, did not move Cash In.`);
L();
L('- **The variant:** Spotter\'s Eye also marks every other enemy up in the target\'s group, on a hit and on a crack (two more pieces in the same words: `who: group`, apply `marked`). A body with a mark never takes a second.');
L(`- **The rows:** Spotter's Eye on the best runner (or the second), the third piece on the third-best fighter; each cell reads clean wins as **no third piece → with it**, under today's Spotter and the group one. ${CREWS} crews, ${FIGHTS} fights a crew a job, ${JOBS.length} jobs, ${Object.keys(MIXES).length} mixes.`);
L();
if (deaths.length) {
  L('## STOPPED: a death on cautious or steady'); L();
  for (const d of deaths) L(`- ${d.risk}, ${d.mix}, ${d.setup}, ${d.spot} Spotter, third piece ${d.withC}, ${d.job}, crew ${d.c}, fight ${d.i}`);
  writeFileSync(OUT, out.join('\n') + '\n'); console.log(out.join('\n')); process.exit(2);
}
const sum = (risk, su, spot, withC, mixes = Object.keys(MIXES)) => mixes.reduce((s, mix) => { const t = acc[`${risk}|${mix}|${su.name}|${spot}|${withC}`]; for (const k of Object.keys(t)) s[k] = (s[k] ?? 0) + t[k]; return s; }, {});
const cell = (risk, mix, su, spot) => { const a = acc[`${risk}|${mix}|${su.name}|${spot}|false`]; const c = acc[`${risk}|${mix}|${su.name}|${spot}|true`]; return `${P(a.clean / a.n)} → ${P(c.clean / c.n)}`; };
for (const risk of SHOWN) {
  L(`## ${risk}: clean wins by mix (no third piece → with it)`);
  L();
  L(`| Crew | Spotter | ${Object.keys(MIXES).join(' | ')} |`);
  L(`| --- | --- | ${Object.keys(MIXES).map(() => '---').join(' | ')} |`);
  for (const su of SETUPS) for (const spot of Object.keys(SPOTS)) L(`| ${su.name} | ${spot} | ${Object.keys(MIXES).map((mix) => cell(risk, mix, su, spot)).join(' | ')} |`);
  L();
}
L('## What each piece did (with the third piece, every mix)');
L();
L('| Risk | Crew | Spotter | Marks put on a fight | Cash In hits a fight (statuses a hit) | Breacher exposes a fight | Rout shakes a fight | Rounds a fight | A death in a fight |');
L('| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
for (const risk of SHOWN) for (const su of SETUPS) for (const spot of Object.keys(SPOTS)) {
  const s = sum(risk, su, spot, true);
  L(`| ${risk} | ${su.name} | ${spot} | ${(s.marked / s.n).toFixed(2)} | ${su.c === 'cashIn' ? `${(s.hits / s.n).toFixed(2)} (${s.hits ? (s.sts / s.hits).toFixed(2) : '-'})` : '-'} | ${su.c === 'breacher' ? (s.exposed / s.n).toFixed(2) : '-'} | ${su.c === 'rout' ? (s.shaken / s.n).toFixed(2) : '-'} | ${(s.rounds / s.n).toFixed(1)} | ${P(s.dead / s.n)} |`);
}
L();
L('Deaths on cautious or steady: **none**.');
writeFileSync(OUT, out.join('\n') + '\n');
console.log(out.join('\n'));
