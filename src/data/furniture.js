// The furniture pack's pieces as data (2026-11-23; moved out of ui/furniture.js 2026-12-09 so core and data never
// import a ui file). Each piece says how big it is, which rooms it belongs in (`rooms`), whether it would stand as
// cover in a fight (`cover`: read by data/places.js for fight geometry) and where it goes in a room. What a room of
// each kind holds is `ROOM_KITS`; core/furnish.js `furnishRoom` places them; ui/furniture.js `FURNITURE_ART` draws
// each piece by id.

/** The rooms a piece can be in. Inside maps name their rooms with these. */
export const ROOMS = ['kitchen', 'dining', 'parlour', 'bar', 'office', 'store', 'bedroom', 'lab', 'clinic', 'server', 'garage', 'workshop', 'bathroom', 'hall', 'shrine', 'alley'];

/**
 * The pack: id → { name, w, h, rooms, cover, sides }. `sides`: where it's put in a room
 * (against a wall: n, s, w, e; or anywhere). Sizes are the usual ones; a piece may be drawn bigger.
 * `max`: at most this many in a room (default 2); `turns`: it may turn to run along a side wall (its drawing
 * follows its box); `flat`: it lies on the floor, under the rest.
 */
export const FURNITURE = {
  // ---- seating and tables ----
  mahjong: { name: 'Auto mahjong table', w: 28, h: 28, rooms: ['parlour'], cover: true, sides: ['any'] },
  booth: { name: 'Diner booth', w: 32, h: 22, rooms: ['dining', 'bar'], cover: true, sides: ['n', 's'] },
  roundTable: { name: 'Café table and stools', w: 22, h: 22, rooms: ['dining', 'bar', 'parlour'], cover: false, sides: ['any'] },
  barCounter: { name: 'Bar with a neon edge', w: 56, h: 12, rooms: ['bar', 'parlour', 'dining'], cover: true, sides: ['n', 's'] },
  stools: { name: 'Bar stools', w: 40, h: 6, rooms: ['bar', 'dining', 'kitchen'], cover: false, sides: ['any'] },
  sofa: { name: 'Patched sofa', w: 30, h: 14, rooms: ['bedroom', 'office', 'hall', 'parlour'], cover: true, sides: ['n', 's', 'w', 'e'] },
  desk: { name: 'Desk and chair', w: 26, h: 18, rooms: ['office', 'bedroom', 'workshop'], cover: true, sides: ['n', 's', 'w', 'e'] },
  // ---- sleeping ----
  bunk: { name: 'Bunk bed', w: 20, h: 34, rooms: ['bedroom', 'hall'], cover: true, sides: ['n', 'w', 'e'] },
  capsule: { name: 'Sleep capsule', w: 20, h: 36, rooms: ['bedroom', 'hall'], cover: true, sides: ['n', 'w', 'e'] },
  mattress: { name: 'Mattress on the floor', w: 18, h: 30, rooms: ['bedroom', 'store', 'hall'], cover: false, sides: ['n', 's', 'w', 'e', 'any'] },
  // ---- tech ----
  serverRack: { name: 'Server rack', w: 12, h: 30, max: 4, rooms: ['server', 'office', 'lab'], cover: true, sides: ['w', 'e', 'n'] },
  terminal: { name: 'Terminal with holo screens', w: 30, h: 16, rooms: ['office', 'server', 'lab', 'workshop'], cover: true, sides: ['n', 's'] },
  deckBench: { name: 'Cyberdeck workbench', w: 34, h: 14, rooms: ['workshop', 'lab', 'bedroom', 'office'], cover: true, sides: ['n', 's'] },
  arcade: { name: 'Arcade cabinet', w: 10, h: 12, rooms: ['parlour', 'bar', 'dining'], cover: true, sides: ['n', 's', 'w', 'e'] },
  pachinko: { name: 'Pachinko row', w: 48, h: 10, rooms: ['parlour', 'bar'], cover: true, sides: ['n', 's'] },
  droneDock: { name: 'Drone charging dock', w: 16, h: 16, rooms: ['workshop', 'garage', 'server', 'lab', 'store'], cover: false, sides: ['any'] },
  tvStack: { name: 'A stack of old screens', w: 16, h: 12, rooms: ['store', 'workshop', 'bedroom', 'alley', 'parlour'], cover: true, sides: ['any'] },
  generator: { name: 'Generator', w: 22, h: 14, max: 1, rooms: ['garage', 'store', 'workshop', 'alley'], cover: true, sides: ['any'] },
  robotArm: { name: 'Robot arm', w: 18, h: 18, rooms: ['workshop', 'lab', 'garage'], cover: false, sides: ['any'] },
  holoTable: { name: 'Holo table', w: 26, h: 18, max: 1, rooms: ['office', 'lab', 'server', 'hall'], cover: true, sides: ['any'] },
  // ---- kitchen ----
  wok: { name: 'Wok station', w: 34, h: 12, rooms: ['kitchen'], cover: true, sides: ['n', 's'] },
  fridge: { name: 'Fridge', w: 12, h: 12, rooms: ['kitchen', 'bar', 'store', 'clinic'], cover: true, sides: ['n', 's', 'w', 'e'] },
  noodleVats: { name: 'Noodle vats', w: 24, h: 10, rooms: ['kitchen'], cover: true, sides: ['n', 's'] },
  sink: { name: 'Sink', w: 14, h: 9, rooms: ['kitchen', 'bathroom', 'clinic'], cover: false, sides: ['n', 's', 'w', 'e'] },
  riceSacks: { name: 'Rice sacks', w: 20, h: 12, rooms: ['kitchen', 'store'], cover: true, sides: ['any'] },
  // ---- storage ----
  crate: { name: 'Crate', w: 16, h: 14, rooms: ['store', 'garage', 'workshop', 'alley', 'kitchen', 'hall'], cover: true, sides: ['any'] },
  hazardCrate: { name: 'Hazard crate', w: 18, h: 14, rooms: ['store', 'garage', 'workshop', 'lab'], cover: true, sides: ['any'] },
  pallet: { name: 'Pallet of boxes', w: 22, h: 18, rooms: ['store', 'garage', 'alley'], cover: true, sides: ['any'] },
  shelving: { name: 'Shelving', w: 40, h: 9, turns: true, rooms: ['store', 'garage', 'workshop', 'kitchen', 'server', 'clinic'], cover: true, sides: ['n', 's', 'w', 'e'] },
  barrels: { name: 'Drums', w: 18, h: 9, rooms: ['store', 'garage', 'alley', 'workshop'], cover: true, sides: ['any'] },
  gunLocker: { name: 'Gun locker', w: 14, h: 8, rooms: ['store', 'hall', 'office', 'garage'], cover: true, sides: ['n', 's', 'w', 'e'] },
  safe: { name: 'Safe', w: 10, h: 10, max: 1, rooms: ['office', 'store', 'bedroom'], cover: true, sides: ['n', 's', 'w', 'e'] },
  // A vault door set in a wall (2026-12-20, Penthouse Heist's study): the round door and its frame, long enough to be full cover.
  vaultDoor: { name: 'Vault door', w: 26, h: 10, max: 1, turns: true, rooms: ['office', 'bedroom'], cover: true, sides: ['n', 's', 'w', 'e'] },
  // ---- the body shop ----
  ripperChair: { name: 'Ripperdoc chair', w: 16, h: 30, max: 1, rooms: ['clinic', 'lab'], cover: false, sides: ['any'] },
  vat: { name: 'Grow vat', w: 14, h: 14, rooms: ['clinic', 'lab'], cover: true, sides: ['any'] },
  limbRack: { name: 'Rack of cyber limbs', w: 30, h: 8, rooms: ['clinic', 'workshop', 'lab'], cover: true, sides: ['n', 's'] },
  ivStand: { name: 'Drip and monitor', w: 8, h: 8, rooms: ['clinic', 'bedroom'], cover: false, sides: ['any'] },
  // ---- the home and the shrine ----
  shrine: { name: 'Shrine', w: 14, h: 8, max: 1, rooms: ['shrine', 'dining', 'parlour', 'hall', 'bedroom', 'kitchen', 'store'], cover: false, sides: ['n', 'w', 'e'] },
  aquarium: { name: 'Fish tank', w: 26, h: 8, max: 1, rooms: ['parlour', 'dining', 'office', 'bar'], cover: true, sides: ['n', 's', 'w', 'e'] },
  plant: { name: 'Potted plant', w: 9, h: 9, rooms: ['office', 'dining', 'parlour', 'bedroom', 'hall', 'bar'], cover: false, sides: ['any'] },
  // A hanging scroll on the wall (2026-12-20, Penthouse Heist: the vault is behind it). Not cover.
  scrollPainting: { name: 'Scroll painting', w: 14, h: 4, max: 1, turns: true, rooms: ['office', 'bedroom', 'parlour', 'hall', 'shrine'], cover: false, sides: ['n', 's', 'w', 'e'] },
  // A penthouse's pieces (2026-12-20): a long dining table with its chairs, and a double bed.
  diningTable: { name: 'Dining table', w: 36, h: 18, max: 1, rooms: ['dining', 'hall'], cover: true, sides: ['any'] },
  bed: { name: 'Double bed', w: 26, h: 30, max: 1, rooms: ['bedroom'], cover: true, sides: ['n', 'w', 'e'] },
  rug: { name: 'Rug', w: 30, h: 20, max: 1, rooms: ['bedroom', 'parlour', 'office', 'hall'], cover: false, sides: ['any'], flat: true },
  washer: { name: 'Washing machines', w: 24, h: 10, rooms: ['bathroom', 'store', 'hall', 'kitchen'], cover: true, sides: ['n', 's', 'w', 'e'] },
  toilet: { name: 'Toilet', w: 8, h: 11, max: 1, rooms: ['bathroom'], cover: false, sides: ['n', 's', 'w', 'e'] },
  karaoke: { name: 'Karaoke screen', w: 28, h: 6, max: 1, rooms: ['bar', 'parlour'], cover: false, sides: ['n'] },
  // ---- the street and alleys ----
  dumpster: { name: 'Dumpster', w: 24, h: 12, rooms: ['alley', 'garage'], cover: true, sides: ['any'] },
  trashBags: { name: 'Rubbish bags', w: 16, h: 10, rooms: ['alley', 'kitchen', 'store'], cover: false, sides: ['any'] },
  acUnit: { name: 'AC unit', w: 12, h: 9, rooms: ['alley'], cover: true, sides: ['n', 's', 'w', 'e'] },
  noodleCart: { name: 'Noodle cart', w: 24, h: 12, max: 1, rooms: ['alley'], cover: true, sides: ['any'] },
  scooter: { name: 'Scooter', w: 18, h: 6, rooms: ['alley', 'garage', 'hall'], cover: false, sides: ['any'] },
  fusebox: { name: 'Fuse box', w: 9, h: 6, rooms: ['alley', 'garage', 'store', 'server', 'hall'], cover: false, sides: ['n', 's', 'w', 'e'] },
  neonSign: { name: 'Neon sign on the wall', w: 22, h: 4, rooms: ['bar', 'parlour', 'alley', 'dining', 'hall'], cover: false, sides: ['n', 's'] },
};

/**
 * What a room of each kind holds: `must` pieces first, then `may` picks up to a count that grows with
 * the room's size. Ids from FURNITURE. A room kind not here gets crates and shelving.
 */
export const ROOM_KITS = {
  kitchen: { must: ['wok', 'fridge'], may: ['noodleVats', 'sink', 'riceSacks', 'shelving', 'crate', 'trashBags', 'shrine', 'stools'] },
  dining: { must: ['booth'], may: ['booth', 'roundTable', 'roundTable', 'barCounter', 'aquarium', 'plant', 'shrine', 'arcade', 'neonSign'] },
  parlour: { must: ['mahjong'], may: ['mahjong', 'mahjong', 'roundTable', 'pachinko', 'arcade', 'aquarium', 'shrine', 'sofa', 'neonSign', 'karaoke'] },
  bar: { must: ['barCounter', 'stools'], may: ['booth', 'roundTable', 'arcade', 'karaoke', 'neonSign', 'fridge', 'plant'] },
  office: { must: ['desk'], may: ['desk', 'terminal', 'safe', 'sofa', 'plant', 'holoTable', 'serverRack', 'aquarium', 'gunLocker', 'rug'] },
  store: { must: ['shelving'], may: ['crate', 'crate', 'pallet', 'hazardCrate', 'barrels', 'riceSacks', 'tvStack', 'gunLocker', 'mattress'] },
  bedroom: { must: ['bunk'], may: ['capsule', 'mattress', 'desk', 'sofa', 'tvStack', 'deckBench', 'rug', 'plant', 'safe', 'ivStand', 'shrine'] },
  lab: { must: ['terminal'], may: ['robotArm', 'vat', 'holoTable', 'serverRack', 'hazardCrate', 'limbRack', 'deckBench', 'droneDock'] },
  clinic: { must: ['ripperChair'], may: ['ivStand', 'vat', 'limbRack', 'sink', 'fridge', 'shelving', 'terminal'] },
  server: { must: ['serverRack', 'serverRack'], may: ['serverRack', 'terminal', 'fusebox', 'holoTable', 'droneDock'] },
  garage: { must: ['generator'], may: ['pallet', 'barrels', 'crate', 'robotArm', 'droneDock', 'scooter', 'shelving', 'dumpster', 'hazardCrate'] },
  workshop: { must: ['deckBench'], may: ['robotArm', 'tvStack', 'shelving', 'generator', 'droneDock', 'limbRack', 'crate', 'terminal'] },
  bathroom: { must: ['toilet', 'sink'], may: ['washer', 'shelving'] },
  hall: { must: [], may: ['plant', 'shrine', 'neonSign', 'fusebox', 'scooter', 'crate', 'gunLocker'] },
  shrine: { must: ['shrine'], may: ['plant', 'rug', 'shrine', 'neonSign'] },
  alley: { must: ['dumpster'], may: ['trashBags', 'trashBags', 'acUnit', 'acUnit', 'noodleCart', 'scooter', 'fusebox', 'crate', 'barrels', 'tvStack', 'generator'] },
};
