// Seeded random helpers so the sector looks the same on every run.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildStarfield(count, width, height, seed) {
  const rand = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: rand() * width,
      y: rand() * height,
      size: rand() < 0.12 ? 2.2 : rand() < 0.4 ? 1.4 : 0.8,
      twinkle: rand() * Math.PI * 2,
      tint: rand() < 0.2 ? "#cfe4ff" : rand() < 0.35 ? "#ffe9c4" : "#ffffff",
    });
  }
  return stars;
}

export function buildNebulae(count, width, height, seed) {
  const rand = mulberry32(seed + 77);
  const blobs = [];
  const hues = [265, 210, 320, 190, 20];
  for (let i = 0; i < count; i++) {
    blobs.push({
      x: rand() * width,
      y: rand() * height,
      radius: 260 + rand() * 420,
      hue: hues[i % hues.length],
      alpha: 0.05 + rand() * 0.05,
    });
  }
  return blobs;
}

export function pickAsteroidShape(rand) {
  const points = [];
  const n = 7 + Math.floor(rand() * 4);
  for (let i = 0; i < n; i++) {
    const angle = (i / n) * Math.PI * 2;
    const r = 0.7 + rand() * 0.5;
    points.push({ angle, r });
  }
  return points;
}
