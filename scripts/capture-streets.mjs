// A district street in a fight, today's map and the new fight look (2026-12-22, slice 4 of drafts/PLAN-fight-look.md): the same save in both,
// for every layout the five open districts can put together, at 390x844 and 844x390; or how fast each runs.
//   node scripts/capture-streets.mjs <dir> [--only docks:gate+stacks+office] [--walk] [--mood night|rain|plain] [--city towers|roofs|low] [--sniper rifle|drone] [--zone inside] [--map] [--scale 2] [--wait ms] [--special ricochet]     --special: the first round's attacks as that move, four shots of it from the first round flying (-1 to -4)
//     [--film 12]     that many pictures of the map, as fast as they come, from when the next round is asked for (-01 on); --looks new for the new look only; --effect frag: that round forged as one effect (ui/fightstage.js forceEffect); --calm: reduced motion
//   node scripts/capture-streets.mjs --rate 4 [--only ...]     frames a second over ten seconds of a watched fight (round after round, no waiting between), the CPU slowed that many times
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { createNewGame } = await import('../src/core/state.js');
const { addOffer, templateById } = await import('../src/core/jobs.js');
const { makeItem } = await import('../src/core/gear.js');
const M = await import('../src/core/mission.js');
const { autoStep } = await import('../src/core/autorun.js');
const { runSite, runPlace } = await import('../src/core/multimap.js');
const { allSites, mapsFor } = await import('../src/data/sites.js');
const { moodFor } = await import('../src/ui/sitemood.js');
const { cityFor } = await import('../src/ui/tiltCity.js');
const { STREETS } = await import('../src/ui/tiltStreet.js');

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args.splice(i, 2)[1] : null; };
const has = (n) => { const i = args.indexOf(`--${n}`); if (i >= 0) args.splice(i, 1); return i >= 0; };
const only = flag('only'), mood = flag('mood'), city = flag('city'), kit = flag('sniper'), rate = Number(flag('rate') ?? 0), scale = Number(flag('scale') ?? 2), wait = Number(flag('wait') ?? 2600), zone = flag('zone') ?? 'inside', special = flag('special'), effect = flag('effect'), calm = has('calm'), film = Number(flag('film') ?? 0), looks = (flag('looks') ?? 'old,new').split(','), walk = has('walk'), mapOnly = has('map');
const dir = args[0] ?? 'streets';
if (!rate) mkdirSync(dir, { recursive: true });
const JOB = { 'cable-hut': 'cable', 'container-409': 'container409', office: 'warehouse', 'cold-store': 'warehouse', 'customs-shed': 'warehouse', 'boat-shed': 'warehouse', flat: 'courier', 'print-shop': 'courier', bathhouse: 'courier', 'tram-stop': 'one_stop_short', clinic: 'clinic', radio: 'eviction', flats: 'before_the_fault',
  parlour: 'casino', 'silk-shop': 'the_second_fitting', 'tea-house': 'casino', 'pawn-shop': 'casino', 'chrome-clinic': 'casino', 'shift-records': 'keep_one_copy', 'server-room': 'data_scrub', 'clinic-floor': 'data_scrub', 'executive-lobby': 'data_scrub', 'vet-block': 'favourite', 'weighing-room': 'favourite', 'betting-office': 'favourite', 'pump-house': 'above_the_waterline', 'battery-shed': 'above_the_waterline', 'high-water-kitchen': 'above_the_waterline', 'survey-pad': 'before_the_survey' };
const layouts = allSites().filter((a) => (STREETS.has(a.site.look) || a.site.look === 'rooftop') && a.site.parts).map((a) => ({ ...a, name: `${a.key}:${a.variant}`, job: JOB[a.site.parts.target] })).filter((a) => !only || a.name.includes(only));

/** The job under way in this layout: a fight just started (in the zone asked for if the job ever has one there), or the crew on the walk. */
function saveIn({ job, variant }) {
  let other = null, met = 0;
  for (let seed = 1; seed < 900; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' });
    s.inbox = s.inbox.filter((m) => m.id !== 'welcome'); s.jobs = []; addOffer(s, job); s.jobs[0].id = `job-${seed}${mapsFor(templateById(job).district)}`;
    const place = { jobId: s.jobs[0].id, templateId: job }, p = Object.values(runSite(place, templateById(job)).parts ?? {}).join('+');
    if (p !== variant || (mood && moodFor(runPlace(place, templateById(job)).key) !== mood) || (city && cityFor(runPlace(place, templateById(job)).key, templateById(job).district) !== city)) continue;
    if (++met > 40 && other) return other;
    const size = templateById(job).crewSize, sn = kit ? s.crew[size] : null; if (sn && kit === 'rifle') sn.gear = { ...(sn.gear ?? {}), weapon: makeItem(s, 'rifle', 'standard') };
    s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, size).map((o) => o.id), 'loud', sn ? { overwatch: { id: sn.id, kit } } : undefined);
    if (walk) { for (let g = 0; g < 60 && !s.activeMission.done && s.activeMission.zone !== zone; g++) s = autoStep(s, { force: true }); if (!s.activeMission.done && !s.activeMission.battle) return s; continue; }
    const here = () => s.activeMission?.battle?.engine === 2 && s.activeMission.battle.round <= 1 && !s.activeMission.pending && (met > 15 || s.activeMission.battle.spots?.zone === zone);
    for (let g = 0; g < 300 && s.activeMission && !s.activeMission.done && !here(); g++) s = autoStep(s, { force: true });
    if (!s.activeMission || s.activeMission.done) continue;
    if (s.activeMission.battle.spots?.zone === zone) return s;
    other ??= s;
  }
  if (other) return other;
  return null; // never came up in the seeds tried
}

const port = 5300 + Math.floor(Math.random() * 600), repo = resolve(new URL('..', import.meta.url).pathname);
const server = spawn(join(repo, 'node_modules', '.bin', 'vite'), ['--port', String(port), '--strictPort', '--bypass-lock'], { cwd: repo, stdio: 'pipe' });
await new Promise((ok, no) => { server.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }); server.on('exit', (c) => no(new Error(`vite exited ${c}`))); });
const browser = await chromium.launch();
let bad = 0;
async function open(save, look, size) {
  const ctx = await browser.newContext({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: scale, ...(calm ? { reducedMotion: 'reduce' } : {}) }), page = await ctx.newPage(), errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`http://localhost:${port}/`);
  await page.evaluate(([state, on]) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', state); localStorage.setItem('syndicate-pref-fight-watch', '1'); localStorage.setItem('syndicate-pref-fight-look', on ? '1' : '0'); }, [save, look === 'new']);
  return { ctx, page, errors };
}
const watch = async (page) => { const b = page.locator('[data-action="fs-pace"][data-id="watch"]').first(); if (await b.isVisible().catch(() => false)) await b.click(); };
const top = (page) => page.evaluate(() => { const el = document.querySelector('.watch__map'), bar = document.querySelector('.topbar, header')?.getBoundingClientRect().bottom ?? 0; if (el) window.scrollBy(0, el.getBoundingClientRect().top - bar - 6); });
try {
  const one = async (a) => {
    const found = saveIn(a); if (!found) { console.log(`${a.name}: no job is ever given this one`); return; }
    const save = JSON.stringify(found), file = `${a.key}-${a.variant.replaceAll('+', '-')}`;
    for (const [shape, size] of [['', [390, 844]], ['-land', [844, 390]]]) for (const look of looks) {
      const { ctx, page, errors } = await open(save, look, size);
      const cdp = await ctx.newCDPSession(page);
      if (special || effect) await page.addInitScript((k) => { window.__stagePreview = k; }, special ? { special } : { effect });
      await page.reload(); await page.locator('.siteplan').first().waitFor({ timeout: 20000 });
      if (rate) await cdp.send('Emulation.setCPUThrottlingRate', { rate });
      await watch(page);
      if (rate) {
        await page.waitForTimeout(2000);
        const r = await page.evaluate(() => new Promise((ok) => { const f = [], t0 = performance.now(); setInterval(() => [...document.querySelectorAll('[data-action="fs-next"]')].find((e) => !e.disabled && e.getClientRects().length)?.click(), 400); const tick = (t) => { f.push(t); if (t - t0 < 10000) requestAnimationFrame(tick); else { const g = f.slice(1).map((v, i) => v - f[i]).sort((x, y) => x - y); ok({ fps: Math.round(((f.length - 1) * 1000) / (f.at(-1) - f[0])), p95: Math.round(g[Math.floor(g.length * 0.95)]) }); } }; requestAnimationFrame(tick); }));
        console.log(`${a.name} ${size.join('x')} ${look}: ${r.fps} fps, 95% of frames under ${r.p95} ms`);
      } else if (film) {
        await page.waitForTimeout(wait); await top(page);
        const b = page.locator('[data-action="fs-next"]:visible:enabled').first(); if (await b.count()) await b.click(); await top(page);
        for (let k = 1; k <= film; k++) await page.locator('.watch__map').first().screenshot({ path: join(dir, `${file}${shape}-${look}-${String(k).padStart(2, '0')}.png`) });
      } else if (special) {
        await page.waitForTimeout(wait);
        for (let g = 0; g < 40 && !(await page.locator('.fs-streak, .fs-trail').count()); g++) { const b = page.locator('[data-action="fs-next"]:visible:enabled').first(); if (!(await page.locator('.fs-special').count()) && await b.count()) await b.click().catch(() => {}); await top(page); await page.locator('.fs-streak, .fs-trail').first().waitFor({ state: 'attached', timeout: 700 }).catch(() => {}); }
        for (let k = 1; k <= 4; k++) { await page.screenshot({ path: join(dir, `${file}${shape}-${look}-${k}.png`) }); await page.waitForTimeout(120); }
        console.log(`${file}${shape} ${look}: ${await page.locator('.fs-badge').count()} numbered hits (the old look's)`);
      } else {
        await page.waitForTimeout(wait); await top(page); await page.waitForTimeout(150);
        const f = join(dir, `${file}${shape}-${look}.png`);
        await (mapOnly ? page.locator('.watch__map').first() : page).screenshot({ path: f });
        if (look === 'new' && !(await page.locator('.siteplan--street').count())) { bad++; console.log(`BAD ${a.name}: not tilted`); }
      }
      if (errors.length) { bad++; console.log(`BAD ${a.name} ${look}: ${errors[0]}`); }
      await ctx.close();
    }
    if (!rate) console.log(`${a.name} done`);
  };
  await Promise.all(Array.from({ length: rate ? 1 : 3 }, async () => { while (layouts.length) await one(layouts.shift()); })); // a rate is measured on its own
} finally { await browser.close(); server.kill(); }
process.exit(bad ? 1 : 0);
