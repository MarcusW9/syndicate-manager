// Placeholder names. Rename here and nowhere else.
export const NAMES = {
  gameTitle: 'Syndicate Manager',
  city: 'Lantern Bay',
  districts: {
    oldTown: 'Old Town',
    docks: 'The Docks',
    nightMarket: 'Night Market',
    heights: 'Glass Heights',
    basin: 'The Basin',
  },
  // The same names as they read mid-sentence in job text ("half of the Night Market").
  districtsInText: {
    oldTown: 'Old Town',
    docks: 'the Docks',
    nightMarket: 'the Night Market',
    heights: 'Glass Heights',
    basin: 'the Basin',
  },
  // Districts that unlock later. Kept apart so recruits' backstories only use open ones.
  lockedDistricts: {
    amberReach: 'The Amber Reach',
    silt: 'The Silt',
    ironPeak: 'Iron Peak',
  },
  currency: '¥', // display symbol only
  defaultTong: 'The Back Room', // our tong's name until the player picks one (core/tongname.js)
  backOffice: "Elders' Table", // the tong's seats for old runners: Scout, Trainer, Medic, Broker (core/backroom.js; owner's name, 2026-12-02; WORLD.md, Tongs)
  partner: 'Joss', // the crew's bootleg AI (WORLD.md); they/them
};
