// main.js — Emberwing Courier game loop, demo poses for screenshots, sound.
"use strict";

const canvas = document.getElementById("sky-canvas");
const ctx = canvas.getContext("2d");
let plane = newSortie();
let lastTime = performance.now();
let demoMode = false;

// Optional engine hum (WebAudio, no assets). M toggles mute.
const engineSound = { ctx: null, osc: null, gain: null, muted: false };
function startEngineSound() {
  if (engineSound.ctx || demoMode) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    engineSound.ctx = new AC();
    engineSound.osc = engineSound.ctx.createOscillator();
    engineSound.osc.type = "sawtooth";
    const filter = engineSound.ctx.createBiquadFilter();
    filter.type = "lowpass"; filter.frequency.value = 420;
    engineSound.gain = engineSound.ctx.createGain();
    engineSound.gain.gain.value = 0.0;
    engineSound.osc.connect(filter); filter.connect(engineSound.gain);
    engineSound.gain.connect(engineSound.ctx.destination);
    engineSound.osc.start();
  } catch (err) { /* sound is a garnish; the game flies without it */ }
}
function updateEngineSound() {
  if (!engineSound.ctx) return;
  const flying = plane.state === "flying" && !plane.paused && !engineSound.muted;
  engineSound.osc.frequency.value = 52 + plane.throttle * 74 + plane.speed * 0.22;
  engineSound.gain.gain.value = flying ? 0.028 + plane.throttle * 0.03 : 0;
}

function startSortie() {
  plane = newSortie();
  plane.state = "flying";
  document.getElementById("title-card").hidden = true;
  document.getElementById("end-card").hidden = true;
  showMessage(plane, "THREAD 5 RINGS, THEN LAND ON RUNWAY 09", performance.now() / 1000, 4);
  startEngineSound();
}

function showEndCard() {
  const won = plane.state === "won";
  document.getElementById("end-title").textContent = won ? "✉ DELIVERY COMPLETE!" : "THE MAIL PLANE IS DOWN";
  const t = Math.floor(plane.elapsed);
  document.getElementById("end-detail").innerHTML = won
    ? "All five rings threaded and a safe landing on Runway 09.<br>Score <b>" + plane.score +
      "</b> · time " + Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0") +
      " · fuel " + Math.round(plane.fuel) + "% · hull " + Math.round(plane.hull) + "%"
    : "Rings threaded: " + plane.ringsDone + " of 5 · score <b>" + plane.score +
      "</b>.<br>Mind the stall speed and land slow, level, on the strip.";
  document.getElementById("end-card").hidden = false;
}

function onKeyTap(key) {
  if (key === "c" && plane.state === "flying") {
    plane.camera = plane.camera === "chase" ? "cockpit" : "chase";
  } else if (key === "p" && plane.state === "flying") {
    plane.paused = !plane.paused;
  } else if (key === "m") {
    engineSound.muted = !engineSound.muted;
  } else if (key === "r" || (key === "enter" && plane.state !== "flying")) {
    startSortie();
  }
}

// Screenshot poses (?demo=1&scene=cover|cockpit|rings|landing): the real game
// code, parked mid-flight with a live HUD, so screenshots are true renders.
function poseDemoScene(scene) {
  demoMode = true;
  plane = newSortie();
  plane.state = "flying";
  document.getElementById("title-card").hidden = true;
  const now = performance.now() / 1000;
  if (scene === "cockpit") {
    Object.assign(plane, { x: -300, z: 2550, y: 445, heading: 0.17, pitch: 0.05, roll: -0.19,
      speed: 71, throttle: 0.78, fuel: 82, hull: 96, ringsDone: 1, score: 250, elapsed: 74,
      camera: "cockpit", verticalSpeed: 3.4 });
    showMessage(plane, "RING 1 OF 5  +250", now, 60);
  } else if (scene === "rings") {
    Object.assign(plane, { x: -1240, z: 4020, y: 455, heading: -0.17, pitch: 0.03, roll: -0.55,
      speed: 76, throttle: 0.84, fuel: 74, hull: 92, ringsDone: 1, score: 250, elapsed: 96,
      verticalSpeed: 2.2 });
    showMessage(plane, "BANKING FOR RING 2 — LANTERN BAY AHEAD", now, 60);
  } else if (scene === "landing") {
    Object.assign(plane, { x: 165, z: -1320, y: 168, heading: -0.075, pitch: -0.07, roll: 0.06,
      speed: 44, throttle: 0.34, fuel: 41, hull: 88, ringsDone: 5, score: 1250, elapsed: 268,
      verticalSpeed: -3.1 });
    showMessage(plane, "FINAL APPROACH — RUNWAY 09, GEAR DOWN", now, 60);
  } else { // cover: chase view, ring ahead, volcano + town + runway island
    Object.assign(plane, { x: -60, z: 1720, y: 342, heading: 0.05, pitch: 0.025, roll: 0.16,
      speed: 68, throttle: 0.8, fuel: 88, hull: 100, ringsDone: 0, score: 0, elapsed: 38,
      verticalSpeed: 1.7 });
    showMessage(plane, "THREAD 5 RINGS, THEN LAND ON RUNWAY 09", now, 60);
  }
}

function frame(nowMs) {
  const now = nowMs / 1000;
  const dt = Math.min(0.05, (nowMs - lastTime) / 1000);
  lastTime = nowMs;
  if (!demoMode) {
    const wasFlying = plane.state === "flying";
    stepFlight(plane, readControls(), dt, now);
    if (wasFlying && (plane.state === "won" || plane.state === "crashed")) showEndCard();
    updateEngineSound();
  }
  updateCamera(plane);
  drawSkyAndSea(ctx, plane, now);
  drawWorld(ctx, plane, now);
  if (plane.camera === "chase") drawChaseAircraft(ctx, plane, now);
  else drawCockpit(ctx, plane, now);
  drawHud(ctx, plane, now);
  requestAnimationFrame(frame);
}

buildCloudField();
installInput(canvas, { onKeyTap });
document.getElementById("start-button").addEventListener("click", startSortie);
document.getElementById("again-button").addEventListener("click", startSortie);
const params = new URLSearchParams(location.search);
if (params.get("demo") === "1") poseDemoScene(params.get("scene") || "cover");
requestAnimationFrame(frame);
