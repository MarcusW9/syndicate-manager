# Eslabong: arena fights and a mercenary club

Started 2026-12-09. The owner: "our combat system vision and the whole idea of the game was like Eslabong." This file is what could be read about it from here, and how it lines up with ours.

Eslabong (shirowita, published by Tripwire Presents; Steam Early Access since 2026-08-24, $14.99, 1.0 planned for 2027-02-01; Windows, with a free demo) is a fantasy gladiator-club manager: you run a mercenary club, buy and sell fighters, and play season after season of leagues and cups. Steam rates it Very Positive (94% of 1,977 reviews; 92% of 260 in the last 30 days).

**What was read:** the Steam store page (including its Early Access FAQ), the newest ten or so news posts (patches 0.94.4 to 0.95.3, 2026-11-30 to 12-08) and the ten top-rated reviews (all positive, 2026-08-24 to 11-08). **Not read:** eslabong.com itself and gamereed.com (neither host resolves from this container), the launch post's body, older patch notes, negative reviews. Nothing here comes from playing it.

## 1. The fight

- **Real time, two ways to play it.** The store: "Autobattle or control one fighter in fast-paced arena battles. Aim abilities, move, and react in real time." Or "step back, set tactics, and watch your team fight." The one you can steer is your captain; everyone else follows their tactics either way.
- **Sizes vary by event.** "Tense 1v1 duels to all-out 8v8 brawls": reviewers name 5v5 for the season's league, 8v8 for the Secondary League, 2v2 and 3v3 in cups.
- **The tactics are the game.** Each fighter has a target priority, scores for abilities and orders, and "Advanced Tactics per skill" (more options added in 0.95.1; one sets the charge time for a chargeable skill). Reviewers call the AI "fully programmable" and say you can change "every little decision your units make"; several say a small change to it turns a result. This is the thing they praise most.
- **Breadth of kits.** 60+ classes, about 100 named champions with set kits, "more than 800 different abilities and spells", rare and legendary skills per class, relics as equipment, "shiny" variants.
- **Shown like a sport.** Crowds, banners, confetti, a referee who shows cards, damage numbers, instant replays, a Matches tab of replays, rivals' highlights to watch.
- **No death.** Nothing on the pages says a fighter can die or be badly hurt; one reviewer asks for "permadeath at some point as an optional setting". Fighters have rest, energy or stamina between fights. There is an Ironman mode (0.94.4): one save slot, off by default, can't be switched later, quitting mid-fight counts the match.

## 2. The club

- **A simulated world.** "Fully simulated markets, leagues, and an infinite seasonal gameplay loop": divisions with 30 handcrafted rival clubs, league matches simulated in the background (0.95.1), season modifiers.
- **The market.** Buy and sell mercenaries, chests, scouting and a watchlist; each fighter in the market shows their **Last Matches**.
- **Growth.** Fighters grow across seasons; trainers and staff are hired; rookies from your starting roster can be promoted to champion. Training details aren't stated.
- **Variety of events.** League, cups (Chaos Cup free-for-all, Allstar, a **Draft** cup), the Secondary League, PvE challenges (Defend the Iron Gate, Hall of Legends, Titan Hunt: five random bosses, one try each).
- **Other players, asynchronously.** The Challenge Tower pits your roster against other players' rosters, ranked by Elo or unranked; the AI fights both sides. Multiplayer leagues are "not confirmed".

## 3. What players say (the ten top reviews)

Praised:
- The programmable AI: depth, and that small changes visibly matter.
- The blend: "Mount and Blade's arena fights", Battlerite, an autobattler and "FM flavored Gladiator Management".
- A fighter's legacy: their history, seeing them climb leaderboards; small formats such as the Draft cup ("probably my favorite").
- A developer who patches once or twice a week and answers players.

Complained about:
- **No end.** Seasons go on with no clear endgame; one reviewer proposes a 10-15 season cap then a PvP endgame, and says the endgame currency (Prestige) has too few sources.
- **Too easy late.** "Usually after being successful 2 or 3 seasons you have usually unlimited money"; mid-to-late fighters feel "done for".
- **Many abilities, little identity.** About 2-3 rare skills and 1 legendary per class, some shared between classes, so two fighters of a class play alike.
- **PvP is autobattle only**; one wants real-time co-op or PvP.
- Asked for: an FM-style transfer system, optional permadeath, recruiting from other divisions (since improved).

## 4. Where Syndicate Manager stands

**The same shape:**
- A manager of fighters, not a fighter: endless, with a market, growth across a long career, and rivals who live their own seasons (`docs/RIVAL-TONGS.md`; the city pyramid in `drafts/PROPOSAL-city-pyramid.md`).
- A crew-sized fight the player sets up and then watches, with the outcome decided by what was set: our duties and orders (attack, protect, support, hold, push, withdraw; `drafts/SPEC-battle-orders.md` section 12), the risk level, the approach, and build pieces that fire on their own (`docs/BATTLES.md`).
- Kits that grow from what a fighter has done: Eslabong's champions and promotions; our specialisations and the Stringer's bow-jobs gate.

**Different on purpose:**
- **Turns, not real time.** Our fights go in rounds with every threat shown before it rolls, and "what was shown is what is rolled" (`core/fight.js`). Real-time aiming would break that promise and is a poor fit for a text-first phone game. Their "control your captain" is the one big piece that doesn't carry over; our hand on the fight is the call-ins, death's door and the dilemmas.
- **Death.** Their fighters don't die; ours can, but only after a risk the player took and was shown. Eslabong's reviewers asking for optional permadeath is a sign the stake is wanted, not that ours is too harsh.
- **A crime story, not a sport.** No crowds or referee; the job, its heat and its pay are the stakes. Their asynchronous PvP needs a server; we are a single-player game on GitHub Pages.

## 5. How this applies

Ranked by how much it bears on the owner's "combat system vision":

1. **Make the orders the lever, and make their effect visible.** The thing players love most is that the fight is decided by what they set, and that a small change shows in the result. We have the orders, but the priority words were left open (spec section 12: `protected`, `radio`, `low`, `exposed` proposed). Worth checking how much of a runner's order the board lets the player change today, and whether the planning read says what a change did to the odds. That is our version of "fully programmable", kept to a few readable words on a phone.
2. **Identity over volume in abilities.** 800 abilities and players still say fighters of a class feel the same, because each has too few that are its own. This agrees with `abilities-and-builds.md`: a few pieces that combine, earned from what the runner did (the bow-jobs gate is the pattern), beat a long list.
3. **The late game gets easy and money stops mattering.** The same complaint as Dungeons & Dynasties (`guild-manager-rivals.md` 1.13) and the same finding as our own pyramid sim (our people outgrow the city in a year). Three games now point the same way: something above to aim at, and costs that keep pace.
4. **A fighter's record is a feature.** "Last Matches" on the market card and climbing a leaderboard are praised. We have a runner's Career tab and the Book's grades; a free name's or recruit's last few jobs on their card, and the Book as the board to climb, are the same thing in our words.
5. **Format variety inside an endless loop.** Duels to brawls, a Draft cup, one-try boss hunts keep their seasons from being the same week. Our fight types (hack, extract, yard, raids, posts) and wave recipes do some of this; a crew-size limit or a one-try job as a week's special event is the kind of thing that would.
6. **Watching is part of the pleasure.** Replays and rivals' highlights. Our fight stage and end report carry this; a rival tong's big job told in a few lines on the news would be our highlight reel.

## 6. Open checks

- Play the free demo: the tactics screen (how many settings a fighter has, how they're shown, whether there's a preview of what a change does) is the part most worth seeing.
- Read eslabong.com and the launch post once the hosts are reachable.
- How injury, rest and fatigue work there, and whether anything is lost when a fight is lost.
- The negative reviews (none of the ten read here were negative).

## Sources

- [Eslabong on Steam](https://store.steampowered.com/app/4560660/Eslabong/) (store page and Early Access FAQ)
- [Steam news: Eslabong is out now](https://store.steampowered.com/news/app/4560660/view/694270021955749774) (title only)
- [Steam Community news](https://steamcommunity.com/app/4560660/allnews/) (patches 0.94.4 to 0.95.3)
- [Steam top-rated reviews](https://steamcommunity.com/app/4560660/reviews/?browsefilter=toprated)
- [eslabong.com](https://eslabong.com/) (not reachable from here)
