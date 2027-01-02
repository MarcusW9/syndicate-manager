// No line reaches a player without the writer and the judge (owner, 2026-12-31): every line of prose in src/data/ is in
// docs/copy-judge/passed.txt, which only scripts/copy-check.mjs writes. Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyLines, parseCsv, sameShape, ships, stubby, unjudged } from '../scripts/copy-check.mjs';

test('every line in the game data has passed the judge or the owner', async () => {
  const left = await unjudged();
  assert.equal(left.length, 0, `${left.length} new or changed lines nobody has judged. Run the writer-reviewer agent on them, then copy-judge (CLAUDE.md "Every new line is checked"; scripts/copy-check.mjs):\n${left.slice(0, 20).map((l) => `${l.where}: ${l.text}`).join('\n')}`);
});

test('the check reads the jobs, and only a Ship passes', async () => {
  const lines = await copyLines();
  assert.ok(lines.size > 10000, `${lines.size} lines read`);
  assert.ok([...lines.values()].some((w) => w.startsWith('missions/delivery.js')));
  const row = (s) => parseCsv(`id,U,J,C,P,L,F,why\nL001,${s},"a, ""b"""\n`)[0];
  assert.ok(ships(row('2,2,-,2,2,2')) && ships(row('2,1,2,2,2,2')));
  for (const s of ['1,2,2,2,2,2', '2,1,2,1,2,2', '2,0,2,2,2,2', '2,2,2,2,2,1', '-,-,-,-,-,-']) assert.ok(!ships(row(s)), s);
  assert.equal(row('2,2,2,2,2,2').why, 'a, "b"');
});

test('the shape check sees what the owner saw: a list that always opens on the runner, and a report of "They did. They did."', () => {
  const same = ['{who} held the lamp while the metal shop worked.', '{who} got a stuck lift moving again.', '{who} settled a row over a pipe.', 'Behind a false wall, {who} found shelves.'];
  assert.deepEqual(sameShape([['log', same], ['short', same.slice(0, 3)]]), [{ where: 'log', opens: 'who', n: 3, of: 4 }]);
  assert.deepEqual(sameShape([['log', ['{who} got in.', 'No luck today.', 'The lights went out.', '“Wrong floor,” said a voice.']]]), []);
  assert.ok(stubby('You called them home. They brought ¥490 in cash. They heard something useful.'));
  assert.ok(!stubby('Your last squad were called home early. They brought home ¥490 and loot worth an extra ¥380.'));
});
