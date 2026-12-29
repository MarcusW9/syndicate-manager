// The other tongs (DESIGN.md 2026-11-08 "No league"; WORLD.md "The other tongs"; plan in
// drafts/PROPOSAL-phase-3.md part C). Content and tuning only: the naming kit by style, the text
// table that turns core's word keys into lines (core keeps no wording, C.1 rule 6), the Brass
// Anchor Society, and the numbers `core/rivals.js` runs on. No tong is based in the Silt.

export const STYLES = ['loud', 'quiet', 'corporate', 'street'];

// The city pyramid (2026-12-05) needs about 72 tongs at once and more as upstarts fold and form: `more` holds extra last
// words used only with the pyramid on (so a game without it names its tongs as before); Claude's placeholders for the
// owner to mark (drafts/writing-tasks.md B14).
// Invented names only: no digits, no real society, no canon firm. The corporate ones
// were pairs of initials until 2026-12-28 (K&W Partners): any two letters are some real company's.
export const NAMING = {
  loud: { first: ['Black Heron', 'Cleaver', 'Jade Mantis', 'Rust Pangolin', 'Salt Cormorant', 'Hook', 'Grey Wolfhound', 'Halberd'], last: ['Hand', 'Fist'], more: ['Blade', 'Claw'] },
  quiet: { first: ['Third Mist', 'Late Rain', 'Grey Hour', 'Cold Dew', 'Still Water', 'Slow Frost', 'Dim Hour'], last: ['Society'], more: ['Circle', 'Lodge'] },
  corporate: { first: ['Long Ledger', 'Ninth Stamp', 'Thin Margin', 'Sealed Copy', 'Blue Folio', 'Final Tally', 'Wax Docket', 'Top Drawer'], last: ['Holdings', 'Partners'], more: ['Group', 'Trading'],
    // A tong's id seeds its rolls, so the ids still come from the old initials: the same seed gives the same city, only the names differ.
    ids: { 'Long Ledger': 'kw', 'Ninth Stamp': 'mt', 'Thin Margin': 'dl', 'Sealed Copy': 'tp', 'Blue Folio': 'sy', 'Final Tally': 'rc', 'Wax Docket': 'fn', 'Top Drawer': 'bl' } },
  // A canon place from WORLD.md (open districts only) and the district it sits in.
  street: {
    places: [
      { name: 'Basin', home: 'basin' }, { name: 'Gantry Gate', home: 'docks' }, { name: 'Lower Arcade', home: 'heights' },
      { name: 'Service Steps', home: 'heights' }, { name: 'Old Stand', home: 'basin' }, { name: 'Neon Dragon', home: 'nightMarket' },
      { name: 'Wash Passage', home: 'nightMarket' }, { name: 'Rain Passage', home: 'heights' }, { name: 'Pier Walkway', home: 'docks' },
    ],
    last: ['Lot', 'Row', 'Court'],
    more: ['Yard', 'Corner'],
  },
};

// Districts a rival may be based in. Never the Silt (WORLD.md; owner, 2026-11-08).
export const RIVAL_HOMES = ['oldTown', 'docks', 'nightMarket', 'heights', 'basin'];

// Fixed elder, never simulated or tiered. It sits beside the ladder (WORLD.md "The other tongs").
export const BRASS_ANCHOR = { id: 'brass-anchor', name: 'Brass Anchor Society', home: 'oldTown' };

export const RIVALS = {
  tongs: 6,
  freeNames: 10, // cards without a tong
  perTong: [4, 6], // named runners kept per tong
  wordMax: 24, // entries kept in state.rivals.word
  freePoolMax: 40, // with the city pyramid: free names kept at a season's end (the weakest leave the city); ours once, offered, on sale or scouted always stay
  wordMaxPyramid: 200, // with the city pyramid's 72 tongs (2026-12-05): about 25 lines a week, so four weeks of talk fit
  wordWeeks: 4, // talk older than this goes on Sundays
  mondayLines: 3,
  namesMax: 8, // Names on the street
  // Hall marks: a rival's next hall opens when prestige and wealth both pass its mark, and the
  // last one closes when prestige falls well under its mark (hysteresis). Index = halls held.
  marks: [null, { prestige: 22, wealth: 4000 }, { prestige: 40, wealth: 14000 }, { prestige: 58, wealth: 32000 }, { prestige: 76, wealth: 60000 }],
  closeBelow: 8, // prestige this far under the held hall's mark closes it
  // Weekly drift by style: how far prestige pulls toward `aim`, noise, and wealth per prestige point.
  styles: {
    loud: { noise: 7, pull: 0.07, wealth: 44, aim: [20, 75] }, // E2: +22 a prestige point on every style (the proposal's +18, and 4 more to carry the dearer big-house bills), so a small house's balance holds
    quiet: { noise: 3, pull: 0.1, wealth: 48, aim: [30, 68] },
    corporate: { noise: 4, pull: 0.06, wealth: 60, aim: [25, 72] },
    street: { noise: 5, pull: 0.08, wealth: 40, aim: [15, 60] },
  },
  aimEvery: 8, // weeks between a tong picking a new aim
  startPrestige: [8, 46],
  startWealth: [800, 9000],
  upkeep: 260, // wealth spent per hall a week
  wage: { per: 4, perHall: 0.06 }, // E2: wages rise 15% for each hall beyond the first (a bigger house pays its people more)
  upkeepGrow: 450, // E2: each hall beyond the second costs this much more a week per hall held beyond it // E2: a house pays this x each name's rating every Sunday, on top of hall upkeep
  cardAgeRetire: [44, 56],
  // C3 (DESIGN.md 2026-11-08 "C3 designed"; proposal C.13). Numbers proposed, the owner may tune.
  freeGap: [3, 6], // weeks between one free name being put forward and the next (random, a hash)
  freeWeeks: 3, // a free name left alone this long goes to a rival
  scoutMax: 3, // scout trips that sharpen a read (level 3: the potential read is exact)
  foldWeeks: 6, foldPrestige: 25, foldWealth: 6000, minTongs: 4, // a tong this poor for this many Sundays folds; never below minTongs
  formRating: 40, formSeasonRating: 45, formChance: 0.5, // a folded tong's best card may form their own; a season's end may form one
  newTong: { prestige: 8, wealth: 1280 },
  regard: { min: -5, max: 5, poach: -2, split: 1, cold: -2, warm: 2, splitMonthDays: 28 },
  buyout: { weeks: 6, richStep: 10000, richPer: 0.1, richCap: 0.5, cold: 1.25, warm: 0.9 },
  premiumMax: 0.35, // the most a runner asks over the market wage to be convinced
  notYet: 15, // persuasion under this: "not yet"
  clientChance: 0.2, // a client job in a tong's own district: the client mentions that tong wanted it (flavour only)
  driftChance: 0.04, // a young name moving tongs, per card per week
  // C4 (DESIGN.md 2026-11-09 "C4: rivals feel alive").
  cardBands: [30, 55], // a card's rating bands (rookie, pro, veteran): the same cut-offs as core/dossier.js tierForRating
  threadTimeout: 4, // weeks without a new beat before a story thread closes
  calmWeeks: 4, // Sundays out of the fold-risk condition that end a decline as "recovered"
  threadKeep: 24, // threads kept (open ones, then the newest closed ones)
  threadKeepPyramid: 96, // with the city pyramid's 72 tongs (2026-12-05)
  formerFreeWeight: 0.5, // between two free names of equal rating, the chance a former runner of ours is put forward first
  formerMax: 10, // names shown under "Gone elsewhere"
  formerMonday: 1, // former-runner lines per Monday
  threadMonday: 1, // continued-thread lines per Monday
};

// E1 (DESIGN.md 2026-11-14 "E1"; drafts/PROPOSAL-tong-depth.md section 2): houses have habits. A tong's habit is how
// it runs its people; it is hidden in state as an id and public on screen as a label and a line. First-pass wording.
export const HABITS = {
  grinder: { weight: 3, label: 'Grinder', line: 'Signs them young and cheap, and keeps the ones who last.', roster: [6, 8] },
  boutique: { weight: 2, label: 'Short table', line: 'A handful of names, all of them good, none of them cheap.', roster: [3, 4] },
  workshop: { weight: 2, label: 'Workshop', line: 'Ordinary hands, extraordinary kit.', roster: [4, 6] },
  oldhouse: { weight: 3, label: 'Old house', line: 'Keeps its people until they choose to go.', roster: [4, 6] },
};
export const HABIT_IDS = Object.keys(HABITS);
export const HABIT = {
  maxShared: 2, // at most this many active tongs with one habit
  stallAge: 24, stallWeeks: 26, stallGain: 2, // a name is stalled at this age with no rise of this much in this many weeks
  releaseGapWeeks: 4, // a house releases at most one name, and not twice inside this
  boutiqueBehind: 12, // a short table lets go whoever is this far behind its best
  workshopStalledAge: 30,
  grinderAge: 24, boutiqueNear: 5, workshopSteady: 30, fitTier: 8, // who a house wants
  workshopKit: 6, // a workshop's names count this much toward the house's own average
  buyoutBoutique: 1.3, // a short table's buyout, before the wealth and regard terms
  oldHousePremium: 0.1, // an old house's names ask this much more to be convinced (the premium cap is unchanged)
  oldHouseRetire: 3, // an old house's names retire this many years later
  trail: 3, // houses a card remembers
};
// E2 (DESIGN.md 2026-11-14 "E2"; drafts/PROPOSAL-tong-depth.md section 3): overreach. A house with a wage bill and an appetite
// can buy more than it can keep. First values; the sim gate (scripts/sim-tongs.mjs) is what tunes them.
export const REACH = {
  youngWeeks: 12, // a house this young cannot strain
  window: 4, // Sundays of bills and income kept
  coverWeeks: 8, // strained only while wealth is under this many weeks of bills
  stretched: 3, selling: 16, // strain that starts each beat
  calm: 4, // calm Sundays that end the story
  sellEvery: 2, // weeks between a selling house's releases
  sellBuyout: 0.75, // a buyout from a selling house
  brokeSundays: 2, // Sundays at zero wealth, while selling, that break a house
  keep: 3, // a broken house keeps this many names
  saleWeeks: 3, // a released name is open to us this long
  shopEvery: 8, // weeks between a house's shopping trips
  shopAt: 1.5, shopAtLoud: 1.2, // wealth over this multiple of the next hall's mark sends a house shopping (loud and boutique at the lower)
  shopFit: 8, // a name it buys is not further below its own average than this
  // With the city pyramid (2026-12-06; the one-house-in-the-city rule was made for a dozen tongs): at most this many houses start
  // selling a Sunday (the most strained first), one selling or broken house a division at a time, a year's rest after a house starts
  // selling before it may again; and a sale is ours to see from our division and the ones this far either side, or a house we watched.
  paced: { startsASunday: 1, restWeeks: 52, below: 0, above: 1 }, // we see sales from our division and the one above (step 3, 2026-12-06; was one either side)
};
// E3 (DESIGN.md 2026-11-14 "E3"; drafts/PROPOSAL-tong-depth.md section 4): what we know goes stale, watching a tong, the name they keep quiet.
// First values; the sim gate (scripts/sim-tongs.mjs) is what tunes them. First-pass wording is the owner's to rewrite.
export const WATCH = {
  staleWeeks: 12, // a read of a name loses a level for every this many weeks since the last good trip
  houseStaleWeeks: 8, // a read of a tong loses a level for every this many weeks
  houseMax: 2, // the most a tong can be read to
  days: 3, // a trip to watch a tong
  ageDays: [28, 182], // a read's age as a word: under the first "this month", under the second "last season", else "a long while"
  quietAge: 26, quietChance: 0.75, // a name that may be kept quiet: this young or younger, above the tong's average; the draw is a hash
  unsettledMax: 2, unsettledBehind: 6, // at most two names; at a short table, the one this far behind its best
  unsettledBuyout: 0.85, unsettledPremium: 0.05, // an unsettled name's buyout, and the premium points they ask less
  flushAt: 2, // a tong is flush when its wealth is over this multiple of the next hall's mark and nothing is open
  // Our own read against the Anchor's list (E3 rule 7; 2026-12-13 the top fifty): where we have seen they truly stand in the city,
  // against where the list puts them. Marked when the two differ by this many places or more.
  markGap: 8,
};
export const READ_AGE = {
  month: 'watched within the last month',
  season: 'watched within the last six months',
  long: 'not watched for six months or more',
};
export const HOUSE_STATE = { flush: 'Flush', steady: 'Steady', stretched: 'Stretched', selling: 'Selling' };
export const HOUSE_UNKNOWN = '?';
export const HOUSE_READ_TEXT = {
  none: 'We have street talk: who leads them, and the names people mention.',
  roster: 'We have a read on their runners, their finances and who they want to sign.',
  inside: 'We have a closer read, including who might be ready to leave.',
};
export const OTHERS_LINE = 'and runners we have not identified';
export const QUIET_LINE = 'a runner they keep quiet about';
export const UNSETTLED_LINE = 'Unsettled here. A lower offer could bring them over.';
export const LOOKING = {
  young: 'After young runners who will sign cheaply.',
  near: 'Looking for runners much like their own.',
  steady: 'After steady, proven runners.',
  local: 'Recruits locally, one signing a season.',
  any: 'Open to a runner who fits.',
  full: 'No room for another runner.',
};
export const SLATE_TAG = {
  flatters: 'Ranked too high',
  sells_short: 'Ranked too low',
};
export const SLATE_MARK = {
  flatters: 'From what we have seen, the list ranks them too high.',
  sells_short: 'From what we have seen, the list ranks them too low.',
};
// Persuasion's two parts in place of the old rank (owner, 2026-12-09; drafts/PROPOSAL-rank-from-division.md section 5.3;
// core/dossier.js persuasion). Each is capped at `cap`. Numbers set by docs/sims/persuasion-2026-12-09.md.
export const PERSUADE = {
  // Momentum: a name wants to join a tong going up. Our place on our table (1st, 2nd: the places that go up at the settle;
  // 3rd), and each rising month in the last `formMonths` of the table's form.
  momentum: { place: [8, 5, 2], up: 3, formMonths: 3, cap: 15 },
  // What the halls offer: each kind of room built anywhere in the tong (data/hallBuild.js PIECES),
  // more when it is in the hall of the name's own district.
  rooms: { kinds: ['clinic', 'bunks', 'canteen', 'den', 'lookout', 'stash', 'cyberdoc'], any: 2, home: 4, cap: 15 }, // the work board is for freelancers, not ours
  helps: 5, // a part this big or bigger is named on the signing read
};
// A failing house's head (owner, 2026-12-09: "yeah you should do that"): while their house is selling or broken (E2), its
// head, often the person who founded it, will listen. It costs more: the buyout times `buyout`, and `premium` more on their
// ask (over the usual cap). core/dossier.js approachFor; the Word says so (`head_signed`).
export const HEAD_DEAL = {
  buyout: 2,
  premium: 0.15,
  line: 'They built {tong}, or kept it standing. With it going under, they would come, at a price.',
};
/** The signing read's words for what drew a name to us (the parts of persuasion; ui/tongs.js renderLeadName). */
// The Word's kinds that are about a runner of ours and one of theirs.
export const FEUD_KINDS = ['roof', 'needle_theirs', 'needle_ours', 'respect'];

export const PERSUADE_TEXT = {
  lead: 'What draws them:',
  parts: { respect: 'the respect between them and one of our runners', momentum: 'a tong on the way up', rooms: 'what our halls have in them', homeRoom: 'what our hall in their district has in it', division: 'our place in the city', stars: 'the names on our crew', lead: 'a leader to follow', bed: 'a bed waiting', cash: 'money in the bank' },
  none: 'Nothing about us draws them yet; it comes down to the money.',
};
export const CHANGED_LINE = 'Things have changed since our last look.';
// A great hall (owner, 2026-11-29): Harbour Houses and Great Houses tongs (the top two divisions, 2026-12-09) show their hall at the top of their page (ui/greatHallArt.js).
// The line says in words what the picture shows; the picture itself is decorative.
export const GREAT_HALL = {
  tiers: ['harbour', 'great'], // the top two divisions (2026-12-09; were the City and Harbour ranks)
  line: 'A great hall: tiered roofs lit at the eaves, red lanterns at every corner, and the house seal turning over the street.',
};
export const WATCH_TEXT = {
  button: 'Watch this tong (three days)',
  busy: 'We already have someone watching them.',
  none: 'Nobody is free for three days.',
  done: 'We have our clearest read for now.',
  sent: {
    subject: '{op} is watching {name}',
    body: '{op} is spending three days watching {name}: who comes and goes, and what we can learn.',
  },
  ok: {
    subject: '{op} is back from watching {name}',
    body: '{op} brought back a clearer read on {name}. Their page has been updated.',
  },
  miss: {
    subject: '{op} is back: no clearer read on {name}',
    body: '{op} could not learn anything useful about {name}. Another attempt takes three days.',
  },
  gone: {
    subject: '{op} is back: {name} has closed',
    body: '{op} found that {name} has closed its front room. There is no tong left to watch.',
  },
};
// What a profile says once a name has been watched (level 1): the habit of the house they came from.
export const HABIT_NOTE = { workshop: 'Leans on the kit.', oldhouse: 'Has been there a long time.' };

// Rating words (core/rating.js ratingWord) → what the street says. {name} is the runner, {home} the
// district as it reads mid-sentence, {role} their trade.
export const RATING_WORDS = {
  standout: 'the best {role} in {home}',
  solid: 'steady, and trusted with real work',
  rising: 'on the way up',
  fading: 'past their best',
  green: 'a name to watch, one day',
};

export const FAME_LINE = { unknown: 'hardly known', known: 'known', respected: 'respected', elite: 'a big name', legend: 'a legend' };

// How a style reads on the screen: a label and one line.
export const STYLE_TEXT = {
  loud: { label: 'Loud', line: 'Likes to be seen, and heard.' },
  quiet: { label: 'Quiet', line: 'Prefers not to be noticed until it matters.' },
  corporate: { label: 'Corporate', line: 'Invoices first, and everything else after.' },
  street: { label: 'Street', line: 'Knows every lane of its patch.' },
};

// E0 screens (2026-11-14): words for the ladder, the strip, a story's pips and a track's dates. No digits.
export const SCREEN_TEXT = {
  nobody: 'nobody, yet',
  ours: 'Ours',
  moves: { let_go: 'Let go', signed: 'Signed', moved: 'Moved' },
  story: { decline: 'Slipping', founding: 'Opening', rise: 'Rising', overreach: { first: 'Stretched', second: 'Selling', third: 'Broken' } },
  sale: 'Let go lately', saleListed: 'For sale',
  beats: ['first', 'second', 'third'],
  when: { week: 'This week', month: 'This month', earlier: 'Earlier' },
  quietTrack: 'Nothing much said about them lately.',
};

// Beside the ladder, not on it (WORLD.md "The other tongs").
export const ELDER_LINE = 'The Brass Anchor Society is older than all of them, and nobody here is measured against it.';

// The Word: talk, never results (WORLD.md). Keys are `kind`; {tong} {home} {name} {division} fill in. A hall gained or
// lost is talked about as a hall (2026-12-09: the rank is the division, which only the settle moves).
export const WORD_TEXT = {
  took_work: ['{tong} took work in {home} off somebody else.', 'Word is {tong} has the contracts in {home} this month.', 'Somebody in {home} is paying {tong} now, and not the tong they used to pay.', 'They say {tong} is the name to call in {home} this month.'],
  name_travelling: ['{name} is a name people are passing round, and {tong} is not shy about it.', "They're saying {name}'s worth hiring. {tong} would agree.", '{name} was seen at the door of {tong}. Not for the first time.', '{tong} has found a seat for {name}, or the other way round.'],
  free_name: ['{name} is looking for a table to sit at.', '{name} is between tongs, for now.', 'Nobody has quite signed {name} yet.'],
  gone_quiet: ['{tong} has gone quiet lately.', 'Nobody has seen {tong} on a job in a while.', 'The lights at {tong} stay low these days.', "{tong} isn't taking calls, they say."],
  stepped_up: ['{tong} has opened another hall. People say it is going places.', '{tong} is carrying more weight than it did. Another hall, and the street has noticed.', "{tong} has been seen at tables it wasn't asked to before.", 'More doors open for {tong} than used to.'],
  slipped: ['{tong} has closed a hall. People are less sure of it.', "People who used to nod at {tong} don't, any more.", '{tong} is getting fewer calls than it did.', "{tong} has one hall fewer than it did, and fewer seats saved for it."],
  new_face: ['A new name in {home}: {name}, and nobody can say who taught them.', 'Somebody in {home} has a new runner, {name}, and is not saying where from.', '{name} is new in {home}. Give it a month.'],
  same_door: ['{tong} had people at the same door as yours in {home}.', "Somebody saw {tong} and your crew after the same job in {home}. Nobody says who blinked.", "{tong} wanted the same work in {home} as you did. It happens."],
  folded: ['{tong} has shut its front room.', 'The lights at {tong} are out for good, they say.', '{tong} is done. People are already asking who has its names.'],
  went_free: ['{name} is out of work. {tong} has no use for a runner any more.', '{name} left {tong} with a bag and no plan.'],
  formed: ['A new tong in {home}: {tong}, and {name} is behind it.', '{name} has put a name over a door in {home}: {tong}.'],
  cold_shoulder: ['{tong} has stopped nodding at us in the street.', "{tong} will remember who took their runner."],
  warm_nod: ['{tong} has been saying decent things about us.', "People at {tong} nod at us now. It counts."],
  your_name: ['People have started saying your name in {home}.', 'Somebody in {home} asked about your crew by name.', 'Your name came up in {home} today. Nobody said it was bad.'],
  // C4 threads: one story told in up to three beats (decline, founding, rise). Talk, never results.
  decline_begin: ['{tong} has given up a hall. People are watching to see whether it stops there.', '{tong} let a hall go this week. Nobody says why.', 'One of the halls {tong} used to keep has gone dark.'],
  decline_middle: ['{tong} is taking any work it can get now, and not asking who pays.', 'Word is {tong} has started saying yes to jobs it would have laughed at.', 'People in {home} say {tong} will take anything this month.'],
  decline_folded: ['It ended the way people said it would: {tong} has shut its doors.', '{tong} could not stop the slide. Its front room is empty.', 'The last hall {tong} was holding on to is gone. That is the end of {tong}.'],
  decline_recovered: ['{tong} has stopped sliding. People were wrong to write it off.', 'The lights at {tong} are steady again.', '{tong} is back on its feet. Nobody is calling it finished now.'],
  founding_begin: ['Somebody has hung a lantern over a door in {home}: {tong}. That is {name}\'s doing.', '{tong} is new in {home}. {name} is the face of it.', 'A new sign in {home}: {tong}, and {name} is the reason.'],
  founding_middle: ['{tong} has a front room in {home} and is keeping it open.', 'The door at {tong} stays open after dark now.', '{tong} is more than a rumour in {home}. It has a room, and a kettle.'],
  founding_end: ['{name} has joined {tong}. It is not just a sign over a door any more.', '{tong} has a name from outside now: {name}.', 'They say {name} went to {tong}, and not for the money.'],
  rise_begin: ['{tong} has another hall now, and is acting like it.', "The street is talking about {tong}'s new hall. Not all of it kindly.", '{tong} has grown a hall and people have noticed.'],
  rise_end: ['With {tong} climbing, people say it is picking up names. {name} is the latest.', "{tong} is making offers to other tongs' people. {name} took one.", 'The talk is that {tong} has money to spend on runners. {name} said yes.'],
  // Names you let go (C4.3): the street still remembers whose they were.
  former_signed: ['{name}, once a runner in your tong, has signed with {tong}.', 'You will remember {name}. {tong} has them now.', '{name} is at {tong} these days. They ran for you, once.'],
  former_tier: ['{name}, once a runner in your tong, has stepped up a level.', 'Bigger work is coming to {name} now. You may remember them.', 'Someone you let go is moving up: {name}.'],
  former_fame: ["People are saying {name}'s name more than they did. A runner in your tong, once.", '{name}, who used to work for you, is a bigger name than they were.', '{name} is getting known. Not thanks to you, but you were there first.'],
  former_free: ['{name}, once a runner in your tong, is out of work.', '{name} is between tongs again. You know the name.', 'Nobody holds {name} now. They used to run for you.'],
  // E1: names move for reasons. {from} is the house they left.
  let_go: ['{tong} has let {name} go. It does that.', '{name} is no longer one of the few at {tong}.', '{name} has been shown the door at {tong}, politely.'],
  landed: ['{name}, lately of {from}, has a seat at {tong}.', '{tong} has found room for {name}, who was at {from} not long ago.', '{name} walked out of {from} and into {tong}.'],
  kept_on: ['{tong} still has {name}, long after most would have moved them on.', 'Nobody at {tong} has ever told {name} to go.'],
  // E2: overreach. A house that bought more than it could keep; talk, never figures.
  overreach_begin: ['{tong} has been spending like a bigger tong than it is.', 'People say {tong} has more names than money.', '{tong} is paying for a table it may not be able to keep.'],
  overreach_selling: ['{tong} is letting names go, and not by choice.', 'The people at {tong} are looking for buyers, quietly, one name at a time.', '{tong} has started selling off its good names.'],
  overreach_broken: ['{tong} has run out. A hall is shut and most of the table is going.', 'It broke {tong} in the end: the doors are half closed and the names are loose.', '{tong} could not carry what it bought. Whoever is left is not saying much.'],
  overreach_steadied: ['{tong} has stopped selling.', 'The bills at {tong} are being paid again. It has stopped letting names go.', '{tong} has found its feet, with fewer names than it wanted.'],
  bought: ['{tong} paid {from} for {name}. Nobody is saying how much.', '{name} left {from} with a price on them, and {tong} paid it.', '{tong} bought {name} out of {from}. People are counting what that left.'],
  // C5: the Monday lead when the Book is published (the Anchor's slate), counted in the three lines.
  book_up: ["The Anchor's list of the city's fifty best runners is up in Old Town.", "The Anchor's elders have put up this month's list of the fifty best runners.", "This month's Anchor's list is up, and people are already arguing over who is placed too high."],
  // The city pyramid (step 2, 2026-12-05): the table moving around us, and the settle. {division} is a division's name.
  // The recruit intake (2026-12-06): new names on the street each month, and a talked-about one signing.
  intake_month: ['New names on the street this month. Nobody is talking about any of them yet.', 'A few new faces asking around for work this month.', 'Some new names on the street. Give it a few weeks.'],
  intake_talk: ['New names on the street this month, and the talk is about {name}, {origin}.', 'Word is the houses are circling {name}, {origin}, new on the street.', 'Everyone is asking about {name}: {origin}, and only just starting out.'],
  prospect_bought: ['{tong} has bought {name} from {from}. Young, and they think the best is to come.', '{name} is off to {tong}; {from} took the money.', 'Word is {tong} paid {from} to let {name} go. Nobody that young moves up that fast by accident.'],
  rookie_signed: ['{tong} has signed {name}, new on the street.', '{name} went to {tong} before the month was out.', '{tong} moved first on {name}.'],
  passed_us: ['{tong} passed us on the table this month.', 'Word is {tong} has climbed past us this month.', '{tong} is above us on the table now.'],
  we_passed: ['We passed {tong} on the table this month.', '{tong} is below us on the table now.', 'People have noticed: we are above {tong} this month.'],
  head_signed: ["{tong}'s head has walked out on the house. Word is another tong made the offer.", "{tong} has lost its head to another table. Nobody thought they'd go.", "The head of {tong} has left it. The ones still there are not saying much."],
  div_up: ['{tong} goes up to {division}.', '{tong} has earned a seat in {division}.'],
  // Our runners and other tongs' (core/feuds.js, 2026-12-22): needle, respect, and a roof. {runner} is ours, {name} theirs. Never who won.
  needle_theirs: ['{name} has been telling the noodle bar that {runner} only opens doors somebody else unlocked.', '{name} asked in front of everyone whether {runner} still does this for a living.', 'Somebody asked {name} about {runner}. {name} said "Who?" and then said it again, louder.', "{name} says {runner}'s best work is the way they tell it afterwards."],
  needle_ours: ['{runner} did an impression of {name} at the night stalls. It was a good one. {name} was two tables away.', '{runner} has been saying {name} is quick, for somebody who is always late.', '{runner} sent {name} a map with the way to work marked on it. People are still laughing about it.', 'Ask {runner} about {name} and you will be there an hour. None of it is praise.'],
  respect: ["{name} asked how {runner}'s last job went, and listened to the answer.", 'Someone at the night stalls was calling {runner} overrated. {name} told them to stop.', '{runner} and {name} shared a table at the noodle bar. The next table went very quiet.', '{name} was asked who is any good these days, and said {runner}.'],
  roof: ['{name} and {runner} went up to a roof this week. Neither of them is saying how it went.', 'People saw {runner} and {name} come down the same stairs late at night. Whatever it was, it is settled for now.', '{name} and {runner} settled something on a roof. Ask either of them about it and they change the subject.'],
  div_down: ['{tong} drops to {division}.', '{tong} could not hold its place; it is {division} for them now.'],
};

/** Fill a template. Pure formatting; the key choices live in core/rivals.js. */
export const fill = (template, vars) => template.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
/** One of rivalView's word entries as a line. The variant comes from the entry's own text, so it is stable. */
export function wordLine(entry) {
  const variants = WORD_TEXT[entry.kind] ?? [];
  if (!variants.length) return '';
  // `v` is a letter key from the view (a, b, c...); without one, a stable pick from the entry's own text.
  const seed = entry.v ? entry.v.charCodeAt(0) - 97 : [...`${entry.tong ?? ''}${entry.name ?? ''}${entry.kind}`].reduce((n, c) => n + c.charCodeAt(0), 0);
  return fill(variants[seed % variants.length], entry);
}

// Names a rival's runner never takes: canon people (WORLD.md), so nobody reads as one of them.
export const RESERVED_NAMES = ['Fung', 'Siu', 'Tang', 'Mak', 'Lo', 'Chow', 'Kwok', 'Ip', 'Tse', 'Ho', 'Lim', 'Po', 'Pang', 'Poon', 'Okonkwo', 'Rao', 'Szeto', 'Leung', 'Sarr', 'Pryce', 'Mila', 'Mateo', 'Prakash', 'Gurung', 'Zainab', 'Binta', 'Meena', 'Edith', 'Lourdes', 'Tariq', 'Wai-chiu', 'Joss'];

// A client's passing remark that a tong wanted this job (flavour; no effect). {client} {tong}.
export const CLIENT_RIVAL_TEXT = [
  '{client} mentions that {tong} wanted this one. "I would rather you."',
  '"{tong} asked about this," says {client}. "I did not like their answer."',
  '{client} lets slip that {tong} put in for the work first. It is yours now.',
];
// The same remark when the tong's real state is known (C4.1): a tong that is busy, or stretched. No digits.
export const CLIENT_RIVAL_MOOD_TEXT = {
  busy: [
    '{client} says {tong} would have taken this, but they have more work than hands right now. "So, you."',
    '"{tong} is overbooked," says {client}. "That is your luck."',
  ],
  stretched: [
    '{client} says {tong} would have been the first call once. "They are stretched now."',
    '"I used to give this to {tong}," says {client}. "I am not sure they are up to it any more."',
  ],
};
/** The remark for one job: the variant comes from the job's own id, so it never changes. `mood` is 'busy' or 'stretched' when the tong's state is known. */
export function clientRivalLine({ client, tong, jobId, mood = null }) {
  const seed = [...String(jobId)].reduce((n, c) => n + c.charCodeAt(0), 0);
  const list = CLIENT_RIVAL_MOOD_TEXT[mood] ?? CLIENT_RIVAL_TEXT;
  return fill(list[seed % list.length], { client, tong });
}

// Word kinds by how Monday treats them (C4.4): a story continuing, a name of ours, or ordinary talk.
export const THREAD_CONTINUES = ['decline_middle', 'decline_folded', 'decline_recovered', 'founding_middle', 'founding_end', 'rise_end', 'overreach_selling', 'overreach_broken', 'overreach_steadied'];
export const BOOK_LEAD = 'book_up';
export const FORMER_KINDS = ['former_signed', 'former_tier', 'former_fame', 'former_free'];

// Scouting and signing (C3b). {op} the scout, {name} the name they watched.
export const SCOUT_TEXT = {
  sent: { subject: '{op} is watching {name}', body: '{op} is out for two days to see what {name} can really do.' },
  ok: { subject: '{op} is back: a better look at {name}', body: '{op} came back with a better look at {name}. It is on their page now.' },
  miss: { subject: '{op} is back: nothing on {name}', body: '{op} lost {name} in the crowd and learned nothing. Another try would cost two more days.' },
  gone: { subject: '{op} is back: {name} has moved on', body: '{op} got there too late. Somebody else had already signed {name}.' },
};
export const POTENTIAL_TEXT = {
  peaked: "They've hit their wall. Any more will come slowly from here.",
  close: "They're nearly at their wall.",
  legend: 'Could be one of the best Lantern Bay has ever had.',
  special: 'Could be top-tier, the kind a crew builds its biggest jobs around.',
  strong: 'Will grow into the hard jobs, given the work.',
  some: 'A steady pair of hands, but the big jobs will always be a stretch.',
};
export const SCOUT_LEVEL_TEXT = {
  none: "We only know what the street says. A scout trip would show their stats.",
  seen: 'A first look. First looks can be wrong about how far they will go.',
  sharper: 'A fair read of how far they will go, though it could be a point off.',
  full: 'A sure read.',
};
export const SIGN_REASON = {
  head: "A head doesn't leave their tong while it stands. If it starts going under, that could change.",
  no_bed: 'No free bed in any hall.',
  no_cash: 'Not enough cash for the signing fee and any buyout.',
  not_yet: "Not yet. Our name doesn't carry far enough for them.",
  gone: 'Somebody else has signed them.',
};

// --- C5, the Anchor's Book (DESIGN.md 2026-11-09 "C5: the Anchor's Book", 2026-12-13 "the top fifty"; WORLD.md "The Anchor's Book") ---
// The elders' monthly ranking of the city's fifty best runners. Mostly how good each runner truly is (the hidden rating), moved a
// few places by recent form, fame, age, a lasting bias and a small monthly wobble. Ranks 1 to 50, in bands of ten. Numbers are tuning.
export const BOOK = {
  listSize: 50, bandSize: 10,
  ratingWeight: 1, // the score is mostly the rating (0-100)
  formWeight: 0.8, // form -5..5, so up to 4 points either way
  famePoints: { unknown: -1, known: 0, respected: 0.5, elite: 1, legend: 1.5 }, // the better known, a little higher
  ageTrend: [[24, 0.5], [34, 0], [44, -0.5], [99, -1.5]], // [up to this age, points]: the elders like the young
  biasSpread: 1.5, // a runner's lasting bias, from -spread to +spread (hashRng 'book-bias:' + runnerId)
  habitSkew: { workshop: 1 }, // E1: the list flatters a workshop's names (its kit makes them look better than they are)
  styleSkew: { loud: 1, quiet: -1, corporate: 0, street: 0 }, // loud tongs ranked a little high, quiet ones a little low
  wobble: 1, // a monthly +/- (hashRng 'book:' + absMonth + ':' + runnerId)
  watchMax: 5, prospectAge: 24, watchBelow: 10, goneMax: 3, // Ones to watch: this young, not in the top ten
  topRank: 10, upBy: 3, // Joss mentions one of ours entering the top ten, or climbing this many places
  leadsMax: 3, leadsLooseMax: 2, leadsMinRung: 0, // Joss's list-day note names up to three people we could get (2026-11-21), from this rung: from the start (2026-12-09; was Street rank)
};
// A runner's grade, beside their face (2026-12-13; ours too, and off the face, since 2026-12-22: docs/mockups/2026-12-22-clean-ranks): how good they are now against
// every runner in the city, by share of the city above them. S the top 5 in 100, A to 20, B to 45, C to 75, D the rest.
export const SCOUT_GRADE = { grades: ['S', 'A', 'B', 'C', 'D'], cuts: { S: 0.05, A: 0.2, B: 0.45, C: 0.75 } };

export const BOOK_TEXT = {
  moves: { up: 'Up {by}', down: 'Down {by}', new: 'New', returns: 'Back', steady: 'No change' },
  movesLong: { up: 'Up {by} since last month', down: 'Down {by} since last month', new: 'New on the list this month', returns: 'Back on the list this month', steady: 'Same place as last month' },
  // Joss, once per list, if one of ours climbed, reached the top ten, or is down as one to watch.
  joss: {
    subject: "The Anchor's list is up",
    intro: "The Anchor's elders have chalked this month's list of the city's fifty best runners. It's their judgement, not the truth, but people read it.",
    up: '{op} climbed {by} places, to number {rank}.',
    top: '{op} is in the top ten now, at number {rank}. Expect other tongs to start asking about them.',
    watch: 'The elders have {op} down as one to watch.',
    // 2026-11-21: names on the list we could actually get.
    free: '{name} is number {rank} on the list, and nobody holds their papers.',
    sale: '{name} is number {rank} on the list, and {tong} is letting runners go.',
    unsettled: "{name} is number {rank} on the list and isn't happy at {tong}.",
    rising: 'The elders have {name} at {tong} down as one to watch.',
    leadsOutro: 'Tap a name to see what we know of them.',
  },
  // Added to a rival's offer when the runner is on the list (wording only: the odds do not read the Book).
  poachNote: "Being on the Anchor's list made them a target.",
  empty: "The elders haven't chalked a list yet. They do it on the first Monday of each month.",
  note: "Once a month, the Brass Anchor's elders rank the city's fifty best runners. They go mostly by how good each runner is, then move them up or down for recent form and fame. Because it's their own judgement, some sit a few places too high and others a few too low. To see someone's stats, traits and how far they could grow, scout them yourself.",
  band: '{from} to {to}',
  // What a filter shows when nobody on the list fits it (2026-12-17).
  none: {
    all: 'Nobody is on the list yet.',
    ours: 'None of our runners made the list this month.',
    scouted: "We haven't scouted anyone on the list yet.",
    free: 'Nobody on the list is free this month. Every one of them is signed to a tong.',
  },
  line: "Number {rank} on the Anchor's list.",
  off: "Not on the Anchor's list this month.",
  short: '#{rank} on the list',
  letterNote: 'The letter beside a runner is their grade, from S down to D. A dash means we have not scouted them yet. See what each letter means.',
};
// The key that opens when a scout's letter is tapped (2026-12-13).
export const SCOUT_KEY = {
  title: 'What the letter means',
  intro: 'The letter beside a runner is their grade: how good they are right now, compared with every runner in the city. It counts their skills most, then their fame and the jobs they have done.',
  rows: { S: 'In the top 5 of every 100', A: 'In the top 20 of every 100', B: 'In the top 45 of every 100', C: 'In the top 75 of every 100', D: 'In the lowest 25 of every 100' },
  short: { S: 'top 5 in 100', A: 'top 20 in 100', B: 'top 45 in 100', C: 'top 75 in 100', D: 'lowest 25 in 100' },
  only: 'Runners in your tong always have a letter, and most start at D. A runner in another tong shows a dash until you scout them.',
  list: "The Anchor's list is something else: the elders' ranking of the fifty best, which can put someone a few places too high or too low.",
  close: 'Close',
};
