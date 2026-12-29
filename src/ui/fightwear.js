// What the small people of the fights wear and carry (2026-12-22, slice 2 of drafts/PLAN-fight-look.md; the job fight mockup's bodies.js).
// Looks only, no game logic. WEAR: each side's uniform on the figure (ui/figure.js `wear`), after its faces in ui/foeart.js: light, clothes,
// face, chest and hat (paths in the figure's own torso and head units), plate and armour, shield. MACHINE: the body a machine already has in
// ui/machineart.js, and how big it stands on the map.
import { machinePortrait, houndMapMarker } from './machineart.js';
import { MACHINE_FINISH } from './fightsides.js';

const p = (d, fill, x = '') => `<path d="${d}" fill="${fill}" ${x}/>`, line = (d, col, w = 1, x = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" ${x}/>`;
/** The gun of anyone whose own is not drawn. */
export const SMG = `${p('M20 11H70V20H20Z', '#2b303a')}${p('M20 11H70V13.4H20Z', '#8a94a6')}${p('M70 13H86V17H70Z', '#59616f')}${p('M30 20H38V32H30Z', '#1c2028')}${p('M50 20H58V38L50 36Z', '#1c2028')}${p('M8 13H20V18H8Z', '#1c2028')}${p('M38 7H52V11H38Z', '#59616f')}`;
const plain = { headwear: null, mask: null, glasses: false, visor: false, monk: null, splitDye: null, facialHair: null, earring: false };
export const WEAR = {
  corp: { light: '#d3dcea', clothes: { jacket: '#48516a', kind: 'coat', pants: '#2c3140', sneakers: false }, face: { ...plain, hair: 'slick' },
    chest: p('M4 -151L12.4 -149L14.6 -122L11 -106Z', '#eef1f6') + p('M9.4 -147L12 -147L14 -116L11.6 -110Z', '#c62c40'), hat: p('M7 -23.6H16.4V-18.8L8 -18.4Z', '#07090c') + line('M8 -22.4L-3 -20.6', '#07090c', 1.2) + line('M-2.6 -13q2 2 0 4q-2 2 0 4', '#c9d6e0', 0.9) },
  police: { light: '#7df9ff', clothes: { jacket: '#27375f', kind: 'bomber', pants: '#1c2744', sneakers: false }, face: { ...plain, hair: 'bald' },
    chest: p('M-14 -132H16V-112H-14Z', '#141a2b') + p('M-1 -127H15.4V-118H-1Z', '#f2f5fa') + line('M2 -122.5H12', '#141a2b', 2.6, 'stroke-dasharray="2 2.4"') + p('M-14 -109H15V-105.6H-14Z', '#d9ff57'),
    hat: p('M3 -16L16 -16.6L15.6 -6C12 -2 6 -2 2 -4Z', '#2a2f39') + p('M10 -13L17 -13.4L16.4 -6.6L11 -6Z', '#a6adb9') + p('M-18 -13C-20.6 -34 -9 -41.5 0 -41.5C10.6 -41.5 18 -34 17.4 -25.6L-2 -24.6L-4.4 -12Z', '#1f2b48') + line('M-14 -32C-9 -39 6 -40 13 -34', '#7df9ff', 1.3) + p('M4 -25.4H17.6V-18.6H5.4Z', '#7be3e8') + p('M4 -25.4H17.6V-23H4.4Z', '#e4ffff') + '<circle cx="12" cy="-29.4" r="2" fill="#ff3d5f"/>' },
  riotPolice: { light: '#7df9ff', plate: '#26345c', armour: true, shield: true, clothes: { jacket: '#1f2b48', kind: 'bomber', pants: '#161f38', sneakers: false }, face: { ...plain, hair: 'bald' },
    chest: p('M-15 -109H15.6V-104.6H-15Z', '#d9ff57'), hat: p('M-19 -10C-22 -36 -9 -43.5 0 -43.5C11.6 -43.5 19 -36 18.6 -27L-1 -26L-5 -9Z', '#1f2b48') + p('M2 -28L19.4 -29C22 -18 20 -8 15.6 -2.4L5 -4Z', '#7df9ff', 'opacity=".26"') + line('M2 -28L19.4 -29', '#e4ffff', 1.5) + line('M-17 -14C-19 -30 -14 -37 -8 -40', '#ff3d5f', 2) + line('M6 -42C13 -40 17 -35 18 -30', '#3d7bff', 2) },
  secforce: { light: '#7df9ff', plate: '#c4cad3', armour: true, clothes: { jacket: '#2b3240', kind: 'bomber', pants: '#252b37', sneakers: false }, face: { ...plain, hair: 'bald' },
    hat: p('M2 -15L16.6 -15.6L15.6 -6C12 -2 6 -2 1 -4Z', '#1a1e26') + p('M-18.4 -9C-21 -34 -9 -41.5 0 -41.5C11 -41.5 18.4 -34 17.8 -25L-1 -24L-5 -8Z', '#d6dbe3') + p('M-18.4 -9C-21 -34 -9 -41.5 0 -41.5C-9 -36 -13 -24 -5 -8Z', '#8c96a6') + p('M1 -26L18.4 -26.4L17.6 -15.4L3 -16Z', '#07090d') + line('M5 -21H17', '#7df9ff', 1.8) },
  // The Silver Fan (2026-12-27): charcoal suits with a fan on the lapel; their White Paper Fan in white, with the fan itself open in front.
  collector: { light: '#c9d3e6', clothes: { jacket: '#2b2f39', kind: 'coat', pants: '#1f222a', sneakers: false }, face: { ...plain, hair: 'slick' },
    chest: p('M4 -151L12.4 -149L14.6 -122L11 -106Z', '#e9edf4') + p('M9.4 -147L12 -147L14 -116L11.6 -110Z', '#5c6470') + p('M-2 -126l-4.34 -7.44q4.34 -3.72 8.68 0Z', '#e3e9f2') + line('M-2 -126l-2.48 -8.432M-2 -126v-9.3M-2 -126l2.48 -8.432', '#7d8794', .7), hat: p('M7 -23.6H16.4L15.6 -18.4H8Z', '#07090c') + line('M8 -22.4L-3 -20.6', '#07090c', 1.2) },
  whiteFan: { light: '#f4f1ea', clothes: { jacket: '#d9d6cd', kind: 'coat', pants: '#8d8f96', sneakers: false }, face: { ...plain, hair: 'slick' },
    chest: line('M8 -150Q13 -132 12 -108', '#5c6470', 1.4) + p('M2 -112l-10.5 -18.0q10.5 -9.0 21.0 0Z', '#fffdf6') + line('M2 -112l-6.0 -20.4M2 -112v-22.5M2 -112l6.0 -20.4', '#8a95a3', .7), hat: line('M-14 -36Q0 -44 14 -34', '#cfd6e0', 3) },
  enforcer: { light: '#ff7a5a', clothes: { jacket: '#3a2b33', kind: 'vest', pants: '#23202a', sneakers: false }, face: { ...plain, shirt: '#a51f30' },
    chest: p('M0 -151L11 -149C12 -134 11 -120 9 -112L3 -116Z', '#a51f30') + line('M0 -148Q8 -132 12.6 -146', '#ffd05a', 2), hat: p('M7 -23.6H16.4L15.6 -18.4H8Z', '#07090c') + line('M8 -22.4L-3 -20.6', '#07090c', 1.2) },
  hired: { light: '#ffb45a', clothes: { jacket: '#5b5340', kind: 'hoodie', pants: '#2d3038', sneakers: false }, face: plain,
    hat: p('M3 -15.6L16.6 -16L15.6 -6C12 -2 6 -2 2 -4Z', '#23262d') + p('M-16 2C-23 -10 -22 -31 -10 -39C-2 -43 10 -41 13.4 -31C5 -34 -3 -29 -4.6 -19C-5.4 -11 -2 -3 3 2Z', '#6b6249') + line('M13.4 -31C5 -34 -3 -29 -4.6 -19C-5.4 -11 -2 -3 3 2', '#3a3426', 1.4) },
  drone: { light: '#3de8d8', plate: '#a9b3c2', armour: true, clothes: { jacket: '#2a313d', kind: 'bomber', pants: '#39424f', sneakers: false }, face: { ...plain, hair: 'bald', skin: '#2a313d', chrome: 'none' },
    hat: line('M-9 -37L-11 -50', '#c4cad3', 1.4) + '<circle cx="-11" cy="-51" r="2" fill="#ff75ad"/>' + p('M-17.6 -9C-21 -34 -9 -40.5 0 -40.5C11 -40.5 18.4 -32 17.6 -20L16 -7C12 -1.6 4 -1 -4 -2C-12 -4 -16.4 -5 -17.6 -9Z', '#c4cad3') + p('M-17.6 -9C-21 -34 -9 -40.5 0 -40.5C-10 -34 -12 -14 -4 -2C-12 -4 -16.4 -5 -17.6 -9Z', '#7d8797') + p('M2 -26L18.2 -26.4L17.4 -15.4L4 -16Z', '#07090d') + line('M6 -21H17', '#5ff5e6', 2.6) + p('M6 -12L16.4 -12.4L15.4 -6C12 -2.4 8 -2 6 -2.6Z', '#2a313d') },
};
export const SHIELD = `<g transform="translate(26 -104)">${p('M-3 0L13 2V74L5 80L-3 76Z', '#7df9ff', 'opacity=".34"')}${line('M-3 0L13 2V74L5 80L-3 76Z', '#bffcff', 1.8)}${line('M-2 -2.4L5 -1.4', '#ff3d5f', 5)}${line('M6 -1.2L13 -.2', '#3d7bff', 5)}${line('M1 14V62M9 16V64', '#dffeff', 1, 'opacity=".5"')}</g>`;

const HOVER_DRONE = '<ellipse rx="3.4" ry="1.5" fill="#39424f"/><path d="M-3.4 0A3.4 1.5 0 0 0 3.4 0Z" fill="#1c2028"/><circle cx="1.6" cy=".3" r=".8" fill="#ff5a72"/><path d="M-3 -.9L-4.4 -2.2M3 -.9L4.4 -2.2" stroke="#8a94a6" stroke-width=".6"/><path d="M-6.8 -2.4H-2M2 -2.4H6.8" stroke="#c4cad3" stroke-width=".6" opacity=".75"/>';
const mach = (kind) => (id) => machinePortrait(id, kind, MACHINE_FINISH[kind]).svg;
/** size: map units across; hover: how high it flies; side: the way the drawing faces when it is drawn side on; bodies: a swarm's, [fewest, most]. */
export const MACHINE = {
  gunDrone: { size: 31, hover: 0, art: mach('gunDrone') },
  policeGunDrone: { size: 31, hover: 0, art: mach('policeGunDrone') },
  juggernaut: { size: 34, hover: 0, art: mach('juggernaut') },
  policeDrone: { size: 19, hover: 9, art: mach('policeDrone') },
  houndDrone: { size: 24, hover: 0, side: -1, art: () => houndMapMarker(24) },
  swarmDrone: { size: 24, hover: 8, bodies: [4, 6], art: () => HOVER_DRONE },
  scanDrone: { size: 24, hover: 9, bodies: [1, 1], art: () => HOVER_DRONE }, // one on its own, scanning a floor (ui/runscenes.js)
};
/** A machine's portrait without its backdrop. */
export const bareMachine = (svg) => svg.replace(/<rect x="0" y="0" width="64" height="64"[^>]*\/>/g, '').replace(/ (width|height)="SIZE"| class="art portrait"/g, '');
