// Builds the acted-out run mockup's made parts (2026-12-28): scene.js (floor 16 of the Glass Heights slab, drawn by the game's own tilted map, and
// three runners from a new game) and stage.js (the game's own people: ui/figure.js, ui/fightrig.js, ui/fightwear.js). What they do is page.js.
// Run from the repo root: node docs/mockups/2026-12-28-run-acted-out/build.mjs (needs npm ci). Nothing in src/ changes.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const here = fileURLToPath(new URL('.', import.meta.url));
const { towerFloor } = await import('../../../src/core/towerfloor.js');
const { tiltSite } = await import('../../../src/ui/tilt.js');
const { createNewGame } = await import('../../../src/core/state.js');
const { portrait } = await import('../../../src/ui/art.js');

const site = towerFloor('slab', 16, 'server', 2), map = tiltSite(site), all = createNewGame({ seed: 7, startCrew: 'fresh' }).crew;
const crew = ['Lurker', 'Outlet', 'Raven'].map((h) => all.find((c) => c.handle === h)).map((c) => ({ id: c.id, name: c.name, handle: c.handle, role: c.role, background: c.background, traits: c.traits, stats: c.stats, age: c.age, color: c.color, gear: { weapon: c.gear.weapon }, condition: { injury: 'healthy', fatigue: 0, morale: 70, neuralLoad: 0, burnout: 0 }, face: portrait(c, { size: 44 }) }));
fs.writeFileSync(`${here}scene.js`, `// Made by build.mjs from the game's own rules; don't edit.\nwindow.SCENE = ${JSON.stringify({ map: { box: map.box, ground: map.ground, things: map.things }, rooms: site.rooms, crew })};\n`);

const patch = { name: 'run-patch', enforce: 'pre', resolveId: (id) => (/save\/save\.js$/.test(id) ? '\0nosave' : null), load: (id) => (id === '\0nosave' ? 'export const getPref = () => null, setPref = () => {};' : null) };
fs.writeFileSync(`${here}.entry.js`, `export { figure } from '../../../src/ui/figure.js';\nexport { Fighter } from '../../../src/ui/fightrig.js';\nexport { WEAR, SMG } from '../../../src/ui/fightwear.js';\nexport { KNEE, DUCK } from '../../../src/ui/fightacts.js';\nexport { gearArt } from '../../../src/ui/art.js';\nexport { paint } from '../../../src/ui/tiltdraw.js';\n`);
await build({ root: here, configFile: false, logLevel: 'warn', plugins: [patch], build: { outDir: here, emptyOutDir: false, copyPublicDir: false, assetsInlineLimit: 1e8, lib: { entry: `${here}.entry.js`, name: 'Game', formats: ['iife'], fileName: () => 'stage.js' } } });
fs.unlinkSync(`${here}.entry.js`);
for (const f of ['scene.js', 'stage.js']) console.log(f, Math.round(fs.statSync(here + f).size / 1024), 'KB');
