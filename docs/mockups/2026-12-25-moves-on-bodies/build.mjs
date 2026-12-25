// Builds the moves-on-bodies mockup's made parts (2026-12-25): scene.js (one Old Town street from the game, with a crew and three enemies on it),
// stage.js (the game's own live map: ui/siteplan.js, ui/fightstage.js, ui/fightbodies.js) and stage.css (its styles).
// Run from the repo root: node docs/mockups/2026-12-25-moves-on-bodies/build.mjs (needs npm ci). Nothing in src/ changes.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import postcss from 'postcss';
import { record } from '../2026-12-22-job-fight/record.mjs';
const here = fileURLToPath(new URL('.', import.meta.url)), repo = fileURLToPath(new URL('../../..', import.meta.url));
const { runPlace, runSite } = await import('../../../src/core/multimap.js');
const { templateById } = await import('../../../src/core/jobs.js');
const { sitePlanSvg } = await import('../../../src/ui/siteplan.js');
const { createNewGame } = await import('../../../src/core/state.js');
const { makeItem } = await import('../../../src/core/gear.js');

const { am, cues, crew } = record({ job: 'kidnap', seed: 17, crew: 4 }), t = templateById(am.templateId), p = runPlace(am, t), site = runSite(am, t);
const s = createNewGame({ seed: 3, startCrew: 'fresh' }), items = Object.fromEntries(['nunchaku', 'shotgun', 'assault', 'rifle', 'bow', 'liner', 'pistol'].map((w) => [w, makeItem(s, w, 'custom')]));
const people = crew.map((c) => ({ id: c.id, name: c.name, handle: c.handle, role: c.role, background: c.background, traits: c.traits, stats: c.stats, age: c.age, color: c.color, gear: { weapon: c.gear.weapon }, condition: { injury: 'healthy', fatigue: 0, morale: 70, neuralLoad: 0, burnout: 0 } }));
fs.writeFileSync(`${here}scene.js`, `// Made by build.mjs from the game's own rules; don't edit.\nwindow.SCENE = ${JSON.stringify({ site, svg: sitePlanSvg({ kit: null, site, mood: 'plain', district: p.district, tilt: true, city: 'low' }), cue: cues[1], crew: people, items })};\n`);

// The page is the game's own stage, with only the sound switched from the page and nothing saved.
const patch = { name: 'moves-patch', enforce: 'pre', resolveId: (id) => (/save\/save\.js$/.test(id) ? '\0nosave' : null), load: (id) => (id === '\0nosave' ? 'export const getPref = () => null, setPref = () => {};' : null), transform(code, id) {
  const swap = (a, b) => { if (code.split(a).length !== 2) throw new Error(`patch missed (${code.split(a).length - 1}): ${a}`); code = code.replace(a, () => b); };
  if (id.endsWith('/ui/siteplan.js')) swap('sound: (id, o) => playSound(id,', 'sound: (id, o) => !globalThis.MapMute && playSound(id,');
  else if (id.endsWith('/ui/music.js')) return 'export const armMusic = () => {}, dip = () => {}, musicMode = () => "off", music = () => {};'; // no music in the mockup
  else return null;
  return code;
} };
fs.writeFileSync(`${here}.entry.js`, `export { bindSitePlan } from '../../../src/ui/siteplan.js';\nexport { forceEffect, forceSpecial } from '../../../src/ui/fightstage.js';\nexport { armSound } from '../../../src/ui/sound.js';\n`);
await build({ root: here, configFile: false, logLevel: 'warn', plugins: [patch], build: { outDir: here, emptyOutDir: false, copyPublicDir: false, assetsInlineLimit: 1e8, lib: { entry: `${here}.entry.js`, name: 'GameMap', formats: ['iife'], fileName: () => 'stage.js' } } });
fs.unlinkSync(`${here}.entry.js`);

// The game's styles for the map and the fight, nothing else.
const css = postcss.parse(fs.readFileSync(`${repo}src/ui/styles.css`, 'utf8')), keep = /\.(fs|sp|fb|tm|pf)[-_]|\.(siteplan|fb|pf)\b|\.watch__caption|\.watch__map(::|\.fs)/, drop = /#app|\.bplan|\.watch:not/, used = new Set();
css.walkComments((c) => c.remove());
css.walkRules((r) => { if (r.parent?.type === 'atrule' && /keyframes/.test(r.parent.name)) return; if (r.selector.trim() === ':root') { r.walkDecls((d) => { if (!d.prop.startsWith('--')) d.remove(); }); return; } const q = r.selectors.filter((x) => keep.test(x) && !drop.test(x)); if (!q.length) r.remove(); else { r.selectors = q; r.walkDecls(/^animation/, (d) => d.value.split(/[\s,]+/).forEach((w) => used.add(w))); } });
css.walkAtRules((a) => { if (/keyframes/.test(a.name)) { if (!used.has(a.params)) a.remove(); } else if (a.name === 'font-face' || a.name === 'import' || (a.nodes && !a.nodes.length)) a.remove(); });
css.walkAtRules((a) => { if (a.nodes && !a.nodes.length) a.remove(); });
fs.writeFileSync(`${here}stage.css`, `/* Made by build.mjs from src/ui/styles.css; don't edit. */\n${css.toString().replace(/\n\s*\n+/g, '\n').replace(/^\s+/gm, '')}`);
for (const f of ['scene.js', 'stage.js', 'stage.css']) console.log(f, Math.round(fs.statSync(here + f).size / 1024), 'KB');
