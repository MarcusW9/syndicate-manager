// Joining a crew by a call (2026-12-22): the watch doesn't wait on what happened before the call. Run with: npm test
// The picture itself (the held card, no old map) is timed in a browser by scripts/time-take-call.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { readingTime, unread } = await import('../src/ui/watch.js');

const past = [{ type: 'stop' }, { type: 'beat' }, { type: 'card', results: [{ tone: 'good' }] }];
const fresh = [{ type: 'stop' }, { type: 'beat' }];

test('a call just taken waits on none of the moments before it', () => {
  assert.ok(readingTime(past) > 5000, 'the history alone was over five seconds');
  assert.equal(readingTime(unread(past, null)), 0);
});

test('a new stop of a job already on screen still waits for its own moments, and only those', () => {
  assert.equal(readingTime(unread([...past, ...fresh], past.length)), readingTime(fresh));
});
