// Save › Look's choices, seen before they are picked (2026-12-27, owner: "previews / pop ups which show the smaller versions between the
// choices"): a small picture on every choice, and a sheet that flips between them bigger, in the same place, so the difference shows.
// The pictures are the game itself, taken by scripts/bake-look-previews.mjs (src/ui/art/look/look-<kind>-<id>.webp): run it when a look changes.
import { esc } from './shared.js';
import { keyBtn } from './keybtn.js';
import { fightLook, pickFight } from './fightlook.js';
import { getPref, setPref } from '../save/save.js';

let PICS = {};
try { PICS = import.meta.glob('./art/look/*.webp', { eager: true, query: '?url', import: 'default' }); } catch { /* not under Vite: the tests */ }

/** Each look: the action that picks it (ui/actions.js) and its choices: id, name, a word on it, and what its picture shows. */
export const LOOKS = {
  colours: { title: 'Colours', action: 'theme', options: [
    ['cyan', 'Cyan', 'Standard', 'Headings, lines and tabs in cyan.'],
    ['red', 'Red channel', 'Red frame', 'Headings, lines and tabs in red. Cyan stays for what is picked and for money.']] },
  today: { title: 'Today', action: 'today-layout', options: [
    ['dispatch', 'The dispatcher', 'New', 'What needs an answer comes first, then your crews on the map and the latest news.'],
    ['desk', 'The desk', 'Cards and a log', 'Answers and jobs as cards, with your week, your roster and a news log.'],
    ['classic', 'Classic inbox', 'Every message', 'Every message in one list, as mail.']] },
  fights: { title: 'Fights', action: 'fight-look', options: [
    ['new', 'Small people', 'Standard', 'Small people act out every move, on a map seen from a slight tilt.'],
    ['old', 'Portraits', 'Easier on a slow phone', 'Round portraits on a flat map. Easier for a slow phone to draw.']] },
};
/** Which choice of a look is on, and picking one: device preferences (save.js getPref), not part of the save. */
export const lookNow = (kind) => ({
  colours: () => (getPref('theme-red') ? 'red' : 'cyan'),
  today: () => (getPref('today-classic') ? 'classic' : getPref('today-desk') ? 'desk' : 'dispatch'),
  fights: () => fightLook(),
})[kind]?.();
export function pickLook(kind, id) {
  if (kind === 'colours') setPref('theme-red', id === 'red');
  if (kind === 'today') { setPref('today-classic', id === 'classic'); setPref('today-desk', id === 'desk'); }
  if (kind === 'fights') pickFight(id);
}
export const LOOK_SIZE = [480, 600]; // every picture's size
const pic = (kind, id, alt = '') => `<img class="lookpic" src="${PICS[`./art/look/look-${kind}-${id}.webp`] ?? ''}" width="${LOOK_SIZE[0]}" height="${LOOK_SIZE[1]}" alt="${esc(alt)}" decoding="async">`;

/** The choices of one look, a picture on each; a tap picks it, as before. Under them, the way to the bigger pictures. */
export function lookChoices(kind, on = lookNow(kind)) {
  const { title, action, options } = LOOKS[kind];
  return `<div class="segmented lookpick lookpick--${options.length}">
          ${options.map(([id, name, sub]) => `<button class="seg ${id === on ? 'is-on' : ''}" data-action="${action}" data-id="${id}" aria-pressed="${id === on}">${pic(kind, id)}<strong>${name}</strong><span>${sub}</span></button>`).join('')}
        </div>
        <button class="btn btn--block" data-action="look-open" data-id="${kind}" aria-haspopup="dialog" aria-label="See bigger pictures: ${title}">See bigger pictures</button>`;
}

/** The sheet: one big picture and a button for each choice. `open` = { kind, id, still }: `still` once it is up, so flipping doesn't slide it in again. */
export function lookSheet(open, on = lookNow(open?.kind)) {
  const look = LOOKS[open?.kind];
  if (!look) return '';
  const [id, name, , says] = look.options.find((o) => o[0] === open.id) ?? look.options[0];
  return `
    <div class="scrim" data-action="look-close"></div>
    <div class="sheet looksheet ${open.still ? 'is-still' : ''}" role="dialog" aria-modal="true" aria-label="${look.title}: compare the choices">
      <div class="sheet__head">
        <h2 class="sheet__title">${look.title}</h2>
        <button class="btn btn--ghost sheet__x" data-action="look-close" aria-label="Close">✕</button>
      </div>
      <div class="looksheet__body">
        ${pic(open.kind, id, `${name}. ${says}`)}
        <div class="looksheet__side">
          <div class="segmented looksheet__tabs lookpick--${look.options.length}">
            ${look.options.map(([o, n]) => `<button class="seg ${o === id ? 'is-on' : ''}" data-action="look-show" data-id="${o}" aria-pressed="${o === id}"><strong>${n}</strong><span>${o === on ? 'In use' : '&nbsp;'}</span></button>`).join('')}
          </div>
          <p class="looksheet__says" aria-live="polite">${says}</p>
          ${id === on ? '<button class="btn btn--block" data-action="look-close">Keep this one</button>' : keyBtn('Use this one', `data-action="look-use" data-id="${id}"`)}
        </div>
      </div>
    </div>`;
}
