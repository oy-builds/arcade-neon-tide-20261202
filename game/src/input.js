// input.js — keyboard and mouse input for NEON TIDE.
// One job: track which controls are held and expose edge-triggered presses.
// The game loop reads this, never the DOM directly.

export const input = {
  left: false,
  right: false,
  up: false,
  down: false,
  dash: false,
  mouseX: null,
  mouseActive: false,
};

const pressed = new Set();
const justPressed = new Set();

const KEYMAP = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  Space: 'dash',
};

export function initInput(canvas) {
  window.addEventListener('keydown', (event) => {
    const name = KEYMAP[event.code];
    if (name) {
      input[name] = true;
      event.preventDefault();
    }
    if (!event.repeat) {
      justPressed.add(event.code);
      pressed.add(event.code);
    }
  });
  window.addEventListener('keyup', (event) => {
    const name = KEYMAP[event.code];
    if (name) input[name] = false;
    pressed.delete(event.code);
  });
  window.addEventListener('blur', () => {
    input.left = input.right = input.up = input.down = input.dash = false;
    pressed.clear();
  });
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    input.mouseActive = true;
  });
  canvas.addEventListener('pointerleave', () => {
    input.mouseActive = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    input.mouseActive = true;
    justPressed.add('PointerDown');
  });
}

// True once for the frame after the key went down, then cleared by endFrame().
export function wasPressed(code) {
  return justPressed.has(code);
}

export function anyKeyPressed() {
  return justPressed.size > 0;
}

export function endFrame() {
  justPressed.clear();
}
