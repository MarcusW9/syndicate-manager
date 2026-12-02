# Proposal: a fuller stat line (18 stats in five groups)

Status: proposal, nothing built, **not confirmed until the plan is finalised** (owner, 2026-11-30; first feedback in section 9). Worked out with the owner in one session after comparing Dungeons & Dynasties' runner page (about 30 attributes in Combat, Mental, Physical and Role groups; `docs/research/guild-manager-rivals.md`). The owner's feedback goes in section 9; when the list is agreed, add a row to the decision log and supersede the calls in section 7.

## 1. Why

- Our line is light: eight stats (combat, stealth, tech, social, piloting, medical, cool, endurance), and the new fight engine reads only four of them (combat, cool, medical, tech; `FIGHT_STATS` in `core/fight.js`) plus endurance for HP.
- A fuller line lets runners play differently (a brawler is not a shooter; a chair runner is not a medic) and gives the back room something to read when a runner stops going out (section 6).
- The guard rail stays: **every stat must decide something.** The stat-usage rule (`drafts/PLAN-stat-usage.md` section 3) cuts or merges a stat rolled on fewer than 20% of jobs, under 5% of decisive rolls, with +3 changing week-52 cash by under 2%. Each stat below names what it drives so it can pass.

## 2. The list

| Group | Stat | Shown |
| --- | --- | --- |
| **Weapons** | Shooting, Close Combat, Marksmanship | yes |
| **Tech** | Hacking, Demolitions, Piloting | yes |
| **Physical** | Endurance, Strength, Agility, Speed, Stealth | yes |
| **Mental** | Nerve, Awareness, Judgement, Social | Judgement hidden (words, sharpened by scouting) |
| **Support** | Medical, Teamwork, Leadership | yes |

All on the 1-20 scale with a hidden ceiling, as today.

## 3. What each stat does

### Weapons
- **Shooting:** the attack roll with pistols, rifles carried inside, shotguns (today's combat roll, `core/fight.js`). Firefight beats.
- **Close Combat:** the attack roll with blades and fists. Its own way to play, not a weaker shooter (section 4).
- **Marksmanship:** the rifle's overwatch shots (today the rifle kit rolls combat, `data/gear.js`), long and called shots in beats.

The **weapon decides the stat**: a runner's kit picks whether they roll Shooting or Close Combat.

### Tech
- **Hacking:** what the lore calls working "on the wire" (`WORLD.md`): jamming (today's tech roll), looping cameras, holding doors, killing the lights, **taking over turrets**, a stun through an implant; the chair runner's work (section 5). Tech beats.
- **Demolitions:** breaching a door to open a route, charges, traps; breach beats, safes.
- **Piloting:** flying drones (today's drone overwatch roll), the van holding and the getaway, boats (`drafts/PROPOSAL-piloting.md`).

### Physical
- **Endurance:** HP. Today 10 HP per two points of endurance, at least 30 (`FIGHT.hpUnit`, `endurancePerPip`, `minHp` in `data/fights.js`): endurance 14 is 70 HP. Off the job: fatigue, healing speed, multi-day away work, decline with age (spec 10a).
- **Strength:** close-combat damage (section 4); a shield absorbing more (today the *Strong* trait's proposal); carrying the wounded; heavy weapons and kit. Off the job: hauling, labour side work.
- **Agility:** the chance to dodge a hit (today cool lowers the chance of being hit). Climbing, entry routes, tight spaces.
- **Speed:** who acts first in a round (a fast runner can stop a planned enemy move before it lands); boarding the van and getting out (today sorted by cool); moving and acting in the same round (today the *Quick* trait). Escapes on foot, chases.
- **Stealth:** approaches that stay quiet, striking first from an ambush, letting close fighters start close.

### Mental
- **Nerve:** how well a runner fights when hurt: no penalty at low HP, shaken later, holding at death's door. **Nerve does not add HP**: the old engine gave cool extra HP and counted it twice (spec 10a). Endurance is how much HP; Nerve is what they do with it. Crisis rolls under pressure.
- **Awareness:** seeing more of the enemy's planned moves and seeing them earlier; spotting ambushes; spotting a job's twist before it hits. Raises any overwatch's calls (rifle, drone or deck).
- **Judgement** (hidden): judgement calls in crises; a failed roll costs one step less; answering a call-in nobody picked up; following the fallback order well (`drafts/PROPOSAL-leadership.md`).
- **Social:** talking someone round or leaning on them, pay asks, clients, signing recruits, rival contacts. Barely read in fights; it must earn its place in jobs.

### Support
- **Medical:** patching, stabilising, the medic's aura; injuries heal faster at home (`drafts/PROPOSAL-medical.md`).
- **Teamwork:** shielding or covering one teammate, lending a hand (+ to their roll), carrying the wounded; crew bonds. Teamwork is for the **one person beside you**.
- **Leadership:** for the **whole crew**: steadier in fights, and **morale** (`condition.morale` already exists; it drops 15 when the crew loses someone) falls less and recovers faster. The Leader slot (section 5).

## 4. Close Combat as an archetype

Samurai, boxers, blade fighters play differently from shooters:
- **They must close in:** a round getting in, exposed while they do. Stealth or an ambush lets them start close.
- **Once in, they hit harder and ignore cover** (cover is what protects enemies from shooters).
- **They tie an enemy up:** that enemy's telegraphed move doesn't happen.

**The body behind the blow (owner, 2026-11-30):** close combat should lean on the physical side, not only the skill. Proposed split: **Close Combat** decides whether the blow lands; **Strength** adds to its damage; **Agility** helps a close fighter get in and parry; **Speed** shortens the round spent closing. A shooter's damage comes from the gun; a close fighter's from the body, so the two archetypes grow different stats.

**Blades come later** (owner): close-combat weapons (blades, knuckles, batons) as a gear family of their own, after the stats.

A shotgun stays a Shooting weapon, best up close. Fights have no distance today, so this needs a "close" state per runner and enemy in `core/fight.js`.

## 5. Overwatch and the command chair

**Each overwatch kit rolls its own stat:** rifle: Marksmanship; drone: Piloting; **cyberdeck (new): Hacking.** Marksmanship does not count for a drone pilot. Awareness improves the calls from any of the three.

**The chair runner** (the owner's lore: someone in a command chair watching cameras and drones, calling what's coming like a rally co-driver, hacking and taking people down) fills the Overwatch slot with a deck.

**Leading from the chair.** The leadership draft gives a leader inside the full bonus and one in the van half. Proposed instead: two kinds of leader, neither weaker.

| | Leading from inside | Leading from the chair |
| --- | --- | --- |
| Strength | **Steadying:** crew Nerve and morale hold, fewer shaken | **Directing:** sees more of the enemy's plans; can re-order a runner mid-fight once or twice |
| Reads | Leadership + Nerve | Leadership + Awareness + Judgement |
| Risk | Can be shot like anyone inside | Safe, but jammed comms or a hit van cut the directing |
| Also | Fights | Hacks (cameras, doors, turrets) |

A brawler-captain keeps a nervous crew steady face to face; a chair runner makes a skilled crew sharper.

**Two leaders (owner, 2026-11-30: "we might even just have two leaders").** A squad may field both: one leading inside, one in the chair. Their effects are different (steadying and directing), so they add up without doubling one number. Open: whether two leaders need a working bond (Teamwork, or having led together before) or risk crossed orders.

## 6. Back office: where the stats go after the jobs

Runners move into back-room seats by promotion, retirement, or **an injury that ends their time on jobs** (new; `drafts/PROPOSAL-staff.md` only has retirement). The seats from that draft, with the stats they read:

| Seat | Reads |
| --- | --- |
| Scout | Judgement + Awareness (the staff draft has social + cool) |
| Medic | Medical |
| Fixer | Social |
| Trainer | Their best stat + Leadership |
| **Council / Leader** (new) | Leadership + Judgement |

This gives Judgement, Awareness and Leadership weight off the job too, which helps them pass the stat-usage rule.

## 7. Earlier calls this reopens

- **Endurance as the one physical attribute; strength and speed as traits** (spec 10a, 2026-11-11). Owner, 2026-11-30: no longer holds; Strength, Agility and Speed join. *Quick* becomes a high-Speed perk rather than the only way to be fast.
- **"Eight or nine attributes"** (`drafts/PROPOSAL-leadership.md` call 10).
- **The leader in the van gets half** (`drafts/PROPOSAL-leadership.md` call 4): replaced by section 5.
- **Suppression stays removed** (spec, 2026-11-10): no Suppression stat.
- **Leadership and judgement as stats, low at the start, grown from the record, little decline with age** (2026-11-11): kept.

## 8. Moving saves over

Each runner's old stats become the new ones, seeded from the save's seed and the runner's id (like `rollEndurance`), each within a point or two of its source, ceilings the same way. `SAVE_VERSION` bump and a block in `migrate` (`src/save/save.js`).

| Old | New |
| --- | --- |
| combat | Shooting, Close Combat, Marksmanship |
| tech | Hacking, Demolitions |
| cool | Nerve, Agility, Speed, Awareness |
| endurance and combat | Strength (from both, leaning on endurance; muscle recruits high) |
| piloting, stealth, social, medical, endurance | the same stat |
| (none) | Teamwork (rolled mid-low), Leadership and Judgement (low, per the 2026-11-11 call) |

Wages and the hidden rating rescale (they sum stats today). Jobs' `keyStats` and crisis rolls name old stats: map each old name to its main new stat first (combat → Shooting, tech → Hacking, cool → Nerve), then give beats their own stats job by job.

**Slice 1, as built (2026-11-30, save v94; rechecked mapping).** The keys `combat`, `tech` and `cool` stay and read Shooting, Hacking and Nerve, so no roll, trait or wage moves. The ten new keys come from `core/statline.js` (s = the old stats, m = 1 for muscle), each plus a seeded −1/0/+1, clamped 1–20; ceilings the same way from the old ceilings:

| New | From |
| --- | --- |
| Close combat | combat − 1 + m |
| Marksmanship | combat − 2 |
| Demolitions | avg(tech, combat) − 1 |
| Strength | (2 × endurance + combat) / 3 + m |
| Agility | avg(stealth, combat) |
| Speed | avg(stealth, endurance) |
| Awareness | avg(cool, stealth) |
| Judgement | cool / 2 + 2 |
| Teamwork | avg(cool, social) − 2 |
| Leadership | 2 + social / 4 |

Change from the table above: Agility and Speed come from the physical side, not from cool (a calm hacker shouldn't start nimble). Wages and the rating still sum the old eight; rescaling waits until the new stats do something. The runner page uses layout B from `docs/mockups/2026-11-30-stat-glance/` (owner's pick).

Possible slices: (1) the stats, the migration and the runner page in five groups, old rolls mapped; (2) fights: Close Combat, Agility, Speed, Nerve, the deck overwatch; (3) the Leader slot and the chair; (4) jobs' beats; (5) the back room. `scripts/sim-stats.mjs` after each.

## 9. Owner's feedback and open questions

First pass (2026-11-30), not confirmed until the plan is finalised:
1. **The list and groups:** "makes sense". Strength added for close combat (section 4), making 18.
2. **Spelling:** **Judgement**.
3. **Close Combat:** the shape is fine; it should also draw on Strength and the physical side for damage; blades come later.
4. **Leaders:** a good leader works either way; possibly **two leaders** (section 5).
5. **Back office:** looks good so far.

Still open:
6. Two leaders: free to combine, or do they need a bond?
7. Strength's numbers: how much damage per point, and whether it also feeds HP (it should not double endurance's job).
8. Order of slices (section 8), and is the runner page with 18 bars at phone width the first thing to mock up?

## 10. Calls from the 2026-11-30 brief, and traits a new stat would duplicate

Owner's calls (recorded here; the brief named `PROPOSAL-stat-line.md`, which isn't in this checkout, so they land in this file):
- **Demolitions** is an explosive-weapon family: grenades, launchers, charges. Hits a group; loud.
- **Agility** is dodging, its own incident scenarios, and damage scaling on some showcase moves. Its dodge share stays small,
  since dodge is rolled against every enemy shot.
- **Close Combat** uses Strength for damage; blades later. A leader can work from inside, from the chair, or both.

Still open:
- Agility's dodge share.
- The Strength damage formula: proposed `max(0, floor((Str-10)/4)) x 3` HP, close combat only.
- Which showcases scale from Agility.
- What explosives cost: alert, heat, friendly fire.

Earned traits (`src/data/earnedTraits.js`) that a new stat would duplicate. Each needs a call: keep it as flavour, repoint it, or
cut it.

| Trait | What it does now | Duplicates |
| --- | --- | --- |
| `steady_under_fire` | +1 cool when someone's hurt | Nerve |
| `scarred` | +1 cool | Nerve |
| `shaky` | −1 cool | Nerve |
| `rattled_by_sirens` | −1 cool | Nerve |
| `crew_anchor` | +1 cool with a partner | Teamwork |
| `corner_fighter` | +1 combat once someone's hurt | Shooting or Close Combat |
| `short_fuse` | +1 combat, −1 social | Close Combat; Social |
| `ghost_driver` | +1 piloting in escapes | Piloting (or Speed) |
| `wirewise` | +1 tech on street hardware | Hacking |
| `light_fingered` | +1 stealth in secured places | Stealth (or Agility) |
| `crowd_reader` | +1 social with a crowd | Social or Awareness |
| `clinic_hands` | medical bonus | Medical |
| `burned_out` | −1 tech and cool | Hacking; Nerve |
| `known_face` | −1 stealth, +1 social | Stealth; Social |
| `second_wind` | shrugs off a hurt | Nerve and Endurance |

The born traits proposed in spec 10a, *Quick* and *Strong*, now duplicate Speed and Strength outright: drop them.

Step 0 mockup: `docs/mockups/2026-11-30-stat-line/`.

## 11. Slice 2 calls (owner, 2026-12-01)

Fights read the new stats. The owner's calls for this slice, then the answers to four questions asked while building it:

1. **Agility dodge, one third.** The incoming-shot formula (`core/fight.js aimChance`, which read cool at 5% a point) reads
   **(2 × Nerve + Agility) / 3** in place of cool. A runner whose Agility equals their Nerve is unchanged. Previews use the same function.
2. **Strength damage:** `max(0, floor((Str − 10) / 4)) × 3` HP, **close attacks only**, added to the base hit like weapon damage (so a
   strong hit doubles it). Strength never adds HP.
3. **Close combat lands.** A "close" state per runner and enemy; close attacks roll Close combat, ignore cover, and take a round to
   close in (a stealth approach or an ambush starts close).
   - **Bare hands are a real close weapon**, not a stopgap: a brawler fights with fists and never needs blades. Not made weaker than a
     gun by design; Close combat and Strength carry them.
   - **Room for later, not built:** fist weapons (knuckles and the like) as their own gear, and cyberware that improves close combat.
     One place gathers a close attack's roll bonus and damage bonus, so gear and cyberware can add to it.
   - **Monks:** a new kind of recruit who starts with better Close combat (and some Agility and Nerve), like muscle recruits today.
     New lore, through the add-lore skill. Existing saves are untouched.
   - If the early-game sim moves too much with bare hands as close attacks, report the numbers and ask before changing anything.
4. **Agility's special move:** no existing move scales from Agility (Ricochet stays on Shooting). One new move in `data/builds.js
   MOVES`: a **counter** (when a shot misses this runner, they close on the shooter and strike; Agility adds damage in Strength's
   units). Name and wording are drafts (`drafts/writing-tasks.md`).
5. **Speed** decides who acts first in a round (the van boarding, ordered by cool before, goes to Speed). **Rifle overwatch rolls
   Marksmanship.**
6. **Growth and ageing:** Close combat, Strength, Agility and Speed grow and age like the old stats (no group order yet). **Wages
   unchanged:** `marketWage` keeps summing the old eight until role-weighted wages are built.
7. **Traits:** Corner Fighter and Short Fuse become "+1 to the attack roll" (either weapon). Nothing else moves this slice.
8. **Explosives** (Demolitions) wait for their own slice. Planned costs when they come: +1 on the alarm clock per throw, +1 heat for a
   job that used them, no friendly fire at first.

Asked during the build (owner, 2026-12-01):
- **A monk is a background, not a role:** any role can be Cloud Stair-trained, most often muscle and infiltrators, about one lead in
  twelve. The point is the drawings: the game already draws some runners as monks (`ui/art.js`), and those pictures should be the
  ones with the close-combat bonus, more often than not. So every new monk is drawn in monk looks, and a runner drawn as a monk
  without the background (the old random look) has no bonus. Existing runners keep their faces and stats.
- **The monk lore as drafted:** the Cloud Stair, a small monastery on Old Town's top terrace that keeps stair boxing as a discipline
  (`WORLD.md`).
- **Ricochet needs a gun:** it fires only for a runner carrying a sidearm or a rifle. A bare-handed runner keeps the move for when
  they pick up a gun.
- **Closing in costs the round only:** the runner keeps their cover while they close (the "exposed while they do" of section 4 is
  not built).
- **Fists when better** (after the early-game sim, as call 3 asked): bare hands for every runner without a gun cost the early game
  too much (five founders' week-26 median cash 28,510 → 17,460; year-one cash in the fame sim −19%). So a runner with no gun fights
  bare-handed only when their Close combat beats their Shooting (muscle and monks, mostly); anyone else shoots with the street piece as
  before. Week-26 cash 30,250 with it.

How it was built is in `docs/BATTLES.md` ("Close combat and the physical stats") and the before/after numbers in
`docs/sims/stat-line-slice2-2026-12-01.md`.

## 12. Slice 3 calls (owner, 2026-12-01): the Leader slot and the chair

Asked in the session that wrote `drafts/HANDOFF-stat-line-slice3.md` (the handoff has where each lives in the code):

1. **Leading from inside** (the leader goes in and can be shot) has all four effects, small and tuned by sim:
   - **the steady hand** (the 2026-11-07 call): once a job (twice at Leadership 16+), a crewmate's job roll that misses by 1-2 holds;
   - **crew Nerve in fights:** while the leader stands, the rest of the crew get +1 Nerve (+2 at Leadership 16+), shown in the plan's odds;
   - **morale holds:** crew who worked under them lose half as much morale when a job goes badly and recover faster (the first thing to read morale);
   - **settles call-ins** (call 3).
2. **Leading from the chair** (safe in the van or a stairwell with a deck):
   - **sees what's coming:** arrivals and waves shown before they come (which round, how many), and with high Awareness next round's first enemy move a round early;
   - **re-orders a runner:** once a fight (twice at Leadership 16+), when an unwatched crew's orders leave a shot unanswered, the chair switches one runner to cover it; in a watched fight, a free extra order change;
   - **hacks from the chair:** the chair carries the cyberdeck as an overwatch kit rolling Hacking (call 6).
   - Not taken: the chair answering fight call-ins by Judgement.
3. **Calls taken by Leadership:** the leader takes hard calls before calling you in, 1 at Leadership 10, 2 at 14, 3 at 18. Fame no longer
   matters (it retires `core/lead.js`'s Respected-or-better rule); no leader in the slot, no calls taken.
4. **Two leaders allowed, no bond:** one inside and one in the chair; their effects are different kinds and simply add.
5. **The chair's risk:** any round an enemy radio call (backup or alarm) gets through unjammed, the chair loses its link: no directing that
   round. A runner who jams protects the chair too.
6. **The cyberdeck kit:** jam and blind (cancel an enemy radio call, or loop the cameras so one enemy's shot is at a penalty), and **autonomous
   enemies (turrets, robots, drones) can be disabled or taken over** (owner's own answer). Uses and neural load to set by mockup and sim.
7. **Growth from the record:** Leadership from jobs led, crewmates brought home and clean jobs led; Judgement from hard calls that held. About
   +1 a season for someone who leads every week; decline with age a quarter of the other stats'.
8. **Wages unchanged** (role-weighted wages are their own step); **Teamwork waits** for slice 4 (job beats).

Still to settle while building (Claude's reading, to confirm): calls are taken by the inside leader (the chair's effects don't include
call-ins), so a chair-only crew takes none; the game has drones as enemies but no enemy turrets or robots yet, so "taken over" starts with
drones (and any turret or robot kind added later); how long a taken-over drone fights for the crew.

## 13. Slice 4 calls (owner, 2026-12-01): job beats and Teamwork

Asked in the session that wrote `drafts/HANDOFF-stat-line-slice4.md`; built the same day (save v97; numbers in `src/data/jobStats.js`):

1. **Content: a mix.** A few existing choices swap to Agility (climbs, entry routes, tight spaces) and Awareness (spotting), and new
   Demolitions choices join a few crises and two twists.
2. **Demolitions: job beats only.** Breaching charges are a gear kit (a tool, in the shop); whoever carries them can take a Demolitions choice.
   Each throw puts the alarm up a step, and a job that used them draws one more heat, once. No friendly fire. Not a fight action.
3. **Awareness: a good roll makes a twist one step cheaper.** As a twist lands, the crew's best Awareness rolls; spotted, every roll on the
   twist is a point easier (+1; +2 lifted year-one cash 12-16%). Built as easier rolls, not smaller costs: twists' reports quote their own costs ("Pay -20%"), so changing the
   numbers would make the report wrong.
4. **Judgement:** a failed roll lands one grade softer (once a job, the roller's Judgement against a fixed bar, d20 + Judgement ≥ 24: a
   critical wound becomes serious, a serious one light, a light one nothing), and **a leader's hard calls follow their Judgement instead of the run's orders** (they weigh the
   options by the Steady orders' prices but read the odds through their Judgement: off by up to 0.3 at Judgement 1, exact from 16; never a way
   out, which stays the player's).
5. **Teamwork: a second runner helps on a job roll, +1 to +2.** The best Teamwork beside the roller lends +1 at 10 and +2 at 15 on every job
   roll (crises, incidents, the stabilise roll), and the planning reads, which share the rule; not on side work. They grow Teamwork from
   working beside the roller (practice, more once they lend), so few start with the hand and a crew grows into it.
6. **Growth:** Demolitions, Awareness and Teamwork grow from rolls (the roller, the spotter, the helper) and age like the others; Agility,
   Demolitions, Awareness and Teamwork can be picked as a training focus.

Not taken this slice: the leader settling engine-2 fight call-ins by Judgement (`drafts/SPEC-battle-orders.md` section 16), a Demolitions
fight action, Teamwork in fights (beside shield and protect).
