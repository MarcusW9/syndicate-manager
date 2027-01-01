// The rooms of the Lucky Tide (2026-12-30, drafts/PLAN-the-lucky-tide.md; core/luckyTide.js deals them, ui/luckyTide.js draws them): a ferry the 1994
// Great Signal 10 threw onto the Silt's mud, with people living in it.
//
// A room's pictures go by its id (`b-eels`, `s-eels`, `l-eels` in ui/art/tide/). `who`: where its people stand, [x, 1 facing right or -1 facing left, which body].
const room = (id, name, ...who) => ({ id, name, who });
/** What each part of the ship is dealt from: a part's rooms all come round once before any comes twice. `wide`: two bays each, one of each on every ship. */
export const SHIP_ROOMS = {
  hold: [
    room('battery', 'Battery store', [132, 1, 7]), room('eels', 'Eel tanks', [392, -1, 14]), room('pump', 'Pump room', [392, -1, 11]), room('cargo', 'Hammock hold', [218, 1, 19]),
    room('boiler', 'Boiler room', [220, 1, 2]), room('mush', 'Mushroom farm', [392, -1, 6]), room('car', 'A home in an old car', [398, -1, 10]), room('divers', 'Divers’ den', [386, -1, 17]),
    room('metal', 'Metal workshop', [140, 1, 7]), room('servers', 'Server room', [300, -1, 7]), room('gym', 'Boxing gym', [176, 1, 14], [336, -1, 8]), room('fishballs', 'Fish-ball kitchen', [140, 1, 6], [262, 1, 7]),
  ],
  homes: [
    room('noodles', 'Noodle galley', [190, -1, 0], [330, -1, 1]), room('home', 'A family cabin', [300, -1, 10]), room('mahjong', 'Mahjong room', [112, 1, 3], [330, -1, 4], [248, -1, 5]), room('barber', 'Barber', [262, -1, 11], [196, -1, 12]),
    room('school', 'The ship’s school', [326, -1, 12], [118, 1, 5], [200, 1, 9]), room('bunks', 'Bunk room', [356, -1, 14]), room('repair', 'Radio repair', [130, 1, 12]), room('dentist', 'Dentist', [300, -1, 2]), room('tailor', 'Tailor', [160, 1, 9]),
    room('roast', 'Roast meat shop', [214, 1, 1]), room('herbs', 'Herbalist', [250, -1, 9]), room('store', 'Corner store', [250, -1, 3]), room('gran', 'Grandma’s kitchen', [176, 1, 1]), room('toys', 'Toy maker', [126, 1, 0], [330, -1, 2]),
    room('printer', 'Print shop', [322, -1, 4]), room('chrome', 'Implant fitter', [330, -1, 8], [186, 1, 10]), room('shrine', 'Storm memorial shrine', [72, 1, 16]),
  ],
  cabins: [
    room('captain', 'Captain’s cabin', [152, 1, 5]), room('wheel', 'Old wheelhouse', [120, 1, 22]), room('tea', 'Promenade tea house', [112, 1, 5], [334, -1, 13]), room('laundry', 'Laundry', [340, -1, 6]),
    room('song', 'Karaoke cabin', [226, 1, 2], [330, -1, 11]), room('clinic', 'Sick bay', [330, -1, 13]), room('cinema', 'The ship’s cinema', [176, 1, 8], [288, 1, 15]), room('pool', 'The old pool', [36, 1, 21]),
  ],
  rare: [room('arcade', 'A hidden arcade', [118, 1, 11], [234, 1, 3]), room('birds', 'A room of songbirds', [214, -1, 6]), room('gold', 'A gold dealer', [220, -1, 13]), room('purser', 'The purser’s safe', [72, 1, 23])],
  wide: [room('engine', 'The engine room', [80, 1, 12]), room('ball', 'The ballroom', [520, 1, 13], [210, -1, 8], [470, -1, 20])],
};

/** The decks from the bottom, as a sentence says them. */
export const DECK_NAMES = ['the holds', 'the homes deck', 'the cabin deck', 'the promenade'];
/** Where they are, as the screen says it, when they are not in a room. */
export const SHIP_PLACES = { mud: 'The mudflats', boat: 'On the boat', hull: 'The split in the hull', stairs: 'The stairs', deck: 'The open deck', off: 'Off the ship' };
/** The two ways to go: what each is called and what it means. */
export const TIDES = {
  low: { name: 'Low water', what: 'Your crew walks across the mud and climbs into the holds through a split in the hull, with the water rising behind them. Every day they spend wading through the holds tires them more than usual.' },
  high: { name: 'High water', what: 'Most of the holds are flooded, so a boat takes your crew to the homes deck, one deck higher.' },
};

/** What somebody aboard says as the crew comes by, one from the list. Nothing here is a rule.
 *  The last three hint at who pays the Hullcutters: a rumour only (WORLD.md "Who answers"), never stated or proved (owner, 2027-01-01). */
export const SHIP_TALK = [
  'Mind your step. The whole ship leans, so if I drop an orange, next door gets it.',
  'This ferry’s been stuck in the mud since the big storm, and it’s our home now.',
  'Are you the runners? Please don’t let the wreckers take our homes.',
  'The wreckers are up on the open deck at the bow. Be careful up there.',
  'Come back and eat with us when the wreckers are gone. There’s always a pot on.',
  'The wreckers want to cut up our ship for scrap. Where would we all go?',
  'Aether-Harbour’s drones circled our ship just before the Hullcutters turned up.',
  'Scrap doesn’t pay much, so who bought the Hullcutters their new cutting torches?',
  'I can’t say who sent the Hullcutters, but Aether-Harbour wants this mud for its port.',
];

/** The one message that says the ship is there, the day after the Silt's own story is done (core/luckyTide.js shipAsks). */
export const SHIP_MAIL = {
  subject: 'The people on the Lucky Tide need your help',
  body: '“Hundreds of us live on the Lucky Tide, an old ferry stuck in the Silt’s mud. Wreckers have taken over the open deck and want to cut the ship up for scrap while we’re still living in it. The pump people say your runners helped them, so please send some to drive the wreckers off.” You can now choose the Lucky Tide when you plan a journey.',
  button: 'Plan a journey there',
};
