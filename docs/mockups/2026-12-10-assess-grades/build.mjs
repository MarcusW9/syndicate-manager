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

// ---- Round 3 (owner: "I think B2 is good. Don't characters have more stats nowadays?"): B2 on the 18-stat line -------------
// The street recruit's page (ui/crew.js renderRecruit) as the owner's capture shows it: Hoi-yan Wong "Fishball", rookie driver,
// 18, her real stat line from the capture. The drivers' averages on The Street are made up. Judgement stays in words (inWords).
const LINE = [
  ['Weapons', [['SHO', 'Shooting', 10, 8], ['CQC', 'Close combat', 8, 7], ['MRK', 'Marksmanship', 9, 9]]],
  ['Tech', [['HAK', 'Hacking', 7, 8], ['DEM', 'Demolitions', 8, 6], ['PIL', 'Piloting', 12, 9]]],
  ['Support', [['MED', 'Medical', 4, 6], ['TMW', 'Teamwork', 6, 9], ['LDR', 'Leadership', 3, 7]]],
  ['Physical', [['END', 'Endurance', 8, 9], ['STR', 'Strength', 10, 8], ['AGI', 'Agility', 10, 8], ['SPD', 'Speed', 9, 9], ['STL', 'Stealth', 8, 9]]],
  ['Mental', [['NRV', 'Nerve', 10, 8], ['AWR', 'Awareness', 9, 9], ['JDG', 'Judgement', null, null], ['SOC', 'Social', 8, 7]]],
];
const r3row = ([ab, , v, avg]) => {
  if (v == null) return `<div class="r3"><span class="r3__k">${ab}</span><span class="r3__w">Unsure <span class="r3__note">· in words, no grade</span></span></div>`;
  const d = v - avg, g = grade(d);
  return `<div class="r3"><span class="r3__k">${ab}</span><span class="r3__v">${v}</span>${div(d)}<b class="r3__g" style="color:${dirC(d)}">${g}</b><b class="dd r3__d" style="--d:${dirC(d)}">${signed(d)}</b></div>`;
};
const r3group = ([name, rows]) => `<div class="r3g"><h4>${name}</h4>${rows.map(r3row).join('')}</div>`;
const flat = LINE.flatMap(([, rows]) => rows).filter((r) => r[2] != null);
const r3sum = () => {
  const by = (sign) => flat.map((r) => [r[1], r[2] - r[3]]).filter(([, d]) => sign * d >= 2).sort((a, b) => sign * (b[1] - a[1])).slice(0, 4).map(([l]) => l);
  return `<div class="sums"><p><b style="color:${UP}">▲ Above</b> ${by(1).join(', ')}</p><p><b style="color:${DOWN}">▼ Below</b> ${by(-1).join(', ')}</p></div>`;
};
const r3stats = (cols) => `<div class="r3head"><h2>Stats</h2><span class="r3btn">Detail</span></div>${r3sum()}
  <p class="small muted keyline"><span class="dvkey"><i style="background:${DOWN}"></i><em></em><i style="background:${UP}"></i></span> against the average driver on The Street</p>
  <div class="r3cols r3cols--${cols}"><div>${LINE.slice(0, 3).map(r3group).join('')}</div><div>${LINE.slice(3).map(r3group).join('')}</div></div>`;
const r3scout = `<h2>Scout's view</h2><div class="ceil"><span class="eyebrow">Ceiling, as Fog reads it</span>
  <div class="ladder">${['D', 'C', 'B', 'A', 'S'].map((g) => `<span class="rung ${g === 'A' || g === 'B' ? 'rung--on' : ''}" style="--g:${UP}">${g}</span>`).join('')}</div>
  <p class="small">Fog reckons Hoi-yan will grow into the hard jobs, given the work.</p>
  <p class="small muted">Young: learns fast. Opinions, not facts: a second look narrows it to one letter.</p></div>`;
const r3top = `<p class="r3back">← Leads</p><div class="who"><div class="face" style="background:#5a3f8f;color:#e5d4ff">HW</div><div><h1>Hoi-yan Wong <span class="muted">"Fishball"</span></h1><p class="small muted">rookie driver · 18 · the lead goes cold today</p></div></div>`;
const r3about = `<p class="small">Former noodle delivery runner who never dropped a single steaming bowl.</p><p class="small muted">Intensely curious about high-corp gossip. Has an opinion about every cha chaan teng in the city.</p>
  <h2>Traits</h2><div class="r3traits"><span>Silver Tongue</span><span>Steady Hands</span></div>
  <h2>Terms</h2><div class="ceil"><p class="small" style="margin:0">Wants <b>¥300</b> a week, plus a ¥300 signing fee now.</p></div>`;
const lookB3 = `<section class="panel"><div class="body">${r3top}${r3stats(1)}${r3scout}</div></section>`;
const lookB3w = `<section class="panel"><div class="body">${r3top}<div class="r3wide"><div>${r3about}</div><div>${r3stats(2)}${r3scout}</div></div></div></section>`;

// ---- Round 4 (owner: "Can you simplify the screen so it's a bit easier to see"): B3 with one way of saying each thing ----------
// No gap column (the bar and letter say it). A stat within one of the average gets no bar and a dim letter, so only real
// strengths and gaps carry colour. The summary loses its box and key line; the ceiling ladder is smaller.
const r4row = ([ab, , v, avg]) => {
  if (v == null) return `<div class="r4"><span class="r4__k">${ab}</span><span class="r4__w">Unsure</span></div>`;
  const d = v - avg, g = grade(d), quiet = Math.abs(d) <= 1;
  return `<div class="r4${quiet ? ' r4--quiet' : ''}"><span class="r4__k">${ab}</span><span class="r4__v">${v}</span>${quiet ? '<span class="dv dv--quiet"><em></em></span>' : div(d)}<b class="r4__g" style="color:${quiet ? '#4d5566' : dirC(d)}">${g}</b></div>`;
};
const r4group = ([name, rows]) => `<div class="r3g"><h4>${name}</h4>${rows.map(r4row).join('')}</div>`;
const r4sum = () => {
  const by = (sign) => flat.map((r) => [r[1], r[2] - r[3]]).filter(([, d]) => sign * d >= 2).sort((a, b) => sign * (b[1] - a[1])).slice(0, 3).map(([l]) => l);
  return `<div class="r4sum"><p><b style="color:${UP}">▲</b> Strong in ${by(1).join(', ')}</p><p><b style="color:${DOWN}">▼</b> Weak in ${by(-1).join(', ')}</p><p class="muted">Against the average driver on The Street.</p></div>`;
};
const r4stats = (cols) => `<div class="r3head"><h2>Stats</h2><span class="r3btn">Detail</span></div>${r4sum()}
  <div class="r3cols r3cols--${cols}"><div>${LINE.slice(0, 3).map(r4group).join('')}</div><div>${LINE.slice(3).map(r4group).join('')}</div></div>`;
const r4scout = `<h2>Scout's view</h2><div class="r4ceil"><div class="ladder ladder--sm">${['D', 'C', 'B', 'A', 'S'].map((g) => `<span class="rung ${g === 'A' || g === 'B' ? 'rung--on' : ''}" style="--g:${UP}">${g}</span>`).join('')}</div>
  <p class="small">Fog reckons Hoi-yan will grow into the hard jobs. <span class="muted">A second look narrows it to one letter.</span></p></div>`;
const lookB4 = `<section class="panel"><div class="body">${r3top}${r4stats(1)}${r4scout}</div></section>`;
const lookB4w = `<section class="panel"><div class="body">${r3top}<div class="r3wide"><div>${r3about}</div><div>${r4stats(2)}${r4scout}</div></div></div></section>`;

// ---- Round 5 (owner: "mockup the three states"): a name in another tong, on B4, as scouting reveals it -----------------------
// ui/tongs.js renderLeadName, moved to the 18 stats. Unscouted: the street word only, every row "?". First look (level 'seen'):
// stats exact, letters and bars, the ceiling as two letters, traits still hidden, the wage "about". Full ('full', the third
// look): traits, the ceiling as one letter, the exact wage. Somchai Suksawat, infiltrator, 24, with K&W Holdings; numbers made up.
const SLINE = [
  ['Weapons', [['SHO', 'Shooting', 6, 8], ['CQC', 'Close combat', 9, 8], ['MRK', 'Marksmanship', 7, 8]]],
  ['Tech', [['HAK', 'Hacking', 12, 9], ['DEM', 'Demolitions', 6, 6], ['PIL', 'Piloting', 3, 6]]],
  ['Support', [['MED', 'Medical', 5, 5], ['TMW', 'Teamwork', 9, 8], ['LDR', 'Leadership', 5, 6]]],
  ['Physical', [['END', 'Endurance', 7, 10], ['STR', 'Strength', 8, 8], ['AGI', 'Agility', 13, 10], ['SPD', 'Speed', 11, 10], ['STL', 'Stealth', 17, 12]]],
  ['Mental', [['NRV', 'Nerve', 13, 10], ['AWR', 'Awareness', 12, 10], ['JDG', 'Judgement', 'Sharp', null], ['SOC', 'Social', 8, 9]]],
];
const sflat = SLINE.flatMap(([, r]) => r).filter((r) => typeof r[2] === 'number');
const r5row = (known) => ([ab, , v, avg]) => {
  if (!known) return `<div class="r4 r4--quiet r5--unk"><span class="r4__k">${ab}</span><span class="r4__v">?</span><span class="dv dv--quiet"></span><b class="r4__g" style="color:#3b4250">?</b></div>`;
  if (typeof v === 'string') return `<div class="r4"><span class="r4__k">${ab}</span><span class="r4__w" style="color:var(--a2)">${v}</span></div>`;
  return r4row([ab, null, v, avg]);
};
const r5stats = (known) => {
  const by = (sign) => sflat.map((r) => [r[1], r[2] - r[3]]).filter(([, d]) => sign * d >= 2).sort((a, b) => sign * (b[1] - a[1])).slice(0, 3).map(([l]) => l);
  const sum = known ? `<div class="r4sum"><p><b style="color:${UP}">▲</b> Strong in ${by(1).join(', ')}</p><p><b style="color:${DOWN}">▼</b> Weak in ${by(-1).join(', ')}</p><p class="muted">Against the average infiltrator on The Street.</p></div>`
    : `<div class="r4sum"><p>The street says: <b style="color:var(--text);margin:0">a name to watch, one day.</b></p><p class="muted">No stats seen yet. A scouting trip shows them, graded against the infiltrators on The Street.</p></div>`;
  return `<div class="r3head"><h2>Stats</h2><span class="r3btn">Detail</span></div>${sum}
    <div class="r3cols r3cols--1">${SLINE.map(([name, rows]) => `<div class="r3g"><h4>${name}</h4>${rows.map(r5row(known)).join('')}</div>`).join('')}</div>`;
};
const r5traits = (lvl) => `<h2>Traits</h2>${lvl === 'full' ? '<div class="r3traits"><span>Ghost Step</span><span>Cold Read</span></div>'
  : '<div class="r3traits"><span class="unk">?</span><span class="unk">?</span></div><p class="small muted">A second look shows their traits.</p>'}`;
const r5ceil = (lit, line, sub) => `<h2>Development</h2><div class="r4ceil"><div class="ladder ladder--sm">${['D', 'C', 'B', 'A', 'S'].map((g) => `<span class="rung ${lit.includes(g) ? 'rung--on' : ''}" style="--g:${UP}">${lit.length ? g : '?'}</span>`).join('')}</div>
  <p class="small">${line}</p><p class="small muted">${sub}</p></div>`;
const r5name = (word) => `<section class="panel">${head('‹ Leads', 'Name // with K&amp;W Holdings')}
  <div class="who"><div class="face">SS</div><div><span class="badge">KW</span><h1>Somchai Suksawat</h1><p class="small">${word}</p></div></div>
  <dl class="facts"><div><dt>Role</dt><dd>Infiltrator</dd></div><div><dt>Age</dt><dd>24</dd></div><div><dt>Standing</dt><dd class="y">Known</dd></div><div><dt>Tong</dt><dd>K&amp;W</dd></div></dl></section>`;
const r5deal = (wage, scout) => `<section class="panel">${head('Deal', 'What it would take', 'Can sign today')}
  <div class="body"><p class="small">They want <b>${wage}</b> a week · all in today <b style="color:var(--warn)">¥3,400</b></p>${scout}</div></section>`;
const sendBtns = (what) => `<p class="eyebrow" style="margin-top:10px">${what}</p><div class="r3traits"><span>Jax</span><span>Fog</span><span>Wheels</span></div>`;
const r5know = (lvl, right, body) => `<section class="panel">${head('File', 'What we know', right)}<div class="body">${body}</div></section>`;
const state0 = r5name('A name to watch, one day.') + r5deal('about ¥400', sendBtns('Send someone to watch them (two days)'))
  + r5know('none', 'Street word only', r5stats(false) + r5traits('none') + r5ceil([], 'Not seen yet.', 'A first look shows how far they could go, as a range.'));
const state1 = r5name('A name to watch, one day.') + r5deal('about ¥400', sendBtns('Send someone for a second look (two days)'))
  + r5know('seen', 'Jax watched them · fresh', r5stats(true) + r5traits('seen') + r5ceil(['A', 'S'], 'Jax reckons Somchai could be top-tier, the kind a crew builds its biggest jobs around.', 'A first look. First looks can be wrong about how far they will go; a second narrows it.'));
const state3 = r5name('A name to watch, one day.') + r5deal('¥420', '<p class="small muted" style="margin-top:8px">We have the full picture.</p>')
  + r5know('full', 'Three looks · fresh', r5stats(true) + r5traits('full') + r5ceil(['A'], 'Built for the big jobs.', 'A sure read.'));

// ---- Round 6 (owner: "That's too unclear, why don't we just have it show up in the same way as it would for our runners"):
// no grades. A tong name's stats in our runners' glance (ui/crew.js statGlance: two columns, 20 segments, green from 10, gold from
// 16), revealed by scouting as round 5. Development in words, as on our runners' pages.
const gBand = (v) => (v >= 18 ? 'elite' : v >= 16 ? 'great' : v >= 10 ? 'good' : '');
const gStrip = (known) => ([ab, , v]) => {
  if (known && typeof v === 'string') return `<div class="gl gl--word"><i>${ab}</i><span>${v}</span></div>`;
  const n = known ? v : 0;
  return `<div class="gl${known ? ` gl--${gBand(v)}` : ' gl--unk'}"><i>${ab}</i><span class="gl__seg">${Array.from({ length: 20 }, (_, i) => `<s${i < n ? ' class="on"' : ''}></s>`).join('')}</span><b>${known ? v : '?'}</b></div>`;
};
const gCol = (groups, known) => `<div>${groups.map(([name, rows]) => `<p class="gl__h">${name}</p>${rows.map(gStrip(known)).join('')}`).join('')}</div>`;
const gStats = (known, note) => `<div class="r3head"><h2>Stats</h2><span class="r3btn">Detail</span></div>
  <div class="glx">${gCol(SLINE.slice(0, 3), known)}${gCol(SLINE.slice(3), known)}</div>${note ? `<p class="small muted">${note}</p>` : ''}`;
const gDev = (line, sub) => `<h2>Development</h2><div class="ceil"><p class="small" style="margin:0">${line}</p><p class="small muted" style="margin:6px 0 0">${sub}</p></div>`;
const g0 = r5name('A name to watch, one day.') + r5deal('about ¥400', sendBtns('Send someone to watch them (two days)'))
  + r5know('none', 'Street word only', gStats(false, 'No stats seen yet. A scouting trip would show them.') + r5traits('none') + gDev('Not seen yet.', 'We only know what the street says.'));
const g1 = r5name('A name to watch, one day.') + r5deal('about ¥400', sendBtns('Send someone for a second look (two days)'))
  + r5know('seen', 'Jax watched them · fresh', gStats(true) + r5traits('seen') + gDev('Jax reckons Somchai could be top-tier, the kind a crew builds its biggest jobs around.', 'A first look. First looks can be wrong about how far they will go.'));
const g3 = r5name('A name to watch, one day.') + r5deal('¥420', '<p class="small muted" style="margin-top:8px">We have the full picture.</p>')
  + r5know('full', 'Three looks · fresh', gStats(true) + r5traits('full') + gDev('Somchai is built for the big jobs.', 'A sure read.'));

// ---- Round 7 (owner: "Last time you rated them S, A etc, can we see that somewhere on the page"): the stats stay as our
// runners' glance; the grades come back as a rank among the same role in our division, read in plain words. Two placements.
const RANKW = { S: 'among the best on The Street', A: 'better than most', B: 'middle of the pack', C: 'worse than most', D: 'among the worst' };
const GCOL = { S: '#ffd45e', A: '#5fe0a5', B: '#8a93a6', C: '#ff8a4c', D: '#ff4a4a' };
const sg = sflat.map(([ab, label, v, avg]) => ({ ab, label, g: grade(v - avg), d: v - avg }));
const chip = (x) => `<span class="gchip" style="--g:${GCOL[x.g]}"><b>${x.g}</b>${x.label}</span>`;
const rankKey = `<p class="small muted gkey">${['S', 'A', 'B', 'C', 'D'].map((g) => `<b style="color:${GCOL[g]}">${g}</b> ${RANKW[g]}`).join(' · ')}</p>`;
const overall = `<div class="gover"><b class="gover__l" style="--g:${GCOL[fitScore]}">${fitScore}</b><div><span class="eyebrow">As an infiltrator on The Street</span><p class="small" style="margin:2px 0 0">Better than most. Jax: "Quieter than any of them. Don't put a gun in their hands."</p></div></div>`;
// H1: a Scout's grades box under the stats.
const gradesBox = `<h2>Scout's grades</h2><div class="gbox">${overall}
  <p class="eyebrow" style="margin:12px 0 6px">Best at</p><div class="gchips">${sg.filter((x) => x.d >= 2).sort((a, b) => b.d - a.d).map(chip).join('')}</div>
  <p class="eyebrow" style="margin:12px 0 6px">Worst at</p><div class="gchips">${sg.filter((x) => x.d <= -2).sort((a, b) => a.d - b.d).map(chip).join('')}</div>
  ${rankKey}</div>`;
const h1 = r5name('A name to watch, one day.') + r5deal('about ¥400', sendBtns('Send someone for a second look (two days)'))
  + r5know('seen', 'Jax watched them · fresh', gStats(true) + gradesBox + r5traits('seen') + gDev('Jax reckons Somchai could be top-tier, the kind a crew builds its biggest jobs around.', 'A first look. First looks can be wrong about how far they will go.'));
// H2: a small letter after each number in the glance, the overall grade above, the key below.
const gStripL = ([ab, , v, avg]) => {
  if (typeof v === 'string') return `<div class="gl gl--word glL"><i>${ab}</i><span>${v}</span></div>`;
  const g = grade(v - avg);
  return `<div class="gl glL gl--${gBand(v)}"><i>${ab}</i><span class="gl__seg">${Array.from({ length: 20 }, (_, i) => `<s${i < v ? ' class="on"' : ''}></s>`).join('')}</span><b>${v}</b><em style="color:${GCOL[g]}">${g}</em></div>`;
};
const gColL = (groups) => `<div>${groups.map(([name, rows]) => `<p class="gl__h">${name}</p>${rows.map(gStripL).join('')}`).join('')}</div>`;
const h2 = r5name('A name to watch, one day.') + r5deal('about ¥400', sendBtns('Send someone for a second look (two days)'))
  + r5know('seen', 'Jax watched them · fresh', `<div class="r3head"><h2>Stats</h2><span class="r3btn">Detail</span></div>${overall}
    <div class="glx">${gColL(SLINE.slice(0, 3))}${gColL(SLINE.slice(3))}</div><p class="small muted" style="margin-top:10px">The letter: how they rank among infiltrators on The Street.</p>${rankKey}`
    + r5traits('seen') + gDev('Jax reckons Somchai could be top-tier, the kind a crew builds its biggest jobs around.', 'A first look. First looks can be wrong about how far they will go.'));

// ---- Round 8 (owner: "Can the font look a bit cooler like an actual game character, also I don't think the info needs to be
// there, it can be there on click as a popup"): H1 with the letters as rank badges, in three looks; the key and the scout's line
// move to a sheet that opens on a tap (the iOS rule: nothing on hover). The ⓘ and every badge open it.
const rk = (g, big = false) => `<span class="rk rk--${g}${big ? ' rk--big' : ''}"><b>${g}</b></span>`;
const ichip = (x) => `<span class="ichip">${rk(x.g)}<span>${x.label}</span></span>`;
const gradesI = (style) => `<div class="iwrap iw--${style}"><div class="ihead"><h2>Scout's grades</h2><span class="iinfo" aria-label="What the grades mean">i</span></div>
  <div class="iover">${rk(fitScore, true)}<div><span class="eyebrow">Infiltrator</span><p class="iover__w">The Street</p></div></div>
  <div class="irow"><span class="eyebrow">Best at</span><div class="ichips">${sg.filter((x) => x.d >= 2).sort((a, b) => b.d - a.d).map(ichip).join('')}</div></div>
  <div class="irow"><span class="eyebrow">Worst at</span><div class="ichips">${sg.filter((x) => x.d <= -2).sort((a, b) => a.d - b.d).map(ichip).join('')}</div></div></div>`;
const sheet = (style) => `<div class="isheet__dim"></div><div class="isheet iw--${style}"><span class="isheet__x">✕</span><span class="eyebrow">Scout's grades</span>
  <p class="small" style="margin:6px 0 12px">How Somchai ranks among infiltrators on The Street.</p>
  ${['S', 'A', 'B', 'C', 'D'].map((g) => `<div class="isheet__r">${rk(g)}<span>${RANKW[g][0].toUpperCase() + RANKW[g].slice(1)}</span></div>`).join('')}
  <p class="small" style="margin:12px 0 0">Jax: "Quieter than any of them. Don't put a gun in their hands."</p>
  <p class="small muted" style="margin:6px 0 0">A first look. A second look shows their traits.</p></div>`;
const iPage = (style, sm = '') => r5know('seen', 'Jax watched them · fresh', gStats(true) + gradesI(style + sm) + r5traits('seen') + gDev('Jax reckons Somchai could be top-tier, the kind a crew builds its biggest jobs around.', 'A first look. First looks can be wrong about how far they will go.'));
const iStack = (style) => `<div class="ipane">${gradesI(style)}</div>`;

// ---- Round 9 (owner: "Can I see more variations, rather than just cyberpunk can I see some more cyberpunk variations and also
// some more anime style ones and then also some Chinese style ones"): nine badge looks on the small grades box, three families.
// Fonts from Google Fonts for the mockup only (Orbitron, Share Tech Mono, Bangers, Anton, M PLUS Rounded 1c, Ma Shan Zheng, Noto Serif TC).
const JIA = { S: '特', A: '甲', B: '乙', C: '丙', D: '丁' }; // the old Chinese grades: special, first, second, third, fourth
const vk = (g, big, glyph) => `<span class="vk vk--${g}${big ? ' vk--big' : ''}" style="--hi:var(--${g}hi);--mid:var(--${g}mid);--lo:var(--${g}lo)"><i></i><b data-l="${glyph ? glyph[g] : g}">${glyph ? glyph[g] : g}</b></span>`;
const vchip = (x, glyph) => `<span class="ichip">${vk(x.g, false, glyph)}<span>${x.label}</span></span>`;
const gradesV = (style, name, glyph) => `<div class="vbox v-${style}"><p class="vname">${name}</p>
  <div class="iover">${vk(fitScore, true, glyph)}<div><span class="eyebrow">Infiltrator</span><p class="iover__w">The Street</p></div></div>
  <div class="irow"><span class="eyebrow">Best at</span><div class="ichips">${sg.filter((x) => x.d >= 2).sort((a, b) => b.d - a.d).map((x) => vchip(x, glyph)).join('')}</div></div>
  <div class="irow"><span class="eyebrow">Worst at</span><div class="ichips">${sg.filter((x) => x.d <= -2).sort((a, b) => a.d - b.d).map((x) => vchip(x, glyph)).join('')}</div></div>
  <div class="vkey">${['S', 'A', 'B', 'C', 'D'].map((g) => vk(g, false, glyph)).join('')}</div></div>`;
const FAMS = [
  ['cyber', 'Cyberpunk', [['glitch', 'Glitch: an RGB-split letter on a scanline chip'], ['hud', 'HUD: a hexagon readout'], ['bracket', 'Bracket: a lit letter between brackets']]],
  ['anime', 'Anime', [['gacha', 'Gacha: a fat outlined letter with a sparkle'], ['persona', 'Burst: a slanted letter on a jagged shape'], ['shine', 'Shine: a rounded letter on rays']]],
  ['chinese', 'Chinese', [['seal', 'Seal: a cinnabar chop'], ['brush', 'Brush: an ink letter in a circle'], ['jia', '特甲乙丙丁: the old grades in a seal frame', JIA]]],
];
const round9 = FAMS.map(([id, title, looks]) => `<div class="round"><h2 style="margin:0">${title}</h2></div><div class="looks" id="F-${id}">${looks.map(([st, nm, gl]) => `<div class="look">${gradesV(st, nm, gl)}</div>`).join('')}</div>`).join('');

// ---- Round 10 (owner, on the smaller metal / neon / rank letter: "can I see more variations along these lines"): six more in
// the same family (Rajdhani, slanted, cut corners, the rank colours), small, on the whole File panel.
const wk = (g, big) => `<span class="wk wk--${g}${big ? ' wk--big' : ''}" style="--hi:var(--${g}hi);--mid:var(--${g}mid);--lo:var(--${g}lo)"><i></i><b data-l="${g}">${g}</b></span>`;
const wchip = (x) => `<span class="ichip">${wk(x.g)}<span>${x.label}</span></span>`;
const gradesW = (style) => `<div class="iwrap w-${style}"><div class="ihead"><h2>Scout's grades</h2><span class="iinfo">i</span></div>
  <div class="iover">${wk(fitScore, true)}<div><span class="eyebrow">Infiltrator</span><p class="iover__w" style="font-size:1.1rem">The Street</p></div></div>
  <div class="irow"><span class="eyebrow">Best at</span><div class="ichips">${sg.filter((x) => x.d >= 2).sort((a, b) => b.d - a.d).map(wchip).join('')}</div></div>
  <div class="irow"><span class="eyebrow">Worst at</span><div class="ichips">${sg.filter((x) => x.d <= -2).sort((a, b) => a.d - b.d).map(wchip).join('')}</div></div>
  <div class="vkey">${['S', 'A', 'B', 'C', 'D'].map((g) => wk(g)).join('')}</div></div>`;
const W_LOOKS = [['darkmetal', 'Dark metal: a dark plate, a lit edge, a metal letter'], ['cutout', 'Cut-out: the letter cut through a solid plate'],
  ['split', 'Split: a plate in two tones, a white letter'], ['tag', 'Tag: a dark tab with a coloured stripe'],
  ['diamond', 'Diamond: a turned plate'], ['foil', 'Foil: the metal plate with a sheen, S in holo']];
const wPage = (st, nm) => `<div class="look"><h3>${nm}</h3>${r5know('seen', 'Jax watched them · fresh', gStats(true) + gradesW(st) + r5traits('seen') + gDev('Jax reckons Somchai could be top-tier, the kind a crew builds its biggest jobs around.', 'A first look. First looks can be wrong about how far they will go.'))}</div>`;
const round10 = `<div class="looks" id="W-1">${W_LOOKS.slice(0, 3).map(([a, b]) => wPage(a, b)).join('')}</div><div class="looks" id="W-2">${W_LOOKS.slice(3).map(([a, b]) => wPage(a, b)).join('')}</div>`;

// ---- Round 11 (owner, on round 8's bare rank letter: "Can we try the naked letter variations and one in destiny style"): six
// letters with no plate, the same small grades box; then one in the style of a sci-fi shooter's tracker (a square tile with a
// thin frame, the stat's name, a bar with its fill and number), in a plain sans (Inter, mockup only).
const N_LOOKS = [['chrome', 'Chrome: a hard horizon through the letter'], ['hollow', 'Hollow: the outline only, lit'],
  ['extrude', 'Extrude: a solid letter with depth'], ['glow', 'Glow: a bare neon letter'],
  ['slash', 'Slash: a stroke of colour behind it'], ['speed', 'Speed: a gradient letter with speed lines']];
const gradesN = (style, name) => `<div class="vbox n-${style}"><p class="vname">${name}</p>
  <div class="iover">${wk(fitScore, true)}<div><span class="eyebrow">Infiltrator</span><p class="iover__w" style="font-size:1.1rem">The Street</p></div></div>
  <div class="irow"><span class="eyebrow">Best at</span><div class="ichips">${sg.filter((x) => x.d >= 2).sort((a, b) => b.d - a.d).map(wchip).join('')}</div></div>
  <div class="irow"><span class="eyebrow">Worst at</span><div class="ichips">${sg.filter((x) => x.d <= -2).sort((a, b) => a.d - b.d).map(wchip).join('')}</div></div>
  <div class="vkey">${['S', 'A', 'B', 'C', 'D'].map((g) => wk(g)).join('')}</div></div>`;
const sv = Object.fromEntries(sflat.map(([ab, , v]) => [ab, v]));
const dTile = (g, big) => `<span class="dt${big ? ' dt--big' : ''}" style="--hi:var(--${g}hi);--mid:var(--${g}mid);--lo:var(--${g}lo)"><b>${g}</b></span>`;
const dRow = (x) => `<div class="drow">${dTile(x.g)}<div class="drow__m"><p>${x.label}</p><div class="dbar" style="--mid:var(--${x.g}mid)"><i style="width:${sv[x.ab] * 5}%"></i><span>${RANKW[x.g][0].toUpperCase() + RANKW[x.g].slice(1)}</span><em>${sv[x.ab]} / 20</em></div></div></div>`;
const gradesD = () => `<div class="iwrap dstyle"><div class="ihead"><h2>Scout's grades</h2><span class="iinfo">i</span></div>
  <div class="drow drow--big">${dTile(fitScore, true)}<div class="drow__m"><p>Infiltrator</p><div class="dbar" style="--mid:var(--${fitScore}mid)"><i style="width:75%"></i><span>The Street · ${RANKW[fitScore]}</span></div></div></div>
  <p class="dhead">Best at</p>${sg.filter((x) => x.d >= 2).sort((a, b) => b.d - a.d).map(dRow).join('')}
  <p class="dhead">Worst at</p>${sg.filter((x) => x.d <= -2).sort((a, b) => a.d - b.d).map(dRow).join('')}</div>`;
const round11 = `<div class="looks" id="N-1">${N_LOOKS.slice(0, 3).map(([a, b]) => `<div class="look">${gradesN(a, b)}</div>`).join('')}</div>
<div class="looks" id="N-2">${N_LOOKS.slice(3).map(([a, b]) => `<div class="look">${gradesN(a, b)}</div>`).join('')}</div>
<div class="looks"><div class="look" id="D1"><h3>Tracker style, the grades box</h3><div class="ipane">${gradesD()}</div></div>
<div class="look" id="D1page"><h3>Tracker style, on the page</h3>${r5know('seen', 'Jax watched them · fresh', gStats(true) + gradesD() + r5traits('seen') + gDev('Jax reckons Somchai could be top-tier, the kind a crew builds its biggest jobs around.', 'A first look. First looks can be wrong about how far they will go.'))}</div></div>`;

// ---- Round 12 (owner: "Can I see this on the characters themselves"): the letters on the people. The Leads list as roster
// cards (portraits cut from docs/screenshots/2026-12-10-suppress-rake/18-crew.png), the overall rank on the portrait's corner,
// a small letter on each stat tile; and the name's page header with the rank beside the face. Three of round 11's bare letters.
const LEADS = [
  { face: 'face-1.png', name: 'Somchai Suksawat', nick: 'Ghost', sub: 'infiltrator · 24 · K&amp;W', tag: 'first look', g: fitScore, tiles: [['STL', 17, 'S'], ['AGI', 13, 'A'], ['HAK', 12, 'A']] },
  { face: 'face-2.png', name: 'Ah-fat Leung', nick: 'Kettle', sub: 'muscle · 27 · Jade Lotus', tag: 'sure read', g: 'B', tiles: [['SHO', 13, 'A'], ['STR', 12, 'B'], ['NRV', 7, 'C']] },
  { face: 'face-3.png', name: 'Mei Tsang', nick: 'Static', sub: 'tech · 20 · K&amp;W', tag: 'not seen', g: null, tiles: [['HAK', '?'], ['STL', '?'], ['NRV', '?']] },
];
const lcard = (l) => `<div class="lcard"><div class="lface"><img src="${l.face}" alt="">${l.g ? wk(l.g, true) : ''}</div><div class="lmain">
  <p class="lname">${l.name} <q>"${l.nick}"</q></p><p class="lsub">${l.sub}</p><span class="ltag${l.g ? '' : ' ltag--q'}">${l.tag}</span>
  <div class="ltiles">${l.tiles.map(([ab, v, g]) => `<div class="ltile"><i>${ab}</i><b>${v}</b>${g ? wk(g) : ''}</div>`).join('')}</div></div></div>`;
const lhead = `<section class="panel">${head('‹ Leads', 'Name // with K&amp;W Holdings')}
  <div class="who lwho"><div class="lface lface--big"><img src="face-1.png" alt="">${wk(fitScore, true)}</div><div><span class="badge">KW</span><h1>Somchai Suksawat</h1><p class="small">Infiltrator · <b>better than most</b> on The Street</p></div></div></section>`;
const lcol = (st, nm) => `<div class="look l-${st}"><h3>${nm}</h3>${lhead}<section class="panel">${head('Roster', 'Leads (3)')}<div class="body">${LEADS.map(lcard).join('')}</div></section></div>`;
const round12 = `<div class="looks" id="L-1">${lcol('extrude', 'Extrude')}${lcol('glow', 'Glow')}${lcol('chrome', 'Chrome')}</div>`;
// The rest (owner: "Please show the other variations"): hollow, slash, speed, round 8's rank letter, and the tracker tile.
const L2 = [['hollow', 'Hollow'], ['slash', 'Slash'], ['speed', 'Speed'], ['rank', 'Rank letter (round 8)'], ['tracker', 'Tracker tile']];
const round12b = `<div class="looks" id="L-2">${L2.map(([a, b]) => lcol(a, b)).join('')}</div>`;

// ---- Round 13 (owner: "I think we have to rule out any with the background, for me extrude right now, but try more destiny type
// and cyberpunk types"): bare letters only, on the people. Three after a sci-fi shooter's clean UI (thin sans, a diamond, a
// rarity line), three after a cyberpunk RPG's (colour split, corner ticks, a sliced letter). Extrude beside them.
const L3 = [['dpow', 'Power: a thin letter after a diamond'], ['dline', 'Rarity line: a white letter on a line of colour'], ['ddia', 'Emblem: a letter in a diamond outline'],
  ['cgl', 'Split: a red and cyan split'], ['ccor', 'Corners: the letter in corner ticks'], ['csl', 'Slice: a glitch slice through it']];
const lcol3 = (st, nm) => lcol(st, nm).replace('class="look l-', 'class="look lb l-');
const round13 = `<div class="looks" id="L-3">${L3.map(([a, b]) => lcol3(a, b)).join('')}</div>`;

// ---- Round 14 (owner: "could I see it smaller in the bottom right of the portrait, extrude and split. The problem with the
// others is it can only be the letter or a small pattern next to it, because otherwise it takes up too much of the portrait"):
// the portrait's letter smaller and inside the portrait's bottom-right corner, at two sizes.
const P4 = [['extrude', 'Extrude, small', 'ps1', lcol], ['extrude', 'Extrude, smaller', 'ps2', lcol], ['cgl', 'Split, small', 'ps1', lcol3], ['cgl', 'Split, smaller', 'ps2', lcol3]];
const round14 = `<div class="looks" id="L-4">${P4.map(([st, nm, ps, f], i) => f(st, nm).replace('class="look ', `id="P4-${i + 1}" class="look ${ps} `)).join('')}</div>`;

// ---- Round 15 (owner: "Are there other flat styles, cyberpunk-like, that might be good there, and the S should definitely be a
// different colour at least"): flat letters only, small in the portrait's corner. Every letter in its rank's colour (round 14's
// split drew them near-white, so S read like the rest); S a clear gold, C pushed toward red-orange so the two part.
const L5 = [['xsplit', 'Split, in colour'], ['xoff', 'Offset: a flat red print behind'], ['xscan', 'Scanlines through the letter'],
  ['xcut', 'Cut: a diagonal gap'], ['xcur', 'Cursor: a block after it'], ['xstripe', 'Stripe: a bar before it']];
const lcol5 = (st, nm) => `<div class="look lb ps1 lx l-${st}" id="X-${st}"><h3>${nm}</h3><section class="panel">${head('Roster', 'Leads (3)')}<div class="body">${LEADS.slice(0, 2).map(lcard).join('')}</div></section>
  <section class="panel">${head('Ranks', 'S to D')}<div class="pstrip">${['S', 'A', 'B', 'C', 'D'].map((g, i) => `<div class="lface"><img src="face-${(i % 3) + 1}.png" alt="">${wk(g, true)}</div>`).join('')}</div></section></div>`;
const round15 = `<div class="looks" id="L-5a">${L5.slice(0, 3).map(([a, b]) => lcol5(a, b)).join('')}</div><div class="looks" id="L-5b">${L5.slice(3).map(([a, b]) => lcol5(a, b)).join('')}</div>`;

// ---- Round 16 (owner: "Split through letter and diagonal gap, closer to the bottom right corner; will it appear in other
// screens, if so please show. Can I also see the same variations with more tilted versions"). (a) Round 15's six, tighter in the
// corner and slanted harder. (b) Split and cut on every screen that shows another tong's name with a face: a tong's table, New on
// the street, the Anchor's slate (which already chalks its own S to D), and the Sign sheet. Names here are mockup placeholders.
const round16a = `<div class="looks" id="L-6a">${L5.slice(0, 3).map(([a, b]) => lcol5(a, b + ', tilted').replace(`class="look lb ps1 lx l-${a}" id="X-${a}"`, `class="look lb ps1 lx tight tilt l-${a}" id="T-${a}"`)).join('')}</div>
<div class="looks" id="L-6b">${L5.slice(3).map(([a, b]) => lcol5(a, b + ', tilted').replace(`class="look lb ps1 lx l-${a}" id="X-${a}"`, `class="look lb ps1 lx tight tilt l-${a}" id="T-${a}"`)).join('')}</div>`;
const sface = (n, g, cls = 'lface--sm') => `<div class="lface ${cls}"><img src="face-${n}.png" alt="">${g ? wk(g, true) : ''}</div>`;
const trow = (n, g, name, sub, read) => `<div class="trow">${sface(n, g)}<div class="trow__m"><p class="lname">${name}</p><p class="lsub" style="margin:0">${sub}</p></div><span class="trow__r${g ? '' : ' q'}">${read}</span></div>`;
const btile = (n, g, name, anchor) => `<div class="btile">${sface(n, g, '')}<p class="lname" style="font-size:.9rem">${name}</p><p class="bchalk">Anchor: <b>${anchor}</b></p></div>`;
const scr = (st, nm) => `<div class="look lb ps1 lx tight l-${st}" id="SC-${st}"><h3>${nm}</h3>
  <section class="panel">${head('Jade Lotus', 'The table')}<div class="body">
    ${trow(1, 'S', 'Lai Wing-yan "Hush"', 'infiltrator · 26', 'sure read')}${trow(2, 'A', 'Ah-fat Leung "Kettle"', 'muscle · 27', 'first look')}
    ${trow(3, 'C', 'Tam Kwok "Fuse"', 'tech · 31', 'first look')}${trow(1, null, 'Bo Chen "Lull"', 'medic · 22', 'not seen')}</div></section>
  <section class="panel">${head('City › Tongs', 'New on the street')}<div class="body">
    ${trow(2, 'B', 'Kit Ho "Static"', 'driver · 19', 'first look')}${trow(3, 'D', 'Ping Yau "Brick"', 'muscle · 18', 'first look')}${trow(1, null, 'Ming Lo "Chalk"', 'tech · 20', 'not seen')}</div></section>
  <section class="panel">${head('Book', "The Anchor's slate")}<div class="body"><div class="bgrid">
    ${btile(1, 'A', 'Somchai', 'A')}${btile(2, 'B', 'Kettle', 'S')}${btile(3, 'S', 'Hush', 'A')}${btile(1, null, 'Lull', 'B')}</div>
    <p class="small muted" style="margin:8px 0 0">The corner letter is our scout's; the chalk under it is the Anchor's. Kettle: chalked S, our scout says B.</p></div></section>
  <section class="panel">${head('Sign', 'Somchai Suksawat')}<div class="body"><div class="who" style="padding:0">${sface(1, 'A', 'lface--big')}<div><p class="lname">Sign Somchai?</p><p class="lsub" style="margin:2px 0">About ¥400 a week · ¥3,400 today</p><p class="small" style="margin:0">Jax: better than most on The Street.</p></div></div>
    <div class="r3traits" style="margin-top:10px"><span>Sign</span><span>Not now</span></div></div></section></div>`;
const round16b = `<div class="looks" id="L-6c">${scr('xsplit', 'Split, on the other screens')}${scr('xcut', 'Cut, on the other screens')}</div>`;

// ---- Round 17 (owner: "Can I see regular scanlines [and] diagonal as the two top choices. Can I see a combined version of these,
// the originals and variations spinning off these choices"): straight (not tilted), tight in the corner. Scanline and cut
// variants, then the two combined. Each: the name's page face, five faces S to D, and three stat tiles.
const V17 = [
  ['scan', 'Scanlines (round 15)'], ['scanfine', 'Scanlines, fine'], ['scanthick', 'Scanlines, thick'], ['scanhalf', 'Scanlines, lower half'], ['scandiag', 'Scanlines, on the slant'],
  ['cut', 'Diagonal cut (round 15)'], ['cutrev', 'Cut, the other way'], ['cutdouble', 'Two cuts'], ['cutseam', 'Cut, a red seam'],
  ['combo', 'Combined: scanlines and a cut'], ['combohalf', 'Combined: solid above the cut, scanlines below'], ['comboseam', 'Combined: scanlines and a red seam'],
];
const vcard = (st, nm) => `<div class="look lb ps1 lx tight vx v-${st}" id="V-${st}"><h3>${nm}</h3><section class="panel"><div class="body vbody">
  <div class="vtop">${sface(1, 'A', 'lface--big')}<div class="ltiles" style="flex:1;margin:0">${[['STL', 17, 'S'], ['HAK', 12, 'A'], ['NRV', 7, 'C']].map(([ab, v, g]) => `<div class="ltile"><i>${ab}</i><b>${v}</b>${wk(g)}</div>`).join('')}</div></div>
  <div class="pstrip vstrip">${['S', 'A', 'B', 'C', 'D'].map((g, i) => `<div class="lface"><img src="face-${(i % 3) + 1}.png" alt="">${wk(g, true)}</div>`).join('')}</div>
  <div class="vspec">${['S', 'A', 'B', 'C', 'D'].map((g) => wk(g, true)).join('')}</div></div></section></div>`;
const round17 = `<div class="looks" id="L-7a">${V17.slice(0, 5).map(([a, b]) => vcard(a, b)).join('')}</div>
<div class="looks" id="L-7b">${V17.slice(5, 9).map(([a, b]) => vcard(a, b)).join('')}</div>
<div class="looks" id="L-7c">${V17.slice(9).map(([a, b]) => vcard(a, b)).join('')}</div>`;

// ---- Round 18 (owner, on why not scanlines and a cut: "Well can I see it at the small view to check"): the combined look at the
// sizes it would really be used, on the other screens, beside a fixed combine (thick lines, a narrow cut the other way) and the
// red seam, plain and with scanlines.
const V18 = [['combo', 'Scanlines and a cut (round 17)'], ['combofix', 'Scanlines and a cut, fixed: thick lines, a narrow cut the other way'], ['cutseam', 'Red seam'], ['comboseam', 'Scanlines and a red seam']];
const scrV = (v, nm) => scr('none', nm).replace('class="look lb ps1 lx tight l-none" id="SC-none"', `class="look lb ps1 lx tight vx v-${v}" id="SV-${v}"`)
  .replace('<section class="panel">', `<section class="panel">${head('Roster', 'Leads')}<div class="body">${LEADS.slice(0, 2).map(lcard).join('')}</div></section><section class="panel">`);
const round18 = `<div class="looks" id="L-8">${V18.map(([a, b]) => scrV(a, b)).join('')}</div>`;

// ---- Round 19 (owner: "and can the S have a very thin purple outline"): round 18's fixed combine, S only with a thin purple
// edge drawn under its fill (so about half a pixel shows), on the small screens and large.
const round19 = `<div class="looks" id="L-9">${vcard('combofix', 'Fixed combine, the S edged in purple').replace('id="V-combofix"', 'id="V9-card"').replace('vx v-combofix', 'vx v-combofix spurple')}</div><div class="looks">
${scrV('combofix', 'Fixed combine, the S edged in purple, at real size').replace('id="SV-combofix"', 'id="SV9"').replace('vx v-combofix', 'vx v-combofix spurple')}</div>`;

// ---- Round 20 (owner: "could the slate use a different judgement system since it's more like form?" then "Ok mockup how it
// looks with this"): the Anchor's slate drops its letters for chalk tallies of 正 (the street's talk, five strokes to one, each
// with a word), so S to D belongs to our scout alone. The slate, a name's page, and the key. Names are mockup placeholders.
const TALLY = ['M8 8H32', 'M20 8V32', 'M20 20H30', 'M11 20V32', 'M5 32H35'];
const tally = (n, size = 34) => `<svg class="tally" width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true"><g filter="url(#chalk)">${TALLY.map((d, i) => `<path d="${d}" class="${i < n ? 'on' : 'off'}"/>`).join('')}</g></svg>`;
const TALK = [[5, 'Talk of the city'], [4, 'Hot'], [3, 'Rising'], [2, 'Known'], [1, 'Whispered']];
const seal20 = (t, c) => `<span class="sseal" style="background:${c}">${t}</span>`;
const stile = (face, g, name, seal, move, tag) => `<div class="stile2"><div class="lface lface--sm"><img src="face-${face}.png" alt="">${g ? wk(g, true) : ''}</div>${seal}${move ? `<i class="mv2 mv2--${move === '▼' ? 'down' : 'up'}">${move}</i>` : ''}<span class="tname">${name}</span>${tag ? `<span class="ttag">${tag}</span>` : ''}</div>`;
const JL = seal20('JL', '#2f8f6a'), KW = seal20('KW', '#8a5a2b'), RD = seal20('RD', '#7a2f4f'), OUR = seal20('◆', '#1f6f7a');
const SLATE = [
  [5, [[2, 'B', 'Kettle', JL, '▲', 'rated too high'], [3, null, 'Brass', RD, '', '']]],
  [4, [[1, 'S', 'Hush', JL, '', ''], [2, null, 'Vine', KW, '▼', ''], [3, null, 'Drizzle', OUR, '▲', '']]],
  [3, [[3, null, 'Fuse', JL, 'NEW', ''], [1, 'A', 'Tally', RD, '', '']]],
  [2, [[1, 'A', 'Somchai', KW, '', 'rated too low'], [2, null, 'Lull', JL, '', ''], [3, 'C', 'Pick', KW, '▼', '']]],
  [1, [[2, null, 'Static', RD, '', ''], [1, 'B', 'Ming', KW, 'NEW', '']]],
];
const slate20 = `<section class="panel">${head('‹ Tongs', "Book // The Anchor's slate", 'Chalked Monday')}<div class="body">
  <div class="bk20"><div class="bk20__t">${tally(5, 44)}<div><h1 class="bk20__h">The Anchor's Book</h1><p class="small muted" style="margin:4px 0 0">Once a month, the Brass Anchor's elders chalk up the runners the street is talking about, judging by fame, recent form and age. Because it's their own judgement, some runners are overrated and others underrated. To know how good someone really is, scout them yourself.</p></div></div></div>
  <div class="slate2">${SLATE.map(([n, tiles]) => `<div class="band2"><div class="band2__k">${tally(n)}<span>${TALK.find((t) => t[0] === n)[1]}</span></div><div class="band2__names">${tiles.map((t) => stile(...t)).join('')}</div></div>`).join('')}</div>
  <div class="key20 key20--2"><span class="key20__i">${tally(3, 26)}</span><span>Chalk: what the street is saying about them.</span><span class="key20__i">${wk('A', true)}</span><span>A letter on a face: what our scout saw for themselves.</span></div></div></section>`;
const name20 = `<section class="panel">${head('‹ Leads', 'Name // with K&amp;W Holdings')}
  <div class="who lwho"><div class="lface lface--big"><img src="face-1.png" alt="">${wk('A', true)}</div><div><span class="badge">KW</span><h1>Somchai Suksawat</h1><p class="small" style="margin:2px 0 0">Infiltrator · 24</p></div></div>
  <div class="body" style="padding-top:0"><div class="two20">
    <div class="two20__c"><span class="eyebrow">Our scout</span><div class="two20__v">${wk('A', true)}<span>Better than most</span></div><p class="small muted" style="margin:4px 0 0">From Jax's first look.</p></div>
    <div class="two20__c"><span class="eyebrow">The Anchor's slate</span><div class="two20__v">${tally(2, 34)}<span>Known</span></div><p class="small muted" style="margin:4px 0 0">Chalked this month.</p></div></div>
    <p class="small" style="margin:12px 0 0">From what we have seen, the slate rates them too low.</p></div></section>`;
const sheet20 = `<section class="panel">${head('Grades', 'What the marks mean')}<div class="body">
  <p class="eyebrow" style="margin:0 0 6px">Our scout's letter, S to D</p>
  <p class="small" style="margin:0 0 10px">How good they are right now, compared with runners across the whole city. Only names we have scouted get a letter, and a first look can be wrong.</p>
  <div class="key20" style="margin:0 0 14px;border:0;padding:0">${['S', 'A', 'B', 'C', 'D'].map((g) => wk(g, true)).join('')}</div>
  <p class="eyebrow" style="margin:0 0 6px">The Anchor's chalk</p>
  <p class="small" style="margin:0 0 10px">How much the street is talking about them this month. The elders judge this from fame, recent form and age, and from their own taste.</p>
  ${TALK.map(([n, w]) => `<div class="talkrow">${tally(n, 28)}<span>${w}</span></div>`).join('')}</div></section>`;
const round20 = `<svg width="0" height="0" style="position:absolute"><filter id="chalk"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6"/></filter></svg>
<div class="looks" id="L-20"><div class="look lb ps1 lx tight vx v-combofix" id="R20-slate"><h3>The Anchor's slate, in chalk</h3>${slate20}</div>
<div class="look lb ps1 lx tight vx v-combofix" id="R20-name"><h3>A name's page: both judges</h3>${name20}</div>
<div class="look lb ps1 lx tight vx v-combofix" id="R20-key"><h3>The key (opens on a tap)</h3>${sheet20}</div></div>`;

// ---- Round 21 (owner: "should they just have the rating as a top list, 1-10, 11-20 ... like the form list: the best are
// always near the top depending on form ... the clearest best should be in and around where they deserve"; then "yes please"
// to a top 50): the Anchor's list, fifty places in bands of ten, ranked mostly by true ability, moved by form and fame. Our
// scout's letter stays on the faces of names we have scouted. Names are mockup placeholders.
const R = (n, face, g, name, nick, role, tong, seal, move, tag = '') => ({ n, face, g, name, nick, role, tong, seal, move, tag });
const TOP = [
  R(1, 1, 'S', 'Lai Wing-yan', 'Hush', 'infiltrator', 'Jade Lotus', JL, '='), R(2, 3, null, 'Wong Tai', 'Brass', 'muscle', 'Red Door', RD, '▲1'),
  R(3, 2, null, 'Cheung Lok', 'Vine', 'tech', 'K&amp;W', KW, '▼1'), R(4, 3, null, 'Ho Man-kit', 'Ash', 'driver', 'Red Door', RD, '='),
  R(5, 1, 'S', 'Siu Pak', 'Lantern', 'leader', 'Jade Lotus', JL, '▲2'), R(6, 2, 'B', 'Ah-fat Leung', 'Kettle', 'muscle', 'Jade Lotus', JL, '▲4', 'From what we have seen, the list has them too high.'),
  R(7, 3, null, 'Mok Yee', 'Pin', 'medic', 'K&amp;W', KW, '▼2'), R(8, 1, null, 'Tse Wai', 'Cinder', 'infiltrator', 'Red Door', RD, 'NEW'),
  R(9, 2, null, 'Fung Sum', 'Reed', 'tech', 'K&amp;W', KW, '▼3'), R(10, 3, null, 'Kwan Ho', 'Gutter', 'muscle', 'Jade Lotus', JL, '='),
];
const NEXT = [
  R(11, 1, null, 'Yip Chun', 'Mote', 'driver', 'K&amp;W', KW, '▲1'), R(12, 2, null, 'Man-wai Cheung', 'Drizzle', 'medic', 'ours', OUR, '▲5'),
  R(13, 3, null, 'Lo Kin', 'Chalk', 'tech', 'Red Door', RD, '▼1'), R(14, 1, null, 'Poon Sze', 'Kite', 'infiltrator', 'Jade Lotus', JL, '='),
  R(15, 2, null, 'Chan Mei', 'Spool', 'tech', 'K&amp;W', KW, '▲2'),
];
const rrow = (r) => `<div class="rrow${r.tong === 'ours' ? ' rrow--ours' : ''}"><span class="rnum">${r.n}</span><div class="lface lface--sm"><img src="face-${r.face}.png" alt="">${r.g ? wk(r.g, true) : ''}</div>
  <div class="rmain"><p class="lname">${r.name} <q>"${r.nick}"</q></p><p class="lsub" style="margin:0">${r.seal} ${r.role} · ${r.tong === 'ours' ? 'one of ours' : r.tong}</p>${r.tag ? `<p class="rtag">${r.tag}</p>` : ''}</div>
  <span class="rmove rmove--${r.move.startsWith('▲') ? 'up' : r.move.startsWith('▼') ? 'down' : r.move === 'NEW' ? 'new' : 'same'}">${r.move === '=' ? '–' : r.move}</span></div>`;
const shut = (band, note) => `<div class="rband rband--shut"><span class="rband__h">${band}</span><span class="rband__n">${note}</span><span class="rband__go">›</span></div>`;
const list21 = `<section class="panel">${head('‹ Tongs', "Book // The Anchor's list", 'Month 3')}<div class="body">
  <h1 class="bk20__h">The Anchor's Book</h1>
  <p class="small muted" style="margin:6px 0 12px">Once a month, the Brass Anchor's elders rank the city's fifty best runners. They go mostly by how good each runner is, then move them up or down for recent form and fame. Because it's their own judgement, some sit a few places too high and others a few too low. To see someone's stats, traits and how far they could grow, scout them yourself.</p>
  <div class="filters2"><span class="on">All</span><span>Ours</span><span>Leads</span><span>Free</span></div>
  <div class="rband"><span class="rband__h">1 to 10</span>${TOP.map(rrow).join('')}</div>
  <div class="rband"><span class="rband__h">11 to 20</span>${NEXT.map(rrow).join('')}<p class="small muted" style="margin:8px 0 0">Five more. Tap to see them all.</p></div>
  ${shut('21 to 30', '1 of ours')}${shut('31 to 40', '1 lead: Somchai')}${shut('41 to 50', '2 new this month')}
  <p class="small muted" style="margin:12px 0 0">A letter on a face is what our scout saw. Only names we have scouted have one.</p></div></section>`;
const name21 = `<section class="panel">${head('‹ Leads', 'Name // with K&amp;W Holdings')}
  <div class="who lwho"><div class="lface lface--big"><img src="face-1.png" alt="">${wk('A', true)}</div><div><span class="badge">KW</span><h1>Somchai Suksawat</h1><p class="small" style="margin:2px 0 0">Infiltrator · 24</p></div></div>
  <div class="body" style="padding-top:0"><div class="two20">
    <div class="two20__c"><span class="eyebrow">Our scout</span><div class="two20__v">${wk('A', true)}<span>Better than most</span></div><p class="small muted" style="margin:4px 0 0">From Jax's first look.</p></div>
    <div class="two20__c"><span class="eyebrow">The Anchor's list</span><div class="two20__v"><span class="rbig">34</span><span>in the city</span></div><p class="small muted" style="margin:4px 0 0">Up 3 places since last month.</p></div></div>
    <p class="small" style="margin:12px 0 0">Our scout and the list roughly agree.</p></div></section>`;
const key21 = `<section class="panel">${head('Grades', 'What the marks mean')}<div class="body">
  <p class="eyebrow" style="margin:0 0 6px">Our scout's letter, S to D</p>
  <p class="small" style="margin:0 0 10px">How good they are right now, compared with runners across the whole city. Only names we have scouted get a letter, and a first look can be wrong.</p>
  <div class="key20" style="margin:0 0 14px;border:0;padding:0">${['S', 'A', 'B', 'C', 'D'].map((g) => wk(g, true)).join('')}</div>
  <p class="eyebrow" style="margin:0 0 6px">The Anchor's list, 1 to 50</p>
  <p class="small" style="margin:0 0 8px">Where the elders rank them among the city's fifty best this month. The best runners stay near the top; form and fame move them a few places either way.</p>
  <p class="small" style="margin:0">Someone not on the list is outside the top fifty, not necessarily bad. Most runners never make it.</p></div></section>`;
const round21 = `<div class="looks" id="L-21"><div class="look lb ps1 lx tight vx v-combofix" id="R21-list"><h3>The Anchor's list, top 50</h3>${list21}</div>
<div class="look lb ps1 lx tight vx v-combofix" id="R21-name"><h3>A name's page: our scout and the list</h3>${name21}</div>
<div class="look lb ps1 lx tight vx v-combofix" id="R21-key"><h3>The key (opens on a tap)</h3>${key21}</div></div>`;

// ---- Round 22 (owner, on the list's row faces: "I'd just debate, the S looks easy to tell?"): at 44 px the cut runs along the
// S's spine and it reads like a "$". Four fixes for the small faces only, each on a row of S to D.
const F22 = [['', 'As now: 1.1rem, scanlines and a cut'], ['z1', 'Bigger: 1.4rem'], ['z1 z2', 'Bigger, scanlines only (no cut when small)'], ['z1 z3', 'Bigger and solid, with a dark edge (effects only on big portraits)']];
const row22 = (cls, nm) => `<div class="r22 ${cls}"><p class="eyebrow" style="margin:0 0 6px">${nm}</p><div class="r22__f">${['S', 'A', 'B', 'C', 'D'].map((g, i) => `<div class="lface lface--sm"><img src="face-${(i % 3) + 1}.png" alt="">${wk(g, true)}</div>`).join('')}</div></div>`;
const round22 = `<div class="looks"><div class="look lb ps1 lx tight vx v-combofix" id="R22"><h3>The letter on a 44 px face: four fixes</h3><section class="panel"><div class="body">${F22.map(([c, n]) => row22(c, n)).join('')}</div></section></div></div>`;

// ---- Round 23 (owner: "I like the look of it, can I just see the S a little more solid?"): the S alone made more solid, the
// other letters as they are. Each on a list row at its real size, and large beside an A for comparison.
const S23 = [['', 'As now'], ['s1', 'Thinner gaps between the lines'], ['s2', 'Thinner gaps, a narrower cut'], ['s3', 'Lines only, no cut'], ['s4', 'Solid top half, lines below']];
const row23 = (cls, nm) => `<div class="r23 ${cls}"><p class="eyebrow" style="margin:0 0 4px">${nm}</p>${rrow(TOP[0])}<div class="vspec" style="border:0;margin:0;padding:4px 0 0">${wk('S', true)}${wk('A', true)}</div></div>`;
const round23 = `<div class="looks"><div class="look lb ps1 lx tight vx v-combofix" id="R23"><h3>The S, more solid</h3><section class="panel"><div class="body">${S23.map(([c, n]) => row23(c, n)).join('')}</div></section></div></div>`;

const css = `
:root{--bg:#0a0c0f;--panel:#12151b;--panel-2:#161a21;--line:#2a303b;--text:#e9ecf1;--muted:#8a93a6;--accent:#ff3d5f;--a2:#3de8d8;--warn:#f2d541;
--display:'Rajdhani','Barlow Condensed','Arial Narrow',system-ui,sans-serif}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:15px/1.45 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;
background-image:linear-gradient(rgba(61,232,216,.025) 1px,transparent 1px),linear-gradient(90deg,rgba(61,232,216,.025) 1px,transparent 1px);background-size:32px 32px}
.intro{max-width:1240px;margin:0 auto;padding:24px 16px 8px}.intro h1{font-family:var(--display);letter-spacing:.06em;text-transform:uppercase;margin:0 0 6px}
.intro p{color:var(--muted);margin:4px 0;max-width:80ch}
.looks{display:flex;flex-wrap:wrap;gap:28px;justify-content:center;align-items:flex-start;padding:16px}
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
.r3back{font-family:var(--display);font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--a2);margin:12px 0 0}
.r3head{display:flex;justify-content:space-between;align-items:center}.r3btn{border:1px solid var(--line);padding:10px 16px;font-family:var(--display);font-weight:700;letter-spacing:.14em;text-transform:uppercase;font-size:.75rem;color:var(--a2);margin-top:8px}
.r3cols{display:grid;gap:0 26px}.r3cols--2{grid-template-columns:1fr 1fr}
.r3g h4{margin:12px 0 4px;padding-bottom:4px;border-bottom:1px solid var(--line);font-family:var(--display);letter-spacing:.14em;text-transform:uppercase;font-size:.72rem;color:var(--muted)}
.r3{display:grid;grid-template-columns:34px 24px 1fr 18px 46px;gap:8px;align-items:center;height:30px}
.r3__k{font-family:var(--display);font-weight:700;letter-spacing:.08em;font-size:.78rem;color:#b9c1cf}.r3__v{font-family:var(--display);font-weight:700;font-size:1.05rem;text-align:right}
.r3 .dv{margin:0;height:9px}.r3 .dv em{height:17px;top:-4px}.r3__g{font-family:var(--display);font-size:1.05rem;text-align:center}.r3__d{margin:0;text-align:right;font-size:.8rem}
.r3__w{grid-column:2 / 6;font-size:.9rem;color:var(--a2)}.r3__note{font-size:.75rem;color:var(--muted)}
.r3traits{display:flex;gap:8px;flex-wrap:wrap}.r3traits span{border:1px solid var(--line);padding:10px 14px;font-weight:600}
.r3wide{display:grid;grid-template-columns:1fr 1.25fr;gap:40px}
.look--wide{width:1100px}
.r4{display:grid;grid-template-columns:38px 26px 1fr 22px;gap:10px;align-items:center;height:32px}
.r4__k{font-family:var(--display);font-weight:700;letter-spacing:.08em;font-size:.8rem;color:#b9c1cf}.r4__v{font-family:var(--display);font-weight:700;font-size:1.1rem;text-align:right}
.r4 .dv{margin:0;height:10px}.r4 .dv em{height:18px;top:-4px}.dv--quiet em{opacity:.35}
.r4__g{font-family:var(--display);font-size:1.15rem;text-align:center}.r4--quiet .r4__k,.r4--quiet .r4__v{color:#7d8698}
.r4__w{grid-column:2 / 5;font-size:.9rem;color:#7d8698}
.r4sum{margin:6px 0 4px}.r4sum p{margin:3px 0;font-size:.95rem}.r4sum b{margin-right:6px}.r4sum .muted{font-size:.82rem}
.r4ceil{display:flex;flex-direction:column;gap:2px}.ladder--sm{max-width:260px;margin:4px 0 6px}.ladder--sm .rung{height:34px;font-size:1.05rem}
.r5--unk .r4__v{color:#4d5566}.r3traits .unk{color:#6b7386;min-width:44px;text-align:center}
.glx{display:grid;grid-template-columns:1fr 1fr;column-gap:14px}
.gl__h{margin:10px 0 3px;padding-bottom:3px;font:700 .66rem var(--display);letter-spacing:.14em;text-transform:uppercase;color:var(--muted);border-bottom:1px solid var(--line)}
.gl{display:grid;grid-template-columns:30px 1fr 22px;gap:6px;align-items:center;min-height:26px}
.gl i{font:normal 600 .72rem var(--display);letter-spacing:.06em;color:var(--muted)}.gl b{font:700 1rem var(--display);text-align:right}
.gl__seg{display:grid;grid-template-columns:repeat(20,1fr);gap:1px;height:6px}.gl__seg s{background:rgba(255,255,255,.07)}.gl__seg s.on{background:#b8c0cf}
.gl--good b{color:#5fe0a5}.gl--good s.on{background:#5fe0a5}.gl--great b{color:#f5c542}.gl--great s.on{background:#f5c542}
.gl--elite b{color:#ffd45e}.gl--elite s.on{background:#ffd45e}.gl--unk b{color:#4d5566}
.gl--word span{grid-column:span 2;font:600 .8rem var(--display);color:var(--a2)}
.gbox{border:1px solid var(--line);padding:12px}.gchips{display:flex;flex-wrap:wrap;gap:6px}
.gchip{display:inline-flex;align-items:center;gap:8px;border:1px solid color-mix(in srgb,var(--g) 50%,transparent);padding:8px 10px;font-size:.88rem;min-height:40px}
.gchip b{font-family:var(--display);font-size:1.1rem;color:var(--g)}
.gkey{margin-top:12px;line-height:1.6}.gkey b{font-family:var(--display)}
.gover{display:flex;gap:12px;align-items:center;margin:6px 0 4px}.gover__l{display:grid;place-items:center;flex:0 0 48px;height:48px;border:2px solid var(--g);color:var(--g);font:700 1.8rem var(--display)}
.glL{grid-template-columns:30px 1fr 22px 14px}.glL em{font:normal 700 .9rem var(--display);text-align:center}
/* Round 8: rank badges. Shared shape: a slanted plate with a cut corner, the letter heavy and slanted. */
.rk{display:inline-grid;place-items:center;width:34px;height:34px;flex:0 0 34px;transform:skewX(-10deg);clip-path:polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px))}
.rk b{display:block;transform:skewX(4deg);font:700 1.45rem/1 var(--display);letter-spacing:0}
.rk--big{width:72px;height:72px;flex-basis:72px;clip-path:polygon(0 0,calc(100% - 14px) 0,100% 14px,100% 100%,14px 100%,0 calc(100% - 14px))}.rk--big b{font-size:3.2rem}
.rk--S{--hi:#fff6c2;--mid:#ffcf3f;--lo:#c47700}.rk--A{--hi:#dcfff0;--mid:#5fe0a5;--lo:#178a5b}.rk--B{--hi:#ffffff;--mid:#b8c0cf;--lo:#5d6576}
.rk--C{--hi:#ffe3cf;--mid:#ff8a4c;--lo:#a8430f}.rk--D{--hi:#ffd6d6;--mid:#ff4a4a;--lo:#8f1414}
/* 1 Metal: a polished plate in the rank's colour, the letter dark and stamped. */
.iw--metal .rk{background:linear-gradient(160deg,var(--hi),var(--mid) 45%,var(--lo));box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)}
.iw--metal .rk b{color:#10141a;text-shadow:0 1px 0 rgba(255,255,255,.45)}
/* 2 Neon: a dark plate, a lit outline and a glowing letter. */
.iw--neon .rk{background:#0c0f14;box-shadow:inset 0 0 0 2px var(--mid),0 0 14px color-mix(in srgb,var(--mid) 45%,transparent)}
.iw--neon .rk b{color:var(--hi);text-shadow:0 0 6px var(--mid),0 0 14px var(--mid)}
/* 3 Rank: no plate, a big gradient letter with a thick dark edge and a drop, like a character's rank on a card. */
.iw--rank .rk{clip-path:none;background:none;overflow:visible}
.iw--rank .rk b{font-size:1.9rem;background:linear-gradient(180deg,var(--hi) 15%,var(--mid) 55%,var(--lo));-webkit-background-clip:text;background-clip:text;color:transparent;
  -webkit-text-stroke:1.5px #07090c;filter:drop-shadow(2px 2px 0 #07090c) drop-shadow(0 0 8px color-mix(in srgb,var(--mid) 40%,transparent))}
.iw--rank .rk--big b{font-size:4.4rem;-webkit-text-stroke:2.5px #07090c;filter:drop-shadow(3px 3px 0 #07090c) drop-shadow(0 0 14px color-mix(in srgb,var(--mid) 45%,transparent))}
.iwrap{margin-top:6px}.ihead{display:flex;justify-content:space-between;align-items:center}
.iinfo{display:grid;place-items:center;width:44px;height:44px;border:1px solid var(--line);color:var(--a2);font:700 1rem var(--display);font-style:italic}
.iover{display:flex;align-items:center;gap:14px;margin:4px 0 14px}.iover__w{margin:2px 0 0;font:700 1.3rem var(--display);letter-spacing:.08em;text-transform:uppercase}
.irow{margin:0 0 12px}.irow .eyebrow{display:block;margin-bottom:6px}.ichips{display:flex;flex-wrap:wrap;gap:8px 14px}
.ichip{display:inline-flex;align-items:center;gap:8px;min-height:44px;font-size:.92rem}
.ipane{padding:12px 14px;background:linear-gradient(var(--panel-2),var(--panel));border:1px solid var(--line)}
.ipop{position:relative}.isheet__dim{position:absolute;inset:0;background:rgba(5,7,10,.72)}
.isheet{position:absolute;left:12px;right:12px;bottom:12px;padding:16px;background:linear-gradient(var(--panel-2),var(--panel));border:1px solid var(--a2);clip-path:polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,0 100%)}
.isheet__x{position:absolute;right:8px;top:8px;width:44px;height:44px;display:grid;place-items:center;color:var(--muted)}
.isheet__r{display:flex;align-items:center;gap:12px;margin:6px 0;font-size:.92rem}
/* Round 8, smaller letters (owner: "Can we see them with the letters a bit smaller"). */
.iw--sm .rk{width:24px;height:24px;flex-basis:24px;clip-path:polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))}.iw--sm .rk b{font-size:1.05rem}
.iw--sm .rk--big{width:48px;height:48px;flex-basis:48px;clip-path:polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))}.iw--sm .rk--big b{font-size:2.15rem}
.iw--rank.iw--sm .rk{clip-path:none}.iw--rank.iw--sm .rk b{font-size:1.35rem;-webkit-text-stroke:1.2px #07090c}.iw--rank.iw--sm .rk--big b{font-size:2.9rem;-webkit-text-stroke:2px #07090c}
.iw--sm .iover{margin:2px 0 10px}.iw--sm .iover__w{font-size:1.1rem}.iw--sm .ichip{gap:7px}
/* Round 9: nine badge looks. A rank's colours as --Shi/--Smid/--Slo ... */
:root{--Shi:#fff6c2;--Smid:#ffcf3f;--Slo:#c47700;--Ahi:#dcfff0;--Amid:#5fe0a5;--Alo:#178a5b;--Bhi:#ffffff;--Bmid:#b8c0cf;--Blo:#5d6576;--Chi:#ffe3cf;--Cmid:#ff8a4c;--Clo:#a8430f;--Dhi:#ffd6d6;--Dmid:#ff4a4a;--Dlo:#8f1414}
.vbox{padding:12px 14px;background:linear-gradient(var(--panel-2),var(--panel));border:1px solid var(--line)}
.vname{margin:0 0 10px;font-size:.8rem;color:var(--muted)}
.vkey{display:flex;gap:12px;margin-top:6px;padding-top:10px;border-top:1px solid var(--line)}
.vk{position:relative;display:inline-grid;place-items:center;width:28px;height:28px;flex:0 0 28px}.vk--big{width:56px;height:56px;flex-basis:56px}
.vk i{position:absolute;inset:0;pointer-events:none}.vk b{position:relative;line-height:1}
/* Cyberpunk: glitch */
.v-glitch .vk{background:repeating-linear-gradient(0deg,rgba(255,255,255,.05) 0 1px,transparent 1px 3px),#0b0e13;border-left:3px solid var(--mid)}
.v-glitch .vk b{font:900 1rem 'Orbitron',sans-serif;color:var(--hi);text-shadow:-2px 0 #ff2bd6,2px 0 #00f0ff}.v-glitch .vk--big b{font-size:2rem;text-shadow:-3px 0 #ff2bd6,3px 0 #00f0ff}
.v-glitch .vk i{inset:auto 0 3px 30%;height:2px;background:var(--mid);opacity:.8}
/* Cyberpunk: HUD hexagon */
.v-hud .vk{clip-path:polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%);background:var(--mid);width:32px}.v-hud .vk--big{width:64px}
.v-hud .vk i{inset:2px;clip-path:polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%);background:radial-gradient(circle at 50% 40%,color-mix(in srgb,var(--mid) 25%,#0b0e13),#0b0e13 70%)}
.v-hud .vk b{font:400 1.05rem 'Share Tech Mono',monospace;color:var(--hi);text-shadow:0 0 6px var(--mid)}.v-hud .vk--big b{font-size:2.1rem}
/* Cyberpunk: bracket */
.v-bracket .vk{width:auto;padding:0 2px}.v-bracket .vk b{font:800 1.1rem 'Orbitron',sans-serif;color:var(--mid);text-shadow:0 0 8px color-mix(in srgb,var(--mid) 60%,transparent)}
.v-bracket .vk b::before{content:'[';color:#5a6375;margin-right:3px;font-weight:400}.v-bracket .vk b::after{content:']';color:#5a6375;margin-left:3px;font-weight:400}
.v-bracket .vk--big b{font-size:2.2rem}
/* Anime: gacha */
.v-gacha .vk b{font:400 1.6rem 'Bangers',cursive;letter-spacing:.02em;color:var(--mid);transform:rotate(-6deg);text-shadow:-2px -2px 0 #fff,-2px 0px 0 #fff,-2px 2px 0 #fff,0px -2px 0 #fff,0px 2px 0 #fff,2px -2px 0 #fff,2px 0px 0 #fff,2px 2px 0 #fff,0 4px 0 #0a0c10,0 0 10px color-mix(in srgb,var(--mid) 60%,transparent)}
.v-gacha .vk--big b{font-size:3.4rem;text-shadow:-3px -3px 0 #fff,-3px 0px 0 #fff,-3px 3px 0 #fff,0px -3px 0 #fff,0px 3px 0 #fff,3px -3px 0 #fff,3px 0px 0 #fff,3px 3px 0 #fff,0 6px 0 #0a0c10,0 0 16px color-mix(in srgb,var(--mid) 60%,transparent)}
.v-gacha .vk i::after{content:'✦';position:absolute;right:-6px;top:-6px;font-size:.7rem;color:#fff;text-shadow:0 0 6px #fff}.v-gacha .vk--big i::after{font-size:1.1rem;right:-8px;top:-8px}
/* Anime: burst */
.v-persona .vk i{background:#0a0a0a;clip-path:polygon(8% 12%,40% 0,62% 10%,100% 4%,88% 40%,100% 70%,74% 82%,60% 100%,34% 86%,4% 96%,14% 62%,0 34%);transform:rotate(-8deg);box-shadow:none}
.v-persona .vk::before{content:'';position:absolute;inset:-3px;background:var(--mid);clip-path:polygon(8% 12%,40% 0,62% 10%,100% 4%,88% 40%,100% 70%,74% 82%,60% 100%,34% 86%,4% 96%,14% 62%,0 34%);transform:rotate(6deg)}
.v-persona .vk b{font:400 1.15rem 'Anton',sans-serif;color:#fff;transform:rotate(-8deg) skewX(-8deg)}.v-persona .vk--big b{font-size:2.4rem}
/* Anime: shine */
.v-shine .vk i{border-radius:50%;background:repeating-conic-gradient(color-mix(in srgb,var(--mid) 55%,transparent) 0 10deg,transparent 10deg 30deg);-webkit-mask:radial-gradient(circle,#000 30%,transparent 70%);mask:radial-gradient(circle,#000 30%,transparent 70%);inset:-6px}
.v-shine .vk--big i{inset:-12px}
.v-shine .vk b{font:900 1.15rem 'M PLUS Rounded 1c',sans-serif;color:#fff;-webkit-text-stroke:3px var(--lo);paint-order:stroke fill;text-shadow:0 2px 0 var(--lo)}.v-shine .vk--big b{font-size:2.5rem;-webkit-text-stroke:5px var(--lo)}
/* Chinese: seal */
.v-seal .vk{background:#b3261e;border-radius:3px;box-shadow:inset 0 0 0 2px #b3261e,inset 0 0 0 3px #f3e3c8,inset 0 0 6px rgba(0,0,0,.35);transform:rotate(-3deg)}
.v-seal .vk i{background:radial-gradient(circle at 20% 80%,rgba(255,255,255,.12) 0 2px,transparent 3px),radial-gradient(circle at 75% 25%,rgba(0,0,0,.25) 0 2px,transparent 3px)}
.v-seal .vk b{font:900 1rem 'Noto Serif TC',serif;color:#f6e7cc}.v-seal .vk--big b{font-size:2rem}
.v-seal .vk--S{background:#c99a2e;box-shadow:inset 0 0 0 2px #c99a2e,inset 0 0 0 3px #fff2cc}
/* Chinese: brush */
.v-brush .vk i{border-radius:50%;border:2px solid color-mix(in srgb,var(--mid) 75%,transparent);border-right-color:transparent;transform:rotate(-30deg);inset:-2px}
.v-brush .vk--big i{border-width:3px}
.v-brush .vk b{font:400 1.35rem 'Ma Shan Zheng',cursive;color:var(--hi);text-shadow:0 0 1px var(--mid)}.v-brush .vk--big b{font-size:2.7rem}
/* Chinese: 特甲乙丙丁 */
.v-jia .vk{border:1.5px solid var(--mid);box-shadow:inset 0 0 0 2px #10141a,inset 0 0 0 3px color-mix(in srgb,var(--mid) 55%,transparent);background:color-mix(in srgb,var(--mid) 10%,#10141a)}
.v-jia .vk b{font:900 .95rem 'Noto Serif TC',serif;color:var(--hi)}.v-jia .vk--big b{font-size:1.9rem}
/* Round 10: six more plates. Shared: 24px small, 48px big, slanted Rajdhani. */
.wk{position:relative;display:inline-grid;place-items:center;width:24px;height:24px;flex:0 0 24px;transform:skewX(-10deg)}
.wk--big{width:48px;height:48px;flex-basis:48px}.wk i{position:absolute;inset:0}.wk b{position:relative;transform:skewX(4deg);font:700 1.05rem/1 var(--display)}.wk--big b{font-size:2.15rem}
.wk,.wk i{clip-path:polygon(0 0,calc(100% - 6px) 0,100% 6px,100% 100%,6px 100%,0 calc(100% - 6px))}
.wk--big,.wk--big i{clip-path:polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px))}
/* Dark metal */
.w-darkmetal .wk{background:var(--mid)}.w-darkmetal .wk i{inset:1.5px;background:linear-gradient(160deg,#252b36,#0d1015)}.w-darkmetal .wk--big i{inset:2px}
.w-darkmetal .wk b{background:linear-gradient(180deg,var(--hi) 20%,var(--mid) 60%,var(--lo));-webkit-background-clip:text;background-clip:text;color:transparent}
/* Cut-out */
.w-cutout .wk{background:linear-gradient(160deg,var(--hi),var(--mid) 50%,var(--lo))}.w-cutout .wk b{color:#12151b}
.w-cutout .wk i{background:linear-gradient(90deg,transparent 0 70%,rgba(255,255,255,.25) 70% 76%,transparent 76%)}
/* Split */
.w-split .wk{background:linear-gradient(135deg,var(--mid) 0 52%,var(--lo) 52%)}.w-split .wk b{color:#fff;text-shadow:0 1px 0 rgba(0,0,0,.45),0 0 1px rgba(0,0,0,.6)}
/* Tag */
.w-tag .wk{background:#1b2029;box-shadow:inset 0 0 0 1px #343b48;width:30px;flex-basis:30px}.w-tag .wk--big{width:58px;flex-basis:58px}
.w-tag .wk i{right:auto;width:5px;background:var(--mid)}.w-tag .wk--big i{width:8px}.w-tag .wk b{color:var(--hi);margin-left:5px}.w-tag .wk--big b{margin-left:8px}
/* Diamond */
.w-diamond .wk{transform:none;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);background:linear-gradient(160deg,var(--hi),var(--mid) 50%,var(--lo));width:30px;height:30px;flex-basis:30px}
.w-diamond .wk--big{width:60px;height:60px;flex-basis:60px}.w-diamond .wk i{clip-path:none;inset:auto}.w-diamond .wk b{transform:none;color:#10141a;font-size:.95rem}.w-diamond .wk--big b{font-size:1.9rem}
/* Foil */
.w-foil .wk{background:linear-gradient(160deg,var(--hi),var(--mid) 45%,var(--lo))}.w-foil .wk b{color:#10141a;text-shadow:0 1px 0 rgba(255,255,255,.5)}
.w-foil .wk i{background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.65) 45%,transparent 55%)}
.w-foil .wk--S{background:linear-gradient(135deg,#ffe58a,#ff9ad5 30%,#8fd6ff 55%,#b9ffb0 75%,#ffe58a)}
/* Round 11: naked letters (no plate). */
[class*="n-"] .wk{clip-path:none;background:none;width:auto;min-width:22px;height:30px;flex-basis:auto;overflow:visible}
[class*="n-"] .wk--big{height:60px;min-width:44px}
[class*="n-"] .wk i{clip-path:none}
[class*="n-"] .wk b{font-size:1.55rem}[class*="n-"] .wk--big b{font-size:3.4rem}
.n-chrome .wk b{background:linear-gradient(180deg,#fff 0,var(--hi) 30%,var(--mid) 50%,var(--lo) 51%,var(--mid) 80%,var(--hi));-webkit-background-clip:text;background-clip:text;color:transparent;
  -webkit-text-stroke:1px #07090c;filter:drop-shadow(0 0 6px color-mix(in srgb,var(--mid) 40%,transparent))}
.n-chrome .wk--big b{-webkit-text-stroke:2px #07090c}
.n-hollow .wk b{color:transparent;-webkit-text-stroke:1.5px var(--mid);filter:drop-shadow(0 0 4px var(--mid))}.n-hollow .wk--big b{-webkit-text-stroke:2.5px var(--mid)}
.n-extrude .wk b{color:var(--mid);text-shadow:1px 1px 0 var(--lo),2px 2px 0 var(--lo),3px 3px 0 var(--lo),4px 4px 2px #000}
.n-extrude .wk--big b{text-shadow:1px 1px 0 var(--lo),2px 2px 0 var(--lo),3px 3px 0 var(--lo),4px 4px 0 var(--lo),5px 5px 0 var(--lo),7px 7px 4px #000}
.n-glow .wk b{color:var(--hi);text-shadow:0 0 4px var(--mid),0 0 10px var(--mid),0 0 18px var(--mid)}
.n-slash .wk{margin:0 6px}.n-slash .wk i{inset:auto;left:-4px;right:-4px;top:42%;height:36%;background:var(--mid);opacity:.55;transform:skewX(-35deg) rotate(-8deg)}
.n-slash .wk b{color:#fff;text-shadow:1px 1px 0 #07090c,-1px -1px 0 #07090c,1px -1px 0 #07090c,-1px 1px 0 #07090c,2px 2px 0 #07090c}
.n-speed .wk{padding-left:10px}.n-speed .wk--big{padding-left:18px}
.n-speed .wk i{inset:22% auto 22% 0;width:14px;background:repeating-linear-gradient(180deg,var(--mid) 0 2px,transparent 2px 6px);opacity:.8;-webkit-mask:linear-gradient(90deg,transparent,#000)}
.n-speed .wk--big i{width:26px;background:repeating-linear-gradient(180deg,var(--mid) 0 3px,transparent 3px 9px)}
.n-speed .wk b{background:linear-gradient(180deg,var(--hi) 15%,var(--mid) 55%,var(--lo));-webkit-background-clip:text;background-clip:text;color:transparent;transform:skewX(-8deg)}
/* Round 11: tracker style (a square tile in a thin light frame, the name, a dark bar with a fill and a number). */
.dstyle{font-family:'Inter',system-ui,sans-serif}
.dstyle .dhead{margin:16px 0 4px;font:600 .72rem 'Inter',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#aab2c0}
.drow{display:flex;align-items:center;gap:10px;min-height:52px;margin:4px 0}
.dt{position:relative;display:grid;place-items:center;width:44px;height:44px;flex:0 0 44px;background:linear-gradient(180deg,color-mix(in srgb,var(--mid) 85%,#fff),color-mix(in srgb,var(--mid) 70%,#000));
  outline:1.5px solid #d6dbe3;outline-offset:2px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.35),inset 0 0 12px rgba(0,0,0,.35)}
.dt b{font:300 1.7rem/1 'Inter',sans-serif;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.6)}
.dt::after{content:'';position:absolute;inset:4px;border:1px solid rgba(255,255,255,.35)}
.dt--big{width:62px;height:62px;flex-basis:62px}.dt--big b{font-size:2.5rem}
.drow__m{flex:1;min-width:0}.drow__m p{margin:0 0 3px;font:500 1rem 'Inter',sans-serif;color:#fff;text-shadow:0 1px 2px #000}
.drow--big .drow__m p{font-size:1.15rem}
.dbar{position:relative;display:flex;justify-content:space-between;align-items:center;height:24px;padding:0 8px;background:rgba(0,0,0,.45);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
.dbar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(180deg,color-mix(in srgb,var(--mid) 90%,#fff),var(--mid));opacity:.55}
.dbar span,.dbar em{position:relative;font:400 .82rem 'Inter',sans-serif;font-style:normal;color:#fff;text-shadow:0 1px 1px #000}

/* Round 12: the letters on the people. The bare letter rules reach these through the l-<look> wrapper. */
.l-extrude .wk,.l-glow .wk,.l-chrome .wk{clip-path:none;background:none;width:auto;min-width:16px;height:22px;flex-basis:auto;overflow:visible}
.l-extrude .wk i,.l-glow .wk i,.l-chrome .wk i{display:none}
.l-extrude .wk b,.l-glow .wk b,.l-chrome .wk b{font-size:1.2rem}
.l-extrude .wk--big b,.l-glow .wk--big b,.l-chrome .wk--big b{font-size:2.3rem}
.l-extrude .wk b{color:var(--mid);text-shadow:1px 1px 0 var(--lo),2px 2px 0 var(--lo),3px 3px 2px #000}
.l-extrude .wk--big b{text-shadow:1px 1px 0 var(--lo),2px 2px 0 var(--lo),3px 3px 0 var(--lo),4px 4px 0 var(--lo),5px 5px 4px #000}
.l-glow .wk b{color:var(--hi);text-shadow:0 0 3px var(--mid),0 0 8px var(--mid),0 0 14px var(--mid),1px 1px 0 #000}
.l-chrome .wk b{background:linear-gradient(180deg,#fff 0,var(--hi) 30%,var(--mid) 50%,var(--lo) 51%,var(--mid) 80%,var(--hi));-webkit-background-clip:text;background-clip:text;color:transparent;
  -webkit-text-stroke:1px #07090c;filter:drop-shadow(1px 2px 0 #07090c) drop-shadow(0 0 6px color-mix(in srgb,var(--mid) 40%,transparent))}
.l-chrome .wk--big b{-webkit-text-stroke:1.5px #07090c}
.lcard{display:flex;gap:12px;padding:12px;margin:0 0 10px;border:1px solid var(--line);background:#11141a}
.lface{position:relative;flex:0 0 64px;width:64px;height:64px;align-self:flex-start}
.lface img{width:64px;height:64px;display:block;image-rendering:auto}
.lface .wk{position:absolute;right:-8px;bottom:-10px}
.lface--big{flex-basis:84px;width:84px;height:84px}.lface--big img{width:84px;height:84px}.lface--big .wk b{font-size:2.9rem!important}
.lmain{flex:1;min-width:0}.lname{margin:0;font:600 1.02rem var(--body,system-ui)}.lname q{quotes:none;font-weight:400}
.lsub{margin:2px 0 6px;color:var(--muted);font-size:.9rem}
.ltag{display:inline-block;padding:3px 8px;font:700 .8rem var(--display);letter-spacing:.06em;background:#163126;color:#5fe0a5}.ltag--q{background:#20242c;color:var(--muted)}
.ltiles{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}
.ltile{position:relative;padding:6px 8px;border:1px solid var(--line);min-height:44px}
.ltile i{display:block;font:700 .72rem var(--display);letter-spacing:.1em;color:var(--muted);font-style:normal}.ltile b{font:700 1.15rem var(--display)}
.ltile .wk{position:absolute;right:6px;bottom:6px}
.lwho{align-items:center}

/* Round 12, the rest: hollow, slash, speed, rank, tracker on the people. */
.l-hollow .wk,.l-slash .wk,.l-speed .wk,.l-rank .wk,.l-tracker .wk{clip-path:none;background:none;width:auto;min-width:16px;height:22px;flex-basis:auto;overflow:visible}
.l-hollow .wk i,.l-slash .wk i,.l-speed .wk i,.l-rank .wk i,.l-tracker .wk i{clip-path:none;display:none}
.l-hollow .wk b,.l-slash .wk b,.l-speed .wk b,.l-rank .wk b{font-size:1.2rem}
.l-hollow .wk--big b,.l-slash .wk--big b,.l-speed .wk--big b,.l-rank .wk--big b{font-size:2.3rem}
.l-hollow .wk b{color:transparent;-webkit-text-stroke:1.2px var(--mid);filter:drop-shadow(0 0 3px var(--mid)) drop-shadow(1px 1px 0 #000)}.l-hollow .wk--big b{-webkit-text-stroke:2px var(--mid)}
.l-slash .wk i{display:block;position:absolute;inset:auto;left:-4px;right:-4px;top:42%;height:36%;background:var(--mid);opacity:.7;transform:skewX(-35deg) rotate(-8deg)}
.l-slash .wk b{color:#fff;text-shadow:1px 1px 0 #07090c,-1px -1px 0 #07090c,1px -1px 0 #07090c,-1px 1px 0 #07090c,2px 2px 0 #07090c}
.l-speed .wk{padding-left:8px}.l-speed .wk--big{padding-left:14px}
.l-speed .wk i{display:block;position:absolute;inset:22% auto 22% 0;width:10px;background:repeating-linear-gradient(180deg,var(--mid) 0 2px,transparent 2px 5px);-webkit-mask:linear-gradient(90deg,transparent,#000)}
.l-speed .wk--big i{width:18px;background:repeating-linear-gradient(180deg,var(--mid) 0 3px,transparent 3px 8px)}
.l-speed .wk b{background:linear-gradient(180deg,var(--hi) 15%,var(--mid) 55%,var(--lo));-webkit-background-clip:text;background-clip:text;color:transparent;transform:skewX(-8deg);filter:drop-shadow(1px 1px 0 #000)}
.l-rank .wk b{background:linear-gradient(180deg,var(--hi) 15%,var(--mid) 55%,var(--lo));-webkit-background-clip:text;background-clip:text;color:transparent;
  -webkit-text-stroke:1.2px #07090c;filter:drop-shadow(1.5px 1.5px 0 #07090c) drop-shadow(0 0 6px color-mix(in srgb,var(--mid) 40%,transparent))}
.l-rank .wk--big b{-webkit-text-stroke:2px #07090c;filter:drop-shadow(2.5px 2.5px 0 #07090c) drop-shadow(0 0 10px color-mix(in srgb,var(--mid) 45%,transparent))}
.l-tracker .wk{transform:none;width:22px;height:22px;min-width:22px;background:linear-gradient(180deg,color-mix(in srgb,var(--mid) 85%,#fff),color-mix(in srgb,var(--mid) 70%,#000));outline:1px solid #d6dbe3;outline-offset:1.5px}
.l-tracker .wk--big{width:34px;height:34px}
.l-tracker .wk b{transform:none;font:300 .95rem/1 'Inter',sans-serif;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.6)}.l-tracker .wk--big b{font-size:1.45rem}
.l-tracker .lface--big .wk{width:44px;height:44px}.l-tracker .lface--big .wk b{font-size:1.9rem!important}
.l-tracker .lface .wk{right:-6px;bottom:-6px}.l-tracker .ltile .wk{right:5px;bottom:5px}

/* Round 13: bare letters after a shooter's and a cyberpunk RPG's UI. */
.lb .wk{clip-path:none;background:none;width:auto;min-width:18px;height:24px;flex-basis:auto;overflow:visible;transform:none}
.lb .wk i{display:none;clip-path:none}.lb .wk b{transform:none;font-size:1.2rem}
.lb .wk--big{height:46px;min-width:40px}.lb .wk--big b{font-size:2.3rem}
.l-dpow .wk b{font:300 1.3rem/1 'Inter',sans-serif;color:var(--mid);text-shadow:0 0 8px color-mix(in srgb,var(--mid) 50%,transparent),0 1px 2px #000}
.l-dpow .wk b::before{content:'◆';font-size:.42em;vertical-align:.95em;margin-right:2px}.l-dpow .wk--big b{font-size:2.5rem}
.l-dline .wk b{font:500 1.15rem/1 'Inter',sans-serif;color:#fff;padding:0 2px 2px;border-bottom:2px solid var(--mid);text-shadow:0 1px 2px #000;box-shadow:0 6px 8px -6px var(--mid)}
.l-dline .wk--big b{font-size:2.2rem;border-bottom-width:3px;padding-bottom:3px}
.l-ddia .wk{width:28px;height:28px;min-width:28px}.l-ddia .wk--big{width:50px;height:50px}
.l-ddia .wk i{display:block;position:absolute;inset:4px;border:1.5px solid var(--mid);transform:rotate(45deg);box-shadow:0 0 6px color-mix(in srgb,var(--mid) 50%,transparent)}
.l-ddia .wk--big i{inset:7px;border-width:2px}
.l-ddia .wk b{font:500 .95rem/1 'Inter',sans-serif;color:#fff;text-shadow:0 1px 2px #000}.l-ddia .wk--big b{font-size:1.7rem}
.l-cgl .wk b{color:var(--hi);text-shadow:-2px 0 rgba(255,60,90,.9),2px 0 rgba(60,230,220,.9);transform:skewX(-8deg)}
.l-cgl .wk--big b{text-shadow:-3px 0 rgba(255,60,90,.9),3px 0 rgba(60,230,220,.9)}
.l-ccor .wk{padding:0 5px}.l-ccor .wk--big{padding:0 8px}
.l-ccor .wk i{display:block;position:absolute;inset:-1px 0;--c:var(--mid);background:
  linear-gradient(var(--c),var(--c)) top left/6px 1.5px no-repeat,linear-gradient(var(--c),var(--c)) top left/1.5px 6px no-repeat,
  linear-gradient(var(--c),var(--c)) top right/6px 1.5px no-repeat,linear-gradient(var(--c),var(--c)) top right/1.5px 6px no-repeat,
  linear-gradient(var(--c),var(--c)) bottom left/6px 1.5px no-repeat,linear-gradient(var(--c),var(--c)) bottom left/1.5px 6px no-repeat,
  linear-gradient(var(--c),var(--c)) bottom right/6px 1.5px no-repeat,linear-gradient(var(--c),var(--c)) bottom right/1.5px 6px no-repeat}
.l-ccor .wk--big i{background-size:10px 2px,2px 10px,10px 2px,2px 10px,10px 2px,2px 10px,10px 2px,2px 10px}
.l-ccor .wk b{color:var(--hi);text-shadow:0 0 6px var(--mid),1px 1px 0 #000}
.l-csl .wk b{color:var(--mid);transform:skewX(-8deg);text-shadow:0 0 6px color-mix(in srgb,var(--mid) 60%,transparent),1px 1px 0 #000}
.l-csl .wk b::after{content:attr(data-l);position:absolute;left:0;top:0;color:var(--hi);clip-path:inset(40% 0 38% 0);transform:translateX(3px);text-shadow:none}
.l-csl .wk--big b::after{transform:translateX(5px)}

/* Round 14: the portrait's letter inside its bottom-right corner, smaller. */
.ps1 .lface .wk,.ps2 .lface .wk{right:3px;bottom:2px;height:auto;min-width:0;padding:0}
.ps1 .lface .wk--big b{font-size:1.5rem!important}.ps1 .lface--big .wk--big b{font-size:1.9rem!important}
.ps2 .lface .wk--big b{font-size:1.2rem!important}.ps2 .lface--big .wk--big b{font-size:1.5rem!important}
.ps1.l-extrude .lface .wk--big b,.ps2.l-extrude .lface .wk--big b{text-shadow:1px 1px 0 var(--lo),2px 2px 0 var(--lo),3px 3px 2px #000}
.ps1.l-cgl .lface .wk--big b,.ps2.l-cgl .lface .wk--big b{text-shadow:-2px 0 rgba(255,60,90,.9),2px 0 rgba(60,230,220,.9),0 2px 3px #000}

/* Round 15: flat letters in the portrait's corner, each in its rank's colour. */
.lx{--Smid:#ffd23f;--Slo:#b37a00;--Cmid:#ff7a3d}
.pstrip{display:flex;gap:10px;padding:12px;flex-wrap:wrap}.pstrip .lface{flex:0 0 56px;width:56px;height:56px}.pstrip .lface img{width:56px;height:56px}
.lx .wk b{color:var(--mid)}
.l-xsplit .wk b{text-shadow:-1.5px 0 rgba(255,60,90,.9),1.5px 0 rgba(60,230,220,.9),0 2px 3px #000!important}
.l-xoff .wk b{text-shadow:2px 2px 0 #ff3d5f,0 0 3px #000!important}
.l-xscan .wk b{-webkit-mask:repeating-linear-gradient(180deg,#000 0 2px,transparent 2px 3px);mask:repeating-linear-gradient(180deg,#000 0 2px,transparent 2px 3px);text-shadow:none!important}
.l-xscan .wk{filter:drop-shadow(0 0 3px var(--mid)) drop-shadow(0 1px 1px #000)}
.l-xcut .wk b{-webkit-mask:linear-gradient(115deg,#000 0 47%,transparent 47% 57%,#000 57%);mask:linear-gradient(115deg,#000 0 47%,transparent 47% 57%,#000 57%);text-shadow:none!important}
.l-xcut .wk{filter:drop-shadow(1px 1px 0 #000)}
.l-xcur .wk b{text-shadow:0 1px 2px #000!important}
.l-xcur .wk b::after{content:'';display:inline-block;width:.32em;height:.14em;margin-left:2px;background:var(--mid);vertical-align:baseline;box-shadow:0 1px 1px #000}
.l-xstripe .wk b{text-shadow:0 1px 2px #000!important}
.l-xstripe .wk b::before{content:'';display:inline-block;width:3px;height:.72em;margin-right:3px;background:var(--mid);vertical-align:-.02em;box-shadow:0 1px 1px #000}

/* Round 16: tighter in the corner, slanted harder, and the other screens. */
.lx.tight .lface .wk{right:1px!important;bottom:-2px!important}
.lx.tilt .wk b{transform:skewX(-18deg)!important}
.lface--sm{flex:0 0 44px;width:44px;height:44px}.lface--sm img{width:44px;height:44px}.lx .lface--sm .wk--big b{font-size:1.1rem!important}
.trow{display:flex;align-items:center;gap:10px;min-height:56px;padding:6px 0;border-bottom:1px solid var(--line)}.trow:last-child{border-bottom:0}
.trow__m{flex:1;min-width:0}.trow__m .lname{font-size:.95rem}.trow__r{font:700 .78rem var(--display);letter-spacing:.06em;color:#5fe0a5}.trow__r.q{color:var(--muted)}
.bgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.btile{display:flex;flex-direction:column;gap:4px}.btile .lface{width:64px;height:64px}
.bchalk{margin:0;font-size:.8rem;color:var(--muted)}.bchalk b{font:700 1rem var(--display);color:#f2d541}

/* Round 17: scanline and cut variants, and the two combined. */
.vx{max-width:380px}.vstrip{padding:10px 0 0!important;gap:6px!important;flex-wrap:nowrap!important}
.vspec{display:flex;gap:18px;padding:10px 4px 2px;border-top:1px solid var(--line);margin-top:10px}.vx .vspec .wk--big b{font-size:3rem}.vbody{padding:12px}.vtop{display:flex;gap:12px;align-items:center}
.vx .wk b{color:var(--mid);text-shadow:none!important}
.vx .wk{filter:drop-shadow(0 0 2px color-mix(in srgb,var(--mid) 60%,transparent)) drop-shadow(1px 1px 0 #000)}
.v-scan .wk b{mask:repeating-linear-gradient(180deg,#000 0 2px,transparent 2px 3px)}
.v-scanfine .wk b{mask:repeating-linear-gradient(180deg,#000 0 1.2px,transparent 1.2px 2px)}
.v-scanthick .wk b{mask:repeating-linear-gradient(180deg,#000 0 3px,transparent 3px 4.5px)}
.v-scanhalf .wk b{mask:linear-gradient(#000 0 52%,transparent 52%),repeating-linear-gradient(180deg,#000 0 2px,transparent 2px 3px)}
.v-scandiag .wk b{mask:repeating-linear-gradient(135deg,#000 0 2px,transparent 2px 3.2px)}
.v-cut .wk b{mask:linear-gradient(115deg,#000 0 47%,transparent 47% 57%,#000 57%)}
.v-cutrev .wk b{mask:linear-gradient(65deg,#000 0 47%,transparent 47% 57%,#000 57%)}
.v-cutdouble .wk b{mask:linear-gradient(115deg,#000 0 36%,transparent 36% 43%,#000 43% 60%,transparent 60% 67%,#000 67%)}
.v-cutseam .wk b{background:linear-gradient(115deg,var(--mid) 0 47%,#ff3d5f 47% 55%,var(--mid) 55%);-webkit-background-clip:text;background-clip:text;color:transparent}
.v-combo .wk b{mask:repeating-linear-gradient(180deg,#000 0 2px,transparent 2px 3px),linear-gradient(115deg,#000 0 47%,transparent 47% 57%,#000 57%);mask-composite:intersect}
.v-combohalf .wk b{mask:linear-gradient(115deg,#000 0 47%,transparent 47%),repeating-linear-gradient(180deg,#000 0 2px,transparent 2px 3px),linear-gradient(115deg,transparent 0 57%,#000 57%);mask-composite:add,intersect,add}
.v-comboseam .wk b{background:linear-gradient(115deg,var(--mid) 0 47%,#ff3d5f 47% 55%,var(--mid) 55%);-webkit-background-clip:text;background-clip:text;color:transparent;mask:repeating-linear-gradient(180deg,#000 0 2px,transparent 2px 3px)}

/* Round 18: the combine fixed: thick lines (less taken away), a narrow cut the other way (across the strokes, not along them). */
.v-combofix .wk b{mask:repeating-linear-gradient(180deg,#000 0 3px,transparent 3px 4.2px),linear-gradient(65deg,#000 0 48%,transparent 48% 54%,#000 54%);mask-composite:intersect}

/* Round 19: S with a thin purple edge, drawn under the fill. */
.spurple .wk--S b{-webkit-text-stroke:1.1px #b56cff;paint-order:stroke fill}
.spurple .wk--big.wk--S b{-webkit-text-stroke:1.3px #b56cff}.spurple .vspec .wk--S b{-webkit-text-stroke:2px #b56cff}

/* Round 20: the slate in chalk tallies. */
.tally path{fill:none;stroke-linecap:round;stroke-width:3.4}.tally .on{stroke:#ece6d3}.tally .off{stroke:#ece6d3;opacity:.07}.tally{flex:none}
.bk20__t{display:flex;gap:14px;align-items:flex-start}.bk20__h{margin:0;font:700 1.35rem var(--display);letter-spacing:.06em;text-transform:uppercase}
.slate2{margin:4px 12px 12px;padding:10px;background:#15191c;border:1px solid #2a3036;box-shadow:inset 0 0 30px rgba(0,0,0,.5)}
.band2{display:flex;gap:10px;padding:10px 0;border-bottom:1px dashed rgba(236,230,211,.16)}.band2:last-child{border-bottom:0}
.band2__k{flex:0 0 66px;display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center}
.band2__k span{font:600 .72rem var(--display);letter-spacing:.06em;text-transform:uppercase;color:#d9d2bd;line-height:1.1}
.band2__names{display:flex;flex-wrap:wrap;gap:10px}
.stile2{position:relative;display:flex;flex-direction:column;align-items:center;width:58px;gap:2px}
.sseal{position:absolute;top:-4px;left:2px;display:grid;place-items:center;width:18px;height:18px;font:700 .55rem var(--display);color:#fff;box-shadow:0 0 0 1px #0a0c0f}
.mv2{position:absolute;top:-4px;right:2px;font:700 .6rem var(--display);font-style:normal;padding:1px 3px;background:#0a0c0f}.mv2--up{color:#5fe0a5}.mv2--down{color:#ff6b6b}
.tname{font:600 .78rem var(--display);letter-spacing:.03em}.ttag{font-size:.62rem;line-height:1.1;text-align:center;color:#f2d541}
.key20{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 12px 12px;border-top:1px solid var(--line);font-size:.82rem;color:var(--muted)}
.key20__i{display:inline-flex;align-items:center;justify-content:center}.key20--2{display:grid;grid-template-columns:34px 1fr;row-gap:6px}.vx .key20--2 .wk--big b{font-size:1.5rem}.key20 .wk{position:relative}
.two20{display:grid;grid-template-columns:1fr 1fr;gap:8px}.two20__c{border:1px solid var(--line);padding:10px}
.two20__v{display:flex;align-items:center;gap:10px;margin-top:6px;font:700 1rem var(--display);min-height:44px}
.two20__v .wk{position:relative}.vx .two20__v .wk--big b{font-size:2.2rem}.vx .key20 .wk--big b{font-size:2rem}
.talkrow{display:flex;align-items:center;gap:10px;min-height:34px;font:600 .9rem var(--display);letter-spacing:.04em}

/* Round 21: the Anchor's list. */
.filters2{display:flex;gap:6px;margin:0 0 12px}.filters2 span{display:grid;place-items:center;min-height:44px;padding:0 14px;border:1px solid var(--line);font:700 .8rem var(--display);letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}.filters2 .on{color:var(--a2);border-color:var(--a2)}
.rband{margin:0 0 10px;padding:4px 0 6px;border-top:1px solid var(--line)}
.rband__h{display:block;margin:8px 0 2px;font:700 .78rem var(--display);letter-spacing:.14em;text-transform:uppercase;color:#d9d2bd}
.rrow{display:flex;align-items:center;gap:10px;min-height:56px;padding:5px 0;border-bottom:1px solid rgba(42,48,59,.6)}.rrow:last-of-type{border-bottom:0}
.rrow--ours{background:linear-gradient(90deg,rgba(61,232,216,.08),transparent)}
.rnum{flex:0 0 26px;text-align:right;font:700 1.25rem var(--display);color:#ece6d3}
.rmain{flex:1;min-width:0}.rmain .lname{font-size:.92rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rmain .lsub{display:flex;align-items:center;gap:5px;font-size:.8rem}
.rmain .sseal{position:static;width:15px;height:15px;font-size:.45rem;box-shadow:none}
.rtag{margin:2px 0 0;font-size:.74rem;color:#f2d541;line-height:1.25}
.rmove{flex:0 0 34px;text-align:right;font:700 .78rem var(--display)}.rmove--up{color:#5fe0a5}.rmove--down{color:#ff6b6b}.rmove--new{color:var(--a2)}.rmove--same{color:var(--muted)}
.rband--shut{display:flex;align-items:center;gap:10px;min-height:48px;padding:0}.rband--shut .rband__h{margin:0;flex:0 0 auto}.rband__n{flex:1;font-size:.82rem;color:var(--muted)}.rband__go{font:700 1.2rem var(--display);color:var(--a2)}
.rbig{font:700 2.2rem/1 var(--display);color:#ece6d3}

/* Round 22: the small faces. */
.r22{padding:10px 0;border-bottom:1px solid var(--line)}.r22:last-child{border-bottom:0}.r22__f{display:flex;gap:14px}
.vx .r22.z1 .lface--sm .wk--big b{font-size:1.4rem!important}
.vx .r22.z2 .lface--sm .wk b{mask:repeating-linear-gradient(180deg,#000 0 3px,transparent 3px 4.2px)}
.vx .r22.z3 .lface--sm .wk b{mask:none}.vx .r22.z3 .lface--sm .wk{filter:drop-shadow(0 0 1px #000) drop-shadow(1px 1px 0 #000)}

/* Round 23: a more solid S. */
.r23{padding:8px 0;border-bottom:1px solid var(--line)}.r23:last-child{border-bottom:0}
.vx .r23.s1 .wk--S b{mask:repeating-linear-gradient(180deg,#000 0 3px,transparent 3px 3.7px),linear-gradient(65deg,#000 0 48%,transparent 48% 54%,#000 54%);mask-composite:intersect}
.vx .r23.s2 .wk--S b{mask:repeating-linear-gradient(180deg,#000 0 3px,transparent 3px 3.7px),linear-gradient(65deg,#000 0 49%,transparent 49% 52.5%,#000 52.5%);mask-composite:intersect}
.vx .r23.s3 .wk--S b{mask:repeating-linear-gradient(180deg,#000 0 3px,transparent 3px 3.9px)}
.vx .r23.s4 .wk--S b{mask:linear-gradient(#000 0 50%,transparent 50%),repeating-linear-gradient(180deg,#000 0 3px,transparent 3px 4.2px);mask-composite:add}

`;

const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Mockup: assess grades for scouting</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=Orbitron:wght@800;900&family=Share+Tech+Mono&family=Bangers&family=Anton&family=M+PLUS+Rounded+1c:wght@900&family=Ma+Shan+Zheng&family=Noto+Serif+TC:wght@900&family=Inter:wght@300;400;500;600&display=swap"><style>${css}</style></head><body>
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
</div>
<div class="round"><h1 class="intro" style="padding:0">Round 3: B2 on the 18 stats</h1><p class="muted">Owner: "I think B2 is good. Don't characters have more stats nowadays?" B2 on the street recruit's page as it is now (the owner's capture): the five groups, every stat a row with its number, a bar from the drivers' average on The Street, a letter and the gap. Judgement stays in words. Her stats are the capture's; the averages are made up.</p></div>
<div class="looks">
<div class="look" id="B3"><h3>B3 · Phone</h3>${lookB3}</div>
<div class="look look--wide" id="B3w"><h3>B3 · Wide</h3>${lookB3w}</div>
</div>
<div class="round"><h1 class="intro" style="padding:0">Round 4: simpler</h1><p class="muted">Owner: "Can you simplify the screen so it's a bit easier to see." One way of saying each thing: no gap column; a stat within one of the average gets no bar and a dim letter, so colour only marks real strengths and gaps; the summary in plain words, no box; a smaller ceiling.</p></div>
<div class="looks">
<div class="look" id="B4"><h3>B4 · Phone</h3>${lookB4}</div>
<div class="look look--wide" id="B4w"><h3>B4 · Wide</h3>${lookB4w}</div>
</div>
<div class="round"><h1 class="intro" style="padding:0">Round 5: a name in another tong, as scouting reveals it</h1><p class="muted">Owner: "mockup the three states". B4 on a name's page in Crew › Leads, moved to the 18 stats. Nothing is graded until someone has watched them; a first look shows every stat and a two-letter ceiling; the third look is sure. Our own runners' pages keep the plain stat glance.</p></div>
<div class="looks">
<div class="look" id="S0"><h3>1 · Not scouted</h3>${state0}</div>
<div class="look" id="S1"><h3>2 · First look</h3>${state1}</div>
<div class="look" id="S3"><h3>3 · Third look: the full picture</h3>${state3}</div>
</div>
<div class="round"><h1 class="intro" style="padding:0">Round 6: the same as our runners</h1><p class="muted">Owner: "That's too unclear, why don't we just have it show up in the same way as it would for our runners." No grades and no comparison: the stats in our runners' glance (green from 10, gold from 16), revealed by scouting as in round 5; development in words.</p></div>
<div class="looks">
<div class="look" id="G0"><h3>1 · Not scouted</h3>${g0}</div>
<div class="look" id="G1"><h3>2 · First look</h3>${g1}</div>
<div class="look" id="G3"><h3>3 · Third look: the full picture</h3>${g3}</div>
</div>
<div class="round"><h1 class="intro" style="padding:0">Round 7: the grades back, beside our runners' stats</h1><p class="muted">Owner: "Last time you rated them S, A etc, can we see that somewhere on the page." The stats stay as our runners'. A letter now reads as a rank among the same role in our division: S among the best on The Street, A better than most, B the middle, C worse than most, D among the worst. Two places for it, at the first look.</p></div>
<div class="looks">
<div class="look" id="H1"><h3>H1 · A Scout's grades box</h3>${h1}</div>
<div class="look" id="H2"><h3>H2 · A letter beside each stat</h3>${h2}</div>
</div>
<div class="round"><h1 class="intro" style="padding:0">Round 8: rank badges, the words in a popup</h1><p class="muted">Owner: "Can the font look a bit cooler like an actual game character, also I don't think the info needs to be there, it can be there on click as a popup." H1's box with only the letters and the stat names; the key and Jax's line open in a sheet when the ⓘ or any badge is tapped. Three looks for the badge.</p></div>
<div class="looks">
<div class="look" id="I1"><h3>1 · Metal plate</h3>${iStack('metal')}</div>
<div class="look" id="I2"><h3>2 · Neon</h3>${iStack('neon')}</div>
<div class="look" id="I3"><h3>3 · Rank letter</h3>${iStack('rank')}</div>
</div>
<div class="looks">
<div class="look ipop" id="I1p"><h3>Tapped: the popup (metal)</h3>${iStack('metal')}<div style="height:330px"></div>${sheet('metal')}</div>
<div class="look ipop" id="I3p"><h3>Tapped: the popup (rank letter)</h3>${iStack('rank')}<div style="height:330px"></div>${sheet('rank')}</div>
<div class="look" id="I3full"><h3>On the page (rank letter)</h3>${iPage('rank')}</div>
</div>
<div class="looks">
<div class="look" id="I1full"><h3>On the page (metal plate)</h3>${r5name('A name to watch, one day.') + r5deal('about ¥400', sendBtns('Send someone for a second look (two days)')) + iPage('metal')}</div>
<div class="look" id="I2full"><h3>On the page (neon)</h3>${r5name('A name to watch, one day.') + r5deal('about ¥400', sendBtns('Send someone for a second look (two days)')) + iPage('neon')}</div>
<div class="look" id="I3page"><h3>On the page (rank letter)</h3>${r5name('A name to watch, one day.') + r5deal('about ¥400', sendBtns('Send someone for a second look (two days)')) + iPage('rank')}</div>
</div>
<div class="looks">
${['metal', 'neon', 'rank'].map((st, i) => `<div class="look" id="I${i + 1}sm"><h3>Smaller letters (${['metal plate', 'neon', 'rank letter'][i]})</h3>${iPage(st, ' iw--sm')}</div>`).join('')}
</div>
<div class="round"><h1 class="intro" style="padding:0">Round 9: nine badge looks</h1><p class="muted">Owner: "Can I see more variations, rather than just cyberpunk ... some more anime style ones and then also some Chinese style ones." The small grades box (overall rank, Best at, Worst at), with the five ranks in a row at the foot of each.</p></div>
${round9}
<div class="round"><h1 class="intro" style="padding:0">Round 10: more along the metal / neon / rank lines</h1><p class="muted">Owner: "can I see more variations along these lines". Six more in the same family: the game's font slanted, cut corners, the rank colours (S gold, A green, B silver, C orange, D red), small.</p></div>
${round10}
<div class="round"><h1 class="intro" style="padding:0">Round 11: naked letters, and a tracker style</h1><p class="muted">Owner, on round 8's bare rank letter: "Can we try the naked letter variations and one in destiny style". Six letters with no plate, then one with square tiles and bars like a shooter's tracker.</p></div>
${round11}
<div class="round"><h1 class="intro" style="padding:0">Round 12: the letters on the people</h1><p class="muted">Owner: "Can I see this on the characters themselves". The Leads list as roster cards, the overall rank on the portrait, a letter on each stat tile; the name's page with the rank by the face. Three bare letters: extrude, glow, chrome.</p></div>
${round12}
${round12b}
<div class="round"><h1 class="intro" style="padding:0">Round 13: bare letters, shooter and cyberpunk</h1><p class="muted">Owner: "rule out any with the background, for me extrude right now, but try more destiny type and cyberpunk types".</p></div>
${round13}
<div class="round"><h1 class="intro" style="padding:0">Round 14: smaller, in the portrait's corner</h1><p class="muted">Owner: "could I see it smaller in the bottom right of the portrait, extrude and split".</p></div>
${round14}
<div class="round"><h1 class="intro" style="padding:0">Round 15: flat cyberpunk letters in the corner</h1><p class="muted">Owner: "Are there other flat styles, cyberpunk-like, that might be good there, and the S should definitely be a different colour at least".</p></div>
${round15}
<div class="round"><h1 class="intro" style="padding:0">Round 16: tilted, tighter in the corner, and the other screens</h1><p class="muted">Owner: "Split through letter and diagonal gap closer to bottom right corner, will it appear in other screens, if so please show. Can I also see the same variations with more tilted versions".</p></div>
${round16a}${round16b}
<div class="round"><h1 class="intro" style="padding:0">Round 17: scanlines and the diagonal cut, combined and spun off</h1><p class="muted">Owner: "Can I see regular scanlines [and] diagonal as the two top choices. Can I see a combined version of these, the originals and variations spinning off these choices".</p></div>
${round17}
<div class="round"><h1 class="intro" style="padding:0">Round 18: the combine at its real size</h1><p class="muted">Owner: "Well can I see it at the small view to check".</p></div>
${round18}
<div class="round"><h1 class="intro" style="padding:0">Round 19: the S edged in purple</h1><p class="muted">Owner: "and can the S have a very thin purple outline".</p></div>
${round19}
<div class="round"><h1 class="intro" style="padding:0">Round 20: the slate in chalk, the letter for our scout</h1><p class="muted">Owner: "could the slate use a different judgement system since it's more like form?" then "Ok mockup how it looks with this".</p></div>
${round20}
<div class="round"><h1 class="intro" style="padding:0">Round 21: the Anchor's list, top 50</h1><p class="muted">Owner: "should they just have the rating as a top list, 1-10, 11-20 ... the clearest best should be in and around where they deserve".</p></div>
${round21}
<div class="round"><h1 class="intro" style="padding:0">Round 22: the letter on a small face</h1><p class="muted">Owner: "I'd just debate, the S looks easy to tell?"</p></div>
${round22}
<div class="round"><h1 class="intro" style="padding:0">Round 23: the S, more solid</h1><p class="muted">Owner: "I like the look of it, can I just see the S a little more solid?"</p></div>
${round23}</body></html>`;
writeFileSync(here + 'index.html', page);

// ---- Captures ----------------------------------------------------------------------------------------------------------------
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const browser = await chromium.launch();
const p = await browser.newPage({ viewport: { width: 1180, height: 900 }, deviceScaleFactor: 2 });
await p.goto('file://' + here + 'index.html');
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(2500);
for (const id of ['A', 'B', 'C', 'A2', 'B2', 'C2', 'B3', 'B3w', 'B4', 'B4w', 'S0', 'S1', 'S3', 'G0', 'G1', 'G3', 'H1', 'H2', 'I1', 'I2', 'I3', 'I1p', 'I3p', 'I3full', 'I1full', 'I2full', 'I3page', 'I1sm', 'I2sm', 'I3sm']) await p.locator('#' + id).screenshot({ path: `${here}phone-${id}.png` });
for (const [i, st] of ['darkmetal', 'cutout', 'split', 'tag', 'diamond', 'foil'].entries()) await p.locator('.iwrap.w-' + st).screenshot({ path: `${here}w-${i + 1}-${st}.png` });
for (const [i, [st]] of N_LOOKS.entries()) await p.locator('.vbox.n-' + st).screenshot({ path: `${here}n-${i + 1}-${st}.png` });
for (const f of ['N-1', 'N-2', 'D1', 'D1page']) await p.locator('#' + f).screenshot({ path: `${here}compare-${f.toLowerCase()}.png` });
for (const [i, st] of ['extrude', 'glow', 'chrome'].entries()) await p.locator('.l-' + st).first().screenshot({ path: `${here}people-${i + 1}-${st}.png` });
for (const [i, [st]] of L2.entries()) await p.locator('.l-' + st).first().screenshot({ path: `${here}people-${i + 4}-${st}.png` });
for (const [i, [st]] of L3.entries()) await p.locator('.l-' + st).first().screenshot({ path: `${here}people-${i + 9}-${st}.png` });
for (let i = 1; i <= 4; i++) await p.locator('#P4-' + i).screenshot({ path: `${here}portrait-${i}.png` });
for (const [i, [st]] of L5.entries()) await p.locator('#X-' + st).screenshot({ path: `${here}flat-${i + 1}-${st}.png` });
for (const [i, [st]] of L5.entries()) await p.locator('#T-' + st).screenshot({ path: `${here}tilt-${i + 1}-${st}.png` });
for (const st of ['xsplit', 'xcut']) await p.locator('#SC-' + st).screenshot({ path: `${here}screens-${st}.png` });
for (const [i, [st]] of V17.entries()) await p.locator('#V-' + st).screenshot({ path: `${here}v-${String(i + 1).padStart(2, '0')}-${st}.png` });
for (const [i, [v]] of V18.entries()) await p.locator('#SV-' + v).screenshot({ path: `${here}small-${i + 1}-${v}.png` });
await p.locator('#V9-card').screenshot({ path: `${here}s-purple-card.png` });
await p.locator('#SV9').screenshot({ path: `${here}s-purple-small.png` });
for (const f of ['slate', 'name', 'key']) await p.locator('#R20-' + f).screenshot({ path: `${here}chalk-${f}.png` });
for (const f of ['list', 'name', 'key']) await p.locator('#R21-' + f).screenshot({ path: `${here}top50-${f}.png` });
await p.locator('#R22').screenshot({ path: `${here}small-face-fixes.png` });
await p.locator('#R23').screenshot({ path: `${here}s-solid.png` });
await p.locator('#L-1').screenshot({ path: `${here}compare-people.png` });
for (const f of ['W-1', 'W-2']) await p.locator('#' + f).screenshot({ path: `${here}compare-${f.toLowerCase()}.png` });
for (const f of ['cyber', 'anime', 'chinese']) await p.locator('#F-' + f).screenshot({ path: `${here}compare-${f}.png` });
await p.screenshot({ path: here + 'desktop.png', fullPage: true });
await browser.close();
console.log('wrote index.html, phone-A/B/C.png, phone-A2/B2/C2.png, phone-B3/B3w/B4/B4w.png, phone-S0/S1/S3.png, phone-G0/G1/G3.png, phone-H1/H2.png, phone-I*.png, desktop.png');
