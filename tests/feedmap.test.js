// Today's Out now slide (2026-12-30): the map fills its box whatever its shape, with the whole city always in it. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { feedView, worldBox } from '../src/ui/cityModel.js';
import { FULL_VIEW } from '../src/ui/citymap.js';

test('the feed map shows the whole city at any shape, and the picture under it covers the view', () => {
  const [x, y, w, h] = FULL_VIEW;
  for (const aspect of [0.3, 0.6, w / h, 1.4]) {
    const [vx, vy, vw, vh] = feedView(aspect), W = worldBox(aspect);
    assert.ok(Math.abs(vw / vh - aspect) < 1e-6, `the box's own shape at ${aspect}`);
    assert.ok(vx <= x + 1e-6 && vy <= y + 1e-6 && vx + vw >= x + w - 1e-6 && vy + vh >= y + h - 1e-6, `the whole city at ${aspect}`);
    assert.ok(W.x <= vx + 1e-6 && W.y <= vy + 1e-6 && W.x + W.w >= vx + vw - 1e-6 && W.y + W.h >= vy + vh - 1e-6, `painted to the edges at ${aspect}`);
  }
});
