// Builds the mockup "Your runners on Today" (2027-01-01): the whole game on a made-up save, with a window on Today that shows whoever is out.
// The window goes in as ui/dispatch.js is read; nothing in src/ changes. Run from the root: node docs/mockups/2027-01-01-watch-on-today/build.mjs <out dir>
import { build } from 'vite';
import fs from 'node:fs';
import { createNewGame } from '../../../src/core/state.js';
import { advanceDay } from '../../../src/core/time.js';
import { ninesOf, newsOf, sendRun } from '../../../src/core/nines.js';
import { sendExpedition, expeditionsOut } from '../../../src/core/expeditions.js';

const here = new URL('.', import.meta.url).pathname, out = process.argv[2];
const whys = {}, why = (k) => { whys[k] = (whys[k] ?? 0) + 1; return null; };
function saves(seed) {
  const pool = [1, 2, 3, 4].flatMap((k) => createNewGame({ seed: seed * 10 + k, startCrew: 'fresh' }).crew);
  let s = structuredClone(createNewGame({ seed, startCrew: 'fresh' }));
  const seen = new Set(s.crew.map((o) => o.handle));
  for (const o of pool) if (s.crew.length < 9 && !seen.has(o.handle)) { seen.add(o.handle); s.crew.push({ ...structuredClone(o), id: `m${s.crew.length}`, runnerId: `m${s.crew.length}` }); }
  if (s.crew.length < 9) return why('crew');
  s.rosterCap = 10; if (s.halls?.[0]) s.halls[0].beds = 10; s.siltProgress = 'open'; s.cash = 24000; s.tongName = 'Salt Lantern'; s.raidCallSeen = true;
  while (s.day < 9) s = advanceDay(s);
  s.lastBackupDay = s.day + 30; s.crew[0].tier = 'veteran'; s.crew[0].traits = [...new Set([...s.crew[0].traits, 'veteran'])];
  const none = s, ids = s.crew.map((o) => o.id);
  s = sendRun(s, ids.slice(0, 3), 'call');
  for (let i = 0; i < 5; i++) s = advanceDay(s); // the first crew is well in before the second leaves
  s = sendExpedition(s, { goal: 'cash', district: 'silt', place: 'luckyTide', tide: 'low', crewIds: ids.slice(3, 6) });
  if (!ninesOf(s).crewIds.length || !expeditionsOut(s).length) return why('send');
  let calm = null;
  for (let i = 0; i < 14; i++) {
    s = advanceDay(s); const trip = expeditionsOut(s)[0];
    if (!trip || !ninesOf(s).crewIds.length) return why('home early');
    if (trip.waiting) return calm ? { none, out: calm, fight: s } : why('no calm day');
    if (!calm && i >= 2 && i < 6 && newsOf(s)?.got && !s.inbox.some((m) => m.blocking && !m.resolved)) calm = s;
  }
  return null;
}
let made = null, seed = 1;
for (; seed < 80 && !made; seed++) made = saves(seed);
if (!made) throw new Error(`no seed fits: ${JSON.stringify(whys)}`);
console.log('seed', seed - 1, Object.entries(made).map(([k, s]) => `${k}: day ${s.day}`).join(', '));
fs.mkdirSync(`${here}public`, { recursive: true }); fs.writeFileSync(`${here}public/saves.json`, JSON.stringify(made));
const swap = (code, a, b) => { if (code.split(a).length !== 2) throw new Error(`not once: ${a}`); return code.replace(a, () => b); };
const window_ = { name: 'window-on-today', enforce: 'pre', transform(code, id) {
  if (/src\/ui\/(cutaway|streetStage)\.js$/.test(id)) { // the scene's frames go by saver.js
    code = code.replaceAll('requestAnimationFrame(', 'window.mockFrame(box, ');
    return code.replace('still = calm(),', 'still = calm() || window.mockStill(),');
  }
  if (!id.endsWith('src/ui/dispatch.js')) return null;
  code = swap(code, '<div class="dispatch__grid ${news', '${window.mockTop()}\n      <div class="dispatch__grid ${news');
code = swap(code, '${needsPanel(answers, reports, notes, list, line, opener, mood)}', '${mockNeeds}');
  return swap(code, '  const news = !!side.trim();', '  const news = !!side.trim(), mockNeeds = window.mockNeeds(answers, (a) => needsPanel(a, reports, notes, list, line, opener, mood)); // before the window: it may put a line over it');
} };
await build({ root: here, base: './', configFile: false, logLevel: 'warn', plugins: [window_], build: { target: 'esnext', outDir: out, emptyOutDir: true, chunkSizeWarningLimit: 9999, assetsInlineLimit: (f) => (/\.(webp|woff2?)$/.test(f) ? true : undefined), rollupOptions: { input: [`${here}index.html`, `${here}phone.html`] } } });
fs.rmSync(`${here}public`, { recursive: true });
for (const f of fs.readdirSync(`${out}/assets`)) if (f.endsWith('.mp3')) fs.rmSync(`${out}/assets/${f}`); // the mockup is silent
