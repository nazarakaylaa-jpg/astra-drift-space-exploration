// World generation: planets, stations, relic sites and asteroid belts.
import { PLANETS, STATIONS, ANOMALIES, ASTEROID_BELTS, WORLD_WIDTH, WORLD_HEIGHT, STAR } from "./config.js";
import { mulberry32, buildStarfield, buildNebulae, pickAsteroidShape } from "./random.js";

export function buildWorld() {
  const rand = mulberry32(20261204);
  const asteroids = [];
  for (const belt of ASTEROID_BELTS) {
    for (let i = 0; i < belt.count; i++) {
      const angle = rand() * Math.PI * 2;
      const dist = belt.inner + rand() * (belt.outer - belt.inner);
      asteroids.push({
        x: belt.cx + Math.cos(angle) * dist,
        y: belt.cy + Math.sin(angle) * dist,
        radius: 7 + rand() * 16,
        spin: (rand() - 0.5) * 0.6,
        angle: rand() * Math.PI * 2,
        shape: pickAsteroidShape(rand),
        drift: rand() * Math.PI * 2,
      });
    }
  }
  return {
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    star: STAR,
    planets: PLANETS.map((p) => ({ ...p, charted: false, mined: 0 })),
    stations: STATIONS.map((s) => ({ ...s })),
    anomalies: ANOMALIES.map((a) => ({ ...a, found: false })),
    asteroids,
    stars: buildStarfield(520, WORLD_WIDTH, WORLD_HEIGHT, 42),
    nebulae: buildNebulae(7, WORLD_WIDTH, WORLD_HEIGHT, 99),
  };
}

export function nearestPlanet(world, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const planet of world.planets) {
    const d = Math.hypot(planet.x - x, planet.y - y) - planet.radius;
    if (d < bestDist) {
      bestDist = d;
      best = planet;
    }
  }
  return { planet: best, surfaceDist: bestDist };
}

export function nearestAnomaly(world, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const site of world.anomalies) {
    const d = Math.hypot(site.x - x, site.y - y) - site.radius;
    if (d < bestDist) {
      bestDist = d;
      best = site;
    }
  }
  return { site: best, surfaceDist: bestDist };
}

export function nearestStation(world, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const station of world.stations) {
    const d = Math.hypot(station.x - x, station.y - y) - station.radius;
    if (d < bestDist) {
      bestDist = d;
      best = station;
    }
  }
  return { station: best, surfaceDist: bestDist };
}
