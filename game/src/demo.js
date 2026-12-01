// demo.js — screenshot autopilot for NEON TIDE.
// One job: put the game into a photogenic, real state from a URL query
// (?shot=start | play | over) so the maker's screenshots are renders of
// the game's own code actually running. Never used by normal players:
// with no ?shot= param this module does nothing at all.

export function readShotParam() {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (shot === 'start' || shot === 'play' || shot === 'over') return shot;
  return null;
}

// Autopilot steering: chase the nearest lantern, slide away from the
// reef edge nearest the skiff. Returns -1, 0 or 1 for left / none / right.
export function autopilotSteer(state, world) {
  const skiff = state.skiff;
  let targetX = skiff.x;
  let nearest = null;
  let nearestY = Infinity;
  for (const lantern of world.lanterns) {
    if (lantern.y > skiff.y - 260 && lantern.y < nearestY) {
      nearest = lantern;
      nearestY = lantern.y;
    }
  }
  if (nearest) targetX = nearest.x;
  for (const reef of world.reefs) {
    if (reef.y + reef.h > skiff.y - 190 && reef.y < skiff.y + 40) {
      if (skiff.x > reef.x - 30 && skiff.x < reef.x + reef.w + 30) {
        const leftGap = skiff.x - reef.x;
        const rightGap = reef.x + reef.w - skiff.x;
        targetX = leftGap < rightGap ? reef.x - 60 : reef.x + reef.w + 60;
      }
    }
  }
  const dx = targetX - skiff.x;
  if (dx > 14) return 1;
  if (dx < -14) return -1;
  return 0;
}

// Seed a mid-run world so the play screenshot is busy from frame one.
export function seedPlayWorld(world, particles, popupFn) {
  world.wave = 3;
  world.speed = 150 + 2 * 22;
  world.reefs.push(
    { x: 14, y: 150, w: 240, h: 86, passed: false, near: false },
    { x: 700, y: 150, w: 246, h: 86, passed: false, near: false },
    { x: 14, y: 340, w: 150, h: 86, passed: false, near: false },
    { x: 560, y: 340, w: 386, h: 86, passed: false, near: false },
  );
  world.lanterns.push(
    { x: 480, y: 210, r: 13, phase: 0.5, bob: 0, taken: false },
    { x: 380, y: 300, r: 13, phase: 1.9, bob: 0, taken: false },
    { x: 620, y: 420, r: 13, phase: 3.1, bob: 0, taken: false },
  );
  world.spawnTimer = 1.2;
  world.lanternTimer = 1.4;
  if (particles && popupFn) {
    popupFn(particles, 480, 180, 'WAVE 3', '#ff8fab');
    popupFn(particles, 380, 280, '+300', '#ffd166');
  }
}
