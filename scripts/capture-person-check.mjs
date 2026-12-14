// Capture and check (2026-12-11): a runner's page (all four tabs, a level-up waiting), a recruit's and a fallen runner's,
// at a 360 and a 390 phone, a phone on its side (844x390), a desktop and a wide desktop, with the longest words a header
// can carry (a veteran infiltrator in Glass Heights). Fails on sideways overflow, a page error, or any text cut off:
// an element that ends in "…" (text-overflow: ellipsis) and needs it. Run: node scripts/capture-person-check.mjs <out dir> [--no-shots]
import { createNewGame } from '../src/core/state.js';
import { generateRecruit } from '../src/core/recruits.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out = '/tmp/person-check'] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const shots = !process.argv.includes('--no-shots');
mkdirSync(out, { recursive: true });

const s = createNewGame({ seed: 23, startCrew: 'fresh' });
s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
const op = s.crew[0];
Object.assign(op.stats, { marksmanship: 11, cool: 10, tech: 9, nerve: 10 });
op.build = { move: null, payload: null };
op.levelUp = { day: s.day };
Object.assign(op, { role: 'infiltrator', tier: 'veteran', hall: 'heights' });
const rec = generateRecruit(s, { role: 'infiltrator', quality: 'veteran' });
rec.scoutReport = rec.scoutReport ?? 'Spectre reckons they will grow into the hard jobs.';
s.recruits = [rec];

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5198', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const problems = [];
const audit = async (p, label) => {
  const scroll = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (scroll > 0) problems.push(`${label}: overflow ${scroll}px`);
  const cut = await p.evaluate(() => [...document.querySelectorAll('.main *')]
    .filter((el) => el.offsetParent && getComputedStyle(el).textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 1)
    .map((el) => el.textContent.trim().replace(/\s+/g, ' ').slice(0, 60)));
  for (const t of cut) problems.push(`${label}: cut off "${t}"`);
};
const act = (p, action, id, extra = {}) => p.evaluate(([a, i, x]) => {
  const el = document.createElement('button'); el.dataset.action = a; if (i) el.dataset.id = i;
  Object.assign(el.dataset, x); el.hidden = true; document.querySelector('.main').append(el); el.click();
}, [action, id, extra]);
const shot = async (p, name) => { if (shots) await p.screenshot({ path: `${out}/${name}.png`, fullPage: true }); };
try {
  for (const [w, h, name] of [[360, 740, 'narrow'], [390, 844, 'phone'], [844, 390, 'side'], [1280, 900, 'wide'], [1680, 1000, 'xwide']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: shots ? 2 : 1 });
    p.on('pageerror', (e) => problems.push(`${name}: ${e.message}`));
    await p.goto('http://localhost:5198/');
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
    await p.reload(); await p.waitForTimeout(600);
    await act(p, 'open-op', op.id); await p.waitForTimeout(300);
    for (const [n, t] of [['80', 'overview'], ['81', 'skills'], ['82', 'gear'], ['83', 'career']]) {
      await act(p, 'op-tab', t); await p.waitForTimeout(300);
      await audit(p, `${name} runner ${t}`); await shot(p, `${n}-runner-${t}-${name}`);
    }
    await act(p, 'op-tab', 'overview'); await act(p, 'stat-detail'); await p.waitForTimeout(300);
    await audit(p, `${name} runner stat detail`);
    await act(p, 'stat-detail'); await act(p, 'back'); await p.waitForTimeout(200);
    await act(p, 'open-recruit', rec.id); await p.waitForTimeout(300);
    await audit(p, `${name} recruit`); await shot(p, `84-recruit-${name}`);
    await p.close();
  }
  console.log(problems.length ? `PROBLEMS:\n  ${problems.join('\n  ')}` : 'no overflow, nothing cut off, no page errors');
  process.exitCode = problems.length ? 1 : 0;
} finally {
  await b.close();
  process.kill(-srv.pid);
}
