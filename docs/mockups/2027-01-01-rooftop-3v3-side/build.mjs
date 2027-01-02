// Makes app.js, style.css and the pictures from src/ and the game's own rooftop fight (src/ui/roofduel.js's body, figures and styles; src/ of the game is not changed).
//   node docs/mockups/2027-01-01-rooftop-3v3-side/build.mjs
import { build } from 'vite';
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), repo = resolve(here, '../../..'), ui = join(repo, 'src/ui');
globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { createNewGame } = await import(join(repo, 'src/core/state.js'));
const { dossierOf } = await import(join(repo, 'src/core/dossier.js'));
const s = createNewGame({ seed: 21, startCrew: 'fresh', pyramid: true }), heads = new Set(s.rivals.tongs.map((t) => t.headId));
const tong = s.rivals.tongs.find((t) => s.rivals.cards.filter((c) => c.tongId === t.id && !heads.has(c.id) && c.name.length < 13).length >= 3);
const cards = s.rivals.cards.filter((c) => c.tongId === tong.id && !heads.has(c.id)).sort((a, b) => a.name.length - b.name.length);
// what each of them brings is made up, so all the weapons and all four abilities turn up
const kit = [
  { held: 'nunchaku', melee: true, max: 64, hit: 20, land: 0.66, can: ['counter'], look: 'spin' }, { held: 'pistol', max: 54, hit: 19, land: 0.64, can: ['iceRounds'] }, { held: 'shotgun', max: 60, hit: 22, land: 0.58, can: ['knockedBack'] },
  { held: 'assault', max: 56, hit: 20, land: 0.62, can: ['pinningShot'] }, { held: 'nunchaku', melee: true, max: 62, hit: 20, land: 0.66, can: [] }, { held: 'pistol', max: 54, hit: 19, land: 0.64, can: ['counter'], look: 'blink' },
];
const ours = [...s.crew].sort((a, b) => a.handle.length - b.handle.length); // the small portraits have room for a short name
const people = [...ours.slice(0, 3).map((op) => ({ op, name: op.handle, short: op.handle })), ...cards.slice(0, 3).map((c) => ({ op: dossierOf(s, c), name: c.name, short: c.name.split(' ')[0] }))];
const cast = { fighters: people.map((p, i) => ({ ...p, ...kit[i] })), tong: tong.name, crowd: [ours.slice(3, 7), cards.slice(3, 7).map((c) => dossierOf(s, c))] };
console.log(people.map((p) => p.name).join(', '), '·', tong.name, '· crowd', cast.crowd.map((c) => c.length).join('+'));

await build({
  root: repo, configFile: false, logLevel: 'warn', publicDir: false,
  plugins: [{ name: 'lab', enforce: 'pre', resolveId: (id) => (id === 'virtual:cast' ? '\0cast' : null), load: (id) => (id === '\0cast' ? `export default ${JSON.stringify(cast)}` : null), transform: (code, id) => (id === join(ui, 'sound.js') ? 'export const playSound = () => {};' : null) }],
  build: { outDir: here, emptyOutDir: false, minify: true, assetsInlineLimit: 0, lib: { entry: join(here, 'src/page.js'), formats: ['iife'], name: 'Lab', fileName: () => 'app.js' } },
});
for (const n of ['far', 'near']) copyFileSync(join(ui, `art/roof/roof-${n}.webp`), join(here, `roof-${n}.webp`));
const css = readFileSync(join(ui, 'styles.css'), 'utf8').split('\n'), a = css.findIndex((l) => l.startsWith('.rd {')), z = css.findIndex((l, i) => i > a && l.startsWith('@media (prefers-reduced-motion') && l.includes('.rd-shout'));
writeFileSync(join(here, 'style.css'), `/* The fight's own rules, copied from src/ui/styles.css by build.mjs, then src/page.css. */\n${css.slice(a, z + 1).join('\n')}\n${readFileSync(join(here, 'src/page.css'), 'utf8')}`);
