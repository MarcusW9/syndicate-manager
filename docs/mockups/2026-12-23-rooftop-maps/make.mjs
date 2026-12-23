// A concept picture of a rooftop map for the fights (2026-12-23), to agree on before any rules are written: nothing here is in the game. The city
// round it, the huts and what flies come from src/ui/tiltCity.js; the people are the job fight mockup's (docs/mockups/2026-12-22-job-fight/).
//   node docs/mockups/2026-12-23-rooftop-maps/make.mjs
import { createRequire } from 'node:module';
import { readFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { hashRng } from '../../../src/core/rng.js';
import { R, P, L, C, E, op, times, cast, box, tidy } from '../../../src/ui/tiltdraw.js';
import { beyond, sky, hut, aerial, plants, pad, tower, tallSign, FLY } from '../../../src/ui/tiltCity.js';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = import.meta.dirname, r = hashRng('rooftop', 5), things = [];
const put = (x, y, w, h, z, svg, see = z > 12) => things.push({ x0: x, x1: x + w, base: y + h, top: y - z, see, svg: tidy(svg), shade: cast(x, y, w, h, Math.min(z, 20)) });
const CYAN = '#5ff5e6', RED = '#ff5a72';
const ROOFS = [{ x: -40, w: 208 }, { x: 206, w: 200 }], TOP = 22, FRONT = 214;

let g = R(-200, -200, 760, 720, '#05070a') + beyond('towers', 'roof', 560, TOP, r) + sky('towers', 'oldTown', 560, hashRng('air', 2));
// the drop between the two: the street far below
g += R(168, TOP, 38, 240, '#070a12') + P('M168 22L181 40V262H168Z', '#1a2030') + P('M206 22L193 40V262H206Z', '#141926') + R(181, 40, 12, 222, '#10141f') + times(9, (i) => R(183 + (i % 2) * 5, 50 + i * 23, 3, 5, i % 3 ? '#ffc865' : '#ff3d5f', op(0.8))) + times(10, (i) => R(170 + (i % 2) * 4, 52 + i * 19, 5, 6, ['#f2c85a', '#141b26', '#5fd8cc'][i % 3], op(0.7)) + R(197, 48 + i * 20, 5, 6, ['#141b26', '#f2a65a', '#141b26'][i % 3], op(0.7)));
for (const q of ROOFS) {
  g += R(q.x, TOP, q.w, FRONT - TOP, '#262b35') + L(times(q.w / 24, (i) => `M${q.x + 12 + i * 24} ${TOP + 3}V${FRONT}`) + times(8, (i) => `M${q.x} ${TOP + 20 + i * 24}h${q.w}`), '#1d2129', 0.7) + P(times(16, () => `M${q.x + 6 + r() * (q.w - 40)} ${TOP + 8 + r() * 170}h${12 + r() * 16}v${7 + r() * 8}h-${16}Z`), '#2b313c');
  g += R(q.x, TOP - 7, q.w, 7, '#4a3b37') + R(q.x, TOP - 8, q.w, 2.4, '#a58a7e');
  g += tower(q.x, FRONT, q.w, 60, r, { lit: 0.34 });
  things.push({ x0: q.x, x1: q.x + q.w, base: FRONT, top: FRONT - 7, see: false, shade: '', svg: box(q.x, FRONT - 3, q.w, 3, 7, '#a58a7e', '#5d4a44', '#c4a89a') });
}
for (const x of [165, 206]) g += R(x, TOP, 3, FRONT - TOP, '#6d5a52') + R(x, TOP, 1, FRONT - TOP, '#a58a7e');
g += E(120, 120, 20, 4, '#1b2331') + E(280, 176, 24, 4.4, '#1b2331') + E(60, 100, 14, 3, '#1b2331');
// the ways across: planks, and a pipe bridge further back
for (const [y, h] of [[136, 14], [58, 8]]) g += R(160, y + 3, 54, h, '#020306', op(0.5)) + R(160, y, 54, h, h > 10 ? '#7a5c3d' : '#59616f') + L(times(9, (i) => `M${163 + i * 6} ${y}v${h}`), '#2c2116', 0.8) + R(160, y, 54, 1, '#b58b5a') + R(160, y + h - 1, 54, 1, '#b58b5a');
g += L('M160 128h54', '#aab3c4', 0.6) + pad(320, 60);

const shed = (x, y, w, h, z) => put(x, y, w, h, z, hut(x, y, w, h, z, r));
const tanks = (x, y, n) => put(x, y, n * 15, 12, 20, times(n, (i) => { const u = x + 7.5 + i * 15, b = y + 11; return L(`M${u - 5} ${b}v-5M${u + 5} ${b}v-5`, '#59616f', 1.4) + R(u - 6.6, b - 19, 13.2, 14, '#4f8fa0') + R(u - 6.6, b - 19, 4, 14, '#8fc3d0') + E(u, b - 5, 6.6, 1.9, '#35626f') + E(u, b - 19, 6.6, 2.2, '#8fc3d0') + E(u, b - 19, 2.4, 0.9, '#35626f'); }));
const vents = (x, y, n) => put(x, y, n * 13, 9, 11, times(n, (i) => box(x + i * 13, y, 12, 9, 11, '#8a94a6', '#59616f', '#c4cad3') + C(x + 6 + i * 13, y + 3.6, 3.8, '#2b323e') + L(`M${x + 3 + i * 13} ${y + 3.6}h6M${x + 6 + i * 13} ${y + 0.8}v5.6`, '#8a94a6', 0.6) + E(x + 6 + i * 13, y - 6.6, 4, 2.2, '#2b323e')));
const glass = (x, y, w, h) => put(x, y, w, h, 7, box(x, y, w, h, 7, '#f2c85a', '#59616f', '#c4cad3') + R(x + 1, y - 6, w - 2, h - 2, '#fff1c4', op(0.35)) + L(times(w / 6, (i) => `M${x + 6 + i * 6} ${y - 7}v${h}`) + `M${x} ${y - 7 + h / 2}h${w}`, '#39424f', 0.8), false);
const beds = (x, y, w) => put(x, y, w, 8, 8, box(x, y, w, 8, 7, '#3a2b1e', '#6d4a40', '#a0746a') + times(w / 5, (i) => C(x + 2.6 + i * 5, y - 7.6, 2.6, i % 2 ? '#3f7a55' : '#4f9468') + C(x + 4 + i * 5, y - 10, 1.4, i % 3 ? '#4f9468' : '#c9564f')));
shed(14, 40, 34, 20, 20); shed(52, 36, 26, 18, 25); shed(222, 40, 40, 22, 21);
put(8, 168, 30, 20, 27, box(8, 168, 30, 20, 27, '#5d4a44', '#3a2e2b', '#93796d') + R(24, 164, 10, 22, '#0c0f15') + R(25, 165, 8, 21, '#f2c85a', op(0.55)) + R(24, 161.6, 10, 2, CYAN));
tanks(92, 60, 3); tanks(300, 118, 2); vents(66, 108, 3); vents(236, 150, 3); glass(104, 158, 34, 18); glass(232, 96, 34, 16); beds(56, 188, 34); beds(296, 192, 36); vents(128, 98, 2);
for (const [x, b, h] of [[84, 58, 26], [148, 56, 30], [268, 56, 24], [344, 100, 30]]) put(x - 1, b - 1, 2, 1, 30, aerial(x, b, h), true);
put(306, 58, 28, 5, 14, `<g transform="translate(320 54)">${FLY.taxi()}</g>`);
put(330, 150, 24, 3, 44, L('M334 153V122M350 153V122M334 138L350 122M350 138L334 122', '#8a94a6', 1) + tallSign(330, 108, 40, '#ff8098', '#5a1226', 24)); 
put(58, 136, 76, 1, 30, L('M58 137v-30M134 137v-30M58 108Q96 116 134 108', '#8b98b0', 0.9) + times(8, (i) => R(64 + i * 8.4, 110.6 + [0, 1, 1.8, 2.2, 2.2, 1.8, 1, 0][i], 5, 7, ['#c9564f', '#4f8fa0', '#d8cbb0', '#6b70ad', '#b59a55', '#e4e0d6'][i % 6])));
g += P(things.map((t) => t.shade).join(''), '#020306', op(0.45)) + E(121, 186, 30, 9, '#f2c85a', op(0.12)) + E(249, 116, 30, 9, '#f2c85a', op(0.12)) + E(29, 194, 18, 7, '#f2c85a', op(0.16)) + E(342, 160, 24, 9, RED, op(0.14));
things.sort((a, b) => a.base - b.base);

const OURS = [[52, 172], [96, 176], [86, 122], [146, 116]], THEIRS = [[246, 164], [252, 112], [308, 134], [276, 78], [216, 96]], FOES = ['corp', 'secforce', 'corp', 'drone', 'corp'];
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1440, height: 1296 }, deviceScaleFactor: 1 });
page.on('pageerror', (e) => { throw e; });
await page.goto(pathToFileURL(resolve(here, '../2026-12-22-job-fight/index.html')).href);
await page.evaluate(([g, things, ours, theirs, FOES]) => {
  window.JF.cur.old = true; window.requestAnimationFrame = () => 0; document.body.innerHTML = '<div id="pic"></div>'; const st = document.createElement('style'); st.textContent = 'body{margin:0;padding:0;background:#05070a}#pic svg{display:block;width:100vw;height:100vh;max-height:none}'; document.head.append(st);
  const NS = 'http://www.w3.org/2000/svg', crew = window.FIGHTS.floor.crew, lab = (x, y, t) => `<text class="sp-label" x="${x}" y="${y}">${t}</text>`;
  document.getElementById('pic').innerHTML = `<svg class="siteplan bodies tilt is-fight" preserveAspectRatio="xMidYMid slice" viewBox="0 -66 360 324"><g>${g}</g><g class="sp-tokens"></g><g style="opacity:.85">${lab(8, 208, 'STAIRS UP')}${lab(150, 164, 'PLANKS')}${lab(222, 72, 'TARGET')}${lab(298, 82, 'LANDING PAD')}</g></svg>`;
  const svg = document.querySelector('#pic svg'), tokens = svg.querySelector('.sp-tokens'), units = {};
  const props = things.map((q) => { const e = document.createElementNS(NS, 'g'); e.setAttribute('class', 'tprop'); e.innerHTML = q.svg; return { x0: q.x0, x1: q.x1, base: q.base, top: q.top, see: q.see, g: e }; });
  const token = (id, [x, y], cls, data) => { const e = document.createElementNS(NS, 'g'), c = document.createElementNS(NS, 'circle'); e.setAttribute('class', `sp-token ${cls}`); Object.assign(e.dataset, data); e.style.transform = `translate(${x}px, ${y}px)`; c.setAttribute('r', 7); e.append(c); tokens.append(e); units[id] = { at: [x, y], cover: 'half' }; };
  ours.forEach((s, i) => token(crew[i].id, s, '', { op: crew[i].id })); theirs.forEach((s, i) => token(`e:${i}`, s, `fs-foe--${FOES[i]}`, { unit: `e:${i}` }));
  const b = window.Bodies({ svg, crew, seed: 7, props }); b.cue({ stage: { units } }); for (let i = 0; i < 130; i++) b.tick(0.033);
}, [tidy(g), things, OURS, THEIRS, FOES]);
await page.screenshot({ path: `${here}/rooftop.png` }); await browser.close();
execFileSync('convert', [`${here}/rooftop.png`, '-quality', '86', `${here}/rooftop.webp`]); rmSync(`${here}/rooftop.png`);
console.log(readFileSync(`${here}/rooftop.webp`).length);
