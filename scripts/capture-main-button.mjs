// The one main-action button (ui/keybtn.js, 2026-12-23) where it shows: a name's Sign (price box and Deal tab), the founders, the plan, a
// side task, a trip's and a message's action, a hall and its
// defences, the tong's name, a raid's first call, a client's direct buzz, a skill to learn. Prints each red key's size and whether its words
// fit. Run: node scripts/capture-main-button.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { approachFor } from '../src/core/dossier.js';
import { syncHalls } from '../src/core/halls.js';
import { openRaids } from '../src/core/raids.js';
import { setHeat } from '../src/core/heat.js';
import { advanceDay } from '../src/core/time.js';
import { introduceHeists } from '../src/core/heists.js';
import { checkLevelUps } from '../src/core/levelup.js';
import { heistById } from '../src/data/heists.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const s = createNewGame({ seed: 21, startCrew: 'fresh', pyramid: true });
s.cash = 60000;
const card = s.rivals.cards.filter((c) => approachFor(s, c.id).ok).sort((a, b) => b.name.length - a.name.length)[0]; // the longest name we could sign
const founding = createNewGame({ seed: 21, startCrew: 'pick', pyramid: true });
s.inbox.unshift({ id: 'm-lead', type: 'crew', day: 1, subject: 'A name to look at', body: `${card.name} is worth a look.`, blocking: false, read: false });

let raid = createNewGame({ seed: 21, startCrew: 'fresh' }); // a raid warned on a second hall: the fixer's first call
raid.halls.push({ district: 'docks', beds: 2, rent: 1200, level: 1, opened: 1 }); syncHalls(raid); raid.crew[0].hall = 'docks'; raid.cash = 14000;
for (let i = 0; i < 40 && !openRaids(raid).length; i++) { setHeat(raid, 'docks', 9); raid = advanceDay(raid); setHeat(raid, 'docks', 9); }
for (const m of raid.inbox) if (m.blocking) { m.blocking = false; m.resolved = true; }
const buzz = createNewGame({ seed: 21, startCrew: 'fresh' }); buzz.reputation = heistById('raoTable').gate.rep; introduceHeists(buzz);
const skill = createNewGame({ seed: 21, startCrew: 'fresh' });
for (const k of Object.keys(skill.crew[0].stats)) skill.crew[0].stats[k] = 14;
skill.crew[0].jobsWithCrew = 12; checkLevelUps(skill); skill.inbox = [];

const out = process.argv[2]; mkdirSync(out, { recursive: true });
const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5191', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((res) => setTimeout(res, 3000));
const b = await chromium.launch();
const one = async ([w, h, tag]) => {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  p.setDefaultTimeout(4000);
  const load = async (st) => {
    await p.goto('http://localhost:5191/');
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, st);
    await p.reload(); await p.waitForTimeout(700);
  };
  const go = async (sel) => { for (let i = 0; i < 3; i++) { try { const l = p.locator(sel).filter({ visible: true }).first(); await l.scrollIntoViewIfNeeded(); await l.click(); await p.waitForTimeout(350); return; } catch (e) { if (i === 2) throw e; await p.waitForTimeout(400); } } };
  const shot = async (name, steps) => {
    try {
      await steps();
      const key = p.locator('.btn--key').filter({ visible: true }).first();
      await key.evaluate((e) => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(200);
      const keys = await p.evaluate(() => [...document.querySelectorAll('.btn--key')].filter((e) => e.offsetParent).map((e) => `${e.textContent.trim()} ${e.offsetWidth}x${e.offsetHeight}${e.scrollWidth > e.clientWidth ? ' CUT' : ''}`));
      console.log(`${name}${tag}`, keys.join(' | '), 'sideways', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
      await p.screenshot({ path: `${out}/${name}${tag}.png` });
    } catch (e) { console.log(`${name}${tag} MISSED`, e.message.split('\n')[0]); }
  };
  await load(founding);
  await shot('70-founders', async () => {});
  await load(s);
  const nav = (id) => go(`[data-action="nav"][data-id="${id}"]`);
  await shot('71-sign', async () => { await go('[data-action="open-message"][data-id="m-lead"]'); await go(`[data-action="lead-name"][data-id="${card.id}"]`); await go('[data-action="name-tab"][data-id="overview"]'); });
  await shot('72-sign-deal', async () => { await go('[data-action="name-tab"][data-id="deal"]'); });
  await shot('73-plan', async () => { await nav('jobs'); await go('[data-action="open-job"]'); await p.waitForTimeout(2500); });
  await load(s);
  await shot('74-side-task', async () => { await nav('jobs'); await go('[data-action="jobs-tab"][data-id="side"]'); await go('[data-action="open-side"]'); await go('[data-action="toggle-side-crew"]'); });
  await load(s);
  await shot('75-tong-name', async () => { await nav('tong'); await go('[data-action="tong-rename"]'); });
  await shot('76-hall', async () => { await go('[data-action="tong-name-cancel"]'); await go('.tx-tr[data-action="hall-page"]'); await go('[data-action="hall-tab"][data-id="build"]'); });
  await shot('77-build', async () => { await go('[data-action="build-hall"]'); await go('.btile[data-action="build-piece"]:not([disabled])'); await p.locator('.bslot:not(.is-off):not(.is-built)').first().dispatchEvent('click'); await p.waitForTimeout(400); });
  await load(raid);
  await shot('78-raid-call', async () => {});
  await load(buzz);
  await shot('79-buzz', async () => {});
  await shot('80-buzz-open', async () => { await go('[data-action="buzz-pickup"]'); });
  await load(skill);
  await shot('81-skill', async () => { await nav('crew'); await go(`[data-action="open-op"][data-id="${skill.crew[0].id}"], [data-action="crew-pick"][data-id="${skill.crew[0].id}"]`); await go('[data-action="op-tab"][data-id="skills"]');
    for (const l of await p.locator('[data-action="skill-open"]').all()) { await l.click(); await p.waitForTimeout(150); if (await p.locator('.skillrow__learn').filter({ visible: true }).count()) break; } });
  await p.close();
};
try { await Promise.all([[390, 844, ''], [360, 740, '-360'], [844, 390, '-landscape']].map(one)); } finally { await b.close(); try { process.kill(-srv.pid); } catch { /* already gone */ } }
