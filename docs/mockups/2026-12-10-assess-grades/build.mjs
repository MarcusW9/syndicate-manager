// Builds index.html for the assess-grades mockup (a scouted name's "What we know", with grades against the role), then
// captures each look at 390 wide and the first at 1280 wide.
// Run: node docs/mockups/2026-12-10-assess-grades/build.mjs
// The look follows the name's page in Crew › Leads (docs/screenshots/2026-12-10-lead-deal-first-screen/70-03-*): the
// street-terminal panels, the stat tiles in their colours. The name, stats and averages are made up for the mockup.
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const here = new URL('.', import.meta.url).pathname;

// ---- The name and what the trip saw ----------------------------------------------------------------------------------------
const STATS = [
  // key, label, colour, theirs, the Street's infiltrators: average, lowest, highest
  ['shooting', 'Shooting', '#ff5a6e', 6, 8, 4, 12],
  ['stealth', 'Stealth', '#b28cff', 17, 12, 8, 16],
  ['hacking', 'Hacking', '#3de8d8', 11, 9, 5, 13],
  ['social', 'Social', '#f2d541', 8, 9, 5, 12],
  ['piloting', 'Piloting', '#6fb4ff', 3, 6, 2, 9],
  ['medical', 'Medical', '#5ee08a', 4, 5, 2, 8],
  ['nerve', 'Nerve', '#f0a23f', 13, 10, 7, 14],
  ['endurance', 'Endurance', '#ff7eb6', 7, 10, 7, 14],
];
// A grade is how far a stat sits from the average of the same role in our division (the pyramid's The Street).
const grade = (d) => (d >= 5 ? 'S' : d >= 2 ? 'A' : d >= -1 ? 'B' : d >= -3 ? 'C' : 'D');
const GC = { S: '#f2d541', A: '#3de8d8', B: '#c9d1de', C: '#f0a23f', D: '#ff4a4a' };
const WORD = { S: 'Far above', A: 'Above', B: 'About level', C: 'Below', D: 'Far below' };
const pct = (v) => `${(v / 20) * 100}%`;

// ---- Pieces ----------------------------------------------------------------------------------------------------------------
const tile = ([k, label, c, v, avg], mode) => {
  const g = grade(v - avg);
  const corner = mode === 'letter' ? `<b class="gr" style="--g:${GC[g]}">${g}</b>` : '';
  const under = mode === 'word' ? `<span class="tw" style="--g:${GC[g]}">${WORD[g]}</span>` : '';
  return `<div class="st" style="--c:${c}"><span class="st__k">◇ ${label}</span>
    <span class="st__v">${v}${corner}</span>
    <span class="bar"><i style="width:${pct(v)}"></i><em style="left:${pct(avg)}" title=""></em></span>${under}</div>`;
};
const tiles = (mode) => `<div class="stats">${STATS.map((s) => tile(s, mode)).join('')}</div>`;
const key = '<p class="small muted keyline"><span class="tick"></span> the average infiltrator on The Street</p>';

const fitScore = (() => { // the role's three stats that matter most for an infiltrator, weighted
  const w = { stealth: 3, hacking: 1, nerve: 2 };
  let d = 0, n = 0;
  for (const [k, , , v, avg] of STATS) if (w[k]) { d += (v - avg) * w[k]; n += w[k]; }
  return grade(Math.round(d / n));
})();

const head = (pre, title, right = '') => `<header class="ph"><span><span class="ph__pre">${pre} //</span> ${title}</span><span class="ph__r">${right}</span></header>`;
const namePanel = `<section class="panel panel--name">${head('‹ Leads', 'Name // with K&amp;W Holdings')}
  <div class="who"><div class="face">SS</div><div><span class="badge">KW</span><h1>Somchai Suksawat</h1><p class="small">A name to watch, one day.</p></div></div>
  <dl class="facts"><div><dt>Role</dt><dd>Infiltrator</dd></div><div><dt>Age</dt><dd>24</dd></div><div><dt>Standing</dt><dd class="y">Known</dd></div><div><dt>Tong</dt><dd>K&amp;W</dd></div></dl></section>`;

const scoutWords = '<p class="small">Jax reckons Somchai could be top-tier, the kind a crew builds its biggest jobs around.</p>';

// A: a letter on each tile, the role fit as one letter at the top; development stays in words (the 2026-10-23 rule).
const lookA = `<section class="panel">${head('File', 'What we know', 'Jax watched them · fresh')}
  <div class="body">
    <div class="fit"><b class="gr gr--big" style="--g:${GC[fitScore]}">${fitScore}</b><div><span class="eyebrow">As an infiltrator</span>
      <p class="small">Against the infiltrators on The Street: far quieter than most, a steady hand on the locks, weak behind a wheel or a gun.</p></div></div>
    <h2>Stats</h2>${tiles('letter')}${key}
    <p class="small muted">S far above · A above · B about level · C below · D far below. Jax's eye: a stat may be one off.</p>
    <h2>Development</h2>${scoutWords}
    <p class="small muted">A second look sharpens the stats and shows their traits.</p>
  </div></section>`;

// B: the same tiles, and development as a letter range that narrows with each look (would supersede the 2026-10-23 rule).
const lookB = `<section class="panel">${head('File', 'What we know', 'Jax watched them · fresh')}
  <div class="body">
    <h2>Stats</h2>${tiles('letter')}${key}
    <h2>Development</h2>
    <div class="ceil"><span class="eyebrow">Ceiling, as Jax reads it</span>
      <div class="ladder">${['D', 'C', 'B', 'A', 'S'].map((g) => `<span class="rung ${g === 'A' || g === 'S' ? 'rung--on' : ''}" style="--g:${GC[g]}">${g}</span>`).join('')}</div>
      <p class="small">A or S: the kind a crew builds its biggest jobs around.</p>
      <p class="small muted">First look: two letters. A second look narrows it to one; a third is sure.</p></div>
  </div></section>`;

// C: no letters. Each stat as a row: the Street's spread as a band, their mark on it, a word.
const row = ([k, label, c, v, avg, lo, hi]) => {
  const g = grade(v - avg);
  return `<div class="sp" style="--c:${c}"><span class="sp__k">${label}</span>
    <span class="sp__t"><i class="sp__band" style="left:${pct(lo)};width:${pct(hi - lo)}"></i><em style="left:${pct(avg)}"></em><b style="left:${pct(v)}">${v}</b></span>
    <span class="tw" style="--g:${GC[g]}">${WORD[g]}</span></div>`;
};
const lookC = `<section class="panel">${head('File', 'What we know', 'Jax watched them · fresh')}
  <div class="body">
    <h2>Against the Street's infiltrators</h2>
    <div class="spread">${STATS.map(row).join('')}</div>
    <p class="small muted keyline"><span class="band"></span> the Street's infiltrators, lowest to highest</p><p class="small muted keyline"><span class="tick"></span> their average</p>
    <p class="small">Jax: "Quieter than any of them. Don't put a gun in their hands."</p>
    <h2>Development</h2>${scoutWords}
  </div></section>`;

// ---- Round 2 (owner: "It's not easy to tell which is above or below at a glance"): direction first ------------------------
// Above is green and grows right from the average; below is orange and grows left; level is grey. A signed number says by how much.
const UP = '#5ee08a', DOWN = '#ff8a4c', LEVEL = '#8a93a6';
const dirC = (d) => (d >= 2 ? UP : d <= -2 ? DOWN : LEVEL);
const signed = (d) => (Math.abs(d) <= 1 ? `≈ ${d > 0 ? '+' : d < 0 ? '−' : ''}${Math.abs(d)}` : d > 0 ? `▲ +${d}` : `▼ −${-d}`);
const SPAN = 6; // a bar's half-width is 6 points either side of the average
const div = (d) => { const w = (Math.min(Math.abs(d), SPAN) / SPAN) * 50; return `<span class="dv"><i style="${d >= 0 ? `left:50%` : `right:50%`};width:${w}%;background:${dirC(d)}"></i><em></em></span>`; };
const tile2 = ([k, label, c, v, avg], letters) => {
  const d = v - avg, g = grade(d);
  return `<div class="st st2" style="--c:${c};--d:${dirC(d)}"><span class="st__k">◇ ${label}</span>
    <span class="st__v">${v}${letters ? `<b class="gr" style="--g:${dirC(d)}">${g}</b>` : ''}</span>${div(d)}<span class="dd">${signed(d)}</span></div>`;
};
const tiles2 = (letters) => `<div class="stats">${STATS.map((s) => tile2(s, letters)).join('')}</div>`;
const sums = () => {
  const up = STATS.filter(([, , , v, a]) => v - a >= 2).sort((x, y) => (y[3] - y[4]) - (x[3] - x[4])).map((s) => s[1]);
  const down = STATS.filter(([, , , v, a]) => v - a <= -2).sort((x, y) => (x[3] - x[4]) - (y[3] - y[4])).map((s) => s[1]);
  return `<div class="sums"><p><b style="color:${UP}">▲ Above</b> ${up.join(', ')}</p><p><b style="color:${DOWN}">▼ Below</b> ${down.join(', ')}</p></div>`;
};
const key2 = `<p class="small muted keyline"><span class="dvkey"><i style="background:${DOWN}"></i><em></em><i style="background:${UP}"></i></span> left of the line: below the average infiltrator on The Street · right: above</p>`;
const lookA2 = `<section class="panel">${head('File', 'What we know', 'Jax watched them · fresh')}
  <div class="body">
    <div class="fit"><b class="gr gr--big" style="--g:${UP}">${fitScore}</b><div><span class="eyebrow">As an infiltrator</span>
      <p class="small">Against the infiltrators on The Street: far quieter than most, a steady hand on the locks, weak behind a wheel or a gun.</p></div></div>
    ${sums()}
    <h2>Stats</h2>${tiles2(true)}${key2}
    <h2>Development</h2>${scoutWords}
  </div></section>`;
const lookB2 = `<section class="panel">${head('File', 'What we know', 'Jax watched them · fresh')}
  <div class="body">${sums()}
    <h2>Stats</h2>${tiles2(true)}${key2}
    <h2>Development</h2>
    <div class="ceil"><span class="eyebrow">Ceiling, as Jax reads it</span>
      <div class="ladder">${['D', 'C', 'B', 'A', 'S'].map((g) => `<span class="rung ${g === 'A' || g === 'S' ? 'rung--on' : ''}" style="--g:${UP}">${g}</span>`).join('')}</div>
      <p class="small">A or S: the kind a crew builds its biggest jobs around.</p>
      <p class="small muted">First look: two letters. A second look narrows it to one; a third is sure.</p></div>
  </div></section>`;
const row2 = ([k, label, c, v, avg]) => { const d = v - avg;
  return `<div class="sp2"><span class="sp__k" style="--c:${c}">${label} <span class="muted">${v}</span></span>${div(d)}<b class="dd" style="--d:${dirC(d)}">${signed(d)}</b></div>`; };
const lookC2 = `<section class="panel">${head('File', 'What we know', 'Jax watched them · fresh')}
  <div class="body">
    <h2>Against the Street's infiltrators</h2>
    <div class="dvhead"><span></span><span class="dvhead__m"><span style="color:${DOWN}">◀ Below</span><span>Avg</span><span style="color:${UP}">Above ▶</span></span><span></span></div>
    <div class="spread">${STATS.map(row2).join('')}</div>
    <p class="small">Jax: "Quieter than any of them. Don't put a gun in their hands."</p>
    <h2>Development</h2>${scoutWords}
  </div></section>`;

const css = `
:root{--bg:#0a0c0f;--panel:#12151b;--panel-2:#161a21;--line:#2a303b;--text:#e9ecf1;--muted:#8a93a6;--accent:#ff3d5f;--a2:#3de8d8;--warn:#f2d541;
--display:'Rajdhani','Barlow Condensed','Arial Narrow',system-ui,sans-serif}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:15px/1.45 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;
background-image:linear-gradient(rgba(61,232,216,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(61,232,216,.025) 1px,transparent 1px);background-size:32px 32px}
.intro{max-width:1240px;margin:0 auto;padding:24px 16px 8px}.intro h1{font-family:var(--display);letter-spacing:.06em;text-transform:uppercase;margin:0 0 6px}
.intro p{color:var(--muted);margin:4px 0;max-width:80ch}
.looks{display:flex;flex-wrap:wrap;gap:28px;justify-content:center;padding:16px}
.look{width:390px;padding:12px;background:var(--bg)}.look>h3{font-family:var(--display);color:var(--a2);letter-spacing:.12em;text-transform:uppercase;font-size:.9rem;margin:0 0 10px}
.panel{background:linear-gradient(var(--panel-2),var(--panel));border:1px solid var(--line);margin:0 0 12px;clip-path:polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,0 100%)}
.ph{display:flex;justify-content:space-between;gap:8px;padding:12px 14px;border-bottom:1px solid var(--line);font-family:var(--display);font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:.8rem;color:var(--a2)}
.ph__pre{color:var(--muted)}.ph__r{color:var(--muted);text-transform:none;letter-spacing:0;font-family:system-ui;font-weight:400;font-size:.8rem}
.body{padding:4px 14px 14px}h2{font-family:var(--display);color:var(--a2);letter-spacing:.14em;text-transform:uppercase;font-size:.8rem;margin:14px 0 8px}
.small{font-size:.86rem;margin:6px 0}.muted{color:var(--muted)}.eyebrow{font-family:var(--display);font-weight:700;letter-spacing:.14em;text-transform:uppercase;font-size:.72rem;color:var(--muted)}
.who{display:flex;gap:14px;padding:14px;align-items:center}.face{width:72px;height:72px;display:grid;place-items:center;background:#3a2a22;color:#f0a23f;font-family:var(--display);font-weight:700;font-size:1.4rem}
.badge{display:inline-block;border:1px solid var(--a2);color:var(--a2);font-family:var(--display);font-weight:700;font-size:.75rem;padding:3px 6px}
.who h1{font-family:var(--display);letter-spacing:.08em;text-transform:uppercase;font-size:1.35rem;margin:6px 0 0;line-height:1.1}
.facts{display:grid;grid-template-columns:repeat(4,1fr);margin:0;border-top:1px solid var(--line)}.facts div{padding:8px 10px;border-right:1px solid var(--line)}
.facts dt{font-family:var(--display);font-size:.65rem;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}.facts dd{margin:0;font-family:var(--display);font-weight:700;color:var(--a2);text-transform:uppercase;font-size:.85rem}.facts .y{color:var(--warn)}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.st{position:relative;border:1px solid color-mix(in srgb,var(--c) 45%,transparent);padding:7px 7px 8px;min-height:74px;clip-path:polygon(0 0,calc(100% - 7px) 0,100% 7px,100% 100%,0 100%)}
.st__k{display:block;white-space:nowrap;overflow:hidden;font-family:var(--display);font-weight:700;letter-spacing:.02em;text-transform:uppercase;font-size:.62rem;color:var(--c)}
.st__v{display:flex;justify-content:space-between;align-items:baseline;font-family:var(--display);font-weight:700;font-size:1.35rem;line-height:1.2}
.gr{font-family:var(--display);font-weight:700;font-size:1.25rem;color:var(--g);line-height:1}
.gr--big{position:static;display:grid;place-items:center;width:52px;height:52px;border:2px solid var(--g);font-size:2rem;flex:0 0 52px}
.bar{position:relative;display:block;height:4px;background:#252b35;margin-top:4px}.bar i{position:absolute;left:0;top:0;bottom:0;background:var(--c)}
.bar em,.sp__t em{position:absolute;top:-3px;width:2px;height:10px;background:#fff;opacity:.85;transform:translateX(-1px)}
.tw{display:block;margin-top:5px;font-family:var(--display);font-weight:700;font-size:.68rem;letter-spacing:.06em;text-transform:uppercase;color:var(--g)}
.keyline{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.tick{display:inline-block;width:2px;height:12px;background:#fff}.band{display:inline-block;width:22px;height:8px;background:#3a4252}
.fit{display:flex;gap:12px;align-items:center;margin:12px 0 4px;padding:10px;border:1px solid var(--line);background:rgba(61,232,216,.04)}.fit p{margin:3px 0 0}
.ceil{border:1px solid var(--line);padding:10px}.ladder{display:flex;gap:6px;margin:8px 0}
.rung{flex:1;height:44px;display:grid;place-items:center;border:1px solid var(--line);font-family:var(--display);font-weight:700;font-size:1.3rem;color:#4a5263}
.rung--on{border-color:var(--g);color:var(--g);background:color-mix(in srgb,var(--g) 12%,transparent)}
.spread{display:grid;gap:9px}.sp{display:grid;grid-template-columns:78px 1fr 84px;gap:8px;align-items:center}
.sp__k{font-family:var(--display);font-weight:700;text-transform:uppercase;letter-spacing:.06em;font-size:.72rem;color:var(--c)}
.sp__t{position:relative;height:22px;border-bottom:1px solid #252b35}.sp__band{position:absolute;top:7px;height:8px;background:#3a4252}
.sp__t b{position:absolute;top:0;transform:translateX(-50%);width:22px;height:22px;display:grid;place-items:center;background:var(--c);color:#0a0c0f;font-family:var(--display);font-weight:700;font-size:.8rem;clip-path:polygon(0 0,calc(100% - 5px) 0,100% 5px,100% 100%,0 100%)}
.sp .tw{margin:0;text-align:right}
.round{max-width:1240px;margin:8px auto 0;padding:16px 16px 0;border-top:1px solid var(--line)}.round h2{margin:0}
.dv{position:relative;display:block;height:8px;background:#1d222b;margin-top:6px}.dv i{position:absolute;top:0;bottom:0}
.dv em{position:absolute;left:50%;top:-3px;width:2px;height:14px;background:#e9ecf1;transform:translateX(-1px)}
.st2{border-color:color-mix(in srgb,var(--c) 35%,transparent)}
.dd{display:block;margin-top:5px;font-family:var(--display);font-weight:700;font-size:.82rem;letter-spacing:.04em;color:var(--d)}
.sums{margin:10px 0 0;padding:8px 10px;border:1px solid var(--line)}.sums p{margin:2px 0;font-size:.9rem}.sums b{font-family:var(--display);letter-spacing:.08em;text-transform:uppercase;font-size:.8rem;margin-right:6px}
.dvkey{position:relative;display:inline-flex;width:40px;height:8px}.dvkey i{flex:1}.dvkey em{position:absolute;left:50%;top:-3px;width:2px;height:14px;background:#e9ecf1}
.sp2{display:grid;grid-template-columns:110px 1fr 58px;gap:10px;align-items:center}.sp2 .dv{margin:0;height:12px}.sp2 .dv em{height:20px;top:-4px}.sp2 .dd{margin:0;text-align:right}
.sp2 .sp__k .muted{font-weight:500}
.dvhead{display:grid;grid-template-columns:110px 1fr 58px;gap:10px;font-family:var(--display);font-weight:700;font-size:.7rem;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-bottom:6px}
.dvhead__m{display:flex;justify-content:space-between}
`;

const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Mockup: assess grades for scouting</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&display=swap"><style>${css}</style></head><body>
<div class="intro"><h1>Assess grades: a scouted name</h1>
<p>Mockup, not decided. After the Eslabong research (docs/research/eslabong.md 4b): their market's assess grades each stat against the class average, plus a growth letter. Here: a name's What we know after one scouting trip, each stat set against the average infiltrator in our division (The Street). Made-up name and numbers.</p></div>
<div class="looks">
<div class="look" id="A"><h3>A · A letter per stat, words for growth</h3>${namePanel}${lookA}</div>
<div class="look" id="B"><h3>B · Letters, and a ceiling range</h3>${namePanel}${lookB}</div>
<div class="look" id="C"><h3>C · The spread, no letters</h3>${namePanel}${lookC}</div>
</div>
<div class="round"><h1 class="intro" style="padding:0">Round 2: above or below, at a glance</h1><p class="muted">Owner: "It's not easy to tell which is above or below at a glance." Each stat's bar now starts at the average: green to the right is above, orange to the left is below, with the gap as a signed number. Letters take the same colour.</p></div>
<div class="looks">
<div class="look" id="A2"><h3>A2 · Letters, from the average</h3>${namePanel}${lookA2}</div>
<div class="look" id="B2"><h3>B2 · Letters, and a ceiling range</h3>${namePanel}${lookB2}</div>
<div class="look" id="C2"><h3>C2 · Below and above, no letters</h3>${namePanel}${lookC2}</div>
</div></body></html>`;
writeFileSync(here + 'index.html', page);

// ---- Captures ----------------------------------------------------------------------------------------------------------------
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const browser = await chromium.launch();
const p = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
await p.goto('file://' + here + 'index.html');
await p.waitForTimeout(1200);
for (const id of ['A', 'B', 'C', 'A2', 'B2', 'C2']) await p.locator('#' + id).screenshot({ path: `${here}phone-${id}.png` });
await p.screenshot({ path: here + 'desktop.png', fullPage: true });
await browser.close();
console.log('wrote index.html, phone-A/B/C.png, phone-A2/B2/C2.png, desktop.png');
