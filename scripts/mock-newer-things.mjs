// The Night Market's and Glass Heights' newer things, for the owner to look at (2026-12-27; the Basin's: scripts/mock-basin.mjs): each piece old and new side by side, and whole maps with both mixed in.
//   node scripts/mock-newer-things.mjs nightMarket|heights <dir>
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { allSites } from '../src/data/sites.js';
import { hashRng } from '../src/core/rng.js';
import { tiltStreet } from '../src/ui/tiltStreet.js';
import * as D from '../src/ui/tiltDistricts.js';
import * as M from '../src/ui/tiltMarketTech.js';
import * as H from '../src/ui/tiltHeightsTech.js';
const { chromium } = createRequire(import.meta.url)('playwright'), key = process.argv[2], out = process.argv[3]; mkdirSync(out, { recursive: true });
const CHECK = 'loading-bay+security-queue+clinic-floor', { OLD } = D, r = (k) => hashRng('mock', k), q = (x, y, w, h) => ({ x, y, w, h });
const f = (k, ...o) => (a) => k(a.x, a.y, a.w, a.h, ...o);
const SETS = { nightMarket: { floor: '#262230', pieces: [
  ['Stall', q(32, 32, 18, 12), (a) => OLD.openStall({ ...a, fill: '#3de8d8' }, r(1)), (a) => M.stallTech(a, r(1), '#5ff5e6')], ['Stall', q(32, 32, 18, 12), (a) => OLD.openStall({ ...a, fill: '#ff3d5f' }, r(2)), (a) => M.stallTech(a, r(3), '#ff8098')],
  ['Food court table', q(31, 30, 20, 9), f(OLD.eating, r(1)), f(M.eatingTech, r(2))], ['Power for the stalls', q(32, 32, 18, 10), f(OLD.gas), f(M.cellsTech)],
  ['Fish', q(34, 32, 14, 10), f(OLD.boxes), f(M.tankTech)], ['Cargo', q(29, 32, 24, 9), f(OLD.trike, r(1)), f(M.sledTech, r(2))],
  ['Mahjong table', q(33, 32, 16, 10), f(OLD.mahjong), f(M.mahjongTech)], ['Shop counter', q(31, 32, 20, 9), f(OLD.counter, ['#7a5644', '#42302c', '#c9925a'], '#ff8098'), f(M.counterTech, '#ff8098')],
  ['New: the Hei Lok overhead', q(0, 0, 0, 0), null, () => M.heiLok(44, 24, 0.75)], ['New: Neon Dragon sign', q(0, 0, 0, 0), null, () => M.dragonSign(17, 18)]],
  maps: [['gate+stalls+parlour', 'plain'], ['side-lane+food-court+silk-shop', 'plain'], ['gate+closing+tea-house', 'plain'], ['side-lane+stalls+pawn-shop', 'night']] },
heights: { floor: '#33444e', pieces: [
  ['Planter', q(30, 40, 22, 8), f(OLD.garden), f(H.gardenTech, r(1))], ['Cargo pod', q(25, 32, 32, 16), f(OLD.pod, r(1)), f(H.podTech, r(1))],
  ['Drone pad', q(29, 32, 24, 16), f(OLD.dronePad), f(H.padTech)], ['Security queue', q(8, 34, 66, 4), f(OLD.queue), f(H.queueTech)],
  ['Desk', q(33, 34, 16, 8), f(OLD.whiteDesk), f(H.deskTech)], ['Checkpoint', q(23, 34, 37, 13), (a) => D.DISTRICTS.heights.cover({ ...a, cls: 'sp-cover' }, { site: { parts: {} }, r: r(1), light() {}, old: true })[2], f(H.checkTech)],
  ['Sofa', q(31, 34, 21, 6), f(OLD.sofa), f(H.sofaTech)], ['Cases', q(29, 34, 24, 9), f(OLD.cases), f(H.casesTech)], ['Clinic bed', q(35, 34, 14, 8), f(OLD.medBed), f(H.bedTech)], ['New: plaza helix', q(0, 0, 0, 0), null, () => H.helix(42, 52)]],
  maps: [['loading-bay+planters+executive-lobby', 'plain'], ['service-road+delivery-pods+shift-records', 'plain'], [CHECK, 'plain'], ['plaza-steps+planters+server-room', 'rain']] } };
const { floor, pieces, maps } = SETS[key];
const cell = (s, t) => `<div class="c"><svg viewBox="0 0 84 58"><rect width="84" height="58" fill="${floor}"/>${s}</svg><p>${t}</p></div>`;
const sheet = `<div class="g">${pieces.map(([n, a, o, t]) => (o ? cell(o(a), `${n}: today`) : '') + cell(t(a), o ? `${n}: new` : n)).join('')}</div>`;
const site = (v) => allSites().find((a) => a.key === key && a.variant === v).site;
const map = (v, mood) => { const m = tiltStreet(site(v), { mood }); return `<div class="m"><svg class="siteplan tilt" viewBox="${m.box.join(' ')}">${m.ground}${m.things.map((k) => k.svg).join('')}${m.labels.map((l) => `<text x="${l.x}" y="${l.y}" class="l">${l.text}</text>`).join('')}${m.over ?? ''}</svg><p>${v.replaceAll('+', ', ').replaceAll('-', ' ')}${mood === 'plain' ? '' : `, ${mood}`}</p></div>`; };
const css = `${readFileSync('src/ui/styles.css', 'utf8')} body{margin:0;padding:12px;background:#0b0d11;color:#cfd6e2;font:15px sans-serif;overflow:visible} body::before,body::after{display:none!important} p{margin:4px 0 10px} .g{display:grid;grid-template-columns:repeat(4,1fr);gap:10px} .mm{display:grid;grid-template-columns:1fr 1fr;gap:12px} svg{display:block;width:100%;height:auto;opacity:1!important} .m svg{aspect-ratio:360/324;height:auto!important;max-height:none!important;min-height:0!important;overflow:hidden!important} .m svg,.g svg{border-radius:4px} .l{font:600 7px sans-serif;fill:#e8edf6;stroke:#05070a;stroke-width:2;paint-order:stroke}`;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1300, height: 900 }, deviceScaleFactor: 2 });
for (const [n, h] of [['pieces', sheet], ['maps', `<div class="mm">${maps.map((a) => map(...a)).join('')}</div>`]]) { await p.setContent(`<style>${css}</style>${h}`); await p.waitForTimeout(300); await p.screenshot({ path: `${out}/${n}.png`, fullPage: true }); }
await b.close();
