// Faction portraits and the police variety in a fight (2026-12-10): Impounded played hands-off to its first engine-2 fight, its enemies
// restaged as a riot squad (a riot officer, patrol officers, a police spotter) and then as one of each side (police, riot officer,
// corporate security, a security guard, an enforcer, a hired gun), at phone width, phone landscape and desktop. A staged picture: the
// kinds are swapped on the save only for the capture. Copied from scripts/capture-droids.mjs and scripts/preview-livebattle.mjs.
//   node scripts/capture-police.mjs <out dir>   (saved as 63-* and 64-faction-sheet in docs/screenshots/2026-12-10-faction-portraits, then 2026-12-10-cyber-police;
//   with the police-looks squad and the sheet split by look, 2026-12-11-final-check)
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { createNewGame } = await import('../src/core/state.js');
const M = await import('../src/core/mission.js');
const { addOffer, templateById } = await import('../src/core/jobs.js');
const { autoStep } = await import('../src/core/autorun.js');
const { ENEMIES } = await import('../src/data/fights.js');
const { foeFace } = await import('../src/ui/fightsides.js');
const { policeLook } = await import('../src/ui/foeart.js');

const out = process.argv[2];
if (!out) { console.error('Usage: node scripts/capture-police.mjs <out dir>'); process.exit(1); }
mkdirSync(out, { recursive: true });

function atFight() {
  for (let seed = 1; seed < 60; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' });
    s.jobs = [];
    addOffer(s, 'impounded');
    s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, templateById('impounded').crewSize).map((o) => o.id), 'loud', { callIn: 'every', orders: 'steady' });
    for (let g = 0; g < 400 && !s.activeMission.done; g++) {
      if (s.activeMission.battle?.engine === 2 && M.currentStep(s.activeMission)?.type === 'battle') return s;
      const next = autoStep(s, { force: true });
      if (next === s) break;
      s = next;
    }
  }
  throw new Error('no engine-2 fight found');
}
/** The save with its fight's enemies as these kinds (each at full health, plates as its kind has them). */
function restage(save, kinds, ns = kinds.map((_, i) => i + 1)) {
  const s = structuredClone(save);
  const b = s.activeMission.battle;
  const first = b.enemies[0];
  b.enemies = kinds.map((kind, i) => ({ ...structuredClone(b.enemies[i] ?? first), n: ns[i], kind, hp: ENEMIES[kind].hp, max: ENEMIES[kind].hp, absorb: ENEMIES[kind].absorb ?? 0, out: false, fled: false }));
  b.threats = [];
  return s;
}
const base = atFight();
// A police squad with each look (2026-12-11): unit numbers picked so a patrol, a tactical and a faceless officer stand together
// (the look is a hash of the fight's seed and the unit's number, ui/foeart.js policeLook).
const fseed = base.activeMission.battle.showcaseSeed ?? 0;
const pick = (look, taken) => { for (let n = 1; n < 200; n++) if (!taken.includes(n) && policeLook(`foe-${fseed}-${n}`) === look) return n; throw new Error(look); };
const mixNs = [];
for (const look of ['faceless', 'tactical', 'patrol', 'faceless', 'tactical']) mixNs.push(pick(look, mixNs));
const lead = mixNs.reduce((a, b) => Math.max(a, b)) + 1;
const shots = [
  ['police-looks', restage(base, ['riotPolice', 'police', 'police', 'police', 'police', 'police', 'policeDrone'], [lead, ...mixNs, lead + 1])],
  ['riot-squad', restage(base, ['riotPolice', 'police', 'police', 'policeDrone'])],
  ['every-side', restage(base, ['police', 'riotPolice', 'secforce', 'corp', 'enforcer', 'hired'])],
];

const root = new URL('..', import.meta.url).pathname;
const port = 5400 + Math.floor(Math.random() * 400);
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', String(port), '--strictPort'], { cwd: root, stdio: 'pipe' });
await new Promise((ok) => srv.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }));
const b = await chromium.launch();
try {
  let n = 0;
  for (const [name, save] of shots) {
    const page = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`http://localhost:${port}/`);
    await page.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', x); localStorage.setItem('syndicate-pref-fight-watch', '1'); }, JSON.stringify(save));
    await page.reload();
    await page.waitForTimeout(4000);
    const shot = async (what) => { await page.screenshot({ path: `${out}/${String(++n).padStart(2, '0')}-${name}-${what}.png` }); };
    await shot('phone');
    await page.setViewportSize({ width: 390, height: 2000 });
    await page.waitForTimeout(600);
    await shot('phone-full');
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(800);
    await shot('landscape');
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(800);
    await shot('desktop');
    console.log(`${name}: ${save.activeMission.battle.enemies.map((e) => e.kind).join(', ')}`);
    if (errors.length) console.error('page errors:', errors);
    await page.close();
  }
  // The sheet: six units of each side at 104px (a profile), 34px (the strip) and 16px (the map).
  // The police row split by look (patrol, tactical, faceless), six of each.
  const lookUnits = (look) => { const u = []; for (let n = 1; u.length < 6; n++) if (policeLook(`foe-${n * 13}-${n}`) === look) u.push(n); return u; };
  const rows = [['police · patrol', 'police', lookUnits('patrol')], ['police · tactical', 'police', lookUnits('tactical')], ['police · faceless', 'police', lookUnits('faceless')],
    ...['riotPolice', 'policeDrone', 'secforce', 'corp', 'enforcer', 'hired'].map((k) => [k, k, [1, 2, 3, 4, 5, 6]])];
  const html = rows.map(([title, k, units]) => `<h3>${title}</h3><div class=row>${units.map((n) => foeFace(n * 13, { kind: k, n }, 104)).join('')}</div>
    <div class=row>${units.map((n) => `<span class=tok>${foeFace(n * 13, { kind: k, n }, 34)}</span>`).join('')}${units.map((n) => `<span class=tok>${foeFace(n * 13, { kind: k, n }, 16, { map: true })}</span>`).join('')}</div>`).join('');
  const page = await b.newPage({ viewport: { width: 700, height: 300 } });
  await page.setContent(`<body style="background:#0a0c11;color:#ccc;font:12px sans-serif"><style>.row{display:flex;gap:6px;margin:4px 0;align-items:center}.row svg{display:block}.tok svg{border-radius:50%;border:1.5px solid #ff8a98}h3{margin:6px 0 0}</style>${html}</body>`);
  await page.screenshot({ path: `${out}/00-faction-sheet.png`, fullPage: true });
} finally {
  await b.close();
  srv.kill();
}
