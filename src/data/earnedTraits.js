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
    desc: 'Gets calmer when things go wrong. +1 Nerve on job rolls once a crewmate has been hurt on that job. No effect in fights.',
    tip: 'Worth bringing on jobs that could turn violent. It works on jobs, not on side work.',
    note: 'When things went bad, {op} got quieter. Useful, provided quiet does not become empty.',
    history: 'Held the crew together when jobs turned violent.',
  },
  clinic_hands: {
    name: 'Clinic Hands', kind: 'lasting', icon: 'medkit',
    desc: 'Good at patching people up. After a job, one lightly hurt crewmate heals a day sooner.',
    tip: 'It only helps someone who was on the same job, and only with a light injury, not a bad one.',
    note: '{op} has stopped asking where the clean bandages are, and just reaches for them.',
    history: 'Learned to keep crewmates working with limited supplies.',
  },
  clean_professional: {
    name: 'Clean Professional', kind: 'lasting', icon: 'flame',
    desc: 'Keeps the crew\'s mistakes quiet. Once a job, takes 1 heat off the first failed roll that adds any, whoever made the roll.',
    tip: 'Heat is how closely the police are watching a district. Bring them along to cover for runners who are more likely to slip. A second Clean Professional on the same job adds nothing.',
    note: 'Twenty-five jobs in a row where {op} gave nobody a reason to look twice. That is harder than it sounds.',
    history: 'Finished twenty-five jobs in a row without drawing attention to the crew.',
  },
  ghost_driver: {
    name: 'Ghost Driver', kind: 'lasting', icon: 'piloting',
    desc: 'Leaves no trace. +1 Piloting during a chase, a lockdown or a cordon. A successful getaway that costs heat costs 1 less.',
    tip: 'Put them behind the wheel on any job likely to end in a chase.',
    note: 'Five clean exits, no scraped paint and nobody remembering the plate. We might be getting good at this.',
    history: 'Built a reputation for leaving trouble without a trace.',
  },
  scarred: {
    name: 'Scarred', kind: 'lasting', icon: 'scar',
    desc: 'A bad wound left its mark. +1 Nerve on job rolls when someone is badly hurt or the crew is being threatened. No effect in fights. Injuries take a day longer to heal.',
    tip: 'Expect them to be out a little longer every time they are hurt. Their scars also mean they can be offered a seat among the tong\'s elders when one is free.',
    note: '{op} made it through. We should remember that surviving something and escaping it are not the same.',
    history: 'Survived being badly hurt and carried the scars forward.',
  },
  crew_anchor: {
    name: 'Synergy', kind: 'lasting', icon: 'person',
    desc: 'Works well with {partner}. +1 Nerve on any job {partner} is also on, in fights too. If {partner} is critically hurt, −1 Nerve until this runner next finishes a job.',
    tip: 'Send them out together when you can. Having more than one partner along still gives +1, not more.',
    note: '{op} and {partner} have learned each other\'s pauses, bad habits and emergency signals. That is almost trust.',
    history: 'Formed a dependable partnership with {partner}.',
  },
  // The five that come with being Renowned (2026-12-31, core/fame.js grantTitle): one each, by what they are known for (data/paths.js). `fx` holds
  // the numbers. Two of the same on a job count once.
  hammer: {
    name: 'The Hammer', kind: 'lasting', icon: 'closeCombat', fx: { openAim: 3 },
    desc: 'Renowned for winning fights. In the first round of a fight, every enemy has −3 to hit.',
    tip: 'Worth bringing when a fight is likely. The effect stops if they go down, and a second Hammer on the same job adds nothing.',
    note: 'The other side saw {op} walk in and forgot what they were holding. That is what a name is for.',
    history: 'The street learned what happens to people who fight them.',
  },
  shadow: {
    name: 'The Shadow', kind: 'lasting', icon: 'stealth', fx: { alert: 0 },
    desc: 'Renowned for never being seen. The first failed Stealth roll on a job leaves the alert where it is, whoever made it.',
    tip: 'Best on quiet jobs, where the alert matters most. A second Shadow on the same job adds nothing.',
    note: 'People keep asking me what {op} looks like. I tell them I have no idea. It is nearly true.',
    history: 'Everyone knows the work, and nobody can describe the runner.',
  },
  rainmaker: {
    name: 'The Rainmaker', kind: 'lasting', icon: 'coin', fx: { pay: 0.05 },
    desc: 'Renowned for landing the big jobs. A job at threat 4 or higher pays 5% more when this runner helps finish it.',
    tip: 'Save them for the biggest jobs on the board. A second Rainmaker on the same job adds nothing.',
    note: 'Clients hear {op} is coming and find a little more in the envelope. I have stopped asking how.',
    history: 'Clients started paying for the name as well as the work.',
  },
  survivor: {
    name: 'The Survivor', kind: 'lasting', icon: 'heart', fx: { heal: 0.2 },
    desc: 'Renowned for surviving anything. New wounds take about 20% less time to heal.',
    tip: 'Back at work sooner after getting hurt, but wounds are as dangerous as ever while a job is on.',
    note: 'The clinic keeps a bed for {op}, and {op} keeps leaving it early.',
    history: 'Walked out of jobs that should have finished them.',
  },
  mainstay: {
    name: 'The Mainstay', kind: 'lasting', icon: 'person', fx: { fatigue: 5 },
    desc: 'Renowned for showing up. Everyone else who comes back from a job with this runner gains 5 less fatigue.',
    tip: 'Good on hard jobs, which tire a crew the most. A second Mainstay on the same job adds nothing.',
    note: 'New runners settle down when {op} is on the job. {op} has seen worse, and it shows.',
    history: 'The runner the others hope to see on the job.',
  },
  shaky: {
    name: 'Shaky', kind: 'temporary', icon: 'wave', setback: true,
    desc: 'Still shaken from getting hurt. −1 Nerve. −1 more on every roll when sent alone on side work, a post or a journey.',
    tip: 'It passes after three finished jobs where they don\'t get hurt or fail a roll, so easy, low-risk jobs help. Avoid sending them out alone until then.',
    note: '{op}\'s hands are still shaking when nobody is watching. We are watching.',
    history: 'Came too close and struggled to settle afterwards.',
  },
  riding_high: {
    name: 'Riding High', kind: 'temporary', icon: 'rise',
    desc: 'Confident after a run of good jobs. +1 on the runner\'s own first roll of each job.',
    tip: 'It ends as soon as one of their rolls fails, or after a week without work, so keep them busy while it lasts.',
    note: 'Three clean jobs and {op} has started walking faster. Let us spend the confidence before it becomes stupidity.',
    history: 'Entered a run of clean work with confidence to spare.',
  },
  district_rhythm: {
    name: 'District Rhythm', kind: 'temporary', icon: 'pin',
    desc: 'Knows {district} well right now. +1 on the runner\'s own first roll of a job in {district}. −1 on that first roll anywhere else.',
    tip: 'Keep them working in {district}. It passes after two jobs somewhere else.',
    note: '{op} knows when the shutters open and which alleys flood. Elsewhere, {op} keeps looking the wrong way.',
    history: 'Fell into the working rhythm of {district}.',
  },
  known_face: {
    name: 'Known Face', kind: 'temporary', icon: 'eye',
    desc: 'A familiar face in {district} now. +1 Social and −1 Stealth on work there.',
    tip: 'Use them to do the talking in {district}, not the sneaking. It passes after two weeks without them drawing heat there.',
    note: 'People there know {op}\'s face now. Some smile, some reach for the shutters. Both count.',
    history: 'Became recognisable after repeated trouble in {district}.',
  },
  second_wind: {
    name: 'Second Wind', kind: 'temporary', icon: 'heart',
    desc: 'Can push through a light injury. Once a job, the first roll while lightly hurt gets +2, which cancels the penalty for being hurt. No effect in fights.',
    tip: 'It works on jobs, not on side work, and it is used up after three times.',
    note: '{op} keeps finding something after the tank reads empty. There will still be a bill later.',
    history: 'Learned to push through when a job should have beaten them.',
  },
  client_favourite: {
    name: 'Client\'s Favourite', kind: 'temporary', icon: 'coin',
    desc: '{client} likes working with this runner. Finishing a job for {client} with this runner on the inside team earns 1 extra trust.',
    tip: 'Keep them on {client}\'s work. It ends if a job for {client} with them on it is abandoned or someone is lost, or after five finished jobs for other clients.',
    note: '{client} considers {op} a favourite now.',
    history: 'Became a preferred runner of {client}.',
  },

  // Group 2: these read what kind of situation a crisis is (crisis.situations).
  light_fingered: {
    name: 'Light-Fingered', kind: 'lasting', icon: 'stealth',
    desc: 'Good with locks and quiet entrances. +1 Stealth when getting into, or past, somewhere locked or guarded. No bonus during a getaway.',
    tip: 'A natural pick for the inside team on a break-in.',
    note: 'Four locked places, four quiet exits. We have stopped asking how {op} opened the doors.',
    history: 'Learned to enter secured places without leaving a story behind.',
  },
  crowd_reader: {
    name: 'Crowd Reader', kind: 'lasting', icon: 'social',
    desc: 'Can tell which way a crowd will turn. +1 Social when there are crowds, witnesses or bystanders around.',
    tip: 'Useful on jobs in busy places: markets, clubs, stations.',
    note: '{op} is learning that a crowd moves before it speaks. Watching the shoulders helps.',
    history: 'Learned to read a crowd before it turned.',
  },
  wirewise: {
    name: 'Wirewise', kind: 'lasting', icon: 'tech',
    desc: 'At home with patched-up hardware. +1 Hacking on cheap, salvaged or damaged tech. No bonus against corporate systems.',
    tip: 'Best on street jobs. Against towers, labs and corporate security it makes no difference.',
    note: 'Give {op} burnt wiring and three incompatible parts, and apparently we have a working machine.',
    history: 'Became skilled at repairing cheap and salvaged technology.',
  },
  corner_fighter: {
    name: 'Corner Fighter', kind: 'lasting', icon: 'closeCombat',
    desc: 'Fights harder when the crew is losing. In a fight, +1 to hit once anyone on the crew has been hurt. When a job turns violent, +1 Shooting on rolls once anyone has been hurt on that job.',
    tip: 'They are at their best when a fight is going badly, so they are a good one to have along on violent jobs.',
    note: '{op} fights better when someone is standing behind. We know where to put {op} now.',
    history: 'Learned to hold ground while others escaped.',
  },
  rattled_by_sirens: {
    name: 'Rattled by Sirens', kind: 'temporary', icon: 'siren', setback: true,
    desc: 'The police are hard to face. −1 Nerve on job rolls when the Harbour Police or the Wet Sleeve are involved. No effect in fights.',
    tip: 'It passes after about two successful rolls in crises with the police. Smaller successes count for less. Until then, think twice about jobs where the police could turn up.',
    note: 'A siren went past the safehouse and {op} stopped talking. We have heard louder silences.',
    history: 'Struggled around Harbour Police after being detained.',
  },
  short_fuse: {
    name: 'Short Fuse', kind: 'temporary', icon: 'bolt',
    desc: 'Quick to anger. In a fight, +1 to hit. On a job, +1 Shooting when someone threatens the crew or things turn violent. −1 Social when someone threatens the crew.',
    tip: 'Good on violent jobs, but don\'t let them do the talking. It wears off after three finished jobs without a Shooting roll; fights on the map don\'t count. Get it three times and they become a Hothead for good (+2 Shooting, −2 Nerve).',
    note: '{op} is arriving angry and waiting for events to justify it. That order concerns us.',
    history: 'Became quick to escalate after repeated confrontations.',
  },
  burned_out: {
    name: 'Burned Out', kind: 'temporary', icon: 'battery', setback: true,
    desc: 'Worn down by too much tech work. −1 Hacking and −1 Nerve. −1 more on any roll involving implants or neural load.',
    tip: 'Rest is the cure: it passes after three days with no jobs, side work, posts, journeys or time in the Nines. Keep them off hacking work until then.',
    note: 'Memory stutter, flat voice, headache behind the eyes. We are calling this downtime before {op} calls it normal.',
    history: 'Pushed failing hardware until their own nerves pushed back.',
  },
  overconfident: {
    name: 'Overconfident', kind: 'temporary', icon: 'star',
    desc: 'A run of hard calls went well. +1 on the hardest rolls. −1 when the crew picks the easiest choice in a crisis.',
    tip: 'Pick the bolder choices when they are the one rolling. It ends after a failed roll or an injury.',
    note: 'Four hard calls went {op}\'s way. {op} has started treating caution like a personal insult.',
    history: 'Mistook a run of difficult successes for invulnerability.',
  },
};
