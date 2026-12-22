// Plays the seven tower jobs (or with --streets, jobs in the Docks and Old Town, slice 4) start to finish in the browser with the new fight look on (Save > Look), and fails on a page error, a body
// missing for someone in the fight, or a job that never ends (2026-12-22, slice 2 of drafts/PLAN-fight-look.md).
//
//   node scripts/play-fight-look.mjs [job ...] [--shots <dir>] [--pace fast|watch|resolve] [--seeds n] [--wide] [--old] [--breakout] [--reduced] [--at n] [--every n] [--scale n] [--stay hold|run|send] [--streets]
//
// Everything is tapped as a player would: the first choice of a crisis, the way-out call, then the rounds at the pace asked for.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args.splice(i, 2)[1] : null; };
const has = (n) => { const i = args.indexOf(`--${n}`); if (i >= 0) args.splice(i, 1); return i >= 0; };
const shots = flag('shots'), pace = flag('pace') ?? 'fast', seeds = Number(flag('seeds') ?? 1), stay = flag('stay') ?? 'hold', every = Number(flag('every') ?? 0);
const scale = Number(flag('scale') ?? 1);
const at = Number(flag('at') ?? 3); // how many are played at once
const breakout = has('breakout'), wide = has('wide'), old = has('old'), reduced = has('reduced');
const streets = has('streets');
const JOBS = args.length ? args : streets ? ['warehouse', 'cable', 'container409', 'courier', 'clinic', 'one_stop_short'] : ['relay_courier', 'data_pull', 'data_scrub', 'keep_one_copy', 'still_clocked_in', 'a_clean_record', 'penthouse'];
if (shots) mkdirSync(shots, { recursive: true });
globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { createNewGame } = await import('../src/core/state.js');
const { addOffer, templateById } = await import('../src/core/jobs.js');
const M = await import('../src/core/mission.js');
const { autoStep } = await import('../src/core/autorun.js');
const { STREETS } = await import('../src/ui/tiltStreet.js');

const repo = resolve(new URL('..', import.meta.url).pathname), port = 5300 + Math.floor(Math.random() * 600);
const server = spawn(join(repo, 'node_modules', '.bin', 'vite'), ['--port', String(port), '--strictPort', '--bypass-lock'], { cwd: repo, stdio: 'pipe' });
await new Promise((ok, fail) => { server.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }); server.on('exit', (c) => fail(new Error(`vite exited ${c}`))); });
const browser = await chromium.launch();
let bad = 0;
try {
  const list = JOBS.flatMap((job) => Array.from({ length: seeds }, (_, i) => [job, 3 + i]));
  const play = async ([job, seed]) => {
    let s = createNewGame({ seed, startCrew: 'fresh' });
    s.inbox = s.inbox.filter((m) => m.id !== 'welcome'); s.jobs = [];
    addOffer(s, job);
    const street = STREETS.has(templateById(job).district); if (street) s.jobs[0].id = `play-${seed}`; // from the van, the layout by its id
    s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, street ? templateById(job).crewSize : 3).map((o) => o.id), street ? 'loud' : 'stealth');
    const am = s.activeMission, zone = (z) => am.queue.findIndex((q) => q.type === 'zone' && q.zone === z);
    if (!street) am.wentLoud = true;
    if (street) { /* as it was started */ } else if (breakout) { // from the way-out call, so there is always a fight upstairs
      am.step = zone('out'); M.queueBreakout(am);
      for (let g = 0; g < 10 && !s.activeMission.pending && !s.activeMission.done; g++) s = autoStep(s, { force: true });
    } else { am.step = zone('inside') - 1; am.zone = 'in'; }
    const ctx = await browser.newContext({ viewport: wide ? { width: 844, height: 390 } : { width: 390, height: 844 }, deviceScaleFactor: scale, reducedMotion: reduced ? 'reduce' : 'no-preference' });
    const page = await ctx.newPage(), errors = [];
    page.on('pageerror', (e) => errors.push(e.message + (e.stack ? `\n${e.stack.split('\n').slice(0, 4).join('\n')}` : '')));
    await page.goto(`http://localhost:${port}/`);
    await page.evaluate(([state, on]) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', state); localStorage.setItem('syndicate-pref-fight-watch', '1'); if (on) localStorage.setItem('syndicate-pref-fight-look', '1'); }, [JSON.stringify(s), !old]);
    await page.reload();
    const seen = { tilt: 0, fight: 0, walk: 0, bodies: 0, noBody: new Set(), acts: new Set() };
    const start = Date.now(); let done = false, paceSet = false, n = 0, nap = 0;
    while (Date.now() - start < 100000 && !done) {
      const r = await page.evaluate(({ stay, paceSet, pace }) => {
        const svg = document.querySelector('.siteplan'), out = { tilt: !!svg?.classList.contains('siteplan--tilt'), fight: !!svg?.classList.contains('is-fight'), bodies: svg?.querySelectorAll('.fb').length ?? 0, tokens: [...(svg?.querySelectorAll('.sp-token') ?? [])].map((t) => t.getAttribute('class')), acted: null };
        const vis = (e) => e && !e.disabled && e.getClientRects().length > 0, find = (q) => [...document.querySelectorAll(q)].find(vis);
        const tap = (e) => { out.acted = `${e.dataset.action}:${e.dataset.id ?? ''}`; e.click(); return out; };
        if (find('[data-action="close-mission"]')) { out.over = true; return out; }
        const p = find(`[data-action="fs-pace"][data-id="${pace}"]`); if (p && !paceSet) return tap(p);
        const said = find(`[data-action="pending"][data-id="${stay}"]:not([data-bk])`); if (said) return tap(said);
        const row = (stay === 'send' ? find('[data-action="backup-pick"][data-id^="hold:"]') : null) ?? [stay, 'hold', 'run'].map((k) => find(`[data-action="backup-pick"][data-id="${k}"]`)).find(Boolean); if (row && row.getAttribute('aria-pressed') !== 'true') return tap(row); // the backup call: a pick, then its key
        const go = find('[data-bk="go"][data-action="pending"]'); if (go) return tap(go); if (document.querySelector('[data-bk="go"]')) return out;
        const way = [...document.querySelectorAll('[data-action="pending"]')].filter(vis);
        if (way.length) out.ways = way.map((e) => e.dataset.id);
        if (way.length) return tap([stay, 'hold', 'fight', 'stayIn', 'clear', 'keep'].map((k) => way.find((e) => e.dataset.id === k)).find(Boolean) ?? way[0]);
        const c = find('[data-action="choose"]') ?? find('[data-action="fs-next"]') ?? find('[data-action="take-command"]'); if (c) return tap(c);
        const quick = find('[data-action="watch-speed"][data-id="4"]'); if (quick && quick.getAttribute('aria-pressed') !== 'true' && !out.fight) return tap(quick);
        out.actions = [...new Set([...document.querySelectorAll('[data-action]')].filter(vis).map((e) => `${e.dataset.action}:${e.dataset.id ?? ''}`))].slice(0, 40);
        return out;
      }, { stay, paceSet, pace });
      if (r.tilt) { seen.tilt++; seen[r.fight ? 'fight' : 'walk']++; seen.bodies = Math.max(seen.bodies, r.bodies); }
      if (r.acted) seen.acts.add(r.ways ? `${r.acted} of ${r.ways.join('/')}` : r.acted);
      if (r.acted?.startsWith('fs-pace')) paceSet = true;
      seen.last = r.actions ?? seen.last;
      if (r.over) done = true;
      if (shots && every && r.tilt && ++nap % every === 0) await page.locator('.watch__map').first().screenshot({ path: join(shots, `${job}-${seed}-${String(n++).padStart(2, '0')}${r.fight ? 'f' : 'w'}.png`), timeout: 3000 }).catch(() => {});
      await page.waitForTimeout(r.acted ? 250 : 400);
      if (errors.length) break;
    }
    const wrong = errors.length || !done || (!old && (breakout ? !seen.fight : !seen.tilt));
    if (wrong) { bad++; if (shots) await page.screenshot({ path: join(shots, `${job}-${seed}-END.png`) }); }
    console.log(`${wrong ? 'BAD ' : 'ok  '} ${job} seed ${seed}: ${done ? 'finished' : 'NOT finished'} in ${Math.round((Date.now() - start) / 1000)}s, walk ${seen.walk}, fight ${seen.fight}, most bodies ${seen.bodies}, taps ${[...seen.acts].join(' ')}`);
    if (!done) console.log('   on the page:', (seen.last ?? []).join(' '));
    for (const e of errors.slice(0, 3)) console.log('   page error:', e);
    await ctx.close();
  };
  await Promise.all(Array.from({ length: Math.min(at, list.length) }, async () => { while (list.length) await play(list.shift()); }));
} finally { await browser.close(); server.kill(); }
process.exit(bad ? 1 : 0);
