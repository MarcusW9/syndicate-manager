# Proposal: a fuller stat line (18 stats in five groups)

Status: proposal, nothing built (2026-11-30). Prompted by the Dungeons & Dynasties run-through
(`docs/research/`): more stats give more variety in roles, growth and specialisations. Reopens
calls in the decision log (section 7). When agreed, add a decision row in `docs/design/`.

## 1. Why

Today there are eight stats (combat, stealth, tech, social, piloting, medical, cool, endurance). The
new fight engine (`core/fight.js`) reads only combat, cool, medical and tech, plus endurance for HP.
More stats let runners play differently (a brawler isn't a shooter, a chair runner isn't a medic) and
give the back room something to read once a runner stops going on jobs.

Every stat must decide something. The stat-usage rule (`drafts/PLAN-stat-usage.md`,
`scripts/sim-stats.mjs`) cuts or merges a stat that fails it. **Rescaled for 18 stats** (section 10.1).

## 2. The list (1-20, one hidden ceiling per runner)

| Group | Stats |
| --- | --- |
| Weapons | Shooting, Close Combat, Marksmanship, Demolitions |
| Tech | Hacking, Piloting |
| Physical | Endurance, Strength, Agility, Speed, Stealth |
| Mental | Nerve, Awareness, Judgement (hidden, shown in words), Social |
| Support | Medical, Teamwork, Leadership |

Spelling: **Judgement** (owner). Demolitions moved from Tech to Weapons (owner, 2026-11-30: explosives as
a weapon family).

## 3. What each stat does

**Weapons.** The runner's weapon decides which attack stat rolls.
- **Shooting**: pistols, rifles carried inside, shotguns (today's combat roll).
- **Close Combat**: blades and fists (section 4).
- **Marksmanship**: rifle overwatch, plus long and called shots.
- **Demolitions**: explosive weapons in a fight (grenades, launchers, thrown charges), plus breaching,
  charges, traps and safes on the job. Explosives hit a group, not one target, and are loud (alert or
  heat up), so they are not just a bigger gun.

**Tech.**
- **Hacking**: work "on the wire": jamming, cameras, doors, lights, taking over turrets, a stun through an
  implant. The chair runner.
- **Piloting**: drones, the van, the getaway, boats.

**Physical.**
- **Endurance**: HP, 10 HP per 2 points, minimum 30. Off the job: fatigue, healing, multi-day away work.
- **Strength**: close-combat damage (section 4), shields absorbing more, **carrying the wounded**, heavy
  kit, hauling. Never HP.
- **Agility**: dodging (cool does this today), climbing and tight spaces, and new incident scenarios
  built for it. Some showcase moves (a runner's once-a-fight move) scale their damage from it (owner,
  2026-11-30). **Caution:** dodging is rolled against every enemy shot (a guard needs 10 + the runner's
  cool today), so whoever holds it becomes the survival stat. Keep its dodge share small (e.g. half what
  cool gives now) and let armour and cover do the rest; watch it in the sims.
- **Speed**: acting first in a round, boarding the van, moving and acting in one round, escapes, chases.
  The Quick trait becomes a high-Speed perk.
- **Stealth**: quiet approaches, striking first from an ambush; lets close fighters start close.

**Mental.**
- **Nerve**: fighting when hurt: shaken later, holds at death's door. No HP.
- **Awareness**: seeing enemy plans earlier, spotting ambushes and a job's twists, better overwatch calls.
- **Judgement** (hidden): hard calls, failures that cost one step less, answering call-ins nobody picked
  up, following the backup order well.
- **Social**: talking round or leaning on, pay, clients, recruits, rival contacts.

**Support.**
- **Medical**: patching, stabilising, the medic's aura, faster healing at home.
- **Teamwork**: shielding or helping the one runner beside you. (Carrying the wounded is Strength's, so
  the two don't split one job.)
- **Leadership**: the whole crew steadier in fights, morale falls less and recovers faster; fills the
  Leader slot.

## 4. Close Combat as its own way to play

- A round spent closing in, exposed. Stealth or an ambush lets them start close.
- Once in: harder hits, cover ignored, the enemy is tied up (its planned move is stopped).
- Close Combat decides the blow lands; Strength adds damage; Agility helps get in and parry; Speed
  shortens the closing round.
- Blades, knuckles, batons later as their own gear family. Shotguns stay Shooting.
- Fights need a "close" state (no sense of distance today).

**Strength's damage (proposed):** in today's engine a hit is 10 HP and each weapon damage point above 2
adds 3 (`FIGHT.hit`, `hitPerDamage` in `data/fights.js`). Strength speaks the same units:
`bonus = max(0, floor((Strength - 10) / 4)) x 3` → +0 at 10, +3 at 14, +6 at 18 (about two weapon tiers;
a strong hit doubles it). Close combat only; no penalty below 10.

## 5. Overwatch and the command chair

Each overwatch kit rolls its own stat: rifle Marksmanship, drone Piloting, cyberdeck Hacking. Awareness
improves the calls from any of them. **The cyberdeck comes after the chair leader works** (step 3), so
the fights step stays small.

| | Leading from inside | Leading from the chair |
| --- | --- | --- |
| Does | Steadies: crew Nerve and morale hold | Directs: sees more enemy plans, re-orders a runner mid-fight once or twice |
| Stats | Leadership + Nerve | Leadership + Awareness + Judgement |
| Risk | Can be shot | Safe, but jammed comms or a hit van cut the directing |
| Also | Fights | Hacks |

**Two leaders (proposed answer):** no bond needed. Conflict is impossible by design: only the chair
re-orders, the inside leader only steadies. A bond, if ever added, is a small bonus for a pair with many
jobs together, never a penalty for its absence.

## 6. Back office

| Seat | Stats |
| --- | --- |
| Scout | Judgement + Awareness |
| Medic | Medical |
| Fixer | Social |
| Trainer | Best stat + Leadership |
| Council / Leader | Leadership + Judgement |

## 7. Earlier calls this reopens

- Endurance as the only physical stat, strength and speed as traits: Strength, Agility, Speed join.
- "Eight or nine attributes" (`drafts/PROPOSAL-leadership.md` call 10).
- A leader in the van gets half (call 4): replaced by section 5.
- Suppression stays removed.
- Leadership and Judgement start low, grow from the record, barely decline with age: kept.

## 8. Ageing by group (new)

- Physical: Speed and Agility decline first, then Strength, then Endurance.
- Weapons and Tech: hold.
- Mental and Support: keep growing.

That gives every runner a career arc (a brawler at 24, a chair leader at 34, a back-room seat at 40),
which is the main reason for the back office.

## 9. Moving saves over

| Old | New |
| --- | --- |
| combat | Shooting, Close Combat, Marksmanship |
| tech | Hacking, Demolitions |
| cool | Nerve, Agility, Speed, Awareness |
| endurance + combat | Strength (leaning on endurance) |
| piloting, stealth, social, medical, endurance | unchanged |
| none | Teamwork (mid-low), Leadership and Judgement (low) |

Each new stat is seeded within a point or two of its source **with a small seeded spread**, so a runner
doesn't come out flat in the four stats from cool. Jobs' old rolls map across at first: combat →
Shooting, tech → Hacking, cool → Nerve (dodge → Agility). Bump `SAVE_VERSION`, add the migration.

## 10. Changes to the plan (proposed, 2026-11-30)

1. **Rescale the usage rule.** With 18 stats the fair share of decisive rolls is about 5.5%, so "under
   5%" flags half the list by arithmetic. Make it relative: flag a stat under half its fair share
   (1/18), and under 20% of jobs, and +3 changing week-52 cash under 2%. Run the sim after each step,
   but judge only after step 4 (job beats): before that, new stats fail because nothing reads them yet.
2. **If a stat still fails after step 4, merge it, don't cut it**: Agility into Speed, Teamwork into
   Leadership.
3. **Rating and wages weighted by role** (as Football Manager weights by position), not a flat average
   that makes all-rounders look best.
4. **Recruits from role templates**, not 18 independent rolls (flat, samey runners).
5. **One hidden ceiling per runner**, spread over stats by role and work, not 18 ceilings.
6. **Growth pace re-checked** after step 1: the same work spread over more stats grows each slower.
7. **Audit traits that duplicate a stat** (Quick → Speed, calm → Nerve, sharp-eyed → Awareness, ...) in
   `data/earnedTraits.js`; each becomes a perk gated on that stat's minimum, in line with the one-menu
   rule for shaping a runner (decision log 2026-11-18).
8. **Step 1 changes nothing in play**: the 18 stats and the migration ship with the old rolls mapped
   across, checked by the same seeds giving the same cash, injuries and deaths as before.

## 11. Build order

0. **Mockup** of the runner page: 18 bars in five groups at 360px and at 844x390 landscape; Judgement in
   words; folding groups; the trait clash list (10.7).
1. The stats, the save migration (with spread), the runner page in five groups; no play change (10.8).
2. Fights: Close Combat and the close state, Strength damage, Agility dodge, Speed initiative,
   Demolitions explosives, Marksmanship overwatch.
3. The Leader slot and the chair (then the cyberdeck).
4. Job beats (Agility incidents, Demolitions breaches, Awareness twists, Judgement calls).
5. The back room. Ageing by group lands with it.

Stat-usage sim after each step; verdicts after step 4.

## 12. Still open for the owner

- Agility's dodge share (proposed: half what cool gives now).
- Strength's damage formula (section 4).
- Which showcase moves scale from Agility.
- Explosives' cost: alert, heat, or both; friendly fire or not.
