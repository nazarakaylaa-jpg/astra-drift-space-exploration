// Ship flight model: thrust, turning, drift and docking.
import { SHIP } from "./config.js";

export function createShip() {
  return {
    x: 1800,
    y: 1750,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    thrusting: false,
    turning: 0,
    fuel: 100,
    hull: 100,
    speed: 0,
  };
}

export function steerShip(ship, input, dt) {
  ship.thrusting = false;
  ship.turning = 0;
  if (input.left) {
    ship.angle -= SHIP.turnSpeed * dt;
    ship.turning = -1;
  }
  if (input.right) {
    ship.angle += SHIP.turnSpeed * dt;
    ship.turning = 1;
  }
  if (input.thrust && ship.fuel > 0) {
    ship.vx += Math.cos(ship.angle) * SHIP.thrustAccel * dt;
    ship.vy += Math.sin(ship.angle) * SHIP.thrustAccel * dt;
    ship.fuel = Math.max(0, ship.fuel - SHIP.fuelPerSecondThrust * dt);
    ship.thrusting = true;
  }
  if (input.brake) {
    ship.vx *= Math.pow(0.12, dt);
    ship.vy *= Math.pow(0.12, dt);
  }
  const drag = Math.pow(1 - SHIP.drag * 0.12, dt * 60);
  ship.vx *= drag;
  ship.vy *= drag;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  ship.speed = Math.hypot(ship.vx, ship.vy);
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  return ship;
}

export function clampShipToWorld(ship, width, height) {
  const margin = 60;
  if (ship.x < margin) { ship.x = margin; ship.vx = Math.abs(ship.vx) * 0.4; }
  if (ship.x > width - margin) { ship.x = width - margin; ship.vx = -Math.abs(ship.vx) * 0.4; }
  if (ship.y < margin) { ship.y = margin; ship.vy = Math.abs(ship.vy) * 0.4; }
  if (ship.y > height - margin) { ship.y = height - margin; ship.vy = -Math.abs(ship.vy) * 0.4; }
}

export function autopilotToward(ship, target, dt) {
  if (!target) return;
  const dx = target.x - ship.x;
  const dy = target.y - ship.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 24) return;
  const want = Math.atan2(dy, dx);
  let diff = want - ship.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  ship.angle += Math.max(-SHIP.turnSpeed * dt, Math.min(SHIP.turnSpeed * dt, diff));
  if (Math.abs(diff) < 0.7 && ship.fuel > 0 && dist > 60) {
    ship.vx += Math.cos(ship.angle) * SHIP.thrustAccel * 0.7 * dt;
    ship.vy += Math.sin(ship.angle) * SHIP.thrustAccel * 0.7 * dt;
    ship.fuel = Math.max(0, ship.fuel - SHIP.fuelPerSecondThrust * 0.6 * dt);
    ship.thrusting = true;
  }
}
