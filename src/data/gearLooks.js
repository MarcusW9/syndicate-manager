// Gear looks (DESIGN.md 2026-10-29): what a gun is made of and what it's called. Content only:
// core/looks.js rolls them, ui/art.js draws them (its palettes use the same ids).
//
// A rifle's look is { frame, finish, engraving, charm, glow? }; a sidearm's { frame, finish, mod,
// charm, glow? }. Names are two words: one from what it's made of, one from the frame ("Vermilion
// Heron", "Ultraviolet Volt Fox"). glows: true marks a part that lights up; only a gun with one
// rolls a glow colour, so most guns don't glow.

// The colours a gun's lights can glow (light strips, vents, circuits, holo sights; a laser is always red).
export const GLOWS = {
  cyan: { name: 'cyan', words: ['Ice', 'Cyan'] },
  violet: { name: 'neon purple', words: ['Violet', 'Ultraviolet'] },
  red: { name: 'red', words: ['Crimson', 'Red Neon'] },
  gold: { name: 'gold', words: ['Sodium', 'Gold Neon'] },
  // More variety for every gun (owner, 2026-12-07, with the bows: "Add more procedural generation variety for weapon pool").
  green: { name: 'acid green', words: ['Acid', 'Green Neon'] },
  pink: { name: 'hot pink', words: ['Hot Pink', 'Pink Neon'] },
};

export const RIFLE_LOOKS = {
  frames: {
    marksman: { name: 'marksman frame', nouns: ['Heron', 'Long Eye', 'Watchman', 'Crane', 'Lighthouse'] },
    carbine: { name: 'carbine', nouns: ['Sparrow', 'Hornet', 'Kite', 'Swallow', 'Firecracker'] },
    bullpup: { name: 'bullpup', nouns: ['Mantis', 'Junk', 'Tram', 'Scorpion', 'Abacus'] },
    heavy: { name: 'heavy frame', nouns: ['Typhoon', 'Temple Bell', 'Breaker', 'Ox', 'Pile Driver'] },
    heritage: { name: 'heritage frame', nouns: ['Heirloom', 'Old Ferry', 'Elder', 'Grandfather', 'Ancestor'] },
  },
  // tier: which shop shelf it turns up on (street or pro).
  finishes: {
    street: { name: 'gunmetal and old wood', tier: 'standard', words: ['Old', 'Dockyard', 'Workhorse'] },
    rust: { name: 'rust', tier: 'standard', words: ['Rusty', 'Ghost', 'Scrapyard'] },
    urban: { name: 'urban camo', tier: 'standard', words: ['Concrete', 'Overpass', 'Grey'] },
    bamboo: { name: 'bamboo', tier: 'standard', words: ['Bamboo', "Hermit's", 'Green'] },
    candy: { name: 'candy-pink paint', tier: 'standard', words: ['Candy', 'Night Market', 'Neon'] },
    rosewood: { name: 'rosewood and brass', tier: 'verified', words: ['Rosewood', 'Teahouse', 'Parlour'] },
    carbon: { name: 'carbon', tier: 'verified', glows: true, words: ['Midnight', 'Black', 'Shadow'] },
    cinnabar: { name: 'cinnabar lacquer', tier: 'verified', words: ['Vermilion', 'Cinnabar', 'Red'] },
    jade: { name: 'jade and bronze', tier: 'verified', words: ['Jade', 'Emerald', 'Bureau'] },
    bronze: { name: 'temple bronze', tier: 'verified', words: ['Temple', 'Bronze', "Abbot's"] },
    blackgold: { name: 'black lacquer and gold', tier: 'verified', words: ['Golden', 'Triad', 'Gilded'] },
    ceramic: { name: 'white ceramic', tier: 'verified', glows: true, words: ['Porcelain', 'Glass', 'White'] },
  },
  engravings: {
    clouds: { name: 'gold clouds', words: ['Cloud', 'Auspicious'] },
    scales: { name: 'dragon scales', words: ['Dragon', 'Scaled'] },
    circuit: { name: 'a neon circuit', glows: true, words: ['Wired', 'Neon'] },
  },
  charms: {
    tassel: { name: 'a red silk tassel', words: ['Silk', 'Red Thread'] },
    talisman: { name: 'a paper talisman', words: ['Spirit', 'Paper'] },
    coin: { name: 'a lucky coin', words: ['Lucky', 'Copper'] },
    mala: { name: 'prayer beads', words: ['Prayer', "Monk's"] },
    mahjong: { name: 'a mahjong tile', words: ['Mahjong', 'Thirteen'] },
    sticker: { name: 'a lucky sticker', words: ['Happy', 'Sticker'] },
    hazard: { name: 'hazard tape', words: ['Hazard', 'Caution'] },
    bell: { name: 'a brass temple bell', words: ['Bell', 'Temple Bell'] }, // 2026-12-07, for every gun
  },
  // How often each tier has an engraving or a charm, and which charms each shelf stocks.
  odds: {
    standard: { engraving: 0.15, charm: 0.55, charms: ['talisman', 'sticker', 'hazard', 'coin', 'mahjong', 'tassel', 'bell'] },
    verified: { engraving: 0.6, charm: 0.5, charms: ['tassel', 'coin', 'mala', 'mahjong', 'talisman', 'bell'] },
  },
};

// Sidearm looks (2026-10-29). Frames with a tier only turn up on that shelf (the smart and coil
// pistols are pro).
export const SIDEARM_LOOKS = {
  frames: {
    compact: { name: 'compact pistol', nouns: ['Wasp', 'Needle', 'Cricket', 'Pocket Moon'] },
    revolver: { name: 'revolver', nouns: ['Fortune Wheel', 'Lotus', 'Old Tiger', 'Six Lanterns'] },
    machine: { name: 'machine pistol', nouns: ['Cicada', 'Hailstorm', 'Rattle', 'Firecracker'] },
    heritage: { name: 'heritage pistol', nouns: ['Magistrate', 'Old Consul', 'Elder Brother', 'Lamplighter'] },
    cannon: { name: 'hand cannon', nouns: ['Harbour Hammer', 'Bull', 'Thunderclap', 'Pile Driver'] },
    smart: { name: 'smart pistol', tier: 'verified', glows: true, nouns: ['Ghost Link', 'Synapse', 'Familiar', 'Echo'] },
    coil: { name: 'coil pistol', tier: 'verified', glows: true, nouns: ['Storm Coil', 'Arc', 'Volt Fox', 'Lightning'] },
  },
  finishes: {
    blued: { name: 'blued steel', tier: 'standard', words: ['Blue', 'Steel', 'Plain'] },
    stainless: { name: 'stainless steel and walnut', tier: 'standard', words: ['Silver', 'Bright', 'Walnut'] },
    polymer: { name: 'black polymer', tier: 'standard', words: ['Service', 'Black', 'Issue'] },
    tan: { name: 'desert tan', tier: 'standard', words: ['Desert', 'Dust', 'Sand'] },
    hazard: { name: 'hazard yellow', tier: 'standard', words: ['Hazard', 'Dockside', 'Caution'] },
    neon: { name: 'black with neon edges', tier: 'standard', glows: true, words: ['Neon', 'Glow', 'Afterhours'] },
    cinnabar: { name: 'cinnabar lacquer', tier: 'verified', words: ['Vermilion', 'Cinnabar', 'Red'] },
    jade: { name: 'jade grips and bronze', tier: 'verified', words: ['Jade', 'Emerald', 'Bureau'] },
    pearl: { name: 'pearl grips', tier: 'verified', words: ['Pearl', 'Moon', 'Opal'] },
    rosewood: { name: 'rosewood and brass', tier: 'verified', words: ['Rosewood', 'Teahouse', 'Parlour'] },
    blackgold: { name: 'black and gold', tier: 'verified', words: ['Golden', 'Triad', 'Gilded'] },
    holo: { name: 'holographic chrome', tier: 'verified', words: ['Prism', 'Holo', 'Mirage'] },
    synth: { name: 'clinic white with a light strip', tier: 'verified', glows: true, words: ['White', 'Clinic', 'Sterile'] },
    ronin: { name: 'matte black with a wrapped grip', tier: 'verified', words: ['Ronin', 'Red-Eye', 'Midnight'] },
  },
  mods: {
    laser: { name: 'a laser sight', words: ['Laser', 'Red Line'] },
    holo: { name: 'a holo sight', glows: true, words: ['Holo', 'Ghost'] },
    vents: { name: 'glowing vents', glows: true, words: ['Hot', 'Furnace'] },
    ledmag: { name: 'an LED ammo counter', glows: true, words: ['Counting', 'Digital'] },
    scales: { name: 'dragon scales', words: ['Dragon', 'Scaled'] },
    clouds: { name: 'gold clouds', words: ['Cloud', 'Auspicious'] },
    circuit: { name: 'a neon circuit', glows: true, words: ['Wired', 'Neon'] },
  },
  charms: {
    tassel: { name: 'a red silk tassel', words: ['Silk', 'Red Thread'] },
    coin: { name: 'a lucky coin', words: ['Lucky', 'Copper'] },
    talisman: { name: 'a paper talisman', words: ['Spirit', 'Paper'] },
    mahjong: { name: 'a mahjong tile', words: ['Mahjong', 'Thirteen'] },
    sticker: { name: 'a lucky sticker', words: ['Happy', 'Sticker'] },
    cube: { name: 'a neon keychain', glows: true, words: ['Keychain', 'Pixel'] },
    shard: { name: 'a data shard', glows: true, words: ['Shard', 'Data'] },
    cat: { name: 'a hologram lucky cat', words: ['Lucky Cat', 'Waving'] },
    bell: { name: 'a brass temple bell', words: ['Bell', 'Temple Bell'] }, // 2026-12-07, for every gun
  },
  odds: {
    standard: { mod: 0.45, charm: 0.5, mods: ['laser', 'vents', 'ledmag', 'circuit', 'holo'], charms: ['sticker', 'cube', 'coin', 'talisman', 'shard', 'mahjong', 'bell'] },
    verified: { mod: 0.75, charm: 0.5, mods: ['laser', 'holo', 'vents', 'ledmag', 'scales', 'clouds', 'circuit'], charms: ['tassel', 'coin', 'cat', 'shard', 'mahjong', 'talisman', 'bell'] },
  },
};

// Folding bow looks (2026-12-07; owner: "All of them remember give them procedurally generated names. Add more procedural generation
// variety"; the five frames of docs/mockups/2026-12-06-cyber-bow/). A bow's look is { frame, finish, mod, charm, glow }. Every frame
// `glows`: its string is lit by the draw (WORLD.md, the folding bow), so every bow rolls a glow colour, the colour its string, dampers
// and light channels take; a street finish lights it only dimly (ui/art.js bowBuild). Any finish fits any frame: a finish is colours
// for the riser (the shell on the coil bow), the limbs and the cams. Names as the guns: "Vermilion Kingfisher", "Acid Grasshopper".
export const BOW_LOOKS = {
  frames: {
    jackknife: { name: 'folding compound', glows: true, nouns: ['Jackknife', 'Switchblade', 'Moth', 'Hinge', 'Night Ferry'] },
    kingfisher: { name: 'takedown recurve', glows: true, nouns: ['Kingfisher', 'Egret', 'Swift', 'Reed', 'Willow'] },
    cricket: { name: 'pocket compound', glows: true, nouns: ['Grasshopper', 'Firefly', 'Locust', 'Matchbox', 'Pocket Bell'] },
    railwire: { name: 'coil bow', tier: 'verified', glows: true, nouns: ['Railwire', 'Live Wire', 'Tram Line', 'Current', 'Pylon'] },
    oldmoon: { name: 'horn bow', glows: true, nouns: ['Old Moon', 'Crescent', 'Moon Gate', 'Mid-Autumn', 'Lantern Moon'] },
  },
  finishes: {
    alloy: { name: 'bare aluminium', tier: 'standard', words: ['Scrapyard', 'Bare', 'Workshop'] },
    polymer: { name: 'black polymer', tier: 'standard', words: ['Service', 'Black', 'Issue'] },
    hazard: { name: 'hazard yellow', tier: 'standard', words: ['Hazard', 'Dockside', 'Caution'] },
    bamboo: { name: 'bamboo laminate', tier: 'standard', words: ['Bamboo', "Hermit's", 'Green'] },
    birch: { name: 'birch bark and horn', tier: 'standard', words: ['Old', 'Bark', 'Village'] },
    candy: { name: 'candy-pink paint', tier: 'standard', words: ['Candy', 'Night Market', 'Neon'] },
    anodised: { name: 'anodised black', tier: 'verified', words: ['Midnight', 'Black', 'Shadow'] },
    cinnabar: { name: 'cinnabar lacquer', tier: 'verified', words: ['Vermilion', 'Cinnabar', 'Red'] },
    jade: { name: 'jade and bronze', tier: 'verified', words: ['Jade', 'Emerald', 'Bureau'] },
    blackgold: { name: 'black lacquer and gold', tier: 'verified', words: ['Golden', 'Triad', 'Gilded'] },
    ceramic: { name: 'clinic white', tier: 'verified', words: ['Porcelain', 'Clinic', 'White'] },
    holo: { name: 'holographic chrome', tier: 'verified', words: ['Prism', 'Holo', 'Mirage'] },
  },
  mods: {
    sight: { name: 'a pin sight', glows: true, words: ['Pin', 'Sighted'] },
    stabiliser: { name: 'a stabiliser', words: ['Steady', 'Long Arm'] },
    quiver: { name: 'a bow quiver', words: ['Quiver', 'Loaded'] },
    rangefinder: { name: 'a rangefinder', words: ['Range', 'Red Dot'] },
    clouds: { name: 'gold clouds', words: ['Cloud', 'Auspicious'] },
    scales: { name: 'dragon scales', words: ['Dragon', 'Scaled'] },
    circuit: { name: 'a neon circuit', glows: true, words: ['Wired', 'Neon'] },
  },
  charms: {
    tassel: { name: 'a red silk tassel', words: ['Silk', 'Red Thread'] },
    talisman: { name: 'a paper talisman', words: ['Spirit', 'Paper'] },
    coin: { name: 'a lucky coin', words: ['Lucky', 'Copper'] },
    mala: { name: 'prayer beads', words: ['Prayer', "Monk's"] },
    mahjong: { name: 'a mahjong tile', words: ['Mahjong', 'Thirteen'] },
    sticker: { name: 'a lucky sticker', words: ['Happy', 'Sticker'] },
    cube: { name: 'a neon keychain', glows: true, words: ['Keychain', 'Pixel'] },
    cat: { name: 'a hologram lucky cat', words: ['Lucky Cat', 'Waving'] },
    bell: { name: 'a brass temple bell', words: ['Bell', 'Temple Bell'] },
  },
  odds: {
    standard: { mod: 0.4, charm: 0.5, mods: ['sight', 'stabiliser', 'quiver', 'rangefinder', 'circuit'], charms: ['talisman', 'sticker', 'coin', 'mahjong', 'cube', 'bell'] },
    verified: { mod: 0.7, charm: 0.5, mods: ['sight', 'stabiliser', 'quiver', 'rangefinder', 'clouds', 'scales', 'circuit'], charms: ['tassel', 'coin', 'mala', 'mahjong', 'cat', 'bell'] },
  },
};

// Liner looks (2026-12-10; the laser blaster, docs/mockups/2026-12-10-laser-blaster/: the owner's four frames and the Lighthouse, drawn
// from their reference picture). A Liner's look is { frame, finish, mod, charm, glow }. Every frame `glows`: the glow is the beam's colour
// (and its lens, slots and charge bar). A street Liner fires red, the cheap diode (odds.standard.glows); a pro one any colour. The Prism
// is pro only. Names as the guns: "Hazard Torch", "Ice Prism".
export const LINER_LOOKS = {
  frames: {
    lighthouse: { name: 'bullpup blaster', glows: true, nouns: ['Lighthouse', 'Beacon', 'Harbour Light', 'Lamp', 'Signal'] },
    torch: { name: 'breaker-yard cutter', glows: true, nouns: ['Torch', 'Cutter', 'Breaker', 'Welder', 'Hot Knife'] },
    strobe: { name: 'slab blaster', glows: true, nouns: ['Strobe', 'Flicker', 'Blink', 'Neon Sign', 'Night Bus'] },
    prism: { name: 'lens-stack blaster', tier: 'verified', glows: true, nouns: ['Prism', 'Crystal', 'Facet', 'Glass Heart', 'Halo'] },
    longline: { name: 'survey carbine', glows: true, nouns: ['Longline', 'Theodolite', 'Plumb Line', 'Surveyor', 'Sightline'] },
    spine: { name: 'beam rifle', glows: true, nouns: ['Spine', 'Dragon Bone', 'Centipede', 'Backbone', 'Eel'] }, // round 3, from the owner's beam-rifle picture
  },
  finishes: {
    gunmetal: { name: 'gunmetal', tier: 'standard', words: ['Gunmetal', 'Grey', 'Workshop'] },
    yard: { name: 'yard orange', tier: 'standard', words: ['Yard', 'Breaker', 'Dockside'] },
    olive: { name: 'surplus olive', tier: 'standard', words: ['Surplus', 'Olive', 'Survey'] },
    polymer: { name: 'printed grey polymer', tier: 'standard', words: ['Printed', 'Counter', 'Night Market'] },
    hazard: { name: 'hazard yellow', tier: 'standard', words: ['Hazard', 'Caution', 'Taped'] },
    blueblack: { name: 'blue-black', tier: 'verified', words: ['Midnight', 'Deep Blue', 'Harbour'] },
    anodised: { name: 'anodised black', tier: 'verified', words: ['Black', 'Shadow', 'Service'] },
    ceramic: { name: 'clinic white', tier: 'verified', words: ['Ice', 'Clinic', 'Porcelain'] },
    blackgold: { name: 'black lacquer and gold', tier: 'verified', words: ['Golden', 'Triad', 'Gilded'] },
    cinnabar: { name: 'cinnabar lacquer', tier: 'verified', words: ['Vermilion', 'Cinnabar', 'Red'] },
    violet: { name: 'violet and bone', tier: 'verified', words: ['Bone', 'Venom', 'Orchid'] }, // round 3
    jade: { name: 'jade and gold', tier: 'verified', words: ['Jade', 'Emperor', 'Golden'] },
    holo: { name: 'holo chrome', tier: 'verified', words: ['Chrome', 'Mirror', 'Arcade'] },
  },
  mods: {
    sight: { name: 'a bank sight', glows: true, words: ['Bank', 'Sighted'] },
    stripes: { name: 'racing stripes', words: ['Striped', 'Fast'] },
    tape: { name: 'grip tape', words: ['Taped', 'Patched'] },
    circuit: { name: 'a neon circuit', glows: true, words: ['Wired', 'Neon'] },
    clouds: { name: 'gold clouds', words: ['Cloud', 'Auspicious'] },
  },
  charms: {
    tassel: { name: 'a red silk tassel', words: ['Silk', 'Red Thread'] },
    talisman: { name: 'a paper talisman', words: ['Spirit', 'Paper'] },
    coin: { name: 'a lucky coin', words: ['Lucky', 'Copper'] },
    sticker: { name: 'a lucky sticker', words: ['Happy', 'Sticker'] },
    cube: { name: 'a neon keychain', glows: true, words: ['Keychain', 'Pixel'] },
    shard: { name: 'a data shard', glows: true, words: ['Shard', 'Data'] },
    cat: { name: 'a hologram lucky cat', words: ['Lucky Cat', 'Waving'] },
    bell: { name: 'a brass temple bell', words: ['Bell', 'Temple Bell'] },
  },
  odds: {
    standard: { mod: 0.4, charm: 0.5, mods: ['stripes', 'tape', 'sight', 'circuit'], charms: ['talisman', 'sticker', 'coin', 'cube', 'shard', 'bell'], glows: ['red'] },
    verified: { mod: 0.7, charm: 0.5, mods: ['sight', 'stripes', 'circuit', 'clouds'], charms: ['tassel', 'coin', 'cat', 'shard', 'bell'] },
  },
};

// A Liner built from parts (2026-12-10, round 3 of the mockup, docs/mockups/2026-12-10-laser-blaster/kit.js; owner: "Build from parts,
// add the Spine, looks only"). A Liner's look also holds `parts` (core/looks.js linerParts): six slots, the dress and numbers of its
// own, rolled from its own seed. A frame is a family: odds over each slot, and the body and barrel lengths, so a Torch still reads as
// a Torch. Looks only: no part changes a number in a fight. Drawn by ui/linerart.js.
export const LINER_PARTS = {
  names: {
    stock: { none: 'no stock', solid: 'a solid stock', skeletal: 'a skeleton stock', brace: 'a wire brace' },
    body: { slab: 'a slab body', shroud: 'a shroud body', spine: 'a spined body', ribbed: 'a ribbed body' },
    cell: { box: 'a cell behind the grip', canister: 'a canister cell', vials: 'twin vials', pack: 'a hip-pack cable' },
    barrel: { single: 'one barrel', twin: 'twin barrels', triple: 'three barrels bound', finned: 'a finned jacket', coil: 'an open coil' },
    emitter: { lens: 'a lens', crystal: 'a crystal tip', fork: 'a fork', crown: 'a cooling crown' },
    top: { none: '', sight: 'a bank sight', holo: 'a holo reticle', handle: 'a carry handle', fins: 'heat fins' },
  },
  // The parts that give a name a word ("Crystal Prism", "Bottled Dragon Bone").
  standout: { triple: 'Triple', crystal: 'Crystal', coil: 'Coil', fork: 'Forked', spine: 'Scaled', skeletal: 'Bare', canister: 'Bottled' },
  // The street layer: up to two on a street Liner, one or two on a pro one; a street Liner also wears tape.
  dress: ['hanzi', 'readout', 'cable', 'chevrons', 'barcode'],
  hanzi: [['光', 'Light'], ['線', 'Line'], ['龍', 'Dragon'], ['雷', 'Thunder'], ['鬼', 'Ghost'], ['福', 'Luck'], ['夜', 'Night'], ['電', 'Current']],
  families: {
    lighthouse: { stock: { none: 4, solid: 1 }, body: { shroud: 4, slab: 1 }, cell: { box: 4, vials: 1 }, barrel: { single: 2, finned: 2, twin: 1 },
      emitter: { lens: 3, crown: 1 }, top: { handle: 2, sight: 2, holo: 1 }, bodyLen: [30, 36], barrelLen: [8, 14] },
    torch: { stock: { solid: 2, none: 2 }, body: { slab: 3, ribbed: 2 }, cell: { canister: 3, pack: 2 }, barrel: { coil: 2, finned: 2, single: 1 },
      emitter: { lens: 2, fork: 2 }, top: { fins: 3, none: 1 }, bodyLen: [26, 32], barrelLen: [8, 14] },
    strobe: { stock: { none: 5 }, body: { slab: 4, shroud: 1 }, cell: { box: 2, vials: 2 }, barrel: { single: 3, twin: 1 },
      emitter: { lens: 3, crown: 1 }, top: { fins: 2, sight: 1, none: 2 }, bodyLen: [28, 34], barrelLen: [6, 10] },
    longline: { stock: { brace: 3, skeletal: 2 }, body: { slab: 2, ribbed: 2 }, cell: { canister: 2, box: 1, pack: 1 }, barrel: { finned: 3, single: 2, coil: 1 },
      emitter: { lens: 2, crown: 2 }, top: { sight: 3, holo: 1 }, bodyLen: [24, 28], barrelLen: [18, 24] },
    prism: { stock: { none: 2, skeletal: 2 }, body: { shroud: 2, spine: 1, slab: 1 }, cell: { vials: 3, canister: 1 }, barrel: { coil: 3, triple: 1 },
      emitter: { crystal: 3, fork: 2 }, top: { holo: 3, none: 1 }, bodyLen: [26, 32], barrelLen: [10, 16] },
    spine: { stock: { skeletal: 4, solid: 1 }, body: { spine: 5, ribbed: 1 }, cell: { canister: 4, vials: 1 }, barrel: { triple: 4, twin: 2 },
      emitter: { crystal: 4, crown: 1 }, top: { handle: 3, holo: 1 }, bodyLen: [28, 34], barrelLen: [12, 18] },
  },
};

// Shotgun looks (2026-12-16; docs/mockups/2026-12-16-shotgun/: the owner's four frames, then two more from their reference pictures:
// the Pug, a stubby twin-bore hand shotgun, and the Crane, a white slug gun with a rail looping over it). A shotgun's look is
// { frame, finish, mod, charm, glow, parts }: built from parts from the start (owner: "Make shotguns somewhat component based so there
// can be various combinations"). Every frame `glows`: the glow is its choke ring, readout and lights. The Duckbill is pro only. Looks
// only (owner, 2026-12-16: "Looks only for now"): no frame or part changes a number in a fight. Names: "Harbour Gangway", "Ice Duckbill".
export const SHOTGUN_LOOKS = {
  frames: {
    gangway: { name: 'pump gun', glows: true, nouns: ['Gangway', 'Boarder', 'Deckhand', 'Lighter', 'Bosun'] },
    twodoors: { name: 'sawn-off double', glows: true, nouns: ['Two Doors', 'Pair', 'Brothers', 'Twin Gates', 'Coat Pocket'] },
    typhoon: { name: 'drum-fed auto', glows: true, nouns: ['Typhoon', 'Signal Eight', 'Monsoon', 'Squall', 'Downpour'] },
    duckbill: { name: 'clinic fan gun', tier: 'verified', glows: true, nouns: ['Duckbill', 'Paper Fan', 'Spoonbill', 'Fan Dance', 'Wide Mouth'] },
    pug: { name: 'hand shotgun', glows: true, nouns: ['Pug', 'Lion Dog', 'Fist', 'Snub', 'Knuckle'] },
    crane: { name: 'slug gun', glows: true, nouns: ['Crane', 'Egret', 'Heron', 'Long Neck', 'Rigger'] },
  },
  finishes: {
    gunmetal: { name: 'gunmetal', tier: 'standard', words: ['Gunmetal', 'Grey', 'Workshop'] },
    ferry: { name: 'grey wood and steel', tier: 'standard', words: ['Harbour', 'Ferry', 'Salt'] },
    walnut: { name: 'walnut and blued steel', tier: 'standard', words: ['Walnut', 'Old', 'Uncle'] },
    rust: { name: 'brown steel', tier: 'standard', words: ['Rust', 'Scrap', 'Dockside'] },
    polymer: { name: 'printed grey polymer', tier: 'standard', words: ['Printed', 'Counter', 'Night Market'] },
    hazard: { name: 'hazard yellow', tier: 'standard', words: ['Hazard', 'Caution', 'Taped'] },
    anodised: { name: 'anodised black', tier: 'verified', words: ['Black', 'Shadow', 'Service'] },
    ceramic: { name: 'clinic white', tier: 'verified', words: ['Ice', 'Clinic', 'Porcelain'] },
    blackgold: { name: 'black lacquer and gold', tier: 'verified', words: ['Golden', 'Triad', 'Gilded'] },
    giltwood: { name: 'wood, chrome and gold', tier: 'verified', words: ['Heirloom', 'Gilt', 'Chairman'] },
    cinnabar: { name: 'cinnabar lacquer', tier: 'verified', words: ['Vermilion', 'Cinnabar', 'Red'] },
    jade: { name: 'jade and gold', tier: 'verified', words: ['Jade', 'Emperor', 'Golden'] },
    holo: { name: 'holo chrome', tier: 'verified', words: ['Chrome', 'Mirror', 'Arcade'] },
  },
  mods: {
    stripes: { name: 'racing stripes', words: ['Striped', 'Fast'] },
    tape: { name: 'grip tape', words: ['Taped', 'Patched'] },
    circuit: { name: 'a neon circuit', glows: true, words: ['Wired', 'Neon'] },
    clouds: { name: 'gold clouds', words: ['Cloud', 'Auspicious'] },
  },
  charms: {
    tassel: { name: 'a red silk tassel', words: ['Silk', 'Red Thread'] },
    talisman: { name: 'a paper talisman', words: ['Spirit', 'Paper'] },
    coin: { name: 'a lucky coin', words: ['Lucky', 'Copper'] },
    sticker: { name: 'a lucky sticker', words: ['Happy', 'Sticker'] },
    cube: { name: 'a neon keychain', glows: true, words: ['Keychain', 'Pixel'] },
    cat: { name: 'a hologram lucky cat', words: ['Lucky Cat', 'Waving'] },
    bell: { name: 'a brass temple bell', words: ['Bell', 'Temple Bell'] },
  },
  odds: {
    standard: { mod: 0.4, charm: 0.5, mods: ['stripes', 'tape', 'circuit'], charms: ['talisman', 'sticker', 'coin', 'cube', 'bell'] },
    verified: { mod: 0.6, charm: 0.5, mods: ['stripes', 'circuit', 'clouds'], charms: ['tassel', 'coin', 'cat', 'bell'] },
  },
};

// A shotgun built from parts (2026-12-16). Eight slots back to front (stock, action, barrel, mag, shroud, muzzle, top, panel), the dress
// and numbers of its own, rolled from its own seed (core/looks.js shotgunParts). A frame is a family: odds over each slot and the body
// and barrel lengths, so a Gangway still reads as a pump gun. From the owner's pictures (2026-12-16): the stubby twin-bore housing
// (`stub`, the Pug), a fin on top, the perforated heat shield and the lattice panel of an heirloom pump, the rail looping over a white
// slug gun (`rail`, the Crane), the skeleton stock, and a big lit ring at the muzzle (`halo`). Looks only. Drawn by ui/shotgunart.js.
export const SHOTGUN_PARTS = {
  names: {
    stock: { none: '', full: 'a full stock', folding: 'a folding stock', skeleton: 'a skeleton stock', sawn: 'a stock sawn to a grip' },
    action: { pump: '', break: '', box: '', shell: '', block: '' }, // the frame's own body: says nothing
    barrel: { single: '', twin: 'two barrels', stub: 'twin bores' },
    mag: { none: '', tube: '', drum: 'a drum', box: 'a box magazine', carrier: 'a shell carrier' },
    shroud: { none: '', perforated: 'a perforated heat shield', vented: 'a vented shroud', rail: 'a looping rail', chokes: 'three choke rings' },
    muzzle: { plain: '', choke: 'a choke ring', duckbill: 'a duckbill mouth', halo: 'a lit ring muzzle', ragged: 'a hacksawed muzzle', brake: 'a muzzle brake' },
    top: { none: '', bead: '', dot: 'a red-dot sight', scope: 'a short scope', fin: 'a fin' },
    panel: { none: '', lattice: 'a lattice panel', readout: 'a shell readout' },
  },
  // The parts that give a name a word ("Lattice Gangway", "Haloed Typhoon").
  standout: { lattice: 'Lattice', halo: 'Haloed', rail: 'Railed', drum: 'Drum', ragged: 'Sawn', skeleton: 'Bare', perforated: 'Vented', fin: 'Finned' },
  // The street layer: up to two on a street shotgun, one or two on a pro one; a street shotgun also wears tape (half the time).
  dress: ['hanzi', 'chevrons', 'barcode'],
  families: {
    gangway: { stock: { full: 4, folding: 1, skeleton: 1 }, action: { pump: 1 }, barrel: { single: 1 }, mag: { tube: 4, carrier: 1 }, shroud: { none: 3, perforated: 2, vented: 1 },
      muzzle: { plain: 2, choke: 2, brake: 1 }, top: { bead: 3, dot: 1 }, panel: { none: 3, lattice: 1, readout: 1 }, bodyLen: [15, 18], barrelLen: [34, 42] },
    twodoors: { stock: { sawn: 4, full: 1 }, action: { break: 1 }, barrel: { twin: 1 }, mag: { none: 4, carrier: 1 }, shroud: { none: 4, perforated: 1 },
      muzzle: { ragged: 3, plain: 2, choke: 1 }, top: { none: 3, bead: 1 }, panel: { none: 3, lattice: 1 }, bodyLen: [9, 11], barrelLen: [22, 30] },
    typhoon: { stock: { none: 3, folding: 1 }, action: { box: 1 }, barrel: { single: 1 }, mag: { drum: 4, box: 2 }, shroud: { vented: 4, perforated: 1 },
      muzzle: { plain: 2, brake: 2, halo: 1 }, top: { dot: 2, scope: 1, none: 1 }, panel: { none: 2, readout: 1 }, bodyLen: [30, 36], barrelLen: [8, 14] },
    duckbill: { stock: { none: 1 }, action: { shell: 1 }, barrel: { single: 1 }, mag: { none: 1 }, shroud: { chokes: 4, rail: 1 },
      muzzle: { duckbill: 4, halo: 1 }, top: { none: 2, scope: 1 }, panel: { readout: 1 }, bodyLen: [24, 28], barrelLen: [26, 32] },
    pug: { stock: { none: 1 }, action: { block: 1 }, barrel: { stub: 1 }, mag: { none: 1 }, shroud: { vented: 2, rail: 1, none: 1 },
      muzzle: { plain: 3, halo: 1 }, top: { fin: 2, none: 2, dot: 1 }, panel: { none: 2, readout: 1 }, bodyLen: [10, 12], barrelLen: [16, 22] },
    crane: { stock: { skeleton: 4, full: 1 }, action: { pump: 1 }, barrel: { single: 1 }, mag: { tube: 1 }, shroud: { rail: 4, perforated: 1 },
      muzzle: { choke: 2, plain: 1, halo: 1 }, top: { none: 2, dot: 1, scope: 1 }, panel: { readout: 2, none: 1 }, bodyLen: [15, 18], barrelLen: [36, 42] },
  },
};

// Rifles and sidearms built from parts too (2026-12-10; owner: "Do the same parts idea for rifles and sidearms"). The frame stays (a
// sidearm's frame carries its numbers, data/gear.js SIDEARM_FRAMES) and the parts vary round it: each slot is the frame's own piece
// ('own', the likeliest, so the classic looks stay common) or another. Looks only. A gun with no `parts` (one owned before this) draws
// every slot as its own. Odds by frame; the dress and the hanzi are the Liners' (LINER_PARTS). Drawn by ui/gunparts.js with ui/art.js.
export const RIFLE_PARTS = {
  names: {
    optic: { own: '', dot: 'a red-dot sight', holo: 'a holo sight', long: 'a long scope', iron: 'iron sights' },
    muzzle: { own: '', brake: 'a muzzle brake', can: 'a suppressor', cone: 'a flash cone' },
    mag: { own: '', box: 'a box magazine', curved: 'a curved magazine', drum: 'a drum magazine', casket: 'a twin-stack magazine' },
    under: { own: '', none: '', foregrip: 'a foregrip', bipod: 'a bipod', light: 'a gun light' },
  },
  standout: { can: 'Silent', drum: 'Drum', long: 'Long', holo: 'Holo', brake: 'Braked' },
  families: {
    marksman: { optic: { own: 4, long: 2, dot: 1 }, muzzle: { own: 3, brake: 2, can: 2 }, mag: { own: 3, box: 1, casket: 1 }, under: { own: 3, none: 1, light: 1 } },
    carbine: { optic: { own: 3, dot: 2, holo: 2, iron: 1 }, muzzle: { own: 3, brake: 1, cone: 2, can: 1 }, mag: { own: 3, box: 1, drum: 1 }, under: { own: 2, foregrip: 2, light: 1 } },
    bullpup: { optic: { own: 3, holo: 2, dot: 2 }, muzzle: { own: 3, can: 2, cone: 1 }, mag: { own: 3, curved: 1 }, under: { own: 2, foregrip: 2, light: 1 } },
    heavy: { optic: { own: 4, long: 1, holo: 1 }, muzzle: { own: 4, brake: 1 }, mag: { own: 3, drum: 2, casket: 1 }, under: { own: 3, none: 1 } },
    heritage: { optic: { own: 5, long: 1 }, muzzle: { own: 1 }, mag: { own: 1 }, under: { own: 4, bipod: 1 } },
  },
};
export const SIDEARM_PARTS = {
  names: {
    muzzle: { own: '', comp: 'a compensator', can: 'a suppressor', ring: 'a neon muzzle ring' },
    grip: { own: '', wrap: 'a cord-wrapped grip', skeleton: 'a skeleton grip' },
    slide: { own: '', windows: 'a windowed slide', vents: 'a vented top' },
  },
  standout: { can: 'Silent', ring: 'Halo', wrap: 'Corded', windows: 'Glass', comp: 'Ported' },
  families: {
    compact: { muzzle: { own: 4, comp: 1, can: 1, ring: 1 }, grip: { own: 3, wrap: 1, skeleton: 1 }, slide: { own: 3, windows: 1, vents: 1 } },
    revolver: { muzzle: { own: 5, comp: 1, ring: 1 }, grip: { own: 3, wrap: 2 }, slide: { own: 3, vents: 1 } },
    machine: { muzzle: { own: 3, can: 2, ring: 1 }, grip: { own: 3, wrap: 1 }, slide: { own: 3, windows: 1 } },
    heritage: { muzzle: { own: 4, can: 1, ring: 1 }, grip: { own: 4, wrap: 1 }, slide: { own: 1 } },
    cannon: { muzzle: { own: 4, can: 1 }, grip: { own: 3, wrap: 1, skeleton: 1 }, slide: { own: 3, windows: 1, vents: 1 } },
    smart: { muzzle: { own: 4, ring: 2 }, grip: { own: 3, skeleton: 1 }, slide: { own: 3, vents: 1 } },
    coil: { muzzle: { own: 1 }, grip: { own: 3, wrap: 1 }, slide: { own: 1 } },
  },
};

// Guns on the armoury's shelf each week, by type and tier.
// The assault rifle's frames (2026-12-10): the short ones. A long rifle rolls the others (core/looks.js rollLook).
export const ASSAULT_FRAMES = ['carbine', 'bullpup'];

export const ARMOURY_STOCK = { rifle: { standard: 1, verified: 1 }, assault: { standard: 1, verified: 1 }, pistol: { standard: 1, verified: 1 }, bow: { standard: 1, verified: 1 }, liner: { standard: 1, verified: 1 }, shotgun: { standard: 1, verified: 1 } }; // rifle 2 + 1 on main before the split (2026-12-10): the long and assault rifles now share four places

// Item frames (2026-11-06; first the tools, then the rest of the armoury). The drone "quad A ... the others can be rarer instances"; the
// decks "all are fine and can be varied"): the drone and the cyberdeck come in more than one build.
// Only the frame varies (no name, finish or charm); weight is how often it turns up. Drawn in
// ui/art.js (TOOL_SHAPES), from the options in drafts/prototypes/drone-deck-options.html.
export const TOOL_FRAMES = {
  charges: { satchel: { name: 'charge satchel', weight: 1 } }, // breaching charges (slice 4 of the stat line): one frame for now
  drone: {
    quad: { name: 'quadcopter', weight: 8 },
    kite: { name: 'flying-wing kite', weight: 1 },
    duct: { name: 'ducted-fan drone', weight: 1 },
  },
  deck: {
    slab: { name: 'keyboard slab', weight: 1 },
    case: { name: 'hard-case deck', weight: 1 },
    brick: { name: 'handheld brick', weight: 1 },
  },
  // The rest of the armoury (2026-11-06, the owner took the suggested cores; square drawings,
  // drafts/prototypes/gear-options-square.html): a usual build and rarer ones, or even for implants.
  vest: {
    carrier: { name: 'plate carrier', weight: 8 },
    jacket: { name: 'armoured jacket', weight: 1 },
    weave: { name: 'hex-weave undershirt', weight: 1 },
  },
  medkit: {
    bag: { name: 'trauma bag', weight: 7 },
    box: { name: 'trauma case', weight: 1 },
    roll: { name: 'trauma roll', weight: 1 },
    gun: { name: 'med gun', weight: 1 },
  },
  picks: {
    roll: { name: 'bypass roll', weight: 7 },
    decoder: { name: 'lock decoder', weight: 1 },
    veil: { name: 'heat veil', weight: 1 },
    blinder: { name: 'lens blinder', weight: 1 },
  },
  reflex: {
    harness: { name: 'spinal harness', weight: 1 },
    sleeve: { name: 'forearm sleeve', weight: 1 },
  },
  cortex: {
    chip: { name: 'chip module', weight: 1 },
    bud: { name: 'behind-the-ear bud', weight: 1 },
  },
};
