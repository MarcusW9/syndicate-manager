// The game's own card, squad page and run page on a made-up run, told which day to show by the page round it (index.html).
import '@fontsource/rajdhani/latin-500.css';
import '@fontsource/rajdhani/latin-600.css';
import '@fontsource/rajdhani/latin-700.css';
import '../../../src/ui/styles.css';
import { callHome, ninesOf, setBack } from '../../../src/core/nines.js';
import { mountNines, renderNinesCard, renderNinesPlan } from '../../../src/ui/ninesRun.js';
import { openInfo, setGame, state, V } from '../../../src/ui/view.js';

V.sidePlan = { nines: true, crew: [] };
document.body.style.cssText += ';padding-bottom:0;min-height:100vh';
const main = document.querySelector('.main'), got = await (await fetch('./days.json')).json();
let day = 0, card = false;
function draw() {
  main.innerHTML = card ? `<section class="panel">${renderNinesCard()}</section>` : renderNinesPlan();
  const bar = main.querySelector('.planbar'); if (bar) bar.style.bottom = '0';
  mountNines(main);
}
function show(d) { card = false; day = Math.max(0, Math.min(got.days.length - 1, d)); setGame({ ...structuredClone(got.base), ...structuredClone(got.days[day]) }); draw(); scrollTo(0, 0); parent.postMessage({ day, last: got.days.length - 1 }, '*'); }
const turn = (toCard) => { card = toCard; draw(); scrollTo(0, 0); };
/** Jobs › Side once the squad of day 9 has been called home, and the page that picks the next one. */
function home(pick) { show(9); setGame(callHome(setBack(state, 'full'))); openInfo.clear(); V.sidePlan = { nines: true, crew: pick ? [...ninesOf(state).last.crewIds] : [], back: 'hurt' }; turn(!pick); parent.postMessage({ day: pick ? 'pick' : 'home', last: got.days.length - 1 }, '*'); }
addEventListener('message', (e) => { if (e.source !== parent) return; const go = e.data?.go; if (Number.isInteger(go)) show(go); else if (go === 'home' || go === 'pick') home(go === 'pick'); });
main.addEventListener('click', (e) => {
  const b = e.target.closest('[data-action]'); if (!b) return;
  if (b.dataset.action === 'nines-back') { if (state.nines.crewIds.length) setGame(setBack(state, b.dataset.id)); else V.sidePlan.back = b.dataset.id; const y = scrollY; draw(); scrollTo(0, y); }
  if (b.dataset.action === 'nines-home') { setGame(callHome(state)); turn(true); }
  if (b.dataset.action === 'nines-open') { if (!state.nines.crewIds.length) V.sidePlan = { nines: true, crew: [...(ninesOf(state).last?.crewIds ?? [])], back: 'hurt' }; turn(false); }
  if (b.dataset.action === 'back') turn(true);
  if (b.dataset.action === 'info') { const { id } = b.dataset; if (!openInfo.delete(id)) openInfo.add(id); const y = scrollY; draw(); scrollTo(0, y); }
  if (b.dataset.action === 'nines-add' || b.dataset.action === 'nines-remove') { const { id } = b.dataset, c = V.sidePlan.crew; V.sidePlan.crew = c.includes(id) ? c.filter((x) => x !== id) : [...c, id]; const y = scrollY; draw(); scrollTo(0, y); }
  if (b.dataset.action === 'nines-send') show(0);
});
show(1); parent.postMessage({ ready: true }, '*');
