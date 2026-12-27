// The city's ground plan (ui/cityAreas.js, 2026-12-27) and what is built on it: every area's entry holds up, and adding one
// takes only its entry. Drawing on the canvas itself is checked by eye (scripts/capture-city-map.mjs).

import test from 'node:test';
import assert from 'node:assert/strict';
import { AREAS, STYLES, boundsOf, wholeView, inside, edgeDist } from '../src/ui/cityAreas.js';
import { buildingsOf, mainland, paintCity, paintArea, worldBox, LANDMARK_KEYS } from '../src/ui/cityModel.js';
import { FULL_VIEW, MAP_DISTRICTS, cityMapInner } from '../src/ui/citymap.js';
import { DISTRICT_CARDS } from '../src/data/city.js';
import { NAMES } from '../src/config/names.js';

const nameOf = (k) => NAMES.districts[k] ?? NAMES.lockedDistricts[k];

const PHONE = 308 / FULL_VIEW[2]; // pixels per unit on a 390px phone
const area = (P) => Math.abs(P.reduce((n, a, i) => { const b = P[(i + 1) % P.length]; return n + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;

/** What is wrong with a ground plan, in words; [] when it holds up. */
function faults(areas) {
  const out = [];
  for (const [k, a] of Object.entries(areas)) {
    if (!STYLES[a.style]) { out.push(`${k}: no style "${a.style}"`); continue; }
    if (!/^#[0-9a-f]{6}$/.test(a.tint)) out.push(`${k}: tint`);
    if (!inside(a.plate, a.pts)) out.push(`${k}: its label sits outside it`);
    const b = boundsOf([a]);
    if (Math.min(b.x1 - b.x0, b.y1 - b.y0) * PHONE < 40) out.push(`${k}: too small to tap on a phone`); // its label is a 44px target too
    if (area(a.pts) < 1500) out.push(`${k}: too small`);
    if (buildingsOf(k, a).length < 8 && !LANDMARK_KEYS.includes(k)) out.push(`${k}: hardly any buildings`);
    for (const [j, o] of Object.entries(areas)) {
      if (j <= k) continue;
      for (let x = b.x0; x <= b.x1; x += 2) for (let y = b.y0; y <= b.y1; y += 2) if (inside([x, y], a.pts) && inside([x, y], o.pts) && edgeDist([x, y], a.pts) > 1 && edgeDist([x, y], o.pts) > 1) { out.push(`${k} overlaps ${j} near ${x}, ${y}`); x = Infinity; break; }
    }
  }
  return out;
}

/** A canvas that only counts what is drawn, and refuses a number that is not one. */
function fakeCanvas() {
  let calls = 0;
  const g = new Proxy({}, { get: (t, p) => t[p] ?? ((...a) => { calls += 1; for (const n of a) if (typeof n === 'number') assert.ok(Number.isFinite(n), `${String(p)} got ${n}`); return { addColorStop() {} }; }), set: (t, p, v) => { t[p] = v; return true; } });
  return { g, calls: () => calls };
}

test('every area on the map holds up: a known style, a label inside it, big enough to tap, no overlap, built on', () => {
  assert.deepEqual(faults(AREAS), []);
  assert.deepEqual([...MAP_DISTRICTS].sort(), Object.keys(DISTRICT_CARDS).sort(), 'every district card is on the map, and nothing else');
  for (const k of MAP_DISTRICTS) assert.ok(nameOf(k), `${k} has a name`);
  for (const k of LANDMARK_KEYS) assert.ok(AREAS[k], `landmark ${k} has an area`);
});

test('the buildings keep off an area\'s edges and landmarks, and are the same every time', () => {
  for (const [k, a] of Object.entries(AREAS)) {
    const list = buildingsOf(k, a);
    for (const b of list) for (const p of b.q) {
      assert.ok(inside(p, a.pts), `${k}: a building over the edge`);
      for (const z of a.clear ?? []) if (z.box) assert.ok(Math.abs(p[0] - z.at[0]) >= z.r[0] || Math.abs(p[1] - z.at[1]) >= z.r[1], `${k}: a building on its landmark`);
    }
    assert.deepEqual(buildingsOf(k, a), list, k);
  }
});

test('the labels do not cover each other on a phone, with a second line on every open district', () => {
  const box = (k) => { // 12px capitals, about 8.6px each, and the padding; 34px tall with a second line
    const name = nameOf(k).replace(/^The /, '').length * 8.6 + 16, [x, y] = AREAS[k].plate;
    return [x * PHONE - name / 2, y * PHONE - 17, x * PHONE + name / 2, y * PHONE + 17];
  };
  const open = MAP_DISTRICTS.filter((k) => !DISTRICT_CARDS[k].locked);
  for (const a of open) for (const b of open) if (a < b) {
    const p = box(a), q = box(b);
    assert.ok(p[2] <= q[0] || q[2] <= p[0] || p[3] <= q[1] || q[3] <= p[1], `${a} and ${b}`);
  }
});

test('adding areas takes only their entries: the map grows to hold them and nobody else\'s streets change', () => {
  const more = {
    ...AREAS,
    isle: { style: 'market', tint: '#5fe0a5', plate: [52, 48], pts: [[10, 38], [40, 14], [84, 18], [100, 46], [78, 84], [30, 86], [8, 66]] },
    south: { style: 'tenements', tint: '#5fa8ff', plate: [180, 446], mainland: true, pts: [[4, 404], [210, 404], [358, 404], [358, 486], [4, 486]] },
    north: { style: 'flats', tint: '#e07ad0', plate: [180, -40], pts: [[120, -70], [250, -66], [262, -30], [200, -10], [110, -20]] },
  };
  assert.deepEqual(faults(more), []);
  const [x, y, w, h] = wholeView(more), was = wholeView();
  assert.deepEqual(was, FULL_VIEW);
  assert.equal(w, was[2], 'no wider, so nothing gets smaller on a phone');
  assert.ok(h > was[3] + 140, 'taller');
  for (const a of Object.values(more)) for (const p of a.pts) assert.ok(p[0] >= x && p[0] <= x + w && p[1] >= y && p[1] <= y + h, 'all of it in view');
  for (const k of Object.keys(AREAS)) assert.deepEqual(buildingsOf(k, more[k]), buildingsOf(k, AREAS[k]), k);
  const W = { x: x - 60, y, w: w + 120, h }, land = mainland(more, W);
  assert.ok(Math.max(...land.map((p) => p[1])) >= 486, 'the mainland goes on past the new area');
  const drawn = fakeCanvas(); paintCity(drawn.g, W, { isle: { turf: '#ff3d5f' }, south: {} }, more);
  const one = fakeCanvas(); paintArea(one.g, 'isle', {}, more); // no landmark, no gang: still drawn
  assert.ok(drawn.calls() > 5000 && one.calls() > 300);
  // And the check above has teeth: a bad entry is named.
  assert.match(faults({ ...AREAS, bad: { ...more.isle, plate: [300, 300] } }).join(), /bad: its label sits outside it/);
  assert.match(faults({ ...AREAS, bad: { ...more.isle, pts: AREAS.basin.pts, plate: [170, 113] } }).join(), /overlaps/);
});

test('the picture reaches the frame\'s edges at any shape, and stands behind the taps', () => {
  for (const ar of [0.6, FULL_VIEW[2] / FULL_VIEW[3], 1.2, 1.9, 2.6]) {
    const W = worldBox(ar), [, , w, h] = FULL_VIEW, need = ar > w / h ? [h * ar, h] : [w, w / ar];
    assert.ok(W.w >= need[0] - 0.01 && W.h >= need[1] - 0.01, `at ${ar}`);
  }
  const html = cityMapInner([{ key: 'docks', name: 'd', label: 'd', turf: '#ff3d5f', jobs: 0, crews: [], selected: true }], (t) => t);
  assert.ok(html.indexOf('cm-model') < html.indexOf('<svg') && html.indexOf('<svg') < html.indexOf('cm-label'), 'picture, taps, labels');
  assert.match(html, /class="cm-model" aria-hidden="true" data-picked="docks"/);
});
