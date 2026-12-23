// The rooftop maps from a slight tilt (ui/tiltRoof.js, 2026-12-23): the picture agrees with the rules' map, as tests/tiltstreet.test.js asks of a street.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { allSites } from '../src/data/sites.js';
import { COVER, siteRects } from '../src/core/fightspots.js';
import { stageSpots, stageNeed } from '../src/core/fightmap.js';
import { FEET } from '../src/ui/tilt.js';
import { tiltRoof } from '../src/ui/tiltRoof.js';
import { cityFor } from '../src/ui/tiltCity.js';
import { sitePlanSvg, canTilt } from '../src/ui/siteplan.js';

const ALL = allSites().filter((a) => a.site.look === 'rooftop').map((a) => ({ where: a.variant, site: a.site, map: tiltRoof(a.site) }));
const near = (a, b) => Math.abs(a - b) <= 0.01;

test('every rooftop has the new look, in both of its cities', () => {
  assert.equal(ALL.length, 8); for (const { site } of ALL) assert.ok(canTilt(site));
  const seen = new Set(Array.from({ length: 60 }, (_, n) => cityFor(`job-${n}`, 'rooftop'))); assert.deepEqual([...seen].sort(), ['roofs', 'towers']);
});

test('every piece of cover stands once on its own footprint, and nothing else claims to be cover', () => {
  for (const { where, site, map } of ALL) {
    const cover = siteRects(site).filter((r) => COVER.has(r.cls)), drawn = map.things.filter((q) => q.cover);
    assert.equal(drawn.length, cover.length, where);
    for (const c of cover) assert.equal(drawn.filter((q) => near(q.x, c.x) && near(q.y, c.y) && near(q.w, c.w) && near(q.h, c.h)).length, 1, `${where}: cover at ${c.x},${c.y}`);
  }
});

test('nobody on a fight spot is hidden by a thing that does not fade, and nothing stands over the drop but the rail and the wires', () => {
  for (const { where, site, map } of ALL) {
    const solid = map.things.filter((q) => !q.fades && !q.through);
    for (const zone of ['in', 'inside', 'target']) for (const { at: [x, y] } of ['crew', 'guards'].flatMap((k) => stageSpots(site, zone, stageNeed(4))[k])) {
      const feet = y + FEET, front = solid.filter((q) => q.base > feet); let seen = 0, all = 0;
      for (let dx = -3; dx <= 3; dx += 1.5) for (let dy = 1; dy <= 14; dy++) { all++; if (!front.some((q) => x + dx > q.x && x + dx < q.x + q.w && feet - dy > q.top && feet - dy < (q.low ?? q.base))) seen++; }
      assert.ok(seen / all >= 0.25, `${where} ${zone}: ${x},${y} shows ${seen} of ${all}`);
    }
    for (const d of siteRects(site).filter((r) => r.cls === 'sp-drop')) for (const q of map.things) assert.ok(['rail', 'cables'].includes(q.kind) || q.x + q.w <= d.x || q.x >= d.x + d.w || q.y + q.h <= d.y || q.y >= d.y + d.h, `${where}: a ${q.kind} over the drop`);
  }
});

test('night and rain change the paint and never the places; the same roof gives the same picture, sorted by depth', () => {
  for (const { where, site, map } of ALL) {
    const bare = (t) => t.map(({ svg, ...q }) => q); // eslint-disable-line no-unused-vars
    for (const mood of ['night', 'rain']) { const m = tiltRoof(site, { mood }); assert.deepEqual(bare(m.things), bare(map.things), where); assert.deepEqual(m.labels, map.labels); assert.notEqual(m.things[0].svg, map.things[0].svg); assert.doesNotMatch(sitePlanSvg({ site, tilt: true, mood, city: 'roofs' }), /mix-blend-mode|blur\(/); }
    assert.deepEqual(tiltRoof(JSON.parse(JSON.stringify(site))), map, where);
    for (let i = 1; i < map.things.length; i++) assert.ok(map.things[i].base >= map.things[i - 1].base, where);
    const all = map.ground + map.things.map((q) => q.svg).join(''); assert.ok(!/NaN|undefined|Infinity|null/.test(all), where); assert.ok(all.length < 260_000, `${where}: ${all.length}`);
    assert.equal(map.things.filter((q) => q.svg.includes('tm-perch')).length, 1, `${where}: one place for the overwatch`);
    for (const l of map.labels) assert.ok(l.x >= 0 && l.x < 350 && l.y > map.box[1] && l.y < 240, `${where}: ${l.text}`);
  }
  assert.doesNotMatch(readFileSync(new URL('../src/ui/tiltRoof.js', import.meta.url), 'utf8'), /Math\.random/);
});
