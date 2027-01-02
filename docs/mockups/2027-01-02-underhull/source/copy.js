// Every line the player reads in the underhull mockup. {n}: a runner's name; {c}: cash; {d}: which level; {g}: a weapon; {p}: a chance; {s}: a stat, or seconds.
export const LAYERS = {
  1: { name: 'The joined hulls', what: 'Families live and trade here, in old boats welded to the ship.' },
  2: { name: 'The drowned wrecks', what: 'A dangerous, flooded slum. The Hullcutters claim these wrecks and cut them up for steel.' },
  3: { name: 'The scrapper ground', what: 'Nobody lives here, but scrappers guard the metal and shipbreaking machines attack on sight.' },
  4: { name: 'The deep scrap', what: 'It’s dark, it never ends, and nobody controls the machines down here.' },
};
export const UI = {
  title: 'Under the Lucky Tide',
  intro: 'Send three runners down through the wrecks beneath the ship. They’ll explore on their own while you watch, and you can tap Bring them home at any time. The way down is different on every run, and there is always another level below.',
  start: 'Start from', back: 'When should they turn back?', send: 'Send them down', home: 'Bring them home', pick: 'Change where they start', again: 'Send them down again', fast: 'Faster', slow: 'Normal speed', out: 'Zoom out', in: 'Zoom in',
  meet: 'Tap an enemy to send your runners straight into that fight', meets: [['eels', 'Drain eels'], ['hounds', 'Tunnel hounds'], ['puppets', 'Puppets']],
  rules: [['any', 'When anyone is hurt'], ['bad', 'When someone is badly hurt'], ['call', 'When all three are badly hurt']],
  level: 'Level {d}', carrying: 'Carrying {c}', best: 'Your deepest run so far is level {d}.', passed: 'Passed', failed: 'Failed', check: '{s} check', won: 'Fight won', lost: 'Fight lost',
  fit: 'Fit', light: 'Hurt', bad: 'Badly hurt',
  ended: { called: 'You called them home', hurt: 'Someone was hurt, so they turned back', beaten: 'They were beaten and driven out' },
  half: 'They dropped half the money on the way out.', got: 'They brought home {c}', gear: 'Weapons found', gotGear: '{n} picks up a new weapon: {g}.', trained: 'Stats they trained', deep: 'They reached level {d}', none: 'None',
  note: 'This is a mockup with made-up runners and placeholder numbers, so nothing here affects your game.',
};
/** What somebody who lives there says as they pass. */
export const TALK = {
  1: ['Mind the gap, this boat isn’t quite joined to the next one.', 'If you’re going further down, eat something first.', 'We never switch the signs off, because it’s pitch dark down here without them.'],
  2: ['The water comes up twice a day, so we sleep on the top bunks.', 'The Hullcutters say this wreck is theirs, but we live in it.', 'Nobody checks your papers down here, which is why some of us came.'],
};
/** Just lying there. */
export const FINDS = {
  1: ['{n} finds {c} in an old cash tin.', 'A stallholder pays {n} {c} for carrying crates.'],
  2: ['{n} finds {c} worth of copper pipe washed in by the tide.', '{n} finds {c} behind a loose panel.'],
  3: ['{n} picks {c} worth of good metal out of a scrap pile.', '{n} finds {c} in the glovebox of a crushed car.'],
  4: ['{n} pulls {c} worth of parts out of a dead machine.', '{n} finds {c} worth of old circuit boards.'],
};
/** A stat decides it. see: what they come to. */
export const CHECKS = {
  lock: { see: 'A locked storeroom that nobody uses', pass: '{n} gets the storeroom open and finds {c}.', fail: '{n} can’t open the storeroom, so the crew moves on.' },
  deal: { see: 'A trader who is short of help', pass: '{n} talks the trader into paying {c} for an hour’s work.', fail: 'The trader doesn’t trust {n}, so the crew moves on.' },
  wade: { see: 'A walkway that is falling apart', pass: '{n} gets across the broken walkway and finds {c} on the other side.', fail: 'The walkway gives way, and {n} is hurt in the fall.' },
  toll: { see: 'A gang wants a toll', pass: '{n} talks the gang into letting the crew through.', fail: 'The gang won’t listen to {n}, and a fight starts.' },
  sick: { see: 'A sick family', pass: '{n} treats the sick family, and they patch up your runners in return.', fail: '{n} tries to help the sick family, but they need a real doctor.' },
  camp: { see: 'Scrappers asleep by a fire', pass: '{n} sneaks past the sleeping scrappers and takes {c} on the way.', fail: '{n} wakes the scrappers, and a fight starts.' },
  plate: { see: 'A steel plate blocking the way', pass: '{n} lifts the steel plate and finds {c} worth of good metal underneath.', fail: 'The steel plate slips, and {n} is hurt.' },
  gas: { see: 'Leaking gas tanks', pass: '{n} makes the leaking tanks safe and takes {c} worth of gas.', fail: 'One of the leaking tanks blows up, and {n} is hurt.' },
  still: { see: 'Machines standing still in the dark', pass: '{n} leads the crew past the machines without a sound.', fail: '{n} steps on a loose plate, and the machines wake up and attack.' },
  wire: { see: 'A live power cable', pass: '{n} follows the live cable to a fuse box and takes {c} worth of parts.', fail: 'The live cable gives {n} a bad shock.' },
  hounds: { see: 'Blind hounds listening for noise', pass: '{n} leads the crew past the tunnel hounds without being heard.', fail: '{n} makes a noise, and the tunnel hounds attack.' },
  puppets: { see: 'Empty work suits walking about', pass: '{n} hacks the empty work suits and switches them off.', fail: '{n} can’t switch off the empty work suits, and they attack.' },
  noise: { see: 'Something moving up ahead', pass: '{n} keeps calm, and the crew waits until the machine ahead has gone.', fail: '{n} panics and shines a light on the machine ahead, and it attacks.' },
};
/** A fight with no warning. */
export const FIGHTS = {
  cutters: { name: 'Hullcutters', see: 'The Hullcutters want everyone out of this wreck, and that includes your runners.' },
  gang: { name: 'Local gang', see: 'A gang says this part of the wrecks is theirs, and wants your runners gone.' },
  scrappers: { name: 'Scrappers', see: 'Scrappers think your runners are after their metal.' },
  stray: { name: 'Stray Herons', see: 'These Herons are old fishing droids that have gone wrong, and they grab at anything that moves.' },
  eels: { name: 'Drain eels', see: 'There are drain eels in the water, bred to give electric shocks and then dumped down here.' },
  hounds: { name: 'Tunnel hounds', see: 'Tunnel hounds are guard dogs bred without eyes. They hunt by sound, and they go for whoever is hurt worst.' },
  puppets: { name: 'Puppets', see: 'Puppets are work suits with nobody inside, and they’re still following old orders.' },
  ripper: { name: 'Ripper', see: 'A Ripper is still cutting up wrecks with nobody at the controls, and your runners are in its way.' },
  patchwork: { name: 'Patchwork', see: 'Several broken machines have joined themselves into one, and it’s coming for your runners.' },
  won: 'Your runners win the fight and take {c}.', lost: 'Your runners lose the fight and are driven out.',
};
/** The one that asks the player. */
export const STANDOFF = {
  title: 'Hullcutters are about to cut up a family’s home', body: 'The family are asking your runners for help, but the Hullcutters want your runners to keep walking.',
  fight: ['Fight the Hullcutters', 'If your runners win, the family will patch them up, but losing ends the run and costs half their money.'], talk: ['Talk them out of it', 'If {n} makes them leave ({p}% chance), the family will patch up your runners. If not, a fight starts.'], leave: ['Keep walking', 'Your runners avoid the fight, but the family will lose their home.'],
  wait: 'Choose within {s}s, or your runners will try talking.',
  talked: '{n} talks the Hullcutters into leaving, and the family patch up your runners.', fought: 'The Hullcutters run, and the family patch up your runners.', left: 'Your runners keep walking, and the cutting starts behind them.', failed: 'The Hullcutters won’t listen to {n}, and a fight starts.', thanks: 'You saved our home. Sit down and let us look you over.',
};
/** The door nobody explains. */
export const DOOR = { says: 'Everything down here is rusted through, except this door.', log: '{n} finds a clean white door with light around its edges. It has no handle and won’t open, so the crew moves on.' };
export const GEAR = ['Gangway shotgun', 'Torch laser', 'Jackknife bow', 'Crane slug gun'];
