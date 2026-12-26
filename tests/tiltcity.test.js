// The city round a tilted street (ui/tiltCity.js, 2026-12-23): picture only. What stands and flies there never moves a thing the rules know of,
// never covers someone in a fight, and a job keeps its city.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { allSites } from '../src/data/sites.js';
import { stageSpots, stageNeed } from '../src/core/fightmap.js';
import { FEET } from '../src/ui/tilt.js';
import { tiltStreet, STREETS } from '../src/ui/tiltStreet.js';
import { CITIES, cityFor } from '../src/ui/tiltCity.js';
import { sitePlanSvg } from '../src/ui/siteplan.js';

const ALL = allSites().filter((a) => STREETS.has(a.site.look) && a.site.parts).flatMap((a) => (CITIES[a.key] ?? [['low']]).map(([city]) => ({ where: `${a.key} ${a.variant} ${city}`, site: a.site, city, map: tiltStreet(a.site, { city }), low: tiltStreet(a.site) })));

test('a job keeps its city, every city of a district comes up, and a district without one is as before', () => {
  for (const [look, list] of Object.entries(CITIES)) {
    const seen = new Map(); for (let i = 0; i < 600; i++) { const c = cityFor(`job-${i}`, look); assert.equal(cityFor(`job-${i}`, look), c); seen.set(c, (seen.get(c) ?? 0) + 1); }
    assert.deepEqual([...seen.keys()].sort(), list.map(([c]) => c).sort()); for (const [c, w] of list) assert.ok(Math.abs(seen.get(c) / 600 - w / list.reduce((s, [, v]) => s + v, 0)) < 0.1, `${look} ${c}: ${seen.get(c)}`);
  }
  assert.equal(cityFor('job-1', 'heights'), 'low');
});

test('the city changes the picture and no place: the same things on the same footprints, the same perch and names', () => {
  for (const { where, city, map, low } of ALL) {
    const at = (m) => m.things.map((q) => [q.kind, q.x, q.y, q.w, q.h, q.base, q.fades]);
    assert.deepEqual(at(map), at(low), where); assert.deepEqual(map.perch, low.perch, where); assert.deepEqual(map.labels, low.labels, where);
    if (city !== 'low') assert.notEqual(map.ground, low.ground, where);
  }
});

test('what flies keeps to the sky past the far edge, clear of everyone in a fight and of the overwatch', () => {
  for (const { where, site, map } of ALL) {
    const air = [...map.ground.matchAll(/<g class="tm-fly(?: tm-fly--\w+)*"[^>]*><g transform="translate\(0 (-?[\d.]+)\)/g)].map((m) => Number(m[1]));
    assert.ok(air.length >= 4, where); for (const y of air) assert.ok(y <= -17 && y >= -60, `${where}: ${y}`);
    for (const zone of ['in', 'inside', 'target']) { const s = stageSpots(site, zone, stageNeed(4)); for (const { at } of [...s.crew, ...s.guards]) assert.ok(at[1] + FEET - 26 > -17, `${where}: ${at}`); }
    assert.ok(map.things.every((q) => !q.svg.includes('tm-fly')), `${where}: behind everything that stands`);
  }
});

test('the same city gives the same picture, with no bad numbers and small enough for a phone, and the page knows which it drew', () => {
  for (const { where, site, city, map } of ALL) {
    assert.deepEqual(tiltStreet(JSON.parse(JSON.stringify(site)), { city }), map, where);
    const all = map.ground + map.things.map((q) => q.svg).join(''); assert.ok(!/NaN|undefined|Infinity|null/.test(all), where); assert.ok(all.length < 260_000, `${where}: ${all.length}`);
    assert.match(sitePlanSvg({ site, tilt: true, city }), new RegExp(`data-city="${city}"`));
  }
  assert.doesNotMatch(readFileSync(new URL('../src/ui/tiltCity.js', import.meta.url), 'utf8'), /Math\.random/);
});
