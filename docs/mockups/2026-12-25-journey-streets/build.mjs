// Builds index.html, the journey streets mockup (2026-12-25): a street drawn from shuffled sections, three trips through each of two districts.
// The runners are the game's (ui/figure.js on ui/roofrig.js); the far pictures are the ones it ships. Run: node docs/mockups/2026-12-25-journey-streets/build.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { createNewGame } from '../../../src/core/state.js';
import { figure } from '../../../src/ui/figure.js';
import { heldArt } from '../../../src/ui/roofduel.js';
import { SECTIONS, CLOSE } from './sections.js';
const { chromium } = createRequire('/')('playwright');
const here = new URL('.', import.meta.url), root = new URL('../../../', import.meta.url);
const read = (f, base = here) => fs.readFileSync(new URL(f, base), 'utf8');
const webp = (n) => `data:image/webp;base64,${fs.readFileSync(new URL(`src/ui/art/journey/${n}.webp`, root)).toString('base64')}`;
const svg = (w, h, s) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${s}</svg>`;
// each section as a picture, as the game would ship it
const b = await chromium.launch(); const p = await b.newPage(); await p.setViewportSize({ width: 750, height: 375 }); let bytes = 0;
const bake = async (s) => {
  await p.setContent(`<body style="margin:0;background:transparent;overflow:hidden">${svg(600, 300, s).replace('width="600" height="300"', 'width="750" height="375" style="display:block"')}`);
  const png = (await p.screenshot({ omitBackground: true })).toString('base64');
  const out = await p.evaluate(async (src) => { const im = new Image(); im.src = `data:image/png;base64,${src}`; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); return c.toDataURL('image/webp', 0.82); }, png);
  bytes += (out.length - 23) * 0.75; return out;
};
const crews = [1, 2, 3].map((n) => createNewGame({ seed: 40 + n, startCrew: 'fresh' }).crew.slice(0, 3));
const HELD = ['pistol', 'shotgun', 'assault'];
const DATA = { crews: crews.map((c, n) => c.map((o, i) => ({ svg: figure(o, { id: `c${n}${i}`, build: 'sd', style: 'cool' }), held: HELD[(i + n) % 3], art: heldArt(HELD[(i + n) % 3], o, null) }))), far: {}, floor: {}, now: {}, close: {}, sections: {} };
for (const d of ['oldTown', 'docks']) {
  DATA.far[d] = webp(`far-${d}`); DATA.floor[d] = webp(`floor-${d}`); DATA.now[d] = webp(`mid-${d}`);
  DATA.close[d] = CLOSE[d].map((s) => `data:image/svg+xml,${encodeURIComponent(svg(550, 200, `<g fill="#07070c" opacity=".92">${s}</g>`))}`);
  DATA.sections[d] = []; for (const s of SECTIONS[d]) DATA.sections[d].push({ id: s.id, name: s.name, src: await bake(s.draw()) });
}
await b.close();
const rig = read('src/ui/roofrig.js', root).replace(/^import .*$/gm, '').replace(/^export /gm, '');
fs.writeFileSync(new URL('index.html', here), read('page.html').replace('/*DATA*/', () => `const DATA=${JSON.stringify(DATA).replaceAll('</', '<\\/')};`).replace('/*RIG*/', () => rig).replace('/*SCENE*/', () => read('scene.js')));
console.log('16 sections', Math.round(bytes / 1024), 'KB; page', Math.round(fs.statSync(new URL('index.html', here)).size / 1024), 'KB');
