// The landmarks off the map (2026-11-05): each district's landmark, drawn like the portraits, on the
// halls (Crew › Halls) and the raid screens (Out now, the warning, the call); never on the City map.

import test from 'node:test';
import assert from 'node:assert/strict';
import { LANDMARK_KEYS } from '../src/ui/cityModel.js';
import { readFileSync } from 'node:fs';
import { landmark } from '../src/ui/landmarks.js';
import { HALL_SITES } from '../src/data/halls.js';
import { MAP_DISTRICTS } from '../src/ui/citymap.js';

test('every district has a landmark, drawn the same every time and placed where asked', () => {
  for (const k of MAP_DISTRICTS) {
    const a = landmark(k, { x: 24, y: 44, size: 48, light: '#b48cff' });
    assert.match(a, /^<g class="cm-landmark /, k);
    assert.match(a, /transform="translate\(0 0\) scale\(1\)"/, `${k}: 48 wide, standing on (24, 44)`);
    assert.equal(landmark(k, { x: 24, y: 44, size: 48, light: '#b48cff' }), a, `${k}: the same each time`);
  }
  assert.equal(landmark('nowhere', { x: 0, y: 0 }), '');
  for (const d of Object.keys(HALL_SITES)) assert.ok(landmark(d, { x: 0, y: 0 }), `${d}: a hall's district has one`);
});

test('the halls and the raid screens show the hall\'s landmark, and so does the map', () => {
  // The screens were split out of app.js on 2026-11-13: these functions live in three of its modules.
  const app = ['hallscreens', 'raidcards', 'messages'].map((f) => readFileSync(new URL(`../src/ui/${f}.js`, import.meta.url), 'utf8')).join('\n');
  const body = (name) => app.slice(app.indexOf(`function ${name}(`), app.indexOf('\n}\n', app.indexOf(`function ${name}(`)));
  // Since 2026-12-28 (owner: Tong's front page) a hall of ours shows its own building; the landmark stands in where that can't be drawn.
  assert.match(body('renderHalls'), /hallPic\(d, \{ raid: live \}\)/, 'each hall of ours: its building');
  assert.match(readFileSync(new URL('../src/ui/tongstand.js', import.meta.url), 'utf8'), /return hallMark\(d, \{ raid \}\)/, 'the landmark instead, with nothing to draw on');
  assert.match(body('renderHalls'), /hallMark\(d, \{ dim: true \}\)/, 'a hall not yet opened, dim');
  assert.match(body('threatItem'), /hallMark\(r\.district/, 'the raid card in Threats');
  // Since 2026-12-03 the warning's facts are a readout strip (raidFacts), which draws the hall's landmark itself.
  assert.match(body('renderRaidWarning'), /pay \? '' : raidFacts\(raid\)/, 'the warning (its pay-off card shows the district instead)');
  assert.match(app, /raidFacts = \(r\) => `<div class="rfacts">\$\{hallMark\(r\.district/, 'the warning\'s readout strip carries the landmark');
  // Since 2026-12-16 (owner: every decision a picture card) the call at the door is a picture card: its picture is the hall's
  // district scene, which stands in for the landmark there; the warning keeps the landmark wherever it has no card.
  assert.match(body('renderRaidCall'), /districtArt\(raid\.district\)/, 'the call at the door: the district\'s scene');
  // Since 2026-12-27 the map is a picture of the city, with every district's real landmark standing in it (ui/cityModel.js).
  assert.deepEqual(['basin', 'nightMarket', 'docks', 'oldTown', 'heights'].filter((k) => !LANDMARK_KEYS.includes(k)), [], 'in the picture of the city');
});
