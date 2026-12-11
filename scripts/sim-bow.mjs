// The folding bow measured (2026-12-11; HANDOFF 2k: "a sim of the bow, its pieces and the Stringer against the rifle and Ricochet").
// MEASURES ONLY: nothing in src/ changes and nothing is tuned here. Engine-2 fights (core/fight.js buildFight + playRound, hands-off on
// the crew's default orders), a crew of three, Endurance 12, Agility 10, Speed 10, no armour, the same seeds for every row.
//
//   node scripts/sim-bow.mjs [fights a row=200] [parts=A,B,C,D]
//
// DECLARED BEFORE THE RUN.
// Enemies, three mixes, each at threat 3, 4 and 5 (difficulty 10 + 2 x threat), holdYard:
//   street      the docks' own (hired and enforcers; no plates)
//   corporate   secforce at Glass Heights (plates: the bow's 4 damage against a plate is the open question)
//   drones      a drone force (a gun platform and scouts: machines, plated; Surge Arrow's only targets)
// Approaches: loud and stealth (a stealth start puts the crew in among the first group, where the bow is -1 and a long rifle -3).
// Risks: cautious, steady and committed are all played; a death on cautious or steady is printed at once (the design rule).
//
// A · The bow against the other guns, all three runners carrying the same thing, no pieces:
//   bow (damage 4, Marksmanship, -1 close), assault rifle (4, Marksmanship, -1 close), long rifle (5, Marksmanship, -3 close),
//   sidearm (3, Shooting +1), Liner (3, Marksmanship, no close penalty, burns 1 plate, banks).
//   Two profiles: marksman (Marksmanship 12, Shooting 9) and even (11 and 11). A bow should beat a sidearm for a marksman and
//   not for an even runner by much; it should sit near the assault rifle (same damage and close rule, 400 cheaper, quiet, no Suppress).
// B · The bow's pieces against Ricochet, marksman profile, the first two runners holding the build (the rest none):
//   bow + none, Through and Through, Pinning Shot, Surge Arrow, Pinning Shot + Surge Arrow, Ricochet; assault rifle + Ricochet;
//   sidearm + Ricochet. Counted: pins put on, carries (Through and Through), bounces (Ricochet).
//   A bow piece should be worth about what Ricochet is worth to a gun, not far more (the combo sweep's "far stronger": +15 points).
// C · The Stringer, stealth only, marksman profile: three bows, no Stringer; three bows, the first a Stringer; one Stringer with a bow
//   and two sidearms; three bows, the first a Stringer with Pinning Shot. Counted: First arrow's hits and drops, and ghost fights
//   (no gun went off on our side, a bow dropped someone, a Stringer stood: core/runfight.js ghostOf, worth one heat off the job).
//
// D · (added 2026-12-11, when the owner opened the bow's pieces to every weapon: "less restrictive and more overlapping combinations")
//   The bow's pieces on the other weapons, marksman profile (Close combat 12 for the nunchaku rows), the first two runners holding the
//   build: assault rifle, Liner, sidearm and nunchaku, each with none, Through and Through, Pinning Shot, Surge Arrow and the best pair.
//   Each piece on another weapon should be worth about what it is on a bow, and no pair far beyond Ricochet's best.
//
// Gates and heat are not fight numbers and are read, not simulated: BOW_JOBS 2, the Stringer's 3 bow jobs, Ghost kills' 1 heat.
import { createNewGame } from '../src/core/state.js';
import { makeRng } from '../src/core/rng.js';
import * as F from '../src/core/fight.js';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const N = Number(process.argv[2] ?? 200);
const PARTS = (process.argv[3] ?? 'A,B,C,D').split(',');
const THREATS = [3, 4, 5];
const RISKS = ['cautious', 'steady', 'committed'];
const SHOWN = ['steady', 'committed'];
const MIXES = { street: { site: 'docks' }, corporate: { site: 'heights', opposition: 'corporate' }, drones: { site: 'heights', opposition: 'drones' } };
const PROFILES = { marksman: { combat: 9, marksmanship: 12 }, even: { combat: 11, marksmanship: 11 } };
const KIT = { bow: 'bow', assault: 'assault', rifle: 'rifle', sidearm: 'pistol', liner: 'liner' };
const KIT_D = { ...KIT, nunchaku: 'nunchaku' }; // part D only: part A's rows stay what they were
PROFILES.brawler = { combat: 9, marksmanship: 12, closeCombat: 12 }; // part D's nunchaku rows
const pct = (n, d) => `${d ? Math.round((n / d) * 100) : 0}%`.padStart(4);
const deaths = [];

/** A crew of three: `kits` a kit a runner, `builds` a build a runner (or null), `spec` a specialisation a runner (or null). */
function crew(seed, profile, kits, builds = [], specs = []) {
  return createNewGame({ seed }).crew.slice(0, 3).map((op, i) => {
    Object.assign(op.stats, { endurance: 12, agility: 10, speed: 10, closeCombat: 8, strength: 10, ...PROFILES[profile] });
    op.gear = { weapon: { uid: `w-${op.id}`, type: KIT_D[kits[i]], tier: 'standard' }, armour: null, tool: null, implant: null };
    op.condition = { injury: null };
    op.build = builds[i] ?? null;
    op.spec = specs[i] ? { id: specs[i] } : null;
    return op;
  });
}

/** One fight hands-off; its lines counted. */
function fight({ mix, threat, approach, risk, ops }, i) {
  const b = F.buildFight({ type: 'holdYard', diff: 10 + threat * 2, threat, ...MIXES[mix], crew: ops, approach, risk }, makeRng(1000 + i));
  const rng = makeRng(5000 + i);
  const c = { pins: 0, carries: 0, bounces: 0, first: 0, firstHit: 0, firstOut: 0 };
  while (!b.end && b.round < 30) {
    for (const l of F.playRound(b, rng).lines) {
      if (l.status === 'pinned' && l.key !== 'tick') c.pins++;
      if (/^through(Round|Beam|Blow)?(Hit|Crack|Out|Miss)$/.test(l.key)) c.carries++; // any weapon's words (2026-12-11)
      if (l.burst && l.key?.startsWith('bounce')) c.bounces++;
      if (/^first(Hit|Crack|Out|Miss)$/.test(l.key)) { c.first++; if (l.key !== 'firstMiss') c.firstHit++; if (l.key === 'firstOut') c.firstOut++; }
    }
  }
  if (!b.end) F.playFight(b, rng);
  const won = b.end?.result === 'won';
  let hp = 0, down = 0, dead = 0;
  for (const r of b.runners) { hp += Math.max(0, r.max - Math.max(0, r.hp)); if (r.down || r.dead || r.downRound != null) down++; if (r.dead) dead++; }
  const ghost = won && b.quiet && b.bowDrops > 0 && b.runners.some((r) => r.stringer && !r.dead);
  return { won, clean: won && down === 0, hp, down, dead, rounds: b.round, ghost, quiet: b.quiet, ...c };
}

function row(spec, label) {
  const t = { n: 0, won: 0, clean: 0, hp: 0, down: 0, dead: 0, rounds: 0, ghost: 0, pins: 0, carries: 0, bounces: 0, first: 0, firstHit: 0, firstOut: 0 };
  for (let i = 1; i <= N; i++) {
    const r = fight({ ...spec, ops: spec.make(i) }, i);
    t.n++; for (const k of Object.keys(t)) if (k !== 'n') t[k] += Number(r[k]);
    if (r.dead && spec.risk !== 'committed') deaths.push(`${label} · ${spec.mix} t${spec.threat} ${spec.approach} ${spec.risk} · fight ${i}`);
  }
  return t;
}
const line = (name, t, extra = '') => `  ${name.padEnd(30)} won ${pct(t.won, t.n)}  clean ${pct(t.clean, t.n)}  HP lost/runner ${(t.hp / (t.n * 3)).toFixed(1).padStart(5)}  downed ${pct(t.down, t.n * 3)}  dead ${String(t.dead).padStart(3)}  rounds ${(t.rounds / t.n).toFixed(1)}${extra}`;

const out = [];
const say = (s = '') => { out.push(s); console.log(s); };
say(`${N} holdYard fights a row, crew of three; cautious is played but only checked for deaths.`);

if (PARTS.includes('A')) {
  say('\n## A · the bow against the other guns (everyone carries the same, no pieces)');
  for (const mix of Object.keys(MIXES)) for (const threat of THREATS) for (const approach of ['loud', 'stealth']) for (const risk of RISKS) {
    const rows = [];
    for (const profile of Object.keys(PROFILES)) for (const kit of Object.keys(KIT)) {
      const t = row({ mix, threat, approach, risk, make: (i) => crew(i, profile, [kit, kit, kit]) }, `A ${profile} ${kit}`);
      rows.push(line(`${profile} · ${kit}`, t));
    }
    if (SHOWN.includes(risk)) { say(`\n${mix} · threat ${threat} · ${approach} · ${risk}`); rows.forEach((r) => say(r)); }
  }
}

if (PARTS.includes('B')) {
  say('\n## B · the bow\'s pieces against Ricochet (marksman; the first two runners hold the build)');
  const B = [
    ['bow · none', 'bow', null],
    ['bow · Through and Through', 'bow', { move: 'throughAndThrough' }],
    ['bow · Pinning Shot', 'bow', { move: 'pinningShot' }],
    ['bow · Surge Arrow', 'bow', { payload: 'surgeArrow' }],
    ['bow · Pinning Shot + Surge', 'bow', { move: 'pinningShot', payload: 'surgeArrow' }],
    ['bow · Ricochet', 'bow', { move: 'ricochet' }],
    ['assault · Ricochet', 'assault', { move: 'ricochet' }],
    ['sidearm · Ricochet', 'sidearm', { move: 'ricochet' }],
    ['sidearm · none', 'sidearm', null],
  ];
  for (const mix of Object.keys(MIXES)) for (const threat of THREATS) for (const approach of ['loud', 'stealth']) for (const risk of RISKS) {
    const rows = [];
    for (const [name, kit, build] of B) {
      const t = row({ mix, threat, approach, risk, make: (i) => crew(i, 'marksman', [kit, kit, kit], [build, build, null]) }, `B ${name}`);
      rows.push(line(name, t, `  pins/fight ${(t.pins / t.n).toFixed(2)}  carries/fight ${(t.carries / t.n).toFixed(2)}  bounces/fight ${(t.bounces / t.n).toFixed(2)}`));
    }
    if (SHOWN.includes(risk)) { say(`\n${mix} · threat ${threat} · ${approach} · ${risk}`); rows.forEach((r) => say(r)); }
  }
}

if (PARTS.includes('C')) {
  say('\n## C · the Stringer (stealth, marksman)');
  const C = [
    ['three bows, no Stringer', ['bow', 'bow', 'bow'], [], []],
    ['three bows, one Stringer', ['bow', 'bow', 'bow'], [], ['stringer']],
    ['Stringer + two sidearms', ['bow', 'sidearm', 'sidearm'], [], ['stringer']],
    ['three bows, Stringer + Pinning', ['bow', 'bow', 'bow'], [{ move: 'pinningShot' }], ['stringer']],
    ['three sidearms', ['sidearm', 'sidearm', 'sidearm'], [], []],
  ];
  for (const mix of Object.keys(MIXES)) for (const threat of THREATS) for (const risk of RISKS) {
    const rows = [];
    for (const [name, kits, builds, specs] of C) {
      const t = row({ mix, threat, approach: 'stealth', risk, make: (i) => crew(i, 'marksman', kits, builds, specs) }, `C ${name}`);
      rows.push(line(name, t, `  first arrow hit ${pct(t.firstHit, t.first)} drop ${pct(t.firstOut, t.first)}  ghost fights ${pct(t.ghost, t.n)}`));
    }
    if (SHOWN.includes(risk)) { say(`\n${mix} · threat ${threat} · stealth · ${risk}`); rows.forEach((r) => say(r)); }
  }
}

if (PARTS.includes('D')) {
  say('\n## D · the bow\'s pieces on every weapon (2026-12-11; marksman, nunchaku rows Close combat 12; the first two runners hold the build)');
  const PIECES = [['none', null], ['Through', { move: 'throughAndThrough' }], ['Pinning', { move: 'pinningShot' }], ['Surge Arrow', { payload: 'surgeArrow' }], ['Pinning + Surge', { move: 'pinningShot', payload: 'surgeArrow' }], ['Ricochet', { move: 'ricochet' }], ['Ricochet + Surge', { move: 'ricochet', payload: 'surgeArrow' }]];
  const D = [];
  for (const kit of ['assault', 'liner', 'sidearm', 'nunchaku']) for (const [p, build] of PIECES) if (!(kit === 'nunchaku' && p.startsWith('Ricochet'))) D.push([`${kit} · ${p}`, kit, build]);
  for (const mix of Object.keys(MIXES)) for (const threat of [4, 5]) for (const approach of ['loud', 'stealth']) for (const risk of RISKS) {
    const rows = [];
    for (const [name, kit, build] of D) {
      const t = row({ mix, threat, approach, risk, make: (i) => crew(i, kit === 'nunchaku' ? 'brawler' : 'marksman', [kit, kit, kit], [build, build, null]) }, `D ${name}`);
      rows.push(line(name, t, `  pins/fight ${(t.pins / t.n).toFixed(2)}  carries/fight ${(t.carries / t.n).toFixed(2)}  bounces/fight ${(t.bounces / t.n).toFixed(2)}`));
    }
    if (SHOWN.includes(risk)) { say(`\n${mix} · threat ${threat} · ${approach} · ${risk}`); rows.forEach((r) => say(r)); }
  }
}

say(`\nDeaths on cautious or steady: ${deaths.length ? deaths.join('; ') : 'none'}`);
