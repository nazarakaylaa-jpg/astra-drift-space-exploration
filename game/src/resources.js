// Cargo, credits and mining: what the ship carries and what it is worth.
import { RESOURCES } from "./config.js";

export function createCargo() {
  return { ferrite: 0, helium: 0, xeno: 0, data: 0, credits: 120, relics: [] };
}

export function addResource(cargo, key, amount) {
  cargo[key] = (cargo[key] || 0) + amount;
  return cargo[key];
}

export function cargoValue(cargo) {
  let total = 0;
  for (const key of Object.keys(RESOURCES)) {
    total += (cargo[key] || 0) * RESOURCES[key].price;
  }
  return total;
}

export function sellAllCargo(cargo) {
  const value = cargoValue(cargo);
  for (const key of Object.keys(RESOURCES)) cargo[key] = 0;
  cargo.credits += value;
  return value;
}

export function mineTick(cargo, planet, dt, onMined) {
  const rate = planet.resource === "xeno" ? 0.9 : 2.2;
  const amount = rate * dt;
  planet.mined += amount;
  const whole = Math.floor(planet.mined) - Math.floor(planet.mined - amount);
  if (whole > 0) {
    addResource(cargo, planet.resource, whole);
    if (onMined) onMined(planet, whole);
  }
}

export function refuelCost(ship) {
  return Math.ceil((100 - ship.fuel) * 0.4);
}

export function repairCost(ship) {
  return Math.ceil((100 - ship.hull) * 0.8);
}
