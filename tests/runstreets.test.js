// A run's moments acted out on the streets of the Docks and Old Town, and its roofs (2026-12-29, ui/runplaces.js): everyone has a place to
// stand, the walk can be walked from the van to the target, and whoever guards a street is who the job fights there. Picture only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allSites } from '../src/data/sites.js';
import { MISSIONS } from '../src/data/missions.js';
import { ENEMIES } from '../src/data/fights.js';
import { WEAR } from '../src/ui/fightwear.js';
import { SCENE_OF, stageScene, planOf, lengthOf, postFor, along, walkOf, walkStops, gatesOf } from '../src/ui/runplaces.js';
import { foesOf } from '../src/ui/runscenes.js';
import { tiltStreet } from '../src/ui/tiltStreet.js';
import { tiltRoof } from '../src/ui/tiltRoof.js';

const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const SCENES = [...new Set(Object.values(SCENE_OF))];

const every = allSites().filter(({ key }) => ['docks', 'oldTown'].includes(key)).map(({ key, variant, site }) => ({ name: `${site.look === 'rooftop' ? 'roof' : key} ${variant}`, site, tilt: site.look === 'rooftop' ? tiltRoof(site) : tiltStreet(site) }));
const partsOf = (list) => new Set(list.flatMap(({ site }) => Object.entries(site.parts).map(([k, v]) => `${site.look} ${k} ${v}`)));
// The streets every scene is tried on: a site joins if it has a way in, a cover layout or a target no earlier one has.
const streets = every.reduce((list, e) => (partsOf([...list, e]).size > partsOf(list).size ? [...list, e] : list), []);
const onStreets = (f, scenes = SCENES) => { for (const { name, site, tilt } of streets) { const { way, ends } = walkOf(site); for (const here of [along(way, ends.in * 0.5), site.paths.in.at(-1), along(way, ends.in + (ends.inside - ends.in) * 0.5), site.paths.target.at(-1)]) for (const scene of scenes) for (const n of [1, 4]) f(stageScene(site, tilt, scene, here, n, `${scene === 'work' ? 'lock' : scene}|x`), { name: `${name}, ${scene}, ${n}, ${here.map(Math.round)}`, scene, site, tilt, here, n }); } };

test('the streets tried here have every way in, cover layout and target in them', () => {
  assert.deepEqual([...partsOf(streets)].sort(), [...partsOf(every)].sort());
});

test('on a street everyone has a place of their own off what stands there, and whoever comes stops short of them', () => {
  let hid = 0, all = 0;
  onStreets((g, { name, scene, site, tilt, here, n }) => {
    const crew = [g.actor, ...g.crew], plan = planOf(site, tilt);
    assert.equal(crew.length, n, name);
    for (const p of crew) { assert.ok(far(p, here) < 100, `${name}: too far, ${p}`); assert.ok(plan.free[plan.cell(p)] && far(plan.at(plan.cell(p)), p) < 6, `${name}: in something, ${p}`); }
    crew.forEach((p, i) => crew.slice(i + 1).forEach((q) => assert.ok(far(p, q) >= 5, `${name}: on top of each other`)));
    if (g.foe) { assert.ok(lengthOf(g.foe.way) > 15, name); assert.ok(far(g.foe.stop, g.actor) >= 9, name); }
    if (scene === 'work') assert.ok(g.lock && far(g.lock, g.actor) < 16, `${name}: a lock on nothing`);
    if (scene === 'patrol') for (const p of crew) { all++; hid += plan.sees(g.foe.stop, p) ? 0 : 1; }
  });
  assert.ok(hid / all > 0.85, `hidden from a patrol: ${hid} of ${all}`);
});

test('the whole walk of a street can be walked, and there are places for people to come from', () => {
  for (const { name, site, tilt } of every) {
    const plan = planOf(site, tilt), field = plan.field(site.points.van);
    for (const p of [site.paths.in.at(-1), site.paths.inside.at(-1), site.points.target]) assert.ok(field.far[plan.cell(p)] < 1e9, `${name}: no way to ${p}`);
    assert.ok(gatesOf(site, tilt).filter((p) => field.far[plan.cell(p)] < 1e9).length >= 3, name);
  }
});

test('a street\'s moments happen in order from the van to the door, each in its own zone, and guards wait clear of them', () => {
  let close = 0, posts = 0;
  for (const { name, site, tilt } of streets) {
    const { way, ends } = walkOf(site), list = [{ step: 2, incident: 'lock', zone: 'in' }, { step: 5, incident: 'patrol', zone: 'inside' }, { step: 7, incident: 'guard', zone: 'inside' }];
    const stops = walkStops(site, list, 'job-1');
    assert.ok(Math.abs(stops[2] - ends.in) < 0.01, `${name}: the lock is on the gate`);
    assert.ok(stops[5] > ends.in && stops[7] > stops[5] && stops[7] <= ends.inside, name);
    for (const m of list) for (const e of list) if (e.step <= m.step) { posts++; if (far(postFor(site, stops, m.step, tilt), along(way, stops[e.step])) < 50) close++; }
  }
  assert.ok(close / posts < 0.03, `${close} of ${posts}`);
});

test('whoever guards a street is who the job then fights there, never corporate security in its suits', () => {
  for (const m of MISSIONS.filter((x) => ['docks', 'oldTown'].includes(x.district))) {
    const foes = foesOf(m, 'job-1c'); assert.ok(foes.length, m.id);
    for (const k of foes) assert.ok(ENEMIES[k] && WEAR[k] && k !== 'corp', `${m.id}: ${k}`);
  }
  assert.deepEqual(foesOf(MISSIONS.find((m) => m.id === 'protection'), 'job-1c'), ['enforcer']);
});
