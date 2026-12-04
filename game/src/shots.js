// Screenshot staging: deterministic mid-game states, rendered by the game's own code.
// ?shot=1 is the cover: a wide sector view with the ship, planets, resources and log all visible.
import { chartedCount } from "./discovery.js";

export function shotNumber() {
  const params = new URLSearchParams(window.location.search);
  const n = parseInt(params.get("shot") || "0", 10);
  return Number.isFinite(n) ? n : 0;
}

export function applyShotPreset(game, n) {
  const { world, ship, cargo, log } = game;
  if (n === 1) {
    game.cameraZoom = 0.5;
    ship.x = 1480; ship.y = 1180; ship.vx = 24; ship.vy = -12; ship.angle = -0.6; ship.thrusting = true;
    ship.fuel = 78; ship.hull = 92;
    cargo.ferrite = 42; cargo.helium = 18; cargo.xeno = 7; cargo.data = 5; cargo.credits = 350;
    world.planets[0].charted = true;
    world.planets[1].charted = true;
    world.planets[2].charted = true;
    world.planets[5].charted = true;
    world.anomalies[0].found = true;
    cargo.relics.push("Ark Star-Chart");
    game.sol = 4;
    game.score = 1240;
    log.entries.length = 0;
    log.entries.push(
      { sol: 4, text: "RELIC FOUND at Derelict Ark: Ark Star-Chart. +4 Survey Data. A silent colony ship, adrift for a century.", kind: "relic" },
      { sol: 4, text: "Charted Nyxara — Gas Giant. +16 Helium-3, +2 Survey Data. Storm bands wider than moons.", kind: "planet" },
      { sol: 3, text: "Charted Mirelle — Ocean World. +12 Helium-3, +2 Survey Data. One endless sea, deep and cold.", kind: "planet" },
      { sol: 2, text: "Charted Korrath — Volcanic World. +18 Ferrite, +2 Survey Data. Lava rivers, rich in heavy ore.", kind: "planet" },
      { sol: 1, text: "Launched from Wayfarer Station. Fuel 100, hull 100. Chart all 7 planets, find 3 relics.", kind: "scan" },
    );
    log.count = 5;
    game.started = true;
    game.scanPulse = { x: ship.x, y: ship.y, startedAt: game.time - 0.4 };
  }
  if (n === 2) {
    game.cameraZoom = 0.85;
    ship.x = 2320; ship.y = 950; ship.vx = 30; ship.vy = 8; ship.angle = 0.4; ship.thrusting = true;
    ship.fuel = 61; ship.hull = 88;
    cargo.ferrite = 58; cargo.helium = 12; cargo.xeno = 3; cargo.data = 4; cargo.credits = 210;
    world.planets[1].charted = true;
    world.planets[0].charted = true;
    game.sol = 3;
    game.score = 860;
    log.entries.length = 0;
    log.entries.push(
      { sol: 3, text: "Mining Korrath orbit… Ferrite veins rich here. Hold position to extract.", kind: "scan" },
      { sol: 2, text: "Charted Korrath — Volcanic World. +18 Ferrite, +2 Survey Data.", kind: "planet" },
      { sol: 1, text: "Launched from Wayfarer Station. Fuel 100, hull 100.", kind: "scan" },
    );
    log.count = 3;
    game.started = true;
    game.mining = world.planets[1];
  }
  if (n === 3) {
    game.cameraZoom = 0.9;
    ship.x = 1240; ship.y = 2060; ship.vx = -14; ship.vy = 6; ship.angle = 2.6; ship.thrusting = true;
    ship.fuel = 54; ship.hull = 96;
    cargo.ferrite = 30; cargo.helium = 22; cargo.xeno = 11; cargo.data = 9; cargo.credits = 480;
    world.planets[0].charted = true;
    world.planets[2].charted = true;
    world.planets[4].charted = true;
    world.anomalies[0].found = true;
    world.anomalies[2].found = true;
    cargo.relics.push("Ark Star-Chart", "Signal Beacon");
    game.sol = 6;
    game.score = 1890;
    log.entries.length = 0;
    log.entries.push(
      { sol: 6, text: "RELIC FOUND at Old Signal: Signal Beacon. +4 Survey Data. A beacon repeating one prime number.", kind: "relic" },
      { sol: 5, text: "RELIC FOUND at Derelict Ark: Ark Star-Chart. +4 Survey Data.", kind: "relic" },
      { sol: 5, text: "Charted Ostran — Desert World. +6 Xenocrystal, +2 Survey Data. Crystal dunes sing at dusk.", kind: "planet" },
      { sol: 4, text: "Docked at Wayfarer Station: refuelled to 100, hull patched.", kind: "scan" },
    );
    log.count = 6;
    game.started = true;
    game.scanPulse = { x: 1080, y: 2150, startedAt: game.time - 0.4 };
  }
  if (n === 4) {
    game.cameraZoom = 0.42;
    ship.x = 1750; ship.y = 1420; ship.angle = -0.6; ship.thrusting = false;
    ship.fuel = 44; ship.hull = 90;
    cargo.ferrite = 86; cargo.helium = 54; cargo.xeno = 21; cargo.data = 18; cargo.credits = 1240;
    for (const planet of world.planets) planet.charted = true;
    for (const site of world.anomalies) site.found = true;
    cargo.relics.push("Ark Star-Chart", "Choir Shard", "Signal Beacon");
    game.sol = 9;
    game.score = 3420;
    game.won = true;
    log.entries.length = 0;
    log.entries.push(
      { sol: 9, text: "SECTOR CHARTED! All 7 planets mapped, all 3 relics recovered. The Wayfarer sails home a legend.", kind: "relic" },
      { sol: 9, text: "RELIC FOUND at Choir Field: Choir Shard. +4 Survey Data. Crystals hum in perfect harmony.", kind: "relic" },
      { sol: 8, text: "Charted Caldor — Ringed World. +8 Xenocrystal, +2 Survey Data.", kind: "planet" },
      { sol: 8, text: "Charted Thessa — Ice World. +12 Helium-3, +2 Survey Data.", kind: "planet" },
      { sol: 7, text: "Sold cargo at Outpost K-7 for 640 credits.", kind: "scan" },
    );
    log.count = 11;
    game.started = true;
  }
  return chartedCount(world);
}
