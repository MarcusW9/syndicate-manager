// Plays the one against one on a roof in a real browser (ui/roofduel.js, 2026-12-23): a challenge in the inbox, answered by hand, watched to
// the end. Fails on an error, a fight that never ends, or one that ends on other health than core/roofduel.js settled.
//
//   node scripts/play-roofduel.mjs [--held nunchaku:shotgun,...|all] [--size 390x844,844x390] [--shots <dir>] [--every 0 (seconds, a picture each)]
//     [--scale 1 (pixels to a point)] [--slow 1 (CPU slowdown; frames a second are printed)] [--at 3 (how many at once)] [--call go|go:press|go:wait] [--reduced]
//     [--can counter,pinningShot,knockedBack,iceRounds (ours have these)] [--seed 3 (another fight)] [--look blink|spin|under (who does the Counter)]
//     [--seek answer|pin|knock|freeze|counter (the first game from --seed on where the fight has that in it)] [--by us|them (who does it)]
//     [--skip (skips just after the --seek moment; nobody may be left pale, frozen, hidden or in the air)]
//     [--tech (a tech of ours with a cyberdeck and an implant, against a tech where one carries that weapon)]
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args.splice(i, 2)[1] : null; };
const techs = args.includes('--tech'), skip = args.includes('--skip'), reduced = args.includes('--reduced'), scale = Number(flag('scale') ?? 1);
const shots = flag('shots') ?? join(tmpdir(), 'roofduel'), every = Number(flag('every') ?? 0), slow = Number(flag('slow') ?? 1), at = Number(flag('at') ?? 3), call = flag('call') ?? 'go', can = (flag('can') ?? '').split(',').filter(Boolean), look = flag('look'), seek = flag('seek'), by = flag('by') ?? 'us', seedArg = Number(flag('seed') ?? 3);
const sizes = (flag('size') ?? '390x844').split(',').map((z) => z.split('x').map(Number));
const heldArg = flag('held') ?? 'nunchaku:shotgun';
const ALL = ['nunchaku:shotgun', 'pistol:pistol', 'fists:nunchaku', 'bow:pistol', 'liner:shotgun', 'assault:nunchaku', 'rifle:pistol'];
const pairs = (heldArg === 'all' ? ALL : heldArg.split(',')).map((x) => x.split(':'));
mkdirSync(shots, { recursive: true });
globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { createNewGame } = await import('../src/core/state.js');
const { noteJobMeeting, tickFeuds } = await import('../src/core/feuds.js');
const { rollLook, HAS_LOOKS } = await import('../src/core/looks.js');
const { dossierOf } = await import('../src/core/dossier.js');
const { loadoutOf } = await import('../src/core/gear.js');
const { rivalWeapon } = await import('../src/core/roofduel.js');
const { resolveDecision } = await import('../src/core/decisions.js');

/** A new game with a challenge open: ours holding `ours`, against a rival who brings `theirs`. */
export function challenge(ours, theirs, seed = seedArg) {
  const s = createNewGame({ seed, startCrew: 'fresh' }); const op = techs ? s.crew.find((o) => o.role === 'tech') : s.crew.reduce((a, b) => (a.stats.closeCombat + a.stats.combat >= b.stats.closeCombat + b.stats.combat ? a : b));
  s.inbox = []; for (const k of ['cool', 'endurance', 'agility', 'speed']) op.stats[k] = 10;
  if (ours === 'fists') { op.stats.closeCombat = 13; op.stats.combat = 3; } else { op.stats.combat = op.stats.marksmanship = op.stats.closeCombat = 13; op.gear.bag = [{ item: { uid: 'x1', type: ours, tier: 'standard', ...(HAS_LOOKS[ours] ? { look: rollLook(s, 'x1', 'standard', ours) } : {}) }, x: 0, y: 0 }]; }
  if (can.length) op.build = { moves: can.filter((x) => x !== 'iceRounds'), payload: can.includes('iceRounds') ? 'iceRounds' : null, passives: [] };
  if (look) { op.role = look === 'blink' ? 'tech' : 'muscle'; op.spec = null; op.stats.agility = look === 'spin' ? 10 : 14; op.stats.closeCombat = look === 'spin' ? 13 : 12; }
  if (techs) op.gear = loadoutOf(s, ['deck', 'cortex', ...(ours === 'fists' ? [] : [ours])]);
  const heads = new Set(s.rivals.tongs.map((t) => t.headId));
  const card = s.rivals.cards.find((c) => c.tongId && !heads.has(c.id) && (!techs || c.role === 'tech') && (rivalWeapon(s, c, dossierOf(s, c).stats) ?? 'pistol') === theirs) ?? s.rivals.cards.find((c) => c.tongId);
  noteJobMeeting(s, { jobId: 'j1', crewIds: [op.id], rival: { tongId: card.tongId, name: card.name, district: card.home }, events: [{ crisis: 'twist_rival_crew', choiceId: 'race', success: false, actor: { id: op.id } }] });
  s.day = s.feuds.pairs[0].due; if (s.day % 10 === 4) s.day++;
  tickFeuds(s); return s;
}

/** That game, or with --seek the first one whose fight has it. */
function sought(ours, theirs) {
  if (!seek) return challenge(ours, theirs);
  for (let seed = seedArg; seed < seedArg + 400; seed++) {
    const s = challenge(ours, theirs, seed), msg = s.inbox.find((m) => m.kind === 'rooftop'), d = msg && resolveDecision(s, msg.id, call).inbox.find((m) => m.id === msg.id).payload.duel;
    if (d?.held[1] === theirs && d.beats.some((b, i) => b.by === by && (b.do === seek || b[seek] || b.ice === seek) && i < d.beats.length - 1)) return s;
  }
  throw new Error(`no fight with ${seek} in it`);
}

const repo = resolve(new URL('..', import.meta.url).pathname), port = 5300 + Math.floor(Math.random() * 600);
const server = spawn(join(repo, 'node_modules', '.bin', 'vite'), ['--port', String(port), '--strictPort', '--bypass-lock'], { cwd: repo, stdio: 'pipe' });
await new Promise((ok, fail) => { server.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }); server.on('exit', (c) => fail(new Error(`vite exited ${c}`))); });
const browser = await chromium.launch(); let bad = 0;
{ const p = await browser.newPage(); await p.route(/fonts\.g/, (r) => r.abort()); await p.goto(`http://localhost:${port}/`, { timeout: 60000 }); await p.close(); } // the dev server's first load is slow
const play = async ([ours, theirs], [width, height]) => {
  const name = `${ours}-${theirs}-${width}x${height}`, s = sought(ours, theirs), msg = s.inbox.find((m) => m.kind === 'rooftop');
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, reducedMotion: reduced ? 'reduce' : 'no-preference' }); const page = await ctx.newPage(), errors = []; page.setDefaultTimeout(6000);
  page.on('pageerror', (e) => errors.push(e.stack ?? e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/favicon|ERR_|fonts/.test(m.text())) errors.push(m.text()); });
  await page.route(/fonts\.g/, (r) => r.abort());
  await page.goto(`http://localhost:${port}/`);
  await page.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', x); }, JSON.stringify(s)); await page.reload();
  await page.locator('[data-action="nav"][data-id="messages"], [data-action="nav"][data-id="inbox"]').locator('visible=true').first().click().catch(() => {});
  if (!(await page.locator('.chc__row:visible').count())) await page.locator(`[data-action="open-message"][data-id="${msg.id}"]:visible`).first().click();
  await page.screenshot({ path: join(shots, `${name}-0message.png`), fullPage: true });
  if (slow > 1) { const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: slow }); }
  const answer = page.locator(`[data-action="decide"][data-option="${call}"]`).first(); await page.locator('.chc__row', { has: answer }).locator('button').first().evaluate((e) => e.scrollIntoView({ block: 'center' })); if (!(await answer.isVisible())) await page.locator('.chc__row', { has: answer }).locator('button').first().click(); await answer.evaluate((e) => e.scrollIntoView({ block: 'center' })); await answer.click(); const t0 = Date.now();
  await page.waitForSelector('.rd', { timeout: 8000 });
  await page.evaluate(() => { window.__n = 0; const f = () => { window.__n++; if (document.querySelector('.rd-end[hidden]')) requestAnimationFrame(f); }; f(); });
  if (skip) { const word = { answer: 'Counter', pin: 'Pinned', knock: 'Knocked back', freeze: 'Frozen', counter: 'Hits back' }[seek]; if (seek === 'answer') await page.waitForFunction(() => document.querySelector('.rd-ghost') || /already there/.test(document.querySelector('.rd-line').textContent), null, { timeout: 60000 }); else await page.waitForFunction((w) => document.querySelector('.rd-shout').textContent === w, word, { timeout: 60000 }); await page.waitForTimeout(seek === 'answer' ? 0 : 250); await page.locator('[data-rd="skip"]').click(); }
  let i = 0; const over = () => page.locator('.rd-end:not([hidden])').count();
  while (!(await over()) && Date.now() - t0 < 120000) { if (every) { i += 1; await page.screenshot({ path: join(shots, `${name}-${String(i).padStart(2, '0')}.png`) }); } await page.waitForTimeout(every ? every * 1000 : 200); }
  const secs = (Date.now() - t0) / 1000, fps = (await page.evaluate(() => window.__n)) / secs;
  await page.waitForTimeout(700); await page.screenshot({ path: join(shots, `${name}-end.png`) });
  const left = await page.evaluate(() => [...document.querySelectorAll('.rd-fig')].some((f) => f.style.opacity === '0' || f.firstElementChild.style.filter) || !!document.querySelector('.rd-ghost'));
  const shown = await page.locator('.rd-name em').allInnerTexts(), wide = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  const small = await page.locator('.rd button:visible').evaluateAll((l) => l.filter((b) => b.getBoundingClientRect().height < 44).length);
  await page.locator('[data-rd="done"]').click(); const gone = !(await page.locator('.rd').count()); const again = await page.locator('[data-action="duel-watch"]').count();
  const d = resolveDecision(s, msg.id, call).inbox.find((m) => m.id === msg.id).payload.duel;
  const ok = !errors.length && secs < 110 && shown.join() === d.hp.join() && !left && gone && again && !wide && !small; if (!ok) bad += 1;
  console.log(`${ok ? 'ok ' : 'BAD'} ${name}: ${d.held.join(' v ')}, ${d.beats.length} beats${d.beats.map((b) => (b.do === 'answer' ? ` ${b.by}:counter/${b.look}` : b.do === 'lost' ? ` ${b.by}:lost/${b.why}` : b.ice ? ` ${b.by}:${b.ice}` : '')).join('')} in ${secs.toFixed(1)} s, ${fps.toFixed(0)} frames a second, ends ${shown.join(' and ')}${ok ? '' : ` (left ${left}; settled ${d.hp.join(' and ')}; gone ${gone}, again ${again}, wide ${wide}, small ${small})`}`); for (const e of errors.slice(0, 3)) console.log('   ', e);
  await ctx.close();
};
try {
  const jobs = sizes.flatMap((z) => pairs.map((p) => [p, z])); const next = async () => { while (jobs.length) { const [p, z] = jobs.shift(); await play(p, z).catch((e) => { bad += 1; console.log('BAD', p.join(' v '), z.join('x'), e.message.slice(0, 1800)); }); } };
  await Promise.all(Array.from({ length: at }, next));
} finally { await browser.close(); server.kill(); }
process.exitCode = bad ? 1 : 0;
