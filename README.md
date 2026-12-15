# Twin Lanterns — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/duyplus2022/twin-lanterns-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/duyplus2022/twin-lanterns-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Two lantern-lit pictures hang side by side — an original and its twin.
They look identical, but seven details have quietly changed. Find them all
before the lanterns dim.

Every scene is painted procedurally with Canvas 2D vector art: glowing paper
lanterns over a dusk market, a lighthouse sweeping a harbor at sunset, and a
tea house garden with koi, blossoms and fireflies. No image files, no
network — just code, gradients and a seeded random number generator so every
render is identical.

## How to play

- **Click either picture** to mark a difference. Correct spots get a gold
  ring on both pictures; wrong clicks cost 25 points and a mistake mark.
- **Hold the mouse button** (or press **Z**) to raise a 1.8× magnifying
  lens and inspect fine details.
- **Hint** (3 per level) pulses a ring around one hidden difference for
  30 points.
- Chain consecutive finds to build a **combo streak** — each link in the
  chain pays a bigger bonus, and the chime climbs the scale.
- Finish a level to earn 1–3 stars based on time and mistakes, then move
  on to the next scene. Three levels, seven differences each.

## Controls

| Input | Action |
| --- | --- |
| Mouse click | Mark a difference |
| Hold mouse / Z | Magnifying lens (1.8×) |
| Arrow keys + Enter/Space | Move crosshair and mark |
| H | Hint |
| M | Mute / unmute |
| R | Restart level |

## Features

- Three hand-drawn procedural scenes with exactly 7 differences each
- Magnifying lens differentiator (mouse-hold or Z key)
- Full keyboard play with a visible crosshair
- Combo scoring with escalating bonuses and rising-pitch chimes
- Synthesized WebAudio sound (chimes, thocks, win arpeggio) — no audio files
- Timer, mistake tracking, progress dots and star ratings
- Deterministic screenshot staging via `?shot=market|harbor|garden|win`

## How to run

Play the game by serving the `game/` folder with any static file server:

```sh
python3 -m http.server 8791 --directory game
# open http://127.0.0.1:8791/
```

Build the Make.fun dossier (Node 22, standard library only):

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` into `out/` and writes
`out/dossier.json`.

## License

MIT — see [LICENSE](LICENSE).
