// Draws the underhull's pictures into pics/. Run from the root: node docs/mockups/2027-01-02-underhull/source/bake.mjs
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pictures } from './art.mjs';
const { chromium } = createRequire('/')('playwright'), OUT = new URL('./pics/', import.meta.url).pathname, jobs = pictures(), b = await chromium.launch(); let bytes = 0; const n = jobs.length;
await Promise.all([0, 1, 2, 3].map(async () => {
  const p = await b.newPage({ viewport: { width: 480, height: 420 }, deviceScaleFactor: 1.4 });
  while (jobs.length) {
    const [id, w, h, s] = jobs.shift();
    await p.setContent(`<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block">${s}</svg>`);
    const png = (await p.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } })).toString('base64');
    const webp = await p.evaluate(async (src) => { const im = new Image(); im.src = `data:image/png;base64,${src}`; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); return c.toDataURL('image/webp', 0.8); }, png);
    const f = Buffer.from(webp.split(',')[1], 'base64'); bytes += f.length; writeFileSync(`${OUT}${id}.webp`, f);
  }
}));
await b.close(); console.log(n, 'pictures', Math.round(bytes / 1024), 'KB');
// What the scene needs to know of each room, without its drawing.
const { ROOMS } = await import('./art.mjs');
writeFileSync(new URL('./rooms.js', import.meta.url).pathname, `// Written by bake.mjs: which rooms have a lamp, and where people stand in them [x, facing].\nexport const ROOMS = ${JSON.stringify(Object.fromEntries(Object.entries(ROOMS).map(([n, l]) => [n, l.map(({ id, lamp, who }) => ({ id, lamp: !!lamp, who }))])))};\n`);
