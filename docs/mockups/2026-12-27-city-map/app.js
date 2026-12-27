{
const $ = (id) => document.getElementById(id);
const OPTS = {
  today: { tab: 'Today', name: 'In the game now', sum: '', facts: [['What it is', 'Flat shapes in each gang\'s colour, with name labels. This is a picture of your live map, so it can\'t be tapped here.'], ['What\'s missing', 'Nothing on it says what a district is like. The roofs, stalls and lit windows in the rest of the game never reach this screen.']] },
  top: { tab: 'From above', name: 'From above', sum: 'Every roof seen from straight up, with hard shadows. The truest top-down map, and the clearest district edges.',
    facts: [['When you pick one', 'It stays lit with its edge in the gang\'s colour, and the rest of the city goes dark.'], ['Best at', 'Clear borders. Nothing overlaps, so where you tap is exactly what you see.'], ['Weak spot', 'Towers look like any other roof from above, so Glass Heights loses its height.']] },
  tilt: { tab: 'Tilted', name: 'Tilted model', sum: 'The same city tilted so the walls and lit windows show. It matches the new fight look most closely.',
    facts: [['When you pick one', 'The whole district lifts out of the city like a piece of a model.'], ['Best at', 'Character. Glass Heights towers over the Basin, and the cranes stand over the Docks.'], ['Weak spot', 'Tall buildings cover a little of the district behind them, so borders are softer.']] },
  grid: { tab: 'Street lights', name: 'Street lights', sum: 'Dark blocks with only the streets lit, in each gang\'s colour. Closest to the menus around it.',
    facts: [['When you pick one', 'Its streets flare to full brightness and the rest dims.'], ['Best at', 'Reading at a glance. Crews, calls and heat stand out most on the dark ground.'], ['Weak spot', 'Less sense of place. It is a better version of today\'s map more than a new one.']] },
};
let mode = 'tilt', pick = null, painted = null;
const stage = $('stage'), hit = $('hit');
hit.setAttribute('viewBox', `${WORLD.x} ${WORLD.y} ${WORLD.w} ${WORLD.h}`);
const full = (k) => CITY[k].full ?? CITY[k].name;
const src = FACES.map((f) => 'data:image/svg+xml,' + encodeURIComponent(f.s));
const sub = (k) => { const D = CITY[k]; if (D.locked) return ''; const a = []; if (D.hall) a.push(`⌂ ${D.hall}`); if (D.jobs.length) a.push(`${D.jobs.length} job${D.jobs.length > 1 ? 's' : ''}`); if (D.heat > 2) a.push(`<span class="${D.heat > 5 ? 'hot' : D.heat > 2 ? 'warm' : ''}">heat ${D.heat}</span>`); return a.length ? `<small>${a.join(' · ')}</small>` : ''; };
const says = (k) => { const D = CITY[k]; return D.locked ? `${full(k)}, locked` : `${full(k)}, ${D.jobs.length || 'no'} job${D.jobs.length === 1 ? '' : 's'}, heat ${D.heat} of 10${D.raid ? ', a raid is coming' : ''}`; };

hit.innerHTML = `<path id="harbour" d="M${WORLD.x} ${WORLD.y}h${WORLD.w}v${WORLD.h}h-${WORLD.w}z"/>`
  + KEYS.map((k) => `<path class="d" data-k="${k}" tabindex="0" role="button" aria-label="${says(k)}" d="M${CITY[k].pts.map((p) => p.join(' ')).join('L')}Z"/>`).join('')
  + CREWS.map((c) => { const a = CITY[c.from].plate, b = CITY[c.at].plate, e = [b[0] + c.d[0], b[1] + c.d[1]]; return `<path data-at="${c.at}" class="r ${c.call ? 'call' : ''}" d="M${a}Q${(a[0] + e[0]) / 2 - 24} ${(a[1] + e[1]) / 2} ${e}"/>`; }).join('');
$('labels').innerHTML = CREWS.map((c, i) => `<div class="cr ${c.call ? 'call' : ''}" data-c="${i}">${c.who.map((w) => `<img src="${src[w]}" alt="">`).join('')}</div>`).join('')
  + KEYS.map((k) => `<button class="lb ${CITY[k].locked ? 'lk' : ''}" data-k="${k}" tabindex="-1" aria-hidden="true" style="--t:${CITY[k].turf}">${CITY[k].raid ? `<em>Raid ${CITY[k].raid}</em>` : ''}${CITY[k].name}${sub(k)}</button>`).join('');

/** What the stage looks at: the whole city, or the picked district with room round it. */
function view() {
  const W = stage.clientWidth, H = stage.clientHeight; let x0 = 2, x1 = 360, y0 = 2, y1 = 406;
  if (mode === 'tilt') y0 = -8;
  if (pick) { const P = CITY[pick].pts, xs = P.map((p) => p[0]), ys = P.map((p) => p[1]); x0 = Math.min(...xs) - 14; x1 = Math.max(...xs) + 14; y0 = Math.min(...ys) - 26; y1 = Math.max(...ys) + 18; }
  const s = Math.max(Math.min(W / (x1 - x0), H / (y1 - y0), 3.4), W / WORLD.w, H / WORLD.h);
  const cl = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  return { s, x: cl((x0 + x1) / 2 - W / s / 2, WORLD.x, WORLD.x + WORLD.w - W / s), y: cl((y0 + y1) / 2 - H / s / 2, WORLD.y, WORLD.y + WORLD.h - H / s), W, H };
}
function place() {
  const v = view(); $('world').style.transform = `translate(${(WORLD.x - v.x) * v.s}px,${(WORLD.y - v.y) * v.s}px) scale(${v.s})`;
  const put = (el, [x, y], hold) => { const w = el.offsetWidth, h = el.offsetHeight; let X = (x - v.x) * v.s - w / 2, Y = (y - v.y) * v.s - h / 2; if (hold) X = Math.max(4, Math.min(v.W - w - 4, X)); el.style.transform = `translate(${X}px,${Y}px)`; };
  for (const b of document.querySelectorAll('.lb')) { const k = b.dataset.k, p = [...CITY[k].plate]; if (k === pick) p[1] = Math.max(...CITY[k].pts.map((q) => q[1])) + 4; put(b, p, !pick || k === pick); b.classList.toggle('dim', !!pick && k !== pick); b.classList.toggle('pick', k === pick); }
  for (const c of document.querySelectorAll('.cr')) { const C = CREWS[c.dataset.c], p = CITY[C.at].plate, q = v.s < 1 || pick ? 1 : 1 / v.s; put(c, [p[0] + C.d[0] * Math.max(q, .75), p[1] + C.d[1] * Math.max(q, .75)]); c.classList.toggle('dim', !!pick && C.at !== pick); }
}
function info() {
  const D = CITY[pick]; $('head').innerHTML = mode === 'today' ? 'The map' : pick ? `${full(pick)} <small>${D.zh}</small>` : 'The map <small>Lantern Bay tonight</small>';
  const crew = CREWS.filter((c) => !pick || c.at === pick).map((c) => `<div class="row"><span>${c.job}<small>${full(c.at)}, ${c.day}</small></span><span class="${c.call ? 'cl' : ''}">${c.call ? 'Calling' : 'Out'}</span></div>`).join('');
  $('info').innerHTML = pick ? `<h3>${full(pick)}</h3><p class="sub">${D.side}${D.who ? ` · ${D.who}` : ''}${D.locked ? '' : ` · heat ${D.heat}/10`}</p>` + (D.locked ? `<p>${D.teaser}</p>` : (D.raid ? '<p>A raid on our hall is warned for Friday.</p>' : '') + (D.jobs.map(([n, d, p]) => `<div class="row"><span>${n}<small>${d} days left</small></span><span>¥${p.toLocaleString('en')}</span></div>`).join('') || '<p>No work on the board here right now.</p>') + crew)
    : `<h3>Out now</h3>${crew}`;
}
function about() { const o = OPTS[mode]; $('about').innerHTML = `<h3>${o.name}</h3>${o.sum ? `<p>${o.sum}</p>` : ''}<dl>${o.facts.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`; }
const SC = 4;
function draw() {
  const now = mode === 'today'; $('now').hidden = !now; $('world').classList.toggle('gone', now); $('labels').classList.toggle('gone', now); $('labels').inert = now; hit.toggleAttribute('inert', now); $('key').style.display = pick || now ? 'none' : ''; $('out').style.display = pick ? 'block' : 'none';
  stage.dataset.mode = mode;
  if (!now && painted !== mode) { paint($('base'), mode, null, SC); painted = mode; }
  if (pick && !now) paint($('lift'), mode, pick, SC);
  stage.classList.toggle('on', !!pick);
  for (const t of $('tabs').children) t.setAttribute('aria-selected', t.dataset.m === mode);
  for (const r of hit.querySelectorAll('.r')) r.style.opacity = pick && r.dataset.at !== pick ? 0 : 1;
  $('info').hidden = now;
  info(); about(); place();
}
function choose(k) { pick = k === pick ? null : k; draw(); }
function setMode(m, hash = true) { if (!OPTS[m]) return; mode = m; if (m === 'today') pick = null; if (hash) location.hash = m; draw(); }

$('tabs').innerHTML = Object.entries(OPTS).map(([m, o]) => `<button role="tab" data-m="${m}">${o.tab}</button>`).join('');
$('tabs').onclick = (e) => { const b = e.target.closest('button'); if (b) setMode(b.dataset.m); };
hit.onclick = (e) => { const k = e.target.dataset.k; if (k) choose(k); else if (pick) choose(null); };
hit.onkeydown = (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.k) { e.preventDefault(); choose(e.target.dataset.k); } };
$('labels').onclick = (e) => { const b = e.target.closest('.lb'); if (b) choose(b.dataset.k); };
$('out').onclick = () => choose(null);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && pick) choose(null); });
addEventListener('hashchange', () => { const m = location.hash.slice(1); if (OPTS[m] && m !== mode) setMode(m, false); });
$('cards').innerHTML = ['top', 'tilt', 'grid'].map((m) => `<button data-m="${m}"><canvas></canvas><b>${OPTS[m].name}</b><span>${OPTS[m].sum}</span></button>`).join('');
$('cards').onclick = (e) => { const b = e.target.closest('button'); if (b) { setMode(b.dataset.m); $('tabs').scrollIntoView({ block: 'start' }); } };
if (OPTS[location.hash.slice(1)]) mode = location.hash.slice(1);
draw();
const ro = new ResizeObserver(place); ro.observe(stage); document.fonts?.ready.then(place);
setTimeout(() => { for (const b of $('cards').children) { const t = document.createElement('canvas'); paint(t, b.dataset.m, null, 2); const c = b.querySelector('canvas'); c.width = 716; c.height = 840; c.getContext('2d').drawImage(t, 444, 20, 716, 840, 0, 0, 716, 840); t.width = 0; } }, 60);
}
