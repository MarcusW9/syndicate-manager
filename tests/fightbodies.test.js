// The new fight look (Save > Look; slice 2 of drafts/PLAN-fight-look.md, 2026-12-22): small people on tilted tower floors. The browser half is
// scripts/play-fight-look.mjs; here, what can be checked without one: who gets which map, everyone has a body, the file and the fading.
import { lookChoices } from '../src/ui/lookpreviews.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sitePlanSvg, canTilt, frameFight, perchBox, labelNodesOf, placeLabels, labelBox } from '../src/ui/siteplan.js';
import { SITES } from '../src/data/sites.js';
import { ENEMIES } from '../src/data/fights.js';
import { towerFloor } from '../src/core/towerfloor.js';
import { TOWERS } from '../src/data/towers.js';
import { tiltSite } from '../src/ui/tilt.js';
import { WEAR, MACHINE, bareMachine } from '../src/ui/fightwear.js';
import { fileSpots, hides, FILE_GAP } from '../src/ui/fightbodies.js';
import { streakPath, missAt } from '../src/ui/fightrounds.js';
import { HOLDS, stance, throwTo } from '../src/ui/fightacts.js';
import { figure } from '../src/ui/figure.js';

const floor = (t, lay = 4, f = 16) => towerFloor(t, f, 'server', lay);

test('a tower floor is tilted with the setting on, and today\'s map with it off', () => {
  for (const t of Object.keys(TOWERS)) {
    const site = floor(t), on = sitePlanSvg({ site, tilt: true }), off = sitePlanSvg({ site });
    assert.match(on, /siteplan--tilt/); assert.match(on, /tm-stand/);
    assert.doesNotMatch(off, /siteplan--tilt|tm-stand/);
    for (const layer of ['sp-tokens', 'sp-fx', 'fs-panes', 'fs-glass', 'sp-cmd']) assert.ok(on.includes(layer), `${t}: the stage needs ${layer}`);
  }
});

test('a place the new look does not cover keeps today\'s map, setting on or off', () => {
  const drawn = Object.entries(SITES).filter(([, site]) => canTilt(site)).map(([k]) => k).sort(); // slice 4 (2026-12-22): the Docks and Old Town are drawn, and since 2026-12-26 the other three open districts; tests/tiltstreet.test.js
  assert.deepEqual(drawn, ['basin', 'docks', 'heights', 'nightMarket', 'oldTown']);
  for (const [k, site] of Object.entries(SITES)) if (!drawn.includes(k)) assert.equal(sitePlanSvg({ site, tilt: true }), sitePlanSvg({ site }), k);
});

test('every kind of enemy that wears a uniform or is a machine has a body of its own', () => {
  for (const k of Object.keys(ENEMIES)) assert.ok(MACHINE[k] || WEAR[k] || ['collector', 'redPole', 'whiteFan'].includes(k), `${k} has nothing to wear`);
  for (const [k, m] of Object.entries(MACHINE)) assert.ok(bareMachine(m.art('foe-1-1')).length > 100, k);
  for (const [k, wear] of Object.entries(WEAR)) assert.match(figure({ id: k, name: k, age: 30, traits: [], stats: {}, gear: {}, role: 'combat', wear }, { id: k, build: 'sd', style: 'cool', kit: 'street' }), /<svg/, k);
});

test('the crew walks in file: a gap between each, back along the way they came', () => {
  const trail = [[0, 0], [30, 0], [30, 40]], spots = fileSpots(trail, 3);
  assert.deepEqual(spots[0], [30, 40]);
  assert.deepEqual(spots[1], [30, 40 - FILE_GAP]);
  assert.deepEqual(spots[2], [30, 40 - FILE_GAP * 2]);
  assert.deepEqual(fileSpots([[0, 0], [10, 0], [20, 0]], 2, 15)[1], [5, 0], 'over a corner of the trail');
});

test('out of the lift, with no trail yet, they stand apart and not in a heap', () => {
  const spots = fileSpots([[50, 50]], 4);
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) assert.ok(Math.hypot(spots[i][0] - spots[j][0], spots[i][1] - spots[j][1]) >= FILE_GAP - 0.01);
});

test('a thing fades only for someone behind it', () => {
  const desk = { x: 10, y: 20, w: 30, h: 10, top: 12, base: 30 };
  assert.ok(hides(desk, 25, 25)); // behind
  assert.ok(!hides(desk, 25, 31)); // in front
  assert.ok(!hides(desk, 80, 25)); // beside
});

test('the camera on a tilted floor takes in the heights, and the sniper\'s window whole', () => {
  for (const t of Object.keys(TOWERS)) {
    const site = floor(t), { box: area } = tiltSite(site), keep = perchBox(site, true), pts = [[180, 120], [200, 140]];
    const [x, y, w, h] = frameFight(pts, 1, 240, { keep, area, back: 1.2 });
    assert.ok(x <= keep[0] && y <= keep[1] && x + w >= keep[2] && y + h >= keep[3], `${t}: the window is in shot`);
    const near = frameFight(pts, 1, 240, { area }), far = frameFight(pts, 1, 240, { area, back: 1.2 });
    assert.ok(far[2] > near[2], 'a fifth further back');
  }
});

test('the setting is a preference on the device, off until it is asked for', () => {
  const read = (f) => readFileSync(new URL(`../src/ui/${f}.js`, import.meta.url), 'utf8');
  assert.match(read('watch'), /tilt: getPref\('fight-look'\)/);
  assert.match(read('settings'), /lookChoices\('fights'\)/);
  assert.match(lookChoices('fights'), /data-action="fight-look" data-id="old" aria-pressed="true"/, 'portraits until it is asked for'); // the buttons moved to ui/lookpreviews.js, 2026-12-27
  assert.match(lookChoices('fights'), /data-action="fight-look" data-id="new" aria-pressed="false"/);
  assert.match(read('actions'), /case 'fight-look'/);
  for (const f of ['fightbodies', 'fightrig', 'fightwear', 'tilt']) assert.doesNotMatch(read(f), /Math\.random/, f);
});

/** Just enough of a drawn map to ask it for `.a` or `.a .b`: every tag with its classes, its text and the tags round it, in drawing order. */
function drawn(markup) {
  const nodes = [], open = [];
  for (const [, shut, tag, attrs, self, text] of markup.matchAll(/<(\/?)([\w:]+)([^>]*?)(\/?)>([^<]*)/g)) {
    if (shut) { assert.equal(open.pop()?.tag, tag); continue; }
    const node = { tag, text, classes: (/class="([^"]*)"/.exec(attrs)?.[1] ?? '').split(/\s+/), up: [...open] };
    nodes.push(node);
    if (!self) open.push(node);
  }
  const is = (n, sel) => n.classes.includes(sel.slice(1));
  return { querySelectorAll: (q) => { const [last, ...round] = q.split(' ').reverse(); return nodes.filter((n) => is(n, last) && round.every((r) => n.up.some((u) => is(u, r)))); } };
}

test('each room name on a tilted floor is moved by its own place, not the next tower\'s', () => {
  let towers = 0;
  for (const t of Object.keys(TOWERS)) for (const f of [12, 23, 42]) {
    const site = floor(t, 4, f), svg = drawn(sitePlanSvg({ site, tilt: true }));
    towers += svg.querySelectorAll('.sp-nexttower__label').length;
    assert.deepEqual(labelNodesOf(svg, true).map((n) => n.text), tiltSite(site).labels.map((l) => l.text), `${t} floor ${f}`);
    const flat = drawn(sitePlanSvg({ site })); // the flat map: its labels first, then the next tower's name
    assert.deepEqual(labelNodesOf(flat).map((n) => n.text).slice(0, site.labels.length), site.labels.map((l) => l.text), `${t} floor ${f}, flat`);
  }
  assert.ok(towers > 0, 'a floor with a next tower was tried');
});

test('on a tilted floor a name with any part in frame is shown whole, and steps up or down off someone before it leaves its room', () => {
  const view = [0, 20, 200, 180], lifts = { x: 188, y: 100, text: 'LIFTS' }; // less than half of it in frame
  const box = labelBox(placeLabels([lifts], [], 240, view, true)[0]);
  assert.ok(box[0] >= view[0] && box[0] + box[2] <= view[0] + view[2]);
  assert.deepEqual(placeLabels([lifts], [], 240, view)[0], lifts, 'the flat map leaves it');
  const dining = { x: 53, y: 81, text: 'DINING ROOM' }, stood = placeLabels([dining], [[94, 81, 13]], 240, null, true)[0];
  assert.equal(stood.x, dining.x); assert.notEqual(stood.y, dining.y);
});

test('a round in the air is a streak: it leaves the gun with no tail, never reaches back past it, and ends where it lands', () => {
  const xs = (k) => [...streakPath([100, 50], [20, 50], k, 2, 26).matchAll(/[ML]([-\d.]+) /g)].map((m) => Number(m[1]));
  assert.ok(xs(0).every((x) => x <= 100 && x >= 98), 'at the gun');
  assert.equal(Math.max(...xs(0.1)), 100, 'the tail starts at the gun');
  const half = xs(0.5); assert.equal(Math.max(...half) - Math.min(...half), 28, 'the tail is short: nothing is left drawn behind it');
  assert.equal(Math.min(...xs(1)), 20, 'and it stops at the body');
});

test('a round that misses never ends in the body: it strikes their cover, the street by their feet, or goes past and on', () => {
  const a = [20, 50], b = [100, 50];
  for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) for (const cover of [null, [91, 52]]) {
    const { p, on } = missAt(a, b, [i / 10, j / 10], cover);
    assert.ok(Math.hypot(p[0] - b[0], p[1] - b[1]) > 5, `${i} ${j} ${on}: ${p}`);
    if (on === 'cover') assert.ok(cover && Math.hypot(p[0] - cover[0], p[1] - cover[1]) < 5, 'on the cover they have');
    if (!on) assert.ok(p[0] > b[0] + 30, 'well past them');
  }
});

test('every status an enemy can wear changes how the small person stands, and the worst of several is the one seen', () => {
  const src = readFileSync(new URL('../src/ui/fightstage.js', import.meta.url), 'utf8'), block = src.slice(src.indexOf('const STATUS_LOOK = {'), src.indexOf('function addStatus'));
  const worn = [...block.matchAll(/class: 'fs-st fs-st--(\w+)/g)].map((m) => m[1]);
  assert.ok(worn.length >= 9);
  for (const q of worn) if (!['frozen', 'shorted'].includes(q)) assert.ok(HOLDS[q], `${q} has a stance`); // ice holds them still; only a machine is shorted
  for (const [q, f] of Object.entries(HOLDS)) for (const T of [0, 0.4, 1.3, 7]) for (const [c, v] of Object.entries(f(T))) assert.ok(Number.isFinite(v) && Math.abs(v) < 200, `${q} ${c}`);
  assert.deepEqual(stance(new Set(['marked', 'burning']), 1), HOLDS.burning(1));
  assert.equal(stance(new Set(), 1), null);
});

test('nobody is thrown into anything solid', () => {
  const wall = { x: 60, y: 0, w: 10, h: 100 };
  assert.deepEqual(throwTo([20, 50], 1, 0, 12), [12, 0], 'open ground');
  assert.ok(throwTo([45, 50], 1, 0, 16, [wall])[0] <= 12.01, 'short of the wall');
  assert.deepEqual(throwTo([58, 50], 1, 0, 12, [wall]), [0, 0], 'up against it');
  assert.deepEqual(throwTo([58, 50], -1, 0, 12, [wall]), [-12, 0], 'and away from it');
  assert.ok(Math.abs(throwTo([20, 50], 0, 1, 10)[1] - 4.5) < 1e-9, 'less down the screen than across');
});
