// How often glass stands between the sides on a tower floor (glass as cover, step 1; drafts/PLAN-map-variety.md "Glass as cover: the
// plan"; design log "Glass as cover, step 1"). Over the office floors 8–60 of the four towers and the job floors (42 the records room,
// 71 the penthouse), each side's first spots (the runners' best 3, the enemies' first 4, as core/fightmap.js stageSpots gives them for a
// crew of 3): the floors with a glass spot among them, per side.
//   A glass spot: on lay 4, a spot core/fightspots.js tags `pane` (its cover an sp-pane piece, core/towerfloor.js panes); on lay 3 and before, the mockup's measure (part c of
//   docs/mockups/2026-12-20-inside-after-lift/): an sp-glass line within 12 of the spot that crosses its line to the other side's anchor.
// Also checks that no pane spot stands on the far side of its pane from its own side (outside the glass room it belongs to).
// node scripts/measure-glass-spots.mjs [lay] [--list]   (default: the lay insideFloorFor gives)
// node scripts/measure-glass-spots.mjs --bar   step 2: the cover bar (core/towerfloor.js BAR, for a crew of 4) on every floor 1–120 of each
//   tower and the job floors, at lay 3 and lay 4, and the floors whose layout changes (another roll kept: rooms, doors or pieces differ).
import { towerFloor, insideFloorFor, meetsBar } from '../src/core/towerfloor.js';
import { stageSpots, stageNeed } from '../src/core/fightmap.js';
import { siteRects } from '../src/core/fightspots.js';
import { TOWERS } from '../src/data/towers.js';

const arg = process.argv.slice(2).find((a) => !a.startsWith('--'));
const lay = Number(arg ?? insideFloorFor('data_pull', 'x').lay);
if (process.argv.includes('--bar')) { bar(); process.exit(0); }
function bar() {
  const shape = (s) => JSON.stringify([s.rooms, s.furniture]);
  for (const tower of Object.keys(TOWERS)) {
    const met = [0, 0], changed = [];
    for (const [floor, room, home] of [...Array.from({ length: 120 }, (_, i) => [i + 1, 'server', false]), [42, 'records', false], [71, 'study', true]]) {
      const [a, b] = [3, 4].map((l) => towerFloor(tower, floor, room, l, home));
      const [ma, mb] = [a, b].map((x) => meetsBar(stageSpots(x, 'target', stageNeed(4))));
      if (room === 'server') { met[0] += ma; met[1] += mb; }
      if (shape(a) !== shape(b) || ma !== mb) changed.push(`${floor}${room === 'server' ? '' : ` ${room}`}${ma !== mb ? (mb ? ' (now meets the bar)' : ' (no longer meets the bar)') : ''}`);
    }
    console.log(`${tower.padEnd(7)} the bar: lay 3 ${met[0]} of 120, lay 4 ${met[1]} of 120; layout changed on ${changed.length}: ${changed.join(', ') || 'none'}`);
  }
}
const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const cuts = (a, p, w) => { const q1 = [w.x1, w.y1], q2 = [w.x2, w.y2]; const d1 = cross(q1, q2, a), d2 = cross(q1, q2, p), d3 = cross(a, p, q1), d4 = cross(a, p, q2); return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 >= 0 && d4 <= 0) || (d3 <= 0 && d4 >= 0)); };
const offLine = (p, w) => { const v = [w.x2 - w.x1, w.y2 - w.y1]; const L = v[0] ** 2 + v[1] ** 2 || 1; const t = Math.max(0, Math.min(1, ((p[0] - w.x1) * v[0] + (p[1] - w.y1) * v[1]) / L)); return Math.hypot(p[0] - w.x1 - v[0] * t, p[1] - w.y1 - v[1] * t); };
const inBox = (p, q) => p[0] > q.x && p[0] < q.x + q.w && p[1] > q.y && p[1] < q.y + q.h;

function measure(site) {
  const s = stageSpots(site, 'target', stageNeed(3));
  const panes = siteRects(site).filter((r) => r.cls === 'sp-pane');
  const glass = site.shapes.filter((x) => x.t === 'line' && x.cls === 'sp-glass');
  const atPane = (x) => !!x.pane; // core/fightspots.js tags a spot whose cover is a pane
  const oldGlass = (x, foe) => x.cover === 'open' && glass.some((w) => offLine(x.at, w) <= 12 && cuts(x.at, foe, w));
  const glassy = (x, foe) => (panes.length ? !!atPane(x) : oldGlass(x, foe));
  const crew = s.crew.slice(0, 3), guards = s.guards.slice(0, 4);
  // A pane spot stands inside a glass room (its pane between it and the floor), never out on the floor beyond the glass.
  const wrong = [...s.crew, ...s.guards].filter((x) => atPane(x) && !site.rooms.some((q) => inBox(x.at, q))).length;
  return {
    crew: crew.filter((x) => glassy(x, s.anchors.guards)).length,
    guards: guards.filter((x) => glassy(x, s.anchors.crew)).length,
    panes: panes.length, wrong,
  };
}

const rows = [];
for (const tower of Object.keys(TOWERS)) {
  for (let floor = 8; floor <= 60; floor++) rows.push({ tower, floor, kind: 'office', ...measure(towerFloor(tower, floor, 'server', lay)) });
  rows.push({ tower, floor: 42, kind: 'records', ...measure(towerFloor(tower, 42, 'records', lay)) });
  rows.push({ tower, floor: 71, kind: 'penthouse', ...measure(towerFloor(tower, 71, 'study', lay, true)) });
}
const pct = (n, d) => `${n} of ${d} (${Math.round((100 * n) / d)}%)`;
console.log(`lay ${lay}`);
for (const set of [['office floors 8-60', (r) => r.kind === 'office'], ['job floors (42, 71)', (r) => r.kind !== 'office'], ['all', () => true]]) {
  const xs = rows.filter(set[1]);
  const any = xs.filter((r) => r.crew || r.guards).length;
  console.log(`${set[0].padEnd(20)} either side ${pct(any, xs.length)}; runners ${pct(xs.filter((r) => r.crew).length, xs.length)}; enemies ${pct(xs.filter((r) => r.guards).length, xs.length)}`);
}
for (const tower of Object.keys(TOWERS)) {
  const xs = rows.filter((r) => r.tower === tower && r.kind === 'office');
  console.log(`  ${tower.padEnd(7)} either ${xs.filter((r) => r.crew || r.guards).length}/${xs.length}, runners ${xs.filter((r) => r.crew).length}, enemies ${xs.filter((r) => r.guards).length}, floors with panes ${xs.filter((r) => r.panes).length}`);
}
const spots = rows.reduce((n, r) => [n[0] + r.crew, n[1] + r.guards], [0, 0]);
console.log(`glass spots among the first spots: runners ${spots[0]} of ${rows.length * 3}, enemies ${spots[1]} of ${rows.length * 4}`);
console.log(`pane spots outside their room: ${rows.reduce((n, r) => n + (r.wrong ?? 0), 0)}`);
if (process.argv.includes('--list')) for (const r of rows.filter((x) => x.crew || x.guards)) console.log(`  ${r.tower} ${r.floor} ${r.kind}: runners ${r.crew}, enemies ${r.guards}`);
