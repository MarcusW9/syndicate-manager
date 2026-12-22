// The contact sheet of the fight look's slice 1 (2026-12-22, drafts/PLAN-fight-look.md): 12 rolled tower floors, three a shell, each drawn from
// a slight tilt (src/ui/tilt.js) and as the game draws it today (src/ui/siteplan.js), with the fight's spots marked. The people are the job
// fight mockup's small bodies (docs/mockups/2026-12-22-job-fight/), standing on the rules' own spots (core/fightmap.js stageSpots). Writes
// <nn>-<tower>-<floor>-tilt.webp and -today.webp, two phone frames of three of them, the hand-drawn floor, and contact-sheet.webp.
//
//   node scripts/preview-tilt.mjs docs/mockups/2026-12-22-tilt-floors
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { towerFloor } from '../src/core/towerfloor.js';
import { stageSpots, stageNeed } from '../src/core/fightmap.js';
import { sitePlanSvg, frameFight, fightSpan, floorTag } from '../src/ui/siteplan.js';
import { tiltSite } from '../src/ui/tilt.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const out = resolve(process.argv[2] ?? 'tilt-preview');
mkdirSync(out, { recursive: true });
const MOCK = pathToFileURL(resolve(import.meta.dirname, '../docs/mockups/2026-12-22-job-fight/index.html')).href;
/** Three floors a shell: server rooms, A Clean Record's records room (floor 42) and Penthouse Heist's study (floor 71). Any tower can get either. */
const FLOORS = [['core', 24], ['core', 42, 'records'], ['core', 71, 'study'], ['slab', 16], ['slab', 33], ['slab', 71, 'study'], ['corner', 31], ['corner', 42, 'records'], ['corner', 52], ['side', 12], ['side', 47], ['side', 71, 'study']];
const PHONE = new Set(['core-24', 'corner-31', 'side-71']); // also framed as the game's fight camera would, upright and on its side
const FOES = ['corp', 'secforce', 'corp', 'drone', 'gunDrone'];
const CREW = 4;

const pics = FLOORS.map(([tower, floor, room = 'server'], i) => {
  const site = towerFloor(tower, floor, room, 4, room === 'study'), map = tiltSite(site), s = stageSpots(site, 'target', stageNeed(CREW));
  const ours = s.crew.slice(0, CREW), theirs = s.guards.slice(0, FOES.length), spare = [...s.crew.slice(CREW).map((x) => ['us', x.at]), ...s.guards.slice(FOES.length).map((x) => ['them', x.at])];
  const frame = (ar) => { const f = frameFight([...ours, ...theirs].map((x) => x.at), ar, 240, { ground: fightSpan(site, ar) }); return [f[0] - f[2] * 0.1, f[1] - f[3] * 0.1, f[2] * 1.2, f[3] * 1.2]; }; // the mockup's camera: a fifth further back
  return { name: `${String(i + 1).padStart(2, '0')}-${tower}-${floor}`, key: `${tower}-${floor}`, title: `${site.name.replace(/^a /, '')}`, tag: floorTag(site), map, today: sitePlanSvg({ site }), ours, theirs, spare, up: frame(390 / 560), side: frame(844 / 390) };
});

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 1 });
page.on('pageerror', (e) => { throw e; });
await page.goto(MOCK);
await page.evaluate(() => { window.JF.cur.old = true; window.requestAnimationFrame = () => 0; document.body.innerHTML = '<div id="pic"></div>'; const s = document.createElement('style'); s.textContent = 'body{margin:0;padding:0;background:#030405;overflow:hidden}#pic svg{display:block;position:fixed;inset:0;width:100vw;height:100vh;opacity:1}.tprop{transition:none!important}'; document.head.append(s); });

/** Draws one picture in the page: how: 'tilt' | 'today' | 'hand' (the mockup's own floor). */
const draw = (p, how, view) => page.evaluate(([p, how, view, FOES]) => {
  const pic = document.getElementById('pic'), NS = 'http://www.w3.org/2000/svg', crew = window.FIGHTS.floor.crew;
  const spots = (r) => p.spare.map(([side, [x, y]]) => `<ellipse cx="${x}" cy="${y + (r ? 5.2 : 0)}" rx="${r ? 5 : 4}" ry="${r ? 2 : 4}" fill="none" stroke="${side === 'us' ? '#5ff5e6' : '#ff5a72'}" stroke-width=".7" stroke-dasharray="2 1.4" opacity=".55"/>`).join('');
  if (how === 'today') {
    pic.innerHTML = p.today; const svg = pic.firstElementChild; svg.setAttribute('viewBox', view.join(' ')); svg.classList.add('is-fight'); const t = svg.querySelector('.sp-tokens');
    t.innerHTML = spots(false) + [...p.ours.map((s) => ['#3de8d8', s]), ...p.theirs.map((s) => ['#ff3d5f', s])].map(([c, { at: [x, y] }]) => `<circle cx="${x}" cy="${y}" r="7.5" fill="#0b0d11" stroke="${c}" stroke-width="1.8"/><circle cx="${x}" cy="${y - 1.6}" r="2.3" fill="${c}"/><path d="M${x - 4} ${y + 5}q4 -7 8 0Z" fill="${c}"/>`).join('');
    return null;
  }
  const label = (l) => `<text class="sp-label ${l.hi ? 'sp-label--hi' : ''}" x="${l.x}" y="${l.y}">${l.text}</text>`;
  pic.innerHTML = `<svg class="siteplan bodies tilt is-fight" viewBox="${view.join(' ')}"><g>${p.map.ground}</g>${p.map.dark}<g>${spots(true)}</g><g class="sp-tokens"></g><g style="opacity:.8">${p.map.labels.map(label).join('')}</g></svg>`;
  const svg = pic.firstElementChild, tokens = svg.querySelector('.sp-tokens');
  const props = p.map.things.map((q) => { const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'tprop'); g.innerHTML = q.svg; return { x0: q.x, x1: q.x + q.w, base: q.base, top: q.top, see: q.fades, g }; });
  const units = {}, token = (id, s, cls, data) => { const g = document.createElementNS(NS, 'g'), ring = document.createElementNS(NS, 'circle'); g.setAttribute('class', `sp-token ${cls}`); Object.assign(g.dataset, data); g.style.transform = `translate(${s.at[0]}px, ${s.at[1]}px)`; ring.setAttribute('class', data.op ? 'sp-face__ring' : 'fs-foe__ring'); ring.setAttribute('r', '7.5'); ring.setAttribute('fill', 'none'); ring.style.stroke = data.op ? '#3de8d8' : '#ff3d5f'; ring.style.strokeWidth = '1.6'; g.append(ring); tokens.append(g); units[id] = { at: s.at, cover: s.cover }; };
  p.ours.forEach((s, i) => token(crew[i].id, s, '', { op: crew[i].id })); p.theirs.forEach((s, i) => token(`e:${i}`, s, `fs-foe--${FOES[i]}`, { unit: `e:${i}` }));
  const b = window.Bodies({ svg, crew, seed: 7, props }); b.cue({ stage: { units } }); for (let i = 0; i < 130; i++) b.tick(0.033); // long enough to settle into their poses
  return props.filter((q) => q.hid).length;
}, [p, how, view, FOES]);
const shot = async (file, w, h) => { await page.setViewportSize({ width: w, height: h }); await page.screenshot({ path: `${out}/${file}.png` }); execFileSync('convert', [`${out}/${file}.png`, '-quality', '84', `${out}/${file}.webp`]); rmSync(`${out}/${file}.png`); };

const index = [];
for (const p of pics) {
  const view = p.map.box, H = Math.round((1200 * view[3]) / view[2]);
  const faded = await draw(p, 'tilt', view); await shot(`${p.name}-tilt`, 1200, H);
  await draw(p, 'today', view); await shot(`${p.name}-today`, 1200, H);
  if (PHONE.has(p.key)) for (const [k, w, h] of [['upright', 390, 560], ['side', 844, 390]]) { await draw(p, 'tilt', p[k === 'upright' ? 'up' : 'side']); await page.setViewportSize({ width: w, height: h }); await shot(`${p.name}-phone-${k}`, w, h); }
  index.push({ name: p.name, title: p.title, tag: p.tag, w: 1200, h: H, phone: PHONE.has(p.key) });
  console.log(p.name, p.tag, `${p.map.things.length} standing, ${faded} faded for someone, ${Math.round((p.map.ground.length + p.map.things.reduce((n, q) => n + q.svg.length, 0)) / 1000)}k`);
}
// the hand-drawn floor of the mockup, for comparison: floor 16 of the slab, the same site as 04
await page.evaluate(() => { const f = window.FIGHTS.floor, m = window.TiltMap, pic = document.getElementById('pic'); pic.innerHTML = f.svg; const svg = pic.firstElementChild; svg.classList.add('tilt', 'bodies'); const t = svg.querySelector('.sp-tokens'); m.into(svg, 'floor', f.site).sort((a, b) => a.base - b.base).forEach((q) => t.append(q.g)); });
const v = pics[3].map.box; await page.evaluate((b) => document.querySelector('#pic svg').setAttribute('viewBox', b.join(' ')), v); await shot('00-hand-drawn', 1200, Math.round((1200 * v[3]) / v[2]));

// the sheet: a shell a row, today's drawing under each floor
const cell = (p) => `<figure><figcaption><b>${p.title}</b> ${p.tag}</figcaption><img src="${pathToFileURL(`${out}/${p.name}-tilt.webp`).href}"><img class="now" src="${pathToFileURL(`${out}/${p.name}-today.webp`).href}"></figure>`;
writeFileSync(`${out}/.sheet.html`, `<!DOCTYPE html><meta charset="utf-8"><style>body{margin:0;padding:20px;width:1860px;background:#0b0d11;color:#dfe6f2;font:600 17px Rajdhani,sans-serif;display:grid;grid-template-columns:repeat(3,1fr);gap:22px 16px;box-sizing:border-box}figure{margin:0;display:flex;flex-direction:column;gap:6px}figcaption{letter-spacing:.04em;color:#8a93a6}b{color:#dfe6f2}img{width:100%;display:block}.now{width:50%}</style>${index.map(cell).join('')}`);
await page.setViewportSize({ width: 1860, height: 1000 }); await page.goto(pathToFileURL(`${out}/.sheet.html`).href);
await page.screenshot({ path: `${out}/contact-sheet.png`, fullPage: true }); execFileSync('convert', [`${out}/contact-sheet.png`, '-quality', '84', `${out}/contact-sheet.webp`]); rmSync(`${out}/contact-sheet.png`); rmSync(`${out}/.sheet.html`);
await browser.close();
