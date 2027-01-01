// Nobody dashes across the fight map (owner, 2026-12-30: "snapping around the map"): a run takes as long as the way is, and the shooting waits for it.
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { stageScript, runMs, RUN } = await import('../src/ui/fightstage.js');
const { kitOf } = await import('../src/ui/fightkit.js');

const unit = (side, at, more = {}) => ({ side, at, stance: 'up', cover: 'half', entrance: [400, 20], ...more });
const cue = (units, lines = []) => ({ phase: 'round', round: 2, lines, beats: [], runners: [], guards: [], stage: { seed: 1, round: 2, van: [0, 300], units } });
const prev = { a: { at: [100, 100], stance: 'up' }, b: { at: [120, 260], stance: 'up' }, 'e:1': { at: [200, 80], stance: 'up' } };

test('a run takes as long as the way is, and never less than the step', () => {
  assert.equal(runMs([0, 0], [RUN, 0]), 1000);
  assert.equal(runMs([0, 0], [10, 0], 600), 600);
  assert.equal(runMs(null, [10, 0], 600), 600);
});

test('moving, coming in and leaving are all at a run, and the first shot waits for the last of them', () => {
  const units = { a: unit('crew', [140, 60]), b: unit('crew', [330, 80]), 'e:1': unit('enemy', [400, 20], { stance: 'fled' }), 'e:2': unit('enemy', [90, 200]) };
  for (const pace of ['watch', 'fast']) {
    const sc = stageScript(prev, cue(units, [{ rule: 'attack', key: 'attackHit', actor: 'a', guard: 2, success: true, damage: 5, texts: [] }]), { pace });
    const on = sc.steps.filter((s) => ['move', 'enter', 'leave'].includes(s.do));
    assert.deepEqual([...new Set(on.map((s) => s.do))].sort(), ['enter', 'leave', 'move']);
    for (const s of on) {
      const from = s.fromAt ?? prev[s.id].at, v = Math.hypot(s.at[0] - from[0], s.at[1] - from[1]) / (s.dur / 1000);
      assert.ok(v <= RUN + 1, `${s.do} ${s.id}: ${Math.round(v)} units a second at ${pace}`);
    }
    const fire = sc.steps.find((s) => s.do === 'fire');
    for (const s of on.filter((x) => x.do !== 'leave')) assert.ok(s.t + s.dur <= fire.t + 2, `${s.id} is there before the shooting starts`);
  }
});

test('a protector who has a way to go to stand in front of someone is there before the shooting', () => {
  const units = { a: unit('crew', [100, 100], { act: { kind: 'shield', target: 'b' } }), b: unit('crew', [120, 260]), 'e:1': unit('enemy', [200, 80]) };
  const sc = stageScript(prev, cue(units, [{ rule: 'attack', key: 'attackHit', actor: 'b', guard: 1, success: true, damage: 5, texts: [] }]), {});
  const dome = sc.steps.find((s) => s.do === 'dome'), fire = sc.steps.find((s) => s.do === 'fire');
  assert.equal(dome.dur, runMs([100, 100], [120, 260]));
  assert.ok(dome.t + dome.dur <= fire.t);
});

test('whoever covers the same one again stays beside them; anybody else runs back from there, not from their own spot', () => {
  const held = { a: { to: 'b', on: [120, 260], at: [126, 253] } }, shield = { act: { kind: 'shield', target: 'b' } };
  const play = (a, b = [120, 260]) => stageScript(prev, cue({ a: unit('crew', [100, 100], a), b: unit('crew', b), 'e:1': unit('enemy', [200, 80]) }), { pace: 'fast', held });
  const again = play(shield), dome = again.steps.find((s) => s.do === 'dome');
  assert.ok(!again.steps.some((s) => s.do === 'move' && s.id === 'a'));
  assert.ok(dome.dur < 400, 'there already, so nothing waits for them');
  for (const sc of [play({}), play(shield, [220, 200])]) {
    const back = sc.steps.find((s) => s.do === 'move' && s.id === 'a');
    assert.deepEqual(back.at, [100, 100]);
    assert.equal(back.dur, runMs([126, 253], [100, 100]));
  }
});

test('the fight\'s clock reads the same at every pace, though people run as fast at all of them', () => {
  const units = { a: unit('crew', [330, 80]), b: unit('crew', [120, 260]), 'e:1': unit('enemy', [200, 80]) };
  const [w, f] = ['watch', 'fast'].map((pace) => stageScript(prev, cue(units), { pace }));
  assert.equal(w.clock, f.clock);
  assert.equal(w.steps.find((s) => s.do === 'move').dur, f.steps.find((s) => s.do === 'move').dur);
});

test('on the move the legs run, whatever the arms are in the middle of', async () => {
  const { Fighter } = await import('../src/ui/fightrig.js');
  const f = Object.assign(Object.create(Fighter.prototype), { kind: 'gun', hold: 'long', run: 1, phase: 0, limp: 0, clip: null, base: null, apply() {} });
  f.cur = f.stance(0); f.vel = Object.fromEntries(Object.keys(f.cur).map((k) => [k, 0]));
  f.act([[0, { legN: 62, legNk: 84, legF: -30, legFk: 60, gy: 22 }, 700]], 2); // kneeling over a patient as the next move comes
  const legs = []; for (let i = 0; i < 60; i++) { f.update(1 / 60, i / 60); legs.push(f.cur.legN); }
  assert.ok(Math.max(...legs) - Math.min(...legs) > 40, 'a slide');
  assert.ok(Math.abs(f.cur.gy - 22) < 2, 'the arms still do it');
});

test('a runner who died on the job, kept as their page on the Wall, can still be drawn', () => {
  assert.equal(kitOf({ id: 'r1', name: 'x', role: 'medic', day: 1, page: {} }).fists, false); // it threw on every frame, and the whole map's bodies stood still
});
