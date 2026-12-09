// Random click-through of the built game (CI, .github/workflows/ci.yml; 2026-12-09). Serves dist/ with `vite preview`,
// then at three sizes (a small phone 360x780, a phone 390x844, a phone on its side 844x390) taps random buttons, tabs
// and toggles for a few hundred steps each, reloading now and then so saving and loading are played too. It fails on
// a page error, a console error, or a page wider than the screen (the job screen's map and controls spilled 16px past
// a 390 phone until 2026-12-09 and no test saw it). Each problem prints the last taps that led to it.
//
//   npm run build && npm run monkey              (300 taps at each size)
//   node scripts/monkey.mjs [taps=300] [seed=1]  (the seed picks the taps; the game's own new-game roll still varies)
//   MONKEY_SHOTS=<dir> node scripts/monkey.mjs    (also saves each problem's screen there)
//
// Exits 1 on a problem. Buttons that delete, import or start over are tapped rarely (1 in 100), never skipped.

import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const repo = resolve(new URL('..', import.meta.url).pathname);
if (!existsSync(join(repo, 'dist', 'index.html'))) { console.error('No dist/: run npm run build first.'); process.exit(1); }
const TAPS = Number(process.argv[2] ?? 300);
const SEED = Number(process.argv[3] ?? 1);
const RELOAD_EVERY = 60;
const STUCK_MS = 20000;
const SIZES = [[360, 780], [390, 844], [844, 390]];
const TARGETS = 'button:not([disabled]), [role=button], [role=tab], summary, input[type=checkbox]:not([disabled]), select:not([disabled])';
const SHOTS = process.env.MONKEY_SHOTS || null; // a folder: each problem's screen is saved there (CI uploads it)
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const RISKY = /delete|wipe|erase|import|export|restart|new game|start over|discard|abandon/i;

const port = 4300 + Math.floor(Math.random() * 600);
const server = spawn(join(repo, 'node_modules', '.bin', 'vite'), ['preview', '--port', String(port), '--strictPort', '--bypass-lock'], { cwd: repo, stdio: 'pipe' });
await new Promise((ok, fail) => {
  server.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); });
  server.on('exit', (c) => fail(new Error(`vite preview exited ${c}`)));
  setTimeout(() => fail(new Error('vite preview did not start in 30 s')), 30000).unref();
});

async function play(browser, [w, h], seed) {
  let s = seed >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const size = `${w}x${h}`;
  const trail = [];
  const problems = [];
  const seen = new Set();
  const pending = []; // screenshots of problems, taken before the next tap
  const note = (kind, msg) => {
    const key = `${kind}:${msg}`;
    if (seen.has(key)) return;
    seen.add(key);
    const shot = SHOTS ? join(SHOTS, `${size}-${problems.length + 1}.png`) : null;
    problems.push({ size, kind, msg, trail: trail.slice(-8), shot });
    if (shot) pending.push(page.screenshot({ path: shot, timeout: 5000 }).catch(() => {}));
  };
  page.on('pageerror', (e) => note('page error', `${e.message} @ ${(e.stack ?? '').split('\n')[1]?.trim() ?? ''}`));
  page.on('console', (m) => { if (m.type() === 'error') note('console error', m.text()); });
  page.on('dialog', (d) => d.accept().catch(() => {}));
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'load' });
  await page.waitForTimeout(500);
  const tap = async (i) => {
    await Promise.all(pending.splice(0));
    if (i % RELOAD_EVERY === 0) { trail.push('(reload)'); await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(300); return; }
    // Pick one visible target on the page (the choice is the seeded draw handed in) and mark it.
    const picked = await page.evaluate(({ sel, risky, r1, r2 }) => {
      document.querySelectorAll('[data-monkey]').forEach((e) => e.removeAttribute('data-monkey'));
      const all = [...document.querySelectorAll(sel)].filter((e) => {
        const b = e.getBoundingClientRect(); const st = getComputedStyle(e);
        return b.width > 0 && b.height > 0 && st.visibility !== 'hidden' && st.pointerEvents !== 'none';
      });
      const label = (e) => (e.innerText || e.getAttribute('aria-label') || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 40);
      const safe = all.filter((e) => !new RegExp(risky, 'i').test(label(e)));
      const pool = safe.length && r1 >= 0.01 ? safe : all;
      if (!pool.length) return null;
      const el = pool[Math.floor(r2 * pool.length)];
      el.setAttribute('data-monkey', '1');
      return { tag: el.tagName, label: label(el), options: el.tagName === 'SELECT' ? [...el.options].map((o) => o.value) : null };
    }, { sel: TARGETS, risky: RISKY.source, r1: rnd(), r2: rnd() });
    if (!picked) { trail.push('(nothing to tap)'); await page.waitForTimeout(150); return; }
    trail.push(`${i}:${picked.label}`);
    try {
      if (picked.options) { if (picked.options.length) await page.selectOption('[data-monkey]', picked.options[Math.floor(rnd() * picked.options.length)], { timeout: 1500 }); }
      else await page.click('[data-monkey]', { timeout: 1500, force: true });
    } catch { /* the target went away under the tap: fine */ }
    await page.waitForTimeout(40);
    const wide = await page.evaluate(() => {
      const W = document.documentElement.clientWidth;
      const over = document.documentElement.scrollWidth - W;
      if (over <= 1) return null;
      const out = [...document.querySelectorAll('body *')].find((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.right > W + 1 && getComputedStyle(e).position !== 'fixed'; });
      const name = (e) => [e.tagName.toLowerCase(), ...(e.getAttribute('class') ?? '').trim().split(/\s+/).filter(Boolean)].join('.');
      if (!out) return { over, el: '?', chain: '' };
      // The way up from the spill: where a parent first goes wider than the screen is usually the cause.
      const chain = [];
      for (let e = out.parentElement; e && e !== document.body && chain.length < 6; e = e.parentElement) chain.push(`${name(e)} (right ${Math.round(e.getBoundingClientRect().right)})`);
      const ob = out.getBoundingClientRect();
      return { over, el: `${name(out)} (left ${Math.round(ob.left)}, right ${Math.round(ob.right)})`, chain: chain.join(' < ') };
    });
    if (wide && !seen.has(`wide:${wide.el}`)) { seen.add(`wide:${wide.el}`); note('wider than the screen', `${wide.over}px, first spill: ${wide.el}\n    inside: ${wide.chain}`); }
  };
  for (let i = 1; i <= TAPS; i++) {
    // A tap that hasn't finished in 20 s is a freeze (the game's or the page's): say so and stop this size.
    const stuck = await Promise.race([tap(i).then(() => false), new Promise((ok) => setTimeout(() => ok(true), STUCK_MS))]);
    if (stuck) { note('stuck', `tap ${i} had not finished after ${STUCK_MS / 1000} s`); break; }
  }
  await Promise.race([page.close().catch(() => {}), new Promise((ok) => setTimeout(ok, 5000))]);
  return problems;
}

let problems = [];
const browser = await chromium.launch();
try {
  const runs = await Promise.all(SIZES.map((sz, k) => play(browser, sz, SEED * 1000 + k)));
  problems = runs.flat();
} finally {
  await browser.close();
  server.kill();
}

if (problems.length) {
  for (const p of problems) console.error(`[${p.size}] ${p.kind}: ${p.msg}\n    after: ${p.trail.join(' › ')}${p.shot ? `\n    screen: ${p.shot}` : ''}`);
  console.error(`\n${problems.length} problem(s) in ${TAPS} taps at each of ${SIZES.length} sizes (seed ${SEED}).`);
  process.exit(1);
}
console.log(`Monkey test passed: ${TAPS} random taps at each of ${SIZES.map(([w, h]) => `${w}x${h}`).join(', ')} with no errors and nothing wider than the screen (seed ${SEED}).`);
process.exit(0); // don't wait on the watchdog timers still pending
