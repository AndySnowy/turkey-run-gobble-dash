# turkey-run-gobble-dash

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/AndySnowy/turkey-run-gobble-dash/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/AndySnowy/turkey-run-gobble-dash/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble Dash — The Great Turkey Escape.** Thanksgiving is coming, the farmer has the oven on, and one brave turkey is running for its life. Sprint 1,000 metres from the farmyard, through the barn and past the kitchen ovens, to the forest gate — jumping fences and hay bales, dodging falling and sliding carving knives, slipping past pulsing oven fire jets, and grabbing corn on the way. Stumble and the farmer closes in; dash to push him back. Get caught and it's dinner time. Escape and the turkey lives to gobble another day.

## Run it

```sh
python3 -m http.server 8080 --directory game
```

Then open http://localhost:8080 in a desktop browser. No build step, no network requests — plain static files under `game/`.

Or serve `game/` with any static server and open `game/index.html`.

## How to play

- **← → or A / D** — run slower / faster (speed changes how fast the farmer closes in)
- **↑ / W / Space / click** — jump
- **↓ / S** — slide under low danger
- **Shift / X** — dash: a burst of speed that pushes the farmer back (3s cooldown)
- **P** — pause, **M** — mute, **R** — restart after an ending, **Enter** — start

HUD shows score, distance, lives, stage, corn, the farmer's proximity bar and the dash cooldown. Three lives; every hit costs one and lets the farmer gain ground. Reach 1,000m to escape; if the farmer reaches you — or your lives run out — you're caught.

## What is in the game

- `game/src/game.js` — state machine, collisions, scoring, the farmer's pursuit
- `game/src/turkey.js` — the turkey: run, jump, slide, dash, panic
- `game/src/farmer.js` — the chaser, with his pitchfork and his temper
- `game/src/obstacles.js` — fences, hay bales, carving knives, oven fire jets, mud
- `game/src/pickups.js` — corn, golden corn, pumpkin pie, dash feathers
- `game/src/world.js` — autumn parallax scenery across four stages: Farmyard, Barn, Kitchen, Forest Gate
- `game/src/screens.js` — title screen, HUD, caught / escaped end screens
- `game/src/input.js` — keyboard + mouse controls
- `game/src/audio.js` — synthesized WebAudio sounds (gobbles, jumps, alarms, fanfare)
- `game/src/config.js` — every tuning number in one place
- `main.ts` — the make.fun entrypoint: copies `game/` and `screenshots/` to the output and writes `dossier.json`
- `screenshots/` — real renders of the game: title, farmyard run, kitchen run, escape

All art is drawn in code and all sounds are synthesized — no copied assets, no external requests.

---

<sub>Entered on [make.fun](https://make.fun/?ref=ambilsemua&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
