// The rooms of the Nines' maze (2026-12-29, drafts/PLAN-the-nines.md step 2; core/ninesMaze.js deals them, ui/ninesMaze.js draws them).
//
// The order matters: a room's pictures are numbered by its place in this list (`back3`, `floor3`, `sign3` in ui/art/nines/). `sign`: how tall its
// sign hangs; `solid`: a wall with nothing behind it; `who`: where its people stand, [x, 1 facing right or -1 facing left].
export const BAYS = [
  { id: 'noodles', name: 'Noodle kitchen', sign: 74, who: [[190, -1], [330, -1]] },
  { id: 'dentist', name: 'Dentist', sign: 122, who: [[300, -1]] },
  { id: 'wall', name: 'Meters', sign: 122, solid: true },
  { id: 'mahjong', name: 'Mahjong', sign: 122, who: [[112, 1], [330, -1], [248, -1]] },
  { id: 'fishballs', name: 'Fish-ball maker', sign: 122, who: [[140, 1], [262, 1]] },
  { id: 'shrine', name: 'Corner shrine', sign: 74, who: [[118, 1]] },
  { id: 'tailor', name: 'Tailor', sign: 122, who: [[160, 1]] },
  { id: 'home', name: 'Family flat', sign: 122, who: [[300, -1]] },
  { id: 'barber', name: 'Barber', sign: 122, who: [[262, -1], [196, -1]] },
  { id: 'clinic', name: 'Cellar clinic', sign: 122, who: [[330, -1]] },
  { id: 'pipes', name: 'Water pipes', sign: 74, solid: true },
  { id: 'herbs', name: 'Herbalist', sign: 122, who: [[250, -1]] },
  { id: 'roast', name: 'Roast shop', sign: 122, who: [[214, 1]] },
  { id: 'tea', name: 'Tea house', sign: 74, who: [[112, 1], [334, -1]] },
  { id: 'store', name: 'Corner store', sign: 122, who: [[250, -1]] },
  { id: 'laundry', name: 'Laundry', sign: 122, who: [[340, -1]] },
  { id: 'metal', name: 'Metal shop', sign: 122, who: [[140, 1]] },
  { id: 'repair', name: 'Repair bench', sign: 122, who: [[130, 1]] },
  { id: 'toys', name: 'Toy factory', sign: 122, who: [[126, 1], [330, -1]] },
  { id: 'printer', name: 'Print shop', sign: 122, who: [[322, -1]] },
  { id: 'chrome', name: 'Chrome fitter', sign: 122, who: [[330, -1], [186, 1]] },
  { id: 'bunks', name: 'Bed spaces', sign: 122, who: [[356, -1]] },
  { id: 'school', name: 'Night school', sign: 122, who: [[326, -1], [118, 1], [200, 1]] },
  { id: 'song', name: 'Song parlour', sign: 122, who: [[226, 1], [330, -1]] },
  { id: 'gran', name: 'Grandma’s kitchen', sign: 122, who: [[176, 1]] },
  { id: 'servers', name: 'Server room', sign: 122, who: [[300, -1]] },
  { id: 'tanks', name: 'Fish tanks', sign: 122, who: [[334, -1]] },
  { id: 'gym', name: 'Boxing gym', sign: 122, who: [[176, 1], [336, -1]] },
  { id: 'arcade', name: 'A hidden arcade', sign: 122, who: [[118, 1], [234, 1]] },
  { id: 'birds', name: 'A songbird room', sign: 122, who: [[214, -1]] },
  { id: 'gold', name: 'A gold dealer’s shop', sign: 122, who: [[220, -1]] },
  { id: 'cross', name: 'Crossing', sign: 74, solid: true },
];

/** What each part of the block has in it. A part's rooms all come round once before any comes twice; one named twice is twice as likely. */
export const DECKS = {
  market: ['noodles', 'fishballs', 'barber', 'herbs', 'roast', 'tea', 'store', 'laundry', 'wall'],
  works: ['dentist', 'tailor', 'metal', 'repair', 'toys', 'printer', 'chrome', 'barber', 'wall', 'laundry', 'store'],
  flats: ['home', 'mahjong', 'shrine', 'bunks', 'school', 'song', 'gran', 'tea', 'wall', 'herbs', 'home', 'mahjong'],
  cellar: ['clinic', 'pipes', 'servers', 'tanks', 'gym', 'wall', 'fishballs', 'pipes', 'repair', 'metal', 'tanks'],
};
/** Now and then a maze has one of these on the way, and most have none. */
export const RARE = ['arcade', 'birds', 'gold'];

/** Where they are, as the screen says it. */
export const MAZE_PLACES = { lane: 'The way in', market: 'The market', cellar: 'The cellars', works: 'The workshops', flats: 'The flats', up: 'The stairs up', down: 'The stairs down', yard: 'The yard', lift: 'The goods lift', roof: 'The roofs', dead: 'A dead end' };
/** The turnings at a crossing, by where they lead. */
export const TURNS = { on: 'Straight on', market: 'Down to the market', cellar: 'Down to the cellars', works: { up: 'Up to the workshops', down: 'Down to the workshops' }, flats: 'Up to the flats' };
