// Raids in waves (2026-12-15, owner; drafts/PROPOSAL-more-fights.md Part 4): only the bigger raids come in waves, scaled to the tong's
// division (more raiders, weaker, early on), and each force's boss comes with the last wave (WORLD.md, power map).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { raidWaves, raidLevel, raidersLine } from '../src/core/raids.js';
import { buildFight, startRound, playRound, enemiesUp, canFreeze } from '../src/core/fight.js';
import { RAID_WAVES } from '../src/data/raids.js';
import { ENEMIES, ENEMY_HIT } from '../src/data/fights.js';
import { makeRng } from '../src/core/rng.js';

const game = (division = 0) => { const s = createNewGame({ seed: 3, startCrew: 'fresh' }); s.pyramid.division = division; return s; };
const raid = (district, by = 'police', id = `raid-${district}-1`) => ({ id, district, by });

test('only a big raid comes in waves, and the boss comes with the last one', () => {
  const s = game();
  assert.equal(raidWaves(s, raid('docks'), RAID_WAVES.bigAt - 1), null, 'a small raid comes all at once');
  const w = raidWaves(s, raid('docks'), RAID_WAVES.bigAt);
  assert.equal(w.left.length, 3);
  for (const [i, x] of w.left.entries()) {
    const raiders = x.kinds.filter((k) => k !== 'policeGunDrone');
    assert.ok(raiders.length >= 3 && raiders.length <= 4, 'three or four raiders a wave');
    assert.equal(x.kinds.includes('policeGunDrone'), i === w.left.length - 1, 'the police gun drone only with the last wave');
  }
});

test('a raid scales to the tong\'s division: many weak raiders early, fewer tougher ones later', () => {
  const early = raidWaves(game(0), raid('docks'), 3);
  assert.equal(raidLevel(game(0)), 1);
  assert.deepEqual([early.body.hp, early.body.absorb], [5, 0], 'one hit drops an early raider');
  const later = raidWaves(game(3), raid('docks'), 3); // the Districts
  assert.equal(raidLevel(game(3)), 3);
  assert.equal(later.left.length, 3);
  assert.deepEqual([later.body.hp, later.body.absorb], [15, 0], 'tougher raiders, still no plates (2026-12-15 sim)');
  assert.deepEqual([raidWaves(game(4), raid('docks'), 3).body.hp, raidWaves(game(4), raid('docks'), 3).body.absorb], [20, 0], 'level 4: tougher, still no plates');
  assert.ok(raidWaves(game(5), raid('docks'), 3).body.absorb >= 1, 'plates at level 5 (two at home can still hold, 2026-12-15)');
  assert.ok(later.body.boss.hp > early.body.boss.hp);
  const count = (w) => w.left.flatMap((x) => x.kinds).length;
  assert.ok(count(early) >= 10, `still a lot of them early on (${count(early)})`);
});

test('each force has its own boss and raiders', () => {
  const s = game();
  const kinds = (r) => raidWaves(s, r, 4).left.flatMap((x) => x.kinds);
  assert.ok(kinds(raid('docks')).includes('policeGunDrone'));
  assert.ok(kinds(raid('heights')).includes('juggernaut'));
  assert.ok(kinds(raid('heights')).every((k) => ['secforce', 'juggernaut'].includes(k)));
  assert.ok(kinds(raid('docks', 'redLanterns')).includes('redPole'));
  const fan = kinds(raid('nightMarket', 'silverFan'));
  assert.ok(fan.includes('whiteFan') && fan.filter((k) => k !== 'whiteFan').every((k) => k === 'collector'), 'the Silver Fan send collectors');
  const red = raid('docks', 'redLanterns');
  assert.match(raidersLine(s, { ...red, waves: raidWaves(s, red, 4) }), /the Red Pole comes with the last wave\. If the Red Pole goes down, the people with them will run\./);
});

// A big raid's fight, built straight from its waves.
function hall(waves, seed = 5) {
  const s = createNewGame({ seed, startCrew: 'fresh' });
  const crew = s.crew.slice(0, 3);
  return buildFight({ type: 'holdHall', diff: 0, threat: 3, site: 'docks', crew, approach: 'loud', raid: { kinds: [], waves, cap: 3 } }, makeRng(seed));
}

test('the waves come in one by one: on time, or as soon as the last is down; the hall is not held before the last', () => {
  const w = raidWaves(game(), raid('docks'), 3);
  const b = hall(w);
  assert.equal(b.enemies.length, w.left[0].kinds.length, 'the first wave is at the door');
  assert.equal(b.cap, null);
  assert.ok(b.enemies.every((e) => e.hp === 5 && e.absorb === 0));
  const rng = makeRng(9);
  startRound(b, rng); // round 1
  assert.equal(b.waves.left.length, 2, 'no second wave in round 1');
  for (const e of b.enemies) e.out = true; // the first wave is down
  b.drawn = false;
  startRound(b, rng); // round 2: the next wave comes at once
  assert.equal(b.waves.left.length, 1, 'the next wave came as soon as the last was down');
  assert.ok(enemiesUp(b).length >= 3);
});

test('a big raid plays out: the boss is tough, never freezes, and when it goes down the rest run', () => {
  let downed = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const b = hall(raidWaves(game(), raid('docks', 'redLanterns', `raid-docks-${seed}`), 3), seed);
    const rng = makeRng(seed * 7);
    const said = [];
    while (!b.end && b.round < 40) said.push(...playRound(b, rng).lines);
    const boss = b.enemies.find((e) => e.kind === 'redPole');
    assert.ok(b.end, `seed ${seed}: the raid ends`);
    if (!boss) continue; // the defenders gave up before the last wave
    assert.ok(boss.max >= 30 && boss.absorb >= 0);
    assert.equal(canFreeze(boss), false, 'a boss chills but never freezes');
    if (boss.out) { // every enforcer still standing ran, though an enforcer alone never breaks (no fleeBelow)
      downed += 1;
      assert.ok(b.waves.broke);
      assert.equal(b.enemies.filter((e) => !e.out && !e.fled).length, 0, `seed ${seed}: nobody stays once the Red Pole is down`);
      assert.match(said.map((l) => l.text ?? '').join(' '), /The Red Pole is down/);
    }
  }
  assert.ok(downed > 0, 'some defenders put the Red Pole down');
});

test('while the White Paper Fan stands, a collector\'s shot hits harder, and the screen shows it before it lands', () => {
  const b = hall(raidWaves(game(), raid('nightMarket', 'silverFan'), 3));
  while (b.waves.left.length) { for (const e of enemiesUp(b)) e.out = true; b.drawn = false; startRound(b, makeRng(b.round + 1)); }
  const fan = b.enemies.find((e) => e.kind === 'whiteFan');
  assert.ok(fan && !fan.out);
  for (const e of b.enemies) e.approaching = false; // past their first round in
  b.threats = []; b.drawn = false; b.round -= 1; startRound(b, makeRng(77));
  const shots = b.threats.filter((t) => t.kind === 'aim' && b.enemies.find((e) => e.n === t.enemy).kind === 'collector');
  assert.ok(shots.length, 'a collector aims');
  for (const t of shots) {
    const e = b.enemies.find((x) => x.n === t.enemy);
    assert.ok(e.hit <= ENEMY_HIT.collector, 'a big raid\'s raider hits for its division\'s hit at most');
    assert.ok(t.hit >= e.hit + ENEMIES.whiteFan.rally.hit - 1, `the Fan's rally is in the shown hit (${t.hit} on a ${e.hit} hit)`);
  }
});
