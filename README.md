# lumen-reef

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/verrydimah-cpu/lumen-reef/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/verrydimah-cpu/lumen-reef/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

# Lumen Reef — The Octopus Did It

Every night a mischievous octopus sneaks between the aquarium's twin tanks and rearranges one of them; before the doors open, you must bubble-ring every change she made.

![Lumen Reef cover: twin tanks, three changes ringed, four remain](screenshots/1-cover.jpg)

## The game

You are the morning keeper at Lumen Reef. Each of the six exhibits is a pair of
glass tanks — **Tank A, last night** and **Tank B, this morning** — and the
resident octopus has redecorated one of them. A seahorse vanishes, a sign gets
misspelled, a penguin swaps its scarf, the depth gauge lies. Click either tank
to stamp a gold **bubble ring** on a change; it appears on both panels at once.
The counter always tells you how many remain — *"3 of 7 found — 4 remain"* —
with one bubble pip per difference.

- **6 hand-built tanks, 44 changes**: Coral Arch, Kelp Forest, Tidepool
  Nursery, Mangrove Roots, Deep Trench Glow and Ice Lagoon. Every scene is
  procedurally drawn on canvas — creatures, coral, god rays, plankton — with
  a seeded RNG, so the twin panels are pixel-fair and identical on every
  machine. No images, no fonts, no network.
- **Fair but sneaky differences**: creatures added or vanished, colours
  swapped, counts changed (stripes, bubbles, fireflies), signs re-lettered,
  gauge needles swung, lanterns snuffed, a narwhal horn that grew.
- **Time pressure**: each tank has its own countdown and timer bar. Wrong
  rings cost 40 points and 3 seconds; the last ten seconds tick aloud.
- **Hints that behave**: 3 bubble-sonar hints per tank pulse around a hidden
  change for a few seconds, at −75 points each.
- **Score, streaks, stars**: consecutive finds earn growing bonuses, leftover
  time converts to points, and each tank awards 1–3 stars. Finishing unlocks
  the next tank; best scores and stars persist in `localStorage`, and
  clearing all six earns a keeper rank — from *Honorary Plankton* to
  *Head Keeper of Lumen Reef*.
- **Synthesized sound**: bubble pops that rise with your streak, chimes,
  wrong-ring thuds, hint shimmer, fanfares and a soft underwater pad — all
  WebAudio, no audio files. `M` mutes.

![Mid-hunt in Coral Arch: rings on both tanks, counter and pips up top](screenshots/2-play.jpg)

## How to play

| Input | Action |
| --- | --- |
| Mouse click on either tank | Bubble-ring a change |
| Hold **Shift** over a tank | Magnifier lens |
| **Arrows / WASD** | Move the mirrored crosshair |
| **Space / Enter** | Ring at the crosshair |
| **H** | Bubble-sonar hint (−75) |
| **P / Esc** | Pause |
| **R** | Restart the tank |
| **1–6** | Jump to an unlocked tank |
| **M** | Mute |

## Run it

Static files, no build step. Serve `game/` with any static server, or:

```sh
node serve.ts        # http://localhost:8080
```

Headless logic test (plays a full campaign through the real rules):

```sh
node smoke.mjs
```

Hand-in (copies `game/` + `screenshots/` to `/output`, writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are deterministic renders via `?shot=cover|play|scene|complete`
(see `shots.json`).

## Layout

- `game/index.html` — the page; `game/src/` holds one job per file:
  `scenes.js` (the six tanks and the octopus's edits), `art.js` (procedural
  canvas painters), `state.js` (pure rules), `render.js` (HUD and screens),
  `audio.js` (WebAudio synth), `rng.js` (seeded randomness), `main.js`
  (input and screen flow).
- `main.ts` / `serve.ts` — hand-in and local server (Node 22, stdlib only).
- `smoke.mjs` — headless full-campaign test.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

MIT licensed. The octopus remains at large.
