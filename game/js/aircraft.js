// aircraft.js — the Emberwing mail plane: chase view and lit cockpit.
"use strict";

// Rear three-quarter chase view: big, built-looking, navigation lights lit.
function drawChaseAircraft(ctx, plane, now) {
  const cx = VIEW.cx;
  const cy = VIEW.h * 0.665 - plane.pitch * 130;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(plane.roll * 0.58);
  const bob = Math.sin(now * 2.1) * 3;
  ctx.translate(0, bob);
  drawPropellerBlur(ctx, plane, now);
  drawMainWing(ctx, plane);
  drawTailplane(ctx);
  drawFuselage(ctx);
  drawCanopyGlow(ctx);
  drawNavigationLights(ctx, now);
  ctx.restore();
}

// Translucent propeller disc at the nose, with two blade ghosts.
function drawPropellerBlur(ctx, plane, now) {
  const spin = 0.25 + plane.throttle * 0.75;
  ctx.save();
  ctx.translate(0, -118);
  ctx.beginPath(); ctx.ellipse(0, 0, 118, 30, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(240,240,255," + (0.10 + spin * 0.10) + ")"; ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.rotate(Math.sin(now * 40) * 0.06);
  ctx.fillStyle = "rgba(60,44,40,0.55)";
  ctx.beginPath(); ctx.ellipse(-58, 0, 58, 7, -0.05, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(58, 0, 58, 7, 0.05, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Swept main wing with cream tips, aileron lines and roundels.
function drawMainWing(ctx, plane) {
  const flex = Math.sin(plane.roll) * 10;
  for (const side of [-1, 1]) {
    const grad = ctx.createLinearGradient(0, -30, side * 300, 30);
    grad.addColorStop(0, "#e8641f"); grad.addColorStop(0.75, "#c94a17"); grad.addColorStop(1, "#8f2f10");
    ctx.beginPath();
    ctx.moveTo(side * 26, -34);
    ctx.lineTo(side * 292, 6 + flex * side);
    ctx.lineTo(side * 306, 30 + flex * side);
    ctx.lineTo(side * 300, 52 + flex * side);
    ctx.lineTo(side * 30, 44);
    ctx.closePath();
    ctx.fillStyle = grad; ctx.fill();
    ctx.strokeStyle = "rgba(70,24,8,0.65)"; ctx.lineWidth = 2.5; ctx.stroke();
    // Cream wingtip band and aileron hinge line.
    ctx.beginPath();
    ctx.moveTo(side * 252, 0 + flex * side * 0.85); ctx.lineTo(side * 292, 6 + flex * side);
    ctx.lineTo(side * 306, 30 + flex * side); ctx.lineTo(side * 300, 52 + flex * side);
    ctx.lineTo(side * 256, 46 + flex * side * 0.85);
    ctx.closePath(); ctx.fillStyle = "#f6ead2"; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(side * 120, 30); ctx.lineTo(side * 296, 44 + flex * side);
    ctx.strokeStyle = "rgba(70,24,8,0.5)"; ctx.lineWidth = 2; ctx.stroke();
    // Courier roundel: gold ring, teal centre.
    const rx = side * 185, ry = 22 + flex * side * 0.6;
    ctx.beginPath(); ctx.ellipse(rx, ry, 30, 13, side * 0.1, 0, Math.PI * 2);
    ctx.fillStyle = "#ffd76a"; ctx.fill();
    ctx.beginPath(); ctx.ellipse(rx, ry, 19, 8, side * 0.1, 0, Math.PI * 2);
    ctx.fillStyle = "#177e7a"; ctx.fill();
  }
}

function drawTailplane(ctx) {
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 14, 108);
    ctx.lineTo(side * 128, 138);
    ctx.lineTo(side * 132, 158);
    ctx.lineTo(side * 16, 142);
    ctx.closePath();
    ctx.fillStyle = "#c94a17"; ctx.fill();
    ctx.strokeStyle = "rgba(70,24,8,0.6)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(side * 96, 128); ctx.lineTo(side * 128, 138); ctx.lineTo(side * 132, 158); ctx.lineTo(side * 98, 150);
    ctx.closePath(); ctx.fillStyle = "#f6ead2"; ctx.fill();
  }
  // Vertical fin with a gold cheatline, rising behind the fuselage.
  ctx.beginPath();
  ctx.moveTo(-7, 66); ctx.lineTo(0, -6); ctx.lineTo(10, 60); ctx.lineTo(8, 128); ctx.lineTo(-8, 128);
  ctx.closePath();
  const grad = ctx.createLinearGradient(-10, 0, 12, 0);
  grad.addColorStop(0, "#a83c12"); grad.addColorStop(0.55, "#e8641f"); grad.addColorStop(1, "#8f2f10");
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = "rgba(70,24,8,0.6)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-4, 34); ctx.lineTo(7, 32); ctx.lineTo(8, 52); ctx.lineTo(-5, 54);
  ctx.closePath(); ctx.fillStyle = "#ffd76a"; ctx.fill();
}

// Tapered fuselage from nose (top) to tail (bottom), shaded round.
function drawFuselage(ctx) {
  const grad = ctx.createLinearGradient(-52, 0, 52, 0);
  grad.addColorStop(0, "#8f2f10"); grad.addColorStop(0.32, "#e8641f");
  grad.addColorStop(0.52, "#ffb066"); grad.addColorStop(0.72, "#e8641f"); grad.addColorStop(1, "#7c280c");
  ctx.beginPath();
  ctx.moveTo(0, -132);
  ctx.bezierCurveTo(30, -126, 46, -88, 50, -34);
  ctx.bezierCurveTo(52, 28, 40, 96, 20, 140);
  ctx.bezierCurveTo(12, 156, -12, 156, -20, 140);
  ctx.bezierCurveTo(-40, 96, -52, 28, -50, -34);
  ctx.bezierCurveTo(-46, -88, -30, -126, 0, -132);
  ctx.closePath();
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = "rgba(70,24,8,0.7)"; ctx.lineWidth = 2.5; ctx.stroke();
  // Cream cheatline and engine cowling vents.
  ctx.beginPath();
  ctx.moveTo(-49, 6); ctx.bezierCurveTo(-20, 16, 20, 16, 49, 6);
  ctx.lineTo(47, 26); ctx.bezierCurveTo(18, 35, -18, 35, -47, 26);
  ctx.closePath(); ctx.fillStyle = "#f6ead2"; ctx.fill();
  ctx.fillStyle = "rgba(60,26,10,0.75)";
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(-34, -104 + i * 12, 15, 5);
    ctx.fillRect(19, -104 + i * 12, 15, 5);
  }
  // Spinner hub.
  ctx.beginPath(); ctx.arc(0, -124, 13, 0, Math.PI * 2);
  ctx.fillStyle = "#f6ead2"; ctx.fill();
  ctx.strokeStyle = "rgba(70,24,8,0.6)"; ctx.stroke();
}

// Warm lit canopy: the pilot's instruments glow through the glass.
function drawCanopyGlow(ctx) {
  const grad = ctx.createLinearGradient(0, -96, 0, -18);
  grad.addColorStop(0, "#ffe9a8"); grad.addColorStop(0.45, "#7fd4d8"); grad.addColorStop(1, "#1d5f78");
  ctx.beginPath();
  ctx.moveTo(0, -98);
  ctx.bezierCurveTo(27, -92, 36, -58, 34, -26);
  ctx.bezierCurveTo(20, -12, -20, -12, -34, -26);
  ctx.bezierCurveTo(-36, -58, -27, -92, 0, -98);
  ctx.closePath();
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = "rgba(40,30,40,0.85)"; ctx.lineWidth = 3.5; ctx.stroke();
  // Pilot silhouette and a dashboard glow strip.
  ctx.beginPath(); ctx.arc(0, -52, 13, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(38,26,34,0.9)"; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -30, 19, 12, 0, Math.PI, Math.PI * 2);
  ctx.fillStyle = "rgba(38,26,34,0.9)"; ctx.fill();
  ctx.fillStyle = "rgba(255,205,90,0.95)";
  ctx.fillRect(-22, -24, 44, 5);
  // Glass highlight.
  ctx.beginPath(); ctx.ellipse(-13, -72, 7, 20, 0.35, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.fill();
}

// Red port, green starboard, white tail strobe.
function drawNavigationLights(ctx, now) {
  const lights = [
    { x: -304, y: 34, colour: "#ff3b30" },
    { x: 304, y: 34, colour: "#2eff7a" },
    { x: 0, y: 150, colour: "#ffffff" },
  ];
  for (const light of lights) {
    const strobe = light.colour === "#ffffff" ? (Math.sin(now * 6) > 0.55 ? 1 : 0.25) : 1;
    ctx.save();
    ctx.globalAlpha = strobe;
    ctx.shadowColor = light.colour; ctx.shadowBlur = 26;
    ctx.fillStyle = light.colour;
    ctx.beginPath(); ctx.arc(light.x, light.y, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

// ---- cockpit ---------------------------------------------------------------

// Full dashboard: six lit gauges, throttle quadrant, warning lamps, nose.
function drawCockpit(ctx, plane, now) {
  const { w, h } = VIEW;
  // Nose and propeller blur ahead of the windscreen.
  ctx.save();
  ctx.translate(w / 2, h * 0.465);
  ctx.beginPath(); ctx.ellipse(0, 26, 210, 52, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(240,240,255,0.13)"; ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.3)"; ctx.lineWidth = 2; ctx.stroke();
  const nose = ctx.createLinearGradient(-90, 0, 90, 0);
  nose.addColorStop(0, "#8f2f10"); nose.addColorStop(0.5, "#f07c2e"); nose.addColorStop(1, "#7c280c");
  ctx.beginPath();
  ctx.moveTo(-86, 150); ctx.bezierCurveTo(-70, 60, -34, 34, 0, 32);
  ctx.bezierCurveTo(34, 34, 70, 60, 86, 150);
  ctx.closePath(); ctx.fillStyle = nose; ctx.fill();
  ctx.restore();

  // Glareshield and instrument panel.
  const panelY = h * 0.585;
  const panel = ctx.createLinearGradient(0, panelY, 0, h);
  panel.addColorStop(0, "#3a3049"); panel.addColorStop(0.12, "#241d33"); panel.addColorStop(1, "#14101f");
  ctx.beginPath();
  ctx.moveTo(0, h); ctx.lineTo(0, panelY + 46);
  ctx.quadraticCurveTo(w / 2, panelY - 58, w, panelY + 46);
  ctx.lineTo(w, h); ctx.closePath();
  ctx.fillStyle = panel; ctx.fill();
  ctx.strokeStyle = "rgba(255,196,110,0.5)"; ctx.lineWidth = 2.5; ctx.stroke();
  // Windscreen pillars.
  ctx.fillStyle = "#1d1729";
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(64, 0); ctx.lineTo(150, panelY + 30); ctx.lineTo(0, panelY + 60); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(w, 0); ctx.lineTo(w - 64, 0); ctx.lineTo(w - 150, panelY + 30); ctx.lineTo(w, panelY + 60); ctx.closePath(); ctx.fill();

  const gy = panelY + 152;
  drawGauge(ctx, 238, gy, 64, "AIRSPEED", "kt", plane.speed * 1.94 / 2.6, -2.35, 2.35, Math.round(plane.speed * 1.94));
  drawAttitudeGauge(ctx, 424, gy, 68, plane);
  drawGauge(ctx, 610, gy, 64, "ALTITUDE", "ft", (plane.y % 1000) / 1000, -Math.PI / 2, Math.PI * 1.5, Math.round(plane.y * 3.28));
  drawGauge(ctx, 796, gy, 64, "HEADING", "deg", headingDegrees(plane) / 360, -Math.PI / 2, Math.PI * 1.5, Math.round(headingDegrees(plane)));
  drawGauge(ctx, 962, gy, 56, "VERT SPD", "fpm", clamp(plane.verticalSpeed / 26, -1, 1) * 0.5 + 0.5, -2.35, 2.35, Math.round(plane.verticalSpeed * 197));
  drawGauge(ctx, 1096, gy, 56, "FUEL", "%", plane.fuel / 100, -2.35, 2.35, Math.round(plane.fuel));
  drawThrottleQuadrant(ctx, 120, gy + 6, plane);
  drawWarningLamps(ctx, plane, now);
  // Panel placard.
  ctx.fillStyle = "#ffd98a";
  ctx.font = "800 21px 'Segoe UI', sans-serif"; ctx.textAlign = "center";
  ctx.fillText("EMBERWING  ·  MAIL PLANE No.7", w / 2, panelY + 34);
}

// One round backlit gauge with ticks, needle and digital readout.
function drawGauge(ctx, x, y, r, label, unit, frac, a0, a1, readout) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r + 7, 0, Math.PI * 2);
  ctx.fillStyle = "#0d0a16"; ctx.fill();
  ctx.strokeStyle = "#8a7a5c"; ctx.lineWidth = 3; ctx.stroke();
  const face = ctx.createRadialGradient(x, y - r * 0.3, r * 0.1, x, y, r);
  face.addColorStop(0, "#2e3d55"); face.addColorStop(1, "#101827");
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = face; ctx.fill();
  ctx.strokeStyle = "rgba(190,225,255,0.9)"; ctx.fillStyle = "rgba(220,240,255,0.95)";
  for (let i = 0; i <= 10; i++) {
    const a = a0 + (a1 - a0) * i / 10;
    const inner = i % 5 === 0 ? r * 0.72 : r * 0.82;
    ctx.lineWidth = i % 5 === 0 ? 3.4 : 1.8;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * inner, y + Math.sin(a) * inner);
    ctx.lineTo(x + Math.cos(a) * r * 0.94, y + Math.sin(a) * r * 0.94);
    ctx.stroke();
  }
  const na = a0 + (a1 - a0) * clamp(frac, 0, 1);
  ctx.strokeStyle = "#ffb84d"; ctx.lineWidth = 4.5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - Math.cos(na) * r * 0.18, y - Math.sin(na) * r * 0.18);
  ctx.lineTo(x + Math.cos(na) * r * 0.8, y + Math.sin(na) * r * 0.8); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fillStyle = "#ffd98a"; ctx.fill();
  ctx.fillStyle = "#cfe6ff"; ctx.textAlign = "center";
  ctx.font = "800 " + Math.round(r * 0.24) + "px 'Segoe UI', sans-serif";
  ctx.fillText(label, x, y + r * 0.52);
  ctx.fillStyle = "#8fd8ff";
  ctx.font = "700 " + Math.round(r * 0.26) + "px 'Consolas', monospace";
  ctx.fillText(readout + " " + unit, x, y + r * 0.8);
  ctx.restore();
}

// Artificial horizon: sky/ground ball that rolls and pitches with the plane.
function drawAttitudeGauge(ctx, x, y, r, plane) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r + 7, 0, Math.PI * 2);
  ctx.fillStyle = "#0d0a16"; ctx.fill();
  ctx.strokeStyle = "#8a7a5c"; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  ctx.translate(x, y);
  ctx.rotate(-plane.roll);
  const pitchPx = clamp(plane.pitch, -0.5, 0.5) * r * 1.5;
  ctx.fillStyle = "#3d7dc4"; ctx.fillRect(-r * 1.4, -r * 1.4 + pitchPx, r * 2.8, r * 1.4);
  ctx.fillStyle = "#8a5a33"; ctx.fillRect(-r * 1.4, pitchPx, r * 2.8, r * 1.4);
  ctx.fillStyle = "#ffffff"; ctx.fillRect(-r * 1.4, pitchPx - 2, r * 2.8, 4);
  ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 2.4;
  for (const d of [-0.45, -0.22, 0.22, 0.45]) {
    ctx.beginPath(); ctx.moveTo(-r * 0.34, pitchPx + d * r); ctx.lineTo(r * 0.34, pitchPx + d * r); ctx.stroke();
  }
  ctx.restore();
  // Fixed aircraft symbol over the ball.
  ctx.save();
  ctx.strokeStyle = "#ffd76a"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - r * 0.62, y); ctx.lineTo(x - r * 0.2, y); ctx.lineTo(x - r * 0.2, y + r * 0.14);
  ctx.moveTo(x + r * 0.62, y); ctx.lineTo(x + r * 0.2, y); ctx.lineTo(x + r * 0.2, y + r * 0.14);
  ctx.stroke();
  ctx.fillStyle = "#ffd76a";
  ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#cfe6ff"; ctx.textAlign = "center";
  ctx.font = "800 " + Math.round(r * 0.24) + "px 'Segoe UI', sans-serif";
  ctx.fillText("ATTITUDE", x, y + r * 0.78);
  ctx.restore();
}

function drawThrottleQuadrant(ctx, x, y, plane) {
  ctx.save();
  ctx.fillStyle = "#171126";
  roundRectPath(ctx, x - 34, y - 86, 68, 172, 12); ctx.fill();
  ctx.strokeStyle = "#8a7a5c"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.strokeStyle = "#cfe6ff"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y - 62); ctx.lineTo(x, y + 62); ctx.stroke();
  const leverY = y + 62 - plane.throttle * 124;
  ctx.strokeStyle = "#ffd98a"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y + 66); ctx.lineTo(x, leverY); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, leverY, 17, 0, Math.PI * 2);
  ctx.fillStyle = "#e8641f"; ctx.fill();
  ctx.strokeStyle = "#f6ead2"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#cfe6ff"; ctx.textAlign = "center";
  ctx.font = "800 16px 'Segoe UI', sans-serif";
  ctx.fillText("THR", x, y - 96);
  ctx.fillStyle = "#8fd8ff"; ctx.font = "700 17px 'Consolas', monospace";
  ctx.fillText(Math.round(plane.throttle * 100) + "%", x, y + 108);
  ctx.restore();
}

function drawWarningLamps(ctx, plane, now) {
  const lamps = [
    { label: "STALL", on: plane.speed < STALL_SPEED, colour: "#ff3b30" },
    { label: "FUEL", on: plane.fuel < 18, colour: "#ffb84d" },
    { label: "HULL", on: plane.hull < 35, colour: "#ff3b30" },
    { label: "RING", on: plane.ringsDone < WORLD.rings.length, colour: "#57e389" },
  ];
  lamps.forEach((lamp, i) => {
    const x = VIEW.w / 2 - 165 + i * 110, y = VIEW.h * 0.585 + 56;
    const lit = lamp.on && (lamp.colour !== "#ff3b30" || Math.sin(now * 7) > -0.2);
    ctx.save();
    ctx.globalAlpha = lit ? 1 : 0.28;
    if (lit) { ctx.shadowColor = lamp.colour; ctx.shadowBlur = 18; }
    ctx.fillStyle = lamp.colour;
    roundRectPath(ctx, x - 44, y - 15, 88, 30, 7); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#1a1024"; ctx.textAlign = "center";
    ctx.font = "800 16px 'Segoe UI', sans-serif";
    ctx.fillText(lamp.label, x, y + 6);
    ctx.restore();
  });
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
