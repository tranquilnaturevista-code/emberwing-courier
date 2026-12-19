[![bounty](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/tranquilnaturevista-code/emberwing-courier/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/tranquilnaturevista-code/emberwing-courier/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

# Emberwing Courier

Thread five golden rings over a sunset archipelago in a little orange mail
plane, then bring her home to Runway 09. A complete flight game in plain
canvas: chase and cockpit cameras, a lit six-gauge dashboard, throttle,
fuel and hull management, stall behaviour, coastal towns, a smoking
volcano, and a chart to navigate by. No libraries, no network, no build.

**Entry for the [make.fun bounty "Make the best flight game"](https://make.fun/bounty/best-flight-game-20261219-1200).**

## How to play

Open `game/index.html` in a desktop browser (or serve the folder, e.g.
`python3 -m http.server`, and open the page). Click **TAKE OFF**.

- **Pitch:** W / S or ↑ / ↓ — climb and descend.
- **Bank:** A / D or ← / → — a banked plane turns.
- **Throttle:** Shift up, Ctrl down; mouse wheel works too.
- **Boost:** hold Space (burns fuel fast).
- **Mouse:** move to steer gently.
- **Camera:** C toggles chase / cockpit. **Pause:** P. **Mute:** M. **Restart:** R.

## The sortie

- **Mission:** thread the five golden rings in order (+250 each; the HUD
  diamond and chart point at the next one), then land on Runway 09
  (+600, plus fuel and hull bonuses).
- **Fuel:** burns with throttle and boost. Land gently on the strip before
  the rings are done to refuel and patch the hull, then throttle up again.
- **Stall:** below about 66 knots the nose drops — add power or trade
  altitude for speed.
- **Damage:** hard impacts and rough field landings cost hull; the sea
  costs everything. Land slow, level, and on the strip.
- **Instruments:** compass ribbon with heading, airspeed and altitude
  tapes, throttle/fuel/hull bars, minimap chart — and in cockpit view a
  full panel: airspeed, attitude, altimeter, heading, vertical speed,
  fuel, throttle quadrant and warning lamps.

## Layout

- `game/index.html` + `game/style.css` — page shell and title cards.
- `game/js/world.js` — archipelago, runway, rings, terrain heights.
- `game/js/input.js` — keyboard and mouse controls.
- `game/js/physics.js` — flight model, mission rules, landing judgement.
- `game/js/terrain.js` — 3D projection, sky, sea, islands, runway, rings.
- `game/js/aircraft.js` — chase-view mail plane and lit cockpit.
- `game/js/hud.js` — compass, tapes, bars, chart, target marker.
- `game/js/main.js` — game loop, demo poses, engine sound.
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — four real renders (`?demo=1&scene=cover|cockpit|rings|landing`).

## License

MIT — see `LICENSE`.
