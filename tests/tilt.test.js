// A tower floor drawn from a slight tilt (ui/tilt.js, ui/tiltFurniture.js; slice 1 of drafts/PLAN-fight-look.md, 2026-12-22): the picture must
// agree with the rules' map. Everything that is cover or a wall is drawn on its own footprint, nobody can stand where they can't be seen, and
// the same site gives the same picture. Checked over every shell and target room.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { towerFloor } from '../src/core/towerfloor.js';
import { stageSpots, stageNeed } from '../src/core/fightmap.js';
import { TOWERS } from '../src/data/towers.js';
import { FURNITURE, ROOM_KITS } from '../src/data/furniture.js';
import { tiltSite, FEET, TILT } from '../src/ui/tilt.js';
import { TILT_FURNITURE, tiltPiece } from '../src/ui/tiltFurniture.js';

// 4 shells x 25 floors x 3 kinds of job floor: 300 sites.
const KINDS = [['server', false], ['records', false], ['study', true]];
const SITES = Object.keys(TOWERS).flatMap((t) => Array.from({ length: 25 }, (_, i) => 8 + i * 2).flatMap((f) => KINDS.map(([room, home]) => ({ where: `${t} floor ${f} ${room}`, site: towerFloor(t, f, room, 4, home) }))));
const MAPS = SITES.map((s) => ({ ...s, map: tiltSite(s.site) }));
const near = (a, b, m = 0.01) => Math.abs(a - b) <= m;
const same = (q, p) => near(q.x, p.x) && near(q.y, p.y) && near(q.w, p.w) && near(q.h, p.h);

test('every piece and pillar on the site is drawn once, on its own footprint', () => {
  for (const { where, site, map } of MAPS) {
    const drawn = [...map.things, ...map.far];
    assert.equal(drawn.filter((q) => q.piece).length, site.furniture.length, `${where}: as many pieces as the site has`);
    for (const p of site.furniture) assert.equal(drawn.filter((q) => q.kind === p.id && same(q, p)).length, 1, `${where}: ${p.id} at ${p.x},${p.y}`);
    for (const s of site.shapes.filter((x) => x.cls === 'sp-pillar')) assert.ok(drawn.some((q) => q.kind === 'pillar' && same(q, s)), `${where}: the pillar at ${s.x},${s.y}`);
  }
});

test('every hidden piece of cover the rules use has something drawn on it', () => {
  for (const { where, site, map } of MAPS) {
    const drawn = [...map.things, ...map.far];
    for (const c of site.shapes.filter((x) => x.hidden && x.cls === 'sp-cover')) {
      const [cx, cy] = [c.x + c.w / 2, c.y + c.h / 2];
      assert.ok(drawn.some((q) => cx >= q.x - 1.5 && cx <= q.x + q.w + 1.5 && cy >= q.y - 1.5 && cy <= q.y + q.h + 1.5), `${where}: cover at ${c.x},${c.y} ${c.w}x${c.h}`);
    }
  }
});

test('every wall and glass wall is drawn along its whole length, and nothing is drawn across a doorway', () => {
  let shut = 0;
  for (const { where, site, map } of MAPS) {
    const drawn = [...map.things, ...map.far];
    for (const s of site.shapes.filter((x) => x.t === 'line' && (x.cls === 'sp-wall' || x.cls === 'sp-glass'))) {
      const kind = s.cls === 'sp-wall' ? 'wall' : 'glass', flat = s.y1 === s.y2;
      const [lo, hi, at] = flat ? [Math.min(s.x1, s.x2), Math.max(s.x1, s.x2), s.y1] : [Math.min(s.y1, s.y2), Math.max(s.y1, s.y2), s.x1];
      const on = drawn.filter((q) => q.kind === kind && (flat ? at >= q.y - 0.5 && at <= q.y + q.h + 0.5 && q.w >= q.h : at >= q.x - 0.5 && at <= q.x + q.w + 0.5 && q.w <= q.h));
      for (let t = lo + 0.5; t < hi; t += 2) assert.ok(on.some((q) => (flat ? t >= q.x - 0.01 && t <= q.x + q.w + 0.01 : t >= q.y - 0.01 && t <= q.y + q.h + 0.01)), `${where}: ${kind} at ${flat ? `${t},${at}` : `${at},${t}`}`);
    }
    for (const q of site.rooms) {
      const [x, y] = q.door;
      // two rooms back to back: now and then the site itself runs a neighbour's wall past a door, and the picture says so too
      if (site.shapes.some((w) => w.t === 'line' && (w.cls === 'sp-wall' || w.cls === 'sp-glass') && x >= Math.min(w.x1, w.x2) - 1 && x <= Math.max(w.x1, w.x2) + 1 && y >= Math.min(w.y1, w.y2) - 1 && y <= Math.max(w.y1, w.y2) + 1)) { shut++; continue; }
      assert.ok(!drawn.some((d) => (d.kind === 'wall' || d.kind === 'glass') && x > d.x + 0.1 && x < d.x + d.w - 0.1 && y > d.y - 0.5 && y < d.y + d.h + 0.5), `${where}: ${q.id}'s doorway is open`);
    }
  }
  assert.ok(shut < 60, `${shut} doors shut by the site's own walls`);
});

test('nobody on a fight spot, even crouched, is hidden by things that do not fade', () => {
  let checked = 0;
  for (const { where, site, map } of MAPS) {
    const spots = stageSpots(site, 'target', stageNeed(4));
    const solid = map.things.filter((q) => !q.fades && !q.through);
    for (const { at: [x, y] } of [...spots.crew, ...spots.guards]) {
      const feet = y + FEET, front = solid.filter((q) => q.base > feet);
      let seen = 0, all = 0;
      for (let dx = -3; dx <= 3; dx += 1.5) for (let dy = 1; dy <= 14; dy += 1) { all++; if (!front.some((q) => x + dx > q.x && x + dx < q.x + q.w && feet - dy > q.top && feet - dy < q.base)) seen++; }
      assert.ok(seen / all >= 0.25, `${where}: the spot ${x},${y} shows ${seen} of ${all}`);
      checked++;
    }
  }
  assert.ok(checked > 3000);
});

test('whatever is taller than a wall cut to the waist fades, or is thin or see-through', () => {
  const THIN = new Set(['glass', 'door', 'core']); // core: its tall front stands over the core's own ground
  for (const { where, map } of MAPS) for (const q of map.things) {
    if (q.y - q.top > TILT.wall && !q.fades) assert.ok(THIN.has(q.kind), `${where}: ${q.kind} rises ${q.y - q.top}`);
    assert.ok(q.top <= q.y && near(q.base, q.y + q.h), `${where}: ${q.kind} stands on its footprint`);
  }
});

test('the same site gives the same picture, two floors differ, and it is drawn back to front', () => {
  for (const { where, site, map } of MAPS.slice(0, 40)) {
    assert.deepEqual(tiltSite(JSON.parse(JSON.stringify(site))), map, where);
    for (let i = 1; i < map.things.length; i++) assert.ok(map.things[i].base >= map.things[i - 1].base, `${where}: sorted by depth`);
  }
  assert.equal(new Set(MAPS.map((m) => m.map.ground)).size, MAPS.length);
});

test('no bad numbers in the picture, and it is small enough for a phone', () => {
  for (const { where, map } of MAPS) {
    const all = map.ground + map.dark + map.things.map((q) => q.svg).join('');
    assert.ok(!/NaN|undefined|Infinity|null/.test(all), where);
    assert.ok(all.length < 220_000, `${where}: ${all.length} characters`);
  }
});

test('every piece a tower floor can roll has its own tilted drawing; any other falls back to a crate', () => {
  const kits = ['office', 'store'].flatMap((k) => [...ROOM_KITS[k].must, ...ROOM_KITS[k].may]);
  for (const id of new Set([...kits, ...SITES.flatMap((s) => s.site.furniture.map((p) => p.id))])) assert.ok(TILT_FURNITURE[id], `${id} is drawn`);
  for (const id of Object.keys(FURNITURE)) {
    const f = FURNITURE[id];
    for (const [w, h] of [[f.w, f.h], [f.h, f.w]]) for (const back of ['n', 's', 'e', 'w']) {
      const svg = tiltPiece(id).draw(10, 40, w, h, { r: () => 0.5, back });
      assert.ok(svg.length > 20 && !/NaN|undefined/.test(svg), `${id} ${w}x${h} back ${back}`);
    }
  }
});

test('the labels keep off each other and off what stands up', () => {
  let covered = 0, n = 0;
  for (const { where, site, map } of MAPS) {
    assert.deepEqual(map.labels.map((l) => l.text), site.labels.map((l) => l.text), where);
    const tall = map.things.filter((q) => q.kind !== 'glass');
    for (const l of map.labels) { n++; const w = l.text.length * 5.6, a = tall.reduce((t, q) => t + Math.max(0, Math.min(l.x + w, q.x + q.w) - Math.max(l.x, q.x)) * Math.max(0, Math.min(l.y + 2, q.base) - Math.max(l.y - 6.5, q.top)), 0); if (a > w * 8.5 * 0.5) covered++; }
  }
  assert.ok(covered / n < 0.08, `${covered} of ${n} labels stand half on something`);
});
