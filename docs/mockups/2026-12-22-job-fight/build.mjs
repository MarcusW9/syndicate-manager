// Builds the job-fight mockup's made parts (2026-12-22): fights.js (two real fights from record.mjs, with the site each is on, drawn by the
// game), stage.js (the game's own live map, ui/siteplan.js and ui/fightstage.js, with the patches below) and stage.css (its styles).
// Run from anywhere: node docs/mockups/2026-12-22-job-fight/build.mjs (needs npm ci).
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import postcss from 'postcss';
import { record, onMap } from './record.mjs';
const here = fileURLToPath(new URL('.', import.meta.url)), repo = fileURLToPath(new URL('../../..', import.meta.url));
const { runPlace, runSite } = await import('../../../src/core/multimap.js');
const { templateById } = await import('../../../src/core/jobs.js');
const { moodFor } = await import('../../../src/ui/sitemood.js');
const { sitePlanSvg, floorTag } = await import('../../../src/ui/siteplan.js');

const FIGHTS = {
  floor: { job: 'data_pull', seed: 49, crew: 4, inside: true },
  street: { job: 'kidnap', seed: 17, crew: 5 },
  dock: { job: 'impounded', seed: 4, crew: 5, kit: [['bow', 'frostGrenade'], ['liner', 'overcharge'], ['pistol', 'fragGrenade'], ['nunchaku', 'counter'], ['shotgun', 'jumpStart']] },
  hounds: { job: 'the_wrong_fare', seed: 8, crew: 5, kit: [['bow', 'frostGrenade'], ['liner', 'overcharge'], ['pistol', 'fragGrenade'], ['nunchaku', 'counter'], ['shotgun', 'jumpStart']] },
};
const out = {};
for (const [k, o] of Object.entries(FIGHTS)) {
  const { am, zone, cues, crew } = record(o), t = templateById(am.templateId), p = runPlace(am, t), site = runSite(am, t);
  const counts = cues.map(onMap), busy = counts.indexOf(Math.max(...counts));
  out[k] = { name: t.name, zone, site, svg: sitePlanSvg({ kit: null, site, mood: p.inside ? 'plain' : moodFor(p.key), district: p.district }), tag: floorTag(site), cues, busy, counts,
    crew: crew.map((c) => ({ id: c.id, name: c.name, handle: c.handle, role: c.role, background: c.background, traits: c.traits, stats: c.stats, age: c.age, color: c.color, gear: { weapon: c.gear.weapon }, condition: { injury: 'healthy', fatigue: 0, morale: 70, neuralLoad: 0, burnout: 0 } })) };
  if (JSON.stringify(site) !== JSON.stringify(JSON.parse(JSON.stringify(site)))) throw new Error('site is not plain data');
  console.log(k, t.name, 'rounds', cues.length - 2, 'on the map', counts.join(' '));
}
fs.writeFileSync(`${here}fights.js`, `// Made by build.mjs from the game's own rules; don't edit.\nwindow.FIGHTS = ${JSON.stringify(out)};\n`);

// ---- the game's live map. Patches: the page hears each step as the stage plays it; the fight camera stands a fifth further back; a figure can wear a uniform; a machine can lose its backdrop.
const patch = { name: 'job-fight-patch', enforce: 'pre', resolveId: (id) => (/save\/save\.js$/.test(id) ? '\0nosave' : null), load: (id) => (id === '\0nosave' ? 'export const getPref = () => null, setPref = () => {};' : null), transform(code, id) {
  const swap = (a, b) => { if (code.split(a).length !== 2) throw new Error(`patch missed (${code.split(a).length - 1}): ${a}`); code = code.replace(a, () => b); };
  if (id.endsWith('/ui/fightstage.js')) swap('function run(s, cue, stage) {', 'function run(s, cue, stage) {\n    globalThis.BodyStep?.(s);');
  else if (id.endsWith('/ui/siteplan.js')) { swap('  if (w / h > ar) h = w / ar; else w = h * ar;', '  if (!close) { w *= 1.2; h *= 1.2; }\n  if (w / h > ar) h = w / ar; else w = h * ar;'); swap('sound: (id, o) => playSound(id,', 'sound: (id, o) => !globalThis.MapMute && playSound(id,'); }
  else if (id.endsWith('/ui/figure.js')) {
    swap('const f = faceOf(op);', 'const f = { ...faceOf(op), ...op.wear?.face };'); swap('const light = lightOf(op);', 'const light = op.wear?.light ?? lightOf(op);'); swap('const o = outfitOf(op);', 'const o = { ...outfitOf(op), ...op.wear?.clothes };');
    swap('tone(finishOf(op))', 'tone(op.wear?.plate ?? finishOf(op))'); swap('${hatOf(f, c)}', '${hatOf(f, c)}${op.wear?.hat ?? ""}'); swap("if (weapon?.type === 'rifle') torso +=", "torso += op.wear?.chest ?? '';\n  if (weapon?.type === 'rifle') torso +=");
  } else return null;
  return code;
} };
fs.writeFileSync(`${here}.entry.js`, `export { bindSitePlan } from '../../../src/ui/siteplan.js';\nexport { createSides } from '../../../src/ui/fightsides.js';\nexport { armSound } from '../../../src/ui/sound.js';\nexport { figure } from '../../../src/ui/figure.js';\nexport { gearArt } from '../../../src/ui/art.js';\nexport { machinePortrait, houndMapMarker } from '../../../src/ui/machineart.js';\n`);
await build({ root: here, configFile: false, logLevel: 'warn', plugins: [patch], build: { outDir: here, emptyOutDir: false, copyPublicDir: false, assetsInlineLimit: 1e8, lib: { entry: `${here}.entry.js`, name: 'GameMap', formats: ['iife'], fileName: () => 'stage.js' } } });
fs.unlinkSync(`${here}.entry.js`);

// ---- the game's styles for the map, the fight and the faces under it, nothing else
const css = postcss.parse(fs.readFileSync(`${repo}src/ui/styles.css`, 'utf8')); const keep = /\.(fs|sp|fsd)[-_]|\.fsd\b|\.watch__(strip|caption|floortag)|\.watch__map(::|\.fs)/, drop = /#app|\.bplan|\.watch:not/, used = new Set();
css.walkComments((c) => c.remove());
css.walkRules((r) => { if (r.parent?.type === 'atrule' && /keyframes/.test(r.parent.name)) return; if (r.selector.trim() === ':root') { r.walkDecls((d) => { if (!d.prop.startsWith('--')) d.remove(); }); return; } const s = r.selectors.filter((x) => keep.test(x) && !drop.test(x)); if (!s.length) r.remove(); else { r.selectors = s; r.walkDecls(/^animation/, (d) => d.value.split(/[\s,]+/).forEach((w) => used.add(w))); } });
css.walkAtRules((a) => { if (/keyframes/.test(a.name)) { if (!used.has(a.params)) a.remove(); } else if (a.name === 'font-face' || a.name === 'import' || (a.nodes && !a.nodes.length)) a.remove(); });
css.walkAtRules((a) => { if (a.nodes && !a.nodes.length) a.remove(); });
fs.writeFileSync(`${here}stage.css`, `/* Made by build.mjs from src/ui/styles.css; don't edit. */\n${css.toString().replace(/\n\s*\n+/g, '\n').replace(/^\s+/gm, '')}`);
