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
      'The man the crew came to see owes the Silver Fan more than he owes anyone. They arrived first.',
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
  },
  won: [
    'The ones who could still run did. {who} counted heads and found everyone.',
    'It was over quickly. {who} went through what they had left behind.',
    '{who} sat on the kerb for a minute afterwards, then got everyone moving.',
    'The street emptied, and the crew walked on down the middle of it.',
    'Nobody followed. {who} kept checking for another hour anyway.',
    'They left in a hurry and forgot some of their things. {who} did not.',
    'Someone upstairs clapped, once, and shut the window.',
  ],
  through: [
    'They could not win it, so they went round it: over a wall and through two kitchens. {who} was the last one out.',
    'It went badly. {who} found a gap and they all ran for it.',
    'They left the street to the other side and carried on by the back lanes, slower than before.',
    'The crew got past in the end. Nobody stopped to pick anything up.',
    '{who} kept them moving until the shouting was a long way behind.',
  ],
  beaten: [
    'There were too many of them. The crew dropped what was slowing them down and got everybody out.',
    'The crew lost the ground and left bags behind to keep the people.',
    '{who} called it, and they ran. Half of what they were carrying is still lying in {district}.',
  ],
};
