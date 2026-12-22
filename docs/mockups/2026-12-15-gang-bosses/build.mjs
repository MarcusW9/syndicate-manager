// Mockup (2026-12-15): the two gang bosses of a big raid and the Silver Fan's own raiders, drawn the way the faction portraits are
// (ui/foeart.js, ART.md "Faction portraits"): the crew's face underneath, the side's clothes on top, one city light from the right.
// Owner: "Yes please for 2 mockup and show me" (the Red Pole and the White Paper Fan); "3 yes" (Silver Fan collectors of their own).
// Not canon yet: the ranks go through add-lore once the owner is happy with them.
//
//   node docs/mockups/2026-12-15-gang-bosses/build.mjs   (writes index.html, sheet.png and sheet-phone.png beside this file)
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { portrait, mix, hash } from '../../../src/ui/art.js';
import { foePortrait } from '../../../src/ui/foeart.js';

const here = new URL('.', import.meta.url).pathname;
const SHADOW = '#1b2340';
const SHOULDERS = 'M6 64 C8 52 18 47 32 47 C46 47 56 52 58 64 Z';
const lit = (base, c, t = 0.38) => mix(base, c.light, t);
const glow = (d, colour, w) => `<path d="${d}" stroke="${colour}" stroke-width="${w * 3}" fill="none" opacity="0.22" stroke-linecap="round"/><path d="${d}" stroke="${colour}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const torso = (base, c, id) => `<path d="${SHOULDERS}" fill="${base}"/>
  <g clip-path="url(#${id}s)"><path d="M64 44 L40 47 L46 64 L64 64 Z" fill="${lit(base, c)}"/><path d="M0 50 L22 47 L16 64 L0 64 Z" fill="${mix(base, SHADOW, 0.35)}"/></g>`;
const plain = (f) => ({ ...f, monk: null, headwear: null, mask: null });
const GOLD = '#f2b544', LANTERN = '#e0303e', SILVER = '#c9d2dc';

// --- The Red Pole (紅棍), the Red Lanterns' fighter. The enforcer's red and gold, worn heavier: a red silk jacket with black frog
// buttons and a high collar, a dragon inked up the neck, the hilt of a broad blade (a dao, its grip wrapped in red cord) over the left
// shoulder, and a gold lantern pin. Scarred, shaved at the sides, no shades: he wants to be seen.
const RED = '#7a1420';
const redPole = {
  face: (f) => ({ ...plain(f), hair: ['buzz', 'undercut', 'bald'][hash(`${f.skin}|${f.hair}|rp`) % 3], marking: 'tattoo', stubble: true, glasses: false, splitDye: null }),
  body: (f, c, id) => `${torso(RED, c, id)}
    <path d="M30.6 47 L32 64 H33.4 L34.8 47 Z" fill="${mix(RED, '#000', 0.45)}"/>
    ${[50.4, 54.2, 58].map((y) => `<path d="M28.8 ${y} H36.6" stroke="#0b0c10" stroke-width="0.9" stroke-linecap="round"/><circle cx="28.8" cy="${y}" r="0.55" fill="#0b0c10"/><circle cx="36.6" cy="${y}" r="0.55" fill="#0b0c10"/>`).join('')}
    <path d="M41 48 Q45.6 49.6 49 53.4" stroke="${lit(RED, c, 0.65)}" stroke-width="0.6" fill="none" opacity="0.85"/>
    <path d="M14 52.6 Q18.6 49.2 24 48" stroke="${mix(RED, '#e8c27a', 0.35)}" stroke-width="0.35" fill="none" opacity="0.6"/>
    <g transform="translate(15.4 39) rotate(-22)">
      <rect x="-1.15" y="0" width="2.3" height="9.6" rx="0.5" fill="#1a1012"/>
      ${[1.2, 3, 4.8, 6.6, 8.4].map((y) => `<path d="M-1.15 ${y} L1.15 ${y + 1.1}" stroke="${LANTERN}" stroke-width="0.75"/>`).join('')}
      <path d="M-2.6 9.6 H2.6 L2.2 11 H-2.2 Z" fill="${GOLD}"/><path d="M-2.6 9.6 H2.6" stroke="#fff3c4" stroke-width="0.25"/>
      <circle cy="-0.9" r="1.1" fill="${GOLD}"/><path d="M0 -2 Q1.6 -4 0.4 -6" stroke="${LANTERN}" stroke-width="0.5" fill="none"/>
    </g>
    <g transform="translate(43.4 51.4)"><path d="M0 -1.3 Q1.3 -1.3 1.3 0 Q1.3 1.4 0 1.4 Q-1.3 1.4 -1.3 0 Q-1.3 -1.3 0 -1.3 Z" fill="${LANTERN}"/><path d="M-0.5 -1.8 h1 M-0.5 1.9 h1" stroke="${GOLD}" stroke-width="0.45"/><circle r="2.6" fill="#ff3d5f" opacity="0.2"/></g>`,
  // The mandarin collar standing open, and the dragon's coils climbing out of it up the shadow side of the neck.
  collar: (f, c) => `<path d="M25.6 44 L27.8 47.6 L24.6 50 L22.4 47.2 Z" fill="${mix(RED, SHADOW, 0.25)}"/>
    <path d="M38.4 44 L36.2 47.6 L39.4 50 L41.6 47.2 Z" fill="${lit(RED, c, 0.45)}"/>
    <path d="M38.4 44 L36.2 47.6" stroke="${GOLD}" stroke-width="0.35"/><path d="M25.6 44 L27.8 47.6" stroke="${mix(GOLD, SHADOW, 0.4)}" stroke-width="0.35"/>
    <path d="M28.6 47.4 C27.4 44.6 30.2 43.4 29 40.6 C28.2 38.8 29.8 37.8 29.4 36.4" stroke="#1d4a5a" stroke-width="0.9" fill="none" opacity="0.85"/>
    <path d="M28.6 47.4 C27.4 44.6 30.2 43.4 29 40.6" stroke="${mix('#1d4a5a', '#ff3d5f', 0.4)}" stroke-width="0.3" fill="none" stroke-dasharray="0.5 0.6"/>
    <path d="M29.4 36.4 l-0.9 -0.7 M29.4 36.4 l0.8 -0.9" stroke="#1d4a5a" stroke-width="0.5"/>`,
  head: (f, c, id, g, a) => {
    const ey = a?.eyeY ?? 29, gap = a?.eyeGap ?? 4.6;
    // A scar through the shadow-side brow, and a red cord tied round the head.
    return `<path d="M${32 - gap - 2.4} ${ey - 5.4} L${32 - gap + 1.2} ${ey + 2.6}" stroke="${mix('#c48a7a', SHADOW, 0.2)}" stroke-width="0.6" opacity="0.85"/>
      <path d="M${32 - g.w - 0.6} 20.6 Q32 18.2 ${32 + g.w + 0.6} 20.6" stroke="${LANTERN}" stroke-width="0.9" fill="none"/>
      <path d="M${32 + g.w + 0.2} 20.4 l2 2.6 M${32 + g.w + 0.2} 20.4 l2.6 1.2" stroke="${LANTERN}" stroke-width="0.6"/>`;
  },
};

// --- The White Paper Fan (白紙扇), the Silver Fan Circle's strategist. A pale silver changshan with a high collar and knotted buttons,
// round wire glasses with a ledger running on the lit lens, and a folded paper fan held up at the chest, its silver ribs catching the
// light. Neat hair, no tattoo: the books are his weapon.
const PALE = '#d9dde3';
const whiteFan = {
  face: (f) => ({ ...plain(f), marking: 'none', stubble: false, glasses: false, splitDye: null, chrome: null, circuit: null, hair: ['short', 'slick', 'side'].includes(f.hair) ? f.hair : 'slick' }),
  body: (f, c, id) => `${torso(PALE, c, id)}
    <path d="M32.6 47.4 C36 50 38.2 52.6 39.6 56" stroke="${mix(PALE, SHADOW, 0.35)}" stroke-width="0.4" fill="none"/>
    ${[[35.4, 50.4], [37.6, 53.2]].map(([x, y]) => `<path d="M${x - 1.2} ${y} h2.4" stroke="#5c6470" stroke-width="0.5"/><circle cx="${x - 1.4}" cy="${y}" r="0.45" fill="#5c6470"/>`).join('')}
    <g transform="translate(24.4 50.6) rotate(-14)">
      <path d="M-1.6 7 L-5.6 -4.4 Q0 -7 5.6 -4.4 L1.6 7 Z" fill="#f4f1ea"/>
      ${[-4, -2, 0, 2, 4].map((x) => `<path d="M0 7 L${x * 1.3} -5.2" stroke="${mix(SILVER, c.light, 0.3)}" stroke-width="0.32"/>`).join('')}
      <path d="M-5.6 -4.4 Q0 -7 5.6 -4.4" stroke="${lit(SILVER, c, 0.5)}" stroke-width="0.45" fill="none"/>
      <path d="M-1.2 -1.6 Q0 -2.6 1.2 -1.6 M-0.6 0.4 h1.2" stroke="#2b2f38" stroke-width="0.35" fill="none" opacity="0.7"/>
      <circle cy="7" r="0.8" fill="${SILVER}"/>
    </g>
    <g transform="translate(43.6 51)"><path d="M0 1.6 L-1.8 -1.2 Q0 -2.2 1.8 -1.2 Z" fill="${SILVER}"/><path d="M0 1.6 L0 -1.8 M0 1.6 L-1 -1.6 M0 1.6 L1 -1.6" stroke="#8a95a3" stroke-width="0.2"/><circle cx="0" cy="-0.4" r="2.6" fill="${c.light}" opacity="0.15"/></g>`,
  collar: (f, c) => `<path d="M26.4 42.6 H37.6 L37.4 46.6 Q32 48.4 26.6 46.6 Z" fill="${mix(PALE, SHADOW, 0.12)}"/>
    <path d="M32 42.6 H37.6 L37.4 46.6 Q34.6 47.6 32 47.6 Z" fill="${lit(PALE, c, 0.3)}"/>
    <path d="M26.4 42.6 H37.6" stroke="${SILVER}" stroke-width="0.4"/>`,
  head: (f, c, id, g, a) => {
    const ey = a?.eyeY ?? 29, gap = a?.eyeGap ?? 4.6;
    const rim = (x) => `<circle cx="${x}" cy="${ey}" r="2.9" fill="none" stroke="#b9c2cc" stroke-width="0.45"/>`;
    return `${rim(32 - gap)}${rim(32 + gap)}<path d="M${32 - gap + 2.9} ${ey} Q32 ${ey - 1} ${32 + gap - 2.9} ${ey}" stroke="#b9c2cc" stroke-width="0.4" fill="none"/>
      <path d="M${32 - gap - 2.9} ${ey - 0.4} L${32 - g.w} ${ey - 1}" stroke="#b9c2cc" stroke-width="0.4"/><path d="M${32 + gap + 2.9} ${ey - 0.4} L${32 + g.w} ${ey - 1}" stroke="#b9c2cc" stroke-width="0.4"/>
      <circle cx="${32 + gap}" cy="${ey}" r="2.6" fill="${c.light}" opacity="0.16"/>
      ${[-1.2, 0, 1.2].map((dy, i) => `<path d="M${32 + gap - 1.6} ${ey + dy} h${[2.4, 1.6, 2][i]}" stroke="${c.light}" stroke-width="0.28" opacity="0.85"/>`).join('')}`;
  },
};

// --- A Silver Fan collector: the Circle's own raider (instead of borrowing the Red Lanterns' enforcers). A charcoal suit jacket over a
// black high neck, the silver fan pin on the lapel, a card reader on a lanyard with a debt total lit on its screen, an earpiece.
const SUIT = '#2a2d34';
const collector = {
  face: (f) => ({ ...plain(f), glasses: false, splitDye: null }),
  body: (f, c, id) => `${torso(SUIT, c, id)}
    <path d="M26.6 46 L32 54 L37.4 46 L36.4 64 H27.6 Z" fill="#0e0f13"/>
    <path d="M26.6 46 L22.4 50 L27.6 64 H29 Z" fill="${mix(SUIT, SHADOW, 0.3)}"/><path d="M37.4 46 L41.6 50 L36.4 64 H35 Z" fill="${lit(SUIT, c, 0.3)}"/>
    <g transform="translate(39.6 50.4)"><path d="M0 1.3 L-1.5 -1 Q0 -1.8 1.5 -1 Z" fill="${SILVER}"/><circle cy="-0.2" r="2.2" fill="${c.light}" opacity="0.14"/></g>
    <path d="M28.6 47 L30.4 56.6 M35.4 47 L33.6 56.6" stroke="#c9b27a" stroke-width="0.35"/>
    <rect x="29.4" y="55.8" width="5.2" height="3.6" rx="0.4" fill="#14161b"/><rect x="30" y="56.4" width="4" height="1.6" fill="${GOLD}" opacity="0.85"/>
    <path d="M30.4 57.2 h2.8" stroke="#2a1a05" stroke-width="0.3"/>`,
  collar: (f, c) => `<path d="M27.2 43.4 H36.8 L36.6 47.2 Q32 48.4 27.4 47.2 Z" fill="#0e0f13"/><path d="M32 43.4 H36.8 L36.6 47.2 Q34.4 48 32 48 Z" fill="${lit('#0e0f13', c, 0.18)}"/>`,
  head: (f, c, id, g) => `<path d="M${32 + g.w + 0.4} 28 q1.4 1.4 0.2 3.4" stroke="#14161b" stroke-width="1" fill="none"/>${glow(`M${32 + g.w + 0.9} 29.2 v0.4`, c.light, 0.5)}`,
};

const NAMES = [['Bai', 31], ['Lok', 44], ['Mei', 38], ['Tse', 52]];
const draw = (outfit, i, size) => portrait({ id: `boss-${i}`, name: NAMES[i % 4][0], age: NAMES[i % 4][1] }, { size, outfit });
const card = (title, hanzi, note, outfit, seeds) => `<figure><div class="row">${seeds.map((s) => draw(outfit, s, 180)).join('')}</div>
  <div class="row small">${[104, 48, 32].map((z) => draw(outfit, seeds[0], z)).join('')}</div>
  <figcaption><strong>${title}</strong> <span class="han">${hanzi}</span><p>${note}</p></figcaption></figure>`;
const enforcers = [1, 2].map((i) => foePortrait(`cmp-enf-${i}`, 'enforcer', { name: 'x', age: 30 + i, size: 180 })).map((p) => (typeof p === 'string' ? p : p.svg)).join('');

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Gang bosses: mockup</title>
<style>body{margin:0;background:#0a0c11;color:#d9dee7;font:15px/1.5 system-ui,sans-serif;padding:16px max(16px,env(safe-area-inset-left))}
h1{font-family:Rajdhani,sans-serif;margin:0 0 6px;letter-spacing:.04em}p{color:#8a93a3;max-width:70ch;margin:4px 0 10px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:12px}
figure{margin:0;padding:12px;background:#12161e;border:1px solid #263040;clip-path:polygon(0 0,calc(100% - 14px) 0,100% 14px,100% 100%,0 100%)}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}.small{margin-top:8px}svg{max-width:100%;height:auto;background:#0d1016}
figcaption strong{font:700 19px Rajdhani,sans-serif;letter-spacing:.03em}.han{color:#8a93a3;margin-left:4px}</style></head><body>
<h1>Gang bosses: mockup</h1>
<p>2026-12-15. Drawn the way every human enemy is: a real face from the crew's portrait art, the side's clothes on top, one city light from the right. Two faces each at 180px, then the game's sizes (104, 48, 32). Not canon yet.</p>
<div class="grid">
${card('The Red Pole', '紅棍', 'The Red Lanterns\' fighter, who ends a big raid on a hall in the Docks. A red silk jacket with black frog buttons and an open high collar, a dragon inked up the neck, a red cord tied round the head, a scar through the brow, the hilt of a broad blade over the shoulder and the gold lantern pin. In the fight: he closes in and fights hand to hand.', redPole, [0, 1])}
${card('The White Paper Fan', '白紙扇', 'The Silver Fan Circle\'s strategist, who ends a big raid in the Night Market or the Basin. A pale silver high-collared jacket, round wire glasses with a ledger running on one lens, a folded paper fan held up at the chest and the silver fan pin. In the fight: he barely fights, his collectors hit harder while he stands, and he calls more in.', whiteFan, [2, 3])}
${card('A Silver Fan collector', '', 'The Circle\'s own raider, in place of the Red Lanterns\' enforcers. A charcoal suit over a black high neck, the silver fan pin, an earpiece, and a card reader on a lanyard with a debt total lit on it.', collector, [4, 5])}
<figure><div class="row">${enforcers}</div><figcaption><strong>Today: a Red Lantern enforcer</strong><p>For comparison. Today both gangs raid with these.</p></figcaption></figure>
</div></body></html>`;
writeFileSync(`${here}index.html`, html);
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch();
for (const [w, n] of [[1280, 'sheet'], [390, 'sheet-phone']]) { const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 }); await p.goto(`file://${here}index.html`); await p.screenshot({ path: `${here}${n}.png`, fullPage: true }); await p.close(); }
await b.close();
console.log('written', here);
