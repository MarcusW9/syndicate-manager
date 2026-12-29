// A run's moments acted out on a tower floor (2026-12-28, ui/runplaces.js, step 1 of drafts/PROPOSAL-runs-acted-out.md): every incident has a
// scene, and on every floor of the seven tower jobs everyone has a place of their own to stand, off the furniture. Picture only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { INCIDENTS } from '../src/data/incidents.js';
import { INSIDE_FIGHTS } from '../src/data/towers.js';
import { insideFloorFor, floorSite } from '../src/core/towerfloor.js';
import { tiltSite } from '../src/ui/tilt.js';
import { SCENE_OF, stageScene, planOf, wayTo, lengthOf } from '../src/ui/runplaces.js';

const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const floors = Object.keys(INSIDE_FIGHTS).flatMap((job) => [1, 2, 3, 4].map((n) => { const site = floorSite(insideFloorFor(job, `job-${n}`)); return { name: `${job} ${n}`, site, tilt: tiltSite(site) }; }));
const SCENES = [...new Set(Object.values(SCENE_OF))];
const each = (f) => { for (const { name, site, tilt } of floors) for (const here of [site.paths.inside.at(-1), site.paths.target.at(-1)]) for (const scene of SCENES) for (const n of [1, 3, 4]) f(stageScene(site, tilt, scene, here, n, `${scene}|x`), { name: `${name}, ${scene}, ${n}`, scene, site, tilt, here, n }); };

test('every incident has a scene', () => {
  for (const id of Object.keys(INCIDENTS)) assert.ok(SCENE_OF[id], id);
});

test('on every tower floor the whole crew has places of their own, near where they are and off the furniture', () => {
  each((g, { name, site, tilt, here, n }) => {
    const all = [g.actor, ...g.crew], plan = planOf(site, tilt);
    assert.equal(all.length, n, name);
    for (const p of all) { assert.ok(far(p, here) < 100, `${name}: too far, ${p}`); assert.ok(plan.free[plan.cell(p)] && far(plan.at(plan.cell(p)), p) < 6, `${name}: in something, ${p}`); }
    all.forEach((p, i) => all.slice(i + 1).forEach((q) => assert.ok(far(p, q) >= 5, `${name}: on top of each other`)));
  });
});

test('whoever comes walks in from out of reach and stops short of the runner who rolls', () => {
  each((g, { name }) => { if (!g.foe) return; assert.ok(lengthOf(g.foe.way) > 15, name); assert.ok(far(g.foe.stop, g.actor) >= 9, name); });
});

test('from a patrol most of the crew is out of sight behind something', () => {
  let hid = 0, all = 0;
  each((g, { scene, site, tilt }) => { if (scene !== 'patrol') return; const plan = planOf(site, tilt); for (const p of [g.actor, ...g.crew]) { all++; hid += plan.clear(g.foe.stop, p) ? 0 : 1; } });
  assert.ok(hid / all > 0.85, `${hid} of ${all}`);
});

test('the same moment on the same floor is staged the same, and a way goes round what stands there', () => {
  const { site } = floors[0], here = site.paths.inside.at(-1), again = floorSite(insideFloorFor(Object.keys(INSIDE_FIGHTS)[0], 'job-1'));
  for (const scene of SCENES) assert.deepEqual(stageScene(site, floors[0].tilt, scene, here, 3, 's'), stageScene(again, tiltSite(again), scene, here, 3, 's'));
  const plan = planOf(site, floors[0].tilt), g = stageScene(site, floors[0].tilt, 'patrol', here, 3, 's');
  for (const p of g.crew) { const way = wayTo(plan, here, p); assert.deepEqual([way[0], way.at(-1)], [here, p]); }
});

test('people walk at one steady pace: a step is never longer than asked, and ends exactly where they are going', async () => {
  const { stepTo, WALK, CATCH_UP } = await import('../src/ui/fightbodies.js');
  let at = [0, 0], n = 0; const to = [60, -45], most = CATCH_UP * 0.04;
  while (far(at, to) > 0 && n++ < 200) { const next = stepTo(at, to, most); assert.ok(far(at, next) <= most + 1e-9); at = next; }
  assert.deepEqual(at, to); assert.equal(n, Math.ceil(75 / most));
  assert.ok(CATCH_UP < WALK * 1.5, 'falling back into line is no dash');
});
