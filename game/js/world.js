// world.js — the Emberwing archipelago: islands, volcano, town, runway, rings.
// World units are metres. x = east, z = north, y = altitude above the sea.
"use strict";

const WORLD = {
  seaLevel: 0,
  islands: [
    { name: "Home Isle",   x: 0,     z: 0,     r: 1500, hill: 90,  seed: 11, town: true  },
    { name: "Palm Cay",    x: -2600, z: 3400,  r: 1050, hill: 130, seed: 23, town: false },
    { name: "Ember Peak",  x: 3100,  z: 5200,  r: 1650, hill: 640, seed: 37, town: false, volcano: true },
    { name: "Lantern Bay", x: -900,  z: 7800,  r: 1350, hill: 210, seed: 41, town: true  },
    { name: "Gull Rock",   x: 2400,  z: 10100, r: 800,  hill: 170, seed: 53, town: false },
    { name: "Far Shallows",x: -4200, z: 9200,  r: 1250, hill: 80,  seed: 67, town: false },
    { name: "South Reef",  x: 3600,  z: -3300, r: 1150, hill: 150, seed: 71, town: true  },
    { name: "West Shoal",  x: -4800, z: -600,  r: 950,  hill: 110, seed: 83, town: false },
  ],
  // Runway 09 on Home Isle, pointing north (+z). Landing strip rectangle:
  runway: { x: 0, z0: -620, z1: 620, halfWidth: 34, headingDeg: 0 },
  // Five courier rings: thread them in order, then land.
  rings: [
    { x: 0,     z: 2400,  y: 330, r: 95 },
    { x: -1500, z: 4700,  y: 430, r: 90 },
    { x: 1300,  z: 6800,  y: 520, r: 90 },
    { x: 300,   z: 9200,  y: 440, r: 85 },
    { x: -1700, z: 2400,  y: 360, r: 85 },
  ],
  clouds: [],
};

// Deterministic pseudo-random from a seed, so the world is identical every run.
function seededRandom(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Scatter fixed clouds over the archipelago once at load.
function buildCloudField() {
  const rnd = seededRandom(20261219);
  for (let i = 0; i < 46; i++) {
    WORLD.clouds.push({
      x: -7000 + rnd() * 14000,
      z: -5000 + rnd() * 17000,
      y: 620 + rnd() * 520,
      r: 260 + rnd() * 520,
      puffs: 3 + Math.floor(rnd() * 4),
      seed: 100 + i,
    });
  }
}

// Terrain height under a point: smooth island domes, 0 over open sea.
function terrainHeightAt(x, z) {
  let h = 0;
  for (const isle of WORLD.islands) {
    const d = Math.hypot(x - isle.x, z - isle.z);
    if (d < isle.r) {
      const t = 1 - d / isle.r;
      h = Math.max(h, isle.hill * t * t * (3 - 2 * t));
    }
  }
  return h;
}

// True when (x,z) is over the runway strip itself.
function isOverRunway(x, z) {
  const rw = WORLD.runway;
  return Math.abs(x - rw.x) <= rw.halfWidth && z >= rw.z0 && z <= rw.z1;
}

// Distance from the plane to a world point.
function distanceTo(plane, p) {
  return Math.hypot(p.x - plane.x, (p.y || 0) - plane.y, p.z - plane.z);
}
