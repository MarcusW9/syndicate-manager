// The page: four abilities, three looks each, played on the real rooftop fight's stage. Picks stay in this browser; Copy picks hands them over.
import cast from 'virtual:cast';
import { playRoofDuel } from '../../../../src/ui/roofduel.js';
import { ABILITIES } from './looks.js';

const $ = (q) => document.querySelector(q), KEY = 'roof-ability-picks';
let picks = {}; try { picks = JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { /* no storage: picks last while the page is open */ }
let at = 0, look = 0, run = null, pace = 1;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const names = [cast.ours.handle, cast.name];

function play() {
  run?.close(); const A = ABILITIES[at], L = A.looks[look];
  const duel = { beats: [{ id: A.id + L.id }], start: A.start, max: A.start, hp: A.start, held: A.held, dealt: [0, 0], landed: [0, 0], won: true };
  run = playRoofDuel({ duel, ops: [cast.ours, cast.theirs], names, items: [null, null], crowd: cast.crowd, result: { won: true, text: '' }, into: $('#stage'),
    async scene(a) { if (A.close) { a.F[0].x = 690; a.F[1].x = 830; a.F.forEach((f) => { f.z = 0.55; }); a.F[1].whirl = 0; } else { a.F[0].x = 650; a.F[1].x = 935; } await L.play(a); a.say(''); } });
  run.slowTo(pace);
}
function draw() {
  const A = ABILITIES[at], L = A.looks[look];
  $('#tabs').replaceChildren(...ABILITIES.map((x, i) => { const b = el('button', i === at ? 'on' : '', x.name); b.id = `tab-${x.id}`; b.setAttribute('aria-pressed', i === at); if (picks[x.id]) b.append(el('span', 'ok', 'picked')); b.onclick = () => { at = i; look = Math.max(0, x.looks.findIndex((l) => l.id === picks[x.id])); draw(); play(); }; return b; }));
  $('#name').textContent = A.name; $('#rule').textContent = A.rule; $('#roof').textContent = A.roof;
  $('#looks').replaceChildren(...A.looks.map((l, i) => { const b = el('button', i === look ? 'on' : ''); b.id = `look-${l.id}`; b.setAttribute('aria-pressed', i === look); b.append(el('strong', '', l.name)); if (picks[A.id] === l.id) b.append(el('span', 'ok', 'picked')); b.onclick = () => { look = i; draw(); play(); }; return b; }));
  $('#note').textContent = L.note; $('#pick').textContent = picks[A.id] === L.id ? 'Picked. Tap to undo' : `Pick “${L.name}”`; $('#pick').classList.toggle('done', picks[A.id] === L.id);
  const n = Object.keys(picks).length; $('#count').textContent = n ? `${n} of ${ABILITIES.length} picked` : 'Nothing picked yet'; $('#copy').disabled = !n;
}
$('#pick').onclick = () => { const A = ABILITIES[at], id = A.looks[look].id; if (picks[A.id] === id) delete picks[A.id]; else picks[A.id] = id; try { localStorage.setItem(KEY, JSON.stringify(picks)); } catch { /* as above */ } draw(); };
$('#again').onclick = play;
$('#slow').onclick = () => { pace = pace === 1 ? 0.4 : 1; $('#slow').textContent = pace === 1 ? 'Slow it down' : 'Normal speed'; $('#slow').setAttribute('aria-pressed', pace !== 1); run?.slowTo(pace); };
$('#copy').onclick = async () => {
  const text = ABILITIES.filter((A) => picks[A.id]).map((A) => `${A.name}: ${A.looks.find((l) => l.id === picks[A.id])?.name}`).join('\n'); $('#out').textContent = text;
  try { await navigator.clipboard.writeText(text); $('#copy').textContent = 'Copied'; } catch { $('#copy').textContent = 'Copy it from below'; } setTimeout(() => { $('#copy').textContent = 'Copy picks'; }, 1800);
};
window.lab = { ABILITIES, show: (i, j) => { at = i; look = j; draw(); play(); } }; // for check.mjs
draw(); play();
