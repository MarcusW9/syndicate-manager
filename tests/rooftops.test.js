// Rooftop maps (2026-12-23; data/rooftops.js): two roofs with a drop between. The jobs whose text is on a roof are fought there, every fight
// keeps to one roof, and nobody is ever placed on the drop, moved over it, or walked over it but by the planks and the pipe bridge.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allSites, pickSite, PLOTS, SITES } from '../src/data/sites.js';
import { ROOFTOP, ROOF_TONES } from '../src/data/rooftops.js';
import { MISSIONS } from '../src/data/missions.js';
import { BATTLE } from '../src/data/battle.js';
import { siteRects, COVER, BLOCK } from '../src/core/fightspots.js';
import { stageSpots, stageNeed, layoutFight } from '../src/core/fightmap.js';
import { gridSite } from '../src/ui/route.js';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { autoStep } from '../src/core/autorun.js';
import { makeItem } from '../src/core/gear.js';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const ROOFS = allSites().filter((x) => x.site.look === 'rooftop');
const inside = (p, r, by = 0) => p[0] > r.x - by && p[0] < r.x + r.w + by && p[1] > r.y - by && p[1] < r.y + r.h + by;
const drops = (site) => siteRects(site).filter((r) => r.cls === 'sp-drop');
const along = (a, b) => Array.from({ length: 101 }, (_, t) => [a[0] + ((b[0] - a[0]) * t) / 100, a[1] + ((b[1] - a[1]) * t) / 100]);
const on = (p, g) => p[0] >= g.x && p[0] <= g.x + g.w && p[1] >= g.y && p[1] <= g.y + g.h;

test('its jobs are always up there, on every layout in turn, and every other job in the district keeps the streets', () => {
  assert.equal(ROOFS.length, 8);
  for (const id of ROOFTOP.jobs) {
    const seen = new Set();
    for (let n = 1; n <= 60; n++) { const s = pickSite('oldTown', `job-${n}`, id); assert.equal(s.look, 'rooftop'); assert.deepEqual(pickSite('oldTown', `job-${n}`, id), s); seen.add(`${s.parts.approach}+${s.parts.cover}`); assert.ok(ROOFTOP.targets.find((t) => t.id === s.parts.target).jobs.includes(id)); }
    assert.equal(seen.size, 4, id); assert.equal(MISSIONS.find((m) => m.id === id).district, 'oldTown');
  }
  for (const m of MISSIONS.filter((x) => x.district === 'oldTown' && !ROOFTOP.jobs.includes(x.id))) assert.equal(pickSite('oldTown', 'job-7', m.id).look, PLOTS.oldTown.look, m.id);
  assert.ok(BATTLE.spotsIn.includes('oldTown'));
});

test('the drop is solid to the rules, and every piece of cover is one of the roof\'s own', () => {
  assert.ok(BLOCK.has('sp-drop') && !COVER.has('sp-drop'));
  const tones = new Set(Object.values(ROOF_TONES));
  for (const { variant, site } of ROOFS) for (const s of site.shapes.filter((x) => x.cls === 'sp-cover')) assert.ok(tones.has(s.fill), `${variant}: ${s.x},${s.y}`);
});

test('the walk crosses the drop by the planks or the pipe bridge and never comes through cover, as placed and as drawn', () => {
  for (const { variant, site } of ROOFS) {
    const solid = siteRects(site).filter((r) => BLOCK.has(r.cls));
    for (const paths of [site.paths, gridSite(site).paths]) for (const zone of ['in', 'inside', 'target', 'out']) for (let i = 1; i < paths[zone].length; i++) {
      for (const p of along(paths[zone][i - 1], paths[zone][i])) assert.ok(!solid.some((r) => inside(p, r)), `${variant} ${zone}: ${p}`);
    }
  }
});

test('each fight is on one roof: both sides, the ways in and the way out to the van; and both sides have cover', () => {
  for (const { variant, site } of ROOFS) for (const zone of ['in', 'inside', 'target']) for (const crew of [2, 3, 4]) {
    const s = stageSpots(site, zone, stageNeed(crew)), g = site.grounds[zone], cover = siteRects(site).filter((r) => COVER.has(r.cls)), where = `${variant} ${zone}`;
    assert.ok(s.crew.length >= stageNeed(crew).crew && s.guards.length >= 8, `${where}: room for everyone (${s.crew.length}, ${s.guards.length})`);
    for (const at of [...s.crew.map((x) => x.at), ...s.guards.map((x) => x.at), ...s.entrances, s.van]) { assert.ok(on(at, { x: g.x - 1, y: g.y - 1, w: g.w + 2, h: g.h + 2 }), `${where}: ${at}`); assert.ok(!cover.some((r) => inside(at, r)), `${where}: ${at} in cover`); }
    for (const side of ['crew', 'guards']) assert.ok(s[side].filter((x) => x.cover !== 'open').length >= 3, `${where}: ${side} cover`);
    // Both roofs are plain boxes, so whoever goes straight from one place on a roof to another stays on it.
    assert.ok(!drops(site).some((d) => d.x < g.x + g.w && g.x < d.x + d.w && d.y < g.y + g.h && g.y < d.y + d.h), `${where}: no drop on this roof`);
  }
});

test('played through with blades and shotguns, nobody in any round is drawn off their roof', () => {
  let rounds = 0;
  for (const id of ROOFTOP.jobs) for (const orders of ['steady', 'committed']) for (let seed = 1; seed <= 8; seed++) {
    const s = createNewGame({ seed, startCrew: 'fresh' });
    s.jobs = []; addOffer(s, id); s.jobs[0].id = `roof-${seed}`;
    const crew = s.crew.slice(0, templateById(id).crewSize);
    crew.forEach((o, i) => { o.gear = { ...(o.gear ?? {}), weapon: i % 2 ? null : makeItem(s, 'shotgun', 'standard') }; });
    let st = M.startMission(s, s.jobs[0].id, crew.map((o) => o.id), 'loud', { callIn: 'never', orders });
    const site = pickSite('oldTown', `roof-${seed}`, id);
    for (let g = 0; g < 400 && !st.activeMission.done; g++) {
      const n = autoStep(st, { force: true }); if (n === st) break; st = n;
      const b = st.activeMission.battle; if (!b?.spots) continue;
      const roof = b.spots.zone === 'in' ? { x: 0, y: 0, w: 168, h: 240 } : { x: 204, y: 0, w: 156, h: 240 };
      for (const bound of [false, true]) for (const [u, x] of Object.entries(layoutFight(b, b.spots, { bound }).units)) { assert.ok(on(x.at, roof), `${id} ${seed} ${b.spots.zone} ${u}: ${x.at}`); assert.ok(!drops(site).some((d) => inside(x.at, d))); }
      rounds++;
    }
    assert.ok(st.activeMission.done, `${id} ${seed} finishes`);
  }
  assert.ok(rounds > 60, `enough rounds (${rounds})`);
});

test('a fight saved halfway through on the street it had is moved up onto the roof, and finishes there', async () => {
  const store = new Map(), was = globalThis.localStorage;
  globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => { store.set(k, String(v)); }, removeItem: (k) => { store.delete(k); } };
  try {
    const { saveGame, loadGame } = await import('../src/save/save.js'); let moved = 0;
    for (const id of ROOFTOP.jobs) for (let seed = 1; seed <= 6; seed++) {
      const s = createNewGame({ seed, startCrew: 'fresh' }); s.jobs = []; addOffer(s, id); s.jobs[0].id = `old-${seed}`;
      let st = M.startMission(s, s.jobs[0].id, s.crew.slice(0, templateById(id).crewSize).map((o) => o.id), 'loud', { callIn: 'never', orders: 'steady' });
      for (let g = 0; g < 200 && !st.activeMission.done && !(st.activeMission.battle?.round >= 1); g++) st = autoStep(st, { force: true });
      const b = st.activeMission.battle; if (!b?.spots) continue;
      const zone = b.spots.zone, hp = b.runners.map((r) => r.hp), street = Object.values(SITES).find((x) => x.look === 'oldTown');
      b.spots = stageSpots(street, zone, stageNeed(b.runners.length)); st.version = 144; saveGame(st);
      let back = loadGame(); const now = back.activeMission.battle;
      assert.equal(back.version, SAVE_VERSION); assert.equal(now.spots.zone, zone); assert.deepEqual(now.runners.map((r) => r.hp), hp);
      assert.deepEqual(now.spots, stageSpots(pickSite('oldTown', `old-${seed}`, id), zone, stageNeed(now.runners.length)));
      for (let g = 0; g < 400 && !back.activeMission.done; g++) { const n = autoStep(back, { force: true }); if (n === back) break; back = n; }
      assert.ok(back.activeMission.done, `${id} ${seed}`); moved++;
    }
    assert.ok(moved >= 6, `enough fights were under way (${moved})`);
  } finally { globalThis.localStorage = was; }
});
