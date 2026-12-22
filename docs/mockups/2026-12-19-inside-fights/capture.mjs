// Real fight frames on the three inside floors (floors.mjs). Mockup only: nothing in src/ is changed on disk.
//
// In node: a Glass Heights job (Relay Courier, seed 3, three runners) is stepped to its target, goes loud and digs in
// ("Dig in and send for backup", the way out built 2026-12-19), so a runner from the tong is already on the way. Staging,
// said here and in the README: a hound drone and a gun drone are added to the job's own force (corporate security and a
// drone), and the fight's spots (b.spots) are swapped for the floor's.
//
// In the browser (the game itself, served by Vite), three modules are patched in memory as they load (page.route):
//   core/multimap.js runSite   returns the floor, so the watch draws it
//   core/runfight.js stageOf   the help's door is the floor's real door (b.spots.helpDoor), not a point behind the crew
//   ui/siteplan.js frameFight  (the dark set only) the camera frames the fight's room, not just the tokens
// and the dark is laid over the map (the fight's room lit, the rest of the floor dark, a glimpse through each door).
//
// Run from the repository root (needs `npm ci` once): node docs/mockups/2026-12-19-inside-fights/capture.mjs
import { dugIn, onFloor } from './stage.mjs';
import { handFloor, genFloor, shellFloor } from './floors.mjs';
import { towerFloor } from './towers.mjs';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const out = new URL('.', import.meta.url).pathname;
const tmp = `${out}raw/`;
mkdirSync(tmp, { recursive: true });
const only = process.argv[2] ?? null; // a look's letter, to redo one

// ROUND=2: the two towers' four fight floors (towers.mjs, build-towers.mjs FIGHT_FLOORS) instead of the three looks.
const ROUND2 = process.env.ROUND === '2';
const looks = (ROUND2
  ? [['t1-24', towerFloor('core', 24)], ['t1-34', towerFloor('core', 34)], ['t2-10', towerFloor('slab', 10)], ['t2-15', towerFloor('slab', 15)]]
  : [['a', handFloor()], ['b', genFloor('floor31')], ['c', shellFloor('floor31')]]
).filter(([k]) => !only || k === only);

const base = dugIn();
const b0 = base.activeMission.battle;
console.log('fight:', b0.type, 'runners', b0.runners.map((r) => r.handle), 'enemies', b0.enemies.map((e) => e.kind), 'help', (b0.reinforce ?? []).map((h) => `${h.runner.handle} r${h.round}`));

const css = readFileSync(`${out}inside.css`, 'utf8');
const root = new URL('../../../', import.meta.url).pathname;
const port = 5600 + Math.floor(Math.random() * 300);
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', String(port), '--strictPort'], { cwd: root, stdio: 'pipe', detached: true });
await new Promise((ok) => srv.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }));
const browser = await chromium.launch();

const PATCH = {
  'core/multimap.js': [['export function runSite(am, tpl) {', 'export function runSite(am, tpl) { if (globalThis.__floorSite) return globalThis.__floorSite;']],
  'core/runfight.js': [['if (b.help) {', 'if (b.help && b.spots?.helpDoor) door = b.spots.helpDoor; else if (b.help) {']],
  'ui/siteplan.js': [['export function frameFight(pts, ar = 1.5, H = 240, { close = false } = {}) {',
    'export function frameFight(pts, ar = 1.5, H = 240, { close = false } = {}) { const R = globalThis.__room; if (R && !close) pts = [...pts, [R.x + 22, R.y + 24], [R.x + R.w - 22, R.y + R.h - 22]];']],
};

/** The dark (phase 5, visual only): the floor black beyond the fight's room, a soft edge, light leaking from each door. Under the tokens. */
function darkSvg(f) {
  const R = f.ground.room;
  const doors = [...f.ground.entrances, f.ground.helpDoor];
  return `<defs><filter id="ff-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
    <mask id="ff-lit" maskUnits="userSpaceOnUse" x="-60" y="-60" width="480" height="360"><rect x="-60" y="-60" width="480" height="360" fill="#fff"/>
      <g filter="url(#ff-soft)" fill="#000"><rect x="${R.x + 2}" y="${R.y + 2}" width="${R.w - 4}" height="${R.h - 4}"/>${doors.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" opacity="0.7"/>`).join('')}</g></mask></defs>
    <rect class="ff-dark" x="-60" y="-60" width="480" height="360" mask="url(#ff-lit)"/>`;
}

async function play(tag, f, st, { dark = false, landscape = false } = {}) {
  const p = await browser.newPage(landscape ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 } : { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  p.on('pageerror', (e) => console.error(tag, 'page error', e.message));
  for (const [file, swaps] of Object.entries(PATCH)) {
    if (file === 'ui/siteplan.js' && !dark) continue;
    await p.route((u) => u.pathname === `/src/${file}`, async (route) => {
      const res = await route.fetch();
      let body = await res.text();
      for (const [a, b] of swaps) { if (!body.includes(a)) throw new Error(`patch missed in ${file}`); body = body.replace(a, b); }
      await route.fulfill({ response: res, body });
    });
  }
  await p.addInitScript(([state, site, room]) => {
    globalThis.__floorSite = site;
    if (room) globalThis.__room = room;
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.clear();
    localStorage.setItem('syndicate-active-slot', '1');
    localStorage.setItem('syndicate-slot-1', state);
    localStorage.setItem('syndicate-pref-fight-watch', '1');
  }, [JSON.stringify(st), f.site, dark ? f.ground.room : null]);
  await p.goto(`http://localhost:${port}/`);
  await p.waitForSelector('.watch', { timeout: 20000 });
  await p.addStyleTag({ content: css });
  await p.waitForTimeout(2500);
  // The dark: kept in the map's svg under the tokens, put back if the map is drawn again.
  if (dark) {
    await p.evaluate(([svg, room]) => {
      const put = () => {
        const map = [...document.querySelectorAll('svg.siteplan')].find((x) => x.getBoundingClientRect().width > 0);
        if (!map || map.querySelector('.ff-darkwrap')) return;
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('class', 'ff-darkwrap'); g.innerHTML = svg;
        map.insertBefore(g, map.querySelector('.sp-fx'));
        const box = map.closest('.watch__map');
        if (box && !box.querySelector('.ff-floortag')) { const t = document.createElement('span'); t.className = 'ff-floortag'; t.textContent = room; box.append(t); }
      };
      put(); new MutationObserver(put).observe(document.body, { childList: true, subtree: true });
    }, [darkSvg(f), f.ground.floorTag]);
  }
  if (process.env.DEBUG) await p.evaluate(() => { window.__seen = []; new MutationObserver((ms) => { for (const m of ms) { const t = m.target; if (m.type === 'attributes' && t.classList?.contains('fs-letterbox')) window.__seen.push('letterbox'); for (const n of m.addedNodes ?? []) if (n.classList?.contains('fs-doorlight')) window.__seen.push('door'); } }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }); });
  const shots = [];
  const shoot = async (name) => { await p.evaluate(() => {
    const el = [...document.querySelectorAll('.watch__map')].find((x) => x.getBoundingClientRect().width);
    if (!el) return;
    const bar = document.querySelector('.topbar, header')?.getBoundingClientRect().bottom ?? 0;
    let c = el.parentElement;
    while (c && !(c.scrollHeight > c.clientHeight && /auto|scroll/.test(getComputedStyle(c).overflowY))) c = c.parentElement;
    (c ?? document.scrollingElement).scrollTop += el.getBoundingClientRect().top - bar - 6;
  }); await p.waitForTimeout(120); const path = `${tmp}${tag}-${name}.png`; await p.screenshot({ path }); shots.push(path); return path; };
  const has = async (sel) => (await p.locator(sel).filter({ visible: true }).count()) > 0;
  const vis = (sel) => p.locator(sel).filter({ visible: true }).first();
  if (await has('[data-action="fs-pace"][data-id="watch"]')) { await vis('[data-action="fs-pace"][data-id="watch"]').click(); await p.waitForTimeout(800); }
  await p.waitForTimeout(600);
  await shoot('start');
  // Rounds with Next round until the help comes in (Dig in's arrival: the camera closes on an enemy, the shot from beyond the help's
  // door, then the helpers run in). Watched after every click: a crew call answered can play the next round straight away.
  let door = 0;
  const watch = async (ms) => {
    for (let t = 0; t < ms && door < 2; t += 140) {
      await p.waitForTimeout(140);
      if (await p.evaluate(() => !!document.querySelector('.fs-doorlight, .fs-letterbox'))) { await shoot(`door-${++door}`); if (door === 1) await p.waitForTimeout(650); }
    }
    if (door >= 2) { await p.waitForTimeout(3000); await shoot('in'); door = 3; }
  };
  const answer = async () => {
    for (let k = 0; k < 4 && door < 3 && (await has('[data-action="pending"]')); k++) {
      const keep = p.locator(['clear', 'stayIn', 'keep', 'carryOn'].map((id) => `[data-action="pending"][data-id="${id}"]`).join(', ')).filter({ visible: true }).first();
      if (!(await keep.count())) break;
      await keep.click(); await watch(2500);
    }
  };
  for (let r = 0; r < 7 && door < 3; r++) {
    if (r === 1) await shoot('round-2');
    await answer();
    if (door >= 3 || !(await has('[data-action="fs-next"]'))) break;
    await vis('[data-action="fs-next"]').click();
    await watch(9000);
  }
  if (!door) console.log(tag, 'no door beat seen', process.env.DEBUG ? await p.evaluate(() => window.__seen.join(',')) : '');
  if (process.env.DEBUG) console.log(await p.evaluate(() => [...document.querySelectorAll('.feed li, .watch__feed *')].slice(-12).map((x) => x.innerText).join(' / ').slice(0, 1500)));
  await p.close();
  return shots;
}

try {
  for (const [k, f] of looks) {
    const st = onFloor(base, f);
    for (const [suffix, opts] of (process.env.DEBUG ? [['', {}]] : ROUND2 ? [['', {}], ['-dark', { dark: true }], ['-dark-land', { dark: true, landscape: true }]] : [['', {}], ['-land', { landscape: true }], ['-dark', { dark: true }], ['-dark-land', { dark: true, landscape: true }]]).filter(([x]) => !process.env.LAND || (process.env.LAND === 'dark' ? x.includes('dark') : x))) {
      const shots = await play(`${k}${suffix}`, f, st, opts);
      console.log(k + suffix, shots.map((x) => x.split('/').pop()).join(' '));
    }
  }
} finally {
  await browser.close();
  try { process.kill(-srv.pid); } catch { /* gone */ }
}

// The frames kept, under the README's numbers (raw/ is scratch and is not kept).
const KEEP = {
  '07-a-fight': 'a-start', '08-a-help-shot': 'a-door-1', '09-a-help-in': 'a-in',
  '10-b-fight': 'b-start', '11-b-help-shot': 'b-door-1', '12-b-help-in': 'b-in',
  '13-c-fight': 'c-start', '14-c-help-shot': 'c-door-1', '15-c-help-in': 'c-in',
  '16-a-fight-land': 'a-land-start', '17-b-fight-land': 'b-land-start', '18-c-fight-land': 'c-land-start',
  '19-a-dark': 'a-dark-start', '20-a-dark-help-in': 'a-dark-in', '21-b-dark': 'b-dark-start', '22-b-dark-help-in': 'b-dark-in',
  '23-c-dark': 'c-dark-start', '24-c-dark-help-in': 'c-dark-in',
  '25-a-dark-land': 'a-dark-land-start', '26-b-dark-land': 'b-dark-land-start', '27-c-dark-land': 'c-dark-land-start', '28-c-dark-land-help-in': 'c-dark-land-in',
};
// Round 2's frames: each floor lit, then in the dark (the fight and the help coming in), then the dark at 844x390.
const KEEP2 = {};
let at = 33;
for (const k of ['t1-24', 't1-34', 't2-10', 't2-15']) {
  for (const [name, from] of [['fight', `${k}-start`], ['dark', `${k}-dark-start`], ['dark-help-shot', `${k}-dark-door-1`], ['dark-help-in', `${k}-dark-in`], ['dark-land', `${k}-dark-land-start`]]) KEEP2[`${at++}-${k}-${name}`] = from;
}
const { existsSync, copyFileSync } = await import('node:fs');
for (const [to, from] of Object.entries(ROUND2 ? KEEP2 : KEEP)) if (existsSync(`${tmp}${from}.png`)) copyFileSync(`${tmp}${from}.png`, `${out}${to}.png`);
