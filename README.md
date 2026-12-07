# Grey Gull Light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/peter616616/point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/peter616616/point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point-and-click mystery made for the [make.fun bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000): **Make the best point and click game**.

## The story

Wren is the new apprentice at Grey Gull Light. The lamp is dark, a storm is
coming, and the ships are waiting offshore. Relight the lamp in one night.

## The game

Four hand-painted scenes — the dock, the keeper's cottage, the tower foot and
the lamp room — and nine puzzle steps with no dead ends:

- Fish a brass key out of the dock planks with a rope coil.
- Crack the desk drawer with the code from a torn note: **482**.
- Feed smoked fish to the gull and it trades you a lens shard.
- Unlock the cupboard, light a candle, wind the crank three times.
- Fit three lens shards, set the prisms by the logbook rhyme —
  *face the gull, face the sea, face the shore* — and pull the lever.

Keeper Ansel remembers everything you have done, and his dialogue changes as
you progress. There are hints, saves, restarts, synthesized sound, and mouse
plus touch controls.

## Play it

Serve `game/` with any static server and open `game/index.html` in a desktop
browser. No network requests, no build step, no libraries — vanilla
JavaScript and canvas, all art drawn in code, all sound synthesized live.

## How it is built

- `game/src/state.js` — game state, inventory, objectives and hints
- `game/src/scenes.js` — the four scenes and their hotspots
- `game/src/puzzles.js` — every puzzle action, item use and combination
- `game/src/dialogue.js` — Ansel's memory and the gull's lines
- `game/src/render.js` — the painted scenes, character, inventory and overlays
- `game/src/audio.js` — synthesized wind, gulls and chimes (WebAudio)
- `game/src/main.js` — input, game loop, save/load
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library

Screenshots in `screenshots/` are real renders of the game running in a
browser: the dock at the start, the lamp room mid-puzzle, and the ending.
