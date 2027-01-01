// The game's own run page on a made-up run, told which day to show by the page round it (index.html).
import '@fontsource/rajdhani/latin-500.css';
import '@fontsource/rajdhani/latin-600.css';
import '@fontsource/rajdhani/latin-700.css';
import '../../../src/ui/styles.css';
import { callHome, setBack } from '../../../src/core/nines.js';
import { mountNines, renderNinesCard, renderNinesPlan } from '../../../src/ui/ninesRun.js';
import { setGame, state, V } from '../../../src/ui/view.js';

V.sidePlan = { nines: true, crew: [] };
document.body.style.cssText += ';padding-bottom:0;min-height:100vh';
const main = document.querySelector('.main'), got = await (await fetch('./days.json')).json();
let day = 0;
function draw() {
  main.innerHTML = state.nines.crewIds.length ? renderNinesPlan() : `<section class="panel">${renderNinesCard()}</section>`;
  const bar = main.querySelector('.planbar'); if (bar) bar.style.bottom = '0';
  mountNines(main);
}
function show(d) { day = Math.max(0, Math.min(got.days.length - 1, d)); setGame({ ...structuredClone(got.base), ...structuredClone(got.days[day]) }); draw(); scrollTo(0, 0); parent.postMessage({ day, last: got.days.length - 1 }, '*'); }
addEventListener('message', (e) => { if (e.source === parent && Number.isInteger(e.data?.go)) show(e.data.go); });
main.addEventListener('click', (e) => {
  const b = e.target.closest('[data-action]'); if (!b) return;
  if (b.dataset.action === 'nines-back') { setGame(setBack(state, b.dataset.id)); const y = scrollY; draw(); scrollTo(0, y); }
  if (b.dataset.action === 'nines-home') { setGame(callHome(state)); draw(); scrollTo(0, 0); }
  if (b.dataset.action === 'nines-open') show(1);
});
show(1); parent.postMessage({ ready: true }, '*');
