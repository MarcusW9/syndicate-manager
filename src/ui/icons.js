// Small line icons for stats and crew counts (owner's feedback, 2026-10-27), drawn like Joss's face
// (ART.md): thin strokes with round caps, in the text's own colour. Decorative only: every icon
// sits next to its word, or comes with the same words for screen readers (ART.md rule 1).
import { statLabel } from '../data/stats.js';

const stroke = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';

// 24x24 paths, one idea each.
const PATHS = {
  combat: '<circle cx="12" cy="12" r="7"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/>', // a crosshair: Shooting (save v94)
  closeCombat: '<path d="M5 19l9-9M14 5l5 5M12 7l5 5M5 15l4 4M3 21l3-3"/>', // a blade
  marksmanship: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>', // a scope
  demolitions: '<circle cx="11" cy="14" r="6"/><path d="M15 9l3-3M18 3v2M21 6h-2M20 4l-1 1"/>', // a bomb, lit
  charges: '<circle cx="11" cy="14" r="6"/><path d="M15 9l3-3M18 3v2M21 6h-2M20 4l-1 1"/>', // breaching charges: the Demolitions bomb
  strength: '<path d="M7 9v6M17 9v6M4 11v2M20 11v2M7 12h10"/>', // a dumbbell
  agility: '<path d="M4 18c4 0 5-12 9-12s3 6 7 6"/><path d="M17 9l3 3-3 3"/>', // a swerve
  speed: '<path d="M3 8h9M5 12h11M3 16h9M15 6l6 6-6 6"/>', // speed lines
  awareness: '<path d="M3 12c2.5-4 5.5-6 9-6s6.5 2 9 6c-2.5 4-5.5 6-9 6s-6.5-2-9-6z"/><circle cx="12" cy="12" r="2.5"/>', // an open eye
  judgement: '<path d="M12 4v16M6 20h12M5 8h14M5 8l-2 6h4zM19 8l-2 6h4z"/>', // scales
  teamwork: '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c.6-3.4 3-5 6-5s5.4 1.6 6 5M12 15.5c1-.4 2.4-.5 4-.5 3 0 5.4 1.6 6 5"/>', // two people
  leadership: '<path d="M5 21V4M5 4h12l-3 4 3 4H5"/>', // a flag
  stealth: '<path d="M3 12c2.5-4 5.5-6 9-6s6.5 2 9 6c-2.5 4-5.5 6-9 6s-6.5-2-9-6z"/><path d="M4 4l16 16"/>', // an eye, struck through
  tech: '<rect x="7" y="7" width="10" height="10" rx="1"/><path d="M10 4v3M14 4v3M10 17v3M14 17v3M4 10h3M4 14h3M17 10h3M17 14h3"/>', // a chip
  social: '<path d="M4 5h16v10H10l-4 4v-4H4z"/>', // a speech bubble
  piloting: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M4.5 10.5l5.6 1M19.5 10.5l-5.6 1M12 14v6"/>', // a steering wheel
  medical: '<path d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5z"/>', // a cross
  cool: '<path d="M3 12h4l2-4 3 8 2-4h7"/>', // a steady pulse
  endurance: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>', // a heart: staying power (save v61; the dumbbell is Strength's since v94)
  person: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.8 3.6-6 7-6s6.2 2.2 7 6"/>',
  // Gear (slice 5): one per item type in data/gear.js.
  rifle: '<path d="M2 12h15l2-1.5h3M5 12l-1.5 5h3L8 12M11 12v2.5M9 9h5"/>', // a long gun with a scope
  assault: '<path d="M4 11h13l2-1h2M6 11l-1.5 5h3L9 11M11 11l1 5h2l-1-5M8 8.5h4"/>', // a short gun with a magazine (2026-12-10)
  pistol: '<path d="M4 7h15v4h-7l-2 7H6l2-7H4z"/>', // a handgun
  nunchaku: '<path d="M3 15l8 0M15 9l6-5"/><path d="M11 15q2 0 2-2t2-4"/>', // two rods on a chain (2026-12-02)
  bow: '<path d="M7 3q9 9 0 18"/><path d="M7 3v18"/><path d="M4 12h17l-3-2.5M21 12l-3 2.5"/>', // a strung bow and an arrow (2026-12-07)
  liner: '<path d="M3 9h11v5H3z"/><path d="M6 14l-1 5h3l1-5M14 11.5h7"/><path d="M17 9.5l1.5 2-1.5 2"/>', // a blaster and its beam (2026-12-10)
  shotgun: '<path d="M2 11h4l1-1h14v3H9l-1 1H6l-1.5 5h-3L3 13H2z"/><path d="M11 13v2h6v-2"/>', // a pump gun: stock, barrel, the pump under it (2026-12-16)
  vest: '<path d="M8 3L4 6v14h16V6l-4-3-4 3z"/><path d="M12 6v14M7 11h3M14 11h3"/>', // plates on a vest
  drone: '<rect x="9" y="10" width="6" height="4" rx="1"/><circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="6" r="2.5"/><path d="M7 7.5l2 2.5M17 7.5l-2 2.5M12 14v3"/>', // a quadcopter
  deck: '<rect x="5" y="5" width="14" height="10" rx="1"/><path d="M3 19h18M8 9h4M8 12h6"/>', // a deck
  medkit: '<rect x="3" y="7" width="18" height="13" rx="1"/><path d="M9 7V4h6v3M12 10.5v6M9 13.5h6"/>', // a bag with a cross
  picks: '<circle cx="7" cy="12" r="3.5"/><path d="M10.5 12H21M17 12v3M20 12v2"/>', // a key
  implant: '<path d="M8 21v-3.5A7 7 0 1 1 18 11l2 3h-2v3h-3v4"/><rect x="9" y="8" width="4" height="4"/>', // a head with a chip
  // Traits (2026-11-03): born and earned traits as chips on a runner's page. Most use a stat's
  // icon; these are the ones no stat says.
  bolt: '<path d="M13 3L5 13h6l-1 8 8-10h-6z"/>', // a short fuse, a hothead
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  eye: '<path d="M3 12c2.5-4 5.5-6 9-6s6.5 2 9 6c-2.5 4-5.5 6-9 6s-6.5-2-9-6z"/><circle cx="12" cy="12" r="2.5"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
  moon: '<path d="M19 15.5A8 8 0 0 1 8.5 5a8 8 0 1 0 10.5 10.5z"/>', // superstition
  coin: '<circle cx="12" cy="12" r="8"/><path d="M9 8l3 4 3-4M12 12v5M9.5 13h5M9.5 15.5h5"/>', // a yen coin
  flame: '<path d="M12 21c-4 0-6-2.6-6-5.6 0-3.4 3-5 3.5-9 2 1.5 3 3.2 3 5 1-1 1.5-2.2 1.5-3.4 2.5 2 4 4.6 4 7.4 0 3-2 5.6-6 5.6z"/>', // heat
  scar: '<path d="M5 17l4-3 2 2 3-4 2 2 3-3M8 11l2 2M14 9l2 2"/>', // a stitched line
  wave: '<path d="M3 12c1.5-3 3-3 4.5 0s3 3 4.5 0 3-3 4.5 0 3 3 4.5 0"/>', // shaky hands
  rise: '<path d="M4 18l6-6 4 4 6-8M15 8h5v5"/>', // riding high
  pin: '<path d="M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>', // a district
  wolf: '<path d="M6 4l4 6h5l3-6 1 8 2 3-3 2h-4l-2 4H8L5 14z"/><path d="M11 13h.01"/>', // a wolf's head: Lone Wolf (2026-12-09)
  // The first batch of born traits after Lone Wolf (2026-12-10)
  gauge: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l5-5M16.5 9.5l1.5-1.5"/>', // a dial pushed into the red: Redliner
  check: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12.5l3 3 5-6"/>', // a tick in a circle: Perfectionist
  hush: '<circle cx="12" cy="11" r="7.5"/><path d="M9 13.5h6M12 6v12"/>', // a face with a finger to the lips: Quiet Company
  wing: '<path d="M3 15c4 0 8-2 11-7l6-3c-1 5-4 9-9 11l-5 1z"/><path d="M8 14l4-3M11 15l4-3"/>', // a wing: Wingman
  ghost: '<path d="M6 20V11a6 6 0 0 1 12 0v9l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5z"/><path d="M10 11h.01M14 11h.01"/>', // a sheet ghost: Ghost
  storm: '<path d="M7 15a4 4 0 0 1 0-8 5 5 0 0 1 9.5-1A4 4 0 0 1 17 15z"/><path d="M12 13l-2 4h3l-2 4"/>', // a cloud with a bolt: Storm-Steady
  // The second batch of born traits (2026-12-11)
  door: '<path d="M5 21V4h10v17M15 5l4 1.5V21M3 21h18"/><path d="M12 12.5h.01"/>', // a door kicked open: First Through the Door
  dawn: '<path d="M4 18h16M7 18a5 5 0 0 1 10 0M12 7V5M5.6 10.6 4.2 9.2M18.4 10.6l1.4-1.4"/>', // the sun just up: Slow Starter
  spotlight: '<path d="M12 3l4 9H8z"/><path d="M6 21a6 3 0 0 1 12 0z"/><path d="M3 6l3 2M21 6l-3 2"/>', // a figure in the spotlight: Prima Donna
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7M8 10h5"/>', // a rule book: By the Book
  sheet: '<rect x="3" y="5" width="18" height="14" rx="1"/><circle cx="9" cy="11" r="2.5"/><path d="M5.5 17c.5-2 2-3 3.5-3s3 1 3.5 3M15 9h3M15 12h3M15 15h2"/>', // a booking sheet with a mugshot: Has a Sheet
  clean: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 14l2 2 4-4"/>', // a blank record ticked clean: Clean Record
  opener: '<path d="M4 20l7-7M11 13l3-3 4 4-3 3zM14 10l2-6M18 14l6-2"/><path d="M8 6l1 2M3 11l2 1"/>', // a starting shot: Opener
  loud: '<path d="M4 9.5v5h3l7 4.5V5L7 9.5zM17 9l3-2M17.5 12H21M17 15l3 2"/>', // a loudhailer: Loudmouth
  crowd: '<circle cx="12" cy="7" r="2.5"/><circle cx="5" cy="9" r="2"/><circle cx="19" cy="9" r="2"/><path d="M7.5 20c0-4 2-6 4.5-6s4.5 2 4.5 6M1.5 19c0-3 1.5-5 3.5-5M22.5 19c0-3-1.5-5-3.5-5"/>', // a crowd closing in: Crowd Fighter
  plate: '<path d="M12 3l8 3v6c0 4.5-3.5 7.5-8 9-4.5-1.5-8-4.5-8-9V6z"/><path d="M13 7l-3 5 3 1-2 5"/>', // an armour plate with its weak seam: Plate Reader
  learn: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c2 2 10 2 12 0v-5M21 9v6"/>', // a mortarboard: Learner
  grenade: '<rect x="8" y="9" width="8" height="11" rx="1.5"/><path d="M10 9V6h4v3M14 6l3-2M9 13h6M9 16h6"/>', // a canister with its pin: Grenadier (2026-12-11)
  siren: '<path d="M7 18v-6a5 5 0 0 1 10 0v6M5 18h14v3H5zM12 3v2M4.5 6l1.4 1.4M19.5 6l-1.4 1.4"/>',
  // The tab bar (2026-11-19): shown on their own in the narrow side rail of a phone on its side (styles.css `.nav__ico`).
  n_today: '<path d="M4 5h7v6H4zM13 5h7v3h-7zM13 10h7v9h-7zM4 13h7v6H4z"/>', // four panels: the dashboard
  n_mail: '<path d="M4 13l2-7h12l2 7v6H4zM4 13h5l1 2h4l1-2h5"/>', // an inbox tray
  n_city: '<path d="M3 20h18M5 20V9h4.500v11M9.500 20V4h5v16M14.500 20v-8H19v8"/>', // a skyline
  n_tong: '<path d="M6 21V4M6 5h11l-2 4 2 4H6"/>', // a flag
  n_crew: '<circle cx="9" cy="8" r="3"/><path d="M3 20c.6-3.4 3-5 6-5s5.400 1.600 6 5"/><circle cx="17" cy="9" r="2.400"/><path d="M16 14.500c2.600 0 4.400 1.400 5 4.500"/>', // two people
  n_jobs: '<rect x="3" y="8" width="18" height="12" rx="1"/><path d="M9 8V5h6v3M3 13h18"/>', // a briefcase
  n_save: '<path d="M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6"/>', // a disk
  battery: '<rect x="3" y="8" width="16" height="9" rx="1"/><path d="M21 11v3M6 11v3"/>', // burned out: nearly empty
};

const svg = (key, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><g ${stroke}>${PATHS[key] ?? ''}</g></svg>`;

/** An item's icon alone (data/gear.js type; implants share one), beside its name. */
export const gearGlyph = (type, slot) => svg(PATHS[type] ? type : slot === 'implant' ? 'implant' : 'tech');

/** A trait's icon (data/traits.js and data/earnedTraits.js `icon`), beside its name. */
export const traitGlyph = (key) => svg(PATHS[key] ? key : 'star');

/** A tab's icon (id: inbox, city, tong, crew, jobs or settings), drawn larger than the others for the tab rail. */
const NAV = { inbox: 'n_today', mail: 'n_mail', city: 'n_city', tong: 'n_tong', crew: 'n_crew', jobs: 'n_jobs', settings: 'n_save' };
export const navGlyph = (id) => svg(NAV[id] ?? 'star').replace('width="16" height="16"', 'width="24" height="24"');

/** A stat's icon alone, to sit right before its word (the word carries the meaning). */
export const statGlyph = (stat) => svg(stat);

/** A stat's icon followed by its name: "[wheel] Piloting". */
export const statIcon = (stat) => `<span class="iconword">${svg(stat)}${statLabel(stat)}</span>`;

/** A stat's icon, name and value: "[chip] Tech 11". */
export const statValue = (stat, value) => `<span class="iconword">${svg(stat)}${statLabel(stat)} ${value}</span>`;

/**
 * How many people: one figure and the number ("[figure] 4"), the same width whatever the
 * size (owner's feedback, 2026-10-28: a figure per person didn't scale to four and up).
 * words: what a screen reader hears.
 */
export const crewIcons = (n, words = `up to ${n} ${n === 1 ? 'person' : 'people'}`) => `<span class="iconcrew" role="img" aria-label="${words}">${svg('person')}<span aria-hidden="true">${n}</span></span>`;
