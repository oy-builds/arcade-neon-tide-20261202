// audio.js — synthesized WebAudio sounds for NEON TIDE.
// One job: turn game events into bleeps. No audio files, no network.
// Lazily creates the AudioContext on the first user gesture so the page
// never blocks on autoplay policy.

let ctx = null;
let master = null;
let muted = false;

function ensureContext() {
  if (ctx) return ctx;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;
  ctx = new AudioContext();
  master = ctx.createGain();
  master.gain.value = 0.25;
  master.connect(ctx.destination);
  return ctx;
}

export function unlockAudio() {
  const c = ensureContext();
  if (c && c.state === 'suspended') c.resume();
  startAmbient();
}

// A low tide drone under the game, started once on the first gesture.
let ambientStarted = false;
function startAmbient() {
  if (ambientStarted || muted) return;
  const c = ensureContext();
  if (!c) return;
  ambientStarted = true;
  const osc = c.createOscillator();
  const gain = c.createGain();
  const lfo = c.createOscillator();
  const lfoGain = c.createGain();
  osc.type = 'sine';
  osc.frequency.value = 55;
  lfo.type = 'sine';
  lfo.frequency.value = 0.15;
  lfoGain.gain.value = 0.02;
  gain.gain.value = 0.05;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  osc.connect(gain);
  gain.connect(master);
  osc.start();
  lfo.start();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type, vol, slideTo) {
  if (muted) return;
  const c = ensureContext();
  if (!c) return;
  const now = c.currentTime;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

function noiseBurst(dur, vol, lowpass) {
  if (muted) return;
  const c = ensureContext();
  if (!c) return;
  const now = c.currentTime;
  const len = Math.floor(c.sampleRate * dur);
  const buffer = c.createBuffer(1, len, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = c.createGain();
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(now);
}

export function playCollect(combo) {
  const base = 520 + Math.min(combo, 8) * 60;
  tone(base, 0.12, 'sine', 0.5);
  tone(base * 1.5, 0.16, 'sine', 0.35, base * 2);
}

export function playNearMiss() {
  tone(880, 0.07, 'square', 0.22, 1320);
}

export function playCrash() {
  noiseBurst(0.35, 0.6, 900);
  tone(160, 0.3, 'sawtooth', 0.4, 40);
}

export function playDash() {
  tone(300, 0.18, 'sawtooth', 0.25, 900);
}

export function playWave() {
  tone(392, 0.12, 'triangle', 0.4);
  setTimeout(() => tone(523, 0.12, 'triangle', 0.4), 110);
  setTimeout(() => tone(659, 0.2, 'triangle', 0.45), 220);
}

export function playGameOver() {
  tone(330, 0.25, 'triangle', 0.4, 220);
  setTimeout(() => tone(220, 0.35, 'triangle', 0.4, 110), 240);
  setTimeout(() => tone(110, 0.6, 'triangle', 0.4, 55), 520);
}

export function playStart() {
  tone(262, 0.1, 'triangle', 0.4);
  setTimeout(() => tone(392, 0.1, 'triangle', 0.4), 90);
  setTimeout(() => tone(523, 0.18, 'triangle', 0.45), 180);
}
