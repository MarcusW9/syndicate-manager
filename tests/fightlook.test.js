// Which look a fight is drawn in (ui/fightlook.js, 2026-12-28): small people unless the player picked portraits or this device can't keep up.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const kept = new Map();
globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, String(v)), removeItem: (k) => kept.delete(k) };
const { SLOW, deviceSlow, fightLook, frameJudge, lookOfJob, pickFight, pickedFight, slowNote, timeFight } = await import('../src/ui/fightlook.js');
const { lookChoices } = await import('../src/ui/lookpreviews.js');
beforeEach(() => kept.clear());

/** Frames at `fps` for `secs`, from `t`: whether they were judged slow, and when they end. */
const play = (judge, fps, secs, t = 0) => { let slow = false; for (const end = t + secs * 1000; t < end; t += 1000 / fps) slow = judge(t) || slow; return [slow, t]; };

test('small people are the standard; a pick by hand wins, slow device or not', () => {
  assert.equal(pickedFight(), null); assert.equal(fightLook(), 'new');
  assert.match(lookChoices('fights'), /data-action="fight-look" data-id="new" aria-pressed="true"/);
  kept.set('syndicate-pref-fight-look-slow', '1'); assert.equal(fightLook(), 'old');
  pickFight('new'); assert.equal(fightLook(), 'new');
  kept.clear(); pickFight('old'); assert.equal(fightLook(), 'old');
  kept.set('syndicate-pref-fight-look', '0'); assert.equal(fightLook(), 'old', 'whoever turned it off before 2026-12-28 keeps portraits');
});

test('slow means slow for a while: not 30 a second, not one bad stretch, not the start, not a phone that was locked', () => {
  for (const fps of [60, 39, 30]) assert.equal(play(frameJudge(), fps, 60)[0], false, `${fps} is fine`);
  for (const fps of [22, 16, 8]) assert.equal(play(frameJudge(), fps, 12)[0], true, `${fps} is not`);
  const needs = SLOW.skip + SLOW.span * SLOW.windows;
  assert.equal(play(frameJudge(), 16, needs / 1000 - 1)[0], false, 'it waits to be sure');
  const j = frameJudge(); let t = 0, slow;
  for (let i = 0; i < 6; i++) { [slow, t] = play(j, 16, SLOW.span / 1000 - 0.5, t); assert.equal(slow, false); [slow, t] = play(j, 60, SLOW.span / 1000 + 4, t); assert.equal(slow, false); }
  const k = frameJudge(); t = 0;
  for (let i = 0; i < 8; i++) { [slow, t] = play(k, 16, 5, t); assert.equal(slow, false); t += 5000; }
});

test('a fight that stutters keeps its look, says so, and the next one is in portraits', () => {
  const run = (cls) => { let next = null, told = 0, t = 0; globalThis.requestAnimationFrame = (f) => { next = f; };
    timeFight({ isConnected: true, classList: { contains: (c) => c === cls } }, 'a', () => told++);
    for (let i = 0; i < 400 && next; i++) { const f = next; next = null; f(t += 60); } return told; };
  assert.equal(lookOfJob('a'), 'new'); assert.equal(slowNote('a'), '');
  assert.equal(run('portraits'), 0, 'portraits are not timed'); assert.equal(deviceSlow(), false);
  assert.equal(run('siteplan--tilt'), 1); assert.equal(deviceSlow(), true);
  assert.equal(lookOfJob('a'), 'new'); assert.match(slowNote('a'), /portraits/);
  assert.equal(lookOfJob('b'), 'old'); assert.equal(slowNote('b'), '');
  kept.clear(); pickFight('new'); lookOfJob('a'); assert.equal(run('siteplan--tilt'), 0, 'a pick by hand is never timed'); assert.equal(deviceSlow(), false);
});
