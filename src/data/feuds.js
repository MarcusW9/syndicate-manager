// Runners and other tongs' runners: talk, unfinished business, respect, and settling it on a roof (drafts/PROPOSAL-rooftops.md,
// slice 1; DESIGN.md 2026-12-22). Numbers and words only; the rules are core/feuds.js. Every number is a first guess, checked with
// scripts/sim-feuds.mjs. The talk stays on work and pride: never family, looks, where someone is from, or a dead crewmate.

export const FEUD = {
  talkChance: 0.5, // a week's chance that one of our runners and one of theirs have a moment
  livePairs: 3, // needle, unfinished business and unproven respect at once: few, so the same names come back
  oldPair: 0.6, // with a live pair about, how often a moment is theirs and not a new pair's
  needle: 0.6, hotheadNeedle: 0.2, // how often a moment is needle and not respect; a Hothead on either side adds this
  needleTo: { district: 3, other: 2 }, // needle this many times is unfinished business; neighbours take longer to get there
  ours: 0.4, hotheadOurs: 0.25, // how often our runner starts it
  bookReach: 5, ratingReach: 15, // close on the Anchor's list; a stranger from the same district is about as good as ours
  weight: { book: 4, former: 3, district: 1 }, // what brings two people together
  friendly: 0.5, // respect, spoken again: how often it comes with a friendly challenge
  dueDays: [7, 14], // from the matter being open to someone asking for a roof
  rematchDays: [7, 60], // into the next season
  everyDays: 28, // one challenge a month at most, whatever it came from
  answerDays: 7,
  coolDays: { needle: 56, respect: 112 }, // nothing said for this long and it is forgotten
  dropLoyalty: -4, // told to drop it, or left without an answer
  standing: 6, // a win: as for a job at their level (STANDING.atLevel)
  dinner: 200, // what losing costs us
  fatigue: 20,
  persuasion: 15, // respect: that runner is easier to sign
  // The fight itself (slice 2, 2026-12-23; core/roofduel.js). Both runners are read by the fight engine's own runnerOf, so health, a hit's size, armour,
  // close-weapon extras and the wound are the engine's; these are what one against one adds.
  duel: {
    perPoint: 0.04, // a point of attack over dodge, on the chance to hit (a job fight's is 0.05)
    gap: 6, // attack over dodge counts up to this many points either way
    dose: 0.05, // a hit that lands puts the whole knockout dose in this often, whatever health is left: nobody is ever safe on a roof
    dulled: 0.5, // dulled rounds and blunt wood: a weapon keeps this share of what it hits harder than bare hands do
    calls: { // what the player tells them: hit and open are added to our chance and to theirs; counter is the chance to answer a miss up close
      press: { hit: 0.12, open: 0.12, counter: 0 },
      read: { hit: 0, open: 0, counter: 0.12 },
      wait: { hit: -0.14, open: -0.14, counter: 0.3 },
    },
    theirCounter: 0.12, // theirs always read ours
    close: 0.5, // the winner under this share of their health: it was close, and it ends in respect
    rounds: 24, // a backstop: then whoever has more of their health left
    odds: 200, // fights played to say "about n in 10"
    pro: 30, veteran: 55, // from these ratings a rival brings a real weapon, and then a heavy one
    // Abilities on a roof (slice 3, 2026-12-31), for both sides, each once a fight. No fire or poison up here, and nothing that needs a second runner or enemy.
    abilities: ['counter', 'pinningShot', 'knockedBack', 'iceRounds'],
    // Three against three, set up between two tongs: FEUD.team below.
    someKnow: 0.5, // from `pro` up to `veteran`, how many rivals have one; from `veteran` everyone with the stats for it
  },
  // Three against three (2027-01-02; core/roofteam.js the fight, core/tongduel.js the challenge). Everything not here is `duel`'s.
  team: {
    size: 3,
    calls: ['each', 'gang'], // one rival each, or two on one and the third holding off the rest
    open: 0.2, // added to the chance of a runner nobody is fighting: what two on one costs
    crowd: 0.14, // off the chance of each of two on the same one: they get in each other's way
    togetherHit: 1.25, // two on the same one, both at once: this much of the harder of their blows, and it always lands. Once a side
    rounds: 40, // a backstop, as above
    odds: 200,
    from: 42, everyDays: 56, chance: 0.1, // the first day a tong may ask, the least days between two, and a day's chance after that
    apart: 7, // days from a one against one, either way
    fair: [0.35, 0.7], // what our three best fighters' chance has to be for a tong to ask: nobody sets up a duel that is no contest
    look: 12, fights: 60, // how many threes around an even fight are tried for that, over this many fights each
    dinner: 500,
  },
};

export const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);

// {rival} is theirs, {runner} is ours, {tong} is their tong.
export const FEUD_TEXT = {
  // The state of things, on both pages.
  state: {
    needle: 'Trash talk',
    unfinished: 'Unfinished business',
    respect: 'Respect',
    rivalry: 'Rivalry',
  },
  why: {
    split: '{runner} offered {rival} half a job and got a shove in the doorway for it.',
    raceLost: '{runner} and {rival} reached the same door at once on a job, and it ended in a brawl.',
    raceWon: '{runner} and {rival} were after the same job, and {runner} got there first.',
    walked: '{runner} left a job to {rival}, who keeps bringing it up.',
    deal: '{runner} and {rival} split a job, and both kept their word.',
    book: "The Anchor's list put {runner} and {rival} close together, and both of them have read it.",
    former: '{rival} used to run with our tong, and {runner} knows the name.',
    district: '{runner} and {rival} drink in the same places and keep running into each other.',
    close: '{runner} and {rival} fought on a roof, and there was very little in it.',
    beatThem: '{runner} beat {rival} on a roof, and it was not close.',
    beatUs: '{rival} beat {runner} on a roof, and it was not close.',
  },
  ask: { subject: '{runner} wants to settle it with {rival}', body: "{why} There's bad blood between them now, so {runner} has found a roof where they can fight it out, one against one. {rival} has already said yes." },
  asked: { subject: '{rival} is calling {runner} out', body: "{why} There's bad blood between them, and now {rival} of {tong} wants to fight it out on a roof, one against one. {runner} is keen to go." },
  friendly: { subject: '{rival} has a friendly challenge for {runner}', body: "{why} Now {rival} of {tong} wants to see which of them is better, one against one on a roof. There's no bad blood in it and the loser buys dinner, so {runner} is keen to go." },
  rematch: { subject: '{rival} and {runner}, once more', body: '{why} That was last season, and now {rival} of {tong} is ready to meet {runner} on the same roof one last time. Win or lose, after that it is finished.' },
  go: 'Let them settle it', // not "Let them go": on an offer from another tong that means leaving us
  press: 'Tell {runner} to press hard',
  wait: 'Tell {runner} to let {rival} come',
  drop: 'Tell them to drop it',
  goLine: "A win raises {runner}'s standing, while a loss costs a light wound and a {dinner} dinner.",
  pressLine: 'Both of them land more hits and it is over sooner, which helps if {runner} is the weaker fighter.',
  waitLine: 'Both of them land fewer hits, but {runner} gets more chances to answer a miss, which helps if {runner} is the better fighter.',
  dropLine: 'It ends here, but {runner} will not like it.',
  dropCost: '−{n} loyalty', odds: 'about {n} in 10 to win',
  foot: "Nobody dies, because both sides load knockout doses, but a runner who goes comes back tired and can't take a job today. If you don't answer by day {day}, the matter is dropped and {runner} loses {n} loyalty.",
  // What happened.
  won: { close: '{runner} beat {rival}, but only just, and they walked down the stairs together.', onesided: '{runner} beat {rival} and it was not close, so {rival} will want another go.', friendly: "{runner} beat {rival} and it was not close. There's no bad blood, though, and {rival} bought dinner." },
  lost: { close: '{rival} beat {runner}, but only just, and they talked all the way down the stairs.', onesided: '{rival} beat {runner} and it was not close, so {runner} will want another go.', friendly: "{rival} beat {runner} and it was not close, but there's no bad blood between them." },
  lastRound: { won: '{runner} beat {rival}, and both of them know that was the last time.', lost: '{rival} beat {runner}, and both of them know that was the last time.' },
  cost: 'Losing cost us a light wound and {dinner} for dinner.',
  dropped: '{runner} let it go because you said so, and is not happy about it.',
  lapsed: 'You never gave {runner} an answer, so nobody went, and {runner} took it badly.',
  gone: 'Nothing came of it.',
  // The fight, watched (ui/roofduel.js). {a} does it, {b} has it done to them.
  watch: {
    start: 'Knockout doses only, so nobody dies up here.',
    shot: { hit: ['{a} catches {b} on the move.', '{a} picks the moment, and the shot lands.'], miss: ['{a} fires at where {b} was a moment ago.', '{b} is already moving, and the shot goes wide.'] },
    swing: { hit: ['{a} finds a gap and lands one.', '{a} steps in close and connects.'], miss: ['{b} sees it coming and blocks it.', '{a} is fast, but {b} reads it.'] },
    rush: { hit: ['{a} runs straight in and lands a hit.', '{a} is on {b} before {b} can react.'], miss: ['{a} comes in hard, but {b} is ready for it.'] },
    counter: { hit: ['{b} misses, and {a} makes it count.'], miss: ['{a} tries to hit back, but {b} blocks it.'] },
    ko: '{b} goes down, out cold but breathing easy.',
    strong: 'Clean hit', dose: 'Full dose', counter_: 'Hits back', missed: 'missed',
    // Abilities (2026-12-31): the word over the fight, and the line under it. "Counter" is the ability's word, so an ordinary answer up close is "Hits back".
    answer_: 'Counter', pinned: 'Pinned', knocked: 'Knocked back', chilled: 'Chilled', frozen: 'Frozen',
    answer: { hit: ['{b} misses, and {a} is already there with a hard blow.'] },
    lost: { pin: '{a} is down on one knee and loses a turn.', ice: '{a} is frozen solid and loses a turn.', knock: '{a} loses a turn getting steady again.' },
    ours: 'Your rooftop', theirs: 'Their rooftop', damage: 'Damage', landed: 'Landed',
    again: 'Watch it again', skip: 'Skip', done: 'Done', pause: 'Pause', play: 'Play', fast: 'Faster', normal: 'Normal speed', label: '{runner} against {rival}, on a roof',
  },
  // Before the answer: what each of them can do up there (each ability once a fight, FEUD.duel.abilities).
  roof: {
    title: 'Abilities on the roof', none: '{name} has no ability they can use in this fight.',
    unknown: "We haven't scouted {name}, so we don't know which ability they have, if any. The odds above already take it into account.",
    foot: 'Most abilities don\'t work on a roof, so only the ones that do are listed here.',
    rules: {
      counter: 'The first time the other runner misses, {name} answers at once with a hard blow that always lands.',
      pinningShot: 'The first hit that doesn\'t knock the other runner out pins them, and costs them their next turn.',
      knockedBack: "With a shotgun, {name}'s first hit up close throws the other runner across the roof, and costs them their next turn. Two runners with guns never get that close, so it only works against a close fighter.",
      iceRounds: "Every hit from {name} chills the opponent. After one of those hits freezes someone, {name} can't chill anyone again for the rest of the fight.", // its first "chills" opens the box below
    },
    chilled: "A chilled opponent is slowed and always moves last. The chill wears off after the next round, but if another hit chills them before then, they become frozen and can't move for their next attack.",
    page: '{name} can use {ability} in a rooftop fight.', keeps: '{name} used {ability} in a rooftop fight, and will still have it if they sign with us.',
  },
  // Three against three, set up between two tongs (core/tongduel.js). {them} and {us} are three names, {down} whoever of ours was knocked out.
  team: {
    subject: '{tong} wants a rooftop duel', body: '{tong} has asked our tong for a rooftop duel, three runners against three. They are sending {them}. Pick three of our runners to meet them, or turn it down.',
    pick: 'Who goes', picked: '{n} of 3 picked', pickFirst: 'Pick three runners first.', full: 'You already have three. Tap a picked runner to leave them out.', few: 'You need three runners for this, but fewer than three can go today.',
    each: 'Take one rival each', eachLine: 'Each of our runners fights one of theirs, and whoever wins first helps a teammate.',
    gang: 'Two on one first', gangLine: "Two of our runners start on the same rival to finish that fight sooner, but they get in each other's way and each hits less often. That also leaves one rival with nobody to fight them, so that rival hits more often.",
    no: 'Turn it down', noCost: 'free', noLine: 'Nobody goes, and {tong} thinks no less of us.',
    foot: "Nobody can die, but a runner of ours who's knocked out takes a light wound, even if we win. All three come back tired and can't take a job today. Winning raises their standing, but losing costs {dinner} for dinner.",
    rules: 'How three against three works', together: 'Together', step: 'Steps in',
    rulesList: ['Together: two runners fighting the same opponent hit at the same moment, and it always lands. Each side can do this once a fight.', 'Steps in: when a hit would knock a runner out, a teammate healthy enough to stay standing takes it instead. Each side can do this once a fight. Nobody can step in against Together or Counter.'],
    unknown: "We haven't scouted {names}, so we don't know which abilities they have, if any. The odds already take this into account.",
    gone: 'The duel is off, because one of their runners has left {tong}.', lapsed: 'You never answered {tong}, so the duel is off.', refused: 'You turned {tong} down, and nobody took it badly.',
    won: '{us} beat {tong} on the roof, and {tong} bought dinner.', lost: '{tong} beat {us} on the roof, and dinner cost us {dinner}.',
    hurtOne: '{down} was knocked out and has a light wound.', hurtMany: '{down} were knocked out and have light wounds.',
    history: { won: 'won a rooftop duel against {tong}', lost: 'lost a rooftop duel against {tong}' },
    label: 'Three of our runners against three of theirs, on a roof', standing: 'Still standing',
    watch: { together: ['{a} and {g} hit {b} from both sides at once.'], step: ['{b} steps in front of {g} and takes the hit.'] },
  },
  history: { won: 'beat {rival} on a roof', lost: 'lost to {rival} on a roof', dropped: 'was told to drop it with {rival}' },
  word: 'Have a word with {runner}', wordLine: '{runner} drops it, and loses {n} loyalty.',
  title: 'Runners in other tongs',
  titleTheirs: 'History with our runners',
};
