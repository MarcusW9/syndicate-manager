// Screenshot the game for the visual history in docs/screenshots/.
//
//   npm run screenshots -- <slug>                       this working tree
//   npm run screenshots -- <slug> --commit <sha>        an older version (git worktree)
//   options: --date YYYY-MM-DD (default: today, or the commit's date), --browser-channel chrome,
//            --kidnap (add a live generated stop), --inside (add fights on tower floors: a job dug in in each of the four towers; the arrival on a floor, the walk, a run to the lift), --old-look (fights with portraits), --new-look (small people on an older version)
//
// Plays a fresh game at phone width (390x844, 2x), saves one PNG per
// screen, then one desktop view (1440x900), into docs/screenshots/<date>-<slug>/. Drives the UI through the
// data-action attributes, which every version so far has used, and skips any
// screen an older version doesn't have. Math.random is seeded in the page and the
// new game's seed is fixed (`?seed=`, `--seed`, default 21), so reruns give the same crew and jobs.
//
// Needs Playwright's Chromium: `npx playwright install chromium` once.

import { chromium } from 'playwright';
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const repo = resolve(new URL('..', import.meta.url).pathname);
const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args.splice(i, 2)[1] : null; };
const commit = flag('commit');
const channel = flag('browser-channel');
const kidnap = args.includes('--kidnap');
const inside = args.includes('--inside');
const newLook = args.includes('--new-look') || (!commit && !args.includes('--old-look')); // fights with small people, the standard since 2026-12-28; --old-look: portraits. An older version keeps its own standard
let date = flag('date');
const SEED = Number(flag('seed') ?? 21); // the new game's seed: the same game every run unless --seed says otherwise
const slug = args[0];
if (!slug) { console.error('Usage: npm run screenshots -- <slug> [--commit <sha>] [--date YYYY-MM-DD] [--seed <n>]'); process.exit(1); }
if ((kidnap || inside) && commit) throw new Error('--kidnap and --inside are only available for the working tree');

const git = (...a) => execFileSync('git', a, { cwd: repo, encoding: 'utf8' }).trim();
if (!date) date = commit ? git('show', '-s', '--format=%ad', '--date=short', commit) : new Date().toISOString().slice(0, 10);

const outDir = join(repo, 'docs', 'screenshots', `${date}-${slug}`);
mkdirSync(outDir, { recursive: true });

// An older version gets its own worktree, sharing this checkout's node_modules.
let root = repo;
let tmp = null;
if (commit) {
  tmp = mkdtempSync(join(tmpdir(), 'shots-'));
  root = join(tmp, 'tree');
  git('worktree', 'add', '--detach', root, commit);
  symlinkSync(join(repo, 'node_modules'), join(root, 'node_modules'));
}

const port = 5300 + Math.floor(Math.random() * 600);
const server = spawn(join(repo, 'node_modules', '.bin', 'vite'), ['--port', String(port), '--strictPort'], { cwd: root, stdio: 'pipe' });
await new Promise((ok, fail) => {
  server.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); });
  server.on('exit', (c) => fail(new Error(`vite exited ${c}`)));
});

const browser = await chromium.launch(channel ? { channel } : {});
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
page.on('pageerror', (e) => console.error(`page error: ${e.message}`));
page.on('console', (m) => { if (m.text().startsWith('ERR ')) console.error(m.text()); });
await page.addInitScript(() => {
  window.addEventListener('error', (e) => console.log(`ERR ${e.error?.stack ?? e.message}`)); // the page's own stack, for the log
  let s = 20261023;
  Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
});

let n = 0;
const shots = [];
async function shot(name) {
  await page.waitForTimeout(250);
  const file = `${String(++n).padStart(2, '0')}-${name}.png`;
  await page.screenshot({ path: join(outDir, file) });
  shots.push(file);
}
const visible = (sel) => page.locator(sel).filter({ visible: true });
/** The fixer's raid call (raidcards.js renderRaidCallSheet) can open over any screen once a raid is
 *  warned, and it takes every click. Put it off ("Decide later": no answer is given, the raid stays
 *  open), so the run carries on the same whenever the call comes. */
async function closeRaidCall() {
  const later = visible('.raidsheet [data-action="raid-call"][data-id="|later"]').first();
  if (await later.count()) { await later.click(); await page.waitForTimeout(150); console.log("put off the raid call"); }
}
async function click(sel) {
  await closeRaidCall();
  // Today and Tong redraw once when the district's picture has loaded (2026-12-22); a click before that would hit the page being replaced.
  await page.waitForFunction(() => !document.querySelector('.dsp-sky__art:empty, .tx-hero__art:empty'));
  const el = visible(sel).first();
  if (!(await el.count()) || !(await el.isEnabled())) return false;
  await el.scrollIntoViewIfNeeded();
  await el.click();
  await page.waitForTimeout(150);
  return true;
}
const top = () => page.evaluate(() => window.scrollTo(0, 0));
// A roster row opens the runner's page on a phone; on a desktop the first tap picks them for the side card, the second opens it (2026-12-09).
const openRunner = async (sel = '[data-action="crew-pick"]') => (await click(sel) ? ((await visible('.rx-row').count()) ? await click(sel) : true) : false) || await click('[data-action="open-op"]');

try {
  // ?seed= fixes the new game's seed in the dev build (ui/seed.js, 2026-11-18), so every run plays the same game; older versions ignore it.
  await page.goto(`http://localhost:${port}/?seed=${SEED}`);
  await page.evaluate(() => localStorage.clear());
  if (!commit) await page.evaluate((on) => localStorage.setItem('syndicate-pref-fight-look', on ? '1' : '0'), newLook); // asked for by hand, so a slow machine doesn't switch it (ui/fightlook.js)
  await page.reload();
  await page.waitForSelector('#app *');
  await shot('first-load');

  // Settle a start-of-game choice, if this version opens with one.
  for (let i = 0; i < 3 && await click('[data-action="difficulty"], [data-action="pick-start"]'); i++);

  // The founder pick (2026-10-28): three of six, then start.
  if (await visible('[data-action="founder-toggle"]').count()) {
    for (let i = 0; i < 3; i++) await click('[data-action="founder-toggle"]:not(.is-on):not([disabled])');
    await page.evaluate(() => document.querySelector('.founding__bar')?.scrollIntoView({ block: 'end' }));
    await shot('founders-picked');
    await click('[data-action="found-crew"]');
  }

  if (await click('[data-action="nav"][data-id="inbox"]')) {
    await click('[data-action="open-message"]');
    await top(); await shot('inbox');
    await click('[data-action="back"]');
  }

  // Gear (2026-10-28, slice 5): buy a rifle in the armoury and put it on someone, so overwatch is possible.
  // The Armoury was on Crew; since the navigation rework (2026-11-09) it is Tong › Armoury. Either way this finds it.
  const toArmoury = async () => (await click('[data-action="nav"][data-id="crew"]') && await click('[data-action="open-armoury"]'))
    || (await click('[data-action="nav"][data-id="tong"]') && await click('[data-action="tong-tab"][data-id="armoury"]'));
  if (await toArmoury()) {
    await top(); await shot('armoury');
    await click('[data-action="buy-offer"]:not([disabled])'); // the first rifle on this week's shelf
    await click('[data-action="back"]');
    await click('[data-action="nav"][data-id="crew"]');
    if (await openRunner('[data-action="crew-pick"]:has-text("muscle")') || await openRunner()) {
      await click('[data-action="gear-slot"][data-id="weapon"]');
      await shot('gear-sheet');
      await click('.sheet [data-action="equip"]');
      await page.evaluate(() => document.querySelector('.loadout')?.scrollIntoView({ block: 'center' }));
      await shot('operative-gear');
      await click('[data-action="back"]');
    }
  }

  if (await click('[data-action="nav"][data-id="jobs"]')) {
    // Since 2026-11-14 the board's reads come from a worker and each card fills in when its read lands: wait for them.
    await page.waitForFunction(() => !document.querySelector('.jobcard.is-reading'), null, { timeout: 15000 }).catch(() => {});
    await top(); await shot('job-board');
    if (await click('[data-action="open-job"]')) {
      await top(); await shot('planning');
      // A job opens on its briefing (2026-12-01); the squad board is on the setup, a tap away.
      await click('[data-action="plan-step"][data-id="setup"]');
      // The squad board (2026-10-27, slice 2): Joss fills it; a look at the picker sheet.
      if (await click('[data-action="joss"]')) {
        await click('[data-action="toggle-orders"][aria-expanded="false"]'); // The plan's orders fold to one line (2026-11-05): open them first.
        await click('[data-action="callin"][data-id="every"]');
        await page.evaluate(() => document.querySelector('.board')?.scrollIntoView({ block: 'center' }));
        await shot('squad-board');
        // Folded by default on phones (2026-10-29): open it so this shot still shows the read.
        await click('[data-action="toggle-meet"][aria-expanded="false"]');
        await page.evaluate(() => document.querySelector('#risk-read')?.scrollIntoView({ block: 'center' }));
        await shot('coverage-read');
        if (await click('[data-action="pick-slot"]')) { await shot('squad-picker'); await click('.sheet [data-action="close-picker"]'); }
      } else {
        for (let i = 0; i < 4; i++) await click('[data-action="toggle-crew"]:not(.is-on):not([disabled])');
        // The squad run (2026-10-27): someone on overwatch, and call-ins at every crisis so one shows up.
        await click('[data-action="overwatch"]');
        await click('[data-action="toggle-orders"][aria-expanded="false"]');
        await click('[data-action="callin"][data-id="every"]');
      }
      await shot('planning-crew-picked');
      if (await click('[data-action="start-job"]')) {
        let crisisShot = false;
        let watchShots = 0;
        let waits = 0;
        for (let i = 0; i < 400; i++) {
          if (await visible('[data-action="close-mission"]').count()) break;
          if (await visible('[data-action="choose"], [data-action="critical"]').count()) {
            if (!crisisShot) { await shot('crisis'); crisisShot = true; }
            // Play it safe: extract on a critical, otherwise the first option that isn't an abort.
            if (await click('[data-action="critical"][data-id="extract"]')) continue;
            const opts = visible('[data-action="choose"]:not([disabled])');
            const count = await opts.count();
            let picked = false;
            for (let k = 0; k < count && !picked; k++) {
              const id = await opts.nth(k).getAttribute('data-id');
              if (!/abort/i.test(id ?? '')) { await opts.nth(k).click(); picked = true; }
            }
            if (!picked && !(await click('[data-action="choose"], [data-action="critical"]'))) break;
            await page.waitForTimeout(150);
            continue;
          }
          // A decision the run stops for (max alert, someone down): carry on rather than pull out.
          if (await visible('[data-action="pending"]').count()) {
            if (!(await click('[data-action="pending"]:not([data-id="out"])'))) await click('[data-action="pending"]');
            continue;
          }
          // A command fight (ui/fightorders.js) waits for orders: leave it to the crew ("Auto fight").
          if (await click('[data-action="fight-hand-off"], [data-action="fs-handoff"]')) continue;
          if (await click('[data-action="step"], [data-action="beat"]')) continue;
          // The watch screen (slice 2) plays on its own: wait, and catch it mid-run twice.
          if (!(await visible('.watch').count())) break;
          await page.waitForTimeout(500);
          waits++;
          if ((waits === 4 && watchShots === 0) || (waits === 14 && watchShots === 1)) await shot(`watch-${++watchShots}`);
        }
        await page.waitForTimeout(1500); // let the job-end card's pop-in animation finish so the crew show
        await shot('mission-end');
        await click('[data-action="finale-close"]'); // the job-end card (2026-11-07) sits over the page until closed
        if (await click('[data-action="close-mission"]')) {
          await click('[data-action="nav"][data-id="inbox"]');
          const report = visible('[data-action="open-message"]').filter({ hasText: /report/i }).first();
          if (await report.count()) { await report.click(); await top(); await shot('report'); await click('[data-action="back"]'); }
        }
      }
    }
  }

  if (await click('[data-action="nav"][data-id="crew"]')) {
    await top(); await shot('crew');
    if (await openRunner()) { await top(); await shot('operative'); await click('[data-action="back"]'); }
  }
  // Ops became City (navigation rework, step 3, 2026-11-09): the tab is 'city' now, and the other tongs are City › Tongs.
  const cityId = (await visible('[data-action="nav"][data-id="city"]').count()) ? 'city' : 'ops';
  if (await click(`[data-action="nav"][data-id="${cityId}"]`)) {
    await top(); await shot('ops');
    // The other tongs (2026-11-08): the list, then one tong's page. Skipped by versions without them.
    if (await click('[data-action="city-tab"][data-id="tongs"]') || await click('[data-action="tongs-open"]')) {
      await top(); await shot('tongs');
      // E0: a house's file, then the Anchor's list (empty at week 1: no Book is chalked yet): City › Runners since 2026-12-15, a card on Tongs before.
      if (await click('[data-action="tong-page"][data-style]:not([data-id="book"])')) { await top(); await shot('tong-page'); await click('[data-action="back"]'); }
      if (await click('[data-action="city-tab"][data-id="runners"]')) { await top(); await shot('tongs-slate'); await click('[data-action="city-tab"][data-id="tongs"]'); }
      else if (await click('[data-action="tong-page"][data-id="book"]')) { await top(); await shot('tongs-slate'); await click('[data-action="back"]'); }
      await click('[data-action="tongs-close"]') || await click('[data-action="back"]') || await click(`[data-action="nav"][data-id="${cityId}"]`);
    }
  }
  // Lore was a tab; since step 2 of the navigation rework it is the Book, a link in Ops' header.
  if (await click('[data-action="nav"][data-id="lore"]') || (await click(`[data-action="nav"][data-id="${cityId}"]`) && await click('[data-action="book"]'))) { await top(); await shot('lore'); }
  if (await click('[data-action="nav"][data-id="today"]')) { await top(); await shot('today'); }

  // One wide view of the home screen, to show the desktop layout.
  await page.setViewportSize({ width: 1440, height: 900 });
  await click('[data-action="nav"][data-id="today"]') || await click('[data-action="nav"][data-id="inbox"]');
  await top(); await shot('desktop');
  // Planning a job on desktop: the top bar drops Continue so only Start moves on (2026-10-28).
  if (await click('[data-action="nav"][data-id="jobs"]') && await click('[data-action="open-job"]')) { await top(); await shot('desktop-planning'); }

  // Back on a phone for the navigation rework (2026-11-09): a district's card, then its hall's page, which opens on its
  // home tab whichever tab it was opened from. These come last so the numbers of the usual shots hold.
  await page.setViewportSize({ width: 390, height: 844 });
  // (on City the Map is the first sub-tab, so a district is picked on it and its page is opened from Districts)
  if (await click(`[data-action="nav"][data-id="${cityId}"]`) && (await click('[data-action="city-tab"][data-id="map"]'), true) && await click('.cm-label[data-action="city-district"][data-id="oldTown"]')) {
    await click('[data-action="district-open"]'); // on City the pick offers the district's page; before, the card sat beside the map
    await page.evaluate(() => document.querySelector('.citycard')?.scrollIntoView({ block: 'start' }));
    await shot('district-card');
    if (await click('[data-action="hall-page"]')) {
      await top(); await shot('hall-page');
      await click('[data-action="back"]');
      await page.evaluate(() => document.querySelector('.citycard')?.scrollIntoView({ block: 'start' }));
      await shot('back-to-district');
    }
  }
  // The Tong tab (2026-11-09, step 2): Halls, Armoury, and Crew's sub-tabs. Skipped by versions without them.
  if (await click('[data-action="nav"][data-id="tong"]')) {
    await click('[data-action="tong-tab"][data-id="halls"]'); // the tab is kept, and 04 left it on the Armoury
    await top(); await shot('tong-halls');
    if (await click('[data-action="tong-tab"][data-id="armoury"]')) { await top(); await shot('tong-armoury'); }
    if (await click('[data-action="nav"][data-id="crew"]') && await click('[data-action="crew-tab"][data-id="leads"]')) { await top(); await shot('crew-leads'); }
    if (await click('[data-action="crew-tab"][data-id="wall"]')) { await top(); await shot('crew-wall'); }
  }
  // Step 3: City's Districts, and Jobs' Heists and Side. Skipped by versions without them.
  if (await click(`[data-action="nav"][data-id="${cityId}"]`) && await click('[data-action="city-tab"][data-id="districts"]')) {
    await top(); await shot('city-districts');
    if (await click('[data-action="district-open"][data-id="oldTown"]')) { await top(); await shot('district-page'); }
  }
  if (await click('[data-action="nav"][data-id="jobs"]') && await click('[data-action="jobs-tab"][data-id="heists"]')) { await top(); await shot('jobs-heists'); }
  if (await click('[data-action="jobs-tab"][data-id="side"]')) { await top(); await shot('jobs-side'); }
  if (await click('[data-action="nav"][data-id="crew"]') && await click('[data-action="crew-tab"][data-id="leads"]')) { await top(); await shot('crew-leads-names'); }
  // Step 4: a district's page with its lore under the live state, the clients, and the Book. Skipped by versions without them.
  if (await click(`[data-action="nav"][data-id="${cityId}"]`) && await click('[data-action="city-tab"][data-id="districts"]') && await click('[data-action="district-open"][data-id="docks"]')) {
    await top(); await shot('district-live-then-lore');
    await page.evaluate(() => document.querySelector('.citylore')?.scrollIntoView({ block: 'start' })); await shot('district-lore');
  }
  if (await click('[data-action="nav"][data-id="jobs"]') && await click('[data-action="jobs-tab"][data-id="clients"]')) {
    await top(); await shot('jobs-clients');
    if (await click('[data-action="client-open"]')) { await top(); await shot('client-page'); }
  }
  if (await click(`[data-action="nav"][data-id="${cityId}"]`) && await click('[data-action="book"]')) {
    await top(); await shot('book-whos-who');
    if (await click('[data-action="lore-tab"][data-id="history"]')) { await top(); await shot('book-history'); }
  }
  // Step 5: send a crew away, then Today (one line for the crews out) and the City map (the full cards). Skipped by versions without them.
  if (await click('[data-action="nav"][data-id="jobs"]') && (await click('[data-action="jobs-tab"][data-id="board"]'), true) && await click('[data-action="open-job"]')) {
    if (await click('[data-action="send-job"]')) {
      await page.waitForTimeout(1500);
      if (await click('[data-action="nav"][data-id="inbox"]')) { await page.evaluate(() => document.querySelector('.outnow')?.scrollIntoView({ block: 'center' })); await shot('today-crew-out'); }
      if (await click(`[data-action="nav"][data-id="${cityId}"]`)) {
        await page.evaluate(() => document.querySelector('.crewsout')?.scrollIntoView({ block: 'start' })); await shot('city-crew-out');
      }
    }
  }
  // The roster filter's own drop menu (2026-11-18): under its button on desktop, a sheet on phones. Skipped by versions without it.
  if (await click('[data-action="nav"][data-id="crew"]') && (await click('[data-action="crew-tab"][data-id="roster"]'), true)) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await top();
    // The roster's filter (2026-12-09: cells in the list's head, was a drop menu), then a second runner picked for the side card.
    if (await click('[data-action="crew-filter"][data-id="ready"]')) { await shot('desktop-crew-filter'); await click('[data-action="crew-filter"][data-id="all"]'); }
    await page.setViewportSize({ width: 390, height: 844 });
    await top();
    if (await click('[data-action="crew-filter-open"]')) { await shot('crew-filter-sheet'); await page.keyboard.press('Escape'); }
  }
  // The runner's stats (save v94, 2026-11-30): the glance, the Detail view, and the glance on a phone held sideways. Skipped by versions without it.
  // The filter shot above leaves the roster on Ready (often nobody); put it back to everyone first.
  if (await click('[data-action="nav"][data-id="crew"]') && (await click('[data-action="crew-filter-open"]') ? await click('.dropmenu [data-action="crew-filter"][data-id="all"]') : await click('[data-action="crew-filter"][data-id="all"]'), true)
    && await openRunner() && await visible('.statshead').count()) {
    const toStats = () => page.evaluate(() => { // the panel's head just under the sticky top bar
      const el = document.querySelector('.statshead'); const bar = document.querySelector('.topbar, header')?.getBoundingClientRect().bottom ?? 0;
      if (el) window.scrollBy(0, el.getBoundingClientRect().top - bar - 12);
    });
    await toStats(); await shot('operative-stats');
    if (await click('[data-action="stat-detail"]')) { await toStats(); await shot('operative-stat-detail'); await click('[data-action="stat-detail"]'); }
    await page.setViewportSize({ width: 844, height: 390 });
    await toStats(); await shot('operative-stats-landscape');
    await page.setViewportSize({ width: 390, height: 844 });
  }
  if (kidnap) {
    const { createNewGame } = await import('../src/core/state.js');
    const { addOffer } = await import('../src/core/jobs.js');
    const { startMission, followStops } = await import('../src/core/mission.js');
    const s = createNewGame({ seed: 3, startCrew: 'fresh' });
    s.jobs = [];
    addOffer(s, 'kidnap');
    const atWitness = followStops(startMission(s, s.jobs[0].id, s.crew.slice(0, 4).map((o) => o.id), 'stealth'));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate((state) => {
      localStorage.clear();
      localStorage.setItem('syndicate-active-slot', '1');
      localStorage.setItem('syndicate-slot-1', JSON.stringify(state));
    }, atWitness);
    await page.reload();
    const handset = visible('[data-action="choose"][data-id="handset"]').first();
    await handset.click();
    const lockup = page.getByRole('img', { name: 'Site plan of a rented lock-up' });
    await lockup.waitFor({ state: 'visible' });
    if (await lockup.locator('.sp-stop').count() !== 4 || !(await lockup.locator('.sp-furniture').count())) {
      throw new Error('Kidnap Rescue did not show four stops and the lock-up furniture');
    }
    await top();
    await shot('kidnap-lockup');
    await page.setViewportSize({ width: 844, height: 390 });
    await top();
    await shot('kidnap-lockup-landscape');
  }
  if (inside) {
    // Fights on tower floors (phase 5 slices 2-4, 2026-12-19): a job stepped to its walk out with the breakout queued (gone loud), then
    // Dig in and send for backup tapped on the way-out call, so the watch moves onto the floor (core/towerfloor.js) with the fight.
    // Watched, round 1. Slice 4: one job in each of the four towers (data/towers.js INSIDE_FIGHTS, the tower hashed from the job's id),
    // each at 390x844 and 844x390 (beside the map: the round screen's goal and help line, the floor's own words), the slab's also on a desktop.
    globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
    const { createNewGame } = await import('../src/core/state.js');
    const { addOffer } = await import('../src/core/jobs.js');
    const M = await import('../src/core/mission.js');
    const { autoStep } = await import('../src/core/autorun.js');
    const atWayOut = (job, seed) => {
      let s = createNewGame({ seed, startCrew: 'fresh' });
      s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
      s.jobs = [];
      addOffer(s, job);
      s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), 'stealth');
      const am = s.activeMission;
      am.step = am.queue.findIndex((q) => q.type === 'zone' && q.zone === 'out');
      am.wentLoud = true;
      M.queueBreakout(am);
      for (let g = 0; g < 10 && !s.activeMission.pending && !s.activeMission.done; g++) s = autoStep(s, { force: true });
      if (s.activeMission.pending?.kind !== 'wayout') throw new Error(`${job} did not reach the way-out call`);
      return s;
    };
    const toMap = () => page.evaluate(() => { const el = document.querySelector('.watch__map'); const bar = document.querySelector('.topbar, header')?.getBoundingClientRect().bottom ?? 0; if (el) window.scrollBy(0, el.getBoundingClientRect().top - bar - 6); });
    // [job, seed, name]: relay_courier is in the core tower; job-1 of the others lands data_pull in the slab, keep_one_copy in the corner
    // tower and a_clean_record (floor 42) in the narrow tower, round its records room; penthouse (floor 71) round its study (2026-12-20).
    for (const [job, seed, name, desktop] of [['relay_courier', 3, 'inside-floor-fight', false], ['data_pull', 4, 'inside-slab', true], ['keep_one_copy', 6, 'inside-corner', false], ['a_clean_record', 8, 'inside-side', false], ['penthouse', 8, 'inside-study', false]]) {
      const s = atWayOut(job, seed);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.evaluate((state) => {
        localStorage.clear();
        localStorage.setItem('syndicate-active-slot', '1');
        localStorage.setItem('syndicate-slot-1', state);
        localStorage.setItem('syndicate-pref-fight-watch', '1');
      }, JSON.stringify(s));
      if (newLook || !commit) await page.evaluate((on) => localStorage.setItem('syndicate-pref-fight-look', on ? '1' : '0'), newLook);
      await page.reload();
      await visible('[data-action="backup-pick"][data-id="hold"]').first().waitFor({ timeout: 20000 }); // the backup call (2026-12-22): "They handle it", then its key once the risks are worked out
      if ((await visible('[data-action="backup-pick"][data-id="hold"]').first().getAttribute('aria-pressed')) !== 'true') await click('[data-action="backup-pick"][data-id="hold"]');
      await page.locator('[data-bk="go"]:not([disabled])').first().waitFor({ timeout: 20000 });
      await click('[data-bk="go"]');
      const floor = page.getByRole('img', { name: /^Site plan of a.* Glass Heights .*, floor \d+$/ });
      await floor.waitFor({ state: 'visible' });
      if (newLook ? !(await floor.locator('.tm-thing').count()) || !(await floor.locator('.fb').count()) : !(await floor.locator('.sp-core').count()) || !(await floor.locator('.sp-curtain').count())) throw new Error('the tower floor did not draw its core and glass');
      await click('[data-action="fs-pace"][data-id="watch"]');
      await page.waitForTimeout(1500);
      await toMap(); await shot(name);
      await page.setViewportSize({ width: 844, height: 390 });
      await page.waitForTimeout(600);
      await toMap(); await shot(`${name}-landscape`);
      if (desktop) {
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.waitForTimeout(600);
        await toMap(); await shot(`${name}-desktop`);
      }
      await page.setViewportSize({ width: 390, height: 844 });
    }
    // The floor is the job's (2026-12-20): A Clean Record arriving on floor 42 under its stamp, then its walk to the records room (paused);
    // and Office Data Pull's run to the lift (Run and gun tapped at the way-out call), mid-run. Each at 390x844, 844x390 and a desktop.
    const beforeInside = (job, seed) => {
      let s = createNewGame({ seed, startCrew: 'fresh' });
      s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
      s.jobs = [];
      addOffer(s, job);
      s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, 3).map((o) => o.id), 'stealth');
      s.activeMission.step = s.activeMission.queue.findIndex((q) => q.type === 'zone' && q.zone === 'inside') - 1;
      s.activeMission.zone = 'in';
      return s;
    };
    const load = async (state) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.evaluate((st) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', st); localStorage.setItem('syndicate-pref-fight-watch', '1'); }, JSON.stringify(state));
      if (newLook || !commit) await page.evaluate((on) => localStorage.setItem('syndicate-pref-fight-look', on ? '1' : '0'), newLook);
      await page.reload();
    };
    const three = async (name) => {
      await toMap(); await shot(name);
      for (const [w, h, tag] of [[844, 390, 'landscape'], [1280, 800, 'desktop']]) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(600); await toMap(); await shot(`${name}-${tag}`); }
      await page.setViewportSize({ width: 390, height: 844 });
    };
    await load(beforeInside('a_clean_record', 8));
    await page.locator('.watch__stamp').waitFor({ timeout: 30000 });
    await toMap(); await shot('inside-arrival');
    await click('[data-action="watch-pause"]');
    await page.waitForTimeout(3500);
    await three('inside-walk');
    await load(atWayOut('data_pull', 4));
    await visible('[data-action="pending"][data-id="run"]:not([disabled])').first().waitFor({ timeout: 20000 }); // waits for its risk
    await click('[data-action="pending"][data-id="run"]');
    await page.locator('.siteplan.is-fight').waitFor({ timeout: 20000 });
    await page.waitForTimeout(6000);
    await three('inside-run');
  }
} finally {
  await browser.close();
  server.kill();
  if (commit) {
    git('worktree', 'remove', '--force', root);
    rmSync(tmp, { recursive: true, force: true });
  }
}

console.log(`${shots.length} screenshots in ${outDir}`);
if (!existsSync(join(outDir, shots[0] ?? '-'))) process.exit(1);
