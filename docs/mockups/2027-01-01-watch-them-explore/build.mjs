// Builds the mockup "Watch them explore" (2027-01-01): the game's own page for a run in the Nines, with the block to watch in place of the picture.
// Run from the repo's root: node docs/mockups/2027-01-01-watch-them-explore/build.mjs <out dir>
import { build } from 'vite';
import fs from 'node:fs';
import { createNewGame } from '../../../src/core/state.js';
import { advanceDay } from '../../../src/core/time.js';
import { availability } from '../../../src/core/crew.js';
import { sendRun } from '../../../src/core/nines.js';

const here = new URL('.', import.meta.url).pathname, out = process.argv[2];
let s = createNewGame({ seed: 63, startCrew: 'fresh' }); while (s.day < 8) s = advanceDay(s);
Object.assign(s.crew[0], { tier: 'veteran', traits: ['veteran'] });
let on = sendRun(s, s.crew.filter((o) => availability(s, o).ok).slice(0, 3).map((o) => o.id), 'call');
const days = [on]; for (let i = 0; i < 16; i++) days.push(on = advanceDay(on));
fs.mkdirSync(`${here}public`, { recursive: true });
fs.writeFileSync(`${here}public/days.json`, JSON.stringify({ base: days[0], days: days.map(({ day, crew, nines }) => ({ day, crew, nines })) }));
await build({ root: here, base: './', configFile: false, logLevel: 'warn', build: { outDir: out, emptyOutDir: true, assetsInlineLimit: (f) => (/\/art\/nines\//.test(f) ? true : undefined), rollupOptions: { input: [`${here}index.html`, `${here}phone.html`] } } });
fs.rmSync(`${here}public`, { recursive: true });
for (const f of fs.readdirSync(`${out}/assets`)) if (f.endsWith('.mp3') || f.startsWith('boardWorker')) fs.rmSync(`${out}/assets/${f}`); // never asked for here
days.slice(1).forEach((d, i) => console.log(i + 1, d.nines.log.at(-1).tone, d.nines.log.at(-1).text));
