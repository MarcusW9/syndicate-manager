# A job fight with small bodies (2026-12-22)

The owner, after the rooftop three against three: "this view could also be used in actual runs/ battles?", then "Mock up a job fight". After the first round: "Tweak the mockup first". **A mockup only: nothing in `src/` changed and nothing is decided.** Open `index.html` (it works from disk); an artifact holds the same page.

Four real fights, on the game's own maps:

| Fight | What it tests |
| --- | --- |
| Office Data Pull, floor 16 of the slab (seed 49, four runners) | Rooms, desks and glass; a gun drone, security droids and corporate security. Seven standing at most. |
| Kidnap Rescue, a street in the Old Town (seed 17, five runners) | The crowd: enforcers and hired guns, then a riot officer and patrol officers. Ten standing at most, plus three on the ground. |
| Impounded, the Docks' tow yard (seed 4, five runners; round two) | Patrol officers and three police drones, and a crew with a bow, a Liner and a pistol. Ten standing at most. |
| The Wrong Fare, Glass Heights (seed 8, five runners; round two) | Hounds and corporate security in armour, the same crew kit. |

The page switches between bodies and today's portraits at any moment of the same fight, and "Busiest round" goes straight to the most crowded one.

## What is real

- `record.mjs` plays the job in the game's rules and keeps the fight's cues (`core/feed.js`). `build.mjs` keeps the site the game drew for it and bundles the game's own live map (`ui/siteplan.js`, `ui/fightstage.js`). Every place, roll, effect, sound, line of text and pause is the game's. The runners were given weapons and abilities, and the seeds were picked.
- New: `bodies.js` puts a body in each of the map's own tokens. Runners are `ui/figure.js` in their own clothes. People against them are the same figure in a uniform (`WEAR`, after `ui/foeart.js`). Machines use the drawing their portrait already has.
- `rig.js` is the rooftop's, with an idle: weight goes from foot to foot, and the nunchaku turns between blows (the owner: "a bit stiff when not attacking").

## What it showed

- Ten standing people stay readable at 390 pixels wide, with three things added: two fighters within reach of each other are drawn side by side (the picture moves, never the rules' spot), the fallen fade, and rings and armour arcs lie on the ground.
- Across 25 seeds each of four jobs, fights had 7 to 10 people standing at their busiest, so this street is close to the worst of them. Big raids, with more, were not tried.
- The bodies cost no measurable speed here (59 to 60 frames a second against 60 with portraits, in a desktop browser). Not tried on a real phone.

## Round two (the same day)

- The crew walks out in file behind whoever leads, not as a knot 11 units wide. The page starts that walk from where the fight was; the game's starts at the target.
- The loose cover barriers stand up, and one in front of a runner hides their legs.
- The fallen are fainter, drop their weapon, and stay on the ground after the fight.
- Poses for the pistol (both hands), the bow (drawn, then loosed) and the Liner (held as a rifle). Bodies for the hound, the police drone and armoured corporate security.

## To solve before building

- A swarm would stay the one marker it is now; none is shown here.
- A runner who went down gets up with a limp for the walk out, because the game's walk has no picture for someone carried.
- Cover drawn into the maps (desks, containers) is still flat on the ground; only the loose barriers stand up.
- The side-on last blow is not here. It was kept for big moments: a boss down, or a job's last enemy.
