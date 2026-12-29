// Inside floors, slice 4 (2026-12-19; design log "Inside floors, slice 4"): which jobs fight inside (data/towers.js INSIDE_FIGHTS, the
// owner's list), in which tower and on which floor, and the words a fight says on a floor (core/fight.js b.inside, data/fightText.js
// 'inside.*'): the goal, corporate security's names, the arrivals, the help coming and coming in, and the once-only
// line about the dark. Every other fight keeps its words.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer } from '../src/core/jobs.js';
import { autoStep } from '../src/core/autorun.js';
import { towerFloor, insideFloorFor, floorSite } from '../src/core/towerfloor.js';
import { INSIDE_FIGHTS, TOWERS, TOWER_ROOMS } from '../src/data/towers.js';
import { meetsBar } from '../src/core/towerfloor.js';
import { stageSpots, stageNeed } from '../src/core/fightmap.js';
import { floorTag } from '../src/ui/siteplan.js';
import { runSite } from '../src/core/multimap.js';
import { templateById } from '../src/core/jobs.js';
import { SAVE_VERSION } from '../src/core/state.js';
import { MISSIONS } from '../src/data/missions.js';
import { FIGHT_TEXT } from '../src/data/fightText.js';
import { roundView } from '../src/core/fightview.js';
import { enemyName, kindWord, kindPlural } from '../src/core/fighttext.js';

const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const S = await import('../src/save/save.js');
const asFile = (state) => ({ text: async () => JSON.stringify(state) });

const LIST = ['relay_courier', 'data_pull', 'data_scrub', 'keep_one_copy', 'still_clocked_in', 'a_clean_record', 'penthouse'];

/** A job gone loud at its way out, at the way-out call: stepped straight to the walk out with the breakout queued (core/mission.js
 *  queueBreakout), so every job gets there whatever its rolls. */
function atWayOut(seed, job, s0 = null) {
  let s = s0 ?? createNewGame({ seed, startCrew: 'fresh' });
  s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
  s.jobs = [];
  addOffer(s, job);
  s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), 'stealth');
  const am = s.activeMission;
  am.step = am.queue.findIndex((q) => q.type === 'zone' && q.zone === 'out');
  am.wentLoud = true;
  M.queueBreakout(am);
  for (let g = 0; g < 10 && !s.activeMission.pending && !s.activeMission.done; g++) s = autoStep(s, { force: true });
  return s;
}
/** Every line the fight says, start to end, hands off (the round records' feed lines). */
function playOut(s) {
  for (let g = 0; g < 400 && s.activeMission && !s.activeMission.done; g++) s = autoStep(s, { force: true });
  const events = s.activeMission?.events ?? [];
  return { s, lines: events.filter((e) => e.kind === 'battle').flatMap((e) => e.lines ?? []) };
}

test("the owner's list is played on a floor, a dig-in and a run alike (2026-12-20); no other job ever is", () => {
  assert.deepEqual(Object.keys(INSIDE_FIGHTS).sort(), [...LIST].sort());
  for (const id of LIST) {
    assert.ok(MISSIONS.some((m) => m.id === id && m.district === 'heights'), `${id} is a Glass Heights job`);
    const f = insideFloorFor(id, 'job-1');
    assert.ok(f && TOWERS[f.tower], `${id}: the job is on a floor`);
    assert.equal(f.lay, 4, `${id}: laid out for the whole job`);
    for (const mode of ['hold', 'run', null]) assert.deepEqual(insideFloorFor(id, 'job-1', mode), f, `${id}: the floor is the job's, whatever the way out`);
  }
  for (const m of MISSIONS.filter((x) => !LIST.includes(x.id))) {
    for (const j of ['job-1', 'job-2', 'job-77']) for (const mode of ['hold', 'run', null]) assert.equal(insideFloorFor(m.id, j, mode), null, `${m.id} never fights inside`);
  }
});

test('the floor comes from the job: a range hashed from its id, or the floor its brief names; the tower is hashed (Relay Courier stays in the core tower)', () => {
  const ids = Array.from({ length: 200 }, (_, i) => `job-${i}`);
  for (const id of ids) assert.equal(insideFloorFor('relay_courier', id, 'hold').tower, 'core');
  assert.equal(insideFloorFor('a_clean_record', 'job-5', 'hold').floor, 42);
  assert.equal(insideFloorFor('penthouse', 'job-5', 'hold').floor, 71);
  for (const job of ['data_pull', 'data_scrub', 'keep_one_copy', 'still_clocked_in']) {
    const fs = ids.map((j) => insideFloorFor(job, j, 'hold'));
    assert.deepEqual(insideFloorFor(job, 'job-3', 'hold'), insideFloorFor(job, 'job-3', 'hold'), 'the same job, the same floor');
    for (const f of fs) assert.ok(f.floor >= 8 && f.floor <= 60, `${job}: floor ${f.floor} in 8-60`);
    assert.deepEqual(new Set(fs.map((f) => f.tower)), new Set(Object.keys(TOWERS)), `${job}: every tower is used`);
  }
  for (const t of Object.keys(TOWERS)) for (const n of [42, 71]) assert.ok(towerFloor(t, n).fight, `${t} has a floor ${n}`);
});

test('two jobs fight round their own room: Penthouse Heist the study, A Clean Record the records room (2026-12-20)', () => {
  assert.equal(insideFloorFor('penthouse', 'job-5', 'hold').room, 'study');
  assert.equal(insideFloorFor('a_clean_record', 'job-5', 'hold').room, 'records');
  for (const job of LIST.filter((j) => !['penthouse', 'a_clean_record'].includes(j))) assert.equal(insideFloorFor(job, 'job-5', 'hold').room, undefined, `${job}: the server room`);
  const FIT = { study: ['shelving', 'desk', 'safe', 'gunLocker'], records: ['terminal', 'barCounter'] };
  for (const room of ['study', 'records']) {
    for (const t of Object.keys(TOWERS)) {
      let met = 0;
      const pieces = {};
      for (let f = 1; f <= 120; f++) {
        const site = towerFloor(t, f, room);
        const T = site.rooms.find((q) => q.id === site.fight.target);
        assert.equal(T.kind, room);
        assert.equal(site.rooms.filter((q) => q.kind === room).length, 1, 'only the target is that kind');
        assert.ok(!site.rooms.some((q) => q.kind === 'server'), 'no server room beside it');
        assert.equal(site.labels.find((l) => l.hi)?.text, TOWER_ROOMS[room].label);
        assert.equal(floorTag(site), `FLOOR ${f} · ${TOWER_ROOMS[room].label}`);
        for (const p of site.furniture.filter((p) => p.x >= T.x && p.y >= T.y && p.x + p.w <= T.x + T.w && p.y + p.h <= T.y + T.h)) pieces[p.id] = (pieces[p.id] ?? 0) + 1;
        if (meetsBar(stageSpots(site, 'target', stageNeed(4)))) met += 1;
      }
      assert.ok(met >= 116, `${room} in the ${t} tower meets the cover bar on ${met} of 120 floors`);
      for (const id of FIT[room]) assert.ok((pieces[id] ?? 0) >= 105, `${room} in the ${t} tower: ${id} on ${pieces[id] ?? 0} of 120 floors`);
      assert.ok(!pieces.serverRack, 'no racks');
    }
  }
});

for (const [i, job] of LIST.entries()) {
  test(`${job}: a dig-in reaches its floor, and the fight says the floor's words`, () => {
    let s = atWayOut(3 + i, job);
    assert.equal(s.activeMission.pending?.kind, 'wayout', `${job} reaches the way-out call`);
    s = M.resolvePending(s, 'hold');
    const am = s.activeMission;
    const b = am.battle;
    assert.deepEqual(am.insideFloor, insideFloorFor(job, am.jobId, 'hold'));
    const floor = floorSite(am.insideFloor);
    assert.deepEqual(b.inside, { floor: am.insideFloor.floor, way: floor.fight.helpWay, ...(am.insideFloor.room ? { room: am.insideFloor.room } : {}) });
    assert.equal(roundView(b).goal.label, { penthouse: 'Hold the study', a_clean_record: 'Hold the records room' }[job] ?? 'Hold the server room');
    assert.equal(b.inside.room, am.insideFloor.room, 'the fight knows its room');
    assert.equal(floor.rooms.find((q) => q.id === floor.fight.target).kind, am.insideFloor.room ?? 'server');
    if (b.help) {
      const called = b.startLines.find((l) => /^helpCalled/.test(l.key) && !/Auto/.test(l.key));
      assert.match(called.text, new RegExp(`^Help is coming up: .* will be on floor ${b.inside.floor} `));
    }
    // The first fight inside the player watches says how the dark works, once, at its start.
    assert.equal(b.startLines.filter((l) => l.key === 'inside.first').length, 1);
    assert.equal(b.startLines[0].key, 'inside.first');
    assert.equal(s.insideSeen, true);
    for (const e of b.enemies) assert.ok(!/guard/i.test(enemyName(e.kind, e.n, b.inside)), `no guards on a floor: ${enemyName(e.kind, e.n, b.inside)}`);
    const { lines } = playOut(s);
    const texts = lines.map((l) => l.text ?? '');
    for (const t of texts) {
      assert.ok(!/guard/i.test(t), `no guards on a floor: "${t}"`);
      assert.ok(!/back door|arrives with the wave/.test(t), `an outdoor line on a floor: "${t}"`);
    }
    const helpIn = lines.filter((l) => l.key === 'helpIn');
    for (const l of helpIn) {
      assert.ok(l.actors?.length >= 1);
      assert.match(l.text, b.inside.way === 'stair' ? /stairwell door/ : new RegExp(`^The lift opens on ${b.inside.floor}`));
    }
    // The arrival shot comes from the way the help came in (2026-12-20): the lift doors or the stairwell doorway, never "arrives shooting".
    for (const l of lines.filter((x) => x.helpShot)) {
      assert.match(l.key, /^helpShot(Saves)?(Hit)?$/, 'the line keeps its key (ui/fightstage.js)');
      assert.match(l.text, b.inside.way === 'stair' ? /fires from the doorway/ : /fires from the lift doors/, l.text);
      assert.ok(!/arrives shooting/.test(l.text), l.text);
    }
    for (const l of lines.filter((x) => x.key === 'helpFalter')) assert.match(l.text, b.inside.way === 'stair' ? /^Help coming through the door/ : /^Help coming out of the lift/, l.text);
    for (const l of lines.filter((x) => x.kind === 'arrive')) {
      assert.match(l.text, l.slots.n % 2 ? /^The service lift opens and .* comes out\.$/ : /comes through the stairwell door\.$/, l.text);
    }
  });
}

test('the line about the dark is said once: not on a second fight inside, nor on a fight nobody watches', () => {
  let s = atWayOut(5, 'data_pull');
  s = M.resolvePending(s, 'hold');
  assert.equal(s.insideSeen, true);
  const next = createNewGame({ seed: 6, startCrew: 'fresh' });
  next.insideSeen = s.insideSeen; // the same tong's next fight inside
  s = atWayOut(6, 'data_scrub', next);
  s = M.resolvePending(s, 'hold');
  assert.ok(s.activeMission.battle.inside);
  assert.equal(s.activeMission.battle.startLines.filter((l) => l.key === 'inside.first').length, 0, 'a second fight inside: no line');
  let t = atWayOut(5, 'data_pull');
  t.activeMission.callIn = 'never';
  t = M.resolvePending(t, 'hold');
  assert.ok(t.activeMission.battle.inside);
  assert.equal(t.activeMission.battle.startLines.filter((l) => l.key === 'inside.first').length, 0, 'unwatched: no line');
  assert.ok(!t.insideSeen, 'and still unseen');
});

test('every other fight keeps its words: the yard, the back door; corp is a security officer everywhere (2026-12-20)', () => {
  assert.equal(kindWord('corp'), 'security officer');
  assert.equal(kindWord('corp', { floor: 10 }), 'security officer');
  assert.equal(kindPlural('corp'), 'security officers');
  assert.equal(kindPlural('corp', { floor: 10 }), 'security officers');
  assert.equal(kindWord('drone', { floor: 10 }), 'drone', 'no inside word: the kind keeps its own');
  assert.equal(enemyName('corp', 2), 'security officer 2');
  let s = atWayOut(3, 'after_hours');
  s = M.resolvePending(s, 'run');
  const b = s.activeMission.battle;
  assert.equal(b.inside, undefined);
  assert.equal(b.ride, null, 'outdoors the ride is the job\'s own (the van)');
  const { lines } = playOut(s);
  assert.ok(!lines.some((l) => /^inside\./.test(l.key ?? '')), 'no inside line outside');
  for (const l of lines.filter((x) => x.helpShot)) assert.match(l.text, /arrives shooting/, 'outdoors the arrival shot keeps its words');
  for (const k of Object.keys(FIGHT_TEXT).filter((x) => x.startsWith('inside.'))) assert.ok(!lines.some((l) => l.text === FIGHT_TEXT[k]));
  // An outdoor dig-in on a job not on the list.
  let t = atWayOut(3, 'after_hours');
  t = M.resolvePending(t, 'hold');
  assert.equal(t.activeMission.insideFloor, undefined);
  assert.equal(t.activeMission.battle.inside, undefined);
  if (t.activeMission.battle.type === 'holdYard') assert.equal(roundView(t.activeMission.battle).goal.label, undefined);
});

test('a save from v137 mid-fight round the server room on Penthouse Heist keeps its server room (v138)', async () => {
  let s = atWayOut(3, 'penthouse');
  s = M.resolvePending(s, 'hold');
  const old = JSON.parse(JSON.stringify(s));
  old.version = 137;
  delete old.activeMission.insideFloor.room;
  delete old.activeMission.insideFloor.lay; // a floor saved before 2026-12-20 is laid out as it was (lay 1), an office floor
  delete old.activeMission.insideFloor.home;
  delete old.activeMission.battle.inside.room;
  const loaded = await S.importSave(asFile(old));
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(loaded.activeMission.insideFloor.room, undefined);
  assert.equal(roundView(loaded.activeMission.battle).goal.label, 'Hold the server room');
  const f = loaded.activeMission.insideFloor;
  assert.equal(runSite(loaded.activeMission, templateById('penthouse')).rooms.find((q) => q.id === towerFloor(f.tower, f.floor).fight.target).kind, 'server');
});

test('a save from v136 mid-fight on a floor loads with its floor on the fight', async () => {
  let s = atWayOut(3, 'relay_courier');
  s = M.resolvePending(s, 'hold');
  const old = JSON.parse(JSON.stringify(s));
  old.version = 136;
  delete old.activeMission.insideFloor.lay;
  delete old.activeMission.battle.inside;
  delete old.insideSeen;
  const loaded = await S.importSave(asFile(old));
  const f = loaded.activeMission.insideFloor;
  assert.deepEqual(loaded.activeMission.battle.inside, { floor: f.floor, way: towerFloor(f.tower, f.floor).fight.helpWay });
  assert.equal(loaded.insideSeen, true, 'it was being watched on a floor: the line counts as said');
  const fresh = JSON.parse(JSON.stringify(createNewGame({ seed: 2, startCrew: 'fresh' })));
  fresh.version = 136; delete fresh.insideSeen;
  assert.equal((await S.importSave(asFile(fresh))).insideSeen, false);
});

test('a job\'s floor (lay 3 on) keeps the enemies\' spots 40 or more from the crew\'s lift, for every crew it may stage, on every tower', () => {
  for (const t of Object.keys(TOWERS)) {
    for (const [room, home, floors] of [['server', false, Array.from({ length: 53 }, (_, i) => 8 + i)], ['records', false, [42]], ['study', true, [71]]]) {
      for (const [f, lay] of floors.flatMap((x) => [[x, 3], [x, 4]])) {
        const site = floorSite({ tower: t, floor: f, room, lay, ...(home ? { home } : {}) });
        assert.deepEqual(site.fight.keepOff, { at: site.points.van, r: 40 });
        for (const crew of [2, 3, 4, 5, 6]) {
          const sp = stageSpots(site, 'target', stageNeed(crew));
          for (const g of sp.guards) assert.ok(Math.hypot(g.at[0] - sp.van[0], g.at[1] - sp.van[1]) >= 40, `${t} ${f} ${room} lay ${lay} crew ${crew}: an enemy spot ${g.at} by the lift`);
        }
      }
    }
  }
});

test('a save from v139 mid-fight keeps its lay-2 floor and the fight\'s spots (v140)', async () => {
  let s = atWayOut(3, 'data_pull');
  s = M.resolvePending(s, 'hold');
  const old = JSON.parse(JSON.stringify(s));
  old.version = 139;
  old.activeMission.insideFloor.lay = 2;
  const spots = JSON.stringify(old.activeMission.battle.spots);
  const loaded = await S.importSave(asFile(old));
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(loaded.activeMission.insideFloor.lay, 2);
  assert.equal(JSON.stringify(loaded.activeMission.battle.spots), spots);
  assert.equal(floorSite(loaded.activeMission.insideFloor).fight.keepOff, undefined, 'a lay-2 floor is laid out as it was');
});

test('glass as cover (lay 4): panes only just inside a glass room on the fight\'s ground; a spot at one is half cover, inside its room, on its side\'s side', () => {
  const inRoom = (p, q) => p[0] > q.x && p[0] < q.x + q.w && p[1] > q.y && p[1] < q.y + q.h;
  const within = (r, q) => r.x >= q.x && r.y >= q.y && r.x + r.w <= q.x + q.w && r.y + r.h <= q.y + q.h;
  let paneSpots = 0, floorsWithGlass = 0;
  for (const t of Object.keys(TOWERS)) {
    for (const [room, home, floors] of [['server', false, Array.from({ length: 53 }, (_, i) => 8 + i)], ['records', false, [42]], ['study', true, [71]]]) {
      for (const f of floors) {
        const site = floorSite({ tower: t, floor: f, room, lay: 4, ...(home ? { home } : {}) });
        const panes = site.shapes.filter((x) => x.cls === 'sp-pane');
        for (const p of panes) {
          assert.equal(p.hidden, true, 'a pane piece is never drawn');
          const q = site.rooms.find((r) => within(p, r));
          assert.ok(q, `${t} ${f}: a pane inside a room`);
          assert.ok(TOWER_ROOMS[q.kind].glass && q.id !== site.fight.target, `${t} ${f}: a pane in a glass room (${q.kind}), never the target`);
          const g = site.fight.ground;
          assert.ok(q.door[0] >= g.x && q.door[0] <= g.x + g.w && q.door[1] >= g.y && q.door[1] <= g.y + g.h, `${t} ${f}: its door on the fight's ground`);
        }
        const sp = stageSpots(site, 'target', stageNeed(3));
        for (const x of [...sp.crew, ...sp.guards].filter((y) => y.pane)) {
          paneSpots++;
          assert.equal(x.cover, 'half');
          assert.ok(site.rooms.some((q) => TOWER_ROOMS[q.kind].glass && inRoom(x.at, q)), `${t} ${f}: a pane spot ${x.at} inside its glass room, never out beyond the glass`);
        }
        if (sp.crew.slice(0, 3).some((x) => x.pane) || sp.guards.slice(0, 4).some((x) => x.pane)) floorsWithGlass++;
        const old = floorSite({ tower: t, floor: f, room, lay: 3, ...(home ? { home } : {}) });
        assert.ok(!old.shapes.some((x) => x.cls === 'sp-pane'), 'a floor saved before lay 4 has no panes');
        assert.ok(!stageSpots(old, 'target', stageNeed(3)).guards.some((x) => x.pane));
      }
    }
  }
  assert.ok(paneSpots > 20, `pane spots ${paneSpots}`);
  // The owner's aim, about one fight in four (2026-12-21: 61 of the 220 floors, 28%; was 6 before lay 4).
  assert.ok(floorsWithGlass >= 55, `floors with glass among the first spots: ${floorsWithGlass}`);
});

test('the cover bar at lay 4: every tower meets it on as many floors 1-120 as at lay 3', () => {
  for (const t of Object.keys(TOWERS)) {
    const met = (lay) => Array.from({ length: 120 }, (_, i) => i + 1).filter((f) => meetsBar(stageSpots(floorSite({ tower: t, floor: f, lay }), 'target', stageNeed(4)))).length;
    const [a, b] = [met(3), met(4)];
    assert.ok(b >= a && b >= 117, `${t}: ${b} of 120 at lay 4, ${a} at lay 3`);
  }
});

test('a save from v140 mid-fight keeps its lay-3 floor and the fight\'s spots (v141)', async () => {
  let s = atWayOut(3, 'data_pull');
  s = M.resolvePending(s, 'hold');
  const old = JSON.parse(JSON.stringify(s));
  old.version = 140;
  old.activeMission.insideFloor.lay = 3;
  const spots = JSON.stringify(old.activeMission.battle.spots);
  const loaded = await S.importSave(asFile(old));
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(loaded.activeMission.insideFloor.lay, 3);
  assert.equal(JSON.stringify(loaded.activeMission.battle.spots), spots);
  assert.ok(!floorSite(loaded.activeMission.insideFloor).shapes.some((x) => x.cls === 'sp-pane'), 'a lay-3 floor is laid out as it was');
});

test('a sniper through the glass (lay 3): the perch is across the street from the glass nearest the enemies\' post, outside the floor', () => {
  for (const t of Object.keys(TOWERS)) {
    const ring = TOWERS[t].outline ?? (({ x, y, w, h }) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]])(TOWERS[t].F);
    const inside = ([x, y]) => { let n = false; ring.forEach(([x1, y1], i) => { const [x2, y2] = ring[(i + 1) % ring.length]; if ((y1 > y) !== (y2 > y) && x < x1 + ((y - y1) * (x2 - x1)) / (y2 - y1)) n = !n; }); return n; };
    for (let f = 8; f <= 60; f += 4) {
      const site = floorSite({ tower: t, floor: f, lay: 3 });
      const [[x1, y1], [x2, y2]] = site.fight.glass;
      assert.ok(ring.some(([x, y]) => x === x1 && y === y1) && ring.some(([x, y]) => x === x2 && y === y2), `${t} ${f}: the pane is a face of the glass`);
      assert.ok(!inside(site.points.perch), `${t} ${f}: the perch ${site.points.perch} is outside the floor`);
      const old = floorSite({ tower: t, floor: f, lay: 2 });
      assert.deepEqual(old.points.perch, old.points.van, 'a floor saved before keeps its perch at the lift');
      assert.equal(old.fight.glass, undefined);
    }
  }
});

test('a sniper on a job\'s floor fires from the next tower in the feed and on the map; a drone keeps the street\'s words', () => {
  const said = { rifle: 0, drone: 0 };
  for (const kit of ['rifle', 'drone']) {
    for (let seed = 1; seed <= 8; seed++) {
      let s = createNewGame({ seed, startCrew: 'fresh' });
      s.crew[3].gear.weapon = { uid: 'gT', type: kit === 'rifle' ? 'rifle' : 'smg', tier: 'standard' };
      if (kit === 'drone') s.crew[3].gear.bag = [{ at: [0, 0], item: { uid: 'gD', type: 'drone', tier: 'standard' } }];
      s.inbox = s.inbox.filter((m) => m.id !== 'welcome'); s.jobs = []; addOffer(s, 'data_pull');
      s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), 'stealth', { overwatch: { id: s.crew[3].id, kit } });
      assert.ok(s.activeMission, `${kit}: on overwatch`);
      const am = s.activeMission;
      am.step = am.queue.findIndex((q) => q.type === 'zone' && q.zone === 'out'); am.wentLoud = true; M.queueBreakout(am);
      for (let g = 0; g < 10 && !s.activeMission.pending && !s.activeMission.done; g++) s = autoStep(s, { force: true });
      if (s.activeMission.pending?.kind !== 'wayout') continue;
      s = M.resolvePending(s, 'hold');
      const b = s.activeMission.battle;
      assert.ok(b.spots.glass, 'the pane on the fight');
      const lines = playOut(s).lines.filter((l) => l.kind === 'overwatch' && /^overwatch(Hit|Miss|Crack|Out)$/.test(l.key));
      for (const l of lines) {
        if (kit === 'rifle') assert.match(l.text, /fires from the next tower/, l.text);
        else assert.match(l.text, /takes a covering shot/, l.text);
        said[kit]++;
      }
    }
  }
  assert.ok(said.rifle >= 4, `rifle lines ${said.rifle}`);
  assert.ok(said.drone >= 2, `drone lines ${said.drone}`);
});

test('the two jobs whose brief names a floor meet it laid out many ways, every one with cover for both sides, and an older save keeps its own (2026-12-29)', async () => {
  for (const [job, floor] of [['penthouse', 71], ['a_clean_record', 42]]) {
    const n = INSIDE_FIGHTS[job].layouts, home = !!INSIDE_FIGHTS[job].home, room = INSIDE_FIGHTS[job].room, all = new Set();
    for (const t of Object.keys(TOWERS)) for (let plan = 1; plan <= n; plan++) {
      const site = floorSite({ tower: t, floor, room, lay: 4, home, plan });
      assert.equal(site.floor, floor, 'still the floor the brief names');
      assert.ok(meetsBar(stageSpots(site, 'target', stageNeed(4))), `${job}, ${t}, layout ${plan}: cover for both sides`);
      all.add(JSON.stringify([site.paths, site.furniture]));
    }
    assert.equal(all.size, n * 4, `${job}: no two alike`);
    const met = new Set(Array.from({ length: 200 }, (_, i) => { const f = insideFloorFor(job, `job-${i + 1}`); assert.equal(f.floor, floor); assert.ok(f.plan >= 1 && f.plan <= n); return `${f.tower}${f.plan}`; }));
    assert.ok(met.size > 70, `${job}: ${met.size} met over 200 jobs`);
    const { plan, ...before } = insideFloorFor(job, 'job-1'); // eslint-disable-line no-unused-vars
    assert.equal(floorSite(before), towerFloor(before.tower, floor, room, 4, home), 'a floor saved without a layout is the one it was');
  }
  let s = atWayOut(4, 'penthouse'); s = M.resolvePending(s, 'hold');
  const old = JSON.parse(JSON.stringify(s)); old.version = 154; delete old.activeMission.insideFloor.plan;
  const kept = structuredClone(old.activeMission.insideFloor), loaded = await S.importSave(asFile(old));
  assert.equal(loaded.version, SAVE_VERSION);
  assert.deepEqual(loaded.activeMission.insideFloor, kept, 'the upgrade leaves a floor already made alone');
});
