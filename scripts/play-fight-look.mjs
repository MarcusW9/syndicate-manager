// Plays the seven tower jobs start to finish in a real browser with the new fight look on (Save > Look), and fails on a page error, a
// console error, a job that never reaches its final report, a job with no fight on a tilted floor, or a room's name left cut off by the
// map's edge (2026-12-22, slice 2 of drafts/PLAN-fight-look.md; sizes, floors by seed and the names the same day).
//
//   node scripts/play-fight-look.mjs [job ...] [--size 390x844,844x390] [--seed 3] [--seeds 1] [--stay hold|run|send] [--shots <dir>]
//     --streets     jobs in the Docks and Old Town instead (slice 4), or name the jobs: from the van to the end, the layout by the seed
//     --lift        from the lift up, the walk included (without it: from the way-out call, so there is always a fight on the floor)
//     --critical stabilise|push|extract   the answer when someone is critical (stabilise if anyone can, else push on)
//     --pace fast|watch|resolve   --reduced (reduced motion)   --old (the setting off)
//     --carry deck,medkit+shotgun,bow   what each runner has in their bag, first to last ('-' for nothing)
//     --at n        how many are played at once (4)            --scale n (pixels to a point)   --every n (a picture of the map every n looks)
//
// The floor comes from the job's id, and a new game always hands out the same first id, so the job is offered `seed` times and the last one
// played: another seed is another floor. Everything is tapped as a player would: a crisis's first choice, the way-out call, then the rounds.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args.splice(i, 2)[1] : null; };
const has = (n) => { const i = args.indexOf(`--${n}`); if (i >= 0) args.splice(i, 1); return i >= 0; };
const shots = flag('shots') ?? join(tmpdir(), 'fight-look'), pace = flag('pace') ?? 'fast', stay = flag('stay') ?? 'hold', every = Number(flag('every') ?? 0), critical = flag('critical') ?? 'stabilise';
const first = Number(flag('seed') ?? 3), seeds = Number(flag('seeds') ?? 1), scale = Number(flag('scale') ?? 1), at = Number(flag('at') ?? 4);
const sizes = (flag('size') ?? '390x844').split(',').map((z) => z.split('x').map(Number));
const carry = (flag('carry') ?? '').split(',');
const lift = has('lift'), streets = has('streets'), old = has('old'), reduced = has('reduced');
const { INSIDE_FIGHTS } = await import('../src/data/towers.js');
const { templateById, addOffer } = await import('../src/core/jobs.js');
const { STREETS } = await import('../src/ui/tiltStreet.js');
const onStreet = (j) => STREETS.has(templateById(j)?.district);
const JOBS = args.length ? args : streets ? ['warehouse', 'cable', 'container409', 'courier', 'clinic', 'one_stop_short'] : Object.keys(INSIDE_FIGHTS);
const odd = JOBS.find((j) => !INSIDE_FIGHTS[j] && !onStreet(j)); if (odd) { console.error(`${odd} is not a tower job or one in the Docks or Old Town: ${Object.keys(INSIDE_FIGHTS).join(' ')}`); process.exit(2); }
mkdirSync(shots, { recursive: true });
globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { createNewGame } = await import('../src/core/state.js');
const M = await import('../src/core/mission.js');
const { loadoutOf } = await import('../src/core/gear.js');
const { autoStep } = await import('../src/core/autorun.js');

const repo = resolve(new URL('..', import.meta.url).pathname), port = 5300 + Math.floor(Math.random() * 600);
const server = spawn(join(repo, 'node_modules', '.bin', 'vite'), ['--port', String(port), '--strictPort', '--bypass-lock'], { cwd: repo, stdio: 'pipe' });
await new Promise((ok, fail) => { server.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }); server.on('exit', (c) => fail(new Error(`vite exited ${c}`))); });
const browser = await chromium.launch();
let bad = 0;
try {
  const list = sizes.flatMap((size) => JOBS.flatMap((job) => Array.from({ length: seeds }, (_, i) => [job, first + i, size])));
  const play = async ([job, seed, [width, height]]) => {
    const name = `${job}-${seed}-${width}x${height}`;
    let s = createNewGame({ seed, startCrew: 'fresh' });
    s.crew.forEach((o, i) => { if (carry[i] && carry[i] !== '-') o.gear = loadoutOf(s, carry[i].split('+')); });
    s.inbox = s.inbox.filter((m) => m.id !== 'welcome'); s.jobs = [];
    for (let i = 0; i < Math.max(1, seed); i++) { s.jobs = []; addOffer(s, job); }
    const street = onStreet(job) && !INSIDE_FIGHTS[job];
    s = M.startMission(s, s.jobs.at(-1).id, s.crew.slice(0, street ? templateById(job).crewSize : 3).map((o) => o.id), street ? 'loud' : 'stealth');
    const am = s.activeMission, zone = (z) => am.queue.findIndex((q) => q.type === 'zone' && q.zone === z);
    if (!street) am.wentLoud = true;
    if (street) { /* from the van, as it was started */ } else if (!lift) { // from the way-out call, so there is always a fight upstairs
      am.step = zone('out'); M.queueBreakout(am);
      for (let g = 0; g < 10 && !s.activeMission.pending && !s.activeMission.done; g++) s = autoStep(s, { force: true });
    } else { am.step = zone('inside') - 1; am.zone = 'in'; }
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, reducedMotion: reduced ? 'reduce' : 'no-preference' });
    const page = await ctx.newPage(), errors = [];
    page.on('pageerror', (e) => errors.push(e.message + (e.stack ? `\n${e.stack.split('\n').slice(0, 4).join('\n')}` : '')));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
    await page.goto(`http://localhost:${port}/`);
    await page.evaluate(([state, on]) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', state); localStorage.setItem('syndicate-pref-fight-watch', '1'); localStorage.setItem('syndicate-pref-fight-look', on ? '1' : '0'); }, [JSON.stringify(s), !old]);
    await page.reload();
    const seen = { tilt: 0, fight: 0, walk: 0, bodies: 0, noBody: new Set(), acts: new Set(), cut: new Map() };
    const snap = (tag) => page.locator('.watch__map').first().screenshot({ path: join(shots, `${name}-${tag}.png`), timeout: 3000 }).catch(() => {});
    const start = Date.now(); let done = false, paceSet = false, n = 0, nap = 0, fights = 0, before = '';
    while (Date.now() - start < 100000 && !done) {
      const r = await page.evaluate(({ stay, paceSet, pace, critical }) => {
        const svg = document.querySelector('.siteplan'), out = { tilt: !!svg?.classList.contains('siteplan--tilt'), fight: !!svg?.classList.contains('is-fight'), bodies: svg?.querySelectorAll('.fb').length ?? 0, tokens: [...(svg?.querySelectorAll('.sp-token') ?? [])].map((t) => t.getAttribute('class')), acted: null };
        const vis = (e) => e && !e.disabled && e.getClientRects().length > 0, find = (q) => [...document.querySelectorAll(q)].find(vis);
        const tap = (e) => { out.acted = `${e.dataset.action}:${e.dataset.id ?? ''}`; e.click(); return out; };
        // Each room's name: how much of it is in the map's frame, and where it is (to tell a name that is still sliding). Its box is taller than its letters, so a little off the top is no cut.
        const map = svg?.getBoundingClientRect();
        out.names = !out.tilt ? [] : [...svg.querySelectorAll('.tm-labels .sp-label:not(.is-off):not(.is-out)')].map((t) => { const b = t.getBoundingClientRect(), n = (lo, hi, a, z) => Math.max(0, Math.min(hi, z) - Math.max(lo, a)); return { text: t.textContent, x: Math.round(b.x - map.x), y: Math.round(b.y - map.y), across: n(map.left, map.right, b.left, b.right) / b.width, down: n(map.top, map.bottom, b.top, b.bottom) / b.height }; });
        if (find('.finale__stamp') || find('.finale__title')) { out.over = true; return out; } // the final report; .watch__end comes before the street
        const p = find(`[data-action="fs-pace"][data-id="${pace}"]`); if (p && !paceSet) return tap(p);
        const said = find(`[data-action="pending"][data-id="${stay}"]:not([data-bk])`); if (said) return tap(said);
        const row = (stay === 'send' ? find('[data-action="backup-pick"][data-id^="hold:"]') : null) ?? [stay, 'hold', 'run'].map((k) => find(`[data-action="backup-pick"][data-id="${k}"]`)).find(Boolean); if (row && row.getAttribute('aria-pressed') !== 'true') return tap(row); // the backup call: a pick, then its key
        if (document.querySelector('.bk.is-reading')) return out; // Joss is still working out the risks
        const go = find('[data-bk="go"][data-action="pending"]'); if (go) return tap(go); if (document.querySelector('[data-bk="go"]')) return out;
        const way = [...document.querySelectorAll('[data-action="pending"]')].filter(vis);
        if (way.length) out.ways = way.map((e) => e.dataset.id);
        if (way.length) return tap([stay, 'hold', 'fight', 'stayIn', 'clear', 'keep'].map((k) => way.find((e) => e.dataset.id === k)).find(Boolean) ?? way[0]);
        const hurt = [critical, 'stabilise', 'push', 'extract'].map((k) => find(`[data-action="critical"][data-id="${k}"]`)).find(Boolean); if (hurt) return tap(hurt); // someone is critical (2026-12-30)
        const c = find('[data-action="choose"]') ?? find('[data-action="fs-next"]') ?? find('[data-action="take-command"]'); if (c) return tap(c);
        const quick = find('[data-action="watch-speed"][data-id="4"]'); if (quick && quick.getAttribute('aria-pressed') !== 'true' && !out.fight) return tap(quick);
        out.actions = [...new Set([...document.querySelectorAll('[data-action]')].filter(vis).map((e) => `${e.dataset.action}:${e.dataset.id ?? ''}`))].slice(0, 40);
        return out;
      }, { stay, paceSet, pace, critical });
      if (r.tilt) { seen.tilt++; seen[r.fight ? 'fight' : 'walk']++; seen.bodies = Math.max(seen.bodies, r.bodies); }
      const now = JSON.stringify(r.names);
      if (now === before) for (const l of r.names) if (l.across > 0.1 && l.down > 0.5 && (l.across < 0.97 || l.down < 0.8)) seen.cut.set(l.text, `${l.text} at ${l.x},${l.y}`);
      before = now;
      if (r.tilt && r.fight && [2, 6, 12].includes(++fights)) await snap(`fight-${fights}`);
      if (r.acted) seen.acts.add(r.ways ? `${r.acted} of ${r.ways.join('/')}` : r.acted);
      if (r.acted?.startsWith('fs-pace')) paceSet = true;
      seen.last = r.actions ?? seen.last;
      if (r.over) done = true;
      if (every && r.tilt && ++nap % every === 0) await snap(`${String(n++).padStart(2, '0')}${r.fight ? 'f' : 'w'}`);
      await page.waitForTimeout(r.acted ? 250 : 400);
      if (errors.length) break;
    }
    const wrong = errors.length || !done || (!old && (lift ? !seen.tilt : !seen.fight)) || seen.cut.size;
    await page.screenshot({ path: join(shots, `${name}-end.png`) });
    if (wrong) bad++;
    console.log(`${wrong ? 'BAD ' : 'ok  '} ${job} seed ${seed} at ${width}x${height}: ${done ? 'finished' : 'NOT finished'} in ${Math.round((Date.now() - start) / 1000)}s, walk ${seen.walk}, fight ${seen.fight}, most bodies ${seen.bodies}, taps ${[...seen.acts].join(' ')}`);
    if (!done) console.log('   on the page:', (seen.last ?? []).join(' '));
    if (seen.cut.size) console.log('   names cut off:', [...seen.cut.values()].join('; '));
    for (const e of errors.slice(0, 3)) console.log('   page error:', e);
    await ctx.close();
  };
  await Promise.all(Array.from({ length: Math.min(at, list.length) }, async () => { while (list.length) await play(list.shift()); }));
  console.log(`Pictures in ${shots}`);
} finally { await browser.close(); server.kill(); }
process.exit(bad ? 1 : 0);
