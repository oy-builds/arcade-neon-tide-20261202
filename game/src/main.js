// main.js — NEON TIDE bootstrap, game loop and state machine.
// One job: own the run (title / playing / paused / game over), move the
// skiff, score the catches and call the other modules. The world, the
// drawing, the particles and the sounds each live in their own file.

import { input, initInput, wasPressed, anyKeyPressed, endFrame } from './input.js';
import {
  createWorld, updateWorld, waveUp, skiffHitsReef, skiffCatchesLantern,
  checkNearMiss, WORLD_W, WORLD_H, PLAY_TOP, PLAY_BOTTOM,
} from './world.js';
import { drawWorld, drawTitle, drawGameOver, drawPaused } from './render.js';
import {
  createParticles, burst, splash, popup, updateParticles,
} from './particles.js';
import {
  unlockAudio, playCollect, playNearMiss, playCrash, playDash,
  playWave, playGameOver, playStart, toggleMute,
} from './audio.js';
import { readShotParam, autopilotSteer, seedPlayWorld } from './demo.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const SKIFF_START_X = WORLD_W / 2;
const SKIFF_Y = 520;
const SKIFF_RADIUS = 17;
const LANTERNS_PER_WAVE = 15;
const DASH_TIME = 0.45;
const DASH_COOLDOWN = 2.2;
const SHIELD_TIME = 1.6;

function freshRun() {
  return {
    screen: 'title',
    score: 0,
    best: 0,
    lives: 3,
    wave: 1,
    combo: 0,
    bestCombo: 0,
    lanternsCaught: 0,
    time: 0,
    shake: 0,
    paused: false,
    skiff: { x: SKIFF_START_X, y: SKIFF_Y, r: SKIFF_RADIUS, vx: 0 },
    world: createWorld(),
    particles: createParticles(),
    dashTimer: 0,
    dashCooldown: 0,
    shield: 0,
    demo: null,
    demoSteer: 0,
  };
}

const state = freshRun();
initInput(canvas);

function startRun() {
  const best = state.best;
  const keep = freshRun();
  keep.best = best;
  Object.assign(state, keep);
  state.screen = 'playing';
  playStart();
}

function endRun() {
  state.screen = 'over';
  state.best = Math.max(state.best, state.score);
  playGameOver();
  burst(state.particles, state.skiff.x, state.skiff.y, '#ff4d6d', 40, 260);
  splash(state.particles, state.skiff.x, state.skiff.y + 10);
}

function loseLife(reef) {
  state.lives -= 1;
  state.combo = 0;
  state.shield = SHIELD_TIME;
  state.shake = 0.35;
  playCrash();
  burst(state.particles, state.skiff.x, state.skiff.y, '#ff8fab', 26, 220);
  splash(state.particles, state.skiff.x, state.skiff.y + 12);
  popup(state.particles, state.skiff.x, state.skiff.y - 40, 'REEF!', '#ff4d6d');
  // Shove the skiff clear of the reef that hit it so one hit is one hit.
  state.skiff.y = Math.min(state.skiff.y, reef.y - 30);
  if (state.lives <= 0) endRun();
}

function catchLantern(lantern) {
  lantern.taken = true;
  state.combo += 1;
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  const points = 100 * state.combo;
  state.score += points;
  state.lanternsCaught += 1;
  state.world.lanternsCaught = state.lanternsCaught;
  playCollect(state.combo);
  burst(state.particles, lantern.x, lantern.y, '#ffd166', 14, 160);
  popup(state.particles, lantern.x, lantern.y - 24, `+${points}`, '#ffd166');
  if (state.lanternsCaught % LANTERNS_PER_WAVE === 0) {
    waveUp(state.world);
    state.wave = state.world.wave;
    playWave();
    popup(state.particles, WORLD_W / 2, 150, `WAVE ${state.wave}`, '#ff8fab');
  }
}

function nearMiss(reef) {
  state.score += 25;
  playNearMiss();
  popup(state.particles, state.skiff.x, state.skiff.y - 44, '+25 NEAR MISS', '#7fe7ff');
}

function steerSkiff(dt) {
  const skiff = state.skiff;
  let steer = 0;
  if (input.left) steer -= 1;
  if (input.right) steer += 1;
  if (state.demo === 'play') steer = state.demoSteer;
  if (input.mouseActive && state.demo !== 'play') {
    const dx = input.mouseX - skiff.x;
    if (Math.abs(dx) > 8) steer = Math.max(-1, Math.min(1, dx / 60));
  }
  const speed = 420;
  skiff.vx = steer * speed;
  skiff.x += skiff.vx * dt;
  // Throttle: up rides higher and faster, down drops back and slower.
  let targetY = SKIFF_Y;
  if (input.up) targetY = SKIFF_Y - 70;
  if (input.down) targetY = SKIFF_Y + 50;
  skiff.y += (targetY - skiff.y) * Math.min(1, dt * 6);
  skiff.x = Math.max(30, Math.min(WORLD_W - 30, skiff.x));
  skiff.y = Math.max(PLAY_TOP + 40, Math.min(PLAY_BOTTOM - 20, skiff.y));
}

function tryDash() {
  if (state.dashCooldown > 0 || state.dashTimer > 0) return;
  state.dashTimer = DASH_TIME;
  state.dashCooldown = DASH_COOLDOWN;
  state.shield = Math.max(state.shield, DASH_TIME + 0.1);
  playDash();
  burst(state.particles, state.skiff.x, state.skiff.y + 14, '#7fe7ff', 12, 140);
}

function updatePlaying(dt) {
  state.time += dt;
  if (state.dashTimer > 0) state.dashTimer -= dt;
  if (state.dashCooldown > 0) state.dashCooldown -= dt;
  if (state.shield > 0) state.shield -= dt;
  if (state.shake > 0) state.shake -= dt;

  steerSkiff(dt);
  if (state.demo === 'play') state.demoSteer = autopilotSteer(state, state.world);
  if (wasPressed('Space')) tryDash();
  if (wasPressed('KeyP')) state.paused = true;

  const speedBoost = state.dashTimer > 0 ? 1.8 : 1;
  updateWorld(state.world, dt * speedBoost);

  if (state.shield <= 0) {
    for (const reef of state.world.reefs) {
      if (skiffHitsReef(state.skiff, reef)) {
        loseLife(reef);
        break;
      }
    }
  }
  if (state.screen !== 'playing') return;
  for (const reef of state.world.reefs) {
    if (checkNearMiss(state.skiff, reef)) nearMiss(reef);
  }
  const caught = skiffCatchesLantern(state.skiff, state.world);
  if (caught) catchLantern(caught);

  updateParticles(state.particles, dt);
}

function draw() {
  ctx.save();
  if (state.shake > 0) {
    const mag = state.shake * 22;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  if (state.screen === 'title') {
    drawTitle(ctx, state);
  } else if (state.screen === 'over') {
    drawWorld(ctx, state, state.world);
    drawGameOver(ctx, state);
  } else {
    drawWorld(ctx, state, state.world);
    if (state.paused) drawPaused(ctx);
  }
  ctx.restore();
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;

  if (wasPressed('KeyM')) toggleMute();
  if (state.screen === 'title') {
    state.time += dt;
    if (wasPressed('Enter') || wasPressed('Space') || wasPressed('PointerDown') || anyKeyPressed()) {
      unlockAudio();
      startRun();
    }
  } else if (state.screen === 'playing') {
    if (state.paused) {
      if (wasPressed('KeyP') || wasPressed('Escape')) state.paused = false;
    } else {
      updatePlaying(dt);
    }
  } else if (state.screen === 'over') {
    state.time += dt;
    updateParticles(state.particles, dt);
    if (wasPressed('KeyR') || wasPressed('Enter') || wasPressed('Space')) {
      unlockAudio();
      startRun();
    }
  }
  draw();
  endFrame();
}

let last = performance.now();

// Screenshot autopilot: ?shot=start shows the title, ?shot=play drops into
// a busy mid-run with the autopilot steering, ?shot=over shows game over
// with a real final score. No param: a normal player-facing title screen.
const shot = readShotParam();
if (shot === 'play') {
  state.demo = 'play';
  startRun();
  state.score = 1250;
  state.combo = 3;
  state.lanternsCaught = 8;
  state.world.lanternsCaught = 8;
  seedPlayWorld(state.world, state.particles, popup);
  state.wave = state.world.wave;
} else if (shot === 'over') {
  state.demo = 'over';
  startRun();
  state.score = 4820;
  state.combo = 0;
  state.bestCombo = 5;
  state.lanternsCaught = 31;
  state.world.lanternsCaught = 31;
  state.wave = 3;
  state.world.wave = 3;
  state.lives = 0;
  endRun();
}

// Debug handle for automated play-testing: read-only inspection of the run.
window.__neonTide = state;

requestAnimationFrame(frame);
