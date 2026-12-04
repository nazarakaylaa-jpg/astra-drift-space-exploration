// ASTRA DRIFT — sector configuration: every place, resource and rule in one file.
export const WORLD_WIDTH = 3600;
export const WORLD_HEIGHT = 2600;
export const STAR = { x: 1800, y: 1300, name: "Solace", radius: 150 };

export const SHIP_START = { x: 1800, y: 1750, angle: -Math.PI / 2 };
export const SHIP = {
  thrustAccel: 260,
  turnSpeed: 3.4,
  maxSpeed: 340,
  drag: 0.35,
  fuelPerSecondThrust: 3.2,
  fuelCapacity: 100,
  hullCapacity: 100,
  scanRange: 190,
  mineRange: 150,
};

export const PLANETS = [
  { id: "veyra", name: "Veyra", kind: "Verdant World", x: 1150, y: 900, radius: 92, color: "#3fae6a", colorDark: "#1d5c38", resource: "ferrite", resourceLabel: "Ferrite", yieldPerScan: 14, blurb: "Terraced farms under a green sky." },
  { id: "korrath", name: "Korrath", kind: "Volcanic World", x: 2450, y: 820, radius: 78, color: "#e0572e", colorDark: "#6e1f08", resource: "ferrite", resourceLabel: "Ferrite", yieldPerScan: 18, blurb: "Lava rivers, rich in heavy ore." },
  { id: "mirelle", name: "Mirelle", kind: "Ocean World", x: 820, y: 1680, radius: 104, color: "#2e8fd6", colorDark: "#123f66", resource: "helium", resourceLabel: "Helium-3", yieldPerScan: 12, blurb: "One endless sea, deep and cold." },
  { id: "thessa", name: "Thessa", kind: "Ice World", x: 2680, y: 1780, radius: 84, color: "#bfe3f2", colorDark: "#5d8aa3", resource: "helium", resourceLabel: "Helium-3", yieldPerScan: 12, blurb: "Glaciers hide frozen gas pockets." },
  { id: "ostran", name: "Ostran", kind: "Desert World", x: 1500, y: 430, radius: 70, color: "#d9a441", colorDark: "#7a5514", resource: "xeno", resourceLabel: "Xenocrystal", yieldPerScan: 6, blurb: "Crystal dunes sing at dusk." },
  { id: "nyxara", name: "Nyxara", kind: "Gas Giant", x: 2950, y: 1300, radius: 130, color: "#a06fd6", colorDark: "#4c2a7a", resource: "helium", resourceLabel: "Helium-3", yieldPerScan: 16, blurb: "Storm bands wider than moons." },
  { id: "caldor", name: "Caldor", kind: "Ringed World", x: 620, y: 980, radius: 88, color: "#d67a9e", colorDark: "#6e2a48", resource: "xeno", resourceLabel: "Xenocrystal", yieldPerScan: 8, blurb: "Its rings are shattered crystal." },
];

export const STATIONS = [
  { id: "wayfarer", name: "Wayfarer Station", x: 1800, y: 1750, radius: 46, blurb: "Home port. Refuel and repair here." },
  { id: "outpost-k7", name: "Outpost K-7", x: 2350, y: 2050, radius: 38, blurb: "Frontier traders buy ore at a premium." },
];

export const ANOMALIES = [
  { id: "derelict", name: "Derelict Ark", kind: "Relic Site", x: 1080, y: 2150, radius: 34, relic: "Ark Star-Chart", blurb: "A silent colony ship, adrift for a century." },
  { id: "crystal-field", name: "Choir Field", kind: "Relic Site", x: 3050, y: 620, radius: 34, relic: "Choir Shard", blurb: "Crystals hum in perfect harmony." },
  { id: "signal", name: "Old Signal", kind: "Relic Site", x: 480, y: 2050, radius: 34, relic: "Signal Beacon", blurb: "A beacon repeating one prime number." },
];

export const ASTEROID_BELTS = [
  { cx: 1800, cy: 1300, inner: 420, outer: 560, count: 46 },
  { cx: 620, cy: 980, inner: 190, outer: 300, count: 26 },
  { cx: 2950, cy: 1300, inner: 230, outer: 340, count: 24 },
];

export const RESOURCES = {
  ferrite: { label: "Ferrite", unit: "t", price: 12, color: "#e8a34c" },
  helium: { label: "Helium-3", unit: "can", price: 22, color: "#6fd3e8" },
  xeno: { label: "Xenocrystal", unit: "shard", price: 45, color: "#c98df0" },
  data: { label: "Survey Data", unit: "pkt", price: 30, color: "#8fe388" },
};

export const MISSION = {
  title: "CHART THE SOLACE SECTOR",
  goalPlanets: 7,
  goalRelics: 3,
  timeLimitSol: 12,
  startCredits: 120,
  startFuel: 100,
};
