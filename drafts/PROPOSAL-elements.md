# Proposal: element families, their archetypes and perks, and the system that makes them combine

Status: **brainstorm for the owner, 2026-12-10. Nothing here is built, decided or canon.** Names are drafts; any that ship go through the `add-lore` skill first. Numbers are placeholders until the sims (`scripts/sim-*`) say otherwise.

Read first: `drafts/PROPOSAL-build-vocabulary.md` (the words every piece is written in, and the no-pairs rule), `drafts/PROPOSAL-combat-builds.md` (the effect library, archetypes and reactions of 2026-11-16), `drafts/PROPOSAL-weapon-types.md` (weapons as combat types), `docs/research/eslabong.md` section 9 (what holds Eslabong's players: watching their own build fight its own way).

## 1. The ask (owner, 2026-12-10)

> "Can you come up with some perks and archetypes, maybe a shock electric based group. Flame ones obviously. Maybe Thermal based. Cold based ice weapons. Hacking ones. Try to help me think of more, let's be exhaustive and take our time developing the flexibility and systems to make it interesting like Eslabong."

So this file does three things: (2) checks what's already built, (3) proposes the **system** that makes elements combine without anyone writing every combination by hand, and (4–5) fills it with families, archetypes and perks, the five asked for first and then the rest.

## 2. What already exists (checked against the code, 2026-12-10)

| Family | Built | Where |
| --- | --- | --- |
| Fire | Incendiary Rounds: hits and cracks set `burning` (10 HP a round for two rounds, machines too, never spreads) | `data/builds.js incendiary` |
| Shock | Surge Rounds (10 HP past the plate on a machine), Surge Arrow (a machine loses its next action); both do nothing to people | `data/builds.js shortcircuit`, `surgeArrow` |
| Laser (thermal's nearest) | The Liner: pierce 1, banks into a second enemy, Overcharge then a round's vent, seen once a fight for heat | `docs/BATTLES.md` "The Liner" |
| Bio | Cytotoxic and Contagion Vectors (`infected`, spreads on a fall; machines immune) | `data/builds.js` |
| Mark, breach, fear | Spotter's Eye (`marked`), Breacher (`exposed`), Rout (`shaken`) | `data/builds.js` |
| Hacking | The cyberdeck from the chair: 3 uses to disable or take a drone, jam a call, blind a shot; costs neural load | `data/gear.js deck`, `docs/BATTLES.md` |
| Stealth heat | Heat veils (canon: blur you on thermal and cameras) | `WORLD.md` "Context block" |
| Enemy tags | `synthetic`, `armoured` | `data/fights.js foeTags` |
| Triggers | `onAttack`, `onHit`, `onCrack`, `onKill`, `onMissed` | `core/fight.js VOCAB` |

The foundation is good: a status on a body, pieces that read it, tags that resist it. What's missing is (a) each family having **its own job in a fight**, so fire, shock and cold don't all turn out to be "10 HP a round with a different colour", and (b) a way for families to **react with each other** without pieces naming each other.

## 3. The system

Eight layers. Each is small. Together they're where the "nobody planned this" moments come from.

### 3.1 A family owns one verb

The main rule: **each family owns one thing no other family can do.** If two families share a verb, the stronger one wins and the other is a reskin.

| Family | The verb it owns | Its status | Strong against | Weak against | What it costs |
| --- | --- | --- | --- | --- | --- |
| **Fire** | Damage that **panics** and **holds ground** | `burning` (exists), burning ground | Organic crowds, cover | `fireproof`, rain | Heat (fire gets seen) |
| **Shock** | **Chains** from body to body; **shorts** machines | `shorted` (machines), `jolted` (people) | Machines, wet, metal, clumps | `insulated`, one spread-out enemy | Charge cells |
| **Thermal** | **Builds up** to a meltdown; **sees heat** | `heat` gauge: warm, hot, **overheated** | Plates, chrome, guns that jam | `cooled`, swarms (too many to heat) | The wielder's own heat (vents) |
| **Cryo / ice** | **Tempo**: a chilled enemy acts *after* the crew | `chilled`, then `frozen` (and `brittle`) | Brutes, chargers, anything about to fire | `cold-hardened`, fire on the same body | Canisters (limited, bought) |
| **Hacking** | Touches the **enemy's cards**: see, cancel, retarget, seize | `breached` (on `networked` bodies) | Machines, chromed corp teams, radios | Unwired gangs, `firewalled` | Neural load (the runner's head) |
| Kinetic | **Moves bodies**: knock back, knock down, shatter | `staggered` | Brittle, chargers, the bunched-up | Plated brutes, ranged groups | Stamina (a round to recover) |
| Sonic | Breaks **calls and nerve** | `deafened` | Alarms, backup, superstitious gangs | Machines (no ears), stealth jobs | Stealth (it's loud) |
| Chem | **Strips armour for good**; quiet poison | `corroded`, `poisoned`, smoke | Plated enemies, organics | Hazmat, machines (poison) | Money (supplies) |
| Light | Ruins **aim** and draws fire | `dazzled`, decoys | Gunners, chrome eyes | `dark`-adapted, machines' sensors | Gives your position away |
| Magnetic | **Pulls bodies together**, disarms | `magnetised` | Spread-out groups, metal | People with no metal | Battery |
| Explosive | **Area** and **terrain** | none (instant), `shrapnel` | Doors, groups, cover | Spread-out, quiet jobs | Heat, gear |
| Nanite | **Repairs** your side, **eats** theirs | `swarmed` | Armour (theirs), wounds (yours) | Nothing much; rare and expensive | Money |
| Stims | Changes **your own** tempo | `surging`, then `crashing` | Short fights | Long fights | A crash, and the body's tolerance |
| Bio | **Spreads** through a pack (exists) | `infected` | Packs of people | Machines, a lone boss | (none yet) |

Fourteen families is far too many to ship. They're all here because you asked for the whole space; section 9 suggests an order.

### 3.2 Properties and reactions: how families combine without naming each other

`PROPOSAL-combat-builds.md` section 5 lists reactions as status pairs (flame + cryo = thermal shatter). Written that way, every new family needs a row against every old one, so fourteen families means ninety-one rows. And a row that names two families breaks the no-pairs rule one level up.

**Proposal: statuses, tags, places and weather carry properties, and reactions are written between properties.** About eight properties:

| Property | Carried by |
| --- | --- |
| `hot` | `burning`, `heat` at hot or above, burning ground, foundry sites |
| `cold` | `chilled`, `frozen`, reefer containers, cold rooms |
| `wet` | `soaked`, rain (typhoon signal 3 and up), the Docks' quays, the Silt, a sprinkler set off |
| `conductive` | `armoured` and `synthetic` bodies, `magnetised`, cranes and gantries |
| `flammable` | oil, Night Market stalls, `poisoned` by some chems, spore clouds |
| `networked` | `synthetic` and `chromed` bodies, Glass Heights sites, anything a deck can ride |
| `brittle` | `frozen`, `corroded`, glass |
| `obscured` | smoke, steam, darkness, a heat veil |

A hit **carries** its family's property (a fire hit carries `hot`, a shock hit carries `shock`), and when it lands on a body that has a property in the table below, the reaction fires. Neither piece knows the other exists.

| Lands with | On a body that is | Reaction | What happens |
| --- | --- | --- | --- |
| `hot` | `cold` | **Thermal shock** | A burst of damage; both statuses cleared. Either order works. |
| `cold` | `hot` | **Thermal shock** | The same. |
| `cold` | `wet` | **Flash freeze** | Straight to `frozen`, skipping `chilled`. |
| `shock` | `wet` | **Conduct** | The arc reaches every wet body in the group. |
| `shock` | `conductive` | **Long arc** | One more jump in the chain. |
| `hot` | `wet` | **Steam** | The group is `obscured` for a round: everyone in and into it misses more, both sides. |
| `hot` | `flammable` | **Flare** | `burning` jumps to the whole group once. |
| `hack` | `networked` | **Jump** | A breach spreads to the next networked body. |
| `kinetic` (a heavy hit) | `brittle` | **Shatter** | Double damage or the plate goes; a kill throws shrapnel into the next body. |
| any | `corroded` | **Bare** | Counts as `exposed`: the next hit ignores the plate. |
| `shock` | `magnetised` | **Coil** | The whole pulled-in clump takes the arc. |
| `obscured` | (a shooter with a thermal sight) | **Sees through** | The thermal sight ignores the miss step. |

What this buys:

- **Cross-crew combinations come free.** The Docks' rain makes everyone `wet`; your Linesman's baton now conducts through a whole group; your Reefer's spray flash-freezes. Nobody wrote "shock + rain".
- **Places and weather mean something.** A typhoon signal on the job day changes which of your runners shine. That's a planning-read decision (who to send), which is where the owner put choices (2026-11-16).
- **A new family adds one or two properties, not a row against every family.**
- **It keeps the no-pairs rule.** A test can check that every reaction is written between properties and never names a piece or a family.

Guardrails for reactions: one reaction a hit; a reaction can't cause another reaction in the same chain (the vocabulary's "no loops"); each has a log word and a look, or it isn't in the game yet; each shows in the round's preview ("Conduct: arcs to 3").

### 3.3 Where an element comes from: five slots, not one

An element shouldn't need its own gun. A runner's element comes from whichever slot carries it, so one weapon makes several builds:

1. **The weapon.** A flamethrower is fire; a stun baton is shock; a cryo sprayer is cold. Shape *and* element.
2. **The ammunition** (the payload slot, as Incendiary is now). Dragon's breath shells in a shotgun, ice rounds in a sidearm, shock arrows in a bow. **The same weapon, a different element.** This is the main multiplier.
3. **The move** (Ricochet, Overcharge): the delivery. Ricochet carrying shock rounds is a chain gun; Ricochet carrying ice rounds chills three.
4. **A throwable or gadget** (a new small slot, one use a fight): a thermite canister, a cryo grenade, a flashbang, a tesla trap. Lets a non-specialist dip into a family once.
5. **Gear perks** (section 6): small bends on any item.

A runner might be **a rifle (shape) with ice rounds (element), Ricochet (delivery) and a flashbang (gadget)**. That line is a build, and two runners with the same rifle play differently.

### 3.4 Enemy tags: the counters

Counters come from who you're fighting, not from weakening builds (`PROPOSAL-combat-builds.md` section 1). New tags to propose beside `synthetic` and `armoured`:

| Tag | Who has it | Shrugs off |
| --- | --- | --- |
| `organic` | People (the default) | — (poison and bio need it) |
| `chromed` | Heavily implanted corp security, Glass Heights | Nothing; gives `networked`, and Licence Revoked works on them |
| `fireproof` | Hazmat crews, fire-response teams, foundry workers | `burning` |
| `insulated` | Riot police, Hoi-Sing linesmen | `jolted`, `shorted`, Conduct |
| `cold-hardened` | Reefer crews, cold-store guards | `chilled` (frozen still lands, through Flash freeze) |
| `firewalled` | Corp ICE teams, Veridian-Apex drones | `breached` (Zero-day gets through once) |
| `swarm` | Paper swarms (`drafts/PROPOSAL-weapon-types.md` section 6) | Nothing; area and chains love it |
| `boss` | Named enemies, heavy platforms | `frozen`, `shaken`, seized (control) |

The planning read already names the likely enemies (`likelyKinds`). Shown with their tags ("3 drones: synthetic, armoured · 2 hazmat: fireproof"), the question *who do we send* gets real answers.

### 3.5 Places and weather

Each district gets a **default property or two**, shown on the job card:

| Place | Properties | Who shines |
| --- | --- | --- |
| The Docks, the Silt | `wet`, `conductive` (cranes, containers), `cold` near the reefers | Shock, cryo |
| The Night Market | `flammable` (stalls, oil, gas bottles), neon (Light is stronger) | Fire, light |
| Glass Heights | `networked` everywhere, glass (`brittle` cover) | Hacking, kinetic |
| Old Town | damp (`wet` in the alleys), dark stairwells | Shock, thermal sights |
| Iron Peak | old foundries (`hot`), heavy metal (`conductive`) | Cryo (Thermal shock is easy), magnetic |
| The Hei Lok (the airship) | `networked`, its own micro-reactor (a rare jackpot site) | Hacking; fire is a very bad idea |

And **weather**: a typhoon signal makes the whole city `wet` for the day (shock and cryo up, fire down). The 2052 blackout gives a dark-site precedent: a job where the power's out is `obscured`, and a Grid Thief (section 4.2) can cause one.

Seasonal: during the **Hungry Ghost month**, superstitious gangs are easier to frighten (Sonic, Light and fear pieces stronger against them). It's superstition, never magic.

### 3.6 Costs that each touch a different system

If every family costs the same thing, the player just takes the best one. So each pays from a different pocket:

| Family | Pays with | Which system that touches |
| --- | --- | --- |
| Fire | Heat (once a fight, like the Liner; more with burning ground) | Heat and police |
| Shock | Charge cells: a battery that refills at the hall overnight | The week; the hall |
| Thermal | Its own heat: build too much and the wielder vents a round | The fight's rhythm |
| Cryo | Canisters: bought, a few a job; cheaper from Docks contacts | Money, district ties |
| Hacking | Neural load; overdraw it and the runner carries a `migraine` status after the job | The runner's health; rest |
| Sonic, light | Stealth: they break quiet | The approach |
| Chem, nanite | Money per job | The economy |
| Stims | A crash next round, and tolerance over a career (each job on stims, a little less) | Growth and wear |

### 3.7 Gauges: some families build up, some are instant

Rhythm matters as much as damage. Watching a gauge fill and then pop is half the fun.

- **Instant:** fire, explosive, kinetic. The hit is the moment.
- **Two steps:** cryo (`chilled` → `frozen`).
- **Three steps:** thermal (warm → hot → **overheated**), shock's own charge (a Capacitor holds up to three).
- **Crew-wide:** hacking's **Botnet** (each breached body adds a node; at three, one big strike).

This needs one rule change: today **a status never stacks or renews**. A gauge is a new kind of status that climbs one step a hit up to a cap, shown as pips over the body, and drops a step at each round's end. The no-stacking guardrail stays true for everything else. *(An owner question, section 10.)*

### 3.8 Archetypes are earned by doing, with tiers and crossovers

The game already has the pattern: carry a bow on three jobs with the Marksmanship for it, and the Stringer is ready to learn at a level-up (`data/specialisations.js`). Every archetype below follows it:

- **Kit → archetype.** Carry the family's kit on N jobs, have the stat, and it's offered at a level-up. One archetype a runner, as now.
- **Tiers** (the Eslabong ability evolution): after more jobs in the archetype, one upgrade is offered from two (the Torch's *Wider cone* or *Sticky gel*). That's a choice at a growth moment, Eslabong's point 7.
- **Crossovers** (rare, later): a runner whose career tracks show two families (`op.track` already counts kit carried) may be offered a hybrid perk. These gate on tracks and never name pieces, so the no-pairs rule holds.

## 4. The five families asked for

Each family below has the same parts: the fantasy, the rule, the kit (and where in Lantern Bay it comes from), **archetypes**, **perks**, moves and pieces, and its look on the stage.

### 4.1 Fire

**The fantasy:** a corridor goes orange, people break and run, and the ground keeps burning after the shot.

**The rule.** `burning` stays as built (a tick, never spreads by itself). Fire adds two things only it does:
- **Panic:** a burning body of a kind that breaks and runs (`breaks(kind)`) counts as `shaken` too. Rout's word, from a different cause.
- **Burning ground:** some fire kit lights the spot a group stands on for two rounds. Any enemy that starts a round there, or approaches through it, catches `burning`. This is area denial, which no other family has.

**Kit.** Flamethrower (close cone; the shotgun's range rule from `PROPOSAL-weapon-types.md` 5a: devastating close, thin far). Dragon's breath shells (shotgun ammo). Incendiary rounds (exists). Thermite canister (a gadget: burns through plates and doors). Molotovs (cheap, street). *Where from:* Night Market gas-bottle sellers; foundry thermite from Iron Peak's closed works.

**Archetypes**
| Archetype | Gate | What changes |
| --- | --- | --- |
| **Torch** | Strength 8; 3 jobs with a flamethrower | The cone reaches one more body. Burning ground under any group they hit close. |
| **Firebug** | Tech 8; 3 jobs with throwables | Two gadget uses a fight; their canisters always leave burning ground. |
| **Ash Walker** (a defensive fire archetype) | Cool 10; survived burning ground | `fireproof` themselves; can stand in burning ground and fight from it, so enemies that close on them catch fire. |
| **Joss Burner** (Lantern Bay) | Tech 10; Night Market rep | Projects a joss-paper hologram decoy that draws one aim a round, and bursts into flame on whoever shot it. |

**Perks:** *Sticky gel* (burning lasts a round longer) · *Long nozzle* (the flamethrower's far reach is less thin) · *Retardant lining* (vest: the wearer shrugs `burning`) · *Pilot light* (the first fire hit each fight sets burning ground) · *Clean burn* (fire's heat is 0 on a stealth approach that's already broken) · *Gas bottle* (one more throwable).

**Moves and pieces:** *Backdraft* (`onKill` of a burning enemy → `apply burning` to `nextInGroup`: fire's own spread, one jump, which is distinct from the Vectors' fall-jump because it needs the kill) · *Firewall* (an order: light the ground between a group and the crew; it can't approach this round) · *Smoke them out* (burning ground on a group in cover: its cover drops a step).

**Look:** an orange cone; burning ground drawn as low flames under the group's spot; bodies flailing as they break.

### 4.2 Shock

**The fantasy:** one hit, and blue arcs jump through a whole line of drones; the lights go out.

**The rule.** Surge's built effects stay (past the plate on machines, a short). Shock adds:
- **The chain:** a shock hit jumps to the next body in the group (one jump; Conduct and Long arc add more).
- **People too, but less:** on an organic body shock is `jolted`: its next shot is a step worse. It's no longer useless against people, and still far better against machines.
- **Charge cells** limit shock kit's specials (refilled at the hall overnight).

**Kit.** Stun baton and shock knuckles (close). Taser darts (a sidearm round). Surge rounds and Surge arrows (exist). Tesla trap (a gadget: set at a door, it arcs at the first group through it each round). Grid tap (a site gadget). *Where from:* Hoi-Sing Grid & Cable's lost stock; the 2052 blackout's grid thieves still sell the know-how.

**Archetypes**
| Archetype | Gate | What changes |
| --- | --- | --- |
| **Linesman** | Agility 8; 3 jobs with a shock weapon close | Every close hit chains; `jolted` lasts the round. Wears linesman's gloves: `insulated`. |
| **Arc Rigger** | Tech 10; 3 jobs with traps | Starts a fight with a tesla trap set (on a defence or a known door), and traps chain once more. |
| **Grid Thief** | Tech 10, Piloting 8; jobs on the wire at a powered site | Once a fight, taps the site's power: either one discharge through every `wet` or `conductive` body on the map, or **kills the lights** (the site is `obscured` for a round, both sides). |
| **Capacitor** (a tank) | Strength 10; took 5 hits in fights wearing a shock rig | Each hit they take stores a charge (up to 3). An order: discharge everything into one group. |

**Perks:** *Spare cell* (one more charge) · *Forked tip* (one more chain jump) · *Grounded boots* (the wearer is `insulated`, never hurt by their own side's Conduct) · *Overcurrent* (a short lasts two actions on a machine with no plate left) · *Quiet coil* (shock kit adds no heat) · *Static build-up* (the first hit each fight chains twice).

**Moves:** *Chain lightning* (Ricochet's shock cousin: `roundStart` + `enemiesUp 3` → chain through 4) · *Blackout* (the Grid Thief's) · *Jump start* (an ally downed this round: one jolt brings them to the edge of standing, once a fight; a medical piece from the shock side).

**Look:** blue-white arcs body to body; machines spark and drop their aim; the lights cut to black for a beat on a Blackout.

### 4.3 Thermal

**Thermal isn't fire.** Fire is about spreading and panic. Thermal is about **concentrated heat**: lasers and microwave emitters that **build up** on one target until it fails, and **seeing heat**.

**The rule.**
- **The heat gauge** on a body: warm, hot, **overheated** (three pips). Each thermal hit adds a pip; it cools a pip at the round's end.
- **Overheated** does something different by body: a plate **softens** (counts as `exposed` for every hit that round, not just the next); a machine or chromed body **throttles** (loses its action); a gunner's weapon **jams** (its aim card is spent).
- **Self-heat:** thermal weapons heat the wielder too. The Liner's vent is already this. Push too hard and they sit out a round.
- **Thermal sight:** seeing heat is the family's other half. A thermal scope ignores `obscured`, and sees through enemy heat veils (canon: heat veils blur you on thermal, so a good enough scope is the counter).

**Kit.** The Liner (exists; it becomes thermal's root). A heat lance (close, one target, fast gauge). A microwave emitter (a group at once, one pip each; organics in it are `shaken`: the "heat ray" that makes people run without burning anyone). Thermal scope (a sight perk). Heat veil (exists in lore; a vest perk or gadget).

**Archetypes**
| Archetype | Gate | What changes |
| --- | --- | --- |
| **Lancer** | Marksmanship 10; 3 jobs with a Liner or lance | Each hit adds two pips to a target already warm. Vents a round sooner. |
| **Cooker** | Tech 8; 3 jobs with an emitter | The emitter adds a pip to two groups; anyone overheated by it breaks. |
| **Heat Sink** (a tank) | Strength 10, Tech 8 | Whenever an ally vents, the Heat Sink takes the heat instead (no lost round for the ally) and stores it; an order releases it as a burst into one group. |
| **Veil** (a thermal ghost) | Stealth 10; 3 jobs with a heat veil | No enemy can aim at them in round 1; on stealth jobs they are `obscured` until they attack. |

The Heat Sink shows the vocabulary working: it listens for a new trigger, `onVent` (an ally's weapon vents), and never names the Liner. Any future weapon that vents feeds it.

**Perks:** *Heat fins* (vent one round sooner) · *Thermal scope* (ignore `obscured`; see veiled enemies) · *Focused lens* (+1 pip on a target that's already hot) · *Coolant loop* (the first vent each fight is skipped) · *Burn-in* (overheated lasts a round longer) · *Veil lining* (vest: the first aim at the wearer each fight misses a step).

**Moves:** *Meltdown* (`onKill` of an overheated enemy → its heat goes into `nextInGroup` as two pips) · *Slow cook* (an order: the whole fight on one target, every hit adding two pips, no other shots) · *Cool down* (cryo crossover, see 4.4).

**Look:** a gauge of red pips over the body; plates glowing; a jammed gun spitting smoke; the scope's view in false colour on a strong shot.

### 4.4 Cryo / ice

**The fantasy:** a spray of white, a brute slows to a crawl, and the crew drops him before he can swing. Then a hammer, and he breaks.

**Cold's verb is tempo,** and in this engine that's unusually strong and unusually readable: every enemy's threat is shown before the round. **A `chilled` enemy acts after the crew.** If the crew kills it first, its shown shot never comes. The player sees the threat on the preview, chills it, and watches it go unanswered. Nothing else in the game does that.

**The rule.**
- **`chilled`** (one round): the body's threat resolves after the crew's attacks instead of before.
- A second chill makes it **`frozen`**: it loses its action and is **`brittle`** (the next heavy hit shatters, section 3.2). Then it thaws.
- `boss` bodies can be chilled but never frozen.
- **Fire on a cold body** sets off Thermal shock (a burst, both cleared). A fire runner and a cold runner want each other.
- **Ice rounds:** frangible frozen slugs that melt away, so there are no casings and no bullets to match. A Lantern Bay heist detail, and a mechanical one: a gun firing ice rounds leaves **less heat** after the job (no evidence), at less damage.

**Kit.** Cryo sprayer (close cone, chills a group). Liquid-nitrogen lance (one target, straight to frozen on a second hit). Cryo grenade (a gadget). Ice rounds (ammo for any gun). Frost mine (a gadget for a door). *Where from:* the Docks' reefer containers and cold stores; dockworkers know the gear.

**Archetypes**
| Archetype | Gate | What changes |
| --- | --- | --- |
| **Reefer** | Strength 8; 3 jobs with a cryo sprayer | The spray chills the whole group close; one more canister a job. `cold-hardened` themselves. |
| **Stasis Medic** | Medical 10; 3 jobs with a cryo kit | **Cold as care:** an order to freeze a downed crewmate. A frozen runner can't lose HP or be finished, and comes out of it after the fight. Cryo becomes the family that keeps people alive. |
| **Frostline** | Tech 8; 3 jobs with mines | Starts defence fights with a frost mine on the way in; the first group through is frozen. |
| **Icepick** (a stealth cryo) | Stealth 10; 3 jobs with ice rounds | Ice rounds lose no damage in their hands, and the job's heat from their shots is always 0. The quiet killer. |

The Stasis Medic fits the death rule exactly. It gives the player one more way to keep a runner alive at death's door, and it's something to be shown in the round where it's picked.

**Perks:** *Insulated tank* (one more canister) · *Fine mist* (the sprayer reaches one more group, chill only, never frozen) · *Frost-bitten edge* (a close weapon's hits chill) · *Thermal blanket* (the wearer is `cold-hardened`) · *Dry ice* (a cryo hit on a burning ally puts it out; a support use) · *Cold hands* (the runner's own steady trait: they never take the `jolted`/`shaken` step).

**Moves:** *Shatter* (any heavy weapon: a hit on a `brittle` body is doubled; a kill throws shrapnel into the next) · *Deep freeze* (`onKill` of a frozen enemy → `apply chilled` to its group: the cold spreads as it breaks) · *Coolant* (thermal crossover: an order to cool an ally's weapon, so it vents a round sooner).

**Look:** white mist; a frost rim on the body; the frozen one grey and still with a crack line; shattering into glittering pieces.

### 4.5 Hacking

**The deepest family, because it touches the one thing nothing else can: the enemy's cards.** The fight already shows every enemy's threat before it rolls ("what was shown is what is rolled"). Hacking is the family that **reads and rewrites those cards**. Information is the hacker's gift in a game built on showing.

**The rule.**
- Works on `networked` bodies (`synthetic`, `chromed`, anything on a radio) and through the site (cameras, doors, lights, turrets: canon already says a runner on the wire rides "whatever is networked there").
- Each action costs **neural load**. Overdraw it and the runner leaves the job with a `migraine` status (`data/statuses.js` already holds a runner status: `unhappy`), and rest clears it.
- **`breached`**: a body that's been got into. Breached bodies are open to the stronger actions below.
- **Two places to hack from:** the chair (exists: outside, safe, limited uses) and **inside with a wrist deck** (new: shorter reach, closer to danger, but sees what the chair can't).

**The actions (each is one card trick):**
| Action | What it does to the cards |
| --- | --- |
| **Peek** | Show the next round's threats now, two rounds ahead. The planning read gets the same: a hacker on the team shows more of the job's force. |
| **Scrub** | Cancel an `alarm` or `backup` card (the jam call, as now). |
| **Swap** | Retarget one aim card: from the medic to the tank, or onto another enemy (friendly fire). |
| **Lock** (ransomware) | A breached gunner's weapon is locked: no aim card for two rounds. |
| **Seize** | Take a breached machine; its next card plays for the crew (exists for drones; extend to turrets and doors). |
| **Spoof** (a deepfake order) | A breached group with a radio gets a fake "fall back": it retreats a round, or breaks if it would. |

**Kit.** Cyberdeck (exists). Wrist deck (inside). Burner SIMs (consumables, one free trace). Breach spike (a gadget: plug into a door or turret to breach it without a roll). *Where from:* the Ghost Circuit's tunnels in Old Town (firmware flashing, siphoned corp data).

**Archetypes**
| Archetype | Gate | What changes |
| --- | --- | --- |
| **Wire Rider** | Tech 10; 3 jobs in the chair | One more action from the chair; Peek is free once a fight. |
| **Puppeteer** | Piloting 10, Tech 8; seized 3 machines | Seized machines stay seized for the fight, not one card. A swarm turned on itself. |
| **Ghost Voice** | Cool 10, Tech 8; jobs against radio-heavy enemies | Spoof and Swap cost half; Spoof can break a group of people with a radio. |
| **Ice-Breaker** | Tech 12 | Once a fight, **Zero-day**: one action goes through `firewalled`. And **Licence Revoked**: a chromed enemy's implants switch off for a round (its chrome bonuses gone, its plate soft). |
| **Botnet Herder** | Tech 10; breached 10 bodies across jobs | Every breached body is a node; at 3 nodes, one strike from all of them at once on one target. |

**Perks:** *Damped feedback* (exists: neural load floor lower) · *Burner SIM* (the first trace each job is free) · *Backdoor* (a body breached this fight stays breached: retaking it costs nothing) · *Signal booster* (the wrist deck reaches one more group) · *Ice-pick routine* (one try against `firewalled`) · *Honeypot* (an enemy hacker's first action targets a decoy).

**Hacking from the other side.** Corp ICE teams and the Ghost Circuit can hack **your** gear: a drone taken, a Liner locked, a chromed runner's implants glitched. A `firewall` perk and the Ice-Breaker answer it. That makes hacking a threat to plan around as well as a tool.

**Look:** a green trace line to the target; the enemy's card on the preview flickering and being rewritten (the swap shown *on the preview itself*); a seized drone's light changing colour to the crew's.

## 5. The rest of the space (the "more" you asked for)

Shorter: each one is a fantasy, a rule and its archetypes. Any of them could get the full treatment in a later pass.

### 5.1 Kinetic (the brawler's family)
**Rule:** heavy hits push. `staggered`: the body is knocked back out of close (it's `approaching` again) or knocked down (loses its aim card if it hasn't fired). Heavy hits **shatter** `brittle` bodies.
**Archetypes:** **Brawler** (already planned in `PROPOSAL-weapon-types.md`: charge, knock-back, hard to stop) · **Wrecker** (a sledgehammer or a breaching ram: shatter specialist, opens doors as a move) · **Bulwark** (a riot shield: knocks back whoever closes on the crew; a tank).
**Perks:** *Weighted gloves* · *Follow-through* (a knock-back throws the body into the next one: both staggered) · *Iron stance* (can't be staggered).

### 5.2 Sonic
**Rule:** `deafened`: a body's `alarm` and `backup` cards fail; organics are `shaken`. Nothing on machines. Always loud: breaks stealth.
**Kit:** flashbang, a sonic cannon from a Night Market sound-system rig, a screamer (a gadget left behind that wails).
**Archetypes:** **Banger** (flashbangs: two a fight, a whole group deafened) · **Soundman** (a sonic cannon; strongest in tight rooms) · **Ghost Show** (with Light: recorded wails and projected faces against superstitious gangs; strongest in the Hungry Ghost month).

### 5.3 Chem
**Rules:** acid `corroded` (a plate is **lost for the fight**, not cracked: armour removal that stays) · toxin `poisoned` (a quiet tick on organics only, no heat: the quiet DoT) · smoke (the group or the crew `obscured`, both ways).
**Archetypes:** **Acid Thrower** (strips a group's plates) · **Herbalist** (Old Town tea-shop poisons on darts and blades; also, from the same skill, antidotes and rest-day remedies for neural load) · **Smoke Artist** (cover on demand: every extraction easier).

### 5.4 Light
**Rule:** `dazzled`: aim a step worse. **Decoys** draw an aim card. Stronger in neon districts.
**Archetypes:** **Strobe** (a dazzler on a group each round) · **Hologram Artist** (decoys that move, two at once) · **Neon Ghost** (uses the district's signs: once a fight, a whole group dazzled where there's neon).

### 5.5 Magnetic
**Rule:** `magnetised`: pulls the bodies of a group into one tight clump, so every area or chain piece hits all of them. Disarm: a metal gun pulled out of a hand (its aim card spent). Deflect: a magnetic field slows incoming rounds (crew armour).
**Archetypes:** **Crane Hand** (Docks: rides a crane's electromagnet once a fight; a jackpot clump) · **Puller** (a handheld pull gun: the setup runner for every area build) · **Deflector** (a field on the crew; a tank with no taunt).

### 5.6 Explosive
**Rule:** area damage, terrain (doors, cover), and **shrapnel**: a body killed by an explosion throws fragments into the next.
**Archetypes:** **Breacher** (charges on doors; the name is taken by a payload, so this needs another name) · **Grenadier** (a launcher: area every round, loud) · **Demolitions** (sets the site: collapses cover onto a group, once a job).

### 5.7 Nanite
**Rule:** on your side, repair (armour back, a wound held); on theirs, `swarmed` (plates eaten a step a round). Rare and expensive: Glass Heights lab stock.
**Archetypes:** **Patcher** (nanite medic: armour back between rounds) · **Grey Goo** (a swarm grenade that eats a group's plates).

### 5.8 Stims (the self family)
**Rule:** `surging` (an extra action this round, or the next action counts as strong) then `crashing` (next round a step worse). Tolerance builds over a career.
**Archetypes:** **Burner** (a run-and-gun enforcer: kills extend the surge; the "power enforcer" of `PROPOSAL-combat-builds.md`) · **Steady** (a medic who doses others: a surge on an ally, no crash for them, once a fight).

### 5.9 Bio (exists)
The Vectors stay as they are. Two ideas for later: **Spore bloom** (a bio kill leaves a `flammable` cloud: fire sets off a Flare across the group) and **Firmware virus** (the machine version, a hacking piece that spreads like the Vectors through `networked` bodies).

## 6. Crew stories the system makes (none written as pairs)

How a fight might read once three or four families are in. Each line is pieces and properties meeting:

- **The Docks in the rain.** The typhoon signal's up, everything's `wet`. The Linesman's baton hits one guard; Conduct arcs through all four. The Reefer's spray on the wet group is a Flash freeze; the Wrecker's hammer shatters the frozen captain and the shrapnel drops the man beside him.
- **The Night Market stalls.** The Firebug's canister lands in the stalls (`flammable`): Flare, the whole group burns, and burning means shaken, so they break. Rout shakes the next one as each falls, and an Executioner piece (proposed in the build vocabulary) would pick them off.
- **Glass Heights, the corp team.** Chromed and firewalled. The Ice-Breaker's Zero-day breaches the lead; Botnet nodes build through the drones; the Lancer overheats the lead's plate; Licence Revoked drops his chrome the round the plate is soft.
- **Thermal shock by accident.** The Reefer chilled a brute to slow him; the Torch, aiming somewhere else, catches him in the cone. Thermal shock. Neither runner's piece mentions the other.
- **Seeing in the dark.** The Grid Thief kills the lights; the site is `obscured` for both sides. The one runner with a thermal scope fires as if it were daylight.
- **The heat that went somewhere.** The Lancer pushes the Liner hard and would vent; the Heat Sink takes it, banks it, and dumps it into the next group.

## 7. Enemies who use the elements

The families get better when the crew also faces them:

- **Hazmat team** (corp fire response): `fireproof`, carries foam that puts out burning and chills the crew.
- **Riot line** (Harbour Police): `insulated`, shields (knock-back), flashbangs on the crew.
- **ICE team** (Veridian-Apex): `firewalled`, hacks the crew's drones and decks.
- **Reefer crew** (the Docks): `cold-hardened`, cryo sprayers; the crew's ice is useless against them, and their own fire is the answer.
- **Rival tong signatures** (`docs/RIVAL-TONGS.md`): a rival tong could have a family it favours (one burns, one hacks), so scouting a rival tells you what to bring. Names through `add-lore`.

And gear on **the crew's** side answers them: retardant lining, grounded boots, a thermal blanket, a firewall. A small pre-job decision with a clear reason.

## 8. Checked against the rules

- **No magic.** Every effect is kit: sprayers, batteries, lasers, decks, chemicals, holograms. Ghosts are superstition (the Hungry Ghost month changes how *gangs* behave, never what's real).
- **The death rule doesn't move.** No reaction hurts a runner without a shown risk the player took. Conduct reaching a crew member standing in water, or a Flare in a group a runner is close to: either never touches the crew, or shows in the preview and only on committed risk. Recommendation: **never** on cautious and steady, and grounded boots or the like make it never at all.
- **Shown is used.** Every status, gauge pip and reaction shows in the round's preview and counts in the planning odds. Fights replay in `fight.js`, so it comes free if the rules live there.
- **Phone first, no hover.** A gauge is pips over the body; a property is a small icon on the group (a drop for `wet`, a flame for `hot`); a tap explains it. The planning read lists the place's properties and the enemies' tags in one line.
- **The no-pairs rule.** Pieces name statuses, tags and properties, never each other; reactions name properties, never families. A test can hold both.
- **Every effect has a log word and a look,** or it waits.
- **Width is the risk** (Eslabong's lesson, `eslabong.md` 9.3): fourteen families thinly made is worse than four made well. Hence section 9.

## 9. A suggested order

Each step is its own change, pictures in the Ability Lab first (`/mockup-ability`), new weapons through `/add-weapon`, sims before and after.

1. **Properties and reactions, with what's built.** Add the property layer and two reactions that use existing statuses plus `wet` from places and weather: Conduct (Surge Rounds + rain) and Flare (Incendiary + the Night Market). Small, and it proves the idea.
2. **Cryo.** `chilled` (acts after the crew) is the most original verb on the list and the easiest to read in this engine. Then Thermal shock with Incendiary. The Reefer and the Stasis Medic.
3. **Shock widened.** The chain, `jolted` on people, the Linesman and the Grid Thief (Blackout gives the first `obscured`).
4. **Hacking's card tricks.** Peek, Swap and Spoof, starting from the chair that exists. The biggest design payoff, and the biggest UI job (the preview's cards changing in front of the player).
5. **Thermal.** The gauge (needs the stacking rule change), the Liner as root, the thermal scope.
6. **Fire widened.** Panic and burning ground; the Torch (the flamethrower) arrives with the shotgun's range rule already built.
7. **The rest,** one at a time, kinetic first (the brawler is already planned).

## 10. Questions for the owner

1. **Properties and reactions (3.2):** do you like reactions written between properties (hot, cold, wet...) rather than between families? It's the main structural choice here.
2. **Gauges (3.7):** allow a new kind of status that builds in steps (thermal's three pips, cryo's two), as an exception to "never stacks"?
3. **Cold's verb (4.4):** is "a chilled enemy acts after the crew" the right identity for ice, or would you rather it be the plainer "slows and freezes"?
4. **Shock on people (4.2):** should shock do something to people (`jolted`, a step off their aim), or stay machines-only as built?
5. **Hacking inside (4.5):** a wrist deck on the inside team, or does hacking stay in the chair?
6. **Where elements come from (3.3):** is element-as-ammunition (the same gun, a different element) the main route, with element weapons rarer?
7. **Places and weather (3.5):** should the typhoon signal and the district change the elements' strength, shown on the job card?
8. **Which five first?** Section 9's order, or another?
9. **Names:** any you like or hate (Linesman, Reefer, Lancer, Ghost Voice, Ice-Breaker, Heat Sink...)? Kept ones go through `add-lore`.
