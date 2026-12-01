// world.js — the tide, the reefs, the lanterns, the waves.
// One job: own the moving world and answer what the skiff hits or catches.
// The skiff itself lives in main.js; render.js draws what this file spawns.

export const WORLD_W = 960;
export const WORLD_H = 640;
export const PLAY_TOP = 84;
export const PLAY_BOTTOM = 616;

export const REEF_NEAR_MISS = 26;

export function createWorld() {
  return {
    time: 0,
    scroll: 0,
    speed: 150,
    wave: 1,
    lanternsCaught: 0,
    reefs: [],
    lanterns: [],
    spawnTimer: 0.4,
    lanternTimer: 1.1,
  };
}

function reefGapFor(wave) {
  // The gap between reefs shrinks as waves rise, but never below a fair width.
  return Math.max(150, 235 - wave * 11);
}

function speedFor(wave) {
  return 150 + (wave - 1) * 22;
}

function reefWidthFor(wave) {
  return 46 + Math.min(wave * 2, 26);
}

export function waveUp(world) {
  world.wave += 1;
  world.speed = speedFor(world.wave);
}

function spawnReefPair(world) {
  const gap = reefGapFor(world.wave);
  const width = reefWidthFor(world.wave);
  // Pick a gap centre, then place one reef on each side of it.
  const centre = 90 + Math.random() * (WORLD_W - 180);
  const leftEdge = centre - gap / 2 - width;
  const rightEdge = centre + gap / 2;
  if (leftEdge > 26) {
    world.reefs.push({ x: 14, y: -90, w: leftEdge - 14, h: 86, passed: false, near: false });
  }
  if (rightEdge + width < WORLD_W - 14) {
    world.reefs.push({ x: rightEdge, y: -90, w: WORLD_W - 14 - rightEdge, h: 86, passed: false, near: false });
  } else {
    world.reefs.push({ x: rightEdge, y: -90, w: WORLD_W - 14 - rightEdge, h: 86, passed: false, near: false });
  }
}

function spawnLantern(world) {
  let x = 60 + Math.random() * (WORLD_W - 120);
  // Never hide a lantern inside a reef: slide it into the open water.
  for (const reef of world.reefs) {
    if (reef.y < 60 && x > reef.x - 24 && x < reef.x + reef.w + 24) {
      x = reef.x - 24 < 60 ? reef.x + reef.w + 40 : reef.x - 40;
      x = Math.max(50, Math.min(WORLD_W - 50, x));
    }
  }
  world.lanterns.push({
    x,
    y: -30,
    r: 13,
    phase: Math.random() * Math.PI * 2,
    bob: 0,
    taken: false,
  });
}

export function updateWorld(world, dt) {
  world.time += dt;
  world.scroll += world.speed * dt;
  world.spawnTimer -= dt;
  world.lanternTimer -= dt;

  if (world.spawnTimer <= 0) {
    spawnReefPair(world);
    // Reef rows arrive faster on higher waves.
    world.spawnTimer = Math.max(0.62, 1.15 - world.wave * 0.055) * (0.85 + Math.random() * 0.3);
  }
  if (world.lanternTimer <= 0) {
    spawnLantern(world);
    world.lanternTimer = 0.9 + Math.random() * 0.9;
  }

  const fall = world.speed * dt;
  for (const reef of world.reefs) reef.y += fall;
  for (const lantern of world.lanterns) {
    lantern.y += fall * 0.92;
    lantern.phase += dt * 3;
    lantern.bob = Math.sin(lantern.phase) * 4;
  }
  world.reefs = world.reefs.filter((r) => r.y < WORLD_H + 120);
  world.lanterns = world.lanterns.filter((l) => l.y < WORLD_H + 60 && !l.taken);
}

// Circle (skiff) vs axis-aligned reef: true when they overlap.
export function skiffHitsReef(skiff, reef) {
  const closestX = Math.max(reef.x, Math.min(skiff.x, reef.x + reef.w));
  const closestY = Math.max(reef.y, Math.min(skiff.y, reef.y + reef.h));
  const dx = skiff.x - closestX;
  const dy = skiff.y - closestY;
  return dx * dx + dy * dy < skiff.r * skiff.r;
}

// Returns the lantern the skiff catches, or null.
export function skiffCatchesLantern(skiff, world) {
  for (const lantern of world.lanterns) {
    const dx = skiff.x - lantern.x;
    const dy = skiff.y - (lantern.y + lantern.bob);
    const reach = skiff.r + lantern.r + 6;
    if (dx * dx + dy * dy < reach * reach) return lantern;
  }
  return null;
}

// True once, the first frame a reef slides past the skiff without a hit:
// that is a near miss only when the reef came within a hair of the skiff.
export function checkNearMiss(skiff, reef) {
  if (reef.passed) return false;
  if (reef.y > skiff.y + skiff.r) {
    reef.passed = true;
    const horizontalGap = Math.min(
      Math.abs(skiff.x - skiff.r - (reef.x + reef.w)),
      Math.abs(reef.x - (skiff.x + skiff.r)),
    );
    const verticalOverlap = skiff.y + skiff.r > reef.y && skiff.y - skiff.r < reef.y + reef.h;
    if (verticalOverlap && horizontalGap < REEF_NEAR_MISS) return true;
  }
  return false;
}
