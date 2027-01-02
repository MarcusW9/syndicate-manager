import { test } from 'node:test';
import assert from 'node:assert/strict';
import { placeSite } from '../src/data/places.js';
import { KIDNAP } from '../src/data/missions/kidnap.js';
import { SALT_IN_THE_SEALS } from '../src/data/missions/saltintheseals.js';
import { SIGNED_FOR_THE_SHIFT } from '../src/data/missions/signedfortheshift.js';
import { pickSite } from '../src/data/sites.js';
import { fightSpots, spotsForRun } from '../src/core/fightspots.js';
import { stageNeed, stageSpots } from '../src/core/fightmap.js';
import { fightStage } from '../src/core/runfight.js';
import { runSite, stopOf } from '../src/core/multimap.js';
import { validateMaps } from '../src/core/validate.js';
import { FURNITURE } from '../src/data/furniture.js';
import { renderWatch } from '../src/ui/watch.js';
import { sitePlanSvg } from '../src/ui/siteplan.js';
import { rectsOf } from '../src/ui/siteart.js';
import { gridSite } from '../src/ui/route.js';
import { MOODS } from '../src/ui/sitemood.js';

const KINDS = {
  lockup: 'docks', parlour: 'nightMarket', stairwell: 'oldTown', alley: 'oldTown', shop: 'nightMarket', warehouse: 'docks', canteen: 'docks', freightOffice: 'docks', receivingBay: 'docks', lighter: 'docks',
};
const onMap = ([x, y]) => x >= 0 && x <= 360 && y >= 0 && y <= 240;
const inRect = ([x, y], q) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h;

// All legs are straight horizontal or vertical; intersection also catches touching a wall end.
function intersects(a, b, q) {
  return Math.min(a[0], b[0]) <= q.x + q.w && Math.max(a[0], b[0]) >= q.x
    && Math.min(a[1], b[1]) <= q.y + q.h && Math.max(a[1], b[1]) >= q.y;
}
function insidePolygon([x, y], poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, ay] = poly[i], [bx, by] = poly[j];
    if ((ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay)) inside = !inside;
  }
  return inside;
}

for (const [kind, district] of Object.entries(KINDS)) {
  test(`${kind}: 256 keys make stable, walkable maps with furniture, fight spots and four readable stops`, () => {
    const fingerprints = new Set();
    for (let n = 0; n < 256; n++) {
      const key = `job-${n}:${kind}`;
      const site = placeSite(kind, key, district);
      assert.deepEqual(placeSite(kind, key, district), site, key);
      const { points, paths, posts, shapes, furniture } = site;
      const { in: wayIn, inside, target, out } = paths;
      const path = [...wayIn, ...inside.slice(1), ...target.slice(1)];
      fingerprints.add(JSON.stringify(path));
      assert.ok([wayIn, inside, target].every((p) => p.length >= 2), key);
      assert.deepEqual(wayIn[0], points.van, key);
      assert.deepEqual(wayIn.at(-1), inside[0], key);
      assert.deepEqual(inside.at(-1), target[0], key);
      assert.deepEqual(target.at(-1), points.target, key);
      assert.deepEqual(out, [...path].reverse(), key);
      assert.deepEqual(gridSite(site).paths, paths, 'the watch walks the very same route');
      assert.equal(new Set([points.van, wayIn.at(-1), inside.at(-1), points.target].map(String)).size, 4, key);
      assert.ok([...path, points.perch, ...Object.values(posts), ...site.labels.map((l) => [l.x, l.y])].every(onMap), key);
      const walls = shapes.filter((s) => s.t === 'line' && s.cls === 'sp-wall').map((s) => {
        assert.ok(onMap([s.x1, s.y1]) && onMap([s.x2, s.y2]), key);
        return { x: s.x1, y: s.y1, w: s.x2 - s.x1, h: s.y2 - s.y1 };
      });
      for (const q of [...shapes.flatMap(rectsOf), ...furniture]) {
        assert.ok(q.w > 0 && q.h > 0 && onMap([q.x, q.y]) && onMap([q.x + q.w, q.y + q.h]), key);
      }
      const cover = [...shapes.filter((s) => s.cls === 'sp-cover' || s.cls === 'sp-block').flatMap(rectsOf)];
      const indoorDoors = shapes.filter((s) => s.cls === 'sp-indoor' || s.cls === 'sp-door').flatMap(rectsOf);
      for (let i = 1; i < path.length; i++) {
        const [a, b] = [path[i - 1], path[i]];
        assert.ok(a[0] === b[0] || a[1] === b[1], key);
        assert.ok(![...walls, ...cover, ...furniture].some((q) => intersects(a, b, q)), `${key}: ${a} to ${b} is clear`);
      }
      for (const p of furniture) {
        assert.ok(indoorDoors.every((q) => !intersects([p.x, p.y], [p.x + p.w, p.y + p.h], q)), `${key}: doors stay clear`);
        assert.equal(cover.some((q) => q.x === p.x && q.y === p.y && q.w === p.w && q.h === p.h), FURNITURE[p.id].cover, key);
      }
      assert.ok(!insidePolygon(points.target, site.sight.rifle), key);
      assert.ok(insidePolygon(points.target, site.sight.drone), key);
      for (const zone of ['in', 'inside', 'target']) {
        assert.ok(!furniture.some((q) => inRect(posts[zone], q)), `${key}: ${zone} post is clear`);
        const spots = fightSpots(site, zone);
        assert.ok(spots.crew.length >= 6 && spots.guards.length >= 4, `${key}: ${zone} has spots for both sides`);
        for (const { at } of [...spots.crew, ...spots.guards]) {
          assert.ok(onMap(at) && !cover.some((q) => inRect(at, q)), `${key}: ${zone} spot ${at} is clear of cover`);
        }
      }
      for (const [mood] of MOODS) {
        const svg = sitePlanSvg({ site, mood, district, kit: 'rifle' });
        assert.doesNotMatch(svg, /NaN|undefined/, key);
        assert.equal([...svg.matchAll(/class="sp-stop(?: |")/g)].length, 4, key);
      }
    }
    assert.ok(fingerprints.size > 20, `${kind} varies between stop keys`);
  });
}

test('Kidnap Rescue opts into five places; the watch and both fight engines use the same stop geometry', () => {
  const kinds = { lockup: 'lockup', backroom: 'parlour', courier: 'stairwell', wrong_van: 'warehouse', wrong_flat: 'shop' };
  for (const [stop, kind] of Object.entries(kinds)) {
    const { district, place } = KIDNAP.maps.stops[stop];
    const am = { jobId: 'job-17', templateId: KIDNAP.id, maps: { at: stop } };
    const site = placeSite(kind, `${am.jobId}:${stop}`, district);
    assert.ok(site.furniture.length > 0);
    assert.deepEqual(runSite(am, KIDNAP), site);
    assert.equal(stopOf(KIDNAP, stop, am).place, place.label, 'events and travel cards still use text');
    const state = { activeMission: am };
    assert.ok(renderWatch({ esc: String }, state).includes(`aria-label="${site.aria.replaceAll("'", '&#39;')}"`));
    assert.deepEqual(fightStage(KIDNAP.district, am, 'target', 3, KIDNAP), stageSpots(site, 'target', stageNeed(3)));
    const engine1 = spotsForRun(am, KIDNAP, 'target', 3);
    assert.deepEqual(engine1.anchors, fightSpots(site, 'target').anchors);
    assert.ok(engine1.crew.length && engine1.guards.length);
  }
  for (const [stop, key] of [['taken', 'job-17:taken'], ['finale', 'job-17']]) {
    const am = { jobId: 'job-17', templateId: KIDNAP.id, maps: { at: stop } };
    const district = KIDNAP.maps.stops[stop]?.district ?? KIDNAP.district;
    assert.deepEqual(runSite(am, KIDNAP), pickSite(district, key, KIDNAP.id));
  }
});

test('Salt in the Seals and Signed for the Shift play their stops in their own rooms', () => {
  for (const [job, kinds] of [
    [SALT_IN_THE_SEALS, { lighter: 'lighter', warehouse: 'receivingBay' }],
    [SIGNED_FOR_THE_SHIFT, { workers: 'canteen', steward: 'freightOffice' }],
  ]) {
    assert.deepEqual(validateMaps(job), []);
    assert.deepEqual(Object.keys(job.maps.stops), Object.keys(kinds), 'every stop has a room');
    for (const [stop, kind] of Object.entries(kinds)) {
      const am = { jobId: 'job-17', templateId: job.id, maps: { at: stop } };
      const site = placeSite(kind, `job-17:${stop}`, job.maps.stops[stop].district);
      assert.deepEqual(runSite(am, job), site);
      assert.equal(typeof stopOf(job, stop, am).place, 'string', 'the travel card still says where in words');
      assert.ok(renderWatch({ esc: String }, { activeMission: am }).includes(`aria-label="${site.aria.replaceAll("'", '&#39;')}"`));
      assert.deepEqual(spotsForRun(am, job, 'target', 3).anchors, fightSpots(site, 'target').anchors);
    }
    assert.deepEqual(runSite({ jobId: 'job-17', templateId: job.id, maps: { at: 'finale' } }, job), pickSite(job.district, 'job-17', job.id));
  }
});

test('stop place kinds are validated without rejecting the existing text labels', () => {
  assert.deepEqual(validateMaps(KIDNAP), []);
  const broken = structuredClone(KIDNAP);
  broken.maps.stops.lockup.place.kind = 'toString';
  broken.maps.stops.courier.place.label = 123;
  const problems = validateMaps(broken).join('\n');
  assert.match(problems, /lockup: unknown place kind toString/);
  assert.match(problems, /courier: place label must be text/);
});

test('a stop with a generated place still reads as words wherever its place is shown', async () => {
  const { stopOf } = await import('../src/core/multimap.js');
  const { KIDNAP } = await import('../src/data/missions/kidnap.js');
  for (const id of Object.keys(KIDNAP.maps.stops)) {
    const place = stopOf(KIDNAP, id).place;
    assert.equal(typeof place, 'string', `${id}: the call-in and the travel card say "at ${place}"`);
  }
});
