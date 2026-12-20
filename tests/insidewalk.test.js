// The floor is the job's (2026-12-20; design log "Inside floors: the floor is the job's", the owner's pick of part c of
// docs/mockups/2026-12-20-inside-next/): an inside job's floor is set as the crew reaches the zone inside (core/mission.js enterZone), the
// approach stays on the street, and every fight from there on is fought on the floor, a loud fight on the walk inside included. These guard
// that, the floor's heading in the feed, a stealth run that never fights, and the death rule on the floor.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer } from '../src/core/jobs.js';
import { autoStep, autoRun } from '../src/core/autorun.js';
import { insideFloorFor, floorSite, RUN_APART } from '../src/core/towerfloor.js';
import { runPlace, runSite } from '../src/core/multimap.js';
import { templateById } from '../src/core/jobs.js';
import { feedItems } from '../src/core/feed.js';
import { siteWalls, doorways, wallsAllow } from '../src/core/fightspots.js';
import { INSIDE_FIGHTS, TOWERS } from '../src/data/towers.js';

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };

const LIST = Object.keys(INSIDE_FIGHTS);

function begin(seed, job, approach = 'stealth') {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
  s.jobs = [];
  addOffer(s, job);
  return M.startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), approach);
}
const fightStarts = (am) => am.events.filter((e) => e.kind === 'battle' && e.phase === 'start');

test('the floor is the job\'s from the zone inside: the way in stays on the street, then "Floor N" in the feed and the floor on the map', () => {
  for (const [i, job] of LIST.entries()) {
    let s = begin(20 + i, job);
    const tpl = templateById(job);
    const inside = s.activeMission.queue.findIndex((q) => q.type === 'zone' && q.zone === 'inside');
    assert.ok(inside > 0, `${job} has a zone inside`);
    for (let g = 0; g < 200 && s.activeMission.step < inside; g++) {
      if (s.activeMission.pending || s.activeMission.battle || s.activeMission.critical || s.activeMission.done) break;
      assert.equal(s.activeMission.insideFloor, undefined, `${job}: the way in is on the street`);
      assert.ok(!runPlace(s.activeMission, tpl).inside);
      s = autoStep(s, { force: true });
    }
    if (s.activeMission.step !== inside) continue; // stopped on the way in (a call-in): nothing to check here
    s = M.enterZone(s);
    const am = s.activeMission;
    assert.deepEqual(am.insideFloor, insideFloorFor(job, am.jobId), job);
    assert.equal(am.insideFloor.lay, 3);
    assert.equal(runSite(am, tpl), floorSite(am.insideFloor), 'the map is the floor');
    const ev = am.events.at(-1);
    assert.equal(ev.kind, 'floor');
    assert.equal(ev.title, `Floor ${am.insideFloor.floor}`);
    assert.equal(ev.text, 'The passenger lift opens and the crew steps out.');
    const items = feedItems(am.events);
    assert.deepEqual(items.slice(-3).map((x) => x.type), ['phase', 'stop', 'beat'], 'Inside, then the floor as a heading and its line');
    assert.equal(items.at(-2).title, `Floor ${am.insideFloor.floor}`);
  }
});

test('a job\'s floor puts the target away from the lift, and lights and frames the way between them', () => {
  for (const t of Object.keys(TOWERS)) {
    const lift = TOWERS[t].ways.find((w) => w.kind === 'lift').at;
    for (const [room, lay] of [['server', 2], ['study', 2], ['records', 2], ['server', 3], ['study', 3], ['records', 3]]) {
      for (let f = 1; f <= 120; f += 7) {
        const site = floorSite({ tower: t, floor: f, room, lay });
        const T = site.rooms.find((q) => q.id === site.fight.target);
        assert.ok(Math.hypot(T.x + T.w / 2 - lift[0], T.y + T.h / 2 - lift[1]) >= RUN_APART, `${t} ${f} ${room}: the target ${RUN_APART} or more from the lift`);
        const g = site.fight.ground;
        const inG = ([x, y]) => x >= g.x && x <= g.x + g.w && y >= g.y && y <= g.y + g.h;
        assert.ok(inG(site.points.van), `${t} ${f}: the lift's doors are on the fight's ground`);
        for (const p of site.paths.inside) assert.ok(inG(p), `${t} ${f}: the walk inside is on the ground`);
        assert.equal(site.paths.inside.at(-1).join(), site.paths.target[0].join(), `${t} ${f}: the walk inside ends at the target's door`);
        const h = site.fight.hold;
        assert.ok(h.x >= g.x && h.y >= g.y && h.x + h.w <= g.x + g.w && h.y + h.h <= g.y + g.h, 'the dig-in\'s ground is inside it');
      }
    }
  }
});

test('a stealth run that never fights walks its floor and comes home on it', () => {
  let walked = 0;
  for (let seed = 1; seed <= 200 && walked < 3; seed++) {
    const job = LIST[seed % LIST.length];
    let s = begin(seed, job);
    s = autoRun(s, 'cautious');
    const am = s.activeMission;
    if (!am.done || am.fought || am.aborted) continue;
    assert.ok(am.insideFloor, `seed ${seed} ${job}: the walk reached its floor`);
    const kinds = am.events.map((e) => e.kind);
    assert.equal(kinds.filter((k) => k === 'floor').length, 1, 'one floor heading');
    const zones = am.events.filter((e) => e.kind === 'zone').map((e) => e.zone);
    assert.ok(zones.indexOf('inside') < kinds.indexOf('floor') || am.events.findIndex((e) => e.kind === 'zone' && e.zone === 'inside') < kinds.indexOf('floor'));
    assert.ok(am.events.findIndex((e) => e.kind === 'zone' && e.zone === 'in') < kinds.indexOf('floor'), 'the way in came first, on the street');
    walked++;
  }
  assert.ok(walked >= 2, `walked ${walked}`); // threat 4-5 jobs: a quiet run is rare
});

test('a loud fight on the walk inside is fought on the floor: its ways in, its walls, its words; the way in is fought on the street', () => {
  let onFloor = 0; let street = 0;
  for (let seed = 1; seed <= 80 && onFloor < 8; seed++) {
    const job = LIST[seed % LIST.length];
    let s = begin(seed, job, 'loud');
    let seen = 0;
    for (let g = 0; g < 400 && s.activeMission && !s.activeMission.done; g++) {
      const am = s.activeMission;
      if (am.battle && fightStarts(am).length > seen) {
        seen = fightStarts(am).length;
        const zone = fightStarts(am).at(-1)?.zone;
        const b = am.battle;
        if (zone === 'in') { assert.equal(b.inside, undefined, `seed ${seed}: the way in is fought on the street`); assert.equal(am.insideFloor, undefined); street++; }
        if (zone === 'inside') {
          const floor = floorSite(am.insideFloor);
          assert.deepEqual(b.inside, { floor: am.insideFloor.floor, way: floor.fight.helpWay, ...(am.insideFloor.room ? { room: am.insideFloor.room } : {}) }, `seed ${seed} ${job}`);
          assert.equal(b.ride, 'lift');
          assert.deepEqual(b.spots.entrances, floor.fight.entrances, 'the enemies come by the service lift and a stair');
          const walls = siteWalls(floor); const doors = doorways(walls);
          for (const x of b.spots.crew) assert.ok(wallsAllow(walls, b.spots.anchors.crew, x.at, doors), `seed ${seed}: runner spot ${x.at} on their side of the walls`);
          for (const x of b.spots.guards) assert.ok(wallsAllow(walls, b.spots.anchors.guards, x.at, doors), `seed ${seed}: enemy spot ${x.at} on their side of the walls`);
          onFloor++;
        }
      }
      if (am.pending?.kind === 'wayout') s = M.resolvePending(s, 'run');
      else if (am.pending || am.critical) { s = autoRun(s, 'steady'); break; }
      else s = autoStep(s, { force: true });
    }
  }
  assert.ok(onFloor >= 4, `fights on the walk inside: ${onFloor}`);
  assert.ok(street >= 4, `fights on the way in: ${street}`);
});

test('the death rule on a floor: cautious and steady crews lose nobody without a call-in, on the walk inside and at the way out', () => {
  let runs = 0; let fights = 0;
  for (const orders of ['cautious', 'steady']) {
    for (let seed = 1; seed <= 28; seed++) {
      const job = LIST[seed % LIST.length];
      let s = begin(seed, job, seed % 2 ? 'loud' : 'stealth');
      s = autoRun(s, orders);
      const am = s.activeMission;
      assert.equal(am.done, true, `seed ${seed}`);
      assert.equal((am.fightDead ?? []).length, 0, `seed ${seed} ${job} ${orders}: nobody dies`);
      assert.equal((am.missing ?? []).length, 0, `seed ${seed} ${job} ${orders}: nobody is left behind`);
      fights += fightStarts(am).length;
      runs++;
    }
  }
  assert.ok(fights >= 20, `fights ${fights} over ${runs} runs`);
});

/** A job stepped past its target on the walk (so its floor is set), gone loud and at the way-out call; null if it stopped first. */
function toWayOut(seed, job) {
  let s = begin(seed, job, ['stealth', 'tech', 'con'][seed % 3]);
  const target = s.activeMission.queue.findIndex((q) => q.type === 'incident' && q.zone === 'target');
  for (let g = 0; g < 300 && !s.activeMission.done && s.activeMission.step <= target; g++) {
    if (s.activeMission.pending || s.activeMission.battle || s.activeMission.critical) return null;
    s = autoStep(s, { force: true });
  }
  if (s.activeMission.done || s.activeMission.critical) return null;
  s.activeMission.pending = { kind: 'alert' };
  s = M.resolvePending(s, 'loud');
  for (let g = 0; g < 60 && !s.activeMission.pending && !s.activeMission.done && !s.activeMission.critical; g++) s = autoStep(s, { force: true });
  return s.activeMission.pending?.kind === 'wayout' ? s : null;
}

test('run and gun on a floor: the lift is the van (its words, LIFT on the map), stops along the way to it, nobody left or lost', () => {
  let runs = 0;
  for (const orders of ['cautious', 'steady', 'committed']) {
    for (let seed = 1; seed <= 40 && runs < 24; seed++) {
      const job = LIST[seed % LIST.length];
      const s0 = toWayOut(seed, job);
      if (!s0) continue;
      let s = M.resolvePending(s0, 'run');
      const am0 = s.activeMission;
      const b = am0.battle;
      assert.ok(am0.insideFloor, `seed ${seed} ${job}: on its floor`);
      assert.equal(b.run, true);
      assert.equal(b.ride, 'lift');
      assert.deepEqual(b.spots.van, floorSite(am0.insideFloor).points.van, 'the lift\'s doors');
      assert.ok(b.spots.crew.filter((x) => x.run).length >= 2, `seed ${seed}: stops along the way to the lift`);
      s = autoRun(s, orders);
      const am = s.activeMission;
      assert.equal((am.fightDead ?? []).length, 0, `seed ${seed} ${orders}: nobody dies on a run`);
      assert.equal((am.missing ?? []).length, 0, `seed ${seed} ${orders}: nobody is left behind`);
      const lines = am.events.flatMap((e) => (e.kind === 'battle' ? e.lines ?? [] : []));
      for (const l of lines.filter((x) => x.key === 'vanIn')) { assert.match(l.text, /^The passenger lift reaches the floor: the planned way out\./); assert.equal(l.slots.ride, 'lift'); }
      for (const l of lines.filter((x) => x.key === 'runHeld')) assert.match(l.text, /^The lift doors stay open while they get .* in\.$/);
      for (const l of lines.filter((x) => x.key === 'vanEarly')) assert.match(l.text, /^The lift comes up early/);
      assert.ok(!lines.some((l) => l.key === 'vanCantWait'), 'a run never says the van can\'t wait (it left LEFT BEHIND on the map)');
      assert.ok(!lines.some((l) => /getaway|pulls in|driver/i.test(l.text ?? '')), `seed ${seed}: no street words on a floor`);
      const end = am.events.filter((e) => e.kind === 'battle' && e.phase === 'end').at(-1);
      if (end?.text && /Everyone made it/.test(end.text)) assert.match(end.text, /Everyone made it into the lift, and anyone who went down was carried in\./);
      runs++;
    }
  }
  assert.ok(runs >= 12, `runs ${runs}`);
});

test('a run outdoors never says the van can\'t wait either (2026-12-20)', () => {
  let runs = 0;
  for (let seed = 1; seed <= 120 && runs < 6; seed++) {
    const s0 = toWayOut(seed, ['protection', 'warehouse'][seed % 2]);
    if (!s0) continue;
    const s = autoRun(M.resolvePending(s0, 'run'), 'committed');
    const lines = s.activeMission.events.flatMap((e) => (e.kind === 'battle' ? e.lines ?? [] : []));
    assert.ok(!lines.some((l) => l.key === 'vanCantWait'), `seed ${seed}`);
    runs++;
  }
  assert.ok(runs >= 3, `runs ${runs}`);
});

test('Penthouse Heist is played on a penthouse: no desks out on the floor, a bedroom, and the vault door and scroll painting in the study', async () => {
  const { towerFloor, meetsBar } = await import('../src/core/towerfloor.js');
  const { stageSpots, stageNeed } = await import('../src/core/fightmap.js');
  const f = insideFloorFor('penthouse', 'job-5');
  assert.equal(f.home, true);
  for (const job of LIST.filter((j) => j !== 'penthouse')) assert.equal(insideFloorFor(job, 'job-5').home, undefined, `${job}: an office floor`);
  for (const t of Object.keys(TOWERS)) {
    let met = 0; let n = 0;
    for (let fl = 1; fl <= 120; fl += 3) {
      const site = towerFloor(t, fl, 'study', 2, true);
      const T = site.rooms.find((q) => q.id === site.fight.target);
      const inT = (p) => p.x >= T.x && p.y >= T.y && p.x + p.w <= T.x + T.w && p.y + p.h <= T.y + T.h;
      assert.equal(T.kind, 'study');
      assert.ok(!site.furniture.some((p) => p.id === 'desk' && !inT(p)), `${t} ${fl}: no desks out on the floor (the study's own desk aside)`);
      assert.ok(!site.furniture.some((p) => p.id === 'serverRack'), 'no racks');
      assert.ok(site.rooms.some((q) => q.kind === 'bedroom'), `${t} ${fl}: a bedroom`);
      assert.ok(!site.rooms.some((q) => ['meeting', 'office', 'store', 'server'].includes(q.kind)), `${t} ${fl}: no office rooms`);
      assert.ok(site.furniture.some((p) => p.id === 'sofa'), `${t} ${fl}: sofas`);
      assert.ok(site.furniture.some((p) => p.id === 'vaultDoor' && inT(p)), `${t} ${fl}: the vault door in the study`);
      assert.ok(site.furniture.some((p) => p.id === 'scrollPainting' && inT(p)), `${t} ${fl}: the scroll painting in the study`);
      if (meetsBar(stageSpots(site, 'target', stageNeed(4)))) met++;
      n++;
    }
    assert.ok(met >= n - 2, `${t}: ${met} of ${n} penthouse floors meet the cover bar`);
  }
  // The study on a floor saved before 2026-12-20 (lay 1) keeps its safe and locker: a fight under way keeps the pieces it had.
  const old = towerFloor('core', 71, 'study');
  assert.ok(!old.furniture.some((p) => p.id === 'vaultDoor'));
  assert.ok(old.furniture.filter((p) => p.id === 'desk').length > 2, 'an office floor, its desks out on it');
});
