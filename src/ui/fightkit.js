// What a runner of ours is seen to carry (2026-12-29; owner: "All the runners look the same when they're moving around with a gun"): read from
// their real bag and drawn on the small people of a tilted map (ui/fightbodies.js), big and plain enough to tell apart at a few dozen pixels.
// Picture only. Units are the figure's own (ui/figure.js, build `sd`): the hips at y -60, the shoulders at -93, forward is +x.
import { carried } from '../core/gear.js';
import { weaponItemOf } from '../core/battle.js';
import { fightWeapon } from '../core/fight.js';
import { faceOf, hash } from './art.js';

const p = (d, fill, more = '') => `<path d="${d}" fill="${fill}"${more ? ` ${more}` : ''}/>`;
const GLOW = '#6ff3e0';

/** A short gun for whoever has none of their own but shoots in a fight (core/fight.js fightWeapon, the street piece). In a gun's own 96x32 frame. */
export const STREET_PIECE = `${p('M28 9H66V18H30Z', '#39404d')}${p('M28 9H66V11.6H28Z', '#9aa4b5')}${p('M29 18H41L38 33H27Z', '#1c2028')}${p('M42 18H50V22H42Z', '#1c2028')}`;

/** Held in both hands, from the near one: an open cyberdeck, its screen lit. */
export const DECK_HELD = `<g transform="translate(-4 5) scale(1.3)"><g class="fk-screen"><ellipse cx="22" cy="-10" rx="30" ry="24" fill="${GLOW}" opacity=".16"/>${p('M4 -29H38L42 1H8Z', '#1b2430')}${p('M7 -26H35.6L38.6 -2H10.4Z', '#0c3b40')}${p('M10 -22H25L25.4 -19H10.4ZM11 -16H31L31.4 -13H11.4ZM12 -10H21L21.4 -7H12.4Z', GLOW)}</g>${p('M2 1H43L38 9H-4Z', '#5d6879')}${p('M2 1H43L42 3.4H.6Z', '#a9b6c8')}${p('M6 4.6H35L33 7H4.4Z', '#1b2430')}</g>`;
/** Shut, on their back. */
const DECK_BACK = `<g transform="translate(-14 -97) rotate(7) scale(1.25)">${p('M-13 0H1V35H-13Z', '#4a5464')}${p('M-13 0H-9.6V35H-13Z', '#8a97aa')}${p('M-8 6H-3.4V29H-8Z', GLOW, 'class="fk-lamp"')}</g>`;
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

// How a tech dresses (2026-12-29; owner: "Can techs normally have more telltales"): clothes, not gear, so every tech has them and they do nothing.
// In a face's own units (ui/figure.js faceOfProfile: the eye at 10.5,-20; the ear at -2.5,-17). Amber, so it never reads as the deck's teal.
const AMBER = '#ffc23d';
const lens = (y) => `${p(`M7 ${y - 6}H17.6L18.6 ${y + 4}H7.6Z`, '#20262f')}${p(`M9 ${y - 4.4}H16.4L17 ${y + 2.4}H9.4Z`, AMBER)}${p(`M10 ${y - 3.6}H13L11.4 ${y + 1.6}H10.2Z`, '#fff2c4')}`;
const GOGGLES_UP = `${p('M-17 -29.5L8 -34.5V-30L-17 -25Z', '#20262f')}<g transform="translate(-1 -1) rotate(-13 10 -32)"><g transform="translate(-10.5 0)">${lens(-32)}</g>${lens(-32)}</g>`;
const GOGGLES_DOWN = `${p('M-17.6 -23L8 -22.6V-18L-17.4 -18.6Z', '#20262f')}${lens(-19.4)}`;
const HEADSET = `<path d="M-4 -20L-9 -40" stroke="#aab6c8" stroke-width="1.8" stroke-linecap="round"/><circle class="fk-blink" cx="-9" cy="-40" r="2.2" fill="${AMBER}"/><path d="M-1 -21L15.6 -24.6" stroke="#20262f" stroke-width="2.4"/>${p('M12.6 -26L18.4 -26.6L19 -17L13.4 -16.6Z', AMBER, 'opacity=".92"')}<circle cx="-2.5" cy="-17.4" r="6" fill="#20262f"/><circle cx="-2.5" cy="-17.4" r="3" fill="${AMBER}"/>`;
/** On the near forearm, in its own units. */
const WRIST = `${p('M-7 6H7L6.4 21H-6.4Z', '#20262f')}${p('M-4.6 8.4H4.8L4.4 18.4H-4.2Z', GLOW, 'class="fk-lamp"')}`;
// The implants, on whoever has them fitted: the co-processor behind the ear, the wiring down the back and the near arm.
const CORTEX = `${p('M-15.6 -27.6L-7 -28.6L-6 -15.6L-14 -14.4Z', '#2a2238')}${p('M-13.6 -25.4L-9 -26L-8.4 -18L-12.8 -17.4Z', '#ff5fd2')}<path d="M-11 -14.6C-11.6 -9 -10 -6 -7 -2" stroke="#ff5fd2" stroke-width="2" fill="none"/>`;
const WIRE = (d) => `<path d="${d}" stroke="#16304f" stroke-width="5" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#62b4ff" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;

/** What shows of who they are: { face: always, up: while they do nothing with it, down: while they work, wrist, upper, spine }, each a drawing or ''. */
export function lookOf(op) {
  const tech = op.role === 'tech', has = new Set(carried(op).map((i) => i.type)), f = tech ? faceOf(op) : null;
  const headset = tech && (!!(f.headwear || f.mask || f.visor || f.monk) || hash(`${op.id}|${op.name}|techwear`) % 3 === 0); // nothing over a hat, a mask or a visor
  const wired = has.has('reflex');
  return {
    face: (has.has('cortex') ? CORTEX : '') + (headset ? HEADSET : ''), up: tech && !headset ? GOGGLES_UP : '', down: tech && !headset ? GOGGLES_DOWN : '',
    wrist: (wired ? WIRE('M0 1V22') : '') + (tech ? WRIST : ''), upper: wired ? WIRE('M0 3V24') : '', spine: wired ? WIRE('M-9 -94C-13 -84 -13 -74 -10 -63') : '',
  };
}

/** A long weapon across the back, for whoever has their hands full. art: its drawing, in the 96x32 frame. */
export const slungArt = (art) => `<g class="fk-slung" transform="translate(-21 -68) rotate(-76) scale(.95) translate(-46 -16)">${art}</g>`;

/** Their gear, put away: { back: drawn behind the body, front: over it, deck, kit: on the back and the hip }. Needs nothing but their gear: a rival has no more. */
function stowed(op) {
  const has = new Set(carried(op).map((i) => i.type));
  return {
    back: (has.has('picks') ? VEIL : '') + (has.has('charges') ? CHARGES : ''), front: has.has('vest') ? VEST : '',
    deck: has.has('deck') ? DECK_BACK : '', kit: has.has('medkit') ? KIT_HIP : '', medkit: has.has('medkit'), drone: has.has('drone'),
  };
}
/**
 * What to draw on a runner: { weapon: the item they fight with or null, fists: they fight bare-handed, tool: 'deck' | 'medkit' | null (what is in
 * their hands outside a fight: the deck only while they work on something), medkit, drone, back: drawn behind the body, front: over it, deck, kit: the same two put away }.
 * A runner who died on the job is their page on the Wall (state.memorial), with no stats and no gear: nothing to draw.
 */
export function kitOf(op) {
  const k = stowed(op), weapon = weaponItemOf(op) ?? null;
  return { ...k, weapon, fists: !weapon && !!op.stats && !!fightWeapon(op).close, tool: k.deck ? 'deck' : k.medkit ? 'medkit' : null };
}

/**
 * The same, for everywhere a runner stands side on (2026-12-30: the hall, a journey's streets, the Nines, a roof), as ui/figure.js takes it in
 * `worn`. kit: with their gear on them, tools put away; off duty only their clothes and implants show. drone: it flies along. asleep: goggles, headset
 * and wrist screen off. hurt: a bandage goes where the goggles would. plated: raid armour goes over the vest.
 */
export function wornOf(op, { kit = false, drone = kit, asleep = false, hurt = false, plated = false } = {}) {
  const l = lookOf(asleep ? { ...op, role: null } : op), k = kit ? stowed(op) : null, g = (s) => (s ? `<g class="fk">${s}</g>` : '');
  return {
    back: g(k ? k.back + k.deck : ''), body: g((k && !plated ? k.front : '') + (k?.kit ?? '') + l.spine), face: g(l.face + (hurt ? '' : l.up)), upper: g(l.upper), wrist: g(l.wrist),
    by: k?.drone && drone ? `<g transform="translate(-40 -142)"><g class="fk-hover">${DRONE}</g></g>` : '',
  };
}
