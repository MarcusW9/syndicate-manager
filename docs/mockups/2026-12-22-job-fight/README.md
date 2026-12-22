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

## Round three (the same day): the maps redrawn

Owner: "The guys are quite big on this and sit weird in the map, as part of this redesign could we look at maybe bringing the map itself up to par?", then "Mock up those two maps in the new style".

- `maps.js` draws the office floor and the Kidnap Rescue street from a slight tilt: everything with height shows a front. The ground plan is the site's own, so every wall, door, desk and piece of cover keeps its footprint and the fights play out the same. Height is drawn straight up the screen.
- Bodies are 0.78 of their size on the old map, against doors about 25 units tall. The machines shrink with them.
- Things take their turn in depth with the bodies. Inside walls are cut to waist height, glass is seen through, and anything tall fades to 0.4 while it covers someone.
- Office Data Pull's far end stays dark, as in the game. Cars are bigger than the game's; the van, lamps and shop fronts are looks only.
- Checked at 390x844 and 844x390: both fights play to the end with no page errors. Frame rate at the busiest round, desktop browser: 56 to 60 with the new maps, 59 to 60 with the old. Not tried on a phone.
- Both maps are drawn by hand here. For the game each kind of shape and furniture would be drawn once (about 35 and 54 kinds), so generated floors get it too. Not proven yet: a generated floor drawn that way, night and rain, and the rifle's perch on a tilted roof.

## Round four (the same day): the yard, a wider view, better idling

Owner: "the crates are way too small compared to guys", "Im happy for it to be zoomed out a bit more", "they should probably be crouching behind cover if in it and looking like they're aiming in some cases".

- The pound (Impounded) is redrawn too. The rules' 27-by-14 crates are too small to be containers, so each row, or pair of rows, is drawn as one container 58 long and 28 tall on the same ground. The gaps drawn shut are 4 to 10 units wide. Nobody stands in one in this fight, but the rules still allow it: the built version should join the crates in `src/data/sites.js` as well, with cover and routes checked.
- The fight camera stands a fifth further back in every fight (a build patch on `frameFight`; close-ups are unchanged). Bodies are 0.74 of their old-map size.
- Idling reads the cue's own `cover` and `stance`. In cover: down on a knee, gun close, up to aim at the nearest opponent for about four seconds in six; told to hunker, they stay down. In the open: standing and aiming, with short rests. Barriers are taller on the new maps, and nobody turns their back on their own.
- Checked: all four fights play to the end with no page errors.

## To solve before building

- A swarm would stay the one marker it is now; none is shown here.
- A runner who went down gets up with a limp for the walk out, because the game's walk has no picture for someone carried.
- Cover drawn into the maps (desks, containers) is still flat on the ground; only the loose barriers stand up.
- The side-on last blow is not here. It was kept for big moments: a boss down, or a job's last enemy.
