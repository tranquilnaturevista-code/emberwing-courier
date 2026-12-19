// hud.js — flight HUD: compass ribbon, speed/altitude tapes, mission banner,
// throttle/fuel/hull bars, minimap, target marker and warnings.
"use strict";

function drawHud(ctx, plane, now) {
  drawCompassRibbon(ctx, plane);
  drawMissionBanner(ctx, plane);
  drawScoreClock(ctx, plane);
  if (plane.camera === "chase") {
    drawSpeedTape(ctx, plane);
    drawAltitudeTape(ctx, plane);
    drawEngineBars(ctx, plane);
    drawMinimap(ctx, plane);
  }
  drawTargetMarker(ctx, plane, now);
  drawFlightPathMarker(ctx, plane);
  if (plane.warning) drawWarningBanner(ctx, plane.warning, now);
  if (plane.message && now < plane.messageUntil) drawCentreMessage(ctx, plane.message);
  if (plane.paused) drawCentreMessage(ctx, "PAUSED — P TO RESUME");
}

function hudPanel(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = "rgba(16,14,38,0.62)";
  roundRectPath(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = "rgba(255,205,120,0.55)"; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.restore();
}

// Heading ribbon across the top with cardinal points and a centre caret.
function drawCompassRibbon(ctx, plane) {
  const cx = VIEW.cx, y = 16, w = 470;
  hudPanel(ctx, cx - w / 2, y, w, 52);
  const hdg = headingDegrees(plane);
  ctx.save();
  ctx.beginPath(); ctx.rect(cx - w / 2 + 6, y + 4, w - 12, 44); ctx.clip();
  ctx.textAlign = "center";
  for (let d = -60; d <= 60; d += 5) {
    const deg = Math.round((hdg + d) / 5) * 5;
    const shown = ((deg % 360) + 360) % 360;
    const x = cx + (deg - hdg) * 4.4;
    const cardinal = { 0: "N", 45: "NE", 90: "E", 135: "SE", 180: "S", 225: "SW", 270: "W", 315: "NW" }[shown];
    ctx.strokeStyle = "rgba(220,240,255,0.85)"; ctx.lineWidth = cardinal ? 2.6 : 1.4;
    ctx.beginPath(); ctx.moveTo(x, y + 40); ctx.lineTo(x, y + (cardinal ? 26 : 32)); ctx.stroke();
    if (cardinal || shown % 30 === 0) {
      ctx.fillStyle = cardinal === "N" ? "#ffd76a" : "#eaf6ff";
      ctx.font = "800 " + (cardinal ? 19 : 14) + "px 'Segoe UI', sans-serif";
      ctx.fillText(cardinal || String(shown), x, y + 22);
    }
  }
  ctx.restore();
  ctx.fillStyle = "#ffd76a";
  ctx.beginPath();
  ctx.moveTo(cx - 9, y + 52); ctx.lineTo(cx + 9, y + 52); ctx.lineTo(cx, y + 66);
  ctx.closePath(); ctx.fill();
  ctx.font = "800 20px 'Consolas', monospace"; ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("HDG " + String(Math.round(hdg)).padStart(3, "0") + "°", cx, y + 92);
}

function drawMissionBanner(ctx, plane) {
  hudPanel(ctx, 18, 16, 372, 92);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd98a";
  ctx.font = "800 21px 'Segoe UI', sans-serif";
  ctx.fillText("✉ EMBERWING COURIER", 36, 46);
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 19px 'Segoe UI', sans-serif";
  const task = plane.ringsDone < WORLD.rings.length
    ? "Thread ring " + (plane.ringsDone + 1) + " of 5, then land"
    : "All rings done — land on Runway 09";
  ctx.fillText(task, 36, 76);
  // Ring progress pips.
  for (let i = 0; i < WORLD.rings.length; i++) {
    ctx.beginPath(); ctx.arc(310 + i * 17, 40, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = i < plane.ringsDone ? "#57e389" : "rgba(255,215,106,0.35)";
    ctx.fill();
    ctx.strokeStyle = "#ffd76a"; ctx.lineWidth = 1.6; ctx.stroke();
  }
}

function drawScoreClock(ctx, plane) {
  hudPanel(ctx, VIEW.w - 238, 16, 220, 92);
  ctx.textAlign = "right";
  ctx.fillStyle = "#ffd98a";
  ctx.font = "800 25px 'Consolas', monospace";
  ctx.fillText("SCORE " + plane.score, VIEW.w - 38, 50);
  const t = Math.floor(plane.elapsed);
  ctx.fillStyle = "#eaf6ff";
  ctx.font = "700 20px 'Consolas', monospace";
  ctx.fillText("TIME " + Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"), VIEW.w - 38, 84);
}

// Vertical tape shared by airspeed (left) and altitude (right).
function drawTape(ctx, x, label, value, unit, step, colour) {
  const y = 196, h = 308, w = 104;
  hudPanel(ctx, x, y, w, h);
  ctx.save();
  ctx.beginPath(); ctx.rect(x + 4, y + 34, w - 8, h - 84); ctx.clip();
  ctx.textAlign = "center";
  const base = Math.round(value / step) * step;
  for (let v = base - step * 6; v <= base + step * 6; v += step) {
    if (v < 0) continue;
    const ty = y + h / 2 - (v - value) * (64 / step);
    ctx.strokeStyle = "rgba(220,240,255,0.8)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x + 12, ty); ctx.lineTo(x + 30, ty); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w - 30, ty); ctx.lineTo(x + w - 12, ty); ctx.stroke();
    ctx.fillStyle = "#eaf6ff";
    ctx.font = "700 16px 'Consolas', monospace";
    ctx.fillText(String(v), x + w / 2, ty + 6);
  }
  ctx.restore();
  ctx.fillStyle = colour;
  ctx.font = "800 16px 'Segoe UI', sans-serif"; ctx.textAlign = "center";
  ctx.fillText(label, x + w / 2, y + 24);
  // Big current-value box in the middle of the tape.
  ctx.fillStyle = "rgba(10,10,28,0.92)";
  roundRectPath(ctx, x + 6, y + h / 2 - 25, w - 12, 50, 8); ctx.fill();
  ctx.strokeStyle = colour; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 27px 'Consolas', monospace";
  ctx.fillText(String(Math.round(value)), x + w / 2, y + h / 2 + 4);
  ctx.fillStyle = colour;
  ctx.font = "700 14px 'Segoe UI', sans-serif";
  ctx.fillText(unit, x + w / 2, y + h / 2 + 20);
}

function drawSpeedTape(ctx, plane) {
  drawTape(ctx, 18, "AIRSPEED", plane.speed * 1.94, "knots", 20, "#8fd8ff");
}
function drawAltitudeTape(ctx, plane) {
  drawTape(ctx, VIEW.w - 122, "ALTITUDE", plane.y * 3.28, "feet", 200, "#ffd76a");
}

// Throttle, fuel and hull bars, bottom-left.
function drawEngineBars(ctx, plane) {
  const x = 18, y = VIEW.h - 148;
  hudPanel(ctx, x, y, 292, 130);
  drawBar(ctx, x + 18, y + 16, 256, "THROTTLE", plane.throttle, "#ffb84d",
          Math.round(plane.throttle * 100) + "%");
  drawBar(ctx, x + 18, y + 58, 256, "FUEL", plane.fuel / 100,
          plane.fuel < 18 ? "#ff5545" : "#57e389", Math.round(plane.fuel) + "%");
  drawBar(ctx, x + 18, y + 100, 256, "HULL", plane.hull / 100,
          plane.hull < 35 ? "#ff5545" : "#8fd8ff", Math.round(plane.hull) + "%");
}

function drawBar(ctx, x, y, w, label, frac, colour, readout) {
  ctx.textAlign = "left";
  ctx.fillStyle = "#eaf6ff";
  ctx.font = "800 15px 'Segoe UI', sans-serif";
  ctx.fillText(label, x, y + 4);
  ctx.textAlign = "right";
  ctx.fillStyle = colour;
  ctx.font = "800 16px 'Consolas', monospace";
  ctx.fillText(readout, x + w, y + 4);
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  roundRectPath(ctx, x, y + 10, w, 13, 6); ctx.fill();
  ctx.fillStyle = colour;
  if (frac > 0.01) { roundRectPath(ctx, x, y + 10, w * clamp(frac, 0, 1), 13, 6); ctx.fill(); }
}

// Chart of the archipelago: islands, rings, runway, own ship arrow.
function drawMinimap(ctx, plane) {
  const size = 196, x = VIEW.w - size - 18, y = VIEW.h - size - 18;
  hudPanel(ctx, x, y, size, size);
  const map = (wx, wz) => [
    x + size / 2 + (wx - plane.x) * 0.0105,
    y + size / 2 - (wz - plane.z) * 0.0105,
  ];
  ctx.save();
  ctx.beginPath(); roundRectPath(ctx, x + 4, y + 4, size - 8, size - 8, 10); ctx.clip();
  ctx.fillStyle = "rgba(24,58,102,0.85)"; ctx.fillRect(x, y, size, size);
  for (const isle of WORLD.islands) {
    const [ix, iy] = map(isle.x, isle.z);
    ctx.beginPath(); ctx.arc(ix, iy, Math.max(3, isle.r * 0.0105), 0, Math.PI * 2);
    ctx.fillStyle = isle.volcano ? "#7a4a63" : "#3f7d46"; ctx.fill();
    ctx.strokeStyle = "rgba(234,201,141,0.9)"; ctx.lineWidth = 1.4; ctx.stroke();
  }
  const [rx0, ry0] = map(WORLD.runway.x, WORLD.runway.z0);
  const [rx1, ry1] = map(WORLD.runway.x, WORLD.runway.z1);
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(rx0, ry0); ctx.lineTo(rx1, ry1); ctx.stroke();
  WORLD.rings.forEach((ring, i) => {
    const [gx, gy] = map(ring.x, ring.z);
    ctx.beginPath(); ctx.arc(gx, gy, i === plane.ringsDone ? 7 : 5, 0, Math.PI * 2);
    ctx.strokeStyle = i < plane.ringsDone ? "#57e389" : "#ffd76a";
    ctx.lineWidth = 2.4; ctx.stroke();
  });
  // Own aircraft arrow, rotated to heading (north up).
  ctx.translate(x + size / 2, y + size / 2);
  ctx.rotate(plane.heading);
  ctx.beginPath();
  ctx.moveTo(0, -13); ctx.lineTo(8, 10); ctx.lineTo(0, 5); ctx.lineTo(-8, 10);
  ctx.closePath();
  ctx.fillStyle = "#ffb84d"; ctx.fill();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#ffd98a"; ctx.textAlign = "left";
  ctx.font = "800 14px 'Segoe UI', sans-serif";
  ctx.fillText("N ↑  CHART", x + 12, y + 22);
}

// Diamond + distance over the next ring (or the runway once rings are done).
function drawTargetMarker(ctx, plane, now) {
  const target = plane.ringsDone < WORLD.rings.length
    ? WORLD.rings[plane.ringsDone]
    : { x: WORLD.runway.x, y: 40, z: WORLD.runway.z0 + 200 };
  const p = project(target.x, target.y, target.z);
  const dist = Math.round(distanceTo(plane, target));
  const label = plane.ringsDone < WORLD.rings.length
    ? "RING " + (plane.ringsDone + 1) + " · " + dist + " m"
    : "RUNWAY 09 · " + dist + " m";
  let mx, my;
  if (p && p.x > 60 && p.x < VIEW.w - 60 && p.y > 90 && p.y < VIEW.h - 60) {
    mx = p.x; my = p.y - Math.max(46, (target.r || 60) * p.s + 26);
  } else {
    // Off-screen: clamp to the edge with a direction arrow.
    const bearing = Math.atan2(target.x - plane.x, target.z - plane.z);
    const rel = wrapAngle(bearing - plane.heading);
    mx = clamp(VIEW.cx + Math.sin(rel) * 520, 170, VIEW.w - 170);
    my = clamp(VIEW.cy - Math.cos(rel) * 210, 120, VIEW.h - 120);
  }
  const s = 15 + Math.sin(now * 4) * 2.5;
  ctx.save();
  ctx.strokeStyle = "#ffd76a"; ctx.lineWidth = 3;
  ctx.shadowColor = "#ffb84d"; ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(mx, my - s); ctx.lineTo(mx + s, my); ctx.lineTo(mx, my + s); ctx.lineTo(mx - s, my);
  ctx.closePath(); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "rgba(16,14,38,0.75)";
  const tw = ctx.measureText(label).width + 90;
  roundRectPath(ctx, mx - tw / 2, my - s - 40, tw, 30, 8); ctx.fill();
  ctx.fillStyle = "#ffe9a8"; ctx.textAlign = "center";
  ctx.font = "800 17px 'Segoe UI', sans-serif";
  ctx.fillText("◎ " + label, mx, my - s - 19);
  ctx.restore();
}

// Centre flight-path marker with pitch ladder ticks.
function drawFlightPathMarker(ctx, plane) {
  const cx = VIEW.cx, cy = VIEW.cy - 26;
  ctx.save();
  ctx.strokeStyle = "rgba(140,255,190,0.95)"; ctx.lineWidth = 3; ctx.lineCap = "round";
  ctx.shadowColor = "rgba(60,255,150,0.8)"; ctx.shadowBlur = 8;
  ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 46, cy); ctx.lineTo(cx - 17, cy);
  ctx.moveTo(cx + 17, cy); ctx.lineTo(cx + 46, cy);
  ctx.moveTo(cx, cy - 30); ctx.lineTo(cx, cy - 17);
  ctx.stroke();
  ctx.restore();
}

function drawWarningBanner(ctx, text, now) {
  if (Math.sin(now * 6) < -0.55) return; // flashing
  ctx.save();
  ctx.font = "800 26px 'Segoe UI', sans-serif";
  const w = ctx.measureText(text).width + 56;
  ctx.fillStyle = "rgba(150,18,18,0.88)";
  roundRectPath(ctx, VIEW.cx - w / 2, 128, w, 48, 10); ctx.fill();
  ctx.strokeStyle = "#ffd76a"; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
  ctx.fillText("⚠ " + text, VIEW.cx, 161);
  ctx.restore();
}

function drawCentreMessage(ctx, text) {
  ctx.save();
  ctx.font = "800 30px 'Segoe UI', sans-serif";
  const w = ctx.measureText(text).width + 64;
  ctx.fillStyle = "rgba(16,14,38,0.78)";
  roundRectPath(ctx, VIEW.cx - w / 2, 112, w, 54, 12); ctx.fill();
  ctx.strokeStyle = "#ffd76a"; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.fillStyle = "#ffe9a8"; ctx.textAlign = "center";
  ctx.fillText(text, VIEW.cx, 148);
  ctx.restore();
}
