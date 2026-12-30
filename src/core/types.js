// Data shapes for the whole game, as JSDoc so editors give autocomplete
// without needing TypeScript. See DATA.md for the plain-English version.

/**
 * Stats run 1-20 (Football Manager style). 10 = competent professional.
 * @typedef {Object} Stats
 * @property {number} combat
 * @property {number} stealth
 * @property {number} tech
 * @property {number} social
 * @property {number} piloting
 * @property {number} medical
 * @property {number} cool      Composure under pressure (shown as Nerve)
 * @property {number} endurance
 * @property {number} closeCombat
 * @property {number} marksmanship
 * @property {number} demolitions
 * @property {number} strength
 * @property {number} agility
 * @property {number} speed
 * @property {number} awareness
 * @property {number} judgement
 * @property {number} teamwork
 * @property {number} leadership
 */

/**
 * @typedef {'healthy'|'light'|'serious'|'critical'|'dead'} InjuryState
 */

/**
 * @typedef {Object} Condition
 * @property {number} fatigue     0-100. Over 60 = penalties, over 85 = refuses jobs
 * @property {number} morale      0-100
 * @property {number} neuralLoad  0-100. Over 70 = warning stages begin
 * @property {number} burnout     0-100. Builds slowly over seasons
 * @property {InjuryState} injury
 * @property {number} injuryDays  Days until recovered (0 when healthy)
 * @property {boolean} [patched]  The last ten days of a serious wound: they can be sent, at a risk (core/crew.js isPatched)
 */

/**
 * @typedef {Object} Operative
 * @property {string} id
 * @property {string} name
 * @property {string} handle      Street name shown in reports
 * @property {string} [color]     Badge colour (placeholder until portraits)
 * @property {number} age         Always 18+
 * @property {string} origin      Short background line
 * @property {'medic'|'muscle'|'tech'|'driver'|'face'|'infiltrator'} role
 * @property {Stats} stats
 * @property {string[]} traits    Trait ids from data/traits.js
 * @property {number} wage        Weekly
 * @property {Condition} condition
 * @property {Object<string, number>} trust  Operative id -> -100..100
 * @property {string} bio         1-2 sentences of personality
 * @property {string[]} history   Log of notable events (story memory)
 * @property {'rookie'|'pro'|'veteran'} tier  Rookies graduate to pro at 15 in their main stat
 * @property {Stats} potential     Hidden ceiling per stat (never shown as a number)
 * @property {Object<string, number>} progress  Growth points banked towards the next +1
 * @property {Stats} startStats    Stats on the day they joined
 * @property {number} scoutError   How far off the crew's read of their ceiling is (-2..2)
 * @property {{stat: string, from: number, to: number, day: number}[]} growthLog  This season's rises and declines
 */

/**
 * A requirement a crisis choice can check.
 * @typedef {Object} Requirement
 * @property {'role'|'stat'|'trait'} kind
 * @property {string} value       Role name, stat name, or trait id
 * @property {number} [min]       For stat checks
 */

/**
 * @typedef {Object} ChoiceCost
 * @property {number} [cash]
 * @property {number} [heat]
 * @property {number} [clientTrust]
 * @property {number} [payCut]    0-1, share of pay lost
 */

/**
 * @typedef {Object} CrisisChoice
 * @property {string} id
 * @property {string} label            Button text
 * @property {'push'|'adapt'|'abort'|'stabilise'|'extract'} kind
 * @property {Requirement} [requires]  Hidden/disabled if crew can't meet it
 * @property {string} stat             Stat tested for success
 * @property {number} difficulty       Target number, 1-20
 * @property {ChoiceCost} [cost]       Paid whether it succeeds or not (negative payCut = bonus pay)
 * @property {ChoiceCost} [failureCost] Extra cost only if the roll fails
 * @property {boolean} [sure]          No roll: always succeeds (paying a toll, leaving loot)
 * @property {number} [neural]         Neural load added to whoever rolls
 * @property {string} success          Narration on success
 * @property {string} failure          Narration on failure
 * @property {'none'|'light'|'serious'|'critical'} failureInjury
 */

/**
 * @typedef {Object} Crisis
 * @property {string} id
 * @property {string} text             Situation, may use {op} for the operative involved
 * @property {string} [focusRole]      Who the crisis centres on, if anyone
 * @property {string[]} [situations]  What kind of situation it is (data/situations.js)
 * @property {CrisisChoice[]} choices  Always includes at least one abort
 */

/**
 * @typedef {Object} MissionTemplate
 * @property {string} id
 * @property {string} name
 * @property {string} district         Key from config/names.js
 * @property {'police'|'riot'|'corporate'|'drones'|string[]} [opposition]  Optional (engine-2 fights only): who stands against the crew (a list: each offer draws one, core/fight.js resolveOpposition); fills the fight with that force's grunts (data/fights.js OPPOSITION). Absent = the district's own enemies.
 * @property {1|2|3|4|5} threat
 * @property {number} pay
 * @property {number} days             Days the crew is away
 * @property {number} crewSize
 * @property {string[]} keyStats       Stats that matter most (for the risk read)
 * @property {string} brief            Client's pitch
 * @property {(string|string[])[]} beats Narrated beats, in order; a beat may be a list of versions (core/variants.js)
 * @property {{ text: string, beat?: number, version?: number }[]} [titles] An offer's titles; a tied one needs that beat version (from 1)
 * @property {Object<string, {brief?: string, beats?: Object<number, string>, words?: Object<string, string>}>} [endings]  The places it can end, by the map's target (core/endings.js)
 * @property {{ id: string, beats?: Object<number, string>, opposition?: string|string[] }[]} [behind]  Who or what is behind it, one drawn for each offer; a crisis with `behind: id` is only in that run (core/endings.js)
 * @property {string} [pickup]       What the crew boards in an extraction fight ("launch"); the van if left out
 * @property {Object<string, 'she'|'he'|'they'>} [extras]  Unnamed people the run names from its district's pool, written {key} (core/extras.js)
 * @property {{text: string, diff?: number}} [finaleFight] A guaranteed extraction fight replacing the target incident, with an optional difficulty adjustment
 * @property {Crisis[]} crises         Pool; 2-3 drawn per run
 * @property {number} heat             Heat gained on completion (0 on every job: heat comes from Loud and crisis costs)
 * @property {boolean} [breakIn]       Working against the owner of the place (a theft, a raid): only these can turn up the 'Unexpected score' twist
 * @property {boolean} [routine]       Everyday work the board offers often (docs/new-job-prompt.md "Routine work"): rookie or threat 2, crew of 2, 1-2 days
 * @property {boolean} [handsOff]      Can be sent hands-off under standing orders (core/autorun.js); defaults to true
 */

/**
 * One recorded moment of a job, for the report's full log (mission.js; save v16).
 * @typedef {Object} RunEvent
 * @property {'beat'|'twist'|'roll'|'sure'|'exit'|'critical'|'aftermath'} kind
 * @property {string} [text]           Beat or crisis text, filled in
 * @property {string} [choice]         The choice taken, filled in
 * @property {string|null} [why]       Hands-off runs: why the orders picked it
 * @property {{id: string, handle: string}} [actor]  Who rolled
 * @property {string} [stat]
 * @property {number} [value]          The roller's number after every bonus
 * @property {string[]} [notes]        Where the bonuses came from
 * @property {number|null} [die]       The d20 (null when no roll)
 * @property {number} [need]           Total needed: 10 + difficulty
 * @property {boolean} [success]
 * @property {Object} [choiceCost]     Paid whatever the roll
 * @property {Object} [outcomeCost]    Paid because of how the roll went
 * @property {{id: string, handle: string, severity: string}|null} [injury]  Exactly who was hurt
 * @property {string|null} [report]    The plain report line
 */

/**
 * @typedef {'job'|'crew'|'warning'|'rival'|'report'|'scout'|'scouting'|'finance'|'rumour'} MessageType
 */

/**
 * @typedef {Object} InboxMessage
 * @property {string} id
 * @property {MessageType} type
 * @property {number} day              Game day it arrived
 * @property {string} subject
 * @property {string} body
 * @property {boolean} blocking        Stops Continue until resolved
 * @property {number} [expiresDay]
 * @property {boolean} read
 * @property {Object} [payload]        Type-specific data (e.g. missionId)
 */

/**
 * @typedef {Object} GameState
 * @property {number} version          Save format version
 * @property {number} seed             RNG seed (deterministic replays)
 * @property {number} day              Day 1 = Monday, week 1, season 1
 * @property {number} cash
 * @property {number} dayStartCash   Cash when the day began (the top bar shows the change)
 * @property {{amount:number, what:string}[]} cashToday  Today's cash movements, for the top bar's breakdown (core/money.js moveCash; v91)
 * @property {number} heat             0-10. Cools 2 every Sunday (core/heat.js)
 * @property {?number} heatNoticeDay   Day the last fixer notice fired (14-day cooldown)
 * @property {boolean} heatWatched     Let the heat ride: the next job's first crisis roll is -1
 * @property {?{id: string, until: number}} rumour  This week's street talk (core/rumours.js)
 * @property {number} [lastJobDay]     Day the last job started
 * @property {number} reputation       0-100 within tier
 * @property {'backroom'|'street'|'district'|'city'|'harbour'} rank  The tong's rank (data/tong.js); was tier until v34
 * @property {null|'filters'|'survey'|'deeds'|'open'} siltProgress  The Silt's next lead, or open once the leads are complete
 * @property {number} rent             Weekly safehouse rent
 * @property {Operative[]} crew
 * @property {InboxMessage[]} inbox
 * @property {Object[]} memorial       Fallen operatives (each may keep `page`, the whole runner the day they died: save v122)
 * @property {string} difficulty       'story'|'standard'|'ironman'
 */

export {};
