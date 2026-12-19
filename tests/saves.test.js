// Save slots, automatic backups and the Ironman lock. Run with: npm test

import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { advanceDay, weeklyBill } from '../src/core/time.js';
import { homeHall, syncHalls } from '../src/core/halls.js';

// In-memory browser storage.
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};
const S = await import('../src/save/save.js');
const asFile = (state) => ({ text: async () => JSON.stringify(state) });
const days = (state, n) => { let s = state; for (let i = 0; i < n; i++) s = advanceDay(s); return s; };

beforeEach(() => store.clear());

test('a v109 tong with three halls is invited to the Silt on its next day (the third hall opens it since the rank became the division)', async () => {
  const old = createNewGame({ seed: 1 });
  old.version = 109;
  old.rank = 'district';
  old.halls.push({ ...homeHall(2, 500), district: 'nightMarket' }, { ...homeHall(2, 500), district: 'heights' });
  syncHalls(old);
  delete old.siltProgress;
  const loaded = await S.importSave(asFile(old));
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(loaded.siltProgress, null);
  const next = advanceDay(loaded);
  assert.equal(next.jobs.find((job) => job.templateId === 'above_the_waterline')?.clientId, 'ferryman');
  S.saveGame(next);
  assert.equal(S.loadGame().siltProgress, 'filters');
});

test('a v117 save mid-fight with a rifle on overwatch gets the sniper\'s HP on the perch (v118)', async () => {
  const old = createNewGame({ seed: 1 });
  old.version = 117;
  const op = old.crew[0];
  old.activeMission = { battle: { engine: 2, overwatch: { id: op.id, handle: op.handle, kit: 'rifle', value: 30, damage: 5, left: 2, heat: 1, neural: 0, vanShots: 0 } } };
  const loaded = await S.importSave(asFile(old));
  assert.equal(loaded.version, SAVE_VERSION);
  const ow = loaded.activeMission?.battle?.overwatch;
  assert.ok(ow, 'the fight survives the load'); assert.ok(ow.max > 0); assert.ok(ow.hp > 0 && ow.hp <= ow.max);
});

test('v126 (v122 on its branch): a fight in progress loads with no Grenadier on its runners (grenadier false) and plays on', async () => {
  const { buildFight, playFight } = await import('../src/core/fight.js');
  const { makeRng } = await import('../src/core/rng.js');
  const old = createNewGame({ seed: 1 });
  const b = buildFight({ type: 'holdYard', diff: 14, threat: 3, site: 'docks', crew: [old.crew[0]], approach: 'loud', risk: 'steady' }, makeRng(3));
  for (const r of b.runners) delete r.grenadier;
  old.version = 125;
  old.activeMission = { battle: b };
  const loaded = await S.importSave(asFile(old));
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(loaded.activeMission.battle.runners[0].grenadier, false);
  assert.ok(playFight(loaded.activeMission.battle, makeRng(5)).end);
});

test('v123: a fight in progress loads with no Sapper or Firestarter on its runners (sapper, fire null) and plays on', async () => {
  const { buildFight, playFight } = await import('../src/core/fight.js');
  const { makeRng } = await import('../src/core/rng.js');
  const old = createNewGame({ seed: 1 });
  const b = buildFight({ type: 'holdYard', diff: 14, threat: 3, site: 'docks', crew: old.crew.slice(0, 2), approach: 'loud', risk: 'steady' }, makeRng(3));
  for (const r of b.runners) { delete r.sapper; delete r.fire; }
  old.version = 122;
  old.activeMission = { battle: b };
  old.awayJobs = [{ id: 'away1', mission: { crewIds: old.crew.slice(0, 2).map((o) => o.id), battle: structuredClone(b) } }];
  const loaded = await S.importSave(asFile(old));
  assert.equal(loaded.version, SAVE_VERSION);
  assert.ok(loaded.awayJobs[0]?.mission?.battle, 'the crew out keeps its fight');
  for (const fight of [loaded.activeMission.battle, loaded.awayJobs[0].mission.battle]) {
    for (const r of fight.runners) { assert.equal(r.sapper, null); assert.equal(r.fire, null); }
  }
  assert.ok(playFight(loaded.activeMission.battle, makeRng(5)).end);
});

test('v121: a fight in progress loads with no born-trait or Duelist numbers on its runners (born, duel null) and plays on', async () => {
  const { buildFight, playFight } = await import('../src/core/fight.js');
  const { makeRng } = await import('../src/core/rng.js');
  const old = createNewGame({ seed: 1 });
  const b = buildFight({ type: 'holdYard', diff: 14, threat: 3, site: 'docks', crew: old.crew.slice(0, 2), approach: 'loud', risk: 'steady' }, makeRng(3));
  for (const r of b.runners) { delete r.born; delete r.duel; }
  old.version = 120;
  old.activeMission = { battle: b };
  const loaded = await S.importSave(asFile(old));
  assert.equal(loaded.version, SAVE_VERSION);
  for (const r of loaded.activeMission.battle.runners) { assert.equal(r.born, null); assert.equal(r.duel, null); }
  assert.ok(playFight(loaded.activeMission.battle, makeRng(5)).end);
});

test('v113: a fight in progress loads with no Lone Wolf on its runners (lone null) and plays on', async () => {
  const { buildFight, playFight } = await import('../src/core/fight.js');
  const { makeRng } = await import('../src/core/rng.js');
  const old = createNewGame({ seed: 1 });
  const b = buildFight({ type: 'holdYard', diff: 14, threat: 3, site: 'docks', crew: [old.crew[0]], approach: 'loud', risk: 'steady' }, makeRng(3));
  for (const r of b.runners) delete r.lone;
  old.version = 112;
  old.activeMission = { battle: b };
  const loaded = await S.importSave(asFile(old));
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(loaded.activeMission.battle.runners[0].lone, null);
  assert.ok(playFight(loaded.activeMission.battle, makeRng(5)).end);
});

test('v117: a v116 save (from main) has its beds laid as dorms, the same beds as before', async () => {
  const old = createNewGame({ seed: 1 });
  const { bedsOf } = await import('../src/core/halls.js');
  const beds = bedsOf(old.halls[0]);
  for (const h of old.halls) { h.beds = beds; delete h.rooms; delete h.floors; }
  old.version = 116;
  const loaded = await S.importSave(asFile(old));
  assert.equal(loaded.version, SAVE_VERSION);
  assert.ok(loaded.halls[0].rooms.some((r) => r.kind === 'dorm'), 'dorms');
  assert.equal(loaded.halls[0].beds, undefined);
  assert.ok(beds > 0);
  assert.equal(bedsOf(loaded.halls[0]), beds);
});

test('the old single save moves into slot 1 untouched', () => {
  const old = createNewGame({ seed: 1 });
  store.set('syndicate-save-v1', JSON.stringify(old));
  assert.equal(S.getActiveSlot(), 1);
  assert.equal(S.loadGame().seed, old.seed);
  assert.equal(store.has('syndicate-save-v1'), false);
});

test('three independent slots', () => {
  for (const n of [1, 2, 3]) {
    S.setActiveSlot(n);
    S.saveGame(createNewGame({ seed: n * 100, difficulty: n === 3 ? 'story' : 'standard' }));
  }
  const slots = S.listSlots();
  assert.equal(slots.length, S.SLOT_COUNT);
  assert.deepEqual(slots.map((s) => s.difficulty), ['standard', 'standard', 'story']);
  assert.equal(S.loadGame(2).seed, 200);
  S.deleteSlot(2);
  assert.equal(S.listSlots()[1].empty, true);
  assert.equal(S.loadGame(1).seed, 100, 'other slots untouched');
});

test('automatic backup is taken once per in-game week', () => {
  S.setActiveSlot(1);
  let s = createNewGame({ seed: 5 });
  S.saveGame(s);
  assert.equal(S.loadBackup().day, 1);
  s = days(s, 3); S.saveGame(s);
  assert.equal(S.loadBackup().day, 1, 'same week: backup unchanged');
  s = days(s, 4); S.saveGame(s); // day 8 = next Monday
  assert.equal(S.loadBackup().day, 8, 'new week: backup refreshed');
});

test('a new game in a slot replaces the old backup', () => {
  S.setActiveSlot(1);
  S.saveGame(days(createNewGame({ seed: 6 }), 9));
  S.deleteSlot(1);
  S.saveGame(createNewGame({ seed: 7 }));
  assert.equal(S.loadBackup().seed, 7);
});

test('Ironman: no automatic backups', () => {
  S.setActiveSlot(1);
  S.saveGame(createNewGame({ seed: 8, difficulty: 'ironman' }));
  assert.equal(S.loadBackup(), null);
});

test('Ironman: an older copy of the run is refused, the current one loads', async () => {
  S.setActiveSlot(1);
  let s = createNewGame({ seed: 9, difficulty: 'ironman' });
  S.saveGame(s);
  const exported = structuredClone(s); // what "Export save file" would write now
  s = advanceDay(s); S.saveGame(s);
  s = advanceDay(s); S.saveGame(s);
  await assert.rejects(S.importSave(asFile(exported)), /rolled back/);
  const current = await S.importSave(asFile(s));
  assert.equal(current.day, s.day);
});

test('Ironman: a run this browser has never seen can be loaded (moving devices)', async () => {
  S.setActiveSlot(1);
  const s = createNewGame({ seed: 10, difficulty: 'ironman' });
  S.saveGame(s);
  const file = structuredClone(s);
  store.clear(); // a different browser
  assert.equal((await S.importSave(asFile(file))).seed, 10);
});

test('Standard saves can always be re-imported', async () => {
  S.setActiveSlot(1);
  let s = createNewGame({ seed: 11 });
  S.saveGame(s);
  const old = structuredClone(s);
  s = days(s, 5); S.saveGame(s);
  assert.equal((await S.importSave(asFile(old))).day, 1);
});

test('backup reminder is due after 28 days without an export', () => {
  const s = createNewGame({ seed: 12 });
  s.day = 20; assert.equal(S.backupDue(s), false);
  s.day = 28; assert.equal(S.backupDue(s), true);
  s.lastBackupDay = 25; assert.equal(S.backupDue(s), false);
});

test('a v9 save upgrades to v10 with heat notice fields', async () => {
  const { SAVE_VERSION } = await import('../src/core/state.js');
  const v9 = createNewGame({ seed: 14 });
  delete v9.heatNoticeDay; delete v9.heatWatched;
  v9.version = 9;
  v9.heat = 7;
  const loaded = await S.importSave(asFile(v9));
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(loaded.heatNoticeDay, null);
  assert.equal(loaded.heatWatched, false);
  assert.equal(loaded.heat, 7, 'heat itself is untouched');
});

test('cash at the start of the day is recorded for the daily change', () => {
  let s = createNewGame({ seed: 30 });
  assert.equal(s.dayStartCash, s.cash, 'a new game starts with no change');
  s.cash += 500; // a job paid out today
  s = days(s, 1);
  assert.equal(s.dayStartCash, s.cash, 'a new day starts from what you had');
  s = days(s, 4); // day 6 -> day 7 is Sunday: wages and rent go out that morning
  const before = s.cash;
  s = days(s, 1);
  assert.equal(s.dayStartCash, before);
  assert.ok(s.cash < s.dayStartCash, "Sunday's bills show as today's change");
});

test('a v12 save upgrades to v13 with today\'s starting cash', async () => {
  const v12 = createNewGame({ seed: 31 });
  delete v12.dayStartCash;
  v12.version = 12;
  const loaded = await S.importSave(asFile(v12));
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(loaded.dayStartCash, loaded.cash);
});

test('the bill shown before Sunday is what Sunday takes', () => {
  let s = days(createNewGame({ seed: 32 }), 5); // Saturday
  const { total } = weeklyBill(s);
  const before = s.cash;
  s = days(s, 1);
  assert.equal(before - s.cash, total);
});

test('money in messages reads like money', () => {
  const s = days(createNewGame({ seed: 33 }), 6); // Sunday: the week settles
  const week = s.inbox.find((m) => m.type === 'finance');
  assert.match(week.body, /Wages ¥[\d,]+, rent ¥[\d,]+\. Paid ¥[\d,]+\. Cash now -?¥[\d,]+\./);
});

test('a save that can\'t be opened is kept aside with its backup, never lost to the fresh game', () => {
  // Day 30 in slot 1, with its weekly backup; then a newer version of the game saves over it.
  const old = days(createNewGame({ seed: 3 }), 30);
  S.saveGame(old);
  const newer = { ...old, version: SAVE_VERSION + 1, day: 31 };
  store.set('syndicate-slot-1', JSON.stringify(newer));
  const backupBefore = store.get('syndicate-slot-1-backup');

  // This (older) copy of the game can't open it: it keeps it aside and says what happened.
  assert.equal(S.loadGame(), null);
  const kept = S.unreadableSave();
  assert.equal(kept.day, 31);
  assert.equal(kept.newer, true);
  assert.match(kept.reason, /newer version/);

  // The fresh game it starts saves over the slot and its backup; the kept copy is untouched.
  S.saveGame(createNewGame({ seed: 4 }));
  assert.notEqual(store.get('syndicate-slot-1-backup'), backupBefore);
  assert.throws(() => S.restoreUnreadable(), /newer version/, 'still too new for this copy');
  assert.ok(S.unreadableSave(), 'a failed restore keeps it');
  // Loading the slot again (the fresh game) doesn't replace what was kept.
  assert.ok(S.loadGame());
  assert.equal(S.unreadableSave().day, 31);

  // Once the game is updated it opens: the save and its backup come back, and nothing is kept any more.
  const stored = JSON.parse(store.get('syndicate-slot-1-unreadable'));
  store.set('syndicate-slot-1-unreadable', JSON.stringify({ ...stored, raw: JSON.stringify({ ...newer, version: SAVE_VERSION }) }));
  const back = S.restoreUnreadable();
  assert.equal(back.day, 31);
  assert.equal(store.get('syndicate-slot-1-backup'), backupBefore);
  assert.equal(S.unreadableSave(), null);
});

test('damaged save data is kept as it was, and can be thrown away', () => {
  store.set('syndicate-slot-2', '{"version": 26, "day": 12, broken');
  assert.equal(S.loadGame(2), null);
  const kept = S.unreadableSave(2);
  assert.equal(kept.newer, false);
  assert.equal(kept.day, null);
  assert.equal(JSON.parse(store.get('syndicate-slot-2-unreadable')).raw, '{"version": 26, "day": 12, broken');
  assert.throws(() => S.restoreUnreadable(2));
  S.discardUnreadable(2);
  assert.equal(S.unreadableSave(2), null);
});

// 2026-11-04: the tong's rank replaces tier (v34).
test('a v33 save upgrades its tier to the tong rank', async () => {
  const { rankOf } = await import('../src/core/tong.js');
  const s = createNewGame({ seed: 41, startCrew: 'fresh' });
  delete s.rank;
  s.tier = 'street';
  s.version = 33;
  const loaded = await S.importSave({ text: async () => JSON.stringify(s) });
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(loaded.tier, undefined);
  assert.equal(loaded.rank, undefined, 'v111 drops the field: the rank is the division');
  assert.equal(rankOf(loaded).name, 'Back Rooms');
  assert.equal(rankOf(createNewGame({ seed: 41, startCrew: 'fresh' })).id, 'backRooms', 'new games start in the Back Rooms');
});

test('a v107 save drops its hall rank and the your_tier talk; a let-go name\'s rung becomes its old house\'s division (v111)', async () => {
  const { rankOf } = await import('../src/core/tong.js');
  const s = createNewGame({ seed: 42, startCrew: 'fresh' });
  assert.ok(s.pyramid && s.rivals, 'a new game has the pyramid');
  s.rank = 'street'; s.rivals.playerRank = 'street'; s.version = 107;
  s.rivals.word.push({ kind: 'your_tier', refs: ['rank:street'], day: s.day });
  const house = s.rivals.tongs.find((t) => t.status === 'active' && t.division != null);
  const card = s.rivals.cards.find((c) => !c.tongId) ?? s.rivals.cards[0];
  card.fromTong = house.id; card.fromTier = 4;
  const loaded = await S.importSave({ text: async () => JSON.stringify(s) });
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(loaded.rank, undefined);
  assert.equal(loaded.rivals.playerRank, undefined);
  assert.ok(!loaded.rivals.word.some((w) => w.kind === 'your_tier'));
  assert.equal(loaded.rivals.cards.find((c) => c.id === card.id).fromTier, house.division);
  assert.equal(rankOf(loaded).id, 'backRooms', 'the rank reads the division');
});

test('a v35 save gives each offer on the board its template days', async () => {
  const s = createNewGame({ seed: 43, startCrew: 'fresh' });
  for (const j of s.jobs) delete j.days;
  s.version = 35;
  const loaded = await S.importSave({ text: async () => JSON.stringify(s) });
  assert.equal(loaded.version, SAVE_VERSION);
  const { templateById } = await import('../src/core/jobs.js');
  for (const j of loaded.jobs) assert.equal(j.days, templateById(j.templateId).days);
});

// 2026-11-08: driving is piloting (v51).
test('a v50 save renames driving to piloting everywhere it was kept', async () => {
  const s = createNewGame({ seed: 47, startCrew: 'fresh' });
  const op = s.crew[0];
  op.stats.driving = op.stats.piloting; delete op.stats.piloting;
  op.potential = { driving: 17 }; op.progress = { driving: 3 };
  op.growthLog = [{ stat: 'driving', to: 12 }];
  s.jobs[0].keyStats = ['driving', 'cool'];
  s.version = 50;
  const text = JSON.stringify(s);
  assert.match(text, /driving/);
  const loaded = await S.importSave({ text: async () => text });
  assert.equal(loaded.version, SAVE_VERSION);
  assert.doesNotMatch(JSON.stringify(loaded), /"driving"/);
  const o = loaded.crew[0];
  assert.equal(o.stats.piloting, s.crew[0].stats.driving);
  assert.equal(o.potential.piloting, 17);
  assert.deepEqual(loaded.jobs[0].keyStats, ['piloting', 'cool']);
});

// 2026-11-11: endurance, the eighth stat (v61; battle rework spec section 10a).
test('a v60 save gives every stored runner a seeded endurance and changes no other stat', async () => {
  const s = createNewGame({ seed: 61, startCrew: 'fresh' });
  const strip = (op) => { delete op.stats.endurance; if (op.potential) delete op.potential.endurance; if (op.startStats) delete op.startStats.endurance; };
  for (const op of [...s.crew, ...(s.freelancers ?? []), ...(s.recruits ?? [])]) strip(op);
  s.activeMission = { battle: { round: 1 } };
  s.version = 60;
  const text = JSON.stringify(s);
  const loaded = await S.importSave({ text: async () => text });
  const again = await S.importSave({ text: async () => text });
  assert.equal(loaded.version, SAVE_VERSION);
  for (const [i, op] of loaded.crew.entries()) {
    const was = s.crew[i];
    for (const k of Object.keys(was.stats)) assert.equal(op.stats[k], was.stats[k], `${op.handle} ${k} unchanged`);
    assert.ok(op.stats.endurance >= 1 && op.stats.endurance <= 20, `${op.handle} endurance ${op.stats.endurance}`);
    assert.ok(op.potential.endurance >= op.stats.endurance, 'a ceiling at or above it');
    assert.equal(op.startStats.endurance, op.stats.endurance, 'counted from the day they joined, so no growth is invented');
    assert.equal(op.stats.endurance, again.crew[i].stats.endurance, 'the same save gives the same endurance');
  }
  for (const op of [...loaded.freelancers, ...loaded.recruits]) assert.ok(op.stats.endurance >= 1);
  assert.equal(loaded.activeMission.battle.engine, 1, 'a fight in progress finishes on the old code');
  assert.equal(loaded.rngCounter, s.rngCounter, 'no roll moved');
});

// 2026-11-30: the stat line grows to 18 (v94; drafts/PROPOSAL-stats.md). Ten new keys, seeded from the old eight.
test('a v93 save gives every stored runner the ten new stats and changes none of the old eight', async () => {
  const s = createNewGame({ seed: 94, startCrew: 'fresh' });
  const NEW = ['closeCombat', 'marksmanship', 'demolitions', 'strength', 'agility', 'speed', 'awareness', 'judgement', 'teamwork', 'leadership'];
  const strip = (op) => { for (const f of ['stats', 'potential', 'startStats']) for (const k of NEW) delete op[f]?.[k]; };
  for (const op of [...s.crew, ...(s.freelancers ?? []), ...(s.recruits ?? [])]) strip(op);
  s.version = 93;
  const text = JSON.stringify(s);
  const loaded = await S.importSave({ text: async () => text });
  const again = await S.importSave({ text: async () => text });
  assert.equal(loaded.version, SAVE_VERSION);
  for (const [i, op] of loaded.crew.entries()) {
    const was = s.crew[i];
    for (const k of Object.keys(was.stats)) assert.equal(op.stats[k], was.stats[k], `${op.handle} ${k} unchanged`);
    for (const k of NEW) {
      assert.ok(op.stats[k] >= 1 && op.stats[k] <= 20, `${op.handle} ${k} ${op.stats[k]}`);
      assert.ok(op.potential[k] >= op.stats[k], `${op.handle} ${k}: a ceiling at or above it`);
      assert.equal(op.startStats[k], op.stats[k], 'no growth is invented');
      assert.equal(op.stats[k], again.crew[i].stats[k], 'the same save gives the same stats');
    }
  }
  for (const op of [...loaded.freelancers, ...loaded.recruits]) for (const k of NEW) assert.ok(op.stats[k] >= 1, `${op.handle} ${k}`);
  assert.equal(loaded.rngCounter, s.rngCounter, 'no roll moved');
});

// 2026-12-01: fights read the new stats (v95; drafts/PROPOSAL-stats.md section 11). A fight saved mid-way plays on as it began.
test('a v94 save with a fight in progress: its runners shoot as before, nobody is close, and a shot reads Nerve alone', async () => {
  const F = await import('../src/core/fight.js');
  const { makeRng } = await import('../src/core/rng.js');
  const s = createNewGame({ seed: 2 });
  const b = F.buildFight({ type: 'holdYard', diff: 12, threat: 3, site: 'docks', crew: s.crew.slice(0, 2), approach: 'loud', risk: 'steady' }, makeRng(1));
  for (const r of b.runners) { for (const k of ['melee', 'close', 'closeRoll', 'closeHit', 'fuse', 'corner']) delete r[k]; for (const k of ['closeCombat', 'strength', 'agility', 'speed']) delete r.stats[k]; }
  s.activeMission = { battle: b, queue: [], log: [] };
  s.version = 94;
  const loaded = await S.importSave(asFile(s));
  assert.equal(loaded.version, SAVE_VERSION);
  for (const r of loaded.activeMission.battle.runners) {
    assert.deepEqual([r.melee, r.close, r.closeRoll, r.fuse, r.corner], [false, null, 0, 0, 0]);
    assert.equal(r.closeHit, r.hit);
    assert.equal(F.dodgeOf(r), r.stats.cool.value, 'no Agility on a saved fight: the shot reads Nerve, as it did');
  }
});

// 2026-12-01: leaders (v96; drafts/PROPOSAL-stats.md section 12). A run out when the save was made has no named leaders and no steady hand.
test('a v95 save with a run out and a fight in progress: no leaders, no steady hand, and the fight has no lead', async () => {
  const F = await import('../src/core/fight.js');
  const { makeRng } = await import('../src/core/rng.js');
  const s = createNewGame({ seed: 2 });
  const b = F.buildFight({ type: 'holdYard', diff: 12, threat: 3, site: 'docks', crew: s.crew.slice(0, 2), approach: 'loud', risk: 'steady' }, makeRng(1));
  delete b.lead;
  s.activeMission = { battle: b, queue: [], log: [] };
  s.version = 95;
  const loaded = await S.importSave(asFile(s));
  assert.equal(loaded.version, SAVE_VERSION);
  assert.deepEqual(loaded.activeMission.leaders, { inside: null, chair: null });
  assert.equal(loaded.activeMission.steady, 0);
  assert.equal(loaded.activeMission.battle.lead, null);
  assert.equal(F.leaderNerve(loaded.activeMission.battle, loaded.activeMission.battle.runners[1]), 0);
});

// 2026-12-01: the job's new stats (v97; drafts/PROPOSAL-stats.md section 13). A run out when the save was made has thrown no charges and spotted nothing.
test('a v96 save with runs out: no charges thrown, no twist spotted', async () => {
  const s = createNewGame({ seed: 3 });
  s.activeMission = { queue: [], log: [], leaders: { inside: null, chair: null }, steady: 0 };
  s.awayJobs = [{ id: 'j1', mission: { crewIds: [], queue: [], log: [], away: { beats: 0 } } }];
  s.version = 96;
  const loaded = await S.importSave(asFile(s));
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(loaded.activeMission.blasted, false);
  assert.equal(loaded.activeMission.spotted, null);
  assert.equal(loaded.awayJobs[0].mission.blasted, false);
  assert.equal(loaded.awayJobs[0].mission.spotted, null);
});

// 2026-12-02: a read of a name remembers the scout's Judgement (v98). A read made before it: Judgement 0, the error as it was.
test('a v97 save: every read of a name gets Judgement 0', async () => {
  const s = createNewGame({ seed: 3 });
  const [a, b] = s.rivals.cards;
  s.rivals.scouted = { [a.id]: { level: 1, day: 1, band: 'pro', tongId: null }, [b.id]: 2 };
  s.version = 97;
  const loaded = await S.importSave(asFile(s));
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(loaded.rivals.scouted[a.id].judgement, 0);
  assert.equal(loaded.rivals.scouted[b.id], 2, 'a bare number (before E3) is left as it was');
});

// 2026-12-03: an extraction's ride (v101; a job's `pickup`, Last Tether's launch). A fight going when the save was made reads as the van.
test('a v100 save with a fight in progress: the fight gets no ride, and its lines still say van', async () => {
  const F = await import('../src/core/fight.js');
  const { makeRng } = await import('../src/core/rng.js');
  const { lineText } = await import('../src/core/fighttext.js');
  const s = createNewGame({ seed: 2 });
  const b = F.buildFight({ type: 'holdExtract', diff: 12, threat: 3, site: 'docks', crew: s.crew.slice(0, 2), approach: 'loud', risk: 'steady' }, makeRng(1));
  delete b.ride;
  s.activeMission = { battle: b, queue: [], log: [] };
  s.version = 100;
  const loaded = await S.importSave(asFile(s));
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(loaded.activeMission.battle.ride, null);
  assert.match(lineText('vanHeld', { rounds: 2 }), /^The van holds/);
});

// 2026-12-06: the folding bow (v108). An old save's armoury gets this week's bows at once; its other shelves stay as they were.
test('a v107 save: the armoury gains a shelf of bows and keeps its guns', async () => {
  const { ARMOURY_STOCK } = await import('../src/data/gearLooks.js');
  const s = createNewGame({ seed: 4 });
  s.armoury.offers = s.armoury.offers.filter((o) => o.type !== 'bow');
  const guns = structuredClone(s.armoury.offers);
  s.version = 107;
  const loaded = await S.importSave(asFile(s));
  assert.equal(loaded.version, SAVE_VERSION);
  const bows = loaded.armoury.offers.filter((o) => o.type === 'bow');
  assert.equal(bows.length, ARMOURY_STOCK.bow.standard + ARMOURY_STOCK.bow.verified);
  for (const o of bows) assert.ok(o.name && o.look?.frame);
  assert.deepEqual(loaded.armoury.offers.filter((o) => o.type !== 'bow'), guns);
});

// 2026-12-07: the Stringer (v109). A fight saved mid-round before it has no `quiet`: it loads, and is never a ghost fight.
test('a v108 save with a fight under way loads, and that fight is never a ghost fight', async () => {
  const F = await import('../src/core/fight.js');
  const { ghostOf } = await import('../src/core/runfight.js');
  const { makeRng } = await import('../src/core/rng.js');
  const s = createNewGame({ seed: 5 });
  const b = F.buildFight({ type: 'holdExtract', diff: 12, threat: 3, site: 'docks', crew: s.crew.slice(0, 2), approach: 'stealth', risk: 'steady' }, makeRng(1));
  delete b.quiet; delete b.bowDrops; delete b.firstArrow;
  s.activeMission = { battle: b, queue: [], log: [], extraHeat: 2 };
  s.version = 108;
  const loaded = await S.importSave(asFile(s));
  assert.equal(loaded.version, SAVE_VERSION);
  const lb = loaded.activeMission.battle;
  lb.runners[0].stringer = true; lb.bowDrops = 1; // even with a Stringer and a bow kill, an old fight's guns are unknown
  assert.equal(ghostOf(loaded.activeMission, lb), null);
});

// 2026-12-10: the Liner, the laser blaster (v114). An old save's armoury gets this week's Liners at once; its other shelves stay as they were.
test('a v112 save: the armoury gains a shelf of Liners and keeps its guns', async () => {
  const { ARMOURY_STOCK } = await import('../src/data/gearLooks.js');
  const s = createNewGame({ seed: 4 });
  s.armoury.offers = s.armoury.offers.filter((o) => o.type !== 'liner');
  const guns = structuredClone(s.armoury.offers);
  s.version = 112;
  const loaded = await S.importSave(asFile(s));
  assert.equal(loaded.version, SAVE_VERSION);
  const liners = loaded.armoury.offers.filter((o) => o.type === 'liner');
  assert.equal(liners.length, ARMOURY_STOCK.liner.standard + ARMOURY_STOCK.liner.verified);
  for (const o of liners) assert.ok(o.name && o.look?.frame && o.look.glow);
  assert.deepEqual(loaded.armoury.offers.filter((o) => o.type !== 'liner'), guns);
});

// 2026-12-10: a Liner is built from parts (v115). Every Liner already in a save gets parts from its frame and key, and keeps the rest of its
// look and its name; loading twice gives the same parts.
test('a v114 save: every Liner gains its parts, the same each load, and keeps its look and name', async () => {
  const { makeItem } = await import('../src/core/gear.js');
  const s = createNewGame({ seed: 4 });
  const owned = makeItem(s, 'liner', 'verified');
  const stashed = makeItem(s, 'liner', 'standard');
  for (const it of [owned, stashed, ...s.armoury.offers.filter((o) => o.type === 'liner')]) delete it.look.parts;
  s.crew[0].gear.bag = [{ item: owned, x: 0, y: 0 }];
  s.stash = [...(s.stash ?? []), stashed];
  const before = { look: structuredClone(owned.look), name: owned.name };
  s.version = 114;
  const a = await S.importSave(asFile(s));
  const b = await S.importSave(asFile(s));
  assert.equal(a.version, SAVE_VERSION);
  const all = (st) => [st.crew[0].gear.bag[0].item, st.stash.at(-1), ...st.armoury.offers.filter((o) => o.type === 'liner')];
  for (const it of all(a)) assert.ok(it.look.parts?.body && it.look.parts.nums?.body > 0, 'parts rolled');
  assert.deepEqual(all(a).map((i) => i.look.parts), all(b).map((i) => i.look.parts), 'the same every load');
  const { parts, ...rest } = a.crew[0].gear.bag[0].item.look;
  assert.deepEqual(rest, before.look, 'frame, finish, mod, charm and glow kept');
  assert.equal(a.crew[0].gear.bag[0].item.name, before.name, 'its name kept');
});

// 2026-12-10: rifles and sidearms built from parts (v116). This week's shelf gets parts; a gun anyone already owns keeps its look (no parts).
test('a v115 save: the shelf\'s rifles and sidearms gain parts, owned guns keep their look untouched', async () => {
  const { makeItem } = await import('../src/core/gear.js');
  const s = createNewGame({ seed: 6 });
  const owned = makeItem(s, 'rifle', 'verified');
  delete owned.look.parts;
  s.stash = [...(s.stash ?? []), owned];
  const shelf = s.armoury.offers.filter((o) => o.type === 'rifle' || o.type === 'pistol');
  assert.ok(shelf.length > 0);
  for (const o of shelf) delete o.look.parts;
  const before = structuredClone(owned);
  s.version = 115;
  const a = await S.importSave(asFile(s));
  assert.equal(a.version, SAVE_VERSION);
  for (const o of a.armoury.offers.filter((x) => x.type === 'rifle' || x.type === 'pistol')) assert.ok(o.look.parts?.dress, `${o.type} on the shelf has parts`);
  assert.deepEqual(a.stash.at(-1), before, 'an owned rifle is untouched');
});

// 2026-12-16: the shotgun (v132). An old save's armoury gets this week's shotguns at once, built from parts; its other shelves stay as they were.
test('a v131 save: the armoury gains a shelf of shotguns and keeps its guns', async () => {
  const { ARMOURY_STOCK } = await import('../src/data/gearLooks.js');
  const s = createNewGame({ seed: 4 });
  s.armoury.offers = s.armoury.offers.filter((o) => o.type !== 'shotgun');
  const guns = structuredClone(s.armoury.offers);
  s.version = 131;
  const loaded = await S.importSave(asFile(s));
  assert.equal(loaded.version, SAVE_VERSION);
  const shotguns = loaded.armoury.offers.filter((o) => o.type === 'shotgun');
  assert.equal(shotguns.length, ARMOURY_STOCK.shotgun.standard + ARMOURY_STOCK.shotgun.verified);
  for (const o of shotguns) assert.ok(o.name && o.look?.frame && o.look.parts);
  assert.deepEqual(loaded.armoury.offers.filter((o) => o.type !== 'shotgun'), guns);
});

// 2026-12-16: the shotgun's cone (v133). A fight saved before has no stance fields: it loads as it was, everyone in cover, on their own call.
test('a v132 save upgrades to the cone with its fight untouched', async () => {
  const s = createNewGame({ seed: 4 });
  s.version = 132;
  const before = structuredClone(s);
  const loaded = await S.importSave(asFile(s));
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(loaded.activeMission?.battle?.stepCall, before.activeMission?.battle?.stepCall);
  assert.deepEqual(loaded.crew.map((o) => o.id), before.crew.map((o) => o.id));
});

// 2026-12-17: the shotgun's pieces (v134). A runner saved before has no shotgun jobs counted: it loads with none, the pieces not yet offered.
test('a v133 save upgrades to the shotgun pieces with its crew untouched', async () => {
  const s = createNewGame({ seed: 5 });
  s.version = 133;
  const before = structuredClone(s);
  const loaded = await S.importSave(asFile(s));
  assert.equal(loaded.version, SAVE_VERSION);
  assert.deepEqual(loaded.crew.map((o) => o.track?.shotgun ?? 0), before.crew.map(() => 0));
  assert.deepEqual(loaded.crew.map((o) => o.id), before.crew.map((o) => o.id));
});

// 2026-12-19: the way out (v135). A save mid-fight from before has no run or arrival shot: it loads as it was, the fight unchanged.
test('a v134 save upgrades to the way out with its fight untouched', async () => {
  const s = createNewGame({ seed: 5 });
  s.version = 134;
  const before = structuredClone(s);
  const loaded = await S.importSave(asFile(s));
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(loaded.activeMission?.battle?.run, before.activeMission?.battle?.run);
  assert.equal(loaded.activeMission?.pending?.kind, before.activeMission?.pending?.kind);
  assert.deepEqual(loaded.crew.map((o) => o.id), before.crew.map((o) => o.id));
});

// 2026-12-19: inside floors, slice 2 (v136). A fight saved before has no help door on its spots: it loads as it was, the help still
// coming in from behind the crew, and the job stays on its own map.
test('a v135 save upgrades to inside floors with its fight untouched', async () => {
  const s = createNewGame({ seed: 5 });
  s.version = 135;
  const before = structuredClone(s);
  const loaded = await S.importSave(asFile(s));
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(loaded.activeMission?.insideFloor, before.activeMission?.insideFloor);
  assert.equal(loaded.activeMission?.battle?.spots?.helpDoor, before.activeMission?.battle?.spots?.helpDoor);
  assert.deepEqual(loaded.crew.map((o) => o.id), before.crew.map((o) => o.id));
});
