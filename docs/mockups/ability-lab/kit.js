// Ability Lab kit (2026-11-20). Shared helpers for ability mockups. Picture only: nothing here touches the game.
// An ability file calls Kit.ability({...}) once; ability-lab.html draws a card per variant. See ../ABILITY-MOCKUPS.md.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };
  const st = { S: 1, STEP: false };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms * st.S));
  const tapWait = (svg) => (st.STEP ? new Promise((r) => { const h = () => { svg.removeEventListener('click', h); r(); }; svg.addEventListener('click', h); }) : Promise.resolve());
  const ease = { lin: (t) => t, io: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2), out: (t) => 1 - Math.pow(1 - t, 3), in: (t) => t * t * (1.4 - 0.4 * t) };
  const tween = (ms, fn, e = ease.lin) => new Promise((res) => { const t0 = performance.now(), d = ms * st.S; const f = (now) => { const t = Math.max(0, Math.min(1, (now - t0) / d)); fn(e(t), t); t < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const arcPt = (a, b, bow, t) => { const m = lerp(a, b, 0.5), dx = b[0] - a[0], dy = b[1] - a[1], c = [m[0] - dy * bow, m[1] + dx * bow]; return [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]]; };

  // The standard scene: four crew bottom-left, four foes top-right, three bits of cover. Same on every card so variants compare fairly.
  const CREW = { K: [50, 178, 'Kade'], M: [100, 204, 'Mara'], J: [38, 122, 'Joss'], V: [112, 152, 'Vex'] };
  const FOES = { g1: [272, 52, 'A'], g2: [312, 104, 'B'], g3: [250, 112, 'C'], g4: [300, 164, 'D'] };
  const COVER = [[168, 92, 10, 52], [206, 158, 44, 10], [228, 60, 10, 36]];
  const NAME = { g1: 'Guard A', g2: 'Guard B', g3: 'Guard C', g4: 'Guard D', K: 'Kade', M: 'Mara', J: 'Joss', V: 'Vex' };
  const COL = (id) => (CREW[id] ? '#3de8d8' : '#ff8a98');

  function scene(svg, opts = {}) {
    svg.innerHTML = '';
    const u = { svg, tok: {} };
    u.world = el('g', {}, svg); // everything on the map (2026-12-12): the camera in fx.js moves this layer; letterbox bars stay outside it
    const back = el('g', {}, u.world);
    // A card may stage its own map (2026-12-16, the shotgun's cone on a real site): opts.h (the map's height), opts.back(back) draws the
    // ground and cover, opts.crew and opts.foes replace the standard tokens ({ id: [x, y, 'Label'] }).
    if (opts.h) svg.setAttribute('viewBox', `0 0 360 ${opts.h}`);
    if (opts.back) opts.back(back); else for (const c of COVER) el('rect', { class: 'cover', x: c[0], y: c[1], width: c[2], height: c[3] }, back);
    u.fx0 = el('g', {}, u.world); const toks = el('g', {}, u.world); u.fx = el('g', {}, u.world);
    const mk = (id, [x, y, l], cls) => {
      const g = el('g', { class: 'tok ' + cls, transform: `translate(${x} ${y})` }, toks);
      el('circle', { class: 'b', r: 10 }, g); el('text', {}, g).textContent = l[0];
      el('rect', { x: -9, y: 13, width: 18, height: 2.5, fill: '#222' }, g);
      const hp = el('rect', { x: -9, y: 13, width: 18, height: 2.5, fill: cls === 'crew' ? '#3de8d8' : '#ff3d5f' }, g);
      u.tok[id] = { g, pos: [x, y], hp, hpv: 1 };
    };
    const crew = opts.crew ?? CREW, foes = opts.foes ?? FOES;
    for (const k in crew) mk(k, crew[k], 'crew');
    for (const k in foes) mk(k, foes[k], 'foe');
    if (opts.hurt) for (const id in opts.hurt) setHp(u, id, opts.hurt[id]);
    return u;
  }
  const P = (u, id) => u.tok[id].pos;
  function setHp(u, id, v) { const o = u.tok[id]; o.hpv = Math.max(0, Math.min(1, v)); o.hp.setAttribute('width', 18 * o.hpv); }
  const dmg = (u, id, v) => setHp(u, id, u.tok[id].hpv - v / 40);
  const heal = (u, id, v) => setHp(u, id, u.tok[id].hpv + v / 40);
  const focus = (u, ids) => { for (const k in u.tok) { const g = u.tok[k].g; g.style.transition = 'opacity .2s'; g.style.opacity = !ids || ids.includes(k) ? 1 : 0.3; } };
  const gone = (e, ms) => { u_fx(e); setTimeout(() => e.remove(), ms * st.S); return e; };
  let CUR = null; const u_fx = (e) => CUR.fx.append(e);
  const use = (u) => { CUR = u; return u; };

  const float = (u, at, text, color = '#ff8a98') => { const t = el('text', { class: 'float', x: at[0], y: at[1] - 14, fill: color }, u.fx); t.textContent = text; tween(900, (e) => { t.setAttribute('y', at[1] - 14 - e * 10); t.style.opacity = 1 - Math.max(0, (e - 0.7) / 0.3); }).then(() => t.remove()); };
  const label = (u, at, text, color = '#f2d541') => { const t = el('text', { class: 'tag-svg', x: at[0], y: at[1] }, u.fx); t.style.fill = color; t.textContent = text; return t; };
  const groupBox = (u, ids, name) => {
    const pts = ids.map((id) => P(u, id)), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x = Math.min(...xs) - 18, y = Math.min(...ys) - 18;
    const w = Math.max(...xs) - Math.min(...xs) + 36, h = Math.max(...ys) - Math.min(...ys) + 36;
    el('rect', { x, y, width: w, height: h, fill: 'none', stroke: '#697787', 'stroke-width': 1, 'stroke-dasharray': '4 3' }, u.fx0);
    label(u, [x + w / 2, y - 5], name, '#a8b4c3');
  };
  const ring = (u, at, color, r1 = 16, ms = 420, w = 2) => { const c = el('circle', { cx: at[0], cy: at[1], r: 3, fill: 'none', stroke: color, 'stroke-width': w }, u.fx); tween(ms, (e) => { c.setAttribute('r', 3 + (r1 - 3) * e); c.style.opacity = 1 - e; }).then(() => c.remove()); };
  const sparks = (u, at, color, n = 6, len = 10, ms = 360) => { for (let i = 0; i < n; i++) { const a = (Math.PI * 2 * i) / n + Math.random() * 0.5; const l = el('line', { stroke: color, 'stroke-width': 1.4, 'stroke-linecap': 'round' }, u.fx); tween(ms, (e) => { const r0 = 3 + len * e * 0.4, r1 = 3 + len * e; l.setAttribute('x1', at[0] + Math.cos(a) * r0); l.setAttribute('y1', at[1] + Math.sin(a) * r0); l.setAttribute('x2', at[0] + Math.cos(a) * r1); l.setAttribute('y2', at[1] + Math.sin(a) * r1); l.style.opacity = 1 - e; }, ease.out).then(() => l.remove()); } };
  const shake = (u, id, ms = 300) => { const o = u.tok[id]; const [x, y] = o.pos; return tween(ms, (e) => { o.g.setAttribute('transform', `translate(${x + (1 - e) * 3 * Math.sin(e * 40)} ${y})`); }).then(() => o.g.setAttribute('transform', `translate(${x} ${y})`)); };
  const bolt = (u, a, b, color, ms, w = 1.4) => { const l = el('line', { x1: a[0], y1: a[1], x2: a[0], y2: a[1], stroke: color, 'stroke-width': w, 'stroke-linecap': 'round' }, u.fx); return tween(ms, (e) => { const h = lerp(a, b, e), t = lerp(a, b, Math.max(0, e - 0.35)); l.setAttribute('x1', t[0]); l.setAttribute('y1', t[1]); l.setAttribute('x2', h[0]); l.setAttribute('y2', h[1]); }).then(() => l.remove()); };
  // A line that grows from a to b and stays (returns the element after it has grown).
  const grow = async (u, a, b, ms, attrs = {}, e = ease.out) => { const l = el('line', { x1: a[0], y1: a[1], x2: a[0], y2: a[1], stroke: '#fff', 'stroke-width': 1.5, 'stroke-linecap': 'round', ...attrs }, u.fx); await tween(ms, (t) => { const h = lerp(a, b, t); l.setAttribute('x2', h[0]); l.setAttribute('y2', h[1]); }, e); return l; };
  const fade = (e, ms = 400) => tween(ms, (t) => { e.style.opacity = 1 - t; }).then(() => e.remove());
  // A dot that follows a curved path from a to b.
  const orb = async (u, a, b, ms, attrs = {}, bow = 0.25, e = ease.io) => { const d = el('circle', { r: 3, fill: '#fff', ...attrs }, u.fx); await tween(ms, (t) => { const p = arcPt(a, b, bow, t); d.setAttribute('cx', p[0]); d.setAttribute('cy', p[1]); }, e); d.remove(); };
  const glow = (u, id, color, ms = 600) => { const p = P(u, id); const c = el('circle', { cx: p[0], cy: p[1], r: 14, fill: 'none', stroke: color, 'stroke-width': 2 }, u.fx); tween(ms, (e) => { c.style.opacity = 0.5 + 0.5 * Math.sin(e * Math.PI); c.setAttribute('r', 14 + 3 * Math.sin(e * Math.PI)); }).then(() => c.remove()); };
  // Letterbox bars with a title (the special-move frame the game already uses).
  function bars(svg, on, title = '') { let b = svg.querySelector('.lb'); if (!b) b = el('g', { class: 'lb' }, svg); b.innerHTML = ''; if (!on) return; const t = el('rect', { x: 0, y: 0, width: 360, height: 0, fill: '#000' }, b), m = el('rect', { x: 0, y: 230, width: 360, height: 0, fill: '#000' }, b); tween(300, (e) => { t.setAttribute('height', 20 * e); m.setAttribute('y', 230 - 20 * e); m.setAttribute('height', 20 * e); }); el('text', { class: 'tag-svg', x: 180, y: 14, style: 'font-size:11px;fill:#f2d541' }, b).textContent = title; }
  const dim = (u, on) => u.svg.querySelectorAll('.cover').forEach((c) => (c.style.opacity = on ? 0.4 : 1));

  // An extra token (an arrival): Kit.spawn(u, 'E', [x, y], 'foe') adds it to the scene and returns { g, pos }, movable with Kit.moveTo.
  function spawn(u, label, at, cls = 'foe') { const g = el('g', { class: 'tok ' + cls, transform: `translate(${at[0]} ${at[1]})` }, u.fx0.parentNode.insertBefore(el('g', {}), u.fx)); el('circle', { class: 'b', r: 10 }, g); el('text', {}, g).textContent = label; return { g, pos: at }; }
  const moveTo = (o, to, ms, e = ease.io) => { const from = o.pos; o.pos = to; return tween(ms, (t) => { const p = lerp(from, to, t); o.g.setAttribute('transform', `translate(${p[0]} ${p[1]})`); }, e); };
  function scoutDrone(u, at) {
    const g = el('g', { transform: `translate(${at[0]} ${at[1]})` }, u.fx);
    el('path', { d: 'M0 -5L5 0L0 5L-5 0Z', fill: '#3de8d8' }, g);
    el('path', { d: 'M-4 -2L-9 -5M4 -2L9 -5M-4 2L-9 5M4 2L9 5', stroke: '#3de8d8', 'stroke-width': 1.3, fill: 'none' }, g);
    for (const [x, y] of [[-10, -6], [10, -6], [-10, 6], [10, 6]]) el('circle', { cx: x, cy: y, r: 1.7, fill: '#ffd27a' }, g);
    return g;
  }
  async function flyDrone(u, from, to, ms = 560) {
    const a = P(u, from), b = P(u, to), g = scoutDrone(u, a);
    await tween(ms, (t) => { const p = lerp(a, b, t); g.setAttribute('transform', `translate(${p[0]} ${p[1]})`); });
    return g;
  }
  // An armour plate on a foe: two arcs round the token (the same shape the game draws). Returns the group; plate.split() cracks it open.
  function plate(u, id, color = '#3de8d8') { const [x, y] = P(u, id); const g = el('g', { transform: `translate(${x} ${y})` }, u.fx); const top = el('path', { d: 'M-12 -4A12.5 12.5 0 0 1 12 -4', fill: 'none', stroke: color, 'stroke-width': 2, 'stroke-linecap': 'round' }, g), bot = el('path', { d: 'M-12 4A12.5 12.5 0 0 0 12 4', fill: 'none', stroke: color, 'stroke-width': 2, 'stroke-linecap': 'round' }, g); g.top = top; g.bot = bot; return g; }

  // The folding bow (2026-12-07; docs/mockups/2026-12-06-cyber-bow). ang: degrees from a to b. bow(u, id, toward, col): a bow drawn
  // at a unit, facing `toward`; .draw(t) pulls the string back (0 to 1) and lights it brighter the further back it comes, as the lore says.
  // arrow(u, col): an arrow (shaft, head, lit fletching), placed with Kit.place. fly(u, a, b, ms, o): an arrow from a to b, straight or
  // arced (o.arc), pointing along its path, a fading streak behind (o.streak); resolves with the arrow where it stopped. lint(u, at):
  // a spent mayfly-fibre arrow unravelling into grey lint.
  const ang = (a, b) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  function bow(u, id, toward, col = '#3de8d8') {
    const p = P(u, id); const g = el('g', { transform: `translate(${p[0]} ${p[1]}) rotate(${ang(p, toward)})` }, u.fx);
    el('path', { d: 'M13 -12 Q23 0 13 12', fill: 'none', stroke: '#c9ced8', 'stroke-width': 1.8, 'stroke-linecap': 'round' }, g);
    const s = el('path', { d: 'M13 -12 L13 0 L13 12', fill: 'none', stroke: col, 'stroke-width': 0.9, opacity: 0.6 }, g);
    g.draw = (t) => { s.setAttribute('d', `M13 -12 L${13 - 9 * t} 0 L13 12`); s.setAttribute('opacity', 0.6 + 0.4 * t); s.setAttribute('stroke-width', 0.9 + 0.9 * t); s.style.filter = `drop-shadow(0 0 ${1 + 4 * t}px ${col})`; };
    return g;
  }
  function arrow(u, col = '#3de8d8') { const g = el('g', {}, u.fx); el('line', { x1: -13, y1: 0, x2: 0, y2: 0, stroke: '#e9ecf1', 'stroke-width': 1.2, 'stroke-linecap': 'round' }, g); el('path', { d: 'M2.5 0L-2.5 -2.4L-1.4 0L-2.5 2.4Z', fill: '#fff' }, g); el('path', { d: 'M-13 0L-16 -2.6M-13 0L-16 2.6M-10.5 0L-13.5 -2.6M-10.5 0L-13.5 2.6', stroke: col, 'stroke-width': 1, style: `filter:drop-shadow(0 0 2px ${col})` }, g); return g; }
  const place = (g, at, deg) => g.setAttribute('transform', `translate(${at[0]} ${at[1]}) rotate(${deg})`);
  async function fly(u, a, b, ms, o = {}) {
    const g = o.g ?? arrow(u, o.col); const pt = (t) => (o.arc ? arcPt(a, b, o.arc, t) : lerp(a, b, t));
    const tr = o.streak ? el('line', { x1: a[0], y1: a[1], x2: a[0], y2: a[1], stroke: o.streak, 'stroke-width': 1, 'stroke-linecap': 'round', opacity: 0.7 }, u.fx) : null;
    await tween(ms, (t) => { const h = pt(t), q = pt(Math.min(1, t + 0.02)), back = pt(Math.max(0, t - 0.25)); place(g, h, ang(t < 0.98 ? h : pt(0.97), t < 0.98 ? q : b)); if (tr) { tr.setAttribute('x1', back[0]); tr.setAttribute('y1', back[1]); tr.setAttribute('x2', h[0]); tr.setAttribute('y2', h[1]); } }, o.e ?? ease.lin);
    if (tr) fade(tr, 250);
    return g;
  }
  function lint(u, at, n = 12, ms = 1300) { for (let i = 0; i < n; i++) { const d = el('circle', { cx: at[0], cy: at[1], r: 0.6 + Math.random() * 0.9, fill: '#9aa1ad' }, u.fx); const dx = (Math.random() - 0.5) * 16, dy = 4 + Math.random() * 12; tween(ms, (e) => { d.setAttribute('cx', at[0] + dx * e); d.setAttribute('cy', at[1] + dy * e + Math.sin(e * 9 + i) * 1.5); d.style.opacity = 1 - e; }, ease.out).then(() => d.remove()); } }
  // An enemy's shot telegraphed at a crew member (the round's threat): a red dashed aim line with a small reticle. .cancel(label) breaks it.
  function threat(u, from, to) {
    const a = P(u, from), b = P(u, to); const g = el('g', {}, u.fx0);
    const l = el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#ff3d5f', 'stroke-width': 1.1, 'stroke-dasharray': '4 3', opacity: 0.8 }, g);
    el('circle', { cx: b[0], cy: b[1], r: 13, fill: 'none', stroke: '#ff3d5f', 'stroke-width': 1, 'stroke-dasharray': '3 3', opacity: 0.8 }, g);
    g.cancel = async (text, col = '#6ec8ff') => { const m = lerp(a, b, 0.5); el('path', { d: `M${m[0] - 6} ${m[1] - 6}L${m[0] + 6} ${m[1] + 6}M${m[0] + 6} ${m[1] - 6}L${m[0] - 6} ${m[1] + 6}`, stroke: col, 'stroke-width': 2, 'stroke-linecap': 'round' }, g); if (text) label(u, [m[0], m[1] - 10], text, col); await tween(500, (e) => { l.setAttribute('stroke-dasharray', `${4 - 3 * e} ${3 + 6 * e}`); l.style.opacity = 0.8 - 0.6 * e; l.setAttribute('stroke', e > 0.3 ? '#5b6372' : '#ff3d5f'); }); };
    return g;
  }

  // ---- the lab: registry, cards, picks ----
  const abilities = [];
  const ability = (a) => abilities.push(a);
  const picks = (() => { try { return JSON.parse(localStorage.getItem('ability-lab-picks') || '{}'); } catch (e) { return {}; } })();
  const savePicks = () => { try { localStorage.setItem('ability-lab-picks', JSON.stringify(picks)); } catch (e) { /* the sandbox may refuse */ } };
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const busy = new Set();

  // Newest first (2026-12-12): each ability says when it was mocked up (added: 'YYYY-MM-DD') and whether its picked look is in the
  // game (inGame: true; false while it is a proposal or waits on a pick). The filter row shows all, in game, or not yet.
  const fmtDay = (d) => new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  // The in-game wording (2026-12-12): a.text = { slot, needs, word, desc, offer, feed: [...] } (a move or payload), laid out as the game
  // shows it (the card, the offer line, the word(s) over the token, the fight feed with the scene's names filled in), to check that the
  // words say what the cards show. A weapon adds { title, rows: [[label, [lines]]] } (its orders, the round screen) and may leave out offer;
  // live: true when the text is the game's own today (quoted from data/gear.js and data/fightText.js), not a draft.
  // Placeholders are the game's own (data/fightText.js; owner, 2026-12-13): {who} the runner acting, {enemy} an enemy (the one hit, or the
  // one a status lands on), {to} a second enemy (where something passes to), {enemies} a group, {target} a crewmate (never an enemy), and
  // {op} the runner in an offer. Each has its own sample name, so a misused one reads wrong; text.names overrides them to match a scene.
  // tests/abilitylab.test.js fails on any placeholder the game doesn't use.
  const SAMPLE = { op: 'Vex', who: 'Kade', enemy: 'Guard B', to: 'Guard C', enemies: 'Guards A, B and C', target: 'Mara' };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fill = (t, names = {}) => esc(t).replace(/\{(\w+)\}/g, (m, k) => names[k] ?? SAMPLE[k] ?? m);
  function wording(a) {
    const t = a.text; const box = h('div', 'card words');
    box.append(h('span', 'tag', t.live ? 'How the game says it now (quoted from the game)' : 'How the game will say it (draft)'));
    box.append(h('div', 'skill', `<b>${esc(t.title || a.name)}</b> <span>${esc(t.slot)} · ${t.slot === 'Weapon' ? 'rolls on' : 'needs'} ${esc(t.needs)}</span><p>${esc(t.desc)}</p>`));
    if (t.offer) box.append(h('div', 'wl', `<i>When offered</i>${fill(t.offer, t.names)}`));
    const words = [].concat(t.word || []);
    if (words.length) box.append(h('div', 'wl', `<i>Over the token</i>${words.map((w) => `<span class="word">${esc(w)}</span>`).join(' ')}`));
    for (const [label, lines] of t.rows || []) box.append(h('div', 'wl', `<i>${esc(label)}</i>${lines.map((l) => `<span class="feed">${fill(l, t.names)}</span>`).join('')}`));
    box.append(h('div', 'wl', `<i>Fight feed</i>${t.feed.map((l) => `<span class="feed">${fill(l, t.names)}</span>`).join('')}`));
    return box;
  }
  function render(root) {
    const order = abilities.map((a, i) => [a, i]).sort(([a, i], [b, j]) => (b.added || '').localeCompare(a.added || '') || j - i).map(([a]) => a);
    const nIn = abilities.filter((a) => a.inGame).length;
    const filt = h('div', 'filt');
    const ways = [['all', `All (${abilities.length})`], ['in', `In game (${nIn})`], ['not', `Not yet (${abilities.length - nIn})`]];
    for (const [k, t] of ways) { const b = h('button', '', t); b.dataset.k = k; filt.append(b); }
    root.append(h('p', 'count', 'Newest first. In game: the picked look is built in the fights. Not yet: a proposal, or waiting on a pick.'), filt);
    const index = h('div', 'chips'); root.append(index);
    const rows = [];
    for (const a of order) {
      const way = a.inGame ? 'in' : 'not';
      const chip = h('a', 'chip-link' + (a.inGame ? '' : ' no'), a.name); chip.href = '#' + a.id; index.append(chip);
      const sec = h('section'); sec.id = a.id; root.append(sec);
      rows.push([way, chip, sec]);
      const head = h('h2', '', a.name);
      head.append(h('span', 'badge ' + way, a.inGame ? 'In game' : a.chosen ? 'Picked, not built' : 'Proposal'));
      if (a.added) head.append(h('span', 'when', fmtDay(a.added)));
      sec.append(head, h('p', 'rules', `<b>${a.proposed ? 'Proposal · not built or balance-tested:' : 'In the game:'}</b> ${a.rules}`));
      if (a.decided) sec.append(h('p', 'decided', `Decided: ${a.decided}`));
      if (a.text) sec.append(wording(a));
      const playAll = h('button', '', 'Play all ' + a.name); sec.append(playAll);
      const plays = [];
      for (const v of a.variants) {
        const card = h('div', 'card'); sec.append(card);
        // chosen (2026-12-12): the card(s) the owner picked. Tagged In game once built (Chosen while not), and the old Now card Before.
        const picked = (a.chosen || []).includes(v.id);
        const tag = picked ? (a.inGame ? 'In game' : 'Chosen · not built yet') : v.id === 'now' && a.inGame && a.chosen && !a.chosen.includes('now') ? 'Before' : v.tag || 'Proposal';
        if (picked) card.classList.add(a.inGame ? 'live' : 'chosen');
        card.append(h('span', 'tag', tag), h('h3', '', v.name));
        const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 360 230'); card.append(svg);
        const row = h('div', 'row'); card.append(row);
        const play = h('button', '', 'Play'); const pick = h('button', 'pickbtn', 'Pick this'); row.append(play, pick);
        if (v.note) card.append(h('div', 'note', v.note));
        const key = a.id + ':' + v.id;
        const paint = () => { pick.classList.toggle('on', picks[a.id] === v.id); pick.textContent = picks[a.id] === v.id ? 'Picked ✓' : 'Pick this'; };
        pick.onclick = () => { picks[a.id] = picks[a.id] === v.id ? undefined : v.id; if (!picks[a.id]) delete picks[a.id]; savePicks(); sec.querySelectorAll('.pickbtn').forEach((b) => b._paint()); summary(); };
        pick._paint = paint; paint();
        const run = async () => { if (busy.has(key)) return; busy.add(key); play.disabled = true; try { const u = use(scene(svg, a.scene)); await v.play(u, svg); } finally { busy.delete(key); play.disabled = false; } };
        play.onclick = run; plays.push(run); use(scene(svg, a.scene));
      }
      playAll.onclick = async () => { for (const p of plays) { await p(); await wait(500); } };
    }
    const sum = h('div', 'card'); sum.append(h('h3', '', 'Your picks'));
    const out = h('pre', 'picks'); const copy = h('button', '', 'Copy picks'); sum.append(out, copy); root.append(sum);
    const summary = () => { out.textContent = order.map((a) => `${a.id}: ${picks[a.id] ?? '(none yet)'}`).join('\n'); };
    copy.onclick = () => { try { navigator.clipboard.writeText(out.textContent); copy.textContent = 'Copied'; } catch (e) { copy.textContent = 'Select the text above'; } };
    summary();
    const show = (k) => {
      filt.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.k === k));
      for (const [way, chip, sec] of rows) chip.hidden = sec.hidden = k !== 'all' && k !== way;
    };
    filt.onclick = (e) => { const b = e.target.closest('button'); if (b) show(b.dataset.k); };
    show('all');
  }
  // A billowing cloud (2026-12-11, the Frost Grenade's picked look; shared by frost pieces): soft puffs inside one group, blurred and churned
  // by an animated turbulence filter, rolling out low from `at` to about R, then drifting and thinning over `linger`. onEdge(edge) is
  // called each frame while it rolls (edge: how far it reaches, in y-squashed units). Resolves when it has rolled out; it thins by itself.
  // { strength }: how hard the edges churn (1 = the grenade's). Returns { rolled, gone } promises.
  function cloud(u, at, { R = 56, roll = 1100, linger = 1700, N = 26, strength = 1, peak = 1, onEdge = null, rim = '#cdeeff', core = '#f4fbff' } = {}) { // rim/core: the puffs' colours (frost by default; smoke or dust for the frag, 2026-12-11)
    const fid = 'kc' + Math.floor(Math.random() * 1e9);
    const defs = el('defs', {}, u.fx0);
    const f = el('filter', { id: fid, x: '-40%', y: '-40%', width: '180%', height: '180%' }, defs);
    const turb = el('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.045 0.07', numOctaves: 3, seed: 1 + Math.floor(Math.random() * 9), result: 'n' }, f);
    const disp = el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: 0, xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' }, f);
    el('feGaussianBlur', { in: 'd', stdDeviation: 2.2 }, f);
    const g = el('g', { filter: `url(#${fid})` }, u.fx);
    const puffs = [];
    for (let i = 0; i < N; i++) {
      const heart = i < 6;
      const a = (i / N) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
      const reach = heart ? R * (0.1 + Math.random() * 0.18) : R * (0.46 + Math.random() * 0.54);
      const r1 = heart ? R * (0.25 + Math.random() * 0.09) : R * (0.16 + Math.random() * 0.14);
      const born = heart ? i * 0.04 : 0.13 + Math.random() * 0.47;
      const c = el('circle', { cx: at[0], cy: at[1], r: 1, fill: reach > R * 0.55 ? rim : core, opacity: 0 }, g);
      puffs.push({ c, a, reach, r1, born, peak: (reach > R * 0.55 ? 0.55 : 0.75) * peak, drift: 4 + Math.random() * 6 });
    }
    let rolledRes; const rolled = new Promise((r) => { rolledRes = r; });
    const gone = tween(roll + linger, (_, t) => {
      const ms = t * (roll + linger); const k0 = Math.min(1, ms / roll); const wind = Math.max(0, (ms - roll) / linger);
      disp.setAttribute('scale', ((6 + 6 * k0) * strength).toFixed(1));
      turb.setAttribute('baseFrequency', `${(0.045 + 0.01 * Math.sin(ms / 260)).toFixed(4)} ${(0.07 + 0.012 * Math.cos(ms / 310)).toFixed(4)}`);
      let edge = 0;
      for (const p of puffs) {
        const tt = Math.max(0, Math.min(1, (k0 - p.born) / (1 - p.born))); const k = ease.out(tt);
        const x = at[0] + Math.cos(p.a) * p.reach * k + wind * p.drift, y = at[1] + Math.sin(p.a) * p.reach * k * 0.72 - wind * 3;
        const r = 1 + (p.r1 - 1) * k + wind * 4;
        p.c.setAttribute('cx', x.toFixed(1)); p.c.setAttribute('cy', y.toFixed(1)); p.c.setAttribute('r', r.toFixed(1));
        p.c.style.opacity = (p.peak * Math.min(1, tt * 2.5) * (1 - wind)).toFixed(3);
        edge = Math.max(edge, p.reach * k + r * 0.6);
      }
      if (onEdge && k0 < 1) onEdge(edge);
      if (k0 >= 1 && rolledRes) { if (onEdge) onEdge(Infinity); rolledRes(); rolledRes = null; }
    }).then(() => { g.remove(); defs.remove(); if (rolledRes) rolledRes(); });
    return { rolled, gone };
  }

  window.Kit = { cloud, ang, bow, arrow, place, fly, flyDrone, groupBox, lint, threat, spawn, moveTo, plate, el, st, wait, tapWait, ease, tween, lerp, arcPt, scene, P, setHp, dmg, heal, focus, use, float, label, ring, sparks, shake, bolt, grow, fade, orb, glow, bars, dim, gone, NAME, COL, ability, render, abilities, CREW, FOES };
})();
