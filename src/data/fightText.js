// Engine 2's wording (owner's text, Task 13, 2026-11-11). Each line the fight plays carries a `key` and its
// slots; core/fighttext.js lineText fills them. Nothing in core/ reads these strings, so the wording can change
// without touching the rules. Voice: the round feed and threats are present tense; the end causes are past tense;
// the report's event log reuses the feed lines as they are. No damage numbers in hit lines.
//
// Slots are {name}. {n:one|many} switches on a count ("{n} {n:shot|shots}"). A line starts with a capital whatever
// its first slot. {enemy} is a kind word and its number ("security officer 2"); {kind} is the kind word alone.
// Slots that carry their own unit (the screens fill them): {chance} "60%", {hp} "20 HP" (engine 2 counts in HP since 2026-11-18).

export const FIGHT_TEXT = {
  // Enemy kind words (a single one; the feed adds its number)
  // Who a call says is coming for the crew (the backup call, 2026-12-22; the owner: name the side, never "their people", else "the enemies").
  'foes.drones': 'drones',
  'foes.corp': 'corporate security',
  'foes.corpDrones': 'corporate security and their drones',
  'foes.police': 'the police',
  'foes.hired': 'hired guns',
  'foes.enemies': 'the enemies',
  'wayout.inside': 'The alarm is still going on floor {floor}, and the way to the lift is blocked by {foes}.',
  'kind.hired': 'hired gun',
  'kind.corp': 'security officer', // corporate security, never guards (the owner's rule; everywhere since 2026-12-20, was "security guard" off a tower floor)
  'kind.drone': 'drone',
  'kind.enforcer': 'enforcer',
  'kind.police': 'police officer',
  'kind.secforce': 'corporate security',
  'kind.gunDrone': 'gun drone', // drone variety (2026-12-06): Claude's placeholders, the owner's to word
  'kind.houndDrone': 'hound drone',
  'kind.swarmDrone': 'drone swarm',
  'kind.riotPolice': 'riot officer', // police variety (2026-12-10): Claude's placeholders, the owner's to word
  'kind.policeDrone': 'police spotter',
  'kind.collector': 'collector', // raids in waves (2026-12-15)
  'kind.wrecker': 'wrecker', // the Lucky Tide's (2026-12-31)
  'kind.cutter': 'cutter',
  'kind.breaker': 'Shipbreaker',
  'kind.redPole': 'Red Pole',
  'kind.whiteFan': 'White Paper Fan',
  'kind.policeGunDrone': 'police gun drone',
  'kind.juggernaut': 'Juggernaut',
  // A boss is one of a kind: the feed names it without a number (core/fighttext.js enemyName).
  'kind.breaker.one': 'the Shipbreaker',
  'kind.redPole.one': 'the Red Pole',
  'kind.whiteFan.one': 'the White Paper Fan',
  'kind.policeGunDrone.one': 'the police gun drone',
  'kind.juggernaut.one': 'the Juggernaut',
  // The same, plural (the plan's "likely enemies" line)
  'kind.hired.plural': 'hired guns',
  'kind.corp.plural': 'security officers',
  'kind.drone.plural': 'drones',
  'kind.enforcer.plural': 'enforcers',
  'kind.police.plural': 'police officers',
  'kind.secforce.plural': 'corporate security',
  'kind.gunDrone.plural': 'gun drones',
  'kind.houndDrone.plural': 'hound drones',
  'kind.swarmDrone.plural': 'drone swarms',
  'kind.riotPolice.plural': 'riot officers',
  'kind.policeDrone.plural': 'police spotters',
  'kind.collector.plural': 'collectors',
  'kind.wrecker.plural': 'wreckers',
  'kind.cutter.plural': 'cutters',
  'kind.policeGunDrone.plural': 'police gun drones',
  'kind.juggernaut.plural': 'Juggernauts',
  // The director's spotlights (DRAFT sentences so the keys read; the owner writes the wording, content question 1; Slice 1). Slots: {who}, {target}, {n}, {round}.
  'director.streak': '{who} drops {n} in two rounds.',
  'director.shieldWall': '{who} covers {target} again.',
  'director.lastStand': '{who} keeps fighting on almost nothing.',
  'director.clutchHack': '{who} finishes the hack in round {round}.',
  'director.clutchBurn': '{who}\'s fire finishes it with the crew on the ropes.',
  'director.clutchVector': '{who}\'s hack finishes it with the crew on the ropes.',
  'director.denied': '{who} stops {n} radio calls.',
  'director.carryHome': '{target} is carried out.',
  // The live battle view (DRAFT wording so the keys read; the owner writes the final text). The pace chips, and the short
  // marks that float over a token on the map (each is also in the round's feed lines).
  'pace.label': 'Pace',
  'pace.fast': 'Fast',
  'pace.watch': 'Watch',
  'pace.resolve': 'Resolve',
  'pace.fastNote': 'Fast: the next round plays on these orders by itself. Change orders or pick Watch to stop and decide.',
  'stage.hit': 'Hit',
  'stage.pinnedDown': 'Pinned down', // Suppress landed on this group (2026-12-10; the bow's pin is stage.pinned)
  'stage.halfAim': 'Shots at half', // under Pinned down: what a landed Suppress does this round
  'stage.inOpen': 'In the open', // over a runner who steps out of cover to suppress
  'stage.down': 'Down',
  'stage.killedBar': '{who} · KILLED', // the bar's line when a runner dies (ui/fightstage.js FALL, 2026-11-28)
  'stage.deathsDoor': "AT DEATH'S DOOR", // the tag on a runner who goes down at death's door
  'stage.out': 'Out',
  'stage.absorbed': 'Armour',
  'stage.cracked': 'Cracked',
  'stage.jammed': 'Jammed',
  'stage.jamFail': 'No lock',
  'stage.firstArrow': 'First arrow', // over a Stringer as they loose before the fight starts (2026-12-07)
  'stage.pinned': 'Pinned', // where a pinned body's aim broke (Pinning Shot, 2026-12-07)
  'stage.shorted': 'Shorted', // a machine Surge Arrow put out for its next action (2026-12-07)
  'stage.chilled': 'Chilled', // over a body Ice Rounds frosts (2026-12-11)
  'stage.late': 'Shot held', // over an enemy Ice Rounds chilled: its shot comes a round late (2026-12-11)
  'stage.frozen': 'Frozen', // where a frozen body's held aim snapped (Ice Rounds, a second chill)
  'stage.brittle': 'Brittle', // under Frozen: the next hit lands double and shatters it
  'stage.neverFired': 'Never fired', // a chilled enemy went down with its held shot still to come
  'stage.shatter': 'Shatter', // a brittle body breaks under a hit
  'stage.alarm': 'The alarm is up',
  'stage.arriving': '+{n} arriving',
  'stage.pierced': 'Pierced',
  'stage.headshot': 'Headshot', // the sniper's strong hit (2026-12-09)
  'stage.glass': 'Glass \u00b7 half cover', // the pane in front of whoever stands at it (2026-12-21)
  'stage.glassBroken': 'Glass broken \u00b7 in the open',
  'stage.moving': 'Moving', // the sniper slips off a threatened perch
  'stage.missed': 'Missed',
  'stage.offPerch': 'Off the perch',
  'stage.patchStable': 'STABLE',
  'stage.patchHurt': 'STILL HURT',
  'stage.stabilised': 'STABILISED',
  'stage.stabFailed': 'NOT STABLE',
  'stage.van': '{ride}',
  'stage.vanHeld': 'HELD +{n}',
  'stage.vanLeft': 'LEFT BEHIND',
  'stage.vanLeaving': 'LEAVING',
  'stage.vanGone': 'GONE',
  'stage.flanked': 'Flanked',
  'stage.special': '{who} cuts loose.',
  // A special move's title over the map (data/fightLooks.js SPECIAL_MOVES; draft text, the owner's to write).
  'stage.special.ricochet': '{who} lines up a ricochet.',
  'stage.special.slash': '{who} commits to the strike.',
  'stage.counter': 'COUNTER', // the word over the Counter's blow on the map (draft, 2026-12-01)
  'stage.special.ping': '{who} sends out a ping.',
  'stage.special.through': '{who} looks for the one behind.',
  'stage.special.beam': '{who} holds the beam and banks it.', // Ricochet from a Liner (2026-12-10, draft)
  'stage.special.overcharge': '{who} dumps the cell into one beam.', // draft, 2026-12-10
  'stage.slug': 'Slug', // over the shotgun as its Slug fires (2026-12-17)
  'stage.barrels': 'Both barrels', // over the shotgun as Both Barrels fires (2026-12-17)
  'stage.knocked': 'Knocked back', // on an enemy the shotgun knocked back (2026-12-17)
  'stage.coverDown': 'Cover down',
  'stage.overcharge': 'Overcharge', // over a Liner as it fires its Overcharge (2026-12-10)
  'stage.ready': 'Ready', // over a runner whose special move came back (Adrenaline Rush, 2026-12-14)
  'stage.payback': 'Payback', // over the runner who answers a shot at another (2026-12-24)
  'stage.gotYou': 'I’ve got you', // over the runner who took the shot, as the one they covered shoots back (2026-12-24)
  // Round feed (one per thing that happens)
  'arrive': '{kind} {n} arrives.',
  'pressure': '{kind} {n} joins the fight.',
  // Slice 3 (draft text, the owner's to write): a wave arrives; an arrival spends its first round coming in (no shot); the round screen's tag for it.
  'wave': '{kind} {n} arrives with the wave.',
  'raidBoss': '{enemy} arrives with the last wave.', // a big raid's boss (2026-12-15)
  'approach': '{enemy} is coming in and cannot shoot this round.',
  'view.approaching': 'Still coming in, so it cannot shoot this round',
  // An enemy card's statuses (2026-11-19, Claude's drafts, the owner's to rewrite; drafts/writing-tasks.md). The label is always shown, the text
  // opens on a tap. {hp}: the tick ("10 HP"); {n}: ticks left; {extra}: an exposed hit's extra HP; {word}: the payload's log word.
  'view.status.infected': 'Infected · {hp} a round',
  'view.status.infected.textRounds': 'The {word} deals {hp} at the end of each round, {n} more times.',
  'view.status.jumps': 'If this enemy falls, the infection can jump to another in the same group.',
  'view.status.infected.textFall': 'The {word} deals {hp} at the end of each round until this enemy falls.',
  'view.status.infected.textLast': 'The {word} deals {hp} at this round\'s end, then the infection ends.',
  'view.status.burning': 'Burning · {hp} a round',
  'view.status.burning.textRounds': 'Takes {hp} at the end of each round, {n} more times. Fire never spreads to others.',
  'view.status.burning.textFall': 'Takes {hp} at the end of each round until this enemy falls. Fire never spreads to others.',
  'view.status.burning.textLast': 'Takes {hp} at the end of this round, then the fire goes out. Fire never spreads to others.',
  'view.status.marked': 'Marked',
  'view.status.marked.text': 'Does nothing on its own. Sets up Breacher and Rout, and counts as a status for skills that need one.',
  'view.status.exposed': 'Exposed',
  'view.status.exposed.text': 'The next hit this enemy takes ignores its armour plate and uses up Exposed.',
  'view.status.exposed.textExtra': 'The next hit ignores its armour plate, deals {extra} more and uses up Exposed.',
  'view.status.shaken': 'Shaken',
  'view.status.shaken.text': 'Counts as already gone when its group decides whether to run.',
  'view.status.knocked': 'Knocked back', // Knocked Back, the shotgun's (2026-12-17)
  'view.status.knocked.text': 'A shotgun blast drove them from their spot. For one round their cover counts a step worse.',
  'view.status.pinned': 'Pinned',
  'view.status.pinned.text': 'Loses its next action: this round\'s if it has not acted yet, otherwise next round\'s.',
  'view.status.chilled': 'Chilled',
  'view.status.chilled.held': 'Chilled · shot held',
  'view.status.chilled.late': 'Chilled · firing late',
  'view.status.chilled.text': 'This enemy’s next action comes a round late. Another chilling hit before then freezes any enemy but a boss.',
  'view.status.chilled.textHeld': 'This enemy’s action is held, and comes next round instead of a new one. Another chilling hit before then freezes any enemy but a boss.',
  'view.status.chilled.textLate': 'The action this round is the one held from last round. Another chilling hit before the enemy acts freezes any enemy but a boss, and the action is lost.',
  'view.status.frozen': 'Frozen · brittle',
  'view.status.frozen.text': 'It loses its next action. The next hit on it ignores its armour, lands double and shatters it. It thaws a round after the lost action.',
  'view.threat.late': 'This is the shot it held from last round.',
  // The owner's wording (2026-11-19): a runner's hit, on the round screen and the weapon card (there with its first letter lower-cased).
  'view.hit': 'Deals {hit} HP ({strong} on a critical hit)',
  // The owner's wording (2026-11-19): a vest's soak, on the armour card (first letter lower-cased there when it follows another line).
  // {soak} comes from core/fight.js soakOf, never a separate sum.
  'view.soak': 'Takes {soak} HP off every hit (a hit still deals at least 1 HP)',
  'standbyOut': '{who} steps out to help.',
  'reinforceIn': '{who} gets there and joins the fight.',
  // A runner nobody sent for (2026-12-25, drafts/OPTIONS-core-loop.md G2): the feed's reason by how they were near, and the banner over the map.
  'uncalled.home': '{who} lives two streets away, heard the shooting and came to help.',
  'uncalled.passing': '{who} was passing through the district, heard the shooting and came to help.',
  'uncalled.partner': '{who} was nearby, heard {partner} was in trouble and came to help.',
  'uncalled.inside': '{who} was nearby, heard there was trouble on floor {floor} and came up to help.',
  'uncalled.title': 'A runner from your tong was close by',
  'uncalled.say': 'Thought you could use a hand.',
  'uncalled.sayPartner': "Did you think I'd sit this one out, {partner}?",
  'neighbourLeft': '{who} has done what they could, and gets back indoors.',
  'shotGuest': '{enemy} hits {who}, who drops out of the fight with a light wound.',
  // Help sent for in a big raid (2026-12-15; the owner's "rohan comes" moment; reviewed by the skill-text-reviewer).
  'helpCalled': 'Help is on the way: {who} will be here in {n} rounds.',
  'helpCalledOne': 'Help is on the way: {who} will be here next round.',
  'helpCalledAlso': '{who} will be here in {n} rounds.',
  'helpCalledOneAlso': '{who} will be here next round.',
  'helpCalledAuto': 'With {target} hit, the crew sends for help.',
  'helpIn': '{who} comes through the back door and joins the fight.',
  // A fight on a tower floor (inside floors slice 4, 2026-12-19; the mockup's words, docs/mockups/2026-12-19-inside-fights/README.md
  // "The words", reviewed again by the writer-reviewer): used only on a floor (core/fight.js b.inside), in place of the lines above.
  // {floor} is the floor's number. The help comes by the floor's own way (site.fight.helpWay); arrivals by the service lift (odd
  // numbers) or the stairs (even), as the map brings them in.
  // Glass as cover, step 3 (2026-12-21): a landed shot on someone at a pane shoots it out (core/fight.js).
  'glass.runner': '{enemy}\u2019s shot shatters the glass in front of {target}. {target} is in the open now.',
  'glass.runnerDown': '{enemy}\u2019s shot shatters the glass in front of {target}.',
  'glass.enemy': 'The glass in front of {enemy} shatters and leaves them in the open.',
  'glass.enemyDown': 'The glass in front of {enemy} shatters.',
  'inside.goal': 'Hold the {room}', // the target room's word below (2026-12-20: was always the server room)
  'inside.room.server': 'server room',
  'inside.room.study': 'study',
  'inside.room.records': 'records room',
  'inside.helpIn.lift': 'The lift opens on {floor} and {who} steps out into the fight.',
  'inside.helpIn.liftMany': 'The lift opens on {floor}, and {who} step out into the fight.',
  'inside.helpIn.stairs': '{who} kicks open the stairwell door and joins the fight.',
  'inside.helpIn.stairsMany': '{who} come through the stairwell door and join the fight.',
  'inside.helpCalled': 'Help is coming up: {who} will be on floor {floor} in {n} rounds.',
  'inside.helpCalledOne': 'Help is coming up: {who} will be on floor {floor} next round.',
  'inside.helpCalledAlso': '{who} will be on floor {floor} in {n} rounds.',
  'inside.helpCalledOneAlso': '{who} will be on floor {floor} next round.',
  'inside.arriveLift': 'The service lift opens and {kind} {n} comes out.',
  'inside.arriveStairs': '{kind} {n} comes through the stairwell door.',
  'inside.first': 'Inside a building, the map lights only the part of the floor where the fight is, and the rest stays dark. Every runner and enemy in the fight is still shown, wherever they stand.',
  'helpClears': '{who} drags {target} clear. They are stable and out of danger.',
  'runCarry': '{who} gets {target} over their shoulder and keeps going.',
  'helpShot': '{who} arrives shooting and drops {enemy} before anyone sees where the shot came from.',
  'helpShotSaves': '{who} arrives shooting and drops {enemy}, the one who put {target} down.',
  'helpShotHit': '{who} arrives shooting and hits {enemy} hard before anyone sees where the shot came from.',
  'helpShotSavesHit': '{who} arrives shooting and hits {enemy} hard, the one who put {target} down.',
  'helpFalter': 'Help coming through the door throws off {enemies}. They lose their turn this round.',
  // The arrival shot on a tower floor (2026-12-20, writer-reviewed): from the lift doors or the stairwell doorway the help just came
  // through, in place of "arrives shooting" (core/fight.js helpArrives, b.inside.way). Through the stairwell door, helpFalter reads as it is.
  'inside.helpShot.lift': '{who} fires from the lift doors and drops {enemy} before anyone turns round.',
  'inside.helpShotSaves.lift': '{who} fires from the lift doors and drops {enemy}, the one who put {target} down.',
  'inside.helpShotHit.lift': '{who} fires from the lift doors and hits {enemy} hard before anyone turns round.',
  'inside.helpShotSavesHit.lift': '{who} fires from the lift doors and hits {enemy} hard, the one who put {target} down.',
  'inside.helpShot.stairs': '{who} fires from the doorway and drops {enemy} before the door stops swinging.',
  'inside.helpShotSaves.stairs': '{who} fires from the doorway and drops {enemy}, the one who put {target} down.',
  'inside.helpShotHit.stairs': '{who} fires from the doorway and hits {enemy} hard before the door stops swinging.',
  'inside.helpShotSavesHit.stairs': '{who} fires from the doorway and hits {enemy} hard, the one who put {target} down.',
  // The lift is the van on a floor (2026-12-20, the inside-next mockup's part b; core/fight.js liftKey): the line keeps the van's key.
  // A sniper through the glass (2026-12-20, the owner's pick of docs/mockups/2026-12-20-inside-after-lift/ part b; writer-reviewed): on a job's
  // floor the long rifle's covering shot comes from the next tower (core/fight.js glassKey). A drone keeps the street's words.
  'inside.overwatchHit': '{who} fires from the next tower and catches {enemy} through the glass.',
  'inside.overwatchMiss': '{who} fires from the next tower and misses {enemy}. The glass cracks.',
  'inside.overwatchCrack': "{who} fires from the next tower and cracks {enemy}'s armour through the glass.",
  'inside.overwatchOut': '{who} fires from the next tower and puts {enemy} out of the fight.',
  'inside.vanIn': 'The passenger lift reaches the floor: the planned way out. Everyone makes for it, and its doors close at the end of round {leaves}.',
  'inside.vanEarly': 'The lift comes up early: it reaches the floor at the end of round {round}. This is the planned way out, not a new threat.',
  'inside.runHeld': 'The lift doors stay open while they get {outside} in.',
  'inside.end.runOut': 'Everyone made it into the lift, and anyone who went down was carried in.',
  'inside.helpFalter.lift': 'Help coming out of the lift throws off {enemies}. They lose their turn this round.',
  'climbBack': '{who} climbs back out to reach {target}.',
  'vanEarly': 'The driver brings the {ride} in early: it arrives at the end of round {round}. This is the planned way out, not a new threat.',
  'vanIn': 'The getaway {ride} pulls in: the planned way out. Everyone makes for it, and it leaves at the end of round {leaves}.',
  'vanCantWait': 'The driver cannot wait any longer. Still outside: {outside}.',
  'vanHeld': 'The {ride} holds for {rounds} more rounds.',
  'runHeld': 'The {ride} waits while they get {outside} aboard.',
  'overwatchCrack': "{who} takes a covering shot and cracks {enemy}'s armour.",
  'overwatchHit': '{who} takes a covering shot and catches {enemy}.',
  'overwatchMiss': '{who} takes a covering shot and misses {enemy}.',
  // The hall's own turret (a raid, holdHall): fires on its own at the nearest raider.
  'turretMiss': "The turret's burst goes wide of {enemy}.",
  'turretCrack': "The turret cracks {enemy}'s armour.",
  'turretHit': 'The turret catches {enemy}.',
  'turretOut': 'The turret puts {enemy} out of the fight.',
  'turretDry': 'The turret clicks dry.',
  'overwatchOut': '{who} takes a covering shot and puts {enemy} out of the fight.',
  // The sniper's perch (2026-12-09, FIGHT.sniper; Claude's drafts).
  'sniperMoves': '{who} slips off the perch before {enemy} can fire, and loses the shot this round.',
  'sniperRelocates': '{who} moves to a new spot on the ledge and loses the shot this round.',
  'perchMiss': '{enemy} fires at the perch and misses {who}.',
  'perchHit': '{enemy} fires at the perch and hits {who}.',
  'perchDown': '{enemy} fires at the perch: {who} is hit and drops out of sight, badly hurt.',
  'attackHit': '{who} gets a hit in on {enemy}.',
  // Placeholder wording (owner writes the final): a shot that only cracks a plate, no pip lost yet.
  'attackCrack': "{who} cracks {enemy}'s armour.",
  'attackOut': '{who} puts {enemy} out of the fight.',
  'attackMiss': '{who} fires, but {enemy} stays clear.',
  'attackGone': '{who} finds the target already down.',
  // Judgement re-aims (2026-12-02; Claude's draft, the owner's to rewrite): a shot that would have missed, read in time.
  'attackReaim': "{who} sees the shot on {enemy} won't land and turns on {other}.",
  // Close combat (2026-12-01, the stat line's slice 2): Claude's drafts, the owner's to rewrite (drafts/writing-tasks.md).
  'closeIn': '{who} closes in on {enemy}.',
  // The chair (slice 3, 2026-12-01; Claude's draft): the chair leader moves a runner to cover a shot nobody answered.
  // The cyberdeck on overwatch (slice 3; Claude's drafts).
  'deckFail': '{who} is on the wire, but {enemy} stays out of reach.',
  'deckDisable': '{who} kills {enemy} from the wire.',
  'deckTakeOver': '{who} takes over {enemy}: it turns on its own side.',
  'deckJam': '{who} drowns out {enemy}\'s call.',
  'deckBlind': '{who} blinds the cameras {enemy} is shooting by.',
  'deckDroneHit': 'The taken drone, {enemy}, fires on {target}.',
  'deckDroneOut': 'The taken drone, {enemy}, puts {target} down.',
  'deckDroneDone': '{enemy} burns out and drops.',
  'chairDirects': '{who}, on the wire: "{mover}, cover {target}."',
  'closeHit': '{who} lands a blow on {enemy}.',
  'closeCrack': "{who} hammers {enemy}'s armour.",
  'closeOut': '{who} puts {enemy} out of the fight up close.',
  'closeMiss': '{who} swings, but {enemy} slips it.',
  // The Counter move (Agility's; drafts): the enemy's shot missed, and the runner is already on them.
  'counterHit': '{who} slips the shot and hits {enemy} back.',
  'counterCrack': "{who} slips the shot and hammers {enemy}'s armour.",
  'counterOut': '{who} slips the shot and drops {enemy}.',
  'counterMiss': '{who} slips the shot, but {enemy} sees the counter coming.',
  // The bow's Through and Through (2026-12-06, Claude's drafts): the killing arrow carries on into the next of the group.
  'throughHit': "{who}'s arrow goes clean through and into {enemy}.",
  'throughCrack': "{who}'s arrow goes clean through and cracks {enemy}'s armour.",
  'throughOut': "{who}'s arrow goes clean through and drops {enemy} too.",
  'throughMiss': "{who}'s arrow goes clean through and past {enemy}.",
  // From any other weapon (2026-12-11, the bow's pieces opened to every weapon; Claude's drafts): a round, a beam, a blow.
  'throughRoundHit': "{who}'s round goes clean through and into {enemy}.",
  'throughRoundCrack': "{who}'s round goes clean through and cracks {enemy}'s armour.",
  'throughRoundOut': "{who}'s round goes clean through and drops {enemy} too.",
  'throughRoundMiss': "{who}'s round goes clean through and past {enemy}.",
  'throughBeamHit': "{who}'s beam burns clean through and into {enemy}.",
  'throughBeamCrack': "{who}'s beam burns clean through and scores {enemy}'s armour.",
  'throughBeamOut': "{who}'s beam burns clean through and drops {enemy} too.",
  'throughBeamMiss': "{who}'s beam burns clean through and past {enemy}.",
  'throughBlowHit': '{who} carries the blow on into {enemy}.',
  'throughBlowCrack': "{who} carries the blow on and hammers {enemy}'s armour.",
  'throughBlowOut': '{who} carries the blow on and drops {enemy} too.',
  'throughBlowMiss': '{who} carries the blow on, but {enemy} slips it.',
  // The Stringer's First arrow (2026-12-07, Claude's drafts): on a stealth approach, one free arrow before the crew acts in round 1.
  'firstHit': '{who} looses before anyone sees them: the arrow takes {enemy}.',
  'firstCrack': "{who} looses before anyone sees them: the arrow cracks {enemy}'s armour.",
  'firstOut': '{who} looses before anyone sees them, and {enemy} drops without a sound.',
  'firstMiss': "{who} looses before anyone sees them, but the arrow misses {enemy}.",
  // The shotgun's cone (2026-12-16; Claude's drafts, the owner's to rewrite). The blast (from cover, or stepped out), then a line for each body
  // in it past the aimed one ('cone'); the step out. {enemies}: everyone the cone takes, nearest first.
  'coneBlast': '{who} fires the shotgun from cover at {enemies}.',
  'coneBlastOut': '{who} fires the shotgun up close at {enemies}.',
  'coneHit': 'The same blast catches {enemy}.',
  'coneCrack': "The same blast rattles off {enemy}'s armour.",
  'coneOut': 'The same blast drops {enemy}.',
  'coneMiss': 'The spread goes wide of {enemy}.',
  'stepOut': '{who} breaks cover and moves up on {enemy} with the shotgun.',
  // The shotgun's pieces (2026-12-17; the skill-text-reviewer's wording of the Ability Lab's drafts). Slug: one shot past the plate in place of
  // the spread. Knocked Back: the body the blast was aimed at, hit up close, has worse cover next round. Both Barrels: two blasts in one round.
  'slugHit': '{who} fires a slug into {enemy}.',
  'slugCrack': "{who}'s slug cracks {enemy}'s plate.",
  'slugOut': "{who}'s slug drops {enemy}.",
  'slugMiss': '{who} fires a slug, and it misses {enemy}.',
  'knockedBack': "{who}'s blast knocks {enemy} back from their cover.",
  'knockedRound': '{enemy} was knocked back, so their cover is a step worse this round.',
  'bothBarrels': '{who} fires both barrels at {enemy}.',
  // The Liner (the laser blaster, 2026-12-10; Claude's drafts, the owner's to rewrite). Bank: the held beam banks off the body it landed
  // on into one more. A Ricochet fired from a Liner ('beam'). Overcharge.
  'bankHit': "{who}'s beam banks off and burns into {enemy}.",
  'bankCrack': "{who}'s beam banks off and scores {enemy}'s armour.",
  'bankOut': "{who}'s beam banks off and drops {enemy} too.",
  'bankMiss': "{who}'s beam banks off and scorches the wall past {enemy}.",
  'beamHit': "{who}'s beam banks across and burns into {enemy}.",
  'beamCrack': "{who}'s beam banks across and scores {enemy}'s armour.",
  'beamOut': "{who}'s beam banks across and drops {enemy}.",
  'beamMiss': "{who}'s beam banks across, just wide of {enemy}.",
  'overchargeHit': '{who} overcharges the Liner: a fat white beam burns into {enemy}.',
  'overchargeCrack': "{who} overcharges the Liner: the beam melts through {enemy}'s armour.",
  'overchargeOut': '{who} overcharges the Liner, and {enemy} goes down.',
  'overchargeMiss': '{who} overcharges the Liner, but the beam carves the wall beside {enemy}.',
  // Pinned (Pinning Shot, Surge Arrow): a pin from last round costs the body this round's action.
  'pinnedRound': '{enemy} is still pinned and loses this round.',
  // Ice Rounds (2026-12-11, Claude's drafts): chilled holds a shot a round; a second chill freezes; a hit on a frozen body shatters it.
  'chillHeld': '{enemy} is too numb to fire. The shot will come a round late.',
  'frozenRound': '{enemy} is frozen solid and loses this round.',
  'neverFired': '{enemy} goes down with the held shot never fired.',
  'shatterOut': '{enemy} shatters.',
  'shardHit': 'Shards from the shatter cut into {enemy}.',
  'shardOut': 'Shards from the shatter cut {enemy} down.',
  'jamOk': '{who} blocks the signal.',
  'suppressOk': '{who} rakes their cover: heads down over there.', // Suppress, a trial (2026-12-10; off in the game)
  'suppressMiss': '{who} sprays the wall and nobody ducks.',
  'jamFail': '{who} cannot block the signal.',
  'stabilise': '{who} steadies {target}, who is holding on.',
  'wayOutPatch': '{who} patches up the crew before they move out.',
  'stabiliseWayOut': '{who} stabilises {target} before the crew moves out.',
  'stabiliseFail': '{who} cannot get {target} stable.',
  'patch': '{who} gets {target} in better shape.',
  'patch.self': '{who} patches up their own wounds.', // Claude's draft, 2026-11-19 (the medic is the patient)
  'patchFail': '{who} cannot get {target} patched up.',
  'patchFail.self': '{who} cannot patch up their own wounds.', // Claude's draft, 2026-11-19
  'board': '{who} breaks for the {ride}.',
  'carry': '{who} gets {target} moving towards the {ride}.',
  'inVan': '{who} is inside the {ride}.',
  'carriedInVan': '{target} is carried into the {ride}.',
  'shotMiss': '{enemy} fires wide of {who}.',
  'shotHit': '{enemy} hits {who}, who struggles to stay steady.',
  'shotAbsorbed': '{enemy} hits {who}, but the armour takes it.',
  'shotDown': '{enemy} hits {who}, who goes down.',
  'shotDead': '{enemy} hits {who} during the pull-out. {who} is dead.',
  'flanked': '{enemy} outflanks {who}.',
  // The Lookout (2026-12-10; data/specialisations.js): a flank called in time from overwatch, and the mark at the start of the fight
  // (their other wordings in FIGHT_TEXT_VARIANTS).
  'flankCalled': '{lookout} calls it from outside: {enemy} tries to get round {who}, and {who} turns in time.',
  'lookoutMark': '{who} calls it from outside: {enemy} is the one to watch.',
  // The Sapper and the Firestarter (2026-12-11; data/specialisations.js): the charge at the start of a fight (Bare: nobody in the group wore a
  // plate), and a burning body's fall shaking its group (their other wordings in FIGHT_TEXT_VARIANTS).
  'sapperCharge': '{who} throws a breaching charge in among {them}. The blast cracks their armour and rattles them.',
  'sapperChargeBare': '{who} throws a breaching charge in among {them}. Nobody is hurt, but it rattles them.',
  'fireShake': '{enemy} goes down burning, and {them} falter at the sight of it.',
  // Combo batch 1 (2026-12-12; draft pieces, Claude's DRAFT wording, drafts/writing-tasks.md): Chain Reaction's burst and Second Wind
  // (their other wordings in FIGHT_TEXT_VARIANTS).
  // Cash In as a move (2026-12-13; Claude's DRAFT wording, drafts/writing-tasks.md): the burst's own lines.
  'corrode': "{who}'s round eats into {enemy}'s armour.", // Corrosive Rounds exposes the body it hit (2026-12-15, owner-approved)
  'corrodeNext': "The acid spreads to {enemy}'s armour.", // ... and the next armoured body in its group
  'rendHit': "{who} spikes {enemy} at a weak moment.",
  'rendCrack': "{who} spikes {enemy} and splits their armour.",
  'rendOut': "{who} spikes {enemy} and finishes them.",
  'rendMiss': "{who} goes for the spike, but {enemy} twists clear.",
  // Payback, I've Got You and Stare Down (2026-12-24, Claude's wording). In the first two {who} is the runner who shoots.
  'paybackHit': '{who} hits back at once, and catches {enemy}.',
  'paybackCrack': "{who} hits back at once and cracks {enemy}'s armour.",
  'paybackOut': '{who} hits back at once, and {enemy} goes down.',
  'paybackMiss': '{who} goes straight for {enemy} in return, but misses.',
  'gotYouHit': '{who}, shielded from the shot, hits {enemy} in return.',
  'gotYouCrack': "{who}, shielded from the shot, cracks {enemy}'s armour in return.",
  'gotYouOut': '{who}, shielded from the shot, drops {enemy} in return.',
  'gotYouMiss': '{who}, shielded from the shot, tries for {enemy} in return and misses.',
  'stareDown': '{who} turns straight to {enemy} and pins them where they stand.',
  'cashHit': "{who}'s round goes through {enemy}, already in trouble, and hits all the harder.",
  'cashCrack': "{who}'s round cracks the armour on {enemy}, who was already in trouble.",
  'cashOut': "{who}'s round finishes {enemy}, who was already in trouble.",
  'cashMiss': "{who}'s round goes just wide of {enemy}.",
  'blast': '{enemy} goes up as they fall, and the blast hits the ones beside them.',
  'blastHit': 'The burst catches {enemy}.',
  'blastCrack': 'The burst cracks {enemy}\'s armour.',
  'blastOut': 'The burst takes {enemy} down too.',
  'refresh': '{who} drops {enemy} and the adrenaline hits: {move} is ready again.',
  'backupCalled': '{enemy} gets the call for backup out.',
  'callsOne': '{enemy} makes a call, and one more {kind} is on the way.', // the White Paper Fan (2026-12-15)
  'alarmClock': 'Time is up on the alarm: more of them are on the way.',
  'withdrew': '{who} pulls out of the fight.',
  'enemyFled': 'Enemies break and run, with too few of their group left to hold.',
  'bossDownFled': '{enemy} is down, and the rest of them break and run.', // a big raid's boss (2026-12-15)
  'bossDownFledDrones': '{enemy} is down, and the rest of them break and run. The drones fight on.',
  'bossDown': '{enemy} is down.',
  'aura': '{who} keeps {target} steady enough to fight.',
  'aura.self': '{who} keeps themself steady enough to fight.', // Claude's draft, 2026-11-19 (the medic is the patient)
  'bleedOut': '{who} dies from their injuries.',
  'leftDead': '{who} is left behind and does not make it.',
  // Threat wording (a shown threat)
  'threat.aim': '{enemy} aims at {who} ({chance}, {hp}).',
  'threat.flank': '{enemy} moves to flank {who}.',
  'threat.perch': '{enemy} has spotted the perch and aims at {who} ({chance}, {hp}).',
  'threat.backup': '{enemy} prepares to call backup.',
  'threat.alarm': '{enemy} moves to raise the alarm.',
  // Intent wording (what an order will do; {why} is the order behind it, filled by the screen)
  'intent.attack': '{who} attacks {enemy} ({why}).',
  'intent.closeIn': '{who} closes in on {enemy} ({why}).', // draft, 2026-12-01
  // The shotgun (2026-12-16, drafts): the blast and who its cone takes, from cover or stepped out; the round moving up; and the call behind it.
  'intent.cone': '{who} fires the shotgun at {enemy} from cover ({why}). The spread can hit {enemies}. {call}',
  'intent.coneStep': '{who} leaves cover, moves up on {enemy} and fires from up close, standing in the open ({why}). The spread can hit {enemies}. {call}',
  'intent.coneOut': '{who} fires the shotgun at {enemy} from up close, standing in the open ({why}). The spread can hit {enemies}. {call}',
  'intent.slug': '{who} fires a slug at {enemy} ({why}). Range won’t weaken it, and armour plate won’t stop it.', // Slug (2026-12-17)
  'view.barrels': 'With Both Barrels, the shotgun fires twice this round.', // Both Barrels (2026-12-17), after the cone's line
  'intent.stepOut': '{who} leaves cover and moves up on {enemy} ({why}); they are in the open this round and fire next round. {call}',
  'view.step.call': 'Their own call: the risk level and their health allow it.',
  'order.step.call': 'Shotgun: their call',
  'order.step.cover': 'Fire from cover',
  'order.step.out': 'Step out',
  'view.step.ordered': 'Your call.',
  'view.step.cautious': 'Stays in cover: the crew is on Cautious.',
  'view.step.hurt': 'Stays in cover: too hurt to step out.',
  'view.step.few': 'Stays in cover: the group is too small to be worth stepping out for.',
  'view.step.nomap': '',
  'intent.throw': '{who} throws the Frost Grenade at {enemies}, delaying their turns by a round ({why}).', // draft, 2026-12-11
  'threat.held': '{who}\'s Frost Grenade delays this enemy\'s turn by a round.', // draft, 2026-12-11
  'intent.throwTwice': '{who} throws the Frost Grenade at {enemies}. As a Grenadier, it goes off twice and freezes them: their shots this round are lost ({why}).', // draft, 2026-12-11
  'threat.frozenBy': '{who}\'s Frost Grenade goes off twice and freezes this enemy: the shot is lost.', // draft, 2026-12-11
  'intent.frag': '{who} throws a Frag Grenade at {enemies}: every one of them takes the blast ({why}).', // draft, 2026-12-11
  'intent.fragTwice': '{who} throws a Frag Grenade at {enemies}. As a Grenadier, it goes off twice: every one of them takes two blasts ({why}).', // draft, 2026-12-11
  'stage.jumpStart': 'Jump start', // over the crewmate as they come back up (2026-12-12)
  'stage.fragGrenade': 'Frag', // over the thrower as the grenade flies (2026-12-11)
  'stage.grenadierPop': 'Second burst', // over the group as a Grenadier's canister pops again (2026-12-11)
  'stage.frostGrenade': 'Frost Grenade', // over the thrower as the canister flies (2026-12-11)
  'intent.overcharge': '{who} overcharges the Liner at {enemy} ({why}).', // draft, 2026-12-10
  'view.inClose': 'in close', // a bare-handed runner's tag on the round screen, once in among an enemy group (draft, 2026-12-01)
  'view.bareHands': 'bare hands', // ... and before (draft)
  'view.rifle': 'rifle', // a runner fighting inside with a rifle (Marksmanship), at full odds here (draft, 2026-12-02)
  'view.rifleClose': 'rifle −{n} close', // ... at close range: a closed zone, or in among a group; {n} the penalty (draft, 2026-12-02)
  // The leaders on the round screen (slice 3, draft, 2026-12-01; core/fightview.js leadView).
  'view.lead.inside': '{who} leads inside: the crew holds steadier (+{nerve} Nerve) while they stand.',
  'view.lead.insideDown': '{who} is down: nobody is steadying the crew.',
  'view.lead.cut': "{who}'s link is cut this round: a radio call got through.",
  'view.lead.directed': '{who} moved {mover} to cover {target}.',
  'view.lead.left': '{who}, directing the fight, can send a runner to protect a crewmate {n} more {n:time|times} this fight.',
  'view.lead.spent': '{who}, directing the fight, cannot send anyone else to protect a crewmate.',
  'view.lead.coming': 'Coming: {what}.',
  'view.lead.nothing': 'Nothing more is coming that the chair can see.',
  'view.lead.arriving': '{n} called in, here round {round}',
  'view.lead.pressure': 'more pressure from round {round}',
  'view.lead.wave': '{n} {kind} round {round}',
  'view.lead.whoever': 'of whoever they send',
  'view.lead.peek': 'On the cameras: {enemy} will {move} next round.',
  'view.lead.card.aim': 'take a shot',
  'view.lead.card.flank': 'try to flank',
  'view.lead.card.backup': 'call for backup',
  'view.lead.card.alarm': 'go for the alarm',
  'view.scope': "{who} has the scope on {enemy}.", // the sniper on the perch: next round's shot (2026-12-09)
  'view.scopeSpotted': "{who} has the scope on {enemy}. This shot will give the perch away. From next round, enemies may fire at it.",
  'view.perchWarn': 'This shot will give the perch away. From next round, enemies may fire at it.', // added after a Cover line (2026-12-13)
  'view.sniperMoves': "{who} will slip off the perch this round. They lose their shot, and the enemy's shot at the perch is wasted.",
  'view.sniperStays': '{who} stays on the perch, so the shot at it could hit them.', // shown on committed, and on steady while unhurt (fight.js sniperMoves)
  'view.sniperDown': '{who} is knocked off the perch, badly hurt, and out for the rest of the job.', // a serious wound, off the perch for the job (runfight.js)
  'view.sniperHolds': '{who} holds fire this round. They take no shot and make no noise, so the perch stays hidden.',
  'view.sniperRelocates': '{who} moves along the ledge this round. They lose their shot, and the perch is hidden again.',
  'view.scopeCover': '{who} covers {runner}: the scope is on {enemy}.',
  'order.pickOff': 'Pick off',
  'order.pickOff.any': 'Whoever threatens most',
  'order.cover': 'Cover a runner',
  'order.holdFire': 'Hold fire',
  'order.relocate': 'Relocate',
  'order.sniperTag': '{who} · perch',
  'view.deck.drone': '{who} on the deck goes for {enemy}: a success disables it, and a strong roll takes it over.',
  'view.deck.jam': "{who} on the deck will jam {enemy}'s call.",
  'view.deck.blind': '{who} on the deck will loop the cameras on {enemy}: their shot is harder.',
  'intent.shield': '{who} shields {target} ({why}).',
  'intent.patch': '{who} patches up {target} ({why}).',
  'intent.stabilise': '{who} stabilises {target} ({why}).',
  'intent.jam': '{who} tries to jam the radio ({why}).',
  'intent.work': '{who} works the hack ({why}).',
  'intent.board': '{who} heads for the {ride} ({why}).',
  'intent.carry': '{who} tries to carry {target} to the {ride} ({why}).',
  'intent.move': '{who} moves back into cover ({why}).',
  'intent.hunker': '{who} stays behind cover ({why}).',
  'intent.suppress': '{who} steps into the open to lay down fire on {enemies}. If it lands, their chance to hit is halved this round{left} ({why}).', // 2026-12-10
  'view.magazine': '; one magazine left after this',
  'view.magazineLast': '; the last magazine',
  'view.magazines': '; {n} magazines left after this',
  'threat.suppressed': 'If {who}\'s suppression lands: {chance}.',
  'intent.withdraw': '{who} pulls out ({why}).',
  // "If nothing" (generated from the orders, never authored). Counts only what the orders leave open:
  // an attack on a caller is not counted as an answer (it can miss), only a jam is.
  'ifNothing.shielded': '{n} {n:shot is|shots are} aimed at a runner who is shielding someone.',
  'ifNothing.radio': '{n} radio {n:call|calls} with no jam assigned (hitting the caller is not counted).',
  'ifNothing.shots': '{n} incoming {n:shot|shots} with no shield assigned.',
  'ifNothing.clear': 'No incoming shots or radio calls are shown this round.',
  // Ends (one cause line each, past tense)
  'end.won': 'The crew completed the objective.',
  'end.hallRouted': 'The hall held: every enemy is down or running.',
  'end.held': 'They backed off down the stairs: the hall held.',
  'end.routed': 'The yard is theirs: every enemy is down or running.',
  'end.lost': 'The hack was lost when {who} could no longer keep it running.',
  'end.abandoned': '{who} pulled out, and the hack was abandoned.',
  'end.extracted': 'With someone down, the crew pulled back.',
  'end.pulledBack': 'The crew pulled back before finishing the job.',
  'end.wayOutPulled': 'With the hack finished, the crew broke off and got out.',
  'end.wayOutWon': 'The crew cleared the way out; every enemy was down or running.',
  'end.deadline': 'The hack ran out of time.',
  'end.runOut': 'Everyone made it to the {ride}, and anyone who went down was carried aboard.',
  'end.leftBehind': 'The crew left {who} behind.',
  'end.gone': 'No one remained in the fight.',
  'end.lostRunner': 'The {ride} left without {who}.',
  // Dilemmas and call-ins (an option's label, and under `.tradeoff` what it does)
  'dilemma.techUnderFire.changed': '{protected} is under fire while working the hack.',
  'dilemma.techUnderFire.cover': 'Cover {protected}',
  'dilemma.techUnderFire.cover.tradeoff': 'This round everyone else covers {protected}, then goes back to their orders. {protected} stays on theirs.',
  'dilemma.techUnderFire.radio': 'Hit the caller',
  'dilemma.techUnderFire.radio.tradeoff': 'This round your best shot goes for the radio caller, if one is shown, then goes back to their orders. Shots can miss, so the call may still go out.',
  'dilemma.techUnderFire.jam': 'Have {protected} jam',
  'dilemma.techUnderFire.jam.tradeoff': '{protected} uses this round to jam the radio, so the hack makes no progress. After that, they go back to their orders. The jam can fail.',
  'dilemma.techUnderFire.carryOn': 'Keep current orders',
  'dilemma.pullOutPoint.changed': '{who} {n:is|are} at the point where a {level} crew pulls out.',
  'dilemma.pullOutPoint.pullOut': 'Pull {who} out',
  'dilemma.pullOutPoint.pullOut.tradeoff': '{who} {n:leaves|leave} the fight now.{techNote}',
  'dilemma.pullOutPoint.stayIn': 'Keep {who} in',
  'dilemma.pullOutPoint.stayIn.tradeoff': '{who} {n:stays|stay} in the fight. Any more damage asks you again; going down means a call to pull back or fight on.',
  'dilemma.pullOutPoint.techNote': ' The hack is abandoned if the tech leaves.',
  'dilemma.vanCantWait.changed': 'The {ride} is ready to leave; {outside} still outside.',
  'dilemma.vanCantWait.goNow': 'Leave on time',
  'dilemma.vanCantWait.goNow.tradeoff': 'The round still plays, so runners can board before the {ride} goes. Anyone not aboard by the end of it is left behind.',
  'dilemma.vanCantWait.hold': 'Hold the {ride}',
  'dilemma.vanCantWait.hold.tradeoff': 'The {ride} waits {rounds} more rounds. Anyone still outside can board in that time.',
  'callin.deathsDoor': "{who} is at death's door. Fighting on with them still on the floor could cost their life.",
  // Story (nobody dies, 2026-12-25): the same lines with what going down costs there instead. core/fighttext.js storyText picks them.
  'callin.deathsDoor.story': '{who} is badly hurt and still on the floor. They will live, but if the crew fights on and leaves them there, they will need 28 days to heal.',
  'callin.pullBack': 'Pull back',
  'callin.intentLead': 'The crew is set to:',
  'callin.outside': 'Still outside: {outside}.',
  'callin.leaveOdds': 'Chance someone outside is left behind: {chance}.',
  // The plan screen (the fight block under the squad board). {chance} and {hp} elsewhere come with their units from the screens.
  'plan.hack': 'Hack: {work} rounds of work for {tech}, then fight your way out.',
  'plan.yard': 'Hold the yard: put down or break every enemy. More keep coming, so win it fast.',
  'plan.extract': 'Extract: hold until the {ride} arrives, then get everyone aboard.',
  'wayOut': 'The hack is done. The alarm brings {n} more enemies; we still need a way out.',
  'plan.likely': 'Likely enemies: {kinds}.',
  'plan.noJammer': 'No jammer on the team, so the only way to stop a radio call is to hit the caller first.',
  'plan.noMedic': 'No medic on the team, so nobody will keep the wounded on their feet.',
  'plan.noTechArmour': 'No armour on {tech}, so every hit on them lands in full.',
  // Who enemies will aim at (2026-12-22; core/fightview.js aimLine, from core/fight.js targetShares: the start of the fight).
  'plan.aim.tech': 'At the start of a fight, enemies will shoot at {who} most often, because {who} is working the hack.',
  'plan.aim.low': 'At the start of a fight, enemies will shoot at {who} most often, because {who} has the least HP.',
  'plan.aim.tied': 'At the start of a fight, enemies will shoot at {who} most often, because no one has less HP.', // another runner is as low: the first by seat is picked
  'plan.aim.quiet': 'At the start of a fight, enemies will shoot at {who} most often, because {other} is easy to overlook.', // the weakest has Quiet Company
  'plan.aim.loud': 'At the start of a fight, enemies will shoot at {who} most often, because {who} draws their fire.',
  'plan.aim.even': 'At the start of a fight, enemies will split most of their shots between {who}.',
  'plan.aim.all': 'At the start of a fight, enemies will shoot at everyone about equally often.',
  'plan.aim.draws': '{who} will draw some of the shots.',
  'plan.canJam': '{who} can jam radio calls.',
  'plan.techJamStops': 'Jamming means no hack progress that round.',
  // The planning read's build advice (builds slice 3-iii, 2026-11-17). DRAFT wording by Claude, the owner's to rewrite (drafts/writing-tasks.md).
  'build.advice.blocked': "{who}'s {piece} cannot hurt the {kinds}: {why}. {counter}",
  'build.advice.fits': "{who}'s {pieces} suit this fight. Tap for the breakdown.",
  'build.advice.nothing': "{who}'s {pieces} have little to work with here. Tap for the breakdown.",
  'build.answer.payload.idle': '{piece} has nothing to work on here.',
  'build.why.synthetic': 'they are machines',
  'build.counter.synthetic': 'Bring a tech who can jam them.',
  'build.threat.group': '{n} enemies at once',
  'build.threat.group.text': 'Several targets at once give a multi-target move room to work.',
  'build.threat.synthetic': '{kinds}',
  'build.threat.synthetic.text': 'They are machines, so neither Vector can infect them.',
  'build.threat.armoured': '{kinds} in armour',
  'build.threat.armoured.text': 'Cytotoxic infects even when a hit only cracks a plate. A Contagion hit must deal damage, but its jump bypasses armour.',
  'build.answer.move.fits': '{piece} can reach up to {reach} enemies. This fight has enough targets.',
  'build.answer.move.ready': '{piece} is ready for this fight.', // a move with no reach of its own (Overcharge, 2026-12-10)
  'build.answer.move.few': '{piece} needs at least {need} enemies standing together. There may not be enough.',
  'build.answer.payload.works': '{piece} can affect the {kinds}.',
  'build.answer.payload.blocked': '{piece} cannot affect the {kinds}.',
  'plan.lossChance': 'Chance someone is killed or left behind: {chance}',
  'plan.lossChanceZero': 'No one is forecast to be killed or left behind under these orders.',
  'plan.lossChance.story': 'Chance someone is left behind: {chance}',
  'plan.lossChanceZero.story': 'No one is forecast to be left behind under these orders.',
  // The risk picker. Cautious rounds half up; steady a third, at least 10 HP; a death on cautious or steady only follows a call the player makes.
  'risk.cautious.label': 'Cautious',
  'risk.cautious.description': 'Each runner leaves the fight once they are down to half their HP (rounded up to the nearest 10). If you are watching, the crew asks you first. Someone can still go down, but a death only ever follows a call you make.',
  'risk.steady.label': 'Steady',
  'risk.steady.description': 'Each runner leaves the fight once they are down to a third of their HP (rounded up to the nearest 10, and never below 10). If you are watching, the crew asks you first. Someone can still go down, but a death only ever follows a call you make.',
  'risk.committed.label': 'Committed',
  'risk.committed.description': 'They never leave the fight on their own, even with someone down. Fighting on like that can cost a life.',
  'risk.cautious.description.story': 'Each runner leaves the fight once they are down to half their HP (rounded up to the nearest 10). If you are watching, the crew asks you first. Someone can still go down, but nobody dies on Story.',
  'risk.steady.description.story': 'Each runner leaves the fight once they are down to a third of their HP (rounded up to the nearest 10, and never below 10). If you are watching, the crew asks you first. Someone can still go down, but nobody dies on Story.',
  'risk.committed.description.story': 'They never leave the fight on their own, even with someone down. Nobody dies on Story, but anyone who goes down can be out for weeks or left behind.',
  // Buttons
  'button.nextRound': 'Next round',
  'button.changeOrders': 'Change orders',
  'button.autoFight': 'Auto fight',
  'button.pullBack': 'Pull back',
  'callin.cost': 'Heat goes up by {heat}.',
  'callin.pullBackCost': 'There is no pay, heat goes up by {heat} and reputation drops by {rep}.',
};

// Slice 3-ii-a, builds (the owner's wording, 2026-11-17): several variants a line. core/fighttext.js `lineText` picks one by a stable hash of the key
// and its slots (never the fight's rng, so a replay reads the same); the first is the default in FIGHT_TEXT above. Every variant uses the same slots.
export const FIGHT_TEXT_VARIANTS = {
  // What a runner nobody sent for says as they come in (2026-12-25).
  'uncalled.say': [
    'Thought you could use a hand.',
    "Nobody called me, but I'm here.",
    'I was on my way home. Home can wait.',
  ],
  'uncalled.sayPartner': [
    "Did you think I'd sit this one out, {partner}?",
    'You should have called me, {partner}.',
    "I've got you, {partner}.",
  ],
  'bounceHit': [
    "{who}'s shot ricochets and rips into {enemy}.",
    "{who}'s shot ricochets and slams into {enemy}.",
    "{who}'s shot ricochets and hammers {enemy}.",
  ],
  'bounceCrack': [
    "{who}'s shot ricochets and splits {enemy}'s armour.",
    "{who}'s shot ricochets and buckles {enemy}'s armour.",
    "{who}'s shot ricochets and splinters a plate on {enemy}'s armour.",
  ],
  'bounceOut': [
    "{who}'s shot ricochets and knocks {enemy} flat.",
    "{who}'s shot ricochets and sends {enemy} crashing down.",
    "{who}'s shot ricochets and drops {enemy} hard.",
  ],
  'bounceMiss': [
    "{who}'s shot ricochets just wide of {enemy}.",
    "{who}'s shot ricochets past {enemy} without connecting.",
    "{who}'s shot ricochets clear of {enemy}.",
  ],
  'infect': [
    'The {word} gets its hooks into {enemy}.',
    'The {word} takes root in {enemy}.',
    'The {word} begins spreading inside {enemy}.',
  ],
  'spread': [
    'The {word} jumps from {enemy} to {to}.',
    'The {word} passes from {enemy} and takes hold in {to}.',
    'The {word} leaves {enemy} and infects {to}.',
  ],
  'tick': [
    'The {word} rips through {enemy}.',
    'The {word} keeps tearing through {enemy}.',
    'The {word} eats into {enemy}.',
  ],
  'tickOut': [
    'The {word} brings {enemy} down.',
    '{enemy} falls as the {word} tears through.',
    'The {word} finishes {enemy}.',
  ],
  // Part B statuses (2026-11-19): Claude's drafts, the owner's to rewrite (drafts/writing-tasks.md).
  'burn': [
    '{enemy} catches fire.',
    'Flames take hold on {enemy}.',
    '{enemy} starts burning.',
  ],
  'burnTick': [
    'Fire keeps burning into {enemy}.',
    '{enemy} takes more damage from the fire.',
    'Flames keep eating at {enemy}.',
  ],
  'burnOut': [
    'Fire brings {enemy} down.',
    '{enemy} falls to the flames.',
    'The flames finish {enemy}.',
  ],
  // Surge Rounds' shock (2026-12-06, as Short Circuit; Claude's DRAFT wording, drafts/writing-tasks.md).
  'shockHit': [
    '{who}\'s round shorts out {enemy}.',
    '{enemy} sparks and stutters under {who}\'s fire.',
    'Current from {who}\'s round arcs through {enemy}.',
  ],
  'shockOut': [
    '{who}\'s round fries {enemy}.',
    '{enemy} shorts out and drops under {who}\'s fire.',
    '{enemy} goes dark in a shower of sparks from {who}\'s round.',
  ],
  'flankCalled': [
    '{lookout} calls it from outside: {enemy} tries to get round {who}, and {who} turns in time.',
    '{enemy} goes wide for {who}. {lookout} sees it first, and {who} stays in cover.',
    '{lookout} spots {enemy} circling for {who} and calls it, and {who} turns to face them.',
  ],
  'sapperCharge': [
    '{who} throws a breaching charge in among {them}. The blast cracks their armour and rattles them.',
    '{who} opens with a charge right in among {them}: plates split, and they flinch from the next one.',
    'A breaching charge from {who} goes off among {them}, cracking armour and shaking them.',
  ],
  'sapperChargeBare': [
    '{who} throws a breaching charge in among {them}. Nobody is hurt, but it rattles them.',
    '{who} opens with a charge right in among {them}: it hurts nobody, but they flinch from the next one.',
    'A breaching charge from {who} goes off among {them}. It does no harm, but it shakes them.',
  ],
  'corrode': [
    "{who}'s round eats into {enemy}'s armour.",
    "The acid from {who}'s round gets into {enemy}'s plate and starts to bubble.",
    "{enemy}'s armour hisses and softens where {who}'s acid takes hold.",
  ],
  'corrodeNext': [
    "The acid spreads to {enemy}'s armour.",
    "The acid runs on to {enemy}, and their plate starts to hiss.",
    "Some of the acid splashes onto {enemy}'s armour and eats in.",
  ],
  'rendHit': [
    "{who} spikes {enemy} at a weak moment.",
    '{who} sends a spike through {enemy}, already in trouble.',
    '{who} takes the opening the crew made, and the spike bites into {enemy}.',
  ],
  'rendCrack': [
    "{who} spikes {enemy} and splits their armour.",
    "{who} drives a spike into {enemy} and breaks a plate.",
    "{who} takes the opening and cracks {enemy}'s armour with the spike.",
  ],
  'rendOut': [
    '{who} spikes {enemy} and finishes them.',
    '{who} drives a spike into {enemy} and puts them down.',
    '{who} spikes {enemy} and it is over.',
  ],
  'rendMiss': [
    '{who} goes for the spike, but {enemy} twists clear.',
    '{who} takes the opening, and {enemy} ducks the spike.',
    '{who} goes to spike {enemy}, and they slip it.',
  ],
  'cashHit': [
    "{who}'s round goes through {enemy}, already in trouble, and hits all the harder.",
    "{who}'s round finds {enemy} where the crew has already hurt them.",
    "{who}'s round lands on {enemy}, and everything the crew did to them counts.",
  ],
  'cashCrack': [
    "{who}'s round cracks the armour on {enemy}, who was already in trouble.",
    "{who}'s round splits {enemy}'s armour, on top of what the crew has already done to them.",
    "{who}'s round breaks a plate on {enemy}, adding to the trouble they were in.",
  ],
  'cashOut': [
    "{who}'s round finishes {enemy}, who was already in trouble.",
    "{who}'s round puts down {enemy}, whom the crew had already softened up.",
    "{who}'s round ends {enemy}, and the crew's work on them is paid in full.",
  ],
  'cashMiss': [
    "{who}'s round goes just wide of {enemy}.",
    "{who}'s round misses {enemy}.",
    "{who}'s round goes past {enemy} without connecting.",
  ],
  'blast': [
    '{enemy} goes up as they fall, and the blast hits the ones beside them.',
    '{enemy} bursts as they drop, and the rest of them are too close.',
    'When {enemy} drops, the blast tears through the rest of the group.',
  ],
  'blastHit': [
    'The burst catches {enemy}.',
    '{enemy} takes the burst full on.',
    'The blast throws {enemy} back.',
  ],
  'blastCrack': [
    'The burst cracks {enemy}\'s armour.',
    '{enemy}\'s plate takes the burst.',
    'The burst rattles off {enemy}\'s plate and splits it.',
  ],
  'blastOut': [
    'The burst takes {enemy} down too.',
    '{enemy} is caught in the burst and goes down.',
    'The blast is too much for {enemy}.',
  ],
  'refresh': [
    '{who} drops {enemy} and the adrenaline hits: {move} is ready again.',
    'Dropping {enemy} sends a rush through {who}: {move} is back.',
    '{enemy} goes down, and {who} can use {move} again.',
  ],
  'fireShake': [
    '{enemy} goes down burning, and {them} falter at the sight of it.',
    '{enemy} drops in flames, and {them} start looking for a way out.',
    'The fire takes {enemy} down, and {them} lose their nerve watching it.',
  ],
  'lookoutMark': [
    '{who} calls it from outside: {enemy} is the one to watch.',
    '{who} picks out {enemy} for the crew before anyone moves.',
    '{who} has {enemy} picked out from outside before the first shot.',
  ],
  'mark': [
    '{who} marks {enemy} for the crew.',
    '{who} calls out {enemy} for the crew.',
    '{who} tags {enemy} for the others.',
  ],
  'expose': [
    '{who} shows the crew a gap in {enemy}\'s armour.',
    '{who} picks out a weak seam in {enemy}\'s plate.',
    '{who} points out where to get through {enemy}\'s armour.',
  ],
  'shake': [
    '{enemy} falters as another falls.',
    '{enemy} recoils at the fall.',
    '{enemy} starts looking towards the exit.',
  ],
  // The pin (2026-12-06, Claude's drafts): {word} is the piece's log word, Pin (Pinning Shot) or Shock (Surge Arrow). Any weapon's words
  // since 2026-12-11 (the bow's pieces opened to every weapon): no arrow in them.
  'pin': [
    '{who} pins {enemy} where they stand.',
    '{who} stops {enemy} dead.',
    '{who} nails {enemy} in place.',
  ],
  // Ice Rounds (2026-12-11, Claude's drafts).
  // The Frost Grenade (2026-12-11, Claude's drafts): the throw, then each enemy the cloud chills ({word} is the move's word, Frost).
  'frostGrenade': [
    '{who} lobs a frost canister among {enemies}, and it bursts into a freezing cloud.',
    '{who} rolls a frost canister in under {enemies}. White vapour pours out over them.',
    'A frost canister from {who} lands among {enemies} and hisses open.',
  ],
  'chillCloud': [
    'The cloud frosts {enemy} over. Their shot will come late.',
    '{enemy} stiffens in the freezing cloud, their aim slowed.',
    'Frost creeps over {enemy} in the cloud, and their shot is held.',
  ],
  // Jump Start (2026-12-12, Claude's drafts): a crewmate who just went down is jolted back up.
  'jumpStart': [
    'An arc leaps from {who}\'s hand to {target}, who jolts back to their feet.',
    '{who} sends a crackling jolt across the floor into {target}, who snaps upright.',
    'A blue-white arc from {who} hits {target} where they fell, and they are back up.',
  ],
  // The Frag Grenade (2026-12-11, Claude's drafts): the throw, a Grenadier's second blast, then each enemy it reaches.
  'fragGrenade': [
    '{who} bounces a frag grenade in among {enemies}, and it goes off.',
    'A frag grenade from {who} skips across the floor into {enemies} and explodes.',
    '{who} lobs a frag grenade short; it hops twice into {enemies} and bursts.',
  ],
  'fragAgain': [
    'A second charge in {who}\'s grenade goes off in the smoke, right among {enemies}.',
    '{who}\'s grenade blows a second time and catches {enemies} again.',
    'Another blast from {who}\'s grenade rips through {enemies}.',
  ],
  'fragHit': [
    'The blast tears into {enemy}.',
    'Shrapnel catches {enemy}.',
    '{enemy} is thrown back by the blast.',
  ],
  'fragCrack': [
    'Shrapnel rattles off {enemy}\'s plate and cracks it.',
    '{enemy}\'s armour takes the blast, and splits.',
    'The blast cracks {enemy}\'s plate, and the body under it is untouched.',
  ],
  'fragOut': [
    'The blast drops {enemy}.',
    '{enemy} goes down in the blast.',
    'The grenade puts {enemy} down for good.',
  ],
  // Grenadier (2026-12-11, Claude's drafts): the canister pops a second time inside the cloud, then each enemy it freezes.
  'grenadierPop': [
    '{who}\'s canister pops a second time inside the cloud, and the frost on {enemies} turns hard.',
    'A second burst from {who}\'s canister churns the cloud over {enemies}, colder than the first.',
    '{who}\'s canister goes off again in the middle of the cloud, right on top of {enemies}.',
  ],
  'freezeCloud': [
    '{enemy} freezes solid in the second burst.',
    'The second burst locks {enemy} in a shell of ice.',
    '{enemy} is frozen where they stand as the cloud surges again.',
  ],
  'chill': [
    '{who}\'s ice round frosts {enemy} over. Their next shot will come late.',
    'Frost spreads across {enemy} where {who}\'s round hit. They\'re slowed.',
    '{who}\'s round bursts cold on {enemy}, and their aim stiffens.',
  ],
  'freeze': [
    '{who}\'s second ice round freezes {enemy} solid.',
    '{enemy} locks up in a shell of ice under {who}\'s second round.',
    '{who}\'s round freezes {enemy} where they stand.',
  ],
  'shatter': [
    '{enemy} cracks like glass under the hit.',
    'The ice on {enemy} shatters with the blow.',
    '{enemy}\'s frozen shell breaks apart.',
  ],
  'shortOutNext': [
    'The shock jumps to {enemy} and shorts it out.',
    'The current arcs across to {enemy}, which stalls.',
    '{enemy} is caught by the same shock and goes dark for a moment.',
  ],
  'shortOut': [
    '{who}\'s shock shorts {enemy} out.',
    '{enemy} sparks and stalls under {who}\'s hit.',
    '{who} fries {enemy}\'s wiring for a moment.',
  ],
  'immune': [
    '{enemy} is a machine; the {word} finds no living tissue.',
    'The {word} cannot infect {enemy}\'s machinery.',
    'The {word} finds no flesh in {enemy}.',
  ],
  'intent.burst': [
    '{who} lines up a Ricochet through {enemies} ({why}).',
    '{who} sets up a Ricochet to tear through {enemies} ({why}).',
    '{who} prepares to rip through {enemies} with the Ricochet ({why}).',
  ],
  'ticks': [
    'The {word} will strip {hp} from {enemies} at the end of the round.',
    'At the end of the round, the {word} will take {hp} from {enemies}.',
    '{enemies} will lose {hp} to the {word} at the end of the round.',
  ],
};
for (const [key, list] of Object.entries(FIGHT_TEXT_VARIANTS)) FIGHT_TEXT[key] = list[0];
