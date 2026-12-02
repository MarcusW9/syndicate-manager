// Draws part of a scene large, to check detail (a horse, a neon join, a figure).
// node docs/mockups/2026-12-02-basin-atmosphere/crop.mjs <module> <export> <out.png> <x> <y> <w> <h> <scale>
// e.g. ... crop.mjs src/ui/basinArt.js basinScene /tmp/horses.png 380 250 220 90 5   (x y w h in the scene's own units)
import { createRequire } from 'node:module'; import path from 'node:path';
const { chromium } = createRequire(process.cwd() + '/')('playwright');
const [mod, fn, out, x, y, w, h, scale] = process.argv.slice(2);
const svg = (await import(path.resolve(mod)))[fn]().replace(/viewBox="[^"]+"/, `viewBox="${x} ${y} ${w} ${h}"`);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: Math.round(w * scale), height: Math.round(h * scale) } });
await p.setContent(`<html><body style="margin:0"><style>svg{display:block;width:100%;height:auto}.da-neon{font-family:'Noto Sans CJK TC','WenQuanYi Zen Hei',sans-serif;font-weight:700}</style>${svg}</body></html>`);
await p.screenshot({ path: out }); await b.close();
