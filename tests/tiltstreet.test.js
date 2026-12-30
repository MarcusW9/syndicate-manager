// The city's streets from a slight tilt (ui/tiltStreet.js, ui/tiltDistricts.js; slice 4 of drafts/PLAN-fight-look.md, 2026-12-22): as tests/tilt.test.js does for a
// tower floor, the picture must agree with the rules' map. Every layout the five open districts can put together, in every mood.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { allSites, mapsFor, pickSite, SITES, siteHeight } from '../src/data/sites.js';
import { hashRng } from '../src/core/rng.js';
import { COVER } from '../src/core/fightspots.js';
import { stageSpots, stageNeed } from '../src/core/fightmap.js';
import { FEET } from '../src/ui/tilt.js';
import { tiltStreet, STREETS, TALL } from '../src/ui/tiltStreet.js';
import { sitePlanSvg, canTilt } from '../src/ui/siteplan.js';
import { techAt } from '../src/ui/tiltTech.js';
import { stableTech } from '../src/ui/tiltBasinTech.js';
import { HIDES } from '../src/ui/tiltDistricts.js';
import { hides } from '../src/ui/fightbodies.js';
import { rectsOf } from '../src/ui/siteart.js';

const ALL = allSites().filter((a) => STREETS.has(a.site.look) && a.site.parts).map((a) => ({ where: `${a.key} ${a.variant}`, site: a.site, map: tiltStreet(a.site) }));
const near = (a, b) => Math.abs(a - b) <= 0.01;
const rects = (site) => site.shapes.filter((s) => s.t === 'rect' || s.t === 'row').flatMap((s) => rectsOf(s).map((r) => ({ cls: s.cls, x: r.x, y: r.y, w: r.w, h: r.h })));

test('every layout of the six districts drawn so far is here', () => {
  assert.equal(ALL.length, 168 + 45 + 36 + 27 + 36); // the Docks and Old Town, the Night Market (45 since 2026-12-30), Glass Heights, the Basin (2026-12-26), the Silt (2026-12-28)
  for (const { site } of ALL) assert.ok(canTilt(site));
});

test('every piece of cover stands once on its own footprint, and nothing else claims to be cover', () => {
  for (const { where, site, map } of ALL) {
    const cover = rects(site).filter((r) => COVER.has(r.cls)), drawn = map.things.filter((q) => q.cover);
    assert.equal(drawn.length, cover.length, where);
    for (const c of cover) assert.equal(drawn.filter((q) => near(q.x, c.x) && near(q.y, c.y) && near(q.w, c.w) && near(q.h, c.h)).length, 1, `${where}: cover at ${c.x},${c.y}`);
  }
});

test('every block stands on its footprint, and a building the job goes into has walls all round but at its door', () => {
  for (const { where, site, map } of ALL) {
    for (const b of rects(site).filter((r) => r.cls === 'sp-block')) assert.ok(map.things.some((q) => q.kind === 'block' && q.x === b.x && q.y === b.y && q.w === b.w && q.h === b.h), where);
    const doors = rects(site).filter((r) => r.cls === 'sp-door'), walls = map.things.filter((q) => q.kind === 'wall');
    for (const b of rects(site).filter((r) => r.cls === 'sp-building')) {
      const at = (x, y) => walls.some((q) => x >= q.x - 0.1 && x <= q.x + q.w + 0.1 && y >= q.y - 0.1 && y <= q.y + q.h + 0.1), door = (x, y) => doors.some((d) => x >= d.x - 3 && x <= d.x + d.w + 3 && y >= d.y - 0.1 && y <= d.y + d.h + 0.1);
      // the records office: a room (the glass bridge) comes up to its near wall, and that is its doorway (2026-12-26)
      const through = rects(site).filter((r) => r.cls === 'sp-room' && r.x >= b.x && r.x + r.w <= b.x + b.w && Math.abs(r.y - b.y - b.h) < 2), doorway = (x) => through.some((r) => x > r.x + 0.1 && x < r.x + r.w - 0.1);
      const shelter = !doors.length;
      for (let x = b.x + 1; x < b.x + b.w; x += 2) { assert.ok(at(x, b.y + 1), `${where}: the far wall at ${x}`); if (!shelter && doorway(x)) assert.ok(!at(x, b.y + b.h - 1), `${where}: the way over the bridge at ${x}`); else if (!shelter && !door(x, b.y + b.h)) assert.ok(at(x, b.y + b.h - 1), `${where}: the near wall at ${x}`); }
      if (!shelter) for (let y = b.y + 0.5; y < b.y + b.h; y += 1) for (const x of [b.x + 1, b.x + b.w - 1]) assert.equal(at(x, y), !door(x, y) || y < b.y + 2.6 || y > b.y + b.h - 2.6, `${where}: the side wall at ${x},${y}`);
    }
  }
});

test('nobody on a fight spot is hidden by a thing that does not fade, in any part of the job', () => {
  let checked = 0;
  for (const { where, site, map } of ALL) for (const zone of ['in', 'inside', 'target']) {
    const spots = stageSpots(site, zone, stageNeed(4)), solid = map.things.filter((q) => !q.fades && !q.through);
    for (const { at: [x, y] } of [...spots.crew, ...spots.guards]) {
      const feet = y + FEET, front = solid.filter((q) => q.base > feet); let seen = 0, all = 0;
      for (let dx = -3; dx <= 3; dx += 1.5) for (let dy = 1; dy <= 14; dy++) { all++; if (!front.some((q) => x + dx > q.x && x + dx < q.x + q.w && feet - dy > q.top && feet - dy < (q.low ?? q.base))) seen++; }
      assert.ok(seen / all >= 0.25, `${where} ${zone}: ${x},${y} shows ${seen} of ${all}`); checked++;
    }
  }
  assert.ok(checked > 800);
});

test('traffic keeps off the pavement and out of the harbour, and no one stands on it: the near lane is past every fight spot', () => {
  for (const { where, site, map } of ALL) {
    const cars = map.things.filter((q) => q.kind === 'car' || q.kind === 'van'), water = rects(site).find((r) => r.cls === 'sp-water');
    const boat = site.look === 'silt'; assert.equal(cars.filter((q) => q.kind === 'van').length, boat ? 0 : 1, where); assert.equal(map.things.filter((q) => q.kind === 'boat').length, boat ? 1 : 0, `${where}: the crew comes to the Silt by boat`);
    assert.equal(cars.filter((q) => q.kind === 'car').length, site.props.filter((p) => p.kind === 'car').length, `${where}: every car has a place`);
    for (const c of cars) assert.ok(c.x + c.w > 24 && c.x < 336 && (!water || c.x + c.w <= water.x), `${where}: ${c.kind} at ${c.x}`);
    for (const a of cars) for (const b of cars) assert.ok(a === b || a.x + a.w <= b.x || b.x + b.w <= a.x, `${where}: one through the other`);
    for (const zone of ['in', 'inside', 'target']) { const s = stageSpots(site, zone, stageNeed(4)); for (const { at } of [...s.crew, ...s.guards]) assert.ok(cars.every((c) => at[1] + FEET <= c.base), `${where}: ${at} is nearer than the traffic`); }
  }
});

test('street furniture the rules know nothing of never stands in the crew\'s way', () => {
  for (const { where, site, map } of ALL) {
    const way = [site.paths.in, site.paths.inside, site.paths.target].flat();
    for (const q of map.things.filter((t) => ['lamp', 'gatepost', 'sign'].includes(t.kind) && t.low == null)) assert.ok(way.every(([x, y]) => Math.hypot(x - q.x - q.w / 2, y - q.y) > 5), `${where}: ${q.kind} at ${q.x},${q.y}`);
  }
});

test('the overwatch stands up on the crane or the roof, over where the plan has them, inside the picture', () => {
  for (const { where, site, map } of ALL) {
    const [x, y] = map.perch; assert.equal(x, site.points.perch[0], where);
    assert.ok(y - 24 > map.box[1] && y < 60, `${where}: ${y}`);
    assert.equal(map.things.filter((q) => q.svg.includes('tm-perch')).length, 1, `${where}: one place for the body`);
  }
  assert.ok(ALL.some(({ map }) => map.perch[1] < -20) && TALL.crane > TALL.box, 'the crane is over the containers');
});

test('washing and signs hung over people\'s heads do not fade for someone walking under them', () => {
  const wash = { x: 0, y: 100, w: 90, h: 1, top: 66, base: 101, low: 80 };
  assert.ok(!hides(wash, 40, 104)); assert.ok(hides(wash, 40, 95), 'someone further off, whose head is behind it'); assert.ok(!hides({ ...wash, low: 60 }, 40, 95));
});

test('night and rain change the paint and never the places; no blending, no blur', () => {
  for (const { where, site, map } of ALL) for (const mood of ['night', 'rain']) {
    const m = tiltStreet(site, { mood }), bare = (t) => t.map(({ svg, ...q }) => q); // eslint-disable-line no-unused-vars
    assert.deepEqual(bare(m.things), bare(map.things), where); assert.deepEqual(m.labels, map.labels); assert.deepEqual(m.perch, map.perch);
    assert.notEqual(m.things[0].svg, map.things[0].svg);
    const svg = sitePlanSvg({ site, tilt: true, mood, district: site.look });
    assert.doesNotMatch(svg, /mix-blend-mode|feGaussianBlur|blur\(/, `${where} ${mood}`); assert.equal(/sp-mood__rain/.test(svg), mood === 'rain');
  }
});

test('the same street gives the same picture, back to front, with no bad numbers, small enough for a phone', () => {
  for (const { where, site, map } of ALL) {
    assert.deepEqual(tiltStreet(JSON.parse(JSON.stringify(site))), map, where);
    for (let i = 1; i < map.things.length; i++) assert.ok(map.things[i].base >= map.things[i - 1].base, `${where}: sorted by depth`);
    const all = map.ground + map.things.map((q) => q.svg).join(''); assert.ok(!/NaN|undefined|Infinity|null/.test(all), where); assert.ok(all.length < 150_000, `${where}: ${all.length}`);
    for (const l of map.labels) assert.ok(l.x >= 0 && l.x < 350 && l.y > map.box[1] && l.y < siteHeight(site), `${where}: ${l.text}`);
  }
  assert.doesNotMatch(readFileSync(new URL('../src/ui/tiltStreet.js', import.meta.url), 'utf8'), /Math\.random/);
});

test('the rest of the city keeps today\'s map, and so do these five with the setting off', () => {
  for (const [k, site] of Object.entries(SITES)) if (!STREETS.has(site.look) || !site.parts) assert.ok(!canTilt(site), k);
  for (const { where, site } of ALL) assert.doesNotMatch(sitePlanSvg({ site }), /siteplan--tilt|tm-stand/, where);
});

test('old and new stand side by side: about half the pieces have the city\'s newer look, and the same place always has the same one', () => {
  let tech = 0, all = 0; const docks = [];
  for (const { site } of ALL) {
    const id = Object.values(site.parts).join('-'), cover = rects(site).filter((r) => r.cls === 'sp-cover'), n = cover.filter((q) => techAt(site.look, id, q)).length;
    tech += n; all += cover.length; if (site.look === 'docks') docks.push(n / cover.length);
    assert.deepEqual(cover.map((q) => techAt(site.look, id, q)), cover.map((q) => techAt(site.look, id, { ...q })));
  }
  assert.ok(tech / all > 0.42 && tech / all < 0.58, `${tech} of ${all}`);
  assert.ok(docks.every((k) => k > 0 && k < 1), 'no yard is all old or all new');
});

test('the Basin mixes its newer pieces with the old, and its horses stay real', () => {
  const own = allSites().filter((a) => a.key === 'basin').map((a) => { const id = Object.values(a.site.parts).join('-'); return rects(a.site).filter((q) => ['sp-stable', 'sp-cover', 'sp-desk'].includes(q.cls)).map((q) => techAt('basin', id, q)); });
  const all = own.flat(), share = all.filter(Boolean).length / all.length;
  assert.ok(share > 0.35 && share < 0.65, `${share}`);
  assert.ok(own.filter((k) => k.includes(true) && k.includes(false)).length > own.length * 0.8, 'most layouts have both');
  // every new stable still has flesh and blood in it: a horse in one of the Basin's hides, never a lit one
  const q = { x: 0, y: 0, w: 98, h: 20 };
  for (let i = 0; i < 20; i++) { const seen = []; stableTech(q, hashRng('t', i), false, (x, y, hide) => { seen.push(hide); return ''; }, HIDES); assert.ok(seen.every((k) => HIDES.includes(k))); }
});

test('the Night Market and Glass Heights mix their newer pieces with the old', () => {
  for (const key of ['nightMarket', 'heights']) {
    const own = allSites().filter((a) => a.key === key).map((a) => { const id = Object.values(a.site.parts).join('-'); return rects(a.site).filter((q) => COVER.has(q.cls)).map((q) => techAt(key, id, q)); });
    const all = own.flat(), share = all.filter(Boolean).length / all.length;
    assert.ok(share > 0.4 && share < 0.6, `${key} ${share}`);
    assert.ok(own.every((k) => k.includes(true) && k.includes(false)), `${key}: every layout has both`);
  }
});

test('two new Night Market jobs on one layout look different and play the same; older work has no dressing (2026-12-30)', () => {
  const by = new Map(); for (let n = 1; n <= 150; n++) { const site = pickSite('nightMarket', `job-${n}d`), k = Object.values(site.parts).join('+'); by.set(k, [...(by.get(k) ?? []), site]); assert.equal(pickSite('nightMarket', `job-${n}c`).dress, undefined); }
  const places = (m) => m.things.filter((q) => q.cover || q.kind === 'block' || q.kind === 'wall').map(({ x, y, w, h }) => [x, y, w, h]);
  let two = 0;
  for (const [k, sites] of by) {
    const maps = sites.map((s) => tiltStreet(s)), pics = maps.map((m) => m.ground + m.things.map((q) => q.svg).join(''));
    assert.equal(new Set(pics).size, pics.length, `${k}: no two jobs alike`);
    for (const p of pics) assert.ok(p.length < 150_000, `${k}: ${p.length}`);
    for (const m of maps) assert.deepEqual(places(m), places(maps[0]), `${k}: the cover does not move`);
    for (const s of sites) assert.deepEqual(stageSpots(s, 'target', stageNeed(4)), stageSpots(sites[0], 'target', stageNeed(4)), `${k}: nor do the fight spots`);
    if (sites.length > 1) two++;
  }
  assert.ok(two >= 20, `${two}`);
});

test('two Silt jobs on one layout look different and play the same, and the fishing droids stand in the water (2026-12-28)', () => {
  const by = new Map(); for (let n = 1; n <= 80; n++) { const site = pickSite('silt', `job-${n}${mapsFor('silt')}`, 'above_the_waterline'), k = Object.values(site.parts).join('+'); by.set(k, [...(by.get(k) ?? []), site]); }
  const places = (m) => m.things.filter((q) => q.cover || q.kind === 'block' || q.kind === 'wall').map(({ x, y, w, h }) => [x, y, w, h]);
  let two = 0, droids = 0;
  for (const [k, sites] of by) {
    const maps = sites.map((s) => tiltStreet(s)), pics = maps.map((m) => m.ground + m.things.map((q) => q.svg).join(''));
    assert.equal(new Set(pics).size, pics.length, `${k}: no two jobs alike`);
    for (const m of maps) assert.deepEqual(places(m), places(maps[0]), `${k}: the cover does not move`);
    for (const s of sites) assert.deepEqual(stageSpots(s, 'target', stageNeed(4)), stageSpots(sites[0], 'target', stageNeed(4)), `${k}: nor do the fight spots`);
    if (sites.length > 1) two++;
  }
  assert.ok(two >= 6);
  for (const site of [...by.values()].flat()) {
    const water = rects(site).filter((r) => r.cls === 'sp-water');
    for (const [, x, y] of tiltStreet(site).ground.matchAll(/class="sl-heron" transform="translate\(([\d.]+) ([\d.]+)\)/g)) { droids++; assert.ok(water.some((w) => +x > w.x && +x < w.x + w.w && +y > w.y && +y < w.y + w.h), `a heron at ${x},${y}`); }
  }
  assert.ok(droids > 5, `${droids} droids`);
});
