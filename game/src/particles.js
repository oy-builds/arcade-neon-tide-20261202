// particles.js — sparks, splashes and floating score popups.
// One job: short-lived visual feedback. Pure data in, draw calls out.

export function createParticles() {
  return { sparks: [], popups: [], ripples: [] };
}

export function burst(particles, x, y, color, count, speed) {
  // Cap the live sparks so a big crash cannot flood the frame.
  const room = Math.max(0, 400 - particles.sparks.length);
  for (let i = 0; i < Math.min(count, room); i++) {
    const angle = Math.random() * Math.PI * 2;
    const v = speed * (0.4 + Math.random() * 0.8);
    particles.sparks.push({
      x, y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v - 40,
      life: 0.5 + Math.random() * 0.35,
      age: 0,
      size: 2 + Math.random() * 3,
      color,
    });
  }
}

export function splash(particles, x, y) {
  for (let i = 0; i < 10; i++) {
    particles.sparks.push({
      x: x + (Math.random() - 0.5) * 30,
      y,
      vx: (Math.random() - 0.5) * 60,
      vy: -30 - Math.random() * 90,
      life: 0.4 + Math.random() * 0.3,
      age: 0,
      size: 2 + Math.random() * 2,
      color: '#7fe7ff',
    });
  }
  particles.ripples.push({ x, y, age: 0, life: 0.6, maxR: 46 });
}

export function popup(particles, x, y, text, color) {
  particles.popups.push({ x, y, text, color, age: 0, life: 1.0 });
}

export function updateParticles(particles, dt) {
  for (const s of particles.sparks) {
    s.age += dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vy += 260 * dt;
  }
  particles.sparks = particles.sparks.filter((s) => s.age < s.life);
  for (const p of particles.popups) {
    p.age += dt;
    p.y -= 42 * dt;
  }
  particles.popups = particles.popups.filter((p) => p.age < p.life);
  for (const r of particles.ripples) r.age += dt;
  particles.ripples = particles.ripples.filter((r) => r.age < r.life);
}

export function drawParticles(ctx, particles) {
  for (const r of particles.ripples) {
    const t = r.age / r.life;
    ctx.strokeStyle = `rgba(127, 231, 255, ${0.7 * (1 - t)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.maxR * t, r.maxR * t * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const s of particles.sparks) {
    const t = 1 - s.age / s.life;
    ctx.globalAlpha = t;
    ctx.fillStyle = s.color;
    ctx.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px "Courier New", monospace';
  for (const p of particles.popups) {
    const t = 1 - p.age / p.life;
    ctx.globalAlpha = Math.min(1, t * 2);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.globalAlpha = 1;
}
