// ASTRA DRIFT — game loop, camera, HUD, scanning, docking and mission state.
import { buildWorld, nearestPlanet, nearestAnomaly, nearestStation } from "./world.js";
import { createShip, steerShip, clampShipToWorld, autopilotToward } from "./ship.js";
import { createCargo, mineTick, sellAllCargo, refuelCost, repairCost } from "./resources.js";
import { createLog, logDiscovery, scanPlanet, scanAnomaly, chartedCount, missionComplete } from "./discovery.js";
import { drawSector, drawMinimap } from "./render.js";
import { createInput, bindInput, readFlightInput } from "./input.js";
import { createSoundFX } from "./audio.js";
import { shotNumber, applyShotPreset } from "./shots.js";
import { SHIP, MISSION, RESOURCES } from "./config.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const minimapCanvas = document.getElementById("minimapCanvas");

const game = {
  world: buildWorld(),
  ship: createShip(),
  cargo: createCargo(),
  log: createLog(),
  input: createInput(),
  sfx: createSoundFX(),
  time: 0,
  sol: 1,
  solTimer: 0,
  score: 0,
  started: false,
  won: false,
  lost: false,
  cameraZoom: 1,
  camera: { x: 0, y: 0, zoom: 1 },
  scanPulse: null,
  mining: null,
  navTarget: null,
  lastMineSound: 0,
};

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function startGame() {
  if (game.started) return;
  game.started = true;
  game.sfx.unlock();
  document.getElementById("startOverlay").classList.add("hidden");
  logDiscovery(game.log, game.sol, "Launched from Wayfarer Station. Fuel 100, hull 100. Chart all 7 planets, find 3 relics.", "scan");
}

function doScan() {
  if (!game.started || game.won) return;
  const { ship, world } = game;
  game.scanPulse = { x: ship.x, y: ship.y, startedAt: game.time };
  game.sfx.scan();
  const nearPlanet = nearestPlanet(world, ship.x, ship.y);
  if (nearPlanet.surfaceDist < SHIP.scanRange) {
    const gained = scanPlanet(game.log, game.cargo, nearPlanet.planet, game.sol);
    if (gained !== null) {
      game.score += 120;
      updateHud();
      checkWin();
      return;
    }
  }
  const nearSite = nearestAnomaly(world, ship.x, ship.y);
  if (nearSite.surfaceDist < SHIP.scanRange) {
    const relic = scanAnomaly(game.log, game.cargo, nearSite.site, game.sol);
    if (relic) {
      game.score += 300;
      game.sfx.relic();
      updateHud();
      checkWin();
      return;
    }
  }
  logDiscovery(game.log, game.sol, "Scan complete — nothing new in range. Fly closer to a planet or a ◆ site.", "scan");
  updateHud();
}

function doDock() {
  if (!game.started) return;
  const near = nearestStation(game.world, game.ship.x, game.ship.y);
  if (near.surfaceDist > 90) {
    logDiscovery(game.log, game.sol, "No station in docking range. Fly to Wayfarer Station or Outpost K-7.", "scan");
    updateHud();
    return;
  }
  const station = near.station;
  const fuelPrice = refuelCost(game.ship);
  const hullPrice = repairCost(game.ship);
  if (station.id === "outpost-k7") {
    const sold = sellAllCargo(game.cargo);
    if (sold > 0) logDiscovery(game.log, game.sol, `Sold cargo at ${station.name} for ${sold} credits.`, "scan");
  }
  if (game.cargo.credits >= fuelPrice + hullPrice) {
    game.cargo.credits -= fuelPrice + hullPrice;
    game.ship.fuel = 100;
    game.ship.hull = 100;
    game.ship.vx = 0;
    game.ship.vy = 0;
    game.sfx.dock();
    logDiscovery(game.log, game.sol, `Docked at ${station.name}: refuelled to 100, hull patched (${fuelPrice + hullPrice} cr).`, "scan");
  } else {
    game.ship.fuel = 100;
    game.ship.hull = Math.min(100, game.ship.hull + 20);
    logDiscovery(game.log, game.sol, `Docked at ${station.name}: emergency refuel on the house. Hull +20.`, "scan");
  }
  updateHud();
}

function checkWin() {
  if (missionComplete(game.world, game.cargo) && !game.won) {
    game.won = true;
    game.score += 500;
    logDiscovery(game.log, game.sol, "SECTOR CHARTED! All 7 planets mapped, all 3 relics recovered. The Wayfarer sails home a legend.", "relic");
    document.getElementById("winBanner").classList.remove("hidden");
    updateHud();
  }
}

function updateCamera(dt) {
  const targetZoom = game.cameraZoom;
  game.camera.zoom += (targetZoom - game.camera.zoom) * Math.min(1, dt * 2);
  const zoom = game.camera.zoom;
  const viewW = canvas.width / zoom;
  const viewH = canvas.height / zoom;
  const tx = game.ship.x - viewW / 2;
  const ty = game.ship.y - viewH / 2;
  game.camera.x += (tx - game.camera.x) * Math.min(1, dt * 4);
  game.camera.y += (ty - game.camera.y) * Math.min(1, dt * 4);
}

function updateHud() {
  const { ship, cargo } = game;
  document.getElementById("fuelBar").style.width = `${ship.fuel}%`;
  document.getElementById("fuelText").textContent = `FUEL ${Math.round(ship.fuel)}`;
  document.getElementById("hullBar").style.width = `${ship.hull}%`;
  document.getElementById("hullText").textContent = `HULL ${Math.round(ship.hull)}`;
  document.getElementById("resFerrite").textContent = `${cargo.ferrite} t`;
  document.getElementById("resHelium").textContent = `${cargo.helium} can`;
  document.getElementById("resXeno").textContent = `${cargo.xeno} shard`;
  document.getElementById("resData").textContent = `${cargo.data} pkt`;
  document.getElementById("creditsText").textContent = `${cargo.credits} cr`;
  document.getElementById("solText").textContent = `SOL ${game.sol} / ${MISSION.timeLimitSol}`;
  document.getElementById("scoreText").textContent = `SCORE ${game.score}`;
  document.getElementById("discoverText").textContent = `DISCOVERIES ${chartedCount(game.world)}/7 PLANETS · ${cargo.relics.length}/3 RELICS`;
  const objList = document.getElementById("objectiveList");
  objList.innerHTML = "";
  const objectives = [
    { done: chartedCount(game.world) >= 7, label: `Chart planets ${chartedCount(game.world)}/7` },
    { done: cargo.relics.length >= 3, label: `Recover relics ${cargo.relics.length}/3` },
    { done: game.ship.fuel > 20, label: "Keep fuel above 20" },
    { done: game.cargo.credits >= 500, label: `Earn 500 credits (${game.cargo.credits})` },
  ];
  for (const obj of objectives) {
    const li = document.createElement("li");
    li.className = obj.done ? "done" : "";
    li.textContent = `${obj.done ? "✓" : "○"} ${obj.label}`;
    objList.appendChild(li);
  }
  const logList = document.getElementById("logList");
  logList.innerHTML = "";
  for (const entry of game.log.entries.slice(0, 5)) {
    const li = document.createElement("li");
    li.className = entry.kind;
    li.textContent = `[SOL ${entry.sol}] ${entry.text}`;
    logList.appendChild(li);
  }
  const nearPlanet = nearestPlanet(game.world, ship.x, ship.y);
  const nearSite = nearestAnomaly(game.world, ship.x, ship.y);
  const nearStation = nearestStation(game.world, ship.x, ship.y);
  let hint = "WASD / arrows to fly · E scan · F dock · click a planet to auto-fly";
  if (nearPlanet.surfaceDist < SHIP.scanRange && !nearPlanet.planet.charted) hint = `In scan range of ${nearPlanet.planet.name} — press E to chart it (+${nearPlanet.planet.yieldPerScan} ${RESOURCES[nearPlanet.planet.resource].label})`;
  else if (nearSite.surfaceDist < SHIP.scanRange && !nearSite.site.found) hint = `Relic site ${nearSite.site.name} in range — press E to recover the relic`;
  else if (nearStation.surfaceDist < 90) hint = `${nearStation.station.name} in range — press F to dock, refuel and sell cargo`;
  else if (game.mining) hint = `Mining ${game.mining.name}… hold position`;
  document.getElementById("hintText").textContent = hint;
}

function tick(dt) {
  game.time += dt;
  if (!game.started) {
    drawSector(ctx, game.world, game.ship, { x: game.ship.x - canvas.width / 2, y: game.ship.y - canvas.height / 2, zoom: 1 }, game.time, null);
    drawMinimap(minimapCanvas, game.world, game.ship, game.camera);
    return;
  }
  game.solTimer += dt;
  if (game.solTimer >= 45) {
    game.solTimer = 0;
    game.sol += 1;
    if (game.sol > MISSION.timeLimitSol && !game.won) {
      game.lost = true;
      document.getElementById("loseBanner").classList.remove("hidden");
    }
    updateHud();
  }
  const flight = readFlightInput(game.input);
  if (game.input.clicked) {
    game.input.clicked = false;
    const worldX = game.camera.x + game.input.clickX / game.camera.zoom;
    const worldY = game.camera.y + game.input.clickY / game.camera.zoom;
    game.navTarget = { x: worldX, y: worldY };
    game.input.navTarget = game.navTarget;
  }
  if (game.navTarget && (flight.thrust || flight.left || flight.right)) game.navTarget = null;
  if (game.navTarget) autopilotToward(game.ship, game.navTarget, dt);
  steerShip(game.ship, flight, dt);
  clampShipToWorld(game.ship, game.world.width, game.world.height);
  updateCamera(dt);
  const nearPlanet = nearestPlanet(game.world, game.ship.x, game.ship.y);
  game.mining = null;
  if (nearPlanet.surfaceDist < 60 && nearPlanet.surfaceDist > -10 && !nearPlanet.planet.charted) {
    game.mining = nearPlanet.planet;
    mineTick(game.cargo, nearPlanet.planet, dt, () => {
      if (game.time - game.lastMineSound > 0.9) {
        game.lastMineSound = game.time;
        game.sfx.mine();
      }
    });
  }
  for (const rock of game.world.asteroids) {
    const d = Math.hypot(rock.x - game.ship.x, rock.y - game.ship.y);
    if (d < rock.radius + 18 && game.ship.speed > 60) {
      game.ship.hull = Math.max(0, game.ship.hull - 6);
      game.ship.vx *= -0.4;
      game.ship.vy *= -0.4;
      game.sfx.alarm();
      logDiscovery(game.log, game.sol, `Hull scrape on an asteroid! Hull ${Math.round(game.ship.hull)}.`, "scan");
      if (game.ship.hull <= 0) {
        game.lost = true;
        document.getElementById("loseBanner").classList.remove("hidden");
      }
      updateHud();
      break;
    }
  }
  if (game.scanPulse && game.time - game.scanPulse.startedAt > 1.4) game.scanPulse = null;
  drawSector(ctx, game.world, game.ship, game.camera, game.time, game.scanPulse);
  drawMinimap(minimapCanvas, game.world, game.ship, game.camera);
  updateHud();
}

bindInput(game.input, canvas, doScan, doDock, startGame);
document.getElementById("launchButton").addEventListener("click", startGame);
document.getElementById("muteButton").addEventListener("click", (event) => {
  const muted = game.sfx.toggleMute();
  event.target.textContent = muted ? "SOUND: OFF" : "SOUND: ON";
});
updateHud();
const shot = shotNumber();
if (shot > 0) {
  startGame();
  applyShotPreset(game, shot);
  game.camera.zoom = game.cameraZoom;
  game.camera.x = game.ship.x - canvas.width / game.camera.zoom / 2;
  game.camera.y = game.ship.y - canvas.height / game.camera.zoom / 2;
  updateHud();
}
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  tick(dt);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
