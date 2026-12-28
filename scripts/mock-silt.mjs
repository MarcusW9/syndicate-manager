// The Silt on the tilted map, for the owner to look at (2026-12-27).  node scripts/mock-silt.mjs <dir>
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { allSites } from '../src/data/sites.js';
import { tiltStreet } from '../src/ui/tiltStreet.js';
const { chromium } = createRequire(import.meta.url)('playwright'), out = process.argv[2]; mkdirSync(out, { recursive: true });
const A = 'tide-steps+boat-repairs+pump-house', MAPS = [[A, 'plain', 1], [A, 'plain', 2], [A, 'plain', 5], [A, 'night', 4], ['bridge-foot+stilt-homes+high-water-kitchen', 'plain', 3], ['mud-road+battery-stacks+survey-pad', 'plain', 6]]; // the first four are one layout, dressed for four jobs
const map = ([v, mood, dress]) => { const m = tiltStreet({ ...allSites().find((a) => a.key === 'silt' && a.variant === v).site, dress }, { mood }); console.log(v, mood, m.ground.length + m.things.reduce((n, k) => n + k.svg.length, 0)); return `<div><svg class="siteplan tilt" viewBox="${m.box.join(' ')}">${m.ground}${m.things.map((k) => k.svg).join('')}${m.labels.map((l) => `<text x="${l.x}" y="${l.y}" class="l">${l.text}</text>`).join('')}${m.over ?? ''}</svg><p>${v.replaceAll('+', ', ').replaceAll('-', ' ')}${mood === 'plain' ? '' : `, ${mood}`} (job ${dress})</p></div>`; };
const css = `${readFileSync('src/ui/styles.css', 'utf8')} body{margin:0;padding:12px;background:#0b0d11;color:#cfd6e2;font:15px sans-serif;overflow:visible} body::before,body::after{display:none!important} p{margin:4px 0 10px} .mm{display:grid;grid-template-columns:1fr 1fr;gap:12px} svg{display:block;width:100%;height:auto!important;opacity:1!important;aspect-ratio:360/324;max-height:none!important;min-height:0!important;overflow:hidden!important;border-radius:4px} .l{font:600 7px sans-serif;fill:#e8edf6;stroke:#05070a;stroke-width:2;paint-order:stroke}`;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1300, height: 900 }, deviceScaleFactor: 2 });
await p.setContent(`<style>${css}</style><div class="mm">${MAPS.map(map).join('')}</div>`); await p.waitForTimeout(300); await p.screenshot({ path: `${out}/maps.png`, fullPage: true }); await b.close();
