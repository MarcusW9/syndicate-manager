// Plays three against three in a real browser (ui/roofduel.js; core/tongduel.js, 2027-01-02): a tong's challenge in the inbox, three runners picked by
// hand, answered, and watched to the end. Fails on an error, a fight that never ends, or anybody up or down who core/roofteam.js settled otherwise.
//   node scripts/play-tongduel.mjs [--size 390x844,844x390] [--call each,gang] [--seed 3,4] [--shots <dir>] [--every 0 (seconds, a picture each)]
//     [--scale 1] [--at 2 (how many at once)] [--reduced] [--skip <seconds in> (press Skip then)] [--all (ours have every ability)]
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2), flag = (n, d = null) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d; }, has = (n) => args.includes(`--${n}`);
const shots = flag('shots', join(tmpdir(), 'tongduel')), every = Number(flag('every', 0)), scale = Number(flag('scale', 1)), skip = flag('skip');
mkdirSync(shots, { recursive: true }); globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { createNewGame } = await import('../src/core/state.js');
const { tickTongDuels } = await import('../src/core/tongduel.js');
const { resolveDecision } = await import('../src/core/decisions.js');

/** A new game with a challenge from another tong open, ours made good enough to be asked and armed three ways. */
export function challenged(seed) {
  const s = createNewGame({ seed, startCrew: 'fresh', pyramid: true }); s.inbox = []; const guns = ['nunchaku', 'pistol', 'shotgun', 'assault'];
  s.crew.forEach((op, i) => { for (const k of Object.keys(op.stats)) op.stats[k] = Math.min(20, op.stats[k] + 4); op.gear.bag = [{ item: { uid: `t${i}`, type: guns[i % 4], tier: 'standard' }, x: 0, y: 0 }]; if (has('all')) op.build = { moves: ['counter', 'pinningShot', 'knockedBack'], payload: 'iceRounds', passives: [] }; });
  for (s.day = 42; s.day < 400 && !s.inbox.length; s.day++) tickTongDuels(s);
  s.day = s.inbox[0].day; return s;
}
const repo = resolve(new URL('..', import.meta.url).pathname), port = 5300 + Math.floor(Math.random() * 600);
const server = spawn(join(repo, 'node_modules', '.bin', 'vite'), ['--port', String(port), '--strictPort', '--bypass-lock'], { cwd: repo, stdio: 'pipe' });
await new Promise((ok, fail) => { server.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }); server.on('exit', (c) => fail(new Error(`vite exited ${c}`))); });
const browser = await chromium.launch(); let bad = 0;
{ const p = await browser.newPage(); await p.route(/fonts\.g/, (r) => r.abort()); await p.goto(`http://localhost:${port}/`, { timeout: 60000 }); await p.close(); } // the dev server's first load is slow
async function play(seed, call, [width, height]) {
  const name = `${call}-${seed}-${width}x${height}`, s = challenged(seed), msg = s.inbox[0], errors = [];
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, reducedMotion: has('reduced') ? 'reduce' : 'no-preference' }), page = await ctx.newPage(); page.setDefaultTimeout(8000);
  page.on('pageerror', (e) => errors.push(e.stack ?? e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/favicon|ERR_|fonts/.test(m.text())) errors.push(m.text()); }); await page.route(/fonts\.g/, (r) => r.abort());
  await page.goto(`http://localhost:${port}/`); await page.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', x); }, JSON.stringify(s)); await page.reload();
  await page.locator('[data-action="nav"][data-id="messages"], [data-action="nav"][data-id="inbox"]').locator('visible=true').first().click().catch(() => {});
  if (!(await page.locator('.duelpick:visible').count())) await page.locator(`[data-action="open-message"][data-id="${msg.id}"]:visible`).first().click();
  // one of the three out, which closes the two ways to fight, and the last of the others in
  const on = page.locator('.duelpick__one.is-on'), off = page.locator('.duelpick__one:not(.is-on)'); await on.first().click(); const shut = await page.locator('.chc__row.is-off').count(); await off.last().click();
  const ids = await on.evaluateAll((l) => l.map((e) => e.dataset.id.split('|')[1])); await page.screenshot({ path: join(shots, `${name}-0message.png`), fullPage: true });
  // "chills" opens its box and shuts it again, and the list stays unfolded
  const word = page.locator('.roofknow .term').first(); let box = true;
  if (await word.count()) {
    await page.locator('details', { has: word }).evaluate((e) => { e.open = true; }); await word.click(); box = await page.locator('.roofknow .tipcard').isVisible();
    await page.locator('.roofknow .tipcard').evaluate((e) => e.scrollIntoView({ block: 'center' })); await page.screenshot({ path: join(shots, `${name}-0chilled.png`) }); await word.click(); box &&= !(await page.locator('.roofknow .tipcard').count()) && await word.isVisible();
  }
  const answer = page.locator(`[data-action="decide"][data-option^="${call}@"]`).first(), option = await answer.getAttribute('data-option'); if (!(await answer.isVisible())) await page.locator('.chc__row', { has: answer }).locator('button').first().click(); await answer.evaluate((e) => e.scrollIntoView({ block: 'center' })); await answer.click(); const t0 = Date.now();
  await page.waitForSelector('.rd.is-team'); await page.evaluate(() => { window.__n = 0; const f = () => { window.__n++; if (document.querySelector('.rd-end[hidden]')) requestAnimationFrame(f); }; f(); });
  const over = () => page.locator('.rd-end:not([hidden])').count(); let i = 0, pressed = false;
  while (!(await over()) && Date.now() - t0 < 120000) { if (skip && !pressed && Date.now() - t0 > skip * 1000) { pressed = true; await page.locator('[data-rd="skip"]').click(); } if (every) await page.screenshot({ path: join(shots, `${name}-${String(++i).padStart(3, '0')}.png`) }); await page.waitForTimeout(every ? every * 1000 : 150); }
  const secs = (Date.now() - t0) / 1000, fps = (await page.evaluate(() => window.__n)) / secs; await page.waitForTimeout(900); await page.screenshot({ path: join(shots, `${name}-end.png`) });
  const d = resolveDecision(s, msg.id, option).inbox.find((m) => m.id === msg.id).payload.duel, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const seen = await page.evaluate(() => ({ out: [...document.querySelectorAll('.rd-chip')].map((c) => c.classList.contains('is-out')), shut: [...document.querySelectorAll('.rd-fig')].map((f) => f.classList.contains('is-shut')), left: [...document.querySelectorAll('.rd-fig')].some((f) => f.style.opacity === '0' || f.firstElementChild.style.filter) || !!document.querySelector('.rd-ghost'), wide: document.documentElement.scrollWidth > innerWidth, small: [...document.querySelectorAll('.rd button')].filter((b) => b.offsetParent && b.getBoundingClientRect().height < 44).length }));
  const down = d.hp.map((h) => h <= 0), figs = await page.locator('.rd-fig').evaluateAll((l) => l.map((f) => Math.round(f.getBoundingClientRect().height)));
  await page.locator('[data-rd="done"]').click(); const gone = !(await page.locator('.rd').count()), again = await page.locator('[data-action="duel-watch"]').count(); await page.screenshot({ path: join(shots, `${name}-after.png`), fullPage: true });
  const ok = !errors.length && box && secs < 110 && shut === 2 && same(ids, d.opIds) && same(seen.out, down) && same(seen.shut, down) && !seen.left && !seen.wide && !seen.small && gone && again; if (!ok) bad += 1;
  console.log(`${ok ? 'ok ' : 'BAD'} ${name}: ${d.held.join(' ')}, ${d.beats.length} beats (${d.beats.map((b) => b.do).filter((x) => ['together', 'step', 'answer', 'lost'].includes(x)).join(' ')}) in ${secs.toFixed(1)} s, ${fps.toFixed(0)} frames a second, ${d.won ? 'ours' : 'theirs'} ${d.up.join('-')}${ok ? '' : ` ${JSON.stringify({ box, shut, ids, ops: d.opIds, seen, down, gone, again, figs })}`}`); for (const e of errors.slice(0, 3)) console.log('   ', e);
  await ctx.close();
}
try {
  const jobs = flag('size', '390x844').split(',').flatMap((z) => flag('call', 'each').split(',').flatMap((c) => flag('seed', '3').split(',').map((n) => [Number(n), c, z.split('x').map(Number)])));
  const next = async () => { while (jobs.length) { const j = jobs.shift(); await play(...j).catch((e) => { bad += 1; console.log('BAD', j.join(' '), e.message.slice(0, 1500)); }); } };
  await Promise.all(Array.from({ length: Number(flag('at', 2)) }, next));
} finally { await browser.close(); server.kill(); }
process.exitCode = bad ? 1 : 0;
