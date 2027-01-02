// Map labels never sit on a numbered stop or the perch, and stay on the map (owner, 2026-12-05:
// "it shouldn't sit on it"; ui/siteplan.js placeLabels). Over every district map and a few hundred
// generated places of each kind.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allSites, siteHeight } from '../src/data/sites.js';
import { placeSite } from '../src/data/places.js';
import { gridSite } from '../src/ui/route.js';
import { placeLabels, labelBox } from '../src/ui/siteplan.js';

const KINDS = ['lockup', 'parlour', 'stairwell', 'alley', 'shop', 'warehouse', 'canteen', 'freightOffice', 'receivingBay', 'lighter'];

test('no map label sits on a stop or the perch, and every label is on the map', () => {
  const sites = allSites().map((s) => ({ name: s.variant, site: s.site }));
  for (const k of KINDS) for (let i = 0; i < 200; i++) sites.push({ name: `${k} job-${i}`, site: placeSite(k, `job-${i}:stop`, 'docks') });
  for (const { name, site: given } of sites) {
    const site = gridSite(given);
    const H = siteHeight(site);
    const P = site.points;
    const stops = [P.van, site.paths.in.at(-1), site.paths.inside.at(-1), P.target];
    const marks = [...stops.map(([x, y], i) => [x, y, i === 3 ? 6.5 : 5.5]), [P.perch[0], P.perch[1], 4]];
    for (const l of placeLabels(site.labels, marks, H)) {
      const [x, y, w, h] = labelBox(l);
      for (const [cx, cy, r] of marks) {
        const dx = Math.max(x - cx, 0, cx - (x + w)); const dy = Math.max(y - cy, 0, cy - (y + h));
        assert.ok(dx * dx + dy * dy >= r * r, `${name}: "${l.text}" sits on a stop at ${cx},${cy}`);
      }
      if (name.startsWith('lighter')) assert.ok(x >= 30 && x + w <= 344, `${name}: "${l.text}" is off the boat`);
      assert.ok(x >= 0 && x + w <= 360 && y >= 0 && y + h <= H + 2, `${name}: "${l.text}" runs off the map`);
    }
  }
});
