// Joss's plan's What they'll meet (2026-12-09): a row's box says who handles it, what a failure costs and the dice, and its
// bars light as many steps as its level (the count reads without the colour). ui/meetpop.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { planRead } from '../src/core/squad.js';
import { incidentById } from '../src/core/incidents.js';
import { meetPop, meetBars, gauge, RISK_STEPS, lowNeeds } from '../src/ui/meetpop.js';
import { crisesRow } from '../src/ui/plan.js';

const lit = (html) => (html.match(/<i class="on">/g) ?? []).length;

test('the bars light one step per level, low to extreme', () => {
  for (const [level, n] of Object.entries(RISK_STEPS)) {
    assert.equal(lit(gauge(level)), n, level);
    assert.match(meetBars(level), new RegExp(`jx-risk--${level}`));
  }
});

test('every row of a real plan opens a box with its handler, its cost and the dice', () => {
  const s = createNewGame({ seed: 21 });
  let rows = 0;
  let sums = 0;
  for (const job of s.jobs) {
    const crew = s.crew.slice(0, 3);
    const { cov, read } = planRead(s, job, { crew, approach: 'stealth' });
    cov.rows.forEach((r, i) => {
      const html = meetPop(String(i), cov, crisesRow(read));
      assert.ok(html.includes('role="dialog"'), r.name);
      assert.ok(html.includes('data-id="close"'), 'a way to close it');
      // The title's bars match the row's level, and the key below lights 1+2+3+4.
      assert.equal(lit(html), RISK_STEPS[r.effective] + 10, r.name);
      if (!r.handler) { assert.match(html, /Nobody going/); return; }
      rows++;
      assert.ok(html.includes(r.handler.op.handle), `${r.name} names who handles it`);
      assert.match(html, /on a d20/);
      // It leads with the stat the roll wants for low risk against the best going (2026-12-15).
      assert.match(html, new RegExp(`needed</dt><dd>${lowNeeds(r.diff)}</dd>`), `${r.name} says the stat needed`);
      assert.ok(html.includes(`<dd>${r.handler.value} <span>`), `${r.name} says the best going`);
      // Their own stat, then a line per thing that moves it, adding up to the total (2026-12-15).
      const nums = [...html.matchAll(/<li class="[^"]*"><span>[^<]*<\/span><b>([^<]*)<\/b><\/li>/g)].map((m) => m[1]);
      if (nums.length) {
        const total = Number(nums.pop());
        assert.equal(total, r.handler.value, `${r.name} total`);
        if (nums.every((n) => n !== '')) sums++, assert.equal(nums.reduce((a, n) => a + Number(n.replace('−', '-')), 0), total, `${r.name} adds up`);
      }
      const fail = incidentById(r.id).fail;
      if (!r.fight?.forced && fail.payCut) assert.match(html, /pay drops/, `${r.name} says the pay cut`);
      if (!r.fight?.forced && fail.alert) assert.match(html, /alert goes up/, `${r.name} says the alert rises`);
    });
  }
  assert.ok(rows > 5, 'some rows were checked');
  assert.ok(sums > 3, 'some sums were checked');
});

test('the stat needed is the lowest that gets through 3 times in 4', () => {
  assert.equal(lowNeeds(14), 18); // needs a 6 on the d20
  assert.equal(lowNeeds(0), 4);
});

test('a box for a row that is gone draws nothing', () => {
  const s = createNewGame({ seed: 21 });
  const { cov } = planRead(s, s.jobs[0], { crew: s.crew.slice(0, 3), approach: 'stealth' });
  assert.equal(meetPop(String(cov.rows.length + 3), cov, null), '');
  assert.equal(meetPop('crises', cov, null), '');
});
