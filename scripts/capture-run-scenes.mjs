// Pictures of a run's moments acted out on a tower floor (2026-12-28, ui/runscenes.js): each moment is played on its own on a real floor and
// caught as people take their places, as the dice land and as it ends. Fails on a page error or a light, tag or person left behind.
//
//   node scripts/capture-run-scenes.mjs <dir> [--job keep_one_copy] [--floor 4 | --floor 1,2,3] [--zone inside] [--mood night] [--size 390x844] [--scale 2] [--reduced] [moment ...]
//     a job in the Docks or Old Town is played on its street (the layout by --floor), in the zone asked for (in, inside or target)
//     --carry deck,medkit+shotgun,bow   what each runner has in their bag, first to last ('-' for nothing)
//     a moment: an incident's id, 1 or 0 (made it or not), then hurt, serious, crew or rifle (a wound, or who comes to help): patrol:0:rifle
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args.splice(i, 2)[1] : null; };
const at = args.indexOf('--reduced'), reduced = at >= 0; if (reduced) args.splice(at, 1);
const job = flag('job') ?? 'keep_one_copy', floors = (flag('floor') ?? '4').split(','), zone = flag('zone') ?? 'inside', mood = flag('mood') ?? 'plain', carry = (flag('carry') ?? '').split(',').filter(Boolean), [width, height] = (flag('size') ?? '390x844').split('x').map(Number), scale = Number(flag('scale') ?? 2);
const [dir, ...asked] = args; if (!dir) { console.error('Say where the pictures go.'); process.exit(2); }
const moments = asked.length ? asked : ['patrol:1', 'patrol:0:rifle', 'guard:1', 'camera:1', 'lock:1', 'backup:0:hurt'];
mkdirSync(dir, { recursive: true });
const repo = resolve(new URL('..', import.meta.url).pathname), port = 5900 + Math.floor(Math.random() * 90);
const server = spawn(join(repo, 'node_modules', '.bin', 'vite'), ['--port', String(port), '--strictPort', '--bypass-lock'], { cwd: repo, stdio: 'pipe' });
await new Promise((ok, fail) => { server.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }); server.on('exit', (c) => fail(new Error(`vite exited ${c}`))); });
const browser = await chromium.launch(); let bad = 0;
try {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, reducedMotion: reduced ? 'reduce' : 'no-preference' }), page = await ctx.newPage();
  page.on('pageerror', (e) => { bad++; console.log('page error:', e.stack); }); page.on('console', (m) => { if (m.type() === 'error') { bad++; console.log('console:', m.text()); } });
  await page.goto(`http://localhost:${port}/`); await page.waitForTimeout(600);
 for (const floor of floors) {
  await page.evaluate(async ([job, floor, zone, mood, carry]) => {
    const get = (x) => import(`/src/${x}`), [{ insideFloorFor, floorSite }, { sitePlanSvg, bindSitePlan }, { createNewGame }, { duelFor }] = await Promise.all([get('core/towerfloor.js'), get('ui/siteplan.js'), get('core/state.js'), get('ui/duel.js')]);
    const [{ templateById }, { siteFor }, { foesOf }, { INSIDE_FIGHTS }] = await Promise.all([get('core/jobs.js'), get('ui/siteplan.js'), get('ui/runscenes.js'), get('data/towers.js')]), tpl = templateById(job), id = `job-${floor}c`;
    const { INCIDENTS } = await get('data/incidents.js'), team = createNewGame({ seed: 3, startCrew: 'fresh' }).crew.slice(0, Math.max(3, carry.length)), site = INSIDE_FIGHTS[job] ? floorSite(insideFloorFor(job, `job-${floor}`)) : siteFor(tpl.district, id, job), app = document.querySelector('#app');
    { const { loadoutOf } = await get('core/gear.js'), purse = createNewGame({ seed: 3 }); team.forEach((o, i) => { if (carry[i] && carry[i] !== '-') o.gear = loadoutOf(purse, carry[i].split('+')); }); }
    app.className = 'is-onjob'; app.innerHTML = `<div class="watch"><div class="watch__live"><div class="watch__map">${sitePlanSvg({ site, tilt: true, kit: 'rifle', mood, district: tpl.district })}</div></div></div>`;
    const plan = bindSitePlan(document.querySelector('.siteplan'), { team, site, zone, overwatch: { op: createNewGame({ seed: 3, startCrew: 'fresh' }).crew[3] ?? null, kit: 'rifle' }, speed: () => 1, foes: INSIDE_FIGHTS[job] ? null : foesOf(tpl, id) });
    plan.posts([{ step: 9, zone: 'target', guards: 2 }]);
    window.scene = { ms: 0, play(id, ok, x) {
      const cue = { incident: id, zone: 'inside', danger: !!INCIDENTS[id].danger, success: ok, actor: team[0].id, save: x === 'crew' ? { via: 'crew', by: team[1].id, success: true } : x === 'rifle' ? { via: 'overwatch', by: 'ow', kit: 'rifle', success: true } : null, hurt: x === 'hurt' ? 'light' : x === 'serious' ? 'serious' : null };
      const duel = duelFor({ type: 'card', kind: 'incident', cue, results: [{ headline: `${id}${ok}`, roll: { die: ok ? 15 : 4, value: 7, need: 18, stat: INCIDENTS[id].stat ?? 'stealth' } }] }, (i) => (i === 'ow' ? { ...team[2], id: 'ow' } : team.find((o) => o.id === i)), 'job');
      this.ms = 0; const t = performance.now(); plan.act(cue, duel).then((done) => { this.ms = done ? performance.now() - t : -1; }, (e) => { console.error(e.stack); this.ms = -1; });
    } };
  }, [job, floor, zone, mood, carry]);
  await page.waitForTimeout(600);
  const map = page.locator('.watch__map');
  for (const m of moments) {
    const [id, ok, x] = m.split(':'), name = `${floors.length > 1 ? `${floor}-` : ''}${id}-${ok === '1' ? 'made' : 'missed'}`, t0 = Date.now();
    await page.evaluate(([id, ok, x]) => window.scene.play(id, ok, x), [id, ok === '1', x]);
    for (const [k, ms] of [['a', 700], ['b', 1650], ['c', 2500], ...(x === 'crew' || x === 'rifle' ? [['d', 3000], ['e', 3400], ['f', 3900]] : [])]) { await page.waitForTimeout(Math.max(0, ms - (Date.now() - t0))); await map.screenshot({ path: join(dir, `${name}-${k}.png`) }); }
    await page.waitForFunction(() => window.scene.ms, null, { timeout: 8000 }); await page.waitForTimeout(650);
    const { ms, left } = await page.evaluate(() => ({ ms: window.scene.ms, left: document.querySelectorAll('.rs-tag, .rs-props > *, .rs-lights > :nth-child(n+2), [data-met]:not(.sp-enemy--post)').length }));
    if (ms < 0 || left) bad++;
    console.log(`${ms < 0 || left ? 'BAD' : 'ok '} ${floor} ${m}: ${Math.round(ms)} ms, left behind ${left}`);
  }
 }
} finally { await browser.close(); server.kill(); }
process.exit(bad ? 1 : 0);
