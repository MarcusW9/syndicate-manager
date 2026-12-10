// Bakes the district pictures to images (DESIGN.md, 2026-12-02: "set it up"; planned since 2026-11-29). Each picture is
// drawn once here, in Chromium with the game's fonts, and saved as WebP at two widths, so the game shows a small image
// instead of painting thousands of SVG shapes every time a screen opens (Night Market: about 300 ms to paint on a slow
// phone, about 45 ms to show baked).
//
//   node scripts/bake-art.mjs            writes src/ui/art/baked/<key>-860.webp, <key>-1600.webp and <key>.json (the alt text)
//
// It bakes the hall's rooms too (ui/roomScenes.js, 2026-12-09): one image a kind of room, room-<key>.webp at 720 wide
// (a slot is at most about 360 CSS pixels wide, so that is sharp on a phone's 2x screen), and room-<key>.json; and each
// hall's compound from above (ui/compoundScenes.js), compound-<district>.webp at 1080 wide.
//
// The output is not committed (.gitignore): CI and the deploy run this before `vite build`, so the images always match
// the code. Without it (a plain `npm run build`, `npm run dev`, the tests) the game draws the SVG as before
// (ui/districtArt.js picks whichever it has). Needs Playwright's Chromium and a CJK font (the workflows install both).

import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { sceneSvg as districtArt } from '../src/ui/districtScenes.js';
import { MAP_DISTRICTS } from '../src/ui/citymap.js';
import { ROOM_KEYS, roomScene, roomAlt } from '../src/ui/roomScenes.js';
import { COMPOUND_KEYS, compoundScene, compoundAlt } from '../src/ui/compoundScenes.js';

const repo = resolve(new URL('..', import.meta.url).pathname);
const out = join(repo, 'src', 'ui', 'art', 'baked');
const WIDTHS = [860, 1600];
const QUALITY = 0.86;
const ROOM_WIDTH = 720;
const COMPOUND_WIDTH = 1080; // the plan is at most about 540 CSS pixels wide on the hall page

mkdirSync(out, { recursive: true });
const font = (w) => join(repo, 'node_modules', '@fontsource', 'rajdhani', 'files', `rajdhani-latin-${w}-normal.woff2`);
const faces = [500, 600, 700].filter((w) => existsSync(font(w))).map((w) => `@font-face{font-family:Rajdhani;font-weight:${w};src:url(file://${font(w)}) format('woff2')}`).join('');
const css = `${faces}body{margin:0;background:#0d1016}svg{display:block;width:100%;height:auto}.da-stencil{font:700 6.5px Rajdhani,sans-serif;letter-spacing:.12em;fill:#e9e2cf;opacity:.85}.da-neon{font-family:'Noto Sans CJK TC','Noto Sans TC','WenQuanYi Zen Hei',sans-serif;font-weight:700}`;

const browser = await chromium.launch();
let baked = 0;
try {
  /** One picture at one width: drawn in Chromium, the PNG turned to WebP in the page (no image library needed). */
  const bake = async (svg, w, file) => {
    const page = await browser.newPage({ viewport: { width: w, height: 100 } });
    const html = join(tmpdir(), `bake-${file}.html`);
    writeFileSync(html, `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div id="art">${svg}</div></body></html>`);
    await page.goto(`file://${html}`);
    await page.evaluate(() => document.fonts.ready);
    const png = await (await page.$('#art')).screenshot({ type: 'png' });
    const webp = await page.evaluate(async ({ b64, q }) => {
      const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode();
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      c.getContext('2d').drawImage(img, 0, 0);
      return c.toDataURL('image/webp', q).split(',')[1];
    }, { b64: png.toString('base64'), q: QUALITY });
    writeFileSync(join(out, file), Buffer.from(webp, 'base64'));
    await page.close();
    return Math.round(readFileSync(join(out, file)).length / 1024);
  };
  for (const key of MAP_DISTRICTS) {
    const svg = districtArt(key);
    if (!svg) continue;
    const alt = (svg.match(/aria-label="([^"]*)"/) || [])[1] || '';
    const kb = [];
    for (const w of WIDTHS) kb.push(`${await bake(svg, w, `${key}-${w}.webp`)} KB`);
    writeFileSync(join(out, `${key}.json`), JSON.stringify({ alt }));
    baked++;
    console.log(`${key}: ${kb.join(', ')}`);
  }
  for (const key of COMPOUND_KEYS) {
    const kb = await bake(compoundScene(key), COMPOUND_WIDTH, `compound-${key}.webp`);
    writeFileSync(join(out, `compound-${key}.json`), JSON.stringify({ alt: compoundAlt(key) }));
    baked++;
    console.log(`compound ${key}: ${kb} KB`);
  }
  for (const key of ROOM_KEYS) {
    const kb = await bake(roomScene(key), ROOM_WIDTH, `room-${key}.webp`);
    writeFileSync(join(out, `room-${key}.json`), JSON.stringify({ alt: roomAlt(key) }));
    baked++;
    console.log(`room ${key}: ${kb} KB`);
  }
} finally {
  await browser.close();
}
console.log(`${baked} pictures baked to ${out}`);
