// physics.js — flight model, mission rules, fuel, damage, landing judgement.
"use strict";

const STALL_SPEED = 34;        // m/s; below this the nose drops
const MAX_SPEED = 118;
const RING_SCORE = 250;
const LANDING_SCORE = 600;

function newSortie() {
  return {
    // Plane state: position, attitude (radians), speed (m/s), throttle 0..1.
    x: 0, z: -2600, y: 380,
    heading: 0, pitch: 0.02, roll: 0,
    speed: 62, throttle: 0.72,
    fuel: 100, hull: 100,
    ringsDone: 0, score: 0, elapsed: 0,
    message: "", messageUntil: 0,
    warning: "",
    state: "ready",            // ready | flying | won | crashed
    camera: "chase",           // chase | cockpit
    paused: false,
    verticalSpeed: 0,
    landed: false,
  };
}

function showMessage(plane, text, now, seconds) {
  plane.message = text;
  plane.messageUntil = now + (seconds || 3);
}

// Advance the flight model by dt seconds under the pilot's controls.
function stepFlight(plane, controls, dt, now) {
  if (plane.state !== "flying" || plane.paused) return;
  plane.elapsed += dt;

  // Throttle and engine: boost burns fuel fast for a burst of speed.
  plane.throttle = clamp(plane.throttle + controls.throttleDelta * 0.55 * dt, 0, 1);
  const boost = controls.boost && plane.fuel > 0 ? 0.45 : 0;
  const thrust = (plane.throttle + boost) * 46;
  const drag = 0.0038 * plane.speed * plane.speed + 4;
  const gravityAlongPath = -Math.sin(plane.pitch) * 26;
  plane.speed = clamp(plane.speed + (thrust - drag + gravityAlongPath) * dt, 8, MAX_SPEED);
  plane.fuel = Math.max(0, plane.fuel - dt * (0.16 + plane.throttle * 0.5 + boost * 1.6));
  if (plane.fuel <= 0) plane.throttle = Math.max(0, plane.throttle - dt * 0.4);

  // Attitude: bank to turn, pitch trades speed for altitude.
  const authority = clamp(plane.speed / 55, 0.35, 1.25);
  const targetRoll = clamp(controls.roll, -1, 1) * 0.95;
  plane.roll += (targetRoll - plane.roll) * Math.min(1, dt * 3.2);
  plane.heading += Math.sin(plane.roll) * 0.62 * authority * dt;
  const targetPitch = clamp(controls.pitch, -1, 1) * 0.42;
  plane.pitch += (targetPitch - plane.pitch) * Math.min(1, dt * 2.4);

  // Stall: too slow and the nose drops whether the pilot likes it or not.
  plane.warning = "";
  if (plane.speed < STALL_SPEED) {
    plane.pitch -= dt * 0.55;
    plane.warning = "STALL — NOSE DOWN, ADD POWER";
  } else if (plane.fuel < 18) {
    plane.warning = "LOW FUEL — LAND TO REFUEL";
  } else if (plane.hull < 35) {
    plane.warning = "HULL CRITICAL";
  }

  // Move through the world along the heading.
  const groundSpeed = plane.speed * Math.cos(plane.pitch);
  plane.x += Math.sin(plane.heading) * groundSpeed * dt;
  plane.z += Math.cos(plane.heading) * groundSpeed * dt;
  plane.verticalSpeed = plane.speed * Math.sin(plane.pitch);
  plane.y += plane.verticalSpeed * dt;
  if (plane.y > 1600) { plane.y = 1600; plane.pitch = Math.min(plane.pitch, 0); }

  checkRingThreaded(plane, now);
  checkGroundContact(plane, now);
}

// The next golden ring: fly through its hoop to score and advance the mission.
function checkRingThreaded(plane, now) {
  if (plane.ringsDone >= WORLD.rings.length) return;
  const ring = WORLD.rings[plane.ringsDone];
  if (distanceTo(plane, ring) < ring.r * 0.92) {
    plane.ringsDone += 1;
    plane.score += RING_SCORE;
    plane.fuel = Math.min(100, plane.fuel + 6);
    if (plane.ringsDone >= WORLD.rings.length) {
      showMessage(plane, "ALL 5 RINGS THREADED — LAND ON RUNWAY 09!", now, 5);
    } else {
      showMessage(plane, "RING " + plane.ringsDone + " OF 5  +" + RING_SCORE, now, 3);
    }
  }
}

// Touching sea, terrain or runway: gentle landing, scrape, or crash.
function checkGroundContact(plane, now) {
  const ground = Math.max(terrainHeightAt(plane.x, plane.z), 0);
  const onStrip = isOverRunway(plane.x, plane.z);
  const floor = onStrip ? 6 : ground + 4;
  if (plane.y > floor) { plane.landed = false; return; }

  const gentle = plane.verticalSpeed > -7 && Math.abs(plane.roll) < 0.3;
  if (onStrip && gentle && plane.speed < 52) {
    plane.y = 6; plane.pitch = 0; plane.roll *= 0.6;
    plane.speed = Math.max(0, plane.speed - 26 * 0.016 * 8);
    if (!plane.landed) {
      plane.landed = true;
      if (plane.ringsDone >= WORLD.rings.length) {
        plane.score += LANDING_SCORE + Math.round(plane.fuel) * 4 + Math.round(plane.hull) * 2;
        plane.state = "won";
      } else {
        plane.fuel = 100;
        plane.hull = Math.min(100, plane.hull + 25);
        showMessage(plane, "TOUCHDOWN — REFUELLED. THROTTLE UP TO FLY ON", now, 4);
      }
    }
    return;
  }
  if (gentle && plane.speed < 40 && ground > 0) {
    // A rough field landing: survivable, but the hull pays for it.
    plane.y = floor; plane.speed *= 0.55; plane.hull -= 12;
    showMessage(plane, "ROUGH LANDING — HULL DAMAGED", now, 3);
    if (plane.hull <= 0) plane.state = "crashed";
    return;
  }
  plane.hull -= onStrip ? 45 : 100;
  plane.state = plane.hull <= 0 ? "crashed" : plane.state;
  if (plane.state !== "crashed") {
    plane.y = floor + 60; plane.pitch = 0.18; plane.speed = Math.max(plane.speed, 48);
    showMessage(plane, "HARD IMPACT — HULL " + Math.round(plane.hull) + "%", now, 3);
  }
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function headingDegrees(plane) {
  return ((plane.heading * 180 / Math.PI) % 360 + 360) % 360;
}
