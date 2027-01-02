# Architecture — Syndicate Manager

State shape, saves, the economy loop and tests: the detail behind `CODEMAP.md`. First written as a snapshot of `main` on 2026-11-05 (save v40) and added to since; the save history in section 8 is kept current, the shapes in sections 2 to 5 are checked against the code when touched. Counts and line numbers date quickly; check the code. Where something could not be confirmed it says **unclear**.

**What is not here (one fact, one home):** where each file lives and how a run flows: `CODEMAP.md`. What is on which tab: `docs/SCREENS.md`. The look: `docs/UI-SKIN.md`. Fight rules and numbers: `docs/BATTLES.md`. The other tongs: `docs/RIVAL-TONGS.md`. Project rules: `CLAUDE.md`. Why: the decision log (`docs/design/`).

---
## 1. STACK & STRUCTURE

**Stack.** Plain JavaScript (ES modules) + Vite 8. No UI framework, no state library. Deps: `@fontsource/rajdhani`; devDeps `vite`, `playwright 1.63.0`. Scripts: `dev`, `build`, `preview`, `test` (`scripts/test-all.mjs`, every file), `test:fast` (`scripts/test-fast.mjs`, skips the slow files it lists), `smoke`, `monkey`, `bake`, `screenshots`. `vite.config.js` uses `base: './'` (GitHub Pages / iOS wrap) and the build writes an offline service worker `sw.js`.

**Layering (enforced by CLAUDE.md):** `src/core` = pure logic (clone state, mutate the clone, return it; no DOM, no storage, no `Math.random`). `src/ui` = only DOM code. `src/save/save.js` = only storage code. `src/data` = content as data. `src/config/names.js` = all names.

**Entry point.** `index.html` has `<div id="app">` and loads `src/main.js`:
```js
if (import.meta.env.DEV) { const problems = [...validateMissions(MISSIONS), ...validateCrew(STARTING_CREW)]; if (problems.length) console.error(...) }
let state = loadGame();
if (!state) { state = createNewGame({ startCrew: 'pick' }); saveGame(state); }
mountApp(document.getElementById('app'), state);
// PROD only: navigator.serviceWorker.register('./sw.js')
```

**Files.** What each file in `src/core`, `src/ui` and `src/data` is for: `CODEMAP.md` ("Core files", "UI files", one file per line; grep the file name). Also: `src/offline/serviceWorker.js`, `src/save/save.js`, `src/config/names.js`; tests in `tests/` (section 10).

---
## 2. GAME STATE

**Where it lives.** One live binding `state` in `ui/view.js`, set only by `setGame` from `ui/app.js setState`; saved to localStorage after every change. **Update pattern:** core functions take `prev`, `structuredClone` it, mutate, return it. UI: 
```js
setState(next){ setGame(next); saveGame(state); render(); }
```
`render()` replaces `root.innerHTML` wholesale (topbar, nav, main, dock). Exception: a running job's watch screen is patched in place (`isWatching`/`syncWatch`). Click handling is delegated: `onClick` finds `[data-action]` + `data-id` and switches on the action.

**Root shape** (`createNewGame` in `core/state.js`):
```js
{ version: SAVE_VERSION /*158*/, seed, day: 1, cash: 8000, heat: 0 /*the hottest district*/, heatBy: {} /*district → 0-10*/,
  heatNoticeDay: null, heatWatched: false /*or a district*/, rumour: null, reputation: 0, jobGates: false,
  weekStart: null /*{day, cash, reputation}*/, rent: 4000, difficulty,
  crew, stash: [], inbox: [welcome], memorial: [], jobs: [], jobSeq: 0, rngCounter: 0, activeMission: null,
  awayJobs: [], sideBoard: [], sideOut: [], intel: {}, contracts: { offers: [], active: [], seq: 0 } /*security posts, v84*/, expeditions: { active: [], seq: 0 } /*v87*/, nines: { asked: false, mood: 0, crewIds: [], since: 0, back: 'hurt', bag: {}, log: [], grew: [], last: null } /*v158, v153, v154*/, recruits: [], freelancers: [], recruitSeq: 0,
  rosterCap: 8 /*all halls' beds*/, halls: [] /*{district, beds, rent, level, opened, owned (v44), shutUntil?, build: [{id, piece, x, y, rot, day}]}; home hall set at start*/, hallOffers: [], openings: {} /*each district's opening favour (core/halls.js), v43*/, heists: {} /*heists taken on (core/heists.js), v47*/, rivals: null /*the other tongs { tongs, cards, word, seq } (core/rivals.js), v51*/,
  raids: [] /*raids on the halls: police v40, gangs v41 (raid.by)*/, grudges: { redLanterns: 0, silverFan: 0 } /*v41*/,
  clients: {}, founding: null }
```
'pick'/'fresh' starts also set `rent = 1500`, `jobGates = true`, open board `['clinic','ledger','container409']`, then call `refreshFreelancers`, `refreshSideBoard`, `refreshArmoury` (adds `armoury {day, offers}`), and set `dayStartCash`. Optional fields appear later: `lastJobDay`, `lastBackupDay`, `ironman {id, seq}`, `namedOfferWeek`. `chooseFounders(prev, ids)` picks 3 of 6 candidates. `types.js` typedefs are partly stale.

---
## 3. RUNNERS / OPERATIVES

```js
{ id, name, handle, age, origin, role /*medic|muscle|tech|driver|face|infiltrator*/,
  stats: {combat, stealth, tech, social, piloting, medical, cool, endurance,   // 1–20; endurance since v61 (never rolled yet)
         closeCombat, marksmanship, demolitions, strength, agility, speed,    // since v94 (core/statline.js): seeded from the old eight;
         awareness, judgement, teamwork, leadership},                        // since v95 the fights read closeCombat, strength, agility, speed (they grow and age,
                                                                             // development.js FIGHT_GROWN) and rifle overwatch reads marksmanship; since v97 jobs read
                                                                             // agility, demolitions, awareness (crisis choices), teamwork (a hand lent) and judgement
                                                                             // (softer failures, a leader's calls); wages sum the old eight; combat/tech/cool read
                                                                             // Shooting/Hacking/Nerve (data/stats.js)
  background?,          // 'monk' (v95, a Cloud Stair monk: core/recruits.js withBackground; data/recruitPools.js BACKGROUNDS); none before
  traits, wage, color, bio, potential, scoutError, scoutReport, tier /*rookie|pro|veteran*/,
  condition: {fatigue, morale, neuralLoad, burnout, injury /*healthy|light|…*/, injuryDays, patched? /*v150: light, but the end of a serious wound*/, awayUntil},
  trust: {},            // op→op; nothing reads it
  history: [strings], progress, startStats, growthLog, status: [{id, until}],
  jobsWithCrew, xp (all work done, v165: their level, `core/runnerLevel.js`), contractMainStat, lastNoticeDay, renewalAgain,
  gear: {armour, implants: [≤2], bag: [{item, x, y}]} (the carry grid, v45; was {weapon, armour, tool, implant}), marks: [{kind: 'scar'|'implant'|'tattoo', day}], pickAt, levelUp: {day}|null (level-ups, v83: `core/levelup.js`), focus: [stat, ≤2] (training focus, v82: `FOCUS.divert` of points earned elsewhere move to these, `development.js focusSplit`),
  hall /*the district whose hall they sleep in (core/halls.js); freelancers have none*/ }
// renown (2026-11), written once a job finishes: record: {jobs, atLevel, wins, clean, flawless, fights, fightsWon, carries, carriesByStat,
//   broughtHome, criticalsSurvived, unscathed, bigScores, seriousInjuries, cleanStreak, bestCleanStreak, with:{opId:n}, activeWeeks, lastJobDay,
//   milestones:[ids], highlights:[{id,day,text,weight}] (best 3), lowWeeks, wasElite, estimated},
//   fame: 'unknown'|'known'|'respected'|'elite' (shown as Renowned since 2026-11-24), standing: 0-100. None of these touch a roll, pay, heat or the risk read.
// added lazily: earned: [{id, day, job?, district?, client?, partner?, uses?}] (job: the template id it came from, v92), track: {hidden counters},
//               spec: {id, day}, specSnooze, build {moves: [id], payload, passives: []}|null (five shared slots, v127; was {move, payload}), buildAt (jobsWithCrew at the last piece taken), buildSnooze, freelance (flag)
```
Morale and burnout exist and are written (in `finish`, `settleWeek`) but nothing reads morale; STATE-OF-PLAY says the owner agreed to cut them, main still has them.

**Generation** (`core/recruits.js`): `generateRecruit(state, {role, quality, founder})`. Quality weights: rookie 50 (primary stat 10–13), pro 38 (13–16), veteran 12 (15–18); founders primary 8–11. Wage = `marketWage × (founder 0.6 | rookie 0.5 | 1)`. Also rolls `potential`, `scoutError`, may carry gear; id `r${recruitSeq}`. `generateFounderCandidates` (6), `generateStartingCrew` (5, 'fresh'). `scoutWeek` (Wednesday: 1 lead, 2 if crew < 4, lead lasts 7 days), `hire` (signing fee = wage), `recruitToOperative`, `expandSafehouse`. The 'classic' start uses the authored Lantern Bay Five (`data/operatives.js`).

**Per-runner history.** Skill tier moves rookie to pro (`GRADUATE_AT`) and pro to veteran (`VETERAN_AT`: level 10, checked after each job and each day, `noteVeterans` in development.js, which queues the moment in `state.newVeterans`); fame is separate from tier. `op.history` (strings such as "Day 12: graduated from rookie"), `jobsWithCrew` counter, `growthLog`, `marks` (scar/implant/tattoo around 10 jobs), earned traits with hidden `op.track`, `spec`. **No per-runner kill, job-by-job win/loss or per-client record exists** — **unclear/not tracked** (kills aren't recorded; battle events record guard actions only).

**Death / critical / memorial.** A failed roll can injure (`setInjury`, `noteInjury`); a bad injury makes the runner *critical* (`am.critical`). The player then chooses stabilise (difficulty 9, +1 heat), extract (serious injury, 28 days, payCut +0.5, job aborted) or push on (adds them to `am.untreated`). All deaths are resolved in `finish`: chance = 1 if story/aborted-rule case else 0.35 (+0.3 w/ medic). On Story, finishing instead of pulling out costs them `PUSHED_DAYS` (7) more healing days (`crew.js pullThrough`). Design rule: **death only follows a player choice**. Dead are removed from `crew` and:
```js
memorial.push({id,name,handle,role,color,age,marks,day,cause, record: recordSummary(op)})
```
Others on the crew get morale −15.

---
## 4. TIME & ECONOMY LOOP

`time.js advanceDay`: daily per operative — statuses expire, fatigue −8, neural load −3 (to implant floor), injury countdown; then `dailyTraits`, `checkSpecialisations`, renewal re-asks, inbox expiry and `trimInbox` (`core/inbox.js`: old news goes, anything actionable stays), `tickJobs` (board arrivals), recruits expire, `returnSideTasks`, and last `advanceAway` (each crew out plays today's share; one that needs the player waits with a blocking call). Wednesday: `scoutWeek`. Monday: `driftTrust`, `refreshFreelancers`, `refreshSideBoard`, `refreshArmoury`, `rollRumour`, `introduceHalls`; Monday of week 1: `newSeason` (aging). The Monday briefing (`week.js mondayBrief`) is read by the UI. **Sunday: `settleWeek`** — `weekSummary` (the week's jobs and money, before the bills), `weeklyRecord` (active weeks), `weeklyFame` (bench standing decay, Elite lapse), wages + rent deducted (if broke: morale −10), every district's heat −2 (`HEAT_COOL_WEEKLY`), `checkHeatNotice` (the hottest district at 6+, 14-day cooldown), fixer. `isBlocked` = active mission, founding, or unresolved blocking messages. `weeklyBill`.

**Money (`state.cash`) change points:** heat.js (fixer ¥1500) · recruits.js (signing fee; expansion) · sidetasks.js (pay) · gear.js (buy/sell) · mission.js (con bribe at start; choice success/failure cash; `finish` pay) · time.js (weekly bill).

**Heat (per district since v39, `core/heat.js`):** `state.heatBy` holds each district's heat (0–10); `state.heat` is kept as the hottest, for the top bar and anything that reads one number. It changes only in `finish` (`addHeat(state, tpl.district, heatGain)`), side-task failure (the task's district), the fixer (pays to cool the named district) and weekly cooling (every district −2). Letting the fixer's warning ride sets `state.heatWatched` to that district: the next job *there* starts watched (−1 on its first crisis roll). Sources of `am.extraHeat`: overwatch shots, incident failures, going loud (+2), choice costs, stabilise (+1), battle rounds, press, retreat; Ghost Driver / Clean Professional shave 1.

---
## 5. JOBS & MISSIONS

A template with `finaleFight` replaces its target incident with a guaranteed `holdExtract` fight. The ordinary exit and final narration follow it. Its authored waves apply to that fight only, not to incidental fights earlier in the run.

**Offer** (`core/jobs.js`): `{id:'job-N', templateId, clientId, payMult, threatDelta, twist, hinted, offeredDay, expiresDay, days, askedFor?}` (`days` rolled from `daysRange`, pay +`EXTRA_DAY_PAY` 5% a day over the template's; `askedFor` names the runner a named offer wants). Board: at least `MAX_OFFERS 5`, more as the roster grows (`maxOffers`, `arrivalsPerWeek`); arrivals spread over `ARRIVAL_WINDOWS [[0,1],[2,3],[4,5,6]]` from `makeRng(seed ^ week)`; `postJobs` puts rookie work first when gated, `TWIST_CHANCE 0.25`. **Reputation gates:** `JOB_GATES = {1:10, 2:15, 3:35, 4:60, 5:80}` (threat level → reputation needed; rookie jobs always open). `jobView` applies rumour threat shift and client `trustPay`.

**Template (shortened, container409):**
```js
{ id:'container409', name, district:'docks', threat:1, rookie:true, pay:1600, days:1, crewSize:2, keyStats, brief, beats:[…4],
  crises:[ { id:'cutter', situations:['police','law'], text:'A Wet Sleeve cutter cuts its engine…',
    choices:[ { id:'shadow', label:'{op} melts into the shadow…', kind:'adapt', stat:'stealth', difficulty:6, success, failure,
                failureInjury:'none', failureCost:{heat:1}, report:{success, failure} },
              { id:'splash', kind:'push', stat:'cool', difficulty:5, failureInjury:'light', … },
              { id:'abort', kind:'abort', stat:'cool', difficulty:0, cost:{payCut:1, clientTrust:-5}, … } ] } ] }
```
Other choice fields: `requires {kind: role|stat|trait, value, min}`, `successCost`, `sure`, `neural`, `focusRole`, `after`, `order`.

**Roll rule everywhere:** `d20 + stat >= 10 + difficulty`. Modifiers are rule lists `{id, applies, value, note}` in `core/crew.js` (OPERATIVE_RULES, CREW_RULES). "Shown risk equals used risk."

**Planning risk read** (`core/squad.js`, `core/risk.js`): `coverage(template, crew, approach, {threat, overwatch, intel, wheels, jobId})` returns rows per likely incident (handler, chance, save, fight odds, effective risk) and `toughest`; `planRead(state, job, {crew, approach, overwatch, kit, wheels})` takes the worse of `assessJob` and coverage. `successChance(stat, difficulty)` clamped 0.05–0.95; `riskLabel` thresholds 0.75/0.5/0.3 → safe/low/moderate/high/extreme; rookie jobs eased by `ROOKIE_EASE 2.5`.

**Approaches** (`data/approaches.js`): stealth (+1 stealth, +1 day), tech (+1 tech, neural 5/roll), loud (+1 combat, heat 1, −1 day), con (+1 social, bribe 100/threat). Each has `favours`/`avoids` situation lists.

**Run flow** (`core/mission.js`):
1. `startMission(prev, jobId, crewIds, approach, opts={overwatch:{id,kit}, wheels, standby, callIn:'every'|'risky'|'never', orders})` — draws 2 crises (3 at threat 4+) weighted by approach favours/avoids and rumour boost; spreads between beats; weaves incidents (`planIncidents`/`weaveIncidents`); inserts any twist; charges con bribe; `days = tpl.days + ap.days`. Builds `state.activeMission`:
```js
{ jobId, templateId, crewIds, approach, days, bribe, overwatch:{id,kit,left}|null, wheels, standby:{id,used}|null, callIn, orders,
  alert:0, out:[], pending:null, wentLoud:false, battle:null, fought:false, pay, threat, threatDelta, clientId, twist, queue, step:0,
  log:[], payCut:0, extraHeat:0, clientTrust:0, watched, critical:null, stabiliseFailed:false, untreated:[], focusOp:null,
  aborted:false, done:false, result:null, growth:[], graduated:[], learned:{}, report:[], events:[] }
```
2. Steps: `revealBeat`, `enterZone`, `runIncident`, `runBattle`, `describeCrisis`/`chooseOption`, `describeCritical`/`resolveCritical`, `describePending`/`resolvePending`, `exitRun`, `advance`, `closeMission`.
3. `chooseOption` roll:
```js
const die = choice.sure ? null : d20(rng); const need = 10 + rollDifficulty(am, choice);
const success = choice.sure || die + roller.value >= need;
```
records an event `{actor, stat, value, notes, die, need, success, outcomeCost, injury}`; failure may injure/make critical. Aborts/extracts end the run through `exitRun`.
4. `advance` calls `finish` when the queue is empty.

**The finish function.** `finish(state)` in `src/core/mission.js` (~line 861; private, not exported). Called from `advance`, `exitRun`, `resolvePending`, `resolveCritical`. Input: the (cloned) state with `activeMission`. Writes:
- **Deaths** for `patchedDown` (each rolls `oldWoundRisk`, a hash, whatever the crew did next) and `untreated` (→ remove from `crew`, push to `memorial`).
- **Cash:** `pay = round50(basePay*(1-payCut))`; `cash += pay − freelancer cuts`.
- **Heat:** `heatGain = (aborted ? 0 : tpl.heat + APPROACHES[approach].heat) + extraHeat`; `state.heat = clampHeat(...)`.
- **Reputation:**
```js
const gain = (am.aborted ? -ABORT_REP : threat * REP_PER_THREAT) - (am.repCut ?? 0);
state.reputation = Math.round(Math.max(0, Math.min(100, state.reputation + gain)) * 10) / 10;
// REP_PER_THREAT = 0.75, ABORT_REP = 3
```
- **Loot (2026-11-13):** a `completed` outcome calls `lootFor` (`core/loot.js`): one gear item into `state.stash`, or scrap cash (`LOOT.scrap`), plus one report line (tone `good` with a `tier`, or `plain`). `hashRng` only. Side tasks never reach `finish()`; hands-off runs do. An Apex drop (`rollDrop`, `core/loot.js`) picks uniformly among the pieces `state.apexFound` does not list (read after the tier, still `hashRng`), is made by `makeApex` and recorded as found at once; with none left it falls to Premium; the report line carries `apex` (the id) and `perks: ['apex:<id>']`. `equip` swaps a second Apex piece in for a runner's first, which goes back to the stash (`apexSwapOut`). A Custom or Premium drop is made by `makeItem` with its `perks` (`rollPerks`, `hashRng(seed, 'perks', uid)`, never the shared stream); the report line carries them as `perks`. Perks (`data/gearPerks.js`) are read by the same functions as the rest of the gear (`gearMods`, `seriousGuard`, `sutureOf`, `patchBonus`, `neuralFloor`, `overwatchKit`, and `weaponOf`/`armourOf` in `core/battle.js`, which both fight engines use), each held to `PERK_CAPS`; none adds to the stat its item already boosts (`perksFor` drops any that would).
- **Client trust:** `adjustTrust(clientId, base + am.clientTrust + favourite)`, base = −3 on abort else `completionTrust(threat) = 4 + threat`.
- **Survivors:** `jobsWithCrew++`, growth (`XP.job`, `XP.craft`; after pulling out only `XP.craftOut`, for anyone the job had taught something; every point through `run.js grow`, held to `JOB_CAP`), graduation inbox message, `checkRenewal`, specialisations, fatigue `+10+threat*6` (5 less with The Mainstay along), `awayUntil`, morale ±, `history` line, marks, neural warning.
- **Result:** `am.result {report, outcome:'loss'|'aborted'|'completed', pay, heatGain, injuries, deaths, freelance, growth, graduated, client, trustChange}`; inbox report message with `timeline {result, steps, outcome, events, summary: summariseRun(...), orders, callIn, liveOrders}` (old full logs trimmed to `REPORT_LOGS_KEPT`).
- Renown (2026-11): `recordJob` before deaths are removed (the dead too; their memorial entry gets a short `record`), `checkMilestones` for survivors (report line `Milestone: …`, tone `milestone`), `afterJobFame` (standing, fame, Elite message and, the first time, its trait in `op.earned`, 2026-12-31; line `Fame: …`; `am.shaded` marks The Shadow used, absent until then). Crisis roll events now carry `difficulty` (carries need it).
- Then `reactToJob` (rumours) and `afterJob` (earned traits).
- Fights (full rules for both engines: `docs/BATTLES.md`): pulling back (`runbattle.js retreat`) sets payCut 1, adds heat, `am.repCut += BATTLE.retreat.rep`. Every job (`data/fights.js FIGHT_JOBS`), raid, hit post and journey fight plays engine 2 (engine 1 only finishes fights saved on it): `am.battle` has `engine: 2` and the shape in `core/fight.js`'s header (`type`, `stage`, `round`, `enemies`, `runners` with HP (and, since v95, `melee`, `close`, `closeRoll`, `closeHit`, `fuse`, `corner`: a bare-handed runner's close combat, `docs/BATTLES.md` "Close combat and the physical stats"), `threats` drawn for the round, `orders`, `risk`, `goal`, `end`, and since v96 `lead`, the leaders as the fight takes them: `core/lead.js fightLeadOf`), plus `startLines` and `auto`; its call-ins are `am.pending` `{ kind: 'dilemma', id, key, day, slots }` or `door`; `am.fightDead` (ids killed in the moment, finished in `finish()`), `am.missing` ([{ id, until, down }], left behind) and `condition.missing` { since, until } on a runner are optional and read with defaults.

**Concurrent jobs.** One live `state.activeMission` (the watch screen), plus any number of crews out: `state.awayJobs [{returnDay, mission, waiting?, today}]`, where `mission.away = {beats, day, command}` (save v35). `advanceAway` plays each a share a day (`beatsByDay`); when a step needs the player the entry is `waiting` with a blocking `kind: 'callin'` message. `takeCall` moves it into `activeMission`, `letThemRun` hands it back for the rest of the day, `takeCommand` plays the rest live. A crew's lead (`lead.js`, `autorun.js leadTakes`) may take one risky call. Plus `state.sideOut` (side tasks). Hands-off crews always extract at a critical, never push on.

**Mission log / report text.** Every run records `am.events` (kinds: beat, zone, roll incl. incident, save, decision, exit, battle, critical, aftermath, twist, sure). `core/report.js` builds Joss's opening line, turning point, standout, what hurt; the inbox report has a "Full log" fold with dice. Per-crisis report lines (`choice.report.{success,failure}`) are hand-written and a test keeps them present.

---
### Adding a client (2026-11-07)

Clients are data. To add one:

1. **`src/data/clients.js`**: an entry with `id` (lower case, used as `{id}` in job text), `name`, `desc`, `district` (where they work), `affiliation` (who they work for or belong to, or `null`) and `jobs` (the templates they offer on the board). `affiliation` is description only: a client's trust, a faction's standing (`core/gangs.js` grudges) and hall access (`data/halls.js`) are kept apart, and where someone works is not who they work for.
2. **`src/data/cast.js`**: an entry with the same `id` and name (lines: `greet`, `approve`, `disappoint`) if job text names them with `{id}` or `{id:approve}`.
3. **Their jobs**: `src/data/missions/<job>.js` as usual. A hall's opening favour is not listed in `jobs`: `HALL_SITES[district].opening` names the job and `.contact` the client who asks it (and whose trust it moves); the template carries neither.
4. **Lore**: their dossier in `WORLD.md` "The clients" and a line in the context block (and its copy in `docs/new-job-prompt.md`), through the `add-lore` skill.

No save change: trust is `state.clients[id]`, and a client nobody has met reads as neutral (`START_TRUST`). The Jobs tab's client strip, Lore › Clients, the weekly drift and the board's client picks all read `CLIENTS`. `tests/clients.test.js` checks each entry.

## 6. CRISES & CONTENT

A crisis is shown in §5's template: `{id (globally unique), situations[], text, choices[]}` with choice fields above. Extra: `rookieCrises.js`, `districtCrises.js`, `incidents.js`/`districtIncidents.js` (smaller zone incidents), `twists.js` (e.g. `twist_rival_crew`), `situations.js` (tags like police/law/crowd/hardware used by earned traits). Content lives in `src/data/`; names in `src/config/names.js`; narrative/lore in WORLD.md/DESIGN.md. **Validation:** `core/validate.js` — `validateMissions` (beats exist, `after` in range, an abort/extract exists, failure text present, rookie report lines), `validateCrew` (18+), `validateRecruit`; run at dev boot and in tests.

---
## 7. RANDOMNESS

Seeded and saved. `makeRng(seed)` is mulberry32 (`core/rng.js`). `nextRng(state)` (`core/random.js`) advances the saved `state.rngCounter` (`seed + counter*7919`), so results are reproducible after load/save. Weekly boards and arrivals use `makeRng(seed ^ week)` so they don't shift the shared counter. The only `Math.random` is in `save.js` (Ironman id).

---
## 8. SAVES

Format: JSON of the state in `localStorage`. Keys: `syndicate-active-slot`, `syndicate-slot-N`, `…-backup` (weekly), `…-unreadable`, `syndicate-ironman-progress`, legacy `syndicate-save-v1`. `storageGet/Set/Remove` are the only storage calls (swap for iOS). `saveGame` writes slot + weekly backup (not in Ironman). `loadGame` migrates; on failure `keepUnreadable` and returns null. `exportSave` downloads JSON; `importSave(file)` migrates then `checkIronman`; `loadBackup`. After the version blocks, every load runs `repairCrewsOut` (2026-11-26): fills missing crews-out fields, drops entries that can't play on (their named crew come home), closes calls from crews no longer out; a well-formed save is unchanged (`tests/save-crewsout.test.js`).

**Versioning:** `SAVE_VERSION` 167 in `core/state.js` (v73-v76, v80-v81 and v128-v131 and v133-v142 are described in the `migrate` blocks of `save.js`). What each version added, newest first (one per line; grep `v52:`):

- v167 (2027-01-02): `newVeterans` (runner ids waiting for their veteran moment). Pros already at level 10 become veterans, named in one message (`runnerLevel.js oldVeterans`).
- v166 (2027-01-02): `luckyTide.wins` (how often the ship's boss has been beaten: each of the first three opens a deck of the bow) and `luckyTide.coat` (the day the tong was thanked for seeing every room, or null). A journey there may hold `rooms` (`[{ id, who, idle }]`, the special rooms it found), `ladder` (the boat can land it on the cabin deck; settled when it sets out) and `bow` (the deck it goes home through). Its report's `timeline.expedition.ship` is `{ rooms, bow, found, of, special }`. An older save starts at no wins, and a special room already walked past is unseen again, so it can still give its thing.
- v165 (2027-01-01): runner levels. Every runner (not hired help) gets `xp`, all the work they have ever done (20 a main job; `core/runnerLevel.js`), counted from `jobsWithCrew` and at least their tier's start; no messages. A rival card made from one of ours may hold `xp`, so they come back at their level. A post's, journey's or Nines run's `grew` may hold a rise with `stat: 'level'`. A waiting "levelled up" message is retitled.
- v164 (2027-01-02): `state.feuds.teamAsked`, the day of the last duel set up between tongs (0: never; migration fills it). A `tong-duel` message's payload is `{ tongId, cardIds, expiresDay }` and, once fought, `duel` (`{ call, opIds, beats, won, hp, max, start, held, dealt, landed, up }`, `core/roofteam.js`; a beat's `by`, `on` and `with` are 0-2 ours, 3-5 theirs, and `left` is the health `on` has after it).
- v163 (2026-12-31): a journey aboard the Lucky Tide may hold `meets` (`{ day: 'toll' | 'favour' | 'door' }`, settled when it sets out), `met` (`{ day: { kind, wet, id } }`, what was done about it), `rise` (-1, 0 or 1: how the water stands; absent is 0) and `answers` (`'fight' | 'pay' | 'help' | 'on' | 'force' | 'blow'`); all `core/shipPeople.js`. A journey already aboard has none of them. Nothing to fill.
- v162 (2026-12-31): `state.feuds.shown` `{ rival's runnerId: ability id }`, what a rival has used on a roof (they keep it if they sign, `core/dossier.js cardToOperative`); migration starts it empty. A `payload.duel` beat may also be `do: 'answer'` (with `look`) or `do: 'lost'` (with `why`), and hold `pin`, `knock`, `ice` and `cold`; fights kept from before have none and still play.
- v161 (2026-12-31): the even climb. A job in progress holds `learned` (`{ [runnerId]: { [stat]: raw points } }`), what it has taught each runner so far, which `core/run.js grow` holds to `JOB_CAP` (`core/development.js`). One already out starts empty. No runner's stats or progress change.
- v160 (2026-12-30): `luckyTide.found` (`{ 'bay,deck': 'journey|day' }`, `core/luckyTide.js`): which of the ship's rooms the tong has seen, by whom and when. The ship itself comes from the seed. A journey there may hold `tide` (`'low' | 'high'`, absent if the crew picked), and its `turns` hold every turning once it is taken, picked or not. Filled as nobody having been aboard. `luckyTide.asked` is the day somebody aboard asked for help (`shipAsks`), or null.
- v159 (2026-12-31): ranks (`core/rank.js`, `core/stars.js`). Every runner gets `rankBest` ('D' to 'S', the best rank they ever reached: a rank is news only the first time, and S is for life); the root gets `sRanks` (runner ids waiting for the full-screen S moment); a rival card may hold `star` ('fight' or 'work': one of the city's S-ranks). An older save gets each runner's present rank with no message, and the city its ten stars.
- v158 (2026-12-31): exploring the Nines (`core/nines.js`). `state.nines` is `{ asked, mood, crewIds, since, back: 'hurt' | 'full' | 'call', bag: { cash, things: [{ name, value }], items, word: district | null, lead }, log, grew, last: null | { crewIds, back, text } }`; `owed` is gone. Runners keeping order set out from the day of loading, on `call`, with what they were owed in the bag; with nobody there it is paid at once.
- v157 (2026-12-29): `state.nines.mood` (-10 to 10, 0 in the middle; `core/ninesMood.js`): how the Nines feels about the player; an older save gets 0. A journey there may hold `answers` (`{ day: 'fight' | 'give' | 'pay' | 'back' | 'slip' | 'smash' | 'help' | 'on' }`), `favour`, `feels` (the word when the big fight's call came) and `spent`; its fights `gang`, `plain`, `past` and `caught`. A fight's guest may hold `until`, the last round they stay; in a replay the neighbours follow the runners in `crew`, and `['w', n]` is one going back indoors. A journey already out keeps its fights and meets no gang.
- v156 (2026-12-29): a journey to the Nines may hold `turns` (`{ day: 'on' | 'up' | 'down' }`, `core/ninesMaze.js chooseTurn`): the ways the player said to take. Absent until then; the rest of the maze is worked out from the seed. Nothing to fill.
- v155 (2026-12-29): `activeMission.insideFloor.plan`: which layout of a floor its brief names (Penthouse Heist, A Clean Record; `core/towerfloor.js`). Absent on a floor made before; it is laid out as it was.
- v154 (2026-12-29): `state.nines` is `{ asked, crewIds, log, grew, owed }`: `trouble` is gone (the Nines is always open) with its messages, and `open` is now `asked`.
- v153 (2026-12-28): `state.nines` `{ open, crewIds, log, grew, owed, trouble: null | { until } }` (`core/nines.js`): who keeps order in the Nines, and the days a journey can go there. An older save gets an empty one, and Auntie Fung asks the next day.
- v152 (2026-12-27): the Nines. A journey (`state.expeditions.active[]`) may hold `place` (`'nines'`), and so may its report's `timeline.expedition`; absent on a district's streets. Nothing to fill.
- v152 (2026-12-28): a run and gun remembers the way. A fight's runner may hold `runFrom` and `runAt` (`[x, y]`) and `runWas` (legs run by the last round). All absent otherwise; nothing to fill.
- v151 (2026-12-25): a runner nobody sent for. A job may hold `uncalled` (`[{ id, how, partner }]`), and a fight's runner `guest: true`. Both absent otherwise; nothing to fill.
- v150 (2026-12-25): playing hurt. `condition.patched` on a runner in the last ten days of a serious wound (absent otherwise); a job in progress or away holds `patched` and `patchedDown` (ids sent patched up, and those of them who went down in a fight), `[]` in old saves, and `downed` once anyone goes down. Wounds already healing keep their days.
- v149 (2026-12-25): a journey's small fight (and since 2026-12-29 the big one in the Nines, won on their own), once fought, keeps `replay` { crew: [ids], foes: [[kind, round they came]], rounds: [[act]] } for the street (`core/expeditions.js replayOf` lists the acts), and `through: true` if it was not won; a log line may hold `street` or `through`; `activeMission.street` marks a small fight being settled. Only the last fight calls: an older save's call on a small one is closed and the runners fight it the next day.
- v148 (2026-12-24): expeditions are journeys: a trip (`state.expeditions.active[]`) holds `fights` [{ day, key, force, waves: [[kind]], last, done }], `edge` (−1, 0 or 1 enemies in the next fight) and `haul` { cash, items }. A trip already out gets no fights and an empty haul, its waiting call is closed, and it brings its goal home on its last day. Its fight's `activeMission.jobId` is the fight's `key`.
- v147 (2026-12-23): a runner in a fight may hold `steady`, what Steady Hands adds to Medical there. A fight under way has none.
- v146 (2026-12-23): a `rooftop` message has four answers (`go`, `go:press`, `go:wait`, `drop`), and once fought keeps `payload.duel` (`{ call, opId, cardId, beats, won, near, hp, max, start, held, dealt, landed }`, `core/roofduel.js`), so it can be watched again. An open challenge gets the new answers; one already settled has no fight to show.
- v145 (2026-12-23): nothing new in the state. A fight of *Eviction Notice* or *Before the Fault* under way gets places on the roof (`battle.spots`, from `data/rooftops.js`).
- v144 (2026-12-22): `state.feuds` `{ pairs, asked, done }` (`core/feuds.js`): what stands between our runners and other tongs', a pair `{ id, opId, rivalId (the card's runnerId), kind, why, by, since, last, n, due, proven? }`, the day of the last challenge, and the pairs that had their last round; migration starts it empty.
- v143 (2026-12-22): who enemies shoot at: a fight runner may hold `notice` (`{ draw, ability, above, evade }`, `core/fight.js noticeOf`; missing reads as none), and `build.passives` holds ids from `data/builds.js PASSIVES` (it was always empty).
- v134 (2026-12-17): the shotgun's pieces: a runner's `track.shotgun` (jobs on the inside team carrying a shotgun, the pieces' gate) and an enemy's `knocked` in a fight (the round its cover is a step worse); missing reads as 0 and not knocked back.
- v133 (2026-12-16): the shotgun's cone in fights: a fight may hold `stepCall` (the player's word on a shotgun's stance) and a runner `stepOut` and `inOpen` (missing reads as none: in cover, on their own call).
- v132 (2026-12-16): the shotgun (`GEAR.shotgun`, `SHOTGUN_LOOKS`, built from parts by `core/looks.js shotgunParts`): migration stocks this week's shotguns on the armoury's shelf; a fight's runners may carry `shotgun` and the fight `shotgunHeard` (missing reads as none).
- v127 (v123 on its branch): five shared ability slots (2026-12-12): a build is `{ moves: [ids in the order learned], payload, passives: [] }` (`data/builds.js` `ABILITY_SLOTS` 5, `PAYLOAD_MAX` 1) in place of `{ move, payload }`, on every runner in the crew and the memorial; a fight runner's `moved` becomes `used` (`{ [moveId]: uses spent }`), so a move spent before the load stays spent. Fights in progress, active or away, are upgraded.
- v126 (v122 on its branch): Grenadier (2026-12-11): a born trait; a fight runner gains `grenadier` (true for a runner with the trait; their Frost Grenade goes off twice). A fight in progress gets `false` on each runner, standby and reinforcement.
- v125 (v121 on its branch): Ice Rounds (2026-12-11): a fight's enemies gain `chilled` (`{ by, round, payload, held, heldRound, heldAtDraw, late, fired }`) and `frozen` (`{ by, round, payload, spent }`), and a threat may carry `late` (a held shot, now coming) or `held` (held as the threats resolved); missing reads as none, so the migration fills nothing.
- v124 (v121 on its branch, then v122, v123): raid raiders fixed at the call (2026-12-11): a called raid gains `kinds` (the raiders' kinds, from `raidKinds`); a raid without it works them out when the fight starts, so the migration fills nothing.
- v123 (v122 on its branch): the second born batch and two archetypes (2026-12-11): a fight runner's `sapper` ({ heat, used } or null: the Sapper carrying breaching charges, one charge thrown in round 1; `core/fight.js runnerOf`) and `fire` ({ more } or null: the Firestarter, whose burning lasts longer and shakes a group when a burning body drops); a fight in progress (active or a crew out) gets null on everyone and plays on as it began. `born` gains optional keys (Opener's `openHit`/`lateHit`/`lateFrom`, Crowd Fighter's `crowdEach`/`crowdFrom`/`crowdMax`/`lastHit`, Plate Reader's `plateDmg`/`softHit`) that read missing as 0; a burning status's `fire` reads missing as false; `op.track.charges` and `op.track.incendiary` (the two archetypes' gates) read missing as 0, and a job in progress's `am.incendiaryFought` (the runners already counted towards the Firestarter's gate on it, once a job) as none.
- v122 (v121 on its branch): a fallen runner's page (2026-12-11): a `memorial` or `hall` entry keeps `page`, a copy of the whole runner the day they died or retired (`core/record.js pageCopy`), read by `ui/crew.js renderFallen`. Older entries have none (nothing to fill) and their page shows the short record.
- v121: the born traits after Lone Wolf and two archetypes (2026-12-10): a fight runner's `born` ({ packNerve, synthHit, wornHit, freshHit } or null: Pack Animal, Machine Hater, Finisher; `core/fight.js bornFight`) and `duel` ({ hit, nerve } or null: the Duelist, fighting close; `duelIn`); a fight in progress (active or a crew out) gets null on everyone and plays on as it began. Overwatch's `lookout` (the Lookout, `core/battle.js overwatchOf`) reads missing as false; `op.track.close` (the Duelist's gate) and `am.ghosted` (Ghost) read missing as 0 and none.
- v120 (v113 on its branch, renumbered as main took v111-v117 first): Suppress (2026-12-10): a fight runner gains `suppressUsed` (magazines spent) and `suppressing` (in the open this round); missing reads as 0 and false, so the migration fills nothing.
- v119 (v112 on its branch): the two rifles (2026-12-10): an owned rifle (stash, crew, free names) or an armoury offer on a carbine or bullpup frame becomes `assault` (the assault rifle), unless its carrier is on overwatch with a rifle on a job in progress; the rest stay `rifle` (the long rifle). Look, name, tier and perks kept.
- v118 (v111 on its branch): the sniper's perch (2026-12-09): an engine-2 fight in progress whose overwatch is a rifle gets the sniper's HP (`b.overwatch.hp`/`max`); `shots`, `loud`, `down`, `order` and `am.overwatch.off` read as missing.
- v117 (v113 on its branch, renumbered as main took v113-v116 first): a hall's rooms are slots on its buildings' floors (`core/hallrooms.js`): `hall.rooms` [{ id, kind, part, slot, beds?, tier? }] (dorms hold the beds; `hall.beds` goes), `hall.floors` { part: n } once a floor is added, `hall.extraBeds` (the old bunk room); room pieces leave `hall.build`, which keeps defences and posts. Migration: `roomsFromFloor`.
- v116: a rifle's or a sidearm's `look.parts` (`core/looks.js gunParts`, `RIFLE_PARTS`, `SIDEARM_PARTS`): one choice per slot ('own' is the frame's piece), dress, hanzi, readout, `nums`; migration gives this week's shelf guns parts; owned guns keep none (missing reads as every slot 'own'). Looks only.
- v115: a Liner's `look.parts` (`core/looks.js linerParts`, `LINER_PARTS`): stock, body, cell, barrel, emitter, top, dress, hanzi, readout and `nums`; migration rolls parts for every Liner already in the save from its frame and key. Looks only.
- v114: the Liner, the laser blaster (`GEAR.liner`, `LINER_LOOKS`): migration stocks this week's Liners on the armoury's shelf; `op.track.liner` counts jobs carrying one (missing reads as 0); a fight's runners may carry `liner`, `beam`, `bankHit`, `overHit`, `vent`, and the fight `linerSeen` (missing reads as none).
- v113: a fight runner's `lone` ({ hit, nerve } or null: Lone Wolf, a born trait; `core/fight.js aloneIn`); a fight in progress gets null and plays on as it began.
- v112: `op.founder` marks the first crew (`core/oath.js`: sworn from day one for a week's wage); migration reads it off a runner's first history line, 'Day 1: one of the founding crew'.
- v111: the rank is the division (2026-12-09): `state.rank` and `state.rivals.playerRank` go (`core/tong.js rankOf` reads `state.pyramid.division`); `your_tier` talk is dropped; a let-go card's `fromTier` becomes its old house's division (a house's rung is its division now). The Silt (v110) now opens with the third hall, not District rank (`jobs.js SILT_HALLS`).
- v110: `siltProgress` tracks the Silt's introduction and next lead (`null`, `filters`, `survey`, `deeds`, `open`). An older save starts at `null`; the first job tick introduces a tong already at District rank. `core/jobs.js` posts the leads outside the regular draw and advances only on completion.
- v109: the Stringer (`data/specialisations.js`): a runner's `track.bow` (jobs on the inside team carrying a folding bow; `core/specialisations.js noteBowJob`); an engine-2 fight carries `quiet`, `bowDrops` and `firstArrow`, and each runner `stringer` and `arrow` (picture only). No migration writes: no past job is counted, and a fight under way is never a ghost fight.
- v108: the folding bow (`data/gear.js GEAR.bow`, looks in `data/gearLooks.js BOW_LOOKS`): the armoury's shelf gains this week's bows at once (`stockShelf(state, 'bow')`); an enemy may carry `pinned` ({ by, round, payload, spent }), a runner `bow`. Older fights: no pins.
- v107: `state.rivals.sale` (one sale or null) becomes `state.rivals.sales`, a list of `{ tongId, cardIds, untilDay }`, one a house; a tong may carry `soldDay` (the day it last started selling; with the pyramid it rests a year after). Migration wraps the old sale in a list (`core/overreach.js`).
- v106: the recruit intake (`core/intake.js`): `state.rivals.intake` `{ target, carry }` (set on its first Sunday), a card's optional `debut` and `origin`, a tong's optional `rookieSeason`. No migration writes.
- v105: the city pyramid goes live (`core/pyramid.js`): `state.pyramid` `{ division, standing, half, lift, history, months }` and each tong's `division`. An older game is placed by its rank and fame (`startDivisionFor`, never the Great Houses) and the rest of the 72 drawn (`core/rivals.js joinPyramid`); a save that already has a pyramid only gains `months`.
- v104: optional quiet days (`quiet`), expedition close lines (`close`) and report rail marks (`mark`, `word`).
- v103: a trip (`state.expeditions.active[]`) and a post (`state.contracts.active[]`) keep `grew` [{ opId, handle, stat, from, to }] (`core/development.js growAway`): the trip's report and the week's post pay lines say who grew; a post's list clears when it is paid. Older ones out: `[]`.
- v102: job variants (`core/variants.js`): an offer and a run may carry `variant` ({ beats, title }). Optional; none means each beat's first version under the job's own name.
- v101: an engine-2 fight carries `ride`, what the crew boards on an extraction (a job's `pickup`, e.g. Last Tether's `'launch'`; `core/fighttext.js lineText` fills `{ride}`, the van when null). Older fights: null.
- v100: an engine-2 fight carries `closed` (a closed zone: a rifle's close range) and each runner `aim`, `closeRange` and `blow`. Older fights: open ground, no rifle, the plain close blow.
- v99: the Elders' Table (`state.backroom` { seats: { scout, trainer, medic, fixer: operative|null }, reserved: { [seat]: opId } }; core/backroom.js, core/seats.js): a seated runner leaves `state.crew`; one out for one last job carries `op.lastJob` { seat, jobs, day } and their seat is held in `reserved`. Older saves: four empty seats.
- v98: a read of a name (`rivals.scouted[id]`) carries `judgement`, the scout's Judgement when it was made (`core/reads.js raisedRead`; `core/dossier.js scoutErrorAt`: a sharp scout's read errs less). Older reads: 0.
- v97: the job's new stats (the stat line's slice 4, `drafts/PROPOSAL-stats.md` section 13; `data/jobStats.js`): a run carries `blasted` (breaching charges used: the job's extra heat paid, once) and `spotted` ({ id, at, by }: a twist Awareness saw coming, its rolls easier; or null). Breaching charges are a new gear type (`charges`). Older runs: false and null.
- v96: leaders (the stat line's slice 3, `drafts/PROPOSAL-stats.md` section 12; `core/lead.js`): a run carries `leaders` { inside, chair } (ids or null), `lead` (the inside leader's { id, handle, calls, leadership }, or null) and `steady` (the steady hand's uses left); an engine-2 fight carries `lead` ({ inside, nerve, chair: { id, handle, left, peek }, cut, directed } or null) and an enemy may carry `hacked` ({ left, by }: a drone the cyberdeck took over) and a threat `blind`. A run out when saved gets `leaders` { null, null }, `steady` 0 and a fight `lead` null: nobody leads it (the fame lead it may have had keeps its calls in `lead`). The record gains `led`, `ledHome`, `ledClean`, read with defaults.
- v95: fights read the new stats (`drafts/PROPOSAL-stats.md` section 11): an engine-2 fight runner carries `melee` (a close weapon: bare hands), `close` (the enemy group they are in among, or null), `closeRoll` and `closeHit` (`fight.js closeBonus`), `fuse` and `corner` (Short Fuse, Corner Fighter). A fight in progress gets `melee: false`, `close: null`, `closeRoll: 0`, `closeHit` = its hit, `fuse`/`corner` 0, and plays on as it began (its runners carry no Agility, so a shot reads Nerve alone: `fight.js dodgeOf`). New recruits may carry `background: 'monk'`; nobody already saved has one. The Counter move is new; nobody holds it yet.
- v94: the stat line grows to 18 (`drafts/PROPOSAL-stats.md`): every stored runner (crew, memorial, hall, freelancers, leads, founder candidates) gets `closeCombat, marksmanship, demolitions, strength, agility, speed, awareness, judgement, teamwork, leadership` in `stats`, `potential` and `startStats`, from `core/statline.js fillStatLine` with `hashRng(seed, 'statline-v94', runnerId ?? id)`. The old eight and every roll are untouched; the wage still sums the old eight only.
- v92: an earned trait remembers the job it came from: `op.earned[].job`, a template id, set by `core/earned.js afterJob` (from `mission.js finish`, `jobId: tpl.id`). No migration work: older traits keep no job, and the runner's page says "since day N" for them (`ui/crew.js earnedWhere`).
- v89: "trail" renamed (`core/multimap.js`): a run's `trail` is `maps: { at, path, wrongUsed, then }`, the last map is `finale` (was `held`) in it, in its queue and in its stop events (`finale: true`, was `held: true`). A job's template key is `maps`, its stop crises `stop: true`.
- v88: a job can follow a trail (`core/trail.js`): a run may carry `trail: { at, path, wrongUsed, then }` and `finale` (the night's queue, spliced in when the trail reaches `held`), and its queue holds `{ type: 'stop' }` and `{ type: 'clue' }` steps. A run saved before has neither and plays on as built.
- v87: expeditions: `state.expeditions` `{ active, seq }` (`core/expeditions.js`; a trip `{ id, goal, district, crewIds, startDay, days, endDay, progress, prize: { item | cash | recruit }, facts, log, finds, spent?, waiting }`); an expedition's fight is an `activeMission` with `expedition` (the trip id) and template `exp:<district>:<goal>`. Older saves get an empty one.
- v86: the adventure log: a side task out keeps `log` (and `facts`); a hands-off job's mission keeps `advlog: { facts, log }` (`core/advlog.js`); reports may carry `timeline.days`.
- v85: a hit post is a fight: an open `kind: 'contract'` call gets the options fight / auto / give and `payload.help: []`. A post's fight is an `activeMission` with `post` (the contract id), `postCrew`, `help`, on a `post:<district>:<kind>` template; its battle may carry `reinforce: [{ runner, round, in }]`.
- v84: security contracts: `state.contracts` `{ offers, active, seq }` (`core/contracts.js`; an active post `{ id, kind, clientId, district, slots, days, slotPay, post, crewIds, startDay, endDay, owed, log, ended }`); an older save gets an empty one and its first offers on Monday.
- v83: level-ups replace Joss's offers: every runner gets `pickAt` (from `buildAt`; a specialisation alone, from now) and `levelUp: null`; `buildAt`, `buildSnooze` and `specSnooze` go; an open `spec` or `build` offer is closed with a note (`core/levelup.js`).
- v82: training focus: every runner and recruit gets `focus: []` (`core/development.js FOCUS`).
- v79: enemy toughness (`b.toughness`, the threat's HP step): an engine-2 fight in progress gets toughness 0, so later arrivals match the ones already there.
- v78: a weapon sets hit size: an engine-2 fight in progress gets each runner's `hit` from their weapon and the one strong margin.
- v77: engine 2 moves from pips to HP (one pip = `FIGHT.hpUnit`, 10 HP): an engine-2 fight in progress still in pips (a runner or enemy with `pips`) gets `hp`, `max`, `stayHp`, `hpLost`, a vector's `tick` and each drawn shot's `hit` x10, and an answered pull-out call's key carries HP. A fight already in HP is left alone.
- v72: E3 (`core/reads.js`), `state.rivals.scouted[cardId]` goes from a level (0-3) to `{ level, day, band, tongId }` (a bare number is still read as a fresh read of today, for tests); `state.rivals.houseRead[tongId] = { level 0-2, day }` (`{}`); `state.rivals.quietSince` (the day a card must have joined after to be looked at for a quiet name; 0 in a fresh game, the day of the migration on an old save); `card.quiet` (undefined until looked at once per stay; true/false; cleared when a card joins or leaves a tong); a side task entry `{ taskId: 'house', house: tongId, houseName, crewIds, returnDay }`. Migration: old levels kept, dated the load day, with the card's band and tong.
- v70: E2, each rival tong gains `strain` (0), `bills` and `income` (four-Sunday rings, `[]`) and `shoppedDay` (null); `state.rivals.sale` (`{ tongId, cardIds, untilDay }` or null); a new thread family `overreach` (stages `stretched`, `selling`, `broken`, `steadied`; extra thread fields `calm`, `saleWeek`, `broke`) lives in `state.rivals.threads`; migration writes zeros and nulls (`core/overreach.js`).
- v69: Apex gear, `state.apexFound` [piece ids from `data/apexGear.js`] (a found piece never drops again); an Apex item is `{ uid, type, tier: 'apex', apex: id, name, look }` with no `perks` (its unique perk is read from the data by `perksOf`); migration gives old saves `[]` (`core/gear.js makeApex`).
- v68: a repair, no new shape: every `clientId` (offers, a job in progress) and every Client's Favourite `client` is a client's id again (routine offers had stored the whole record); crew notes and history lines that read "[object Object]" get the client's name; the stray `clients['[object Object]']` and `track.clientJobs` key are dropped.
- v67: E1, each rival tong gains `habit` ('grinder' | 'boutique' | 'workshop' | 'oldhouse'), `releasedDay`, `signedSeason`; each card gains `best`, `bestDay`, `path` [{ tongId, day }] (and `fromTier` while it is between tongs); `state.rivals.keptSeason`; migration draws each habit by the new-game rule, `best` = today's rating, `path` from `fromTong` (`core/houses.js`).
- v66: gear perks: an item may carry `perks` (ids from `data/gearPerks.js`): a Custom item one, a Premium item two. Nothing in a v65 save has either tier, so the migration normally rewrites nothing; a Custom or Premium item with no `perks` is given the ones `rollPerks` makes from its own uid and the save's seed.
- v65: gear tiers renamed: an item's (or armoury offer's) tier `street` is now `standard`, `pro` is `verified` (stash, worn and carried, the fallen's, offers, copies inside a job in progress). A tong rank `street` and a runner tier `pro` are left alone. Drops on a completed main job (`core/loot.js`) need no state.
- v64: `state.tongName`, our tong's name (`core/tongname.js`); old saves get `NAMES.defaultTong`.
- v63: an engine-2 fight in progress gains `am.battle.spots`, its staging on the site map (`core/fightmap.js stageSpots`), computed from the job's site and the fight's start zone; staging only.
- v62: `raid.posts`.
- v61: endurance, the eighth stat (`op.stats.endurance`, with its `potential` and `startStats`), on every stored runner (crew, freelancers, leads, founder candidates), rolled from a hash of the seed and the runner's id with the bands their other stats came from (`core/recruits.js rollEndurance`); a fight in progress gets `am.battle.engine = 1` (the old fight code; battle rework slice 1).
- v60: C5, `state.rivals.book` { absMonth, entries [{ runnerId, name, grade 'S'..'D', move }], watch [runnerId], gone [{ runnerId, name }], everBooked [runnerId], base { runnerId: int }, prev { absMonth, entries } } or null until the first slate (`core/book.js`); `base` is hidden bookkeeping (last month's street score without the wobble) and never leaves the core.
- v59: C4, `state.rivals.threads` [{ id, tongId, family 'decline'|'founding'|'rise', stage, startWeek, lastBeatWeek, open, calm }] (stories told in beats, `core/rivals.js`), every rival card gains `runnerId` and `formerOf` ('player' for a runner of ours who left through D3, else null), every runner gains `runnerId` (one stable id across signing and leaving; `core/dossier.js`, `core/mobility.js`); migration backfills them and marks an `op:` card as ours.
- v55-v57: retirement and the Hall, loyalty, sworn runners, see DESIGN.md 2026-11-09.
- v54: `state.rivals` gains `offer` { cardId, day, expiresDay } (the free name put forward), `scouted` { cardId: 0-3 }, `lastScout`, `offerSeq`, `nextOfferDay`, `lastOffer`; each tong's `grudge` becomes `regard` (-5 to +5) and gains `poorWeeks`, `splitDay`, `foldedDay`; a card may carry `fromTong`; a tong's `status` can be 'folded'; signed cards leave `rivals.cards` (`core/dossier.js`, `core/rivals.js`).
- v53: runners gain `legend` { day, path, jobId } (null until earned; fame 'legend') and `legendCall` { day, tries, offerId, retryDay } (null until first called); offers and runs gain `defining` (a runner id); a memorial entry gains `legend` { day, path, jobId, posthumous } and `fame` (`core/legend.js`).
- v52: `state.rivals` { tongs: [{ id (a slug of the name), name, home, style, prestige, wealth, halls, depth, grudge, headId, status, formedDay, aim, aimDay }], cards: [{ id, name, tongId, home, role, rating, age, peak, form, fame, since }], word: [{ day, kind, refs }], seq, playerRank (the player's rank id when last seen, for The Word's tier-up line) }, all hidden from the player and read through `rivalView` only; old saves are seeded from their own seed (`core/rivals.js`; the branch's numbers moved up one when main's piloting took v51, DESIGN.md 2026-11-08 "Save versions renumbered").
- v51: the stat `driving` is `piloting` everywhere.
- v50: no shape change, Glass Heights' opening favour moved to Tse.
- v47: `state.heists` { heistId: { status 'open'|'done'|'failed'|'missed', offeredDay, finaleDay, finaleJobId, steps: { stepId: { status 'asked'|'done'|'failed'|'bought', jobId, tries, templateId } } } }, and on offers `job.heistStep`, `job.heist`, `job.drop`, `job.inside`, with `am.inside` on a run (`core/heists.js`); older saves start with none.
- v46: no shape change; the migration trims old inbox messages with `core/inbox.js trimInbox`, as the day tick now does.
- v45: the carry grid, `op.gear` {armour, implants, bag}.
- v44: `hall.owned`, a hall bought outright: its rent is 0 and expanding it adds none (`core/halls.js buyHall`).
- v43: `state.openings` { district: { status 'asked'|'failed'|'done', jobId, retryDay?, retry? } }, each district's opening favour; halls already offered or opened count as done (`core/halls.js`).
- v42: `hall.build` [{ id, piece, x, y, rot, day }], what's built in each hall, x and y in grid cells (`core/hallbuild.js`).
- v41: `state.grudges` { gangId: 0-10 } and `raid.by` (`'police'` or a gang id; old raids become `'police'`) (`core/gangs.js`).
- v40: `state.raids` [{ id, district, by, warnedDay, day, answer, outcome, done, called?, paid? }] and `hall.shutUntil` after a hall is walked out of (`core/raids.js`).
- v39: `state.heatBy` { district: 0-10 }, heat per district; `state.heat` is the hottest; `state.heatWatched` names a district (`core/heat.js`).
- v38: `state.halls` [{ district, beds, rent, level, opened }] and `state.hallOffers`; `op.hall`; `state.safehouseLevel` gone (`core/halls.js`).
- v37: `state.weekStart` `{ day, cash, reputation }` for the Sunday summary, and `am.lead` on a job (`core/lead.js`).
- v36: `job.days`, an offer's own days (`core/jobs.js` `daysRange`).
- v35: away jobs play a share a day and can call in: `am.away` `{ beats, day, command }`, and on each `state.awayJobs` entry `waiting` and `today` (`core/away.js`).
- v34: `state.rank` replaces `state.tier`, the tong rank.
- v33, renown slice 4: `job.askedFor` / `am.askedFor` for named offers, `state.namedOfferWeek`, and `payload.reason` on pay-rise messages, `growth` or `fame`.

`migrate(state)` (`src/save/save.js`) throws on a missing or newer version, then runs a chain of blocks `if (state.version === N) { …; state.version = N+1; }` from v1 up; each block's comment says what the version added. Read the newest two blocks there before writing one.

**To add a version:** bump `SAVE_VERSION` in `core/state.js`, append a block `if (state.version === N) {…; state.version = N+1;}` to `migrate`, add a test (tests/saves cover "v1 save upgrades", "newer saves refused"), log in the decision log and the changelog.

---
## 9. UI

What is on which tab and sub-tab: `docs/SCREENS.md`. Which function draws it and how navigation works (`ui/nav.js`): `CODEMAP.md` "UI files". Tokens, type and the look of each screen: `docs/UI-SKIN.md`. The update pattern (`setState` → save → `render`, delegated clicks on `[data-action]`) is in section 2.

**Styling:** single `styles.css`, CSS variables; breakpoints 420/520/760/900/1100/1400; `--tap: 44px`; `env(safe-area-inset-*)`; reduced-motion rules. The phone rules themselves are in `CLAUDE.md` "iOS-ready rules".

---
## 10. TESTS

Runner: Node built-in `node:test` (`npm test` runs `scripts/test-all.mjs`: every file, the longest started first, 2026-12-09); 222 test files in `tests/`, 2,630 tests (2026-12-25), one concern per file (rules, record/milestones/fame (renown), economy/development/heat/startcrew sims, founders, reports, earned, sidetasks, autorun, saves, battle…). Helpers: `play.js` (`playMission`, `randomPolicy`, `carefulPolicy`, `playWeeks`, `autoFounders`, `toCrisis`, `arm`, `testFight`, `commandOrders`), `develop-sim.js`, `heat-sim.js`.

**`tests/rules.test.js` rule tests:** (1) content passes validation; (2) every mission type has ≥6 crises; (3) nobody dies unless "push on" (3,000 random missions); (4) aborting always brings everyone home (300); (5) Story difficulty: nobody dies even pushing on (500); (6) no unfilled `{placeholder}`; (7) a v1 save upgrades with a job board; (8) newer saves are refused; (9) economy: a careful player survives the first month but is not rich; (10) heat cools by 2 every Sunday and stays 0–10.

**Economy "sane band" test** simulates 200 seeds of 4 weeks:
```js
for (let seed = 1; seed <= 200; seed++) results.push(playWeeks(4, seed));
// asserts: median cash > 0 && < 30000; broke < 35%; deathsPerRun < 0.1   (bands tuned 2026-10-23)
```
`playWeeks(weeks, seed, policy=carefulPolicy, {startCrew='classic', hireAbove})`: each non-Sunday day it takes the best-paying job it can staff (medic first, stealth approach), plays it with the policy, `closeMission`, optionally hires, then `advanceDay`. `founders.test.js` repeats it for the 3-founder start (broke <10%, nobody lost).
**Example test shape:** loop random seeds → `startMission` → `playMission(state, randomPolicy)` → assert `result.deaths.length === 0` unless push-on was chosen. (Exact source not pasted; **see tests/rules.test.js**.)
