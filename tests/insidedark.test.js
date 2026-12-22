// Inside floors, slice 3 (2026-12-19; design log "Inside floors, slice 3"): on a tower floor the fight camera holds the fight's
// ground and the tokens, never the whole floor, clear of the pills over the map's top; the dark lies beyond the ground, under the
// tokens; the floor tag names the floor and the room; the route's numbered stops are not drawn. Picture only (ui/siteplan.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frameFight, fightSpan, darkSvg, floorTag, sitePlanSvg, placeLabels, labelBox, perchBox, TOKEN_REACH } from '../src/ui/siteplan.js';
import { towerFloor } from '../src/core/towerfloor.js';
import { fightSpots } from '../src/core/fightspots.js';
import { TOWERS, TOWER_W, TOWER_H } from '../src/data/towers.js';
import { SITES } from '../src/data/sites.js';

const FLOORS = [8, 12, 16, 23, 31, 40, 47, 55, 60];
const floors = Object.keys(TOWERS).flatMap((t) => FLOORS.map((f) => towerFloor(t, f)));
const holds = ([x, y, w, h], [px, py], r = 0) => px - r >= x - 1e-6 && px + r <= x + w + 1e-6 && py - r >= y - 1e-6 && py + r <= y + h + 1e-6;
// The map's shape, unless the box is at its cap (W or H plus EDGE_PAD each side: then the map shows bands, as on every site).
const shaped = ([, , w, h], ar, top = 0) => w >= TOWER_W + 32 - 1e-6 || h * (1 - top) >= TOWER_H + 32 - 1e-6 || Math.abs(w / h - ar) < 1e-6;
const spotsOf = (site) => { const s = fightSpots(site, 'target'); return [...s.crew, ...s.guards].map((p) => p.at); };

test('on a floor the camera holds the fight\'s ground and every token whole, in the map\'s shape', () => {
  for (const site of floors) {
    const g = site.fight.ground;
    const pts = spotsOf(site);
    assert.ok(pts.length, `${site.tower} ${site.floor}: spots to frame`);
    for (const ar of [0.76, 0.94, 1.5, 1.85]) {
      const box = frameFight(pts, ar, TOWER_H, { ground: g });
      for (const c of [[g.x, g.y], [g.x + g.w, g.y + g.h]]) assert.ok(holds(box, c), `${site.tower} ${site.floor} ar ${ar}: the ground's corner ${c} in ${box.map(Math.round)}`);
      for (const p of pts) assert.ok(holds(box, p, TOKEN_REACH), `${site.tower} ${site.floor} ar ${ar}: ${p} framed whole`);
      assert.ok(shaped(box, ar), `${site.tower} ${site.floor} ar ${ar}: the map's shape`);
    }
  }
});

test('the camera never holds the whole floor at phone width', () => {
  for (const site of floors) {
    const [x, , w] = frameFight(spotsOf(site), 0.76, TOWER_H, { ground: site.fight.ground });
    const F = TOWERS[site.tower].F;
    assert.ok(x > F.x + 1 || x + w < F.x + F.w - 1, `${site.tower} ${site.floor}: some of the floor's width is left out (${Math.round(x)}..${Math.round(x + w)})`);
  }
});

test('the band under the pills is kept clear: the ground and the tokens sit below it', () => {
  for (const site of floors) {
    const g = site.fight.ground;
    const pts = spotsOf(site);
    for (const [ar, top] of [[0.76, 0.14], [1.85, 0.15]]) {
      const box = frameFight(pts, ar, TOWER_H, { ground: g, top });
      const below = [box[0], box[1] + box[3] * top, box[2], box[3] * (1 - top)];
      assert.ok(holds(below, [g.x, g.y]) && holds(below, [g.x + g.w, g.y + g.h]), `${site.tower} ${site.floor} ar ${ar}: the ground below the pills`);
      for (const p of pts) assert.ok(holds(below, p, TOKEN_REACH), `${site.tower} ${site.floor} ar ${ar}: ${p} below the pills`);
      assert.ok(shaped(box, ar, top), `${site.tower} ${site.floor} ar ${ar}: the map's shape`);
    }
  }
});

test('the sniper\'s window in the next tower and its label are whole in the shot, past the floor\'s edge, clear of the bars (2026-12-21)', () => {
  const laid = Object.keys(TOWERS).flatMap((t) => FLOORS.map((f) => towerFloor(t, f, 'server', 4)));
  for (const site of laid) {
    const keep = perchBox(site); const g = site.fight.ground;
    assert.ok(keep, `${site.tower} ${site.floor}: a perch to keep`);
    const pts = [site.points.perch, spotsOf(site).at(-1)];
    for (const ar of [0.76, 1.85]) {
      for (const [top, bottom] of [[0, 0], [0.14, 0], [0.18, 0.18]]) {
        const box = frameFight(pts, ar, TOWER_H, { ground: g, top, bottom, keep });
        const open = [box[0], box[1] + box[3] * top, box[2], box[3] * (1 - top - bottom)];
        assert.ok(holds(open, [keep[0], keep[1]]) && holds(open, [keep[2], keep[3]]), `${site.tower} ${site.floor} ar ${ar} ${top}/${bottom}: ${keep.map(Math.round)} in ${open.map(Math.round)}`);
        for (const p of pts) assert.ok(holds(open, p), `${site.tower} ${site.floor} ar ${ar}: ${p} framed`);
      }
    }
  }
});

test('the close-up (the help\'s shot) is the same on a floor as anywhere', () => {
  const site = floors[0];
  const at = [[120, 90]];
  assert.deepEqual(frameFight(at, 1.2, TOWER_H, { close: true, ground: site.fight.ground, top: 0.2 }), frameFight(at, 1.2, TOWER_H, { close: true }));
});

test('the dark lies beyond the ground, with light at each way in and the help\'s door, under the tokens', () => {
  for (const site of floors.slice(0, 4)) {
    const dark = darkSvg(site, TOWER_H);
    const g = site.fight.ground;
    assert.ok(dark.includes(`x="${g.x + 2}" y="${g.y + 2}" width="${g.w - 4}" height="${g.h - 4}"`), 'the ground is cut out of the dark');
    for (const [x, y] of [...site.fight.entrances, site.fight.helpDoor]) assert.ok(dark.includes(`cx="${x}" cy="${y}"`), `light at ${x},${y}`);
    const svg = sitePlanSvg({ site });
    assert.ok(svg.indexOf('sp-dark') < svg.indexOf('sp-tokens') && svg.indexOf('sp-dark') < svg.indexOf('sp-fx'), 'drawn under the tokens and the effects');
    assert.ok(svg.indexOf('class="sp-label') < svg.indexOf('sp-darkwrap'), 'the labels beyond the ground are in the dark');
  }
  assert.equal(darkSvg(SITES.generic), '', 'no dark on the street');
  assert.ok(!sitePlanSvg({ site: SITES.generic }).includes('sp-dark'), 'no dark on the street');
});

test('no numbered stops on a floor; the street keeps them', () => {
  for (const site of floors.slice(0, 4)) assert.ok(!sitePlanSvg({ site }).includes('sp-stop'), `${site.tower} ${site.floor}`);
  assert.equal((sitePlanSvg({ site: SITES.generic }).match(/class="sp-stop[ "]/g) ?? []).length, 4);
});

test('the floor tag names the floor and the server room; nothing off a floor', () => {
  assert.equal(floorTag(towerFloor('core', 24)), 'FLOOR 24 · SERVER ROOM');
  for (const site of floors) assert.equal(floorTag(site), `FLOOR ${site.floor} · SERVER ROOM`);
  assert.equal(floorTag(SITES.generic), null);
  assert.equal(floorTag(null), null);
  assert.equal(TOWER_W, 360);
});

test('in a fight on a floor the labels step off the tokens and stay whole in the frame', () => {
  const inside = (b, [x, y, w, h]) => b[0] >= x - 1e-6 && b[1] >= y - 1e-6 && b[0] + b[2] <= x + w + 1e-6 && b[1] + b[3] <= y + h + 1e-6;
  let moved = 0;
  for (const site of floors) {
    const pts = spotsOf(site);
    for (const [ar, top] of [[0.76, 0.2], [1.85, 0.15]]) {
      const box = frameFight(pts, ar, TOWER_H, { ground: site.fight.ground, top });
      const view = [box[0], box[1] + box[3] * top, box[2], box[3] * (1 - top)];
      const before = placeLabels(site.labels, [], TOWER_H);
      const after = placeLabels(site.labels, pts.map(([x, y]) => [x, y + 2, 11]), TOWER_H, view);
      after.forEach((l, i) => {
        const was = labelBox(before[i]);
        // at least half of it in frame, across and down: whole in frame afterwards
        const outX = Math.max(0, view[0] - was[0]) + Math.max(0, was[0] + was[2] - view[0] - view[2]);
        const outY = Math.max(0, view[1] - was[1]) + Math.max(0, was[1] + was[3] - view[1] - view[3]);
        const half = outX <= was[2] / 2 && outY <= was[3] / 2;
        if (half) assert.ok(inside(labelBox(l), view), `${site.tower} ${site.floor} ar ${ar}: ${l.text} whole in frame`);
        if (l.x !== before[i].x || l.y !== before[i].y) moved++;
      });
    }
  }
  assert.ok(moved > 0, 'some labels step aside');
});

test('a tall map holds the whole ground; a wide one (a phone on its side, a tablet, a desktop) only the server room, and every token', () => {
  let closer = 0;
  for (const site of floors) {
    const room = site.rooms.find((q) => q.id === site.fight.target);
    assert.deepEqual(fightSpan(site, 0.76), site.fight.ground, 'upright: the whole ground');
    assert.deepEqual(fightSpan(site, 1.85), { x: room.x, y: room.y, w: room.w, h: room.h }, 'wide: the server room');
    const pts = spotsOf(site);
    for (const ar of [1.2, 1.5, 1.85, 2.1]) {
      const box = frameFight(pts, ar, TOWER_H, { ground: fightSpan(site, ar), top: 0.15 });
      for (const c of [[room.x, room.y], [room.x + room.w, room.y + room.h]]) assert.ok(holds(box, c), `${site.tower} ${site.floor} ar ${ar}: the server room in frame`);
      for (const p of pts) assert.ok(holds(box, p, TOKEN_REACH), `${site.tower} ${site.floor} ar ${ar}: ${p} framed whole`);
      if (box[2] < frameFight(pts, ar, TOWER_H, { ground: site.fight.ground, top: 0.15 })[2] - 1) closer++;
    }
  }
  assert.ok(closer > 0, 'closer than the whole ground on some floors');
  assert.equal(fightSpan(SITES.generic, 1.5), null);
});

test('the dark on the walk (lay 2 on): lit only where the crew has been, rooms glimpsed as they pass, the target lit once they are in', async () => {
  const { walkSeen, walkReach, walkRoute, walkDarkInner } = await import('../src/ui/siteplan.js');
  const { floorSite: fs } = await import('../src/core/towerfloor.js');
  const { TOWER_ROOMS: R } = await import('../src/data/towers.js');
  let glassWhole = 0;
  for (const tower of ['core', 'slab', 'corner', 'side']) {
    for (const floor of [9, 16, 31, 47, 60]) {
      const site = fs({ tower, floor, lay: 3 });
      const route = walkRoute(site);
      const end = walkReach(site, route.at(-1));
      const start = walkSeen(site, 0);
      assert.deepEqual(start.lit, [], `${tower} ${floor}: no room lit at the lift`);
      assert.deepEqual(start.at, route[0]);
      const done = walkSeen(site, end + 1);
      assert.ok(done.lit.includes(site.fight.target), `${tower} ${floor}: the target room lit once they are in`);
      const half = walkSeen(site, end / 2);
      for (const g of done.glimpsed) { const q = site.rooms.find((x) => x.id === g.id); assert.equal(g.whole, !!R[q.kind]?.glass); if (g.whole) glassWhole++; }
      // Reach only grows: what was seen halfway is still seen at the end.
      for (const g of half.glimpsed) assert.ok(done.glimpsed.some((x) => x.id === g.id) || done.lit.includes(g.id));
      assert.match(walkDarkInner(site, half), /^<defs>.*<rect class="sp-dark"/s);
    }
  }
  assert.ok(glassWhole > 0, 'some glass room is glimpsed whole');
});
