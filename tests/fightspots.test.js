// Fight spots (command fights, step 2, 2026-10-30): where everyone stands in a fight, read off the
// site map (core/fightspots.js). Checked on every combination of every district that has them.
// Run with: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allSites } from '../src/data/sites.js';
import { fightSpots, siteRects, siteWalls, doorways, COVER, WALLS } from '../src/core/fightspots.js';
import { BATTLE } from '../src/data/battle.js';

const near = (p, r, by) => p[0] > r.x - by && p[0] < r.x + r.w + by && p[1] > r.y - by && p[1] < r.y + r.h + by;

for (const { key, variant, site } of allSites().filter((x) => BATTLE.spotsIn.includes(x.key))) {
  test(`${key} ${variant}: every zone has spots for both sides, clear of cover, apart, and the cover is real`, () => {
    const rects = siteRects(site);
    const solid = rects.filter((r) => COVER.has(r.cls) || ['sp-water', 'sp-jetty'].includes(r.cls));
    const cover = rects.filter((r) => COVER.has(r.cls));
    for (const zone of ['in', 'inside', 'target']) {
      const s = fightSpots(site, zone, { crew: 7, guards: 4 });
      assert.ok(s, `${zone}: has spots`);
      assert.ok(s.crew.length >= 7 && s.guards.length >= 4, `${zone}: enough spots (${s.crew.length} crew, ${s.guards.length} guards)`);
      const all = [...s.crew, ...s.guards];
      for (const sp of all) {
        assert.ok(sp.at[0] >= 0 && sp.at[0] <= 360 && sp.at[1] >= 0 && sp.at[1] <= 240, `${zone}: ${sp.at} on the map`);
        assert.ok(!solid.some((r) => near(sp.at, r, 0)), `${zone}: ${sp.at} isn't inside anything solid`);
        if (sp.cover !== 'open') assert.ok(cover.some((r) => near(sp.at, r, 12)), `${zone}: ${sp.at} in ${sp.cover} cover is next to some`);
      }
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) assert.ok(Math.hypot(all[i].at[0] - all[j].at[0], all[i].at[1] - all[j].at[1]) >= 15, `${zone}: spots ${all[i].at} and ${all[j].at} apart`);
      const rank = { full: 0, half: 1, open: 2 };
      s.crew.forEach((sp, i) => i && assert.ok(rank[s.crew[i - 1].cover] <= rank[sp.cover], `${zone}: the crew's best cover comes first`));
      assert.deepEqual(fightSpots(site, zone, { crew: 7, guards: 4 }), s, `${zone}: the same every time`);
      // The crew are nearer their own anchor than the guards are, side by side.
      const C = s.anchors.crew;
      const mean = (l) => l.reduce((n, sp) => n + Math.hypot(sp.at[0] - C[0], sp.at[1] - C[1]), 0) / l.length;
      assert.ok(mean(s.crew.slice(0, 4)) < mean(s.guards), `${zone}: the crew stand on their side`);
    }
  });
}

// Walls that block (2026-12-19, phase 5 slice 2): wall lines stop a spot standing on the far side of a wall from its side, but only
// on an inside floor (site.inside, core/towerfloor.js). Every other site keeps its spots exactly as before: the district plots, the
// halls (raids, with every part built and each way in) and the generated stops (data/places.js), whose walls are drawn only.
test('walls leave every existing site\'s spots as they were', async () => {
  const { HALL, HALLS } = await import('../src/data/sites.js');
  const { placeSite } = await import('../src/data/places.js');
  const { stageSpots, stageNeed } = await import('../src/core/fightmap.js');
  const sites = allSites().map((x) => [`${x.key} ${x.variant}`, x.site]);
  for (const [k, h] of Object.entries({ base: HALL, ...HALLS })) {
    const parts = (h.parts ?? []).flatMap((p) => p.shapes ?? []);
    sites.push([`hall ${k}`, h], [`hall ${k} built`, { ...h, shapes: [...h.shapes, ...parts] }]);
    for (const [w, way] of Object.entries(h.ways ?? {})) sites.push([`hall ${k} ${w}`, { ...h, ...way, shapes: [...h.shapes, ...parts] }]);
  }
  for (const kind of ['lockup', 'parlour', 'stairwell', 'alley', 'shop', 'warehouse', 'canteen', 'freightOffice', 'receivingBay', 'lighter']) for (let i = 0; i < 12; i++) sites.push([`${kind} ${i}`, placeSite(kind, `k${i}`, 'oldTown')]);
  let walled = 0;
  for (const [name, site] of sites) {
    const bare = { ...site, shapes: (site.shapes ?? []).filter((s) => !(s.t === 'line' && WALLS.has(s.cls))) };
    if (bare.shapes.length !== (site.shapes ?? []).length) walled++;
    for (const zone of ['in', 'inside', 'target']) assert.deepEqual(stageSpots(site, zone, stageNeed(4)), stageSpots(bare, zone, stageNeed(4)), `${name} ${zone}`);
  }
  assert.ok(walled > 20, `the check covers sites with walls drawn (${walled})`);
});

test('on an inside floor a wall keeps a side\'s spots on its side, and a doorway lets them through', () => {
  // A long room across the top with its wall at y 100; the crew below it, the guards further down.
  const room = (gap) => ({
    inside: true,
    shapes: [
      { t: 'rect', cls: 'sp-cover', x: 168, y: 80, w: 24, h: 10 }, // a container just behind the wall, from the crew
      ...(gap ? [{ t: 'line', cls: 'sp-wall', x1: 6, y1: 100, x2: 172, y2: 100 }, { t: 'line', cls: 'sp-wall', x1: 188, y1: 100, x2: 354, y2: 100 }]
        : [{ t: 'line', cls: 'sp-wall', x1: 6, y1: 100, x2: 354, y2: 100 }]),
    ],
    paths: { in: [[180, 230], [180, 120]], inside: [[180, 120], [180, 112]], target: [[180, 112], [180, 60]] },
    posts: { target: [180, 220] },
  });
  const behind = (s) => s.crew.filter((x) => x.at[1] < 100);
  const shut = fightSpots(room(false), 'target', { crew: 6, guards: 4 });
  assert.equal(behind(shut).length, 0, 'no runner stands beyond a wall with no door');
  for (const x of [...shut.crew, ...shut.guards]) assert.ok(Math.abs(x.at[1] - 100) >= 4, `${x.at} is off the wall`);
  const open = fightSpots(room(true), 'target', { crew: 6, guards: 4 });
  assert.ok(behind(open).length > 0, 'through the doorway the runners reach the cover beyond the wall');
  assert.deepEqual(doorways(siteWalls(room(true))), [[180, 100]]);
  assert.deepEqual(siteWalls({ ...room(true), inside: false }), [], 'off an inside floor no wall blocks');
});
