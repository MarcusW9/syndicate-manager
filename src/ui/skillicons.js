// Skill pictures (2026-11-19): one drawn badge per move, payload and specialisation, for the skills list on a runner's page
// (drafts/PROPOSAL-runner-shaping.md step 3). Drawn in the portraits' hand (ART.md, "Lighting recipe"): flat colour shapes, no
// outlines, one hard shadow plane on the left and a lit rim on the right, the family colour falling from the right edge of a
// #0d1016 plate. The plate has the faces' cut corner and a glowing rim in the family colour (the neon frame the owner picked,
// "E1", over the other styles in docs/screenshots/2026-11-19-skill-badges). Inline SVG in code, no image files.
// Decorative only: the skill's name always sits beside it (ART.md rule 1), so the badge is aria-hidden.
//
// Colour is the family, so a list reads at a glance: moves cyan, specialisations sodium gold, and each payload the colour of the
// status it puts on (the stage's rings: infected green, burning orange, marked red, exposed yellow, shaken violet, pinned ice blue; data/builds.js,
// ui/styles.css `.fs-status--*`). A skill the runner cannot have yet is drawn grey by CSS (`.skillbadge--locked`), never here.

export const SKILL_COLOURS = {
  move: '#3de8d8', spec: '#f0bd3f', passive: '#e6ecf5', // passives a pale white: always on, no status of their own
  infected: '#8dff6a', burning: '#ff8a3d', marked: '#ff4d5e', exposed: '#ffd84d', shaken: '#b48cff', pinned: '#6ec8ff',
  shock: '#7fd8ff', // Surge Rounds (2026-12-06, as Short Circuit): the stage's shock blue
  chilled: '#c4ecff', // Ice Rounds (2026-12-11): the stage's frost, paler than the pin's ice blue
};

/** Each skill's colour family: a key of SKILL_COLOURS. */
export const SKILL_KIND = {
  slug: 'move', knockedBack: 'move', bothBarrels: 'move', // the shotgun's (2026-12-17)
  ricochet: 'move', counter: 'move', throughAndThrough: 'move', pinningShot: 'move', overcharge: 'move', surgeArrow: 'pinned', cytotoxic: 'infected', contagion: 'infected', incendiary: 'burning', spotter: 'marked', breacher: 'exposed', rout: 'shaken', shortcircuit: 'shock', iceRounds: 'chilled', frostGrenade: 'chilled', fragGrenade: 'move', jumpStart: 'shock',
  cashIn: 'marked', cashInMove: 'move', rend: 'move', corrosive: 'exposed', secondWind: 'move', chainReaction: 'burning', // combo batch 1 (2026-12-12, drafts): colours by what each reads
  payback: 'move', gotYou: 'move', stareDown: 'pinned', // batch 2 (2026-12-24)
  overHere: 'passive', // always on (2026-12-22)
  marksman: 'spec', droneJockey: 'spec', stringer: 'spec', duelist: 'spec', lookout: 'spec', sapper: 'spec', firestarter: 'spec',
};

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const NAVY = '#1b2340', INK = '#0d1016';

function artD(id) {
  const c = SKILL_COLOURS[SKILL_KIND[id]];
  const sh = mix(c, NAVY, .55), base = c, rim = mix(c, '#ffffff', .45);
  const steel = '#8c9bb2', steelSh = mix(steel, NAVY, .6), steelRim = mix(steel, c, .55), steelMid = mix(steel, NAVY, .3);
  const g = (n, a, b, d) => `<linearGradient id="${n}-${id}" gradientUnits="userSpaceOnUse" x1="6" y1="0" x2="42" y2="0"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset=".82" stop-color="${b}"/><stop offset=".82" stop-color="${d}"/><stop offset="1" stop-color="${d}"/></linearGradient>`;
  const defs = g('c', sh, base, rim) + g('m', steelSh, steelMid, steelRim) + g('k', mix(INK, c, .1), mix(INK, c, .2), mix(INK, c, .45)) +
    `<linearGradient id="bg-${id}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${INK}"/><stop offset=".35" stop-color="${INK}"/><stop offset="1" stop-color="${c}" stop-opacity=".30"/></linearGradient>`;
  const C = `url(#c-${id})`, M = `url(#m-${id})`, K = `url(#k-${id})`;
  const A = {
    ricochet: `<path d="M8 38 19 17l10 19 9-15" fill="none" stroke="${C}" stroke-width="3.600" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="19" cy="17" r="5.200" fill="${M}"/><circle cx="29" cy="36" r="5.200" fill="${M}"/><circle cx="38" cy="21" r="5.200" fill="${M}"/>
      <circle cx="19" cy="17" r="2.200" fill="${C}"/><circle cx="29" cy="36" r="2.200" fill="${C}"/><circle cx="38" cy="21" r="2.200" fill="${C}"/>`,
    // Counter, "Sidestep" (owner's pick, 2026-12-08; docs/mockups/2026-12-07-ability-art/): the runner leans out of the way, where they
    // stood a dashed outline with the round going through it, and a knuckle burst landing on the right.
    counter: `<circle cx="16" cy="13" r="5" fill="none" stroke="${M}" stroke-width="1.600" stroke-dasharray="2.400 2"/><path d="M16 19v13l-4 10M16 32l4 10" fill="none" stroke="${M}" stroke-width="1.600" stroke-dasharray="2.400 2" stroke-linecap="round"/>
      <path d="M2 24H34" stroke="${rim}" stroke-width="1.600" stroke-dasharray="3 2.400" stroke-linecap="round" opacity=".8"/>
      <circle cx="30" cy="12" r="5.200" fill="${C}"/><path d="M28 18l4 12-3 12M32 30l6 11M29 22l9 2" fill="none" stroke="${C}" stroke-width="4.200" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M42.0,18.0L43.2,21.9L47.2,21.0L44.4,24.0L47.2,27.0L43.2,26.1L42.0,30.0L40.8,26.1L36.8,27.0L39.6,24.0L36.8,21.0L40.8,21.9Z" fill="${rim}"/>`,
    // The bow's (2026-12-06): an arrow through one body and into the next; an arrow standing in a plate; a shock head with its spark.
    throughAndThrough: `<circle cx="17" cy="27" r="7.500" fill="${M}"/><circle cx="33" cy="21" r="7.500" fill="${M}"/>
      <path d="M4 32 42 17" stroke="${C}" stroke-width="3" stroke-linecap="round"/><path d="M44 16l-8 .500 2.600 6z" fill="${rim}"/>
      <path d="M4 32l-1-5 4 3.600M4 32l1.500 4.600-4.400-1.800" stroke="${C}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
    // The Liner's Overcharge (2026-12-10): a blaster's emitter at the left, a fat beam out of it with a white core, a burst where it lands,
    // and three vent lines rising off the emitter.
    overcharge: `<path d="M4 20h10v10H4z" fill="${M}"/><path d="M4 20h10v1.600H4z" fill="${steelRim}"/>
      <path d="M14 22h24v6H14z" fill="${C}"/><path d="M14 24.200h24v1.600H14z" fill="${rim}"/>
      <path d="M42.0,15.0L43.4,21.0L48.0,19.6L44.8,25.0L48.0,30.4L43.4,29.0L42.0,35.0L40.6,29.0L36.0,30.4L39.2,25.0L36.0,19.6L40.6,21.0Z" fill="${rim}"/>
      <path d="M6 16q2-3 0-6M10 16q2-3 0-6" stroke="${rim}" stroke-width="1.600" fill="none" stroke-linecap="round" opacity=".7"/>`,
    // The shotgun's (2026-12-17): Slug, a heavy round through a split plate; Knocked Back, a blast knocking a body off its cover badge;
    // Both Barrels, two barrels side by side, a burst from each.
    slug: `<path d="M3 21h9v8H3z" fill="${rim}"/><path d="M12 20h14a4 5 0 0 1 0 10H12z" fill="${C}"/>
      <path d="M38 8a17 17 0 0 1 0 12M38 30a17 17 0 0 1 0 12" stroke="${M}" stroke-width="3.400" fill="none" stroke-linecap="round"/>
      <path d="M30 25H46" stroke="${rim}" stroke-width="2" stroke-dasharray="3 2" stroke-linecap="round"/>`,
    knockedBack: `<path d="M8 10l9 3.500v7c0 5-4 8-9 10-5-2-9-5-9-10v-7z" transform="translate(6 4)" fill="none" stroke="${M}" stroke-width="2.200"/>
      <circle cx="33" cy="20" r="6.500" fill="${C}"/><path d="M24 20h-6M25 14l-5-3M25 26l-5 3" stroke="${rim}" stroke-width="2" stroke-linecap="round"/>
      <path d="M26 38l7 5 7-5" stroke="${rim}" stroke-width="2.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    bothBarrels: `<path d="M4 16h28v6H4zM4 26h28v6H4z" fill="${M}"/><path d="M4 16h28v1.600H4zM4 26h28v1.600H4z" fill="${steelRim}"/>
      <path d="M38.0,13.0L39.0,17.0L43.0,16.0L40.4,19.0L43.0,22.0L39.0,21.0L38.0,25.0L37.0,21.0L33.0,22.0L35.6,19.0L33.0,16.0L37.0,17.0Z" fill="${C}"/>
      <path d="M41.0,23.0L42.0,27.0L46.0,26.0L43.4,29.0L46.0,32.0L42.0,31.0L41.0,35.0L40.0,31.0L36.0,32.0L38.6,29.0L36.0,26.0L40.0,27.0Z" fill="${rim}"/>`,
    pinningShot: `<path d="M6 38h36v5H6z" fill="${M}"/><path d="M6 38h36v1.600H6z" fill="${steelRim}"/>
      <path d="M13 9l14 29" stroke="${C}" stroke-width="3.200" stroke-linecap="round"/><path d="M25 34l4.500 8 .800-9.200z" fill="${rim}"/>
      <path d="M13 9l-5.500 1.600M13 9l1.500-5.500M16 15l-5.500 1.600M16 15l1.500-5.500" stroke="${C}" stroke-width="2" stroke-linecap="round"/>
      <path d="M33 30l5-3M34 36h6" stroke="${rim}" stroke-width="2" stroke-linecap="round" opacity=".7"/>`,
    surgeArrow: `<path d="M5 30 25 22" stroke="${M}" stroke-width="3" stroke-linecap="round"/><path d="M24 17l9 3-7 8z" fill="${C}"/>
      <path d="M33 8l-6 12h6l-5 12 12-15h-6l5-9z" fill="${C}"/><path d="M33 8l5 0-5 9h6l-3 4 6-4h-6l5-9z" fill="${rim}" opacity=".55"/>
      <circle cx="12" cy="38" r="2" fill="${rim}"/><circle cx="20" cy="41" r="1.400" fill="${rim}" opacity=".7"/>`,
    cytotoxic: `<path d="M24 6c6 8 11 13 11 19a11 11 0 0 1-22 0c0-6 5-11 11-19z" fill="${C}"/><path d="M24 6c6 8 11 13 11 19a11 11 0 0 1-5 9.200c3-7 .500-16-6-28.200z" fill="${rim}" opacity=".55"/>
      <circle cx="21" cy="27" r="3.600" fill="${K}"/><circle cx="27.500" cy="31" r="2" fill="${K}"/><path d="M14 41h20v3H14z" fill="${C}" opacity=".7"/>`,
    contagion: `<path d="M16 8c4 6 8 10 8 14.500a8 8 0 0 1-16 0C8 18 12 14 16 8z" fill="${C}"/><path d="M16 8c4 6 8 10 8 14.500a8 8 0 0 1-3.500 6.600C22.500 22 21 15 16 8z" fill="${rim}" opacity=".55"/>
      <circle cx="31" cy="21" r="5.500" fill="${C}"/><circle cx="38" cy="35" r="4" fill="${C}"/><circle cx="24" cy="38" r="2.800" fill="${C}" opacity=".75"/>
      <path d="M22 12c6-4 12-2 15 4" fill="none" stroke="${rim}" stroke-width="2.400" stroke-linecap="round"/>`,
    incendiary: `<path d="M24 5c1.500 7 10 10 10 20a10 10 0 0 1-20 0c0-5 2.500-7.500 4.500-10 .500 3 2 4.500 3.500 5C22 17 22.500 11 24 5z" fill="${C}"/>
      <path d="M24 5c1.500 7 10 10 10 20a10 10 0 0 1-4.500 8.300C33 24 28 14 24 5z" fill="${rim}" opacity=".5"/>
      <path d="M24 24c4 3 4.500 8 0 11.500-4.500-3.500-4-8.500 0-11.500z" fill="#ffe07a"/>
      <rect x="18" y="39" width="12" height="5" rx="1.200" fill="${M}"/><path d="M20 39v-2.500h8V39z" fill="#d6a050"/>`,
    // Ice Rounds (2026-12-11): a six-armed frost crystal over a round's casing, as Incendiary's flame sits over its round.
    iceRounds: `<g stroke="${C}" stroke-width="3" stroke-linecap="round"><path d="M24 5v30M11 12.500l26 15M37 12.500l-26 15"/></g>
      <g stroke="${rim}" stroke-width="1.800" stroke-linecap="round" fill="none"><path d="M20 8l4 4 4-4M20 32l4-4 4 4M12 18l5.500-.500-1.500-5.300M36 22l-5.500.500 1.500 5.300M36 18l-5.500-.500 1.500-5.300M12 22l5.500.500-1.500 5.300"/></g>
      <circle cx="24" cy="20" r="3" fill="${rim}"/>
      <rect x="18" y="39" width="12" height="5" rx="1.200" fill="${M}"/><path d="M20 39v-2.500h8V39z" fill="#9fc9df"/>`,
    // The Frost Grenade (2026-12-11): a canister with its pin, a cloud billowing off it.
    frostGrenade: `<circle cx="29" cy="15" r="8" fill="${rim}" opacity=".45"/><circle cx="37" cy="21" r="6" fill="${rim}" opacity=".35"/><circle cx="21" cy="11" r="5.500" fill="${C}" opacity=".5"/>
      <rect x="10" y="20" width="15" height="22" rx="3" fill="${M}"/><path d="M10 26h15M10 36h15" stroke="${C}" stroke-width="2"/>
      <rect x="13" y="15.500" width="9" height="5" rx="1" fill="${C}"/><circle cx="27" cy="17" r="2.600" fill="none" stroke="${rim}" stroke-width="1.600"/>`,
    // Jump Start (2026-12-12): a fallen figure's chest with a lightning arc striking into it, a heartbeat spike beside.
    jumpStart: `<path d="M27 4 16 20h8l-5 13 14-17h-8z" fill="${C}"/><path d="M27 4l-6 12h-4z" fill="${rim}" opacity=".6"/>
      <path d="M5 38h9l3-6 4 10 3-7 2 3h17" fill="none" stroke="${rim}" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/>`,
    // The Frag Grenade (2026-12-11): a segmented frag body with its lever and ring, a burst of shrapnel lines off its top corner.
    fragGrenade: `<g stroke="${rim}" stroke-width="2" stroke-linecap="round"><path d="M33 6l3-4M38 11l5-2M37 17l5 1M29 5l-1-4"/></g>
      <ellipse cx="22" cy="29" rx="11" ry="13" fill="${M}"/><path d="M11.500 26h21M11.500 32h21M22 16v26" stroke="${C}" stroke-width="1.600" opacity=".7"/>
      <rect x="17" y="11" width="10" height="6" rx="1" fill="${C}"/><path d="M27 12l6 7" stroke="${C}" stroke-width="2.400" stroke-linecap="round"/><circle cx="31" cy="9" r="3" fill="none" stroke="${rim}" stroke-width="1.600"/>`,
    shortcircuit: `<path d="M27 4 12 27h10l-4 17 18-25H26z" fill="${C}"/><path d="M27 4 22 21h-4z" fill="${rim}" opacity=".6"/>
      <path d="M8 14l5 3M40 30l-5-2M38 12l-4 4" stroke="${rim}" stroke-width="2.200" stroke-linecap="round"/>`,
    spotter: `<path d="M5 24c4.500-8 11-12 19-12s14.500 4 19 12c-4.500 8-11 12-19 12S9.500 32 5 24z" fill="${M}"/>
      <circle cx="24" cy="24" r="9" fill="${C}"/><circle cx="24" cy="24" r="4.200" fill="${INK}"/><circle cx="27" cy="21" r="1.600" fill="${rim}"/>
      <path d="M24 3v6M24 39v6M3 24h4M41 24h4" stroke="${rim}" stroke-width="2.400" stroke-linecap="round"/>`,
    breacher: `<path d="M24 5l15 5.500V23c0 9.500-6.500 16-15 20-8.500-4-15-10.500-15-20V10.500z" fill="${M}"/>
      <path d="M24 5l15 5.500V23c0 9.500-6.500 16-15 20z" fill="${steelRim}" opacity=".35"/>
      <path d="M26 9l-8 14 8 3-6 14 14-18-8-3z" fill="${C}"/><path d="M26 9l-3 5.500 4 .700z" fill="${rim}"/>`,
    rout: `<circle cx="22" cy="16" r="7" fill="${C}"/><path d="M9 41c.700-10 6-15 13-15s12.300 5 13 15z" fill="${C}"/>
      <path d="M22 9a7 7 0 0 1 0 14c3-4 3-10 0-14z" fill="${rim}" opacity=".5"/><path d="M22 26c7 0 12.300 5 13 15h-5c-.500-8-3-12.500-8-15z" fill="${rim}" opacity=".4"/>
      <path d="M8 14c-2.500 3-2.500 7 0 10M4 11.500c-4 4.500-4 11 0 15.500" fill="none" stroke="${base}" stroke-width="2.200" stroke-linecap="round" opacity=".7"/>
      <path d="M33 27l10 4.500-10 4.500 2.400-4.500z" fill="${rim}"/>`,
    marksman: `<circle cx="24" cy="24" r="14" fill="none" stroke="${C}" stroke-width="4.200"/><circle cx="24" cy="24" r="6" fill="${K}"/><circle cx="24" cy="24" r="3" fill="${rim}"/>
      <path d="M24 4v10M24 34v10M4 24h10M34 24h10" stroke="${C}" stroke-width="3.200" stroke-linecap="round"/>`,
    // The Stringer (2026-12-07): a drawn bow side on, its string lit and pulled back to the nock, the arrow laid on it.
    stringer: `<path d="M17 6c13 6 13 30 0 36" fill="none" stroke="${M}" stroke-width="3.600" stroke-linecap="round"/>
      <path d="M17 6 8 24l9 18" fill="none" stroke="${C}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M8 24h34" stroke="${C}" stroke-width="2.800" stroke-linecap="round"/><path d="M44 24l-7-3.600v7.200z" fill="${rim}"/>
      <path d="M8 24l-3.600-3.400M8 24l-3.600 3.400M12 24l-3.600-3.400M12 24l-3.600 3.400" stroke="${C}" stroke-width="1.800" stroke-linecap="round"/>`,
    // The Duelist (2026-12-10): two blades of a fight pointed at each other, a spark where they meet: one on one.
    overHere: `<circle cx="30" cy="14" r="6" fill="${C}"/><path d="M19 42c0-12 3-19 11-19s11 7 11 19z" fill="${C}"/><path d="M22 27 13 9" stroke="${C}" stroke-width="5" stroke-linecap="round"/><path d="M3 20h9M3 28h11M3 36h9" stroke="${M}" stroke-width="2.400" stroke-linecap="round"/><path d="M10 17l5 3-5 3zM12 25l5 3-5 3zM10 33l5 3-5 3z" fill="${M}"/>`,
    duelist: `<path d="M3 13l18 11-18 11 5-11z" fill="${C}"/><path d="M45 13L27 24l18 11-5-11z" fill="${M}"/>
      <path d="M24 15l2.600 9-2.600 9-2.600-9z" fill="${rim}"/><path d="M24 9v3M24 36v3M17 11l1.600 2.600M31 11l-1.600 2.600" stroke="${rim}" stroke-width="1.800" stroke-linecap="round"/>`,
    // The Lookout (2026-12-10): an eye over the yard with calls going out from it: sees it coming.
    lookout: `<path d="M4 28c6-9 13-13 20-13s14 4 20 13c-6 9-13 13-20 13S10 37 4 28z" fill="${M}"/><circle cx="24" cy="28" r="7.500" fill="${C}"/>
      <circle cx="24" cy="28" r="3.200" fill="${K}"/><path d="M24 4v6M13 7l3.200 5M35 7l-3.200 5" stroke="${rim}" stroke-width="2.400" stroke-linecap="round"/>`,
    // The Sapper (2026-12-11): a charge block with its det cord running off to a spark, a blast fanning out behind it: opens the fight.
    sapper: `<path d="M24 6l4 9 9-5-3 10 10 2-9 6 5 9-10-3-3 10-4-9-8 6 1-10-10-2 9-5-5-8 10 2z" fill="${rim}" opacity=".35"/>
      <rect x="8" y="24" width="22" height="15" rx="1.600" fill="${M}"/><rect x="8" y="24" width="22" height="2.400" fill="${steelRim}"/>
      <rect x="12" y="29" width="14" height="5" fill="${C}"/><path d="M30 31c5 0 6-6 10-7" fill="none" stroke="${C}" stroke-width="2" stroke-linecap="round"/>
      <path d="M42.0,19.0L43.0,22.0L46.0,23.0L43.0,24.0L42.0,27.0L41.0,24.0L38.0,23.0L41.0,22.0Z" fill="${rim}"/>`,
    // The Firestarter (2026-12-11): a flame standing over a fallen shape, with two figures beside it turning away: the fire, and what it does to the rest.
    firestarter: `<path d="M24 4c1.500 6 9 9 9 17.500a9 9 0 0 1-18 0c0-4.500 2.200-6.500 4-8.800.500 2.600 1.800 4 3.200 4.400C21.500 13 22.500 9 24 4z" fill="${C}"/>
      <path d="M24 4c1.500 6 9 9 9 17.500a9 9 0 0 1-4 7.500C31 21 27.500 12.500 24 4z" fill="${rim}" opacity=".5"/>
      <path d="M24 20c3.500 2.600 4 7 0 10-4-3-3.500-7.400 0-10z" fill="#ffe07a"/><rect x="13" y="34" width="22" height="5" rx="2.500" fill="${M}"/>
      <circle cx="6" cy="31" r="3" fill="${M}"/><path d="M3 44c.500-6 2-9 3-9s3 3 4 9z" fill="${M}"/><circle cx="42" cy="31" r="3" fill="${M}"/><path d="M38 44c1-6 3-9 4-9s2.500 3 3 9z" fill="${M}"/>
      <path d="M10 27l-3-2M38 27l3-2" stroke="${rim}" stroke-width="1.600" stroke-linecap="round"/>`,
    // Combo batch 1 (drawn 2026-12-24; blank until then). Spike, a spike driven down into a body with sparks of its troubles round it; Corrosive
    // Rounds, a drip eating a hole in a plate; Adrenaline Rush, a pulse line with an arrow coming back round; Chain Reaction, a burst reaching two more.
    rend: `<path d="M19 3h10l-5 24z" fill="${C}"/><path d="M24 3h5l-5 24z" fill="${rim}" opacity=".6"/><ellipse cx="24" cy="35" rx="15" ry="8" fill="${M}"/><path d="M24 27l3 6-3 7-3-7z" fill="${K}"/>
      <circle cx="9" cy="20" r="2.600" fill="${rim}"/><circle cx="39" cy="20" r="2.600" fill="${rim}"/><circle cx="12" cy="11" r="1.800" fill="${C}"/><circle cx="36" cy="11" r="1.800" fill="${C}"/>`,
    corrosive: `<path d="M6 24h36v17H6z" fill="${M}"/><path d="M6 24h36v2H6z" fill="${steelRim}"/><path d="M14 24h20c0 5-3 5-3 9s-4 5-5 2-4 1-5-3-7-3-7-8z" fill="${K}"/>
      <path d="M24 3c4 6 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7 7-13z" fill="${C}"/><path d="M24 3c4 6 7 9 7 13a7 7 0 0 1-3 5.800C29 16 27 9 24 3z" fill="${rim}" opacity=".6"/>
      <path d="M14 24h20" stroke="${C}" stroke-width="2.400" stroke-linecap="round"/><circle cx="20" cy="38" r="1.600" fill="${C}"/><circle cx="29" cy="40" r="1.200" fill="${C}"/>`,
    secondWind: `<path d="M9 19a16 16 0 0 1 29-3M39 29a16 16 0 0 1-29 3" fill="none" stroke="${M}" stroke-width="3.400" stroke-linecap="round"/><path d="M41 8v11H30z" fill="${rim}"/><path d="M7 40V29h11z" fill="${rim}"/>
      <path d="M12 24h6l3-7 5 14 3-7h7" fill="none" stroke="${C}" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/>`,
    chainReaction: `<path d="M20 8l3.600 8.400L32 13l-3.400 8.400L37 25l-8.400 3.600L32 37l-8.400-3.400L20 42l-3.600-8.400L8 37l3.400-8.400L3 25l8.400-3.600L8 13l8.400 3.400z" fill="${C}"/><circle cx="20" cy="25" r="5" fill="#ffe07a"/>
      <path d="M33 18l5-5M34 32l5 4" stroke="${rim}" stroke-width="2.200" stroke-linecap="round"/><circle cx="42" cy="10" r="4.500" fill="${M}"/><circle cx="43" cy="39" r="4.500" fill="${M}"/>`,
    // Batch 2 (2026-12-24). Payback, a shot coming in and one going straight back; I've Got You, a shield with a shot leaving from behind it;
    // Stare Down, an eye over a body held in place.
    payback: `<path d="M42 14H16" stroke="${M}" stroke-width="3.600" stroke-linecap="round" stroke-dasharray="6 4"/><path d="M18 7L7 14l11 7z" fill="${M}"/>
      <path d="M6 33h24" stroke="${C}" stroke-width="5" stroke-linecap="round"/><path d="M29 23l15 10-15 10z" fill="${C}"/><path d="M29 23l15 10H29z" fill="${rim}" opacity=".6"/>`,
    gotYou: `<path d="M19 5l14 5v12c0 10-6 17-14 21C11 39 5 32 5 22V10z" fill="${M}"/><path d="M19 5l14 5v12c0 10-6 17-14 21z" fill="${steelRim}" opacity=".45"/><circle cx="19" cy="18" r="4.600" fill="${K}"/><path d="M11 32c1-6 4-8 8-8s7 2 8 8z" fill="${K}"/>
      <path d="M26 25h12" stroke="${C}" stroke-width="4" stroke-linecap="round"/><path d="M36 18l10 7-10 7z" fill="${C}"/>`,
    stareDown: `<path d="M4 16C10 7 17 4 24 4s14 3 20 12c-6 9-13 12-20 12S10 25 4 16z" fill="${M}"/><circle cx="24" cy="16" r="8" fill="${C}"/><circle cx="24" cy="16" r="3.400" fill="${K}"/><circle cx="27" cy="13" r="1.600" fill="${rim}"/>
      <path d="M24 31v7M12 41h24" stroke="${C}" stroke-width="3.200" stroke-linecap="round"/><path d="M15 34l3 4M33 34l-3 4" stroke="${rim}" stroke-width="2" stroke-linecap="round"/>`,
    droneJockey: `<path d="M13 13l22 22M35 13L13 35" stroke="${M}" stroke-width="3.400" stroke-linecap="round"/>
      <circle cx="11" cy="11" r="6.500" fill="${C}" opacity=".85"/><circle cx="37" cy="11" r="6.500" fill="${C}" opacity=".85"/><circle cx="11" cy="37" r="6.500" fill="${C}" opacity=".85"/><circle cx="37" cy="37" r="6.500" fill="${C}" opacity=".85"/>
      <rect x="17.500" y="17.500" width="13" height="13" rx="2.500" fill="${M}"/><rect x="21" y="21" width="6" height="6" rx="1.200" fill="${C}"/>`,
  }[id];
  return { defs, art: A };
}

/**
 * A skill's badge as inline SVG: `id` is a move, payload or specialisation id (data/builds.js, data/specialisations.js); `size` is
 * pixels (48 in the list, 56 in the slots). An unknown id draws an empty plate.
 */
export function skillIcon(id, size = 48) {
  const kind = SKILL_KIND[id];
  if (!kind) return `<svg class="skillbadge" viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true" focusable="false" style="--sk:#8a93a6"><path d="M3 3h33l9 9v33H3z" fill="#0d1016" stroke="var(--sk)" stroke-width="1.6"/></svg>`;
  const { defs, art } = artD(id);
  return `<svg class="skillbadge" viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true" focusable="false" style="--sk:${SKILL_COLOURS[kind]}">`
    + `<defs>${defs}<clipPath id="cp-${id}"><path d="M3 3h33l9 9v33H3z"/></clipPath></defs>`
    + `<g clip-path="url(#cp-${id})"><rect width="48" height="48" fill="url(#bg-${id})"/><g transform="translate(3 3) scale(.875)">${art}</g></g>`
    + `<path d="M3 3h33l9 9v33H3z" fill="none" stroke="var(--sk)" stroke-width="1.6"/></svg>`;
}
