// A run's moments acted out on a tower floor (2026-12-28, ui/runplaces.js, step 1 of drafts/PROPOSAL-runs-acted-out.md): every incident has a
// scene, and on every floor of the seven tower jobs everyone has a place of their own to stand, off the furniture. Picture only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { INCIDENTS } from '../src/data/incidents.js';
import { INSIDE_FIGHTS } from '../src/data/towers.js';
import { insideFloorFor, floorSite } from '../src/core/towerfloor.js';
import { tiltSite } from '../src/ui/tilt.js';
import { SCENE_OF, stageScene, planOf, wayTo, lengthOf, stopsOn, postFor, along } from '../src/ui/runplaces.js';

const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const floors = Object.keys(INSIDE_FIGHTS).flatMap((job) => [1, 2, 3, 4].map((n) => { const site = floorSite(insideFloorFor(job, `job-${n}`)); return { name: `${job} ${n}`, site, tilt: tiltSite(site) }; }));
const SCENES = [...new Set(Object.values(SCENE_OF))];
const each = (f) => { for (const { name, site, tilt } of floors) for (const here of [along(site.paths.inside, lengthOf(site.paths.inside) * 0.3), along(site.paths.inside, lengthOf(site.paths.inside) * 0.6), site.paths.inside.at(-1), site.paths.target.at(-1)]) for (const scene of SCENES) for (const n of [1, 3, 4]) f(stageScene(site, tilt, scene, here, n, `${scene}|x`), { name: `${name}, ${scene}, ${n}`, scene, site, tilt, here, n }); };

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

test('the moments of a walk happen along the way, in order, and not in the same places on every job', () => {
  let posts = 0, close = 0;
  for (const { name, site } of floors) for (const n of [1, 2, 3, 4]) {
    const way = site.paths.inside, all = lengthOf(way), list = Array.from({ length: n }, (_, i) => ({ step: 3 + i, incident: i === n - 1 ? 'lock' : 'patrol' }));
    const places = new Set();
    for (let j = 0; j < 12; j++) {
      const stops = stopsOn(way, list, `job-${j}`), ds = list.map((m) => stops[m.step]);
      ds.forEach((d, i) => assert.ok(d > 0 && d <= all + 1e-6 && (!i || d > ds[i - 1]), `${name}: ${ds}`));
      assert.equal(ds.at(-1), all, 'a lock at the end is the target\'s own door');
      places.add(ds.map(Math.round).join());
      for (const m of list) for (const e of list) if (e.step <= m.step) { posts++; if (far(postFor(site, stops, m.step), along(way, stops[e.step])) < 50) close++; }
    }
    if (n > 1) assert.ok(places.size > 6, `${name}: ${places.size} of 12`);
  }
  assert.ok(close / posts < 0.03, `a guard waits by the crew's stops: ${close} of ${posts}`);
});

test('the same words on the same floor are staged differently on another job, and a patrol that goes on by keeps off everyone hiding', () => {
  let differ = 0, all = 0, on = 0;
  for (const { name, site, tilt } of floors) {
    const here = along(site.paths.inside, lengthOf(site.paths.inside) * 0.6), seen = new Set();
    for (let j = 0; j < 6; j++) {
      const g = stageScene(site, tilt, 'patrol', here, 3, `patrol|x|job-${j}`); seen.add(JSON.stringify(g));
      if (g.foe.leave) { on++; for (let d = 10; d <= 80; d += 10) for (const p of [g.actor, ...g.crew]) assert.ok(far(along(g.foe.leave, d), p) > 14, `${name}: walks into them`); }
    }
    differ += seen.size; all += 6;
  }
  assert.ok(differ / all > 0.8, `${differ} of ${all}`); assert.ok(on > all * 0.2, `${on} of ${all} go on by`);
});
