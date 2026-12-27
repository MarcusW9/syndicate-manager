// The Basin's newer things, for the owner to look at (2026-12-27): each piece old and new side by side, and whole maps with both mixed in.
//   node scripts/mock-basin.mjs docs/mockups/2026-12-27-basin-newer-things
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { allSites } from '../src/data/sites.js';
import { hashRng } from '../src/core/rng.js';
import { tiltStreet } from '../src/ui/tiltStreet.js';
import * as D from '../src/ui/tiltDistricts.js';
import * as T from '../src/ui/tiltBasinTech.js';
const { chromium } = createRequire(import.meta.url)('playwright'), out = process.argv[2]; mkdirSync(out, { recursive: true });
const { HIDES, horse, OLD } = D, r = (k) => hashRng('mock', k), q = (x, y, w, h) => ({ x, y, w, h });
const pieces = [
  ['Stables', q(8, 30, 69, 20), (a) => OLD.stable(a, r(1)), (a) => T.stableTech(a, r(4), false, horse, HIDES)],
  ['Feed store', q(8, 30, 69, 20), (a) => OLD.stable(a, r(1), true), (a) => T.stableTech(a, r(4), true, horse, HIDES)],
  ['Horse float', q(16, 30, 45, 16), (a) => OLD.float(a, r(2)), (a) => T.floatTech(a, r(5), horse, HIDES)],
  ['Hay', q(28, 34, 26, 9), (a) => OLD.hay(a.x, a.y, a.w, a.h, r(3)), (a) => T.hayTech(a.x, a.y, a.w, a.h, r(6))],
  ['Feed bins', q(28, 34, 27, 12), (a) => OLD.feedBin(a.x, a.y, a.w, a.h), (a) => T.feedTech(a.x, a.y, a.w, a.h)],
  ['Betting booth', q(32, 34, 18, 16), (a) => OLD.booth(a.x, a.y, a.w, a.h), (a) => T.boothTech(a.x, a.y, a.w, a.h)],
  ['Yard rail', q(6, 40, 72, 1), (a) => D.DISTRICTS.basin.fence(6, 78, 44, false), () => T.railTech(6, 78, 44)],
  ['New: odds in light', q(0, 0, 0, 0), null, () => T.oddsHolo(14, 6, horse)],
  ['New: viewing pod', q(0, 0, 0, 0), null, () => T.viewPod(42, 20, 28, 1.1)],
];
const cell = (s, t) => `<div class="c"><svg viewBox="0 0 84 58"><rect width="84" height="58" fill="#332c26"/>${s}</svg><p>${t}</p></div>`;
const sheet = `<div class="g">${pieces.map(([n, a, o, t]) => (o ? cell(o(a), `${n}: today`) : '') + cell(t(a), o ? `${n}: new` : n)).join('')}</div>`;
const site = (v) => allSites().find((a) => a.key === 'basin' && a.variant === v).site;
const map = (v, mood) => { const m = tiltStreet(site(v), { mood }); return `<div class="m"><svg class="siteplan tilt" viewBox="${m.box.join(' ')}">${m.ground}${m.things.map((k) => k.svg).join('')}${m.labels.map((l) => `<text x="${l.x}" y="${l.y}" class="l">${l.text}</text>`).join('')}${m.over ?? ''}</svg><p>${v.replaceAll('+', ', ').replaceAll('-', ' ')}${mood === 'plain' ? '' : `, ${mood}`}</p></div>`; };
const css = `${readFileSync('src/ui/styles.css', 'utf8')} body{margin:0;padding:12px;background:#0b0d11;color:#cfd6e2;font:15px sans-serif;overflow:visible} body::before,body::after{display:none!important} p{margin:4px 0 10px} .g{display:grid;grid-template-columns:repeat(4,1fr);gap:10px} .mm{display:grid;grid-template-columns:1fr 1fr;gap:12px} svg{display:block;width:100%;height:auto;opacity:1!important} .m svg{aspect-ratio:360/324;height:auto!important;max-height:none!important;min-height:0!important;overflow:hidden!important} .m svg,.g svg{border-radius:4px} .l{font:600 7px sans-serif;fill:#e8edf6;stroke:#05070a;stroke-width:2;paint-order:stroke}`;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1300, height: 900 }, deviceScaleFactor: 2 });
for (const [n, h] of [['pieces', sheet], ['maps', `<div class="mm">${[['service-gate+stable-blocks+vet-block', 'plain'], ['stable-lane+feed-stores+weighing-room', 'plain'], ['public-stand+horse-floats+betting-office', 'plain'], ['public-stand+feed-stores+betting-office', 'night']].map((a) => map(...a)).join('')}</div>`]]) { await p.setContent(`<style>${css}</style>${h}`); await p.waitForTimeout(300); await p.screenshot({ path: `${out}/${n}.png`, fullPage: true }); }
await b.close();
