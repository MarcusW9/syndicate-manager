// Mockup (2026-12-09; owner: "Can we also redesign the compound view too to bring it in line"): the hall page's Build tab with the
// compound drawn at the rooms art's finish (compoundart.mjs) in place of the flat plan. The game's own overlay stays on top, as it
// is: the buildings to tap, the part to Expand, the doors, the labels, the key. Also the raid on it (posts held, the police at the
// gate, the way in); the compound grown (every part ours, defences built) is the art alone, render-compound.mjs. Run by capture.mjs (ONLY=compound). Mockup only.

import { compoundHifi } from './compoundart.mjs';
import { LIFE_CSS, compoundScript } from './life.mjs';

const CP_CSS = `
.hx-build svg.siteplan .cp-art { pointer-events: none; }
.hx-build svg.siteplan .bpart__name, .hx-build svg.siteplan .bbld__badge, .hx-build svg.siteplan text { paint-order: stroke; stroke: rgba(5, 6, 10, .85); stroke-width: 3px; stroke-linejoin: round; }
`;

/** In the page: put the art under the game's overlay and hide the flat plan's own drawing (its covers, walls, ground). */
const swapArt = (svgArt, debug) => `(() => {
  const svg = document.querySelector('.hx-build svg.siteplan');
  if (!svg) return 'no plan';
  const keep = /sp-door|sp-label|sp-tok|bbld|bpart|bway|bkey|bfree|bnext/;
  const hidden = [];
  svg.querySelectorAll('*').forEach((el) => { const c = el.getAttribute('class') || ''; if (/(^|\\s)sp-/.test(c) && !keep.test(c)) { el.style.display = 'none'; hidden.push(c); } });
  const vb = svg.viewBox.baseVal;
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('class', 'cp-art'); g.setAttribute('transform', 'scale(${1 / 4})');
  g.innerHTML = ${JSON.stringify(svgArt)};
  // over the plan's own ground, under its labels and tokens (the game's overlay is a layer of its own above this svg)
  const kids = [...svg.children];
  const first = svg.querySelector('.sp-label');
  svg.insertBefore(g, first ?? null);
  return ${debug ? "kids.map((el) => el.tagName + '.' + (el.getAttribute('class') || '')).join(' | ')" : "'ok'"};
})()`;

export async function runCompound({ open, problems, out, P, tab }) {
  const base = compoundHifi('cp').svg;
  const raidArt = compoundHifi('cr', { raid: true }).svg;
  const mock = () => document.body.insertAdjacentHTML('beforeend', '<span class="rm-mock">Mockup</span>');
  const css = async (p) => { await p.addStyleTag({ content: LIFE_CSS }); await p.addStyleTag({ content: CP_CSS }); };
  // the raid's posts (data/sites.js stands, Old Town) and the police in the street
  const POSTS = [{ i: 3, at: [148, 286], name: 'Gate post' }, { i: 6, at: [212, 286], name: 'Gate post' }, { i: 4, at: [90, 114], name: 'Rooftop nest' }, { i: 5, at: [90, 222], name: 'Window' }];
  const COPS = [[160, 352], [180, 360], [200, 352]];
  const shots = [
    ['C-compound', { width: 1440, height: 900 }, base],
    ['C-compound-phone', { width: 390, height: 844 }, base],
    ['C-compound-raid', { width: 1440, height: 900 }, raidArt, true],
  ];
  for (const [name, vp, art, raid] of shots) {
    const p = await open(vp, [tab('build')]);
    await css(p);
    const r = await p.evaluate(swapArt(art, name === 'C-compound'));
    if (name === 'C-compound') console.log('plan', JSON.stringify(r));
    if (r === 'no plan') problems.push(`${name}: no plan on the page`);
    if (raid) {
      await p.evaluate(compoundScript(P, POSTS, COPS, true));
      await p.evaluate(() => { document.body.insertAdjacentHTML('beforeend', '<div class="lf-banner"><i></i>Raid · police at the front gate<small>Valve and Static on the gate, Gale on the roof, Brass at the window · Mist stays in the Clinic</small></div>'); });
    }
    await p.evaluate(mock);
    await p.waitForTimeout(400);
    if (vp.width >= 1100) { const over = await p.evaluate(() => document.documentElement.scrollHeight - window.innerHeight); if (over > 1) problems.push(`${name}: runs ${over}px past one screen`); }
    if (vp.width < 700) { await p.evaluate(() => document.querySelector('svg.siteplan').scrollIntoView({ block: 'start' })); await p.evaluate(() => scrollBy(0, -110)); }
    await p.screenshot({ path: `${out}${name}.png` });
    await p.close();
  }
}
