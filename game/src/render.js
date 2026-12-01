// render.js — draws everything the player sees.
// One job: paint the tide, the skiff, the hazards, the HUD and the screens.
// It reads game state, never changes it.

import { WORLD_W, WORLD_H, PLAY_TOP } from './world.js';
import { drawParticles } from './particles.js';

const SKY_TOP = '#0a1030';
const SKY_BOTTOM = '#04101f';
const TIDE_A = '#0e4d6e';
const TIDE_B = '#0a2e4a';

export function drawBackground(ctx, time, scroll) {
  const grad = ctx.createLinearGradient(0, 0, 0, WORLD_H);
  grad.addColorStop(0, SKY_TOP);
  grad.addColorStop(1, SKY_BOTTOM);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);

  // Stars above the waterline.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  for (let i = 0; i < 40; i++) {
    const sx = (i * 173 + 41) % WORLD_W;
    const sy = (i * 97 + 13) % 78;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(time * 1.4 + i));
    ctx.globalAlpha = tw * 0.8;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;

  // The neon tide: layered moving wave bands.
  for (let band = 0; band < 3; band++) {
    const yBase = PLAY_TOP + 60 + band * 170;
    ctx.beginPath();
    ctx.moveTo(0, WORLD_H);
    for (let x = 0; x <= WORLD_W; x += 16) {
      const y = yBase + Math.sin((x + scroll * (1 + band * 0.3) + band * 200) * 0.012) * 14;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(WORLD_W, WORLD_H);
    ctx.closePath();
    ctx.fillStyle = band === 0 ? 'rgba(14, 77, 110, 0.55)' : 'rgba(10, 46, 74, 0.6)';
    ctx.fill();
  }

  // Glowing horizon line where sky meets tide.
  ctx.strokeStyle = '#39d5ff';
  ctx.lineWidth = 2;
  ctx.shadowColor = '#39d5ff';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(0, PLAY_TOP);
  ctx.lineTo(WORLD_W, PLAY_TOP);
  ctx.stroke();
  ctx.shadowBlur = 0;
}

function drawReef(ctx, reef, time) {
  ctx.save();
  ctx.shadowColor = '#ff4d6d';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#3a0d1e';
  ctx.strokeStyle = '#ff4d6d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  // Jagged coral top edge so each reef reads as rock, not a rectangle.
  const teeth = Math.max(3, Math.floor(reef.w / 34));
  ctx.moveTo(reef.x, reef.y + reef.h);
  ctx.lineTo(reef.x, reef.y + 18);
  for (let i = 0; i < teeth; i++) {
    const tx = reef.x + (reef.w * (i + 0.5)) / teeth;
    ctx.lineTo(tx, reef.y + 6 + ((i * 37) % 12));
    ctx.lineTo(reef.x + (reef.w * (i + 1)) / teeth, reef.y + 18);
  }
  ctx.lineTo(reef.x + reef.w, reef.y + reef.h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Hot coral veins.
  ctx.strokeStyle = 'rgba(255, 120, 140, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(reef.x + reef.w * 0.3, reef.y + reef.h);
  ctx.lineTo(reef.x + reef.w * 0.35, reef.y + 20 + Math.sin(time * 2 + reef.x) * 4);
  ctx.moveTo(reef.x + reef.w * 0.7, reef.y + reef.h);
  ctx.lineTo(reef.x + reef.w * 0.65, reef.y + 24);
  ctx.stroke();
  ctx.restore();
}

function drawLantern(ctx, lantern) {
  const y = lantern.y + lantern.bob;
  const glow = 0.6 + 0.4 * Math.sin(lantern.phase * 2);
  ctx.save();
  ctx.shadowColor = '#ffd166';
  ctx.shadowBlur = 18 * glow;
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.ellipse(lantern.x, y, 11, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.ellipse(lantern.x, y - 2, 6, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Hanging string and tassel.
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(lantern.x, y - 14);
  ctx.lineTo(lantern.x, y - 26);
  ctx.moveTo(lantern.x, y + 14);
  ctx.lineTo(lantern.x, y + 22);
  ctx.stroke();
  ctx.restore();
}

export function drawSkiff(ctx, skiff, time, invulnerable) {
  ctx.save();
  ctx.translate(skiff.x, skiff.y);
  const tilt = skiff.vx * 0.0009;
  ctx.rotate(tilt);
  if (invulnerable && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.35;

  // Wake.
  ctx.strokeStyle = 'rgba(127, 231, 255, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, 16);
  ctx.lineTo(-26 - Math.sin(time * 6) * 4, 26);
  ctx.moveTo(14, 16);
  ctx.lineTo(26 + Math.cos(time * 6) * 4, 26);
  ctx.stroke();

  // Hull: a neon longboat.
  ctx.shadowColor = '#39d5ff';
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#062a44';
  ctx.strokeStyle = '#39d5ff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.quadraticCurveTo(-18, 16, 0, 17);
  ctx.quadraticCurveTo(18, 16, 26, 0);
  ctx.quadraticCurveTo(12, 8, 0, 8);
  ctx.quadraticCurveTo(-12, 8, -26, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sail: a lit triangle.
  ctx.shadowColor = '#ffd166';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.lineTo(13, 2);
  ctx.lineTo(-13, 2);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#39d5ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -32);
  ctx.lineTo(0, 4);
  ctx.stroke();
  ctx.restore();
}

function drawHud(ctx, state) {
  // Score, dead centre at the top.
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px "Courier New", monospace';
  ctx.fillStyle = '#e8fbff';
  ctx.shadowColor = '#39d5ff';
  ctx.shadowBlur = 10;
  ctx.fillText(`SCORE ${String(state.score).padStart(6, '0')}`, WORLD_W / 2, 44);
  ctx.shadowBlur = 0;

  // Combo under the score.
  if (state.combo > 1) {
    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillStyle = '#ffd166';
    ctx.fillText(`COMBO x${state.combo}`, WORLD_W / 2, 70);
  }

  // Lives, top-left corner, as little skiffs.
  ctx.textAlign = 'left';
  ctx.font = 'bold 16px "Courier New", monospace';
  ctx.fillStyle = '#7fe7ff';
  ctx.fillText('LIVES', 18, 30);
  for (let i = 0; i < state.lives; i++) {
    const x = 24 + i * 26;
    ctx.save();
    ctx.translate(x, 48);
    ctx.fillStyle = '#39d5ff';
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.quadraticCurveTo(0, 8, 9, 0);
    ctx.quadraticCurveTo(0, 4, -9, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(5, 0);
    ctx.lineTo(-5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Dash readiness, under the lives.
  ctx.font = 'bold 15px "Courier New", monospace';
  ctx.fillStyle = state.dashCooldown > 0 ? '#5a7a8c' : '#7fe7ff';
  ctx.fillText(state.dashCooldown > 0 ? 'DASH ...' : 'DASH READY', 18, 82);

  // Wave number, top-right corner.
  ctx.textAlign = 'right';
  ctx.font = 'bold 22px "Courier New", monospace';
  ctx.fillStyle = '#ff8fab';
  ctx.fillText(`WAVE ${state.wave}`, WORLD_W - 18, 34);
  ctx.font = 'bold 15px "Courier New", monospace';
  ctx.fillStyle = '#7fe7ff';
  ctx.fillText(`${state.lanternsCaught} LANTERNS`, WORLD_W - 18, 58);
}

export function drawWorld(ctx, state, world) {
  drawBackground(ctx, state.time, world.scroll);
  for (const reef of world.reefs) drawReef(ctx, reef, state.time);
  for (const lantern of world.lanterns) drawLantern(ctx, lantern);
  drawSkiff(ctx, state.skiff, state.time, state.shield > 0);
  drawParticles(ctx, state.particles);
  drawHud(ctx, state);
}

export function drawTitle(ctx, state) {
  drawBackground(ctx, state.time, state.time * 40);
  ctx.textAlign = 'center';
  ctx.shadowColor = '#39d5ff';
  ctx.shadowBlur = 24;
  ctx.fillStyle = '#e8fbff';
  ctx.font = 'bold 72px "Courier New", monospace';
  ctx.fillText('NEON TIDE', WORLD_W / 2, 220);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 30px "Courier New", monospace';
  ctx.fillText('— LANTERN RUN —', WORLD_W / 2, 268);
  ctx.fillStyle = '#7fe7ff';
  ctx.font = '20px "Courier New", monospace';
  ctx.fillText('Steer the skiff. Dodge the reefs. Catch the lanterns.', WORLD_W / 2, 330);
  ctx.fillText('Near misses pay. Three lives. The tide only gets faster.', WORLD_W / 2, 360);
  ctx.fillStyle = '#e8fbff';
  ctx.font = 'bold 22px "Courier New", monospace';
  const blink = Math.floor(state.time * 2) % 2 === 0;
  if (blink) ctx.fillText('PRESS ENTER OR CLICK TO SAIL', WORLD_W / 2, 450);
  ctx.fillStyle = '#7fe7ff';
  ctx.font = '18px "Courier New", monospace';
  ctx.fillText('ARROWS / A D steer   ·   W S throttle   ·   SPACE dash   ·   M mute', WORLD_W / 2, 500);
  ctx.fillText('R restarts instantly   ·   P pauses', WORLD_W / 2, 528);
}

export function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(4, 6, 15, 0.72)';
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  ctx.textAlign = 'center';
  ctx.shadowColor = '#ff4d6d';
  ctx.shadowBlur = 24;
  ctx.fillStyle = '#ff8fab';
  ctx.font = 'bold 64px "Courier New", monospace';
  ctx.fillText('THE TIDE TOOK YOU', WORLD_W / 2, 220);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#e8fbff';
  ctx.font = 'bold 30px "Courier New", monospace';
  ctx.fillText(`FINAL SCORE  ${String(state.score).padStart(6, '0')}`, WORLD_W / 2, 300);
  ctx.fillStyle = '#ffd166';
  ctx.font = '24px "Courier New", monospace';
  ctx.fillText(`WAVE ${state.wave}  ·  ${state.lanternsCaught} LANTERNS  ·  BEST COMBO x${state.bestCombo}`, WORLD_W / 2, 344);
  if (state.score >= state.best) {
    ctx.fillStyle = '#7fe7ff';
    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.fillText('NEW BEST RUN!', WORLD_W / 2, 388);
  }
  ctx.fillStyle = '#e8fbff';
  ctx.font = 'bold 22px "Courier New", monospace';
  const blink = Math.floor(state.time * 2) % 2 === 0;
  if (blink) ctx.fillText('PRESS R TO SAIL AGAIN', WORLD_W / 2, 460);
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(4, 6, 15, 0.6)';
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8fbff';
  ctx.font = 'bold 48px "Courier New", monospace';
  ctx.fillText('PAUSED', WORLD_W / 2, 320);
  ctx.font = '20px "Courier New", monospace';
  ctx.fillText('Press P to resume', WORLD_W / 2, 360);
}
