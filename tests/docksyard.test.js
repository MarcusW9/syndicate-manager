// The Docks crates joined into long containers (2026-12-22, the fight look slice 3; data/sites.js DOCKS): the yard's containers are whole
// pieces, the ways through stay open, nobody's place is inside one, and a fight saved halfway on the old crates still loads and finishes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allSites, PLOTS } from '../src/data/sites.js';
import { siteRects, COVER } from '../src/core/fightspots.js';
import { stageSpots, stageNeed } from '../src/core/fightmap.js';
import { gridSite } from '../src/ui/route.js';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { autoStep } from '../src/core/autorun.js';
import { makeItem } from '../src/core/gear.js';
import { useYard } from '../scripts/sim-docks-crates.mjs';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => { store.set(k, String(v)); }, removeItem: (k) => { store.delete(k); } };
const { saveGame, loadGame } = await import('../src/save/save.js');

const YARDS = allSites().filter((x) => x.key === 'docks');
const covers = (site) => siteRects(site).filter((r) => COVER.has(r.cls));
const inside = (p, r, by = 0) => p[0] > r.x - by && p[0] < r.x + r.w + by && p[1] > r.y - by && p[1] < r.y + r.h + by;

test('the yard has no rows of small crates left', () => {
  for (const p of [...PLOTS.docks.covers, ...PLOTS.docks.targets]) assert.ok(!p.shapes.some((s) => s.t === 'row' && s.cls === 'sp-cover'), p.id);
});

test('every way through the yard stays clear of the containers, as placed and as drawn', () => {
  for (const { variant, site } of YARDS) {
    const rects = siteRects(site).filter((r) => r.cls === 'sp-cover');
    for (const paths of [site.paths, gridSite(site).paths]) for (const zone of ['in', 'inside', 'target', 'out']) {
      for (let i = 1; i < paths[zone].length; i++) {
        const [a, b] = [paths[zone][i - 1], paths[zone][i]];
        for (let t = 0; t <= 100; t++) {
          const p = [a[0] + ((b[0] - a[0]) * t) / 100, a[1] + ((b[1] - a[1]) * t) / 100];
          assert.ok(!rects.some((r) => inside(p, r)), `${variant} ${zone}: ${p} is inside a container`);
        }
      }
    }
  }
});

test('nobody\'s place is inside a container: both sides, the ways in, the van, the rifle\'s perch', () => {
  for (const { variant, site } of YARDS) for (const zone of ['in', 'inside', 'target']) for (const crew of [2, 3, 4]) {
    const s = stageSpots(site, zone, stageNeed(crew));
    for (const at of [...s.crew.map((x) => x.at), ...s.guards.map((x) => x.at), ...s.entrances, s.van, s.perch]) assert.ok(!covers(site).some((r) => inside(at, r)), `${variant} ${zone}: ${at}`);
    assert.ok([...s.crew, ...s.guards].some((x) => x.cover !== 'open'), `${variant} ${zone}: some cover`);
    assert.ok(s.crew.some((x) => x.cover !== 'open'), `${variant} ${zone}: the crew have cover`);
  }
});

test('a fight saved halfway through on the old crates loads and finishes on the new ones', () => {
  let moved = 0;
  try {
    for (const job of ['warehouse', 'container409', 'cable', 'protection']) for (let seed = 1; seed <= 6; seed++) {
      useYard(true);
      const s = createNewGame({ seed, startCrew: 'fresh' });
      s.jobs = []; addOffer(s, job); s.jobs[0].id = `old-${job}-${seed}`;
      const crew = s.crew.slice(0, templateById(job).crewSize);
      crew[0].gear = { ...(crew[0].gear ?? {}), weapon: makeItem(s, 'shotgun', 'standard') }; // the weapon that reads where people stand
      let st = M.startMission(s, s.jobs[0].id, crew.map((o) => o.id), 'loud', { callIn: 'never', orders: 'steady' });
      for (let g = 0; g < 60 && !st.activeMission.done && !(st.activeMission.battle?.round >= 1); g++) st = autoStep(st, { force: true });
      const b = st.activeMission.battle;
      if (!b?.spots) continue;
      const was = JSON.parse(JSON.stringify(b.spots));
      saveGame(st);
      useYard(false);
      let back = loadGame();
      assert.equal(back.version, SAVE_VERSION);
      assert.deepEqual(back.activeMission.battle.spots, was, 'they stand where they stood');
      for (let g = 0; g < 400 && !back.activeMission.done; g++) { const n = autoStep(back, { force: true }); if (n === back) break; back = n; }
      assert.ok(back.activeMission.done, `${job} ${seed}: the run finishes`);
      moved++;
    }
  } finally { useYard(false); }
  assert.ok(moved >= 12, `enough fights were under way (${moved})`);
});
