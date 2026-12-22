// Settling it on a roof, slice 1 (2026-12-22): the challenge as a message (a choice picked), what came of it, the runner's Career tab
// with unfinished business, the rival's Career page and Monday's Word, on a phone and at 844x390. Run: node scripts/capture-feuds.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { noteJobMeeting, tickFeuds } from '../src/core/feuds.js';
import { resolveDecision } from '../src/core/decisions.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const s = createNewGame({ seed: 21, startCrew: 'fresh', pyramid: true });
const heads = new Set(s.rivals.tongs.map((t) => t.headId));
const cards = s.rivals.cards.filter((c) => c.tongId && !heads.has(c.id));
const meet = (op, card, choiceId, success) => noteJobMeeting(s, { jobId: `cap-${op.id}`, crewIds: [op.id], rival: { tongId: card.tongId, name: card.name }, events: [{ crisis: 'twist_rival_crew', choiceId, success, actor: { id: op.id } }] });
meet(s.crew[0], cards[2], 'race', false);
s.day = s.feuds.pairs[0].due; tickFeuds(s);
const msg = s.inbox.find((m) => m.kind === 'rooftop');
meet(s.crew[1], cards[5], 'abort', true);
meet(s.crew[1], cards[9], 'deal', true);
s.rivals.word.push({ day: s.day, kind: 'needle_ours', refs: [cards[5].id, `ours:${s.crew[1].id}`] });
const after = resolveDecision(s, msg.id, 'go');

const out = process.argv[2]; mkdirSync(out, { recursive: true });
const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5189', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((res) => setTimeout(res, 4000));
const b = await chromium.launch();
try {
  for (const [w, h, tag] of [[390, 844, ''], [360, 740, '-360'], [844, 390, '-landscape']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    const load = async (st) => {
      await p.goto('http://localhost:5189/');
      await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, st);
      await p.reload(); await p.waitForTimeout(800);
    };
    const go = async (sel) => {
      for (let i = 0; i < 4; i++) { try { const l = p.locator(sel).filter({ visible: true }).first(); await l.scrollIntoViewIfNeeded({ timeout: 3000 }); await l.click({ timeout: 3000 }); await p.waitForTimeout(400); return; } catch (e) { if (i === 3) throw e; await p.waitForTimeout(500); } }
    };
    const shot = async (name) => { console.log(name + tag, 'sideways', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); await p.screenshot({ path: `${out}/${name}${tag}.png`, fullPage: false }); };
    await load(s);
    await shot('70-today');
    await go('[data-action="nav"][data-id="inbox"]'); await go(`[data-action="open-message"][data-id="${msg.id}"]`);
    await go(`[data-action="choice-pick"][data-id="${msg.id}|go"]`); await p.locator('.chc').first().scrollIntoViewIfNeeded(); await p.locator('.chc__rows').first().evaluate((e) => e.scrollIntoView({ block: 'center' })); await shot('71-challenge');
    await go(`[data-action="nav"][data-id="crew"]`); await go(`[data-action="open-op"][data-id="${s.crew[1].id}"], [data-action="crew-pick"][data-id="${s.crew[1].id}"]`);
    await go('[data-action="op-tab"][data-id="career"]'); await p.locator('.feud').first().evaluate((e) => e.scrollIntoView({ block: 'center' })); await shot('72-career');
    await go('.feud [data-action="lead-name"]'); await go('[data-action="name-tab"][data-id="career"]'); await p.locator('.cx-career').evaluate((e) => e.scrollIntoView({ block: 'end' })); await p.evaluate(() => scrollBy(0, 160)); await shot('73-their-career');
    await load(after);
    await go('[data-action="nav"][data-id="inbox"]'); await go(`[data-action="open-message"][data-id="${msg.id}"]`); await shot('74-after');
    await p.close();
  }
} finally { await b.close(); process.kill(-srv.pid); }
