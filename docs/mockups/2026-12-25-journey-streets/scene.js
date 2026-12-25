// Three streets running at once. A trip's id is its seed: the sections, their order, the light and what passes close by all come from it.
const $ = (i) => document.getElementById(i), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
class Walker extends RoofFighter { get y() { return this.z * 46; } get s() { return 0.94 + this.z * 0.1; } }
const seeded = (a) => () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const shuffle = (list, r) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const LIGHT = { evening: 'Evening', night: 'Late night', rain: 'Rain', morning: 'Early morning' };
let place = 'oldTown', batch = 1, scenes = [], paused = still;
const stageHtml = (light) => `<div class="stage ${light}"><div class="lay far"></div><div class="wash air"></div><div class="lay mid"></div><div class="lay floor"></div><div class="wash all"></div><div class="figs"></div><div class="lay front"></div><div class="drops"></div></div>`;
function scene(host, n, trip) {
  const q = (s) => host.querySelector(s), st = q('.stage'), mid = q('.mid'), figs = q('.figs');
  q('.far').style.backgroundImage = `url("${DATA.far[place]}")`; q('.floor').style.backgroundImage = `url("${DATA.floor[place]}")`;
  const many = trip ? trip.six.length * 300 : 600; // the strip's length before it comes round, at full height
  const strip = trip ? trip.six.map((s) => `<img alt="" src="${s.src}">`).join('') : `<img alt="" src="${DATA.now[place]}" style="width:auto;aspect-ratio:4">`;
  mid.innerHTML = strip.repeat(trip ? 2 : 4); const near = trip ? trip.near : [DATA.close[place][0]]; q('.front').innerHTML = near.map((s) => `<img alt="" src="${s}">`).join('').repeat(trip ? 2 : 6);
  const crew = DATA.crews[n].map((c, i) => { const sh = document.createElement('div'), el = document.createElement('div'); sh.className = 'sh'; el.className = 'fig'; figs.append(sh, el); const f = new Walker(el, c.svg.replaceAll(`c${n}${i}`, `s${batch}${trip ? 't' : 'n'}${n}${i}`), c.held, c.art); f.reset([238, 158, 78][i], [0.5, 0.05, 0.95][i], 1); f.phase = i * 1.9; return Object.assign(f, { sh, slot: [238, 158, 78][i] }); });
  let travel = trip ? trip.from : 0;
  return (dt, clock) => {
    travel += 290 * dt; const h = st.clientHeight, big = h > 260, K = big ? 0.57 : 0.5, scale = big ? 1 : 122 / 150;
    figs.style.transform = `scale(${K}) translate(0,${(h - (big ? 54 : 46)) / K}px)`;
    const move = (el, rate, tile) => { el.style.transform = `translate3d(${(-((travel * K * rate) % tile)).toFixed(1)}px,0,0)`; };
    move(q('.far'), 0.1, (big ? 236 : 180) * 2); move(mid, 0.62, many * scale); move(q('.floor'), 1, (big ? 80 : 68) * 5); move(q('.front'), 1.7, near.length * 330);
    for (const [i, f] of crew.entries()) { f.x = f.slot + Math.sin(clock * 0.7 + i * 2) * 7; f.run = still ? 0 : 0.62; f.update(Math.max(dt, 0.001), clock); f.place(); f.sh.style.transform = `translate(${f.x.toFixed(1)}px,${f.y.toFixed(1)}px)`; f.el.style.zIndex = 2 + Math.round(f.z * 10); }
  };
}
function draw() {
  for (const d of ['oldTown', 'docks']) $(`b-${d}`).setAttribute('aria-pressed', d === place);
  const all = DATA.sections[place], lights = shuffle(Object.keys(LIGHT), seeded(batch * 77 + 5));
  const trips = [0, 1, 2].map((n) => { const r = seeded(batch * 1000 + n * 131 + (place === 'docks' ? 7 : 0)); return { six: shuffle(all, r).slice(0, 6), light: lights[n], near: shuffle(DATA.close[place], r), from: r() * 2000 }; });
  $('trips').innerHTML = trips.map((t, n) => `<section class="trip"><div class="cap"><h3>Trip ${(batch - 1) * 3 + n + 1} · ${LIGHT[t.light]}</h3><span>${t.six.map((s) => s.name).join(' › ')}</span></div>${stageHtml(t.light)}</section>`).join('');
  $('now').innerHTML = stageHtml('evening'); $('count').textContent = `The eight sections: ${place === 'docks' ? 'the Docks' : 'Old Town'}`;
  $('sheet').innerHTML = all.map((s) => `<figure><div style="background-image:url('${DATA.far[place]}')"><img src="${s.src}" alt="${s.name}"></div><figcaption>${s.name}</figcaption></figure>`).join('');
  scenes = [...document.querySelectorAll('.trip')].map((el, n) => ({ el, step: scene(el, n, trips[n]) })); scenes.push({ el: $('now'), step: scene($('now'), 0, null) });
  for (const s of scenes) { s.on = true; s.step(0.001, clock); seen.observe(s.el); }
}
let clock = 0, was = 0; const seen = new IntersectionObserver((list) => { for (const x of list) { const s = scenes.find((y) => y.el === x.target); if (s) s.on = x.isIntersecting; } });
const pauseText = () => { $('b-stop').textContent = paused ? 'Play' : 'Pause'; $('b-stop').setAttribute('aria-pressed', paused); };
$('pick').addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (!b) return; if (b.id === 'b-stop') { paused = !paused; return pauseText(); } if (b.id === 'b-new') batch++; else place = b.dataset.to; seen.disconnect(); draw(); });
draw(); pauseText();
requestAnimationFrame(function frame(ms) { const dt = Math.min(0.05, (ms - was) / 1000 || 0); was = ms; if (!paused) { clock += dt; for (const s of scenes) if (s.on) s.step(dt, clock); } requestAnimationFrame(frame); });
