// Canvas rendering: starfield, star, planets, stations, ship, scan pulse.
import { SHIP } from "./config.js";

export function drawSector(ctx, world, ship, camera, time, scanPulse) {
  ctx.save();
  ctx.scale(camera.zoom || 1, camera.zoom || 1);
  ctx.translate(-camera.x, -camera.y);
  ctx.fillStyle = "#04060f";
  ctx.fillRect(camera.x, camera.y, ctx.canvas.width / (camera.zoom || 1), ctx.canvas.height / (camera.zoom || 1));
  drawNebulae(ctx, world);
  drawStars(ctx, world, time);
  drawStar(ctx, world.star, time);
  drawOrbitRings(ctx, world);
  for (const planet of world.planets) drawPlanet(ctx, planet, time);
  for (const station of world.stations) drawStation(ctx, station, time);
  for (const site of world.anomalies) drawAnomaly(ctx, site, time);
  drawAsteroids(ctx, world, time);
  if (scanPulse) drawScanPulse(ctx, scanPulse, time);
  drawShip(ctx, ship, time);
  ctx.restore();
}

function drawNebulae(ctx, world) {
  for (const blob of world.nebulae) {
    const g = ctx.createRadialGradient(blob.x, blob.y, 0, blob.x, blob.y, blob.radius);
    g.addColorStop(0, `hsla(${blob.hue}, 70%, 45%, ${blob.alpha})`);
    g.addColorStop(1, "hsla(0, 0%, 0%, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(blob.x, blob.y, blob.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStars(ctx, world, time) {
  for (const star of world.stars) {
    const tw = 0.55 + 0.45 * Math.sin(time * 1.4 + star.twinkle);
    ctx.globalAlpha = tw;
    ctx.fillStyle = star.tint;
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }
  ctx.globalAlpha = 1;
}

function drawStar(ctx, star, time) {
  const pulse = 1 + 0.02 * Math.sin(time * 0.8);
  const g = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, star.radius * 3.2);
  g.addColorStop(0, "rgba(255, 214, 120, 0.85)");
  g.addColorStop(0.35, "rgba(255, 150, 60, 0.28)");
  g.addColorStop(1, "rgba(255, 120, 40, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(star.x, star.y, star.radius * 3.2, 0, Math.PI * 2);
  ctx.fill();
  const core = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, star.radius * pulse);
  core.addColorStop(0, "#fff7d6");
  core.addColorStop(0.6, "#ffb347");
  core.addColorStop(1, "#e86a1c");
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(star.x, star.y, star.radius * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff3c4";
  ctx.font = "bold 22px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("SOLACE", star.x, star.y + star.radius + 34);
}

function drawOrbitRings(ctx, world) {
  ctx.strokeStyle = "rgba(160, 190, 255, 0.16)";
  ctx.setLineDash([6, 10]);
  ctx.lineWidth = 1.5;
  for (const planet of world.planets) {
    ctx.beginPath();
    ctx.arc(world.star.x, world.star.y, Math.hypot(planet.x - world.star.x, planet.y - world.star.y), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

export function drawPlanet(ctx, planet, time) {
  const g = ctx.createRadialGradient(
    planet.x - planet.radius * 0.35, planet.y - planet.radius * 0.35, planet.radius * 0.1,
    planet.x, planet.y, planet.radius
  );
  g.addColorStop(0, planet.color);
  g.addColorStop(1, planet.colorDark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, planet.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.25)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(planet.x - planet.radius * 0.3 + i * 18, planet.y + planet.radius * (0.1 + i * 0.22), planet.radius * 0.42, planet.radius * 0.14, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  if (planet.id === "nyxara" || planet.id === "caldor") {
    ctx.strokeStyle = "rgba(230, 210, 255, 0.55)";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(planet.x, planet.y, planet.radius * 1.55, planet.radius * 0.42, -0.35, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (planet.charted) {
    ctx.strokeStyle = "#8fe388";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(planet.x, planet.y, planet.radius + 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    ctx.strokeStyle = "rgba(255, 220, 120, 0.7)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 8]);
    ctx.beginPath();
    ctx.arc(planet.x, planet.y, planet.radius + SHIP.scanRange * 0.55, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 20px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(planet.name.toUpperCase(), planet.x, planet.y - planet.radius - 16);
  ctx.font = "15px system-ui, sans-serif";
  ctx.fillStyle = planet.charted ? "#8fe388" : "#ffd97a";
  ctx.fillText(planet.charted ? `CHARTED · ${planet.resourceLabel}` : `${planet.kind} · SCAN ME`, planet.x, planet.y - planet.radius + 4 + planet.radius * 2 + 22);
}

function drawStation(ctx, station, time) {
  ctx.save();
  ctx.translate(station.x, station.y);
  ctx.rotate(time * 0.25);
  ctx.strokeStyle = "#9fd8ff";
  ctx.lineWidth = 3;
  ctx.strokeRect(-station.radius, -10, station.radius * 2, 20);
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fillStyle = "#d6ecff";
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#9fd8ff";
  ctx.font = "bold 17px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(station.name.toUpperCase(), station.x, station.y - station.radius - 12);
}

function drawAnomaly(ctx, site, time) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 2.2);
  ctx.strokeStyle = site.found ? "rgba(143, 227, 136, 0.9)" : `rgba(255, 120, 220, ${0.45 + pulse * 0.4})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(site.x, site.y, site.radius + 8 + pulse * 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = site.found ? "#8fe388" : "#ff78dc";
  ctx.beginPath();
  ctx.arc(site.x, site.y, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = "bold 16px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(site.found ? "✓ RELIC SECURED" : `◆ ${site.name.toUpperCase()}`, site.x, site.y - site.radius - 16);
}

function drawAsteroids(ctx, world, time) {
  ctx.fillStyle = "#8a7f74";
  for (const rock of world.asteroids) {
    ctx.save();
    ctx.translate(rock.x, rock.y);
    ctx.rotate(rock.angle + time * rock.spin * 0.1);
    ctx.beginPath();
    rock.shape.forEach((pt, i) => {
      const px = Math.cos(pt.angle) * rock.radius * pt.r;
      const py = Math.sin(pt.angle) * rock.radius * pt.r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.stroke();
    ctx.restore();
  }
}

function drawScanPulse(ctx, pulse, time) {
  const age = time - pulse.startedAt;
  const radius = 30 + age * 260;
  const alpha = Math.max(0, 0.8 - age * 0.7);
  ctx.strokeStyle = `rgba(120, 220, 255, ${alpha})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(pulse.x, pulse.y, radius, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawShip(ctx, ship, time) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    const flame = 16 + Math.random() * 12;
    const g = ctx.createLinearGradient(-14, 0, -14 - flame, 0);
    g.addColorStop(0, "#ffe27a");
    g.addColorStop(1, "rgba(255, 90, 20, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-12, -6);
    ctx.lineTo(-14 - flame, 0);
    ctx.lineTo(-12, 6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#e8eef7";
  ctx.strokeStyle = "#7fa8d6";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-12, -11);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-12, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#2e8fd6";
  ctx.beginPath();
  ctx.arc(6, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(ship.x, ship.y, 26, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawMinimap(canvas, world, ship, camera) {
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const sx = w / world.width;
  const sy = h / world.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "rgba(4, 8, 20, 0.85)";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#ffb347";
  ctx.beginPath();
  ctx.arc(world.star.x * sx, world.star.y * sy, 5, 0, Math.PI * 2);
  ctx.fill();
  for (const planet of world.planets) {
    ctx.fillStyle = planet.charted ? "#8fe388" : planet.color;
    ctx.beginPath();
    ctx.arc(planet.x * sx, planet.y * sy, planet.charted ? 5 : 4, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const site of world.anomalies) {
    ctx.fillStyle = site.found ? "#8fe388" : "#ff78dc";
    ctx.fillRect(site.x * sx - 3, site.y * sy - 3, 6, 6);
  }
  for (const station of world.stations) {
    ctx.strokeStyle = "#9fd8ff";
    ctx.strokeRect(station.x * sx - 4, station.y * sy - 4, 8, 8);
  }
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.strokeRect(camera.x * sx, camera.y * sy, (canvas.width / camera.zoom) * sx, (canvas.height / camera.zoom) * sy);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(ship.x * sx, ship.y * sy, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(ship.x * sx, ship.y * sy, 7, 0, Math.PI * 2);
  ctx.stroke();
}
