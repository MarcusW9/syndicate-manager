// Makes app.js, style.css and the two pictures from src/ and the game's own rooftop fight (src/ui/roofduel.js, patched on the way in; src/ is not changed).
//   node docs/mockups/2026-12-23-rooftop-abilities/build.mjs
import { build } from 'vite';
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), repo = resolve(here, '../../..'), ui = join(repo, 'src/ui');
globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { createNewGame } = await import(join(repo, 'src/core/state.js'));
const { dossierOf } = await import(join(repo, 'src/core/dossier.js'));
const s = createNewGame({ seed: 21, startCrew: 'fresh', pyramid: true }), heads = new Set(s.rivals.tongs.map((t) => t.headId));
const card = s.rivals.cards.find((c) => c.tongId && !heads.has(c.id) && c.name.length < 12);
const cast = { ours: s.crew[0], theirs: dossierOf(s, card), name: card.name, crowd: [s.crew.slice(1, 5), s.rivals.cards.filter((c) => c.tongId === card.tongId && c !== card).slice(0, 4).map((c) => dossierOf(s, c))] };

const swap = (code, list) => list.reduce((c, [a, b]) => { if (c.split(a).length !== 2) throw new Error(`not found once: ${a}`); return c.replace(a, () => b); }, code);
const PATCH = [
  ['document.body.appendChild(box.firstElementChild)', '(o.into.replaceChildren(box.firstElementChild), o.into.firstElementChild)'],
  ["$('[data-rd=\"skip\"]').focus({ preventScroll: true }); ", ''],
  ["document.addEventListener('keydown', key, true);", ''],
  ['empty = !bits.length', 'empty = !extra.length && !bits.length'],
  ['    c.textAlign = \'center\'; nums = nums', '    for (const e of extra) { c.save(); e(c, now); c.restore(); }\n    c.textAlign = \'center\'; nums = nums'],
  ['f.update(dt, now)', 'f.update(dt * (f.rate ?? 1), now)'],
  // the scene in place of the fight: one ability, played once
  ["      for (const [n, b] of d.beats.entries())", "      extra = []; F.forEach((f) => { f.rate = 1; f.el.firstElementChild.style.filter = ''; });\n      await o.scene({ F, BEAT, bit, ring, sparks, burst, dust, num, shout, say, wait, tween, move, hop, flip, near2, hurt, block, dodge, fire, swing, hear, shake, go, body, gap, cam, cheer, bars, lights, any, lerp, calm, LYING, TUCK, STEADY, names: o.names, time: (v) => { slow = calm ? 1 : v; }, stopFor: (v) => { stop = calm ? 0 : v; }, draw: (f) => { extra.push(f); return () => { extra = extra.filter((x) => x !== f); }; }, light: (p, c) => { light = 1; lightAt = p; glow = c; } });\n      slow = 1; o.done?.(); return;\n      for (const [n, b] of d.beats.entries())"],
  ['  let bits = [], nums = []', '  let extra = [], bits = [], nums = []'],
  ['  return left;\n}', '  return { close, replay: () => go(play()), slowTo: (v) => { user = v; }, left };\n}'],
];
await build({
  root: repo, configFile: false, logLevel: 'warn', publicDir: false,
  plugins: [{
    name: 'lab', enforce: 'pre',
    resolveId: (id) => (id === 'virtual:cast' ? '\0cast' : null), load: (id) => (id === '\0cast' ? `export default ${JSON.stringify(cast)}` : null),
    transform(code, id) {
      if (id === join(ui, 'roofduel.js')) return swap(code, [...PATCH, ["try { PICS = import.meta.glob('./art/roof/*.webp', { eager: true, query: '?url', import: 'default' }); } catch { /* not under Vite: the tests */ }", "PICS = { './art/roof/roof-far.webp': 'roof-far.webp', './art/roof/roof-near.webp': 'roof-near.webp' };"]]);
      if (id === join(ui, 'sound.js')) return 'export const playSound = () => {};';
      return null;
    },
  }],
  build: { outDir: here, emptyOutDir: false, minify: true, assetsInlineLimit: 0, lib: { entry: join(here, 'src/lab.js'), formats: ['iife'], name: 'Lab', fileName: () => 'app.js' } },
});
for (const n of ['far', 'near']) copyFileSync(join(ui, `art/roof/roof-${n}.webp`), join(here, `roof-${n}.webp`));
const css = readFileSync(join(ui, 'styles.css'), 'utf8').split('\n'), a = css.findIndex((l) => l.startsWith('.rd {')), z = css.findIndex((l, i) => i > a && l.startsWith('@media (prefers-reduced-motion') && l.includes('.rd-shout'));
writeFileSync(join(here, 'style.css'), `/* The fight's own rules, copied from src/ui/styles.css by build.mjs, then src/page.css. */\n${css.slice(a, z + 1).join('\n')}\n${readFileSync(join(here, 'src/page.css'), 'utf8')}`);
