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
    silt: 'The Silt',
  },
  // The same names as they read mid-sentence in job text ("half of the Night Market").
  districtsInText: {
    oldTown: 'Old Town',
    docks: 'the Docks',
    nightMarket: 'the Night Market',
    heights: 'Glass Heights',
    basin: 'the Basin',
    silt: 'the Silt',
  },
  // Places inside a district a journey can go to by name (data/expeditions.js EXPEDITION_PLACES), and as they read mid-sentence.
  places: { nines: 'The Nines', luckyTide: 'The Lucky Tide' },
  placesInText: { nines: 'the Nines', luckyTide: 'the Lucky Tide' },
  // Districts that aren't playable yet.
  lockedDistricts: {
    amberReach: 'The Amber Reach',
    ironPeak: 'Iron Peak',
  },
  currency: '¥', // display symbol only
  defaultTong: 'The Back Room', // our tong's name until the player picks one (core/tongname.js)
  backOffice: "Elders' Table", // the tong's seats for old runners: Scout, Trainer, Medic, Broker (core/backroom.js; owner's name, 2026-12-02; WORLD.md, Tongs)
  // The city pyramid's divisions, bottom to top (drafts/PROPOSAL-city-pyramid.md; owner kept the working names, 2026-12-05;
  // the Stairwells and the Harbour Houses are Claude's, for the owner to keep or change). Ids in data/pyramid.js.
  divisions: {
    backRooms: 'The Back Rooms', stairwells: 'The Stairwells', street: 'The Street',
    districts: 'The Districts', harbour: 'The Harbour Houses', great: 'The Great Houses',
  },
  partner: 'Joss', // the crew's bootleg AI (WORLD.md); they/them
};
