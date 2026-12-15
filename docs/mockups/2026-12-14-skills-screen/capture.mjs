// Mockup (2026-12-14): the Skills tab as a perk-definitions screen (owner: "mock up the skills screen to something like this",
// after a For Honor "Perk definitions" screen: a category list on the left, a grid of cards on the right, each with a round icon,
// a name and its text always showing). The game's own data: `skillMenu` for a runner staged with Ricochet and the stats of the
// owner's Raster screenshot, the game's icons and gate rules. The page is the real Skills tab with its body swapped for each look.
// Nothing here is in the game. Run: node docs/mockups/2026-12-14-skills-screen/capture.mjs [only-this-prefix]
import { createNewGame } from '../../../src/core/state.js';
import { skillMenu } from '../../../src/core/abilities.js';
import { skillIcon } from '../../../src/ui/skillicons.js';
import { statName } from '../../../src/ui/shared.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';

const out = new URL('.', import.meta.url).pathname;
const only = process.argv[2] ?? '';
const s = createNewGame({ seed: 21, startCrew: 'fresh' });
const who = s.crew[0];
Object.assign(who.stats, { combat: 11, marksmanship: 10, tech: 10, agility: 13, awareness: 10, demolitions: 11, cool: 3, medical: 3, closeCombat: 9 });
who.build = { moves: ['ricochet'], payload: null, passives: [] };
who.levelUp = { day: 1 };
const menu = skillMenu(who);
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const KIT = { rifle: 'Rifle jobs', drone: 'Drone jobs', bow: 'Bow jobs', liner: 'Liner jobs', close: 'Close-fighting jobs', any: 'Overwatch jobs', charges: 'Loud jobs with charges', incendiary: 'Incendiary jobs' };
const chips = (i) => {
  const c = Object.entries(i.needs).map(([k, n]) => `<span class="mk-gate ${(who.stats[k] ?? 0) >= n ? 'ok' : 'no'}">${esc(statName(k))} ${who.stats[k] ?? 0}/${n}</span>`);
  if (i.kit?.need) c.push(`<span class="mk-gate ${i.kit.have >= i.kit.need ? 'ok' : 'no'}">${esc(KIT[i.kit.kit] ?? 'Jobs')} ${Math.min(i.kit.have, i.kit.need)}/${i.kit.need}</span>`);
  return c.join('') || '<span class="mk-gate ok">No stat gate</span>';
};
const pill = (i) => `<span class="mk-pill ${i.state}">${i.state === 'held' ? 'Held' : i.state === 'ready' ? 'Ready' : 'Locked'}</span>`;
const KINDS = [['move', 'Moves'], ['payload', 'Payloads'], ['spec', 'Specialisations']];
const items = (kind) => menu.items.filter((i) => i.slot === kind);
const count = (kind) => { const l = items(kind); const r = l.filter((i) => i.state === 'ready').length; return `${r ? `<b>${r}</b> ready · ` : ''}${l.length}`; };
const card = (i, sel) => `<button class="mk-card ${i.state}${sel ? ' sel' : ''}">
  <span class="mk-ico">${skillIcon(i.id, 40)}</span><span class="mk-name">${esc(i.name)}</span>${pill(i)}
  <span class="mk-desc">${esc(i.desc)}</span><span class="mk-gates">${chips(i)}</span></button>`;
const five = menu.held.filter((h) => h.slot !== 'spec');
const nameOf = Object.fromEntries(menu.items.map((i) => [`${i.slot}:${i.id}`, i.name]));
const strip = `<div class="mk-strip"><b>Ability slots</b><span>${five.filter((h) => h.id).length} of 5 used</span>${five.map((h, n) => `<span class="mk-slot ${h.id ? '' : 'empty'}">${h.id ? skillIcon(h.id, 26) : '+'}<em>${h.id ? esc(nameOf[`${h.slot}:${h.id}`]) : 'Empty'}</em></span>`).join('')}</div>`;
const banner = `<div class="mk-level"><b>LEVEL UP</b> ${esc(who.handle)} can learn one skill. Open a Ready one and tap Learn.</div>`;

// A: the For Honor screen. A rail of kinds on the left; the chosen kind's cards in a grid, text always showing.
const rail = (cur) => `<nav class="mk-rail">${KINDS.map(([k, l]) => `<button class="${k === cur ? 'on' : ''}">${l}<small>${count(k)}</small></button>`).join('')}<button>Ready now<small>${menu.items.filter((i) => i.state === 'ready').length}</small></button><button>About skills</button></nav>`;
const A = (cur) => `${banner}${strip}<div class="mk-body">${rail(cur)}<div class="mk-grid">${items(cur).map((i, n) => card(i, n === 0)).join('')}</div></div>`;
// B: the same rail, but the chosen card opens as a detail panel with Learn (and the grid below stays short).
const sel = (cur) => items(cur).find((i) => i.state === 'ready') ?? items(cur)[0];
const B = (cur) => { const i = sel(cur); return `${banner}${strip}<div class="mk-body">${rail(cur)}<div class="mk-right">
  <div class="mk-detail ${i.state}"><span class="mk-ico big">${skillIcon(i.id, 64)}</span><div><h3>${esc(i.name)} ${pill(i)}</h3><p>${esc(i.desc)}</p><div class="mk-gates">${chips(i)}</div></div><button class="mk-learn">Learn ${esc(i.name)}</button></div>
  <div class="mk-grid tight">${items(cur).map((x) => `<button class="mk-card mini ${x.state}${x === i ? ' sel' : ''}"><span class="mk-ico">${skillIcon(x.id, 32)}</span><span class="mk-name">${esc(x.name)}</span>${pill(x)}</button>`).join('')}</div></div></div>`; };
// C: no rail. All three kinds down the page as headed grids (phone-first: nothing to switch).
const C = () => `${banner}${strip}${KINDS.map(([k, l]) => `<h4 class="mk-h">${l}<small>${count(k)}</small></h4><div class="mk-grid">${items(k).map((i) => card(i, false)).join('')}</div>`).join('')}`;

const CSS = `
.mk{--c:#5fe0a5;font-family:inherit;color:#d9dde2;padding:0 0 18px}
.mk button{font:inherit;color:inherit;cursor:pointer;text-align:left}
.mk-level{background:#3a3418;border-left:3px solid #e6c84a;padding:10px 14px;margin:0 0 12px;font-size:14px}.mk-level b{color:#e6c84a;letter-spacing:.12em;margin-right:8px}
.mk-strip{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-bottom:14px;font-size:13px}.mk-strip b{font-family:var(--display,inherit);letter-spacing:.14em;text-transform:uppercase;color:#7fd1c0}.mk-strip>span:nth-child(2){color:#8d949c;margin-right:auto}
.mk-slot{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;background:#15161a;border:1px solid #2a2d33;min-height:36px}.mk-slot.empty{border-style:dashed;color:#6d737a}.mk-slot em{font-style:normal;font-size:12px;letter-spacing:.05em;text-transform:uppercase}
.mk-body{display:grid;grid-template-columns:200px 1fr;gap:16px;align-items:start}
.mk-rail{display:flex;flex-direction:column;gap:6px}.mk-rail button{background:none;border:1px solid transparent;padding:12px 14px;min-height:48px;font-family:var(--display,inherit);font-weight:700;font-size:15px;letter-spacing:.08em;text-transform:uppercase;color:#8d949c;display:flex;justify-content:space-between;align-items:center;gap:6px}
.mk-rail button small{font-size:11px;letter-spacing:.04em;font-weight:500;text-transform:none;color:#6d737a}.mk-rail button small b{color:#e6c84a}
.mk-rail button.on{background:#1b1d22;border-color:#e8ecef;color:#fff;box-shadow:inset 0 0 0 1px #000}
.mk-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.mk-grid.tight{grid-template-columns:repeat(4,1fr)}
.mk-card{position:relative;display:grid;grid-template-columns:48px 1fr auto;grid-template-rows:auto auto 1fr;gap:4px 10px;align-content:start;padding:12px;background:#15161a;border:1px solid #2a2d33;min-height:150px}
.mk-card.sel{border-color:#e8ecef}.mk-card.locked{opacity:.78}.mk-card.locked .mk-ico svg{filter:grayscale(1) brightness(.65)}
.mk-ico{grid-row:1/3;display:flex;align-items:center;justify-content:center;width:48px;height:48px;border-radius:50%;background:#0c0d10;border:1px solid #2f3339}.mk-card.ready .mk-ico,.mk-card.held .mk-ico{border-color:var(--c)}
.mk-name{font-family:var(--display,inherit);font-weight:700;font-size:17px;letter-spacing:.04em;align-self:end}
.mk-desc{grid-column:1/-1;font-size:13.5px;line-height:1.35;color:#b4bac1}.mk-gates{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:4px;align-self:end}
.mk-gate{font-size:11px;font-weight:600;padding:1px 6px;border:1px solid}.mk-gate.ok{color:#4fd67e;border-color:#2d6b45}.mk-gate.no{color:#ff7a7a;border-color:#7a3030}
.mk-pill{font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;padding:2px 7px;align-self:start;justify-self:end}.mk-pill.held{background:#5fe0a5;color:#07130d}.mk-pill.ready{background:#e6c84a;color:#201a02}.mk-pill.locked{border:1px solid #3a3e45;color:#8d949c}
.mk-right{display:grid;gap:12px}.mk-detail{display:grid;grid-template-columns:auto 1fr auto;gap:16px;align-items:center;padding:16px;background:#15161a;border:1px solid #e8ecef}
.mk-ico.big{width:76px;height:76px}.mk-detail h3{margin:0 0 6px;font-family:var(--display,inherit);font-size:22px;letter-spacing:.04em;display:flex;gap:10px;align-items:center}.mk-detail p{margin:0 0 8px;font-size:15px;line-height:1.4;color:#c4c9cf}.mk-detail .mk-gates{grid-column:auto}
.mk-learn{background:#5fe0a5;color:#07130d;border:0;padding:0 22px;min-height:48px;font-family:var(--display,inherit);font-weight:700;letter-spacing:.1em;text-transform:uppercase;text-align:center}.mk-detail.locked .mk-learn{display:none}
.mk-card.mini{grid-template-columns:34px 1fr;grid-template-rows:auto auto;min-height:0;padding:8px}.mk-card.mini .mk-ico{width:36px;height:36px;grid-row:1/3}.mk-card.mini .mk-name{font-size:14px}.mk-card.mini .mk-pill{justify-self:start;font-size:9px}
.mk-h{margin:18px 0 8px;font-family:var(--display,inherit);letter-spacing:.14em;text-transform:uppercase;color:#7fd1c0;font-size:14px;display:flex;justify-content:space-between}.mk-h small{color:#8d949c;letter-spacing:.04em;text-transform:none}.mk-h small b{color:#e6c84a}
@media (max-width:640px){.mk-body{grid-template-columns:1fr}.mk-rail{flex-direction:row;overflow-x:auto;gap:4px}.mk-rail button{flex:none;padding:10px 12px}.mk-rail button:nth-last-child(-n+2){display:none}.mk-grid,.mk-grid.tight{grid-template-columns:1fr}.mk-detail{grid-template-columns:auto 1fr}.mk-learn{grid-column:1/-1}}
@media (min-width:641px) and (max-width:1000px){.mk-grid{grid-template-columns:repeat(2,1fr)}.mk-grid.tight{grid-template-columns:repeat(3,1fr)}}`;
const LOOKS = [['A-rail-and-cards', A('move')], ['A2-payloads', A('payload')], ['B-detail-panel', B('move')], ['C-sections', C()]];

const root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5204', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const SIZES = [['', 1440, 900, 2], ['-1180', 1180, 760, 1], ['-phone', 390, 844, 1]];
try {
  for (const [name, html] of [['now', null], ...LOOKS]) {
    if (!name.startsWith(only)) continue;
    for (const [suffix, width, height, dpr] of SIZES) {
      const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor: dpr });
      p.on('pageerror', (e) => console.log('PAGE ERROR', name, e.message));
      await p.goto('http://localhost:5204/');
      await p.emulateMedia({ reducedMotion: 'reduce' });
      await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
      await p.reload(); await p.waitForTimeout(800);
      await p.locator('[data-action="nav"][data-id="crew"]').filter({ visible: true }).first().click(); await p.waitForTimeout(300);
      const pick = p.locator('[data-action="crew-pick"]').first(); await pick.click(); await p.waitForTimeout(300);
      if (!(await p.locator('[data-action="op-tab"]').count())) { await pick.click(); await p.waitForTimeout(300); }
      await p.locator('[data-action="op-tab"][data-id="skills"]').filter({ visible: true }).first().click(); await p.waitForTimeout(400);
      if (html) {
        await p.addStyleTag({ content: CSS });
        await p.evaluate(([h]) => { const r = document.querySelector('.skillfive').parentElement; r.innerHTML = `<div class="mk">${h}</div>`; }, [html]);
        await p.waitForTimeout(200);
      }
      const over = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
      if (over) console.log(`${name}${suffix}: scrolls sideways`);
      await p.evaluate(() => document.querySelector('.op-tabs, [data-action="op-tab"]')?.scrollIntoView({ block: 'start' }));
      await p.mouse.move(1, 1); await p.waitForTimeout(150);
      await p.screenshot({ path: `${out}${name}${suffix}.png`, fullPage: suffix === '-phone' }); await p.close();
    }
  }
} finally { await b.close(); process.kill(-srv.pid); }
