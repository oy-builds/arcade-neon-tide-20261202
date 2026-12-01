[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/oy-builds/arcade-neon-tide-20261202/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/oy-builds/arcade-neon-tide-20261202/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

# NEON TIDE — Lantern Run

An original arcade game for the make.fun "Make the best arcade game" bounty.
Pilot a skiff on a rising neon tide: steer between glowing reefs, catch drifting
lanterns, and thread near-misses for bonus points. Each wave the tide runs
faster and the reefs crowd closer. Three lives, one rule: don't touch the reef.

## How to play

- **Steer:** Left / Right arrows or A / D (or move the mouse). Up / Down throttles speed.
- **Dash:** Space — a short burst that punches through a gap (brief shield, cooldown).
- **Lanterns:** +100 points each; chained catches without a hit multiply the combo (x2, x3, ...).
- **Near miss:** threading a reef within a hair pays +25 and keeps the combo alive.
- **Hit a reef:** lose a life, brief shield, screen shake. Lose all 3 lives and the run ends.
- **Wave up:** every 15 lanterns the tide quickens and reef density rises.
- **Restart:** R restarts instantly from the game-over screen; Enter starts from the title.

## Running it

No build step, no network. Serve `game/` with any static server and open
`game/index.html` in desktop Chrome:

```
cd game && python3 -m http.server 8080
```

or `node serve.ts` from the repo root.

## Files

- `game/index.html` — the page, canvas and HUD shell
- `game/src/main.js` — bootstrap, game loop, title / playing / game-over states
- `game/src/input.js` — keyboard and mouse input
- `game/src/world.js` — tide, reef and lantern spawning, waves, collisions
- `game/src/render.js` — drawing the tide, skiff, reefs, lanterns and HUD
- `game/src/particles.js` — sparks, splashes and floating score popups
- `game/src/audio.js` — synthesized WebAudio sounds (no audio files)
- `game/src/demo.js` — screenshot autopilot driven by `?shot=start|play|over`
- `main.ts` — Node 22 program that copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` with the kit library
- `screenshots/` — real renders of the game running in a browser

## License

MIT — see `LICENSE`.
