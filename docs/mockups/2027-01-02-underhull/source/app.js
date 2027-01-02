// The page: pick where to start and when to turn back, then watch. Names and figures in the scene are the game's own.
import '@fontsource/rajdhani/latin-500.css'; import '@fontsource/rajdhani/latin-600.css'; import '@fontsource/rajdhani/latin-700.css';
import '../../../../src/ui/styles.css'; import './style.css';
import '../../../../src/ui/luckyTidePics.js'; import { classes } from '../../../../src/ui/folkPics.js';
import { face } from '../../../../src/ui/shared.js';
import { HP, TOP } from './world.js';
import { LAYERS, STANDOFF, UI } from './copy.js';
import { crewOf } from './crew.js'; import { dive } from './dive.js';
classes(import.meta.glob('./pics/*.webp', { eager: true, query: '?url', import: 'default' }), 'uh');

const $ = (q) => document.querySelector(q), q = new URLSearchParams(location.hash.slice(1)), esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`), yen = (n) => `¥${n.toLocaleString('en')}`, fill = (t, o) => t.replace(/\{(\w)\}/g, (_, k) => o[k] ?? '');
let layer = Number(q.get('l')) || 1, rule = q.get('r') || 'bad', seed = Number(q.get('s')) || Math.floor(Math.random() * 1e6), run = null, fast = false, best = Number(sessionStorage.getItem('uh-best')) || 0;
const state = (f) => (f.hp === HP ? [UI.fit, ''] : f.hp ? [UI.light, 'is-light'] : [UI.bad, 'is-bad']);
const strip = (crew) => crew.map((f) => `<li class="${state(f)[1]}">${face(f.op, 'sm')}<span><b>${esc(f.op.handle)}</b><small>${state(f)[0]}</small><i style="--w:${100 * f.hp / HP}%"></i></span></li>`).join('');
const layerAt = (s) => LAYERS[s >= TOP[4] ? 4 : s >= TOP[3] ? 3 : s >= TOP[2] ? 2 : 1];

function start() {
  run?.S.destroy(); run = null; document.body.dataset.at = 'start'; $('#stage').className = 'jny__stage nz uh is-idle'; $('#stage').innerHTML = ''; $('#hud').hidden = true;
  $('#panel').innerHTML = `<h1>${UI.title}</h1><p>${UI.intro}</p>
    <h2>${UI.start}</h2><div class="uh-pick">${[1, 2, 3, 4].map((n) => `<button data-l="${n}" aria-pressed="${n === layer}"><b>${LAYERS[n].name}</b><span>${LAYERS[n].what}</span></button>`).join('')}</div>
    <h2>${UI.back}</h2><div class="uh-rules">${UI.rules.map(([id, t]) => `<button data-r="${id}" aria-pressed="${id === rule}">${t}</button>`).join('')}</div>
    <button class="btn btn--primary uh-go" data-go>${UI.send}</button><h2>${UI.meet}</h2><div class="uh-rules uh-meet">${UI.meets.map(([id, t]) => `<button data-m="${id}">${t}</button>`).join('')}</div><p class="uh-note">${UI.note}</p>`;
}
function send(first = null) {
  document.body.dataset.at = 'run'; const box = $('#stage'); run?.S.destroy(); box.className = 'jny__stage nz uh'; $('#hud').hidden = false; for (const id of ['#check', '#foe']) $(id).hidden = true;
  $('#panel').innerHTML = `<div class="uh-top"><b id="carry"></b><button class="btn" data-fast aria-pressed="${fast}">${fast ? UI.slow : UI.fast}</button></div><ul class="uh-crew" id="crew"></ul><div id="ask"></div><button class="btn uh-home" data-home>${UI.home}</button><ol class="uh-log" id="log" aria-live="polite"></ol>`;
  $('#far').textContent = UI.out;
  const ui = {
    state(D, crew) { $('#where').innerHTML = `<b>${layerAt(D.s).name}</b><span>${fill(UI.level, { d: D.s + 1 })}</span>`; if ($('#carry')) { $('#carry').textContent = [fill(UI.carrying, { c: yen(D.cash) }), ...D.gear].join(' · '); $('#crew').innerHTML = strip(crew); } },
    log(t, tone = '') { const l = $('#log'); if (!l) return; const li = document.createElement('li'); li.className = tone ? `is-${tone}` : ''; li.textContent = t; l.prepend(li); while (l.children.length > 12) l.lastChild.remove(); },
    check(c) { const el = $('#check'); el.hidden = !c; if (c) { el.className = c.ok == null ? '' : c.ok ? 'is-ok' : 'is-no'; el.innerHTML = `<b>${esc(c.see)}</b><span>${esc(c.stat)}: ${esc(c.who)}, ${c.ok == null ? `${c.p}%` : c.ok ? UI.passed.toLowerCase() : UI.failed.toLowerCase()}</span><i style="--w:${c.p}%"></i>`; } },
    foe(n) { const el = $('#foe'); el.hidden = !n; el.textContent = n ?? ''; },
    got(f, g) { ui.log(fill(UI.gotGear, { n: f.op.handle, g }), 'good'); },
    choice(c) { const el = $('#ask'); document.body.classList.toggle('is-asking', !!c); if (!c) { el.innerHTML = ''; return; } if (!el.firstChild) el.innerHTML = `<h2>${STANDOFF.title}</h2><p>${STANDOFF.body}</p>${[['fight', STANDOFF.fight], ['talk', [STANDOFF.talk[0], c.talk]], ['leave', STANDOFF.leave]].map(([id, [a, b]]) => `<button data-c="${id}"><b>${a}</b><span>${esc(b)}</span></button>`).join('')}<small></small>`; el.lastChild.textContent = fill(STANDOFF.wait, { s: c.left }); },
    end(D, crew) {
      const deep = D.s + 1; best = Math.max(best, deep); sessionStorage.setItem('uh-best', best); document.body.dataset.at = 'end'; const got = Object.entries(D.trained);
      $('#panel').innerHTML = `<h1>${UI.ended[D.end]}</h1>${D.end === 'beaten' ? `<p>${UI.half}</p>` : ''}<ul class="uh-sum"><li><b>${fill(UI.deep, { d: deep })}</b><span>${fill(UI.best, { d: best })}</span></li><li><b>${fill(UI.got, { c: yen(D.cash) })}</b></li><li><b>${UI.gear}</b><span>${D.gear.join(', ') || UI.none}</span></li><li><b>${UI.trained}</b><span>${got.map(([n, s]) => `${esc(n)}: ${[...s].join(', ')}`).join('<br>') || UI.none}</span></li></ul><ul class="uh-crew">${strip(crew)}</ul><button class="btn btn--primary uh-go" data-go>${UI.again}</button><button class="btn" data-start>${UI.pick}</button>`;
      document.body.classList.remove('is-asking');
    },
  };
  run = dive({ box, ops: crewOf(), seed, layer, rule, ui, first }); run.S.speed = fast ? 3 : 1; window.run = run; seed += 1;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.l) { layer = Number(d.l); start(); } else if (d.r) { rule = d.r; start(); } else if (d.m) { send(d.m); scrollTo(0, 0); } else if ('go' in d) { send(); scrollTo(0, 0); } else if ('start' in d) start(); else if ('home' in d) { run.home(); b.disabled = true; } else if (d.c) run.choose(d.c);
  else if ('fast' in d) { fast = !fast; run.S.speed = fast ? 3 : 1; b.textContent = fast ? UI.slow : UI.fast; b.setAttribute('aria-pressed', fast); } else if (b.id === 'far') b.textContent = run.S.zoom() ? UI.in : UI.out;
});
if (q.get('go')) { fast = q.get('go') === 'fast'; send(q.get('m')); } else start();
