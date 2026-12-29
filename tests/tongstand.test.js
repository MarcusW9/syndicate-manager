// Tong's front page (2026-12-28): the four reads of core/stand.js, and their lines and the halls' pictures (ui/tongstand.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createNewGame } from '../src/core/state.js';
import { tongStand } from '../src/core/stand.js';
import { availability, ratedStat } from '../src/core/crew.js';
import { ROLL_STATS } from '../src/core/development.js';
import { billDue } from '../src/core/week.js';
import { homeHall } from '../src/core/halls.js';
import { setHeat } from '../src/core/heat.js';
import { setGame } from '../src/ui/view.js';
import { renderStand } from '../src/ui/tongstand.js';
import { sideScene } from '../src/ui/sideart.js';
import { HALL_SITES } from '../src/data/halls.js';

const tong = () => {
  const s = createNewGame({ seed: 5, startCrew: 'fresh' });
  for (const op of s.crew) { op.traits = []; Object.assign(op.condition, { injury: 'healthy', injuryDays: 0, fatigue: 0 }); for (const k of ROLL_STATS) op.stats[k] = 10; }
  s.day = 11; // nobody's unlucky day
  return s;
};

test('everyone is counted once: ready, hurt, out or worn out, and they add up to the tong; ready is the count the Roster gives', () => {
  const s = tong(), [a, b, c] = s.crew;
  a.condition.injury = 'serious'; a.condition.fatigue = 90; // hurt and worn out: hurt
  b.condition.awayUntil = s.day + 2; b.condition.fatigue = 90; // out and worn out: out
  c.condition.fatigue = 70; // tired, but can go
  const p = tongStand(s).people;
  assert.deepEqual([p.hurt, p.out, p.strained, p.worn, p.other], [1, 1, 1, 0, 0]);
  assert.equal(p.ready + p.hurt + p.out + p.worn + p.other, p.total);
  assert.equal(p.ready, s.crew.filter((o) => availability(s, o).ok).length);
  assert.equal(p.total, s.crew.length);
});

test('the thinnest skill is the one whose best fit runner is lowest, and says when someone better is laid up', () => {
  const s = tong(), [medic, next] = s.crew;
  for (const op of s.crew) op.stats.medical = 3;
  medic.stats.medical = 14; next.stats.medical = 6;
  for (const op of s.crew) op.stats.piloting = 8;
  assert.equal(tongStand(s).skill.stat, 'piloting', 'a fit medic on 14 covers medical');
  medic.condition.injury = 'serious';
  const k = tongStand(s).skill;
  assert.deepEqual([k.stat, k.op.id, k.value, k.hurt.op.id, k.hurt.value], ['medical', next.id, ratedStat(next, 'medical'), medic.id, 14]);
  for (const op of s.crew) op.condition.injury = 'serious';
  assert.equal(tongStand(s).skill, null, 'nobody fit');
});

test('Sunday is the same bill as everywhere else, and what we are short', () => {
  const s = tong();
  s.cash = billDue(s).total;
  assert.equal(tongStand(s).bill.short, 0);
  s.cash -= 100;
  assert.deepEqual(tongStand(s).bill, { due: billDue(s).total, cash: s.cash, short: 100 });
});

test('the hall read: a raid coming first, then a hot district, then the thinnest; a shut hall is left out', () => {
  const s = tong();
  s.halls.push({ ...homeHall(2, 500), district: 'nightMarket', rooms: [], build: [] });
  assert.equal(tongStand(s).hall.district, 'nightMarket', 'nobody lives there yet');
  setHeat(s, 'oldTown', 8);
  assert.deepEqual([tongStand(s).hall.district, tongStand(s).hall.atRisk], ['oldTown', true]);
  s.raids = [{ id: 'r', district: 'nightMarket', by: 'police', day: s.day + 2, answer: null, done: false }];
  assert.deepEqual([tongStand(s).hall.district, tongStand(s).hall.coming], ['nightMarket', true]);
  s.halls[1].shutUntil = s.day + 3;
  assert.equal(tongStand(s).hall.district, 'oldTown');
});

test('the lines read cleanly and each opens somewhere', () => {
  const s = tong(); s.cash = 0; s.crew[0].condition.injury = 'serious';
  setGame(s);
  const html = renderStand();
  assert.doesNotMatch(html, /undefined|NaN|\[object/);
  for (const a of ['roster-open', 'leads-open', 'hall-page', 'week-bills']) assert.match(html, new RegExp(`data-action="${a}"`));
  assert.match(html, /short for Sunday(&#39;|.)s bills/);
  assert.match(html, /1 hurt/);
});

test('a hall\'s picture is a file of its own, so its drawing must be strict: no attribute twice in a tag', () => {
  const kinds = ['clinic', 'stash', 'lookout', 'workboard', 'den', 'canteen', 'cyberdoc', 'bunks', 'spare'];
  const slots = [...kinds.map((kind) => ({ kind })), ...[1, 2, 3].map((tier) => ({ kind: 'dorm', n: tier, beds: 4, tier }))].map((x, bay) => ({ ...x, bay }));
  const floors = Array.from({ length: slots.length / 2 }, (_, i) => slots.slice(i * 2, i * 2 + 2));
  for (const district of Object.keys(HALL_SITES)) for (const shut of [false, true]) {
    for (const [tag] of sideScene(floors, 'hp', { district, part: 'room', shut }).svg.matchAll(/<\w[^>]*>/g)) {
      const names = [...tag.matchAll(/\s([\w:-]+)="/g)].map((m) => m[1]);
      assert.equal(new Set(names).size, names.length, `${district}: ${tag.slice(0, 160)}`);
    }
  }
});
