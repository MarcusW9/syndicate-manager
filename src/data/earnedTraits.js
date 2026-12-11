// Earned traits: what happens to people on the job changes them (core/earned.js). The owner's
// list, 2026-10-26: group 1 (12, from the job record) and group 2 (8, from crisis situations,
// data/situations.js). The rest are in drafts/earned-traits-backlog.md, waiting on new systems.
//
// kind: 'lasting' (kept for good) | 'temporary' (fades; at most two at once, the newest
// replacing the oldest). icon: ui/icons.js key for its chip on the runner's page; setback: drawn
// as a setback (red). crew_anchor is shown to the player as a Synergy (2026-11-03). desc is
// what it does, in plain sentences (owner, 2026-12-11: no clipped "+1 x once y" notes); tip is "Things to consider" under it on the
// trait card (what to do with it, how it ends). {district}, {client} and {partner} are filled from where it was earned in both. note is
// Joss's inbox line; history goes on the profile.

export const EARNED_TRAITS = {
  steady_under_fire: {
    name: 'Steady Under Fire', kind: 'lasting', icon: 'cool',
    desc: 'They get calmer when things go wrong. Once someone else on the job has been hurt, they get +1 Nerve for the rest of that job.',
    tip: 'Worth bringing on jobs that could turn violent. It works on jobs, not on side work.',
    note: 'When things went bad, {op} got quieter. Useful, provided quiet does not become empty.',
    history: 'Held the crew together when jobs turned violent.',
  },
  clinic_hands: {
    name: 'Clinic Hands', kind: 'lasting', icon: 'medkit',
    desc: 'After a job, they patch up one crewmate who came back lightly hurt, so that person is ready a day sooner.',
    tip: 'It only helps someone who was on the same job, and only with a light injury, not a bad one.',
    note: '{op} has stopped asking where the clean bandages are, and just reaches for them.',
    history: 'Learned to keep crewmates working with limited supplies.',
  },
  clean_professional: {
    name: 'Clean Professional', kind: 'lasting', icon: 'flame',
    desc: 'Once a job, when one of their rolls fails and would draw heat, it draws 1 less.',
    tip: 'Heat is how closely the police are watching a district. They are a safe pair of hands on quiet jobs, where one slip would bring trouble.',
    note: 'Ten jobs and nobody has put their face on a board. That is harder than it sounds.',
    history: 'Completed ten jobs without drawing attention to the crew.',
  },
  ghost_driver: {
    name: 'Ghost Driver', kind: 'lasting', icon: 'piloting',
    desc: 'They get +1 Piloting during a getaway: a chase, a lockdown or a cordon. When they get the crew away and the move would have drawn heat, it draws 1 less.',
    tip: 'Put them behind the wheel on any job likely to end in a chase.',
    note: 'Five clean exits, no scraped paint and nobody remembering the plate. We might be getting good at this.',
    history: 'Built a reputation for leaving trouble without a trace.',
  },
  scarred: {
    name: 'Scarred', kind: 'lasting', icon: 'scar',
    desc: 'A bad wound left its mark. They get +1 Nerve when someone is badly hurt or someone is threatening the crew. Their own injuries take a day longer to heal.',
    tip: 'Expect them to be out a little longer every time they are hurt. Their scars also mean they can be offered a seat among the tong\'s elders when one is free.',
    note: '{op} made it through. We should remember that surviving something and escaping it are not the same.',
    history: 'Survived a critical wound and carried the scars forward.',
  },
  crew_anchor: {
    name: 'Synergy', kind: 'lasting', icon: 'person',
    desc: 'They work well with {partner}. On any job {partner} is also on, they get +1 Nerve. If {partner} is critically hurt, they are shaken: −1 Nerve until they have finished another job.',
    tip: 'Send them out together when you can. Having more than one partner along still gives +1, not more.',
    note: '{op} and {partner} have learned each other\'s pauses, bad habits and emergency signals. That is almost trust.',
    history: 'Formed a dependable partnership with {partner}.',
  },
  shaky: {
    name: 'Shaky', kind: 'temporary', icon: 'wave', setback: true,
    desc: 'Still shaken from getting hurt. They have −1 Nerve, and when you send them alone on side work they get −1 on every roll as well.',
    tip: 'It passes after three finished jobs where they don\'t get hurt or fail a roll, so easy, low-risk jobs help. Avoid sending them out alone until then.',
    note: '{op}\'s hands are still shaking when nobody is watching. We are watching.',
    history: 'Came too close and struggled to settle afterwards.',
  },
  riding_high: {
    name: 'Riding High', kind: 'temporary', icon: 'rise',
    desc: 'Confident after a run of good jobs. They get +1 on the first roll they make on each job.',
    tip: 'It ends as soon as one of their rolls fails, or after a week without work, so keep them busy while it lasts.',
    note: 'Three clean jobs and {op} has started walking faster. Let us spend the confidence before it becomes stupidity.',
    history: 'Entered a run of clean work with confidence to spare.',
  },
  district_rhythm: {
    name: 'District Rhythm', kind: 'temporary', icon: 'pin',
    desc: 'They know {district} well right now. On a job in {district}, they get +1 on their first roll. On a job anywhere else, they get −1 on their first roll.',
    tip: 'Keep them working in {district}. It passes after two jobs somewhere else.',
    note: '{op} knows when the shutters open and which alleys flood. Elsewhere, {op} keeps looking the wrong way.',
    history: 'Fell into the working rhythm of {district}.',
  },
  known_face: {
    name: 'Known Face', kind: 'temporary', icon: 'eye',
    desc: 'People in {district} know their face now. On jobs there, they get −1 Stealth but +1 Social.',
    tip: 'Use them to do the talking in {district}, not the sneaking. It passes after two weeks without them drawing heat there.',
    note: 'People there know {op}\'s face now. Some smile, some reach for the shutters. Both count.',
    history: 'Became recognisable after repeated trouble in {district}.',
  },
  second_wind: {
    name: 'Second Wind', kind: 'temporary', icon: 'heart',
    desc: 'They can push through being lightly hurt, once a job: their first roll while hurt gets +2, which cancels the penalty for being hurt.',
    tip: 'It works on jobs, not on side work, and it is used up after three times.',
    note: '{op} keeps finding something after the tank reads empty. There will still be a bill later.',
    history: 'Learned to push through when a job should have beaten them.',
  },
  client_favourite: {
    name: 'Client\'s Favourite', kind: 'temporary', icon: 'coin',
    desc: '{client} likes working with them. When they help finish a job for {client}, the client\'s trust in the crew goes up by 1 more than usual.',
    tip: 'Keep them on {client}\'s work. It ends if a job for {client} with them on it is abandoned or someone is lost, or after five finished jobs for other clients.',
    note: '{client} considers {op} a favourite now.',
    history: 'Became a preferred operative of {client}.',
  },

  // Group 2: these read what kind of situation a crisis is (crisis.situations).
  light_fingered: {
    name: 'Light-Fingered', kind: 'lasting', icon: 'stealth',
    desc: 'Good with locks and quiet entrances. They get +1 Stealth when getting into, or past, somewhere locked or guarded. It doesn\'t help once the crew is making a getaway.',
    tip: 'A natural pick for the inside team on a break-in.',
    note: 'Four locked places, four quiet exits. We have stopped asking how {op} opened the doors.',
    history: 'Learned to enter secured places without leaving a story behind.',
  },
  crowd_reader: {
    name: 'Crowd Reader', kind: 'lasting', icon: 'social',
    desc: 'They can tell which way a crowd will turn. They get +1 Social when there are crowds, witnesses or bystanders around.',
    tip: 'Useful on jobs in busy places: markets, clubs, stations.',
    note: '{op} is learning that a crowd moves before it speaks. Watching the shoulders helps.',
    history: 'Learned to read a crowd before it turned.',
  },
  wirewise: {
    name: 'Wirewise', kind: 'lasting', icon: 'tech',
    desc: 'At home with cheap, salvaged or patched-up hardware: they get +1 Hacking on it. It doesn\'t help against corporate or high-end systems.',
    tip: 'Best on street jobs. Against towers, labs and corporate security it makes no difference.',
    note: 'Give {op} burnt wiring and three incompatible parts, and apparently we have a working machine.',
    history: 'Became skilled at repairing cheap and salvaged technology.',
  },
  corner_fighter: {
    name: 'Corner Fighter', kind: 'lasting', icon: 'closeCombat',
    desc: 'They fight harder when the crew is losing. Once anyone on the crew has been hurt in a fight, they get +1 to hit, with a gun or their fists.',
    tip: 'They are at their best when a fight is going badly, so they are a good one to have along on violent jobs.',
    note: '{op} fights better when someone is standing behind. We know where to put {op} now.',
    history: 'Learned to hold ground while others escaped.',
  },
  rattled_by_sirens: {
    name: 'Rattled by Sirens', kind: 'temporary', icon: 'siren', setback: true,
    desc: 'The police get to them. They get −1 Nerve whenever the Harbour Police or the Wet Sleeve are involved.',
    tip: 'It passes once they have faced the police down twice, by getting rolls right with the police involved. Until then, think twice about jobs where the police could turn up.',
    note: 'A siren went past the safehouse and {op} stopped talking. We have heard louder silences.',
    history: 'Struggled around Harbour Police after being detained.',
  },
  short_fuse: {
    name: 'Short Fuse', kind: 'temporary', icon: 'bolt',
    desc: 'Quick to lose their temper. In a fight they get +1 to hit, with a gun or their fists. When someone threatens the crew, they get +1 Shooting but −1 Social, so they are worse at talking things down.',
    tip: 'Good to have along when a job is likely to turn violent, but don\'t make them the one doing the talking. It wears off after three finished jobs where they don\'t have to shoot. It comes back if they lose their cool again when someone threatens the crew, and if that happens a third time it stays for good: they become a Hothead (+2 Shooting, −2 Nerve).',
    note: '{op} is arriving angry and waiting for events to justify it. That order concerns us.',
    history: 'Became quick to escalate after repeated confrontations.',
  },
  burned_out: {
    name: 'Burned Out', kind: 'temporary', icon: 'battery', setback: true,
    desc: 'Their head is fried from too much tech work. They get −1 Hacking and −1 Nerve, and −1 more on any work involving implants or neural load.',
    tip: 'Rest is the cure: it passes after three days with no jobs, side work, posts or expeditions. Keep them off hacking work until then.',
    note: 'Memory stutter, flat voice, headache behind the eyes. We are calling this downtime before {op} calls it normal.',
    history: 'Pushed failing hardware until their own nerves pushed back.',
  },
  overconfident: {
    name: 'Overconfident', kind: 'temporary', icon: 'star',
    desc: 'A run of hard calls went their way. They get +1 on very hard rolls, but −1 when the crew takes the safest option, which they think is beneath them.',
    tip: 'Use them on the risky moves while it lasts. It ends after a failed roll or an injury.',
    note: 'Four hard calls went {op}\'s way. {op} has started treating caution like a personal insult.',
    history: 'Mistook a run of difficult successes for invulnerability.',
  },
};
