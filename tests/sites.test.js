// Site plans (PLAN-CORE-LOOP.md, slice 4): every district has one, and each is well formed: on the
// map, routes that join zone to zone, 3:2 camera views that show their zone, and sight lines that
// keep the rule (the rifle can't see into the target; the drone sees everywhere). Run with: npm test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { SITES, PLOTS, MAPS, mapsFor, allSites, pickSite, targetsFor } from '../src/data/sites.js';
import { ROOFTOPS } from '../src/data/rooftops.js';
import { MISSIONS } from '../src/data/missions.js';
import { DISTRICTS } from '../src/data/districts.js';
import { ZONES, INCIDENTS } from '../src/data/incidents.js';
import { DISTRICT_INCIDENTS } from '../src/data/districtIncidents.js';
import { incidentIn } from '../src/core/incidents.js';
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer } from '../src/core/jobs.js';

const W = 360;
const H = 240;
const onMap = ([x, y]) => x >= 0 && x <= W && y >= 0 && y <= H;
/** Point in polygon (ray casting). */
function inside([x, y], poly) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]; const [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}
const inBox = ([x, y], [bx, by, bw, bh]) => x >= bx && x <= bx + bw && y >= by && y <= by + bh;

test('every district has a site plan, and there is a generic one for anywhere else', () => {
  for (const key of Object.keys(DISTRICTS)) assert.ok(SITES[key], `${key} has a site`);
  assert.ok(SITES.generic);
});

// Every base site and every variant is held to the same rules.
for (const { key: district, variant, site } of allSites()) {
  const key = variant === 'base' ? district : `${district}/${variant}`;
  test(`${key}: on the map, and the route walks van → in → inside → target → back to the van`, () => {
    const { paths, points } = site;
    for (const zone of ['in', 'inside', 'target', 'out']) {
      assert.ok(paths[zone]?.length >= 2, `${zone} path`);
      for (const p of paths[zone]) assert.ok(onMap(p), `${zone}: ${p} on the map`);
    }
    assert.deepEqual(paths.in[0], points.van, 'starts at the van');
    assert.deepEqual(paths.inside[0], paths.in.at(-1), 'inside starts where the way in ends');
    assert.deepEqual(paths.target[0], paths.inside.at(-1), 'the target starts where inside ends');
    assert.deepEqual(paths.target.at(-1), points.target, 'ends at the target');
    assert.deepEqual(paths.out[0], points.target, 'the way out starts at the target');
    assert.deepEqual(paths.out.at(-1), points.van, 'and ends at the van');
    for (const p of Object.values(points)) assert.ok(onMap(p));
    for (const s of site.shapes) {
      const box = s.t === 'rect' ? [s.x, s.y, s.x + s.w, s.y + s.h] : s.t === 'line' ? [s.x1, s.y1, s.x2, s.y2] : null;
      if (box) assert.ok(box.every((v, i) => v >= 0 && v <= (i % 2 ? H : W)), `${s.cls} on the map`);
    }
    for (const l of site.labels) assert.ok(onMap([l.x, l.y]) && l.x + l.text.length * 5 <= W, `label ${l.text} fits`);
    assert.equal(site.labels.filter((l) => l.hi).length, 1, 'one target label');
  });

  test(`${key}: every zone has a guard post, on the map and in the zone's camera view`, () => {
    for (const zone of ['in', 'inside', 'target']) {
      const p = site.posts?.[zone];
      assert.ok(p && onMap(p), `${zone} post`);
      assert.ok(inBox(p, site.views[zone]), `${zone} post in view`);
    }
  });

  test(`${key}: camera views are 3:2, on the map, and show their zone`, () => {
    for (const zone of ['in', 'inside', 'target']) {
      const [x, y, w, h] = site.views[zone];
      assert.ok(Math.abs(w / h - 1.5) < 0.02, `${zone} view is 3:2 (${w}x${h})`);
      assert.ok(x >= 0 && y >= 0 && x + w <= W + 1 && y + h <= H + 1, `${zone} view on the map`);
      for (const p of site.paths[zone]) assert.ok(inBox(p, site.views[zone]), `${zone} view shows ${p}`);
    }
  });

  test(`${key}: the rifle sees the open ground but not the target; the drone sees everywhere`, () => {
    const { rifle, drone } = site.sight;
    assert.equal(ZONES.target.open, false, 'the target is the closed zone');
    assert.ok(!inside(site.points.target, rifle), 'the rifle cannot see the target');
    assert.ok(inside(site.paths.inside.at(-1), rifle), 'the rifle sees the end of the inside walk');
    for (const p of [site.paths.in.at(-1), ...site.paths.inside, site.points.target]) assert.ok(inside(p, drone), `the drone sees ${p}`);
  });
}

// --- incident text per district (writing task 11) ----------------------------------------------

const LINES = ['text', 'hOk', 'ok', 'hBad', 'bad', 'comp'];

test('district incident lines only replace words, for known incidents, and keep {op} where the generic has it', () => {
  for (const key of Object.keys(DISTRICTS)) assert.ok(DISTRICT_INCIDENTS[key], `${key} has a slot`);
  for (const [district, lines] of Object.entries(DISTRICT_INCIDENTS)) {
    for (const [id, local] of Object.entries(lines)) {
      const base = INCIDENTS[id];
      assert.ok(base, `${district}: ${id} is an incident`);
      for (const [k, v] of Object.entries(local)) {
        assert.ok(LINES.includes(k), `${district}.${id}: only lines change, not ${k}`);
        if (k === 'comp') assert.ok(base.danger, `${district}.${id}: comp only on danger incidents`);
        if (base[k]?.includes('{op}')) assert.ok(v.includes('{op}'), `${district}.${id}.${k} keeps {op}`);
      }
    }
  }
});

test('every district has every incident written out, every line', () => {
  for (const district of Object.keys(DISTRICTS)) {
    for (const [id, base] of Object.entries(INCIDENTS)) {
      const local = DISTRICT_INCIDENTS[district][id];
      assert.ok(local, `${district}: ${id} is written`);
      for (const k of LINES) if (base[k]) assert.ok(local[k], `${district}.${id}.${k} is written`);
    }
  }
});

test('a district\'s own incident lines are used on its jobs, and the generic ones everywhere else', () => {
  assert.equal(incidentIn('lock', 'docks').text, DISTRICT_INCIDENTS.docks.lock.text);
  assert.equal(incidentIn('lock', 'docks').stats, INCIDENTS.lock.stats, 'the rules stay');
  assert.equal(incidentIn('lock', 'nightMarket').text, DISTRICT_INCIDENTS.nightMarket.lock.text);
  assert.equal(incidentIn('lock', 'nowhere').text, INCIDENTS.lock.text);
  let seen = 0;
  for (let seed = 1; seed <= 60 && !seen; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' });
    s.jobs = []; addOffer(s, 'container409');
    s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 2).map((o) => o.id), 'stealth');
    while (M.currentStep(s.activeMission)?.type !== 'incident') s = M.currentStep(s.activeMission).type === 'zone' ? M.enterZone(s) : M.revealBeat(s);
    if (M.currentStep(s.activeMission).id !== 'lock') continue;
    s = M.runIncident(s);
    assert.equal(s.activeMission.events.find((e) => e.incident).text, DISTRICT_INCIDENTS.docks.lock.text);
    seen += 1;
  }
  assert.equal(seen, 1, 'found a Docks job that starts with a lock');
});

// --- plots and parts (DESIGN.md, 2026-10-29) --------------------------------------------------

/** The rects a shape covers (a row is n rects). */
function rectsOf(sh) {
  if (sh.t === 'rect') return [[sh.x, sh.y, sh.w, sh.h]];
  if (sh.t !== 'row') return [];
  return Array.from({ length: sh.n }, (_, i) => i).filter((i) => !sh.skip?.includes(i))
    .map((i) => (sh.axis === 'y' ? [sh.x, sh.y + i * sh.step, sh.w, sh.h] : [sh.x + i * sh.step, sh.y, sh.w, sh.h]));
}
/** Does the segment a-b pass through the rect (shrunk by 1, so brushing an edge is fine)? */
function crosses([ax, ay], [bx, by], [x, y, w, h]) {
  const [x0, y0, x1, y1] = [x + 1, y + 1, x + w - 1, y + h - 1];
  for (let k = 0; k <= 40; k++) {
    const px = ax + ((bx - ax) * k) / 40; const py = ay + ((by - ay) * k) / 40;
    if (px > x0 && px < x1 && py > y0 && py < y1) return true;
  }
  return false;
}

for (const [district, plot] of Object.entries(PLOTS)) {
  test(`${district}: every way in reaches the hub, every target starts there, and no route crosses any cover`, () => {
    for (const a of plot.approaches) {
      assert.deepEqual(a.in[0], a.van, `${a.id}: starts at the van`);
      assert.deepEqual(a.inside.at(-1), plot.hub, `${a.id}: ends at the hub`);
    }
    for (const t of plot.targets) assert.deepEqual(t.path[0], plot.hub, `${t.id}: starts at the hub`);
    const routes = [...plot.approaches.flatMap((a) => [a.in, a.inside].map((p) => [a.id, p])), ...plot.targets.map((t) => [t.id, t.path])];
    const solid = [...plot.covers.flatMap((c) => c.shapes.flatMap(rectsOf).map((r) => [c.id, r])), ...plot.approaches.flatMap((a) => a.shapes.filter((sh) => sh.cls === 'sp-cover').flatMap(rectsOf).map((r) => [a.id, r]))];
    for (const [who, path] of routes) {
      for (let i = 1; i < path.length; i++) for (const [cover, r] of solid) assert.ok(!crosses(path[i - 1], path[i], r), `${who}'s route ${path[i - 1]}→${path[i]} crosses ${cover} at ${r}`);
    }
    // A target's building stands clear of every cover and every way in.
    for (const t of plot.targets) {
      const walls = t.shapes.filter((sh) => sh.cls === 'sp-building').flatMap(rectsOf);
      for (const w of walls) {
        for (const [cover, r] of solid) assert.ok(!(r[0] < w[0] + w[2] && w[0] < r[0] + r[2] && r[1] < w[1] + w[3] && w[1] < r[1] + r[3]), `${t.id}'s building overlaps ${cover}`);
        for (const a of plot.approaches) for (const p of [...a.in, ...a.inside]) assert.ok(!crosses(p, p, w), `${a.id} walks through ${t.id}'s building`);
      }
    }
  });
}

test('a job\'s own target is always its place; every other job in the district gets the usual ones', () => {
  for (const [district, plot] of Object.entries(PLOTS)) {
    for (const t of plot.targets.filter((x) => x.jobs)) {
      for (const job of t.jobs) {
        const m = MISSIONS.find((x) => x.id === job);
        assert.ok(m, `${t.id}: ${job} is a real job`);
        assert.equal(m.district, district, `${t.id}: ${job} is a ${district} job`);
        const own = [t.id, ...plot.targets.filter((x) => x.also?.[job]).map((x) => x.id)]; // its own, and the ones it can end at too
        for (let n = 1; n <= 30; n++) assert.ok(own.includes(pickSite(district, `job-${n}${plot.since ? mapsFor(district) : ''}`, job).parts.target), `${job} always gets ${own}`);
      }
    }
    for (const m of MISSIONS.filter((x) => x.district === district && !ROOFTOPS.some((r) => r.jobs.includes(x.id)) && !plot.targets.some((t) => t.jobs?.includes(x.id)))) {
      for (const [letter, batch] of plot.since ? [[mapsFor(district), Infinity]] : [['', 1], [mapsFor(district), Infinity]]) { // old work and new: new work may have a place of its own (`also`)
        const usual = new Set(targetsFor(plot, m.id, batch).map((t) => t.id));
        for (let n = 1; n <= 30; n++) assert.ok(usual.has(pickSite(district, `job-${n}${letter}`, m.id).parts.target), `${m.id} gets a usual target`);
      }
    }
  }
});

test('job ids give stable places and the new map parts all come up', () => {
  for (const district of ['docks', 'oldTown', 'heights', 'basin']) {
    const seen = { approach: new Set(), cover: new Set(), target: new Set() };
    for (let n = 1; n <= 90; n++) {
      const site = pickSite(district, `job-${n}${MAPS}`);
      assert.deepEqual(pickSite(district, `job-${n}${MAPS}`), site, 'stable');
      for (const part of Object.keys(seen)) seen[part].add(site.parts[part]);
    }
    assert.equal(seen.approach.size, PLOTS[district].approaches.length, `${district}: every way in comes up`);
    assert.equal(seen.cover.size, PLOTS[district].covers.length, `${district}: every cover comes up`);
    assert.equal(seen.target.size, targetsFor(PLOTS[district], null).length, `${district}: every usual target comes up`);
  }
  assert.equal(pickSite('nowhere', 'job-3'), SITES.generic);
});

// --- more maps for new work (2026-12-25) --------------------------------------------------------

// What every job and journey id from before the 2026-12-25 parts drew, taken from the code as it was: 150 jobs, a stop each, and 150 journeys' five fights.
const BEFORE = {
  docks: 'f6068e30d20d1e3a',
  oldTown: '00e3cbf9688e6a42',
  nightMarket: '83460fc477609782',
  heights: 'aefe7e576de4f208',
  basin: 'bad8ebf7fb7ce6a6',
};
// The Night Market has said which district it is since 2026-12-26 (`look`, for ui/tiltDistricts.js). That is a name, not a place: without it, its maps
// are the ones these prints were taken from.
const mapOf = (site) => JSON.stringify(site.look === 'nightMarket' ? { ...site, look: undefined } : site);
test('work already on offer, or under way, keeps the map it had before the new parts', () => {
  for (const [d, was] of Object.entries(BEFORE)) {
    const h = createHash('sha256');
    for (let n = 1; n <= 150; n++) {
      h.update(mapOf(pickSite(d, `job-${n}`))); h.update(mapOf(pickSite(d, `job-${n}:stop2`)));
      for (let i = 1; i <= 5; i++) h.update(mapOf(pickSite(d, `x${n}-${i}`, `exp:${d}`)));
    }
    assert.equal(h.digest('hex').slice(0, 16), was, `${d}: an old id's map moved (a new part needs \`added\`, and a new letter in MAPS)`);
  }
});

// The same for work offered on 2026-12-25, whose ids carry the letter b: taken from the code before the Docks' third batch, with
// only that day's reworded labels and descriptions put in (the layouts are the same).
const BEFORE_C = {
  docks: '6ef75edc4b00d281',
  oldTown: '0fae70ccadc0c33e',
  nightMarket: '3fb76f1b8425e571',
  heights: 'b7932a685cb670e9',
  basin: 'fee291f657643826',
};
test('work offered with the letter b keeps its map too', () => {
  for (const [d, was] of Object.entries(BEFORE_C)) {
    const h = createHash('sha256');
    for (let n = 1; n <= 150; n++) {
      h.update(mapOf(pickSite(d, `job-${n}b`))); h.update(mapOf(pickSite(d, `job-${n}b:stop2`)));
      for (let i = 1; i <= 5; i++) h.update(mapOf(pickSite(d, `x${n}b-${i}`, `exp:${d}`)));
    }
    assert.equal(h.digest('hex').slice(0, 16), was, `${d}: a b id's map moved`);
  }
});

// And for work offered from 2026-12-26 to 27 (the letter c), taken from the code before the Silt was drawn as parts: its one map stays the one map it had.
const BEFORE_D = {
  docks: 'd108283143f657ae',
  oldTown: '99bae0e5f4df223b',
  nightMarket: '27cb861f0c28bb0b',
  heights: '0c3ccef4aa373fa0',
  basin: '8d44964dd9494391',
  silt: '8d392a965e342b5a',
};
test('work offered with the letter c keeps its map, and in the Silt so does all work from before the letter d', () => {
  for (const [d, was] of Object.entries(BEFORE_D)) for (const letter of d === 'silt' ? ['', 'b', 'c'] : ['c']) {
    const h = createHash('sha256');
    for (let n = 1; n <= 150; n++) {
      h.update(mapOf(pickSite(d, `job-${n}${letter}`))); h.update(mapOf(pickSite(d, `job-${n}${letter}:stop2`)));
      for (let i = 1; i <= 5; i++) h.update(mapOf(pickSite(d, `x${n}${letter}-${i}`, `exp:${d}`)));
    }
    assert.equal(h.digest('hex').slice(0, 16), was, `${d}: a ${letter || 'bare'} id's map moved`);
  }
});

test('only Silt and Night Market work has a letter of its own: every other district keeps the ids it had, and the rolls seeded by them', () => {
  for (const d of [...Object.keys(PLOTS), 'nowhere', undefined]) assert.equal(mapsFor(d), { silt: 'e', nightMarket: 'd' }[d] ?? 'c', d);
  assert.equal(mapsFor('silt', { lead: true }), 'd'); assert.equal(mapsFor('docks', { lead: true }), 'c');
});

test('each Silt job ends at its own places, by every way in and past every kind of cover; the d jobs keep the one they had', () => {
  const FILTERS = 'above_the_waterline', all = ['pump-house', 'battery-shed', 'high-water-kitchen'];
  for (const [job, letter, ends] of [[FILTERS, 'e', all], [FILTERS, 'd', ['pump-house']], ['before_the_survey', 'e', ['survey-pad']], ['before_the_survey', 'd', ['survey-pad']]]) {
    const seen = {}; for (let n = 1; n <= 600; n++) { const { parts } = pickSite('silt', `job-${n}${letter}`, job); (seen[parts.target] ??= new Set()).add(`${parts.approach}+${parts.cover}`); }
    assert.deepEqual(Object.keys(seen).sort(), [...ends].sort(), `${job} ${letter}`);
    for (const [t, ways] of Object.entries(seen)) assert.equal(ways.size, 9, `${job} ${letter} ${t}`);
  }
});

test('Counterfeit Chrome, a raid on a back-alley clinic, ends at the clinic when it is new; older offers keep the place they had (2026-12-30)', () => {
  const ends = (letter, job) => new Set(Array.from({ length: 200 }, (_, n) => pickSite('nightMarket', `job-${n}${letter}`, job).parts.target));
  assert.deepEqual([...ends('d', 'chrome')], ['chrome-clinic']);
  for (const letter of ['', 'b', 'c']) for (const job of ['chrome', 'casino']) assert.ok(!ends(letter, job).has('chrome-clinic'), `${job} ${letter}`);
  assert.equal(ends('d', 'casino').size, 4, 'any other job there may end at any of the four usual places');
});

test('new work gets every layout of its district, none of them much more than the rest', () => {
  for (const [d, plot] of Object.entries(PLOTS)) {
    const all = plot.approaches.length * plot.covers.length * targetsFor(plot, null).length, seen = {}, N = all * 60;
    for (let n = 1; n <= N; n++) { const v = Object.values(pickSite(d, `job-${n}${mapsFor(d)}`).parts).join('+'); seen[v] = (seen[v] ?? 0) + 1; }
    assert.equal(Object.keys(seen).length, all, `${d}: every layout comes up`);
    assert.ok(Math.max(...Object.values(seen)) < 60 * 1.7, `${d}: ${JSON.stringify(seen)}`);
    assert.ok(all >= ({ docks: 72, oldTown: 36, nightMarket: 36 }[d] ?? 0), `${d} has ${all} layouts`);
  }
});

test('a new offer and a new journey ask for the new maps', async () => {
  const { planFights } = await import('../src/core/expeditions.js');
  const s = createNewGame({ seed: 5, startCrew: 'fresh' }); addOffer(s, 'warehouse');
  assert.match(s.jobs.at(-1).id, new RegExp(`^job-\\d+${MAPS}$`));
  for (const f of planFights(s, { id: 'x1', goal: 'weapon', district: 'docks' })) assert.match(f.key, new RegExp(`^x1${MAPS}-`));
});
