// The map moods (ui/sitemood.js) and the furniture layer on the job maps (drafts/PLAN-map-variety.md
// phases 1 and 2): pictures only. A mood comes from the place's key and nothing else, every site
// draws in every mood, and the layer sits under the route so the way is never hidden.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allSites, siteHeight, MOOD_LOOK, SITES, PLOTS } from '../src/data/sites.js';
import { MOODS, moodFor, moodSvg, lightsOf } from '../src/ui/sitemood.js';
import { sitePlanSvg } from '../src/ui/siteplan.js';

test('a place always gets the same mood, and every mood comes up about as often as weighted', () => {
  assert.equal(moodFor('job-17'), moodFor('job-17'));
  assert.equal(moodFor('job-17:stop2'), moodFor('job-17:stop2'));
  const count = Object.fromEntries(MOODS.map(([m]) => [m, 0]));
  for (let i = 0; i < 3000; i++) count[moodFor(`job-${i}`)]++;
  const total = MOODS.reduce((s, [, w]) => s + w, 0);
  for (const [m, w] of MOODS) {
    const share = count[m] / 3000;
    assert.ok(Math.abs(share - w / total) < 0.04, `${m}: ${share.toFixed(3)} against ${(w / total).toFixed(3)}`);
  }
});

test('plain draws no mood layer; night and rain draw one, rain with its rain', () => {
  const site = SITES.docks;
  assert.equal(moodSvg(site, 'plain', 'docks'), '');
  const night = moodSvg(site, 'night', 'docks');
  const rain = moodSvg(site, 'rain', 'docks');
  assert.match(night, /sp-mood--night/);
  assert.doesNotMatch(night, /sp-mood__rain/);
  assert.match(rain, /sp-mood__rain/);
});

test('every district has a mood palette', () => {
  for (const d of [...Object.keys(SITES), ...Object.keys(PLOTS)]) assert.ok(MOOD_LOOK[d], d);
});

test('every site draws in every mood: lights on the map, no missing numbers, the mood under the route', () => {
  for (const { key, variant, site } of allSites()) {
    const H = siteHeight(site);
    for (const [x, y, rx, ry, c, o] of lightsOf(site, H)) {
      assert.ok([x, y, rx, ry, o].every(Number.isFinite), `${key} ${variant}: a light with a missing number`);
      assert.match(c, /^#[0-9a-f]{6}$/i, `${key} ${variant}: a light's colour`);
    }
    for (const mood of ['night', 'rain']) {
      const svg = sitePlanSvg({ site, mood, district: key });
      assert.doesNotMatch(svg, /NaN|undefined/, `${key} ${variant} ${mood}`);
      assert.ok(svg.indexOf('sp-mood') < svg.indexOf('sp-route-case'), `${key} ${variant} ${mood}: the mood is drawn under the route`);
      assert.match(svg, new RegExp(`siteplan--${mood}`));
    }
  }
});

test('a site with furniture draws it over the shapes and under the props and the route', () => {
  const site = { ...SITES.oldTown, furniture: [{ id: 'mahjong', x: 40, y: 150 }] };
  const svg = sitePlanSvg({ site });
  const at = svg.indexOf('sp-furniture');
  assert.ok(at > 0, 'the furniture layer is drawn');
  assert.ok(at < svg.indexOf('sp-route-case'));
  assert.equal(sitePlanSvg({ site: SITES.oldTown }).includes('sp-furniture'), false, 'no furniture, no layer');
});
