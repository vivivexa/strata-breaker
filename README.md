# Strata Breaker — a single-screen canyon brick-breaker arcade

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/vivivexa/strata-breaker/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/vivivexa/strata-breaker/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

Bounty: [Make the best arcade game](https://make.fun/bounty/best-arcade-game-20261201-2000) on make.fun.

Break the strata walls of twelve desert canyons with a paddle and a
rebounding ball. Bricks broken inside the drifting golden **fault band**
score triple and charge the **quake meter**; a full meter shakes the
lowest strata row loose. Catch falling **charms** (wide paddle,
multiball, shield floor, slow time, quake charge, extra ball), dodge
boss **boulders**, and bring down four canyon bosses: Boulder, Geyser,
Fault Warden, and the Canyon Heart.

## Play

- Mouse or A/D / arrow keys — move the paddle
- Click or Space — launch the ball
- P — pause · M — sound on/off · R — restart after game over

## Run

The game is static files under `game/` with no build step and no network
request. Serve the folder with any static HTTP server, or:

```
node serve.ts
```

then open http://localhost:8080. `main.ts` hands the entry in for
scoring: it copies `game/` and `screenshots/` to the output directory
and writes `dossier.json`.

Built for the make.fun bounty `best-arcade-game-20261201-2000`.
Original code, art, and synthesized sound; MIT license.
