// The music (2026-12-24, ui/music.js): which piece plays where, and that each file is long enough for its loop.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sceneOf, LOOPS, musicMode } from '../src/ui/music.js';

test('the tabs, a job, a fight, and the job again once it is over', () => {
  assert.equal(sceneOf({ activeMission: null }), 'hub');
  assert.equal(sceneOf({ activeMission: { battle: null } }), 'job');
  assert.equal(sceneOf({ activeMission: { battle: { round: 1 } } }), 'fight');
  assert.equal(sceneOf({ activeMission: { battle: { round: 1 }, done: true } }), 'job');
});

test('on unless the player says otherwise', () => assert.equal(musicMode(), 'on'));

test('the fight layer fits the job track a whole number of times, so the two never drift', () => {
  assert.ok(Math.abs(LOOPS.job / LOOPS.fight - 4) < 1e-9);
});

test('each file holds its loop and the spare at both ends', () => {
  for (const [name, loop] of Object.entries(LOOPS)) {
    const b = readFileSync(new URL(`../src/ui/music/${name}.mp3`, import.meta.url));
    const x = Math.max(b.indexOf('Xing'), b.indexOf('Info')); // the header LAME writes: flags, then the number of frames
    assert.ok(x > 0 && b.readUInt32BE(x + 4) & 1, name);
    const seconds = (b.readUInt32BE(x + 8) * 1152) / 48000;
    assert.ok(seconds >= loop + 0.45 && seconds < loop + 0.7, `${name}: ${seconds} for a loop of ${loop}`);
  }
});
