// Discovery log: scans, charting planets, finding relics.
import { RESOURCES } from "./config.js";

export function createLog() {
  return { entries: [], count: 0 };
}

export function logDiscovery(log, sol, text, kind) {
  const entry = { sol, text, kind: kind || "scan", at: Date.now() };
  log.entries.unshift(entry);
  log.entries = log.entries.slice(0, 8);
  log.count += 1;
  return entry;
}

export function scanPlanet(log, cargo, planet, sol) {
  if (planet.charted) return null;
  planet.charted = true;
  const gained = planet.yieldPerScan;
  cargo[planet.resource] = (cargo[planet.resource] || 0) + gained;
  cargo.data = (cargo.data || 0) + 2;
  const res = RESOURCES[planet.resource];
  logDiscovery(log, sol, `Charted ${planet.name} — ${planet.kind}. +${gained} ${res.label}, +2 Survey Data. ${planet.blurb}`, "planet");
  return gained;
}

export function scanAnomaly(log, cargo, site, sol) {
  if (site.found) return null;
  site.found = true;
  cargo.relics.push(site.relic);
  cargo.data = (cargo.data || 0) + 4;
  logDiscovery(log, sol, `RELIC FOUND at ${site.name}: ${site.relic}. +4 Survey Data. ${site.blurb}`, "relic");
  return site.relic;
}

export function chartedCount(world) {
  return world.planets.filter((p) => p.charted).length;
}

export function missionComplete(world, cargo) {
  return chartedCount(world) >= 7 && cargo.relics.length >= 3;
}
