// Glass as cover, step 3 (2026-12-21; design log "Glass as cover, step 3"): a landed shot on a fighter in half cover at a pane shoots it out.
// Played on real floor fights (the way tests/insidejobs.test.js gets to them), hands off, over many seeds.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer } from '../src/core/jobs.js';
import { autoStep } from '../src/core/autorun.js';
import { layoutFight, paneSpots } from '../src/core/fightmap.js';
import { INSIDE_FIGHTS } from '../src/data/towers.js';

const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const S = await import('../src/save/save.js');
const asFile = (state) => ({ text: async () => JSON.stringify(state) });

const same = (p, q) => !!p && !!q && p[0] === q[0] && p[1] === q[1];

/** A floor job gone loud, at its fight (Dig in or Run for the lift), orders at `risk`. null when the seed never gets there. */
function floorFight(job, seed, way, risk) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
  s.jobs = [];
  addOffer(s, job);
  s.jobs[0].id = `glass-${job}-${seed}`;
  s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), 'stealth', { callIn: 'never', orders: risk });
  const am = s.activeMission;
  am.orders = risk; am.callIn = 'never';
  am.step = am.queue.findIndex((q) => q.type === 'zone' && q.zone === 'out');
  am.wentLoud = true;
  M.queueBreakout(am);
  for (let g = 0; g < 10 && !s.activeMission.pending && !s.activeMission.done; g++) s = autoStep(s, { force: true });
  if (s.activeMission.pending?.kind !== 'wayout') return null;
  s = M.resolvePending(s, way);
  return s.activeMission.battle?.spots ? s : null;
}

/** Every floor fight over these seeds, played to the end: [{ risk, events, battle, dead }]. */
function playMany(seeds) {
  const out = [];
  for (const job of Object.keys(INSIDE_FIGHTS)) for (let seed = 1; seed <= seeds; seed++) for (const way of ['hold', 'run']) for (const risk of ['cautious', 'steady', 'committed']) {
    let s = floorFight(job, seed, way, risk);
    if (!s) continue;
    let battle = s.activeMission.battle;
    for (let g = 0; g < 400 && s.activeMission && !s.activeMission.done; g++) { s = autoStep(s, { force: true }); battle = s.activeMission?.battle ?? battle; }
    const events = (s.activeMission?.events ?? []).filter((e) => e.kind === 'battle');
    out.push({ risk, events, battle, dead: s.crew.slice(0, 3).some((o) => o.dead) });
  }
  return out;
}

const PLAYED = playMany(12);
const unitOf = (l) => l.targetId ?? `e:${l.guard}`;
const landedOn = (l, id) => l.success && (l.rule === 'shot' ? l.targetId === id : ['attack', 'overwatch', 'blast', 'turret'].includes(l.rule) && `e:${l.guard}` === id);

test('a pane breaks only under a landed shot, and whoever it was is drawn at it, in the open', () => {
  let broke = 0;
  for (const { events } of PLAYED) {
    for (const e of events.filter((x) => x.phase === 'round')) {
      e.lines.forEach((l, i) => {
        if (l.rule !== 'glass') return;
        broke += 1;
        const id = unitOf(l);
        // A plate that takes the whole hit (saves before v80) is the one landed shot without success; no floor fight has it.
        assert.ok(e.lines.slice(0, i).some((x) => landedOn(x, id)), `${l.key} ${id}: a landed shot came first`);
        const u = e.stage.units[id];
        assert.ok(same(u.at, l.at), `${id} is drawn at the pane it broke (${u.at} / ${l.at})`);
        assert.equal(u.cover, 'open', `${id} is in the open`);
        assert.equal(e.stage.panes.find((p) => same(p.at, l.at)).broken, true, 'the stage says the pane is broken');
      });
    }
  }
  assert.ok(broke > 20, `panes broke in these fights (${broke})`);
});

test('a broken pane never breaks twice and gives nobody cover again; a whole one stays whole', () => {
  for (const { events } of PLAYED) {
    const gone = [];
    for (const e of events) {
      for (const l of (e.lines ?? []).filter((x) => x.rule === 'glass')) { assert.ok(!gone.some((p) => same(p, l.at)), 'broke once'); gone.push(l.at); }
      for (const u of Object.values(e.stage?.units ?? {})) if (gone.some((p) => same(p, u.at))) assert.notEqual(u.cover, 'half', 'no half cover at a broken pane');
      // Every broken pane on the stage has had its line: nothing but a shot's line breaks one.
      for (const p of e.stage?.panes ?? []) assert.equal(p.broken, gone.some((q) => same(q, p.at)), `pane ${p.at}`);
    }
  }
});

test('cautious and steady crews never lose anyone on a floor with glass', () => {
  for (const x of PLAYED) if (x.risk !== 'committed') assert.equal(x.dead, false, `${x.risk}: nobody died`);
});

test('the layout puts nobody with half cover on a broken pane, and the one who broke it stays there until they take cover', () => {
  const s = floorFight('data_pull', PLAYED.length ? 1 : 0, 'hold', 'steady') ?? floorFight('data_scrub', 1, 'hold', 'steady');
  const b = structuredClone(s.activeMission.battle);
  const panes = [];
  // Find a fight with a pane spot.
  for (let seed = 1; !panes.length && seed < 40; seed++) {
    const t = floorFight('data_pull', seed, 'hold', 'steady');
    if (t && paneSpots(t.activeMission.battle.spots).length) { Object.assign(b, structuredClone(t.activeMission.battle)); panes.push(...paneSpots(b.spots)); }
  }
  assert.ok(panes.length, 'a fight with a pane');
  b.panes = panes.map((p) => [...p]);
  for (const bound of [false, true]) for (const u of Object.values(layoutFight(b, b.spots, { bound }).units)) if (u.cover === 'half') assert.ok(!panes.some((p) => same(p, u.at)), 'not on a broken pane');
  const r = b.runners[0];
  Object.assign(r, { cover: 'open', glass: [...panes[0]], close: null, stepOut: null });
  for (let round = 1; round < 5; round++) assert.ok(same(layoutFight({ ...b, round }, b.spots, { bound: true }).units[r.id].at, panes[0]), 'stays where the glass was');
});

test('a save from before glass broke loads mid-fight with every pane whole, and plays on', async () => {
  let s = null;
  for (let seed = 1; !s && seed < 40; seed++) { const t = floorFight('data_pull', seed, 'hold', 'steady'); if (t && paneSpots(t.activeMission.battle.spots).length) s = t; }
  const old = structuredClone(s);
  old.version = 141;
  delete old.activeMission.battle.panes;
  delete old.activeMission.battle.places;
  const loaded = await S.importSave(asFile(old));
  assert.equal(loaded.version, SAVE_VERSION);
  assert.deepEqual(loaded.activeMission.battle.panes, []);
  let next = loaded;
  for (let g = 0; g < 400 && next.activeMission && !next.activeMission.done; g++) next = autoStep(next, { force: true });
  assert.ok(next.activeMission.done, 'the fight ends');
});
