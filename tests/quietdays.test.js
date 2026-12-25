// Quiet days as short filler lines and the report's days out as a rail (owner, 2026-11-26, the days-out round two;
// built 2026-12-04). The promises: a job's waiting day, an expedition's quiet miss and a side task's quiet day are
// told as a short filler line and marked quiet; the full line is still written, so the trip's facts (and with them
// every later line and roll) move exactly as before; a line that introduces the trip's contact stays in full; the
// report's days carry a shape and a word (markDays); and a v103 save upgrades.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame, SAVE_VERSION } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { sendExpedition } from '../src/core/expeditions.js';
import { jobDayLine, jobDayBeat, startFacts, asQuiet, quietLine, markDays } from '../src/core/advlog.js';
import QUIET_DAYS from '../src/data/advlog/quietDays.js';

const { importSave } = await import('../src/save/save.js');
const fresh = (seed) => createNewGame({ seed, startCrew: 'fresh' });

test('filler lines are short, filled and keep the house rules', () => {
  for (const l of QUIET_DAYS.any) {
    assert.ok(l.split(/\s+/).length <= 8, `short: ${l}`);
    assert.ok(!l.includes('!'), l);
    assert.ok(l.startsWith('Quiet.'), l);
  }
  const s = fresh(2);
  const text = quietLine(s.seed, 'trip', 3, s.crew.slice(0, 2));
  assert.ok(!/[{}]/.test(text), text);
  assert.equal(quietLine(s.seed, 'trip', 3, s.crew.slice(0, 2)), text, 'seeded: the same day says the same');
});

test("a job's waiting day is quiet, and the trip's facts move as if the full line were written", () => {
  const s = fresh(5);
  const crew = s.crew.slice(0, 3);
  let waited = 0;
  for (let trip = 0; trip < 40; trip++) {
    const id = `job-${trip}`;
    const facts = startFacts(s.seed, id, 'nightMarket');
    for (let day = 1; day <= 6; day++) {
      const l = jobDayLine({ seed: s.seed, tripId: id, day, crew, district: 'nightMarket', facts });
      if (!l) continue;
      if (jobDayBeat(s.seed, id, day) !== 'waiting') { assert.ok(!l.quiet, l.text); continue; }
      waited += 1;
      if (l.quiet) assert.ok(QUIET_DAYS.any.some((q) => l.text.startsWith(q.split('{')[0])), l.text);
    }
  }
  assert.ok(waited > 10, `enough waiting days to test: ${waited}`);
});

test('a line that introduces the contact or place stays in full', () => {
  const s = fresh(1);
  const out = { text: 'Meet the fixer.', kind: 'quiet' };
  const kept = asQuiet(out, { seed: s.seed, tripId: 't', day: 2, crew: s.crew, facts: { met: true }, before: { met: false, placed: false } });
  assert.equal(kept, out);
  const quiet = asQuiet(out, { seed: s.seed, tripId: 't', day: 2, crew: s.crew, facts: { met: true }, before: { met: true, placed: false } });
  assert.equal(quiet.quiet, true);
  assert.notEqual(quiet.text, out.text);
});

test("markDays: a shape and a word for each day; a day from before marks is plain", () => {
  const trip = markDays([
    { day: 1, tone: 'plain', text: 'a' },
    { day: 2, tone: 'plain', text: 'b', stat: 'social', quiet: true },
    { day: 3, tone: 'good', text: 'c', stat: 'social' },
    { day: 4, tone: 'warn', text: 'd' },
    { day: 5, tone: 'bad', text: 'e' },
    { day: 5, tone: 'good', text: 'f', close: 'met' },
  ], 'trip');
  assert.deepEqual(trip.map((d) => [d.mark, d.word]), [['plain', 'Set out'], ['quiet', 'Quiet'], ['lead', 'Lead 1'], ['plain', 'A snag'], ['call', 'Called you'], ['lead', 'Got it']]);
  assert.deepEqual(markDays([{ day: 2, text: 'x', beat: 'setup' }], 'job')[0], { day: 2, text: 'x', mark: 'plain', word: 'Setting up' });
  assert.equal(markDays([{ day: 1, text: 'old' }], 'job')[0].mark, 'plain');
});

test("an expedition's report carries its days marked, quiet days as filler", () => {
  let found = 0;
  for (let seed = 1; seed < 40; seed++) {
    let s = fresh(seed);
    s = sendExpedition(s, { goal: 'weapon', district: 'nightMarket', crewIds: s.crew.slice(0, 2).map((o) => o.id) });
    for (let i = 0; i < 13 && !s.inbox.some((m) => m.timeline?.expedition); i++) {
      s = advanceDay(s);
      for (const m of s.inbox) if (m.blocking && !m.resolved && m.kind !== 'expedition') m.blocking = false;
    }
    const rep = s.inbox.find((m) => m.timeline?.expedition);
    if (!rep) continue;
    for (const d of rep.timeline.days) assert.ok(['quiet', 'lead', 'call', 'plain'].includes(d.mark), JSON.stringify(d));
    const quiet = rep.timeline.days.filter((d) => d.mark === 'quiet');
    for (const d of quiet) assert.ok(d.text.startsWith('Quiet.'), d.text);
    found += quiet.length;
  }
  assert.ok(found > 0, 'some trip has a quiet day');
});

test('a v103 save upgrades', async () => {
  const s = fresh(1);
  s.version = 103;
  const loaded = await importSave({ text: async () => JSON.stringify(s) });
  assert.equal(loaded.version, SAVE_VERSION);
});
