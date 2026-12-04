// Mockup round 2 (2026-12-04): the holo look on the screens where guns are seen (owner: "How does this look on the actual screens
// where you see guns"). The real game, staged like scripts/capture-gear-apex.mjs (Apex and Premium guns in the stash, a runner
// carrying Signal Ten, a real job report whose drop is an Apex piece), each screen shot as it is now and with the holo laid over:
//   1 Armoury › Stash: Apex rows framed in foil with a sheen, their picture on a lit, rayed tile; Premium rows a quieter violet foil
//   2 a piece opened from the stash (its sheet): the full holo card (index.html's) in place of the row, Sell and Give to below
//   3 a runner's page, Gear: the Apex piece they carry as a foil row
//   4 the job report's Spoils: the drop row in foil, the picture tile lit
// Writes s<n>-<phone|desktop>-<now|holo>.png. Run: node docs/mockups/2026-12-04-holo-guns/screens.mjs
import { createNewGame } from '../../../src/core/state.js';
import * as M from '../../../src/core/mission.js';
import { addOffer, templateById } from '../../../src/core/jobs.js';
import { autoRun } from '../../../src/core/autorun.js';
import { makeItem, makeApex } from '../../../src/core/gear.js';
import { LOOT, TIERS } from '../../../src/data/gear.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';

const out = new URL('.', import.meta.url).pathname;
// The card's own styles from index.html (its page rules left out).
const CARD_CSS = readFileSync(`${out}index.html`, 'utf8').split('<style>')[1].split('</style>')[0].split('\n').filter((l) => !/^\s+(body|h1|\.grid|\.row-h)\b/.test(l)).join('\n');

const s = createNewGame({ seed: 21, startCrew: 'fresh' });
s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
s.cash = 40000;
const op = s.crew[0];
op.gear = { armour: makeItem(s, 'vest', 'verified'), implants: [], bag: [{ item: makeApex(s, 'signalten'), x: 0, y: 0 }] };
const post = makeApex(s, 'winningpost');
s.stash = [post, makeApex(s, 'lastword'), makeItem(s, 'rifle', 'premium'), makeItem(s, 'pistol', 'premium'), makeItem(s, 'rifle', 'custom'), makeItem(s, 'pistol', 'verified'), makeItem(s, 'deck', 'standard')];

function reportState() {
  // A real job, played out; its gear drop is then made Apex (Last Word), the line and the piece in the stash alike: an Apex drop is
  // 1 in 100, and the forced odds of scripts/capture-gear-apex.mjs no longer reach core/loot.js.
  const { chance } = LOOT; LOOT.chance = 1;
  try {
    let g = createNewGame({ seed: 1, startCrew: 'fresh' }); g.jobs = []; addOffer(g, 'clinic');
    g = M.startMission(g, g.jobs[0].id, g.crew.slice(0, templateById('clinic').crewSize).map((o) => o.id), 'stealth');
    const done = M.closeMission(autoRun(g, 'steady'));
    const line = done.inbox.find((m) => m.type === 'report').timeline.outcome.find((o) => o.uid);
    const at = done.stash.findIndex((i) => i.uid === line.uid);
    const piece = { ...makeApex(done, 'lastword'), uid: line.uid, unseen: true };
    done.stash[at] = piece;
    Object.assign(line, { tier: 'apex', apex: 'lastword', text: 'Gear from the job: Last Word (sidearm).' });
    done.inbox = done.inbox.filter((m) => m.id !== 'welcome');
    return done;
  } finally { LOOT.chance = chance; }
}
const rep = reportState();

// The holo laid over the real rows: a foil border (tier colour through teal and violet), a sheen, fine foil lines, a lit picture.
const ROW_CSS = `
  .stashrow--gold, .stashrow--purple, .gearrow:has(.tierframe--gold), .bag__list li:has(.tiertag--gold), .spoils--gold {
    --f1: #f0bd3f; position: relative; isolation: isolate; border: 2px solid transparent !important;
    background: linear-gradient(#141317, #141317) padding-box, linear-gradient(135deg, var(--f1), #3de8d8 35%, #b48cff 65%, var(--f1)) border-box !important;
    box-shadow: 0 0 16px color-mix(in srgb, var(--f1) 30%, transparent); }
  .stashrow--purple { --f1: #b98aff; box-shadow: 0 0 10px rgba(185, 138, 255, 0.2); background: linear-gradient(#141317, #141317) padding-box, linear-gradient(135deg, #b98aff, #5aa9ff 50%, #b98aff) border-box !important; }
  .stashrow--gold::after, .stashrow--purple::after, .gearrow:has(.tierframe--gold)::after, .bag__list li:has(.tiertag--gold)::after, .spoils--gold::after {
    content: ''; position: absolute; inset: 0; pointer-events: none; z-index: 2; mix-blend-mode: color-dodge; opacity: 0.3;
    background: linear-gradient(115deg, transparent 20%, rgba(255, 80, 160, 0.5) 32%, rgba(80, 255, 220, 0.5) 42%, rgba(255, 240, 120, 0.5) 52%, transparent 64%) 30% 50% / 250% 250%,
      repeating-linear-gradient(45deg, rgba(255,255,255,0.18) 0 1px, transparent 1px 5px); }
  .stashrow--purple::after { opacity: 0.16; }
  .stashrow--gold .tierframe--gold, .gearrow .tierframe--gold, .spoils--gold .tierframe--gold {
    background: repeating-conic-gradient(from 0deg at 50% 55%, rgba(240, 189, 63, 0.16) 0 6deg, transparent 6deg 18deg), radial-gradient(ellipse at 50% 55%, rgba(240, 189, 63, 0.35), #0b0a0d 75%) !important;
    border-color: #f0bd3f !important; }
  .stashrow--gold .tierframe--gold svg, .gearrow .tierframe--gold svg, .spoils--gold svg { filter: drop-shadow(0 0 8px rgba(240, 189, 63, 0.6)); }
  .stashrow--gold .stashrow__name, .spoils--gold .spoils__name, .bag__list li:has(.tiertag--gold) > strong { color: #fff; text-shadow: 0 0 12px rgba(240, 189, 63, 0.7); }
  .stashrow--purple .tierframe--purple { background: radial-gradient(ellipse at 50% 55%, rgba(185, 138, 255, 0.3), #0b0a0d 75%) !important; }
  .stashrow--gold .stashrow__name::after { content: 'No. 03 / 08'; margin-left: 8px; font: 600 0.56rem ui-monospace, monospace; letter-spacing: 0.12em; color: #f0bd3f; vertical-align: middle; }
  .bag__list li:has(.tiertag--gold) { padding: 10px 12px; list-style: none; }
  ${CARD_CSS}
  .sheet .holo { margin: 4px 0 12px; } .sheet .holo__art { height: 190px; }`;

// The full card for the opened piece, made in the page from the game's own modules (as index.html does).
const SHEET_JS = `(async () => {
  const { gearArt } = await import('/src/ui/art.js'); const { itemEffect } = await import('/src/ui/gear.js');
  const { perksOf } = await import('/src/core/gear.js'); const { APEX_GEAR } = await import('/src/data/apexGear.js'); const { GEAR, TIERS } = await import('/src/data/gear.js');
  const item = ${JSON.stringify(post)}; const apex = APEX_GEAR[item.apex]; const t = TIERS[item.tier];
  const card = '<article class="holo holo--apex" style="--g:30%"><div class="holo__in"><span class="holo__tag">' + t.name + ' // ' + GEAR[item.type].name + '</span><span class="holo__no">No. 03 / 08</span>'
    + '<div class="holo__art">' + gearArt(item, { width: 320, bare: true }) + '</div><div class="holo__name"><b>' + item.name + '</b><span>' + t.desc + '</span></div>'
    + '<div class="holo__body"><span class="holo__eff">' + itemEffect(item) + '</span><p class="holo__hist">' + apex.history + '</p>'
    + perksOf(item).filter(Boolean).map((p) => '<div class="holo__perk"><b>' + p.name + '</b><p>' + p.desc + '</p></div>').join('') + '</div></div></article>';
  const list = document.querySelector('.sheet .gearlist'); const tpl = document.createElement('template'); tpl.innerHTML = card; list.replaceWith(tpl.content.firstChild);
})()`;

const root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5193', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const load = async (p, st) => { await p.goto('http://localhost:5193/'); await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, st); await p.reload(); await p.waitForTimeout(600); };
const tap = async (p, sel, opts = {}) => { await p.locator(sel, opts).filter({ visible: true }).first().click(); await p.waitForTimeout(450); };
const SCREENS = [
  ['1', s, async (p) => { await tap(p, '[data-action="nav"][data-id="tong"]'); await tap(p, '[data-action="tong-tab"][data-id="armoury"]'); }],
  ['2', s, async (p) => { await tap(p, '[data-action="nav"][data-id="tong"]'); await tap(p, '[data-action="tong-tab"][data-id="armoury"]'); await tap(p, `[data-action="stash-open"][data-id="${post.uid}"]`); }, SHEET_JS],
  ['3', s, async (p) => { await tap(p, '[data-action="nav"][data-id="crew"]'); await tap(p, `[data-action="open-op"][data-id="${op.id}"]`); await tap(p, '[data-action="op-tab"][data-id="gear"]'); await p.evaluate(() => document.querySelector('.bag__list')?.scrollIntoView({ block: 'center' })); }],
  ['4', rep, async (p) => { await tap(p, '[data-action="open-message"]'); await p.waitForTimeout(2600); await p.evaluate(() => document.querySelector('.spoils')?.scrollIntoView({ block: 'center' })); }],
];
try {
  for (const [size, w, h] of [['phone', 390, 844], ['desktop', 1440, 900]]) {
    for (const [n, st, go, js] of SCREENS) {
      for (const look of ['now', 'holo']) {
        const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
        p.on('pageerror', (e) => console.log('pageerror', n, e.message));
        await p.emulateMedia({ reducedMotion: 'reduce' });
        await load(p, st);
        await go(p);
        if (look === 'holo' && !process.env.FRAME_ONLY) { await p.addStyleTag({ content: ROW_CSS }); if (js) await p.evaluate(js); await p.waitForTimeout(300); }
        if (process.env.FRAME_ONLY && look === 'now') { await p.close(); continue; }
        await p.screenshot({ path: `${out}${process.env.FRAME_ONLY ? 'f' : 's'}${n}-${size}-${look === 'holo' && process.env.FRAME_ONLY ? 'frame' : look}.png` });
        await p.close();
      }
    }
  }
} finally { await b.close(); process.kill(-srv.pid); }
