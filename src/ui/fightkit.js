// What a runner of ours is seen to carry (2026-12-29; owner: "All the runners look the same when they're moving around with a gun"): read from
// their real bag and drawn on the small people of a tilted map (ui/fightbodies.js), big and plain enough to tell apart at a few dozen pixels.
// Picture only. Units are the figure's own (ui/figure.js, build `sd`): the hips at y -60, the shoulders at -93, forward is +x.
import { carried } from '../core/gear.js';
import { weaponItemOf } from '../core/battle.js';
import { fightWeapon } from '../core/fight.js';

const p = (d, fill, more = '') => `<path d="${d}" fill="${fill}"${more ? ` ${more}` : ''}/>`;
const GLOW = '#6ff3e0';

/** A short gun for whoever has none of their own but shoots in a fight (core/fight.js fightWeapon, the street piece). In a gun's own 96x32 frame. */
export const STREET_PIECE = `${p('M28 9H66V18H30Z', '#39404d')}${p('M28 9H66V11.6H28Z', '#9aa4b5')}${p('M29 18H41L38 33H27Z', '#1c2028')}${p('M42 18H50V22H42Z', '#1c2028')}`;

/** Held in both hands, from the near one: an open cyberdeck, its screen lit. */
export const DECK_HELD = `<g transform="translate(-4 5) scale(1.3)"><g class="fk-screen"><ellipse cx="22" cy="-10" rx="30" ry="24" fill="${GLOW}" opacity=".16"/>${p('M4 -29H38L42 1H8Z', '#1b2430')}${p('M7 -26H35.6L38.6 -2H10.4Z', '#0c3b40')}${p('M10 -22H25L25.4 -19H10.4ZM11 -16H31L31.4 -13H11.4ZM12 -10H21L21.4 -7H12.4Z', GLOW)}</g>${p('M2 1H43L38 9H-4Z', '#5d6879')}${p('M2 1H43L42 3.4H.6Z', '#a9b6c8')}${p('M6 4.6H35L33 7H4.4Z', '#1b2430')}</g>`;
/** Shut, on their back. */
const DECK_BACK = `<g transform="translate(-15 -92) rotate(6)">${p('M-13 0H1V35H-13Z', '#4a5464')}${p('M-13 0H-9.6V35H-13Z', '#8a97aa')}${p('M-8 6H-3.4V29H-8Z', GLOW, 'class="fk-lamp"')}</g>`;
const BAG = (x, y) => `<g transform="translate(${x} ${y})">${p('M-6 1C-6 -9 7 -9 7 1L4 1C4 -5 -3 -5 -3 1Z', '#c9ced8')}${p('M-15 0H16V24H-15Z', '#d8323f')}${p('M-15 0H16V4H-15Z', '#ff7d82')}${p('M-2.6 5.6H3.6V10H8.4V16H3.6V20.6H-2.6V16H-7.4V10H-2.6Z', '#fff')}</g>`;
/** The trauma kit in the near hand (the forearm's own units), or on the hip. */
export const KIT_HELD = BAG(0, 24);
const KIT_HIP = `<g transform="translate(-13 -64) scale(.8)">${BAG(0, 0)}</g>`;
const CHARGES = `<g transform="translate(-14 -95) rotate(5)">${p('M-17 -9H-11V4H-17ZM-9 -12H-3V4H-9Z', '#ff9a3c')}${p('M-17 -9H-11V-6H-17ZM-9 -12H-3V-9H-9Z', '#ffe0b0')}${p('M-22 0H1V32H-22Z', '#66733c')}${p('M-22 0H1V7H-22Z', '#8c9c55')}${p('M-20 14H-1V19H-20Z', '#f2c24a')}<circle class="fk-blink" cx="-11" cy="26" r="3.4" fill="#ff4d5e"/></g>`;
/** The ghost kit's heat veil: a short cape, its hem faintly lit. */
const VEIL = `${p('M2 -101C-20 -102 -28 -84 -40 -30L-29 -36L-23 -26L-14 -35L-6 -27L4 -60Z', '#3a2f66')}${p('M-12 -98C-22 -92 -28 -74 -40 -30L-32 -34C-26 -62 -20 -84 -12 -98Z', '#6a56b0')}<path d="M-40 -30L-29 -36L-23 -26L-14 -35L-6 -27" stroke="#c9a8ff" stroke-width="4" fill="none"/>`;
const VEST = `${p('M-11 -92L12 -92L14 -66L-13 -66Z', '#6f8250')}${p('M-9 -90L10.6 -90L11.4 -81L-10 -81Z', '#a9bd78')}${p('M-11 -78H-2V-68H-12ZM1 -78H12L13 -68H1Z', '#46552f')}${p('M-13 -66.6H14V-63H-13Z', '#20261a')}`;
/** The drone that flies along by their shoulder. Drawn round its own middle. */
export const DRONE = `<g transform="scale(1.35)"><path d="M5 6L30 40H-2Z" fill="${GLOW}" opacity=".16"/><ellipse class="fk-rotor" cx="-15" cy="-6" rx="13" ry="2.6" fill="#cfe9ff" opacity=".6"/><ellipse class="fk-rotor" cx="15" cy="-6" rx="13" ry="2.6" fill="#cfe9ff" opacity=".6"/>${p('M-16 -5H16V-1.6H-16Z', '#6c788c')}${p('M-10 -6H10L13 4L7 9H-7L-13 4Z', '#aab6c8')}${p('M-10 -6H10L11 -2.6H-11Z', '#e6edf6')}<circle cx="5" cy="3" r="4.4" fill="#10151d"/><circle class="fk-blink" cx="5" cy="3" r="2.4" fill="${GLOW}"/></g>`;

/** A long weapon across the back, for whoever has their hands full. art: its drawing, in the 96x32 frame. */
export const slungArt = (art) => `<g class="fk-slung" transform="translate(-21 -68) rotate(-76) scale(.95) translate(-46 -16)">${art}</g>`;

/**
 * What to draw on a runner: { weapon: the item they fight with or null, fists: they fight bare-handed, tool: 'deck' | 'medkit' | null (what is in
 * their hands outside a fight), drone, back: drawn behind the body, front: over it, deck, kit: the same two put away }.
 */
export function kitOf(op) {
  const has = new Set(carried(op).map((i) => i.type)), weapon = weaponItemOf(op) ?? null;
  return {
    weapon, fists: !weapon && !!fightWeapon(op).close, tool: has.has('deck') ? 'deck' : has.has('medkit') ? 'medkit' : null, drone: has.has('drone'),
    back: (has.has('picks') ? VEIL : '') + (has.has('charges') ? CHARGES : ''), front: has.has('vest') ? VEST : '',
    deck: has.has('deck') ? DECK_BACK : '', kit: has.has('medkit') ? KIT_HIP : '',
  };
}
