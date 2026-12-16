// The shotgun's cone on the real fight maps (2026-12-16; HANDOFF "The shotgun as a cone"). Mockup support only: nothing in src/ uses it.
//
// node docs/mockups/2026-12-16-shotgun-cone/cone.mjs          the study: how many enemies each cone rule catches, over five districts,
//                                                             both zones, 20 seeds and 4 rounds, with the positions the player sees
//                                                             (core/fightmap.js layoutFight, bound: true, as the live view draws them)
// node docs/mockups/2026-12-16-shotgun-cone/cone.mjs --bake   also writes the lab card's map (ability-lab/abilities/shotguncone-map.js):
//                                                             the Night Market's inside zone, seed 0, round 2, with the same rules
//
// Four crew (seats 0-3; Vex is seat 3) and eight enemies in two groups of four (A-D and E-H), covers mixed. The cone rules compared:
//   draft   from Vex's own spot at the nearest of group A-D: 25 degrees either side, reach 160 (the 2026-12-13 draft)
//   beside  closed in as the close fighters stand (CLOSE_STAND from the group's middle; melee: true, close: 0), at the nearest of the group
//   front   closed in but stopping FRONT map units short of the group's middle, on the side Vex came from, aimed at the middle

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { pickSite, siteHeight } from '../../../src/data/sites.js';
import { siteRects } from '../../../src/core/fightspots.js';
import { stageSpots, layoutFight, enemyUnit } from '../../../src/core/fightmap.js';

const COVERS = ['full', 'half', 'open'];
const DRAFT = { deg: 25, reach: 160 };
const FRONT = 50; // how far short of the group's middle the "front" stand stops
const FRONT_DEG = 30;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mid = (ps) => [ps.reduce((n, p) => n + p[0], 0) / ps.length, ps.reduce((n, p) => n + p[1], 0) / ps.length];
export function inCone(from, aim, p, deg, reach) {
  let da = Math.abs(Math.atan2(p[1] - from[1], p[0] - from[0]) - Math.atan2(aim[1] - from[1], aim[0] - from[0]));
  if (da > Math.PI) da = 2 * Math.PI - da;
  return dist(from, p) <= reach && da <= (deg * Math.PI) / 180;
}

function fight(seed, round, close) {
  return {
    showcaseSeed: seed, round, goal: {},
    runners: [0, 1, 2, 3].map((i) => ({ id: 'r' + i, seat: i, cover: COVERS[(i + seed) % 3], ...(close && i === 3 ? { melee: true, close: 0 } : {}) })),
    enemies: Array.from({ length: 8 }, (_, i) => ({ n: i + 1, cover: COVERS[(i + seed) % 3], group: i < 4 ? 0 : 1 })),
  };
}

function scene(district, zone, seed, round) {
  const spots = stageSpots(pickSite(district), zone, { crew: 7, guards: 12 });
  if (!spots) return null;
  const b = fight(seed, round, false);
  const lay = layoutFight(b, spots, { bound: true });
  const beside = layoutFight(fight(seed, round, true), spots, { bound: true }).units.r3.at;
  const crew = b.runners.map((r) => lay.units[r.id].at);
  const foes = b.enemies.map((e) => lay.units[enemyUnit(e.n)].at);
  const g0 = foes.slice(0, 4);
  const vex = crew[3];
  const c = mid(g0);
  const L = dist(vex, c) || 1;
  const front = L <= FRONT ? vex : [c[0] + ((vex[0] - c[0]) / L) * FRONT, c[1] + ((vex[1] - c[1]) / L) * FRONT];
  return { crew, foes, g0, vex, beside, front, middle: c };
}
const nearest = (from, ps) => [...ps].sort((a, b) => dist(a, from) - dist(b, from))[0];

function study() {
  const rows = { draft: [], draftOwn: [], draftDist: [], beside: [], front: [], frontDist: [] };
  for (const d of ['docks', 'oldTown', 'nightMarket', 'heights', 'basin']) for (const zone of ['in', 'inside']) for (let seed = 0; seed < 20; seed++) for (let round = 1; round <= 4; round++) {
    const s = scene(d, zone, seed, round);
    if (!s) continue;
    const t = nearest(s.vex, s.g0);
    rows.draft.push(s.foes.filter((p) => inCone(s.vex, t, p, DRAFT.deg, DRAFT.reach)).length);
    rows.draftOwn.push(s.g0.filter((p) => inCone(s.vex, t, p, DRAFT.deg, DRAFT.reach)).length);
    rows.draftDist.push(dist(s.vex, t));
    const tb = nearest(s.beside, s.g0);
    rows.beside.push(s.g0.filter((p) => inCone(s.beside, tb, p, DRAFT.deg, DRAFT.reach)).length);
    const caught = s.g0.filter((p) => inCone(s.front, s.middle, p, FRONT_DEG, DRAFT.reach));
    rows.front.push(caught.length);
    for (const p of caught) rows.frontDist.push(dist(s.front, p));
  }
  const q = (a, p) => [...a].sort((x, y) => x - y)[Math.floor(p * (a.length - 1))];
  const avg = (a) => (a.reduce((n, x) => n + x, 0) / a.length).toFixed(1);
  const line = (k, of) => `${avg(rows[k])} of ${of} (middle half ${q(rows[k], 0.25)}-${q(rows[k], 0.75)})`;
  console.log(`Fights read: ${rows.draft.length}`);
  console.log(`From cover, draft cone (${DRAFT.deg} deg, reach ${DRAFT.reach}): ${line('draft', 8)} enemies caught; of the target's own group ${line('draftOwn', 4)}`);
  console.log(`  distance to the nearest enemy: median ${q(rows.draftDist, 0.5).toFixed(0)}, middle half ${q(rows.draftDist, 0.25).toFixed(0)}-${q(rows.draftDist, 0.75).toFixed(0)}`);
  console.log(`Closed in, standing among them (close fighters' stand), draft cone: ${line('beside', 4)} of the group`);
  console.log(`Closed in, stopping ${FRONT} short, ${FRONT_DEG} deg at the group's middle: ${line('front', 4)} of the group, at a median ${q(rows.frontDist, 0.5).toFixed(0)}`);
}

function bake() {
  const site = pickSite('nightMarket');
  const s = scene('nightMarket', 'inside', 0, 2);
  const keep = new Set(['sp-road', 'sp-bridge', 'sp-stall', 'sp-crowd', 'sp-cover', 'sp-building', 'sp-room', 'sp-desk', 'sp-water', 'sp-jetty', 'sp-block', 'sp-house', 'sp-planter', 'sp-cot', 'sp-stable']);
  const map = {
    note: 'Baked by docs/mockups/2026-12-16-shotgun-cone/cone.mjs --bake from the game: the Night Market, inside zone, seed 0, round 2 (layoutFight, bound).',
    h: siteHeight(site),
    rects: siteRects(site).filter((r) => keep.has(r.cls)).map((r) => [r.cls.slice(3), r.x, r.y, r.w, r.h]),
    crew: { K: s.crew[0], M: s.crew[1], J: s.crew[2], V: s.crew[3] },
    foes: Object.fromEntries(s.foes.map((p, i) => ['ABCDEFGH'[i], p])),
    beside: s.beside, front: s.front.map(Math.round), middle: s.middle.map(Math.round),
    draft: DRAFT, frontDeg: FRONT_DEG,
  };
  const out = fileURLToPath(new URL('../ability-lab/abilities/shotguncone-map.js', import.meta.url));
  writeFileSync(out, `// ${map.note}\n// Regenerate with that script; do not edit by hand.\nwindow.SHOTGUN_MAP = ${JSON.stringify(map)};\n`);
  console.log('wrote', out);
}

study();
if (process.argv.includes('--bake')) bake();
