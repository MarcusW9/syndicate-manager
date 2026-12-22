// Builds the 3v3 mockup's made parts (2026-12-22): stage.js (the game's own ui/fightstage.js, sound and words, with the three small patches
// below), stage.css (the game's rules for the map and the fight), cast.js (six runners and the crowd) and roof-top.webp (the roof from above).
// Run from anywhere: NODE_PATH=$(npm root -g) node docs/mockups/2026-12-22-rooftop-3v3/build.mjs (needs Playwright and npm ci).
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import postcss from 'postcss';
import { figure } from '../../../src/ui/figure.js';
import { portrait, gearArt, lightOf, faceOf } from '../../../src/ui/art.js';
import './plan.js';
const here = fileURLToPath(new URL('.', import.meta.url)), repo = fileURLToPath(new URL('../../..', import.meta.url));
const { chromium } = createRequire('/')('playwright');
const { MAP } = globalThis.Rooftop3;

// ---- the cast
const op = (id, name, handle, o = {}) => ({ id, name, handle, role: 'combat', traits: [], stats: {}, gear: {}, age: 27, condition: { injury: 'healthy', fatigue: 0, morale: 70, neuralLoad: 0, burnout: 0 }, ...o });
let monk = null;
for (let i = 0; i < 4000 && !monk; i++) { const m = op(`mk${i}`, 'Suen Kai-ming', 'Incense', { background: 'monk' }); if (faceOf(m).monk === 'shaolin' && lightOf(m) === '#3de8d8') monk = m; }
const six = { incense: monk, bluebird: op('rt5', 'Imani Okafor', 'Bluebird'), cherry: op('rt15', 'A B', 'Cherry Bomb'), 'e:1': op('mk9', 'A B', 'Drizzle', { background: 'monk' }), 'e:2': op('rt45', 'A B', 'Low Tide'), 'e:3': op('rt47', 'A B', 'Saffron') };
const uniq = (svg, p) => { const ids = [...new Set([...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]))]; for (const id of ids) svg = svg.replaceAll(`id="${id}"`, `id="${p}${id}"`).replaceAll(`url(#${id})`, `url(#${p}${id})`).replaceAll(`href="#${id}"`, `href="#${p}${id}"`); return svg; };
const inner = (s) => s.slice(s.indexOf('>') + 1, s.lastIndexOf('</svg>'));
const runners = {}; let n = 0;
for (const [id, o] of Object.entries(six)) { n++; runners[id] = { handle: o.handle, light: lightOf(o), face: uniq(portrait(o, { size: 64 }), `h${n}`), token: uniq(portrait(o, { size: 13 }), `t${n}`), fig: figure(o, { id: `f${n}`, build: 'sd', style: 'cool' }) }; }
const watch = [0, 24, 12, 25, 36, 10, 37, 46, 7, 42, 41, 20].map((i, k) => figure(op(`rt${i}`, 'A B', 'x'), { id: `w${k}`, build: 'sd', style: 'cool' }));
fs.writeFileSync(`${here}cast.js`, `// Made by build.mjs from the game's own art; don't edit.\nwindow.CAST3 = ${JSON.stringify({ runners, watch, guns: { shotgun: inner(gearArt({ type: 'shotgun' }, { carrier: six.bluebird, bare: true })), rifle: inner(gearArt({ type: 'assault' }, { carrier: six.cherry, bare: true })) } })};\n`);

// ---- the game's stage. Patches: rivals wear a runner's face; both sides can carry a status and a knock-out's cross; the parts are handed out.
const patch = { name: 'rooftop-patch', enforce: 'pre', resolveId: (id) => (/save\/save\.js$/.test(id) ? '\0nosave' : null), load: (id) => (id === '\0nosave' ? 'export const getPref = () => null, setPref = () => {};' : null), transform(code, id) {
  if (!id.endsWith('/ui/fightstage.js')) return null;
  const swap = (a, b, all) => { if (!code.includes(a)) throw new Error(`patch missed: ${a}`); code = all ? code.replaceAll(a, b) : code.replace(a, b); };
  swap('foeFace(seed, u, r * 2, { map: true })', '(u.face ?? foeFace(seed, u, r * 2, { map: true }))');
  swap('const g = foes.get(id);', 'const g = host(id);', true);
  swap("if (g.classList.contains('fs-foe')) {", 'if (true) {');
  swap('if (foe) knockout(b);', 'knockout(b);');
  swap("  return {\n    /** Play an event's cue", "  return {\n    run, put, host, pips, statuses, sparks, flash, float, gone, node, body, startAmbient, stopAmbient, cinema, unspot,\n    /** Play an event's cue");
  return code;
} };
fs.writeFileSync(`${here}.entry.js`, `export { createStage } from '../../../src/ui/fightstage.js';\nexport { stepSounds, playSound, armSound } from '../../../src/ui/sound.js';\n`);
await build({ root: here, configFile: false, logLevel: 'warn', plugins: [patch], build: { outDir: here, emptyOutDir: false, copyPublicDir: false, assetsInlineLimit: 1e8, lib: { entry: `${here}.entry.js`, name: 'GameStage', formats: ['iife'], fileName: () => 'stage.js' } } });
fs.unlinkSync(`${here}.entry.js`);

// ---- the game's styles for the map and the fight, nothing else
const css = postcss.parse(fs.readFileSync(`${repo}src/ui/styles.css`, 'utf8')); const keep = /\.(fs|sp)-/, used = new Set();
css.walkComments((c) => c.remove());
css.walkRules((r) => { if (r.parent?.type === 'atrule' && /keyframes/.test(r.parent.name)) return; if (r.selector.trim() === ':root') { r.walkDecls((d) => { if (!d.prop.startsWith('--')) d.remove(); }); return; } const s = r.selectors.filter((x) => keep.test(x)); if (!s.length) r.remove(); else { r.selectors = s; r.walkDecls(/^animation/, (d) => d.value.split(/[\s,]+/).forEach((w) => used.add(w))); } });
css.walkAtRules((a) => { if (/keyframes/.test(a.name)) { if (!used.has(a.params)) a.remove(); } else if (a.name === 'font-face' || a.name === 'import' || (a.nodes && !a.nodes.length)) a.remove(); });
css.walkAtRules((a) => { if (a.nodes && !a.nodes.length) a.remove(); });
fs.writeFileSync(`${here}stage.css`, `/* Made by build.mjs from src/ui/styles.css; don't edit. */\n${css.toString().replace(/\n\s*\n+/g, '\n').replace(/^\s+/gm, '')}`);

// ---- the roof from above
let seed = 5; const R = (a = 1, b = 0) => { seed = (seed * 16807) % 2147483647; return b + (seed / 2147483647) * (a - b); };
const pick = (a) => a[Math.floor(R() * a.length)];
const box = (x, y, w, h, top, side, lift = 6) => `<path d="M${x} ${y + h}l${lift * 1.3} ${lift * 1.5}h${w}v${-h}l${-lift * 1.3} ${-lift * 1.5}z" fill="#0a0c24" opacity=".5"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${side}"/><rect x="${x}" y="${y}" width="${w}" height="${h - 3.4}" fill="${top}"/><path d="M${x} ${y}h${w}v1H${x}z" fill="#fff" opacity=".28"/>`;
const fan = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1a1d42"/>${[0, 72, 144, 216, 288].map((a) => `<path d="M0 0Q${r * 0.3} ${-r * 0.6} ${r * 0.1} ${-r * 0.88}Q${r * 0.7} ${-r * 0.6} 0 0" transform="translate(${x} ${y}) rotate(${a})" fill="#6a70a6"/>`).join('')}<circle cx="${x}" cy="${y}" r="${r * 0.2}" fill="#c0c5ea"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#9aa0cc" stroke-width=".7"/>`;
const draw = { ac: ([x, y, w, h]) => box(x, y, w, h, '#6d73a8', '#3f4478') + fan(x + 7.5, y + h / 2 - 1.6, 5.4) + fan(x + 20.5, y + h / 2 - 1.6, 5.4),
  crate: ([x, y, w, h]) => box(x, y, w, h, '#c4643c', '#7c3630') + `<path d="M${x + 1.5} ${y + 2}h${w - 3}v${h - 7}h${-(w - 3)}z M${x + w / 2} ${y + 2}v${h - 7}M${x + 1.5} ${y + h / 2 - 1.5}h${w - 3}" fill="none" stroke="#8a4030" stroke-width="1"/><path d="M${x + 1.5} ${y + 1.6}h${w - 3}" stroke="#f0a070" stroke-width=".7"/>`,
  sky: ([x, y, w, h]) => `<rect x="${x - 8}" y="${y - 8}" width="${w + 16}" height="${h + 16}" fill="#ffc46b" opacity=".45" filter="url(#b9)"/>${box(x, y, w, h, '#ffd98a', '#a5683f', 3)}<path d="M${x + 1} ${y + 1}h${w - 2}v${h - 5}h${-(w - 2)}z" fill="#ffe7b0"/>${[1, 2, 3].map((i) => `<path d="M${x + (w * i) / 4} ${y}v${h - 3}" stroke="#7a4a50" stroke-width="1.3"/>`).join('')}<path d="M${x} ${y + h / 2 - 1.6}h${w}" stroke="#7a4a50" stroke-width="1.3"/><path d="M${x + 13} ${y + 2}l-9 19M${x + 33} ${y + 2}l-9 19" stroke="#fff" stroke-width="2.4" opacity=".5"/>`,
  pipes: ([x, y, w, h]) => box(x, y, w, h, '#2f8f8c', '#1a5560') + `<path d="M${x} ${y + 2.4}h${w}M${x} ${y + 5.4}h${w}" stroke="#7fe0d6" stroke-width=".8"/><path d="M${x + 6} ${y}v${h - 3}M${x + w - 6} ${y}v${h - 3}" stroke="#14434e" stroke-width="2"/>`,
  tank: ([x, y, w, h]) => { const cx = x + w / 2, cy = y + 7; return `<ellipse cx="${cx + 9}" cy="${cy + 11}" rx="17" ry="15" fill="#0a0c24" opacity=".5"/><circle cx="${cx}" cy="${cy + 2}" r="15.4" fill="#3f4478"/><circle cx="${cx}" cy="${cy - 1}" r="15" fill="#8388bb"/><circle cx="${cx}" cy="${cy - 1}" r="11" fill="none" stroke="#5c619a" stroke-width="1"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="13" font-weight="700" font-family="WenQuanYi Zen Hei" fill="#e4e7ff">水</text>`; } };
const cars = (d, horiz) => { let s = ''; for (let i = 0; i < 16; i++) { const p = R(d[1], d[0]), l = R(9, 4), c = pick(['#ffe2a0', '#fff0cc', '#ff5a4a', '#ff7a5a']); const q = d[2] + (c.startsWith('#ff5') || c.startsWith('#ff7') ? 3.4 : -3.4); s += horiz ? `<rect x="${p}" y="${q}" width="${l}" height="1.7" fill="${c}"/>` : `<rect x="${q}" y="${p}" width="1.7" height="${l}" fill="${c}"/>`; } return s; };
const roofs = () => { let s = ''; for (const [x, y, w, h] of [[-60, -60, 70, 90], [-60, 44, 66, 90], [-60, 148, 70, 130], [22, -60, 84, 58], [118, -60, 90, 54], [220, -60, 130, 60], [292, 14, 70, 96], [296, 124, 70, 80], [290, 216, 80, 90], [24, 252, 90, 60], [126, 256, 74, 60], [210, 250, 70, 60]]) { s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${pick(['#191c42', '#1d1f49', '#22204c'])}"/><path d="M${x} ${y}h${w}v1.4H${x}z" fill="#4d4a86"/>`; for (let i = 0; i < 5; i++) s += `<rect x="${x + R(w - 14, 4)}" y="${y + R(h - 12, 5)}" width="${R(12, 5)}" height="${R(9, 4)}" fill="${pick(['#2b2d60', '#343069', '#12152f', '#ffc46b', '#3de8d8', '#ff5f8f'])}" opacity="${R(0.9, 0.45)}"/>`; } return s; };
const neon = (x, y, w, h, c) => `<rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" fill="${c}" opacity=".5" filter="url(#b9)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0c0e24" stroke="${c}" stroke-width="1.2"/>`;
const [ix, iy, ax, ay] = MAP.in; const X = ix - 14, Y = iy - 14, WW = ax - ix + 28, HH = ay - iy + 28;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1680" viewBox="-10 -15 320 280"><defs><filter id="b9" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="7"/></filter><filter id="b2"><feGaussianBlur stdDeviation="1"/></filter><filter id="b20" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="16"/></filter>
<linearGradient id="fl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4b4e80"/><stop offset=".6" stop-color="#3c3f6b"/><stop offset="1" stop-color="#2f3158"/></linearGradient></defs>
<rect x="-60" y="-60" width="440" height="400" fill="#0b0e28"/><g filter="url(#b2)">${roofs()}${cars([-20, 320, 11], true)}${cars([-20, 320, 243], true)}${cars([0, 260, 14], false)}${cars([0, 260, 285], false)}</g>
<rect x="${X + 9}" y="${Y + 11}" width="${WW}" height="${HH}" fill="#04061a" opacity=".7" filter="url(#b2)"/>
<rect x="${X}" y="${Y}" width="${WW}" height="${HH}" fill="#8b86ba"/><path d="M${X} ${Y}h${WW}v2H${X}z" fill="#ffc7a8"/><rect x="${X + 6}" y="${Y + 6}" width="${WW - 12}" height="${HH - 12}" fill="#1c1f46"/><rect x="${X + 6}" y="${Y + 9}" width="${WW - 12}" height="${HH - 15}" fill="url(#fl)"/>
${Array.from({ length: 9 }, (_, i) => `<path d="M${X + 6 + (i + 1) * 23.6} ${Y + 9}V${Y + HH - 6}" stroke="#23264c" stroke-width=".8" opacity=".7"/>`).join('')}${Array.from({ length: 7 }, (_, i) => `<path d="M${X + 6} ${Y + 10 + (i + 1) * 23}H${X + WW - 6}" stroke="#23264c" stroke-width=".8" opacity=".7"/>`).join('')}
<ellipse cx="150" cy="122" rx="92" ry="66" fill="#ffb27a" opacity=".2" filter="url(#b20)"/><ellipse cx="66" cy="70" rx="40" ry="34" fill="#3de8d8" opacity=".2" filter="url(#b20)"/><ellipse cx="236" cy="186" rx="46" ry="36" fill="#ff4f86" opacity=".26" filter="url(#b20)"/>
${[[112, 172, 14, 5], [186, 100, 12, 5], [66, 146, 10, 4], [238, 146, 11, 4]].map(([x, y, w, h]) => `<path d="M${x - w} ${y}C${x - w} ${y - h} ${x} ${y - h * 1.3} ${x + w * 0.6} ${y - h * 0.7}S${x + w} ${y + h} ${x} ${y + h * 0.8}S${x - w} ${y + h * 0.6} ${x - w} ${y}Z" fill="#23275a"/><path d="M${x - w * 0.6} ${y - h * 0.2}q${w * 0.5} ${-h * 0.5} ${w} ${-h * 0.2}" stroke="#7de8e0" stroke-width=".8" fill="none" opacity=".7"/>`).join('')}
${[[-1, 0], [1, 0]].map(([s]) => `<path d="M${150 + s * 62} 60A92 66 0 0 ${s > 0 ? 1 : 0} ${150 + s * 62} 184" fill="none" stroke="#e8e6f6" stroke-width="1.8" opacity=".45" stroke-dasharray="17 2.4"/>`).join('')}
${neon(28, 214, 60, 7, '#3de8d8')}${neon(216, 30, 56, 7, '#ff4f86')}
${MAP.solid.map(({ k, b }) => draw[k](b)).join('')}
${[[34, 36, 266, 96], [266, 40, 34, 178]].map(([x0, y0, x1, y1]) => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + 16; let s = `<path d="M${x0} ${y0}Q${mx} ${my} ${x1} ${y1}" fill="none" stroke="#12142e" stroke-width=".8" opacity=".8"/>`; for (let i = 1; i < 18; i++) { const t = i / 18, q = 1 - t, x = q * q * x0 + 2 * q * t * mx + t * t * x1, y = q * q * y0 + 2 * q * t * my + t * t * y1, c = ['#ffd98a', '#ff7f9c', '#7fe8de'][i % 3]; s += `<circle cx="${x}" cy="${y}" r="3.4" fill="${c}" opacity=".22"/><circle cx="${x}" cy="${y}" r="1.2" fill="${c}"/>`; } return s; }).join('')}
</svg>`;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1680 } }); await p.setContent(`<body style="margin:0">${svg}`);
const png = (await p.screenshot()).toString('base64'); const q = await b.newPage();
const webp = await q.evaluate(async (d) => { const i = new Image(); i.src = `data:image/png;base64,${d}`; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', 0.86).split(',')[1]; }, png);
fs.writeFileSync(`${here}roof-top.webp`, Buffer.from(webp, 'base64')); if (process.argv[2]) fs.writeFileSync(process.argv[2], Buffer.from(png, 'base64')); await b.close();
for (const f of ['city.webp', 'roof.webp']) fs.copyFileSync(`${here}../2026-12-22-rooftop/${f}`, `${here}${f === 'roof.webp' ? 'side-roof.webp' : 'side-city.webp'}`);
