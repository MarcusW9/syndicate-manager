// Log lines: the fights on a journey (2026-12-24, drafts/PROPOSAL-journeys.md). Claude's draft, for the owner to mark.
// `meet`: a small fight starts, by who is in the way (data/expeditions.js ROAD.forces). The big one, the last, uses its goal file's
// `call` lines instead. `won`: how a fight went. `through`: a small one they did not win but got past. `beaten`: driven off the big one. {who} is one of the crew, {other} another of them, {district} the place.
export default {
  meet: {
    hired: [
      'Three people had been a street behind {who} since breakfast. Now they are in front.',
      'The shortcut through {district} had a van parked across it, and the people leaning on the van put out their cigarettes.',
      'Someone paid a few locals to send the crew home. They have brought pipes and at least one gun.',
      '{who} asked the wrong stallholder the right question. The stallholder has cousins.',
      'Whoever else is after this has hired help, and the help just found the crew.',
    ],
    redLanterns: [
      'Red Lantern enforcers want a toll for the road the crew is on. {who} asked to see the price list.',
      'A red lantern was hanging over the alley, unlit. The crew walked under it before anyone worked out what that meant.',
      'The Red Lanterns have heard there is something worth having in {district}. They think the crew is carrying it.',
      'Two enforcers were eating at the next table. More came in, and nobody ordered.',
      'An enforcer remembers {who} from another night. It was not a good night for the enforcer.',
    ],
    silverFan: [
      'Silver Fan collectors say the crew owes a fee for asking questions here. The fee went up while they were explaining it.',
      'Collectors in charcoal suits closed the shutters at both ends of the arcade. One of them is holding a balance reader.',
      'A Silver Fan collector read out {who}\'s name from a list, then folded the list away.',
      'The man the crew came to see owes the Silver Fan more than he owes anyone. Their collectors got to him first.',
      'The card game stopped when the crew walked in. The collectors at the table left their winnings and stood up.',
    ],
    security: [
      'Corporate security has matched {who} to a camera on another floor. The lift doors opened on a full team.',
      'The visitor passes stopped working all at once. Corporate security was already walking over to explain.',
      'A corporate security team asked the crew to wait in a side room. {who} noticed it had no handle on the inside.',
      'Somebody in the towers wants this kept quiet and has sent corporate security to see to it.',
      'Corporate security let the crew get all the way to the service bridge before closing it.',
    ],
    drones: [
      'Security drones dropped out of the ceiling track and spread across the corridor. Nobody is flying them.',
      'The cleaning drones went back to their dock. The ones that came out in their place were not for cleaning.',
      '{who} heard the drones before anyone saw them, coming up the service shaft.',
      'A drone asked for a badge number, politely, twice. The rest of its patrol is here now.',
      'The skybridge lights went to amber and the drones on it turned round together.',
    ],
    wreckers: [
      'The crew came round a corner and found wreckers cutting through the wall of somebody’s cabin. The wreckers put down the torch and went for their weapons.',
      'The wreckers had chalked a line across somebody’s front door to show where to cut. {who} was rubbing it out when they came back.',
      'Some wreckers were sitting on the stairs, eating a lunch they had taken from a family on that deck. When they saw {who}, they got up and blocked the way.',
      'The wreckers told {who} that the ship was closed and everybody had to leave. {who} pointed out that hundreds of people live here, and the talking stopped there.',
      'A wrecker saw the crew coming and banged twice on the hull with a hammer, and the rest of the wreckers came out of the next cabin.',
    ],
  },
  won: [
    '{who} counted heads when it was over, and the whole crew was there.',
    'It was over quickly. {who} went through what was left behind.',
    '{who} sat down for a minute afterwards, then got everyone moving.',
    'With nobody left in the way, the crew walked on.',
    'Nobody followed. {who} kept checking for another hour anyway.',
    '{who} wanted to rest, but there was still a long way to go, so they kept walking.',
    'Someone upstairs clapped, once, and shut the window.',
  ],
  through: [
    'They could not win it, so they went round it: over a wall and through two kitchens. {who} was the last one out.',
    'It went badly. {who} found a gap and they all ran for it.',
    'They gave up the direct way and went the long way round, slower than before.',
    'The crew got past in the end. Nobody stopped to pick anything up.',
    '{who} kept them moving until the shouting was a long way behind.',
  ],
  beaten: [
    'There were too many of them. The crew dropped what was slowing them down and ran.',
    'It was too much for them. They left bags behind and got away as fast as they could.',
    '{who} got everyone moving, and nobody said much on the way out.',
  ],
};
