// Plays a settled fight (plan.js) on the game's own stage (stage.js: ui/fightstage.js), two ways: as fights play now, one action at a time,
// and livelier: people move while others shoot, hits shove, blasts throw, the camera follows. The same events and the same ability pictures.
{
  const { createStage, stepSounds, playSound, armSound } = GameStage, P3 = Rooftop3, NS = 'http://www.w3.org/2000/svg', $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, svg = $('map'), box = $('stage'), tokens = svg.querySelector('.sp-tokens'), R = CAST3.runners;
  const el = (t, a = {}) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; }, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const crew = {}; let speed = 1, paused = false, sound = true, mode = 'new', cutting = false;
  for (const id of ['incense', 'bluebird', 'cherry']) { const g = el('g', { class: 'sp-token has-face', 'data-op': id }), f = el('g', { class: 'sp-face', 'clip-path': 'url(#sp-face-clip)' }); f.innerHTML = R[id].token.replace('<svg ', '<svg x="-6.5" y="-6.5" '); g.append(el('circle', { r: 6.5, fill: '#10131c' }), f, el('circle', { r: 6.5, class: 'sp-face__ring' })); tokens.append(g); crew[id] = g; }
  // the watchers, on the parapet: ours below and left, theirs above and right
  const crowd = CAST3.watch.map((face, i) => { const ours = i < 6, k = i % 6, at = ours ? (k < 3 ? [30, 96 + k * 24] : [104 + (k - 3) * 22, 219]) : (k < 3 ? [270, 100 + k * 25] : [176 + (k - 3) * 15, 33]); const g = el('g', { class: 'watcher', transform: `translate(${at})` }), b = el('g'); const f = new Fighter('nun', b, face.replace('<svg ', '<svg x="-60" y="-200" width="120" height="210" '), ''); for (const k in f.w) f.w[k].remove(); const stand = (up) => { f.pose({ legN: 7, legNk: 4, legF: -7, legFk: 3, rr: up ? -4 : 0, head: up ? -12 : 2, armN: up ? 164 : 34, armNe: up ? 14 : 104, armF: up ? 142 : 30, armFe: up ? 24 : 100 }, 900); for (let n = 0; n < 40; n++) f.update(0.03, 0); }; stand(false); b.setAttribute('class', `pf${at[0] > 150 ? ' is-left' : ''}`); b.setAttribute('transform', `translate(0 4) scale(${at[0] > 150 ? -0.135 : 0.135} .135)`); const w = el('g', { class: 'w' }); g.append(el('ellipse', { cy: 4, rx: 5.5, ry: 2.2, fill: '#0a0c24', opacity: 0.45, stroke: ours ? '#3de8d8' : '#ff5f7f', 'stroke-width': 0.8 })); w.append(b); w.style.animationDelay = `${-i * 0.13}s`; g.append(w); $('crowd').append(g); return { g, ours, stand }; });
  const cheer = (ours) => { for (const c of crowd) if (c.ours === ours) { if (!c.g.classList.contains('joy')) c.stand(true); c.g.classList.add('joy'); clearTimeout(c.t); c.t = setTimeout(() => { c.g.classList.remove('joy'); c.stand(false); }, 900); } };
  const snd = (id, o = {}) => { if (sound) playSound(id, { mode: 'on', ...o }); };
  const st = createStage(svg, { tok: (id) => crew[id] ?? null, at: () => null, pin() {}, frame() {}, pace: () => 'watch', reduced: () => calm, caption() {}, say() {}, speed: () => speed, sound: null, onHp: (id, f) => hud(id, f), onAct() {}, onUnits() {} });

  const minis = window.Minis({ st, weapon: Object.fromEntries(P3.CREW().map((u) => [u.id, u.weapon])), tokens });

  // ---- the faces over the map
  const bars = {}; for (const [id, r] of Object.entries(R)) { const d = document.createElement('div'); d.className = 'who'; d.innerHTML = `<div class="f">${r.face}</div><div class="bar"><s></s><i></i></div><b>${r.handle}</b>`; $(id.startsWith('e:') ? 'theirs' : 'ours').append(d); bars[id] = d; }
  const hud = (id, f) => { const d = bars[id]; if (!d) return; d.querySelector('i').style.width = d.querySelector('s').style.width = `${f * 100}%`; d.classList.toggle('low', f > 0 && f <= 0.3); d.classList.toggle('out', f <= 0); };

  // ---- the camera: a box round the fight, sprung
  const cam = { b: null, to: null, k: 0, focus: null }; let W = 0, H = 0;
  function want() { const ar = W / H || 1, all = Object.entries(st.drawn).filter(([, d]) => d.stance !== 'down').map(([, d]) => d.at), close = W / H < 1.2 ? cam.focus : null, pts = close ?? all; if (!all.length) return null; const xs = pts.map((p) => p[0]), ys = pts.flatMap((p) => [p[1] - 16, p[1] + 4]), top = (close || W >= 760 ? 84 : 58) / H;
    let w = Math.max(Math.max(...xs) - Math.min(...xs) + 50, close ? 118 : 138), h = Math.max(Math.max(...ys) - Math.min(...ys) + 46, 84); h /= 1 - top; if (w / h > ar) h = w / ar; else w = h * ar; const m = Math.min(1, 320 / w, 280 / h); w *= m; h *= m; const x = (Math.max(...xs) + Math.min(...xs)) / 2 - w / 2, y = (Math.max(...ys) + Math.min(...ys)) / 2 - h / 2 - h * top / 2; return [clamp(x, -10, 310 - w), clamp(y, -15, 265 - h), w, h]; }
  function camera(dt, now) { const b = want(); if (!b) return; const q = cam.b ? 1 - Math.exp(-dt * (mode === 'new' ? 4.2 : 3)) : 1; cam.b = (cam.b ?? b).map((v, i) => lerp(v, b[i], q)); cam.k *= Math.exp(-dt * 13); const s = calm ? 0 : cam.k; const box2 = [cam.b[0] + s * Math.sin(now / 8), cam.b[1] + s * 0.8 * Math.cos(now / 6), cam.b[2], cam.b[3]]; if (!cam.last || box2.some((v, i) => Math.abs(v - cam.last[i]) > 0.04)) { cam.last = box2; svg.setAttribute('viewBox', box2.map((v) => v.toFixed(2)).join(' ')); } }
  const shake = (n) => { if (mode === 'new') cam.k = Math.max(cam.k, n); };
  const size = () => { const r = box.getBoundingClientRect(); W = r.width; H = r.height; cam.b = null; };

  // ---- people on the move (new): along their way, dust behind them
  const goes = new Map(); let clock = 0;
  const setAt = (id, p) => { const g = st.host(id); if (!g) return; g.style.transition = 'none'; g.style.transform = `translate(${p[0].toFixed(2)}px, ${p[1].toFixed(2)}px)`; st.drawn[id] = { ...st.drawn[id], at: p }; };
  const puff = (p, r = 2.6) => { if (!calm) st.gone(st.node('circle', { class: 'puff', cx: p[0] + Math.random() * 4 - 2, cy: p[1] + 14, r }), 520); };
  function go(id, way, dur, { ease = (t) => t * t * (3 - 2 * t), dusty = 0.07 } = {}) { const pts = [st.drawn[id].at, ...way], ls = pts.slice(1).map((p, i) => P3.dist(p, pts[i])), L = ls.reduce((a, b) => a + b, 0) || 1; goes.set(id, { t0: clock, dur, d: 0, f(t) { let l = ease(t) * L, i = 0; while (i < ls.length - 1 && l > ls[i]) l -= ls[i++]; const k = ls[i] ? Math.min(1, l / ls[i]) : 1, p = [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; setAt(id, p); if (clock - this.d > dusty) { this.d = clock; puff(p, 2.2); } } }); }
  const moves = () => { for (const [id, g] of goes) { const t = clamp((clock - g.t0) / g.dur, 0, 1); g.f(t); if (t >= 1) goes.delete(id); } };

  // ---- words
  const say = (t) => { $('line').textContent = t; }, nm = (id) => R[id].handle, any = (...a) => a[Math.floor(Math.random() * a.length)], list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
  const line = (e) => { const w = nm(e.who), hs = (e.hits ?? []).filter((h) => h.hit !== false), v = e.hits?.[0] && nm(e.hits[0].id); switch (e.do) {
    case 'move': return `${w} is moving before anyone says go.`; case 'held': return `${w} is iced over and loses the turn.`; case 'revive': return `Jump Start. ${w} puts ${nm(e.target)} back on their feet.`; case 'counter': return hs.length ? `Counter. ${w} was already moving when the shot missed.` : `${w} steps in for the counter and finds air.`;
    case 'frag': return `Frag Grenade from ${w}. ${list(e.hits.map((h) => nm(h.id)))} were standing too close together.`; case 'frost': return `Frost Grenade from ${w}. ${list(e.hits.map((h) => nm(h.id)))} will act a round late.`; case 'ricochet': return `Ricochet. One round from ${w}, ${hs.length === 1 ? 'one hit' : `${hs.length || 'no'} hits`}.`;
    case 'cone': return e.both ? `Both Barrels. ${w} empties the gun at all three.` : hs.length > 1 ? `${w} catches ${list(hs.map((h) => nm(h.id)))} in one blast.` : hs.length ? `${w} steps out and fires at ${nm(hs[0].id)}.` : `${w} fires. Everyone in front had already ducked.`;
    case 'close': return hs.length ? any(`${w} gets in close on ${v}.`, `${v} did not see ${w} coming round.`) : `${v} keeps out of reach of ${w}.`; default: return hs.length ? `${w} hits ${v}.` : any(`${w} chips the paint next to ${v}.`, `${v} is down behind cover before ${w} fires.`); } };

  // ---- the settled events as steps on a clock
  let units = {}, stage = null, steps = [], script = null, run = 0, idle = true, result = null;
  const play = (s) => { const d = { ...s, dur: (s.dur ?? 0) * speed, ...(s.hitAt != null ? { hitAt: s.hitAt * speed } : {}) }; for (const id in units) if (st.drawn[id]) units[id].at = st.drawn[id].at; st.run(d, {}, stage); minis.step(d); for (const x of stepSounds(d, units)) snd(x.id, { delay: x.at, pan: x.pan, theirs: x.theirs }); };
  function compile(plan) {
    const lively = mode === 'new', S = [], free = {}, add = (t, f) => S.push({ t, f }), V = 165; let T = lively ? 0.5 : 0.7, end = 0, round = -1; for (const id in plan.start) free[id] = 0;
    const weapon = Object.fromEntries(P3.CREW().map((u) => [u.id, u.weapon])), enemy = (id) => id.startsWith('e:');
    const fire = (t, from, to, h, x = {}) => { const dur = x.dur ?? (lively ? 150 : 240), last = plan.ev.at(-1).finish === h.id && x.ev === plan.ev.at(-1); const wide = [Math.sin(t * 91) * 0.5 + 0.3, Math.cos(t * 57) * 0.5]; const land = t + (x.hitAt ?? dur) / 1000;
      if (last && lively) { add(t, () => finish(from, to, h, weapon[from])); end = Math.max(end, t); return t; }
      add(t, () => play({ do: 'fire', from, to, dur, hit: !!h.hit, fell: !!h.fell, left: h.left, amount: h.amount ?? 0, strong: !!h.crit, wide, foe: enemy(from), ...x, ev: undefined }));
      if (h.hit) add(land, () => { cheer(!enemy(from)); if (!lively) return; shake(h.crit || h.fell ? 2.6 : 1.1); const p = st.drawn[to]?.at; if (p) st.sparks(p, h.crit ? 12 : 7, h.crit ? 17 : 11); if (h.to) { go(to, [h.to], 0.3, { ease: (k) => 1 - (1 - k) ** 3, dusty: 0.03 }); if (!P3.clear(h.to, 9)) add2(0.28, () => { for (let i = 0; i < 5; i++) puff(h.to, 3.4); shake(1.6); }); } });
      free[to] = Math.max(free[to], land + (h.fell ? 0.7 : h.to ? 0.42 : 0.2)); return land; };
    for (const [i, e] of plan.ev.entries()) {
      const others = [...(e.hits ?? []).map((h) => h.id), ...(e.target ? [e.target] : [])]; let L = 0, len = 0;
      if (e.path) { let p = null; const from = e.from; p = from; for (const q of e.path) { len += p ? P3.dist(p, q) : 0; p = q; } L = clamp(len / V, 0.2, 0.95); }
      if (!lively && e.round !== round) { round = e.round; T += 0.45; add(T, () => { snd('tick'); }); }
      let t = Math.max(T, ...others.map((o) => free[o]));
      if (lively) { t = Math.max(t, free[e.who] + L); if (e.path) add(t - L, () => { go(e.who, e.path, L); if (L > 0.45) snd('step', { theirs: enemy(e.who) }); }); }
      else if (e.path) { add(t, () => { play({ do: 'move', id: e.who, at: e.path.at(-1), stance: 'up', dur: 600 }); snd('step'); }); t += 0.62; }
      if (!['held', 'counter', 'revive'].includes(e.do)) add(t - L, () => st.statuses(e.who, []));
      if (e.do !== 'move' || !i) add(t, () => { say(line(e)); if (lively) { cam.focus = null; if (['frag', 'frost', 'ricochet', 'counter', 'revive'].includes(e.do) || e.both) cam.focus = [e.who, ...others].map((o) => st.drawn[o]?.at).filter(Boolean); } });
      let next = 0.3, busy = t + 0.25;
      if (e.do === 'move') { next = 0.12; busy = t; }
      else if (e.do === 'held') { add(t, () => { play({ do: 'cryo', to: e.who, key: 'chillHeld', dur: 620 }); }); for (const w of [0.6, 0.95]) add(t + w, () => st.statuses(e.who, [])); next = lively ? 0.35 : 0.65; busy = t + 0.6; }
      else if (e.do === 'shot') { fire(t, e.who, e.hits[0].id, e.hits[0], { ev: e }); next = lively ? 0.42 : 0.42; }
      else if (e.do === 'close') { fire(t, e.who, e.hits[0].id, e.hits[0], { ev: e, close: true, blow: { look: 'rods', lit: 'gold' }, dur: lively ? 430 : 550 }); next = lively ? 0.5 : 0.72; busy = t + 0.62; }
      else if (e.do === 'counter') { fire(t, e.who, e.hits?.[0]?.id ?? e.target, e.hits[0], { ev: e, counter: true, dur: lively ? 820 : 1000, hitAt: lively ? 300 : 330 }); next = lively ? 0.75 : 1.15; busy = t + 0.95; }
      else if (e.do === 'cone') {
        if (e.both) add(t, () => play({ do: 'tag', to: e.who, big: 'BOTH BARRELS', small: '×2', tone: 'warn', dur: 0 })); const wait = lively ? 0.05 : 0.2;
        add(t, () => { play({ do: 'coneBlast', id: e.who, aim: e.aim, half: 25, reach: 160, dur: 420 }); snd('assault', { theirs: enemy(e.who) }); shake(2.4); }); let u = t + wait;
        for (const h of e.hits) { fire(u, e.who, h.id, h, { ev: e, dur: lively ? 90 : 240 }); if (h.knock) add(u + 0.3, () => { if (st.drawn[h.id]?.stance !== 'down') play({ do: 'knock', to: h.id, dur: 420 }); }); u += lively ? 0.07 : 0.15; }
        next = lively ? (e.both ? 0.62 : 0.6) + e.hits.length * 0.05 : 0.45 + e.hits.length * 0.15 + (e.hits.some((h) => h.knock) ? 0.2 : 0); busy = t + 0.5;
      } else if (e.do === 'frag') {
        const len2 = lively ? 0.95 : 1.15; add(t, () => play({ do: 'fragBlast', from: e.who, targets: others, dur: len2 * 1000 })); add(t + len2 * 0.7, () => { shake(5); snd('crit'); cheer(!enemy(e.who)); });
        e.hits.forEach((h, k) => { const u = t + len2 * (lively ? 0.72 : 1) + k * (lively ? 0.05 : 0.14); add(u, () => { play({ do: 'blastHit', to: h.id, fell: h.fell, left: h.left, leftExact: true, amount: h.amount, dur: 140 }); if (lively && h.to) go(h.id, [h.to], 0.34, { ease: (q) => 1 - (1 - q) ** 3, dusty: 0.03 }); }); free[h.id] = Math.max(free[h.id], u + 0.6); }); next = lively ? 1.05 : 1.35 + e.hits.length * 0.14; busy = t + 0.5;
      } else if (e.do === 'frost') { const d = lively ? 1.1 : 1.5; add(t, () => play({ do: 'frostCloud', from: e.who, targets: others, dur: d * 1000 })); for (const o of others) free[o] = Math.max(free[o], t + d); next = d * 0.9; busy = t + 0.4; }
      else if (e.do === 'ricochet') {
        const lead = lively ? 0.5 : 0.9, leg = lively ? 0.3 : 0.62, g = lively ? 0.05 : 0.3; add(t, () => play({ do: 'special', id: e.who, look: 'ricochet', key: 'stage.special.ricochet', slots: { who: nm(e.who) }, targets: others, dur: lead * 1000 })); let u = t + lead, from = e.who;
        for (const h of e.hits) { const f = from; if (plan.ev.at(-1) === e && e.finish === h.id && lively) { add(u, () => { st.cinema(false); st.unspot(); }); fire(u, e.who, h.id, h, { ev: e }); } else fire(u, f, h.id, h, { ev: e, look: 'ricochet', dur: leg * 1000 }); from = h.id; u += leg + g; }
        add(u, () => play({ do: 'specialEnd', id: e.who, look: 'ricochet', hold: 500, dur: 0 })); next = u - t + 0.1; busy = u;
      } else if (e.do === 'revive') { const d = lively ? 0.75 : 0.9; add(t, () => { play({ do: 'jumpStart', from: e.who, to: e.target, hp: e.hp, heal: e.hp, dur: d * 1000 }); snd('shock'); }); add(t + d * 0.6, () => { snd('heal'); cheer(!enemy(e.who)); }); free[e.target] = t + d + 0.1; next = d; busy = t + 0.3; }
      free[e.who] = Math.max(free[e.who], busy); T = t + next; end = Math.max(end, T);
    }
    if (!lively || !plan.ev.at(-1).finish) add(end + 0.9, () => over());
    return S.map((s, i) => ({ ...s, i })).sort((a, b) => a.t - b.t || a.i - b.i);
  }
  const add2 = (dt, f) => { steps.push({ t: clock + dt, f }); steps.sort((a, b) => a.t - b.t); };

  // ---- the cut to the side
  async function finish(from, to, h, weapon) {
    const me = run; cutting = true; say(`${nm(from)} has the last of them.`); cam.focus = [st.drawn[from].at, st.drawn[to].at]; $('cut').classList.add('on'); $('cut').dataset.side = from.startsWith('e:') ? 'b' : 'a'; if (!st.drawn[to]) return;
    const left = st.drawn[from].at[0] <= st.drawn[to].at[0], loser = P3.CREW().find((u) => u.id === to).weapon;
    await playFinish({ win: from, lose: to, weapon, loseWeapon: loser, left, amount: h.amount, speed: () => speed, paused: () => paused, sound: (id) => snd(id), landed: () => { hud(to, 0); say(`The dose takes ${nm(to)}. Out cold, breathing easy.`); } });
    if (me !== run) return; st.pips(to, 0, null); play({ do: 'fall', id: to }); cutting = false; $('cut').classList.remove('on'); cam.focus = null; add2(0.35, () => { for (let i = 0; i < 3; i++) add2(i * 0.8, () => cheer(!from.startsWith('e:'))); }); add2(0.9, () => over());
  }
  function over() { if (result === 'demo') { say('That was one move. Pick another, or start the fight.'); idle = true; $('open').hidden = false; $('openp').textContent = 'Three of theirs, three of ours. Losers buy dinner.'; return; } idle = true; const won = script.win === 'a', p = script; snd(won ? 'win' : 'lose'); cheer(won); $('again').textContent = 'Fight again'; $('endh').textContent = won ? 'Our rooftop' : 'Their rooftop'; const best = Object.entries(p.dealt).filter(([id]) => id.startsWith('e:') !== won).sort((a, b) => b[1] - a[1])[0]; $('endp').textContent = `${nm(best[0])} did the most damage: ${best[1]}. ${won ? 'Late Rain Society buys dinner.' : 'Dinner is on us.'}`; $('end').hidden = false; }

  // ---- a fight
  function lay(start) {
    run++; stopFinish(); cutting = false; $('cut').classList.remove('on'); goes.clear(); steps = []; minis.clear(); st.reset(true); svg.querySelector('.sp-fx').replaceChildren(); svg.classList.add('is-fight', 'is-staged'); units = {}; stage = { seed: 7, units, van: [40, 200], round: 1 }; for (const g of Object.values(crew)) g.style.display = 'none';
    for (const [id, at] of Object.entries(start)) { units[id] = { at, side: id.startsWith('e:') ? 'enemy' : 'crew', n: Number(id.slice(2)) || 0, kind: 'hired', stance: 'up', face: R[id].token }; if (crew[id]) crew[id].style.display = ''; st.run({ do: 'place', id, at, stance: 'up' }, {}, stage); st.pips(id, P3.HP, P3.HP); minis.add(id, st.host(id), at); }
    for (const id in bars) { bars[id].classList.toggle('away', !start[id]); hud(id, 1); } cam.focus = null; cam.b = null; clock = 0; $('end').hidden = true;
  }
  function start(seed) { script = P3.fight(seed ?? 1 + Math.floor(Math.random() * 1e6)); result = null; withFrom(script); lay(script.start); $('open').hidden = true; $('again').textContent = 'Start over'; if (paused) pause(); say('Dulled rounds, blunt wood, one dose each. Go.'); steps = compile(script); idle = false; }
  const withFrom = (p) => { const at = { ...p.start }; for (const e of p.ev) { e.from = at[e.who]; if (e.path) at[e.who] = e.path.at(-1); for (const h of e.hits ?? []) if (h.to) at[h.id] = h.to; } };
  // one move at a time, on a set scene
  const three = { 'e:1': [182, 118], 'e:2': [200, 92], 'e:3': [212, 138] }, hit = (id, amount, left, o = {}) => ({ id, hit: true, amount, left, ...o });
  const DEMO = {
    frag: { start: { cherry: [76, 122], ...three }, ev: [{ do: 'frag', who: 'cherry', hits: [hit('e:1', 8, 32, { to: [170, 98] }), hit('e:2', 9, 31, { to: [212, 88] }), hit('e:3', 8, 32, { to: [213, 152] })] }] },
    frost: { start: { incense: [104, 100], cherry: [116, 122], bluebird: [98, 144], 'e:3': [226, 104] }, ev: [{ do: 'frost', who: 'e:3', hits: [{ id: 'incense' }, { id: 'cherry' }, { id: 'bluebird' }] }, { do: 'held', who: 'cherry' }, { do: 'held', who: 'incense' }, { do: 'held', who: 'bluebird' }] },
    ricochet: { start: { cherry: [100, 150], ...three }, ev: [{ do: 'ricochet', who: 'cherry', hits: [hit('e:1', 9, 31), hit('e:3', 10, 30), hit('e:2', 9, 31)] }] },
    cone: { start: { bluebird: [104, 90], ...three }, ev: [{ do: 'cone', who: 'bluebird', path: [[132, 92], [150, 97]], aim: [186, 114], both: true, hits: [hit('e:1', 14, 26, { to: [180, 142], knock: true }), hit('e:2', 12, 28, { to: [222, 92] }), { id: 'e:3', hit: false }] }, { do: 'cone', who: 'bluebird', second: true, aim: [186, 128], hits: [hit('e:1', 13, 13, { to: [178, 162] }), hit('e:3', 8, 32)] }] },
    jump: { start: { incense: [120, 124], bluebird: [98, 150], 'e:2': [204, 122] }, ev: [{ do: 'cone', who: 'e:2', path: [[172, 140], [160, 145]], aim: [120, 124], hits: [hit('incense', 40, 0, { fell: true })] }, { do: 'revive', who: 'bluebird', target: 'incense', hp: 10 }] },
    counter: { start: { incense: [112, 98], 'e:3': [200, 96] }, ev: [{ do: 'shot', who: 'e:3', hits: [{ id: 'incense', hit: false }] }, { do: 'counter', who: 'incense', target: 'e:3', hits: [hit('e:3', 15, 25, { to: [214, 88] })] }] },
    endNun: { start: { incense: [104, 100], 'e:2': [196, 100] }, ev: [{ do: 'close', who: 'incense', path: [[178, 100]], hits: [hit('e:2', 14, 0, { fell: true })], finish: 'e:2' }] },
    endGun: { start: { bluebird: [110, 146], 'e:1': [178, 146] }, ev: [{ do: 'cone', who: 'bluebird', path: [[136, 146]], aim: [178, 146], hits: [hit('e:1', 15, 0, { fell: true })], finish: 'e:1' }] },
    endRifle: { start: { 'e:3': [226, 98], cherry: [122, 98] }, ev: [{ do: 'shot', who: 'e:3', hits: [hit('cherry', 12, 0, { fell: true })], finish: 'cherry' }] },
  };
  function demo(k) { const d = structuredClone(DEMO[k]); for (const e of d.ev) e.round = 0; script = { ...d, win: 'a' }; result = 'demo'; withFrom(script); lay(d.start); $('open').hidden = true; if (paused) pause(); const m = mode; if (k.startsWith('end')) mode = 'new'; steps = compile(script); mode = m; idle = false; }

  // ---- the clock and the controls
  let last = performance.now();
  function frame(now) { const real = Math.min(0.05, (now - last) / 1000); last = now; if (!paused && !cutting) { clock += real / speed; moves(); while (steps.length && steps[0].t <= clock && !cutting) steps.shift().f(); } if (!paused) { camera(real, now); if (!cutting) minis.tick(real / speed); } requestAnimationFrame(frame); }
  const pause = () => { paused = !paused; $('pause').textContent = paused ? 'Play' : 'Pause'; };
  const show = () => { box.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); };
  $('go').onclick = $('rematch').onclick = () => start(); $('again').onclick = () => { start(); show(); }; $('pause').onclick = pause;
  $('speed').onclick = () => { speed = speed === 1 ? 2 : 1; $('speed').textContent = speed === 1 ? 'Normal speed' : 'Half speed'; }; $('sound').onclick = () => { sound = !sound; $('sound').textContent = sound ? 'Sound on' : 'Sound off'; };
  document.querySelectorAll('input[name=mode]').forEach((i) => i.addEventListener('change', () => { if (!i.checked) return; mode = i.value; if (script && result !== 'demo') { start(script.seed); show(); } }));
  document.querySelectorAll('[data-demo]').forEach((b) => { b.onclick = () => { demo(b.dataset.demo); show(); }; });
  armSound(); new ResizeObserver(size).observe(box); size(); lay(P3.plan(1).start); say('Both sides have taken the dose.'); requestAnimationFrame(frame);
  window.RT3 = { start, demo, st, get idle() { return idle; }, get script() { return script; }, get clock() { return clock; }, set mode(m) { mode = m; }, set speed(v) { speed = v; }, get cutting() { return cutting; } };
}
