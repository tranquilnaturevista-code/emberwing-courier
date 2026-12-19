// input.js — keyboard + mouse flight controls for Emberwing Courier.
"use strict";

const input = {
  keys: new Set(),
  mouseSteerX: 0,      // -1..1, set by mouse position while flying
  mouseSteerY: 0,
  mouseActive: false,
  throttleWheel: 0,    // accumulated wheel ticks, consumed by physics
};

function installInput(canvas, hooks) {
  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
    if (!e.repeat) hooks.onKeyTap(k);
    input.keys.add(k);
  });
  window.addEventListener("keyup", (e) => input.keys.delete(e.key.toLowerCase()));
  canvas.addEventListener("mousemove", (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseSteerX = ((e.clientX - r.left) / r.width) * 2 - 1;
    input.mouseSteerY = ((e.clientY - r.top) / r.height) * 2 - 1;
    input.mouseActive = true;
  });
  canvas.addEventListener("mouseleave", () => { input.mouseActive = false; });
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    input.throttleWheel += e.deltaY < 0 ? 1 : -1;
  }, { passive: false });
}

// Read the current control deflections: pitch, roll, throttleDelta, boost.
function readControls() {
  const k = input.keys;
  let pitch = 0, roll = 0, throttleDelta = 0;
  if (k.has("arrowup") || k.has("w")) pitch += 1;
  if (k.has("arrowdown") || k.has("s")) pitch -= 1;
  if (k.has("arrowleft") || k.has("a")) roll -= 1;
  if (k.has("arrowright") || k.has("d")) roll += 1;
  if (k.has("shift")) throttleDelta += 1;
  if (k.has("control")) throttleDelta -= 1;
  if (input.mouseActive && pitch === 0 && roll === 0) {
    // Gentle mouse steering with a dead zone around screen centre.
    if (Math.abs(input.mouseSteerX) > 0.14) roll = input.mouseSteerX * 1.15;
    if (Math.abs(input.mouseSteerY) > 0.14) pitch = -input.mouseSteerY * 1.05;
  }
  if (input.throttleWheel !== 0) {
    throttleDelta += Math.sign(input.throttleWheel) * 2.2;
    input.throttleWheel = 0;
  }
  return { pitch, roll, throttleDelta, boost: k.has(" ") };
}
