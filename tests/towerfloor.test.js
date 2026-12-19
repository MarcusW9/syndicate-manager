// Floors of Glass Heights towers to fight on (core/towerfloor.js, data/towers.js; design log "Inside floors to fight on",
// 2026-12-19). Slice 1: the generator; slice 2: its walls block spots and its ways in stage the fight.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { towerFloor, meetsBar, overlap, outOf } from '../src/core/towerfloor.js';
import { TOWERS, TOWER_ROOMS } from '../src/data/towers.js';
import { stageSpots, stageNeed } from '../src/core/fightmap.js';
import { siteWalls, doorways, wallsAllow } from '../src/core/fightspots.js';
import { FURNITURE } from '../src/data/furniture.js';

const FLOORS = Array.from({ length: 120 }, (_, i) => i + 1);
const IDS = Object.keys(TOWERS);
const inBox = ([x, y], q, m = 0) => x >= q.x - m && x <= q.x + q.w + m && y >= q.y - m && y <= q.y + q.h + m;
const same = (a, b) => a[0] === b[0] && a[1] === b[1];

test('a floor is the same every time, and every floor of a tower differs', () => {
  for (const id of IDS) {
    assert.deepEqual(towerFloor(id, 24), towerFloor(id, 24));
    const looks = new Set(FLOORS.slice(0, 40).map((f) => JSON.stringify(towerFloor(id, f).rooms)));
    assert.equal(looks.size, 40, `${id}: floors 1-40 all laid out differently`);
  }
  assert.throws(() => towerFloor('nowhere', 1));
});

test("a tower's shell is the same on every floor; the two towers differ", () => {
  for (const id of IDS) {
    const T = TOWERS[id];
    for (const f of [3, 17, 52]) {
      const s = towerFloor(id, f);
      for (const shape of T.shapes) assert.ok(s.shapes.includes(shape), `${id} floor ${f} draws its shell`);
      assert.equal(s.inside, true);
      assert.equal(s.tower, id);
      assert.equal(s.floor, f);
    }
  }
  assert.notDeepEqual(TOWERS.core.ways.map((w) => w.at), TOWERS.slab.ways.map((w) => w.at));
  assert.notDeepEqual(TOWERS.core.F, TOWERS.slab.F);
});

test('rooms sit against the glass, clear of the core, the doors and each other, each with a door on its inner face', () => {
  for (const id of IDS) {
    const T = TOWERS[id];
    for (const f of FLOORS) {
      const s = towerFloor(id, f);
      const where = `${id} floor ${f}`;
      assert.equal(s.rooms.filter((q) => q.kind === 'server').length, 1, `${where}: one server room`);
      for (const q of s.rooms) {
        assert.ok(TOWER_ROOMS[q.kind], `${where}: a known kind`);
        assert.ok(q.x >= T.F.x && q.y >= T.F.y && q.x + q.w <= T.F.x + T.F.w && q.y + q.h <= T.F.y + T.F.h, `${where}: ${q.id} on the floor`);
        const onGlass = { n: q.y === T.F.y, s: q.y + q.h === T.F.y + T.F.h, w: q.x === T.F.x, e: q.x + q.w === T.F.x + T.F.w }[q.side];
        assert.ok(onGlass, `${where}: ${q.id} against the glass`);
        for (const c of T.solid) assert.ok(!overlap(q, c), `${where}: ${q.id} clear of the core`);
        for (const w of T.ways) assert.ok(!inBox(outOf(w.at, w.face, 10), q), `${where}: ${q.id} clear of the ${w.id} door`);
        for (const o of s.rooms) if (o !== q) assert.ok(!overlap(q, o), `${where}: ${q.id} and ${o.id} apart`);
        const face = { n: q.y + q.h, s: q.y, w: q.x + q.w, e: q.x }[q.side];
        assert.equal(q.side === 'n' || q.side === 's' ? q.door[1] : q.door[0], face, `${where}: ${q.id}'s door on its inner face`);
      }
      const server = s.rooms.find((q) => q.kind === 'server');
      assert.ok(s.labels.some((l) => l.text === 'SERVER ROOM' && l.hi), `${where}: the server room is labelled`);
      for (const l of s.labels) {
        const q = s.rooms.find((r) => l.x === r.x + 5 && l.y === r.y + 11);
        if (q) assert.ok(l.text.length * 5.6 + 10 <= q.w, `${where}: ${l.text} fits its room`);
      }
      assert.ok(server.w >= 72, `${where}: the server room is wide enough for its label`);
    }
  }
});

test('the pieces stand on the floor, off the core and each other', () => {
  for (const id of IDS) {
    const T = TOWERS[id];
    for (const f of FLOORS) {
      const s = towerFloor(id, f);
      for (const p of s.furniture) {
        assert.ok(FURNITURE[p.id], `${id} floor ${f}: ${p.id} is in the pack`);
        assert.ok(p.x >= T.F.x && p.y >= T.F.y && p.x + p.w <= T.F.x + T.F.w && p.y + p.h <= T.F.y + T.F.h, `${id} floor ${f}: ${p.id} on the floor`);
        for (const c of T.solid) assert.ok(!overlap(p, c), `${id} floor ${f}: ${p.id} off the core`);
      }
      const solid = s.furniture.filter((p) => !FURNITURE[p.id].flat);
      for (let i = 0; i < solid.length; i++) for (let j = i + 1; j < solid.length; j++) assert.ok(!overlap(solid[i], solid[j]), `${id} floor ${f}: ${solid[i].id} and ${solid[j].id} apart`);
    }
  }
});

test("the fight stays in its ground: everyone's spots, the ways in and the help's door", () => {
  for (const id of IDS) {
    const T = TOWERS[id];
    const enemyKinds = new Set();
    for (const f of FLOORS) {
      const s = towerFloor(id, f);
      const where = `${id} floor ${f}`;
      const spots = stageSpots(s, 'target', stageNeed(4));
      const G = s.fight.ground;
      // Slice 2 (2026-12-19): the rooms' walls keep spots out, not hidden blocks. A spot is on its side's side of every wall
      // (in sight of its anchor, or round a doorway near it); one in another room came in by that room's door.
      const walls = siteWalls(s);
      const doors = doorways(walls);
      for (const [side, list] of [['crew', spots.crew], ['guards', spots.guards]]) {
        for (const x of list) {
          assert.ok(inBox(x.at, G), `${where}: a spot at ${x.at} in the fight's ground`);
          for (const q of T.solid) assert.ok(!inBox(x.at, q, -1), `${where}: a spot at ${x.at} off the core`);
          assert.ok(wallsAllow(walls, spots.anchors[side], x.at, doors), `${where}: ${side} spot at ${x.at} on its side of the walls`);
          const room = s.rooms.find((q) => q.id !== s.fight.target && inBox(x.at, q, -1));
          if (room) assert.ok(Math.hypot(x.at[0] - room.door[0], x.at[1] - room.door[1]) <= 72, `${where}: ${side} spot at ${x.at} in the ${room.kind} is by its door`);
        }
      }
      // The ways in and the help's door are the floor's own (core/fightmap.js stageSpots reads site.fight).
      assert.deepEqual(spots.entrances, s.fight.entrances, `${where}: the enemies' ways in`);
      assert.deepEqual(spots.helpDoor, s.fight.helpDoor, `${where}: the help's door`);
      assert.ok(inBox(s.posts.target, G), `${where}: the enemies' post in the ground`);
      // The enemies come up the service lift and a stair; the runner sent for by a way they don't use.
      const wayAt = (p) => T.ways.find((w) => same(outOf(w.at, w.face, 4), p));
      const theirs = s.fight.entrances.map(wayAt);
      assert.deepEqual(theirs.map((w) => w.kind), ['service', 'stair'], where);
      theirs.forEach((w) => enemyKinds.add(w.id));
      const help = wayAt(s.fight.helpDoor);
      assert.ok(help && !theirs.includes(help), `${where}: the help's way is not the enemies'`);
      assert.equal(help.kind, s.fight.helpWay);
      // When a free way is nearer the runners than the enemies, the help comes by one of those.
      const end = s.paths.target[0], post = s.posts.target;
      const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
      const ours = T.ways.filter((w) => !theirs.includes(w) && d(w.at, end) <= d(w.at, post));
      if (ours.length) assert.ok(ours.includes(help), `${where}: help comes in on the runners' side`);
    }
    assert.ok(enemyKinds.size >= 3, `${id}: both stairs get used by the enemies on some floor`);
  }
});

test('nearly every floor gives both sides cover and room (the bar)', () => {
  for (const id of IDS) {
    const met = FLOORS.filter((f) => meetsBar(stageSpots(towerFloor(id, f), 'target', stageNeed(4)))).length;
    assert.ok(met >= FLOORS.length * 0.95, `${id}: ${met} of ${FLOORS.length} floors meet the bar`);
  }
});

test('the server room moves round the floor', () => {
  for (const id of IDS) {
    const sides = new Set(FLOORS.map((f) => towerFloor(id, f).rooms.find((q) => q.kind === 'server').side));
    assert.ok(sides.size >= 2, `${id}: the server room on ${[...sides]}`);
  }
  assert.equal(new Set(FLOORS.map((f) => towerFloor('core', f).rooms.find((q) => q.kind === 'server').side)).size, 4);
});

test('the generator is core logic: no DOM, storage or Math.random', () => {
  const src = readFileSync(new URL('../src/core/towerfloor.js', import.meta.url), 'utf8');
  for (const bad of ['document.', 'window.', 'localStorage', 'Math.random']) assert.ok(!src.includes(bad), bad);
});
